/* ===== 217 (02/12, Pedro): comentários na matéria =====
   Antes, o fim da matéria tinha "O que você acha?" com dois botões: "Publicar comentário" (que na verdade reposta a
   notícia no perfil, com um texto) e "No giro" (o giro está fora do ar por enquanto: FT182_ESCONDE). Não mostrava nenhum
   comentário já feito. Agora:
   - mostra os principais comentários da notícia (até 3: os mais curtidos, depois os mais novos) e "Ver todos os N";
   - "Escreva um comentário…" abre a mesma folha de comentários do Feed, já com o teclado;
   - o repost continua, com o nome certo: "Repostar com comentário";
   - "No giro" só aparece quando o giro está no ar. */
var MC217_T=0;
function mc217Topo(pid){try{const cm=socialOf(pid).cm.slice();const n=c=>{try{const s=CC8.m[cc8K(c.uid,c.id)];return s?s.size:0}catch(e){return 0}};
  return {total:cm.length,l:cm.map(c=>({c,n:n(c)})).sort((a,b)=>b.n-a.n||b.c.at-a.c.at).slice(0,3)}}catch(e){return {total:0,l:[]}}}
function mc217HTML(pid){const t=mc217Topo(pid),id=esc(pid);
  let h=`<div class="mc217-h"><b>Comentários</b>${t.total?`<span>${t.total}</span>`:""}</div>`;
  if(t.l.length)h+=`<ul class="mc217-l">${t.l.map(({c,n})=>`<li><button type="button" data-mc217ver="${id}">${avatar(c.uid)}<span class="mc217-c"><b>${esc(nomeDe(c.uid))}</b><span class="mc217-t">${esc(c.texto)}</span><i>${esc(quando(c.at))}${n?` · ${n} ${n===1?"curtida":"curtidas"}`:""}</i></span></button></li>`).join("")}</ul>`;
  else h+=`<p class="mc217-vz">Ninguém comentou ainda.</p>`;
  if(t.total>t.l.length)h+=`<button type="button" class="mc217-ver" data-mc217ver="${id}">Ver todos os ${t.total} comentários</button>`;
  h+=`<button type="button" class="mc217-novo" data-mc217com="${id}">${S.uid?avatar(S.uid):""}<span>Escreva um comentário…</span></button>`;
  const rep=S.membro&&PUB.on!==false,giro=rep&&!(typeof ft182Esc==="function"&&ft182Esc("giro"));
  if(rep)h+=`<div class="fc105-mcb mc217-b"><button type="button" class="btn ghost" data-cn102envp="${id}">${fc105Svg(CN102_ICO.ana)}Repostar com comentário</button>${giro?`<button type="button" class="btn ghost" data-cn102envs="${id}">${fc105Svg(CN102_ICO.story)}No giro</button>`:""}</div>`;
  return h}
fc105Mat=function(pid){const m=$("#layer .mat");if(!m||!pautaById(pid))return;let box=m.querySelector(".fc105-mc");
  if(!box){const ref=m.querySelector(".mat-pe,.mat-prox,.mat-rod");if(!ref)return;ref.insertAdjacentHTML("beforebegin",`<div class="fc105-mc mc217 gut" data-mc217="${esc(pid)}"></div>`);box=m.querySelector(".fc105-mc")}
  box.innerHTML=mc217HTML(pid);
  try{const b=box.querySelector("[data-cn102envp] .cn102-i");if(b&&typeof VN112_IC!=="undefined"&&VN112_IC.rp)b.innerHTML=VN112_IC.rp.replace(/^<svg[^>]*>|<\/svg>$/g,"")}catch(e){}
  try{if(typeof V8!=="undefined"&&V8.on&&Date.now()-CC8.t>60000&&Date.now()-MC217_T>60000){MC217_T=Date.now();cc8Carregar().then(()=>mc217Refaz(pid)).catch(()=>{})}}catch(e){}};
function mc217Refaz(pid){try{const q=$("#layer .mat .mc217");if(q&&q.dataset.mc217===pid)fc105Mat(pid)}catch(e){}}
{const _us217=updateSocial;updateSocial=function(pid){const r=_us217.apply(this,arguments);mc217Refaz(pid);return r}}
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;let b;
  if(b=t.closest("[data-mc217ver]")){e.preventDefault();e.stopPropagation();openComments(b.dataset.mc217ver);return}
  if(b=t.closest("[data-mc217com]")){e.preventDefault();e.stopPropagation();if(typeof precisaConta==="function"&&precisaConta())return;openComments(b.dataset.mc217com);
    /* 220: o foco tem de ser pedido dentro do próprio toque, senão o iPhone não abre o teclado */
    const foca=()=>{try{const i=document.getElementById("ctext");if(i&&document.activeElement!==i)i.focus({preventScroll:true})}catch(_){}};foca();setTimeout(foca,80)}},true);
