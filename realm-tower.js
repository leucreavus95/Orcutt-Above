"use strict";
/* ================================================================
   THE TOWER OF TRIALS: a climb for whoever has finished the story.
   Every floor has a rule from a land the student knows, every tenth
   floor is a land's boss, stronger and with one new move.

   One climb a week: p.st.tw = {at, best, w, d, s, g, top}. at: the floor that
   comes next. best: the highest floor ever beaten here (p.tower, which the class
   list and quest q16 read, never goes down). w, d: the week and the day the climb
   is in. s, g: the silver and gold keys left today. top: floor 50 paid in full.
   Every day brings 9 silver keys and 1 gold key for the big boss, whether or not
   yesterday's were used, so nobody climbs more than ten floors a day. Only a won
   floor uses its key up. On Monday at midnight (rlWeek) the climb begins again on
   floor 1 with another set of rules (TW_SETS), and the highest big boss of the
   week pays by mail (realm-mail.js).

   A floor: {land, r, w}. land gives the arena, the colors and the
   materials. r: one rule of TW_RULE, or two with a + between them.
   b: a boss's place, and then the first rule is his new move (TW_BOSS).
   w: two waves. The rules live on the battle as B.tw, a list with one
   state R for each, and work in simulations as well:
     tick(B,R,ev)      before every turn of anybody
     right(B,R,ev)     after a right answer. wrong: after a wrong one
     act(B,R,u,i,ev)   after somebody used skill i
     wave(B,R)         a new wave stands ready
     pips(R)           [how many are lit, how many there are]
     hint(B,R)         what to look out for, over the skills
   Loaded after realm-door.js. Tests: realm-tower/ in the project files.
   ================================================================ */
const TW_TOP=50,TW_HOME='a6';
const twLv=f=>f<=10?41+Math.round(f*.4):45+Math.round((f-10)*.375);
// strength on top of the level, set for levels to 50, stages and Skill Tomes with 80% of the answers right (realm-tower/tow.js in the project files):
// floors 1 to 10 for a team that has just finished the story (won 90 to 65 times in 100), 11 to 35 for one whose gear grows from +6 to +10 and
// whose skills gain up to 3 Skill Tomes each (78 to 54). From 36 to 41 it climbs to what four legendary champions with +10 legendary gear can do:
// they win floor 41 about 47 times in 100, floor 49 about 35 and floor 50 about 30 with all 60 Skill Tomes used (Albert: hard for a full legendary team)
const TW_HARD=[0,2.61,2.3,3.08,2.97,3.04,2.46,2.64,2.67,2.38,0.68,
  2.87,2.7,3.34,3.93,3.11,3.54,3.3,3,4.47,0.74,
  2.94,3.98,4.69,3.5,3.38,2.87,3.58,2.97,2.97,0.77,
  3.42,3.15,2.49,2.77,4.74,3.88,4.72,6.36,5.46,2.5,
  8.82,7.14,11.14,11.27,11.95,9.57,9.57,9.03,10.51,3.88];
const TW_FLOOR=[null,
 {land:'g',r:'roots',w:[['slime','wolf','slime'],['wolf','treant','owl']]},
 {land:'d',r:'dark',w:[['inkling','wolf','inkling'],['specter','inkling','owl']]},
 {land:'t',r:'tide',w:[['crab','slime','crab'],['wisp','crab','specter']]},
 {land:'s',r:'cold',w:[['wolf','wisp','wolf'],['owl','golem','wolf']]},
 {land:'g',r:'armor',w:[['slime','treant','slime'],['wolf','golem','owl']]},
 {land:'e',r:'heat',w:[['imp','slime','imp'],['imp','drake','imp']]},
 {land:'l',r:'law',w:[['owl','wisp','owl'],['specter','golem','wisp']]},
 {land:'a',r:'erase',w:[['papergolem','wisp','specter'],['inkling','papergolem','drake']]},
 {land:'t',r:'wheel',w:[['slime','drake','slime'],['crab','drake','wisp']]},
 {land:'e',b:'e8',r:'ash'},
 {land:'g',r:'rage',w:[['wolf','owl','wolf'],['treant','wolf','golem']]},
 {land:'d',r:'spores',w:[['inkling','specter','inkling'],['imp','specter','wolf']]},
 {land:'l',r:'song',w:[['wisp','golem','wisp'],['owl','drake','specter']]},
 {land:'s',r:'armor',w:[['golem','wolf','golem'],['drake','golem','wisp']]},
 {land:'t',r:'rage',w:[['crab','drake','crab'],['wisp','specter','slime']]},
 {land:'s',r:'cold',w:[['wisp','drake','wisp'],['wolf','golem','owl']]},
 {land:'a',r:'law',w:[['papergolem','inkling','papergolem'],['wisp','papergolem','specter']]},
 {land:'t',r:'tide',w:[['drake','crab','drake'],['crab','specter','wisp']]},
 {land:'e',r:'heat',w:[['golem','imp','golem'],['drake','golem','imp']]},
 {land:'l',b:'l8',r:'seize'},
 {land:'d',r:'dark',w:[['owl','specter','owl'],['wolf','inkling','imp']]},
 {land:'a',r:'erase',w:[['inkling','golem','inkling'],['specter','papergolem','wisp']]},
 {land:'g',r:'roots',w:[['golem','owl','slime'],['treant','wolf','owl']]},
 {land:'t',r:'wheel',w:[['crab','wisp','crab'],['drake','specter','crab']]},
 {land:'l',r:'song',w:[['owl','specter','owl'],['golem','wisp','drake']]},
 {land:'d',r:'dark+rage',w:[['wolf','inkling','wolf'],['imp','owl','specter']]},
 {land:'t',r:'tide+armor',w:[['crab','slime','crab'],['wisp','drake','crab']]},
 {land:'s',r:'cold+song',w:[['wolf','drake','wolf'],['golem','owl','wisp']]},
 {land:'e',r:'heat+law',w:[['imp','drake','imp'],['wolf','golem','slime']]},
 {land:'s',b:'s8',r:'plate'},
 {land:'g',r:'spores+wheel',w:[['slime','treant','slime'],['owl','golem','wolf']]},
 {land:'a',r:'erase+rage',w:[['wisp','inkling','drake'],['papergolem','golem','specter']]},
 {land:'d',r:'dark+tide',w:[['specter','wolf','specter'],['inkling','imp','owl']]},
 {land:'s',r:'cold+heat',w:[['drake','golem','drake'],['wisp','wolf','owl']]},
 {land:'g',r:'roots+spores',w:[['wolf','treant','wolf'],['owl','golem','slime']]},
 {land:'l',r:'law+armor',w:[['golem','owl','golem'],['specter','drake','wisp']]},
 {land:'a',r:'erase+song',w:[['specter','papergolem','specter'],['drake','inkling','wisp']]},
 {land:'t',r:'tide+wheel',w:[['wisp','drake','wisp'],['crab','slime','specter']]},
 {land:'d',r:'spores+cold',w:[['imp','inkling','imp'],['owl','specter','wolf']]},
 {land:'t',b:'t8',r:'undertow+rage'},
 {land:'e',r:'heat+roots',w:[['drake','golem','imp'],['imp','wolf','drake']]},
 {land:'d',r:'dark+law',w:[['inkling','owl','inkling'],['wolf','specter','imp']]},
 {land:'g',r:'rage+wheel',w:[['wolf','golem','wolf'],['owl','treant','slime']]},
 {land:'s',r:'cold+tide',w:[['wisp','owl','wisp'],['drake','golem','wolf']]},
 {land:'t',r:'tide+song',w:[['specter','crab','specter'],['drake','slime','wisp']]},
 {land:'a',r:'erase+heat',w:[['drake','papergolem','drake'],['golem','inkling','specter']]},
 {land:'d',r:'dark+spores',w:[['specter','imp','specter'],['owl','inkling','wolf']]},
 {land:'l',r:'armor+rage',w:[['owl','golem','owl'],['drake','wisp','specter']]},
 {land:'t',r:'tide+law',w:[['crab','drake','crab'],['specter','crab','wisp']]},
 {land:'a',b:'a8',r:'again'}];
