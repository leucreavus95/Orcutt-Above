/* ================================================================
   ROAMING BOSS, the page's side: between the 3D world (realm-roam.js) and
   whoever keeps the fight. That is the live server (rumble-server/src/crew.js)
   when this student is connected, so the class fights together, or this page
   itself when not. The rules are the same file in both: realm-roamrules.js.
   Here too: the questions, how good the student's gear is, and the gold.
   ================================================================ */
const RLRB={s:null,ear:null,own:null,live:false,on:false,beat:0,made:0};
const RLRB_PAID=10*60e3;   // the same win can't be paid twice by opening the page again
// 0 to 1: the best dressed champion of the team. It counts for little (RB.gear)
function rlRbGear(p){const one=id=>{const h=p.heroes[id];if(!h)return 0;return(h.g||[]).reduce((a,i)=>{const g=i&&p.gear.find(x=>x.i===i);return g?a+(RL_GRAR.indexOf(g.r)+1)/RL_GRAR.length*(.4+.6*g.lv/RL_UPMAX):a},0)/RL_SLOTS.length};return Math.min(1,Math.max(0,...p.team.map(one)))}
function rlRbPay(m){const me=RLRB.live?RLLV.me:'me',r=m.rows.find(r=>r.id===me),p=RLS.cache[ui.sId];if(!r||!p||!r.gold)return;const s=p.rb||(p.rb={}),k=m.won?'w':'l',now=Date.now();
  if(now-(s[k]||0)<RLRB_PAID){r.gold=0;r.again=true;return}s[k]=now;rlReward(p,{gold:r.gold});rlSave(ui.sId);render()}
// what this page last heard of the boss: {on: roam, fight, beaten or gone, hp, top, back: when it returns (this page's clock), or 0}, or null before the first word
function rlRbNow(){const s=RLRB.s;return s&&{on:s.on,hp:s.hp,top:s.top,back:s.back?s.at+s.back:0}}
function rlRbHear(m){if(m.e==='s')RLRB.s={...m,at:Date.now()};else if(m.e==='hit'&&RLRB.s&&m.hp!=null)Object.assign(RLRB.s,{hp:m.hp,top:m.top});
  if(m.e==='end')rlRbPay(m);
  if(RLRB.live&&m.e==='s'&&m.on==='beaten'){const p=RLS.cache[ui.sId];if(p)(p.rb||(p.rb={})).back=Date.now()+m.back}   // beaten for the class: it isn't there without a connection either
  if(RLRB.ear)RLRB.ear(m)}
// from the live server: from now on the fight is the class's
function rlRbGot(m){if(!RLRB.live){RLRB.live=true;rlRbOwn(null)}rlRbHear(m)}
// the connection is gone: this page keeps a fight of its own
function rlRbLost(){if(RLRB.live){RLRB.live=false;if(RLRB.ear)rlRbAlone()}}
function rlRbOwn(f){clearInterval(RLRB.beat);RLRB.beat=0;RLRB.own=f;RLRB.made++}
async function rlRbAlone(){const n=++RLRB.made,sid=ui.sId,{Roam,ROAMERS}=await import('./realm-roamrules.js?v=202612222009');if(n!==RLRB.made||RLRB.live)return;const p=RLS.cache[sid],mine=()=>RLRB.own===f;
  const f=new Roam({now:()=>Date.now(),tell:(id,m)=>{if(mine())rlRbHear(m)},where:()=>RLLV.pos&&RLLV.pos[0]==='w'?{x:RLLV.pos[1],z:RLLV.pos[2]}:null,boss:ROAMERS.g});
  f.hears=()=>['me'];f.over=(won,back)=>{if(won&&p){(p.rb||(p.rb={})).back=back;rlSave(sid)}};const b=p&&p.rb&&p.rb.back;if(b>Date.now())f.away(b);rlRbOwn(f);f.state()}
const rlRbDoor={me:()=>RLRB.live?RLLV.me:'me',
  hear(f){RLRB.ear=f;if(RLRB.live&&rlLvSay({k:'rb',a:'look'}))return()=>{RLRB.ear=null};RLRB.live=false;rlRbAlone();rlLvSay({k:'rb',a:'look'});return()=>{RLRB.ear=null}},
  say(m){const p=RLS.cache[ui.sId];if(m.a==='in'){m={...m,p:p?rlRbGear(p):0};
      if(RLRB.live&&RLLV.pos){RLLV.last=null;rlLvMe(...RLLV.pos)}}   // the server has to know they are beside it
    if(RLRB.live)return void rlLvSay({k:'rb',...m});const f=RLRB.own,s=S(ui.sId);if(!f)return;f.say('me',{...m,n:s?s.name:'You'});if(f.on==='fight'&&!RLRB.beat)RLRB.beat=setInterval(()=>{f.tick();if(f.on!=='fight'){clearInterval(RLRB.beat);RLRB.beat=0}},200)},
  ask(){const s=S(ui.sId),q=genQuestion((C(s.classId)||{level:2}).level);return{topic:q.topic,q:mathHTML(q.q),c:q.choices.map(c=>mathHTML(c)),a:q.choices.indexOf(q.answer),slow:q.slow}},
  told(ok){const p=RLS.cache[ui.sId];if(!p)return;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlSave(ui.sId)},
  fight(on){RLRB.on=on;document.body.classList.toggle('rl-roam',on)}};
const _rlBridgeB=rl3dBridge;rl3dBridge=function(){RLRB.ear=null;rlRbDoor.fight(false);_rlBridgeB();window.__rlWorld.roam=rlRbDoor};
// during the fight only the menu button stays, and on a computer the buttons at the right
{const s=document.createElement('style');s.textContent='.rl-roam .rlm-hud{visibility:hidden}.rl-roam .rlm-main{visibility:visible}@media(min-width:761px){.rl-roam .rlm-tr{visibility:visible}}';document.head.append(s)}
