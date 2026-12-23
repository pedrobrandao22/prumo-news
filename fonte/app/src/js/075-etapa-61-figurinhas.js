/* ---------- Etapa 61: figurinhas ---------- */
ED_VIVOS.push("perg","quiz","cont","slid","link","add");
const ED_FIGS=[["men","@MENÇÃO"],["perg","PERGUNTAS"],["enq","ENQUETE"],["quiz","QUIZ"],["slid","😍 SLIDER"],["cont","CONTAGEM"],["link","🔗 LINK"],["local","📍 LOCAL"],["hash","#HASHTAG"],["add","ADICIONE O SEU"],["selfie","📸 SELFIE"],["nt","📰 NOTÍCIA"],["hora","HORA"]];
edFigs=function(){const ov=document.createElement("div");ov.className="ce-fig";ov.innerHTML=`<div class="ce-figp"><div class="grab"></div><div class="ce-figs">${ED_FIGS.map(([k,n])=>`<button type="button" data-edfig="${k}" class="fg-${k}">${k==="hora"?esc(hhmm(new Date().toISOString()).replace("h",":")):n}</button>`).join("")}</div><div class="ce-emos">${ED_EMOJIS.map(x=>`<button type="button" data-edemo="${x}">${x}</button>`).join("")}</div></div>`;$("#layer .ce").appendChild(ov)};
function edCdTxt(ate){const d=Math.max(0,(+ate||0)-Date.now());if(!d)return "Terminou";const dd=Math.floor(d/864e5),h=Math.floor(d%864e5/36e5),m=Math.floor(d%36e5/6e4),sg=Math.floor(d%6e4/1e3);
  return `<span><b>${String(dd).padStart(2,"0")}</b><small>dias</small></span><span><b>${String(h).padStart(2,"0")}</b><small>horas</small></span><span><b>${String(m).padStart(2,"0")}</b><small>min</small></span><span><b>${String(sg).padStart(2,"0")}</b><small>seg</small></span>`}
