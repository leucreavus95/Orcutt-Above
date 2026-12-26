"use strict";
/* ================================================================
   REALM STORY, SIXTH REGION: Frostfall Heights. Its people, camps,
   quests, the Glacier Vault labyrinth and Frostfang the Snowbound. The
   machinery is in realm-story.js; this file adds to its lists.
   realm-campart.js and realm-mazefrost.js draw the places,
   realm-cold.js draws the cold.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  halla:{n:'Halla',r:'Warden of the pass',g:'f'},
  sanna:{n:'Sanna',r:'Keeper of the hearth',g:'f'},
  kaspar:{n:'Kaspar',r:'Ice cutter',g:'m'},
  bruni:{n:'Bruni',r:'Mountain guide',g:'f'},
  ylva:{n:'Ylva',r:'Listener of the glacier',g:'f'},
  oda:{n:'Oda',r:'Climber',g:'f'},
  tove:{n:'Tove',r:'Climber',g:'f'},
  emil:{n:'Emil',r:'Climber',g:'m'},
  rasmus:{n:'Rasmus',r:'Leader of the patrol',g:'m'}});
Object.assign(RL_TALK,{
 halla:[['halla','Oh! Out here it works. In the camp every word I shouted fell on the ground and broke.'],['halla','It is the cold on the Heights. You open your mouth, the word freezes, and it drops into the snow before anyone can hear it.'],['dot','So nobody has said anything all winter?'],['halla','They have said plenty. Nobody has heard it. Go to Hearthfrost. One great fire there, and next to it you can still have a talk.']],
 sanna:[['sanna','Closer to the fire, please. Closer. … There, now I can hear you.'],['sanna','At night something flies over the roofs and picks our words out of the snow. All of them. It carries them up the mountain.'],['dot','What does it want with them?'],['sanna','Kaspar thinks he knows. He cuts ice for the whole village, and he has seen what is in it. They have him at Icicle Hollow.'],['sanna','Listen now. In those camps the cold gets into your bones. Light the fire bowls and get warm. The monsters like a fire, too. They will walk right up to it and turn their backs on you.']],
 kaspar:[['kaspar','I cut a block last month, as clear as glass. In the middle of it was the word “sorry”. Somebody said that, and it never arrived.'],['kaspar','He keeps them in the Glacier Vault. Frostfang. He sleeps on top of our words the way other dragons sleep on gold.'],['dot','Can we just ask him to give them back?'],['kaspar','Ask him in what? It would freeze. Find Bruni, she knows the way up. She went looking for her patrol on the Snowdrift Trail, and then the storm came.']],
 bruni:[['bruni','I can’t feel my nose. Is it still there? Good.'],['bruni','You want to go to the Vault? The door is locked, and Ylva has the key. She lives up there and puts her ear on the ice. She says she can hear people talking in it.'],['jory','She can. I heard one, too.'],['dot','Jory! What did it say?'],['jory','My name. Somebody said it a long time ago, and stopped in the middle of the sentence. … Never mind. Howling Ridge is that way. Watch out for the wind, it blows out the fires.']],
 ylva:[['ylva','Shh. … He has turned over. He turns over every hour. You have some time.'],['ylva','Here is the key to the Glacier Vault. Inside, fire and ice share the same water. Thaw one wall, and you may flood another.'],['ylva','At the very bottom there is an ember. It has burned under the ice since before there was a mountain. Carry it with you, and nobody on your team stays frozen while somebody else knows the answer.'],['dot','Is he a bad dragon?'],['ylva','He is a dragon that nobody has spoken to in a hundred years. I don’t know what that is called.']],
 glacier:[['dot','It’s tiny! And it is so warm that my feet are drying.'],['ylva','The First Ember. When somebody on your team gives a right answer, it thaws everyone a little.'],['ylva','Frostfang’s breath makes your champions stiffer every time. Two breaths, and they are ice. But fire hurts his throat. While he burns, he only coughs.']],
 fang:[['halla','Do you hear that? The whole mountain is talking! That is my grandmother. That is my grandmother calling me in for soup!'],['sanna','He is still up there, you know. We go up on Sundays now and tell him things. He is a very good listener.'],['odette','The sixth chapter, The Winter That Listened. One more, Keeper. Only one more.'],['dot','Where is Jory? She was right behind us.'],['ylva','She asked me to keep this for you. It is still frozen. Hold it near the ember.'],['jory','“You were always going to win, so I went ahead. The Blank wipes stories out because it never got an ending. I have two chapters without one. Maybe that is why. Maybe it would like some company. Don’t come after me. Jory.”'],['dot','We are going after her.'],['odette','Of course we are. The Grand Archive is open.']],
 words:[['sanna','There are three sentences that he dropped on the way. Big ones. I walk past them every day, and I can’t get them open.'],['sanna','One is right here in Hearthfrost, one is near the Aurora Shrine and one is at the Frozen Cache. Take this pan of coals. When they thaw, the pieces fall out in a heap.'],['sanna','Put them back in order and say the whole thing out loud. If it makes no sense, it freezes again.']],
 wordsall:[['sanna','“Knock three times.” I remember that night. A woman stood at the north door with a little girl’s mitten in her hand, and she talked to an empty road.'],['dot','She was talking to Jory.'],['sanna','Then somebody should tell her. Here, Keeper. I found this in the ashes. It belongs in better hands than mine.']],
 patrol:[['bruni','Five of us went up the ridge. Oda, Tove, Emil and Rasmus. When the storm came down, I lost the other four.'],['bruni','I can’t go back in with these feet. You could. The snow blows so hard that you only see what is right in front of you, but tracks stay for a while.'],['bruni','Oda was last on the rope, so she is the closest. She walks with a stick. You will see a little hole next to every step she takes.'],['bruni','Don’t stay out for long. Whoever you find will have a fire going, so warm up there before you go on.']],
 patrolall:[['rasmus','All four of us, and all forty toes. I have counted them twice.'],['bruni','I said I would never climb with you people again. I would like to take that back.'],['bruni','Here, Keeper. This is what the patrol carries, and you are the patrol now.']]});

/* ---------- monster camps ----------
   It is cold in there. The student has a bar of warmth that runs out in COLD seconds; whoever freezes wakes up outside the gate. heat: bowls that
   can be lit with F. They burn for a while, warm the student, and draw the nearest pack: it walks over and stares into the flames, with its back to
   everyone else. Captains stay where they are. A fight that starts while the student is stiff with cold starts with a slow team.
   white: a snowstorm hides everything far away. gust: every few seconds the wind blows the bowls out and bites harder. */
