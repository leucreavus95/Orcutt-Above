"use strict";
/* ================================================================
   REALM STORY, SECOND REGION: Emberpeak Crags. Its people, camps,
   quests, the Magma Forge labyrinth and the Pyre Colossus. The
   machinery is in realm-story.js; this file adds to its lists.
   realm-campart.js and realm-mazeforge.js draw the places.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  marta:{n:'Marta',r:'Keeper of the forge',g:'f'},
  tobi:{n:'Tobi',r:'Apprentice smith',g:'m'},
  driver:{n:'Ines',r:'Wagon driver',g:'f'},
  smith:{n:'Gus',r:'Oldest smith of Smolder',g:'m',old:1}});
Object.assign(RL_TALK,{
 cold:[['tobi','Is it out? The fire, is it out? They took the forge fire of Smolder. It burned for three hundred years.'],['dot','Who steals a fire?'],['tobi','Somebody who is cold, I suppose. Marta will know. She keeps the forge in Smolder Camp.']],
 marta:[['marta','So you are the Keeper. Tobi says you kicked a fire barrel into a pack of imps. Good. We will get along.'],['marta','They carry our fire down into the Magma Forge, one ember at a time. Something is being built down there.'],['dot','Built? Or written?'],['marta','Same thing here. We hammer our stories into iron. The oldest one, The Mountain That Kept Its Promise, is missing its last page.'],['marta','My coal wagons never came up Ashfall Road. No coal, no forge. Start there.']],
 coal:[['driver','Six wagons, and they tipped every one of them over for a fence. A fence! That is good coal.'],['tobi','And they left the ledger. Look, every ember they took is written down. Forty-one. They need forty-two.'],['dot','What happens at forty-two?'],['tobi','Marta drew it once and then burned the drawing.']],
 steps:[['smith','They had us hammering day and night. The same piece, over and over. It was warm, Keeper. It beat.'],['marta','My smiths, all of them. You have paid for your supper for a year, Keeper.'],['marta','They were made to forge a heart of iron, as big as a house. The Pyre Colossus was the mountain’s guard once. His story was wiped, so now he guards nothing, from everyone.'],['marta','His shell is too thick for any blade. But the first smiths kept a hammer in the Magma Forge that was made to open it. The key is up at Scorchwing Roost.']],
 roost:[['jory','Do not say a word.'],['dot','You were in a cage!'],['jory','I was resting in a cage. I had the key, and then the nest had me. Take it. I hate owing people, so when you are done, come and find me in Smolder. We will settle it properly.']],
 forge:[['dot','That is the biggest hammer I have ever seen, and I am very small, so they are all big, but still.'],['marta','The Shellbreaker. When the Colossus pulls up his molten shell, hit it with everything you have. Break it in time and he falls to his knees. If you do not, hide behind your best shield.']],
 pyre:[['marta','Listen. The mountain is quiet. He is only sleeping now, the way he promised.'],['odette','The second chapter, The Mountain That Kept Its Promise! The words are staying. That makes two.'],['dot','This one has a missing line too. It is my size again. Why is it always my size?'],['odette','I do not know, Dot. But somebody wrote the same hole into every book. Five chapters to go.']],
 flameout:[['marta','You carried it all the way up here in your hands? In that wind? Then the forge is lit again, and the first iron out of it is yours. Give me the weapon you use most.']],
 duel:[['jory','No tricks. My three champions against yours, all as strong as each other. If you win, you choose a weapon from my bag, and we are even.']],
 duelwin:[['jory','Fine. That was fair. Pick one before I change my mind.'],['jory','You know what my chapters say, Keeper? They all stop one line early. I thought it was only mine.']]});

// whoever freed Tobi without a fire barrel hears another first line
RL_TALK.martacalm=[['marta','So you are the Keeper. Tobi says you walked straight into Cinder Gate to get him out. Good. We will get along.'],...RL_TALK.marta.slice(1)];

/* ---------- monster camps ----------
   barrels: fire barrels to kick, fewer than packs so the student chooses which fight to make easier, [x,z] in the camp's own metres. */
