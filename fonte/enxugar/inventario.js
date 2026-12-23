// Inventário das camadas do app (22/12, "enxugar as camadas"): lê fonte/app/src/js na ordem do pagina.html e diz,
// com um leitor de código de verdade (acorn), o que é peso morto e o que está empilhado.
//   node enxugar/inventario.js            → resumo
//   node enxugar/inventario.js --json     → tudo em JSON (para as ferramentas de limpeza)
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const SRC = path.join(__dirname, '..', 'app', 'src');
const ordem = [...fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8').matchAll(/js\/([\w.-]+\.js)/g)].map(m => m[1]);
const arqs = ordem.map(f => ({ f, s: fs.readFileSync(path.join(SRC, 'js', f), 'utf8') }));
const html = fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8');
const anda = (n, fn, pai) => { if (!n || typeof n.type !== 'string') return; fn(n, pai); for (const k in n) { const v = n[k]; if (k === 'type' || !v || typeof v !== 'object') continue; if (Array.isArray(v)) v.forEach(x => anda(x, fn, n)); else if (typeof v.type === 'string') anda(v, fn, n) } };
const usaId = (no, nome) => { let u = false; anda(no, n => { if (n.type === 'Identifier' && n.name === nome) u = true }); return u };
const ev = []; const erros = [];
for (const a of arqs) {
  let ast; try { ast = acorn.parse(a.s, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }) } catch (e) { erros.push(a.f + ': ' + e.message); continue }
  a.ast = ast;
  const topo = (corpo, salvos) => { for (const n of corpo) {
    if (n.type === 'FunctionDeclaration') ev.push({ nome: n.id.name, f: a.f, tipo: 'decl', ini: n.start, fim: n.end, corpo: n.body.start });
    else if (n.type === 'BlockStatement') { const s2 = {}; for (const x of n.body) if (x.type === 'VariableDeclaration') for (const d of x.declarations) if (d.init && d.init.type === 'Identifier' && d.id.type === 'Identifier') s2[d.init.name] = d.id.name; topo(n.body, { ...salvos, ...s2 }) }
    else if (n.type === 'VariableDeclaration') { for (const d of n.declarations) if (d.init && d.init.type === 'Identifier' && d.id.type === 'Identifier') salvos[d.init.name] = d.id.name }
    else if (n.type === 'ExpressionStatement') { const es = n.expression.type === 'SequenceExpression' ? n.expression.expressions : [n.expression];
      for (const e of es) if (e.type === 'AssignmentExpression' && e.operator === '=' && e.left.type === 'Identifier' && /Function/.test(e.right.type)) {
        const nome = e.left.name, sv = salvos[nome]; const chama = sv ? usaId(e.right, sv) : false;
        ev.push({ nome, f: a.f, tipo: chama ? 'embrulha' : 'substitui', ini: n.start, fim: n.end, salvo: sv || null, corpo: e.right.body.type === 'BlockStatement' ? e.right.body.start : null, so: es.length === 1 }) } } } };
  topo(ast.body, {});
}
const todos = arqs.map(a => a.s).join('\n') + html; const conta = {}; for (const m of todos.matchAll(/[A-Za-z_$][\w$]*/g)) conta[m[0]] = (conta[m[0]] || 0) + 1;
const por = {}; ev.forEach(e => (por[e.nome] = por[e.nome] || []).push(e));
const R = { arquivos: arqs.length, linhas: todos.split('\n').length, kb: Math.round(Buffer.byteLength(arqs.map(a => a.s).join('')) / 1024), erros, funcoes: ev.filter(e => e.tipo === 'decl').length, mortas: [], duplas: [], substituidas: [], pilhas: [] };
for (const [nome, l] of Object.entries(por)) { const ds = l.filter(e => e.tipo === 'decl');
  if (ds.length && l.length === ds.length && conta[nome] === ds.length) R.mortas.push({ nome, onde: ds.map(d => ({ f: d.f, ini: d.ini, fim: d.fim })) });
  if (ds.length > 1) R.duplas.push({ nome, onde: ds.map(d => ({ f: d.f, ini: d.ini, fim: d.fim })) });
  const iu = l.map(e => e.tipo).lastIndexOf('substitui'); const toco = e => e.tipo === 'decl' && e.fim - e.ini <= ('function ' + nome + '(){}').length; /* toco deixado pelo passo 2 não conta */
  if (ds.length && iu > 0 && l.slice(0, iu).some(e => !toco(e))) R.substituidas.push({ nome, antes: l.slice(0, iu).filter(e => !toco(e)).map(e => ({ f: e.f, tipo: e.tipo, ini: e.ini, fim: e.fim, corpo: e.corpo, so: e.so })), vale: l[iu].f, depois: l.slice(iu + 1).length });
  const emb = l.filter(e => e.tipo === 'embrulha').length; if (emb >= 1) R.pilhas.push({ nome, camadas: emb, arquivos: l.map(e => e.f.slice(0, 3)), versoes: l.map(e => ({ f: e.f, tipo: e.tipo, ini: e.ini, fim: e.fim, corpo: e.corpo, salvo: e.salvo || null, so: e.so })) }) }
R.pilhas.sort((a, b) => b.camadas - a.camadas);
if (process.argv.includes('--json')) console.log(JSON.stringify(R));
else { const b = l => l.reduce((t, x) => t + (x.fim - x.ini), 0);
  console.log(`${R.arquivos} arquivos · ${R.linhas} linhas · ${R.kb} KB · ${R.funcoes} funções` + (erros.length ? ` · NÃO LEU: ${erros.join('; ')}` : ''));
  console.log(`1. nunca chamadas: ${R.mortas.length} (${b(R.mortas.flatMap(m => m.onde))} letras) → ${R.mortas.map(m => m.nome).join(', ')}`);
  console.log(`2. declaradas duas vezes: ${R.duplas.length} → ${R.duplas.map(m => m.nome).join(', ')}`);
  console.log(`3. substituídas por inteiro depois (a versão antiga é peso morto): ${R.substituidas.length} funções, ${b(R.substituidas.flatMap(m => m.antes))} letras`);
  console.log(`4. empilhadas (uma versão chama a anterior): ${R.pilhas.length} funções, ${R.pilhas.reduce((t, p) => t + p.camadas, 0)} camadas; com 4 ou mais: ${R.pilhas.filter(p => p.camadas >= 4).length}`);
  console.log('   as mais empilhadas: ' + R.pilhas.slice(0, 12).map(p => `${p.nome} (${p.camadas})`).join(', ')) }
