// Peso (23/12): acha as funções das partes 2 e 3 que o app chama SOZINHO nos primeiros segundos (sem ninguém tocar em nada).
// Se a parte ainda não chegou (rede lenta), cada uma delas faz o app buscar o arquivo na hora, travando a tela.
// Atrasa as partes de propósito, anota quem foi chamado (build com PRUMO_P2_CAPTURA) e devolve essas funções ao núcleo.
//   PRUMO_P2_CAPTURA=1 python3 build.py <url> <chave> --saida /tmp/cedo-site ; node peso/cedo.js /tmp/cedo-site [--grava]
const U = require('../t_util'); const cp = require('child_process'); const fs = require('fs'), path = require('path');
const dir = process.argv[2], grava = process.argv.includes('--grava'), PORTA = 8797;
(async () => { const srv = cp.spawn('python3', ['-m', 'http.server', String(PORTA)], { cwd: dir, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const mapa = JSON.parse(fs.readFileSync(path.join(dir, 'partes-mapa.json'), 'utf8')); const b = await U.navegador(); const achou = new Map();
  for (const [nome, vp, movel] of [['celular', { width: 390, height: 844 }, true], ['computador', { width: 1280, height: 800 }, false]]) for (const capa of [true, false]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: movel, hasTouch: movel, serviceWorkers: 'block' }); const p = await ctx.newPage();
    if (capa) await p.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} });
    await ctx.route(/parte\d\.[0-9a-f]+\.js/, async r => { if (r.request().resourceType() === 'script') await new Promise(x => setTimeout(x, 9000)); r.continue().catch(() => {}) });
    p.on('request', r => { const m = /__p2uso\/(\d+)\/(\d+)/.exec(r.url()); if (m) { const e = mapa[m[1]][+m[2]] || ''; achou.set(m[1] + ' ' + e.split(' ')[0], e.split(' ')[1] || '?') } });
    for (const volta of [false, true]) { if (volta) await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); else await p.goto(`http://localhost:${PORTA}/index.html`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(8000) }
    await ctx.close() }
  console.log('chamadas sozinhas antes de a parte chegar:', achou.size, [...achou.values()].join(', '));
  if (grava && achou.size) { const FR = path.join(__dirname, 'frias.json'); const fr = JSON.parse(fs.readFileSync(FR, 'utf8')); for (const k of achou.keys()) { const [n, ch] = k.split(' '); const i = fr.partes[n].indexOf(ch); if (i >= 0) fr.partes[n].splice(i, 1) } fs.writeFileSync(FR, JSON.stringify(fr)) }
  await b.close(); srv.kill(); process.exit(achou.size ? 1 : 0) })().catch(e => { console.error(e); process.exit(2) });
