/* The Realm's music: one quiet song that runs through the whole Realm, and another one for battles.
   Loudness is kept with the other sound settings of this device (RLSO in realm-menu.js): the speaker button and the
   teacher's switch silence both, and the menu has a slider for the music alone.

   A file holds a little more than one round of its song: what comes after `to` is the same as what comes after `from`,
   so the jump back can't be heard, however a browser counts the first samples of an mp3.
   gain: how loud the song is with the slider all the way up */
const RL_SONGS={
  realm:{f:'audio/realm-theme.mp3',from:.25,to:36.18798,gain:.45,fade:1.2},
  battle:{f:'audio/realm-battle.mp3',from:36.1,to:73.89531,gain:.75,fade:.15},   // plays its opening once, then goes round
};
const RLMU={ctx:null,out:null,buf:{},on:null,src:null,g:null,at:{realm:0},t0:0,level:-1,nap:0};
const rlMusicLevel=()=>rlSoundNow()?(RLSO.m/100)**2:0;
function rlMusicWant(){if(ui.mode!=='student'||ui.sTab!=='realm'||document.hidden||!rlMusicLevel()||rlPaused())return null;const b=rlUI().b;return b&&!b.res?'battle':'realm'}
// where in the song we are, so the Realm's song carries on after a battle
function rlMusicPos(k){const S=RL_SONGS[k],t=RLMU.ctx.currentTime-RLMU.t0+RLMU.from;return t<S.to?t:S.from+(t-S.from)%(S.to-S.from)}
function rlMusicLoad(k){const M=RLMU;if(M.buf[k])return;M.buf[k]='wait';
  fetch(RL_SONGS[k].f+'?v='+(typeof siteV==='function'?siteV():'')).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>M.ctx.decodeAudioData(a,ok,no))).then(b=>{M.buf[k]=b;rlMusicStep()}).catch(()=>{M.buf[k]=null;M.bad=(M.bad||0)+1})}
function rlMusicStop(fade){const M=RLMU;if(!M.src)return;if(M.on==='realm')M.at.realm=rlMusicPos('realm');const t=M.ctx.currentTime;M.g.gain.cancelScheduledValues(t);M.g.gain.setTargetAtTime(0,t,fade/3);M.src.stop(t+fade*2);M.src=M.g=M.on=null}
// called a few times a second while the Realm is open, and once when it closes
function rlMusicStep(){const M=RLMU,k=rlMusicWant();
  if(!k){if(!M.ctx)return;rlMusicStop(.4);if(!M.nap)M.nap=setTimeout(()=>{M.nap=0;if(!M.on)M.ctx.suspend().catch(()=>{})},1000);return}
  // browsers only allow sound after the first key or tap
  if(!M.ctx){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{M.ctx=new C({latencyHint:'playback',sampleRate:32000})}catch(e){try{M.ctx=new C()}catch(e){return}}M.out=M.ctx.createGain();M.out.gain.value=0;M.out.connect(M.ctx.destination)}
  clearTimeout(M.nap);M.nap=0;if(M.ctx.state!=='running'){M.ctx.resume().catch(()=>{});if(M.ctx.state!=='running')setTimeout(()=>{if(M.ctx.state==='running')rlMusicStep()},120)}
  const v=rlMusicLevel();if(v!==M.level){M.level=v;M.out.gain.setTargetAtTime(v,M.ctx.currentTime,.08)}
  if((M.bad||0)>3)return;const b=M.buf[k];if(!b)rlMusicLoad(k);if(!b||b==='wait'){if(M.on&&M.on!==k)rlMusicStop(1);return}
  if(k==='realm'&&!RlComic.get('world'))rlMusicLoad('battle');   // so a battle starts with its music. It is large, so not while the world still loads
  if(M.on===k||M.ctx.state!=='running')return;
  rlMusicStop(k==='battle'?.35:1);const S=RL_SONGS[k],t=M.ctx.currentTime,s=M.ctx.createBufferSource(),g=M.ctx.createGain(),at=k==='realm'?M.at.realm||S.from:0;
  s.buffer=b;s.loop=true;s.loopStart=S.from;s.loopEnd=S.to;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(S.gain,t,S.fade);s.connect(g);g.connect(M.out);s.start(t,at);Object.assign(M,{src:s,g,on:k,t0:t,from:at})}
document.addEventListener('visibilitychange',()=>{if(RLMU.ctx)rlMusicStep()});
