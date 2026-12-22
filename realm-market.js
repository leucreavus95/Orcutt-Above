/* ================================================================
   THE TRADING STAND — students swap goods with classmates
   One offer = one thing given for one thing wanted. The goods leave the
   student's save the moment the offer goes up and are held in the offer,
   so nothing can be promised twice. Offers are the documents market/{id}:
     sid: who posted it   give, want: goods as JSON   st: 'open' or 'sold'
     by: who took it      t: when it went up          classId, owner
   Every step changes the save and the offer in ONE Firestore transaction,
   so a closed tab or a lost connection can't lose or copy anything.
   p.tn counts a student's trades. firestore.rules refuses a save with a
   lower count, so an old tab can't bring traded goods back.
   Goods: {k:'mat',m,n}, {k:'gold',n} or {k:'gear',g}.
   Opened by the stand in every village (realm-gather.js) with rlMarket().
   ================================================================ */
const RL_MKMAX=5,RL_MKDAYS=3,RL_MKFAIR=3;   // offers per student; days an offer stays up; one side may be worth at most this many times the other
/* ---------- goods ---------- */
const RL_MKBASE={g:10,e:20,t:20,l:35,d:35,s:50,a:70};
const rlMkMatVal=k=>{const M=RL_MAT[k];return M.t==='part'?15:M.t==='core'?RL_MKBASE[M.reg]*25:RL_MKBASE[M.reg]};
function rlMkGearVal(g){const r=RL_SETS[g.set].reg,q=RL_GRAR.indexOf(g.r);return Math.round(rlSellVal(g)*1.5+(r?rlRecipe(r,g.s).reduce((a,x)=>a+rlMkMatVal(x.k)*x.n,0)+RL_CRAFT_GOLD[r]*.5+Math.max(0,q-1)*rlMkMatVal('core_'+r):0))}
const rlMkVal=x=>x.k==='gold'?x.n:x.k==='gear'?rlMkGearVal(x.g):rlMkMatVal(x.m)*x.n;
// offers are written by classmates' browsers, so everything in them is checked before it is shown or taken
function rlMkClean(x){const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;if(!x||typeof x!=='object')return null;
  if(x.k==='gold')return int(x.n,1,999999)?{k:'gold',n:x.n}:null;
  if(x.k==='mat')return Object.hasOwn(RL_MAT,x.m)&&int(x.n,1,999)?{k:'mat',m:x.m,n:x.n}:null;
  const g=x.k==='gear'&&x.g;if(!g||!Object.hasOwn(RL_SETS,g.set)||!int(g.s,0,11)||!RL_GRAR.includes(g.r)||!RL_SLOTS[g.s].main.includes(g.m)||!int(g.lv,0,rlGearMax(g))||!Array.isArray(g.sub)||g.sub.length>4)return null;
  const sub=g.sub.map(q=>Array.isArray(q)&&RL_SUBKEYS.includes(q[0])&&typeof q[1]==='number'&&q[1]>0&&q[1]<=RL_GSTAT[q[0]].sub[1]*6?[q[0],q[1]]:null);
  return sub.includes(null)?null:{k:'gear',g:{s:g.s,set:g.set,r:g.r,lv:g.lv,m:g.m,sub}}}
