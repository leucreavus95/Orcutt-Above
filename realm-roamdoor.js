/* ================================================================
   ROAMING BOSS, the page's side: between the 3D world (realm-roam.js) and
   whoever keeps the fight. That is the live server (rumble-server/src/crew.js)
   when this student is connected, so the class fights together, or this page
   itself when not. The rules are the same file in both: realm-roamrules.js.
   There is one boss in each land, and each has a fight of its own.
   Here too: the questions, how good the student's gear is, and the gold.
   ================================================================ */
// on: in a fight. In of, for each boss under its land's letter: ear: who shows it, live: the server keeps its fight, own: or this page does, on: the student is in it,
// lost: the line broke in the middle of it, wait: the line is there again but a fight this page keeps goes on to its end first, late: the end of the class's fight that came meanwhile
// call: the boss the teacher summoned last, as the server told it (visitAt). told: the visit this student has heard of
const RLRB={call:null,told:0,on:false,due:0,end:0,of:{}},rlRbOf=r=>RLRB.of[r]||(RLRB.of[r]={r,k:r==='g'?'rb':'rb:'+r,ear:null,own:null,live:false,beat:0,made:0});
// in a fight, or its scores are still to be read. due: until when the scores may take to come up, Infinity while they are up
const rlRbBusy=()=>!!RL3.f&&(RLRB.on||RLRB.due>Date.now());
// the Realm was closed during the fight: the notice comes once it is over. Not at once, because the world is in the middle of a step when it says so
// a story window waits for the end of the fight, his fall (end: the scores come up within 8 s) and the scores
const rlRbTold=()=>!RLRB.on&&RLRB.due!==Infinity&&RLRB.end<Date.now();
const rlRbOver=()=>{if(rlPaused()&&!rlRbBusy())setTimeout(()=>{if(rlOut()&&ui.sTab==='realm')render()},0)};
// the connection broke off in the middle of the fight. It mostly comes back within seconds, and then the student is put right back in (rlRbGot), so a closed Realm waits this long with the notice
const rlRbHold=ms=>{RLRB.due=Date.now()+ms;setTimeout(rlRbOver,ms+100)},RLRB_BACK=30e3;
const rlRbScores=(F,m)=>{const r=m.rows.find(r=>r.id===(F.live?RLLV.me:'me'));if(F.ear&&r&&(r.right||r.wrong||r.dmg))rlRbHold(8000)};
// what a student's save knows of a boss: when it was last beaten, when it got away, and when it is back
const rlRbSaved=(p,r)=>{const s=p.rb||(p.rb={});if(r==='g')return s;const o=s.of||(s.of={});return o[r]||(o[r]={})};
// what a win gives besides the gold: a rare piece of the land's gear, the kind the student has fewest of, and its boss material. The same as beating the land's own boss again
const rlRbLoot=r=>({find:[r],core:[r,1]});
const RLRB_PAID={w:60e3,l:10*60e3};   // the same win can't be paid twice by opening the page again. A summoned boss can be back a minute after it fell
// 0 to 1: the best dressed champion of the team. It counts for little (RB.gear)
function rlRbGear(p){const one=id=>{const h=p.heroes[id];if(!h)return 0;return(h.g||[]).reduce((a,i)=>{const g=i&&p.gear.find(x=>x.i===i);return g?a+(RL_GRAR.indexOf(g.r)+1)/RL_GRAR.length*(.4+.6*g.lv/RL_UPMAX):a},0)/RL_SLOTS.length};return Math.min(1,Math.max(0,...p.team.map(one)))}
function rlRbPay(F,m){const me=F.live?RLLV.me:'me',r=m.rows.find(r=>r.id===me),p=RLS.cache[ui.sId];if(!r||!p||!r.gold)return;const s=rlRbSaved(p,F.r),k=m.won?'w':'l',now=Date.now()-(m.ago||0);   // ago: it ended while this student was not connected
  if(m.ago!=null&&(s[k]||0)>now-30e3)return;   // and that was paid already
  if(now-(s[k]||0)<RLRB_PAID[k]){r.gold=0;r.again=true;return}
  if(m.won&&new Date(s.w||0).toDateString()===new Date(now).toDateString()){r.gold=Math.round(r.gold/20)*10;r.half=true}   // the first win of the day over each boss pays in full, the others half
  s[k]=now;m.paid=true;const got=rlReward(p,{gold:r.gold,...(m.won?rlRbLoot(F.r):{})});r.loot=got.filter(g=>g.k!=='gold').map(g=>g.k==='gear'?{i:rlGearIcon(g.g.s,g.g.set,g.g),n:rlGearName(g.g)}:{i:rlMatIcon(g.m),n:g.v+' '+RL_MAT[g.m].n});rlSave(ui.sId);render()}
