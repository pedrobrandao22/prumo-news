/* ===== 223 (03/12, Pedro): curtas com foto (quando houver), no Feed em carrosséis e num giro =====
   "Pode ter miniatura, mas não é obrigatório." · "Faria mais sentido vir antes do Para acompanhar." · "Poderia incluir as
   curtas no feed? Todas resumidas em 1 ou poucos carrosséis, 1 curta por página: 'Outras notícias de Esportes'." · "Mesma
   coisa para o Giro."
   1. FOTO: a curta usa o mesmo banco de fotos das notícias (fotoDe com uma notícia de faz de conta: título, texto e seção).
      Sem foto que combine, fica sem foto. A mesma foto não se repete em duas curtas (pode repetir a de uma notícia completa).
   2. CAPA: "Mais notícias" sobe para antes de "Para acompanhar" (a troca é no 200-capa.js) e ganha miniatura à direita.
   3. FEED: um carrossel por seção ("Outras notícias de Esportes", "Demais notícias"), até 10 curtas, 1 por página, no meio
      das notícias (depois da 3ª, da 7ª, da 11ª…; o que sobrar vai para o fim). A lista do fim fica só com as breves antigas.
   4. GIRO: um quadro "Mais notícias" no fim da fila do topo, com até 15 curtas (as de mais veículos primeiro).
   Cada bloco (CT223.capa, .feed, .giro) desliga sozinho. Nomes com o prefixo ct223. */
