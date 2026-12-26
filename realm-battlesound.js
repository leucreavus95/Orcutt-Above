/* The sounds of a Realm battle: swings, spells, hits, heals, shields, a fall, the next wave, a win and a loss.
   They are made here from noise and tones, like the world's sounds (realm-sound.js), except the real recordings in
   RL_SFX_FILE (Albert picks them). Until a recording has arrived, or if it can't be loaded, the made one plays.
   They follow the speaker button, the Sound slider and the teacher's switch (rlSoundNow in realm-menu.js).

   Where they start:
   - rlSfxEvent: rlbPlay (realm-battle.js) calls it for everything that happens in a turn, at the moment it is shown.
   - rlSfxMove: a 3D fighter starts a skill whose strike comes `lead` seconds later (strike in realm-fig3d.js).
   - rlSfxWay: a champion goes back to his spot in his own way, at every moment of it that can be heard.
   - rlSfxEnd: the battle is over (rlbEnd in realm-ui.js).

   What a fighter's magic sounds like: SFX_KIND for champions (a new one gets a word there) and a few monsters; other monsters by their element.
   Tuned notes are all D, E and A, because both of the Realm's songs are in D. */
const SFX_KIND={};
for(const[k,who]of Object.entries({
  fire:'fox wick phx chain sal badger m:lamplighter m:lampkeeper',water:'turtle ray crab marsh otter',ice:'ice frowl glass',wind:'bow lance jack crane',light:'star deer flag med cham panda',dark:'moth raven bas sab m:arbiter m:wraith',
  bolt:'lynx thun',earth:'ram mole boar tort bug pan m:golem',leaf:'tree shroom herb stag beav m:treant m:papergolem m:dummy',bell:'bell drum'}))for(const w of who.split(' '))SFX_KIND[w]=k;
/* Real recordings: audio/sfx/<f>.mp3. The key is the sound's name, alone or with whose or which magic it is: 'swing:lynx' (one champion,
   by id), 'shot:phx.1' (only that champion's first skill), 'hit:fire' (one kind of magic), 'heal' (everyone). The closest match wins, 0 keeps
   the made sound and {} is silence. 'start' is the wind-up of a skill from its first moment (len: how long it may last), also before a run; 'way:thun.haul-off' is one champion's
   way home; 'shot' of a skill for the own team plays only if it names that skill. at: the second in the file that meets the blow,
   for swings and for spells as they leave the hand; without it the sound starts at once. g: how loud. again: seconds after the first shot or swing when the next ones come.
   of: the blow comes at this part of the wind-up, not at its end. jumps: the skill sounds it itself, once for each jump of a chain (rlSfxShot). for: whose it is, where the key doesn't say it. fit: it fades out when its time (len, times this number) is over, so it also ends in time in a fast battle.
   pre: 'pre:<id>.<skill>' plays at the first moment of a close blow, under its swing. late: 'start' waits so many seconds, until he really moves.
   next: seconds after the shot when 'next:<id>.<skill>' plays, something that has no moment of its own. rest: only from the skill's second hit on. Files come from sounds/tools/addsound.py, trimmed and even in loudness */
