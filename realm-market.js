/* ================================================================
   THE TRADING STAND — students sell goods to classmates for gold
   One offer = one thing (give) for a price in gold (want). The goods leave
   the student's save the moment the offer goes up and are held in the offer,
   so nothing can be promised twice. Offers are the documents market/{id}:
     sid: who posted it   give, want: goods as JSON   st: 'open' or 'sold'
     by: who took it      t: when it went up          classId, owner
     isle: the class's island. Linked classes hold the same one and trade with each other
     name, who: the seller's and the buyer's name, as another class's students can't be looked up
   Every step changes the save and the offer in ONE Firestore transaction,
   so a closed tab or a lost connection can't lose or copy anything.
   p.tn counts a student's trades. firestore.rules refuses a save with a
   lower count, so an old tab can't bring traded goods back.
   Goods: {k:'mat',m,n}, {k:'gold',n} or {k:'gear',g}.
   Opened only by a shop's counter or the merchant on the square (realm-gather.js) with rlMarket().
   ================================================================ */
const RL_MKMAX=5,RL_MKDAYS=3,RL_MKFAIR=3;   // offers per student; days an offer stays up; one side may be worth at most this many times the other
/* ---------- goods ---------- */
const RL_MKBASE={g:10,e:20,t:20,l:35,d:35,s:50,a:70};
const rlMkMatVal=k=>{const M=RL_MAT[k];return M.t==='part'?15:M.t==='shard'?150:M.t==='made'?4000:M.t==='core'?RL_MKBASE[M.reg]*50:RL_MKBASE[M.reg]};
function rlMkGearVal(g){const r=RL_SETS[g.set].reg,q=RL_GRAR.indexOf(g.r);return Math.round(rlSellVal({...g,lv:0})*1.5+rlUpWorth(g)*.5+(r?rlRecipe(r,g.s).reduce((a,x)=>a+rlMkMatVal(x.k)*x.n,0)+RL_CRAFT_GOLD[r]*.5+Math.max(0,q-1)*rlMkMatVal('core_'+r):0))}
const rlMkVal=x=>x.k==='gold'?x.n:x.k==='gear'?rlMkGearVal(x.g):rlMkMatVal(x.m)*x.n;
// offers are written by classmates' browsers, so everything in them is checked before it is shown or taken
function rlMkClean(x){const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;if(!x||typeof x!=='object')return null;
  if(x.k==='gold')return int(x.n,1,999999)?{k:'gold',n:x.n}:null;
  if(x.k==='mat')return Object.hasOwn(RL_MAT,x.m)&&int(x.n,1,999)?{k:'mat',m:x.m,n:x.n}:null;
  const g=x.k==='gear'&&x.g;if(!g||!Object.hasOwn(RL_SETS,g.set)||!int(g.s,0,11)||!RL_GRAR.includes(g.r)||!RL_SLOTS[g.s].main.includes(g.m)||!int(g.lv,0,rlGearMax(g))||!Array.isArray(g.sub)||g.sub.length>4)return null;
  const sub=g.sub.map(q=>Array.isArray(q)&&RL_SUBKEYS.includes(q[0])&&typeof q[1]==='number'&&q[1]>0&&q[1]<=RL_GSTAT[q[0]].sub[1]*6?[q[0],q[1]]:null);
  const up={};for(const l of[3,6,9]){const b=g.up&&g.up[l];if(b===0)up[l]=0;else if(Array.isArray(b)&&RL_SUBKEYS.includes(b[0])&&typeof b[1]==='number'&&b[1]>0&&b[1]<=RL_GSTAT[b[0]].sub[1])up[l]=[b[0],b[1]]} // what its upgrades gave (rlUpGain)
  const no={};for(let l=2;l<=RL_UPMAX;l++)if(g.no&&int(g.no[l],1,rlUpPity(l)))no[l]=g.no[l]; // its failed tries go along to the buyer (rlUpSure)
  return sub.includes(null)?null:{k:'gear',g:{s:g.s,set:g.set,r:g.r,lv:g.lv,m:g.m,sub,up,...Object.keys(no).length&&{no}}}}
const rlMkReg=x=>x.k==='mat'?RL_MAT[x.m].reg:x.k==='gear'?RL_SETS[x.g.set].reg||RL_SETS[x.g.set].find:null;
const rlMkOpen=(p,x)=>{const r=rlMkReg(x);return!r||rlRegOpen(p,r)};   // only goods from lands the student has reached
const rlMkHas=(p,x)=>x.k==='gold'?p.gold>=x.n:x.k==='mat'?rlMatHave(p,x.m)>=x.n:!!p.gear.find(g=>g.i===x.i&&!rlOwner(p,g.i));
function rlMkTake(p,x){if(!rlMkHas(p,x))return false;if(x.k==='gold')p.gold-=x.n;else if(x.k==='mat')rlMatSpend(p,x.m,x.n);else p.gear=p.gear.filter(g=>g.i!==x.i);return true}
function rlMkAdd(p,x){if(x.k==='gold')p.gold+=x.n;else if(x.k==='mat'){const b=rlRaw(x.m)?p.store:p.mat;b[x.m]=(b[x.m]||0)+x.n}else p.gear.push({...JSON.parse(JSON.stringify(x.g)),i:p.gid++})}
const rlMkMatN=k=>RL_MAT[k].n;
const rlMkName=x=>x.k==='gold'?`${rlNum(x.n)} gold`:x.k==='mat'?`${x.n} ${x.n!==1&&RL_MAT[x.m].pl||rlMkMatN(x.m).toLowerCase()}`:`${rlGearName(x.g)} +${x.g.lv}`;
const rlMkWhat=x=>x.k==='gear'?rlGearName(x.g):rlMkName(x);
// what it is worth today: everything follows supply and demand (realm-stock.js)
const rlMkWorth=x=>rlMkVal(x)*rlVilRate(x)/100;
const rlMkFair=(a,b)=>{const q=rlMkWorth(a)/rlMkWorth(b);return q<=RL_MKFAIR+1e-9&&q>=1/RL_MKFAIR-1e-9};

