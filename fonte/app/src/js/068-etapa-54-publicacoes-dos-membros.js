/* ---------- Etapa 54: publicações dos membros ---------- */
var PUB={on:null,itens:[],urls:{},carregou:false,uid:null};
var PUB_VISTOS=new Set(lsArr("prumo-pub-vistos")) /* 22/12 (revisão): valor antigo ou estragado no aparelho não derruba mais o app */;
const PUB_FUNDOS=[["#ff8a5b","#c2185b"],["#5b8cff","#2a2f86"],["#1db58a","#0c5d63"],["#f6c344","#e2572c"],["#8e5bff","#d14fb3"],["#242a38","#0d1119"]];
const pubSrc=u=>{const t=String(u||"");return /^https:\/\//i.test(t)||/^data:image\//i.test(t)||/^blob:/i.test(t)?esc(t):""};
function pubFundo(...a){
  /* 079 */ const pubFundo$1=function(i){const n=PUB_FUNDOS.length,k=((Math.floor(+i)||0)%n+n)%n,f=PUB_FUNDOS[k];return `linear-gradient(160deg,${f[0]},${f[1]})`};
  /* 105 */ const pubFundo$2=function(i){const n=+i||0;if(FC105_F0>=0&&n>=FC105_F0&&n<PUB_FUNDOS.length){const f=PUB_FUNDOS[n];return `linear-gradient(160deg,${f[0]},${f[1]})`}
    const f=PUB_FUNDOS[n%(FC105_F0>0?FC105_F0:PUB_FUNDOS.length)];return f?`linear-gradient(160deg,${f[0]},${f[1]})`:pubFundo$1.apply(this,arguments)};
  /* 106 */ const pubFundo$3=function(i){try{if(FOCO_LIGADO&&FC105_F0>0){const n=Math.floor(+i);if(i==null||i===""||n>=40){const k=FC105_F0+((isFinite(n)?n:0)%FC105_FUNDOS.length);const f=PUB_FUNDOS[k];if(f)return `linear-gradient(160deg,${f[0]},${f[1]})`}}}catch(e){}return pubFundo$2.apply(this,arguments)};
  return pubFundo$3.apply(this,a)}
function pubDe(id){return PUB.itens.find(x=>x.id===id)}
function pubVisiveis(...a){
  /* 068 */ const pubVisiveis$0=function(){const now=Date.now();return PUB.itens.filter(x=>x&&(x.autor===S.uid||S.amigos.has(x.autor))&&(x.tipo==="post"||(x.expira||0)>now))};
  /* 109 */ const pubVisiveis$1=function(){return pubVisiveis$0.apply(this,arguments).filter(x=>!x.arquivado)};
  /* 123 */ const pubVisiveis$2=function(){const base=pubVisiveis$1.apply(this,arguments);if(!V9.on||!CS123.sigo.size)return base;const b=new Set(base);return PUB.itens.filter(x=>b.has(x)||cs123DeSeguido(x))};
  /* 136 */ const pubVisiveis$3=function(){const base=pubVisiveis$2.apply(this,arguments);try{if(PB136.v14!==true||!CS123.sigo||!CS123.sigo.size)return base;const b=new Set(base);
  if(!PUB.itens.some(x=>!b.has(x)&&pb136DeSeguido(x)))return base;return PUB.itens.filter(x=>b.has(x)||pb136DeSeguido(x))}catch(e){return base}};
  /* 181 */ const pubVisiveis$4=function(){if(!SG181.todos||SG181.on!==true)return pubVisiveis$3.apply(this,arguments);const now=Date.now();
  return PUB.itens.filter(x=>x&&(x.autor===S.uid||!x.arquivado)&&(x.tipo!=="story"||(x.expira||0)>now))};
  return pubVisiveis$4.apply(this,a)}
/* PUB_SEL: as colunas da lista do Feed; o 146 tira o texto longo das colunas (corpo) */
var PUB_SEL="*";
function pubCarregar(...a){
  /* 068 */ const pubCarregar$0=async function(){if(typeof SB==="undefined"||!SB||!S.uid||!S.membro)return;if(PUB.carregando)return;PUB.carregando=true;
  try{const sel=q=>SB.from("publicacoes").select(q).order("at",{ascending:false}).limit(300);let r=await sel(typeof PUB_SEL==="string"?PUB_SEL:"*");if(r.error&&PUB_SEL!=="*"&&/42703|column/i.test(String(r.error.code||"")+" "+String(r.error.message||""))){PUB_SEL="*";r=await sel("*")}
    if(r.error){if(/publicacoes|does not exist|42P01|schema cache|relation/i.test((r.error.message||"")+(r.error.code||"")))PUB.on=false;return}
    PUB.on=true;PUB.uid=S.uid;const pend=new Set(pubPendLe().filter(p=>p.u===S.uid).map(p=>p.id));const novos=(r.data||[]).filter(x=>!pend.has(x.id)||PUB_APAG[x.id]).map(x=>({...x,fotos:Array.isArray(x.fotos)?x.fotos:[]}));pubPendRefaz(pend);const sig=novos.map(x=>x.id+":"+x.at+":"+(x.editado||"")+":"+(x.fixado||"")+":"+JSON.stringify(x.estilo||"").length).join(",")+"|"+[...S.amigos].sort().join(",");const mudou=sig!==PUB.sig;PUB.sig=sig;novos.forEach(x=>{try{pubLimpa(x)}catch(e){}});try{if(typeof cl146Herda==="function")cl146Herda(novos,PUB.itens)}catch(e){}PUB.itens=novos;await pubAssinar();pubLimparMeus();if(mudou)pubRedesenha()}
  catch(e){}finally{PUB.carregando=false;PUB.carregou=true}};
  /* 074 */ const pubCarregar$1=async function(){const r=await pubCarregar$0.apply(this,arguments);if(PUB.on&&(MA.uid!==S.uid||MA.on===null||Date.now()-(MA.t||0)>120000)){MA.t=Date.now();await maCarregar()}return r};
  /* 082 */ const pubCarregar$2=async function(){const r=await pubCarregar$1.apply(this,arguments);if(PUB.on&&PS.on!==false){psOuvir();if(PS.uid!==S.uid||Date.now()-PS.t>8000)await psCarregar()}return r};
  /* 102 */ const pubCarregar$3=async function(){const r=await pubCarregar$2.apply(this,arguments);try{cn102Barra()}catch(e){}return r};
  /* 104 */ const pubCarregar$4=async function(){const antes={};try{(PUB.itens||[]).forEach(x=>{if(x&&x.tipo==="post")antes[x.id]=fd104Sig(x)})}catch(e){}const r=await pubCarregar$3.apply(this,arguments);
  try{(PUB.itens||[]).forEach(x=>{if(x&&x.tipo==="post"&&antes[x.id]!=null&&antes[x.id]!==fd104Sig(x))fd104Troca(x.id)})}catch(e){}return r};
  /* 107 */ const pubCarregar$5=async function(){const r=await pubCarregar$4.apply(this,arguments);try{fc107Capa();fc107Barra()}catch(e){}return r};
  /* 108 */ const pubCarregar$6=async function(){const r=await pubCarregar$5.apply(this,arguments);
  try{if(PUB.on&&S.uid&&Date.now()-VS108_T>5e3){const ids=pubVisiveis().filter(x=>x.tipo==="story"&&x.autor!==S.uid&&!PUB_VISTOS.has(x.id)&&(x.expira||0)>Date.now()).map(x=>x.id).slice(0,100);
    if(ids.length){VS108_T=Date.now();const q=await SB.from("pub_vistos").select("pub").eq("uid",S.uid).in("pub",ids);const vs=(q&&q.data||[]).map(x=>x.pub).filter(id=>ids.includes(id));
      if(vs.length){vs.forEach(id=>PUB_VISTOS.add(id));try{localStorage.setItem("prumo-pub-vistos",JSON.stringify([...PUB_VISTOS].slice(-400)))}catch(e){}pubRedesenha()}}}}catch(e){}return r};
  /* 109 */ const pubCarregar$7=async function(){const r=await pubCarregar$6.apply(this,arguments);try{const k=PUB.itens.filter(x=>x.arquivado).map(x=>x.id).sort().join();if(k!==PUB.arq8k){const ant=PUB.arq8k;PUB.arq8k=k;if(ant!==undefined){pubRedesenha();if(VIEW==="me")renderMe()}}}catch(e){}return r};
  /* 132 */ const pubCarregar$8=async function(){const livre=!PUB.carregando;if(livre){ED132.vistos=new Set();ED132.assinou=false}const r=await pubCarregar$7.apply(this,arguments);
  try{const n=PUB.itens.length;ed132Separa();if(livre&&ED132.assinou)ED132.agend=ED132.agend.filter(x=>ED132.vistos.has(x.id)&&ed132Agendada(x));if(n!==PUB.itens.length)pubRedesenha();ed132HubRedesenha()}catch(e){}return r};
  return pubCarregar$8.apply(this,a)}
function pubAssinar(...a){
  /* 068 */ const pubAssinar$0=async function(){const now=Date.now(),falta=[];pubVisiveis().forEach(x=>x.fotos.forEach(p=>{const c=PUB.urls[p];if(!c||c.exp<now+600e3)falta.push(p)}));if(!falta.length)return;
  try{const r=await SB.storage.from("fotos").createSignedUrls(falta,6*3600);(r.data||[]).forEach(d=>{if(d&&d.signedUrl)PUB.urls[d.path]={u:d.signedUrl,exp:now+6*3600e3}})}catch(e){}};
  /* 077 */ const pubAssinar$1=async function(){const r=await pubAssinar$0.apply(this,arguments);try{const now=Date.now(),falta=[];pubVisiveis().forEach(x=>{const p=x.estilo&&x.estilo.video;if(p){const c=PUB.urls[p];if(!c||c.exp<now+600e3)falta.push(p)}});
  if(falta.length){const q=await SB.storage.from("videos").createSignedUrls(falta,6*3600);(q.data||[]).forEach(d=>{if(d&&d.signedUrl)PUB.urls[d.path]={u:d.signedUrl,exp:now+6*3600e3}})}}catch(e){}return r};
  /* 132 */ const pubAssinar$2=function(){ED132.assinou=true;try{ed132Separa()}catch(e){}return pubAssinar$1.apply(this,arguments)};
  return pubAssinar$2.apply(this,a)}
const pubUrl=p=>(PUB.urls[p]||{}).u||"";
function pubLimparMeus(...a){
  /* 068 */ const pubLimparMeus$0=async function(){const now=Date.now();const velhos=PUB.itens.filter(x=>x.autor===S.uid&&x.tipo==="story"&&(x.expira||0)<now);for(const x of velhos)await pubApagar(x.id,true)};
  /* 077 */ const pubLimparMeus$1=async function(){const now=Date.now();const vs=PUB.itens.filter(x=>x.autor===S.uid&&x.tipo==="story"&&(x.expira||0)<now&&x.estilo&&x.estilo.video).map(x=>x.estilo.video);const r=await pubLimparMeus$0.apply(this,arguments);if(vs.length)try{await SB.storage.from("videos").remove(vs)}catch(e){}return r};
  /* 084 */ const pubLimparMeus$2=async function(){if(V5.on===null)await v5Testa();if(!V5.on)return pubLimparMeus$1.apply(this,arguments);
  /* com o SQL v5: guarda 30 dias no arquivo; o que está em destaque fica para sempre */
  if(!DEST[S.uid])await destCarregar(S.uid);const emDest=new Set((DEST[S.uid]||[]).flatMap(d=>d.itens||[]));const lim=Date.now()-30*864e5;
  const velhos=PUB.itens.filter(x=>x.autor===S.uid&&x.tipo==="story"&&(x.expira||0)<lim&&!emDest.has(x.id));for(const x of velhos)await pubApagar(x.id,true)};
  /* 087 */ const pubLimparMeus$3=async function(){if(V5.on===null)await v5Testa();if(!V5.on)return pubLimparMeus$2.apply(this,arguments);
  try{const k="prumo-limpa:"+S.uid,ult=+localStorage.getItem(k)||0;if(Date.now()-ult<6*3600e3)return;localStorage.setItem(k,String(Date.now()))}catch(e){}
  try{const lim=Date.now()-30*864e5;const r=await SB.from("publicacoes").select("id,fotos,estilo").eq("autor",S.uid).eq("tipo","story").lt("expira",lim).limit(100);if(r.error||!(r.data||[]).length)return;
    if(!DEST[S.uid])await destCarregar(S.uid);const emDest=new Set((DEST[S.uid]||[]).flatMap(d=>d.itens||[]));const velhos=r.data.filter(x=>!emDest.has(x.id));if(!velhos.length)return;
    const ids=velhos.map(x=>x.id);const d=await SB.from("publicacoes").delete().in("id",ids);if(d&&d.error)return;
    const fs=velhos.flatMap(x=>Array.isArray(x.fotos)?x.fotos:[]),vs=velhos.map(x=>x.estilo&&x.estilo.video).filter(v=>typeof v==="string");
    try{if(fs.length)await SB.storage.from("fotos").remove(fs);if(vs.length)await SB.storage.from("videos").remove(vs)}catch(e){}
    PUB.itens=PUB.itens.filter(x=>!ids.includes(x.id));if(ARQ)ARQ=ARQ.filter(x=>!ids.includes(x.id))}catch(e){}};
  /* 088 */ const pubLimparMeus$4=async function(){await v5Testa();if(V5.on===null)return;if(V5.on===false)return pubLimparMeus$3.apply(this,arguments);
  try{const k="prumo-limpa:"+S.uid,ult=+localStorage.getItem(k)||0;if(Date.now()-ult<6*3600e3)return}catch(e){}
  try{const dr=await SB.from("destaques").select("itens").eq("dono",S.uid);if(dr.error||!Array.isArray(dr.data))return;const emDest=new Set(dr.data.flatMap(d=>Array.isArray(d.itens)?d.itens:[]));
    const lim=Date.now()-30*864e5;const r=await SB.from("publicacoes").select("id,fotos,estilo").eq("autor",S.uid).eq("tipo","story").lt("expira",lim).order("expira",{ascending:true}).limit(300);if(r.error)return;
    try{localStorage.setItem("prumo-limpa:"+S.uid,String(Date.now()))}catch(e){}
    const velhos=(r.data||[]).filter(x=>!emDest.has(x.id)).slice(0,100);if(!velhos.length)return;const ids=velhos.map(x=>x.id);
    const d=await SB.from("publicacoes").delete().in("id",ids);if(d&&d.error)return;
    const fs=velhos.flatMap(x=>Array.isArray(x.fotos)?x.fotos:[]),vs=velhos.map(x=>x.estilo&&x.estilo.video).filter(v=>typeof v==="string");
    try{if(fs.length)await SB.storage.from("fotos").remove(fs);if(vs.length)await SB.storage.from("videos").remove(vs)}catch(e){}
    PUB.itens=PUB.itens.filter(x=>!ids.includes(x.id));if(ARQ)ARQ=ARQ.filter(x=>!ids.includes(x.id))}catch(e){}};
  return pubLimparMeus$4.apply(this,a)}
/* 19/11 (testador): apagar o próprio post some na hora e dá "Desfazer" por 6 s; só então apaga de verdade no banco */
var PUB_APAG={};
function pubApagaJa(id){const j=PUB_APAG[id];if(!j)return;clearTimeout(j.t);delete PUB_APAG[id];pubApagar(id,true,j.x)}
/* 19/11 madrugada (testador): quem apaga e fecha o app nos 6 s do "Desfazer" ficava com o post publicado. Agora o apagar
   pendente fica guardado no aparelho; ao fechar, sai um pedido que sobrevive ao fechamento (keepalive); e, se mesmo assim
   não chegar, a próxima abertura apaga antes de mostrar o Feed (o post não reaparece). */
const PUB_PEND_K="prumo-apagar-pendente";
function pubPendLe(){try{const l=JSON.parse(localStorage.getItem(PUB_PEND_K)||"[]");return Array.isArray(l)?l.filter(p=>p&&p.id&&Date.now()-(p.em||0)<7*864e5):[]}catch(e){return []}}
function pubPendGrava(l){try{l.length?localStorage.setItem(PUB_PEND_K,JSON.stringify(l.slice(-30))):localStorage.removeItem(PUB_PEND_K)}catch(e){}}
function pubPendPoe(x){pubPendGrava(pubPendLe().filter(p=>p.id!==x.id).concat({id:x.id,u:x.autor,f:x.fotos||[],em:Date.now()}))}
function pubPendTira(id){pubPendGrava(pubPendLe().filter(p=>p.id!==id))}
async function pubPendRefaz(ids){for(const id of ids){if(PUB_APAG[id])continue;const p=pubPendLe().find(y=>y.id===id);if(!p)continue;
  try{const r=await SB.from("publicacoes").delete().eq("id",id);if(r&&r.error)continue;if(p.f&&p.f.length)try{await SB.storage.from("fotos").remove(p.f)}catch(e){}pubPendTira(id)}catch(e){}}}
function pubPendKeepalive(id){try{const C=typeof tl142Cfg==="function"?tl142Cfg():null;if(!C||!C.ok)return;const a=JSON.parse(localStorage.getItem("prumo-auth")||"null");const tk=a&&(a.access_token||a.currentSession&&a.currentSession.access_token);if(!tk)return;
  fetch(C.url+"/rest/v1/publicacoes?id=eq."+encodeURIComponent(id),{method:"DELETE",keepalive:true,headers:{apikey:C.key,Authorization:"Bearer "+tk}}).catch(()=>{})}catch(e){}}
window.addEventListener("pagehide",()=>{Object.keys(PUB_APAG).forEach(id=>{pubPendKeepalive(id);pubApagaJa(id)})});
function pubApagar(...a){
  /* 068 */ const pubApagar$0=async function(id,quieto,xx){if(!quieto&&!xx){const x=pubDe(id);if(!x||x.autor!==S.uid)return false;
    PUB.itens=PUB.itens.filter(y=>y.id!==id);pubRedesenha();const nome=x.tipo==="story"?"Giro apagado":x.estilo&&x.estilo.reel?"Reel apagado":"Post apagado";
    PUB_APAG[id]={x,t:setTimeout(()=>pubApagaJa(id),6000)};pubPendPoe(x);
    toast(nome,"Desfazer",()=>{const j=PUB_APAG[id];if(!j)return;clearTimeout(j.t);delete PUB_APAG[id];pubPendTira(id);if(!PUB.itens.some(y=>y.id===id))PUB.itens.push(j.x);pubRedesenha()});return true}
  const x=xx||pubDe(id);if(!x||x.autor!==S.uid)return false;try{const r=await SB.from("publicacoes").delete().eq("id",id);if(r&&r.error)throw r.error;pubPendTira(id);if(x.fotos.length)try{await SB.storage.from("fotos").remove(x.fotos)}catch(e){}
    PUB.itens=PUB.itens.filter(y=>y.id!==id);if(!quieto){pubRedesenha();toast(x.tipo==="story"?"Giro apagado":x.estilo&&x.estilo.reel?"Reel apagado":"Post apagado")}return true}catch(e){if(xx&&document.visibilityState==="hidden")return false;if(xx){pubPendTira(id);if(!PUB.itens.some(y=>y.id===id))PUB.itens.push(xx);pubRedesenha();toast("Não deu para apagar agora. O post voltou.")}else if(!quieto)toast("Não deu para apagar agora.");return false}};
  /* 073 */ const pubApagar$1=async function(id){const r=await pubApagar$0.apply(this,arguments);if(r){const el=document.getElementById("p-u:"+id);if(el)el.remove()}return r};
  /* 077 */ const pubApagar$2=async function(id){const x=pubDe(id),vp=x&&x.estilo&&x.estilo.video;const r=await pubApagar$1.apply(this,arguments);if(r&&vp)try{await SB.storage.from("videos").remove([vp])}catch(e){}return r};
  /* 088 */ const pubApagar$3=async function(id,quieto){const x=pubDe(id);
  if(x&&x.tipo==="story"&&x.autor===S.uid&&V5.on){try{const dr=await SB.from("destaques").select("id,itens").eq("dono",S.uid);if(dr.error)throw dr.error;
      for(const d of (dr.data||[]).filter(d=>(d.itens||[]).includes(id))){const it=d.itens.filter(i=>i!==id);const q=it.length?await SB.from("destaques").update({itens:it}).eq("id",d.id):await SB.from("destaques").delete().eq("id",d.id);if(q&&q.error)throw q.error}
      if(DEST[S.uid])await destCarregar(S.uid)}catch(e){if(!quieto)toast("Não deu para tirar o giro do destaque agora.");return false}}
  return pubApagar$2.apply(this,arguments)};
  /* 104 */ const pubApagar$4=async function(id,quieto){const x=pubDe(id),st=x&&x.tipo==="story";const r=await pubApagar$3.apply(this,arguments);try{if(r&&quieto&&st)pubRedesenha()}catch(e){}return r};
  return pubApagar$4.apply(this,a)}
let PUB_T=0,PUB_FEED_PEND=false;function pubRedesenha(...a){
  /* 068 */ const pubRedesenha$0=function(){clearTimeout(PUB_T);PUB_T=setTimeout(()=>{try{renderSecs();if(VIEW==="feed"&&!$("#layer").innerHTML&&scrollY<300){PUB_FEED_PEND=false;renderPosts(true)}else PUB_FEED_PEND=true}catch(e){}},30)};
  /* 081 */ const pubRedesenha$1=function(){const r=pubRedesenha$0.apply(this,arguments);try{const ok=new Set(pubVisiveis().map(x=>"u:"+x.id));document.querySelectorAll("#posts .upost[data-pid]").forEach(a=>{if(!ok.has(a.dataset.pid))a.remove()})}catch(e){}return r};
  /* 104 */ const pubRedesenha$2=function(){const r=pubRedesenha$1.apply(this,arguments);clearTimeout(pubRedesenha.t104);pubRedesenha.t104=setTimeout(()=>{try{fd104Me()}catch(e){}},60);return r};
  return pubRedesenha$2.apply(this,a)}
addEventListener("scroll",()=>{if(PUB_FEED_PEND&&VIEW==="feed"&&scrollY<300&&!$("#layer").innerHTML){PUB_FEED_PEND=false;setTimeout(()=>{try{renderPosts(true)}catch(e){}},200)}},{passive:true});
(function(){let uid=null;setInterval(()=>{if(S.uid&&S.membro&&SB&&uid!==S.uid){uid=S.uid;PUB.itens=[];pubCarregar();pubOuvir()}if(!S.uid&&uid){uid=null;PUB.itens=[];PUB.on=null}},1500);
  setInterval(()=>{if(!document.hidden&&S.uid&&S.membro)pubCarregar()},180000);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.uid&&S.membro)setTimeout(pubCarregar,800)})})();
