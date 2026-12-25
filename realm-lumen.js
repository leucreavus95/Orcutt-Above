"use strict";
/* ================================================================
   REALM STORY, FOURTH REGION: Lumen Spires. Its people, camps,
   quests, the Gleaming Vault labyrinth and the Gilded Arbiter. The
   machinery is in realm-story.js; this file adds to its lists.
   realm-campart.js and realm-mazevault.js draw the places.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  remy:{n:'Remy',r:'Choir singer',g:'m'},
  ilse:{n:'Ilse',r:'Tuner of the Spires',g:'f'},
  wren:{n:'Wren',r:'Glass blower',g:'f'},
  corin:{n:'Corin',r:'Clerk of the court',g:'m'},
  maud:{n:'Maud',r:'Keeper of the Watch',g:'f',old:1},
  fenn:{n:'Fenn',r:'Mirror maker',g:'m'}});
Object.assign(RL_TALK,{
 remy:[['remy','You can hear me? Good. I can hardly hear you. I have candle wax in both ears.'],['remy','At dawn the towers sing. They used to sing us awake. Now they sing something else, and everybody stops what they are doing and obeys.'],['dot','What does the song tell them to do?'],['remy','Stand straight. Walk in step. Never answer back. My whole choir walked away like that. Ask Ilse in Sunspire. She tunes the towers, so she wears wax too.']],
 ilse:[['ilse','Speak up, Keeper! And stay where I can see your lips.'],['ilse','The Gilded Arbiter lives above the Spires. He was the fairest judge in the Realm. He heard both sides, every time, however long it took.'],['ilse','Then his story was wiped. All that is left of it is one word: guilty. He put that word into the towers, and the towers sing it.'],['dot','Can’t you tune them back?'],['ilse','Not while he sings louder. Find Wren, who blows our glass. She is held at Radiant Terrace. And mind the lamps in those camps. If the light finds you, the whole camp comes.']],
 wren:[['wren','They made me grind lenses for their lamps. I ground every one of them a little bit wrong.'],['wren','You want the Arbiter? You need the Judge’s Lens. My grandmother made it, so that he could see a thing from the other side.'],['wren','It is in the Gleaming Vault. Corin would know who has the key. He writes everything down. They have him at the Choir of Glass.']],
 corin:[['corin','Case four thousand and eleven: Corin the clerk, accused of whispering. Guilty. Case four thousand and twelve: my hat. Guilty.'],['dot','Wait, your hat was guilty?'],['corin','He does not listen any more, he only counts. The same word again and again. And anyone who repeats what was just done makes him furious. I think it reminds him of himself.'],['corin','Maud keeps the key to the Vault, up at Seraph’s Watch. Please hurry. There is one old case I want him to hear again.']],
 maud:[['maud','Forty years I kept those lamps, so that people could find their way home at night. And they turned them round to hunt with.'],['maud','Here is the key to the Vault. The light in there still belongs to nobody. Be kind to it, and it will build you a bridge.'],['jory','Took you long enough. I tried the Vault. My own reflection would not let me through.'],['dot','What did you say to it?'],['jory','That I was right and it was wrong. Why?']],
 lens:[['dot','Look through it! You can see what he is about to do.'],['ilse','That is the Judge’s Lens. He used to hold it up before every verdict, to see the other side.'],['ilse','Remember what Corin said. If one of yours does the same thing the one before did, he will call it guilty. Give him nothing to say, and he will have to lower his scythe.']],
 arbiter:[['corin','He put the scythe down. He said: “I would like to hear that again, please.” Forty witnesses are lining up outside.'],['odette','The fourth chapter, The Judge Who Listened! The towers are singing it already.'],['corin','And here is that old case. “Everybody against the Blank.” It was never closed. In the space for the other side, there is nothing. Nobody ever spoke for it.'],['dot','Maybe nobody asked.'],['odette','… Dot, there is a line missing here, too.']],
 tune:[['ilse','With the choir free, I can work again. But three towers are out of tune, and I have only two hands and bad knees.'],['ilse','A tower is just numbers. Every note is a sum, and a tower knows when the sum is wrong. Two right answers in a row, and it will hold its note.'],['ilse','They stand at Radiant Terrace, in the Prism Garden and by the Light Shrine.']],
 tuneall:[['ilse','Hush. Listen. There it is! I have not taken this wax out for a hundred and six days.'],['remy','That is my part! That is the part I sing!'],['ilse','Take one of these, Keeper. They are cut from tower glass, so they never go flat.']],
 mirror:[['fenn','Every mirror I make tells a small lie. Kind ones, mostly. All but one.'],['fenn','It stands in the Prism Garden, and I cannot sell it. People look into it and see exactly how good they are. It fights back.'],['fenn','If your team can beat what is in there, one of them will have learned something no teacher could tell them.']],
 mirrorwin:[['fenn','You beat it? Then you beat somebody who knew every single thing you know.'],['dot','I looked in it, too. There was nobody there. Just a very short sentence.'],['fenn','A short sentence can still be true, little one. Now, who learned the most?']]});

/* ---------- monster camps ----------
   beams: the watch lamps, {at:[x,z], a: where the light points in degrees (0 = toward the gate), sw: how far it swings each way
   (0 = it goes all the way round), sp: how fast}. Walls and everything solid in the yard throw a shadow. Whoever stands in the light
   for half a second brings the whole camp. A lamp can be turned on a pack: it is blinded, and your team goes first. */
