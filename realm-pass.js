"use strict";
/* ================================================================
   THE BATTLE PASS: a season is one calendar month with 30 tiers. Playing gives
   stars, and every 80 stars open a tier. Every tier has a reward in both rows, even
   if it is a small one (Albert, Dec 22, 2026).

   Stars: 10 for coming in on a day, 15 for each of the day's three quests
   (RL_DAILY), 75 for each weekly goal (PASS_WEEKLY). A goal that isn't
   finished stays open until the season ends. What a student does counts for
   the oldest week that still needs it, so somebody who was away can catch up.

   Two rows of rewards: free, and the supporter row. A parent pays on Stripe's page
   (supporters.html), Stripe tells the supporters server, and the game asks it with the
   student's code (passAsk). One yes opens the row for the rest of that season.
   While PASS_SERVER is empty nobody is asked about and the row stays locked.

   p.pass = {s: season, x: stars, d: day of the last login star, w: [{goal: count} for each week], got: [tiers collected, a supporter tier as -tier], sup: 1 once the supporter row is open}
   A daily quest carries ps:1 once its stars are paid.
   A season begins at midnight on the 1st, school time, and ends with the month, whatever
   its length. The next one starts by itself: its looks come from realm-passes.js. Season
   202701 is January 2027, the first (PASS_FIRST). The month has four sets of weekly goals,
   on the 1st, 8th, 15th and 22nd, so every month can be finished the same way.
   Loaded after realm-tower.js and realm-roamdoor.js, whose functions it listens to.
   ================================================================ */
const PASS_FIRST=202701,PASS_WEEKS=4,PASS_STEP=80,PASS_LOGIN=10,PASS_DAILY=15,PASS_WEEK=75;
const PASS_WEEKLY=[
 {id:'kill',n:'Defeat monsters',goal:40},
 {id:'boss',n:'Defeat a boss',goal:1},
 {id:'quest',n:'Complete quests or village orders',goal:3},
 {id:'craft',n:'Craft gear',goal:3},
 {id:'gather',n:'Gather materials',goal:30},
 {id:'right',n:'Answer questions right',goal:25}];
// {tier: reward}. A reward is what rlReward understands, or wear (an item of the Locker), piece (a rare gear piece of the newest land), stones or epics (summon stones, see RL_STONES) or mount.
// Every month pays the same. The month's looks fill the tiers of PASS_LOOKAT
const PASS_FREE={
  1:{gold:1000},2:{tomes:1},3:{gold:1000},4:{tomes:1},5:{gems:25},6:{gold:1000},7:{tomes:1},8:{gold:1000},9:{tomes:1},10:{gems:25},
  11:{gold:1000},12:{tomes:1},13:{gold:1000},14:{tomes:1},15:{gems:25},16:{gold:1000},17:{tomes:1},18:{piece:1},19:{tomes:1},20:{gems:25},
  21:{gold:1000},22:{tomes:1},23:{gold:1000},24:{gold:1000},25:{gems:25},26:{gold:1000},27:{tomes:1},28:{gold:1000},29:{epics:1}};
const PASS_PAID={
  2:{gold:1000},4:{tomes:1},5:{stones:1},7:{sk2:1},9:{gold:1000},10:{stones:1},12:{tomes:1},14:{sk3:1},15:{stones:1},
  17:{gold:1000},19:{tomes:1},20:{stones:1},22:{sk4:1},25:{epics:1},26:{gold:1000}};
const passMade={},passId=(slot,T)=>`${slot}-pass-${T.key}`;
// the pass of one month: {n, month, free, paid}, or null for a number that is no month
function passSeason(id){if(passMade[id])return passMade[id];const T=PASS_THEMES[id]||PASS_THEMES[id%100];if(!T||id<PASS_FIRST)return null;
  const wear=q=>({wear:passLook(T,q).id}),at=Object.keys(PASS_LOOKAT);
  return passMade[id]={n:T.n,month:new Date(Date.UTC(id/100|0,id%100-1,1)).toLocaleDateString('en-US',{month:'long',timeZone:'UTC'}),free:{...PASS_FREE,30:wear(T.free)},
    paid:{...PASS_PAID,...Object.fromEntries(T.looks.split(' ').map((q,i)=>[at[i],wear(q)])),1:{wear:passId('ban',T)},8:{wear:passId('ti',T)},21:{wear:passId('fr',T)},30:{mount:T.key,n:passWolf(T)}}}}
