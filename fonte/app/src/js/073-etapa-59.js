/* ---------- Etapa 59 ---------- */
/* ilustração do story nunca embaixo do texto */
/* post apagado sai do Feed na hora */
/* curtidas e comentários em posts de amigos ao vivo */
/* "Visto por" → tocar na pessoa: fecha o story e abre a conversa */
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#layer2 [data-conversa]");if(!b||!$("#layer .story"))return;e.stopPropagation();e.preventDefault();const u=b.dataset.conversa;closeLayer();setTimeout(()=>{if($("#layer .story"))closeLayer();setTimeout(()=>abrirConversa(u),80)},40)},true);
/* abrir um post de amigo pela conversa: voltar retorna à conversa */

