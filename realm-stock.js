"use strict";
/* ================================================================
   VILLAGERS' GOODS: supply and demand at the trading stands
   (Albert, Dec 23, 2026). The villagers of each land put a few packs of
   their land's own materials on their stand. The whole class buys from the
   same packs, one of each for every student, and new ones come every six
   hours (p.vil = {w: six hours, b: [things already bought]}).
   Once a day the price of each thing moves with what was bought that day.
   Classmates' sales follow the same price: the stand's suggestion and the
   fair range move with it (rlMkWorth in realm-market.js).
   One small document for each island, stock/{isle}: w is the six hours it
   was last bought in, json is {thing: [packs sold in these six hours, packs
   sold today, price in percent]}. A thing is 'g.copper': land, material.
   Nothing is written until somebody buys, so everyone works out by
   themselves what has changed since (rlVilRoll).
   Loaded after realm-merchant.js, before realm-orders.js.
   ================================================================ */
const RL_VILH=216e5,RL_VILDAY=4;                 // new goods every six hours, four times a day
const RL_VILPACK={raw:[10,3],part:[5,2]};        // how many in a pack, how many packs
const RL_VILX=4,RL_VILLOW=75,RL_VILHIGH=200;     // the usual price, times the stand's value; how far down and up it goes, in percent.
// Village orders pay 2.5 times the value with their bonus, so the lowest price (4 x 75% = 3 times) must stay above that, or gold could be made by buying
const RL_VILMOVE=[[.5,15],[.25,8],[.001,0],[0,-5]];   // sold that day, as a share of all packs: at least this much moves the price by so many points
const rlVilNow=(t=Date.now())=>Math.floor(t/RL_VILH),rlVilDay=w=>Math.floor((w-2)/RL_VILDAY);   // a day begins at 12:00 UTC, 4 AM in California
const rlVilLeft=(t=Date.now())=>{const h=Math.ceil((RL_VILH-t%RL_VILH)/36e5);return h>1?`${h} hours`:'under an hour'};
const RL_VILGOODS=Object.fromEntries(Object.keys(RL_REG).map(r=>[r,[...Object.keys(RL_MAT).filter(m=>RL_MAT[m].reg===r&&rlRaw(m)),...RL_REGPART[r]]]));
const rlVilPack=m=>RL_VILPACK[rlRaw(m)?'raw':'part'],rlVilKey=(r,m)=>r+'.'+m;
// what is in a document, checked, as classmates' browsers write it
function rlVilRead(d){const out={w:0,g:{}};if(!d||!Number.isInteger(d.w))return out;out.w=d.w;let j=null;try{j=JSON.parse(d.json)}catch(e){}
  for(const r in RL_VILGOODS)for(const m of RL_VILGOODS[r]){const k=rlVilKey(r,m),x=j&&Object.hasOwn(j,k)&&j[k],n=rlVilPack(m)[1];if(!Array.isArray(x)||!x.every(Number.isInteger))continue;
    out.g[k]=[Math.max(0,Math.min(n,x[0])),Math.max(0,Math.min(n*RL_VILDAY,x[1])),Math.max(RL_VILLOW,Math.min(RL_VILHIGH,x[2]))]}
  return out}
// the same, as it stands in the six hours w. A new day moves the prices once, by the last day something was bought on: days without any buyer (weekends, holidays) change nothing
function rlVilRoll(st,w=rlVilNow()){if(w<=st.w)return st;const g={},day=rlVilDay(w)!==rlVilDay(st.w);
  for(const r in RL_VILGOODS)for(const m of RL_VILGOODS[r]){const k=rlVilKey(r,m),x=st.g[k]||[0,0,100];
    if(!day||!st.w)g[k]=[0,x[1],x[2]];
    else{const q=x[1]/(rlVilPack(m)[1]*RL_VILDAY),by=RL_VILMOVE.find(([s])=>q>=s)[1];g[k]=[0,0,Math.max(RL_VILLOW,Math.min(RL_VILHIGH,x[2]+by))]}}
  return{w,g}}
