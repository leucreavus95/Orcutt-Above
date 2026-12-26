"use strict";
/* ================================================================
   REALM ENGINE: progression, gear, summoning, battles, quests, arena.
   Battle logic is pure (no DOM) so it can be tested headless.
   ================================================================ */
// the settings (RL_SET_DEFAULT, rlCfg) are in realm-load.js, because the whole site reads them
const rlRand=a=>a[Math.floor(Math.random()*a.length)];
const rlClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rlSeed(str){let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// The Realm's calendar: school time (Pacific). A day begins at midnight, a week on Monday at midnight. The time is the server's once
// the class connection knows it (live.js), so a computer with a wrong clock still changes days with everybody else.
const rlClockSure=()=>typeof DUEL!=='undefined'&&!!DUEL.toffKnown;
const rlNow=()=>Date.now()+(rlClockSure()?DUEL.toff:0);
const RL_CAL=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
let rlDayMemo=[0,null];
const rlDayParts=()=>{const t=rlNow(),m=Math.floor(t/60000);if(rlDayMemo[0]!==m)rlDayMemo=[m,RL_CAL.format(t).split('-').map(Number)];return rlDayMemo[1]};
const rlDay=()=>rlDayParts().join('-');
const rlDayN=()=>{const[y,m,d]=rlDayParts();return Date.UTC(y,m-1,d)/864e5};   // days since 1970
const rlWeek=()=>Math.floor((rlDayN()+3)/7);

/* ---------- profile ---------- */
function rlNew(){return{v:2,started:false,heroes:{},gear:[],gid:1,gold:2000,stones:0,energy:60,eT:Date.now(),tomes:2,skt:{},sv:1,pos:'g0',seen:{g0:1},vis:{g0:1},clr:{},chests:{},shr:{},q:{},daily:null,team:[],pity:0,pulls:0,tower:0,kills:{},math:{ok:0,tot:0},log:[],mat:{},store:{},home:{plot:null,until:0,house:null,store:[],own:{},put:'',plans:[]},made:0,pin:null,bench:null,cut:{},mail:[]}}
function rlMigrate(p){if(!p||typeof p!=='object'||p.v!==2)return null; // v2: element-free Realm, older saves start fresh
  // Dec 2026: stars only show rarity, st is the stage (1 to 3, one for each copy) and Skill Tomes took the place of essence. The stage starts from the look they had
  if(!p.sv){for(const id in {...p.heroes,...p.shelf}){const h=(p.heroes||{})[id]||p.shelf[id];h.st=h.lv>=25?3:h.lv>=10?2:1;h.lv=Math.min(h.lv,50);h.xp=0}delete p.ess}
  const d=rlNew();for(const k in d)if(p[k]===undefined)p[k]=d[k];
  // white summon stones took the place of gems (Albert, Dec 26, 2026): 100 gems called one champion, so every 100, or part of it, is one stone. p.g0: how many gems there were
  if(p.gems!==undefined){const n=Math.max(0,+p.gems||0),st=rw=>{if(rw&&rw.gems!==undefined){const v=Math.round(rw.gems/100);if(v)rw.stones=(rw.stones||0)+v;delete rw.gems}};
    p.g0=(p.g0||0)+n;p.stones+=Math.ceil(n/100);delete p.gems;(p.mail||[]).forEach(m=>st(m.rw));Object.values((p.st||{}).box||{}).forEach(st)}
  if(!p.sq){(p.gear||[]).forEach(g=>(g.sub||[]).forEach(q=>{if(q[0]==='hp')q[1]=Math.max(1,Math.round(q[1]/RL_SQ));else if(q[0]==='atk'||q[0]==='def')q[1]=Math.max(1,Math.round(q[1]/RL_SQ))}));p.sq=1}
  if(p.ref){for(const k in p.ref)p.store[k]=(p.store[k]||0)+p.ref[k]*3;delete p.ref} // refined materials (Dec 2026) count as the raw ones they were made from
  for(const id in p.heroes){const h=p.heroes[id];h.g=Array.isArray(h.g)?h.g:[];while(h.g.length<12)h.g.push(0)} // 12 gear places (saves from before had 6)
  // upgrades went up to +12 until Dec 2026: those pieces are +10 now, and the gold for the levels above it comes back
  for(const g of p.gear)while(g.lv>RL_UPMAX){g.lv--;p.gold+=rlUpCost(g)}
  return p}
function rlGiftHero(p,g){const[id,f]=String(g).split('@');if(!RL_H[id])return null;const want=rlClamp((+f||0)+1,1,3);
  // a champion they have already gets the stage the teacher picked, or counts as one more copy
  if(!rlAddHero(p,id)&&p.heroes[id].st>=want)rlCopy(p,id);
  const h=p.heroes[id];h.st=Math.max(h.st,want);return crName(id,h.st)}
function rlAddHero(p,id){if(p.heroes[id])return false;p.heroes[id]={lv:1,xp:0,st:1,sk:[1,1,1],g:Array(12).fill(0)};return true}

/* ---------- storage: one document per student ---------- */
const RLS={cache:{},timers:{},busy:{},again:{},job:{},bad:{},unsure:{},held:{},paid:false};   // held: a trade or a step is on its way (rlSafe). unsure: it was sent, and the line broke before the answer
// Fails when the save can't be read: a new, empty one in its place would soon be written over the real one.
// again: read it even if this page has a copy (that one stays if it fails, or if this page still has something of its own to save)
function rlLoad(sid,again){
  if(RLS.cache[sid]&&!again)return Promise.resolve(RLS.cache[sid]);
  return RLS.job[sid]||(RLS.job[sid]=(async()=>{const old=RLS.cache[sid];let d=null;
    if(store.db){const sn=await store.db.doc('realm/'+sid).get();if(sn.exists)d=JSON.parse(JSON.stringify(sn.data()))}
    else if(store.kind==='local'){const raw=localStorage.getItem('clutch-realm-'+sid);if(raw)try{d=JSON.parse(raw)}catch(e){}}
    if(RLS.cache[sid]&&(RLS.cache[sid]!==old||rlOwes(sid)))return RLS.cache[sid];
    return RLS.cache[sid]=rlMigrate(d)||{...rlNew(),...d&&d.tn&&{tn:d.tn,tk:d.tk}}})().then(p=>{delete RLS.bad[sid];return p},e=>{console.warn('Realm save not read',e);RLS.bad[sid]=true;throw e}).finally(()=>{delete RLS.job[sid]}));
}
// something this page changed is still on its way to the database
const rlOwes=sid=>!!(RLS.timers[sid]||RLS.busy[sid]);
// the teacher comes to a student's Realm: the student may have played on since this page read the save, so it is read again
function rlForget(sid){if(RLS.busy[sid]||ui.rl&&ui.rl.b)return;if(RLS.timers[sid])rlFlush(sid);delete RLS.cache[sid];delete RLS.bad[sid]}
// admin mode (realm-admin.js): the test account on this page has it switched on. Never true for anyone else
const rlAdOn=()=>{const p=RLS.cache[ui.sId];return!!(p&&p.adm)&&rlTestAccount(ui.sId)};
// Something won (RLS.paid, set by rlReward and rlFinish) is stored right away, because students close the page as soon as they have seen it.
// All else waits a moment, so that many small steps are one save. What the same step still changes after a win goes out with that second one
function rlSave(sid){if(RLS.paid)rlFlush(sid);clearTimeout(RLS.timers[sid]);RLS.timers[sid]=setTimeout(()=>rlFlush(sid),700)}
// the page is closed or put away: what still waits goes out now, like the rest of the student's record (index.html)
if(typeof window!=='undefined'&&window.addEventListener){const now=()=>{for(const sid in RLS.timers)rlFlush(sid)};
  addEventListener('beforeunload',now);addEventListener('pagehide',now);document.addEventListener('visibilitychange',()=>{if(document.hidden)now()})}
async function rlFlush(sid){
  clearTimeout(RLS.timers[sid]);delete RLS.timers[sid];RLS.paid=false;
  const p=RLS.cache[sid];if(!p)return;
  if(RLS.busy[sid]){RLS.again[sid]=true;return}
  RLS.busy[sid]=true;
  try{const body=JSON.parse(JSON.stringify(p));if(store.db)await store.db.doc('realm/'+sid).set(body);else if(store.kind==='local')localStorage.setItem('clutch-realm-'+sid,JSON.stringify(body))}
  catch(e){if(!(e&&e.code==='permission-denied'&&typeof rlMkStale==='function'&&await rlMkStale(sid))&&typeof setStatus==='function')setStatus('error')}
  RLS.busy[sid]=false;if(RLS.again[sid]){RLS.again[sid]=false;rlFlush(sid)}
}

/* ---------- energy ---------- */
function rlEnergy(p){const c=rlCfg();if(!c.energy)return Infinity;const step=c.energyMin*60000;if(p.energy>=c.energyMax){p.eT=Date.now();return p.energy}
  const n=Math.floor((Date.now()-p.eT)/step);if(n>0){p.energy=Math.min(c.energyMax,p.energy+n);p.eT+=n*step;if(p.energy>=c.energyMax)p.eT=Date.now()}return p.energy}
function rlEnergyNext(p){const c=rlCfg();if(!c.energy||p.energy>=c.energyMax)return 0;return Math.max(0,c.energyMin*60000-(Date.now()-p.eT))}
const RL_COST={battle:4,elite:6,boss:8,dungeon:6,tower:0,arena:0};

/* ---------- levels ---------- */
// everyone stops at 50. Only mythical champions (6 stars, planned) go on to 60 (Albert, Dec 23, 2026)
const rlMaxLv=id=>RL_H[id]&&RL_H[id].r>=6?60:50;
// 50 Experience Tomes take a champion from level 1 to 50: the first one gives three levels, the last ones a bit more than half of one
const rlXpNeed=lv=>lv>1?270+lv*30:200,RL_TOME=1000;
function rlUseTome(p,id){return{xp:RL_TOME,ups:rlGiveXp(p,id,RL_TOME)}}
function rlGiveXp(p,id,xp){const h=p.heroes[id];if(!h)return 0;let ups=0;const mx=rlMaxLv(id);if(h.lv>=mx)return 0;h.xp+=xp;while(h.lv<mx&&h.xp>=rlXpNeed(h.lv)){h.xp-=rlXpNeed(h.lv);h.lv++;ups++}if(h.lv>=mx)h.xp=0;return ups}

/* ---------- stages and Skill Tomes (Albert, Dec 23, 2026) ----------
   st, the stage: 1 when a champion is first summoned, 2 with the first copy, 3 with the second. Each stage gives +10% health, attack and
   defense, and an add-on: stage 2 to the second skill, stage 3 to the third.
   A Skill Tome makes one skill 10% stronger, up to 5 tomes a skill. h.sk counts from 1, so 6 is full.
   Tomes have the colors of the rarities. One of a higher color works on a lower champion, never the other way round. p.skt = {rarity: how many} */
const RL_STAGES=3,RL_SKT=5,RL_SKTN=['','White','Green','Blue','Purple','Orange'],RL_SKTFOR=['','common','uncommon','rare','epic','legendary'];
const rlSkMax=(h,i)=>RL_H[h]&&RL_H[h].sk[i].pas?1:RL_SKT+1;
const rlSktHave=(p,r)=>(p.skt&&p.skt[r])||0,rlSktGive=(p,r,n)=>{(p.skt=p.skt||{})[r]=rlSktHave(p,r)+n};
// the tomes that work on this champion, its own color first
const rlSktFor=(p,id)=>[1,2,3,4,5].filter(r=>r>=Math.min(5,RL_H[id].r)&&rlSktHave(p,r)>0);
function rlUseSkt(p,id,i,r){const h=p.heroes[id];if(!h||h.sk[i]>=rlSkMax(id,i)||!rlSktFor(p,id).includes(+r))return false;p.skt[r]--;h.sk[i]++;return true}
// one more copy of a champion they own: the next stage, or a Skill Tome in its color once it is at the last one
function rlCopy(p,id){const h=p.heroes[id];if(h.st<RL_STAGES){h.st++;return'stage'}rlSktGive(p,Math.min(5,RL_H[id].r),1);return'tome'}
// what the first win at a place gives, white to orange. The whole story: 35 white, 30 green, 24 blue, 12 purple, 5 orange
const RL_SKTAT={g1:[2],g2:[1,1],g4:[2,1],g7:[1,1],g6:[1,0,1],g8:[1,1],e0:[1,1],e1:[2],e3:[1,1],e7:[1,1],e6:[1,1,1],e8:[1,1,1],
  t0:[1,1],t2:[1,1],t4:[1,1],t7:[1,1,1],t6:[1,1,1],t8:[1,0,1,1],l0:[1,1],l1:[1,1],l4:[1,1,1],l7:[1,1,1],l6:[1,1,1,1],l8:[0,0,1,1],
  d0:[1,1],d2:[1,1],d4:[1,1,1],d7:[1,1,1],d6:[0,0,1,1],d8:[0,0,1,1,1],s0:[1,1],s1:[1,1,1],s4:[1,1,1],s7:[0,1,1,1],s6:[0,0,1,1],s8:[0,0,1,1,1],
  a0:[1,1],a1:[1,1,1],a4:[0,1,1,1],a7:[0,0,1,1],a9:[0,0,1,1,1],a8:[0,0,1,1,2]};
const rlSktRw=id=>Object.fromEntries((RL_SKTAT[id]||[]).map((n,i)=>['sk'+(i+1),n]).filter(x=>x[1]));
// one tome for winning a labyrinth or a boss again: the colors get better land by land, orange stays rare
const RL_SKTODDS={g:[65,32,3,0,0],e:[58,34,8,0,0],t:[52,34,12,2,0],l:[44,34,17,5,0],d:[44,34,17,5,0],s:[36,33,21,9,1],a:[30,30,24,13,3]};
function rlSktRoll(land){let x=Math.random()*100,r=1;for(const v of RL_SKTODDS[land]||RL_SKTODDS.g){if((x-=v)<0)break;r++}return Math.min(5,r)}
// the add-ons. s: the line students read, fx: effects like a skill's own. They come last, so Ren's new burn isn't set off by the same bolt
const RL_ADDON={
  fox:[{s:'Burns again, 2 turns',fx:[['burn',2,100]]},{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]}],
  turtle:[{s:'Slows all enemies, 1 turn',fx:[['slow',1,100]]},{s:'Heals the team 10%',fx:[['team','healT',10]]}],
  ram:[{s:'Target takes 25% more damage, 2 turns',fx:[['mark',2,100]]},{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]}],
  moth:[{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]},{s:'Can’t be targeted, 1 turn',fx:[['self','veil',1]]}],
  tree:[{s:'Heals the team 8%',fx:[['team','healT',8]]},{s:'Blocks debuffs, 1 turn',fx:[['team','immune',1]]}],
  bug:[{s:'40% Slow, 2 turns',fx:[['slow',2,40]]},{s:'50% DEF Break, 2 turns',fx:[['defBreak',2,50]]}],
  bell:[{s:'Delays the target',fx:[['atbDown',25,100]]},{s:'Heals the team 12%',fx:[['team','healT',12]]}],
  ice:[{s:'40% DEF Break, 1 turn',fx:[['defBreak',1,40]]},{s:'Team heals each turn, 2 turns',fx:[['team','regen',2]]}],
  mole:[{s:'Slow, 2 turns',fx:[['slow',2,100]]},{s:'Digby takes 25% less damage, 2 turns',fx:[['self','bulwark',2]]}],
  wick:[{s:'ATK Break, 2 turns',fx:[['atkBreak',2,100]]},{s:'Slows all enemies, 1 turn',fx:[['slow',1,100]]}],
  thun:[{s:'Next turn comes sooner',fx:[['self','atb',20]]},{s:'30% Stun, 1 turn',fx:[['stun',1,30]]}],
  phx:[{s:'Heals Solenne 10%',fx:[['self','healT',10]]},{s:'Heals the team 10%',fx:[['team','healT',10]]}],
  glass:[{s:'ATK Break, 2 turns',fx:[['atkBreak',2,100]]},{s:'40% Blind, 2 turns',fx:[['blind',2,40]]}],
  crab:[{s:'Shields Brakk, 2 turns',fx:[['self','shield',12,2]]},{s:'Taunt, 2 turns',fx:[['taunt',2,100]]}],
  beav:[{s:'DEF Break, 2 turns',fx:[['defBreak',2,100]]},{s:'Team heals next turn',fx:[['team','regen',1]]}],
  lynx:[{s:'30% Slow, 2 turns',fx:[['slow',2,30]]},{s:'DEF Break, 2 turns',fx:[['defBreak',2,100]]}],
  crane:[{s:'Next turn comes sooner',fx:[['self','atb',20]]},{s:'Removes 1 buff',fx:[['strip',1]]}],
  tort:[{s:'Shields Garrow, 2 turns',fx:[['self','shield',12,2]]},{s:'50% Stun, 1 turn',fx:[['stun',1,50]]}],
  shroom:[{s:'Delays the target',fx:[['atbDown',25,100]]},{s:'Team heals each turn, 2 turns',fx:[['team','regen',2]]}],
  herb:[{s:'Heals the team 8%',fx:[['team','healT',8]]},{s:'DEF Up for the team, 2 turns',fx:[['team','defUp',2]]}],
  stag:[{s:'Heals the team 6%',fx:[['team','healT',6]]},{s:'50% chance to slow all enemies, 1 turn',fx:[['slow',1,50]]}],
  lance:[{s:'40% ATK Break, 2 turns',fx:[['atkBreak',2,40]]},{s:'50% Stun, 1 turn',fx:[['stun',1,50]]}],
  med:[{s:'ATK Up for the team, 2 turns',fx:[['team','atkUp',2]]},{s:'Heals the team 10%',fx:[['team','healT',10]]}],
  pan:[{s:'DEF Up, 2 turns',fx:[['self','defUp',2]]},{s:'Kestran takes 25% less damage, 2 turns',fx:[['self','bulwark',2]]}],
  sal:[{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]},{s:'50% chance: enemies take 25% more damage, 1 turn',fx:[['mark',1,50]]}],
  raven:[{s:'Removes 1 buff',fx:[['strip',1]]},{s:'ATK Up for the team, 2 turns',fx:[['team','atkUp',2]]}],
  star:[{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]},{s:'Next turn comes sooner',fx:[['self','atb',25]]}],
  frowl:[{s:'40% chance to slow all enemies, 1 turn',fx:[['slow',1,40]]},{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]}],
  jack:[{s:'Next turn comes sooner',fx:[['self','atb',20]]},{s:'50% chance: enemies take 25% more damage, 1 turn',fx:[['mark',1,50]]}],
  flag:[{s:'ATK Break, 2 turns',fx:[['atkBreak',2,100]]},{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]}],
  deer:[{s:'DEF Up for the team, 2 turns',fx:[['team','defUp',2]]},{s:'Team heals each turn, 2 turns',fx:[['team','regen',2]]}],
  marsh:[{s:'Delays the target',fx:[['atbDown',25,100]]},{s:'40% DEF Break, 2 turns',fx:[['defBreak',2,40]]}],
  otter:[{s:'Heals the team 8%',fx:[['team','healT',8]]},{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]}],
  badger:[{s:'ATK Up for the team, 2 turns',fx:[['team','atkUp',2]]},{s:'Heals the team 8%',fx:[['team','healT',8]]}],
  cham:[{s:'50% Blind, 2 turns',fx:[['blind',2,50]]},{s:'Next turn comes sooner',fx:[['self','atb',20]]}],
  chain:[{s:'ATK Up, 2 turns',fx:[['self','atkUp',2]]},{s:'40% DEF Break, 2 turns',fx:[['defBreak',2,40]]}],
  boar:[{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]},{s:'DEF Up for the team, 2 turns',fx:[['team','defUp',2]]}],
  sab:[{s:'Next turn comes sooner',fx:[['self','atb',25]]},{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]}],
  ray:[{s:'30% DEF Break, 2 turns',fx:[['defBreak',2,30]]},{s:'Heals the team 8%',fx:[['team','healT',8]]}],
  drum:[{s:'Next turn comes sooner',fx:[['self','atb',20]]},{s:'ATK Up for the team, 2 turns',fx:[['team','atkUp',2]]}],
  bow:[{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]},{s:'40% chance: enemies take 25% more damage, 1 turn',fx:[['mark',1,40]]}],
  panda:[{s:'Next turn comes sooner for the team',fx:[['team','atb',12]]},{s:'40% DEF Break, 1 turn',fx:[['defBreak',1,40]]}]};
