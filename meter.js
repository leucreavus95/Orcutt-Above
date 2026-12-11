/* ============================================================
   NOISE METER: a big level bar for the projector.
   Presets: Silent, Discussion, Teacher only. In Teacher only, the
   teacher's own voice is left out: a short recording of the teacher
   gives a voice profile (voice tone as mel-cepstrum, plus pitch), and
   speech that matches it doesn't count. Students' voices still do.
   All the sound stays on this computer; only the profile (a few
   numbers) is saved with the teacher's settings.
   ============================================================ */
const MT_PRESETS=[
  {k:'silent',n:'Silent',ic:'🤫',d:'Silent work. Any talking shows up.',lim:22},
  {k:'disc',n:'Discussion',ic:'💬',d:'Table talk is fine. Keep it at a working volume.',lim:58},
  {k:'teacher',n:'Teacher only',ic:'🎓',d:'Only your voice is allowed. Students talking counts; you don’t.',lim:22},
];
const MT={ctx:null,stream:null,an:null,timer:null,mode:null,s:0,over:0,under:0,loud:false,strikes:0,tUntil:0,win:[],train:null,test:false,mel:null,tLast:0};
function mtCfg(){const st=state.settings;if(!st.meter||typeof st.meter!=='object')st.meter={};const m=st.meter;
  if(!m.lim||typeof m.lim!=='object')m.lim={};MT_PRESETS.forEach(p=>{if(m.lim[p.k]==null)m.lim[p.k]=p.lim});if(m.beep==null)m.beep=true;return m}

/* ---------- sound features ---------- */
function mtMel(sr,n){ // 24 triangular mel filters, 100-4000 Hz, over n FFT bins
  const mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(Math.pow(10,m/2595)-1),N=24,lo=mel(100),hi=mel(4000),bw=sr/(2*n);
  const pts=[];for(let i=0;i<N+2;i++)pts.push(hz(lo+(hi-lo)*i/(N+1))/bw);
  return Array.from({length:N},(_,i)=>{const a=pts[i],b=pts[i+1],c=pts[i+2],w=[];for(let k=Math.floor(a);k<=Math.ceil(c);k++){const v=k<b?(k-a)/(b-a):(c-k)/(c-b);if(v>0&&k>0&&k<n)w.push([k,v])}return w});
}
// one frame -> {db, lvl 0-100, voiced, f: 12 cepstra + pitch}
function mtFrame(spec,td,sr){
  let e=0;for(let i=0;i<td.length;i++)e+=td[i]*td[i];
  const db=10*Math.log10(e/td.length+1e-12),lvl=Math.max(0,Math.min(100,(db+70)/55*100));
  if(lvl<18)return{db,lvl,voiced:false};
  // pitch by autocorrelation on every 2nd sample, 70-400 Hz
  const ds=2,sr2=sr/ds,n=td.length>>1,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=td[i*ds];
  const l0=Math.floor(sr2/400),l1=Math.ceil(sr2/70);let best=0,bl=0,e0=0;for(let i=0;i<n;i++)e0+=x[i]*x[i];
  for(let L=l0;L<=l1;L++){let c=0;for(let i=0;i<n-L;i++)c+=x[i]*x[i+L];c/=e0*(n-L)/n+1e-12;if(c>best){best=c;bl=L}}
  if(best<0.45)return{db,lvl,voiced:false};
  const f0=sr2/bl;
  if(!MT.mel||MT.mel.n!==spec.length||MT.mel.sr!==sr){MT.mel=mtMel(sr,spec.length);MT.mel.n=spec.length;MT.mel.sr=sr}
  const le=MT.mel.map(w=>{let s=1e-10;w.forEach(([k,v])=>s+=v*Math.pow(10,spec[k]/10));return Math.log(s)});
  const f=[];for(let c=1;c<=12;c++){let s=0;for(let i=0;i<le.length;i++)s+=le[i]*Math.cos(Math.PI*c*(i+.5)/le.length);f.push(s/le.length*2)}
  f.push(Math.log2(f0/100)*4);   // pitch, in a scale near the cepstra
  return{db,lvl,voiced:true,f,f0};
}
const MT_W=16; // voiced frames per judgement (about two thirds of a second of speech)
const mtMean=fs=>fs[0].map((_,j)=>fs.reduce((a,f)=>a+f[j],0)/fs.length);
// pitch (the last number) tells speakers apart best, so it weighs more
function mtScore(v,m){let s=0,W=0;for(let j=0;j<m.mu.length;j++){const w=j===12?5:1,z=(m.mu[j]-v[j])/m.sd[j];s+=w*z*z;W+=w}return s/W}
// build the profile from the training frames
function mtModel(frames){
  if(frames.length<MT_W*6)return null;
  const wins=[];for(let i=0;i+MT_W<=frames.length;i+=3)wins.push(mtMean(frames.slice(i,i+MT_W)));
  const mu=mtMean(wins),sd=mu.map((m,j)=>Math.max(.12,Math.sqrt(wins.reduce((a,w)=>a+(w[j]-m)*(w[j]-m),0)/wins.length)));
  const m={mu,sd};const sc=wins.map(w=>mtScore(w,m)).sort((a,b)=>a-b);
  m.thr=Math.max(1.8,sc[Math.floor(sc.length*.95)]*1.5);
  m.f0=Math.round(100*Math.pow(2,mu[12]/4));m.at=Date.now();m.secs=Math.round(frames.length*0.04);
  return m;
}
function mtIsTeacher(fr){const v=MT.test?MT.testVoice:mtCfg().voice;if(!v||!fr.voiced)return null;
  MT.win.push(fr.f);if(MT.win.length>MT_W)MT.win.shift();if(MT.win.length<MT_W/2)return null;
  const sc=mtScore(mtMean(MT.win),v),k=MT.test?1:({loose:1.35,strict:.75}[mtCfg().match]||1);(MT.sc=MT.sc||[]).push(+sc.toFixed(2));if(MT.sc.length>2000)MT.sc.shift();return sc<v.thr*k}

