"use strict";
/* ================================================================
   THE WAY INTO THE REALM.
   The Realm's code is big, and many visits never open it. So its files wait in index.html as
   <script src="realm-....js" type="text/realm">, which a browser leaves alone, and realmUp() loads them in that order.
   A new file of the Realm gets such a line too.

     await realmUp();                 // everything is there (at once, if it already was)
     realmLate(()=>rlHmForget(id));   // now if the Realm is there, otherwise as soon as it is

   They load when a student opens the Realm, or Play while the boss is on it, and when a teacher opens the Realm's row, flips its
   switch or removes a student. While the Realm is closed, students don't load them. A teacher's page never asks for them by itself.
   This file holds what the rest of the site needs to know about the Realm without them.
   ================================================================ */
const RL_SET_DEFAULT={on:true,pointsPerStone:30,startStones:3,odds:{1:40,2:30,3:20,4:9,5:1},sure:{stones:50,uncommons:40,rares:30,epics:20,legends:10},energy:true,energyMax:60,energyMin:3,arena:true,arenaDaily:6,arenaScope:'class',market:true,island:false,breaks:[],live:true,sound:true,mathSkills:true,mathTime:30,auto:true,tutSkip:false,maint:true,tester:'',maintMsg:'We\u2019re adding updates to the Realm. It will be back soon.'};
// class points fill s.gemBank, 100 for one white summon stone (it held gems before). What pts points add to it, and how many points are missing for the next stone (0: points give none)
const rlBankFor=pts=>rlCfg().pointsPerStone>0?pts*100/rlCfg().pointsPerStone:0,
  rlStoneNext=s=>Math.ceil(Math.max(0,100-((s.gemBank||0)%100))*rlCfg().pointsPerStone/100-.001);
const rlCfg=()=>({...RL_SET_DEFAULT,...((typeof state!=='undefined'&&state&&state.settings&&state.settings.realm)||{}),odds:{...RL_SET_DEFAULT.odds,...(((typeof state!=='undefined'&&state&&state.settings&&state.settings.realm)||{}).odds||{})},sure:{...RL_SET_DEFAULT.sure,...(((typeof state!=='undefined'&&state&&state.settings&&state.settings.realm)||{}).sure||{})}});
// a class's island: its own id, or the one the teacher linked it to (realm-home.js)
const rlHmIsle=cid=>{const c=C(cid);return c&&c.isle||cid};
// the test accounts, one in each class. Only a teacher can change a student's name (firestore.rules)
const rlTestAccount=id=>{const s=id&&S(id);return!!s&&/^mr\.? a\.? test account$/i.test(String(s.name||'').trim().replace(/\s+/g,' '))};
/* ElevenLabs sounds and voices: who may hear them? Its rules want a written yes for a site for people under 18 (asked Dec 24, 2026).
   'off' = nobody, 'test' = only Albert's test accounts, 'all' = everyone, once that yes is there. All others hear the free ones.
   Ask rlAiSounds() when a sound is about to play: the student on the screen can change without a reload. */
const RL_AI_SOUNDS='off';
const rlAiSounds=()=>RL_AI_SOUNDS==='all'||RL_AI_SOUNDS==='test'&&rlTestAccount(ui.sId);
// the sound effects that have such a file, in audio/sfx/ai under the same name. Nobody else's page ever asks for one
const RL_AI_SFX=new Set(['nyx-dark','nyx-blade','nyx-cut','golem-arm','golem-fist','ui-skill','ui-target']);
// the bytes of a sound effect: theirs if it may play here, otherwise (or if it doesn't come) the free one
const rlSfxBytes=async(f,ver)=>{const get=u=>fetch('audio/sfx/'+u+'.mp3?'+ver).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()});
  return RL_AI_SFX.has(f)&&rlAiSounds()?get('ai/'+f).catch(()=>get(f)):get(f)};