/* ---------- a new set of rules every Monday ----------
   Six sets take turns, one a week. The first is TW_FLOOR as it stands. In each of the others every floor has the rules
   written here, row by row, ten floors a row, and the floors of one stretch trade their lands and monsters (TW_BANDS).
   Every tenth is the big boss's own move: regrow brings Thornback to floor 10 and hide the Eraser Wraith to floor 30.
   Two rules that never share a floor: law with erase (no skill left to pick), tide with spores (two blows at once).
   TW_SETHARD: how strong each floor is in each set, tuned with sets.py to the win chance the floor has in the first one. */
const TW_SETS=[null,
 `spores roots dark wheel song rage tide cold law regrow
  erase armor heat law dark roots wheel rage spores seize
  cold heat erase song armor tide+law wheel+rage tide+heat erase+song plate
  cold+armor roots+spores dark+law erase+wheel roots+cold tide+song spores+armor dark+rage heat+wheel undertow+song
  roots+erase heat+song law+spores tide+rage cold+spores dark+armor law+wheel roots+armor cold+erase again`,
 `law heat cold rage erase spores song dark tide ash
  wheel roots armor cold song dark roots wheel rage seize
  law spores heat tide cold erase+armor wheel+song roots+heat dark+tide hide
  law+spores rage+armor erase+spores roots+cold heat+erase dark+armor tide+rage law+song wheel+rage undertow+spores
  heat+armor dark+cold tide+erase roots+song law+wheel roots+spores cold+law erase+rage dark+song again`,
 `tide armor heat erase dark wheel spores law cold regrow
  roots song rage wheel cold heat erase roots song seize
  armor rage spores law tide dark+wheel spores+song heat+rage roots+law hide
  dark+cold roots+erase tide+wheel law+armor tide+erase cold+rage song+armor dark+spores cold+heat undertow+heat
  spores+armor roots+heat dark+tide wheel+rage law+song cold+erase heat+law wheel+song erase+rage again`,
 `heat cold spores armor wheel tide roots rage dark regrow
  law erase tide dark spores song armor cold erase seize
  song law wheel roots rage tide+heat dark+erase roots+rage heat+wheel plate
  cold+law spores+song law+armor roots+song tide+cold dark+rage erase+spores heat+armor roots+wheel undertow+cold
  dark+spores tide+song law+rage cold+erase wheel+armor heat+law cold+rage wheel+spores erase+armor again`,
 `dark spores roots law tide armor erase wheel heat ash
  tide cold wheel rage roots erase song law armor seize
  spores song rage heat wheel dark+cold heat+erase dark+tide law+spores hide
  roots+cold song+armor tide+rage cold+spores roots+heat erase+song wheel+armor law+rage dark+heat undertow+wheel
  dark+wheel roots+law tide+cold rage+spores erase+armor roots+song erase+spores rage+song dark+armor again`].map(t=>t&&[null,...t.split(/\s+/)]);
const TW_BANDS=[[1,9,2],[11,25,3],[26,49,5]].map(([a,b,by])=>({by,f:Array.from({length:b-a+1},(_,i)=>a+i).filter(f=>f%10)}));
const TW_GUEST={regrow:{land:'g',b:'g8'},hide:{land:'d',b:'d8'}};
const TW_SETHARD=[TW_HARD,
 [0,3.11,2.83,3.22,2.55,2.97,2.3,2.46,2.87,2.09,1.78,
  4.32,2.87,3.19,3.04,2.83,5.09,2.97,3.67,4.27,0.74,
  3.67,3.08,3.3,3,3.26,3.15,2.58,3.11,3.67,0.78,
  3.08,3.46,3.04,2.55,3.58,3.59,5.77,4.91,6.41,3.07,
  10.27,8.03,8.82,8.61,9.13,9.8,8.82,9.35,11.95,3.75],
 [0,3.08,2.49,2.94,2.19,2.49,2.97,2.43,2.8,2.77,0.66,
  3.34,3.62,3.98,2.7,4.03,4.07,4.03,3.34,3.15,0.74,
  2.67,3.46,4.32,3.34,3.5,3.22,3.71,3.62,3.15,0.8,
  2.49,3.11,3,3.34,3.19,3.2,4.23,5.59,5.03,2.86,
  8.82,8.42,10.15,10.51,9.91,10.03,10.15,12.38,11.68,3.88],
 [0,2.8,2.49,2.46,2.9,2.24,3,2.83,2.97,2.49,1.79,
  3.46,3.98,3.58,3.38,3.15,3.19,2.9,4.22,4.91,0.71,
  3.04,3,3.62,2.74,4.69,3.98,3.84,3.04,3.62,0.75,
  2.61,3.84,3.11,2.27,3.98,3.46,4.65,6.1,7.2,3.18,
  7.57,9.8,13.28,7.94,9.8,11.68,8.61,12.09,6.9,3.75],
 [0,2.49,2.97,2.41,2.67,3,3.3,2.3,2.38,2.49,1.75,
  3.19,3.11,2.97,2.64,3.5,4.8,3.19,3.54,3.75,0.74,
  2.94,4.03,2.94,4.8,3.93,3.5,3.54,3.54,3.67,0.74,
  2.52,3.08,2.8,4.12,2.87,3.61,5.79,5.36,6.84,3.2,
  10.76,7.66,7.49,7.66,13.92,10.63,10.27,10.51,8.61,3.66],
 [0,2.35,2.94,2.83,3.11,2.58,2.61,2.7,2.35,2.67,0.66,
  2.8,3.26,4.22,2.8,3.93,3.67,3.04,4.22,2.8,0.72,
  3.98,4.17,3.19,3.15,3.3,3.22,4.03,3.34,2.41,0.75,
  3.75,3.19,2.9,2.87,4.17,3.56,4.32,3.54,8.64,3.22,
  10.51,8.03,9.13,6.51,9.68,10.51,10.03,9.8,9.35,3.66]];
const TW_WEEK0=2973;   // the week of Monday, December 21, 2026 has the first set
const twSet=(w=rlWeek())=>((w-TW_WEEK0)%TW_SETS.length+TW_SETS.length)%TW_SETS.length;
// a floor as it is this week
function twFloor(f,k=twSet()){const F=TW_FLOOR[f];if(!k)return F;const r=TW_SETS[k][f];
  if(F.b)return{...F,...TW_GUEST[r],r};
  const B=TW_BANDS.find(b=>b.f.includes(f)),from=TW_FLOOR[B.f[(B.f.indexOf(f)+k*B.by)%B.f.length]];return{...from,r}}
const twHard=(f,k=twSet())=>TW_SETHARD[k][f];
const twRs=f=>twFloor(f).r.split('+');

