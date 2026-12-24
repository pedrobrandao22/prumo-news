// 02/12 (Pedro: notícia sem imagem): a foto escolhida pelo robô das páginas (m/fotos.json) vale mesmo quando chega
// depois de a Capa estar desenhada, mesmo de uma edição anterior, e fica guardada para a abertura seguinte. Porta 9442.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const fs = require('fs'), path = require('path');
const PORTA = 9442, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700);
  const F = U.feedFresco('site');
  F.pautas.forEach(p => { delete p.foto });  // sem foto própria: tudo depende da escolha do robô
  fs.writeFileSync(path.join(__dirname, '..', 'site', 'feed.json'), JSON.stringify(F));
  const mapa = {}; F.pautas.forEach((p, i) => { mapa[p.id] = { url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/Teste_0212_${i}.jpg`, local: `acervo/c/teste-${i}.webp`, credito: 'Foto ilustrativa: Fulano/Wikimedia Commons (CC BY 2.0)', alt: 'Foto ilustrativa: teste', licenca: 'CC BY 2.0', fonte: 'Wikimedia Commons', w: 640, h: 480, verbete: 'teste', ilustrativa: true } });
  const png = fs.readFileSync(path.join(__dirname, '..', 'site', 'icon-192.png'));
  let ATRASO = 2500, CARIMBO = F.atualizado_em, MODO = 'ok', pedidos = 0;
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  await ctx.route(/\/m\/fotos\.json/, async r => { pedidos++; if (MODO === 'fora') return r.fulfill({ status: 404, body: '' }); await sleep(ATRASO); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ feed: CARIMBO, mapa }) }) });
  await ctx.route(/acervo\/c\/teste-\d+\.webp/, r => r.fulfill({ status: 200, contentType: 'image/png', body: png }));
  await ctx.route(/fotos-arquivo\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ versao: 2, gerado: 'teste', padrao: {}, pessoas: {}, assuntos: {}, temas: {} }) }));
  const page = await ctx.newPage(); const errs = U.erros(page, 'fotos');
  const conta = () => page.evaluate(() => ({ cards: document.querySelectorAll('#v-capa .cpi').length, slots: document.querySelectorAll('#v-capa .cpi .cp-th, #v-capa .cpi-man .cp-th, #v-capa .cpi [class*="foto"]').length,
    fotos: document.querySelectorAll('#v-capa img[src*="acervo/c/teste-"]').length, man: !!document.querySelector('#v-capa .cpi-man img[src*="acervo/c/teste-"]'),
    de: FEED.pautas.filter(p => { const f = fotoDe(p); return f && /Teste_0212_/.test(f.url || '') }).length, n: FEED.pautas.length }));
  // 1. a escolha chega 2,5 s depois: a Capa já está desenhada e ganha as fotos sem a pessoa fazer nada
  await page.goto(BASE); ok(await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000), 'a Capa abre');
  let c = await conta(); ok(c.fotos === 0 && c.de === 0, `antes de a escolha do robô chegar, a Capa está sem as fotos dele (${c.fotos})`);
  ok(await esperar(page, () => !!document.querySelector('#v-capa .cpi-man img[src*="acervo/c/teste-"]'), null, 8000), 'a escolha chegou depois: a manchete ganha a foto sem recarregar');
  await sleep(600); c = await conta(); ok(c.de === c.n, `toda notícia da edição tem a foto escolhida pelo robô (${c.de} de ${c.n})`);
  ok(c.fotos >= 3, `as fotos aparecem nos cartões da Capa (${c.fotos} fotos em ${c.cards} cartões)`);
  // 2. abertura seguinte com o arquivo fora do ar: vale a escolha guardada no aparelho, desde o primeiro desenho
  MODO = 'fora'; await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000); await sleep(300);
  c = await conta(); ok(c.de === c.n && c.man, `abertura seguinte sem o arquivo: a escolha guardada vale desde o começo (${c.de} de ${c.n}; manchete com foto: ${c.man})`);
  // 3. arquivo de outra edição (o robô ainda não alcançou a edição aberta): a escolha vale por notícia, e o app insiste
  MODO = 'ok'; ATRASO = 100; CARIMBO = '2020-01-01T00:00:00-03:00'; await page.evaluate(() => localStorage.removeItem('prumo-fotos-esc')); pedidos = 0;
  await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  ok(await esperar(page, () => !!document.querySelector('#v-capa .cpi-man img[src*="acervo/c/teste-"]'), null, 8000), 'arquivo de outra edição: a foto vale assim mesmo (o id da notícia é o mesmo)');
  c = await conta(); ok(c.de === c.n, `arquivo de outra edição: toda notícia com foto (${c.de} de ${c.n})`);
  ok(await page.evaluate(() => ft213Atrasado() && FT213_N >= 1), 'arquivo de outra edição: o app marca nova tentativa de leitura');
  // 4. escolha chega com uma matéria aberta: não mexe na tela; redesenha ao fechar
  CARIMBO = F.atualizado_em; ATRASO = 1800; await page.evaluate(() => localStorage.removeItem('prumo-fotos-esc'));
  await page.reload(); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  await page.evaluate(() => abrirMateria(FEED.pautas[0].id)); await sleep(2600);
  c = await conta(); ok(await page.evaluate(() => !!document.querySelector('#layer .mat')) && (c.fotos > 0 || await page.evaluate(() => FT213_PEND === true)), `com a matéria aberta, a escolha fica para quando a tela estiver livre (fotos ${c.fotos})`);
  await page.evaluate(() => closeLayer()); ok(await esperar(page, () => !!document.querySelector('#v-capa .cpi-man img[src*="acervo/c/teste-"]'), null, 5000), 'fechou a matéria: a Capa ganha as fotos');
  // 5. 24/12 (vigia): escolha do robô mais velha que a regra única (Casa Branca em notícia sem Casa Branca/Trump/tarifa) não vale
  const r5 = await page.evaluate(() => { const q = FEED.pautas[0], id = q.id, T0 = q.neutro.titulo, S0 = q.subtitulo; const E = FT213_ESC.mapa, antes = E[id];
    const roda = (tit, sub) => { q.neutro.titulo = tit; q.subtitulo = sub; E[id] = { url: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/White_House_%28South_Lawn%29.jpeg', credito: 'x', alt: 'x' }; FA230.on = false; FA_MAP = null; FA_MAPK = ''; const m = faMapa(); return m && m[id] ? m[id].url : null };
    const sem = roda('EUA e China estendem a trégua até julho de 2027', 'A China reage com ameaça de retaliação.'), com = roda('Trump e Xi estendem a trégua', 'Acordo de Busan');
    q.neutro.titulo = T0; q.subtitulo = S0; E[id] = antes; FA230.on = true; FA_MAP = null; FA_MAPK = ''; return { sem, com } });
  ok(!/White_House/.test(r5.sem || ''), 'foto da Casa Branca escolhida pelo robô é ignorada quando o título não fala de Casa Branca/Trump/tarifa', JSON.stringify(r5));
  ok(/White_House/.test(r5.com || ''), 'a mesma foto vale quando o título diz Trump', JSON.stringify(r5));
  ok(!page._erros.length, 'console limpo', page._erros);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_fotos_0212: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