// is the Realm closed for whoever is looking? Paused, the teacher, the test accounts and the chosen test student still get in. With its switch off it isn't there for any student
function rlPaused(){const c=rlCfg();if(!c.on&&!(typeof isTeach==='function'&&isTeach()))return true;return!!c.maint&&!(typeof isTeach==='function'&&isTeach())&&!(c.tester&&c.tester===ui.sId)&&!rlTestAccount(ui.sId)}
// closed in the middle of a fight, one with a roaming boss included: it may be finished and pays as always. Only once its result is put away does the notice come
const rlMidFight=()=>!!(ui.rl&&ui.rl.b)||RLUP.on&&rlRbBusy();
const rlOut=()=>rlPaused()&&!rlMidFight();
function rlMaintNote(){const m=rlCfg().maintMsg;return(m&&String(m).trim())||RL_SET_DEFAULT.maintMsg}
function rlMaintView(){
  return`<div class="panel rl-maint"><div class="rl-maint-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.3"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1L5.3 5.3"/></svg></div>
  <h3>The Realm is closed for updates</h3><p>${esc(rlMaintNote())}</p>
  <p class="muted">Your summon stones keep adding up from class points while it is down, and your champions and progress are safe.</p></div>`;
}
let rlGL=null;
const rl3dOn=()=>{if(rlGL==null)try{const c=document.createElement('canvas');rlGL=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){rlGL=false}return rlGL};
// can this student (or, on the teacher's page, a student) get into the Realm now?
const rbOpen=()=>rlCfg().on&&rl3dOn()&&(ui.mode==='student'?!rlPaused():!rlCfg().maint);

/* ---------- loading ---------- */
const RLUP={on:false,job:null,bad:false,half:false};
const rlFiles=()=>[...document.querySelectorAll('script[type="text/realm"]')].map(e=>e.src);
const rlGet=async src=>{for(let i=1;;i++)try{const r=await fetch(src);if(!r.ok)throw new Error(r.status+' '+src);return await r.arrayBuffer()}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,700*i))}};
const rlRun=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.async=false;e.onload=ok;e.onerror=()=>no(new Error('Could not run '+src));e.src=src;document.head.append(e)});
/* First every file is fetched, and only then does the first one run, from the browser's cache: a file that is missing halfway
   would leave the Realm half built. Should that ever happen, only a fresh page helps (half). */
function realmUp(){return RLUP.job||(RLUP.job=(async()=>{
  if(RLUP.half)throw new Error('The Realm is half built');
  RLUP.bad=false;const files=rlFiles();
  await Promise.all(files.map(rlGet));
  RLUP.half=true;await Promise.all(files.map(rlRun));
  RLUP.half=false;RLUP.on=true;realmBind()})().catch(e=>{RLUP.job=null;RLUP.bad=true;console.warn(e);throw e}))}
const realmFail=()=>toast('The Realm did not load. Check your internet connection and try again.');
function realmLate(f){if(RLUP.on)return f();realmUp().then(f,()=>{realmFail();render()})}
const realmSorry=(h,t)=>`<div class="panel rl-maint"><h3>${h}</h3><p>${t}</p><button class="btn pri" data-a="realmAgain">Try again</button></div>`;
// the teacher is about to look at a student's Realm: an older copy of the save on this page must not be shown, let alone saved (rlForget in realm-core.js)
const realmFresh=sid=>{if(RLUP.on&&sid&&typeof isTeach==='function'&&isTeach())rlForget(sid)};
// a page of the Realm: what to show until its code is there
function realmPage(view,...a){if(RLUP.on)return view()(...a);
  if(RLUP.bad)return realmSorry('The Realm did not load','Check your internet connection and try again.');
  const show=()=>{if(document.getElementById('realm-wait'))render()};realmUp().then(show,show);
  return`<div class="loading" id="realm-wait">Opening the Realm…</div>`}