const PASS_TOP=30;

/* ---------- the season and the stars ---------- */
// {i: its number, S: the pass, week: 0 to 3, left: days until it ends, today included}, or null before the first
function rlPassNow(){const D=new Date(rlDayN()*864e5),y=D.getUTCFullYear(),m=D.getUTCMonth()+1,d=D.getUTCDate(),i=y*100+m,S=passSeason(i);
  return S&&{i,S,week:Math.min(PASS_WEEKS-1,(d-1)/7|0),left:new Date(Date.UTC(y,m,0)).getUTCDate()-d+1}}
const rlPassPaid=p=>!!(p.pass&&p.pass.sup);
const passTier=P=>Math.min(PASS_TOP,Math.floor(P.x/PASS_STEP));
// a tier of the supporter row goes by its number below zero: -5 is the supporter reward of tier 5
const passR=(S,t)=>t>0?S.free[t]:S.paid[-t];
const passWaits=(P,S)=>[...Object.keys(S.free).map(Number),...P.sup?Object.keys(S.paid).map(t=>-t):[]].filter(t=>Math.abs(t)<=passTier(P)&&!P.got.includes(t)).sort((a,b)=>Math.abs(a)-Math.abs(b)||b-a);
// the student's pass for this season, or null. A season that is over pays what was left lying, by mail
function rlPass(p){const N=rlPassNow(),P=p.pass;
  if(P&&(!N||P.s!==N.i)&&(rlClockSure()||!N)){if(!rlClockSure())return null;passSettle(p,P);p.pass=null;passAt=null}
  else if(P)return P;
  return N?p.pass={s:N.i,x:0,d:0,w:[],got:[]}:null}
function passSettle(p,P){const S=passSeason(P.s),L=S?passWaits(P,S):[];if(!L.length)return;const sum={},more=[];
  for(const t of L){const R=passR(S,t);if(R.wear||R.piece||R.stones||R.epics||R.mount)more.push(...passGive(p,R).map(passName));else for(const k in R)sum[k]=(sum[k]||0)+R[k]}
  rlMailSend(p,{k:'pass'+P.s,n:`${S.n}: rewards you left`,tx:more.length?`Already yours: ${more.join(', ')}.`:'The season is over.',rw:sum})}
function passStars(p,n){const P=rlPass(p);if(P)P.x=Math.min(PASS_TOP*PASS_STEP,P.x+n)}
// the day's first visit, and daily quests that are done
function passDay(p){const P=rlPass(p);if(!P)return false;const d=rlDayN();let on=false;
  if(P.d>d&&rlClockSure())P.d=d;   // this computer's clock was ahead
  if(d>P.d){P.d=d;passStars(p,PASS_LOGIN);on=true}
  for(const q of rlDailies(p).list)if(!q.ps&&q.p>=RL_DAILY.find(x=>x.id===q.id).goal.n){q.ps=1;passStars(p,PASS_DAILY);on=true}
  return on}
function passDo(p,id,n=1){const P=rlPass(p),N=rlPassNow(),G=PASS_WEEKLY.find(g=>g.id===id);if(!P||!N||n<1)return;
  for(let i=0;i<=N.week&&n>0;i++){const W=P.w[i]||(P.w[i]={}),had=W[id]||0,add=Math.min(n,G.goal-had);if(add<=0)continue;W[id]=had+add;n-=add;if(W[id]>=G.goal)passStars(p,PASS_WEEK)}}