/* ---------- offers: Firestore on the site, this browser's storage in a local copy ---------- */
// news for the student waits until no loading picture lies over the page (RlComic.busy), or it would be gone before anybody could read it. Two at once come one after the other
const RLTELL={l:[],on:false};
function rlTell(msg){RLTELL.l.push([ui.sId,msg]);if(RLTELL.on)return;RLTELL.on=true;(function go(){while(RLTELL.l.length&&RLTELL.l[0][0]!==ui.sId)RLTELL.l.shift();if(!RLTELL.l.length){RLTELL.on=false;return}
  if(typeof RlComic!=='undefined'&&RlComic.busy)return void setTimeout(go,250);toast(RLTELL.l.shift()[1],null,5000);setTimeout(go,5000)})()}
const RLMK={list:[],on:'',st:'',un:null,seen:{},busy:false,unv:null};
const rlMkLive=()=>store.kind==='live'&&typeof LIVE!=='undefined'&&!!LIVE.db;
function rlMkParse(id,d){try{const give=rlMkClean(JSON.parse(d.give)),want=rlMkClean(JSON.parse(d.want));return give&&want&&give.k!=='gold'&&want.k==='gold'&&(d.st==='open'||d.st==='sold')?{id,sid:d.sid,cid:d.classId,isle:d.isle||d.classId,name:String(d.name||'').slice(0,60),who:String(d.who||'').slice(0,60),give,want,st:d.st,by:d.by||null,t:+d.t||0}:null}catch(e){return null}}
const rlMkOld=o=>o.st==='open'&&Date.now()-o.t>RL_MKDAYS*864e5;
const rlMkMine=sid=>RLMK.list.filter(o=>o.sid===sid),rlMkOthers=s=>RLMK.list.filter(o=>o.sid!==s.id&&(o.cid===s.classId||o.isle===rlHmIsle(s.classId))&&o.st==='open'&&!rlMkOld(o)&&rlMkSeller(o));
const rlMkSeller=o=>S(o.sid)?S(o.sid).name:o.cid===S(ui.sId).classId?'':o.name,rlMkBuyer=o=>S(o.by)?S(o.by).name:o.who||'A classmate';   // a removed classmate has no name, and their offers don't show
function rlMkGot(docs){RLMK.st='on';RLMK.list=docs.map(([id,d])=>rlMkParse(id,d)).filter(Boolean).sort((a,b)=>b.t-a.t);
  const news=rlMkMine(ui.sId).filter(o=>o.st==='sold'&&!RLMK.seen[o.id]);news.forEach(o=>RLMK.seen[o.id]=1);
  if(news.length&&!RLMK.busy){const n=news.length,o=news[0],what=n>1?`${n} of your sales went through.`:`${rlMkBuyer(o)} bought your ${rlMkWhat(o.give)}.`;
    // at the stand the sale is right there to collect, so a line in the window says it, and nothing lies over the price
    if(rlMkShown())Object.assign(rlUI().modal,{note:what,bad:false});
    else rlTell(`${what} Collect ${n>1?'your gold':rlMkName(o.want)} at the trading stand in a shop.`)}
  // somebody else was faster while this student still reads "Buy it?": the question goes away and the window says why
  const q=ui.modal,M=rlUI().modal;if(q&&q.offer&&!RLMK.list.some(o=>o.id===q.offer&&o.st==='open')){ui.modal=null;if(M)Object.assign(M,{note:RL_MKGONE,bad:true});render();return}
  rlMkNews()}
// listens to the offers of the class, and of the classes linked with it, while the student is in the Realm
function rlMkStart(s){const key=store.kind+s.id+s.classId+rlHmIsle(s.classId);if(RLMK.on===key)return;if(RLMK.un)RLMK.un();if(RLMK.unv)RLMK.unv();Object.assign(RLMK,{on:key,list:[],st:'wait',un:null,seen:{},unv:rlVilStart(rlHmIsle(s.classId))});
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>rlMkGot(Object.entries(rlLocal.all('market'))),0);else RLMK.st='off';return}
  const c=LIVE.db.collection('market'),off=e=>{console.warn('Trading stand',e);RLMK.st='off';rlMkNews()};
  // a student's own sales are asked for by name too, so they are found again after a move to another class or island
  const Q=LIVE.role==='teacher'?[c.where('owner','==',LIVE.owner)]:[c.where('classId','==',s.classId),c.where('isle','==',rlHmIsle(s.classId)),c.where('sid','==',s.id)],got=[];
  const un=Q.map((q,i)=>q.onSnapshot(sn=>{got[i]=sn.docs.map(d=>[d.id,d.data()]);if(Q.every((_,j)=>got[j]))rlMkGot([...new Map(got.flat())])},off));RLMK.un=()=>un.forEach(f=>f())}
// a class was linked or separated: its offers go along
async function rlMkMove(cid,to){const of=d=>((S(d.sid)||{}).classId||d.classId)===cid;
  if(!rlMkLive()){const all=rlLocal.all('market');for(const k in all)if(of(all[k]))all[k].isle=to;rlLocal.put('market',all);return}
  const q=await LIVE.db.collection('market').where('owner','==',LIVE.owner).get();await Promise.all(q.docs.filter(d=>of(d.data())).map(d=>d.ref.update({isle:to})))}