function edUrlOk(...a){
  /* 075 */ const edUrlOk$0=function(u){try{const x=new URL(String(u).trim());return x.protocol==="https:"?x.href:""}catch(e){return ""}};
  /* 106 */ const edUrlOk$1=function(u){let s=String(u==null?"":u).trim();if(s&&!/^[a-z][a-z0-9+.-]*:/i.test(s)&&/^[^\s\/@]+\.[a-z]{2,}(?:[\/?#]\S*)?$/i.test(s))s="https://"+s;return edUrlOk$0.call(this,s)};
  return edUrlOk$1.apply(this,a)}
const edDom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return "link"}};
function edFigHTML(...a){
  /* 075 */ const edFigHTML$0=function(e,vivo,x,k){const q=esc(e.q||"");
  if(e.t==="perg")return `<div class="fg-c fg-perg"><b>${q||"Faça uma pergunta"}</b><div class="fg-in">${vivo?`<button type="button" data-usperg="${esc(x.id)}" data-k="${k}">${x.autor===S.uid?`Ver respostas (${usRespostas(x.id,k,e.q).length})`:"Toque para responder"}</button>`:"Toque para responder"}</div></div>`;
  if(e.t==="quiz"){const key=vivo?`us:${x.id}#${k}`:"",mv=vivo?meuVoto(key):undefined,vs=vivo?votosDe(key):{},cont=(e.o||[]).map((_,i)=>Object.values(vs).filter(v=>v===i).length),tot=cont.reduce((a,b)=>a+b,0),res=vivo&&(mv!=null||x.autor===S.uid);
    return `<div class="fg-c fg-quiz"><b>${q||"Pergunta do quiz"}</b>${(e.o||[]).map((o,i)=>`<${vivo?"button type=\"button\"":"span"} class="fg-qo${res?(i===e.c?" certa":mv===i?" errada":""):""}" ${vivo&&x.autor!==S.uid&&mv==null?`data-usquiz="${esc(x.id)}" data-k="${k}" data-i="${i}"`:""}><i>${"ABCD"[i]}</i><span>${esc(o)}</span>${res?`<em>${tot?Math.round(cont[i]/tot*100):0}%</em>`:""}</${vivo?"button":"span"}>`).join("")}${vivo&&x.autor===S.uid?`<small class="fg-qn">${tot===1?"1 resposta":tot+" respostas"}</small>`:""}</div>`}
  if(e.t==="cont"){const lem=vivo&&usLembretes().some(l=>l.id===x.id+"#"+k);return `<div class="fg-c fg-cont"><b>${q||"Contagem"}</b><div class="fg-cd" data-ate="${+e.ate||0}">${edCdTxt(e.ate)}</div>${vivo&&x.autor!==S.uid&&(+e.ate>Date.now())?`<button type="button" class="fg-lem${lem?" on":""}" data-uslem="${esc(x.id)}" data-k="${k}">${lem?"✓ Vamos lembrar você":"🔔 Lembrar"}</button>`:""}</div>`}
  if(e.t==="slid"){const key=vivo?`us:${x.id}#${k}`:"",mv=vivo?meuVoto(key):undefined,vs=vivo?Object.values(votosDe(key)).filter(v=>typeof v==="number"):[],med=vs.length?Math.round(vs.reduce((a,b)=>a+b,0)/vs.length):null;const res=vivo&&(mv!=null||x.autor===S.uid);
    return `<div class="fg-c fg-slid"><b>${q||"O que achou?"}</b><div class="fg-tr${res?" res":""}" ${vivo&&!res?`data-usslid="${esc(x.id)}" data-k="${k}"`:""}><i class="fg-fill" style="width:${res&&mv!=null?mv:0}%"></i><span class="fg-emo" style="left:${res&&mv!=null?mv:0}%">${esc(e.emo||"😍")}</span>${res&&med!=null?`<span class="fg-med" style="left:${med}%" title="Média">${esc(e.emo||"😍")}</span>`:""}</div>${res?`<small>${vs.length} ${vs.length===1?"resposta":"respostas"}${med!=null?` · média ${med}%`:""}</small>`:""}</div>`}
  if(e.t==="link")return `<div class="fg-link" ${vivo?`role="button" data-uslink="${esc(e.url)}"`:""}><i>🔗</i>${esc(e.tit||edDom(e.url)).toUpperCase()}</div>`;
  if(e.t==="local")return `<div class="fg-local"><i>📍</i>${esc(e.tx).toUpperCase()}</div>`;
  if(e.t==="hash")return `<div class="fg-hash">#${esc(String(e.tx).replace(/^#/,"")).toUpperCase()}</div>`;
  if(e.t==="add"){const n=vivo?usAddN(x,k):0;return `<div class="fg-c fg-add"><small>ADICIONE O SEU</small><b>${q||"Mostre o seu"}</b>${vivo?`<button type="button" data-usadd="${esc(x.id)}" data-k="${k}">${x.autor===S.uid?`${n} ${n===1?"pessoa participou":"pessoas participaram"}`:"+ Adicionar o seu"}</button>`:`<span class="fg-addb">+ Adicionar o seu</span>`}</div>`}
  if(e.t==="img")return `<div class="fg-img${e.forma==="circ"?" circ":""}"><img alt="" src="${esc(e.src||"")}"></div>`;
  return ""};
  /* 086 */ const edFigHTML$1=function(e,vivo){if(e&&e.t==="pub")return pubFigHTML(e,vivo);return edFigHTML$0.apply(this,arguments)};
  /* 094 */ const edFigHTML$2=function(e){if(e&&e.t==="img"&&e.ft)return fg2ImgHTML(e);let h=edFigHTML$1.apply(this,arguments);const c=fg2CorN(e);if(c&&h)h=h.replace('class="fg-c ',`class="fg-c fgc-${c} `);return h};
  return edFigHTML$2.apply(this,a)}
/* imagem: local, hashtag e selfie vão "assados" na foto do story */
{const _pe61=edPintaEl;edPintaEl=function(g,e,W,H){if(!["local","hash","img"].includes(e.t))return _pe61.apply(this,arguments);g.save();g.translate(e.x*W,e.y*H);g.rotate((e.r||0)*Math.PI/180);g.scale(e.s||1,e.s||1);
  if(e.t==="img"&&e._img){const d=W*.36;if(e.forma==="circ"){g.beginPath();g.arc(0,0,d/2,0,Math.PI*2);g.closePath();g.save();g.clip();edCover(g,e._img,d,d,1,0,0,-d/2,-d/2);g.restore();g.lineWidth=W*.012;g.strokeStyle="#fff";g.stroke()}}
  else{const px=W*.055,t=e.t==="local"?"📍 "+String(e.tx).toUpperCase():"#"+String(e.tx).replace(/^#/,"").toUpperCase();g.font=`900 ${px}px "Public Sans", sans-serif`;const w=g.measureText(t).width;g.fillStyle="#ffffff";edRR(g,-w/2-px*.45,-px*.8,w+px*.9,px*1.6,px*.35);g.fill();
    if(e.t==="local"){g.fillStyle="#8338ec"}else{const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,"#ff9f1c");gr.addColorStop(1,"#ff3d77");g.fillStyle=gr}g.textAlign="center";g.textBaseline="middle";g.fillText(t,0,px*.04)}
  g.restore()}}
{const _cv61=edCover;}
edItemExtra=(e,o)=>{if(["perg","add"].includes(e.t))o.q=String(e.q||"").slice(0,90);if(e.t==="quiz"){o.q=String(e.q||"").slice(0,90);o.o=(e.o||[]).map(x=>String(x).slice(0,30)).slice(0,4);o.c=+e.c||0}
  if(e.t==="cont"){o.q=String(e.q||"").slice(0,40);o.ate=+e.ate||0}if(e.t==="slid"){o.q=String(e.q||"").slice(0,80);o.emo=String(e.emo||"😍").slice(0,8)}if(e.t==="link"){o.url=edUrlOk(String(e.url||"").slice(0,300));o.tit=String(e.tit||"").slice(0,30)}if(e.t==="add"&&e.ref)o.ref=String(e.ref).slice(0,40);return o};
/* formulários das figurinhas */
function edForm(...a){
  /* 075 */ const edForm$0=function(tit,corpo,ok,el){$("#layer .ce-fig")?.remove();$("#layer .ce-sel")?.remove();const ov=document.createElement("div");ov.className="ce-sel";ov.innerHTML=`<div class="ce-selp"><b>${esc(tit)}</b>${corpo}<div class="ce-selb"><button type="button" class="btn ghost" data-edselx>Cancelar</button><button type="button" class="btn" data-edfok>${el?"Salvar":"Pôr no giro"}</button></div></div>`;
  ED._fok=()=>{const v=ok(ov);if(v===false)return;$("#layer .ce-sel")?.remove();if(el){Object.assign(el,v);edDesenha()}else edAdd(v)};$("#layer .ce").appendChild(ov);setTimeout(()=>ov.querySelector("input")?.focus(),40)};
  /* 094 */ const edForm$1=function(){const r=edForm$0.apply(this,arguments);$("#layer .ce-sel")?.classList.add("fg2-sel");return r};
  return edForm$1.apply(this,a)}
const fv=(ov,id)=>(ov.querySelector("#"+id)?.value||"").trim();
function edFigForm(k,el){const e=el||{};
  if(k==="perg"||k==="add")return edForm(k==="perg"?"Perguntas":"Adicione o seu",`<input class="field" id="fq" maxlength="90" placeholder="${k==="perg"?"Faça uma pergunta…":"Ex.: Mostre seu café da manhã"}" value="${esc(e.q||"")}">`,ov=>({t:k,q:fv(ov,"fq")||(k==="perg"?"Faça uma pergunta":"Mostre o seu"),y:.6}),el);
  if(k==="quiz"){const o=e.o||["",""];return edForm("Quiz",`<input class="field" id="fq" maxlength="90" placeholder="Faça uma pergunta…" value="${esc(e.q||"")}"><p class="ce-selh">Toque na letra da resposta certa.</p>${[0,1,2,3].map(i=>`<div class="fg-qrow"><button type="button" class="fg-ok${(+e.c||0)===i?" on":""}" data-fqc="${i}">${"ABCD"[i]}</button><input class="field" id="fo${i}" maxlength="30" placeholder="${i<2?"Opção "+"ABCD"[i]:"Opção "+"ABCD"[i]+" (opcional)"}" value="${esc(o[i]||"")}"></div>`).join("")}`,
    ov=>{const os=[0,1,2,3].map(i=>fv(ov,"fo"+i));const c=+(ov.querySelector(".fg-ok.on")?.dataset.fqc||0);if(!os[0]||!os[1]){toast("Preencha pelo menos as opções A e B.");return false}if(!os[c]){toast("A resposta certa precisa ter texto.");return false}
      const keep=os.map((x,i)=>[x,i]).filter(x=>x[0]);return {t:"quiz",q:fv(ov,"fq")||"Quiz",o:keep.map(x=>x[0]),c:keep.findIndex(x=>x[1]===c),y:.6}},el)}
  if(k==="cont"){const d=new Date(+e.ate||Date.now()+864e5),pad=n=>String(n).padStart(2,"0");return edForm("Contagem regressiva",`<input class="field" id="fq" maxlength="40" placeholder="Nome da contagem" value="${esc(e.q||"")}"><div class="fg-dt"><input class="field" type="date" id="fd" value="${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}"><input class="field" type="time" id="fh" value="${pad(d.getHours())}:${pad(d.getMinutes())}"></div>`,
    ov=>{const t=new Date(fv(ov,"fd")+"T"+(fv(ov,"fh")||"00:00")).getTime();if(!t||t<Date.now()+60000){toast("Escolha uma data no futuro.");return false}return {t:"cont",q:fv(ov,"fq")||"Contagem",ate:t,y:.6}},el)}
  if(k==="slid")return edForm("Slider de emoji",`<input class="field" id="fq" maxlength="80" placeholder="Faça uma pergunta…" value="${esc(e.q||"")}"><div class="fg-emos">${["😍","😂","🔥","😮","😢","👏","💯","🇧🇷"].map(x=>`<button type="button" data-femo="${x}" class="${(e.emo||"😍")===x?"on":""}">${x}</button>`).join("")}</div>`,
    ov=>({t:"slid",q:fv(ov,"fq")||"O que achou?",emo:ov.querySelector("[data-femo].on")?.dataset.femo||"😍",y:.6}),el);
  if(k==="link")return edForm("Link",`<input class="field" id="fu" type="url" inputmode="url" maxlength="300" placeholder="https://" value="${esc(e.url||"")}"><input class="field" id="ft" maxlength="30" placeholder="Texto do link (opcional)" value="${esc(e.tit||"")}">`,
    ov=>{const u=edUrlOk(fv(ov,"fu"));if(!u){toast("Use um endereço que comece com https://");return false}return {t:"link",url:u,tit:fv(ov,"ft"),y:.7}},el);
  if(k==="local"||k==="hash")return edForm(k==="local"?"Local":"Hashtag",`<input class="field" id="fq" maxlength="40" placeholder="${k==="local"?"Ex.: Rio de Janeiro":"Ex.: eleicoes"}" value="${esc(e.tx||"")}">`,ov=>{const v=fv(ov,"fq").replace(k==="hash"?/[#\s]/g:/^$/,"");if(!v){toast("Escreva algo.");return false}return {t:k,tx:v,y:.3}},el)}
function edSelfie(){$("#layer .ce-fig")?.remove();const ov=document.createElement("div");ov.className="ce-sel ce-selfie";ov.innerHTML=`<div class="ce-selp"><b>Selfie</b><div class="fg-sv"><div class="cam-slot"></div></div><div class="ce-selb"><button type="button" class="btn ghost" data-edselx>Cancelar</button><button type="button" class="btn" data-edselfok>Tirar</button></div></div>`;
  $("#layer .ce").appendChild(ov);ED._selfieF=CAM.f;CAM.f="user";camMonta();camLiga()}
async function edSelfieTira(){const f=await camFoto(400,400);camDesliga();CAM.f=ED._selfieF||"environment";$("#layer .ce-sel")?.remove();if(!f){toast("Não deu para usar a câmera.");return}
  const c=document.createElement("canvas");c.width=400;c.height=400;c.getContext("2d").drawImage(f.img,0,0);const src=c.toDataURL("image/jpeg",.85);const im=new Image();im.src=src;await new Promise(r=>{im.onload=r;im.onerror=r});edAdd({t:"img",forma:"circ",src,_img:im,y:.35,x:.5})}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!$("#layer .ce")||!ED||t.closest("#layer2"))return;let b;const pare=()=>{e.stopPropagation();e.stopImmediatePropagation();e.preventDefault()};
  if(b=t.closest(".ce-fig [data-edfig]")){const k=b.dataset.edfig;if(["perg","add","quiz","cont","slid","link","local","hash"].includes(k)){pare();edFigForm(k);return}if(k==="selfie"){pare();if(!navigator.mediaDevices){toast("Câmera indisponível aqui.");return}edSelfie();return}}
  if(t.closest("[data-edfok]")){pare();ED._fok&&ED._fok();return}
  if(b=t.closest("[data-fqc]")){pare();b.closest(".ce-selp").querySelectorAll("[data-fqc]").forEach(x=>x.classList.toggle("on",x===b));return}
  if(b=t.closest("[data-femo]")){pare();b.parentElement.querySelectorAll("[data-femo]").forEach(x=>x.classList.toggle("on",x===b));return}
  if(t.closest("[data-edselfok]")){pare();edSelfieTira();return}
  if(t.closest(".ce-selfie [data-edselx]")){camDesliga();CAM.f=ED._selfieF||"environment"}},true);
/* ===== no story publicado ===== */
async function votarValor(pid,val){if(precisaConta())return false;pend("votos",pid,val);recalcSoc("votos");try{await gravarMapa("votos/"+S.uid,"itens",pid,val);return true}catch(e){desfazPend("votos",pid);toast("Não deu para registrar agora.");return false}}
function usRespostas(id,k,q){return (S.msgsIn||[]).filter(m=>m.tipo==="resp_story"&&m.pid==="u:"+id&&m.snap&&m.snap.q!=null&&(k==null||(m.snap.k!=null?+m.snap.k===+k:m.snap.q===String(q||"").slice(0,80))))}
function usAddN(x,k){const ref=x.id+"#"+k;return PUB.itens.filter(y=>y.tipo==="story"&&y.estilo&&(y.estilo.itens||[]).some(i=>i.t==="add"&&i.ref===ref)).length}
function usLembretes(){try{return JSON.parse(localStorage.getItem("prumo-lembretes")||"[]")}catch(e){return []}}
{const _ui61=usItensHTML;usItensHTML=function(x){const it=(x.estilo&&x.estilo.itens)||[];const novos=it.map((e,k)=>[e,k]).filter(([e])=>ED_VIVOS.includes(e.t)&&!["enq","nt"].includes(e.t));
  const h=_ui61.call(this,{...x,estilo:{...x.estilo,itens:it.filter(e=>!novos.some(n=>n[0]===e))}});
  return h+novos.map(([e,k])=>`<div class="ce-el us-it us-fg" data-k="${k}" style="left:${(+e.x||.5)*100}%;top:${(+e.y||.5)*100}%;transform:translate(-50%,-50%) rotate(${+e.r||0}deg) scale(${Math.max(.3,Math.min(6,+e.s||1))})">${edFigHTML(e,true,x,k)}</div>`).join("")}}
const usX=b=>pubDe(b.dataset.usperg||b.dataset.usquiz||b.dataset.uslem||b.dataset.usslid||b.dataset.usadd||"");
const usRefaz=x=>{const box=$("#layer .us2-its");if(box&&x)box.innerHTML=usItensHTML(x)};
setInterval(()=>{document.querySelectorAll("#layer .fg-cd[data-ate],#layer2 .fg-cd[data-ate]").forEach(d=>{d.innerHTML=edCdTxt(+d.dataset.ate)})},1000);
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;let b;const pare=()=>{e.stopPropagation();e.preventDefault()};
  if(b=t.closest("#layer [data-usquiz]")){pare();const x=usX(b);if(!x)return;igPausa();const key=`us:${x.id}#${b.dataset.k}`,i=+b.dataset.i,it=x.estilo.itens[+b.dataset.k];votarValor(key,i).then(()=>{usRefaz(x);vibrar(i===it.c?[10,40,10]:30);setTimeout(()=>storyRetoma(),1400)});usRefaz(x);return}
  if(b=t.closest("#layer [data-uslem]")){pare();const x=usX(b);if(!x)return;const id=x.id+"#"+b.dataset.k,it=x.estilo.itens[+b.dataset.k];let ls=usLembretes();if(ls.some(l=>l.id===id))ls=ls.filter(l=>l.id!==id);else ls.push({id,q:it.q,ate:+it.ate,de:x.autor});try{localStorage.setItem("prumo-lembretes",JSON.stringify(ls.slice(-50)))}catch(_){}usRefaz(x);toast(ls.some(l=>l.id===id)?"Vamos lembrar você quando acabar.":"Lembrete desligado.");return}
  if(b=t.closest("#layer [data-uslink]")){pare();const u=edUrlOk(b.dataset.uslink);if(!u)return;igPausa();sheet("Abrir link",`<p class="hint" style="word-break:break-all">${esc(u)}</p><p class="hint">Você vai sair do Prumo para um site de fora.</p>`,`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer" data-close>Abrir</a>`);return}
  if(b=t.closest("#layer [data-usperg]")){pare();const x=usX(b);if(!x)return;const it=x.estilo.itens[+b.dataset.k];igPausa();
    if(x.autor===S.uid){const rs=usRespostas(x.id,+b.dataset.k,it&&it.q);sheet("Respostas",rs.length?`<ul class="fg-rs">${rs.map(m=>`<li>${avatar(m.de)}<div><b>${esc(nomeDe(m.de))}</b><p>${esc(m.texto)}</p></div></li>`).join("")}</ul>`:`<p class="hint">Ainda ninguém respondeu.</p>`);return}
    sheet(it.q||"Pergunta",`<form class="fg-rf" data-usresp="${esc(x.id)}" data-k="${b.dataset.k}"><textarea class="field" maxlength="300" rows="3" placeholder="Escreva sua resposta…" required></textarea><button class="btn" type="submit">Enviar</button><p class="hint">${esc(nomeDe(x.autor))} recebe a resposta nas Conversas.</p></form>`);setTimeout(()=>$("#layer2 .fg-rf textarea")?.focus(),60);return}
  if(b=t.closest("#layer [data-usadd]")){pare();const x=usX(b);if(!x)return;const k=+b.dataset.k,it=x.estilo.itens[k];if(x.autor===S.uid){const ps=PUB.itens.filter(y=>y.tipo==="story"&&(y.estilo?.itens||[]).some(i=>i.t==="add"&&i.ref===x.id+"#"+k));sheet("Adicione o seu",ps.length?`<ul class="fg-rs">${ps.map(y=>`<li>${avatar(y.autor)}<div><b>${esc(nomeDe(y.autor))}</b></div></li>`).join("")}</ul>`:`<p class="hint">Ainda ninguém participou.</p>`);return}
    closeLayer();setTimeout(()=>{criarAbrir("story");if(ED){ED.st.els.push({id:edNid(),t:"add",q:it.q,ref:x.id+"#"+k,x:.5,y:.75,s:.85,r:0});toast("Tire uma foto ou escolha da galeria para participar.")}},120);return}},true);
document.addEventListener("submit",async e=>{const f=e.target.closest&&e.target.closest("[data-usresp]");if(!f)return;e.preventDefault();const x=pubDe(f.dataset.usresp);const it=x&&x.estilo.itens[+f.dataset.k];const tx=f.querySelector("textarea").value.trim();if(!x||!tx)return;
  const ok=await dmEnviar(x.autor,{texto:tx.slice(0,300),pid:"u:"+x.id,snap:{titulo:"Pergunta: "+String(it.q||"").slice(0,80),upub:x.id,story:true,q:String(it.q||"").slice(0,80),k:+f.dataset.k},tipo:"resp_story"},true);
  closeLayer();toast(ok?"Resposta enviada":"Não deu para enviar agora.");setTimeout(()=>storyRetoma(),300)},true);
/* slider de emoji: arrastar */
(function(){let A=null;document.addEventListener("pointerdown",e=>{const tr=e.target.closest&&e.target.closest("#layer [data-usslid]");if(!tr)return;e.stopPropagation();igPausa();A={tr,x:pubDe(tr.dataset.usslid),k:tr.dataset.k,v:0};try{tr.setPointerCapture(e.pointerId)}catch(_){}mv(e)},true);
  const mv=e=>{if(!A)return;const r=A.tr.getBoundingClientRect();A.v=Math.max(0,Math.min(100,Math.round((e.clientX-r.left)/r.width*100)));A.tr.querySelector(".fg-emo").style.left=A.v+"%";A.tr.querySelector(".fg-fill").style.width=A.v+"%";A.tr.querySelector(".fg-emo").style.fontSize=(1+A.v/80)+"em"};
  document.addEventListener("pointermove",e=>{if(A){e.stopPropagation();mv(e)}},true);
  document.addEventListener("pointercancel",()=>{if(!A)return;const a=A;A=null;usRefaz(a.x);if(typeof storyRetoma==="function")setTimeout(()=>storyRetoma(),300)},true);
  document.addEventListener("pointerup",e=>{if(!A)return;e.stopPropagation();const a=A;A=null;if(!a.x)return;votarValor(`us:${a.x.id}#${a.k}`,a.v).then(()=>{usRefaz(a.x);setTimeout(()=>storyRetoma(),1200)});usRefaz(a.x);vibrar(10)},true)})();
/* lembretes de contagens que terminaram */
setInterval(()=>{const ls=usLembretes();const fim=ls.filter(l=>l.ate<=Date.now());if(!fim.length)return;try{localStorage.setItem("prumo-lembretes",JSON.stringify(ls.filter(l=>l.ate>Date.now())))}catch(e){}fim.forEach(l=>toast(`⏰ Acabou: ${l.q||"contagem"}`+(l.de?` (${nomeDe(l.de)})`:"")))},15000);