/* ---------- microphone ---------- */
async function mtMic(){
  if(MT.ctx)return true;
  try{
    MT.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    MT.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const src=MT.ctx.createMediaStreamSource(MT.stream);MT.an=MT.ctx.createAnalyser();MT.an.fftSize=2048;MT.an.smoothingTimeConstant=0;src.connect(MT.an);
    MT.spec=new Float32Array(MT.an.frequencyBinCount);MT.td=new Float32Array(MT.an.fftSize);
    MT.timer=setInterval(mtTick,40);return true;
  }catch(e){toast('The microphone is blocked. Allow it for this site in the browser, then try again.');return false}
}
function mtMicOff(){clearInterval(MT.timer);MT.timer=null;try{MT.stream&&MT.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{MT.ctx&&MT.ctx.close()}catch(e){}MT.ctx=MT.stream=MT.an=null}
function mtTick(){
  if(!MT.an)return;MT.an.getFloatFrequencyData(MT.spec);MT.an.getFloatTimeDomainData(MT.td);
  const fr=mtFrame(MT.spec,MT.td,MT.ctx.sampleRate),now=performance.now();
  if(MT.train){mtTrainTick(fr);return}
  let teach=false;
  let pending=false;
  if((MT.mode==='teacher'||MT.test)&&fr.voiced){const t=mtIsTeacher(fr);
    if(t===null)pending=true;   // the first moment of a voice: wait until there's enough to judge
    else{MT.p=(MT.p||0)*.6+(t?.4:0);   // smooth the yes/no over a few checks
      if(MT.p>.5)MT.tUntil=now+700;else if(MT.p<.25)MT.tUntil=0}}
  if(MT.mode==='teacher'||MT.test)teach=(now<MT.tUntil||pending)&&fr.lvl>=18;
  if(MT.test){mtTestShow(fr,teach);return}
  if(!MT.mode)return;
  const lvl=teach?0:fr.lvl;
  MT.s+=(lvl-MT.s)*(lvl>MT.s?.35:.07);
  const lim=mtCfg().lim[MT.mode];
  if(MT.s>lim){MT.over+=40;MT.under=0;if(!MT.loud&&MT.over>=1000){MT.loud=true;MT.strikes++;if(mtCfg().beep)mtBeep()}}
  else{MT.under+=40;MT.over=0;if(MT.loud&&MT.under>=1500)MT.loud=false}
  mtDraw(teach);
}
function mtBeep(){try{const c=MT.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(440,t+.18);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.5)}catch(e){}}