const rlVilAt=(st,r,m)=>st.g[rlVilKey(r,m)]||[0,0,100];
const rlVilCost=(st,r,m)=>{const v=rlMkMatVal(m)*rlVilPack(m)[0]*RL_VILX*rlVilAt(st,r,m)[2]/100;return Math.round(v/5)*5};
/* ---------- the class's stock ---------- */
const RLVIL={got:null};   // got: null until it is known; it stays null where the database doesn't hand it out, and the villagers are left out then
const rlVilState=()=>RLVIL.got&&rlVilRoll(RLVIL.got);
// a material's price in percent: the middle of all lands that sell it, 100 where nobody does
function rlVilRate(m){const st=rlVilState();if(!st)return 100;const L=Object.keys(RL_VILGOODS).filter(r=>RL_VILGOODS[r].includes(m)).map(r=>rlVilAt(st,r,m)[2]);return L.length?L.reduce((a,x)=>a+x,0)/L.length:100}
function rlVilGot(d){RLVIL.got=rlVilRead(d);const M=typeof rlUI==='function'&&rlUI().modal;if(M&&M.t==='market'&&!RLMK.busy)render()}
// listens along with the offers (rlMkStart). Returns how to stop
function rlVilStart(isle){RLVIL.got=null;if(!rlMkLive()){if(store.kind==='local')rlVilGot(rlLocal.all('stock')[isle]);return()=>{}}
  return LIVE.db.doc('stock/'+isle).onSnapshot(d=>rlVilGot(d.exists?d.data():null),e=>{console.warn('Villagers’ goods',e);RLVIL.got=null})}
const rlVilHad=(p,k,w=rlVilNow())=>!!p.vil&&p.vil.w===w&&p.vil.b.includes(k);   // one pack of each for every student, so the first can't empty the stand
// buys one pack at the price the student saw
async function rlVilBuy(sid,r,m,c){const s=S(sid),isle=rlHmIsle(s.classId),k='stock/'+isle,[n,packs]=rlVilPack(m);let doc=null;
  RLMK.busy=true;try{await rlSafe(sid,[k],(p,docs)=>{const st=rlVilRoll(rlVilRead(docs[k])),x=rlVilAt(st,r,m);
      if(!rlRegOpen(p,r)||p.gold<c)throw rlMkErr('short');if(x[0]>=packs||rlVilHad(p,rlVilKey(r,m),st.w))throw rlMkErr('gone');if(rlVilCost(st,r,m)!==c)throw rlMkErr('price');
      p.gold-=c;rlMkAdd(p,{k:'mat',m,n});p.vil={w:st.w,b:[...(p.vil&&p.vil.w===st.w?p.vil.b:[]),rlVilKey(r,m)]};
      return{[k]:doc={isle,classId:s.classId,owner:rlMkLive()?LIVE.owner:'',w:st.w,json:JSON.stringify({...st.g,[rlVilKey(r,m)]:[x[0]+1,x[1]+1,x[2]]})}}})}
  finally{RLMK.busy=false}
  if(!rlMkLive())rlVilGot(doc)}
/* ---------- the stand's window ---------- */
// the land whose stand is open: the one the student stands at
const rlVilLand=(p,M)=>M.reg||(RL_N[p.pos]||{}).reg||'g';
const rlVilTrend=q=>q===100?'':`<span class="rlk-tr ${q>100?'up':'down'}" title="${q>100?'In demand':'Plenty left'}">${q>100?'▲':'▼'} ${Math.abs(q-100)}%</span>`;
function rlVilHTML(p,M){const st=rlVilState(),r=rlVilLand(p,M);if(!st||!RL_VILGOODS[r])return'';
  return`<div class="rl-shoph"><h4>Villagers</h4><span class="muted">New in ${rlVilLeft()}</span></div><div class="rlk-ts">${RL_VILGOODS[r].map(m=>{const[sold,,q]=rlVilAt(st,r,m),[n,packs]=rlVilPack(m),left=packs-sold,c=rlVilCost(st,r,m),x={k:'mat',m,n},had=rlVilHad(p,rlVilKey(r,m),st.w),on=left&&!had;
    return rlMkTile({cls:'vil'+(on?'':' got'),icon:rlMkIcon(x),name:esc(rlMkName(x)),sub:`${left} left ${rlVilTrend(q)}`,tip:rlMatUse(m),btn:rlMkBtn('rlVilGet',m,had?'Bought':left?rlMkCost(c):'Sold out',on&&p.gold>=c&&!RLMK.busy,true,on?`Buy ${rlMkName(x)} for ${rlNum(c)} gold`:'')})}).join('')}</div>`}
Object.assign(REALM_ACTIONS,{
  rlVilGet(d){const p=P_(),M=rlUI().modal,r=rlVilLand(p,M),m=d.v,st=rlVilState();if(!st||!RL_VILGOODS[r].includes(m))return;const c=rlVilCost(st,r,m),x={k:'mat',m,n:rlVilPack(m)[0]};
    confirmBox(`Buy ${rlMkName(x)}?`,`You pay ${rlNum(c)} gold. You have ${rlNum(p.gold)}.`,'Buy',()=>{rlUI().modal=M;rlMkDo(()=>rlVilBuy(ui.sId,r,m,c),()=>`You bought ${rlMkName(x)}!`)})}
});
(function(){const st=document.createElement('style');st.textContent=`.rlk-tr{white-space:nowrap;font-weight:700}.rlk-tr.up{color:#ff9d6b}.rlk-tr.down{color:#5fe0b0}`;document.head.appendChild(st)})();
