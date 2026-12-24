// Mede qual visual (CSS) a ABERTURA do app usa e grava a lista em peso/visual.json (peso/visual.js usa na montagem).
//   node peso/visual-medir.js <URL do Supabase> <chave publicável> <pasta com os dados do dia: feed*.json, feed-det, m, ...>
// Abre o app na Capa em várias situações (celular claro e escuro, celular pequeno, tablet, computador, primeira visita e volta,
// sem internet, edição de teste), rola a Capa e anota as regras usadas. Depois ALARGA a lista: entra também toda regra cujo
// seletor só fala de classes e ids que existem na tela na abertura (cobre o que a medição não viu: dedo em cima, foco, variações).
// O que ficar de fora não se perde: chega com o visual completo logo depois da Capa.
const U = require('../t_util'); const cp = require('child_process'), fs = require('fs'), path = require('path'); const { regras } = require('./visual-regras');
const [url, chave, dados] = process.argv.slice(2); const DIR = '/tmp/visual-medir', PORTA = 8765;
cp.execFileSync('python3', [path.join(__dirname, '..', 'build.py'), url, chave, '--saida', DIR, '--sem-visual'], { stdio: 'ignore' });
const copia = teste => { for (const f of ['feed-leve.json', 'feed-det', 'm', 'indicadores.json', 'novidades.json', 'oficiais.json', 'placar.json', 'fotos-arquivo.json', 'acervo']) { cp.execSync(`rm -rf ${DIR}/${f}`); if (!teste && dados && fs.existsSync(path.join(dados, f))) cp.execSync(`cp -r ${path.join(dados, f)} ${DIR}/${f}`) } if (!teste && dados) fs.copyFileSync(path.join(dados, 'feed.json'), path.join(DIR, 'feed.json')); else fs.copyFileSync(path.join(__dirname, '..', 'app', 'feed.json'), path.join(DIR, 'feed.json')) };
const SIT = [['celular claro', { width: 390, height: 844 }, true, 'light'], ['celular escuro', { width: 390, height: 844 }, true, 'dark'], ['celular pequeno', { width: 320, height: 568 }, true, 'light'], ['celular grande', { width: 430, height: 932 }, true, 'light'], ['tablet', { width: 820, height: 1180 }, true, 'light'], ['computador', { width: 1280, height: 800 }, false, 'light'], ['computador escuro', { width: 1440, height: 900 }, false, 'dark'], ['janela estreita', { width: 700, height: 800 }, false, 'light']];
(async () => { const srv = cp.spawn('python3', ['-m', 'http.server', String(PORTA)], { cwd: DIR, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await U.navegador();
  const usado = new Map(), CL = new Set(), IDS = new Set(), erros = [];
  const olha = async p => { const r = await p.evaluate(() => { const c = new Set(), i = new Set(); document.querySelectorAll('*').forEach(e => { e.classList && e.classList.forEach(x => c.add(x)); if (e.id) i.add(e.id) }); return [[...c], [...i]] }).catch(() => [[], []]); r[0].forEach(x => CL.add(x)); r[1].forEach(x => IDS.add(x)) };
  for (const teste of [false, true]) { copia(teste);
    for (const [nome, vp, movel, cor] of SIT) { if (teste && !/celular claro|computador$/.test(nome)) continue;
      const ctx = await b.newContext({ viewport: vp, isMobile: movel, hasTouch: movel, serviceWorkers: 'block', colorScheme: cor }); const p = await ctx.newPage(); p.on('pageerror', e => erros.push(nome + ': ' + String(e.message).slice(0, 80)));
      await p.addInitScript(() => { try { localStorage.setItem('prumo-teste-capa', '1') } catch (e) {} }); await p.coverage.startCSSCoverage({ resetOnNavigation: false });
      await p.goto(`http://localhost:${PORTA}/index.html`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300); await olha(p); await p.waitForTimeout(1200); await olha(p); await p.waitForTimeout(4500); await olha(p);
      const rola = async () => { const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < Math.min(h, 16000); y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120) } await olha(p); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300) };
      await rola(); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); await olha(p); await p.waitForTimeout(5000); await olha(p); await rola();
      if (/celular claro|computador$/.test(nome)) { await ctx.setOffline(true); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(4000); await olha(p); await ctx.setOffline(false) }
      for (const e of await p.coverage.stopCSSCoverage()) { const u = usado.get(e.text) || []; e.ranges.forEach(r => u.push([r.start, r.end])); usado.set(e.text, u) } await ctx.close() } }
  await b.close(); srv.kill();
  const h = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'); const quer = new Set(); let nReg = 0, nCob = 0, tam = 0, tamQ = 0;
  const limpa = sel => sel.replace(/:(?:not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').replace(/"[^"]*"|'[^']*'/g, '');
  // 24/12: famílias. Uma classe de estado que só aparece em certa hora ou com certo dado (ex.: .cm168-passou, item da agenda que já passou)
  // não está na tela na medição. Se a tela da abertura tem alguma classe da mesma família (cm168-..., cp225-..., cp-...), a regra entra.
  const fam = c => { const m = /^([a-z]+\d+[a-z]?)(?:-|$)|^([a-z][a-z0-9]+)-/.exec(c); return m ? (m[1] || m[2]) : '' }; const FAM = new Set([...CL].map(fam).filter(Boolean));
  const serve = sel => { const s = limpa(sel); const cs = s.match(/\.(-?[_a-zA-Z][\w-]*)/g) || [], is = s.match(/#(-?[_a-zA-Z][\w-]*)/g) || []; return cs.every(c => CL.has(c.slice(1)) || FAM.has(fam(c.slice(1)))) && is.every(i => IDS.has(i.slice(1))) };
  const partes = pre => { const o = []; let n = 0, a = 0; for (let i = 0; i < pre.length; i++) { const c = pre[i]; if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n--; else if (c === ',' && !n) { o.push(pre.slice(a, i)); a = i + 1 } } o.push(pre.slice(a)); return o };
  for (const m of h.matchAll(/<style>([\s\S]*?)<\/style>/g)) { const css = m[1]; const us = (usado.get(css) || []).sort((a, c) => a[0] - c[0]); const { plano } = regras(css);
    for (const r of plano) { nReg++; tam += r.fim - r.ini; const cob = us.some(u => u[0] < r.fim && u[1] > r.ini); if (cob) nCob++; if (cob || partes(r.pre).some(serve)) { quer.add(r.chave); tamQ += r.fim - r.ini } } }
  // 24/12: a lista ACUMULA. O que a Capa mostra muda com a hora e com a edição (faixa Agora, agenda que já passou, placar...);
  // uma medição nova não pode tirar o que outra já viu. As chaves antigas que ainda existem no visual ficam. Para recomeçar: --do-zero.
  let herd = 0; if (!process.argv.includes('--do-zero')) { try { const ant = JSON.parse(fs.readFileSync(path.join(__dirname, 'visual.json'), 'utf8')).regras || []; const vivas = new Set(); for (const m of h.matchAll(/<style>([\s\S]*?)<\/style>/g)) for (const r of regras(m[1]).plano) vivas.add(r.chave); for (const k of ant) if (vivas.has(k) && !quer.has(k)) { quer.add(k); herd++ } } catch (e) {} }
  console.log('herdadas da lista anterior:', herd, '· total na lista:', quer.size);
  fs.writeFileSync(path.join(__dirname, 'visual.json'), JSON.stringify({ medido: new Date().toISOString(), situacoes: SIT.length, regras: [...quer].sort() }));
  console.log(`regras: ${nReg} · usadas na medição: ${nCob} · na lista (com o alargamento): ${quer.size} · ${Math.round(tamQ / 1024)} KB de ${Math.round(tam / 1024)} KB · classes vistas na abertura: ${CL.size} · famílias: ${FAM.size}` + (erros.length ? ' · ERROS: ' + [...new Set(erros)].slice(0, 3).join(' | ') : '')); process.exit(0) })().catch(e => { console.error(e); process.exit(2) });
