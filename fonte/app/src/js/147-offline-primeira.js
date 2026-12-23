/* ---------- 147: primeira visita que fecha o app antes do detalhe chegar (13/11) ----------
   Na primeira visita, a Capa sai do feed-leve.json e o detalhe (feed-det/<v>.json) só era pedido depois do primeiro
   desenho, quando o aparelho ficava ocioso; a edição só ia para o aparelho (radar-feed) com o detalhe junto. Quem fechava
   o app nesse meio-tempo ficava sem nada para ler sem internet. Agora:
   1. o detalhe começa a baixar junto com o desenho da Capa (só o download; juntar continua para o ocioso); se esse
      download não responder em 8 s, o app pede de novo do jeito antigo;
   2. o leve fica guardado no aparelho (prumo-fl-leve) até a edição inteira ser guardada;
   3. ao sair do app (aba escondida) com o detalhe pendente, ele é completado;
   4. abrindo sem internet e sem edição guardada, a Capa sai do leve guardado; o resto chega quando a conexão voltar.
   Fica logo depois do 119 (antes do 029, que chama loadFeed na abertura). Nomes com o prefixo fl147. */
const FL147_K="prumo-fl-leve",FL147={pre:null};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&FL119.parcial)try{fl119Completar()}catch(e){}});
{const _o=fl119Obter;fl119Obter=async function(atual){try{return await _o.apply(this,arguments)}catch(e){if(atual)throw e;let t=null;try{t=localStorage.getItem(FL147_K)}catch(_){}
  const L=fl119Ler(t);if(!L)throw e;let j=null;try{j=JSON.parse(L.txt)}catch(_){}if(!j||typeof j!=="object"||!Array.isArray(j.pautas)||!j._leve||j._leve.v!==L.v)throw e;FL147.off=true;return {leve:L,j}}}}
