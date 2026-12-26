/* ============================================================
   LESSON: opens a lesson and teaches it. The voice plays, the pen writes
   at the right word, questions stop the voice until they are answered,
   then come practice and the quiz.
   ============================================================ */
const app=document.getElementById('app'),$=(s,r=document)=>r.querySelector(s),esc=LessonRules.esc;
let store=null;
const L={};   // the open lesson: lesson, work, view, i (page), cue, and the player's clock
const tell=t=>{const e=$('#toast');e.textContent=t;clearTimeout(tell.t);tell.t=setTimeout(()=>e.textContent='',4500)};
const IC={play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15L20 12z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>',skip:'<svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg>'};
const pref=(k,d)=>{try{return localStorage.getItem('oa-les-'+k)??d}catch(e){return d}},setPref=(k,v)=>{try{localStorage.setItem('oa-les-'+k,v)}catch(e){}};
const by=n=>[n.grade?`Grade ${n.grade}`:'',n.unit?`Unit ${n.unit}`:'',n.lesson?`Lesson${/-/.test(n.lesson)?'s':''} ${String(n.lesson).replace('-',' and ')}`:''].filter(Boolean).join(' · ');
const unitOf=n=>[n.grade?`${n.grade}th grade`:'',n.unit?`Unit ${n.unit}`:''].filter(Boolean).join(', ');
// the small math drawings on the printed sheets
const DOODLE='<svg viewBox="0 0 236 44" aria-hidden="true"><path d="M4 40H42M4 40V2M8 34L36 8M14 40v-4M24 40v-4M34 40v-4M68 40H106L68 4ZM68 32h8v8M151 2a19 19 0 1 0 .1 0M151 21L164 8M149 21h4M198 38L230 6M204 5a6 6 0 1 0 .1 0M226 27a6 6 0 1 0 .1 0"/></svg>';
const isPreview=()=>store&&store.role==='preview';

/* ---------- the list ---------- */
async function shelf(){
  leave();document.title='Lessons · Orcutt Above';
  let list,did;try{did=store.all().catch(e=>{console.warn(e);return{}});list=await store.list().catch(e=>{if(e.code==='permission-denied')return[];throw e})}catch(e){console.warn(e);app.innerHTML='<div class="wide"><div class="sheet"><h2>Your lessons didn\'t load</h2><p>Check your internet, then open this page again.</p></div></div>';return}
  did=await did;if(location.hash.length>1)return;
  const step=n=>LessonRules.progress(did[n.id],n);
  const card=n=>`<button class="sheet item g${esc(n.grade)} ${n.kind==='test'?'test':''}" data-open="${esc(n.id)}"><span class="n"><small>${n.kind==='test'?'Test':'Lesson'}</small>${esc(n.lesson||n.unit||'')}</span><span><h2>${esc(n.title)}</h2><span class="soft">${n.minutes?`About ${n.minutes} min`:''}</span>${step(n)?`<span class="at${step(n)==='Done'?' done':''}">${esc(step(n))}</span>`:''}</span><span class="btn ${step(n)==='Done'?'':'go'}">${step(n)==='Done'?'Look again':step(n)?'Keep going':'Start'}</span></button>`;
  // on top: the lesson they started, or else the first one in the list that isn't done
  const next=list.length>1?list.find(n=>step(n)&&step(n)!=='Done')||list.find(n=>!step(n)):null,units=[...list.reduce((m,n)=>m.set(unitOf(n),[...(m.get(unitOf(n))||[]),n]),new Map)];
  app.innerHTML=`<div class="wide"><header><h1>Lessons</h1>${DOODLE}${isPreview()?'':'<a class="btn" href="fix.html">My graded papers</a><a class="btn" href="./">Orcutt Above</a>'}</header>
    ${next?`<h2 class="unit">${step(next)?'Pick up where you left off':'Up next'}</h2>${card(next)}`:''}
    ${units.map(([name,l])=>{const left=l.filter(n=>step(n)!=='Done').length;return`<details class="shelf"${units.length===1||name===unitOf(next||list[0])?' open':''}><summary class="unit">${esc(name)}<span>${left?left===l.length?l.length===1?'1 to do':`${l.length} to do`:`${left} of ${l.length} to do`:'All done'}</span></summary>${l.map(card).join('')}</details>`}).join('')||'<div class="sheet"><h2>No lessons yet</h2><p class="soft">They show up here when Mr. A gives your class one.</p></div>'}</div>`;
}
app.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o)go(o.dataset.open)});
// The address keeps the lesson, so a link from Google Classroom opens it. #id
function go(id){if(decodeURIComponent(location.hash.slice(1))===id)route();else location.hash=id}
async function route(){
  const id=decodeURIComponent(location.hash.slice(1));
  if(id==='sample'&&!isPreview())store=new PreviewLessons([LESSON_SAMPLE]);
  route.n=(route.n||0)+1;const turn=route.n;   // a second tap before this one loads wins
  if(!id)return store.role==='teacher'?LessonDesk.home():shelf();
  if(store.role==='teacher'&&id==='scores')return LessonDesk.scores();
  if(store.role==='teacher'&&id.startsWith('results-'))return LessonDesk.results(id.slice(8));
  leave();app.innerHTML='<p class="wait">Opening your lesson…</p>';
  try{const{lesson,voiced}=await store.open(id),work=await store.work(id);if(turn!==route.n)return;
    Object.assign(L,{id,lesson,voiced,work:{seen:{},asks:{},blanks:{},practice:{},quiz:{},...work},sound:{},tries:{}});document.title=lesson.title+' · Orcutt Above'}
  catch(e){if(turn!==route.n)return;console.warn(e);const shut=e.message==='gone'||e.code==='permission-denied';
    app.innerHTML=`<div class="wide"><div class="sheet"><h2>${shut?'This lesson isn\'t open for your class':'Your lesson didn\'t load'}</h2><p style="margin:8px 0 16px">${shut?'Ask Mr. A if you think it should be.':'Check your internet, then open it again.'}</p><a class="btn" href="#">See my lessons</a></div></div>`;return}
  const S=L.lesson.steps||[],first=S.findIndex(s=>!L.work.seen[s.id]);
  view(!S.length?'quiz':first<0?0:first);
}
let saving=0,unsent=0;
// With no internet a save just waits, so say so, and warn before the page closes with work still in it.
const slow=(p,text)=>{unsent++;const t=setTimeout(()=>tell(text),7000);return p.finally(()=>{clearTimeout(t);unsent--})};
addEventListener('beforeunload',e=>{if(unsent&&!navigator.onLine)e.preventDefault()});
function save(now){clearTimeout(saving);const go=()=>{saving=0;if(L.id)slow(store.save(L.id,L.work),'No internet. Keep this page open and your work will save when it\'s back.').catch(e=>{console.warn('Lesson work not saved',e);tell('Your work isn\'t saving. Check your internet.')})};now?go():saving=setTimeout(go,1500)}
addEventListener('pagehide',()=>{if(saving)save(true)});
addEventListener('hashchange',route);
function leave(){if(saving)save(true);halt();if(L.audio){L.audio.removeAttribute('src');L.audio=null}Object.values(L.sound||{}).forEach(s=>s.then(a=>a&&URL.revokeObjectURL(a.url)).catch(()=>{}));for(const k in L)delete L[k]}

