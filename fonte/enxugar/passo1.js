// Passo 1 do enxugamento: tira as funções que ninguém chama (nem o app, nem os testes) e a 1ª versão das declaradas duas vezes.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'inventario.js'), '--json'], { maxBuffer: 1e8 }));
const SRC = path.join(__dirname, '..', 'app', 'src');
const ordem = [...fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8').matchAll(/js\/([\w.-]+\.js)/g)].map(m => m[1]);
const testes = ['..', '../review2', '../testador'].flatMap(d => fs.readdirSync(path.join(__dirname, d)).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(__dirname, d, f), 'utf8'))).join('\n');
const cortes = {}; const log = [];
for (const m of R.mortas) { if (new RegExp('\\b' + m.nome.replace(/\$/g, '\\$') + '\\b').test(testes)) { log.push('fica (os testes usam): ' + m.nome); continue }
  for (const o of m.onde) (cortes[o.f] = cortes[o.f] || []).push({ ...o, nome: m.nome }) }
for (const d of R.duplas) { const o = d.onde.slice().sort((a, b) => ordem.indexOf(a.f) - ordem.indexOf(b.f)); for (const x of o.slice(0, -1)) (cortes[x.f] = cortes[x.f] || []).push({ ...x, nome: d.nome + ' (1ª versão; vale a de ' + o[o.length - 1].f.slice(0, 3) + ')' }) }
let total = 0;
for (const [f, cs] of Object.entries(cortes)) { const p = path.join(SRC, 'js', f); let s = fs.readFileSync(p, 'utf8');
  for (const c of cs.sort((a, b) => b.ini - a.ini)) { let fim = c.fim; while (s[fim] === ' ' || s[fim] === ';') fim++; if (s[fim] === '\n') fim++; total += fim - c.ini; s = s.slice(0, c.ini) + s.slice(fim); log.push(`saiu de ${f.slice(0, 3)}: ${c.nome}`) }
  fs.writeFileSync(p, s) }
console.log(log.join('\n')); console.log('letras tiradas:', total);
