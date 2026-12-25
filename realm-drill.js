"use strict";
/* ================================================================
   BOONE'S PRACTICE: how to fight, taught by doing it, right before
   the first camp (Albert, Dec 25, 2026: "we will also need a combat
   tutorial"; lands 1 and 2 are for "getting students feet wet").
   Ren, Kai and Fern, whom every student has, fight three wooden
   dummies. Boone says one thing at a time, the next button is lit and
   the rest is locked (realm-guide.js), until the last two dummies are
   left: those the student beats alone.
   Turns, blows and effects of the lit part are fixed in DRILL, so the
   lesson shows the same to everybody, at any level. Nobody can lose,
   and it pays nothing, so it can be repeated as often as one likes.
   Saved in p.st.side.drill: done 1. Until then the first camp is shut.
   Loaded after realm-guide.js.
   ================================================================ */
const RL_BOONE=[263,1207];

/* ---------- what he says ---------- */
RL_TALK.drill=[['boone','Hold on, Keeper. A camp is harder than two slimes. Let Ren, Kai and Fern practice with me first. Your fourth champion can rest.'],['boone','I’m Boone. I fought in the arena for thirty years. My knees quit before I did.'],['boone','I brought three practice dummies. Careful, they hit back. Ready?']];
RL_TALK.drillback=[['boone','My dummies are still standing. Let’s finish the job.']];
RL_TALK.drillmore=[['boone','Want another round with my dummies?']];
RL_TALK.drillwin=[['boone','Now that’s a team! Watch the little signs over a fighter’s head. They tell you what is going on.']];
RL_TALK.drillgo=[['boone','Now go and get the miller. If you want more practice, come and find me.']];
RL_TALK.drillagain=[['boone','Good round. Come back any time.']];
const DRILL_SAYS={
  first:'Ren goes first. You have no points yet, so a question comes up. Beat the clock!',
  first0:'Ren goes first. Tap the skill that glows, then the dummy.',
  points:'A right answer gives your team five points. Every move costs one. Your turn, Kai.',
  points0:'Good hit. Your turn, Kai.',
  same:'Stay on the same dummy. When it falls, it can’t hit you anymore.',
  burn:'One down! Ren’s fire can burn. An enemy that burns gets hurt every turn.',
  stun:'Fern’s roots can stun. A stunned enemy loses its next turn.',
  shield:'See that one winding up? A big move is coming. Kai, shield the team!',
  heal:'The shield took a big part of it. Fern, heal the team before it gets worse.',
  free:'You’ve got it. Finish the last two your own way.'};
// the signs of the last card, in his order
const DRILL_SIGNS=[['burn','Fire damage taken every turn.'],['stun','Loses next turn.'],['chill','At 3 Chills, it freezes and loses next turn.'],['shield','Absorbs damage taken.'],['windup','This enemy’s strongest attack comes next turn. Shield your team!']];
const rlSignList=L=>`<div class="rl-signs">${L.map(([k,t])=>`<div><span class="rlb-fx ${RL_FX[k].buff?'up':'dn'}" style="--fc:${RL_FX[k].c}">${rlbFxIcon(k)}</span><p><b>${esc(RL_FX[k].n)}:</b> ${esc(t)}</p></div>`).join('')}</div>`;

/* ---------- the turns ----------
   u: a champion, i: the skill, at: the dummy (0 to 2), say: Boone's line, fx: it is sure to land, fall: this blow fells it.
   d: a dummy's turn, at: whom it hits, warn: it also winds up for its big move, i: 2 is that move */
const DRILL=[{u:'fox',i:0,at:0,say:'first'},{u:'turtle',i:0,at:0,say:'points'},{u:'tree',i:0,at:0,say:'same',fall:1},{d:1,at:'fox'},{d:2,at:'turtle'},
  {u:'fox',i:0,at:1,say:'burn',fx:'burn'},{u:'tree',i:0,at:2,say:'stun',fx:'stun'},{d:1,at:'tree',warn:1},{d:2,at:'fox'},{u:'turtle',i:2,say:'shield'},{d:1,i:2},{u:'tree',i:2,say:'heal'}];