function pubOuvir(){try{if(!SB.channel)return;const ch=SB.channel("pub-"+Math.random().toString(36).slice(2,7));ch.on("postgres_changes",{event:"*",schema:"public",table:"publicacoes"},p=>{if(p&&p.table&&p.table!=="publicacoes")return;clearTimeout(pubOuvir.t);pubOuvir.t=setTimeout(pubCarregar,600)});ch.subscribe()}catch(e){}}

/* ---- comprimir foto no celular ---- */
function pubComprime(file,maxL,maxS){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,maxL/Math.max(w,h),maxS?maxS/Math.min(w,h):1);w=Math.round(w*k);h=Math.round(h*k);
  const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error("foto")),"image/jpeg",.82)}catch(e){no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("foto"))};im.src=u})}
function pubSobe(...a){
  /* 068 */ const pubSobe$0=async function(blob){const p=`${S.uid}/${(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2))}.jpg`;
  const r=await SB.storage.from("fotos").upload(p,blob,{contentType:"image/jpeg",upsert:false});if(r.error)throw r.error;return p};
  /* 093 */ const pubSobe$1=async function(){const j=PQ.atual;const r=await pubSobe$0.apply(this,arguments);if(j&&PQ.atual===j)j.feito+=1;return r};
  return pubSobe$1.apply(this,a)}
