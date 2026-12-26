/* ============================================================
   LESSON DESK: the teacher's side of lessons. Add a lesson pack, choose its
   classes, share it to Google Classroom, and see who did what. Quizzes are
   scored as soon as the results open.
   ============================================================ */
const LessonDesk=(()=>{
  const R=LessonRules,link=id=>new URL('lesson.html#'+id,location.href).href;
  let classes=[],fold={};   // fold: which units the teacher opened or closed
  const when=n=>!n.open?'hide':n.open>Date.now()?'day':'now',dayOf=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  const says=(d,o={weekday:'short',month:'short',day:'numeric'})=>new Date(d).toLocaleDateString('en-US',o),state=n=>({hide:'Hidden',now:'Open',day:`Opens ${says(n.open)}`})[when(n)];
  async function home(){
    leave();document.title='Lessons · Orcutt Above';let list;
    try{[list,classes]=await Promise.all([store.list(),store.classes()])}
    catch(e){console.warn(e);app.innerHTML=`<div class="wide"><div class="sheet"><h2>Lessons aren't switched on yet</h2><p>The database needs the new rules first: copy <b>firestore.rules</b> into the Firebase console, under Firestore Database and Rules, and press Publish. Then open this page again.</p></div></div>`;return}
    // the box for new lessons is on top only while there are none
    const adder='<label class="drop"><input type="file" id="add" accept=".json" multiple><b>Add a lesson</b><br>Drop lesson packs here, or press to choose them.</label>';
    const units=[...list.reduce((m,n)=>m.set(unitOf(n),[...(m.get(unitOf(n))||[]),n]),new Map)],
      // the newest open lesson of each grade
      now=[...new Set(list.map(n=>n.grade))].map(g=>list.filter(n=>n.grade===g&&when(n)==='now').sort((a,b)=>b.open-a.open||R.inOrder(a,b))[0]).filter(Boolean),
      sums=l=>{const open=l.filter(n=>when(n)==='now').length,next=l.filter(n=>when(n)==='day').sort((a,b)=>a.open-b.open)[0];return open===l.length?'All open':[open&&`${open} of ${l.length} open`,next&&`next opens ${says(next.open)}`].filter(Boolean).join(' · ')||`${l.length} hidden`};
    app.innerHTML=`<div class="wide"><header><h1>Lessons</h1>${list.length?'<a class="btn" href="#scores">Scores</a>':''}<a class="btn" href="./">Orcutt Above</a></header>
      ${list.length?'':adder}
      ${now.length?`<h2 class="unit">In class now</h2>${now.map(n=>`<div class="sheet les1"><div class="row"><div class="t"><h3>${esc(n.title)}</h3><p class="soft">${esc(unitOf(n))}${n.lesson?`, Lesson ${esc(n.lesson)}`:''} · ${dayOf(n.open)===dayOf(Date.now())?'Opened today':`Opened ${says(n.open)}`}</p></div><a class="btn small" href="#${esc(n.id)}">Open</a><a class="btn small go" href="#results-${esc(n.id)}">Results</a></div></div>`).join('')}`:''}
      ${units.map(([name,l])=>`<details class="shelf" data-unit="${esc(name)}"${fold[name]??now.some(n=>unitOf(n)===name)?' open':''}><summary class="unit">${esc(name)}<span>${esc(sums(l))}</span></summary><button class="btn small" data-plan="${list.indexOf(l[0])}">Set opening days</button>${l.map(n=>`
      <section class="sheet les1" data-les="${esc(n.id)}"><div class="row"><div class="t"><h3>${n.lesson?`<span class="soft">${esc(n.lesson)}.</span> `:''}${esc(n.title)}</h3><p class="soft"><span class="st ${when(n)}">${esc(state(n))}</span>${/^kokoro/.test(n.voice)?' · stand-in voice':n.voice||n.kind==='test'?'':' · no voice yet'}</p></div>
        <a class="btn small" href="#${esc(n.id)}">Open</a><a class="btn small" href="#results-${esc(n.id)}">Results</a><button class="btn small" data-more aria-expanded="false">Change</button></div>
        <div class="more" hidden><b>When it opens</b><div class="chips when" role="radiogroup" aria-label="When students can open it">${[['hide','Hidden'],['now','Open now'],['day','On a day']].map(([k,t])=>`<label><input type="radio" name="w-${esc(n.id)}" value="${k}"${k===when(n)?' checked':''}>${t}</label>`).join('')}<input type="date" aria-label="Opens on" value="${when(n)==='day'?dayOf(n.open):''}"${when(n)==='day'?'':' hidden'}></div>
        <b>Who gets it</b><div class="chips who2">${classes.filter(c=>!c.hr||(n.classes||[]).includes(c.id)).map(c=>`<label><input type="checkbox" value="${esc(c.id)}"${(n.classes||[]).includes(c.id)?' checked':''}>${esc(c.name)}</label>`).join('')}</div>
        <div class="row"><a class="btn small" target="_blank" rel="noopener" href="https://classroom.google.com/share?url=${encodeURIComponent(link(n.id))}">Share to Google Classroom</a><button class="btn small" data-copy="${esc(n.id)}">Copy link</button><button class="btn small" data-del="${esc(n.id)}">Delete</button></div></div></section>`).join('')}</details>`).join('')||'<div class="sheet"><h2>No lessons yet</h2><p class="soft">Add your first one above.</p></div>'}${list.length?adder:''}</div>`;
    const drop=$('.drop');$('#add').onchange=e=>add([...e.target.files]);
    drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add([...e.dataTransfer.files])};
    app.querySelectorAll('[data-unit]').forEach(d=>d.ontoggle=()=>{fold[d.dataset.unit]=d.open});
    app.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>plan(list.filter(n=>unitOf(n)===unitOf(list[b.dataset.plan]))));
    app.querySelectorAll('[data-les]').forEach(s=>{const id=s.dataset.les,n=list.find(n=>n.id===id),more=s.querySelector('[data-more]');
      more.onclick=()=>{const m=s.querySelector('.more');m.hidden=!m.hidden;more.setAttribute('aria-expanded',!m.hidden);more.textContent=m.hidden?'Change':'Close'};
      s.querySelector('.who2').onchange=async e=>{const t=e.target;try{await store.change(id,{classes:[...s.querySelectorAll('.who2 :checked')].map(x=>x.value)});tell(t.checked?'That class gets this lesson.':'That class doesn\'t get this lesson.')}catch(x){t.checked=!t.checked;tell('That didn\'t save. Try again.')}};
      s.querySelector('.when').onchange=async()=>{const k=s.querySelector('.when :checked').value,d=s.querySelector('[type=date]');d.hidden=k!=='day';if(k==='day'&&!d.value){d.focus();tell('Pick the day it opens.');return}
        const open=k==='hide'?0:k==='now'?Date.now():new Date(d.value+'T00:00').getTime();
        try{await store.change(id,{open});n.open=open;const st=s.querySelector('.st');st.textContent=state(n);st.className='st '+when(n);tell(k==='hide'?'Students can\'t open it.':open>Date.now()?`It opens ${new Date(open).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}.`:'Students can open it now.')}catch(x){tell('That didn\'t save. Try again.');home()}};
      s.querySelector('[data-copy]').onclick=()=>navigator.clipboard.writeText(link(id)).then(()=>tell('Link copied.'),()=>tell(link(id)));
      s.querySelector('[data-del]').onclick=async e=>{const b=e.currentTarget;if(!b.sure){b.sure=1;b.textContent='Delete for every class?';return}b.disabled=true;try{await store.remove(id);home()}catch(x){b.disabled=false;tell('It wasn\'t deleted. Try again.')}}});
  }
  // One unit at a time: pick the first day, and every lesson gets the next class day. Unticked lessons keep what they have.
  function plan(unit){
    const today=dayOf(Date.now()),first=R.classDays(today,1)[0]||today,on=new Map(unit.map(n=>[n.id,when(n)!=='now']));let start=first;
    app.innerHTML=`<div class="wide"><header><h1>${esc(unitOf(unit[0]))}</h1><button class="btn" id="bk">Back to lessons</button></header><div class="sheet plan"><h2>Set opening days</h2><p class="soft">One lesson each class day. Weekends and days off are skipped. Untick a lesson you teach together with another, or skip.</p>
      <label class="from">First day <input type="date" id="from" value="${start}"></label><div id="days"></div><div class="row"><button class="btn go" id="set">Set these days</button><button class="btn" id="off">Hide the whole unit</button></div></div></div>`;
    // a checkpoint opens the same day as the lesson it follows
    const own=(n,k)=>on.get(n.id)&&!(n.after&&unit.slice(0,k).some(m=>on.get(m.id)&&!m.after));
    const draw=()=>{const days=R.classDays(start,unit.filter(own).length);let i=0;
      $('#days').innerHTML=unit.map((n,k)=>{const d=own(n,k)?days[i++]:on.get(n.id)?days[i-1]:'';return`<label class="oneday"><input type="checkbox" value="${esc(n.id)}"${on.get(n.id)?' checked':''}><span>${n.lesson?`<span class="soft">${esc(n.lesson)}.</span> `:''}${esc(n.title)}</span><b data-d="${d||''}">${d?says(d+'T12:00'):on.get(n.id)?'After the last day':state(n)}</b></label>`}).join('');
      $('#set').disabled=!days.length};
    draw();
    $('#from').onchange=e=>{if(!e.target.value)return;start=e.target.value;draw()};$('#days').onchange=e=>{on.set(e.target.value,e.target.checked);draw()};$('#bk').onclick=home;
    const save=async(b,jobs,done)=>{b.disabled=true;try{for(const[id,open]of jobs)await store.change(id,{open});await home();tell(done)}catch(e){console.warn(e);b.disabled=false;tell('Some days didn\'t save. Press it again.')}};
    $('#set').onclick=e=>{const jobs=[...app.querySelectorAll('.oneday')].filter(l=>l.querySelector('[data-d]').dataset.d).map(l=>[l.querySelector('input').value,new Date(l.querySelector('[data-d]').dataset.d+'T00:00').getTime()]);save(e.currentTarget,jobs,`${jobs.length} opening days are set.`)};
    $('#off').onclick=e=>{const b=e.currentTarget;if(!b.sure){b.sure=1;b.textContent='Students lose these lessons. Press again.';return}save(b,unit.map(n=>[n.id,0]),'The whole unit is hidden.')};
    scrollTo(0,0);
  }
  // One file can hold one lesson or a whole set of them ({packs:[...]}).
  async function add(files){
    const packs=[];
    for(const f of files){
      let p;try{p=JSON.parse(await f.text())}catch(e){tell(`${f.name} isn't a lesson pack.`);return}
      for(const k of p.packs||[p.lesson&&p.lesson.format?p:{lesson:p}]){   // a lesson file without its voice works too
        const{bad}=k.lesson&&k.lesson.format?R.check(k.lesson):{bad:['it is not a lesson']};if(bad.length){tell(`${f.name} has a mistake in it: ${bad[0]}`);return}
        packs.push(k)}
    }
    for(const[i,p]of packs.entries()){
      $('.drop').innerHTML=`<b>Adding ${esc(p.lesson.title)}${packs.length>1?` (${i+1} of ${packs.length})`:''}…</b><br>Keep this page open.`;
      try{await store.publish(p,classes.filter(c=>!c.hr&&R.ofGrade(c.name,p.lesson.grade)).map(c=>c.id))}catch(e){console.warn(e);tell('It didn\'t save. Check your internet and add it again.');return home()}
    }
    await home();tell(packs.length>1?`${packs.length} lessons added. Choose when each one opens.`:'Added. Choose when it opens.');
  }

  /* ---------- results ---------- */
  // Scores a quiz that came in since last time, so the student sees it too.
  function score(id,sid,w,key){
    const now=LessonBack(key,R.markQuiz(key,w.quiz,w.marks&&w.marks.q));
    if(JSON.stringify(now)!==JSON.stringify(w.marks)){w.marks=now;store.saveMarks(id,sid,now).catch(e=>{console.warn(e);tell('Some scores didn\'t save.')})}
  }
  // One class at a time, every quiz beside each other, ready to paste into a gradebook. Opening it scores everything new.
  async function scores(){
    leave();document.title='Scores · Orcutt Above';app.innerHTML='<p class="wait">Adding up the scores…</p>';
    let list,r;try{[list,r,classes]=await Promise.all([store.list(),store.scores(),store.classes()])}catch(e){console.warn(e);app.innerHTML='<div class="wide"><div class="sheet"><h2>The scores didn\'t load</h2><p>Check your internet and try again.</p></div></div>';return}
    const by={};for(const w of r.work)if(r.keys[w.lid]){score(w.lid,w.sid,w,r.keys[w.lid]);(by[w.sid]??={})[w.lid]=w.marks}
    const short=n=>`${n.unit?'U'+n.unit+' ':''}${n.lesson?'L'+n.lesson:n.kind==='test'?/^check/i.test(n.title)?'Check'+(/-check-([a-z])$/.test(n.id)?' '+n.id.slice(-1).toUpperCase():''):'Test':esc(n.title)}`;
    const table=c=>{const cols=list.filter(n=>(n.classes||[]).includes(c.id)&&r.students.some(s=>s.classId===c.id&&(by[s.id]||{})[n.id])),kids=r.students.filter(s=>s.classId===c.id);return{cols,kids}};
    const mine=classes.filter(c=>table(c).cols.length);
    app.innerHTML=`<div class="wide"><header><h1>Scores</h1><a class="btn" href="#">All lessons</a></header>
      ${mine.map(c=>{const{cols,kids}=table(c);return`<section class="sheet"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2>${esc(c.name)}</h2><button class="btn small" data-tsv="${esc(c.id)}">Copy for a spreadsheet</button></div><div class="scroll"><table class="res"><thead><tr><th>Student</th>${cols.map(n=>`<th class="c"><a href="#results-${esc(n.id)}" title="${esc(n.title)}">${short(n)}</a></th>`).join('')}</tr></thead><tbody>${kids.map(s=>`<tr><td><b>${esc(s.name)}</b></td>${cols.map(n=>{const M=(by[s.id]||{})[n.id];return`<td class="c">${M?`<span class="${M.right>=(M.of-M.waiting)*.7?'ok':'no'}">${M.right}/${M.of}</span>${M.waiting?'<small class="soft">'+M.waiting+' to read</small>':''}`:'–'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></section>`}).join('')||'<div class="sheet"><h2>No quizzes sent yet</h2><p class="soft">Scores show up here as soon as students send them.</p></div>'}</div>`;
    app.querySelectorAll('[data-tsv]').forEach(b=>b.onclick=()=>{const c=classes.find(c=>c.id===b.dataset.tsv),{cols,kids}=table(c),cell=t=>String(t).replace(/[\t\n]/g,' ').replace(/^[=+\-@]/,"'$&");
      const t=[['Student',...cols.map(n=>`${short(n)} (%)`)],...kids.map(s=>[s.name,...cols.map(n=>{const M=(by[s.id]||{})[n.id];return M&&!M.waiting?Math.round(M.right/M.of*100):''})])].map(l=>l.map(cell).join('\t')).join('\n');
      navigator.clipboard.writeText(t).then(()=>{const w=kids.reduce((k,s)=>k+cols.filter(n=>((by[s.id]||{})[n.id]||{}).waiting).length,0);tell(w?`Copied. ${w} ${w>1?'are':'is'} blank until you read the written answers.`:'Copied. Paste it into a spreadsheet.')},()=>tell('Copying didn\'t work in this browser.'))});
  }
  async function results(id,open){
    leave();app.innerHTML='<p class="wait">Getting their work…</p>';
    let m,r;try{[{lesson:m},r,classes]=await Promise.all([store.open(id),store.results(id),store.classes()])}catch(e){console.warn(e);app.innerHTML='<div class="wide"><div class="sheet"><h2>The results didn\'t load</h2><p>Check your internet and try again.</p></div></div>';return}
    const list=(await store.list()).find(n=>n.id===id),mine=classes.filter(c=>(list&&list.classes||[]).includes(c.id)),S=m.steps||[],P=m.practice||[];
    for(const sid in r.work)if(r.work[sid].sent)score(id,sid,r.work[sid],r.key);
    const row=s=>{const w=r.work[s.id],M=w&&w.marks,p=w&&w.practice||{},seen=w?S.filter(x=>(w.seen||{})[x.id]).length:0,ok=P.filter(q=>(p[q.id]||{}).ok===true).length,done=P.filter(q=>(p[q.id]||{}).done).length;
      return`<tr><td><b>${esc(s.name)}</b></td>${S.length?`<td class="c hide">${seen||'–'}${seen?` of ${S.length}`:''}</td>`:''}${P.length?`<td class="c hide">${done?`${ok} of ${P.length}`:'–'}</td>`:''}<td class="c">${M?`<span class="${M.right>=(M.of-M.waiting)*.7?'ok':'no'}">${M.right} of ${M.of}</span>${M.waiting?`<br><small class="soft">${M.waiting} to read</small>`:''}`:'–'}</td><td class="c">${w&&w.sent?`<button class="btn small" data-kid="${esc(s.id)}">Look</button>`:''}</td></tr>`};
    // the questions most students missed come first
    const sent=r.students.filter(s=>mine.some(c=>c.id===s.classId)&&r.work[s.id]&&r.work[s.id].marks),miss=r.key.map((q,i)=>({q,i,n:sent.filter(s=>(r.work[s.id].marks.q[q.id]||{}).ok===false).length})).filter(x=>x.n>1&&x.n>=sent.length/4).sort((a,b)=>b.n-a.n)[0];
    // who needs the teacher first: low scores, nothing started, written answers to read
    const kids=r.students.filter(s=>mine.some(c=>c.id===s.classId)),low=sent.filter(s=>{const M=r.work[s.id].marks;return M.of-M.waiting&&M.right/(M.of-M.waiting)<.7}),
      none=kids.filter(s=>!r.work[s.id]),read=sent.filter(s=>r.work[s.id].marks.waiting),names=l=>l.map(s=>esc(s.name)).join(', '),
      need=(t,l,more='')=>l.length?`<div><b>${t} <span class="soft">${l.length}</span></b><p>${more||names(l)}</p></div>`:'';
    app.innerHTML=`<div class="wide"><header><h1>${esc(m.title)}</h1><a class="btn" href="#">All lessons</a></header>
      ${kids.length?`<div class="sheet needs"><h2>Who needs you</h2>${none.length===kids.length?'<p class="soft">Nobody has started yet.</p>':
        need('Scored under 70%',low,low.map(s=>`<button class="btn small" data-kid="${esc(s.id)}">${esc(s.name)} · ${r.work[s.id].marks.right} of ${r.work[s.id].marks.of}</button>`).join(' '))
        +need('Written answers to read',read,'<button class="btn small" id="readall">Read them all on one page</button>')
        +need('Not started',none)
        +(miss?`<div><b>Teach this one again</b><p>Number ${miss.i+1}. ${R.inline(miss.q.q)} <span class="soft">Missed by ${miss.n} of ${sent.length}.</span></p></div>`:'')
        ||'<p class="soft">Everyone who sent the quiz is doing fine.</p>'}</div>`:''}
      ${mine.map(c=>`<section class="sheet"><h2 style="margin-bottom:8px">${esc(c.name)}</h2><table class="res"><thead><tr><th>Student</th>${S.length?'<th class="c hide">Pages</th>':''}${P.length?'<th class="c hide">Practice, first try</th>':''}<th class="c">Quiz</th><th></th></tr></thead><tbody>${r.students.filter(s=>s.classId===c.id).map(row).join('')||'<tr><td>No students yet</td></tr>'}</tbody></table></section>`).join('')||'<div class="sheet"><p>No class can see this lesson yet. Choose one on the lessons page.</p></div>'}</div>`;
    if($('#readall'))$('#readall').onclick=()=>readAll(id,m,r,sent);
    app.querySelectorAll('[data-kid]').forEach(b=>b.onclick=()=>kid(id,m,r,r.students.find(s=>s.id===b.dataset.kid)));
  }
  // One written question at a time, everyone's answer under it. Unread ones come first, and each tap is saved.
  function readAll(id,m,r,sent){
    const Q=r.key.filter(q=>q.type==='text'),order=new Map(Q.map(q=>[q.id,sent.filter(s=>!R.isBlank(q,(r.work[s.id].quiz||{})[q.id])).sort((a,b)=>(r.work[a.id].marks.q[q.id].ok!=null)-(r.work[b.id].marks.q[q.id].ok!=null))]));
    const btn=(q,s,v)=>{const k=r.work[s.id].marks.q[q.id].ok;return`<button class="btn small" data-m="${esc(q.id)}:${esc(s.id)}:${v?1:0}" aria-pressed="${k===v}">${k===v?'✓ ':''}${v?'Right':'Not right'}</button>`};
    const left=q=>order.get(q.id).filter(s=>r.work[s.id].marks.q[q.id].ok==null).length,count=q=>left(q)?`${left(q)} to read`:'All read';
    app.innerHTML=`<div class="wide"><header><h1>${esc(m.title)}</h1><button class="btn" id="bk">Back to results</button></header>${Q.map(q=>`<section class="sheet"><h2 class="ask1">${R.inline(q.q)}</h2><p class="look"><span><b>Look for</b> ${R.inline(R.showAnswer(q,q.answer))}</span><b data-n="${esc(q.id)}">${count(q)}</b></p>${order.get(q.id).map(s=>`<div class="wrote"><div><b>${esc(s.name)}</b><p>${esc(r.work[s.id].quiz[q.id])}</p></div><div class="row" data-r="${esc(q.id)}:${esc(s.id)}">${btn(q,s,true)}${btn(q,s,false)}</div></div>`).join('')||'<p class="soft">Nobody wrote an answer.</p>'}</section>`).join('')}</div>`;
    $('#bk').onclick=()=>results(id);scrollTo(0,0);
    $('.wide').onclick=async e=>{const b=e.target.closest('[data-m]');if(!b)return;const[qid,sid,v]=b.dataset.m.split(':'),q=Q.find(q=>q.id===qid),s=sent.find(s=>s.id===sid),w=r.work[sid],old=w.marks,q2=JSON.parse(JSON.stringify(old.q));
      const row=b.parentNode,redraw=()=>{row.innerHTML=btn(q,s,true)+btn(q,s,false);app.querySelector(`[data-n="${CSS.escape(qid)}"]`).textContent=count(q)};
      q2[qid].ok=v==='1';w.marks=LessonBack(r.key,R.markQuiz(r.key,w.quiz,q2));redraw();
      try{await store.saveMarks(id,sid,w.marks)}catch(x){console.warn(x);w.marks=old;redraw();tell('That didn\'t save. Try again.')}};
  }
  function kid(id,m,r,s){
    const w=r.work[s.id],M=w.marks;
    app.innerHTML=`<div class="wide"><header><h1>${esc(s.name)}</h1><button class="btn" id="bk">Back to results</button></header><div class="sheet"><h2>${M.right} of ${M.of}</h2><div class="ans">${r.key.map((q,i)=>{const k=M.q[q.id],v=w.quiz[q.id];
      return`<div><p><b>${i+1}.</b> ${R.inline(q.q)}</p><p style="margin:6px 0"><span class="soft">Answer:</span> <b>${esc(R.isBlank(q,v)?'left blank':R.showAnswer(q,v))}</b>${q.type==='text'?'':` <span class="${k.ok?'ok':'no'}">${k.ok?'Right':'Not right'}</span>`}</p>${k.ok===true&&q.type!=='text'?'':`<p class="soft">${q.type==='text'?'Look for: ':'Correct: '}${esc(R.showAnswer(q,q.answer))}</p>`}${q.type==='text'?`<div class="row" style="margin-top:8px"><button class="btn small" data-m="${esc(q.id)}:1" aria-pressed="${k.ok===true}">${k.ok===true?'✓ ':''}Right</button><button class="btn small" data-m="${esc(q.id)}:0" aria-pressed="${k.ok===false}">${k.ok===false?'✓ ':''}Not right</button></div>`:''}</div>`}).join('')}</div>
      <button class="btn small" id="redo">Let ${esc(s.name.split(' ')[0])} take it again</button></div></div>`;
    $('#bk').onclick=()=>results(id);
    app.querySelectorAll('[data-m]').forEach(b=>b.onclick=async()=>{const[q,v]=b.dataset.m.split(':'),old=JSON.parse(JSON.stringify(M));M.q[q].ok=v==='1';const got=R.markQuiz(r.key,w.quiz,M.q);w.marks=LessonBack(r.key,got);
      try{await store.saveMarks(id,s.id,w.marks)}catch(e){w.marks=old;tell('That didn\'t save. Try again.')}kid(id,m,r,s)});
    $('#redo').onclick=async e=>{const b=e.currentTarget;if(!b.sure){b.sure=1;b.textContent='This erases these answers. Press again.';return}try{await store.reopen(id,s.id);results(id)}catch(x){tell('That didn\'t work. Try again.')}};
  }
  return{home,results,scores};
})();
