// Passo 3, prova de execução: anota toda função EMPILHADA que é chamada na abertura ANTES de a última camada dela estar
// instalada (essas não podem ser juntadas num lugar só sem cuidado). Mesmo uso do marcar.js: roda-se a bateria com
// PRUMO_VELHA=<arquivo> e desfaz-se com `git checkout -- app/src/js`.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'inventario.js'), '--json'], { maxBuffer: 1e8 }));
const SRC = path.join(__dirname, '..', 'app', 'src', 'js'); const pts = {}; let n = 0, pulou = [];
for (const p of R.pilhas) { if (p.versoes.some(v => v.corpo == null)) { pulou.push(p.nome); continue } const k = JSON.stringify(p.nome);
  p.versoes.forEach(v => (pts[v.f] = pts[v.f] || []).push({ pos: v.corpo + 1, t: `if(!__pronto[${k}])__velha(${k});` }));
  const u = p.versoes[p.versoes.length - 1]; (pts[u.f] = pts[u.f] || []).push({ pos: u.fim, t: `;__pronto[${k}]=1;` }); n++ }
for (const [f, l] of Object.entries(pts)) { const p = path.join(SRC, f); let s = fs.readFileSync(p, 'utf8'); for (const x of l.sort((a, b) => b.pos - a.pos)) s = s.slice(0, x.pos) + x.t + s.slice(x.pos); fs.writeFileSync(p, s) }
const p0 = path.join(SRC, '000-pre-carga.js'); fs.writeFileSync(p0, 'var __pronto={};function __velha(n){try{var s=__velha.s||(__velha.s={});if(s[n])return;s[n]=1;if(typeof __velhaReg==="function")__velhaReg(n);try{fetch("/__velha/"+encodeURIComponent(n)).catch(function(){})}catch(e){}}catch(e){}}\n' + fs.readFileSync(p0, 'utf8'));
fs.writeFileSync('/tmp/rev/marcas3.json', JSON.stringify(R.pilhas.map(p => p.nome).filter(x => !pulou.includes(x))));
console.log('funções marcadas:', n, '| puladas:', pulou.join(', '));