function rlRbHear(F,m){if(m.e==='end'){rlRbScores(F,m);rlRbPay(F,m);if(m.ago!=null&&!m.paid)return;
    if(m.paid&&!F.ear)toast(`The fight with the roaming boss is over. You earned ${m.rows.find(r=>r.id===(F.live?RLLV.me:'me')).gold} gold`)}
  if(F.live&&m.e==='s'&&m.on==='beaten'){const p=RLS.cache[ui.sId];if(p)rlRbSaved(p,F.r).back=Date.now()+m.back}   // beaten for the class: it isn't there without a connection either
  if(F.live&&m.e==='s'&&/roam|fight/.test(m.on)){const p=RLS.cache[ui.sId];if(p&&rlRbSaved(p,F.r).back>Date.now())rlRbSaved(p,F.r).back=0}   // it was summoned again
  if(F.ear)F.ear(m)}
// from the live server: from now on the fight is the class's
function rlRbGot(m){const F=rlRbOf(m.k.slice(3)||'g');const back=!F.live;if(m.e==='s')F.st=m.on;
  // a fight begun without a line is the student's own, and it isn't taken away in the middle
  if(back&&(F.wait||F.on&&F.own&&F.own.on==='fight')){F.wait=true;if(m.e==='end')F.late={...m,ago:m.ago||0,at:Date.now()};return}
  if(back){F.live=true;rlRbOwn(F,null)}
  if(back&&F.lost&&F.on&&m.e==='s'&&m.on==='fight'&&m.who.some(w=>w.id===RLLV.me&&!w.in)){F.lost=false;rlRbHold(5000);const d=rlRbDoor(F.r);d.say({a:'in'});d.say({a:'look'});return}   // still on the screen as it was: the next message shows it going on
  rlRbHear(F,m);if(F.late){const{at,...e}=F.late;F.late=null;rlRbHear(F,{...e,ago:e.ago+Date.now()-at})}
  // the line was gone for a moment in the middle of the fight: right back into it, if the student still stands there
  if(back&&F.lost&&m.e==='s'){rlRbHold(5000);if(m.on==='fight'&&m.who.some(w=>w.id===RLLV.me&&!w.in))rlRbDoor(F.r).say({a:'in'})}if(back)F.lost=false}
// the connection is gone: this page keeps fights of its own
// In the middle of a fight the screen stays as it is and says so for a while, because the class fights on
function rlRbLost(){for(const F of Object.values(RLRB.of))if(F.live){F.live=false;F.lost=!!(F.on&&F.ear);if(!F.lost){if(F.ear)rlRbAlone(F);continue}
    rlRbHold(RLRB_BACK);const n=++F.made;F.ear({k:F.k,e:'line'});setTimeout(()=>{if(F.made===n&&!F.live&&F.ear)rlRbAlone(F)},RLRB_BACK)}}
// the page's own fight is over and its scores were read: on to how it is for the class
function rlRbFree(F){if(!F.wait||F.on||RLRB.due===Infinity)return;F.wait=false;rlLvSay({k:F.k,a:'look'})}
function rlRbOwn(F,f){clearInterval(F.beat);F.beat=0;F.own=f;F.made++}
async function rlRbAlone(F){const n=++F.made,sid=ui.sId,{Roam,ROAMERS,visitAt}=await import('./realm-roamrules.js?v=202612261135');if(n!==F.made||F.live)return;const p=RLS.cache[sid],mine=()=>F.own===f;
  const f=new Roam({now:()=>Date.now(),tell:(id,m)=>{if(mine())rlRbHear(F,m)},where:()=>RLLV.pos&&RLLV.pos[0]==='w'?{x:RLLV.pos[1],z:RLLV.pos[2]}:null,boss:ROAMERS[F.r],out:t=>{const v=visitAt(t,RLRB.call);return v&&v.r===F.r?v:null}});
  f.hears=()=>['me'];f.over=(won,back)=>{if(won&&p){rlRbSaved(p,F.r).back=back;rlSave(sid)}};const b=p&&rlRbSaved(p,F.r).back;if(b>Date.now())f.away(b);rlRbOwn(F,f);f.state()}
