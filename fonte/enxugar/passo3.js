// Passo 3 do enxugamento: JUNTA as camadas de uma função num lugar só, sem mudar o que ela faz.
//   node enxugar/passo3.js '<regex dos nomes>' [--boot /tmp/rev/boot.json] [--ver]
// Hoje:   function x(){A}  ...  {const _v=x; x=function(){B(_v)}}  ...  {const _w=x; x=function(){C(_w)}}   (em 3 arquivos)
// Depois: function x(...a){const x$0=function(){A}; const x$1=function(){B(x$0)}; const x$2=function(){C(x$1)}; return x$2.apply(this,a)}
// As camadas continuam as mesmas, na mesma ordem, com o mesmo texto; só passam a morar juntas, com um nome só.
// Só junta quando é seguro (senão diz por que pulou): cada camada é "x=function" sozinha, guarda a anterior num nome que
// ninguém mais usa, não depende de outro nome do bloco dela, ninguém mais troca nem guarda x, e a prova de execução
// (marcar3.js) mostrou que x não é chamada na abertura antes de a última camada existir.
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const SRC = path.join(__dirname, '..', 'app', 'src');
const ordem = [...fs.readFileSync(path.join(SRC, 'pagina.html'), 'utf8').matchAll(/js\/([\w.-]+\.js)/g)].map(m => m[1]);
const arg = process.argv.slice(2); const re = new RegExp('^(?:' + arg[0] + ')$'); const ver = arg.includes('--ver');
// --solta: quando a camada usa um nome que só existe dentro do bloco dela (uma tabela, um guardado), esse nome sai do bloco
// com um nome único (funcao$nome) para a função juntada poder enxergá-lo. Reescrita à mão assistida (23/12).
const solta = arg.includes('--solta'); const TODO = ordem.map(f => '').join('');
const boot = new Set(arg.includes('--boot') ? JSON.parse(fs.readFileSync(arg[arg.indexOf('--boot') + 1], 'utf8')) : []);
const T = {}, A = {}, cego = [];
for (const f of ordem) { T[f] = fs.readFileSync(path.join(SRC, 'js', f), 'utf8'); try { A[f] = acorn.parse(T[f], { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }) } catch (e) { cego.push(f) } }
const anda = (n, fn, pai, chave) => { if (!n || typeof n.type !== 'string') return; fn(n, pai, chave); for (const k in n) { const v = n[k]; if (k === 'type' || !v || typeof v !== 'object') continue; if (Array.isArray(v)) v.forEach(x => anda(x, fn, n, k)); else if (typeof v.type === 'string') anda(v, fn, n, k) } };
// usos de um identificador como VARIÁVEL (não como .propriedade nem chave de objeto)
const usos = (no, nome) => { const out = []; anda(no, (n, pai, ch) => { if (n.type !== 'Identifier' || n.name !== nome) return; if (pai && pai.type === 'MemberExpression' && ch === 'property' && !pai.computed) return; if (pai && pai.type === 'Property' && ch === 'key' && !pai.computed && !pai.shorthand) return; if (pai && (pai.type === 'MethodDefinition' || pai.type === 'PropertyDefinition') && ch === 'key') return; out.push(n) }); return out };
const nomesDe = (pat, out) => { if (!pat) return; if (pat.type === 'Identifier') out.push(pat.name); else if (pat.type === 'ObjectPattern') pat.properties.forEach(p => nomesDe(p.value || p.argument, out)); else if (pat.type === 'ArrayPattern') pat.elements.forEach(e => nomesDe(e, out)); else if (pat.type === 'AssignmentPattern') nomesDe(pat.left, out); else if (pat.type === 'RestElement') nomesDe(pat.argument, out) };
const CONST_TRUE = new Set(), FDECL = new Set();
for (const f of ordem) { if (!A[f]) continue; for (const n of A[f].body) { if (n.type === 'VariableDeclaration' && n.kind === 'const') n.declarations.forEach(d => { if (d.id.type === 'Identifier' && d.init && d.init.type === 'Literal' && d.init.value === true) CONST_TRUE.add(d.id.name) }); if (n.type === 'FunctionDeclaration') FDECL.add(n.id.name) } }
for (const n of [...CONST_TRUE]) if (ordem.some(f => new RegExp('(?<![\\w$.])' + n + '\\s*=[^=]').test(T[f].replace(new RegExp('const\\s+' + n + '\\s*=\\s*true'), '')))) CONST_TRUE.delete(n);
// 1. levanta, para cada função-alvo, a declaração e as camadas
const F = {};
for (const f of ordem) { if (!A[f]) continue;
  // 23/12: também entra em bloco dentro de bloco e em "se" que é sempre verdadeiro: if(CONSTANTE) com const CONSTANTE=true no topo,
  // e if(typeof f==="function") quando f é função declarada. O que está ali dentro roda ao carregar, como no topo.
  const sempre = t => (t.type === 'Identifier' && CONST_TRUE.has(t.name)) || (t.type === 'BinaryExpression' && /^===?$/.test(t.operator) && t.left.type === 'UnaryExpression' && t.left.operator === 'typeof' && t.left.argument.type === 'Identifier' && FDECL.has(t.left.argument.name) && t.right.type === 'Literal' && t.right.value === 'function');
  const topo = (corpo, bloco, blocos) => { blocos = blocos || []; for (const n of corpo) {
    if (n.type === 'FunctionDeclaration' && re.test(n.id.name)) (F[n.id.name] = F[n.id.name] || { v: [] }).v.push({ f, tipo: 'decl', no: n, bloco });
    else if (n.type === 'BlockStatement') topo(n.body, n, [...blocos, n]);
    else if (n.type === 'IfStatement' && !n.alternate && n.consequent.type === 'BlockStatement' && sempre(n.test)) topo(n.consequent.body, n.consequent, [...blocos, n.consequent]);
    else if (n.type === 'ExpressionStatement') { const es = n.expression.type === 'SequenceExpression' ? n.expression.expressions : [n.expression];
      es.forEach(e => { if (e.type === 'AssignmentExpression' && e.operator === '=' && e.left.type === 'Identifier' && re.test(e.left.name) && /Function/.test(e.right.type)) (F[e.left.name] = F[e.left.name] || { v: [] }).v.push({ f, tipo: 'camada', no: n, e, bloco, blocos, so: es.length === 1 }) }) } } };
  topo(A[f].body, null) }
