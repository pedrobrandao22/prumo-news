/* ---------- 125: QA da noite (A) — colunas, seguir e reposts usados por várias pessoas em vários dias ----------
   1. Quem escreve vê as curtidas, os comentários e os votos de quem o segue nos próprios posts (e na Atividade);
      quem segue vê as respostas de quem escreveu. Os amigos do autor que você não conhece continuam fora (como antes).
   2. Repostar ou citar um post de quem você segue: o original aparece para você (antes, "Publicação indisponível"
      no seu próprio Feed) e o Feed junta original + repost ("Você repostou").
   3. Coluna aberta da página de uma hashtag: o Voltar devolve à hashtag.
   4. Textos: cartão da conversa diz "Coluna"; enviar e repostar post para seguidores dizem quem consegue abrir.
   Nomes globais com o prefixo qa125. */

/* ===== 1. reações entre quem escreve e quem segue ===== */
function qa125Conhece(u){try{return !!(u&&typeof V9!=="undefined"&&V9.on&&(CS123.sigo.has(u)||CS123.segs.some(s=>s.uid===u)))}catch(e){return false}}
function qa125VeReac(u,x){return !!u&&(ehVisivel(u)||!!(x&&u===x.autor)||qa125Conhece(u))}
{const _so=socialOf;socialOf=function(pid){const r=_so.apply(this,arguments);try{if(typeof PS==="undefined"||!PS.on||String(pid).indexOf("u:")!==0||!r)return r;
  const id=String(pid).slice(2),x=pubDe(id);if(!x)return r;const lk=new Set(r.likes||[]);let mudou=false;
  (PS.lk[id]||new Set()).forEach(u=>{if(!lk.has(u)&&qa125VeReac(u,x)){lk.add(u);mudou=true}});
  const ja=new Set((r.cm||[]).map(c=>c.id)),mais=(PS.cm[id]||[]).filter(c=>!ja.has(c.id)&&qa125VeReac(c.uid,x)&&!(CPEND[c.uid+"\u0001"+c.id]&&CPEND[c.uid+"\u0001"+c.id].v===null));
  if(!mudou&&!mais.length)return r;return {...r,likes:[...lk],cm:(r.cm||[]).concat(mais).sort((a,b)=>a.at-b.at)}}catch(e){return r}}}
{const _vd=votosDe;votosDe=function(k){const r=_vd.apply(this,arguments);try{if(typeof PS==="undefined"||!PS.on||typeof psPub!=="function")return r;const id=psPub(k);if(!id)return r;const x=pubDe(id);if(!x)return r;
  let o=null;Object.entries(PS.vt[k]||{}).forEach(([u,v])=>{if(!(u in r)&&qa125VeReac(u,x)){o=o||{...r};o[u]=v}});return o||r}catch(e){return r}}}
/* Atividade: curtidas e comentários de quem segue você (o nome vem da lista de seguidores) */

/* ===== 2. repost e citação de quem você segue ===== */

/* ===== 3. hashtag › coluna › Voltar ===== */

/* ===== 4. textos ===== */
const qa125Prim=u=>String(nomeDe(u)||"").split(" ")[0];
/* De perto (cabeçalho próprio do 117) também mostra "seguidores" quando o post é para seguidores */
/* Atividade: "sua coluna “título”" no lugar de "seu post" */
/* coluna citada: "Coluna", título e linha fina (não o texto cru com as hashtags); tocar abre a leitura */
/* "Bia começou a seguir você" (chave "sg:" do 123) conta como seguidor novo no resumo da Atividade, não como "novidade" */

/* ===== 5. "Perfis abertos" na aba Buscar (a do menu de baixo e da lupa). O 123 só ligava na busca antiga, em folha (#btext) ===== */
function qa125BusPoe(...a){
  /* 125 */ const qa125BusPoe$0=function(){const out=$("#bvres"),q=(($("#bvq")||{}).value||"").trim();if(!out)return;out.querySelector(".qa125-bus")?.remove();const B=CS123.bus;
  if(typeof V9==="undefined"||!V9.on||!B||!B.l||B.q!==q||!B.l.length||q.length<2)return;
  out.insertAdjacentHTML("afterbegin",`<div class="cs123-bus qa125-bus"><b class="cs123-bh">Perfis abertos</b><ul class="amgl cs123-l">${B.l.slice(0,5).map(cs123LinhaAb).join("")}</ul></div>`)};
  /* 154 */ const qa125BusPoe$1=function(){const r=qa125BusPoe$0.apply(this,arguments);try{const out=$("#bvres"),b=out&&out.querySelector(".bu154-nada .bu154-nt");
  if(b&&out.querySelector(".qa125-bus")){const q=(($("#bvq")||{}).value||"").trim();b.textContent=`Nenhuma notícia com “${q}”.`}}catch(e){}return r};
  /* 168 */ const qa125BusPoe$2=function(){const r=qa125BusPoe$1.apply(this,arguments);try{cm168Pessoas()}catch(e){}return r};
  return qa125BusPoe$2.apply(this,a)}
document.addEventListener("input",e=>{const t=e.target;if(!t||t.id!=="bvq"||typeof V9==="undefined"||!V9.on||!S.uid||!S.membro)return;const q=t.value.trim();qa125BusPoe();clearTimeout(qa125BusPoe.t);if(q.length<2)return;
  qa125BusPoe.t=setTimeout(async()=>{const l=await cs123Abertos(q);if(l&&(($("#bvq")||{}).value||"").trim()===q){CS123.bus={q,l};qa125BusPoe()}},300)});
