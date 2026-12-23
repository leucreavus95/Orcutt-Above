/* The sounds of a Realm battle: swings, spells, hits, heals, shields, a fall, the next wave, a win and a loss.
   They are made here from noise and tones, like the world's sounds (realm-sound.js), except the real recordings in
   RL_SFX_FILE (Albert picks them). Until a recording has arrived, or if it can't be loaded, the made one plays.
   They follow the speaker button, the Sound slider and the teacher's switch (rlSoundNow in realm-menu.js).

   Where they start:
   - rlSfxEvent: rlbPlay (realm-battle.js) calls it for everything that happens in a turn, at the moment it is shown.
   - rlSfxMove: a 3D fighter starts a skill whose strike comes `lead` seconds later (strike in realm-fig3d.js).
   - rlSfxEnd: the battle is over (rlbEnd in realm-ui.js).

   What a fighter's magic sounds like: SFX_KIND for champions (a new one gets a word there) and a few monsters; other monsters by their element.
   Tuned notes are all D, E and A, because both of the Realm's songs are in D. */
const SFX_KIND={};
for(const[k,who]of Object.entries({
  fire:'fox wick phx med chain sal',water:'turtle ray crab marsh',ice:'ice frowl glass',wind:'bow lance jack crane',light:'star deer flag',dark:'moth raven bas sab m:arbiter m:wraith',
  bolt:'lynx thun',earth:'ram mole boar tort bug pan m:golem',leaf:'tree shroom herb stag beav m:treant m:papergolem',bell:'bell drum'}))for(const w of who.split(' '))SFX_KIND[w]=k;
/* Real recordings: audio/sfx/<f>.mp3. The key is the sound's name, alone or with whose or which magic it is: 'swing:crane' (one champion,
   by id), 'shot:phx.1' (only that champion's first skill), 'hit:fire' (one kind of magic), 'heal' (everyone). The closest match wins, and 0 keeps
   the made sound. at: the second in the file that meets the blow,
   for swings and for spells as they leave the hand; without it the sound starts at once. g: how loud. again: seconds after the first shot when the next ones leave.
   of: the blow comes at this part of the wind-up, not at its end. jumps: the skill sounds it itself, once for each jump of a chain (rlSfxShot). Files come from sounds/tools/addsound.py, trimmed and even in loudness */
const RL_SFX_FILE={
  'swing:crane':{f:'wind-slash',at:.15,g:.8},
  'shot:light':{f:'holy-light',at:.35,g:.6},
  'shot:dark':{f:'dark-bolt',g:.8},
  'shot:fire':{f:'fire-burst',at:.2,g:.8},
  'swing:fox':{f:'flame-slash',at:.08,g:.8},'shot:fox.2':{f:'flame-bolt',g:.8},'hit:fox.2':{f:'flame-hit',g:.9},   // Ren's fireball bursts where it lands
  'shot:bolt':{f:'lightning-bolt',g:.8},
  'charge:lynx.2':{f:'static-wind',at:.55,g:.9},'shot:lynx.2':{f:'chain-zap',g:1.35,jumps:1},   // Voltan: static while the arcs run between his fists, then a zap for each jump
  'swing:thun.1':{f:'hammer-shock',at:-.03,g:.9},   // the hammer lands, then the lightning
  'shot:ice':{f:'ice-burst',at:.1,g:.8},'shot:ice.2':{f:'ice-lance',g:.85,again:[.52,1.04]},'hit:ice.2':{f:'ice-hit',g:.8},   // Arlo's lances, a throw and a hit for each
  'shot:bell.1':{f:'bell-pulse',g:1.25},'hit:bell.1':{f:'bell-toll',g:1.1},   // Chime's Soundwave: a low strike for each ring, and a long toll as they hit
  'shot:water':{f:'water-burst',g:.8},
  'charge:turtle.2':{f:'whirlpool',at:1.6,g:.8},   // while Kai spins
  'shot:phx.1':{f:'arrow-shot',g:.8},'hit:phx.1':{f:'arrow-hit',g:.9},   // the arrow leaves the bow, and lands
  'shot:glass':0,   // Lysa counts as ice, but throws glass
};
const rlSfxFile=(n,o)=>RL_SFX_FILE[[n+':'+o.who+'.'+o.sk,n+':'+o.who,n+':'+o.kind,n].find(k=>k in RL_SFX_FILE)];
const RL_SFX_GAIN=1.6;   // everything together, with the slider all the way up

