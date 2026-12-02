// 216 (02/12, Pedro): "o que mudou desde que você leu" na matéria e no carrossel do Feed. Porta 9443.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9443, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700);
  const F0 = U.feedFresco('site');
  const cob = F0.pautas.find(p => p.tipo !== 'pontual' && (p.neutro.texto || '').split('. ').length >= 3), pon = F0.pautas.find(p => p.tipo === 'pontual') || F0.pautas.find(p => p.id !== cob.id);
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = await ctx.newPage(); const errs = U.erros(page, 'mudou');
  let FEED_AGORA = JSON.stringify(F0), N = 0;
  await page.route(/feed-leve\.json/, r => r.fulfill({ status: 404, body: '' }));
  await page.route(/\/feed\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', body: FEED_AGORA }));
  const iso = ms => new Date(Date.now() + ms - 3 * 3600e3).toISOString().slice(0, 19) + '-03:00';
  const publica = async muda => { await sleep(1300); N++; const G = JSON.parse(FEED_AGORA); G.atualizado_em = iso(N * 1000); muda(G); FEED_AGORA = JSON.stringify(G) };
  const acha = (G, id) => G.pautas.find(p => p.id === id);
  await page.goto(BASE); ok(await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000), 'a Capa abre');
  const abre = async id => { await page.evaluate(i => abrirMateria(i), id); await esperar(page, () => !!document.querySelector('#layer .mat .mat-p'), null, 5000); await sleep(300) };
  const fecha = async () => { await page.evaluate(() => { closeLayer(); closeLayer() }); await sleep(250) };
  const est = () => page.evaluate(() => { const m = document.querySelector('#layer .mat'); const q = m && m.querySelector('.mu216'); return { box: q ? q.innerText : '', antesDoTexto: !!(q && m.querySelector('.mat-p') && (q.compareDocumentPosition(m.querySelector('.mat-p')) & 4)),
    marcas: m ? [...m.querySelectorAll('.mat-p mark.mu216-n')].map(x => x.textContent) : [], lis: m ? m.querySelectorAll('.cpx-up li.mu216-li').length : 0, texto: m ? (m.querySelector('.mat-p') || {}).textContent : '' } });
  // 1. primeira leitura: nada de quadro; o app guarda só as marcas das frases
  await abre(cob.id); let e = await est();
  ok(!e.box && !e.marcas.length, 'primeira leitura: sem quadro e sem sublinhado');
  const guard = await page.evaluate(id => { const o = JSON.parse(localStorage.getItem('prumo-lidas-tx') || '{}')[id]; return { n: (o || []).length, texto: JSON.stringify(o || []).length, soMarcas: (o || []).every(x => /^[a-z0-9]{1,8}$/.test(x)) } }, cob.id);
  ok(guard.n >= 3 && guard.soMarcas, `o aparelho guarda só marcas curtas das frases, não o texto (${guard.n} marcas, ${guard.texto} letras)`);
  await fecha();
  // 2. a notícia ganha um fato novo e uma frase nova no texto
  const FATO = 'Fato novo de teste: a comissão aprovou o relatório por 15 a 9.', FRASE = 'A comissão aprovou o relatório por 15 a 9 nesta tarde.';
  await publica(G => { const p = acha(G, cob.id); p.atualizacoes = (p.atualizacoes || []).concat([{ hora: iso(0), texto: FATO }]); const fr = p.neutro.texto.split(/(?<=\.)\s+/); fr.splice(1, 0, FRASE); p.neutro.texto = fr.join(' '); p.hora = iso(0) });
  await page.evaluate(() => checarFeed(true)); await sleep(900);
  await abre(cob.id); e = await est();
  ok(/Mudou desde a sua leitura/i.test(e.box) && e.box.includes('a comissão aprovou o relatório por 15 a 9') && e.antesDoTexto, 'releitura: o quadro "Mudou desde a sua leitura" traz o fato novo, logo antes do texto', e.box.slice(0, 200));
  ok(e.marcas.length === 1 && e.marcas[0].trim() === FRASE, `releitura: só a frase nova fica sublinhada (${JSON.stringify(e.marcas).slice(0, 120)})`);
  ok(e.texto.includes(FRASE) && e.texto.replace(/\s+/g, ' ').length >= cob.neutro.texto.length, 'releitura: o texto continua inteiro e na ordem');
  ok(e.lis === 1, `releitura: na lista "Atualizações", a nova leva o ponto (${e.lis})`);
  ok(/sublinhados/.test(e.box), 'o quadro explica o sublinhado');
  if (process.env.MUDOU_FOTO) { await page.evaluate(() => { const m = document.querySelector('#layer .mat'), q = m.querySelector('.mat-meta'); m.scrollTop += q.getBoundingClientRect().top - 70 }); await sleep(300); await page.screenshot({ path: process.env.MUDOU_FOTO }).catch(() => { }) }
  await fecha(); await abre(cob.id); e = await est(); ok(!!e.box && e.marcas.length === 1, 'reabrir na mesma visita: o quadro e o sublinhado continuam');
  await fecha();
  // 3. Feed: a cobertura que mudou abre o carrossel com "O que mudou"; a pontual não ganha quadro
  await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  await abre(cob.id); e = await est(); ok(!e.box && !e.marcas.length, 'depois de lida a versão nova (outra visita): nada marcado'); await fecha();
  const FATO2 = 'Segundo fato de teste: o plenário marcou a votação.';
  await publica(G => { const p = acha(G, cob.id); p.atualizacoes = p.atualizacoes.concat([{ hora: iso(0), texto: FATO2 }]); p.hora = iso(0); const q = acha(G, pon.id); q.tipo = 'pontual'; q.atualizacoes = (q.atualizacoes || []).concat([{ hora: iso(0), texto: 'Detalhe novo da pontual.' }]) });
  await page.evaluate(() => checarFeed(true)); await sleep(900);
  const sl = await page.evaluate(([a, c]) => { const f = id => { const p = pautaById(id); LIDAS.set(id, LIDAS.get(id) || new Date(Date.now() - 1000).toISOString()); const s = slidesSociais(p); return { n: s.length, pos: s.findIndex(h => /mu216-sl/.test(h)), txt: (s.find(h => /mu216-sl/.test(h)) || '').replace(/<[^>]+>/g, ' '), outros: s.filter(h => /class="sl ss ss-fato ss-atu"/.test(h)).length } }; return { cob: f(a), pon: f(c) } }, [cob.id, pon.id]);
  ok(sl.cob.pos === 1 && sl.cob.txt.includes('o plenário marcou a votação') && !sl.cob.txt.includes('a comissão aprovou'), `Feed: a cobertura atualizada abre com "O que mudou desde que você leu" logo depois da capa, só com o que é novo (posição ${sl.cob.pos})`, sl.cob.txt.slice(0, 160));
  ok(sl.cob.outros === 0, 'Feed: o quadro "O que mudou" antigo não aparece em dobro');
  ok(sl.pon.pos === -1, 'Feed: notícia pontual não ganha o quadro');
  // 4. quem leu antes desta versão (sem as marcas guardadas): quadro sim, sublinhado não
  await page.evaluate(id => { const o = JSON.parse(localStorage.getItem('prumo-lidas-tx') || '{}'); delete o[id]; localStorage.setItem('prumo-lidas-tx', JSON.stringify(o)); MU216_TX[id] = undefined; delete MU216[id] }, cob.id);
  await abre(cob.id); e = await est(); ok(/Mudou desde a sua leitura/i.test(e.box) && e.box.includes('o plenário marcou') && !e.marcas.length, 'sem marcas guardadas: o quadro aparece, sem sublinhado'); await fecha();
  // 5. texto reescrito inteiro: não sublinha tudo; o quadro avisa
  await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  await abre(cob.id); await fecha();
  await publica(G => { const p = acha(G, cob.id); p.atualizacoes = p.atualizacoes.concat([{ hora: iso(0), texto: 'Terceiro fato de teste.' }]); p.hora = iso(0); p.neutro.texto = 'O texto inteiro mudou nesta rodada. Todas as frases são novas agora. Nenhuma estava na leitura anterior. O leitor precisa reler.' });
  await page.evaluate(() => checarFeed(true)); await sleep(900);
  await abre(cob.id); e = await est(); ok(/reescrito/.test(e.box) && !e.marcas.length, 'texto reescrito: sem sublinhar tudo; o quadro avisa que foi reescrito', e.box.slice(0, 200)); await fecha();
  // 6. correção aparece como correção
  await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  await abre(cob.id); await fecha();
  await publica(G => { const p = acha(G, cob.id); const c = { hora: iso(0), texto: 'O placar correto é 16 a 9, não 15 a 9.' }; p.correcoes = (p.correcoes || []).concat([c]); p.atualizacoes = p.atualizacoes.concat([c]); p.hora = iso(0) });
  await page.evaluate(() => checarFeed(true)); await sleep(900);
  await abre(cob.id); e = await est(); ok(/Correção/i.test(e.box) && e.box.includes('16 a 9'), 'correção: o quadro diz "Correção" e o que foi corrigido', e.box.slice(0, 200));
  ok(!errs.length, 'console limpo', errs);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_mudou_0212: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
