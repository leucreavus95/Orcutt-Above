/* ================================================================
   THE WEBSITE'S BOSSES, FOUGHT IN THE REALM.
   "Fight in the Realm" on the Play page (the class boss, and the solo Boss fight) takes the student into a Realm battle against that
   boss. The battle looks and plays like any other, but the boss's health is the website's: every right answer takes 1 hit off,
   2 after three right in a row, whichever skill was used and however strong the champions are. So the health the teacher sets
   lasts as long as before, classmates' hits show while the fight goes on, and coins, XP and rewards are the website's (score() in index.html).
   Champions all fight at one level, and a student with fewer than four borrows the rest, so nobody is too new for it.
   With the Realm off, paused or not possible on a device, the website's own fight is used instead (rlSiteOn).
   Loaded last of the Realm's files.
   ================================================================ */
const RLSB={lv:8,hit:100,   // the champions' level; health shown for one hit
  lend:1.1,                 // borrowed champions have a little more health: they are plain ones without gear
  // the bodies of BOSSES in index.html, in their order. reg: the land whose colors and arena it gets. pow: how hard it hits, set so that a
  // student with 7 of 10 right wins the solo fight about 9 times in 10, and one with half right about 4 in 10
  who:[{m:'slime',el:'dark',reg:'d',pow:2.15},{m:'drake',el:'wind',reg:'g',pow:1.55},{m:'specter',el:'water',reg:'s',pow:1.6},{m:'golem',el:'fire',reg:'e',pow:2.8}]};
// can this student (or, on the teacher's page, a student) get into the Realm now?
const rlSiteOn=()=>rlCfg().on&&rl3dOn()&&(ui.mode==='student'?!rlPaused():!rlCfg().maint);
// how he looks there, for the card on the Play page
const rlSitePic=k=>`<img class="sb-pic" src="art/site-boss-${k}.webp" alt="${esc(BOSSES[k].n)}">`;
const rlSiteGo=()=>{const b=rlUI().b;return b&&b.ctx.site?b.ctx.site:null};
const rlSiteLeft=c=>{const b=c.g.mode==='raid'?bossOf(c.cid):null;return c.g.mode==='raid'?(b&&b.id===c.bid?(b.active?b.hp:0):null):c.g.hp};   // null: the teacher took the boss away

/* ---------- the fighters ---------- */
// the student's own team at the one level, filled up with borrowed champions. They keep their looks
function rlSiteTeam(p){const own=p.team.filter(id=>p.heroes[id]&&RL_H[id]).slice(0,4),q={...p,heroes:{...p.heroes}},more=[...new Set([...RL_STARTERS,...RL_HEROES.map(h=>h.id)])].filter(id=>!own.includes(id)&&RL_H[id]).slice(0,4-own.length);
  const t={heroes:{}};for(const id of more)rlAddHero(t,id);
  return[...own,...more].map(id=>{const lv=own.includes(id)?p.heroes[id].lv:RLSB.lv;q.heroes[id]={...(own.includes(id)?p.heroes[id]:t.heroes[id]),lv:RLSB.lv};const u=rlHeroUnit(q,id);if(!own.includes(id))u.stats={...u.stats,hp:Math.round(u.stats.hp*RLSB.lend)};return{...u,lv,name:crName(id,lv)}})}
function rlSiteBoss(k){const W=RLSB.who[k]||RLSB.who[0],u=rlMonUnit(W.m,W.el,RLSB.lv,{boss:true,name:BOSSES[k].n});return{...u,warns:true,sk:u.sk.map(s=>s.m>0?{...s,m:s.m*W.pow}:s)}}

/* ---------- going in ---------- */
async function rlSiteStart(mode){const s=S(ui.sId);if(!s)return;const cb=mode==='raid'?bossOf(s.classId):null;if(mode==='raid'&&(!cb||!cb.active))return render();
  const R=rlUI();leaveGame();ui.sTab='realm';
  if(R.b){render();if(!R.b.ctx.site)toast('Finish this battle first, then fight the boss.');return}
  const k=cb?cb.k:R_SITE(),door=rlSiteDoor(BOSSES[k].n);if(!R.v)R.v='world';
  const p=await rlLoad(s.id);if(ui.sId!==s.id||ui.mode!=='student'||R.b)return door();
  const now=cb&&bossOf(s.classId);if(cb&&(!now||!now.active)){ui.sTab='play';door();return render()}
  const hp=cb?now.hp:MODES.boss.hp,max=cb?now.max:hp,W=RLSB.who[k]||RLSB.who[0];
  const c={k,cid:s.classId,bid:cb?cb.id:null,max,wait:0,g:{mode,hp,lives:1,streak:0,best:0,correct:0,total:0,earned:0,dealt:0,capped:false,over:null}};
  rlStartBattle(s,p,{site:c,title:BOSSES[k].n,el:W.el,reg:W.reg,kind:'boss',lv:RLSB.lv},rlSiteTeam(p),[[rlSiteBoss(k)]]);
  rlSiteHp(c);rlbSync();door()}
