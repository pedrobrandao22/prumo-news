/* ---------- preferências ---------- */
function aplicarFonte(...a){
  /* 002 */ const aplicarFonte$0=function(){document.documentElement.style.setProperty("--fz",String(PREF.fonte||1));document.documentElement.classList.toggle("fzg",(PREF.fonte||1)>=1.2);aplicarTema()};
  /* 172 */ const aplicarFonte$1=function(){const r=aplicarFonte$0.apply(this,arguments);
  try{requestAnimationFrame(()=>requestAnimationFrame(fc172Remede))}catch(e){}return r};
  return aplicarFonte$1.apply(this,a)}
function aplicarTema(){const t=PREF.tema||"auto",r=document.documentElement;if(t==="auto")r.removeAttribute("data-aparencia");else r.setAttribute("data-aparencia",t);r.removeAttribute("data-tema");const esc2=t==="escuro"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",esc2?"#000000":"#f3f4f6")}
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",aplicarTema)}catch(e){}
let prefTimer=null;
function salvarPrefs(...a){
  /* 002 */ const salvarPrefs$0=function(){PREF.mod=Date.now();lsSet("radar-prefs",PREF);clearTimeout(prefTimer);if(!S.db||!S.uid||!S.membro)return;prefTimer=setTimeout(async()=>{try{await S.db.doc(`data/users/${S.uid}/prefs`).set(JSON.parse(JSON.stringify(PREF)))}catch(e){}},1500)};
  /* 158 */ const salvarPrefs$1=function(){const r=salvarPrefs$0.apply(this,arguments);try{MT158_PEND=!!(S.db&&S.uid&&S.membro)}catch(e){}return r};
  return salvarPrefs$1.apply(this,a)}

