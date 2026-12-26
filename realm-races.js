"use strict";
/* ================================================================
   RACE TIMES: the saving side of the races (realm-racing.js draws them)
   p.race = {land: the student's best time there, in ms}. The first
   finish in a land pays a little gold.
   What classmates may see is one document for each student who raced:
     races/{isle}_{sid}: {isle, classId, owner, sid, name, at, and one best time for each land by its letter}
   isle is the island their class is on, so linked classes race each other (realm-home.js).
   Until the races rules are published students see only their own times.
   ================================================================ */
const RLRC={on:'',list:[],un:null,st:''};
const rlRaceTenths=ms=>Math.round(ms/100),rlRaceT=ms=>{const t=rlRaceTenths(ms);return`${Math.floor(t/600)}:${(t%600/10).toFixed(1).padStart(4,'0')}`};
const rlRaceGold=reg=>RL_MKBASE[reg]*100;
function rlRcStart(s){const isle=rlHmIsle(s.classId),key=store.kind+s.id+isle;if(RLRC.on===key)return;if(RLRC.un)RLRC.un();Object.assign(RLRC,{on:key,list:[],un:null,st:''});
  const got=L=>{RLRC.st='on';RLRC.list=L.filter(d=>d&&d.sid);rlRcCatchUp(s,key);if(typeof rl3dPush==='function')rl3dPush()};
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>got(Object.values(rlLocal.all('races')).filter(d=>d.isle===isle)),0);return}
  RLRC.un=LIVE.db.collection('races').where('isle','==',isle).onSnapshot(sn=>got(sn.docs.map(d=>d.data())),e=>{console.warn('Races',e);RLRC.st='off'})}
// a time finished without a connection, or before the class was linked with others, is only in the student's own save. Once a visit it is put on the board
function rlRcCatchUp(s,key){if(RLRC.sent===key)return;const p=RLS.cache[s.id];if(!p||RLRC.on!==key)return;RLRC.sent=key;const d=RLRC.list.find(d=>d.sid===s.id)||{};if(Object.entries(p.race||{}).some(([r,ms])=>!(d[r]<=ms)))rlRcPost(s,p)}
// for each land: my best, and the three fastest. Times that read the same are equal, and stand in the same order on every screen
function rlRaceBest(s,p){const out={},mine=p.race||{};for(const reg in RL_REG){const L=RLRC.list.filter(d=>d.sid!==s.id&&d[reg]>0).map(d=>[String(d.name||'A student'),d[reg]]);if(mine[reg])L.push([s.name,mine[reg]]);out[reg]={me:mine[reg]||0,top:L.sort((a,b)=>rlRaceTenths(a[1])-rlRaceTenths(b[1])||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).slice(0,3)}}return out}
// a race is finished. Keeps the time when it is the student's best, and says so once it is stored (rlEarn in realm-step.js), because students close the page as soon as
// they have read it. Gives back what to tell them, or a promise of it. A slow connection doesn't hold it back for longer than RL_RCWAIT
const RL_RCWAIT=2500;
function rlRaceDone(s,p,reg,ms){if(!Object.hasOwn(RL_REG,reg)||!(ms>=15000&&ms<600000))return'';const T=rlRaceT,best=p=>(p.race||{})[reg]||0,now=()=>RLS.cache[s.id]||p;
  const still=was=>T(ms)===T(was)?`${T(ms)}, the same as your best time.`:`${T(ms)}. Your best is still ${T(was)}.`;if(best(p)&&best(p)<=ms)return still(best(p));
  // an older tab may find a save with a better time, or with the prize paid already
  const O=rlOnce(p=>{const was=best(p);if(was&&was<=ms)return null;p.race={...p.race,[reg]:ms};if(!was)p.gold+=rlRaceGold(reg);return{was}}),cut=rlMkCut();
  const kept=rlEarn(s.id,O).then(()=>{if(O.out)rlRcPost(s,now());if(typeof rl3dPush==='function')rl3dPush()});
  return Promise.race([kept,new Promise(r=>setTimeout(r,RL_RCWAIT))]).then(()=>{const was=O.out?O.out.was:best(now());if(was&&was<=ms)return still(was);
    const first=RLRC.list.filter(d=>d.sid!==s.id&&d[reg]>0).sort((a,b)=>a[reg]-b[reg])[0];let t=was?`${T(ms)}, your best time yet!`:`${T(ms)}! The race keeper gives you ${rlNum(rlRaceGold(reg))} gold for your first finish here.`;
    if(first){const d=rlRaceTenths(ms)-rlRaceTenths(first[reg]);if(d<0)t+=' Nobody in class is faster!';else if(!d)t+=` You share first place with ${first.name}!`}
    return cut?t+' No internet right now, so keep this page open until it is saved.':t})}
async function rlRcPost(s,p){const isle=rlHmIsle(s.classId),id=isle+'_'+s.id,d={isle,classId:s.classId,owner:rlMkLive()?LIVE.owner:'',sid:s.id,name:s.name,at:Date.now(),...p.race};
  try{if(rlMkLive())await LIVE.db.doc('races/'+id).set(d);else{const all=rlLocal.all('races');all[id]=d;rlLocal.put('races',all);RLRC.list=[...RLRC.list.filter(x=>x.sid!==s.id),d]}}catch(e){console.warn('Race time',e)}}
const _rlBridgeRc=rl3dBridge;rl3dBridge=function(){_rlBridgeRc();window.__rlWorld.raced=(reg,ms)=>{const s=S(ui.sId),p=P_();if(!s||!p)return'';return rlRaceDone(s,p,reg,Math.round(ms))}};
const _rlDataRc=rl3dData;rl3dData=function(){const d=_rlDataRc(),s=S(ui.sId),p=P_();if(s&&p){rlRcStart(s);d.race={who:Object.fromEntries(Object.keys(RL_REG).map(r=>[r,rlFolk('race keeper '+r)])),best:rlRaceBest(s,p)}}return d};
