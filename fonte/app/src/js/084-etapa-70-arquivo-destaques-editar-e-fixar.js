/* ---------- Etapa 70: arquivo, destaques, editar e fixar ---------- */
var V5={on:null},DEST={},ARQ=null;
function v5Testa(...a){
  /* 088 */ const v5Testa$1=async function(){if(V5.on!==null||!SB||!S.uid)return V5.on;try{const r=await SB.from("destaques").select("id").limit(1);
  if(!r.error)V5.on=true;else if(/does not exist|PGRST205|PGRST106|42P01|Could not find the table|schema cache/i.test(String(r.error.message||"")+" "+String(r.error.code||"")))V5.on=false}catch(e){}return V5.on};
  return v5Testa$1.apply(this,a)}
async function pubAssinaLista(l){const now=Date.now(),fs=[],vs=[];l.forEach(x=>{(x.fotos||[]).forEach(p=>{const c=PUB.urls[p];if(!c||c.exp<now+600e3)fs.push(p)});const v=x.estilo&&x.estilo.video;if(v){const c=PUB.urls[v];if(!c||c.exp<now+600e3)vs.push(v)}});
  try{if(fs.length){const r=await SB.storage.from("fotos").createSignedUrls(fs,6*3600);(r.data||[]).forEach(d=>{if(d&&d.signedUrl)PUB.urls[d.path]={u:d.signedUrl,exp:now+6*3600e3}})}
    if(vs.length){const r=await SB.storage.from("videos").createSignedUrls(vs,6*3600);(r.data||[]).forEach(d=>{if(d&&d.signedUrl)PUB.urls[d.path]={u:d.signedUrl,exp:now+6*3600e3}})}}catch(e){}}
const pubNorm=x=>{x.fotos=Array.isArray(x.fotos)?x.fotos:[];try{pubLimpa(x)}catch(e){}return x};
/* destaques */
async function destCarregar(u){if(!(await v5Testa()))return [];try{const r=await SB.from("destaques").select("*").eq("dono",u).order("ordem",{ascending:true});if(r.error)return DEST[u]||[];
  const ds=(r.data||[]).filter(d=>Array.isArray(d.itens));const ids=[...new Set(ds.flatMap(d=>d.itens))];let st=[];
  if(ids.length){const q=await SB.from("publicacoes").select("*").in("id",ids);st=(q.data||[]).map(pubNorm)}const by={};st.forEach(x=>by[x.id]=x);
  ds.forEach(d=>{d.stories=d.itens.map(i=>by[i]).filter(Boolean)});DEST[u]=ds.filter(d=>d.stories.length||d.dono===S.uid);await pubAssinaLista(st);return DEST[u]}catch(e){return DEST[u]||[]}}
function destCapa(...a){
  /* 088 */ const destCapa$1=function(d){const x=(d.capa&&d.stories.find(s=>s.id===d.capa))||d.stories[0];const f=x&&x.fotos[0]&&pubUrl(x.fotos[0]);return f?`<img src="${pubSrc(f)}" alt="">`:`<span style="background:${pubFundo(x&&x.estilo&&x.estilo.fundo)}"></span>`};
  return destCapa$1.apply(this,a)}
/* lista especial no visualizador de stories ("_u:~…") */

function stLista(...a){
  /* 084 */ const stLista$0=function(lista,i,nome,chave){if(!lista.length)return;if($("#layer").innerHTML)closeLayer();ST={sec:"_u:~"+chave,ids:lista.map(x=>"us:"+x.id),itens:lista,i:Math.max(0,i||0),ordem:[],_lista:lista,_nome:nome,_chave:chave};drawStory()};
  /* 104 */ const stLista$1=function(lista,i,nome,chave){const doArq=chave==="a"&&!!$("#layer .pfv-arq");const r=stLista$0.apply(this,arguments);
  if(ST)ST._ret104=doArq&&ST.sec==="_u:~a"?()=>abrirArquivo():null;return r};
  return stLista$1.apply(this,a)}
function abrirDestaque(...a){
  /* 084 */ const abrirDestaque$0=async function(id,u){const d=(DEST[u]||[]).find(x=>x.id===id);if(!d||!d.stories.length){if(d&&u===S.uid)toast("Este destaque está vazio.");return}uso("destaque_perfil");stLista(d.stories,0,d.nome,"d"+id)};
  /* 108 */ const abrirDestaque$1=async function(id,u){const doPerfil=!!$("#layer .pfv:not(.pfv-arq):not(.pfv-at)")&&u!==S.uid;const r=await abrirDestaque$0.apply(this,arguments);
  try{if(doPerfil&&ST&&$("#layer .story")&&typeof abrirPerfil==="function")ST._ret104=()=>abrirPerfil(u)}catch(e){}return r};
  return abrirDestaque$1.apply(this,a)}
