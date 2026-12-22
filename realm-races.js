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
const rlRaceGold=reg=>RL_MKBASE[reg]*100;
function rlRcStart(s){const isle=rlHmIsle(s.classId),key=store.kind+s.id+isle;if(RLRC.on===key)return;if(RLRC.un)RLRC.un();Object.assign(RLRC,{on:key,list:[],un:null,st:''});
  const got=L=>{RLRC.st='on';RLRC.list=L.filter(d=>d&&d.sid);if(typeof rl3dPush==='function')rl3dPush()};
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>got(Object.values(rlLocal.all('races')).filter(d=>d.isle===isle)),0);return}
  RLRC.un=LIVE.db.collection('races').where('isle','==',isle).onSnapshot(sn=>got(sn.docs.map(d=>d.data())),e=>{console.warn('Races',e);RLRC.st='off'})}
// for each land: my best, and the three fastest
function rlRaceBest(s,p){const out={},mine=p.race||{};for(const reg in RL_REG){const L=RLRC.list.filter(d=>d.sid!==s.id&&d[reg]>0).map(d=>[String(d.name||'A student'),d[reg]]);if(mine[reg])L.push([s.name,mine[reg]]);out[reg]={me:mine[reg]||0,top:L.sort((a,b)=>a[1]-b[1]).slice(0,3)}}return out}
// a race is finished. Keeps the time when it is the student's best. Returns what to tell them
function rlRaceDone(s,p,reg,ms){if(!Object.hasOwn(RL_REG,reg)||!(ms>=15000&&ms<600000))return'';const was=(p.race||{})[reg]||0,first=rlRaceBest(s,p)[reg].top[0],T=n=>`${Math.floor(n/60000)}:${(n%60000/1000).toFixed(1).padStart(4,'0')}`;
  if(was&&was<=ms)return`${T(ms)}. Your best is still ${T(was)}.`;p.race={...p.race,[reg]:ms};let t=`${T(ms)}, your best time yet!`;
  if(!was){p.gold+=rlRaceGold(reg);t=`${T(ms)}! The race keeper gives you ${rlNum(rlRaceGold(reg))} gold for your first finish here.`}
  if(first&&ms<first[1]&&RLRC.list.some(d=>d.sid!==s.id&&d[reg]>0))t+=' Nobody in class is faster!';rlSave(s.id);rlRcPost(s,p);return t}
async function rlRcPost(s,p){const isle=rlHmIsle(s.classId),id=isle+'_'+s.id,d={isle,classId:s.classId,owner:rlMkLive()?LIVE.owner:'',sid:s.id,name:s.name,at:Date.now(),...p.race};
  try{if(rlMkLive())await LIVE.db.doc('races/'+id).set(d);else{const all=rlLocal.all('races');all[id]=d;rlLocal.put('races',all);RLRC.list=[...RLRC.list.filter(x=>x.sid!==s.id),d]}}catch(e){console.warn('Race time',e)}}
const _rlBridgeRc=rl3dBridge;rl3dBridge=function(){_rlBridgeRc();window.__rlWorld.raced=(reg,ms)=>{const s=S(ui.sId),p=P_();if(!s||!p)return'';const t=rlRaceDone(s,p,reg,Math.round(ms));rl3dPush();return t}};
const _rlDataRc=rl3dData;rl3dData=function(){const d=_rlDataRc(),s=S(ui.sId),p=P_();if(s&&p){rlRcStart(s);d.race={who:Object.fromEntries(Object.keys(RL_REG).map(r=>[r,rlFolk('race keeper '+r)])),best:rlRaceBest(s,p)}}return d};
