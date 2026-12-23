// Mede a abertura do app (celular, processador 4x mais lento): uso: node abertura.js <pasta do site> <porta> [rodadas]
const U = require('/home/claude/prumo-news/fonte/t_util'); const cp = require('child_process');
const [dir, porta, N] = [process.argv[2], +process.argv[3], +(process.argv[4] || 7)];
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)] };
(async () => { const srv = cp.spawn('python3', ['-m', 'http.server', String(porta)], { cwd: dir, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await U.navegador(); const R = { pronto: [], capa: [], script: [] };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} let v; Object.defineProperty(window, '__prumoPronto', { configurable: true, get() { return v }, set(x) { v = x; window.__tPronto = performance.now() } });
    new MutationObserver((m, o) => { if (document.querySelector('#v-capa [data-cpx]')) { window.__tCapa = performance.now(); o.disconnect() } }).observe(document, { childList: true, subtree: true });
    try { new PerformanceObserver(l => { window.__longas = (window.__longas || 0) + l.getEntries().reduce((t, e) => t + e.duration, 0) }).observe({ type: 'longtask', buffered: true }) } catch (e) {} });
  await p.goto(`http://localhost:${porta}/index.html`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__tCapa, null, { timeout: 30000 }); await p.waitForTimeout(6000);   // 1ª visita: guarda a edição
  for (let i = 0; i < N; i++) { await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__tCapa && window.__tPronto, null, { timeout: 30000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ pronto: window.__tPronto, capa: window.__tCapa, script: window.__longas || 0 })); R.sinc = (R.sinc || 0) + (await p.evaluate(() => window.__psinc ? 1 : 0)); for (const k of ['pronto','capa','script']) R[k].push(Math.round(r[k])) }
  console.log(JSON.stringify({ dir, capa_ms: med(R.capa), pronto_ms: med(R.pronto), tarefas_longas_ms: med(R.script), sinc: R.sinc, min_capa: Math.min(...R.capa), todas: R.capa.slice().sort((a, b) => a - b).join(' ') })); await b.close(); srv.kill(); process.exit(0) })().catch(e => { console.error(e); process.exit(2) });