/* ---------- what counts ---------- */
const PASS_HEARS={killAny:'kill',craft:'craft',math:'right'};
const _rlQPass=rlQ;
rlQ=function(p,t,o){const open=RL_QUESTS.filter(Q=>p.q[Q.id]&&!p.q[Q.id].done);_rlQPass(p,t,o);
  if(PASS_HEARS[t])passDo(p,PASS_HEARS[t],o&&o.n||1);passDo(p,'quest',open.filter(Q=>p.q[Q.id].done).length);passDay(p)};
const _rlSidePayPass=rlSidePay;
rlSidePay=function(p,k){_rlSidePayPass(p,k);passDo(p,'quest')};
const _rlStoryTickPass=rlStoryTick;
rlStoryTick=function(p){const st=rlSt(p),was=st.main;_rlStoryTickPass(p);if(st.main>was)passDo(p,'quest',st.main-was)};
const _rlOrdFillPass=rlOrdFill;
rlOrdFill=function(p,...a){const c=_rlOrdFillPass(p,...a);if(c)passDo(p,'quest');return c};
// bosses: a land's own, the Tower's, a group boss and a roaming boss
const _rlFinishPass=rlFinish;
rlFinish=function(p,ctx,won,team){const r=_rlFinishPass(p,ctx,won,team);if(won&&(ctx.kind==='boss'||ctx.kind==='tower'&&TW_FLOOR[ctx.floor].b))passDo(p,'boss');return r};
const _rlCoEndPass=rlCoEnd;
rlCoEnd=function(c,m){const was=c.done;_rlCoEndPass(c,m);const b=rlUI().b,me=m.P&&m.P.find(q=>q[0]===c.me);if(!was&&c.done&&b&&b.res&&b.res.won&&!(me&&me[3])){passDo(P_(),'boss');rlSave(ui.sId)}};
const _rlRbPayPass=rlRbPay;
rlRbPay=function(F,m){_rlRbPayPass(F,m);const r=m.rows.find(r=>r.id===(F.live?RLLV.me:'me')),p=RLS.cache[ui.sId];if(m.won&&r&&r.gold&&p){passDo(p,'boss');rlSave(ui.sId)}};
const _rlBridgePass=rl3dBridge;
rl3dBridge=function(){_rlBridgePass();const g=window.__rlWorld.gather;window.__rlWorld.gather=(k,n)=>{const r=g(k,n);if(r.n)passDo(P_(),'gather',r.n);return r}};
setInterval(()=>{const p=ui.mode==='student'&&ui.sTab==='realm'&&P_();if(!p||!p.started||rlUI().b||!passDay(p))return;rlSave(ui.sId);if(rlUI().v==='pass')render()},3000);

/* ---------- supporters ---------- */
// PASS_SERVER, the supporters server, is in realm-passes.js
// a student's code comes from the student's id, so it never changes and nothing has to be stored. It can't be turned back into the id
const SUP_ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',supCodes={};
async function supCode(sid){if(supCodes[sid])return supCodes[sid];
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('orcutt-above supporter '+sid)));
  return supCodes[sid]=[...h.slice(0,8)].map(b=>SUP_ABC[b%32]).join('')}
const passAsked={};
// Cash: the teacher opens the row by hand for one month. settings.supCash = {code: season}, which only the teacher can write
const supSeason=()=>Math.max(PASS_FIRST,(rlPassNow()||{i:0}).i);
const supCash=c=>(state.settings.supCash||{})[c];
// asks again after 10 minutes, or after 20 seconds when the student opens the pass
async function passAsk(sid,open){const p=RLS.cache[sid];if(!PASS_SERVER||!p||!rlPass(p)||p.pass.sup)return;
  const i=p.pass.s,cash=supCash(await supCode(sid))===i;if(!cash&&Date.now()-(passAsked[sid]||0)<(open?2e4:6e5))return;
  passAsked[sid]=Date.now();
  if(!cash)try{const r=await fetch(`${PASS_SERVER}/s/${await supCode(sid)}`);if(!r.ok||(await r.json()).on!==true)return}catch{return}   // no answer: the row stays as it is
  const q=RLS.cache[sid];if(!q||!q.pass||q.pass.s!==i||q.pass.sup)return;
  q.pass.sup=1;rlSave(sid);if(ui.sId===sid&&rlUI().v==='pass'){toast('The supporter row is open!');render()}}
