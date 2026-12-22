/* ================================================================
   THE MERCHANT — four rare goods a day, for gold
   A page of the trading stand's window (realm-market.js). The stock is
   drawn from the date and the class, so a whole class sees the same
   kinds of goods, and it changes at midnight. Each can be bought once a day.
   What is sold fits the lands the student has reached.
   p.shop = {d: day, b: [places already bought]}
   Also sells mounts, each once its land's boss is beaten (realm-ride.js)
   ================================================================ */
const RL_SHOPCORE={g:2500,e:6000,t:6000,l:12000,d:12000,s:17000,a:25000};
const RL_SHOPDAILY=[['tome','Study tome','Up to 1500 XP',1800],['energy','Trail rations','+20 energy',1500],['crate','Gear crate','Rare or better gear',7000]];
// c: price, b: the boss to beat first. p.mounts: the ones they own, p.mount: the one that comes when called
const RL_MOUNTS={wolf:{n:'Silver wolf',c:25000,b:'g8',d:'Fast'},
  ember:{n:'Ember wolf',c:25000,b:'e8',d:'Fast'},
  stag:{n:'Forest stag',c:60000,b:'t8',d:'Faster'},
  midnight:{n:'Midnight wolf',c:150000,b:'d8',d:'Fastest'}},
  rlMounts=p=>p.mounts||(p.mount?[p.mount]:[]),RL_MOUNTHOW='Press R to ride';
const rlShopDone=p=>p.shop&&p.shop.d===rlDay()?p.shop.b:[];
// one thing: k kind, n how many, c price; the piece of gear is rolled with the day's own dice, so everyone in the class sees the same one
function rlShopStock(p,cls,day=rlDay()){
  const R=rlSeed('shop'+day+cls),pick=a=>a[Math.floor(R()*a.length)],regs=Object.keys(RL_REG).filter(r=>rlRegOpen(p,r)),beat=regs.filter(r=>RL_NODES.some(n=>n.reg===r&&n.t==='boss'&&p.clr[n.id])),top=regs.slice(-2),a=[R(),R(),R(),R()],at=(L,x)=>L[Math.floor(x*L.length)],out=[];
  const gear=()=>{const was=Math.random;Math.random=R;try{const r=a[1]<.15?'legendary':'epic',q={gid:0,gear:[]};return{k:'gear',g:rlGearNew(q,{r}),c:r==='legendary'?36000:15000}}finally{Math.random=was}},g=gear();
  const pack=()=>{const m=rlRegMat(at(top,a[2]),pick(['wood','ore','plant'])),n=30;return{k:'mat',m,n,c:rlMkMatVal(m)*n*3}};
  if(beat.length){const r=at(beat,a[0]);out.push({k:'mat',m:'core_'+r,n:1,c:RL_SHOPCORE[r]})}
  out.push(g,pack(),{k:'ess',n:10,c:6000});
  if(out.length<4){const r=at(regs,a[3]);out.push({k:'meal',m:r,n:3,c:RL_MKBASE[r]*60})}
  return out}
const rlShopName=x=>x.k==='ess'?`${x.n} essence`:x.k==='meal'?`${x.n} ${RL_MEAL[x.m].pl.toLowerCase()}`:x.k==='gear'?rlGearName(x.g):rlMkName(x);
// one short line, only where the name does not say enough
const rlShopSub=x=>x.k==='ess'?'Promotes champions':x.k==='meal'?RL_MEAL[x.m].d:x.k==='gear'?rlSt1(x.g.m,rlGearVal(x.g)):'';
const rlShopTip=x=>x.k==='gear'?rlMkSub(x):x.k==='mat'?rlMatUse(x.m):x.k==='meal'?`${RL_MEAL[x.m].d}, ${rlFights(RL_MEALF)}`:'Promotes champions';
const rlShopIcon=x=>x.k==='ess'?'<svg viewBox="0 0 48 48" class="rl-mi" style="--sc:#b970ff" aria-hidden="true"><path class="g3" d="M24 3l15 21-15 21L9 24z"/><path class="g2" d="M24 9l10 15H14z"/><path class="g1" d="M24 9l-3 15h-7zM21 24h6l-3 15z"/></svg>':x.k==='meal'?rlMealIcon(x.m):rlMkIcon(x);
function rlShopBuy(p,cls,i){const x=rlShopStock(p,cls)[i],b=rlShopDone(p);if(!x||b.includes(i)||p.gold<x.c)return null;p.gold-=x.c;p.shop={d:rlDay(),b:[...b,i]};
  if(x.k==='ess')p.ess.any=(p.ess.any||0)+x.n;else if(x.k==='meal')rlMeals(p)[x.m]=(rlMeals(p)[x.m]||0)+x.n;else rlMkAdd(p,x);return x}
