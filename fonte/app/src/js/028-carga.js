/* ---------- carga ---------- */
function sanear(f){if(!f||typeof f!=="object")return null;const arr=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==="object"):[];
  f.pautas=arr(f.pautas).filter(p=>p.id!=null).map(p=>{p.id=String(p.id);["atualizacoes","correcoes","links","enquadramentos","visuais"].forEach(k=>p[k]=arr(p[k]));if(!Array.isArray(p.fontes))p.fontes=[];if(!p.neutro||typeof p.neutro!=="object")p.neutro={titulo:"",texto:""};if(p.enquete&&!Array.isArray(p.enquete.opcoes))p.enquete=null;if(!Array.isArray(p.titulos))delete p.titulos;else p.titulos=arr(p.titulos);if(p.faq!=null)p.faq=arr(p.faq);if(p.etapa&&(typeof p.etapa!=="object"||!Array.isArray(p.etapa.passos)))delete p.etapa;["subtema","por_que","status","tipo","e_o_brasil"].forEach(k=>{if(p[k]!=null&&typeof p[k]!=="string")delete p[k]});/* 20/11 (testador): "Outros" é sobra da classificação, não assunto ("Política · Outros", "Notícias de Outros") */if(p.subtema&&/^\s*(outros?|outras?|geral|diversos|variados)\s*$/i.test(p.subtema))delete p.subtema;if(p.servicos!=null)p.servicos=arr(p.servicos);if(p.essencial!=null&&!Array.isArray(p.essencial))delete p.essencial;return p});
  if(f.calendario!=null)f.calendario=arr(f.calendario);
  if(Array.isArray(f.secoes)){const OS=["politica","economia","brasil","mundo","esportes","educacao"];f.secoes=f.secoes.filter(x=>x&&x.id).sort((a,b)=>{const i=OS.indexOf(a.id),j=OS.indexOf(b.id);return (i<0?99:i)-(j<0?99:j)})}
  if(f.indicadores&&typeof f.indicadores==="object"&&!Array.isArray(f.indicadores))f.indicadores.itens=arr(f.indicadores.itens).map(x=>{if(!Array.isArray(x.serie))delete x.serie;return x});else delete f.indicadores;
  if(f.mudancas&&typeof f.mudancas==="object"&&!Array.isArray(f.mudancas))f.mudancas.itens=arr(f.mudancas.itens);else delete f.mudancas;
  if(f.capa&&(typeof f.capa!=="object"||Array.isArray(f.capa)))delete f.capa;else if(f.capa&&!Array.isArray(f.capa.destaques))f.capa.destaques=[];
  if(f.taxonomia&&typeof f.taxonomia==="object")for(const k in f.taxonomia){if(!Array.isArray(f.taxonomia[k]))delete f.taxonomia[k]}
  if(f.esportes!=null&&(typeof f.esportes!=="object"||Array.isArray(f.esportes)))delete f.esportes;else if(f.esportes){f.esportes.competicoes=arr(f.esportes.competicoes).map(c=>{c.tabela=arr(c.tabela);c.chave=arr(c.chave).map(x=>{x.confrontos=arr(x.confrontos);return x});return c});f.esportes.jogos=arr(f.esportes.jogos)}
  if(!Array.isArray(f.dormentes))f.dormentes=[];else f.dormentes=arr(f.dormentes).filter(d=>d.id&&d.titulo).map(d=>{d.id=String(d.id);if(d.titulos!=null)d.titulos=arr(d.titulos);return d});
  ["agenda","breves","quiz","pesquisas_2t"].forEach(k=>f[k]=arr(f[k]));if(!Array.isArray(f.secoes))f.secoes=[];return f}
/* a edição como o app a guarda (depois de sanear), para comparar a que chegou com a que já está na tela */
function feedTxt(f){try{return JSON.stringify(sanear(JSON.parse(JSON.stringify(f)))||f)}catch(e){return ""}}
function abreNaCapa(){try{return !navigator.webdriver||localStorage.getItem("prumo-teste-capa")==="1"}catch(e){return !navigator.webdriver}}
function renderFeedInicial(){if(abreNaCapa()){window.__feedAdiado=true;return}renderFeed()}
function prepararFeed(f){f=sanear(f)||f;FEED=f;document.body.classList.remove("semfeed");calcularNovidades();renderFeed();setTimeout(registrarConhecidas,4000);subEdicao();carregarRodadas()}
/* ---------- 215 (02/12): a Capa já abre com a edição de agora ----------
   Antes: com edição guardada no aparelho, a Capa saía na hora com a edição VELHA e, ~1 s depois, era trocada inteira pela nova
   (a tela "piscava"). Agora, quem abre o app com rede espera o feed-leve (que já vem junto com a página, pré-carga do 000):
   - mesma edição: desenha a guardada (nada mais é baixado);
   - edição nova: desenha a Capa direto com o leve (como na 1ª visita); o detalhe entra depois, no lugar;
   - sem feed-leve (ou leve mais velho que a guardada): desenha a guardada já e confere o feed.json por trás;
   - a rede não respondeu em AB215.prazo: desenha a guardada; a nova, quando chegar, entra com transição suave se a pessoa
     ainda não mexeu, ou fica guardada (NOVO) e entra quando a pessoa volta ao alto (nunca troca a tela debaixo do dedo).
   Sem rede (navigator.onLine falso ou pedido que falha): a guardada na hora, como antes. */
