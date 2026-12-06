/* BenchMoo · extras de competição (desktop + mobile) v3
   Salas online por código (duelo/torneio) sincronizadas pelo npoint, ranking oficial,
   níveis, conquistas, desafio diário e sequência. Carregue DEPOIS do script principal.
   Detecta mobile automaticamente e adapta CSS/comportamento. */
(function(){
"use strict";

/* >>> CONFIGURE AQUI <<<
   1) entre em npoint.io e crie um bin novo (NÃO use o do ranking)
   2) cole nele:  {"salas":{}}   e salve
   3) copie o ID do endereço (npoint.io/docs/SEU_ID) e cole abaixo */
const SALAS_ID="c358cb12743acfaec440";

const SALAS="https://api.npoint.io/"+SALAS_ID,SALAS_OK=!/COLE_AQUI/.test(SALAS_ID);
const NPOINT="https://api.npoint.io/28efdb27cdf0bb21651c",KEY="benchmoo_perfil",SITE="https://pixelcatBR.github.io/MooScore";
const TIT=["Bezerro","Novilha","Vaca Leiteira","Vaca Campeã","Touro","Touro Mecânico","Lenda do Pasto"];
const IC={desktop:"🖥️",web:"🌐",mobile:"📱"};

/* ---- detecção de dispositivo (roda antes de tudo) ---- */
const IS_MOBILE=(()=>{
  try{if(navigator.userAgentData&&typeof navigator.userAgentData.mobile==="boolean")return navigator.userAgentData.mobile}catch{}
  if(window.matchMedia){
    if(matchMedia("(pointer: coarse)").matches&&matchMedia("(max-width: 820px)").matches)return true;
    if(matchMedia("(hover: none)").matches&&matchMedia("(max-width: 640px)").matches)return true;
  }
  return /Mobi|Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent||"");
})();
const PLATFORM=IS_MOBILE?"mobile":"desktop";
document.documentElement.dataset.mooDevice=PLATFORM;

const q=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n>=1e6?(n/1e6).toFixed(2)+"M":n>=1e3?(n/1e3).toFixed(1)+"k":Math.round(n)+"";
const kn=s=>String(s.name||"Anônimo").trim().toLowerCase();
const threads=()=>navigator.hardwareConcurrency||1;

/* ---- datas (fuso de Brasília, igual ao ranking) ---- */
const BRT=()=>new Date(Date.now()-108e5);
const hoje=()=>BRT().toISOString().slice(0,10);
const ontem=()=>new Date(BRT().getTime()-864e5).toISOString().slice(0,10);
function semana(){const d=BRT();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-d.getUTCDay());return d.toISOString().slice(0,10)}
const dm=d=>String(d.getUTCDate()).padStart(2,"0")+"/"+String(d.getUTCMonth()+1).padStart(2,"0");

/* ---- perfil local ---- */
const P0={id:"",nome:"",xp:0,runs:[],conq:{},streak:{ult:"",n:0},duelos:{v:0,d:0,e:0},diario:{dia:"",ok:false},sala:"",cont:[]};
let P=(()=>{try{return Object.assign({},P0,JSON.parse(localStorage.getItem(KEY))||{})}catch{return{...P0}}})();
if(!P.id)P.id=Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const saveP=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}};
const nivel=xp=>Math.floor(Math.sqrt(xp/40)),xpDe=n=>40*n*n,tit=n=>TIT[Math.min(n,TIT.length-1)];

function desafioDia(){
  let h=0;for(const c of hoje())h=(h*31+c.charCodeAt(0))>>>0;
  const V=[64,128,256,512][(h>>3)%4],F=[30,45,60][(h>>3)%3];
  return h%2?{txt:"Chegar a "+V+" vacas no pico",ok:r=>r.vacas>=V}:{txt:"Segurar "+F+" FPS sob carga",ok:r=>r.fps>=F};
}
const CONQ=[
["primeiro","🐮","Primeiro Muuu","Termine um teste",r=>1],
["c100","💯","Centenário","100 vacas no pico",r=>r.vacas>=100],
["c1000","🌋","Estouro da Boiada","1000 vacas no pico",r=>r.vacas>=1000],
["fps60","🥛","Liso como leite","60 FPS ou mais sob carga",r=>r.fps>=60],
["rec","👑","Recordista","Bata o teu recorde pessoal",r=>r.rec],
["diario","📅","Tarefa do dia","Cumpra o desafio diário",r=>r.diarioOk],
["streak3","🔥","Rotina de ordenha","3 dias seguidos jogando",r=>P.streak.n>=3],
["duelista","⚔️","Duelista","Termine um duelo",r=>r.duelo],
["vencedor","🏆","Vencedor","Vença um duelo online",r=>r.venceu],
["oficial","🌐","Fazendeiro oficial","Envie ao ranking oficial",r=>r.enviou],
["nv4","⭐","Touro de respeito","Chegue ao nível 4",r=>nivel(P.xp)>=4]];
function ganhar(ctx){
  const novas=CONQ.filter(c=>!P.conq[c[0]]&&c[4](ctx));
  novas.forEach(c=>{P.conq[c[0]]=Date.now();P.xp+=25});
  return novas;
}

