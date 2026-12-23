/* ===== 222 (03/12, Pedro): curtas — mais notícias no Prumo =====
   "Em qualquer site de notícia a gente encontra mais de 50 chamadas por dia. Por que não trazer todas?"
   As notícias completas continuam como são. O volume vem das CURTAS: breves com "texto" (título + 2 ou 3 frases escritas
   pelo Prumo; tools/curtas.py, tarefa "Versões e curtas"). O que não cabe nas seções fica em "Demais notícias".
   - Capa: bloco "Mais notícias", por seção (as do leitor, na ordem dele; "Demais notícias" por último), 4 por seção e
     "mais N" para abrir o resto. Sem foto, por decisão do Pedro para esta fase (só texto, bem compacto).
   - Feed: a lista do fim ("Mais notícias") mostra o texto da curta embaixo do título.
   - Toque: abre a folha com o texto inteiro, quantos veículos noticiaram e o link do veículo. */
/* 04/12 (Leitor: Capa comprida): quantas curtas por seção a Capa mostra antes do "mais N" (n) e se o texto fica em 2 linhas (curto).
   resumo:true = a Capa mostra só as 8 curtas mais noticiadas, numa lista única (seção em cima do título, sem o texto), e um
   botão abre todas, por seção, ali mesmo. O texto da curta continua na folha, nos carrosséis do Feed e no giro. */
var CT222={n:4,curto:false,resumo:true,aberto:false};  /* resumo ligado em 04/12 23h (Pedro viu a imagem: "Pode sim"). Para desfazer: resumo:false */
function ct222Lista(){try{const oc=PREF.ocultas||[],visto=new Set();  /* 04/12: a mesma curta gravada duas vezes aparece uma vez só (fica a mais nova) */
  return (FEED&&FEED.breves||[]).filter(b=>b&&b.titulo&&b.url&&!oc.includes(b.secao||"politica")).slice().reverse().filter(b=>{const k=String(b.titulo).toLowerCase().replace(/\s+/g," ").trim();if(visto.has(k))return false;visto.add(k);return true}).reverse()}catch(e){return []}}
function ct222Secoes(){const ids=SECS().map(s=>s.id);if(!ids.includes("demais"))ids.push("demais");return ids}
function ct222Meta(b){const p=[];try{p.push(nomeFonte(b.fonte))}catch(e){p.push(String(b.fonte||""))}
  if(+b.veiculos>1)p.push(`${+b.veiculos} veículos`);try{if(tms(b.hora))p.push(horaDia(b.hora))}catch(e){}return p.filter(Boolean).join(" · ")}
function ct222Item(...a){
  /* 222 */ const ct222Item$0=function(b){const urg=b.urgente&&tms(b.hora)&&Date.now()-tms(b.hora)<3*3600e3;
  return `<li><button type="button" data-ct222="${esc(b.url)}">${urg?`<em class="ug">Urgente</em>`:""}<b>${esc(b.titulo)}</b>${b.texto?`<span class="ct222-x">${esc(b.texto)}</span>`:""}<i>${esc(ct222Meta(b))}</i></button></li>`};
  /* 223 */ const ct222Item$1=function(b){const h=ct222Item$0.apply(this,arguments);const f=ct223Foto(b);if(!f)return h;
  return h.replace(/^<li><button type="button" /,'<li class="ct223-cf"><button type="button" ').replace(/<\/button><\/li>$/,`<span class="ct223-th">${ct223Img(f,"")}</span></button></li>`)};
  return ct222Item$1.apply(this,a)}
