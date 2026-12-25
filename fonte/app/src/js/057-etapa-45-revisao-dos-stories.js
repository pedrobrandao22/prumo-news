/* ---------- Etapa 45: revisão dos stories ---------- */
/* segurar: pausa, esconde a interface e não avança ao soltar */
var IG_DOWN=0,IG_HOLD_T=0;
document.addEventListener("pointerdown",e=>{const st=e.target.closest&&e.target.closest("#layer .story.sg");if(!st||e.target.closest(".s-f,.s-h,.us-it"))return;IG_DOWN=Date.now();clearTimeout(IG_HOLD_T);IG_HOLD_T=setTimeout(()=>{if(IG_DOWN)st.classList.add("segurando")},220)},true);
const igSolta=()=>{IG_DOWN_FIM=Date.now();clearTimeout(IG_HOLD_T);const st=$("#layer .story.sg");if(st)st.classList.remove("segurando")};var IG_DOWN_FIM=0;
document.addEventListener("pointerup",e=>{if(!IG_DOWN)return;IG_HELD=Date.now()-IG_DOWN;IG_DOWN=0;igSolta()},true);
document.addEventListener("pointercancel",()=>{IG_DOWN=0;igSolta()},true);
var IG_HELD=0;
window.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#layer .story [data-sgo]");if(!b)return;if(IG_HELD>280||VIRANDO){e.stopPropagation();e.preventDefault()}IG_HELD=0},true);
/* app em segundo plano: pausa; ao voltar, continua de onde parou */
document.addEventListener("visibilitychange",()=>{if(!ST||!$("#layer .story"))return;
  if(document.hidden){if(ST.timer){clearTimeout(ST.timer);ST.timer=0;ST.resto=Math.max(800,(ST.fim||0)-Date.now());const f=$("#layer .bars b");if(f)f.style.animationPlayState="paused";ST.pausouFundo=true}}
  else if(ST.pausouFundo){ST.pausouFundo=false;storyRetoma()}});
/* "Em 5 min": mesmas notícias enquanto o story está aberto */
var C5=null;
/* matéria aberta pelo story: ao fechar, volta ao mesmo story */
var IG_VOLTA=null,IG_XMAT=0;
document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#layer .mat [data-close],#layer .mat .mat-x,#layer .mat [data-voltar]"))IG_XMAT=Date.now()},true);