Object.assign(RL_CAMPS,{
 l0:{r:13,cost:4,goal:'Free Remy, the choir singer',who:'remy',tower:0,beams:[{at:[0,-9],a:0,sw:58,sp:.42}],packs:[
   {n:'Gate guards',at:[2.2,6.1],face:0,lv:18,m:[['owl','light'],['wisp','light'],['owl','light']]},
   {n:'Campfire crew',at:[8.6,-2.4],face:-60,lv:18,m:[['golem','light'],['wisp','light'],['specter','light']]},
   {n:'Stair wardens',at:[-7.6,-3.4],face:60,lv:19,m:[['drake','light'],['owl','light'],['wisp','light']]}]},
 l1:{r:13,cost:4,goal:'Free Wren, the glass blower',who:'wren',tower:0,beams:[{at:[10.4,-2.6],a:-72,sw:36,sp:.5},{at:[-9.2,-5.2],a:62,sw:34,sp:.43}],packs:[
   {n:'Gate guards',at:[-2.6,6.2],face:20,lv:19,m:[['wisp','light'],['golem','light'],['wisp','light']]},
   {n:'Campfire crew',at:[7.2,.3],face:-90,lv:19,m:[['owl','light'],['drake','light'],['owl','light'],['specter','light']]},
   {n:'The captain',at:[.2,-7],face:0,lv:20,cap:'Foreman Glint',m:[['golem','light'],['wisp','light'],['drake','light']]}]},
 l4:{r:13.5,cost:4,goal:'Free Corin, the clerk',who:'corin',tower:0,beams:[{at:[1.8,-5.8],a:0,sw:70,sp:.4},{at:[-10.4,1.4],a:80,sw:40,sp:.53}],packs:[
   {n:'Gate guards',at:[2.6,7.1],face:0,lv:20,m:[['specter','light'],['owl','light'],['specter','light']]},
   {n:'Campfire crew',at:[7.4,-5.4],face:-40,lv:20,m:[['wisp','light'],['drake','light'],['wisp','light'],['golem','light']]},
   {n:'The captain',at:[-7,-3.7],face:30,lv:21,cap:'Cantor Shrill',m:[['owl','light'],['specter','light'],['wisp','light']]}]},
 l7:{r:14.5,cost:6,goal:'Free Maud and take her key',who:'maud',tower:0,beams:[{at:[0,1],a:0,sw:0,sp:.42},{at:[11.2,5.4],a:-112,sw:34,sp:.45},{at:[-11.2,5.6],a:112,sw:34,sp:.38}],packs:[
   {n:'Gate guards',at:[1.6,6.3],face:0,lv:21,m:[['golem','light'],['specter','light'],['owl','light']]},
   {n:'Campfire crew',at:[9.4,-1.6],face:-70,lv:21,m:[['drake','light'],['wisp','light'],['specter','light'],['owl','light']]},
   {n:'Lamp turners',at:[-9.4,-1.2],face:70,lv:22,lead:0,m:[['wisp','light'],['drake','light'],['wisp','light']]},
   {n:'The captain',at:[-1.6,-6.4],face:0,lv:23,cap:'Seraph Vane',m:[['specter','light'],['golem','light'],['drake','light']]}]}});