const R_SITE=()=>R(0,BOSSES.length-1);
// the way in: a gate that closes over the page and opens again when the fighters stand there
function rlSiteDoor(name){document.getElementById('rl-gate')?.remove();const d=document.createElement('div');d.id='rl-gate';d.setAttribute('role','status');d.innerHTML=`<i></i><p>Into the Realm</p><b>${esc(name)}</b>`;document.body.append(d);const t0=performance.now();let gone=false;
  const out=()=>{if(gone)return;gone=true;d.classList.add('out');setTimeout(()=>d.remove(),STILL?0:650)};setTimeout(out,15e3);
  return async()=>{await new Promise(r=>setTimeout(r,60));for(let r;r!==rlbReady;){r=rlbReady;await r}setTimeout(out,Math.max(0,(STILL?300:1100)-(performance.now()-t0)))}}
// a new student has no Realm yet, but can fight
const _sRealmSb=sRealm;sRealm=function(s){const p=RLS.cache[s.id];return rlSiteGo()&&p&&!rlPaused()?rlBattleShell(s,p):_sRealmSb(s)};
const _rlShellSb=rlBattleShell;rlBattleShell=function(s,p){const h=_rlShellSb(s,p);return rlSiteGo()?h.replace('class="rlb"','class="rlb site"').replace('>Retreat<','>Leave<'):h};
// another page of the site: the fight is over. The hits so far are already counted
const _rl3dSyncSb=rl3dSync;rl3dSync=function(){if(rlSiteGo()&&!(ui.mode==='student'&&ui.sTab==='realm'))rlUI().b=null;_rl3dSyncSb()};

/* ---------- the boss's health ---------- */
// wait: hits that are counted but whose blow hasn't landed yet
function rlSiteHp(c){const b=rlUI().b,X=b.B.side[1][0],n=rlSiteLeft(c);if(n==null)return;X.maxHp=c.max*RLSB.hit;X.hp=Math.min(c.max,n+c.wait)*RLSB.hit;if(!c.done){X.hp=Math.max(1,X.hp);X.alive=true}}
// the engine works with a boss of normal size, and what it does to him is left out: only answers count
function rlSiteEngine(B,f){const c=B.opt.site,X=B.side[1][0],h=[X.hp,X.maxHp];X.maxHp=X.stats.hp;X.hp=1e6;const r=f(),ev=r.ev||r;[X.hp,X.maxHp]=h;X.alive=true;
  const L=ev.filter(e=>!(e.u===X.uid&&(['hit','heal','die','ptick','rope','toxic','det'].includes(e.k))));ev.length=0;ev.push(...L);return r}
const _rlTurnStartSb=rlTurnStart;rlTurnStart=function(B,u){return B.opt.site?rlSiteEngine(B,()=>_rlTurnStartSb(B,u)):_rlTurnStartSb(B,u)};
const _rlActSb=rlAct;rlAct=function(B,u,i,tid,pw){return B.opt.site&&!B._counter?rlSiteEngine(B,()=>_rlActSb(B,u,i,tid,pw)):_rlActSb(B,u,i,tid,pw)};
const _rlStartSb=rlStartBattle;rlStartBattle=function(s,p,ctx,defs,waves,opt){return _rlStartSb(s,p,ctx,defs,waves,ctx.site?{...opt,site:ctx.site}:opt)};
// classmates hit the same boss: called when the class's data changes (raidSync in index.html)
function rlSiteSync(){const c=rlSiteGo(),b=rlUI().b;if(!c||b.res||c.done)return;const n=rlSiteLeft(c);if(n>0){c.g.hp=n;rlSiteHp(c);return rlbSync()}
  if(c.wait)return;   // the student's own last hit is on its way
  b.B.status=n==null?'gone':'win';if(b.math&&!b.math.done){b.math.done=true;b.math=null;return rlbEnd()}if(b.phase==='pick')rlbEnd()}

