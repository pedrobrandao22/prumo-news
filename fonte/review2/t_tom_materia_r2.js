// 25/12 (pedido do Pedro): dentro da notícia aberta, o botão "Ler como" troca o tom (Neutra · Direita · Esquerda);
// a frase que narra os lados ("A direita destaca…") não aparece mais; o Voltar fecha em qualquer tom;
// e um item das "Últimas" com o texto embrulhado num objeto (aconteceu na rápida de 25/12 14h) não quebra o giro.
const U = require('../t_util'); const { ok, sleep } = U; const PORTA = 8789, BASE = `http://localhost:${PORTA}/index.html`;
(async () => { U.feedFresco('site');
  { const fs = require('fs'), path = require('path'); const arq = path.join(__dirname, '..', 'site', 'feed.json'); const F = JSON.parse(fs.readFileSync(arq, 'utf8'));
    const p = F.pautas.find(x => x.direita && x.esquerda && x.direita.titulo && x.esquerda.titulo) || F.pautas[0];
    p.direita = { titulo: 'Título contado pela direita', texto: 'Resumo curto da direita.', pontos: ['Ponto da direita'], materia: ('Primeiro parágrafo da matéria da direita, com tamanho bastante para valer como matéria completa. ').repeat(3) + '\n' + ('Segundo parágrafo da direita, também comprido o bastante. ').repeat(3) };
    p.esquerda = { titulo: 'Título contado pela esquerda', texto: 'Resumo curto da esquerda.', pontos: ['Ponto da esquerda'] }; p.o_que_muda = 'A direita destaca uma coisa; a esquerda destaca outra.';
    F.mudancas = F.mudancas || { titulo: 'O que mudou desde ontem à noite', itens: [] }; F.mudancas.itens = [{ pid: p.id, tipo: 'nova', texto: { tipo: 'nova', texto: 'Frase embrulhada das últimas' } }].concat((F.mudancas.itens || []).filter(i => i.pid !== p.id)).slice(0, 8);
    fs.writeFileSync(arq, JSON.stringify(F)); global.__PID = p.id; const so = F.pautas.find(x => !x.direita && !x.esquerda); global.__SEM = so ? so.id : null;
    try { require('child_process').execFileSync('python3', ['-I', path.join(__dirname, '..', '..', 'tools', 'feed_leve.py'), arq], { stdio: 'ignore', cwd: path.join(__dirname, '..', 'site') }) } catch (e) {} }
  const srv = U.servir('site', PORTA); await sleep(800); const b = await U.navegador();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await ctx.newPage(); const erros = []; p.on('pageerror', e => erros.push(String(e).slice(0, 200)));
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForFunction(() => window.__prumoPronto && typeof FEED !== 'undefined' && FEED && FEED.pautas && FEED.pautas.length, null, { timeout: 30000 }); await sleep(1500);
  const PID = global.__PID; const temPauta = await p.evaluate(id => { const x = pautaById(id); return !!(x && x.direita && x.direita.titulo === 'Título contado pela direita') }, PID);
  ok(temPauta, 'o app carregou a notícia de teste com as duas versões');
  const est = () => p.evaluate(() => { const m = document.querySelector('#layer .mat'); if (!m) return null; return { h1: m.querySelector('h1').textContent.trim(), bot: [...m.querySelectorAll('.mt229 [data-lente]')].map(x => x.dataset.lente + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '), corpo: m.querySelector('.mat-c').innerText, comp: !!m.querySelector('.ct210-ld-c'), velho: !!m.querySelector('.cpx-ver'), lente: lente() } });
  await p.evaluate(id => { PREF.lente = 'neutro'; abrirMateria(id) }, PID); await sleep(1200); let e = await est();
  ok(e && e.bot === 'neutro* direita esquerda', 'notícia com dois lados: "Ler como" com Neutra (marcada), Direita e Esquerda', e && e.bot);
  ok(e && !e.comp && !/A direita destaca/.test(e.corpo), 'a frase que narra os lados ("A direita destaca…") não aparece', e && e.comp);
  ok(e && !e.velho, 'o aviso antigo ("Versão da direita · ver a neutra") deu lugar ao botão');
  await p.tap('#layer .mt229 [data-lente="direita"]'); await sleep(700); e = await est();
  ok(e && e.h1 === 'Título contado pela direita' && e.bot === 'neutro direita* esquerda' && e.lente === 'direita', 'toque em Direita: título da direita e botão marcado', e && (e.h1 + ' | ' + e.bot));
  ok(e && /Primeiro parágrafo da matéria da direita/.test(e.corpo) && /Segundo parágrafo da direita/.test(e.corpo), 'Direita: a matéria completa daquele lado aparece no corpo');
  await p.tap('#layer .mt229 [data-lente="esquerda"]'); await sleep(700); e = await est();
  ok(e && e.h1 === 'Título contado pela esquerda' && e.bot === 'neutro direita esquerda*', 'toque em Esquerda: título da esquerda e botão marcado', e && (e.h1 + ' | ' + e.bot));
  ok(e && !/^\s*Para a (direita|esquerda)\b/im.test(e.corpo), 'nenhum parágrafo começa com "Para a direita/esquerda"');
  // barra do alto: cada botão responde UMA vez ao toque (25/12: reforço pelo fim do toque; o click do aparelho não pode valer de novo)
  { const antes = await p.evaluate(() => document.querySelector('#layer .mat-aa').getAttribute('aria-expanded')); await p.tap('#layer .mat-top .mat-aa'); await sleep(500); const depois = await p.evaluate(() => document.querySelector('#layer .mat-aa').getAttribute('aria-expanded'));
    ok(antes === 'false' && depois === 'true', 'toque no "Aa" abre o tamanho da letra (uma vez só, não abre e fecha)', antes + ' → ' + depois); await p.tap('#layer .mat-top .mat-aa'); await sleep(400);
    ok(await p.evaluate(() => document.querySelector('#layer .mat-aa').getAttribute('aria-expanded')) === 'false', 'segundo toque no "Aa" fecha') }
  { const r = await p.evaluate(async () => { const b = document.querySelector('#layer .mat-top .mat-v'); let n = 0; const f = e => { if (e.target === b) n++ }; window.addEventListener('click', f, true); const pt = b.getBoundingClientRect(); const T = (tipo, dx) => { const t = new Touch({ identifier: 1, target: b, clientX: pt.x + 20 + dx, clientY: pt.y + 20 }); b.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tipo === 'touchend' ? [] : [t], changedTouches: [t] })) };
      T('touchstart', 0); T('touchmove', 40); T('touchend', 40); await new Promise(r => setTimeout(r, 300)); window.removeEventListener('click', f, true); return { n, aberta: !!document.querySelector('#layer .mat') } });
    ok(r.n === 0 && r.aberta, 'dedo que arrasta 40 px em cima do Voltar não fecha a notícia (é arrasto, não toque)', JSON.stringify(r)) }
  await p.tap('#layer .mat-v'); await sleep(700); ok(await p.evaluate(() => !document.querySelector('#layer .mat')), 'o Voltar fecha a notícia com o tom Esquerda escolhido');
  await p.evaluate(id => abrirMateria(id), PID); await sleep(900); await p.tap('#layer .mt229 [data-lente="neutro"]'); await sleep(600); e = await est();
  ok(e && e.bot === 'neutro* direita esquerda' && e.lente === 'neutro' && !/contado pela/.test(e.h1), 'toque em Neutra: volta ao texto neutro', e && (e.h1 + ' | ' + e.bot));
  await p.tap('#layer .mat-v'); await sleep(600); ok(await p.evaluate(() => !document.querySelector('#layer .mat')), 'o Voltar fecha a notícia no tom neutro');
  if (global.__SEM) { await p.evaluate(id => abrirMateria(id), global.__SEM); await sleep(900); ok(await p.evaluate(() => !document.querySelector('#layer .mat .mt229')), 'notícia sem versões: sem o botão "Ler como"'); await p.evaluate(() => closeLayer()); await sleep(300) }
  // Últimas com o texto embrulhado
  const ult = await p.evaluate(id => { const l = tickerItens(15); const i = l.find(x => x.pid === id); return { tudoTexto: l.every(x => typeof x.txt === 'string'), txt: i && i.txt, bruto: typeof ((FEED.mudancas.itens.find(x => x.pid === id) || {}).texto) } }, PID);
  ok(ult.tudoTexto && ult.txt === 'Frase embrulhada das últimas' && ult.bruto === 'string', 'item das Últimas com o texto embrulhado num objeto é desembrulhado ao carregar', JSON.stringify(ult));
  const giro = await p.evaluate(async () => { try { go('feed'); await new Promise(r => setTimeout(r, 600)); igAbrir('_ult'); await new Promise(r => setTimeout(r, 900)); const s = document.querySelector('#layer .story'); const r = s ? (s.innerText || '').trim().length : -1; try { igFechar() } catch (e) { closeLayer() } return r } catch (e) { return 'ERRO ' + e.message } });
  ok(typeof giro === 'number' && giro > 20, 'o giro "Últimas" abre sem erro', giro);
  ok(!erros.length, 'sem erro de código', erros.join(' | '));
  const R = U.resumo(); console.log(`\nRESUMO t_tom_materia_r2: ${R.OKS} ok, ${R.FALHAS} falhas`); await b.close(); srv && srv.kill && srv.kill(); process.exit(R.FALHAS ? 1 : 0) })().catch(e => { console.error(e); process.exit(2) });
