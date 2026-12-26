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
   lights  every lamp post (Hollowmere) or fire bowl (Frostfall) of the camp has to burn at the same moment, or as many as need says
   blast   things to blow up with the camp's own fire barrels (Emberpeak). Each one left makes every fight harder
   off: what the monsters start a fight with until the goal is done. feed: [a,b]: their hp, or what "by" says, times a, plus b for all that is still left
   bin: a model that stands where things are carried to, y: how high up in it they lie. size: how big the thing is
   Places are metres from the middle of the camp, with the gate at +z.
   ================================================================ */
Object.assign(RL_CAST,{rose:{n:'Rose',r:'Gardener',g:'f'},basil:{n:'Basil',r:'Gardener',g:'m',old:1},
  edda:{n:'Edda',r:'Smith of Smolder',g:'f'},hale:{n:'Hale',r:'Smith of Smolder',g:'m'},
  tilly:{n:'Tilly',r:'Deckhand of the Marigold',g:'f'},rolf:{n:'Rolf',r:'Net mender',g:'m',old:1},mara:{n:'Mara',r:'Helmswoman of the Marigold',g:'f'},finn:{n:'Finn',r:'Sailmaker',g:'m'},odil:{n:'Odil',r:'Ship’s doctor',g:'f',old:1},
  lioba:{n:'Lioba',r:'Choir singer',g:'f'},anton:{n:'Anton',r:'Choir singer',g:'m'},jonna:{n:'Jonna',r:'Lamp keeper',g:'f'},aldo:{n:'Aldo',r:'Lamp keeper',g:'m',old:1},brice:{n:'Brice',r:'Lamp keeper',g:'m'},
  marlo:{n:'Marlo',r:'Ferry passenger',g:'m'},greta:{n:'Greta',r:'Ferry passenger',g:'f',old:1},ode:{n:'Ode',r:'Night reader',g:'f'},silvan:{n:'Silvan',r:'Night reader',g:'m'},petra:{n:'Petra',r:'Stone carver',g:'f',old:1},
  sven:{n:'Sven',r:'Climber',g:'m'},runa:{n:'Runa',r:'Climber',g:'f'},eskil:{n:'Eskil',r:'Ridge scout',g:'m'},liv:{n:'Liv',r:'Ridge scout',g:'f'},torv:{n:'Torv',r:'Woodcutter',g:'m',old:1},
  nils:{n:'Nils',r:'Bookbinder',g:'m'},cleo:{n:'Cleo',r:'Map reader',g:'f'},hugo:{n:'Hugo',r:'Copyist',g:'m'},selma:{n:'Selma',r:'Copyist',g:'f'},abel:{n:'Abel',r:'Night porter',g:'m',old:1}});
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
     {k:'sacks',n:'Burn their arrows',thing:'crate of arrows',model:'crate',at:[[7,-1],[-7.2,3.6],[2.4,-5.4]],to:'fire',where:'in the fire',put:'Burn the arrows',feed:[.92,.08],by:'atk',why:'They shoot harder with them.'}],

 /* Emberpeak: the fire barrels */
 e0:[{k:'blast',n:'Blow up their supplies',thing:'supply crate',model:'crate',size:1.35,at:[[-6,1.1],[6,-1.6]],feed:[.88,.07],why:'They eat well and last longer.'},
     {k:'runner',n:'Keep the drum quiet',alarm:'drum',at:[-5.4,6.4],pace:4.3,take:'Break the drum',off:'The drum is split. No one will hear a thing.'}],
 e1:[{k:'sacks',n:'Save the coal',thing:'coal sack',at:[[4.4,-4.2],[-5.4,-3.6],[2.6,1.6]],to:[-5,4.3],y:1.15,where:'on the wagon',put:'Load the coal',feed:[.88,.05],why:'It keeps their fire hot.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 e3:[{k:'cages',n:'Free all the smiths',at:[[-4,5.2],[0,1]],who:['hale','edda'],
       gift:[{t:'Hale: “I made their armor. I know where it is thin.” The next pack will be easier to hurt.',foe:['defBreak',2]},{t:'Edda: “Give me those blades for a second.” Your team will hit harder in the next fight.',ally:['atkUp',1]}]},
     {k:'blast',n:'Break the melting pot',thing:'melting pot',model:'maze-e-crucible',size:.8,at:[[-.8,1.4]],feed:[.9,.16],by:'atk',why:'They dip their claws in it.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 e7:[{k:'sacks',n:'Warm the dragon eggs',thing:'dragon egg',model:'dragonegg',size:.95,at:[[-9.6,1.4],[4,-7.4],[9.6,.2]],to:'fire',keep:1,where:'by the fire',put:'Lay the egg by the fire',feed:[.9,.07],by:'atk',why:'The drakes rage while their eggs are cold.'},
     {k:'blast',n:'Blow up the ballista',thing:'ballista',model:'ballista',size:.9,at:[[1.4,1.4]],feed:[.9,.16],by:'atk',why:'It shoots for them.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],

 /* Tidecrest: the low ground, dry for 12 seconds at a time */
 t0:[{k:'sacks',n:'Save the ship’s food',thing:'crate of food',model:'crate',size:.85,at:[[-5.2,.9],[0,.9],[5.2,.9]],to:[4,-2.4],where:'on dry sand',put:'Set the crate down',feed:[.86,.06],why:'They eat what the tide leaves.'},
     {k:'sluice',n:'Pump the water out',at:[[-3,3.6],[4.6,-2.6]],off:[['regen',2]],feed:[.94,0],use:'Turn the pump',slip:'The pump stopped. Both have to run at the same time.',first:'It won’t run for long. Start the other one!',dry:'The pumps are running. They can’t heal any more.',todo:'Start both pumps at the same time.',next:'The other pump!',end:'The pumps are running. They can’t heal.',why:'They heal in the salt water.'}],
 t2:[{k:'sacks',n:'Bring up the pearls',thing:'pearl shell',model:'maze-t-shellcup',size:.62,at:[[0,-1.6],[-3.4,-.4],[5.4,.6]],to:[-6.6,6.6],y:.2,where:'at the diving bell',put:'Leave the pearl',feed:[.88,.06],by:'def',why:'Pearls make their shells harder.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 t4:[{k:'cages',n:'Free the whole crew',at:[[-3,0],[.6,6.4]],who:['tilly','rolf'],
       gift:[{t:'Tilly: “I kept some soup for you.” Your team will heal in the next fight.',ally:['regen',3]},{t:'Rolf: “My nets hold anything.” The next pack will be slow.',foe:['slow',2]}]},
     {k:'sacks',n:'Burn their kelp',thing:'bundle of kelp',at:[[-4.4,-6.4],[8.4,1],[-.4,8.8]],to:'fire',where:'in the fire',put:'Burn the kelp',feed:[.9,.07],by:'def',why:'They wear it as armor.'},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],
 t7:[{k:'sluice',n:'Turn the lightning away',at:[[-9,2.6],[8.4,.8]],off:[],feed:[.92,.18],by:'atk',use:'Turn the lightning rod',slip:'The rod swung back. Both have to point away at the same time.',first:'It swings back soon. Run to the other one!',dry:'The lightning strikes the sea now. They lose its power.',todo:'Turn both lightning rods at the same time.',next:'The other rod!',end:'The lightning is gone.',why:'The storm makes them stronger.'},
     {k:'cages',n:'Free the crew of the Marigold',at:[[-8.4,-6.6],[3,6.4],[7.4,-7.2]],who:['mara','finn','odil'],
       gift:[{t:'Mara: “Hold your course!” Your team will be faster in the next fight.',ally:['spdUp',3]},{t:'Finn: “I sewed them blindfolds.” The next pack will miss a lot.',foe:['blind',1]},{t:'Odil: “Sit still, this will sting.” Your team will heal in the next fight.',ally:['regen',3]}]},
     {k:'runner',n:'Keep the horn quiet',alarm:'horn'}],

 /* Lumen Spires: whoever carries something can't run from the light */
 l0:[{k:'sacks',n:'Burn the false song',thing:'song sheet',model:'side-pages',size:1.9,at:[[-5,8],[-8.6,-.8],[-2,-8.4]],to:'fire',where:'in the fire',put:'Burn the song',feed:[.9,.07],by:'atk',why:'They fight in step to it.'},
     {k:'runner',n:'Keep the bell quiet',alarm:'bell',at:[-1.4,-7],pace:4.6,take:'Take the clapper out',off:'The bell can’t ring any more. No one will hear a thing.'}],
 l1:[{k:'sluice',n:'Turn the great lenses away',at:[[3.6,6.2],[-7.6,-5.2]],off:[],feed:[.92,.18],by:'atk',use:'Turn the lens',slip:'The lens swung back. Both have to point away at the same time.',first:'It swings back soon. Run to the other one!',dry:'Both lenses point at the sky. Their glow is gone.',todo:'Turn both lenses at the same time.',next:'The other lens!',end:'Their glow is gone.',why:'The bright light makes them stronger.'},
     {k:'sacks',n:'Bury their prisms',thing:'prism',model:'maze-l-prism',size:1.05,at:[[-4,8],[9.4,-1],[-6.6,-7.4]],to:[-8.6,-2.9],y:.1,where:'in the sand',put:'Bury the prism',feed:[.9,.07],why:'Their light heals and hardens them.'}],
 l4:[{k:'cages',n:'Free the whole choir',at:[[-2,-7],[5.6,5]],who:['lioba','anton'],
       gift:[{t:'Lioba sings the old song. Your team will hit more often where it hurts.',ally:['critUp',3]},{t:'Anton: “They hate a wrong note.” The next pack will hit weaker.',foe:['atkBreak',1]}]},
     {k:'sluice',n:'Stop the great organ',at:[[-9,-1],[5.6,1.4]],off:[],feed:[.94,.1],by:'spd',use:'Close the air valve',slip:'The valve sprang open. Both have to be shut at the same time.',first:'It won’t stay shut for long. Run to the other one!',dry:'The organ runs out of air. They lose the beat.',todo:'Close both air valves at the same time.',next:'The other valve!',end:'The organ is silent.',why:'The music makes them faster.'}],
 l7:[{k:'cages',n:'Free all the lamp keepers',at:[[-9,2],[-3,5],[7,-5]],who:['jonna','aldo','brice'],
       gift:[{t:'Jonna: “Look away now!” The next pack will be blinded.',foe:['blind',1]},{t:'Aldo: “Stand behind my shield.” Your team will take less damage in the next fight.',ally:['defUp',2]},{t:'Brice: “I oiled your blades.” Your team will hit harder in the next fight.',ally:['atkUp',1]}]},
     {k:'sluice',n:'Cover the holy light',at:[[-6,-1],[3.8,-1]],off:[['regen',2]],feed:[.94,0],use:'Pull the cover shut',slip:'The cover slid open. Both have to be shut at the same time.',first:'It won’t stay shut for long. Run to the other one!',dry:'The light is covered. They can’t heal any more.',todo:'Shut both covers at the same time.',next:'The other cover!',end:'The light is covered. They can’t heal.',why:'They heal in this light.'},
     {k:'runner',n:'Keep the bell quiet',alarm:'bell',at:[-3.6,7.2],pace:4.8,take:'Take the clapper out',off:'The bell can’t ring any more. No one will hear a thing.'}],

 /* Hollowmere: the dark. The Hush puts one lamp out after the other */
 d0:[{k:'lights',n:'Light every lamp',feed:[.88,.16],dry:'All of them burn! The shadows shrink, and so do the monsters.',why:'The dark makes them strong.'},
     {k:'sacks',n:'Burn the night mushrooms',thing:'sack of mushrooms',at:[[-3,6],[-6.6,-5.8],[5,-6.6]],to:'fire',where:'in the fire',put:'Burn the mushrooms',feed:[.9,.07],by:'atk',why:'They eat them and see in the dark.'}],
 d2:[{k:'cages',n:'Free the ferry passengers',at:[[0,0],[5,4]],who:['marlo','greta'],
       gift:[{t:'Marlo: “I remember how they fight.” Your team will take less damage in the next fight.',ally:['defUp',2]},{t:'Greta: “I put bog flower in their tea.” The next pack will be drowsy.',foe:['drowsy',2]}]},
     {k:'lights',n:'Light every lamp',feed:[.88,.16],dry:'All of them burn! The shadows shrink, and so do the monsters.',why:'The dark makes them strong.'}],
 d4:[{k:'sacks',n:'Post the lost letters',thing:'bag of letters',at:[[7.6,-5.6],[8,3.6],[-9,.4]],to:[-5.4,9],y:.05,where:'in the letter box',put:'Post the letters',feed:[.88,.06],why:'They eat the words.'},
     {k:'lights',n:'Light every lamp',feed:[.88,.16],dry:'All of them burn! The shadows shrink, and so do the monsters.',why:'The dark makes them strong.'}],
 d7:[{k:'lights',n:'Light three lamps',need:3,feed:[.88,.18],dry:'Three of them burn! The shadows shrink, and so do the monsters.',why:'The dark makes them strong.'},
     {k:'cages',n:'Free the night readers',at:[[-5.6,6.2],[7.4,-2],[-4,-6]],who:['ode','silvan','petra'],
       gift:[{t:'Ode reads aloud. Your team will heal in the next fight.',ally:['regen',3]},{t:'Silvan: “Their armor is hollow. Aim for the gaps.” The next pack will be easier to hurt.',foe:['defBreak',2]},{t:'Petra: “I will carve you some luck.” Your team will hit more often where it hurts.',ally:['critUp',3]}]},
     {k:'sacks',n:'Give back the grave gold',thing:'heap of gold',model:'maze-goldpile',size:.9,at:[[8,8],[6.4,-5],[0,-7.6]],to:[-10,1.6],y:.05,where:'back in the grave',put:'Give the gold back',feed:[.9,.07],by:'atk',why:'The stolen gold gives them power.'}],

 /* Frostfall: fires go out after a while, and on the ridge the wind blows them out */
 s0:[{k:'lights',n:'Light every fire',of:'heat',feed:[.88,.16],dry:'Every fire burns! Their ice armor starts to melt.',why:'The cold hardens them.'},
     {k:'runner',n:'Keep the drum quiet',alarm:'drum',at:[-3,7.4],pace:4.6,take:'Break the drum',off:'The drum is split. No one will hear a thing.'}],
 s1:[{k:'sacks',n:'Melt their ice',thing:'block of ice',model:'iceblocks',size:.5,at:[[-8.4,6],[-7.4,-3],[8,-4]],to:'fire',where:'in the fire',put:'Melt the ice',feed:[.9,.08],by:'def',why:'They make armor from it.'},
     {k:'lights',n:'Light every fire',of:'heat',feed:[.88,.16],dry:'Every fire burns! Their ice armor starts to melt.',why:'The cold hardens them.'}],
 s4:[{k:'cages',n:'Free the lost climbers',at:[[-2.6,2.6],[2.6,-6]],who:['sven','runa'],
       gift:[{t:'Sven: “Snow in their eyes, that always works.” The next pack will miss a lot.',foe:['blind',1]},{t:'Runa shares her hot tea. Your team will be faster in the next fight.',ally:['spdUp',3]}]},
     {k:'lights',n:'Light every fire',of:'heat',feed:[.88,.16],dry:'Every fire burns! Their ice armor starts to melt.',why:'The cold hardens them.'}],
 s7:[{k:'lights',n:'Light every fire',of:'heat',feed:[.88,.18],dry:'Every fire burns! Their ice armor starts to melt.',why:'Cold hardens them. Start after the wind.'},
     {k:'sluice',n:'Silence the wind pipes',at:[[-6,1.2],[7.4,-5.6]],off:[],feed:[.94,.1],by:'spd',use:'Shut the wind pipe',slip:'The pipe blew open. Both have to be shut at the same time.',first:'It won’t stay shut for long. Run to the other one!',dry:'The howling stops. They slow down.',todo:'Shut both wind pipes at the same time.',next:'The other pipe!',end:'The howling has stopped.',why:'The howling drives them on.'},
     {k:'cages',n:'Free the ridge scouts',at:[[-8,-5],[-3,5.6],[4.4,-7]],who:['eskil','liv','torv'],
       gift:[{t:'Eskil: “I know every step up here.” Your team will be faster in the next fight.',ally:['spdUp',3]},{t:'Liv: “I hid their whetstones.” The next pack will hit weaker.',foe:['atkBreak',1]},{t:'Torv lends you his axe grease. Your team will hit harder in the next fight.',ally:['atkUp',1]}]}],

 /* the Grand Archive: moving shelves are in the way */
 a0:[{k:'sacks',n:'Rescue the books',thing:'pile of books',model:'bookheap',size:.5,at:[[-8.2,2],[0,-6.4],[8,1]],to:[-4,7.2],bin:'camp-table',y:.86,where:'on the table',put:'Put the books down',feed:[.88,.06],why:'They tear out the pages and grow.'},
     {k:'sluice',n:'Stop the ink pumps',at:[[-7.6,1.6],[5.4,1.6]],off:[['regen',1]],feed:[.94,0],use:'Shut the ink pump',slip:'The pump started again. Both have to be shut at the same time.',first:'It won’t stay shut for long. Run to the other one!',dry:'No more ink. They can’t heal any more.',todo:'Shut both ink pumps at the same time.',next:'The other pump!',end:'No more ink. They can’t heal.',why:'They heal themselves with ink.'}],
 a1:[{k:'sluice',n:'Close the light shutters',at:[[-8,.4],[8.6,.6]],off:[['bulwark',3]],feed:[.92,0],use:'Close the shutter',slip:'The shutter sprang open. Both have to be shut at the same time.',first:'It won’t stay shut for long. Run to the other one!',dry:'The shutters are closed. Nothing protects them any more.',todo:'Close both shutters at the same time.',next:'The other shutter!',end:'Nothing protects them now.',why:'The light protects them.'},
     {k:'sacks',n:'Save the records',thing:'stack of records',model:'side-pages',size:1.9,at:[[1.6,7],[9.6,1.4],[.4,-8.6]],to:[-9.6,-3.6],y:.9,where:'in the drawers',put:'File the records',feed:[.88,.06],why:'They rub out the names and grow.'}],
 a4:[{k:'cages',n:'Free the bookbinder and the map reader',at:[[.8,3.3],[1.6,-6]],who:['nils','cleo'],
       gift:[{t:'Nils: “Glue on the floor, old trick.” The next pack will be slow.',foe:['slow',2]},{t:'Cleo: “I marked their weak spots.” The next pack will be easier to hurt.',foe:['defBreak',2]}]},
     {k:'sacks',n:'Boil away their ink',thing:'pot of ink',model:'maze-d-inkpot',size:.5,at:[[-8,2.8],[-2.6,-6],[5.8,1.6]],to:'fire',where:'in the fire',put:'Boil the ink away',feed:[.9,.07],by:'atk',why:'They write themselves stronger.'}],
 a7:[{k:'sluice',n:'Let the Sentinel wind down',tip:'Stop both clockworks',at:[[-8,6],[8.6,6]],off:[],feed:[.92,.18],by:'atk',use:'Stop the clockwork',slip:'The clockwork started again. Both have to stand still at the same time.',first:'It won’t stand still for long. Run to the other one!',dry:'The clockwork stands still. The guards lose their power.',todo:'Stop both clockworks at the same time.',next:'The other clockwork!',end:'The clockwork stands still.',why:'The clockwork drives them all.'},
     {k:'cages',n:'Free the copyists',at:[[-10,2],[-1.4,6.8],[8.6,-2]],who:['hugo','selma','abel'],
       gift:[{t:'Hugo: “I copied their battle plan.” Your team will take less damage in the next fight.',ally:['defUp',2]},{t:'Selma: “I crossed out their best lines.” The next pack will hit weaker.',foe:['atkBreak',1]},{t:'Abel: “I have the night tea here.” Your team will heal in the next fight.',ally:['regen',3]}]},
     {k:'sacks',n:'Rescue the last books',thing:'pile of books',model:'bookheap',size:.5,at:[[-9.4,-2.6],[6.6,-8.6],[9.6,3.4]],to:[-1.4,8.8],bin:'camp-table',y:.86,where:'on the table',put:'Put the books down',feed:[.88,.06],why:'They tear out the pages and grow.'}]};
// the packs that walk up and down instead of standing still: from, to
const RL_CAMPWALK={g2:{0:[[-1.1,4.7],[2.2,4.2]]},g7:{2:[[4.6,3.4],[4.6,-1]]}};

const rlGoal=(p,id)=>{const L=RL_GOALS[id];return L?L[(p.clr[id]||0)%L.length]:null};
const rlGoalSt=(p,id)=>{const c=rlCampSt(p,id);return c.g||(c.g={})};
const rlGoalKeys=(p,id)=>Object.keys(rlCampSt(p,id).k).length-Object.keys(rlGoalSt(p,id).out||{}).length;
const rlGoalMany=G=>G.k==='sacks'||G.k==='blast';   // counted one by one
// how much of it is done, 0 to 1
function rlGoalPart(p,id){const G=rlGoal(p,id),g=rlGoalSt(p,id);if(!G)return 0;
  return rlGoalMany(G)?Object.keys(g.in||{}).length/G.at.length:G.k==='sluice'||G.k==='lights'?(g.dry?1:0):G.k==='cages'?Object.keys(g.out||{}).length/G.at.length:g.rang?0:1}
// what the 3D page needs to know
function rlGoalView(p,id){const G=rlGoal(p,id);if(!G)return null;const g=rlGoalSt(p,id);
  return{...G,gift:undefined,who:G.who&&G.who.map(rlFolk),key:id+'/'+(p.clr[id]||0),keys:G.k==='cages'?rlGoalKeys(p,id):0,st:{...g}}}
// one line about it for the panel on the map
const rlGoalTip=(p,id)=>{const G=rlGoal(p,id);if(!G)return'';return G.k==='sacks'?`Carry every ${G.thing} away. ${G.why}`:G.k==='blast'?`Kick a fire barrel into ${G.at.length>1?'every':'the'} ${G.thing}. ${G.why}`:G.k==='lights'?`${G.need?'Three lamps':G.of==='heat'?'All fires':'All lamps'} have to burn at the same time. ${G.why}`:G.k==='sluice'?`${G.todo||'Open both sluices at the same time.'} ${G.why}`:G.k==='cages'?'Every pack you beat leaves a key. Free people help you.':`After a fight one of them runs to the ${G.alarm}. Catch it.`};

// something happened in the camp: 'in' a sack is safe or something has blown up, 'dry' both wheels are turned or every light burns, 'out' a cage opened, 'caught' or 'rang' the runner, 'off' the alarm is gone
function rlCampGoal(id,what,i){const p=P_(),G=p&&rlGoal(p,id);if(!G||!rlCampOpen(p,id))return{ok:false};const g=rlGoalSt(p,id);let msg='';
  if(what==='in'&&rlGoalMany(G)){(g.in||(g.in={}))[i]=1;const n=G.at.length-Object.keys(g.in).length;msg=n?'':'That was the last one. Now they are weaker.'}
  else if(what==='dry'&&(G.k==='sluice'||G.k==='lights')){g.dry=1;msg=G.dry||'The water runs off. They can’t heal any more.'}
  else if(what==='out'&&G.k==='cages'){if((g.out||{})[i])return{ok:false};if(rlGoalKeys(p,id)<1)return{ok:false,msg:'Locked. Beat a pack to get a key.'};
    (g.out||(g.out={}))[i]=1;(g.help||(g.help=[])).push(i);msg=rlPackLeft(p,id).length?G.gift[i].t:RL_CAST[G.who[i]].n+' is free and thanks you.'}
  else if(G.k==='runner'){if(what==='off')g.off=1;else if(what==='rang')g.rang=1;delete g.run}
  else return{ok:false};
  rlSave(ui.sId);
  if(what==='out'&&rlCampSt(p,id).wild&&!rlPackLeft(p,id).length&&!rlCampWon(id))return{ok:true};
  if(what!=='rang'&&what!=='caught')rl3dPush();   // the page has done those two itself, and a push would quiet the horn again
  return{ok:true,msg,ms:4200}}

// a fight begins: what the goal does to both sides
function rlGoalFight(p,id,packs,team){const G=rlGoal(p,id);if(!G)return;const g=rlGoalSt(p,id),each=f=>packs.forEach(w=>w.forEach(f)),fx=(u,f)=>{u.fx0=[...(u.fx0||[]),f.slice()]};
  if(G.feed){const[a,b]=G.feed,k=a+b*(rlGoalMany(G)?G.at.length-Object.keys(g.in||{}).length:g.dry?0:1),by=G.by||'hp';each(u=>{u.stats={...u.stats,[by]:by==='hp'?Math.round(u.stats.hp*k):rlR1(u.stats[by]*k)}})}
  if(G.k==='sluice'&&!g.dry)each(u=>(G.off||[['regen',2]]).forEach(f=>fx(u,f)));
  if(G.k==='cages'){if(G.brace)each(u=>{u.stats={...u.stats,hp:Math.round(u.stats.hp*G.brace),atk:rlR1(u.stats.atk*G.brace)}});for(const i of g.help||[]){const q=G.gift[i];if(q.ally)team.forEach(u=>fx(u,q.ally));if(q.foe)each(u=>fx(u,q.foe))}delete g.help}}
// a pack is beaten: with the runner's goal one of them gets away, unless it was the last pack
function rlGoalWon(p,id,packs){const G=rlGoal(p,id),g=G&&rlGoalSt(p,id);if(G&&G.k==='runner'&&!g.off&&rlPackLeft(p,id).length&&packs.length===1)g.run=packs[0]+1}
const rlGoalLost=(p,id)=>{if(RL_GOALS[id])delete rlGoalSt(p,id).run};
// why the camp isn't won yet, or ''. Without the 3D world there are no cages to open, so there it never stops anyone
const rlGoalStop=(p,id)=>{const G=rlGoal(p,id);return G&&G.k==='cages'&&rlGoalPart(p,id)<1&&rl3dOn()?'Open the other cages first. Nobody is left behind.':''};
// what the goal adds to the camp chest, and the line about it
function rlGoalPay(p,id,lv){const G=rlGoal(p,id),k=G?rlGoalPart(p,id):0;if(!k)return null;return{s:k===1?G.n+': done!':G.n+': '+Math.round(k*G.at.length)+' of '+G.at.length,rw:{gold:rlGoldAt(id,(200+lv*50)*k),...(k===1&&id[0]!=='g'?{tomes:1}:{})}}}
// a camp that fills up again grows with the team, a level behind it
const rlWildUp=(p,id,lv)=>RL_GOALS[id]&&rlCampSt(p,id).wild?Math.max(0,rlTeamLv(p)-1-lv):0;
