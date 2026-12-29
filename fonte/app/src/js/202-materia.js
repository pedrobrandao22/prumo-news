/* ---------- 202: Matéria (Fase 3) — a tela da notícia aberta num módulo só ----------
   Antes: abrirMateria definida no 031 e remendada em 034, 036, 038, 059, 063, 105, 111, 113, 119, 120, 158, 168, 182 e 186;
   matIr (033, trocada no 034, remendada em 063 e 168); matProx (033 + 063); matTempo (033 + 104, 116, 144);
   matVisuais (033 + 118); f113Caps (113 + 118, 143); f113CapVai/f113CapAtual/f113CapMarca (113 + 158, 168);
   fc105Mat (105 + 106); abrirCobertura, a folha "Quem noticiou" (008, trocada no 158, + 168, 182); abrirPagCob, a página
   da cobertura (031 + 031, 089, 126, 158, 168, 183). Aqui cada uma é a versão final, com o que a cadeia fazia (nada muda para quem usa).
   Ficam onde estão os auxiliares sem remendo (matDesfecho, matCorBloco, matRel, matProgresso, htNaMateria, mt158*,
   cm168*, ft182Linha/ft182Esp0, po118*, mc1111Tempo, rc116Data, cb183Pinta, qb126MarcaDepois…), as variáveis (MAT_PID, MAT_ORIG, MT158_CAPTAP,
   CM168_PILHA, F113_IO…) e os remendos de outras áreas (closeLayer, go). Só declarações function: a posição no
   pagina.html não importa para quem chama (içadas). Prefixo de nomes novos: mt202. */

