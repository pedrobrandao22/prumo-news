/* ---------- Etapa 59 ---------- */
/* ilustração do story nunca embaixo do texto */
{const _ic59=igCaber;igCaber=function(){const r=_ic59.apply(this,arguments);try{const b=$("#layer .sg-body"),a=$("#layer .sg-art"),si=$("#layer .story-in");if(b&&a&&si){a.style.height="";a.hidden=false;const sv=a.querySelector("svg");if(sv){const bt=b.getBoundingClientRect().top,ab=sv.getBoundingClientRect().bottom;
  if(ab>bt-10){const h=bt-si.getBoundingClientRect().top-12;if(h<190)a.hidden=true;else a.style.height=h+"px"}}}}catch(e){}return r}}
/* post apagado sai do Feed na hora */
/* curtidas e comentários em posts de amigos ao vivo */
/* "Visto por" → tocar na pessoa: fecha o story e abre a conversa */
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#layer2 [data-conversa]");if(!b||!$("#layer .story"))return;e.stopPropagation();e.preventDefault();const u=b.dataset.conversa;closeLayer();setTimeout(()=>{if($("#layer .story"))closeLayer();setTimeout(()=>abrirConversa(u),80)},40)},true);
/* abrir um post de amigo pela conversa: voltar retorna à conversa */