/* ---------- the big meter on the projector ---------- */
function mtEl(){let el=document.getElementById('mtv');if(!el){el=document.createElement('div');el.id='mtv';el.className='mtv';document.body.appendChild(el)}return el}
async function mtStart(k){
  if(k==='teacher'&&!mtCfg().voice){toast('Train the meter on your voice first.');return}
  MT.mode=k;MT.s=0;MT.over=MT.under=0;MT.loud=false;MT.strikes=0;MT.win=[];MT.tUntil=0;
  if(!await mtMic()){MT.mode=null;return}
  const p=MT_PRESETS.find(x=>x.k===k),el=mtEl(),segs=Array.from({length:30},(_,i)=>`<i style="--i:${i}"></i>`).join('');
  el.innerHTML=`<div class="mtv-in"><div class="mtv-top"><span class="mtv-ic">${p.ic}</span><h2>${esc(p.n)}</h2><span class="mtv-teach" hidden>🎓 Teacher talking · not counted</span></div>
    <div class="mtv-face" aria-hidden="true">😊</div><p class="mtv-msg" aria-live="polite">Nice and quiet</p>
    <div class="mtv-bar"><div class="mtv-segs">${segs}</div><div class="mtv-lim" title="Limit"></div></div>
    <p class="mtv-count">Too loud <b class="num">0</b> times</p>
    <div class="mtv-ctl">${MT_PRESETS.map(q=>`<button class="btn sm${q.k===k?' pri':''}" data-a="mtSwitch" data-v="${q.k}">${q.ic} ${esc(q.n)}</button>`).join('')}
      <button class="btn sm" data-a="mtFull">⛶ Full screen</button><button class="btn sm" data-a="mtReset">Reset count</button><button class="btn sm danger" data-a="mtStop">Stop</button></div></div>`;
  el.classList.add('on');el.dataset.mode=k;mtDraw(false);
}
function mtDraw(teach){
  const el=document.getElementById('mtv');if(!el||!MT.mode)return;
  const lim=mtCfg().lim[MT.mode],v=Math.round(MT.s),state_=MT.loud?'loud':v>lim*.8?'warn':'ok';
  el.dataset.st=state_;
  const n=Math.round(v/100*30);el.querySelectorAll('.mtv-segs i').forEach((s,i)=>s.classList.toggle('lit',i<n));
  el.querySelector('.mtv-lim').style.left=lim+'%';
  el.querySelector('.mtv-face').textContent=state_==='loud'?'😣':state_==='warn'?'😐':'😊';
  const msg=state_==='loud'?'Too loud! Bring it down':state_==='warn'?'Getting loud':MT.mode==='disc'?'Good working volume':'Nice and quiet';
  const m=el.querySelector('.mtv-msg');if(m.textContent!==msg)m.textContent=msg;
  const cb=el.querySelector('.mtv-count');if(+cb.dataset.n!==MT.strikes){cb.dataset.n=MT.strikes;cb.innerHTML=`Too loud <b class="num">${MT.strikes}</b> time${MT.strikes===1?'':'s'}`}
  el.querySelector('.mtv-teach').hidden=!teach;
}
function mtStop(){MT.mode=null;mtMicOff();const el=document.getElementById('mtv');if(el){el.classList.remove('on');el.innerHTML=''}try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}