// how much of a champion's health a swat takes, how much the whirl takes beside what the shield holds, and what nobody falls below
const DRILL_HIT={swat:.2,whirl:.22,free:.1,least:.25};
const rlDrillOn=()=>{const b=rlUI().b;return b&&b.ctx.drill?b:null};
const rlDrillStep=B=>B.drill&&B.drill.n>0?DRILL[B.drill.n-1]:null;   // null as well once the student is on his own
const rlDrillWho=(B,q)=>q.u?B.side[0].find(x=>x.id===q.u):B.side[1][q.d];
const rlDrillDone=p=>!!(rlSt(p).side.drill||{}).done;

function rlDrillGo(){const s=S(ui.sId),p=P_();if(!p||rlUI().b)return;
  const team=RL_FIRST.filter(x=>p.heroes[x[0]]).map(x=>rlHeroUnit(p,x[0]));if(team.length<3)return;
  // a dummy takes a little more than three of Ren's blows, whatever his level
  const lv=team[0].lv,mk=()=>{const u=rlMonUnit('dummy','wind',lv),blow=team[0].stats.atk*team[0].sk[0].m*(team[0].sk[0].h||1)*1000/(1140+3.5*RL_SQ*u.stats.def);u.stats={...u.stats,hp:Math.round(blow*3.2),cr:0,res:0};u.warns=1;return u};
  rlStartBattle(s,p,{lv,kind:'battle',side:'drill',drill:1,friend:'Boone',reg:'g',title:'Practice with Boone',el:'wind'},team.map(u=>({...u,stats:{...u.stats,cr:0}})),[[mk(),mk(),mk()]],{drill:1})}

const _rlBattleDr=rlBattle;rlBattle=function(a,w,o){const B=_rlBattleDr(a,w,o);if(o&&o.drill)B.drill={n:0};return B};
// the next in line, by the list. The strip of faces at the top shows the same order
const _rlNextActorDr=rlNextActor;rlNextActor=function(B){const D=B.drill;if(!D||D.free||B.status!=='go')return _rlNextActorDr(B);
  if(D.n>=DRILL.length){D.free=1;D.n=0;B.all().forEach(u=>{u.atb=u.side?0:u.id==='fox'?90:70});return _rlNextActorDr(B)}
  const at=new Map();DRILL.slice(D.n).forEach((q,i)=>{const u=rlDrillWho(B,q);if(!at.has(u))at.set(u,i)});B.all().forEach(u=>{u.atb=100-(at.has(u)?at.get(u):12)*rlEff(u,'spd')*.08});
  return rlDrillWho(B,DRILL[D.n++])};
const _rlAIDr=rlAI;rlAI=function(B,u){const q=u.side&&rlDrillStep(B);if(!q)return _rlAIDr(B,u);const T=B.side[0].find(x=>x.id===q.at)||B.side[0][0];
  if(q.warn){u.wound=1;u.fx.push({k:'windup',t:2});return{i:0,tid:T.uid,warn:u.sk[2].n}}
  if(q.i===2)u.wound=0;return{i:q.i||0,tid:T.uid}};
