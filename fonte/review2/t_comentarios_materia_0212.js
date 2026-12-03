// 217 (02/12, Pedro): comentários na matéria — principais comentários, ver todos, comentar como no Feed,
// "Repostar com comentário" no lugar de "Publicar comentário" e nada de "No giro" enquanto o giro está fora. Porta 9444.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9444, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700);
  const F = U.feedFresco('site'); const pid = F.pautas[0].id, outro = F.pautas[1].id;
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = await ctx.newPage(); const errs = U.erros(page, 'comentarios');
  await page.goto(BASE); ok(await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000), 'a Capa abre');
  // estado de quem tem conta, com 5 comentários de amigos numa notícia (o 3º é o mais curtido)
  // a conta de teste não tem sessão de verdade e o app a desfaz ao abrir a matéria: o estado é reposto antes de cada conferência
  const estado = () => page.evaluate(([p]) => { if (window.__cm) { S.cmts = window.__cm } const T = window.__T || (window.__T = Date.now()), M = 60000; S.uid = 'eu'; S.user = { id: 'eu', email: 'eu@x.com' }; S.email = 'eu@x.com'; S.membro = true; S.amigosOk = true; PUB.on = true;
    S.membros = { eu: { nome: 'Pedro' }, 'u-bia': { nome: 'Bia Souza' }, 'u-caio': { nome: 'Caio Lima' }, 'u-duda': { nome: 'Duda Reis' } }; S.amigos = new Set(['u-bia', 'u-caio', 'u-duda']);
    const nada = () => new Promise(() => { }); S.db = { marcarLidas: () => Promise.resolve(), collection: () => ({ add: nada }), doc: () => ({ delete: nada, set: nada }), rpc: nada, recarregar: () => { } }; S.soc = S.soc || {}; S.soc.curtidas = S.soc.curtidas || {};
    if (!window.__cm) S.cmts = window.__cm = { [p]: ['Primeiro comentário, o mais antigo.', 'Segundo comentário.', 'Terceiro: o mais curtido de todos.', 'Quarto comentário.', 'Quinto comentário, o mais novo.'].map((t, i) => ({ id: 'c' + (i + 1), uid: ['u-bia', 'u-caio', 'u-duda'][i % 3], pid: p, texto: t, at: T - (50 - i * 10) * M })) };
    try { CC8.m[cc8K('u-duda', 'c3')] = new Set(['u-bia', 'u-caio']); CC8.t = Date.now() } catch (e) { } }, [pid]);
  await estado();
  const abre = async id => { await page.evaluate(i => abrirMateria(i), id); await esperar(page, () => !!document.querySelector('#layer .mat .fc105-mc'), null, 6000); await page.evaluate(() => document.querySelector('#layer .mat .fc105-mc').scrollIntoView({ block: 'center' })); await sleep(300) };
  await abre(pid); await estado(); await page.evaluate(() => fc105Mat(MAT_PID)); await sleep(200);
  let e = await page.evaluate(() => { const q = document.querySelector('#layer .mat .fc105-mc'); return { txt: q.innerText, itens: [...q.querySelectorAll('.mc217-l li .mc217-t')].map(x => x.textContent), ver: (q.querySelector('.mc217-ver') || {}).textContent || '', giro: !!q.querySelector('[data-cn102envs]'), rep: (q.querySelector('[data-cn102envp]') || {}).textContent || '', novo: !!q.querySelector('[data-mc217com]'),
    cabe: [...q.querySelectorAll('button')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 }) } });
  ok(e.itens.length === 3 && /^Terceiro/.test(e.itens[0]) && /^Quinto/.test(e.itens[1]), `a matéria mostra os 3 principais comentários: o mais curtido primeiro, depois os mais novos (${JSON.stringify(e.itens.map(x => x.slice(0, 10)))})`);
  ok(/Ver todos os 5 comentários/.test(e.ver), 'há "Ver todos os 5 comentários"');
  ok(!e.giro && !/giro/i.test(e.txt), 'não há mais "No giro" (o giro está fora do ar)');
  ok(/Repostar com comentário/.test(e.rep) && !/Publicar comentário/.test(e.txt), 'o repost chama "Repostar com comentário", não "Publicar comentário"');
  ok(e.novo && e.cabe, 'há a caixa "Escreva um comentário…" e tudo cabe na tela');
  if (process.env.COM_FOTO) await page.screenshot({ path: process.env.COM_FOTO }).catch(() => { });
  // ver todos: abre a folha de comentários do Feed, com os 5
  await page.click('#layer .mat .mc217-ver'); ok(await esperar(page, () => document.querySelectorAll('#cbox .clist > li').length === 5 && !!document.querySelector('#cform #ctext'), null, 4000), '"Ver todos" abre a mesma folha de comentários do Feed, com os 5 e a caixa de escrever');
  ok(await page.evaluate(() => !!document.querySelector('#layer .mat') || !!document.querySelector('.mat')), 'a matéria continua por baixo');
  await page.evaluate(() => closeLayer()); await sleep(400); await estado();
  // comentar: abre a folha já na caixa de texto
  await page.evaluate(() => document.querySelector('.mat .fc105-mc').scrollIntoView({ block: 'center' })); await sleep(200);
  await page.click('.mat [data-mc217com]'); ok(await esperar(page, () => document.activeElement && document.activeElement.id === 'ctext', null, 4000), '"Escreva um comentário…" abre a folha com o cursor na caixa, como no Feed');
  // comentário novo aparece na matéria sem reabrir
  await estado(); await page.evaluate(([p]) => { S.cmts[p].push({ id: 'c6', uid: 'eu', pid: p, texto: 'Comentário feito agora.', at: Date.now() }); closeLayer(); updateSocial(p) }, [pid]); await sleep(400);
  e = await page.evaluate(() => { const q = document.querySelector('.mat .fc105-mc'); return { itens: [...q.querySelectorAll('.mc217-l li .mc217-t')].map(x => x.textContent), ver: (q.querySelector('.mc217-ver') || {}).textContent || '', n: document.querySelectorAll('.mat .fc105-mc').length } });
  ok(e.n === 1 && /Ver todos os 6/.test(e.ver) && e.itens.some(x => /feito agora/.test(x)), 'comentário novo entra no bloco da matéria na hora (e o bloco não duplica)', JSON.stringify(e).slice(0, 200));
  // notícia sem comentário
  await page.evaluate(() => { closeLayer(); closeLayer() }); await sleep(300); await abre(outro); await estado(); await page.evaluate(() => fc105Mat(MAT_PID));
  e = await page.evaluate(() => { const q = document.querySelector('#layer .mat .fc105-mc'); return { txt: q.innerText, ver: !!q.querySelector('.mc217-ver'), novo: !!q.querySelector('[data-mc217com]') } });
  ok(/Ninguém comentou ainda/.test(e.txt) && !e.ver && e.novo, 'notícia sem comentário: diz que ninguém comentou e oferece a caixa');
  // com o giro no ar (chave de teste), o botão volta
  await page.evaluate(() => { FT182_ESCONDE = [] ; fc105Mat(MAT_PID) });
  ok(await page.evaluate(() => !!document.querySelector('#layer .mat .fc105-mc [data-cn102envs]')), 'quando o giro voltar a ficar no ar, "No giro" reaparece sozinho');
  { const er = page._erros.filter(x => !/WebSocket|supabase\.co/.test(x)); ok(!er.length, 'console limpo (fora a conta de mentira tentando falar com o banco de teste)', er) }
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_comentarios_materia_0212: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