// a champion's skills at a stage, add-ons included
function rlStageSk(id,st){const A=RL_ADDON[id],K=RL_H[id].sk;return!A||!(st>1)?K:K.map((k,i)=>i&&st>i&&A[i-1]?{...k,add:A[i-1]}:k)}

/* ---------- stats ---------- */
const RL_SQ=10,rlR1=v=>Math.round(v*10)/10;
const RL_ROLEB={atk:[520,72,40,18,70,0,15],def:[590,50,68,15,50,0,25],sup:[580,56,50,15,50,15,20],hp:[770,52,52,15,50,0,25]};
function rlBaseStats(id,lv,st){
  const h=RL_H[id],b=RL_ROLEB[h.role],rm=[1,1,1,1,1.1,1.22][h.r],g=(1+.09*(lv-1))*Math.pow(1.1,rlClamp(st||1,1,RL_STAGES)-1)*rm;
  return{hp:Math.round(b[0]*g/RL_SQ),atk:rlR1(b[1]*g/RL_SQ),def:rlR1(b[2]*g/RL_SQ),spd:h.spd,cr:b[3],cd:b[4],acc:b[5],res:b[6],steal:0};
}
const RL_FDK=.8;                                     // found gear is a fifth weaker
// every piece goes from +0 to +10. What each level is worth, counted in steps of the main stat: past +5 they are hard to get, so they give more
const RL_UPMAX=10,RL_UPSTEP=[0,1,2,3,4,5,6.5,8.5,11,14,18],rlGearMax=()=>RL_UPMAX;
// a crafted battle piece from the third land on has a stronger main stat than the first two lands' pieces, so making one is a step up from what the
// student wears (Albert, Dec 25, 2026: "Do both"). The same for all of those lands: a careful crafter wins about one fight in ten more
const RL_CRAFTK=1.8,rlCraftK=set=>{const r=RL_SETS[set].reg;return r&&r!=='g'&&r!=='e'?RL_CRAFTK:1};
function rlGearVal(g){const m=RL_GSTAT[g.m],bg=RL_SLOTS[g.s].bg,fd=RL_SETS[g.set].find,v=(m.main[0]+m.main[1]*RL_UPSTEP[Math.min(RL_UPMAX,g.lv)]*(bg?RL_BGK:1))*(fd?RL_FDK:1)*rlCraftK(g.set);if((bg||fd)&&g.m!=='hp')return Math.round(v*10)/10;return['hp','atk','def'].includes(g.m)?Math.round(v):Math.round(v*10)/10}
function rlHeroStats(p,id,extra){
  const h=p.heroes[id],s=rlBaseStats(id,h.lv,h.st),flat={hp:0,atk:0,def:0,spd:0,cr:0,cd:0,acc:0,res:0},pct={hp:0,atk:0,def:0,spd:0},sets={};
  const add=(k,v)=>{if(k==='hpP')pct.hp+=v;else if(k==='atkP')pct.atk+=v;else if(k==='defP')pct.def+=v;else if(k==='spdP')pct.spd+=v;else if(k==='steal')s.steal+=v;else flat[k]+=v};
  (h.g||[]).forEach(gid=>{const g=gid&&p.gear.find(x=>x.i===gid);if(!g)return;add(g.m,rlGearVal(g));g.sub.forEach(q=>add(q[0],q[1]));sets[g.set]=(sets[g.set]||0)+1});
  for(const k in sets){const S=RL_SETS[k];if(!S)continue;if(S.find){if(sets[k]>=2)for(const b in S.b)add(b,S.b[b]);if(sets[k]>=4)for(const b in S.b4)add(b,S.b4[b]);continue}const n=S.reg?(sets[k]>=S.pcs?1:0):Math.floor(sets[k]/S.pcs);for(let i=0;i<n;i++)for(const b in S.b)add(b,S.b[b])}
  for(const nid in p.shr){const n=RL_N[nid];if(n&&n.buff)add(n.buff[0],n.buff[1])}
  if(extra)for(const k in extra)add(k,extra[k]);
  const out={hp:Math.round(s.hp*(1+pct.hp/100)+flat.hp),atk:rlR1(s.atk*(1+pct.atk/100)+flat.atk),def:rlR1(s.def*(1+pct.def/100)+flat.def),spd:Math.round(s.spd*(1+pct.spd/100)+flat.spd),cr:Math.min(100,s.cr+flat.cr),cd:s.cd+flat.cd,acc:s.acc+flat.acc,res:Math.min(100,s.res+flat.res),steal:s.steal};
  out.sets=Object.keys(sets).filter(k=>RL_SETS[k]&&sets[k]>=RL_SETS[k].pcs);out.cnt=sets;
  // region sets with 4 or 6 pieces change how the creature fights: the battle engine reads this
  for(const k in sets)if(RL_SETS[k]&&RL_SETS[k].reg&&sets[k]>=4)(out.bs=out.bs||{})[k]=sets[k]>=6?6:4;
  return out;
}
const rlPower=st=>Math.round((st.hp+st.atk*22+st.def*20+st.spd*3+st.cr*3+st.cd*1.2+st.acc+st.res)*(1+Object.values(st.bs||{}).reduce((a,n)=>a+(n>=6?.09:.04),0)));