Object.assign(RL_CAMPS,{
 s0:{r:13,cost:4,goal:'Free Halla, the warden of the pass',who:'halla',tower:0,heat:[[8,5],[-1.2,-3.4]],packs:[
   {n:'Gate guards',at:[.6,2.8],face:0,lv:28,m:[['wolf','water'],['wisp','water'],['wolf','water']]},
   {n:'Campfire crew',at:[6.6,-3.2],face:-60,lv:28,m:[['golem','water'],['owl','light'],['wisp','water']]},
   {n:'Snow diggers',at:[-7,-2.8],face:50,lv:29,lead:1,m:[['wolf','water'],['specter','light'],['golem','water']]}]},
 s1:{r:13,cost:4,goal:'Free Kaspar, the ice cutter',who:'kaspar',tower:0,heat:[[-7.4,3.6],[1,-2.4]],packs:[
   {n:'Gate guards',at:[-.6,3.8],face:10,lv:29,m:[['owl','light'],['golem','water'],['owl','light']]},
   {n:'Campfire crew',at:[8,1.6],face:-100,lv:29,m:[['wolf','water'],['drake','water'],['wisp','water'],['wolf','water']]},
   {n:'The captain',at:[3.2,-6.8],face:-10,lv:30,cap:'Long Tooth',m:[['drake','water'],['wisp','water'],['specter','light']]}]},
 s4:{r:13.5,cost:4,goal:'Free Bruni, the mountain guide',who:'bruni',tower:0,white:1,heat:[[-6.4,3.4],[1.8,-1.6]],packs:[
   {n:'Gate guards',at:[.6,6.4],face:0,lv:30,m:[['wolf','water'],['specter','light'],['wolf','water']]},
   {n:'Campfire crew',at:[8.4,2],face:-80,lv:30,m:[['golem','water'],['wisp','water'],['owl','light'],['wisp','water']]},
   {n:'The captain',at:[-2.2,-6.2],face:15,lv:31,cap:'Old Sleet',m:[['golem','water'],['wolf','water'],['owl','light']]}]},
 s7:{r:14.5,cost:6,goal:'Free Ylva and take her key',who:'ylva',tower:0,gust:1,heat:[[7,5.6],[-7,4.6],[3.4,-2]],packs:[
   {n:'Gate guards',at:[1,5.6],face:0,lv:31,m:[['specter','light'],['wolf','water'],['specter','light']]},
   {n:'Campfire crew',at:[9,.2],face:-80,lv:31,m:[['drake','water'],['owl','light'],['wisp','water'],['golem','water']]},
   {n:'Ridge runners',at:[-9,-1.2],face:70,lv:32,m:[['wolf','water'],['owl','light'],['wolf','water']]},
   {n:'The captain',at:[0,-6],face:0,lv:33,cap:'The Howler',m:[['wolf','water'],['specter','light'],['drake','water']]}]}});