/* ---------- a turn ---------- */
// every skill asks a question here, the basic one too
const _rlbUseSb=rlbUse;rlbUse=function(i,tid){const c=rlSiteGo();if(!c)return _rlbUseSb(i,tid);const b=rlUI().b,u=b.B.find(b.actor),q=genQuestion((C(c.cid)||{level:2}).level);
  const go=async(pw,ok)=>{if(rlUI().b!==b)return;b.phase='go';b.pick=null;b.math=null;rlbPanel();const X=b.B.side[1][0],ev=rlAct(b.B,u,i,tid,pw),v=c.wait*RLSB.hit;
    if(v){const at=ev.findIndex(e=>e.k==='act')+1,n=u.sk[i].m>0?u.sk[i].h||1:1;c.wait=0;rlSiteHp(c);ev.splice(at,0,...Array.from({length:n},(_,k)=>({k:'hit',u:X.uid,v:Math.round(v*(k+1)/n)-Math.round(v*k/n),hp:X.hp,crit:c.g.lastD>1})))}
    ev.push(...rlAnswerFx(b.B,u,ok));await rlbPlay(ev);if(rlUI().b!==b||c.done)return;if(!v)rlbFloat(X.uid,'No damage','muted');
    const n=rlSiteLeft(c);if(n==null)b.B.status='gone';else if(n<=0)b.B.status='win';if(b.B.status!=='go')rlbEnd();else rlbStep()};
  b.math={q,sk:u.sk[i],i,tid,secs:rlQSecs(q),t0:Date.now(),go};b.phase='math';rlbPanel();
  const tick=()=>{const m=b.math;if(!m||m.done||rlUI().b!==b)return;const left=m.secs-(Date.now()-m.t0)/1000,el=document.getElementById('rlb-mt'),n=document.getElementById('rlb-ms');if(el)el.style.width=Math.max(0,left/m.secs*100)+'%';if(n){const t=String(Math.max(0,Math.ceil(left)));if(n.textContent!==t){n.textContent=t;n.closest('.rlb-mh').dataset.t=t<=5?'low':t<=10?'mid':''}}if(left<=0)rlbAnswer(null);else setTimeout(tick,100)};tick()};
const _rlbAnswerSb=rlbAnswer;rlbAnswer=function(i){const c=rlSiteGo(),b=rlUI().b,m=b&&b.math;if(!c||!m||m.done)return _rlbAnswerSb(i);
  _rlbAnswerSb(i);const s=S(ui.sId),ok=i!=null&&m.q.choices[i]===m.q.answer,cb=c.g.mode==='raid'?bossOf(c.cid):null;
  // the hit is counted at once, and shown when the blow lands
  if(cb&&cb.id!==c.bid)return;score(s,c.g,ok);c.wait=ok?c.g.lastD:0;if(ok&&cb&&cb.hp<=0)finishBoss(cb);save();
  const v=document.querySelector('.rlb-mh .rlb-verdict');if(v)v.textContent=ok?(c.g.lastD>1?`${c.g.streak} in a row: 2 hits!`:'Right! 1 hit'):`${i==null?'Out of time':'Wrong'}: no damage`};
const _rlbPanelSb=rlbPanel;rlbPanel=function(){_rlbPanelSb();const c=rlSiteGo(),b=rlUI().b;if(!c||b.res)return;const n=document.querySelector('.rlb-note');
  if(b.math&&n&&!n.dataset.sb){n.dataset.sb=1;n.innerHTML='<b class="good">Right:</b> 1 hit, or 2 after three in a row. <b class="bad">Wrong:</b> no damage.'}
  if(b.phase==='pick')document.querySelectorAll('#rlb-panel .rlb-sk:not([disabled]):not(.pas) .st').forEach(x=>x.textContent='⚡ Question')};
const _rlbSyncSb=rlbSync;rlbSync=function(){_rlbSyncSb();const c=rlSiteGo(),w=document.getElementById('rlb-wave');if(!c||!w)return;const n=rlSiteLeft(c);w.textContent=n==null?'':` · ${n} ${n===1?'hit':'hits'} left`};