/* ---------- frame around every view of a lesson ---------- */
const parts=()=>[...(L.lesson.steps||[]).map((s,i)=>({v:i,n:i+1,t:s.title,done:L.work.seen[s.id]})),
  ...((L.lesson.practice||[]).length?[{v:'practice',n:'Practice',t:'Practice',done:L.lesson.practice.every(q=>(L.work.practice[q.id]||{}).done)}]:[]),
  ...((L.lesson.quiz||[]).length?[{v:'quiz',n:L.lesson.kind==='test'?'Test':'Quiz',t:'Quiz',done:!!L.work.sent}]:[])];
function view(v){
  halt();LessonPage.stop();L.view=v;const isStep=typeof v==='number',m=L.lesson;
  if(v==='notes')return notes();
  app.innerHTML=`<div class="les ${v==='practice'?'green solo':isStep?'':'purple'}"><header class="head"><a class="back" href="#" aria-label="All lessons">‹ Lessons</a><h1>${esc(m.title)}</h1><nav class="dots" aria-label="Parts of this lesson">${parts().map(p=>`<button data-v="${p.v}" class="${p.done?'done':''}${typeof p.v==='number'?'':' word'}" aria-current="${p.v===v}" title="${esc(p.t)}" aria-label="${esc(typeof p.v==='number'?`Page ${p.n}: ${p.t}`:p.t)}">${p.n}</button>`).join('')}</nav>${(m.steps||[]).length?'<button class="notes" data-v="notes">My notes</button>':''}</header>
    <div class="desk"${isStep?' tabindex="0"':''}><main class="paper"></main></div>${isStep?player():'<div></div>'}</div>`;
  const cur=$('.dots [aria-current=true]');if(cur&&cur.parentNode.scrollWidth>cur.parentNode.clientWidth)cur.parentNode.scrollLeft=cur.offsetLeft-120;
  if(isStep)openPage(v);else if(v==='practice')practice();else quiz();
}
app.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||!L.lesson)return;const v=b.dataset.v;L.from=null;view(/^\d+$/.test(v)?+v:v)});