setInterval(()=>{const p=ui.mode==='student'&&ui.sTab==='realm'&&P_();if(p&&p.started&&!rlUI().b)passAsk(ui.sId,rlUI().v==='pass')},5000);
// teacher page, Edit student: the page for this student's parents
const supLink=c=>`${location.origin}/supporters.html#${c}`;
function supRow(sid){if(!PASS_SERVER)return'';supCode(sid).then(c=>{const e=document.getElementById('sup-code');if(e&&e.dataset.s===sid){e.textContent=c;supCashShow(sid,c)}});
  return`<div class="row"><span>Supporter code <b class="num" id="sup-code" data-s="${esc(sid)}">${supCodes[sid]||''}</b></span><button class="btn sm" type="button" data-sup="${esc(sid)}">Copy link for parents</button><button class="btn sm" type="button" id="sup-cash" data-supcash="${esc(sid)}" hidden></button></div>`}
function supCashShow(sid,c){const b=document.getElementById('sup-cash'),i=supSeason(),S=passSeason(i);if(!b||b.dataset.supcash!==sid)return;b.hidden=false;
  const on=supCash(c)===i;b.setAttribute('aria-pressed',on);b.textContent=on?`✓ Cash: ${S.month} is open`:`Paid cash: open ${S.month}`}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-supcash]');if(!b)return;const sid=b.dataset.supcash,c=await supCode(sid),i=supSeason();
  const L={...state.settings.supCash};if(L[c]===i)delete L[c];else L[c]=i;state.settings.supCash=L;save();supCashShow(sid,c)});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-sup]');if(!b)return;const u=supLink(await supCode(b.dataset.sup));try{await navigator.clipboard.writeText(u);toast('Link copied')}catch{prompt('Copy this link',u)}});

/* ---------- rewards ---------- */
const passLand=p=>Object.keys(RL_REG).filter(r=>rlRegOpen(p,r)&&rlFindSet(r)).pop()||'g';
// a look or a wolf the student has from the same month a year before pays this much gold instead
const PASS_AGAIN=1000;
function passGive(p,R){
  if(R.wear&&(S(ui.sId)||{owned:[]}).owned.includes(R.wear)||R.mount&&rlMounts(p).includes(R.mount))return rlReward(p,{gold:PASS_AGAIN});
  if(R.wear){const s=S(ui.sId);if(s&&ITEM[R.wear]){s.owned.push(R.wear);save()}return[{k:'wear',id:R.wear}]}
  if(R.mount){p.mounts=[...rlMounts(p),R.mount];return[{k:'mount',n:R.n}]}
  if(R.piece)return[{k:'gear',g:rlFindPiece(p,passLand(p),{r:'rare'})}];
  return rlReward(p,R)}
const passName=g=>g.k==='mount'?g.n:g.k==='wear'?ITEM[g.id].name:g.k==='gear'?rlGearName(g.g):rlSktK(g.k)?`${g.v} ${rlGotName(g.k,g.v)}`:g.k==='tomes'?rlPlural(g.v,'Experience Tome'):g.v===1?'1 '+g.k.replace(/s$/,''):`${g.v.toLocaleString('en-US')} ${g.k}`;
function passTake(p,t){const P=rlPass(p),N=rlPassNow();if(!P||!N||!passWaits(P,N.S).includes(t))return[];P.got.push(t);return passGive(p,passR(N.S,t))}

