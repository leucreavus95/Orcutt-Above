"use strict";
/* ================================================================
   VILLAGERS' GOODS: supply and demand at the trading stands
   (Albert, Dec 23, 2026). The villagers of each land put a few packs of
   their land's own materials on their stand. The whole class buys from the
   same packs, one of each for every student, and new ones come every six
   hours (p.vil = {w: six hours, b: [things already bought]}).
   Once a day the price of each thing moves with what was bought that day,
   from the villagers, the merchant and classmates, and with what classmates
   paid each other.
   Classmates' sales follow the same price: the stand's suggestion and the
   fair range move with it (rlMkWorth in realm-market.js).
   One small document for each island, stock/{isle}: w is the six hours it
   something was last bought in, json is {thing: [packs sold in these six hours, packs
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
// Everything else that is bought counts too (Albert, Dec 23): what classmates buy from each other, and the merchant's materials and gear.
// These sales are kept in the same document under '+copper' or '+*epic' (gear by its rarity): [how many today, how many of them from
// classmates, what those cost in percent of the suggested price, added up, price in percent]. The last one is only used for things no villager sells
const rlVilName=x=>x.k==='mat'?x.m:x.k==='gear'?'*'+x.g.r:'',rlVilMany=x=>x.k==='mat'?x.n:1;
const RL_VILALL=[...Object.keys(RL_MAT),...RL_GRAR.map(r=>'*'+r)],RL_VILSOLD=new Set(Object.values(RL_VILGOODS).flat());
// how many a day are a lot. For villagers' goods: all of a day's packs in one land
const rlVilLot=k=>RL_VILSOLD.has(k)?rlVilPack(k)[0]*rlVilPack(k)[1]*RL_VILDAY:k[0]==='*'?4:({core:4,made:4,shard:20,food:40})[RL_MAT[k].t]||40;
const rlVilTrue=k=>k[0]==='*'||RL_MAT[k].t==='core'||RL_MAT[k].t==='made'?1:5;   // so many bought from classmates before their prices say anything
const RL_VILPAID=[15,5];   // paid this many percent more or less than suggested: the price moves by so many points
const rlVilIn=(q,a=RL_VILLOW,b=RL_VILHIGH)=>Math.max(a,Math.min(b,q));
// what is in a document, checked, as classmates' browsers write it
function rlVilRead(d){const out={w:0,g:{},x:{}};if(!d||!Number.isInteger(d.w))return out;out.w=d.w;let j=null;try{j=JSON.parse(d.json)}catch(e){}
  const at=(k,n)=>{const x=j&&Object.hasOwn(j,k)&&j[k];return Array.isArray(x)&&x.length===n&&x.every(Number.isInteger)?x:null};
  for(const r in RL_VILGOODS)for(const m of RL_VILGOODS[r]){const k=rlVilKey(r,m),x=at(k,3),n=rlVilPack(m)[1];if(x)out.g[k]=[rlVilIn(x[0],0,n),rlVilIn(x[1],0,n*RL_VILDAY),rlVilIn(x[2])]}
  for(const k of RL_VILALL){const x=at('+'+k,4);if(x){const n=rlVilIn(x[1],0,99999);out.x[k]=[rlVilIn(x[0],0,99999),n,rlVilIn(x[2],0,n*900),rlVilIn(x[3])]}}
  return out}
// and back: only what is not as usual. The rules allow 2,000 letters; on a day so busy that it would be more, the other sales are left out
function rlVilText(st){const g={},x={};for(const k in st.g){const[a,b,q]=st.g[k];if(a||b||q!==100)g[k]=st.g[k]}
  for(const k in st.x){const[a,,,q]=st.x[k];if(a||q!==100)x['+'+k]=st.x[k]}
  const all=JSON.stringify({...g,...x});return all.length<1950?all:JSON.stringify(g)}
// by how many points a price moves after a day: how much was bought, and what classmates paid
function rlVilStep(q,k,[,n,sum]){const paid=n>=rlVilTrue(k)?sum/n-100:0;return RL_VILMOVE.find(([s])=>q>=s)[1]+(paid>=RL_VILPAID[0]?RL_VILPAID[1]:paid<=-RL_VILPAID[0]?-RL_VILPAID[1]:0)}
// the same, as it stands in the six hours w. A new day moves the prices once, by the last day something was bought on: days without any buyer (weekends, holidays) change nothing
function rlVilRoll(st,w=rlVilNow()){if(w<=st.w)return st;const g={},x={},day=st.w&&rlVilDay(w)!==rlVilDay(st.w),none=[0,0,0,100];
  for(const r in RL_VILGOODS)for(const m of RL_VILGOODS[r]){const k=rlVilKey(r,m),a=st.g[k]||[0,0,100],o=st.x[m]||none;
    g[k]=day?[0,0,rlVilIn(a[2]+rlVilStep((a[1]*rlVilPack(m)[0]+o[0])/rlVilLot(m),m,o))]:[0,a[1],a[2]]}
  for(const k in st.x){const o=st.x[k];if(!day)x[k]=o;else if(!RL_VILSOLD.has(k)){
      // nobody lays these out every day, so one that isn't bought goes back toward its usual price instead of getting cheaper
      const q=o[0]?rlVilIn(o[3]+rlVilStep(o[0]/rlVilLot(k),k,o)):o[3]+Math.sign(100-o[3])*Math.min(5,Math.abs(100-o[3]));if(q!==100)x[k]=[0,0,0,q]}}
  return{w,g,x}}
// a sale outside the villagers' packs. pct: what a classmate paid, in percent of the suggested price; none for the merchant
function rlVilAdd(st,x,pct){const k=rlVilName(x),n=rlVilMany(x);if(!RL_VILALL.includes(k))return st;const o=st.x[k]||[0,0,0,100];
  return{...st,x:{...st.x,[k]:[o[0]+n,o[1]+(pct?n:0),o[2]+(pct?Math.round(Math.min(900,pct)*n):0),o[3]]}}}
const rlVilAt=(st,r,m)=>st.g[rlVilKey(r,m)]||[0,0,100];
const rlVilCost=(st,r,m)=>{const v=rlMkMatVal(m)*rlVilPack(m)[0]*RL_VILX*rlVilAt(st,r,m)[2]/100;return Math.round(v/5)*5};
/* ---------- the class's stock ---------- */
const RLVIL={got:null};   // got: null until it is known; it stays null where the database doesn't hand it out, and the villagers are left out then
const rlVilState=()=>RLVIL.got&&rlVilRoll(RLVIL.got);
// what a thing costs today, in percent of its usual price. A material: the middle of all lands that sell it
function rlVilRate(x){const st=rlVilState(),k=rlVilName(x);return st&&k?rlVilRateIn(st,k):100}
function rlVilRateIn(st,k){if(!RL_VILSOLD.has(k))return(st.x[k]||[0,0,0,100])[3];const L=Object.keys(RL_VILGOODS).filter(r=>RL_VILGOODS[r].includes(k));return L.reduce((a,r)=>a+rlVilAt(st,r,k)[2],0)/L.length}
function rlVilGot(d){RLVIL.got=rlVilRead(d);if(!RLMK.busy)rlMkNews()}
// listens along with the offers (rlMkStart). Returns how to stop
function rlVilStart(isle){RLVIL.got=null;if(!rlMkLive()){if(store.kind==='local')rlVilGot(rlLocal.all('stock')[isle]);return()=>{}}
  return LIVE.db.doc('stock/'+isle).onSnapshot(d=>rlVilGot(d.exists?d.data():null),e=>{console.warn('Villagers’ goods',e);RLVIL.got=null})}