/* ---------- the player ---------- */
const player=()=>`<footer class="play"><div class="line"><i></i></div><div class="bank" hidden></div><div class="in"><div class="ctl"><button data-p="back" aria-label="Say that again" title="Say that again">${IC.back}</button><button class="pp" data-p="play" aria-label="Play">${IC.play}</button><button data-p="skip" aria-label="Skip ahead" title="Skip ahead">${IC.skip}</button></div>
  <p class="cap"></p><div class="set"><button data-p="mine" aria-pressed="${pref('mine','')==='1'}" title="The voice waits while you fill in each blank">I'll write</button><button data-p="speed" title="Speed"><span class="sr">Speed </span>${pref('speed','1')}×</button><button class="next" data-p="next">Next</button></div></div></footer>`;
// Without a recording, the lines still get a length, and the browser's own voice reads them.
function guess(step){let t=0;return{dur:0,cues:step.cues.map(c=>{const r=LessonRules.readCue(c);if(r.ask)return null;const dur=Math.max(1.6,r.say.split(' ').length/2.5),q={at:t,dur,marks:r.marks.map(m=>m.at/r.say.length*dur)};t+=dur+.5;return q})}}
const sound=i=>{const s=L.lesson.steps[i];return s&&L.voiced.includes(s.id)?L.sound[i]??=store.audio(L.id,s.id).catch(e=>{console.warn('No voice for this page',e);delete L.sound[i];return null}):Promise.resolve(null)};
// A page with little on it gets bigger type, so it reads from the back of the room. Leaves room for its questions to open.
function grow(){
  const bl=$('.paper .bl'),desk=$('.desk');if(!bl||!L.step)return;bl.style.zoom='';if(innerWidth<900)return;
  const asks=L.step.page.filter(b=>b.type==='ask').reduce((n,b)=>n+110+(b.choices||b.items||[1]).length*60,0),z=desk.getBoundingClientRect().height/desk.offsetHeight||1;
  const top=(bl.getBoundingClientRect().top-desk.getBoundingClientRect().top)/z+desk.scrollTop,room=desk.clientHeight-top-50;
  for(let k=1.4;k>1.01;k-=.05){bl.style.zoom=k;if(bl.getBoundingClientRect().height/z+asks*k<=room&&bl.scrollWidth<=bl.clientWidth+1)return}
  bl.style.zoom='';
}
addEventListener('resize',()=>{if(typeof L.view==='number')grow()});
async function openPage(i){
  const s=L.lesson.steps[i],paper=$('.paper');L.i=i;L.step=s;L.cues=s.cues.map(LessonRules.readCue);L.cue=0;L.t=0;L.hit=0;L.over=false;L.voice=undefined;
  paper.innerHTML=LessonPage.page(s)+LessonPage.PEN;s.page.filter(b=>b.type==='ask').forEach(b=>drawAsk(b));grow();
  paint();const got=await sound(i);if(L.step!==s)return;
  L.voice=got;L.time=got?got.timing:guess(s);
  if(got){L.audio??=new Audio();L.audio.src=got.url;L.audio.preservesPitch=true;L.audio.onerror=()=>{L.voice=null}}
  paint();if(L.want){L.want=false;start()}
  sound(i+1);
}
function paint(){
  const pp=$('.pp');if(!pp)return;pp.innerHTML=L.on?IC.pause:L.over?IC.back:IC.play;pp.setAttribute('aria-label',L.on?'Pause':L.over?'Play this page again':'Play');
  $('.ctl').classList.toggle('over',!!L.over);const c=L.cues[L.cue],n=L.cues.length,cap=$('.cap');
  cap.textContent=L.over?'That\'s the end of this page.':c&&c.ask?'Your turn. Answer the question on the page.':L.on||L.t>0||L.cue?(c?c.say:''):'Press play when you\'re ready.';
  $('.line i').style.width=(L.over?100:L.cue/n*100)+'%';
  const nx=$('.next');nx.textContent=L.from!=null?innerWidth<760?'Go back':'Back to my question':L.i<L.lesson.steps.length-1?'Next page':(L.lesson.practice||[]).length?'Practice':(L.lesson.quiz||[]).length?'Quiz':'Finish';nx.classList.toggle('ready',!!L.over);
}
function start(){
  if(!L.time){L.want=true;return}
  if(L.over){restart();return}
  const c=L.cues[L.cue];if(L.on||L.wait||c&&c.ask&&!askDone(c.ask))return;
  L.on=true;L.last=performance.now();
  if(L.voice){L.audio.playbackRate=+pref('speed','1');const a=L.time.cues[L.cue];if(a&&Math.abs(L.audio.currentTime-(a.at+L.t))>.15)L.audio.currentTime=a.at+L.t;
    L.audio.play().catch(()=>{halt();paint()})}
  else speak();
  L.raf=requestAnimationFrame(tick);paint();
}
function halt(){L.on=false;cancelAnimationFrame(L.raf);if(L.audio)L.audio.pause();if(window.speechSynthesis)speechSynthesis.cancel()}
function speak(){const c=L.cues[L.cue];if(!c||c.ask||!window.speechSynthesis||L.t>.3)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(c.say);u.rate=.95*+pref('speed','1');speechSynthesis.speak(u)}
function tick(now){
  if(!L.on)return;const a=L.time.cues[L.cue],c=L.cues[L.cue];
  if(!c)return finish();
  if(c.ask){if(askDone(c.ask)){nextCue();L.raf=requestAnimationFrame(tick);return}halt();openAsk(c.ask);paint();return}
  const d=(now-L.last)/1000;L.last=now;
  L.t=L.voice?Math.max(0,L.audio.currentTime-a.at):L.t+d*+pref('speed','1');
  while(L.hit<c.marks.length&&L.t>=a.marks[L.hit]){const m=c.marks[L.hit];if(pref('mine','')==='1'&&askBlank(m))return;L.hit++;LessonPage.mark($('.paper'),m)}
  const talking=!L.voice&&window.speechSynthesis&&speechSynthesis.speaking;
  if(L.t>=a.dur+.3&&!talking||L.voice&&L.audio.ended){while(L.hit<c.marks.length)LessonPage.mark($('.paper'),c.marks[L.hit++]);nextCue();if(!L.on)return;if(!L.voice)speak()}
  L.raf=requestAnimationFrame(tick);
}
function nextCue(){
  L.cue++;L.t=0;L.hit=0;
  if(L.cue>=L.cues.length)return finish();
  const c=L.cues[L.cue],a=L.time.cues[L.cue];
  if(L.voice&&a&&L.audio.currentTime<a.at-.3)L.audio.currentTime=a.at;
  if(c.ask&&!askDone(c.ask)){halt();openAsk(c.ask)}
  paint();
}
function finish(){halt();L.over=true;L.cue=L.cues.length;L.work.seen[L.step.id]=Date.now();save();$(`.dots [data-v="${L.i}"]`)?.classList.add('done');paint()}
function restart(){const s=L.i;view(s);L.want=true}
// Shows the page the way it looks when line n begins.
function jump(n){
  const was=L.on;halt();LessonPage.stop();closeBank();n=Math.max(0,Math.min(n,L.cues.length));
  if(n<L.cue||L.over){const top=$('.desk').scrollTop;$('.paper').innerHTML=LessonPage.page(L.step)+LessonPage.PEN;L.step.page.filter(b=>b.type==='ask').forEach(b=>drawAsk(b));grow();
    L.cues.slice(0,n).forEach(c=>c.ask?openAsk(c.ask,true):c.marks.forEach(m=>LessonPage.mark($('.paper'),m,true)));$('.desk').scrollTop=top}
  else L.cues.slice(L.cue,n).forEach(c=>{if(c.ask)openAsk(c.ask,true);else c.marks.forEach(m=>LessonPage.mark($('.paper'),m,true))});
  L.over=false;L.cue=n;L.t=0;L.hit=0;
  if(n>=L.cues.length)return finish();
  const c=L.cues[n];if(c.ask&&!askDone(c.ask)){openAsk(c.ask);paint();return}
  paint();if(was)start();
}
app.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=b.dataset.p;
  if(p==='play'){L.on?(halt(),L.want=false,paint()):start()}
  if(p==='back')jump(L.t>1.5&&!L.over?L.cue:L.cue-1-(L.cues[L.cue-1]&&L.cues[L.cue-1].ask?1:0));
  if(p==='skip'&&!L.over){const c=L.cues[L.cue];if(c&&c.ask&&!askDone(c.ask)){tell('Answer the question first.');return}jump(L.cue+1)}
  if(p==='next'&&L.from!=null){const at=L.from;L.from=null;if(typeof at==='string'){view('quiz');$(`[data-q="${CSS.escape(at)}"]`)?.scrollIntoView({block:'center'});return}view('practice');if(at>=0)practice(at);return}
  if(p==='next'){const i=L.i+1,S=L.lesson.steps;L.work.seen[L.step.id]??=0;const play=L.over||L.on;
    if(i<S.length){view(i);if(play)start()}else view((L.lesson.practice||[]).length?'practice':(L.lesson.quiz||[]).length?'quiz':'notes')}
  if(p==='speed'){const s=['0.8','1','1.2','1.5'],n=s[(s.indexOf(pref('speed','1'))+1)%s.length];setPref('speed',n);b.lastChild.textContent=n+'×';if(L.audio)L.audio.playbackRate=+n}
  if(p==='mine'){const on=pref('mine','')!=='1';setPref('mine',on?'1':'');b.setAttribute('aria-pressed',on);if(!on&&L.wait)fill(L.wait,false);tell(on?'The voice will wait while you fill in each blank.':'The pen fills in the blanks for you.')}
});
addEventListener('keydown',e=>{if(!L.cues||typeof L.view!=='number'||e.target.closest('input,textarea,button,a')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key===' '){e.preventDefault();$('[data-p=play]').click()}if(e.key==='ArrowLeft')$('[data-p=back]').click();if(e.key==='ArrowRight')$('[data-p=skip]').click()});

