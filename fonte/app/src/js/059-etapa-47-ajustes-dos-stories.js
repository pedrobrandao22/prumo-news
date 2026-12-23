/* ---------- Etapa 47: ajustes dos stories ---------- */
/* gestos: tremor ao segurar não encolhe; deslizar rápido para baixo fecha */

/* matéria aberta pelo story: o story fica atrás e o botão do topo volta para ele */
function igFundoTira(){document.getElementById("sg-fundo")?.remove()}
/* Gostei: ícone dourado e pulso */

/* teclado do celular: o rodapé sobe junto */
(function(){const vv=window.visualViewport;if(!vv)return;const aj=()=>{const f=$("#layer .story .sg-f2");if(!f)return;if(!IG_DIG){f.style.transform="";return}const k=Math.max(0,innerHeight-vv.height-vv.offsetTop);f.style.transform=k>40?`translateY(${-k}px)`:""};
  vv.addEventListener("resize",aj);vv.addEventListener("scroll",aj);document.addEventListener("focusin",()=>setTimeout(aj,50));document.addEventListener("focusout",()=>setTimeout(aj,200))})();

