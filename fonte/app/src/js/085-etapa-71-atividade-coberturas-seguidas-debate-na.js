/* ---------- Etapa 71: atividade (♥), coberturas seguidas, debate nas enquetes ---------- */
var AT={rows:[],pubs:{},t:0,carregando:false};
const AT_LS="prumo-ativ-1v",AT_VISTO="prumo-ativ-visto";
function atLed(){try{return JSON.parse(localStorage.getItem(AT_LS+":"+S.uid)||"null")}catch(e){return null}}
function atLedSalva(l){try{localStorage.setItem(AT_LS+":"+S.uid,JSON.stringify(l))}catch(e){}}
function atVisto(...a){
  /* 085 */ const atVisto$0=function(){try{return +localStorage.getItem(AT_VISTO+":"+S.uid)||0}catch(e){return 0}};
  /* 124 */ const atVisto$1=function(){const a=atVisto$0.apply(this,arguments);const b=+(nt124Pref().visto||0);return Math.max(a,b>Date.now()+6e4?0:b)};
  return atVisto$1.apply(this,a)}
function atMarcaVisto(...a){
  /* 085 */ const atMarcaVisto$0=function(){try{localStorage.setItem(AT_VISTO+":"+S.uid,String(Date.now()))}catch(e){}};
  /* 124 */ const atMarcaVisto$1=function(){const r=atMarcaVisto$0.apply(this,arguments);try{if(S.uid&&S.membro)nt124PrefMuda(n=>{n.visto=Date.now()})}catch(e){}return r};
  return atMarcaVisto$1.apply(this,a)}
function atCarregar(...a){
  /* 085 */ const atCarregar$0=async function(){if(!SB||!S.uid||!S.membro||AT.carregando)return;AT.carregando=true;
  try{const desde=Date.now()-30*864e5;const r=await SB.from("publicacoes").select("id,autor,tipo,texto,fotos,estilo,at,expira").eq("autor",S.uid).gt("at",desde).order("at",{ascending:false}).limit(300);
    if(r.error){AT.t=Date.now();return}const pubs={};(r.data||[]).forEach(x=>{pubs[x.id]=pubNorm(x)});const ids=Object.keys(pubs);let rows=[];
    for(let i=0;i<ids.length;i+=100){const q=await SB.from("pub_reacoes").select("pub,uid,tipo,chave,valor,at").in("pub",ids.slice(i,i+100)).limit(1500);if(q.error)break;rows=rows.concat(q.data||[])}
    AT.pubs=pubs;AT.rows=rows.filter(x=>x.uid!==S.uid&&+x.at>=desde);AT.t=Date.now();
    const usadas=[...new Set(AT.rows.map(x=>x.pub))].map(id=>pubs[id]).filter(Boolean);if(usadas.length)await pubAssinaLista(usadas)}catch(e){}finally{AT.carregando=false;atDot();atRedesenha()}};
  /* 109 */ const atCarregar$1=async function(){const r=await atCarregar$0.apply(this,arguments);if(V8.on){await at8Carregar();atDot();atRedesenha()}return r};
  /* 129 */ const atCarregar$2=async function(){let r;try{r=await atCarregar$1.apply(this,arguments)}finally{try{await dz129AtCarrega()}catch(e){}}return r};
  return atCarregar$2.apply(this,a)}
/* coisas sem horário (pedido, amizade nova, voto diferente) ganham a hora em que o app viu pela primeira vez */
function atPrimeiraVez(...a){
  /* 088 */ const atPrimeiraVez$1=function(chaves){let l=atLed();if(!S.amigosOk||!FEED)return l||{};const agora=Date.now();l=l||{_t0:agora};if(!l._t0)l._t0=agora-864e5;const base=agora-l._t0<90e3;
  chaves.forEach(k=>{if(!(k in l))l[k]=base?0:agora});const ks=Object.keys(l).filter(k=>!/^_/.test(k));if(ks.length>600)ks.sort((a,b)=>l[a]-l[b]).slice(0,ks.length-600).forEach(k=>delete l[k]);
  l._b=1;atLedSalva(l);return l};
  return atPrimeiraVez$1.apply(this,a)}
