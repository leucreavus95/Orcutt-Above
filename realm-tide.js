"use strict";
/* ================================================================
   REALM STORY, THIRD REGION: Tidecrest Coast. Its people, camps,
   quests, the Abyss Grotto labyrinth and the Leviathan. The
   machinery is in realm-story.js; this file adds to its lists.
   realm-campart.js and realm-mazetide.js draw the places.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  nerys:{n:'Nerys',r:'Harbour master',eq:{skin:2,hair:10,hairc:6,eyes:1,face:1,brows:2,nose:1,head:'head-none',acc:'acc-none',top:'top-denim'}},
  pip:{n:'Pip',r:'Lookout of the Marigold',eq:{skin:4,hair:5,hairc:2,eyes:2,face:0,brows:1,nose:0,head:'head-none',acc:'acc-none',top:'top-tee'}},
  oona:{n:'Oona',r:'Bell diver',eq:{skin:5,hair:9,hairc:0,eyes:0,face:3,brows:0,nose:2,head:'head-none',acc:'acc-none',top:'top-tee'}},
  cook:{n:'Barnaby',r:'Ship’s cook',eq:{skin:1,hair:2,hairc:8,eyes:1,face:2,brows:3,nose:3,head:'head-none',acc:'acc-none',top:'top-overalls'}},
  ivo:{n:'Captain Ivo',r:'Captain of the Marigold',eq:{skin:3,hair:4,hairc:9,eyes:2,face:1,brows:3,nose:2,head:'head-none',acc:'acc-none',top:'top-denim'}},
  silas:{n:'Silas',r:'Old ferryman',eq:{skin:2,hair:3,hairc:9,eyes:0,face:2,brows:2,nose:3,head:'head-none',acc:'acc-none',top:'top-overalls'}}});
Object.assign(RL_TALK,{
 wreck:[['pip','You broke the camp? All of it? I was the lookout of… of… It was painted on the side of the ship. I painted it myself.'],['dot','There is nothing painted on the side.'],['pip','A bell rang under the water. Then nobody on board could say where we were sailing to. Please tell Nerys, at Saltwind Docks. She writes down every ship.']],
 nerys:[['nerys','Eleven ships, Keeper. They sailed out, the bell rang under the sea, and they never came in. In my harbour book their names have turned white.'],['nerys','The Leviathan used to bring ships home. When the deep bell rang, he came up and showed them the way. That was the story.'],['dot','And now the story is gone.'],['nerys','Now the bell rings, he comes up, and he does not know why. So he takes the ship. Oona dives for that bell. She went to the Coral Shallows and did not come back.'],['nerys','One thing before you go. The camps on this coast stand in the sea. Cross the low ground when the tide is out. The crabs sleep then, too.']],
 reef:[['oona','Never cage a diver. We can hold our breath longer than you can stay awake.'],['oona','I found the deep bell. It hangs in the Abyss Grotto, but its clapper and its rope are gone. What rings at night is only the current pushing it.'],['oona','Rung properly, it would call the Leviathan up, belly first, the way it used to. The cook of the Marigold knows who has the key. They took him into the Kelp Maze.']],
 kelp:[['cook','I cooked for them for nine days. Seaweed soup. Seaweed bread. They never once said thank you.'],['cook','Our captain has the key. He swallowed… no, he hid it in his boot. They have him on Stormcaller Reef, where the lightning comes down.'],['dot','Which ship were you on?'],['cook','The Marigold. Ha! I said it! It came back to me while I was peeling kelp.']],
 storm:[['ivo','Nine days on a rock, and not one of them asked what was in my boot.'],['ivo','Here. The old bell makers gave this key to the first captain of the Marigold. I was going to give it back to them. I think that is where we were sailing to.'],['dot','You remembered!'],['ivo','Most of it. There was a passenger, too. I cannot see a face.']],
 grotto:[['oona','You hung the clapper and the rope? Then listen. That is what it is supposed to sound like.'],['dot','It sounds like somebody calling you for dinner.'],['oona','It does, doesn’t it? Take the hand bell that hung beside it. Same metal, same voice. When he dives, ring it, and he has to come up.']],
 levi:[['nerys','There they are! Eleven sails. He is swimming in front of them, Keeper. He is bringing them in.'],['odette','The third chapter, The Whale Who Carried a Lantern. No, wait. The Leviathan Who Brought Them Home. It keeps changing its mind, but the words are staying.'],['jory','I read the end. It stops one line early, like mine. A passenger steps off the last ship, and then nothing.'],['dot','How big is the hole?'],['odette','Your size, Dot. It is always your size.']],
 lost:[['silas','I row people across. Forty years, and I never forgot a face. Then one evening I had a passenger, and in the middle of the bay the seat was empty.'],['silas','Five things were left in my boat. The tide took them one by one. When the sea draws back, you can see them shine in the sand. Would you bring them to me?'],['silas','The first one went down by the Sunken Bell.']],
 lostall:[['silas','A boot. A ribbon. A tin whistle. A lunch box. And a library card, with the name rubbed out.'],['dot','That boot would fit me.'],['silas','So would the ribbon, little one. I am sure it is only chance.'],['dot','…'],['silas','Take this, Keeper. I kept it for the passenger. I think they would want you to have it.']],
 bells:[['nerys','The bells sound right again. The fishing boats came straight in through the fog, all of them.'],['nerys','I had these put by for a captain. You have earned the first choice.']]});

/* ---------- monster camps ----------
   pools: low ground that the tide covers, [x,z,radius] in the camp's own metres. It can be crossed at low tide only.
   nap: the tide at which a pack sleeps. Crabs dig in at low tide; things that hate water crawl under a roof at high tide. */