/* ---------- one safe step: the save and shared documents change together, or not at all ---------- */
const rlMkErr=c=>Object.assign(new Error(c),{mk:c});
// a local copy keeps each shared collection in this browser: clutch-market, clutch-plots
const rlLocal={all(c){try{return JSON.parse(localStorage.getItem('clutch-'+c)||'{}')}catch(e){return{}}},put(c,o){localStorage.setItem('clutch-'+c,JSON.stringify(o))}};
// paths: the shared documents this step reads. run(p,docs): changes the save p and returns the documents' new fields by path (null removes one,
// a path left out stays as it is), or throws rlMkErr(why). It runs on a copy first, and again on the live save once everything is stored
const rlMkOff=()=>navigator.onLine===false||typeof LINE!=='undefined'&&LINE.lost;
async function rlSafe(sid,paths,run){
  const due=RLS.timers[sid],t0=Date.now();clearTimeout(due);delete RLS.timers[sid];
  while(RLS.busy[sid]){await new Promise(r=>setTimeout(r,40));   // a normal save must not slip in between
    // without internet that save has no end. The step has not begun, so it is called off instead of happening long after the press
    if(rlMkOff()&&Date.now()-t0>6000){if(due)rlSave(sid);throw new Error('no connection')}}
  RLS.busy[sid]=RLS.held[sid]=true;let hit=null,copy=null;
  try{
    const p=RLS.cache[sid],tn=p.tn||0,tk=Math.random().toString(36).slice(2),next=docs=>{const c=JSON.parse(JSON.stringify(p)),w=run(c,docs);c.tn=tn+1;c.tk=tk;copy=c;return[c,w]};
    if(!rlMkLive()){const cols={},of=k=>{const[c,id]=k.split('/');return[cols[c]??=rlLocal.all(c),id,c]},docs={};for(const k of paths){const[c,id]=of(k);docs[k]=c[id]||null}
      const[c,w]=next(docs);for(const k in w){const[m,id]=of(k);if(w[k])m[id]={...m[id],...w[k]};else delete m[id]}
      localStorage.setItem('clutch-realm-'+sid,JSON.stringify(c));for(const k in cols)rlLocal.put(k,cols[k]);hit=docs}
    else{const refs=paths.map(k=>LIVE.db.doc(k)),mine=LIVE.db.doc('realm/'+sid),all=L=>Object.fromEntries(paths.map((k,i)=>[k,L[i].exists?L[i].data():null]));let last=null;
      try{await LIVE.db.runTransaction(async T=>{const sv=await T.get(mine),docs=all(await Promise.all(refs.map(r=>T.get(r))));if(last&&sv.exists&&sv.data().tk===tk)return;   // Firestore tries again when an answer got lost: this step is stored already
        if(sv.exists&&(sv.data().tn||0)!==tn)throw rlMkErr('stale');
        const[c,w]=next(docs);last=docs;T.set(mine,lRealmDoc(sid,c));paths.forEach((k,i)=>{if(!(k in w))return;if(!w[k]){if(docs[k])T.delete(refs[i])}else if(docs[k])T.update(refs[i],w[k]);else T.set(refs[i],w[k])})});hit=last}
      catch(e){if(e.mk)throw e;
        // the answer got lost on the way, or someone else was a moment faster: the save's last step (tk) says which
        // Once the step was sent (last), nobody knows until the line is back, so it waits for that with the save still held (RLS.busy).
        // Without it this page would be one step behind, its next save would be refused, and everything done since would be gone
        const far={source:'server'},ask=()=>mine.get(far).catch(x=>x.code==='unavailable'||x.code==='deadline-exceeded'?null:Promise.reject(e)),db=LIVE.db;let sv=await ask();
        while(!sv&&last&&LIVE.db===db){RLS.unsure[sid]=true;await new Promise(r=>setTimeout(r,1000));sv=await ask()}
        if(!sv)throw e;const d=sv.exists?sv.data():{};
        if(d.tk===tk&&last)hit=last;else if((d.tn||0)!==tn)throw rlMkErr('stale');
        else{const L=await Promise.all(refs.map(r=>r.get(far))).catch(()=>null);if(L)run(JSON.parse(JSON.stringify(p)),all(L));throw e}}}
    // the live save may have changed since, so it gets the same edit, not a copy. If it can't take it any more, what was stored counts
    try{run(p,hit);p.tn=tn+1;p.tk=tk}catch(e){RLS.cache[sid]=copy}
    return hit}
  finally{RLS.busy[sid]=false;delete RLS.held[sid];delete RLS.unsure[sid];const p=RLS.cache[sid];
    // saved again only if this page has more than was stored: a needless save would hold up the next step
    if(RLS.again[sid]||(hit?p!==copy&&JSON.stringify(p)!==JSON.stringify(copy):due)){RLS.again[sid]=false;rlSave(sid)}}}
// a step with one offer. pick(offer): is it still possible? edit(p,offer): changes the save, false if it can't. put(offer): the offer's new fields, null to remove it
async function rlMkStep(sid,id,{pick,edit,put,also}){const k='market/'+id,q=also?rlVilPath(sid):'';RLMK.busy=true;let o=null;
  try{await rlSafe(sid,q?[k,q]:[k],(p,docs)=>{o=docs[k]&&rlMkParse(id,docs[k]);if(!pick(o))throw rlMkErr('gone');if(!edit(p,o))throw rlMkErr('short');return{[k]:put(o),...q&&{[q]:also(docs[q],o)}}});if(!rlMkLive()&&q)rlVilGot(rlLocal.all('stock')[q.slice(6)]);if(!rlMkLive())rlMkGot(Object.entries(rlLocal.all('market')));return o||{}}
  finally{RLMK.busy=false}}
