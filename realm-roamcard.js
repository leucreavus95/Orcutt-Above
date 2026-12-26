/* ================================================================
   THE ROAMING BOSS ON THE PLAY PAGE.
   A card with the boss that is out in the Realm (realm-roamrules.js) and the health it has there right now, or when the next one comes.
   The button takes the student into the Realm, beside it. The fight itself is the Realm's (realm-roam.js, realm-roamdoor.js).
   What is known of it comes from realm-call.js: rbNow().
   ================================================================ */

/* ---------- the card ---------- */
// the card itself is in realm-load.js, so that the Play page can show it before the rest of the Realm is there. This is what the boss of a land drops
const rbLoot=r=>[`${RL_ICON.gold} Gold`,`${rlMatIcon('core_'+r)} ${esc(RL_MAT['core_'+r].n)}`,`${rlGearIcon(6,rlFindSet(r)).replace(/data-it="[^"]*"/,`data-it="f|${rlFindSet(r)}"`)} Rare gear`];
// a land the student hasn't reached yet: the boss is shown, but not the way to it
const rbFar=r=>{const p=RLS.cache[ui.sId];return!!p&&!!r&&!rlRegOpen(p,r)};
function rbSay(s){const now=Date.now(),n=s.who.map(x=>x.split(' ')[0]);
  if(s.on==='beaten')return`Beaten. The next boss comes at ${rbHour(s.next)}`;
  if(s.on==='gone')return`It got away. Back in ${rbTime(s.back-now)}`;
  if(rbFar(s.r))return`In ${RL_REG[s.r].n}, a land you haven’t reached yet`;
  if(s.on==='fight')return n.length?'Attackers: '+n.join(', '):'In a fight';
  const a=RBC.R.roamAt(RBC.R.ROAMERS[s.r],now+RBC.skew);return(a.meadow<0?`Walking through ${RL_REG[s.r].n}`:`In a meadow in ${RL_REG[s.r].n}`)+` until ${rbHour(s.until)}`}
// only the words, the picture and the bar change, so a click on the button is never lost
function rbDraw(){const c=document.getElementById('rb-card');if(!c)return;const s=rbNow(),q=k=>c.querySelector(`[data-r="${k}"]`),set=(k,t)=>{const e=q(k);if(e.textContent!==t)e.textContent=t};if(!s)return;
  const none=s.on==='none'||s.on==='coming',off=none||s.on==='beaten'||s.on==='gone',k=s.top?s.hp/s.top:0,bar=c.querySelector('.hp'),btn=c.querySelector('button');c.classList.toggle('none',none);c.classList.toggle('down',off&&!none);btn.disabled=off||rbFar(s.r);
  if(none){set('name','No boss is out');set('say',s.on==='coming'?'One is on its way!':`The next one comes at ${rbHour(s.next)}`);return}
  if(c.dataset.r!==s.r){c.dataset.r=s.r;c.querySelector('img').src=rbPic(s.r);c.querySelector('.rb-loot').innerHTML=rbLoot(s.r).map(l=>`<span>${l}</span>`).join('')}
  set('name',RB7[s.r][0]);set('hp',s.hp.toLocaleString('en-US'));set('top',' / '+s.top.toLocaleString('en-US'));set('say',rbSay(s));bar.firstElementChild.style.width=k*100+'%';bar.setAttribute('aria-valuenow',Math.round(k*100))}

/* ---------- into the Realm ---------- */
// a gate closes over the page, and opens again when the world is there
let rbReady=null;
function rbGate(name){document.getElementById('rl-gate')?.remove();const d=document.createElement('div'),t0=performance.now();d.id='rl-gate';d.setAttribute('role','status');d.innerHTML=`<i></i><p>Into the Realm</p><b>${esc(name)}</b>`;document.body.append(d);
  let gone=false;const out=()=>{if(gone)return;gone=true;rbReady=null;d.classList.add('out');setTimeout(()=>d.remove(),STILL?0:650)};setTimeout(out,20e3);
  return rbReady=()=>setTimeout(out,Math.max(0,(STILL?300:1100)-(performance.now()-t0)))}
const _rl3dBridgeRc=rl3dBridge;rl3dBridge=function(){_rl3dBridgeRc();const f=window.__rlWorld.ready;window.__rlWorld.ready=()=>{f();rbShown()}};
// the world is there once its own "Building the Realm" screen is gone
function rbShown(){if(!rbReady)return;let l=null;try{l=RL3.f.contentDocument.getElementById('load')}catch(e){}if(l&&!l.classList.contains('off'))return void setTimeout(rbShown,100);rbReady()}
REALM_ACTIONS.rbGo=async()=>{const s=S(ui.sId),R=rlUI();if(!s||!rbOpen())return;leaveGame();realmFresh(s.id);ui.sTab='realm';if(R.b){render();toast('Finish this battle first');return}
  // in a fight he stays in the meadow where it began, whatever the clock says
  const b=rbNow();if(!b||!b.r||b.on==='beaten'||b.on==='gone')return void render();const d=q=>Math.hypot(q.at[0]-b.at[0],q.at[1]-b.at[1]),at=b.on==='fight'&&b.at?[...RBC.R.ROAMERS[b.r].stops].sort((x,y)=>d(x)-d(y))[0].at:null;
  const open=rbGate(RB7[b.r][0]),p=await rlLoad(s.id).catch(()=>null);if(!p){render();return open()}if(ui.sId!==s.id||ui.mode!=='student'||ui.sTab!=='realm')return open();
  const early=!p.started||rlTut(p);R.v='world';R.node=null;const go=!early&&rlRegOpen(p,b.r);if(go)RL3.cmd={k:'boss',r:b.r,at};render();
  if(early)toast('Finish the first quest to meet the roaming bosses');if(!document.getElementById('rl3d'))open()};

(function(){const st=document.createElement('style');st.textContent=`
.rb-loot .rl-mi,.rb-loot .rl-gi{width:26px;height:26px;--g1:#e9dcc4;--g2:#c9a877;--g3:#8d6a43;--g4:#5a422a}
#rl-gate{position:fixed;inset:0;z-index:90;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;padding:20px;color:#fff;background:#120d1e;clip-path:circle(150% at 50% 50%);animation:rlGateIn .45s ease-out}
#rl-gate i{width:min(46vw,230px);aspect-ratio:1;border-radius:50%;margin-bottom:14px;background:conic-gradient(from 0deg,#b970ff,#4fd0ee,#ffc845,#b970ff);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 74%);mask:radial-gradient(closest-side,transparent 72%,#000 74%);animation:rlGateTurn 1.6s linear infinite}
#rl-gate p{margin:0;font-size:17px;color:#d9d0ea}#rl-gate b{font-size:clamp(28px,6vw,52px);line-height:1.1}
#rl-gate.out{clip-path:circle(0 at 50% 50%);transition:clip-path .6s ease-in}
@keyframes rlGateIn{from{clip-path:circle(0 at 50% 50%)}}@keyframes rlGateTurn{to{transform:rotate(1turn)}}
@media(prefers-reduced-motion:reduce){#rl-gate,#rl-gate i{animation:none}#rl-gate.out{transition:none}}`;document.head.append(st)})();
