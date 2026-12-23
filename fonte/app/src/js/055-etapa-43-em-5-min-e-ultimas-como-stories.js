/* ---------- Etapa 43: "Em 5 min" e "Últimas" como stories ---------- */
var ULT_VISTOS=new Set(lsArr("prumo-ult-vistos")) /* 22/12 (revisão): valor antigo ou estragado no aparelho não derruba mais o app */;
function ultKey(i){return i.pid+"|"+(i.hora||"")+"|"+(i.txt||"").slice(0,40)}
function cincoLista(){const top=ordenadas(visiveis()).filter(p=>!lidaAtual(p)).slice(0,5);return top.length?top:ordenadas(visiveis()).slice(0,5)}

function igSet(...a){
  /* 055 */ const igSet$0=function(sec,pos){const r=igLista(sec);let i;
  if(pos==="fim")i=r.ps.length-1;else if(pos==="novo"){i=sec==="_ult"?r.itens.findIndex(x=>!ULT_VISTOS.has(ultKey(x))):r.ps.findIndex(p=>!SEEN.has(seenKey(p)));if(i<0)i=0}else i=pos||0;
  ST={...(ST||{}),sec,ids:r.ps.map(p=>p.id),itens:r.itens,i};return r.ps.length};
  /* 056 */ const igSet$1=function(sec,pos){const n=igSet$0.apply(this,arguments);if(sec==="_ag"&&pos==="novo"){const k=ST.itens.findIndex(x=>!AG_VISTOS.has(x.chave));ST.i=k<0?0:k}return n};
  /* 058 */ const igSet$2=function(sec,pos){const n=igSet$1.apply(this,arguments);if(pos==="novo"&&sec!=="_ult"&&sec!=="_ag"){const ps=stPs();let k=ps.findIndex(p=>!p.__vis&&!SEEN.has(seenKey(p)));ST.i=k<0?0:k}return n};
  /* 068 */ const igSet$3=function(sec,pos){if(String(sec).indexOf("_u:")===0){const fr=pubStoriesDe(sec.slice(3));let i=pos==="fim"?fr.length-1:pos==="novo"?Math.max(0,fr.findIndex(x=>!PUB_VISTOS.has(x.id))):pos||0;ST={...(ST||{}),sec,ids:fr.map(x=>"us:"+x.id),itens:fr,i:Math.max(0,i)};return fr.length}return igSet$2.apply(this,arguments)};
  /* 080 */ const igSet$4=function(){const u=ST&&ST._uord;const r=igSet$3.apply(this,arguments);if(u&&ST&&!ST._uord)ST._uord=u;return r};
  /* 210 */ const igSet$5=function(sec,pos){const n=igSet$4.apply(this,arguments);try{if(CT210.pidAbre&&pos==="novo"){const k=stPs().findIndex(p=>p&&p.id===CT210.pidAbre&&!p.__vis);CT210.pidAbre=null;if(k>=0)ST.i=k}}catch(e){}return n};
  return igSet$5.apply(this,a)}
function igAbrir(sec){if(!FEED)return;uso(sec==="_5min"?"5min":"ultimas");if($("#layer").innerHTML&&!$("#layer .story"))closeLayer();
  const r=igLista(sec);if(!r.ps.length){toast("Nada por aqui agora.");return}
  ST={sec,ids:r.ps.map(p=>p.id),itens:r.itens,i:sec==="_5min"?0:0,ordem:secsStory().map(s=>s.id)};
  if(sec==="_ult"){const k=r.itens.findIndex(x=>!ULT_VISTOS.has(ultKey(x)));ST.i=k<0?0:k}
  drawStory()}
abrir5min=function(){igAbrir("_5min")};
abrirUltimas=function(){igAbrir("_ult")};