// a save was refused: if another tab has traded since, its save is the true one
async function rlMkStale(sid){if(!rlMkLive())return false;const d=await LIVE.db.doc('realm/'+sid).get({source:'server'}).catch(()=>null),p=RLS.cache[sid];
  if(!d||!d.exists||!p||(d.data().tn||0)<=(p.tn||0))return false;
  if(lRealmOld(sid,d.data())){p.tn=d.data().tn;rlSave(sid);return true}   // a save from before the teacher's reset: this page's is the true one
  let v=null;try{v=rlMigrate(JSON.parse(d.data().json))}catch(e){}if(!v)return false;
  RLS.cache[sid]=v;RLS.again[sid]=false;if(ui.sId===sid&&ui.sTab==='realm'){Object.assign(rlUI(),{modal:null,hero:null});render();toast('You used the Realm in another tab or on another device, so it was loaded again.')}return true}
const rlMkPost=(sid,give,want)=>{const id=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random()).replace(/[^\w-]/g,''),s=S(sid);let held=rlMkClean(give);
  if(!held||held.k==='gold'||!rlMkClean(want)||want.k!=='gold'||!rlMkFair(held,want)||rlMkMine(sid).length>=RL_MKMAX)return Promise.reject(rlMkErr('short'));
  return rlMkStep(sid,id,{pick:o=>!o,edit:p=>{const g=give.k==='gear'&&p.gear.find(g=>g.i===give.i);if(g)held=rlMkClean({k:'gear',g});return rlMkTake(p,give)},put:()=>({sid,classId:s.classId,isle:rlHmIsle(s.classId),name:s.name,owner:rlMkLive()?LIVE.owner:'',give:JSON.stringify(held),want:JSON.stringify(want),st:'open',by:null,t:Date.now()})})};
const rlMkBuy=(sid,id)=>rlMkStep(sid,id,{pick:o=>o&&o.st==='open'&&o.sid!==sid&&!rlMkOld(o),edit:(p,o)=>rlMkOpen(p,o.give)&&rlMkTake(p,o.want)&&(rlMkAdd(p,o.give),true),put:()=>({st:'sold',by:sid,who:S(sid).name}),also:(d,o)=>rlVilSale(sid,d,o)});
// the owner takes the goods: what was paid for a finished trade, or their own things back
const rlMkFetch=(sid,id,st)=>rlMkStep(sid,id,{pick:o=>o&&o.sid===sid&&o.st===st,edit:(p,o)=>(rlMkAdd(p,st==='sold'?o.want:o.give),true),put:()=>null});