/* ---------- "I'll write": the student fills the blank before the pen does ---------- */
function askBlank(m){
  const el=m.act==='write'&&LessonPage.at($('.paper'),m.to);if(!el||!el.closest('.blank')||el.classList.contains('on'))return false;
  halt();L.wait=m;const word=el.textContent,all=[...new Set(L.lesson.steps.flatMap(s=>Object.values(LessonRules.pageSpots({page:s.page.filter(b=>['text','big','table','list','cards'].includes(b.type))}))).filter(Boolean).map(LessonRules.plain))];
  const here=[...$('.paper').querySelectorAll('.blank .ink:not(.on)')].map(x=>x.textContent),mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const bank=mix([word,...mix([...new Set([...mix(here),...mix(all)])].filter(x=>x!==word).slice(0,4))]);
  el.parentNode.classList.add('here');LessonPage.show($('.paper'),el);
  const b=$('.bank');b.hidden=false;$('.play .in').hidden=true;b.innerHTML=`<b>What goes in the blank?</b>${bank.map(w=>`<button data-w="${esc(w)}">${esc(w)}</button>`).join('')}<button class="show" data-w="">Show me</button>`;
  b.onclick=e=>{const w=e.target.closest('[data-w]');if(!w)return;if(!w.dataset.w)return fill(m,false);if(w.dataset.w===word)return fill(m,true);w.classList.add('nope');w.disabled=true;tell('Not that one. Try again.')};
  b.querySelector('button').focus();return true;
}
function closeBank(){L.wait=null;const b=$('.bank');if(!b||b.hidden)return;b.hidden=true;$('.play .in').hidden=false;$('.here')?.classList.remove('here')}
function fill(m,mine){const t=L.t;closeBank();L.hit++;LessonPage.mark($('.paper'),m,false,mine);if(mine){L.work.blanks[L.step.id+' '+m.to]=1;save()}L.t=t;start()}