/* ---------- the Glacier Vault ----------
   Four fire bowls. RL_ICEWAYS: every way between them has a wall of ice with two coloured stones on it, and is open while exactly one of those two
   bowls burns (one thaws it, both flood it, and the flood freezes). The gate wants the green and the white bowl and no other. The shortest way there
   takes twenty moves, and there is a way on from every state that can be reached (checked by trying them all). The warm corner is the exception for
   whoever wakes up or comes back there: with both its walls frozen he would be locked in, so he starts at the blue door then (shut below). */
const RL_FIRES={red:1,blue:2,green:4,cut:8},RL_FIREN={red:'red',blue:'blue',green:'green',cut:'white'},RL_FIREGATE=12;
const RL_ICEWAYS=[['fire','red',6],['fire','blue',5],['red','green',9],['blue','green',3],['green','cut',6]];
/* The frozen lake: 7 squares across and 8 up. Whoever steps on it slides until something stops them. The student comes in at the left of row 4 and has
   to come to rest on the star. #: rock, o: a hole. The first board takes nine slides, the second one thirteen. */
const RL_LAKES=[{map:['...o...','..o#..#','.....#.','..#.#o.','......#','.......','#......','#...##.'],end:[6,0]},{map:['.#.....','.....#.','.o#....','.#.....','.......','.......','.#....#','.#o#..#'],end:[6,3]}],RL_LAKEIN=[0,4];
function rlFrostNew(o){return{v:2,k:{},hp:{},seen:{in:1},page:0,lit:0,...o}}
RL_MAZE.s6={n:'Glacier Vault',todo:z=>z.open?'Find the First Ember':z.page<2?`Slide to the star: ${z.page} of 2`:z.lit===RL_FIREGATE?'Open the gate':'Light only green and white',cost:6,lv:32,key:'key6',locked:'Ylva, Howling Ridge',make:rlFrostNew,
  shut:z=>!z.open&&!RL_ICEWAYS.some(([a,,need])=>{const on=z.lit&need;return a==='fire'&&on&&!(on&on-1)}),
  notes:()=>['He breathes in his sleep. Stand behind a pillar, and he will not find you. But no pillar holds his breath twice.','Two stones on every wall of ice. One fire thaws it. No fire leaves it frozen. Two fires flood it, and the flood freezes.','The gate opens for the green fire and the white fire, burning alone. Put out the others.'],
  rooms:{in:{c:3,r:0,n:'The blue door'},hush:{c:3,r:1,n:'The breath'},guard:{c:3,r:2,n:'Guard room'},ink:{c:4,r:2,n:'The frozen lake'},chest:{c:4,r:1,n:'Treasure'},red:{c:2,r:0,n:'The red fire'},fire:{c:1,r:0,n:'A warm corner'},
    blue:{c:1,r:1,n:'The blue fire'},green:{c:2,r:1,n:'The green fire'},cut:{c:2,r:2,n:'The white fire'},store:{c:0,r:1,n:'The lost sledges'},gate:{c:1,r:2,n:'Gate keepers'},warden:{c:1,r:3,n:'Under the glacier'},nook:{c:2,r:9,n:'Secret: the listening room'},under:{c:0,r:9,n:'Secret: the first winter'}},
  links:[['in','hush'],['hush','guard'],['guard','ink','pk_guard'],['ink','chest','ask'],['in','red','page'],['red','fire'],['fire','blue'],['red','green'],['blue','green'],['green','cut'],['blue','store'],['store','under'],['cut','nook','crack'],['cut','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping wolves',lv:31,sleep:1,m:[['wolf','water'],['wolf','water'],['wolf','water']]},guard:{n:'The ice wardens',lv:31,m:[['golem','water'],['wisp','water'],['owl','light']]},
    blue:{n:'The fire eaters',lv:32,who:'fire eaters',m:[['drake','water'],['wisp','water'],['drake','water']]},cut:{n:'The white choir',lv:32,who:'choir',m:[['specter','light'],['owl','light'],['specter','light']]},
    gate:{n:'Gate keepers',lv:33,m:[['golem','water'],['wolf','water'],['drake','water']]},warden:{n:'The Glacier’s Heart',lv:34,boss:1,m:[['golem','water'],['wisp','water'],['specter','light']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}},b=RL_FIRES[arg];
    if(act==='verse'){z['v'+arg]=1;return{...quiet('“'+RL_MAZE.s6.notes(z)[arg]+'”'),ms:7000}}
    if(act==='iced'){z.caught=(z.caught||0)+1;hurt(.03);return quiet(z.caught===1?'The breath rolls over you. When you can move again, you are back at the door.':z.caught===4?rlDotSays('Some pillars are cracked already. Those won’t hold him at all.',1):'Frozen stiff, and back at the door.')}
    if(act==='calm'){if(z.calm)return{ok:false};z.calm=1;return done('You wedge the great beam into the crack. He snores, he snorts, and then he breathes somewhere else.')}
    if(act==='page'){if(z.page>1)return{ok:false};z.page++;if(z.page<2)return done('The star rings under your boots. The rocks sink, and others rise. Once more!');return done('The whole lake cracks and turns to snow. Far off, near the entrance, bars rise, and a fire starts to crackle.')}
    if(act==='hole'){z.fell=(z.fell||0)+1;return quiet(z.fell===1?'Splash! You climb out, blue and dripping, where you started.':z.fell===5?rlDotSays('Start from the star and think backward. What could stop you right there?',1):'Splash! Back to where you started.')}
    if(act==='flame'){if(!b||z.open||z.page<2)return{ok:false};z.lit^=b;z.took=(z.took||0)+1;const on=z.lit&b;return quiet(z.lit===RL_FIREGATE?'Green and white, and nothing else. The gate!':z.took===1?'The bowl burns. Water runs, ice cracks, and somewhere else something freezes shut.':z.took===16?rlDotSays('Look at the two stones on a wall. It is open while exactly one of those two fires burns.',1):'The '+RL_FIREN[arg]+' fire '+(on?'burns.':'goes out.'))}
    if(act==='lock'){if(z.open)return{ok:false};if(z.lit!==RL_FIREGATE)return{ok:false,msg:'Two stones glow in the gate, a green one and a white one. '+(z.lit&3&&(z.lit&12)===12?'Both fires burn, but another one is making it too wet.':'It stays frozen.')};z.open=1;return done('The gate opens, and every wall of ice in the Vault comes down as rain.')}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('Behind the thin ice there is a hollow. A secret room!')}
    if(act==='loot'&&(arg==='nook'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:3500*(t+1),find:['s',3]}:arg==='nook'?{...first&&{stones:1},tomes:3}:{core:['s',1]};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='nook'?'The listening room':'The first winter',d:arg==='nook'?'You put your ear on the ice. A hundred voices, all very small. One of them says: “Are you still there?”':arg==='under'?'A single word, frozen deep in the wall. It is the oldest one here. It says: “Hello.”':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_HEARTH={sanna:[1013,-38],halla:[948,-40],bruni:[968,-104]};   // where they stand in Hearthfrost
RL_MAIN.push(
 {id:'halla',node:'s0',n:'Words That Fall',d:'In Frostfall every word freezes before anyone can hear it. The warden is held at Frostgate Pass. Keep warm in there: light the fire bowls.',rw:{xp:130,gold:9500,stones:1},pick:'s1',scene:'halla'},
 {id:'sanna',talk:'sanna',at:'s2',xy:RL_HEARTH.sanna,n:'A Fire to Talk By',d:'Find Sanna in Hearthfrost. She keeps the one fire that people can still talk beside.',rw:{xp:80,tomes:3},scene:'sanna'},
 {id:'kaspar',node:'s1',n:'Sorry, in Ice',d:'Kaspar cuts ice, and he has seen what is frozen in it. He is held at Icicle Hollow.',rw:{xp:160,gold:11000,tomes:4,find:['s',8]},scene:'kaspar'},
 {id:'bruni',node:'s4',n:'The Guide in the Storm',d:'Bruni knows the way up to the Glacier Vault. She is held on the Snowdrift Trail, where the snow hides everything.',rw:{xp:170,gold:11500,tomes:4},pick:'s2',scene:'bruni'},
 {id:'ylva',node:'s7',n:'An Ear on the Ice',d:'Ylva has the key to the Vault. She is held at Howling Ridge, where the wind blows the fires out.',rw:{xp:190,stones:1,tomes:4},flag:'key6',item:'Key to the Glacier Vault',scene:'ylva'},
 {id:'glacier',node:'s6',n:'Fire Under the Ice',d:'The First Ember burns at the bottom of the Glacier Vault. It thaws whoever Frostfang freezes.',rw:{xp:220,stones:1,core:['s',1],find:['s',7]},flag:'ember',item:'The First Ember',scene:'glacier'},
 {id:'fang',node:'s8',n:'The Sixth Chapter',d:'Frostfang freezes the team a little more with every breath. Right answers thaw them, and fire makes him cough.',rw:{xp:220,stones:3,rares:1,gold:20500,core:['s',2]},pick:'s3',flag:'ch6',item:'Lost chapter 6: The Winter That Listened',scene:'fang'});
RL_STORYITEMS.push(['key6','Key to the Glacier Vault','Opens the labyrinth in the Glacier Vault.'],['ember','The First Ember','Thaws whoever Frostfang freezes.'],['ch6','Lost chapter 6 of 7','A torn page from the missing book.']);
Object.assign(RL_PICKS,{s1:{r:'rare',o:[[11,'spd','trapper'],[9,'cr','trapper'],[7,'hp','trapper']]},s2:{r:'rare',o:[[3,'cr','trapper'],[8,'def','trapper'],[1,'spd','trapper']]},s3:{r:'rare',o:[[6,'atk','trapper'],[10,'hpP','trapper'],[0,'res','trapper']]},
  patrol:{r:'rare',o:[[2,'cr','trapper'],[4,'hpP','trapper'],[2,'atkP','trapper']]}});

/* ---------- side quests ----------
   Frozen Words: three sentences to thaw, each in five pieces that have to go back in order.
   The Lost Patrol: a snowstorm on the ridge. From every climber two trails lead away, and only one of them belongs to the next climber. What the
   last one says about the way the next one walks tells which. The student gets cold out there and warms up at the fires of those who were found. */
const RL_FROZEN=[
  {at:()=>[966,-92],n:'at the well',t:['Before the first snow falls,','bring the wood inside,','because after that','the door will freeze shut','and nobody can open it.'],end:'That was old Mats, last autumn. So that is why he was waving his arms.'},
  {at:()=>rlOff('s5',[-1.2,5.4]),n:'by the shrine',t:['The dragon is not angry.','He is only lonely,','so he collects our words','and sleeps on top of them,','the way other dragons sleep on gold.'],end:'Somebody knew. Somebody even said it, and nobody could hear it.'},
  {at:()=>rlOff('s3',[-8.5,3.2]),n:'at the cache',t:['Dear Jory,','if you ever come back this way,','knock three times,','and then once more,','so that I know it is you.'],end:'Jory? Our Jory? We should tell Sanna.'}];
const RL_PATROL=[['oda','stick'],['tove','drag'],['emil','small'],['rasmus','one']],RL_WALKS={stick:'a hole next to every step',drag:'a long line between the steps',small:'very small steps, close together',one:'one deep boot and one light one'};
const RL_CLIMB=[   // where each climber waits, in map units, and where the wrong trail from the climber before ends; 0 starts beside Bruni's flag. All in the open, and off Stillwinter's ground and the race. side: which way the trail bends, so it stays out of the sea
  {at:[960,-248],lie:[1048,-202]},{at:[984,-306],lie:[896,-228]},{at:[904,-274],lie:[1000,-258]},{at:[856,-246],lie:[896,-214],side:-1}],RL_FLAG=[998,-190];
const RL_PATROLSAY=[null,
  [['oda','You found me! I sat down, and then I couldn’t think of a reason to get up. That is the cold, isn’t it?'],['oda','Tove went on ahead. She hurt her knee, so she pulls one leg behind her. There should be a line in the snow, all the way along.']],
  [['tove','Oda’s fire! I can see it from here now. I am staying right beside this one until I have knees again.'],['tove','Emil was with me until the big rock. You can’t miss his tracks. He has the smallest feet of all of us, and he never takes a long step.']],
  [['emil','I had the map. The wind wanted it more than I did.'],['emil','Rasmus gave me his left boot to put my hands in. So look for one boot, and one sock.']]];
Object.assign(RL_SIDE,{
 words:{n:'Frozen Words',d:['Sanna in Hearthfrost walks past three frozen sentences every day. Ask her about them.','Thaw the three sentences and put the pieces in order: one in Hearthfrost, one near the Aurora Shrine, one at the Frozen Cache.','Go back to Sanna in Hearthfrost.'],at:'s2',rw:{xp:150,stones:1,core:['s',1]},open:(p,st)=>!!p.clr.s1&&!!st.flags.met_sanna},
 patrol:{n:'The Lost Patrol',d:['Bruni lost four climbers on the ridge. Ask her in Hearthfrost.','Follow the tracks from the red flag, north of the village, where the road goes up to the Glacier Vault, and find the four climbers in the storm.'],at:'s2',rw:{xp:150,stones:1,tomes:3},pick:'patrol',open:(p,st)=>!!p.clr.s4&&!!st.flags.met_sanna}});
// how many are found, and whose tracks come next: in the journal, and in the corner
const _rlTideCluesS=rlTideClues,RL_PATROLD=RL_SIDE.patrol.d[1];
rlTideClues=function(p){_rlTideCluesS(p);const n=(rlSt(p).side.patrol||{}).n;RL_SIDE.patrol.d[1]=n&&n<4?`Climbers found: ${n} of 4. Start at the last fire and look for ${RL_WALKS[RL_PATROL[n][1]]}.`:RL_PATROLD};
// a trail from a to b: a set of tracks every few steps, bending a little so that it can't be seen all at once
function rlTrail(a,b,bend){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(3,Math.round(Math.hypot(dx,dy)/6)),L=[];for(let i=0;i<=n;i++){const t=i/n,s=Math.sin(t*Math.PI)*bend;L.push([a[0]+dx*t-dy*s,a[1]+dy*t+dx*s])}return L}
RL_SPOTS.push((p,st,add)=>{if(!rlRegOpen(p,'s'))return;const M=rlMainNow(st),N=k=>({who:rlFolk(k),label:RL_CAST[k].n}),W=st.side.words||{},C=st.side.patrol||{};
  add('sanna',RL_HEARTH.sanna,'npc',{...N('sanna'),mark:rlMark(M&&M.talk==='sanna'||rlSideOpen(p,'words')&&W.s&&W.t.every(Boolean),rlSideOpen(p,'words')&&!W.s)});
  if(p.clr.s0)add('halla',RL_HEARTH.halla,'npc',N('halla'));
  if(p.clr.s4)add('bruni',RL_HEARTH.bruni,'npc',{...N('bruni'),mark:rlMark(0,rlSideOpen(p,'patrol')&&!C.s)});
  if(rlSideOpen(p,'words')&&W.s)RL_FROZEN.forEach((q,i)=>{if(!W.t[i])add('ice'+i,q.at(),'words',{use:'Thaw the words'})});
  if(rlSideOpen(p,'patrol')&&C.s){const n=C.n||0;add('flag',RL_FLAG,'flag',{real:1});
    RL_PATROL.forEach(([k],i)=>{if(i<n)add('camp-'+k,RL_CLIMB[i].at,'hearth',{real:1});if(i<=n)add(k,RL_CLIMB[i].at.map((v,j)=>v+(j?8:0)),'npc',{...N(k),mark:i<n?'':i===3?'?':'talk',real:1})});
    if(n<4){const a=n?RL_CLIMB[n-1].at:RL_FLAG,q=RL_CLIMB[n],side=q.side||(n%2?1:-1),tr=(id,L,w)=>L.slice(1,-1).forEach((xy,i)=>add(id+n+'_'+i,xy,'track',{to:L[i+2],w,real:1}));
      tr('tr',rlTrail(a,q.at,.12*side),RL_PATROL[n][1]);tr('lie',rlTrail(a,q.lie,-.12*side),['plain','small','drag','stick'][n])}}});
RL_SAYS.sanna=(p,st)=>{return !p.clr.s0?'Did you see Halla on your way in? No? Then something is wrong at the pass.':p.clr.s8?'It is so loud here now! Isn’t it lovely?':rlSideOpen(p,'words')?'When the pieces fall out, look for the one that could start a sentence. The rest will follow.':'I keep the fire, Keeper, and you keep the story going. Look in your journal if you lose the page.'};
RL_TOUCH.sanna=(p,st)=>{const M=rlMainNow(st),W=st.side.words||(st.side.words={});
  if(M&&M.talk==='sanna'){st.flags.met_sanna=1;rlStoryTick(p)}
  else if(rlSideOpen(p,'words')&&!W.s){W.s=1;W.t=[0,0,0];rlScene('words')}
  else if(rlSideOpen(p,'words')&&W.t.every(Boolean)){W.done=1;rlScene('wordsall');rlSidePay(p,'words')}
  else rlSays(p,'sanna','sanna');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_SAYS.halla=(p,st)=>{return p.clr.s8?'I stand at the pass and say good morning to everyone. Twice, if they let me.':'I only came down for the fire. As soon as my ears are warm, I am going back up to the pass.'};
RL_TOUCH.halla=(p,st)=>{rlSays(p,'halla','halla');rlSceneShow();return{ok:true}};
// the pieces of a sentence, picked one after another; only at the end does it turn out whether it makes sense
function rlThaw(p,i,got){const st=rlSt(p),W=st.side.words,Q=RL_FROZEN[i],n=Q.t.length,said=got.map(k=>Q.t[k]).join(' ');
  if(got.length<n){const r=rlSeed('ice'+i+(ui.sId||'')+(W.m||0)),left=Q.t.map((t,k)=>k).filter(k=>!got.includes(k)).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
    rlScene({quiz:1,talk:[['dot',said?'“'+said+' …” What comes next?':'It’s melting! There are '+n+' pieces. Which one comes first?']],opts:left.map(k=>[Q.t[k],()=>{rlThaw(p,i,got.concat(k));rlSceneShow()}])});return}
  if(got.every((k,j)=>k===j)){W.t[i]=1;rlScene({talk:[['dot','“'+said+'”'],['dot',Q.end],...(W.t.every(Boolean)?[['dot','That was the last one! Back to Sanna.']]:[])]})}
  else{W.m=(W.m||0)+1;(W.w||(W.w={}))[i]=Date.now()+20000;rlScene({talk:[['dot','“'+said+'” … No. Nobody talks like that.'],['dot','Oh! It has frozen again. Give the coals a moment to get hot.']]})}
  rlSave(ui.sId);rl3dPush()}
RL_FROZEN.forEach((q,i)=>RL_TOUCH['ice'+i]=(p,st)=>{const W=st.side.words;if(!W||!W.s||W.t[i])return{ok:false};
  const left=Math.ceil((((W.w||{})[i]||0)-Date.now())/1000);if(left>0)return{ok:false,msg:'The coals are still too cold. Try again in '+left+' seconds.'};rlThaw(p,i,[]);rlSceneShow();return{ok:true}});
RL_SAYS.bruni=(p,st)=>{const C=st.side.patrol||{};return C.done?'We go up again next week. With a longer rope.':rlSideOpen(p,'patrol')?C.n?'You have found some of them already! Go on from the last fire, and look closely at the tracks.':'Start at the red flag, north of the village, where the road goes up to the Glacier Vault. Oda walks with a stick. There will be a little hole next to each step.':'I am thawing. Slowly. From the feet up.'};
RL_TOUCH.bruni=(p,st)=>{const C=st.side.patrol||(st.side.patrol={});
  if(rlSideOpen(p,'patrol')&&!C.s){C.s=1;C.n=0;rlScene('patrol')}
  else rlSays(p,'bruni','bruni');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_PATROL.forEach(([k],i)=>RL_TOUCH[k]=(p,st)=>{const C=st.side.patrol;if(!C||!C.s)return{ok:false};
  if(C.done||i<(C.n||0)){rlScene({talk:[[k,i<3?RL_PATROLSAY[i+1][1][1]:'I am right behind you.']]});rlSceneShow();return{ok:true}}
  if(i>(C.n||0))return{ok:false};
  C.n=i+1;if(C.n===4){C.done=1;rlScene('patrolall');rlSidePay(p,'patrol')}else rlScene({talk:RL_PATROLSAY[C.n]});
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}});
// too cold on the ridge: Bruni's rope pulls the student back to the last fire
RL_TOUCH.froze=(p,st)=>{const C=st.side.patrol;if(!C||!C.s||C.done)return{ok:false};return{ok:true,to:C.n?RL_CLIMB[C.n-1].at:RL_FLAG,msg:'You can’t feel your legs any more. You turn round while you still can, back to the last fire. Look for: '+RL_WALKS[RL_PATROL[C.n||0][1]]+'.'}};

/* ---------- Frostfang the Snowbound ----------
   His breath leaves a layer of ice on everyone. Two layers, and a champion is frozen solid. After two breaths he brings down the Avalanche, which
   hits harder for everyone who is frozen. With the First Ember, a right answer takes a layer off everybody and
   thaws out one frozen champion; without it, only a cleanse helps. While he burns he only coughs, and his breath leaves no ice. He never freezes the last one who can still move. */
const RL_FF_SK=[rlSk('Ice Claw',{m:2.6}),rlSk('Frost Breath',{cd:0,tg:'eA',m:.9}),rlSk('Avalanche',{cd:0,tg:'eA',m:1.3})],RL_FF={hp:1,atk:1,each:.35,t:2};
const _rlEncS=rlEncounter;
rlEncounter=function(id,o){if(id!=='s8')return _rlEncS(id,o);const p=typeof P_==='function'?P_():null,enc=_rlEncS(id,o);
  const boss=enc.waves[1].find(u=>u.boss);boss.frost={ember:!p||!!rlSt(p).flags.ember,k:0};boss.sk=RL_FF_SK;boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_FF.hp),atk:rlR1(boss.stats.atk*RL_FF.atk)};
  const small=(id,el,d)=>rlMonUnit(id,el,enc.lv-d);enc.waves=[[small('wisp','water',2),small('golem','water',3),small('wolf','water',2)],[small('wolf','water',4),boss,small('owl','light',4)]];return rlHardBoss(id,enc)};
const rlIcy=B=>B.side[0].filter(x=>x.alive&&rlHas(x,'freeze'));
// one more layer of ice; the second one is one too many
function rlIceOn(B,x,ev){const c=typeof rlCoOn==='function'&&rlCoOn();if(c&&c.K.fire&&!c.root.alive&&!c.root.quiet)return;   // in the group fight a student's own fire keeps the ice off
  if(rlHas(x,'immune')||rlHas(x,'freeze')){return}
  const n=x.fx.filter(f=>f.k==='chill').length;if(n>0&&B.side[0].filter(y=>y.alive&&y!==x&&!rlHas(y,'freeze')).length){x.fx=x.fx.filter(f=>f.k!=='chill');x.fx.push({k:'freeze',t:RL_FF.t});ev.push({k:'frozen',u:x.uid},{k:'fx',u:x.uid,f:'freeze'})}
  else if(!n){x.fx.push({k:'chill',t:9});ev.push({k:'fx',u:x.uid,f:'chill'})}}
function rlIceOff(x,ev){const i=x.fx.findIndex(f=>f.k==='chill');if(i>=0){x.fx=x.fx.filter((f,j)=>j!==i);ev.push({k:'fxgone',u:x.uid})}}
const _rlAIS=rlAI;
rlAI=function(B,u){const J=u.frost;if(!J)return _rlAIS(B,u);const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(rlHas(u,'windup')){J.k=0;u.fx=u.fx.filter(f=>f.k!=='windup');return{i:2}}
  if(J.k<2){J.k++;return{i:1}}u.fx.push({k:'windup',t:9});return{i:0,tid:low&&low.uid,warn:'Avalanche'}};
const _rlActS=rlAct;
rlAct=function(B,u,i,tid,power){const J=u.frost,hot=J&&rlHas(u,'burn'),ev=_rlActS(B,u,i,tid,J&&i===2?(power||1)*(1+RL_FF.each*rlIcy(B).length):J&&i===1&&hot?.6*(power||1):power);
  if(J&&i===1&&hot)ev.filter(e=>e.k==='act'&&e.u===u.uid).forEach(e=>e.cough=1);
  if(J&&i===1&&u.alive&&!hot)for(const x of B.side[1-u.side])if(x.alive)rlIceOn(B,x,ev);return ev};
const _rlAnswerFxS=rlAnswerFx;
rlAnswerFx=function(B,u,ok){const ev=_rlAnswerFxS(B,u,ok);if(ok!==true||!u||u.side!==0||B.status!=='go')return ev;const w=B.side[1].find(x=>x.frost&&x.alive);if(!w)return ev;
  if(!w.frost.ember)return ev;
  const f=rlIcy(B)[0];if(f){f.fx=f.fx.filter(x=>x.k!=='freeze');ev.push({k:'fxgone',u:f.uid})}for(const x of B.side[0])if(x.alive&&x!==f)rlIceOff(x,ev);return ev};
RL_HINTS.s8=st=>st.flags.ember?'Right answers melt the ice off your team.':'He freezes your team. Get the ember from Glacier Vault.';
RL_HINTS.fight_s8=B=>{const u=B.side[1].find(x=>x.frost&&x.alive);if(!u)return'';const I=rlIcy(B),T=I.map(x=>x.name).join(' and '),most=Math.max(0,...B.side[0].filter(x=>x.alive).map(x=>x.fx.filter(f=>f.k==='chill').length));
  return rlHas(u,'windup')?(I.length?'The Avalanche comes next, and it crushes '+T+'! '+(u.frost.ember?'A right answer thaws one out.':''):'The Avalanche comes next, but nobody is frozen. It will not hurt as much.'):I.length?T+(I.length>1?' are':' is')+' frozen solid.'+(u.frost.ember?' A right answer thaws one out.':''):most>0?'One more breath freezes your team.'+(u.frost.ember?' A right answer takes the ice off everyone.':' Cleanse them, or burn him.'):''};
