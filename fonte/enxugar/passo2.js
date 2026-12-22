// Passo 2 do enxugamento: tira a versão ANTIGA das funções que foram substituídas por inteiro mais tarde.
// Só sai o que a prova de execução (enxugar/marcar.js + bateria completa com PRUMO_VELHA) mostrou que NUNCA roda:
//   node enxugar/passo2.js /tmp/rev/velha-resultado.json      ({"nunca":["nome@arq#i",...]})
// A declaração antiga vira um toco de uma linha (function x(){}), para o nome continuar existindo até a versão que vale
// assumir; a camada antiga escrita como "x=function(){...}" sai inteira. Fica tudo o que alguém guardou para chamar depois
// (const velho=x usado em outro lugar).
const fs = require('fs'), path = require('path'), cp = require('child_process'), acorn = require('acorn');
const R = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'inventario.js'), '--json'], { maxBuffer: 1e8 }));
const nunca = new Set(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).nunca);
const SRC = path.join(__dirname, '..', 'app', 'src');
const ordem = [...fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8').matchAll(/js\/([\w.-]+\.js)/g)].map(m => m[1]);
const txt = {}; ordem.forEach(f => txt[f] = fs.readFileSync(path.join(SRC, 'js', f), 'utf8'));
const anda = (n, fn) => { if (!n || typeof n.type !== 'string') return; fn(n); for (const k in n) { const v = n[k]; if (k === 'type' || !v || typeof v !== 'object') continue; if (Array.isArray(v)) v.forEach(x => anda(x, fn)); else if (typeof v.type === 'string') anda(v, fn) } };
// quem guardou a função num nome (const velho = x) e onde
const guardas = {}; for (const f of ordem) { let ast; try { ast = acorn.parse(txt[f], { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }) } catch (e) { continue }
  anda(ast, n => { if (n.type === 'VariableDeclarator' && n.init && n.init.type === 'Identifier' && n.id.type === 'Identifier') (guardas[n.init.name] = guardas[n.init.name] || []).push({ f, pos: n.start, fim: n.end, nome: n.id.name }) }) }
const antesDe = (a, b) => ordem.indexOf(a.f) < ordem.indexOf(b.f) || (a.f === b.f && a.pos < b.pos);
const cortes = {}; const log = []; let fica = 0;
for (const s of R.substituidas) {
  const cand = s.antes.map((a, i) => ({ ...a, pos: a.ini, id: `${s.nome}@${a.f.slice(0, 3)}#${i}` }));
  const sai = cand.filter(c => nunca.has(c.id) && (c.tipo === 'decl' || c.so));
  if (!sai.length) { fica += cand.length; continue }
  // uma guarda (const g = nome) feita depois de uma versão antiga e usada FORA dos trechos que saem mantém viva essa versão e as anteriores
  const fora = (g) => { let n = 0; const re = new RegExp('(?<![\\w$.])' + g.nome.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
    for (const f of ordem) for (const m of txt[f].matchAll(re)) { const p = m.index; if (f === g.f && p >= g.pos && p < g.fim) continue; if (sai.some(c => c.f === f && p >= c.ini && p < c.fim)) continue; n++ } return n };
  const vivas = (guardas[s.nome] || []).filter(g => fora(g) > 0);
  for (const c of sai) { if (vivas.some(g => antesDe(c, g))) { fica++; log.push(`fica (alguém guardou para chamar): ${c.id}`); continue } (cortes[c.f] = cortes[c.f] || []).push({ ...c, nomeF: s.nome }) }
  fica += cand.length - sai.length }
let total = 0, n = 0;
for (const [f, cs] of Object.entries(cortes)) { let s = txt[f];
  for (const c of cs.sort((a, b) => b.ini - a.ini)) { const velho = s.slice(c.ini, c.fim); let novo = '';
    if (c.tipo === 'decl') { const m = velho.match(/^(async\s+)?function\s+[\w$]+\s*\(/); if (!m) { log.push('pulei (forma estranha): ' + c.id); continue } novo = `function ${c.nomeF}(){}` }
    let fim = c.fim; if (!novo) { while (s[fim] === ';' || s[fim] === ' ') fim++; if (s[fim] === '\n' && (c.ini === 0 || s[c.ini - 1] === '\n')) fim++ }
    s = s.slice(0, c.ini) + novo + s.slice(fim); total += (fim - c.ini) - novo.length; n++; log.push(`saiu: ${c.id} (${c.tipo})`) }
  acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }); fs.writeFileSync(path.join(SRC, 'js', f), s) }
console.log(log.join('\n')); console.log(`versões antigas tiradas: ${n} · letras: ${total} · ficaram: ${fica}`);
