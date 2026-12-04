// 221 (03/12, Pedro): revisão geral de simplicidade, 1ª passada — o que saiu não volta sem querer. Porta 9451.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9451, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700); const F = U.feedFresco('site');
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = U.erros(await ctx.newPage(), 'simples');
  await page.goto(BASE); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000); await sleep(800);
  const vis = `e => !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().height > 0`;
  ok(await page.evaluate(`(() => { const v = ${vis}; return !v(document.querySelector('#v-capa .cp-fim-at')) })()`), 'Capa: sem a linha "Atualizado hoje às…" no fim');
  // matéria com foto e crédito
  const pid = await page.evaluate(() => (FEED.pautas.find(p => { const f = fotoDe(p); return f && f.credito && (p.hashtags || p.tags || []).length }) || FEED.pautas.find(p => { const f = fotoDe(p); return f && f.credito }) || FEED.pautas[0]).id);
  await page.evaluate(i => abrirMateria(i), pid); await esperar(page, () => !!document.querySelector('#layer .mat .mat-p'), null, 6000); await sleep(900);
  const e = await page.evaluate(`(() => { const v = ${vis}; const m = document.querySelector('#layer .mat'); const cred = []; const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); let n;
    while (n = w.nextNode()) if (/^(Arquivo ·|Foto de arquivo|Foto ilustrativa|Foto:)/.test(n.nodeValue.trim()) && v(n.parentElement)) cred.push(n.parentElement.className);
    const c = m.querySelector('.mat-arte .cred'), cs = c && getComputedStyle(c), ht = m.querySelector('.ht-mat'), h1 = m.querySelector('h1'), tx = m.querySelector('.mat-p'), qn = m.querySelector('.ft182-qn');
    return { cred, pilula: cs ? cs.backgroundColor + '|' + cs.pointerEvents : '', htDepois: ht ? !!(tx.compareDocumentPosition(ht) & 4) && !!(h1.compareDocumentPosition(ht) & 4) : null, rotulo: v(m.querySelector('.fs2-cap-k')), dica: v(m.querySelector('.mat-dica')), feed: v(m.querySelector('.mat-rod [data-capair]')),
      qn: qn ? qn.textContent : '', gl: [...m.querySelectorAll('.mat-p .gl')].slice(0, 3).map(x => getComputedStyle(x).textDecorationStyle + ' ' + getComputedStyle(x).textDecorationThickness) } })()`);
  ok(e.cred.length <= 1 && (!e.cred.length || /cred/.test(e.cred[0])), `matéria: o crédito da foto aparece uma vez só, dentro da imagem (${JSON.stringify(e.cred)})`);
  ok(!e.pilula || /rgba\(0, 0, 0, 0\)\|none/.test(e.pilula), `matéria: o crédito é texto simples, sem fundo e sem toque (${e.pilula})`);
  ok(e.htDepois !== false, 'matéria: as #hashtags ficam depois do texto, não entre a foto e o título');
  ok(!e.rotulo && !e.dica && !e.feed, 'matéria: sem o rótulo "NESTA MATÉRIA", sem "ou deslize para o lado" e sem "Ver no feed"');
  ok(!/ · /.test(e.qn), `matéria: a linha de quem noticiou é curta (${e.qn.slice(0, 40)})`);
  ok(e.gl.every(x => /^dotted 1px/.test(x)), `matéria: palavras com explicação têm só um pontilhado fino (${e.gl[0] || 'nenhuma nesta matéria'})`);
  await page.evaluate(() => closeLayer()); await sleep(300);
  // Feed: crédito sem pílula; comentários sem a fila de emojis
  await page.evaluate(() => go('feed')); await esperar(page, () => !!document.querySelector('#posts .post'), null, 8000); await sleep(600);
  const fc = await page.evaluate(() => { const c = document.querySelector('#posts .fcv .fcv-c'); if (!c) return null; const s = getComputedStyle(c); return s.backgroundColor + '|' + s.pointerEvents });
  ok(fc === null || /rgba\(0, 0, 0, 0\)\|none/.test(fc), `Feed: o crédito da foto é texto simples, como na matéria (${fc})`);
  await page.evaluate(() => { window.precisaConta = () => false; openComments(FEED.pautas[0].id) }); await sleep(600);
  ok(await page.evaluate(`(() => { const v = ${vis}; return !!document.querySelector('#ctext') && !v(document.querySelector('.sheet .vp99-emo')) })()`), 'comentários: a caixa de escrever sem a fila de emojis');
  // 04/12 (Leitor): correção antiga não fica no topo; linha do tempo dos títulos sem repetição e com o dia do fato
  await page.evaluate(() => { try { closeLayer(); closeLayer() } catch (e) { } }); await sleep(300);
  const lt = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); const p = FEED.pautas[0]; const iso = d => new Date(Date.now() - d * 864e5).toISOString();
    p.visuais = (p.visuais || []).filter(v => v.tipo !== 'linha_do_tempo'); p.atualizacoes = (p.atualizacoes || []).slice(0, 1);
    p.correcoes = [{ hora: iso(20), texto: 'O valor certo era outro, e não o que constava antes nesta notícia.' }];
    p.titulos = [{ hora: '2026-11-30T07:00:00-03:00', titulo: 'Governo envia ao Congresso a proposta de regulação' }, { hora: '2026-12-02T07:00:00-03:00', titulo: 'Relator muda de novo o projeto das plataformas digitais' }, { hora: '2026-12-02T15:00:00-03:00', titulo: 'Relator muda mais uma vez o projeto das plataformas digitais' }, { hora: '2026-12-03T07:00:00-03:00', titulo: 'Dólar fecha estável na quarta (2), no dia do PIB negativo' }];
    abrirMateria(p.id); await w(600); const q = s => document.querySelector('#layer ' + s);
    const a = { selo: !!q('.mat-corr'), fix: (q('#mat-fix span') || {}).textContent || '', li: [...document.querySelectorAll('#layer .mat-tl li')].map(l => l.querySelector('time').textContent.trim() + ' | ' + l.querySelector('span').textContent.trim()) };
    closeLayer(); await w(200); p.correcoes = [{ hora: iso(0.05), texto: 'O valor certo era outro, e não o que constava antes nesta notícia.' }]; abrirMateria(p.id); await w(600); a.seloNovo = !!q('.mat-corr'); closeLayer();
    await w(200); p.atualizacoes = [{ hora: iso(1), texto: 'Uma atualização de ontem com texto.' }, { hora: iso(0.1), texto: 'Outra atualização, de hoje, com texto.' }]; abrirMateria(p.id); await w(600); a.tlComAtu = !!q('.mat-tl'); closeLayer(); return a });
  ok(!lt.selo && /\d{1,2} de \w+|\d{1,2} \w{3}/.test(lt.fix) && lt.seloNovo, `correção de 20 dias atrás: sem selo no topo e com dia e mês no quadro; correção de hoje mantém o selo (${lt.fix})`);
  ok(lt.li.length === 3 && !lt.li.some(l => /muda de novo/.test(l)) && /^2 de dez|^2 dez/.test(lt.li[2]), `linha do tempo dos títulos: parecidos viram um só e o dia é o do fato (${lt.li.join(' · ')})`);
  ok(!lt.tlComAtu, 'notícia com a lista Atualizações não repete a história numa segunda linha do tempo');
  // 224 (04/12): Capa enxuta — Para acompanhar e Últimas só com o que não apareceu como cartão; fim sem cobrança
  const ce = await page.evaluate(async () => { go('capa'); renderCapa(); await new Promise(r => setTimeout(r, 400)); const v = document.querySelector('#v-capa'); const cart = new Set([...v.querySelectorAll('[data-cpx]')].map(e => e.dataset.cpx));
    const bloco = t => { const h = [...v.querySelectorAll('.cp-h h3')].find(h => h.textContent.trim() === t); return h ? [...h.closest('.cp-h').nextElementSibling.querySelectorAll('button')].map(b => b.dataset.cobpag || b.dataset.capair) : [] };
    const a = bloco('Para acompanhar'), u = bloco('Últimas'); const on = { on: CP224.on, rep: a.concat(u).filter(id => cart.has(id)).length, na: a.length, nu: u.length, fim: v.querySelector('.cp-fim').textContent };
    CP224.on = false; renderCapa(); await new Promise(r => setTimeout(r, 300)); const off = bloco('Para acompanhar').length + bloco('Últimas').length; CP224.on = true; renderCapa(); return { ...on, off } });
  ok(ce.on && ce.rep === 0 && ce.na <= 5 && ce.nu <= 5 && ce.off >= ce.na + ce.nu, `Capa: "Para acompanhar" e "Últimas" não repetem o que já apareceu como cartão (${ce.na} + ${ce.nu} itens; sem a regra seriam ${ce.off})`);
  ok(!/Faltam \d+ not/.test(ce.fim), `Capa: o fim não cobra "Faltam N notícias" (${ce.fim.slice(0, 60)})`);
  ok(!page._erros.length, 'console limpo', page._erros);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_simplicidade_0312: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