/* ---------- gear ---------- */
function rlRollSub(k,bg){const r=RL_GSTAT[k].sub,v=r[0]+Math.random()*(r[1]-r[0]);return bg?Math.max(1,Math.round(v*RL_BGK)):Math.round(v)}
function rlGearNew(p,o){
  const bs=o.set&&RL_SETS[o.set].reg,slot=o.slot!=null?o.slot:rlRand(bs?RL_BATTLE:RL_TRINKET),bg=RL_SLOTS[slot].bg,main=o.main||rlRand(RL_SLOTS[slot].main),rar=o.r||'common',set=o.set||rlRand(bg?RL_BSETS:RL_TSETS);
  const fd=RL_SETS[set].find,g={i:p.gid++,s:slot,set,r:rar,lv:0,m:main,sub:[]};
  const n=RL_GRAR.indexOf(rar)+1;
  while(g.sub.length<n){const k=rlRand(RL_SUBKEYS.filter(k=>k!==main&&!g.sub.some(q=>q[0]===k)));const v=rlRollSub(k,bg);g.sub.push([k,fd?Math.max(1,Math.round(v*RL_FDK)):v])}
  p.gear.push(g);return g;
}
function rlDropRarity(lv,bonus){const r=Math.random()*100+(bonus||0)+lv*.6;return r>97?'legendary':r>82?'epic':r>50?'rare':'common'}
const rlUpCost=g=>Math.round((g.lv+1)*(g.lv+1)*55*(1+RL_GRAR.indexOf(g.r)*.5));
const rlSellVal=g=>Math.round((120+g.lv*g.lv*30)*(1+RL_GRAR.indexOf(g.r)));
// the chance that an upgrade works, by the level it goes to (Albert, Dec 22, 2026). A failure always costs the gold; from RL_UPFALL on
// the piece also drops a level
const RL_UPODDS=[0,100,90,80,70,60,50,40,30,20,10],RL_UPFALL=4;
// after this many failures on the way to a level the next try always works, with or without stones: twice as many as its chance needs on average,
// so 20 for +10 and 10 for +9 (Albert, Dec 22, 2026). g.no = level -> failures so far. A dropped level keeps the counts; reaching a level clears its own
const rlUpPity=n=>Math.ceil(200/RL_UPODDS[n]),rlUpFails=g=>(g.no&&g.no[g.lv+1])||0,rlUpSure=g=>rlUpFails(g)>=rlUpPity(g.lv+1);
// a protected try costs protection stones on top of the gold, as many as the level the piece is at now, and a failure can't take a level. A stone is made at a workbench, from this and flat
// gold, which is a gold sink (Albert, Dec 22, 2026). It took the place of paying 5 times the gold,
// and at this price a piece to +10 costs about the same gold on average
const RL_STONE={gold:2500,need:[{k:'shard',n:10},{k:'stone',n:1}]},rlUpStones=g=>g.lv;
// what a level costs on average (e: tries), failures and lost levels included, the cheaper of plain and protected tries, all added up: what a piece
// at that level is worth in upgrades
function rlUpWorth(g){let sum=0,last=0;for(let n=1;n<=Math.min(g.lv,RL_UPMAX);n++){const o=RL_UPODDS[n]/100,c=rlUpCost({...g,lv:n-1}),e=(1-(1-o)**(rlUpPity(n)+1))/o;last=n>=RL_UPFALL?Math.min(e*c+(e-1)*last,e*(c+RL_STONE.gold*(n-1))):e*c;sum+=last}return Math.round(sum)}
const rlUpOdds=g=>rlUpSure(g)?100:RL_UPODDS[g.lv+1]||0,rlUpFalls=g=>g.lv+1>=RL_UPFALL&&!rlUpSure(g);
// +3, +6 and +9 each add a bonus stat, or make one better. g.up remembers what each gave, so a drop takes exactly that away and winning the
// level back returns the same: nobody can fish for a better one. 0 = nothing to take or give (pieces from before Dec 2026)
function rlUpGain(g){const U=g.up=g.up||{},bg=RL_SLOTS[g.s].bg;let b=U[g.lv];if(b===0)return;
  if(!b){const k=g.sub.length<4?rlRand(RL_SUBKEYS.filter(k=>k!==g.m&&!g.sub.some(q=>q[0]===k))):rlRand(g.sub)[0];b=[k,rlRollSub(k,bg)]}
  let q=g.sub.find(q=>q[0]===b[0]);if(!q&&g.sub.length>=4){q=rlRand(g.sub);b=[q[0],rlRollSub(q[0],bg)]}
  if(q)q[1]+=b[1];else g.sub.push([b[0],b[1]]);U[g.lv]=b}
function rlUpLose(g){const U=g.up=g.up||{},b=U[g.lv],q=b&&g.sub.find(q=>q[0]===b[0]);if(!q){U[g.lv]=0;return}
  q[1]-=b[1];if(q[1]<=0)g.sub.splice(g.sub.indexOf(q),1)}
function rlUpWin(g){g.lv++;if(g.no)delete g.no[g.lv];if(g.lv%3===0)rlUpGain(g)}
// one try, protected with stones when safe is set: 'ok', 'fail' (only the gold is gone), 'down' (it dropped a level), or 'max' / 'gold' / 'stone' when there is no try
function rlUpgrade(p,g,safe){if(g.lv>=rlGearMax(g))return'max';safe=rlUpFalls(g)&&safe;const c=rlUpCost(g);if(p.gold<c)return'gold';const st=safe?rlUpStones(g):0;if(rlMatHave(p,'pstone')<st)return'stone';p.gold-=c;if(st)rlMatSpend(p,'pstone',st);
  if(Math.random()*100<rlUpOdds(g)){rlUpWin(g);return'ok'}
  g.no={...g.no,[g.lv+1]:rlUpFails(g)+1};if(safe||!rlUpFalls(g))return'fail';if(g.lv%3===0)rlUpLose(g);g.lv--;return'down'}
// brings a piece up to a level for free (a quest reward), and it can't fail; it says how many levels it gained
function rlUpFree(p,g,to){const was=g.lv;while(g.lv<Math.min(to,rlGearMax(g)))rlUpWin(g);return g.lv-was}
// puts a piece on a creature: in the place asked for, else the first free place it fits, else the first one it fits
function rlEquip(p,hid,gid,at){const g=p.gear.find(x=>x.i===gid);if(!g)return;const H=p.heroes[hid],fit=RL_SLOTS.map((x,i)=>i).filter(i=>RL_SLOTS[i].fit.includes(g.s));
  if(!fit.includes(at)){const f=fit.filter(i=>!H.g[i]);at=f.includes(g.s)?g.s:f.length?f[0]:g.s}
  for(const id in p.heroes){const h=p.heroes[id];h.g=h.g.map(x=>x===gid?0:x)}H.g[at]=gid}
// a piece of a region's starter set. mons: only what those monsters leave. Of the pieces it could be, the student gets the one they
// have the fewest of (earrings and rings are worn in pairs), so a set fills up instead of repeating
function rlFindPiece(p,reg,o={}){const set=rlFindSet(reg);if(!set)return null;const S=RL_SETS[set],own=t=>p.gear.filter(g=>g.set===set&&rlType(g.s)===t).length/(t===0||t===2?2:1);
  let c=o.slot!=null?[o.slot]:[...new Set((o.mons||[]).flatMap(m=>S.drop[m]||[]))];if(!c.length)c=RL_FTYPES;const lo=Math.min(...c.map(own));let s=rlRand(c.filter(t=>own(t)===lo));
  if(s===0||s===2){const b=s===0?5:4,n=x=>p.gear.filter(g=>g.set===set&&g.s===x).length;if(n(b)<n(s)||n(b)===n(s)&&Math.random()<.5)s=b}
  return rlGearNew(p,{set,slot:s,r:o.r||'common'})}
// a battle gear piece from a region's set, for a slot the student has the fewest of, so a set fills up instead of repeating
function rlSetPiece(p,reg,rar){const set=rlRegSet(reg);if(!set)return null;const n=s=>p.gear.filter(g=>g.set===set&&g.s===s).length,lo=Math.min(...RL_BATTLE.map(n));
  return rlGearNew(p,{set,r:rar,slot:rlRand(RL_BATTLE.filter(s=>n(s)===lo))})}
const rlOwner=(p,gid)=>Object.keys(p.heroes).find(id=>p.heroes[id].g.includes(gid));

/* ---------- summoning ---------- */
function rlFeatured(){const top=Math.max(...RL_HEROES.map(h=>h.r)),f=RL_HEROES.filter(h=>h.r===top);return f[rlWeek()%f.length].id}
// Summon stones, one free summon each (Albert, Dec 26, 2026): the color is the lowest rarity a stone can bring. Orange brings a legendary more
// often than any other, but not always (Albert, Dec 26, 2026: "adjust orange chances to not 100%"), so its lowest is purple (least). The key is where a student's own are counted (p.rares),
// and what a reward calls them: rlReward(p,{rares:1}). White has the teacher's chances (odds); from there every color
// brings the higher rarities more often (Albert, Dec 26, 2026: "make it scale differently for the earlier tiers").
// The red one brings mythical champions. There are none yet, so nobody gets or uses one before the first champion with r:6.
const RL_STONES={
 stones:{c:'White',r:1},
 uncommons:{c:'Green',r:2,rates:{2:55,3:30,4:13,5:2}},
 rares:{c:'Blue',r:3,rates:{3:80,4:17,5:3}},
 epics:{c:'Purple',r:4,rates:{4:95,5:5}},
 legends:{c:'Orange',r:5,least:4,rates:{4:80,5:20}},
 mythics:{c:'Red',r:6,rates:{5:100}}};
const rlStoneRates=k=>({...(RL_STONES[k].rates||rlCfg().odds),least:rlStoneMin(k),k}),rlStoneMin=k=>RL_STONES[k].least||RL_STONES[k].r,rlStoneOn=k=>!!RL_STONES[k]&&RL_HEROES.some(h=>h.r>=RL_STONES[k].r),
  rlStonesOf=p=>Object.keys(RL_STONES).filter(k=>p[k]>0&&rlStoneOn(k));