const rlMkReg=x=>x.k==='mat'?RL_MAT[x.m].reg:x.k==='gear'?RL_SETS[x.g.set].reg||RL_SETS[x.g.set].find:null;
const rlMkOpen=(p,x)=>{const r=rlMkReg(x);return!r||rlRegOpen(p,r)};   // only goods from lands the student has reached
const rlMkHas=(p,x)=>x.k==='gold'?p.gold>=x.n:x.k==='mat'?rlMatHave(p,x.m)>=x.n:!!p.gear.find(g=>g.i===x.i&&!rlOwner(p,g.i));
function rlMkTake(p,x){if(!rlMkHas(p,x))return false;if(x.k==='gold')p.gold-=x.n;else if(x.k==='mat')rlMatSpend(p,x.m,x.n);else p.gear=p.gear.filter(g=>g.i!==x.i);return true}
function rlMkAdd(p,x){if(x.k==='gold')p.gold+=x.n;else if(x.k==='mat'){const b=rlRaw(x.m)?p.store:p.mat;b[x.m]=(b[x.m]||0)+x.n}else p.gear.push({...JSON.parse(JSON.stringify(x.g)),i:p.gid++})}
const rlMkMatN=k=>k==='gold'?'Gold ore':RL_MAT[k].n;   // so it isn't mistaken for coins
const rlMkName=x=>x.k==='gold'?`${rlNum(x.n)} gold`:x.k==='mat'?`${x.n} ${RL_MAT[x.m].t==='food'&&x.n!==1&&RL_MAT[x.m].pl||rlMkMatN(x.m).toLowerCase()}`:`${rlGearName(x.g)} +${x.g.lv}`;
const rlMkFair=(a,b)=>{const q=rlMkVal(a)/rlMkVal(b);return q<=RL_MKFAIR+1e-9&&q>=1/RL_MKFAIR-1e-9};

/* ---------- offers: Firestore on the site, this browser's storage in a local copy ---------- */
const RLMK={list:[],on:'',st:'',un:null,seen:{},busy:false};
const rlMkLive=()=>store.kind==='live'&&typeof LIVE!=='undefined'&&!!LIVE.db;
const rlMkLocal={all(){try{return JSON.parse(localStorage.getItem('clutch-market')||'{}')}catch(e){return{}}},put(o){localStorage.setItem('clutch-market',JSON.stringify(o));rlMkGot(Object.entries(o))}};
function rlMkParse(id,d){try{const give=rlMkClean(JSON.parse(d.give)),want=rlMkClean(JSON.parse(d.want));return give&&want&&(d.st==='open'||d.st==='sold')?{id,sid:d.sid,cid:d.classId,give,want,st:d.st,by:d.by||null,t:+d.t||0}:null}catch(e){return null}}
const rlMkOld=o=>o.st==='open'&&Date.now()-o.t>RL_MKDAYS*864e5;
const rlMkMine=sid=>RLMK.list.filter(o=>o.sid===sid),rlMkOthers=s=>RLMK.list.filter(o=>o.sid!==s.id&&o.cid===s.classId&&o.st==='open'&&!rlMkOld(o)&&S(o.sid));
function rlMkGot(docs){RLMK.st='on';RLMK.list=docs.map(([id,d])=>rlMkParse(id,d)).filter(Boolean).sort((a,b)=>b.t-a.t);
  const news=rlMkMine(ui.sId).filter(o=>o.st==='sold'&&!RLMK.seen[o.id]);news.forEach(o=>RLMK.seen[o.id]=1);
  if(news.length&&!RLMK.busy){const w=S(news[0].by);toast(news.length>1?`${news.length} of your trades went through. Collect your goods at a trading stand.`:`${w?w.name:'A classmate'} took your trade. Collect ${rlMkName(news[0].want)} at a trading stand.`)}
  const M=typeof rlUI==='function'&&rlUI().modal;if(M&&M.t==='market')render()}
// listens to the class's offers while the student is in the Realm
function rlMkStart(s){const key=store.kind+s.id+s.classId;if(RLMK.on===key)return;if(RLMK.un)RLMK.un();Object.assign(RLMK,{on:key,list:[],st:'wait',un:null,seen:{}});
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>rlMkGot(Object.entries(rlMkLocal.all())),0);else RLMK.st='off';return}
  const c=LIVE.db.collection('market'),q=LIVE.role==='teacher'?c.where('owner','==',LIVE.owner):c.where('classId','==',s.classId);
  RLMK.un=q.onSnapshot(sn=>rlMkGot(sn.docs.map(d=>[d.id,d.data()])),e=>{console.warn('Trading stand',e);RLMK.st='off';const M=rlUI().modal;if(M&&M.t==='market')render()})}

