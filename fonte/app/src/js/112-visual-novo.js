/* ---------- 112: visual novo (teste), com um pouco de X e de YouTube ----------
   Tudo atrás de uma chave, DESLIGADA por padrão (VISUAL_PADRAO). Liga por aparelho:
   - abrir o site com ?visual=novo (ou ?visual=atual para voltar), ou
   - Perfil › Conta › "Visual novo (teste)" (aparece para quem já ligou alguma vez neste aparelho e para os administradores).
   Com a chave ligada: topo com cartões verticais (no lugar das bolinhas), o mesmo cartão de notícia e de post de hoje com o botão Repostar
   (e Repostar com comentário), perfil no estilo do X (faixa, avatar sobreposto, "no Prumo desde", abas Posts · Respostas · Mídia em lista)
   e os nomes "Giro" (stories) e "Coleções" (destaques). Desligada, nada disso é instalado (só a leitura dos reposts, ver abaixo).
   Cartão: com a chave ligada o padrão é a direção A (Jornal), escolhida pelo Pedro; ?cartao=atual volta ao cartão de hoje
   (fica guardado no aparelho) e B (Fio) e C (Cartão) seguem disponíveis por enquanto, ver a parte 5.
   Repost sem SQL novo: é um post comum com estilo.rp={k:"pauta"|"pub",id}. Quem lê só vê a publicação citada se ela estiver visível para si
   (a regra do banco decide) e for "amigos"; senão aparece "Publicação indisponível". Esta leitura (cartão citado, aviso na Atividade e a
   miniatura no perfil) funciona com a chave ligada ou não, para quem estiver no visual atual não ver um post vazio.
   Nos testes automáticos fica tudo como antes, a não ser com localStorage "prumo-teste-visual"="1". */
const VISUAL_PADRAO="novo";
const VN112_ATIVO=true; /* 13/11: só existe o visual novo */
const VISUAL_NOVO=true;

/* ===== 1. repost: leitura (vale para todos) ===== */
const VN112_IC={rp:'<svg class="ico" viewBox="0 0 24 24"><path d="M7 7h9.5a2.5 2.5 0 0 1 2.5 2.5V12"/><path d="M10 4L7 7l3 3"/><path d="M17 17H7.5A2.5 2.5 0 0 1 5 14.5V12"/><path d="M14 20l3-3-3-3"/></svg>'};
var VN112_Q=new Map(),VN112_BUSCA=new Set();
function vn112Rp(x){const r=x&&x.tipo==="post"&&x.estilo&&x.estilo.rp;if(!r||typeof r!=="object")return null;const k=r.k==="pauta"||r.k==="pub"?r.k:"",id=String(r.id||"");
  if(!k||!id||id.length>200||(k==="pub"&&!/^[0-9a-f-]{36}$/i.test(id)))return null;return {k,id}}
/* a publicação citada, só se quem lê pode vê-la (pubVisiveis ou o que o banco devolveu) e se ela for para "amigos" */
function vn112Pub(...a){
  /* 112 */ const vn112Pub$0=function(id){const x=pubVisiveis().find(y=>y.id===id)||VN112_Q.get(id);if(!x||x.tipo!=="post"||x.arquivado||x.publico==="proximos")return null;if(x.autor!==S.uid&&!S.amigos.has(x.autor))return null;return x};
  /* 125 */ const vn112Pub$1=function(id){const r=vn112Pub$0.apply(this,arguments);if(r)return r;try{const x=pubVisiveis().find(y=>y.id===id)||VN112_Q.get(id);
  if(x&&x.tipo==="post"&&!x.arquivado&&typeof cs123DeSeguido==="function"&&cs123DeSeguido(x))return x}catch(e){}return r};
  return vn112Pub$1.apply(this,a)}
function vn112Busca(...a){
  /* 112 */ const vn112Busca$0=async function(){const ids=[...VN112_BUSCA].filter(id=>!VN112_Q.has(id));if(!ids.length||typeof SB==="undefined"||!SB||!S.uid)return;
  try{const r=await SB.from("publicacoes").select("*").in("id",ids);(r.data||[]).forEach(x=>{x.fotos=Array.isArray(x.fotos)?x.fotos:[];try{pubLimpa(x)}catch(e){}VN112_Q.set(x.id,x)});
    ids.forEach(id=>{if(!VN112_Q.has(id))VN112_Q.set(id,null)});await pubAssinar()}catch(e){ids.forEach(id=>VN112_Q.set(id,null))}
  document.querySelectorAll(".vn-q[data-vnqesp]").forEach(q=>{const id=q.dataset.vnqesp;q.outerHTML=vn112Quote({k:"pub",id})})};
  /* 122 */ const vn112Busca$1=async function(){const r=await vn112Busca$0.apply(this,arguments);try{
    const ok=[...DC122_ESP].filter(id=>VN112_Q.has(id));ok.forEach(id=>DC122_ESP.delete(id));
    if(ok.some(id=>vn112Pub(id)))pubRedesenha();
    document.querySelectorAll(".upost.vn-rp-so").forEach(a=>{const x=pubDe(String(a.id).replace(/^p-u:/,""));if(x&&dc122Some(x))a.remove()})}catch(e){}return r};
  return vn112Busca$1.apply(this,a)}