Object.assign(RL_CAMPS,{
 e0:{r:11,cost:4,goal:'Free Tobi, the apprentice smith',who:'tobi',tower:0,barrels:[[0,6.9],[4.9,.6]],packs:[
   {n:'Gate guards',at:[0,2.2],face:180,lv:8,m:[['imp','fire'],['slime','fire'],['imp','fire']]},
   {n:'Campfire crew',at:[4.9,-4.2],face:200,lv:8,m:[['wolf','fire'],['imp','wind'],['slime','fire']]},
   {n:'Ember thieves',at:[-4.7,-2.6],face:90,lv:9,m:[['imp','fire'],['golem','fire'],['imp','fire']]}]},
 e1:{r:12.5,cost:4,goal:'Take back the coal wagons and free Ines, the driver',who:'driver',tower:1,barrels:[[-4.4,6.2],[3.8,-1.2]],packs:[
   {n:'Gate guards',at:[1.6,5.2],face:0,lv:9,lead:1,m:[['wolf','fire'],['imp','fire'],['wolf','fire']]},
   {n:'Campfire crew',at:[-4.2,1.6],face:75,lv:8,lead:2,m:[['imp','fire'],['wolf','fire'],['slime','fire'],['slime','fire']]},
   {n:'The captain',at:[2.6,-6.4],face:10,lv:10,cap:'Captain Cinderpaw',m:[['wolf','fire'],['imp','fire'],['golem','fire']]}]},
 e3:{r:13,cost:4,goal:'Free the smiths of Smolder',who:'smith',tower:1,barrels:[[5.6,2.2],[-1.4,-3.2]],packs:[
   {n:'Gate guards',at:[1,5.4],face:0,lv:10,m:[['golem','fire'],['imp','fire'],['golem','fire']]},
   {n:'Campfire crew',at:[-5.4,-1.8],face:75,lv:10,m:[['imp','fire'],['drake','fire'],['imp','fire'],['slime','fire']]},
   {n:'The captain',at:[2.4,-4.2],face:-20,lv:10,cap:'Captain Slagtooth',m:[['golem','fire'],['wolf','fire'],['drake','fire']]}]},
 e7:{r:14,cost:6,goal:'Take the forge key and open the cage',who:'jory',tower:1,barrels:[[4,5.6],[7.4,-1.4]],packs:[
   {n:'Gate guards',at:[-1.6,5.4],face:0,lv:10,m:[['drake','fire'],['imp','fire'],['drake','fire']]},
   {n:'Campfire crew',at:[-6.6,-2.6],face:75,lv:9,m:[['wolf','fire'],['slime','fire'],['wolf','fire'],['imp','fire']]},
   {n:'Egg watch',at:[5.4,-4.4],face:-60,lv:11,m:[['drake','fire'],['golem','fire'],['imp','fire']]},
   {n:'The captain',at:[0,-6.2],face:0,lv:11,cap:'Scorchwing',m:[['drake','fire'],['golem','fire'],['imp','fire']]}]}});

/* ---------- the Magma Forge ----------
   Fresh puzzles each time. Sixteen pipe plates hide one way through, and the others only look useful. The iron has to be measured
   with vessels that have no marks: every set needs at least six pours. */
const RL_JUGS=[[8,5,3,4],[10,7,3,5],[12,8,5,6],[12,7,5,6],[11,7,4,6]],RL_PIPE={I:5,L:3,T:7};
const rlPipeMask=(k,r)=>{let m=RL_PIPE[k];for(let i=0;i<r%4;i++)m=(m<<1|m>>3)&15;return m};
// which plates the iron reaches, coming in from the left at row a; and whether it leaves on the right at row b
function rlPipeFlow(P){const on={},q=[],M=i=>rlPipeMask(P.k[i],P.r[i]),D=[[0,-1],[1,0],[0,1],[-1,0]];if(M(P.a*4)&8)q.push(P.a*4);
  while(q.length){const i=q.pop();if(on[i])continue;on[i]=1;D.forEach(([dx,dy],d)=>{if(!(M(i)>>d&1))return;const x=i%4+dx,y=(i>>2)+dy;if(x<0||x>3||y<0||y>3)return;const j=y*4+x;if(M(j)>>((d+2)%4)&1)q.push(j)})}
  const z=P.b*4+3;return{on,out:!!on[z]&&!!(M(z)&2)}}