/* ---- duelo no mesmo PC ---- */
let D=null,SALASHTML="";
function resolveDuelo(eu){
  if(!D)return null;
  if(!D.a){D.a={...eu,n:D.nomeA};D.vez=1;return{espera:D.nomeB}}
  const a=D.a,b={...eu,n:D.nomeB};D=null;
  const pa=a.s/a.h,pb=b.s/b.h;
  return{a,b,v:b.s>a.s?"b":b.s<a.s?"a":"=",j:pb>pa?"b":pb<pa?"a":"="};
}
function htmlDuelo(d){
  if(d.espera)return`<div class="moo-box">⚔️ <b>${esc(D.a.n)}</b> fez <b>${fmt(D.a.s)}</b>. Passe o teclado pra <b>${esc(d.espera)}</b> e clique em "Rodar de novo"!</div>`;
  const nome=x=>esc(x==="a"?d.a.n:d.b.n);
  return`<div class="moo-box">⚔️ <b>Duelo</b><br>${esc(d.a.n)}: ${fmt(d.a.s)} (${d.a.v} vacas, ${d.a.f} FPS)<br>${esc(d.b.n)}: ${fmt(d.b.s)} (${d.b.v} vacas, ${d.b.f} FPS)<br>${d.v==="="?"Empate! 🤝":"Vencedor: <b>"+nome(d.v)+"</b> 🏆"}<br><span class="moo-s" style="color:inherit">Duelo justo (pontos por thread de CPU): ${d.j==="="?"empate":nome(d.j)+" leva"}</span></div>`;
}

