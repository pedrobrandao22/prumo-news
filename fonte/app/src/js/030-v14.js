/* ---------- v14 ---------- */
/* 19/11 (Pedro: "essa tela de filtro está horrível... não está claro que a parte de cima é para ranquear e não filtrar;
   não dá para diferenciar cada tópico; Colunas está no mesmo formato que um tema"). Folha refeita em duas partes com
   nome: "Ordem" (só muda a sequência, a folha fica aberta e mostra a escolha) e "Mostrar" (o que aparece: Tudo, as
   editorias em grade com a cor de cada uma, e "Do seu círculo" com ícone próprio: o que você segue, amigos, colunas).
   Escolher o que mostrar aplica e fecha. "Meus temas" deixa de ser uma ordem e vira "Só o que eu sigo". */
function ff030Ic(k){const P={voce:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',recentes:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  seguindo:'<path d="M6 4h12v16l-6-4-6 4z"/>',_gostou:'<path d="M7.5 5.5h9l3 4.5-7.5 9-7.5-9z"/>',_colunas:'<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>',tudo:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'};
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]||""}</svg>`}
function ff030Corpo(){const M=PREF.feedModo==="recentes"?"recentes":"voce",SEG=PREF.feedModo==="seguindo";const nt=n=>`${n} ${n===1?"notícia":"notícias"}`;
  const tudoOn=FILTRO==="tudo"&&!SEG;
  const eds=SECS().filter(s=>pautasDa(s.id).length).map(s=>({id:s.id,nome:s.nome,n:pautasDa(s.id).length,cor:secCor(s.id)}));
  const circ=[];
  if(S.uid){try{const sv=PREF.feedModo,sf=FILTRO;PREF.feedModo="seguindo";FILTRO="tudo";const n=listaFeed().length;PREF.feedModo=sv;FILTRO=sf;circ.push({k:"seguindo",nome:"Só o que eu sigo",sub:n?nt(n):"coberturas e times que você segue",on:SEG,attr:'data-ff030="seguindo"'})}catch(e){}}
  if(temAmigos()){const sv=FILTRO;FILTRO="_gostou";const b=listaFeed().length;FILTRO=sv;circ.push({k:"_gostou",nome:"Amigos curtiram",sub:nt(b),on:FILTRO==="_gostou"&&!SEG,attr:'data-filtro="_gostou"'})}
  try{const nc=typeof col207Todas==="function"?col207Todas().length:0;if(nc)circ.push({k:"_colunas",nome:"Colunas",sub:`${nc} ${nc===1?"coluna":"colunas"}`,on:FILTRO==="_colunas"&&!SEG,attr:'data-filtro="_colunas"'})}catch(e){}
  const ord=[["voce","Para você","O mais importante da edição primeiro"],["recentes","Mais recentes","O que saiu ou mudou por último primeiro"]];
  return `<div class="ff030">
  <section class="ff-sec" aria-labelledby="ff-h1"><h4 id="ff-h1">Ordem</h4><p class="ff-dica">Só muda a sequência. Nenhuma notícia some.</p>
    <div class="ff-ordem" role="radiogroup" aria-labelledby="ff-h1">${ord.map(([k,n,d])=>`<button type="button" role="radio" data-fmodo="${k}" aria-checked="${M===k}" aria-selected="${M===k}">${ff030Ic(k)}<span><b>${n}</b><small>${d}</small></span></button>`).join("")}</div></section>
  <section class="ff-sec" aria-labelledby="ff-h2"><h4 id="ff-h2">Mostrar</h4><p class="ff-dica">Escolha o que aparece no Feed.</p>
    <button type="button" class="ff-tudo" data-filtro="tudo" aria-pressed="${tudoOn}">${ff030Ic("tudo")}<b>Tudo</b><span>${nt(visiveis().length)}</span></button>
    <p class="ff-sub">Editorias</p>
    <div class="ff-eds">${eds.map(x=>`<button type="button" class="ff-ed" data-filtro="${esc(x.id)}" aria-pressed="${FILTRO===x.id&&!SEG}" style="--c:${x.cor}"><b>${esc(x.nome)}</b><span>${nt(x.n)}</span></button>`).join("")}</div>
    ${circ.length?`<p class="ff-sub">Do seu círculo</p><div class="ff-circ">${circ.map(x=>`<button type="button" class="ff-ci" ${x.attr} aria-pressed="${x.on}">${ff030Ic(x.k)}<span class="ff-ct"><b>${esc(x.nome)}</b><span>${esc(x.sub)}</span></span></button>`).join("")}</div>`:""}
  </section></div>`}
function abrirFiltro(){uso("filtro_sheet");sheet("Organizar o Feed",ff030Corpo(),`<button type="button" class="btn ff-ok" data-ff030ok>Ver o Feed</button>`)}
/* "Só o que eu sigo" e a volta para o resto: sem "Só o que eu sigo" ligado por baixo de uma editoria escolhida */
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#layer .ff030 [data-ff030], #layer .ff030 [data-filtro], #layer [data-ff030ok]");if(!t)return;
  if(t.matches("[data-ff030ok]")){e.preventDefault();e.stopPropagation();closeLayer();return}
  if(t.matches("[data-ff030]")){e.preventDefault();e.stopPropagation();uso("filtro");PREF.feedModo="seguindo";FILTRO="tudo";try{ssSet("radar-filtro",FILTRO)}catch(_){}salvarPrefs();closeLayer();renderPosts();window.scrollTo(0,0);return}
  if(PREF.feedModo==="seguindo"){PREF.feedModo="voce";salvarPrefs()}},true);
/* a ordem fica marcada na folha, que continua aberta */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#layer .ff030 [data-fmodo]");if(!b)return;setTimeout(()=>{try{document.querySelectorAll("#layer .ff030 [data-fmodo]").forEach(x=>x.setAttribute("aria-checked",String(x===b)))}catch(_){}},0)});
function abrirNovidades(){const l=NOVID.map(pautaById).filter(Boolean);
  sheet("Desde a sua última visita",`${VISITA0?`<p class="hint" style="margin:0">Sua última visita foi ${esc(diaHora(VISITA0))}.</p>`:""}${l.length?"":`<p class="hint">Você já viu todas as novidades.</p>`}<ul class="ult">${l.map(p=>`<li><button type="button" data-goto="${esc(p.id)}"><span class="u-t"><b style="color:${secCor(secOf(p))}">${NOVAS.has(p.id)?"Nova":"Atualizada"}</b> · ${esc(secNome(secOf(p)))}</span><span class="u-x">${esc(p.neutro?.titulo||"")}</span>${lidaAtual(p)?`<span class="u-t">✓ lida</span>`:""}</button></li>`).join("")}</ul>`)}
function atualizarChatPosts(){if(!FEED)return;const ps=new Set(allMsgs().filter(m=>m.pid).map(m=>m.pid));ps.forEach(pid=>{if(document.getElementById("p-"+pid))updateSocial(pid)})}
let RESP=null;
var THREAD_DE=null;

function listaPath(u){return "lista/"+[S.uid,u].sort().join("_")}
async function alternarLista(pid,com){if(precisaConta())return;if(!com){const am=amigosL();if(am.length===1)com=am[0];else{abrirEscolhaLista(pid);return}}
  const on=!(S.listas[com]||{})[pid];const sn=snapById(pid);const val=on?{uid:S.uid,at:Date.now(),snap:sn?{id:pid,titulo:sn.titulo||"",secao:sn.secao||"",imagem:sn.imagem||null}:{id:pid}}:null;
  if(on&&!S.amigos.has(com)){toast("Só dá para pôr na lista de um amigo.");return}
  pend("lista:"+com,pid,val);montarListas();if(VIEW==="saved")renderSaved();
  toast(on?"Na lista com "+nomeDe(com):"Saiu da lista com "+nomeDe(com),on?"Desfazer":"",on?()=>alternarLista(pid,com):null);
  try{await gravarMapa(listaPath(com),"itens",pid,val)}catch(e){delete PEND["lista:"+com+"\u0001"+pid];montarListas();if(VIEW==="saved")renderSaved();toast(S.amigos.has(com)?"Não deu para mudar a lista agora.":"Só dá para mudar a lista de um amigo.")}}
function linkMateria(...a){
  /* 030 */ const linkMateria$0=function(pid){const o=/^https?:\/\/(localhost|127\.)/.test(location.origin)?location.origin:"https://prumonews.com.br";return `${o}/m/${encodeURIComponent(pid)}.html`};
  /* 163 */ const linkMateria$1=function(pid){const l=linkMateria$0.apply(this,arguments);try{const s=LK163[pid];
  if(typeof s==="string"&&/^[a-z0-9-]{8,90}$/.test(s))return l.replace(/\/m\/[^/]+\.html$/,"/m/"+s+".html")}catch(e){}return l};
  return linkMateria$1.apply(this,a)}
function compartilhar(...a){
  /* 092 */ const compartilhar$1=async function(pid){uso("compartilhar");evento("compartilhar",pid);const p=pautaById(pid),s=snapById(pid);
  const tit=envLimpa((p?(p.neutro||{}).titulo:s&&s.titulo)||"Prumo News");const url=linkMateria(pid);
  let sub="";try{if(p)sub=envLimpa((typeof p.subtitulo==="string"&&p.subtitulo)||capaFrase((p.neutro||{}).texto||"",170))}catch(e){}
  const texto=`*${tit}*${sub&&sub!==tit?"\n"+sub:""}\n\nLeia no Prumo News: ${url}`;
  abrirEnvioFora({titulo:"Mandar notícia",texto,url})};
  /* 168 */ const compartilhar$2=function(pid){CM168_ENV=pid;return compartilhar$1.apply(this,arguments)};
  return compartilhar$2.apply(this,a)}
function sequencia(dias){let n=0;let d=dataSP(FEED?.atualizado_em);if(!dias[d])d=somaDias(d,-1);while(dias[d]){n++;d=somaDias(d,-1)}return n}
function extraQuiz(u){const d=(S.quizDias||{})[u];if(!d)return "";const n=sequencia(d);let a=0,t=0;for(let i=0;i<7;i++){const x=d[somaDias(dataSP(),-i)];if(x){a+=+x.acertos||0;t+=+x.total||0}}return `${n>1?` · ${n} dias seguidos`:""}${t?` · ${a}/${t} na semana`:""}`}
/* 25. sugestões de busca */
function sugestoes(){if(!FEED)return [];return [...new Set([...Object.keys(FEED.explicadores||{}),...ordenadas(FEED.pautas||[]).map(p=>p.tag).filter(Boolean)])].slice(0,10)}
/* 26. fim do feed */
function fimExtras(){if(!FEED)return "";const enq=visiveis().filter(p=>p.enquete&&(p.enquete.opcoes||[]).length);const pend=S.uid?enq.filter(p=>meuVoto(p.id)==null).length:0;const qz=(FEED.quiz||[]).length&&!(S.quiz||{})[S.uid||"eu"];
  if(!pend&&!qz)return "";return `<div class="fimx">${qz?`<button type="button" class="btn" data-vgo="play">Jogar o quiz do dia</button>`:""}${pend?`<button type="button" class="btn ghost" data-vgo="play">Votar em ${pend} ${pend===1?"enquete":"enquetes"}</button>`:""}</div>`}
/* 28. áudio com barra */
const AUD={it:[],i:0,on:false,pause:false,tok:0};
function vozPT(){const A=PREF.audio||{};const vs=speechSynthesis.getVoices();return vs.find(v=>v.name===A.voz)||vs.find(v=>/pt[-_]BR/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))}
function falarItens(it){if(!("speechSynthesis" in window)){toast("Este navegador não lê texto em voz alta.");return}try{speechSynthesis.resume()}catch(e){}speechSynthesis.cancel();AUD.it=it;AUD.i=0;AUD.on=true;AUD.pause=false;falando=true;AUD.erros=0;$("#b-audio")?.setAttribute("aria-pressed","true");falarAtual()}
function falarAtual(){if(!AUD.on)return;const x=AUD.it[AUD.i];if(!x){pararAudio();return}const tok=++AUD.tok;const u=new SpeechSynthesisUtterance(x.txt);u.lang="pt-BR";const v=vozPT();if(v)u.voice=v;u.rate=(PREF.audio||{}).rate||1;
  u.onend=()=>{if(tok!==AUD.tok||!AUD.on)return;AUD.i++;falarAtual()};u.onerror=ev=>{if(tok!==AUD.tok||!AUD.on||ev&&(ev.error==="interrupted"||ev.error==="canceled"))return;AUD.erros=(AUD.erros||0)+1;if(AUD.erros>2){pararAudio();toast("O celular não conseguiu ler em voz alta agora.");return}AUD.i++;setTimeout(falarAtual,120)};speechSynthesis.speak(u);
  document.querySelectorAll(".post.lendo").forEach(e=>e.classList.remove("lendo"));if(x.pid){marcarLida(x.pid);document.getElementById("p-"+x.pid)?.classList.add("lendo")}barraAudio()}
function pararAudio(){AUD.on=false;AUD.tok++;try{speechSynthesis.resume();speechSynthesis.cancel()}catch(e){}falando=false;$("#b-audio")?.setAttribute("aria-pressed","false");document.querySelectorAll(".post.lendo").forEach(e=>e.classList.remove("lendo"));barraAudio()}
function audCtrl(k){if(k==="stop"){pararAudio();return}if(k==="next"){AUD.tok++;try{speechSynthesis.resume()}catch(e){}speechSynthesis.cancel();AUD.pause=false;AUD.i++;setTimeout(falarAtual,60);return}if(k==="pp"){if(AUD.pause){speechSynthesis.resume();AUD.pause=false}else{speechSynthesis.pause();AUD.pause=true}barraAudio()}}
function barraAudio(){let b=$("#abar");document.body.classList.toggle("aud-on",!!AUD.on);if(!AUD.on){b?.remove();return}if(!b){b=document.createElement("div");b.id="abar";b.className="abar";document.body.appendChild(b)}const x=AUD.it[AUD.i]||{};const n=AUD.it.filter(y=>y.pid).length,k=AUD.it.slice(0,AUD.i+1).filter(y=>y.pid).length;
  b.innerHTML=`<button type="button" class="ab-t" ${x.pid?`data-goto="${esc(x.pid)}"`:""}><span>Ouvindo${x.pid?` · ${k} de ${n}`:""}</span><b>${esc(x.tit||"Prumo News")}</b></button><button type="button" data-aud="pp" aria-label="${AUD.pause?"Continuar":"Pausar"}">${AUD.pause?'<svg viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>':'<svg viewBox="0 0 24 24"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>'}</button><button type="button" data-aud="next" aria-label="Próxima notícia"><svg viewBox="0 0 24 24"><path d="M6 5.5l9 6.5-9 6.5z"/><rect x="16" y="5.5" width="2.5" height="13" rx="1"/></svg></button><button type="button" data-aud="stop" aria-label="Parar"><svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/></svg></button>`}

/* ================= conta, convites e amigos ================= */
function mostraErro(sel,msg){const el=$(sel);if(!el)return;
  /* 20/11 (testador): no Entrar/Criar conta o aviso aparecia embaixo da senha, longe do campo que faltava; agora vai logo
     abaixo do campo, que fica marcado e recebe o cursor */
  try{const f=el.closest("#lform");if(f){f.querySelectorAll("[aria-invalid]").forEach(x=>{x.removeAttribute("aria-invalid");x.classList.remove("field-erro")});
    const m=String(msg||"").toLowerCase();const id=/c[óo]digo/.test(m)?"#lcod":/senha/.test(m)?"#lsenha":/e-mail|@/.test(m)?"#lemail":/nome/.test(m)?"#lnome":"";const inp=id&&f.querySelector(id);
    if(inp){inp.setAttribute("aria-invalid","true");inp.classList.add("field-erro");const lb=inp.closest("label")||inp;el.textContent=msg;el.hidden=false;el.classList.add("campo-erro-at");lb.after(el);
      try{inp.focus({preventScroll:true});inp.scrollIntoView({block:"center"})}catch(e){}return}}}catch(e){}
  el.textContent=msg;el.hidden=false}
function erroAuth(e){const m=String((e&&(e.message||e.code))||e||"").toLowerCase();
  if(/nome_unico|duplicate key|23505/.test(m))return "Já tem alguém com esse nome no Prumo. Use outro.";
  if(/nome_limpo/.test(m))return "Esse nome tem caracteres que não podem ser usados.";
  if(/invalid login|invalid_credentials|invalid credentials/.test(m))return "E-mail ou senha errados.";
  if(/already|registered|exists/.test(m))return "Este e-mail já tem conta. Use a aba Entrar.";
  if(/password/.test(m)&&/short|least|characters|weak|6/.test(m))return "A senha precisa ter pelo menos 6 caracteres.";
  if(/not confirmed/.test(m))return "Falta confirmar o e-mail: abra o link que mandamos na sua caixa de entrada (veja também o spam).";
  if(/convite/.test(m))return window.__codVazio?"Escreva o código do convite. Ele vem no link que você recebeu.":"Convite inválido ou já usado.";
  if(/nome/.test(m))return "Escreva um nome de até 40 letras.";
  if(/email/.test(m)&&/invalid|valid|format/.test(m))return "Confira o e-mail.";
  if(/rate|too many|limit/.test(m))return "Muitas tentativas. Espere um pouco e tente de novo.";
  if(/fetch|network|failed|offline/.test(m))return "Sem conexão agora. Tente de novo.";
  return "Não deu certo agora. Tente de novo."}
function abrirLogin(...a){
  /* 030 */ const abrirLogin$0=function(aba,cod){aba=aba==="criar"?"criar":"entrar";const cria=aba==="criar",em=$("#lemail")?.value||"";
  sheet(cria?"Criar conta no Prumo":"Entrar no Prumo",`<div class="segs" role="tablist"><button type="button" role="tab" data-laba="entrar" aria-selected="${!cria}">Entrar</button><button type="button" role="tab" data-laba="criar" aria-selected="${cria}">Criar conta</button></div>
    <form id="lform" class="lform" novalidate>${cria?`<p class="hint" style="margin:0">O Prumo é só para convidados: o código vem no link do convite. Sem convite? Peça a quem já usa o Prumo (Perfil › “Convidar alguém”). Dá para ler tudo sem conta.</p><label>Código do convite<input class="field" id="lcod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" value="${esc(cod||CONVITE_URL||"")}"></label><label>Seu nome<input class="field" id="lnome" maxlength="40" autocomplete="given-name" placeholder="Como seus amigos vão te ver"></label>`:""}
    <label>E-mail<input class="field" id="lemail" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(em)}"></label>
    <label>Senha<input class="field" id="lsenha" type="password" autocomplete="${cria?"new-password":"current-password"}"${cria?' placeholder="Mínimo de 6 caracteres"':""}></label>
    <p class="erro-t" id="lerro" role="alert" hidden></p>
    <button class="btn" type="submit">${cria?"Criar conta":"Entrar"}</button>
    ${cria?"":`<button type="button" class="link" data-esqueci>Esqueci a senha</button><p class="hint" id="lesq" style="margin:0" hidden>Fale com o Pedro: ele redefine a sua senha.</p>`}</form>`);
  $("#lform").addEventListener("submit",e=>{e.preventDefault();if(cria)criarConta();else entrarConta()})};
  /* 106 */ const abrirLogin$1=function(){const ja=$(".sheet .pc106");const tx=Date.now()-PC106.t<400&&PC106_TX[PC106.k]?PC106_TX[PC106.k]:ja?ja.textContent:"";
  const r=abrirLogin$0.apply(this,arguments);try{if(tx){const b=$("#layer .sheet .sh-b")||$("#layer2 .sheet .sh-b");if(b&&!b.querySelector(".pc106"))b.insertAdjacentHTML("afterbegin",`<p class="pc106">${esc(tx)}</p>`)}}catch(e){}return r};
  /* 160 */ const abrirLogin$2=function(aba,cod){const mot=co160Motivo(aba),postLink=PC106&&PC106.k==="post_link"&&Date.now()-PC106.t<400,pid=postLink?(typeof VP99_LINK!=="undefined"&&VP99_LINK):null;
  const r=abrirLogin$1.apply(this,arguments);
  try{const body=$("#layer .sheet .sh-b")||$("#layer2 .sheet .sh-b");if(body){
    if(mot&&!body.querySelector(".pc106"))body.insertAdjacentHTML("afterbegin",`<p class="pc106">${esc(mot)}</p>`);
    if(postLink&&pid&&!body.querySelector(".co160-pp")){const pc=body.querySelector(".pc106");(pc||body.firstElementChild).insertAdjacentHTML("afterend",`<div class="co160-pp" aria-live="polite"><span>Procurando o post…</span></div>`);co160PostPrevia(pid)}
    const cria=$("#lcod");
    if(cria){const c=co160LimpaCod(cria.value);
      if(c&&!body.querySelector(".co160-bv,.pc106"))body.insertAdjacentHTML("afterbegin",`<div class="co160-bv"><b>Você recebeu um convite para o Prumo</b><p>As notícias do dia de Política e Economia em resumos curtos e neutros, sempre atualizados, e um lugar para comentar e conversar com os amigos.</p></div>`);
      if(c&&body.querySelector(".co160-bv")){const h=$("#lform > p.hint");if(h)h.hidden=true}
      cria.closest("label").insertAdjacentHTML("afterend",`<p class="co160-cvst" id="co160cvst" role="status" hidden></p>`);
      cria.addEventListener("change",co160ConfereCampo);cria.addEventListener("blur",co160ConfereCampo);if(c)co160ConfereCampo()}}}catch(e){}
  return r};
  return abrirLogin$2.apply(this,a)}
function entrarConta(...a){
  /* 030 */ const entrarConta$0=async function(){const em=$("#lemail").value.trim(),pw=$("#lsenha").value,b=$("#lform [type=submit]");
  if(!em||!pw)return mostraErro("#lerro","Preencha o e-mail e a senha.");if(!/^\S+@\S+\.\S+$/.test(em))return mostraErro("#lerro","Confira o e-mail: falta algo depois do @.");
  const sb=sbCliente();if(!sb)return mostraErro("#lerro","O login não está disponível neste endereço.");
  b.disabled=true;try{const r=await sb.auth.signInWithPassword({email:em,password:pw});if(r.error)throw r.error;closeLayer();await trocarSessao(r.data.user||r.data.session?.user);if(S.membro)toast("Olá, "+nomeDe(S.uid)+".")}catch(e){b.disabled=false;mostraErro("#lerro",erroAuth(e))}};
  /* 165 */ const entrarConta$1=function(){try{const em=($("#lemail")||{}).value||"",pw=($("#lsenha")||{}).value||"";if(em.trim()&&pw){const m=pf165EmErro(em);if(m)return mostraErro("#lerro",m)}}catch(e){}return entrarConta$0.apply(this,arguments)};
  return entrarConta$1.apply(this,a)}
function criarConta(...a){
  /* 030 */ const criarConta$0=async function(){const cod=$("#lcod").value.trim().toUpperCase(),nome=$("#lnome").value.trim(),em=$("#lemail").value.trim(),pw=$("#lsenha").value,b=$("#lform [type=submit]");
  window.__codVazio=!cod;if(!nome)return mostraErro("#lerro","Escreva seu nome.");if(!em||!/^\S+@\S+\.\S+$/.test(em))return mostraErro("#lerro","Confira o e-mail.");if(pw.length<6)return mostraErro("#lerro","A senha precisa ter pelo menos 6 caracteres.");
  const sb=sbCliente();if(!sb)return mostraErro("#lerro","O login não está disponível neste endereço.");
  b.disabled=true;CRIANDO=true;
  try{const r=await sb.auth.signUp({email:em,password:pw});if(r.error)throw r.error;let user=r.data.user;
    if(!r.data.session){const r2=await sb.auth.signInWithPassword({email:em,password:pw});if(r2.error){CRIANDO=false;b.disabled=false;try{localStorage.setItem("prumo-convite",JSON.stringify({c:cod,n:nome}))}catch(_){}return mostraErro("#lerro","Conta criada. Mandamos um link para "+em+": abra o e-mail, confirme e depois entre aqui. O convite fica guardado.")}user=r2.data.user}
    await trocarSessao(user);
    try{await usarConvite(cod,nome,user)}catch(e){CRIANDO=false;abrirFaltaConvite({codigo:cod,nome,erro:erroAuth(e)});return}
    CRIANDO=false;closeLayer();boasVindas(nome)}
  catch(e){CRIANDO=false;b.disabled=false;mostraErro("#lerro",erroAuth(e))}};
  /* 160 */ const criarConta$1=async function(){const i=$("#lcod");const cod=i?co160LimpaCod(i.value):"";
  if(cod&&$("#lnome")&&$("#lnome").value.trim()){const b=$("#lform [type=submit]");if(b)b.disabled=true;let o;try{o=await co160Convite(cod)}finally{if(b)b.disabled=false}
    if(o&&!o.sem&&!o.vazio&&!o.valido){const st=$("#co160cvst");if(st){st.hidden=false;st.className="co160-cvst no";st.innerHTML=co160CvTexto(o)}mostraErro("#lerro","A conta não foi criada: o convite não vale. "+(o.motivo==="usado"||o.motivo==="expirado"?"Peça outro a quem te convidou.":"Confira o código."));try{i.focus()}catch(e){}return}}
  return criarConta$0.apply(this,arguments)};
  /* 165 */ const criarConta$2=function(){try{const v=s=>String(($(s)||{}).value||""),cod=v("#lcod").trim(),nome=v("#lnome").trim(),em=v("#lemail"),pw=v("#lsenha");
  if(!cod&&(!nome||pf165EmErro(em)||pw.length<6))return mostraErro("#lerro","Falta o código do convite. Não tem? Peça o link a um amigo que já usa o Prumo.");
  if(nome){const m=pf165EmErro(em);if(m)return mostraErro("#lerro",m)}}catch(e){}return criarConta$1.apply(this,arguments)};
  return criarConta$2.apply(this,a)}
function boasVindas(...a){
  /* 030 */ const boasVindas$0=function(nome){setTimeout(()=>{sheet("Bem-vindo ao Prumo, "+nome,`<div class="bv">
  <div><b>📰 As notícias do dia, num lugar só</b><p>Várias vezes ao dia o Prumo lê vários veículos, junta o que fala do mesmo fato e escreve um resumo próprio, com os ângulos de cada lado.</p></div>
  <div><b>👥 Seus amigos</b><p>Quem te convidou já é seu amigo. Amigos veem o que você curte, vota e comenta. Mensagens ficam só entre vocês dois. Para achar mais gente, vá ao Perfil › Adicionar amigos.</p></div>
  <div><b>📲 Use como app</b><p>No celular, adicione o Prumo à tela de início. O passo a passo está no fim do Perfil.</p></div></div>`,`<button type="button" class="btn" data-close>Começar a ler</button>`)},280)};
  /* 090 */ const boasVindas$1=function(nome){let teste=false;try{teste=navigator.webdriver&&localStorage.getItem("prumo-teste-tour")!=="1"}catch(e){}if(teste)return boasVindas$0.apply(this,arguments);setTimeout(()=>abrirTour(String(nome||"").split(" ")[0]),280)};
  return boasVindas$1.apply(this,a)}
async function usarConvite(cod,nome,user){const sb=sbCliente();const u=user||S.user;const r=await sb.rpc("entrar",{p_codigo:cod||null,p_nome:nome});if(r.error)throw r.error;try{localStorage.removeItem("prumo-convite")}catch(_){}await trocarSessao(u,true);return r.data}
function abrirFaltaConvite(...a){
  /* 030 */ const abrirFaltaConvite$0=function(o){o=o||{};if(!S.uid)return abrirLogin();
  sheet("Falta só o convite",`<p class="hint" style="margin:0;font-size:14.5px">Você entrou como <b>${esc(S.email)}</b>, mas ainda não faz parte do Prumo. Use o código do convite que você recebeu.</p>
    <form id="fform" class="lform" novalidate><label>Código do convite<input class="field" id="fcod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" value="${esc(o.codigo||CONVITE_URL||"")}"></label><label>Seu nome<input class="field" id="fnome" maxlength="40" autocomplete="given-name" value="${esc(o.nome||"")}"></label>
    <p class="erro-t" id="ferro" role="alert"${o.erro?"":" hidden"}>${esc(o.erro||"")}</p><button class="btn" type="submit">Entrar no Prumo</button><button type="button" class="link" data-sair>Sair desta conta</button></form>`);
  $("#fform").addEventListener("submit",async e=>{e.preventDefault();const cod=$("#fcod").value.trim().toUpperCase(),nome=$("#fnome").value.trim(),b=e.target.querySelector("[type=submit]");window.__codVazio=!cod;if(!nome)return mostraErro("#ferro","Escreva seu nome.");
    b.disabled=true;try{await usarConvite(cod,nome);closeLayer();boasVindas(nome)}catch(err){b.disabled=false;mostraErro("#ferro",erroAuth(err))}})};
  /* 091 */ const abrirFaltaConvite$1=function(){if(S.uid&&!INIT_FIM){toast("Conectando à sua conta… tente de novo em alguns segundos.");return}return abrirFaltaConvite$0.apply(this,arguments)};
  return abrirFaltaConvite$1.apply(this,a)}
function sair(...a){
  /* 030 */ const sair$0=async function(){closeLayer();const sb=sbCliente();await trocarSessao(null);try{await sb?.auth.signOut({scope:"local"})}catch(e){}limparLocalConta();toast("Você saiu.")};
  /* 104 */ const sair$1=async function(){const r=await sair$0.apply(this,arguments);try{if(VIEW==="me")window.scrollTo(0,0)}catch(e){}return r};
  /* 126 */ const sair$2=async function(){try{await nt124Prazo(qb126TiraAparelho(),4000)}catch(e){}try{qb126BadgeCfg(0,true)}catch(e){}return sair$1.apply(this,arguments)};
  return sair$2.apply(this,a)}
/* o que é pessoal e fica no aparelho: some ao sair e quando outra conta entra neste aparelho.
   Fica: radar-feed (edição pública em cache) e a sessão do Supabase (o signOut cuida). */
const CHAVES_CONTA=["radar-prefs","radar-vistos","radar-lidas2","radar-hist","radar-uso","prumo-abag","prumo-cutuc","prumo-dono","prumo-us-curti","prumo-lembretes","prumo-pub-vistos","prumo-quiz-local"];
function limparLocalConta(...a){
  /* 030 */ const limparLocalConta$0=function(){CHAVES_CONTA.forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});["radar-filtro","prumo-aviso"].forEach(k=>{try{sessionStorage.removeItem(k)}catch(e){}});
  Object.keys(PREF).forEach(k=>delete PREF[k]);Object.assign(PREF,{ordem:[],ocultas:[],ajuste:{sec:{},tag:{}},fonte:1,conhecidas:{}});normPrefs();
  SEEN.clear();LIDAS.clear();HIST={};USO={};ABA_G="minhas";FILTRO="tudo";VISITA0=null;NOVAS=new Set();ATUALIZADAS=new Set();NOVID=[];QUIZ_LOCAL=null;RESP=null;THREAD=null;
  aplicarFonte();if(FEED){calcularNovidades();renderFeed();renderChgBox()}rerenderAll()};
  /* 091 */ const limparLocalConta$1=function(){const r=limparLocalConta$0.apply(this,arguments);try{if(typeof US_CURTI!=="undefined")US_CURTI.clear()}catch(e){}return r};
  return limparLocalConta$1.apply(this,a)}
function listaPessoasSheet(tit,intro,ids,linha,vazio,servidor){
  const draw=q=>{const n=norm(q||"").trim(),todos=ids(),l=todos.filter(u=>!n||norm(nomeDe(u)).includes(n));return l.length?`<ul class="amgl">${l.map(linha).join("")}</ul>`:`<div class="empty" style="padding:14px 0"><b>${n?"Ninguém com esse nome":vazio}</b></div>`};
  sheet(tit,`${intro||""}${servidor?`<form id="pform" class="pbusca"><input class="field" id="pq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Nome da pessoa" aria-label="Nome da pessoa"><button type="submit" class="btn ghost" id="pbusca">Procurar</button></form>`:ids().length>5?`<input class="field" id="pq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Buscar pelo nome" aria-label="Buscar pelo nome">`:""}<div id="pbox">${draw("")}</div>`);
  $("#pform")?.addEventListener("submit",e=>{e.preventDefault();procurarNome($("#pq").value)});
  const i=$("#pq");if(i)i.addEventListener("input",()=>{const b=$("#pbox");if(b)b.innerHTML=draw(i.value)});
  return ()=>{const b=$("#pbox");if(!b)return false;b.innerHTML=draw($("#pq")?.value||"");return true}}
const linhaAmigo=x=>`<li><button type="button" class="amg-r" data-conversa="${esc(x)}">${avatar(x)}<span class="amg-n"><b>${esc(nomeDe(x))}</b><span>Conversar</span></span><i aria-hidden="true">›</i></button></li>`;
function abrirTodosAmigos(){listaPessoasSheet(`Seus amigos (${amigosL().length})`,"",amigosL,linhaAmigo,"Nenhum amigo ainda")}
async function cancelarPedido(u){if(precisaConta())return;S.pedidosOut=S.pedidosOut.filter(x=>x!==u);rerenderAll();S._reAmg&&S._reAmg();
  try{await S.db.rpc("desfazer_amizade",{p_uid:u});toast("Pedido cancelado.")}catch(e){toast("Não deu para cancelar agora.");S.db&&S.db.recarregar()}}
function abrirAddAmigos(...a){
  /* 030 */ const abrirAddAmigos$0=function(){if(precisaConta())return;
  const vivo=u=>{const m=S.membros[u];return !m||!(m.excluido||m.suspenso)};
  const ids=()=>[...new Set([...Object.keys(S.membros),...Object.keys(S.achados||{})])].filter(u=>u!==S.uid&&!S.amigos.has(u)&&vivo(u)&&!(S.bloq||[]).includes(u)).sort((a,b)=>(S.pedidosIn.includes(b)-S.pedidosIn.includes(a))||(S.pedidosOut.includes(b)-S.pedidosOut.includes(a))||((S.comuns[b]||0)-(S.comuns[a]||0))||nomeDe(a).localeCompare(nomeDe(b),"pt-BR"));
  const linha=u=>{const env=S.pedidosOut.includes(u),rec=S.pedidosIn.includes(u),cp=S.membros[u]?.convidado_por,nc=S.comuns[u]||0;
    return `<li>${avatar(u)}<span class="amg-n"><b>${esc(nomeDe(u))}</b>${rec?`<span>quer ser seu amigo</span>`:cp===S.uid?`<span>você convidou</span>`:nc?`<span>${nc} ${nc===1?"amigo":"amigos"} em comum</span>`:""}</span>${rec?`<button type="button" class="btn amg-b" data-aceitar="${esc(u)}">Aceitar</button>`:env?`<button type="button" class="btn ghost amg-b" data-cancelar="${esc(u)}">Cancelar pedido</button>`:`<button type="button" class="btn amg-b" data-pedir="${esc(u)}">Pedir amizade</button>`}</li>`};
  const re=listaPessoasSheet("Adicionar amigos",`<p class="hint" style="margin:0">Aqui aparecem amigos dos seus amigos. Para achar outra pessoa do Prumo, digite o nome completo dela e toque em “Procurar”. Para trazer alguém novo, use “Convidar alguém”.</p>`,ids,linha,"Nenhuma sugestão por enquanto",true);
  S._reAmg=()=>{if(!re())S._reAmg=null};
  S.db.rpc("amigos_em_comum").then(r=>{S.comuns={};(r||[]).forEach(x=>S.comuns[x.uid]=x.comuns);S._reAmg&&S._reAmg()}).catch(()=>{})};
  /* 154 */ const abrirAddAmigos$1=function(){const r=abrirAddAmigos$0.apply(this,arguments);try{const re=S._reAmg;if(typeof re==="function")S._reAmg=function(){const x=re.apply(this,arguments);try{bu154AmgVazio()}catch(e){}return x}}catch(e){}return r};
  /* 165 */ const abrirAddAmigos$2=function(){const r=abrirAddAmigos$1.apply(this,arguments);try{const re=S._reAmg;if(typeof re==="function")S._reAmg=function(){const x=re.apply(this,arguments);try{pf165Amg()}catch(e){}return x}}catch(e){}return r};
  /* 181 */ const abrirAddAmigos$3=function(){if(sg181On())return cs123Descobre();return abrirAddAmigos$2.apply(this,arguments)};
  return abrirAddAmigos$3.apply(this,a)}
function procurarNome(...a){
  /* 030 */ const procurarNome$0=async function(n){n=String(n||"").trim();if(n.length<2||!S.db)return;const b=$("#pbusca");if(b){b.disabled=true;b.textContent="Procurando…"}
  try{const r=await S.db.rpc("buscar_membro",{p_nome:n});const x=(r||[])[0];
    if(x&&x.uid!==S.uid){S.achados[x.uid]=x.nome;S._reAmg&&S._reAmg()}else{const bx=$("#pbox");if(bx)bx.insertAdjacentHTML("afterbegin",`<p class="hint" style="margin:6px 0">Ninguém no Prumo com o nome exato “${esc(n)}”.</p>`)}}
  catch(e){toast("Não deu para procurar agora.")}
  const b2=$("#pbusca");if(b2){b2.disabled=false;b2.textContent="Procurar"}};
  /* 123 */ const procurarNome$1=async function(){const meus=Object.keys(CS123.pess).filter(u=>S.achados&&Object.prototype.hasOwnProperty.call(S.achados,u)&&!Object.prototype.propertyIsEnumerable.call(S.achados,u));
  meus.forEach(u=>{try{delete S.achados[u]}catch(e){}});try{return await procurarNome$0.apply(this,arguments)}finally{cs123Nomes()}};
  /* 154 */ const procurarNome$2=async function(n){const r=await procurarNome$1.apply(this,arguments);try{const bx=$("#pbox");if(!bx||!bu154AmgSheet())return r;
    const h=[...bx.querySelectorAll("p.hint")].find(p=>/nome exato/.test(p.textContent)&&!p.classList.contains("bu154-amgh"));if(!h)return r;
    const q=String(n||"").trim(),tem=bx.querySelectorAll("ul.amgl li").length;h.classList.add("bu154-amgh");
    if(tem)h.textContent=`As sugestões com “${q}” estão abaixo. Fora delas, ninguém no Prumo com o nome exato “${q}”: para achar outra pessoa, digite o nome completo dela.`;
    else{bx.querySelector(".empty")?.remove();h.innerHTML=`Ninguém no Prumo com o nome exato “${esc(q)}”. Confira o nome completo (nome e sobrenome), como a pessoa se cadastrou, ou convide-a. <button type="button" class="btn ghost bu154-conv" data-convidar>Convidar alguém</button>`}}catch(e){}return r};
  /* 165 */ const procurarNome$3=async function(){const r=await procurarNome$2.apply(this,arguments);try{pf165Amg()}catch(e){}return r};
  return procurarNome$3.apply(this,a)}
async function pedirAmizade(u,btn){if(precisaConta())return;if(btn){btn.disabled=true;btn.textContent="Enviando…";btn.classList.add("ghost")}
  try{const r=await S.db.rpc("pedir_amizade",{p_uid:u});if(r==="aceita"){S.amigos.add(u);toast("Agora você e "+nomeDe(u)+" são amigos.")}else{if(!S.pedidosOut.includes(u))S.pedidosOut.push(u);toast("Pedido enviado para "+nomeDe(u)+".")}rerenderAll()}
  catch(e){if(btn){btn.disabled=false;btn.textContent="Pedir amizade";btn.classList.remove("ghost")}const m=String(e&&(e.message+" "+e.code));toast(/demais|54000/.test(m)?"Você já tem muitos pedidos esperando resposta.":/invalido|22023/.test(m)?"Não dá para pedir amizade a essa pessoa.":"Não deu para pedir agora.")}}
async function responderAmizade(u,aceitar){if(precisaConta())return;S.pedidosIn=S.pedidosIn.filter(x=>x!==u);if(aceitar)S.amigos.add(u);rerenderAll();
  try{await S.db.rpc("responder_amizade",{p_uid:u,p_aceitar:!!aceitar});toast(aceitar?"Agora você e "+nomeDe(u)+" são amigos.":"Pedido recusado.")}catch(e){if(aceitar)S.amigos.delete(u);rerenderAll();toast(/nao existe|P0002/i.test(String(e&&(e.message||e.code)||""))?nomeDe(u)+" cancelou o pedido.":"Não deu para responder agora.");S.db&&S.db.recarregar()}}
function denunciaDestino(){return S.membros[S.uid]?.papel==="admin"?"fica na sua lista de denúncias, na Administração":"vai para o Pedro, que analisa"}
function abrirDenuncia(tipo,alvo,ref,pid){if(precisaConta())return;
  sheet("Denunciar",`<p style="margin:0;font-size:15px;line-height:1.5">${tipo==="comentario"?"O comentário":"A conta de "+esc(nomeDe(alvo))} ${denunciaDestino()}. ${esc(nomeDe(alvo))} não fica sabendo quem denunciou.</p><textarea id="dmot" class="field" rows="3" maxlength="500" placeholder="O que aconteceu? (opcional)"></textarea><p class="erro-t" id="derro" role="alert" hidden></p><button type="button" class="btn" id="dok">Enviar denúncia</button>${S.amigos.has(alvo)||tipo==="pessoa"?`<label class="chk"><input type="checkbox" id="dblq"> Também bloquear ${esc(nomeDe(alvo))}</label>`:""}`);
  $("#dok").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;
    try{await S.db.rpc("denunciar",{p_tipo:tipo,p_alvo:alvo,p_ref:ref||null,p_pid:pid||null,p_motivo:$("#dmot").value.trim()||null});const blq=$("#dblq")?.checked;closeLayer();toast("Denúncia enviada. Obrigado.");if(blq)bloquear(alvo,true)}
    catch(err){b.disabled=false;mostraErro("#derro",/demais|54000/.test(String(err&&(err.message+" "+err.code)))?"Você já mandou muitas denúncias hoje.":"Não deu para enviar agora.")}})}
function confirmarBloqueio(u){sheet("Bloquear "+nomeDe(u)+"?",`<p style="margin:0;font-size:15px;line-height:1.5">A amizade é desfeita, ${esc(nomeDe(u))} deixa de te achar no Prumo e não pode mais pedir amizade nem mandar mensagem. Dá para desbloquear depois no Perfil.</p><button type="button" class="btn perigo" data-bloquearok="${esc(u)}">Bloquear</button><button type="button" class="btn ghost" data-close>Cancelar</button>`)}
async function bloquear(u,sem){if(!sem)closeLayer();try{await S.db.rpc("bloquear",{p_uid:u});S.amigos.delete(u);if(!S.bloq.includes(u))S.bloq.push(u);if(THREAD===u){THREAD=null;if(TST>0){TST--;voltarH(1)}}rerenderAll();toast(nomeDe(u)+" foi bloqueado.")}catch(e){toast("Não deu para bloquear agora.")}}