const _rlApplyFxDr=rlApplyFx;rlApplyFx=function(B,src,tgt,f,...r){const q=!src.side&&tgt.side&&rlDrillStep(B);return _rlApplyFxDr(B,src,tgt,q&&RL_FX[f[0]]&&!RL_FX[f[0]].buff?[f[0],f[1],q.fx===f[0]?100:0]:f,...r)};
const _rlResistDr=rlResist;rlResist=function(a,b){return b.id==='dummy'?false:_rlResistDr(a,b)};
const _rlDamageDr=rlDamage;rlDamage=function(B,u,amt,ev,o){if(!B.drill)return _rlDamageDr(B,u,amt,ev,o);const q=rlDrillStep(B);
  if(u.side){if(q)amt=q.fall?Math.max(amt,u.hp):Math.min(amt,u.maxHp*.33,u.hp-1)}
  else if(!(o&&o.guarded)){const K=DRILL_HIT,big=B._acting&&B._acting.side&&B._acting.cds[2]===B._acting.sk[2].cd;amt=big?u.shield+u.maxHp*K.whirl:u.maxHp*(q?K.swat:K.free);amt=Math.min(amt*(.95+Math.random()*.1),u.shield+Math.max(1,u.hp-u.maxHp*K.least))}
  else amt=Math.min(amt,u.shield+Math.max(1,u.hp-u.maxHp*DRILL_HIT.least));
  return _rlDamageDr(B,u,amt,ev,o)};

/* ---------- Boone's line and the lit button ---------- */
const rlDrillSay=(b,q)=>{const k=q?q.say:'free';return DRILL_SAYS[!rlbCombo()&&DRILL_SAYS[k+'0']?k+'0':k]};
function rlDrillLine(){const b=rlDrillOn(),B=b&&b.B,el=document.getElementById('rl-coach'),D=B&&B.drill,q=B&&rlDrillStep(B),pick=b&&b.phase==='pick';
  if(pick&&(q||!D.told)){const t=rlDrillSay(b,q);if(D.t!==t){D.t=t;D.at=performance.now();rlVoiceSay('boone',t)}if(!q)D.told=1}
  const show=b&&!b.res&&!b.math&&D.t&&(D.free?performance.now()-D.at<7000:pick);
  if(!show){if(el)el.remove();return}
  let e=el;if(!e){e=document.createElement('div');e.id='rl-coach';e.innerHTML=`<div class="rl-face">${rlCastSVG('boone')}</div><p role="status"></p>`;document.body.appendChild(e)}
  const p=e.lastChild;if(p.textContent!==D.t)p.textContent=D.t;
  const o=document.getElementById('rlb-order'),r=o&&o.getBoundingClientRect(),low=innerHeight<=500;e.style.top=Math.round(low?6:r&&r.height?r.bottom+8:70)+'px'}
// undefined: this isn't Boone's lesson, so the guide looks for others. null: nothing is locked now
function rlDrillGuide(){const b=rlDrillOn();if(!b)return;const B=b.B,q=rlDrillStep(B);if(!q||!q.u||b.res||b.math||b.phase!=='pick'||document.hidden||document.querySelector('.cmx,.modal'))return null;
  const G=b.pick==null?{q:`#rlb-panel .rlb-sk[data-v="${q.i}"]`,t:'Tap '+rlDrillWho(B,q).sk[q.i].n,k:'Key'+'QWE'[q.i]}:{q:'#rlu-'+B.side[1][q.at].uid,t:'Tap this dummy',k:'Enter'};
  return rlGuideSee(G,P_(),'drill'+B.drill.n)}
// the lit button is drawn a moment after the turn begins: until then, too, only the move of this step counts, or a quick key would skip what Boone teaches
const rlDrillWrong=(t,v)=>{const b=rlDrillOn(),q=b&&rlDrillStep(b.B);if(!q||!q.u||b.phase!=='pick')return false;return t==='skill'?+v!==(q.i||0):q.at!=null&&+v!==b.B.side[1][q.at].uid};
for(const[a,t]of[['rlbSkill','skill'],['rlbTarget','target']]){const f=REALM_ACTIONS[a];REALM_ACTIONS[a]=function(d,...r){if(rlDrillWrong(t,d.v))return;return f.call(this,d,...r)}}
const _rlGuideFindDr=rlGuideFind;rlGuideFind=function(){const G=rlDrillGuide();return G===undefined?_rlGuideFindDr():G};
setInterval(rlDrillLine,120);