/* ---------- one safe step: the save and the offer change together, or not at all ---------- */
const rlMkErr=c=>Object.assign(new Error(c),{mk:c});
// pick(offer): is the step still possible? edit(p,offer): changes the save, false if it can't. put(offer): the offer's new fields, null to remove it
async function rlMkStep(sid,id,{pick,edit,put}){
  clearTimeout(RLS.timers[sid]);while(RLS.busy[sid])await new Promise(r=>setTimeout(r,40));   // a normal save must not slip in between
  RLS.busy[sid]=true;RLMK.busy=true;let hit=null;
  try{
    const p=RLS.cache[sid],tn=p.tn||0,tk=Math.random().toString(36).slice(2),next=o=>{const c=JSON.parse(JSON.stringify(p));if(!edit(c,o))throw rlMkErr('short');c.tn=tn+1;c.tk=tk;return c};
    const read=d=>{const o=d&&rlMkParse(id,d);if(!pick(o))throw rlMkErr('gone');return o};
    if(!rlMkLive()){const all=rlMkLocal.all(),o=read(all[id]),c=next(o),f=put(o);if(f)all[id]={...all[id],...f};else delete all[id];localStorage.setItem('clutch-realm-'+sid,JSON.stringify(c));hit=o||{};rlMkLocal.put(all)}
    else{const ref=LIVE.db.doc('market/'+id),mine=LIVE.db.doc('realm/'+sid);let last=null;
      try{await LIVE.db.runTransaction(async T=>{const[sv,of]=[await T.get(mine),await T.get(ref)];if(sv.exists&&(sv.data().tn||0)!==tn)throw rlMkErr('stale');
        const o=read(of.exists?of.data():null),f=put(o);last=o||{};T.set(mine,lRealmDoc(sid,next(o)));if(!f)T.delete(ref);else if(of.exists)T.update(ref,f);else T.set(ref,f)});hit=last}
      catch(e){if(e.mk)throw e;
        // the answer got lost on the way, or someone else was a moment faster: the save's last trade (tk) says which
        const sv=await mine.get({source:'server'}).catch(()=>null);if(!sv)throw e;const d=sv.exists?sv.data():{};
        if(d.tk===tk&&last)hit=last;else if((d.tn||0)!==tn)throw rlMkErr('stale');
        else{const of=await ref.get({source:'server'}).catch(()=>null);if(of&&!pick(of.exists?rlMkParse(id,of.data()):null))throw rlMkErr('gone');throw e}}}
    edit(p,hit.id?hit:null);p.tn=tn+1;p.tk=tk;   // the live save may have changed since, so it gets the same edit, not a copy
    return hit}
  finally{RLS.busy[sid]=false;RLMK.busy=false;if(hit||RLS.again[sid]){RLS.again[sid]=false;rlSave(sid)}}}
// a save was refused: if another tab has traded since, its save is the true one
async function rlMkStale(sid){if(!rlMkLive())return false;const d=await LIVE.db.doc('realm/'+sid).get({source:'server'}).catch(()=>null),p=RLS.cache[sid];
  if(!d||!d.exists||!p||(d.data().tn||0)<=(p.tn||0))return false;let v=null;try{v=rlMigrate(JSON.parse(d.data().json))}catch(e){}if(!v)return false;
  RLS.cache[sid]=v;RLS.again[sid]=false;if(ui.sId===sid&&ui.sTab==='realm'){Object.assign(rlUI(),{modal:null,hero:null});render();toast('You traded in another tab or on another device, so your Realm was loaded again.')}return true}
const rlMkPost=(sid,give,want)=>{const id=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random()).replace(/[^\w-]/g,''),s=S(sid),held=rlMkClean(give);
  if(!held||!rlMkClean(want)||!rlMkFair(held,want)||rlMkMine(sid).length>=RL_MKMAX)return Promise.reject(rlMkErr('short'));
  return rlMkStep(sid,id,{pick:o=>!o,edit:p=>rlMkTake(p,give),put:()=>({sid,classId:s.classId,owner:rlMkLive()?LIVE.owner:'',give:JSON.stringify(held),want:JSON.stringify(want),st:'open',by:null,t:Date.now()})})};