/* arquivo dos seus stories */
async function arqCarregar(){try{const r=await SB.from("publicacoes").select("*").eq("autor",S.uid).eq("tipo","story").order("at",{ascending:false}).limit(200);if(r.error)return ARQ||[];ARQ=(r.data||[]).map(pubNorm);await pubAssinaLista(ARQ);return ARQ}catch(e){return ARQ||[]}}
async function abrirArquivo(){if($("#layer").innerHTML)closeLayer();PFV={u:S.uid,modo:"arq"};$("#layer").innerHTML=`<div class="pfv pfv-arq" role="dialog" aria-modal="true" aria-label="Arquivo de giros"></div>`;if(pushH())HST++;arqDesenha();await arqCarregar();arqDesenha()}
function arqDesenha(...a){
  /* 084 */ const arqDesenha$0=function(){const el=$("#layer .pfv-arq");if(!el)return;const l=ARQ||[];let dia="";
  el.innerHTML=`<div class="pfv-h"><button type="button" class="icbtn" data-pfvolta aria-label="Voltar"><svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b>Arquivo de giros<small>só você vê</small></b><span class="sp"></span></div>
    <div class="pfv-sc">${ARQ===null?`<p class="hint" style="padding:20px">Carregando…</p>`:!l.length?`<div class="pf-vz"><b>Nenhum giro ainda</b><span>Seus giros ficam guardados aqui depois das 24 horas (por 30 dias, ou para sempre se estiverem num destaque).</span></div>`:`<div class="pf-grade arq-grade">${l.map((x,i)=>{const f=x.fotos[0]&&pubUrl(x.fotos[0]);const d=new Date(x.at);const lab=d.toLocaleDateString("pt-BR",{day:"numeric",month:"short"});const novo=lab!==dia;dia=lab;
      return `<button type="button" class="pf-t arq-t" data-arqi="${i}">${f?`<img src="${pubSrc(f)}" alt="" loading="lazy">`:`<span class="pf-tx" style="background:${pubFundo(x.estilo&&x.estilo.fundo)}">${esc(String(x.texto||"").slice(0,60))}</span>`}${novo?`<i class="arq-d"><b>${d.getDate()}</b>${esc(d.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""))}</i>`:""}${x.estilo&&x.estilo.video?`<i class="pf-ic">▶</i>`:""}${(x.expira||0)>Date.now()?`<i class="arq-ativo">no ar</i>`:""}</button>`}).join("")}</div>`}</div>`};
  /* 104 */ const arqDesenha$1=function(){const r=arqDesenha$0.apply(this,arguments);try{ar104Marca($("#layer .pfv-arq"),"[data-arqi]",b=>(ARQ||[])[+b.dataset.arqi])}catch(e){}return r};
  return arqDesenha$1.apply(this,a)}
/* editar a legenda, fixar */
function pubEditar(...a){
  /* 088 */ const pubEditar$1=async function(id,txt){const x=pubDe(id);if(!x||x.autor!==S.uid)return;const men=t=>typeof mencionados==="function"?mencionados(t||""):[];const antes=men(x.texto);
  let r;try{r=await SB.from("publicacoes").update({texto:txt}).eq("id",id).select("id")}catch(e){r={error:e}}
  if(!r||r.error||!Array.isArray(r.data)||!r.data.length){toast("Não deu para salvar agora.");return}
  x.texto=txt;x.editado=Date.now();toast((x.fotos||[]).length?"Legenda atualizada":"Texto atualizado");
  const el=document.getElementById("p-u:"+id);if(el){try{el.outerHTML=pubPostHTML(x);const n=document.getElementById("p-u:"+id);if(n){wireTracks(n);updateSocial("u:"+id)}}catch(e){}}
  let novos=men(txt).filter(u=>!antes.includes(u));try{const pv=typeof pubPodeVer==="function"?pubPodeVer(x):null;if(pv)novos=novos.filter(u=>pv.has(u))}catch(e){}if(novos.length){const snap={titulo:"Post de "+nomeDe(S.uid)+": "+String(txt).slice(0,90),upub:id};
    Promise.all(novos.map(u=>dmEnviar(u,{texto:String(txt).slice(0,1000),pid:"u:"+id,snap,tipo:"mencao"},true))).catch(()=>{})}};
  /* 102 */ const pubEditar$2=function(id,txt){const x=pubDe(id),cn=x&&cn102De(x);if(CN102_EDC===id&&cn&&cn.tit){CN102_EDC=null;txt=cn102Texto(cn,txt)}return pubEditar$1.call(this,id,txt)};
  /* 113 */ const pubEditar$3=async function(id,txt){const E=F113_ED,x=pubDe(id);F113_ED=null;if(!E||!E.ok||E.id!==id||!x)return pubEditar$2.apply(this,arguments);
    const parts=f113Limpa(E.parts),ant=f113Fio(x)||[];
    if(JSON.stringify(parts)!==JSON.stringify(ant)){const es={...x.estilo};if(parts.length)es.fio=parts;else delete es.fio;
      try{const r=await SB.from("publicacoes").update({estilo:es}).eq("id",id);if(r&&r.error)throw r.error}catch(e){toast("Não deu para salvar o fio agora.");return}
      if(parts.length)x.estilo.fio=parts;else delete x.estilo.fio;f113AvisaPartes(id,txt,parts.filter(t=>!ant.includes(t)))}
    return pubEditar$2.apply(this,arguments)};
  return pubEditar$3.apply(this,a)}