/* ---------- the window ---------- */
const passPic=(s,R)=>{
  if(R.mount)return`<img src="models/realm/ride-${R.mount}.webp" alt="">`;
  if(R.piece)return rlGearIcon(6,rlFindSet(passLand(P_())));
  const st=Object.keys(RL_STONES).find(k=>R[k]);const k=Object.keys(R).find(rlSktK);if(st||k)return`<img src="art/items/${st?RL_STONES[st].pic:'skt'+rlSktK(k)}.webp" alt="">`;
  if(!R.wear)return R.gold?'<img src="art/items/coin.webp" alt="">':R.gems?'<img src="art/items/gem.webp" alt="">':'<img src="art/items/tome.webp" alt="">';
  const I=ITEM[R.wear];if(I.slot==='title')return'<span class="ps-title">Title</span>';if(I.slot==='banner')return`<svg viewBox="0 0 200 220" aria-hidden="true">${bannerSVG(I.d,'psb')}</svg>`;if(I.slot==='frame')return`<span class="frame f-${I.d.k}"><span></span></span>`;
  return avatarSVG({...s.equip,[I.slot]:R.wear},true,itemView(I))};
const passSay=R=>R.mount?R.n:R.piece?'Rare gear':R.wear?ITEM[R.wear].name:R.gold?`${R.gold.toLocaleString('en-US')} gold`:R.gems?`${R.gems} gems`:R.stones?rlPlural(R.stones,'summon stone'):R.epics?rlPlural(R.epics,'epic summon stone'):R.tomes?rlPlural(R.tomes,'Experience Tome'):Object.keys(R).filter(rlSktK).map(k=>rlGotName(k,R[k])).join('');
const passStar='<svg class="ps-star" viewBox="0 0 24 24" role="img" aria-label="stars"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.8-6.1-3.3L5.9 21l1.2-6.8-5-4.8 6.9-.9z"/></svg>';
// before the first season: what it is called, when it starts, and the last reward of both rows
function passSoon(s){const S=passSeason(PASS_FIRST),n=Date.UTC(PASS_FIRST/100|0,PASS_FIRST%100-1,1)/864e5-rlDayN();if(!S||n<1)return'<div class="panel"><p class="muted">The next season starts soon.</p></div>';
  const T=PASS_THEMES[PASS_FIRST]||PASS_THEMES[PASS_FIRST%100],top=(R,row)=>`<div class="ps-last"><div>${R.wear?avatarSVG({...s.equip,[ITEM[R.wear].slot]:R.wear},true):passPic(s,R)}</div><b>${esc(passSay(R))}</b><small>${row}, tier ${PASS_TOP}</small></div>`;
  return`<div class="ps-soon" style="--d:${T.colors[0]};--m:${T.colors[1]};--g:${T.colors[3]}"><p>${esc(S.month)}</p><h3>${esc(S.n)}</h3><b class="ps-when">Starts ${n>1?`in <span class="num">${n}</span> days`:'tomorrow'}</b><div class="ps-lasts">${top(S.free[PASS_TOP],'Free')}${top(S.paid[PASS_TOP],'Supporter')}</div></div>`}
