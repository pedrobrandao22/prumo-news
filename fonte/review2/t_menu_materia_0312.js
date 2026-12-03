// 218 (03/12, Pedro): o menu "Nesta matéria" — nenhuma aba some, acompanha a rolagem rápida no mesmo quadro,
// arrastar a faixa não troca os nomes de lugar, a aba marcada não muda de largura, o toque leva à seção. Porta 9446.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9446, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700);
  const F = U.feedFresco('site');
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = await ctx.newPage(); const errs = U.erros(page, 'menu');
  await page.goto(BASE); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000);
  // a matéria com mais seções
  const pid = await page.evaluate(async () => { let melhor = null, n = 0; for (const p of FEED.pautas.slice(0, 14)) { abrirMateria(p.id); await new Promise(r => setTimeout(r, 350)); const k = document.querySelectorAll('#layer .mat .fs2-cap-b').length; if (k > n) { n = k; melhor = p.id } closeLayer(); await new Promise(r => setTimeout(r, 120)) } return melhor });
  await page.evaluate(i => abrirMateria(i), pid); await esperar(page, () => document.querySelectorAll('#layer .mat .fs2-cap-b').length >= 3, null, 6000); await sleep(500);
  const est = () => page.evaluate(() => { const m = document.querySelector('#layer .mat'), l = m.querySelector('.fs2-cap-l'), bs = [...m.querySelectorAll('.fs2-cap-b')], lr = l.getBoundingClientRect();
    const lim = cp218Linha(m), top = m.getBoundingClientRect().top; let esp = 0; m.querySelectorAll(".fs2-alvo[id^='fs2c-']").forEach((e, k) => { if (e.getBoundingClientRect().top - top <= lim) esp = k });
    const at = bs.findIndex(x => x.getAttribute('aria-current') === 'true'), ab = bs[at] && bs[at].getBoundingClientRect();
    return { n: bs.length, at, esp, marcadas: bs.filter(x => x.getAttribute('aria-current') === 'true').length, ocultas: bs.filter(x => getComputedStyle(x).visibility !== 'visible' || !x.textContent.trim()).length, larg: bs.map(x => Math.round(x.getBoundingClientRect().width * 10) / 10),
      visivel: !!ab && ab.left >= lr.left - 1 && ab.right <= lr.right + 1, sl: l.scrollLeft, rola: l.scrollWidth - l.clientWidth, st: m.scrollTop, max: m.scrollHeight - m.clientHeight, snap: getComputedStyle(l).scrollSnapType, nomes: bs.map(x => x.textContent.trim()) } });
  let e = await est(); const N = e.n, L0 = e.larg;
  ok(N >= 3 && e.at === 0 && e.marcadas === 1 && e.ocultas === 0, `o menu abre com ${N} seções, a 1ª marcada e todas com nome (${e.nomes.join(' · ').slice(0, 90)})`);
  ok(/none/.test(e.snap), 'a faixa não tem mais "ímã" (scroll-snap)');
  // rolagem rápida: salta para vários pontos e confere no quadro seguinte
  let erros = [], somem = 0, largMuda = 0, foraDaFaixa = 0;
  const pontos = [0.5, 0.95, 0.2, 0.7, 0.05, 1, 0.35, 0.85, 0, 0.6, 1, 0];
  for (const f of pontos) { await page.evaluate(x => { const m = document.querySelector('#layer .mat'); m.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); m.scrollTop = Math.round((m.scrollHeight - m.clientHeight) * x) }, f);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); e = await est();
    if (e.at !== e.esp || e.marcadas !== 1) erros.push(`${f}: marcada ${e.at}, certa ${e.esp}`); somem += e.ocultas; if (JSON.stringify(e.larg) !== JSON.stringify(L0)) largMuda++;
    await sleep(450); e = await est(); if (!e.visivel) foraDaFaixa++; somem += e.ocultas }
  ok(!erros.length, `rolagem rápida (12 saltos): a aba certa está marcada já no quadro seguinte`, erros.slice(0, 4));
  ok(somem === 0, 'nenhuma aba some nem fica sem nome durante a rolagem');
  ok(largMuda === 0, 'a aba marcada não muda de largura (as vizinhas não são empurradas)');
  ok(foraDaFaixa === 0, 'a aba marcada fica sempre inteira à vista na faixa');
  // sobe e desce de verdade, com a roda, várias vezes
  await page.mouse.move(180, 500); for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, k % 2 ? -2600 : 3000); await sleep(120) } await sleep(700);
  e = await est(); ok(e.at === e.esp && e.marcadas === 1 && e.ocultas === 0 && e.visivel, `depois de subir e descer rápido 6 vezes, a marcação está certa e à vista (aba ${e.at})`);
  // arrastar a faixa: os nomes não trocam de lugar nem somem, e a faixa fica onde o dedo deixou
  await page.evaluate(() => { const m = document.querySelector('#layer .mat'); m.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); m.scrollTop = 0 }); await sleep(500);
  e = await est();
  if (e.rola > 20) { const antes = e.nomes.join('|');
    await page.evaluate(() => { const l = document.querySelector('#layer .mat .fs2-cap-l'); l.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); l.scrollLeft = 57 });
    await sleep(700); e = await est();
    ok(Math.abs(e.sl - 57) <= 1, `arrastar a faixa: ela fica onde o dedo deixou, sem "ímã" puxando (${e.sl})`);
    ok(e.ocultas === 0 && e.nomes.join('|') === antes && JSON.stringify(e.larg) === JSON.stringify(L0), 'arrastar a faixa: nenhum nome some, troca ou muda de tamanho');
    ok(e.at === 0 && e.st === 0, 'arrastar a faixa não rola a matéria nem troca a seção marcada');
  } else ok(true, 'as abas cabem todas: a faixa não rola');
  // toque numa aba: marca na hora e leva à seção; o dedo na matéria solta
  const alvo = Math.min(N - 1, 2);
  await page.evaluate(i => document.querySelector(`#layer .mat [data-f113cap="${i}"]`).click(), alvo);
  e = await est(); ok(e.at === alvo && e.marcadas === 1, 'toque na aba: fica marcada na hora');
  await sleep(1300); e = await est(); const alvoY = await page.evaluate(i => { const m = document.querySelector('#layer .mat'), el = m.querySelector('#fs2c-' + i); return Math.round(el.getBoundingClientRect().top - m.getBoundingClientRect().top - f113Off(m)) }, alvo);
  ok(e.at === alvo && (Math.abs(alvoY) <= 4 || e.st >= e.max - 2), `toque na aba: a matéria chega à seção e a aba continua marcada (distância ${alvoY}px)`);
  await page.evaluate(() => { const m = document.querySelector('#layer .mat'); m.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); m.scrollTop = 0 }); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  e = await est(); ok(e.at === 0, 'depois do toque, rolar com o dedo volta a marcar pela leitura, sem espera');
  // tocar na última e, no meio do caminho, rolar: não fica presa
  await page.evaluate(i => document.querySelector(`#layer .mat [data-f113cap="${i}"]`).click(), N - 1); await sleep(120);
  await page.evaluate(() => { const m = document.querySelector('#layer .mat'); m.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); m.scrollTo({ top: 0, behavior: 'auto' }) }); await sleep(500);
  e = await est(); ok(e.at === 0 && e.at === e.esp, 'interromper a ida com o dedo: a marcação segue o leitor, não a aba tocada');
  ok(!page._erros.length, 'console limpo', page._erros);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_menu_materia_0312: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