/* ---------- the end ---------- */
const _rlbEndSb=rlbEnd;rlbEnd=async function(){const c=rlSiteGo();if(!c)return _rlbEndSb();if(c.done)return;c.done=true;const b=rlUI().b,s=S(ui.sId),g=c.g,X=b.B.side[1][0],won=b.B.status==='win';b.phase='go';b.actor=null;g.over=won?'win':'lose';
  if(won){X.hp=0;X.alive=false;await rlbPlay([{k:'die',u:X.uid}]);if(rlUI().b!==b)return;if(g.mode!=='raid'){s.wins=(s.wins||0)+1;grant(s,g,MODES.boss.bonus)}}
  save();rlSave(s.id);if(typeof rlSfxEnd==='function')rlSfxEnd(won);
  const cb=g.mode==='raid'?bossOf(c.cid):null,mine=won&&cb&&(cb.dmg||{})[s.id]?cb.reward:0;
  b.res={won,items:[],xp:{},ups:{},site:{coins:g.earned+mine,gone:b.B.status==='gone',again:g.mode==='boss'||!!(cb&&cb.active)}};rlbSync();rlbPanel();const q=document.querySelector('.rlb-top [data-a="rlbQuit"]');if(q)q.textContent='Leave'};
const _rlbResultSb=rlbResult;rlbResult=function(b){const c=b.ctx.site;if(!c)return _rlbResultSb(b);const r=b.res,g=c.g,z=r.site;
  return`<div class="rlb-res"><h2 class="${r.won?'good':'bad'}">${r.won?esc(BOSSES[c.k].n)+' is defeated':z.gone?'The boss is gone':'Your team has fallen'}</h2><p>${z.gone?'Your teacher called it off. ':''}${g.correct} of ${g.total} right · ${g.dealt} ${g.dealt===1?'hit':'hits'}${g.best>=3?` · best streak ${g.best}`:''}</p>
   ${!r.won&&!z.gone&&g.mode==='raid'?'<p class="muted">Your hits still count for the class.</p>':''}<p class="big"><span class="coin num">+${z.coins}</span></p>${g.capped?'<p class="muted">You reached today’s arena coin limit.</p>':''}
   <div class="row" style="justify-content:center">${z.again?`<button class="btn pri" data-a="rlSiteAgain">${r.won?'Fight again':'Jump back in'}</button>`:''}<button class="btn${z.again?'':' pri'}" data-a="rlbQuit">Back to Play</button></div></div>`};
const rlSiteOut=()=>{rlUI().b=null;ui.sTab='play';render()};
const _rlbQuitSb=REALM_ACTIONS.rlbQuit;REALM_ACTIONS.rlbQuit=function(...a){const c=rlSiteGo();if(!c)return _rlbQuitSb(...a);if(rlUI().b.res)return rlSiteOut();
  confirmBox('Leave the fight?',c.g.mode==='raid'?'The hits you landed still count.':'You keep the coins you earned, but not the win bonus.','Leave',()=>{if(rlSiteGo()===c)rlSiteOut()})};
REALM_ACTIONS.rlSiteAgain=()=>{const c=rlSiteGo();if(!c)return;rlUI().b=null;rlSiteStart(c.g.mode)};

(function(){const st=document.createElement('style');st.textContent=`
.rlb.site [data-a="rlbAuto"],.rlb.site .rlb-order{display:none}
.rlb.site .rlboss .rlb-nm{width:max-content;align-self:center}.rlb.site .rlboss .rlb-nm b{max-width:none;overflow:visible}.rlb.site .rlboss .rlb-nm .num{display:none}
.rlb.site .rlb-res h2{font-size:clamp(26px,5vw,44px);line-height:1.1}
#app .sb-pic{display:block;width:100%;aspect-ratio:10/9;object-fit:contain}.boss.down .sb-pic{filter:grayscale(1);opacity:.5}
#rl-gate{position:fixed;inset:0;z-index:90;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;padding:20px;color:#fff;background:#120d1e;clip-path:circle(150% at 50% 50%);animation:rlGateIn .45s ease-out}
#rl-gate i{width:min(46vw,230px);aspect-ratio:1;border-radius:50%;margin-bottom:14px;background:conic-gradient(from 0deg,#b970ff,#4fd0ee,#ffc845,#b970ff);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 74%);mask:radial-gradient(closest-side,transparent 72%,#000 74%);animation:rlGateTurn 1.6s linear infinite}
#rl-gate p{margin:0;font-size:17px;color:#d9d0ea}#rl-gate b{font-size:clamp(28px,6vw,52px);line-height:1.1}
#rl-gate.out{clip-path:circle(0 at 50% 50%);transition:clip-path .6s ease-in}
@keyframes rlGateIn{from{clip-path:circle(0 at 50% 50%)}}@keyframes rlGateTurn{to{transform:rotate(1turn)}}
@media(prefers-reduced-motion:reduce){#rl-gate,#rl-gate i{animation:none}#rl-gate.out{transition:none}}`;document.head.append(st)})();
