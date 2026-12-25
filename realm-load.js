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
const RL_SET_DEFAULT={on:true,gemsPerPoint:3,startGems:300,summonCost:100,rates:{3:72,4:24,5:4},pity:60,energy:true,energyMax:60,energyMin:3,arena:true,arenaDaily:6,arenaScope:'class',market:true,island:false,breaks:[],live:true,sound:true,mathSkills:true,mathTime:30,auto:true,tutSkip:false,maint:true,tester:'',maintMsg:'We\u2019re adding updates to the Realm. It will be back soon.'};
const rlCfg=()=>({...RL_SET_DEFAULT,...((typeof state!=='undefined'&&state&&state.settings&&state.settings.realm)||{}),rates:{...RL_SET_DEFAULT.rates,...(((typeof state!=='undefined'&&state&&state.settings&&state.settings.realm)||{}).rates||{})}});
// a class's island: its own id, or the one the teacher linked it to (realm-home.js)
const rlHmIsle=cid=>{const c=C(cid);return c&&c.isle||cid};
// the test accounts, one in each class. Only a teacher can change a student's name (firestore.rules)
const rlTestAccount=id=>{const s=id&&S(id);return!!s&&/^mr\.? a\.? test account$/i.test(String(s.name||'').trim().replace(/\s+/g,' '))};
/* ElevenLabs sounds and voices: who may hear them? Its rules want a written yes for a site for people under 18 (asked Dec 24, 2026).
   'off' = nobody, 'test' = only Albert's test accounts, 'all' = everyone, once that yes is there. All others hear the free ones.
   Ask rlAiSounds() when a sound is about to play: the student on the screen can change without a reload. */
const RL_AI_SOUNDS='off';   // Albert, Dec 24, 2026: away from ElevenLabs for now, so a student can test the sounds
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
  <p class="muted">Your gems keep adding up from class points while it is down, and your champions and progress are safe.</p></div>`;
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

/* ---------- the roaming boss on the Play page (the rest is in realm-roamcard.js) ---------- */
function rbCard(){if(!rbOpen())return'';const b='Boulderback',loot=RLUP.on?rbLoot():['Gold','Elder heartwood','Rare gear'].map(n=>'<i></i> '+n);
  if(!RLUP.on&&!RLUP.bad)realmUp().then(()=>{const c=document.getElementById('rb-card');if(c){c.outerHTML=rbCard();rlMount()}},()=>{});
  return`<div class="boss rb-card" id="rb-card"><img src="art/3d/m-golem-g.webp" alt="" draggable="false"><div class="stack" style="gap:8px"><div class="row" style="justify-content:space-between"><h3>${b}</h3><span class="num"><b data-r="hp">…</b><span data-r="top"></span> HP</span></div><div class="hp" role="progressbar" aria-label="${b}'s health" aria-valuemin="0" aria-valuemax="100"><i style="width:0"></i></div>
   <p class="muted" data-r="say">&nbsp;</p><div class="row rb-loot">${loot.map(l=>`<span>${l}</span>`).join('')}</div>
   <div><button class="btn pri" data-a="rbGo">Fight in the Realm</button></div></div></div>`}

{const st=document.createElement('style');st.textContent=`
.rl-maint{text-align:center;align-items:center;display:flex;flex-direction:column;gap:10px;padding:34px 20px}
.rl-maint h3{margin:0;font-size:22px}
.rl-maint p{margin:0;max-width:46ch}
.rl-maint-ic{color:#b970ff;width:52px;height:52px;display:grid;place-items:center;border-radius:50%;background:rgba(185,112,255,.14);border:1px solid rgba(185,112,255,.4)}
.rl-maint-ic svg{width:28px;height:28px}
.rb-card img{display:block;width:100%;aspect-ratio:10/11;object-fit:contain}.rb-card.down img{filter:grayscale(1);opacity:.5}.rb-card.down{border-color:var(--line)}
.rb-loot{gap:6px 16px}.rb-loot>span{display:inline-flex;align-items:center;gap:6px;font-weight:600}.rb-loot i{width:26px;height:26px}`;document.head.append(st)}