function atPubNome(...a){
  /* 085 */ const atPubNome$0=function(x){return !x?"sua publicação":x.tipo==="story"?"seu giro":x.estilo&&x.estilo.reel?"seu reel":"seu post"};
  /* 107 */ const atPubNome$1=function(x){const n=atPubNome$0.apply(this,arguments);try{if(!x||x.tipo!=="post")return n;const cn=cn102De(x),full=pubDe(x.id)||x,k=cn?cn.k:fc107EhTake(full)?"nt":"";
      if(k==="nt"){const p=pautaById(full.pid);return p?`seu comentário sobre “${esc(fc107Curto(versao(p,lente()).titulo,70))}”`:"seu comentário sobre uma notícia"}
      if(k==="ana"||k==="rel"||k==="enq"){const nm={ana:"sua análise",rel:"seu relato",enq:"sua pergunta"}[k];return cn.tit?`${nm} “${esc(fc107Curto(cn.tit,60))}”`:nm}}catch(e){}return n};
  /* 122 */ const atPubNome$2=function(){const n=atPubNome$1.apply(this,arguments);return typeof n==="string"?n.replace(/^seu relato\b/,"seu post De perto"):n};
  /* 125 */ const atPubNome$3=function(x){const n=atPubNome$2.apply(this,arguments);try{const c=x&&cs123Col(x);if(c)return `sua coluna “${esc(c.tit.length>60?c.tit.slice(0,59).trimEnd()+"…":c.tit)}”`}catch(e){}return n};
  return atPubNome$3.apply(this,a)}
function atJunta(us){const n=[...new Set(us)].map(nomeDe);if(n.length===1)return n[0];if(n.length===2)return n[0]+" e "+n[1];return n[0]+", "+n[1]+" e mais "+(n.length-2)}
function atNovas(...a){
  /* 085 */ const atNovas$0=function(){const v=atVisto();return atItens().filter(x=>x.at>v).length};
  /* 124 */ const atNovas$1=function(){try{return nt124Contagem().ativ}catch(e){return atNovas$0.apply(this,arguments)}};
  return atNovas$1.apply(this,a)}
function atLiHTML(...a){
  /* 085 */ const atLiHTML$0=function(x,i){const av=x.us.length?`<span class="at-av${x.us.length>1?" dois":""}">${x.us.slice(0,2).map(u=>avatar(u)).join("")}</span>`:`<span class="at-av at-ic">${esc(x.ic)}</span>`;
  const dir=x.ped?`<span class="at-bt"><button type="button" class="btn amg-b" data-aceitar="${esc(x.ped)}">Aceitar</button><button type="button" class="btn ghost amg-b" data-recusar="${esc(x.ped)}">Recusar</button></span>`:atThumb(x);
  return `<li><button type="button" class="at-it" data-ati="${i}">${av}<span class="at-tx">${x.txt} <i>${x.at?esc(quando(x.at)):""}</i></span></button>${dir}</li>`};
  /* 107 */ const atLiHTML$1=function(x,i){let h=atLiHTML$0.apply(this,arguments);try{const g=x&&x.fc107g;if(!g)return h;h=h.replace(/^<li>/,`<li class="fc107-atg${g.i===g.n-1?" fc107-atgl":""}">`);
      if(g.i===0){const p=pautaById(g.pid);if(p)h=`<li class="fc107-ath"><button type="button" data-fc107mat="${esc(g.pid)}"><small style="color:${secCor(secOf(p))}">${esc(secNome(secOf(p)))}</small><b>${esc(versao(p,lente()).titulo)}</b></button></li>`+h}}catch(e){}return h};
  return atLiHTML$1.apply(this,a)}
