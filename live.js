/* ============================================================
   LIVE: Firebase sign-in + Firestore sync for the hosted site.
   The rest of the app keeps working on one in-memory `state` object.
   This file maps that object onto Firestore documents, writes only
   what changed, and merges changes from other devices in real time.
   ============================================================ */
const LIVE_CFG={
  firebase:{apiKey:"AIzaSyBTPZNzzfPRexKHJ5P0F9v39CFcAfXqcRg",authDomain:"orcuttabove-88244.firebaseapp.com",projectId:"orcuttabove-88244",storageBucket:"orcuttabove-88244.firebasestorage.app",messagingSenderId:"222290249849",appId:"1:222290249849:web:3a168b65332bf3b37f2ca8",
    // Realtime Database (used only for who-is-online, challenges and live matches)
    databaseURL:"https://orcuttabove-88244-default-rtdb.firebaseio.com"},
  // Google accounts allowed into the teacher panel (must match the list in firestore.rules)
  teachers:['aarguijo2@orcutt-schools.net'],
};
const LIVE={taken:new Set(),rr:{},zero:new Set(),drift:{},healed:new Set(),undo:{},gap:false,again:0,
  on:false,role:null,uid:null,email:'',name:'',sess:null,owner:null,err:'',
  base:{},remote:{},hashes:{},unsub:[],ready:false,onChange:null,
};
(function(){
  if(typeof window==='undefined')return;
  // Never in the Claude preview (it has its own storage); only when the Firebase SDK loaded.
  if(window.claude||!window.firebase||!firebase.initializeApp)return;
  try{firebase.initializeApp(LIVE_CFG.firebase);LIVE.auth=firebase.auth();LIVE.db=firebase.firestore();LIVE.on=true;
    try{if(firebase.database)LIVE.rt=firebase.database()}catch(e){console.warn('Realtime Database unavailable',e)}}
  catch(e){console.error('Firebase init failed',e)}
})();
const L_COLL=['classes','students','pins','bosses','arena','log','codes','logins'];
const L_INC={students:['coins','points','xp','gemBank'],arena:['r','w','l']};
// Table points and behavior buttons are lists, and a list is written whole. So two windows changing one at the same moment don't undo each other,
// this window's change is made to what the database has then. adds: [field, before, after]. Like any other write, it waits for the connection.
// Table points add up. After a reset (before is null) they are written as they are, and stay 0 when two devices do it
const lSumList=(now,a,b)=>a&&Array.isArray(now)&&now.length===b.length?b.map((v,i)=>now[i]+v-a[i]):b;
// Things with an id: only those this window added, removed or changed are touched
function lIdList(now,a,b){
  if(!Array.isArray(now))return b;const by=l=>new Map(l.map(x=>[x.id,x])),A=by(a),B=by(b),N=by(now);
  return[...now.filter(x=>B.has(x.id)||!A.has(x.id)).map(x=>{const o=A.get(x.id),n=B.get(x.id),r={...x};if(o&&n)for(const k in n)if(!lSame(o[k],n[k]))r[k]=n[k];return r}),...b.filter(x=>!A.has(x.id)&&!N.has(x.id))];
}
async function lAddList(p,ref,args,adds,base){
  const FP=firebase.firestore.FieldPath,db=LIVE.db;let had;
  for(;;){
    try{
      await db.runTransaction(async tx=>{
        const d=await tx.get(ref);
        tx.update(ref,...args,...adds.flatMap(([f,a,b])=>[new FP(...f),(typeof b[0]==='number'?lSumList:lIdList)(d.get(new FP(...f)),a,b)]));had=LIVE.remote[p]});
      break;
    }catch(e){if(!e||e.code!=='unavailable'||base!==LIVE.base)throw e;await wait(2000)}
  }
  for(let i=0;i<40&&LIVE.remote[p]===had;i++)await wait(50);   // the listener brings the sum a moment later
}

/* ---------- encoding: Firestore can't hold arrays inside arrays or undefined ---------- */
function lEnc(v){
  if(Array.isArray(v)){if(v.some(x=>Array.isArray(x)))return{__j:JSON.stringify(v)};return v.map(lEnc)}
  if(v&&typeof v==='object'){const o={};for(const k in v){if(v[k]!==undefined)o[k]=lEnc(v[k])}return o}
  if(typeof v==='number'&&!isFinite(v))return null;
  return v;
}
function lDec(v){
  if(Array.isArray(v))return v.map(lDec);
  if(v&&typeof v==='object'){const ks=Object.keys(v);if(ks.length===1&&ks[0]==='__j')return JSON.parse(v.__j);const o={};for(const k of ks)o[k]=lDec(v[k]);return o}
  return v;
}
const lClone=v=>v==null?v:JSON.parse(JSON.stringify(v));
// Firestore returns map keys in its own order, so compare with sorted keys.
const lStable=v=>Array.isArray(v)?'['+v.map(lStable).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+lStable(v[k])).join(',')+'}':JSON.stringify(v===undefined?null:v);
const lSame=(a,b)=>a===b||(a!==undefined&&b!==undefined&&lStable(a)===lStable(b));
const lStrip=(o,...ks)=>{const r={...o};ks.forEach(k=>delete r[k]);return r};
async function lSha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* ---------- state -> documents ---------- */
function lProject(st){
  const out={},own=LIVE.owner,put=(p,d)=>{out[p]=lEnc(d)};
  if(LIVE.role==='teacher'){
    put('configs/'+own,{v:st.v||1,arcNoLimit:st.arcNoLimit||0,rallyFee10:st.rallyFee10||0,avMig2:st.avMig2||0,settings:st.settings,itemCfg:st.itemCfg,behaviors:st.behaviors,chessTop:lChessTop(st)});
    st.classes.forEach((c,i)=>{put('classes/'+c.id,{...c,owner:own,ord:i});if(c.code&&!LIVE.taken.has('codes/'+String(c.code).toUpperCase()))put('codes/'+String(c.code).toUpperCase(),{cid:c.id,owner:own})});
    st.students.forEach((s,i)=>{
      put('students/'+s.id,{...lStrip(s,'pin'),owner:own,ord:i});
      const pin=String(s.pin||''),was=LIVE.base['pins/'+s.id],h=LIVE.hashes[s.id+':'+pin]||(was&&was.pin===pin?was.h:'');
      put('pins/'+s.id,{pin,h:h||'',cid:s.classId,owner:own});
      if(s.user)put('logins/'+s.classId+'~'+String(s.user).toLowerCase(),{sid:s.id,cid:s.classId,owner:own});
    });
    st.bosses.forEach(b=>put('bosses/'+b.id,{...b,owner:own}));
    for(const sid in (st.arena||{})){const s=st.students.find(x=>x.id===sid);if(s)put('arena/'+sid,{...st.arena[sid],...lArenaTag(st,s,st.arena[sid]),classId:s.classId,owner:own})}
    st.log.forEach(l=>{const s=st.students.find(x=>x.id===l.sid);put('log/'+l.id,{...l,classId:s?s.classId:'',owner:own})});
  }else if(LIVE.role==='student'){
    const me=st.students.find(x=>x.id===LIVE.sess.sid),cid=LIVE.sess.cid;
    if(me){const b=LIVE.base['students/'+me.id];put('students/'+me.id,{...lStrip(me,'pin'),owner:own,ord:b?b.ord:0})}
    st.bosses.filter(b=>b.classId===cid).forEach(b=>put('bosses/'+b.id,{...b,owner:own}));
    for(const sid in (st.arena||{})){const s=st.students.find(x=>x.id===sid);const b=LIVE.base['arena/'+sid];if(s&&s.classId===cid)put('arena/'+sid,{...st.arena[sid],classId:cid,owner:own});else if(!s&&b)put('arena/'+sid,{...st.arena[sid],classId:b.classId,owner:own})}
  }
  return out;
}
// Linked classes meet in the Realm arena. A student can't read another class's students, so an arena
// record carries its name (n) and island (isle), and the student's best arcade scores (arc, see arcShare in index.html). The teacher's page keeps both right after a rename or a new link.
function lArenaTag(st,s,a){if(!a.isle)return{};const c=(st.classes||[]).find(c=>c.id===s.classId);return{isle:c&&c.isle||s.classId,n:s.name}}
// The school-wide chess ladder. Students can only read their own class, so the
// teacher's page keeps a short public list of the best players in its config.
function lChessTop(st){
  const cls={};(st.classes||[]).forEach(c=>cls[c.id]=c.name);
  return(st.students||[]).filter(s=>s.chess&&(s.chess.g||0)>0).map(s=>{const p=String(s.name||'').trim().split(/\s+/);
    return{sid:s.id,n:p[0]+(p[1]?' '+p[1][0]+'.':''),c:cls[s.classId]||'',cid:s.classId,e:s.chess.elo|0,g:s.chess.g|0,w:s.chess.w|0}})
    .sort((a,b)=>b.e-a.e||b.g-a.g).slice(0,30)}
async function lPrepHashes(st){
  if(LIVE.role!=='teacher')return;
  for(const s of st.students){const k=s.id+':'+String(s.pin||'');if(!LIVE.hashes[k])LIVE.hashes[k]=await lSha(k)}
}

