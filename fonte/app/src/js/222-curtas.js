/* ===== 222 (03/12, Pedro): curtas — mais notícias no Prumo =====
   "Em qualquer site de notícia a gente encontra mais de 50 chamadas por dia. Por que não trazer todas?"
   As notícias completas continuam como são. O volume vem das CURTAS: breves com "texto" (título + 2 ou 3 frases escritas
   pelo Prumo; tools/curtas.py, tarefa "Versões e curtas"). O que não cabe nas seções fica em "Demais notícias".
   - Capa: bloco "Mais notícias", por seção (as do leitor, na ordem dele; "Demais notícias" por último), 4 por seção e
     "mais N" para abrir o resto. Sem foto, por decisão do Pedro para esta fase (só texto, bem compacto).
   - Feed: a lista do fim ("Mais notícias") mostra o texto da curta embaixo do título.
   - Toque: abre a folha com o texto inteiro, quantos veículos noticiaram e o link do veículo. */
function ct222Lista(){try{const oc=PREF.ocultas||[];return (FEED&&FEED.breves||[]).filter(b=>b&&b.titulo&&b.url&&!oc.includes(b.secao||"politica"))}catch(e){return []}}
function ct222Secoes(){const ids=SECS().map(s=>s.id);if(!ids.includes("demais"))ids.push("demais");return ids}
function ct222Meta(b){const p=[];try{p.push(nomeFonte(b.fonte))}catch(e){p.push(String(b.fonte||""))}
  if(+b.veiculos>1)p.push(`${+b.veiculos} veículos`);try{if(tms(b.hora))p.push(horaDia(b.hora))}catch(e){}return p.filter(Boolean).join(" · ")}
function ct222Item(b){const urg=b.urgente&&tms(b.hora)&&Date.now()-tms(b.hora)<3*3600e3;
  return `<li><button type="button" data-ct222="${esc(b.url)}">${urg?`<em class="ug">Urgente</em>`:""}<b>${esc(b.titulo)}</b>${b.texto?`<span class="ct222-x">${esc(b.texto)}</span>`:""}<i>${esc(ct222Meta(b))}</i></button></li>`}
function ct222Capa(){const l=ct222Lista();if(!l.length)return "";const por={};l.forEach(b=>{const s=b.secao||"politica";(por[s]=por[s]||[]).push(b)});
  let h="";ct222Secoes().forEach(s=>{const it=(por[s]||[]).sort((x,y)=>(tms(y.hora)||0)-(tms(x.hora)||0));if(!it.length)return;const N=4;
    h+=`<section class="ct222-s" style="--c:${secCor(s)}"><h4>${esc(secNome(s))}</h4><ul>${it.slice(0,N).map(ct222Item).join("")}${it.length>N?`<li class="ct222-mais"><button type="button" data-ct222mais>mais ${it.length-N} de ${esc(secNome(s))}</button></li>${it.slice(N).map(ct222Item).join("").replace(/<li>/g,'<li class="ct222-ex">')}`:""}</ul></section>`});
  return h?`<div class="cp-h ct222-h"><h3>Mais notícias</h3></div><div class="ct222">${h}</div>`:""}
function ct222Abre(url){const b=(FEED&&FEED.breves||[]).find(x=>x&&x.url===url);if(!b)return;try{uso("curta")}catch(e){}
  let rp=null;try{const rel=agPid({texto:b.titulo});rp=rel&&pautaById(rel)}catch(e){}
  const nf=(()=>{try{return nomeFonte(b.fonte)}catch(e){return String(b.fonte||"")}})();
  sheet(secNome(b.secao||"politica"),`<h3 style="margin:0;font-family:var(--f-display);font-size:21px;line-height:1.25">${esc(b.titulo)}</h3>
    ${b.texto?`<p class="ct222-tx">${esc(b.texto)}</p>`:""}
    <p class="hint" style="margin:0">${esc(ct222Meta(b))}</p>
    ${rp?`<div class="card"><span class="hint">Relacionada no Prumo</span><button type="button" class="link" data-goto="${esc(rp.id)}">${esc(rp.neutro?.titulo||"")} ›</button></div>`:""}
    <a class="btn ghost" href="${escU(b.url)}" target="_blank" rel="noopener">Ler em ${esc(nf)} ›</a>`)}
/* a breve antiga (só título e link) e a curta abrem a mesma folha */
abrirBreve=function(i){const b=(window.BREVES||[])[i];if(b)ct222Abre(b.url)};
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;let b;
  if(b=t.closest("[data-ct222mais]")){e.preventDefault();e.stopPropagation();const s=b.closest(".ct222-s");if(s)s.classList.add("ct222-ab");return}
  if(b=t.closest("[data-ct222]")){e.preventDefault();e.stopPropagation();ct222Abre(b.dataset.ct222)}},true);
