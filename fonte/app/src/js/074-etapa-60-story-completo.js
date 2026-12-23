/* ---------- Etapa 60: story completo ---------- */
var CAM={s:null,sf:null,f:"environment",erro:null,flash:false,pedido:0};
var MA={on:null,set:new Set(),uid:null};
const ED_LAYS={"2v":[[0,0,1,.5],[0,.5,1,.5]],"2h":[[0,0,.5,1],[.5,0,.5,1]],"3":[[0,0,1,1/3],[0,1/3,1,1/3],[0,2/3,1,1/3]],"4":[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],"6":[[0,0,.5,1/3],[.5,0,.5,1/3],[0,1/3,.5,1/3],[.5,1/3,.5,1/3],[0,2/3,.5,1/3],[.5,2/3,.5,1/3]]};
const ED_LAYO=["2v","2h","3","4","6"];
const ED_ANIMS=[["","Sem animação"],["digitar","Digitar"],["surgir","Surgir"],["pulsar","Pulsar"],["onda","Onda"]];
var ED_VIVOS=["enq","nt"];
Object.assign(EDI,{vira:'<svg class="ico" viewBox="0 0 24 24"><path d="M4 9a8 8 0 0 1 14-3l2 2"/><path d="M20 4v4h-4"/><path d="M20 15a8 8 0 0 1-14 3l-2-2"/><path d="M4 20v-4h4"/></svg>',flash:'<svg class="ico" viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',lay:'<svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 4v16M4 12h8"/></svg>',salvar:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/></svg>'});
function edNovoSt(){return {bg:{tipo:"grad",g:Math.floor(Math.random()*PUB_FUNDOS.length)},els:[],tracos:[],ferr:null}}
function edStTem(st){return st.els.length||st.tracos.length||st.bg.tipo!=="grad"}
function edJpeg(c,max){max=max||980000;return (async()=>{let b=null;for(const q of [.86,.8,.72,.64,.56,.48]){b=await new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(new Error("img")),"image/jpeg",q));if(b.size<=max)return b}return b})()}

/* abrir: o story começa na câmera */

/* ===== câmera ===== */
function camLiga(...a){
  /* 074 */ const camLiga$0=async function(){const v=$("#ce-video");if(!v)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){camErro("sem");return}
  if(CAM.s&&CAM.sf===CAM.f&&CAM.s.getVideoTracks().some(t=>t.readyState==="live")){v.srcObject=CAM.s;v.play().catch(()=>{});return}
  camDesliga();const pedido=CAM.pedido=Date.now();
  try{const vq={facingMode:{ideal:CAM.f},width:{ideal:1920},height:{ideal:1080}};let st;try{st=await navigator.mediaDevices.getUserMedia({video:vq,audio:CAM.mic!==false})}catch(e1){if(CAM.mic===false||e1&&e1.name==="NotFoundError"&&!/audio/i.test(e1.message||""))throw e1;CAM.mic=false;st=await navigator.mediaDevices.getUserMedia({video:vq,audio:false})}
    if(pedido!==CAM.pedido||!ED||!(ED.modo==="story"&&(ED.tela!=="edit"||$("#layer .ce-selfie")))){st.getTracks().forEach(t=>t.stop());return}
    CAM.s=st;CAM.sf=CAM.f;CAM.erro=null;const vv=$("#ce-video");if(vv){vv.srcObject=st;vv.play().catch(()=>{})}const m=$("#cam-msg");if(m)m.hidden=true}
  catch(e){if(pedido===CAM.pedido)camErro(e&&e.name)}};
  /* 096 */ const camLiga$1=async function(){const r=await camLiga$0.apply(this,arguments);try{rcZoomUI()}catch(e){}return r};
  /* 155 */ const camLiga$2=async function(){const r=await camLiga$1.apply(this,arguments);try{cr155Cam()}catch(e){}return r};
  return camLiga$2.apply(this,a)}
function camErro(...a){
  /* 074 */ const camErro$0=function(n){CAM.erro=n||"erro";const m=$("#cam-msg");if(!m)return;m.hidden=false;const bloq=n==="NotAllowedError"||n==="SecurityError";
  m.innerHTML=`<b>${bloq?"Câmera bloqueada":"Câmera indisponível"}</b><span>${bloq?"Libere a câmera para o Prumo nos ajustes do navegador, ou use a galeria.":`Use uma foto da galeria ou o modo ${typeof FOCO_LIGADO!=="undefined"&&FOCO_LIGADO?"Livre":"Criar"}.`}</span><button type="button" class="ce-chip on" data-edgal>Abrir a galeria</button>`};
  /* 155 */ const camErro$1=function(){const r=camErro$0.apply(this,arguments);try{cr155Cam()}catch(e){}return r};
  return camErro$1.apply(this,a)}
