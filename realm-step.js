"use strict";
/* ================================================================
   ONE PRESS THAT USES SOMETHING UP: upgrades, crafting, raising, re-rolls, cooking and the merchant's daily things
   rlStep stores it first and shows it afterwards, in one safe step (rlSafe in realm-market.js). So a failed upgrade can't be taken back by
   loading the page again without internet or with a second tab, and a lucky one that was seen is never lost.
   Loaded after every file that adds or wraps a button of the Realm.
   ================================================================ */
const RL_STEPOFF='No internet connection. You can do this again when it’s back.';
const RLSTEP={on:false};
// edit(p): changes the save and says how it went, or gives back nothing when it can't be done. then(what edit said): shows it. Gives back whether it was done.
// rlSafe runs the edit twice, on a copy and on the live save. So its chances are drawn once and used again, and its talks and cards wait until it is stored
function rlOnce(edit){const real=Math.random,drawn=[],o={out:null,said:[]};
  o.run=p=>{let i=0;const n=RLSC.q.length;Math.random=()=>{if(i===drawn.length)drawn.push(real());return drawn[i++]};
    try{const x=edit(p);if(!x)throw rlMkErr('short');o.out=x;return x}finally{Math.random=real;const q=RLSC.q.splice(n);if(o.out)o.said=q}};
  return o}
async function rlStep(edit,then){
  if(RLSTEP.on)return false;const sid=ui.sId,O=rlOnce(edit);let ok=false,bad='';
  if(rlMkCut()){rlReceipt({word:'Not this time',name:RL_STEPOFF,bad:true});return false}
  RLSTEP.on=true;const t0=Date.now(),slow=setInterval(()=>{if(Date.now()-t0>500)rlStepSay(RLS.unsure[sid]?'The internet was lost in the middle of this. It is checked as soon as you are connected again. Keep this page open.':rlMkOff()?'No internet connection. Still trying…':'Saving…')},100);
  try{await rlSafe(sid,[],p=>{O.run(p);return{}});ok=true}
  catch(e){if(e.mk==='stale')await rlMkStale(sid);else{if(!e.mk)console.warn('Step',e);bad=e.mk?'You no longer have what this needs.':'That did not go through. Check your connection and try again. Nothing was lost.'}}
  finally{RLSTEP.on=false;clearInterval(slow);rlStepSay('')}
  if(ui.sId!==sid)return ok;
  if(ok)RLSC.q.push(...O.said);
  if(ui.sTab!=='realm')return ok;
  if(ok)then(O.out);else{render();if(bad)rlReceipt({word:'Not this time',name:bad,bad:true})}
  return ok}
/* Something the student has earned already, such as the chest of a group fight. It is stored like a step, so an older tab can't take it back.
   But it is theirs whatever happens: without internet it goes into the save on this page, which is stored as soon as the line is back.
   O: rlOnce(edit). O.out says what they got as soon as it is known, which can be a moment before it is stored */
async function rlEarn(sid,O){
  for(let i=0;i<2&&!rlMkCut();i++)try{await rlSafe(sid,[],p=>{O.run(p);return{}});if(ui.sId===sid)RLSC.q.push(...O.said);return}
    catch(e){if(e.mk==='stale'&&await rlMkStale(sid))continue;if(!e.mk)console.warn('Earned',e);break}   // stale: the other tab's save is on this page now, and gets it too
  const p=RLS.cache[sid];if(!p)return;try{O.run(p)}catch(e){return}
  if(ui.sId===sid)RLSC.q.push(...O.said);rlSave(sid)}
// a line at the bottom while the answer takes longer than usual
function rlStepSay(t){let e=document.getElementById('rl-stepw');if(!t){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='rl-stepw';e.setAttribute('role','status');document.body.append(e)}
  if(e.dataset.t!==t){e.dataset.t=t;e.innerHTML='<i class="rlx-w"></i>'+esc(t)}}

/* ---------- while a trade or a step is on its way ----------
   What it takes is still in the save on this page. If something else used up the same gold or the same piece meanwhile, the page could not follow
   what was stored, and everything done since would be gone. So these buttons wait for it: a moment, or they say why not. */
const RL_STEPWAIT=['rlEquipG','rlUnequip','rlWho','rlBest','rlSetOn','rlOldGo','rlSktSell','rlMountGet','rlShopGet','rlOrdGive','rlCookGo','rlEat','rlSkt','rlTome'];
for(const k of RL_STEPWAIT){const f=REALM_ACTIONS[k];if(!f)continue;REALM_ACTIONS[k]=function(...a){const sid=ui.sId;if(!RLS.held[sid])return f.apply(this,a);
  const t0=Date.now(),go=()=>{if(ui.sId!==sid||ui.sTab!=='realm')return;if(!RLS.held[sid])return f.apply(this,a);
    if(Date.now()-t0>3000)return rlReceipt({word:'Not this time',name:'Your last trade is still on its way. Try again in a moment.',bad:true});setTimeout(go,50)};go()}}
(function(){const st=document.createElement('style');st.textContent='#rl-stepw{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9300;max-width:min(420px,88vw);box-sizing:border-box;padding:9px 16px;border-radius:14px;background:#1d1829;border:1.5px solid #ffd23f;color:#ffe9b0;font-weight:700;font-size:15px;line-height:1.3;text-align:center;pointer-events:none;box-shadow:0 8px 26px rgba(0,0,0,.55)}';document.head.append(st)})();
