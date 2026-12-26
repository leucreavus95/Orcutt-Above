/* ============================================================
   FIX VOICE: plays one explanation. The voice talks and the pen writes at
   the right word. A student can pause, hear a line again, slow it down, and
   play the whole thing as often as they like.
   ============================================================ */
const FixVoice=(()=>{
  const R=LessonRules,audio=new Audio();let V=null;
  const pref=(k,d)=>{try{return localStorage.getItem('oa-les-'+k)??d}catch(e){return d}},speeds=['0.8','1','1.2'];
  // Without a recording the lines still get a length, and the browser's own voice reads them.
  function guess(cues){let t=0;return cues.map(c=>{const dur=Math.max(1.6,c.say.split(' ').length/2.5),q={at:t,dur,marks:c.marks.map(m=>m.at/c.say.length*dur)};t+=dur+.5;return q})}
  /* step: the explanation. root: the notebook page it writes on. clip: a promise of {url,timing}, or null.
     changed(): the button, the words or the line moved. ended(): it was heard to the end. */
  function open(step,root,clip,changed,ended){
    close();const cues=step.cues.map(R.readCue),v=V={step,root,cues,cue:0,t:0,hit:0,on:false,over:false,changed,ended,time:null};
    draw();Promise.resolve(clip).catch(e=>{console.warn('No recording for this one',e);return null}).then(got=>{
      if(V!==v)return;v.time=got?got.timing.cues:guess(cues);v.sound=!!got;
      if(got){audio.src=got.url;audio.preservesPitch=true;audio.onerror=()=>{v.sound=false;v.time=guess(cues)}}
      if(v.want){v.want=false;play()}});
  }
  function draw(){V.root.innerHTML=LessonPage.page(V.step)+LessonPage.PEN}
  function close(){if(!V)return;pause(true);LessonPage.stop();V=null;audio.removeAttribute('src')}
  function pause(quiet){if(!V)return;V.on=false;V.want=false;cancelAnimationFrame(V.raf);audio.pause();if(window.speechSynthesis)speechSynthesis.cancel();if(!quiet)V.changed()}
  function play(){
    if(!V||V.on)return;if(!V.time){V.want=true;V.changed();return}
    if(V.over){V.over=false;V.cue=0;V.t=0;V.hit=0;LessonPage.stop();draw();if(V.sound)audio.currentTime=0}
    V.on=true;V.last=performance.now();
    if(V.sound){audio.playbackRate=+pref('speed','1');const at=V.time[V.cue].at+V.t;if(Math.abs(audio.currentTime-at)>.15)audio.currentTime=at;const v=V;audio.play().catch(()=>{if(V===v)pause()})}
    else speak();
    V.raf=requestAnimationFrame(tick);V.changed();
  }
  function speak(){if(!window.speechSynthesis||V.t>.3)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(V.cues[V.cue].say);u.rate=.95*+pref('speed','1');speechSynthesis.speak(u)}
  function tick(now){
    if(!V||!V.on)return;const c=V.cues[V.cue],a=V.time[V.cue],d=(now-V.last)/1000;V.last=now;
    V.t=V.sound?Math.max(0,audio.currentTime-a.at):V.t+d*+pref('speed','1');
    while(V.hit<c.marks.length&&V.t>=a.marks[V.hit])LessonPage.mark(V.root,c.marks[V.hit++]);
    const talking=!V.sound&&window.speechSynthesis&&speechSynthesis.speaking;
    if(V.t>=a.dur+.3&&!talking||V.sound&&audio.ended){
      while(V.hit<c.marks.length)LessonPage.mark(V.root,c.marks[V.hit++]);
      V.cue++;V.t=0;V.hit=0;
      if(V.cue>=V.cues.length){pause(true);V.over=true;V.changed();V.ended();return}
      if(!V.sound)speak();V.changed();
    }
    V.raf=requestAnimationFrame(tick);
  }
  // Back to the start of this line, or to the line before when this one has just begun.
  function again(){
    if(!V||!V.time)return;const to=V.over?V.cues.length-1:V.t>1.5?V.cue:Math.max(0,V.cue-1);pause(true);LessonPage.stop();draw();
    V.cues.slice(0,to).forEach(c=>c.marks.forEach(m=>LessonPage.mark(V.root,m,true)));V.over=false;V.cue=to;V.t=0;V.hit=0;play();
  }
  // The finished page, for a student who comes back to it.
  function finish(){if(!V)return;V.cues.forEach(c=>c.marks.forEach(m=>LessonPage.mark(V.root,m,true)));V.over=true;V.cue=V.cues.length;V.changed()}
  function speed(){const n=speeds[(speeds.indexOf(pref('speed','1'))+1)%speeds.length];try{localStorage.setItem('oa-les-speed',n)}catch(e){}audio.playbackRate=+n;return n}
  const now=()=>V&&{on:V.on||!!V.want,over:V.over,begun:V.cue>0||V.t>0||V.on,part:V.over?1:V.cue/V.cues.length,say:V.over?'':V.cues[V.cue].say};
  return{open,close,play,pause,again,finish,speed,now,rate:()=>pref('speed','1')};
})();