const RL_SFX_FILE={
  // the end of a battle, a summon and a new stage (Albert's picks): real recordings, sources in sounds/scenes of the project's folder. rlSfxNeed('summon') fetches the last six
  'win':{f:'end-win',g:.75},'lose':{f:'end-lose',g:.75},
  'call':{f:'sum-call',g:.6,for:'summon'},'show':{f:'sum-show',g:.7,for:'summon'},'great':{f:'sum-great',g:.8,for:'summon'},'turn':{f:'sum-turn',g:.4,for:'summon'},'turnhi':{f:'sum-turn-hi',g:.6,for:'summon'},'rise':{f:'sum-rise',g:.6,for:'summon'},
  'shot:light':{f:'holy-light',at:.35,g:.6},
  'shot:dark':{f:'dark-bolt',g:.8},
  'shot:fire':{f:'fire-burst',at:.2,g:.8},
  'swing:fox':{f:'flame-slash',at:.08,g:1.3},
  'shot:bolt':{f:'lightning-bolt',g:.8},
  'charge:lynx.2':{f:'static-wind',at:.55,g:.9},'shot:lynx.2':{f:'chain-zap',g:1.35,jumps:1},   // Voltan: static while the arcs run between his fists, then a zap for each jump
  'shot:ice':{f:'ice-burst',at:.1,g:.8},
  'shot:bell.1':{f:'bell-pulse',g:1.25},'hit:bell.1':{f:'bell-toll',g:1.1},   // Chime's Soundwave: a low strike for each ring, and a long toll as they hit
  'shot:water':{f:'water-burst',g:.8},
  'swing:turtle.1':{f:'wave-rush',at:.39,g:.6},'hit:turtle.1':{f:'wave-hit',g:.95},   // Kai's fist: the water rushes in, and breaks over the enemy
  'way:surf-up':{f:'wave-lift',g:.48,for:'turtle'},'way:surf-ride':{f:'wave-ride',g:.38,for:'turtle',fit:1},'way:surf-end':{f:'wave-land',at:.03,g:.6,for:'turtle'},   // his wave home
  'charge:moth.1':{f:'nyx-dark',at:.62,g:.27},'shot:moth.1':{f:'nyx-blade',g:.48},'hit:moth.1':{f:'nyx-cut',g:.95},   // Nyx: the dark gathers, her blade swings, the cut lands
  'swing:m_golem.1':{f:'golem-arm',at:.38,g:.48},'hit:m_golem.1':{f:'golem-fist',g:1.1},   // the golem's Slam: a heavy arm, then stone
  // Nyx: three wing blades with a cut for each; a rumble before the moon falls
  'charge:moth.2':{f:'nyx-gather',g:.48,at:.56},'shot:moth.2':{f:'nyx-wings',g:.43,again:[.12,.24]},'hit:moth.2':{f:'nyx-shred',g:.95},
  'charge:moth.3':{f:'nyx-rumble',g:.38,at:1.17},'shot:moth.3':{f:'dark-bolt',g:3.2},
  // Kai spins, sends the wave, and it breaks over them; the sea lifts and closes over the team
  'charge:turtle.2':{f:'kai-spin',g:.48,at:2.07},'shot:turtle.2':{f:'kai-wave',g:.54},'hit:turtle.2':{f:'kai-break',g:.95},
  'charge:turtle.3':{f:'kai-lift',g:.55,at:.6},'shot:turtle.3':{f:'kai-dome',g:.95,at:-.36},
  // Ren: her torch burns before the slash; the fireball gathers, flies and bursts where it lands; fire takes hold and rises round the team
  'pre:fox.1':{f:'ren-torch',g:.38,fit:2.5},
  'charge:fox.2':{f:'ren-gather',g:.43,at:.75},'shot:fox.2':{f:'ren-throw',g:.6},'hit:fox.2':{f:'ren-burst',g:.95},
  'charge:fox.3':{f:'ren-kindle',g:.67,at:.8},'shot:fox.3':{f:'ren-ward',g:.95,at:-.1},
  // Voltan's Stormstep: sparks, the rush, then lightning from above
  'swing:lynx.3':{f:'volt-rush',g:.43,at:1.39},'hit:lynx.3':{f:'volt-strike',g:1.07},
  // his fist, full of lightning, and his way home as a bolt
  'swing:lynx.1':{f:'volt-fist',g:.85,at:.46},'hit:lynx.1':{},'way:lynx.bolt-up':{f:'volt-arc',g:.3},'way:lynx.bolt-go':{f:'volt-bolt',g:.48},'way:lynx.bolt-in':{f:'volt-home',g:.54},
  // Brontos: sparks, the hammer, the blow and a bolt for each of the others; four bolts; a storm that comes down; his leap home
  'start:thun.1':{f:'bront-spark',g:.47,len:1.55,fit:1},'swing:thun.1':{f:'bront-swing',g:.43,at:.2,of:.85},'hit:thun.1':{f:'bront-slam',g:.85},
  'charge:thun.2':{f:'bront-gather',g:.38,at:.61},'shot:thun.2':{},'hit:thun.2':{f:'bront-bolt',g:.85},
  'start:thun.3':{f:'bront-storm',g:.54,len:2.3,fit:1,late:.38},'shot:thun.3':{},'hit:thun.3':{f:'bront-tempest',g:1.07},
  'way:thun.haul-off':{f:'bront-leap',g:.27},'way:thun.haul-down':{f:'bront-land',g:.43},
  // Solenne: the bow burns, the arrow flies and bursts; wings, then burning feathers; she climbs, dives, and the phoenix lands
  'charge:phx.1':{f:'sol-draw',g:.43,at:.92},'shot:phx.1':{f:'sol-arrow',g:.76},'hit:phx.1':{f:'sol-flare',g:.95},
  'charge:phx.2':{f:'sol-wings',g:.38,at:1.12},'shot:phx.2':{f:'sol-feathers',g:.76},'hit:phx.2':{f:'sol-burn',g:.95},
  'charge:phx.3':{f:'sol-climb',g:.38,at:2.1},'shot:phx.3':{f:'sol-dive',g:.76},'hit:phx.3':{f:'sol-phoenix',g:1.07},
  // Vexis: mud boils, the cut, the bite, and his dive home; two throws of venom; the ground bursts
  'swing:bas.1':{f:'vex-slash',g:.48,at:.46,of:1.83},'hit:bas.1':{f:'vex-bite',g:.86},
  'way:bas.venom-in':{f:'vex-dive',g:.43},'way:bas.venom-swim':{},'way:bas.venom-out':{f:'vex-rise',g:.43},
  'charge:bas.2':{f:'vex-simmer',g:.38,at:.33},'shot:bas.2':{f:'vex-throw',g:.43,again:[.17]},'hit:bas.2':{f:'vex-splat',g:.95},
  'charge:bas.3':{f:'vex-rattle',g:.38,at:.66},'shot:bas.3':{f:'vex-mire',g:1.07},
  // Brakk: his claw bites, his claw snaps, and he rides a wave into them; his bubble home
  'swing:crab.1':{f:'brak-claw',g:.85,at:.43},'hit:crab.1':{},'swing:crab.2':{f:'brak-snap',g:.85,at:.42,of:1.13},'hit:crab.2':{},
  'swing:crab.3':{f:'brak-tide',g:.38,fit:1.2},'hit:crab.3':{f:'brak-crash',g:1.07},
  'way:crab.bubble-up':{f:'brak-bubble',g:.3},'way:crab.bubble-ride':{f:'brak-ride',g:.19,fit:1},'way:crab.bubble-pop':{f:'brak-pop',g:.38},
  // Wick, a candle: a flame, soft wax, and it lands; fire grows and sweeps over all three
  'charge:wick.1':{f:'wick-kindle',g:.38,at:.6},'shot:wick.1':{f:'wick-toss',g:.60},'hit:wick.1':{f:'wick-splat',g:.95},
  'charge:wick.2':{f:'wick-breath',g:.38,at:.75},'shot:wick.2':{f:'wick-ember',g:.95,again:[.17,.34]},'hit:wick.2':{f:'wick-smolder',g:.48},   // three fireballs: each flies and bursts
  'charge:wick.3':{f:'wick-swell',g:.38,at:.8},'shot:wick.3':{f:'wick-sweep',g:.67},'hit:wick.3':{f:'wick-blaze',g:.95},
  // Origa folds himself into a paper crane, cuts, and flies home; three feathers with a hit for each; wind grows until the paper flies
  'start:crane.1':{f:'orig-fold',g:.38,len:1.1,fit:1},'swing:crane.1':{f:'orig-cut',g:.45,at:.001,of:.79},'hit:crane.1':{f:'orig-slash',g:.95},'way:crane.paper-home':{f:'orig-home',g:.3,at:.001,of:.36},
  'charge:crane.2':{f:'orig-draw',g:.38,at:.5},'shot:crane.2':{f:'orig-feather',g:.56,again:[.18,.34]},'hit:crane.2':{f:'orig-pierce',g:.89},
  'charge:crane.3':{f:'orig-wind',g:.43,at:1.32},'shot:crane.3':{f:'orig-loose',g:.60},'hit:crane.3':{f:'orig-storm',g:.95},
  // Arlo: cold air, two swings, the ice breaks, and he skates home; three lances, a throw and a hit for each; ice closes round the team
  'pre:ice.1':{f:'arlo-frost',g:.34,fit:1.4},'swing:ice.1':{f:'arlo-swing',g:.46,at:.001,of:.47,again:[.36]},'hit:ice.1':{f:'arlo-break',g:.85},
  'way:ice.ice-road':{},'way:ice.ice-skate':{f:'arlo-skate',g:.27},'way:ice.ice-stop':{f:'arlo-skate',g:.27},
  'charge:ice.2':{f:'arlo-cold',g:.38,at:.41},'shot:ice.2':{f:'arlo-lance',g:.60,again:[.52,1.04]},'hit:ice.2':{f:'arlo-shatter',g:.89},
  'charge:ice.3':{f:'arlo-freeze',g:.61,at:.6},'shot:ice.3':{f:'arlo-ward',g:1.07,at:-.12},
  // Brenna: her lamp flares, the burning swing, and warm wings home
  'swing:med.1':{f:'bren-swing',g:.48,at:.17,of:.3},'hit:med.1':{f:'bren-burn',g:.95},
  'way:med.lamp-up':{f:'bren-fly',g:.31},'way:med.lamp-ride':{},'way:med.lamp-land':{f:'bren-land',g:.34},
  // Crag: the hammer comes up and lands, the shock reaches the others, and a slab carries him home; three crystals; rocks rise round the team
  'swing:ram.1':{f:'crag-hammer',g:.85,at:.67},'hit:ram.1':{f:'crag-shock',g:.43,rest:1},
  'way:ram.slab-up':{f:'crag-slab',g:.34},'way:ram.slab-ride':{f:'crag-ride',g:.19,fit:1},'way:ram.slab-end':{f:'crag-stop',g:.43},
  'charge:ram.2':{f:'crag-gather',g:.41,at:.735},'shot:ram.2':{f:'crag-send',g:.48},'hit:ram.2':{f:'crag-crystal',g:.89},
  'charge:ram.3':{f:'crag-lift',g:.58,at:.7},'shot:ram.3':{f:'crag-bulwark',g:1.07},
  // Fern: roots go down and close round the enemy; a seed flies up, bursts and rains down
  'charge:tree.1':{f:'fern-creak',g:.57,at:.62},'shot:tree.1':{f:'fern-roots',g:.54,at:-.06},'hit:tree.1':{f:'fern-snare',g:.95},
  'charge:tree.2':{f:'fern-bend',g:.38,at:.6},'shot:tree.2':{f:'fern-toss',g:.48,next:.65},'next:tree.2':{f:'fern-pop',g:.67},'hit:tree.2':{f:'fern-seeds',g:.95},
  'charge:tree.3':{f:'fern-grow',g:.55,fit:2.5},'shot:tree.3':{next:.736},'next:tree.3':{f:'fern-bloom',g:1.07},   // branches grow, and everything blooms
  // Chime taps his head, and the great bell comes down and strikes
  'charge:bell.3':{f:'chim-air',g:.38,at:.53,fit:2.3},'shot:bell.3':{f:'chim-tap',g:.43,next:.69},'next:bell.3':{f:'chim-great',g:1.07},'hit:bell.3':{},
  // Brenna's holy light for the team: a choir swells; for the fallen it opens wide
  'charge:med.2':{f:'bren-glow',g:.61,at:1.21},'shot:med.2':{f:'bren-choir',g:1.07},
  'charge:med.3':{f:'bren-gather',g:.61,at:1.22},'shot:med.3':{f:'bren-dawn',g:1.07},
  // Pip swings his cap and rides home on it; he squeezes it, a cloud comes out; he throws his cap up, it comes down, and mushrooms burst out of the ground
  'swing:shroom.1':{f:'pip-wallop',g:.85,at:.82},'hit:shroom.1':{},'way:shroom.cap-hop':{f:'pip-hop',g:.3},'way:shroom.cap-ride':{f:'pip-sled',g:.19,fit:1},'way:shroom.cap-land':{f:'pip-land',g:.36},
  'charge:shroom.2':{f:'pip-squeeze',g:.38,at:.89},'shot:shroom.2':{f:'pip-puff',g:.67},'hit:shroom.2':{f:'pip-spores',g:.95},
  'charge:shroom.3':{f:'pip-cap',g:.43,at:.72},'shot:shroom.3':{next:.57},'next:shroom.3':{f:'pip-burst',g:1.07},'hit:shroom.3':{},
  // Digby: a jab with his shovel, and home under the ground; he digs, throws, and the clod breaks; he digs himself in and breaks out under them
  'swing:mole.1':{f:'dig-jab',g:.85,at:.45},'hit:mole.1':{},'way:mole.dig-in':{f:'dig-in',g:.43},'way:mole.dig-run':{f:'dig-run',g:.25,fit:1},'way:mole.dig-out':{f:'dig-up',g:.48,at:.58},
  'charge:mole.2':{f:'dig-scoop',g:.38,at:.68},'shot:mole.2':{f:'dig-throw',g:.60},'hit:mole.2':{f:'dig-clod',g:.95},
  'charge:mole.3':{f:'dig-sink',g:.38,at:.52},'shot:mole.3':{f:'dig-down',g:.67},'hit:mole.3':{f:'dig-break',g:.95},
  // Burl: a whack with the trunk, and home on a rolling log; he lifts a log, bats it away, and it lands; stakes go into the ground
  'swing:beav.1':{f:'burl-trunk',g:.85,at:.44,of:1.07},'hit:beav.1':{},'way:beav.log-up':{f:'burl-rise',g:.43},'way:beav.log-roll':{f:'burl-roll',g:.23,fit:1},'way:beav.log-off':{f:'burl-hop',g:.38},
  'charge:beav.2':{f:'burl-lift',g:.58,at:.98},'shot:beav.2':{f:'burl-bat',g:.67},'hit:beav.2':{f:'burl-log',g:.95},
  'charge:beav.3':{f:'burl-heave',g:.85,fit:1},'shot:beav.3':{f:'burl-stakes',g:1.07,at:-.1},
  // Tink loads his cannon, fires, and it hits; four shots; gears turn, and the great shell comes down
  'charge:bug.1':{f:'tink-load',g:.38},'shot:bug.1':{f:'tink-cannon',g:1.07},'hit:bug.1':{f:'tink-impact',g:.75},
  'charge:bug.2':{f:'tink-load',g:.38},'shot:bug.2':{f:'tink-volley',g:1.07},'hit:bug.2':{f:'tink-burst',g:.7},
  'charge:bug.3':{f:'tink-crank',g:.38,fit:1},'shot:bug.3':{f:'tink-mortar',g:1.07,next:.756},'next:bug.3':{f:'tink-gears',g:1.07},'hit:bug.3':{},
  // Milo: the thrust, and home on his fork; a wide swing full of hay; the bale is put down, thrown, and bursts
  'swing:lance.1':{f:'milo-thrust',g:.85,at:.305},'hit:lance.1':{},
  'way:lance.fork-in':{f:'milo-fork',g:.38},'way:lance.fork-fly':{f:'milo-fly',g:.24,fit:1},'way:lance.straw-land':{f:'milo-land',g:.43},
  'charge:lance.2':{f:'milo-sweep',g:.54,at:.44},'shot:lance.2':{f:'milo-hay',g:1.07,at:-.045},'hit:lance.2':{},
  'charge:lance.3':{f:'milo-bale',g:.48,at:1.78},'shot:lance.3':{f:'milo-burst',g:1.07},'hit:lance.3':{},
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

  // gathering: the wind-up of a spell, `len` seconds until it leaves
  const CHARGE={
    fire(p,t,l,g){puff(p,0,'bandpass',500,1900,.8,t,l+.05,.10*g,l*.9);puff(p,1,'lowpass',160,520,.7,t,l+.05,.5*g,l*.9)},
    water(p,t,l,g){puff(p,0,'lowpass',300,1300,1,t,l+.05,.09*g,l*.9);for(let i=0;i<5;i++)tone(p,'sine',R(260,420),R(560,900),t+l*i/5,.09,.05*g,.02)},
    // frost creaking and crackling, all noise: short gliding tones up here sound like birds (Albert)
    ice(p,t,l,g){bits(p,9,t,l,1800,5200,.05*g,.035);puff(p,0,'highpass',3800,5200,.6,t,l+.05,.035*g,l*.9)},
    wind(p,t,l,g){puff(p,0,'bandpass',380,1500,1.6,t,l+.05,.17*g,l*.9)},
    light(p,t,l,g){puff(p,0,'bandpass',700,2400,.8,t,l+.05,.10*g,l*.9)},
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
    ice(p,t,g){puff(p,0,'highpass',6000,3000,.7,t,.28,.07*g,.01);},
    wind(p,t,g){puff(p,0,'bandpass',1900,480,1.3,t,.45,.3*g,.06)},
    light(p,t,g){puff(p,0,'bandpass',2600,900,.8,t,.4,.18*g,.02)},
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
    light(p,t,g){puff(p,0,'bandpass',3000,1100,.7,t,.3,.16*g,.002)},
    dark(p,t,g){tone(p,'triangle',120,41,t,.5,.32*g,.003);puff(p,1,'bandpass',520,160,1.6,t,.5,.6*g,.01)},
    bolt(p,t,g){puff(p,0,'highpass',2600,1100,.6,t,.07,.32*g,.001);bits(p,5,t+.03,.2,2400,5200,.12*g,.018);puff(p,1,'lowpass',260,70,.7,t+.03,.6,.9*g,.02)},
    earth(p,t,g){puff(p,1,'lowpass',240,70,.9,t,.4,1.3*g);bits(p,8,t+.03,.3,380,1500,.14*g,.04)},
    leaf(p,t,g){tone(p,'triangle',230,120,t,.13,.18*g,.002);for(let i=0;i<4;i++)puff(p,0,'bandpass',R(2000,4000),1500,.8,t+i*.045,.07,.06*g,.01)},
    bell(p,t,g){[[784*.75,.08,.8],[1623,.035,.45],[3170,.015,.25]].forEach(([f,v,l])=>tone(p,'sine',f,f,t,l,v*g,.001))},
  };
  // a champion's own way home (rlSfxWay): how he sets out, what carries him for `len` seconds, and how he lands. They stay under the blows of the battle
  const knock=(p,t,f,g)=>{tone(p,'triangle',f,f*.62,t,.10,.22*g,.002);puff(p,1,'lowpass',900,260,.8,t,.07,.5*g,.002)},
    thud=(p,t,g,f=98)=>{tone(p,'sine',f,f*.42,t,.24,.36*g,.003);puff(p,1,'lowpass',440,110,.8,t,.22,.85*g,.003)},
    // something that swells, stays and fades: noise k between f and f2, w: how fast it wavers, d: how much
    ride=(p,k,type,f,f2,q,t,l,g,w=0,d=0)=>{const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),v=ctx.createGain(),up=Math.min(.22,l*.3);s.buffer=noise[k];s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.linearRampToValueAtTime(f2,t+l*.5);b.frequency.linearRampToValueAtTime(f,t+l);
      v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+up);v.gain.setValueAtTime(g,t+l*.7);v.gain.linearRampToValueAtTime(.0001,t+l+.08);s.connect(b);b.connect(v);
      if(w){const o=ctx.createOscillator(),m=ctx.createGain(),a=ctx.createGain();o.frequency.value=w;m.gain.value=d;a.gain.value=1-d;o.connect(m);m.connect(a.gain);v.connect(a);a.connect(p);o.start(t);o.stop(t+l+.1)}else v.connect(p);s.start(t,R(0,1.9));s.stop(t+l+.1)},
    drip=(p,n,t,over,g)=>{for(let i=0;i<n;i++){const f=R(300,560);tone(p,'sine',f,f*R(1.5,1.9),t+over*(i+R(0,.7))/n,.07,.05*g,.012)}},
    splash=(p,t,g)=>{puff(p,0,'lowpass',2600,520,.8,t,.42,.20*g,.008);puff(p,1,'lowpass',620,160,.8,t,.26,.6*g,.004);drip(p,4,t+.08,.3,g)},
    rustle=(p,n,t,over,g)=>{for(let i=0;i<n;i++)puff(p,0,'bandpass',R(2200,4200),R(1600,3000),.9,t+over*i/n,R(.06,.12),.055*g,.02)};
  const WAY={
    // Brakk: a bubble closes, carries him and bursts
    'bubble-up':(p,t,l,g)=>{puff(p,0,'lowpass',320,1300,1.2,t,.34,.09*g,.24);drip(p,4,t+.02,.28,g)},
    'bubble-ride':(p,t,l,g)=>{ride(p,0,'lowpass',420,620,1.6,t,l,.075*g,5,.35);drip(p,3,t+l*.2,l*.6,.7*g)},
    'bubble-pop':(p,t,l,g)=>{tone(p,'sine',620,170,t,.07,.24*g,.001);splash(p,t+.015,.9*g)},
    // Burl: the log comes up, rolls and bumps over the floor, and he hops off
    'log-up':(p,t,l,g)=>{thud(p,t,.8*g);knock(p,t+.05,240,g);bits(p,5,t+.04,.18,700,1900,.07*g)},
    'log-roll':(p,t,l,g)=>{ride(p,1,'lowpass',210,300,.8,t,l,.62*g,9,.3);for(let a=.08,i=0;a<l-.05;a+=.15*R(.9,1.1),i++)knock(p,t+a,i%2?172:208,.34*g)},
    'log-off':(p,t,l,g)=>{thud(p,t,.9*g);bits(p,4,t+.03,.16,700,1700,.05*g)},
    // Crag: a slab breaks out, grinds over the floor and digs itself in
    'slab-up':(p,t,l,g)=>{thud(p,t,1.1*g,86);bits(p,10,t+.01,.22,420,1700,.15*g,.045);puff(p,1,'bandpass',300,560,1.1,t+.04,.3,.5*g,.05)},
    'slab-ride':(p,t,l,g)=>{ride(p,1,'lowpass',240,380,.8,t,l,.8*g,13,.25);ride(p,0,'bandpass',620,980,1.1,t,l,.055*g,17,.4);bits(p,8,t+.05,l*.85,500,1500,.07*g,.04)},
    'slab-end':(p,t,l,g)=>{puff(p,1,'lowpass',520,110,.8,t,.34,.8*g,.02);bits(p,9,t,.26,380,1400,.13*g,.045);thud(p,t+.25,.75*g)},
    // Digby: into the ground, a heap of earth on the run, and out again
    'dig-in':(p,t,l,g)=>{thud(p,t,.7*g,110);puff(p,0,'bandpass',1300,520,.8,t,.16,.12*g,.004);bits(p,8,t+.04,.34,450,1500,.10*g,.04)},
    'dig-run':(p,t,l,g)=>{ride(p,1,'lowpass',260,420,.9,t,l,.75*g,11,.45);bits(p,Math.max(4,Math.round(l*15)),t,l*.9,420,1300,.09*g,.045)},
    'dig-out':(p,t,l,g)=>{puff(p,1,'lowpass',260,620,.8,t,.26,1*g,.03);bits(p,14,t,.42,420,1700,.13*g,.045);thud(p,t+l,.7*g)},
    // Kai: a swell lifts him, rolls home and breaks
    'surf-up':(p,t,l,g)=>{puff(p,0,'lowpass',380,1500,.9,t,.42,.13*g,.28);puff(p,1,'lowpass',180,420,.8,t,.4,.6*g,.22)},
    'surf-ride':(p,t,l,g)=>{ride(p,0,'lowpass',900,1500,.8,t,l,.12*g,3.1,.25);ride(p,1,'lowpass',260,360,.8,t,l,.4*g);drip(p,4,t+l*.2,l*.7,.6*g)},
    'surf-end':(p,t,l,g)=>{splash(p,t,g);puff(p,0,'highpass',2600,4200,.6,t+.12,.6,.03*g,.12)},
    // Arlo: the floor freezes over, two strokes of his skates, and he brakes
    'ice-road':(p,t,l,g)=>{bits(p,16,t,.62,1500,4600,.075*g,.035);puff(p,0,'bandpass',900,2400,.9,t,.5,.05*g,.2);thud(p,t,.35*g)},
    'ice-skate':(p,t,l,g)=>{puff(p,0,'bandpass',1500,2700,1.5,t,.34,.13*g,.07);puff(p,1,'bandpass',520,820,1.4,t,.3,.25*g,.06)},
    'ice-stop':(p,t,l,g)=>{puff(p,0,'bandpass',3300,1300,.8,t,.36,.17*g,.03);bits(p,9,t+.05,.34,1900,5000,.05*g,.035)},
    // Origa: paper wings
    'paper-home':(p,t,l,g)=>{puff(p,0,'bandpass',500,1500,1,t,Math.max(.3,l),.12*g,.15)},
    // Ren: she goes up in her own fire, the fox races home, and she steps out of it
    'fox-up':(p,t,l,g)=>{puff(p,0,'bandpass',420,1500,.7,t,.42,.13*g,.22);puff(p,1,'lowpass',220,620,.7,t,.42,.65*g,.2)},
    'fox-run':(p,t,l,g)=>{ride(p,1,'lowpass',380,620,.8,t,l,.62*g,5.4,.3);ride(p,0,'bandpass',800,1300,.7,t,l,.055*g,5.4,.4);bits(p,Math.round(l*12),t,l,1300,3600,.06*g,.025)},
    'fox-out':(p,t,l,g)=>{puff(p,1,'lowpass',820,170,.7,t,.42,.7*g,.02);puff(p,0,'bandpass',1500,460,.7,t,.4,.12*g,.02);thud(p,t+l,.4*g)},
    // Milo: the fork goes in, he swings over on it, and lands in his straw
    'fork-in':(p,t,l,g)=>{knock(p,t,196,.9*g);bits(p,4,t+.01,.1,900,2200,.07*g);tone(p,'triangle',147,220,t+.05,.3,.05*g,.12)},
    'fork-fly':(p,t,l,g)=>{puff(p,0,'bandpass',420,1300,1.2,t,l,.13*g,l*.55);rustle(p,6,t+.05,l*.8,.8*g)},
    'straw-land':(p,t,l,g)=>{thud(p,t,1*g);rustle(p,7,t,.3,1.4*g)},
    // Brenna: her light swells, carries her, and sets her down
    'lamp-up':(p,t,l,g)=>{for(const[f,a]of[[294,0],[440,.07],[587,.14]])tone(p,'sine',f,f,t+a,.75,.05*g,.16);puff(p,0,'bandpass',500,1300,.8,t,.4,.05*g,.2)},
    'lamp-ride':(p,t,l,g)=>{tone(p,'sine',440,440,t,l+.2,.03*g,l*.4);tone(p,'sine',587,587,t,l+.2,.024*g,l*.5);ride(p,0,'bandpass',600,900,.9,t,l,.035*g,4,.3)},
    'lamp-land':(p,t,l,g)=>{thud(p,t,.3*g);for(const[f,a]of[[880,0],[587,.06],[440,.12]])tone(p,'sine',f,f,t+a,.7,.035*g,.01)},
    // Thorne: off both hooves, a long leap in rushing leaves, and down
    'leap-off':(p,t,l,g)=>{thud(p,t,.7*g,120);knock(p,t+.05,150,.6*g);rustle(p,6,t,.28,1.3*g)},
    'leap-fly':(p,t,l,g)=>{puff(p,0,'bandpass',360,1100,1.2,t,l,.16*g,l*.5);rustle(p,6,t+.1,l*.7,.7*g)},
    'leap-down':(p,t,l,g)=>{thud(p,t,1.05*g,88);thud(p,t+.07,.7*g,104);rustle(p,7,t+.02,.36,1.3*g)},
    // Vexis: head first into his venom, through it, and up again
    'venom-in':(p,t,l,g)=>{puff(p,0,'lowpass',1700,360,1.1,t,.36,.18*g,.01);tone(p,'sine',210,74,t,.22,.2*g,.004);drip(p,3,t+.1,.25,.8*g)},
    'venom-swim':(p,t,l,g)=>{ride(p,0,'lowpass',420,760,1.6,t,l,.10*g,7,.5);ride(p,1,'lowpass',170,240,1,t,l,.45*g,7,.3)},
    'venom-out':(p,t,l,g)=>{splash(p,t,1.05*g);puff(p,0,'highpass',3000,4200,.7,t+.2,.4,.025*g,.1);thud(p,t+l,.6*g)},
    // Brontos: the hammer tears him off his feet, and comes down
    'haul-off':(p,t,l,g)=>{thud(p,t,.6*g);puff(p,0,'bandpass',300,1500,1.1,t,l,.20*g,l*.6);bits(p,8,t+.05,l*.9,2400,4800,.05*g,.018)},
    'haul-down':(p,t,l,g)=>{thud(p,t,1.35*g,82);puff(p,0,'highpass',2600,1100,.6,t,.08,.16*g,.001);bits(p,7,t+.03,.34,2300,5000,.09*g,.018);puff(p,1,'lowpass',240,70,.7,t+.04,.6,.7*g,.02)},
    // Ignis: the bag bursts empty in one roar, the fire carries him, and he lands on both feet
    'blast-off':(p,t,l,g)=>{thud(p,t,.8*g,92);puff(p,1,'lowpass',900,240,.7,t,l,1.1*g,.03);puff(p,0,'bandpass',700,1900,.7,t,l*.9,.12*g,.04);bits(p,7,t+.06,l*.8,1200,3200,.06*g,.025)},
    'blast-down':(p,t,l,g)=>{thud(p,t,1.05*g,86);puff(p,1,'lowpass',420,120,.7,t+.03,.4,.6*g,.02);bits(p,4,t+.05,.25,900,2200,.06*g,.03)},
    // Aster: the ring stands up and the night in it draws the air in, then lets it go as he steps out onto both feet
    'rift-open':(p,t,l,g)=>{thud(p,t+.24,.45*g,104);puff(p,1,'lowpass',160,620,.8,t+.18,l-.18,.8*g,(l-.18)*.8);puff(p,0,'bandpass',500,2100,1.2,t+.2,l-.2,.10*g,(l-.2)*.85)},
    'rift-shut':(p,t,l,g)=>{puff(p,1,'lowpass',620,150,.8,t,l,.8*g,.03);puff(p,0,'bandpass',2000,600,1.1,t,l*.8,.09*g,.03);thud(p,t+l,.8*g,92)},
    // Kasim: the hammer goes down like a board, a wave of sand hisses under him, and both feet brake in it
    'dune-off':(p,t,l,g)=>{thud(p,t,.7*g,104);puff(p,0,'bandpass',900,2600,.7,t+.03,l,.09*g,.08);bits(p,8,t+.05,l*.8,1400,3600,.04*g,.02)},
    'dune-ride':(p,t,l,g)=>{ride(p,0,'bandpass',1500,2400,.7,t,l,.10*g,5,.3);puff(p,1,'lowpass',260,420,.8,t,l,.55*g,l*.4);bits(p,14,t+.05,l*.9,1800,4600,.03*g,.02)},
    'dune-stop':(p,t,l,g)=>{thud(p,t,.8*g,96);puff(p,0,'bandpass',2200,700,.7,t,l,.12*g,.02);bits(p,8,t+.03,l*.8,1300,3400,.04*g,.03)},
    // Rowan: the pole knocks on the floor, the cloth snaps through the air, and boots land
    'vault-off':(p,t,l,g)=>{knock(p,t,210,.9*g);thud(p,t+.02,.5*g,112);puff(p,1,'lowpass',240,560,.8,t+.03,l,.5*g,.1)},
    'vault-fly':(p,t,l,g)=>{puff(p,0,'bandpass',420,1300,1,t,l,.12*g,l*.5);for(let i=0;i<4;i++)puff(p,1,'lowpass',620,240,.8,t+.06+i*l*.22,.10,(.55-.08*i)*g,.008)},
    'vault-land':(p,t,l,g)=>{thud(p,t,.9*g,98);puff(p,1,'lowpass',420,160,.8,t,l*.8,.5*g,.02);knock(p,t+.10,190,.5*g)},
    // Marla: the hook flies out, the reel rattles while the line pulls her over the water, and she stops with a splash
    'reel-cast':(p,t,l,g)=>{puff(p,0,'bandpass',700,2600,1.2,t,l,.12*g,l*.4);knock(p,t+l*.9,330,.5*g)},
    'reel-ride':(p,t,l,g)=>{for(let i=0,n=Math.round(l*22);i<n;i++)bits(p,1,t+i*l/n,.01,2300,3000,.06*g,.012);ride(p,0,'lowpass',900,1500,.8,t,l,.10*g,6,.3)},
    'reel-stop':(p,t,l,g)=>{splash(p,t,.7*g);thud(p,t+.03,.6*g,104);knock(p,t+.08,300,.35*g)},
    // Maren: a wave rises under her, carries her home, and runs out on the floor
    'wave-up':(p,t,l,g)=>{puff(p,0,'lowpass',420,1700,.9,t,l,.14*g,l*.7);puff(p,1,'lowpass',170,440,.8,t,l,.65*g,l*.6)},
    'wave-ride':(p,t,l,g)=>{ride(p,0,'lowpass',1000,1700,.8,t,l,.13*g,2.7,.25);ride(p,1,'lowpass',240,340,.8,t,l,.4*g);drip(p,5,t+l*.15,l*.75,.5*g)},
    'wave-end':(p,t,l,g)=>{splash(p,t,.9*g);thud(p,t+.02,.5*g,100);puff(p,0,'highpass',2400,4000,.6,t+.10,l,.03*g,.12)},
    // Bruna: iron on the floor, the pan springs her off, she turns over in the air, and iron and boots come down
    'pan-down':(p,t,l,g)=>{knock(p,t,250,.9*g);tone(p,'triangle',587,580,t,.4,.05*g,.004)},
    'pan-spring':(p,t,l,g)=>{tone(p,'triangle',147,440,t,.22,.09*g,.01);puff(p,0,'bandpass',420,1300,1.1,t+.04,l,.13*g,l*.5)},
    'pan-land':(p,t,l,g)=>{thud(p,t,1*g,90);knock(p,t+.05,240,.5*g);tone(p,'triangle',587,578,t+.05,.3,.03*g,.004)},
    // Mirelle: a wet brush lays down an arc, and she slides home on fresh paint
    'paint-up':(p,t,l,g)=>{puff(p,0,'bandpass',500,1500,.9,t,l,.12*g,l*.5);drip(p,2,t+.1,l*.7,.6*g)},
    'paint-slide':(p,t,l,g)=>{ride(p,0,'lowpass',760,1250,.9,t,l,.13*g,4,.25);ride(p,1,'lowpass',240,330,.8,t,l,.3*g);drip(p,4,t+l*.2,l*.7,.5*g)},
    'paint-end':(p,t,l,g)=>{splash(p,t,.45*g);thud(p,t+.02,.6*g,104)},
    // Varek: the furnace drops, its blast throws him home, and his boots brake in the cinders
    'blast-drop':(p,t,l,g)=>{thud(p,t,.7*g,92);knock(p,t+.02,180,.6*g);for(let i=0;i<4;i++)knock(p,t+.04+i*.05,1500+i*170,.10*g)},
    'blast-off':(p,t,l,g)=>{thud(p,t,1.1*g,70);puff(p,1,'lowpass',900,160,.8,t,l,.9*g,.01);puff(p,0,'bandpass',1500,420,.8,t,l*.8,.13*g,.01);bits(p,9,t+.05,l*.8,900,2600,.04*g,.03)},
    'blast-skid':(p,t,l,g)=>{thud(p,t,.7*g,96);puff(p,0,'bandpass',1500,520,.8,t,l,.12*g,.03);bits(p,10,t+.02,l*.8,1200,3000,.035*g,.025)},
    // Bram: he tucks in behind the shield, it rolls home over the ground, and stands
    'gate-tuck':(p,t,l,g)=>{knock(p,t,160,.8*g);thud(p,t+.04,.6*g,96)},
    'gate-roll':(p,t,l,g)=>{ride(p,1,'lowpass',240,360,.8,t,l,.6*g,7,.4);for(let i=0;i<6;i++)knock(p,t+i*l/6,130+12*(i%2),.35*g)},
    'gate-stand':(p,t,l,g)=>{thud(p,t,1*g,84);knock(p,t+.03,150,.7*g);bits(p,5,t+.04,l*.7,700,1800,.04*g,.03)},
    // Sable: cloth and shade close round him, the tips of the scissors draw a seam, and he stands there again
    'shade-in':(p,t,l,g)=>{puff(p,0,'bandpass',1500,380,.8,t,l,.11*g,l*.3);puff(p,1,'lowpass',420,180,.8,t,l,.4*g,l*.3)},
    'shade-glide':(p,t,l,g)=>{ride(p,0,'bandpass',620,900,.8,t,l,.09*g,4,.3);for(let i=0,n=Math.round(l*12);i<n;i++)bits(p,1,t+i*l/n,.01,3200,4200,.035*g,.012)},
    'shade-out':(p,t,l,g)=>{puff(p,0,'bandpass',420,1500,.8,t,l,.10*g,l*.5);tone(p,'triangle',1760,1740,t+.08,.18,.025*g,.004);tone(p,'triangle',1175,1170,t+.13,.16,.02*g,.004)},
    // Thalos: he dives into the ground as into the sea, swims, and leaps out
    'deep-in':(p,t,l,g)=>{splash(p,t,1*g);puff(p,1,'lowpass',500,130,.8,t+.03,l,.7*g,.03)},
    'deep-swim':(p,t,l,g)=>{ride(p,1,'lowpass',200,300,.8,t,l,.55*g,3,.3);ride(p,0,'lowpass',620,900,.8,t,l,.08*g,3,.3);drip(p,5,t+l*.1,l*.8,.5*g)},
    'deep-out':(p,t,l,g)=>{splash(p,t,.9*g);thud(p,t+.38,.9*g,84);drip(p,4,t+.2,l*.7,.5*g)},
    // Rio: a spinning leap, and his cymbals clash as he lands
    'step-leap':(p,t,l,g)=>{thud(p,t,.4*g,118);puff(p,0,'bandpass',620,1700,1,t,l,.11*g,l*.5)},
    'step-clash':(p,t,l,g)=>{thud(p,t,.6*g,104);puff(p,0,'highpass',5200,3600,.7,t,l,.07*g,.003);for(const[f,k]of[[587,.03],[1484,.022],[2217,.018],[3136,.012]])tone(p,'triangle',f,f*.995,t,l,k*g,.003)},
    // Tavi: the spyglass stands on the floor, its tubes shoot open and throw him home
    'tube-set':(p,t,l,g)=>{knock(p,t,420,.6*g);knock(p,t+.05,640,.35*g)},
    'tube-spring':(p,t,l,g)=>{for(let i=0;i<3;i++)knock(p,t+i*.035,520+i*230,.6*g);puff(p,0,'bandpass',480,1700,1,t+.03,l,.12*g,l*.4);for(const[i,f]of[1175,1760,2349].entries())tone(p,'sine',f,f,t+.10+i*.09,.35,.03*g,.01)},
    'tube-land':(p,t,l,g)=>{thud(p,t,.8*g,100);puff(p,1,'lowpass',420,160,.8,t,l*.8,.4*g,.02);tone(p,'sine',1175,1175,t+.05,.3,.025*g,.01)},
    // Kael: one beat of two broad wings, the saw's tip scratching ice into the floor, and claws on the ground again
    'glide-off':(p,t,l,g)=>{thud(p,t,.4*g,96);puff(p,1,'lowpass',240,620,.8,t,l*.8,.75*g,.09);puff(p,0,'bandpass',500,1300,.8,t+.02,l,.10*g,.1)},
    'glide-ice':(p,t,l,g)=>{puff(p,0,'bandpass',1700,2900,1.4,t,l,.10*g,.08);bits(p,12,t+.04,l*.9,2100,5200,.045*g,.03)},
    'glide-in':(p,t,l,g)=>{puff(p,1,'lowpass',560,200,.8,t,l,.5*g,.03);thud(p,t+.03,.7*g,98);bits(p,5,t+.03,.2,1800,4200,.04*g,.03)},
    // Corvin: many small wings at once, beating out of step, and the last flaps as they come together again
    'flock-off':(p,t,l,g)=>{puff(p,0,'bandpass',420,1100,.8,t,l,.16*g,.08);for(let i=0;i<l*26;i++){const u=t+i/26+R(0,.03),k=1-.6*(u-t)/l;puff(p,1,'bandpass',R(380,620),R(220,320),1.1,u,R(.05,.08),.34*g*k,.012)}},
    'flock-in':(p,t,l,g)=>{for(let i=0;i<8;i++)puff(p,1,'bandpass',R(420,600),R(200,300),1.1,t+i*l*.09+R(0,.02),.07,.4*g*(1-i*.08),.012);thud(p,t+.02,.35*g,96)},
  };
  // measured: he lands as loud as a small blow, sets out softer, and what carries him stays under both
  const WAY_LOUD={'paper-home':1,'bubble-up':2.54,'bubble-ride':1.86,'bubble-pop':1.05,'log-up':0.67,'log-roll':0.17,'log-off':1.14,'slab-up':0.62,'slab-ride':0.13,'slab-end':0.77,'dig-in':1.04,'dig-run':0.17,'dig-out':0.81,'surf-up':0.58,'surf-ride':0.18,'surf-end':1.12,'ice-road':2.02,'ice-skate':2.14,'ice-stop':1.55,'fox-up':0.48,'fox-run':0.17,'fox-out':0.73,'fork-in':1.76,'fork-fly':1.64,'straw-land':0.83,'lamp-up':0.81,'lamp-ride':0.92,'lamp-land':0.9,'leap-off':0.7,'leap-fly':1.55,'leap-down':0.65,'venom-in':1.1,'venom-swim':0.37,'venom-out':1.14,'haul-off':0.98,'haul-down':0.64,'blast-off':0.7,'blast-down':0.8,'flock-off':1,'flock-in':1,'rift-open':1,'rift-shut':1,'glide-off':1,'glide-ice':1,'glide-in':1,'dune-off':1,'dune-ride':1,'dune-stop':1,'vault-off':1,'vault-fly':1,'vault-land':1,'reel-cast':1,'reel-ride':1,'reel-stop':1,'wave-up':1,'wave-ride':1,'wave-end':1,'pan-down':1,'pan-spring':1,'pan-land':1,'paint-up':1,'paint-slide':1,'paint-end':1,'blast-drop':1,'blast-off':1,'blast-skid':1,'gate-tuck':1,'gate-roll':1,'gate-stand':1,'shade-in':1,'shade-glide':1,'shade-out':1,'deep-in':1,'deep-swim':1,'deep-out':1,'step-leap':1,'step-clash':1,'tube-set':1,'tube-spring':1,'tube-land':1};
  const S={
    way:(p,t,o)=>{if(WAY[o.kind])WAY[o.kind](p,t,o.len,o.g*WAY_LOUD[o.kind])},   // some have only a recording
    charge:(p,t,o)=>CHARGE[o.kind](p,t,o.len,o.g),
    shot:(p,t,o)=>SHOT[o.kind](p,t,o.g),
    // a weapon, claw or tail cutting the air, loudest just before it meets something
    swing(p,t,{len=.22,g=1}){const l=Math.min(.34,len);puff(p,0,'bandpass',420,1700,1.1,t+len-l,l+.09,.2*g,l*.85);puff(p,1,'lowpass',200,420,.8,t+len-l,l+.07,.4*g,l*.85)},
    hit(p,t,{kind,g=1,crit,weak}){const b=weak?.85:1;
      tone(p,'sine',weak?150:190,62,t,.15,.36*g*b,.002);tone(p,'triangle',weak?240:330,110,t,.08,.2*g*b,.002);puff(p,1,'lowpass',weak?700:1100,200,.7,t,.12,.9*g*b,.002);if(!weak)puff(p,0,'bandpass',1900,1000,.7,t,.07,.34*g,.001);
      if(kind)LAND[kind](p,t+.01,g*b*(crit?1.15:.85));
      if(crit){tone(p,'sine',98,36,t,.42,.5*g,.003);puff(p,0,'bandpass',3400,1500,.7,t,.09,.3*g,.001);}},
    dot(p,t,{kind,g=1}){if(kind==='leaf')for(let i=0;i<3;i++)tone(p,'sine',R(190,280),R(330,460),t+i*.07,.07,.09*g,.015);else{puff(p,0,'bandpass',2600,1500,.7,t,.3,.06*g,.03);bits(p,4,t,.25,1500,4000,.06*g)}},
    block(p,t,{g=1}){puff(p,1,'lowpass',700,200,.8,t,.09,.7*g,.002)},
    miss(p,t,{g=1}){puff(p,0,'bandpass',1500,500,1,t,.22,.13*g,.05)},
    // an enemy breaks up into dust; a champion goes down with a heavier, lower sound
    die(p,t,{g=1,own}){tone(p,'triangle',own?196:260,own?49:55,t,own?.75:.5,.26*g,.008);puff(p,1,'lowpass',own?420:800,90,.8,t+.05,.6,1*g,.02);if(!own)puff(p,0,'bandpass',3200,900,.6,t+.08,.5,.06*g,.08);else tone(p,'sine',73,55,t+.28,.6,.3*g,.02)},
    // a champion's strongest move, with its name across the screen
    big(p,t,{g=1}){tone(p,'sine',55,110,t,.5,.4*g,.35);puff(p,0,'bandpass',300,2600,1,t,.5,.12*g,.42)},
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
  const LOUD={big:1.4,dot:1.9,miss:1.8,warn:2.1,wave:1.3,win:.85,lose:1.9,block:1.2};
  const me={buf:{}};   // the recordings that have arrived
  function real(p,t,q,o){const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=me.buf[q.f];s.playbackRate.value=o.rate||1;v.gain.value=(q.g||1)*(o.g||1);s.connect(v);v.connect(p);const late=q.at?t+(o.len||0)*(q.of||1)-q.at:t,skip=Math.max(0,t-late),L=(o.len||0)*(q.fit||0);
    if(skip>.01){v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime((q.g||1)*(o.g||1),t+.02)}   // it starts in the middle: no click
    s.start(Math.max(t,late),skip);if(L&&L+.1<s.buffer.duration){v.gain.setValueAtTime((q.g||1)*(o.g||1),t+Math.max(.03,L*.8));v.gain.linearRampToValueAtTime(0,t+L+.1);s.stop(t+L+.12)}return{s,v}}
  // one sound out of a longer recording: from second `from` on, `len` seconds of it, `t` seconds from now. rate: how fast it plays, max: it fades out after so many seconds
  me.part=(f,from,len,{t=0,g=1,rate=1,pan=0,max=99}={})=>{const b=me.buf[f];if(!b)return null;const s=ctx.createBufferSource(),v=ctx.createGain(),p=ctx.createStereoPanner(),at=ctx.currentTime+.005+t,l=len/rate;s.buffer=b;s.playbackRate.value=rate;v.gain.value=g;p.pan.value=pan;s.connect(v);v.connect(p);p.connect(mix);s.start(at,from,len);
    if(l>max){v.gain.setValueAtTime(g,at+max*.6);v.gain.linearRampToValueAtTime(0,at+max);s.stop(at+max+.02)}return{s,at}};
  return Object.assign(me,{ctx,out,names:Object.keys(S),kinds:Object.keys(LAND),
    volume(v){out.gain.setTargetAtTime(v*v*RL_SFX_GAIN,ctx.currentTime,.02)},
    play(n,o={},t=ctx.currentTime+.005){const p=ctx.createStereoPanner();p.pan.value=o.pan||0;p.connect(mix);const q=rlSfxFile(n,o);if(q&&me.buf[q.f])return real(p,t,q,o);if(S[n]&&!(q&&!q.f))S[n](p,t,{...o,g:(o.g||1)*(LOUD[n]||1)})}});
}