/* ---------- the rules ---------- */
const twTeam=B=>B.side[0].filter(u=>u.alive);
const twFx=(u,k,t,ev)=>{if(rlHas(u,'immune')){ev.push({k:'resist',u:u.uid});return}u.fx=u.fx.filter(f=>f.k!==k);u.fx.push({k,t});ev.push({k:'fx',u:u.uid,f:k})};
const twOff=(u,k,ev)=>{if(rlHas(u,k)){u.fx=u.fx.filter(f=>f.k!==k);ev.push({k:'fxgone',u:u.uid})}};
const twEvery=(R,n)=>++R.t%n===0;
const TW_RULE={
 roots:{n:'Living Roots',d:'Roots heal the monsters. Cut them.',ic:'seed',
  hint:B=>B.side[1].some(u=>u.inert&&u.alive)?'Cut the root. It heals every monster.':''},
 dark:{n:'Lights Out',d:'In the dark, attacks miss. A right answer lights the lamp.',ic:'blind',
  tick(B,R,ev){if(twEvery(R,9)&&!R.on){R.on=1;ev.push({k:'tw',r:'dark'});twTeam(B).forEach(u=>twFx(u,'blind',3,ev))}},
  right(B,R,ev){if(R.on){R.on=0;twTeam(B).forEach(u=>twOff(u,'blind',ev))}},
  hint:(B,R)=>R.on?'It is dark, so attacks miss. A right answer lights the lamp.':''},
 tide:{n:'Rising Tide',d:'A wave hits when the water is full. Right answers lower it.',ic:'soak',max:4,hit:.2,
  tick(B,R,ev){if(!twEvery(R,3))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;ev.push({k:'tw',r:'tide'});for(const u of twTeam(B))rlDamage(B,u,u.maxHp*this.hit,ev,{dot:true});rlCheck(B,ev)},
  right(B,R){R.v=Math.max(0,(R.v||0)-1)},pips(R){return[R.v||0,this.max]},
  hint(B,R){return R.v===this.max-1?'The wave comes next! A right answer lowers the water.':''}},
 cold:{n:'Deep Cold',d:'Ice builds up and freezes you. Right answers melt it.',ic:'chill',max:3,
  tick(B,R,ev){if(!twEvery(R,3))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;for(const u of twTeam(B))rlIceOn(B,u,ev)},
  right(B,R,ev){const f=rlIcy(B)[0];if(f)twOff(f,'freeze',ev);for(const u of twTeam(B))if(u!==f)rlIceOff(u,ev)},pips(R){return[R.v||0,this.max]},
  hint(B,R){const I=rlIcy(B);return I.length?I.map(u=>u.name.split(',')[0]).join(' and ')+' frozen. A right answer thaws one out.':twTeam(B).some(u=>rlHas(u,'chill'))?'One more layer of ice freezes them. A right answer melts it.':''}},
 heat:{n:'Forge Heat',d:'Monsters hit harder as it heats up. Right answers cool it.',ic:'burn',max:5,each:.1,
  tick(B,R){if(twEvery(R,4))R.v=Math.min(this.max,(R.v||0)+1)},right(B,R){R.v=Math.max(0,(R.v||0)-1)},pips(R){return[R.v||0,this.max]},
  power(R){return 1+this.each*(R.v||0)},hint(B,R){return R.v>2?`Monsters hit ${Math.round(this.each*R.v*100)}% harder. A right answer cools the forge.`:''}},
 law:{n:'No Repeats',d:'Use the same skill as the champion before you, and you are marked.',ic:'mark',
  act(B,R,u,i,ev){if(u.side)return;if(R.said&&R.said.i===i&&u.alive)twFx(u,'mark',1,ev);R.said={i,n:u.name.split(',')[0]}},wave(B,R){R.said=null},
  hint:(B,R)=>R.said?`${R.said.n} just used ${R.said.i?'skill '+(R.said.i+1):'the basic attack'}. Pick another one.`:''},
 erase:{n:'Wiped Out',d:'Skills get erased. A right answer writes one back.',ic:'erased',max:3,
  tick(B,R,ev){if(!twEvery(R,2))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;const W=rlWipeable(B);if(!W.length)return;const w=W[Math.floor(Math.random()*W.length)];
   w.x.fx.push({k:'erased',t:4,i:w.i,o:B.turn*10});ev.push({k:'fx',u:w.x.uid,f:'erased'})},
  right(B,R,ev){const e=rlErased(B)[0];if(e){e.u.fx=e.u.fx.filter(f=>f!==e.f);ev.push({k:'fxgone',u:e.u.uid})}},pips(R){return[R.v||0,this.max]},
  hint(B){const E=rlErased(B);return E.length?'Erased: '+E.map(({u,f})=>u.name.split(',')[0]+'’s '+u.sk[f.i].n).join(' and ')+'. A right answer writes one back.':''}},
 wheel:{n:'Healing Wheel',d:'Monsters heal until 3 right answers turn the wheel.',ic:'regen',max:3,heal:.05,
  start(B,R,u,ev){if(u.side&&u.alive&&(R.v||0)<this.max)rlHeal(u,u.maxHp*this.heal,ev)},right(B,R){R.v=Math.min(this.max,(R.v||0)+1)},wave(B,R){R.v=0},pips(R){return[R.v||0,this.max]},
  hint(B,R){const n=this.max-(R.v||0);return n>0?`${n} more right answer${n>1?'s':''} to stop the healing.`:'The wheel has turned. They no longer heal.'}},
 rage:{n:'Last Stand',d:'Each monster that falls makes the others hit harder.',ic:'atkUp',each:.3,
  down:B=>B.side[1].filter(u=>!u.alive&&!u.inert).length,power(R,B){return 1+this.each*this.down(B)},
  hint(B){const n=this.down(B);return n?`The others hit ${Math.round(n*this.each*100)}% harder now.`:''}},
 spores:{n:'Bad Spores',d:'A full cloud poisons everyone. Right answers clear it.',ic:'poison',max:4,
  tick(B,R,ev){if(!twEvery(R,3))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;ev.push({k:'tw',r:'spores'});for(const u of twTeam(B))if(!rlHas(u,'immune')){for(let i=0;i<2;i++)if(u.fx.filter(f=>f.k==='poison').length<5)u.fx.push({k:'poison',t:3});ev.push({k:'fx',u:u.uid,f:'poison'})}},
  right(B,R,ev){R.v=Math.max(0,(R.v||0)-1);for(const u of twTeam(B)){const i=u.fx.findIndex(f=>f.k==='poison');if(i>=0){u.fx.splice(i,1);ev.push({k:'fxgone',u:u.uid})}}},pips(R){return[R.v||0,this.max]},
  hint(B,R){return twTeam(B).some(u=>rlHas(u,'poison'))?'Poisoned. Every right answer takes some of it away.':R.v===this.max-1?'The cloud is almost full. A right answer clears some of it.':''}},
 song:{n:'Bell Song',d:'Three right answers in a row heal your team.',ic:'regen',max:3,heal:.18,
  right(B,R,ev){R.v=(R.v||0)+1;if(R.v>=this.max){R.v=0;for(const u of twTeam(B))rlHeal(u,u.maxHp*this.heal,ev)}},wrong(B,R){R.v=0},pips(R){return[R.v||0,this.max]},
  hint(B,R){return R.v===this.max-1?'One more right answer heals your team.':''}},
 armor:{n:'Stone Skin',d:'Monsters grow shields. A right answer breaks them.',ic:'shield',size:.16,
  on:B=>B.side[1].some(u=>u.alive&&u.shield>0),
  tick(B,R,ev){if(!twEvery(R,7))return;for(const u of B.side[1])if(u.alive&&!u.inert&&!(u.shield>0)){u.shield=Math.round(u.maxHp*this.size);u.fx.push({k:'shield',t:9});ev.push({k:'fx',u:u.uid,f:'shield'})}},
  right(B,R,ev){for(const u of B.side[1])if(u.alive&&u.shield>0&&!u.boss){u.shield=0;twOff(u,'shield',ev)}},
  hint(B){return this.on(B)?'They have shields. A right answer breaks them all.':''}},
 regrow:{n:'Thornback',d:'His roots grow back at half health. Cut them again.',ic:'seed',
  hint:B=>B.side[1].some(u=>u.inert&&u.alive)?'Cut the roots first. They heal Thornback every turn.':B.side[1].some(u=>u.boss&&u.alive&&!u.tw.done)?'At half health his roots grow back.':''},
 ash:{n:'Pyre Colossus',d:'His ash blinds you. A right answer clears it.',ic:'blind',
  right(B,R,ev){twTeam(B).forEach(u=>twOff(u,'blind',ev))},
  hint:B=>twTeam(B).some(u=>rlHas(u,'blind'))?'Ash in your eyes. A right answer clears it.':RL_HINTS.fight_e8(B)},
 undertow:{n:'Leviathan',d:'His undertow pulls everyone’s next turn back.',ic:'slow',hint:B=>RL_HINTS.fight_t8(B)},
 seize:{n:'Gilded Arbiter',d:'He takes your shields and good effects for himself.',ic:'atkUp',hint:B=>RL_HINTS.fight_l8(B)},
 hide:{n:'Eraser Wraith',d:'He hides in the mist. A right answer finds him.',ic:'mist',hint:B=>RL_HINTS.fight_d8(B)},
 plate:{n:'Frostfang',d:'He grows ice armor. Right answers crack it.',ic:'shield',
  right(B,R,ev){const u=B.side[1].find(x=>x.frost&&x.alive&&x.shield>0);if(u){u.shield-=Math.min(u.shield,Math.ceil(u.plate/3));if(!u.shield)twOff(u,'shield',ev)}},
  hint(B){const u=B.side[1].find(x=>x.frost&&x.alive);return u&&u.shield>0&&!rlHas(u,'windup')?'He wears ice armor. Every right answer cracks it.':RL_HINTS.fight_s8(B)}},
 again:{n:'The Blank',d:'It starts its story over and heals. Every line you wrote makes that weaker.',ic:'erased',hint:B=>RL_HINTS.fight_a8(B)}
};
const twHas=(B,k)=>B.tw&&B.tw.find(R=>R.k===k);