function pubSnap(pid){const s=pid&&snapById(pid);return s?{id:pid,titulo:s.titulo||"",secao:s.secao||"",tag:s.tag||""}:null}

/* ---- criar ---- */
var CR=null;
function criarDesenha(){const el=$("#layer .cria");if(!el||!CR)return;const st=CR.tipo==="story",pode=CR.fotos.length||CR.texto.trim()||CR.pid;
  const nt=CR.pid&&pautaById(CR.pid),ntHTML=nt?`<div class="cr-nt"><small style="color:${secCor(secOf(nt))}">${esc(secNome(secOf(nt)))}</small><b>${esc(versao(nt,lente()).titulo)}</b><button type="button" data-crsemnt aria-label="Tirar a notícia">✕</button></div>`:"";
  const abas=`<div class="cr-abas" role="tablist"><button type="button" role="tab" data-crtipo="post" aria-selected="${!st}">Post</button><button type="button" role="tab" data-crtipo="story" aria-selected="${st}">Giro</button></div>`;
  const topo=`<div class="cr-top"><button type="button" class="cr-x" data-close aria-label="Cancelar">${ICON.close}</button>${abas}<button type="button" class="cr-pub" data-crpub ${pode&&!CR.env?"":"disabled"}>${CR.env?"Publicando…":st?"Seu giro":"Publicar"}</button></div>`;
  const inp=`<input type="file" id="cr-file" accept="image/*" ${st?"":"multiple"} hidden>`;
  if(st){const f=CR.fotos[0];
    el.innerHTML=`${topo}<div class="cr-st"><div class="cr-tela${f?" com-foto":""}" style="${f?"":"background:"+pubFundo(CR.fundo)}">${f?`<img class="cr-ft" alt="">`:""}<div class="cr-meio"><textarea id="cr-txt" class="cr-stx${CR.caixa?" caixa":""}" maxlength="300" rows="1" placeholder="${f?"Escreva algo…":"Toque para escrever"}" aria-label="Texto do giro">${esc(CR.texto)}</textarea>${ntHTML}</div></div>
      <div class="cr-ferr"><button type="button" data-crfoto>${f?"Trocar foto":"Foto"}</button>${f?`<button type="button" data-crsemfoto>Sem foto</button>`:`<span class="cr-cores">${PUB_FUNDOS.map((x,i)=>`<button type="button" data-crfundo="${i}" aria-label="Fundo ${i+1}" aria-pressed="${i===CR.fundo}" style="background:${pubFundo(i)}"></button>`).join("")}</span>`}<button type="button" data-crcaixa aria-pressed="${CR.caixa}">Aa</button><button type="button" data-crnt>${CR.pid?"Trocar notícia":"Notícia"}</button></div></div>${inp}`;
    if(f){const im=el.querySelector(".cr-ft");im.src=f.prev}}
  else{el.innerHTML=`${topo}<div class="cr-post"><div class="cr-midia">${CR.fotos.length?`<div class="cr-fotos">${CR.fotos.map((f,i)=>`<div class="cr-fi"><img alt="" data-i="${i}"><button type="button" data-crtira="${i}" aria-label="Tirar foto">✕</button></div>`).join("")}${CR.fotos.length<10?`<button type="button" class="cr-mais" data-crfoto aria-label="Mais fotos">+</button>`:""}</div><small class="cr-n">${CR.fotos.length}/10 fotos</small>`
      :`<div class="cr-vz"><button type="button" class="cr-big" data-crfoto><svg class="ico" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>Fotos</button><button type="button" class="cr-big" data-crnt><svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>Notícia do Prumo</button></div>`}${ntHTML}</div>
      <div class="cr-leg">${avatar(S.uid)}<textarea id="cr-txt" maxlength="2200" rows="4" placeholder="Escreva uma legenda… (use @ para marcar amigos)" aria-label="Legenda">${esc(CR.texto)}</textarea></div>
      ${CR.fotos.length||!CR.pid?`<div class="cr-ferr">${CR.fotos.length?`<button type="button" data-crfoto>Adicionar fotos</button>`:""}<button type="button" data-crnt>${CR.pid?"Trocar notícia":"Anexar notícia"}</button></div>`:""}<p class="cr-quem">Seus amigos no Prumo vão ver.</p></div>${inp}`;
    el.querySelectorAll(".cr-fi img").forEach(im=>{im.src=CR.fotos[+im.dataset.i].prev})}
  const t=$("#cr-txt");const auto=()=>{if(!st)return;t.style.height="auto";t.style.height=Math.min(t.scrollHeight,360)+"px"};auto();t.addEventListener("input",()=>{auto();CR.texto=t.value;const b=$("#layer [data-crpub]");if(b)b.disabled=!(CR.fotos.length||CR.texto.trim()||CR.pid)||CR.env;if(typeof menSugere==="function")menSugere(t)});
  $("#cr-file").addEventListener("change",async e=>{const fs=[...e.target.files].slice(0,st?1:10-CR.fotos.length);e.target.value="";if(!fs.length)return;
    for(const f of fs){if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|heic|webp)$/i.test(f.name))continue;try{const b=await pubComprime(f,st?1920:1440,st?1080:0);const it={blob:b,prev:URL.createObjectURL(b)};if(st){if(CR.fotos.length)CR.fotos[0]=it;else CR.fotos.push(it)}else CR.fotos.push(it)}catch(err){toast("Não deu para abrir essa foto.")}}criarDesenha()})}