/* ---------- the Gleaming Vault ----------
   The light of the vault is red, green and blue, each from its own lamp, and mixed in a crystal over the middle. A bridge is made of one
   mixture and is only there while exactly that mixture shines. The gate wants all three. The blue lamp has lost its glass. From the
   start it takes fourteen moves to light all three beside the gate, and there is a way back from everywhere (checked by trying every state). */
const RL_LIGHT={1:'red',2:'green',3:'yellow (red and green)',4:'blue',5:'magenta (red and blue)',6:'cyan (green and blue)',7:'white (all three)'};
const RL_LAMPS={red:1,green:2,blue:4};
function rlVaultNew(o){return{v:2,k:{},hp:{},seen:{in:1},twin:0,lamp:0,...o}}
RL_MAZE.l6={n:'Gleaming Vault',todo:z=>z.open?'Find the Judge’s Lens':!z.sun?'Walk the plates with your twin':!z.glass?'Find the blue glass':'Send white light to the crystal',cost:6,lv:22,key:'key4',locked:'Maud, Seraph’s Watch',make:rlVaultNew,
  notes:()=>['The lamp walks, and the shade walks with it. Wait for the shade to come to you.','Your twin does what you do, the other way round. A wall can stop one of you and not the other.','Red and green make yellow. Red and blue make magenta. Green and blue make cyan. A bridge answers only to its own color.'],
  rooms:{in:{c:0,r:0,n:'The bright door'},store:{c:1,r:0,n:'The lost lenses'},shade:{c:-1,r:0,n:'Hall of shade'},guard:{c:-2,r:0,n:'Guard room'},twin:{c:-2,r:1,n:'The glass twin'},fire:{c:-1,r:1,n:'A quiet corner'},red:{c:0,r:1,n:'The red lamp'},
    blue:{c:-1,r:2,n:'The blue lamp'},green:{c:0,r:2,n:'The green lamp'},cut:{c:1,r:2,n:'The glass cutters'},chest:{c:-2,r:2,n:'Treasure'},gate:{c:0,r:3,n:'Gate keepers'},warden:{c:1,r:3,n:'The empty court'},nook:{c:1,r:9,n:'Secret: behind the cutters'},under:{c:1,r:9,n:'Secret: over the white bridge'}},
  links:[['in','shade'],['in','store'],['in','red'],['shade','guard'],['guard','twin','pk_guard'],['twin','fire','sun'],['fire','red'],['twin','chest','ask'],['fire','blue'],['red','green'],['blue','green'],['green','cut'],['store','under'],['cut','nook','crack'],['green','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping owls',lv:21,sleep:1,m:[['owl','light'],['owl','light'],['owl','light']]},guard:{n:'Vault guards',lv:21,lead:1,m:[['golem','light'],['wisp','light'],['drake','light']]},
    blue:{n:'The lamp thieves',lv:22,who:'lamp thieves',m:[['drake','light'],['specter','light'],['wisp','light']]},cut:{n:'The glass cutters',lv:22,who:'glass cutters',lead:2,m:[['golem','light'],['owl','light'],['specter','light']]},
    gate:{n:'Gate keepers',lv:23,m:[['specter','light'],['drake','light'],['golem','light']]},warden:{n:'The High Bailiff',lv:24,boss:1,m:[['golem','light'],['wisp','light'],['owl','light']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}};
    if(act==='verse'){z['v'+arg]=1;return{...quiet('“'+RL_MAZE.l6.notes(z)[arg]+'”'),ms:7000}}
    if(act==='lit'){z.caught=(z.caught||0)+1;hurt(.03);return quiet(z.caught===1?'The light finds you and throws you back. Stay in the shade of the pillars.':z.caught===5?rlDotSays('Every shade moves. Stand behind a pillar and wait until the next shade comes close.',1):'')}
    if(act==='dim'){if(z.dim)return{ok:false};z.dim=1;return done('You pull the cord by the door. The lamp goes out, and the hall is only a hall.')}
    if(act==='twin'){if(z.sun)return{ok:false};z.twin++;if(z.twin<2)return done('Both plates sink, and your twin nods. Two more plates light up.');z.sun=1;return done('Your twin puts a hand on the glass, and smiles. The bars rise, and sunlight runs down to the three lamps.')}
    if(act==='lamp'){const m=RL_LAMPS[arg];if(!m||z.open)return{ok:false};if(!z.sun)return{ok:false,msg:'The lamp is cold. No light comes down to it yet.'};if(arg==='blue'&&!z.glass)return{ok:false,msg:'The frame is empty. Somebody has taken the blue glass.'};
      z.lamp^=m;z.turns=(z.turns||0)+1;return quiet((z.lamp?'The light is '+RL_LIGHT[z.lamp]+' now.':'The vault goes dark.')+(z.turns===14&&!z.glass?' '+rlDotSays('We need yellow to reach the cutters. Red and green.',1):z.turns===22?' '+rlDotSays('Put the green lamp out before you leave it. Red alone opens the way back.',1):''))}
    if(act==='glass'){if(z.glass||!z.k.cut)return{ok:false};z.glass=1;return done('You found the blue glass. It fits the frame of the third lamp.')}
    if(act==='ring'||act==='lock'){if(z.open)return{ok:false};if(z.lamp!==7)return{ok:false,msg:act==='lock'?'No keyhole, only a crystal set in the bars. It is waiting for white light.':'The crystal shows '+(z.lamp?RL_LIGHT[z.lamp]:'nothing')+'. The gate wants white.'};if(act==='lock')return{ok:false,msg:'White light! Now send it through the crystal in the middle of the room.'};
      z.open=1;return done('White light runs through every wall. The gate opens, and all the bridges stay.')}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('Where the light leaks out there is no stone at all. A secret room!')}
    if(act==='loot'&&(arg==='nook'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:3500*(t+1),find:['l',3]}:arg==='nook'?{gems:first?60:10,tomes:3}:{core:['l',1],gems:first?50:10};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='nook'?'Behind the cutters':'Over the white bridge',s:arg==='nook'?'Etched into a broken mirror: “It asked me who it was. I did not know what to say.”':arg==='under'?'A child’s letter to the judge: “Please, can you ask the empty page what it wants?”':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_SUNSPIRE={ilse:[1720,644],fenn:[1680,616]};   // where they stand in Sunspire
RL_MAIN.push(
 {id:'remy',node:'l0',n:'The Song at Dawn',d:'The towers of Lumen Spires sing, and people obey. A singer who got away is held at Dawn Stair. Stay out of the light and free him.',rw:{xp:120,gold:8000,gems:50},pick:'l1',scene:'remy'},
 {id:'ilse',talk:'ilse',at:'l2',xy:RL_SUNSPIRE.ilse,n:'Wax in Both Ears',d:'Find Ilse, who tunes the towers, in Sunspire.',rw:{xp:70,gems:40,tomes:1},scene:'ilse'},
 {id:'wren',node:'l1',n:'Lenses Ground Wrong',d:'Wren the glass blower is held at Radiant Terrace. Two lamps guard the yard. Turn one of them on the guards.',rw:{xp:150,gold:8500,tomes:3,find:['l',8]},scene:'wren'},
 {id:'corin',node:'l4',n:'Case Four Thousand and Eleven',d:'The court’s clerk is held at the Choir of Glass. He knows who has the key to the Gleaming Vault.',rw:{xp:160,gold:9500,tomes:3},pick:'l2',scene:'corin'},
 {id:'maud',node:'l7',n:'The Lamps of the Watch',d:'Maud kept the lamps at Seraph’s Watch until somebody turned them round. Free her and get the key.',rw:{xp:180,gems:90,tomes:3},flag:'key4',item:'Key to the Gleaming Vault',scene:'maud'},
 {id:'vault',node:'l6',n:'Into the Gleaming Vault',d:'The Judge’s Lens lies in the Gleaming Vault. It shows the other side of things, and what the Arbiter does next.',rw:{xp:210,gems:100,core:['l',1],find:['l',7]},flag:'lens',item:'The Judge’s Lens',scene:'lens'},
 {id:'arbiter',node:'l8',n:'The Fourth Chapter',d:'The Gilded Arbiter punishes a champion who uses the same skill as the one before. Take turns with your skills, and he has nothing to say.',rw:{xp:210,gems:250,gold:17500,core:['l',2]},pick:'l3',flag:'ch4',item:'Lost chapter 4: The Judge Who Listened',scene:'arbiter'});
RL_STORYITEMS.push(['key4','Key to the Gleaming Vault','Opens the labyrinth in the Gleaming Vault.'],['lens','The Judge’s Lens','Shows what the Arbiter does next.'],['ch4','Lost chapter 4 of 7','A torn page from the missing book.']);
Object.assign(RL_PICKS,{l1:{r:'rare',o:[[9,'cr','pilgrim'],[7,'hp','pilgrim'],[11,'spd','pilgrim']]},l2:{r:'rare',o:[[1,'spd','pilgrim'],[3,'cr','pilgrim'],[8,'def','pilgrim']]},l3:{r:'rare',o:[[10,'hpP','pilgrim'],[6,'atk','pilgrim'],[2,'res','pilgrim']]},
  tune:{r:'rare',o:[[0,'cr','pilgrim'],[5,'hpP','pilgrim'],[0,'atkP','pilgrim']]}});

/* ---------- side quests ----------
   Out of Tune: three singing towers, each wants two right answers. The first one stays when the second goes wrong (T.h).
   The Honest Mirror: a fight against the reflection of the student's own team. One champion gets better at a skill. */
const RL_TUNE=[['l1','the tower at Radiant Terrace',[7,-6.5]],['l3','the tower in the Prism Garden',[7.5,6]],['l5','the tower by the Light Shrine',[-11,9.5]]],RL_MIRROR=['l3',[-7,-2]];
Object.assign(RL_SIDE,{
 tune:{n:'Out of Tune',d:['Three towers still sing the wrong note. Ask Ilse in Sunspire.','Tune the three towers. Each one wants two right answers.','All three towers sing again. Tell Ilse in Sunspire.'],at:'l2',rw:{xp:120,gold:8000,gems:40},pick:'tune',open:(p,st)=>!!p.clr.l4&&!!st.flags.met_ilse},
 mirror:{n:'The Honest Mirror',d:['Fenn, the mirror maker in Sunspire, has a mirror he cannot sell. Ask him why.','Go to the mirror in the Prism Garden and beat your own team’s reflection.','Tell Fenn in Sunspire that you beat the mirror.'],at:'l3',rw:{xp:120,gems:80},open:(p,st)=>!!st.flags.met_ilse}});
// which towers are left, in the journal and in the corner
const _rlTideCluesL=rlTideClues;
rlTideClues=function(p){_rlTideCluesL(p);const T=rlSt(p).side.tune;if(T&&T.s)RL_SIDE.tune.d[1]=`Each tower wants two right answers. Still out of tune: ${RL_TUNE.map((q,i)=>T.t[i]?'':q[1]+((T.h||{})[i]?' (1 of 2)':'')).filter(Boolean).join(', ')}.`};
RL_SPOTS.push((p,st,add)=>{if(!rlRegOpen(p,'l'))return;const M=rlMainNow(st),N=k=>({who:rlFolk(k),label:RL_CAST[k].n}),T=st.side.tune||{},Q=st.side.mirror||{};
  add('ilse',RL_SUNSPIRE.ilse,'npc',{...N('ilse'),mark:rlMark(M&&M.talk==='ilse'||rlSideOpen(p,'tune')&&T.s&&T.t.every(Boolean),rlSideOpen(p,'tune')&&!T.s)});
  add('fenn',RL_SUNSPIRE.fenn,'npc',{...N('fenn'),mark:rlMark(rlSideOpen(p,'mirror')&&Q.won,rlSideOpen(p,'mirror')&&!Q.s)});
  if(rlSideOpen(p,'tune')&&T.s)RL_TUNE.forEach(([id,n,at],i)=>add('tune'+i,rlOff(id,at),'spire',{on:T.t[i]?1:0,use:'Tune the tower'}));
  if(rlSideOpen(p,'mirror')&&Q.s&&!Q.won)add('mirror',rlOff(...RL_MIRROR),'mirror',{use:'Look into the mirror'})});
RL_SAYS.ilse=(p,st)=>{const M=rlMainNow(st);return M&&M.id==='ilse'?'':!p.clr.l0?'Did you come up by Dawn Stair? No? There is still a camp down there, with one of ours in it.':p.clr.l8?'The towers sing the old song again. I leave the window open for it.':rlSideOpen(p,'tune')?'The towers are at Radiant Terrace, in the Prism Garden and by the Light Shrine. Two right answers in a row, each.':rlNext(p).d};
RL_TOUCH.ilse=(p,st)=>{const M=rlMainNow(st),T=st.side.tune||(st.side.tune={});
  if(M&&M.talk==='ilse'){st.flags.met_ilse=1;rlStoryTick(p)}
  else if(rlSideOpen(p,'tune')&&!T.s){T.s=1;T.t=[0,0,0];rlScene('tune')}
  else if(rlSideOpen(p,'tune')&&T.t.every(Boolean)){T.done=1;rlScene('tuneall');rlSidePay(p,'tune')}
  else rlSays(p,'ilse','ilse');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_TUNE.forEach(([,name],i)=>RL_TOUCH['tune'+i]=(p,st)=>{const T=st.side.tune;if(!T||!T.s||T.done||T.t[i])return{ok:false};
  const left=Math.ceil(((T.w||{})[i]-Date.now())/1000);if(left>0)return{ok:false,msg:`The tower is still ringing from the wrong note. Wait ${left} second${left===1?'':'s'}${T.t.some((v,j)=>!v&&j!==i)?', or try another one':''}.`};
  const s=S(ui.sId),ask=n=>rlScene({q:genQuestion((C(s.classId)||{level:2}).level),who:n?'One more, to hold the note':'The tower hums a sum',end:ok=>{p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{});if(n){T.t[i]=1;rl3dSay('The note is right, and it holds. '+(T.t.every(Boolean)?'All three towers sing again. Tell Ilse.':'The tower sings.'))}else{(T.h||(T.h={}))[i]=1;ask(1)}}
    else{(T.w||(T.w={}))[i]=Date.now()+20000;rl3dSay(n?'The first note holds. Give the tower a moment, then try the second one.':'The note slips away. Give the tower a moment, then try again.')}rlSave(ui.sId);rl3dPush()}});
  ask((T.h||{})[i]?1:0);rlSceneShow();return{ok:true}});
RL_SAYS.fenn=(p,st)=>{const Q=st.side.mirror||{};return Q.done?'I put a cloth over that mirror. Some days I lift a corner of it.':Q.s?'The mirror stands in the Prism Garden. Bring your best, because it will.':'Mind your elbows in here. Everything breaks twice, once in front and once behind.'};
RL_TOUCH.fenn=(p,st)=>{const Q=st.side.mirror||(st.side.mirror={});
  if(rlSideOpen(p,'mirror')&&!Q.s){Q.s=1;rlScene('mirror')}
  else if(rlSideOpen(p,'mirror')&&Q.won){const who=p.team.filter(id=>rlSkNext(p,id)!=null),pay=()=>{Q.done=1;rlSidePay(p,'mirror');rlSave(ui.sId);rl3dPush()};
    rlScene({talk:RL_TALK.mirrorwin,...(who.length?{opts:who.map(id=>[crName(id,p.heroes[id].st),()=>{const k=rlSkNext(p,id);p.heroes[id].sk[k]++;rlScene({card:1,t:'A lesson learned',s:`${crName(id,p.heroes[id].st)}’s ${RL_H[id].sk[k].n} is level ${p.heroes[id].sk[k]} now.`});pay();rlSceneShow()}])}:{end:()=>{p.tomes+=6;rlScene({card:1,t:'A lesson learned',s:'Your team knows every skill already, so Fenn gives you 6 tomes.'});pay()}})})}
  else rlSays(p,'fenn','fenn');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
const rlSkNext=(p,id)=>{const h=p.heroes[id],k=h&&[1,2,0].find(k=>h.sk[k]<rlSkMax(id,k));return k==null?null:k};
RL_TOUCH.mirror=(p,st)=>{rlScene({talk:[['dot','That is you. And that is me. No, wait, I am not in there.'],['dot','They have the same skills as your team, and the same gear. But they can’t answer questions. Only you can.']],opts:[['Fight the reflection',()=>rlMirrorFight(p)],['Not now',()=>{}]]});rlSceneShow();return{ok:true}};
function rlMirrorFight(p){const s=S(ui.sId),T=rlTeamUnits(p),foes=T.map(u=>({...rlHeroUnit(p,u.id,{...u.stats,hp:Math.round(u.stats.hp*1.15),atk:rlR1(u.stats.atk*1.1)}),name:u.name+'’s reflection'}));
  rlStartBattle(s,p,{lv:rlTeamLv(p),kind:'battle',side:'mirror',reg:'l',xpx:.8,title:'The Honest Mirror',el:'light',loseNote:'The mirror waits. Right answers are the one thing it cannot copy.'},T,[foes])}
RL_ENDS.mirror=(p,st,won)=>{if(!won)return;(st.side.mirror||(st.side.mirror={})).won=1;rlScene({talk:[['dot','You beat yourself! I mean that in a nice way. Let’s tell Fenn.']]})};

/* ---------- the Gilded Arbiter ----------
   He watches the whole team. Whoever uses the same skill (first, second or third) as the champion who went before is guilty, until they
   use another one than the champion before them (Albert, Dec 22). B.said: the skill used last, and by whom. After two
   blows he raises his scythe, and on his next turn he gives the Verdict: hard on the guilty, light on the rest. If nobody is guilty and
   the student has the Judge's Lens, he lowers the scythe and stands open. */
RL_FX.guilty={n:'Guilty',c:'#ffb52e',g:'⚖',d:'Broke the Arbiter’s law. The Verdict hits much harder. Follow the law next time to clear it'};
if(typeof RL_FXG!=='undefined')RL_FXG.guilty=['star',1];
const RL_ARB_SK=[rlSk('Sentence',{m:2.9}),rlSk('Order in Court',{cd:0,tg:'self',fx:[]}),rlSk('Verdict',{cd:0,tg:'eA',m:1.7})],RL_ARB={hp:1,atk:1,guilty:3.2,cold:4.4};
const _rlEncL=rlEncounter;
rlEncounter=function(id,o){if(id!=='l8')return _rlEncL(id,o);const p=typeof P_==='function'?P_():null,up=rlUp(p,'l'),n=RL_N.l8,was=n.lv;n.lv=was+up;let enc;try{enc=_rlEncL(id,o)}finally{n.lv=was}
  const boss=enc.waves[1].find(u=>u.boss);boss.judge={lens:!p||!!rlSt(p).flags.lens,n:0};boss.sk=RL_ARB_SK;boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_ARB.hp),atk:rlR1(boss.stats.atk*RL_ARB.atk)};
  const small=(id,d)=>rlMonUnit(id,'light',enc.lv-d);enc.waves=[[small('owl',2),small('golem',3),small('wisp',2)],[small('wisp',4),boss,small('owl',4)]];return rlHardBoss(id,enc)};