/* ---------- a question inside a page ---------- */
const askKey=id=>L.step.id+' '+id,askDone=id=>(L.work.asks[askKey(id)]||{}).done;
const askBlock=id=>LessonRules.asQ(L.step.page.find(b=>b.id===id));
function drawAsk(b){const box=$(`[data-ask="${CSS.escape(b.id)}"]`);box.innerHTML=`<p class="q">${LessonRules.inline(b.q)}</p><p class="soft wt">Coming up</p>`}
function openAsk(id,quiet){
  const box=$(`[data-ask="${CSS.escape(id)}"]`),q=askBlock(id),k=askKey(id),st=L.work.asks[k]??={n:0};
  box.classList.remove('later');question(box,q,st,()=>{save();paint();if(L.cues[L.cue]&&L.cues[L.cue].ask===id){const at=L.step;setTimeout(()=>{if(L.step===at&&L.cues[L.cue]&&L.cues[L.cue].ask===id&&!L.on)start()},1400)}});
  if(!quiet)LessonPage.show($('.paper'),box);
}
// A small speaker beside a question reads it out loud. Press it again to stop.
const hear=q=>window.speechSynthesis?`<button class="hear" data-hear="${esc(LessonRules.aloud(q))}" aria-label="Read this question to me" title="Read it to me"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button>`:'';
app.addEventListener('click',e=>{const b=e.target.closest('[data-hear]');if(!b)return;const was=b.classList.contains('on');halt();if(L.time&&$('.pp'))paint();app.querySelectorAll('.hear.on').forEach(x=>x.classList.remove('on'));if(was)return;
  const u=new SpeechSynthesisUtterance(b.dataset.hear);u.lang='en-US';u.rate=.9;u.onend=u.onerror=()=>b.classList.remove('on');b.classList.add('on');speechSynthesis.speak(u)});