// the student's Realm. Closed, it needs nothing but the notice
const realmTab=s=>rlPaused()&&!RLUP.on?rlMaintView():realmPage(()=>sRealm,s);
const realmTeach=()=>realmPage(()=>tRealm);
/* A student who may go in will probably do so. Once their page has settled, the files are fetched one by one, behind everything
   else, and kept in the browser's cache without running, so that the Realm opens as fast as if it had been there all along. */
let rlAhead=false;
function realmSoon(){if(rlAhead||RLUP.job||rlPaused()||typeof isTeach==='function'&&isTeach()||(navigator.connection||{}).saveData)return;rlAhead=true;
  setTimeout(async()=>{try{for(const f of rlFiles()){if(RLUP.job)return;await(await fetch(f,{priority:'low'})).arrayBuffer()}}catch(e){}},4000)}
// a press on the Realm's button is a head start: the click itself comes when the finger is up again
addEventListener('pointerdown',e=>{if(!RLUP.on&&e.target.closest('[data-a="stab"][data-v="realm"]')&&!rlPaused())realmUp().catch(()=>{})});
// the supporter's code in the teacher's Edit student window (realm-pass.js)
function supSlot(id){if(!PASS_SERVER)return'';if(RLUP.on)return supRow(id);
  realmUp().then(()=>{const e=document.getElementById('sup-slot');if(e&&e.dataset.s===id)e.outerHTML=supRow(id)},()=>{});
  return`<div id="sup-slot" data-s="${esc(id)}"></div>`}

/* ---------- an update is live: everyone in the Realm is sent out ----------
   So that all students play the same version (Albert, Dec 25, 2026). While somebody is in the Realm, their page asks every 20 seconds which version
   is live. All pages ask at the same moments of the server's clock and count down to the same moment, so classmates in one fight go out together.
   Then: a notice with a countdown, the Realm is put away (rlPutAway in realm-leave.js), everything is saved, and only then the new page loads.
   The rest of the site, homework and arcade games are left alone; whoever comes into the Realm with an old page is sent out right away.
   v: the version to go to, end: when they go (by rlOutNow), since: when they came in, turn: the last time it was asked */
const RLOUT={every:20e3,least:12e3,quick:4e3,v:'',end:0,going:false,since:0,turn:0,asking:false};
const rlOutNow=()=>Date.now()+(typeof DUEL!=='undefined'&&DUEL.toff||0);
const rlOutHere=()=>typeof state!=='undefined'&&!!state&&ui.mode==='student'&&ui.sTab==='realm'&&!!S(ui.sId);
// what this browser tab has tried: {v: the version it went for, n: how often, at: when, say: it still has to tell the student}
const rlOutMemo=o=>{try{if(o)sessionStorage.setItem('oa-out',JSON.stringify(o));return JSON.parse(sessionStorage.getItem('oa-out'))}catch(e){return o?null:{n:9}}};
// an old copy that keeps coming back must not make the page load for ever: again after 2 minutes, after 10, then never for this version
const rlOutMay=v=>{const m=rlOutMemo();return!m||m.v!==v&&m.n!==9||m.n<3&&Date.now()-m.at>12e4*5**(m.n-1)};
/* version.txt can be there before the rest, or the rest be kept somewhere on the way. So the page itself is fetched, past the browser's cache and into it,
   and the world's page with the new stamp. Gives back whether both are at least this version */
async function rlOutReady(v){try{const get=async u=>{const r=await fetch(u,{cache:'reload'});return r.ok?r.text():''},of=t=>(t.match(/realm-[a-z0-9]+\.js\?v=(\d{12})/)||[])[1]||'',n=of(await get(location.href.split('#')[0]));
  return n>=v&&of(await get('realm3d.html?v='+n))>=v}catch(e){return false}}
async function rlOutAsk(){if(RLOUT.asking)return;RLOUT.asking=true;
  try{const v=await verAsk();if(!v||v<=verMine()||!rlOutMay(v)||!await rlOutReady(v)||RLOUT.v||!rlOutHere())return;
    const now=rlOutNow(),E=RLOUT.every;RLOUT.v=v;RLOUT.end=Date.now()-RLOUT.since<1e4?now+RLOUT.quick:Math.ceil((now+RLOUT.least)/E)*E}
  finally{RLOUT.asking=false}}
