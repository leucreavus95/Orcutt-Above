"use strict";
/* ================================================================
   REALM STORY: the tutorial, the main quest and side quests of
   Greenhollow, monster camps, the Gale Hollow labyrinth and the
   journal. This file holds the rules, the words and the saves.
   realm-camps.js and realm-maze.js draw the camps and the labyrinth
   inside the 3D world and report back through window.__rlWorld.

   Everything is saved in p.st:
     tut   tutorial step, 'done' when finished
     main  how many main steps are complete
     flags story items: key, axe, tools
     camp  per camp  {paid, k:{pack:1}, horn, re}
     mz    per labyrinth {paid, k:{room:1}, hp, key, mill, fire, ...}
     side  side quests
     pick  a reward the student still has to choose
   ================================================================ */

/* ---------- who is who ---------- */
const RL_CAST={
  odette:{n:'Odette',r:'Librarian of Orcutt Village',g:'f'},
  miller:{n:'Bram',r:'The miller',g:'m'},
  jory:{n:'Jory',r:'Another Keeper',g:'f'},
  farmer:{n:'Hazel',r:'Shepherd',g:'f'},
  flora:{n:'Flora',r:'Head gardener of Sprout Grove',g:'f'},
  otto:{n:'Otto',r:'Potter of Bramble Thicket',g:'m'},
  boone:{n:'Boone',r:'Retired arena champion',g:'m',old:1},
  dot:{n:'Dot',r:'A very small inkling'}};
// three of the first ten champions, the same for everyone: an attacker, a defender and a healer
const RL_FIRST=[['fox','Attacker','Hits hard and burns enemies.'],['turtle','Defender','Shields the team and takes the hits.'],['tree','Healer','Keeps everyone standing.']];

/* ---------- monster camps ----------
   Places are metres from the middle of the camp, with the gate at +z.
   face: where the pack looks, in degrees (0 = toward the gate). */
const RL_CAMPS={
 g1:{r:9.5,cost:4,goal:'Free Bram, the miller',who:'miller',tower:0,packs:[
   {n:'Gate guards',at:[0,2.4],face:0,lv:1,m:[['slime','wind'],['slime','wind']]},
   {n:'Campfire crew',at:[-2.6,-2.6],face:200,lv:1,m:[['slime','water'],['wolf','wind'],['slime','wind']]}]},
 g2:{r:11,cost:4,goal:'Free the brook-keepers',who:'farmer',tower:1,packs:[
   {n:'Gate guards',at:[0,6],face:0,lv:2,m:[['slime','water'],['slime','water'],['owl','wind']]},
   {n:'Campfire crew',at:[-3.2,-1.4],face:75,lv:2,m:[['slime','water'],['wolf','wind'],['slime','wind']]},
   {n:'The captain',at:[3.2,-4.9],face:10,lv:3,cap:'Captain Puddle',m:[['slime','wind'],['slime','water'],['wolf','wind']]}]},
 g4:{r:11.5,cost:4,goal:'Free the gardeners',who:'flora',tower:1,packs:[
   {n:'Gate guards',at:[0,6.4],face:0,lv:4,lead:0,m:[['wolf','wind'],['treant','wind'],['wolf','wind']]},
   {n:'Campfire crew',at:[-4.4,-1.6],face:75,lv:4,lead:0,m:[['owl','wind'],['treant','wind'],['slime','wind'],['wolf','fire']]},
   {n:'The captain',at:[4.4,-6.6],face:10,lv:5,cap:'Captain Mossback',m:[['treant','wind'],['golem','wind'],['owl','wind']]}]},
 g7:{r:13,cost:6,goal:'Take the labyrinth key and free the villagers',who:'otto',tower:1,packs:[
   {n:'Gate guards',at:[0,5.8],face:0,lv:6,m:[['wolf','fire'],['golem','wind'],['wolf','fire']]},
   {n:'Campfire crew',at:[-4.8,1.6],face:75,lv:6,m:[['wolf','wind'],['owl','wind'],['treant','wind'],['owl','wind']]},
   {n:'Archers’ row',at:[4.6,1.2],face:-60,lv:6,m:[['owl','wind'],['slime','water'],['owl','wind']]},
   {n:'The captain',at:[1.8,-6],face:0,lv:7,cap:'Captain Briar',m:[['golem','wind'],['wolf','fire'],['treant','wind']]}]}};
const rlIsCamp=id=>!!RL_CAMPS[id];

/* ---------- labyrinths ----------
   Rooms sit on a grid (col,row), row 0 at the entrance. todo: what to do next, one short line on the screen until the labyrinth is won. */
const RL_MAZE={g6:{n:'Gale Hollow',cost:6,todo:z=>{const n=(z.white?1:0)+(z.black?1:0);return z.open?'Find the root-cutter axe':n<2?`Find both feathers: ${n} of 2`:'Open the gate with the feathers'},
  rooms:{in:{c:0,r:0,n:'Entrance'},wind:{c:1,r:0,n:'Hall of wind'},wind2:{c:2,r:0,n:'Hall of wind'},guard:{c:3,r:0,n:'Guard room'},nest:{c:0,r:1,n:'Owl nest'},mill:{c:1,r:1,n:'Windmill'},fire:{c:2,r:1,n:'Campfire'},statues:{c:3,r:1,n:'Four stone owls'},
    blocks:{c:0,r:2,n:'Heavy stones'},bridge:{c:1,r:2,n:'Over the drop'},chest:{c:2,r:2,n:'Treasure'},gate:{c:3,r:2,n:'Gate keepers'},loft:{c:1,r:3,n:'Secret: the feather loft'},hidden:{c:2,r:3,n:'Secret: the walled room'},warden:{c:3,r:3,n:'Warden'}},
  // the third word is what closes the way: pk_ bars lift when that room's pack is beaten
  links:[['in','nest'],['in','wind'],['wind','wind2'],['wind2','guard'],['guard','statues','pk_guard'],['fire','statues'],['mill','fire'],['fire','chest','ask'],['chest','hidden','crack'],['mill','bridge','mill'],['blocks','bridge','pk_bridge'],['bridge','loft'],['statues','gate','lock'],['gate','warden','pk_gate']],
  packs:{nest:{n:'Sleeping owls',lv:5,sleep:1,m:[['owl','wind'],['owl','wind'],['owl','wind']]},guard:{n:'Hollow guards',lv:5,m:[['wolf','wind'],['slime','wind'],['wolf','wind']]},
    bridge:{n:'Bridge patrol',lv:5,m:[['slime','water'],['owl','wind'],['wolf','wind']]},gate:{n:'Gate keepers',lv:6,m:[['golem','wind'],['owl','wind'],['treant','wind']]},
    warden:{n:'The Gale Warden',lv:8,boss:1,m:[['owl','wind'],['owl','wind'],['owl','wind']]}}}};

/* ---------- the main quest ---------- */
const RL_MAIN=[
 {id:'brook',node:'g2',n:'Voices at the Brook',d:'Monsters hold the brook-keepers at Whispering Brook. Clear the camp and open the cage.',rw:{xp:70,stones:1,gold:800},pick:'a',scene:'brook'},
 {id:'grove',node:'g4',n:'The Trampled Grove',d:'The gardeners of Sprout Grove are missing. Find them in the camp there.',rw:{xp:120,gold:1200},pick:'b',scene:'grove'},
 {id:'thicket',node:'g7',n:'The Thicket Stronghold',d:'Captain Briar carries the key to Gale Hollow. Break into the stronghold at Bramble Thicket.',rw:{xp:160,stones:1,tomes:1},flag:'key',item:'Key to Gale Hollow',scene:'thicket'},
 {id:'hollow',node:'g6',n:'Into Gale Hollow',d:'Thornback heals through his roots. The axe that can cut them lies deep in the labyrinth.',rw:{xp:200,stones:1,find:['g',10]},flag:'axe',item:'Root-cutter axe',scene:'hollow'},
 {id:'thorn',node:'g8',n:'The First Chapter',d:'Thornback the Elder sleeps on the first lost chapter. Cut his roots, then bring him down.',rw:{xp:200,stones:2,rares:1,gold:3000,core:['g',2]},pick:'c',flag:'ch1',item:'Lost chapter 1: The Meadow That Remembered',scene:'thorn'}];
// the first region's battle set (Thornwood) comes from the story; trinkets come from the side of it
const RL_PICKS={gift:{r:'rare',o:[[6,'atk','wayfarer']]},a:{r:'rare',o:[[9,'cr','wayfarer'],[8,'def','wayfarer'],[7,'hp','wayfarer']]},b:{r:'rare',o:[[1,'spd','wayfarer'],[3,'cr','wayfarer'],[5,'hpP','wayfarer']]},c:{r:'rare',o:[[11,'spd','wayfarer'],[8,'def','wayfarer'],[10,'hpP','wayfarer']]},belt:{r:'rare',o:[[2,'def','wayfarer'],[4,'hp','wayfarer'],[1,'defP','wayfarer']]}};
const RL_SIDE={
 miller:{n:'The Miller’s Secret',d:['Bram dropped something on his way out of the Old Windmill. Look for footprints there.','Follow the footprints around the windmill.'],at:'g3',rw:{xp:60,gold:900},flag:'tools',item:'Bram’s old tools (axe, pick and basket)'},
 fold:{n:'Wolf in the Fold',d:['Hazel says one of her sheep is not a sheep. Visit the fold by Gale Hollow and find it.'],at:'g4',rw:{xp:60,gold:700},pick:'belt'}};
const RL_PRINTS=[[318,1034],[299,1026],[298,1043],[305,1059],[296,1074]];   // footprints on the map, the last one is the cellar. They keep outside the wall of Meadow Path (check: storyspots.js)

/* ---------- scenes ---------- */
const RL_TALK={
 start:[['odette','There you are. Quick, look at this page before it goes.'],['odette','See? The words are fading. Something called the Blank is wiping our stories away, one line at a time.'],['odette','When a story is wiped, everyone in it is gone too. The champions fell out first.'],['odette','You can still read them. That makes you a Keeper, and I think you are the last one.']],
 pick2:[['odette','It worked! They walked right off the page.'],['odette','A slime has followed the smell of ink into the village. Try a fight. Tap your attack, then tap the slime.']],
 slime2:[['odette','Well done. A bigger one is coming.'],['odette','Your champion also has a strong skill. When you run out of points, a question appears. A right answer gives you five points, and every move costs one.']],
 void:[['odette','The road! It was here this morning. The Blank has wiped it away.'],['dot','Um. Hello. Please don’t step on me.'],['odette','An inkling! Those are made of the Blank’s own ink. Stay back.'],['dot','I’m Dot. I’m only one sentence long. I don’t want to erase anything. I can draw. Look!'],['dot','There. One road. I can help you read, too.']],
 back:[['odette','Now hurry. Monsters took the miller to a camp on the Meadow Path.'],['dot','Tip! If a pack isn’t looking at you, walk up behind it. Your team gets to go first.']],
 miller:[['miller','You broke in for me? Thank you, Keeper. They wanted my windmill.'],['miller','Take this weapon. I carved it myself. Give it to whoever needs it most.']],
 open:[['odette','The miller is home safe. Here is your journal. It always shows your next step.'],['odette','More people are trapped in camps like that one. Start at Whispering Brook.'],['dot','And I’m coming too. Somebody has to draw the roads.']],
 brook:[['farmer','You found us! They kept asking where the old stories are buried.'],['dot','Buried? Stories are buried?'],['farmer','Seven chapters. One under each land. Something big sleeps on ours.']],
 grove:[['flora','The one you want is Thornback. He was a kind old tree once. Then his story got wiped.'],['flora','He heals through his roots. You will need the root-cutter axe from Gale Hollow, and the key is in the stronghold at Bramble Thicket.']],
 thicket:[['jory','Hey! That key was mine. I’m Jory. I’m a Keeper too, a faster one.'],['dot','Odette said there was only one Keeper left.'],['jory','Odette says a lot of things. Fine, take the key. See you at the end of the maze.']],
 hollow:[['dot','You got it! The axe that cuts Thornback’s roots.'],['odette','Then it is time. Go to Thornback Den. Cut both roots first, or he will keep healing.']],
 thorn:[['odette','The first chapter, The Meadow That Remembered! Look, the words are staying on the page.'],['jory','You beat him? Huh. I went to the coast already. Try to keep up.'],['dot','Keeper? The chapter has a line missing. It looks like the same size as me.'],['odette','The roads to Emberpeak and Tidecrest are open. Six chapters to go.']],
 cellar:[['dot','The footprints stop at a cellar door.'],['miller','Ah. You found my secret. I used to be a woodcutter. Take my tools. You will need them to gather wood, ore and herbs.']],
 foldwin:[['farmer','I knew that one ate too quietly. Pick something from my chest. You earned it.']]};