const _rlAIL=rlAI;
rlAI=function(B,u){const J=u.judge;if(!J){const a=_rlAIL(B,u);if(u.side===0&&B.said&&a.i===B.said.i&&!a.warn&&B.side[1].some(x=>x.judge&&x.alive)){   // on auto, a champion takes another skill than the one before him when it is ready
      const k=[1,2,0].find(i=>i!==B.said.i&&rlUsable(u,i)&&u.sk[i].tg!=='a1');if(k!=null)return{i:k,tid:a.tid}}return a}
  const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>(rlHas(b,'guilty')?1:0)-(rlHas(a,'guilty')?1:0)||a.hp/a.maxHp-b.hp/b.maxHp)[0];
  J.open=0;if(J.n<1)J.due=0;if(++J.n>2){J.n=0;u.fx=u.fx.filter(f=>f.k!=='windup');return{i:2}}
  if(J.n===2)J.due=1,u.fx.push({k:'windup',t:9});return{i:0,tid:low&&low.uid,...(J.n===2?{warn:'Verdict'}:{})}};
const _rlActL=rlAct;
rlAct=function(B,u,i,tid,power){const J=u.judge,bad=J&&i===2?B.side[1-u.side].filter(x=>x.alive&&rlHas(x,'guilty')):[],ev=_rlActL(B,u,i,tid,power);
  if(u.side===0&&!B._counter){const j=B.side[1].find(x=>x.judge&&!x.judge.co&&x.alive);if(j&&u.alive){const g=B.said&&B.said.i===i,had=rlHas(u,'guilty');u.fx=u.fx.filter(f=>f.k!=='guilty');if(g&&!rlHas(u,'immune')){u.fx.push({k:'guilty',t:99});if(!had)ev.push({k:'fx',u:u.uid,f:'guilty'})}else if(had)ev.push({k:'fxgone',u:u.uid})}if(j)B.said={i,n:u.name}}
  if(J&&i===2&&u.alive){for(const t of bad)if(t.alive){rlDamage(B,t,rlEff(u,'atk')*(J.lens?RL_ARB.guilty:RL_ARB.cold)*1000/(1140+3.5*RL_SQ*rlEff(t,'def')),ev,{by:u});if(t.alive)t.fx=t.fx.filter(f=>f.k!=='guilty')}
    if(!bad.length&&J.lens&&!J.co&&!rlHas(u,'immune')){J.open=1;u.fx=u.fx.filter(f=>f.k!=='defBreak'&&f.k!=='stun');u.fx.push({k:'defBreak',t:2},{k:'stun',t:1});ev.push({k:'fx',u:u.uid,f:'defBreak'},{k:'fx',u:u.uid,f:'stun'})}
    rlCheck(B,ev)}
  return ev};