/* ---------- in a battle ---------- */
const RLBS={S:null,got:{},nap:0,last:{},n:0,since:0,el:null,by:null,line:null,lines:{},busy:0,roam:[]};
const rlSfxGet=f=>{const s=RLBS.S;if(!s||RLBS.got[f])return;RLBS.got[f]=1;const to=s.buf,ver=((document.querySelector('script[src*="realm-battlesound"]')||{}).src||'').split('?')[1]||'';rlSfxBytes(f,ver).then(a=>s.ctx.decodeAudioData(a)).then(d=>{to[f]=d}).catch(()=>{RLBS.got[f]=0})};
// fetches the recordings this battle can need: the ones for everybody, and those of the champions, enemies and magic in it, also of its later waves
function rlSfxLoad(){const s=RLBS.S,b=rlUI().b;if(!s||!b||!b.B)return;const all=[...b.B.all(),...(b.B.waves||[]).flat().map(d=>({...d,side:1}))],ai=rlAiSounds(),of=ai+all.map(u=>rlSfxKey(u)+u.el).join();if(RLBS.of===of)return;RLBS.of=of;
  if(ai!==RLBS.ai){RLBS.ai=ai;RLBS.got={};s.buf={}}   // another student: other files
  const has=new Set(all.flatMap(u=>[rlSfxWho(u),rlSfxKind(u)]));
  const get=rlSfxGet;
  for(const[k,q]of Object.entries(RL_SFX_FILE)){if(!q||!q.f)continue;const w=q.for||(k.split(':')[1]||'').split('.')[0];if(!w||has.has(w))get(q.f)}
  for(const u of all){const k=rlSfxKey(u);if(RL_MOVES[k])get('move-'+(RL_MOVES[k][2]||k));if(RL_FEET[k])get('step-'+RL_FEET[k][0])}}
