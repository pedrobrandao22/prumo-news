/* ---------- Etapa 57: criação no estilo Instagram ---------- */
var ED=null;
const ED_CORES=["#ffffff","#111111","#f2c27b","#ff5a5f","#ff9f1c","#ffd23f","#2ec4b6","#3a86ff","#8338ec","#ff66c4"];
const ED_FONTES=[["classico","Clássico"],["moderno","Moderno"],["forte","Forte"],["maquina","Máquina"],["neon","Neon"]];
const ED_EMOJIS="😀 😂 😍 🥹 😎 🤔 😮 😢 😡 👍 👏 🙌 🔥 ❤️ 💯 🎉 ⚽ 🏆 📰 🗳️ 💸 📈 📉 ☕ 🌧️ ☀️ 🇧🇷 ✅ ❌ ⚠️ 👀 🤝".split(" ");
const ED_FILTROS=[["normal","Normal",{}],["clarendon","Clarendon",{c:.18,s:.22,b:.02,w:-.2}],["gingham","Gingham",{c:-.12,s:-.12,f:.08,w:.2}],["juno","Juno",{c:.1,s:.3,w:.4}],["lark","Lark",{b:.06,s:-.08,c:-.04,w:-.3}],["ludwig","Ludwig",{c:.06,s:-.15,b:.03}],["aden","Aden",{w:.3,s:-.15,b:.05,f:.06}],["valencia","Valencia",{w:.6,f:.05,c:-.04,s:.06}],["moon","Moon",{s:-1,c:.18,b:.04}]];
const edNid=()=>Math.random().toString(36).slice(2,9);
function edImg(blob){return new Promise((ok,no)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>ok({img:im,url:u});im.onerror=()=>no(new Error("foto"));im.src=u})}
async function edCarrega(file,maxL){const b=await pubComprime(file,maxL||2048,0);const {img,url}=await edImg(b);return {blob:b,img,url}}
/* filtro por pixel (o mesmo na prévia e na foto final) */
function edFiltra(c,f,aj){const P=(ED_FILTROS.find(x=>x[0]===f)||ED_FILTROS[0])[2],a=aj||{};const b=(P.b||0)+(a.b||0)/200,ct=(P.c||0)+(a.c||0)/100,sa=(P.s||0)+(a.s||0)/100,w=(P.w||0)+(a.w||0)/50,fa=P.f||0;
  if(!b&&!ct&&!sa&&!w&&!fa)return;const g=c.getContext("2d"),d=g.getImageData(0,0,c.width,c.height),p=d.data,k=1+ct,ks=1+sa;
  for(let i=0;i<p.length;i+=4){let r=p[i]/255,gg=p[i+1]/255,bb=p[i+2]/255;r+=b;gg+=b;bb+=b;r=(r-.5)*k+.5;gg=(gg-.5)*k+.5;bb=(bb-.5)*k+.5;const l=.2126*r+.7152*gg+.0722*bb;r=l+(r-l)*ks;gg=l+(gg-l)*ks;bb=l+(bb-l)*ks;r+=w*.08;bb-=w*.08;
    if(fa){r=fa+r*(1-fa);gg=fa+gg*(1-fa);bb=fa+bb*(1-fa)}p[i]=Math.max(0,Math.min(255,r*255));p[i+1]=Math.max(0,Math.min(255,gg*255));p[i+2]=Math.max(0,Math.min(255,bb*255))}g.putImageData(d,0,0)}
/* desenha a foto com enquadramento (cover + zoom + deslocamento) */
function edCover(...a){
  /* 076 */ const edCover$1=function(g,img,W,H,z,ox,oy,dx,dy){const [iw,ih]=edWH(img),k=Math.max(W/iw,H/ih)*(z||1),w=iw*k,h=ih*k;g.drawImage(img,(dx||0)+(W-w)/2+(ox||0)*W,(dy||0)+(H-h)/2+(oy||0)*H,w,h)};
  return edCover$1.apply(this,a)}

/* ===== abrir ===== */
function edTemAlgo(...a){
  /* 074 */ const edTemAlgo$1=function(){if(!ED)return false;return (ED.st.tx&&String(ED.st.tx.tx||"").trim())||ED.sts.some(edStTem)||ED.po.fotos.length||ED.po.texto.trim()||ED.po.pid};
  return edTemAlgo$1.apply(this,a)}
function edModos(...a){
  /* 077 */ const edModos$1=function(){return `<div class="ce-modos" role="tablist">${[["post","POST"],["story","STORY"]].map(([k,n])=>`<button type="button" role="tab" data-edmodo="${k}" aria-selected="${ED.modo===k}">${n}</button>`).join("")}</div>`};
  /* 093 */ const edModos$2=function(){if(ED&&ED.modo==="story"&&ED.tela==="edit")return "";return edModos$1.apply(this,arguments)};
  return edModos$2.apply(this,a)}
const EDI={x:'<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',aa:'<b class="ce-aa">Aa</b>',fig:'<svg class="ico" viewBox="0 0 24 24"><path d="M14 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h7l7-7V7a4 4 0 0 0-4-4z" /><path d="M14 21v-4a3 3 0 0 1 3-3h4"/><circle cx="9" cy="10" r=".8"/><circle cx="14" cy="10" r=".8"/><path d="M8.5 14.2c1.4 1.3 3.6 1.3 5 0"/></svg>',caneta:'<svg class="ico" viewBox="0 0 24 24"><path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M13.5 7.5l3 3"/></svg>',fundo:'<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',gal:'<svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 2.5-2.5L20 17"/></svg>',vol:'<svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',lixo:'<svg class="ico" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg>',desf:'<svg class="ico" viewBox="0 0 24 24"><path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12"/></svg>'};

/* ===== STORY ===== */
function edStory(...a){
  /* 074 */ const edStory$1=function(el){const st=ED.st,b=st.bg,foto=b.tipo==="foto",lay=b.tipo==="layout",multi=ED.sts.length>1;
  const bgIn=foto?`<img id="ce-bgi" alt="" draggable="false">`:lay?ED_LAYS[b.lay].map((r,i)=>`<div class="ce-cel" style="left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%">${b.cel[i]?`<img alt="" data-ci="${i}" draggable="false">`:""}</div>`).join(""):"";
  const n=ED.envN;
  el.innerHTML=`<div class="ce-palco"><div class="ce-cv" id="ce-cv"><div class="ce-bg" style="background:${foto||lay?"#000":pubFundo(b.g)}">${bgIn}</div><canvas id="ce-draw" class="ce-draw"></canvas><div class="ce-els" id="ce-els"></div><i class="ce-gv" id="ce-gv" hidden></i><i class="ce-gh" id="ce-gh" hidden></i><div class="ce-fn" id="ce-fn"></div>${!st.els.length&&!st.tracos.length&&!foto&&!lay?`<div class="ce-dica">Toque para escrever<br><small>arraste para o lado para trocar a cor</small></div>`:""}<div class="ce-lixo" id="ce-lixo" hidden>${EDI.lixo}</div></div></div>
    <div class="ce-top"><button type="button" class="ce-b" data-edfechar aria-label="Fechar">${EDI.x}</button><span class="sp"></span><button type="button" class="ce-b" data-edsalvar aria-label="Salvar no celular">${EDI.salvar}</button><button type="button" class="ce-b" data-edtexto aria-label="Texto">${EDI.aa}</button><button type="button" class="ce-b" data-edfig aria-label="Figurinhas">${EDI.fig}</button><button type="button" class="ce-b" data-edcaneta aria-label="Desenhar">${EDI.caneta}</button></div>
    ${multi?`<div class="ce-sts">${ED.sts.map((x,i)=>`<button type="button" class="ce-stb${i===ED.si?" on":""}" data-edsti="${i}" aria-label="Giro ${i+1}"><canvas width="54" height="96" data-stt="${i}"></canvas>${i===ED.si?`<i data-edstx="${i}" role="button" aria-label="Tirar este giro">✕</i>`:""}</button>`).join("")}${ED.sts.length<10?`<button type="button" class="ce-stb ce-stm" data-edgal aria-label="Mais fotos">+</button>`:""}</div>`:""}
    <div class="ce-bot"><button type="button" class="ce-gal" data-edgal aria-label="Galeria">${foto?`<img alt="" id="ce-galt">`:EDI.gal}</button><span class="sp"></span>
      ${MA.on?`<button type="button" class="ce-pub ma" data-edpubst="proximos" ${ED.env?"disabled":""} aria-label="Mandar para os Melhores amigos"><i class="ma-ic">★</i><span>Melhores amigos</span></button>`:""}
      <button type="button" class="ce-pub" data-edpubst="amigos" ${ED.env?"disabled":""}>${avatar(S.uid)}<span>${ED.env?(n&&n[1]>1?`Publicando ${Math.min(n[0]+1,n[1])}/${n[1]}…`:"Publicando…"):"Seu giro"}</span><i>›</i></button></div>
    ${edModos()}<input type="file" id="ce-file" accept="image/*,video/*" multiple hidden>`;
  if(foto){$("#ce-galt").src=b.url}edBgSrcs();edEncaixa();edEls();edTracos();edGestos();edArqStory();if(multi)edStThumbs()};
  /* 077 */ const edStory$2=function(el){const b=ED.st.bg;if(b.tipo!=="video")return edStory$1.apply(this,arguments);edStory$1.apply(this,arguments);
  const bg=el.querySelector(".ce-bg");bg.style.background="#000";bg.innerHTML=`<video id="ce-bgv" playsinline loop autoplay preload="auto"></video>`;const v=$("#ce-bgv");v.src=b.url;v.muted=b.mudo||!!ED._mPrev;v.currentTime=b.ini||0;
  v.addEventListener("timeupdate",()=>{if(v.currentTime>=(b.fim||1e9)-.05||v.currentTime<(b.ini||0)-.3)v.currentTime=b.ini||0});v.play().catch(()=>{v.muted=true;ED._mPrev=true;v.play().catch(()=>{})});
  v.addEventListener("loadedmetadata",()=>edBgPos(),{once:true});edBgPos();
  el.querySelector("[data-edsalvar]")?.remove();el.querySelector(".ce-dica")?.remove();
  el.querySelector(".ce-top [data-edtexto]")?.insertAdjacentHTML("beforebegin",`<button type="button" class="ce-b" data-edmudo aria-pressed="${!!b.mudo}" aria-label="${b.mudo?"Ligar o som":"Tirar o som"}">${b.mudo?"🔇":"🔊"}</button><button type="button" class="ce-b ce-trb" data-edtrim aria-label="Cortar o vídeo">✂</button>`);
  const g=el.querySelector("#ce-galt");if(g)g.remove()};
  /* 095 */ const edStory$3=function(el){cfpMarcaSts();return edStory$2.apply(this,arguments)};
  /* 105 */ const edStory$4=function(el){const st=ED&&ED.st;if(st&&st.bg&&st.bg.tipo==="grad")st.bg.g=fc105Sobrio(st.bg.g);const r=edStory$3.apply(this,arguments);
    try{if(st&&st.bg&&st.bg.fc105){const sp=el.querySelector(".ce-top .sp");if(sp&&!el.querySelector("[data-fc105ed]"))sp.insertAdjacentHTML("beforebegin",`<button type="button" class="ce-chip fc105-edc" data-fc105ed>${fc105Svg(FC105_ICO.ed)}Editar cartão</button>`);
        el.querySelector("[data-edsemfoto]")?.remove()}
      fc105Ctx(el)}catch(e){console.error(e)}return r};
  return edStory$4.apply(this,a)}