function ct222Capa(){const l=ct222Lista();if(!l.length)return "";
  if(CT222.resumo&&!CT222.aberto&&l.length>8){const top=l.slice().sort((x,y)=>(+y.veiculos||0)-(+x.veiculos||0)||(tms(y.hora)||0)-(tms(x.hora)||0)).slice(0,8);
    return `<div class="cp-h ct222-h"><h3>Mais notícias</h3></div><div class="ct222 ct222-res"><section class="ct222-s"><ul>${top.map(b=>ct222Item(b).replace("<b>",`<em class="ct222-sec" style="color:${secCor(b.secao||"politica")}">${esc(secNome(b.secao||"politica"))}</em><b>`)).join("")}<li class="ct222-mais"><button type="button" data-ct222todas>Ver as ${l.length} curtas, por seção</button></li></ul></section></div>`}const por={};l.forEach(b=>{const s=b.secao||"politica";(por[s]=por[s]||[]).push(b)});
  let h="";ct222Secoes().forEach(s=>{const it=(por[s]||[]).sort((x,y)=>(tms(y.hora)||0)-(tms(x.hora)||0));if(!it.length)return;const N=CT222.n||4;
    h+=`<section class="ct222-s" style="--c:${secCor(s)}"><h4>${esc(secNome(s))}</h4><ul>${it.slice(0,N).map(ct222Item).join("")}${it.length>N?`<li class="ct222-mais"><button type="button" data-ct222mais>mais ${it.length-N} de ${esc(secNome(s))}</button></li>${it.slice(N).map(ct222Item).join("").replace(/<li>/g,'<li class="ct222-ex">')}`:""}</ul></section>`});
  return h?`<div class="cp-h ct222-h"><h3>Mais notícias</h3></div><div class="ct222${CT222.curto?" ct222-curto":""}">${h}</div>`:""}
function ct222Abre(...a){
  /* 222 */ const ct222Abre$0=function(url){const b=(FEED&&FEED.breves||[]).find(x=>x&&x.url===url);if(!b)return;try{uso("curta")}catch(e){}
  let rp=null;try{const rel=agPid({texto:b.titulo});rp=rel&&pautaById(rel)}catch(e){}
  const nf=(()=>{try{return nomeFonte(b.fonte)}catch(e){return String(b.fonte||"")}})();
  sheet(secNome(b.secao||"politica"),`<h3 style="margin:0;font-family:var(--f-display);font-size:21px;line-height:1.25">${esc(b.titulo)}</h3>
    ${b.texto?`<p class="ct222-tx">${esc(b.texto)}</p>`:""}
    <p class="hint" style="margin:0">${esc(ct222Meta(b))}</p>
    ${rp?`<div class="card"><span class="hint">Relacionada no Prumo</span><button type="button" class="link" data-goto="${esc(rp.id)}">${esc(rp.neutro?.titulo||"")} ›</button></div>`:""}
    <a class="btn ghost" href="${escU(b.url)}" target="_blank" rel="noopener">Ler em ${esc(nf)} ›</a>`)};
  /* 223 */ const ct222Abre$1=function(url){const r=ct222Abre$0.apply(this,arguments);try{const b=(FEED.breves||[]).find(x=>x&&x.url===url),f=ct223Foto(b),tx=document.querySelector(".sheet .ct222-tx");
  if(f&&tx&&!document.querySelector(".sheet .ct223-fo")){const h3=tx.previousElementSibling;(h3||tx).insertAdjacentHTML("beforebegin",`<div class="ct223-fo">${ct223Img(f,"")}${credHTML(f.credito||"Foto de arquivo","ct223-cr")}</div>`)}}catch(e){}return r};
  return ct222Abre$1.apply(this,a)}
/* a breve antiga (só título e link) e a curta abrem a mesma folha */
abrirBreve=function(i){const b=(window.BREVES||[])[i];if(b)ct222Abre(b.url)};
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;let b;
  if(b=t.closest("[data-ct222todas]")){e.preventDefault();e.stopPropagation();CT222.aberto=true;try{const y=window.scrollY;renderCapa();window.scrollTo(0,y)}catch(e){}return}
  if(b=t.closest("[data-ct222mais]")){e.preventDefault();e.stopPropagation();const s=b.closest(".ct222-s");if(s)s.classList.add("ct222-ab");return}
  if(b=t.closest("[data-ct222]")){e.preventDefault();e.stopPropagation();ct222Abre(b.dataset.ct222)}},true);