function camMonta(){const sl=$("#layer .cam-slot");if(!sl)return;if(!CAM.v){CAM.v=document.createElement("video");CAM.v.id="ce-video";CAM.v.muted=true;CAM.v.playsInline=true;CAM.v.autoplay=true;CAM.v.setAttribute("playsinline","");CAM.v.setAttribute("muted","")}
  CAM.v.classList.toggle("esp",CAM.f==="user");sl.appendChild(CAM.v);if(CAM.v.srcObject)CAM.v.play().catch(()=>{})}
function camDesliga(){CAM.pedido=0;if(CAM.v){try{CAM.v.pause()}catch(e){}CAM.v.srcObject=null}if(CAM.s){CAM.s.getTracks().forEach(t=>{try{t.stop()}catch(e){}});CAM.s=null;CAM.sf=null}}
async function camFoto(W,H){const v=$("#ce-video");if(!v)return null;for(let i=0;i<30&&!v.videoWidth;i++)await sleepMs(50);if(!v.videoWidth)return null;
  if(CAM.flash){if(CAM.f==="user"){const fl=document.createElement("div");fl.className="cam-tela";document.body.appendChild(fl);await sleepMs(260);setTimeout(()=>fl.remove(),120)}
    else{const tr=CAM.s&&CAM.s.getVideoTracks()[0];try{if(tr&&tr.getCapabilities&&tr.getCapabilities().torch){await tr.applyConstraints({advanced:[{torch:true}]});await sleepMs(350);setTimeout(()=>tr.applyConstraints({advanced:[{torch:false}]}).catch(()=>{}),200)}}catch(e){}}}
  const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");if(CAM.f==="user"){g.translate(W,0);g.scale(-1,1)}
  const vw=v.videoWidth,vh=v.videoHeight,k=Math.max(W/vw,H/vh);g.drawImage(v,(W-vw*k)/2,(H-vh*k)/2,vw*k,vh*k);
  const b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.92));if(!b)return null;const {img,url}=await edImg(b);vibrar(8);return {blob:b,img,url}}
const sleepMs=ms=>new Promise(r=>setTimeout(r,ms));
function edCamTela(el){
  el.innerHTML=`<div class="ce-palco"><div class="ce-cv ce-cam" id="ce-cv"><div class="cam-slot"></div><div class="cam-msg" id="cam-msg" hidden></div></div></div>
    <div class="ce-top"><button type="button" class="ce-b" data-edfechar aria-label="Fechar">${EDI.x}</button><span class="sp"></span><button type="button" class="ce-b ce-flb" data-edflash aria-pressed="${CAM.flash}" aria-label="Flash">${EDI.flash}</button></div>
    <div class="ce-rail"><button type="button" data-edcriar><b class="ce-aa">Aa</b><span>Criar</span></button><button type="button" data-edlayout>${EDI.lay}<span>Layout</span></button></div>
    <div class="ce-cbot"><button type="button" class="ce-gal" data-edgal aria-label="Galeria">${EDI.gal}</button><button type="button" class="ce-shut" data-edfoto aria-label="Tirar foto"><i></i></button><button type="button" class="ce-b ce-vira" data-edvira aria-label="Virar a câmera">${EDI.vira}</button></div>
    ${edModos()}<input type="file" id="ce-file" accept="image/*,video/*" multiple hidden>`;
  camMonta();edEncaixa();edArqStory();if(CAM.erro&&CAM.erro!=="NotReadableError")camErro(CAM.erro);camLiga()}
