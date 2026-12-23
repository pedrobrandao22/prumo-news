/* ---------- Etapa 76: primeira abertura guiada ---------- */
const TOUR_IC={capa:'<svg viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  feed:'<svg viewBox="0 0 24 24"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><rect x="4" y="13" width="16" height="7.5" rx="2"/></svg>',
  ativ:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  app:'<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>'};
/* 19/11 (Pedro): o desenho do post no guia usa os ícones de verdade do Feed (Curtir, Comentar, Repostar, Enviar, Guardar) */
function tr090Acoes(){const ic=(k,f)=>{try{return (typeof ICON!=="undefined"&&ICON[k])||f}catch(e){return f}};let rp="";try{rp=typeof VN112_IC!=="undefined"&&VN112_IC.rp||""}catch(e){}
  return `<em class="tr-a" title="Curtir">${ic("like","")}</em><em class="tr-a">${ic("cmt","")}<small>Comentar</small></em>${rp?`<em class="tr-a">${rp}<small>Repostar</small></em>`:""}<em class="tr-a tr-dir">${ic("send","")}</em><em class="tr-a">${ic("save","")}</em>`}
function tourTelas(...a){
  /* 090 */ const tourTelas$0=function(nome){return [
  {ic:"capa",k:"Capa",t:nome?`Bem-vindo, ${nome}`:"As notícias do dia",p:"A Capa traz o que importa hoje, em poucas linhas e sem viés. Toque na manchete para ler ali mesmo. Para ver como a direita ou a esquerda contam, toque na balança, no alto da Capa.",
    demo:`<div class="tr-capa tr214"><span class="tr214-top"><i class="tr-k"></i><span class="tr214-bal" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v16M7 20h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg></span></span><b></b><b class="c"></b><b class="c"></b></div>`/* 25/11 (testador): o desenho mostra a balança no alto da Capa, como diz o texto (antes, os botões Neutra/Direita/Esquerda sob a manchete, que não existem) */},
  {ic:"feed",k:"Feed e giros",t:"Notícias que dá para curtir",p:"No Feed, as notícias viram posts e giros, junto com o que seus amigos publicam. Curta, comente, vote nas enquetes e mande para quem quiser.",
    demo:`<div class="tr-feed"><span><i></i><i></i><i></i><i></i></span><div><b></b><b class="c"></b></div><p class="tr-acts">${tr090Acoes()}</p></div>`},
  {ic:"ativ",k:"Amigos e Atividade",t:"Seus amigos estão aqui",p:"Quem te convidou já é seu amigo. O sino no topo mostra quem curtiu, comentou ou te marcou, e quando uma cobertura que você segue ganha novidade.",
    demo:`<div class="tr-ativ"><p><i></i><span><b></b><b class="c"></b></span></p><p><i></i><span><b></b><b class="c"></b></span></p><p><i class="q"></i><span><b></b><b class="c"></b></span></p></div>`},
  {ic:"app",k:"Use como app",t:"Deixe na tela de início",p:/iPhone|iPad|iPod/i.test(navigator.userAgent)?"No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”. O Prumo abre como um app, mais rápido e em tela cheia.":"No Chrome, toque nos três pontinhos e depois em “Instalar app” ou “Adicionar à tela inicial”. O Prumo abre como um app, mais rápido e em tela cheia.",
    demo:`<div class="tr-app"><i></i><i></i><i class="p">P</i><i></i></div>`}]};
  /* 106 */ const tourTelas$1=function(nome){const ts=tourTelas$0.apply(this,arguments);
  try{if(FOCO_LIGADO){if(nome)ts[0].t=`Boas-vindas, ${nome}`;const f=ts.find(x=>x.ic==="feed");
    if(f){f.t="Notícias para conversar";f.p="No Feed, as notícias da edição viram posts e giros, junto com o que seus amigos publicam: comentários, relatos do que viram e análises. Comente, vote nas enquetes e mande para quem quiser."}}}catch(e){}return ts};
  /* 182 */ const tourTelas$2=function(){const l=tourTelas$1.apply(this,arguments);try{l.forEach(s=>{s.p=ft182Tour(s.p)})}catch(e){}return l};
  return tourTelas$2.apply(this,a)}
function abrirTour(...a){
  /* 090 */ const abrirTour$0=function(nome){const ts=tourTelas(nome);if($("#layer").innerHTML)closeLayer();uso("tour");
  $("#layer").innerHTML=`<div class="tour" role="dialog" aria-modal="true" aria-label="Como usar o Prumo"><button type="button" class="tr-pular" data-tourfim>Pular</button>
    <div class="tr-trilho">${ts.map((x,i)=>`<section class="tr-t" aria-label="${i+1} de ${ts.length}"><div class="tr-demo">${x.demo}</div><span class="tr-kk">${TOUR_IC[x.ic]}${esc(x.k)}</span><h2>${esc(x.t)}</h2><p>${esc(x.p)}</p></section>`).join("")}</div>
    <div class="tr-pe"><span class="tr-dots">${ts.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</span><button type="button" class="btn tr-prox" data-tourprox>Próximo</button></div></div>`;
  if(pushH())HST++;const tr=$("#layer .tr-trilho");
  const at=()=>{const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));document.querySelectorAll("#layer .tr-dots i").forEach((d,k)=>d.classList.toggle("on",k===i));const b=$("#layer .tr-prox");if(b)b.textContent=i>=ts.length-1?"Começar a ler":"Próximo";const pl=$("#layer .tr-pular");if(pl)pl.style.visibility=i>=ts.length-1?"hidden":"";return i};
  tr.addEventListener("scroll",()=>{clearTimeout(tr._t);tr._t=setTimeout(at,60)},{passive:true});
  try{localStorage.setItem("prumo-tour-visto","1")}catch(e){}};
  /* 150 */ const abrirTour$1=function(){const r=abrirTour$0.apply(this,arguments);try{if(SR150_INST){const t=[...document.querySelectorAll("#layer .tr-t")].pop();
  if(t&&!t.querySelector(".sr150-inst"))t.insertAdjacentHTML("beforeend",`<button type="button" class="btn sr150-inst" data-sr150inst>Instalar o Prumo neste celular</button>`)}}catch(e){}return r};
  /* 160 */ const abrirTour$2=function(){if(CO160.rec)return;return abrirTour$1.apply(this,arguments)};
  /* 210 */ const abrirTour$3=function(nome){try{if(nome===""&&!S.uid&&!CT210.tourSim&&window.__f4&&performance.now()-window.__f4.t>2000&&$("#v-capa .cpi-man")&&!$("#layer").innerHTML){ct210GuiaChip();return}}catch(e){}return abrirTour$2.apply(this,arguments)};
  return abrirTour$3.apply(this,a)}
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
  if(t.closest("[data-tourfim]")){e.stopPropagation();closeLayer();return}
  if(t.closest("[data-tourprox]")){e.stopPropagation();const tr=$("#layer .tr-trilho");if(!tr)return;const n=tr.children.length,i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));
    if(i>=n-1){closeLayer();if(VIEW!=="capa"&&VIEW!=="feed")go(RAIZ);return}tr.scrollTo({left:(i+1)*tr.clientWidth,behavior:ANIM_OK()?"smooth":"auto"});return}
  if(t.closest("[data-tourver]")){e.stopPropagation();abrirTour();return}},true);
/* quem acabou de entrar vê o guia no lugar do texto de boas-vindas */
/* rever em Perfil › Conta */