// --troca-temp: conferido à mão que as trocas de X DENTRO de função são temporárias (guarda, troca, usa e devolve)
const TEMP = arg.includes('--troca-temp');
for (const f of ordem) { if (!A[f]) continue; const marca = (n, d) => { if (!n || typeof n.type !== 'string') return; n._dentro = d > 0; const d2 = /Function/.test(n.type) ? d + 1 : d; for (const k in n) { const w = n[k]; if (k === 'type' || k === '_dentro' || !w || typeof w !== 'object') continue; if (Array.isArray(w)) w.forEach(x => marca(x, d2)); else if (typeof w.type === 'string') marca(w, d2) } }; marca(A[f], 0) }
const TIRA = {}; const edits = {}; const ed = (f, ini, fim, t) => (edits[f] = edits[f] || []).push({ ini, fim, t }); const rel = [];
for (const [X, o] of Object.entries(F)) { const v = o.v; const pula = m => rel.push(`PULEI ${X}: ${m}`);
  if (v.length < 2) continue; if (v.filter(x => x.tipo === 'decl').length !== 1) { pula('sem declaração ou declarada mais de uma vez'); continue }
  // declaração de função vale desde o começo do carregamento, mesmo escrita num arquivo que carrega depois das camadas (23/12)
  if (v[0].tipo !== 'decl') { const d = v.find(x => x.tipo === 'decl'); v.splice(v.indexOf(d), 1); v.unshift(d) }
  if (v[0].bloco) { pula('declarada dentro de bloco'); continue } if (boot.has(X)) { pula('é chamada na abertura antes da última camada'); continue }
  if (cego.some(f => new RegExp('(?<![\\w$.])' + X.replace(/\$/g, '\\$') + '\\s*=[^=]').test(T[f]))) { pula('mexida em arquivo que não consegui ler'); continue }
  let motivo = ''; const camadas = v.slice(1); const guardasCadeia = new Set(); const tira = [];
  for (const c of camadas) { if (!c.so) { motivo = 'camada junto de outra coisa na mesma linha'; break } const fn = c.e.right;
    if (fn.type === 'ArrowFunctionExpression' && /\bthis\b|\barguments\b/.test(T[c.f].slice(fn.start, fn.end))) { motivo = 'camada em forma de seta que usa this/arguments'; break }
    // onde a anterior foi guardada: o último "const S = X" antes da camada, no mesmo bloco (ou no topo do arquivo)
    const irmaos = c.bloco ? c.bloco.body : A[c.f].body; let S = null, decl = null, dd = null;
    for (const s of irmaos) { if (s.start >= c.no.start) break; if (s.type === 'VariableDeclaration') for (const d of s.declarations) if (d.init && d.init.type === 'Identifier' && d.init.name === X && d.id.type === 'Identifier') { S = d.id.name; decl = s; dd = d } }
    c.S = S; c.usaS = S ? usos(fn, S).length > 0 : false;
    if (S) { guardasCadeia.add(dd);
      // o nome guardado não pode ser usado por mais ninguém
      const local = c.bloco && decl.kind !== 'var'; const onde = local ? [[c.f, c.bloco]] : ordem.filter(f => A[f]).map(f => [f, A[f]]); let foraN = 0;
      for (const [f, raiz] of onde) for (const u of usos(raiz, S)) { if (f === c.f && u.start >= fn.start && u.end <= fn.end) continue; if (f === c.f && u.start === dd.id.start) continue; foraN++ }
      if (!local && cego.some(f => new RegExp('(?<![\\w$.])' + S.replace(/\$/g, '\\$') + '(?![\\w$])').test(T[f]))) foraN++;
      if (foraN) { motivo = `o nome guardado ${S} é usado em outro lugar`; break }
      tira.push({ f: c.f, decl, dd }) }
    if (c.bloco) { const D = [], Dfora = []; for (const b of c.blocos) for (const s of b.body) { const alvo = b === c.bloco ? D : Dfora; if (s.type === 'VariableDeclaration' && s.kind !== 'var') s.declarations.forEach(d => nomesDe(d.id, alvo)); else if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') alvo.push(s.id.name) }
      { const df = Dfora.filter(n => n !== S && usos(fn, n).length); if (df.length) { motivo = `camada depende de nome de um bloco de fora (${df.join(', ')})`; break } }
      if (c.blocos.length > 1 && solta && D.some(n => n !== S && usos(fn, n).length)) { motivo = 'nome preso em bloco dentro de bloco'; break }
      const dep = D.filter(n => n !== S && usos(fn, n).length);
      if (dep.length && !solta) { motivo = `camada depende de outro nome do bloco (${dep.join(', ')})`; break }
      if (dep.length) { const decls = new Set(); let ruim = '';
        for (const N of dep) { const d = c.bloco.body.find(s => (s.type === 'VariableDeclaration' && s.declarations.some(x => { const o = []; nomesDe(x.id, o); return o.includes(N) })) || (s.type === 'FunctionDeclaration' && s.id.name === N)); if (!d) { ruim = N; break } decls.add(d) }
        if (ruim) { motivo = `não achei onde ${ruim} é criado no bloco`; break }
        const nomes = []; for (const d of decls) { if (d.type === 'FunctionDeclaration') nomes.push(d.id.name); else d.declarations.forEach(x => { if (x.id.type !== 'Identifier') ruim = 'desestruturação'; nomesDe(x.id, nomes) }) }
        if (ruim) { motivo = 'nome do bloco criado por ' + ruim; break }
        // nenhum desses nomes pode ser recriado por dentro (parâmetro ou variável de mesmo nome), e o valor inicial não pode depender de outro nome do bloco
        let sombra = 0; anda(c.bloco, (n, pai, ch) => { if (n.type === 'Identifier' && nomes.includes(n.name) && pai && ((pai.type === 'VariableDeclarator' && ch === 'id' && ![...decls].some(d => d.type === 'VariableDeclaration' && d.declarations.includes(pai))) || (/Function/.test(pai.type) && ch === 'params') || (pai.type === 'FunctionDeclaration' && ch === 'id' && !decls.has(pai)) || pai.type === 'CatchClause')) sombra++ });
        if (sombra) { motivo = 'um nome do bloco é recriado por dentro (' + nomes.join(', ') + ')'; break }
        const outros2 = D.filter(n => !nomes.includes(n)); let depIni = 0; for (const d of decls) if (d.type === 'VariableDeclaration') d.declarations.forEach(x => { if (x.init && !/Function/.test(x.init.type)) outros2.forEach(n => { if (usos(x.init, n).length) depIni++ }) });
        if (depIni) { motivo = 'o valor inicial de um nome do bloco depende de outro nome do bloco'; break }
        if (nomes.some(N => new RegExp('(?<![\\w$])' + (X + '$' + N).replace(/\$/g, '\\$') + '(?![\\w$])').test(ordem.map(f => T[f]).join('\n')))) { motivo = 'nome solto já existe'; break }
        c.soltos = { nomes, decls: [...decls] } } } }
  if (motivo) { pula(motivo); continue }
  // ninguém mais troca X, guarda X ou pendura coisa em X
  let outros = 0, guardas = 0, pend = 0;
  for (const f of ordem) { if (!A[f]) continue; anda(A[f], (n, pai) => {
    if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && n.left.name === X && !v.some(c => c.e === n)) { if (TEMP && n._dentro) return; outros++ }
    if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier' && n.argument.name === X) outros++;
    if (n.type === 'VariableDeclarator' && n.init && n.init.type === 'Identifier' && n.init.name === X && !guardasCadeia.has(n)) { if (TEMP && n._dentro) return; guardas++ }
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.object.type === 'Identifier' && n.left.object.name === X) pend++;
    if ((n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.id.name === X) || (n.type === 'FunctionDeclaration' && n !== v[0].no && n.id && n.id.name === X)) outros++ }) }
  // X entregue a alguém (botão, temporizador, tabela) com o código ainda carregando, antes da última camada: quem recebeu
  // ficou com a versão daquele momento; juntar mudaria isso. Só conta uso FORA de função (o que roda ao carregar).
  { const ult = v[v.length - 1]; let cedo = 0;
    for (const f of ordem) { if (!A[f]) continue; const fi = ordem.indexOf(f), ui = ordem.indexOf(ult.f); if (fi > ui) break;
      const raso = (n, pai, ch) => { if (!n || typeof n.type !== 'string') return; if (/Function/.test(n.type)) return;
        if (n.type === 'Identifier' && n.name === X && !(pai && pai.type === 'MemberExpression' && ch === 'property' && !pai.computed) && !(pai && pai.type === 'Property' && ch === 'key' && !pai.computed && !pai.shorthand)) {
          const cadeia = (pai && pai.type === 'AssignmentExpression' && ch === 'left' && v.some(c => c.e === pai)) || (pai && pai.type === 'VariableDeclarator' && ch === 'init' && guardasCadeia.has(pai));
          if (!cadeia && !(pai && pai.type === 'UnaryExpression' && pai.operator === 'typeof') && (fi < ui || n.start < ult.no.start)) cedo++ }
        for (const k in n) { const w = n[k]; if (k === 'type' || !w || typeof w !== 'object') continue; if (Array.isArray(w)) w.forEach(x => raso(x, n, k)); else if (typeof w.type === 'string') raso(w, n, k) } };
      raso(A[f], null, null) }
    if (cedo) { pula('é usada ou entregue a alguém ao carregar, antes da última camada'); continue } }
  if (outros) { pula('trocada ou redeclarada em outro ponto do código'); continue } if (guardas) { pula('alguém guarda a função para chamar depois'); continue } if (pend && !arg.includes('--props')) { pula('tem propriedades penduradas na função'); continue }  /* --props: conferido à mão que a propriedade é só um guardado da própria função (um temporizador) */
  // 2. monta a função única. Camada que não chama a anterior descarta tudo o que veio antes.
  let ini = 0; camadas.forEach((c, i) => { if (!c.usaS) ini = i + 1 });
  const txtFn = (c, k) => { if (c.tipo === 'decl') { const n = c.no, s = T[c.f]; return (n.async ? 'async ' : '') + 'function' + (n.generator ? '*' : '') + s.slice(n.id.end, n.end) }
    const fn = c.e.right; let s = T[c.f].slice(fn.start, fn.end); const tr = [];
    if (c.S && c.usaS) usos(fn, c.S).forEach(u => tr.push([u, X + '$' + (k - 1)]));
    if (c.soltos) c.soltos.nomes.forEach(N => usos(fn, N).forEach(u => tr.push([u, X + '$' + N])));
    for (const [u, novo] of tr.sort((a, b) => b[0].start - a[0].start)) { const sh = u.parent_sh ? novo : novo; s = s.slice(0, u.start - fn.start) + sh + s.slice(u.end - fn.start) } return s };
  if (v[0].no.generator) { pula('função geradora'); continue }
  const linhas = []; for (let k = ini; k < v.length; k++) linhas.push(`  /* ${v[k].f.slice(0, 3)} */ const ${X}$${k}=${txtFn(v[k], k)};`);
  const novo = `function ${X}(...a){\n${linhas.join('\n')}\n  return ${X}$${v.length - 1}.apply(this,a)}`;
  if (new RegExp('(?<![\\w$])' + X.replace(/\$/g, '\\$') + '\\$\\d').test(ordem.map(f => T[f]).join('\n'))) { pula('já existe um nome ' + X + '$n no código'); continue }
  ed(v[0].f, v[0].no.start, v[0].no.end, novo);
  for (const c of camadas) { let fim = c.no.end; const s = T[c.f]; if (s[fim] === ';') fim++; ed(c.f, c.no.start, fim, '') }
  for (const c of camadas) if (c.soltos) { const s = T[c.f], { nomes, decls } = c.soltos; const dentro = (p, n) => p >= n.start && p < n.end; let sobe = '';
    const troca = (ini, fim) => { let t = s.slice(ini, fim); const us = []; nomes.forEach(N => usos(c.bloco, N).forEach(u => { if (u.start >= ini && u.end <= fim) us.push([u, X + '$' + N]) })); for (const [u, novo] of us.sort((a, b) => b[0].start - a[0].start)) t = t.slice(0, u.start - ini) + novo + t.slice(u.end - ini); return t };
    for (const d of decls) { let fim = d.end; if (s[fim] === ';') fim++; sobe += troca(d.start, d.end) + (d.type === 'VariableDeclaration' && s[d.end - 1] !== ';' ? ';' : '') + '\n'; ed(c.f, d.start, fim, '') }
    ed(c.f, c.bloco.start, c.bloco.start, `/* ${nomes.join(', ')}: saíram do bloco abaixo para a função ${X} (em ${v[0].f.slice(0, 3)}) enxergar */\n` + sobe);
    nomes.forEach(N => usos(c.bloco, N).forEach(u => { if (decls.some(d => dentro(u.start, d)) || dentro(u.start, c.no)) return; ed(c.f, u.start, u.end, X + '$' + N) }));
    rel.push(`  (soltei do bloco em ${c.f.slice(0, 3)}: ${nomes.join(', ')})`) }
  for (const t of tira) { const k = t.f + ':' + t.decl.start; (TIRA[k] = TIRA[k] || { f: t.f, decl: t.decl, dds: new Set() }).dds.add(t.dd) }
  rel.push(`JUNTEI ${X}: ${v.length} versões (${v.map(c => c.f.slice(0, 3)).join(', ')})` + (ini ? `; as ${ini} primeiras saíram (uma camada posterior não chama as anteriores)` : '')) }
