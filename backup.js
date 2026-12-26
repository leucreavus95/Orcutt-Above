/* ============================================================
   BACKUPS: every class, saved in the teacher's own database once a day and loaded back from a list (Setup > Backups).
   A backup holds the raw Firestore documents, so what is loaded is exactly what was saved.
   backups/{id} says when and what, backups/{id}/parts/{n} holds the text in pieces (a document can be 1 MB at most).
   It has names and PINs in it: the rules let only the teacher who made it read it.
   ============================================================ */
const BK={kind:'orcutt-above-backup',v:1,busy:'',file:null,list:null,err:'',
  part:8e5,keepDaily:14,keepOther:10,   // letters in a piece, one byte each; how many are kept

  // stock (what villagers have left and today's prices) stays out on purpose: it fills up again every six hours, and what a student bought is in their save
  colls:['classes','students','pins','logins','codes','bosses','arena','log','realm','plots','market','auctions','bids','stamps','races','cards'],
  // only the student may write these three, so they are saved but not loaded back
  keep:['stamps','races','cards'],
  names:{classes:'classes',students:'students',realm:'Realm saves',log:'points entries'}};
const bkOn=()=>store.kind==='live'&&LIVE.role==='teacher'&&LIVE.ready;

/* ---------- reading ---------- */
// Everything the teacher owns, straight from the server. One failed read fails the whole backup: half a backup is worse than none.
async function bkRead(){
  const db=LIVE.db,far={source:'server'},docs={};
  const[cfg,...qs]=await Promise.all([db.doc('configs/'+LIVE.owner).get(far),...BK.colls.map(c=>db.collection(c).where('owner','==',LIVE.owner).get(far))]);
  if(cfg.exists)docs['configs/'+LIVE.owner]=cfg.data();
  qs.forEach((q,i)=>q.docs.forEach(d=>{docs[BK.colls[i]+'/'+d.id]=d.data()}));
  return docs;
}
// A trade, a house, a summon stone or a bid changes two records in one step, and the reading takes a moment. So the saves and bids are read once
// more at the end: every such step raises tn or changes the bid. If one fell in between, goods could be missing or there twice, so it reads again
async function bkWhole(){
  const own=c=>LIVE.db.collection(c).where('owner','==',LIVE.owner).get({source:'server'});
  const mark=async()=>{const[r,b]=await Promise.all([own('realm'),own('bids')]),m={};r.docs.forEach(d=>{m['realm/'+d.id]=d.data().tn||0});b.docs.forEach(d=>{m['bids/'+d.id]=d.data()});return m};
  let was=await mark();
  for(let i=0;i<8;i++){const docs=await bkRead(),now=await mark();if(lSame(was,now))return docs;was=now}
  throw new Error('Students were trading the whole time');
}
function bkCount(docs){const n={};for(const p in docs){const c=p.split('/')[0];n[c]=(n[c]||0)+1}return n}
async function bkMake(){
  await bkSettle();
  const docs=await bkWhole();
  return{kind:BK.kind,v:BK.v,savedAt:new Date().toISOString(),owner:LIVE.owner,count:bkCount(docs),sum:await lSha(lStable(docs)),docs};
}
// changes on this page that are still on their way go first
async function bkSettle(){
  clearTimeout(store.timer);store.wait=false;
  for(let i=0;store.writing&&i<200;i++)await wait(50);
  // the backup is what the database holds. A change it refuses isn't in there, and with no connection the reading below fails
  try{await lFlush(state);setStatus('saved')}catch(e){setStatus('error');console.warn('Backup: some changes on this page are not saved',e&&e.message)}
}
function bkDownload(b){
  const d=new Date(b.savedAt),z=n=>String(n).padStart(2,'0');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:'application/json'}));
  a.download=`orcutt-above-backup-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}

/* ---------- loading ---------- */
async function bkCheck(text){
  let b;try{b=JSON.parse(text)}catch(e){throw new Error('This file isn\'t a backup, or it is damaged.')}
  if(!b||b.kind!==BK.kind||!b.docs)throw new Error('This isn\'t an Orcutt Above backup file.');
  if(b.v>BK.v)throw new Error('This backup comes from a newer version of the site. Reload the page and try again.');
  if(b.owner!==LIVE.owner)throw new Error('This backup belongs to a different teacher account.');
  if(await lSha(lStable(b.docs))!==b.sum)throw new Error('This backup is damaged or was changed, so it can\'t be loaded.');
  const ok=new Set([...BK.colls,'configs']);
  for(const p in b.docs){const[c,id,more]=p.split('/');if(!ok.has(c)||!id||more!==undefined||(c==='configs'?id:b.docs[p].owner)!==LIVE.owner)throw new Error('This backup file has something in it that doesn\'t belong there.')}
  if(!b.docs['configs/'+LIVE.owner]||!Object.keys(b.docs).some(p=>p.startsWith('classes/')))throw new Error('This backup has no classes in it.');
  return b;
}
// What has to be written to turn `now` into the backup. Each step is a list of [path, new document or null].
function bkPlan(docs,now){
  const cfg='configs/'+LIVE.owner,put=[],sold=[],gone=[],skip=p=>BK.keep.includes(p.split('/')[0]);
  for(const p in docs){
    if(p===cfg||skip(p)||lSame(docs[p],now[p]))continue;
    let d=docs[p];const c=p.split('/')[0],cur=now[p];
    if(c==='realm'&&cur){   // the rules refuse a save with a lower trade count. One more than today's also refuses what a closed laptop still sends later
      const at=tn=>{const body=JSON.parse(d.json||'{}');body.tn=tn;return{...d,tn,json:JSON.stringify(body)}},most=Math.max(cur.tn||0,d.tn||0);
      if((cur.tn||0)===most&&lSame(at(most),cur))continue;
      d=at(most+1)}
    if(c==='market'){   // an offer can only be put up as open; a finished sale is then marked sold again
      if(cur)gone.push([p,null]);
      if(d.st==='sold')sold.push([p,{st:'sold',by:d.by,...('who'in d?{who:d.who}:{})}]);
      put.push([p,lStrip({...d,st:'open',by:null},'who')]);continue}
    put.push([p,d]);
  }
  for(const p in now)if(!(p in docs)&&p!==cfg&&!skip(p))gone.push([p,null]);
  return{gone,put,sold};
}
async function bkWrite(list,how){
  let i=0;
  while(i<list.length){
    const b=LIVE.db.batch();let n=0,size=0;
    while(i<list.length&&n<200){const[p,d]=list[i],s=d?JSON.stringify(d).length:0;if(n&&size+s>4e6)break;how(b,LIVE.db.doc(p),d);n++;size+=s;i++}
    await b.commit();
  }
}
async function bkLoad(b){
  lStop();   // this page stops saving and listening, so it can't write old values back. It reloads at the end
  const cfg='configs/'+LIVE.owner,conf=()=>({...b.docs[cfg],settings:{...b.docs[cfg].settings,resetId:uid()}});
  // a student who is online can still save something in the middle of it, until their page has reloaded. So it goes over everything again until all is right
  for(let i=1;;i++)try{return await bkPut(b,cfg,conf)}catch(e){if(i>4)throw e;console.warn('Loading the backup, once more',e);await wait(1000*i)}
}
async function bkPut(b,cfg,conf){
  const now=await bkRead(),plan=bkPlan(b.docs,now),set=(w,r,d)=>w.set(r,d),del=(w,r)=>w.delete(r);
  // a new resetId makes open student pages reload and stop saving, before and again after the change
  await LIVE.db.doc(cfg).update('settings.resetId',uid());
  await bkWrite(plan.gone.filter(x=>x[0].startsWith('market/')),del);
  await bkWrite(plan.put,set);
  await bkWrite(plan.sold,(w,r,d)=>w.update(r,d));
  await bkWrite(plan.gone.filter(x=>!x[0].startsWith('market/')),del);
  await LIVE.db.doc(cfg).set(conf());
  // read it all again and compare
  const left=bkPlan(b.docs,await bkRead()),bad=[...left.put,...left.gone].filter(x=>!x[0].startsWith('market/')||!(x[0]in b.docs));
  if(bad.length)throw new Error(bad.length+' records don\'t match the backup yet');
}

/* ---------- keeping them in the database ---------- */
const bkCol=()=>LIVE.db.collection('backups'),BK_FAR={source:'server'};
async function bkStore(b,why){
  const text=JSON.stringify(b).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')),n=Math.ceil(text.length/BK.part),ref=bkCol().doc(),parts=[...Array(n)].map((_,i)=>[ref.collection('parts').doc(String(i)),text.slice(i*BK.part,(i+1)*BK.part)]);
  // the pieces first, then a check that they read back right, and only then the entry that puts it in the list
  try{
    for(const[r,t]of parts)await r.set({owner:LIVE.owner,t});
    if(await bkText(ref.id,n)!==text)throw new Error('The saved backup didn\'t read back right');
    await ref.set({owner:LIVE.owner,at:Date.parse(b.savedAt),why,n,size:text.length,count:b.count});
  }catch(e){parts.forEach(([r])=>r.delete().catch(()=>{}));throw e}
  return ref.id;
}
async function bkText(id,n){return(await Promise.all([...Array(n)].map((_,i)=>bkCol().doc(id).collection('parts').doc(String(i)).get(BK_FAR)))).map(d=>{if(!d.exists)throw new Error('A piece of this backup is missing');return d.data().t}).join('')}
async function bkList(){
  const q=await bkCol().where('owner','==',LIVE.owner).get(BK_FAR);
  return BK.list=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.at-a.at);
}
// the oldest ones make room. The list entry goes first, so a half-deleted backup is never offered
async function bkTidy(){
  const L=await bkList(),old=[...L.filter(x=>x.why==='daily').slice(BK.keepDaily),...L.filter(x=>x.why!=='daily').slice(BK.keepOther)];
  for(const x of old){const r=bkCol().doc(x.id);await r.delete();for(let i=0;i<x.n;i++)await r.collection('parts').doc(String(i)).delete()}
  if(old.length)BK.list=L.filter(x=>!old.includes(x));
}
async function bkSave(why){
  if(BK.busy)throw new Error('A backup is already running');BK.busy='save';
  try{const b=await bkMake();await bkStore(b,why);await bkTidy().catch(e=>console.warn('Old backups',e));return b}
  finally{BK.busy=''}
}
// before something is wiped: no backup, no wipe
async function bkFirst(why,fn){
  if(!bkOn()){fn();return}
  toast('Saving a backup first…');
  try{await bkSave(why)}catch(e){console.error(e);toast('The backup didn\'t work, so nothing was changed.');return}
  fn();render();toast('Done. The backup from just before is in Setup > Backups.');
}
// once a day, by itself, the first time the teacher's page is opened on any computer
async function bkDaily(){
  if(!bkOn()||BK.busy||!state.classes.length)return;
  try{const day=t=>new Date(t).toDateString(),L=await bkList();
    if(!L.some(x=>x.why==='daily'&&day(x.at)===day(Date.now())))await bkSave('daily')}
  catch(e){console.warn('Daily backup',e);toast('Today\'s backup didn\'t work. Try Setup > Backups.')}
}

/* ---------- Setup > Backups ---------- */
const bkWhen=t=>new Date(t).toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const BK_WHY={daily:'Daily',hand:'Saved by you',load:'Before loading a backup',fresh:'Before a fresh start',points:'Before a points reset',demo:'Before the demo classes'};
const bkInfo=()=>'Saved by itself every day you open the site';
function tBackup(){
  if(!bkOn())return'<p class="muted">Backups work on the real site, once you are signed in.</p>';
  if(!BK.list&&!BK.err)bkList().catch(e=>{console.warn(e);BK.err='The list didn\'t load. Close this row and open it again.'}).then(()=>{if(ui.tOpen==='backup'&&!ui.modal)render()});
  const L=BK.list,err=BK.err;BK.err='';
  return`<div class="row"><button class="btn pri" data-a="bkSave">Save a backup now</button></div>
   ${err?`<p class="bad" role="alert">${esc(err)}</p>`:!L?'<p class="muted">Loading the list…</p>':L.length?`<div class="bklist">${L.map(x=>`<div class="bkrow"><div><b>${esc(bkWhen(x.at))}</b><span class="muted">${esc(BK_WHY[x.why]||'')} · ${(x.count||{}).students||0} students</span></div><button class="btn sm" data-a="bkOpen" data-v="${esc(x.id)}" aria-label="Load the backup from ${esc(bkWhen(x.at))}">Load</button></div>`).join('')}</div>`:'<p class="muted">No backups yet.</p>'}
   <p class="muted">Kept in your own database, where only you can open them: the last ${BK.keepDaily} daily ones and ${BK.keepOther} others.</p>
   <div class="row"><button class="btn sm" data-a="bkDown">Download a copy</button><label class="btn sm" for="bk-file">Load from a file</label><input type="file" id="bk-file" data-c="bkFile" accept=".json,application/json" hidden></div>`;
}
function bkSum(b){const n=b.count||bkCount(b.docs);return Object.keys(BK.names).map(k=>`${n[k]||0} ${BK.names[k]}`).join(', ')}
function bkModal(m){
  const b=BK.file;if(!b)return'';
  return`<h3>Load this backup?</h3><p><b>${esc(bkWhen(b.savedAt))}</b><br><span class="muted">${esc(bkSum(b))}</span></p>
   <p>Every class goes back to how it was then. Anything earned or added since is lost. House stamps, race times and arcade cards stay as they are now.</p>
   <p>A backup of right now is saved first, so you can go back. Best done when no students are online.</p>
   <label class="f">Type LOAD to confirm<input type="text" id="bk-txt" autocomplete="off" autocapitalize="characters"></label>
   <p id="bk-err" class="bad" role="alert">${esc(m.err||'')}</p>
   <div class="row" style="justify-content:flex-end"><button class="btn" data-a="close">Cancel</button><button class="btn danger" data-a="bkGo">Load backup</button></div>`;
}
const bkAsk=async text=>{BK.file=await bkCheck(text);ui.modal={type:'bkload'};renderModal()};
const BK_A={
  async bkSave(d,el){el.disabled=true;el.textContent='Saving…';
    try{const b=await bkSave('hand');toast('Backup saved: '+bkSum(b)+'.')}catch(e){console.error(e);toast('The backup didn\'t work. Check your internet and try again.')}
    render()},
  async bkOpen(d,el){const x=(BK.list||[]).find(y=>y.id===d.v);if(!x)return;el.disabled=true;el.textContent='Opening…';
    try{await bkAsk(await bkText(x.id,x.n))}catch(e){console.error(e);toast('This backup didn\'t open: '+(e&&e.message||e))}
    el.disabled=false;el.textContent='Load'},
  async bkDown(d,el){if(BK.busy)return;el.disabled=true;try{bkDownload(await bkMake());toast('Downloaded. It has names and PINs in it, so keep it private.')}catch(e){console.error(e);toast('The download didn\'t work. Check your internet and try again.')}el.disabled=false},
  async bkGo(d,el){const t=document.getElementById('bk-txt'),err=x=>{const e=document.getElementById('bk-err');if(e)e.textContent=x};
    if(!t||t.value.trim().toUpperCase()!=='LOAD')return err('Type LOAD in the box to confirm.');
    if(BK.busy||!BK.file)return;const b=BK.file;let safe=!!BK.half;
    document.querySelectorAll('#modal button').forEach(x=>x.disabled=true);el.textContent='Loading…';
    // a second try after a stop partway keeps the first safety backup: by now the classes are half changed
    try{if(!safe)await bkSave('load');safe=true;BK.busy='load';clearTimeout(store.timer);await bkLoad(b);location.reload()}
    catch(e){console.error(e);BK.busy='';BK.half=safe;ui.modal={type:'bkload',err:safe?'Loading stopped partway: '+(e&&e.message||e)+'. Press Load backup again to finish it. Don\'t close this page before it works.':'Couldn\'t save a backup of right now, so nothing was changed.'};renderModal()}},
};
const BK_C={
  async bkFile(el){const f=el.files&&el.files[0];el.value='';if(!f)return;try{await bkAsk(await f.text())}catch(e){toast(e.message)}},
};