function rlPipeNew(){const R=n=>Math.floor(Math.random()*n);
  for(;;){const a=R(4),b=R(4),path=[a*4],seen=new Set(path);let ok=0;
    for(let g=0;g<30;g++){const i=path[path.length-1];if(i===b*4+3&&path.length>=7){ok=1;break}const N=[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>[i%4+x,(i>>2)+y]).filter(([x,y])=>x>=0&&x<4&&y>=0&&y<4&&!seen.has(y*4+x));if(!N.length)break;const[x,y]=N[R(N.length)];path.push(y*4+x);seen.add(y*4+x)}
    if(!ok)continue;
    const dir=(p,q)=>q-p===-4?0:q-p===1?1:q-p===4?2:3,k=Array.from({length:16},()=>'ILLT'[R(4)]);
    path.forEach((i,n)=>{const p=n?(dir(path[n-1],i)+2)%4:3,q=n<path.length-1?dir(i,path[n+1]):1;k[i]=(p-q+4)%2?'L':'I'});
    const P={k,r:k.map(()=>R(4)),a,b};if(rlPipeFlow(P).out||Object.keys(rlPipeFlow(P).on).length>3)continue;return P}}
function rlForgeNew(o){const j=RL_JUGS[Math.floor(Math.random()*RL_JUGS.length)],pipe=rlPipeNew();
  return{v:2,k:{},hp:{},seen:{in:1},lava:2,pipe,flow:rlPipeFlow(pipe).on,jug:{size:j.slice(0,3),goal:j[3],v:[j[0],0,0]},sel:null,...o}}