function makeBattleSound(ctx,rand=Math.random){
  const R=(a,b)=>a+rand()*(b-a),out=ctx.createGain(),mix=ctx.createDynamicsCompressor(),top=ctx.createDynamicsCompressor();out.gain.value=0;
  // mix evens out a crowd of sounds; top keeps the loudest blow clean with the slider all the way up
  mix.threshold.value=-16;mix.ratio.value=4;mix.attack.value=.004;mix.release.value=.16;top.threshold.value=-5;top.knee.value=2;top.ratio.value=20;top.attack.value=.001;top.release.value=.1;mix.connect(out);out.connect(top);top.connect(ctx.destination);
  // two seconds of hiss (0) and of rumble (1)
  const noise=[0,1].map(k=>{const b=ctx.createBuffer(1,ctx.sampleRate*2|0,ctx.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){const w=rand()*2-1;d[i]=k?(v=v*.985+w*.05)*2.4:w}return b});
  const env=(v,t,len,g,up)=>{v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,g),t+up);v.gain.exponentialRampToValueAtTime(.0001,t+Math.max(len,up+.01))};
  function tone(to,type,f0,f1,t,len,g,up=.005){const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+len);env(v,t,len,g,up);o.connect(v);v.connect(to);o.start(t);o.stop(t+len+.03)}
  // noise through a filter that may glide from f0 to f1
  function puff(to,k,type,f0,f1,q,t,len,g,up=.004){const s=ctx.createBufferSource(),w=ctx.createBiquadFilter(),v=ctx.createGain();s.buffer=noise[k];s.loop=true;w.type=type;w.frequency.setValueAtTime(f0,t);if(f1!==f0)w.frequency.exponentialRampToValueAtTime(f1,t+len);w.Q.value=q;env(v,t,len,g,up);s.connect(w);w.connect(v);v.connect(to);s.start(t,R(0,1.9));s.stop(t+len+.03)}
  const bits=(to,n,t,over,f0,f1,g,len=.03)=>{for(let i=0;i<n;i++)puff(to,0,'bandpass',R(f0,f1),900,1.6,t+R(0,over),R(len*.5,len*1.4),R(.4,1)*g,.001)};
  const notes=(to,list,t,step,len,g,type='sine')=>list.forEach((f,i)=>{tone(to,type,f,f,t+i*step,len,g,.008);tone(to,'sine',f*2,f*2,t+i*step,len*.5,g*.3,.006)});

  // gathering: the wind-up of a spell, `len` seconds until it leaves
  const CHARGE={
    fire(p,t,l,g){puff(p,0,'bandpass',500,1900,.8,t,l+.05,.10*g,l*.9);puff(p,1,'lowpass',160,520,.7,t,l+.05,.5*g,l*.9)},
    water(p,t,l,g){puff(p,0,'lowpass',300,1300,1,t,l+.05,.09*g,l*.9);for(let i=0;i<5;i++)tone(p,'sine',R(260,420),R(560,900),t+l*i/5,.09,.05*g,.02)},
    // frost creaking and crackling, all noise: short gliding tones up here sound like birds (Albert)
    ice(p,t,l,g){bits(p,9,t,l,1800,5200,.05*g,.035);puff(p,0,'highpass',3800,5200,.6,t,l+.05,.035*g,l*.9)},
    wind(p,t,l,g){puff(p,0,'bandpass',380,1500,1.6,t,l+.05,.17*g,l*.9)},
    light(p,t,l,g){[587,880,1319].forEach((f,i)=>tone(p,'sine',f*.94,f,t+i*l*.2,l*(1-i*.2)+.12,.035*g,l*.5));puff(p,0,'highpass',5000,7000,.6,t,l+.05,.02*g,l*.9)},
    dark(p,t,l,g){tone(p,'triangle',58,92,t,l+.08,.26*g,l*.85);tone(p,'triangle',61,98,t,l+.08,.2*g,l*.85);puff(p,1,'bandpass',240,700,2,t,l+.05,.4*g,l*.9)},
    bolt(p,t,l,g){for(let i=0;i<7;i++)puff(p,0,'highpass',R(2200,4200),1800,1,t+l*(.15+.85*i/7)+R(-.02,.02),.025,.09*g*(.4+i/9),.001);tone(p,'sawtooth',73,110,t,l+.04,.045*g,l*.8)},
    earth(p,t,l,g){puff(p,1,'lowpass',110,260,.8,t,l+.05,.85*g,l*.8);bits(p,5,t+l*.3,l*.7,500,1200,.06*g)},
    leaf(p,t,l,g){for(let i=0;i<5;i++)puff(p,0,'bandpass',R(1800,3600),R(1800,3600),.9,t+l*i/5,.11,.055*g,.04);puff(p,1,'lowpass',180,320,.8,t,l+.05,.35*g,l*.8)},
    bell(p,t,l,g){tone(p,'sine',440,440,t,l+.3,.05*g,l*.6);tone(p,'sine',1214,1214,t+l*.3,l*.7+.2,.018*g,l*.4)},
  };
  // the spell leaves the hand and flies
  const SHOT={
    fire(p,t,g){puff(p,0,'bandpass',1700,480,.7,t,.42,.2*g,.02);puff(p,1,'lowpass',620,200,.7,t,.4,.75*g,.02)},
    water(p,t,g){puff(p,0,'lowpass',2200,500,1.2,t,.45,.17*g,.05);tone(p,'sine',330,520,t,.2,.07*g,.02)},
    ice(p,t,g){puff(p,0,'highpass',6000,3000,.7,t,.28,.07*g,.01);for(const f of[2093,2794,3520])tone(p,'sine',f,f*.99,t+R(0,.04),.35,.022*g,.002)},
    wind(p,t,g){puff(p,0,'bandpass',1900,480,1.3,t,.45,.3*g,.06)},
    light(p,t,g){for(const f of[880,1175,1760])tone(p,'sine',f,f,t,.55,.04*g,.004);puff(p,0,'highpass',6000,4000,.6,t,.25,.035*g,.01)},
    dark(p,t,g){tone(p,'triangle',170,62,t,.45,.26*g,.01);puff(p,1,'bandpass',900,260,1.5,t,.45,.6*g,.02)},
    bolt(p,t,g){puff(p,0,'highpass',3200,900,.7,t,.13,.26*g,.001);tone(p,'sawtooth',210,60,t,.22,.10*g,.002)},
    earth(p,t,g){puff(p,1,'lowpass',420,120,.8,t,.35,1*g,.01);bits(p,6,t,.2,450,1300,.12*g)},
    leaf(p,t,g){puff(p,0,'bandpass',3000,1200,.8,t,.3,.13*g,.03);tone(p,'triangle',196,130,t,.12,.12*g,.003)},
    bell(p,t,g){const f=587;[[1,.09,1.1],[2.76,.035,.6],[5.4,.014,.3]].forEach(([k,v,l])=>tone(p,'sine',f*k,f*k,t,l,v*g,.002))},
  };
  // and lands: this goes on top of the blow itself
  const LAND={
    fire(p,t,g){puff(p,1,'lowpass',1100,180,.7,t,.45,1*g);puff(p,0,'bandpass',1500,600,.6,t,.35,.12*g);bits(p,6,t+.05,.35,1300,3800,.09*g)},
    water(p,t,g){puff(p,0,'lowpass',2600,500,.8,t,.35,.2*g);for(let i=0;i<4;i++)tone(p,'sine',R(420,700),R(800,1300),t+.05+i*R(.04,.07),.06,.05*g,.008)},
    ice(p,t,g){bits(p,10,t,.16,2400,6500,.1*g,.045);puff(p,0,'highpass',4500,3000,.7,t,.12,.12*g,.001)},
    wind(p,t,g){puff(p,0,'bandpass',900,2600,1.1,t,.22,.17*g,.02);puff(p,0,'bandpass',2200,500,1.2,t+.09,.3,.12*g,.03)},
    light(p,t,g){for(const f of[1175,1760,2349])tone(p,'sine',f,f,t,.6,.035*g,.002);puff(p,0,'highpass',5000,3500,.6,t,.16,.07*g,.001)},
    dark(p,t,g){tone(p,'triangle',120,41,t,.5,.32*g,.003);puff(p,1,'bandpass',520,160,1.6,t,.5,.6*g,.01)},
    bolt(p,t,g){puff(p,0,'highpass',2600,1100,.6,t,.07,.32*g,.001);bits(p,5,t+.03,.2,2400,5200,.12*g,.018);puff(p,1,'lowpass',260,70,.7,t+.03,.6,.9*g,.02)},
    earth(p,t,g){puff(p,1,'lowpass',240,70,.9,t,.4,1.3*g);bits(p,8,t+.03,.3,380,1500,.14*g,.04)},
    leaf(p,t,g){tone(p,'triangle',230,120,t,.13,.18*g,.002);for(let i=0;i<4;i++)puff(p,0,'bandpass',R(2000,4000),1500,.8,t+i*.045,.07,.06*g,.01)},
    bell(p,t,g){[[784*.75,.08,.8],[1623,.035,.45],[3170,.015,.25]].forEach(([f,v,l])=>tone(p,'sine',f,f,t,l,v*g,.001))},
  };
  const S={
    charge:(p,t,o)=>CHARGE[o.kind](p,t,o.len,o.g),
    shot:(p,t,o)=>SHOT[o.kind](p,t,o.g),
    // a weapon, claw or tail cutting the air, loudest just before it meets something
    swing(p,t,{len=.22,g=1}){const l=Math.min(.34,len);puff(p,0,'bandpass',420,1700,1.1,t+len-l,l+.09,.2*g,l*.85);puff(p,1,'lowpass',200,420,.8,t+len-l,l+.07,.4*g,l*.85)},
    hit(p,t,{kind,g=1,crit,weak}){const b=weak?.85:1;
      tone(p,'sine',weak?150:190,62,t,.15,.36*g*b,.002);tone(p,'triangle',weak?240:330,110,t,.08,.2*g*b,.002);puff(p,1,'lowpass',weak?700:1100,200,.7,t,.12,.9*g*b,.002);if(!weak)puff(p,0,'bandpass',1900,1000,.7,t,.07,.34*g,.001);
      if(kind)LAND[kind](p,t+.01,g*b*(crit?1.15:.85));
      if(crit){tone(p,'sine',98,36,t,.42,.5*g,.003);puff(p,0,'bandpass',3400,1500,.7,t,.09,.3*g,.001);for(const f of[1175,1760,2637])tone(p,'triangle',f,f,t,.32,.03*g,.001)}},
    dot(p,t,{kind,g=1}){if(kind==='leaf')for(let i=0;i<3;i++)tone(p,'sine',R(190,280),R(330,460),t+i*.07,.07,.09*g,.015);else{puff(p,0,'bandpass',2600,1500,.7,t,.3,.06*g,.03);bits(p,4,t,.25,1500,4000,.06*g)}},
    heal(p,t,{g=1}){notes(p,[587,880,1175],t,.075,.55,.075*g);puff(p,0,'highpass',6000,7500,.6,t,.4,.012*g,.15)},
    revive(p,t,{g=1}){notes(p,[294,440,587,880,1175],t,.09,.9,.075*g);puff(p,0,'highpass',4000,7500,.6,t,.8,.02*g,.4)},
    buff(p,t,{g=1}){notes(p,[587,880],t,.08,.28,.05*g,'triangle')},
    debuff(p,t,{g=1}){tone(p,'triangle',330,311,t,.16,.11*g,.006);tone(p,'triangle',220,196,t+.1,.28,.13*g,.006)},
    shield(p,t,{g=1}){tone(p,'sine',294,294,t,.7,.10*g,.05);tone(p,'sine',440,440,t+.03,.65,.07*g,.05);tone(p,'sine',1760,1760,t+.02,.4,.018*g,.01);puff(p,0,'bandpass',1200,3200,1.4,t,.3,.05*g,.1)},
    stun(p,t,{g=1}){for(let i=0;i<4;i++)tone(p,'sine',i%2?880:988,i%2?830:940,t+i*.085,.11,.05*g,.012)},
    block(p,t,{g=1}){tone(p,'triangle',622,600,t,.22,.10*g,.001);tone(p,'sine',1480,1470,t,.3,.04*g,.001);puff(p,1,'lowpass',700,200,.8,t,.09,.7*g,.002)},
    miss(p,t,{g=1}){puff(p,0,'bandpass',1500,500,1,t,.22,.13*g,.05)},
    // an enemy breaks up into dust; a champion goes down with a heavier, lower sound
    die(p,t,{g=1,own}){tone(p,'triangle',own?196:260,own?49:55,t,own?.75:.5,.26*g,.008);puff(p,1,'lowpass',own?420:800,90,.8,t+.05,.6,1*g,.02);if(!own)puff(p,0,'bandpass',3200,900,.6,t+.08,.5,.06*g,.08);else tone(p,'sine',73,55,t+.28,.6,.3*g,.02)},
    ready(p,t,{g=1}){notes(p,[587,659,880],t,.06,.4,.05*g,'triangle')},
    // a champion's strongest move, with its name across the screen
    big(p,t,{g=1}){tone(p,'sine',55,110,t,.5,.4*g,.35);puff(p,0,'bandpass',300,2600,1,t,.5,.12*g,.42);tone(p,'triangle',293.7,293.7,t+.05,.5,.05*g,.3);tone(p,'triangle',440,440,t+.05,.5,.04*g,.3)},
    // the enemy warns that its big move is next
    warn(p,t,{g=1}){for(const a of[0,.24]){tone(p,'triangle',147,139,t+a,.2,.2*g,.01);tone(p,'sine',73,70,t+a,.22,.3*g,.01)}},
    // a harbor bell: struck twice, slow to fade
    toll(p,t,{g=1}){for(const[a,v]of[[0,1],[.62,.75]])for(const[k,w,l]of[[.5,.05,2.4],[1,.085,2],[1.19,.03,1.4],[2.01,.04,1.1],[2.74,.02,.7],[5.4,.008,.25]])tone(p,'sine',311*k,311*k,t+a,l,w*v*g,.003)},
    wave(p,t,{g=1}){for(const[a,v]of[[0,.7],[.2,.7],[.4,1]]){tone(p,'sine',118,50,t+a,.32,.5*g*v,.003);puff(p,1,'lowpass',420,110,.8,t+a,.16,.9*g*v,.002)}for(const f of[147,220])tone(p,'triangle',f,f,t+.4,.8,.12*g,.04)},
    win(p,t,{g=1}){[[0,[440]],[.14,[440]],[.28,[587]],[.5,[659]],[.72,[587,880,1175]]].forEach(([a,fs],i)=>fs.forEach(f=>{const l=i===4?1.7:.3;tone(p,'triangle',f,f,t+a,l,.13*g/Math.sqrt(fs.length),.012);tone(p,'triangle',f*1.004,f*1.004,t+a,l,.07*g/Math.sqrt(fs.length),.012);tone(p,'sine',f*2,f*2,t+a,l*.5,.03*g,.008)}));
      tone(p,'sine',147,147,t+.72,1.5,.16*g,.02);puff(p,0,'highpass',4500,7000,.6,t+.72,1.1,.035*g,.02);for(let i=0;i<7;i++)tone(p,'sine',[1175,1319,1760,2349][rand()*4|0],1175,t+1+i*.1,.25,.014*g,.006)},
    lose(p,t,{g=1}){[[0,440,.45],[.32,349.2,.45],[.64,329.6,.5],[1,293.7,1.5]].forEach(([a,f,l])=>{tone(p,'triangle',f,f,t+a,l,.13*g,.03);tone(p,'sine',f/2,f/2,t+a,l,.12*g,.03)});tone(p,'sine',73.4,73.4,t+1,1.6,.22*g,.05)},
  };
  // evened out by measuring how loud each one is to the ear: blows on top, small signs under them
  const LOUD={big:1.4,buff:1.3,debuff:1.6,dot:1.9,miss:1.8,stun:1.9,warn:2.1,wave:1.3,win:.85,lose:1.9,ready:1.3,shield:1.2,block:1.2};
  const buf={};   // the recordings that have arrived
  function real(p,t,q,o){const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=buf[q.f];v.gain.value=(q.g||1)*(o.g||1);s.connect(v);v.connect(p);const late=q.at?t+(o.len||0)*(q.of||1)-q.at:t,skip=Math.max(0,t-late);s.start(Math.max(t,late),skip)}
  return{ctx,out,buf,names:Object.keys(S),kinds:Object.keys(LAND),
    volume(v){out.gain.setTargetAtTime(v*v*RL_SFX_GAIN,ctx.currentTime,.02)},
    play(n,o={},t=ctx.currentTime+.005){const p=ctx.createStereoPanner();p.pan.value=o.pan||0;p.connect(mix);const q=rlSfxFile(n,o);if(q&&buf[q.f])return real(p,t,q,o);S[n](p,t,{...o,g:(o.g||1)*(LOUD[n]||1)})}};
}