function edEncaixa(){const cv=$("#ce-cv"),pl=$("#layer .ce-palco");if(!cv||!pl)return;const r=pl.getBoundingClientRect();const w=Math.min(r.width,r.height*9/16);cv.style.width=w+"px";cv.style.height=(w*16/9)+"px";cv.style.setProperty("--bw",w+"px");
  const d=$("#ce-draw");if(d){const k=Math.min(2,devicePixelRatio||1);d.width=Math.round(w*k);d.height=Math.round(w*16/9*k)}edBgPos()}
function edBgPos(...a){
  /* 074 */ const edBgPos$1=function(){const b=ED&&ED.st.bg;if(!b)return;const cv=$("#ce-cv");if(!cv)return;
  if(b.tipo==="foto"){const i=$("#ce-bgi");if(i&&b.img){edLimita(b,cv);edPosImg(i,b,cv)}}
  else if(b.tipo==="layout")cv.querySelectorAll(".ce-bg img[data-ci]").forEach(im=>{const o=b.cel[+im.dataset.ci];if(o)edPosImg(im,o,im.parentElement)})};
  /* 077 */ const edBgPos$2=function(){const b=ED&&ED.st.bg;if(b&&b.tipo==="video"){const v=$("#ce-bgv"),cv=$("#ce-cv");if(v&&cv&&b.img){edLimita(b,cv);edPosImg(v,b,cv)}return}return edBgPos$1.apply(this,arguments)};
  return edBgPos$2.apply(this,a)}
function edElHTML(...a){
  /* 071 */ const edElHTML$0=function(e,vivo){const tr=`left:${e.x*100}%;top:${e.y*100}%;transform:translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})`;let c="";
  if(e.t==="texto")c=`<div class="ce-t f-${e.f} al-${e.al||"c"}${e.fd?" fd"+e.fd:""}" style="--cor:${e.cor}"><span>${esc(e.tx).replace(/\n/g,"<br>")}</span></div>`;
  else if(e.t==="emoji")c=`<div class="ce-emo">${esc(e.tx)}</div>`;
  else if(e.t==="hora")c=`<div class="ce-hora">${esc(e.tx)}</div>`;
  else if(e.t==="men")c=`<div class="ce-men">@${esc(String(nomeDe(e.uid)).toUpperCase())}</div>`;
  else if(e.t==="enq")c=`<div class="ce-enq"><b>${esc(e.q||"Enquete")}</b><div class="ce-eo">${(e.o||[]).map((o,i)=>`<span data-i="${i}">${esc(o)}</span>`).join("")}</div></div>`;
  else if(e.t==="nt"){const p=pautaById(e.pid);c=`<div class="ce-nt"><small style="color:${secCor(p?secOf(p):"politica")}">${esc(p?secNome(secOf(p)):"Notícia")}</small><b>${esc(p?versao(p,lente()).titulo:(e.tit||"Notícia"))}</b><i>Ler a matéria ›</i></div>`}
  return `<div class="ce-el" data-eid="${e.id}" style="${tr}">${c}</div>`};
  /* 074 */ const edElHTML$1=function(e){if(e.t!=="texto")return edElHTML$0.apply(this,arguments);return `<div class="ce-el" data-eid="${e.id}" style="left:${e.x*100}%;top:${e.y*100}%;transform:translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})">${edTxtHTML(e)}</div>`};
  /* 075 */ const edElHTML$2=function(e){const h=edFigHTML(e,false);if(!h)return edElHTML$1.apply(this,arguments);return `<div class="ce-el" data-eid="${e.id}" style="left:${e.x*100}%;top:${e.y*100}%;transform:translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})">${h}</div>`};
  /* 094 */ const edElHTML$3=function(e){let h=edElHTML$2.apply(this,arguments);const c=fg2CorN(e);if(c&&e.t==="enq")h=h.replace('class="ce-enq"',`class="ce-enq fgc-${c}"`);return h};
  return edElHTML$3.apply(this,a)}
function edEls(){const box=$("#ce-els");if(!box)return;box.innerHTML=ED.st.els.map(e=>edElHTML(e)).join("")}
function edPosEl(e){const d=$(`#ce-els [data-eid="${e.id}"]`);if(d)d.style.transform=`translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})`,d.style.left=e.x*100+"%",d.style.top=e.y*100+"%"}
function edTracos(){const c=$("#ce-draw");if(!c)return;const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);edPintaTracos(g,c.width,c.height)}
function edPintaTracos(...a){
  /* 074 */ const edPintaTracos$1=function(g,W,H){ED_TRACOS_DE(g).forEach(t=>{if(t.pts.length<1)return;g.save();g.lineCap=t.mk?"square":"round";g.lineJoin="round";g.lineWidth=t.w*W*(t.mk?1.6:1);g.globalCompositeOperation=t.bor?"destination-out":"source-over";g.strokeStyle=t.cor;if(t.mk)g.globalAlpha=.45;
  if(t.neon){g.shadowColor=t.cor;g.shadowBlur=t.w*W*1.6;g.strokeStyle="#fff"}g.beginPath();t.pts.forEach((p,i)=>i?g.lineTo(p[0]*W,p[1]*H):g.moveTo(p[0]*W,p[1]*H));if(t.pts.length===1)g.lineTo(t.pts[0][0]*W+.1,t.pts[0][1]*H);g.stroke();g.restore()})};
  return edPintaTracos$1.apply(this,a)}
