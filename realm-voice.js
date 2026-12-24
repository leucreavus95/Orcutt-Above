"use strict";
/* ================================================================
   REALM VOICES: the people of the story say their lines out loud.
   A line starts when its words appear and stops when the student
   goes on. The button beside the name plays it again.

   One small mp3 per line, in audio/voice. Its name comes from who
   speaks and what is said (rlVoiceKey), so a line whose words change
   needs a new recording, and a line without one simply stays silent.
   RL_VOICED lists what exists, so nothing is asked for in vain.
   Loudness is kept with the other sound settings of this device
   (RLSO in realm-menu.js); s is the slider for voices. The speaker
   button and the teacher's switch silence them too.
   Loaded after every file that adds words to the story.
   ================================================================ */
const RL_VOICED=new Set(('cook-15ah2fm cook-1k1yvx7 cook-atkbw7 corin-1srmcwm corin-cmd8en corin-dbvonl corin-fm5vx0 corin-zz5nls dot-10fmbc dot-10tn1p0 dot-15umxl8 dot-1awqmge dot-1d519de dot-1dk1ge7 dot-1f3yn00 dot-1l59k6m dot-1rtr7gx dot-1si2n93 dot-1svzllq dot-1u3txir dot-1u49vu1 dot-1uzgenj dot-1ypq7pf dot-3t6hmq dot-53e3hg dot-6vyjur dot-9qskty dot-a5apr6 dot-bqwh1c dot-dolf4j dot-dw3r7d dot-g9ommx dot-id3oet dot-ifori9 dot-jcp2el dot-jnxtor dot-k0lpal dot-qq35g7 dot-qrip9m dot-wmkrnm dot-z5vizo driver-17tniam farmer-17787gg farmer-1ay0xzg farmer-1h3ukw7 farmer-ohfwt8 farmer-okk0d6 farmer-xvhaza fenn-10zcdhl fenn-162bi4i fenn-16lc0z6 fenn-18frk7s fenn-1qlrajh fenn-62zloa fenn-lsq0sy fenn-obghaj flora-19uuet1 flora-val6iu ilse-10zs7zq ilse-15lxzvh ilse-1bmj303 ilse-1demc4o ilse-1qff6cb ilse-1qh5s02 ilse-1qyeuld ilse-2dnw92 ilse-d86hlt ilse-mvkidd ilse-qs88ck ilse-rykvc ilse-tjm0qt ilse-zk7o7t ivo-1691idg ivo-2zyl3t ivo-4hvh29 jory-16a3cee jory-1dfa4dk jory-1ijrqho jory-6bv7su jory-71zjw0 jory-7r2amg jory-c48d2j jory-c5pigz jory-d60xxt jory-jw00ef jory-swhcsp jory-u5g3np jory-welllo marta-1204rk marta-13dk52t marta-13kzaqk marta-1dqd6tl marta-1oc5hjm marta-1pw5zr8 marta-1sah14x marta-5w2u6s marta-7jb133 marta-mpv9n2 marta-nh20gi marta-p1kbp4 marta-p7bxuv maud-39tub4 maud-tw10dr miller-11aohqq miller-11l1o35 miller-1l2e5iu miller-1lirg93 miller-1olzyru miller-1otlcfc miller-1rlit49 miller-1s81ki3 miller-1syzprd miller-1u5bedd miller-8d89l8 miller-a09y1a miller-d5cgo7 miller-jvjw5p miller-ns2inh miller-oub6pj miller-scqn2m miller-xq7b3f miller-xqx56m nerys-1032dm7 nerys-11teipf nerys-16u5rvl nerys-fi3tvi nerys-geoqad nerys-o51k7m nerys-pk1a1l nerys-qlhe3h nerys-tofdcq nerys-tovc4k nerys-uvffdi odette-14l267c odette-1a4lvyb odette-1abzmg4 odette-1ckb2xy odette-1hv4b5e odette-1kaxoc3 odette-1pg9e5m odette-1rd8bmz odette-1udcfn8 odette-1ve4ugj odette-3tur0g odette-4xac03 odette-6h33o0 odette-71acap odette-ggwrwi odette-hs37rd odette-nb95cn odette-o8z08a odette-qgwdhr odette-r8coiq odette-sqera3 odette-vqv8p1 odette-wz1bqt odette-zvapfy oona-14aclx3 oona-1keud64 oona-1qbok5w oona-g3bggu oona-oxp99b pip-1svrj4a pip-49w8y5 remy-11xizua remy-1cm4sz remy-of6znh remy-qq54a8 silas-1m1bz9q silas-1mxc130 silas-1s97rm5 silas-lvjn0r silas-m8qvml silas-mbrkfk silas-mk61ov silas-ni644v silas-nvhsez silas-srbdy7 silas-vvisvy silas-wzj6cg silas-yj0vin smith-6w48ij tobi-1ahgegj tobi-1k7jgqw tobi-m0lx9u tobi-o79xe9 wren-1hnfehj wren-lu37jr wren-rwobwo').split(' ').filter(Boolean));
function rlVoiceKey(who,t){let h=5381;for(let i=0;i<t.length;i++)h=(Math.imul(h,33)^t.charCodeAt(i))>>>0;return who+'-'+h.toString(36)}
const RLVO={a:null,next:null,c:null,i:-1,key:''};
const rlVoiceLevel=()=>rlSoundNow()?Math.min(1,rlSoundNow()*1.5)*((RLSO.s)/100):0;   // a little louder than the world, so words come through
const rlVoiceUrl=k=>'audio/voice/'+k+'.mp3?v='+(typeof siteV==='function'?siteV():'');
// the song steps back while somebody speaks
function rlVoiceDuck(on){const M=RLMU;if(M.ctx&&M.out)M.out.gain.setTargetAtTime(Math.max(0,M.level)*(on?.4:1),M.ctx.currentTime,on?.1:.4)}
function rlVoiceStop(){const a=RLVO.a;if(!a)return;a.onended=a.onerror=null;a.pause();RLVO.a=null;rlVoiceDuck(false);rlVoiceMark()}
function rlVoiceMark(){const b=RLSC.el&&RLSC.el.querySelector('.rl-again');if(b)b.classList.toggle('on',!!RLVO.a)}
function rlVoicePlay(k){rlVoiceStop();const v=rlVoiceLevel();if(!k||!v)return;
  const a=RLVO.next&&RLVO.next.k===k?RLVO.next.a:new Audio(rlVoiceUrl(k));RLVO.next=null;a.volume=v;RLVO.a=a;
  a.onended=a.onerror=()=>{if(RLVO.a===a)rlVoiceStop()};rlVoiceDuck(true);rlVoiceMark();
  const p=a.play();if(p)p.catch(()=>{if(RLVO.a===a)rlVoiceStop()})}   // before the first tap a browser keeps quiet