function rlOutTick(){if(RLOUT.going)return;
  if(!rlOutHere()){RLOUT.since=0;if(RLOUT.v){RLOUT.v='';rlOutDraw()}return}   // they went to another page of the site by themselves
  const now=rlOutNow(),turn=Math.floor(now/RLOUT.every);if(!RLOUT.since){RLOUT.since=Date.now();RLOUT.turn=0}
  if(RLOUT.v){if(now>=RLOUT.end)return void rlOutGo();return rlOutDraw()}
  if(turn!==RLOUT.turn){RLOUT.turn=turn;rlOutAsk()}}
setInterval(rlOutTick,500);
// in the class's fight with a walking boss. The live server keeps that one, so it goes on after the update (RB.hold in realm-roamrules.js)
const rlOutBoss=()=>Object.values(RLRB.of).some(F=>F.on&&F.live);
function rlOutDraw(say){let e=document.getElementById('rl-out');if(!RLOUT.v){if(e)e.remove();return}
  if(!e){e=document.createElement('section');e.id='rl-out';e.setAttribute('role','status');document.body.append(e)}
  if(say){if(e.dataset.say!==say){e.dataset.say=say;e.className='all';e.innerHTML=`<div><h2>The Realm is updating</h2><p>${say}</p></div>`}return}
  const b=RLUP.on&&rlUI().b,n=Math.max(0,Math.ceil((RLOUT.end-rlOutNow())/1000)),t=RLUP.on&&rlOutBoss()?'Come right back: the boss waits for you for a minute.':b&&!b.res||RLUP.on&&RLRB.on?'This fight won’t count and costs you nothing.':'Your progress is saved.';
  if(!e.firstChild)e.innerHTML='<b class="num" aria-hidden="true"></b><p><strong>The Realm is updating.</strong> Everyone goes out in a moment. <span></span></p>';
  const c=e.querySelector('b'),q=e.querySelector('span');if(c.textContent!==String(n))c.textContent=n;if(q.textContent!==t)q.textContent=t}
/* One try to have everything in the database. refused: it answered no, which is not the same as no answer: without internet a save simply waits */
async function rlOutSave(o){const sid=ui.sId;
  if(store.writing)return false;
  if(store.wait||store.status==='error')await flush();
  if(RLUP.on){if(RLS.busy[sid])return false;if(RLS.timers[sid]||o.again){o.again=false;await rlFlush(sid)}}
  if(store.status==='error'){o.again=true;o.refused=o.refused||Date.now();return false}
  return!store.wait&&!store.writing&&!(RLUP.on&&rlOwes(sid))}
async function rlOutGo(){RLOUT.going=true;const v=RLOUT.v,boss=RLUP.on&&rlOutBoss(),off=()=>navigator.onLine===false||LINE.lost,say=()=>rlOutDraw(off()?'There is no internet connection. Keep this page open. Your progress is saved as soon as it is back.':saved?'Loading the new version…':'Saving your progress…');
  let saved=false;const o={again:store.status==='error'},tell=setInterval(say,500);say();
  if(RLUP.on)try{await rlPutAway()}catch(e){console.error('Realm left for an update',e)}
  ui.modal=null;ui.sTab='card';render();   // out of the Realm: its pages, sounds and connection stop here
  // a save the database refuses again and again would hold the student here for ever
  while(!await rlOutSave(o)){if(o.refused&&!off()&&Date.now()-o.refused>3e4)break;await wait(o.again?1500:100)}
  saved=true;say();
  while(!await rlOutReady(v))await wait(2500);
  await seenStop();   // the time they spent up to now (live.js); it waits 1.5 seconds at most
  const m=rlOutMemo();rlOutMemo({v,n:m&&m.v===v?m.n+1:1,at:Date.now(),say:boss?2:1});clearInterval(tell);location.reload()}