// the recordings of a scene outside battles, asked for a little before it comes (realm-summon.js, realm-rise.js)
function rlSfxNeed(w){const L=Object.values(RL_SFX_FILE).filter(q=>q&&q.for===w).map(q=>q.f);if(RLBS.S&&L.every(f=>RLBS.got[f])||!rlSfxOn())return;L.forEach(rlSfxGet)}
// ends a recording early and softly. h: what rlSfx returned
function rlSfxFade(h,len=.25){if(!h||!RLBS.S)return;const t=RLBS.S.ctx.currentTime,g=h.v.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+len);h.s.stop(t+len+.02)}
// ready to play right now? Browsers only allow sound after the first key or tap, and by a battle there has always been one
function rlSfxOn(){const v=typeof rlSoundNow==='function'?rlSoundNow():0;if(!v||document.hidden)return null;
  if(!RLBS.S){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    try{let c;try{c=new C({latencyHint:'interactive',sampleRate:32000})}catch(e){c=new C()}RLBS.S=makeBattleSound(c);RLBS.S.out.gain.value=v*v*RL_SFX_GAIN}catch(e){return null}}
  const c=RLBS.S.ctx;if(c.state!=='running')c.resume().catch(()=>{});RLBS.S.volume(v);rlSfxLoad();
  // the audio engine sleeps once the battle is over
  clearTimeout(RLBS.nap);const nap=()=>{RLBS.nap=setTimeout(()=>rlUI().b||performance.now()<RLBS.busy?nap():c.suspend().catch(()=>{}),6000)};nap();return RLBS.S}
