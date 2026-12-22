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
const RL_SHOPDAILY=[['tome','Study tome','Up to 1500 champion XP, one level at most',1800],['energy','Trail rations','+20 energy',1500],['crate','Gear crate','Random rare or better gear',7000]];
// c: price, b: the boss to beat first. p.mounts: the ones they own, p.mount: the one that comes when called
const RL_MOUNTS={wolf:{n:'Silver wolf',c:25000,b:'g8',d:'Trots as fast as you sprint without using stamina, and gallops when you sprint.'},
  ember:{n:'Ember wolf',c:25000,b:'e8',d:'Its mane glows like the lava land it comes from. As fast as the silver wolf.'},
  stag:{n:'Forest stag',c:60000,b:'t8',d:'Leaves grow in its mane. Faster than the silver and ember wolves.'},
  midnight:{n:'Midnight wolf',c:150000,b:'d8',d:'The best of them all. Nothing trots or gallops faster.'}},
  rlMounts=p=>p.mounts||(p.mount?[p.mount]:[]),RL_MOUNTHOW='Press R, or the Ride button, to call it.';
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
const rlShopSub=x=>x.k==='ess'?'Promotes champions to more stars':x.k==='meal'?`Whole team: ${RL_MEAL[x.m].d} for ${rlFights(RL_MEALF)}`:x.k==='gear'?rlMkSub(x):rlMatUse(x.m);
const rlShopIcon=x=>x.k==='ess'?'<svg viewBox="0 0 48 48" class="rl-mi" style="--sc:#b970ff" aria-hidden="true"><path class="g3" d="M24 3l15 21-15 21L9 24z"/><path class="g2" d="M24 9l10 15H14z"/><path class="g1" d="M24 9l-3 15h-7zM21 24h6l-3 15z"/></svg>':x.k==='meal'?rlMealIcon(x.m):rlMkIcon(x);
function rlShopBuy(p,cls,i){const x=rlShopStock(p,cls)[i],b=rlShopDone(p);if(!x||b.includes(i)||p.gold<x.c)return null;p.gold-=x.c;p.shop={d:rlDay(),b:[...b,i]};
  if(x.k==='ess')p.ess.any=(p.ess.any||0)+x.n;else if(x.k==='meal')rlMeals(p)[x.m]=(rlMeals(p)[x.m]||0)+x.n;else rlMkAdd(p,x);return x}
// hours until the stock changes
const rlShopLeft=()=>{const d=new Date(),h=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/36e5);return h>1?`${h} hours`:'less than an hour'};
function rlShopHTML(s,p){const b=rlShopDone(p),c=rlCfg();
  return`<p class="muted">Rare goods, one of each a day. New stock in ${rlShopLeft()}.</p><div class="rlk-shop">${rlShopStock(p,s.classId).map((x,i)=>{const got=b.includes(i),q=x.k==='gear'?x.g.r:x.k==='mat'&&RL_MAT[x.m].t==='core'?'epic':'rare';
    return`<div class="rlk-good ${q}${got?' got':''}">${rlShopIcon(x)}<b>${esc(rlShopName(x))}</b><span class="muted">${esc(rlShopSub(x))}</span><button class="btn${!got&&p.gold>=x.c?' pri':''}" data-a="rlShopGet" data-v="${i}" ${got||p.gold<x.c?'disabled':''} aria-label="Buy ${esc(rlShopName(x))} for ${rlNum(x.c)} gold">${got?'Bought':`${RL_ICON.gold} ${rlNum(x.c)}`}</button></div>`}).join('')}</div>
  <h4>To ride</h4><div class="rlk-mounts">${Object.entries(RL_MOUNTS).map(([k,m])=>{const got=rlMounts(p).includes(k),on=p.mount===k,shut=!p.clr[m.b],can=got||!shut&&p.gold>=m.c;return`<div class="rlk-mount${on?' got':''}"><img src="models/realm/ride-${k}.webp" alt=""><div><b>${m.n}</b><span class="muted">${on?RL_MOUNTHOW:m.d}</span></div>${on?'<span class="good">Your ride</span>':`<button class="btn${can&&!got?' pri':''}" data-a="${got?'rlMountUse':'rlMountGet'}" data-v="${k}" ${can?'':'disabled'}>${got?'Ride this one':shut?`Beat ${esc(RL_N[m.b].n)} first`:`${RL_ICON.gold} ${rlNum(m.c)}`}</button>`}</div>`}).join('')}</div>
  <h4>Always in stock</h4><div class="rlk-shop low">${RL_SHOPDAILY.filter(x=>x[0]!=='energy'||c.energy).map(x=>`<button class="rl-buy" data-a="rlBuy" data-v="${x[0]}" ${p.gold<x[3]?'disabled':''}><b>${x[1]}</b><span class="muted">${x[2]}</span><span>${RL_ICON.gold}${rlNum(x[3])}</span></button>`).join('')}</div>`}