async function pubFixar(id){const x=pubDe(id);if(!x)return;const on=!x.fixado;if(on&&PUB.itens.filter(y=>y.autor===S.uid&&y.fixado).length>=3){toast("Você já tem 3 posts fixados. Desafixe um antes.");return}
  const r=await SB.from("publicacoes").update({fixado:on?Date.now():null}).eq("id",id);if(r&&r.error){toast("Não deu para fixar agora.");return}x.fixado=on?Date.now():null;toast(on?"Fixado no seu perfil":"Desafixado");if(VIEW==="me")renderMe()}
/* Conta: Arquivo */
/* folhas: destacar, novo destaque, editar destaque */
function destEscolher(storyId){const ds=DEST[S.uid]||[];sheet("Destacar",`<div class="opt">${ds.map(d=>`<button type="button" data-destpor="${esc(d.id)}" data-st="${esc(storyId)}">${esc(d.nome)}<span>${(d.itens||[]).includes(storyId)?"já está aqui · toque para tirar":d.itens.length+" "+(d.itens.length===1?"story":"stories")}</span></button>`).join("")}<button type="button" data-destnovo data-st="${esc(storyId)}">＋ Novo destaque</button></div>`)}
function destNovo(...a){
  /* 084 */ const destNovo$0=async function(pre){const l=await arqCarregar();if(!l.length){toast("Publique um giro primeiro.");return}const sel=new Set(pre?[pre]:[]);
  sheet("Novo destaque",`<input class="field" id="dest-nome" maxlength="30" placeholder="Nome do destaque" value="Destaque"><p class="hint">Escolha os giros:</p><div class="dest-pick">${l.map(x=>{const f=x.fotos[0]&&pubUrl(x.fotos[0]);return `<button type="button" class="dest-o" data-destsel="${esc(x.id)}" aria-pressed="${sel.has(x.id)}">${f?`<img src="${pubSrc(f)}" alt="">`:`<span style="background:${pubFundo(x.estilo&&x.estilo.fundo)}"></span>`}<i></i></button>`}).join("")}</div>`,`<button type="button" class="btn" data-destcriar>Criar destaque</button>`)};
  /* 104 */ const destNovo$1=async function(){const r=await destNovo$0.apply(this,arguments);try{ar104Marca(document.querySelector(".sheet .dest-pick")?.closest(".sheet"),"[data-destsel]",b=>(ARQ||[]).find(x=>String(x.id)===b.dataset.destsel))}catch(e){}return r};
  return destNovo$1.apply(this,a)}