const rlMkBuy=(sid,id)=>rlMkStep(sid,id,{pick:o=>o&&o.st==='open'&&o.sid!==sid&&!rlMkOld(o),edit:(p,o)=>rlMkOpen(p,o.give)&&rlMkTake(p,o.want)&&(rlMkAdd(p,o.give),true),put:()=>({st:'sold',by:sid})});
// the owner takes the goods: what was paid for a finished trade, or their own things back
const rlMkFetch=(sid,id,st)=>rlMkStep(sid,id,{pick:o=>o&&o.sid===sid&&o.st===st,edit:(p,o)=>(rlMkAdd(p,st==='sold'?o.want:o.give),true),put:()=>null});

/* ---------- the stand's window ---------- */
function rlMarket(){const p=P_(),n=rlStow(p);if(n)rlSave(ui.sId);if(RLMK.st==='off')RLMK.on='';rlMkStart(S(ui.sId));rlUI().modal={t:'market',tab:rlMkMine(ui.sId).some(o=>o.st==='sold')?'mine':'all',f:'all',give:null,want:null,gt:'mat',wt:'mat',note:''};render()}
const rlMkIcon=x=>x.k==='gold'?`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`:x.k==='mat'?rlMatIcon(x.m):rlGearTile(x.g);
const rlMkSub=x=>x.k==='gear'?[rlSt1(x.g.m,rlGearVal(x.g)),...x.g.sub.map(q=>rlSt1(q[0],q[1]))].join(', '):x.k==='mat'?({wood:'Wood',ore:'Metal',plant:'Plant',food:'Food',part:'Enemy part',core:'Boss material'})[RL_MAT[x.m].t]+(RL_MAT[x.m].reg?' from '+RL_REG[RL_MAT[x.m].reg].n:''):'';
const rlMkSide=(l,x,note)=>`<div class="rlk-side"><i>${l}</i>${rlMkIcon(x)}<div><b>${esc(rlMkName(x))}</b><span class="muted">${note||esc(rlMkSub(x))}</span></div></div>`;
const rlMkLeft=o=>{const h=Math.max(1,Math.ceil((o.t+RL_MKDAYS*864e5-Date.now())/36e5));return h>=24?rlPlural(Math.round(h/24),'day')+' left':rlPlural(h,'hour')+' left'};
const rlMkCan=(p,o)=>rlMkOpen(p,o.give)&&rlMkHas(p,o.want)&&o.want.k!=='gear';
function rlMkAll(s,p,M){const F=[['all','Everything'],['can','I can trade now'],['mat','Materials'],['gear','Gear']],all=rlMkOthers(s),L=all.filter(o=>M.f==='all'||(M.f==='can'?rlMkCan(p,o):o.give.k===M.f));
  return`<div class="rl-bregs">${F.map(([k,n])=>`<button class="pill" data-a="rlMkF" data-v="${k}" style="--sc:#ffd23f" aria-pressed="${M.f===k}">${n}</button>`).join('')}</div>
  <div class="rlk-list">${L.map(o=>{const can=rlMkCan(p,o),have=o.want.k==='gold'?p.gold:o.want.k==='mat'?rlMatHave(p,o.want.m):0,shut=!rlMkOpen(p,o.give);return`<div class="rlk-row">${rlMkSide('You get',o.give,shut?`Reach ${esc(RL_REG[rlMkReg(o.give)].n)} first`:'')}${rlMkSide('You give',o.want,`You have ${rlNum(have)}`)}<div class="rlk-act"><span class="muted">${esc(S(o.sid).name)}<br>${rlMkLeft(o)}</span><button class="btn${can?' pri':''}" data-a="rlMkBuy" data-v="${esc(o.id)}" ${can&&!RLMK.busy?'':'disabled'}>${shut?'Locked':can?'Trade':'Not enough'}</button></div></div>`}).join('')||`<div class="rlk-none"><p>${all.length?'No offers like that right now.':'No offers from classmates yet.'}</p><button class="btn pri" data-a="rlMkTab" data-v="make">Make an offer</button></div>`}</div>`}
