/* ---------- 215 (02/12): a Capa sem piscar — a troca de edição com o app aberto e a volta ao app ----------
   (a abertura está no 028: espera o feed-leve antes de desenhar a edição guardada.)
   1. ab215Troca: quando a edição nova entra sozinha (a pessoa está no alto da Capa ou do Feed, sem mexer), a troca é uma
      transição suave de ~200 ms (View Transitions), em vez de a tela ser refeita de uma vez. Sem suporte, com "reduzir
      movimento" ou nos testes: troca direta, como antes.
   2. Volta ao app depois de 10 min ou mais fora, parado no alto da Capa: a Capa velha não fica na tela enquanto o app
      confere se saiu edição nova. Ela some (véu, no máximo 1,5 s), o app confere, e a Capa volta já certa — a mesma, se nada
      mudou, ou a nova. Voltas mais curtas não têm véu (a troca, se houver, é a suave do item 1). */
function ab215Troca(fn){const r=document.documentElement;
  if(r.classList.contains("ab215-volta")){fn();return}  // debaixo do véu: troca direta, a Capa reaparece já nova
  let anim=!!document.startViewTransition&&!document.hidden;
  try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)anim=false;if(navigator.webdriver&&localStorage.getItem("prumo-teste-anim")!=="1")anim=false}catch(e){anim=false}
  if(!anim){fn();return}
  try{r.classList.add("ab215-vt");const vt=document.startViewTransition(()=>{fn()});const fim=()=>r.classList.remove("ab215-vt");vt.finished.then(fim,fim)}
  catch(e){r.classList.remove("ab215-vt");fn()}}
(function(){let saiu=0;const r=document.documentElement;
  const tira=()=>{clearTimeout(AB215.veu);AB215.veu=0;r.classList.remove("ab215-volta")};
  document.addEventListener("visibilitychange",()=>{if(document.hidden){saiu=Date.now();tira()}},true);
  const _c=checarFeed;
  checarFeed=async function(forcar){
    let veu=false;
    try{veu=!forcar&&!document.hidden&&saiu&&Date.now()-saiu>=10*60e3&&Date.now()-CHK_T>=60000&&!!FEED&&VIEW==="capa"&&scrollY<60&&!temJanela()&&navigator.onLine!==false&&!fl119Parcial()}catch(e){veu=false}
    if(!forcar&&!document.hidden)saiu=0;
    if(veu){r.classList.add("ab215-volta");AB215.veu=setTimeout(tira,1500)}
    try{return await _c.apply(this,arguments)}finally{if(veu)tira()}};
  ["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{if(AB215.veu)tira()},{capture:true,passive:true}));
})();