Object.assign(REALM_ACTIONS,{
  rlShop(){rlMarket('shop')},
  rlMountGet(d){const M=rlUI().modal,m=Object.hasOwn(RL_MOUNTS,d.v)&&RL_MOUNTS[d.v];if(!m)return;
    confirmBox(`Buy the ${m.n.toLowerCase()}?`,`You pay ${rlNum(m.c)} gold. You have ${rlNum(P_().gold)}. It is yours for good.`,'Buy',()=>{rlUI().modal=M;const p=P_();if(rlMounts(p).includes(d.v)||!p.clr[m.b]||p.gold<m.c)return render();p.gold-=m.c;p.mounts=[...rlMounts(p),d.v];p.mount=d.v;Object.assign(M,{note:`The ${m.n.toLowerCase()} is yours! ${RL_MOUNTHOW}`,bad:false});rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()})},
  rlMountUse(d){const p=P_();if(!rlMounts(p).includes(d.v))return;p.mount=d.v;rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()},
  rlShopGet(d){const p=P_(),M=rlUI().modal,s=S(ui.sId),i=+d.v,x=rlShopStock(p,s.classId)[i],day=rlDay();if(!x)return;
    confirmBox(`Buy ${rlShopName(x)}?`,`You pay ${rlNum(x.c)} gold. You have ${rlNum(p.gold)}.`,'Buy',()=>{rlUI().modal=M;const got=day===rlDay()&&rlShopBuy(P_(),s.classId,i);Object.assign(M,got?{note:`You bought ${rlShopName(got)}!`,bad:false}:{note:'The stock has just changed. Take another look.',bad:true});rlSave(ui.sId);render()})}
});
(function(){const st=document.createElement('style');st.textContent=`
.rlk-shop{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.rlk-shop.low{grid-template-columns:repeat(3,minmax(0,1fr))}.rlk h4{margin:4px 0 0}
.rlk-good{--q:#4aa8ff;display:flex;flex-direction:column;align-items:center;gap:7px;padding:16px 12px 12px;border-radius:14px;text-align:center;background:radial-gradient(circle at 50% 18%,color-mix(in srgb,var(--q) 26%,transparent),rgba(255,255,255,.04) 62%);border:1.5px solid color-mix(in srgb,var(--q) 60%,transparent)}.rlk-good.epic{--q:#b970ff}.rlk-good.legendary{--q:#ff9f1c}
.rlk-mounts{display:grid;gap:8px}.rlk-mount{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:14px;align-items:center;padding:8px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1.5px solid rgba(190,210,235,.4)}.rlk-mount img{width:96px;height:80px;object-fit:contain}.rlk-mount div{display:flex;flex-direction:column;line-height:1.4}
.rlk-good .rl-mi{width:76px;height:76px}.rlk-good .rl-gtile{width:76px}.rlk-good>.muted{font-size:13px;line-height:1.35;flex:1}.rlk-good .btn{width:100%}.rlk-good.got{opacity:.5}
@media(max-width:760px){.rlk-mount{grid-template-columns:72px minmax(0,1fr)}.rlk-mount img{width:72px}.rlk-mount>.btn,.rlk-mount>.good{grid-column:1/-1;text-align:center}.rlk-shop{grid-template-columns:repeat(2,minmax(0,1fr))}.rlk-shop.low{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(st)})();