// the same sound twice in a moment is one sound, and a crowd of them stays a few: an area skill hits everyone at once
// and a sign that comes up over one ally after another sounds once for the whole team
const SFX_TEAM={shield:900,buff:700,debuff:700,heal:500,block:350,stun:500};
// a skill with a recording is heard by itself: none of the made sounds plays under it (Albert)
const SFX_UNDER=new Set(['charge','shot','swing','hit','big','block','buff','debuff','shield','heal','stun','miss']);
// Albert: "casino sound effects" when a buff goes on. These signs are only seen now, unless a recording says otherwise; 'start', 'pre' and 'next' have no made sound
const SFX_QUIET=new Set(['start','pre','next','heal','revive','buff','debuff','shield','stun','ready']);
const rlSfxReal=(n,o)=>{const q=rlSfxFile(n,o);return !!(q&&RLBS.S&&RLBS.S.buf[q.f])};
function rlSfx(n,o={},wait=0){if(RLBS.line&&(SFX_UNDER.has(n)||n==='start'||n==='pre'||n==='next'))return;if((SFX_QUIET.has(n)||RLBS.only&&SFX_UNDER.has(n))&&!rlSfxReal(n,o))return;const now=performance.now()+wait*1000,key=n+(o.kind||''),was=now-(RLBS.last[key]||-1e9);if(was<45)return;if(SFX_TEAM[n]&&was<SFX_TEAM[n]/vSp()){RLBS.last[key]=now;return}if(now-RLBS.since>70){RLBS.since=now;RLBS.n=0}if(RLBS.n>=4)return;
  const s=rlSfxOn();if(!s)return;RLBS.last[key]=now;RLBS.n++;try{return s.play(n,o,s.ctx.currentTime+.005+wait)}catch(e){}}