/* ===== layout ===== */
function edLayTela(el){const b=ED.st.bg,cs=ED_LAYS[b.lay],cheio=b.cel.every(Boolean);
  el.innerHTML=`<div class="ce-palco"><div class="ce-cv ce-lay" id="ce-cv">${cs.map((r,i)=>`<div class="ce-cel${i===b.ativa?" on":""}" data-edcel="${i}" style="left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%">${b.cel[i]?`<img alt="" data-ci="${i}">${i===b.ativa?`<i class="ce-celx" data-edcelx="${i}" role="button" aria-label="Tirar a foto">✕</i>`:""}`:i===b.ativa?`<div class="cam-slot"></div>`:`<span>+</span>`}</div>`).join("")}<div class="cam-msg" id="cam-msg" hidden></div></div></div>
    <div class="ce-top"><button type="button" class="ce-b" data-edlaysai aria-label="Sair do Layout">${EDI.x}</button><span class="sp"></span><button type="button" class="ce-b ce-flb" data-edflash aria-pressed="${CAM.flash}" aria-label="Flash">${EDI.flash}</button></div>
    <div class="ce-rail"><button type="button" data-edgrade><i class="ce-gr g${b.lay}"></i><span>Grade</span></button><button type="button" class="on" data-edlaysai>${EDI.lay}<span>Layout</span></button></div>
    <div class="ce-cbot"><button type="button" class="ce-gal" data-edgal aria-label="Galeria">${EDI.gal}</button>${cheio?`<button type="button" class="ce-shut ok" data-edlayok aria-label="Pronto"><i>✓</i></button>`:`<button type="button" class="ce-shut" data-edfoto aria-label="Tirar foto"><i></i></button>`}<button type="button" class="ce-b ce-vira" data-edvira aria-label="Virar a câmera">${EDI.vira}</button></div>
    ${edModos()}<input type="file" id="ce-file" accept="image/*" hidden>`;
  el.querySelectorAll("img[data-ci]").forEach(im=>{im.src=b.cel[+im.dataset.ci].url});camMonta();edEncaixa();edArqStory();if(!b.cel[b.ativa]&&!cheio)camLiga();else if(cheio)camDesliga()}
function edLayProxima(){const b=ED.st.bg;const i=b.cel.findIndex(x=>!x);b.ativa=i<0?b.ativa:i}
/* ===== arquivos da galeria ===== */
function edArqStory(){const f=$("#ce-file");if(!f)return;f.addEventListener("change",async e=>{const fs=[...e.target.files];e.target.value="";if(!fs.length||!ED)return;const ehV=x=>/^video\//.test(x.type)||/\.(mov|mp4|webm|m4v)$/i.test(x.name);if(fs.some(ehV)&&ED.tela!=="lay"){const lim=Math.max(1,10-ED.sts.length+(edStOcupado(ED.st)?0:1));if(fs.length>lim)toast("Dá para mandar até 10 giros de uma vez.");for(const x of fs.slice(0,lim)){if(!ED)return;if(ehV(x))await edVidPronto(x,"story",true);else{try{const r=await edCarrega(x,2048);const st=edNovoSt();st.bg={tipo:"foto",...r,z:1,ox:0,oy:0,f:"normal"};if(edStOcupado(ED.st)){ED.sts.splice(ED.si+1,0,st);ED.si++}else{st.els=ED.st.els;st.tracos=ED.st.tracos;ED.sts.splice(ED.si,1,st)}ED.st=ED.sts[ED.si]}catch(err){toast("Não deu para abrir uma das fotos.")}}}if(ED){ED.tela="edit";edDesenha()}return}
  if(ED.tela==="lay"){try{const r=await edCarrega(fs[0],2048);const b=ED.st.bg;b.cel[b.ativa]={...r,z:1,ox:0,oy:0};edLayProxima();edDesenha()}catch(err){toast("Não deu para abrir essa foto.")}return}
  const tot=fs.length,lim=Math.max(0,10-ED.sts.length+(edStTem(ED.st)?0:1));if(tot>lim)toast("Dá para mandar até 10 giros de uma vez.");
  const novos=[];for(const x of fs.slice(0,lim)){try{const r=await edCarrega(x,2048);const st=edNovoSt();st.bg={tipo:"foto",...r,z:1,ox:0,oy:0,f:"normal"};novos.push(st)}catch(err){toast("Não deu para abrir uma das fotos.")}}
  if(!novos.length||!ED)return;if(edStOcupado(ED.st)){ED.sts.splice(ED.si+1,0,...novos);ED.si=ED.si+1}else{novos[0].els=ED.st.els;novos[0].tracos=ED.st.tracos;ED.sts.splice(ED.si,1,...novos)}
  ED.st=ED.sts[ED.si];ED.tela="edit";edDesenha()})}