function criarNoticia(){const ps=ordenadas(visiveis()).slice(0,60);
  sheet("Anexar notícia",`<input class="field" id="crq" type="search" autocomplete="off" placeholder="Buscar notícia" aria-label="Buscar notícia" style="margin-bottom:10px"><ul class="cr-nl">${ps.map(p=>`<li><button type="button" data-crnts="${esc(p.id)}"><small style="color:${secCor(secOf(p))}">${esc(secNome(secOf(p)))}</small><b>${esc(versao(p,lente()).titulo)}</b></button></li>`).join("")}</ul>`);
  $("#crq")?.addEventListener("input",e=>{const n=norm(e.target.value).trim();document.querySelectorAll(".cr-nl li").forEach(li=>li.hidden=!!n&&!norm(li.textContent).includes(n))})}
async function criarPublicar(){if(!CR||CR.env)return;const st=CR.tipo==="story";if(!(CR.fotos.length||CR.texto.trim()||CR.pid))return;CR.env=true;criarDesenha();
  const fotos=[];try{for(const f of (st?CR.fotos.slice(0,1):CR.fotos))fotos.push(await pubSobe(f.blob));const at=Date.now();
    const row={autor:S.uid,tipo:CR.tipo,at,texto:CR.texto.trim().slice(0,st?300:2200),fotos,pid:CR.pid||null,snap:pubSnap(CR.pid),estilo:st?{fundo:CR.fundo,caixa:!!CR.caixa}:null};if(st)row.expira=at+86400000;
    const r=await SB.from("publicacoes").insert(row).select("id");if(r.error){try{await SB.storage.from("fotos").remove(fotos)}catch(e){}throw r.error}
    const id=r.data&&r.data[0]&&r.data[0].id;PUB.itens.unshift({...row,id});fotos.forEach((p,i)=>{PUB.urls[p]={u:CR.fotos[i].prev,exp:Date.now()+3600e3}});
    const txt=row.texto,tipo=CR.tipo;CR.fotos.forEach(f=>{});CR=null;closeLayer();toast(tipo==="story"?"Story publicado. Some em 24 horas.":"Post publicado");vibrar(10);
    if(id&&txt)pubAvisarMencoes(id,txt,tipo);pubRedesenha();setTimeout(pubCarregar,1500)}
  catch(e){if(fotos.length&&!PUB.itens.some(x=>x.fotos&&x.fotos.includes(fotos[0])))try{await SB.storage.from("fotos").remove(fotos)}catch(_){}if(CR){CR.env=false;criarDesenha()}toast(/permission|42501|row-level/i.test(String(e&&(e.message||e.code)))?"Sem permissão para publicar agora.":"Não deu para publicar. Tente de novo.")}}