/* The bosses' new moves. sk: the move, i: its place after the ones he has in his own land, hp: he starts at this share of his health,
   once: only one time, else on every fourth chance. if: more to wait for. do: what it does besides its damage */
// regrow and hide belong to the guests of some weeks (TW_GUEST)
const TW_BOSS={
 regrow:{i:3,hp:.5,once:1,sk:rlSk('Regrowth',{tg:'self',fx:[]}),if:(B,u)=>B.side[u.side].some(x=>x.inert&&!x.alive),
  do(B,u,ev){for(const x of B.side[u.side])if(x.inert&&!x.alive){x.alive=true;x.hp=Math.round(x.maxHp*.6);x.fx=[];ev.push({k:'tw',r:'root',u:x.uid})}}},
 ash:{i:3,hp:.75,sk:rlSk('Ash Cloud',{tg:'eA',m:.7,fx:[['blind',3,100]]})},
 undertow:{i:3,hp:.8,sk:rlSk('Undertow',{tg:'eA',m:.7,fx:[['slow',2,60]]}),do(B){for(const x of twTeam(B))x.atb=0}},
 seize:{i:3,hp:.85,sk:rlSk('Seize',{tg:'eA',m:.6}),if:B=>twTeam(B).some(x=>x.shield>0||x.fx.some(f=>RL_FX[f.k]&&RL_FX[f.k].buff)),
  do(B,u,ev){let n=0;for(const x of twTeam(B)){const g=x.fx.filter(f=>RL_FX[f.k]&&RL_FX[f.k].buff);if(!g.length&&!x.shield)continue;n+=g.length||1;x.fx=x.fx.filter(f=>!g.includes(f));x.shield=0;ev.push({k:'strip',u:x.uid})}
   if(n){rlHeal(u,u.maxHp*Math.min(.06,.01*n),ev);u.fx=u.fx.filter(f=>f.k!=='atkUp');u.fx.push({k:'atkUp',t:3});ev.push({k:'fx',u:u.uid,f:'atkUp'})}}},
 hide:{i:3,hp:.8,sk:rlSk('Into the Mist',{tg:'self',fx:[]}),if:(B,u)=>!rlHas(u,'mist'),
  do(B,u,ev){u.wipe.def=u.stats.def;u.stats={...u.stats,def:u.stats.def*RL_WR.mist};u.fx.push({k:'mist',t:99});ev.push({k:'fx',u:u.uid,f:'mist'})}},
 plate:{i:3,hp:.8,sk:rlSk('Ice Armor',{tg:'self',fx:[]}),if:(B,u)=>!(u.shield>0),
  do(B,u,ev){u.plate=u.shield=Math.round(u.maxHp*.12);u.fx=u.fx.filter(f=>f.k!=='shield');u.fx.push({k:'shield',t:12});ev.push({k:'fx',u:u.uid,f:'shield'})}},
 again:{i:4,hp:.35,once:1,sk:rlSk('Start Over',{tg:'self',fx:[]}),do(B,u,ev){rlHeal(u,u.maxHp*Math.max(.08,.32-.02*u.tale.lines),ev)}}};
const _rlAITw=rlAI;
rlAI=function(B,u){const M=u.tw,Q=M&&TW_BOSS[M.k],R=!u.side&&twHas(B,'law');
  // never in the middle of a blow he has announced
  if(Q&&u.hp<=u.maxHp*Q.hp&&!M.done&&!(u.charge>0)&&!rlHas(u,'windup')&&!(u.deep&&u.deep.under)&&!(u.judge&&(u.judge.due||u.judge.open))&&(!Q.if||Q.if(B,u))){
    if(Q.once){M.done=1;return{i:Q.i}}if((M.n=(M.n||0)+1)%4===1)return{i:Q.i}}
  const a=_rlAITw(B,u);
  // on auto a champion doesn't repeat the skill before him when another one is ready
  if(R&&R.said&&a.i===R.said.i){const k=[1,2,0].find(i=>i!==R.said.i&&rlUsable(u,i)&&u.sk[i].tg!=='a1');if(k!=null)return{i:k,tid:B.side[1].filter(x=>x.alive).sort((a,b)=>a.hp-b.hp)[0].uid}}
  return a};
const twAll=(B,h,f)=>{if(B.tw)for(const R of B.tw)if(TW_RULE[R.k][h]&&B.status==='go')f(TW_RULE[R.k],R)};
const _rlBattleTw=rlBattle;
rlBattle=function(a,w,o){const B=_rlBattleTw(a,w,o);if(o&&o.tw){B.tw=o.tw.split('+').map(k=>({k,t:0}));const load=B.loadWave;B.loadWave=()=>{load();for(const R of B.tw)if(TW_RULE[R.k].wave)TW_RULE[R.k].wave(B,R)}}return B};
const _rlTurnStartTw=rlTurnStart;
rlTurnStart=function(B,u){if(!B.tw)return _rlTurnStartTw(B,u);const pre=[];
  twAll(B,'tick',(T,R)=>T.tick(B,R,pre));if(B.status!=='go'||!u.alive)return{ev:pre,can:false};
  twAll(B,'start',(T,R)=>T.start(B,R,u,pre));const r=_rlTurnStartTw(B,u);return{ev:pre.concat(r.ev),can:r.can}};
const _rlActTw=rlAct;
rlAct=function(B,u,i,tid,power){if(!B.tw)return _rlActTw(B,u,i,tid,power);if(u.side)twAll(B,'power',(T,R)=>{const k=T.power(R,B);if(k!==1)power=(power==null?1:power)*k});
  const back=B._counter,ev=_rlActTw(B,u,i,tid,power),Q=u.tw&&TW_BOSS[u.tw.k];if(back||B.status!=='go')return ev;
  if(Q&&i===Q.i&&u.alive&&Q.do)Q.do(B,u,ev);twAll(B,'act',(T,R)=>T.act(B,R,u,i,ev));return ev};
const _rlAnswerFxTw=rlAnswerFx;
rlAnswerFx=function(B,u,ok){const ev=_rlAnswerFxTw(B,u,ok);if(B.tw&&u&&!u.side){if(ok===true)twAll(B,'right',(T,R)=>T.right(B,R,ev));else if(ok===false)twAll(B,'wrong',(T,R)=>T.wrong(B,R,ev))}return ev};

/* ---------- building a floor ---------- */
function twWaves(p,f){const F=twFloor(f),lv=twLv(f),el=RL_REG[F.land].pool,roots=twRs(f).includes('roots');let W;
  if(F.b){const n=RL_N[F.b],was=n.lv;n.lv=lv-rlUp(p,F.b[0]);try{W=rlEncounter(F.b,{seed:f}).waves}finally{n.lv=was}
    for(const u of W.flat())if(u.boss){const k=twRs(f)[0],Q=TW_BOSS[k];u.tw={k};u.sk=[...u.sk.slice(0,Q.i),Q.sk]}}
  // from floor 31 the middle one of the second wave is a big one. A root takes the third monster's place
  else W=F.w.map((w,i)=>{if(roots)w=w.slice(0,2);const U=w.map((id,j)=>rlMonUnit(id,(el.find(q=>q[0]===id)||[0,RL_REG[F.land].el])[1],lv,{elite:f>30&&i===1&&j===Math.floor((w.length-1)/2)}));
    if(roots){for(const u of U)u.rootHeal=.06;const r=rlMonUnit('root','wind',lv);r.inert=1;U.splice(1,0,r)}return U});
  // higher up they hit hard rather than hold out long, so a fight stays under about 100 turns. Thornback, who heals, does so on floor 10 too
  W.forEach(w=>{rlHarden(w,twHard(f));if(f>10||F.b==='g8')for(const u of w)u.stats={...u.stats,hp:Math.round(u.stats.hp*.65)}});return W}