/* ---------- save state ---------- */
// a main step is done when its place is won, or when the person it names (talk) has been spoken to
const rlMainDone=(p,st,M)=>M.talk?!!st.flags['met_'+M.talk]:!!p.clr[M.node],rlMainAt=M=>M.at||M.node;
function rlSt(p){
  if(p.st)return p.st;
  const st=p.st={tut:p.started?'done':0,main:0,flags:{},camp:{},mz:{},side:{},pick:null};
  if(p.started){ // a save from before the story: what they already beat counts, without paying twice
    while(st.main<RL_MAIN.length&&rlMainDone(p,st,RL_MAIN[st.main])){if(RL_MAIN[st.main].flag)st.flags[RL_MAIN[st.main].flag]=1;st.main++}
    for(const M of RL_MAIN)if(M.flag&&p.clr[M.node])st.flags[M.flag]=1;
  }
  return st}
const rlCampSt=(p,id)=>{const c=rlSt(p).camp;return c[id]||(c[id]={k:{}})};
// Emberpeak and Tidecrest open together, and so do Lumen Spires and Hollowmere. Whoever starts in the second of the two gets its part of the story first.
// [first quest of each land, the mark in the save, the first camp of each land]
const RL_SWAP=[['cold','wreck','coast','e0','t0'],['remy','tam','dusk','l0','d0']];
const rlMainNow=st=>{const i=st.main;for(const[x,y,mark]of RL_SWAP){const a=RL_MAIN.findIndex(m=>m.id===x),b=RL_MAIN.findIndex(m=>m.id===y),n=b-a;if(st[mark]&&i>=a&&i<a+2*n)return RL_MAIN[a+(i-a+n)%(2*n)]}return RL_MAIN[i]};
// what is done in a labyrinth. The puzzles are mixed anew each time: the song's order, and how the owls stand
// (turning owl i also turns owl i+1, so mixing with the same moves always leaves a way back).
function rlMazeNew(o){const song=['sun','leaf','moon','star'].map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),owl=[0,0,0,0];
  [1,2,3,1+Math.floor(Math.random()*3)].forEach((n,i)=>{owl[i]=(owl[i]+n)%4;if(i<3)owl[i+1]=(owl[i+1]+n)%4});if(!owl[1]&&!owl[2])owl[2]=1;
  return{v:2,k:{},hp:{},seen:{in:1},song,owl,seq:[],...o}}
const rlMazeSt=(p,id)=>{const c=rlSt(p).mz,z=c[id],mk=RL_MAZE[id].make||rlMazeNew;if(z&&z.v===2)return z;return c[id]=mk(z&&z.paid?{paid:1,...(z.tier!=null?{tier:z.tier}:{})}:{})};
// three verses that fit only one order
const rlVerses=([a,b,c,d])=>[`The ${d} came last of all, when every other voice was still.`,`The ${a} was already gone when the ${b} arrived.`,`The ${c} would not come before the ${b} had been and gone.`];
// the first ten, all different: a random legendary, the three of RL_FIRST, and six who aren't legendary. The first four are the team.
// Rarities are read here, so a champion whose rarity changes needs nothing else. They don't count toward the promised legendary
// The legendary is one who carries a new team: with the other six (Brenna, Corvin, Lysa, Aster, Vexis, Thorne) a level 1 team won only 42 to 79% of the first tries in land 1,
// with these six 92 to 99% (Dec 25, 2026). The others still come from every later summon
const RL_FIRSTLEG=['phx','lynx','thun','crane','sal','tort'];
function rlFirstTen(p){const F=RL_FIRST.map(x=>x[0]),five=RL_HEROES.filter(h=>h.r===5&&!F.includes(h.id)),strong=five.filter(h=>RL_FIRSTLEG.includes(h.id)),L=strong.length?strong:five,ids=[rlRand(L).id,...F];
  while(ids.length<10){const left=RL_HEROES.filter(h=>h.r<5&&!ids.includes(h.id)),R=left.filter(h=>h.r===4),pool=R.length&&(Math.random()<.24||R.length===left.length)?R:left.filter(h=>h.r<4);if(!pool.length)break;ids.push(rlRand(pool).id)}
  p.pulls+=ids.length;p.team=ids.slice(0,4);p.slots=null;return ids.map(id=>({id,note:rlAddHero(p,id)?'new':rlCopy(p,id),st:p.heroes[id].st}))}
const rlTut=p=>{const t=rlSt(p).tut;return t==='done'?0:t||0};   // 1 to 5 while the tutorial runs
// one cleared camp a day is taken back by monsters; it pays once. Only a camp they have really moved back into (rlCampRefill), so nobody is sent to an empty one
const rlCampBack=(p,id)=>!!p.clr[id]&&!!(rlCampSt(p,id).wild||rlCampSt(p,id).re);
function rlRetaken(p){const st=rlSt(p),day=rlDay();if(!st.raid||st.raid.d!==day){const L=Object.keys(RL_CAMPS).filter(id=>rlCampBack(p,id));if(!L.length||st.main<1)return null;const r=rlSeed('raid'+day+(ui.sId||''));st.raid={d:day,id:L[Math.floor(r()*L.length)],c:0}}return st.raid.c||!rlCampBack(p,st.raid.id)?null:st.raid.id}
const rlCampOpen=(p,id)=>!p.clr[id]||rlCampSt(p,id).re||rlCampSt(p,id).wild;           // still to be fought for
// the world never stays empty (Albert, Dec 22, 2026): monsters move back into a cleared camp after a while, at the camp's own level.
// Each student's camps are their own, so nobody can empty one a classmate needs. at: when it was cleared. Not while its chest waits.
const RL_REFILL=20*60e3;
function rlCampRefill(p){const st=rlSt(p);let n=0;if(rlTut(p))return 0;for(const id in RL_CAMPS){if(!p.clr[id])continue;const c=rlCampSt(p,id);if(!c.re&&!c.wild&&!(st.box||{})[id]&&Date.now()-(c.at||0)>RL_REFILL){c.wild=1;n++}}return n}
setInterval(()=>{const p=ui.mode==='student'&&ui.sTab==='realm'&&P_();if(p&&p.started&&!rlUI().b&&rlCampRefill(p)){rlSave(ui.sId);rl3dPush()}},30e3);
const rlPackLeft=(p,id)=>RL_CAMPS[id].packs.map((q,i)=>i).filter(i=>!rlCampSt(p,id).k[i]);

/* ---------- building the fights ---------- */
// two regions open at once in Acts 2 and 3; whichever the student does second is this many levels stronger
const RL_SECOND={e:['t8',5],t:['e8',5],l:['d8',5],d:['l8',5]},rlUp=(p,r)=>{const q=RL_SECOND[r];return q&&p&&p.clr[q[0]]?q[1]:0};
// A pack shows only its leader in the world; the others stand beside it in the fight. Without a captain or boss the biggest one leads,
// unless the pack says who (lead: its place in m): no two packs of a camp show the same monster.
const RL_LEAD=['papergolem','golem','drake','treant','crab','specter','inkling','wolf','owl','imp','wisp','slime'];
const rlLead=q=>q.cap||q.boss?0:q.lead!=null?q.lead:q.m.reduce((b,m,i)=>RL_LEAD.indexOf(m[0])<RL_LEAD.indexOf(q.m[b][0])?i:b,0);
const rlLeadMid=(q,U)=>{const o=[...U],[u]=o.splice(rlLead(q),1);o.splice(o.length>>1,0,u);return o};   // the leader in the middle, its pack on both sides
// key: where its strength stands in RL_HARD
function rlPackUnits(q,lvUp,key){const L=q.lv+(lvUp||0);
  return rlHarden(q.m.map(([id,el],i)=>{const boss=q.boss&&!i,cap=q.cap&&i===0;const u=rlMonUnit(id,el,Math.max(1,boss||cap?L:L-(q.cap?1:q.boss?3:0)-(q.m.length>3?2:0)),{elite:cap,boss,name:boss?q.n:cap?q.cap:undefined});if(boss||cap)u.warns=1;if(cap||boss)u.stats={...u.stats,hp:Math.round(u.stats.hp*.8),atk:Math.round(u.stats.atk*(boss?.85:1))};return u}),rlHardOf(key,lvUp))}
const rlTeamUnits=p=>p.team.filter(id=>p.heroes[id]).map(id=>rlHeroUnit(p,id));
const RL_DARK_BAR=12;   // in the dark the monsters also start a little ahead: about 50% wins with every answer right. 8 changes nothing, 20 can't be won
const RL_COLD_BAR=22;   // stiff with cold: the same 50%, from the head start alone (Slow on top could hardly be won)
function rlCampFight(id,idx,how){const s=S(ui.sId),p=P_(),C=RL_CAMPS[id];if(!p||!C)return{ok:false};
  if(!p.team.length)return{ok:false,msg:rlNoTeam()};
  const st=rlCampSt(p,id);idx=idx.filter(i=>!st.k[i]);if(!idx.length)return{ok:false};
  const packs=idx.map(i=>C.packs[i]),lv=Math.max(...packs.map(q=>q.lv)),wild=rlWildUp(p,id,lv),up=st.re?Math.max(0,rlTeamLv(p)-lv):wild||rlUp(p,id[0]),burnt=how==='boom',dazed=how==='dazzle',blind=how==='dark',stiff=how==='cold';
  if(dazed)st.lamp=1;rlUI().node=null;if(burnt&&id==='e0')rlSt(p).flags.boom=1;   // Marta talks about it
  const team=rlTeamUnits(p).map(u=>blind||stiff?{...u,fx0:[[blind?'blind':'chill',2]]}:u),foes=packs.map((q,i)=>{const U=rlPackUnits(q,up,st.re||wild?'re':id+'/'+idx[i]);if(burnt)U.forEach(u=>{u.hp0=.65;u.fx0=[['burn',2]]});if(dazed)U.forEach(u=>{u.fx0=[['blind',2]]});return U});
  rlGoalFight(p,id,foes,team);
  rlStartBattle(s,p,{lv:lv+up,kind:packs.some(q=>q.cap)?'elite':'battle',camp:id,packs:idx,how,xpx:idx.length,reg:id[0],title:idx.length>1?'The whole camp':packs[0].cap||packs[0].n,el:RL_REG[id[0]].el,loseNote:'You wake up outside the gate. Packs you beat stay beaten.'},team,rlHorn(foes.map((U,i)=>rlLeadMid(packs[i],U))),{first:how==='sneak'||burnt||dazed?'a':how==='horn'||blind||stiff?'e':null,bar:how==='horn'?0:blind?RL_DARK_BAR:stiff?RL_COLD_BAR:0});
  return{ok:true}}