async function pubAvisarMencoes(id,t,tipo){if(typeof mencionados!=="function")return;const us=mencionados(t);if(!us.length)return;const snap={titulo:(tipo==="story"?"Story":"Post")+" de "+nomeDe(S.uid)+": "+String(t).slice(0,90),upub:id};
  const res=await Promise.all(us.map(u=>dmEnviar(u,{texto:String(t).slice(0,1000),pid:"u:"+id,snap,tipo:"mencao"},true)));const ok=us.filter((u,i)=>res[i]);if(ok.length)setTimeout(()=>toast(`${ok.map(nomeDe).join(" e ")} ${ok.length>1?"foram avisados":"foi avisado(a)"} por mensagem`),900)}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;let b;
  if(t.closest("[data-criar]")){e.stopPropagation();criarMenu();return}
  if(b=t.closest("[data-criarde]")){e.stopPropagation();const tp=b.dataset.criarde;closeLayer();setTimeout(()=>criarAbrir(tp),40);return}
  if(!$("#layer .cria")&&!t.closest("[data-crnts]"))return;
  if(b=t.closest("[data-crtipo]")){e.stopPropagation();if(CR&&!CR.env){CR.tipo=b.dataset.crtipo;if(CR.tipo==="story"&&CR.fotos.length>1)toast("O giro usa só a primeira foto; as outras voltam se você voltar para Post.");criarDesenha()}return}
  if(t.closest("[data-crfoto]")){e.stopPropagation();$("#cr-file")?.click();return}
  if(t.closest("[data-crsemfoto]")){e.stopPropagation();CR.fotos.shift();criarDesenha();return}
  if(b=t.closest("[data-crtira]")){e.stopPropagation();CR.fotos.splice(+b.dataset.crtira,1);criarDesenha();return}
  if(b=t.closest("[data-crfundo]")){e.stopPropagation();CR.fundo=+b.dataset.crfundo;criarDesenha();return}
  if(t.closest("[data-crcaixa]")){e.stopPropagation();CR.caixa=!CR.caixa;criarDesenha();return}
  if(t.closest("[data-crnt]")){e.stopPropagation();criarNoticia();return}
  if(t.closest("[data-crsemnt]")){e.stopPropagation();CR.pid=null;criarDesenha();return}
  if(b=t.closest("[data-crnts]")){e.stopPropagation();if(CR){CR.pid=b.dataset.crnts;closeLayer();setTimeout(criarDesenha,30)}return}
  if(t.closest("[data-crpub]")){e.stopPropagation();criarPublicar();return}},true);
function criarMenu(...a){
  /* 152 */ const criarMenu$1=function(){if(precisaConta())return;cp152Abre()};
  return criarMenu$1.apply(this,a)}
/* fechar o criador com algo escrito: pergunta antes */
function confirmaDescartar(){const b=$("#layer .cr-x");if(b&&!b.classList.contains("conf")){b.classList.add("conf");b.innerHTML="Descartar?";setTimeout(()=>{if(b.isConnected){b.classList.remove("conf");b.innerHTML=ICON.close}},2500);return false}closeLayer._ok=true;return true}
/* botão + no topo do Feed */
(function(){const f=document.querySelector(".top-in .brand");if(f&&!document.getElementById("b-criar")){f.insertAdjacentHTML("beforebegin",`<button type="button" class="icbtn" id="b-criar" data-criar aria-label="Criar post ou giro" hidden><svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5.5"/><path d="M12 7.8v8.4M7.8 12h8.4"/></svg></button>`)}
  setInterval(()=>{const b=document.getElementById("b-criar");if(b)b.hidden=!(S.uid&&S.membro&&PUB.on!==false)},1000)})();

/* ---- posts no Feed ---- */
function dmMarcaPub(t){return typeof dmMarca==="function"?dmMarca(t||""):esc(t||"")}

/* menu e enviar dos posts */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;let b;
  if(b=t.closest("[data-umenu]")){e.stopPropagation();const x=pubDe(b.dataset.umenu);if(!x)return;
    sheet(x.autor===S.uid?"Seu post":"Post de "+nomeDe(x.autor),`<div class="opt">${x.tipo==="post"&&x.publico!=="proximos"?`<button type="button" data-upstory="${esc(x.id)}">Compartilhar no seu giro<span>${x.autor===S.uid?"seus amigos tocam e abrem o post":"só quem é amigo de "+esc(String(nomeDe(x.autor)).split(" ")[0])+" consegue abrir o post"}</span></button>`:""}${x.autor===S.uid?`${V5.on&&x.tipo==="post"?`<button type="button" data-ueditar="${esc(x.id)}">Editar legenda</button><button type="button" data-ufixar="${esc(x.id)}">${x.fixado?"Desafixar do perfil":"Fixar no perfil"}<span>até 3 aparecem primeiro na sua grade</span></button>`:""}${x.tipo==="post"&&!(x.fotos&&x.fotos.length)&&!x.pid&&typeof ip27De==="function"&&ip27De(x,true)?`<button type="button" data-uilu="${esc(x.id)}">${x.estilo&&x.estilo.semIlu?"Pôr a foto ilustrativa no fundo":"Tirar a foto do fundo"}<span>${x.estilo&&x.estilo.semIlu?"uma foto do assunto atrás do seu texto":"o post volta a ter só a cor"}</span></button>`:""}<button type="button" data-uapagar="${esc(x.id)}" class="perigo">Apagar post<span>some para todos</span></button>`:`<button type="button" data-conversa="${esc(x.autor)}">Mandar mensagem para ${esc(nomeDe(x.autor))}</button><button type="button" data-denp="${esc(x.autor)}">Denunciar<span>o Pedro recebe e analisa</span></button>`}${x.pid?`<button type="button" data-capmat="${esc(x.pid)}">Abrir a notícia anexada</button>`:""}</div>`);return}
  if(b=t.closest("[data-uapagar]")){e.stopPropagation();if(!b.classList.contains("conf")){b.classList.add("conf");b.firstChild.textContent="Toque de novo para apagar";return}const id=b.dataset.uapagar;closeLayer();pubApagar(id);return}
  if(b=t.closest("[data-usend]")){e.stopPropagation();const x=pubDe(b.dataset.usend);if(!x)return;pubEnviar(x);return}
  if(b=t.closest("[data-open]")){const v=b.dataset.open||"";if(v.indexOf("u:")===0){e.stopPropagation();pubIrPara(v.slice(2))}}},true);
