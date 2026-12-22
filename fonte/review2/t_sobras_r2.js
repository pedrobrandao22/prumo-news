// Sobras de versões antigas (22/12, revisão do Pedro): o aparelho de quem usa o app há meses guarda valores que versões
// antigas escreveram, e alguns chegam estragados. Este teste enche TUDO o que o app guarda (cada chave que aparece no
// código) com 7 tipos de valor ruim e anda pelas telas: o app tem de abrir, desenhar a Capa, trocar de tela, abrir
// notícia, recarregar e continuar de pé, sem erro de página. Chave nova no código entra sozinha no teste. Porta 8793.
const fs = require('fs'), path = require('path');
const U = require('../t_util'); const { ok, sleep } = U;
const PORTA = 8793, BASE = `http://localhost:${PORTA}/index.html`;
const SRC = path.join(__dirname, '..', 'app', 'src', 'js');
// toda chave de localStorage/sessionStorage escrita no código: "prumo-…", "radar-…", "cm168-…" e parecidas
const KS = [...new Set(fs.readdirSync(SRC).filter(f => f.endsWith('.js')).flatMap(f => (fs.readFileSync(path.join(SRC, f), 'utf8').match(/["'`](?:prumo|radar|cm168|pn\d*|ig\d*|vn\d*)[-:][a-z0-9:_-]{2,40}["'`]/g) || []).map(s => s.slice(1, -1))))]
  .filter(k => !/^prumo-teste-|\.(js|json|css|png)$|^prumo-news$/.test(k)).sort();
const VAR = { lixo: () => 'x', obj: () => '{}', lista: () => '[]', nulo: () => 'null', num: () => '123',
  velho: () => JSON.stringify({ v: 1, t: 1700000000000, dia: '2025-01-01', itens: [{ id: 'velho', t: 'antigo' }], lista: ['a'], aba: 'conta', tema: 'escuro', fonte: 9, pid: 'nao-existe', a: 'x' }),
  listaVelha: () => JSON.stringify(['nao-existe', 'outro-velho', 123, null, { id: 'x' }]) };
(async () => {
  U.feedFresco('site'); const srv = U.servir('site', PORTA); await sleep(800);
  const b = await U.navegador();
  ok(KS.length >= 60, 'achou as chaves que o app guarda no aparelho (' + KS.length + ')');
  for (const [nome, fn] of Object.entries(VAR)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('ERRO: ' + String(e.message).slice(0, 160)));
    await p.addInitScript(([ks, vals]) => { try { if (sessionStorage.getItem('__ja')) return; sessionStorage.setItem('__ja', '1');
      ks.forEach((k, i) => { try { localStorage.setItem(k, vals[i]); if (/[:-]$/.test(k)) localStorage.setItem(k + 'u1', vals[i]) } catch (e) {} });
      ks.filter(k => /filtro|pos$|tit$/.test(k)).forEach((k, i) => { try { sessionStorage.setItem(k, vals[0]) } catch (e) {} }); localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} }, [KS, KS.map(() => fn())]);
    const passo = async (n, f) => { try { await f() } catch (e) { errs.push('PASSO ' + n + ': ' + String(e.message).split('\n')[0].slice(0, 140)) } };
    const pronta = () => p.waitForFunction(() => typeof FEED !== 'undefined' && FEED && typeof go === 'function', null, { timeout: 25000 });
    await passo('abrir', async () => { await p.goto(BASE, { waitUntil: 'load', timeout: 30000 }); await pronta() });
    await passo('capa', async () => { await p.evaluate(() => go('capa')); await p.waitForSelector('#v-capa [data-cpx]', { state: 'attached', timeout: 15000 }) });
    for (const v of ['feed', 'busca', 'me', 'saved', 'capa']) await passo('ir ' + v, async () => { await p.evaluate(v => { go(v) }, v); await sleep(450) });
    await passo('abrir notícia', async () => { await p.evaluate(() => { const x = document.querySelector('#v-capa [data-cpx]'); x && x.click() }); await sleep(800); await p.evaluate(() => { try { if (document.querySelector('#layer').innerHTML) closeLayer() } catch (e) {} }) });
    await passo('rolar o feed', async () => { await p.evaluate(() => { go('feed'); scrollTo(0, 3000) }); await sleep(600) });
    await passo('recarregar', async () => { await p.reload({ waitUntil: 'load' }); await pronta(); await p.evaluate(() => go('capa')); await p.waitForSelector('#v-capa [data-cpx]', { state: 'attached', timeout: 15000 }); await sleep(500) });
    const n = await p.evaluate(() => document.querySelectorAll('#v-capa [data-cpx]').length).catch(() => 0);
    const u = [...new Set(errs)];
    ok(!u.length, `sobras "${nome}": o app abre, anda pelas telas e recarrega sem erro`, u.slice(0, 4).join(' | '));
    ok(n >= 5, `sobras "${nome}": a Capa continua com as notícias (${n})`);
    await ctx.close();
  }
  const R = U.resumo(); console.log(`\nRESUMO t_sobras_r2: ${R.OKS} ok, ${R.FALHAS} falhas`);
  await b.close(); srv && srv.kill && srv.kill(); process.exit(R.FALHAS ? 1 : 0) })().catch(e => { console.error(e); process.exit(2) });