/* ---------- in a battle ---------- */
const RLBS={S:null,got:{},nap:0,last:{},n:0,since:0,el:null,by:null};
// fetches the recordings this battle can need: the ones for everybody, and those of the champions and magic on the field
function rlSfxLoad(){const s=RLBS.S,b=rlUI().b;if(!s||!b||!b.B||RLBS.of===b)return;RLBS.of=b;const all=b.B.all(),has=new Set(all.flatMap(u=>[u.id,rlSfxKind(u)])),ver=((document.querySelector('script[src*="realm-battlesound"]')||{}).src||'').split('?')[1]||'';
  for(const[k,q]of Object.entries(RL_SFX_FILE)){if(!q)continue;const w=(k.split(':')[1]||'').split('.')[0];if(RLBS.got[q.f]||w&&!has.has(w))continue;RLBS.got[q.f]=1;
    fetch('audio/sfx/'+q.f+'.mp3?'+ver).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>s.ctx.decodeAudioData(a)).then(d=>{s.buf[q.f]=d}).catch(()=>{RLBS.got[q.f]=0})}}
// ready to play right now? Browsers only allow sound after the first key or tap, and by a battle there has always been one
function rlSfxOn(){const v=typeof rlSoundNow==='function'?rlSoundNow():0;if(!v||document.hidden)return null;
  if(!RLBS.S){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    try{let c;try{c=new C({latencyHint:'interactive',sampleRate:32000})}catch(e){c=new C()}RLBS.S=makeBattleSound(c);RLBS.S.out.gain.value=v*v*RL_SFX_GAIN}catch(e){return null}}
  const c=RLBS.S.ctx;if(c.state!=='running')c.resume().catch(()=>{});RLBS.S.volume(v);rlSfxLoad();
  // the audio engine sleeps once the battle is over
  clearTimeout(RLBS.nap);const nap=()=>{RLBS.nap=setTimeout(()=>rlUI().b?nap():c.suspend().catch(()=>{}),6000)};nap();return RLBS.S}
