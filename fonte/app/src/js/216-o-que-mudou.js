/* ===== 216 (02/12, Pedro): o que mudou desde que você leu =====
   "Quando uma notícia é atualizada ou corrigida, tem de ficar claro o que mudou desde a última vez que o leitor leu.
   Principalmente no texto interno: é muito texto para ficar procurando as mudanças ou relendo tudo."
   1. Na matéria que a pessoa já tinha lido e que mudou depois: uma linha pequena antes do texto ("Trechos novos
      sublinhados · o que mudou"), sem caixa; no texto, as frases que não estavam lá ganham um sublinhado discreto; na
      lista "Atualizações", no fim, as novas levam um ponto, e a linha do alto leva até ela.
      O app guarda no aparelho só uma marca (número) de cada frase lida, nunca o texto. Quem leu antes desta versão não tem
      essas marcas: vê o quadro e a lista, sem o sublinhado.
      Texto quase todo reescrito (mais de 70% de frases novas): não sublinha tudo; a linha diz que o texto foi reescrito.
   2. No carrossel do Feed de uma cobertura que mudou depois que a pessoa leu: o quadro "O que mudou" vem logo depois da
      capa (antes só existia nas notícias grandes, e em 3º ou 4º lugar). O carrossel é sempre montado com o título, os
      pontos e o contexto de agora, então o antigo não aparece mais. */
var MU216={},MU216_TX=(function(){try{const o=JSON.parse(localStorage.getItem("prumo-lidas-tx")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}})();
function mu216H(s){s=String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return s?h.toString(36):""}
function mu216Frases(p){const out=[];["neutro","direita","esquerda"].forEach(l=>{const v=p&&p[l];if(v&&typeof v==="object")frases(v.texto).forEach(f=>{const h=mu216H(f);if(h)out.push(h)})});
  [p&&p.contexto,p&&p.proximo].forEach(t=>frases(t).forEach(f=>{const h=mu216H(f);if(h)out.push(h)}));return [...new Set(out)].slice(0,60)}
function mu216Guarda(p){try{if(!p||!p.id)return;MU216_TX[p.id]=mu216Frases(p);const ks=Object.keys(MU216_TX);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete MU216_TX[k]);
  localStorage.setItem("prumo-lidas-tx",JSON.stringify(MU216_TX))}catch(e){}}
/* o que entrou depois de "desde": atualizações e correções, a mais nova primeiro */
function mu216Novas(p,desde){try{const t0=tms(desde);if(!t0)return [];const cor=new Set((p.correcoes||[]).filter(x=>x&&x.texto).map(x=>mu216H(x.texto)));
  let l=(Array.isArray(p.atualizacoes)?p.atualizacoes:[]).filter(x=>x&&x.texto&&tms(x.hora)>t0).map(x=>({hora:x.hora,texto:x.texto,cor:cor.has(mu216H(x.texto))}));
  (p.correcoes||[]).forEach(x=>{if(x&&x.texto&&tms(x.hora)>t0&&!l.some(y=>mu216H(y.texto)===mu216H(x.texto)))l.push({hora:x.hora,texto:x.texto,cor:true})});
  try{if(typeof mt158Ups==="function"){const d=mt158Ups(l);if(Array.isArray(d)&&d.length)l=d.map(x=>({...x,cor:!!x.cor||cor.has(mu216H(x.texto))}))}}catch(e){}
  return l.sort((a,b)=>tms(b.hora)-tms(a.hora))}catch(e){return []}}
/* antes de a leitura nova ser registrada: guarda de quando era a leitura anterior e as frases que ela viu */
{const _ml216=marcarLida;marcarLida=function(pid){let p=null;
  try{p=pautaById(pid);const t=p&&LIDAS.get(pid);
    if(p&&t&&!lidaAtual(p)){const ant=MU216[pid];if(!ant||ant.u!==ultimaAtualizacao(p))MU216[pid]={desde:t,u:ultimaAtualizacao(p),fr:Array.isArray(MU216_TX[pid])?new Set(MU216_TX[pid]):null}}}catch(e){}
  const era=!!(p&&lidaAtual(p));const r=_ml216.apply(this,arguments);
  try{if(p&&(!era||!MU216_TX[pid]))mu216Guarda(p)}catch(e){}
  return r}}