// hours until the stock changes
const rlShopLeft=()=>{const d=new Date(),h=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/36e5);return h>1?`${h} hours`:'under an hour'};
// pictures of the three things that are always there
const RL_SHOPPIC={tome:'<svg viewBox="0 0 48 48" class="rl-mi" aria-hidden="true"><path d="M9 9h13q2 0 2 3v28q-1-3-4-3H9z" fill="#4a7fd0"/><path d="M39 9H26q-2 0-2 3v28q1-3 4-3h11z" fill="#6ea2ea"/><path d="M13 15h7M13 20h7M28 15h7M28 20h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',energy:'',crate:rlGearIcon(6,'thornwood')};
function rlShopHTML(s,p){const b=rlShopDone(p),c=rlCfg();
  return`<div class="rl-shoph"><h4>Merchant</h4><span class="muted">New in ${rlShopLeft()}</span></div><div class="rlk-ts">${rlShopStock(p,s.classId).map((x,i)=>{const got=b.includes(i),n=esc(rlShopName(x));
    return rlMkTile({cls:'rlk-good '+(got?'got ':'')+(x.k==='gear'?x.g.r:x.k==='mat'&&RL_MAT[x.m].t==='core'?'epic':''),icon:rlShopIcon(x),name:n,sub:esc(rlShopSub(x)),tip:rlShopTip(x),btn:rlMkBtn('rlShopGet',i,got?'Bought':rlMkCost(x.c),!got&&p.gold>=x.c,true,got?'':`Buy ${rlShopName(x)} for ${rlNum(x.c)} gold`)})}).join('')}${RL_SHOPDAILY.filter(x=>x[0]!=='energy'||c.energy).map(x=>rlMkTile({icon:x[0]==='energy'?`<span class="rl-mi rlk-big">${RL_ICON.energy}</span>`:RL_SHOPPIC[x[0]],name:x[1],sub:x[2],btn:rlMkBtn('rlBuy',x[0],rlMkCost(x[3]),p.gold>=x[3],true,`Buy ${x[1]} for ${rlNum(x[3])} gold`)})).join('')}</div>
  <h4>Mounts</h4><div class="rlk-ts">${Object.entries(RL_MOUNTS).map(([k,m])=>{const got=rlMounts(p).includes(k),on=p.mount===k,shut=!p.clr[m.b];return rlMkTile({cls:on?'on':'',icon:`<img src="models/realm/ride-${k}.webp" alt="">`,name:m.n,sub:on?RL_MOUNTHOW:m.d,btn:on?'<span class="good">✓ Riding</span>':got?rlMkBtn('rlMountUse',k,'Ride',true):rlMkBtn('rlMountGet',k,shut?`Beat ${esc(RL_N[m.b].boss[2])}`:rlMkCost(m.c),!shut&&p.gold>=m.c,true)})}).join('')}</div>`}
Object.assign(REALM_ACTIONS,{
  rlShop(){rlMarket('all')},
  rlMountGet(d){const M=rlUI().modal,m=Object.hasOwn(RL_MOUNTS,d.v)&&RL_MOUNTS[d.v];if(!m)return;
    confirmBox(`Buy the ${m.n.toLowerCase()}?`,`You pay ${rlNum(m.c)} gold. You have ${rlNum(P_().gold)}. It is yours for good.`,'Buy',()=>{rlUI().modal=M;const p=P_();if(rlMounts(p).includes(d.v)||!p.clr[m.b]||p.gold<m.c)return render();p.gold-=m.c;p.mounts=[...rlMounts(p),d.v];p.mount=d.v;Object.assign(M,{note:`The ${m.n.toLowerCase()} is yours! ${RL_MOUNTHOW}`,bad:false});rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()})},
  rlMountUse(d){const p=P_();if(!rlMounts(p).includes(d.v))return;p.mount=d.v;rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()},
  rlShopGet(d){const p=P_(),M=rlUI().modal,s=S(ui.sId),i=+d.v,x=rlShopStock(p,s.classId)[i],day=rlDay();if(!x)return;
    confirmBox(`Buy ${rlShopName(x)}?`,`You pay ${rlNum(x.c)} gold. You have ${rlNum(p.gold)}.`,'Buy',()=>{rlUI().modal=M;const got=day===rlDay()&&rlShopBuy(P_(),s.classId,i);Object.assign(M,got?{note:`You bought ${rlShopName(got)}!`,bad:false}:{note:'The stock has just changed. Take another look.',bad:true});rlSave(ui.sId);render()})}
});
(function(){const st=document.createElement('style');st.textContent=`
.rlk h4{margin:0}.rl-shoph{display:flex;justify-content:space-between;align-items:baseline}.rlk-big{display:grid;place-items:center}.rlk-big>*{transform:scale(2)}.rlk-p .rl-gi{width:56px;height:56px}
@media(max-width:600px){.rlk .rl-bhead h3{width:auto;flex:1}.rlk .rl-bhead>.rl-pill{margin-right:74px;padding:4px 10px}.rlk .rl-btabs{order:3}}
`;document.head.appendChild(st)})();