// the same sound twice in a moment is one sound, and a crowd of them stays a few: an area skill hits everyone at once
// and a sign that comes up over one ally after another sounds once for the whole team
const SFX_TEAM={shield:900,buff:700,debuff:700,heal:500,block:350,stun:500};
// a skill with a recording is heard by itself: none of the made sounds plays under it (Albert)
const SFX_UNDER=new Set(['charge','shot','swing','hit','big','block','buff','debuff','shield','heal','stun','miss']);
const rlSfxReal=(n,o)=>{const q=rlSfxFile(n,o);return !!(q&&RLBS.S&&RLBS.S.buf[q.f])};
function rlSfx(n,o={},wait=0){if(RLBS.only&&SFX_UNDER.has(n)&&!rlSfxReal(n,o))return;const now=performance.now()+wait*1000,key=n+(o.kind||''),was=now-(RLBS.last[key]||-1e9);if(was<45)return;if(SFX_TEAM[n]&&was<SFX_TEAM[n]/vSp()){RLBS.last[key]=now;return}if(now-RLBS.since>70){RLBS.since=now;RLBS.n=0}if(RLBS.n>=4)return;
  const s=rlSfxOn();if(!s)return;RLBS.last[key]=now;RLBS.n++;try{s.play(n,o,s.ctx.currentTime+.005+wait)}catch(e){}}