/* ---------- the stand's window ---------- */
// Classmates trade while this student uses the window, so it is drawn again at any moment. News waits while a price is being typed or a button is held down
const RLMK_W={held:false,late:false};
const rlMkShown=()=>typeof rlUI==='function'&&!!rlUI().modal&&rlUI().modal.t==='market';
function rlMkNews(){if(!rlMkShown())return;const a=document.activeElement;if(RLMK_W.held||a&&a.matches('.rlk input')){RLMK_W.late=true;return}RLMK_W.late=false;render()}
{let up=0;const free=ms=>up=setTimeout(()=>{RLMK_W.held=false;if(RLMK_W.late)rlMkNews()},ms);
  addEventListener('pointerdown',e=>{clearTimeout(up);RLMK_W.held=!!(e.target.closest&&e.target.closest('.rlk'))},true);
  for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(RLMK_W.held)free(150)},true);   // the click comes a moment after the finger is up
  addEventListener('focusout',()=>{if(RLMK_W.late)setTimeout(rlMkNews,150)});
}
function rlMarket(tab,town){const p=P_(),n=rlStow(p);if(n)rlSave(ui.sId);if(RLMK.st==='off')RLMK.on='';rlMkStart(S(ui.sId));rlUI().modal={t:'market',tab:tab||(rlMkMine(ui.sId).some(o=>o.st==='sold')?'make':'all'),f:'all',give:null,want:null,note:'',reg:town?town[0]:''};render()}
const rlMkIcon=x=>x.k==='gold'?`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`:x.k==='mat'?rlMatIcon(x.m):rlGearTile(x.g);
const rlMkSub=x=>x.k==='gear'?[rlSt1(x.g.m,rlGearVal(x.g)),...x.g.sub.map(q=>rlSt1(q[0],q[1]))].join(', '):x.k==='mat'?({wood:'Wood',ore:'Metal',plant:'Plant',food:'Food',part:'Enemy part',shard:'Rare material',made:'For upgrades',core:'Boss material'})[RL_MAT[x.m].t]+(RL_MAT[x.m].reg?' from '+RL_REG[RL_MAT[x.m].reg].n:''):'';
const rlMkCan=(p,o)=>rlMkOpen(p,o.give)&&rlMkHas(p,o.want);
// the price of one, as the unit rate students know from class
const rlMkEach=(x,g)=>{const v=g/x.n;return v<100?Math.round(v*10)/10:rlNum(Math.round(v))};
// everything at the stand is one small tile: picture, name, one short line, and one button
const rlMkTile=({icon,name,sub='',btn='',cls='',tip=''})=>`<div class="rlk-t ${cls}"${tip?` title="${esc(tip)}"`:''}><div class="rlk-p">${icon}</div><b>${name}</b>${sub?`<small>${sub}</small>`:''}${btn}</div>`;
const rlFull=n=>Math.floor(n).toLocaleString('en-US');   // every digit: with "52k" a small purchase would change nothing to see
const rlMkCost=n=>`${RL_ICON.gold} ${rlNum(n)}`;
const RL_MKGONE='That one is gone. It was just sold or taken back.';
const RL_MKNOLINE='No internet connection. You can trade again when it’s back.',rlMkCut=()=>rlMkLive()&&rlMkOff();   // no step begins without a line: it could only fail after a long wait
// the line was lost or is back (lineCheck in index.html): the window says so, and what it said about the connection goes away
function rlMkLine(){const M=rlUI().modal;if(!rlMkShown())return;if(!LINE.lost&&M.net)Object.assign(M,{note:'',net:false});rlMkNews()}
const RL_MKBUSY={rlMkBuy:'Buying…',rlVilGet:'Buying…',rlMkFetch:'Collecting…',rlMkPost:'Selling…'},rlMkWait=(a,v='')=>RLMK.busy&&RLMK.at===a+v?`<i class="rlx-w"></i>${RL_MKBUSY[a]}`:'';   // on the button that was pressed, until the answer is there
const rlMkBtn=(a,v,l,on,pri,aria)=>(on=on&&!RLMK.busy&&!rlMkCut(),l=rlMkWait(a,v)||l,`<button class="btn${pri&&on?' pri':''}" data-a="${a}" data-v="${esc(String(v))}" ${on?'':'disabled'}${aria?` aria-label="${esc(aria)}"`:''}>${l}</button>`);
// the same goods together, the cheapest of them first; gear comes last
const rlMkRank=o=>o.give.k==='gear'?1e6+rlMkVal(o.give):Object.keys(RL_MAT).indexOf(o.give.m)*1000+Math.min(999,o.want.n/o.give.n/10);
// what classmates sell. The filter only shows when there is a lot of both kinds
function rlMkAll(s,p,M){const all=rlMkOthers(s),both=all.length>8&&all.some(o=>o.give.k==='gear')&&all.some(o=>o.give.k!=='gear'),f=both?M.f:'all',L=all.filter(o=>f==='all'||o.give.k===f).sort((a,b)=>rlMkRank(a)-rlMkRank(b));if(!L.length)return'';
  return`<div class="rl-shoph"><h4>Classmates</h4>${both?`<div class="rl-bregs">${[['all','All'],['mat','Materials'],['gear','Gear']].map(([k,n])=>`<button class="pill" data-a="rlMkF" data-v="${k}" style="--sc:#ffd23f" aria-pressed="${f===k}">${n}</button>`).join('')}</div>`:''}</div>
  <div class="rlk-ts">${L.map(o=>{const can=rlMkCan(p,o),shut=!rlMkOpen(p,o.give);return rlMkTile({cls:'mate '+(o.give.k==='gear'?o.give.g.r:''),icon:rlMkIcon(o.give),name:esc(rlMkName(o.give)),sub:esc(rlMkSeller(o)),tip:rlMkSub(o.give),btn:rlMkBtn('rlMkBuy',o.id,shut?`Reach ${esc(RL_REG[rlMkReg(o.give)].n)}`:rlMkCost(o.want.n),can&&!RLMK.busy,true,shut?'':`Buy ${rlMkName(o.give)} for ${rlNum(o.want.n)} gold`)})}).join('')}</div>`}
const rlMkMax=(p,x)=>x.k==='gold'?999999:Math.min(999,rlMatHave(p,x.m));
// on a phone the student's own sales can push what is picked below the edge
const rlMkSee=()=>{if(innerWidth<=600||innerHeight<=500)requestAnimationFrame(()=>document.querySelector('.rlk-set')?.scrollIntoView({block:'nearest'}))};
const rlMkStepper=(p,x,w,l)=>`<label class="rlk-l" for="rlk-${w}">${l}</label><div class="rlk-n"><button class="btn sm" data-a="rlMkN" data-w="${w}" data-v="-1" aria-label="Less">−</button><input type="number" class="num" inputmode="numeric" data-c="rlMkNum" data-w="${w}" id="rlk-${w}" value="${x.n}" min="1" max="${rlMkMax(p,x)}"><button class="btn sm" data-a="rlMkN" data-w="${w}" data-v="1" aria-label="More">+</button>${x.k==='gold'?`<b>${RL_ICON.gold} gold</b>`:`<b class="muted">of ${rlMatHave(p,x.m)}</b>`}</div>`;
function rlMkMake(s,p,M){if(rlMkMine(s.id).length>=RL_MKMAX)return'';
  const a=M.give,b=M.want,mats=Object.keys(RL_MAT).filter(k=>rlMatHave(p,k)>0),gear=p.gear.filter(g=>!rlOwner(p,g.i)).sort((x,y)=>rlMkGearVal(y)-rlMkGearVal(x));
  const q=a?b.n/rlMkWorth(a):1,ok=a&&rlMkFair(a,b)&&rlMkHas(p,a),pos=Math.max(2,Math.min(98,50+Math.log(q)/Math.log(RL_MKFAIR)*38));
  const word=q>RL_MKFAIR+1e-9?'Too expensive':q<1/RL_MKFAIR-1e-9?'Too cheap':q>1.35?'A bit expensive':q<.74?'A bargain':'Fair price';
  if(!mats.length&&!gear.length)return'<div class="rlk-none"><p>Nothing to sell yet.</p></div>';
  return`<div class="rlk-make"><div class="rlk-grid">${mats.map(k=>`<button class="rlk-c" data-a="rlMkSet" data-v="${k}" aria-pressed="${!!a&&a.m===k}" title="${esc(rlMkMatN(k))}" aria-label="${esc(rlMkMatN(k))}">${rlMatIcon(k)}<span>${esc(rlMkMatN(k))}</span><b class="num">${rlMatHave(p,k)}</b></button>`).join('')}${gear.map(g=>`<button class="rlk-c" data-a="rlMkGear" data-v="${g.i}" aria-pressed="${!!a&&a.i===g.i}" title="${esc(rlGearName(g))}">${rlGearTile(g)}<span>${esc(rlGearName(g))}</span></button>`).join('')}</div>
  <div class="panel rlk-set">${a?`<div class="rlk-side">${rlMkIcon(a)}<div><b>${esc(rlMkWhat(a))} ${rlVilTrend(Math.round(rlVilRate(a)))}</b>${a.k==='gear'?`<span class="muted">${esc(rlMkSub(a))}</span>`:''}</div></div>${a.k==='mat'?rlMkStepper(p,a,'give','How many'):''}${rlMkStepper(p,b,'want','Price')}${a.k==='mat'&&a.n>1?`<p class="muted rlk-each">${rlMkEach(a,b.n)} gold each</p>`:''}
   <div class="rlk-fair"><div class="rlk-bar"><i style="left:${pos}%"></i></div><span class="${ok?q<=1.35&&q>=.74?'good':'muted':'bad'}">${word}</span></div><button class="btn pri" data-a="rlMkPost" ${ok&&!RLMK.busy&&!rlMkCut()?'':'disabled'}>${rlMkWait('rlMkPost')||'Sell'}</button>`:'<div class="rlk-none"><p class="muted">Pick something to sell</p></div>'}</div></div>`}
