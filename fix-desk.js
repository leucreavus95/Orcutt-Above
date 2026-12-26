/* ============================================================
   FIX DESK: the teacher's side of graded papers. Give a set back, then see
   who fixed what, who is stuck, and what to teach again.
   ============================================================ */
const FixDesk=(()=>{
  let kids=[],classes=[];const nameOf=sid=>(kids.find(k=>k.id===sid)||{}).name||'A student';
  const grade=(name,g)=>LessonRules.ofGrade(name,g);
  async function load(){[classes,kids]=await Promise.all([store.classes(),store.students()])}
  async function route(id){
    const turn=route.n=(route.n||0)+1,ok=()=>turn===route.n;app.innerHTML='<p class="wait">Getting their work…</p>';
    try{await load();if(!ok())return;if(id&&!id.startsWith('set-'))return paper(id);const all=await store.all();if(ok())id?one(id.slice(4),all):home(all)}
    catch(e){if(!ok())return;console.warn(e);e.code==='permission-denied'
      ?wide('<div class="sheet"><h2>Graded papers aren\'t switched on yet</h2><p>The database needs the new rules first: copy <b>firestore.rules</b> into the Firebase console, under Firestore Database and Rules, and press Publish. Then open this page again.</p></div>')
      :trouble('Their work didn\'t load','Check your internet and try again.')}
  }
  const sum=list=>{const g=list.map(p=>({p,...FixRules.progress(p.items,p.work)}));return{g,done:g.filter(x=>x.state==='done'||x.state==='perfect').length,stuck:g.filter(x=>x.state==='stuck'),fresh:g.filter(x=>x.state==='new')}};

  /* ---------- every set ---------- */
  function home(all){
    document.title='Fix it · Orcutt Above';const sets=[...new Set(all.map(p=>p.set))].map(s=>all.filter(p=>p.set===s)).sort((a,b)=>b[0].t-a[0].t||a[0].grade-b[0].grade);
    wide(`<header><h1>Graded papers</h1>${store.made?'':'<a class="btn" href="lesson.html">Lessons</a><a class="btn" href="./">Orcutt Above</a>'}</header>
      ${sets.map(l=>{const p=l[0],s=sum(l);return`<a class="sheet item g${esc(p.grade)}" href="#set-${encodeURIComponent(p.set)}"><span class="n"><small>Fixed</small>${s.done}<small class="of">of ${l.length}</small></span><span><h2>${esc(p.title)}</h2><span class="soft">${esc([place(p),dayName(p.day)].filter(Boolean).join(' · '))}</span></span>${s.stuck.length?`<span class="chip mid">${s.stuck.length} stuck</span>`:s.fresh.length?`<span class="chip">${s.fresh.length} not started</span>`:'<span class="chip good">On track</span>'}</a>`}).join('')}
      ${store.made?'':'<label class="drop"><input type="file" id="add" accept=".json"><b>Give back graded papers</b><br>Drop the Fix it file here, or press to choose it.</label>'}`);
    const drop=$('.drop');if(!drop)return;const take=f=>f&&f.text().then(t=>match(JSON.parse(t).fix)).catch(e=>{console.warn(e);tell('That isn\'t a Fix it file.')});
    $('#add').onchange=e=>take(e.target.files[0]);drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');take(e.dataTransfer.files[0])};
  }
  // Before anything goes out: whose paper is whose. An unsure name is left for the teacher to pick.
  function match(packs){
    if(!packs||!packs.length)throw new Error('no papers');
    const rows=packs.flatMap(k=>{const mine=classes.filter(c=>grade(c.name,k.grade)).map(c=>c.id),list=kids.filter(s=>mine.includes(s.classId)),from=list.length?list:kids;return k.papers.map(p=>({k,p,from,...FixRules.whose(p.name,from)}))});
    // two papers can't belong to one student
    rows.forEach(r=>{if(r.sid&&rows.some(o=>o!==r&&o.k===r.k&&o.sid===r.sid))r.sure=false});
    rows.sort((a,b)=>a.sure-b.sure);const no=rows.filter(r=>!r.sure).length;
    wide(`<header><h1>Whose is whose?</h1><button class="btn" id="no">Cancel</button></header><div class="sheet"><h2>${no?`${no} ${no>1?'names need':'name needs'} you`:'Every name matches'}</h2><p class="soft">Each student can open only their own paper.</p>
      <table class="res pick"><tbody>${rows.map((r,i)=>`<tr class="${r.sure?'':'ask1'}"><td><b>${esc(r.p.name)}</b><br><small class="soft">${esc(r.k.title)}</small></td><td><select data-i="${i}" aria-label="Student for ${esc(r.p.name)}"><option value="">${r.sure?'Don\'t give back':'Pick a student'}</option>${r.from.map(s=>`<option value="${esc(s.id)}"${r.sure&&s.id===r.sid?' selected':''}>${esc(s.name)}</option>`).join('')}</select>${r.sid&&!r.sure?`<button class="btn small" data-yes="${i}">It's ${esc(nameOf(r.sid))}</button>`:''}</td></tr>`).join('')}</tbody></table>
      <button class="btn go" id="yes" style="margin-top:16px">Give them back</button></div>`);
    $('#no').onclick=()=>route('');
    app.querySelectorAll('[data-yes]').forEach(b=>b.onclick=()=>{$(`select[data-i="${b.dataset.yes}"]`).value=rows[b.dataset.yes].sid;b.closest('tr').classList.remove('ask1');b.remove()});
    $('#yes').onclick=async e=>{
      const to=new Map(packs.map(k=>[k,{}]));let twice='';
      app.querySelectorAll('[data-i]').forEach(s=>{const r=rows[s.dataset.i],kid=kids.find(k=>k.id===s.value);if(!kid)return;const t=to.get(r.k);if(Object.values(t).includes(kid))twice=kid.name;t[r.p.paper]=kid});
      if(twice)return tell(`Two papers are set to ${twice}.`);const n=[...to.values()].reduce((a,t)=>a+Object.keys(t).length,0);if(!n)return tell('Pick at least one student.');
      const b=e.currentTarget;b.disabled=true;let did=0;b.textContent='Giving them back…';
      try{for(const[k,t]of to)if(Object.keys(t).length)await store.give(k,t,()=>b.textContent=`${++did} of ${n}…`)}catch(x){console.warn(x);b.disabled=false;b.textContent='Try again';return tell('It stopped part way. Check your internet and press Try again.')}
      const left=rows.length-n;await route('');tell(`${n} ${n>1?'papers are':'paper is'} back with students.${left?` ${left} ${left>1?'were':'was'} left out.`:''}`)};
  }

  /* ---------- one set ---------- */
  function one(set,all){
    const list=all.filter(p=>p.set===set);if(!list.length)return trouble('Those papers are gone','They may have been taken back.');
    const p=list[0],s=sum(list);document.title=p.title+' · Fix it';
    // what most students got wrong, by explanation
    const by={};s.g.forEach(x=>x.mistakes.forEach(m=>{const b=by[m.step]??={title:x.p.steps[m.step].title,n:0,fixed:0};b.n++;if(m.done)b.fixed++}));
    const top=Object.values(by).sort((a,b)=>b.n-a.n).slice(0,3),rank={stuck:0,new:1,going:2,done:3,perfect:4};
    const word=x=>x.state==='stuck'?`<span class="chip mid">Stuck on “${esc(x.p.steps[x.stuck[0].step].title)}”</span>`:x.state==='new'?'<span class="chip">Not started</span>':x.state==='going'?'<span class="chip">Working on it</span>':`<span class="chip good">${x.state==='done'?'All fixed':'Perfect paper'}</span>`;
    const link=new URL('fix.html',location.href).href;
    wide(`<header><h1>${esc(p.title)}</h1><a class="btn" href="#">All papers</a></header>
      <div class="twoup"><div class="sheet"><h2>${s.stuck.length?`${s.stuck.map(x=>esc(nameOf(x.p.sid).split(' ')[0])).slice(0,4).join(', ')}${s.stuck.length>4?` and ${s.stuck.length-4} more`:''} ${s.stuck.length>1?'are':'is'} stuck`:s.fresh.length===list.length?'Nobody has started yet':'Nobody is stuck'}</h2><p class="soft">${s.done} of ${list.length} finished${s.fresh.length?`, ${s.fresh.length} not started`:''}.</p>${s.stuck.length?`<a class="btn small" style="margin-top:12px" href="#${encodeURIComponent(s.stuck[0].p.id)}">See what ${esc(nameOf(s.stuck[0].p.sid).split(' ')[0])} tried</a>`:''}</div>
      ${top.length?`<div class="sheet"><h2>Teach again first</h2>${top.map(b=>`<p class="tb1"><span>${esc(b.title)}</span><b>${b.n} missed, ${b.fixed} fixed</b></p>`).join('')}</div>`:''}</div>
      ${classes.filter(c=>list.some(x=>x.classId===c.id)).map(c=>`<section class="sheet"><h2 style="margin-bottom:8px">${esc(c.name)}</h2><div class="kids">${s.g.filter(x=>x.p.classId===c.id).sort((a,b)=>rank[a.state]-rank[b.state]||nameOf(a.p.sid).localeCompare(nameOf(b.p.sid))).map(x=>`<a href="#${encodeURIComponent(x.p.id)}"><b>${esc(nameOf(x.p.sid))}</b><span class="soft sc">${show(x.p.points)} of ${show(x.p.possible)}</span><span class="stones sm">${x.mistakes.map(m=>`<i class="${m.done?'done':m.stuck?'stuck':m.heard?'on':''}" title="${esc(x.p.steps[m.step].title)}">${m.done?IC.tick:m.n}</i>`).join('')}</span>${word(x)}</a>`).join('')}</div></section>`).join('')}
      ${store.made?'':`<div class="row"><a class="btn small" target="_blank" rel="noopener" href="https://classroom.google.com/share?url=${encodeURIComponent(link)}">Share to Google Classroom</a><button class="btn small" id="cp">Copy link for students</button><button class="btn small" id="del">Take these back</button></div>`}`);
    if(store.made)return;
    $('#cp').onclick=()=>navigator.clipboard.writeText(link).then(()=>tell('Link copied. Each student sees only their own papers.'),()=>tell(link));
    $('#del').onclick=async e=>{const b=e.currentTarget;if(!b.sure){b.sure=1;b.textContent='Erase these papers and all fixes?';return}b.disabled=true;try{await store.take(set);location.hash=''}catch(x){console.warn(x);b.disabled=false;tell('That didn\'t work. Try again.')}};
  }
  return{route,nameOf};
})();

/* ---------- the made-up papers, to try it ---------- */
async function FixPreview(packs){
  store=new PreviewFix(packs);const kids=await store.students(),bar=document.createElement('div');bar.className='pvbar';
  const start=kids.find(k=>k.name===window.FIX_START)||kids[0];store.sid=start.id;
  bar.innerHTML=`<span>Made-up students</span><select id="pvk" aria-label="Student">${kids.map(k=>`<option value="${esc(k.id)}"${k===start?' selected':''}>${esc(k.name)}</option>`).join('')}</select><div class="pvt" role="group"><button data-r="student" aria-pressed="true">Student sees</button><button data-r="teacher" aria-pressed="false">You see</button></div>`;
  document.body.prepend(bar);document.body.classList.add('pv');
  const go=()=>{location.hash?location.hash='':route()},role=r=>{store.role=r;bar.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r));$('#pvk').hidden=r==='teacher'};
  bar.onclick=e=>{const b=e.target.closest('[data-r]');if(b){role(b.dataset.r);go()}};$('#pvk').onchange=e=>{store.sid=e.target.value;go()};
  addEventListener('hashchange',route);if(window.FIX_OPEN&&!location.hash)location.hash=window.FIX_OPEN;else route();
}
