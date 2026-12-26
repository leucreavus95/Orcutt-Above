/* ================================================================
   THE MERCHANT — four rare goods a day, for gold
   A page of the trading stand's window (realm-market.js). The stock is
   drawn from the date and the class, so a whole class sees the same
   kinds of goods, and it changes at midnight. Each can be bought once a day.
   What is sold fits the lands the student has reached.
   p.shop = {d: day, b: [kinds already bought: core, gear, pack, tome, meal], t: Experience Tomes bought}
   Also sells mounts, each once its land's boss is beaten (realm-ride.js)
   ================================================================ */
const RL_SHOPCORE={g:2500,e:6000,t:6000,l:12000,d:12000,s:17000,a:25000};
const RL_SHOPDAILY=[['tome','Experience Tome','1,000 XP',2500],['energy','Trail rations','+20 energy',1500],['crate','Gear crate','Random gear',7000]];
// mounts from a battle pass: never sold, listed once a student has one
const RL_SEASONMOUNTS=Object.fromEntries(PASS_THEME.map(T=>[T.key,{n:passWolf(T),d:'Fast'}]));   // realm-passes.js
// c: price, b: the boss to beat first. p.mounts: the ones they own, p.mount: the one that comes when called
const RL_MOUNTS={wolf:{n:'Silver wolf',c:25000,b:'g8',d:'Fast'},
  ember:{n:'Ember wolf',c:25000,b:'e8',d:'Fast'},
  stag:{n:'Forest stag',c:60000,b:'t8',d:'Faster'},
  midnight:{n:'Midnight wolf',c:150000,b:'d8',d:'Fastest'}},
  rlMounts=p=>p.mounts||(p.mount?[p.mount]:[]),rlMountHow=()=>rlByHand()?'Tap Ride in the world':'Press R to ride';
// Experience Tomes a day, so that gold can't replace playing; what the merchant pays for a Skill Tome, by color
const RL_SHOPTOMES=3,rlShopTomes=p=>p.shop&&p.shop.d===rlDay()?p.shop.t||0:0,RL_SKTSELL=[0,400,800,1800,5000,12000];
const rlShopDone=p=>p.shop&&p.shop.d===rlDay()?p.shop.b:[];
// one thing: at which of the day's goods it is, k kind, n how many, c price; at stays the same when a boss is beaten or a land opens during the day and the list changes. The piece of gear is rolled with the day's own dice, so everyone in the class sees the same one
function rlShopStock(p,cls,day=rlDay()){
  const R=rlSeed('shop'+day+cls),pick=a=>a[Math.floor(R()*a.length)],regs=Object.keys(RL_REG).filter(r=>rlRegOpen(p,r)),beat=regs.filter(r=>RL_NODES.some(n=>n.reg===r&&n.t==='boss'&&p.clr[n.id])),top=regs.slice(-2),a=[R(),R(),R(),R()],at=(L,x)=>L[Math.floor(x*L.length)],out=[];
  const gear=()=>{const was=Math.random;Math.random=R;try{const r=a[1]<.15?'legendary':'epic',q={gid:0,gear:[]};return{at:'gear',k:'gear',g:rlGearNew(q,{r}),c:r==='legendary'?36000:15000}}finally{Math.random=was}},g=gear();
  const pack=()=>{const m=rlRegMat(at(top,a[2]),pick(['wood','ore','plant'])),n=30;return{at:'pack',k:'mat',m,n,c:rlMkMatVal(m)*n*3}};
  if(beat.length){const r=at(beat,a[0]);out.push({at:'core',k:'mat',m:'core_'+r,n:1,c:RL_SHOPCORE[r]})}
  const t=[1,1,1,1,2,2,2,3,3,4][Math.floor(R()*10)];
  out.push(g,pack(),{at:'tome',k:'sk'+t,n:1,c:[0,2000,4000,9000,25000][t]});   // orange Skill Tomes are never for sale
  if(out.length<4){const r=at(regs,a[3]);out.push({at:'meal',k:'meal',m:r,n:3,c:RL_MKBASE[r]*60})}
  return out}