/* ---------- the climb ---------- */
const rlTwOpen=p=>!!p.clr.a8||p.tower>0;   // whoever climbed the old tower may stay
const TW_KEYS={s:9,g:1},TW_KEYN={s:'silver',g:'gold'};
const twKey=f=>f%10?'s':'g';
const rlTw=p=>{const st=rlSt(p);return st.tw||(st.tw={at:1,best:0,w:rlWeek(),d:0,s:0,g:0})};
// what the highest big boss of the week pays on Monday; floor 50 pays half once it has paid in full
const TW_WEEK={10:{stones:1,tomes:5,gold:2000},20:{stones:2,tomes:8,gold:4000,sk4:1},30:{stones:3,tomes:12,gold:7000,sk4:2},40:{stones:4,tomes:14,gold:9000,sk5:1},50:{stones:10,tomes:30,gold:20000,sk5:2}};
const twWeekPay=(T,f)=>{const R=TW_WEEK[f];return f===TW_TOP&&T.top?{stones:R.stones/2,tomes:R.tomes/2,gold:R.gold/2,sk5:R.sk5/2}:R};
const twWeekTop=T=>Math.floor((T.at-1)/10)*10;
// a new day or a new week. True when something changed. Never during a fight: a fight that began before midnight still counts for its own day
function rlTwDay(p){const T=rlTw(p),d=rlDayN(),w=rlWeek();
  if((T.d>d||T.w>w)&&rlClockSure()){T.d=Math.min(T.d,d);T.w=Math.min(T.w,w);return true}   // this computer's clock was ahead
  if(d<=T.d)return false;
  if(w>T.w){const f=twWeekTop(T);if(f){rlMailSend(p,{k:'tower'+T.w,n:`Tower of Trials: floor ${f}`,tx:'Your reward for last week.',rw:twWeekPay(T,f)});if(f===TW_TOP)T.top=1}T.at=1;T.w=w}
  T.d=d;Object.assign(T,TW_KEYS);return true}
// the quest Climb the Tower starts by itself once the Tower is open, and counts what was climbed before
function twQuest(p){const Q=RL_QUESTS.find(q=>q.goal.t==='tower');if(!Q||p.q[Q.id]||!rlTwOpen(p))return false;const n=Math.min(Q.goal.n,rlTw(p).best);p.q[Q.id]={p:n,...n>=Q.goal.n?{done:1}:{}};return true}
setInterval(()=>{const p=ui.mode==='student'&&ui.sTab==='realm'&&P_();if(!p||!p.started||rlUI().b||!rlTwOpen(p))return;const n=rlMailNew(p),q=twQuest(p);if(!rlTwDay(p)){if(q)rlSave(ui.sId);return}rlSave(ui.sId);if(rlMailNew(p)>n)toast('You have mail');if(rlUI().node===TW_HOME)render()},3000);
// rlLaunch asks for the next floor
function rlTwFight(p){const T=rlTw(p),f=Math.min(T.at,TW_TOP),F=twFloor(f);T.at=f;
  return{waves:twWaves(p,f),ctx:{node:TW_HOME,kind:'tower',floor:f,lv:twLv(f),reg:F.land,el:RL_REG[F.land].el,tw:F.r,title:`Tower · Floor ${f}`}}}
const TW_PRIZE={10:['ti-tower10','extra-cape-tower'],25:['ti-tower25','extra-wings-tower'],50:['ti-tower50','extra-dragonwings-tower']};
// what a floor pays, once (Albert, Dec 22: a lot less gold; 2 tomes a floor, 5 and a white summon stone at bosses, and no gear from bosses)
const twGold=f=>f%10?1000:2000,twStones=f=>f%10?0:1,twTomes=f=>f%10?2:5,twSkt=f=>f%10?f%5?0:4:5;   // twSkt: a purple Skill Tome at floor 5, 15 and so on, an orange one at the bosses
const twMats=land=>['wood','ore','plant'].map(t=>rlRegMat(land,t));
const _rlFinishTw=rlFinish;
rlFinish=function(p,ctx,won,team){if(ctx.kind!=='tower')return _rlFinishTw(p,ctx,won,team);
  const f=ctx.floor,big=f%10===0,T=rlTw(p),first=f>T.best;let res;
  // a floor pays once (Albert, Dec 22: "i dont want the floors farmable"). Beaten again it only counts for quests
  // a lost try at a new floor pays what any lost fight does, and all floors count as one place for that, so losing on purpose doesn't pay (RL_LOSS)
  if(!won&&first)return _rlFinishTw(p,{...ctx,node:undefined,side:'tower'},won,team);
  if(!won||!first){res={won,items:[],xp:{},ups:{}};if(!won)return res;
    rlQ(p,'winAny',{});for(const k of ctx.kills||[]){p.kills[k]=(p.kills[k]||0)+1;rlQ(p,'kill',{el:k});rlQ(p,'killAny',{})}}
  else{T.best=f;
    // the usual spoils of a fight in that land, with the Tower's own gold, and what only the Tower gives
    res=_rlFinishTw(p,{...ctx,node:undefined,kind:big?'elite':'battle'},won,team);
    const add=(k,m,v)=>res.items.push({k,m,v}),G=res.items.find(i=>i.k==='gold');p.gold+=twGold(f)-G.v;G.v=twGold(f);
    if(big){const drop=new Set(res.items.filter(i=>i.k==='gear').map(i=>i.g.i));if(drop.size){p.gear=p.gear.filter(g=>!drop.has(g.i));res.items=res.items.filter(i=>i.k!=='gear')}}
    p.tomes+=twTomes(f);add('tomes',0,twTomes(f));if(twSkt(f)){rlSktGive(p,twSkt(f),1);add('sk'+twSkt(f),0,1)}if(twStones(f)){p.stones+=twStones(f);add('stones',0,twStones(f))}
    for(const m of twMats(ctx.reg)){p.store[m]=(p.store[m]||0)+3;add('mat',m,3)}
    if(big){const m='core_'+ctx.reg;rlGather(p,m,2);add('mat',m,2)}
    const s=S(ui.sId);if(s&&TW_PRIZE[f]){res.prize=TW_PRIZE[f].filter(id=>ITEM[id]&&!s.owned.includes(id));if(res.prize.length){s.owned.push(...res.prize);save()}}}
  T[twKey(f)]=Math.max(0,T[twKey(f)]-1);T.at=f+1;p.tower=Math.max(p.tower,f);{const s=S(ui.sId);if(s)twPost(s,T)}rlQ(p,'tower',{n:T.best});res.first=first;return res};
const _rlStoryEndTw=rlStoryEnd;
rlStoryEnd=function(s,p,b,won,left){if(b.ctx.kind==='tower'&&!won)b.ctx.loseNote='You keep your key. Try again as often as you like.';
  _rlStoryEndTw(s,p,b,won,left);if(left)rlSave(s.id)};
const _rlLaunchTw=rlLaunch;
rlLaunch=function(id){if(id===TW_HOME){const p=P_(),T=rlTw(p);rlTwDay(p);if(T.at>TW_TOP||!T[twKey(T.at)]){if(T.at<=TW_TOP)toast(`No ${TW_KEYN[twKey(T.at)]} key left today`);rlUI().node=TW_HOME;render();return}}return _rlLaunchTw(id)};

/* ---------- the class board ----------
   s.tw = {w, f, t} on the student's own record, which their class can already read: the week, the highest floor beaten
   in it, and when. Only the top five are shown, so nobody is listed last. The first to reach a floor stands higher. */
function twPost(s,T){const f=T.at-1,o=s.tw;if(f<1||o&&o.w===T.w&&o.f===f)return;s.tw={w:T.w,f,t:rlNow()};save()}
// classmates' browsers write these, so everything is checked before it counts
const twClass=s=>{const w=rlWeek(),n=x=>Math.min(TW_TOP,Math.floor(+x.tw.f)||0);
  return state.students.filter(x=>x.classId===s.classId&&x.tw&&x.tw.w===w&&n(x)>0).map(x=>({id:x.id,n:x.name,f:n(x),t:+x.tw.t||0})).sort((a,b)=>b.f-a.f||a.t-b.t)};
