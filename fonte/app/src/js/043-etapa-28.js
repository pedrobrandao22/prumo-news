/* ---------- Etapa 28 ---------- */
/* fotos de arquivo sem repetir na edição: a de maior prioridade escolhe primeiro */
var FA_MAP=null,FA_MAPK="",FA_TICK=null,FA_TICKF=null;
var FA_NOMES=new Map();function faNome(u){const c=FA_NOMES.get(u);if(c!==undefined)return c;const r=faNome0(u);if(FA_NOMES.size>4000)FA_NOMES.clear();FA_NOMES.set(u,r);return r}
function faNome0(u){try{u=String(u||"").split("?")[0];const m=u.match(/\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\//i);return decodeURIComponent(m?m[1]:u.split("/").pop()).toLowerCase()}catch(e){return String(u).split("?")[0].split("/").pop().toLowerCase()}}
function faPessoa(...a){
  /* 043 */ const faPessoa$0=function(tit,A){const r=ft157AchaEm(A.pessoas,tit,null);return r?r[0]:null};
  /* 149 */ const faPessoa$1=function(tit,A){if(!A||typeof A!=="object"||typeof tit!=="string")return faPessoa$0.apply(this,arguments);
  let m=MT149_FA.get(A);if(!m){m=new Map();MT149_FA.set(A,m)}const pes=A.pessoas;if(m.pes!==pes){m.clear();m.pes=pes}
  if(m.has(tit))return m.get(tit);const r=faPessoa$0.call(this,tit,A);if(m.size>600)m.clear();m.set(tit,r);return r};
  /* 157 */ const faPessoa$2=function(t,A){if(A&&A===FOTOS_ARQ)ft157Prep();return faPessoa$1.apply(this,arguments)};
  return faPessoa$2.apply(this,a)}/* 20/11: busca indexada (157); mesmo resultado */
function faListas(...a){
  /* 187 */ const faListas$4=function(p,A){const L=[];if(!A||!p)return L;if(A===FOTOS_ARQ)ft157Prep();const n=p.neutro||{},tit=String(n.titulo||""),fr=ft157Frase(tit),
    sub=typeof p.subtitulo==="string"?p.subtitulo:"",extra=[p.tag,p.tema].filter(x=>typeof x==="string"&&x).join(" · "),sec=secOf(p),T=A.temas||{};
  let fo=null;const fora=()=>{if(fo===null)fo=!!ft157Fora(p);return fo};
  const ditos=new Set(),esp=sec==="esportes";const pega=(l,lugar)=>{if(!Array.isArray(l))return;const k=l.map(f=>f&&f.url).sort().join("|");const ok=l.filter(f=>faValida(f)&&!ft157Bloq(f)&&!(lugar&&fora()&&ft157Br(f))&&!(lugar&&ft187OutroLugar(f,ditos))&&!(esp&&ft187JogoAlheio(f,tit)));if(ok.length&&!L.some(x=>x.ft187o===k)){ok.ft187o=k;L.push(ok)}};
  if(p.foto_arquivo!=="tema"||!FT187_TRAGICO.test(tit)||FT187_OBITO.test(fr)){const pe=ft157Pessoa(ft187SemGoverno(fr),A);if(pe)pega(pe.fotos,false)}
  ft187Lugares(ft187SemGoverno(fr),A).forEach(([nome,ra,br])=>{if(br&&fora())return;ditos.add(nome);(FT187_DENTRO[nome]||[]).forEach(x=>ditos.add(x));const ok=ft187FotosLugar(A,nome,ra).filter(f=>!(esp&&ft187JogoAlheio(f,tit)));if(ok.length&&!L.some(x=>x.ft187n===nome)){ok.ft187n=nome;L.push(ok)}});
  const md=ft187Mandante(p,fr,A).filter(f=>!ft187JogoAlheio(f,tit));if(md.length)L.push(md);
  /* assunto: em Esportes, só assunto de esporte (Japão no jogo da Seleção não é Tóquio) e nunca o clube numa final (campo neutro) */
  /* corretor 21/11 (causa fotos-2): com dois clubes na frase principal, a foto de um clube só entra se ele é o mandante
     ("Flamengo visita o Palmeiras": Palmeiras); senão nenhum clube (o Maracanã voltava porque a trava de 20/11 ficou no
     157, que o 187 substitui) */
  const cl=esp?ft187Clubes(fr,A):[],dois=cl.length>=2,clN=new Set(cl.map(c=>c[2]));
  if(dois&&!FT187_FINAL.test(fr)&&!fora()){const vm=cl.find(c=>/visitam?\s+(?:o|a)\s+$/.test(fr.slice(0,c[0])));if(vm)pega(vm[2].fotos,true)}
  const asOk=x=>x&&!(dois&&clN.has(x))&&(sec!=="esportes"||(Array.isArray(x.secoes)&&x.secoes.includes("esportes")&&!FT187_FINAL.test(fr)));
  /* corretor 21/11 (causa fotos-2): vista de cidade (skyline) só da cidade que o título ou o subtítulo diz (Shenzhen com Pequim) */
  const ts=tit+" · "+sub;try{for(const t of [fr,extra,sub]){if(!t)continue;const as=faAssunto(t,A,sec);if(asOk(as)){pega((as.fotos||[]).filter(f=>!ft187SkyAlheio(f,ts)),true);break}}}catch(e){}
  /* tema e padrão da editoria: foto de lugar com nome (Banco Central, Senado) vai por último, para sobrar para a notícia
     que diz esse lugar (o tomate fica com o supermercado e o Copom com o Banco Central) */
  const deLugar=f=>FT187_RE.some(x=>x[2].test(ft157Arq(f)));const fin=sec==="esportes"&&FT187_FINAL.test(fr);
  /* final (campo neutro): nenhum estádio */const tm=l=>Array.isArray(l)?l.filter(f=>!deLugar(f)).concat(fin?[]:l.filter(deLugar)):l;
  /* 20/11 noite: notícia trágica com o retrato tirado (internação, morte, prisão) não cai na foto genérica da editoria
     (Bolsonaro internado com a foto do Congresso): fica a ilustração */
  const semGen=p.foto_arquivo==="tema"&&FT187_TRAGICO.test(tit)&&!L.length;
  /* corretor 21/11 (causa fotos-2, a raiz que voltava): tema e padrão são o último recurso e não confirmam nada do fato.
     Neles, foto de lugar com nome só entra se o título disse o lugar: no padrão da editoria nenhum (Bolsonaro no hospital
     com o Congresso, COP31 com o Parlamento Europeu, empresa com a Bovespa); no tema do subtema, nenhum lugar de fora do
     Brasil (Tiananmen na trilateral de Shenzhen). Em Esportes, foto de jogador, jogo ou estádio só se o arquivo cita um
     time ou nome do título (taça e bola valem). Sem foto que sobre, fica a ilustração. Igual a paginas.py. */
  const gen=(l,pad)=>Array.isArray(l)?l.filter(f=>!ft187LugarAlheio(f,ditos,pad)&&!ft187EventoAlheio(f,ts)&&!(esp&&ft187EspAlheio(f,tit))&&!ft187SkyAlheio(f,ts)):l;
  /* corretor 21/11 noite (achado foto-bolsonaro-internado…, voltou com o STF): o tema do subtema também é último recurso e o
     subtema pode estar errado (internação de Bolsonaro marcada "STF e Judiciário" pegava a fachada do Supremo); nele também
     nenhum lugar com nome que o título não disse. Internação, UTI, hospital e cirurgia contam como notícia trágica. */
  if(!semGen){pega(gen(tm(T[sec+"/"+(p.subtema||"")]),true),true);pega(gen(tm(T[(A.padrao||{})[sec]]),true),true)}
  /* 20/11 (testador): Capitólio só em notícia do Congresso dos EUA (a licença de chips era do Departamento de Comércio);
     foto em tira (640×174) fica borrada no quadro. Vale para todas as listas (lugar e mandante também), igual a paginas.py */
  const cong=/Congresso|Capit[óo]lio|Senado (?:americano|dos EUA)|C[âa]mara dos (?:EUA|Representantes)/.test(tit);
  const ruim=f=>(!cong&&/capitol/i.test(ft157Arq(f)))||!!(f&&f.w&&f.h&&(f.h<280||f.w/f.h>2.3));
  return L.map(l=>{const o=l.filter(f=>!ruim(f));["ft187o","ft187n"].forEach(k=>{if(l[k])o[k]=l[k]});return o}).filter(l=>l.length)};
  /* 213 */ const faListas$5=function(p,A){const L=faListas$4.apply(this,arguments);try{if(!Array.isArray(L)||!p)return L;
  const txt=ft213N(String((p.neutro||{}).titulo||"")+" "+(typeof p.subtitulo==="string"?p.subtitulo:""));
  return L.map(l=>{if(!Array.isArray(l))return l;const r=l.filter(f=>ft213Ok(f,txt));if(r.length===l.length)return l;r.ft157o=l.ft157o;return r}).filter(l=>!Array.isArray(l)||l.length)}catch(e){return L}};
  return faListas$5.apply(this,a)}
function faValida(f){return f&&typeof f.url==="string"&&FOTO_OK.test(f.url)}
var FA230={on:true};
function faMapa(...a){
  /* 157 */ const faMapa$1=function(){const A=ft157Prep();if(!A||!FEED||!Array.isArray(FEED.pautas))return null;
  const k="157|"+(A.gerado||"")+"|"+(FEED.atualizado_em||"")+"|"+FEED.pautas.map(p=>p.id+":"+(p.prioridade||0)+":"+((p.neutro||{}).titulo||"")+":"+(p.foto_arquivo||"")+":"+((p.foto&&p.foto.url)||"")).join(",");
  if(FA_MAP&&FA_MAPK===k)return FA_MAP;
  /* 23/12 (abertura): escolher a foto de arquivo de cada notícia compara os títulos com ~700 nomes e era mais da metade do tempo de
     desenhar a Capa em toda abertura. A escolha fica guardada no aparelho e vale enquanto a edição, os títulos e o arquivo de fotos
     forem os mesmos (a chave abaixo); mudou qualquer um, escolhe de novo como sempre. FA230.on=false desliga. */
  const hk=FA230.on?(A.gerado||"")+"|"+(FEED.atualizado_em||"")+"|"+k.length+"|"+hashStr(k)+"|"+hashStr(k.split("").reverse().join("")):"";
  if(hk){try{const g=JSON.parse(localStorage.getItem("prumo-fa-mapa")||"null");
    if(g&&g.k===hk&&g.m&&typeof g.m==="object"&&!Array.isArray(g.m)&&Object.values(g.m).every(x=>x&&faValida(x)&&typeof x.credito==="string"&&typeof x.alt==="string")){FA_MAP=g.m;FA_MAPK=k;return FA_MAP}}catch(e){}}
  const usados=new Set(),M={},pr=p=>typeof p.prioridade==="number"?p.prioridade:0;
  const ord=FEED.pautas.map((p,i)=>[p,i]).sort((a,b)=>pr(b[0])-pr(a[0])||a[1]-b[1]).map(x=>x[0]),dup=new Set(),prop=new Set();
  ord.forEach(p=>{const f=p&&p.foto;if(f&&ft157PropriaOk(p,f)){const n=faNome(f.url);if(usados.has(n))dup.add(p.id);else{usados.add(n);prop.add(p.id)}}});
  ord.forEach(p=>{if(!p||!p.id||prop.has(p.id))return;
    const L=faListas(p,A),h=hashStr(p.id);let e=null;
    for(const l of L){for(let j=0;j<l.length;j++){const f=l[(h+j)%l.length];if(faValida(f)&&!usados.has(faNome(f.url))){e=f;break}}if(e)break}
    if(e){usados.add(faNome(e.url));M[p.id]={url:e.url,credito:e.credito||"Foto de arquivo: Wikimedia Commons",alt:e.alt||"Foto de arquivo",arquivo:1}}});
  FA_MAP=M;FA_MAPK=k;if(hk){try{localStorage.setItem("prumo-fa-mapa",JSON.stringify({k:hk,m:M}))}catch(e){}}return M};
  /* 213 */ const faMapa$2=function(){const M=faMapa$1.apply(this,arguments);try{if(!ft213Vale())return M;
  const mesma=!ft213Atrasado();if(!mesma)ft213Carrega();
  const E=FT213_ESC.mapa,R=Object.assign({},M||{});(FEED.pautas||[]).forEach(p=>{if(!p||!p.id||!(p.id in E))return;
    /* 24/12 (vigia, foto-contra-a-regra): a escolha do robô pode ser mais velha que o arquivo de fotos (Casa Branca na trégua EUA-China);
       entrada dele que a regra única (213, 'exige') não aceita para o título de agora é ignorada e fica a escolha do próprio app */
    const txt=ft213N(String((p.neutro||{}).titulo||"")+" "+(typeof p.subtitulo==="string"?p.subtitulo:""));
    if(E[p.id]&&!ft213Ok(E[p.id],txt))return;
    if(E[p.id])R[p.id]=Object.assign({arquivo:true},E[p.id]);else if(mesma)R[p.id]=undefined});return R}catch(e){return M}};
  return faMapa$2.apply(this,a)}
const _fotoDe27=fotoDe;
fotoDe=function(p){const f=p&&p.foto;if(f&&typeof f==="object"&&faValida(f)){const M=faMapa();if(M&&p.id&&M[p.id]&&FEED.pautas.some(q=>q===p))return M[p.id];return f}return fotoArquivo(p)};
const _fotoArquivo27=fotoArquivo;
fotoArquivo=function(p){if(!p||!p.id)return null;const M=faMapa();
  if(M&&FEED.pautas.some(q=>q===p||q.id===p.id&&((q.neutro||{}).titulo===(p.neutro||{}).titulo)))return M[p.id]||null;
  if(p.foto_arquivo==="tema")return _fotoArquivo27({...p,neutro:{...(p.neutro||{}),titulo:""}});
  return _fotoArquivo27(p)};

/* crédito curto; um toque mostra o crédito completo (autor, acervo e licença) */
function creditoCurto(c){c=String(c||"").trim();const arq=/^foto de arquivo/i.test(c),ilu=/^foto ilustrativa/i.test(c);  /* 26/11: foto do catálogo por assunto */
  let t=c.replace(/^foto( de arquivo| ilustrativa)?\s*:\s*/i,"").replace(/\s*\([^()]*\)\s*$/,"").replace(/\s*(via|\/)\s*Wikimedia Commons\s*$/i,"").replace(/\s*\/\s*Commons\s*$/i,"").trim();
  if(!t)t="Wikimedia Commons";if(ilu&&t.length>22)t=t.slice(0,21).replace(/[\s/,.;-]+$/,"")+"…";if(t.length>34)t=t.slice(0,33).replace(/[\s/,.;-]+$/,"")+"…";
  return (ilu?"Foto ilustrativa · ":arq?"Arquivo · ":"Foto: ")+t}
function credHTML(c,cls){return `<small class="${cls}" data-credfull="${esc(c)}" data-credcurto="${esc(creditoCurto(c))}" title="${esc(c)}">${esc(creditoCurto(c))}</small>`}
window.addEventListener("click",e=>{const el=e.target&&e.target.closest&&e.target.closest("[data-credfull]");if(!el)return;e.stopPropagation();e.preventDefault();
  const longo=el.classList.toggle("cred-longo");el.textContent=longo?el.dataset.credfull:el.dataset.credcurto},true);

/* correções visíveis */
function corUltima(p){const c=(p&&p.correcoes||[]).filter(x=>x&&x.texto);if(!c.length)return null;return c.reduce((a,b)=>tms(b.hora)>tms(a.hora)?b:a)}
function corRecente(p){const c=corUltima(p);return !!(c&&c.hora&&Date.now()-tms(c.hora)<48*3600e3)}
function matCorSelo(p){const c=corUltima(p);if(!c)return "";
  /* 04/12 (Leitor): correção de semanas atrás aparecia no topo como "Correção de quinta-feira" e parecia ser de ontem.
     O selo do topo só vale nas primeiras 48 horas; depois a correção fica só no quadro "Correções", com dia e mês. */
  if(!(c.hora&&Date.now()-tms(c.hora)<48*3600e3))return "";
  /* 20/11 (testador): o selo "Corrigida segunda-feira" ficava numa versão de dias depois, e a pessoa entendia que os números
     de hoje tinham sido corrigidos; correção de antes da última atualização vira "Correção de <dia>" (vale para a anterior) */
  try{const u=typeof ultimaAtualizacao==="function"&&ultimaAtualizacao(p),tc=Date.parse(c.hora||""),tu=Date.parse(u||"");
    if(tc&&tu&&tu-tc>6*3600e3)return `<button type="button" class="mat-corr mat-corr-ant" data-matcorr>Correção de ${esc(diaHora(c.hora))} (versão anterior)</button>`}catch(e){}
  return `<button type="button" class="mat-corr" data-matcorr>${c.hora?"Corrigida "+esc(diaHora(c.hora)):"Corrigida"}</button>`}
function matCorBloco(p){const c=(p.correcoes||[]).filter(x=>x&&x.texto);if(!c.length)return "";
  return `<div class="mat-fix" id="mat-fix"><b>${c.length>1?"Correções":"Correção"}</b>${c.map(x=>`<p>${x.hora?`<span>${esc(Date.now()-tms(x.hora)>5*864e5?dataCurta(String(x.hora).slice(0,10)):diaHora(x.hora))}</span> `:""}${esc(x.texto)}</p>`).join("")}</div>`}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-matcorr]");if(!b)return;e.stopPropagation();const el=document.getElementById("mat-fix");if(el)el.scrollIntoView({behavior:"smooth",block:"center"})});

/* resumo com título próprio (fechamento da noite, semana no fim de semana) */
function resumoTitulo(){const t=FEED&&FEED.resumo_dia&&FEED.resumo_dia.titulo;return typeof t==="string"&&t.trim().length>=3&&t.trim().length<=40?t.trim():"O dia em 1 minuto"}
/* agenda da semana no fim de semana */
function fimDeSemana(){const d=new Date(hojeSP()+"T12:00:00Z").getUTCDay();return d===0||d===6}
function agDiaTxt(d,hj,am){if(d===hj)return "Hoje";if(d===am)return "Amanhã";const x=new Date(d+"T12:00:00Z");return ["dom","seg","ter","qua","qui","sex","sáb"][x.getUTCDay()]+" ("+x.getUTCDate()+")"}

/* "desde a sua última visita": novas e atualizadas, com a última atualização de cada uma */
function capaNovBar(){const l=capaNovas();if(!l.length)return "";const nv=l.filter(p=>NOVAS.has(p.id)).length,up=l.length-nv;
  const t=[nv?`${nv} ${nv===1?"nova":"novas"}`:"",up?`${up} ${up===1?"atualizada":"atualizadas"}`:""].filter(Boolean).join(" · ");
  return `<button type="button" class="cp-nov" data-cpnov aria-label="${esc(t)} desde a sua última visita"><span class="nb-d"></span><span class="cp-nov-t"><b>${t}</b>${VISITA0&&hhmm(VISITA0)?` desde ${esc(desdeCurto(VISITA0))}`:" desde a última visita"}</span><span class="chev" aria-hidden="true">›</span></button>`}
function desdeCurto(iso){const d=new Date(iso);if(isNaN(d))return "";const hj=dataSP(),dd=dataSP(iso),h=hhmm(iso);if(dd===hj)return "as "+h;
  const ont=somaDias(hj,-1);if(dd===ont)return "ontem, "+h;return d.toLocaleDateString("pt-BR",{weekday:"short",timeZone:"America/Sao_Paulo"}).replace(".","")+", "+h}
function abrirNovCapa(){const l=capaNovas();const L=lente();const pr=p=>typeof p.prioridade==="number"?p.prioridade:0;l.sort((a,b)=>(NOVAS.has(b.id)-NOVAS.has(a.id))||pr(b)-pr(a));
  sheet("Desde a sua última visita",`${VISITA0?`<p class="hint" style="margin:0">Sua última visita foi ${esc(diaHora(VISITA0))}.</p>`:""}${l.length?"":`<p class="hint">Você já viu todas as novidades.</p>`}<ul class="mud-l">${l.map(p=>{const nv=NOVAS.has(p.id);const ups=(p.atualizacoes||[]).filter(u=>u&&u.texto&&(!VISITA0||tms(u.hora)>tms(VISITA0)));const u=ups.length?ups.reduce((a,b)=>tms(b.hora)>tms(a.hora)?b:a):null;
    return `<li><button type="button" data-cpnovir="${esc(p.id)}"><b class="mud-k ${nv?"nova":"atualizada"}">${nv?"Nova":"Atualizada"}</b><span class="mud-t">${esc(versao(p,L).titulo||"")}</span>${u?`<span class="mud-x">${u.hora?esc(hhmm(u.hora))+" · ":""}${esc(u.texto)}</span>`:""}</button></li>`}).join("")}</ul>`);uso("capa_desde")}

/* versão nova do app: fica guardada (o service worker já guardou a página nova) e entra na próxima abertura, ou quando a pessoa
   volta ao app depois de alguns minutos. 141: antes, se ninguém tinha mexido ainda, recarregava na hora — a Capa já desenhada
   sumia e era desenhada de novo na frente da pessoa, uns segundos depois de abrir */
var VERSAO_NOVA=null,MEXEU=0,SAIU_V=0;
["pointerdown","keydown","wheel","touchstart"].forEach(ev=>addEventListener(ev,()=>{MEXEU=1},{capture:true,passive:true}));
function tentarRecarregar(voltou){if(!VERSAO_NOVA||!voltou)return;if(temJanela()){window.RECARGA_PEND=1;return}try{sessionStorage.setItem("prumo-recarregou",VERSAO_NOVA)}catch(e){}location.reload()}
async function checarVersao(){try{if(!/^[0-9a-f]{12}$/.test(APP_VERSAO))return;if(navigator.webdriver&&localStorage.getItem("prumo-teste-versao")!=="1")return;
  const r=await fetch("versao.json",{cache:"no-cache"});if(!r.ok)return;const d=await r.json();const v=d&&d.v;
  if(typeof v!=="string"||!/^[0-9a-f]{12}$/.test(v)||v===APP_VERSAO)return;
  try{if(sessionStorage.getItem("prumo-recarregou")===v)return}catch(e){}
  if("caches" in window){const resp=await fetch("./",{cache:"no-cache"});if(!resp.ok)return;const txt=await resp.clone().text();if(txt.indexOf('"'+v+'"')<0)return;
    try{const c=await caches.open("prumo-v1");await c.put("./",resp)}catch(e){}}
  VERSAO_NOVA=v;tentarRecarregar(false)}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.hidden){SAIU_V=Date.now();return}if(VERSAO_NOVA&&SAIU_V&&Date.now()-SAIU_V>30e3)tentarRecarregar(true);else if(!VERSAO_NOVA&&SAIU_V&&Date.now()-SAIU_V>30e3&&Date.now()-(window.VER_CHK||0)>120e3){window.VER_CHK=Date.now();checarVersao().then(()=>{if(VERSAO_NOVA)tentarRecarregar(true)})}});
setTimeout(checarVersao,1200);

