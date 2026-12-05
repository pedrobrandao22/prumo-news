// 222 (03/12, Pedro): curtas — "Mais notícias" na Capa por seção (com "Demais notícias"), texto na lista do Feed e folha com o texto. Porta 9452.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9452, BASE = `http://localhost:${PORTA}/index.html`;
(async () => {
  U.servir('site', PORTA); await sleep(700); U.feedFresco('site');
  const b = await U.navegador(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1'); localStorage.setItem('prumo-teste-tour', '1') } catch (e) { } });
  const page = U.erros(await ctx.newPage(), 'curtas');
  await page.goto(BASE); await esperar(page, () => document.querySelectorAll('#v-capa .cpi').length > 0, null, 15000); await sleep(800);
  // edição de teste com curtas: 6 de política (4 aparecem + "mais 2"), 1 de demais, 1 breve antiga (sem texto)
  await page.evaluate(() => { const h = new Date().toISOString(); const c = (i, s, tx) => ({ titulo: `Curta ${i} de ${s} sobre um assunto de teste`, texto: tx ? `Primeira frase da curta ${i}. Segunda frase, com o que aconteceu e o que vem depois.` : undefined, fonte: 'g1', url: `https://g1.globo.com/teste-${s}-${i}.ghtml`, secao: s, hora: h, veiculos: 3 });
    FEED.breves = [1, 2, 3, 4, 5, 6].map(i => c(i, 'politica', 1)).concat([c(7, 'demais', 1), c(8, 'mundo', 0)]); renderCapa() }); await sleep(500);
  const cp = await page.evaluate(() => { const s = [...document.querySelectorAll('#v-capa .ct222-s')]; const v = e => getComputedStyle(e).display !== 'none';
    return { h: (document.querySelector('#v-capa .ct222-h h3') || {}).textContent, secs: s.map(x => x.querySelector('h4').textContent), polVis: [...s[0].querySelectorAll('li:not(.ct222-mais)')].filter(v).length, mais: (s[0].querySelector('.ct222-mais button') || {}).textContent,
      txt: !!s[0].querySelector('li .ct222-x'), semTxt: s.find(x => /Mundo/.test(x.querySelector('h4').textContent)) ? !s.find(x => /Mundo/.test(x.querySelector('h4').textContent)).querySelector('.ct222-x') : null, img: document.querySelectorAll('#v-capa .ct222 img').length } });
  ok(cp.h === 'Mais notícias', `Capa: bloco "Mais notícias" (${cp.h})`);
  ok(cp.secs[0] === 'Política' && cp.secs[cp.secs.length - 1] === 'Demais notícias', `Capa: curtas por seção, "Demais notícias" por último (${cp.secs.join(', ')})`);
  const ord = await page.evaluate(() => [...document.querySelectorAll('#v-capa .cp-h h3')].map(h => h.textContent.trim()));
  ok(ord.indexOf('Mais notícias') >= 0 && (ord.indexOf('Para acompanhar') < 0 || ord.indexOf('Mais notícias') < ord.indexOf('Para acompanhar')) && (ord.indexOf('Últimas') < 0 || ord.indexOf('Mais notícias') < ord.indexOf('Últimas')), `Capa: "Mais notícias" vem antes de "Para acompanhar" e de "Últimas" (${ord.slice(-5).join(' | ')})`);
  ok(cp.polVis === 4 && /mais 2 de Política/.test(cp.mais || ''), `Capa: 4 por seção e "mais N" para o resto (${cp.polVis}, ${cp.mais})`);
  ok(cp.txt && cp.semTxt === true, 'Capa: a curta mostra o texto; a breve antiga só o título');
  await page.evaluate(() => document.querySelector('#v-capa .ct222-mais button').click()); await sleep(200);
  ok(await page.evaluate(() => [...document.querySelectorAll('#v-capa .ct222-s')[0].querySelectorAll('li')].filter(e => getComputedStyle(e).display !== 'none').length) === 6, 'Capa: "mais N" abre as outras da seção e some');
  await page.evaluate(() => document.querySelector('#v-capa .ct222-s li button[data-ct222]').click()); await esperar(page, () => !!document.querySelector('.sheet .ct222-tx'), null, 4000); await sleep(300);
  const f = await page.evaluate(() => { const s = document.querySelector('.sheet'); const a = s.querySelector('a.btn'); return { tx: s.querySelector('.ct222-tx').textContent, a: a && a.textContent, href: a && a.href, nota: /só traz o título e o link/.test(s.textContent), meta: s.textContent } });
  ok(/Primeira frase/.test(f.tx) && /Ler em g1/.test(f.a || '') && /teste-politica/.test(f.href || ''), `folha da curta: texto inteiro e o link do veículo (${f.a})`);
  ok(!f.nota && /3 veículos/.test(f.meta), 'folha da curta: sem o aviso antigo de "só título e link"; diz quantos veículos noticiaram');
  await page.evaluate(() => closeLayer()); await sleep(300);
  ok(await page.evaluate(() => ct223Comeco('Incêndio atinge supermercado em Belo Horizonte e esvazia hospital') === 'Incêndio atinge supermercado em Belo' && ct223Comeco('Título curto') === 'Título curto'), 'foto da curta: procura só no começo do título (o assunto do fim não puxa foto)');
  // 04/12: Capa em resumo (CT222.resumo) — lista única das mais noticiadas, sem texto, e botão que abre todas por seção
  const rs = await page.evaluate(() => { const h = new Date().toISOString(); const guard = FEED.breves; FEED.breves = Array.from({ length: 12 }, (_, i) => ({ titulo: `Curta número ${i + 1} sobre o assunto ${i + 1}`, texto: 'Primeira frase da curta. Segunda frase, com o que aconteceu e o que vem depois.', fonte: 'g1', url: `https://g1.globo.com/r-${i}.ghtml`, secao: i % 2 ? 'mundo' : 'politica', hora: h, veiculos: i + 2 }));
    CT222.resumo = true; CT222.aberto = false; CAPA_SIG = 'r1'; renderCapa(); const q = s => [...document.querySelectorAll('#v-capa ' + s)];
    const a = { n: q('.ct222-res li:not(.ct222-mais)').length, t: q('.ct222-res li b').map(b => b.textContent), sec: q('.ct222-res .ct222-sec').length, txt: q('.ct222-res .ct222-x').filter(e => e.offsetHeight > 0).length, bt: (q('[data-ct222todas]')[0] || {}).textContent };
    q('[data-ct222todas]')[0].click(); a.secs = q('.ct222-s h4').map(h => h.textContent); a.res = q('.ct222-res').length;
    CT222.resumo = false; CT222.aberto = false; FEED.breves = guard; CAPA_SIG = 'r2'; renderCapa(); return a });
  ok(rs.n === 8 && new Set(rs.t).size === 8 && /número 12/.test(rs.t[0]) && rs.sec === 8 && rs.txt === 0, `Capa em resumo: as 8 curtas mais noticiadas, sem repetir, com a seção em cima e sem o texto (${rs.t[0]})`);
  ok(/Ver as 12 curtas/.test(rs.bt || '') && rs.res === 0 && rs.secs.includes('Política') && rs.secs.includes('Mundo'), `Capa em resumo: o botão abre todas, por seção, ali mesmo (${rs.bt})`);
  // seção oculta pelo leitor não aparece
  await page.evaluate(() => { PREF.ocultas = ['politica']; renderCapa() }); await sleep(300);
  ok(await page.evaluate(() => ![...document.querySelectorAll('#v-capa .ct222-s h4')].some(h => h.textContent === 'Política')), 'Capa: seção que o leitor escondeu não traz curtas');
  await page.evaluate(() => { PREF.ocultas = []; renderCapa() }); await sleep(200);
  // Feed: lista do fim com o texto
  await page.evaluate(() => { go('feed'); try { renderPosts() } catch (e) { } }); await esperar(page, () => !!document.querySelector('#posts .post'), null, 8000); await sleep(700);
  const fd = await page.evaluate(() => { const x = document.getElementById('extra'); return { h: [...x.querySelectorAll('h4')].map(e => e.textContent), n: x.querySelectorAll('.brv li').length, tx: x.querySelectorAll('.brv .ct222-x').length } });
  fd.vis = await page.evaluate(() => [...document.querySelectorAll('#extra .brv li')].filter(li => !li.hidden).length);
  ok(fd.h.includes('Mais notícias') && fd.n === 8 && fd.vis === 1, `Feed: a lista do fim fica só com a breve antiga (as curtas estão nos carrosséis) (${JSON.stringify(fd)})`);
  // 223: carrosséis no Feed
  for (let k = 0; k < 10; k++) { await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); try { carregarMais(true) } catch (e) { } }); await sleep(250) }
  const cr = await page.evaluate(() => { const c = [...document.querySelectorAll('#posts .ct223-p')]; const pol = c.find(x => x.dataset.ct223sec === 'politica');
    return { secs: c.map(x => x.dataset.ct223sec), h: c.map(x => x.querySelector('h3').textContent), nPol: pol ? pol.querySelectorAll('.ct223-sl').length : 0, pag: pol ? pol.querySelector('.ct223-sl i em').textContent : '', dup: c.length !== new Set(c.map(x => x.dataset.ct223sec)).size,
      antes: pol ? [...document.querySelectorAll('#posts > *')].filter(e => e.matches('.post')).findIndex(e => !!(pol.compareDocumentPosition(e) & 4)) : -9, larg: pol ? Math.round(pol.querySelector('.ct223-sl').getBoundingClientRect().width / innerWidth * 100) : 0 } });
  ok(cr.secs.join() === 'politica,demais' && cr.h[0] === 'Outras notícias de Política' && cr.h[1] === 'Demais notícias' && !cr.dup, `Feed: um carrossel de curtas por seção (${cr.h.join(' | ')})`);
  ok(cr.nPol === 6 && cr.pag === '1 de 6' && cr.larg > 70 && cr.larg < 95, `Feed: 1 curta por página, com a próxima aparecendo na beirada (${cr.nPol}, ${cr.pag}, ${cr.larg}%)`);
  ok(cr.antes === 3 || cr.antes === -1, `Feed: o 1º carrossel vem depois da 3ª notícia (ou no fim, se houver menos) (${cr.antes})`);
  await page.evaluate(() => document.querySelector('#posts .ct223-sl').click()); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.sheet .ct222-tx')), 'Feed: tocar na curta do carrossel abre a folha com o texto');
  await page.evaluate(() => closeLayer()); await sleep(300);
  await page.evaluate(() => { FILTRO = 'politica'; renderPosts() }); await sleep(500);
  ok(await page.evaluate(() => [...document.querySelectorAll('#posts .ct223-p')].map(x => x.dataset.ct223sec).join()) === 'politica', 'Feed filtrado por seção: só o carrossel daquela seção');
  await page.evaluate(() => { FILTRO = 'tudo'; renderPosts(); window.scrollTo(0, 0) }); await sleep(500);
  // 223: giro "Mais notícias"
  const q = await page.evaluate(() => { renderSecs(); const b = document.querySelector('#secs [data-ct223giro]'); return b ? { a: b.getAttribute('aria-label'), n: document.querySelectorAll('#secs [data-ct223giro]').length, ordem: storyOrdem().slice(-1)[0] } : null });
  ok(q && /7 curtas/.test(q.a) && q.n === 1 && q.ordem === '_mais', `giro: quadro "Mais notícias" no topo do Feed, no fim da fila (${JSON.stringify(q)})`);
  await page.evaluate(() => document.querySelector('#secs [data-ct223giro]').click()); await esperar(page, () => !!document.querySelector('#layer .ct223-st'), null, 5000); await sleep(600);
  const g1 = await page.evaluate(() => ({ h: document.querySelector('#layer .ct223-st h2').textContent, tx: document.querySelector('#layer .ct223-sx').textContent, bars: document.querySelectorAll('#layer .ct223-st .bars i').length, ler: (document.querySelector('#layer .ct223-ler') || {}).href || '', i: ST.i }));
  ok(/^Curta \d de/.test(g1.h) && /Primeira frase/.test(g1.tx) && g1.bars === 7 && /teste-/.test(g1.ler), `giro: 1 curta por quadro, com título, texto e link do veículo (${g1.h}, ${g1.bars} quadros)`);
  await page.evaluate(() => storyGo(1)); await sleep(700);
  ok(await page.evaluate(() => ST.sec === '_mais' && ST.i === 1 && !!document.querySelector('#layer .ct223-st')), 'giro: toque à direita passa para a próxima curta');
  await page.evaluate(() => { ST.i = ST.itens.length - 1; drawStory(); }); await sleep(300); await page.evaluate(() => storyGo(1)); await sleep(900);
  ok(await page.evaluate(() => !document.querySelector('#layer .story')), 'giro: depois da última curta, o giro fecha');
  ok(await page.evaluate(() => { renderSecs(); const r = document.querySelector('#secs [data-ct223giro] .ig-r'); return !!r && document.querySelectorAll('#secs [data-ct223giro]').length === 1 }), 'giro: o quadro continua um só depois de redesenhar');
  ok(!(page._erros || []).length, `sem erro de página (${(page._erros || []).slice(0, 2).join(' | ')})`);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_curtas_0312: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