var VN112_BT=0;function vn112Pede(id){if(VN112_Q.has(id))return;VN112_BUSCA.add(id);clearTimeout(VN112_BT);VN112_BT=setTimeout(vn112Busca,120)}
const vn112Corta=h=>String(h||"").replace(/<svg(?![^>]*preserveAspectRatio)/g,'<svg preserveAspectRatio="xMidYMid slice"');
const vn112Curto=(s,n)=>{s=String(s||"").trim();return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,"")+"…":s};
/* cartão citado (o "quote" do X) */
function vn112Quote(...a){
  /* 112 */ const vn112Quote$0=function(rp,snap){if(!rp)return "";
  if(rp.k==="pauta"){const p=pautaById(rp.id),sn=snap||{};const tit=p?versao(p,lente()).titulo:sn.titulo,sec=p?secOf(p):sn.secao||"politica";
    if(!tit)return `<div class="vn-q vn-q0"><b>Notícia indisponível</b><span>Ela saiu da edição do Prumo.</span></div>`;
    return `<button type="button" class="vn-q vn-qn" data-capmat="${esc(rp.id)}" aria-label="Notícia citada: ${esc(tit)}"><span class="vn-q-tx"><small style="color:${secCor(sec)}">${esc(secNome(sec))} · Prumo</small><b>${esc(tit)}</b></span>${p?vn112Corta(capaArte(p,"vn-q-art")):""}</button>`}
  const x=vn112Pub(rp.id);
  if(!x){if(!VN112_Q.has(rp.id)&&!pubDe(rp.id)){vn112Pede(rp.id);return `<div class="vn-q vn-q0" data-vnqesp="${esc(rp.id)}" aria-busy="true"><span>Carregando a publicação…</span></div>`}
    return `<div class="vn-q vn-q0" role="note"><b>Publicação indisponível</b><span>Ela foi apagada ou é de alguém que não está entre os seus amigos.</span></div>`}
  const r2=vn112Rp(x),cn=typeof cn102De==="function"?cn102De(x):null,f=x.fotos[0]&&pubUrl(x.fotos[0]),nt=x.pid&&pautaById(x.pid);
  let tx=String(x.texto||"").trim();if(cn&&cn.tit&&tx.indexOf(cn.tit)===0)tx=tx.slice(cn.tit.length).trim();
  const sub=r2&&!tx?`<span class="vn-q-k">${VN112_IC.rp}repostou</span>`:cn&&cn.k&&cn.k!=="nt"?`<span class="vn-q-k">${esc({ana:"Análise",rel:"Relato",enq:"Pergunta",opi:"Opinião"}[cn.k]||"")}</span>`:"";
  return `<div class="vn-q vn-qp" role="button" tabindex="0" data-vnqpub="${esc(x.id)}" aria-label="Publicação citada de ${esc(nomeDe(x.autor))}"><span class="vn-q-au">${avatar(x.autor)}<b>${esc(nomeDe(x.autor))}</b><i>· ${esc(quando(x.at))}</i></span>${sub}
    ${cn&&cn.tit?`<b class="vn-q-t">${esc(cn.tit)}</b>`:""}${tx?`<p>${esc(vn112Curto(tx,280))}</p>`:""}
    ${f?`<img class="vn-q-img" src="${pubSrc(f)}" alt="${esc((x.estilo.alt&&x.estilo.alt[0])||"Foto da publicação citada")}" loading="lazy" decoding="async">`:nt?`<span class="vn-q-nt"><small style="color:${secCor(secOf(nt))}">${esc(secNome(secOf(nt)))}</small>${esc(versao(nt,lente()).titulo)}</span>`:r2&&r2.k==="pauta"&&pautaById(r2.id)?`<span class="vn-q-nt">${esc(versao(pautaById(r2.id),lente()).titulo)}</span>`:""}</div>`};
  /* 114 */ const vn112Quote$1=function(){const h=vn112Quote$0.apply(this,arguments);return typeof h==="string"?h.replace("Ela foi apagada ou é de alguém que não está entre os seus amigos.","Ela foi apagada, arquivada ou é de alguém que não está entre os seus amigos."):h};
  /* 121 */ const vn112Quote$2=function(rp){let h=vn112Quote$1.apply(this,arguments);try{
    if(!rp||rp.k!=="pub"||typeof h!=="string")return h;
    if(h.indexOf("vn-q0")>=0&&h.indexOf("data-vnqesp")<0&&tb121MeuArq(rp.id))
      return `<div class="vn-q vn-q0 tb121-arq" role="note"><b>Você arquivou esta publicação</b><span>Só você vê. Para mostrar de novo: Perfil › Conta › Posts arquivados.</span></div>`;
    const x=h.indexOf("data-vnqpub")>=0?vn112Pub(rp.id):null;if(!x)return h;
    /* fio: "Fio · N partes" logo abaixo do nome */
    const f=typeof f113Fio==="function"&&typeof f113PodeFio==="function"&&f113PodeFio(x)?f113Fio(x):null;
    let marca="";if(f&&f.length)marca=`<span class="vn-q-k tb121-fio">Fio · ${f.length+1} partes</span>`;
    /* citação de citação: de quem era a publicação de dentro */
    const r2=vn112Rp(x);if(r2&&r2.k==="pub"&&String(x.texto||"").trim()){const y=vn112Pub(r2.id),quem=y?"citando "+nomeDe(y.autor):"citando uma publicação";
      marca+=`<span class="vn-q-k tb121-cit">${VN112_IC.rp}${esc(quem)}</span>`}
    if(!marca)return h;const tp=document.createElement("template");tp.innerHTML=h;const au=tp.content.querySelector(".vn-q-au");if(!au)return h;
    au.insertAdjacentHTML("afterend",marca);return tp.innerHTML}catch(e){return h}};
  /* 122 */ const vn112Quote$3=function(){return dc122Nome(vn112Quote$2.apply(this,arguments))};
  /* 125 */ const vn112Quote$4=function(rp,snap){const h=vn112Quote$3.apply(this,arguments);try{if(!rp||rp.k!=="pub"||typeof h!=="string"||h.indexOf("vn-qp")<0)return h;const x=vn112Pub(rp.id),c=x&&cs123Col(x);if(!c)return h;
  const a=vn112Tp(h);if(!a)return h;a.querySelectorAll(":scope>p,:scope>.vn-q-k,:scope>.vn-q-t").forEach(e=>e.remove());a.dataset.cs123ler=x.id;a.classList.add("qa125-qcol");
  const au=a.querySelector(".vn-q-au");const bl=`<span class="vn-q-k">Coluna</span><b class="vn-q-t qa125-qt">${esc(c.tit)}</b>${c.linha?`<p>${esc(c.linha)}</p>`:""}`;
  if(au)au.insertAdjacentHTML("afterend",bl);else a.insertAdjacentHTML("afterbegin",bl);a.setAttribute("aria-label",`Coluna citada de ${nomeDe(x.autor)}: ${c.tit}`);return a.outerHTML}catch(e){return h}};
  return vn112Quote$4.apply(this,a)}
