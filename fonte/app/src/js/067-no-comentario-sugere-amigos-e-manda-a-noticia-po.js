/* ---------- @ no comentário: sugere amigos e manda a notícia por mensagem ---------- */
var MEN_BOX=null,MEN_INP=null;
function menFecha(){MEN_BOX?.remove();MEN_BOX=null;MEN_INP=null}
function menToken(i){const v=i.value.slice(0,i.selectionStart??i.value.length);const m=v.match(/(^|\s)@([^\s@]{0,24})$/);return m?{q:m[2],ini:v.length-m[2].length-1}:null}

document.addEventListener("input",e=>{const i=e.target;if(i&&i.matches&&i.matches("#ctext,#layer .sg-rp input"))menSugere(i)});
document.addEventListener("focusout",e=>{if(e.target===MEN_INP)setTimeout(()=>{if(document.activeElement!==MEN_INP)menFecha()},150)});
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".men-box [data-men]");if(!b||!MEN_INP)return;e.preventDefault();const i=MEN_INP,tk=menToken(i);if(!tk)return;const nome=nomeDe(b.dataset.men),pos=i.selectionStart??i.value.length;
  i.value=i.value.slice(0,tk.ini)+"@"+nome+" "+i.value.slice(pos);const np=tk.ini+nome.length+2;try{i.setSelectionRange(np,np)}catch(_){}i.dispatchEvent(new Event("input",{bubbles:true}));menFecha();i.focus()},true);
function mencionados(...a){
  /* 081 */ const mencionados$1=function(t){const n=norm(t||"");const am=amigosL().map(u=>[u,norm(nomeDe(u)).trim()]).filter(x=>x[1]).sort((a,b)=>b[1].length-a[1].length);let resto=n;const out=[];
  const re=k=>new RegExp("@"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-z0-9\\u00c0-\\u024f])","i");
  am.forEach(([u,nm])=>{const r=re(nm);if(r.test(resto)){out.push(u);resto=resto.replace(r," ")}});
  const pri={};am.forEach(([u,nm])=>{const p=nm.split(/\s+/)[0];(pri[p]=pri[p]||[]).push(u)});Object.entries(pri).forEach(([p,us])=>{if(us.length===1&&!out.includes(us[0])&&re(p).test(resto)){out.push(us[0]);resto=resto.replace(re(p)," ")}});return out};
  return mencionados$1.apply(this,a)}
function avisarMencoes(...a){
  /* 067 */ const avisarMencoes$0=async function(pid,t){const us=mencionados(t);if(!us.length||!S.uid||!S.membro)return;const snap=snapById(pid);
  const res=await Promise.all(us.map(u=>dmEnviar(u,{texto:String(t).slice(0,1000),pid,snap,tipo:"mencao"},true)));const ok=us.filter((u,i)=>res[i]);
  if(ok.length)setTimeout(()=>toast(`${ok.length>2?ok.length+" amigos receberam":ok.map(nomeDe).join(" e ")+(ok.length>1?" receberam":" recebeu")} a notícia por mensagem`),900)};
  /* 081 */ const avisarMencoes$1=async function(pid,t){if(String(pid||"").indexOf("u:")!==0)return avisarMencoes$0.apply(this,arguments);const x=pubDe(String(pid).slice(2));if(!x||!S.uid||!S.membro)return;const pode=pubPodeVer(x),todos=mencionados(t).filter(u=>u!==S.uid),us=todos.filter(u=>pode.has(u)),fora=todos.filter(u=>!pode.has(u));
  if(us.length){const res=await Promise.all(us.map(u=>dmEnviar(u,{texto:String(t).slice(0,1000),pid,snap:{titulo:(x.estilo&&x.estilo.reel?"Reel":"Post")+" de "+nomeDe(x.autor),upub:x.id},tipo:"mencao"},true)));const ok=us.filter((u,i)=>res[i]);if(ok.length)setTimeout(()=>toast(`${ok.map(nomeDe).join(" e ")} ${ok.length>1?"foram avisados":"foi avisado(a)"} por mensagem`),900)}
  if(fora.length)setTimeout(()=>toast(`${fora.map(u=>String(nomeDe(u)).split(" ")[0]).join(" e ")} não ${fora.length>1?"conseguem":"consegue"} abrir este post, então não ${fora.length>1?"foram avisados":"foi avisado(a)"}.`),1700)};
  return avisarMencoes$1.apply(this,a)}
var CMT_PID=null;

document.addEventListener("submit",e=>{const f=e.target;if(!f||f.id!=="cform")return;const t=($("#ctext")?.value||"").trim();if(t&&CMT_PID&&S.uid&&S.membro){const pid=CMT_PID;setTimeout(()=>avisarMencoes(pid,t),50)}menFecha()},true);