function twBoard(s){const L=twClass(s),top=L.slice(0,5),me=L.find(x=>x.id===s.id),mine=me?me.f:0,need=top.length<5?1:top[4].f+1-mine;
  if(!top.length)return'<p class="muted">Nobody has beaten a floor yet this week.</p>';
  return`<ol class="tw-top">${top.map((x,i)=>`<li${x.id===s.id?' class="me"':''}><b class="num">${i+1}</b>${miniAv(x.id)}<span>${esc(x.n)}</span><b class="num">Floor ${x.f}</b></li>`).join('')}</ol>
   ${top.includes(me)||mine+need>TW_TOP?'':`<p class="muted">${rlPlural(need,'more floor')} to join the top five.</p>`}`}
const twTabs=()=>`<div class="rl-btabs tw-tabs" role="group" aria-label="What to show">${[['','My climb'],['class','Class top five']].map(([k,n])=>`<button class="pill" data-a="rlTwTab" data-v="${k}" aria-pressed="${(rlUI().twTab||'')===k}">${n}</button>`).join('')}</div>`;
Object.assign(REALM_ACTIONS,{rlTwTab(d){rlUI().twTab=d.v||'';render()}});

/* ---------- the window at its door ---------- */
const twIcon=k=>`<span class="tw-ic" aria-hidden="true">${rlbFxIcon(TW_RULE[k].ic)}</span>`;
const twRow=f=>twRs(f).map(k=>`<div class="tw-rule">${twIcon(k)}<span><b>${TW_RULE[k].n}</b><small>${TW_RULE[k].d}</small></span></div>`).join('');
// the ten floors around the one that comes next
const twSteps=T=>{const from=Math.floor((Math.min(T.at,TW_TOP)-1)/10)*10;return`<div class="tw-steps" role="img" aria-label="Floor ${Math.min(T.at,TW_TOP)} of ${TW_TOP}">${Array.from({length:10},(_,i)=>{const n=from+i+1;return`<i class="${n<T.at?'ok':n===T.at?'on':''}${n%10?'':' bs'}">${n}</i>`}).join('')}</div>`};
const _rlNodePanelTw=rlNodePanel;
rlNodePanel=function(s,p,n){if(n.t!=='tower'||p.pos!==n.id||!rlNodeOpen(p,n.id))return _rlNodePanelTw(s,p,n);
  if(!rlTwOpen(p))return rlPanelWrap(n,'Locked',`<div class="rl-lns">${rlLine('',`Beat ${esc(RL_N.a8.boss[2])}`,'',{act:'rlMapShow',v:'a8'})}</div>`);
  if(rlTwDay(p))rlSave(s.id);const T=rlTw(p);twPost(s,T);
  if(rlUI().twTab==='class')return rlPanelWrap(n,'Tower',twTabs()+twBoard(s));
  const f=T.at,top=twWeekTop(T),keys=`<div class="tw-keys">${['s','g'].map(k=>`<span title="${T[k]} ${TW_KEYN[k]} ${T[k]===1?'key':'keys'} left today"><img src="art/items/key-${TW_KEYN[k]}.webp" alt="${TW_KEYN[k]} keys"><b class="num">${T[k]}</b></span>`).join('')}<small>New keys at midnight</small></div>`,
    week=(f,t)=>`<h4>${t}</h4><div class="tw-week">${rlMailRow(twWeekPay(T,f))}</div>`,mail=top?week(top,'By mail on Monday'):'';
  if(f>TW_TOP)return rlPanelWrap(n,'Tower',`${twTabs()}${twSteps(T)}<p class="good">✓ All ${TW_TOP} floors beaten this week</p>${mail}<p class="muted">On Monday the Tower starts over with new rules.</p>`);
  const F=twFloor(f),foes=[...new Map(twWaves(p,f).flat().filter(u=>!u.inert).map(u=>[u.id+(u.boss?'b':''),u])).values()].sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)).slice(0,5);
  return rlPanelWrap(n,`Floor ${f} · Level ${twLv(f)}`,`<div class="tw-mine">${twTabs()}${twSteps(T)}${keys}</div>${twRow(f)}<div class="rl-foes">${foes.map(u=>rlFoe(u.id,u.el,F.land,u.boss)).join('')}</div>
   ${f>T.best?`<h4>Rewards</h4><div class="tw-week">${rlMailRow({stones:twStones(f),tomes:twTomes(f),gold:twGold(f),...twSkt(f)&&{['sk'+twSkt(f)]:1}})}</div>${(TW_PRIZE[f]||[]).map(id=>`<div class="rl-lns">${rlLine('',esc(ITEM[id].name),ITEM[id].slot==='title'?'Title':'Locker')}</div>`).join('')}`:''}
   ${mail}${week(top+10,`${top?"Or beat":"Beat"} floor ${top+10} by Sunday`)}
   ${T[twKey(f)]?`<button class="btn pri tw-go" data-a="rlFight" data-v="${n.id}"><img src="art/items/key-${TW_KEYN[twKey(f)]}.webp" alt="">Climb to floor ${f}</button>`:`<p class="muted">No ${TW_KEYN[twKey(f)]} key left today. New keys at midnight.</p>`}`)};

// after the last boss the next step names the floor, and says what to do when today's keys are used up
const _rlNextTw=rlNext;
rlNext=function(p){const N=_rlNextTw(p);if(N.at!==TW_HOME||N.side||!rlTwOpen(p))return N;const T=rlTw(p),f=T.at,fresh=T.d<rlDayN(),done=f>TW_TOP&&rlWeek()<=T.w,wait=done||!fresh&&!T[twKey(f)];   // wait: nothing to do at the Tower now, so the journal has no Go there
  return{...N,wait,d:done?'You beat the whole Tower! New floors open on Monday. Until then, try your daily quests.':!wait?`Climb to floor ${rlWeek()>T.w?1:f} of the Tower of Trials.`:'Your Tower keys are used up. New ones come at midnight. Until then, try your daily quests.'}};

/* ---------- in the battle ---------- */
const _rlBattleShellTw=rlBattleShell;
rlBattleShell=function(s,p){const h=_rlBattleShellTw(s,p),b=rlUI().b;return b&&b.B.tw?h.replace('<div class="rlb-order"',`<div class="tw-chips">${b.B.tw.map((R,i)=>`<div class="tw-chip" id="tw-chip${i}"></div>`).join('')}</div><div class="rlb-order"`).replace('<canvas id="rlb-vfx"',b.B.tw.map((R,i)=>`<div class="tw-mood" id="tw-mood${i}" data-r="${R.k}"></div>`).join('')+'<canvas id="rlb-vfx"'):h};
const _rlbSyncTw=rlbSync;
rlbSync=function(){_rlbSyncTw();const b=rlUI().b,B=b&&b.B;if(B&&B.tw)B.tw.forEach((R,i)=>{const T=TW_RULE[R.k],c=document.getElementById('tw-chip'+i);if(!c)return;const[n,m]=T.pips?T.pips(R):[0,0],key=R.k+n+(R.on||0);if(c.dataset.k===key)return;c.dataset.k=key;
  c.title=T.d;c.innerHTML=`${twIcon(R.k)}<b>${T.n}</b>${m?`<span class="tw-pips" role="img" aria-label="${n} of ${m}">${Array.from({length:m},(_,i)=>`<i${i<n?' class="on"':''}></i>`).join('')}</span>`:''}`;
  const d=document.getElementById('tw-mood'+i);if(d)d.style.opacity=R.k==='dark'?(R.on?1:0):m?n/m:0})};
// of two rules, the one that is about to strike speaks
const twHint=B=>B.tw.map(R=>{const T=TW_RULE[R.k],[n,m]=T.pips?T.pips(R):[0,0];return{t:T.hint?T.hint(B,R):'',w:R.on?1:m?n/m:.5}}).filter(h=>h.t).sort((a,b)=>b.w-a.w).map(h=>h.t)[0];
const _rlbPanelTw=rlbPanel;
rlbPanel=function(){_rlbPanelTw();const b=rlUI().b;if(!b||!b.B.tw||b.res||b.math||b.phase!=='pick')return;const h=document.getElementById('rlb-hint'),t=twHint(b.B),L=twHas(b.B,'law');
  if(h&&t&&b.pick==null)h.textContent=t;
  // the skill that would break the law carries the sign of what it brings
  if(L&&L.said){const el=document.querySelector(`.rlb-skills .rlb-sk[data-v="${L.said.i}"] .st`);if(el&&!el.closest('.cd')){el.textContent='Marks you';el.style.color='#ff9cc6'}}};
