"use strict";
/* ================================================================
   REALM STORY, FIFTH REGION: Hollowmere. Its people, camps, quests,
   the Night Archive labyrinth and the Eraser Wraith. The machinery is
   in realm-story.js; this file adds to its lists. realm-campart.js and
   realm-mazenight.js draw the places, realm-dark.js draws the dark.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  tam:{n:'Tam',r:'Lamplighter',eq:{skin:5,hair:6,hairc:0,eyes:1,face:0,brows:1,nose:1,head:'head-none',acc:'acc-scarf-red',top:'top-overalls'}},
  nessa:{n:'Nessa',r:'Innkeeper of Lantern Hamlet',eq:{skin:2,hair:10,hairc:4,eyes:2,face:1,brows:0,nose:0,head:'head-none',acc:'acc-none',top:'top-cardigan-green'}},
  orrin:{n:'Orrin',r:'Ferryman of the bog',eq:{skin:6,hair:2,hairc:9,eyes:0,face:2,brows:3,nose:3,head:'head-none',acc:'acc-none',top:'top-denim'}},
  pell:{n:'Pell',r:'Letter carrier',eq:{skin:3,hair:7,hairc:5,eyes:1,face:3,brows:2,nose:2,head:'head-none',acc:'acc-none',top:'top-denim'}},
  vesper:{n:'Vesper',r:'Night archivist',eq:{skin:1,hair:12,hairc:9,eyes:2,face:1,brows:2,nose:1,head:'head-none',acc:'acc-glasses-round',top:'top-cardigan-green'}},
  guest1:{n:'Someone with a stiff neck',r:'A guest at the inn',eq:{skin:4,hair:5,hairc:1,eyes:0,face:2,brows:1,nose:0,head:'head-none',acc:'acc-glasses-round',top:'top-denim'}},
  guest2:{n:'Someone who limps',r:'A guest at the inn',eq:{skin:1,hair:1,hairc:3,eyes:1,face:0,brows:3,nose:2,head:'head-none',acc:'acc-none',top:'top-overalls'}},
  guest3:{n:'Someone with white hands',r:'A guest at the inn',eq:{skin:6,hair:9,hairc:0,eyes:2,face:3,brows:0,nose:1,head:'head-none',acc:'acc-scarf-red',top:'top-cardigan-green'}}});
Object.assign(RL_TALK,{
 tam:[['tam','A light! Hold it higher. Let me look at you. Good. You still have a face.'],['tam','I light the lamps here. I must have done it for years, there are burns on all my fingers. I found my name sewn into my scarf this morning. Tam. It could be somebody else’s scarf.'],['dot','You forgot your own name?'],['tam','Everybody did. Names went first, then faces. Go to the inn in Lantern Hamlet. Nessa writes everything down, so she still knows a few of us.']],
 nessa:[['nessa','Sign here, please. Your name, in ink, before you say another word. … There. Now I will still know you tomorrow.'],['nessa','A thing walks through the mist at night. We call it the Eraser Wraith. It takes one word from everyone it meets, and it always takes the same word. Your name.'],['dot','Does it keep them?'],['nessa','Nobody knows. Orrin might. He rows people across the bog, and he saw where it goes. They have him at Whisper Bog.'],['nessa','Take a good look before you walk in there. Light their lamps, and fight where you can see. The pale things put the lamps out again.']],
 orrin:[['orrin','I heard you coming. Boots on the left, a very small voice on the right.'],['dot','That is me!'],['orrin','The Wraith crosses my bog every night. It carries pages. Whole armfuls. It takes them to the Night Archive and it reads them, one after the other, and then it cries.'],['orrin','I cannot row you there. The Archive has a door on dry land, and a key. Pell carries the letters up that way. Ask Pell. They are on the Moonless Path.']],
 pell:[['pell','Letters for nobody. Forty bags of them. Every envelope was fine on Monday. On Tuesday they were all blank.'],['pell','I still walk my round. I hand people a letter and say, “This might be yours.” Some of them cry. Some of them were right.'],['dot','Do you have one for me?'],['pell','… There is one here that is very short. It only says: “I am still here.” No name on it. Do you want it?'],['pell','The archivist has the key. Vesper. A knight in empty armor locked her up at the old graves.']],
 vesper:[['vesper','You beat the Hollow Knight? There was never anybody inside. He guarded that hill for a king whose name is gone. I think he was relieved.'],['vesper','Here is the key to the Night Archive. It has no windows, so keep to the light, and take some of it with you.'],['vesper','At the bottom there is a lantern that was lit by the first story ever told. It cannot be put out. The Wraith hates it, because in that light he can’t hide.'],['jory','I was in there. For a whole day. I came out and I didn’t know what I was looking for.'],['dot','You were looking for the end of the maze. You told us in Greenhollow.'],['jory','… Right. Thanks, Dot. I mean it.']],
 night:[['dot','It’s warm. It sounds like somebody reading out loud, very far away.'],['vesper','That is the First Lantern. While you carry it, the Wraith can’t slip into the mist.'],['vesper','He will still try to wipe out what your champions know. A right answer writes it back. The longer you leave the page empty, the harder he hits.']],
 wraith:[['vesper','He let go of the pages. All of them. People are standing in the street and shouting their own names.'],['nessa','I am going to need a bigger book.'],['odette','The fifth chapter, The Night That Remembered Names! Two more to go. And look, he dropped this one, too. It is almost empty.'],['odette','It is not a chapter. Somebody began a story here, and never went on with it. Nobody gave it a middle. Nobody gave it an end.'],['odette','That is what the Blank is. It isn’t a monster. It is a story that was never finished, and it wipes out all the others because it can’t stand to hear how they end.'],['dot','There was one sentence on that page.'],['odette','How do you know that, Dot?'],['dot','It fell off. It was me.']],
 names:[['nessa','Three of my guests have come down to breakfast, and not one of them knows who they are.'],['nessa','They signed my old guest book. I gave it to the Forgotten Crypt to keep it safe, and now I don’t dare to go and get it.'],['nessa','Read it. Then talk to them. Something always stays, even when the name goes. A habit, or a sore foot.'],['nessa','But be sure. If you give somebody the wrong name, they will believe you for a while.']],
 namesall:[['nessa','Cosima, Bertil and Emmeline. All three, home again. Did you hear Bertil? He said his name eleven times.'],['dot','I only have a sentence. I don’t think I have a name. Dot is just what I look like.'],['nessa','A name is what people call you when they are glad to see you. You have one, love. Now choose something, Keeper.']],
 lamps:[['tam','There are six lamps on the road over to Whisper Bog. I used to light them every night, and people walked home.'],['tam','Now something wipes them out as fast as I can strike a match. I am too slow with this knee. But if all six burn at the same time, the mist gives up. I have seen it.'],['tam','Start with the one closest to the Hamlet and don’t stop. Look for the next post before you light the one you are at.']],
 lampsall:[['tam','All six! Look at that. You can see the road all the way to the water.'],['tam','I remember now, you know. It is my scarf. My mother sewed it, because I was always leaving it places.'],['tam','Here. I had been saving these for a rainy day, and then I forgot what rain was.']]});

/* ---------- monster camps ----------
   Everything in these camps is dark. lamps: posts the student lights with F. hush: pale things that drift to the nearest burning lamp and put
   it out; if one of them touches the student, the whole camp comes. A pack that is fought in the dark finds a team that can't see: Blinded for
   two turns, and the pack starts ahead. The camp's own fire gives light, too. */