/* ---------- training: read for about 20 seconds ---------- */
const MT_READ='Good morning, everyone. Take out your notebooks and a pencil. Today we are working on ratios and proportional relationships. Look at the first problem on the board. If a recipe uses three cups of flour for every two cups of sugar, how much sugar do we need for nine cups of flour? Talk it through in your head first. Remember to show your work, label your units, and check whether your answer makes sense. When you finish, raise your hand and wait quietly. Great job staying focused today.';
async function mtTrainOpen(){
  MT.mode=null;if(!await mtMic())return;
  MT.train={phase:'ready',frames:[],t:0};mtTrainDraw();
}
function mtTrainDraw(){
  const el=mtEl(),T=MT.train;if(!T)return;
  const secs=Math.round(T.frames.length*.04);
  el.classList.add('on');el.dataset.mode='train';el.dataset.st='ok';
  el.innerHTML=`<div class="mtv-in mtt"><h2>🎓 Train the meter on your voice</h2>
    ${T.phase==='ready'?`<p>Stand where you usually teach. Press Start, then read this out loud at your normal teaching voice. It takes about 20 seconds. Ask the class to stay quiet while you read.</p>
      <blockquote>${MT_READ}</blockquote><div class="row" style="justify-content:center"><button class="btn pri" data-a="mtTrainGo">Start recording</button><button class="btn" data-a="mtTrainCancel">Cancel</button></div>`
    :T.phase==='rec'?`<blockquote>${MT_READ}</blockquote><div class="mtt-prog"><i style="width:${Math.min(100,secs/16*100)}%"></i></div><p class="mtt-live">Heard <b class="num">${secs}</b> of 16 seconds of your voice…</p>
      <div class="row" style="justify-content:center"><button class="btn" data-a="mtTrainCancel">Cancel</button></div>`
    :`<p>${T.ok?`Done. Your voice is saved (pitch around ${T.model.f0} Hz).`:'I didn’t hear enough of your voice. Try again a little louder or closer.'}</p>
      ${T.ok?`<div class="mtt-test" data-st="idle"><b class="mtt-res">Talk to test it</b><small>Say anything: it should show “That’s you”. Then have a student talk: it should show “Someone else”.</small></div>`:''}
      <div class="row" style="justify-content:center">${T.ok?'<button class="btn pri" data-a="mtTrainSave">Save my voice</button>':''}<button class="btn" data-a="mtTrainOpen">Record again</button><button class="btn" data-a="mtTrainCancel">Cancel</button></div>`}</div>`;
}
function mtTrainTick(fr){const T=MT.train;if(T.phase!=='rec')return;
  if(fr.voiced)T.frames.push(fr.f);T.t+=40;
  const secs=Math.round(T.frames.length*.04),b=document.querySelector('.mtt-live b'),pg=document.querySelector('.mtt-prog i');
  if(b)b.textContent=secs;if(pg)pg.style.width=Math.min(100,secs/16*100)+'%';
  if(secs>=16||T.t>60000){const m=mtModel(T.frames);T.phase='done';T.ok=!!m;T.model=m;MT.train=null;MT.trainDone=T;
    if(m){MT.test=true;MT.testVoice=m;MT.win=[]}mtTrainDraw2(T)}
}
function mtTrainDraw2(T){MT.train=T;mtTrainDraw();MT.train=null}   // draws the result screen once
function mtTestShow(fr,teach){const box=document.querySelector('.mtt-test');if(!box)return;
  const st=fr.lvl<18?'idle':teach?'me':fr.voiced?'other':box.dataset.st;if(st===box.dataset.st)return;box.dataset.st=st;
  box.querySelector('.mtt-res').textContent=st==='me'?'✅ That’s you':st==='other'?'🗣️ Someone else':'Talk to test it'}