function pubEnviar(...a){
  /* 068 */ const pubEnviar$0=function(x){if(precisaConta())return;if(x.publico==="proximos"&&x.autor!==S.uid){toast(`Este post é só para os Melhores amigos de ${String(nomeDe(x.autor)).split(" ")[0]}: não dá para enviar.`);return}
  let am=amigosL().filter(u=>u!==x.autor);if(!am.length&&S.amigos.has(x.autor))am=[x.autor];if(x.publico==="proximos"&&typeof MA!=="undefined"&&MA.set)am=am.filter(u=>MA.set.has(u));if(!am.length){toast(x.publico==="proximos"?"Só dá para mandar este post para os seus Melhores amigos.":"Adicione amigos no Perfil para mandar.");return}const snap={titulo:"Post de "+nomeDe(x.autor),upub:x.id};
  sheet("Enviar",`<div class="pick dm-pick" id="pick">${am.map(u=>`<button type="button" data-pick="${esc(u)}" aria-pressed="false">${avatar(u)}<span>${esc(nomeDe(u))}</span><i class="dm-ck" aria-hidden="true"></i></button>`).join("")}</div><p class="hint">${x.autor===S.uid?"Seus amigos conseguem abrir o post.":am.length===1&&am[0]===x.autor?`${esc(nomeDe(x.autor))} recebe o próprio post na conversa de vocês.`:`Só quem também é amigo de ${esc(nomeDe(x.autor))} consegue abrir o post.`}</p>`,`<form id="sform"><input class="field" id="stext" maxlength="600" autocomplete="off" placeholder="Mensagem (opcional)"><button class="send" id="sbtn" type="submit" disabled>Enviar</button></form>`);
  const sel=new Set();$("#pick").addEventListener("click",e=>{const b=e.target.closest("[data-pick]");if(!b)return;const u=b.dataset.pick;sel.has(u)?sel.delete(u):sel.add(u);b.setAttribute("aria-pressed",String(sel.has(u)));$("#sbtn").disabled=!sel.size;$("#sbtn").textContent=sel.size>1?"Enviar para "+sel.size:"Enviar"});
  $("#sform").addEventListener("submit",async e=>{e.preventDefault();if(!sel.size)return;const t=$("#stext").value.trim();$("#sbtn").disabled=true;const us=[...sel];const r=await Promise.all(us.map(u=>dmEnviar(u,{texto:t,pid:"u:"+x.id,snap},true)));closeLayer();const ok=us.filter((u,i)=>r[i]);toast(ok.length===us.length?`Enviado para ${ok.length>2?ok.length+" amigos":ok.map(nomeDe).join(" e ")}`:ok.length?`Enviado para ${ok.map(nomeDe).join(" e ")}; o resto não foi.`:"Não deu para enviar agora. Tente de novo.")})};
  /* 099 */ const pubEnviar$1=function(x){const r=pubEnviar$0.apply(this,arguments);try{vp99Partilha(x)}catch(e){}return r};
  /* 125 */ const pubEnviar$2=function(x){const r=pubEnviar$1.apply(this,arguments);try{if(x&&x.publico==="seguidores"){const h=document.querySelector("#layer .sheet .hint, #layer2 .sheet .hint");
  if(h&&document.querySelector("#pick"))h.textContent=x.autor===S.uid?"Seus amigos e quem segue você conseguem abrir o post.":`Só quem é amigo de ${qa125Prim(x.autor)} ou segue ${qa125Prim(x.autor)} consegue abrir o post.`}}catch(e){}return r};
  return pubEnviar$2.apply(this,a)}
function pubIrPara(...a){
  /* 068 */ const pubIrPara$0=function(id){const x=pubDe(id);if(!x){toast("Esta publicação não está disponível para você (ou já foi apagada).");return}
  if(x.tipo==="story"){igAbrirUser(x.autor,id);return}closeLayer();FILTRO="tudo";go("feed");renderPosts();setTimeout(()=>{const el=document.getElementById("p-u:"+id);if(el)el.scrollIntoView({block:"start",behavior:"smooth"})},120)};
  /* 073 */ const pubIrPara$1=function(id){const x=pubDe(id);if(!x||x.tipo==="story"||VIEW==="feed")return pubIrPara$0.apply(this,arguments);
  closeLayer();if(FILTRO!=="tudo"){if(FST>0){voltarH(FST);FST=0}FILTRO="tudo";ssSet("radar-filtro",FILTRO)}const origem={view:VIEW,thread:THREAD,y:scrollY,at:Date.now()};go("feed",true);if(pushH())JUMPS.push(origem);renderPosts();
  setTimeout(()=>{const el=document.getElementById("p-u:"+id);if(el)el.scrollIntoView({block:"start",behavior:"smooth"})},120)};
  /* 081 */ const pubIrPara$2=function(id){const r=pubIrPara$1.apply(this,arguments);setTimeout(()=>{{const el=document.getElementById("p-u:"+id);if(el){const r=el.getBoundingClientRect();if(r.top<-40||r.top>innerHeight*.6){if(typeof irPara==="function")irPara(el);else el.scrollIntoView({block:"start"})}return}}const x=pubDe(id);if(!x||x.tipo==="story")return;if(typeof garantirPost==="function"&&garantirPost("u:"+id)){const el=document.getElementById("p-u:"+id);if(el){if(typeof irPara==="function")irPara(el);else el.scrollIntoView({block:"start"})}}else toast("Essa publicação é antiga e já não aparece no Feed.")},260);return r};
  /* 126 */ const pubIrPara$3=function(id){const r=pubIrPara$2.apply(this,arguments);qb126MarcaPub(id);return r};
  return pubIrPara$3.apply(this,a)}

/* ---- stories dos amigos ---- */
function pubStoriesDe(...a){
  /* 068 */ const pubStoriesDe$0=function(u){const now=Date.now();return pubVisiveis().filter(x=>x.tipo==="story"&&x.autor===u&&(x.expira||0)>now).sort((a,b)=>a.at-b.at)};
  /* 084 */ const pubStoriesDe$1=function(u){if(String(u).charAt(0)==="~")return (ST&&ST._lista)||[];return pubStoriesDe$0.apply(this,arguments)};
  return pubStoriesDe$1.apply(this,a)}