// their own sales, on top of the Sell page: what was sold comes first
function rlMkMy(s){const L=rlMkMine(s.id).sort((a,b)=>(b.st==='sold')-(a.st==='sold')||b.t-a.t);if(!L.length)return'';
  return`<div class="rl-shoph"><h4>My sales</h4><span class="muted">${L.length}/${RL_MKMAX}</span></div><div class="rlk-ts">${L.map(o=>{const sold=o.st==='sold';return rlMkTile({cls:'mine'+(sold?' sold':''),icon:rlMkIcon(o.give),name:esc(rlMkName(o.give)),sub:sold?`<span class="good">Sold to ${esc(rlMkBuyer(o))}</span>`:`${rlMkOld(o)?'Time ran out':rlMkCost(o.want.n)}`,btn:rlMkBtn('rlMkFetch',o.id,sold?`Collect ${rlMkCost(o.want.n)}`:'Take back',!RLMK.busy,sold)})}).join('')}</div>`}
function rlMarketHTML(s,p){const M=rlUI().modal,sold=rlMkMine(s.id).filter(o=>o.st==='sold').length,ord=rlOrders(p,s.classId).l.filter(o=>rlOrdCan(p,o)).length,off=rlCfg().market===false,on=RLMK.st==='on',cut=(M.tab==='all'||M.tab==='make')&&!RLMK.busy&&rlMkCut(),say=cut?RL_MKNOLINE:M.note,shut=off?'Your teacher closed selling.':RLMK.st==='off'?'Can’t reach classmates. Try again later.':on?'':'Opening the stand…',T=[['all','Buy',0],['make','Sell',sold],['gear','Sell to merchant',0],['orders','Orders',ord]];
  return`<div class="rlk-top"><div class="rl-bhead"><h3>Trading stand</h3><div class="rl-btabs" role="group" aria-label="What to do">${T.map(([k,n,c])=>`<button class="pill" data-a="rlMkTab" data-v="${k}" aria-pressed="${M.tab===k}">${n}${c?` <span class="rlk-new num">${c}</span>`:''}</button>`).join('')}</div><span class="rl-pill">${RL_ICON.gold}<b class="num">${rlFull(p.gold)}</b></span><button class="btn sm" data-a="rlModalX">Close</button></div>${say?`<p class="${cut||M.bad?'bad':RLMK.busy?'rlk-wait':'good'} rlk-note" role="status">${esc(say)}</p>`:''}</div>
  ${M.tab==='orders'?rlOrdersHTML(s,p):M.tab==='gear'?rlOldHTML(p):M.tab==='make'?`${on?rlMkMy(s):''}${shut?`<div class="rlk-none"><p>${shut}</p></div>`:rlMkMake(s,p,M)}`:`${shut?'':rlMkAll(s,p,M)}${rlVilHTML(p,M)}${rlShopHTML(s,p)}`}`}
