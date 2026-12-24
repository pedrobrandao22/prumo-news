// A escolha das fotos de arquivo fica guardada no aparelho (23/12, abertura mais rápida): na volta ao app, com a mesma
// edição e o mesmo arquivo de fotos, o app não refaz a comparação dos títulos com os ~700 nomes. O teste confere que:
// a escolha guardada é IGUAL à calculada na hora; muda o título de uma notícia e ela é refeita (a guardada não vale);
// valor estragado ou com endereço de fora da lista de fontes é ignorado; e a chave FA230.on=false desliga. Porta 8795.
const fs = require('fs'), path = require('path'); const U = require('../t_util'); const { ok, sleep } = U;
const PORTA = 8795, BASE = `http://localhost:${PORTA}/index.html`, SITE = path.join(__dirname, '..', 'site'), ARQ = path.join(U.REPO, 'fotos-arquivo.json');
(async () => { U.feedFresco('site'); fs.copyFileSync(ARQ, path.join(SITE, 'fotos-arquivo.json')); const srv = U.servir('site', PORTA); await sleep(800); const b = await U.navegador();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await ctx.newPage(); const erros = []; p.on('pageerror', e => erros.push(String(e.message).slice(0, 120)));
  await p.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} });
  const abre = async volta => { if (volta) await p.reload({ waitUntil: 'load' }); else await p.goto(BASE, { waitUntil: 'load' }); await p.waitForFunction(() => typeof FEED !== 'undefined' && FEED && typeof FOTOS_ARQ !== 'undefined' && FOTOS_ARQ && document.querySelector('#v-capa [data-cpx]'), null, { timeout: 25000 }); await sleep(2500) };
  await abre(false);
  const r1 = await p.evaluate(() => { const semGuardar = () => { FA230.on = false; FA_MAP = null; FA_MAPK = ''; const m = JSON.stringify(faMapa()); FA230.on = true; FA_MAP = null; FA_MAPK = ''; return m };
    const naHora = semGuardar(); localStorage.removeItem('prumo-fa-mapa'); const a = JSON.stringify(faMapa()); const g = JSON.parse(localStorage.getItem('prumo-fa-mapa') || 'null'); return { n: Object.keys(JSON.parse(naHora) || {}).length, igual: a === naHora, guardou: !!(g && g.k && g.m), nG: g ? Object.keys(g.m).length : 0 } });
  ok(r1.n >= 3, 'o arquivo de fotos escolhe foto para as notícias do teste (' + r1.n + ')', JSON.stringify(r1));
  ok(r1.igual && r1.guardou, 'a escolha é guardada no aparelho e é a mesma calculada na hora', JSON.stringify(r1));
  await abre(true);
  const r2 = await p.evaluate(() => { const g = JSON.parse(localStorage.getItem('prumo-fa-mapa') || 'null'); let chamou = 0; const fl = faListas; faListas = function () { chamou++; return fl.apply(this, arguments) };
    FA_MAP = null; FA_MAPK = ''; const a = JSON.stringify(faMapa()); const doGuardado = chamou === 0;
    FA230.on = false; FA_MAP = null; FA_MAPK = ''; const naHora = JSON.stringify(faMapa()); FA230.on = true; faListas = fl;
    // mudou o título de uma notícia: a guardada não vale, escolhe de novo
    const pa = FEED.pautas.find(x => x && x.neutro && x.neutro.titulo); const t0 = pa.neutro.titulo; pa.neutro.titulo = t0 + ' (mudou)'; let ch2 = 0; faListas = function () { ch2++; return fl.apply(this, arguments) }; FA_MAP = null; FA_MAPK = ''; faMapa(); faListas = fl; pa.neutro.titulo = t0;
    // valor estragado e endereço de fora: ignorados
    const k = JSON.parse(localStorage.getItem('prumo-fa-mapa')).k; const testa = v => { localStorage.setItem('prumo-fa-mapa', v); FA_MAP = null; FA_MAPK = ''; let c = 0; faListas = function () { c++; return fl.apply(this, arguments) }; let r; try { r = JSON.stringify(faMapa()) } catch (e) { r = 'ERRO ' + e.message } faListas = fl; return { c, r } };
    FA_MAP = null; FA_MAPK = ''; faMapa(); const kBom = JSON.parse(localStorage.getItem('prumo-fa-mapa')).k; const id0 = Object.keys(JSON.parse(naHora))[0];
    const lixo = testa('{{{'), fora = testa(JSON.stringify({ k: kBom, m: { [id0]: { url: 'https://exemplo-de-fora.com/x.jpg', credito: 'x', alt: 'x', arquivo: 1 } } })), lista = testa(JSON.stringify({ k: kBom, m: [1, 2] }));
    return { g: !!g, doGuardado, igual: a === naHora, refez: ch2 > 0, lixo: lixo.c > 0 && lixo.r === naHora, fora: fora.c > 0 && fora.r === naHora && !/exemplo-de-fora/.test(fora.r), lista: lista.c > 0 && lista.r === naHora } });
  ok(r2.g && r2.doGuardado && r2.igual, 'na volta, a escolha vem da guardada (sem comparar de novo) e é igual à calculada na hora', JSON.stringify(r2));
  ok(r2.refez, 'título de uma notícia mudou: a escolha guardada não vale, é refeita');
  ok(r2.lixo && r2.fora && r2.lista, 'valor estragado, endereço de foto de fora das fontes e formato errado são ignorados (escolhe na hora)', JSON.stringify(r2));
  const r3 = await p.evaluate(() => { if (typeof ct223Fotos !== 'function') return null; CT223.fk = ''; localStorage.removeItem('prumo-ct-fotos'); const a = JSON.stringify(ct223Fotos()); const g = localStorage.getItem('prumo-ct-fotos'); CT223.fk = ''; const b2 = JSON.stringify(ct223Fotos()); FA230.on = false; CT223.fk = ''; const c = JSON.stringify(ct223Fotos()); FA230.on = true; return { igual: a === b2 && a === c, guardou: !!g } });
  ok(r3 && r3.igual && r3.guardou, 'curtas: a escolha das fotos também é guardada e é a mesma calculada na hora', JSON.stringify(r3));
  ok(!erros.length, 'sem erro de página', erros.slice(0, 2).join(' | '));
  const R = U.resumo(); console.log(`\nRESUMO t_fotos_guardadas_r2: ${R.OKS} ok, ${R.FALHAS} falhas`); await b.close(); srv && srv.kill && srv.kill(); try { fs.unlinkSync(path.join(SITE, 'fotos-arquivo.json')) } catch (e) {} process.exit(R.FALHAS ? 1 : 0) })().catch(e => { console.error(e); process.exit(2) });