/* ===== editor ===== */
function edFiltSrc(o,f){if(!f||f==="normal")return o.url;o._f=o._f||{};if(o._f[f])return o._f[f];const im=o.img,k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);edFiltra(c,f,{});return o._f[f]=c.toDataURL("image/jpeg",.9)}
function edBgSrcs(...a){
  /* 074 */ const edBgSrcs$0=function(){const b=ED.st.bg;if(b.tipo==="foto"){const i=$("#ce-bgi");if(i)i.src=edFiltSrc(b,b.f)}else if(b.tipo==="layout")document.querySelectorAll("#ce-cv .ce-bg img[data-ci]").forEach(im=>{const o=b.cel[+im.dataset.ci];if(o)im.src=edFiltSrc(o,b.f)})};
  /* 095 */ const edBgSrcs$1=function(){const b=ED&&ED.st&&ED.st.bg;if(!b||b.tipo!=="foto")return edBgSrcs$0.apply(this,arguments);cfpMarcaSts();const i=$("#ce-bgi"),bg=$("#ce-cv .ce-bg");if(!i)return;
  if(bg)bg.style.background=b.cont?cfpFundoCss(b):"#000";const f=b.f||"normal";clearTimeout(CFP_ST);
  if(f==="normal"||(b._f&&b._f[f])||!CFP_OK){if(bg)bg.style.setProperty("--cfp","none");if(f==="normal")i.src=b.url;else{try{i.src=edFiltSrc(b,f)}catch(e){i.src=b.url}}return}
  if(i.getAttribute("src")!==b.url)i.src=b.url;if(bg)bg.style.setProperty("--cfp",cfpFiltroPreset(f));
  CFP_ST=setTimeout(()=>{if(!ED||ED.st.bg!==b||b.f!==f)return;let s;try{s=edFiltSrc(b,f)}catch(e){return}const t=new Image();t.src=s;
    (t.decode?t.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(!ED||ED.st.bg!==b||b.f!==f)return;const im=$("#ce-bgi"),g2=$("#ce-cv .ce-bg");if(im)im.src=s;if(g2)g2.style.setProperty("--cfp","none")})},60)};
  return edBgSrcs$1.apply(this,a)}

function edTxtHTML(e){const inner=e.an==="digitar"?edGraf(String(e.tx)).map((ch,i)=>ch==="\n"?"<br>":`<i class="ch" style="--i:${i}">${esc(ch)}</i>`).join(""):esc(e.tx).replace(/\n/g,"<br>");
  return `<div class="ce-t f-${e.f} al-${e.al||"c"}${e.fd?" fd"+e.fd:""}${e.an?" an-"+e.an:""}" style="--cor:${e.cor};--tam:${e.tam||1}"><span>${inner}</span></div>`}
edStory=function(el){const st=ED.st,b=st.bg,foto=b.tipo==="foto",lay=b.tipo==="layout",multi=ED.sts.length>1;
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
function edStThumbs(...a){
  /* 074 */ const edStThumbs$0=function(){document.querySelectorAll("#layer canvas[data-stt]").forEach(c=>{const st=ED.sts[+c.dataset.stt];if(!st)return;const g=c.getContext("2d"),b=st.bg,W=c.width,H=c.height;
  if(b.tipo==="foto")edCover(g,b.img,W,H,b.z,b.ox,b.oy);else if(b.tipo==="layout"){g.fillStyle="#000";g.fillRect(0,0,W,H);ED_LAYS[b.lay].forEach((r,i)=>{const o=b.cel[i];if(!o)return;g.save();g.beginPath();g.rect(r[0]*W,r[1]*H,r[2]*W,r[3]*H);g.clip();g.translate(r[0]*W,r[1]*H);edCover(g,o.img,r[2]*W,r[3]*H,1,0,0);g.restore()})}
  else{const f=PUB_FUNDOS[(+b.g||0)%PUB_FUNDOS.length],gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,f[0]);gr.addColorStop(1,f[1]);g.fillStyle=gr;g.fillRect(0,0,W,H)}})};
  /* 077 */ const edStThumbs$1=function(){edStThumbs$0.apply(this,arguments);document.querySelectorAll("#layer canvas[data-stt]").forEach(c=>{const st=ED.sts[+c.dataset.stt];if(st&&st.bg.tipo==="video"&&st.bg.v){try{const g=c.getContext("2d");edCover(g,st.bg.v,c.width,c.height,1,0,0)}catch(e){}}})};
  /* 095 */ const edStThumbs$2=function(){const r=edStThumbs$1.apply(this,arguments);try{document.querySelectorAll("#layer canvas[data-stt]").forEach(c=>{const st=ED.sts[+c.dataset.stt],b=st&&st.bg;if(!b||b.tipo!=="foto"||!b.cont)return;const g=c.getContext("2d"),W=c.width,H=c.height,[a,z]=cfpCores(b),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,z);g.fillStyle=gr;g.fillRect(0,0,W,H);cfpDesenhaCont(g,b.img,W,H,b)})}catch(e){}return r};
  /* 100 */ const edStThumbs$3=function(){const r=edStThumbs$2.apply(this,arguments);try{document.querySelectorAll("#layer canvas[data-stt]").forEach(c=>{const st=ED.sts[+c.dataset.stt],b=st&&st.bg;if(!b||b.tipo!=="foto"||!b.cont||!b.img)return;
  const g=c.getContext("2d");ca100Pinta(g,b,c.width,c.height);cfpDesenhaCont(g,b.img,c.width,c.height,b)})}catch(e){}return r};
  return edStThumbs$3.apply(this,a)}