/* gestos no palco: arrastar, pinçar, girar, lixeira; foto de fundo se não pegar num item */
function edGestos(...a){
  /* 074 */ const edGestos$1=function(){const cv=$("#ce-cv");if(!cv)return;const pts=new Map();let G=null;const gv=$("#ce-gv"),gh=$("#ce-gh");
  const xy=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,cx:e.clientX,cy:e.clientY}};
  const base=()=>{const ps=[...pts.values()];if(ps.length<2)return null;const dx=ps[1].cx-ps[0].cx,dy=ps[1].cy-ps[0].cy;return {d:Math.hypot(dx,dy),a:Math.atan2(dy,dx)*180/Math.PI,m:{x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2}}};
  const guias=(x,y)=>{if(gv)gv.hidden=x!==.5;if(gh)gh.hidden=y!==.5};
  cv.addEventListener("pointerdown",e=>{if(ED.env)return;if(ED.st.ferr==="caneta"){edDesenhaIni(e);return}const p=xy(e);pts.set(e.pointerId,p);try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(pts.size===1){const d=e.target.closest(".ce-el"),el=d&&ED.st.els.find(x=>x.id===d.dataset.eid);G={el,t0:Date.now(),p0:p,mov:false,dx:0,dy:0,b:el?{x:el.x,y:el.y,s:el.s||1,r:el.r||0}:{...ED.st.bg}};if(el){ED.st.els.splice(ED.st.els.indexOf(el),1);ED.st.els.push(el);cv.querySelector("#ce-els").appendChild(d)}}
    else if(pts.size===2&&G){G.two=base();G.b2=G.el?{x:G.el.x,y:G.el.y,s:G.el.s||1,r:G.el.r||0}:{...ED.st.bg};G.mov=true;if(G.lixo){G.lixo=false;$("#ce-lixo")?.classList.remove("on")}}});
  cv.addEventListener("pointermove",e=>{if(ED.st.ferr==="caneta"){edDesenhaMove(e);return}if(!pts.has(e.pointerId)||!G)return;const p=xy(e);pts.set(e.pointerId,p);
    if(pts.size===1&&!G.two){const dx=p.x-G.p0.x,dy=p.y-G.p0.y;G.dx=dx;G.dy=dy;if(Math.abs(dx)+Math.abs(dy)>.012)G.mov=true;
      if(G.el&&G.mov){let nx=G.b.x+dx,ny=G.b.y+dy;if(Math.abs(nx-.5)<.015)nx=.5;if(Math.abs(ny-.5)<.012)ny=.5;G.el.x=nx;G.el.y=ny;edPosEl(G.el);guias(nx,ny);
        const lx=$("#ce-lixo");if(lx){lx.hidden=false;const perto=p.y>.86&&Math.abs(p.x-.5)<.14;lx.classList.toggle("on",perto);if(perto&&!G.lixo)vibrar(6);G.lixo=perto}}}
    else if(pts.size>=2&&G.two){const b=base();const k=b.d/G.two.d,da=b.a-G.two.a;
      if(G.el){G.el.s=Math.max(.3,Math.min(6,G.b2.s*k));let r=G.b2.r+da;const rq=Math.round(r/90)*90;if(Math.abs(r-rq)<4)r=rq;G.el.r=r;G.el.x=G.b2.x+(b.m.x-G.two.m.x);G.el.y=G.b2.y+(b.m.y-G.two.m.y);edPosEl(G.el)}
      else if(ED.st.bg.tipo==="foto"||ED.st.bg.tipo==="video"){const bg=ED.st.bg;bg.z=Math.max(1,Math.min(5,G.b2.z*k));bg.ox=G.b2.ox+(b.m.x-G.two.m.x);bg.oy=G.b2.oy+(b.m.y-G.two.m.y);edBgPos()}}});
  const fim=e=>{if(ED.st.ferr==="caneta"){edDesenhaFim(e);return}if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size)return;const g=G;G=null;guias(-1,-1);const lx=$("#ce-lixo");if(lx){lx.hidden=true;lx.classList.remove("on")}if(!g)return;
    if(g.el&&g.lixo){ED.st.els=ED.st.els.filter(x=>x!==g.el);vibrar(10);edEls();return}
    if(!g.el&&!g.two&&g.mov){if(Math.abs(g.dx)>.12&&Math.abs(g.dx)>Math.abs(g.dy)*1.4)edTrocaFiltro(g.dx<0?1:-1);return}
    if(!g.mov&&Date.now()-g.t0<350){ED._abriu=Date.now();const el=g.el;setTimeout(()=>{if(!ED||ED.env||$("#layer .ce-tx,#layer .ce-sel,#layer .ce-fig"))return;edToqueEl(el)},60)}};
  cv.addEventListener("pointerup",fim);cv.addEventListener("pointercancel",fim)};
  return edGestos$1.apply(this,a)}
/* caneta */
function edDesenhaIni(...a){
  /* 071 */ const edDesenhaIni$0=function(e){if(ED._tr)return;ED._trp=e.pointerId;const cv=$("#ce-cv"),r=cv.getBoundingClientRect(),c=ED.st.caneta;ED._tr={cor:c.cor,w:c.w,bor:c.bor,neon:c.neon,pts:[[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]]};ED.st.tracos.push(ED._tr);try{cv.setPointerCapture(e.pointerId)}catch(_){}edTracos()};
  /* 074 */ const edDesenhaIni$1=function(e){const r=edDesenhaIni$0.apply(this,arguments);if(ED._tr&&ED.st.caneta){ED._tr.mk=!!ED.st.caneta.mk;if(ED._tr.mk){ED._tr.neon=false;ED._tr.bor=false}}return r};
  /* 094 */ const edDesenhaIni$2=function(e){const r=edDesenhaIni$1.apply(this,arguments);clearTimeout(FG2_SEG.t);const tr=ED&&ED._tr;if(!tr)return r;FG2_SEG={x:e.clientX,y:e.clientY,tr,
      t:setTimeout(()=>{if(!ED||ED._tr!==tr)return;if(tr.bor){ED.st.tracos=[]}else{tr.pts=[[.5,.5]];tr.w=3;tr.neon=false}ED._tr=null;edTracos();vibrar(15)},600)};return r};
  return edDesenhaIni$2.apply(this,a)}
function edDesenhaMove(...a){
  /* 071 */ const edDesenhaMove$0=function(e){if(!ED._tr||e.pointerId!==ED._trp)return;const r=$("#ce-cv").getBoundingClientRect();ED._tr.pts.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);edTracos()};
  /* 094 */ const edDesenhaMove$1=function(e){if(FG2_SEG.t&&Math.hypot(e.clientX-FG2_SEG.x,e.clientY-FG2_SEG.y)>10){clearTimeout(FG2_SEG.t);FG2_SEG.t=0}return edDesenhaMove$0.apply(this,arguments)};
  return edDesenhaMove$1.apply(this,a)}
function edDesenhaFim(...a){
  /* 071 */ const edDesenhaFim$0=function(e){if(e&&e.pointerId!==ED._trp)return;ED._tr=null};
  /* 094 */ const edDesenhaFim$1=function(e){if(!e||e.pointerId===ED._trp){clearTimeout(FG2_SEG.t);FG2_SEG.t=0}return edDesenhaFim$0.apply(this,arguments)};
  return edDesenhaFim$1.apply(this,a)}
function edCaneta(...a){
  /* 094 */ const edCaneta$1=function(){if(!ED||$("#layer .ce-cn"))return;ED.st.ferr="caneta";const c=ED.st.caneta=ED.st.caneta||{cor:"#ffffff",w:.012,bor:false,neon:false,mk:false};
  const ov=document.createElement("div");ov.className="ce-cn cn2"+(c.bor?" bor":"")+(fg2Anim()?" anim":"");
  ov.innerHTML=`<div class="ce-top"><button type="button" class="ce-b" data-edcndesf aria-label="Desfazer">${EDI.desf}</button><span class="sp"></span>
      <div class="cn2-ferr" role="radiogroup" aria-label="Pincel">${FG2_PEN.map(([k,n,d])=>`<button type="button" class="cn2-f" data-edcnt="${k}" role="radio" aria-checked="${fg2Ferr(c)===k}" aria-label="${n}" title="${n}">${FG2_I(d)}</button>`).join("")}</div>
      <span class="sp"></span><button type="button" class="ce-ok" data-edcnok>Concluído</button></div>
    <div class="cn2-tam" id="cn2-tam" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Espessura" aria-valuemin="4" aria-valuemax="40" aria-valuenow="${Math.round(c.w*1000)}"><svg class="cn2-tr" viewBox="0 0 24 200" preserveAspectRatio="none" aria-hidden="true"><path d="M1.5 4a10.5 3 0 0 1 21 0L13.6 196a1.6 1.6 0 0 1-3.2 0z" vector-effect="non-scaling-stroke"/></svg><i class="cn2-pt" id="cn2-pt"></i></div>
    <i class="cn2-dot" id="cn2-dot" hidden></i>
    ${ED._cnDica?"":`<p class="cn2-dica" id="cn2-dica">Segure no giro para pintar o fundo</p>`}
    <div class="ce-cores">${ED_CORES.map(x=>`<button type="button" data-edcncor="${x}" style="background:${x}" aria-label="Cor ${x}" aria-pressed="${x===c.cor}"></button>`).join("")}</div>`;
  $("#layer .ce").appendChild(ov);$("#layer .ce").classList.add("desenhando");if(!ED._cnDica){ED._cnDica=1;setTimeout(()=>{const d=$("#cn2-dica");if(d)d.classList.add("some")},3200)}
  fg2TamPos();fg2Tam()};
  return edCaneta$1.apply(this,a)}
/* texto */
function edTexto(...a){
  /* 074 */ const edTexto$1=function(el){if($("#layer .ce-tx"))return;const novo=!el;const e=el||{id:edNid(),t:"texto",tx:"",f:"classico",cor:"#ffffff",al:"c",fd:0,tam:1,an:"",x:.5,y:.42,s:1,r:0};
  const anN=(ED_ANIMS.find(a=>a[0]===(e.an||""))||ED_ANIMS[0])[1];
  const ov=document.createElement("div");ov.className="ce-tx";ov.innerHTML=`<div class="ce-top"><button type="button" class="ce-b" data-edtxal aria-label="Alinhamento">${e.al==="e"?"⇤":e.al==="d"?"⇥":"≡"}</button><button type="button" class="ce-b ce-fd" data-edtxfd data-fd="${e.fd||0}" aria-label="Fundo do texto"><b class="ce-aa">A</b></button><button type="button" class="ce-b ce-anb${e.an?" on":""}" data-edtxan aria-label="Animação: ${esc(anN)}"><b>✦</b></button><span class="sp"></span><button type="button" class="ce-ok" data-edtxok>Concluir</button></div>
    <input type="range" class="ce-tam" id="ce-tam" min="50" max="260" value="${Math.round((e.tam||1)*100)}" aria-label="Tamanho do texto">
    <div class="ce-txm"><div class="ce-t f-${e.f} al-${e.al}${e.fd?" fd"+e.fd:""}" style="--cor:${e.cor};--tam:${e.tam||1}"><textarea id="ce-txa" rows="1" maxlength="220" aria-label="Texto do giro" placeholder="Escreva…">${esc(e.tx)}</textarea></div></div>
    <div class="ce-anl" id="ce-anl" ${e.an?"":"hidden"}>${esc(anN)}</div>
    <div class="ce-fts">${ED_FONTES.map(([k,n])=>`<button type="button" class="ce-chip f-${k}${k===e.f?" on":""}" data-edtxf="${k}">${n}</button>`).join("")}</div>
    <div class="ce-cores">${ED_CORES.map(x=>`<button type="button" data-edtxcor="${x}" style="background:${x}" aria-pressed="${x===e.cor}"></button>`).join("")}</div>`;
  const cvw=$("#ce-cv")?.clientWidth;if(cvw)ov.style.setProperty("--bw",cvw+"px");
  ED.st.tx=e;ED.st.txNovo=novo;$("#layer .ce").appendChild(ov);$("#layer .ce").classList.add("tx-on");if(!novo)$(`#ce-els [data-eid="${e.id}"]`)?.classList.add("editando");
  const ta=$("#ce-txa");const auto=()=>{ta.style.height="auto";ta.style.height=ta.scrollHeight+"px"};ta.addEventListener("input",()=>{e.tx=ta.value;auto();if(typeof menSugere==="function")menSugere(ta)});
  $("#ce-tam").addEventListener("input",ev=>{e.tam=ev.target.value/100;$("#layer .ce-tx .ce-t")?.style.setProperty("--tam",e.tam);auto()});
  setTimeout(()=>{auto();ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length)}catch(_){}},30)};
  /* 093 */ const edTexto$2=function(){const r=edTexto$1.apply(this,arguments);edTxIcones();return r};
  return edTexto$2.apply(this,a)}
