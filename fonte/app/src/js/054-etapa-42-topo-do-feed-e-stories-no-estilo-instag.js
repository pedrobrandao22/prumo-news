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
function igLerMateria(pid){if(ST){clearTimeout(ST.timer);ST.timer=0}uso("story_materia");abrirMateria(pid)}

/* story em tela cheia */
function igLinhas(p,L){const fr=ssFrasesSociais(p,L).slice(0,4);const tit=norm(versao(p,L).titulo||"");
  return fr.filter(t=>norm(t)!==tit).slice(0,3)}

function igCaber(){const b=$("#layer .sg-body");if(!b)return;const lim=()=>b.getBoundingClientRect().top<110;let k=1;b.style.setProperty("--sgk","1");for(let n=0;n<6&&lim();n++){k-=.08;b.style.setProperty("--sgk",k.toFixed(2))}
  if(lim()){const li=[...b.querySelectorAll(".sg-l li")];while(li.length>1&&lim())li.pop().remove()}}
function igWire(){}