// what a rule does to everybody at once
const _rlbPlayTw=rlbPlay;
rlbPlay=async function(ev){let from=0;for(const[i,e]of ev.entries())if(e.k==='tw'){if(i>from)await _rlbPlayTw(ev.slice(from,i));from=i+1;if(!rlUI().b)return;try{await twShow(e)}catch(x){console.warn('tower',x)}}
  if(from<ev.length||!ev.length)await _rlbPlayTw(from?ev.slice(from):ev)};
async function twShow(e){const b=rlUI().b;
  if(e.r==='root'){const q=fxSpot(e.u);rlbSync();if(q&&!STILL){treCrack(q,1.3*q.m,1.8);foeDust(q,1*q.m);treLeaves({x:q.x,y:q.y-.5*q.m},12,q.m,1.1);rlbShake(false)}return rlbDelay(260)}
  rlbSync();if(STILL)return;const T=twTeam(b.B).map(u=>fxSpot(u.uid)).filter(Boolean);
  if(e.r==='dark'){if(typeof rlSfx==='function')rlSfx('warn');return rlbDelay(500)}
  if(e.r==='spores'&&T.length){const g=bossGroup(T);for(let i=0;i<26;i++)fxLater(vR(0,.5),()=>foePuff({x:g.x+vR(-1,1)*(g.half+.6*g.m),y:g.y-vR(0,1.1)*g.m},vR(.5,1)*g.m,{col:'#7fae3a',pale:.2,add:false,a:.6,vx:vR(-.3,.3)*g.m,vy:-vR(.1,.5)*g.m,life:vR(.7,1.2)}));return rlbDelay(700)}
  if(e.r==='tide'&&T.length)return bossMaelstrom(null,T,bossGroup(T))}
RL_ARENA['m:treant'][3]=async u=>{const a=fxSpot(u.uid);if(!a)return false;RlFig3d.move(u.uid,1,1.15);await rlbDelay(1000);treCrack(a,2.2*a.m,2);foeDust(a,1.4*a.m);treLeaves({x:a.x,y:a.y-.6*a.m},22,a.m,1.3);rlbShake(true);await rlbDelay(260);return true};
// he beats his fists together, and the ash off his body rolls over the team
RL_ARENA['m:golem'][3]=async(u,e)=>{const a=fxSpot(u.uid),T=foeAims(e);if(!a||!T.length)return false;const g=bossGroup(T),m=g.m;RlFig3d.move(u.uid,1,1.05);await rlbDelay(700);rlbShake(true);
  const ash=(p,s,o)=>foePuff(p,s,{col:'#4a3c38',pale:.12,add:false,a:.8,...o});
  for(let i=0;i<34;i++)fxLater(i*.018,()=>{const x=g.x+vR(-1,1)*(g.half+.7*m),y=g.y-vR(0,1.1)*m,t=vR(.45,.7);ash({x:a.x+vR(-.5,.5)*a.m,y:a.y-vR(.3,1.2)*a.m},vR(.7,1.2)*m,{vx:(x-a.x)/t,vy:(y-a.y)/t,slow:.2,life:t+.25})});
  await rlbDelay(620);for(let i=0;i<24;i++)fxLater(vR(0,.5),()=>ash({x:g.x+vR(-1,1)*(g.half+.7*m),y:g.y-vR(0,1.2)*m},vR(.8,1.4)*m,{vx:vR(-.4,.4)*m,vy:-vR(0,.35)*m,life:vR(.8,1.3)}));
  for(const q of T)renEmbers({x:q.x,y:q.y-.5*m},5,m,.9);await rlbDelay(280);return true};
// the Leviathan's undertow is his whirlpool, but it only holds them back
const twMove=(id,i,f)=>{(RL_ARENA['m:'+id]=RL_ARENA['m:'+id]||[])[i]=f},twPuffs=(p,m,n,col,o={})=>{for(let i=0;i<n;i++)fxLater(vR(0,.6),()=>foePuff({x:p.x+vR(-.7,.7)*m,y:p.y-vR(0,1.7)*m},vR(.5,1.1)*m,{col,pale:.15,add:false,a:.75,vx:vR(-.35,.35)*m,vy:-vR(0,.4)*m,life:vR(.8,1.4),...o}))};
twMove('leviathan',3,async(u,e)=>{const T=foeAims(e);if(!T.length)return false;RlFig3d.move(u.uid,0,.6);await rlbDelay(450);await bossMaelstrom(u,T,bossGroup(T));return true});
// the Arbiter calls their light over to himself
twMove('arbiter',3,async(u,e)=>{const a=fxSpot(u.uid),T=foeAims(e);if(!a||!T.length)return false;RlFig3d.move(u.uid,1,.7);await rlbDelay(450);
  for(const q of T)for(let i=0;i<9;i++)fxLater(i*.05,()=>{const t=vR(.5,.7),x=q.x+vR(-.3,.3)*q.m,y=q.y-vR(.3,1.1)*q.m;foePuff({x,y},vR(.16,.3)*q.m,{col:'#ffcf5a',pale:.6,vx:(a.x-x)/t,vy:(a.y-1.1*a.m-y)/t,slow:0,grow:.6,life:t})});
  await rlbDelay(800);fxGlow(fxTone('#ffcf5a',.7),{x:a.x,y:a.y-a.m},2.2*a.m,.6);await rlbDelay(260);return true});
for(const id of['specter','wraith'])twMove(id,3,async u=>{const a=fxSpot(u.uid);if(!a)return false;RlFig3d.move(u.uid,1,.8);twPuffs(a,1.2*a.m,34,'#3a3158');await rlbDelay(950);return true});
twMove('frostfang',3,async u=>{const a=fxSpot(u.uid);if(!a)return false;RlFig3d.move(u.uid,1,1);twPuffs(a,1.3*a.m,26,'#bfe6ff',{pale:.5});await rlbDelay(700);fxGlow(fxTone('#bfe6ff',.8),{x:a.x,y:a.y-a.m},2.4*a.m,.5);await rlbDelay(300);return true});
// pages fly back to the Blank from all sides
twMove('papergolem',4,async u=>{const a=fxSpot(u.uid);if(!a)return false;RlFig3d.move(u.uid,1,1.66);for(let i=0;i<30;i++)fxLater(i*.035,()=>{const w=vR(0,6.28),d=vR(1.6,2.6)*a.m,t=vR(.4,.6),x=a.x+Math.cos(w)*d,y=a.y-a.m+Math.sin(w)*d*.7;foePuff({x,y},vR(.25,.45)*a.m,{col:'#f4ead2',pale:.7,add:false,vx:(a.x-x)/t,vy:(a.y-a.m-y)/t,slow:0,grow:.5,life:t})});
  await rlbDelay(1400);fxGlow(fxTone('#fff3d0',.8),{x:a.x,y:a.y-a.m},2.6*a.m,.6);await rlbDelay(260);return true});
// after a won floor: what waits on the next one, and what went into the Locker
const _rlbResultTw=rlbResult;
rlbResult=function(b){let h=_rlbResultTw(b);if(b.ctx.kind!=='tower')return h;
  // the buttons stay in sight when the list above them is long (phones)
  {const i=h.lastIndexOf('<div class="row"');h=h.slice(0,i)+h.slice(i).replace('class="row"','class="row tw-end"')}
  // a lost floor keeps its key, so the next try is one button away
  if(!b.res.won)return h.replace(/(data-a="rlbQuit">Continue<\/button>)/,'$1<button class="btn" data-a="rlbAgain">Try again</button>');
  if(!b.res.first)h=h.replace('<div class="rl-ritems"></div>','<p class="muted">You already have the rewards of this floor.</p>');const f=b.ctx.floor+1,i=h.lastIndexOf('<div class="row tw-end"'),P=b.res.prize||[];
  if(f>TW_TOP||!rlTw(P_())[twKey(f)])h=h.replace(/<button class="btn" data-a="rlbAgain">Next floor<\/button>/,'');
  return h.slice(0,i)+(P.length?`<p class="good"><b>In your Locker:</b> ${P.map(id=>esc(ITEM[id].name)+(ITEM[id].slot==='title'?' (title)':'')).join(' and ')}</p>`:'')+(f<=TW_TOP&&!rlTw(P_())[twKey(f)]?`<p class="muted">No ${TW_KEYN[twKey(f)]} key left today. New keys at midnight.</p>`:f<=TW_TOP?`<div class="tw-next"><h4>Floor ${f}</h4>${twRow(f)}</div>`:'')+h.slice(i)};