Object.assign(RL_CAMPS,{
 d0:{r:13,cost:4,goal:'Free Tam, the lamplighter',who:'tam',tower:0,lamps:[[4.6,3.9],[7.2,-6.4],[-6.6,1.2]],hush:[[0,-1]],packs:[
   {n:'Gate guards',at:[.6,1.6],face:0,lv:18,m:[['wolf','dark'],['inkling','dark'],['wolf','dark']]},
   {n:'Campfire crew',at:[6.4,-2.8],face:-60,lv:18,m:[['imp','dark'],['specter','dark'],['imp','dark']]},
   {n:'Shadow pickers',at:[-6.4,-3.6],face:50,lv:19,m:[['owl','dark'],['specter','dark'],['inkling','dark']]}]},
 d2:{r:13,cost:4,goal:'Free Orrin, the ferryman',who:'orrin',tower:0,lamps:[[-5.2,4.4],[7.6,-.4],[-1,-8.4]],hush:[[1,-3]],packs:[
   {n:'Gate guards',at:[-1.6,4.8],face:15,lv:19,m:[['inkling','dark'],['wolf','dark'],['inkling','dark']]},
   {n:'Campfire crew',at:[7,-4.6],face:-80,lv:19,m:[['specter','dark'],['imp','dark'],['owl','dark'],['wolf','dark']]},
   {n:'The captain',at:[-4.4,-5.4],face:20,lv:20,cap:'Old Drip',m:[['inkling','dark'],['specter','dark'],['imp','dark']]}]},
 d4:{r:13.5,cost:4,goal:'Free Pell, the letter carrier',who:'pell',tower:0,lamps:[[5.4,5],[-8,1.4],[6.4,-7.4]],hush:[[0,1]],packs:[
   {n:'Gate guards',at:[1.6,6],face:0,lv:20,m:[['imp','dark'],['owl','dark'],['imp','dark']]},
   {n:'Campfire crew',at:[7.8,-2.6],face:-60,lv:20,m:[['wolf','dark'],['specter','dark'],['wolf','dark'],['inkling','dark']]},
   {n:'The captain',at:[-4.6,-2.6],face:35,lv:21,cap:'Postmaster Nil',m:[['specter','dark'],['owl','dark'],['inkling','dark']]}]},
 d7:{r:14.5,cost:6,goal:'Free Vesper and take her key',who:'vesper',tower:0,lamps:[[5.6,5.2],[-6,4.4],[8.8,-3.8],[-7.4,-6]],hush:[[4,0],[-4,-3]],packs:[
   {n:'Gate guards',at:[1.4,6],face:0,lv:21,m:[['specter','dark'],['wolf','dark'],['specter','dark']]},
   {n:'Campfire crew',at:[8.4,.8],face:-80,lv:21,m:[['imp','dark'],['inkling','dark'],['owl','dark'],['imp','dark']]},
   {n:'Grave wardens',at:[-8.6,-1.6],face:70,lv:22,m:[['owl','dark'],['wolf','dark'],['specter','dark']]},
   {n:'The captain',at:[1,-6.2],face:0,lv:23,cap:'The Hollow Knight',m:[['specter','dark'],['inkling','dark'],['wolf','dark']]}]}});