// A question that answers back: two tries with a hint, then the answer. st keeps {v, n tries, done, ok}
function question(box,q,st,finished){
  const R=LessonRules,fresh=st.v;let val=st.v;
  const draw=(msg='')=>{
    box.innerHTML=`${hear(q)}<p class="q">${R.inline(q.q)}</p><div class="qbody">${LessonPage.drawQ(q,val,st.done)}</div><div aria-live="polite">${msg}</div>${st.done?'':`<div class="qfoot"><button class="btn go" data-check>${st.n?'Check again':'Check'}</button></div>`}`;
    const b=box.querySelector('[data-check]');if(b){b.disabled=R.isBlank(q,val);b.onclick=check}
  };
  const right=()=>`<p class="say yes"><b>${st.n>1?'You got it.':'Yes!'}</b> ${R.inline(q.explain)}</p>`,told=()=>`<p class="say tip"><b>Here's how it works.</b> ${R.inline(q.explain)}</p>`;
  const check=()=>{
    if(R.isBlank(q,val))return;if(window.speechSynthesis)speechSynthesis.cancel();const ok=R.isRight(q,val);st.v=val;st.n++;
    if(ok===null){st.done=1;st.ok=null;draw(`<p class="say tip"><b>Compare with this.</b> ${R.inline(q.explain)}</p>`);finished();return}
    if(ok){st.done=1;st.ok=st.n===1;draw(right());finished();return}
    const why=R.whyWrong(q,val);
    if(st.n>=2){st.done=1;st.ok=false;draw(`${why?`<p class="say tip">${R.inline(why)}</p>`:''}${told()}`);finished();return}
    save();draw(`<p class="say tip"><b>Not yet.</b> ${R.inline(why||q.hint||'Look at the page again.')}</p>`);
  };
  if(!box.wired){box.wired=1;LessonPage.wireQ(box,q,val,v=>{val=v;const b=box.querySelector('[data-check]');if(b)b.disabled=R.isBlank(q,v)});
    box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))check()})}
  draw(st.done?(st.ok===null?`<p class="say tip"><b>Compare with this.</b> ${R.inline(q.explain)}</p>`:R.isRight(q,fresh)?right():told()):'');
}