/* ---------- documents -> state ---------- */
function lAssemble(docs){
  const pick=pre=>Object.keys(docs).filter(p=>p.startsWith(pre+'/')).map(p=>({id:p.slice(pre.length+1),d:lDec(docs[p])}));
  const byOrd=(a,b)=>(a.d.ord??0)-(b.d.ord??0)||(a.id<b.id?-1:1);   // the same order on every device
  const st={};
  const cfg=docs['configs/'+LIVE.owner]?lDec(docs['configs/'+LIVE.owner]):null;
  const def=defaultState();
  st.v=cfg&&cfg.v||1;st.arcNoLimit=cfg?cfg.arcNoLimit:1;st.rallyFee10=cfg?cfg.rallyFee10:1;st.avMig2=cfg?cfg.avMig2:1;
  st.chessTop=cfg&&cfg.chessTop||[];st.settings=cfg&&cfg.settings||def.settings;st.itemCfg=cfg&&cfg.itemCfg||{};st.behaviors=cfg&&cfg.behaviors||def.behaviors;
  st.classes=pick('classes').sort(byOrd).map(x=>lStrip(x.d,'owner','ord'));
  const pins={};pick('pins').forEach(x=>pins[x.id]=x.d.pin);
  st.students=pick('students').sort(byOrd).map(x=>{const s=lStrip(x.d,'owner','ord');if(LIVE.role==='teacher')s.pin=pins[x.id]||'';return s});
  st.bosses=pick('bosses').map(x=>{const b=lStrip(x.d,'owner');const dealt=Object.values(b.dmg||{}).reduce((a,v)=>a+(+v||0),0);if(b.max)b.hp=Math.max(0,b.max-dealt);return b});
  st.arena={};pick('arena').forEach(x=>st.arena[x.id]=lStrip(x.d,'owner','classId'));
  st.log=pick('log').map(x=>lStrip(x.d,'owner','classId')).sort((a,b)=>(b.t||0)-(a.t||0));
  return st;
}
// Copy fresh values into the existing objects so code holding a reference keeps a live one.
function lMergeInto(cur,fresh){
  const objInto=(o,n)=>{for(const k of Object.keys(o))if(!(k in n))delete o[k];Object.assign(o,n);return o};
  const arrInto=(oa,na)=>{const m=new Map((oa||[]).map(x=>[x&&x.id,x]));return na.map(n=>m.has(n.id)?objInto(m.get(n.id),n):n)};
  if(!cur)return fresh;
  cur.chessTop=fresh.chessTop;cur.v=fresh.v;cur.arcNoLimit=fresh.arcNoLimit;cur.rallyFee10=fresh.rallyFee10;cur.avMig2=fresh.avMig2;
  cur.settings=cur.settings?objInto(cur.settings,fresh.settings):fresh.settings;
  cur.itemCfg=cur.itemCfg?objInto(cur.itemCfg,fresh.itemCfg):fresh.itemCfg;
  cur.behaviors=arrInto(cur.behaviors,fresh.behaviors);
  cur.classes=arrInto(cur.classes,fresh.classes);cur.students=arrInto(cur.students,fresh.students);
  cur.bosses=arrInto(cur.bosses,fresh.bosses);cur.log=arrInto(cur.log,fresh.log);
  const ar=cur.arena||{};for(const k of Object.keys(ar))if(!(k in fresh.arena))delete ar[k];
  for(const k in fresh.arena)ar[k]=ar[k]?objInto(ar[k],fresh.arena[k]):fresh.arena[k];cur.arena=ar;
  return cur;
}

