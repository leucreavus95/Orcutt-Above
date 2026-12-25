/* ================================================================
   ROAMING BOSS, the page's side: between the 3D world (realm-roam.js) and
   whoever keeps the fight. That is the live server (rumble-server/src/crew.js)
   when this student is connected, so the class fights together, or this page
   itself when not. The rules are the same file in both: realm-roamrules.js.
   There is one boss in each land, and each has a fight of its own.
   Here too: the questions, how good the student's gear is, and the gold.
   ================================================================ */
// on: in a fight. In of, for each boss under its land's letter: ear: who shows it, live: the server keeps its fight, own: or this page does
const RLRB={on:false,due:0,of:{}},rlRbOf=r=>RLRB.of[r]||(RLRB.of[r]={r,k:r==='g'?'rb':'rb:'+r,ear:null,own:null,live:false,beat:0,made:0});
// in a fight, or its scores are still to be read. due: until when the scores may take to come up, Infinity while they are up
const rlRbBusy=()=>!!RL3.f&&(RLRB.on||RLRB.due>Date.now());
// the Realm was closed during the fight: the notice comes once it is over. Not at once, because the world is in the middle of a step when it says so
const rlRbOver=()=>{if(rlPaused()&&!rlRbBusy())setTimeout(()=>{if(rlOut()&&ui.sTab==='realm')render()},0)};
// the connection broke off in the middle of the fight. It mostly comes back within seconds, and then the student is put right back in (rlRbGot), so a closed Realm waits this long with the notice
const rlRbHold=ms=>{RLRB.due=Date.now()+ms;setTimeout(rlRbOver,ms+100)},RLRB_BACK=30e3;
const rlRbScores=(F,m)=>{const r=m.rows.find(r=>r.id===(F.live?RLLV.me:'me'));if(F.ear&&r&&(r.right||r.wrong||r.dmg))rlRbHold(8000)};
// what a student's save knows of a boss: when it was last beaten, when it got away, and when it is back
const rlRbSaved=(p,r)=>{const s=p.rb||(p.rb={});if(r==='g')return s;const o=s.of||(s.of={});return o[r]||(o[r]={})};
// what a win gives besides the gold: a rare piece of the land's gear, the kind the student has fewest of, and its boss material. The same as beating the land's own boss again
const rlRbLoot=r=>({find:[r],core:[r,1]});
const RLRB_PAID=10*60e3;   // the same win can't be paid twice by opening the page again
// 0 to 1: the best dressed champion of the team. It counts for little (RB.gear)
function rlRbGear(p){const one=id=>{const h=p.heroes[id];if(!h)return 0;return(h.g||[]).reduce((a,i)=>{const g=i&&p.gear.find(x=>x.i===i);return g?a+(RL_GRAR.indexOf(g.r)+1)/RL_GRAR.length*(.4+.6*g.lv/RL_UPMAX):a},0)/RL_SLOTS.length};return Math.min(1,Math.max(0,...p.team.map(one)))}
function rlRbPay(F,m){const me=F.live?RLLV.me:'me',r=m.rows.find(r=>r.id===me),p=RLS.cache[ui.sId];if(!r||!p||!r.gold)return;const s=rlRbSaved(p,F.r),k=m.won?'w':'l',now=Date.now()-(m.ago||0);   // ago: it ended while this student was not connected
  if(m.ago!=null&&(s[k]||0)>now-30e3)return;   // and that was paid already
  if(now-(s[k]||0)<RLRB_PAID){r.gold=0;r.again=true;return}
  if(m.won&&new Date(s.w||0).toDateString()===new Date(now).toDateString()){r.gold=Math.round(r.gold/20)*10;r.half=true}   // the first win of the day over each boss pays in full, the others half
  s[k]=now;m.paid=true;const got=rlReward(p,{gold:r.gold,...(m.won?rlRbLoot(F.r):{})});r.loot=got.filter(g=>g.k!=='gold').map(g=>g.k==='gear'?{i:rlGearIcon(g.g.s,g.g.set),n:rlGearName(g.g)}:{i:rlMatIcon(g.m),n:g.v+' '+RL_MAT[g.m].n});rlSave(ui.sId);render()}
function rlRbHear(F,m){if(m.e==='end'){rlRbScores(F,m);rlRbPay(F,m);if(m.ago!=null&&!m.paid)return;
    if(m.paid&&!F.ear)toast(`The fight with the roaming boss is over. You earned ${m.rows.find(r=>r.id===(F.live?RLLV.me:'me')).gold} gold`)}
  if(F.live&&m.e==='s'&&m.on==='beaten'){const p=RLS.cache[ui.sId];if(p)rlRbSaved(p,F.r).back=Date.now()+m.back}   // beaten for the class: it isn't there without a connection either
  if(F.ear)F.ear(m)}