/* ---------- practice: one question at a time ---------- */
// "Show me how" plays the page that teaches a question. The yellow button then leads back to it. at -1: back to the list of missed ones.
const howBtn=(q,at)=>LessonRules.teaches(L.lesson,q)<0?'':`<button class="btn small how" data-how="${esc(q.id)}" data-at0="${at}">Show me how</button>`;
app.addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(!b||!L.lesson)return;const quiz=b.dataset.at0==='quiz',q=L.lesson[quiz?'quiz':'practice'].find(q=>q.id===b.dataset.how);L.from=quiz?q.id:+b.dataset.at0;view(LessonRules.teaches(L.lesson,q));start()});
const tally=(P,W,now)=>P.map((q,k)=>{const w=W[q.id]||{};return`<i class="${w.done?w.ok===false?'miss':'hit':k===now?'now':''}"></i>`}).join('');
function practice(at){
  const P=L.lesson.practice,W=L.work.practice,paper=$('.paper');let i=at??P.findIndex(q=>!(W[q.id]||{}).done);
  if(i<0){
    const ok=P.filter(q=>W[q.id].ok===true).length,scored=P.filter(q=>W[q.id].ok!==null).length,miss=P.filter(q=>W[q.id].ok===false);
    paper.innerHTML=`<div class="ptop"><h2>Practice is done</h2><span class="tally" aria-hidden="true">${tally(P,W,-1)}</span></div><p class="big blk">${ok} of ${scored} right on the first try.${miss.length?'':' You got every one. Nice work.'}</p>${miss.length?`<p style="margin-bottom:14px">These ones are worth another look:</p>${miss.map(q=>`<div class="blk ask"><p class="q" style="margin:0">${LessonRules.inline(q.q)}</p><p class="say tip">${LessonRules.inline(q.explain)}</p>${howBtn(q,-1)}</div>`).join('')}`:''}<div class="row">${miss.length?'<button class="btn" id="again">Try those again</button>':''}${(L.lesson.quiz||[]).length?'<button class="btn go" data-v="quiz">Go to the quiz</button>':''}</div>`;
    const a=$('#again');if(a)a.onclick=()=>{miss.forEach(q=>delete W[q.id]);save();practice()};
    $('.dots [data-v=practice]')?.classList.add('done');return;
  }
  const q=P[i];
  paper.innerHTML=`<div class="ptop"><h2>Practice</h2><span class="tally" role="img" aria-label="Question ${i+1} of ${P.length}">${tally(P,W,i)}</span></div><div class="blk ask"></div><div class="row"><button class="btn go" id="nx"${(W[q.id]||{}).done?'':' hidden'}>${i<P.length-1?'Next question':'See how you did'}</button></div>`;
  question($('.ask',paper),q,W[q.id]??={n:0},()=>{save();how();const n=$('#nx');n.hidden=false;n.focus();n.scrollIntoView({block:'nearest'})});
  function how(){if((W[q.id]||{}).ok===false&&!$('.how',paper))$('.ask',paper).insertAdjacentHTML('beforeend',howBtn(q,i))}
  how();$('#nx').onclick=()=>practice();$('.desk').scrollTop=0;
}

/* ---------- quiz: no hints, sent to the teacher ---------- */
function quiz(){
  const Q=L.lesson.quiz,W=L.work.quiz,paper=$('.paper'),sent=L.work.sent,M=L.work.marks,name=L.lesson.kind==='test'?'Test':'Quiz',teach=store.role==='teacher';
  const back=q=>{const m=M&&M.q&&M.q[q.id];if(!m)return'';const I=LessonRules.inline;
    return m.ok===true?`<p class="say yes"><b>Right.</b> ${I(m.explain)}</p>`:m.ok===false?`<p class="say no"><b>Not quite.</b> ${m.why?I(m.why)+'<br>':''}${I(m.explain)}</p>${q.page?howBtn(q,'quiz'):''}`:`<p class="say tip"><b>Mr. A will read this one.</b></p>`};
  paper.innerHTML=`<div class="ptop"><h2>${name}</h2>${M?`<span class="who you">${M.right} of ${M.of}${M.waiting?` · ${M.waiting} to be read`:''}</span>`:''}</div>
    ${sent&&!M?'<p class="big blk">Sent to Mr. A. Your score and feedback will show up here.</p>':sent?'':`<p class="blk soft">On your own now. Mr. A sees your answers after you send them.</p>`}
    ${Q.map((q,i)=>`<div class="blk ask" data-q="${esc(q.id)}">${sent?'':hear(q)}<p class="q">${i+1}. ${LessonRules.inline(q.q)}</p>${LessonPage.drawQ(q,W[q.id],!!sent)}${back(q)}</div>`).join('')}
    ${sent?'':`<p id="left" class="soft blk" role="status"></p><button class="btn go" id="send"${teach?' disabled':''}>Send to Mr. A</button>`}`;
  if(sent)return;
  Q.forEach(q=>LessonPage.wireQ($(`[data-q="${CSS.escape(q.id)}"]`),q,W[q.id],v=>{W[q.id]=v;sure=false;save()}));
  let sure=false;
  $('#send').onclick=async e=>{
    const b=e.currentTarget,left=Q.map((q,i)=>LessonRules.isBlank(q,W[q.id])?i+1:0).filter(Boolean);
    if(!sure){sure=true;$('#left').textContent=left.length?`You haven't answered number ${left.join(', ')}. Press again to send it anyway.`:'You can\'t change your answers after you send. Press again to send.';b.textContent='Yes, send it';return}
    b.disabled=true;clearTimeout(saving);saving=0;
    try{Object.assign(L.work,await slow(store.send(L.id,L.work),'No internet. Keep this page open. It will send by itself when it\'s back.'));view('quiz')}catch(err){console.warn(err);b.disabled=false;tell('It didn\'t send. Check your internet and press again.')}
  };
}