function rlRbAsk(){const s=S(ui.sId),q=genQuestion((C(s.classId)||{level:2}).level);return{topic:q.topic,q:mathHTML(q.q),c:q.choices.map(c=>mathHTML(c)),a:q.choices.indexOf(q.answer),slow:q.slow}}
// the way in for the 3D world, one for each boss
const rlRbDoor=r=>{const F=rlRbOf(r);return{me:()=>F.live?RLLV.me:'me',live:()=>F.live,
  // the server's clock as rlLvTime measured it. Not the time in its messages: a page that is busy building a world reads those seconds late, and would show the boss where he no longer is
  now:()=>Date.now()+(F.live&&RLLV.skew||0),
  hear(f){F.ear=f;if(F.live&&rlLvSay({k:F.k,a:'look'}))return()=>{F.ear=null};F.live=false;rlRbAlone(F);rlLvSay({k:F.k,a:'look'});return()=>{F.ear=null}},
  say(m){const p=RLS.cache[ui.sId];if(m.a==='in'){m={...m,p:p?rlRbGear(p):0};
      if(F.live&&RLLV.pos){RLLV.last=null;rlLvMe(...RLLV.pos)}}   // the server has to know they are beside it
    if(F.live)return void rlLvSay({k:F.k,...m});const f=F.own,s=S(ui.sId);if(!f)return;if(m.a==='in')F.lost=false;f.say('me',{...m,n:s?s.name:'You'});if(f.on==='fight'&&!F.beat)F.beat=setInterval(()=>{f.tick();if(f.on!=='fight'){clearInterval(F.beat);F.beat=0}},200)},
  sound(...a){if(typeof rlSfxRoam==='function')rlSfxRoam(r,...a)},   // its recordings (realm-battlesound.js)
  foot(...a){if(typeof rlSfxRoamStep==='function')rlSfxRoamStep(r,...a)},   // a single step or beat of its wings
  ask:()=>rlRbAsk(),
  told(ok){const p=RLS.cache[ui.sId];if(!p)return;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlSave(ui.sId)},
  fight(on){RLRB.on=F.on=on;if(on){const t=document.querySelector('#toast .toast');if(t&&t.textContent.endsWith(RLRB.CALL))t.remove()}RLRB.end=on?0:Date.now()+8000;if(!on)setTimeout(rlRbFree,9000,F);if(on&&rlRoamTo){rlRoamTo=null;rl3dPush()}document.body.classList.toggle('rl-roam',on);if(!on)rlRbOver()},
  // the scores are up: on a small screen nothing lies over them
  card(on){document.body.classList.toggle('rl-rbend',on);RLRB.due=on?Infinity:0;if(!on){RLRB.end=0;rlRbFree(F);rlRbOver()}}}};
rlRbDoor.call=()=>RLRB.call;
// a fight goes on past the boss's time: the land it is in, or null
rlRbDoor.hot=()=>{for(const F of Object.values(RLRB.of))if(F.live&&F.st==='fight')return F.r;return null};
// the boss that is out now {r, from, until}, or null, for the pages around the world: asked of the world itself (roam.visit)
const rlRbOut=()=>{try{return RL3.f.contentWindow.__rl3.roam.visit}catch(e){return null}};
rlRbDoor.now=()=>Date.now()+(RLLV.me&&RLLV.skew||0);
// a boss is out: each student hears of it once, if they can go there. Whoever is in the fight already doesn't need it, and on a phone it would cover the first question
RLRB.CALL='Fight it together.';
rlRbDoor.came=(v,name)=>{const p=RLS.cache[ui.sId];if(!p||RLRB.told===v.from||rlTut(p)||!rlRegOpen(p,v.r))return;RLRB.told=v.from;if(!RLRB.on)toast(`${name} is in ${RL_REG[v.r].n}! ${RLRB.CALL}`,0,7000)};
const _rlBridgeB=rl3dBridge;rl3dBridge=function(){for(const F of Object.values(RLRB.of)){F.ear=null;F.on=F.wait=false;F.late=null}RLRB.on=false;RLRB.due=RLRB.end=0;document.body.classList.remove('rl-roam','rl-rbend');_rlBridgeB();window.__rlWorld.roam=rlRbDoor};
// during the fight only the menu button stays, and on a computer the buttons at the right
{const s=document.createElement('style');s.textContent='.rl-roam .rlm-hud{visibility:hidden}.rl-roam .rlm-main{visibility:visible}@media(min-width:761px){.rl-roam .rlm-tr{visibility:visible}}@media(max-width:760px),(max-height:480px){.rl-rbend .rlm-hud,.rl-rbend .rlm-tr{visibility:hidden}}';document.head.append(s)}