function edTrocaFiltro(...a){
  /* 074 */ const edTrocaFiltro$0=function(d){const b=ED.st.bg,fn=$("#ce-fn");let nome="";
  if(b.tipo==="grad"){b.g=((+b.g||0)+d+PUB_FUNDOS.length)%PUB_FUNDOS.length;const bg=$("#ce-cv .ce-bg");if(bg)bg.style.background=pubFundo(b.g);return}
  const i=Math.max(0,ED_FILTROS.findIndex(x=>x[0]===(b.f||"normal")));const j=(i+d+ED_FILTROS.length)%ED_FILTROS.length;b.f=ED_FILTROS[j][0];nome=ED_FILTROS[j][1];edBgSrcs();
  if(fn){fn.textContent=nome;fn.classList.remove("on");void fn.offsetWidth;fn.classList.add("on")}};
  /* 077 */ const edTrocaFiltro$1=function(){if(ED.st.bg.tipo==="video")return;return edTrocaFiltro$0.apply(this,arguments)};
  return edTrocaFiltro$1.apply(this,a)}
function edToqueEl(...a){
  /* 074 */ const edToqueEl$0=function(el){if(!el)return edTexto(null);if(el.t==="texto")return edTexto(el);if(el.t==="enq")return edEnquete(el)};
  /* 075 */ const edToqueEl$1=function(el){if(el&&["perg","add","quiz","cont","slid","link","local","hash"].includes(el.t))return edFigForm(el.t,el);return edToqueEl$0.apply(this,arguments)};
  /* 094 */ const edToqueEl$2=function(el){if($("#layer .ce-fe"))return;
  if(el&&FG2_EDITA.includes(el.t)){if(el.t==="add"&&el.ref)return;return fg2Abre(el.t,el)}
  if(el&&el.t==="img"&&el.ft){el.forma=FG2_FORMAS[(FG2_FORMAS.indexOf(el.forma)+1)%FG2_FORMAS.length];edEls();vibrar(6);return}
  if(el&&el.t==="hora"){el.fmt=((+el.fmt||0)+1)%3;el.tx=fg2Hora(el.fmt);edEls();vibrar(6);return}
  return edToqueEl$1.apply(this,arguments)};
  /* 100 */ const edToqueEl$3=function(el){if($("#layer .ca100-men"))return;if(el&&el.t==="men")return ca100MenAbre(el);return edToqueEl$2.apply(this,arguments)};
  /* 102 */ const edToqueEl$4=function(el){if(el&&el.t==="img"&&el.cnd)return;return edToqueEl$3.apply(this,arguments)};
  return edToqueEl$4.apply(this,a)}

/* caneta com marcador */

var ED_TRACOS_ST=null;const ED_TRACOS_DE=()=>(ED_TRACOS_ST||ED.st).tracos;
{const _cn60=edCaneta;}
/* texto: tamanho e animação */

/* exporta (com filtro, layout, tamanho do texto; textos animados ficam vivos no story) */
const edAssa=e=>!ED_VIVOS.includes(e.t)&&!(e.t==="texto"&&e.an);
function edPintaTexto(g,e,W,H){const tam=e.tam||1;g.save();g.translate(e.x*W,e.y*H);g.rotate((e.r||0)*Math.PI/180);g.scale(e.s||1,e.s||1);
  const px=W*.075*tam,tx=e.f==="forte"?String(e.tx).toUpperCase():e.tx;g.font=edFonte(e.f,px);const ls=edLinhas(g,tx,W*.8-px*.25),lh=px*1.25,h=ls.length*lh;g.textBaseline="middle";
  const al=e.al==="e"?"left":e.al==="d"?"right":"center";g.textAlign=al;const mw=Math.max(...ls.map(l=>g.measureText(l).width));const x0=al==="left"?-mw/2:al==="right"?mw/2:0;
  ls.forEach((l,i)=>{const y=-h/2+lh*(i+.5),w=g.measureText(l).width;if(e.fd){const bx=al==="left"?x0:al==="right"?x0-w:-w/2;g.fillStyle=e.fd===1?e.cor:"rgba(0,0,0,.55)";edRR(g,bx-px*.25,y-lh/2,w+px*.5,lh,px*.22);g.fill()}
    g.fillStyle=e.fd===1?(e.cor==="#ffffff"||e.cor==="#ffd23f"||e.cor==="#f2c27b"?"#111111":"#ffffff"):e.cor;if(e.f==="neon"){g.shadowColor=e.cor;g.shadowBlur=px*.5;g.fillStyle="#ffffff"}else if(!e.fd){g.shadowColor="rgba(0,0,0,.35)";g.shadowBlur=px*.25}g.fillText(l,x0,y);g.shadowBlur=0});g.restore()}