// a light Drake still breathes fire (Albert), and a light Specter's claws are no holy light
const rlSfxKind=u=>u.kind!=='hero'&&u.id==='drake'&&u.el==='light'?'fire':u.kind!=='hero'&&u.id==='specter'?'dark':SFX_KIND[u.kind==='hero'?u.id:'m:'+u.id]||(u.kind==='hero'?'light':u.el==='water'&&u.side&&typeof rlFoeReg==='function'&&rlFoeReg(u.el)==='s'?'ice':u.el);
// whose recordings he plays in RL_SFX_FILE: a champion's by his id, a monster's by m_ and its own (a crab is a champion too)
const rlSfxWho=u=>u.kind==='hero'?u.id:'m_'+u.id;

/* ---------- recordings that follow a whole move (realm-movesound.js) ----------
   Everything of it is set for its own moment as soon as the figure begins to move: the wind-up, the blow and the way home. Then no other sound of this skill plays. */
const rlSfxKey=u=>u.kind==='hero'?u.id:u.boss&&RL_BOSSES[u.name]?'b-'+RL_BOSSES[u.name]:'e-'+(typeof rlMonArt==='function'?rlMonArt(u):u.id).replace(/^cap_/,'');
// the recordings of skill n (1 to 4) of this fighter, once they have arrived
function rlSfxLine(u,n){const k=rlSfxKey(u),M=RL_MOVES[k],L=M&&M[1][n],f=M&&'move-'+(M[2]||k);return L&&RLBS.S&&RLBS.S.buf[f]?{uid:u.uid,f,P:M[0],L}:null}
function rlSfxLinePlay(o,blow){const s=rlSfxOn(),sp=vSp(),pan=rlSfxPan(o.uid);o.on=[];if(!s)return;
  for(const[i,t,g]of blow?[o.L.reduce((a,b)=>b[2]>a[2]?b:a)]:o.L){const[from,len]=o.P[i];o.on.push(s.part(o.f,from,len,{t:blow?0:t/sp,g,rate:.97+.06*Math.random(),pan,max:sp>1?Math.max(.45,len/sp):99}))}}
