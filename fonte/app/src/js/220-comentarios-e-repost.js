/* ===== 220 (03/12, Pedro): folha de comentários mais fácil e a volta do "Repostar com comentário" =====
   1. Curtir comentário: a área de toque do ◇ passa a 44 px e dois toques seguidos no comentário também curtem.
   2. Teclado: abre no mesmo toque em "Escreva um comentário…" (no 217); fecha ao tocar ou arrastar a lista de
      comentários, sem fechar a folha. A folha fecha no ✕, tocando fora ou puxando o cabeçalho para baixo (já existia).
   3. Menos coisa na tela: "Denunciar" e "Apagar" saem de cada linha e ficam atrás de um "⋯" por comentário.
   4. "Repostar com comentário" aberto pela matéria: ao desistir (✕, voltar), a pessoa volta para a MESMA matéria, no
      MESMO ponto da leitura, na mesma tela de antes. Antes caía na caixa "Nova publicação" do Perfil.
      Se publicar, segue como era (vai ver o post). */
function cm220Enfeita(){try{const box=document.getElementById("cbox");if(!box)return;
  box.querySelectorAll(".clist > li").forEach(li=>{const i=li.querySelector(":scope > div > i");if(!i||i.querySelector(".cm220-m"))return;
    if(i.querySelector("[data-denc],[data-apagar]"))i.insertAdjacentHTML("beforeend",`<button type="button" class="c-a cm220-m" data-cm220m aria-label="Mais opções" aria-expanded="false">⋯</button>`)})}catch(e){}}
{const _oc220=openComments;openComments=function(){const r=_oc220.apply(this,arguments);
  try{cm220Enfeita();const f=S._reCmt;if(f&&!f.__cm220){const g=function(){const x=f.apply(this,arguments);cm220Enfeita();return x};g.__cm220=1;S._reCmt=g}}catch(e){}return r}}
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest("[data-cm220m]");if(!b)return;e.preventDefault();e.stopPropagation();
  const li=b.closest("li"),on=!li.classList.contains("cm220-ab");document.querySelectorAll("#cbox li.cm220-ab").forEach(x=>{x.classList.remove("cm220-ab");x.querySelector("[data-cm220m]")?.setAttribute("aria-expanded","false")});
  if(on){li.classList.add("cm220-ab");b.setAttribute("aria-expanded","true")}},true);
/* dois toques no comentário curtem (só curte; para tirar, o ◇) */
(function(){let ult=null,t0=0;document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const li=t.closest("#cbox .clist > li");
  if(!li||t.closest("button,a,textarea,input")){ult=null;return}
  const agora=Date.now();if(ult===li&&agora-t0<350){ult=null;const b=li.querySelector(":scope > .cc8");if(b&&!b.classList.contains("on")&&typeof cc8Alterna==="function"){cc8Alterna(b);li.classList.add("cm220-pop");setTimeout(()=>li.classList.remove("cm220-pop"),450)}return}
  ult=li;t0=agora},true)})();
/* tocar ou arrastar a lista fecha o teclado, sem fechar a folha */
["touchstart","mousedown"].forEach(ev=>document.addEventListener(ev,e=>{try{const t=e.target,a=document.activeElement;if(!a||a.id!=="ctext"||!t||!t.closest)return;
  if(t.closest("#cbox")&&!t.closest("button,a"))a.blur()}catch(_){}} ,{capture:true,passive:true}));

/* ----- a volta do "Repostar com comentário" ----- */
var RP220=null;
function rp220Limpa(){if(RP220&&RP220.obs){try{RP220.obs.disconnect()}catch(e){}}RP220=null}
function rp220Volta(){const o=RP220;if(!o||o.indo)return;const L=document.getElementById("layer");if(!L)return;
  if(typeof ED!=="undefined"&&ED)return;                         // o editor ainda está aberto
  if(L.querySelector(":scope > .ce"))return;
  if(o.pub||Date.now()-o.t>36e5||!pautaById(o.pid)){rp220Limpa();return}
  const caixa=L.querySelector(":scope > .cp152");
  if(!caixa&&L.innerHTML&&!L.querySelector(":scope > .mat"))return; // outra tela por cima (folha de confirmação etc.): espera
  if(L.querySelector(":scope > .mat")&&typeof MAT_PID!=="undefined"&&MAT_PID===o.pid&&!caixa){const m=L.querySelector(".mat");if(Math.abs(m.scrollTop-o.st)>4)m.scrollTop=o.st;rp220Limpa();return}
  o.indo=true;try{if(typeof MC106!=="undefined")MC106=null}catch(e){}
  setTimeout(()=>{try{
    if(document.querySelector("#layer > .cp152")){try{closeLayer._ok=true;closeLayer()}finally{closeLayer._ok=false}}
    if(typeof ED!=="undefined"&&ED){o.indo=false;return}
    if(VIEW!==o.view&&typeof go==="function"){try{go(o.view)}catch(e){}}
    try{scrollTo(0,o.y)}catch(e){}
    abrirMateria(o.pid);
    const poe=()=>{const m=document.querySelector("#layer .mat");if(m&&MAT_PID===o.pid){m.style.scrollBehavior="auto";m.scrollTop=o.st;m.style.scrollBehavior=""}};
    poe();requestAnimationFrame(poe);setTimeout(poe,120);setTimeout(()=>{poe();try{scrollTo(0,o.y)}catch(e){}rp220Limpa()},380)
  }catch(e){rp220Limpa()}},60)}
window.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
  const b=t.closest("#layer .mat [data-cn102envp]");
  if(b){const m=b.closest(".mat");rp220Limpa();RP220={pid:b.dataset.cn102envp,st:m?m.scrollTop:0,y:scrollY,view:VIEW,t:Date.now(),pub:false,indo:false,obs:null};
    try{const L=document.getElementById("layer");let pend=0;RP220.obs=new MutationObserver(()=>{if(pend)return;pend=setTimeout(()=>{pend=0;rp220Volta()},90)});RP220.obs.observe(L,{childList:true})}catch(_){}
    return}
  if(RP220&&t.closest("[data-edpubpo],[data-edpubst],[data-cp152pub],#layer .ce-pub,#layer .cn102-pub,#layer .cfp-shb"))RP220.pub=true},true);