edExportaStory=async function(st0,tudo){const st=st0||ED.st;const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),b=st.bg;
  try{await Promise.all(st.els.filter(e=>e.t==="texto").map(e=>document.fonts.load(edFonte(e.f,40),e.tx)).concat([document.fonts.load('900 40px "Public Sans"'),document.fonts.load('800 40px "Public Sans"')]));await document.fonts.ready}catch(e){}
  if(b.tipo==="foto"){g.fillStyle="#000";g.fillRect(0,0,W,H);edCover(g,b.img,W,H,b.z,b.ox,b.oy)}
  else if(b.tipo==="layout"){g.fillStyle="#000";g.fillRect(0,0,W,H);ED_LAYS[b.lay].forEach((r,i)=>{const o=b.cel[i];if(!o)return;g.save();g.beginPath();g.rect(r[0]*W,r[1]*H,r[2]*W,r[3]*H);g.clip();g.translate(r[0]*W,r[1]*H);edCover(g,o.img,r[2]*W,r[3]*H,o.z||1,o.ox||0,o.oy||0);g.restore()});}
  else{const f=PUB_FUNDOS[(+b.g||0)%PUB_FUNDOS.length],gr=g.createLinearGradient(W*.2,0,W*.8,H);gr.addColorStop(0,f[0]);gr.addColorStop(1,f[1]);g.fillStyle=gr;g.fillRect(0,0,W,H)}
  if(b.f&&b.f!=="normal"&&b.tipo!=="grad")edFiltra(c,b.f,{});
  const d=document.createElement("canvas");d.width=W;d.height=H;ED_TRACOS_ST=st;try{edPintaTracos(d.getContext("2d"),W,H)}finally{ED_TRACOS_ST=null}g.drawImage(d,0,0);
  st.els.filter(e=>tudo?!ED_VIVOS.includes(e.t):edAssa(e)).forEach(e=>edPintaEl(g,e,W,H));
  return edJpeg(c)};
function edItens(st){return st.els.filter(e=>!edAssa(e)||e.t==="men").map(e=>{const o={t:e.t,x:+e.x.toFixed(4),y:+e.y.toFixed(4),s:+(e.s||1).toFixed(3),r:Math.round(e.r||0)};
  if(e.t==="enq"){o.q=e.q;o.o=e.o}if(e.t==="nt")o.pid=e.pid;if(e.t==="men")o.uid=e.uid;if(e.t==="texto"){o.tx=String(e.tx).slice(0,220);o.f=e.f;o.cor=e.cor;o.al=e.al;o.fd=e.fd||0;o.tam=+(e.tam||1).toFixed(2);o.an=e.an}
  return edItemExtra(e,o)}).slice(0,10)}
/* 23/12 (enxugar, à mão): o que cada figurinha guarda a mais ao salvar. Eram 4 pedaços (074, 075, 086 e 094), agora na ordem em que rodavam. */
function edItemExtra(e,o){
  /* figurinhas de pergunta, quiz, contagem, régua e link (075) */
  if(["perg","add"].includes(e.t))o.q=String(e.q||"").slice(0,90);if(e.t==="quiz"){o.q=String(e.q||"").slice(0,90);o.o=(e.o||[]).map(x=>String(x).slice(0,30)).slice(0,4);o.c=+e.c||0}
  if(e.t==="cont"){o.q=String(e.q||"").slice(0,40);o.ate=+e.ate||0}if(e.t==="slid"){o.q=String(e.q||"").slice(0,80);o.emo=String(e.emo||"😍").slice(0,8)}if(e.t==="link"){o.url=edUrlOk(String(e.url||"").slice(0,300));o.tit=String(e.tit||"").slice(0,30)}if(e.t==="add"&&e.ref)o.ref=String(e.ref).slice(0,40);
  /* post dentro do story (086) */
  if(e.t==="pub"){o.ref=String(e.ref||"");o.au=String(e.au||"")}
  /* cor da figurinha e enquete (094) */
  const c=fg2CorN(e);if(c&&FG2_COM_COR.includes(e.t))o.cor=c;if(e.t==="enq"){o.q=String(e.q||"").slice(0,80);o.o=(e.o||[]).slice(0,4).map(x=>String(x).slice(0,24))}
  return o}