// he falls in the middle of his move: what is still to come stays silent
function rlSfxLineStop(uid){const o=RLBS.lines[uid];if(o&&o.on){const t=RLBS.S.ctx.currentTime;for(const x of o.on)if(x&&x.at>t)x.s.stop();o.on=[]}}
// his feet while he runs for `time` seconds, his clip at `rate` (bhRun in realm-view.js)
function rlSfxFeet(u,rate,time){const F=RL_FEET[rlSfxKey(u)],s=F&&rlSfxOn();if(!s||!s.buf['step-'+F[0]])return;const P=RL_STEPS[F[0]],T=F[3],n=T.length,gap=(T[n-1]-T[0])/(n-1),sp=vSp(),pan=rlSfxPan(u.uid);let j=Math.random()*6|0;
  for(let i=0;i<40;i++){const t=(i<n?T[i]:T[n-1]+gap*(i-n+1))/rate;if(t>time-.02)break;const[from,len]=P[j++%P.length];s.part('step-'+F[0],from,len,{t:t/sp,g:F[2]*(.88+.24*Math.random()),rate:F[1]*(.96+.08*Math.random()),pan:pan+.08*(-1)**i})}}
/* A roaming boss in the open world (realm-roam.js): r is the letter of its land, what: the move it was told to make (m: that message), 'won' or 'gone', 'ready' (its recordings are fetched)
   or 'stop' (what it was about to do is off). far: how far away it is, side: -1 to 1, from which side it is heard. The sounds of a move hang on its blows, which come sooner the angrier it is */
function rlSfxRoam(r,what,m,far=0,side=0){const f='move-r-'+r,R=RL_ROAMS[r],A=RLBS.roam;
  if(what==='stop'){if(RLBS.S)for(const x of A.splice(0))if(x.at>RLBS.S.ctx.currentTime)x.s.stop();return}
  const s=R&&rlSfxOn();if(!s)return;if(!s.buf[f])return rlSfxGet(f);const C=R[1][what],near=Math.min(1,Math.max(0,1-(far-16)/30));if(!C||!near)return;rlSfxRoam(r,'stop');let L=[[0,'']];
  if(m&&m.rings)L=Array.from({length:m.rings},(_,i)=>[(m.in+i*m.gap)/1000,'ring']);
  else if(m&&m.haz)L=m.haz.filter((z,i)=>m.haz.findIndex(q=>q.T===z.T)===i).map(z=>[z.T,z.look]).sort((a,b)=>a[0]-b[0]);else if(m)L=[[m.in/1000,'']];
  // more blows than there were on the sample: the last one again, when it looks the same
  L.forEach(([t,look],i)=>{const c=C[Math.min(i,C.length-1)];if(c[0]!==look)return;for(const[n,dt,g,run]of c[1]){const[from,len]=R[0][n],at=Math.max(0,t+dt),x=s.part(f,from,len,{t:at,g:g*near,rate:.97+.06*Math.random(),pan:side*.5,max:run&&m.go?m.go.ms/1000+.15:99});if(x)A.push(x);RLBS.busy=Math.max(RLBS.busy,performance.now()+(at+len)*1000)}})}
