/* ---------- camadas ---------- */
let onClose=null;
/* voltas do histórico ficam para o fim do toque; se outra janela abrir no mesmo toque, ela reaproveita a entrada */
function voltarH(n){BACKN+=n;if(!BACKT)BACKT=setTimeout(()=>{BACKT=0;const k=BACKN;BACKN=0;if(k>0){IGN++;try{history.go(-k)}catch(e){IGN--}}},0)}
function pushH(){if(BACKN>0){BACKN--;return true}if(IGN>0){PUSHQ++;return true}return hPush()}
document.addEventListener("keydown",e=>{const kt=e.target;if((e.key==="Enter"||e.key===" ")&&kt&&kt.matches&&kt.matches("[role=button],div[data-a],span[data-a],.tk-i")){e.preventDefault();if(kt.matches(".tk-i"))openSnap(kt.dataset.tk);else kt.click();return}if(e.key==="Escape"&&$("#layer").innerHTML)closeLayer();if($("#layer .story")&&!$("#layer2")?.innerHTML&&!(kt&&kt.closest&&kt.closest("input,textarea,select,[contenteditable]"))){if(e.key==="ArrowRight")storyGo(1);if(e.key==="ArrowLeft")storyGo(-1)}});

let ST={sec:null,i:0,ordem:[]};
function stPs(...a){
  /* 007 */ const stPs$0=function(){return (ST.ids||[]).map(pautaById).filter(Boolean)};
  /* 056 */ const stPs$1=function(){if(ST&&ST.sec==="_ag")return ST.itens||[];return stPs$0.apply(this,arguments)};
  /* 058 */ const stPs$2=function(){if(ST&&ST.sec&&String(ST.sec).indexOf("_h:")===0)return ST.itens||[];if(ST&&ST.sec==="_ag")return stPs$1.apply(this,arguments);
  return (ST.ids||[]).map(id=>{if(/#v$/.test(id)){const p=pautaById(id.slice(0,-2));return p?{...p,id,__vis:true}:null}return pautaById(id)}).filter(Boolean)};
  /* 068 */ const stPs$3=function(){if(ST&&String(ST.sec||"").indexOf("_u:")===0)return ST.itens||[];return stPs$2.apply(this,arguments)};
  /* 086 */ const stPs$4=function(){if(ST&&ST.sec==="_sem")return ST.itens||[];return stPs$3.apply(this,arguments)};
  /* 223 */ const stPs$5=function(){if(ST&&ST.sec==="_mais")return ST.itens||[];return stPs$4.apply(this,arguments)};
  return stPs$5.apply(this,a)}
function openSecStory(...a){
  /* 058 */ const openSecStory$1=function(sec){uso("story");ST={sec,ordem:secsStory().map(s=>s.id)};igSet(sec,"novo");drawStory()};
  return openSecStory$1.apply(this,a)}
function storyActs(...a){
  /* 058 */ const storyActs$1=function(pid){const {likes}=socialOf(pid),mine=!!(S.uid&&likes.includes(S.uid));
  return `<button type="button" class="sg-a ${mine?"on":""}" data-a="like" aria-pressed="${mine}" aria-label="Curtir">${ICON.like}${likes.length?`<span>${likes.length}</span>`:""}</button><button type="button" class="sg-a" data-a="send" aria-label="Enviar para alguém">${ICON.send}</button>`};
  return storyActs$1.apply(this,a)}

let VIRANDO=false;
function storySec(...a){
  /* 056 */ const storySec$2=function(d){if(VIRANDO)return;const L=storyOrdem(),k=L.indexOf(ST.sec),nx=L[k+d];if(!nx){if(d>0)igFechar();return}
  VIRANDO=true;vibrar(6);igCubo(d,()=>{igSet(nx,"novo");drawStory()});setTimeout(()=>{VIRANDO=false},380)};
  /* 104 */ const storySec$3=function(){SS104_GRUPO=true;try{return storySec$2.apply(this,arguments)}finally{SS104_GRUPO=false}};
  return storySec$3.apply(this,a)}
function storyGo(...a){
  /* 056 */ const storyGo$2=function(d){const ps=stPs();const i=ST.i+d;const L=storyOrdem(),k=L.indexOf(ST.sec);
  if(i<0){const prev=L[k-1];if(!prev){ST.i=0;drawStory();return}VIRANDO=true;igCubo(-1,()=>{igSet(prev,"fim");drawStory()});setTimeout(()=>{VIRANDO=false},380);return}
  if(i>=ps.length){const nx=L[k+1];if(!nx)return igFechar();VIRANDO=true;igCubo(1,()=>{igSet(nx,0);drawStory()});setTimeout(()=>{VIRANDO=false},380);return}
  ST.i=i;drawStory()};
  /* 057 */ const storyGo$3=function(){if(VIRANDO)return;return storyGo$2.apply(this,arguments)};
  return storyGo$3.apply(this,a)}