/* ---- salas online (npoint) ---- */
let SALA=null,lgDone=0,PRE=(new URLSearchParams(location.search).get("sala")||"").toUpperCase();
const AL="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
async function fetchSalas(url,options){
  let erro;
  for(let tentativa=0;tentativa<2;tentativa++){
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
    try{
      const r=await fetch(url,{...options,signal:ctl.signal});
      if(r.status<500||tentativa===1)return r;
      erro=new Error("HTTP "+r.status);
    }catch(e){erro=e}
    finally{clearTimeout(timer)}
    if(tentativa===0)await new Promise(r=>setTimeout(r,700));
  }
  const detalhe=erro instanceof Error?erro.message:"erro desconhecido";
  throw new Error("falha de conexão com o servidor de salas ("+detalhe+"). Verifique sua conexão e tente novamente.");
}
async function mexer(fn){
  const r=await fetchSalas(SALAS+"?t="+Date.now());
  if(!r.ok)throw new Error("não consegui ler as salas (HTTP "+r.status+")");
  let d=await r.json();if(!d||typeof d!=="object"||Array.isArray(d))d={};
  d.salas=d.salas&&typeof d.salas==="object"?d.salas:{};
  const out=fn(d.salas);
  for(const c in d.salas)if(d.salas[c].fim<Date.now()-864e5)delete d.salas[c];
  const w=await fetchSalas(SALAS,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});
  if(!w.ok){let t="";try{t=(await w.text()).slice(0,120)}catch{}throw new Error("falha ao gravar (HTTP "+w.status+") "+t)}
  return out;
}
const novoJ=()=>({n:P.nome,s:0,v:0,f:0,h:threads(),t:0});
async function criarSala(){
  if(!P.nome)return snack("Digite teu nome primeiro");
  const max=+q("#moo-tipo").value,dur=+q("#moo-dur").value*36e5;
  const code=Array.from({length:5},()=>AL[Math.random()*AL.length|0]).join("");
  try{
    await mexer(s=>{if(s[code])throw new Error("código repetido, tente de novo");
      s[code]={max,fim:Date.now()+dur,criada:Date.now(),host:P.nome,hid:P.id,largada:0,j:{[P.id]:novoJ()}}});
    P.sala=code;saveP();SALA=null;renderMenu();poll();snack("Sala "+code+" criada! Mande o código pros amigos");
  }catch(e){snack("❌ "+e.message)}
}
async function entrarSala(){
  if(!P.nome)return snack("Digite teu nome primeiro");
  const t=q("#moo-scode").value,m=/[?&]sala=([A-Za-z0-9]+)/.exec(t),code=(m?m[1]:t).toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!code)return snack("Digite o código da sala");
  try{
    await mexer(s=>{const r=s[code];if(!r)throw new Error("sala não encontrada");if(r.fim<Date.now())throw new Error("essa sala já encerrou");
      if(r.j[P.id])r.j[P.id].n=P.nome;else{if(Object.keys(r.j).length>=r.max)throw new Error("sala cheia");r.j[P.id]=novoJ()}});
    P.sala=code;saveP();SALA=null;renderMenu();poll();snack("Você entrou na sala "+code);
  }catch(e){snack("❌ "+e.message)}
}
async function largar(){
  try{await mexer(s=>{const r=s[P.sala];if(!r)throw new Error("a sala não existe mais");r.largada=Date.now()+10000});poll()}
  catch(e){snack("❌ "+e.message)}
}
function sairSala(){P.sala="";SALA=null;saveP();renderMenu()}
async function enviarSala(eu){
  if(!P.sala||!SALAS_OK)return"";
  try{
    const antes=await mexer(s=>{const r=s[P.sala];if(!r)throw new Error("a sala não existe mais");if(r.fim<Date.now())throw new Error("a sala já encerrou");
      const x=r.j[P.id]||(Object.keys(r.j).length<r.max?(r.j[P.id]=novoJ()):null);if(!x)throw new Error("sala cheia");
      const a=x.s||0;x.n=P.nome;
      if(eu.s>a)Object.assign(x,{s:eu.s,v:eu.v,f:eu.f,h:eu.h,t:Date.now()});
      return a});
    return eu.s>antes?"📡 Resultado enviado pra sala "+P.sala+"!":"📡 Sala "+P.sala+": teu melhor lá continua sendo "+fmt(antes)+".";
  }catch(e){return"❌ Sala: "+e.message}
}
async function poll(){
  if(!P.sala||!SALAS_OK)return;
  try{
    const r=await fetch(SALAS+"?t="+Date.now());if(!r.ok)throw 0;
    const d=await r.json(),s=d&&d.salas&&d.salas[P.sala];
    if(!s){SALA=null;P.sala="";saveP();snack("A sala não existe mais");renderMenu();return}
    SALA=s;contaDuelo(s,P.sala);
    const falta=s.largada-Date.now();
    if(s.largada&&s.largada!==lgDone&&falta>-2000&&falta<=15000){
      lgDone=s.largada;
      setTimeout(()=>{if(!S||S.fase==="concluido"){try{pararESair()}catch{}iniciar()}},Math.max(0,falta));
    }
  }catch{}
  renderSala();
}
function contaDuelo(r,code){
  if(r.max!==2||P.cont.includes(code))return;
  const J=Object.entries(r.j).filter(([,x])=>x.s>0),me=r.j[P.id];
  if(J.length<2||!me||!me.s)return;
  const o=J.find(([k])=>k!==P.id)[1],v=me.s>o.s?"v":me.s<o.s?"d":"e";
  P.cont=P.cont.concat(code).slice(-20);P.duelos[v]++;P.xp+=20+(v==="v"?50:0);
  const novas=ganhar({duelo:true,venceu:v==="v"});saveP();renderMenu();
  snack("⚔️ Duelo "+(v==="v"?"vencido! +70 XP":v==="d"?"perdido, +20 XP":"empatado, +20 XP")+(novas.length?" · "+novas.map(c=>c[1]+" "+c[2]).join(" · "):""));
}
function renderSala(){
  const el=q("#moo-sala");if(!el||!P.sala)return;
  let h;
  if(!SALA)h="Conectando na sala "+P.sala+"…";
  else{
    const s=SALA,J=Object.values(s.j).sort((a,b)=>b.s-a.s),ac=s.fim-Date.now(),lg=s.largada-Date.now();
    const fim=ac<=0?"encerrada":ac>864e5?Math.floor(ac/864e5)+"d":ac>36e5?Math.floor(ac/36e5)+"h":Math.ceil(ac/6e4)+"min";
    const win=s.max===2&&J.filter(x=>x.s>0).length===2?(J[0].s===J[1].s?"Empate! 🤝":"Vencedor: <b>"+esc(J[0].n)+"</b> 🏆"):"";
    h=`<div class="moo-box"><b>Sala ${P.sala}</b> · ${s.max===2?"⚔️ Duelo":"🏆 Torneio"} · acaba em ${fim}
    <ol>${J.map(x=>`<li>${esc(x.n)} — ${x.s?fmt(x.s)+" <small>("+x.v+" vacas, "+x.f+" FPS)</small>":"⏳ ainda não jogou"}</li>`).join("")}</ol>
    ${win?win+"<br>":""}${lg>0&&lg<=15000?`<b>🚀 Largada em ${Math.ceil(lg/1000)}s!</b><br>`:""}
    <button class="btn text" data-a="slink">Copiar link</button>${s.hid===P.id?`<button class="btn text" data-a="largar">▶ Largar todos</button>`:""}<button class="btn text" data-a="sair">Sair da sala</button></div>`;
  }
  if(el._h!==h){el._h=h;el.innerHTML=h}
}