function rlPassView(s,p){const N=rlPassNow(),P=rlPass(p);if(!N||!P)return passSoon(s);
  passDay(p);const S=N.S,T=passTier(P),wait=passWaits(P,S),into=P.x-T*PASS_STEP,full=T>=PASS_TOP,paid=rlPassPaid(p);
  const cell=(R,t,free)=>{if(!R)return'<div class="ps-c none"></div>';const k=free?t:-t,got=P.got.includes(k),ready=wait.includes(k);
    return`<div class="ps-c${got?' got':ready?' ready':''}${free||paid?'':' locked'}"><div class="ps-p">${passPic(s,R)}</div><b>${esc(passSay(R))}</b>${got?'<span class="good">✓ Yours</span>':ready?`<button class="btn pri" data-a="rlPassGet" data-v="${k}" aria-label="Collect ${esc(passSay(R))}">Collect</button>`:''}</div>`};
  const goal=(n,v,of,stars)=>rlLine('',esc(n),of>1?`${Math.min(v,of)}/${of}`:v>=of?'':'0/1',{ok:v>=of,pct:v/of})+`<span class="ps-gain">${stars}${passStar}</span>`;
  const row=h=>`<div class="ps-g rl-lns">${h}</div>`,week=i=>PASS_WEEKLY.map(G=>row(goal(G.n,(P.w[i]||{})[G.id]||0,G.goal,PASS_WEEK))).join('');
  const late=Array.from({length:N.week},(_,i)=>i).filter(i=>PASS_WEEKLY.some(G=>((P.w[i]||{})[G.id]||0)<G.goal));
  const lateGoals=i=>PASS_WEEKLY.filter(G=>((P.w[i]||{})[G.id]||0)<G.goal).map(G=>row(goal(G.n,(P.w[i]||{})[G.id]||0,G.goal,PASS_WEEK))).join('');
  return`<div class="ps"><div class="ps-top"><div class="ps-tier"><small>Tier</small><b class="num">${T}</b></div><div class="ps-bar"><h3>${esc(S.month)}: ${esc(S.n)}</h3><div class="bar"><i style="width:${full?100:into/PASS_STEP*100}%"></i></div><span>${full?'All tiers open':`<b class="num">${into}/${PASS_STEP}</b> ${passStar}`}<span class="muted">${rlPlural(N.left,'day')} left</span></span></div>${wait.length>1?'<button class="btn pri" data-a="rlPassAll">Collect all</button>':''}</div>
  <div class="ps-road"><div class="ps-names" aria-hidden="true"><i></i><b>Free</b><b>Supporter</b></div><div class="ps-view"><div class="ps-track" id="ps-track" tabindex="0" role="group" aria-label="Rewards by tier">${Array.from({length:PASS_TOP},(_,i)=>i+1).filter(t=>S.free[t]||S.paid[t]).map(t=>`<div class="ps-col${t<=T?' on':''}" data-t="${t}"><i class="num">${t}</i>${cell(S.free[t],t,true)}${cell(S.paid[t],t,false)}</div>`).join('')}</div>${paid?'':`<div class="ps-shut"><span>${rlMenuIcon('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')}Locked</span></div>`}</div></div>
  <div class="ps-goals"><div class="panel"><h3>Today</h3>${row(goal('Log in',1,1,PASS_LOGIN))}${rlDailies(p).list.map(q=>{const D=RL_DAILY.find(x=>x.id===q.id);return row(goal(D.n,q.p,D.goal.n,PASS_DAILY))}).join('')}</div>
   <div class="panel"><h3>Week ${N.week+1}</h3>${week(N.week)}${late.map(i=>`<h3>Week ${i+1}</h3>${lateGoals(i)}`).join('')}</div></div></div>`}
RL_MENUS.pass={n:'Battle pass',k:'KeyO',i:'<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z"/>',get tile(){return!!rlPassNow()},
  view:rlPassView,sub:(s,p)=>{const P=rlPass(p),N=rlPassNow();if(!P||!N)return'';const n=passWaits(P,N.S).length;return n?`${rlPlural(n,'reward')} to collect`:`Tier ${passTier(P)}`},dot:(s,p)=>{const P=rlPass(p),N=rlPassNow();return!!P&&!!N&&passWaits(P,N.S).length>0}};
function passCollect(L){const p=P_(),got=L.flatMap(t=>passTake(p,t)),sum={};if(!got.length)return;rlSave(ui.sId);for(const g of got)if(g.v)sum[g.k]=(sum[g.k]||0)+g.v;
  toast([...Object.entries(sum).map(([k,v])=>passName({k,v})),...got.filter(g=>!g.v).map(passName)].join(', '));render()}
Object.assign(REALM_ACTIONS,{rlPassGet(d){passCollect([+d.v])},rlPassAll(){const N=rlPassNow(),P=rlPass(P_());if(N&&P)passCollect(passWaits(P,N.S))}});
// Summon stones, one free summon each. k: where the student's own are counted. A plain one has the chances of a summon for gems;
// the rare one has the same chances, but never brings a white or green champion (Albert, Dec 26, 2026; it thanks a student for a real bug);
// the epic one always brings an epic champion or better (Albert, Dec 22, 2026). All count toward the promised legendary.
const RL_STONES={
 stones:{n:'summon stone',pic:'summon'},
 rares:{n:'rare summon stone',pic:'summon-rare',get rates(){return{...rlCfg().rates,least:3}}},
 epics:{n:'epic summon stone',pic:'summon-epic',rates:{3:0,4:80,5:20}}};
