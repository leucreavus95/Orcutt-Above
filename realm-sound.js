/* The sound of the Realm's world. Every sound is made here, from noise and a few tones, except doors, gates and the student's bolt: those are recordings (REC).
   Each land has its own background (LAND), the sea and fires are heard when they are near, and steps fit the ground.
   There is no music. The sound fades out whenever the world is not in front of the student: a menu, a battle,
   another browser tab, or when the teacher has turned it off.

   LAND: bed = layers of noise that never stop: [what (0 hiss, 1 rumble), filter, frequency, sharpness, loudness, how gusty 0..1]
   now and then = [a sound from CALL, shortest and longest wait in seconds] */
export const LAND={
  g:{bed:[[1,'lowpass',420,.4,.2,.5],[0,'bandpass',3600,.6,.012,.9]],calls:[['bird',1.4,5],['bird',3,9]]},
  e:{bed:[[1,'lowpass',95,.7,.5,.4],[1,'bandpass',310,1.2,.16,.7]],calls:[['crackle',.15,1.1],['rumble',9,20]]},
  t:{bed:[[1,'lowpass',520,.4,.16,.5]],sea:.45,calls:[['gull',7,16],['bird',6,14]]},
  l:{bed:[[0,'bandpass',900,.5,.012,.6],[1,'lowpass',300,.4,.12,.4]],calls:[['chime',2.5,7]]},
  d:{bed:[[1,'bandpass',190,2.2,.32,.6],[0,'bandpass',620,4,.012,.9]],calls:[['cricket',.9,2.6],['frog',4,10],['owl',11,24]]},
  s:{bed:[[1,'bandpass',480,3.5,.36,.9],[0,'bandpass',1500,1.2,.014,.9]],calls:[['ice',8,18]]},
  a:{bed:[[1,'lowpass',240,.5,.16,.3],[0,'bandpass',1200,.5,.007,.6]],calls:[['page',2,6],['chime',9,20]]},
  maze:{bed:[[1,'lowpass',150,.8,.42,.3]],calls:[['drip',1.6,5]]},
};
// what the ground of each land sounds like away from roads, squares and beaches
export const GROUND={g:'grass',e:'stone',t:'grass',l:'stone',d:'grass',s:'snow',a:'stone'};

/* Real recordings (freesound.org, all CC0), 65 KB together: the file in audio/sfx, how loud, and how much deeper. Until one has arrived, or if it can't be loaded,
   there is no sound. The third number of hit() is how loud it is from where the student stands, 0 to 1 */
export const REC={latch:['door-latch',.4],creak:['door-creak',.65],shut:['door-shut',.6],gate:['gate-creak',.7],gateshut:['door-shut',.8,.75],boltthrow:['bolt-throw',.8],bolthit:['bolt-hit',.95]};