const RL_WHEEL={E:1,S:-1,A:-1,B:1};
RL_MAZE.e6={n:'Magma Forge',todo:z=>z.open?'Find the great hammer':!z.lit?'Bring iron through the pipes':!z.cast?'Cast the forge key':'Open the gate at the lake',cost:6,lv:12,key:'key2',locked:'Scorchwing Roost',make:rlForgeNew,
  notes:z=>['Watch before you walk. What burns must also rest.','Every way across carries rings on its posts. Count them. It holds only when the lava stands at that mark.',`The key takes ${z.jug.goal} measures of iron, no more and no less. The vessels have no marks, only their full size.`],
  rooms:{in:{c:0,r:0,n:'The old gatehouse'},store:{c:-1,r:0,n:'Coal store'},hall:{c:1,r:0,n:'Hall of vents'},hall2:{c:2,r:0,n:'Hall of vents'},guard:{c:3,r:0,n:'Guard room'},pipes:{c:3,r:1,n:'The old pipes'},fire:{c:2,r:1,n:'A cool cave'},lake:{c:0,r:1,n:'The lava lake'},
    cast:{c:-1,r:1,n:'Casting room'},chest:{c:2,r:2,n:'Treasure'},gate:{c:0,r:2,n:'Gate keepers'},warden:{c:0,r:3,n:'The great anvil'},flue:{c:1,r:9,n:'Secret: inside the pipe'},under:{c:-1,r:9,n:'Secret: under the coal'}},
  links:[['in','hall'],['in','store'],['in','lake'],['hall','hall2'],['hall2','guard'],['guard','pipes','pk_guard'],['pipes','fire','flow'],['fire','lake'],['fire','chest','ask'],['hall','flue','crack'],['store','under'],['lake','cast'],['lake','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping drakes',lv:11,sleep:1,m:[['drake','fire'],['drake','fire']]},guard:{n:'Forge guards',lv:11,m:[['golem','fire'],['imp','fire'],['wolf','fire']]},
    cast:{n:'The iron pourers',lv:11,who:'iron pourers',m:[['golem','fire'],['wisp','fire'],['imp','fire']]},gate:{n:'Gate keepers',lv:12,m:[['drake','fire'],['golem','fire'],['wisp','fire']]},
    warden:{n:'The Forgemaster',lv:13,boss:1,m:[['drake','fire'],['wisp','fire'],['golem','fire']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}};
    if(act==='verse'){z['v'+arg]=1;rlSave(ui.sId);rl3dPush();return{ok:true,msg:'“'+RL_MAZE.e6.notes(z)[arg]+'”',ms:7000}}
    if(act==='burn'){hurt(.05);z.burnt=(z.burnt||0)+1;return quiet(z.burnt===1?'The fire throws you back and burns your team. Watch the vents before you move.':z.burnt===4?rlDotSays('Stop between two vents and wait. They never rest at the same time.',1):'')}
    if(act==='pipe'){if(z.lit||!z.pipe.k[arg])return{ok:false};z.pipe.r[arg]=(z.pipe.r[arg]+1)%4;const F=rlPipeFlow(z.pipe);z.flow=F.on;z.turns=(z.turns||0)+1;
      if(F.out){z.lit=1;return done('Iron runs through the pipes. The gate lifts, and far away the wheels at the lake begin to hum.')}return quiet(z.turns===1?'The plate turns under your feet. Iron should come in on the left and leave on the right.':'')}
    if(act==='wheel'){if(!z.lit)return{ok:false,msg:'The wheel spins freely. Nothing runs through its pipe yet.'};const v=z.lava+RL_WHEEL[arg];if(v<0||v>2)return{ok:false,msg:v<0?'The lava is as low as it goes.':'The lava is as high as it goes.'};z.lava=v;
      return quiet('The lava '+(RL_WHEEL[arg]>0?'rises':'sinks')+' to mark '+['one','two','three'][v]+'.')}
    if(act==='mould'){if(z.mould)return{ok:false};z.mould=1;return done('You found the mould of the forge key. Now it needs iron, exactly enough.')}
    if(act==='jug'){const J=z.jug,s=z.sel;if(!z.k.cast)return{ok:false,msg:'Not with monsters this close.'};if(z.cast)return{ok:false};
      if(s==null){if(!J.v[arg])return{ok:false,msg:'It is empty.'};z.sel=arg;return quiet('Now walk to the vessel you want to pour into.')}
      z.sel=null;if(s===arg)return quiet('');const m=Math.min(J.v[s],J.size[arg]-J.v[arg]);if(!m)return quiet('That one is already full.');J.v[s]-=m;J.v[arg]+=m;z.pours=(z.pours||0)+1;
      return quiet(z.pours===12?rlDotSays('Fill the small one from the middle one. What stays behind is a new number.',1):'')}
    if(act==='fill'){const J=z.jug;if(!z.mould)return{ok:false,msg:'A bench with a hollow the size of a mould. Somebody has taken it out.'};if(z.cast)return{ok:false};
      if(J.v.includes(J.goal)){z.cast=1;z.sel=null;return done('Exactly '+J.goal+' measures. The iron sets, and you hold the forge key. It fits the gate at the far side of the lake.')}
      J.v=[J.size[0],0,0];z.sel=null;hurt(.08);return done('No vessel holds exactly '+J.goal+'. The iron spits and burns your team, and you melt it down again.')}
    if(act==='lock'){if(z.open)return{ok:false};if(!z.cast)return{ok:false,msg:'A keyhole as wide as your hand. This key has to be cast, not found.'};z.open=1;return done('The key glows, turns, and the gate goes up.')}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('You squeeze through the broken pipe. A secret room!')}
    if(act==='loot'&&(arg==='flue'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:1800*(t+1),find:['e',3]}:arg==='flue'?{...first&&{stones:1},tomes:2}:{core:['e',1]};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='flue'?'Inside the pipe':'Under the coal',d:arg==='flue'?'Scratched into the iron: “It is not hungry. It is only not finished.”':arg==='under'?'A child’s drawing of the mountain, with a face. It is smiling.':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_SMOLDER=[[1259,1092.4],[1105.6,1106.7]];   // where Marta and Jory stand in Smolder Camp
RL_MAIN.push(
 {id:'cold',node:'e0',n:'The Stolen Fire',d:'The road to Emberpeak is held at Cinder Gate. Break in and free whoever they caught.',rw:{xp:80,stones:1,gold:2500},pick:'e1',scene:'cold'},
 {id:'marta',talk:'marta',at:'e2',xy:RL_SMOLDER[0],n:'The Dark Forge',d:'Find Marta, the forge-keeper, in Smolder Camp.',rw:{xp:60},scene:st=>st.flags.boom?'marta':'martacalm'},
 {id:'coal',node:'e1',n:'Forty-Two Embers',d:'Marta’s coal wagons were taken on Ashfall Road. Win them back.',rw:{xp:100,gold:3000,find:['e',8]},scene:'coal'},
 {id:'steps',node:'e3',n:'The Smiths of Smolder',d:'The smiths are held at Lava Steps. Break in and free them.',rw:{xp:120,gold:3500,tomes:1},pick:'e2',scene:'steps'},
 {id:'roost',node:'e7',n:'The Roost',d:'Scorchwing sleeps on the key to the Magma Forge, up at Scorchwing Roost.',rw:{xp:140,stones:1,tomes:1},flag:'key2',item:'Key to the Magma Forge',scene:'roost'},
 {id:'forge',node:'e6',n:'Into the Magma Forge',d:'The first smiths left a hammer deep in the Magma Forge. It is the one thing that opens the Colossus’s shell.',rw:{xp:170,stones:1,core:['e',1],find:['e',7]},flag:'hammer',item:'The Shellbreaker',scene:'forge'},
 {id:'pyre',node:'e8',n:'The Second Chapter',d:'The Pyre Colossus has forgotten what he guards. Break his shell each time he raises it.',rw:{xp:180,stones:2,rares:1,gold:8000,core:['e',2]},pick:'e3',flag:'ch2',item:'Lost chapter 2: The Mountain That Kept Its Promise',scene:'pyre'});
RL_STORYITEMS.push(['key2','Key to the Magma Forge','Opens the labyrinth in the Magma Forge.'],['hammer','The Shellbreaker','Cracks the Pyre Colossus’s shell.'],['ch2','Lost chapter 2 of 7','A torn page from the missing book.']);
Object.assign(RL_PICKS,{e1:{r:'rare',o:[[9,'cr','cinderhide'],[7,'hp','cinderhide'],[11,'spd','cinderhide']]},e2:{r:'rare',o:[[1,'spd','cinderhide'],[3,'cr','cinderhide'],[5,'hpP','cinderhide']]},e3:{r:'rare',o:[[10,'hpP','cinderhide'],[11,'spd','cinderhide'],[8,'def','cinderhide']]},
  sword:{r:'rare',o:[[6,'atk','cinderhide'],[6,'spd','cinderhide'],[6,'cr','cinderhide']]}});

/* ---------- side quests ----------
   The Cold Forge: carry a flame from the Flame Shrine to Marta. It shrinks when you run and in the wind; stand still and it is safe.
   A Debt in Iron: Jory's three champions, made as strong as the student's own. */
// where Jory is: in Smolder Camp, until she goes into the Archive alone (Frostfang is beaten). Nobody finds her there before the student has
// remembered her, and from then on she stays in the Scriptorium and brings the open duel with her
const rlJoryAt=(p,st)=>!p.clr.s8?'e2':st.flags.met_mitten?'a2':'';
Object.assign(RL_SIDE,{
 flame:{n:'The Cold Forge',d:['The Flame Shrine still burns. Take a flame from it and carry it to Marta in Smolder Camp.','Carry the flame to Marta. Walk, don’t run, and stand still when the wind blows.'],at:'e5',rw:{xp:70,stones:1},open:(p,st)=>!!st.flags.met_marta},
 duel:{n:'A Debt in Iron',d:['Jory is waiting in Smolder Camp to settle a debt. Three champions against three, all equally strong.'],at:'e2',rw:{xp:80,stones:1},pick:'sword',open:(p,st)=>!!p.clr.e7&&!!rlJoryAt(p,st)}});
RL_SPOTS.push((p,st,add,mon)=>{if(!rlRegOpen(p,'e'))return;const M=rlMainNow(st),N=k=>({who:rlFolk(k),label:RL_CAST[k].n});
  add('marta',RL_SMOLDER[0],'npc',{...N('marta'),mark:rlMark(M&&M.talk==='marta'||(st.side.flame||{}).s&&!(st.side.flame||{}).done,rlSideOpen(p,'flame')&&st.flags.met_marta&&st.follow!=='flame')});
  if(p.clr.e7&&rlJoryAt(p,st)==='e2')add('jory',RL_SMOLDER[1],'npc',{...N('jory'),mark:rlMark(0,rlSideOpen(p,'duel'))});
  if(rlSideOpen(p,'flame'))add('flame',[RL_N.e5.x+14,RL_N.e5.y+16],'flame',{on:(st.side.flame||{}).s?1:0,to:RL_SMOLDER[0]})});
RL_SAYS.marta=(p,st)=>{const M=rlMainNow(st);return M&&M.id==='marta'?'':rlRegOpen(p,'e')&&!p.clr.e0?'You came the long way round. Somebody still holds Cinder Gate.':rlSideOpen(p,'flame')?'My forge is cold. The Flame Shrine still burns, if you can carry a flame that far.':p.clr.e8?'The forge is warm and the mountain sleeps. Come back whenever your gear needs work.':rlNext(p).d};
RL_TOUCH.marta=(p,st)=>{const M=rlMainNow(st),f=st.side.flame;
  if(M&&M.talk==='marta'){st.flags.met_marta=1;rlStoryTick(p)}
  else if(f&&f.s&&!f.done){f.done=1;const say=rlForgeGift(p);rlScene('flameout');rlSidePay(p,'flame');rlScene({talk:[['marta',say]]})}
  else rlSays(p,'marta','marta');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
// Marta raises the weapon of the first champion on the team who has one
function rlForgeGift(p){for(const id of p.team){const h=p.heroes[id],g=h&&p.gear.find(x=>h.g.includes(x.i)&&x.s===6);if(!g)continue;const n=rlUpFree(p,g,6);if(n)return `There. ${crName(id,h.st)}’s ${rlGearName(g)} is +${g.lv} now.`}
  p.gold+=6000;return'Your weapons are as good as I could make them, so take 6,000 gold instead.'}
RL_TOUCH.flame=(p,st)=>{const f=st.side.flame||(st.side.flame={});if(f.s)return{ok:false};f.s=1;rlSave(ui.sId);rl3dPush();return{ok:false,msg:'You lift a flame from the shrine. Walk to Marta in Smolder Camp, and stand still when the wind comes.',carry:1}};
RL_TOUCH.flamelost=(p,st)=>{const f=st.side.flame;if(!f||!f.s||f.done)return{ok:false};f.s=0;f.lost=(f.lost||0)+1;rlSave(ui.sId);rl3dPush();return{ok:false,msg:f.lost>1?'The flame went out. Stop as soon as you see the wind coming, and wait until it has passed.':'The flame went out. There is always another one at the shrine.'}};
RL_SAYS.jory=(p,st)=>{return p.clr.e8?'Two chapters. I have two as well. Do not get comfortable.':'We are even. Do not make it a habit to rescue me.'};
const rlDuelAsk=p=>rlScene('duel',{opts:[['Fight Jory',()=>rlDuel(p)],['Not now',()=>{}]]});
RL_TOUCH.jory=(p,st)=>{if(rlSideOpen(p,'duel'))rlDuelAsk(p);else rlSays(p,'jory','jory');rlSceneShow();return{ok:true}};
function rlDuel(p){const s=S(ui.sId),T=rlTeamUnits(p),lv=rlTeamLv(p),pick=['atk','def','sup'].map(r=>RL_HEROES.filter(h=>h.role===r&&h.r<=4&&!p.team.includes(h.id))[0]||RL_HEROES.find(h=>h.role===r)).filter(Boolean);
  // the same strength as the student's own team, whatever they wear: their gain over bare stats is given to Jory's champions too
  const gain=k=>T.reduce((a,u)=>a+u.stats[k]/rlBaseStats(u.id,p.heroes[u.id].lv,p.heroes[u.id].st)[k],0)/T.length,G={hp:gain('hp'),atk:gain('atk'),def:gain('def')};
  const foes=pick.slice(0,Math.max(1,T.length)).map(h=>{const b=rlBaseStats(h.id,lv,1);return{...rlHeroUnit(null,h.id,{...b,hp:Math.round(b.hp*G.hp*.95),atk:rlR1(b.atk*G.atk*.9),def:rlR1(b.def*G.def)}),lv}});
  rlStartBattle(s,p,{lv,kind:'battle',side:'duel',reg:'e',xpx:.8,title:'Jory’s champions',el:'fire',...(rlJoryAt(p,rlSt(p))==='a2'?{stage:'archive'}:{}),loseNote:'Jory shrugs. “Come back when you like.”'},T,[foes])}
RL_ENDS.duel=(p,st,won)=>{if(!won){rlVoiceSay('jory','Come back when you like.');return}(st.side.duel||(st.side.duel={})).done=1;rlScene('duelwin');rlSidePay(p,'duel')};

/* ---------- the Pyre Colossus ----------
   He pulls up a molten shell. If it still stands two of his turns later he brings the mountain down on the whole team; if it is
   broken in time he is stunned and wide open. The Shellbreaker makes the shell half as thick. */
const RL_PYRE_SK=[rlSk('Molten Fist',{m:3.2,fx:[['burn',2,35]]}),rlSk('Molten Shell',{cd:5,tg:'self',fx:[]}),rlSk('Mountainfall',{cd:0,tg:'eA',m:3.9,fx:[['burn',2,70]]})];
const _rlEncE=rlEncounter;
rlEncounter=function(id,o){if(id[0]!=='e'||id!=='e8')return _rlEncE(id,o);const p=typeof P_==='function'?P_():null,up=rlUp(p,'e'),n=RL_N.e8,was=n.lv;n.lv=was+up;let enc;try{enc=_rlEncE(id,o)}finally{n.lv=was}
  const boss=enc.waves[1].find(u=>u.boss),hammer=!p||rlSt(p).flags.hammer;boss.sk=RL_PYRE_SK;boss.shell=hammer?.15:.32;boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_PYRE.hp),atk:rlR1(boss.stats.atk*RL_PYRE.atk)};const small=(id,d)=>rlMonUnit(id,'fire',enc.lv-d);enc.waves=[[small('imp',2),small('slime',2),small('golem',3)],[small('slime',4),boss,small('imp',4)]];return rlHardBoss(id,enc)};
const RL_PYRE={hp:1.05,atk:1.2};
const _rlAIE=rlAI;
rlAI=function(B,u){if(!u.shell)return _rlAIE(B,u);const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0],hit={i:0,tid:low&&low.uid};
  if(u.charge>1){u.charge--;return{...hit,warn:'Mountainfall'}}
  if(u.charge===1){u.charge=0;u.shield=0;u.fx=u.fx.filter(f=>f.k!=='shield'&&f.k!=='windup');u.cds[1]=3;return{i:2}}
  if(u.cds[1]<=0){u.charge=2;return{i:1}}
  return hit};