/* ===== abrir a matéria ===== */
function abrirMateria(...a){
  /* 202 */ const abrirMateria$0=function(pid,manter){
  /* 186: números dos indicadores em dia antes de desenhar */
  nm186EmDia();
  /* 158: atualizações com o mesmo texto juntam (só durante o desenho) */
  if(!manter||pid!==MAT_PID)MT158_CAPTAP=null;const p=pautaById(pid);const ups=p&&p.atualizacoes;if(p&&Array.isArray(ups))p.atualizacoes=mt158Ups(ups);
  try{
    /* 038: termos do glossário marcados uma vez por matéria */
    window.MT_USADOS=new Set();
    try{
      const vazio=!$("#layer").innerHTML;
      mt202Monta(pid,manter);
      /* 119: matéria aberta antes do detalhe: sinal de que o resto está chegando */
      {if(FL119.parcial){fl119Completar();const m=document.querySelector("#layer .mat .mat-p");if(m&&!m.querySelector(".fl119-sk"))m.insertAdjacentHTML("beforeend",`<div class="cp-sk fl119-sk" role="status" aria-label="Carregando o resto da matéria"><i style="height:14px;width:92%"></i><i style="height:14px;width:84%"></i><i style="height:14px;width:60%"></i></div>`)}}
      /* 034: entrada animada quando a camada estava vazia */
      {const m=$("#layer .mat");if(m&&vazio&&ANIM_OK())m.classList.add("mat-entra");}
      /* 036: barra de progresso e foco no título */
      {try{matProgresso();if(!manter){const h=$("#layer .mat h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}catch(e){}}
    }finally{window.MT_USADOS=null}
    /* 059: aberta pelo giro: "‹ Giro" */
    {if(IG_VOLTA&&document.getElementById("sg-fundo")){const b=$("#layer .mat-v");if(b){b.textContent="‹ Giro";b.setAttribute("aria-label","Voltar para o giro")}}}
    /* 063: o botão de voltar diz de onde veio */
    {try{if(!document.getElementById("sg-fundo")){const b=$("#layer .mat-v"),n=VOLTA_NOME[VIEW]||"";if(b&&n){b.textContent="‹ "+n;b.setAttribute("aria-label","Voltar para "+(VIEW==="busca"?"a Busca":VIEW==="saved"?"Guardadas":VIEW==="me"?"o Perfil":VIEW==="msgs"?"Conversas":VIEW==="feed"?"o Feed":"a Capa"))}}}catch(e){}}
    /* 105: convite para comentar no fim */
    {try{fc105Mat(pid)}catch(e){}}
    /* 111: hashtags da notícia */
    {try{htNaMateria(pid)}catch(e){}}
    /* 113: capítulos ("Nesta matéria") e Perguntas */
    {try{f113Caps()}catch(e){console.error(e)}}
    /* 120: tempo de leitura só com o texto (detalhe ainda chegando) */
    {try{if(FL119.parcial)document.querySelectorAll("#layer .mat-meta span").forEach(s=>{if(/min de leitura/.test(s.textContent))s.classList.add("ta120-esp")})}catch(e){}}
  }finally{if(p&&Array.isArray(ups))p.atualizacoes=ups}
  /* 158: seguir a cobertura e a nota da agenda */
  {try{const m=document.querySelector("#layer .mat");if(m&&p){const b=m.querySelector(".mat-pe [data-cobpag]");if(b&&temaDe(p))b.outerHTML=mt158SegBt(p);
    const ag=MT158_AG;MT158_AG=null;if(ag&&ag.pid===pid&&Date.now()-ag.t<4000&&!m.querySelector(".mt158-ag")){const tx=m.querySelector(".mat-tx");const tema=temaDe(p)||capaChapeu(p);
      if(tx)tx.insertAdjacentHTML("afterbegin",`<div class="mt158-ag" role="note"><b>Na agenda${ag.dia?" · "+esc(ag.dia):""}</b><span>${esc(ag.texto)}</span>${(()=>{/* 20/11 (testador): a frase saía mesmo quando a notícia aberta era do próprio evento */const pal=t=>new Set(norm(t).replace(/[^a-z0-9 ]+/g," ").split(" ").filter(w=>w.length>3));const A=pal(ag.texto),B=pal((p.neutro||{}).titulo||"");let n=0;A.forEach(w=>{if(B.has(w))n++});return n>=2?"":`<small>Ainda não há notícia só sobre esse evento. Abaixo, a cobertura ligada a ele: <b>${esc(tema)}</b>.</small>`})()}</div>`)}}}catch(e){}}
  /* 168: endereço #m=, notas de notícia velha / "o que vem" e volta ao ponto de leitura */
  {try{if($("#layer .mat")&&MAT_PID===pid){cm168Url(pid);cm168MatExtra(pid);
    const ra=CM168_REAB;if(ra&&ra.pid===pid&&Date.now()-ra.t<6*3600e3){CM168_REAB=null;const vai=()=>{const m=$("#layer .mat");if(m&&MAT_PID===pid)cm168Restaura(m,ra.a)};setTimeout(vai,60);setTimeout(vai,400);setTimeout(vai,1200)}
    else if(!manter)CM168_ANC=null}}catch(e){}}
  /* 182: "Resumo" e a linha "Noticiado por" */
  {try{const p=pautaById(pid),m=$("#layer .mat");
    if(p&&m){const b30=m.querySelector(".mat-30>b");if(b30&&FT182_EM1MIN&&/^Em 30 segundos$/.test(b30.textContent))b30.textContent="Resumo";
      m.querySelectorAll(".mat-rod [data-cpfontes]").forEach(b=>b.remove());const tx=ft182Linha(p),meta=m.querySelector(".mat-meta");
      if(tx&&meta&&!m.querySelector(".ft182-qn"))meta.insertAdjacentHTML("afterend",`<button type="button" class="ft182-qn" data-cpfontes="${esc(p.id)}" aria-haspopup="dialog">${esc(tx)}<i aria-hidden="true">›</i></button>`)}}catch(e){}}
};
  /* 214 */ const abrirMateria$1=function(pid){MD214_PID=pid;return abrirMateria$0.apply(this,arguments)};
  /* 221 */ const abrirMateria$2=function(){const r=abrirMateria$1.apply(this,arguments);rs221Materia();setTimeout(rs221Materia,0);setTimeout(rs221Materia,250);return r};
  return abrirMateria$2.apply(this,a)}

/* ===== o desenho (o que o 031 fazia) ===== */
/* 226 (21/12, Pedro): notícia relevante pode ficar no alto com duas frases; o que não pode é parecer acabada. Enquanto o
   texto tiver até 3 frases e a notícia não estiver encerrada, uma linha no fim avisa que ela cresce com as atualizações. */
/* 227 (21/12, pedido do Pedro): (a) com Direita ou Esquerda escolhida, a notícia que tem a MATÉRIA COMPLETA daquele lado
   (p.direita.materia / p.esquerda.materia, escrita pela tarefa das versões) mostra essa matéria no lugar do texto curto;
   (b) texto longo que veio num bloco só é quebrado em parágrafos de 2 a 3 frases, para ler bem no celular. */
/* 229 (25/12, pedido do Pedro): dentro da notícia aberta, um botão para trocar o tom (Neutra · Direita · Esquerda) sem voltar à Capa.
   Usa a mesma escolha da Capa (data-lente, 031): a notícia é redesenhada no lugar, com o título, o resumo e a matéria completa do lado.
   Só aparece quando a notícia tem versão de algum lado. semComparacao: a frase "A direita destaca…; a esquerda destaca…" sai do
   bloco "Como cada lado conta" (o Pedro não quer o texto narrando os lados). MT229.on=false volta ao aviso antigo. */
/* 29/12 (Pedro: "ficou esquisito ter uma outra caixa lá embaixo separando essas visões"): com o "Ler como" no alto, a caixa
   "Como cada lado conta" do fim da matéria sai (semCaixa). O que só ela mostrava, os veículos daquele lado, vira uma linha
   discreta no fim do texto quando a notícia está no tom Direita ou Esquerda. */
var MT229={on:true,semComparacao:true,semCaixa:true};
function mt229Veic(p,v){try{if(!MT229.on||!MT229.semCaixa||!v||!v.tem)return "";const vs=ct210LadoVeic(p,v.lado);if(!vs.length)return "";
  return `<p class="mt229-vs">Nos veículos: ${vs.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.fonte)}</a>`).join(", ")}</p>`}catch(e){return ""}}
function mt229Tom(p,L,v){
  const velho=()=>L!=="neutro"&&!v.tem?`<p class="cpx-ver">Sem versão da ${L}: os veículos contam do mesmo jeito.</p>`:v.tem?`<p class="cpx-ver"><i class="${v.lado}"></i>Versão da ${v.lado} · <button type="button" data-lente="neutro">ver a neutra</button></p>`:"";
  try{if(!MT229.on)return velho();
    const ls=["direita","esquerda"].filter(k=>p[k]&&typeof p[k]==="object"&&p[k].titulo);if(!ls.length)return velho();
    const sel=v.tem&&ls.includes(v.lado)?v.lado:"neutro",N={neutro:"Neutra",direita:"Direita",esquerda:"Esquerda"};
    return `<div class="mt229" role="group" aria-label="Ler esta notícia como"><span class="mt229-l">Ler como</span><div class="ct210-ld-sw mt229-g">${["neutro",...ls].map(k=>`<button type="button" data-lente="${k}" aria-pressed="${k===sel}">${k==="neutro"?"":`<i class="cp-lado ${k}" aria-hidden="true"></i>`}${N[k]}</button>`).join("")}</div></div>`}catch(e){return velho()}}
var MT227={on:true,materia:true,quebra:true,frases:3,max:420};
function mt227Corpo(p,v,L){const base=String(v&&v.texto||"");try{if(!MT227.on)return {pars:frases(base).length>3?base.split(/\n+/):[base],lado:false};
  let t=base,lado=false;const o=L&&L!=="neutro"&&v&&v.tem&&p&&p[L]&&typeof p[L]==="object"?p[L]:null;
  if(MT227.materia&&o&&typeof o.materia==="string"&&o.materia.trim().length>=300){t=o.materia;lado=true}
  let pars=t.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  if(MT227.quebra){const out=[];pars.forEach(x=>{const fs=frases(x);if(fs.length<=4&&x.length<=MT227.max+180){out.push(x);return}
    let cur=[],n=0;fs.forEach(f=>{if(cur.length&&(cur.length>=MT227.frases||n+f.length>MT227.max)){out.push(cur.join(" "));cur=[];n=0}cur.push(f);n+=f.length+1});
    if(cur.length){if(cur.length===1&&out.length&&cur[0].length<90)out[out.length-1]+=" "+cur[0];else out.push(cur.join(" "))}});pars=out}
  return {pars:pars.length?pars:[base],lado}}catch(e){return {pars:[base],lado:false}}}
var MT226={on:true,max:3};
function mt226Curta(p,v){try{if(!MT226.on||!p||p.status==="encerrada")return "";const tx=String(v&&v.texto||"").trim();if(!tx||frases(tx).length>MT226.max)return "";
  return `<p class="mt226">Esta notícia ainda está no começo. Qualquer nova atualização será incorporada aqui.</p>`}catch(e){return ""}}
function mt202Monta(...a){
  /* 202 */ const mt202Monta$0=function(pid,manter){const p=pautaById(pid);if(!p)return;const L=lente(),v=versao(p,L),n=p.neutro||{},id=esc(p.id);
  const Ly=$("#layer");const vazio=!Ly.innerHTML;MAT_PID=pid;if(!manter){uso("materia");evento("materia",pid,secOf(p));try{marcarLida(pid)}catch(e){}}
  const u=ultimaAtualizacao(p)||p.hora,sv=!!(S.salvos||{})[p.id],f=fotoDe(p);
  let h=`<div class="mat" role="dialog" aria-modal="true" aria-label="${esc(v.titulo)}"><div class="mat-top"><button type="button" class="mat-v" data-close aria-label="Voltar para a Capa">‹ Capa</button><span class="mat-k" style="color:${secCor(secOf(p))}">${esc(capaChapeu(p))}</span><button type="button" class="mat-aa" data-mataa aria-label="Tamanho da letra" aria-expanded="false">Aa</button><button type="button" class="mat-sh" data-matshare="${id}" aria-label="Compartilhar">${ICON.send}</button><button type="button" class="mat-g" data-matsalvar="${id}" aria-pressed="${sv}">${sv?"Guardada":"Guardar"}</button></div><article class="mat-c">`;
  h+=`<div class="mat-arte">${capaArte(p,"art",true)}</div>`;
  h+=`<div class="gut mat-tx"><h1>${v.tem?`<em class="cp-lado ${v.lado}" role="img" aria-label="Versão da ${v.lado}"></em>`:""}${esc(v.titulo)}</h1>`;
  const sub=capaSub(p,L,"");if(sub&&sub!==v.titulo&&!(v.tem&&String(v.texto||"").indexOf(String(sub).replace(/…$/,""))===0))h+=`<p class="mat-sub">${esc(sub)}</p>`;
  h+=`<p class="mat-meta">${cobStatus(p)}${u?`<span>${esc(atualizadoTxt(u))}</span>`:""}<span>${minLeitura(p,v)} min de leitura</span>${matCorSelo(p)}</p>`;
  h+=mt229Tom(p,L,v);
  h+=matDesfecho(p);
  /* 19/11 noite (Pedro): o "Em 30 segundos" já aparece na Capa ao abrir a notícia; na matéria, só enquanto o texto ainda carrega */
  if(!String(v.texto||"").trim())h+=`<div class="cpx-30 mat-30"><b>Em 30 segundos</b><ul>${pontosDe(p,L).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
  const corpo=mt227Corpo(p,v,L);
  h+=`<div class="mat-p${corpo.lado?" mt227":""}">${corpo.pars.map(x=>`<p>${marcarTermos(x)}</p>`).join("")}</div>`;
  h+=mt229Veic(p,v);
  h+=mt226Curta(p,{texto:corpo.pars.join(" ")});h+=matCorBloco(p);h+=matVisuais(p);
  /* 29/12: com o "Ler como" no alto, a caixa "O fato, sem enquadramento" (a neutra repetida embaixo da versão do lado) também sai */
  if(v.tem&&n.texto&&!(MT229.on&&MT229.semCaixa))h+=`<div class="cpx-neutro"><b>O fato, sem enquadramento</b><p>${esc(n.texto)}</p></div>`;
  /* 19/11 noite: "Como cada lado conta" desceu para o fim da matéria (ct210LadosHTML) */
  const es=Array.isArray(p.essencial)?p.essencial.filter(x=>typeof x==="string"&&x):[];
  if(es.length)h+=`<div class="cpx-bl"><b>O essencial</b><ul>${es.slice(0,5).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
  if(p.contexto)h+=`<p class="cpx-c"><b>Contexto</b>${marcarTermos(p.contexto)}</p>`;
  if(p.proximo)h+=`<p class="cpx-c"><b>O que vem agora</b>${marcarTermos(p.proximo)}</p>`;
  h+=matTempo(p);
  try{if(!(MT229.on&&MT229.semCaixa))h+=ct210LadosHTML(p,L)}catch(e){}
  const ups=(Array.isArray(p.atualizacoes)?p.atualizacoes:[]).filter(x=>x&&x.texto).slice().sort((a,b)=>tms(b.hora)-tms(a.hora));
  if(ups.length)h+=`<div class="cpx-bl"><b>Atualizações</b><ul class="cpx-up">${ups.map(x=>`<li data-dt185-ref="${esc(dataSP(x.hora))}"><time>${esc(horaDia(x.hora))}</time>${esc(x.texto)}</li>`).join("")}</ul></div>`;
  const nx=matProx(p.id);h+=matRel(p,nx);
  h+=`<div class="mat-pe">${nx?`<button type="button" class="mat-prox" data-matprox="${esc(nx.id)}"><span>Próxima</span><b>${esc(versao(nx,L).titulo)}</b><i aria-hidden="true">›</i></button><small class="mat-dica">ou deslize para o lado</small>`:""}${typeof cobTemPagina==="function"&&cobTemPagina(p)?`<button type="button" class="btn ghost" data-cobpag="${id}">Acompanhar esta cobertura</button>`:""}<div class="mat-rod"><button type="button" class="cpx-fontes" data-cpfontes="${id}">Fontes e quem noticiou ›</button><button type="button" class="cpx-fontes" data-capair="${id}">Ver no feed</button></div></div></div></article></div>`;
  Ly.innerHTML=h;const m=Ly.querySelector(".mat");if(!manter&&m)m.scrollTop=0;
  if(vazio&&pushH())HST++
  /* 19/11: a arte espera a foto (ver mt202Espera, no fim) */
  try{mt202Espera()}catch(e){}};
  /* 216 */ const mt202Monta$1=function(pid,manter){const r=mt202Monta$0.apply(this,arguments);try{mu216NaMateria(pid)}catch(e){}return r};
  /* 221 */ const mt202Monta$2=function(pid){const r=mt202Monta$1.apply(this,arguments);rs221Materia();setTimeout(rs221Materia,0);return r};
  return mt202Monta$2.apply(this,a)}

/* ===== Próxima / deslizar ===== */
function matIr(pid){
  /* 168: guarda de onde veio (o voltar do celular volta para ela) */
  try{const m=$("#layer .mat"),de=MAT_PID;if(m&&de&&pid!==de&&pautaById(pid)&&!(($("#layer2")||{}).innerHTML)){CM168_PILHA.push({pid:de,y:m.scrollTop});if(pushH())HST++}}catch(e){}
  /* 063: aberta pelo giro: o giro anda junto */
  if(IG_VOLTA&&Array.isArray(IG_VOLTA.ids)){const k=IG_VOLTA.ids.indexOf(pid);if(k>=0)IG_VOLTA.i=k}
  /* 034: a anterior sai para a esquerda e a nova entra */
  if(!pautaById(pid))return;if(!MAT_ORIG)MAT_ORIG=MAT_PID;const old=$("#layer .mat");if(old&&ANIM_OK()){old.style.transform="";saidaClone(old,"sai-esq",360)}
  abrirMateria(pid);const m=$("#layer .mat");if(m){m.scrollTop=0;m.style.transform="";if(ANIM_OK()){m.classList.remove("mat-entra");void m.offsetWidth;m.classList.add("mat-entra")}}}

/* ===== qual é a próxima ===== */
function matProx(pid){/* 063: aberta pelo giro: a próxima é a próxima do giro */
  if(IG_VOLTA&&document.getElementById("sg-fundo")&&Array.isArray(IG_VOLTA.ids)){const ids=IG_VOLTA.ids.filter(x=>!/#v$/.test(x)&&!/^(ag|h\d)/.test(x));const i=ids.indexOf(pid);const nx=i>=0?ids[i+1]:null;return nx?pautaById(nx):null}
  const ids=capaOrdemIds(),i=ids.indexOf(pid);const rest=ids.slice(i+1).concat(i>=0?ids.slice(0,i):[]).map(pautaById).filter(Boolean);return rest.find(p=>!lidaAtual(p))||(i>=0?pautaById(ids[i+1]):null)||null}

/* ===== quadro de números, gráficos e pesquisas ===== */
function matVisuais(p){const o=(Array.isArray(p.visuais)?p.visuais:[]).filter(v=>v&&["grafico","numeros","pesquisas"].includes(v.tipo)).map(v=>{let x="";try{x=visualHTML({...v,secao:secOf(p)})}catch(e){}return x?`<div class="mat-vis">${x}</div>`:""}).join("");
  /* 118: o placar oficial vem antes dos outros gráficos */
  let h="";try{h=po118MatHTML(p)}catch(e){h=""}return h+o}

/* ===== linha do tempo ===== */
function matTempo(p){
  /* 144: data futura que já ficou para trás vira data com ano (só para a linha do tempo) */
  try{p=mc1111Tempo(p)}catch(e){}
  const h0=(()=>{const vt=(Array.isArray(p.visuais)?p.visuais:[]).find(v=>v&&v.tipo==="linha_do_tempo"&&Array.isArray(v.itens)&&v.itens.length>=2);let its=[],tit="Como a história andou";
  if(vt){tit=vt.titulo||tit;its=vt.itens.filter(i=>i&&i.texto).map(i=>({q:String(i.quando||""),t:String(i.texto)}))}
  /* 04/12 (Leitor): a linha feita dos títulos antigos (a) repetia quase a mesma linha a cada rodada e (b) punha a data em
     que o Prumo escreveu, não a do fato (fechamento de quarta aparecia em "3 de dez"). Agora: só entra quando a notícia
     não tem a lista "Atualizações" (que já conta a mesma história), títulos parecidos em sequência viram um só (fica o
     mais novo) e, quando o título diz o dia ("quarta (2)", "(1/12)"), a data mostrada é a do fato. */
  else if((p.atualizacoes||[]).filter(u=>u&&u.texto).length<2){let ts=(Array.isArray(p.titulos)?p.titulos:[]).filter(x=>x&&x.titulo&&x.hora);
    const tk=t=>new Set((String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z0-9]{4,}/g)||[])),
      par=(a,b)=>{const A=tk(a),B=tk(b);let i=0;A.forEach(w=>{if(B.has(w))i++});return i>=3&&i/Math.max(1,Math.min(A.size,B.size))>=.6};
    ts=ts.filter((x,k)=>!(ts[k+1]&&par(x.titulo,ts[k+1].titulo)));
    const dia=x=>{const iso=String(x.hora).slice(0,10),m=String(x.titulo).match(/\((\d{1,2})(?:\/(\d{1,2}))?\)/);if(!m)return iso;
      let y=+iso.slice(0,4),mo=+iso.slice(5,7);const d=+m[1],hd=+iso.slice(8,10);if(d<1||d>31)return iso;
      if(m[2]){const mm=+m[2];if(mm<1||mm>12)return iso;if(mm>mo+1)y--;mo=mm}else if(d>hd+1){mo--;if(mo<1){mo=12;y--}}
      return `${y}-${String(mo).padStart(2,"0")}-${String(d).padStart(2,"0")}`};
    if(ts.length>=3&&tms(ts[ts.length-1].hora)-tms(ts[0].hora)>36*3600e3)its=ts.map(x=>({q:dataCurta(dia(x)),t:x.titulo,r:dataSP(x.hora)}))}
  if(its.length<2)return "";return `<div class="mat-tl"><b>${esc(tit)}</b><ol>${its.slice(-7).map((i,k,a)=>`<li${k===a.length-1?' class="ult"':""}${i.r?` data-dt185-ref="${esc(i.r)}"`:""}><time>${esc(i.q)}</time><span>${esc(i.t)}</span></li>`).join("")}</ol></div>`})();
  /* 104: data que ainda vai acontecer aparece como próximo passo */
  const h1=(h=>{if(!h)return h;try{const tp=document.createElement("template");tp.innerHTML=h;
  const hj=hojeSP(),ano=hj.slice(0,4),lis=[...tp.content.querySelectorAll("li")];let fut=0;
  lis.forEach(li=>{const m=String(li.querySelector("time")?.textContent||"").trim().match(/^(\d{1,2})\/(\d{1,2})$/);if(m&&`${ano}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`>hj){li.classList.add("fut");li.classList.remove("ult");fut++}});
  if(fut){const pas=lis.filter(li=>!li.classList.contains("fut"));if(pas.length)pas[pas.length-1].classList.add("ult")}
  return fut?tp.innerHTML:h}catch(e){return h}})(h0);
  /* 116: datas por extenso, datetime e o ponto atual */
  return (h=>{if(!h)return h;try{const tp=document.createElement("template");tp.innerHTML=h;
  const hj=hojeSP(),ano=hj.slice(0,4),lis=[...tp.content.querySelectorAll(".mat-tl li")];if(!lis.length)return h;let mudou=false;
  lis.forEach(li=>{const t=li.querySelector("time");if(!t)return;const d=rc116Data(t.textContent,hj);if(!d)return;
    if((d.ini||d.iso)>hj&&!li.classList.contains("fut")){li.classList.add("fut");mudou=true}
    /* período que já começou ("16 a 20/11" em 18/11): acontecendo, não futuro */
    if(d.ini&&d.ini<=hj&&li.classList.contains("fut")){li.classList.remove("fut");mudou=true}
    if(d.so){const tx=dataCurta(d.iso)+(d.iso.slice(0,4)!==ano?" de "+d.iso.slice(0,4):"");if(tx&&tx!==t.textContent){t.textContent=tx;mudou=true}}
    if(!t.hasAttribute("datetime")){t.setAttribute("datetime",d.iso);mudou=true}});
  if(!mudou)return h;
  /* o ponto atual é o último que já aconteceu */
  lis.forEach(li=>li.classList.remove("ult"));{let vf=false;lis.forEach(li=>{const tm=li.querySelector("time");if(li.classList.contains("fut"))vf=true;else if(vf&&tm&&!tm.getAttribute("datetime"))li.classList.add("fut")})}/* rótulo sem data ("Depois") depois de um ponto futuro também é futuro */const pas=lis.filter(li=>!li.classList.contains("fut"));(pas.length?pas[pas.length-1]:null)?.classList.add("ult");
  return tp.innerHTML}catch(e){return h}})(h1)}

/* ===== índice de capítulos ("Nesta matéria") ===== */
function f113Caps(){(()=>{if(F113_IO){try{F113_IO.disconnect()}catch(e){}F113_IO=null}const m=$("#layer .mat"),c=m&&m.querySelector(".mat-c"),p=typeof MAT_PID!=="undefined"&&pautaById(MAT_PID);if(!c||!p)return;
  c.querySelector(".fs2-cap")?.remove();
  /* Perguntas: as mesmas da página da cobertura, depois da linha do tempo / do que vem agora */
  if(!c.querySelector(".fs2-faq")){const h=f113FaqHTML(p);if(h){const vem=[...c.querySelectorAll(".cpx-c")].filter(e=>/^O que vem agora/.test((e.querySelector("b")||{}).textContent||"")).pop();
    const ref=c.querySelector(".mat-tl")||vem||[...c.querySelectorAll(".mat-vis")].pop()||c.querySelector(".mat-p");if(ref)ref.insertAdjacentHTML("afterend",h)}}
  const caps=[];const add=(el,nome)=>{if(el&&!caps.some(x=>x.el===el))caps.push({el,nome})};
  add(c.querySelector(".mat-30")||c.querySelector(".mat-p"),"O que aconteceu");
  /* um capítulo para cada bloco de visual (placar oficial, números, gráfico, pesquisas), na ordem em que aparecem */
  {const vt=(Array.isArray(p.visuais)?p.visuais:[]).filter(v=>v&&F113_VIS[v.tipo]);let k=0;
    c.querySelectorAll(".mat-vis").forEach(el=>{if(el.classList.contains("po118"))add(el,"Placar oficial");else{const t=vt[k++];add(el,t?F113_VIS[t.tipo]:"Os números")}})}
  add(c.querySelector(".mat-tl"),"Linha do tempo");
  add([...c.querySelectorAll(".cpx-c")].find(e=>/^Contexto/.test((e.querySelector("b")||{}).textContent||"")),"Contexto");  /* 25/11 (testador): o trecho mais longo ficava marcado como "Placar oficial" */
  add([...c.querySelectorAll(".cpx-c")].find(e=>/^O que vem agora/.test((e.querySelector("b")||{}).textContent||"")),"O que vem agora");
  add(c.querySelector(".fs2-faq"),"Perguntas");
  add(c.querySelector(".ct210-ld"),"Como cada lado conta");  /* 20/11 (testador): a seção não tinha aba */
  /* a lista de atualizações vem depois das Perguntas: sem capítulo próprio, o fim da matéria ficava marcado como "Perguntas" (14/11) */
  add([...c.querySelectorAll(".cpx-bl")].find(e=>/^Atualizações/.test((e.querySelector("b")||{}).textContent||"")),"Atualizações");
  if(caps.length<2)return;
  caps.sort((x,y)=>x.el.compareDocumentPosition(y.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  caps.forEach((x,i)=>{x.el.id="fs2c-"+i;x.el.classList.add("fs2-alvo");if(!x.el.hasAttribute("tabindex"))x.el.tabIndex=-1});
  caps[0].el.insertAdjacentHTML("beforebegin",`<nav class="fs2-cap" aria-label="Nesta matéria"><span class="fs2-cap-k" aria-hidden="true">Nesta matéria</span><ol class="fs2-cap-l">${caps.map((x,i)=>`<li><button type="button" class="fs2-cap-b" data-f113cap="${i}" aria-controls="fs2c-${i}"${i===0?' aria-current="true"':""}><i aria-hidden="true">${i+1}</i>${esc(x.nome)}</button></li>`).join("")}</ol></nav>`);
  if("IntersectionObserver" in window){const off=f113Off(m);
    F113_IO=new IntersectionObserver(()=>f113CapAtual(),{root:m,rootMargin:`-${off}px 0px -55% 0px`,threshold:[0,1]});caps.forEach(x=>F113_IO.observe(x.el))}
  try{f113CapCorta(c.querySelector(".fs2-cap-l"))}catch(e){}
  /* saltos grandes de rolagem (topo/fim) podem não cruzar a faixa observada: confere também no fim da rolagem, uma vez por quadro */
  if(!m.__f113s){m.__f113s=1;let pend=0;m.addEventListener("scroll",()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;f113CapAtual()})},{passive:true})}})();
  /* 118: o bloco do placar ganha o nome certo; 143: o capítulo da linha do tempo leva o nome da seção */
  try{po118Caps()}catch(e){}try{mc143NomeTl()}catch(e){}}
/* 143: o capítulo da linha do tempo no "Nesta matéria" leva o mesmo nome da seção
   ("Como a história andou" ou o título próprio da linha do tempo), em vez do fixo "Linha do tempo". */
function mc143NomeTl(){const m=$("#layer .mat");if(!m)return;const tl=m.querySelector(".mat-tl.fs2-alvo");if(!tl||!tl.id)return;
  const bt=m.querySelector(`.fs2-cap-b[aria-controls="${tl.id}"]`);if(!bt)return;
  const b=tl.querySelector(":scope > b"),nome=((b&&b.textContent)||"").replace(/\s+/g," ").trim();
  const t=[...bt.childNodes].filter(n=>n.nodeType===3).pop();if(t&&nome.length>=3&&nome.length<=32)t.textContent=nome}
function f113CapVai(...a){
  /* 218 */ const f113CapVai$1=function(i){const m=$("#layer .mat"),el=m&&m.querySelector("#fs2c-"+i),nav=m&&m.querySelector(".fs2-cap");if(!el)return;try{uso("fase2_capitulo")}catch(e){}
  F113_CAPFIXO=0;try{MT158_CAPTAP=null}catch(e){}
  const y=Math.max(0,Math.min(Math.round(el.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop-f113Off(m)),m.scrollHeight-m.clientHeight));
  CP218.alvo={m,i:+i,y,t:Date.now(),chegou:false,solto:false,s:0};CP218.toque=0;CP218.ult=-1;if(nav)cp218Marca(nav,+i);
  try{m.scrollTo({top:y,behavior:f113Reduz()?"auto":"smooth"})}catch(e){m.scrollTop=y}
  try{el.focus({preventScroll:true})}catch(e){}};
  return f113CapVai$1.apply(this,a)}
/* 168: linha de leitura no terço de cima; na última tela ela desce até o fim */
function f113CapAtual(...a){
  /* 218 */ const f113CapAtual$1=function(){const m=$("#layer .mat");if(!m)return;const nav=m.querySelector(".fs2-cap");if(!nav)return;
  const a=CP218.alvo;
  if(a){if(a.m!==m||a.solto||!nav.querySelector(`[data-f113cap="${a.i}"]`))CP218.alvo=null;
    else if(!a.chegou){if(Math.abs(m.scrollTop-a.y)<=3||Date.now()-a.t>1500){a.chegou=true;a.s=m.scrollTop}cp218Marca(nav,a.i);return}
    else if(Math.abs(m.scrollTop-a.s)<8){cp218Marca(nav,a.i);return}
    else CP218.alvo=null}
  const top=m.getBoundingClientRect().top,lim=cp218Linha(m),els=m.querySelectorAll(".fs2-alvo[id^='fs2c-']");if(!els.length)return;
  let i=0;els.forEach((e,k)=>{if(e.getBoundingClientRect().top-top<=lim)i=k});cp218Marca(nav,i)};
  return f113CapAtual$1.apply(this,a)}
/* 158: rola a faixa pela posição real da aba */
function f113CapMarca(nav,i){nav.querySelectorAll("[data-f113cap]").forEach(b=>{if(+b.dataset.f113cap===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
  const b=nav.querySelector(`[data-f113cap="${i}"]`),l=nav.querySelector(".fs2-cap-l");if(!b||!l)return;
  const lr=l.getBoundingClientRect(),br=b.getBoundingClientRect(),esq=br.left-lr.left+l.scrollLeft,M=16;
  let x=null;if(br.left<lr.left+M)x=esq-M;else if(br.right>lr.right-M)x=Math.min(esq-M,esq+br.width-l.clientWidth+M);
  /* 21/11 (corretor): a faixa tem scroll-snap no começo das abas; um x no meio de uma aba voltava para o começo mais perto e,
     no celular de 320 px, a aba marcada ficava cortada à direita. Escolhe um começo de aba que mostre a marcada inteira
     (o mais perto de onde a faixa está); sem nenhum, o começo da própria aba. */
  if(x!=null){try{const pl=parseFloat(getComputedStyle(l).scrollPaddingLeft)||0,ini=[...l.children].map(li=>li.getBoundingClientRect().left-lr.left+l.scrollLeft-pl);
    const ok=ini.filter(s=>s<=esq-pl+.5&&esq+br.width-s<=l.clientWidth-M);
    x=ok.length?ok.reduce((a,s)=>Math.abs(s-l.scrollLeft)<Math.abs(a-l.scrollLeft)?s:a):esq-pl}catch(e){}}
  if(x!=null){x=Math.max(0,x);try{l.scrollTo({left:x,behavior:f113Reduz()?"auto":"smooth"})}catch(e){l.scrollLeft=x}}
  f113CapCorta(l)}
/* 21/11 (corretor, causa celular-pequeno-2): no fim da faixa o navegador não consegue parar no começo de uma aba (a rolagem
   máxima cai no meio da aba anterior) e sobrava pedaço de palavra colado ao "NESTA MATÉRIA" ("as" de "Perguntas").
   Aba cortada pela borda esquerda some inteira; volta quando a faixa rola de novo. Vale em qualquer largura e letra. */
function f113CapCorta(...a){
  /* 218 */ const f113CapCorta$1=function(){};
  return f113CapCorta$1.apply(this,a)}

/* ===== convite para comentar no fim ===== */
function fc105Mat(...a){
  /* 217 */ const fc105Mat$1=function(pid){const m=$("#layer .mat");if(!m||!pautaById(pid))return;let box=m.querySelector(".fc105-mc");
  if(!box){const ref=m.querySelector(".mat-pe,.mat-prox,.mat-rod");if(!ref)return;ref.insertAdjacentHTML("beforebegin",`<div class="fc105-mc mc217 gut" data-mc217="${esc(pid)}"></div>`);box=m.querySelector(".fc105-mc")}
  box.innerHTML=mc217HTML(pid);
  try{const b=box.querySelector("[data-cn102envp] .cn102-i");if(b&&typeof VN112_IC!=="undefined"&&VN112_IC.rp)b.innerHTML=VN112_IC.rp.replace(/^<svg[^>]*>|<\/svg>$/g,"")}catch(e){}
  try{if(typeof V8!=="undefined"&&V8.on&&Date.now()-CC8.t>60000&&Date.now()-MC217_T>60000){MC217_T=Date.now();cc8Carregar().then(()=>mc217Refaz(pid)).catch(()=>{})}}catch(e){}};
  /* 221 */ const fc105Mat$2=function(){const r=fc105Mat$1.apply(this,arguments);rs221Materia();return r};
  return fc105Mat$2.apply(this,a)}

/* ===== "Quem noticiou" (a folha da linha "Noticiado por") =====
   Antes: 008 (anulada pela troca do 158), 158, 168 e 182. */
function abrirCobertura(pid){(()=>{uso("cobertura");const p=pautaById(pid);if(!p)return;const c=p.checagem;
  const lista=mt158Lista(p),ids=new Set(lista.map(v=>v.id));
  const linha=v=>{const sp=mt158Esp(v.k),l=v.links[0];
    return `<li><div class="cv-h"><b>${esc(mt158Nome(v.k))}</b>${sp?`<span class="cv-e"><i style="background:${ESPECTRO_COR[sp]}"></i>${esc(ESPECTRO_NOME[sp])}</span>`:""}</div>${v.enq.map(d=>`<p>${esc(d)}</p>`).join("")}${!v.enq.length&&v.cit?`<p>Citado no quadro acima.</p>`:""}${l?`<a href="${escU(l.url)}" target="_blank" rel="noopener">Ler a matéria ›</a>`:""}</li>`};
  const vistos=new Set(),fora=REGUA().filter(k=>{const id=mt158Id(k);if(ids.has(id)||vistos.has(id))return false;vistos.add(id);return true});
  sheet("Quem noticiou",`${c?`<div class="cv-box">${selo(p,false)}<p>${esc(mt158TextoQuadro(c.texto||(c.status==="divergencia"?"Os veículos trazem números diferentes.":"Os números principais batem em mais de um veículo.")))}</p></div>`:`<p class="hint" style="margin:0">Esta notícia não tem número principal para conferir, por isso não leva selo.</p>`}
    <h4 class="cv-t">Noticiaram (${lista.length})</h4><ul class="cvl">${lista.map(linha).join("")}</ul>
    ${fora.length?`<h4 class="cv-t">Não encontramos em</h4><p class="hint" style="margin:0">${fora.map(k=>esc(mt158Nome(k))).join(", ")}</p>`:""}
    <p class="hint">O selo <b>No prumo</b> aparece quando os números principais da notícia batem em dois ou mais veículos. Quando não batem, aparece <b>Veículos divergem</b> e o texto acima diz quem publicou o quê. A posição de cada veículo no espectro é aproximada; veículo sem etiqueta ainda não foi classificado.</p>`)})();
  /* 168: um resumo por veículo, "Antes de…" no resumo vencido e "Também noticiaram" sem link */
  (()=>{try{const p=pautaById(pid),ul=document.querySelector(".sheet .cvl");if(!p||!ul||ul.dataset.cm168)return;ul.dataset.cm168="1";
    const lista=mt158Lista(p),por={};lista.forEach(v=>por[mt158Nome(v.k)]=v);const tambem=[];
    [...ul.children].forEach(li=>{const nome=((li.querySelector(".cv-h b"))||{}).textContent||"",v=por[nome];const ps=[...li.querySelectorAll(":scope>p")];
      /* um resumo por veículo: o mais novo (o robô acrescenta no fim) */
      if(ps.length>1)ps.slice(0,-1).forEach(x=>x.remove());const pr=li.querySelector(":scope>p");
      if(pr&&!/^Citado no quadro/.test(pr.textContent)){const ve=cm168ResumoVelho(pr.textContent);if(ve)pr.insertAdjacentHTML("afterbegin",`<small class="cm168-antes">Antes de ${esc(ve)} · </small>`)}
      const a=li.querySelector("a");
      if(!pr&&v&&v.links&&v.links[0]&&v.links[0].titulo)li.querySelector(".cv-h").insertAdjacentHTML("afterend",`<p class="cm168-man">“${esc(v.links[0].titulo)}”</p>`);
      else if(!pr&&!a){tambem.push(li)}});
    if(tambem.length){const nomes=tambem.map(li=>((li.querySelector(".cv-h b"))||{}).textContent||"").filter(Boolean);tambem.forEach(li=>li.remove());
      ul.insertAdjacentHTML("afterend",`<p class="hint cm168-tb"><b>Também noticiaram</b> (sem link nesta edição): ${nomes.map(esc).join(", ")}</p>`)}}catch(e){}})();
  /* 182: a barra do espectro fica na folha */
  {try{const p=pautaById(pid),h=document.querySelector(".sheet h4.cv-t");
    if(p&&h&&!document.querySelector(".sheet .ft182-sp")){const s=ft182Esp0(p);if(s)h.insertAdjacentHTML("beforebegin",`<div class="ft182-sp">${s}</div>`)}}catch(e){}}}

/* ===== página da cobertura =====
   Antes: 031 (+ remendo no próprio 031), 089, 126, 158, 168 e 183. */
function abrirPagCob(pid){
  /* 158: atualizações quase iguais viram uma só também na linha do tempo da cobertura (só durante o desenho) */
  const p=pautaById(pid);const ups=p&&p.atualizacoes;if(p&&Array.isArray(ups))p.atualizacoes=mt158Ups(ups);
  try{
    (()=>{uso("pag_cobertura");const p=pautaById(pid);if(!p){abrirDormente(pid);return}
  const sec=secOf(p),n=p.neutro||{},tema=temaDe(p),seg=seguido(p),ult=ultimaAtualizacao(p)||p.hora,fs=p.fontes||[];
  const ex=(FEED.explicadores||{})[tema];
  sheet(p.tag||"Cobertura",`<div class="pc" data-pc="${esc(pid)}">${fotoDe(p)?capaArte(p,"art pc-foto",true):""}
    <div class="pc-k"><span class="secdot" style="background:${secCor(sec)}"></span>${esc(secNome(sec))}${p.subtema?" · "+esc(p.subtema):""}</div>
    <h2>${esc(n.titulo)}</h2>
    <div class="pc-m">${cobStatus(p,true)}<span>${p.inicio?"Acompanhando desde "+esc(cobSP(p.inicio))+" · ":""}atualizada ${esc(quando(ult))}</span></div>
    ${cobEtapas(p)}
    <div class="pc-a">${tema?`<button type="button" class="btn${seg?" ghost":""}" data-cobseg="${esc(pid)}" aria-pressed="${seg}">${seg?"Seguindo ✓":"Seguir cobertura"}</button>`:""}<button type="button" class="btn ghost" data-cobler="${esc(pid)}">Ler a notícia</button></div>
    <h4>Resumo</h4><p class="lead">${marcarTermos(n.texto||"")}</p>
    ${p.proximo?`<p class="note"><b>O que vem.</b> ${marcarTermos(p.proximo)}</p>`:""}${p.e_o_brasil?`<p class="note"><b>E o Brasil?</b> ${marcarTermos(p.e_o_brasil)}</p>`:""}
    ${(p.faq||[]).length?`<h4>Entenda</h4><div class="faq">${p.faq.filter(q=>q&&q.p).map(q=>`<details><summary>${esc(q.p)}</summary><p>${esc(q.r||"")}</p></details>`).join("")}</div>`:""}
    ${ex?`<button type="button" class="explain" data-explica="${esc(tema)}">Entenda: ${esc(tema)}</button>`:""}
    ${cobLinha(p)?`<h4>Linha do tempo</h4>${cobLinha(p)}`:""}
    ${fs.length?`<button type="button" class="cobx2 cobx2-d" data-cobfontes="${esc(pid)}"><span>Fontes</span><span class="chev" aria-hidden="true">›</span></button>`:""}
    ${seg?`<p class="hint" style="margin:0">Você segue “${esc(tema)}”: ela sobe no feed e aparece em “Do que você segue”.</p>`:(p.status==="encerrada"?`<p class="hint" style="margin:0">Esta cobertura terminou. Seguindo, você é avisado se ela voltar.</p>`:`<p class="hint" style="margin:0">Ao seguir, esta cobertura sobe no seu feed e aparece em “Do que você segue”, no topo.</p>`)}
  </div>`)})();
    /* 031: O essencial (ao vivo) e Serviços */
    (()=>{const p=pautaById(pid);const box=document.querySelector(".sheet .pc[data-pc]");if(!p||!box)return;
  const ess=(Array.isArray(p.essencial)?p.essencial:[]).filter(Boolean).slice(0,3);const meta=box.querySelector(".pc-m"),et=box.querySelector(".etp");
  if(ess.length&&p.status==="ao_vivo")(et||meta).insertAdjacentHTML("afterend",`<div class="pc-ess"><h4>O essencial</h4><ul>${ess.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`);
  const res=[...box.querySelectorAll("h4")].find(x=>x.textContent==="Resumo");const lead=res&&res.nextElementSibling;
  let extra="";if(Array.isArray(p.servicos)&&p.servicos.length)extra+=`<h4>Serviços e como ajudar</h4>${srvHTML(p)}`;
  if(extra&&lead)lead.insertAdjacentHTML("afterend",extra)})();
    /* 089: "Tudo sobre <assunto>" */
    {try{const p=pautaById(pid);const k=document.querySelector(".sheet .pc[data-pc] .pc-k");
  if(p&&p.subtema&&k&&!k.querySelector("[data-assunto]")&&asNorm(($("#layer .pfv-as")||{dataset:{}}).dataset.sub)!==asNorm(p.subtema)){const n=asDados(p.subtema);const tot=n?n.agora.length+n.antes.length:0;
    if(tot>1)k.insertAdjacentHTML("afterend",`<button type="button" class="as-link" data-assunto="${esc(p.subtema)}">Tudo sobre ${esc(p.subtema)} <span>${tot} histórias ›</span></button>`)}}catch(e){}}
    /* 126: a novidade da cobertura conta como vista */
    {try{if(pid)qb126MarcaDepois(x=>String(x.k).indexOf("cob:"+pid+":")===0)}catch(e){}}
  }finally{if(p&&Array.isArray(ups))p.atualizacoes=ups}
  /* 158: "Cobertura desde" e o título do tema */
  {try{if(p){const tema=temaDe(p);if(tema)mt158Titulo(tema);const m=document.querySelector(".sheet .pc[data-pc] .pc-m span:not(.cst)");if(m)m.innerHTML=m.innerHTML.replace("Acompanhando desde","Cobertura desde")}}catch(e){}}
  /* 168: assunto como link e a nota do "O que vem" */
  {try{cm168AsLink();const p=pautaById(pid),n=document.querySelector(".sheet .pc[data-pc] .note");
    if(p&&n&&/^O que vem/.test((n.querySelector("b")||{}).textContent||""))cm168VemNota(n,p)}catch(e){}}
  /* 183: fim, encerrada e o interruptor de avisos */
  {try{cb183Pinta(pid)}catch(e){}}}
/* 19/11 (testador): matéria aberta por link antes de chegarem o detalhe do feed e as fotos de arquivo: a arte espera
   num fundo neutro (sem a ilustração que depois pulava para a foto) e a foto entra no lugar assim que der (até 20 s) */
function mt202Espera(){const ma=document.querySelector("#layer .mat-arte");if(!ma||ma.querySelector(".foto"))return;const pid=MAT_PID;
  const cedo=()=>{try{return document.documentElement.classList.contains("ab141-sem-arq")||!!(typeof FL119!=="undefined"&&FL119.parcial)}catch(e){return false}};
  if(cedo())ma.classList.add("mt202-esp");const t0=Date.now();
  (function w(){const a=document.querySelector("#layer .mat-arte");if(!a||MAT_PID!==pid)return;
    try{const p=pautaById(pid);const h=p&&capaArte(p,"art",true);if(h&&/class="[^"]*\bfoto\b/.test(h)){a.innerHTML=h;a.classList.remove("mt202-esp");return}}catch(e){}
    if(Date.now()-t0>20000||(!cedo()&&Date.now()-t0>1500)){a.classList.remove("mt202-esp");return}setTimeout(w,400)})()}

/* 229b (25/12, Pedro: no app instalado na tela inicial o "‹ Capa" não respondia; nos testes, em Chrome e no motor do Safari, ele
   fecha sempre). Reforço: os botões da barra do alto da notícia (voltar, Aa, compartilhar, guardar) respondem pelo fim do TOQUE
   (touchend), sem depender do "click" que o aparelho monta depois — é esse click que o aparelho do Pedro deixava de entregar.
   Confirmado por ele às 18h10: voltou a funcionar. Toque parado (menos de 12 px) e curto (menos de 700 ms); o botão recebe um click
   feito aqui, que segue o caminho normal, e o click do aparelho que viria em seguida é cancelado, para não valer duas vezes. */
(function(){let t0=null,feito=null;
  document.addEventListener("touchstart",e=>{const b=e.target&&e.target.closest&&e.target.closest("#layer .mat .mat-top button");t0=b&&e.touches.length===1?{b,x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true,capture:true});
  document.addEventListener("touchend",e=>{const a=t0;t0=null;if(!a||!MT229.on)return;const t=e.changedTouches&&e.changedTouches[0];if(!t)return;
    if(Math.hypot(t.clientX-a.x,t.clientY-a.y)>12||Date.now()-a.t>700||!document.contains(a.b)||a.b.disabled)return;
    try{e.preventDefault()}catch(_){}
    feito={b:a.b,t:Date.now()};try{if(a.b.classList.contains("mat-v"))uso("voltar_toque")}catch(_){}
    a.b.click()},{passive:false,capture:true});
  document.addEventListener("touchcancel",()=>{t0=null},{passive:true,capture:true});
  /* se o aparelho ainda assim entregar o click dele logo depois, ele não vale de novo */
  window.addEventListener("click",e=>{if(!feito||!e.isTrusted)return;const f=feito;if(Date.now()-f.t>600){feito=null;return}
    if(e.target&&e.target.closest&&(e.target===f.b||f.b.contains(e.target)||!document.contains(f.b))){feito=null;e.stopImmediatePropagation();e.preventDefault()}},true)})();