const _rlSummonViewPass=rlSummonView;
rlSummonView=function(s,p){const L=Object.keys(RL_STONES).filter(k=>p[k]>0),h=_rlSummonViewPass(s,p);if(!L.length)return h;
  return h.replace('<div class="rates">',`<div class="row">${L.map(k=>{const T=RL_STONES[k];return`<button class="btn pri" data-a="rlSummonStone" data-v="${k}"><img src="art/items/${T.pic}.webp" alt="" style="width:26px;height:26px"> ${T.n[0].toUpperCase()+T.n.slice(1).replace('ummon stone','tone').replace(' summon','')} (${p[k]})</button>`}).join('')}</div>${p.rares>0?'<p class="muted">Rare summon stone: always a rare champion or better.</p>':''}${p.epics>0?`<p class="muted">Epic summon stone: ${RL_STONES.epics.rates[4]}% epic, ${RL_STONES.epics.rates[5]}% legendary.</p>`:''}<div class="rates">`)};
REALM_ACTIONS.rlSummonStone=d=>{const p=P_(),T=RL_STONES[d.v];if(!T||!(p[d.v]>0))return;p[d.v]--;const out=rlSummon(p,1,T.rates);rlQ(p,'summon',{n:1});rlSave(ui.sId);render();rlPull(out)};
// the road opens at the first reward that waits, or at the tier that comes next, and stays put while the window is open
const _rlMenuMountPass=rlMenuMount;
let passAt=null;
rlMenuMount=function(){_rlMenuMountPass();const e=document.getElementById('ps-track');if(!e){passAt=null;return}
  if(passAt==null){const p=P_(),P=rlPass(p),N=rlPassNow(),t=Math.abs(passWaits(P,N.S)[0]||passTier(P)+1),c=[...e.children].find(c=>+c.dataset.t>=t);passAt=c?Math.max(0,c.offsetLeft-e.offsetLeft-12):e.scrollWidth}
  e.scrollLeft=passAt;e.onscroll=()=>{passAt=e.scrollLeft}};