const rlShopName=x=>rlSktK(x.k)?RL_SKTN[rlSktK(x.k)]+' Skill Tome':x.k==='meal'?`${x.n} ${RL_MEAL[x.m].pl.toLowerCase()}`:x.k==='gear'?rlGearName(x.g):rlMkName(x);
// one short line, only where the name does not say enough
const rlShopSub=x=>rlSktK(x.k)?`For ${RL_SKTFOR[rlSktK(x.k)]} champions`:x.k==='meal'?RL_MEAL[x.m].d:x.k==='gear'?rlSt1(x.g.m,rlGearVal(x.g)):'';
const rlShopTip=x=>x.k==='gear'?rlMkSub(x):x.k==='mat'?rlMatUse(x.m):x.k==='meal'?`${RL_MEAL[x.m].d}, ${rlFights(RL_MEALF)}`:`Makes one skill 10% stronger. For ${RL_SKTFOR[rlSktK(x.k)]} champions`;
const rlShopIcon=x=>rlSktK(x.k)?rlItemPic('skt'+rlSktK(x.k)):x.k==='meal'?rlMealIcon(x.m):rlMkIcon(x);
function rlShopBuy(p,cls,i){const x=rlShopStock(p,cls)[i],b=rlShopDone(p);if(!x||b.includes(x.at)||p.gold<x.c)return null;p.gold-=x.c;p.shop={d:rlDay(),t:rlShopTomes(p),b:[...b,x.at]};
  if(rlSktK(x.k))rlSktGive(p,rlSktK(x.k),x.n);else if(x.k==='meal')rlMeals(p)[x.m]=(rlMeals(p)[x.m]||0)+x.n;else rlMkAdd(p,x);return x}
// hours until the stock changes
const rlShopLeft=()=>{const d=new Date(),h=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/36e5);return h>1?`${h} hours`:'under an hour'};
// pictures of the three things that are always there
const RL_SHOPPIC={tome:rlItemPic('tome'),energy:'',crate:rlGearIcon(6,'thornwood')};
function rlShopHTML(s,p){const b=rlShopDone(p),c=rlCfg();
  return`<div class="rl-shoph"><h4>Merchant</h4><span class="muted">New in ${rlShopLeft()}</span></div><div class="rlk-ts">${rlShopStock(p,s.classId).map((x,i)=>{const got=b.includes(x.at),n=esc(rlShopName(x));
    return rlMkTile({cls:'rlk-good '+(got?'got ':'')+(x.k==='gear'?x.g.r:x.k==='mat'&&RL_MAT[x.m].t==='core'?'epic':''),icon:rlShopIcon(x),name:n,sub:esc(rlShopSub(x)),tip:rlShopTip(x),btn:rlMkBtn('rlShopGet',i,got?'Bought':rlMkCost(x.c),!got&&p.gold>=x.c,true,got?'':`Buy ${rlShopName(x)} for ${rlNum(x.c)} gold`)})}).join('')}${RL_SHOPDAILY.filter(x=>x[0]!=='energy'||c.energy).map(x=>rlMkTile({icon:x[0]==='energy'?`<span class="rl-mi rlk-big">${RL_ICON.energy}</span>`:RL_SHOPPIC[x[0]],name:x[1],sub:x[0]==='tome'?`${x[2]}, ${RL_SHOPTOMES-rlShopTomes(p)} left today`:x[2],btn:x[0]==='tome'&&rlShopTomes(p)>=RL_SHOPTOMES?rlMkBtn('rlBuy',x[0],'Bought',false):rlMkBtn('rlBuy',x[0],rlMkCost(x[3]),p.gold>=x[3],true,`Buy ${x[1]} for ${rlNum(x[3])} gold`)})).join('')}</div>
  ${[1,2,3,4,5].some(r=>rlSktHave(p,r))?`<h4>Sell Skill Tomes</h4><div class="rlk-ts">${[1,2,3,4,5].filter(r=>rlSktHave(p,r)).map(r=>rlMkTile({icon:rlItemPic('skt'+r),name:RL_SKTN[r]+' Skill Tome',sub:`You have ${rlSktHave(p,r)}`,btn:rlMkBtn('rlSktSell',r,rlMkCost(RL_SKTSELL[r]),true,false,`Sell one for ${rlNum(RL_SKTSELL[r])} gold`)})).join('')}</div>`:''}
  <h4>Mounts</h4><div class="rlk-ts">${[...Object.entries(RL_MOUNTS),...Object.entries(RL_SEASONMOUNTS).filter(([k])=>rlMounts(p).includes(k))].map(([k,m])=>{const got=rlMounts(p).includes(k),on=p.mount===k,shut=!p.clr[m.b];return rlMkTile({cls:on?'on':'',icon:`<img src="models/realm/ride-${k}.webp" alt="">`,name:m.n,sub:on?rlMountHow():m.d,btn:on?'<span class="good">✓ Riding</span>':got?rlMkBtn('rlMountUse',k,'Ride',true):rlMkBtn('rlMountGet',k,shut?`Beat ${esc(RL_N[m.b].boss[2])}`:rlMkCost(m.c),!shut&&p.gold>=m.c,true)})}).join('')}</div>`}
