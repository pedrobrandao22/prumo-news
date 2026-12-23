/* ---------- Etapa 74: correções da revisão ---------- */
/* v5: só conclui "não tem" quando a tabela não existe; erro de rede deixa em aberto e tenta de novo depois */

/* limpeza dos próprios stories: nunca roda sem saber se há destaques; nunca apaga se a leitura dos destaques falhar */
/* apagar um story que está em destaque: tira dos destaques antes (o servidor recusa apagar story em destaque) */
/* Atividade: a "primeira vez" só é registrada com amigos e notícias carregados, e nada é esquecido por sumir um instante */

/* Atividade: comentário com @menção no meu post não aparece duas vezes */
/* editar legenda: confere que salvou e avisa só quem foi mencionado agora */
pubEditar=async function(id,txt){const x=pubDe(id);if(!x||x.autor!==S.uid)return;const men=t=>typeof mencionados==="function"?mencionados(t||""):[];const antes=men(x.texto);
  let r;try{r=await SB.from("publicacoes").update({texto:txt}).eq("id",id).select("id")}catch(e){r={error:e}}
  if(!r||r.error||!Array.isArray(r.data)||!r.data.length){toast("Não deu para salvar agora.");return}
  x.texto=txt;x.editado=Date.now();toast((x.fotos||[]).length?"Legenda atualizada":"Texto atualizado");
  const el=document.getElementById("p-u:"+id);if(el){try{el.outerHTML=pubPostHTML(x);const n=document.getElementById("p-u:"+id);if(n){wireTracks(n);updateSocial("u:"+id)}}catch(e){}}
  let novos=men(txt).filter(u=>!antes.includes(u));try{const pv=typeof pubPodeVer==="function"?pubPodeVer(x):null;if(pv)novos=novos.filter(u=>pv.has(u))}catch(e){}if(novos.length){const snap={titulo:"Post de "+nomeDe(S.uid)+": "+String(txt).slice(0,90),upub:id};
    Promise.all(novos.map(u=>dmEnviar(u,{texto:String(txt).slice(0,1000),pid:"u:"+id,snap,tipo:"mencao"},true))).catch(()=>{})}};
/* "Sua semana": a semana começa na sexta, para o círculo visto na sexta continuar visto no fim de semana */

/* capa do destaque de texto usa o fundo do próprio story */

/* figurinha de post antigo (fora dos últimos carregados): busca o post para quem pode vê-lo */
var PUB_BUSCA={};
async function pubBuscaUm(id){if(PUB_BUSCA[id]||!SB||!S.uid)return;PUB_BUSCA[id]=1;try{const r=await SB.from("publicacoes").select("*").eq("id",id).limit(1);const x=r&&!r.error&&r.data&&r.data[0];if(!x||pubDe(id)||x.tipo!=="post")return;
  pubNorm(x);await pubAssinaLista([x]);PUB.itens.push(x);const st=ST&&ST.itens&&ST.itens[ST.i];const b=$("#layer .us2-its");if(b&&st&&st.estilo&&$("#layer .story"))b.innerHTML=usItensHTML(st);if(ED&&$("#layer .ce")&&typeof edEls==="function")edEls()}catch(e){}}