const rlVoiceLine=(c,i)=>{const q=c&&c.talk&&c.talk[i],k=q&&rlVoiceKey(q[0],q[1]);return k&&RL_VOICED.has(k)?k:''};
// called after each time the scene is drawn: a new line starts to speak, the same line drawn again doesn't
function rlVoiceStep(){const c=RLSC.on,i=c?c.i:-1,k=rlVoiceLine(c,i);
  if(k&&rlVoiceLevel()&&RLSC.el){const h=RLSC.el.querySelector('.rl-words>.rl-kicker');if(h&&!h.querySelector('.rl-again'))h.insertAdjacentHTML('beforeend',`<button class="rl-again" data-a="rlVoiceAgain" title="Hear it again" aria-label="Hear it again">${rlMenuIcon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')}</button>`)}
  if(RLVO.c===c&&RLVO.i===i){rlVoiceMark();return}
  RLVO.c=c;RLVO.i=i;RLVO.key=k;rlVoicePlay(k);
  const n=rlVoiceLine(c,i+1);if(n&&rlVoiceLevel()){const a=new Audio();a.preload='auto';a.src=rlVoiceUrl(n);RLVO.next={k:n,a}}}   // the next one is ready when it is needed
const _rlSceneDrawV=rlSceneDraw;rlSceneDraw=function(){_rlSceneDrawV();rlVoiceStep()};
const _rlSceneShowV=rlSceneShow;rlSceneShow=function(){_rlSceneShowV();if(!rlSceneOk()||rlSceneCovered())rlVoiceStop()};
const _rlSoundSetV=rlSoundSet;rlSoundSet=function(o){_rlSoundSetV(o);const v=rlVoiceLevel();if(!v)rlVoiceStop();else if(RLVO.a)RLVO.a.volume=v};
document.addEventListener('visibilitychange',()=>{if(document.hidden)rlVoiceStop()});
REALM_ACTIONS.rlVoiceAgain=()=>{if(RLVO.a)rlVoiceStop();else rlVoicePlay(RLVO.key)};
document.head.insertAdjacentHTML('beforeend',`<style>
.rl-again{all:unset;box-sizing:border-box;display:inline-grid;place-items:center;width:34px;height:34px;margin:-10px 0 -10px 6px;border-radius:9px;cursor:pointer;color:#cfc6ea;vertical-align:middle}
.rl-again svg{width:20px;height:20px}.rl-again:hover,.rl-again.on{color:#ffd23f}.rl-again:focus-visible{outline:2px solid #ffd23f}
</style>`);
