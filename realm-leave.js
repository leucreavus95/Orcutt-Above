"use strict";
/* ================================================================
   SENT OUT BY AN UPDATE: what the Realm still has to put away before the page loads the new version.
   When and why is decided in realm-load.js (RLOUT), which then waits until everything is saved.
   Whatever was already won is paid. A fight that isn't over never happened: what it cost comes back.
   ================================================================ */
async function rlPutAway(){const sid=ui.sId,s=S(sid),p=RLS.cache[sid],R=rlUI();if(!s||!p)return;
  if(R.b&&!R.b.res)try{await rlLeaveFight(p,R.b)}catch(e){console.error('Fight left for an update',e)}
  R.b=null;R.modal=null;
  if(RLHM.open)await rlLeaveRoom();
  // the world only notes where the student is every 8 seconds. They come back exactly here, beside their friends
  try{const w=RL3.f.contentWindow,m=w.__rl3.me;if(RLLV.pos&&RLLV.pos[0]==='w'){p.wpos=w.__env.M2(m.x,m.z).map(Math.round);rlSave(sid)}}catch(e){}   // not in the world, or it is still loading
  rlSceneKeep(sid);   // talks and cards nobody has read yet come up on the next visit
  rlLeaveLine()}
function rlLeaveFight(p,b){const c=b.ctx;
  if(b.co)return b.co.fin&&rlCoPay(b.co,b.co.fin);   // the referee has said how it ended, only the pictures were still running
  if(b.pv)return rlPvEnd(b.pv,b.pv.over||{w:'void',why:'update'});   // called off: the rating is what it was
  if(c.show)return;
  if(b.B.status!=='go')return rlbEnd();   // the last one is falling
  p.energy+=c.cost||c.fee||0;
  if(c.ate)p.food={m:c.ate,n:(p.food&&p.food.m===c.ate?p.food.n:0)+1};
  if(c.lamp&&c.lamp.kind==='story')delete rlLamps(p).no[c.reg];
  rlSave(ui.sId)}
// decorating a room on the island is only stored with Done, so Done is pressed for them. A step that is under way is waited for
async function rlLeaveRoom(){for(let i=0;i<40;i++){let q=null;try{q=RLHM.f.contentDocument.querySelector('#deco.on [data-f=done]')}catch(e){}
    if(!q&&!RLHM.busy)return;if(q&&!q.disabled&&!RLHM.busy)q.click();await wait(200)}}
// not "I am leaving" (1000), which would hand a classmate the win at once. To the server this is a line that broke: the place is kept for half a minute, and by then the classmate is out too
function rlLeaveLine(){const w=RLLV.ws;RLLV.ws=null;if(w)try{w.close(4010)}catch(e){}rlLvStop()}