// on the new page: what happened, once the student is signed in again
{const m=rlOutMemo();if(m&&m.say){rlOutMemo({...m,say:0});let n=0;const t=setInterval(()=>{if(++n>120)return clearInterval(t);if(typeof state==='undefined'||!state||typeof ui==='undefined'||ui.live&&ui.live.phase!=='in')return;clearInterval(t);
  if(verMine()>=m.v)setTimeout(toast,600,m.say===2?'The Realm was updated. Go right back in: the boss waits for you for a minute.':'The Realm was updated. You have the newest version now, and your progress is saved.',0,9000)},500)}}

/* ---------- the roaming boss on the Play page (the rest is in realm-roamcard.js) ---------- */
function rbCard(){if(!rbOpen())return'';
  if(!RLUP.on&&!RLUP.bad)realmUp().then(()=>{const c=document.getElementById('rb-card');if(c){c.outerHTML=rbCard();rlMount();rbSync()}},()=>{});
  return`<div class="boss rb-card none" id="rb-card"><img alt="" draggable="false"><div class="stack" style="gap:8px"><div class="row" style="justify-content:space-between"><h3 data-r="name">Roaming boss</h3><span class="num"><b data-r="hp">…</b><span data-r="top"></span> HP</span></div><div class="hp" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100"><i style="width:0"></i></div>
   <p class="muted" data-r="say">&nbsp;</p><div class="row rb-loot"></div>
   <div><button class="btn pri" data-a="rbGo">Fight in the Realm</button></div></div></div>`}

{const st=document.createElement('style');st.textContent=`
#rl-out{position:fixed;z-index:2147483200;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(560px,calc(100vw - 20px));display:flex;align-items:center;gap:12px;padding:8px 16px 8px 8px;border-radius:14px;background:#2a1d3d;border:1px solid #b970ff;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.5);pointer-events:none}
#rl-out p{margin:0;font-size:15px;line-height:1.3}#rl-out>b{flex:none;min-width:44px;height:44px;display:grid;place-items:center;border-radius:10px;background:#b970ff;color:#1b0f2b;font-size:22px}
@media(max-height:480px){#rl-out:not(.all){top:4px;padding:4px 12px 4px 4px;gap:8px;max-width:min(470px,calc(100vw - 20px))}#rl-out:not(.all) p{font-size:13px;line-height:1.2}#rl-out>b{min-width:34px;height:32px;font-size:17px}}
#rl-out.all{inset:0;transform:none;width:auto;max-width:none;justify-content:center;text-align:center;padding:24px;border:0;border-radius:0;background:#14101c;pointer-events:auto}#rl-out.all h2{margin:0 0 10px;font-size:26px}#rl-out.all p{max-width:36ch;margin:auto;font-size:17px}
.rl-maint{text-align:center;align-items:center;display:flex;flex-direction:column;gap:10px;padding:34px 20px}
.rl-maint h3{margin:0;font-size:22px}
.rl-maint p{margin:0;max-width:46ch}
.rl-maint-ic{color:#b970ff;width:52px;height:52px;display:grid;place-items:center;border-radius:50%;background:rgba(185,112,255,.14);border:1px solid rgba(185,112,255,.4)}
.rl-maint-ic svg{width:28px;height:28px}
.rb-card img{display:block;width:100%;aspect-ratio:10/11;object-fit:contain}.rb-card.down img{filter:grayscale(1);opacity:.5}.rb-card.down,.rb-card.none{border-color:var(--line)}.rb-card.none{grid-template-columns:1fr}.rb-card.none :is(img,.num,.hp,.rb-loot,.btn){display:none}
.rb-loot{gap:6px 16px}.rb-loot>span{display:inline-flex;align-items:center;gap:6px;font-weight:600}.rb-loot i{width:26px;height:26px}`;document.head.append(st)}
