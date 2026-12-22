/* ================================================================
   THE ROAMING BOSS ON THE PLAY PAGE.
   A card with the boss that walks the Realm (realm-roamrules.js) and the health it has there right now. The button takes the
   student into the Realm, beside it. The fight itself is the Realm's (realm-roam.js, realm-roamdoor.js).
   The health comes from where the fight is kept: the live server, which this page only listens to (it isn't a student in the room),
   or, without a connection, the fight this page keeps for itself.
   ================================================================ */
const RBC={ws:null,key:'',s:null,ask:false,tries:0,timer:0,ping:0,beat:0,R:null};
// can this student (or, on the teacher's page, a student) get into the Realm now?
const rbOpen=()=>rlCfg().on&&rl3dOn()&&(ui.mode==='student'?!rlPaused():!rlCfg().maint);

/* ---------- listening to the class's fight ---------- */
function rbStop(){clearTimeout(RBC.timer);clearInterval(RBC.ping);clearInterval(RBC.beat);const w=RBC.ws;Object.assign(RBC,{ws:null,key:'',s:null,ask:false,tries:0,beat:0});if(w)try{w.close(1000)}catch(e){}}
function rbSync(){const s=ui.mode==='student'&&ui.sTab==='play'&&document.getElementById('rb-card')?S(ui.sId):null;
  if(!s){if(RBC.key)rbStop();return}
  const room=rlHmIsle(s.classId),key=room+'|'+s.id;if(RBC.key!==key){rbStop();RBC.key=key;RBC.beat=setInterval(rbDraw,1000);rlLoad(s.id).then(rbDraw);
    if(!RBC.R)import('./realm-roamrules.js?v=202612222212').then(m=>{RBC.R=m;rbDraw()});
    if(rlCfg().live!==false&&rlLvCan()){RBC.ask=true;rbListen(room,s.id,key)}}
  rbDraw()}
async function rbListen(room,sid,key){let w;const again=ms=>{RBC.ask=false;RBC.s=null;clearTimeout(RBC.timer);RBC.timer=setTimeout(()=>{if(RBC.key===key)rbListen(room,sid,key)},Math.min(120000,ms*2**Math.min(6,RBC.tries++))*(.7+Math.random()*.6));rbDraw()};
  try{const tok=await rlLvToken();if(RBC.key!==key)return;w=RBC.ws=new WebSocket(RUMBLE_WS+'/r/'+encodeURIComponent(room));
    w.onopen=()=>{w.send(JSON.stringify({k:'hi',tok,watch:1,...(LIVE.role==='teacher'?{as:sid}:{})}));clearInterval(RBC.ping);RBC.ping=setInterval(()=>{try{if(w.readyState===1)w.send('ping')}catch(e){}},25000)}}
  catch(e){if(RBC.key===key)again(3000);return}
  w.onmessage=e=>{if(RBC.ws!==w||e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.k!=='rb')return;
    if(m.e==='s'){RBC.tries=0;RBC.ask=false;const now=Date.now();RBC.s={at:m.go&&m.go.b,on:m.on,hp:m.hp,top:m.top,skew:m.t-now,back:m.back?now+m.back:0,end:m.left?now+m.left:0,who:m.who.filter(w=>w.in).map(w=>w.n)}}
    else if(m.e==='hit'&&RBC.s&&m.hp!=null){RBC.s.hp=m.hp;RBC.s.top=m.top}
    rbDraw()};
  w.onclose=e=>{if(RBC.ws!==w)return;clearInterval(RBC.ping);RBC.ws=null;again(e.code===4003?15000:3000)}}
// how it is now: {on, hp, top, back, end, who}, or null while that isn't known yet
function rbNow(){if(!RBC.R||RBC.ask)return null;const now=Date.now(),full={on:'roam',hp:RBC.R.RB.hp,top:RBC.R.RB.hp,who:[]};let s=RBC.s;
  if(!s){const f=RLRB.own,p=RLS.cache[ui.sId];if(!p)return null;s=f?{at:f.go&&f.go.b,on:f.on,hp:Math.round(f.hp),top:f.top,back:f.back,end:f.end,who:f.in().map(([,w])=>w.n)}:p.rb&&p.rb.back>now?{...full,on:'beaten',hp:0,back:p.rb.back}:full}
  return s.back&&s.back<=now?full:s}   // it is back, with all its health

/* ---------- the card ---------- */
function rbCard(){if(!rbOpen())return'';const b='Boulderback';
  return`<div class="boss rb-card" id="rb-card"><img src="art/3d/m-golem-g.webp" alt="" draggable="false"><div class="stack" style="gap:8px"><div class="row" style="justify-content:space-between"><h3>${b}</h3><span class="num"><b data-r="hp">…</b><span data-r="top"></span> HP</span></div><div class="hp" role="progressbar" aria-label="${b}'s health" aria-valuemin="0" aria-valuemax="100"><i style="width:0"></i></div>
   <p class="muted" data-r="say">&nbsp;</p><div class="row rb-loot"><span>${RL_ICON.gold} Gold</span><span>${rlMatIcon('core_g')} ${esc(RL_MAT.core_g.n)}</span><span>${rlGearIcon(6,rlFindSet('g'))} Rare gear</span></div>
   <div><button class="btn pri" data-a="rbGo">Fight in the Realm</button></div></div></div>`}
