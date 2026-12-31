/* Dez Pistas no site do Prumo: liga o jogo ao Supabase do Prumo (tabela dp_docs + Realtime), sem login.
   Oferece ao jogo a mesma interface que ele usava dentro do Claude (window.claude.use("db"|"user"|"room"|"downloads")). */
window.DP_SITE=true;
(function(){
  const URL_SB="https://kkzcljusiotoklldaupg.supabase.co", KEY="sb_publishable_s1mSA4gcb2qs6kVRZYQZ-g_BsvwvdIA";
  const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  let uid=ls.get("dp_uid");if(!uid||!/^u_[\w-]{10,40}$/.test(uid)){uid="u_"+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>"abcdefghijklmnopqrstuvwxyz0123456789"[b%36]).join("");ls.set("dp_uid",uid)}
  let sb=null;
  function client(){if(sb)return sb;if(!window.supabase||!window.supabase.createClient)return null;
    sb=window.supabase.createClient(URL_SB,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"dp-auth"},realtime:{params:{eventsPerSecond:20}}});return sb}
  const collOf=p=>p.replace(/\/[^/]+$/,"");
  const rid=()=>Date.now().toString(36)+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join("");
  const err=(e)=>{const x=new Error((e&&e.message)||"erro");x.code=(e&&/permission|row-level|policy/i.test(e.message||""))?"invalid_argument":"upstream_error";return x};
  let chanN=0;
  /* celular volta do bloqueio / rede cai: recarrega o que está aberto e confere de tempos em tempos */
  const live=new Set(),rooms={},closing={};
  const kick=()=>{try{const rt=sb&&sb.realtime;if(rt&&rt.isConnected&&!rt.isConnected())rt.connect()}catch(e){}live.forEach(x=>{x.last=Date.now();x.load()})};
  /* conexão nova do zero: o iPhone mata a antiga em silêncio quando a tela bloqueia */
  let lastFresh=0;
  const fresh=()=>{if(Date.now()-lastFresh<4000||!sb)return;lastFresh=Date.now();const old=sb;sb=null;if(!client()){sb=old;return}
    live.forEach(x=>{try{x.reopen()}catch(e){}});for(const k in rooms){try{rooms[k]._reopen()}catch(e){}}
    setTimeout(()=>{try{old.removeAllChannels()}catch(e){}try{old.realtime.disconnect()}catch(e){}},50);kick()};
  let hidAt=0,beat=Date.now();
  document.addEventListener("visibilitychange",()=>{if(document.hidden){hidAt=Date.now();return}if(hidAt&&Date.now()-hidAt>8000)fresh();else kick();hidAt=0});
  addEventListener("online",()=>fresh());addEventListener("pageshow",e=>{if(e.persisted)fresh()});
  setInterval(()=>{const t=Date.now();if(t-beat>12000&&!document.hidden)fresh();beat=t},2000);
  setInterval(()=>{if(document.hidden)return;const t=Date.now();live.forEach(x=>{if(t-x.last>x.every){x.last=t;x.load()}})},2000);
  function docRef(path){
    return {
      id:path.split("/").pop(),
      async get(){const {data,error}=await client().from("dp_docs").select("data").eq("path",path).maybeSingle();if(error)throw err(error);return snap(path,data?data.data:null)},
      async set(d){const {error}=await client().from("dp_docs").upsert({path,coll:collOf(path),data:d,updated_at:new Date().toISOString()});if(error)throw err(error)},
      async update(p){const {error}=await client().rpc("dp_update",{p_path:path,p_patch:p});if(error)throw err(error)},
      async delete(){const {error}=await client().from("dp_docs").delete().eq("path",path);if(error)throw err(error)},
      onSnapshot(fn,onErr){let alive=true,ver=0,lastJ=null,fails=0;
        const deliver=s=>{const j=JSON.stringify(s.data()===undefined?null:s.data());if(j===lastJ)return;lastJ=j;fn(s)};
        const load=async()=>{const v=++ver;try{const s=await this.get();fails=0;if(alive&&v===ver)deliver(s)}catch(e){if(alive&&onErr&&++fails>=3)onErr(e)}};
        const reg={load,last:Date.now(),every:7000};live.add(reg);
        let ch;const open=()=>{ch=client().channel("dpdoc-"+(++chanN)+"-"+rid()).on("postgres_changes",{event:"*",schema:"public",table:"dp_docs",filter:"path=eq."+path},pl=>{
          if(!alive)return;reg.last=Date.now();if(pl.eventType==="DELETE"){ver++;deliver(snap(path,null));return}
          const d=pl.new&&pl.new.data;if(d&&typeof d==="object"){ver++;deliver(snap(path,d))}else load()})
          .subscribe(st=>{if(st==="SUBSCRIBED")load();else if((st==="CHANNEL_ERROR"||st==="TIMED_OUT")&&alive)load()})};open();reg.reopen=open;
        load();
        return ()=>{alive=false;live.delete(reg);try{client().removeChannel(ch)}catch(e){}}}
    }}
  function snap(path,data){return {id:path.split("/").pop(),exists:data!=null,data:()=>data==null?undefined:JSON.parse(JSON.stringify(data))}}
  function query(coll,ord,lim){
    const run=async()=>{let q=client().from("dp_docs").select("path,data").eq("coll",coll);
      if(ord)q=q.order("data->"+ord.f,{ascending:ord.dir!=="desc"});q=q.limit(lim||1000);
      const {data,error}=await q;if(error)throw err(error);return {docs:(data||[]).map(r=>snap(r.path,r.data)),size:(data||[]).length}};
    return {
      orderBy(f,dir){return query(coll,{f,dir},lim)},
      limit(n){return query(coll,ord,n)},
      get:run,
      onSnapshot(fn,onErr){let alive=true,t=null,lastJ=null;const load=async()=>{try{const r=await run();const j=JSON.stringify(r.docs.map(d=>[d.id,d.data()]));if(alive&&j!==lastJ){lastJ=j;fn(r)}}catch(e){if(alive&&onErr)onErr(e)}};
        const reg={load,last:Date.now(),every:12000};live.add(reg);
        let ch;const open=()=>{ch=client().channel("dpcol-"+(++chanN)+"-"+rid()).on("postgres_changes",{event:"*",schema:"public",table:"dp_docs",filter:"coll=eq."+coll},()=>{reg.last=Date.now();clearTimeout(t);t=setTimeout(load,120)})
          .subscribe(st=>{if(st==="SUBSCRIBED")load()})};open();reg.reopen=open;
        load();return ()=>{alive=false;live.delete(reg);try{client().removeChannel(ch)}catch(e){}}},
      async add(d){const path=coll+"/"+rid();const {error}=await client().from("dp_docs").insert({path,coll,data:d});if(error)throw err(error);return docRef(path)},
      doc(id){return docRef(coll+"/"+id)}
    }}
  const db={doc:docRef,collection:c=>query(c,null,null)};
  const user={id:async()=>uid,can:async()=>true,isOwner:()=>false,canEdit:()=>true,me:async()=>({id:uid}),profiles:async()=>({})};
  /* uma conexão por sala: entrar de novo reaproveita; sair e voltar espera a anterior fechar */
  async function joinRoom(name){
    if(closing[name])await closing[name];
    if(rooms[name])return rooms[name];
    const L={},peersCb=[];let peers=[],mine={},ch=null,own=null,ready,okAt=Date.now(),gone=false,opening=0;
    const list=()=>{const st=ch.presenceState();const out=[];for(const k in st){const m=(st[k]||[]).slice(-1)[0]||{};out.push({by:k,presence:m.p||{},isMe:k===uid,kind:"viewer"})}return out};
    const open=()=>{opening=Date.now();const c=client();own=c;const me=c.channel("dproom-"+name,{config:{broadcast:{self:false,ack:true},presence:{key:uid}}});ch=me;
      me.on("broadcast",{event:"m"},({payload})=>{if(ch!==me||!payload||!payload.t)return;(L[payload.t]||[]).forEach(f=>{try{f({topic:payload.t,data:payload.d,by:payload.by,isMe:payload.by===uid})}catch(e){}})});
      me.on("presence",{event:"sync"},()=>{if(ch!==me)return;peers=list();peersCb.forEach(f=>{try{f({peers})}catch(e){}})});
      ready=new Promise(res=>me.subscribe(st=>{if(ch===me&&st==="SUBSCRIBED"){me.track({p:mine}).catch(()=>{});res(true)}}))};
    const reopen=async()=>{if(gone)return;const o=ch,oc=own;opening=Date.now();if(o&&oc===sb){ch=null;try{await Promise.race([oc.removeChannel(o),new Promise(r=>setTimeout(r,1500))])}catch(e){}}if(!gone)open()};
    open();
    /* vigia: se eu mesmo não apareço na lista de presentes, refaço a conexão */
    let retr=0;const watch=setInterval(()=>{if(gone||document.hidden)return;let ok=false;try{ok=!!(ch&&ch.state==="joined"&&ch.presenceState()[uid])}catch(e){}
      if(ok){okAt=Date.now();retr=0;return}
      if(ch&&ch.state==="joined"&&retr<1&&Date.now()-opening>3000){retr++;ch.track({p:mine}).catch(()=>{});return}
      if(Date.now()-okAt>6000&&Date.now()-opening>8000){retr=0;reopen()}},2500);
    const send=async pl=>{await Promise.race([ready,new Promise((_,r)=>setTimeout(()=>r(err({message:"sem conexão"})),6000))]);const r=await ch.send({type:"broadcast",event:"m",payload:pl});if(r!=="ok")throw err({message:"falha ao enviar"});return true};
    return rooms[name]={
      emit:(t,d)=>send({t,d,by:uid}),
      on:(t,f)=>{L[t]=[f];return ()=>{L[t]=(L[t]||[]).filter(x=>x!==f)}},
      presence:p=>{mine=Object.assign({},mine,p||{});for(const k in mine)if(mine[k]==null)delete mine[k];ready.then(()=>ch&&ch.track({p:mine})).catch(()=>{})},
      onPeers:f=>{peersCb.push(f);try{f({peers})}catch(e){}return ()=>{}},
      peers:()=>peers,_reopen:reopen,_kill:()=>{const o=ch;try{own.removeChannel(o)}catch(e){}},
      leave:()=>{gone=true;clearInterval(watch);if(rooms[name])delete rooms[name];peersCb.length=0;for(const k in L)delete L[k];const o=ch,oc=own;closing[name]=Promise.race([Promise.resolve().then(()=>oc.removeChannel(o)).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(()=>{delete closing[name]})}
    }}
  const room={join:async n=>joinRoom(String(n).replace(/[^\w-]/g,"").slice(0,60))};
  const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement("a");a.href=u;a.download=filename||"arquivo";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return {status:"saved"}}};
  window.claude={use:async name=>{
    if(name==="downloads")return downloads;
    if(!client())return null;
    if(name==="db")return db;if(name==="user")return user;if(name==="room")return room;
    return null}};
})();