const _rlModalK=rlModal;
rlModal=function(s,p){const M=rlUI().modal;return M&&M.t==='market'?`<div class="scrim rl-bmodal-s" data-a="rlModalClose"><div class="modal rl-bmodal rlk" role="dialog" aria-modal="true" aria-label="Trading stand">${rlMarketHTML(s,p)}</div></div>`:_rlModalK(s,p)};
// the stand's price for what was picked, in round numbers
function rlMkAsk(M){const v=rlMkWorth(M.give);M.want={k:'gold',n:Math.max(1,v<100?Math.round(v):v<1000?Math.round(v/5)*5:Math.round(v/50)*50)}}
// at: the button that was pressed (action + value). got: the card once it is done (rlReceipt in realm-press.js)
async function rlMkDo(job,good,at='',got=null){if(RLMK.busy)return;const M=rlUI().modal,sid=ui.sId,from=P_().gold;if(rlMkCut()){render();rlReceipt({word:'Not this time',name:RL_MKNOLINE,bad:true});return}if(M)Object.assign(M,{note:'',net:false});RLMK.at=at;const pr=job(),t0=Date.now(),slow=setInterval(()=>{if(Date.now()-t0<1500||!M||rlUI().modal!==M)return;
    const note=RLS.unsure[sid]?'The internet was lost in the middle of this. It is checked as soon as you are connected again. Keep this page open.':rlMkOff()?'No internet connection. Still trying…':'Still trying. The connection is slow…';if(M.note!==note){Object.assign(M,{note,bad:false});rlMkNews()}},500);render();
  try{const o=await pr;if(M)Object.assign(M,{note:good(o),bad:false})}
  catch(e){if(e.mk==='stale')return void await rlMkStale(sid);if(!e.mk)console.warn('Trade',e);if(M)Object.assign(M,{bad:true,net:!e.mk,note:e.mk==='gone'?RL_MKGONE:e.mk==='price'?'The price has just changed. Take another look.':e.mk==='short'?'You no longer have what this needs.':'That did not go through. Check your connection and try again. Nothing was lost.'})}
  finally{clearInterval(slow)}
  if(M&&M.note&&rlUI().modal!==M)toast(M.note);   // the window was closed meanwhile: the student hears how it went out in the world
  render();if(M&&rlUI().modal===M){if(M.bad)rlReceipt({word:'Not this time',name:M.note,bad:true});else if(got)rlReceipt({...got,from})}}