Object.assign(REALM_ACTIONS,{
  rlSktSell(d){const r=+d.v,M=rlUI().modal,go=()=>{rlUI().modal=M;const from=P_().gold;if(!RL_SKTSELL[r]||rlSktHave(P_(),r)<1)return render();
      return rlStep(p=>{if(rlSktHave(p,r)<1)return null;rlSktGive(p,r,-1);p.gold+=RL_SKTSELL[r];return true},()=>{Object.assign(M,{note:`Sold for ${rlNum(RL_SKTSELL[r])} gold`,bad:false});render();rlReceipt({word:'Sold!',icon:rlItemPic('skt'+r),name:RL_SKTN[r]+' Skill Tome',gold:RL_SKTSELL[r],from})})};
    if(r<4)return go();confirmBox(`Sell ${r===5?'an orange':'a purple'} Skill Tome?`,`It is hard to find and makes one skill 10% stronger. You get ${rlNum(RL_SKTSELL[r])} gold.`,'Sell',go)},
  rlMountGet(d){const M=rlUI().modal,m=Object.hasOwn(RL_MOUNTS,d.v)&&RL_MOUNTS[d.v];if(!m)return;
    confirmBox(`Buy the ${m.n.toLowerCase()}?`,`You pay ${rlNum(m.c)} gold. You have ${rlNum(P_().gold)}. It is yours for good.`,'Buy',()=>{rlUI().modal=M;const from=P_().gold,can=p=>!rlMounts(p).includes(d.v)&&p.clr[m.b]&&p.gold>=m.c;if(!can(P_()))return render();
      return rlStep(p=>{if(!can(p))return null;p.gold-=m.c;p.mounts=[...rlMounts(p),d.v];p.mount=d.v;return true},()=>{Object.assign(M,{note:`The ${m.n.toLowerCase()} is yours! ${rlMountHow()}`,bad:false});if(typeof rl3dPush==='function')rl3dPush();render();rlReceipt({word:'It’s yours!',icon:`<img src="models/realm/ride-${d.v}.webp" alt="">`,name:m.n,gold:-m.c,from})})})},
  rlMountUse(d){const p=P_();if(!rlMounts(p).includes(d.v))return;p.mount=d.v;rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()},
  rlShopGet(d){const p=P_(),M=rlUI().modal,s=S(ui.sId),i=+d.v,x=rlShopStock(p,s.classId)[i],day=rlDay();if(!x)return;
    confirmBox(`Buy ${rlShopName(x)}?`,`You pay ${rlNum(x.c)} gold. You have ${rlNum(p.gold)}.`,'Buy',()=>{rlUI().modal=M;const from=P_().gold,sid=ui.sId;
      if(day!==rlDay()){const note='The stock has just changed. Take another look.';Object.assign(M,{note,bad:true});render();return rlReceipt({word:'Not this time',name:note,bad:true})}
      return rlStep(p=>rlShopBuy(p,s.classId,i),got=>{Object.assign(M,{note:`You bought ${rlShopName(got)}!`,bad:false});render();rlReceipt({word:'Bought!',icon:rlShopIcon(got),name:rlShopName(got),gold:-got.c,from});rlVilNote(sid,got)})})}
});
(function(){const st=document.createElement('style');st.textContent=`
.rlk h4{margin:0}.rl-shoph{display:flex;justify-content:space-between;align-items:baseline}.rlk-big{display:grid;place-items:center}.rlk-big>*{transform:scale(2)}.rlk-p .rl-gi{width:56px;height:56px}
.rlk .rl-bhead>.btn{min-height:40px}
/* an upright phone: the head with Close, the gold and the four tabs stays while the goods scroll by, and so does what was just bought or sold */
@media(max-width:600px) and (min-height:501px){.modal.rlk{padding-top:0}.rlk-top{display:block;position:sticky;top:0;z-index:4;margin:0 -20px;padding:14px 20px 10px;background:#14111f;border-bottom:1px solid rgba(255,255,255,.12)}.rlk .rl-bhead{gap:10px}.rlk-top .rlk-note{position:static;margin-top:8px;padding:0;background:none}.rlk .rl-bhead h3{width:auto;flex:1;margin:0}.rlk .rl-bhead>.rl-pill{padding:4px 10px}.rlk .rl-bhead>.btn{position:static}
.rlk .rl-btabs{order:3;display:grid;grid-template-columns:.8fr .8fr 1.15fr 1.1fr;gap:6px}.rlk .rl-btabs .pill{min-width:0;min-height:44px;padding:4px;font-size:14px;line-height:1.1;white-space:normal}}
`;document.head.appendChild(st)})();
