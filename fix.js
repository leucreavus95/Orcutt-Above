/* ============================================================
   FIX IT: a graded paper a student can open. Right answers have a tick and
   mistakes have an orange circle. Tap a circle, listen to what went wrong as
   often as you like, then fix it yourself and try one more like it.
   ============================================================ */
const app=document.getElementById('app'),$=(s,r=document)=>r.querySelector(s),esc=LessonRules.esc,inl=LessonRules.inline;
let store=null;
const F={};   // the open paper: p (with p.work), at (the open mistake), now (the question being fixed)
const tell=t=>{const e=$('#toast');e.textContent=t;clearTimeout(tell.t);tell.t=setTimeout(()=>e.textContent='',4500)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const place=n=>[n.grade?`${n.grade}th grade`:'',n.unit?`Unit ${n.unit}`:'',n.lesson==='test'?'Test':n.lesson?`Lesson ${n.lesson}`:''].filter(Boolean).join(', ');
const dayName=d=>d?new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'';
const show=n=>String(+(+n).toFixed(2));
const IC={play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15L20 12z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>',tick:'<svg viewBox="0 0 24 24" class="tk"><path pathLength="1" d="M4 13l5 6L21 5"/></svg>'};
const wide=(h,cls='')=>app.innerHTML=`<div class="wide ${cls}">${h}</div>`;
const trouble=(head,say)=>wide(`<div class="sheet"><h2>${head}</h2><p style="margin:8px 0 16px">${say}</p><a class="btn" href="#">See my papers</a></div>`);

/* ---------- which page ---------- */
async function route(){
  const id=decodeURIComponent(location.hash.slice(1));FixVoice.close();for(const k in F)delete F[k];route.n=(route.n||0)+1;
  if(store.role==='teacher')return FixDesk.route(id);
  return id?paper(id):papers();
}
const live=turn=>turn===route.n;

/* ---------- the student's papers ---------- */
const CHIP={perfect:['good','Perfect'],done:['good','All fixed'],going:['mid','Keep going'],stuck:['mid','Keep going'],new:['','']};
async function papers(){
  const turn=route.n;document.title='Fix it · Orcutt Above';let list;
  try{list=await store.list()}catch(e){console.warn(e);if(live(turn))trouble('Your papers didn\'t load','Check your internet, then open this page again.');return}
  if(!live(turn))return;
  wide(`<header><h1>My graded papers</h1>${store.made?'':'<a class="btn" href="lesson.html">Lessons</a><a class="btn" href="./">Orcutt Above</a>'}</header>
    ${list.map(p=>{const g=FixRules.progress(p.items||JSON.parse(p.json).items,p.work),c=CHIP[g.state];
      return`<a class="sheet item g${esc(p.grade)}" href="#${encodeURIComponent(p.id)}"><span class="n"><small>Score</small>${show(p.points)}<small class="of">of ${show(p.possible)}</small></span><span><h2>${esc(p.title)}</h2><span class="soft">${esc([place(p),dayName(p.day)].filter(Boolean).join(' · '))}</span></span>${g.of&&g.state!=='done'?`<span class="btn go">${g.state==='new'?`${g.of} to fix`:`${g.of-g.done} left`}</span>`:`<span class="chip ${c[0]}">${c[1]}</span>`}</a>`}).join('')||'<div class="sheet"><h2>Nothing here yet</h2><p class="soft">Your graded homework shows up here when Mr. A gives it back.</p></div>'}`);
}

/* ---------- one paper ---------- */
async function paper(id){
  const turn=route.n,look=store.role==='teacher';let p;app.innerHTML='<p class="wait">Opening your paper…</p>';
  try{p=await store.open(id)}catch(e){if(!live(turn))return;console.warn(e);const shut=e.message==='gone'||e.code==='permission-denied';
    trouble(shut?'This paper isn\'t yours to open':'Your paper didn\'t load',shut?'Pick one from your own list.':'Check your internet, then open it again.');return}
  if(!live(turn))return;
  p.work={ok:{},heard:{},tries:{},...p.work};Object.assign(F,{p,look});document.title=p.title+' · Fix it';
  app.innerHTML=`<div class="les fx green"><header class="head"><a class="back" href="#${look?encodeURIComponent('set-'+p.set):''}" aria-label="${look?'All students':'My papers'}">‹ <span>${look?'All students':'My papers'}</span></a><h1>${esc(look?FixDesk.nameOf(p.sid):p.title)}</h1><div class="stones" id="stones"></div></header>
    <div class="fxin"><div class="fxpaper desk" tabindex="-1">${p.pages.map(n=>`<div class="sheetpic" data-page="${n}"><img alt="Page ${n} of your homework" draggable="false">${marksOn(n)}</div>`).join('')}</div><aside class="side" id="side"></aside></div></div>`;
  p.pages.forEach(n=>store.picture(id,n).then(u=>{if(!live(turn))return;const i=$(`[data-page="${n}"] img`);i.onload=()=>i.parentNode.classList.add('in');i.src=u;(F.pics??={})[n]=u;app.querySelectorAll(`[data-crop="${n}"]`).forEach(c=>c.src=u)}).catch(e=>{console.warn(e);if(live(turn))tell('A page didn\'t load. Check your internet and open it again.')}));
  over();
}
const W=612,H=792,pc=(v,of)=>(v/of*100).toFixed(3)+'%';
// 'Number 1a, 1b' : the grader's labels say more than a student needs
const short=l=>l.replace(/^(\d+\w?)\b.*/,'$1'),labels=m=>{const l=[...new Set(m.items.map(i=>short(i.label)))].join(', ');return/^\d/.test(l)?'Number '+l:l};
// Ticks and circles sit on the picture by the same page points the grader used.
function marksOn(n){
  const ms=FixRules.mistakes(F.p.items);let d=0;
  return F.p.items.filter(i=>String(i.page)===String(n)).map(i=>{
    const[x0,y0,x1,y1]=i.box,small=x1-x0<60,wait=(.25+d++*.07).toFixed(2)+'s';
    if(i.ok)return`<span class="okmk" style="left:${pc(small?(x0+x1)/2:x1-2,W)};top:${pc(small?y0-8:Math.min((y0+y1)/2,y0+20),H)};--w:${wait}">${IC.tick}</span>`;
    const m=ms.find(m=>m.items.includes(i)),px=small?6:3,py=small?5:3;
    return`<button class="miss${x1-x0>300?' long':''}" data-mis="${m.n}" data-item="${esc(i.id)}" aria-label="Mistake ${m.n}, question ${esc(i.label)}" style="left:${pc(x0-px,W)};top:${pc(y0-py,H)};width:${pc(x1-x0+2*px,W)};height:${pc(y1-y0+2*py,H)};--w:${wait}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${x1-x0>200?'M5 40C2 8 8 3 46 3c44-1 53 4 52 46 0 42-8 48-50 48C8 98 1 92 2 50 2 20 6 6 30 5':'M12 55C2 20 40 2 60 4c28 2 42 24 37 48C92 86 60 98 38 95 12 92 0 70 6 42 10 22 30 8 52 6'}"/></svg><b class="bd">${m.n}</b><span class="new"></span></button>`}).join('');
}
// Everything on the paper and at the top that shows how far the student is.
function paint(){
  const g=F.g=FixRules.progress(F.p.items,F.p.work),ok=F.p.work.ok;
  $('#stones').innerHTML=g.mistakes.map(m=>`<button data-mis="${m.n}" class="${m.done?'done':''}" aria-current="${F.at===m.n}" aria-label="Mistake ${m.n}${m.done?', fixed':''}">${m.done?IC.tick:m.n}</button>`).join('');
  app.querySelectorAll('.miss').forEach(b=>{const m=g.mistakes[b.dataset.mis-1],id=b.dataset.item,q=F.p.qs[id],done=id in ok;b.classList.toggle('fixed',done);b.classList.toggle('past',!q&&m.done);b.classList.toggle('on',F.at===m.n);
    $('.bd',b).innerHTML=done?IC.tick:m.n;$('.new',b).textContent=done&&q.type!=='choice'?say(q,ok[id]):''});
  $('.fxpaper').classList.toggle('focus',!!F.at);
  $('.fx').classList.toggle('atone',!!F.at);
  $('.fx').classList.toggle('alldone',g.state==='done');
}
const say=(q,v)=>q.type==='pair'?`(${v.replace(',',', ').replace(/-/g,'−')})`:q.type==='choice'?q.choices[v]:q.unit==='$'?'$'+v:v.replace('-','−')+(q.unit?(q.unit==='%'?'':' ')+q.unit:'');
const crop=(i,cls='')=>{const[x0,y0,x1,y1]=i.ink||i.box,px=i.ink?0:x1-x0<60?70:6,py=y1-y0<60?1:4,a=Math.max(0,x0-px),b=Math.max(0,y0-py),w=Math.min(W,x1+px)-a,h=Math.min(H,y1+py)-b;
  return`<span class="crop ${x1-x0>250&&w/h>8?'long ':''}${cls}" style="aspect-ratio:${w}/${h};--cw:${Math.round(w*(i.ink?2:1.5))}px"><img data-crop="${i.page}" alt="Your answer" ${F.pics&&F.pics[i.page]?`src="${F.pics[i.page]}"`:''} style="width:${pc(W,w)};left:${pc(-a,w)};top:${pc(-b,h)}"></span>`};

/* ---------- beside the paper: the score and the list ---------- */
function over(){
  FixVoice.close();F.at=0;F.now=null;paint();const p=F.p,g=F.g,side=$('#side');side.className='side';
  const head=g.state==='perfect'?'You got everything right.':g.state==='done'?'You fixed every one. Nice work.':g.done?`${g.of-g.done} more to fix.`:g.of===1?'One thing to fix.':`${g.of} things to fix.`;
  side.innerHTML=`<div class="score"><span class="big2">${show(p.points)}<small> of ${show(p.possible)}</small></span><h2>${F.look&&g.of?`${g.done} of ${g.of} fixed`:F.look?'Perfect paper':head}</h2></div>
    ${g.mistakes.length?`<div class="mlist">${g.mistakes.map(m=>`<button data-mis="${m.n}" class="${m.done?'done':''}"><b class="bd">${m.done?IC.tick:m.n}</b><span><strong>${esc(p.steps[m.step].title)}</strong><small>${esc(labels(m))}</small>${F.look?triesOf(m):''}</span><i>${m.done?'Fixed':F.look?(m.heard?`Heard ${m.heard}×`:'Not opened'):m.heard?'Keep going':''}</i></button>`).join('')}</div>`:''}
    ${F.look||g.state==='perfect'?'':g.state==='done'?'<a class="btn go wideb" href="#">Back to my papers</a>':`<button class="btn sun wideb" data-mis="${g.mistakes.find(m=>!m.done).n}">${IC.play} ${g.done||g.mistakes.some(m=>m.heard)?'Keep going':'Start fixing'}</button>`}`;
  side.scrollTop=0;if(g.state==='done')$('.fxpaper').scrollTop=0;
}
const cut=s=>{s=LessonRules.plain(s||'');return s.length>34?s.slice(0,32).trimEnd()+'…':s};
const triesOf=m=>`<em>${FixRules.asks(m).map(id=>{const t=F.p.work.tries[id]||[],q=F.p.qs[id],ok=id in F.p.work.ok;return t.length?`${esc(id.startsWith('more-')?'One more':(F.p.items.find(i=>i.id===id)||{}).label)}: ${t.map((v,i)=>esc(q.type==='choice'?'“'+cut(q.choices[v])+'”':say(q,v))+(ok&&i===t.length-1?' ✓':'')).join(', ')}`:''}).filter(Boolean).join('<br>')}</em>`;
app.addEventListener('click',e=>{const b=e.target.closest('[data-mis]');if(b&&F.p)mistake(+b.dataset.mis);if(e.target.closest('[data-over]'))over()});

/* ---------- one mistake: listen, then fix ---------- */
function mistake(n){
  if(F.at===n&&$('.note'))return;
  FixVoice.close();F.at=n;paint();const m=F.g.mistakes[n-1],p=F.p,step=p.steps[m.step],side=$('#side'),heard=m.heard>0;side.className='side at';
  side.innerHTML=`<div class="sbody"><div class="stop"><b class="bd">${n}</b><div><h2>${esc(step.title)}</h2><p class="soft">${m.items.length>1?`Same slip in ${m.items.length} answers${m.items.length>2?'. Fix 2 of them.':''}`:m.items[0].blank?'You left this one blank':'What you wrote'}</p></div><button class="x" data-over aria-label="Close">✕</button></div>
    <div class="wrote">${m.items.slice(0,4).map(i=>crop(i)).join('')}</div>
    <div class="note"></div><div id="fixit"></div></div>
    <footer class="say2"><div class="line"><i></i></div><div class="ctl2"><button class="pp" data-v="play"></button><p class="cap"></p><button data-v="again" aria-label="Say that part again" title="Say that part again">${IC.back}</button><button data-v="speed" aria-label="Speed">${FixVoice.rate()}×</button></div></footer>`;
  FixVoice.open(step,$('.note'),p.clips[m.step]?store.clip(p.clips[m.step]):null,voice,()=>{
    p.work.heard[m.step]=(p.work.heard[m.step]||0)+1;save();paint();if($('#fixit .ask'))return;ask();const c=$('#fixit .ask');c&&c.scrollIntoView({block:'end',behavior:calm()?'auto':'smooth'})});
  if(heard||F.look)FixVoice.finish();
  voice();ask();side.scrollTop=0;$('.sbody').scrollTop=0;
  // show the mistake on the paper
  const spot=$(`.miss[data-mis="${n}"]`),d=$('.fxpaper'),go=()=>{if(!spot.isConnected)return;const a=d.getBoundingClientRect(),b=spot.getBoundingClientRect();d.scrollTo({top:d.scrollTop+b.top-a.top-a.height*.35,behavior:calm()?'auto':'smooth'})};
  go();
}
function voice(){
  const v=FixVoice.now(),b=$('.pp');if(!v||!b)return;
  b.innerHTML=v.on?IC.pause:IC.play;b.setAttribute('aria-label',v.on?'Pause':v.over?'Play it again':'Play');b.classList.toggle('call',!v.on&&!v.begun);
  $('.cap').textContent=v.over?'Play it again any time.':v.begun||v.on?v.say:'Press play and listen.';$('.say2 .line i').style.width=v.part*100+'%';
}
app.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
  if(v==='play'){const s=FixVoice.now();s.on?FixVoice.pause():FixVoice.play();if(s.over)$('.sbody').scrollTo({top:0,behavior:calm()?'auto':'smooth'})}
  if(v==='again')FixVoice.again();if(v==='speed')b.textContent=FixVoice.speed()+'×'});
