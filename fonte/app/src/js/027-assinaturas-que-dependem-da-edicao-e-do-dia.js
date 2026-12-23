/* ---------- assinaturas que dependem da edição e do dia ---------- */
const UNS={};
function subEdicao(){derivaQuiz();renderChgBox();updatePlayBadge();if(VIEW==="play")renderPlay()}
/* rodadas.json e erros-respostas.json: arquivos do site, publicados pelas rodadas */
let RODT=0,ERRT=0;
function carregarRodadas(...a){
  /* 027 */ const carregarRodadas$0=async function(forcar){if(!forcar&&Date.now()-RODT<60000)return;RODT=Date.now();
  try{const r=await fetch("rodadas.json",{cache:"no-cache"});if(!r.ok)return;const j=await r.json();const nv=j&&typeof j==="object"&&j.dia===hojeSP()&&j.itens&&typeof j.itens==="object"?j:{};
    if(JSON.stringify(nv)!==JSON.stringify(S.rodadas)){S.rodadas=nv;if(VIEW==="me")renderMe();if(VIEW==="feed"&&document.querySelector("#posts .late:not(.offl)")){try{const y=scrollY;renderPosts(true);window.scrollTo(0,y)}catch(e){}}if($("#rodbox"))abrirRodadas(true)}}catch(e){}
  finally{AVISO_ROD_OK=true;avisoAtrasoDepois()}};
  /* 116 */ const carregarRodadas$1=async function(){const r=await carregarRodadas$0.apply(this,arguments);rc116AvisoCapa();return r};
  /* 120 */ const carregarRodadas$2=async function(){const r=await carregarRodadas$1.apply(this,arguments);ta120Atraso();return r};
  /* 167 */ const carregarRodadas$3=async function(){const r=await carregarRodadas$2.apply(this,arguments);fd167Rodape();return r};
  return carregarRodadas$3.apply(this,a)}
async function carregarErrosResp(){if(Date.now()-ERRT<30000)return;ERRT=Date.now();
  try{const r=await fetch("erros-respostas.json",{cache:"no-cache"});if(!r.ok)return;const j=await r.json();if(!j||typeof j!=="object"||Array.isArray(j))return;
    if(JSON.stringify(j)!==JSON.stringify(S.errosResp)){S.errosResp=j;if(VIEW==="me")renderMe()}}catch(e){}}