const rlMkSetN=(p,M,w,n)=>{const x=M[w];if(!x||x.k==='gear')return;x.n=Math.max(1,Math.min(rlMkMax(p,x),Math.round(n)||1));if(w==='give')rlMkAsk(M);M.note=''};
Object.assign(REALM_ACTIONS,{
  rlMkTab(d){Object.assign(rlUI().modal,{tab:d.v,note:''});render()},
  rlMkF(d){Object.assign(rlUI().modal,{f:d.v,note:''});render()},
  rlMkSet(d){const p=P_(),M=rlUI().modal,x=M.give={k:'mat',m:d.v,n:1};if(RL_MAT[d.v].t!=='core')x.n=Math.max(1,Math.min(10,rlMkMax(p,x)));rlMkAsk(M);M.note='';render();rlMkSee()},
  rlMkGear(d){const M=rlUI().modal,g=P_().gear.find(x=>x.i===+d.v);if(!g)return;M.give={k:'gear',i:g.i,g};rlMkAsk(M);M.note='';render();rlMkSee()},
  // the price moves in steps of about a twentieth
  rlMkN(d){const M=rlUI().modal,x=M[d.w];if(!x)return;const by=x.k==='gold'?Math.max(1,[1,5,10,50,100,500,1000].filter(v=>v<=rlMkWorth(M.give)/15).pop()||1):1;rlMkSetN(P_(),M,d.w,x.n+(+d.v)*by);render()},
  rlMkPost(){const M=rlUI().modal,{give,want}=M;if(!give||!want)return;rlMkDo(()=>rlMkPost(ui.sId,give,want),()=>{Object.assign(M,{give:null,want:null});return`Up for sale: ${rlMkWhat(give)} for ${rlMkName(want)}.`},'rlMkPost',{word:'Up for sale!',icon:rlMkIcon(give),name:`${rlMkWhat(give)} for ${rlMkName(want)}`})},
  rlMkBuy(d){const o=RLMK.list.find(x=>x.id===d.v),M=rlUI().modal;if(!o)return;confirmBox(`Buy ${rlMkWhat(o.give)}?`,`You pay ${rlMkName(o.want)}. You have ${rlNum(P_().gold)}. This can’t be undone.`,'Buy',()=>{rlUI().modal=M;rlMkDo(()=>rlMkBuy(ui.sId,o.id),()=>`You bought ${rlMkWhat(o.give)}!`,'rlMkBuy'+o.id,{word:'Bought!',icon:rlMkIcon(o.give),name:rlMkWhat(o.give),gold:-o.want.n})});ui.modal.offer=o.id},
  rlMkFetch(d){const o=RLMK.list.find(x=>x.id===d.v);if(!o)return;rlMkDo(()=>rlMkFetch(ui.sId,o.id,o.st),()=>o.st==='sold'?`You collected ${rlMkName(o.want)}.`:`You took back ${rlMkName(o.give)}.`,'rlMkFetch'+o.id,o.st==='sold'?{word:'Collected!',icon:rlMkIcon(o.want),gold:o.want.n}:{word:'Taken back',icon:rlMkIcon(o.give),name:rlMkName(o.give)})}
});
Object.assign(REALM_TCHANGE,{rlMkNum(el){const M=rlUI().modal;if(!M||M.t!=='market')return;rlMkSetN(P_(),M,el.dataset.w,+el.value);render()}});
/* ---------- the 3D world ---------- */
const _rlBridgeK=rl3dBridge;rl3dBridge=function(){_rlBridgeK();window.__rlWorld.market=town=>rlMarket('',town)};
const _rlDataK=rl3dData;rl3dData=function(){const d=_rlDataK(),s=S(ui.sId);if(s){rlMkStart(s);d.gather.market=rlCfg().market!==false}return d};
(function(){const st=document.createElement('style');st.textContent=`
.modal.rlk{overflow:auto}.rlk-top{display:contents}.rlk>*{flex:none}.rlk-note{margin:0;font-weight:700}.rlk-wait{color:#ffd98a}.rlk-new{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#5fe0b0;color:#10231c;font-size:13px}
.rlk-ts{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:8px}
.rlk-t{--q:rgba(255,255,255,.16);display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:10px 8px 8px;border-radius:12px;background:rgba(255,255,255,.05);border:1.5px solid var(--q);text-align:center;font-size:14px;line-height:1.25}.rlk-t.rare{--q:#4aa8ff}.rlk-t.epic{--q:#b970ff}.rlk-t.legendary{--q:#ff9f1c}.rlk-t.sold{--q:#5fe0b0}.rlk-t.got{opacity:.5}.rlk-t.on{--q:#5fe0b0}
.rlk-p{height:60px;display:grid;place-items:center}.rlk-p .rl-mi{width:54px;height:54px}.rlk-p .rl-gtile{width:56px}.rlk-p img{height:60px;width:100%;object-fit:contain}.rlk-t small{color:#b9b5cc;font-size:13px;overflow-wrap:anywhere}.rlk-t>.btn,.rlk-t>.good{width:100%;box-sizing:border-box;margin-top:auto;padding:7px 3px;font-size:14px;line-height:1.2;text-align:center;text-transform:none;letter-spacing:0}
.rlk-side{display:grid;grid-template-columns:52px minmax(0,1fr);column-gap:12px;align-items:center}.rlk-side .rl-mi{width:46px;height:46px}.rlk-side .rl-gtile{width:50px}.rlk-side>div{display:flex;flex-direction:column;line-height:1.3;min-width:0}.rlk-side .muted{font-size:13px}
.rlk-none{display:flex;flex-direction:column;align-items:center;gap:12px;padding:44px 12px;text-align:center}.rlk-none p{margin:0}
.rlk-make{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px}.rlk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:7px;height:0;min-height:max(100%,min(46vh,370px));overflow:auto;align-content:start}
.rlk-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:10px;border:1.5px solid transparent;background:rgba(255,255,255,.05);color:#fff;font:inherit;font-size:13px;line-height:1.2;text-align:center;cursor:pointer}.rlk-c:hover{border-color:rgba(255,255,255,.35)}.rlk-c[aria-pressed=true]{border-color:#ffd23f;background:rgba(255,210,63,.12)}.rlk-c>b{position:absolute;right:6px;top:4px}.rlk-c .rl-gtile{width:48px}
.rlk-n{display:flex;align-items:center;gap:8px;min-height:40px;margin:0}.rlk-n input{width:92px;text-align:center}.rlk-n .btn{min-width:40px;font-size:18px}
.rlk-set{display:flex;flex-direction:column;gap:9px;min-width:0}.rlk-set .rlk-n{min-height:0}.rlk-set>.btn{margin-top:auto}.rlk-l{font-size:14px;color:#c9c6d8}.rlk-each{margin:0;font-size:14px}.rlk-fair span{font-size:14px}
.rlk-bar{position:relative;height:10px;margin:4px 0 8px;border-radius:6px;background:linear-gradient(90deg,#e4574e 0 12%,#e8b04a 12% 34%,#38d39f 34% 66%,#e8b04a 66% 88%,#e4574e 88%)}.rlk-bar i{position:absolute;top:-4px;width:6px;height:18px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #17131f}
@media(max-width:760px){
.rlk-make{grid-template-columns:minmax(0,1fr)}.rlk-grid{height:200px;min-height:0}.rlk-ts{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}
/* small screens: the student's own sales are low rows, Sell stays in sight, and so does the message */
@media(max-height:800px),(max-width:760px){
.rlk-ts:has(>.mine){grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}
.rlk-t.mine{display:grid;grid-template-columns:40px minmax(0,1fr) auto;grid-template-rows:auto auto;column-gap:8px;row-gap:0;align-items:center;padding:5px 8px;text-align:left}
.rlk-t.mine>.rlk-p{grid-row:1/3;height:40px}.rlk-t.mine .rl-mi{width:36px;height:36px}.rlk-t.mine .rl-gtile{width:38px}.rlk-t.mine>b{align-self:end}.rlk-t.mine>small{grid-column:2;align-self:start}.rlk-t.mine>.btn{grid-column:3;grid-row:1/3;width:auto;margin:0;padding:7px 10px}
.rlk-set>.btn{position:sticky;bottom:4px;z-index:1}.rlk-set>.btn:disabled{opacity:1;color:#8d899c;background:#262231}
.rlk-note{position:sticky;top:0;z-index:2;padding:6px 10px;border-radius:8px;background:#221d2e}}
/* an upright phone: what is sold and its price are one row each, so Sell never lies over the price */
@media(max-width:600px){
.rlk-grid{height:auto;max-height:max(124px,calc(100dvh - 520px))}.rlk-set .rlk-none{padding:18px 12px}.rlk-set{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px}.rlk-set>*{grid-column:1/-1}.rlk-set>.rlk-l{grid-column:1}.rlk-set>.rlk-n{grid-column:2;gap:5px}
.rlk-set>.rlk-n input{flex:1;width:0;min-width:44px;padding-left:4px;padding-right:4px}.rlk-set>.rlk-n>b{white-space:nowrap}.rlk-set>.rlk-n:has(#rlk-want)>b{font-size:0}}
/* the same on a sideways phone */
@media(max-height:500px) and (min-width:601px){
.modal.rlk .rlk-make{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.rlk-set{align-self:start;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:6px 10px}.rlk-set>*{grid-column:1/-1}.rlk-set>.rlk-l{grid-column:1}.rlk-set>.rlk-n{grid-column:2;gap:5px}
.rlk-set>.rlk-n input{flex:1;width:0;min-width:44px;max-width:92px;padding-left:4px;padding-right:4px}.rlk-set>.rlk-n>b{white-space:nowrap}.rlk-set>.rlk-n:has(#rlk-want)>b{font-size:0}}
`;document.head.appendChild(st)})();
