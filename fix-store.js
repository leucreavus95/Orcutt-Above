/* ============================================================
   FIX STORE: where graded papers are kept, behind the class sign-in.
     papers/{set}~{student}          the marks, the questions and the explanations of one paper. Never an answer
     papers/{set}~{student}/pages/1  the picture of a page
     paperkeys/{set}~{student}       the answers. Only the teacher can read them
     paperwork/{set}~{student}       what the student heard, tried and fixed
     fixclips/{id}                   one recorded explanation, shared by the papers that need it
   A fix is checked by the database: a right answer is saved, a wrong one is refused (see paperwork in firestore.rules).
   So the answer never reaches a student's device.
   PreviewFix does the same with made-up papers beside the page.
   Graded papers are student records: they are never part of the public website.
   ============================================================ */
const fixBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const fixUrl=(bytes,type)=>URL.createObjectURL(new Blob([bytes],{type}));
// Without a connection the database never answers
const fixSoon=(p,ms=12000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('slow'),{code:'unavailable'})),ms))]);

class LiveFix{
  constructor(who){this.db=LIVE.db;this.role=who.role;this.sess=who.sess;this.uid=LIVE.auth.currentUser.uid}
  mine(c){return this.db.collection(c).where('owner','==',this.uid)}
  /* ---------- the student ---------- */
  async list(){
    const get=c=>fixSoon(this.db.collection(c).where('sid','==',this.sess.sid).get()),[p,w]=await Promise.all([get('papers'),get('paperwork')]),work=Object.fromEntries(w.docs.map(d=>[d.id,this.read(d)]));
    return p.docs.map(d=>({id:d.id,...d.data(),work:work[d.id]||{}})).sort((a,b)=>b.t-a.t);
  }
  read(d){const w=d.data()||{};return{...JSON.parse(w.json||'{}'),ok:w.ok||{},t:w.t||0}}
  async open(id){
    const[p,w]=await Promise.all([fixSoon(this.db.doc('papers/'+id).get()),fixSoon(this.db.doc('paperwork/'+id).get())]);if(!p.exists)throw new Error('gone');
    const d=p.data();this.paper={id,owner:d.owner,classId:d.classId,sid:d.sid};return{id,...d,...JSON.parse(d.json),work:w.exists?this.read(w):{}};
  }
  async picture(id,n){return fixUrl((await fixSoon(this.db.doc(`papers/${id}/pages/${n}`).get())).data().jpg.toUint8Array(),'image/jpeg')}
  async clip(id){const d=await fixSoon(this.db.doc('fixclips/'+id).get());return d.exists?{url:fixUrl(d.data().mp3.toUint8Array(),'audio/mpeg'),timing:JSON.parse(d.data().timing)}:null}
  put(id,work,more){const{owner,classId,sid}=this.paper,{ok,t,...rest}=work;return fixSoon(this.db.doc('paperwork/'+id).set({owner,classId,sid,json:JSON.stringify(rest),t:Date.now(),...more},{merge:true}))}
  async save(id,work){if(this.role!=='teacher')await this.put(id,work)}
  // true when it is right. The try is saved either way, so "refused" can't be mistaken for a sign-in that ran out.
  async fix(id,qid,value,work){
    try{await this.put(id,work,{ok:{[qid]:value},last:qid});return true}
    catch(e){if(e.code!=='permission-denied')throw e;await this.put(id,work);return false}
  }
  /* ---------- the teacher ---------- */
  async classes(){return(await fixSoon(this.mine('classes').get())).docs.map(d=>({id:d.id,...d.data()})).filter(c=>!c.hr).sort((a,b)=>(a.ord||0)-(b.ord||0))}
  async students(){return(await fixSoon(this.mine('students').get())).docs.map(d=>({id:d.id,name:d.data().name,classId:d.data().classId})).sort((a,b)=>a.name.localeCompare(b.name))}
  async all(){
    const[p,w]=await Promise.all([fixSoon(this.mine('papers').get()),fixSoon(this.mine('paperwork').get())]),work=Object.fromEntries(w.docs.map(d=>[d.id,this.read(d)]));
    return p.docs.map(d=>({id:d.id,...d.data(),...JSON.parse(d.data().json),work:work[d.id]||{}}));
  }
  // to: {paper number: student}. Giving a paper back again replaces it and keeps what the student has fixed.
  async give(pack,to,tell){
    const mine={owner:this.uid},B=s=>firebase.firestore.Blob.fromUint8Array(fixBytes(s)),t=Date.now();let n=0;
    for(const s in pack.clips){const c=pack.clips[s];await this.db.doc('fixclips/'+c.id).set({...mine,mp3:B(c.mp3),timing:JSON.stringify(c.timing)})}
    for(const p of pack.papers){const kid=to[p.paper];if(!kid)continue;const id=pack.id+'~'+kid.id,{doc,key}=FixRules.records(pack,p),who={...mine,sid:kid.id,classId:kid.classId};
      await this.db.doc('paperkeys/'+id).set({...mine,a:key});
      for(const k in p.pages)await this.db.doc(`papers/${id}/pages/${k}`).set({...who,jpg:B(p.pages[k])});
      await this.db.doc('papers/'+id).set({...who,...doc,t});tell&&tell(++n)}   // last, so a student never opens half a paper
  }
  async take(set){
    const work=new Set((await this.mine('paperwork').get()).docs.map(d=>d.id));   // a record that isn't there can't be deleted
    for(const p of(await this.mine('papers').where('set','==',set).get()).docs){for(const k of p.data().pages)await this.db.doc(`papers/${p.id}/pages/${k}`).delete();
      if(work.has(p.id))await this.db.doc('paperwork/'+p.id).delete();await this.db.doc('paperkeys/'+p.id).delete();await this.db.doc('papers/'+p.id).delete()}
  }
}