let saving=Promise.resolve();
// one after the other, so an older save can't land on a newer one
function save(){if(F.look)return;const{id,work}=F.p;saving=saving.then(()=>store.save(id,work)).catch(e=>{console.warn('Not saved',e);tell('Your work isn\'t saving. Check your internet.')})}

// The next question of this mistake.
function ask(skip){
  const box=$('#fixit'),p=F.p,m=F.g.mistakes[F.at-1];if(!box)return;
  if(F.look){box.innerHTML='';return}
  if(!p.work.heard[m.step]){box.innerHTML=`<p class="lock">Listen first. Then you fix it.</p>`;return}
  const ids=FixRules.asks(m),left=ids.filter(id=>!(id in p.work.ok));
  if(!left.length)return finished(box,m);
  const id=skip&&left[(left.indexOf(skip)+1)%left.length]||left[0],q=p.qs[id],more=id.startsWith('more-'),item=p.items.find(i=>i.id===id);let val;F.now=id;
  const k=ids.indexOf(id);
  box.innerHTML=`<div class="ask"><div class="ahead"><b>${more?'One more like it':'Now you fix it'}</b><span class="pips">${ids.map((x,i)=>`<i class="${x in p.work.ok?'hit':''}${i===k?' now':''}"></i>`).join('')}</span></div>
    <p class="q">${more?'':`<span class="lab">${esc(short(item.label))}</span>`}${inl(q.q)}</p><div class="qbody">${LessonPage.drawQ(q)}</div><div class="fb" aria-live="polite"></div><div class="row qfoot"><button class="btn go" data-check disabled>Check</button></div></div>`;
  const card=$('.ask',box),btn=$('[data-check]',card),fb=$('.fb',card);
  LessonPage.wireQ(card,q,undefined,v=>{val=v;btn.disabled=LessonRules.isBlank(q,v)});
  card.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')&&!btn.disabled){e.preventDefault();btn.click()}});
  btn.onclick=async()=>{
    const v=FixRules.canon(q,val);if(v==null){fb.innerHTML=`<p class="say tip">${q.type==='pair'?'Type a number in each box.':'Type just the number.'}</p>`;return}
    const t=p.work.tries[id]??=[];
    if(t.includes(v)){fb.innerHTML='<p class="say tip"><b>You tried that one.</b> Listen again, then try something new.</p>';return}
    btn.disabled=true;btn.textContent='Checking…';FixVoice.pause();t.push(v);let right;
    try{await saving;right=await store.fix(p.id,id,v,p.work)}
    catch(e){console.warn(e);t.pop();btn.disabled=false;btn.textContent='Check';fb.innerHTML=`<p class="say tip"><b>It couldn't be checked.</b> ${e.code==='permission-denied'?'Open this page again and sign in.':'Check your internet and press Check again.'}</p>`;return}
    if(F.now!==id||F.p!==p||!card.isConnected){if(right){p.work.ok[id]=v;if(F.p===p)paint()}return}
    btn.textContent='Check';
    if(right){
      p.work.ok[id]=v;paint();card.classList.add('right');card.querySelectorAll('input,.opts button').forEach(x=>x.disabled=true);
      const last=ids.every(x=>x in p.work.ok);if(last)return setTimeout(()=>{if(F.p===p&&F.now===id)finished(box,m,true)},calm()?0:700),fb.innerHTML=yes(t);
      fb.innerHTML=yes(t);$('.qfoot',card).innerHTML='<button class="btn sun" id="nx">Next</button>';$('#nx').onclick=()=>{ask();$('#fixit .ask').scrollIntoView({block:'nearest'});const i=$('#fixit input');i&&i.focus({preventScroll:true})};$('#nx').focus();$('#nx').scrollIntoView({block:'nearest'});return;
    }
    const dec=q.unit==='%'&&+v>0&&+v<1;
    fb.innerHTML=`<p class="say tip"><b>Not yet.</b> ${t.length>=3?'This one is tricky. Listen one more time, or ask Mr. A. He can see you are working on it.':dec&&t.length<2?'Is that a decimal? Change it to a percent.':inl(q.tip||'Listen again, and do it one step at a time.')}</p>`;
    $('.qfoot',card).querySelectorAll('.ex').forEach(x=>x.remove());btn.insertAdjacentHTML('afterend',`<button class="btn ex" data-v="play">${IC.back} Listen again</button>${t.length>=3&&left.length>1?'<button class="btn ex" id="later">Do another first</button>':''}`);
    const l=$('#later');if(l)l.onclick=()=>ask(id);btn.disabled=true;const inp=$('input',card);if(inp)inp.select();$('.qfoot',card).scrollIntoView({block:'nearest'});
  };
}
const yes=t=>`<p class="say yes"><b>${t.length>1?'You got it.':'Yes!'}</b> That's right.</p>`;
function finished(box,m){
  F.now=null;const next=F.g.mistakes.find(x=>!x.done),all=F.g.state==='done';
  box.innerHTML=`<div class="ask fin"><span class="pop">${IC.tick}</span><h3>${all?'That\'s all of them!':'Mistake fixed'}</h3><p>${all?'You found every mistake and fixed it yourself.':'You fixed it, and you did one more on your own.'}</p>${all?'<button class="btn sun" data-over>See my paper</button>':`<button class="btn sun" data-mis="${next.n}">Next mistake</button>`}</div>`;
  $('.sun',box).focus({preventScroll:true});box.scrollIntoView({block:'end',behavior:calm()?'auto':'smooth'});
}

