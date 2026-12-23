/* ---------- ações ---------- */
const PEND={};
function pend(col,k,v){PEND[col+"\u0001"+k]={col,k,v,t:Date.now()}}
function desfazPend(col,k){delete PEND[col+"\u0001"+k];if(col.startsWith("lista:"))montarListas();else recalcSoc(col)}
function comPend(col,itens){const out={...(itens||{})};for(const [key,p] of Object.entries(PEND)){if(p.col!==col)continue;const cur=out[p.k];
    const same=p.v==null?cur==null:(col==="votos"?JSON.stringify(cur)===JSON.stringify(p.v):cur!=null);
    if(same||Date.now()-p.t>30000){delete PEND[key];continue}if(p.v==null)delete out[p.k];else out[p.k]=p.v}return out}
function recalcSoc(col){const raw=S.raw[col]||{},o={...raw};if(S.uid)o[S.uid]=comPend(col,raw[S.uid]);S.soc[col]=o}
function montarListas(){const raw=S.raw.listas||{},coms=new Set([...Object.keys(raw),...Object.values(PEND).filter(p=>p.col.startsWith("lista:")).map(p=>p.col.slice(6))]);
  S.listas={};coms.forEach(c=>{S.listas[c]=comPend("lista:"+c,raw[c])});S.lista={};Object.values(S.listas).forEach(m=>Object.entries(m).forEach(([pid,x])=>{if(x)S.lista[pid]=x}))}
const FILA={};
function emFila(k,fn){const p=(FILA[k]||Promise.resolve()).catch(()=>{}).then(fn);FILA[k]=p;return p}
/* update() do banco mescla no servidor (null apaga a chave) e cria o documento se não existir */
/* 23/12 (enxugar, à mão): a gravação direta chama-se _gm68base (era o gravarMapa original; a migração de 082 continua chamando por esse nome) e
   o gravarMapa já nasce com o desvio das reações de publicações protegidas (era uma camada em 082). */
async function _gm68base(path,campo,k,val,corpoPronto){const db=S.db;if(!db)throw new Error("sem conta");const corpo=corpoPronto?{[campo]:corpoPronto}:campo?{[campo]:{[k]:val}}:{[k]:val};return emFila(path,()=>db.doc(path).update(corpo))}
function gravarMapa(path,campo,k,val,corpo){const m=/^(curtidas|comentarios|votos)\/(.+)$/.exec(path||"");if(!m||corpo||!PS.on||m[2]!==S.uid)return _gm68base.apply(this,arguments);
  const col=m[1];
  if(col==="curtidas"&&String(k).indexOf("u:")===0)return psCurtir(String(k).slice(2),val!=null);
  if(col==="votos"&&/^us:/.test(String(k)))return psVotar(String(k),val);
  if(col==="comentarios"){if(val&&String(val.pid||"").indexOf("u:")===0)return psComentar(String(k),String(val.pid).slice(2),val);if(val==null&&PS.cid[k])return psApagarCm(String(k))}
  return _gm68base.apply(this,arguments)}
function toggleLike(...a){
  /* 008 */ const toggleLike$0=async function(pid){uso("curtir");vibrar(8);
  if(precisaConta())return;const on=!socialOf(pid).likes.includes(S.uid);const sn=snapById(pid);
  const val=on?{at:Date.now(),snap:sn?{id:pid,titulo:sn.titulo||"",secao:sn.secao||""}:{id:pid}}:null;
  pend("curtidas",pid,val);recalcSoc("curtidas");updateSocial(pid);refiltrar();
  try{await gravarMapa("curtidas/"+S.uid,"itens",pid,val)}catch(e){desfazPend("curtidas",pid);updateSocial(pid);refiltrar();toast("Não deu para marcar agora. Tente de novo.")}
};
  /* 099 */ const toggleLike$1=function(pid){const antes=!!(S.uid&&socialOf(pid).likes.includes(S.uid));const r=toggleLike$0.apply(this,arguments);try{if(!antes&&S.uid)vp99Pop(document.querySelector(`[id="p-${pid}"] .acts [data-a="like"]`))}catch(e){}return r};
  /* 156 */ const toggleLike$2=function(pid){let real=null;try{if(S.uid)real=socialOf(pid).likes.includes(S.uid)}catch(e){}
  if(real!==null&&fd156Offline()){const atual=pid in FD156_GOSTEI?FD156_GOSTEI[pid]:real,quer=!atual;
    if(quer===real){delete FD156_GOSTEI[pid];toast(quer?"Sem conexão: a curtida continua.":"Curtida desfeita.")}else{FD156_GOSTEI[pid]=quer;toast(quer?"Sem conexão: a curtida vai ser enviada quando a internet voltar.":"Sem conexão: a curtida vai ser tirada quando a internet voltar.")}
    fd156Grava();fd156Marca(pid,quer);return}
  return toggleLike$1.apply(this,arguments)};
  return toggleLike$2.apply(this,a)}