const rlVilHad=(p,k,w=rlVilNow())=>!!p.vil&&p.vil.w===w&&p.vil.b.includes(k);   // one pack of each for every student, so the first can't empty the stand
const rlVilDoc=(s,st)=>({isle:rlHmIsle(s.classId),classId:s.classId,owner:rlMkLive()?LIVE.owner:'',w:st.w,json:rlVilText(st)});
// a classmate's offer was bought: part of the same step as the trade (rlMkBuy). Nothing where the stock can't be read
const rlVilPath=sid=>RLVIL.got?'stock/'+rlHmIsle(S(sid).classId):'';
function rlVilSale(sid,doc,o){const st=rlVilRoll(rlVilRead(doc)),k=rlVilName(o.give);return rlVilDoc(S(sid),rlVilAdd(st,o.give,o.want.n/(rlMkVal(o.give)*rlVilRateIn(st,k)/100)*100))}
// the merchant sold a material or a piece of gear. By itself, after the purchase: if it gets lost, only the count misses it
async function rlVilNote(sid,x){const k=rlVilPath(sid);if(!k||!RL_VILALL.includes(rlVilName(x)))return;let doc=null;
  try{await rlSafe(sid,[k],(p,docs)=>({[k]:doc=rlVilDoc(S(sid),rlVilAdd(rlVilRoll(rlVilRead(docs[k])),x))}));if(!rlMkLive())rlVilGot(doc)}catch(e){if(e.mk==='stale')rlMkStale(sid);else console.warn('Merchant count',e)}}
// buys one pack at the price the student saw
async function rlVilBuy(sid,r,m,c){const s=S(sid),isle=rlHmIsle(s.classId),k='stock/'+isle,[n,packs]=rlVilPack(m);let doc=null;
  RLMK.busy=true;try{await rlSafe(sid,[k],(p,docs)=>{const st=rlVilRoll(rlVilRead(docs[k])),x=rlVilAt(st,r,m);
      if(!rlRegOpen(p,r)||p.gold<c)throw rlMkErr('short');if(x[0]>=packs||rlVilHad(p,rlVilKey(r,m),st.w))throw rlMkErr('gone');if(rlVilCost(st,r,m)!==c)throw rlMkErr('price');
      p.gold-=c;rlMkAdd(p,{k:'mat',m,n});p.vil={w:st.w,b:[...(p.vil&&p.vil.w===st.w?p.vil.b:[]),rlVilKey(r,m)]};
      return{[k]:doc=rlVilDoc(s,{...st,g:{...st.g,[rlVilKey(r,m)]:[x[0]+1,x[1]+1,x[2]]}})}})}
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
    confirmBox(`Buy ${rlMkName(x)}?`,`You pay ${rlNum(c)} gold. You have ${rlNum(p.gold)}.`,'Buy',()=>{rlUI().modal=M;rlMkDo(()=>rlVilBuy(ui.sId,r,m,c),()=>`You bought ${rlMkName(x)}!`,'rlVilGet'+m,{word:'Bought!',icon:rlMkIcon(x),name:rlMkName(x),gold:-c})})}
});
(function(){const st=document.createElement('style');st.textContent=`.rlk-tr{white-space:nowrap;font-weight:700}.rlk-tr.up{color:#ff9d6b}.rlk-tr.down{color:#5fe0b0}`;document.head.appendChild(st)})();