function vn112RpHTML(h,x){const rp=vn112Rp(x);if(!rp||typeof h!=="string"||!h)return h;const tp=document.createElement("template");tp.innerHTML=h.trim();const a=tp.content.firstElementChild;if(!a)return h;
  const tx=String(x.texto||"").trim();a.classList.add("vn-rp");if(!tx)a.classList.add("vn-rp-so");
  const car=a.querySelector(":scope>.car");if(car)car.outerHTML=`<div class="vn-rpw">${tx?`<p class="vn-rptx">${dmMarcaPub(tx)}</p>`:""}${vn112Quote(rp,x.snap)}</div>`;
  a.querySelector(".up-leg")?.remove();
  const sub=a.querySelector(".ph-sub");if(sub&&!tx)sub.insertAdjacentHTML("afterbegin",`<span class="vn-rpk">${VN112_IC.rp}repostou</span> · `);
  return a.outerHTML}
/* Atividade: "Bia repostou sua publicação" */
function vn112AtRp(){const out=[];if(!S.uid)return out;const ag=Date.now();
  pubVisiveis().forEach(x=>{const rp=vn112Rp(x);if(!rp||rp.k!=="pub"||x.autor===S.uid||ag-x.at>30*864e5)return;const o=pubDe(rp.id);if(!o||o.autor!==S.uid)return;const com=!!String(x.texto||"").trim();
    out.push({k:"vn112:"+x.id,at:x.at,us:[x.autor],ic:"↻",txt:`<b>${esc(nomeDe(x.autor))}</b> repostou sua publicação${com?`: “${esc(vn112Curto(x.texto,80))}”`:""}`,pub:rp.id,acao:"vnrp",vnrp:x.id})});return out}
/* abre uma publicação (a citada ou o repost) numa camada, como no perfil */
function vn112AbrePub(...a){
  /* 112 */ const vn112AbrePub$0=function(id){const x=pubVisiveis().find(y=>y.id===id)||vn112Pub(id);if(!x){toast("Esta publicação não está disponível para você (ou já foi apagada).");return}
  if($("#layer").innerHTML)closeLayer();PFV={u:x.autor,aba:"posts",modo:"posts",lista:[x],i:0,daGrade:false};$("#layer").innerHTML=`<div class="pfv" role="dialog" aria-modal="true" aria-label="Publicação"></div>`;if(pushH())HST++;pfvDesenha()};
  /* 126 */ const vn112AbrePub$1=function(id){const r=vn112AbrePub$0.apply(this,arguments);qb126MarcaPub(id);return r};
  return vn112AbrePub$1.apply(this,a)}
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest("[data-vnqpub]");if(!b||t.closest("a,[data-capmat]"))return;e.stopPropagation();e.preventDefault();vn112AbrePub(b.dataset.vnqpub)},true);
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const b=e.target&&e.target.closest&&e.target.closest("[data-vnqpub]");if(!b)return;e.preventDefault();vn112AbrePub(b.dataset.vnqpub)});

/* ===== 2. (a chave "Visual novo (teste)" saiu em 13/11: só existe o visual novo) ===== */

/* ===== 3. nomes: "Giro" no lugar de stories e "Coleções" no lugar de destaques (só o que a pessoa lê) ===== */
const VN112_NOMES=[[/\bNovo destaque\b/g,"Nova coleção"],[/\bnovo destaque\b/g,"nova coleção"],[/\bCriar destaque\b/g,"Criar coleção"],[/\bApagar destaque\b/g,"Apagar coleção"],[/\bNome do destaque\b/g,"Nome da coleção"],
  [/\bDestaque criado\b/g,"Coleção criada"],[/\bDestaque apagado\b/g,"Coleção apagada"],[/\bEste destaque está vazio\b/g,"Esta coleção está vazia"],[/\bUm destaque precisa\b/g,"Uma coleção precisa"],
  [/\bsegure o destaque\b/g,"segure a coleção"],[/\bdo destaque agora\b/g,"da coleção agora"],[/\bsalvar o destaque\b/g,"salvar a coleção"],[/\bcriar o destaque\b/g,"criar a coleção"],[/\bnum destaque\b/g,"numa coleção"],[/\bfora de destaques\b/g,"fora de coleções"],
  [/^\s*Destaques\s*$/g,"Coleções"],[/^\s*Destaque\s*$/g,"Coleção"],[/^\s*Destacar\s*$/g,"Pôr numa coleção"],
  [/\bSTORIES\b/g,"GIROS"],[/\bSTORY\b/g,"GIRO"],[/\bStories\b/g,"Giros"],[/\bstories\b/g,"giros"],[/\bStory\b/g,"Giro"],[/\bstory\b/g,"giro"]];