// from the live server: from now on the fight is the class's
function rlRbGot(m){const F=rlRbOf(m.k.slice(3)||'g');const back=!F.live;if(back){F.live=true;rlRbOwn(F,null)}rlRbHear(F,m);
  // the line was gone for a moment in the middle of the fight: right back into it, if the student still stands there
  if(back&&F.lost&&m.e==='s'){rlRbHold(5000);if(m.on==='fight'&&m.who.some(w=>w.id===RLLV.me&&!w.in))rlRbDoor(F.r).say({a:'in'})}if(back)F.lost=false}
// the connection is gone: this page keeps fights of its own
function rlRbLost(){for(const F of Object.values(RLRB.of))if(F.live){F.live=false;if(RLRB.on&&F.ear){F.lost=true;rlRbHold(RLRB_BACK)}else F.lost=false;if(F.ear)rlRbAlone(F)}}
function rlRbOwn(F,f){clearInterval(F.beat);F.beat=0;F.own=f;F.made++}
async function rlRbAlone(F){const n=++F.made,sid=ui.sId,{Roam,ROAMERS}=await import('./realm-roamrules.js?v=202612250022');if(n!==F.made||F.live)return;const p=RLS.cache[sid],mine=()=>F.own===f;
  const f=new Roam({now:()=>Date.now(),tell:(id,m)=>{if(mine())rlRbHear(F,m)},where:()=>RLLV.pos&&RLLV.pos[0]==='w'?{x:RLLV.pos[1],z:RLLV.pos[2]}:null,boss:ROAMERS[F.r]});
  f.hears=()=>['me'];f.over=(won,back)=>{if(won&&p){rlRbSaved(p,F.r).back=back;rlSave(sid)}};const b=p&&rlRbSaved(p,F.r).back;if(b>Date.now())f.away(b);rlRbOwn(F,f);f.state()}
function rlRbAsk(){const s=S(ui.sId),q=genQuestion((C(s.classId)||{level:2}).level);return{topic:q.topic,q:mathHTML(q.q),c:q.choices.map(c=>mathHTML(c)),a:q.choices.indexOf(q.answer),slow:q.slow}}
// the way in for the 3D world, one for each boss
const rlRbDoor=r=>{const F=rlRbOf(r);return{me:()=>F.live?RLLV.me:'me',
  // the server's clock as rlLvTime measured it. Not the time in its messages: a page that is busy building a world reads those seconds late, and would show the boss where he no longer is
  now:()=>Date.now()+(F.live&&RLLV.skew||0),
  hear(f){F.ear=f;if(F.live&&rlLvSay({k:F.k,a:'look'}))return()=>{F.ear=null};F.live=false;rlRbAlone(F);rlLvSay({k:F.k,a:'look'});return()=>{F.ear=null}},
  say(m){const p=RLS.cache[ui.sId];if(m.a==='in'){m={...m,p:p?rlRbGear(p):0};
      if(F.live&&RLLV.pos){RLLV.last=null;rlLvMe(...RLLV.pos)}}   // the server has to know they are beside it
    if(F.live)return void rlLvSay({k:F.k,...m});const f=F.own,s=S(ui.sId);if(!f)return;f.say('me',{...m,n:s?s.name:'You'});if(f.on==='fight'&&!F.beat)F.beat=setInterval(()=>{f.tick();if(f.on!=='fight'){clearInterval(F.beat);F.beat=0}},200)},
  ask:()=>rlRbAsk(),
  told(ok){const p=RLS.cache[ui.sId];if(!p)return;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlSave(ui.sId)},
  fight(on){RLRB.on=on;if(on&&rlRoamTo){rlRoamTo=null;rl3dPush()}document.body.classList.toggle('rl-roam',on);if(!on)rlRbOver()},
  // the scores are up: on a small screen nothing lies over them
  card(on){document.body.classList.toggle('rl-rbend',on);RLRB.due=on?Infinity:0;if(!on)rlRbOver()}}};
const _rlBridgeB=rl3dBridge;rl3dBridge=function(){for(const F of Object.values(RLRB.of))F.ear=null;RLRB.on=false;RLRB.due=0;document.body.classList.remove('rl-roam','rl-rbend');_rlBridgeB();window.__rlWorld.roam=rlRbDoor};
// during the fight only the menu button stays, and on a computer the buttons at the right
{const s=document.createElement('style');s.textContent='.rl-roam .rlm-hud{visibility:hidden}.rl-roam .rlm-main{visibility:visible}@media(min-width:761px){.rl-roam .rlm-tr{visibility:visible}}@media(max-width:760px),(max-height:480px){.rl-rbend .rlm-hud,.rl-rbend .rlm-tr{visibility:hidden}}';document.head.append(s)}
