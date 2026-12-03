/* ===== 218 (03/12, Pedro): o menu "Nesta matéria" refeito =====
   "Basta deslizar a matéria algumas vezes para cima e para baixo e mexer no menu: o nome do item que não aparece, a
   lentidão para perceber que o leitor andou (quando desliza rápido), e arrastar o dedo num botão muda o texto de lugar."
   As causas, todas de remendos empilhados (113, 158, 168, 21/11):
   - a aba cortada na borda esquerda era ESCONDIDA (f113-corta): no meio de um arrasto ou de uma rolagem, o nome sumia;
   - a faixa tinha "ímã" (scroll-snap) e rolagem suave ao mesmo tempo: o dedo puxava para um lado e o ímã para o outro;
   - a aba marcada ficava mais grossa (negrito 800) e empurrava as vizinhas;
   - depois de um toque, a marcação ficava travada por tempo fixo (700 ms a 1,6 s), mesmo com o leitor já rolando.
   Agora: nenhuma aba é escondida; a faixa não tem ímã; a aba marcada não muda de largura; a marcação é recalculada a cada
   quadro da rolagem; depois de um toque, a aba tocada fica marcada só até a matéria chegar lá ou o leitor pôr o dedo na
   tela; e a faixa só se move sozinha quando o leitor não está com o dedo nela. */
var CP218={alvo:null,toque:0,ult:-1};
f113CapCorta=function(){};
function cp218Marca(nav,i){const bs=nav.querySelectorAll("[data-f113cap]");let b=null;
  bs.forEach(x=>{const on=+x.dataset.f113cap===i;if(on)b=x;if(on!==(x.getAttribute("aria-current")==="true")){if(on)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current")}});
  const l=nav.querySelector(".fs2-cap-l");if(!b||!l)return;
  if(Date.now()-CP218.toque<1800)return;   // o leitor está mexendo na faixa: ela não sai do lugar sozinha
  const lr=l.getBoundingClientRect(),br=b.getBoundingClientRect(),M=28;
  if(br.left>=lr.left+M&&br.right<=lr.right-M&&CP218.ult===i)return;
  CP218.ult=i;
  const x=Math.max(0,Math.min(l.scrollWidth-l.clientWidth,Math.round(br.left-lr.left+l.scrollLeft-(l.clientWidth-br.width)/2)));
  if(Math.abs(x-l.scrollLeft)<2)return;
  try{l.scrollTo({left:x,behavior:f113Reduz()?"auto":"smooth"})}catch(e){l.scrollLeft=x}}
f113CapMarca=cp218Marca;
function cp218Linha(m){const off=f113Off(m),H=Math.max(1,m.clientHeight-off);let lim=off+Math.max(60,H*.3);
  const resta=m.scrollHeight-m.clientHeight-m.scrollTop;if(resta<H){const f=1-Math.max(0,resta)/H;lim+=(m.clientHeight-24-lim)*f}return lim}
f113CapAtual=function(){const m=$("#layer .mat");if(!m)return;const nav=m.querySelector(".fs2-cap");if(!nav)return;
  const a=CP218.alvo;
  if(a){if(a.m!==m||a.solto||!nav.querySelector(`[data-f113cap="${a.i}"]`))CP218.alvo=null;
    else if(!a.chegou){if(Math.abs(m.scrollTop-a.y)<=3||Date.now()-a.t>1500){a.chegou=true;a.s=m.scrollTop}cp218Marca(nav,a.i);return}
    else if(Math.abs(m.scrollTop-a.s)<8){cp218Marca(nav,a.i);return}
    else CP218.alvo=null}
  const top=m.getBoundingClientRect().top,lim=cp218Linha(m),els=m.querySelectorAll(".fs2-alvo[id^='fs2c-']");if(!els.length)return;
  let i=0;els.forEach((e,k)=>{if(e.getBoundingClientRect().top-top<=lim)i=k});cp218Marca(nav,i)};
f113CapVai=function(i){const m=$("#layer .mat"),el=m&&m.querySelector("#fs2c-"+i),nav=m&&m.querySelector(".fs2-cap");if(!el)return;try{uso("fase2_capitulo")}catch(e){}
  F113_CAPFIXO=0;try{MT158_CAPTAP=null}catch(e){}
  const y=Math.max(0,Math.min(Math.round(el.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop-f113Off(m)),m.scrollHeight-m.clientHeight));
  CP218.alvo={m,i:+i,y,t:Date.now(),chegou:false,solto:false,s:0};CP218.toque=0;CP218.ult=-1;if(nav)cp218Marca(nav,+i);
  try{m.scrollTo({top:y,behavior:f113Reduz()?"auto":"smooth"})}catch(e){m.scrollTop=y}
  try{el.focus({preventScroll:true})}catch(e){}};
/* o dedo na matéria solta a aba tocada; o dedo na faixa segura a faixa */
["touchstart","wheel","keydown","mousedown"].forEach(ev=>document.addEventListener(ev,e=>{try{const t=e.target;if(!t||!t.closest)return;
  if(t.closest(".fs2-cap-l")){CP218.toque=Date.now();return}
  if(CP218.alvo&&t.closest("#layer .mat")&&!t.closest(".fs2-cap"))CP218.alvo.solto=true}catch(_){}} ,{capture:true,passive:true}));
["touchmove","touchend","touchcancel","scroll"].forEach(ev=>document.addEventListener(ev,e=>{try{const t=e.target;if(t&&t.closest&&t.closest(".fs2-cap-l")&&(ev!=="scroll"||Date.now()-CP218.toque<1800))CP218.toque=Date.now()}catch(_){}} ,{capture:true,passive:true}));