export function makeSound(ctx,rand=Math.random){
  const T=()=>ctx.currentTime,R=(a,b)=>a+rand()*(b-a);
  const out=ctx.createGain(),soft=ctx.createDynamicsCompressor(),air=ctx.createBiquadFilter(),steps=ctx.createGain();
  out.gain.value=0;steps.gain.value=2.6;air.type='lowpass';air.frequency.value=16000;air.connect(out);steps.connect(out);out.connect(soft);soft.connect(ctx.destination);
  // four seconds of hiss (0) and of rumble (1). The end melts into what came just before the start, so the loop has no click
  const noise=[0,1].map(k=>{const n=ctx.sampleRate*4|0,m=ctx.sampleRate*.1|0,b=ctx.createBuffer(2,n,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=b.getChannelData(c),pre=new Float32Array(m);let v=0;const one=()=>{const w=rand()*2-1;return k?(v=v*.985+w*.05)*2.4:w};
      for(let i=0;i<m;i++)pre[i]=one();for(let i=0;i<n;i++)d[i]=one();for(let i=0;i<m;i++)d[n-m+i]=d[n-m+i]*(1-i/m)+pre[i]*i/m}
    return b});
  function bed([k,type,f,q,g,gust],to){const s=ctx.createBufferSource(),w=ctx.createBiquadFilter(),v=ctx.createGain();s.buffer=noise[k];s.loop=true;s.playbackRate.value=R(.9,1.1);
    w.type=type;w.frequency.value=f;w.Q.value=q;v.gain.value=g;s.connect(w);w.connect(v);v.connect(to);s.start(T(),R(0,3));return{s,w,v,f,g,gust,at:0}}

  /* ---------- single sounds ---------- */
  function tone(to,type,f0,f1,t,len,g,up=.008){const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+len);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+up);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v);v.connect(to);o.start(t);o.stop(t+len+.02)}
  function puff(to,k,type,f,q,t,len,g,up=.004){const s=ctx.createBufferSource(),w=ctx.createBiquadFilter(),v=ctx.createGain();s.buffer=noise[k];w.type=type;w.frequency.value=f;w.Q.value=q;
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+up);v.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(w);w.connect(v);v.connect(to);s.start(t,R(0,3),len+.05)}
  function side(p,to){const s=ctx.createStereoPanner();s.pan.value=p;s.connect(to);return s}
  const CALL={
    bird(p,t){const f=R(2300,3900),n=2+rand()*4|0,g=R(.012,.035),up=rand()<.5?1.25:.8;for(let i=0;i<n;i++){const a=t+i*R(.11,.16);tone(p,'sine',f*R(.94,1.06),f*up,a,R(.06,.11),g,.015)}},
    gull(p,t){const n=2+rand()*3|0,w=ctx.createBiquadFilter();w.type='bandpass';w.frequency.value=1700;w.Q.value=1.4;w.connect(p);for(let i=0;i<n;i++){const a=t+i*.34;tone(w,'sawtooth',R(950,1080),R(690,760),a,.27,.03,.05)}},
    owl(p,t){tone(p,'sine',392,370,t,.34,.05,.07);tone(p,'sine',392,350,t+.52,.6,.055,.1)},
    frog(p,t){const w=ctx.createBiquadFilter();w.type='bandpass';w.frequency.value=520;w.Q.value=2;w.connect(p);for(let i=0;i<7;i++)tone(w,'square',150+i*3,140,t+i*.045,.035,.05)},
    cricket(p,t){const f=R(4100,4700);for(let i=0;i<3;i++)tone(p,'sine',f,f,t+i*.05,.035,.007,.01)},
    chime(p,t){const f=[523,587,659,784,880,1047][rand()*6|0];tone(p,'sine',f,f,t,2.6,.022,.012);tone(p,'sine',f*2.76,f*2.76,t,1.1,.006,.006)},
    ice(p,t){const f=R(1300,2100);tone(p,'sine',f,f*.98,t,1.4,.012,.004);tone(p,'sine',f*1.51,f*1.5,t+.05,.8,.007,.004)},
    page(p,t){for(let i=0;i<4;i++)puff(p,0,'bandpass',R(2200,4200),.8,t+i*R(.05,.09),.07,.035,.02)},
    drip(p,t){const f=R(800,1300);for(let i=0;i<3;i++)tone(p,'sine',f,f*1.6,t+i*.19,.07,.045/(1+i*1.6),.004)},
    crackle(p,t,g=1){const n=1+rand()*4|0;for(let i=0;i<n;i++)puff(p,0,'bandpass',R(1100,4200),1.5,t+R(0,.12),R(.012,.035),R(.03,.13)*g,.001)},
    rumble(p,t){puff(p,1,'lowpass',85,.7,t,R(2,3.5),.75,.9)},
  };
  const STEP={
    grass(t,g){puff(steps,0,'bandpass',R(1500,2300),.7,t,.1,.05*g,.02);puff(steps,1,'lowpass',240,.7,t,.07,.3*g)},
    dirt(t,g){puff(steps,1,'lowpass',R(500,700),.7,t,.08,.4*g);puff(steps,0,'bandpass',R(1900,2600),.8,t+.012,.06,.025*g,.01)},
    stone(t,g){puff(steps,0,'bandpass',R(1900,2700),1.3,t,.035,.08*g,.002);tone(steps,'sine',R(170,200),110,t,.05,.1*g,.003)},
    sand(t,g){puff(steps,0,'bandpass',R(2300,3100),.6,t,.14,.04*g,.04);puff(steps,1,'lowpass',200,.7,t,.07,.2*g)},
    snow(t,g){for(let i=0;i<4;i++)puff(steps,0,'bandpass',R(800,1700),1.4,t+i*.024,.035,.06*g,.006);puff(steps,1,'lowpass',260,.7,t,.09,.3*g)},
    wood(t,g){tone(steps,'sine',R(125,150),82,t,.09,.2*g,.003);puff(steps,1,'bandpass',620,1.2,t,.05,.3*g,.002)},
  };
  // a bell: a clear note with the higher tones real bells have
  function bell(to,f,t,len,g){tone(to,'sine',f,f,t,len,g,.004);tone(to,'sine',f*2.76,f*2.76,t,len*.42,g*.28,.002);tone(to,'sine',f*5.4,f*5.4,t,len*.16,g*.12,.001);tone(to,'triangle',f*.5,f*.5,t,len*.6,g*.3,.006)}
  const RISE=[587.3,740,880,1174.7];   // each hit at the workbench sounds a step higher
  const HIT={
    // the hammer on hot metal, a stitch through cloth, and a material landing on the bench. n: which hit it is
    forge(t,g,n){const f=1480+n*140;tone(steps,'triangle',210,85,t,.11,.2*g,.002);puff(steps,0,'bandpass',3200,1,t,.035,.2*g,.001);tone(steps,'sine',f,f,t,.5,.045*g,.001);tone(steps,'sine',f*1.51,f*1.5,t,.3,.028*g,.001);if(g>1)bell(steps,RISE[Math.min(n,3)],t+.02,.9,.05)},
    sew(t,g,n){puff(steps,0,'bandpass',2600,.9,t,.13,.05*g,.03);tone(steps,'triangle',300,190,t+.05,.06,.1*g,.003);if(g>1)bell(steps,RISE[Math.min(n,3)],t+.05,.7,.04)},
    // the bellows, higher as the metal gets hotter, and hot metal going into water
    blow(t,g,h){puff(steps,1,'lowpass',420+h*260,.7,t,.42,.3,.14);puff(steps,0,'bandpass',700+h*500,.8,t+.03,.36,.05,.12)},
    quench(t,g){puff(steps,1,'lowpass',500,.8,t,.16,.35*g,.005);puff(steps,0,'highpass',3000,.6,t+.02,g>1?1.5:.9,.11*g,.03);puff(steps,0,'bandpass',1800,.8,t+.05,.7,.06*g,.05);if(g>1)bell(steps,RISE[3],t+.05,1,.05)},
    // shears through cloth, a rub of the polishing cloth, and a pull on the thread. The last two climb with every tap
    snip(t,g,n){puff(steps,0,'highpass',3600,.8,t,.05,.1*g,.004);puff(steps,0,'bandpass',2100,1.2,t+.07,.05,.09*g,.004);if(n)tone(steps,'triangle',900,620,t+.1,.08,.09*g,.002)},
    pour(t,g,n){puff(steps,0,'lowpass',620,1.2,t,.42,.11*g,.12);puff(steps,0,'bandpass',1500,2,t+.05,.3,.03*g,.1);if(n)bell(steps,RISE[0],t+.05,.7,.04)},
    carve(t,g,n){puff(steps,0,'bandpass',3600,4,t,.13,.07*g,.02);if(g>1)bell(steps,RISE[n]||RISE[3],t+.05,.5,.05)},
    set(t,g,n){puff(steps,0,'bandpass',2600,3,t,.05,.05*g,.01);if(n){bell(steps,RISE[3],t+.02,.9,.05);bell(steps,RISE[1]*2,t+.07,.7,.03)}},
    fold(t,g,n){puff(steps,0,'bandpass',900,.7,t,.26,.07*g,.1);if(n)bell(steps,RISE[1],t+.03,.6,.035)},
    bend(t,g,n){tone(steps,'sawtooth',150,120,t,.3,.018*g,.06);tone(steps,'sine',420,380,t,.32,.05*g,.08);if(n)bell(steps,RISE[1],t+.03,.8,.045)},
    whet(t,g,n){puff(steps,0,'bandpass',3600+n*180,2.2,t,.2,.12*g,.03);bell(steps,900+n*60,t+.05,.4,.016*g)},
    rub(t,g,n){puff(steps,0,'bandpass',1500+n*160,.9,t,.16,.09*g,.05);bell(steps,520+n*70,t+.04,.35,.018*g)},
    tug(t,g,n){puff(steps,0,'bandpass',1900,1.1,t,.1,.05*g,.02);tone(steps,'triangle',210+n*28,300+n*34,t,.13,.12*g,.006)},
    lay(t,g,n){tone(steps,'triangle',150+n*22,95,t,.09,.15*g,.003);puff(steps,0,'bandpass',1300,.9,t,.05,.07*g,.002)},
    // a fire barrel: a deep thump, a burst of fire and splinters coming down
    blast(t,g){tone(steps,'sine',120,34,t,.7,.42*g,.003);puff(steps,1,'lowpass',420,.7,t,.9,.5*g,.004);puff(steps,0,'bandpass',1300,.6,t,.4,.2*g,.003);for(let i=0;i<6;i++)puff(steps,0,'bandpass',R(1800,3600),1,t+.25+i*R(.06,.1),.05,.05*g,.002)},
    // the alarm of a camp: two long low notes
    alarm(t,g){for(const[f,d]of[[147,0],[196,.42]])for(const[k,v]of[[1,.2],[2,.09],[3,.05]])tone(steps,'sawtooth',f*k*.98,f*k,t+d,d?1:.4,v*g*.5,.05)},
    chop(t,g){tone(steps,'triangle',R(205,235),120,t,.12,.24*g,.002);puff(steps,0,'bandpass',1500,1,t,.05,.16*g,.001);tone(steps,'sine',R(480,520),400,t,.05,.08*g,.002)},
    mine(t,g){const f=R(1750,2050);tone(steps,'sine',f,f,t,.32,.05*g,.001);tone(steps,'sine',f*1.47,f*1.47,t,.2,.03*g,.001);puff(steps,0,'bandpass',3000,1,t,.03,.16*g,.001);tone(steps,'triangle',180,90,t,.07,.16*g,.002)},
    // a wind chime (n: 0 to 3, 5 for the whole song), and what a student hears close to a hidden chest (n: how close, 0 to 1)
    chime(t,g,n){const N=[587.33,739.99,880,1174.66];if(n>3){N.forEach((f,i)=>bell(steps,f,t+.5+i*.16,1.8,.045));return}bell(steps,N[n],t,2.2,.07);bell(steps,N[n]*2.76,t,.7,.012)},
    // the singing shells of the coast (n: 0 to 4), and the sea that comes back over them
    shell(t,g,n){const f=[293.66,349.23,440,523.25,659.25][n]||440;bell(steps,f,t,1.5,.085);tone(steps,'sine',f/2,f/2,t,.9,.03,.03)},
    surf(t,g){puff(steps,1,'lowpass',700,.6,t,1.5,.34*g,.35);puff(steps,0,'bandpass',1500,.5,t+.2,1.2,.09*g,.3)},
    hum(t,g,n){const v=.006+.016*n;for(const f of[293.66,440])tone(steps,'sine',f,f,t,1.7,v,.5);bell(steps,1174.66,t+.55,1.1,v*.5)},
    // a shovel going into the ground: grit, and the weight of the earth under it. n: which one, a little deeper each time
    dig(t,g,n){puff(steps,0,'bandpass',R(1500,1900),.7,t,.16,.2*g,.004);puff(steps,1,'lowpass',520-n*30,.8,t+.02,.24,.3*g,.01);tone(steps,'triangle',150-n*8,70,t,.1,.14*g,.003);puff(steps,0,'bandpass',2600,.7,t+1.08,.22,.07*g,.05)},
    pick(t,g){for(let i=0;i<3;i++)puff(steps,0,'bandpass',R(2600,4200),.8,t+i*.05,.06,.045*g,.015)},
  };

  const rec={},ver=new URL(import.meta.url).search;
  for(const k in REC)fetch('audio/sfx/'+REC[k][0]+'.mp3'+ver).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).then(b=>{rec[k]=b}).catch(()=>{});
  // never twice the same: a little higher or lower each time
  function play(k,g){if(!rec[k]||g<.02)return;const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=rec[k];s.playbackRate.value=R(.93,1.07)*(REC[k][2]||1);v.gain.value=REC[k][1]*g;s.connect(v);v.connect(out);s.start(T())}

  /* ---------- the background: it stays well under the steps and calls ---------- */
  const BED=.42;  const beds={};let tail=0,land=null,sea=null,next=[],crack=0,level=0,open=false,seaK=0;
  function start(k){const d=LAND[k];if(!beds[k]){const v=ctx.createGain();v.gain.value=0;v.connect(air);beds[k]={v,L:null}}const b=beds[k];if(!b.L)b.L=d.bed.map(l=>bed(l,b.v));b.off=0;b.v.gain.setTargetAtTime(BED,T(),1);next=d.calls.map(c=>T()+R(.4,c[2]))}
  function gusts(b){for(const l of b.L)if(T()>l.at){const n=R(1.2,3.6);l.at=T()+n;const u=1+(R(-.75,.9))*l.gust;l.v.gain.setTargetAtTime(l.g*Math.max(.12,u),T(),n*.4);if(l.w.type==='bandpass')l.w.frequency.setTargetAtTime(l.f*(1+R(-.3,.4)*l.gust),T(),n*.5)}}
  return{ctx,
    // how loud, 0 to 1. The ear hears loudness in steps, so the middle of the slider is the middle for the ear
    volume(v){level=v*v;if(open)out.gain.setTargetAtTime(level,T(),.08)},
    get on(){return open&&level>0},
    show(v){if(v===open)return;open=v;out.gain.setTargetAtTime(v?level:0,T(),v?.5:tail>T()?.75:.12)},
    /* called a few times a second. place: a key of LAND. water: how near the sea is, 0 to 1. fire: the same for a fire */
    step({place,water=0,fire=0,inside=false}){
      if(!LAND[place])return;const t=T();
      if(place!==land){if(land){const b=beds[land];b.v.gain.setTargetAtTime(0,t,.9);b.off=t+6}land=place;start(place)}
      // a land left behind stops working once it has gone quiet
      for(const k in beds){const b=beds[k];if(b.L&&b.off&&t>b.off){for(const l of b.L)l.s.stop();b.L=null;b.v.gain.cancelScheduledValues(t);b.v.gain.value=0}else if(b.L)gusts(b)}
      const shut=inside?700:16000;if(shut!==air.to){air.to=shut;air.frequency.setTargetAtTime(shut,t,.25)}
      const d=LAND[place],w=place==='maze'?0:Math.max(water,d.sea||0)*(inside?.5:1);
      if(!sea&&w>.02){const v=ctx.createGain();v.gain.value=0;v.connect(air);sea={v,L:[bed([1,'lowpass',750,.4,.55,0],v),bed([0,'bandpass',2600,.4,.03,0],v)]}}
      // waves: a slow swell with a hiss that follows it
      if(sea){const p=t*.75+Math.sin(t*.21)*1.2,s=.5+.5*Math.sin(p),h=Math.max(0,Math.sin(p-.7));seaK+=(w-seaK)*.15;sea.v.gain.setTargetAtTime(seaK*BED*1.2,t,.3);sea.L[0].v.gain.setTargetAtTime(.2+.4*s*s,t,.3);sea.L[1].v.gain.setTargetAtTime(.004+.035*h*h*h,t,.3)}
      d.calls.forEach((c,i)=>{if(t<next[i])return;next[i]=t+R(c[1],c[2]);CALL[c[0]](side(R(-.8,.8),air),t+.02)});
      if(fire>.03&&t>crack){crack=t+R(.06,.45);CALL.crackle(steps,t+.02,fire*.6)}
    },
    foot(on,run,g=1){(STEP[on]||STEP.dirt)(T()+.005,(run?1.25:.85)*R(.8,1.1)*g)},
    landed(on){const t=T()+.005;puff(steps,1,'lowpass',160,.8,t,.16,.35);(STEP[on]||STEP.dirt)(t,1.5)},
    hop(){puff(steps,0,'bandpass',900,.7,T()+.005,.16,.02,.06)},
    hit(job,good,n=0){if(REC[job])play(job,n);else if(HIT[job])HIT[job](T()+.005,good?1.25:.9,n)},
    /* a finished piece: light gathers for .55 s, then it rings out. r: 0 common to 3 legendary, more notes and a longer end each time.
       The notes are D, F sharp and A, which fit the songs. It may ring on for a while after the world is covered by the card */
    made(r){const t=T()+.02,b=t+.55,D=293.66;tail=b+2.6;out.gain.cancelScheduledValues(T());out.gain.setTargetAtTime(level,T(),.03);
      puff(steps,0,'bandpass',2400,1.2,t,.6,.05,.5);tone(steps,'sine',D,D*2,t,.56,.05,.45);for(let i=0;i<6;i++)tone(steps,'sine',D*[2,2.52,3,4,5.04,6][i],D*[2,2.52,3,4,5.04,6][i],t+.08*i,.16,.012+.003*i,.01);
      tone(steps,'sine',110,48,b,.5,.22,.004);puff(steps,0,'highpass',5200,.6,b,.8,.035,.004);
      for(const k of[1,1.5,2])tone(steps,'triangle',D*k,D*k,b,1.5+r*.3,.03,.012);
      const N=[2,2.52,3,4,5.04,6,8].slice(0,4+r);N.forEach((k,i)=>bell(side((i%2?.35:-.35),steps),D*k,b+i*.085,1.5+r*.25,.052-i*.0035));
      if(r>1)for(const k of[4,5.04,6])bell(steps,D*k,b+.95,2,.036);
      for(let i=0;i<8+r*5;i++){const f=D*[8,10.08,12,16][rand()*4|0];tone(side(R(-.7,.7),steps),'sine',f,f,b+.15+rand()*(1+r*.3),.22,.011,.004)}},
    get tail(){return Math.max(0,tail-T())},
    arrive(){const t=T()+.05,p=steps;tone(p,'sine',523,523,t,1.3,.05,.02);tone(p,'sine',784,784,t+.17,1.7,.05,.02);tone(p,'sine',1047,1047,t+.34,1.9,.03,.02)},
  }}