function atDesenha(...a){
  /* 085 */ const atDesenha$0=function(){const el=$("#layer .pfv-at");if(!el)return;const l=atItens();AT._l=l;const v=AT._visto0||0;
  const novas=l.filter(x=>x.fixo||x.at>v),velhas=l.filter(x=>!(x.fixo||x.at>v));
  const seg=Object.values(PREF.seguindo||{});
  el.innerHTML=`<div class="pfv-h"><button type="button" class="icbtn" data-pfvolta aria-label="Voltar"><svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b>Atividade</b><span class="sp"></span></div>
    <div class="pfv-sc">${!l.length?`<div class="pf-vz"><b>Nada por aqui ainda</b><span>Curtidas e comentários nas suas publicações, menções, pedidos de amizade e novidades das coberturas que você segue aparecem aqui.</span></div>`:""}
    ${novas.length?`<h4 class="at-h">Novas</h4><ul class="at-l">${novas.map(x=>atLiHTML(x,l.indexOf(x))).join("")}</ul>`:""}
    ${velhas.length?`<h4 class="at-h">Últimos 30 dias</h4><ul class="at-l">${velhas.map(x=>atLiHTML(x,l.indexOf(x))).join("")}</ul>`:""}
    <div class="at-seg"><h4 class="at-h">Coberturas que você segue</h4>${seg.length?`<p>${seg.map(t=>{/* 19/11: a pílula abre a cobertura (antes parecia botão e não fazia nada) */let p=null;try{p=(FEED&&FEED.pautas||[]).find(q=>q&&norm(temaDe(q)||"")===norm(t))}catch(e){}if(p)return `<button type="button" class="at-chip at-chipb" data-cobpag="${esc(p.id)}">${esc(t)} ›</button>`;
      /* 20/11 (testador): a que saiu da edição era uma pílula igual que não abria; agora abre a cobertura anterior (ou diz que saiu) */
      let d=null;try{d=(FEED&&FEED.dormentes||[]).find(q=>q&&norm(q.tema||q.tag||"")===norm(t))}catch(e){}
      return d?`<button type="button" class="at-chip at-chipb at-chip-fora" data-dorm="${esc(d.id)}">${esc(t)} <small>· fora da edição</small> ›</button>`:`<span class="at-chip at-chip-fora">${esc(t)} <small>· fora da edição: avisamos se voltar</small></span>`}).join("")}</p><span class="hint">Quando uma delas for atualizada, você vê aqui.</span>`:`<span class="hint">Nenhuma ainda. Na página de uma cobertura, toque em “Seguir cobertura” para ser avisado das atualizações.</span>`}</div></div>`};
  /* 107 */ const atDesenha$1=function(){const r=atDesenha$0.apply(this,arguments);try{const v=$("#layer .pfv-at .pf-vz span");if(v)v.textContent="Aqui aparecem os comentários dos seus amigos sobre as notícias, as reações ao que você publica, os pedidos de amizade e as novidades das coberturas que você segue."}catch(e){}return r};
  /* 124 */ const atDesenha$2=function(){const r=atDesenha$1.apply(this,arguments);try{nt124Faixa()}catch(e){}return r};
  return atDesenha$2.apply(this,a)}
function atRedesenha(){if($("#layer .pfv-at"))atDesenha()}
function abrirAtividade(...a){
  /* 085 */ const abrirAtividade$0=async function(){if(precisaConta())return;if($("#layer").innerHTML)closeLayer();AT._visto0=atVisto();
  $("#layer").innerHTML=`<div class="pfv pfv-at" role="dialog" aria-modal="true" aria-label="Atividade"></div>`;if(pushH())HST++;atDesenha();atMarcaVisto();atDot();uso("atividade");
  if(Date.now()-AT.t>20e3)atCarregar()};
  /* 124 */ const abrirAtividade$1=function(){NT124.filtro="";const r=abrirAtividade$0.apply(this,arguments);nt124Pinta();return r};
  return abrirAtividade$1.apply(this,a)}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
  if(t.closest("[data-ativ]")){e.stopPropagation();abrirAtividade();return}
  const b=t.closest("#layer .pfv-at [data-ati]");if(b){const x=(AT._l||[])[+b.dataset.ati];if(x)atAcao(x);return}
  const d=t.closest("[data-debate]");if(d){e.stopPropagation();e.preventDefault();debAbrir(d.dataset.debate);return}},true);