// a boss shows what comes next (rlMonRest in realm-images.js; the Eraser Wraith does too). The Arbiter: hands raised from the warning (due) until the scythe answers them (arbVerdict), hanging low while he is open
if(typeof rlbSync==='function'){const _rlbSyncL=rlbSync;rlbSync=function(){_rlbSyncL();const b=rlUI().b;if(b&&window.RlFig3d&&!STILL)for(const u of b.B.side[1])if((u.judge||u.wipe)&&u.alive)RlFig3d.stance(u.uid,rlMonRest(u))}}
RL_HINTS.l8=st=>'Never use the same skill as the champion who went before.'+(st.flags.lens?'':' The lens from Gleaming Vault helps.');
RL_HINTS.fight_l8=B=>{const u=B.side[1].find(x=>x.judge&&x.alive);if(!u)return'';const n=B.side[0].filter(x=>x.alive&&rlHas(x,'guilty')).length,
  said=B.said?B.said.n.split(',')[0]+' just used '+(B.said.i?'skill '+(B.said.i+1):'the basic attack')+', so pick another one.':'';
  return(u.judge.open?'He is wide open, hit him hard! ':rlHas(u,'windup')?`Verdict next, ${n||'nobody'} guilty! `:'')+said};
// the skill that would make the champion guilty carries the Guilty sign
if(typeof rlbPanel==='function'){const _rlbPanelL=rlbPanel;rlbPanel=function(){_rlbPanelL();const b=rlUI().b,B=b&&b.B,u=B&&b.phase==='pick'&&B.find(b.actor),h=document.getElementById('rlb-hint');if(!u||b.res||b.math||!B.side[1].some(x=>x.judge&&!x.judge.co&&x.alive))return;
  // what to look out for comes before the choice, not after it
  if(h)h.textContent=b.pick==null?RL_HINTS.fight_l8(B)||'Choose a skill.':B.said&&b.pick===B.said.i&&!rlHas(u,'immune')?'This makes '+u.name.split(',')[0]+' guilty. Pick another skill, or tap a target anyway.':'Tap a target for '+u.sk[b.pick].n+'.';
  if(!B.said)return;
  const el=document.querySelector(`.rlb-skills .rlb-sk[data-v="${B.said.i}"]`);if(!el)return;let x=el.querySelector('.rl-skfx');if(!x){el.querySelector('.st').insertAdjacentHTML('afterend','<span class="rl-skfx" aria-hidden="true"></span>');x=el.querySelector('.rl-skfx')}
  x.insertAdjacentHTML('afterbegin',`<span class="rlb-fx dn" style="--fc:${RL_FX.guilty.c}">${rlbFxIcon('guilty')}</span>`);x.classList.toggle('n3',x.children.length>2);el.setAttribute('aria-label',el.getAttribute('aria-label')+'. Would make this champion guilty')}}