(function(){const e=document.createElement('style');e.textContent=`
.tw-ic{display:inline-grid;place-items:center;flex:none;width:30px;height:30px}.tw-ic img,.tw-ic svg{width:100%;height:100%;object-fit:contain;fill:none;stroke:#fff;stroke-width:2}.tw-ic .pa{display:none}
.tw-rule{display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:rgba(255,255,255,.08);text-align:left}.tw-rule .tw-ic{width:40px;height:40px}.tw-rule b,.tw-rule small{display:block}.tw-rule small{color:#d9d3e4;font-size:14px;line-height:1.35}
.tw-keys{display:flex;gap:14px;align-items:center}.tw-keys span{display:inline-flex;gap:6px;align-items:center}.tw-keys img,.tw-go img{width:28px;height:28px;object-fit:contain}.tw-keys b{font-size:18px}.tw-keys small{margin-left:auto;color:#d9d3e4;font-size:14px}.tw-go{display:inline-flex;gap:8px;align-items:center;justify-content:center}.tw-week{display:flex;flex-wrap:wrap;gap:6px 16px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.08)}.tw-week span{display:inline-flex;gap:6px;align-items:center}
.tw-mine{display:contents}.tw-tabs{margin:0}.tw-tabs .pill{flex:1;justify-content:center}.tw-top{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:6px}.tw-top li{display:flex;gap:10px;align-items:center;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,.08)}.tw-top li.me{background:rgba(255,210,63,.2)}.tw-top li>b:first-child{width:16px}.tw-top li>b{flex:none}.tw-top li>span:not(.miniav){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tw-top .miniav{width:40px;height:40px}
.rl-npanel>.tw-go{position:sticky;bottom:0;z-index:1;flex:none;box-shadow:0 12px 0 6px #191622,0 0 0 6px #191622}.tw-end{position:sticky;bottom:-22px;z-index:1;align-self:stretch;margin:0 -22px -22px;padding:10px 0 22px;background:#16131d}
.tw-steps{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}.tw-steps i{display:grid;place-items:center;height:26px;border-radius:6px;background:rgba(255,255,255,.08);color:#b9b5cc;font:700 13px/1 system-ui,sans-serif}.tw-steps .bs{box-shadow:inset 0 0 0 2px #ff7a6a}.tw-steps .ok{background:#1f6b50;color:#d6ffee}.tw-steps .on{background:#ffd23f;color:#1c1408}
.tw-chips{position:absolute;z-index:4;top:56px;left:14px;display:grid;gap:6px;justify-items:start;pointer-events:none}.tw-chip{display:flex;gap:8px;align-items:center;padding:3px 12px 3px 6px;border-radius:99px;background:rgba(10,8,16,.72);color:#fff;font-size:15px}.tw-chip .tw-ic{width:26px;height:26px}
.tw-pips{display:inline-flex;gap:4px}.tw-pips i{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 2px #ffffff80}.tw-pips .on{background:#ffd23f;box-shadow:none}
.tw-rule+.tw-rule{margin-top:6px}.tw-next{width:min(420px,100%);margin:0 auto}.tw-next h4{margin:0 0 6px}
.tw-mood{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s}.tw-mood[data-r=dark]{background:radial-gradient(ellipse at 50% 62%,rgba(6,4,14,.5),rgba(6,4,14,.9) 75%)}
.tw-mood[data-r=heat]{background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(255,84,20,.55))}.tw-mood[data-r=cold]{background:radial-gradient(ellipse at 50% 45%,transparent 48%,rgba(170,220,255,.6))}.tw-mood[data-r=tide]{background:linear-gradient(transparent 45%,rgba(24,110,170,.6))}.tw-mood[data-r=spores]{background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(110,160,40,.5))}.tw-mood[data-r=erase]{background:radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(240,232,214,.5))}
@media(max-width:1000px){.tw-chips{top:104px}}@media(max-width:700px) and (min-height:501px){.tw-chips{top:130px;left:12px}.tw-chip{font-size:14px}}@media(max-height:500px){.tw-chips{top:62px;left:12px;display:flex}.tw-chip{font-size:13px}.tw-chip .tw-ic{width:20px;height:20px}}.rlb:has(.rlb-mathov) .tw-chips{visibility:hidden}@media(max-width:1000px){.tw-chips{transition:opacity .2s}.rlb:has(.rlb-ult:not(.bye)) .tw-chips{opacity:0}}
/* a phone held sideways: the signs stand under each other at the left, clear of the monsters; both rules of a floor show above the Climb button; the next floor's rules show with the rewards */
@media(max-height:500px){.tw-chips{display:grid;gap:3px;transition:opacity .2s}.tw-chip{gap:6px;padding:1px 9px 1px 4px}.tw-pips{gap:3px}.tw-pips i{width:9px;height:9px}.tw-chips.off,.rlb:has(.rlb-ult:not(.bye)) .tw-chips{opacity:0}
.tw-mine{display:grid;grid-template:"t k" auto "s s" auto/auto 1fr;gap:6px 10px}.tw-mine .tw-tabs{grid-area:t;flex-wrap:nowrap}.tw-mine .tw-tabs .pill{white-space:nowrap}.tw-mine .tw-steps{grid-area:s}.tw-mine .tw-keys{grid-area:k;justify-content:flex-end;gap:8px}.tw-mine .tw-keys span{gap:3px}.tw-mine .tw-keys img{width:22px;height:22px}.tw-mine .tw-keys b{font-size:16px}.tw-mine .tw-keys small{display:none}
.tw-rule{padding:5px 8px;gap:9px}.tw-rule .tw-ic{width:30px;height:30px}.tw-rule b{font-size:14px;line-height:1.2}.tw-rule small{font-size:12.5px;line-height:1.25}.tw-rule+.tw-rule{margin-top:0}
.rlb-res:has(.tw-next){gap:6px}.rlb-res:has(.tw-next) h2{font-size:26px}.rlb-res:has(.tw-next) .rl-ritems.rl-ritems{gap:5px;max-width:none;align-self:stretch}.rlb-res:has(.tw-next) .rl-ritems.rl-ritems>.rl-ritem{width:calc((100% - 20px)/5);padding:3px 5px;column-gap:6px}.rlb-res:has(.tw-next) .rl-ritems.rl-ritems:has(>:nth-child(11))>.rl-ritem{width:calc((100% - 25px)/6);column-gap:4px}.rlb-res:has(.tw-next) .rl-ritems.rl-ritems:has(>:nth-child(6))>.rl-ritem{min-height:56px}.rlb-res:has(.tw-next) .rl-ritem .rl-gst.rl-gst{font-size:7px;letter-spacing:-.5px}.rlb-res:has(.tw-next) .rl-ritem.rl-ritem>:first-child{width:30px;height:30px}.rlb-res:has(.tw-next) .rl-ritem.rl-ritem b{font-size:13px}
.tw-next{width:auto;align-self:stretch;margin:0;display:flex;gap:8px;align-items:center}.tw-next h4{margin:0;flex:none}.tw-next .tw-rule{flex:1;min-width:0}}
@media(max-height:500px) and (max-width:700px){.rlb-res:has(.tw-next) .rl-ritems.rl-ritems:has(>:nth-child(11))>.rl-ritem{min-height:71px;padding:3px}.rlb-res:has(.tw-next) .rl-ritems.rl-ritems:has(>:nth-child(11)) .rl-ritem.rl-ritem>:first-child{width:26px;height:26px}.rlb-res:has(.tw-next) .rl-ritems:has(>:nth-child(11)) .rl-ritem .rl-gst.rl-gst{font-size:6px}}`;document.head.appendChild(e)})();