function pubAutoresStory(){const now=Date.now(),m={};pubVisiveis().forEach(x=>{if(x.tipo==="story"&&(x.expira||0)>now&&x.autor!==S.uid)(m[x.autor]=m[x.autor]||[]).push(x)});
  return Object.keys(m).map(u=>({u,ult:Math.max(...m[u].map(x=>x.at)),novo:m[u].some(x=>!PUB_VISTOS.has(x.id))})).sort((a,b)=>(b.novo-a.novo)||(b.ult-a.ult))}

function igAbrirUser(...a){
  /* 068 */ const igAbrirUser$0=async function(u,id){await pubAssinar();const fr=pubStoriesDe(u);if(!fr.length){if(u===S.uid)criarAbrir("story");return}if($("#layer").innerHTML&&!$("#layer .story"))closeLayer();uso("story_amigo");
  let i=id?fr.findIndex(x=>x.id===id):fr.findIndex(x=>!PUB_VISTOS.has(x.id));ST={sec:"_u:"+u,ids:fr.map(x=>"us:"+x.id),itens:fr,i:Math.max(0,i),ordem:secsStory().map(s=>s.id)};drawStory()};
  /* 104 */ const igAbrirUser$1=async function(){const p=RET104P&&Date.now()-RET104P.t<2500?RET104P:null;RET104P=null;if(ST)ST._ret104=null;
  const r=await igAbrirUser$0.apply(this,arguments);if(p&&ST&&$("#layer .story"))ST._ret104=p.abre;return r};
  /* 108 */ const igAbrirUser$2=function(u){try{if(u&&u!==S.uid&&String(u).charAt(0)!=="~"&&typeof PUB!=="undefined"&&PUB.on&&!pubStoriesDe(u).length){pubRedesenha();toast("Esse giro não está mais disponível.");return Promise.resolve()}}catch(e){}return igAbrirUser$1.apply(this,arguments)};
  return igAbrirUser$2.apply(this,a)}
window.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;if(t.closest("#secs [data-criarde]")){e.stopPropagation();criarAbrir("story");return}
  const b=t.closest("#secs [data-meustory],#secs [data-ustory]");if(!b)return;e.stopPropagation();const u=b.matches("[data-meustory]")?S.uid:b.dataset.ustory;
  if(u===S.uid&&!pubStoriesDe(u).length){criarAbrir("story");return}(window.comTransicao||((o,f)=>f()))(b.querySelector(".ig-r")||b,()=>igAbrirUser(u),".story-in")},true);
function igDrawUser(...a){
  /* 068 */ const igDrawUser$0=function(){const x=ST.itens[ST.i];if(!x)return closeLayer();const u=x.autor,eu=u===S.uid,vazioS=!$("#layer").innerHTML,f=x.fotos[0]&&pubUrl(x.fotos[0]),es=x.estilo||{},nt=x.pid&&pautaById(x.pid);
  if(!IG_PREVIA&&!PUB_VISTOS.has(x.id)){PUB_VISTOS.add(x.id);try{localStorage.setItem("prumo-pub-vistos",JSON.stringify([...PUB_VISTOS].slice(-400)))}catch(e){}if(!eu)SB.from("pub_vistos").insert({pub:x.id,uid:S.uid}).then(()=>{},()=>{})}
  ST.palavras=Math.max(10,String(x.texto||"").split(/\s+/).length+(f?8:4)+(x.pid?8:0));
  const ntHTML=x.pid?`<button type="button" class="us-nt" data-stmat="${esc(x.pid)}"><small style="color:${secCor(nt?secOf(nt):"politica")}">${esc(nt?secNome(secOf(nt)):(x.snap&&x.snap.secao?secNome(x.snap.secao):"Notícia"))}</small><b>${esc(nt?versao(nt,lente()).titulo:(x.snap&&x.snap.titulo)||"Notícia")}</b><span>Ler a matéria ›</span></button>`:"";
  $("#layer").innerHTML=`<div class="story sg sg-user${f?" com-foto":""}" data-sec="_u" role="dialog" aria-modal="true" aria-label="Giro de ${esc(nomeDe(u))}"><div class="story-in">
    <div class="sg-bg" style="${f?"":"background:"+pubFundo(es.fundo)}">${f?`<img src="${pubSrc(f)}" alt="" decoding="async">`:""}</div>
    ${f?`<div class="sg-sh us-sh"></div>`:""}
    <div class="bars">${ST.itens.map((_,k)=>`<i class="${k<ST.i||(k===ST.i&&!PREF.storyAuto)?"on":""}">${k===ST.i&&PREF.storyAuto?"<b></b>":""}</i>`).join("")}</div>
    <div class="s-h"><span class="sg-av us-av">${avatar(u)}</span><span class="sg-who"><b>${esc(eu?"Seu giro":nomeDe(u))}</b><span>${esc(dmCurto(x.at))}</span></span><span class="s-hb"><button type="button" data-sauto aria-pressed="${!!PREF.storyAuto}" aria-label="${PREF.storyAuto?"Parar de passar sozinho":"Passar sozinho"}">${PREF.storyAuto?'<svg viewBox="0 0 24 24"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>'}</button><button type="button" data-close aria-label="Fechar">${ICON.close}</button></span></div>
    <button type="button" class="tap l" data-sgo="-1" aria-label="Anterior"></button><button type="button" class="tap r" data-sgo="1" aria-label="Próximo"></button>
    <div class="us-body">${x.texto?`<p class="us-tx${es.caixa?" caixa":""}">${dmMarcaPub(x.texto)}</p>`:""}${ntHTML}</div>
    <div class="s-f sg-f us-f">${eu?`<button type="button" class="us-vis" data-usvistos="${esc(x.id)}"><svg class="ico" viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Visto por…</span></button><span class="sp"></span><button type="button" class="sg-ler" data-criarde="story">+ Novo</button><button type="button" class="sg-a" data-usapagar="${esc(x.id)}" aria-label="Apagar este giro"><svg class="ico" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg></button>`
      :`<form class="sg-rp us-rp" autocomplete="off"><input type="text" maxlength="600" enterkeyhint="send" placeholder="Responder a ${esc(String(nomeDe(u)).split(" ")[0])}…" aria-label="Responder ao giro"><button type="submit" class="sg-rp-b">Enviar</button></form><button type="button" class="sg-a" data-uscurtir="${esc(x.id)}" aria-label="Curtir o giro">${ICON.like}</button>`}</div>
  </div></div>`;
  igWire($("#layer .story"));if(vazioS&&pushH())HST++;storyAuto(null);igEntra();
  if(eu)pubContaVistos(x.id);igPreCarrega()};
  /* 070 */ const igDrawUser$1=function(){const r=igDrawUser$0.apply(this,arguments);try{const x=ST.itens[ST.i];const b=$("#layer [data-uscurtir]");if(b&&x&&usCurtiu(x.id))b.classList.add("on")}catch(e){}return r};
  /* 071 */ const igDrawUser$2=function(){const r=igDrawUser$1.apply(this,arguments);try{const x=ST.itens[ST.i];if(!x||!x.estilo||x.estilo.v!==2)return r;const st=$("#layer .story.sg-user"),si=st&&st.querySelector(".story-in");if(!si)return r;
    st.classList.add("us2");const u=x.fotos[0]&&pubUrl(x.fotos[0]);si.querySelector(".us-body")?.remove();si.querySelector(".us-sh")?.remove();
    const bg=si.querySelector(".sg-bg");bg.removeAttribute("style");bg.innerHTML=u?`<img class="us2-blur" src="${pubSrc(u)}" alt="">`:"";
    const rr=si.getBoundingClientRect(),w=Math.min(rr.width,rr.height*9/16),h=w*16/9;
    bg.insertAdjacentHTML("afterend",`<div class="us2-box" style="width:${w}px;height:${h}px">${u?`<img class="us2-img" src="${pubSrc(u)}" alt="${esc(x.texto||"Giro")}">`:""}</div><div class="us2-box us2-ov" style="width:${w}px;height:${h}px;--bw:${w}px"><div class="us2-its">${usItensHTML(x)}</div></div>`)}catch(e){}return r};
  /* 074 */ const igDrawUser$3=function(){const r=igDrawUser$2.apply(this,arguments);try{const x=ST.itens[ST.i];if(x&&x.publico==="proximos"){const w=$("#layer .story .sg-who span");if(w&&!w.querySelector(".us-ma"))w.insertAdjacentHTML("beforeend",` <i class="us-ma">★ Melhores amigos</i>`)}}catch(e){}return r};
  /* 077 */ const igDrawUser$4=function(){const r=igDrawUser$3.apply(this,arguments);try{const x=ST.itens[ST.i];const es=x&&x.estilo;if(!es||!es.video)return r;const box=$("#layer .us2-box:not(.us2-ov)"),si=$("#layer .story-in");if(!box||!si)return r;
    const vu=pubUrl(es.video);box.innerHTML=`<video class="us2-vid" playsinline autoplay preload="auto" poster="${pubSrc(pubUrl(x.fotos[0]))}" src="${vidSrc(vu)}"></video>${es.ov&&x.fotos[1]?`<img class="us2-ovi" src="${pubSrc(pubUrl(x.fotos[1]))}" alt="">`:""}`;
    const v=box.querySelector("video");v.muted=US_MUDO||!!es.mudo;if(es.ini)v.currentTime=es.ini;if(es.fim)v.addEventListener("timeupdate",()=>{if(v.currentTime>=es.fim)v.pause()});
    v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});const sb=$("#layer [data-usom]");if(sb)sb.textContent="🔇"});
    if(!es.mudo)si.insertAdjacentHTML("beforeend",`<button type="button" class="us-som" data-usom aria-label="Som">${v.muted?"🔇":"🔊"}</button>`);
    ST.palavras=Math.round((es.dur||8)*3.4)}catch(e){}return r};
  /* 079 */ const igDrawUser$5=function(){try{const x=ST.itens&&ST.itens[ST.i];if(x)pubLimpa(x)}catch(e){}return igDrawUser$4.apply(this,arguments)};
  /* 084 */ const igDrawUser$6=function(){const r=igDrawUser$5.apply(this,arguments);try{if(ST&&String(ST.sec||"").indexOf("_u:~")===0){const w=$("#layer .story .sg-who b");if(w&&ST._nome)w.textContent=ST._nome;const t=$("#layer .story .sg-who span");const x=ST.itens[ST.i];if(t&&x)t.textContent=new Date(x.at).toLocaleDateString("pt-BR",{day:"numeric",month:"short"})}
  const x=ST.itens&&ST.itens[ST.i];if(x&&x.autor===S.uid&&V5.on){const f=$("#layer .story .us-f");if(f&&!f.querySelector("[data-usdest]"))f.querySelector(".sp")?.insertAdjacentHTML("afterend",`<button type="button" class="sg-ler" data-usdest="${esc(x.id)}">♥ Destacar</button>`)}}catch(e){}return r};
  /* 098 */ const igDrawUser$7=function(){
  try{if(ST&&!ST._uord&&String(ST.sec||"").indexOf("_u:")===0&&String(ST.sec).indexOf("_u:~")!==0)storyOrdem()}catch(e){}
  const r=igDrawUser$6.apply(this,arguments);
  try{vs98Rodape()}catch(e){}try{vs98Gestos()}catch(e){}try{vs98Selo();requestAnimationFrame(vs98Selo);setTimeout(vs98Selo,250)}catch(e){}
  return r};
  return igDrawUser$7.apply(this,a)}
