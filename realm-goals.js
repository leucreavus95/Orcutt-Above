/* ================================================================
   REALM GOALS: what a monster camp is about besides its fights.
   Every camp has something that makes its monsters strong or gets
   its people out, and doing it before the last fight pays: the
   fights get easier and the camp chest holds more. When the camp
   fills up again, it has the next goal on its list.
   The 3D side is realm-campgoals.js. Loaded after realm-story.js.

   sacks   carry things from the packs to one place. Each one left makes every fight harder
   sluice  two wheels that have to be open at the same time. Until then the monsters heal in the water
   cages   each beaten pack leaves a key. Whoever is freed helps in the next fight, and nobody is left behind.
           brace: how much stronger the packs are, because help is on its way
   runner  after each fight one monster runs to sound the alarm. The alarm can also be taken away first
   Places are metres from the middle of the camp, with the gate at +z.
   ================================================================ */
Object.assign(RL_CAST,{rose:{n:'Rose',r:'Gardener',g:'f'},basil:{n:'Basil',r:'Gardener',g:'m',old:1}});
const RL_GOALS={
 g1:[{k:'sacks',n:'Save Bram’s grain',thing:'grain sack',at:[[1.7,.6],[-6,.3],[-.4,-5]],to:[6.2,3.7],where:'on the cart',put:'Load the grain',feed:[.86,.05],why:'They eat it to get stronger.'},
     {k:'runner',n:'Keep the drum quiet',alarm:'drum',at:[-6,-3.4],pace:4.3,take:'Break the drum',off:'The drum is split. No one will hear a thing.'}],
 g2:[{k:'sluice',n:'Let the brook run',at:[[-7.3,-1],[8.2,-2.6]],why:'They heal in the water.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 g4:[{k:'cages',n:'Free all the gardeners',at:[[3.2,0],[.2,-5.6]],who:['rose','basil'],brace:1.15,
       gift:[{t:'Rose: “Herbs from my own beds. Your team will heal in the next fight.”',ally:['regen',3]},{t:'Basil: “I know what makes them sleepy.” The next pack will be slow.',foe:['slow',3]}]},
     {k:'sacks',n:'Save the seeds',thing:'seed sack',at:[[-8.6,-2.2],[4.4,-3.6],[-1.6,-5]],to:[1.4,-2.6],where:'in the carrot bed',put:'Plant the seeds',feed:[.9,.08],why:'They eat them to get stronger.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 g7:[{k:'runner',n:'Keep the horn quiet',alarm:'horn'},
     {k:'sacks',n:'Burn their arrows',thing:'crate of arrows',model:'crate',at:[[7,-1],[-7.2,3.6],[2.4,-5.4]],to:'fire',where:'in the fire',put:'Burn the arrows',feed:[.92,.08],by:'atk',why:'They shoot harder with them.'}]};
// the packs that walk up and down instead of standing still: from, to
const RL_CAMPWALK={g2:{0:[[-1.1,4.7],[2.2,4.2]]},g7:{2:[[4.6,3.4],[4.6,-1]]}};

const rlGoal=(p,id)=>{const L=RL_GOALS[id];return L?L[(p.clr[id]||0)%L.length]:null};
const rlGoalSt=(p,id)=>{const c=rlCampSt(p,id);return c.g||(c.g={})};
const rlGoalKeys=(p,id)=>Object.keys(rlCampSt(p,id).k).length-Object.keys(rlGoalSt(p,id).out||{}).length;
// how much of it is done, 0 to 1
function rlGoalPart(p,id){const G=rlGoal(p,id),g=rlGoalSt(p,id);if(!G)return 0;
  return G.k==='sacks'?Object.keys(g.in||{}).length/G.at.length:G.k==='sluice'?(g.dry?1:0):G.k==='cages'?Object.keys(g.out||{}).length/G.at.length:g.rang?0:1}
// what the 3D page needs to know
function rlGoalView(p,id){const G=rlGoal(p,id);if(!G)return null;const g=rlGoalSt(p,id);
  return{...G,gift:undefined,who:G.who&&G.who.map(rlFolk),key:id+'/'+(p.clr[id]||0),keys:G.k==='cages'?rlGoalKeys(p,id):0,st:{...g}}}
// one line about it for the panel on the map
const rlGoalTip=(p,id)=>{const G=rlGoal(p,id);if(!G)return'';return G.k==='sacks'?`Carry every ${G.thing} away. ${G.why}`:G.k==='sluice'?`Open both sluices at the same time. ${G.why}`:G.k==='cages'?'Every pack you beat leaves a key. Free people help you.':`After a fight one of them runs to the ${G.alarm}. Catch it.`};

// something happened in the camp: 'in' a sack is safe, 'dry' both wheels open, 'out' a cage opened, 'caught' or 'rang' the runner, 'off' the alarm is gone
function rlCampGoal(id,what,i){const p=P_(),G=p&&rlGoal(p,id);if(!G||!rlCampOpen(p,id))return{ok:false};const g=rlGoalSt(p,id);let msg='';
  if(what==='in'&&G.k==='sacks'){(g.in||(g.in={}))[i]=1;const n=G.at.length-Object.keys(g.in).length;msg=n?'':'That was the last one. Now they are weaker.'}
  else if(what==='dry'&&G.k==='sluice'){g.dry=1;msg='The water runs off. They can’t heal any more.'}
  else if(what==='out'&&G.k==='cages'){if((g.out||{})[i])return{ok:false};if(rlGoalKeys(p,id)<1)return{ok:false,msg:'Locked. Beat a pack to get a key.'};
    (g.out||(g.out={}))[i]=1;(g.help||(g.help=[])).push(i);msg=G.gift[i].t}
  else if(G.k==='runner'){if(what==='off')g.off=1;else if(what==='rang')g.rang=1;delete g.run}
  else return{ok:false};
  rlSave(ui.sId);
  if(what==='out'&&rlCampSt(p,id).wild&&!rlPackLeft(p,id).length&&!rlCampWon(id))return{ok:true};
  if(what!=='rang'&&what!=='caught')rl3dPush();   // the page has done those two itself, and a push would quiet the horn again
  return{ok:true,msg,ms:4200}}

// a fight begins: what the goal does to both sides
function rlGoalFight(p,id,packs,team){const G=rlGoal(p,id);if(!G)return;const g=rlGoalSt(p,id),each=f=>packs.forEach(w=>w.forEach(f)),fx=(u,f)=>{u.fx0=[...(u.fx0||[]),f.slice()]};
  if(G.k==='sacks'){const[a,b]=G.feed,k=a+b*(G.at.length-Object.keys(g.in||{}).length),by=G.by||'hp';each(u=>{u.stats={...u.stats,[by]:by==='hp'?Math.round(u.stats.hp*k):rlR1(u.stats[by]*k)}})}
  else if(G.k==='sluice'&&!g.dry)each(u=>fx(u,['regen',2]));
  else if(G.k==='cages'){if(G.brace)each(u=>{u.stats={...u.stats,hp:Math.round(u.stats.hp*G.brace),atk:rlR1(u.stats.atk*G.brace)}});for(const i of g.help||[]){const q=G.gift[i];if(q.ally)team.forEach(u=>fx(u,q.ally));if(q.foe)each(u=>fx(u,q.foe))}delete g.help}}
// a pack is beaten: with the runner's goal one of them gets away, unless it was the last pack
function rlGoalWon(p,id,packs){const G=rlGoal(p,id),g=G&&rlGoalSt(p,id);if(G&&G.k==='runner'&&!g.off&&rlPackLeft(p,id).length&&packs.length===1)g.run=packs[0]+1}
const rlGoalLost=(p,id)=>{if(RL_GOALS[id])delete rlGoalSt(p,id).run};
// why the camp isn't won yet, or ''. Without the 3D world there are no cages to open, so there it never stops anyone
const rlGoalStop=(p,id)=>{const G=rlGoal(p,id);return G&&G.k==='cages'&&rlGoalPart(p,id)<1&&rl3dOn()?'Open the other cages first. Nobody is left behind.':''};
// what the goal adds to the camp chest, and the line about it
function rlGoalPay(p,id,lv){const G=rlGoal(p,id),k=G?rlGoalPart(p,id):0;if(!k)return null;return{s:k===1?G.n+': done!':G.n+': '+Math.round(k*G.at.length)+' of '+G.at.length,rw:{gold:Math.round((200+lv*50)*k/10)*10,...(k===1?{tomes:1}:{})}}}
// a camp that fills up again grows with the team, a level behind it
const rlWildUp=(p,id,lv)=>RL_GOALS[id]&&rlCampSt(p,id).wild?Math.max(0,rlTeamLv(p)-1-lv):0;