/* ---------- reconcile remote snapshots with unsaved local edits ---------- */
function lReconcile(changed){
  if(!LIVE.ready)return;
  const quiet=lOnlySeen(changed);
  const cur=lProject(state),docs={},teacher=LIVE.role==='teacher';
  const all=new Set([...Object.keys(LIVE.base),...Object.keys(LIVE.remote),...Object.keys(cur)]);
  // Decide what has unsaved local edits before moving anything forward.
  // What another device deleted stays deleted, whatever this page was about to save in it.
  const gone=new Set(teacher?(changed||[]).filter(p=>p in LIVE.base&&!(p in LIVE.remote)):[]);
  const dirty=new Set([...all].filter(p=>!(LIVE.forceClean&&LIVE.forceClean.has(p))&&!gone.has(p)&&!lDrifts(p,cur[p])&&(p in cur?!lSame(cur[p],LIVE.base[p]):(teacher&&p in LIVE.base))));
  // Only paths the server actually reported can move the saved copy forward.
  for(const p of (changed||[]))if(!dirty.has(p)){if(p in LIVE.remote)LIVE.base[p]=lClone(LIVE.remote[p]);else delete LIVE.base[p]}
  for(const p of all){
    if(dirty.has(p)){if(p in cur)docs[p]=cur[p]}
    else if(p in LIVE.base)docs[p]=LIVE.base[p];
  }
  const fresh=migrate(lAssemble(docs))||lAssemble(docs);
  state=lMergeInto(state,fresh);
  if(teacher)lDrift(dirty);
  if(LIVE.onChange&&!quiet)LIVE.onChange();
}
// One change on another device arrives here in pieces: a new student first, their PIN and login a moment later. Until all of it is here, the page
// would take the difference for a change of its own, hold back the rest, and save a new student without a PIN. LIVE.drift is that difference
// ({path: what this page would write}). It is no change, and isn't saved. What is still there four seconds later is put right (lHeal).
const lNoPin=(p,d)=>!!d&&p.startsWith('pins/')&&!d.pin;   // a PIN that hasn't arrived. A real one is never empty
const lDrifts=(p,d)=>lNoPin(p,d)||p in LIVE.drift&&lSame(d,LIVE.drift[p]);
function lDrift(dirty){
  const now=lProject(state),D=LIVE.drift={};
  for(const p of new Set([...Object.keys(now),...Object.keys(LIVE.base)]))if(!dirty.has(p)&&!/^(configs|arena)\//.test(p)&&!lSame(now[p],LIVE.base[p]))D[p]=now[p];
  clearTimeout(LIVE.heal);LIVE.heal=setTimeout(lHeal,4000);
}
function lHeal(){
  if(!LIVE.ready||LIVE.role!=='teacher'||LIVE.again)return;
  if(store.writing||LIVE.gap){LIVE.heal=setTimeout(lHeal,4000);return}
  // once for each, so two devices can never keep correcting each other
  const left=Object.keys(LIVE.drift).filter(p=>!lNoPin(p,LIVE.drift[p])).map(p=>p+lStable(LIVE.drift[p])),fresh=left.filter(k=>!LIVE.healed.has(k));
  fresh.forEach(k=>LIVE.healed.add(k));LIVE.drift={};
  if(lTwins()||fresh.length)save();
}
// Two devices each added a student and made the same username: only one of them could sign in. The one nobody has used yet gets another.
function lTwins(){
  const by={};let n=0;
  for(const s of state.students)(by[s.classId+'~'+String(s.user||'').toLowerCase()]=by[s.classId+'~'+String(s.user||'').toLowerCase()]||[]).push(s);
  const used=s=>!!(s.seen||s.pwSet||s.xp||s.points);
  for(const k in by){if(by[k].length<2)continue;const[,...more]=by[k].sort((a,b)=>used(b)-used(a)||(a.id<b.id?-1:1));
    for(const s of more){if(used(s))continue;const was=s.user;s.user=mkUser(s.name,state.students.map(x=>x.user));n++;toast(`Two students had the username ${was}. ${s.name} now has ${s.user}.`)}}
  return n;
}
/* A page that lost its connection, or slept, may come back after a backup was loaded or a fresh start was made on another device. What it still
   wanted to save belongs to the old classes, so it asks first (settings.resetId), and then starts again instead. */
async function lBack(base){
  if(!LIVE.gap&&navigator.onLine!==false&&!TP.down)return true;
  LIVE.gap=true;
  for(;;){
    try{
      const d=await LIVE.db.doc('configs/'+LIVE.owner).get({source:'server'});if(base!==LIVE.base)return false;
      LIVE.gap=false;if(d.exists&&lOther(d.data().settings)){lAgain();return false}return true;
    }catch(e){if(base!==LIVE.base)return false;if(e&&e.code==='permission-denied')throw e;await wait(1500);if(base!==LIVE.base)return false}
  }
}
const lOther=set=>((set||{}).resetId||'')!==(LIVE.bootReset||'');
// Starts the page again once the other device is done: four seconds after the last change
function lAgain(){
  if(!LIVE.again)toast('Your classes were loaded again on another device. This page starts again in a moment.',null,8000);
  clearTimeout(LIVE.again);LIVE.again=setTimeout(()=>{clearTimeout(store.timer);store.wait=store.writing=store.dirty=false;setStatus('saved');location.reload()},4000);
}
if(typeof window!=='undefined'&&window.addEventListener){
  addEventListener('offline',()=>{LIVE.gap=true});
  let at=Date.now();setInterval(()=>{const now=Date.now();if(now-at>9e4)LIVE.gap=true;at=now},1e4);   // it slept
}
// A classmate's login time moved and nothing else did: a student's page has nothing new to draw.
function lOnlySeen(changed){
  return LIVE.role==='student'&&!!(changed&&changed.length)&&changed.every(p=>{const a=LIVE.remote[p],b=LIVE.base[p];return p.startsWith('students/')&&a&&b&&lSame(lStrip(a,'seen'),lStrip(b,'seen'))});
}

/* ---------- writing ---------- */
async function lFlush(st){
  if(!LIVE.ready||!LIVE.role||LIVE.again)return;
  const base=LIVE.base;
  if(LIVE.role==='teacher'&&!await lBack(base))return;
  await lPrepHashes(st);
  if(base!==LIVE.base)return;
  // An award taken back here while another device already did that: its points were given back once, so not again
  const twice=[];
  for(const id in LIVE.undo){const u=LIVE.undo[id],s=st.students.find(x=>x.id===u.sid);if(!u.saved||LIVE.base['log/'+id])continue;
    delete LIVE.undo[id];if(s){for(const k in u.d)s[k]=(s[k]||0)-u.d[k];twice.push('students/'+u.sid)}}
  const cur=lProject(st),FV=firebase.firestore.FieldValue,FP=firebase.firestore.FieldPath;
  const jobs=[],zero=LIVE.zero;LIVE.zero=new Set();   // zero: whose table points were reset here (tReset)
  const paths=new Set([...Object.keys(cur),...Object.keys(LIVE.base)]),teacher=LIVE.role==='teacher';
  // An award taken back leaves the log in one step with its points. If another device took it back first, the entry is gone and the step is refused.
  const back={};
  for(const id in LIVE.undo){const u=LIVE.undo[id],p='log/'+id;delete LIVE.undo[id];if(cur[p]||!LIVE.base[p]||!cur['students/'+u.sid]||!LIVE.base['students/'+u.sid])continue;
    const t=back[u.sid]=back[u.sid]||{};for(const k in u.d)t[k]=(t[k]||0)+u.d[k];
    const set=Object.keys(u.d).filter(k=>u.d[k]).flatMap(k=>[k,FV.increment(u.d[k])]);if(!set.length)continue;
    paths.delete(p);jobs.push([p,undefined,()=>{const b=LIVE.db.batch();b.update(LIVE.db.doc('students/'+u.sid),...set);b.delete(LIVE.db.doc(p));return b.commit()}])}
  for(const p of paths){
    const n=cur[p],o=LIVE.base[p];
    if(lSame(n,o)||teacher&&lDrifts(p,n))continue;
    const ref=LIVE.db.doc(p),coll=p.split('/')[0];
    if(n&&!o){jobs.push([p,n,()=>ref.set(n)]);continue}
    if(!n){if(LIVE.role==='teacher')jobs.push([p,undefined,()=>ref.delete()]);continue}
    const args=[],inc=L_INC[coll]||[],from0=(a,b)=>Array.isArray(a)&&a.length===b.length?a:b.map(()=>0);const add=[],undone=coll==='students'&&back[p.slice(9)]||{};   // table points nobody gave yet count from 0
    for(const k of new Set([...Object.keys(o),...Object.keys(n)])){
      const a=o[k],b=n[k];if(lSame(a,b))continue;
      if(!(k in n)){args.push(new FP(k),FV.delete());continue}
      if(inc.includes(k)&&typeof a==='number'&&typeof b==='number'){const by=b-a-(undone[k]||0);if(by)args.push(new FP(k),FV.increment(by));continue}
      if(coll==='classes'&&k==='tpts'&&Array.isArray(b)){add.push([[k],zero.has(p.slice(8))?null:from0(a,b),b]);continue}
      if(coll==='configs'&&k==='behaviors'&&Array.isArray(a)&&Array.isArray(b)&&b.length){add.push([[k],a,b]);continue}
      // things bought on two devices at the same moment: each adds its own to the list
      if(coll==='students'&&k==='owned'&&Array.isArray(a)&&Array.isArray(b)&&a.every(x=>b.includes(x))){args.push(new FP(k),FV.arrayUnion(...b.filter(x=>!a.includes(x))));continue}
      const isMap=x=>x&&typeof x==='object'&&!Array.isArray(x)&&!('__j' in x);
      if(isMap(a)&&isMap(b)){for(const sk of new Set([...Object.keys(a),...Object.keys(b)])){if(lSame(a[sk],b[sk]))continue;
        // one group of settings, or one thing in the shop: only what changed in it, so its price can change here and its sale there
        // (homeroom keeps its table points in the settings)
        if(coll==='configs'&&isMap(b[sk])&&(isMap(a[sk])||Array.isArray(b[sk].tpts))){const h=a[sk]||{},m=b[sk];
          for(const x of new Set([...Object.keys(h),...Object.keys(m)])){if(lSame(h[x],m[x]))continue;if(x==='tpts'&&Array.isArray(m[x]))add.push([[k,sk,x],zero.has('hr')?null:from0(h[x],m[x]),m[x]]);else args.push(new FP(k,sk,x),x in m?m[x]:FV.delete())}continue}
        args.push(new FP(k,sk),sk in b?b[sk]:FV.delete())}continue}
      args.push(new FP(k),b);
    }
    if(add.length)jobs.push([p,n,()=>lAddList(p,ref,args,add,base)]);
    else if(args.length)jobs.push([p,n,()=>ref.update(...args)]);
  }
  if(!jobs.length){if(twice.length)lReconcile(twice);return}
  // New class codes go first and alone. One that belongs to another teacher is refused, and a refusal makes Firestore send again whatever
  // is on its way beside it, which would count points twice. It isn't tried again on this page, so everything else still saves.
  const isCode=j=>j[0].startsWith('codes/')&&j[1],early=await Promise.allSettled(jobs.filter(isCode).map(j=>j[2]().catch(e=>{
    if(e&&e.code==='permission-denied'&&!LIVE.base[j[0]]){LIVE.taken.add(j[0]);j.taken=true;if(typeof toast==='function')toast(`Another class already uses the code ${j[0].slice(6)}. Give your class a different one in Setup.`);return}throw e})));
  jobs.sort((a,b)=>!!isCode(b)-!!isCode(a));
  const res=[...early,...await Promise.allSettled(jobs.slice(early.length).map(j=>j[2]()))];
  if(base!==LIVE.base)return;   // signed out meanwhile
  let failed=0;const refused=new Set(),no=r=>r.status==='rejected'&&/permission-denied|not-found/.test(r.reason&&r.reason.code||'');
  // Refused because another device deleted it: wait until this page has heard of that too
  const lost=teacher?jobs.filter((j,i)=>j[1]&&no(res[i])):[];
  for(let i=0;i<40&&lost.some(j=>j[0]in LIVE.remote);i++)await wait(50);
  if(base!==LIVE.base)return;
  res.forEach((r,i)=>{const[p,n]=jobs[i];if(jobs[i].taken)return;if(r.status==='fulfilled'){if(n===undefined||teacher&&!(p in LIVE.remote))delete LIVE.base[p];else LIVE.base[p]=lClone(n)}
    else if(teacher&&no(r)&&(n===undefined||!(p in LIVE.remote))){delete LIVE.base[p];refused.add(p)}   // already deleted elsewhere: nothing is left to save
    else{failed++;const code=r.reason&&r.reason.code||'';console.warn('Save failed',p,code,r.reason&&r.reason.message);if(/permission-denied|not-found/.test(code))refused.add(p)}});
  // Taken back, or refused because it already was: either way it is done here, and the points the server has are shown below
  const undone=Object.keys(back).map(i=>'students/'+i);for(const p of undone)if(p in LIVE.base&&p in LIVE.remote)LIVE.base[p]=lClone(cur[p]);
  // A change the database refused will never succeed: put that record back the way the server has it.
  if(refused.size){LIVE.forceClean=refused;try{lReconcile([])}finally{LIVE.forceClean=null}}
  // What others changed in these records while this was on its way (points from the teacher) was left alone until now: show it.
  const late=[...jobs.map(j=>j[0]),...undone,...twice].filter(p=>p in LIVE.remote&&p in LIVE.base&&!refused.has(p)&&!lSame(LIVE.remote[p],LIVE.base[p]));
  if(late.length)lReconcile(late);
  if(failed)throw new Error(failed+' change(s) were refused');
}

/* ---------- listening ---------- */
// skip(data): records another listener already looks after. quiet: this one may be refused without a warning to the student
function lListen(q,name,skip,quiet){
  return new Promise(res=>{let first=true;
    const un=q.onSnapshot(snap=>{
      const ch=[];snap.docChanges().forEach(c=>{if(skip&&skip(c.doc.data()))return;const p=name+'/'+c.doc.id;ch.push(p);if(c.type==='removed')delete LIVE.remote[p];else LIVE.remote[p]=c.doc.data()});
      if(first){first=false;res()}else if(ch.length)lReconcile(ch);
    },err=>{console.warn('Listen failed',name,err&&err.message);if(first){first=false;res()}if(LIVE.onError&&!quiet)LIVE.onError(err)});
    LIVE.unsub.push(un);
  });
}
function lListenDoc(path){
  return new Promise(res=>{let first=true;
    const un=LIVE.db.doc(path).onSnapshot(d=>{if(d.exists)LIVE.remote[path]=d.data();else delete LIVE.remote[path];if(first){first=false;res()}else lReconcile([path])},
      err=>{console.warn('Listen failed',path,err&&err.message);if(first){first=false;res()}});
    LIVE.unsub.push(un);
  });
}
function lStop(){LIVE.unsub.forEach(u=>{try{u()}catch(e){}});LIVE.unsub=[];clearTimeout(LIVE.heal);clearTimeout(LIVE.again);LIVE.again=0;LIVE.gap=false;LIVE.zero=new Set();LIVE.drift={};LIVE.undo={};LIVE.base={};LIVE.remote={};LIVE.ready=false}

async function lStartTeacher(user){
  lStop();LIVE.role='teacher';LIVE.uid=user.uid;LIVE.owner=user.uid;LIVE.email=user.email||'';LIVE.name=user.displayName||'';
  const db=LIVE.db,w=c=>db.collection(c).where('owner','==',user.uid);
  await Promise.all([lListenDoc('configs/'+user.uid),...L_COLL.map(c=>lListen(w(c),c))]);
  LIVE.base=lClone(LIVE.remote);LIVE.bootReset=((LIVE.remote['configs/'+user.uid]||{}).settings||{}).resetId||'';LIVE.ready=true;
  aucListen();
  const fresh=lAssemble(LIVE.remote);
  const first=!LIVE.remote['configs/'+user.uid]&&!fresh.classes.length;
  if(first){fresh.classes=[];fresh.students=[];fresh.bosses=[];fresh.log=[];fresh.arena={}}
  return {st:migrate(fresh)||fresh,first};
}
async function lStartStudent(sess){
  lStop();LIVE.role='student';LIVE.sess=sess;
  const db=LIVE.db,cdoc=await db.doc('classes/'+sess.cid).get();
  if(!cdoc.exists)throw new Error('class-missing');
  LIVE.owner=cdoc.data().owner;
  const w=c=>db.collection(c).where('classId','==',sess.cid);
  await Promise.all([lListenDoc('configs/'+LIVE.owner),lListenDoc('classes/'+sess.cid),lListen(w('students'),'students'),lListen(w('bosses'),'bosses'),lListen(w('arena'),'arena'),lListen(db.collection('arena').where('isle','==',cdoc.data().isle||sess.cid),'arena',d=>d.classId===sess.cid,true),lListen(db.collection('log').where('sid','==',sess.sid),'log')]);
  LIVE.base=lClone(LIVE.remote);LIVE.ready=true;
  aucListen();
  const fresh=lAssemble(LIVE.remote);
  return {st:migrate(fresh)||fresh};
}

/* ---------- sign in / out ---------- */
// Browsers sometimes shut down the storage Firebase keeps the login in ("Database is closing"),
// usually after a tab sat open for hours or the device slept. Retry once without that storage.
const lIdbErr=e=>/database|indexeddb|idb|closing|storage/i.test(String((e&&(e.message||e.code))||''));
async function lAuthRetry(fn){
  try{return await fn()}
  catch(e){if(!lIdbErr(e))throw e;console.warn('Browser storage error during sign-in; retrying without it',e);
    try{await LIVE.auth.setPersistence(firebase.auth.Auth.Persistence.SESSION)}catch(_){}
    return await fn()}
}
function lAllowed(email){return LIVE_CFG.teachers.includes(String(email||'').toLowerCase())}
async function lTeacherSignIn(){
  const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{if(LIVE.auth.currentUser)await LIVE.auth.signOut().catch(()=>{});await lAuthRetry(()=>LIVE.auth.signInWithPopup(p))}
  catch(e){if(e&&/popup-blocked|operation-not-supported/.test(e.code||''))return LIVE.auth.signInWithRedirect(p);throw e}
}
// "Keep me signed in": the device keeps the student's session key (never the PIN itself) so that
// if the browser drops its Firebase login (closed tab, cleared login storage), it can sign back in.
const L_REM='oa-remember';
function lRemGet(){try{return JSON.parse(localStorage.getItem(L_REM)||'null')}catch(e){return null}}
function lRemSet(v){try{v?localStorage.setItem(L_REM,JSON.stringify(v)):localStorage.removeItem(L_REM)}catch(e){}}
async function lPersist(keep){try{await LIVE.auth.setPersistence(keep?firebase.auth.Auth.Persistence.LOCAL:firebase.auth.Auth.Persistence.SESSION)}catch(e){}}
async function lStudentSignIn(code,user,pin,remember){
  code=String(code||'').trim().toUpperCase();user=String(user||'').trim().toLowerCase();pin=String(pin||'').trim();
  if(!code||!user||!pin)throw new Error('missing');
  let u=LIVE.auth.currentUser;
  if(u&&!u.isAnonymous){await LIVE.auth.signOut();u=null}
  if(remember===false&&u){await LIVE.auth.signOut();u=null}
  if(!u){await lPersist(remember!==false);u=(await lAuthRetry(()=>LIVE.auth.signInAnonymously())).user}
  const cd=await LIVE.db.doc('codes/'+code).get();if(!cd.exists)throw new Error('code');
  const cid=cd.data().cid,lg=await LIVE.db.doc('logins/'+cid+'~'+user).get();if(!lg.exists)throw new Error('match');
  const sid=lg.data().sid,h=await lSha(sid+':'+pin);
  try{await LIVE.db.doc('sessions/'+u.uid).set({sid,cid,h,t:Date.now()})}catch(e){throw new Error('match')}
  lRemSet(remember===false?null:{sid,cid,h,code,user});
  return {sid,cid};
}
// A student makes their own password (their teacher can still see it, like the PIN).
async function lSetPassword(pw){
  const ss=LIVE.sess;if(!ss||LIVE.role!=='student')throw new Error('not a student');
  const u=LIVE.auth.currentUser,h=await lSha(ss.sid+':'+pw);
  // a transaction, because it fails without a connection. A plain update would wait, and change the password later after all
  await LIVE.db.runTransaction(async tx=>{const p=LIVE.db.doc('pins/'+ss.sid);tx.update(p,'pin',pw,'h',h)});
  // keep this sign-in (and "keep me signed in") working with the new password
  try{await lSoon(LIVE.db.doc('sessions/'+u.uid).set({sid:ss.sid,cid:ss.cid,h,t:Date.now()}),8000)}catch(e){console.warn(e)}
  const r=lRemGet();if(r&&r.sid===ss.sid)lRemSet({...r,h});
}
// Sign back in from the saved key. Fails (and forgets the key) if the teacher changed the PIN.
async function lStudentResume(){
  const r=lRemGet();if(!r||!r.sid||!r.cid||!r.h)return null;
  try{let u=LIVE.auth.currentUser;
    if(u&&!u.isAnonymous)return null;
    if(!u){await lPersist(true);u=(await lAuthRetry(()=>LIVE.auth.signInAnonymously())).user}
    await LIVE.db.doc('sessions/'+u.uid).set({sid:r.sid,cid:r.cid,h:r.h,t:Date.now()});
    return {sid:r.sid,cid:r.cid}}
  catch(e){console.warn('Saved sign-in no longer works',e);if(!lIdbErr(e)&&!/network|unavailable|offline/i.test(String(e&&(e.code||e.message))))lRemSet(null);return null}
}
// Without a connection the database never answers: go on after a moment.
const lSoon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
async function lSignOut(keepDevice){
  await seenStop();
  lStop();try{duelStop()}catch(e){}try{tpStop()}catch(e){}const u=LIVE.auth.currentUser;
  try{if(u&&u.isAnonymous)await lSoon(LIVE.db.doc('sessions/'+u.uid).delete(),2000)}catch(e){}
  if(!keepDevice)lRemSet(null);
  LIVE.role=null;LIVE.sess=null;LIVE.owner=null;LIVE.email='';
  await LIVE.auth.signOut();
}
// What the browser was signed in as last time.
function lWhoAmI(){
  return new Promise(res=>{const un=LIVE.auth.onAuthStateChanged(async u=>{un();
    const resume=async()=>{const s=await lStudentResume();return s?{role:'student',sess:s}:null};
    if(!u)return res(await resume());
    if(!u.isAnonymous)return res(lAllowed(u.email)?{role:'teacher',user:u}:{role:'denied',user:u});
    try{const d=await LIVE.db.doc('sessions/'+u.uid).get();res(d.exists?{role:'student',sess:{sid:d.data().sid,cid:d.data().cid}}:await resume())}catch(e){res(await resume())}
  })});
}

// Fresh start: the teacher deletes every student's Realm save.
async function lWipeRealm(ids){
  const res=await Promise.allSettled(ids.map(id=>LIVE.db.doc('realm/'+id).delete()));
  for(const c of['auctions','bids'])try{const m=await LIVE.db.collection(c).where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Auctions wipe',e)}
  // offers at the trading stand hold goods from the old saves
  try{const m=await LIVE.db.collection('market').where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Trading stand wipe',e)}
  try{const m=await LIVE.db.collection('stock').where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Villagers’ goods wipe',e)}
  try{const m=await LIVE.db.collection('plots').where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Housing island wipe',e)}
  try{const m=await LIVE.db.collection('stamps').where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Stamps wipe',e)}
  try{const m=await LIVE.db.collection('races').where('owner','==',LIVE.owner).get();await Promise.allSettled(m.docs.map(d=>d.ref.delete()))}catch(e){console.warn('Races wipe',e)}
  const bad=res.filter(r=>r.status==='rejected');if(bad.length)console.warn('Realm wipe: '+bad.length+' failed',bad[0].reason);
}
/* ---------- Realm saves: same API the Realm code already uses ---------- */
// tn counts the student's trades; the rules refuse a save with a lower count. tk names the last trade (see realm-market.js)
// rr is the student's last Realm reset (rlReset on their record, realmReset in index.html). A save from before it no longer counts, also
// when a page that had it open sends it in late. LIVE.rr: the reset this page knew when it read the save
const lReset=sid=>((state.students.find(x=>x.id===sid)||{}).rlReset)||'',lRealmOld=(sid,d)=>(d.rr||'')!==lReset(sid);
function lRealmDoc(sid,body){const s=state.students.find(x=>x.id===sid);return{rr:LIVE.rr[sid]??lReset(sid),json:JSON.stringify(body),sid,classId:s?s.classId:(LIVE.sess&&LIVE.sess.cid)||'',owner:LIVE.owner,t:Date.now(),tn:body.tn||0,tk:body.tk||''}}
const L_REALM_DB={doc(path){
  const sid=String(path).replace(/^realm\//,''),ref=LIVE.db.doc('realm/'+sid);
  return{
    async get(){const d=await ref.get({source:'server'});LIVE.rr[sid]=lReset(sid);if(!d.exists)return{exists:false,data:()=>undefined};
      if(lRealmOld(sid,d.data())){const{tn,tk}=d.data();return{exists:true,data:()=>({tn,tk})}}   // only the trade count goes on: the rules refuse a lower one
      const body=JSON.parse(d.data().json||'{}');return{exists:true,data:()=>body}},
    async set(body){
      // a page opened before a fresh start must not save its old Realm progress back
      if(LIVE.role==='student'&&((state.settings||{}).resetId||'')!==(LIVE.bootReset||''))return;
      if(sid in LIVE.rr&&LIVE.rr[sid]!==lReset(sid))return;   // the same after a reset of this one student
      await ref.set(lRealmDoc(sid,body))}
  };
}};

/* ============================================================
   LAST LOGIN: students/{sid}.seen = {in: when this visit started, on: when they were last active, sec and w: time used, see TIME below}
   The student's own page writes it, and the teacher's "online" window shows it. Opening the site while
   still signed in counts as a login too. A reload, or a break under 30 minutes, is the same visit.
   ============================================================ */
const SEEN={gap:18e5,every:3e5,tick:0,at:0,vis:null};
function seenMark(login){
  if(LIVE.role!=='student'||!LIVE.sess||!LIVE.ready)return Promise.resolve();
  const path='students/'+LIVE.sess.sid,v=(LIVE.remote[path]||{}).seen||{},now=Date.now();
  SEEN.at=now;
  const set={'seen.on':now};if(login||!v.in||!v.on||now-v.on>SEEN.gap)set['seen.in']=now;
  const n=Math.floor(USE.sec),k=useWeek(),add=firebase.firestore.FieldValue.increment(n);
  if(n){USE.sec-=n;set['seen.sec']=add;if(USE.wk===k||v.w&&v.w.k===k)set['seen.w.s']=add;else set['seen.w']={k,s:n};USE.wk=k}
  return LIVE.db.doc(path).update(set).catch(e=>console.warn('Login time not saved',e&&e.message));
}
function seenStart(login){
  clearInterval(SEEN.tick);if(SEEN.vis)document.removeEventListener('visibilitychange',SEEN.vis);
  clearInterval(USE.tick);Object.assign(USE,{act:Date.now(),at:Date.now(),sec:0,wk:'',tick:setInterval(useTick,USE.every)});
  seenMark(login);
  SEEN.tick=setInterval(()=>{if(!document.hidden)seenMark()},SEEN.every);
  // leaving the tab or coming back to it, at most once a minute, or once 20 seconds of use would be lost if it is closed now
  SEEN.vis=()=>{if(Date.now()-SEEN.at>6e4||document.hidden&&USE.sec>20)seenMark()};document.addEventListener('visibilitychange',SEEN.vis);
}
/* TIME: how long a student really uses the site. seen.sec is all of it in seconds, seen.w = {k: a week's Monday, s: seconds in it}.
   A moment counts while the page is on the screen and was touched, clicked or typed on in the last two minutes, games in frames
   included, or while a video plays. A closed Chromebook adds nothing: its page sleeps, and a step is never longer than two ticks.
   It is saved together with the last login, so it costs no writes of its own. */
const USE={idle:12e4,every:4000,act:0,at:0,sec:0,tick:0,wk:''};
const useWeek=()=>{const d=new Date(duelNow());d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toLocaleDateString('en-CA')};
function useTick(){
  const now=Date.now(),step=Math.max(0,Math.min(now-USE.at,USE.every*2));USE.at=now;if(document.hidden)return;
  const A=navigator.userActivation,film=typeof VD!=='undefined'&&VD.player&&VD.player.getPlayerState&&VD.player.getPlayerState()===1;
  if(!A||A.isActive||film)USE.act=now;   // isActive: within the last five seconds, in this page or a frame of it
  if(now-USE.act<USE.idle)USE.sec+=step/1000;
}
// Never holds up signing out: with no connection the save would wait forever.
async function seenStop(){
  if(!SEEN.tick)return;clearInterval(SEEN.tick);SEEN.tick=0;clearInterval(USE.tick);document.removeEventListener('visibilitychange',SEEN.vis);SEEN.vis=null;
  await Promise.race([seenMark(),new Promise(r=>setTimeout(r,1500))]);
}

/* ============================================================
   DUELS: live matches over the Realtime Database.
   Linked classes (Realm settings) play each other too. The room is the island their class is on,
   and a class that is on its own is its own room. A student is in presence/{their class}, which the
   teacher's page reads, and in presence/{room}, which the players read.
   presence/{classId}/{uid}        who is online, whether they're busy, and which page they're on (at)
   invites/{room}/{toUid}/{fromUid}  a pending challenge
   A teacher's previews are seats: presence/{room}/{uid}/seats/{sid} and invites/{room}~{sid}/... (see duelSeats below).
   matches/{matchId}               players, status, ball events, paddle positions
   ============================================================ */
const DUEL={on:false,uid:null,cid:null,room:null,sid:null,busy:false,toff:0,cards:{},online:{},incoming:{},out:null,offs:[],me:null,onChange:null};
const dSV=()=>firebase.database.ServerValue.TIMESTAMP;
/* Who is who in a live match. A student is their sign-in. A teacher can preview different students in
   several windows or on several computers, all under one sign-in, so each preview is a seat of its own:
   '<sign-in>~<student>'. The database only knows sign-ins: duelAuth gives the one behind a seat.
   A seat keeps its line in presence/{room}/{sign-in}/seats/{student}, and hears invites in a box of its own. */
const duelAuth=id=>String(id||'').split('~')[0],duelSeat=id=>String(id||'').split('~')[1]||'';
const duelBox=(to,from)=>{const s=duelSeat(to);return'invites/'+DUEL.room+(s?'~'+s:'')+'/'+duelAuth(to)+(from?'/'+duelAuth(from):'')};
const duelWho=x=>({uid:duelAuth(x.uid),pid:x.uid,sid:x.sid});
// everyone in a room by player id: the seats of a teacher next to the students
function duelSeats(v){const out={};for(const uid in v||{}){const p=v[uid];if(!p)continue;if(p.seats)for(const k in p.seats){const q=p.seats[k];if(q&&q.sid)out[uid+'~'+k]={...q,teacher:true}}else out[uid]=p}return out}
function duelReady(){return!!(LIVE.on&&LIVE.rt&&(LIVE.role==='student'||LIVE.role==='teacher')&&DUEL.on)}
// Matches with a teacher in them (testing from Student preview) are free for both players.
function duelTest(uid){return LIVE.role==='teacher'||!!(uid&&DUEL.online[uid]&&DUEL.online[uid].teacher)}
// The teacher joins duels as whichever student they're previewing, so they can
// test a match against a student signed in on another device or window.
function duelSync(){
  if(!LIVE.rt||LIVE.role!=='teacher')return;
  const s=ui.mode==='student'&&ui.sId?state.students.find(x=>x.id===ui.sId):null;
  if(DUEL.on&&(!s||DUEL.sid!==s.id)){if(ui.duel&&ui.duel.phase==='play')return;duelStop()}
  if(s&&!DUEL.on){DUEL.onChange=duelOnChange;duelStart({cid:s.classId,sid:s.id,teacher:true})}
}
// Which page the student is on, for the teacher's online list.
function duelAt(at){if(DUEL.at===at)return;DUEL.at=at;if(DUEL.me)DUEL.me.update({at,t:dSV()}).catch(()=>{})}
function duelNow(){return Date.now()+(DUEL.toff||0)}
function duelPing(kind){if(DUEL.onChange)try{DUEL.onChange(kind)}catch(e){console.warn(e)}}
function duelStart(as){
  if(DUEL.on||!LIVE.rt)return;
  if(!as){if(LIVE.role!=='student'||!LIVE.sess)return;as={cid:LIVE.sess.cid,sid:LIVE.sess.sid}}
  const u=LIVE.auth.currentUser;if(!u)return;
  const db=LIVE.rt;DUEL.on=true;DUEL.uid=as.teacher?u.uid+'~'+as.sid:u.uid;DUEL.cid=as.cid;DUEL.room=duelRoom(as.cid);DUEL.cards={};DUEL.sid=as.sid;DUEL.teacher=!!as.teacher;DUEL.busy=false;
  const on=(ref,fn)=>{ref.on('value',fn,err=>console.warn('Realtime listen failed',err&&err.message));DUEL.offs.push(()=>ref.off('value',fn))};
  on(db.ref('.info/serverTimeOffset'),s=>{DUEL.toff=s.val()||0;DUEL.toffKnown=true});
  const mine=[...new Set([DUEL.cid,DUEL.room])].map(k=>db.ref('presence/'+k+'/'+u.uid+(DUEL.teacher?'/seats/'+DUEL.sid:''))),all=f=>Promise.all(mine.map(f));
  // the rules want a student on the line above the seats; t:0 keeps that line itself off every list
  const top=()=>DUEL.teacher?Promise.all([...new Set([DUEL.cid,DUEL.room])].map(k=>db.ref('presence/'+k+'/'+u.uid).update({sid:DUEL.sid,teacher:true,t:0}))):Promise.resolve();
  DUEL.me={set:v=>top().then(()=>all(m=>m.set(v))),update:v=>all(m=>m.update(v)),remove:()=>all(m=>m.remove()),drop:()=>all(m=>m.onDisconnect().remove()),keep:()=>all(m=>m.onDisconnect().cancel())};
  // our own line, with who we are and where. Another window of the same sign-in that closes takes the line with it: it is put back when we see it gone
  let up=false,hi=0;const hello=()=>{hi=Date.now();return DUEL.me.set({sid:DUEL.sid,busy:!!DUEL.busy,away:!!document.hidden,at:DUEL.at||'',...(DUEL.teacher?{teacher:true}:{}),t:dSV(),since:dSV()}).catch(()=>{})};
  on(db.ref('.info/connected'),s=>{const was=up;up=s.val()===true;if(up)DUEL.down=0;else if(was)DUEL.down=Date.now();if(up){DUEL.me.drop().catch(()=>{});hello()}});
  on(db.ref('presence/'+DUEL.room),s=>{DUEL.online=duelSeats(s.val());if(up&&!DUEL.online[DUEL.uid]&&Date.now()-hi>3000)hello();for(const uid in DUEL.online)duelPeer((DUEL.online[uid]||{}).sid);duelPing('online')});
  on(db.ref(duelBox(DUEL.uid)),s=>{const v=s.val()||{};DUEL.incoming=Object.fromEntries(Object.keys(v).map(k=>[v[k].pid||k,v[k]]));duelPing('invite')});
  // Say when this tab is out of sight (another tab, the lid shut), and keep
  // saying "still here" every 25 seconds. A device that goes to sleep stops
  // saying it, so it drops off everyone's list instead of looking available.
  const vis=()=>{if(DUEL.me)DUEL.me.update({away:!!document.hidden,t:dSV()}).catch(()=>{})};
  duelCard();
  document.addEventListener('visibilitychange',vis);DUEL.offs.push(()=>document.removeEventListener('visibilitychange',vis));
  const beat=setInterval(()=>{
    // the teacher linked or separated this class: move to the other room, once no match is on
    if(duelRoom(DUEL.cid)!==DUEL.room&&!DUEL.busy&&!DUEL.out&&!DUEL.pend){duelStop();duelStart(as);return duelPing('online')}
    duelCard();if(DUEL.me){if(DUEL.online[DUEL.uid])DUEL.me.update({t:dSV()}).catch(()=>{});else if(up)hello()}},25000);DUEL.offs.push(()=>clearInterval(beat));
}
const duelRoom=rlHmIsle;
/* A student can't read another class's students, so each student keeps a small card for linked classes:
     cards/{sid}: {isle, classId, owner, sid, n: their name, eq: what they wear, elo: chess rating}
   The rules check the name and the island, and show it only to classes on that island. */
async function duelCard(){
  if(LIVE.role!=='student'||!LIVE.sess)return;const s=S(LIVE.sess.sid);if(!s)return;
  const d={isle:duelRoom(s.classId),classId:s.classId,owner:LIVE.owner,sid:s.id,n:s.name,eq:s.equip||{},elo:(s.chess&&s.chess.elo)??800},key=JSON.stringify(d);
  if(LIVE.card===key)return;LIVE.card=key;
  try{await LIVE.db.doc('cards/'+s.id).set(JSON.parse(key))}catch(e){LIVE.card='';console.warn('Player card',e&&e.message)}
}
// Whoever is on the other side: a classmate, or a student of a linked class once their card is here.
function duelPeer(sid){
  const s=sid&&S(sid);if(s)return s;const c=DUEL.cards[sid];if(c&&c.name)return c;
  if(sid&&LIVE.db&&!(c&&Date.now()-c.at<60000)){DUEL.cards[sid]={at:Date.now()};
    LIVE.db.doc('cards/'+sid).get().then(d=>{const v=d.exists&&d.data();if(!v||v.isle!==DUEL.room)return;DUEL.cards[sid]={id:sid,name:String(v.n||''),classId:v.classId,equip:v.eq||{},chess:{elo:v.elo},linked:true};duelPing('online')}).catch(()=>{})}
  return null;
}
// may these two play? The same class, or linked ones
const duelMeets=(s,sid)=>{const o=duelPeer(sid);return!!(o&&s&&(o.classId===s.classId||duelRoom(s.classId)===(o.linked?DUEL.room:duelRoom(o.classId))))};
function duelStop(){
  DUEL.offs.forEach(f=>{try{f()}catch(e){}});DUEL.offs=[];
  if(DUEL.out){try{DUEL.out.mode?duelCancel2():duelCancel()}catch(e){}}if(DUEL.pend){try{duelLeavePend()}catch(e){}}
  if(DUEL.me){try{DUEL.me.keep().catch(()=>{});DUEL.me.remove().catch(()=>{})}catch(e){}}
  Object.assign(DUEL,{on:false,me:null,online:{},incoming:{},out:null,pend:null,busy:false,teacher:false});
}
function duelSetBusy(b){b=!!b;if(!DUEL.on||DUEL.busy===b)return;DUEL.busy=b;if(DUEL.me)DUEL.me.update({busy:b}).catch(()=>{})}
// Classmates online right now, one entry per student (a student may have two tabs open).
function duelOnline(){
  const out={};
  const now=duelNow();
  for(const uid in DUEL.online){const p=DUEL.online[uid];if(!p||uid===DUEL.uid||p.sid===DUEL.sid)continue;
    if(typeof p.t==='number'&&now-p.t>75000)continue;            // no heartbeat for a while: asleep or gone
    const e={uid,sid:p.sid,busy:!!p.busy,away:!p.busy&&!!p.away,teacher:!!p.teacher},prev=out[p.sid],rank=x=>x.busy?1:x.away?2:0;
    if(!prev||rank(e)<rank(prev))out[p.sid]=e}
  return Object.values(out);
}
async function duelChallenge(toUid,toSid,game){
  if(!duelReady()||DUEL.out)return;
  const db=LIVE.rt,mid=db.ref('matches').push().key;
  game=game||'ping3d';
  await db.ref('matches/'+mid).set({cid:DUEL.cid,a:duelWho(DUEL),b:duelWho({uid:toUid,sid:toSid}),st:'wait',game,t:dSV()});
  await db.ref(duelBox(toUid,DUEL.uid)).set({sid:DUEL.sid,pid:DUEL.uid,mid,game,t:dSV()});
  const o=DUEL.out={mid,toUid,toSid,game,st:'wait',at:Date.now()};
  const r=db.ref('matches/'+mid+'/st'),fn=s=>{if(DUEL.out!==o)return;o.st=s.val()||'gone';duelPing('out')};
  r.on('value',fn);o.off=()=>r.off('value',fn);
}
/* 2v2: the host (slot a, red) invites a teammate (b, red) and two opponents
   (c and d, blue). Each answers in matches/{mid}/{slot}/st. The host starts
   the match once everyone has answered or time is up; anyone who said no or
   didn't answer is played by the computer. */
async function duelChallenge2(mate,opps,game){
  if(!duelReady()||DUEL.out)return;
  const db=LIVE.rt,mid=db.ref('matches').push().key;
  const slots={b:mate,c:opps[0],d:opps[1]},roster={a:DUEL.sid,b:mate.sid,c:opps[0].sid,d:opps[1].sid};
  const free=!!(DUEL.teacher||Object.values(slots).some(x=>DUEL.online[x.uid]&&DUEL.online[x.uid].teacher));
  await db.ref('matches/'+mid).set({cid:DUEL.cid,mode:'2v2',game,free,a:duelWho(DUEL),
    b:{...duelWho(mate),st:'wait'},c:{...duelWho(opps[0]),st:'wait'},d:{...duelWho(opps[1]),st:'wait'},st:'wait',t:dSV()});
  await Promise.all(Object.entries(slots).map(([k,x])=>db.ref(duelBox(x.uid,DUEL.uid)).set({sid:DUEL.sid,pid:DUEL.uid,mid,game,mode:'2v2',slot:k,roster,free,t:dSV()})));
  const o=DUEL.out={mid,mode:'2v2',game,free,slots:{b:{...mate,st:'wait'},c:{...opps[0],st:'wait'},d:{...opps[1],st:'wait'}},st:'wait',at:Date.now()};
  const offs=Object.keys(o.slots).map(k=>{const r=db.ref('matches/'+mid+'/'+k+'/st'),fn=s=>{if(DUEL.out!==o)return;o.slots[k].st=s.val()||'gone';duelPing('out')};r.on('value',fn);return()=>r.off('value',fn)});
  o.off=()=>offs.forEach(f=>f());
}
/* Class Pet Heist: the host (slot a) invites one to three classmates (b, c, d), the
   same way as a 2v2. The computer plays the classrooms nobody was invited to. */
async function duelInviteAll(list,game){
  if(!duelReady()||DUEL.out)return;
  const db=LIVE.rt,mid=db.ref('matches').push().key,slots={},roster={a:DUEL.sid},doc={};
  list.slice(0,3).forEach((x,i)=>{const k='bcd'[i];slots[k]={uid:x.uid,sid:x.sid,st:'wait'};roster[k]=x.sid;doc[k]={...duelWho(x),st:'wait'}});
  const free=!!(DUEL.teacher||list.some(x=>DUEL.online[x.uid]&&DUEL.online[x.uid].teacher));
  await db.ref('matches/'+mid).set({cid:DUEL.cid,mode:'heist',game,free,a:duelWho(DUEL),...doc,st:'wait',t:dSV()});
  await Promise.all(Object.entries(slots).map(([k,x])=>db.ref(duelBox(x.uid,DUEL.uid)).set({sid:DUEL.sid,pid:DUEL.uid,mid,game,mode:'heist',slot:k,roster,free,t:dSV()})));
  const o=DUEL.out={mid,mode:'heist',game,free,slots,st:'wait',at:Date.now()};
  const offs=Object.keys(slots).map(k=>{const r=db.ref('matches/'+mid+'/'+k+'/st'),fn=s=>{if(DUEL.out!==o)return;o.slots[k].st=s.val()||'gone';duelPing('out')};r.on('value',fn);return()=>r.off('value',fn)});
  o.off=()=>offs.forEach(f=>f());
}
// The host starts the 2v2: everyone who hasn't said yes is played by the computer.
async function duelStart2(){
  const o=DUEL.out;if(!o||!o.mode)return null;
  if(o.off)o.off();DUEL.out=null;
  const db=LIVE.rt,ai={};for(const k of'bcd')if(!o.slots[k])ai[k]=true;
  for(const k in o.slots){if(o.slots[k].st!=='go'){ai[k]=true;db.ref(duelBox(o.slots[k].uid,DUEL.uid)).remove().catch(()=>{})}}
  await db.ref('matches/'+o.mid).update({ai,st:'go'}).catch(()=>{});
  return{mid:o.mid,ai,slots:o.slots,free:o.free,game:o.game};
}
async function duelCancel2(){
  const o=DUEL.out;if(!o||!o.mode)return;
  if(o.off)o.off();DUEL.out=null;const db=LIVE.rt;
  await Promise.all(Object.values(o.slots).map(x=>db.ref(duelBox(x.uid,DUEL.uid)).remove().catch(()=>{})));
  await db.ref('matches/'+o.mid).remove().catch(()=>{});
}
// Answer a 2v2 invite. Saying yes waits for the host to start (or call it off).
async function duelAnswer2(fromUid,inv,ans){
  const db=LIVE.rt;let ok=false;
  try{const r=await db.ref('matches/'+inv.mid+'/'+inv.slot+'/st').transaction(cur=>cur==='wait'||cur===null?ans:undefined);
    ok=!!(r&&r.committed&&ans==='go'&&r.snapshot&&r.snapshot.val()==='go')}catch(e){console.warn('Answer failed',e&&e.message)}
  await db.ref(duelBox(DUEL.uid,fromUid)).remove().catch(()=>{});
  if(!ok)return false;
  if(DUEL.pend&&DUEL.pend.off)DUEL.pend.off();
  const p=DUEL.pend={mid:inv.mid,slot:inv.slot,fromUid,game:inv.game,st:'wait'};
  const r=db.ref('matches/'+inv.mid+'/st'),fn=async s=>{if(DUEL.pend!==p)return;const v=s.val();
    if(v==='go'){r.off('value',fn);try{const m=(await db.ref('matches/'+inv.mid).once('value')).val()||{};p.match=m}catch(e){}p.st='go';duelPing('pend')}
    else if(v==null||v==='cancel'){r.off('value',fn);p.st='gone';duelPing('pend')}};
  r.on('value',fn);p.off=()=>r.off('value',fn);
  return true;
}
function duelLeavePend(){const p=DUEL.pend;if(!p)return;if(p.off)p.off();DUEL.pend=null;
  LIVE.rt.ref('matches/'+p.mid+'/'+p.slot+'/st').set('no').catch(()=>{})}
/* Before saying yes to someone else's challenge, take our own back. False if it was
   accepted in the meantime: then that match starts, and saying yes as well would put
   the two players in two matches and take the coins twice. */
async function duelTakeBack(){
  const o=DUEL.out;if(!o||o.mode)return true;
  try{const r=await LIVE.rt.ref('matches/'+o.mid+'/st').transaction(cur=>cur==='wait'||cur===null?'cancel':undefined);
    if(r&&r.snapshot&&r.snapshot.val()==='go')return false}catch(e){}
  if(DUEL.out===o)await duelCancel();
  return true;
}
async function duelCancel(){
  const o=DUEL.out;if(!o)return;DUEL.out=null;if(o.off)o.off();
  const db=LIVE.rt;
  await db.ref(duelBox(o.toUid,DUEL.uid)).remove().catch(()=>{});
  if(o.st!=='go')await db.ref('matches/'+o.mid).remove().catch(()=>{});
}
// Answer a challenge: 'go' (accept), 'no' (decline) or 'busy'. Accept only wins if it's still waiting.
async function duelAnswer(fromUid,inv,ans){
  const db=LIVE.rt;let ok=false;
  // Firebase first runs a transaction against the local copy, which is empty (null) until the server answers.
  // Returning a value for null lets the server re-run it with the real status; returning undefined would give up.
  try{const r=await db.ref('matches/'+inv.mid+'/st').transaction(cur=>cur==='wait'||cur===null?ans:undefined);
    ok=!!(r&&r.committed&&ans==='go'&&r.snapshot&&r.snapshot.val()==='go')}catch(e){console.warn('Answer failed',e&&e.message)}
  await db.ref(duelBox(DUEL.uid,fromUid)).remove().catch(()=>{});
  return ok;
}
// The live match connection used by the game.
const DUEL_BACK_MS=10000;   // how long a player whose connection dropped may take to come back
function duelChannel(mid,slot){
  const db=LIVE.rt,m=db.ref('matches/'+mid),me=DUEL.uid,ch={ev:null,opp:.5,gone:false,goneUids:{},dead:false,ins:{},insAt:{},offs:[]};
  const on=(ref,fn)=>{ref.on('value',fn,()=>{});ch.offs.push(()=>ref.off('value',fn))};
  on(m.child('ev'),s=>{const v=s.val();if(v&&(!ch.ev||v.n>ch.ev.n))ch.ev=v});
  on(m.child('p'),s=>{const v=s.val()||{};for(const k in v)if(k!==me)ch.opp=v[k]});
  /* gone/{uid}: true = left for good, 'drop' = the connection fell away. A drop is
     not the end: school wifi often comes back within seconds, so the others wait
     DUEL_BACK_MS. In a 1v1 the one who stayed then writes true, and that is what the
     other reads on coming back: they lost. (Both used to be told they had won.) */
  let up=true,downAt=0,left=false;const waits={};let two=false;
  const lose=()=>{if(ch.lost||left||ch.gone||two||ch.ev&&ch.ev.k==='end')return;ch.lost=true;if(ch.onLost)ch.onLost()};
  const goneFor=k=>{delete waits[k];ch.dropped=Object.keys(waits).length>0;ch.goneUids[k]=true;ch.gone=true;if(!two)m.child('gone/'+k).set(true).catch(()=>{})};
  ch.many=()=>{two=true};                      // more than two players: nobody loses by being away, the match goes on
  ch.quiet=()=>{if(up&&!ch.gone&&!ch.lost&&ch.oppUid)goneFor(ch.oppUid)};   // the game says the other one has stopped answering
  ch.online=()=>up;
  const armed=()=>m.child('gone/'+me).onDisconnect().set('drop');
  on(db.ref('.info/connected'),s=>{const v=s.val()===true;if(v===up)return;up=v;if(!v){downAt=Date.now();return}downAt=Date.now();
    armed().catch(()=>{});m.child('gone/'+me).transaction(cur=>cur===true?undefined:null).catch(()=>{})});
  on(m.child('gone'),s=>{const v=s.val()||{};
    if(v[me]===true)return lose();
    if(v[me]==='drop'&&up){armed().catch(()=>{});m.child('gone/'+me).remove().catch(()=>{})}   // the old line was only now given up on, but we are back
    for(const k in waits)if(!v[k]){clearTimeout(waits[k]);delete waits[k];ch.dropped=Object.keys(waits).length>0;if(ch.onDrop)ch.onDrop(k,false)}
    for(const k in v){if(k===me||ch.goneUids[k])continue;
      if(v[k]===true){clearTimeout(waits[k]);delete waits[k];ch.gone=true;ch.goneUids[k]=true}
      else if(!waits[k]){const late=()=>{if(up)goneFor(k);else waits[k]=setTimeout(late,2000)};waits[k]=setTimeout(late,DUEL_BACK_MS);ch.dropped=true;if(ch.onDrop)ch.onDrop(k,true)}}});
  ch.offs.push(()=>{for(const k in waits)clearTimeout(waits[k])});
  // the match being deleted: watched through its small status field, not the
  // whole match (which would download the streamed scene a second time)
  let seen=false;
  on(m.child('st'),s=>{if(s.exists()){seen=true;return}if(seen){ch.dead=true;
    // cleared away while our own connection was down: the other one stopped waiting for us
    if(!two&&!ch.gone&&(!up||Date.now()-downAt<15000))return lose();
    if(!ch.ev||ch.ev.k!=='end')ch.gone=true}});
  armed();
  // closing the page is leaving: say so at once, so nobody waits for us
  const bye=()=>ch.leave();addEventListener('pagehide',bye);ch.offs.push(()=>removeEventListener('pagehide',bye));
  let lastT=0,lastV=-1;
  ch.pad=v=>{const t=performance.now();if(t-lastT<35||Math.abs(v-lastV)<.003)return;lastT=t;lastV=v;m.child('p/'+me).set(Math.round(v*1000)/1000).catch(()=>{})};
  ch.emit=e=>{e.n=(ch.ev?ch.ev.n:0)+1;ch.ev=e;m.child('ev').set(e).catch(()=>{})};
  ch.leave=()=>{left=true;return m.child('gone/'+me).set(true).catch(()=>{})};
  ch.close=(removeLater)=>{ch.offs.forEach(f=>f());ch.offs=[];try{m.child('gone/'+me).onDisconnect().cancel()}catch(e){}if(removeLater)setTimeout(()=>m.remove().catch(()=>{}),4000)};
  // Games that stream the whole scene (Recess Rumble 3D): the host writes 's',
  // the guest writes its keys to 'in'. Each side reads the other's.
  // (the arrival moment is noted here, not at the next frame, so the game can time things exactly).
  // It's noted on the GAME's clock: the game runs in its own frame, whose
  // performance.now() started later than this page's, so the game hands us
  // its clock as ch.clock. Using this page's clock put arrival times minutes
  // off, which hid the ping and threw the guest's timing out.
  ch.tnow=()=>{try{if(ch.clock)return ch.clock()}catch(e){}return performance.now()};
  on(m.child('s'),s=>{const v=s.val();if(v!=null){ch.oppState=v;ch.oppStateAt=ch.tnow()}});
  // 1v1: the guest's keys are 'in'. 2v2: each guest's keys are 'in/<slot>'.
  on(m.child('in'),s=>{const v=s.val();if(v==null)return;const t=ch.tnow();
    if(typeof v==='string'){ch.oppInput=v;ch.oppInputAt=t;return}
    for(const k in v)if(v[k]!==ch.ins[k])ch.insAt[k]=t;ch.ins=v});
  ch.now=duelNow;ch.me=me;
  // Turn-based games (Chess 3D): each player keeps one record of their own at
  // x/{uid} (moves, clock, offers), and reads everyone else's.
  ch.x={};
  on(m.child('x'),s=>{ch.x=s.val()||{}});
  ch.put=v=>m.child('x/'+me).set(v).catch(()=>{});
  // Fast lane: the Rumble server on Cloudflare passes the scene and keys
  // straight between players. Firebase is still used for anyone not on it.
  rumbleLane(ch,m,mid,slot);
  ch.state=v=>{const fast=ch.fastSend({k:'s',v});if(!fast||ch.slowPeers())m.child('s').set(v).catch(()=>{})};
  ch.input=v=>{if(ch.via){ch.fastSend({k:'i',slot:ch.via,v});return}   // a server-run match: keys go only to the server
    const fast=ch.fastSend(slot?{k:'i',slot,v}:{k:'i',v});if(!fast||ch.slowPeers())m.child(slot?'in/'+slot:'in').set(v).catch(()=>{})};
  // Who runs the match: the Rumble server on Cloudflare ('srv'), or the
  // challenger's computer as before ('host'). The challenger decides: if every
  // player reaches the server within a few seconds, the server runs it. Every
  // screen then waits for that answer in Firebase before the game opens.
  ch.pickLane=(o)=>new Promise(res=>{
    const lref=m.child('lane'),done=v=>{if(fin)return;fin=true;clearInterval(iv);clearTimeout(to);lref.off('value',fn);if(v==='srv')ch.via=o.slot;res(v)};
    let fin=false,iv=0,to=0,fn=()=>{};
    // (each screen says it can play a server-run match: an older copy of the site can't)
    m.child('srvok/'+me).set(true).catch(()=>{});
    if(o.decide){
      const humans=o.roster.filter(r=>!r.ai&&r.uid).map(r=>r.uid),t0=Date.now();let asked=false,ok={};
      const oref=m.child('srvok'),ofn=s=>{ok=s.val()||{}};oref.on('value',ofn,()=>{});ch.offs.push(()=>oref.off('value',ofn));
      iv=setInterval(()=>{
        if(ch.srvStarted&&(!o.game||ch.srvGame===o.game)){lref.set('srv').catch(()=>{});done('srv');return}
        if(ch.srvFailed||Date.now()-t0>6000){if(asked)ch.fastSend({k:'stop'});lref.set('host').catch(()=>{});done('host');return}
        if(!asked&&humans.every(u=>ch.fastPeers.includes(u)&&ok[u])){asked=true;ch.fastSend({k:'start',mode:o.mode,roster:o.roster,...(o.game?{game:o.game}:{})})}
      },100);
    }else{
      fn=s=>{const v=s.val();if(v==='srv'||v==='host')done(v)};lref.on('value',fn,()=>{});
      to=setTimeout(()=>done('host'),12000);
    }
  });
  return ch;
}

/* ---------- Recess Rumble fast lane (rumble-server/ on Cloudflare) ---------- */
const RUMBLE_WS=(()=>{try{const o=localStorage.getItem('rumble.ws');if(o)return o}catch(e){}return'wss://rumble.orcuttabove.com'})();
function rumbleLane(ch,m,mid,slot){
  const me=ch.me;let ws=null,tries=0,closed=false,ping=null;
  ch.fastPeers=[];ch.fastMap={};ch.fastOn=false;
  // everyone says in Firebase whether they're on the fast lane, so a sender
  // knows if anyone still needs the Firebase copy
  const lane=on=>{ch.fastOn=on;m.child('fast/'+me).set(on).catch(()=>{})};
  lane(false);
  const fref=m.child('fast'),ffn=s=>{ch.fastMap=s.val()||{}};fref.on('value',ffn,()=>{});ch.offs.push(()=>fref.off('value',ffn));
  ch.slowPeers=()=>{for(const u in ch.fastMap)if(u!==me&&!ch.goneUids[u]&&!(ch.fastMap[u]&&ch.fastPeers.includes(u)))return true;
    // until a peer has said anything, keep the Firebase copy going
    return!Object.keys(ch.fastMap).some(u=>u!==me)};
  ch.fastSend=o=>{if(ws&&ws.readyState===1){try{ws.send(JSON.stringify(o));return true}catch(e){}}return false};
  const open=()=>{
    if(closed)return;
    try{ws=new WebSocket(RUMBLE_WS+'/m/'+encodeURIComponent(mid)+'?u='+encodeURIComponent(me))}catch(e){ws=null;return}
    const sock=ws;
    sock.onopen=()=>{tries=0;lane(true);clearInterval(ping);
      // a ping to the server every 2 s: how long the trip to Cloudflare alone takes (shown in the game's ping label)
      ping=setInterval(()=>{try{if(sock.readyState===1){ch.srvSent=performance.now();sock.send('ping')}}catch(e){}},2000)};
    sock.onmessage=e=>{if(e.data==='pong'){if(ch.srvSent){const r=performance.now()-ch.srvSent;ch.srvRtt=ch.srvRtt?ch.srvRtt+(r-ch.srvRtt)*.3:r;ch.srvSent=0}return}let x;try{x=JSON.parse(e.data)}catch(_){return}const t=ch.tnow();
      if(x.k==='peers'){ch.fastPeers=Array.isArray(x.u)?x.u:[];return}
      if(x.k==='started'){ch.srvStarted=x.v||true;ch.srvGame=x.game;return}
      if(x.k==='nostart'){ch.srvFailed=true;return}
      if(x.k==='s'&&typeof x.v==='string'){ch.oppState=x.v;ch.oppStateAt=t}
      else if(x.k==='i'&&typeof x.v==='string'){
        if(x.slot){if(x.v!==ch.ins[x.slot]){ch.insAt[x.slot]=t;ch.ins=Object.assign({},ch.ins,{[x.slot]:x.v})}}
        else{ch.oppInput=x.v;ch.oppInputAt=t}}};
    sock.onclose=()=>{clearInterval(ping);if(ws===sock){ws=null;ch.fastPeers=[];if(!closed)lane(false)}if(!closed)setTimeout(open,Math.min(5000,800*(++tries)))};// keep trying: a wifi hiccup shouldn't leave the match on the slow lane for good
    sock.onerror=()=>{};
  };
  open();
  ch.offs.push(()=>{closed=true;clearInterval(ping);try{ws&&ws.close()}catch(e){}});
}

/* ============================================================
   TEACHER: who is online right now, read from presence/{classId}
   (students write their own presence when they sign in).
   ============================================================ */
const TP={subs:{},online:{},onChange:null,toff:0,tick:0,down:0};   // down: since when the teacher's live connection is gone (lineCheck in index.html)
function tpSync(cids){
  if(!LIVE.rt||LIVE.role!=='teacher')return;
  const want=new Set(cids);
  // server clock, so "last checked in" is judged the same way the students' lists judge it
  if(!TP.subs['.toff']){const r=LIVE.rt.ref('.info/serverTimeOffset'),f=s=>{TP.toff=s.val()||0};r.on('value',f);TP.subs['.toff']=()=>r.off('value',f);want.add('.toff')}
  else want.add('.toff');
  // the first answer is always "not connected", so only a connection that was there can be lost
  if(!TP.subs['.con']){let up=false;const r=LIVE.rt.ref('.info/connected'),f=s=>{const was=up;up=s.val()===true;if(up)TP.down=0;else if(was)TP.down=Date.now()};r.on('value',f);TP.subs['.con']=()=>r.off('value',f)}
  want.add('.con');
  // re-check every 20 s: a student whose device stopped checking in drops off even if nothing else changes
  if(!TP.tick)TP.tick=setInterval(()=>{if(TP.onChange)try{TP.onChange()}catch(e){}},20000);
  for(const cid in TP.subs)if(!want.has(cid)){TP.subs[cid]();delete TP.subs[cid];delete TP.online[cid]}
  want.forEach(cid=>{if(TP.subs[cid]||cid[0]==='.')return;const ref=LIVE.rt.ref('presence/'+cid),fn=snap=>{TP.online[cid]=duelSeats(snap.val());if(TP.onChange)try{TP.onChange()}catch(e){console.warn(e)}};
    ref.on('value',fn,err=>console.warn('Presence listen failed',err&&err.message));TP.subs[cid]=()=>ref.off('value',fn)});
}
function tpStop(){for(const cid in TP.subs)try{TP.subs[cid]()}catch(e){};TP.subs={};TP.online={};TP.down=0;clearInterval(TP.tick);TP.tick=0}
// One entry per student (a student may have two tabs open); busy = in a live match.
// Every open copy of the site checks in every 25 seconds. An entry that hasn't
// checked in for 75 seconds is a device that went to sleep or lost its
// connection without saying goodbye, so it isn't counted (those entries used to
// stay on the list for days, "online since" the last time they checked in).
function tpList(cid){const out={},P=TP.online[cid]||{},now=Date.now()+(TP.toff||0);
  for(const uid in P){const p=P[uid];if(!p||!p.sid)continue;
    if(typeof p.t!=='number'||now-p.t>75000)continue;
    const since=p.since||0,prev=out[p.sid];
    if(!prev)out[p.sid]={sid:p.sid,busy:!!p.busy,away:!!p.away,since,at:p.at||''};
    else{if(p.at&&(prev.away||!prev.at)&&!p.away)prev.at=p.at;prev.busy=prev.busy||!!p.busy;prev.away=prev.away&&!!p.away;if(since&&(!prev.since||since<prev.since))prev.since=since}}
  return Object.values(out)}
// Every student's save at once, for the teacher's statistics (stats.js): {sid: save}. Copies to look at, never kept in RLS.cache or saved back
async function lRealmAll(){
  const out={},add=(sid,d)=>{const p=d&&rlMigrate(d);if(p)out[sid]=p};await realmUp();
  if(LIVE.role==='teacher'){const q=await LIVE.db.collection('realm').where('owner','==',LIVE.owner).get({source:'server'});
    q.docs.forEach(d=>{if(!lRealmOld(d.id,d.data()))add(d.id,JSON.parse(d.data().json||'null'))})}
  else state.students.forEach(s=>{const j=localStorage.getItem('clutch-realm-'+s.id);if(j)add(s.id,JSON.parse(j))});
  return out;
}