var AB215={esp:false,prazo:2500,veu:0};
function ab215Guardada(cached){if(FEED)return;FEED=cached;document.body.classList.remove("semfeed");calcularNovidades();
  if(typeof FEED_ADIADO==="undefined"||typeof RF_REAL!=="function"||typeof renderCapa!=="function"){renderFeedInicial();return}  // o resto do código ainda não rodou: ele desenha
  if(VIEW==="feed"){renderFeed();return}
  try{renderCapa()}catch(e){}
  FEED_ADIADO=true;rfQuandoCalmo(()=>{if(FEED_ADIADO&&VIEW!=="feed"){FEED_ADIADO=false;try{RF_REAL()}catch(e){}}})}
function ab215Quieto(){try{return (VIEW==="feed"||VIEW==="capa")&&scrollY<60&&!$("#layer").innerHTML&&!(typeof MEXEU!=="undefined"&&MEXEU)&&!(typeof MEXEU_CEDO!=="undefined"&&MEXEU_CEDO)}catch(e){return false}}
async function loadFeed(){
  if(AB215.esp)return;
  aplicarFonte();
  const cached=lsGet("radar-feed",null);fl119Conhecida(cached);
  if(!cached)document.body.classList.add("semfeed");
  const okc=!!(cached&&sanear(cached));
  const esperar=okc&&!FEED&&abreNaCapa()&&navigator.onLine!==false;
  let venceu=false,tm=0;
  if(esperar){AB215.esp=true;tm=setTimeout(()=>{venceu=true;AB215.esp=false;ab215Guardada(cached)},AB215.prazo)}
  else if(okc){FEED=cached;document.body.classList.remove("semfeed");calcularNovidades();renderFeedInicial()}
  try{let L0;
    if(esperar){L0=await fl119LevePedido();  // sem leve (ou leve mais velho que a guardada): não espera o feed.json inteiro
      if(!venceu&&!fl119Decide(cached,L0)){clearTimeout(tm);venceu=true;AB215.esp=false;ab215Guardada(cached)}}
    let x=await fl119Obter(cached,abreNaCapa()&&(!cached||(esperar&&!venceu)),L0);  // feed-leve.json + detalhe, ou o feed.json (119-feed-leve.js)
    clearTimeout(tm);AB215.esp=false;
    const eraOff=OFFLINE;OFFLINE=false;
    if(x.leve&&venceu){let f;try{f=await fl119Juntar(x.leve)}catch(e){const r=await fetch("feed.json",{cache:"no-cache"});if(!r.ok)throw 0;f=await r.json()}x={f}}  // a guardada já está na tela
    if(x.leve){fl119Pintar(x);AVISO_FEED_OK=true;avisoAtrasoDepois();return}  // a Capa pelo leve (1ª visita, ou edição nova)
    const f=x.f;
    if(!cached||!fl119Igual(cached,x)){
      if(venceu&&FEED){fl119Guardar(f);
        if(ab215Quieto()&&typeof ab215Troca==="function")ab215Troca(()=>prepararFeed(f));
        else if(typeof mostrarPilula==="function"){NOVO=f;mostrarPilula(Math.max(1,diffFeed(f)))}
        else prepararFeed(f)}
      else{prepararFeed(f);fl119Guardar(f)}}
    else{if(esperar&&!venceu)ab215Guardada(cached);if(eraOff)renderPosts();else setTimeout(registrarConhecidas,4000);subEdicao();carregarRodadas()}}
  catch(e){clearTimeout(tm);AB215.esp=false;OFFLINE=true;if(esperar&&!venceu)ab215Guardada(cached);
    if(!cached)$("#posts").innerHTML=`<div class="empty"><b>Não consegui carregar as notícias</b>Verifique a conexão. O Prumo tenta de novo sozinho quando você voltar ao app.<button type="button" class="btn" data-retry style="margin-top:12px">Tentar de novo</button></div>`;else{try{renderPosts();if(VIEW==="capa")renderCapa()}catch(_){}}}
  AVISO_FEED_OK=true;avisoAtrasoDepois()
}