/* ---------- the Night Archive ----------
   The hearth gives away two flames, no more, and the student carries one at a time. Four bowls can hold one. RL_NIGHTWAYS: in a way of moths
   ('m') the flame in the hand goes out unless the bowl at one end of it burns; through the thick dark ('d') nobody finds the way without a
   flame in the hand, and comes back to the hearth. The gate wants the red and the white bowl. The shortest way there takes twenty
   moves, and there is a way on from every state (checked by trying them all). */
const RL_BOWLS={red:1,blue:2,green:4,cut:8},RL_BOWLN={red:'red',blue:'blue',green:'green',cut:'white'};
const RL_NIGHTWAYS=[['fire','red','o'],['fire','blue','d'],['red','green','m'],['blue','green','m'],['green','cut','m'],['blue','store','m']];
const rlFlames=z=>(z.c?1:0)+[1,2,4,8].filter(b=>z.lit&b).length;
/* The two pages: 5 squares across and 6 up. The student starts at [2,5] and walks over every square once, and ends on the star.
   no: blots that nobody can stand on. Each page has one single solution. */
const RL_PAGES=[{no:[[3,1],[2,2],[4,5]],end:[1,0]},{no:[[2,0],[4,0],[4,5]],end:[3,0]}];
function rlNightNew(o){return{v:2,k:{},hp:{},seen:{in:1},page:0,lit:0,c:0,...o}}
RL_MAZE.d6={n:'Night Archive',cost:6,lv:22,key:'key5',locked:'Vesper, the archivist, has the key. She is held at Hollow Knight’s Rest.',make:rlNightNew,
  intro:'Fourteen rooms without a single window, a librarian who hates noise, a page that wants to be written, and two flames for four bowls. Two more rooms are secret.',
  notes:()=>['Quiet, please. The boards creak and the stones do not. Whoever runs will be shown to the door.','The hearth gives away two flames, never three. What you set down, you may pick up again.','The gate opens for the red bowl and the white bowl. The blue one and the green one are only friends on the way.'],
  rooms:{in:{c:1,r:0,n:'The night door'},hush:{c:1,r:1,n:'The silent hall'},guard:{c:1,r:2,n:'Reading room'},ink:{c:0,r:2,n:'The empty page'},chest:{c:0,r:1,n:'Treasure'},red:{c:2,r:0,n:'The red bowl'},fire:{c:3,r:0,n:'The hearth'},
    blue:{c:3,r:1,n:'The blue bowl'},green:{c:2,r:1,n:'The green bowl'},cut:{c:2,r:2,n:'The white bowl'},store:{c:4,r:1,n:'Lost and found'},gate:{c:3,r:2,n:'Gate keepers'},warden:{c:3,r:3,n:'The last reader'},nook:{c:2,r:9,n:'Secret: behind the shelf'},under:{c:4,r:9,n:'Secret: past the last light'}},
  links:[['in','hush'],['hush','guard'],['guard','ink','pk_guard'],['ink','chest','ask'],['in','red','page'],['red','fire'],['fire','blue'],['red','green'],['blue','green'],['green','cut'],['blue','store'],['store','under'],['cut','nook','crack'],['cut','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping owls',lv:21,sleep:1,m:[['owl','dark'],['owl','dark'],['owl','dark']]},guard:{n:'The night readers',lv:21,m:[['specter','dark'],['inkling','dark'],['imp','dark']]},
    blue:{n:'The flame thieves',lv:22,who:'flame thieves',m:[['imp','dark'],['wolf','dark'],['imp','dark']]},cut:{n:'The page eaters',lv:22,who:'page eaters',m:[['inkling','dark'],['owl','dark'],['inkling','dark']]},
    gate:{n:'Gate keepers',lv:23,m:[['specter','dark'],['wolf','dark'],['owl','dark']]},warden:{n:'The Last Reader',lv:24,boss:1,m:[['specter','dark'],['inkling','dark'],['imp','dark']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}},b=RL_BOWLS[arg];
    if(act==='verse'){z['v'+arg]=1;return{...quiet('“'+RL_MAZE.d6.notes(z)[arg]+'”'),ms:7000}}
    if(act==='shh'){z.caught=(z.caught||0)+1;hurt(.03);return quiet(z.caught===1?'Something pale rushes at you: “SHHHH!” It pushes you back to the door.':z.caught===4?'Dot whispers: “Walk, and look at the floor. Every row of boards has one stone in it.”':'“SHHHH!”')}
    if(act==='calm'){if(z.calm)return{ok:false};z.calm=1;return done('You ring the bell. Closing time! The Hush folds itself up like a newspaper and goes to sleep.')}
    if(act==='page'){if(z.page>1)return{ok:false};z.page++;if(z.page<2)return done('Every square is full. The page turns over, and there is another one.');return done('The page is written. Far off, near the entrance, bars rise, and a fire catches in the hearth.')}
    if(act==='flame'){if(z.c)return{ok:false,msg:'You can only carry one flame.'};if(z.page<2)return{ok:false,msg:'The fire is too small to give any away.'};if(rlFlames(z)>1)return{ok:false,msg:'The hearth gives away two flames, never three. The others are still out there.'};
      z.c=1;z.took=(z.took||0)+1;return quiet(z.took===1?'You carry a flame. It is brighter than your lantern.':z.took===6?'Dot whispers: “Moths go to a bowl that burns close by. Then they leave us alone.”':'')}
    if(act==='back'){if(!z.c)return{ok:false};z.c=0;return quiet('')}
    if(act==='put'){if(!b||!z.c||z.lit&b||z.open)return{ok:false};z.c=0;z.lit|=b;return quiet('The '+RL_BOWLN[arg]+' bowl burns.'+((z.lit&9)===9?' The red bowl and the white bowl, both at once. The gate!':''))}
    if(act==='take'){if(!b||z.c||!(z.lit&b)||z.open)return{ok:false};z.c=1;z.lit&=~b;return quiet('')}
    if(act==='moth'){if(!z.c)return{ok:false};z.c=0;z.moth=(z.moth||0)+1;return quiet(z.moth===1?'Moths, hundreds of them, all over your flame. It goes out.':z.moth===3?'The flame goes out. Dot whispers: “If a bowl burned at one end, they would all go there.”':'The moths put your flame out.')}
    if(act==='dark'){z.turned=(z.turned||0)+1;return quiet(z.turned===1?'It is so dark that you walk in a circle, and then you are back at the hearth. You need a flame in your hand here.':'You lose your way in the dark and come out at the hearth.')}
    if(act==='lock'){if(z.open)return{ok:false};if((z.lit&9)!==9)return{ok:false,msg:'Two hollows in the gate, one with a red stone and one with a white one. '+(z.lit&1?'The red one glows.':z.lit&8?'The white one glows.':'Both are dark.')};z.open=1;z.c=0;return done('Both stones glow. The gate opens, and every bowl in the Archive catches fire.')}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('The whole shelf swings round. A secret room!')}
    if(act==='loot'&&(arg==='nook'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:4000*(t+1),find:['d',3]}:arg==='nook'?{gems:first?60:10,tomes:3}:{core:['d',1],gems:first?50:10};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='nook'?'Behind the shelf':'Past the last light',s:arg==='nook'?'A list of every book that was ever returned late. The last line says: “One story. Not finished. The writer said they would come back.”':arg==='under'?'Words scratched low on the wall, where a child could reach: “Once there was a”':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_HAMLET={nessa:[300,318],tam:[270,316],guest1:[262,296],guest2:[318,300],guest3:[288,330]};   // where they stand in Lantern Hamlet
RL_MAIN.push(
 {id:'tam',node:'d0',n:'The Scarf With a Name',d:'In Hollowmere people are losing their names. A lamplighter is held at Gloomwood Edge. It is dark in there, so light the lamps.',rw:{xp:900,gold:9000,gems:50},pick:'d1',scene:'tam'},
 {id:'nessa',talk:'nessa',at:'d1',xy:RL_HAMLET.nessa,n:'Sign Here, Please',d:'Find Nessa, who keeps the inn, in Lantern Hamlet. She writes everything down.',rw:{xp:500,gems:40,tomes:2},scene:'nessa'},
 {id:'orrin',node:'d2',n:'The Ferryman Who Listened',d:'Orrin knows where the Eraser Wraith goes at night. He is held at Whisper Bog.',rw:{xp:1100,gold:10000,tomes:3,find:['d',8]},scene:'orrin'},
 {id:'pell',node:'d4',n:'Letters for Nobody',d:'Pell carries the letters to the Night Archive and knows who has the key. They are held on the Moonless Path.',rw:{xp:1200,gold:11000,tomes:3},pick:'d2',scene:'pell'},
 {id:'vesper',node:'d7',n:'Empty Armor',d:'The Hollow Knight locked up the archivist at the old graves. Two pale things drift there. Free Vesper and get the key.',rw:{xp:1300,gems:90,tomes:3},flag:'key5',item:'Key to the Night Archive',scene:'vesper'},
 {id:'night',node:'d6',n:'Into the Night Archive',d:'The First Lantern lies at the bottom of the Night Archive. In its light, the Eraser Wraith can’t hide.',rw:{xp:1500,gems:100,essence:['any',35],core:['d',1],find:['d',7]},flag:'lantern',item:'The First Lantern',scene:'night'},
 {id:'wraith',node:'d8',n:'The Fifth Chapter',d:'The Eraser Wraith wipes out what your champions know. A right answer writes it back.',rw:{xp:1500,gems:250,gold:20000,core:['d',2]},pick:'d3',flag:'ch5',item:'Lost chapter 5: The Night That Remembered Names',scene:'wraith'});
RL_STORYITEMS.push(['key5','Key to the Night Archive'],['lantern','The First Lantern'],['ch5','Lost chapter 5 of 7']);
Object.assign(RL_PICKS,{d1:{r:'rare',o:[[11,'spd','mistwalker'],[9,'cr','mistwalker'],[7,'hp','mistwalker']]},d2:{r:'rare',o:[[3,'cr','mistwalker'],[8,'def','mistwalker'],[1,'spd','mistwalker']]},d3:{r:'rare',o:[[6,'atk','mistwalker'],[10,'hpP','mistwalker'],[0,'res','mistwalker']]},
  names:{r:'rare',o:[[2,'cr','mistwalker'],[4,'hpP','mistwalker'],[2,'atkP','mistwalker']]}});

/* ---------- side quests ----------
   Who Am I?: the guest book at the Forgotten Crypt says something about five guests, and three people in the Hamlet say something about themselves.
   Lamplighters: six posts from the Hamlet to the bog, in order. The first lamp burns for LAMP_T seconds, and all six have to burn at once. */
const RL_GUESTS=['Ada','Bertil','Cosima','Dov','Emmeline'];
const RL_BOOK=['Room 1. Ada. Snores. Paid in buttons, and counted them twice.','Room 2. Bertil. Bought new boots at the market, in a hurry, and in the dark.','Room 3. Cosima. Asked for the room under the roof, with the window to the north.','Room 4. Dov. Wants no cheese in the house. Sleeps until noon.','Room 5. Emmeline. No breakfast, thank you. She says ours is not how it is done.'];
const RL_WHO=[['guest1',2,'My neck hurts from looking up. And somebody has written numbers all over the wall of my room, with chalk. Hundreds of them. I think it was me.'],['guest2',1,'I walk in circles. Always to the left. Look at my feet! Both of these are left ones, so what does that make me?'],['guest3',4,'I woke up at four, I was wide awake. My hands wanted to press something soft, over and over. And there is white dust in all my pockets.']];
const RL_POSTS=[[325,318],[365,312],[415,318],[470,300],[535,292],[590,275]],LAMP_T=18;
Object.assign(RL_SIDE,{
 names:{n:'Who Am I?',d:['Three guests in Lantern Hamlet have lost their names. Ask Nessa.','Read the guest book in the Forgotten Crypt.','Talk to the three guests in Lantern Hamlet and give each one the right name.'],at:'d1',rw:{xp:900,gold:9000,gems:40},pick:'names',open:(p,st)=>!!p.clr.d2&&!!st.flags.met_nessa},
 lamps:{n:'Lamplighters',d:['The road across Hollowmere is dark. Ask Tam in Lantern Hamlet.','Light the six lamps between Lantern Hamlet and Whisper Bog, one after another, before the first one goes out.'],at:'d1',rw:{xp:900,gems:120},open:(p,st)=>!!p.clr.d0&&!!st.flags.met_nessa}});
RL_SPOTS.push((p,st,add)=>{if(!rlRegOpen(p,'d'))return;const M=rlMainNow(st),N=k=>({svg:rl3dSvg('c-'+k,()=>rlCastSVG(k)),label:RL_CAST[k].n}),Q=st.side.names||{},L=st.side.lamps||{};
  add('nessa',RL_HAMLET.nessa,'npc',{...N('nessa'),hot:!!(M&&M.talk==='nessa')||rlSideOpen(p,'names')&&(!Q.s||Q.t.every(Boolean))});
  if(p.clr.d0)add('tam',RL_HAMLET.tam,'npc',{...N('tam'),hot:rlSideOpen(p,'lamps')&&!L.s});
  if(Q.s)RL_WHO.forEach(([k,n],i)=>add(k,RL_HAMLET[k],'npc',{...N(k),label:Q.t[i]?RL_GUESTS[n]:'?',hot:!Q.t[i]&&Q.s>1}));
  if(rlSideOpen(p,'names')&&Q.s)add('book',rlOff('d3',[6,5]),'book',{use:'Read the guest book'});
  if(L.s)RL_POSTS.forEach((xy,i)=>add('post'+i,xy,'post',{on:L.done||i<(L.n||0)?1:0,use:'Light the lamp'}))});
RL_TOUCH.nessa=(p,st)=>{const M=rlMainNow(st),Q=st.side.names||(st.side.names={});
  if(M&&M.talk==='nessa'){st.flags.met_nessa=1;rlStoryTick(p)}
  else if(rlSideOpen(p,'names')&&!Q.s){Q.s=1;Q.t=[0,0,0];rlScene('names')}
  else if(rlSideOpen(p,'names')&&Q.t.every(Boolean)){Q.done=1;rlScene('namesall',{end:()=>{rlSidePay(p,'names');rlSave(ui.sId);rl3dPush()}})}
  else rlScene({talk:[['nessa',!p.clr.d0?'Did you come by Gloomwood Edge? There is a light missing there, and the lad who goes with it.':p.clr.d8?'Forty-one names since this morning. My hand hurts, and I have never been happier.':rlSideOpen(p,'names')?Q.s>1?'You have read the book, so listen to them. What are they still doing, without knowing why?':'The guest book is in the Forgotten Crypt, up in the northwest.':rlNext(p).d]]});
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_TOUCH.book=(p,st)=>{const Q=st.side.names;if(!Q||!Q.s)return{ok:false};if(Q.s<2)Q.s=2;rlScene({talk:RL_BOOK.map(t=>['nessa',t]).concat([['dot','That is Nessa’s handwriting. We can come back and read it again, if we forget.']])});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_WHO.forEach(([k,n,clue],i)=>RL_TOUCH[k]=(p,st)=>{const Q=st.side.names;if(!Q||!Q.s)return{ok:false};
  if(Q.t[i]){rlScene({talk:[[k,['Cosima! And those are star charts! Of course they are.','Bertil. Bertil. Bertil! It even sounds like boots.','Emmeline. And the dough! It has been rising since four, it will be all over the kitchen!'][i]]]});rlSceneShow();return{ok:true}}
  const left=Math.ceil(((Q.w||{})[i]-Date.now())/1000);if(left>0){rlScene({talk:[[k,'I am trying on that other name you gave me. It is too tight around the shoulders. Ask me again in a moment.']]});rlSceneShow();return{ok:true}}
  if(Q.s<2){rlScene({talk:[[k,clue],['dot','We don’t know any names yet. Nessa said they are all in the guest book, in the Forgotten Crypt.']]});rlSceneShow();return{ok:true}}
  rlScene({talk:[[k,clue],['dot','Who is this?']],opts:RL_GUESTS.map((name,j)=>[name,()=>{
    if(j===n){Q.t[i]=1;rlScene({talk:[[k,RL_GUESTS[n]+' … '+RL_GUESTS[n]+'! Yes! That one fits!'],...(Q.t.every(Boolean)?[['dot','That was the last one. Let’s tell Nessa!']]:[])]})}
    else{(Q.w||(Q.w={}))[i]=Date.now()+20000;rlScene({talk:[[k,name+'? … '+name+'. Hm. If you say so.'],['dot','I don’t think that was right.']]})}
    rlSave(ui.sId);rl3dPush();rlSceneShow()}])});rlSceneShow();return{ok:true}});
RL_TOUCH.tam=(p,st)=>{const L=st.side.lamps||(st.side.lamps={});
  if(rlSideOpen(p,'lamps')&&!L.s){L.s=1;L.n=0;rlScene('lamps')}
  else rlScene({talk:[['tam',L.done?'I walk the road every evening. It takes me an hour. It used to take me an hour and a half, but people stopped me to talk.':rlSideOpen(p,'lamps')?'Six lamps, starting at the Hamlet. They have to burn all at once, and the first one does not wait for long. You will have to run.':'I sleep at the inn now. I leave a light on. Nobody minds.']]});
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
let rlLampClock=0;
const rlLampsOut=()=>{clearTimeout(rlLampClock);const p=P_(),L=p&&rlSt(p).side.lamps;if(!L||L.done||!L.n)return;L.n=0;rlSave(ui.sId);rl3dPush();rl3dSay('The first lamp goes out, and then all the others. Start again near Lantern Hamlet.')};
RL_POSTS.forEach((_,i)=>RL_TOUCH['post'+i]=(p,st)=>{const L=st.side.lamps;if(!L||!L.s||L.done)return{ok:false};
  const left=Math.ceil(((L.t||0)-Date.now())/1000);if(L.n&&left<=0)L.n=0;   // the page was closed while they burned
  if(i!==L.n)return{ok:false,msg:L.n?'The match goes out. The next lamp in the row comes first.':'The mist puts it straight out. Start with the lamp closest to Lantern Hamlet.'};
  if(!i){L.t=Date.now()+LAMP_T*1000;clearTimeout(rlLampClock);rlLampClock=setTimeout(rlLampsOut,LAMP_T*1000)}
  L.n=i+1;if(L.n===RL_POSTS.length){clearTimeout(rlLampClock);L.done=1;rlScene('lampsall',{end:()=>{rlSidePay(p,'lamps');rlSave(ui.sId);rl3dPush()}});rlSceneShow()}
  rlSave(ui.sId);rl3dPush();return{ok:true,msg:L.done?'':`Lamp ${L.n} of ${RL_POSTS.length} burns. ${i?left:LAMP_T} seconds left.`}});

/* ---------- the Eraser Wraith ----------
   Every third turn he wipes one strong skill off a champion. A right answer writes the skill that went first back. After two of those he
   turns over a Blank Page: it hits everyone, and harder for every skill that is missing. Without the First Lantern he slips into the mist after each wipe,
   and hardly anything hurts him until somebody answers right. */
RL_FX.erased={n:'Erased',c:'#d9d3ea',g:'▭',d:'One strong skill has been wiped out. A right answer from anyone on the team writes it back'};
RL_FX.mist={n:'In the mist',c:'#b9b2d6',g:'☁',d:'Hardly anything hurts him. A right answer finds him again'};
if(typeof RL_FXG!=='undefined'){RL_FXG.erased='<path d="M4 15l8-9 7 6-6 7H7z"/><path d="M4 21h16"/>';RL_FXG.mist='veil'}
const RL_WR_SK=[rlSk('Cold Quill',{m:2.7}),rlSk('Wipe Out',{cd:0,m:1.3}),rlSk('Blank Page',{cd:0,tg:'eA',m:1})],RL_WR={hp:1,atk:1,each:.5,mist:3,t:5};
const _rlEncD=rlEncounter;
rlEncounter=function(id,o){if(id!=='d8')return _rlEncD(id,o);const p=typeof P_==='function'?P_():null,up=rlUp(p,'d'),n=RL_N.d8,was=n.lv;n.lv=was+up;let enc;try{enc=_rlEncD(id,o)}finally{n.lv=was}
  const boss=enc.waves[1].find(u=>u.boss);boss.wipe={lens:!p||!!rlSt(p).flags.lantern,n:0,k:0};boss.sk=RL_WR_SK;boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_WR.hp),atk:rlR1(boss.stats.atk*RL_WR.atk)};
  const small=(id,d)=>rlMonUnit(id,'dark',enc.lv-d);enc.waves=[[small('inkling',2),small('wolf',3),small('imp',2)],[small('inkling',4),boss,small('owl',4)]];return rlHardBoss(id,enc)};
const rlErased=B=>B.side[0].filter(x=>x.alive).flatMap(x=>x.fx.filter(f=>f.k==='erased').map(f=>({u:x,f}))).sort((a,b)=>a.f.o-b.f.o);
const _rlUsableD=rlUsable;
rlUsable=function(u,i){return _rlUsableD(u,i)&&!(i>0&&u.fx&&u.fx.some(f=>f.k==='erased'&&f.i===i))};
// what he can wipe out: strong skills, one for each champion, and never the last one the team has, or nobody could answer any more
function rlWipeable(B){const strong=x=>x.sk.map((s,i)=>i).filter(i=>i>0&&!x.sk[i].pas&&!x.fx.some(f=>f.k==='erased'&&f.i===i)),T=B.side[0].filter(x=>x.alive),all=T.reduce((a,x)=>a+strong(x).length,0);
  return all<2?[]:T.filter(x=>!rlHas(x,'erased')&&!rlHas(x,'immune')&&!rlHas(x,'veil')&&strong(x).length).map(x=>({x,i:strong(x).sort((a,b)=>x.cds[a]-x.cds[b]||b-a)[0]}))}
const _rlAID=rlAI;
rlAI=function(B,u){const J=u.wipe;if(!J)return _rlAID(B,u);const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(J.k>1&&rlHas(u,'windup')){J.k=0;u.fx=u.fx.filter(f=>f.k!=='windup');return{i:2}}
  J.n++;const W=J.n%2?rlWipeable(B):[];if(W.length){J.k++;const w=W[Math.floor(Math.random()*W.length)];J.i=w.i;return{i:1,tid:w.x.uid}}
  if(J.k>1){u.fx.push({k:'windup',t:9});return{i:0,tid:low&&low.uid,warn:'Blank Page'}}return{i:0,tid:low&&low.uid}};
const _rlActD=rlAct;
rlAct=function(B,u,i,tid,power){const J=u.wipe,gone=J&&i===2?rlErased(B).length:0,ev=_rlActD(B,u,i,tid,J&&i===2?1+RL_WR.each*gone:power);
  if(J&&i===1&&u.alive){const t=B.side[1-u.side].find(x=>x.uid===tid);if(t&&t.alive&&!rlHas(t,'immune')){t.fx.push({k:'erased',t:RL_WR.t,i:J.i,o:B.turn*10+J.n});ev.push({k:'fx',u:t.uid,f:'erased'})}
    if(!J.lens&&!rlHas(u,'mist')){J.def=u.stats.def;u.stats={...u.stats,def:u.stats.def*RL_WR.mist};u.fx.push({k:'mist',t:99});ev.push({k:'fx',u:u.uid,f:'mist'})}}
  return ev};
const _rlAnswerFxD=rlAnswerFx;
rlAnswerFx=function(B,u,ok){const ev=_rlAnswerFxD(B,u,ok);if(ok!==true||!u||u.side!==0||B.status!=='go')return ev;const w=B.side[1].find(x=>x.wipe&&x.alive);if(!w)return ev;
  const e=rlErased(B)[0];if(e){e.u.fx=e.u.fx.filter(f=>f!==e.f);ev.push({k:'fxgone',u:e.u.uid})}
  if(rlHas(w,'mist')){w.stats={...w.stats,def:w.wipe.def};w.fx=w.fx.filter(f=>f.k!=='mist');ev.push({k:'fxgone',u:w.uid})}return ev};
RL_HINTS.d8=st=>st.flags.lantern?'He wipes out one strong skill at a time. A right answer from anyone writes it back. The more skills are missing, the harder his Blank Page hits.':'He wipes out your strong skills and slips into the mist, where hardly anything hurts him. A right answer finds him again. In the light of the First Lantern from the Night Archive, he couldn’t hide.';
RL_HINTS.fight_d8=B=>{const u=B.side[1].find(x=>x.wipe&&x.alive);if(!u)return'';const E=rlErased(B),T=E.map(({u,f})=>u.name+'’s '+u.sk[f.i].n);
  return rlHas(u,'mist')?'He is in the mist. Use a strong skill and answer right to find him.':rlHas(u,'windup')?(T.length?'The Blank Page comes next! Missing: '+T.join(' and ')+'. A right answer writes one back.':'The Blank Page comes next, but nothing is missing. It will not hurt much.'):T.length?'Wiped out: '+T.join(' and ')+'. A right answer from anyone writes one back.':''};