// uma mesma linha "const _a=x,_b=y" pode guardar duas funções juntadas: sai de uma vez só
for (const t of Object.values(TIRA)) { const d = t.decl, s = T[t.f]; const resto = d.declarations.filter(x => !t.dds.has(x));
  if (!resto.length) { let fim = d.end; if (s[fim] === ';') fim++; ed(t.f, d.start, fim, '') } else ed(t.f, d.start, d.end, d.kind + ' ' + resto.map(x => s.slice(x.start, x.end)).join(',') + (s[d.end - 1] === ';' ? ';' : '')) }
// 3. aplica (de trás para a frente), tira blocos que ficaram vazios e confere que tudo ainda é código válido
let n = 0;
for (const [f, l] of Object.entries(edits)) { let s = T[f]; l.sort((a, b) => b.ini - a.ini); for (let i = 1; i < l.length; i++) if (l[i].fim > l[i - 1].ini) throw new Error('edições sobrepostas em ' + f);
  for (const x of l) s = s.slice(0, x.ini) + x.t + s.slice(x.fim); s = s.replace(/^\s*\{\s*\}\n?/gm, '').replace(/^if\(typeof [\w$]+==="function"\)\{\s*\}\n?/gm, '').replace(/\n{3,}/g, '\n\n');
  acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }); if (!ver) fs.writeFileSync(path.join(SRC, 'js', f), s); n++ }
console.log(rel.sort().join('\n')); console.log(`\njuntadas: ${rel.filter(x => x.startsWith('JUNTEI')).length} · puladas: ${rel.filter(x => x.startsWith('PULEI')).length} · arquivos mexidos: ${n}${ver ? ' (só olhando, nada gravado)' : ''}`);