// n summons (1 or 10), one stone each: ten at once cost no less (Albert, Dec 26, 2026). null: the student has too few
// same: who came the first time, when the same summon is done again on another copy of the save (rlSafe)
function rlStoneUse(p,k,n=1,same){if(!rlStoneOn(k)||!(p[k]>=n))return null;p[k]-=n;return rlSummon(p,n,rlStoneRates(k),false,same)}
// rates: {rarity: chance}, without it the teacher's setting counts (odds). rates.least: the lowest rarity it can bring. rates.k: the stone, white without it
// The promised legendary: every color has its own number (sure in realm-load.js: 50, 40, 30, 20, 10, Albert, Dec 26, 2026) and its own count, so that cheap
// stones don't fill up the count of the better ones. White's count is p.pity, as before; the others are in p.sure
const rlSureOf=(p,k)=>(k==='stones'?p.pity:(p.sure||{})[k])||0,rlSurePut=(p,k,n)=>{if(k==='stones')p.pity=n;else(p.sure||(p.sure={}))[k]=n};
// fresh: the first one is a champion the student doesn't have yet, as long as there is one (the guided call, realm-lesson.js)
function rlSummon(p,n,rates,fresh,same){
  const c=rlCfg(),out=[],R=rates||c.odds,tot=[1,2,3,4,5].reduce((a,r)=>a+(+R[r]||0),0),feat=rlFeatured(),from=RL_HEROES.filter(h=>h.r>=(R.least||0)),
    k=R.k||'stones',most=c.sure[k]||0;
  for(let i=0;i<n;i++){
    rlSurePut(p,k,rlSureOf(p,k)+1);p.pulls++;
    let all=fresh&&!i?from.filter(h=>!p.heroes[h.id]):from;if(!all.length)all=from;
    let x=Math.random()*tot,r=5;while(r>1&&x>=(+R[r]||0))x-=+R[r--]||0;
    if(most>0&&rlSureOf(p,k)>=most)r=5;
    if(n>=10&&i===n-1&&!out.some(o=>RL_H[o.id].r>=4)&&r<4)r=4;
    let pool=all.filter(h=>h.r===r);if(!pool.length){const rs=[...new Set(all.map(h=>h.r))].sort((a,b)=>Math.abs(a-r)-Math.abs(b-r)||b-a);pool=all.filter(h=>h.r===rs[0])}let id=(r===5&&Math.random()<.5&&all.some(h=>h.id===feat))?feat:rlRand(pool).id;
    if(same){id=same[i];r=RL_H[id].r}
    if(r===5)rlSurePut(p,k,0);
    const isNew=rlAddHero(p,id),note=isNew?'new':rlCopy(p,id);
    out.push({id,note,st:p.heroes[id].st});
  }
  return out;
}

// the last four lands pay less gold than their levels would: what fights and camp chests give there, by place id
const RL_GOLDX={l:.87,d:.74,s:.69,a:.585},rlGoldAt=(id,v)=>Math.round(v*(RL_GOLDX[(id||'g')[0]]||1)/10)*10;

/* ---------- encounters ---------- */
// with 12 gear places creatures are stronger, so past level 8 monsters gain HP (and 60% as much ATK): [per level, most]
const RL_TOUGH=[.02,.4];
function rlMonUnit(type,el,lv,o){
  const m=RL_MON[type].m,g=(1+.13*(lv-1))*(1+lv*.016),gd=1+.085*(lv-1),tf=Math.max(0,Math.min(RL_TOUGH[1],(lv-8)*RL_TOUGH[0])),bs=(o&&o.boss?3.6:o&&o.elite?2.1:1)*(1+tf),ba=(o&&o.boss?1.25:o&&o.elite?1.12:1)*(1+tf*.6);
  const sk=RL_MON[type].sk.slice();if(o&&(o.boss||o.elite))sk.push(RL_BOSS_SK(el));
  return{kind:'mon',id:type,el,lv,boss:!!(o&&o.boss),elite:!!(o&&o.elite),name:(o&&o.name)||RL_MON[type].n,sk,skl:[1,1,1],
    stats:{hp:Math.round(40*m[0]*g*bs),atk:rlR1(6*m[1]*g*ba),def:rlR1(4.2*m[2]*gd*(o&&o.boss?1.2:1)),spd:m[3]+Math.floor(lv/6),cr:15,cd:50,acc:Math.round(lv*.7),res:Math.round(15+lv*.5),steal:0}};
}
// How strong each story fight is. 1 = the monsters as rlMonUnit makes them; attack grows by the whole number, health more slowly, so
// fights get dangerous rather than long. The game gets harder land by land (Albert, Dec 22, 2026), so gear and levels matter more and more.
// Set for a student who answers every question right, does the story, and puts all the gold into upgrades: the first try at a camp pack or
// boss is won about 80% of the time in Greenhollow and Emberpeak, then 73, 64, 59, 54 and 54% in the lands after it. Without upgrades and
// with low levels nearly all are lost past Greenhollow; crafted gear and a few more levels win nearly all.
// Tidecrest and the lands after it were set again for levels to 50 and stages from copies (Dec 23, 2026), for four teams played through the
// whole story, with all Experience Tomes and copies used and no Skill Tomes: those make fights easier, and that is meant (Albert).
// The camps of Greenhollow after the first (g2, g4, g7) and two rooms of Gale Hollow are weaker, as students with ordinary champions got stuck there, and most of Emberpeak is a tenth stronger, as nobody lost there (Albert, Dec 24, 2026).
// A camp pack is 'camp/number', a labyrinth room 'labyrinth/room', a boss its place. A place with no number here keeps 1.
// The very first pack, 'g1/0', is weaker than that rule gives (3.06): it is a student's first real fight (Albert, Dec 22, 2026). It was 2.3 before combo points;
// with them a new team wins as often at 2.6 (about 95 times in 100).
// Frostfall is 9% and the Archive 12% stronger than first tuned, because stronger crafted gear made them easier than Hollowmere (Albert, Dec 25, 2026).
// Find a number with realm-playtest/bot/full-run/strength/prof.js in the project files.
const RL_HARD={
 re:2.3,  // a camp that monsters took back: they are as high as the team there
 again:2.25,  // a labyrinth played again, Floor I to V: a team as high as the monsters, with 8 of 10 answers right, wins 8 or 9 of 10 fights (Albert, Dec 23, 2026)
 'g1/0':3.99,'g1/1':2.49,
 'g2/0':2.75,'g2/1':2.51,'g2/2':2.15,
 'g4/0':2.57,'g4/1':2.31,'g4/2':2.27,
 'g7/0':2.37,'g7/1':1.92,'g7/2':2.26,'g7/3':2.16,
 'g6/nest':2.57,'g6/guard':3.20,'g6/bridge':2.71,'g6/gate':3.17,'g6/warden':1.88,
 'g8':2.14,fold:2.2,
 'e0/0':3.22,'e0/1':2.99,'e0/2':3.02,
 'e1/0':3.16,'e1/1':3.14,'e1/2':2.58,
 'e3/0':3.66,'e3/1':2.94,'e3/2':2.81,
 'e7/0':2.94,'e7/1':4.06,'e7/2':3.50,'e7/3':2.87,
 'e6/store':3.81,'e6/guard':3.95,'e6/cast':4.32,'e6/gate':3.74,'e6/warden':2.68,
 'e8':3.83,
 't0/0':5.59,'t0/1':6.13,'t0/2':5.70,
 't2/0':5.94,'t2/1':5.63,'t2/2':4.67,
 't4/0':5.29,'t4/1':5.01,'t4/2':4.18,
 't7/0':5.18,'t7/1':6.41,'t7/2':4.18,'t7/3':3.97,
 't6/store':5.73,'t6/guard':5.21,'t6/rope':5.35,'t6/clap':4.82,'t6/gate':4.45,'t6/warden':4.18,
 't8':4.10,
 'l0/0':5.09,'l0/1':6.38,'l0/2':4.34,
 'l1/0':6.08,'l1/1':3.67,'l1/2':4.89,
 'l4/0':4.48,'l4/1':4.91,'l4/2':4.03,
 'l7/0':6.07,'l7/1':3.95,'l7/2':4.69,'l7/3':3.64,
 'l6/store':5.54,'l6/guard':5.90,'l6/blue':4.37,'l6/cut':6.09,'l6/gate':4.90,'l6/warden':5.84,
 'l8':4.32,
 'd0/0':5.54,'d0/1':5.47,'d0/2':4.86,
 'd2/0':4.96,'d2/1':4.19,'d2/2':4.36,
 'd4/0':5.30,'d4/1':4.27,'d4/2':4.26,
 'd7/0':4.49,'d7/1':4.55,'d7/2':4.80,'d7/3':3.57,
 'd6/store':5.88,'d6/guard':5.24,'d6/blue':4.62,'d6/cut':5.07,'d6/gate':4.59,'d6/warden':4.23,
 'd8':4.08,
 's0/0':6.34,'s0/1':8.35,'s0/2':7.15,
 's1/0':8.27,'s1/1':4.56,'s1/2':4.72,
 's4/0':5.84,'s4/1':6.26,'s4/2':6.32,
 's7/0':4.94,'s7/1':5.59,'s7/2':5.81,'s7/3':4,
 's6/store':6.62,'s6/guard':7.79,'s6/blue':4.76,'s6/cut':5.21,'s6/gate':6.01,'s6/warden':6.77,
 's8':5.6,
 'a0/0':6.16,'a0/1':6.19,'a0/2':5.2,
 'a1/0':5.71,'a1/1':3.44,'a1/2':5.78,
 'a4/0':4.54,'a4/1':5.21,'a4/2':3.76,
 'a7/0':5.38,'a7/1':3.15,'a7/2':3.23,'a7/3':5.23,
 'a9/store':5.8,'a9/guard':5.04,'a9/blue':3.09,'a9/cut':4.32,'a9/gate':4.2,'a9/warden':3.38,
 'a8':4.47};
// Emberpeak and Tidecrest open together, and so do Lumen Spires and Hollowmere. The land a student does second has stronger monsters (rlUp), and a stronger
// team walks in. RL_HARD holds Emberpeak and Lumen done first, Tidecrest and Hollowmere done second. This is the other way round.
const RL_HARD_TURN={
 'e0/0':4.82,'e0/1':4.57,'e0/2':4.97,
 'e1/0':4.66,'e1/1':4.52,'e1/2':3.83,
 'e3/0':5.87,'e3/1':3.88,'e3/2':4.00,
 'e7/0':3.92,'e7/1':5.58,'e7/2':5.12,'e7/3':3.87,
 'e6/store':5.10,'e6/guard':5.90,'e6/cast':6.29,'e6/gate':5.30,'e6/warden':3.67,
 'e8':4.85,
 't0/0':3.96,'t0/1':4.10,'t0/2':3.77,
 't2/0':4.03,'t2/1':4.07,'t2/2':3.45,
 't4/0':3.94,'t4/1':3.92,'t4/2':3.27,
 't7/0':3.97,'t7/1':5.19,'t7/2':3.24,'t7/3':3.13,
 't6/store':4.48,'t6/guard':3.95,'t6/rope':4.15,'t6/clap':3.79,'t6/gate':3.47,'t6/warden':3.22,
 't8':3.40,
 'l0/0':6.07,'l0/1':7.61,'l0/2':5.10,
 'l1/0':7.64,'l1/1':4.21,'l1/2':5.90,
 'l4/0':5.16,'l4/1':5.77,'l4/2':4.64,
 'l7/0':6.99,'l7/1':4.37,'l7/2':5.24,'l7/3':4.10,
 'l6/store':6.02,'l6/guard':6.63,'l6/blue':4.70,'l6/cut':6.69,'l6/gate':5.35,'l6/warden':6.59,
 'l8':4.59,
 'd0/0':5.16,'d0/1':4.99,'d0/2':4.40,
 'd2/0':4.61,'d2/1':3.91,'d2/2':3.94,
 'd4/0':5.13,'d4/1':3.98,'d4/2':4.03,
 'd7/0':4.19,'d7/1':4.49,'d7/2':4.52,'d7/3':3.42,
 'd6/store':5.76,'d6/guard':5.21,'d6/blue':4.70,'d6/cut':5.04,'d6/gate':4.51,'d6/warden':4.14,
 'd8':4.09};