const rlMkMats=p=>Object.keys(RL_MAT).filter(k=>!RL_MAT[k].reg||rlRegOpen(p,RL_MAT[k].reg));
const rlMkMax=(p,x,give)=>!give?(x.k==='gold'?999999:999):x.k==='gold'?Math.min(999999,p.gold):Math.min(999,rlMatHave(p,x.m));
function rlMkPick(p,M,give){const w=give?'give':'want',t=give?M.gt:M.wt,x=M[w],kinds=[['mat','Materials'],...give?[['gear','Gear']]:[],['gold','Gold']],mats=rlMkMats(p).filter(k=>!give||rlMatHave(p,k)>0),gear=p.gear.filter(g=>!rlOwner(p,g.i)).sort((a,b)=>rlMkGearVal(b)-rlMkGearVal(a));
  return`<div class="panel rlk-pick"><div class="spread"><h4>${give?'You give':'You want'}</h4><div class="rl-btabs">${kinds.map(([k,n])=>`<button class="pill" data-a="rlMkKind" data-v="${k}" data-w="${w}" aria-pressed="${t===k}">${n}</button>`).join('')}</div></div>
  ${t==='gold'?`<div class="rlk-gold">${rlMkIcon({k:'gold'})}<span class="muted">${give?`You have ${rlNum(p.gold)} gold`:'Ask for gold'}</span></div>`:`<div class="rlk-grid${t==='gear'?' gear':''}">${t==='mat'?mats.map(k=>`<button class="rlk-c" data-a="rlMkSet" data-w="${w}" data-v="${k}" aria-pressed="${!!x&&x.m===k}" title="${esc(rlMkMatN(k))}" aria-label="${esc(rlMkMatN(k))}">${rlMatIcon(k)}<span>${esc(rlMkMatN(k))}</span>${give?`<b class="num">${rlMatHave(p,k)}</b>`:''}</button>`).join('')||'<p class="muted">You have no materials yet. Chop, mine and pick some first.</p>'
    :gear.map(g=>`<button class="rlk-c" data-a="rlMkGear" data-v="${g.i}" aria-pressed="${!!x&&x.i===g.i}" title="${esc(rlGearName(g))}">${rlGearTile(g)}<span>${esc(rlGearName(g))}</span></button>`).join('')||'<p class="muted">You have no spare gear. Pieces a champion wears can’t be traded.</p>'}</div>`}
  ${x&&x.k!=='gear'?`<div class="rlk-n"><button class="btn sm" data-a="rlMkN" data-w="${w}" data-v="-1" aria-label="Less">−</button><input type="number" class="num" inputmode="numeric" data-c="rlMkNum" data-w="${w}" id="rlk-${w}" value="${x.n}" min="1" max="${rlMkMax(p,x,give)}" aria-label="How many"><button class="btn sm" data-a="rlMkN" data-w="${w}" data-v="1" aria-label="More">+</button><b>${x.k==='gold'?'gold':esc(rlMkMatN(x.m))}</b></div>`:x?`<p class="muted rlk-n">${esc(rlMkSub(x))}</p>`:''}</div>`}
