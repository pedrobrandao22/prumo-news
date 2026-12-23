/* ---------- Etapa 42: topo do Feed e stories no estilo Instagram ---------- */
if(PREF&&PREF.storyAuto===undefined)PREF.storyAuto=true;
function igFace(p){const f=p&&fotoDe(p);return f?`<img src="${escU(fotoMini(f.url))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:`${svgOf(p&&p.imagem)}`}
function igAgendaItens(){const ag=FEED.agenda||[],hoje=hojeSP(),H=[],P=[];ag.forEach(a=>{const d=agData(a,hoje);if(!d||d<hoje)return;(d===hoje?H:P).push({...a,_d:d})});
  const ord=(x,y)=>x._d.localeCompare(y._d)||agMin(x)-agMin(y);H.sort(ord);P.sort(ord);return {H,P}}
function igCirc(attr,cls,face,nome,label){return `<button type="button" class="sb ig-s" ${attr} aria-label="${esc(label||nome)}"><span class="ig-r ${cls}"><span class="ig-f">${face}</span></span><b>${esc(nome)}</b></button>`}
function igAgendaSheet(){uso("agenda");const {H,P}=igAgendaItens();
  sheet("Agenda",`${H.length?`<h4 class="ig-agh">Hoje</h4><ul class="ig-agl">${H.map(a=>agItem(a,false)).join("")}</ul>`:`<p class="hint">Nada marcado para hoje.</p>`}${P.length?`<h4 class="ig-agh">Próximos dias</h4><ul class="ig-agl">${P.map(a=>agItem(a,true)).join("")}</ul>`:""}`)}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-igagenda]");if(!b)return;e.stopPropagation();if(FEED)igAgendaSheet()},true);
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-stmat]");if(!b)return;e.stopPropagation();igLerMateria(b.dataset.stmat)},true);
function igLerMateria(...a){
  /* 054 */ const igLerMateria$0=function(pid){if(ST){clearTimeout(ST.timer);ST.timer=0}uso("story_materia");abrirMateria(pid)};
  /* 057 */ const igLerMateria$1=function(pid){if(ST&&$("#layer .story"))IG_VOLTA={...ST,timer:0};return igLerMateria$0.apply(this,arguments)};
  /* 059 */ const igLerMateria$2=function(pid){const st=$("#layer .story");let cl=null;
  if(st){igFundoTira();cl=st.cloneNode(true);cl.id="sg-fundo";cl.removeAttribute("role");cl.setAttribute("aria-hidden","true");cl.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));cl.classList.remove("segurando","digitando","sg-anim")}
  const r=igLerMateria$1.apply(this,arguments);
  if(cl&&$("#layer .mat")){cl.querySelectorAll(".bars b").forEach(b=>b.style.animationPlayState="paused");document.body.appendChild(cl);
    const b=$("#layer .mat-v");if(b){b.textContent="‹ Giro";b.setAttribute("aria-label","Voltar para o giro")}}
  return r};
  /* 060 */ const igLerMateria$3=function(pid){if($("#layer .story")&&!IG_MATPUSH){if(pushH()){HST++;IG_MATPUSH=true}}return igLerMateria$2.apply(this,arguments)};
  return igLerMateria$3.apply(this,a)}

/* story em tela cheia */
function igLinhas(...a){
  /* 054 */ const igLinhas$0=function(p,L){const fr=ssFrasesSociais(p,L).slice(0,4);const tit=norm(versao(p,L).titulo||"");
  return fr.filter(t=>norm(t)!==tit).slice(0,3)};
  /* 156 */ const igLinhas$1=function(p,L){const r=igLinhas$0.apply(this,arguments);try{const tit=versao(p,L).titulo||"";return r.filter(t=>!fd156IgualTitulo(t,tit))}catch(e){return r}};
  return igLinhas$1.apply(this,a)}

function igCaber(...a){
  /* 054 */ const igCaber$0=function(){const b=$("#layer .sg-body");if(!b)return;const lim=()=>b.getBoundingClientRect().top<110;let k=1;b.style.setProperty("--sgk","1");for(let n=0;n<6&&lim();n++){k-=.08;b.style.setProperty("--sgk",k.toFixed(2))}
  if(lim()){const li=[...b.querySelectorAll(".sg-l li")];while(li.length>1&&lim())li.pop().remove()}};
  /* 073 */ const igCaber$1=function(){const r=igCaber$0.apply(this,arguments);try{const b=$("#layer .sg-body"),a=$("#layer .sg-art"),si=$("#layer .story-in");if(b&&a&&si){a.style.height="";a.hidden=false;const sv=a.querySelector("svg");if(sv){const bt=b.getBoundingClientRect().top,ab=sv.getBoundingClientRect().bottom;
  if(ab>bt-10){const h=bt-si.getBoundingClientRect().top-12;if(h<190)a.hidden=true;else a.style.height=h+"px"}}}}catch(e){}return r};
  return igCaber$1.apply(this,a)}
function igWire(...a){
  /* 059 */ const igWire$1=function(el){if(!el)return;let x0=0,y0=0,on=false,modo="",dr=null,lx=0,lt=0,vel=0,ly=0,lty=0,vy=0;const si=el.querySelector(".story-in");
  el.addEventListener("touchstart",e=>{if(e.target.closest(".s-f,.s-h,.us-it")||IG_DIG||VIRANDO)return;const t=e.touches[0];x0=lx=t.clientX;y0=ly=t.clientY;lt=lty=Date.now();on=true;modo="";dr=null;vel=0;vy=0},{passive:true});
  el.addEventListener("touchmove",e=>{if(!on)return;const t=e.touches[0],dx=t.clientX-x0,dy=t.clientY-y0,now=Date.now();
    if(now>lty){vy=(t.clientY-ly)/(now-lty);ly=t.clientY;lty=now}
    if(!modo){if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.2)modo="lado";else if(dy>30&&dy>Math.abs(dx)*1.2)modo="baixo";else if(dy<-30&&-dy>Math.abs(dx)*1.2)modo="cima"}
    if(modo==="baixo"&&si){if(e.cancelable)e.preventDefault();el.classList.remove("segurando");const k=Math.max(0,dy-30);si.style.transition="none";si.style.transform=`translateY(${k}px) scale(${Math.max(.85,1-k/1600)})`;el.style.backgroundColor=`rgb(0 0 0 / ${Math.max(.3,1-k/500)})`}
    if(modo==="lado"){e.preventDefault();if(now>lt){vel=(t.clientX-lx)/(now-lt);lx=t.clientX;lt=now}
      if(!dr){dr=igDragIni(dx<0?1:-1)||{falhou:true}}
      if(dr&&!dr.falhou)igDragMove(dr,dx-(dx<0?-14:14))}},{passive:false});
  const volta=()=>{if(!si)return;si.style.transition="transform .22s cubic-bezier(.3,.7,.4,1)";si.style.transform="";el.style.backgroundColor="";setTimeout(()=>{si.style.transition=""},240)};
  el.addEventListener("touchend",e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    if(modo==="baixo"){e.preventDefault();if(dy>140||(vy>.55&&dy>50))igFechar();else{volta();storyRetoma()}return}
    if(modo==="lado"){e.preventDefault();if(dr&&!dr.falhou)igDragFim(dr,dx-(dx<0?-14:14),vel);else if(Math.abs(dx)>60)storySec(dx<0?1:-1);dr=null;return}
    if(modo==="cima"&&dy<-80){e.preventDefault();const pid=$("#s-acts")?.dataset.pid;if(pid)igLerMateria(pid)}},{passive:false});
  el.addEventListener("touchcancel",()=>{if(dr&&!dr.falhou)igDragFim(dr,0,0);dr=null;if(modo==="baixo")volta();on=false},{passive:true})};
  return igWire$1.apply(this,a)}

