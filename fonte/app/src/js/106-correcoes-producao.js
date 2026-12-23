/* ---------- 106: correções do app como chega ao usuário (QA de produção 03/11: foco em notícia, sem Reels, Capa, guia, animações) ---------- */
/* 1. guia da primeira abertura: "Boas-vindas" (vale para todos) e a tela do Feed fala de conversar sobre notícias, não de "curtir" */
{const _tt106=tourTelas;tourTelas=function(nome){const ts=_tt106.apply(this,arguments);
  try{if(FOCO_LIGADO){if(nome)ts[0].t=`Boas-vindas, ${nome}`;const f=ts.find(x=>x.ic==="feed");
    if(f){f.t="Notícias para conversar";f.p="No Feed, as notícias da edição viram posts e giros, junto com o que seus amigos publicam: comentários, relatos do que viram e análises. Comente, vote nas enquetes e mande para quem quiser."}}}catch(e){}return ts}}
/* 2. endereço sem "https://" (ex.: g1.globo.com) vale como link; o atalho "Fonte" da foto abre a folha com o nome "Fonte" */
/* 3. eixo dos gráficos de indicador: séries mensais ("2024-12") viram "dez/24", como as diárias viram "2/11" */
/* M106: saíram do bloco abaixo para a função cn102DiaCurto (em 102) enxergar */
const cn102DiaCurto$M106=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
/* 4. ♥ da Atividade na Capa: aparecia só se a Capa fosse desenhada depois de a conta carregar (logo após entrar, faltava) */
function cp106Coracao(){try{const h=$("#v-capa .cp-top");if(h&&!h.querySelector(".at-b")&&S.uid&&S.membro)h.insertAdjacentHTML("beforeend",AT_BTN())}catch(e){}}
/* 5. cartão de texto: nome comprido não é cortado no meio ("…DE ALBUQUERQUE CA"); usa o primeiro e o último nome */
/* 6. "O que você acha?" no fim da matéria: ícone de comentário; e, se a pessoa desistir do post ou do story, volta para a matéria
   (antes o editor fechava a matéria e o ✕ levava para a Capa) */
var MC106=null;
window.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest("#layer .fc105-mc [data-cn102envp],#layer .fc105-mc [data-cn102envs]");
  if(b){MC106={pid:b.dataset.cn102envp||b.dataset.cn102envs,t:Date.now()};return}
  if(t.closest("[data-edpubpo],[data-edpubst]")&&MC106)MC106.pub=1},true);
/* 7. análise: o texto do campo de fonte cabia só pela metade em telas de 360px */
/* 8. Local e Menção vão "assados" na foto do story com roxo e rosa fixos; no foco, saem com os tons de jornal (como na tela) */
/* T106: saíram do bloco abaixo para a função edPintaEl (em 071) enxergar */
const edPintaEl$T106={"#8338ec":"#1d3a63","#c2185b":"#6e2633"};
/* 9. fundos sorteados pelo id da publicação (post "só texto", miniaturas do perfil, dos Salvos e da Atividade) saíam roxo/rosa;
   no foco, viram os fundos sóbrios. Fundos escolhidos (índices baixos, 0–11) não mudam. */
{const _pf106=pubFundo;pubFundo=function(i){try{if(FOCO_LIGADO&&FC105_F0>0){const n=Math.floor(+i);if(i==null||i===""||n>=40){const k=FC105_F0+((isFinite(n)?n:0)%FC105_FUNDOS.length);const f=PUB_FUNDOS[k];if(f)return `linear-gradient(160deg,${f[0]},${f[1]})`}}}catch(e){}return _pf106.apply(this,arguments)}}
/* 10. fonte escrita só com o domínio ("g1.globo.com/economia") vira link no post, como "www." já virava */
/* 11. Atividade: a mesma pessoa que votou e respondeu no story contava duas vezes ("Bia Souza responderam", dois avatares iguais) */
/* 12. miniatura de post sem foto na Atividade: mesmo fundo do post no Feed e no perfil (sorteado pelo id), e não o fundo 0 (laranja/rosa) */
