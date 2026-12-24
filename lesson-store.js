/* ============================================================
   LESSON STORE: where lessons come from and where a student's work goes.
   LiveLessons keeps them in the class database, behind the class sign-in:
     lessons/{id}               its title, the classes it is for, and when it opens (open: a time, 0 while it is hidden)
     lessons/{id}/parts/body    the lesson, without quiz answers. Students can read the parts only once it is open
     lessons/{id}/parts/a-{page}  the voice and its timing for one page
     lessonkeys/{id}            the quiz with its answers (teacher only)
     lessonwork/{id}~{student}  one student's notes, answers and marks
   PreviewLessons reads lesson packs that sit beside the page and keeps the work in this browser.
   Lessons are never part of the public website: the curriculum is licensed and the voice is the teacher's own.
   ============================================================ */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

class LiveLessons{
  constructor(who){this.db=LIVE.db;this.role=who.role;this.sess=who.sess;this.uid=LIVE.auth.currentUser.uid}
  async list(){
    const c=this.db.collection('lessons'),q=this.role==='teacher'?c.where('owner','==',this.uid):c.where('classes','array-contains',this.sess.cid);
    const list=(await q.get()).docs.map(d=>({id:d.id,...d.data()}));
    return(this.role==='teacher'?list:list.filter(n=>n.open&&n.open<=Date.now())).sort((a,b)=>this.role==='teacher'?LessonRules.inOrder(a,b):b.open-a.open);
  }
  // What the student has done so far in every lesson, by lesson
  async all(){if(this.role==='teacher')return{};
    return Object.fromEntries((await this.db.collection('lessonwork').where('sid','==',this.sess.sid).get()).docs.map(d=>[d.data().lid,{...JSON.parse(d.data().json||'{}'),sent:d.data().sent||0}]))}
  async open(id){const d=await this.db.doc(`lessons/${id}/parts/body`).get();if(!d.exists)throw new Error('gone');this.owner=d.data().owner;
    return{lesson:JSON.parse(d.data().json),voiced:d.data().voiced||[]}}
  async audio(id,page){const d=await this.db.doc(`lessons/${id}/parts/a-${page}`).get();if(!d.exists)return null;
    return{url:URL.createObjectURL(new Blob([d.data().mp3.toUint8Array()],{type:'audio/mpeg'})),timing:JSON.parse(d.data().timing)}}
  // The teacher can walk through a lesson; only a student's work is kept.
  ref(id){return this.db.doc(`lessonwork/${id}~${this.sess.sid}`)}
  async work(id){if(this.role==='teacher')return{};const d=await this.ref(id).get();if(!d.exists)return{};
    const w=d.data();return{...JSON.parse(w.json||'{}'),sent:w.sent||0,marks:w.marks?JSON.parse(w.marks):null}}
  async save(id,w){if(this.role==='teacher')return;
    await this.ref(id).set({owner:this.owner,classId:this.sess.cid,sid:this.sess.sid,lid:id,json:JSON.stringify({...w,sent:undefined,marks:undefined}),t:Date.now()},{merge:true})}
  async send(id,w){if(this.role==='teacher')return;const sent=Date.now();
    await this.ref(id).set({owner:this.owner,classId:this.sess.cid,sid:this.sess.sid,lid:id,json:JSON.stringify({...w,sent:undefined,marks:undefined}),quiz:JSON.stringify(w.quiz||{}),sent,t:sent},{merge:true});return{sent}}