Object.assign(RL_CAMPS,{
 t0:{r:12,cost:4,goal:'Free Pip, the lookout',who:'pip',tower:0,pools:[[-5.4,.9,1.8],[-2.7,.4,1.8],[0,.9,1.8],[2.7,.4,1.8],[5.4,.9,1.8]],packs:[
   {n:'Gate guards',at:[.8,5.8],face:0,nap:'low',lv:8,m:[['crab','water'],['slime','water'],['crab','water']]},
   {n:'Campfire crew',at:[-3,-3.6],face:80,nap:'high',lv:8,m:[['crab','fire'],['slime','water'],['wisp','water']]},
   {n:'Wreckers',at:[2.7,-5.4],face:-20,lv:9,m:[['wisp','water'],['crab','water'],['slime','water']]}]},
 t2:{r:12.5,cost:4,goal:'Free Oona, the bell diver',who:'oona',tower:1,pools:[[0,-1.6,3],[-3.3,-.4,2.1],[3.3,-.4,2.1],[5.6,.7,1.7],[-5.5,.9,1.7]],packs:[
   {n:'Gate guards',at:[-.8,6.2],face:0,nap:'low',lv:9,m:[['crab','water'],['wisp','water'],['crab','water']]},
   {n:'Campfire crew',at:[7,-6],face:-20,nap:'high',lv:9,m:[['crab','fire'],['slime','water'],['crab','fire'],['wisp','water']]},
   {n:'The captain',at:[-6.4,-4.2],face:30,lv:10,cap:'Captain Pinchworth',m:[['crab','water'],['wisp','water'],['slime','water']]}]},
 t4:{r:13,cost:4,goal:'Free Barnaby, the ship’s cook',who:'cook',tower:1,pools:[[6.4,4.2,2.9],[9.4,3.6,2],[-6.5,-2.8,2.9],[-9.3,-2.8,1.9]],packs:[
   {n:'Gate guards',at:[-3.4,7.4],face:60,nap:'low',lv:10,m:[['crab','water'],['specter','water'],['crab','water']]},
   {n:'Campfire crew',at:[1.4,.8],face:80,nap:'high',lv:10,m:[['wisp','water'],['slime','water'],['wisp','water'],['crab','fire']]},
   {n:'The captain',at:[-.6,-7],face:-40,lv:10,cap:'Old Mother Tangle',m:[['specter','water'],['slime','water'],['wisp','water']]}]},
 t7:{r:14,cost:6,goal:'Free the captain and take his key',who:'ivo',tower:1,pools:Array.from({length:12},(_,i)=>[Math.sin(i*Math.PI/6)*5.9,-2.4+Math.cos(i*Math.PI/6)*5.9,1.65]),packs:[
   {n:'Gate guards',at:[-1.8,8],face:0,nap:'low',lv:10,m:[['crab','water'],['drake','water'],['crab','water']]},
   {n:'Campfire crew',at:[9.3,-4.2],face:15,nap:'high',lv:9,m:[['slime','water'],['crab','fire'],['wisp','water'],['slime','water']]},
   {n:'Storm callers',at:[-10.2,-1.6],face:60,lv:11,m:[['specter','water'],['wisp','water'],['drake','water']]},
   {n:'The captain',at:[0,-1.2],face:0,lv:11,cap:'Stormcaller Ness',m:[['drake','water'],['specter','water'],['wisp','water']]}]}});