/* ---- ranking oficial (npoint) ---- */
let RK=null;
const norm=d=>Array.isArray(d)?{scores:d,history:[]}:{scores:d&&Array.isArray(d.scores)?d.scores:[],history:d&&Array.isArray(d.history)?d.history:[]};
function melhores(l){const m=new Map();l.forEach(s=>{const k=kn(s);if(!m.has(k)||(s.score||0)>(m.get(k).score||0))m.set(k,s)});return[...m.values()].sort((a,b)=>(b.score||0)-(a.score||0))}
async function carregaRank(){
  try{const r=await fetch(NPOINT+"?t="+Date.now());if(!r.ok)throw 0;RK=norm(await r.json())}catch{RK=false}
  renderRank();
}
function renderRank(){
  const el=q("#moo-rank");if(!el)return;
  if(RK===null){el.textContent="Buscando pontuações no pasto…";return}
  if(RK===false){el.textContent="Ranking oficial indisponível agora.";return}
  const wk=semana(),ini=new Date(wk+"T00:00:00Z"),fim=ini.getTime()+7*864e5+108e5-Date.now();
  const d=Math.floor(fim/864e5),h=Math.floor(fim%864e5/36e5),m=Math.floor(fim%36e5/6e4);
  const L=melhores(RK.scores.filter(s=>s.week===wk)),eu=P.nome?L.findIndex(s=>kn(s)===P.nome.toLowerCase())+1:0;
  const T=melhores(RK.scores.filter(s=>s.platform==="desktop")).slice(0,3);
  el.innerHTML=`<p><b>🏆 Weekly ${dm(ini)} a ${dm(new Date(ini.getTime()+6*864e5))}</b> · termina em ${d>0?d+"d "+h+"h":h+"h "+m+"min"} · ${L.length>=2?"✅ válido":"⚠️ precisa de 2+ jogadores"}</p>
  <ol>${L.slice(0,5).map(s=>`<li>${esc(s.name||"Anônimo")} — ${fmt(s.score||0)} <small>${IC[s.platform]||""}</small></li>`).join("")||"<li>Ninguém enviou ainda. Seja o primeiro!</li>"}</ol>
  ${eu?`<p class="moo-s">Tua posição no Weekly: #${eu}</p>`:""}
  <p class="moo-s"><b>🖥️ Top Desktop:</b> ${T.map((s,i)=>(i+1)+". "+esc(s.name||"Anônimo")+" "+fmt(s.score||0)).join(" · ")||"—"}</p>
  <p class="moo-s"><a href="${SITE}" target="_blank" rel="noopener" style="color:var(--pri)">Ver ranking completo</a></p>`;
}
async function enviarRank(){
  const st=q("#moo-st"),nm=(q("#moo-nome2").value||"").trim();
  if(!nm){st.textContent="⚠️ Digite seu nome antes de enviar";return}
  setNome(nm);
  let rec;try{rec=JSON.parse(jsonRecorde())}catch{}
  if(!rec||!(rec.score>0)||Math.abs(rec.score-rec.vacas*rec.fps_medio)>Math.max(2,rec.score*.02)){st.textContent="❌ Resultado inválido, rode o teste de novo";return}
  st.textContent="⏳ Enviando…";
  const nav=navigator,e={name:nm,score:Math.round(rec.score),fps_medio:Number(rec.fps_medio.toFixed(1)),vacas:rec.vacas,gargalo:rec.gargalo,
    cpu:(nav.hardwareConcurrency||"?")+" threads",gpu:gpuNome()||"",ram:nav.deviceMemory?"≈ "+nav.deviceMemory+" GB":"",
    platform:PLATFORM,week:semana(),timestamp:new Date().toISOString(),raw:{fonte:"benchmoo-"+PLATFORM+"-web"}};
  try{
    const r=await fetch(NPOINT+"?t="+Date.now());
    if(!r.ok)throw new Error("não consegui ler o ranking (HTTP "+r.status+")");
    const d=norm(await r.json());
    if(d.scores.some(s=>kn(s)===nm.toLowerCase()&&s.score===e.score&&s.week===e.week)){st.textContent="✅ Esse resultado já está no ranking desta semana.";return}
    d.scores.push(e);d.scores.sort((a,b)=>(b.score||0)-(a.score||0));
    const w=await fetch(NPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({scores:d.scores,history:d.history})});
    if(!w.ok)throw new Error("HTTP "+w.status);
    RK=d;renderRank();
    const pw=melhores(d.scores.filter(s=>s.week===e.week)).findIndex(s=>kn(s)===nm.toLowerCase())+1;
    const pd=melhores(d.scores.filter(s=>s.platform===PLATFORM)).findIndex(s=>kn(s)===nm.toLowerCase())+1;
    st.textContent="✅ Enviado! Posição: #"+pw+" no Weekly · #"+pd+" no "+PLATFORM;
    const novas=ganhar({enviou:true});saveP();renderMenu();
    if(novas.length)snack(novas.map(c=>c[1]+" "+c[2]).join(" · ")+" desbloqueada!");
  }catch(err){st.textContent="❌ Falha ao enviar: "+err.message}
}

/* ---- depois de cada teste ---- */
function aposTeste(s){
  if(!s.pico)return;
  const r={score:s.score,vacas:s.pico,fps:s.fpsMedioCarga,rec:s.novoRecorde,diarioOk:false,venceu:false};
  const antes=nivel(P.xp),d=hoje();
  if(P.streak.ult!==d){P.streak.n=P.streak.ult===ontem()?P.streak.n+1:1;P.streak.ult=d}
  if(P.diario.dia!==d)P.diario={dia:d,ok:false};
  if(!P.diario.ok&&desafioDia().ok(r)){P.diario.ok=true;r.diarioOk=true}
  const eu={s:Math.round(r.score),v:r.vacas,f:+r.fps.toFixed(1),h:threads()};
  const du=resolveDuelo(eu);
  r.duelo=!!(du&&!du.espera);
  let xp=10+Math.round(r.score/100)+(r.rec?50:0)+(r.diarioOk?100:0)+(r.duelo?20:0);
  P.xp+=xp;
  P.runs=P.runs.concat({s:Math.round(r.score),v:r.vacas}).slice(-10);
  const novas=ganhar(r);xp+=25*novas.length;
  saveP();renderMenu();
  renderModal({xp,up:nivel(P.xp)>antes,novas,du,diario:r.diarioOk});
  if(P.sala)enviarSala(eu).then(m=>{const e=q("#moo-sal");if(e)e.textContent=m;poll()});
}
function renderModal(x){
  let box=q("#moo-extra");
  if(!box){
    box=document.createElement("div");box.id="moo-extra";
    const nota=q("#res-nota");
    if(nota&&nota.parentNode)nota.after(box);else q("#resultado").append(box);
    box.addEventListener("keydown",e=>e.stopPropagation());
  }
  box.innerHTML=`<p>✨ <b>+${x.xp} XP</b> · ${tit(nivel(P.xp))} (nível ${nivel(P.xp)})${x.up?" · 🎉 SUBIU DE NÍVEL!":""}</p>
  ${x.diario?`<div class="moo-box">📅 Desafio do dia cumprido! +100 XP</div>`:""}
  ${x.novas.map(c=>`<div class="moo-box">${c[1]} Conquista: <b>${c[2]}</b> (+25 XP)</div>`).join("")}
  ${x.du?htmlDuelo(x.du):""}
  <p class="moo-s" id="moo-sal">${P.sala?"📡 Enviando pra sala "+P.sala+"…":""}</p>
  <input class="moo-in" id="moo-nome2" maxlength="30" placeholder="Teu nome" value="${esc(P.nome)}">
  <div class="moo-row"><button class="btn fill" data-a="send">🏆 Enviar ao ranking oficial</button><button class="btn tonal" data-a="online">🌐 Competir online</button></div>
  <p class="moo-s" id="moo-st">O ranking recebe o teu melhor resultado (o mesmo do JSON).</p>`;
}
function setNome(v){P.nome=v.trim();saveP();["#moo-nome","#moo-nome2","#moo-nome3"].forEach(i=>{const e=q(i);if(e&&e.value!==v)e.value=v})}

/* ---- menu ---- */
function renderMenu(){
  const n=nivel(P.xp),a=xpDe(n),b=xpDe(n+1),pc=Math.round(100*(P.xp-a)/(b-a));
  const dd=desafioDia(),ok=P.diario.dia===hoje()&&P.diario.ok;
  const sv=[hoje(),ontem()].includes(P.streak.ult)?P.streak.n:0;
  const sc=P.runs.map(r=>r.s),mx=Math.max(1,...sc);
  const pts=sc.map((v,i)=>(i*220/Math.max(1,sc.length-1)).toFixed(0)+","+(38-36*v/mx).toFixed(1)).join(" ");
  const perf=q("#moo-perfil");
  if(perf)perf.innerHTML=`<h3>🎮 Teu perfil</h3>
  <p><b>${tit(n)}</b> · nível ${n} · ${P.xp} XP</p><div class="moo-bar"><i style="width:${pc}%"></i></div>
  <p class="moo-s">🔥 Sequência: ${sv} dia(s) · ⚔️ Duelos: ${P.duelos.v}V ${P.duelos.d}D ${P.duelos.e}E</p>
  <p style="margin-top:8px">📅 <b>Desafio do dia:</b> ${dd.txt} ${ok?"✅":"(+100 XP)"}</p>
  <div class="moo-conq">${CONQ.map(c=>`<span class="${P.conq[c[0]]?"on":""}" title="${c[2]} — ${c[3]}">${P.conq[c[0]]?c[1]:"🔒"}</span>`).join("")}</div>
  <p class="moo-s">${Object.keys(P.conq).length}/${CONQ.length} conquistas (passe o mouse)</p>
  ${sc.length>1?`<svg viewBox="0 0 220 40" width="100%" height="40"><polyline points="${pts}" fill="none" stroke="var(--pri)" stroke-width="2"/></svg><p class="moo-s">MooScore dos últimos ${sc.length} testes</p>`:""}`;
  const ban=D?`⚔️ Duelo no mesmo PC: <b>${esc(D.nomeA)}</b> vs <b>${esc(D.nomeB)}</b> · vez de <b>${esc(D.vez?D.nomeB:D.nomeA)}</b>. Clique em Iniciar teste! <button class="btn text" data-a="cancelar" style="height:28px;padding:0 10px">cancelar</button>`:"";
  const salas=!SALAS_OK?`<p class="moo-s">⚠️ Salas online desativadas: crie um bin em npoint.io com <code>{"salas":{}}</code> e cole o ID em <code>SALAS_ID</code> no topo do benchmoo-competicao.js.</p>`
    :P.sala?`<div id="moo-sala"></div>`
    :`<div class="moo-row"><select class="moo-in" id="moo-tipo"><option value="2">⚔️ Duelo (2 jogadores)</option><option value="20">🏆 Torneio (até 20)</option></select><select class="moo-in" id="moo-dur"><option value="1">dura 1 hora</option><option value="24">dura 24 horas</option><option value="168">dura 7 dias</option></select><button class="btn tonal" data-a="criar">Criar sala</button></div>
    <div class="moo-row"><input class="moo-in" id="moo-scode" maxlength="80" placeholder="Código da sala (ex: K7P2Q)" value="${esc(PRE)}"><button class="btn tonal" data-a="entrar">Entrar</button></div>`;
  SALASHTML=salas;
  const comp=q("#moo-comp");
  if(comp)comp.innerHTML=`<h3>⚔️ Competição</h3>${ban?`<div class="moo-box">${ban}</div>`:""}
  <p class="moo-s">Teu nome</p><input class="moo-in" id="moo-nome" maxlength="30" placeholder="Ex: pixelcatBR" value="${esc(P.nome)}">
  <p class="moo-s" style="margin-top:8px"><b>🌐 Sala online</b>${P.sala?" · sala "+P.sala:""}</p><div class="moo-row"><button class="btn fill" data-a="online">🌐 Competir online</button></div>
  <p class="moo-s" style="margin-top:8px"><b>Duelo no mesmo PC</b></p>
  <div class="moo-row"><input class="moo-in" id="moo-n1" maxlength="20" placeholder="Jogador 1"><input class="moo-in" id="moo-n2" maxlength="20" placeholder="Jogador 2"><button class="btn tonal" data-a="local">Duelar</button></div>
  <div id="moo-rank" style="margin-top:10px"></div>`;
  renderRank();renderOnline();
  const ob=q("#moo-online");if(ob)ob.textContent=P.sala?"🌐 Sala "+P.sala:"🌐 Competir online";
}

/* ---- CSS injetado (adaptativo) ---- */
const css=document.createElement("style");
css.textContent=`
/* base (desktop, mantém o original) */
#resultado{max-height:92vh;overflow:auto}
.moo-bar{height:10px;border-radius:5px;background:var(--surf2,var(--surf));overflow:hidden;margin:6px 0}
.moo-bar i{display:block;height:100%;background:var(--pri)}
.moo-s{font-size:12px;color:var(--on2)}
.moo-conq{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;font-size:22px}
.moo-conq span{opacity:.4}.moo-conq span.on{opacity:1}
.moo-box{background:var(--pric,var(--surf2,var(--surf)));color:var(--onpric,var(--on));border-radius:12px;padding:10px 14px;margin:8px 0;font-size:14px}
.moo-box .btn.text{color:var(--onpric,var(--pri));height:32px;padding:0 10px}
.moo-in{width:100%;height:36px;border:1px solid var(--out);border-radius:8px;background:var(--bg);color:var(--on);padding:0 10px;font:inherit;margin:4px 0}
.moo-row{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}.moo-row .moo-in{flex:1;min-width:110px}
#moo-rank ol,.moo-box ol{margin:6px 0;padding-left:20px;font-size:14px}
#moo-online{border:0;color:#fff;background:linear-gradient(135deg,#1565c0,#8e24aa);animation:mooP 2.2s ease-in-out infinite}
@keyframes mooP{50%{transform:scale(1.04)}}
@media (prefers-reduced-motion:reduce){#moo-online{animation:none}}
#moo-modal{z-index:11;max-height:90vh;overflow:auto}#moo-scrim{z-index:10}

/* ---- mobile ---- */
html[data-moo-device="mobile"] .moo-in{height:44px;font-size:16px;margin:6px 0}
html[data-moo-device="mobile"] .moo-box{padding:12px 14px;font-size:15px;border-radius:14px}
html[data-moo-device="mobile"] #moo-rank ol,
html[data-moo-device="mobile"] .moo-box ol{font-size:15px}
html[data-moo-device="mobile"] #moo-online{
  position:static;width:100%;height:48px;margin:8px 0 0;
  animation:none;box-shadow:none;padding:0 18px;border-radius:14px;
}
html[data-moo-device="mobile"] #moo-modal{
  left:0;right:0;bottom:0;top:auto;max-width:100%;
  border-radius:24px 24px 0 0;
  padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));
  max-height:90vh;overflow:auto;
}
html[data-moo-device="mobile"] #moo-modal .acoes{
  position:sticky;bottom:0;background:var(--bg);
  padding-top:12px;margin-top:12px;margin-bottom:-8px;
}
html[data-moo-device="mobile"] .moo-row{flex-direction:column;gap:6px}
html[data-moo-device="mobile"] .moo-row .moo-in{min-width:0}
html[data-moo-device="mobile"] .moo-row .btn{width:100%}
html[data-moo-device="mobile"] #moo-extra .acoes{flex-direction:column}
html[data-moo-device="mobile"] #moo-extra .acoes .btn{width:100%}
html[data-moo-device="mobile"] #moo-perfil .moo-conq{font-size:20px}
html[data-moo-device="mobile"] #moo-perfil svg{height:36px}
`;
document.head.append(css);

/* ---- botão "Competir online" (FAB no desktop, botão no card no mobile) ---- */
const sc2=document.createElement("div"),md=document.createElement("section");
sc2.className="scrim";sc2.id="moo-scrim";sc2.hidden=true;
md.className="modal";md.id="moo-modal";md.hidden=true;
md.addEventListener("keydown",e=>e.stopPropagation());
sc2.addEventListener("click",()=>fecharOnline());
document.body.append(sc2,md);

if(!IS_MOBILE){
  const hb=document.createElement("button");
  hb.id="moo-online";hb.className="btn big";hb.dataset.a="online";
  hb.textContent="🌐 Competir online";
  const ini=q("#iniciar");
  if(ini)ini.after(hb);
}
/* no mobile o botão já existe dentro do card #moo-comp (data-a="online") */

if(!IS_MOBILE){
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!md.hidden){e.stopImmediatePropagation();fecharOnline()}
  },true);
}

function renderOnline(){
  if(md.hidden)return;
  md.innerHTML=`<h3 style="margin:0 0 6px;font-weight:500;font-size:${IS_MOBILE?20:22}px">🌐 Competir online</h3>
  <p class="moo-s">Crie uma sala, mande o código pro amigo e vejam quem tem o aparelho mais forte!</p>
  <p class="moo-s">Teu nome</p><input class="moo-in" id="moo-nome3" maxlength="30" placeholder="Ex: pixelcatBR" value="${esc(P.nome)}">
  <div style="margin-top:8px">${SALASHTML}</div>
  <div class="acoes"><button class="btn text" data-a="fechar">Fechar</button></div>`;
  renderSala();
}
function abrirOnline(){
  md.hidden=false;sc2.hidden=false;
  if(IS_MOBILE)document.body.style.overflow="hidden";
  renderOnline();
}
function fecharOnline(){
  md.hidden=true;sc2.hidden=true;
  if(IS_MOBILE)document.body.style.overflow="";
}

/* ---- containers dos cards: desktop usa .grade .col, mobile usa main ---- */
(function montaCards(){
  const s1=document.createElement("section"),s2=document.createElement("section");
  s1.className=s2.className="card";s1.id="moo-perfil";s2.id="moo-comp";
  const colDesktop=q(".grade .col"),ultima=q(".grade .col:last-child");
  if(colDesktop&&ultima){
    colDesktop.append(s1);
    const ref=q("#recorde-menu");
    if(ref&&ultima.contains(ref))ultima.insertBefore(s2,ref);else ultima.append(s2);
  }else{
    const main=q("main");
    if(main){
      const ref=q("#recorde-menu");
      if(ref&&ref.parentNode===main){main.insertBefore(s1,ref);main.insertBefore(s2,ref)}
      else main.append(s1,s2);
    }
  }
  s2.addEventListener("keydown",e=>e.stopPropagation());
})();

/* ---- eventos globais ---- */
document.addEventListener("input",e=>{if(/^moo-nome/.test(e.target.id))setNome(e.target.value)});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
  if(a==="local"){const n1=(q("#moo-n1").value||"Jogador 1").trim(),n2=(q("#moo-n2").value||"Jogador 2").trim();D={modo:"local",nomeA:n1,nomeB:n2,a:null,vez:0};renderMenu()}
  else if(a==="cancelar"){D=null;renderMenu()}
  else if(a==="criar")criarSala();
  else if(a==="entrar")entrarSala();
  else if(a==="largar")largar();
  else if(a==="sair")sairSala();
  else if(a==="send")enviarRank();
  else if(a==="online")abrirOnline();
  else if(a==="fechar")fecharOnline();
  else if(a==="slink"){
    const url=location.href.split(/[?#]/)[0]+"?sala="+P.sala;
    navigator.clipboard.writeText(url).then(()=>snack("Link da sala copiado! Código: "+P.sala)).catch(()=>prompt("Copie o link da sala:",url));
  }
});

/* ---- ligação com o app: finalizar() ---- */
const finOrig=finalizar;
finalizar=function(m){const ativo=S&&S.fase!=="concluido";finOrig(m);if(ativo&&S&&S.fase==="concluido")aposTeste(S)};

/* ---- boot ---- */
renderMenu();carregaRank();poll();
if(PRE)abrirOnline();
setInterval(carregaRank,120000);setInterval(poll,3000);setInterval(renderSala,1000);
})();