edPublicaStory=async function(pub){if(!ED||ED.env)return;const lista=ED.sts.filter(edStTem);if(!lista.length){toast("Tire uma foto, escreva algo ou ponha uma figurinha.");return}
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
async function edSalvar(){if(!ED)return;if(ED.st.tx)edTextoOk();try{const b=await edExportaStory(ED.st,true);const f=new File([b],"prumo-giro.jpg",{type:"image/jpeg"});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&/iP(hone|ad)|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==="AbortError")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="prumo-giro.jpg";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast("Imagem salva")}catch(e){toast("Não deu para salvar a imagem.")}}
/* ===== Melhores amigos ===== */
async function maCarregar(){if(!S.uid||!SB)return;try{const r=await SB.from("melhores_amigos").select("amigo").eq("dono",S.uid);if(r.error){MA.on=false;return}MA.on=true;MA.uid=S.uid;MA.set=new Set((r.data||[]).map(x=>x.amigo))}catch(e){MA.on=false}}
{const _pc60=pubCarregar;pubCarregar=async function(){const r=await _pc60.apply(this,arguments);if(PUB.on&&(MA.uid!==S.uid||MA.on===null||Date.now()-(MA.t||0)>120000)){MA.t=Date.now();await maCarregar()}return r}}
function edMaLista(aviso){const am=amigosL();if(!am.length){toast("Você ainda não tem amigos no Prumo.");return}const ov=document.createElement("div");ov.className="ce-sel";
  ov.innerHTML=`<div class="ce-selp"><b>Melhores amigos</b><p class="ce-selh">${aviso?"Escolha quem entra na sua lista. ":""}Só eles veem os giros e posts que você manda para os Melhores amigos. Ninguém é avisado quando entra ou sai.</p><div class="pick dm-pick">${am.map(u=>`<button type="button" data-edma="${esc(u)}" aria-pressed="${MA.set.has(u)}">${avatar(u)}<span>${esc(nomeDe(u))}</span><i class="dm-ck" aria-hidden="true"></i></button>`).join("")}</div><div class="ce-selb"><button type="button" class="btn" data-edmaok>Concluir</button></div></div>`;$("#layer .ce").appendChild(ov)}
async function maTroca(u,b){const on=!MA.set.has(u);if(on)MA.set.add(u);else MA.set.delete(u);b.setAttribute("aria-pressed",String(on));
  try{const r=on?await SB.from("melhores_amigos").insert({dono:S.uid,amigo:u}):await SB.from("melhores_amigos").delete().eq("dono",S.uid).eq("amigo",u);if(r&&r.error)throw r.error}
  catch(e){if(on)MA.set.delete(u);else MA.set.add(u);b.setAttribute("aria-pressed",String(!on));toast("Não deu para salvar agora.")}}
/* anel verde e selo nos stories para Melhores amigos */