async function destSalvar(d,mud){const r=await SB.from("destaques").update(mud).eq("id",d.id);if(r&&r.error){toast("Não deu para salvar o destaque.");return false}Object.assign(d,mud);await destCarregar(S.uid);if(VIEW==="me")renderMe();return true}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;let b;const pare=()=>{e.stopPropagation();e.preventDefault()};
  if(b=t.closest("[data-pfdest]")){pare();abrirDestaque(b.dataset.pfdest,b.dataset.dono);return}
  if(b=t.closest("[data-destnovo]")){pare();const st=b.dataset.st;if($("#layer2")?.innerHTML)closeLayer();setTimeout(()=>destNovo(st),60);return}
  if(b=t.closest("[data-destsel]")){pare();b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));return}
  if(t.closest("[data-destcriar]")){pare();const ids=[...document.querySelectorAll("[data-destsel][aria-pressed=true]")].map(x=>x.dataset.destsel);if(!ids.length){toast("Escolha pelo menos um giro.");return}const nome=($("#dest-nome")?.value||"").trim().slice(0,30)||"Destaque";
    const r=await SB.from("destaques").insert({dono:S.uid,nome,itens:ids,ordem:(DEST[S.uid]||[]).length}).select("id");if(r.error){toast("Não deu para criar o destaque.");return}closeLayer();await destCarregar(S.uid);toast("Destaque criado");if(VIEW==="me")renderMe();return}
  if(b=t.closest("[data-usdest]")){pare();igPausa();if(!DEST[S.uid])await destCarregar(S.uid);destEscolher(b.dataset.usdest);return}
  if(b=t.closest("[data-destpor]")){pare();const d=(DEST[S.uid]||[]).find(x=>x.id===b.dataset.destpor),st=b.dataset.st;if(!d)return;const it=d.itens.includes(st)?d.itens.filter(x=>x!==st):d.itens.concat(st);
    if(!it.length){toast("Um destaque precisa de pelo menos um giro. Para apagar, segure o destaque no perfil.");return}if(await destSalvar(d,{itens:it})){closeLayer();toast(d.itens.includes(st)?`Adicionado a "${d.nome}"`:`Tirado de "${d.nome}"`)}return}
  if(t.closest("[data-arquivo]")){pare();abrirArquivo();return}
  if(b=t.closest("[data-arqi]")){pare();const i=+b.dataset.arqi;stLista(ARQ||[],i,"Arquivo","a");return}
  if(b=t.closest("[data-ueditar]")){pare();const x=pubDe(b.dataset.ueditar);if(!x)return;closeLayer();setTimeout(()=>sheet("Editar legenda",`<textarea class="field" id="ed-leg" rows="5" maxlength="2200">${esc(x.texto||"")}</textarea>`,`<button type="button" class="btn" data-uedok="${esc(x.id)}">Salvar</button>`),60);return}
  if(b=t.closest("[data-uedok]")){pare();const v=($("#ed-leg")?.value||"").trim().slice(0,2200);closeLayer();pubEditar(b.dataset.uedok,v);return}
  if(b=t.closest("[data-ufixar]")){pare();closeLayer();pubFixar(b.dataset.ufixar);return}
  if(b=t.closest("[data-destedok]")){pare();const d=(DEST[S.uid]||[]).find(x=>x.id===b.dataset.destedok);const nome=($("#dest-nome")?.value||"").trim().slice(0,30);if(d&&nome&&await destSalvar(d,{nome}))closeLayer();return}
  if(b=t.closest("[data-destapagar]")){pare();if(!b.classList.contains("conf")){b.classList.add("conf");b.textContent="Toque de novo para apagar";return}const r=await SB.from("destaques").delete().eq("id",b.dataset.destapagar);closeLayer();if(r&&r.error){toast("Não deu para apagar.");return}await destCarregar(S.uid);toast("Destaque apagado");if(VIEW==="me")renderMe();return}},true);
/* segurar um destaque seu: renomear ou apagar */
(function(){let lp=0;document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-pfdest]");if(!b||b.dataset.dono!==S.uid)return;lp=setTimeout(()=>{lp=0;window.__destLP=Date.now();const d=(DEST[S.uid]||[]).find(x=>x.id===b.dataset.pfdest);if(!d)return;vibrar(10);
    sheet("Destaque",`<input class="field" id="dest-nome" maxlength="30" value="${esc(d.nome)}"><p class="hint">Para tirar ou pôr giros, abra o giro e toque em "♥ Destacar".</p>`,`<button type="button" class="btn" data-destedok="${esc(d.id)}">Salvar nome</button><button type="button" class="btn ghost perigo" data-destapagar="${esc(d.id)}">Apagar destaque</button>`)},550)},true);
  ["pointerup","pointercancel","pointerleave"].forEach(k=>document.addEventListener(k,()=>{if(lp){clearTimeout(lp);lp=0}},true));
  document.addEventListener("click",e=>{if(Date.now()-(window.__destLP||0)<700&&e.target.closest&&e.target.closest("[data-pfdest]")){e.stopPropagation();e.preventDefault()}},true)})();
/* voltar no arquivo fecha */
setTimeout(()=>{v5Testa()},4000);