// a light Drake still breathes fire (Albert), and a light Specter's claws are no holy light
const rlSfxKind=u=>u.kind!=='hero'&&u.id==='drake'&&u.el==='light'?'fire':u.kind!=='hero'&&u.id==='specter'?'dark':SFX_KIND[u.kind==='hero'?u.id:'m:'+u.id]||(u.kind==='hero'?'light':u.el==='water'&&u.side&&typeof rlFoeReg==='function'&&rlFoeReg(u.el)==='s'?'ice':u.el);
function rlSfxPan(uid){const p=typeof rlbPt==='function'&&rlbPt(uid);return p&&VFX.W?Math.max(-.6,Math.min(.6,(p.x/VFX.W-.5)*1.3)):0}
const rlSfxUnit=uid=>{const b=rlUI().b;return b&&b.B.find(+uid)};
function rlSfxMove(uid,k,lead){const u=rlSfxUnit(uid);if(!u||!u.sk[k])return;const s=u.sk[k],sp=vSp(),l=Math.max(.06,lead/sp),pan=rlSfxPan(uid),ring=document.querySelector(`#rlu-${CSS.escape(uid)} .rlb-ring`),foe=s.tg==='e1'||s.tg==='eA';
  // someone who ran up to the enemy swings; everyone else casts from where they stand
  if(foe&&ring&&ring.style.visibility==='hidden'&&s.tg==='e1'){const o={len:l,pan,who:u.id,sk:k+1};RLBS.only=RLBS.only||rlSfxReal('swing',o);return rlSfx('swing',o)}
  const kind=rlSfxKind(u);rlSfx('charge',{kind,who:u.id,sk:k+1,len:l,pan,g:foe?1:.7});if(foe){const o={kind,who:u.id,sk:k+1,pan,g:.8};const q=rlSfxReal('shot',o)?rlSfxFile('shot',o):{};if(!q.jumps)for(const a of[0,...(q.again||[])])rlSfx('shot',o,l+a/sp)}}