const rbTime=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=90?Math.round(s/60)+' min':s+' s'};
function rbSay(s){const now=Date.now(),n=s.who.map(x=>x.split(' ')[0]);
  if(s.on==='beaten'||s.on==='gone')return`${s.on==='beaten'?'Beaten':'He got away'}. Back in ${rbTime(s.back-now)}`;
  if(s.on==='fight')return n.length?`${n.length>3?n.slice(0,2).join(', ')+` and ${n.length-2} more`:n.join(n.length>2?', ':' and ')} ${n.length>1?'are':'is'} fighting him · ${rbTime(s.end-now)} left`:'In a fight';
  const a=RBC.R.roamAt(RBC.R.ROAMERS.g,now+(s.skew||0));return a.meadow<0?`Walking to his next meadow · ${rbTime(a.left)}`:`In a meadow in ${RL_REG.g.n}`}
// only the words and the bar change, so a click on the button is never lost
function rbDraw(){const c=document.getElementById('rb-card');if(!c)return;const s=rbNow(),set=(k,t)=>{const e=c.querySelector(`[data-r="${k}"]`);if(e.textContent!==t)e.textContent=t};if(!s)return;
  const off=s.on==='beaten'||s.on==='gone',k=s.top?s.hp/s.top:0,bar=c.querySelector('.hp');set('hp',s.hp.toLocaleString('en-US'));set('top',' / '+s.top.toLocaleString('en-US'));set('say',rbSay(s));bar.firstElementChild.style.width=k*100+'%';bar.setAttribute('aria-valuenow',Math.round(k*100));
  c.classList.toggle('down',off);c.querySelector('button').disabled=off}
const _rl3dSyncRc=rl3dSync;rl3dSync=function(){_rl3dSyncRc();rbSync()};

/* ---------- into the Realm ---------- */
// a gate closes over the page, and opens again when the world is there
let rbReady=null;
function rbGate(name){document.getElementById('rl-gate')?.remove();const d=document.createElement('div'),t0=performance.now();d.id='rl-gate';d.setAttribute('role','status');d.innerHTML=`<i></i><p>Into the Realm</p><b>${esc(name)}</b>`;document.body.append(d);
  let gone=false;const out=()=>{if(gone)return;gone=true;rbReady=null;d.classList.add('out');setTimeout(()=>d.remove(),STILL?0:650)};setTimeout(out,20e3);
  return rbReady=()=>setTimeout(out,Math.max(0,(STILL?300:1100)-(performance.now()-t0)))}
const _rl3dBridgeRc=rl3dBridge;rl3dBridge=function(){_rl3dBridgeRc();const f=window.__rlWorld.ready;window.__rlWorld.ready=()=>{f();rbShown()}};
// the world is there once its own "Building the Realm" screen is gone
function rbShown(){if(!rbReady)return;let l=null;try{l=RL3.f.contentDocument.getElementById('load')}catch(e){}if(l&&!l.classList.contains('off'))return void setTimeout(rbShown,100);rbReady()}
REALM_ACTIONS.rbGo=async()=>{const s=S(ui.sId),R=rlUI();if(!s||!rbOpen())return;leaveGame();ui.sTab='realm';if(R.b){render();toast('Finish this battle first');return}
  // in a fight he stays in the meadow where it began, whatever the clock says
  const b=rbNow(),d=q=>Math.hypot(q.at[0]-b.at[0],q.at[1]-b.at[1]),at=b&&b.on==='fight'&&b.at?[...RBC.R.ROAMERS.g.stops].sort((x,y)=>d(x)-d(y))[0].at:null;
  const open=rbGate('Boulderback'),p=await rlLoad(s.id);if(ui.sId!==s.id||ui.mode!=='student'||ui.sTab!=='realm')return open();
  const early=!p.started||rlTut(p);R.v='world';R.node=null;if(!early)RL3.cmd={k:'boss',at};render();
  if(early)toast('Finish the first quest to meet Boulderback');if(!document.getElementById('rl3d'))open()};

(function(){const st=document.createElement('style');st.textContent=`
.rb-card img{display:block;width:100%;aspect-ratio:10/11;object-fit:contain}.rb-card.down img{filter:grayscale(1);opacity:.5}.rb-card.down{border-color:var(--line)}
.rb-loot{gap:6px 16px}.rb-loot>span{display:inline-flex;align-items:center;gap:6px;font-weight:600}.rb-loot .rl-mi,.rb-loot .rl-gi{width:26px;height:26px;--g1:#e9dcc4;--g2:#c9a877;--g3:#8d6a43;--g4:#5a422a}
#rl-gate{position:fixed;inset:0;z-index:90;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;padding:20px;color:#fff;background:#120d1e;clip-path:circle(150% at 50% 50%);animation:rlGateIn .45s ease-out}
#rl-gate i{width:min(46vw,230px);aspect-ratio:1;border-radius:50%;margin-bottom:14px;background:conic-gradient(from 0deg,#b970ff,#4fd0ee,#ffc845,#b970ff);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 74%);mask:radial-gradient(closest-side,transparent 72%,#000 74%);animation:rlGateTurn 1.6s linear infinite}
#rl-gate p{margin:0;font-size:17px;color:#d9d0ea}#rl-gate b{font-size:clamp(28px,6vw,52px);line-height:1.1}
#rl-gate.out{clip-path:circle(0 at 50% 50%);transition:clip-path .6s ease-in}
@keyframes rlGateIn{from{clip-path:circle(0 at 50% 50%)}}@keyframes rlGateTurn{to{transform:rotate(1turn)}}
@media(prefers-reduced-motion:reduce){#rl-gate,#rl-gate i{animation:none}#rl-gate.out{transition:none}}`;document.head.append(st)})();