  /* ---------- the teacher's side ---------- */
  // A new lesson starts hidden, for the classes of its grade. Adding it again replaces the words and the voice, not who sees it.
  async publish(pack,classes){
    const{doc,key,parts}=LessonRules.records(pack),id=pack.lesson.id,ref=this.db.doc('lessons/'+id),mine={owner:this.uid};
    // by list, because a record that isn't there yet can't be read on its own
    const old=(await this.db.collection('lessons').where('owner','==',this.uid).get()).docs.find(d=>d.id===id);
    await this.db.doc('lessonkeys/'+id).set({...mine,json:key});
    if(old)await ref.update(doc);else await ref.set({...mine,...doc,classes,open:0,t:Date.now()});
    for(const n in parts){const{mp3,...p}=parts[n];await ref.collection('parts').doc(n).set({...mine,...p,...(mp3?{mp3:firebase.firestore.Blob.fromUint8Array(b64(mp3))}:{})})}
    for(const d of(await ref.collection('parts').where('owner','==',this.uid).get()).docs)if(!parts[d.id])await d.ref.delete();
  }
  change(id,what){return this.db.doc('lessons/'+id).update(what)}
  async remove(id){const ref=this.db.doc('lessons/'+id);for(const d of(await ref.collection('parts').where('owner','==',this.uid).get()).docs)await d.ref.delete();await this.db.doc('lessonkeys/'+id).delete();await ref.delete()}
  async classes(){return(await this.db.collection('classes').where('owner','==',this.uid).get()).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ord||0)-(b.ord||0))}
  mine(c){return this.db.collection(c).where('owner','==',this.uid)}
  async results(id){
    const[key,kids,work]=await Promise.all([this.db.doc('lessonkeys/'+id).get(),this.mine('students').get(),this.mine('lessonwork').where('lid','==',id).get()]);
    const by={};work.docs.forEach(d=>{by[d.data().sid]=this.read(d)});
    return{key:key.exists?JSON.parse(key.data().json):[],students:this.kids(kids),work:by};
  }
  read(d){const w=d.data();return{...w,...JSON.parse(w.json||'{}'),sent:w.sent||0,quiz:w.quiz?JSON.parse(w.quiz):null,marks:w.marks?JSON.parse(w.marks):null}}
  kids(k){return k.docs.map(d=>({id:d.id,name:d.data().name,classId:d.data().classId,ord:d.data().ord||0})).sort((a,b)=>a.name.localeCompare(b.name))}
  // every quiz that was sent, for the scores page
  async scores(){const[keys,kids,work]=await Promise.all([this.mine('lessonkeys').get(),this.mine('students').get(),this.mine('lessonwork').get()]);
    return{keys:Object.fromEntries(keys.docs.map(d=>[d.id,JSON.parse(d.data().json)])),students:this.kids(kids),work:work.docs.map(d=>this.read(d)).filter(w=>w.sent)}}
  saveMarks(id,sid,marks){return this.db.doc(`lessonwork/${id}~${sid}`).update({marks:JSON.stringify(marks)})}
  // gives the student the quiz back to do again
  reopen(id,sid){const no=firebase.firestore.FieldValue.delete();return this.db.doc(`lessonwork/${id}~${sid}`).update({sent:no,quiz:no,marks:no})}
}

class PreviewLessons{
  constructor(packs){this.packs=packs;this.role='preview';this.got={}}
  async pack(id){const p=this.packs.find(p=>p.id===id);if(!p)throw new Error('gone');return this.got[id]??=p.lesson&&p.lesson.steps?p:await(await fetch(p.url)).json()}
  async list(){return this.packs.map(({lesson:n,audio,url,...p})=>({...p,lesson:n&&n.steps?n.lesson:n}))}
  async all(){return Object.fromEntries(await Promise.all(this.packs.map(async p=>[p.id,await this.work(p.id)])))}
  async open(id){const p=await this.pack(id);return{lesson:p.lesson,voiced:Object.keys(p.audio||{})}}
  async audio(id,page){const a=((await this.pack(id)).audio||{})[page];return a?{url:URL.createObjectURL(new Blob([b64(a.mp3)],{type:'audio/mpeg'})),timing:a.timing}:null}
  async work(id){try{return JSON.parse(localStorage.getItem('oa-lesson:'+id))||{}}catch(e){return{}}}
  async save(id,w){try{localStorage.setItem('oa-lesson:'+id,JSON.stringify(w))}catch(e){}}
  // no teacher's page here, so the quiz is marked on the spot
  async send(id,w){const got=LessonRules.markQuiz((await this.pack(id)).lesson.quiz,w.quiz),r={sent:Date.now(),marks:this.back(await this.pack(id),got)};await this.save(id,{...w,...r});return r}
  back(p,got){return LessonBack(p.lesson.quiz,got)}
}
// What a student gets back: each mark, what went wrong, and the explanation.
const LessonBack=(key,got)=>({right:got.right,of:got.of,waiting:got.waiting,q:Object.fromEntries(key.map(q=>[q.id,{ok:got.marks[q.id].ok,why:got.marks[q.id].why||'',explain:q.explain||''}]))});