/* ---------- my notes: every page, the way it looks at the end ---------- */
function notes(){
  const m=L.lesson,seen=s=>L.work.seen[s.id];
  app.innerHTML=`<div class="wide notes"><header><h1>${esc(m.title)}</h1><button class="btn" data-v="0">Back to the lesson</button>${isPreview()?'':'<button class="btn" id="pr">Print</button>'}</header>
   ${m.steps.map((s,i)=>`<section class="paper" data-n="${i}">${LessonPage.page(s)}</section>`).join('')}
   <section class="paper"><div class="ptop"><h2>In my own words</h2></div><textarea class="open" id="own" maxlength="1200" aria-label="In my own words" placeholder="Today I learned…">${esc(L.work.own||'')}</textarea></section></div>`;
  m.steps.forEach((s,i)=>{const p=$(`[data-n="${i}"]`);
    s.page.filter(b=>b.type==='ask').forEach(b=>{const el=$(`[data-ask="${CSS.escape(b.id)}"]`,p);el.classList.remove('later');el.innerHTML=`<p class="q" style="margin:0">${LessonRules.inline(b.q)}</p>${seen(s)?`<p class="say yes">${LessonRules.inline(b.explain)}</p>`:''}`});
    if(seen(s))s.cues.map(LessonRules.readCue).forEach(c=>c.marks.forEach(k=>LessonPage.mark(p,k,true,!!L.work.blanks[s.id+' '+k.to])));
    else p.insertAdjacentHTML('beforeend','<p class="soft noprint" style="margin-top:12px">Play this page to fill it in.</p>')});
  $('#own').oninput=e=>{L.work.own=e.target.value;save()};if($('#pr'))$('#pr').onclick=()=>print();scrollTo(0,0);
}

/* ---------- signing in ---------- */
function signIn(msg=''){
  app.innerHTML=`<form class="sheet lg"><h1>Lessons</h1><p class="soft">Use the same class code and PIN as Orcutt Above.</p><label>Class code<input id="lc" autocomplete="off" autocapitalize="characters"></label><label>Username<input id="lu" autocomplete="off" autocapitalize="none"></label><label>PIN or password<input id="lp" type="password" autocomplete="off"></label><p class="err" role="alert">${esc(msg)}</p><button class="btn go">Sign in</button><button type="button" class="btn small" id="lt">I'm the teacher</button></form>`;
  $('form').onsubmit=async e=>{e.preventDefault();const b=$('.go');b.disabled=true;$('.err').textContent='';
    try{begin({role:'student',sess:await lStudentSignIn($('#lc').value,$('#lu').value,$('#lp').value,true)})}
    catch(x){b.disabled=false;$('.err').textContent={missing:'Fill in all three boxes.',code:'That class code isn\'t right.',match:'That username or PIN isn\'t right.'}[x.message]||'That didn\'t work. Check your internet and try again.'}};
  $('#lt').onclick=async()=>{try{await lTeacherSignIn();const w=await lWhoAmI();w&&w.role==='teacher'?begin(w):signIn('That Google account isn\'t a teacher here.')}catch(x){if(!/closed|cancel/.test(x.code||''))$('.err').textContent='Google sign-in didn\'t work. Try again.'}};
}
function begin(who){store=new LiveLessons(who);route()}
(async()=>{
  if(window.LESSON_PACKS){store=new PreviewLessons(window.LESSON_PACKS);return route()}
  if(location.hash==='#sample'){store=new PreviewLessons([LESSON_SAMPLE]);return route()}
  if(typeof LIVE==='undefined'||!LIVE.on){app.innerHTML='<div class="wide"><div class="sheet"><h2>Lessons can\'t connect right now</h2><p>Check your internet, then open this page again.</p></div></div>';return}
  const who=await lWhoAmI();who&&who.role!=='denied'?begin(who):signIn();
})();
