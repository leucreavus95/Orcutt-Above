/* ================================================================
   ROAMING BOSS, what the student sees: the boss walking in the open world,
   the light they throw at it by answering, its warnings on the ground, the
   health, the question and the scores. The rules are in realm-roamrules.js.
     makeRoam(A)  A.door: how the page talks to whoever keeps the fight
       hear(fn)   fn gets every message {k:'rb', e:...}      say(m)   sends one      me()   this student's id
       ask()      a new question {topic, q, c: [answers as HTML], a: index of the right one, slow}
       card(on)   the scores are up or not      sound(what,m,far,side)   its recordings
       foot(wing,wait,soft,far,side)   one of its feet lands, or its wings beat, in so many seconds
       live()     is it the live server that keeps the fight
       now()      the time by the clock of whoever keeps the fight: he walks by it
       told(ok)   the answer, for the student's own math count   fight(on)   they are in it or not, so the page can tidy its own things away
   A.door.call()  what the teacher summoned last, for visitAt     A.door.came(v,name)  a boss is out, once a second     A.door.hot()  the land where the class is fighting one
   A.boss: a line of ROAMERS
   Nothing here decides anything, except whether this student stood in the way.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {redCircles} from './realm-danger.js?v=202612262050';
import {makeZones} from './realm-roamzones.js?v=202612262050';
import {makeExit} from './realm-roamexit.js?v=202612262050';
import {makeBolts} from './realm-bolt.js?v=202612262050';
import {makeHelpers} from './realm-helpers.js?v=202612262050';
import {RB,ROAMERS,VISIT,visitAt,roamAt,LANE,lanes} from './realm-roamrules.js?v=202612262050';
const {min,max,hypot,atan2,sin,cos,abs,PI,round,ceil,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const DUST=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<14;i++){const a=i*2.4,r=i*1.1,g=x.createRadialGradient(32+cos(a)*r,32+sin(a)*r,1,32+cos(a)*r,32+sin(a)*r,15);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}return new THREE.CanvasTexture(c)})();
// when a foot lands in the walk clip and when the sound of a beat begins in the fly clip (0 to 1 of its length), and how loud: hind paws are softer. Measured in the game (the bones' heights); a new clip needs new numbers
const LANDS={g:{walk:[[0,1],[.5,1]]},e:{walk:[[.015,.8],[.23,1],[.533,.8],[.773,1]]},t:{walk:[[.035,1],[.535,1]]},l:{walk:[[0,1],[.49,1]],fly:[[.32,1]]},d:{walk:[[0,.8],[.315,1],[.496,.8],[.845,1]]},s:{walk:[[0,.8],[.228,1],[.49,.8],[.73,1]]},a:{walk:[[0,.8],[.22,1],[.49,.8],[.707,1]],fly:[[.23,1]]}},
  AHEAD=.05;   // a sound is asked for this many seconds early, so a slow computer still has it in time
const COLORS=['#6fd8ff','#ffd23f','#ff8ad4','#8dff9a','#c79bff','#ff9d5c'],TALL=5,BODY=2.1;
const CSS=`.rb{position:fixed;inset:0;pointer-events:none;font:600 15px/1.3 system-ui,sans-serif;color:#fff;display:none;z-index:2}.rb.on{display:block}
.rb-top{position:absolute;left:50%;top:66px;transform:translateX(-50%);width:min(440px,calc(100vw - 620px));min-width:300px;text-align:center;text-shadow:0 1px 4px #000}
.rb-top b{font-size:19px}.rb-top span{float:right;font-variant-numeric:tabular-nums;font-size:15px;line-height:25px}
.rb-hp{position:relative;height:18px;border-radius:9px;background:rgba(10,16,30,.8);border:2px solid rgba(255,255,255,.6);overflow:hidden;margin-top:3px}.rb-hp i,.rb-hp u{position:absolute;inset:0;transform-origin:0 50%;background:#e2543f}.rb-hp u{background:#ffd9a0;transition:transform .7s .25s}
.rb-hp s{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.55)}.rb.stone .rb-hp i{background:#8b93a3}.rb.weak .rb-hp i{background:#ffc531}
.rb-hp em{position:absolute;inset:0;font:700 13px/14px system-ui,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px #000}
.rb-note{text-wrap:balance;min-height:21px;margin-top:4px;font-size:15px}
.rb.fight .rb-top{top:10px;width:min(540px,calc(100vw - 420px))}
.rb-list{position:absolute;left:12px;top:64px;width:206px;border-radius:12px;background:rgba(18,16,30,.78);padding:8px 10px;box-sizing:border-box}.rb-list div{display:flex;gap:7px;line-height:24px;white-space:nowrap}.rb-list div span{flex:1;overflow:hidden;text-overflow:ellipsis}.rb-list div b{font-variant-numeric:tabular-nums}.rb-list .me{color:#ffd23f}.rb-list .out{opacity:.5}.rb:not(.fight) .rb-list{display:none}
/* on a small screen it is one line that hangs on the question, so it never lies over the question, the boss or a button */
.rb-q .rb-list{left:0;right:0;top:calc(100% + 6px);width:auto;padding:0;background:none;gap:6px;justify-content:center;font:700 13px/24px system-ui,sans-serif}.rb-q .rb-list div{flex:0 1 auto;min-width:0;gap:5px;padding:0 9px;border-radius:12px;background:rgba(18,16,30,.82)}body:not(.touch) .rb-q .rb-list{top:auto;bottom:calc(100% + 6px)}
/* there the order says who leads, so the names get the room of the numbers in front. Sideways the name stands above the damage */
.rb-q .rb-list i{display:none}@media(max-height:480px){.rb-q .rb-list div{flex:1 1 0;flex-direction:column;align-items:center;gap:0;padding:2px 6px 3px;line-height:15px}.rb-q .rb-list div span{flex:none;max-width:100%}}
/* the marks for the thirds of its health stay below the number, which reaches them on a narrow bar */
@media(max-width:760px),(max-height:480px){.rb-hp s{top:auto;height:3px}.rb-hp em{font-size:12px;line-height:12px}}
.rb-q{z-index:1;position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(680px,calc(100vw - 24px));box-sizing:border-box;padding:10px 12px 12px;border-radius:16px;background:rgba(18,16,30,.88);border:1px solid rgba(255,255,255,.2);pointer-events:auto;display:none}.rb.fight .rb-q{display:block}
.rb-q .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}.rb-q .bar i{display:block;height:100%;background:#ffd23f;transform-origin:0 50%}
.rb-q p{margin:2px 0 8px;font:700 20px/1.35 system-ui,sans-serif;text-align:center}.rb-q small{display:flex;justify-content:space-between;font:600 13px system-ui,sans-serif;opacity:.85;margin-top:6px}
.rb-q small{align-items:center;gap:8px}.rb-q small span{flex:1 1 0;min-width:0}.rb-q small span:last-child{text-align:right}.rb-life{display:flex;gap:4px;flex:none;opacity:1}.rb-life svg{width:22px;height:20px;overflow:visible}.rb-life path{fill:#f0523f;stroke:#fff;stroke-width:1.6}.rb-life .gone path{fill:rgba(255,255,255,.1);stroke:rgba(255,255,255,.55)}.rb-life .pop{animation:rbHeart .5s ease-out}@keyframes rbHeart{30%{transform:scale(1.7)}}@media(prefers-reduced-motion:reduce){.rb-life .pop{animation:none}}
/* knocked out: no question, only the time until they are up again */
.rb-out{display:none;text-align:center;padding:2px 0 4px;font:800 20px/1.3 system-ui,sans-serif;color:#ffb3a6}.rb-out b{display:block;font:800 44px/1.1 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff}.rb-q.out .rb-out{display:block}.rb-q.out :is(.rb-a,p,small span){display:none}.rb-q.out small{justify-content:center}.rb-q.out .bar i{background:#f0523f}
.rb-a{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rb-q p br{content:' '}.rb-a button{min-height:46px;border-radius:11px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font:700 18px/1.2 system-ui,sans-serif;padding:6px 10px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.rb-a kbd{font:700 12px system-ui,sans-serif;border:1px solid currentColor;border-radius:5px;padding:1px 5px;opacity:.6;margin-right:8px;background:none}.rb-a button:hover{background:rgba(255,255,255,.2)}.rb-a .yes{background:#2f9e55;border-color:#8df0ab}.rb-a .no{background:#b23b35;border-color:#ff9d96}.rb-q.lock .rb-a button:not(.yes):not(.no){opacity:.45}.rb-q.lock .rb-a button{cursor:default}
.rb .frac{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;text-align:center;line-height:1.15;margin:0 .12em}.rb .frac>span{padding:0 .22em}.rb .frac>span:first-child{border-bottom:.085em solid currentColor;padding-bottom:.04em}.rb .frac>span:last-child{padding-top:.04em}
.rb-warn{position:absolute;left:50%;top:27%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;text-align:center;font:800 30px/1.15 system-ui,sans-serif;text-shadow:0 2px 0 #3a0d08,0 0 12px #000;color:#ffb3a6;opacity:0;text-wrap:balance}.rb-warn.on{opacity:1}
.rb-red{position:absolute;inset:0;box-shadow:inset 0 0 90px 20px rgba(226,64,44,.5);opacity:0;transition:opacity .2s}.rb-red.on{opacity:1}
.rb-n{position:absolute;left:0;top:0;font:800 24px system-ui,sans-serif;text-shadow:0 2px 0 #2b2113,0 0 6px #2b2113;white-space:nowrap}
.rb-end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:20px;border-radius:20px;background:#15121f;border:1px solid rgba(255,255,255,.2);box-shadow:0 20px 60px rgba(0,0,0,.6);pointer-events:auto;text-align:center;display:none}.rb-end.on{display:block}
.rb-end h2{margin:0 0 4px;font:800 24px system-ui,sans-serif}.rb-end>p{margin:0 0 12px;opacity:.85}.rb-end table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.rb-end th{font:600 13px system-ui,sans-serif;opacity:.7;text-align:right;padding:4px 6px}.rb-end td{padding:8px 6px;text-align:right;border-top:1px solid rgba(255,255,255,.12)}.rb-end th:first-child,.rb-end td:first-child{text-align:left}.rb-end .me td{color:#ffd23f}.rb-end td:last-child{font-weight:800}
.rb-loot{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;margin-top:14px;font-weight:700}.rb-loot span{display:inline-flex;align-items:center;gap:8px}.rb-loot svg,.rb-loot img{width:34px;height:34px;object-fit:contain;--g1:#e9dcc4;--g2:#c9a877;--g3:#8d6a43;--g4:#5a422a}
.rb-loot .rl-mi .g1{fill:color-mix(in srgb,var(--sc) 62%,#fff)}.rb-loot .rl-mi .g2{fill:var(--sc)}.rb-loot .rl-mi .g3{fill:color-mix(in srgb,var(--sc) 62%,#120d1c)}.rb-loot .rl-gi .g1{fill:var(--g1)}.rb-loot .rl-gi .g2{fill:var(--g2)}.rb-loot .rl-gi .g3{fill:var(--g3)}.rb-loot .rl-gi .g4{fill:var(--g4)}
.rb-end button{margin-top:16px;min-height:46px;padding:0 26px;border:0;border-radius:12px;background:#ffd23f;color:#1c1604;font:800 16px system-ui,sans-serif;cursor:pointer}
.touch .rb-a kbd{display:none}
@media(max-width:760px){.rb-top{left:12px;right:12px;top:var(--rbtop,150px);right:64px;width:auto;transform:none}.rb.fight .rb-top{left:64px;right:56px;top:8px;width:auto}.rb-top{min-width:0}.rb-top b{font-size:16px}.rb-top span{font-size:14px;line-height:18px}.rb-note{font-size:14px;line-height:1.25;margin-top:2px}}
.touch .rb-a,.rb-q.long .rb-a{grid-template-columns:1fr 1fr}.touch .rb-q.brief .rb-a{grid-template-columns:repeat(4,1fr);gap:6px}.touch .rb-q{top:80px;bottom:auto;padding:8px 10px 10px}.touch .rb-q p{font-size:18px;margin:5px 0 7px}.touch .rb-a button{min-height:44px;font-size:17px}.touch .rb-warn{top:52%;font-size:26px}
@media(max-width:760px) and (min-height:481px){.touch .rb.stone .rb-q{top:100px}}   /* the class test's line can take two rows */
/* sideways: the health between the menu button and the ones at the right, its line beside the question, and the jump button below the question */
@media(max-height:480px){.touch .rb-q{left:auto;right:12px;top:60px;transform:none;width:min(330px,46vw)}.touch.roam .jump{top:auto;bottom:24px}.touch .rb.fight .rb-note{box-sizing:border-box;width:fit-content;max-width:calc(100vw - 134px - min(330px,46vw));padding:2px 9px 3px;border-radius:9px;background:rgba(18,16,30,.78)}.touch .rb.fight .rb-note:empty{visibility:hidden}
/* the warning at the lower edge, between the stick and the jump button; a message above it */
.touch .rb-warn{top:auto;bottom:10px;left:calc(50% + 28px);font-size:24px;padding:3px 14px 4px;border-radius:12px;background:rgba(18,16,30,.78)}
.rb-end{padding:10px 16px;max-height:calc(100% - 12px);overflow:auto}.rb-end h2{font-size:20px}.rb-end>p{margin-bottom:4px}.rb-end td{padding:4px 6px}.rb-loot{margin-top:8px}.rb-end button{margin-top:8px}}
@media(max-height:480px) and (min-width:761px){.touch .rb.fight .rb-top{left:112px;right:262px;width:auto;transform:none}}
@media(max-height:480px) and (max-width:760px){.touch .rb.fight .rb-note{max-width:calc(100vw - 86px - min(330px,46vw))}.touch .rb-warn{font-size:20px}}
/* a boss in sight: his name and health come first, the bars for the tide, the cold and the flame and the land's name stand below them */
@media(min-width:761px){body.bossnear:not(.roam) :is(.tide,.cold,.flm){top:148px}}
@media(max-width:760px) and (min-height:481px){body.bossnear:not(.roam):not(.card) :is(.tide,.cold,.flm).hudbar{top:calc(var(--rbtop,150px) + 86px)}}
body.bossnear .reg{top:max(18%,162px)}
@media(max-width:700px) and (min-height:481px){body.card .rb:not(.fight) .rb-top{visibility:hidden}}   /* a card stands where his name is */
@media(max-width:760px) and (min-height:481px){body.bossnear .reg{top:calc(var(--rbtop,150px) + 110px)}}
@media(max-height:480px){.rb:not(.fight) .rb-top{top:58px}body.bossnear .reg{top:156px}.rb:not(.fight) .rb-note{white-space:nowrap}body.bossnear:not(.roam):not(.card) :is(.tide,.cold,.flm){top:108px;left:112px}body.card .rb:not(.fight) .rb-top{top:104px}body.card .rb:not(.fight) .rb-note{display:none}}
@media(max-height:480px) and (min-width:761px){.rb:not(.fight) .rb-top{width:400px}body.card .rb:not(.fight) .rb-top{left:calc(100vw - 519px);width:300px}body.card.bossnear:not(.roam) :is(.tide,.cold,.flm){top:62px}}
@media(max-height:480px) and (max-width:760px){.rb:not(.fight) .rb-top{left:205px;right:100px}body.card .rb:not(.fight) .rb-top{left:12px;right:376px}body.card.bossnear:not(.roam) :is(.tide,.cold,.flm){top:154px}}
/* sideways near a boss, the bars for the tide, the cold and the flame stand at the left under the quest box: the middle belongs to the recipe and meal cards.
   With the clue opened in that box (up to 46vw), the boss's bar and the ones for the tide, the cold and the flame stand in the room right of it, and the page around the world hides those cards (rl-clue) */
@media(max-height:480px){body:has(.next.open):not(.card) .rb:not(.fight) .rb-top{left:calc(46vw + 48px);right:100px;width:auto;transform:none}body:has(.next.open) .rb:not(.fight) .rb-note{display:none}body:has(.next.open):not(.card) :is(.tide,.cold,.flm).hudbar{left:calc(73vw - 40px)}body.bossnear:has(.next.open):not(.roam):not(.card) :is(.tide,.cold,.flm).hudbar{top:112px}body.card:has(.next.open) .rb:not(.fight) .rb-top{visibility:hidden}}
/* above the boss, so it never lies over the student and what they throw */
body.roam .msg{top:102px;bottom:auto}body.roam.touch .msg{top:326px;width:max-content;box-sizing:border-box;max-width:min(420px,94vw)}
@media(max-height:480px){body.roam.touch .msg{top:270px;left:calc(50% + 28px);max-width:calc(100vw - 296px)}}
body.roam .tide,body.roam .next,body.roam .mini,body.roam .keys,body.roam .emo-b,body.roam .jump.ride{visibility:hidden}`;
export {ROAMERS,roamAt,LANE,lanes};
/* All of them: one boss in each land, each made once the student comes within sight of it. Everything the world asks is asked of the
   one the student is fighting, or else of the nearest. A.door: a land's letter in, that boss's door out.
   visit: which one is out, {r: its land, from, until}, by the server's clock, or null. From VISIT.lead before it comes, so that its meadow can make room;
   as long as a fight goes on; and no longer once it is beaten */
const SEEN=190,SIGHT=165;   // from here on he is there, where the haze still hides most of him, as with the camps
// a boss's name and health are on the screen: the other bars make room, here and on the page around the world
const mark=v=>{document.body.classList.toggle('bossnear',v);try{parent.document.body.classList.toggle('rl-bossnear',v)}catch(e){}};
export function makeRoams(A){const made=new Map();let cur=null;const near=b=>{const p=roamAt(b,Date.now());return hypot(A.me.x-p.x,A.me.z-p.z)},time=()=>A.door.now(),call=()=>A.door.call();let seen=0;
  const visit=()=>{for(const[r,m]of made)if(m.state&&m.state.on==='fight')return{r,from:0,until:time()+m.left};const v=visitAt(time()+VISIT.lead,call())||visitAt(time(),call()),m=v&&made.get(v.r),s=m&&m.state;return s&&s.on==='beaten'&&time()+s.back>=v.until-1000?null:v};
  let soon=false,ask=0;   // soon: the student waits where the next boss is about to appear, so no wandering monster drags them into a fight of its own first
  const awaited=()=>{const v=visit();if(!v||!v.from)return false;const p=roamAt(ROAMERS[v.r],Math.max(time(),v.from));return hypot(A.me.x-p.x,A.me.z-p.z)<RB.join+8};
  const to=r=>r.at?hypot(A.me.x-r.at.x,A.me.z-r.at.z):1e9;
  return{all:made,get visit(){const h=A.door.hot();return h&&!made.has(h)?{r:h,from:0,until:time()}:visit()},get on(){return!!cur&&cur.on},get down(){return!!cur&&cur.down},get safe(){return soon||!!cur&&cur.safe},get at(){return cur&&cur.at},get state(){return cur&&cur.state},helping:r=>{const m=made.get(r);return m&&m.help?m.help.all.length:0},get helpers(){return[...made.values()].flatMap(r=>r.help?r.help.all:[])},red:(x,z)=>!!cur&&cur.red(x,z),beside:(x,z,more)=>[...made.values()].some(r=>r.beside(x,z,more)),get places(){return[...made.values()].map(r=>r.at).filter(Boolean)},
    pick:i=>!!cur&&cur.pick(i),key:c=>!!cur&&cur.key(c),use:mine=>cur&&cur.use(mine),shake:dt=>{for(const r of made.values())r.shake(dt)},stop(){for(const r of made.values())r.stop();mark(false)},
    // card: the student stands at a land's boss and reads its card, or is in a camp, so this one doesn't put its name and health over it
    step(dt,now,hide,card){const h=A.door.hot(),v=h?{r:h,from:0}:visitAt(time(),call()),b=v&&ROAMERS[v.r];if(b&&!made.has(v.r)&&near(b)<SEEN)made.set(v.r,makeRoam({...A,boss:b,door:A.door(v.r),call}));
      if(now>ask){ask=now+250;soon=awaited()}
      if(b&&!hide&&now>seen){seen=now+1000;const w=visit();if(w&&w.from===v.from)A.door.came(v,b.n.split(',')[0])}
      const all=[...made.values()];cur=all.find(r=>r.on)||all.reduce((a,r)=>!a||to(r)<to(a)?r:a,null);for(const r of all)r.step(dt,now,hide,r!==cur||!!card&&!r.on);mark(all.some(r=>r.close))}}}
let styled=false;
// ms before he sets off from a meadow: from then on his fight isn't offered, because the answer would reach the server too late
const LEAVES=600;
const STONE={on:'Stone skin! {n} more right answers to crack it',off:'It is open! Double damage for {s} s',hit:'Crack!',skin:['#5b6b88',.28]};
export function makeRoam({API,scene,camera,me,heightAt,walkable,friends,boss:boss0,door,call,act,sound:worldSound,ride,turnCam,say,folk,helpers,sheltered,lairs=[]}){
  const name=boss0.n,test=boss0.test||STONE,tall=boss0.tall||TALL,own=boss0.clips,SLAM=own?[.9,1]:[1.2,.75],R_={...RB,...boss0.rb};let came=false,on=null,S=null,fight=false,boss=null,M=null,got=0,down=0,mode='',modeT=0,yaw=0,bx=0,bz=0,flash=0,left=0,weak=0,shake=0,Q=null,lock=0,cam=0,ended=null,off=null,after=0,out=false,life=null,taught=false;
  const el=document.createElement('div'),st=document.createElement('style');if(!styled){styled=true;st.textContent=CSS;document.head.append(st)}el.className='rb';
  el.innerHTML='<div class="rb-red"></div><div class="rb-list"></div><div class="rb-top"><span></span><b></b><div class="rb-hp" role="progressbar" aria-label="Boss health"><u></u><i></i><s style="left:66.7%"></s><s style="left:33.3%"></s><em></em></div><div class="rb-note" aria-live="polite"></div></div><div class="rb-warn" aria-live="assertive"></div><div class="rb-q"><div class="bar"><i></i></div><small><span></span><em class="rb-life" role="img"></em><span></span></small><p></p><div class="rb-out"><span>Knocked out! Back in</span><b></b></div><div class="rb-a"></div></div><div class="rb-end" role="dialog" aria-label="How the fight went"></div>';document.body.append(el);
  // is he out on the map now, or that many ms from now?
  const here=(more=0)=>{const v=visitAt(door.now()+more,call());return v&&v.r===boss0.reg?v:null};let coming=0;   // coming: he appears, since then
  const $=q=>el.querySelector(q),bodyOf=id=>id===door.me()?me:help&&help.body(id)||friends&&friends.crowd.all.get(id),color=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return COLORS[Math.abs(h)%COLORS.length]};
  /* ---------- effects ---------- */
  const fx=[],add=(o,T,step,end)=>{scene.add(o);fx.push({o,T,t:0,step,end})};
  const glow=(c,s,tex=GLOW,normal)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:c,transparent:true,depthWrite:false,blending:normal?THREE.NormalBlending:THREE.AdditiveBlending}));o.scale.setScalar(s);o.renderOrder=4;return o};   // after the sea, which would cut every cloud off at the horizon
  const icy=boss0.reg==='s',puff=(x,y,z,s,c=icy?'#eef5fb':'#b9a88a',a=.8)=>{const o=glow(c,s,DUST,true),dx=(random()-.5)*2.4,dz=(random()-.5)*2.4,up=.6+random();o.position.set(x,y,z);add(o,.9,(k,dt)=>{o.position.x+=dx*dt;o.position.z+=dz*dt;o.position.y+=up*dt;o.scale.setScalar(s*(1+k*1.4));o.material.opacity=a*(1-k)})};
  const rockG=new THREE.IcosahedronGeometry(1,0),rockM=new THREE.MeshLambertMaterial({color:icy?'#a9c6dc':boss0.reg==='g'?'#6c7150':'#6d6a5c',flatShading:true});
  const stones=(x,y,z,n,s,v=5)=>{for(let i=0;i<n;i++){const o=new THREE.Mesh(rockG,rockM),a=random()*6.283,r=random(),vx=cos(a)*r*v*.6,vz=sin(a)*r*v*.6;let vy=v*(.6+random()*.6);o.scale.set(s*(.5+random()),s*(.5+random()),s*(.5+random()));o.position.set(x+cos(a)*r,y,z+sin(a)*r);o.castShadow=true;const g=heightAt(x,z);
    add(o,1.5,(k,dt)=>{vy-=14*dt;o.position.x+=vx*dt;o.position.z+=vz*dt;o.position.y=max(g+s*.3,o.position.y+vy*dt);if(o.position.y>g+s*.35){o.rotation.x+=dt*6;o.rotation.z+=dt*4}if(k>.7)o.scale.multiplyScalar(1-dt*5)})}};
  // side: how far beside the middle, in pixels, so that several students' numbers don't cover each other
  const number=(p,t,c,big,side=0)=>{const n=document.createElement('div');n.className='rb-n';n.textContent=t;n.style.color=c;if(big)n.style.fontSize='34px';el.append(n);const a=p.clone().add(V((random()-.5)*1.8,random()*.8,0)),o=new THREE.Object3D(),v=V();add(o,1.1,k=>{v.copy(a);v.y+=k*1.5;v.project(camera);n.style.opacity=v.z>1?0:k<.65?1:(1-k)/.35;n.style.transform=`translate(${(v.x*.5+.5)*innerWidth+side}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`},()=>n.remove())};
  // a round sheet that lies on the ground, however uneven: r in steps, so it can be filled from the middle
  const matOf=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  function sheet(x,z,r0,r1,mat,rs=5){const N=44,P=[],I=[];for(let j=0;j<=rs;j++)for(let i=0;i<=N;i++){const a=i/N*2*PI,r=r0+(r1-r0)*j/rs,px=x+cos(a)*r,pz=z+sin(a)*r;P.push(px,heightAt(px,pz)+.09,pz)}
    for(let j=0;j<rs;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;return m}
  const marks=[];   // circles where something is about to come down
  function mark([x,z,r],T,after){const g=redCircles([[x,z,r]],heightAt);const m={x,z,r};marks.push(m);
    add(g,T,k=>{g.visible=!m.off;g.show(k)},()=>{const at=marks.indexOf(m);if(at>=0)marks.splice(at,1);if(m.off)return;const y=heightAt(x,z);stones(x,y,z,8+r*2|0,.18+r*.05,4+r*.5);for(let i=0;i<4+r;i++){const a=random()*6.283,q=random()*r;puff(x+cos(a)*q,y+.3,z+sin(a)*q,1.6)}
      if(help)help.fall(x,z,r);const d=hypot(me.x-x,me.z-z);shake=max(shake,max(0,.5-d*.02));if(d<r)hurt();if(after)after()})}
  // the boulders of his rain: he tears them out of the ground, half of them in each hand, lifts them over his head and hurls them (after `held` seconds).
  // Each one comes down in the middle of its red circle when the circle is full
  function boulders(at,T,held){const H=['gR_Hand','gL_Hand'].map(n=>boss&&boss.getObjectByName(n)),y0=heightAt(bx,bz),up=V(0,1,0);
    at.forEach(([x,z,r],i)=>{const o=new THREE.Mesh(rockG,rockM),h=H[i%2],n=i>>1,y=heightAt(x,z)+.3,s=r*(.24+random()*.08),rise=6+random()*2.5,A=V(),B=V(),turn=n*2.1+i,fly=max(.3,T-held);let t=0,thrown=false;o.castShadow=true;o.rotation.set(turn,turn*.7,0);
      add(o,held+fly,(k,dt)=>{t+=dt;if(t<held&&h&&boss){h.getWorldPosition(A);B.set(bx,A.y,bz).sub(A).setY(0).multiplyScalar(.06);   // toward the other hand
          const high=min(1,max(0,(A.y-y0)/tall));A.add(B).addScaledVector(up,s*(.55+(n>2?.8:n?.1:0))*high);if(n%3){const w=yaw+(n%3===1?1:-1)*PI/2;A.x+=sin(w)*s*.62;A.z+=cos(w)*s*.62}A.y=max(A.y,y0+s*.25);o.position.copy(A);const g=ease(t/.16)*.72;o.scale.set(s*g,s*.86*g,s*1.1*g);return}
        if(!thrown){thrown=true;if(!h)A.set(bx,y0+tall*1.02,bz)}
        const q=min(1,max(0,(t-held)/fly));const g=h?.72+.28*ease(q*5):1;o.scale.set(s*g,s*.86*g,s*1.1*g);o.position.set(A.x+(x-A.x)*q,A.y+(y-A.y)*q+rise*4*q*(1-q),A.z+(z-A.z)*q);o.rotation.x+=dt*5;o.rotation.z+=dt*3.4})})}
  const wave=()=>{// a ring over the ground. Whoever is in the air when it passes is fine
    const x=bx,z=bz,g=new THREE.Group(),mat=matOf('#ff1f14',.95),low=matOf('#ff1f14',.45);let hit=false,was=hypot(me.x-x,me.z-z),r=BODY;scene.add(g);stones(x,heightAt(x,z),z,14,.3,6);shake=max(shake,.4);
    add(g,RB.reach/RB.speed,(k,dt)=>{r+=RB.speed*dt;g.children.forEach(c=>c.geometry.dispose());g.clear();g.add(sheet(x,z,max(0,r-.35),r,mat,1),sheet(x,z,max(0,r-1.5),r-.35,low,1));mat.opacity=.9*(1-k*.6);if(help)help.wave(x,z,r);
      const d=hypot(me.x-x,me.z-z);if(!hit&&d<r+.1&&d>r-1.1&&me.jy<.18){hit=true;hurt()}if(random()<.7){const a=random()*6.283,px=x+cos(a)*r,pz=z+sin(a)*r;puff(px,heightAt(px,pz)+.2,pz,1)}was=d;rings=max(rings,1);const near=r>d-5.5&&r<d+.4;if(near)jumpNow=.12})};let rings=0,jumpNow=0;const JUMP_AHEAD=600;   // ms from the word to the ring
  const red=(x,z)=>zones.red(x,z)||marks.some(m=>!m.off&&hypot(x-m.x,z-m.z)<m.r+.3);
  // the villagers who come along while few students are here
  const crew=helpers&&helpers(boss0.reg),help=crew&&crew.looks.length?makeHelpers({scene,camera,me,folk,...crew,heightAt,walkable,pushOut:API.pushOut,boss:()=>({x:bx,z:bz}),red,safe:()=>zones.safe()}):null;
  const zones=makeZones({scene,heightAt,me,add,glow,puff,stones,shake:k=>{shake=max(shake,k)}});
  // after: how long nothing hurts a student who just got up, so there is time to get off the hot ground
  const mineNow=()=>S&&S.who.find(w=>w.id===door.me());
  function hurt(){const t=performance.now(),w=mineNow();if(!fight||line||t<down||t<after||sheltered&&sheltered())return;const last=!!w&&w.life===1;fell(last?R_.outFor:RB.downFor,last);door.say({a:'hurt'});me.vx=me.vz=0;act(last?'out':'floor');shake=.6;flash=.5;number(V(me.x,heightAt(me.x,me.z)+1.7,me.z),'\u2212\u2665','#ff6f62',true)}
  // on the ground for so long (ms). last: it was the last heart. Whoever is knocked out stays down until just before the end
  function fell(ms,last){down=performance.now()+ms;after=down+1500;out=last}
  const wake=(ms,f)=>add(new THREE.Object3D(),max(.1,ms/1000-.6),()=>{},f);
  const isNpc=id=>/^npc\d$/.test(id);
  // light from a student's hand to the boss: the side of it that faces the student (realm-bolt.js)
  const bolts=makeBolts({scene,camera,add,glow,sound:worldSound});
  /* how far his body reaches to each of 24 sides (0 is where he looks) at the height of the bolt, measured once while he stands there: the bolt bursts in front of whatever is nearest, a snout or a claw, never inside him */
  let reach=null;const SIDES=24,HIT=tall*.52;
  function measure(){const P=[],v=V();boss.updateWorldMatrix(true,true);boss.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;o.skeleton.update();const p=o.geometry.attributes.position,n=max(1,p.count/6000|0);
      for(let i=0;i<p.count;i+=n){o.applyBoneTransform(i,v.fromBufferAttribute(p,i));boss.worldToLocal(v.applyMatrix4(o.matrixWorld));if(abs(v.y-HIT)<.9)P.push(v.x,v.z)}});if(!P.length)return;
    reach=Array.from({length:SIDES},(_,k)=>{const w=yaw+k/SIDES*2*PI,s=sin(w),c=cos(w);let far=0;for(let i=0;i<P.length;i+=2)if(abs(P[i]*c-P[i+1]*s)<.8)far=max(far,P[i]*s+P[i+1]*c);return far+.3})}
  const chest=(v,x,z)=>{const w=atan2(x-bx,z-bz);if(!reach&&boss&&M&&mode==='')measure();
    const a=boss?((w-yaw)/2/PI%1+1)%1*SIDES:0,i=a|0,d=reach?reach[i%SIDES]+(reach[(i+1)%SIDES]-reach[i%SIDES])*(a-i):1.5;return v.set(bx+sin(w)*d,(boss?boss.position.y:heightAt(bx,bz))+HIT,bz+cos(w)*d)};
  function bolt(m){const b=bodyOf(m.id),c=color(m.id),mine=m.id===door.me(),npc=isNpc(m.id);if(npc&&(!b||!b.emo||b.down>0||b.speed>.8)||!b&&npc)return;if(!b||!boss)return land(m,c,chest(V(),me.x,me.z));
    if(mine)act('cast');else if(b.emo&&(b.ready||npc))b.emo.play('cast',b.spd>.8);else if(b.ready&&friends)friends.pose(b,'cast');
    const hand=v=>{const bones=npc?b.hand??=b.g.getObjectByName('RightHand'):mine?me.g.userData.model&&(me.hand??=me.g.userData.model.piv.getObjectByName('RightHand')):b.bones&&b.bones.RightHand;if(bones)bones.getWorldPosition(v);else v.set(b.x,heightAt(b.x,b.z)+1.2,b.z);return v};
    const w=S.who.find(w=>w.id===m.id);bolts.cast({from:hand,to:v=>chest(v,b.x,b.z),color:c,more:w?w.streak:0,big:!!(m.boost||m.weak),small:npc,far:mine?0:hypot(b.x-me.x,b.z-me.z),done:p=>land(m,c,p)})}
  function land(m,c,p){if(!boss)return;if(isNpc(m.id)){const f=glow(c,1);f.position.copy(p);add(f,.25,k=>{f.material.opacity=1-k});number(p,m.d,'#cfd6e2');return}
    const mine=m.id===door.me(),at=mine?-1:S.who.filter(w=>w.id!==door.me()).findIndex(w=>w.id===m.id),side=at<0?0:(at%2?1:-1)*(1+(at>>1))*74;if(m.stone){number(p,mine?test.hit:test.hit.toLowerCase().replace('!',''),'#d9dee8',mine,side);stones(p.x,p.y,p.z,3,.2,3)}else{number(p,m.d,mine?'#ffe27a':'#ffffff',mine&&(m.weak||m.boost),side);if(mode===''&&M&&!hold&&!aloft)play('hit',1.1)}}
  /* ---------- the boss ---------- */
  const exit=makeExit({scene,heightAt,add,glow,puff,stones,tall,reg:boss0.reg}),wings=()=>!!(M&&M.A.fly);let left0=null;   // left0: he is on his way out, with the way he looks
  function make(){exit.reset();reach=null;left0=null;const p=S.go?{x:S.go.b[0],z:S.go.b[1]}:roamAt(boss0,door.now());bx=p.x;bz=p.z;boss=new THREE.Group();scene.add(boss);API.enemyModel(boss,boss0,tall/boss0.size,boss0.reg);M=null;const v=S.on==='roam'&&here();coming=v&&door.now()-v.from<4000?-1:0;if(coming)boss.visible=false}
  function away(){if(boss){scene.remove(boss);boss=null;M=null}for(const f of shards.values())scene.remove(f);shards.clear()}
  // n: a clip, ts: its speed, stay: it holds its last pose, go: it goes on while he is under way
  let hold=null,through=false,aloft=false;
  function play(n,ts,stay,go=false){const a=M&&M.A[n];if(!a)return;mode=n;through=go;modeT=a.getClip().duration/ts;a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=!!stay||!!own;if(M.cur===a)a.reset();API.modelAnim(M,n,ts)}
  // the big ones shine through their own paint, so a glow never hides what they look like, and a little of it is always there: they are seen from far away
  const LIFT=.3,skin=(c,k)=>{if(M)M.piv.traverse(o=>{if(o.isMesh&&o.material.emissive){const m=o.material;if(own&&m.map&&!m.emissiveMap){m.emissiveMap=m.map;m.needsUpdate=true}m.emissive.set(own&&!k?'#ffffff':c);m.emissiveIntensity=own?k*3||LIFT:k}})};
  const hopOn=l=>l.up&&hypot(l.b[0]-l.a[0],l.b[1]-l.a[1])<1.5;   // a leap almost on the spot: he keeps his eyes on the student instead of spinning round for it
  // his feet are heard as they land and his wings as they beat, by the clip's own time, so it fits every speed. On the way out the recording of how he leaves has the wings
  let trod=null,trodT=0;
  function tread(R){const c=M.cur,n=c&&c===M.A.walk?'walk':c&&c===M.A.fly&&R?'fly':'',L=n&&LANDS[boss0.reg]&&LANDS[boss0.reg][n];if(!L||hid||!door.foot||!boss.visible){trod=null;return}
    const len=c.getClip().duration,ts=c.getEffectiveTimeScale(),t=(c.time+AHEAD*ts)/len%1,was=trod===c?trodT:t,went=(t-was+1)%1;trod=c;trodT=t;if(went>.5)return;
    for(const[p,soft]of L){const ago=(t-p+1)%1;if(ago>=went)continue;at.set(bx,boss.position.y+1,bz).applyMatrix4(camera.matrixWorldInverse);door.foot(n==='fly',max(0,AHEAD-ago*len/ts),soft,hypot(me.x-bx,me.z-bz,air),at.x/(at.length()||1))}}
  function place(dt){const now=performance.now(),R=S.go?null:roamAt(boss0,door.now()),g=S.go||{a:R.a,b:R.b,ms:R.walks?1e3:0,t0:now};on=R;const k=R?(R.walks?.5:1):g.ms?max(0,min(1,(performance.now()-g.t0)/g.ms)):1,far=g.off?(k<.3?k*k/.6:k-.15)/.85:k,nx=R?R.x:g.a[0]+(g.b[0]-g.a[0])*far,nz=R?R.z:g.a[1]+(g.b[1]-g.a[1])*far,v=hypot(nx-bx,nz-bz)/max(dt,.001),go=k<1&&k>0&&g.ms>50&&(mode===''||v>5);if(go&&mode&&!through)mode='';let to=yaw;const soon=!R&&(g.ms>50&&g.t0>now?g:leaps.find(h=>h.t0>now));   // the way he sets off next: he looks there before he does
    if(left0!=null)to=left0;else{const next=R&&roamAt(boss0,door.now()+700);   // it turns before it sets off or rounds a corner, so it never walks sideways
    if(next&&next.walks)to=atan2(next.b[0]-next.a[0],next.b[1]-next.a[1]);else if(!R&&k<1&&k>0&&g.ms>50&&!hopOn(g))to=atan2(g.b[0]-g.a[0],g.b[1]-g.a[1]);else if(soon&&!hopOn(soon))to=atan2(soon.b[0]-soon.a[0],soon.b[1]-soon.a[1]);else if(face)to=atan2(face[0]-bx,face[1]-bz);else if(fight||hypot(me.x-bx,me.z-bz)<22)to=atan2(me.x-bx,me.z-bz)}
    bx=nx;bz=nz;{const e=abs(atan2(sin(to-yaw),cos(to-yaw)));turns=e>(turns?.12:.45)}yaw+=atan2(sin(to-yaw),cos(to-yaw))*min(1,dt*(!R&&!g.off&&(k>0&&k<1||soon)?7:3));{const T=S.stone&&test,near=boss0.fly&&R&&R.meadow<0?min(...boss0.stops.map(s=>hypot(bx-s.at[0],bz-s.at[1]))):0,want=(near?boss0.fly*ease((near-1)/9):S.on==='gone'&&!g.off&&boss0.fly||0)+(T&&(T.up||-T.sink)||0);if(g.off)air+=max(0,min(1,(now-g.t0+200)/500))*(2.2+max(0,now-g.t0)*.0007)*dt;else air+=(want-air)*min(1,dt*3);pool.step(T&&T.sink||boss0.reg==='d'&&boss.userData.go&&now>boss.userData.go-700?1:0,dt);
      aloft=air>.6||!!g.off&&now>g.t0-200;boss.position.set(bx,heightAt(bx,bz)+air+(!R&&g.up&&k>0&&k<1?sin(k*PI)*g.up:0),bz)}M=boss.userData.model;if(!M)return;M.yaw=yaw;
    if(!M.apart){M.apart=true;exit.ready(M.piv)}   // at once, not when he leaves: a new paint stays unseen until the graphics card has made its program, and he would blink
    if(mode){modeT-=dt;if(modeT<=0&&mode!=='down'){mode='';face=null}}
    const fast=go&&v>5&&M.A.run,step=i=>min(2.4,M.pace[i]*v*1.92/tall);if(hold&&now>hold.till)hold=null;
    if(!mode)API.modelAnim(M,...aloft&&M.A.fly?['fly',1]:hold?[hold.n,1]:fast&&g.as?[g.as,1]:fast?['run',own?step(1):1.3]:go?['walk',step(0)]:S.stone&&M.A.guard?['guard',1]:turns?['walk',M.pace[0]*1.92/tall]:['pose',own?1:.7]);
    API.modelTurn(M,dt);M.mx.update(dt);tread(R);
    const w=weak>0?.13+.07*sin(performance.now()*.012):0;if(S.stone)skin(...test.skin);else skin('#ffb52e',w)}
  // Blotmaw goes down into a pool of its own ink: a dark sheet with a wavy edge, rings that run outwards and bubbles
  const pool={k:0,o:null,step(to,dt){this.k+=(to-this.k)*min(1,dt*3);const k=this.k;if(k<.02&&!to){if(this.o){scene.remove(this.o);this.o.geometry.dispose();this.o.material.dispose();this.o=null}return}
      if(!this.o){this.o=sheet(bx,bz,0,6.2,new THREE.ShaderMaterial({uniforms:{k:{value:0},t:{value:0},o:{value:new THREE.Vector2(bx,bz)}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide,
        vertexShader:'varying vec2 p;uniform vec2 o;void main(){p=position.xz-o;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader:`uniform float k,t;varying vec2 p;void main(){float a=atan(p.y,p.x),d=length(p),R=k*(5.1+.35*sin(a*5.+t*.8)+.25*sin(a*8.-t*1.1)+.2*sin(a*3.+2.)),w=fwidth(d)+.01,e=smoothstep(0.,w,R-d);if(e<=0.)discard;
          float r=sin(d*4.2-t*3.2+.5*sin(a*4.+t)),line=smoothstep(.86,.93,r)*smoothstep(R,R-1.6,d)*smoothstep(1.5,2.6,d);vec3 c=mix(vec3(.018,.01,.06),vec3(.05,.03,.17),smoothstep(R-1.8,R,d));c=mix(c,vec3(.2,.13,.55),line*.75);c=mix(c,vec3(.32,.24,.8),smoothstep(.2,.12,R-d));gl_FragColor=vec4(c,e*.97);
          #include <colorspace_fragment>
        }`}),10);this.o.renderOrder=2;scene.add(this.o)}
      const u=this.o.material.uniforms;u.k.value=k;u.t.value=performance.now()/1000;
      if(to&&!hid&&random()<dt*7){const a=random()*6.283,r=2.6+random()*2,x=bx+cos(a)*r,z=bz+sin(a)*r,y=heightAt(x,z),b=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color:'#2c1f78',emissive:'#1a1060'})),s=.12+random()*.22;b.position.set(x,y+.05,z);add(b,.9,q=>{b.scale.setScalar(s*min(1,q*1.6)*(q>.9?1.5:1));b.position.y=y+.08+q*.12},()=>b.material.dispose())}}};
  let face=null,air=0,tilt=0,turns=false;const lit=[],lights=L=>{for(const o of lit.splice(0)){scene.remove(o);o.geometry.dispose();o.material.dispose()}for(const c of L||[]){const a=sheet(c[0],c[1],0,c[2],matOf('#fff0a8',.42)),b=sheet(c[0],c[1],c[2]-.16,c[2],matOf('#fffbe6',.95),1);lit.push(a,b);scene.add(a,b)}};const shards=new Map();
  function shard(s){if(shards.has(s.i))return;const o=glow('#8fe6ff',1.6),y=heightAt(s.x,s.z);o.position.set(s.x,y+.9,s.z);const r=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:'#c9f4ff'}));r.scale.y=1.7;o.add(r);r.scale.multiplyScalar(1/1.6);o.userData={x:s.x,z:s.z,y};scene.add(o);shards.set(s.i,o)}
  /* ---------- the question ---------- */
  const qb=$('.rb-q');
  function ask(){Q=door.ask();Q.t0=performance.now();Q.T=Q.slow?30e3:20e3;Q.pick=null;lock=0;qb.classList.remove('lock');qb.querySelector('p').innerHTML=Q.q;qb.querySelector('small span').textContent=Q.topic;const a=qb.querySelector('.rb-a');{const n=max(...Q.c.map(c=>c.replace(/<[^>]*>/g,'').length));qb.classList.toggle('long',n>13);qb.classList.toggle('brief',n<6)};a.innerHTML=Q.c.map((c,i)=>`<button type="button" data-i="${i}"><kbd>${i+1}</kbd>${c}</button>`).join('')}
  let miss=0,line=false;   // line: the connection broke in the middle of the fight
  function pick(i){const t=performance.now();if(!fight||line||!Q||Q.pick!=null||t<down||!(i<Q.c.length))return false;Q.pick=i;const ok=i===Q.a,q=max(0,1-(t-Q.t0)/Q.T);door.say({a:'ans',ok,q});door.told(ok);miss=ok?0:miss+1;lock=t+(ok?RB.again+250:RB.wrong[min(miss,RB.wrong.length)-1]+150);qb.classList.add('lock');
    [...qb.querySelectorAll('button')].forEach((b,j)=>{if(j===Q.a)b.classList.add('yes');else if(j===i)b.classList.add('no')});return true}
  qb.addEventListener('pointerdown',e=>e.stopPropagation());qb.addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.blur();pick(+b.dataset.i)}});
  addEventListener('pointerdown',()=>{cam=performance.now()+2500},true);addEventListener('keydown',e=>{if(e.code==='KeyQ'||e.code==='KeyE')cam=performance.now()+2500});
  /* ---------- the words on the screen ---------- */
  let hid=false,mut=false,close=false,listed='',told=false,view='0';const small=()=>innerWidth<760||innerHeight<=480;
  // upright, his name stands below the quest box, however many lines that has
  let looked=0,low=150;const below=now=>{if(now<looked||innerWidth>760||innerHeight<=480)return;looked=now+400;const q=document.querySelector('.next'),b=q?ceil(q.getBoundingClientRect().bottom)+6:0,y=max(150,b);if(y!==low){low=y;document.body.style.setProperty('--rbtop',y+'px');try{parent.document.body.style.setProperty('--rbtop',y+'px')}catch(e){}}};
  // whoever walks up to a land's boss sees that one in front of them, so this one's name and its Fight button would only mislead until they are nearer to him. Once his fight is on, both are there
  const lairNear=far=>S.on==='roam'&&lairs.some(p=>hypot(me.x-p.x,me.z-p.z)<min(far,34));
  const leaving=()=>S.on==='roam'&&(!here(VISIT.lead+LEAVES)||!!on&&(on.meadow<0||on.left<LEAVES));
  // the hearts beside the question. One that comes back shows over the student too
  const HEART='<svg viewBox="0 0 24 22"><path d="M12 20.4C5.6 15.6 2 12 2 7.6 2 4.4 4.4 2 7.4 2 9.3 2 11 3 12 4.6 13 3 14.7 2 16.6 2 19.6 2 22 4.4 22 7.6 22 12 18.4 15.6 12 20.4Z"/></svg>';
  function hearts(n){if(n===life)return;const e=qb.querySelector('.rb-life'),up=life!=null&&life>0&&n>life;e.innerHTML=n==null?'':HEART.repeat(R_.hearts);[...e.children].forEach((h,i)=>{h.classList.toggle('gone',i>=n);h.classList.toggle('pop',life!=null&&(up?i===n-1:i===n))});e.setAttribute('aria-label',n==null?'':`${n} of ${R_.hearts} hearts`);if(up)number(V(me.x,heightAt(me.x,me.z)+1.7,me.z),'+\u2665','#8df0ab',true);life=n}
  function hud(now){const far=hypot(me.x-bx,me.z-bz),near=!hid&&!mut&&!me.noRide&&boss&&S&&/roam|fight/.test(S.on)&&far<34&&!lairNear(far);el.classList.toggle('on',!!(near||fight||ended));el.classList.toggle('fight',fight);close=!!near;if(!fight)below(now);if(fight!==told){told=fight;document.body.classList.toggle('roam',fight);door.fight(fight)}
    // the question is at the top of an upright phone and at the right of one held sideways, so the picture moves out from under it and the boss stays in view
    const W=innerWidth,H=innerHeight,side=!fight||!document.body.classList.contains('touch')?0:H>W?1:H<=480?2:0,v=side?side+' '+W+' '+H:'0';if(v!==view){view=v;if(side)camera.setViewOffset(W,H,side===2?round(W*.15):0,side===1?-round(H*.13):0,W,H);else camera.clearViewOffset()}if(!S)return;
    el.classList.toggle('stone',!!S.stone);el.classList.toggle('weak',weak>0);$('.rb-top').style.display=near||fight?'':'none';if(near||fight){{const b=$('.rb-top b'),t=small()?short:name;if(b.textContent!==t)b.textContent=t}const s=max(0,left/1000|0);$('.rb-top span').textContent=S.on==='fight'?(s/60|0)+':'+String(s%60).padStart(2,'0'):'';const k=max(0,S.hp/S.top);$('.rb-hp i').style.transform=$('.rb-hp u').style.transform=`scaleX(${k})`;$('.rb-hp').setAttribute('aria-valuenow',round(k*100));$('.rb-hp em').textContent=S.hp.toLocaleString('en-US')+' / '+S.top.toLocaleString('en-US')}
    const my=S.who.find(w=>w.id===door.me());
    const note=line&&fight?'Connection lost. Getting you back in…':S.stone?test.on.replace('{n}',S.stone.need-S.stone.got).replace(' 1 more right answers',' 1 more right answer'):weak>0?test.off.replace('{s}',Math.ceil(weak)):!fight?(S.on==='fight'?far>RB.join?'A fight is on. Come closer to join in':'A fight is on. You can join in now':on&&on.meadow<0?`On the move. The next stop is in ${on.left>9e4?Math.round(on.left/6e4)+' minutes':round(on.left/1000)+' s'}`:!here(VISIT.lead+LEAVES)?'It is about to leave':far>RB.join?'A boss for the whole class. Come closer to fight it':leaving()?'It is about to move on':'A boss for the whole class. You can fight it now'):my&&my.streak>1?`${my.streak} right in a row: +${round(min(RB.most,my.streak*RB.streak)*100)}% damage`:'',noteB=$('.rb-note');if(noteB.textContent!==note)noteB.textContent=note;   // written only when it changes: writing makes the page lay itself out again
    const L=S.on==='fight'?[...S.who].sort((a,b)=>b.dmg-a.dmg):[],tiny=small(),show=tiny?L.filter((w,i)=>i<3&&(i<2||L.findIndex(w=>w.id===door.me())<3)||w.id===door.me()):L.slice(0,6),h=show.map(w=>`<div class="${w.id===door.me()?'me':''}${w.in&&!w.idle?'':' out'}"><i style="font-style:normal;opacity:.7">${L.indexOf(w)+1}</i><span></span><b>${w.dmg.toLocaleString('en-US')}</b></div>`).join('');const key=h+tiny+L.map(w=>w.n);if(key!==listed){listed=key;const l=$('.rb-list'),at=tiny?qb:el;if(l.parentNode!==at)at.append(l);l.innerHTML=h;l.style.display=!h?'none':tiny?'flex':'';l.querySelectorAll('span').forEach((s,i)=>{s.textContent=tiny?show[i].n.split(' ')[0]:show[i].n})}
    if(fight&&Q){const ko=out&&now<down&&!line,u=ko?(down-now)/R_.outFor:Q.pick==null?max(0,1-(now-Q.t0)/Q.T):0;qb.classList.toggle('out',ko);if(ko){const b=qb.querySelector('.rb-out b'),n=String(ceil((down-now)/1000));if(b.textContent!==n)b.textContent=n}qb.querySelector('.bar i').style.transform=`scaleX(${u})`;const i=qb.querySelectorAll('small span')[1],t=line?'Waiting for the connection':now<down?'Knocked down!':Q.pick!=null&&Q.pick!==Q.a?`Next question in ${max(1,Math.ceil((lock-now)/1000))} s`:Q.pick!=null?'Right!':u>0?'Quick answers hit harder':'Take your time';if(i.textContent!==t)i.textContent=t;qb.classList.toggle('lock',line||Q.pick!=null||now<down)}
    if(out&&now>=down){out=false;if(fight)ask();if(my&&my.life===0)my.life=R_.hearts}   // up again, before the next message says so
    if(fight&&my)hearts(my.life);
    const inside=fight&&now>=down&&marks.some(m=>hypot(me.x-m.x,me.z-m.z)<m.r+.1),w=inside?'Move out of the circle!':fight&&zoned.say&&now>=down?zoned.say:fight&&jumpNow>0&&me.jy<=0&&now>=down?'Jump!':'';const we=$('.rb-warn');if(w)we.textContent=w;we.classList.toggle('on',!!w);$('.rb-red').classList.toggle('on',flash>0||inside)}
  function finish(m){fight=false;m.quit=!m.won&&left>2000;if(help)help.tell(m.won?'won':'lost');const mine=m.rows.find(r=>r.id===door.me());for(const k of marks.splice(0))k.off=true;zones.clear();if(m.won){play('down',.8,true);shake=.7}else if(boss){// he turns his back on them and goes, as far as his meadow is open
      const h=boss0.stops.map(s=>s.at).reduce((a,c)=>hypot(c[0]-bx,c[1]-bz)<hypot(a[0]-bx,a[1]-bz)?c:a),far=h[2]-3;let w=atan2(bx-me.x,bz-me.z),x=bx+sin(w)*5.4,z=bz+cos(w)*5.4;const o=hypot(x-h[0],z-h[1]);if(o>far){x=h[0]+(x-h[0])*far/o;z=h[1]+(z-h[1])*far/o}
      mode='';left0=w;if(wings())/* he turns round at his ease, lifts off on the spot with his first beats and only then gathers speed: his feet never run */S.go={a:[bx,bz],b:[bx+sin(w)*56,bz+cos(w)*56],ms:5800,t0:performance.now()+1100,off:1};else S.go={a:[bx,bz],b:[x,z],ms:hypot(x-bx,z-bz)/2*1000,t0:performance.now()+500}}
    if(!mine||!(mine.right||mine.wrong||mine.dmg))return;   // whoever only walked past gets no result
    ended={t:performance.now()+(m.won?own?5400:6600:wings()?3600:4700),m,mine}}
  function card({m,mine}){const e=$('.rb-end'),top=m.rows[0];e.innerHTML='<h2></h2><p></p><table><thead><tr><th>Student</th><th>Right</th><th>Damage</th><th>Gold</th></tr></thead><tbody></tbody></table><button type="button" data-space>Back to the world</button>';
    e.querySelector('h2').textContent=m.won?short+' is beaten!':short+(wings()?' flew off':' walked off');e.querySelector('p').textContent=mine.again?'You were already paid for this boss a few minutes ago.':!mine.gold?`Gold needs at least ${m.least} right answers. You had ${mine.right}.`:m.won?(top.id===door.me()&&m.rows.length>1?'You did the most damage. That is worth extra gold.':`You earned ${mine.gold.toLocaleString('en-US')} gold.`):`${m.quit?'Nobody was left to fight it':'Time ran out'}. You still earned ${mine.gold.toLocaleString('en-US')} gold.`;if(mine.half)e.querySelector('p').textContent+=' That is half, because you already beat this boss today. The full gold is back tomorrow.';
    if(mine.outs&&mine.gold)e.querySelector('p').textContent+=` You were knocked out ${mine.outs===1?'once':mine.outs+' times'}, which cost ${round(min(R_.feeMost,R_.fee*mine.outs)*100)}% of it.`;
    for(const r of m.rows){const tr=document.createElement('tr');if(r===mine)tr.className='me';for(const v of[r.n,r.right,r.dmg.toLocaleString('en-US'),(r.gold||0).toLocaleString('en-US')]){const td=document.createElement('td');td.textContent=v;tr.append(td)}e.querySelector('tbody').append(tr)}
    if(mine.loot&&mine.loot.length){const l=document.createElement('div');l.className='rb-loot';for(const x of mine.loot){const s=document.createElement('span');s.innerHTML=x.i;s.append(x.n);l.append(s)}e.querySelector('table').after(l)}
    e.classList.add('on');door.card(true);e.querySelector('button').onclick=()=>{e.classList.remove('on');door.card(false);ended=null}}
  $('.rb-end').addEventListener('pointerdown',e=>e.stopPropagation());
  /* ---------- messages ---------- */
  const at=V(),sound=(what,m)=>{if(!door.sound)return;if(what==='stop'||what==='ready')return door.sound(what);if(hid)return;at.set(bx,heightAt(bx,bz)+2,bz).applyMatrix4(camera.matrixWorldInverse);door.sound(what,m,hypot(me.x-bx,me.z-bz),at.x/(at.length()||1))};
  const hear=m=>{const now=performance.now();if(m.e==='line'){line=true;sound('stop');later=[];leaps=[];hold=null;for(const k of marks.splice(0))k.off=true;zones.clear();return}
    if(m.e==='s'){const old=S,cut=line;line=false;S=m;
    if(m.go)m.go.t0=now-m.go.gone;
      // the leap or run he is in goes on as it is, with how it looks; and once the fight is over he stays where he is seen
      if(m.go&&old&&old.go&&(/beaten|gone/.test(m.on)||hypot(m.go.b[0]-old.go.b[0],m.go.b[1]-old.go.b[1])<.1))m.go=old.go;left=m.left;weak=m.weak/1000;const mine=m.who.find(w=>w.id===door.me()),was=fight;fight=m.on==='fight'&&!!mine&&mine.in;if(m.on==='fight')sound('ready');if(old&&old.on==='fight'&&/beaten|gone/.test(m.on)){sound('stop');sound(m.on==='beaten'?'won':'gone')}
      if(m.on==='roam'&&!here())m.on='off';if(m.on==='roam'||m.on==='fight'){if(!boss||boss.userData.go){away();make()}if(mode==='down')mode=''}
      if(fight&&!was){if(ride().on)ride().toggle();miss=0;Q=null;ask();cam=0;life=null;out=false;bolts.ready(V(me.x,heightAt(me.x,me.z)+.5,me.z));say('Answer to attack. Walk to dodge: every hit costs a heart!',3600)}
      if(cut&&was&&!fight&&m.on==='roam')say(door.live()?'The fight ended while your connection was gone.':'The connection is still gone. You can fight here alone until it is back.',5200);
      if(was&&!fight&&m.on==='fight')say('You walked away from the fight. Go back and join again: your damage still counts.',4200);
      for(const s of m.shards)shard(s);for(const i of[...shards.keys()])if(!m.shards.some(s=>s.i===i)){scene.remove(shards.get(i));shards.delete(i)}return}
    if(m.e==='end'&&m.ago!=null){const mine=m.rows.find(r=>r.id===door.me());if(mine)ended={t:now+600,m,mine};return}   // it ended while this student was not connected
    if(!S||!boss)return;
    if(m.e==='hit'){if(m.stone&&S.stone)S.stone=m.stone;if(m.hp!=null){S.hp=m.hp;S.top=m.top}if(!blind())bolt(m);if(help&&m.id===door.me())help.tell('right')}
    else if(m.e==='down'){const w=S.who.find(w=>w.id===m.id);if(w&&m.life!=null){w.life=m.life;w.streak=0}
      if(m.id===door.me()){if(help)help.tell('fell');if(!!m.out!==out)act(m.out?'out':'floor');fell(m.ms,!!m.out);if(m.out)wake(m.ms,()=>act('up'));if(!taught&&!m.out&&m.life!=null){taught=true;say(`You lost a heart! ${R_.heal} right answers in a row bring it back.`,4200)}}
      else{const o=friends&&friends.crowd.all.get(m.id);if(o&&o.ready){friends.pose(o,m.out?'out':'floor');if(m.out)wake(m.ms,()=>{if(o.emo)o.emo.stop()})}}}
    else if(m.e==='shard')shard(m.s);
    else if(m.e==='got'){const o=shards.get(m.i);if(o){shards.delete(m.i);scene.remove(o);const f=glow('#8fe6ff',2);f.position.copy(o.position);add(f,.4,k=>{f.scale.setScalar(2+k*3);f.material.opacity=1-k})}if(m.id===door.me())say('A glowing shard! Your next right answer hits half again as hard.',2600)}
    else if(m.e==='stone'){if(m.on){S.stone={got:0,need:m.need,at:m.at};lights(m.at);weak=0;hold=null;halt(()=>play(M&&M.A.test?'test':'harden',M&&M.A.test?1:.8));for(const k of marks.splice(0))k.off=true;zones.clear();}else{S.stone=null;hold=null;lights();weak=m.weak/1000;if(m.weak){if(help)help.tell('open');const y=heightAt(bx,bz);stones(bx,y+2.5,bz,26,.3,7);shake=.6;play('hit',.35);later=[]}}}
    else if(m.e==='move'){face=m.go?null:m.face;const T=m.in/1000;if(m.go){S.go={...m.go,t0:now-(m.go.gone||0)}}if(blind())return;sound(m.m,m);
      leaps=(m.hops||[]).map(h=>({...h,t0:now+h.at}));const wind=(t,f)=>{later.push({t:now+t*1000,f})};
      if(m.haz){zones.add(m.haz);const[c,hit,then]=(own||{})[m.m]||['slam',...SLAM],T0=m.hops?m.hops[0].at/1000:T,leap=then==='leap',ts=own?max(1,hit/T0):SLAM[1];
          for(const h of m.hops||[])wind(h.at/1000,()=>{S.go={a:h.a,b:h.b,ms:h.ms,up:h.up,t0:performance.now()};if(leap)play(then,1,false,true)});
          if(m.go&&then)S.go.as=then;
          // a blow that aims: he turns to where it goes. One that comes again: he does it again
          const aim=h=>{if(m.go||!/claw|fire|jet/.test(h.look))return;const p=h.p||[bx,bz,h.x+sin(h.a)*6,h.z+cos(h.a)*6];face=[p[2],p[3]]};aim(m.haz[0]);
          wind(max(0,T0-hit/ts),()=>play(c,ts,false,!!m.go&&!then));
          if(own&&!m.hops){let last=T;for(const h of m.haz)if(h.S&&h.T>last+.4){last=h.T;wind(max(0,h.T-max(hit,.9)),()=>aim(h));wind(max(0,h.T-hit),()=>play(c,1))}}
          if(then&&!m.go&&!m.hops)wind(T,()=>{hold={n:then,till:performance.now()+m.haz[0].D*1000}})}
      // Boulderback: he jumps and lands with everything he has, and in rage stamps once more
      else if(m.rings)for(let i=0;i<m.rings;i++){const t=T+i*m.gap/1000;if(M&&M.A.quake)wind(max(0,t-(i?.68:1.18)),()=>play(i?'stomp':'quake',1));else if(!i||m.gap>1500)wind(max(0,t-SLAM[0]),()=>play('slam',SLAM[1]));wind(t,wave)}
      else if(m.m==='rain'&&M&&M.A.heave){const t=max(0,T-2.05);wind(t,()=>play('heave',1));wind(t+.6,()=>stones(bx+sin(yaw)*1.6,heightAt(bx,bz)+.2,bz+cos(yaw)*1.6,7,.22,3));wind(t+.62,()=>boulders(m.at,T-t-.62,.6));wind(t+1.22,()=>{shake=max(shake,.15)});for(const c of m.at)mark(c,T)}
      else{const st=m.m==='step'&&M&&M.A.stomp;wind(max(0,T-(st?.68:1.2)),()=>st?play('stomp',1):play('slam',.75));for(const c of m.at)mark(c,T)}}
    else if(m.e==='dim'){say(m.why==='lit'?'Stand in a circle of light. Only answers from there count now.':'Your books are back! Give the others a moment to return theirs.',2400)}
    else if(m.e==='end'){halt();hold=null;lights();finish(m)}};
  // what he was about to do is off. With then: he ends the leap or run he is in and does that; without, he drops where he is
  function halt(then){if(!S||S.on==='fight')sound('stop');const now=performance.now(),g=S.go,on=g&&g.ms&&g.t0<=now&&now<g.t0+g.ms;later=[];leaps=[];
    if(on&&then)return void later.push({t:g.t0+g.ms,f:then});if(boss)air=max(0,boss.position.y-heightAt(bx,bz));if(g)S.go={a:[bx,bz],b:[bx,bz],ms:0,t0:now};if(then)then()}
  // a menu lies over the world: nothing moves here, though the fight goes on. What he did meanwhile is over when the student looks again
  let seen=performance.now();const blind=()=>performance.now()-seen>2500;
  let later=[],leaps=[],short=name.split(',')[0],zoned={hit:false,say:''};
  if(door)off=door.hear(hear);
  const beside=(x,z,more=0)=>!!boss&&!hid&&hypot(x-bx,z-bz)<RB.join+8+more;   // so near to him that no wandering monster attacks
  return{help,red,get on(){return fight},get close(){return close},get safe(){return fight||beside(me.x,me.z)},beside,get down(){return performance.now()<down},get state(){return S},get left(){return max(0,left)},get at(){return boss?{x:bx,z:bz}:null},hud:el,pick,stop(){if(off)off()},
    key(code){const i=/^(?:Digit|Numpad)([1-9])$/.exec(code);return fight&&i?(pick(+i[1]-1),true):false},
    // mine: how far off the tree, rock or bush in reach is (9: none). The nearer one gets F, so a boss that passes by doesn't take it; a fight that is on always does
    use(mine=9){const far=hypot(me.x-bx,me.z-bz);if(hid||fight||!S||!boss||!M||!/roam|fight/.test(S.on)||leaving()||far>RB.join||lairNear(far)||S.on==='roam'&&mine<9&&mine<far)return null;return[S.on==='fight'?'Join the fight':'Fight '+short,()=>door.say({a:'in'})]},
    step(dt,now,hide,mute){hid=hide;mut=mute;if(blind()){if(later.length)sound('stop');later=[];leaps=[];hold=null;for(const k of marks.splice(0))k.off=true;zones.clear()}seen=performance.now();
      while(later.length&&later.some(l=>l.t<=now)){const i=later.findIndex(l=>l.t<=now),l=later.splice(i,1)[0];l.f()}
      zoned=zones.step(dt);if(zoned.hit)hurt();
      if(help){const n=S&&S.on==='fight'&&boss&&!hide&&hypot(me.x-bx,me.z-bz)<60?S.help||0:0;if(hide)help.clear();else help.step(dt,n);for(const w of help.all)if(zones.hot(w.x,w.z)&&!w.y)help.hit(w)
        if(n&&fight&&!came){came=true;say(n+' villagers are running over to help you!',3000)}if(!n)came=false}
      jumpNow=max(0,jumpNow-dt);
      // a ring that has yet to start: close to him it arrives at once, so the word comes before it does, as long ahead as farther out
      if(later.some(l=>l.f===wave&&l.t+max(0,hypot(me.x-bx,me.z-bz)-BODY)/RB.speed*1000-now<JUMP_AHEAD))jumpNow=.12;
      flash=max(0,flash-dt);if(S&&S.on==='fight')left-=dt*1000;weak=max(0,weak-dt);
      if(S&&S.back&&!fight&&(S.back-=dt*1000)<=0){S.back=0;door.say({a:'look'})}   // it is time: is it there again?
      // his time on the map begins and ends by the clock, without a word from the server
      if(S&&S.on==='off'&&here()){S.on='roam';S.go=null;away();make()}else if(S&&S.on==='roam'&&!here())S.on='off';
      if(!boss&&pool.o)pool.step(0,dt);
      if(boss){boss.visible=!hide&&hypot(me.x-bx,me.z-bz)<SIGHT&&coming>=0;if(S)place(dt);if(coming&&M){if(coming<0)coming=now;const k=(now-coming)/1600;if(k>=1||S.on!=='roam'){coming=0;exit.reset()}else exit.come(max(.01,k),bx,bz,dt)}
        if(S&&(S.on==='gone'||S.on==='beaten'||S.on==='off')&&!boss.userData.go){const beat=S.on==='beaten',late=beat&&S.ago>9e3;boss.userData.go=now+(late||S.on==='off'?0:beat?own?3500:4700:wings()?5700:3300);if(late)return away()}
        if(boss&&boss.userData.go&&now>boss.userData.go){const beat=S.on==='beaten',k=(now-boss.userData.go)/(beat?1900:1600);if(k>=1)away();else exit.step(boss,k,bx,bz,beat,dt)}
        // nobody walks through it, and whoever he lands on slides out from between his legs, toward the camera when he came down right on top
        const d=hypot(me.x-bx,me.z-bz);const L=S&&S.go,t=L&&L.up?performance.now()-L.t0-L.ms:0,far=t>60&&t<600?tall*.72:BODY;if(boss&&!hide&&d<far&&!me.jy){const w=d>.6?atan2(me.x-bx,me.z-bz):atan2(camera.position.x-bx,camera.position.z-bz),r=min(far,d+dt*14);for(const a of[0,.7,-.7,1.5,-1.5,PI]){const x=bx+sin(w+a)*r,z=bz+cos(w+a)*r;if(walkable(x,z)){me.x=x;me.z=z;break}}}
        for(const[i,o]of shards){o.position.y=o.userData.y+.9+sin(now*.004+i)*.15;o.children[0].rotation.y+=dt*2;if(fight&&now>=down&&hypot(me.x-o.userData.x,me.z-o.userData.z)<1.5&&!(o.asked>now)){o.asked=now+1000;door.say({a:'get',i})}}}
      for(let i=fx.length;i--;){const f=fx[i];f.t+=dt;if(f.t<f.T){f.step(f.t/f.T,dt);continue}fx.splice(i,1);scene.remove(f.o);if(f.end)f.end();f.o.traverse(o=>{if(o.geometry&&o.geometry!==rockG&&!o.geometry.userData.keep&&!o.isSprite)o.geometry.dispose()});if(f.o.isSprite)f.o.material.dispose()}
      if(fight&&Q&&Q.pick!=null&&now>lock&&now>=down)ask();
      if(fight&&now>cam&&now>=down){const d=hypot(me.x-bx,me.z-bz);if(d>3)turnCam(atan2(me.x-bx,me.z-bz),min(1,dt*1.6))}
      if(ended&&now>ended.t&&!ended.up){ended.up=1;card(ended)}hud(now)},
    // the ground shakes: after the camera has its place
    shake(dt){// he is taller than the picture has room for: near him the camera looks up a little
      const d=hypot(me.x-bx,me.z-bz),seen=!hid&&boss&&d<30&&(fight||(bx-me.x)*(me.x-camera.position.x)+(bz-me.z)*(me.z-camera.position.z)>0);tilt+=((seen?fight?.13:.13*min(1,(30-d)/12):0)-tilt)*min(1,dt*2);if(tilt>.001&&innerWidth>innerHeight)camera.rotateX(tilt);
      if(shake<=0)return;shake=max(0,shake-dt*1.3);camera.position.x+=(random()-.5)*shake*.5;camera.position.y+=(random()-.5)*shake*.5}}}
