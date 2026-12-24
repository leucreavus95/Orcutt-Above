/* ============================================================
   FIX RULES: everything about fixing a graded paper that needs no page.
   What a student may have, how an answer is written down so the database can
   check it, what is left to fix, and whose paper is whose. fix.js uses it in
   the browser, the tests in Node.
   ============================================================ */
const FixRules=(()=>{
  const R=typeof LessonRules!=='undefined'?LessonRules:require('./lesson-rules.js');
  // One way to write each answer: 0.250, 1/4 and .25 are all "0.25". null when it can't be read as an answer.
  const num=v=>{const n=R.toNum(v);return n==null?null:String(+n.toFixed(6)+0)};
  function canon(q,v){
    if(R.isBlank(q,v))return null;
    if(q.type==='number')return num(v);
    if(q.type==='pair'){const p=v.map(num);return p.includes(null)?null:p.join(',')}
    return q.type==='choice'?String(+v):null;
  }
  const SECRET=['answer','check','wrong','explain','tol','say'];
  const open=q=>Object.fromEntries(Object.entries(q).filter(([k])=>!SECRET.includes(k)));

  // Answers with the same explanation are one mistake. In the order they come on the paper.
  function mistakes(items){
    const out=[];for(const i of items){if(i.ok)continue;let m=out.find(m=>m.step===i.step);if(!m)out.push(m={step:i.step,n:out.length+1,items:[]});m.items.push(i)}
    return out;
  }
  // The questions of one mistake: up to two of its answers to fix, then one more like it. Fixing the same slip six times is only tiring.
  const MOST=2,asks=m=>[...m.items.slice(0,MOST).map(i=>i.id),'more-'+m.step];
  // The database records of one paper: what the student may read, and the answers, which only the teacher and the rules can.
  function records(pack,p){
    const ms=mistakes(p.items),qs={},key={};
    for(const m of ms)for(const id of asks(m)){const q=pack.questions[id]||pack.more[m.step];qs[id]=open(q);key[id]=[canon(q,q.answer)]}
    const steps=Object.fromEntries(ms.map(m=>[m.step,pack.steps[m.step]])),clips=Object.fromEntries(ms.filter(m=>pack.clips[m.step]).map(m=>[m.step,pack.clips[m.step].id]));
    return{doc:{set:pack.id,title:pack.title,grade:pack.grade,unit:pack.unit,lesson:pack.lesson,day:pack.day||'',points:p.points,possible:p.possible,left:ms.length,pages:Object.keys(p.pages).sort(),
      json:JSON.stringify({items:p.items,qs,steps,clips})},key};
  }
  // Where a student is. work: {ok:{question:answer}, heard:{step:times}, tries:{question:[...]}}
  function progress(items,work){
    const ok=(work||{}).ok||{},tries=(work||{}).tries||{},heard=(work||{}).heard||{};
    const ms=mistakes(items).map(m=>{const ids=asks(m),left=ids.filter(id=>!(id in ok)),stuck=left.filter(id=>(tries[id]||[]).length>=3);
      return{...m,left,done:!left.length,heard:heard[m.step]||0,stuck:stuck.length>0,tries:ids.reduce((n,id)=>n+(tries[id]||[]).length,0)}});
    const done=ms.filter(m=>m.done).length;
    return{mistakes:ms,done,of:ms.length,stuck:ms.filter(m=>m.stuck),state:!ms.length?'perfect':done===ms.length?'done':ms.some(m=>m.stuck)?'stuck':done||ms.some(m=>m.heard||m.tries)?'going':'new'};
  }

  /* ---------- whose paper ---------- */
  const words=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z\s-]/g,'').split(/[\s-]+/).filter(Boolean);
  const same=(a,b)=>words(a).join(' ')===words(b).join(' ');
  // {sid, sure}. Sure only when one student has exactly that name. A close one is a guess for the teacher to confirm.
  function whose(name,students){
    const all=students.filter(s=>same(s.name,name));if(all.length===1)return{sid:all[0].id,sure:true};
    if(all.length)return{sid:'',sure:false};
    const w=words(name),close=students.filter(s=>{const k=words(s.name);return k.length&&w.length&&k[0]===w[0]&&(k.length<2||w.length<2||k[k.length-1][0]===w[w.length-1][0])});
    return{sid:close.length===1?close[0].id:'',sure:false};
  }
  return{canon,mistakes,asks,records,progress,whose};
})();
if(typeof module!=='undefined')module.exports=FixRules;