// one step of his feet, or a beat of his wings (wing), in `wait` seconds: quiet, louder only close to him, and nothing of a move or a fight is stopped by it
const RB_NEAR=6,RB_FAR=34;   // up to here as loud as it gets, from here on silent, in meters
function rlSfxRoamStep(r,wing,wait,soft,far,side){const Q=RL_ROAMSTEPS[r];if(!Q||far>RB_FAR+8||wing&&!Q[2])return;const s=rlSfxOn();if(!s)return;const f=(wing?'move-r-':'step-r-')+r;
  if(!s.buf[f]){const now=performance.now();if(now>(RLBS.ask||0)){RLBS.ask=now+4000;rlSfxGet(f)}return}   // it is fetched on his way here; without a connection it asks again only now and then
  const near=Math.min(1,Math.max(0,(RB_FAR-far)/(RB_FAR-RB_NEAR)))**2;if(near<.01)return;const n=wing?0:RLBS.foot=((RLBS.foot||0)+1+(Math.random()*3|0))%Q[1].length,[from,len]=wing?RL_ROAMS[r][0][Q[2][0]]:Q[1][n];
  s.part(f,from,len,{t:wait,g:(wing?Q[2][1]:Q[0])*soft*near*(.88+.24*Math.random()),rate:.96+.08*Math.random(),pan:side*.5})}
function rlSfxPan(uid){const p=typeof rlbPt==='function'&&rlbPt(uid);return p&&VFX.W?Math.max(-.6,Math.min(.6,(p.x/VFX.W-.5)*1.3)):0}
const rlSfxUnit=uid=>{const b=rlUI().b;return b&&b.B.find(+uid)};
function rlSfxMove(uid,k,lead){const u=rlSfxUnit(uid);if(!u||!u.sk[k])return;
  const line=RLBS.lines[u.uid];if(line){if(!line.on)rlSfxLinePlay(line);return}
  const s=u.sk[k],sp=vSp(),l=Math.max(.06,lead/sp),pan=rlSfxPan(uid),ring=document.querySelector(`#rlu-${CSS.escape(uid)} .rlb-ring`),foe=s.tg==='e1'||s.tg==='eA';
  // someone who ran up to the enemy swings; everyone else casts from where they stand
  if(foe&&ring&&ring.style.visibility==='hidden'&&s.tg==='e1'){const o={len:l,pan,who:rlSfxWho(u),sk:k+1};RLBS.only=rlSfxReal('swing',o)||rlSfxReal('hit',o);const q=rlSfxReal('swing',o)?rlSfxFile('swing',o):{};rlSfx('pre',o);for(const a of[0,...(q.again||[])])rlSfx('swing',o,a/sp);return}   // his magic's recording never plays here, so it must not mute the blow
  const kind=rlSfxKind(u);rlSfx('charge',{kind,who:rlSfxWho(u),sk:k+1,len:l,pan,g:foe?1:.7});if(foe||RL_SFX_FILE['shot:'+rlSfxWho(u)+'.'+(k+1)]){
    const o={kind,who:rlSfxWho(u),sk:k+1,pan,g:.8},f=rlSfxFile('shot',o)||{},q=rlSfxReal('shot',o)?f:{};if(!q.jumps)for(const a of[0,...(q.again||[])])rlSfx('shot',o,l+a/sp);if(f.next)rlSfx('next',o,l+f.next/sp)}}
// a champion's own way home (realm-arenafx.js, renbattle/fx/): which moment of it (WAY above), and how many seconds it lasts
function rlSfxWay(uid,kind,len=0){const u=rlSfxUnit(uid);if(u&&RLBS.lines[u.uid])return;rlSfx('way',{kind,who:u&&u.kind==='hero'?u.id:'',sk:kind,len:len/vSp(),pan:rlSfxPan(uid)})}
function rlSfxShot(u,k){const o={kind:rlSfxKind(u),who:rlSfxWho(u),sk:k+1,pan:rlSfxPan(u.uid),g:.8};if(rlSfxReal('shot',o))rlSfx('shot',o)}
const SFX_FX={shield:'shield',bulwark:'shield',guard:'shield',ward:'shield',rime:'shield',stun:'stun',daze:'stun',drowsy:'stun',taunt:'debuff'};
const SFX_EV={heal:'heal',revive:'revive',reborn:'revive',held:'shield',ready:'ready',counter:'buff',again:'buff',skip:'stun',doze:'stun',miss:'miss',lost:'miss',resist:'block',guarded:'block',cleanse:'buff',strip:'debuff',rope:'debuff',bound:'debuff',tempo:'buff',wave:'wave'};
const SFX_BURST={toxic:'dark',rift:'light',zap:'bolt',frozen:'ice',det:'fire',iced:'ice'};
function rlSfxEvent(e,B){const pan=e.u?rlSfxPan(e.u):0;
  if(e.k==='act'){const u=B.find(e.u),s=u.sk[e.s],foe=s.tg==='e1'||s.tg==='eA';RLBS.el=foe&&s.m>0?rlSfxKind(u):null;RLBS.who=rlSfxWho(u);RLBS.t=e.t;RLBS.sk=e.s+1;RLBS.hits=0;RLBS.melee=foe&&s.tg==='e1'&&e.s===0&&rlbMelee(u,e.s);
    const o={kind:rlSfxKind(u),who:rlSfxWho(u),sk:e.s+1};rlSfxOn();RLBS.only=(RLBS.melee?['swing','hit']:foe?['charge','shot','hit']:['charge']).some(n=>rlSfxReal(n,o))||!foe&&s.fx.some(f=>{const n=/^heal/.test(f[0])?'heal':SFX_FX[f[0]];return n==='heal'||n==='shield'?rlSfxReal(n,o):false});
    const line=RLBS.line=RLBS.lines[e.u]=rlSfxLine(u,e.s+1);if(line)RLBS.only=true;
    if(!STILL&&rlSfxReal('start',o)){RLBS.only=true;const q=rlSfxFile('start',o);rlSfx('start',{...o,pan,len:q.len/vSp()},(q.late||0)/vSp())}
    if(e.s===(u.tale?3:2)&&!STILL)rlSfx('big',{g:u.side?.8:1});
    // a fighter without a 3D figure on the field, or a battle without movement: nothing will call rlSfxMove
    if(STILL||!window.RlFig3d||!RlFig3d.has(e.u)){if(line)return rlSfxLinePlay(line,true);const w=e.s===2&&!STILL?.38/vSp():0,m={...o,pan,len:.2,g:.8};rlSfx(RLBS.melee?'swing':'shot',m,w);if(!RLBS.melee)rlSfx('next',m,w+.2)}return}
  if(e.k==='hit'){if(e.dot){const u=B.find(e.u);return rlSfx('dot',{kind:u&&u.fx.some(f=>f.k==='poison')?'leaf':'fire',pan})}
    const o={kind:RLBS.el,who:RLBS.who,sk:RLBS.sk,crit:e.crit,weak:e.adv<0,pan,g:RLBS.melee?1:.9};if(!RLBS.hits++&&rlSfxReal('hit',o)&&rlSfxFile('hit',o).rest)return;
    return rlSfx('hit',o)}
  if(e.k==='fx'){if(e.f==='windup')return rlSfx('warn',{pan});if(e.f==='freeze')return rlSfx('hit',{kind:'ice',weak:1,pan,g:.7});return rlSfx(SFX_FX[e.f]||(RL_FX[e.f]&&RL_FX[e.f].buff?'buff':'debuff'),{pan})}
  if(e.k==='atb')return rlSfx(e.v>0?'buff':'debuff',{pan,g:.7});
  if(e.k==='die'){const u=B.find(e.u);rlSfxLineStop(e.u);return rlSfx('die',{pan,own:u&&!u.side})}
  if(SFX_BURST[e.k])return rlSfx('hit',{kind:SFX_BURST[e.k],crit:e.k!=='iced',weak:e.k==='iced',pan});
  if(SFX_EV[e.k])rlSfx(SFX_EV[e.k],{pan},e.k==='wave'&&!STILL?.52/vSp():0)}
function rlSfxEnd(won){rlSfx(won?'win':'lose',{},.15)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RLBS.S)RLBS.S.ctx.suspend().catch(()=>{})});