const rlHardOf=(key,up)=>(('el'.includes(key[0])?up:'td'.includes(key[0])&&!up)&&RL_HARD_TURN[key])||RL_HARD[key];
const RL_HARD_HP=.6;
// a golem hits with its armour, so there the skill itself grows
function rlHarden(units,s){if(!s||s===1)return units;for(const u of units){u.stats={...u.stats,hp:Math.round(u.stats.hp*Math.pow(s,RL_HARD_HP)),atk:rlR1(u.stats.atk*s)};u.sk=u.sk.map(k=>k.sc==='def'&&k.m?{...k,m:k.m*s}:k)}return units}
// when the horn calls every pack at once, each one that comes is weaker, by how many there are
const RL_HARD_HORN=[1,1,.68,.62,.57];
const rlHorn=W=>{W.forEach(w=>rlHarden(w,RL_HARD_HORN[W.length]||.45));return W};
const rlHardBoss=(id,enc)=>{const p=typeof P_==='function'?P_():null,up=p?rlUp(p,id[0]):0;enc.waves.forEach(w=>rlHarden(w,rlHardOf(id,up)));return enc};
// wandering monsters, by level: [level, strength], a straight line between two points
const RL_HARD_WILD=[[1,3.6],[2,3.77],[3,3.91],[4,2.61],[6,2.66],[8,3.12],[11,2.31],[13,3.77],[14,3.2],[24,3.3],[25,3.6],[28,3.3],[32,3.5],[36,3.85],[41,3.35],[45,2.95]];
function rlHardWild(lv){const T=RL_HARD_WILD;for(let i=1;i<T.length;i++)if(lv<T[i][0]){const[a,b]=[T[i-1],T[i]];return b[1]+(a[1]-b[1])*Math.max(0,b[0]-Math.max(lv,a[0]))/(b[0]-a[0])}return T[T.length-1][1]}
// a monster met on the road, and the ones that join it
function rlWildWave(reg,mon,lv,rnd){const w=[rlMonUnit(mon.id,mon.el,lv)],n=lv<4?1:2;for(let i=0;i<n;i++){const q=RL_REG[reg].pool[Math.floor(rnd()*RL_REG[reg].pool.length)];w.push(rlMonUnit(q[0],q[1],Math.max(1,lv-1)))}return rlHarden(w,rlHardWild(lv))}
function rlEncounter(nodeId,o){
  const n=RL_N[nodeId],reg=RL_REG[n?n.reg:'a'],rnd=rlSeed(nodeId+':'+(o&&o.seed||0)),pick=a=>a[Math.floor(rnd()*a.length)];
  let lv=n&&n.lv||1,waves=[],kind=n?n.t:'battle',pool=reg.pool;
  const mob=(L)=>{const q=pick(pool);return rlMonUnit(q[0],q[1],L)};
  if(o&&o.tier!=null){const D=RL_DUNGEON[nodeId];lv=RL_DUNGEON_TIERS[o.tier].lv;pool=[['golem',D.el],['wisp',D.el],['slime',D.el],['specter',D.el]];
    waves=[[mob(lv),mob(lv),mob(lv)],[mob(lv),mob(lv),mob(lv)],[mob(lv),rlMonUnit('golem',D.el,lv+1,{elite:true,name:'Vault Guardian'}),mob(lv)]];kind='dungeon'}
  else if(kind==='boss'){const b=n.boss;waves=[[mob(lv-1),mob(lv-1),mob(lv-1)],[mob(lv-1),rlMonUnit(b[0],b[1],lv,{boss:true,name:b[2]}),mob(lv-1)]]}
  else if(kind==='elite'){const q=pick(pool);waves=[[mob(lv),mob(lv),mob(lv)],[mob(lv),rlMonUnit(q[0],q[1],lv+1,{elite:true,name:'Elite '+RL_MON[q[0]].n}),mob(lv)]]}
  else{const nw=lv<6?2:3;for(let w=0;w<nw;w++)waves.push(Array.from({length:lv<3?2+w:3},()=>mob(Math.max(1,lv-(w<nw-1?1:0)))))}
  return{lv,waves,kind};
}

/* ---------- battle engine ---------- */
const rlBs=(u,k)=>(u.stats&&u.stats.bs&&u.stats.bs[k])||0; // 4 or 6 pieces of a region set worn, else 0
// what the region sets do when a battle starts
function rlSetStart(u){if(rlBs(u,'thornwood'))u.fx.push({k:'regen',t:2});if(rlBs(u,'sunspire')>=6)u.fx.push({k:'immune',t:2});if(rlBs(u,'duskweave'))u.fx.push({k:'veil',t:1})}
// Tidecaller 6: a Shield for the whole team at the start of every wave (the strongest one counts)
function rlSetWave(units){const v=Math.max(0,...units.filter(u=>u.alive&&rlBs(u,'tidecaller')>=6).map(u=>Math.round(u.maxHp*.08)));
  if(v)units.forEach(u=>{if(u.alive&&u.shield<v){u.shield=v;u.fx=u.fx.filter(f=>f.k!=='shield');u.fx.push({k:'shield',t:2})}})}
// what a skill question is worth. Right: the skill is stronger and the champion's next turn comes sooner.
// Wrong: a weak skill without its harmful effects, and the next turn comes later. Out of time (ok is null): only the weak skill.
// Runs after the skill, when the turn bar is empty, so a late turn is a bar below zero.
// Set so a student with half of the answers right loses most first tries (about 6 of 10), and one with 6 of 10 right wins about half
const RL_QA={right:1.25,turn:5,weak:.75,auto:.5};   // auto: skills used without a question
function rlAnswerFx(B,u,ok){if(!u.alive||B.status!=='go'||ok==null)return[];const v=ok?RL_QA.turn:-RL_QA.turn;u.atb=Math.min(100,u.atb+v);return[{k:'atb',u:u.uid,v}]}
// how strong a skill is after its question. Archivist: +10% when right (4), and three right in a row ready every skill (6)
function rlAnswer(B,u,ok){B.streak=ok?(B.streak||0)+1:0;if(B.streak>=3){B.streak=0;B.ready=true}return ok?RL_QA.right+(rlBs(u,'archivist')?.1:0):RL_QA.weak}

function rlHeroUnit(p,id,stats){const h=p?p.heroes[id]:null,H=RL_H[id],st=h?h.st:1;return{kind:'hero',id,el:H.el,lv:h?h.lv:1,st,name:H.n,sk:rlStageSk(id,st),skl:h?h.sk.slice():[1,1,1],stats:stats||rlHeroStats(p,id)}}
// a surprise is a head start, not a free round: with a full bar (100) a pack caught from behind never won
const RL_FIRST_BAR=30;
function rlBattle(allies,waves,opt){
  const B={side:[[],[]],waves,wave:0,turn:0,log:[],status:'go',uid:1,opt:opt||{}};
  const mk=(d,side)=>{const s=d.stats,u={...d,uid:B.uid++,side,maxHp:s.hp,hp:s.hp,atb:0,cds:[0,0,0],fx:[],alive:true,shield:0,revived:false};
    u.pas=(d.sk.find(k=>k.pas)||{});if(u.pas.pas==='firstStrike')u.atb=50;if(u.pas.pas==='lifesteal')u.stats={...s,steal:(s.steal||0)+u.pas.v};rlSetStart(u);
    // a pack caught by a fire barrel starts hurt and burning
    if(side&&d.hp0!=null)u.hp=Math.max(1,Math.round(u.maxHp*d.hp0));if(d.fx0)for(const[k,t]of d.fx0)u.fx.push({k,t});return u};
  const lead=(units)=>{const L=units[0]&&units[0].kind==='hero'&&RL_H[units[0].id].ld;if(!L)return;units.forEach(u=>{const s=u.stats={...u.stats};if(L.s==='hp'){s.hp=Math.round(s.hp*(1+L.v/100));u.maxHp=u.hp=s.hp}else if(L.s==='atk'||L.s==='def')s[L.s]=Math.round(s[L.s]*(1+L.v/100));else if(L.s==='spd')s.spd=Math.round(s.spd*(1+L.v/100));else s[L.s]+=L.v})};
  B.side[0]=allies.map(d=>mk(d,0));lead(B.side[0]);
  // hp0: the share of health a creature brings from its last fight (labyrinths)
  B.side[0].forEach(u=>{if(u.hp0!=null)u.hp=Math.max(1,Math.min(u.maxHp,Math.round(u.maxHp*u.hp0)))});
  B.loadWave=()=>{B.side[1]=B.waves[B.wave].map(d=>mk(d,1));if(B.opt.enemyLeader)lead(B.side[1]);rlSetWave(B.side[0]);rlSetWave(B.side[1]);B.side[0].forEach(u=>{if(u.alive)u.atb=Math.max(u.atb,0)})};
  B.loadWave();
  // first: the side that caught the other off guard ('a' the team, 'e' the enemies) starts with part of its turn bar full
  if(B.opt.first)B.side[B.opt.first==='a'?0:1].forEach(u=>{u.atb=Math.max(u.atb,B.opt.bar||RL_FIRST_BAR)});
  B.all=()=>B.side[0].concat(B.side[1]);
  B.find=uid=>B.all().find(u=>u.uid===uid);
  return B;
}
const rlHas=(u,k)=>u.fx.some(f=>f.k===k);
function rlEff(u,k){let v=u.stats[k];
  if(k==='atk'){if(rlHas(u,'atkUp'))v*=1.5;if(rlHas(u,'atkBreak'))v*=.6}
  if(k==='def'){if(rlHas(u,'defUp'))v*=1.5;if(rlHas(u,'defBreak'))v*=.5}
  if(k==='spd'){if(rlHas(u,'spdUp'))v*=1.3;if(rlHas(u,'slow'))v*=.7}
  if(k==='cr'&&rlHas(u,'critUp'))v+=30;
  return v}
