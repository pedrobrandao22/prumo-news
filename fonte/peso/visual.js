// Visual da abertura (24/12, objetivo do Pedro: abrir o mais rápido possível). O app lia 500 KB de visual (CSS) em toda
// abertura, e a Capa usa uns 6% disso. Este passo da montagem (depois de compactar) separa:
//   - dentro da página fica só o visual que a abertura usa (a lista está em peso/visual.json; quem a faz é peso/visual-medir.js);
//   - o visual COMPLETO vai para visual.<hash>.css, baixado em paralelo e aplicado assim que a Capa aparece (ou no primeiro toque).
// O arquivo completo tem TODAS as regras na ordem original, então depois de aplicado o app fica exatamente como era.
// Quem não abre na Capa (link de notícia, teste que abre no Feed) recebe o visual completo antes de desenhar, como antes.
//   node peso/visual.js <pasta do site>     (sem peso/visual.json não faz nada)
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const { regras, recorta } = require('./visual-regras');
const dir = process.argv[2], LISTA = path.join(__dirname, 'visual.json'); if (!fs.existsSync(LISTA)) process.exit(0);
const quer = new Set(JSON.parse(fs.readFileSync(LISTA, 'utf8')).regras); const arq = path.join(dir, 'index.html'); let h = fs.readFileSync(arq, 'utf8');
const blocos = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)]; if (!blocos.length) process.exit(0);
let inteiro = '', dentro = 0, total = 0, n = 0, nq = 0;
const novos = blocos.map(m => { const css = m[1]; inteiro += css + '\n'; total += css.length; const { arv, plano } = regras(css); n += plano.length; const c = recorta(css, arv, r => { const s = quer.has(r.chave); if (s) nq++; return s }); dentro += c.length; return c });
const hash = crypto.createHash('sha1').update(inteiro).digest('hex').slice(0, 10), nome = `visual.${hash}.css`;
for (const f of fs.readdirSync(dir)) if (/^visual\.[0-9a-f]+\.css$/.test(f)) fs.unlinkSync(path.join(dir, f));
fs.writeFileSync(path.join(dir, nome), inteiro);
let i = 0; h = h.replace(/<style>[\s\S]*?<\/style>/g, () => '<style data-vis="a">' + novos[i++] + '</style>');
// o carregador: fica antes do primeiro <style>. Abre na Capa → baixa em paralelo e aplica depois da Capa; senão → aplica já (trava o desenho, como antes)
const car = `<script>/* visual da abertura (peso/visual.js): o visual completo vem de ${nome} */(function(){var H="${nome}",d=document,w=window,R=d.documentElement,feito=false;
function capa(){try{if(navigator.webdriver&&localStorage.getItem("prumo-teste-capa")!=="1")return false}catch(e){}var l=location;return !(l.hash.length>1||/[?&](m|nt|c|u|p|s)=/.test(l.search)||/\\/m\\//.test(l.pathname))}
function ok(){w.__visualOk=true;try{R.classList.add("vis-ok")}catch(e){}}
w.__visualOk=false;w.__visualJa=function(){if(feito)return;feito=true;var k=d.createElement("link");k.rel="stylesheet";k.href=H;k.setAttribute("data-vis","t");k.onload=ok;k.onerror=function(){feito=false;setTimeout(w.__visualJa,1500)};var u=d.querySelectorAll('style[data-vis="a"]');u=u[u.length-1];if(u&&u.parentNode)u.parentNode.insertBefore(k,u.nextSibling);else(d.head||R).appendChild(k)};
/* não abre na Capa (link de notícia, aviso, teste que abre no Feed): o visual completo entra antes do desenho, como sempre foi */
if(!capa()){feito=true;w.__visBloq=H;ok();return}
/* enquanto o visual completo não chega, as outras telas e as camadas ficam invisíveis (aparecem já vestidas); 4 s é o teto */
setTimeout(ok,w.__visTeto||4000);
/* volta ao app: o arquivo está na cópia guardada no aparelho, busca já. Primeira visita: só depois que a página chegou inteira,
   para não disputar a rede com ela */
var cedo=false;try{cedo=!!(navigator.serviceWorker&&navigator.serviceWorker.controller)}catch(e){}
function busca(){if(busca.f)return;busca.f=1;try{var p=d.createElement("link");p.rel="preload";p.as="style";p.href=H;d.head.appendChild(p)}catch(e){}}
if(cedo)busca();else d.addEventListener("DOMContentLoaded",busca);
var vai=function(){if(feito)return;(w.requestAnimationFrame||setTimeout)(function(){(w.requestAnimationFrame||setTimeout)(w.__visualJa)})};
["pointerdown","touchstart","keydown"].forEach(function(t){w.addEventListener(t,w.__visualJa,{capture:true,passive:true,once:true})});
try{new MutationObserver(function(m,o){var c=d.getElementById("v-capa");if(c&&c.querySelector(".cpi")&&w.__prumoPronto){o.disconnect();vai()}}).observe(d,{childList:true,subtree:true})}catch(e){}
w.addEventListener("load",function(){setTimeout(w.__visualJa,1200)});setTimeout(w.__visualJa,6000)})();</script><style data-vis="e">html:not(.vis-ok) #layer,html:not(.vis-ok) #layer2,html:not(.vis-ok) .app>section:not(#v-capa){visibility:hidden!important}</style>`;
h = h.replace('<style data-vis="a">', () => car + '<style data-vis="a">');
// 24/12 (noite): o visual completo tem de vir DEPOIS do visual da abertura, como era a ordem original; antes dele, uma regra da
// abertura ganhava de outra que vinha depois no arquivo (o × das folhas saiu do lugar). Quem não abre na Capa recebe o completo aqui, antes do desenho.
{ const fim = h.lastIndexOf('<style data-vis="a">'), fecha = h.indexOf('</style>', fim) + 8; h = h.slice(0, fecha) + `<script>if(window.__visBloq)document.write('<link rel="stylesheet" data-vis="t" href="'+window.__visBloq+'">')</script>` + h.slice(fecha) }
fs.writeFileSync(arq, h);
console.log(`visual: ${n} regras, ${nq} na abertura · dentro da página ${Math.round(dentro / 1024)} KB de ${Math.round(total / 1024)} KB · completo em ${nome}`);