class PreviewFix{
  constructor(packs){this.role='student';this.made=[];this.packs=packs;this.sid=null;packs.forEach(k=>this.add(k,p=>({id:p.paper,name:p.name,classId:'c'+k.grade})))}
  add(pack,kid){for(const p of pack.papers){const s=kid(p);if(s)this.made.push({pack,p,kid:s,id:pack.id+'~'+s.id,...FixRules.records(pack,p)})}}
  at(id){const m=this.made.find(m=>m.id===id);if(!m)throw new Error('gone');return m}
  work(id){try{const w=localStorage.getItem('oa-fix:'+id);if(w)return JSON.parse(w)}catch(e){}return(this.mem||{})[id]||(window.FIX_SEED||{})[id]||{}}
  put(id,w){(this.mem??={})[id]=w;try{localStorage.setItem('oa-fix:'+id,JSON.stringify(w))}catch(e){}}
  full(m){return{id:m.id,sid:m.kid.id,classId:m.kid.classId,...m.doc,...JSON.parse(m.doc.json),work:this.work(m.id)}}
  async list(){return this.made.filter(m=>m.kid.id===this.sid).map(m=>this.full(m))}
  async open(id){return this.full(this.at(id))}
  async picture(id,n){const s=this.at(id).p.pages[n];return/^[\w-]+\.jpg$/.test(s)?s:fixUrl(fixBytes(s),'image/jpeg')}
  async clip(id){for(const k of this.packs)for(const s in k.clips)if(k.clips[s].id===id){const c=k.clips[s];return{url:c.file||fixUrl(fixBytes(c.mp3),'audio/mpeg'),timing:c.timing}}return null}
  async save(id,w){if(this.role!=='teacher')this.put(id,{...w,t:Date.now()})}
  async fix(id,qid,v,w){const good=this.at(id).key[qid].includes(v);this.put(id,{...w,ok:{...w.ok,...(good?{[qid]:v}:{})},t:Date.now()});return good}
  async classes(){return[...new Set(this.packs.map(k=>k.grade))].sort().map(g=>({id:'c'+g,name:`${g}th grade math`}))}
  async students(){return[...new Map(this.made.map(m=>[m.kid.id,m.kid])).values()]}
  async all(){return this.made.map(m=>this.full(m))}
}