(function(){const e=document.createElement('style');e.textContent=`
.ps-soon{flex:1 0 auto;margin:-18px;padding:28px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;background:radial-gradient(70% 60% at 50% 105%,color-mix(in srgb,var(--g) 55%,transparent),transparent),linear-gradient(var(--d),var(--m) 75%)}.ps-soon p{margin:0;font-size:18px}.ps-soon h3{margin:0;font-size:clamp(34px,5vw,54px);line-height:1}.ps-when{padding:6px 18px;border-radius:999px;background:var(--g);color:var(--d);font-size:18px}
.ps-lasts{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:16px}.ps-last{width:250px;display:grid;justify-items:center;gap:2px;padding:16px 12px;border-radius:16px;background:rgba(11,18,38,.6)}.ps-last>div{height:180px;display:grid;place-items:center;margin-bottom:6px}.ps-last :is(img,svg){height:180px;width:auto;max-width:100%;object-fit:contain}.ps-last b{font-size:17px}.ps-last small{font-size:14px;color:#dfe6ff}
@media(max-height:500px){.ps-soon{margin:-10px;padding:10px;gap:4px}.ps-soon h3{font-size:28px}.ps-lasts{margin-top:6px;gap:10px;flex-wrap:nowrap}.ps-last{width:220px;padding:8px}.ps-last>div,.ps-last :is(img,svg){height:96px}}@media(max-width:700px) and (min-height:501px){.ps-soon{margin:-14px -12px}}@media(max-width:560px){.ps-last{width:150px;padding:12px 8px}.ps-last>div,.ps-last :is(img,svg){height:120px}}
.ps{display:grid;gap:14px}.ps-star{width:20px;height:20px;vertical-align:-4px;fill:#ffd23f}
.ps-top{display:flex;gap:16px;align-items:center;padding:14px 16px;border-radius:14px;background:linear-gradient(100deg,#16243f,#3f3a8c 60%,#1f7a72)}.ps-tier{display:grid;place-items:center;width:74px;height:74px;flex:none;border-radius:50%;background:#0b1226;box-shadow:inset 0 0 0 3px #5ff0c0}.ps-tier small{font-size:13px;margin-bottom:-14px}.ps-tier b{font-size:30px;line-height:1}
.ps-bar{flex:1;min-width:0;display:grid;gap:6px}.ps-bar h3{margin:0;font-size:22px}.ps-bar .bar{height:12px;background:#0b1226}.ps-bar .bar i{background:#5ff0c0}.ps-bar>span{display:flex;gap:6px;align-items:center}.ps-bar .muted{margin-left:auto;color:#dfe6ff}
.ps-road{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px}.ps-names,.ps-col{display:grid;grid-template-rows:26px 158px 158px;gap:8px}.ps-names b{writing-mode:vertical-rl;rotate:180deg;display:grid;place-items:center;padding:0 5px;border-radius:10px;background:rgba(255,255,255,.07);font-size:15px}
.ps-track{position:relative;display:flex;gap:8px;overflow-x:auto;padding-bottom:10px;scrollbar-color:#8f88ad transparent}.ps-track:focus-visible{outline:2px solid #fff;outline-offset:3px}.ps-col{flex:0 0 118px}.ps-col>i{display:grid;place-items:center;font-style:normal;font-weight:700;border-radius:8px;background:rgba(255,255,255,.08)}.ps-col.on>i{background:#5ff0c0;color:#0b1226}
.ps-c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;border-radius:12px;background:rgba(255,255,255,.07);text-align:center;min-width:0}.ps-c.none{background:rgba(255,255,255,.025)}.ps-c.ready{background:rgba(95,240,192,.2)}.ps-c.got{opacity:.6}
.ps-c b{font-size:14px;line-height:1.2}.ps-c>.btn{margin-top:auto;width:100%;min-height:34px;padding:4px}.ps-c>span{margin-top:auto;font-size:14px}.ps-p{height:72px;width:100%;display:grid;place-items:center}.ps-p .rl-gi{width:68px;margin:0;transform:none}.ps-p img,.ps-p svg{max-width:100%;height:68px;width:auto;object-fit:contain}.ps-c.locked{background:rgba(138,108,240,.13)}
.ps-view{position:relative;min-width:0}.ps-shut{position:absolute;left:0;right:0;top:200px;height:158px;display:flex;align-items:flex-end;border-radius:12px;overflow:hidden;background:rgba(11,18,38,.28);pointer-events:none}.ps-shut span{display:flex;gap:8px;align-items:center;justify-content:center;width:100%;height:38px;background:rgba(255,255,255,.2);color:#fff;font:400 20px/1 var(--display);letter-spacing:.08em;text-transform:uppercase}.ps-shut .rlm-i{width:22px;height:22px}
.ps-title{padding:6px 12px;border-radius:8px;background:#16243f;color:#5ff0c0;font-weight:700}.ps-p .frame{display:block;width:56px;height:62px}.ps-p .frame>span{display:block;width:100%;height:100%}
.ps-goals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}.ps-goals h3{margin:0 0 8px}.ps-g+h3{margin-top:16px}.ps-g{display:grid;grid-template-columns:minmax(0,1fr) 72px;gap:8px;margin-bottom:6px}.ps-g>.ps-gain{gap:4px;justify-content:center;font-weight:700}.ps-g .ps-star{width:20px;height:20px}
@media(max-width:760px){.ps-goals{grid-template-columns:minmax(0,1fr)}.ps-top{flex-wrap:wrap}.ps-top>.btn{width:100%}.ps-tier{width:60px;height:60px}.ps-tier small{margin-bottom:-10px}.ps-tier b{font-size:24px}.ps-col{flex-basis:104px}}`;document.head.appendChild(e)})();