function pubContaVistos(...a){
  /* 098 */ const pubContaVistos$1=async function(id){try{const r=await SB.from("pub_vistos").select("uid,at").eq("pub",id);if(r.error)return;
  VS98_VIS[id]=(r.data||[]).filter(v=>v.uid!==S.uid).sort((a,b)=>+b.at-+a.at);const b=$(`#layer [data-usvistos="${CSS.escape(id)}"]`);if(!b)return;
  const n=b.querySelector(".vs98-n"),av=b.querySelector(".vs98-avs");if(n)n.textContent=vs98TxtVis(VS98_VIS[id].length);else{const s=b.querySelector("span");if(s)s.textContent=vs98TxtVis(VS98_VIS[id].length)}if(av)av.innerHTML=vs98Avs(VS98_VIS[id])}catch(e){}};
  return pubContaVistos$1.apply(this,a)}

document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;let b;
  if(b=t.closest("#layer [data-usvistos]")){e.stopPropagation();igPausa();const r=await SB.from("pub_vistos").select("uid,at").eq("pub",b.dataset.usvistos);const vs=(r.data||[]).filter(v=>v.uid!==S.uid).sort((a,c)=>c.at-a.at);
    sheet(vs.length?`Visto por ${vs.length}`:"Visto por",vs.length?`<ul class="amgl">${vs.map(v=>`<li><button type="button" class="amg-r" data-conversa="${esc(v.uid)}">${avatar(v.uid)}<span class="amg-n"><b>${esc(nomeDe(v.uid))}</b><span>${esc(dmCurto(+v.at))}</span></span></button></li>`).join("")}</ul>`:`<div class="empty" style="padding:14px 0"><b>Ninguém viu ainda</b></div>`);return}
  if(b=t.closest("#layer [data-usapagar]")){e.stopPropagation();if(!b.classList.contains("conf")){b.classList.add("conf");igPausa();toast("Toque de novo na lixeira para apagar");setTimeout(()=>b.classList.remove("conf"),3000);return}const id=b.dataset.usapagar;const ok=await pubApagar(id,true);if(ok){toast("Giro apagado");const fr=pubStoriesDe(S.uid);if(!fr.length)igFechar();else{ST.itens=fr;ST.ids=fr.map(x=>"us:"+x.id);ST.i=Math.min(ST.i,fr.length-1);drawStory()}}return}
  if(b=t.closest("#layer [data-uscurtir]")){e.stopPropagation();const x=pubDe(b.dataset.uscurtir);if(!x||b.classList.contains("on"))return;b.classList.add("on","anel");vibrar(8);
    dmEnviar(x.autor,{texto:"❤️",tipo:"curtiu_story",snap:{story:{id:x.id,t:String(x.texto||"").slice(0,80),foto:!!x.fotos.length}}},true).then(ok=>{if(ok)toast("Curtida enviada para "+nomeDe(x.autor))});return}},true);
document.addEventListener("submit",async e=>{const fm=e.target.closest&&e.target.closest("#layer .us-rp");if(!fm)return;e.preventDefault();e.stopImmediatePropagation();const i=fm.querySelector("input"),t=i.value.trim();const x=ST&&ST.itens&&ST.itens[ST.i];if(!t||!x)return;
  if(precisaConta())return;i.value="";fm.classList.remove("tem");i.blur();const ok=await dmEnviar(x.autor,{texto:t,tipo:"resp_story",snap:{story:{id:x.id,t:String(x.texto||"").slice(0,80),foto:!!x.fotos.length}}},true);toast(ok?"Resposta enviada para "+nomeDe(x.autor):"Não deu para enviar. Tente de novo.")},true);

