// Leitor simples de CSS (24/12, visual da abertura): quebra uma folha em regras, entrando em @media/@supports/@container/@layer.
// Usado por peso/visual.js (monta o app) e peso/visual-medir.js (mede o que a abertura usa), para os dois darem a MESMA chave.
const crypto = require('crypto');
function fimBloco(s, i) { // i aponta para "{"; devolve o índice do "}" que fecha
  let n = 0; for (; i < s.length; i++) { const c = s[i];
    if (c === '"' || c === "'") { const q = c; for (i++; i < s.length && s[i] !== q; i++) if (s[i] === '\\') i++; continue }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2); if (i < 0) return s.length - 1; i++; continue }
    if (c === '{') n++; else if (c === '}') { n--; if (!n) return i } } return s.length - 1 }
function ler(s, ini, fim, ctx, out) { let i = ini;
  while (i < fim) { while (i < fim && /\s/.test(s[i])) i++; if (i >= fim) break;
    if (s[i] === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i + 2); i = j < 0 ? fim : j + 2; continue }
    // preâmbulo até "{" ou ";" (fora de aspas e parênteses)
    let j = i, par = 0; for (; j < fim; j++) { const c = s[j]; if (c === '"' || c === "'") { const q = c; for (j++; j < fim && s[j] !== q; j++) if (s[j] === '\\') j++; continue } if (c === '(') par++; else if (c === ')') par--; else if (!par && (c === '{' || c === ';')) break }
    if (j >= fim) break; const pre = s.slice(i, j).trim();
    if (s[j] === ';') { out.push({ tipo: 'at', ini: i, fim: j + 1, pre, ctx }); i = j + 1; continue }
    const k = fimBloco(s, j);
    if (/^@(media|supports|container|layer|document)\b/i.test(pre)) { const n = { tipo: 'bloco', ini: i, fim: k + 1, pre, ctx, filhos: [] }; ler(s, j + 1, k, ctx.concat(pre.replace(/\s+/g, ' ')), n.filhos); out.push(n) }
    else if (pre[0] === '@') out.push({ tipo: 'at', ini: i, fim: k + 1, pre, ctx })
    else out.push({ tipo: 'regra', ini: i, fim: k + 1, pre, ctx });
    i = k + 1 } return out }
// lista plana das regras de estilo, cada uma com a chave (contexto + texto; repetida ganha #n)
function regras(css) { const arv = ler(css, 0, css.length, [], []); const vistas = {}; const plano = [];
  const anda = l => l.forEach(n => { if (n.tipo === 'bloco') anda(n.filhos); else if (n.tipo === 'regra') { const h = crypto.createHash('sha1').update(n.ctx.join('|') + '§' + css.slice(n.ini, n.fim)).digest('hex').slice(0, 12); const q = vistas[h] = (vistas[h] || 0) + 1; n.chave = q > 1 ? h + '#' + q : h; plano.push(n) } }); anda(arv); return { arv, plano } }
// monta o CSS só com as regras escolhidas (mantendo a ordem e os @media em volta); @font-face fica sempre; @keyframes só se usada
function recorta(css, arv, quer) { const nomes = new Set(); const txt = [];
  const junta = l => l.map(n => { if (n.tipo === 'regra') { if (!quer(n)) return ''; const t = css.slice(n.ini, n.fim); txt.push(t); return t } if (n.tipo === 'bloco') { const d = junta(n.filhos); return d ? n.pre + '{' + d + '}' : '' } return '\u0000' + css.slice(n.ini, n.fim) + '\u0001' }).join('');
  let r = junta(arv); const todo = txt.join(' ');
  r = r.replace(/\u0000([\s\S]*?)\u0001/g, (m, at) => { const k = /^@(?:-webkit-)?keyframes\s+([\w-]+)/i.exec(at); if (k) return new RegExp('(?<![\\w-])' + k[1].replace(/[-]/g, '\\-') + '(?![\\w-])').test(todo) ? at : ''; return at });
  return r }
module.exports = { regras, recorta };