// the rate, as a unit rate students know from class
function rlMkRate(a,b){if(a.k==='gear'||b.k==='gear')return'';const[u,v]=a.n<=b.n?[a,b]:[b,a],r=Math.round(v.n/u.n*100)/100,nm=(x,n)=>rlMkName({...x,n}).replace(/^\S+ /,'');return`That is ${r===v.n/u.n?'':'about '}${r<100?r:rlNum(r)} ${nm(v,r)} for each ${nm(u,1)}.`}
function rlMkMake(s,p,M){const n=rlMkMine(s.id).length;if(n>=RL_MKMAX)return`<div class="rlk-none"><p>You already have ${RL_MKMAX} offers up. Collect or take back one first.</p><button class="btn pri" data-a="rlMkTab" data-v="mine">See my offers</button></div>`;
  const a=M.give,b=M.want,both=a&&b,q=both?rlMkVal(b)/rlMkVal(a):1,ok=both&&rlMkFair(a,b)&&rlMkHas(p,a),pos=Math.max(2,Math.min(98,50+Math.log(q)/Math.log(RL_MKFAIR)*38));
  const word=q>RL_MKFAIR+1e-9?'You are asking for too much. No one can post a trade this uneven.':q<1/RL_MKFAIR-1e-9?'You are giving away too much. No one can post a trade this uneven.':q>1.35?'You ask for a bit more than you give.':q<.74?'You give a bit more than you ask for.':'A fair trade.';
  return`<div class="rlk-make">${rlMkPick(p,M,true)}${rlMkPick(p,M,false)}</div>
  <div class="panel rlk-sum">${both?`<div class="rlk-deal"><b>${esc(rlMkName(a))}</b> for <b>${esc(rlMkName(b))}</b><span class="muted">${esc(rlMkRate(a,b))}</span></div><div class="rlk-fair"><div class="rlk-bar"><i style="left:${pos}%"></i></div><span class="${ok?q<=1.35&&q>=.74?'good':'muted':'bad'}">${word}</span></div>`:'<p class="muted">Pick what you give and what you want. The stand suggests a fair amount, and you can change it.</p>'}<button class="btn pri" data-a="rlMkPost" ${ok&&!RLMK.busy?'':'disabled'}>Post offer</button></div>`}
function rlMkMy(s){const L=rlMkMine(s.id).sort((a,b)=>(b.st==='sold')-(a.st==='sold')||b.t-a.t);
  return`<p class="muted">${L.length} of ${RL_MKMAX} offers used. The stand holds your goods until a classmate takes the trade or you take them back.</p><div class="rlk-list">${L.map(o=>{const sold=o.st==='sold',w=sold&&S(o.by);return`<div class="rlk-row${sold?' sold':''}">${rlMkSide(sold?'You gave':'You give',o.give)}${rlMkSide(sold?'You got':'You want',o.want)}<div class="rlk-act"><span class="${sold?'good':'muted'}">${sold?`${esc(w?w.name:'A classmate')} took it!`:rlMkOld(o)?'Time ran out':rlMkLeft(o)}</span><button class="btn${sold?' pri':''}" data-a="rlMkFetch" data-v="${esc(o.id)}" ${RLMK.busy?'disabled':''}>${sold?'Collect':'Take back'}</button></div></div>`}).join('')||'<div class="rlk-none"><p>You have no offers up.</p><button class="btn pri" data-a="rlMkTab" data-v="make">Make an offer</button></div>'}</div>`}
function rlMarketHTML(s,p){const M=rlUI().modal,sold=rlMkMine(s.id).filter(o=>o.st==='sold').length,shut=rlCfg().market===false?'Your teacher has closed the trading stand for now.':RLMK.st==='off'?'The trading stand can’t be reached right now. Try again later.':RLMK.st!=='on'?'Opening the stand…':'';
  return`<div class="rl-bhead"><h3>Trading stand</h3><div class="rl-btabs" role="group" aria-label="What to do">${[['all','Offers'],['make','Make an offer'],['mine','My offers']].map(([k,n])=>`<button class="pill" data-a="rlMkTab" data-v="${k}" aria-pressed="${M.tab===k}">${n}${k==='mine'&&sold?` <span class="rlk-new num">${sold}</span>`:''}</button>`).join('')}</div><button class="btn sm" data-a="rlModalX">Close</button></div>${M.note?`<p class="${M.bad?'bad':'good'} rlk-note" role="status">${esc(M.note)}</p>`:''}
  ${shut&&!(rlCfg().market===false&&M.tab==='mine'&&RLMK.st==='on')?`<div class="rlk-none"><p>${shut}</p>${rlCfg().market===false&&M.tab!=='mine'?'<button class="btn" data-a="rlMkTab" data-v="mine">See my offers</button>':''}</div>`:M.tab==='make'?rlMkMake(s,p,M):M.tab==='mine'?rlMkMy(s):rlMkAll(s,p,M)}`}
