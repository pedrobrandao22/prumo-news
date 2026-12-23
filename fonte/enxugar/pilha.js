// Mostra todas as camadas de uma função (ou de um prefixo), na ordem em que o app carrega:  node enxugar/pilha.js pubCarregar [--texto]
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const SRC = path.join(__dirname, '..', 'app', 'src');
const ordem = [...fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8').matchAll(/js\/([\w.-]+\.js)/g)].map(m => m[1]);
const alvo = process.argv[2], re = new RegExp('^' + alvo), texto = process.argv.includes('--texto'); const out = {};
for (const f of ordem) { const s = fs.readFileSync(path.join(SRC, 'js', f), 'utf8'); let ast; try { ast = acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }) } catch (e) { continue }
  const topo = (corpo, salvos, bloco) => { for (const n of corpo) {
    if (n.type === 'FunctionDeclaration' && re.test(n.id.name)) (out[n.id.name] = out[n.id.name] || []).push({ f, tipo: 'decl', t: s.slice(n.start, n.end), lin: s.slice(0, n.start).split('\n').length });
    else if (n.type === 'BlockStatement') { const s2 = {}; for (const x of n.body) if (x.type === 'VariableDeclaration') for (const d of x.declarations) if (d.init && d.init.type === 'Identifier' && d.id.type === 'Identifier') s2[d.init.name] = d.id.name; topo(n.body, { ...salvos, ...s2 }, n) }
    else if (n.type === 'VariableDeclaration') { for (const d of n.declarations) if (d.init && d.init.type === 'Identifier' && d.id.type === 'Identifier') salvos[d.init.name] = d.id.name }
    else if (n.type === 'ExpressionStatement') { const es = n.expression.type === 'SequenceExpression' ? n.expression.expressions : [n.expression];
      for (const e of es) if (e.type === 'AssignmentExpression' && e.left.type === 'Identifier' && re.test(e.left.name) && /Function/.test(e.right.type)) (out[e.left.name] = out[e.left.name] || []).push({ f, tipo: 'camada', salvo: salvos[e.left.name] || null, noBloco: !!bloco, blocoTam: bloco ? bloco.end - bloco.start : 0, t: s.slice(n.start, n.end), lin: s.slice(0, n.start).split('\n').length }) } } };
  topo(ast.body, {}, null) }
for (const [n, l] of Object.entries(out)) { if (l.length < 2 && !texto) continue; console.log(`\n=== ${n}: ${l.length} versões`); for (const x of l) { console.log(`--- ${x.f.slice(0, 40)}:${x.lin} ${x.tipo}${x.salvo ? ' (guarda em ' + x.salvo + ')' : ''}${x.noBloco ? ' [bloco ' + x.blocoTam + ']' : ''} ${x.t.length} letras`); if (texto) console.log(x.t) } }