// how strong the monsters of a camp are for this student now: the level of its strongest pack
const rlCampLv=(p,id)=>{const lv=Math.max(...RL_CAMPS[id].packs.map(q=>q.lv));return rlCampSt(p,id).re||rlRetaken(p)===id?rlTeamLv(p):lv+(rlWildUp(p,id,lv)||rlUp(p,id[0]))};
// the level on signs, on the map and in windows: the one the monsters there really have, with the levels the second land of a pair adds (rlUp)
const rlNodeLv=(p,n)=>!n.lv?0:rlIsCamp(n.id)?rlCampLv(p,n.id):(RL_MAZE[n.id]&&RL_MAZE[n.id].lv||n.lv)+rlUp(p,n.reg);
// the levels of a land, for its title and on the map: with those the second land of a pair adds
const rlRegLv=(p,r)=>RL_REG[r].lv.replace(/\d+/g,n=>+n+rlUp(p,r));
// the floors of a labyrinth played again open one after another, in each labyrinth on its own. rlFloor: the picked one, or the highest open one below it,
// because the pick stays when the student walks to the next labyrinth
// where a student wakes up or comes back: at the campfire once it burns, unless there is no way out of its room (shut)
const rlMazeAt=(id,z)=>z.fire&&!(RL_MAZE[id].shut&&RL_MAZE[id].shut(z))?'fire':'in';
const rlFloorOpen=(p,id,i)=>i===0||!!p.clr[id+':'+(i-1)],rlFloor=(p,id)=>{let i=rlUI().tier;while(!rlFloorOpen(p,id,i))i--;return i};
const rlTeamLv=p=>p.team.length?Math.round(p.team.reduce((a,id)=>a+(p.heroes[id]?p.heroes[id].lv:1),0)/p.team.length):1;
function rlMazeFight(id,room,how){const s=S(ui.sId),p=P_(),M=RL_MAZE[id],q=M&&M.packs[room],z=rlMazeSt(p,id);if(!q||z.k[room]||!p.team.length)return{ok:false,msg:p.team.length?'':rlNoTeam()};
  const up=z.tier!=null?Math.max(0,RL_DUNGEON_TIERS[z.tier].lv-(M.lv||6)):rlUp(p,id[0]),team=rlTeamUnits(p);team.forEach(u=>{u.hp0=z.hp[u.id]==null?1:z.hp[u.id]});
  rlStartBattle(s,p,{lv:q.lv+up,kind:q.boss?'elite':'battle',maze:id,room,reg:id[0],title:q.n,el:RL_REG[id[0]].el,loseNote:z.fire?'You wake up at the campfire. Everything you did in the labyrinth is kept.':'You wake up at the entrance. Everything you did in the labyrinth is kept.'},team,[rlLeadMid(q,rlPackUnits(q,up,z.tier==null?id+'/'+room:'again'))],{first:how==='sneak'?'a':null});
  return{ok:true}}
// Thornback: two roots feed him until they are cut
const _rlEncounter=rlEncounter;
rlEncounter=function(id,o){const enc=_rlEncounter(id,o);if(id!=='g8')return enc;const p=typeof P_==='function'?P_():null,axe=!p||rlSt(p).flags.axe;
  const w=enc.waves[1],boss=w.find(u=>u.boss);boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*1.15),atk:rlR1(boss.stats.atk*1.15)};boss.rootHeal=.05;boss.warns=1;
  const root=()=>{const u=rlMonUnit('root','wind',enc.lv);u.inert=1;if(!axe)u.stats.hp*=3;return u};
  enc.waves[1]=[boss,root(),root()];return rlHardBoss(id,enc)};
