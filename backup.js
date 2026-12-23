/* ============================================================
   BACKUPS: the teacher saves every class to one file and can load it back (Setup > Backups).
   The file holds the raw Firestore documents, so what is loaded is exactly what was saved.
   It has names and PINs in it, so it only ever goes to the teacher's own computer.
   ============================================================ */
const BK={kind:'orcutt-above-backup',v:1,busy:'',file:null,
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
function bkCount(docs){const n={};for(const p in docs){const c=p.split('/')[0];n[c]=(n[c]||0)+1}return n}
async function bkMake(){
  await bkSettle();
  const docs=await bkRead();
  return{kind:BK.kind,v:BK.v,savedAt:new Date().toISOString(),owner:LIVE.owner,count:bkCount(docs),sum:await lSha(lStable(docs)),docs};
}
// changes on this page that are still on their way go first
async function bkSettle(){
  clearTimeout(store.timer);
  for(let i=0;store.writing&&i<200;i++)await wait(50);
  // the backup is what the database holds. A change it refuses isn't in there, and with no connection the reading below fails
  try{await lFlush(state)}catch(e){console.warn('Backup: some changes on this page are not saved',e&&e.message)}
}
function bkDownload(b,tag){
  const d=new Date(b.savedAt),z=n=>String(n).padStart(2,'0');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:'application/json'}));
  a.download=`orcutt-above-backup-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${tag||''}.json`;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}

/* ---------- loading ---------- */
async function bkCheck(text){
  let b;try{b=JSON.parse(text)}catch(e){throw new Error('This file isn\'t a backup, or it is damaged.')}
  if(!b||b.kind!==BK.kind||!b.docs)throw new Error('This isn\'t an Orcutt Above backup file.');
  if(b.v>BK.v)throw new Error('This backup comes from a newer version of the site. Reload the page and try again.');
  if(b.owner!==LIVE.owner)throw new Error('This backup belongs to a different teacher account.');
  if(await lSha(lStable(b.docs))!==b.sum)throw new Error('This backup file is damaged or was changed, so it can\'t be loaded.');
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
    if(c==='realm'&&cur&&(cur.tn||0)>(d.tn||0)){   // the rules refuse a save with a lower trade count, so the count stays at today's
      const body=JSON.parse(d.json||'{}');body.tn=cur.tn;d={...d,tn:cur.tn,json:JSON.stringify(body)};
      if(lSame(d,cur))continue}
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

/* ---------- once a day, by itself ---------- */
const bkDayKey=()=>'oa-backup-day-'+LIVE.owner,bkLastKey=()=>'oa-backup-last-'+LIVE.owner,bkAutoKey=()=>'oa-backup-auto-'+LIVE.owner;
const bkLs=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
const bkAuto=()=>bkLs(bkAutoKey())==='1';
async function bkSave(tag){
  if(BK.busy)return false;BK.busy='save';
  try{const b=await bkMake();bkDownload(b,tag);bkLs(bkLastKey(),b.savedAt);bkLs(bkDayKey(),today());return b}
  finally{BK.busy=''}
}
async function bkDaily(){
  if(!bkOn()||!bkAuto()||BK.busy||bkLs(bkDayKey())===today()||!state.classes.length)return;
  try{if(await bkSave('-daily'))toast('Today\'s backup is in your Downloads folder.')}catch(e){console.warn('Daily backup',e);toast('Today\'s backup didn\'t work. Try Setup > Backups.')}
}

/* ---------- Setup > Backups ---------- */
const bkWhen=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
const bkInfo=()=>{const t=bkOn()&&bkLs(bkLastKey());return t?'Last saved on this computer '+bkWhen(t):'Save every class to a file'};
function tBackup(){
  if(!bkOn())return'<p class="muted">Backups work on the real site, once you are signed in.</p>';
  return`<div class="row"><button class="btn pri" data-a="bkSave">Save a backup</button><label class="btn" for="bk-file">Load a backup</label><input type="file" id="bk-file" data-c="bkFile" accept=".json,application/json" hidden></div>
   <label class="chk"><input type="checkbox" id="bk-auto" data-c="bkAuto"${bkAuto()?' checked':''}> Save one by itself the first time I open this page each day, on this computer</label>
   <p class="muted">The file goes to your Downloads folder. It has students' names and PINs in it, so keep it private.</p>`;
}
function bkText(b){const n=b.count||bkCount(b.docs);return Object.keys(BK.names).map(k=>`${n[k]||0} ${BK.names[k]}`).join(', ')}
function bkModal(m){
  const b=BK.file;if(!b)return'';
  return`<h3>Load this backup?</h3><p><b>${esc(bkWhen(b.savedAt))}</b><br><span class="muted">${esc(bkText(b))}</span></p>
   <p>Every class goes back to how it was then. Anything earned or added since is lost. House stamps, race times and arcade cards stay as they are now.</p>
   <p>A backup of right now downloads first, so you can go back. Best done when no students are online.</p>
   <label class="f">Type LOAD to confirm<input type="text" id="bk-txt" autocomplete="off" autocapitalize="characters"></label>
   <p id="bk-err" class="bad" role="alert">${esc(m.err||'')}</p>
   <div class="row" style="justify-content:flex-end"><button class="btn" data-a="close">Cancel</button><button class="btn danger" data-a="bkGo">Load backup</button></div>`;
}
const BK_A={
  async bkSave(d,el){if(BK.busy)return;el.disabled=true;el.textContent='Saving…';
    try{const b=await bkSave();if(b)toast('Backup saved: '+bkText(b)+'.')}catch(e){console.error(e);toast('The backup didn\'t work, so no file was made. Check your internet and try again.')}
    render()},
  async bkGo(d,el){const t=document.getElementById('bk-txt'),err=x=>{const e=document.getElementById('bk-err');if(e)e.textContent=x};
    if(!t||t.value.trim().toUpperCase()!=='LOAD')return err('Type LOAD in the box to confirm.');
    if(BK.busy||!BK.file)return;const b=BK.file;let safe=false;
    document.querySelectorAll('#modal button').forEach(x=>x.disabled=true);el.textContent='Loading…';
    try{await bkSave('-before-loading');safe=true;BK.busy='load';clearTimeout(store.timer);await bkLoad(b);location.reload()}
    catch(e){console.error(e);BK.busy='';ui.modal={type:'bkload',err:safe?'Loading stopped partway: '+(e&&e.message||e)+'. Press Load backup again to finish it. Don\'t close this page before it works.':'Couldn\'t save a backup of right now, so nothing was changed.'};renderModal()}},
};
const BK_C={
  bkAuto(el){bkLs(bkAutoKey(),el.checked?'1':'0');if(el.checked)bkDaily()},
  async bkFile(el){const f=el.files&&el.files[0];el.value='';if(!f)return;
    try{BK.file=await bkCheck(await f.text());ui.modal={type:'bkload'};renderModal()}catch(e){toast(e.message)}},
};
