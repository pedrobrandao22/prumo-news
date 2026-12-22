/* ---------- saúde das rodadas ---------- */
if(window.visualViewport){const vv=visualViewport,kb=()=>{const off=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);document.documentElement.style.setProperty("--kb",off+"px")};vv.addEventListener("resize",kb);vv.addEventListener("scroll",kb)}
const hojeSP=()=>_FDSP.format(new Date());
function atrasoMin(){if(!FEED?.atualizado_em)return null;return Math.round((Date.now()-new Date(FEED.atualizado_em).getTime())/6e4)}
var _FH24=null;function horaSP(){_FH24=_FH24||new Intl.DateTimeFormat("en-US",{hour:"numeric",hour12:false,timeZone:"America/Sao_Paulo"});return +_FH24.format(new Date())}
function estadoRadar(){const a=atrasoMin();if(a==null)return {ok:true,txt:""};const h=horaSP();const ativo=h>=8&&h<=23;
  if(ativo&&a>150&&rodadaRecenteMin()>300)return {ok:false,txt:`Sem atualização há ${Math.floor(a/60)} h${a%60?` ${a%60} min`:""}. Uma rodada pode ter falhado.`};
  return {ok:true,txt:`Atualizado ${quando(horaEdicaoIso())}.`}}
var OFFLINE=false;
/* o aviso de atraso só sai depois que a edição da rede (ou a falta dela) e o rodadas.json já chegaram: antes disso o app ainda não sabe
   se está atrasado (a cópia guardada pode ser velha e o rodadas.json ainda não veio), e o aviso piscava por um instante na abertura.
   "Sem conexão" não depende disso: só aparece quando o pedido da edição falhou de verdade. */
var AVISO_FEED_OK=false,AVISO_ROD_OK=false;
function avisoAtraso(){if(OFFLINE&&FEED)return `<div class="late gut offl"><span>Sem conexão. Mostrando a edição ${esc(horaEdicaoTxt())}.</span><button type="button" data-retry>Tentar de novo</button></div>`;if(!AVISO_FEED_OK||!AVISO_ROD_OK)return "";const e=estadoRadar();return e.ok?"":`<div class="late gut">${esc(e.txt)}</div>`}
/* quando os dois chegam: se o atraso é de verdade, o aviso entra uma vez (Capa e Feed já desenhados), sem redesenhar a tela */
function avisoAtrasoDepois(){try{if(!FEED||!AVISO_FEED_OK||!AVISO_ROD_OK)return;const h=avisoAtraso();if(!h)return;
  const top=document.querySelector("#v-capa .cp-top");if(top&&!document.querySelector("#v-capa .late")){top.insertAdjacentHTML("afterend",h);const l=document.querySelector("#v-capa .late");if(l)l.classList.remove("gut")}
  const ps=document.getElementById("posts");if(ps&&ps.querySelector(".post")&&!ps.querySelector(".late")){const y=scrollY;ps.insertAdjacentHTML("afterbegin",h);
    const l=ps.querySelector(":scope>.late");if(VIEW==="feed"&&y>0&&l)window.scrollTo(0,y+l.offsetHeight)}}catch(e){}}