RL_MON.root={n:'Root',m:[1.5,.1,.9,50],sk:[rlSk('Grip',{m:0})]};
// pictures of the root's 3D model, whole and broken
CR_CACHE.root={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/root-living.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/root-broken.webp" x="13.500" y="21" width="213" height="230"/></g>'};

/* ---------- after a fight ---------- */
const RL_ENDS={},RL_TOUCH={},RL_SAYS={},RL_SPOTS=[],RL_HINTS={};   // later regions add their own endings, meetings, places and boss hints here
function rlStoryEnd(s,p,b,won,left){const c=b.ctx,st=rlSt(p);
  if(!won&&!left&&c.cost){p.energy+=c.cost;b.ctx.loseNote='Your energy is back.'+(c.node==='g8'?' Thornback heals while his roots live, so cut both roots first.':'')}
  if(c.tut){if(won){st.tut=c.tut+1;if(c.tut===2){rlScene('slime2');rlScene({card:1,t:'Questions',s:'Watch the clock',d:'A wrong or late answer gives only 1 point.'})}}else RL3.cmd={k:'back'}}
  else if(c.camp){const C=rlCampSt(p,c.camp);if(won){c.packs.forEach(i=>{C.k[i]=1});C.horn=0;rlGoalWon(p,c.camp,c.packs);if(C.wild&&!rlPackLeft(p,c.camp).length)rlCampWon(c.camp)}   // nobody sits in the cage of a camp that filled up again
    else{C.horn=0;rlGoalLost(p,c.camp);RL3.cmd={k:'gate',id:c.camp}}}
  else if(c.maze){const z=rlMazeSt(p,c.maze);
    if(won){z.k[c.room]=1;z.ask=0;b.B.side[0].forEach(u=>{z.hp[u.id]=Math.min(1,Math.max(0,u.alive?u.hp/u.maxHp:0)+.2)});if(c.room==='warden')rlMazeDone(p,c.maze,b.res)}
    else{for(const id of p.team)z.hp[id]=1;   // rested: a next try is never harder than the last
      RL3.cmd={k:'maze',id:c.maze,at:rlMazeAt(c.maze,z)}}}
  else if(RL_ENDS[c.side])RL_ENDS[c.side](p,st,won);
  else if(c.fold){const f=st.side.fold||(st.side.fold={});if(won){f.done=1;rlScene('foldwin');rlSidePay(p,'fold')}}
  rlStoryTick(p)}
// a won camp leaves its reward in the camp chest until the student opens it (what was never opened is kept)
function rlCampBox(st,id,rw){const b=st.box||(st.box={}),o=b[id]||(b[id]={});for(const k in rw)o[k]=(o[k]||0)+rw[k]}
const rlCampHas=(p,id)=>!!(rlSt(p).box||{})[id]&&!rlCampOpen(p,id);
function rlCampChest(id){const p=P_();if(!p||!rlCampHas(p,id))return{ok:false};const b=rlSt(p).box,rw=b[id];delete b[id];
  rlScene({card:1,t:'Camp chest',s:'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
// the cage is open: the camp is won
function rlCampWon(id,flat){const p=P_(),C=rlCampSt(p,id);if(!p||rlPackLeft(p,id).length)return'Beat every pack first. The captain has the key to the cage.';
  const stop=flat?'':rlGoalStop(p,id);if(stop)return stop;
  // whoever went in before the camp's day came, or after it was over, has taken it back all the same
  const st=rlSt(p),first=!p.clr[id],today=!first&&rlRetaken(p)===id,re=C.re||today,lv=re?rlTeamLv(p):RL_N[id].lv+rlWildUp(p,id,RL_N[id].lv),goal=rlGoalPay(p,id,lv);
  p.clr[id]=(p.clr[id]||0)+1;st.camp[id]={k:{},at:Date.now()};rlQ(p,'win',{node:id});
  if(first){const elite=RL_N[id].t==='elite',rw={...elite&&{stones:1},gold:rlGoldAt(id,500+RL_N[id].lv*150),...rlSktRw(id)};rlCampBox(st,id,rw);rlScene({card:1,t:'Camp cleared',s:RL_N[id].n+' is safe',d:'It is now a rest stop. The camp chest is yours to open.'});
    if(id==='g1'&&st.tut===5){rlScene('miller',{ask:'charm',end:()=>{st.tut='done';if(!rlCallGo(p))rlCallOver()}})}}
  else if(re){if(today)st.raid.c=1;rlScene({card:1,t:'Camp taken back',s:RL_N[id].n+' is safe again',d:'The people there cheer for you. There is something new in the camp chest.'});rlCampBox(st,id,{gold:1200,tomes:1,['sk'+rlSktRoll('g')]:1})}
  else{rlScene({card:1,t:'Camp cleared again',s:RL_N[id].n+' is quiet for a while',d:'There is something in the camp chest.'});rlCampBox(st,id,{gold:rlGoldAt(id,200+lv*60),...(RL_N[id].t==='elite'?{tomes:1}:{})})}
  if(goal){rlCampBox(st,id,goal.rw);const q=RLSC.q.concat(RLSC.on||[]).filter(x=>x.card&&/^Camp (cleared|taken)/.test(x.t)).pop();if(q)q.d=goal.s+' '+(q.d||'')}
  rlStoryTick(p);rlSave(ui.sId);rl3dPush();rlSceneShow();return''}
function rlMazeDone(p,id,res){const z=rlMazeSt(p,id),st=rlSt(p),tier=z.tier;
  if(tier==null){p.clr[id]=(p.clr[id]||0)+1;const got=rlReward(p,rlSktRw(id));if(res)res.items.push(...got)}
  else{p.clr[id]=(p.clr[id]||0)+1;p.clr[id+':'+tier]=1;const t=rlSktRoll(tier>=4?'a':id[0]),g=rlGearNew(p,{r:rlDropRarity(RL_DUNGEON_TIERS[tier].lv,14+tier*4),set:rlRand(RL_DUNGEON[id].sets)});rlSktGive(p,t,1);p.tomes++;if(res)res.items.push({k:'sk'+t,v:1},{k:'gear',g},{k:'tomes',v:1})}
  rlQ(p,'dungeon',{node:id});rlQ(p,'win',{node:id});st.mz[id]=(RL_MAZE[id].make||rlMazeNew)();RL3.cmd={k:'mazeOut',id}}

/* ---------- main steps and side quests ---------- */
function rlStoryTick(p){const st=rlSt(p);if(st.tut!=='done'||st.pick)return;
  for(const[x,,mark,first,other]of RL_SWAP)if(p.clr[other]&&!p.clr[first]&&!st[mark]&&(rlMainNow(st)||{}).id===x)st[mark]=1;
  for(const M of RL_MAIN)if(M.flag&&p.clr[M.node])st.flags[M.flag]=1;   // a key is yours the moment you win it, whatever the story is at
  // places won ahead of the story finish their quests one at a time: the next one waits until the student has walked around for a while
  const M=rlMainNow(st);if(!M||!rlMainDone(p,st,M)||RLSC.rest>0)return;
  st.main++;if(M.flag)st.flags[M.flag]=1;if(M.pick)st.pick={k:M.pick,n:M.n};
  rlScene(typeof M.scene==='function'?M.scene(st):M.scene);rlScene({card:1,t:'Quest complete',s:M.n,item:M.item,itemKey:M.flag,got:rlReward(p,M.rw)});
  if(st.pick)rlScene({pick:1});const N=rlMainNow(st);if(N&&rlMainDone(p,st,N))RLSC.rest=60}
// Called the moment a side quest is marked done, before its last talk is read: the cards wait behind the talk, and a page closed during it loses nothing
function rlSidePay(p,k){const Q=RL_SIDE[k],st=rlSt(p);if(Q.flag)st.flags[Q.flag]=1;const got=rlReward(p,Q.rw);
  if(Q.pick){const w={k:Q.pick,n:Q.n};if(st.pick)(st.picks||(st.picks=[])).push(w);else st.pick=w}   // a choice that is still open comes first
  rlScene({card:1,t:'Side quest complete',s:Q.n,item:Q.item,itemKey:Q.flag,got});if(st.pick)rlScene({pick:1})}
const rlSideOpen=(p,k)=>{const st=rlSt(p);if(st.tut!=='done'||(st.side[k]||{}).done)return false;const Q=RL_SIDE[k];return Q.open?Q.open(p,st):k==='miller'?true:st.main>=2};
function rlNext(p){const st=rlSt(p),t=rlTut(p);
  if(t)return[null,{n:'A Page Goes Blank',d:`Walk to Odette outside the library and ${rlByHand()?'tap Talk to Odette':'press F to talk'}.`,at:'odette'},{n:'A Page Goes Blank',d:'Walk to the slime to fight it.',at:'slime1'},{n:'A Page Goes Blank',d:'A bigger slime is coming. Use your strong skill.',at:'slime2'},{n:'A Page Goes Blank',d:'Follow the road out of the village.',at:'void'},{n:'The Miller’s Cage',d:'Clear the camp on the Meadow Path and free Bram.',at:'g1'}][t];
  let M=null;for(let i=st.main;i<RL_MAIN.length&&!M;i++){const m=rlMainNow({...st,main:i});if(!rlMainDone(p,st,m))M=m}   // a quest that is won already only waits for its turn, so point past it
  if(M)return{n:M.n,d:M.d,at:rlMainAt(M),xy:M.xy};
  const N=RL_NODES.find(n=>n.t==='boss'&&!p.clr[n.id]&&rlNodeOpen(p,n.id));
  return N?{n:'The Next Chapter',d:`Travel on and defeat ${N.boss[2]}${N.boss[2].includes(N.n)?'':' at '+N.n}.`,at:N.id}:{n:'Keeper of the Realm',d:'Every boss is beaten. Climb the Tower of Trials.',at:'a6'}}

/* ---------- people ----------
   Nobody stops the student: F starts every talk (Albert, Dec 23, 2026). The sign over a head says why to go there: ! a quest to start, ? one to turn in,
   and a speech bubble for anything else that is new. RL_SAYS[id]: what somebody says when no quest of theirs starts or ends. The bubble goes once that was heard. */
const RL_ALLSAVED='You saved every chapter we know of. ';   // its own line in the scene, so that it can be heard
const rlSays=(p,id,who)=>{const t=RL_SAYS[id](p,rlSt(p)),w=who||id;rlScene({talk:t.startsWith(RL_ALLSAVED)?[[w,RL_ALLSAVED.trim()],[w,t.slice(RL_ALLSAVED.length)]]:[[w,t]]})};
const rlMark=(ends,starts)=>ends?'?':starts?'!':'';
const rlSaysKey=(p,id)=>{let h=7;for(const c of RL_SAYS[id](p,rlSt(p)).replace(/\d+/g,''))h=(h*31+c.charCodeAt(0))|0;return h};   // a count that changed is nothing new
const rlHeard=(p,id)=>{const st=rlSt(p),h=st.heard||(st.heard={});if(!RL_SAYS[id])return;const k=rlSaysKey(p,id);if(h[id]!==k){h[id]=k;rlSave(ui.sId);rl3dPush()}};
const rlSignOf=(p,q)=>q.mark||(RL_SAYS[q.id]&&(rlSt(p).heard||{})[q.id]!==rlSaysKey(p,q.id)?'talk':'');

/* ---------- things the student walks into ---------- */
const RL_TUTP={odette:[186,1236],dot:[178,1239],slime1:[234,1222],slime2:[240,1219],void:[274,1198],inkling:[258,1214]};
function rlSpots(p){const st=rlSt(p),t=rlTut(p),out=[],add=(id,xy,kind,o)=>out.push(Object.assign({id,x:xy[0],y:xy[1],kind},o));
  const mon=(id,el)=>({mon:{id,el}});
  add('odette',RL_TUTP.odette,'npc',{who:rlFolk('odette'),label:'Odette',mark:rlMark(0,t===1)});
  if(!t||t>3)add(t?'inkling':'dot',t?RL_TUTP.inkling:RL_TUTP.dot,'npc',{who:rlFolk('dot'),label:'Dot'});   // beside the road she draws, then in the village once Bram is safe
  if(t===2)add('slime1',RL_TUTP.slime1,'mon',mon('slime','wind'));
  if(t===3)add('slime2',RL_TUTP.slime2,'mon',{...mon('slime','water'),big:1});
  if(t>=1&&t<=4&&!rlRoadDrawn())add('void',RL_TUTP.void,'void',{hot:t===4});
  if(rlSideOpen(p,'miller')){const n=(st.side.miller||{}).s||0;RL_PRINTS.slice(0,n+1).forEach((q,i)=>add('print'+i,q,i===RL_PRINTS.length-1?'cellar':'print',{hot:i===n,to:RL_PRINTS[i+1]||null}))}
  if(rlSideOpen(p,'fold'))add('fold',RL_FOLD,'fold',{wolf:rlFoldWolf(),label:'Hazel’s fold'});
  RL_SPOTS.forEach(f=>f(p,st,add,mon));
  for(const q of out)if(q.kind==='npc'){q.mark=rlSignOf(p,q);q.hot=q.mark==='!'||q.mark==='?'}
  return out}
const RL_FOLD=[564,969],   // on open grass, 7 m clear of the roads and of the race
  rlFoldWolf=()=>Math.floor(rlSeed('fold'+ui.sId)()*5);
RL_SAYS.odette=p=>rlTut(p)?rlNext(p).d:rlOdette(p);
// Hazel in the village, and at her fold while the wolf is in it
RL_SAYS['free-farmer']=RL_SAYS.hazel=p=>rlSideOpen(p,'fold')?'One of my sheep is not a sheep. Come to my fold, stop next to the one you mean, and tell me.':'It is good to be home.';
// what she says about herself or the roads is a line of the story, so it has her voice; after the ending she says what color she is
RL_SAYS.dot=RL_SAYS.inkling=(p,st)=>{const E=RL_ENDINGS[(st.flags||{}).end];return E?E.dot:rlTut(p)?RL_TALK.back[1][1]:RL_TALK.open[2][1]};
RL_SAYS['free-miller']=()=>'My windmill is turning again, thanks to you.';
for(const[id,who]of[['free-farmer','farmer'],['hazel','farmer'],['free-miller','miller'],['dot','dot'],['inkling','dot']])RL_TOUCH[id]=p=>{rlSays(p,id,who);rlSceneShow();return{ok:true}};
function rlTouch(id){const r=rlTouchDo(id);if(r.ok&&RL_SAYS[id])rlHeard(P_(),id);return r}
function rlTouchDo(id){const s=S(ui.sId),p=P_(),st=rlSt(p),t=rlTut(p);if(rlUI().b||RLSC.on)return{ok:false};
  if(id==='odette'){if(t===1)rlScene('start',{ask:'first'});else rlSays(p,'odette');rlSceneShow();return{ok:true}}
  // four champions stand here since the first ten, so each slime takes about one blow of everybody
  if((id==='slime1'&&t===2)||(id==='slime2'&&t===3)){const big=t===3,u=rlMonUnit('slime',big?'water':'wind',1,{name:big?'Bigger slime':'Lost slime'});u.stats={...u.stats,hp:Math.round(u.stats.hp*(big?3:2)),atk:rlR1(u.stats.atk*(big?1:.8))};
    const T=rlTeamUnits(p);rlStartBattle(s,p,{lv:1,xpx:.35,kind:'battle',tut:t,reg:'g',title:big?'A bigger slime':'Your first fight',el:'wind',loseNote:'Catch your breath and try again.'},T,[[u]],{first:'a',noSkills:!big});return{ok:true}}
  if(id==='void'){if(t!==4){return{ok:false,msg:'The road ahead is blank. Something wiped it away.'}}
    rlScene('void',{end:()=>{const got=RL_FIRST.map(x=>x[0]).filter(h=>rlAddHero(p,h));got.forEach(h=>{if(!p.team.includes(h)&&p.team.length<4)p.team.push(h)});p.slots=null;st.tut=5;if(got.length)rlScene({card:1,t:'More champions return',heroes:got});rlScene('back');rlDrillCall();rlSave(s.id);rl3dPush()}});rlSceneShow();return{ok:true}}
  if(/^print/.test(id)){const n=+id.slice(5),q=st.side.miller||(st.side.miller={s:0});if(q.done||n!==(q.s||0))return{ok:false};
    if(n<RL_PRINTS.length-1){q.s=n+1;rlSave(s.id);rl3dPush();return{ok:false,msg:n?'More footprints. Keep going.':'Fresh footprints, dusty with flour.'}}
    q.done=1;rlScene('cellar');rlSidePay(p,'miller');rlSave(s.id);rl3dPush();rlSceneShow();return{ok:true}}
  if(RL_TOUCH[id])return RL_TOUCH[id](p,st,s);
  if(/^sheep/.test(id)){const n=+id.slice(5);rlScene({quiz:1,talk:[['farmer','Is that the one? Watch how it eats, and look at its tail.']],opts:[['Yes, that is the wolf',()=>rlFoldFight(n===rlFoldWolf())],['No, let me look again',()=>{}]]});rlSceneShow();return{ok:true}}
  return{ok:false}}
function rlOdette(p){const N=rlNext(p),st=rlSt(p);return st.main>=RL_MAIN.length?RL_ALLSAVED+N.d:N.d}
function rlFoldFight(right){const s=S(ui.sId),p=P_(),w=rlMonUnit('wolf','fire',5,{elite:true,name:'Wolf in wool'}),m=()=>rlMonUnit('wolf','wind',4);
  rlStartBattle(s,p,{lv:5,kind:'elite',fold:1,reg:'g',title:right?'You found the wolf':'Wrong sheep! The wolf jumps first',el:'wind',loseNote:'The wolf hides among the sheep again.'},rlTeamUnits(p),[rlHarden([w,m()],RL_HARD.fold)],{first:right?'a':'e'})}

/* ---------- labyrinth: what the student does inside ---------- */
function rlMazeDo(id,act,arg){const p=P_(),z=rlMazeSt(p,id),done=m=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg:m}};
  if(RL_MAZE[id].act){const r=RL_MAZE[id].act(p,z,act,arg,done);if(r)return r}
  if(act==='see'){if(z.seen[arg])return{ok:false};z.seen[arg]=1;rlSave(ui.sId);return{ok:true}}
  if(act==='verse'){const first=!z['v'+arg];z['v'+arg]=1;const t='“'+rlVerses(z.song)[arg]+'”';if(first){rlSave(ui.sId);rl3dPush()}return{ok:true,msg:t,ms:7000}}
  if(act==='turn'){if(z.free_black)return{ok:false};z.owl[arg]=(z.owl[arg]+1)%4;if(arg<3)z.owl[arg+1]=(z.owl[arg+1]+1)%4;z.turns=(z.turns||0)+1;
    if(z.owl.every(v=>!v)){z.free_black=1;return done('All four owls look at the feather. Its cage sinks into the floor.')}
    rlSave(ui.sId);rl3dPush();return{ok:true,msg:z.turns===16?rlDotSays('When you turn one, the next one along the line turns too. Start with the first owl.',1):z.turns===1?'The owl grinds round, and so does another. What are they meant to look at?':''}}
  if(act==='chime'){if(z.mill)return{ok:false};if(z.seq.includes(arg))return{ok:false,msg:'That one is already ringing.'};z.seq.push(arg);
    const got=[0,1,2].filter(i=>z['v'+i]).length;
    if(z.seq.length<4){rlSave(ui.sId);rl3dPush();return{ok:true}}
    if(z.seq.every((k,i)=>k===z.song[i])){z.mill=1;return done('The song is right! The windmill turns, the wind drops, and somewhere bars are pulled up.')}
    z.seq=[];z.miss=(z.miss||0)+1;for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-.08);
    return done('Wrong song. A cold gust hits your team, and the chimes fall silent. '+(got<3?`You have found ${got} of 3 verses. The tablets tell the order.`:z.miss>2?rlDotSays('Start with the verse about who came last.',1):'Read your verses again.'))}
  if(act==='stones'){z.back=(z.back||0)+1;return{ok:true,msg:z.back===2?rlDotSays('A stone in a corner is stuck there. Bring one up each side.',1):'The stones slide back to where they were.'}}
  if(act==='free'){if(z['free_'+arg])return{ok:false};z['free_'+arg]=1;return done('Both plates click. The cage around the white feather sinks into the floor.')}
  if(act==='take'){if(z[arg]||!z['free_'+arg])return{ok:false};z[arg]=1;const both=z.white&&z.black;return done(`You found the ${arg} feather. `+(both?'You have both feathers now. They open the gate past the stone owls.':'The gate needs two feathers.'))}
  if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('The stones give way. A secret room!')}
  if(act==='lock'){if(!z.white||!z.black)return{ok:false,msg:z.white||z.black?'Two keyholes, shaped like feathers. You have one feather.':'Two keyholes, shaped like feathers: one white, one black.'};if(z.open)return{ok:false};z.open=1;return done('Both feathers turn. The gate is open.')}
  if(act==='fire'){const w=Object.keys(z.k).length;if(z.fire&&z.rest===w)return{ok:false};z.fire=1;z.rest=w;for(const h of p.team)z.hp[h]=Math.min(1,(z.hp[h]==null?1:z.hp[h])+.8);return done('Your team rests by the fire and feels much better. If you lose, you wake up here. You can rest again after each fight you win.')}
  if(act==='ask'){if(z.door)return{ok:false};if(z.ask)return{ok:false,msg:'The door is asleep. It will ask again after your next win.'};
    const s=S(ui.sId),q=z.q||(z.q=genQuestion((C(s.classId)||{level:2}).level));rlSave(ui.sId);   // kept, so loading the page again doesn't bring an easier one
    rlScene({q,end:ok=>{delete z.q;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{});z.door=1}else z.ask=1;rlSave(ui.sId);rl3dPush();rl3dSay(ok?'The stone door grinds open.':'Wrong. The door falls asleep until your next win.')}});rlSceneShow();return{ok:true}}
  if(act==='loot'){const k='loot_'+arg;if(z[k])return{ok:false};z[k]=1;const t=z.tier||0,rw=arg==='chest'?{gear:'rare',set:rlRand(RL_DUNGEON[id].sets),gold:800*(t+1)}:arg==='hidden'?{...z.tier==null&&{stones:1},tomes:1,gold:1000*(t+1)}:arg==='loft'?{gear:z.tier==null?'epic':'rare',set:'thornwood'}:{gold:250*(t+1)};
    if(arg.startsWith('gold'))return done('Found '+250*(t+1)+' gold.');rlScene({card:1,t:arg==='hidden'?'The walled room':arg==='loft'?'The feather loft':'Treasure room',d:arg==='hidden'?'On the wall someone wrote: “The Blank was a story once. Nobody finished it.”':arg==='loft'?'A note under the chest: “I walked on air to hide this. The owls laughed at me.”':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
  return{ok:false}}
const rl3dSay=t=>{try{RL3.f.contentWindow.__rlSay(t)}catch(e){toast(t)}};

/* ---------- the scene player ----------
   Scenes wait in line and play one at a time over the world, never over a fight. */
const RLSC={q:[],on:null,el:null,rest:0,kept:''};   // rest: seconds in the open world until the next main quest that is already won finishes
setInterval(()=>{const p=rlSceneOk()&&P_(),R=rlUI();if(!p||!p.started||RLSC.on||RLSC.q.length||R.modal||rlMenuOn()||document.hidden)return;const st=rlSt(p),N=st.tut==='done'&&!st.pick&&rlMainNow(st);
  if(!N||!rlMainDone(p,st,N)){RLSC.rest=0;return}   // nothing waits
  if(!RLSC.rest)RLSC.rest=20;else if(!--RLSC.rest){rlStoryTick(p);rlSave(ui.sId);rl3dPush();rlSceneShow()}},1000);
/* Closed while talks and cards wait: they are kept in the save, for a student who leaves the page before the Realm opens again.
   kept: whose they are, as long as this page still has them itself. Those that do something at their end stay out: the story asks again for what they lead to. */
function rlSceneKeep(sid){const p=RLS.cache[sid];if(!p)return;const L=[RLSC.on,...RLSC.q].filter(c=>c&&(c.talk||c.card)&&!c.end&&!c.opts&&!c.ask).map(({i,...c})=>c);
  if(!L.length)return;RLSC.kept=sid;const st=rlSt(p),w=JSON.stringify(L);if(st.wait!==w){st.wait=w;rlSave(sid)}}
function rlSceneBack(){const p=rlSceneOk()&&P_();if(!p)return;const st=rlSt(p),w=st.wait,mine=RLSC.kept===ui.sId;RLSC.kept='';if(!w)return;delete st.wait;if(!mine)RLSC.q.push(...JSON.parse(w));rlSave(ui.sId)}
function rlScene(k,o){RLSC.q.push(Object.assign(typeof k==='string'?{talk:RL_TALK[k]}:k,o))}
const rlSceneOk=()=>ui.mode==='student'&&ui.sTab==='realm'&&!rlUI().b&&!rlPaused();
// a new scene waits while a piece or a meal is being finished: its question, the lift off the bench, and the window that says what it is and who gets it
const rlSceneWaits=()=>{const M=rlUI().modal,F=rlForge();return!rlRbTold()||!!M&&['ask','who','cookask','served'].includes(M.t)||!!F&&F.on&&F.st==='lift'};
// a loading picture covers everything: whoever has something to say waits until it is gone
const rlSceneCovered=()=>!!document.querySelector('.cmx');
setInterval(()=>{rlSceneBack();if((RLSC.q.length&&!RLSC.on||RLSC.el&&RLSC.el.style.display==='none')&&rlSceneOk()&&!rlSceneCovered()&&!rlUI().modal&&!rlMenuOn()&&!rlSceneWaits())rlSceneShow()},1000);   // and nothing stays waiting when the student walks off
function rlSceneShow(){if(!rlSceneOk()||rlSceneCovered()){if(RLSC.el)RLSC.el.style.display='none';return}
  const p=P_();if(p&&!RLSC.on&&!RLSC.q.length&&rlSt(p).pick)RLSC.q.push({pick:1});
  if(!RLSC.on&&RLSC.q.length&&rlSceneWaits())return;
  if(!RLSC.on){do RLSC.on=RLSC.q.shift()||null;while(RLSC.on&&RLSC.on.pick&&!(p&&rlSt(p).pick));if(RLSC.on)RLSC.on.i=0;rlSceneDraw()}else if(RLSC.el)RLSC.el.style.display='';
  try{RL3.f&&RL3.f.contentWindow.__rlHold&&RL3.f.contentWindow.__rlHold(!!RLSC.on)}catch(e){}}
function rlSceneEnd(v){const c=RLSC.on;RLSC.on=null;if(c&&c.end)c.end(v);const p=P_();if(p)rlStoryTick(p);rlSave(ui.sId);rlSceneShow();if(!RLSC.on)render()}
// bit: one part of a set the student collects (a key, an ember, a letter), as a picture or a character (ch)
function rlGotHTML(got){return`<div class="rl-ritems">${got.map(i=>i.k==='gear'?`<div class="rl-ritem gear ${i.g.r}">${rlGearTile(i.g)}<span class="rar ${i.g.r}">${i.g.r}</span><b>${rlGearName(i.g)}</b><span class="muted">${RL_STAT[i.g.m].n} +${rlGearVal(i.g)}${RL_STAT[i.g.m].p?'%':''}</span></div>`:i.k==='bit'?`<div class="rl-ritem">${i.ch?`<span class="rl-bitch">${esc(i.ch)}</span>`:`<img src="art/items/${i.pic}.webp" alt="">`}<b>${esc(i.b)}</b><span class="muted">${esc(i.n)}</span></div>`:i.k==='mat'?`<div class="rl-ritem">${rlMatIcon(i.m)}<b>${i.v}</b><span class="muted">${esc(RL_MAT[i.m].n)}</span></div>`:`<div class="rl-ritem">${RL_ICON[i.k]||''}<b>${rlNum(i.v)}</b><span class="muted">${rlGotName(i.k,i.v)}</span></div>`).join('')}</div>`}
// quiz: the answers all look the same. Without it the first button is the gold one
// Dot says “There. One road.”: the white is off the road with that line, not after it
const rlRoadDrawn=()=>{const c=RLSC.on;return !!(c&&c.talk&&c.talk===RL_TALK.void&&c.i===c.talk.length-1)};
function rlSceneDraw(){const c=RLSC.on;let el=RLSC.el;if(!c){if(el){el.remove();RLSC.el=null}return}
  if(!el){el=RLSC.el=document.createElement('div');el.className='rl-scene';document.body.appendChild(el)}
  el.style.display='';RLSC.at=performance.now();const p=P_();let h='',cls='';
  if(c.talk&&c.i<c.talk.length){const[w,t]=c.talk[c.i],W=RL_CAST[w],last=c.i===c.talk.length-1;
    const more=last&&(c.opts||c.ask);
    h=`<div class="rl-say"><div class="rl-face ${w}">${rlCastSVG(w)}</div><div class="rl-words"><p class="rl-kicker">${W.n} · ${W.r}</p><p class="rl-line">${esc(t)}</p>${last&&c.ask==='first'?rlFirstHTML():last&&c.ask==='charm'?rlCharmHTML(p):last&&c.opts?`<div class="row${c.opts.length>3?' rl-many':''}">${c.opts.map((o,i)=>`<button class="btn${i||c.quiz?'':' pri'}" data-a="rlScOpt" data-v="${i}">${esc(o[0])}</button>`).join('')}</div>`:''}${more?'':`<div class="row rl-saynext"><span class="muted">${c.i+1} / ${c.talk.length}</span><button class="btn pri" data-space data-a="rlScNext">${last?'Continue':'Next'}</button></div>`}</div></div>`;cls='low'}
  else if(c.card){cls=c.cls||'';h=`<div class="rl-card">${c.top||''}<p class="rl-kicker">${esc(c.t)}</p>${c.s?`<h3>${esc(c.s)}</h3>`:''}${c.d?`<p class="rl-tell">${esc(c.d)}</p>`:''}${c.pics?`<div class="rl-pics">${c.pics.map(([f,t])=>`<figure><img src="${f}" alt=""><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`:''}${c.heroes?`<div class="rl-trio">${c.heroes.map(x=>rlTrioCard(x)).join('')}</div>`:''}${c.icons?rlSignList(c.icons):''}${c.item?`<p class="rl-item">${c.itemKey?rlStoryPic(c.itemKey):''}<span>${esc(c.item)}</span></p>`:''}${c.got&&c.got.length?rlGotHTML(c.got):''}<button class="btn pri" data-space data-a="rlScNext">Continue</button></div>`}
  else if(c.pick)h=rlPickHTML(p,c);
  else if(c.q)h=`<div class="rl-card"><p class="rl-kicker">${esc(c.who||'The stone door asks')}</p><div class="q"><small>${esc(c.q.topic)}</small>${mathHTML(c.q.q)}</div><rl-pad fold k="${esc(c.q.q)}"></rl-pad><div class="choices">${c.q.choices.map((x,i)=>`<button class="choice" data-a="rlScAns" data-v="${i}"><span>${mathHTML(esc(x))}</span></button>`).join('')}</div></div>`;
  el.className='rl-scene modal '+cls;el.innerHTML=h;const b=el.querySelector('.btn.pri');if(b)setTimeout(()=>{try{b.focus({preventScroll:true})}catch(e){}},30)}
const rlTrioCard=id=>{const F=RL_FIRST.find(x=>x[0]===id)||[id,{atk:'Attacker',def:'Defender',sup:'Supporter',hp:'Protector'}[RL_H[id].role],RL_H[id].r===5?'Your legendary champion.':''],n=esc(crName(id,1)),I=`<div class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false,st:1})}</div><b>${n}</b><span class="rl-kicker">${F[1]}</span><span class="muted">${F[2]}</span>`;return`<div class="rl-tri">${I}</div>`};
// the first ten (Albert, Dec 25, 2026): summon stones instead of a choice. One of them always calls a legendary
const rlFirstHTML=()=>`<div class="rl-stones"><img src="art/items/summon-1.webp" alt=""><b class="num">×10</b><p>Summon stones. One of them calls a <b>legendary</b> champion!</p><button class="btn pri" data-a="rlFirst">Use all 10</button></div>`;
const rlWho=p=>p.team.map(id=>`<button class="rl-tri small" data-a="rlGive" data-v="${id}"><div class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</div><b>${esc(crName(id,p.heroes[id].st))}</b><span class="muted">${RL_ROLE[RL_H[id].role]}</span></button>`).join('');
const rlCharmHTML=p=>`<p class="muted">A weapon raises attack. Who gets it?</p><div class="rl-trio">${rlWho(p)}</div>`;
function rlPickGear(p,k,i){const P=RL_PICKS[k],[slot,m,set]=P.o[i],g=rlGearNew(p,{slot,r:P.r,set});if(g.m!==m){g.m=m;const have=new Set(g.sub.map(q=>q[0]));g.sub.forEach(q=>{if(q[0]===m){q[0]=RL_SUBKEYS.find(x=>x!==m&&!have.has(x));q[1]=rlRollSub(q[0],RL_SLOTS[slot].bg)}})}return g}
function rlPickHTML(p,c){const k=rlSt(p).pick;
  if(c.g)return`<div class="rl-card"><p class="rl-kicker">${rlGearName(c.g)}</p><h3>Who wears it?</h3><div class="rl-trio">${rlWho(p)}</div><button class="btn" data-a="rlGive" data-v="">Keep it in the bag</button></div>`;
  const P=RL_PICKS[k.k];return`<div class="rl-card"><p class="rl-kicker">${esc(k.n)}</p><h3>Choose one reward</h3><div class="rl-trio">${P.o.map(([s,m,set],i)=>`<button class="rl-tri gear ${P.r}" data-a="rlPickR" data-v="${i}"><span class="rar ${P.r}">${P.r}</span><b>${rlPieceName(set,s)}</b><span>${RL_STAT[m].n} +${rlGearVal({s,set,m,lv:0})}${RL_STAT[m].p?'%':''}</span><span class="muted">${{atk:'For an attacker',atkP:'For an attacker',def:'For a defender',defP:'For a defender',hp:'For anyone who gets hit a lot',hpP:'For a healer or a defender',spd:'More turns for anyone',cr:'More critical hits',cd:'Harder critical hits',acc:'Harmful effects land more often',res:'Shrugs off harmful effects'}[m]}</span><span class="muted">${RL_SETS[set].pcs} pieces: ${RL_SETS[set].d}</span></button>`).join('')}</div></div>`}
function rlEquipTo(p,hid,g){rlEquip(p,hid,g.i);rlQ(p,'equip',{})}

/* ---------- buttons ---------- */
Object.assign(REALM_ACTIONS,{
  rlBegin(){const s=S(ui.sId),p=P_(),c=rlCfg();if(p.started)return;p.started=true;p.stones+=c.startStones;p.energy=c.energyMax;p.st=null;const st=rlSt(p);st.tut=1;st.main=0;RL3.cmd={k:'start'};rlVisit(p,'g0');rlSave(s.id);rlUI().v='world';render()},
  rlTutSkip(){const s=S(ui.sId),p=P_(),c=rlCfg();if(!c.tutSkip)return;if(!p.started){p.started=true;p.stones+=c.startStones;p.energy=c.energyMax}rlSt(p);
    rlFirstTen(p);const g=rlPickGear(p,'gift',0);rlEquipTo(p,'fox',g);p.st.tut='done';p.clr.g1=p.clr.g1||1;RLSC.q=[];RLSC.on=null;rlSceneDraw();rlVisit(p,'g0');rlVisit(p,'g1');rlSave(s.id);rlUI().v='world';render()},
  rlScNext(){const c=RLSC.on;if(!c)return;if(c.talk&&c.i<c.talk.length-1){c.i++;rlSceneDraw();if(rlRoadDrawn())rl3dPush();return}rlSceneEnd()},
  rlScOpt(d){const c=RLSC.on;if(!c||!c.opts)return;const f=c.opts[+d.v][1];rlSceneEnd();f()},
  rlFirst(){const p=P_(),st=rlSt(p);if(st.tut!==1)return;const out=rlFirstTen(p);st.tut=2;rlSceneEnd();
    rlPull(out,()=>{rlScene({card:1,t:'Your first team',heroes:p.team.slice(),d:'The others wait in your Champions menu.'});rlScene('pick2');rlSceneShow();rl3dPush()})},
  rlGive(d){const c=RLSC.on,p=P_();if(!c)return;if(c.ask==='charm'){rlEquipTo(p,d.v,rlPickGear(p,'gift',0));rlSceneEnd();return}
    if(c.pick&&c.g){if(d.v)rlEquipTo(p,d.v,c.g);rlSceneEnd()}},
  rlPickR(d){const c=RLSC.on,p=P_(),st=rlSt(p);if(!c||!c.pick||!st.pick||c.g)return;c.g=rlPickGear(p,st.pick.k,+d.v);st.pick=(st.picks||[]).shift()||null;rlSave(ui.sId);rlSceneDraw()},
  rlScAns(d){const c=RLSC.on;if(!c||!c.q||c.a!=null)return;c.a=+d.v;const ok=c.q.choices[c.a]===c.q.answer;RLSC.el.querySelectorAll('.choice').forEach((b,i)=>{b.disabled=true;if(c.q.choices[i]===c.q.answer)b.classList.add('right');else if(i===c.a)b.classList.add('wrong')});setTimeout(()=>{if(RLSC.on===c)rlSceneEnd(ok)},ok?700:1500)},
  rlCampIn(d){const p=P_(),C=RL_CAMPS[d.v],st=rlCampSt(p,d.v),c=rlCfg();if(!C)return;
    if(!st.paid){const cost=rlTut(p)?0:C.cost;const raid=p.clr[d.v]&&rlRetaken(p)===d.v;if(p.clr[d.v]&&!raid&&!st.wild)return;if(c.energy&&rlEnergy(p)<cost){toast(`Not enough energy. It refills 1 every ${c.energyMin} minutes.`);return}if(c.energy)p.energy-=cost;st.paid=1;if(raid){st.re=1;delete st.wild}rlSave(ui.sId)}
    if(rl3dOn()&&document.getElementById('rl3d')){rlUI().node=null;rl3dPush();rl3dPanel();rl3dSay('The gate is open. Look before you walk in.');try{RL3.f.focus()}catch(e){}}
    else{const left=rlPackLeft(p,d.v);if(left.length)rlCampFight(d.v,[left[0]],'face');else rlCampWon(d.v,1)}},
  rlCampChest(d){rlCampChest(d.v);render()},
  rlMazeIn(d){const p=P_(),M=RL_MAZE[d.v],z=rlMazeSt(p,d.v),c=rlCfg(),R=rlUI();if(!M||!(rlSt(p).flags[M.key||'key']||p.clr[d.v]))return;
    if(!z.paid){if(c.energy&&rlEnergy(p)<M.cost){toast(`Not enough energy. It refills 1 every ${c.energyMin} minutes.`);return}if(c.energy)p.energy-=M.cost;z.paid=1;if(p.clr[d.v])z.tier=rlFloor(p,d.v);rlSave(ui.sId)}
    if(rl3dOn()&&document.getElementById('rl3d')){R.node=null;RL3.cmd={k:'maze',id:d.v,at:rlMazeAt(d.v,z)};rl3dPush();rl3dPanel();try{RL3.f.focus()}catch(e){}}
    else{const nx=Object.keys(M.packs).find(k=>!z.k[k]);rlMazeFight(d.v,nx,'face')}},
  rlTutGo(){const p=P_(),N=rlNext(p),t=rlTut(p);if(t&&t<5){rlTouch(N.at);return}if(rlUI().v==='map'){REALM_ACTIONS.rlMapShow({v:N.at});return}rlUI().v='world';
    // on a phone the place's card would lie over the goal box, which leads there anyway
    if(innerWidth>700)rlUI().node=N.at;render()},
});
// A choice counts only once the student has seen it: the second half of a double click, or of a quick double tap, on the button that brought it does nothing
addEventListener('click',e=>{const b=RLSC.el&&RLSC.el.contains(e.target)&&e.target.closest('[data-a="rlGive"],[data-a="rlPickR"],[data-a="rlScOpt"],[data-a="rlScAns"],[data-a="rlFirst"]');
  if(b&&e.detail&&performance.now()-RLSC.at<(e.detail>1?700:e.pointerType==='touch'?350:0)){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('keydown',e=>{if(!RLSC.on||!RLSC.el||RLSC.el.style.display==='none')return;if(e.key==='Enter'&&document.activeElement&&RLSC.el.contains(document.activeElement))return;
  if(e.key==='Enter'){const b=RLSC.el.querySelector('[data-a="rlScNext"]');if(b){e.preventDefault();REALM_ACTIONS.rlScNext()}}},true);

/* ---------- screens ---------- */
rlStartView=function(s,p){return`<div class="rl rl-start"><div class="rl-hero-intro"><p class="rl-kicker">The Realm of Orcutt</p><h2>The words are disappearing</h2><p class="rl-fade" aria-hidden="true">${'Once there was a meadow that remembered every name'.split(' ').map((w,i)=>`<span style="animation-delay:${(i*37%10)*.35}s">${w}</span>`).join(' ')}</p><p class="muted">A blankness is wiping the stories of the Realm. You are a Keeper: when you read a champion’s name, they come back.</p><div class="row" style="justify-content:center"><button class="btn pri" data-a="rlBegin">Begin your story</button>${rlCfg().tutSkip?'<button class="btn" data-a="rlTutSkip">Skip the tutorial</button>':''}</div></div></div>`};
const _rlNodePanel=rlNodePanel;
const rlPanelWrap=(n,kind,body)=>`<div class="rl-npanel"><div class="row" style="justify-content:space-between"><span class="rl-ntype">${kind}</span><button class="btn sm" data-a="rlNodeClose" aria-label="Close">✕</button></div><h3>${esc(n.n)}</h3>${body}</div>`;
const rlFoes=(list,reg)=>`<div class="rl-foes">${[...new Map(list.map(m=>[m[0]+m[1]+(m[2]||''),m])).values()].slice(0,5).map(m=>rlFoe(m[0],m[1],reg,false,m[2])).join('')}</div>`;
rlNodePanel=function(s,p,n){const t=rlTut(p),three=rl3dOn()&&!!document.getElementById('rl3d');
  if(p.pos!==n.id||!rlNodeOpen(p,n.id))return _rlNodePanel(s,p,n);
  if(t&&t<5)return'';
  const c=rlCfg(),en=rlEnergy(p);
  if(rlIsCamp(n.id)){const Q=RL_CAMPS[n.id],st=rlCampSt(p,n.id),left=rlPackLeft(p,n.id),kind=n.t==='elite'?'Stronghold':'Monster camp',re=rlRetaken(p)===n.id;
    if(!rlCampOpen(p,n.id)&&!re)return rlPanelWrap(n,'Rest stop',`<p class="good">✓ Cleared</p>${!rlCampHas(p,n.id)?'':three?'<p>The chest is still closed.</p>':`<button class="btn pri" data-a="rlCampChest" data-v="${n.id}">Open the chest${rlKeyF()}</button>`}`);
    const cost=t?0:Q.cost;
    const lv=rlCampLv(p,n.id),won=Q.packs.length-left.length;
    return rlPanelWrap(n,`${kind} · Level ${lv}`,`<p>${re||st.re||st.wild?'Monsters are back.':esc(Q.goal)+'.'}${rlGoal(p,n.id)?` <b>${esc(rlGoal(p,n.id).n)}.</b>`:''}</p>${rlFoes([...left.filter(i=>Q.packs[i].cap).map(i=>[...Q.packs[i].m[0],Q.packs[i].cap]),...left.flatMap(i=>Q.packs[i].m.slice(Q.packs[i].cap?1:0))],n.reg)}<div class="rl-lns">${rlLine('','Packs beaten',`${won}/${Q.packs.length}`,{pct:won/Q.packs.length})}</div>
     <p class="muted">${rlGoalTip(p,n.id)||(Q.barrels?'Kick a fire barrel into a pack.':Q.lamps?'Light the lamps before you fight.':Q.beams?'Stay out of the light.':Q.tower?'Stay out of the lookout’s sight.':'Attack from behind to go first.')}</p>
     ${st.paid?(three?'<p class="good">You can open the gate any time.</p>':`<button class="btn pri" data-a="rlCampIn" data-v="${n.id}">${left.length?'Fight the next pack':'Open the cage'}</button>`):`<button class="btn pri" data-a="rlCampIn" data-v="${n.id}" ${c.energy&&en<cost?'disabled':''}>Enter${rlKeyF()}${cost?` · ${RL_ICON.energy}${cost}`:''}</button>`}`)}
  if(RL_MAZE[n.id]){const M=RL_MAZE[n.id],z=rlMazeSt(p,n.id),key=rlSt(p).flags[M.key||'key']||p.clr[n.id];
    if(!key)return rlPanelWrap(n,'Locked',`<div class="rl-lns">${rlLine('<i>🔑</i>',M.locked||'Captain Briar, Bramble Thicket','')}</div>`);
    const again=p.clr[n.id]&&!z.paid,beaten=Object.keys(z.k).length,fl=again?rlFloor(p,n.id):z.tier;
    const all=Object.keys(M.packs).length;
    return rlPanelWrap(n,`Labyrinth${fl!=null&&!again?' · '+RL_DUNGEON_TIERS[fl].n:''} · Level ${fl!=null?Math.max(RL_DUNGEON_TIERS[fl].lv,M.lv||6):(M.lv||6)+rlUp(p,n.id[0])}`,`${again?`<div class="rl-tiers">${RL_DUNGEON_TIERS.map((q,i)=>{const ok=rlFloorOpen(p,n.id,i);return`<button class="pill" data-a="rlTier" data-v="${i}" aria-pressed="${fl===i}" ${ok?'':'disabled'}>${q.n}</button>`}).join('')}</div>`:''}<div class="rl-lns">${rlLine('','Packs beaten',`${z.paid?beaten:0}/${all}`,{pct:z.paid?beaten/all:0})}</div><p class="muted">Health carries over. Campfires heal.</p>
     <button class="btn pri" data-a="rlMazeIn" data-v="${n.id}" ${!z.paid&&c.energy&&en<M.cost?'disabled':''}>${z.paid?`Go back in${rlKeyF()}`:`Enter${rlKeyF()} · ${RL_ICON.energy}${M.cost}`}</button>`)}
  let h=_rlNodePanel(s,p,n);
  if(n.id==='g8'&&!p.clr.g8)h=h.replace('<div class="rl-foes">',`<p>${rlSt(p).flags.axe?'Cut both roots first.':'Get the axe from Gale Hollow to cut his roots.'}</p><div class="rl-foes">`);
  if(RL_HINTS[n.id]&&!p.clr[n.id])h=h.replace('<div class="rl-foes">',`<p>${RL_HINTS[n.id](rlSt(p))}</p><div class="rl-foes">`);
  return h};
// flag, name, what it is for. The journal and the bag's Quest items page show the same list; every land adds its own
const RL_STORYITEMS=[['key','Key to Gale Hollow','Opens the labyrinth under Gale Hollow.'],['axe','Root-cutter axe','Cuts the roots that heal Thornback.'],['tools','Bram’s old tools','An axe, a pick and a basket, for gathering.'],['ch1','Lost chapter 1 of 7','A torn page from the missing book.']];
const rlWhere=at=>RL_N[at]?RL_N[at].n:'Orcutt Village';
/* THE JOURNAL. Data: the next step (rlNext), the side quests that are open (RL_SIDE), the day's three (rlDailies), what the story gave (RL_STORYITEMS), the records.
   Actions: rlTutGo (go to the next step), rlFollow (a side quest, or back to the main story), rlMapShow (a camp taken back), rlClaim and rlClaimD (a reward). */
const rlStoryPic=k=>{const f=RL_STORYPIC[k]||(k.startsWith('page')?'lostpage':'');return f?`<img data-it="q|${k}" src="art/items/${f}.webp" alt="">`:rlMenuIcon(RL_MENUS.summon.i)};   // a thing without a picture of its own gets the drawn star
// what the story gave, sorted: the keys land by land, the things, the pages with their chapters in order. Only groups that hold something
const rlStorySort=L=>[['Keys',L.filter(x=>x[0].startsWith('key'))],['Story items',L.filter(x=>!/^(key|ch\d|page)/.test(x[0]))],['Lost chapters',[...L.filter(x=>/^ch\d/.test(x[0])),...L.filter(x=>x[0].startsWith('page'))]]].filter(g=>g[1].length);
// who a quest is about: the person it names, else the boss, captain or monster at its place, else a key (a labyrinth) or a page
function rlQuestPic(o){const n=RL_N[o.at],Q=RL_CAMPS[o.at],by=t=>Object.keys(RL_CAST).map(k=>[t.search(new RegExp('\\b'+RL_CAST[k].n+'\\b')),k]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1])[0];
  const who=RL_CAST[o.talk]?o.talk:by(o.d)||o.all&&by(o.all.join(' ')),q=Q&&(Q.packs.find(x=>x.cap)||Q.packs[0]),m=q&&q.m[rlLead(q)];
  return`<div class="rl-qpic" aria-hidden="true">${who?rlCastSVG(who):n&&n.boss?rlMonSVG(n.boss[0],n.boss[1],true,{reg:n.reg}):m?rlMonSVG(m[0],m[1],false,{reg:n.reg,art:q.cap&&RL_CAP[q.cap]?.art}):`<img src="art/items/${n&&n.t==='dungeon'?RL_STORYPIC[(RL_MAZE[n.id]||{}).key||'key']:'lostpage'}.webp" alt="">`}</div>`}
function rlQuestView(s,p){const st=rlSt(p),N=rlNext(p),tut=rlTut(p),open=Object.keys(RL_SIDE).filter(k=>rlSideOpen(p,k)),on=open.filter(k=>rlQuestHas(st,k)).sort((a,b)=>(b===N.side)-(a===N.side)),side=open.filter(k=>!on.includes(k)&&k!==N.side),MS=!tut&&rlMainNow(st),re=rlRetaken(p),M=!tut&&!N.side&&rlMainNow(st);
  const items=RL_STORYITEMS.filter(x=>st.flags[x[0]]),SQ=N.side&&RL_SIDE[N.side],pay=(Q,more='')=>`<p class="rl-rws num">${rlRwRow(Object.fromEntries(Object.entries(Q.rw).filter(([k])=>k!=='xp'&&k!=='set')),Q.rw.xp)}${more}</p>`;
  const row=k=>{const Q=RL_SIDE[k],W=rlSideNow(p,k);return`<div class="rl-quest qp">${rlQuestPic({at:W.at,d:W.d,all:Q.d})}<div class="stack" style="gap:4px"><b>${esc(Q.n)}</b><span class="muted">${esc(W.d)}</span>${pay(Q)}</div>${k===N.side?'<span class="rl-qfol">Following</span>':`<button class="btn sm" data-a="rlFollow" data-v="${k}">${W.look&&!W.go?'Follow':RL_ARROW+' Go there'}</button>`}</div>`};
  // after the last boss the daily quests come first
  const over=st.main>=RL_MAIN.length,day=tut?'':rlDailyHTML(p);
  return`<div class="rl-qs${over?'':' day'}"><div><div class="panel rl-now">${rlQuestPic({...N,talk:M&&M.talk,all:SQ&&SQ.d})}<div><p class="rl-kicker">${SQ?'Side quest':'Next step'}</p><h2>${esc(N.n)}</h2><p>${esc(N.d)}</p>${M?pay(M,(M.pick?'<span>1 gear piece</span>':'')+(M.item?`<span>${esc(M.item)}</span>`:'')):SQ?pay(SQ):''}<div class="row">${N.wait||N.look&&!N.go?'':`<button class="btn pri" data-a="rlTutGo">${RL_ARROW} Go there</button>`}${SQ||N.side==='want'?'<button class="btn" data-a="rlFollow" data-v="">Main story</button>':''}</div></div></div>
   ${over?day:''}${on.length?`<div class="panel stack"><h3>Active quests</h3>${N.side!=='want'&&SQ&&MS?`<div class="rl-quest qp">${rlQuestPic({at:MS.node,d:MS.d,talk:MS.talk})}<div class="stack" style="gap:4px"><b>${esc(MS.n)}</b><span class="muted">Main story</span></div><button class="btn sm" data-a="rlFollow" data-v="">Follow</button></div>`:''}${on.map(row).join('')}</div>`:''}${side.length||re?`<div class="panel stack"><h3>${side.length?'New side quests':'More to do'}</h3>${side.map(row).join('')}${re?`<div class="rl-quest qp">${rlQuestPic({at:re,d:''})}<div class="stack" style="gap:4px"><b>Free ${esc(RL_N[re].n)} again</b>${pay({rw:{gold:1200,tomes:1}})}</div><button class="btn sm" data-a="rlMapShow" data-v="${re}">${RL_ARROW} Show it</button></div>`:''}</div>`:''}</div>
  <div>${over?'':day}${items.length?`<div class="panel stack">${rlStorySort(items).map(([n,L])=>`<h3>${n}</h3><div class="rl-sit">${L.map(x=>`<div>${rlStoryPic(x[0])}${esc(x[1])}</div>`).join('')}</div>`).join('')}</div>`:''}${tut?'':rlMoreQuests(p)}</div></div>${tut?'':rlRecordsHTML(p)}`}
/* ---------- the bridge to the 3D world ---------- */
const _rl3dData=rl3dData;
rl3dData=function(){const d=_rl3dData(),p=P_(),st=rlSt(p),N=rlNext(p),n=RL_N[N.at],t=rlTut(p);
  const at=N.xy||(n?[n.x,n.y]:RL_TUTP[N.at]),mon=m=>({id:m[0],el:m[1]});
  rlCampRefill(p);const camps={};for(const id in RL_CAMPS){const Q=RL_CAMPS[id],c=rlCampSt(p,id),open=rlCampOpen(p,id);
    camps[id]={r:Q.r,tower:Q.tower,barrels:Q.barrels,pools:Q.pools,beams:Q.beams,lamps:Q.lamps,hush:Q.hush,heat:Q.heat,white:Q.white,gust:Q.gust,slides:Q.slides,wheels:Q.wheels,voids:Q.voids,goal:Q.goal,task:open?rlGoalView(p,id):null,who:rlFolk(Q.who),open,paid:!!c.paid,done:!open,wild:!!c.wild,chest:rlCampHas(p,id),packs:Q.packs.map((q,i)=>({n:q.n,lead:rlLead(q),at:q.at,face:q.face,cap:q.cap,nap:q.nap,gone:!open||!!c.k[i],walk:(RL_CAMPWALK[id]||{})[i],m:q.m.map((m,j)=>mon(m,q.cap&&!j?'e':''))}))}}
  const re=rlRetaken(p);for(const n of d.nodes){n.now=rlNodeLv(p,n);if(rlIsCamp(n.id)&&n.clr&&rlCampOpen(p,n.id))n.back=n.id===re}   // the signs and the map: how strong the monsters are, and where they stand again
  const mazes={};for(const id in RL_MAZE){const M=RL_MAZE[id],z=rlMazeSt(p,id);mazes[id]={n:M.n,enter:!!(rlSt(p).flags[M.key||'key']||p.clr[id])&&!rlDoorShut(p,id),drift:id==='t6'?RL_DRIFT:undefined,pages:id==='d6'?RL_PAGES:undefined,lakes:id==='s6'?RL_LAKES:undefined,ways:id==='s6'?RL_ICEWAYS:undefined,nine:id==='a9'?RL_NINE:undefined,nineSay:id==='a9'?RL_NINESAY:undefined,store:id==='a9'?RL_STORE:undefined,rooms:M.rooms,links:M.links,st:z,todo:M.todo&&!p.clr[id]?M.todo(z):'',verses:M.notes?M.notes(z):rlVerses(z.song),hp:p.team.map(h=>[crName(h,p.heroes[h].st),z.hp[h]==null?1:z.hp[h]]),packs:Object.fromEntries(Object.entries(M.packs).map(([k,q])=>[k,{n:q.n,sleep:!!q.sleep,walk:!!q.walk,boss:!!q.boss,lead:rlLead(q),m:q.m.map((m,j)=>mon(m,q.boss&&!j?'b':''))}]))}}
  d.story={next:{n:N.n,d:N.d,x:at[0],y:at[1],real:!!N.real},lv:rlTeamLv(p),calm:!!t,tut:t,spots:rlSpots(p),camps,mazes,npc:p.clr.g1?[...['miller'],...(p.clr.g2?['farmer']:[])].map(k=>({k,who:rlFolk(k),mark:k==='farmer'&&rlSideOpen(p,'fold')?'!':rlSignOf(p,{id:'free-'+k})})):[]};
  d.cmd=RL3.cmd||null;RL3.cmd=null;return d};
const _rl3dBridge=rl3dBridge;
rl3dBridge=function(){_rl3dBridge();const W=window.__rlWorld,near=W.near,wild=W.wild;
  Object.assign(W,{near(id){const p=P_();if(p&&id&&rlTut(p)&&rlTut(p)<5)return;near(id)},wild(o){const p=P_();return p&&rlTut(p)?{ok:false,msg:''}:wild(o)},
    touch:rlTouch,campFight:rlCampFight,campWon:rlCampWon,campGoal:rlCampGoal,campChest:rlCampChest,mazeFight:rlMazeFight,mazeDo:rlMazeDo,
    mazeOut(id){rlUI().node=null;rlSave(ui.sId)}})};
const _rlMount=rlMount;
rlMount=function(){_rlMount();rlSceneShow()};
// before a fight in the tutorial the strong skills stay closed, so the first fight is only about the basic attack
const _rlBattle=rlBattle;
rlBattle=function(a,w,o){const B=_rlBattle(a,w,o);if(o&&o.noSkills)B.side[0].forEach(u=>{u.cds=[0,99,99]});return B};
const _rlbPanel=rlbPanel;
rlbPanel=function(){_rlbPanel();const b=rlUI().b;if(!b||b.res||b.math)return;const h=document.getElementById('rlb-hint'),t=b.ctx.tut;
  if(t&&h){h.innerHTML=b.pick!=null?'<b>Now tap the slime.</b>':t===2?'<b>Tap your attack below.</b>':rlbCombo()?b.B.combo?'<b>Pick a skill. Each one costs 1 point.</b>':'<b>Pick a skill. A right answer fills your 5 points.</b>':'<b>Try the skill marked ⚡ Question.</b>';document.querySelectorAll('.rlb-sk').forEach((el,i)=>{if(t===2&&i)el.querySelector('.st').textContent='Later'})}
  else if(h&&RL_HINTS['fight_'+b.ctx.node]&&b.pick!=null&&RL_HINTS['fight_'+b.ctx.node](b.B))h.textContent=RL_HINTS['fight_'+b.ctx.node](b.B);
  else if(h&&b.ctx.node==='g8'&&b.pick!=null&&b.B.side[1].some(u=>u.inert&&u.alive))h.textContent='Cut the roots first. They heal Thornback every turn.'};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rl-scene{position:fixed;inset:0;z-index:2147481000;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;padding:16px;background:rgba(8,6,16,.55);width:auto;max-width:none;max-height:none;border:0;border-radius:0;box-shadow:none;overflow:auto;color:#f4efe7;transform:none;animation:none}
.rl-scene.low{place-items:end center;background:linear-gradient(transparent 30%,rgba(8,6,16,.75))}
.rl-say{display:flex;gap:16px;align-items:flex-end;width:min(860px,100%)}
.rl-face{flex:0 0 132px;height:150px;overflow:hidden}.rl-face svg{width:100%;height:100%}.rl-face .rl-mon{border-radius:12px}
.rl-words{flex:1;min-width:0;background:#1b1726;border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:16px 18px;box-shadow:0 20px 50px -20px #000}
.rl-line{font-size:19px;line-height:1.45;margin:4px 0 12px}
.rl-saynext{justify-content:space-between}
.rl-card{background:#1b1726;border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:22px;width:min(700px,100%);text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center}
.rl-card h3{margin:0;font-size:22px}.rl-card .choices{width:100%}
.rl-tell{margin:0;font-size:16px;line-height:1.45;text-wrap:balance;white-space:pre-line}
.rl-pics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%}.rl-pics figure{margin:0}.rl-pics img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px;border:4px solid #efe3c4;box-sizing:border-box}.rl-pics figcaption{margin-top:4px;font-size:14px}
@media(max-width:560px){.rl-pics{grid-template-columns:minmax(0,230px);justify-content:center;gap:8px}}
/* on a phone the rewards stand three in a row, so the button below them is always in sight */
/* four rewards on a phone: two by two */
@media(max-width:560px) and (min-height:501px){.rl-card .rl-ritems:has(>:nth-child(4):last-child){width:224px;align-self:center}.rl-card .rl-ritems:has(>:nth-child(4):last-child)>.rl-ritem{width:calc(50% - 4px)}}
@media(max-height:500px){.rl-card .rl-ritems:has(>:nth-child(4):last-child){max-width:370px}}
/* a short upright phone: Continue stays in sight */
@media(max-width:560px) and (min-height:501px) and (max-height:700px){.rl-card{padding:14px;gap:8px}.rl-card .rl-item{padding:8px 16px}.rl-card .rl-item img{width:72px;height:72px}}
.rl-item{display:flex;flex-direction:column;align-items:center;gap:6px;margin:0;padding:12px 20px;border-radius:10px;background:rgba(255,214,10,.12);border:1px solid rgba(255,214,10,.5);font-weight:700}.rl-item img{display:block;width:112px;height:112px;object-fit:contain}.rl-item .rlm-i{width:64px;height:64px;color:#ffd23f}
.rl-stones{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:10px 14px;border-radius:12px;background:rgba(255,214,10,.1);border:1px solid rgba(255,214,10,.45)}.rl-stones img{width:52px;height:52px}.rl-stones b.num{font-size:28px;color:#ffd60a}.rl-stones p{margin:0;flex:1 1 170px;font-size:16px;line-height:1.35}
.rl-trio{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px;width:100%;margin:4px 0}
.rl-tri{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:inherit;font:inherit;font-size:14px}
button.rl-tri{cursor:pointer}button.rl-tri:hover,button.rl-tri:focus-visible{border-color:#ffd60a;background:rgba(255,255,255,.1)}
.rl-tri .rl-pframe{width:min(120px,100%)}.rl-tri.small .rl-pframe{width:72px}.rl-tri .btn{margin-top:auto}
.rl-fade{font-family:var(--display);font-size:clamp(20px,3.4vw,30px);line-height:1.5;max-width:34ch;margin:18px auto;text-wrap:balance}.rl-fade~.row{margin-top:18px}
.rl-fade span{animation:rlFadeW 5s ease-in-out infinite alternate}@keyframes rlFadeW{0%,35%{opacity:1}100%{opacity:.06}}
.rl-now{border-color:rgba(255,214,10,.45)}.rl-now h2{margin:0}
.rl-nextbar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px;margin-bottom:10px;border-radius:12px;background:rgba(255,214,10,.1);border:1px solid rgba(255,214,10,.35)}
@media(max-width:600px){.rl-face{flex-basis:76px;height:92px}.rl-say{gap:8px}.rl-line{font-size:17px}.rl-words{padding:12px 14px}.rl-trio{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.rl-trio:has(>:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}.rl-say:has(.rl-trio){flex-direction:column;align-items:stretch}.rl-say:has(.rl-trio) .rl-face{flex:0 0 70px;height:70px;width:76px;align-self:flex-end;margin-right:12px}.rl-tri{font-size:12px;padding:6px}.rl-tri .btn{padding:6px 8px;font-size:12px}}
@media(max-height:500px){.rl-face{flex-basis:80px;height:90px}.rl-line{font-size:16px;margin:2px 0 8px}.rl-tri .rl-pframe{width:56px}.rl-tri .muted{display:none}.rl-card{padding:12px;gap:8px}.rl-item{flex-direction:row;gap:12px;padding:4px 16px 4px 10px;text-align:left}.rl-item img{width:52px;height:52px}.rl-item .rlm-i{width:48px;height:48px}.rl-many{display:grid;grid-template-columns:1fr 1fr;gap:6px}.rl-many .btn{min-height:36px;padding:6px 10px;font-size:12px;line-height:1.3;text-transform:none;letter-spacing:0}
  /* a phone held sideways: the sum at the left with the whiteboard under it, all answers at the right */
  .rl-card:has(>.choices){display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;gap:8px 12px;align-items:stretch;width:min(780px,100%)}.rl-card:has(>.choices)>.rl-kicker{grid-column:1/-1;margin:0}
  .rl-card>.q{align-content:center;padding:10px;font-size:26px}.rl-card>.q small{margin-bottom:4px}.rl-card>.choices{grid-area:2/2/4/3;align-content:stretch;grid-auto-rows:1fr;min-height:180px;width:auto}.rl-card>.choices .choice{padding:8px;font-size:22px}.rl-card rl-pad{--ph:120px}.rl-card .pad-bar{gap:5px}.rl-card rl-pad button{padding:0 9px}.rl-card rl-pad .pad-ink{flex:none;width:32px;padding:0}
  /* many answers to pick from (the book stands): two beside each other */
  .rl-scene.low{padding:10px}.rl-words>.row:has(>:nth-child(5)){display:grid;grid-template-columns:1fr 1fr;align-items:stretch;gap:6px}.rl-words>.row:has(>:nth-child(5))>.btn{padding:6px 10px;font-size:12px;line-height:1.2;white-space:normal}.rl-words>.row:has(>:nth-child(5))>:last-child:nth-child(odd){grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){.rl-fade span{animation:none}}
`;document.head.appendChild(st)})();