function rlAdv(a,b){return 0} // no element matchups
/* advance the turn bar until someone can act; returns that unit or null when battle is over */
function rlNextActor(B){
  if(B.status!=='go')return null;
  const live=B.all().filter(u=>u.alive&&!u.inert); // inert things (Thornback's roots) never take a turn
  let best=null;for(const u of live)if(u.atb>=100&&(!best||u.atb>best.atb))best=u;
  if(!best){let tmin=Infinity;for(const u of live){const t=(100-u.atb)/rlEff(u,'spd');if(t<tmin)tmin=t}
    for(const u of live)u.atb+=rlEff(u,'spd')*tmin;for(const u of live)if(u.atb>=99.999&&(!best||u.atb>best.atb||(u.atb===best.atb&&rlEff(u,'spd')>rlEff(best,'spd'))))best=u}
  return best;
}
/* start of a unit's turn: damage over time, regen, stun. returns events and whether the unit can act */
function rlTurnStart(B,u){
  const ev=[];B.turn++;u.atb=0;u.miss=null;u.cds=u.cds.map(c=>Math.max(0,c-1));
  const burns=u.fx.filter(f=>f.k==='burn').length;
  if(burns){const d=Math.round(u.maxHp*.06*burns);rlDamage(B,u,d,ev,{dot:true})}
  const psn=u.fx.filter(f=>f.k==='poison').length;if(psn&&u.alive){rlDamage(B,u,Math.round(u.maxHp*.04*psn*(u.boss?.5:1)),ev,{dot:true});ev.push({k:'ptick',u:u.uid,v:psn})}
  // Seeded: the seed drains 5% HP and heals the most hurt unit on the other side
  if(u.alive&&rlHas(u,'seed')){const d=Math.round(u.maxHp*.05);rlDamage(B,u,d,ev,{dot:true});const fr=B.side[1-u.side].filter(x=>x.alive).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(fr)rlHeal(fr,d,ev)}
  // Snared (Marla's noose): the rope tightens whenever the noosed unit tries to act
  if(u.alive&&rlHas(u,'snare')){rlDamage(B,u,Math.round(u.maxHp*.07*(u.boss?.5:1)),ev,{dot:true});ev.push({k:'rope',u:u.uid})}
  // Thornback drinks through his roots: every living root heals him at the start of his turn
  if(u.alive&&u.rootHeal){const n=B.side[u.side].filter(x=>x.alive&&x.inert).length;if(n)rlHeal(u,u.maxHp*u.rootHeal*n,ev)}
  if(u.alive&&u.mealHeal)rlHeal(u,u.maxHp*u.mealHeal,ev);   // Kelp soup (realm-meals.js)
  if(u.alive&&rlHas(u,'regen')){const a=Math.round(u.maxHp*.12);rlHeal(u,a,ev)}
  if(!u.alive){rlCheck(B,ev);return{ev,can:false}}
  if(rlHas(u,'stun')){ev.push({k:'skip',u:u.uid});rlTick(u,ev);return{ev,can:false}}
  if(rlHas(u,'freeze')){ev.push({k:'iced',u:u.uid});rlTick(u,ev);return{ev,can:false}} // Permafrost: frozen solid, skips the turn
  if(rlHas(u,'drowsy')&&Math.random()<.35){u.fx=u.fx.filter(x=>x.k!=='drowsy');ev.push({k:'doze',u:u.uid});rlTick(u,ev);return{ev,can:false}}
  return{ev,can:true};
}
function rlTick(u,ev){u.fx.forEach(f=>f.t--);const gone=u.fx.filter(f=>f.t<=0);u.fx=u.fx.filter(f=>f.t>0);if(gone.length)ev.push({k:'fxgone',u:u.uid});if(!rlHas(u,'shield'))u.shield=0}
function rlHeal(u,a,ev){if(!u.alive)return;const b=u.hp;u.hp=Math.min(u.maxHp,u.hp+Math.round(a));const d=u.hp-b;if(d>0)ev.push({k:'heal',u:u.uid,v:d})}
function rlDamage(B,u,amt,ev,o){
  let a=Math.max(1,Math.round(amt));
  // Scale Plating (Kestran): 20% less damage from hits while above half HP
  {const H=u.kind==='hero'&&typeof RL_H!=='undefined'&&RL_H[u.id];if(H&&H.plating&&!(o&&o.dot)&&u.hp>u.maxHp*.5)a=Math.max(1,Math.round(a*(1-H.plating)))}
  // Earthen Bulwark: a stone wall blunts direct hits
  if(!(o&&(o.dot||o.guarded))&&rlHas(u,'bulwark'))a=Math.max(1,Math.round(a*.75));
  // Guardian Current: the guardian takes 30% of direct hits aimed at a guarded ally
  const gd=!(o&&(o.dot||o.guarded))&&u.fx.find(f=>f.k==='guard');if(gd){const G=B.all().find(x=>x.uid===gd.src);if(G&&G.alive&&G!==u){const sh=Math.round(a*.3);if(sh>0){a-=sh;ev.push({k:'guarded',u:u.uid,g:G.uid});rlDamage(B,G,sh,ev,{guarded:true})}}}if(u.shield>0){const s=Math.min(u.shield,a);u.shield-=s;a-=s;if(u.shield<=0)u.fx=u.fx.filter(f=>f.k!=='shield')}
  u.hp=Math.max(0,u.hp-a);ev.push({k:'hit',u:u.uid,v:Math.round(amt),hp:u.hp,crit:o&&o.crit,adv:o&&o.adv,dot:o&&o.dot});
  if(u.hp<=0&&u.alive){const H=u.kind==='hero'&&typeof RL_H!=='undefined'&&RL_H[u.id];
    if(H&&H.rebirth&&!u.reborn){u.reborn=true;u.hp=Math.round(u.maxHp*H.rebirth);u.fx=u.fx.filter(x=>RL_FX[x.k]&&RL_FX[x.k].buff);ev.push({k:'reborn',u:u.uid});return a}
    // Frostbound 6: once per battle, holds on with 1 HP and freezes whoever struck
    if(rlBs(u,'frostbound')>=6&&(!u.held||u.held===B.turn+1)){u.hp=1;if(u.held)return a;u.held=B.turn+1;ev.push({k:'held',u:u.uid});const A=o&&o.by;if(A&&A.alive&&A!==u&&!rlHas(A,'immune')){A.fx=A.fx.filter(x=>x.k!=='freeze');A.fx.push({k:'freeze',t:A===B._acting?2:1});ev.push({k:'fx',u:A.uid,f:'freeze'})}return a}
    u.alive=false;u.atb=0;u.fx=[];u.shield=0;ev.push({k:'die',u:u.uid})}
  return a}