/* Ties the sound to the world. W tells where the student is and what is around:
   me, model() the student's figure, place(), ground(), water(), fires() a list of [x,z], inside() */
export function worldSound(W){
  let S=null,vol=0,shown=true,t=0,reg=null,slow=0,air=false,wet=0,foot=null,walked=0;
  const gone=new AbortController();addEventListener('pagehide',()=>gone.abort());
  // browsers only allow sound after the first key or tap
  const wake=()=>{if(!vol)return;if(!S){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{S=makeSound(new C({latencyHint:'interactive'}))}catch(e){return}S.volume(vol)}live()};
  // asleep, it costs nothing at all
  const live=()=>{if(!S)return;clearTimeout(slow);const on=shown&&!document.hidden&&vol>0;S.show(on);if(on){if(S.ctx.state!=='running')S.ctx.resume().catch(()=>{})}else slow=setTimeout(()=>S.ctx.suspend().catch(()=>{}),900+S.tail*1000)};
  for(const w of[window,window.parent])try{for(const e of['pointerdown','keydown'])w.addEventListener(e,wake,{capture:true,passive:true,signal:gone.signal})}catch(e){}
  document.addEventListener('visibilitychange',live);
  // a step sounds when a foot has swung all the way forward
  function feet(spd,run){const M=W.model();if(!M)return;if(!foot||foot.M!==M){foot={M,f:[]};M.piv.traverse(o=>{if(o.isBone&&/^(Left|Right)Foot$/.test(o.name))foot.f.push({b:o,d:0,v:0,at:0})})}
    const me=W.me,s=Math.sin(me.yaw||0),c=Math.cos(me.yaw||0),now=S.ctx.currentTime;
    for(const f of foot.f){const e=f.b.matrixWorld.elements,o=M.piv.matrixWorld.elements,d=(e[12]-o[12])*s+(e[14]-o[14])*c,v=d-f.d;if(f.v>0&&v<=0&&d>.05&&spd>.8&&!me.jy&&now-f.at>.22){f.at=now;walked++;S.foot(W.ground(),run)}f.d=d;if(v)f.v=v}}
  return{
    set(v){vol=Math.max(0,Math.min(1,+v||0));if(S){S.volume(vol);live()}},
    show(v){shown=!!v;live()},
    hit(j,g,n){if(S&&S.on)S.hit(j,g,n)},
    made(r){if(S&&S.on)S.made(r)},
    get state(){return{vol,shown,made:!!S,on:!!S&&S.on,ctx:S&&S.ctx.state,walked,wet,reg}},
    frame(dt,spd,run){if(!S||!S.on||S.ctx.state!=='running')return;const me=W.me;feet(spd,run);
      if(me.jy>0&&!air){air=true;S.hop()}else if(!me.jy&&air){air=false;S.landed(W.ground())}
      if((t-=dt)>0)return;t=.2;const place=W.place();if(!place)return;
      if(reg&&place!==reg&&place!=='maze'&&reg!=='maze')S.arrive();reg=place;
      wet=W.water();let fire=0;for(const[x,z]of W.fires()){const d=Math.hypot(x-me.x,z-me.z);if(d<14)fire=Math.max(fire,(1-d/14)**2)}
      S.step({place,water:wet,fire,inside:W.inside()})}}}