const _rlActE=rlAct;
rlAct=function(B,u,i,tid,power){const ev=_rlActE(B,u,i,tid,power);if(u.shell&&i===1&&u.alive){u.shield=Math.round(u.maxHp*u.shell);u.fx=u.fx.filter(f=>f.k!=='shield'&&f.k!=='windup');u.fx.push({k:'shield',t:9},{k:'windup',t:9});ev.push({k:'fx',u:u.uid,f:'shield'},{k:'fx',u:u.uid,f:'windup'})}return ev};
// broken by damage, or taken off him by a skill that removes buffs: both stop the mountain
const pyreBroken=(u,ev)=>{u.charge=0;u.cds[1]=4;u.fx=u.fx.filter(f=>f.k!=='windup'&&f.k!=='stun'&&f.k!=='defBreak');u.fx.push({k:'stun',t:1},{k:'defBreak',t:2});ev.push({k:'fx',u:u.uid,f:'stun'},{k:'fx',u:u.uid,f:'defBreak'})},pyreShell=u=>u.shell&&u.charge>0&&u.shield>0;
const _rlDamageE=rlDamage;
rlDamage=function(B,u,amt,ev,o){const had=pyreShell(u),r=_rlDamageE(B,u,amt,ev,o);if(had&&u.alive&&u.shield<=0)pyreBroken(u,ev);return r};
const _rlApplyFxE=rlApplyFx;
rlApplyFx=function(B,src,tgt,f,power,ev,isEnemy){const had=f[0]==='strip'&&pyreShell(tgt),r=_rlApplyFxE(B,src,tgt,f,power,ev,isEnemy);if(had&&tgt.alive&&tgt.shield<=0)pyreBroken(tgt,ev);return r};
RL_HINTS.e8=st=>st.flags.hammer?'Break his shell before his second turn.':'Get the hammer from Magma Forge to crack his shell.';
RL_HINTS.fight_e8=B=>{const u=B.side[1].find(x=>x.shell&&x.alive);return u&&u.charge>0?'Break the shell now! His next big move is Mountainfall.':''};