function shareCard(...a){
  /* 008 */ const shareCard$0=function(s,attrs=""){return `<button type="button" class="share paper" data-sec="${esc(s?.secao||"politica")}" ${attrs}>${svgOf(s?.imagem)}<div><span>${esc(secNome(s?.secao||"politica"))} · ${esc(s?.tag)}</span><b>${esc(s?.titulo)}</b></div></button>`};
  /* 211 */ const shareCard$1=function(s,attrs){const h=shareCard$0.apply(this,arguments);try{const p=s&&s.id&&typeof pautaById==="function"?pautaById(s.id):null;
  const f=p&&typeof fotoDe==="function"?fotoDe(p):null;if(!f||!f.url)return h;
  const i=h.indexOf("<svg"),j=h.indexOf("</svg>",i);if(i<0||j<0)return h;
  /* sem a foto (rede, site da foto fora do ar) volta o desenho */
  return h.slice(0,i)+`<span class="sh211-f"><img src="${esc(f.url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="var s=this.parentNode;s.nextElementSibling&&(s.nextElementSibling.hidden=false);s.remove()"></span><span class="sh211-d" hidden>${h.slice(i,j+6)}</span>`+h.slice(j+6)}catch(e){return h}};
  return shareCard$1.apply(this,a)}
function snapLeve(pid){const s=snapById(pid);if(!s)return {id:pid};return {id:s.id||pid,secao:s.secao||"",tag:s.tag||"",titulo:s.titulo||"",texto:String(s.texto||"").slice(0,320),imagem:s.imagem||null,links:arrL(s.links).slice(0,1)}}
var GD008_T={},GD008_FILA={};
function toggleSave(...a){
  /* 008 */ const toggleSave$0=async function(pid,desfazer){uso("guardar");
  if(precisaConta())return;
  /* 20/11 (testador): dois toques rápidos guardavam e já tiravam ("Removida das guardadas") */
  if(!desfazer&&Date.now()-(GD008_T[pid]||0)<700)return;GD008_T[pid]=Date.now();
  const on=!S.salvos[pid],antS=S.salvos[pid];
  if(on)S.salvos[pid]={at:Date.now(),snap:snapLeve(pid)};else delete S.salvos[pid];
  updateSocial(pid);if(VIEW==="saved")renderSaved();
  const val=on?{at:Date.now(),snap:snapLeve(pid)}:null;
  /* 20/11 (testador): sem internet dizia só "Não deu para guardar agora" e não guardava; agora guarda no aparelho e envia
     quando a internet voltar (como o comentário) */
  if(navigator.onLine===false){GD008_FILA[pid]=val;toast(on?"Sem conexão: guardada neste aparelho; vai para a sua conta quando a internet voltar.":"Sem conexão: sai das guardadas quando a internet voltar.");return}
  toast(on?"Guardada":"Removida das guardadas",on?"Desfazer":"",on?()=>toggleSave(pid,true):null);
  try{await gravarMapa(`data/users/${S.uid}/salvos`,"itens",pid,val)}catch(e){if(navigator.onLine===false){GD008_FILA[pid]=val;return}if(on)delete S.salvos[pid];else S.salvos[pid]=antS;updateSocial(pid);if(VIEW==="saved")renderSaved();toast("Não deu para guardar agora. Tente de novo.")}
};
  /* 099 */ const toggleSave$1=function(pid){if(!vp99EhPost(pid))return toggleSave$0.apply(this,arguments);return vp99Salvar(pid)};
  return toggleSave$1.apply(this,a)}
