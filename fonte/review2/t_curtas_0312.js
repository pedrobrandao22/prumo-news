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
  ok(cp.polVis === 4 && /mais 2 de Política/.test(cp.mais || ''), `Capa: 4 por seção e "mais N" para o resto (${cp.polVis}, ${cp.mais})`);
  ok(cp.txt && cp.semTxt === true && cp.img === 0, 'Capa: a curta mostra o texto; a breve antiga só o título; sem imagem');
  await page.evaluate(() => document.querySelector('#v-capa .ct222-mais button').click()); await sleep(200);
  ok(await page.evaluate(() => [...document.querySelectorAll('#v-capa .ct222-s')[0].querySelectorAll('li')].filter(e => getComputedStyle(e).display !== 'none').length) === 6, 'Capa: "mais N" abre as outras da seção e some');
  await page.evaluate(() => document.querySelector('#v-capa .ct222-s li button[data-ct222]').click()); await esperar(page, () => !!document.querySelector('.sheet .ct222-tx'), null, 4000); await sleep(300);
  const f = await page.evaluate(() => { const s = document.querySelector('.sheet'); const a = s.querySelector('a.btn'); return { tx: s.querySelector('.ct222-tx').textContent, a: a && a.textContent, href: a && a.href, nota: /só traz o título e o link/.test(s.textContent), meta: s.textContent } });
  ok(/Primeira frase/.test(f.tx) && /Ler em g1/.test(f.a || '') && /teste-politica/.test(f.href || ''), `folha da curta: texto inteiro e o link do veículo (${f.a})`);
  ok(!f.nota && /3 veículos/.test(f.meta), 'folha da curta: sem o aviso antigo de "só título e link"; diz quantos veículos noticiaram');
  await page.evaluate(() => closeLayer()); await sleep(300);
  // seção oculta pelo leitor não aparece
  await page.evaluate(() => { PREF.ocultas = ['politica']; renderCapa() }); await sleep(300);
  ok(await page.evaluate(() => ![...document.querySelectorAll('#v-capa .ct222-s h4')].some(h => h.textContent === 'Política')), 'Capa: seção que o leitor escondeu não traz curtas');
  await page.evaluate(() => { PREF.ocultas = []; renderCapa() }); await sleep(200);
  // Feed: lista do fim com o texto
  await page.evaluate(() => { go('feed'); try { renderPosts() } catch (e) { } }); await esperar(page, () => !!document.querySelector('#posts .post'), null, 8000); await sleep(700);
  const fd = await page.evaluate(() => { const x = document.getElementById('extra'); return { h: [...x.querySelectorAll('h4')].map(e => e.textContent), n: x.querySelectorAll('.brv li').length, tx: x.querySelectorAll('.brv .ct222-x').length } });
  ok(fd.h.includes('Mais notícias') && fd.n === 8 && fd.tx === 7, `Feed: "Mais notícias" no fim, com o texto das curtas (${JSON.stringify(fd)})`);
  await page.evaluate(() => document.querySelector('#extra .brv-b').click()); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.sheet .ct222-tx')), 'Feed: tocar na curta abre a mesma folha com o texto');
  ok(!(page._erros || []).length, `sem erro de página (${(page._erros || []).slice(0, 2).join(' | ')})`);
  await b.close();
  const R = U.resumo(); console.log(`\nRESUMO t_curtas_0312: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