const _rlModalK=rlModal;
rlModal=function(s,p){const M=rlUI().modal;return M&&M.t==='market'?`<div class="scrim rl-bmodal-s" data-a="rlModalClose"><div class="modal rl-bmodal rlk" role="dialog" aria-modal="true" aria-label="Trading stand">${rlMarketHTML(s,p)}</div></div>`:_rlModalK(s,p)};
// a fair amount to start from, for the side that was not just touched
function rlMkEven(p,M,w){const o=w==='give'?'want':'give',a=M[w],b=M[o];if(!a||!b||b.k==='gear')return;b.n=Math.max(1,Math.min(rlMkMax(p,b,o==='give'),Math.round(rlMkVal(a)/rlMkVal({...b,n:1}))))}
async function rlMkDo(job,good){if(RLMK.busy)return;const M=rlUI().modal,sid=ui.sId;const pr=job();render();
  try{const o=await pr;if(M)Object.assign(M,{note:good(o),bad:false})}
  catch(e){if(e.mk==='stale')return void await rlMkStale(sid);if(!e.mk)console.warn('Trade',e);if(M)Object.assign(M,{bad:true,note:e.mk==='gone'?'That offer is gone. Someone else was faster.':e.mk==='short'?'You no longer have what this trade needs.':'The trade did not go through. Check your connection and try again. Nothing was lost.'})}
  render()}
