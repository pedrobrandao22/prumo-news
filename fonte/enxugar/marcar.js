// Passo 2, prova de execução: põe uma marca no começo de cada versão ANTIGA das funções substituídas por inteiro.
// Com PRUMO_VELHA=<arquivo>, o navegador dos testes anota ali cada marca que executar. NÃO publicar o código marcado:
// roda-se a bateria e desfaz-se com `git checkout -- app/src/js`.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'inventario.js'), '--json'], { maxBuffer: 1e8 }));
const SRC = path.join(__dirname, '..', 'app', 'src', 'js'); const pts = {}; let n = 0, pulou = 0;
for (const s of R.substituidas) s.antes.forEach((a, i) => { if (a.corpo == null) { pulou++; return } (pts[a.f] = pts[a.f] || []).push({ pos: a.corpo + 1, id: `${s.nome}@${a.f.slice(0, 3)}#${i}` }); n++ });
for (const [f, l] of Object.entries(pts)) { const p = path.join(SRC, f); let s = fs.readFileSync(p, 'utf8'); for (const x of l.sort((a, b) => b.pos - a.pos)) s = s.slice(0, x.pos) + `__velha(${JSON.stringify(x.id)});` + s.slice(x.pos); fs.writeFileSync(p, s) }
const p0 = path.join(SRC, '000-pre-carga.js'); fs.writeFileSync(p0, 'function __velha(n){try{var s=__velha.s||(__velha.s={});if(s[n])return;s[n]=1;if(typeof __velhaReg==="function")__velhaReg(n)}catch(e){}}\n' + fs.readFileSync(p0, 'utf8'));
fs.writeFileSync('/tmp/rev/marcas.json', JSON.stringify(Object.values(pts).flat().map(x => x.id)));
console.log('marcas:', n, '| sem corpo (ficam):', pulou);