/* ---------- where he stands, and what he leads to ---------- */
function rlDrillCall(){rlScene('drill',{end:()=>setTimeout(rlDrillGo,0)})}
const rlDrillWaits=p=>rlTut(p)===5&&!rlDrillDone(p);
RL_TUTP.boone=RL_BOONE;
RL_SPOTS.push((p,st,add)=>{const t=rlTut(p);if(!t||t===5)add('boone',RL_BOONE,'npc',{who:rlFolk('boone'),label:'Boone',mark:rlMark(0,rlDrillWaits(p))})});
RL_TOUCH.boone=p=>{if(rlDrillWaits(p))rlScene('drillback',{end:()=>setTimeout(rlDrillGo,0)});else rlScene('drillmore',{opts:[['Yes, let’s go',rlDrillGo],['Not now',()=>{}]]});rlSceneShow();return{ok:true}};
RL_ENDS.drill=(p,st,won)=>{if(!won)return;const D=st.side.drill||(st.side.drill={});if(D.done){rlScene('drillagain');return}
  D.done=1;rlScene('drillwin');rlScene({card:1,t:'Signs in a fight',icons:DRILL_SIGNS});rlScene('drillgo')};
const _rlNextDr=rlNext;rlNext=function(p){return rlDrillWaits(p)?{n:'Practice with Boone',d:`Boone waits by the road. Walk to him and ${rlByHand()?'tap Talk to Boone':'press F'}.`,at:'boone'}:_rlNextDr(p)};
const _rlCampInDr=REALM_ACTIONS.rlCampIn;REALM_ACTIONS.rlCampIn=function(d){const p=P_();if(p&&rlDrillWaits(p)){const t='Practice with Boone first. He waits by the road.';if(rl3dOn()&&document.getElementById('rl3d'))rl3dSay(t);else toast(t);return}return _rlCampInDr(d)};
const _rlTutGoDr=REALM_ACTIONS.rlTutGo;REALM_ACTIONS.rlTutGo=function(d){if(rlDrillWaits(P_())&&!(rl3dOn()&&document.getElementById('rl3d'))&&rlUI().v!=='map'){rlTouch('boone');return}_rlTutGoDr(d)};
const _rl3dDataDr=rl3dData;rl3dData=function(){const d=_rl3dDataDr();if(d.story&&d.story.folk)d.story.folk.push(RL_BOONE);return d};

(function(){const e=document.createElement('style');e.textContent=`
#rl-coach{position:fixed;left:50%;transform:translateX(-50%);z-index:2147481200;display:flex;align-items:center;gap:10px;box-sizing:border-box;width:min(620px,calc(100vw - 20px));padding:8px 16px 8px 8px;border-radius:14px;background:rgba(18,16,30,.96);border:1px solid rgba(255,210,63,.7);box-shadow:0 14px 34px -14px #000;pointer-events:none;color:#fff}
#rl-coach .rl-face{flex:0 0 58px;height:62px;border-radius:10px;overflow:hidden}#rl-coach p{margin:0;font:600 18px/1.35 var(--body,system-ui,sans-serif);text-wrap:balance}
.rl-signs{display:grid;gap:10px;text-align:left}.rl-signs>div{display:flex;align-items:center;gap:12px}.rl-signs p{margin:0;font-size:17px;line-height:1.3}.rl-signs .rlb-fx{flex:none;position:relative;width:34px;height:34px;box-sizing:border-box}
@media(max-width:700px){#rl-coach .rl-face{flex-basis:46px;height:50px}#rl-coach p{font-size:16px}}
@media(max-height:500px){#rl-coach{width:min(470px,calc(100vw - 20px));padding:4px 12px 4px 4px}#rl-coach .rl-face{flex-basis:38px;height:40px}#rl-coach p{font-size:14px;line-height:1.25}.rl-signs{grid-template-columns:1fr 1fr;gap:6px 14px}.rl-signs p{font-size:14px}.rl-signs .rlb-fx{width:26px;height:26px}}`;document.head.appendChild(e)})();