/* ---------- the Abyss Grotto ----------
   The sea stands at one of three marks in the whole grotto, and each way between the rooms can only be crossed at its own mark. Two
   wheels move it, in two different rooms. From the start it takes fourteen moves to have both the rope and the clapper beside
   the bell, and there is a way back from everywhere (both checked by trying every state). */
const RL_TIDEWAY=[['flood','drain',2],['drain','bell',1],['bell','clap',1],['fire','rope',0],['rope','drain',0]];
// the hall of currents: . is a stone to stand on, a letter is water that runs right, left, up or down. The shortest way takes 12 jumps.
const RL_DRIFT=['.r..dl.ll','.drudu..l','.rdll.u..','..lr.dlr.','.lddl.lll','.dr.urd.l','..ul...ul'];
function rlGrottoNew(o){return{v:2,k:{},hp:{},seen:{in:1},tide:1,heavy:Math.floor(Math.random()*9),pan:[[],[]],log:[],tilt:0,...o}}
RL_MAZE.t6={n:'Abyss Grotto',cost:6,lv:12,key:'key3',locked:'The captain of the Marigold has the key, up at Stormcaller Reef.',make:rlGrottoNew,
  intro:'Thirteen rooms under the sea, currents that carry you off, and three water levels that open different ways. Two more rooms are secret.',
  notes:()=>['The current decides where you go. You decide where you step in.','Nine pearls look the same. One of them is heavier, and only that one sings. The scale is old. It weighs twice, no more.','Every way through the grotto carries rings on its posts. Count them. It can be crossed only when the sea stands at that mark.'],
  rooms:{in:{c:0,r:0,n:'The sea gate'},store:{c:-1,r:0,n:'The lost boats'},drift:{c:1,r:0,n:'Hall of currents'},guard:{c:3,r:0,n:'Guard room'},scale:{c:3,r:1,n:'The nine pearls'},fire:{c:2,r:1,n:'A dry cave'},flood:{c:0,r:1,n:'The flood wheel'},
    drain:{c:0,r:2,n:'The drain wheel'},rope:{c:2,r:2,n:'The rope maker’s'},chest:{c:3,r:2,n:'Treasure'},bell:{c:0,r:3,n:'The deep bell'},clap:{c:1,r:3,n:'The bell foundry'},gate:{c:-1,r:3,n:'Gate keepers'},warden:{c:-1,r:4,n:'The drowned choir'},nook:{c:1,r:9,n:'Secret: behind the foundry'},under:{c:-1,r:9,n:'Secret: under the boats'}},
  links:[['in','drift'],['in','store'],['in','flood'],['drift','guard'],['guard','scale','pk_guard'],['scale','fire','calm'],['fire','flood'],['scale','chest','ask'],['fire','rope'],['rope','drain'],['flood','drain'],['drain','bell'],['bell','clap'],['store','under'],['clap','nook','crack'],['bell','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping crabs',lv:11,sleep:1,m:[['crab','water'],['crab','fire'],['crab','water']]},guard:{n:'Grotto guards',lv:11,m:[['crab','water'],['drake','water'],['wisp','water']]},
    rope:{n:'The net menders',lv:11,who:'net menders',m:[['specter','water'],['slime','water'],['wisp','water']]},clap:{n:'The bell thieves',lv:11,who:'bell thieves',m:[['drake','water'],['crab','fire'],['slime','water']]},
    gate:{n:'Gate keepers',lv:12,m:[['specter','water'],['drake','water'],['crab','water']]},warden:{n:'The Choirmaster',lv:13,boss:1,m:[['specter','water'],['wisp','water'],['slime','water']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}},mark=v=>['one','two','three'][v];
    if(act==='verse'){z['v'+arg]=1;return{...quiet('“'+RL_MAZE.t6.notes(z)[arg]+'”'),ms:7000}}
    if(act==='swept'){z.swept=(z.swept||0)+1;rlSave(ui.sId);return{ok:true,msg:z.swept===1?'The current takes you! Look at the foam before you step in. It shows which way each stretch runs.':z.swept===12?'Dot whispers: “Start at the door you want to reach, and work backward.”':''}}
    if(act==='still'){if(z.still)return{ok:false};z.still=1;return done('You push the old sluice shut. Behind you, the currents fall still.')}
    if(act==='pearl'){if(z.calm)return{ok:false};const[l,r]=z.pan;
      if(z.log.length>1){if(arg===z.heavy){z.calm=1;z.pan=[[],[]];z.tilt=0;return done('The pearl sings in your hand. The bars rise, and far away two wheels break free of their rust.')}
        z.heavy=Math.floor(Math.random()*9);z.log=[];z.tilt=0;z.wrong=(z.wrong||0)+1;hurt(.08);return done('It stays silent. A cold wave runs through the room, and the pearls change places. '+(z.wrong>1?'Dot whispers: “Weigh three against three. Whatever happens, only three are left.”':'You can weigh twice again.'))}
      for(const q of z.pan)if(q.includes(arg)){q.splice(q.indexOf(arg),1);z.tilt=0;return quiet('')}
      z.tilt=0;(l.length<=r.length?l:r).push(arg);return quiet('')}
    if(act==='weigh'){if(z.calm||z.log.length>1)return{ok:false,msg:z.calm?'':'The scale has weighed twice. Now choose a pearl.'};const[l,r]=z.pan;if(!l.length||l.length!==r.length)return{ok:false,msg:'Put the same number of pearls on both sides.'};
      z.tilt=l.includes(z.heavy)?-1:r.includes(z.heavy)?1:0;z.log.push([l,r,z.tilt]);z.pan=[[],[]];return quiet((z.tilt<0?'The left side sinks.':z.tilt>0?'The right side sinks.':'Both sides stay level.')+(z.log.length>1?' The scale locks. Now take the heavy pearl.':' You can weigh once more.'))}
    if(act==='wheel'){if(!z.calm)return{ok:false,msg:'The wheel is stuck fast. Something has to sing it loose.'};const v=z.tide+arg;if(v<0||v>2)return{ok:false,msg:v<0?'The sea is as low as it goes.':'The sea is as high as it goes.'};z.tide=v;z.turns=(z.turns||0)+1;
      return quiet('The sea '+(arg>0?'rises':'sinks')+' to mark '+mark(v)+'.'+(z.turns===14&&!z.rope?' Dot whispers: “The drain wheel can only go down. So come to it with the sea up.”':''))}
    if(act==='rope'||act==='clap'){if(z[act]||!z.k[act])return{ok:false};z[act]=1;return done((act==='rope'?'You found the bell rope, thick as your arm. ':'You found the clapper of the deep bell. ')+(z.rope&&z.clap?'Now you have everything the bell needs.':act==='rope'?'The bell still needs its clapper.':'The bell still needs its rope.'))}
    if(act==='ring'||act==='lock'){if(z.open)return{ok:false};if(!z.rope||!z.clap)return{ok:false,msg:act==='lock'?'No keyhole. The bars have ears carved into them. They are waiting to hear something.':z.rope||z.clap?'It still needs its '+(z.rope?'clapper':'rope')+'.':'A bell as big as a boat, with no clapper and no rope.'};
      if(act==='lock')return{ok:false,msg:'The bars are listening. Hang the clapper and the rope, and ring the bell.'};z.open=1;return done('The deep bell rings, and the whole sea seems to hold still. The bars lift.')}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('Behind the bubbles there is air. A secret room!')}
    if(act==='loot'&&(arg==='nook'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:1800*(t+1),find:['t',3]}:arg==='nook'?{gems:first?50:10,tomes:2}:{core:['t',1],gems:first?40:10};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='nook'?'Behind the foundry':'Under the boats',s:arg==='nook'?'Cast into a small cracked bell: “For the one who was left out.”':arg==='under'?'A passenger list. The last name is only a hole in the paper.':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_DOCKS={nerys:[119.4,826.1],silas:[233.3,845.6]};   // where they stand in Saltwind Docks
RL_MAIN.push(
 {id:'wreck',node:'t0',n:'A Ship Without a Name',d:'A ship lies wrecked on Shoreline Trail, and monsters camp inside it. Free whoever is left. Cross the low ground when the tide is out.',rw:{xp:200,gold:2500,gems:40},pick:'t1',scene:'wreck'},
 {id:'nerys',talk:'nerys',at:'t1',xy:RL_DOCKS.nerys,n:'Eleven White Lines',d:'Find Nerys, the harbour master, in Saltwind Docks.',rw:{xp:120,gems:30,tomes:1},scene:'nerys'},
 {id:'reef',node:'t2',n:'The Bell Diver',d:'Oona went diving for the deep bell and was caught in the Coral Shallows. Free her.',rw:{xp:260,gold:3000,tomes:2,find:['t',8]},scene:'reef'},
 {id:'kelp',node:'t4',n:'Seaweed Soup',d:'The cook of the lost ship is held in the Kelp Maze. He knows who has the key to the Abyss Grotto.',rw:{xp:300,gold:3500,tomes:2},pick:'t2',scene:'kelp'},
 {id:'storm',node:'t7',n:'What Was in His Boot',d:'Captain Ivo is held on Stormcaller Reef, on a rock the sea closes in. Free him and get the key.',rw:{xp:360,gems:70,tomes:2},flag:'key3',item:'Key to the Abyss Grotto',scene:'storm'},
 {id:'grotto',node:'t6',n:'Into the Abyss Grotto',d:'The deep bell hangs in the Abyss Grotto without its clapper and its rope. Make it ring, and the Leviathan has to listen.',rw:{xp:420,gems:80,essence:['any',20],core:['t',1],find:['t',7]},flag:'bell',item:'The Deep Hand Bell',scene:'grotto'},
 {id:'levi',node:'t8',n:'The Third Chapter',d:'The Leviathan has forgotten that he used to bring ships home. Save your strongest skills for when he comes up.',rw:{xp:450,gems:200,gold:8000,core:['t',2]},pick:'t3',flag:'ch3',item:'Lost chapter 3: The Leviathan Who Brought Them Home',scene:'levi'});
RL_STORYITEMS.push(['key3','Key to the Abyss Grotto'],['bell','The Deep Hand Bell'],['ch3','Lost chapter 3 of 7']);
Object.assign(RL_PICKS,{t1:{r:'rare',o:[[9,'cr','saltworn'],[7,'hp','saltworn'],[11,'spd','saltworn']]},t2:{r:'rare',o:[[1,'spd','saltworn'],[0,'cr','saltworn'],[5,'hpP','saltworn']]},t3:{r:'rare',o:[[10,'hpP','saltworn'],[6,'atk','saltworn'],[8,'def','saltworn']]},
  shell:{r:'rare',o:[[3,'cr','saltworn'],[3,'atkP','saltworn'],[3,'hpP','saltworn']]},bells:{r:'rare',o:[[11,'spd','saltworn'],[2,'res','saltworn'],[4,'acc','saltworn']]}});

/* ---------- side quests ----------
   The Last Passenger: five things in the sand, each near a place its clue names, and only there at low tide.
   Bell Weather: four harbour bells to ring in an order the harbour master half remembers. A wrong try mixes the order again. */
const RL_LOST=[['t3','a small boot','The first one went down by the Sunken Bell.',[9,7]],['t2','a red ribbon','The boot is wet inside. A bit of coral is stuck to the sole. The next one must be near the Coral Shallows.',[-13,6]],
  ['t5','a tin whistle','The ribbon smells of incense. Somebody stopped to pray. Look near the Tide Shrine.',[9,-8]],['t7','a lunch box','The whistle is scorched, as if lightning had struck it. Look near Stormcaller Reef.',[-9,9]],
  ['t0','a library card','In the lunch box lies a map with one line on it: the trail along the shore. Look near Shoreline Trail.',[-7,-5.5]]];
const RL_BELLS=[['red','#c8423a',[-8,6]],['green','#3f9a5a',[8,7]],['white','#e8e4d6',[14.5,-5.5]],['black','#3a3d46',[-5.5,-5.5]]];
const rlOff=(id,[x,z])=>[RL_N[id].x+x/.18,RL_N[id].y+z/.18];
const rlBellNew=()=>RL_BELLS.map(b=>[Math.random(),b[0]]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
const rlBellRhyme=([a,b,c,d])=>`The ${d} bell comes last, when the boats are in. The ${b} bell answers the ${a} one, never the other way round. The ${c} bell keeps quiet until the ${b} one has rung.`;
Object.assign(RL_SIDE,{
 lost:{n:'The Last Passenger',d:['Silas, the old ferryman, is looking at the water in Saltwind Docks. Ask him what he lost.','Find what the tide took. Things shine in the sand only when the tide is out.'],at:'t1',rw:{xp:200,gems:50},pick:'shell',open:(p,st)=>!!st.flags.met_nerys},
 bells:{n:'Bell Weather',d:['The four harbour bells near the Sunken Bell ring in the wrong order, and boats get lost in the fog. Ask Nerys.','Ring the four bells near the Sunken Bell in the right order.'],at:'t3',rw:{xp:200,gold:3000,tomes:1},pick:'bells',open:(p,st)=>!!p.clr.t2&&!!st.flags.met_nerys}});
// the clue so far, so nobody has to remember it: in the journal, and in the corner while the quest is followed (realm-lesson.js)
function rlTideClues(p){const st=rlSt(p),L=st.side.lost,B=st.side.bells;
  RL_SIDE.lost.d[1]='Things shine in the sand only when the tide is out. '+(L&&L.s?(RL_LOST[L.n||0]||['','','You have all five. Bring them to Silas.'])[2]:'');RL_SIDE.bells.d[1]='Ring the four bells near the Sunken Bell in the right order. '+(B&&B.o?rlBellRhyme(B.o):'')}
const _rlQuestViewT=rlQuestView;
rlQuestView=function(s,p){rlTideClues(p);return _rlQuestViewT(s,p)};
RL_SPOTS.push((p,st,add)=>{if(!rlRegOpen(p,'t'))return;const M=rlMainNow(st),N=k=>({svg:rl3dSvg('c-'+k,()=>rlCastSVG(k)),label:RL_CAST[k].n}),L=st.side.lost||{},B=st.side.bells||{};
  add('nerys',RL_DOCKS.nerys,'npc',{...N('nerys'),hot:!!(M&&M.talk==='nerys')||rlSideOpen(p,'bells')&&!B.s});
  add('silas',RL_DOCKS.silas,'npc',{...N('silas'),hot:rlSideOpen(p,'lost')&&(!L.s||(L.n||0)>=RL_LOST.length)});
  if(L.s&&!L.done&&(L.n||0)<RL_LOST.length){const q=RL_LOST[L.n||0];add('lost'+(L.n||0),rlOff(q[0],q[3]),'glint',{})}
  if(rlSideOpen(p,'bells')&&B.s)RL_BELLS.forEach(([k,c,at])=>add('bell-'+k,rlOff('t3',at),'bell',{color:c,name:k,on:(B.r||[]).includes(k)?1:0}))});
RL_TOUCH.nerys=(p,st)=>{const M=rlMainNow(st),B=st.side.bells||(st.side.bells={});
  if(M&&M.talk==='nerys'){st.flags.met_nerys=1;rlStoryTick(p)}
  else if(rlSideOpen(p,'bells')){if(!B.s){B.s=1;B.o=rlBellNew();B.r=[]}rlScene({talk:[['nerys','Four bells stand around the Sunken Bell. Rung in the right order, they lead boats home through the fog. My mother taught me the rhyme, but not the order.'],['nerys',rlBellRhyme(B.o)]]})}
  else rlScene({talk:[['nerys',M&&M.id==='nerys'?'':!p.clr.t0?'You came the long way round. There is still a camp in that wreck on Shoreline Trail.':p.clr.t8?'Every line in my book is black again. All but one. I think a passenger is missing.':RL_N[rlMainAt(M||{})]&&rlMainAt(M)[0]==='t'?M.d:'Eleven ships are still out there, Keeper. We are not finished here.']]});
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_TOUCH.silas=(p,st)=>{const L=st.side.lost||(st.side.lost={});
  if(!rlSideOpen(p,'lost'))rlScene({talk:[['silas',L.done?'The seat in my boat is still empty. But it does not feel empty any more.':'The sea is keeping something back today.']]});
  else if(!L.s){L.s=1;L.n=0;rlScene('lost')}
  else if(L.n>=RL_LOST.length){L.done=1;rlScene('lostall',{end:()=>{rlSidePay(p,'lost');rlSave(ui.sId);rl3dPush()}})}
  else rlScene({talk:[['silas',RL_LOST[L.n][2]+' Wait for the tide to go out.']]});
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_LOST.forEach(([,what],i)=>RL_TOUCH['lost'+i]=(p,st)=>{const L=st.side.lost;if(!L||!L.s||L.n!==i)return{ok:false};L.n++;rlSave(ui.sId);rl3dPush();const q=RL_LOST[L.n];return{ok:false,ms:7000,msg:`You found ${what}. ${q?q[2]:'That is all five. Bring them to Silas.'}`}});
RL_BELLS.forEach(([k])=>RL_TOUCH['bell-'+k]=(p,st)=>{const B=st.side.bells;if(!B||!B.s||B.done||B.r.includes(k))return{ok:false};B.r.push(k);let msg='The '+k+' bell rings out over the water.';
  if(B.r.length===4){if(B.r.every((x,i)=>x===B.o[i])){B.done=1;rlScene('bells',{end:()=>{rlSidePay(p,'bells');rlSave(ui.sId);rl3dPush()}});rlSceneShow()}
    else{B.r=[];B.o=rlBellNew();msg='Wrong order. Fog rolls in, and the bells mix up their voices. The rhyme has changed: '+rlBellRhyme(B.o)}}
  rlSave(ui.sId);rl3dPush();return{ok:false,msg,ms:B.r.length?2600:9000}});

/* ---------- the Leviathan ----------
   He bites twice, dives, and comes up under the whole team. Under water hits hardly hurt him. The Deep Hand Bell calls him up after
   one turn, belly first; without it he stays down for two, comes up with his scales closed, and hits much harder. */
RL_FX.dive={n:'Dived',buff:1,c:'#58b8d8',g:'≈',d:'Under water: hits do almost nothing until it comes up'};
if(typeof RL_FXG!=='undefined')RL_FXG.dive='dew';
const RL_LEVI_SK=[rlSk('Riptide Bite',{m:3.3,fx:[['soak',2,40]]}),rlSk('Dive',{cd:0,tg:'self',fx:[]}),rlSk('Rising Tide',{cd:0,tg:'eA',m:2.6,fx:[['slow',2,40]]})],RL_LEVI={hp:1,atk:.95,under:.12,cold:4.6};
const _rlEncT=rlEncounter;
rlEncounter=function(id,o){if(id!=='t8')return _rlEncT(id,o);const p=typeof P_==='function'?P_():null,up=rlUp(p,'t'),n=RL_N.t8,was=n.lv;n.lv=was+up;let enc;try{enc=_rlEncT(id,o)}finally{n.lv=was}
  const boss=enc.waves[1].find(u=>u.boss);boss.deep={bell:!p||!!rlSt(p).flags.bell,n:0,under:0};boss.sk=boss.deep.bell?RL_LEVI_SK:[...RL_LEVI_SK.slice(0,2),{...RL_LEVI_SK[2],m:RL_LEVI.cold}];boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_LEVI.hp),atk:rlR1(boss.stats.atk*RL_LEVI.atk)};
  const small=(id,d)=>rlMonUnit(id,'water',enc.lv-d);enc.waves=[[small('crab',2),small('slime',2),small('specter',3)],[small('crab',4),boss,small('wisp',4)]];return rlHardBoss(id,enc)};
const _rlAIT=rlAI;
rlAI=function(B,u){const D=u.deep;if(!D)return _rlAIT(B,u);const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0],off=(...k)=>{u.fx=u.fx.filter(f=>!k.includes(f.k))};
  if(D.under>1){D.under--;u.fx.push({k:'windup',t:9});return{i:1,warn:'Rising Tide'}}
  if(D.under===1){D.under=0;D.n=0;D.up=1;off('dive','windup');return{i:2}}
  if(++D.n>2)return{i:1,warn:'Rising Tide'};
  return{i:0,tid:low&&low.uid,...(D.n===2?{warn:'Dive'}:{})}};
const _rlActT=rlAct;
rlAct=function(B,u,i,tid,power){const ev=_rlActT(B,u,i,tid,power),D=u.deep;if(!D||!u.alive)return ev;
  if(i===1&&!D.under){D.under=D.bell?1:2;u.fx=u.fx.filter(f=>!['dive','windup','defBreak'].includes(f.k));u.fx.push({k:'dive',t:9},...(D.under===1?[{k:'windup',t:9}]:[]));ev.push({k:'fx',u:u.uid,f:'dive'})}
  if(i===2&&D.up){D.up=0;if(D.bell){u.fx.push({k:'defBreak',t:2});ev.push({k:'fx',u:u.uid,f:'defBreak'})}}return ev};
const _rlDamageT=rlDamage;
rlDamage=function(B,u,amt,ev,o){return _rlDamageT(B,u,u.deep&&u.deep.under?amt*RL_LEVI.under:amt,ev,o)};
RL_HINTS.t8=st=>st.flags.bell?'He dives after every second bite. Your bell calls him up belly first, so save your strongest skills for that moment.':'He dives, and nothing hurts him down there. The deep bell in the Abyss Grotto would call him up sooner, belly first.';
RL_HINTS.fight_t8=B=>{const u=B.side[1].find(x=>x.deep&&x.alive);return!u?'':u.deep.under?'He is under water. Shield, heal and get ready. Do not waste a big skill now.':rlHas(u,'defBreak')?'He is up, and his belly is open. Hit him with everything!':''};