addEventListener("online",()=>{const f=GD008_FILA;GD008_FILA={};Object.keys(f).forEach(pid=>{try{if(S.uid)gravarMapa(`data/users/${S.uid}/salvos`,"itens",pid,f[pid]).catch(()=>{GD008_FILA[pid]=f[pid]})}catch(e){}})});
function openLinks(pid){uso("fontes");const p=pautaById(pid)||{links:arrL(snapById(pid)?.links)};sheet("Ler nas fontes",`<ul class="rows">${arrL(p.links).map(l=>`<li><span>${esc(nomeFonte(l.fonte))}</span><a href="${escU(l.url)}" target="_blank" rel="noopener">${esc(l.titulo)}</a></li>`).join("")}</ul>`)}
function openMenu(pid){uso("menu_post");
  const p=pautaById(pid);if(!p)return;const sec=secOf(p),tema=temaDe(p),tk=norm(tema);
  const as=PREF.ajuste.sec[sec]||0;
  const am=amigosL(),naLista=u=>!!(S.listas[u]||{})[pid];
  sheet("Opções",`<div class="opt">
    ${tema?`<button type="button" data-tema="${esc(tema)}" data-acao="seguindo">${(PREF.seguindo||{})[tk]?"Deixar de seguir":"Seguir"} “${esc(tema)}”<span>${(PREF.seguindo||{})[tk]?"seguindo":"sobe no feed"}</span></button><button type="button" data-tema="${esc(tema)}" data-acao="silenciados">Silenciar “${esc(tema)}”<span>some do feed</span></button>`:""}
    ${as<0?`<button type="button" data-aj="reset" data-k="${esc(sec)}" data-t="${esc(tk)}">Voltar ao normal em ${esc(secNome(sec))}<span>menos ativo</span></button>`:`<button type="button" data-aj="sec" data-k="${esc(sec)}" data-d="-1">Menos notícias de ${esc(secNome(sec))}</button>`}
    <button type="button" data-nota="${esc(pid)}">Guardar com uma nota</button>
    <button type="button" data-compart="${esc(pid)}">Compartilhar fora do Prumo<span>WhatsApp, e-mail…</span></button>
    <button type="button" data-a2="links" data-pid="${esc(pid)}">Abrir as matérias originais</button>
    <button type="button" data-erro="${esc(pid)}">Achei um erro nesta notícia</button></div><p class="hint">Seguir, silenciar e “menos notícias” só mudam o seu feed.</p>`);
}
function ajustar(tipo,k,d){
  const m=PREF.ajuste[tipo]||(PREF.ajuste[tipo]={});m[k]=Math.max(-3,Math.min(3,(m[k]||0)+d));if(!m[k])delete m[k];
  salvarPrefs();renderPosts();toast(d>0?"Vou mostrar mais disso":"Vou mostrar menos disso");
}
function irPara(el){if(!el)return;const f=()=>el.scrollIntoView({block:"start"});f();requestAnimationFrame(f);setTimeout(f,160);setTimeout(f,420)}
function voltarDoSalto(){const o=JUMPS.pop();if(!o)return;if(o.view!=="feed"){THREAD=o.thread||null;go(o.view,true);if(o.view==="msgs")renderMsgs();else if(o.y)requestAnimationFrame(()=>window.scrollTo(0,o.y))}else{requestAnimationFrame(()=>window.scrollTo(0,o.y||0))}}
function openSnap(pid){
  const pp=pautaById(pid);
  if(pp&&!(PREF.ocultas||[]).includes(secOf(pp))&&!silenciado(pp)&&meusTemasOk(pp)){if(FILTRO!=="tudo"&&!listaFeed().some(x=>x.id===pid)){if(FST>0){voltarH(FST);FST=0}FILTRO="tudo";ssSet("radar-filtro",FILTRO);renderFeed()}
    const origem={view:VIEW,thread:THREAD,y:scrollY,at:Date.now()};if(VIEW!=="feed")go("feed",true);
    if(garantirPost(pid)){if(pushH())JUMPS.push(origem);irPara(document.getElementById("p-"+pid));return}}
  const s=snapById(pid);if(!s){toast("Esta notícia não está mais disponível.");return}
  sheet(s.tag||"Notícia",`<div class="art paper" data-sec="${esc(s.secao||"politica")}">${svgOf(s.imagem)}</div><h3 style="margin:0;font-family:var(--f-display);font-weight:700;letter-spacing:-.01em;font-size:21px;line-height:1.2">${esc(s.titulo)}</h3><p class="lead" style="margin:0">${esc(s.texto)}</p>${arrL(s.links).length?`<ul class="rows">${arrL(s.links).map(l=>`<li><span>${esc(nomeFonte(l.fonte))}</span><a href="${escU(l.url)}" target="_blank" rel="noopener">${esc(l.titulo)}</a></li>`).join("")}</ul>`:""}${S.salvos[pid]?.nota?`<p class="note"><b>Sua nota.</b> ${esc(S.salvos[pid].nota)}</p>`:""}<div class="snapacts"><button type="button" class="link" data-nota="${esc(pid)}">${S.salvos[pid]?.nota?"Editar nota":"Adicionar nota"}</button>${S.salvos[pid]?`<button type="button" class="link" data-tirar="${esc(pid)}">Tirar das guardadas</button>`:""}${Object.entries(S.listas||{}).filter(([,m])=>m&&m[pid]).map(([u])=>`<button type="button" class="link" data-tirarl="${esc(pid)}" data-com="${esc(u)}">Tirar da lista com ${esc(nomeDe(u))}</button>`).join("")}</div>${pp?`<p class="hint">${silenciado(pp)?`Esta notícia está escondida porque o tema “${esc(temaDe(pp))}” está silenciado. Dá para mudar isso nos Ajustes do app.`:(PREF.ocultas||[]).includes(secOf(pp))?`Esta notícia está escondida porque a seção ${esc(secNome(secOf(pp)))} está escondida. Dá para mudar isso nos Ajustes do app.`:`Seu feed está em “Meus temas”, que mostra só o que você segue. Para ver tudo, mude a ordem no filtro do feed.`}</p>`:`<p class="hint">Notícia de uma edição anterior do Prumo.</p>`}`);
}
function abrirNome(...a){
  /* 008 */ const abrirNome$0=function(){if(precisaConta())return;
  sheet("Mudar meu nome",`<p class="hint" style="margin:0;font-size:14.5px">Esse nome aparece para quem segue você: nas curtidas, nos comentários e nas conversas.</p>`,`<form id="nform"><input class="field" id="ntext" maxlength="40" autocomplete="given-name" placeholder="Seu nome" aria-label="Seu nome" value="${esc(S.membros[S.uid]?.nome||"")}"><button class="send" type="submit">Salvar</button></form>`);
  $("#nform").addEventListener("submit",async e=>{e.preventDefault();const n=$("#ntext").value.trim();if(!n)return;closeLayer();const ant=S.membros[S.uid];S.membros[S.uid]={...(ant||{}),nome:n};rerenderAll();
    try{await S.db.doc("pessoas/"+S.uid).set({nome:n});toast("Nome salvo")}catch(err){if(ant)S.membros[S.uid]=ant;rerenderAll();const m=erroAuth(err);toast(/nome/i.test(m)?m:"Não deu para salvar o nome agora.")}});
};
  /* 160 */ const abrirNome$1=function(){const r=abrirNome$0.apply(this,arguments);try{const f=$("#nform"),i=$("#ntext"),b=f&&f.querySelector("[type=submit]");if(!f||!i)return r;
  const h=$("#layer .sheet .sh-b .hint");if(h)h.textContent=h.textContent.replace('no "gostei"',"nas curtidas");
  f.insertAdjacentHTML("afterend",`<p class="erro-t co160-nerr" id="co160nerr" role="alert" hidden></p>`);
  const vale=()=>{const ok=!!i.value.trim();if(b)b.disabled=!ok;if(ok){const e=$("#co160nerr");if(e)e.hidden=true}};i.addEventListener("input",vale);vale();
  f.addEventListener("submit",e=>{if(!i.value.trim()){e.preventDefault();e.stopImmediatePropagation();mostraErro("#co160nerr","Escreva seu nome.");try{i.focus()}catch(_){}}},true)}catch(e){}return r};
  return abrirNome$1.apply(this,a)}