/* ---------- signing in ---------- */
function signIn(msg=''){
  app.innerHTML=`<form class="sheet lg"><h1>My graded papers</h1><p class="soft">Use the same class code and PIN as Orcutt Above.</p><label>Class code<input id="lc" autocomplete="off" autocapitalize="characters"></label><label>Username<input id="lu" autocomplete="off" autocapitalize="none"></label><label>PIN or password<input id="lp" type="password" autocomplete="off"></label><p class="err" role="alert">${esc(msg)}</p><button class="btn go">Sign in</button><button type="button" class="btn small" id="lt">I'm the teacher</button></form>`;
  $('form').onsubmit=async e=>{e.preventDefault();const b=$('.go');b.disabled=true;$('.err').textContent='';
    try{begin({role:'student',sess:await lStudentSignIn($('#lc').value,$('#lu').value,$('#lp').value,true)})}
    catch(x){b.disabled=false;$('.err').textContent={missing:'Fill in all three boxes.',code:'That class code isn\'t right.',match:'That username or PIN isn\'t right.'}[x.message]||'That didn\'t work. Check your internet and try again.'}};
  $('#lt').onclick=async()=>{try{await lTeacherSignIn();const w=await lWhoAmI();w&&w.role==='teacher'?begin(w):signIn('That Google account isn\'t a teacher here.')}catch(x){if(!/closed|cancel/.test(x.code||''))$('.err').textContent='Google sign-in didn\'t work. Try again.'}};
}
function begin(who){store=new LiveFix(who);addEventListener('hashchange',route);route()}
(async()=>{
  if(window.FIX_PACKS)return FixPreview(window.FIX_PACKS);
  if(typeof LIVE==='undefined'||!LIVE.on){wide('<div class="sheet"><h2>Papers can\'t connect right now</h2><p>Check your internet, then open this page again.</p></div>');return}
  const who=await lWhoAmI();who&&who.role!=='denied'?begin(who):signIn();
})();