const rlMkSetN=(p,M,w,n)=>{const x=M[w];if(!x||x.k==='gear')return;x.n=Math.max(1,Math.min(rlMkMax(p,x,w==='give'),Math.round(n)||1));M.note=''};
Object.assign(REALM_ACTIONS,{
  rlMkTab(d){Object.assign(rlUI().modal,{tab:d.v,note:''});render()},
  rlMkF(d){Object.assign(rlUI().modal,{f:d.v,note:''});render()},
  rlMkKind(d){const p=P_(),M=rlUI().modal,w=d.w;M[w==='give'?'gt':'wt']=d.v;M[w]=d.v==='gold'&&(w==='want'||p.gold>0)?{k:'gold',n:w==='give'?Math.min(100,p.gold):100}:null;
    if(M[w]){const o=w==='give'?'want':'give';if(M[o]&&M[o].k==='gold')Object.assign(M,{[o]:null,[o==='give'?'gt':'wt']:'mat'});rlMkEven(p,M,'give')}M.note='';render()},
  rlMkSet(d){const p=P_(),M=rlUI().modal,w=d.w,o=w==='give'?'want':'give';if(M[o]&&M[o].m===d.v)M[o]=null;const x=M[w]={k:'mat',m:d.v,n:1};x.n=Math.min(10,rlMkMax(p,x,w==='give'));if(RL_MAT[d.v].t==='core')x.n=1;rlMkEven(p,M,'give');M.note='';render()},
  rlMkGear(d){const p=P_(),M=rlUI().modal,g=p.gear.find(x=>x.i===+d.v);if(!g)return;M.give={k:'gear',i:g.i,g};rlMkEven(p,M,'give');M.note='';render()},
  rlMkN(d){const p=P_(),M=rlUI().modal,x=M[d.w];if(!x)return;rlMkSetN(p,M,d.w,x.n+(+d.v)*(x.k==='gold'?50:1));render()},
  rlMkPost(){const M=rlUI().modal,{give,want}=M;if(!give||!want)return;rlMkDo(()=>rlMkPost(ui.sId,give,want),()=>{Object.assign(M,{give:null,want:null,gt:'mat',wt:'mat',tab:'mine'});return`Your offer is up: ${rlMkName(give)} for ${rlMkName(want)}.`})},
  rlMkBuy(d){const o=RLMK.list.find(x=>x.id===d.v),M=rlUI().modal;if(!o)return;confirmBox('Make this trade?',`You give ${rlMkName(o.want)} and get ${rlMkName(o.give)}. A trade can’t be undone.`,'Trade',()=>{rlUI().modal=M;rlMkDo(()=>rlMkBuy(ui.sId,o.id),()=>`You got ${rlMkName(o.give)}!`)})},
  rlMkFetch(d){const o=RLMK.list.find(x=>x.id===d.v);if(!o)return;rlMkDo(()=>rlMkFetch(ui.sId,o.id,o.st),()=>o.st==='sold'?`You collected ${rlMkName(o.want)}.`:`You took back ${rlMkName(o.give)}.`)}
});
Object.assign(REALM_TCHANGE,{rlMkNum(el){const M=rlUI().modal;if(!M||M.t!=='market')return;rlMkSetN(P_(),M,el.dataset.w,+el.value);render()}});
/* ---------- the 3D world ---------- */
const _rlBridgeK=rl3dBridge;rl3dBridge=function(){_rlBridgeK();window.__rlWorld.market=()=>rlMarket()};
const _rlDataK=rl3dData;rl3dData=function(){const d=_rlDataK(),s=S(ui.sId);if(s){rlMkStart(s);d.gather.market=rlCfg().market!==false}return d};
(function(){const st=document.createElement('style');st.textContent=`
.modal.rlk{overflow:auto}.rlk>*{flex:none}.rlk-note{margin:0;font-weight:700}.rlk-new{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#5fe0b0;color:#10231c;font-size:13px}
.rlk-list{display:flex;flex-direction:column;gap:8px;max-height:min(60vh,520px);overflow:auto}.rlk-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 230px;gap:14px;align-items:center;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}.rlk-row.sold{border-color:#5fe0b0}
.rlk-side{display:grid;grid-template-columns:52px minmax(0,1fr);column-gap:12px;align-items:center}.rlk-side>i{grid-column:1/-1;font-style:normal;font-size:13px;color:#a9a5bd}.rlk-side .rl-mi{width:46px;height:46px}.rlk-side .rl-gtile{width:50px}.rlk-side>div{display:flex;flex-direction:column;line-height:1.3;min-width:0}.rlk-side .muted{font-size:13px}
.rlk-act{display:flex;align-items:center;justify-content:space-between;gap:10px}.rlk-act span{font-size:13px;line-height:1.35;min-width:0;overflow-wrap:anywhere}
.rlk-none{display:flex;flex-direction:column;align-items:center;gap:12px;padding:44px 12px;text-align:center}.rlk-none p{margin:0}
.rlk-make{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}.rlk-pick{display:flex;flex-direction:column;gap:10px;min-width:0}.rlk-pick h4{margin:0}.rlk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:7px;height:min(34vh,270px);overflow:auto;align-content:start}
.rlk-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:10px;border:1.5px solid transparent;background:rgba(255,255,255,.05);color:#fff;font:inherit;font-size:13px;line-height:1.2;text-align:center;cursor:pointer}.rlk-c:hover{border-color:rgba(255,255,255,.35)}.rlk-c[aria-pressed=true]{border-color:#ffd23f;background:rgba(255,210,63,.12)}.rlk-c>b{position:absolute;right:6px;top:4px}.rlk-c .rl-gtile{width:48px}
.rlk-gold{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:min(34vh,270px)}.rlk-gold .rl-mi{width:64px;height:64px}.rlk .rl-mgold .rl-gold{transform:scale(2)}
.rlk-n{display:flex;align-items:center;gap:8px;min-height:40px;margin:0}.rlk-n input{width:92px;text-align:center}.rlk-n .btn{min-width:40px;font-size:18px}
.rlk-sum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:18px;align-items:center}.rlk-sum>p{grid-column:1/3;margin:0}.rlk-deal .muted{display:block;font-size:14px}.rlk-fair span{font-size:14px}
.rlk-bar{position:relative;height:10px;margin:4px 0 8px;border-radius:6px;background:linear-gradient(90deg,#e4574e 0 12%,#e8b04a 12% 34%,#38d39f 34% 66%,#e8b04a 66% 88%,#e4574e 88%)}.rlk-bar i{position:absolute;top:-4px;width:6px;height:18px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #17131f}
@media(max-width:760px){.rlk-row,.rlk-make,.rlk-sum{grid-template-columns:minmax(0,1fr)}.rlk-sum>p{grid-column:auto}.rlk-row{gap:8px}.rlk-grid,.rlk-gold{height:200px}.rlk-list{max-height:none}}
`;document.head.appendChild(st)})();