var CT223={foto:true,feed:true,giro:true,fc:{},fk:""};
function ct223Hash(s){let h=0;s=String(s||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
/* fotos de todas as curtas de uma vez (para não repetir a mesma foto); refaz quando a edição ou o banco de fotos muda */
function ct223Fotos(){const l=ct222Lista().filter(b=>b.texto);const k=(FEED&&FEED.atualizado_em||"")+"|"+l.length+"|"+((typeof FOTOS_ARQ!=="undefined"&&FOTOS_ARQ&&FOTOS_ARQ.gerado)||"");
  if(CT223.fk===k)return CT223.fc;const m={},usadas=new Set();
  l.slice().sort((a,b)=>(+b.veiculos||0)-(+a.veiculos||0)).forEach(b=>{try{
    /* 03/12 (Pedro: "nas curtas pode apertar; aqui a imagem não é tão relevante"): a foto só vale quando o assunto dela abre o
       título. Procura só no começo do título (60%), sem o texto: "Incêndio atinge supermercado… e esvazia hospital" não
       ganha foto de hospital, nem "Noruega troca o presidente do Nobel, e Trump critica" o retrato do Trump. */
    const f=fotoDe({id:"ct-"+ct223Hash(b.url),secao:b.secao==="demais"?"brasil":(b.secao||"brasil"),tema:"",tipo:"pontual",neutro:{titulo:ct223Comeco(b.titulo),texto:"",pontos:[]}});
    /* e o título inteiro com o texto também tem de dar foto: "Bolsa Família" cortado puxava a foto da Bolsa de Valores */
    if(f&&!fotoDe({id:"ct-"+ct223Hash(b.url)+"i",secao:b.secao==="demais"?"brasil":(b.secao||"brasil"),tema:"",tipo:"pontual",neutro:{titulo:b.titulo,texto:b.texto,pontos:[]}}))return;
    if(f&&f.url&&!usadas.has(f.url)){usadas.add(f.url);m[b.url]=f}}catch(e){}});
  CT223.fk=k;CT223.fc=m;return m}
function ct223Comeco(t){t=String(t||"");const n=Math.max(30,Math.round(t.length*.6));if(t.length<=n)return t;const c=t.slice(0,n+1);const k=c.lastIndexOf(" ");return (k>20?c.slice(0,k):c.slice(0,n)).replace(/[\s,;:—–-]+$/,"")}
function ct223Foto(b){if(!CT223.foto||!b||!b.texto)return null;try{return ct223Fotos()[b.url]||null}catch(e){return null}}
function ct223Img(f,cls){return `<img class="${cls}" src="${escU(fotoSrc(f.url))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="const p=this.parentElement;this.remove();if(p)p.classList.add('ct223-semf')">`}
/* 2. Capa: miniatura à direita */
{const _it223=ct222Item;ct222Item=function(b){const h=_it223.apply(this,arguments);const f=ct223Foto(b);if(!f)return h;
  return h.replace(/^<li><button type="button" /,'<li class="ct223-cf"><button type="button" ').replace(/<\/button><\/li>$/,`<span class="ct223-th">${ct223Img(f,"")}</span></button></li>`)}}
/* a folha da curta: foto no alto, com o crédito dentro */
{const _ab223=ct222Abre;ct222Abre=function(url){const r=_ab223.apply(this,arguments);try{const b=(FEED.breves||[]).find(x=>x&&x.url===url),f=ct223Foto(b),tx=document.querySelector(".sheet .ct222-tx");
  if(f&&tx&&!document.querySelector(".sheet .ct223-fo")){const h3=tx.previousElementSibling;(h3||tx).insertAdjacentHTML("beforebegin",`<div class="ct223-fo">${ct223Img(f,"")}${credHTML(f.credito||"Foto de arquivo","ct223-cr")}</div>`)}}catch(e){}return r}}

/* 3. Feed: carrosséis */
function ct223Grupos(){const por={};ct222Lista().filter(b=>b.texto).forEach(b=>{const s=b.secao||"politica";(por[s]=por[s]||[]).push(b)});
  return ct222Secoes().filter(s=>(por[s]||[]).length).map(s=>({s,it:por[s].sort((x,y)=>(+y.veiculos||0)-(+x.veiculos||0)||(tms(y.hora)||0)-(tms(x.hora)||0)).slice(0,10)}))}
function ct223Slide(b,i,n){const f=ct223Foto(b);
  return `<button type="button" class="ct223-sl${f?" ct223-cfo":""}" data-ct222="${esc(b.url)}">${f?`<span class="ct223-im">${ct223Img(f,"")}${credHTML(f.credito||"Foto de arquivo","ct223-cr")}</span>`:""}<span class="ct223-tx"><b>${esc(b.titulo)}</b><span>${esc(b.texto)}</span><i>${esc(ct222Meta(b))}<em>${i+1} de ${n}</em></i></span></button>`}
function ct223Post(g){const nome=g.s==="demais"?"Demais notícias":"Outras notícias de "+secNome(g.s);
  return `<section class="ct223-p" data-ct223sec="${esc(g.s)}" style="--c:${secCor(g.s)}" aria-label="${esc(nome)}"><div class="ct223-ph gut"><span>${esc(g.s==="demais"?"Mais notícias":secNome(g.s))}</span><em>${g.it.length} ${g.it.length===1?"curta":"curtas"}</em></div><h3 class="gut">${esc(nome)}</h3><div class="ct223-tr">${g.it.map((b,i)=>ct223Slide(b,i,g.it.length)).join("")}</div></section>`}
function ct223Feed(){try{if(!CT223.feed)return;const box=document.getElementById("posts");if(!box||!FEED)return;
  if(typeof FILTRO==="undefined"||(FILTRO!=="tudo"&&String(FILTRO)[0]==="_")){box.querySelectorAll(".ct223-p").forEach(e=>e.remove());return}
  let gs=ct223Grupos();if(FILTRO!=="tudo")gs=gs.filter(g=>g.s===FILTRO);
  const tem=new Set([...box.querySelectorAll(".ct223-p")].map(e=>e.dataset.ct223sec));box.querySelectorAll(".ct223-p").forEach(e=>{if(!gs.some(g=>g.s===e.dataset.ct223sec))e.remove()});
  const posts=[...box.querySelectorAll(":scope > article.post, :scope > .post")],fim=!document.getElementById("mais");
  gs.forEach((g,k)=>{if(tem.has(g.s))return;const alvo=posts[2+4*k];
    if(alvo)alvo.insertAdjacentHTML("afterend",ct223Post(g));else if(fim){const ult=[...box.children].filter(e=>e.matches(".post,.ct223-p")).pop();if(ult)ult.insertAdjacentHTML("afterend",ct223Post(g));else box.insertAdjacentHTML("beforeend",ct223Post(g))}})}catch(e){}}
{const _rp223=renderPosts;renderPosts=function(){const r=_rp223.apply(this,arguments);ct223Feed();ct223Lista();return r}}
{const _cm223=carregarMais;carregarMais=function(){const r=_cm223.apply(this,arguments);ct223Feed();setTimeout(ct223Feed,60);return r}}
/* a lista do fim do Feed fica só com as breves sem texto (as curtas já estão nos carrosséis) */
function ct223Lista(){try{if(!CT223.feed)return;const x=document.getElementById("extra");if(!x)return;x.querySelectorAll(".brv li").forEach(li=>{if(li.querySelector(".ct222-x"))li.hidden=true});
  const sec=x.querySelector(".brv")&&x.querySelector(".brv").closest(".sec");if(sec)sec.hidden=!x.querySelector(".brv li:not([hidden])")}catch(e){}}

/* 4. Giro "Mais notícias" */
function ct223Quadros(){return ct222Lista().filter(b=>b.texto).sort((x,y)=>(+y.veiculos||0)-(+x.veiculos||0)||(tms(y.hora)||0)-(tms(x.hora)||0)).slice(0,15).map(b=>({id:"ct:"+ct223Hash(b.url),b}))}
function ct223Vistos(){try{return new Set(JSON.parse(localStorage.getItem("prumo-curtas-vistas")||"[]"))}catch(e){return new Set()}}
function ct223Viu(id){try{const v=ct223Vistos();v.add(id);localStorage.setItem("prumo-curtas-vistas",JSON.stringify([...v].slice(-120)))}catch(e){}}
{const _il223=igLista;igLista=function(sec){if(sec==="_mais"){const fr=CT223.giro?ct223Quadros():[];return {ps:fr,itens:fr}}return _il223.apply(this,arguments)}}
{const _sp223=stPs;stPs=function(){if(ST&&ST.sec==="_mais")return ST.itens||[];return _sp223.apply(this,arguments)}}
{const _in223=igNomeSt;igNomeSt=function(sec){return sec==="_mais"?"Mais notícias":_in223.apply(this,arguments)}}
{const _so223=storyOrdem;storyOrdem=function(){const L=_so223.apply(this,arguments);try{if(CT223.giro&&L.length>1&&!L.includes("_mais")&&ct223Quadros().length)return L.concat(["_mais"])}catch(e){}
  if(ST&&ST.sec==="_mais"&&!L.includes("_mais"))return L.concat(["_mais"]);return L}}
function ct223Desenha(){const fr=(ST.itens||[])[ST.i];if(!fr)return closeLayer();const b=fr.b,vazioS=!$("#layer").innerHTML,f=ct223Foto(b),sec=b.secao||"politica",cor=secCor(sec);
  ct223Viu(fr.id);ST.palavras=(b.titulo+" "+b.texto).split(/\s+/).length;
  const nf=(()=>{try{return nomeFonte(b.fonte)}catch(e){return String(b.fonte||"")}})();
  $("#layer").innerHTML=`<div class="story sg ct223-st${f?" com-foto":""}" data-sec="${esc(sec==="demais"?"brasil":sec)}" style="--c:${cor}" role="dialog" aria-modal="true" aria-label="Mais notícias"><div class="story-in">
    <div class="sg-bg paper" data-sec="${esc(sec==="demais"?"brasil":sec)}">${f?`<img src="${escU(fotoSrc(f.url))}" alt="" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.story').classList.remove('com-foto');this.remove()">`:""}</div>
    <div class="sg-sh"></div>
    <div class="bars">${ST.itens.map((_,k)=>`<i class="${k<ST.i||(k===ST.i&&!PREF.storyAuto)?"on":""}">${k===ST.i&&PREF.storyAuto?"<b></b>":""}</i>`).join("")}</div>
    <div class="s-h"><span class="ph-av sg-av ct223-av"><i>+</i></span><span class="sg-who"><b>Mais notícias</b><span>${esc(secNome(sec))}</span></span><span class="s-hb"><button type="button" data-sauto aria-pressed="${!!PREF.storyAuto}" aria-label="${PREF.storyAuto?"Parar de passar sozinho":"Passar sozinho"}">${PREF.storyAuto?'<svg viewBox="0 0 24 24"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>'}</button><button type="button" data-close aria-label="Fechar">${ICON.close}</button></span></div>
    <button type="button" class="tap l" data-sgo="-1" aria-label="Anterior"></button><button type="button" class="tap r" data-sgo="1" aria-label="Próxima"></button>
    <div class="sg-body"><span class="sg-k">${esc(secNome(sec))}</span><h2>${esc(b.titulo)}</h2><p class="ct223-sx">${esc(b.texto)}</p><span class="ct223-sm">${esc(ct222Meta(b))}</span>${f?credHTML(f.credito||"Foto de arquivo","sg-cr"):""}</div>
    <div class="s-f sg-f ct223-sf" id="s-acts"><a class="ct223-ler" href="${escU(b.url)}" target="_blank" rel="noopener">Ler em ${esc(nf)} ›</a></div>
  </div></div>`;
  try{igWire($("#layer .story"))}catch(e){}if(vazioS&&pushH())HST++;try{storyAuto({neutro:{titulo:b.titulo,texto:b.texto}})}catch(e){}try{igEntra()}catch(e){}try{igCaber()}catch(e){}try{renderSecs()}catch(e){}}
{const _ds223=drawStory;drawStory=function(){if(ST&&ST.sec==="_mais"){clearTimeout(ST.timer);return ct223Desenha()}return _ds223.apply(this,arguments)}}
function ct223AbreGiro(){const fr=ct223Quadros();if(!fr.length)return;try{uso("giro_curtas")}catch(e){}if($("#layer").innerHTML&&!$("#layer .story"))closeLayer();const v=ct223Vistos();let i=fr.findIndex(x=>!v.has(x.id));
  ST={sec:"_mais",ids:fr.map(x=>x.id),itens:fr,i:i<0?0:i,ordem:secsStory().map(s=>s.id)};drawStory()}
function ct223Quadro(){try{const box=document.getElementById("secs");if(!box)return;const velho=box.querySelector("[data-ct223giro]");if(!CT223.giro){if(velho)velho.remove();return}
  const fr=ct223Quadros();if(!fr.length){if(velho)velho.remove();return}const v=ct223Vistos(),nn=fr.filter(x=>!v.has(x.id)).length,pr=(fr.find(x=>!v.has(x.id))||fr[0]).b,f=ct223Foto(pr);
  const tit=pr.titulo.length>62?pr.titulo.slice(0,60).replace(/\s+\S*$/,"")+"…":pr.titulo;
  const h=`<button type="button" class="sb ig-s vn-tb" data-ct223giro aria-label="Mais notícias: ${fr.length} curtas${nn?", "+nn+" não vistas":""}"><span class="ig-r${nn?"":" visto"}"><span class="ig-f"></span><span class="vn-tl ct223-tl" aria-hidden="true"><span class="vn-tl-bg">${f?ct223Img(f,""):""}</span><span class="vn-tl-tx"><small>Curtas</small><b>${esc(tit)}</b></span></span></span><b>Mais notícias</b></button>`;
  if(velho){if(velho.dataset.ct223k===pr.url+"|"+nn)return;velho.remove()}
  const ag=box.querySelector("[data-igagenda]");if(ag)ag.insertAdjacentHTML("beforebegin",h);else box.insertAdjacentHTML("beforeend",h);const n=box.querySelector("[data-ct223giro]");if(n)n.dataset.ct223k=pr.url+"|"+nn}catch(e){}}
{const _rs223=renderSecs;renderSecs=function(){const r=_rs223.apply(this,arguments);ct223Quadro();return r}}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#secs [data-ct223giro]");if(!b)return;e.preventDefault();e.stopPropagation();
  (window.comTransicao||((o,f)=>f()))(b.querySelector(".vn-tl")||b,()=>ct223AbreGiro(),".story-in")},true);