function rlApplyFx(B,src,tgt,f,power,ev,isEnemy){
  const k=f[0],F=RL_FX[k];
  if((k==='heal'||k==='healT')&&rlBs(src,'tidecaller'))power*=1.15;
  if(k==='heal'){rlHeal(tgt,src.maxHp*f[1]/100*power,ev);return}
  if(k==='healT'){rlHeal(tgt,tgt.maxHp*f[1]/100*power,ev);return}
  if(k==='cleanse'){if(tgt.fx.some(x=>!RL_FX[x.k].buff)){tgt.fx=tgt.fx.filter(x=>RL_FX[x.k].buff);ev.push({k:'cleanse',u:tgt.uid})}return}
  if(k==='strip'){const b=tgt.fx.filter(x=>RL_FX[x.k].buff).slice(0,f[1]);if(b.length){tgt.fx=tgt.fx.filter(x=>!b.includes(x));if(!rlHas(tgt,'shield'))tgt.shield=0;ev.push({k:'strip',u:tgt.uid})}return}
  if(k==='cdDown'){if(tgt.alive&&tgt.cds){tgt.cds=tgt.cds.map(c=>Math.max(0,c-f[1]))}return}
  if(k==='atb'){if(tgt.alive){tgt.atb=Math.min(100,tgt.atb+f[1]);ev.push({k:'atb',u:tgt.uid,v:f[1]})}return}
  if(k==='revive'){return}
  if(k==='atbDown'){if(power<1)return;if(Math.random()*100<f[2]&&!rlResist(src,tgt)&&!rlHas(tgt,'immune')){tgt.atb=Math.max(0,tgt.atb-f[1]);ev.push({k:'atb',u:tgt.uid,v:-f[1]})}else ev.push({k:'resist',u:tgt.uid});return}
  if(!F)return;
  if(k==='guard'&&tgt===src)return; // the guardian doesn't guard himself
  if(F.buff&&rlHas(tgt,'snare')){ev.push({k:'bound',u:tgt.uid});return} // a noosed unit can't be buffed
  if(F.buff){const t=k==='shield'?f[2]:f[1];tgt.fx=tgt.fx.filter(x=>x.k!==k);tgt.fx.push(k==='guard'?{k,t,src:src.uid}:{k,t:t+(tgt===src?1:0)});if(k==='shield'){tgt.shield=Math.round(src.maxHp*f[1]/100*power*(tgt===src?1:1))}ev.push({k:'fx',u:tgt.uid,f:k});return}
  // debuff
  if(power<1||!tgt.alive)return;
  if(Math.random()*100>=f[2])return;
  if(rlHas(tgt,'immune')||rlResist(src,tgt)){ev.push({k:'resist',u:tgt.uid});return}
  if(k==='poison'){const n=f[3]||1;for(let i=0;i<n;i++)if(tgt.fx.filter(x=>x.k==='poison').length<5)tgt.fx.push({k,t:f[1]});ev.push({k:'fx',u:tgt.uid,f:k});return}
  if(k==='sigil'){if(tgt.fx.filter(x=>x.k==='sigil').length<3)tgt.fx.push({k,t:f[1]});ev.push({k:'fx',u:tgt.uid,f:k});return}
  if(k==='chill'){tgt.fx.push({k,t:f[1]});if(tgt.fx.filter(x=>x.k==='chill').length>=3){tgt.fx=tgt.fx.filter(x=>x.k!=='chill'&&x.k!=='stun');tgt.fx.push({k:'stun',t:1});ev.push({k:'frozen',u:tgt.uid});return}}
  else if(k==='taunt'){tgt.fx=tgt.fx.filter(x=>x.k!=='taunt');tgt.fx.push({k,t:f[1],src:src.uid})} // Taunted: single-target attacks must go to the taunter
  else if(k==='burn'){if(tgt.fx.filter(x=>x.k==='burn').length<3)tgt.fx.push({k,t:f[1]})}
  else{tgt.fx=tgt.fx.filter(x=>x.k!==k);tgt.fx.push({k,t:f[1]})}
  ev.push({k:'fx',u:tgt.uid,f:k});
}
function rlResist(src,tgt){return Math.random()*100<rlClamp(tgt.stats.res-src.stats.acc,15,90)}
function rlUsable(u,i){const s=u.sk[i];if(!s||s.pas)return false;if(i>0&&(rlHas(u,'seal')||u.miss))return false;return u.cds[i]<=0}
// the veil hides a fighter only while a teammate is still in sight. Without this rule nobody could be hit when the last one standing is veiled, and the student was stuck with no target to tap
const rlVeiled=(B,x)=>rlHas(x,'veil')&&B.side[x.side].some(y=>y.alive&&!rlHas(y,'veil'));
function rlTargets(B,u,s,tid){
  const foes=B.side[1-u.side].filter(x=>x.alive&&!rlVeiled(B,x)),mine=B.side[u.side].filter(x=>x.alive);
  if(s.tg==='e1'&&!s.bounce){const tn=u.fx.find(f=>f.k==='taunt'),T=tn&&foes.find(x=>x.uid===tn.src);if(T)return[T]}
  if(s.bounce&&foes.length)return Array.from({length:s.bounce},()=>foes[Math.floor(Math.random()*foes.length)]); // Ricochet: random enemy per hit
  if(s.tg==='eA')return foes;if(s.tg==='aA')return s.fx.some(f=>f[0]==='revive')?B.side[u.side]:mine;if(s.tg==='self')return[u];
  if(s.res){const all=B.side[u.side],pick=all.find(x=>x.uid===tid);if(pick)return[pick];const dead=all.find(x=>!x.alive);return[dead||mine.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]]}
  if(s.tg==='a1')return[mine.find(x=>x.uid===tid)||mine[0]];
  return[foes.find(x=>x.uid===tid)||foes[0]].filter(Boolean);
}
/* perform a skill. power: 1 = plain, RL_QA.right = answered right, RL_QA.weak = answer missed */
function rlAct(B,u,i,tid,power){
  const s=u.sk[i],ev=[],pw=power==null?1:power,lvl=u.skl[i]||1,bonus=1+.1*(lvl-1);
  const tg=rlTargets(B,u,s,tid);ev.push({k:'act',u:u.uid,s:i,t:tg.map(x=>x.uid),p:pw});
  if((s.tg==='e1'||s.tg==='eA')&&!tg.length&&B.side[1-u.side].some(x=>x.alive))ev.push({k:'lost',u:u.uid}); // every enemy is Veiled
  if(s.cd)u.cds[i]=s.cd;
  const foe=s.tg==='e1'||s.tg==='eA';let critN=0;if(!B._counter)B._acting=u;
  // someone who dodges (the bandit): a skill for one enemy misses him that often, with its damage and all its effects. A skill for every enemy never does. One throw for each skill
  const away=new Set();if(s.tg==='e1')for(const t of new Set(tg))if(t.dodge&&Math.random()<t.dodge)away.add(t);if(away.size)ev[0].dg=[...away].map(t=>t.uid);
  if(foe&&s.m>0){
    for(const t of tg){if(!t.alive)continue;if(away.has(t)){ev.push({k:'miss',u:t.uid,dg:1});continue}
      const adv=rlAdv(u.el,t.el);
      for(let h=0;h<(s.h||1);h++){if(!t.alive)break;
        if(rlHas(u,'blind')&&Math.random()<.4){ev.push({k:'miss',u:t.uid});continue} // Blinded
        let base=s.sc==='def'?rlEff(u,'def'):s.sc==='hp'?u.maxHp*2:rlEff(u,'atk');
        let d=base*s.m*bonus*pw;
        let def=rlEff(t,'def')*(1-(s.ign||0));d*=1000/(1140+3.5*RL_SQ*def);
        if(adv>0)d*=1.3;if(adv<0)d*=.75;
        if(s.exec&&t.hp<t.maxHp*.5)d*=1+s.exec; // Finisher
        if(s.opener&&t.hp>=t.maxHp)d*=1+s.opener; // Opening strike
        if(s.vsDaze&&rlHas(t,'daze'))d*=1+s.vsDaze;
        if(s.vsSoak&&rlHas(t,'soak'))d*=1+s.vsSoak;
        if(s.vsStatic&&rlHas(t,'static'))d*=1+s.vsStatic;
        if(s.vsBreak&&rlHas(t,'defBreak'))d*=1+s.vsBreak;
        if(s.vsPoison)d*=1+s.vsPoison*t.fx.filter(x=>x.k==='poison').length;
        if(s.rift){const n=t.fx.filter(x=>x.k==='sigil').length;if(n){d*=1+s.rift*n;if(h===(s.h||1)-1){t.fx=t.fx.filter(x=>x.k!=='sigil');ev.push({k:'rift',u:t.uid,v:n})}}}
        if(s.vsSnare&&rlHas(t,'snare'))d*=1+s.vsSnare;
        if(s.vsChill)d*=1+s.vsChill*t.fx.filter(x=>x.k==='chill').length;
        if(u.tempo)d*=1+.1*u.tempo+(s.crescendo?s.crescendo*u.tempo:0); // Tempo: +10% per beat; Crescendo spends it big
        if(rlHas(t,'mark'))d*=1.25;if(rlBs(u,'emberforged')>=6&&rlHas(t,'burn'))d*=1.25;
        const dusk=rlBs(u,'duskweave')>=6&&!u.dusk;if(dusk){u.dusk=true;d*=1.3} // Duskweave 6: the first hit always crits
        if(s.vsBurn&&rlHas(t,'burn'))d*=1+s.vsBurn;
        const cr=rlEff(u,'cr')+(adv>0?15:adv<0?-15:0),crit=dusk||(s.critMark&&rlHas(t,'mark'))||(rlHas(u,'veil')&&u.kind==='hero'&&typeof RL_H!=='undefined'&&RL_H[u.id]&&RL_H[u.id].ambush)||Math.random()*100<cr; // Shadowstrike: hits from the Veil always crit
        if(crit){d*=1+u.stats.cd/100;critN++}
        d*=.95+Math.random()*.1;
        const dealt=rlDamage(B,t,d,ev,{crit,adv,by:u});
        if(s.splash&&h===0)for(const o2 of B.side[t.side].filter(x=>x.alive&&x!==t&&!rlHas(x,'veil')))rlDamage(B,o2,d*s.splash,ev,{}); // Aftershock
        if(u.stats.steal)rlHeal(u,dealt*u.stats.steal/100,ev);
      }
      const preDaze=s.ring&&rlHas(t,'daze');
      // Mireburst: every Poison stack bursts at once (instant damage), then fresh Poison is applied
      if(s.pburst&&t.alive&&pw>=.5){const n=t.fx.filter(x=>x.k==='poison').length;if(n){ev.push({k:'toxic',u:t.uid,v:n});rlDamage(B,t,t.maxHp*.04*n*s.pburst*(t.boss?.5:1)*pw,ev,{dot:true})}}
      const preSoak=s.undertow&&rlHas(t,'soak');
      if(s.waxBurn&&t.alive&&rlHas(t,'slow'))rlApplyFx(B,u,t,['burn',2,100],pw*bonus,ev,true); // melting wax: an extra Burn on Slowed targets
      for(const f of s.fx)if(f[0]!=='self'&&f[0]!=='team')rlApplyFx(B,u,t,f,pw*bonus,ev,true);
      // Undertow: the Deep Current drags enemies' turns back, Soaked ones much further
      if(s.undertow&&t.alive&&pw>=.99&&!rlHas(t,'immune')){const v=preSoak?60:25;t.atb=Math.max(0,t.atb-v);ev.push({k:'atb',u:t.uid,v:-v})}
      // Resonance: an enemy already Dazed when the burst lands is stunned
      if(s.ring&&t.alive&&preDaze&&!rlHas(t,'immune')){t.fx=t.fx.filter(x=>x.k!=='daze'&&x.k!=='stun');t.fx.push({k:'stun',t:1});ev.push({k:'fx',u:t.uid,f:'stun'})}
      // Foxfire: set off every Burn on the target at once (their remaining burn damage, capped)
      if(s.det&&t.alive){const bs=t.fx.filter(x=>x.k==='burn');if(bs.length){const left=bs.reduce((a,x)=>a+Math.max(1,x.t),0);t.fx=t.fx.filter(x=>x.k!=='burn');ev.push({k:'det',u:t.uid});rlDamage(B,t,Math.min(t.maxHp*.06*left,rlEff(u,'atk')*3.2)*pw,ev,{dot:true})}}
      // region sets: Emberforged 4 burns what it hits; Thornwood 6 and Frostbound 4 answer whoever hits the wearer
      if(t.alive&&rlBs(u,'emberforged'))rlApplyFx(B,u,t,['burn',2,20],pw,ev,true);
      if(u.alive&&t.alive&&rlBs(t,'thornwood')>=6&&Math.random()<.25)rlApplyFx(B,t,u,['seed',2,100],1,ev,true);
      if(u.alive&&t.alive&&rlBs(t,'frostbound')&&Math.random()<.3)rlApplyFx(B,t,u,['chill',2,100],1,ev,true);
      // Rune Ward: whoever strikes a warded unit gets Chilled
      if(u.alive&&rlHas(t,'rime')&&!B._rime){B._rime=true;rlApplyFx(B,t,u,['chill',3,60],1,ev,true);B._rime=false}
      // Flame Ward: whoever strikes a warded unit may catch fire
      if(u.alive&&rlHas(t,'ward')&&!B._ward){B._ward=true;rlApplyFx(B,t,u,['burn',2,50],1,ev,true);B._ward=false}
      if(t.alive&&t.pas.pas==='counter'&&s.tg==='e1'&&!B._counter&&Math.random()*100<t.pas.v){B._counter=true;ev.push({k:'counter',u:t.uid});ev.push(...rlAct(B,t,0,u.uid,1));B._counter=false}
    }
  }else if(foe){for(const t of tg)if(away.has(t))ev.push({k:'miss',u:t.uid,dg:1});else for(const f of s.fx)if(f[0]!=='self'&&f[0]!=='team')rlApplyFx(B,u,t,f,pw*bonus,ev,true)}
  else{
    // Second Dawn: raise the chosen fallen ally (a living target is fully mended instead)
    if(s.res){const t=tg[0];const rz=s.fx.find(f=>f[0]==='rez');if(t&&!t.alive){t.alive=true;t.hp=Math.min(t.maxHp,Math.round(t.maxHp*rz[1]/100*pw));t.atb=0;t.fx=[];ev.push({k:'revive',u:t.uid,hp:t.hp})}else if(t){rlHeal(t,t.maxHp*.35*pw,ev)}}
    for(const f of s.fx){if(f[0]==='revive'){for(const t of B.side[u.side])if(!t.alive&&!t.revived){t.alive=true;t.revived=true;t.hp=Math.min(t.maxHp,Math.round(t.maxHp*f[1]/100*pw));t.atb=0;ev.push({k:'revive',u:t.uid,hp:t.hp})}continue}
      if(f[0]==='self'||f[0]==='team'||f[0]==='rez')continue;for(const t of tg)if(t.alive)rlApplyFx(B,u,t,f,pw*bonus,ev,false)}
  }
  for(const f of s.fx){if(f[0]==='self')rlApplyFx(B,u,u,f.slice(1),pw*bonus,ev,false);if(f[0]==='team')for(const t of B.side[u.side])if(t.alive)rlApplyFx(B,u,t,f.slice(1),pw*bonus,ev,false)}
  // Discharge: Tempest Drive sets off the Static on every enemy
  if(s.discharge&&pw>=.5){for(const t of B.side[1-u.side].filter(x=>x.alive&&rlHas(x,'static'))){t.fx=t.fx.filter(x=>x.k!=='static');ev.push({k:'zap',u:t.uid});rlDamage(B,t,rlEff(u,'atk')*s.discharge*pw*(.95+Math.random()*.1),ev,{crit:true})}}
  // the add-on of this champion's stage (RL_ADDON)
  if(s.add)for(const f of s.add.fx){if(f[0]==='self'){if(u.alive)rlApplyFx(B,u,u,f.slice(1),pw*bonus,ev,false)}
    else if(f[0]==='team'){for(const t of B.side[u.side])if(t.alive)rlApplyFx(B,u,t,f.slice(1),pw*bonus,ev,false)}
    else for(const t of tg)if(t.alive&&!away.has(t))rlApplyFx(B,u,t,f,pw*bonus,ev,true)}
  // Tempo: Rio's beats build up with each skill; Rhythm Burst spends them
  if(s.crescendo&&u.tempo){u.tempo=0;ev.push({k:'tempo',u:u.uid,v:0})}else if(s.tempo){const b=u.tempo||0;u.tempo=Math.min(3,b+s.tempo);if(u.tempo!==b)ev.push({k:'tempo',u:u.uid,v:u.tempo})}
  // Dusk Dash: landing the final blow lets her move again right away
  if(s.again&&u.alive&&tg.some(t=>!t.alive)){u.atb=100;ev.push({k:'again',u:u.uid})}
  if(critN&&u.alive&&rlBs(u,'sunspire')){u.atb=Math.min(100,u.atb+15);ev.push({k:'atb',u:u.uid,v:15})} // Sunspire 4
  if(B.ready&&!B._counter){B.ready=false;for(const x of B.side[0])if(x.alive&&rlBs(x,'archivist')>=6&&x.cds.some(c=>c>0)){x.cds=x.cds.map(()=>0);ev.push({k:'ready',u:x.uid})}} // Archivist 6
  if(!B._counter)rlTick(u,ev);
  rlCheck(B,ev);return ev;
}
function rlCheck(B,ev){
  if(B.status!=='go')return;
  if(!B.side[0].some(u=>u.alive)){B.status='lose';ev.push({k:'end',r:'lose'});return}
  if(!B.side[1].some(u=>u.alive&&!u.inert)){B.side[1].forEach(u=>{if(u.alive){u.alive=false;u.hp=0;ev.push({k:'die',u:u.uid})}});
    if(B.wave<B.waves.length-1){B.wave++;B.loadWave();ev.push({k:'wave',n:B.wave})}else{B.status='win';ev.push({k:'end',r:'win'})}}
}
/* simple tactical AI, used for enemies, arena defense and auto-battle */
function rlAI(B,u){
  const mine=B.side[u.side].filter(x=>x.alive),foes=B.side[1-u.side].filter(x=>x.alive&&!rlVeiled(B,x)),dead=B.side[u.side].some(x=>!x.alive&&!x.revived);
  // against someone who dodges, skills for every enemy come first
  const L=[2,1,0];if(foes.length&&foes.every(x=>x.dodge))L.sort((a,b)=>(u.sk[a]&&u.sk[a].tg==='e1')-(u.sk[b]&&u.sk[b].tg==='e1'));
  for(const i of L){if(!rlUsable(u,i))continue;const s=u.sk[i];
    const heals=s.fx.some(f=>f[0]==='heal'||f[0]==='healT');
    if(s.fx.some(f=>f[0]==='revive')&&!dead&&!mine.some(x=>x.hp/x.maxHp<.5))continue;
    if(s.res&&mine.length===B.side[u.side].length&&!mine.some(x=>x.hp/x.maxHp<.6))continue;   // Second Dawn waits for a fallen or badly hurt friend
    if((s.tg==='a1'||s.tg==='aA')&&heals&&!s.fx.some(f=>RL_FX[f[0]]&&RL_FX[f[0]].buff)&&!mine.some(x=>x.hp/x.maxHp<.7))continue;
    if(i===2&&u.warns&&!u.wound){u.wound=1;u.fx.push({k:'windup',t:2});return{i:0,tid:foes[0]&&foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0].uid,warn:s.n}} // shows the big move one turn ahead
    if(i===2)u.wound=0;
    let tid;
    if(s.tg==='a1'){tid=(s.res&&B.side[u.side].find(x=>!x.alive)||mine.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]).uid}
    else if(s.tg==='e1'){if(!foes.length)continue;tid=foes.slice().sort((a,b)=>(rlAdv(u.el,b.el)-rlAdv(u.el,a.el))*.4+(a.hp/a.maxHp-b.hp/b.maxHp))[0].uid}
    return{i,tid};
  }
  return{i:0,tid:foes[0]&&foes[0].uid};
}
/* run a whole battle with AI on both sides (balance testing, previews) */
function rlSimulate(B,power){let guard=0;while(B.status==='go'&&guard++<3000){const u=rlNextActor(B);if(!u)break;const st=rlTurnStart(B,u);if(!st.can)continue;const a=rlAI(B,u);
  if(u.side===0&&typeof power==='function'&&typeof RL_CB!=='undefined'){rlCbMove(B,u,a.i,a.tid,power)}
  else if(u.side===0&&a.i>0&&typeof power==='function'){const ok=power(),pw=rlAnswer(B,u,ok);rlAct(B,u,a.i,a.tid,pw);rlAnswerFx(B,u,ok)}
  else rlAct(B,u,a.i,a.tid,u.side===0&&a.i>0&&power!=null?power:1)}return B.status}

