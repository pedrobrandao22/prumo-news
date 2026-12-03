// 215 (02/12): volta ao app sem a Capa velha na tela. Porta 9441.
//   - volta depois de 10 min ou mais, parado no alto da Capa: a Capa some (véu) enquanto o app confere a edição e volta já com a nova;
//   - mesma edição: o véu sai e a Capa é a mesma (não é refeita);
//   - rede lenta: o véu dura no máximo 1,5 s; a edição nova entra depois;
//   - volta curta (2 min): sem véu; quem rolou a página: sem véu e sem troca debaixo do dedo (a nova entra na volta ao alto).
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const fs = require('fs'), path = require('path');
const PORTA = 9441, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700);
  const F0 = U.feedFresco('site');
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = await ctx.newPage(); const errs = U.erros(page, 'volta');
  let N = 0, ATRASO = 300;
  const edicao = () => { const G = JSON.parse(JSON.stringify(F0)); if (N) { G.atualizado_em = new Date(Date.now() - 3 * 3600e3 + N * 1000).toISOString().slice(0, 19) + '-03:00'; G.pautas.forEach(x => { if (x.neutro && x.neutro.titulo) x.neutro.titulo = `Ed${N}: ` + x.neutro.titulo; (x.enquadramentos || []).forEach(e => { if (e && e.titulo) e.titulo = `Ed${N}: ` + e.titulo }) }) } return JSON.stringify(G) };
  await page.route(/feed-leve\.json/, r => r.fulfill({ status: 404, body: '' }));
  await page.route(/\/feed\.json/, async r => { await sleep(ATRASO); r.fulfill({ status: 200, contentType: 'application/json', body: edicao() }) });
  await page.goto(BASE); ok(await esperar(page, () => !!document.querySelector('#v-capa .cpi-man .cp-t'), null, 15000), 'a Capa abre');
  await sleep(800);
  await page.evaluate(() => { let fora = false, salto = 0; const d0 = Date.now.bind(Date); Date.now = () => d0() + salto;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => fora }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => fora ? 'hidden' : 'visible' });
    window.__sai = () => { fora = true; document.dispatchEvent(new Event('visibilitychange')) };
    window.__volta = min => { salto += min * 60e3; fora = false; document.dispatchEvent(new Event('visibilitychange')) };
    window.__est = () => { const c = document.querySelector('#v-capa>.cp'); return { veu: document.documentElement.classList.contains('ab215-volta'), op: c ? +getComputedStyle(c).opacity : -1, man: (document.querySelector('#v-capa .cpi-man .cp-t') || {}).textContent || '', sy: scrollY, pil: typeof NOVO !== 'undefined' && !!NOVO } };
    window.__raiz = document.querySelector('#v-capa>.cp') });
  const est = () => page.evaluate(() => window.__est());
  const man0 = (await est()).man;
  // 1. volta depois de 11 min com edição nova
  N = 1; await page.evaluate(() => { window.__sai(); window.__volta(11) });
  let e = await est(); ok(e.veu && e.op === 0 && e.man === man0, `volta longa: a Capa velha some na hora, enquanto o app confere (véu ${e.veu}, opacidade ${e.op})`);
  ok(await esperar(page, () => !window.__est().veu, null, 3000), 'volta longa: o véu sai quando a conferência termina');
  await sleep(350); e = await est(); ok(/^Ed1: /.test(e.man) && e.op === 1, `volta longa: a Capa reaparece já com a edição nova (${e.man.slice(0, 28)} · opacidade ${e.op})`);
  // 2. volta longa, mesma edição: véu entra e sai, a Capa não é refeita
  await page.evaluate(() => { window.__raiz = document.querySelector('#v-capa>.cp'); window.__sai(); window.__volta(12) });
  e = await est(); ok(e.veu, 'mesma edição: o véu entra enquanto confere');
  await esperar(page, () => !window.__est().veu, null, 3000); await sleep(350); e = await est();
  ok(e.op === 1 && /^Ed1: /.test(e.man) && await page.evaluate(() => window.__raiz === document.querySelector('#v-capa>.cp')), 'mesma edição: a Capa volta igual, sem ser refeita');
  // 3. rede lenta: véu de no máximo 1,5 s; a nova entra depois
  N = 2; ATRASO = 3200; await page.evaluate(() => { window.__sai(); window.__volta(15) });
  await sleep(1800); e = await est(); ok(!e.veu && e.op === 1 && /^Ed1: /.test(e.man), `rede lenta: o véu sai em até 1,5 s e a Capa guardada volta (véu ${e.veu}, opacidade ${e.op})`);
  ok(await esperar(page, () => /^Ed2: /.test(window.__est().man), null, 5000), 'rede lenta: a edição nova entra quando chega');
  ATRASO = 300;
  // 4. volta curta (2 min): sem véu; a edição nova entra
  N = 3; await page.evaluate(() => { window.__sai(); window.__volta(2) });
  e = await est(); ok(!e.veu && e.op === 1, 'volta curta: sem véu');
  ok(await esperar(page, () => /^Ed3: /.test(window.__est().man), null, 4000), 'volta curta: a edição nova entra');
  // 5. quem rolou a página: sem véu, sem troca; fica a pílula
  N = 4; await page.evaluate(() => window.scrollTo(0, 500)); await sleep(200);
  await page.evaluate(() => { window.__sai(); window.__volta(20) });
  e = await est(); ok(!e.veu, 'página rolada: sem véu');
  await sleep(1200); e = await est(); ok(/^Ed3: /.test(e.man) && e.pil, `página rolada: a Capa não troca debaixo do dedo; a edição nova fica guardada para a volta ao alto (${e.pil} · ${e.man.slice(0, 12)} · rolagem ${e.sy})`);
  await page.evaluate(() => window.scrollTo(0, 0)); ok(await esperar(page, () => /^Ed4: /.test(window.__est().man), null, 4000), 'página rolada: de volta ao alto, a edição nova entra');
  ok(!page._erros.length, 'console limpo', page._erros);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_volta_0212: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