function edTextoOk(...a){
  /* 071 */ const edTextoOk$0=function(){const e=ED.st.tx;if(!e)return;e.tx=String(e.tx||"").trim();if(e.tx){if(ED.st.txNovo)ED.st.els.push(e)}else ED.st.els=ED.st.els.filter(x=>x!==e);delete e._velho;ED.st.tx=null;$("#layer .ce-tx")?.remove();$("#layer .ce")?.classList.remove("tx-on");if(typeof menFecha==="function")menFecha();edDesenha()};
  /* 093 */ const edTextoOk$1=function(){const x=ED&&ED.st&&ED.st.tx,novo=ED&&ED.st&&ED.st.txNovo;const r=edTextoOk$0.apply(this,arguments);try{if(x&&novo&&ED&&ED.st.els.includes(x))edPop(x.id)}catch(e){}return r};
  return edTextoOk$1.apply(this,a)}
function edTxRefaz(...a){
  /* 071 */ const edTxRefaz$0=function(){const e=ED.st.tx,box=$("#layer .ce-tx .ce-t");if(!e||!box)return;box.className=`ce-t f-${e.f} al-${e.al}${e.fd?" fd"+e.fd:""}`;box.style.setProperty("--cor",e.cor);
  document.querySelectorAll("#layer .ce-tx [data-edtxf]").forEach(b=>b.classList.toggle("on",b.dataset.edtxf===e.f));document.querySelectorAll("#layer .ce-tx [data-edtxcor]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.edtxcor===e.cor)));
  const fdb=$("#layer [data-edtxfd]");if(fdb)fdb.dataset.fd=e.fd||0;const al=$("#layer [data-edtxal]");if(al)al.textContent=e.al==="e"?"⇤":e.al==="d"?"⇥":"≡";$("#ce-txa")?.focus()};
  /* 074 */ const edTxRefaz$1=function(){const r=edTxRefaz$0.apply(this,arguments);const e=ED.st.tx;if(!e)return r;const box=$("#layer .ce-tx .ce-t");if(box)box.style.setProperty("--tam",e.tam||1);
  const an=(ED_ANIMS.find(a=>a[0]===(e.an||""))||ED_ANIMS[0]);const l=$("#ce-anl");if(l){l.hidden=!e.an;l.textContent=an[1];l.classList.remove("on");void l.offsetWidth;l.classList.add("on")}$("#layer [data-edtxan]")?.classList.toggle("on",!!e.an);return r};
  /* 093 */ const edTxRefaz$2=function(){const r=edTxRefaz$1.apply(this,arguments);edTxIcones(PQ._lbl);PQ._lbl=null;return r};
  return edTxRefaz$2.apply(this,a)}
/* figurinhas */
function edFigs(...a){
  /* 094 */ const edFigs$2=function(){if(!ED||$("#layer .ce-fig"))return;const hora=esc(hhmm(new Date().toISOString()).replace("h",":"));
  const ov=document.createElement("div");ov.className="ce-fig fg2"+(fg2Anim()?" anim":"");
  ov.innerHTML=`<div class="ce-figp" role="dialog" aria-label="Figurinhas"><div class="grab"></div>
    <label class="fg2-busca">${FG2_I(FG2_ICO.busca)}<input id="ce-figq" type="search" placeholder="Buscar figurinhas e emojis" autocomplete="off" enterkeyhint="search" aria-label="Buscar figurinhas"></label>
    <div class="ce-figs fg2-chips">${FG2_FIGS.map(([k,n,b])=>`<button type="button" data-edfig="${k}" class="fg2-c fg2-k-${k}" data-busca="${esc(norm(n+" "+b))}">${FG2_I(FG2_ICO[k])}<span>${k==="hora"?hora:esc(n)}</span></button>`).join("")}</div>
    <p class="fg2-h" id="fg2-hemo">Emojis</p><div class="ce-emos fg2-emos">${FG2_EMOJIS.map(([x,b])=>`<button type="button" data-edemo="${x}" data-busca="${esc(b)}" aria-label="${esc(b.split(" ")[0])}">${x}</button>`).join("")}</div>
    <p class="fg2-nada" id="fg2-nada" hidden>Nada encontrado</p></div>`;
  $("#layer .ce").appendChild(ov);
  $("#ce-figq").addEventListener("input",e=>{const n=norm(e.target.value).trim();let vc=0,ve=0;
    ov.querySelectorAll("[data-busca]").forEach(b=>{const v=!n||b.dataset.busca.includes(n);b.hidden=!v;if(v){if(b.dataset.edemo)ve++;else vc++}});
    $("#fg2-hemo").hidden=!ve;ov.querySelector(".fg2-chips").hidden=!vc;$("#fg2-nada").hidden=!!(vc||ve)})};
  /* 102 */ const edFigs$3=function(){const r=edFigs$2.apply(this,arguments);try{const box=$("#layer .ce-fig .fg2-chips");if(!box||box.querySelector(".cn102-fh"))return r;
  if(!box.querySelector('[data-edfig="ind"]')){const nt=box.querySelector('[data-edfig="nt"]');const h=`<button type="button" data-edfig="ind" class="fg2-c fg2-k-ind" data-busca="${esc(norm("Indicador numero grafico dolar selic ipca inflacao juros economia dado"))}">${FG2_I(CN102_ICO.ind)}<span>Indicador</span></button>`;if(nt)nt.insertAdjacentHTML("afterend",h);else box.insertAdjacentHTML("beforeend",h)}
  const lk=box.querySelector('[data-edfig="link"] span');if(lk)lk.textContent="Fonte / link";const lb=box.querySelector('[data-edfig="link"]');if(lb)lb.dataset.busca+=" fonte origem materia";
  const nb=box.querySelector('[data-edfig="nt"]');if(nb)nb.classList.add("cn102-fnt");
  const usados=new Set();CN102_TRAY.forEach(([tit,ks])=>{const bs=ks.map(k=>box.querySelector(`[data-edfig="${k}"]`)).filter(Boolean);if(!bs.length)return;const hd=document.createElement("p");hd.className="cn102-fh";hd.textContent=tit;box.appendChild(hd);bs.forEach(b=>{box.appendChild(b);usados.add(b)})});
  [...box.querySelectorAll("[data-edfig]")].filter(b=>!usados.has(b)).forEach(b=>box.appendChild(b));
  const q=$("#ce-figq");if(q)q.addEventListener("input",()=>{const v=!!q.value.trim();box.querySelectorAll(".cn102-fh").forEach(h=>h.hidden=v)})}catch(e){}return r};
  /* 105 */ const edFigs$4=function(){const r=edFigs$3.apply(this,arguments);try{const q=$("#ce-figq");if(q)q.placeholder="Buscar figurinhas"}catch(e){}return r};
  return edFigs$4.apply(this,a)}
function edAdd(...a){
  /* 071 */ const edAdd$0=function(e){ED.st.els.push({id:edNid(),x:.5,y:.5,s:1,r:0,...e});$("#layer .ce-fig")?.remove();$("#layer .ce-sel")?.remove();edDesenha()};
  /* 093 */ const edAdd$1=function(e){try{if(ED&&ED.st&&e){const [x,y]=edLivre(e.x==null?.5:e.x,e.y==null?.5:e.y,ED.st.els);e={...e,x:+x.toFixed(4),y:+y.toFixed(4)}}}catch(_){}
  const n0=ED&&ED.st?ED.st.els.length:0;const r=edAdd$0.call(this,e);try{if(ED&&ED.st&&ED.st.els.length>n0)edPop(ED.st.els[ED.st.els.length-1].id)}catch(_){}return r};
  /* 094 */ const edAdd$2=function(e){const o={x:.5,y:.5,...e};let n=0;
  while(n++<6&&ED&&ED.st.els.some(x=>Math.abs((+x.x||0)-o.x)<.14&&Math.abs((+x.y||0)-o.y)<.1)){o.y+=.12;if(o.y>.84)o.y=.2}
  return edAdd$1.call(this,o)};
  /* 100 */ const edAdd$3=function(e){const alvo=[e&&e.x!=null&&isFinite(+e.x)?+e.x:.5,e&&e.y!=null&&isFinite(+e.y)?+e.y:.5];const st=ED&&ED.st,n0=st?st.els.length:0;
  const r=edAdd$2.apply(this,arguments);try{if(ED&&ED.st===st&&st&&st.els.length>n0)ca100Coloca(st.els[st.els.length-1],alvo)}catch(_){}return r};
  /* 115 */ const edAdd$4=function(e){try{if(e&&typeof e==="object"&&e.y==null&&rb115NoCartao())e={...e,y:RB115_Y_CARTAO}}catch(_){}return edAdd$3.call(this,e)};
  return edAdd$4.apply(this,a)}
function edEnquete(el){const e=el||{t:"enq",q:"",o:["Sim","Não"]};const ov=document.createElement("div");ov.className="ce-sel";ov.innerHTML=`<div class="ce-selp"><b>Enquete</b><input class="field" id="ce-eq" maxlength="80" placeholder="Faça uma pergunta…" value="${esc(e.q||"")}"><input class="field" id="ce-e0" maxlength="24" value="${esc(e.o[0]||"Sim")}"><input class="field" id="ce-e1" maxlength="24" value="${esc(e.o[1]||"Não")}"><div class="ce-selb"><button type="button" class="btn ghost" data-edselx>Cancelar</button><button type="button" class="btn" data-edenqok>${el?"Salvar":"Pôr no giro"}</button></div></div>`;
  ED.st.enqEd=el||null;$("#layer .ce-fig")?.remove();$("#layer .ce").appendChild(ov);setTimeout(()=>$("#ce-eq")?.focus(),40)}
function edLista(...a){
  /* 071 */ const edLista$0=function(tit,itens,attr){const ov=document.createElement("div");ov.className="ce-sel";ov.innerHTML=`<div class="ce-selp"><b>${esc(tit)}</b><input class="field" id="ce-lq" type="search" placeholder="Buscar" autocomplete="off"><ul class="ce-lis">${itens.map(([v,h])=>`<li><button type="button" ${attr}="${esc(v)}">${h}</button></li>`).join("")||`<li class="hint">Nada por aqui</li>`}</ul><div class="ce-selb"><button type="button" class="btn ghost" data-edselx>Cancelar</button></div></div>`;
  $("#layer .ce-fig")?.remove();$("#layer .ce").appendChild(ov);$("#ce-lq").addEventListener("input",e=>{const n=norm(e.target.value).trim();ov.querySelectorAll(".ce-lis li").forEach(li=>li.hidden=!!n&&!norm(li.textContent).includes(n))})};
  /* 094 */ const edLista$1=function(){const r=edLista$0.apply(this,arguments);$("#layer .ce-sel")?.classList.add("fg2-sel");return r};
  return edLista$1.apply(this,a)}
const edListaNoticias=attr=>edLista("Notícia",ordenadas(visiveis()).slice(0,60).map(p=>[p.id,`<small style="color:${secCor(secOf(p))}">${esc(secNome(secOf(p)))}</small><b>${esc(versao(p,lente()).titulo)}</b>`]),attr);
const edListaAmigos=(attr,tit)=>edLista(tit||"Mencionar",amigosL().map(u=>[u,`${avatar(u)}<b>${esc(nomeDe(u))}</b>`]),attr);
/* exporta o story como imagem 1080×1920 */
function edLinhas(g,tx,max){const out=[];String(tx).split("\n").forEach(par=>{const ws=par.split(" ");let l="";
    ws.forEach(w=>{const t=l?l+" "+w:w;if(g.measureText(t).width<=max){l=t;return}if(l){out.push(l);l=""}
      if(g.measureText(w).width<=max){l=w;return}let p="";for(const ch of w){if(g.measureText(p+ch).width>max&&p){out.push(p);p=ch}else p+=ch}l=p});out.push(l)});return out}
function edFonte(...a){
  /* 071 */ const edFonte$0=function(f,px){return f==="moderno"?`italic 600 ${px}px Newsreader, Georgia, serif`:f==="forte"?`900 ${px}px "Public Sans", system-ui, sans-serif`:f==="maquina"?`500 ${px}px "Courier New", ui-monospace, monospace`:`700 ${px}px "Public Sans", system-ui, sans-serif`};
  /* 105 */ const edFonte$1=function(f,px){return f==="jornal"?`600 ${px}px Newsreader, Georgia, serif`:edFonte$0.apply(this,arguments)};
  return edFonte$1.apply(this,a)}
function edRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function edPintaEl(...a){
  /* 071 */ const edPintaEl$0=function(g,e,W,H){g.save();g.translate(e.x*W,e.y*H);g.rotate((e.r||0)*Math.PI/180);g.scale(e.s||1,e.s||1);
  if(e.t==="texto"){const px=W*.075,tx=e.f==="forte"?String(e.tx).toUpperCase():e.tx;g.font=edFonte(e.f,px);const ls=edLinhas(g,tx,W*.8-px*.25),lh=px*1.25,h=ls.length*lh;g.textBaseline="middle";
    const al=e.al==="e"?"left":e.al==="d"?"right":"center";g.textAlign=al;const mw=Math.max(...ls.map(l=>g.measureText(l).width));const x0=al==="left"?-mw/2:al==="right"?mw/2:0;
    ls.forEach((l,i)=>{const y=-h/2+lh*(i+.5),w=g.measureText(l).width;if(e.fd){const bx=al==="left"?x0:al==="right"?x0-w:-w/2;g.fillStyle=e.fd===1?e.cor:"rgba(0,0,0,.55)";edRR(g,bx-px*.25,y-lh/2,w+px*.5,lh,px*.22);g.fill()}
      g.fillStyle=e.fd===1?(e.cor==="#ffffff"||e.cor==="#ffd23f"||e.cor==="#f2c27b"?"#111111":"#ffffff"):e.cor;if(e.f==="neon"){g.shadowColor=e.cor;g.shadowBlur=px*.5;g.fillStyle="#ffffff"}else if(!e.fd){g.shadowColor="rgba(0,0,0,.35)";g.shadowBlur=px*.25}g.fillText(l,x0,y);g.shadowBlur=0})}
  else if(e.t==="emoji"){g.font=`${W*.16}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(e.tx,0,0)}
  else if(e.t==="hora"){const px=W*.07;g.font=`800 ${px}px "Public Sans", sans-serif`;const w=g.measureText(e.tx).width;g.fillStyle="#ffffff";edRR(g,-w/2-px*.45,-px*.75,w+px*.9,px*1.5,px*.35);g.fill();g.fillStyle="#111";g.textAlign="center";g.textBaseline="middle";g.fillText(e.tx,0,px*.04)}
  else if(e.t==="men"){const px=W*.06,t="@"+String(nomeDe(e.uid)).toUpperCase();g.font=`900 ${px}px "Public Sans", sans-serif`;const w=g.measureText(t).width;g.fillStyle="#ffffff";edRR(g,-w/2-px*.45,-px*.8,w+px*.9,px*1.6,px*.35);g.fill();g.fillStyle="#c2185b";g.textAlign="center";g.textBaseline="middle";g.fillText(t,0,px*.04)}
  g.restore()};
  /* 074 */ const edPintaEl$1=function(g,e,W,H){if(e.t==="texto")return edPintaTexto(g,e,W,H);return edPintaEl$0.apply(this,arguments)};
  /* 075 */ const edPintaEl$2=function(g,e,W,H){if(!["local","hash","img"].includes(e.t))return edPintaEl$1.apply(this,arguments);g.save();g.translate(e.x*W,e.y*H);g.rotate((e.r||0)*Math.PI/180);g.scale(e.s||1,e.s||1);
  if(e.t==="img"&&e._img){const d=W*.36;if(e.forma==="circ"){g.beginPath();g.arc(0,0,d/2,0,Math.PI*2);g.closePath();g.save();g.clip();edCover(g,e._img,d,d,1,0,0,-d/2,-d/2);g.restore();g.lineWidth=W*.012;g.strokeStyle="#fff";g.stroke()}}
  else{const px=W*.055,t=e.t==="local"?"📍 "+String(e.tx).toUpperCase():"#"+String(e.tx).replace(/^#/,"").toUpperCase();g.font=`900 ${px}px "Public Sans", sans-serif`;const w=g.measureText(t).width;g.fillStyle="#ffffff";edRR(g,-w/2-px*.45,-px*.8,w+px*.9,px*1.6,px*.35);g.fill();
    if(e.t==="local"){g.fillStyle="#8338ec"}else{const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,"#ff9f1c");gr.addColorStop(1,"#ff3d77");g.fillStyle=gr}g.textAlign="center";g.textBaseline="middle";g.fillText(t,0,px*.04)}
  g.restore()};
  /* 094 */ const edPintaEl$3=function(g,e,W,H){if(!(e&&e.t==="img"&&e.ft))return edPintaEl$2.apply(this,arguments);if(!e._img)return;
  const [w0,h0]=fg2ImgTam(e),w=w0*W,h=h0*W,f=FG2_FORMAS.includes(e.forma)?e.forma:"rr",p=fg2ImgPath(f,w,h);
  g.save();g.translate(e.x*W,e.y*H);g.rotate((e.r||0)*Math.PI/180);g.scale(e.s||1,e.s||1);
  g.save();g.shadowColor="rgba(0,0,0,.32)";g.shadowBlur=W*.03;g.shadowOffsetY=W*.008;g.fillStyle="#000";g.fill(p);g.restore();
  g.save();g.clip(p);const iw=e._img.naturalWidth||e._img.width,ih=e._img.naturalHeight||e._img.height,k=Math.max(w/iw,h/ih);g.drawImage(e._img,-iw*k/2,-ih*k/2,iw*k,ih*k);g.restore();g.restore()};
  /* 106 */ const edPintaEl$4=function(g,e){if(!FOCO_LIGADO||!g||!e||!["local","men"].includes(e.t))return edPintaEl$3.apply(this,arguments);
  const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"fillStyle");try{Object.defineProperty(g,"fillStyle",{configurable:true,get(){return d.get.call(g)},set(v){d.set.call(g,typeof v==="string"&&edPintaEl$T106[v.toLowerCase()]||v)}})}catch(x){return edPintaEl$3.apply(this,arguments)}
  try{return edPintaEl$3.apply(this,arguments)}finally{delete g.fillStyle}};
  return edPintaEl$4.apply(this,a)}
function edExportaStory(...a){
  /* 074 */ const edExportaStory$1=async function(st0,tudo){const st=st0||ED.st;const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),b=st.bg;
  try{await Promise.all(st.els.filter(e=>e.t==="texto").map(e=>document.fonts.load(edFonte(e.f,40),e.tx)).concat([document.fonts.load('900 40px "Public Sans"'),document.fonts.load('800 40px "Public Sans"')]));await document.fonts.ready}catch(e){}
  if(b.tipo==="foto"){g.fillStyle="#000";g.fillRect(0,0,W,H);edCover(g,b.img,W,H,b.z,b.ox,b.oy)}
  else if(b.tipo==="layout"){g.fillStyle="#000";g.fillRect(0,0,W,H);ED_LAYS[b.lay].forEach((r,i)=>{const o=b.cel[i];if(!o)return;g.save();g.beginPath();g.rect(r[0]*W,r[1]*H,r[2]*W,r[3]*H);g.clip();g.translate(r[0]*W,r[1]*H);edCover(g,o.img,r[2]*W,r[3]*H,o.z||1,o.ox||0,o.oy||0);g.restore()});}
  else{const f=PUB_FUNDOS[(+b.g||0)%PUB_FUNDOS.length],gr=g.createLinearGradient(W*.2,0,W*.8,H);gr.addColorStop(0,f[0]);gr.addColorStop(1,f[1]);g.fillStyle=gr;g.fillRect(0,0,W,H)}
  if(b.f&&b.f!=="normal"&&b.tipo!=="grad")edFiltra(c,b.f,{});
  const d=document.createElement("canvas");d.width=W;d.height=H;ED_TRACOS_ST=st;try{edPintaTracos(d.getContext("2d"),W,H)}finally{ED_TRACOS_ST=null}g.drawImage(d,0,0);
  st.els.filter(e=>tudo?!ED_VIVOS.includes(e.t):edAssa(e)).forEach(e=>edPintaEl(g,e,W,H));
  return edJpeg(c)};
  /* 077 */ const edExportaStory$2=async function(st0,tudo){const st=st0||ED.st;if(st.bg.tipo!=="video")return edExportaStory$1.apply(this,arguments);const b=st.bg;
  try{await Promise.all(st.els.filter(e=>e.t==="texto").map(e=>document.fonts.load(edFonte(e.f,40),e.tx)));await document.fonts.ready}catch(e){}
  const c=await vidQuadro(b,b.ini||0,1080,1920,b);c.getContext("2d").drawImage(edOverlayCanvas(st,1080,1920,tudo),0,0);return edJpeg(c)};
  /* 095 */ const edExportaStory$3=async function(st0,tudo){const st=st0||ED.st,b=st&&st.bg;if(!b||b.tipo!=="foto"||!b.cont)return edExportaStory$2.apply(this,arguments);
  try{await Promise.all(st.els.filter(e=>e.t==="texto").map(e=>document.fonts.load(edFonte(e.f,40),e.tx)).concat([document.fonts.load('900 40px "Public Sans"'),document.fonts.load('800 40px "Public Sans"')]));await document.fonts.ready}catch(e){}
  const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),[a,z]=cfpCores(b),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,z);g.fillStyle=gr;g.fillRect(0,0,W,H);
  let src=b.img;if(b.f&&b.f!=="normal"){const [iw,ih]=edWH(b.img),k=Math.min(1,2400/Math.max(iw,ih)),s=document.createElement("canvas");s.width=Math.round(iw*k);s.height=Math.round(ih*k);s.getContext("2d").drawImage(b.img,0,0,s.width,s.height);edFiltra(s,b.f,{});src=s}
  cfpDesenhaCont(g,src,W,H,b);g.drawImage(edOverlayCanvas(st,W,H,tudo),0,0);return edJpeg(c)};
  /* 100 */ const edExportaStory$4=async function(st0,tudo){const st=st0||ED.st,b=st&&st.bg;if(!b||b.tipo!=="foto"||!b.cont||!b.img)return edExportaStory$3.apply(this,arguments);
  try{await Promise.all(st.els.filter(e=>e.t==="texto").map(e=>document.fonts.load(edFonte(e.f,40),e.tx)).concat([document.fonts.load('900 40px "Public Sans"'),document.fonts.load('800 40px "Public Sans"')]));await document.fonts.ready}catch(e){}
  const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");ca100Pinta(g,b,W,H);
  let src=b.img;if(b.f&&b.f!=="normal"){const [iw,ih]=edWH(b.img),k=Math.min(1,2400/Math.max(iw,ih)),s=document.createElement("canvas");s.width=Math.round(iw*k);s.height=Math.round(ih*k);s.getContext("2d").drawImage(b.img,0,0,s.width,s.height);edFiltra(s,b.f,{});src=s}
  cfpDesenhaCont(g,src,W,H,b);g.drawImage(edOverlayCanvas(st,W,H,tudo),0,0);return edJpeg(c)};
  /* 105 */ const edExportaStory$5=function(st){FC105_ST=st||(ED&&ED.st)||null;return edExportaStory$4.apply(this,arguments)};
  return edExportaStory$5.apply(this,a)}
function edPublicaStory(...a){
  /* 074 */ const edPublicaStory$1=async function(pub){if(!ED||ED.env)return;const lista=ED.sts.filter(edStTem);if(!lista.length){toast("Tire uma foto, escreva algo ou ponha uma figurinha.");return}
  if(pub==="proximos"&&!MA.set.size){edMaLista(true);return}
  if(ED.st.tx)edTextoOk();ED.env=true;ED._pubq=pub==="proximos"?"proximos":"amigos";const ed0=ED;ED.envN=[0,lista.length];edDesenha();const feitos=[];let erro=false;
  for(const st of lista){const fotos=[];try{const blob=await edExportaStory(st);fotos.push(await pubSobe(blob));const at=Date.now();
      const nt=st.els.find(e=>e.t==="nt"),texto=st.els.filter(e=>e.t==="texto").map(e=>e.tx).join(" · ").slice(0,300);
      const row={autor:S.uid,tipo:"story",at,expira:at+86400000,texto,fotos,pid:nt?nt.pid:null,snap:nt?pubSnap(nt.pid):null,estilo:{v:2,itens:edItens(st)}};if(st.bg.tipo==="video")await edVidStory(st,row,fotos);if(MA.on)row.publico=pub==="proximos"?"proximos":"amigos";
      const r=await SB.from("publicacoes").insert(row).select("id");if(r.error)throw r.error;const id=r.data&&r.data[0]&&r.data[0].id;PUB.itens.unshift({...row,id});PUB.urls[fotos[0]]={u:URL.createObjectURL(blob),exp:Date.now()+3600e3};
      const men=[...new Set(st.els.filter(e=>e.t==="men").map(e=>e.uid).concat(typeof mencionados==="function"?mencionados(texto):[]))].filter(u=>S.amigos.has(u)&&(pub!=="proximos"||MA.set.has(u)));
      if(id&&men.length)Promise.all(men.map(u=>dmEnviar(u,{texto:"Mencionou você no giro",pid:"u:"+id,snap:{titulo:"Giro de "+nomeDe(S.uid),upub:id,story:true},tipo:"mencao"},true)));
      feitos.push(st);ED.envN[0]++;if(ED===ed0&&lista.length>1){const sp=$("#layer [data-edpubst='"+((ED&&ED._pubq)||"amigos")+"'] > span:not(.av)");if(sp)sp.textContent=`Publicando ${Math.min(ED.envN[0]+1,lista.length)}/${lista.length}…`}}
    catch(e){if(fotos.length)try{await SB.storage.from("fotos").remove(fotos)}catch(_){}if(st._vp){try{await SB.storage.from("videos").remove([st._vp])}catch(_){}st._vp=null}erro=true;break}}
  pubRedesenha();setTimeout(pubCarregar,1500);
  if(erro){if(ED===ed0){ED.sts=ED.sts.filter(x=>!feitos.includes(x));if(!ED.sts.length)ED.sts=[edNovoSt()];ED.si=0;ED.st=ED.sts[0];ED.env=false;edDesenha()}toast(feitos.length?`${feitos.length} publicado(s); o resto não foi. Tente de novo.`:"Não deu para publicar. Tente de novo.");return}
  const aqui=ED===ed0&&$("#layer .ce");ED=null;if(aqui){closeLayer._ok=true;closeLayer()}toast(feitos.length>1?`${feitos.length} stories publicados. Somem em 24 horas.`:pub==="proximos"?"Giro publicado para os Melhores amigos.":"Giro publicado. Some em 24 horas.");vibrar(10)};
  /* 080 */ const edPublicaStory$2=async function(pub){if(!ED||ED.env)return edPublicaStory$1.apply(this,arguments);if(ED.st.tx)edTextoOk();let aviso=false;
  for(let i=0;i<ED.sts.length;i++){const r=edCabe(ED.sts[i]);if(r==="demais"){ED.si=i;ED.st=ED.sts[i];edDesenha();toast(ED.st.els.filter(e=>!edAssa(e)||e.t==="men").length>10?"Este giro tem figurinhas demais. Tire algumas (até 10 tocáveis).":"Este giro ficou grande demais para salvar. Tire uma figurinha ou encurte os textos.");return}if(r==="ok-mudou")aviso=true}
  if(aviso)toast("Algumas animações de texto viraram texto fixo para caber no giro.");return edPublicaStory$1.apply(this,arguments)};
  /* 105 */ const edPublicaStory$3=async function(){if(!ED||!SB||!(ED.sts||[ED.st]).some(s=>s&&s.bg&&s.bg.fc105))return edPublicaStory$2.apply(this,arguments);
    const _from=SB.from;SB.from=function(tb){const q=_from.apply(this,arguments);if(tb==="publicacoes"&&q&&typeof q.insert==="function"&&!q._fc105){const ins=q.insert;q._fc105=1;q.insert=function(row){try{const c=FC105_ST&&FC105_ST.bg&&FC105_ST.bg.fc105;
      if(c)(Array.isArray(row)?row:[row]).forEach(r=>{if(r&&r.tipo==="story"&&!String(r.texto||"").trim())r.texto=fc105Alt(c)})}catch(e){}return ins.apply(this,arguments)}}return q};
    try{return await edPublicaStory$2.apply(this,arguments)}finally{SB.from=_from}};
  return edPublicaStory$3.apply(this,a)}

/* ===== POST ===== */
function edPvPos(){const i=$("#ce-pvi"),f=ED&&ED.po.fotos[ED.po.cur];if(!i||!f)return;edPosImg(i,f,$("#ce-pv"))}
function edGestosPv(){const pv=$("#ce-pv");if(!pv)return;const pts=new Map();let G=null;const xy=e=>{const r=pv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,cx:e.clientX,cy:e.clientY}};
  const dist=()=>{const p=[...pts.values()];return p.length<2?0:Math.hypot(p[1].cx-p[0].cx,p[1].cy-p[0].cy)};
  pv.addEventListener("pointerdown",e=>{pts.set(e.pointerId,xy(e));try{pv.setPointerCapture(e.pointerId)}catch(_){}const f=ED.po.fotos[ED.po.cur];G={p0:xy(e),b:{...f},d0:dist()}});
  pv.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId)||!G)return;const p=xy(e);pts.set(e.pointerId,p);const f=ED.po.fotos[ED.po.cur];
    if(pts.size===1){f.ox=G.b.ox+(p.x-G.p0.x);f.oy=G.b.oy+(p.y-G.p0.y)}else{if(!G.d0){G.d0=dist();G.b={...f}}f.z=Math.max(1,Math.min(5,G.b.z*dist()/G.d0))}
    edLimita(f,pv);edPvPos()});
  const fim=e=>{pts.delete(e.pointerId);if(!pts.size)G=null;else G={p0:[...pts.values()][0],b:{...ED.po.fotos[ED.po.cur]},d0:0}};pv.addEventListener("pointerup",fim);pv.addEventListener("pointercancel",fim)}
let ED_FT=0;

/* ===== cliques do editor ===== */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!$("#layer .ce")||!ED)return;if(t.closest("#layer2"))return;let b;const st=ED.st,P=ED.po;
  const pare=()=>{e.stopPropagation();e.preventDefault()};ED._volta=0;
  if(ED.env){pare();toast("Publicando…");return}
  if(b=t.closest("[data-edmodo]")){pare();if(!ED.env){ED.modo=b.dataset.edmodo;edDesenha()}return}
  if(t.closest("[data-edfechar]")){pare();edFechar();return}
  if(t.closest("[data-edgal]")){pare();const f=$("#ce-file");if(f){f.multiple=ED.modo==="story"&&ED.tela!=="lay";f.click()}return}
  if(t.closest("[data-edsemfoto]")){pare();st.bg={tipo:"grad",g:Math.floor(Math.random()*PUB_FUNDOS.length)};edDesenha();return}
  if(t.closest("[data-edfundo]")){pare();st.bg.g=((+st.bg.g||0)+1)%PUB_FUNDOS.length;edDesenha();return}
  if(t.closest("[data-edtexto]")){pare();edTexto(null);return}
  if(t.closest("[data-edfig]")&&!t.closest(".ce-fig")){pare();edFigs();return}
  if(t.closest("[data-edcaneta]")){pare();edCaneta();return}
  if(t.closest("[data-edpubst]")){pare();edPublicaStory(t.closest("[data-edpubst]").dataset.edpubst);return}
  /* texto */
  if(b=t.closest("[data-edtxf]")){pare();st.tx.f=b.dataset.edtxf;edTxRefaz();return}
  if(b=t.closest("[data-edtxcor]")){pare();st.tx.cor=b.dataset.edtxcor;edTxRefaz();return}
  if(t.closest("[data-edtxal]")){pare();st.tx.al=st.tx.al==="c"?"e":st.tx.al==="e"?"d":"c";edTxRefaz();return}
  if(t.closest("[data-edtxfd]")){pare();st.tx.fd=((st.tx.fd||0)+1)%3;edTxRefaz();return}
  if(t.closest("[data-edtxok]")){pare();edTextoOk();return}
  if(t.matches(".ce-tx,.ce-txm")&&Date.now()-(ED._abriu||0)>500){pare();edTextoOk();return}
  /* caneta */
  if(b=t.closest("[data-edcncor]")){pare();st.caneta.cor=b.dataset.edcncor;st.caneta.bor=false;document.querySelectorAll("#layer [data-edcncor]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#layer [data-edcnbor]")?.classList.remove("on");return}
  if(t.closest("[data-edcnbor]")){pare();st.caneta.bor=!st.caneta.bor;t.closest("[data-edcnbor]").classList.toggle("on",st.caneta.bor);return}
  if(t.closest("[data-edcnneon]")){pare();st.caneta.neon=!st.caneta.neon;t.closest("[data-edcnneon]").classList.toggle("on",st.caneta.neon);return}
  if(t.closest("[data-edcndesf]")){pare();st.tracos.pop();edTracos();return}
  if(t.closest("[data-edcnok]")){pare();st.ferr=null;$("#layer .ce-cn")?.remove();$("#layer .ce").classList.remove("desenhando");edDesenha();return}
  /* figurinhas */
  if(b=t.closest("[data-edemo]")){pare();edAdd({t:"emoji",tx:b.dataset.edemo,x:.3+Math.random()*.4,y:.3+Math.random()*.3});return}
  if(b=t.closest(".ce-fig [data-edfig]")){pare();const k=b.dataset.edfig;if(k==="hora")edAdd({t:"hora",tx:hhmm(new Date().toISOString()).replace("h",":"),y:.3});else if(k==="enq")edEnquete(null);else if(k==="nt")edListaNoticias("data-edntsel");else if(k==="men"){if(!amigosL().length){toast("Você ainda não tem amigos no Prumo.");return}edListaAmigos("data-edmensel")}return}
  if(t.closest(".ce-fig")&&!t.closest(".ce-figp")){pare();$("#layer .ce-fig")?.remove();return}
  if(t.closest("[data-edselx]")){pare();$("#layer .ce-sel")?.remove();return}
  if(t.closest("[data-edenqok]")){pare();const q=$("#ce-eq").value.trim()||"Enquete",o=[$("#ce-e0").value.trim()||"Sim",$("#ce-e1").value.trim()||"Não"];if(st.enqEd){st.enqEd.q=q;st.enqEd.o=o;$("#layer .ce-sel")?.remove();edDesenha()}else edAdd({t:"enq",q,o,y:.62});return}
  if(b=t.closest("[data-edntsel]")){pare();const p=pautaById(b.dataset.edntsel);edAdd({t:"nt",pid:b.dataset.edntsel,tit:p?versao(p,lente()).titulo:"",y:.68,s:.9});return}
  if(b=t.closest("[data-edmensel]")){pare();edAdd({t:"men",uid:b.dataset.edmensel,y:.25});return}
  /* post */
  if(t.closest("[data-edpgal]")){pare();$("#ce-pfile")?.click();return}
  if(b=t.closest("[data-edtira]")){pare();P.fotos.splice(+b.dataset.edtira,1);P.cur=Math.max(0,Math.min(P.cur,P.fotos.length-1));edDesenha();return}
  if(b=t.closest("[data-edcur]")){pare();P.cur=+b.dataset.edcur;edDesenha();return}
  if(t.closest("[data-edar]")){pare();P.arEsc=true;P.ar=P.ar==="4:5"?"1:1":P.ar==="1:1"?"orig":"4:5";edDesenha();return}
  if(t.closest("[data-edav]")){pare();P.passo=P.passo==="fotos"?(P.fotos.length?"filtros":"detalhes"):"detalhes";edDesenha();return}
  if(b=t.closest("[data-edvolta]")){pare();P.passo=b.dataset.edvolta;edDesenha();return}
  if(t.closest("[data-edsotexto]")){pare();P.passo="detalhes";edDesenha();setTimeout(()=>$("#ce-leg")?.focus(),60);return}
  if(t.closest("[data-edsont]")){pare();edListaNoticias("data-edpnt");return}
  if(b=t.closest("[data-edpnt]")){pare();P.pid=b.dataset.edpnt;$("#layer .ce-sel")?.remove();if(P.passo==="fotos"&&!P.fotos.length)P.passo="detalhes";edDesenha();return}
  if(t.closest("[data-edsemnt]")){pare();P.pid=null;edDesenha();return}
  if(t.closest("[data-edmarcar]")){pare();edMarcar();return}
  if(b=t.closest("[data-edmarca]")){pare();const u=b.dataset.edmarca;const i=P.marcados.indexOf(u);if(i>=0)P.marcados.splice(i,1);else P.marcados.push(u);b.setAttribute("aria-pressed",String(i<0));return}
  if(t.closest("[data-edmarcaok]")){pare();$("#layer .ce-sel")?.remove();edDesenha();return}
  if(b=t.closest("[data-edfn]")){pare();P.cur=(P.cur+(+b.dataset.edfn)+P.fotos.length)%P.fotos.length;edDesenha();return}
  if(b=t.closest("[data-edaba]")){pare();P.aba=b.dataset.edaba;edDesenha();return}
  if(b=t.closest("[data-edflt]")){pare();P.fotos[P.cur].f=b.dataset.edflt;document.querySelectorAll("#layer [data-edflt]").forEach(x=>x.classList.toggle("on",x===b));edPrevFiltro();return}
  if(t.closest("[data-edpubpo]")){pare();edPublicaPost();return}},true);
document.addEventListener("input",e=>{const r=e.target.closest&&e.target.closest("#layer [data-edaj]");if(!r||!ED)return;const f=ED.po.fotos[ED.po.cur];f.aj[r.dataset.edaj]=+r.value;const i=$("#ce-aj-"+r.dataset.edaj);if(i)i.textContent=r.value;edPrevFiltro()});
function edMarcar(){const P=ED.po,am=amigosL();if(!am.length){toast("Você ainda não tem amigos no Prumo.");return}const ov=document.createElement("div");ov.className="ce-sel";
  ov.innerHTML=`<div class="ce-selp"><b>Marcar pessoas</b><div class="pick dm-pick">${am.map(u=>`<button type="button" data-edmarca="${esc(u)}" aria-pressed="${P.marcados.includes(u)}">${avatar(u)}<span>${esc(nomeDe(u))}</span><i class="dm-ck" aria-hidden="true"></i></button>`).join("")}</div><div class="ce-selb"><button type="button" class="btn" data-edmarcaok>Concluir</button></div></div>`;$("#layer .ce").appendChild(ov)}
function edFechar(...a){
  /* 071 */ const edFechar$0=function(){if(ED&&ED.env){toast("Publicando…");return}if(edTemAlgo()){const b=$("#layer [data-edfechar]");if(b&&!b.classList.contains("conf")){b.classList.add("conf");b.innerHTML="Descartar?";setTimeout(()=>{if(b.isConnected){b.classList.remove("conf");b.innerHTML=EDI.x}},2500);return}}ED=null;closeLayer._ok=true;closeLayer()};
  /* 076 */ const edFechar$1=function(){if(ED&&!ED.env&&ED.po&&(ED.modo==="post"||ED.po.fotos.length)&&(ED.modo!=="post"||edTemAlgo())&&ED.po.fotos.length+ED.po.texto.trim().length>0){if($("#layer .ce-sel.ce-sair"))return;const ov=document.createElement("div");ov.className="ce-sel ce-sair";
    ov.innerHTML=`<div class="ce-selp"><b>Salvar como rascunho?</b><p class="ce-selh">O rascunho fica guardado neste aparelho para você continuar depois.</p><button type="button" class="btn" data-edrsalva>Salvar rascunho</button><button type="button" class="btn ghost ce-desc" data-edrdesc>Descartar</button><button type="button" class="btn ghost" data-edselx>Continuar editando</button></div>`;$("#layer .ce").appendChild(ov);return}
  return edFechar$0.apply(this,arguments)};
  return edFechar$1.apply(this,a)}
addEventListener("resize",()=>{if($("#layer .ce-st")||$("#ce-cv")){edEncaixa();edTracos()}});

/* ===== ver o story novo (imagem + enquete/notícia/menção tocáveis) ===== */
function usItensHTML(...a){
  /* 071 */ const usItensHTML$0=function(x){const it=(x.estilo&&x.estilo.itens)||[];let ne=0;return it.map((e,k)=>{const tr=`left:${e.x*100}%;top:${e.y*100}%;transform:translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})`;
  if(e.t==="enq"){const n=ne++,key=n?"us:"+x.id+"#e"+n:"us:"+x.id,vs=votosDe(key),mv=meuVoto(key),tot=Object.keys(vs).length+(mv!=null&&!(S.uid in vs)?1:0),cont=[0,1].map(i=>Object.values(vs).filter(v=>v===i).length+(mv===i&&!(S.uid in vs)?1:0));const res=mv!=null||x.autor===S.uid;
    return `<div class="ce-el us-it" style="${tr}"><div class="ce-enq us-enq${res?" res":""}"><b>${esc(e.q||"")}</b><div class="ce-eo">${(e.o||[]).map((o,i)=>`<button type="button" data-usvoto="${esc(x.id)}" data-n="${n}" data-i="${i}" class="${mv===i?"meu":""}" style="--p:${tot?Math.round(cont[i]/tot*100):0}%"><span>${esc(o)}</span>${res?`<i>${tot?Math.round(cont[i]/tot*100):0}%</i>`:""}</button>`).join("")}</div>${x.autor===S.uid?`<small>${tot} ${tot===1?"voto":"votos"}</small>`:""}</div></div>`}
  if(e.t==="nt"){const p=pautaById(e.pid),sn=!p&&x.snap&&(!x.pid||x.pid===e.pid)?x.snap:null;return `<div class="ce-el us-it" style="${tr}"><button type="button" class="ce-nt" ${p?`data-stmat="${esc(e.pid)}"`:sn?`data-stsnap="${esc(x.id)}"`:`data-stfora`}><small style="color:${secCor(p?secOf(p):(sn&&sn.secao)||"politica")}">${esc(p?secNome(secOf(p)):sn&&sn.secao?secNome(sn.secao):"Notícia")}</small><b>${esc(p?versao(p,lente()).titulo:(sn&&sn.titulo)||"Notícia")}</b><i>Ler a matéria ›</i></button></div>`}
  if(e.t==="men")return `<div class="ce-el us-it us-menh" style="${tr}"><button type="button" class="ce-men us-menb" ${e.uid!==S.uid&&S.amigos.has(e.uid)?`data-conversa="${esc(e.uid)}"`:""} aria-label="${esc(nomeDe(e.uid))}">@${esc(String(nomeDe(e.uid)).toUpperCase())}</button></div>`;return ""}).join("")};
  /* 074 */ const usItensHTML$1=function(x){const it=(x.estilo&&x.estilo.itens)||[];const txs=it.filter(e=>e.t==="texto");if(!txs.length)return usItensHTML$0.apply(this,arguments);
  return usItensHTML$0.call(this,{...x,estilo:{...x.estilo,itens:it.filter(e=>e.t!=="texto")}})+txs.map(e=>`<div class="ce-el us-it us-tx" style="left:${e.x*100}%;top:${e.y*100}%;transform:translate(-50%,-50%) rotate(${e.r||0}deg) scale(${e.s||1})">${edTxtHTML({...e,f:String(e.f||"classico").replace(/[^a-z]/g,""),cor:/^#[0-9a-f]{6}$/i.test(e.cor||"")?e.cor:"#ffffff",al:String(e.al||"c").replace(/[^a-z]/g,""),an:String(e.an||"").replace(/[^a-z]/g,""),fd:+e.fd||0,tam:Math.max(.5,Math.min(2.6,+e.tam||1))})}</div>`).join("")};
  /* 075 */ const usItensHTML$2=function(x){const it=(x.estilo&&x.estilo.itens)||[];const novos=it.map((e,k)=>[e,k]).filter(([e])=>ED_VIVOS.includes(e.t)&&!["enq","nt"].includes(e.t));
  const h=usItensHTML$1.call(this,{...x,estilo:{...x.estilo,itens:it.filter(e=>!novos.some(n=>n[0]===e))}});
  return h+novos.map(([e,k])=>`<div class="ce-el us-it us-fg" data-k="${k}" style="left:${(+e.x||.5)*100}%;top:${(+e.y||.5)*100}%;transform:translate(-50%,-50%) rotate(${+e.r||0}deg) scale(${Math.max(.3,Math.min(6,+e.s||1))})">${edFigHTML(e,true,x,k)}</div>`).join("")};
  /* 079 */ const usItensHTML$3=function(x){try{pubLimpa(x)}catch(e){return ""}return usItensHTML$2.apply(this,arguments)};
  /* 094 */ const usItensHTML$4=function(x){const it=(x&&x.estilo&&x.estilo.itens)||[];if(!it.some(e=>e&&e.t==="enq"&&((Array.isArray(e.o)&&e.o.length>2)||fg2CorN(e))))return usItensHTML$3.apply(this,arguments);
  let ne=0;const meus=[];const it2=it.map(e=>{if(e&&e.t==="enq"){meus.push([e,ne++]);return {t:"_enq",x:.5,y:.5,s:1,r:0}}return e});
  const h=usItensHTML$3.call(this,{...x,estilo:{...x.estilo,itens:it2}});return h+meus.map(([e,n])=>fg2EnqVivo(x,e,n)).join("")};
  return usItensHTML$4.apply(this,a)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#layer [data-usvoto]");if(!b)return;e.stopPropagation();const id=b.dataset.usvoto,i=+b.dataset.i,n=+b.dataset.n||0,key=n?"us:"+id+"#e"+n:"us:"+id;const x=pubDe(id);if(!x||x.autor===S.uid||meuVoto(key)!=null)return;
  if(typeof igPausa==="function")igPausa();Promise.resolve(votar(key,i)).then(()=>{const box=$("#layer .us2-its");if(box)box.innerHTML=usItensHTML(x);setTimeout(()=>{if(typeof storyRetoma==="function")storyRetoma()},900)});setTimeout(()=>{const box=$("#layer .us2-its");if(box)box.innerHTML=usItensHTML(x)},60)},true);

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#layer .story [data-conversa]");if(!b)return;e.stopPropagation();const u=b.dataset.conversa;closeLayer();setTimeout(()=>abrirConversa(u),60)},true);
/* ===== post novo no Feed: formato, local e marcados ===== */

