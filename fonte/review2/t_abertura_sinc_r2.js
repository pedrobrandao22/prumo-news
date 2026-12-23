// Abertura sem espera forçada (23/12, objetivo do Pedro: abrir o mais rápido possível). O código chega em três pedaços; se
// uma função da parte 2 ou 3 é chamada antes de o pedaço chegar, o app busca o arquivo NA HORA, travando a tela até ele
// chegar (window.__psinc). Na abertura pela Capa isso não pode acontecer: nem na 1ª visita, nem na volta, nem no computador.
// Porta 8796.
const U = require('../t_util'); const { ok, sleep } = U; const PORTA = 8796, BASE = `http://localhost:${PORTA}/index.html`;
(async () => { U.feedFresco('site');
  // o mapa de fotos escolhidas (m/fotos.json) chega logo depois da abertura e manda redesenhar: era esse redesenho que travava a 1ª visita
  { const fs = require('fs'), path = require('path'); const dir = path.join(__dirname, '..', 'site'); const F = JSON.parse(fs.readFileSync(path.join(dir, 'feed.json'), 'utf8')); const mapa = {};
    F.pautas.filter(p => p && p.id).slice(0, 4).forEach(p => { mapa[p.id] = { url: 'icon-512.png', credito: 'Foto de arquivo: teste (CC0)', pagina: 'https://exemplo.org/', licenca: 'CC0', autor: 'teste', alt: 'teste', w: 512, h: 512 } });
    fs.mkdirSync(path.join(dir, 'm'), { recursive: true }); fs.writeFileSync(path.join(dir, 'm', 'fotos.json'), JSON.stringify({ versao: 1, gerado: new Date().toISOString(), mapa })) }
  const srv = U.servir('site', PORTA); await sleep(800); const b = await U.navegador();
  for (const [nome, vp, movel] of [['celular', { width: 390, height: 844 }, true], ['computador', { width: 1280, height: 800 }, false]]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: movel, hasTouch: movel, serviceWorkers: 'block' }); const p = await ctx.newPage(); const xhr = [], erros = [];
    p.on('pageerror', e => erros.push(String(e.message).slice(0, 120))); p.on('request', r => { if (/parte\d\.[0-9a-f]+\.js/.test(r.url()) && r.resourceType() !== 'script') xhr.push(r.url().split('/').pop()) });
    await p.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} try { const ab = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { if (/parte\d\./.test(String(u))) (window.__quemTravou = window.__quemTravou || []).push((new Error().stack || '').split('\n').slice(2, 9).map(x => x.trim().replace(/\(?https?:\/\/[^ )]*\/([^/ )]*)\)?/, '$1')).join(' < ')); return ab.apply(this, arguments) } } catch (e) {} });
    // rede lenta de propósito: as partes 2 e 3 demoram 6 s para chegar; o que o app chamar SOZINHO nesse tempo tem de estar no núcleo
    await ctx.route(/parte\d\.[0-9a-f]+\.js/, async r => { if (r.request().resourceType() === 'script') await new Promise(x => setTimeout(x, 6000)); r.continue().catch(() => {}) });
    for (const volta of [false, true]) { xhr.length = 0; if (volta) await p.reload({ waitUntil: 'domcontentloaded' }); else await p.goto(BASE, { waitUntil: 'domcontentloaded' });
      await p.waitForSelector('#v-capa [data-cpx]', { state: 'attached', timeout: 20000 }).catch(() => {}); await sleep(4500);
      const r = await p.evaluate(() => ({ sinc: window.__psinc || [], capa: document.querySelectorAll('#v-capa [data-cpx]').length, quem: (window.__quemTravou || []).slice(0, 2) }));
      ok(r.capa > 0, `${nome}, ${volta ? 'volta' : '1ª visita'}: a Capa abriu`, r.capa);
      ok(!r.sinc.length && !xhr.length, `${nome}, ${volta ? 'volta' : '1ª visita'}: nenhum pedaço do app precisou ser buscado na hora, travando a tela`, JSON.stringify({ sinc: r.sinc, xhr, quem: r.quem })) }
    ok(!erros.length, `${nome}: sem erro de página`, erros.slice(0, 2).join(' | ')); await ctx.close() }
  const R = U.resumo(); console.log(`\nRESUMO t_abertura_sinc_r2: ${R.OKS} ok, ${R.FALHAS} falhas`); await b.close(); srv && srv.kill && srv.kill(); process.exit(R.FALHAS ? 1 : 0) })().catch(e => { console.error(e); process.exit(2) });