/* botão ♥ no topo do Feed e da Capa */
const AT_BTN=()=>`<button type="button" class="icbtn at-b" data-ativ aria-label="Atividade">${ICON.like}<i class="at-dot" hidden></i></button>`;
(function(){const bb=$("#b-busca");if(bb&&!$(".top-in .at-b"))bb.insertAdjacentHTML("beforebegin",AT_BTN())})();
setInterval(()=>{if(S.uid&&S.membro&&!document.hidden){atDot();if(Date.now()-AT.t>120e3)atCarregar()}},30e3);
setTimeout(function at0(){if(S.uid&&S.membro&&S.amigosOk){atCarregar()}else setTimeout(at0,1500)},2500);
/* debate dos amigos na enquete */
function debAbrir(pid){const p=pautaById(pid);if(!p)return;openComments(pid);
  const meu=meuVoto(pid),eu=socialOf(pid).cm.some(c=>c.uid===S.uid);const i=$("#ctext");
  if(i&&!i.value&&meu!=null&&!eu&&p.enquete&&p.enquete.opcoes[meu]!=null){i.value=`Votei “${p.enquete.opcoes[meu]}” porque `;const b=$("#cform .sendc");if(b)b.disabled=false}}
function debCab(pid){const p=pautaById(pid);if(!p||!p.enquete||!(p.enquete.opcoes||[]).length||!S.uid||!S.membro)return "";const meu=meuVoto(pid);
  if(meu==null)return `<div class="deb-c"><b>${esc(p.enquete.pergunta)}</b><span class="hint">Vote na enquete para ver em que cada amigo votou.</span></div>`;
  const vs=votosDe(pid),tot=Object.keys(vs).length||1;
  return `<div class="deb-c"><b>${esc(p.enquete.pergunta)}</b>${p.enquete.opcoes.map((o,i)=>{const us=Object.entries(vs).filter(([,v])=>v===i).map(([u])=>u);const pc=Math.round(us.length/tot*100);
    return `<div class="deb-o${i===meu?" eu":""}"><i style="width:${pc}%"></i><span>${esc(o)}</span><em>${us.length?esc(quemVotou(us)):"ninguém"}</em></div>`}).join("")}</div>`}
function debVotoChip(pid,u){const p=pautaById(pid);if(!p||!p.enquete||meuVoto(pid)==null)return "";const v=votosDe(pid)[u];if(v==null||p.enquete.opcoes[v]==null)return "";
  return ` <em class="deb-v${v===meuVoto(pid)?" ig":""}">${esc(String(p.enquete.opcoes[v]).slice(0,28))}</em>`}
{const _eq71=enqueteHTML;enqueteHTML=function(p){let h=_eq71.apply(this,arguments);try{if(!h||!S.uid||!S.membro||meuVoto(p.id)==null||!amigosL().length)return h;
  const n=socialOf(p.id).cm.length,vs=votosDe(p.id),meu=meuVoto(p.id),dif=Object.entries(vs).filter(([u,v])=>u!==S.uid&&v!==meu).length;
  const lab=n?`Ver o debate · ${n} ${n===1?"comentário":"comentários"}`:dif?`${dif===1?"1 amigo votou":dif+" amigos votaram"} diferente. Debater`:"Comentar seu voto";
  h=h.replace(/<\/div>$/,`<button type="button" class="deb-b" data-debate="${esc(p.id)}">💬 ${esc(lab)}</button></div>`)}catch(e){}return h}}