/* ---------- world ---------- */
const rlAdj=id=>RL_EDGES.filter(e=>e[0]===id||e[1]===id).map(e=>e[0]===id?e[1]:e[0]);
// a region also stays open for anyone who has already been to a place in it, so adding a new region before it locks nobody out
const rlRegOpen=(p,r)=>RL_REG[r].req.every(b=>p.clr[b])||RL_NODES.some(n=>n.reg===r&&p.vis[n.id]);
function rlNodeOpen(p,id){return rlRegOpen(p,id[0])}
function rlVisit(p,id){p.pos=id;p.vis[id]=1;p.seen[id]=1;rlAdj(id).forEach(a=>{p.seen[a]=1});rlQ(p,'visit',{node:id})}
// fights and quests bring a team to about level 41 by the end of the story, Experience Tomes do the rest
const rlStageXp=lv=>Math.round(100+lv*lv*.17);

/* ---------- quests ---------- */
// only goals that can be done today: the arena is open, there is a stone for a summon, a labyrinth lets the student in
const RL_DAILYCAN={da:()=>rlCfg().arena,ds:p=>rlStonesOf(p).length>0,dd:p=>rlMazesIn(p).length>0};
function rlDailies(p){const d=rlDay();if(!p.daily||p.daily.day!==d){const r=rlSeed(d+(p.pulls||0)),pool=RL_DAILY.filter(q=>!RL_DAILYCAN[q.id]||RL_DAILYCAN[q.id](p)).sort(()=>r()-.5);p.daily={day:d,list:pool.slice(0,3).map(q=>({id:q.id,p:0,c:0}))}}return p.daily}
function rlQ(p,t,o){
  const hit=(goal)=>{if(goal.t!==t)return 0;if(goal.node&&goal.node!==o.node)return 0;if(goal.el&&goal.el!==o.el)return 0;return o.n||1};
  for(const Q of RL_QUESTS){const s=p.q[Q.id];if(!s||s.done)continue;const g=Q.goal;
    if(t==='tower'&&g.t==='tower'){s.p=Math.max(s.p,o.n)}else s.p+=hit(g);
    if(t==='winAny'&&g.t==='win'&&false)s.p+=0;
    if(s.p>=g.n){s.p=g.n;s.done=1}}
  const dl=rlDailies(p);for(const s of dl.list){const D=RL_DAILY.find(x=>x.id===s.id);if(s.p>=D.goal.n)continue;if(D.goal.t===t)s.p=Math.min(D.goal.n,s.p+(o.n||1))}
}
function rlReward(p,rw,lv){const got=[];if(!rw)return got;RLS.paid=true;
  if(rw.gold){p.gold+=rw.gold;got.push({k:'gold',v:rw.gold})}
  if(rw.tomes){p.tomes+=rw.tomes;got.push({k:'tomes',v:rw.tomes})}
  for(let r=1;r<=5;r++)if(rw['sk'+r]){rlSktGive(p,r,rw['sk'+r]);got.push({k:'sk'+r,v:rw['sk'+r]})}
  for(const k in RL_STONES)if(rw[k]&&rlStoneOn(k)){p[k]=(p[k]||0)+rw[k];got.push({k,v:rw[k]})}
  if(rw.energy){p.energy+=rw.energy;got.push({k:'energy',v:rw.energy})}
  if(rw.xp){p.team.forEach(id=>rlGiveXp(p,id,rw.xp));got.push({k:'XP',v:rw.xp})}
  if(rw.find)got.push({k:'gear',g:rlFindPiece(p,rw.find[0],{slot:rw.find[1],r:'rare'})});
  if(rw.core)got.push({k:'mat',m:'core_'+rw.core[0],v:rlGather(p,'core_'+rw.core[0],rw.core[1])});
  if(rw.gear){const g=rw.set&&RL_SETS[rw.set].reg?rlSetPiece(p,RL_SETS[rw.set].reg,rw.gear):rlGearNew(p,{r:rw.gear,set:rw.set});got.push({k:'gear',g})}
  return got}

/* ---------- battle rewards ---------- */
// A lost fight pays a quarter of its experience (Albert, Dec 22, 2026), so every try moves the team forward. Losing on purpose doesn't pay:
// it takes RL_LOSS.right right answer in that fight (a short fight asks only a few questions), and each place pays for RL_LOSS.most lost fights a day (all wandering monsters count as one).
const RL_LOSS={part:.25,right:1,most:3};
const rlLossKey=c=>c.camp?c.camp+'-'+(c.packs||[]).join(''):c.maze?c.maze+'-'+c.room:c.node||c.side||(c.wild?'wild':c.lamp?'lamp':c.fold?'fold':c.tut?'tut':'other');
// ctx.right: right answers in this fight. Returns 1 when it pays, else why not: 'right' or 'most'
function rlLossPays(p,ctx){const L=p.lose&&p.lose.d===rlDay()?p.lose:p.lose={d:rlDay(),n:{}},k=rlLossKey(ctx);
  if((L.n[k]||0)>=RL_LOSS.most)return'most';if(!(ctx.right>=RL_LOSS.right))return'right';L.n[k]=(L.n[k]||0)+1;return 1}
function rlFinish(p,ctx,won,team){
  const res={won,items:[],xp:{},ups:{}};RLS.paid=true;
  if(!won){res.pays=rlLossPays(p,ctx);if(res.pays===1){const xp=Math.max(1,Math.round(rlStageXp(ctx.lv)*(ctx.xpx||1)*RL_LOSS.part));team.forEach(id=>{res.xp[id]=xp;res.ups[id]=rlGiveXp(p,id,xp)})}return res}
  const n=ctx.node&&RL_N[ctx.node],lv=ctx.lv;
  const xp=Math.round(rlStageXp(lv)*(ctx.xpx||1));team.forEach(id=>{res.xp[id]=xp;res.ups[id]=rlGiveXp(p,id,xp)});
  const gold=rlGoldAt(ctx.node||ctx.reg||ctx.camp||ctx.maze,(120+lv*lv*6+lv*40)*(ctx.kind==='boss'?2:ctx.kind==='elite'?1.5:1));p.gold+=gold;res.items.push({k:'gold',v:gold});
  let first=false;
  if(ctx.node){first=!p.clr[ctx.node];p.clr[ctx.node]=(p.clr[ctx.node]||0)+1;
    if(first&&ctx.kind==='boss')res.items.push(...rlReward(p,{stones:1}))}
  if(ctx.kind==='dungeon'){const D=RL_DUNGEON[ctx.node];{const r=rlSktRoll(ctx.node[0]);rlSktGive(p,r,1);res.items.push({k:'sk'+r,v:1})}const g=rlGearNew(p,{r:rlDropRarity(lv,8+ctx.tier*4),set:rlRand(D.sets)});res.items.push({k:'gear',g});if(Math.random()<.35){p.tomes++;res.items.push({k:'tomes',v:1})}rlQ(p,'dungeon',{node:ctx.node})}
  else{const reg=n?n.reg:ctx.reg||(ctx.camp||ctx.maze||'g')[0],boss=ctx.kind==='boss',elite=ctx.kind==='elite';
    // the region's starter set: always from a boss and from the first win at a place
    if(first||boss||Math.random()<(elite?.75:.32)){const g=rlFindPiece(p,reg,{mons:boss?null:ctx.mons,r:boss||Math.random()<(elite?.6:.3)?'rare':'common'});if(g)res.items.push({k:'gear',g})}
    // a boss's own material, which raises crafted gear to epic and legendary: 3 on the first win, then 1, or 2 when nobody was knocked out
    if(n&&ctx.kind==='boss'){const v=first?3:ctx.clean?2:1;rlGather(p,'core_'+n.reg,v);res.items.push({k:'mat',m:'core_'+n.reg,v})}
    if(n&&boss)res.items.push(...rlReward(p,first?rlSktRw(n.id):{['sk'+rlSktRoll(n.reg)]:1}))}
  res.items.push(...rlParts(p,ctx.mons));
  if(ctx.node)rlQ(p,'win',{node:ctx.node});rlQ(p,'winAny',{});
  (ctx.kills||[]).forEach(k=>{p.kills[k]=(p.kills[k]||0)+1;rlQ(p,'kill',{el:k});rlQ(p,'killAny',{})});
  if(p.gear.length>300){const spare=p.gear.filter(g=>!rlOwner(p,g.i)&&g.lv===0&&g.r==='common');spare.slice(0,p.gear.length-300).forEach(g=>{p.gold+=rlSellVal(g)});const ids=new Set(spare.slice(0,p.gear.length-300).map(g=>g.i));p.gear=p.gear.filter(g=>!ids.has(g.i))}
  res.first=first;return res;
}

/* ---------- arena (ratings and defense teams live in the shared class state) ---------- */
const RL_TIERS=[{n:'Bronze',min:0,c:'#b9774a'},{n:'Silver',min:1100,c:'#c9ccd6'},{n:'Gold',min:1250,c:'#ffd60a'},{n:'Platinum',min:1400,c:'#6fe3d6'},{n:'Diamond',min:1600,c:'#7ab8ff'},{n:'Legend',min:1850,c:'#ff8a1f'}];
const rlTier=r=>{let t=RL_TIERS[0];for(const x of RL_TIERS)if(r>=x.min)t=x;return t};
function rlArena(sid){if(!state.arena)state.arena={};if(!state.arena[sid])state.arena[sid]={r:1000,w:0,l:0,def:null,log:[],day:'',used:0};return state.arena[sid]}
// who a record belongs to, and whether two students meet in the arena: the same class, a linked one, or every class if the teacher said so.
// A student only has their own class's students, so someone from a linked class is known by the name on their arena record
const rlArenaName=id=>S(id)?S(id).name:state.arena&&state.arena[id]&&state.arena[id].n||'Someone';
function rlArenaMeets(s,id){const o=S(id);if(!o)return!!(state.arena[id].n&&state.arena[id].isle===rlHmIsle(s.classId));return rlCfg().arenaScope==='all'||o.classId===s.classId||rlHmIsle(o.classId)===rlHmIsle(s.classId)}
const rlArenaFar=(s,id)=>S(id)?S(id).classId!==s.classId:true;
function rlArenaSign(s){const a=rlArena(s.id),isle=rlHmIsle(s.classId);if((a.def||a.live)&&(a.isle!==isle||a.n!==s.name)){a.isle=isle;a.n=s.name;save()}}
function rlSnapshot(p,ids){return{t:Date.now(),sq:1,u:ids.filter(id=>p.heroes[id]).map(id=>{const h=p.heroes[id],s=rlHeroStats(p,id);delete s.sets;delete s.cnt;return{id,lv:h.lv,st:h.st,sk:h.sk.slice(),s}})}}
function rlBots(){const r=rlSeed('bots'+rlWeek()),ids=RL_HEROES.map(h=>h.id);return[[850,'Archive Cadet',3],[1000,'Page Warden',8],[1150,'Ink Knight',16],[1350,'Grand Scribe',26],[1600,'Keeper of Tomes',38]].map(([rt,n,lv],i)=>{const left=ids.slice(),team=[0,1,2,3].map(()=>left.splice(Math.floor(r()*left.length),1)[0]);return{bot:1,id:'bot'+i,name:n,r:rt,def:{u:team.map(id=>{const st=lv>=26?3:lv>=8?2:1,s=rlBaseStats(id,lv,st);const k=1+lv/90;return{id,lv,st,sk:[2,2,2],s:{...s,hp:Math.round(s.hp*k),atk:rlR1(s.atk*k),def:rlR1(s.def*k)}}})}}})}
const rlExpect=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
function rlArenaResult(sid,opp,won){
  const me=rlArena(sid),K=32,ea=rlExpect(me.r,opp.r),dA=Math.round(K*((won?1:0)-ea));
  me.r=Math.max(0,me.r+dA);won?me.w++:me.l++;
  if(!opp.bot){const o=rlArena(opp.id),eb=rlExpect(o.r,me.r-dA),dB=Math.round(K*((won?0:1)-eb));o.r=Math.max(0,o.r+dB);o.log.unshift({t:Date.now(),by:sid,won:!won,d:dB});o.log=o.log.slice(0,10)}
  return dA;
}
function rlArenaLeft(sid){const a=rlArena(sid),c=rlCfg();if(a.day!==rlDay()){a.day=rlDay();a.used=0}return c.arenaDaily>0?Math.max(0,c.arenaDaily-a.used):Infinity}