function rlSfxShot(u,k){const o={kind:rlSfxKind(u),who:u.id,sk:k+1,pan:rlSfxPan(u.uid),g:.8};if(rlSfxReal('shot',o))rlSfx('shot',o)}
const SFX_FX={shield:'shield',bulwark:'shield',guard:'shield',ward:'shield',rime:'shield',stun:'stun',daze:'stun',drowsy:'stun',taunt:'debuff'};
const SFX_EV={heal:'heal',revive:'revive',reborn:'revive',held:'shield',ready:'ready',counter:'buff',again:'buff',skip:'stun',doze:'stun',miss:'miss',lost:'miss',resist:'block',guarded:'block',cleanse:'buff',strip:'debuff',rope:'debuff',bound:'debuff',tempo:'buff',wave:'wave'};
const SFX_BURST={toxic:'dark',rift:'light',zap:'bolt',frozen:'ice',det:'fire',iced:'ice'};
function rlSfxEvent(e,B){const pan=e.u?rlSfxPan(e.u):0;
  if(e.k==='act'){const u=B.find(e.u),s=u.sk[e.s],foe=s.tg==='e1'||s.tg==='eA';RLBS.el=foe&&s.m>0?rlSfxKind(u):null;RLBS.who=u.id;RLBS.t=e.t;RLBS.sk=e.s+1;RLBS.melee=foe&&s.tg==='e1'&&e.s===0&&rlbMelee(u,e.s);
    const o={kind:rlSfxKind(u),who:u.id,sk:e.s+1};rlSfxOn();RLBS.only=(RLBS.melee?['swing','hit']:foe?['charge','shot','hit']:['charge']).some(n=>rlSfxReal(n,o))||!foe&&s.fx.some(f=>{const n=/^heal/.test(f[0])?'heal':SFX_FX[f[0]];return n==='heal'||n==='shield'?rlSfxReal(n,o):false});
    if(e.s===(u.tale?3:2)&&!STILL)rlSfx('big',{g:u.side?.8:1});
    // a fighter without a 3D figure on the field, or a battle without movement: nothing will call rlSfxMove
    if(STILL||!window.RlFig3d||!RlFig3d.has(e.u))rlSfx(RLBS.melee?'swing':'shot',{kind:rlSfxKind(u),who:u.id,sk:e.s+1,pan,len:.2,g:.8},e.s===2&&!STILL?.38/vSp():0);return}
  if(e.k==='hit'){if(e.dot){const u=B.find(e.u);return rlSfx('dot',{kind:u&&u.fx.some(f=>f.k==='poison')?'leaf':'fire',pan})}
    return rlSfx('hit',{kind:RLBS.el,who:RLBS.who,sk:RLBS.sk,crit:e.crit,weak:e.adv<0,pan,g:RLBS.melee?1:.9})}
  if(e.k==='fx'){if(e.f==='windup')return rlSfx('warn',{pan});if(e.f==='freeze')return rlSfx('hit',{kind:'ice',weak:1,pan,g:.7});return rlSfx(SFX_FX[e.f]||(RL_FX[e.f]&&RL_FX[e.f].buff?'buff':'debuff'),{pan})}
  if(e.k==='atb')return rlSfx(e.v>0?'buff':'debuff',{pan,g:.7});
  if(e.k==='die'){const u=B.find(e.u);return rlSfx('die',{pan,own:u&&!u.side})}
  if(SFX_BURST[e.k])return rlSfx('hit',{kind:SFX_BURST[e.k],crit:e.k!=='iced',weak:e.k==='iced',pan});
  if(SFX_EV[e.k])rlSfx(SFX_EV[e.k],{pan},e.k==='wave'&&!STILL?.52/vSp():0)}
function rlSfxEnd(won){rlSfx(won?'win':'lose',{},.15)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RLBS.S)RLBS.S.ctx.suspend().catch(()=>{})});