const METER_ACTIONS={
  mtStart(d){mtStart(d.v)},
  mtSwitch(d){if(d.v==='teacher'&&!mtCfg().voice){toast('Train the meter on your voice first.');return}MT.mode=d.v;MT.loud=false;MT.over=MT.under=0;MT.win=[];mtStart(d.v)},
  mtStop(){mtStop()},
  mtReset(){MT.strikes=0;mtDraw(false)},
  mtFull(){const el=document.getElementById('mtv');try{document.fullscreenElement?document.exitFullscreen():el.requestFullscreen()}catch(e){}},
  mtTrainOpen(){MT.test=false;mtTrainOpen()},
  mtTrainGo(){MT.train={phase:'rec',frames:[],t:0};mtTrainDraw()},
  mtTrainCancel(){MT.train=null;MT.test=false;mtStop()},
  mtTrainSave(){const T=MT.trainDone;if(!T||!T.model)return;const m=mtCfg();m.voice=T.model;save();MT.test=false;mtStop();render();toast('Your voice is saved. Teacher only mode is ready.')},
  mtForget(){const m=mtCfg();delete m.voice;save();render()},
};
const METER_CHANGE={
  mtLim(el){const m=mtCfg();m.lim[el.dataset.v]=Math.max(5,Math.min(95,+el.value||0));save();const o=document.getElementById('mtl-'+el.dataset.v);if(o)o.textContent=m.lim[el.dataset.v]},
  mtBeep(el){mtCfg().beep=el.checked;save()},
  mtMatch(el){mtCfg().match=el.value;save()},
};
function tMeter(){
  const m=mtCfg(),v=m.voice;
  return`<div class="spread"><div><h2>Noise meter</h2><p class="muted">Put it on the projector. It listens through this computer's microphone and shows the class how loud the room is. Nothing is recorded or saved.</p></div></div>
   <div class="mt-cards">${MT_PRESETS.map(p=>`<div class="panel mt-card"><div class="mt-ic">${p.ic}</div><h3>${esc(p.n)}</h3><p class="muted">${esc(p.d)}</p>
     <label class="f">Limit: <b class="num" id="mtl-${p.k}">${m.lim[p.k]}</b><input type="range" min="5" max="95" value="${m.lim[p.k]}" data-c="mtLim" data-v="${p.k}" oninput="CH.mtLim(this)"></label>
     <button class="btn pri" data-a="mtStart" data-v="${p.k}" ${p.k==='teacher'&&!v?'disabled':''}>Start ${esc(p.n)}</button>
     ${p.k==='teacher'&&!v?'<p class="small muted">Train it on your voice first (below).</p>':''}</div>`).join('')}</div>
   <div class="panel stack"><h3>🎓 Your voice</h3>
     ${v?`<p>Trained ${ago(v.at)} on ${v.secs} seconds of your voice. In Teacher only mode, your voice isn't counted. Retrain it if you switch to a different computer or microphone.</p>`
        :`<p>For Teacher only mode, the meter learns your voice from about 20 seconds of you reading out loud. After that, your talking doesn't count, but students' voices do.</p>`}
     <div class="row"><button class="btn${v?'':' pri'}" data-a="mtTrainOpen">${v?'Retrain my voice':'Train my voice'}</button>${v?'<button class="btn" data-a="mtForget">Forget my voice</button>':''}</div>
     ${v?`<label class="f" style="max-width:420px">Voice match<select data-c="mtMatch"><option value="loose"${m.match==='loose'?' selected':''}>Loose: use if your own voice sets it off</option><option value="normal"${!m.match||m.match==='normal'?' selected':''}>Normal</option><option value="strict"${m.match==='strict'?' selected':''}>Strict: use if students slip through as you</option></select></label>`:''}
     <p class="small muted">It's a good guess, not perfect: if you and a student talk at the same time, that counts as noise.</p></div>
   <div class="panel"><label class="row" style="gap:8px"><input type="checkbox" data-c="mtBeep" ${m.beep?'checked':''}> Play a sound when the room gets too loud</label></div>`;
}
if(typeof module!=='undefined')module.exports={mtFrame,mtModel,mtScore,mtMean,MT,MT_W};