/* sublinha, dentro de um bloco de texto, as frases que não estavam na leitura anterior */
function mu216Marca(bloco,fr){try{const ps=[...bloco.querySelectorAll("p")];const alvos=[];let tot=0;
  ps.forEach(pe=>{const nos=[];const w=document.createTreeWalker(pe,NodeFilter.SHOW_TEXT);let n;let txt="";while((n=w.nextNode())){nos.push([n,txt.length]);txt+=n.nodeValue}
    let pos=0;frases(txt).forEach(f=>{const i=txt.indexOf(f,pos);if(i<0)return;pos=i+f.length;tot++;if(!fr.has(mu216H(f)))alvos.push([nos,i,i+f.length])})});
  if(!alvos.length||tot<1)return {n:0,tot};
  if(tot>=3&&alvos.length/tot>.7)return {n:alvos.length,tot,reescrito:true};
  const acha=(nos,off,fim)=>{for(let k=nos.length-1;k>=0;k--){const [no,ini]=nos[k];if(off>ini||(off===ini&&!fim))return [no,off-ini]}return [nos[0][0],0]};
  let feitas=0;alvos.reverse().forEach(([nos,a,b])=>{try{const r=document.createRange();const [n1,o1]=acha(nos,a,false),[n2,o2]=acha(nos,b,true);r.setStart(n1,o1);r.setEnd(n2,o2);
    const m=document.createElement("mark");m.className="mu216-n";r.surroundContents(m);feitas++}catch(e){}});
  return {n:feitas,tot}}catch(e){return {n:0,tot:0}}}
function mu216NaMateria(pid){try{const m=$("#layer .mat"),p=pautaById(pid),st=MU216[pid];if(!m||!p||!st||MAT_PID!==pid||m.querySelector(".mu216"))return;
  if(st.u!==ultimaAtualizacao(p))return;
  const nov=mu216Novas(p,st.desde);const corpo=m.querySelector(".mat-p");let marc={n:0,tot:0};
  if(corpo&&st.fr&&st.fr.size)marc=mu216Marca(corpo,st.fr);
  if(!nov.length&&!marc.n)return;
  /* 02/12 (Pedro: "o quadro logo no início ficou muito chamativo; queria algo mais clean"): no alto fica só uma linha
     pequena, sem caixa; o que mudou está na lista "Atualizações", no fim (as novas com um ponto), e a linha leva até lá */
  const temLista=!!m.querySelector(".cpx-up")&&nov.length>0;
  const txt=marc.reescrito?"Texto reescrito desde a sua leitura":marc.n?"Trechos novos sublinhados":"Atualizada desde a sua leitura";
  const h=`<p class="mu216" role="note">${esc(txt)}${temLista?` · <button type="button" data-mu216>o que mudou</button>`:""}</p>`;
  const ref=corpo||m.querySelector(".mat-30");if(ref)ref.insertAdjacentHTML("beforebegin",h);
  /* na lista do fim, um ponto nas atualizações novas */
  const t0=tms(st.desde),chaves=new Set(nov.map(x=>mu216H(x.texto)));
  m.querySelectorAll(".cpx-up li").forEach(li=>{const t=li.querySelector("time");const tx=(li.textContent||"").slice(t?(t.textContent||"").length:0);if(chaves.has(mu216H(tx)))li.classList.add("mu216-li")});
}catch(e){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mu216]");if(!b)return;const m=$("#layer .mat"),li=m&&(m.querySelector(".cpx-up li.mu216-li")||m.querySelector(".cpx-up"));
  if(m&&li){const bl=li.closest(".cpx-bl")||li;m.scrollTo({top:m.scrollTop+bl.getBoundingClientRect().top-m.getBoundingClientRect().top-70,behavior:"smooth"})}});
{const _mm216=mt202Monta;mt202Monta=function(pid,manter){const r=_mm216.apply(this,arguments);try{mu216NaMateria(pid)}catch(e){}return r}}

/* 2. carrossel do Feed: cobertura que mudou depois da leitura abre com "O que mudou" logo depois da capa */
function mu216DesdeFeed(p){try{if(!p||p.tipo==="pontual")return "";const st=MU216[p.id];if(st&&st.u===ultimaAtualizacao(p))return st.desde;
  const t=LIDAS.get(p.id);return t&&!lidaAtual(p)?t:""}catch(e){return ""}}
{const _ss216=slidesSociais;slidesSociais=function(p){const out=_ss216.apply(this,arguments);
  try{const desde=mu216DesdeFeed(p);if(!desde||!Array.isArray(out)||out.length<2)return out;
    const nov=mu216Novas(p,desde);if(!nov.length)return out;
    const cor=secCor(secOf(p));
    const sl=`<div class="sl ss ss-fato ss-atu mu216-sl" style="--c:${cor}"><span class="ss-k">O que mudou desde que você leu</span><ul class="ss-ul">${nov.slice(0,3).map(u=>{let q="";try{q=quando(u.hora)}catch(e){}return `<li>${q?`<em>${esc(q)}</em>`:""}${u.cor?"Correção: ":""}${marcarTermos(ssCorta(u.texto,170))}</li>`}).join("")}</ul></div>`;
    const resto=out.filter((h,i)=>i===0||!/class="sl ss ss-fato ss-atu"/.test(h));   // o quadro "O que mudou" de antes sai: este o substitui
    resto.splice(1,0,sl);return resto}catch(e){return out}}}