/* textos animados no story publicado */
/* cliques novos */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!$("#layer .ce")||!ED||t.closest("#layer2"))return;let b;const pare=()=>{e.stopPropagation();e.preventDefault()};
  if(ED.env&&t.closest("[data-edfoto],[data-edvira],[data-edflash],[data-edcriar],[data-edlayout],[data-edgrade],[data-edcel],[data-edcelx],[data-edlayok],[data-edlaysai],[data-edsalvar],[data-edsti],[data-edstx],[data-edtxan],[data-edma],[data-edmaok],[data-edcnmk]")){pare();return}
  if(t.closest("[data-edfoto]")){pare();(async()=>{if(!CAM.s){$("#ce-file")?.click();return}const lay=ED.tela==="lay";const b=ED.st.bg;let W=1080,H=1920;if(lay){const r=ED_LAYS[b.lay][b.ativa];W=Math.round(1080*r[2]);H=Math.round(1920*r[3])}
    const f=await camFoto(W,H);if(!f||!ED)return;if(lay){b.cel[b.ativa]={...f,z:1,ox:0,oy:0};edLayProxima();edDesenha()}else{ED.st.bg={tipo:"foto",...f,z:1,ox:0,oy:0,f:"normal"};ED.tela="edit";edDesenha()}})();return}
  if(t.closest("[data-edvira]")){pare();CAM.f=CAM.f==="user"?"environment":"user";camDesliga();const v=$("#ce-video");if(v)v.classList.toggle("esp",CAM.f==="user");camLiga();return}
  if(b=t.closest("[data-edflash]")){pare();CAM.flash=!CAM.flash;b.setAttribute("aria-pressed",String(CAM.flash));toast(CAM.flash?"Flash ligado":"Flash desligado");return}
  if(t.closest("[data-edcriar]")){pare();ED.st.bg={tipo:"grad",g:Math.floor(Math.random()*PUB_FUNDOS.length)};ED.tela="edit";edDesenha();setTimeout(()=>{if(ED&&!ED.st.tx)edTexto(null)},80);return}
  if(t.closest("[data-edlayout]")){pare();ED.st.bg={tipo:"layout",lay:"2v",cel:[null,null],ativa:0,f:"normal"};ED.tela="lay";edDesenha();return}
  if(t.closest("[data-edlaysai]")){pare();ED.st.bg={tipo:"grad",g:Math.floor(Math.random()*PUB_FUNDOS.length)};ED.tela="cam";edDesenha();return}
  if(t.closest("[data-edgrade]")){pare();const bg=ED.st.bg;const tem=[...bg.cel.filter(Boolean),...(bg.pool||[]).filter(x=>!bg.cel.includes(x))];bg.pool=tem;bg.lay=ED_LAYO[(ED_LAYO.indexOf(bg.lay)+1)%ED_LAYO.length];const n=ED_LAYS[bg.lay].length;bg.cel=Array.from({length:n},(_,i)=>tem[i]||null);edLayProxima();if(bg.cel.every(Boolean))bg.ativa=n-1;edDesenha();return}
  if(b=t.closest("[data-edcelx]")){pare();const bg=ED.st.bg;bg.cel[+b.dataset.edcelx]=null;bg.ativa=+b.dataset.edcelx;edDesenha();return}
  if(b=t.closest("[data-edcel]")){pare();ED.st.bg.ativa=+b.dataset.edcel;edDesenha();return}
  if(t.closest("[data-edlayok]")){pare();ED.tela="edit";edDesenha();return}
  if(t.closest("[data-edsalvar]")){pare();edSalvar();return}
  if(b=t.closest("[data-edstx]")){pare();const i=+b.dataset.edstx;ED.sts.splice(i,1);if(!ED.sts.length)ED.sts=[edNovoSt()];ED.si=Math.min(i,ED.sts.length-1);ED.st=ED.sts[ED.si];if(!edStTem(ED.st)&&ED.sts.length===1)ED.tela="cam";edDesenha();return}
  if(b=t.closest("[data-edsti]")){pare();if(ED.st.tx)edTextoOk();ED.si=+b.dataset.edsti;ED.st=ED.sts[ED.si];edDesenha();return}
  if(t.closest("[data-edtxan]")){pare();const x=ED.st.tx;if(!x)return;const i=ED_ANIMS.findIndex(a=>a[0]===(x.an||""));x.an=ED_ANIMS[(i+1)%ED_ANIMS.length][0];edTxRefaz();return}
  if(b=t.closest("[data-edma]")){pare();maTroca(b.dataset.edma,b);return}
  if(t.closest("[data-edmaok]")){pare();$("#layer .ce-sel")?.remove();edDesenha();return}
  if(t.closest("[data-edcnmk]")){pare();const c=ED.st.caneta;c.mk=!c.mk;if(c.mk){c.neon=false;c.bor=false;$("#layer [data-edcnneon]")?.classList.remove("on");$("#layer [data-edcnbor]")?.classList.remove("on")}t.closest("[data-edcnmk]").classList.toggle("on",c.mk);return}},true);
/* neon/borracha desligam o marcador */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!ED||!ED.st.caneta)return;if(t.closest("#layer [data-edcnneon],#layer [data-edcnbor]")){ED.st.caneta.mk=false;$("#layer [data-edcnmk]")?.classList.remove("on")}},true);
/* ligar a lista dos Melhores amigos pelo toque longo no botão */
(function(){let lp=0;document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#layer [data-edpubst='proximos']");if(!b)return;lp=setTimeout(()=>{lp=0;ED._malp=Date.now();edMaLista(false)},550)},true);
  ["pointerup","pointercancel","pointerleave"].forEach(k=>document.addEventListener(k,()=>{if(lp){clearTimeout(lp);lp=0}},true));
  document.addEventListener("click",e=>{if(ED&&Date.now()-(ED._malp||0)<700&&e.target.closest&&e.target.closest("#layer [data-edpubst]")){e.stopPropagation();e.preventDefault()}},true)})();
/* câmera desligada ao fechar, ao trocar de app ou de modo */
document.addEventListener("visibilitychange",()=>{if(document.hidden)camDesliga();else if(ED&&ED.modo==="story"&&(ED.tela==="cam"||ED.tela==="lay")&&$("#ce-video"))camLiga()});
/* voltar do celular: no editor com foto/texto volta à câmera como no Instagram (com confirmação se houver algo) */