const VN112_NOMES_T=/[Ss]tor(y|ies)|STOR(Y|IES)|[Dd]estaq|Destacar/;
/* não mexe no conteúdo (notícias, posts, mensagens, comentários): só nos rótulos do app */
const VN112_NOMES_FORA="svg,.ill,.ss,.cv,.mat,.txs,.up-leg,.up-tx,.cmt,.cmts,.cn102-cd,.fc107-tl,.vn-q,.vn-rptx,.dm-msgs,.dm-b,.dm-l,.post:not(.upost),#v-capa,#v-busca,.pt-cap,.sg-c,.lead,textarea,input,[contenteditable],script,style";
const VN112_NOMES_FORA_A=VN112_NOMES_FORA.replace(",textarea,input,[contenteditable]","");
function vn112Troca(s){let o=s;VN112_NOMES.forEach(([r,v])=>{o=o.replace(r,v)});return o}
function vn112Nomes(root){if(!root||!VISUAL_NOVO)return;try{
  const pode=el=>!!el&&!(el.closest&&el.closest(VN112_NOMES_FORA))&&!(el.closest&&el.closest(".story")&&!el.closest("button,[role=button],.sg-who,.sg-a"));
  const troca=n=>{if(!VN112_NOMES_T.test(n.nodeValue)||!pode(n.parentElement))return;const v=vn112Troca(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v};
  if(root.nodeType===3){troca(root);return}
  if(root.nodeType!==1||(root.closest&&root.closest(VN112_NOMES_FORA)))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const l=[];while(n=w.nextNode())if(VN112_NOMES_T.test(n.nodeValue))l.push(n);l.forEach(troca);
  vn112NomesAttr(root)}catch(e){}}
function vn112NomesAttr(root){try{const pode=el=>!(el.closest&&el.closest(VN112_NOMES_FORA_A));
  [root,...root.querySelectorAll("[aria-label],[placeholder],[title]")].forEach(el=>{if(!pode(el))return;["aria-label","placeholder","title"].forEach(a=>{const v=el.getAttribute&&el.getAttribute(a);if(v&&VN112_NOMES_T.test(v)){const nv=vn112Troca(v);if(nv!==v)el.setAttribute(a,nv)}})})}catch(e){}}

/* ===== 4. topo: cartões verticais no lugar das bolinhas ===== */
function vn112Visto(sec){try{const r=igLista(sec);if(sec==="_ult")return r.itens.every(x=>ULT_VISTOS.has(ultKey(x)));return r.ps.length&&r.ps.every(p=>SEEN.has(seenKey(p)))}catch(e){return false}}
function vn112Primeira(...a){
  /* 112 */ const vn112Primeira$0=function(sec){try{const r=igLista(sec);if(sec==="_ult"){const i=r.itens.find(x=>!ULT_VISTOS.has(ultKey(x)))||r.itens[0];return i?{p:pautaById(i.pid),t:i.txt||""}:null}
  const p=r.ps.find(p=>!SEEN.has(seenKey(p)))||r.ps[0];return p?{p,t:versao(p,lente()).titulo}:null}catch(e){return null}};
  /* 150 */ const vn112Primeira$1=function(sec){const a=vn112Primeira$fixa(sec,vn112Primeira$0.apply(this,arguments));if(!SR150_USADAS||!a||!a.p)return vn112Primeira$grava(sec,a);
  if(sec&&sec[0]!=="_"&&SR150_USADAS.has(a.p.id)){try{const r=igLista(sec),q=(r.ps||[]).find(p=>!SR150_USADAS.has(p.id)&&!SEEN.has(seenKey(p)))||(r.ps||[]).find(p=>!SR150_USADAS.has(p.id));
    if(q){SR150_USADAS.add(q.id);return vn112Primeira$grava(sec,{p:q,t:versao(q,lente()).titulo})}}catch(e){}}
  SR150_USADAS.add(a.p.id);return vn112Primeira$grava(sec,a)};
  /* 156 */ const vn112Primeira$2=function(sec){const r=vn112Primeira$1.apply(this,arguments);try{
  if(!FD156_EXCL||!sec||sec[0]==="_"||!r||!r.p||!FD156_EXCL.has(fd156Id(r.p.id)))return r;
  const ps=(igLista(sec).ps||[]).filter(p=>!FD156_EXCL.has(fd156Id(p.id)));const p=ps.find(p=>!SEEN.has(seenKey(p)))||ps[0];
  /* 21/11: troca também no "sem repetir" do 150, senão o destaque da notícia que ficou no círculo não sumia */
  if(p){FD156_EXCL.add(fd156Id(p.id));try{if(typeof SR150_USADAS!=="undefined"&&SR150_USADAS){SR150_USADAS.delete(r.p.id);SR150_USADAS.add(p.id)}}catch(e){}return {p,t:versao(p,lente()).titulo}}}catch(e){}return r};
  /* 167 */ const vn112Primeira$3=function(sec){const r=vn112Primeira$2.apply(this,arguments);try{
  if(sec==="_ult"){const i=fd167Ult();if(i)return {p:pautaById(i.pid),t:i.txt||""};return r}
  /* Em 5 min: a miniatura usa outra notícia quando a primeira já é o 1º cartão ou a das Últimas (só dentro do desenho do topo) */
  if(sec==="_5min"&&FD156_EXCL&&r&&r.p&&FD156_EXCL.has(fd156Id(r.p.id))){const ps=(igLista("_5min").ps||[]).filter(p=>!FD156_EXCL.has(fd156Id(p.id)));if(ps[0])return {p:ps[0],t:r.t}}}catch(e){}return r};
  return vn112Primeira$3.apply(this,a)}
function vn112Tiles(...a){
  /* 112 */ const vn112Tiles$0=function(){const box=$("#secs");if(!box)return;box.classList.add("vn-tiles");
  box.querySelectorAll(":scope>.sb.ig-s").forEach(b=>{if(b.querySelector(".vn-tl"))return;const r=b.querySelector(".ig-r");if(!r)return;let art="",tit="",kick=(b.querySelector(":scope>b")||{}).textContent||"",visto=r.classList.contains("visto"),cls="";
    if(b.hasAttribute("data-meustory")){cls="vn-tl-eu";const st=pubStoriesDe(S.uid);const x=st[st.length-1];if(x){const f=x.fotos[0]&&pubUrl(x.fotos[0]);art=f?`<img src="${pubSrc(f)}" alt="" loading="lazy">`:`<i class="vn-tl-fd" style="background:${pubFundo(x.estilo&&x.estilo.fundo)}"></i>`}tit=st.length?"":"Conte o que viu"}
    else if(b.dataset.ustory){cls="vn-tl-u";const st=pubStoriesDe(b.dataset.ustory);const x=st.find(y=>!PUB_VISTOS.has(y.id))||st[st.length-1];visto=st.length&&st.every(y=>PUB_VISTOS.has(y.id));
      if(x){const f=x.fotos[0]&&pubUrl(x.fotos[0]),nt=x.pid&&pautaById(x.pid);art=f?`<img src="${pubSrc(f)}" alt="" loading="lazy">`:nt?capaArte(nt,"vn-tl-art"):`<i class="vn-tl-fd" style="background:${pubFundo(x.estilo&&x.estilo.fundo)}"></i>`;tit=nt?versao(nt,lente()).titulo:vn112Curto(x.texto,60);
        /* cartão de texto (opinião, análise, relato, citação): a imagem já traz o texto; o título por cima embaralhava */
        if(x.fotos&&x.fotos.length&&/^(Opinião de |Análise de |Relato de |Citação: )/.test(String(x.texto||"")))tit=""}}
    else if(b.hasAttribute("data-5min")){cls="vn-tl-5";const a=vn112Primeira("_5min");if(a&&a.p)art=capaArte(a.p,"vn-tl-art");tit="O dia em 5 minutos";visto=false}
    else if(b.hasAttribute("data-ultimas")){cls="vn-tl-ult";const a=vn112Primeira("_ult");tit=a?vn112Curto(a.t,70):"";visto=vn112Visto("_ult")}
    else if(b.dataset.dest){const p=pautaById(b.dataset.dest);if(p){art=capaArte(p,"vn-tl-art");tit=vn112Curto(versao(p,lente()).titulo,70);visto=SEEN.has(seenKey(p))}cls="vn-tl-dest"}
    else if(b.dataset.secStory){const s=b.dataset.secStory,a=vn112Primeira(s);if(a&&a.p){art=capaArte(a.p,"vn-tl-art");b.dataset.ct210pid=a.p.id}tit=a?vn112Curto(a.t,70):"";visto=visto||vn112Visto(s)}
    else return;
    const av=cls==="vn-tl-u"||cls==="vn-tl-eu"?(b.querySelector(".av")||{}).outerHTML||"":"";
    r.insertAdjacentHTML("beforeend",`<span class="vn-tl ${cls}" aria-hidden="true"><span class="vn-tl-bg">${vn112Corta(art)}</span>${av?`<span class="vn-tl-av">${av}</span>`:""}<span class="vn-tl-tx"><small>${esc(kick)}</small>${tit?`<b>${esc(tit)}</b>`:""}</span></span>`);
    b.classList.add("vn-tb");b.classList.toggle("vn-visto",!!visto)});
  vn112Nomes(box)};
  /* 150 */ const vn112Tiles$1=function(){SR150_USADAS=new Set();try{const r=vn112Tiles$0.apply(this,arguments);
  try{const box=$("#secs");if(box){const usadas=SR150_USADAS;box.querySelectorAll(":scope>.sb[data-dest]").forEach(b=>{b.classList.toggle("sr150-rep",usadas.has(b.dataset.dest))})}}catch(e){}return r}finally{SR150_USADAS=null}};
  /* 156 */ const vn112Tiles$2=function(){FD156_EXCL=new Set();try{const u=_vp156Ult();if(u)FD156_EXCL.add(fd156Id(u));if(VIEW==="feed"||!document.getElementById("v-feed")?.hidden){const l=(LOTE&&LOTE.lista&&LOTE.lista.length?LOTE.lista:listaFeed())||[];const f=l.find(x=>x&&x.id&&pautaById(x.id));if(f)FD156_EXCL.add(fd156Id(f.id))}}catch(e){}
  try{return vn112Tiles$1.apply(this,arguments)}finally{FD156_EXCL=null}};
  /* 167 */ const vn112Tiles$3=function(){const r=vn112Tiles$2.apply(this,arguments);fd167SemEtiqueta(document.getElementById("secs"));return r};
  return vn112Tiles$3.apply(this,a)}

/* ===== 5. cartões de notícia e de post =====
   Padrão (com o visual novo ligado): a direção A (Jornal) — chapéu da editoria e hora, manchete em serifa (menor no Feed que na
   matéria), linha fina de duas linhas, arte entre fios; post de amigo como nota assinada, a foto do amigo com cantos arredondados
   e sem fios; ações em texto com ícone pequeno e número ("◇ 3 · Comentar 2 · Repostar"), Enviar e Guardar em ícone à direita.
   (Os cartões "atual", B e C e o ?cartao= saíram em 13/11.) */
const VN112_CT="a"; /* cartão A (Jornal); B e C saíram em 13/11 */
const VN112_ROT={like:"Curtir",cmt:"Comentar",send:"Enviar",save:"Guardar"};
function vn112BtRp(k,id){return `<button type="button" class="act vn-rpb" data-vnrp="${esc(k+":"+id)}" aria-label="Repostar" aria-pressed="false">${VN112_IC.rp}<span>Repostar</span><em class="cnt" data-n="vnrp"></em></button>`}
function vn112NRp(k,id){let n=0,eu=false;const us=[];pubVisiveis().forEach(x=>{const r=vn112Rp(x);if(r&&r.k===k&&r.id===id){n++;if(x.autor===S.uid)eu=true;if(!us.includes(x.autor))us.push(x.autor)}});return {n,eu,us}}
function vn112MeuRp(k,id){return pubVisiveis().find(x=>{const r=vn112Rp(x);return x.autor===S.uid&&r&&r.k===k&&r.id===id&&!String(x.texto||"").trim()})||null}
/* o botão entra antes de Guardar (no post de amigo, Guardar já fica encostado à direita) */
function vn112PoeRp(a,k,id){if(!a||a.querySelector("[data-vnrp]"))return;const acts=a.querySelector(".acts");if(!acts)return;const sv=acts.querySelector('[data-a="save"]');
  if(sv)sv.insertAdjacentHTML("beforebegin",vn112BtRp(k,id));else acts.insertAdjacentHTML("beforeend",vn112BtRp(k,id))}
function vn112Tp(h){const tp=document.createElement("template");tp.innerHTML=String(h).trim();return tp.content.firstElementChild}
/* os pontinhos do carrossel vão para cima da mídia (nas direções em teste a fileira de ações fica só com as ações) */
function vn112Dots(a){const pr=a.querySelector(".acts>.prog"),car=a.querySelector(":scope>.car");if(pr&&car){pr.classList.add("vn-dots");car.appendChild(pr)}}
/* rótulos visíveis nas ações (a direção A mostra as ações como texto) */
function vn112Rotulos(a){a.querySelectorAll(".acts>.act").forEach(b=>{if(b.querySelector(":scope>span"))return;const k=b.dataset.a||(b.hasAttribute("data-usend")?"send":"");if(VN112_ROT[k])b.insertAdjacentHTML("beforeend",`<span>${VN112_ROT[k]}</span>`)})}
/* aceita o HTML ou o elemento já lido (o postSeguro abaixo já leu o cartão para pôr o Repostar: uma leitura a menos por notícia) */
function vn112CtNt(...a){
  /* 112 */ const vn112CtNt$0=function(h,p){const a=typeof h==="string"?vn112Tp(h):h;if(!a)return h;const ct=VN112_CT;a.classList.add("vn-c","vn-cn","vn-c"+ct);a.style.setProperty("--vn-sec",secCor(secOf(p)));
  const ph=a.querySelector(":scope>.ph"),car=a.querySelector(":scope>.car"),cap=a.querySelector(".pt-cap"),hr=a.querySelector(".pt-hora"),sub=ph&&ph.querySelector(".ph-sub");
  const sec=secOf(p),tit=versao(p,lente()).titulo,hora=hr?hr.textContent.trim():"";
  if(sub&&hora){let rec=false;try{rec=Date.now()-tms(ultimaAtualizacao(p)||p.hora)<2*3600e3}catch(e){}/* notícia nova ou atualizada nas últimas 2 h: a hora fica em destaque (150) */
    sub.insertAdjacentHTML("beforeend",`<span class="vn-hr${rec?" vn-hr-rec":""}">${sub.textContent.trim()?" · ":""}${esc(hora)}</span>`)}
  const h3=vn112Tp(`<h3 class="vn-tit"><button type="button" data-capmat="${esc(p.id)}">${esc(tit)}</button></h3>`);
  vn112Dots(a);vn112Rotulos(a);
  if(car){car.before(h3);if(cap)car.before(cap)}
  return a.outerHTML};
  /* 210 */ const vn112CtNt$1=function(h,p){const r=vn112CtNt$0.apply(this,arguments);try{const v=versao(p,lente());if(!v||!v.tem)return r;
  const a=typeof r==="string"?vn112Tp(r):r;const t=a&&a.querySelector(":scope>.vn-tit button");if(t&&!t.querySelector(".cp-lado"))t.insertAdjacentHTML("afterbegin",`<em class="cp-lado ${v.lado}" role="img" aria-label="Versão da ${v.lado}"></em>`);
  return typeof r==="string"?a.outerHTML:a}catch(e){return r}};
  return vn112CtNt$1.apply(this,a)}
function vn112CtPub(h,x){const a=vn112Tp(h);if(!a||!x)return h;const ct=VN112_CT;a.classList.add("vn-c","vn-cp","vn-c"+ct);
  const ph=a.querySelector(":scope>.ph"),car=a.querySelector(":scope>.car");let leg=a.querySelector(":scope>.gut>.up-leg");
  if(leg){const nb=leg.querySelector(":scope>b:first-child");if(nb){const t=nb.nextSibling;nb.remove();if(t&&t.nodeType===3)t.textContent=t.textContent.replace(/^\s+/,"")}leg.classList.add("vn-txt")}
  /* post só de texto: o texto sai do cartão colorido e vira texto corrido */
  const tr=car&&car.querySelector(".track");if(tr&&tr.children.length===1&&tr.firstElementChild.classList.contains("up-tx")){const p=tr.firstElementChild.querySelector("p"),n=String(x.texto||"").length;
    const l=vn112Tp(`<p class="up-leg vn-txt vn-so${n>280||/\n.*\n.*\n/.test(x.texto||"")?" up-curta":""}"${n>280?' data-upmais role="button" tabindex="0"':""}>${p?p.innerHTML:""}</p>`);if(leg)leg.remove();leg=l;car.remove()}
  const rpw=a.querySelector(":scope>.vn-rpw"),midia=a.querySelector(":scope>.car");
  vn112Dots(a);vn112Rotulos(a);
  const rtx=rpw&&rpw.querySelector(":scope>.vn-rptx");
  /* nota: o texto primeiro, a assinatura embaixo, depois a mídia (ou a publicação citada) */
  if(rtx)ph.before(rtx);if(leg)ph.before(leg)
  return a.outerHTML}
/* contagens: o repost sempre ("Bia repostou", como "Bia gostou"); no cartão A também os números ao lado das ações */
function vn112Social(...a){
  /* 112 */ const vn112Social$0=function(pid){const el=document.getElementById("p-"+pid);if(!el)return;try{const ct=el.classList.contains("vn-c")?VN112_CT:"";
  if(ct){const {likes,cm}=socialOf(pid);const l=el.querySelector('.acts [data-n="like"]'),c=el.querySelector('.acts [data-n="cmt"]');if(l)l.textContent=likes.length||"";if(c)c.textContent=cm.length||"";
    const cn=el.querySelector("[data-vncn]");if(cn)cn.textContent=cm.length?` · ${cm.length} ${cm.length===1?"comentário":"comentários"}`:""}
  const b=el.querySelector(".acts [data-vnrp]");if(!b){if(ct==="a")vn112Aperta(el);return}const [k,...r]=b.dataset.vnrp.split(":"),id=r.join(":"),{n,eu,us}=vn112NRp(k,id);
  const e=b.querySelector("em");if(e)e.textContent=ct?(n||""):"";if(ct==="a")vn112Aperta(el);b.classList.toggle("on",eu);b.setAttribute("aria-pressed",String(eu));
  /* a linha só no próprio original (num repost simples, o cabeçalho já diz "repostou") */
  if(!(k==="pauta"?id===pid:"u:"+id===pid))return;const ot=us.filter(u=>u!==S.uid),n1=ot[0]?`<b>${esc(nomeDe(ot[0]))}</b>`:"";let t="";
  if(n){if(eu&&!ot.length)t="<b>Você</b> repostou";else if(eu)t=`<b>Você</b> e ${ot.length===1?n1:"mais "+ot.length} repostaram`;else if(ot.length===1)t=`${n1} repostou`;else t=`${n1} e mais ${ot.length-1} repostaram`}
  let q=el.querySelector("[data-vnrpq]");if(!q){const lk=el.querySelector("[data-likes]");if(!lk)return;lk.insertAdjacentHTML("afterend",`<div class="likes vn-rpq" data-vnrpq></div>`);q=el.querySelector("[data-vnrpq]")}
  const hh=t?`${VN112_IC.rp}<span>${t}</span>`:"";if(q.innerHTML!==hh)q.innerHTML=hh}catch(e){}};
  /* 156 */ const vn112Social$1=function(pid){const r=vn112Social$0.apply(this,arguments);fd156Curtidas(pid);return r};
  return vn112Social$1.apply(this,a)}
/* A: se os números não deixam as ações caberem na linha (rótulo cortado), tira os pontinhos e o respiro entre elas.
   Só mede quando os números mudam (ou a largura da tela), para não forçar o layout a cada atualização */
function vn112Aperta(...a){
  /* 112 */ const vn112Aperta$0=function(el,forca){const a=el&&el.querySelector(".acts");if(!a||!a.isConnected)return;const k=[...a.querySelectorAll(".cnt")].map(c=>c.textContent).join(",");
  if(!forca&&a.dataset.vnak===k)return;a.classList.remove("vn-aperta");const sp=[...a.querySelectorAll(":scope>.act>span")].filter(s=>s.offsetWidth);
  if(!sp.length){delete a.dataset.vnak;return}a.dataset.vnak=k;if(sp.some(s=>s.scrollWidth>s.clientWidth+1))a.classList.add("vn-aperta")};
  /* 172 */ const vn112Aperta$1=function(el,forca){
  const a=el&&el.querySelector&&el.querySelector(".acts");if(a&&forca)a.classList.remove("fc172-ic");
  const r=vn112Aperta$0.apply(this,arguments);
  try{if(a&&a.isConnected&&!a.classList.contains("fc172-ic")&&a.classList.contains("vn-aperta")&&fc172Corta(a))a.classList.add("fc172-ic")}catch(e){}
  return r};
  return vn112Aperta$1.apply(this,a)}
var VN112_RZ=0;
if(VN112_CT==="a")addEventListener("resize",()=>{clearTimeout(VN112_RZ);VN112_RZ=setTimeout(()=>{document.querySelectorAll(".post.vn-ca").forEach(e=>vn112Aperta(e,true))},200)});

/* ===== 7. repostar ===== */
function vn112Alvo(k,id){if(k==="pub"){let x=pubDe(id)||vn112Pub(id);if(!x)return null;const r=vn112Rp(x);if(r&&!String(x.texto||"").trim()){k=r.k;id=r.id;x=k==="pub"?vn112Pub(id):null;if(k==="pub"&&!x)return null}
    if(k==="pub"&&(x.publico==="proximos"||x.tipo!=="post"))return {k,id,x,bloq:true};return {k,id,x}}
  return pautaById(id)?{k,id}:null}
function vn112Menu(...a){
  /* 112 */ const vn112Menu$0=function(k,id){if(precisaConta())return;if(PUB.on===false){toast("Publicar ainda não está ligado no Prumo.");return}const a=vn112Alvo(k,id);
  if(!a){toast("Esta publicação não está disponível para repostar.");return}
  if(a.bloq){toast(`Este post é só para os Melhores amigos de ${String(nomeDe(a.x.autor)).split(" ")[0]}: não dá para repostar.`);return}
  const meu=vn112MeuRp(a.k,a.id),ref=esc(a.k+":"+a.id);
  sheet("Repostar",`<div class="opt vn-rpo">${meu?`<button type="button" data-vnrpdes="${esc(meu.id)}">Desfazer repost<span>Sai do seu perfil e do Feed dos seus amigos</span></button>`:`<button type="button" data-vnrpja="${ref}">${VN112_IC.rp}Repostar<span>Seus amigos veem no Feed, com o seu nome</span></button>`}<button type="button" data-vnrpcom="${ref}">Repostar com comentário<span>${a.k==="pauta"?"Escreva o que você acha da notícia":"A publicação aparece dentro do seu post"}</span></button></div>`)};
  /* 125 */ const vn112Menu$1=function(k,id){const r=vn112Menu$0.apply(this,arguments);try{const a=vn112Alvo(k,id);if(a&&a.x&&a.x.publico==="seguidores"&&a.x.autor!==S.uid){
  const s=document.querySelector("[data-vnrpja] span");if(s)s.textContent=`Só aparece para quem também pode ver o post de ${qa125Prim(a.x.autor)} (amigos ou seguidores)`}}catch(e){}return r};
  return vn112Menu$1.apply(this,a)}
function vn112Publica(...a){
  /* 114 */ const vn112Publica$1=async function(k,id,texto){const row={autor:S.uid,tipo:"post",at:Date.now(),texto:String(texto||"").slice(0,2200),fotos:[],pid:null,snap:k==="pauta"?pubSnap(id):null,estilo:{v:2,rp:{k,id}}};
    try{const r=await SB.from("publicacoes").insert(row).select("id");if(r.error)throw r.error;uso(texto?"vn_citar":"vn_repostar");
      const nid=r.data&&r.data[0]&&r.data[0].id;if(nid&&row.texto.trim())try{pubAvisarMencoes(nid,row.texto,"post")}catch(e){}
      await pubCarregar();try{pubRedesenha()}catch(e){}return true}
    catch(e){toast("Não deu para repostar agora.");return false}};
  return vn112Publica$1.apply(this,a)}
function vn112Compor(k,id){if(k==="pauta"&&typeof cn102Comeca==="function"){closeLayer();setTimeout(()=>cn102Comeca("nt",{pid:id}),60);return}
  const ref=esc(k+":"+id);closeLayer();setTimeout(()=>{sheet("Repostar com comentário",`<label class="vn-rpl" for="vn-rpt">Seu comentário</label><textarea class="field vn-rpt" id="vn-rpt" rows="4" maxlength="2000" placeholder="O que você acrescenta?"></textarea><div class="vn-rpprev">${vn112Quote({k,id})}</div>`,`<button type="button" class="btn" data-vnrppub="${ref}">Publicar</button>`);
    setTimeout(()=>{try{$("#vn-rpt")?.focus({preventScroll:true})}catch(e){}},80)},60)}
document.addEventListener("click",async e=>{if(!VISUAL_NOVO)return;const t=e.target;if(!t||!t.closest)return;let b;const pare=()=>{e.stopPropagation();e.stopImmediatePropagation();e.preventDefault()};
  if(b=t.closest("[data-vnrp]")){pare();const [k,...r]=b.dataset.vnrp.split(":");vn112Menu(k,r.join(":"));return}
  if(b=t.closest("[data-vnrpja]")){pare();if(b.disabled)return;b.disabled=true;const [k,...r]=b.dataset.vnrpja.split(":");const ok=await vn112Publica(k,r.join(":"),"");if(ok){closeLayer();toast("Repostado")}else b.disabled=false;return}
  if(b=t.closest("[data-vnrpdes]")){pare();if(b.disabled)return;b.disabled=true;const ok=await pubApagar(b.dataset.vnrpdes,true);closeLayer();if(ok){toast("Repost desfeito");await pubCarregar()}return}
  if(b=t.closest("[data-vnrpcom]")){pare();const [k,...r]=b.dataset.vnrpcom.split(":");vn112Compor(k,r.join(":"));return}
  if(b=t.closest("[data-vnrppub]")){pare();if(b.disabled)return;const tx=($("#vn-rpt")?.value||"").trim();if(!tx){toast("Escreva um comentário (ou use Repostar).");$("#vn-rpt")?.focus();return}
    b.disabled=true;const [k,...r]=b.dataset.vnrppub.split(":");const ok=await vn112Publica(k,r.join(":"),tx);if(ok){closeLayer();toast("Publicado")}else b.disabled=false;return}
  if(b=t.closest("[data-vnpfaba]")){pare();vn112PfAba(b.dataset.vnpfaba,!!t.closest("#layer .pfv"));return}
  if(b=t.closest("[data-vnmid]")){pare();vn112AbrePub(b.dataset.vnmid);return}
  if(b=t.closest("[data-vnresp]")){pare();const pid=b.dataset.vnresp;if($("#layer").innerHTML)closeLayer();setTimeout(()=>{try{openComments(pid)}catch(_){}},60);return}},true);

/* ===== 8. perfil no estilo do X ===== */
var VN112_PF={me:"posts"};
function vn112Desde(u){const at=(S.membros[u]||{}).at;if(!at)return "";const d=new Date(at);if(isNaN(d))return "";return "No Prumo desde "+d.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}
function vn112Cor(u){const h=avatar(u),m=/background:\s*(#[0-9a-f]{3,8})/i.exec(h);return m?m[1]:corDe(u)}
function vn112Abas(u,ab,eu,orig){const l=[["posts","Posts"],["resp","Respostas"],["midia","Mídia"]];
  if(orig.includes("marc")&&pfLista(u,"marc").length)l.push(["marc","Marcado"]);if(eu&&orig.includes("salvos"))l.push(["salvos","Guardados"]);if(eu&&orig.includes("arq8"))l.push(["arq8","Arquivo"]);
  return `<div class="vn-abas" role="tablist" aria-label="Conteúdo do perfil">${l.map(([k,n])=>`<button type="button" role="tab" data-vnpfaba="${k}" aria-selected="${ab===k}">${n}</button>`).join("")}${eu?`<button type="button" role="tab" class="vn-aba-ct" data-vnpfaba="conta" aria-selected="${ab==="conta"}" aria-label="Conta e ajustes"><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>`:""}</div>`}
function vn112Posts(u){const l=pfLista(u,"posts");const ch=typeof fc107PfChips==="function"&&FOCO_LIGADO?fc107PfChips(u):"";
  if(!l.length)return ch+pfTiles([],"posts",u);return `${ch}<div class="vn-pl">${l.map(x=>{try{return pubPostHTML(x)}catch(e){return ""}}).join("")}</div>`}

/* ===== 9. instala ===== */
if(VISUAL_NOVO){
  document.documentElement.classList.add("vn");
  /* topo */
  
  /* post e notícia */
  if(VN112_CT)document.documentElement.classList.add("vn-c"+VN112_CT);
  
  /* direções em teste: mídia mais baixa (A e B: a manchete já está em cima; C: 16:9, como no YouTube) */

  /* nomes */
  try{const ob=new MutationObserver(ms=>{ms.forEach(m=>{if(m.type==="attributes"){const v=m.target.getAttribute(m.attributeName);if(v&&VN112_NOMES_T.test(v))vn112NomesAttr(m.target);return}m.addedNodes.forEach(n=>{if(n.nodeType===1||n.nodeType===3)vn112Nomes(n)})})});
    const liga=()=>{["#layer","#layer2","#v-me"].forEach(s=>{const el=$(s);if(el)ob.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-label"]})})};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",liga);else liga()}catch(e){}
}
