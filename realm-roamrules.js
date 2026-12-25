/* ================================================================
   ROAMING BOSS, the rules: a boss out in the open world that the whole
   class fights together, each student as themselves.
   No page, no pictures: only who is in, what the boss does next, and who
   gets what. It runs wherever the fight is kept: in the live server for a
   class, or in the page for a mock.
   Where it walks comes from the clock alone (roamAt), so every page and the server agree without telling each other.
   At most one of them is out at a time, and never for good: when, and which one, says visitAt, also from the clock.
     new Roam({now, tell(id,msg), where(id), rnd, out(t)})   now: milliseconds, the time of day   where: {x,z} of a student, or null   out: its visit at that time, or null while it isn't on the map
     say(id, msg)   a student did something          leave(id, broke)   they are gone (broke: their line did, so they may be back)      meet(id, key)   they are back, on a new connection
     tick()         several times a second
   Every message carries k: 'rb' for Boulderback, 'rb:' and the land for the others (tagOf).  From students:  a:'in' {n: name, p: gear, 0 to 1}   a:'out'
     a:'ans' {ok, q: how much of the quick time was left, 0 to 1}   a:'hurt'   a:'get' {i: shard}
   To students:  e:'s' the whole state {on: 'roam', 'fight', 'beaten', 'gone' (it walked off after a lost fight and is back in a moment) or 'off' (not on the map)}   e:'hit'   e:'move' what the boss is about to do   e:'down' a student was knocked over {ms: how long, life: hearts left, out: it was the last one}
     e:'hit' with id 'npc0' to 'npc4': a villager's
     e:'shard' / 'got'   e:'stone' {on}   e:'end' the scores and the gold
     (ago: ms since the end, for a student who wasn't connected then)
   Its health, and what cracks its test, go by how many are fighting right now: nobody has to do the share of those who left, or who only stand there (RB.idle).
   Fair for new students: what counts is their own right answers. Gear adds at most RB.gear.
   ================================================================ */
export const RB={rest:20*60e3,shy:45e3,hp:1500,time:300e3,join:16,far:48,hit:100,quick:.5,streak:.1,most:.5,gear:.25,shard:.5,weak:2,weakFor:8000,stoneFor:30e3,need:2,downFor:3400,again:700,idle:40e3,alone:20e3,hold:75e3,wrong:[4000,8000,12000],
  hearts:3,heal:3,outFor:8000,fee:.1,feeMost:.3,
  enough:3,gold:{base:600,share:900,top:300,lost:.5},speed:9,reach:22};
// idle: so long (ms) without an answer, and a student no longer counts until the next one. A question gives 30 s at most.
// hearts: a blow of the boss costs one and the streak (Albert, Dec 25, 2026: "boss fights should have a penalty for getting hit by a boss skill"). heal: so many right answers in a row bring one back.
// With none left the student is knocked out for outFor (ms) instead of downFor, then has all of them again; each time costs fee of their own gold, at most feeMost. Nobody else pays for it
// alone: so long he waits when nobody is left. hold: and so long when a line broke, because a whole class can lose the wifi at once
/* Villagers come along while few students fight a boss (Albert, Dec 22, 2026: "3-5 total. if there are at least 5 players present, no
   villagers join in. I want their damage to be almost non existent"). of: how many come for n students in the fight. Together they
   take hit off its health every so often (ms), when one right answer takes RB.hit or more. They never crack its test, never give
   the last blow, and count nowhere: not in its health, not in the scores, not for gold. What is seen of them: realm-helpers.js */
// They stay until the boss falls or walks off: students who only stand there still have them (crew)
export const HELP={of:n=>n<1||n>4?0:Math.max(3,6-n),hit:1,every:3000,first:9000};
const {min,max,round,hypot,cos,sin}=Math,cut=(v,a,b)=>min(b,max(a,+v||0));
/* The bosses. stops: the meadows, in the order it visits them: at [x, z, how far the fight goes and no monster lives, and, if farther, how far nothing grows, so that a flyer stays in view], stay: how long (ms), way: the corners on the walk to the next.
   The meadows were checked for camps, places and houses, and the ways for walls, houses, stones and chests within 5 m. n: its name; the part before the comma is the short one.
   One boss in each land, under the land's letter. fly: it goes from meadow to meadow in the air, that high, so nothing has to make way. rb: what differs for it from RB. moves: what it does, calm: what it does during the class test (its skin of stone, or test: the words and the color for another. lit: answers count only in one of that many circles of light. each: how many one student can give before the rest may help. burst: what happens when it fails)
   id: its model (ENEMY in realm3d.html), tall: how tall that is (5 m without it). clips: a move's animation: its name, when in it the blow lands (s), and what follows: a pose to hold while the move lasts, or how it leaps or slides */
export const ROAMERS={
 g:{n:'Boulderback, the Wandering Mountain',id:'golem',el:'nature',size:1.2,reg:'g',rb:{outFor:6000,fee:.05,feeMost:.15},moves:['slam','rain','ring','step'],calm:['ring','rain'],stops:[
  {at:[-132,108,18],stay:240e3,way:[[-120,110],[-104,111]]},{at:[-92,108,17],stay:240e3,way:[[-80,110],[-70,115],[-62,115.5]]},{at:[-44,134,14],stay:240e3,way:[[-62,115.5],[-70,115],[-80,112],[-104,112],[-120,110]]}]},
 e:{n:'Cinderwing, the Ash Drake',id:'cinderwing',size:1,el:'fire',reg:'e',tall:5.4,clips:{breath:['breath',.94],charge:['charge',2],embers:['embers',1.1]},moves:['breath','charge','embers'],calm:['embers','breath'],
  rb:{gold:{base:900,share:1350,top:450,lost:.5},hp:1700,outFor:6000,fee:.05,feeMost:.15},test:{on:'White hot! {n} more right answers to cool it down',off:'It is cooling off! Double damage for {s} s',hit:'Hiss!',burst:1,skin:['#ffd9a0',1.1]},stops:[
  {at:[101,142,13],stay:240e3,way:[[109,148],[127,148],[133,142]]},{at:[151,142,11],stay:240e3,way:[[167,138],[171,134]]},{at:[177,122,11],stay:240e3,way:[[171,134],[167,138],[131,144],[127,148],[107,148]]}]},
 t:{n:'Reefback, the Walking Shoal',id:'reefback',size:1,el:'water',reg:'t',clips:{claw:['claw',.95],tide:['tide',1.2],spout:['spout',1]},moves:['claw','tide','spout'],calm:['spout','claw'],
  rb:{gold:{base:900,share:1350,top:450,lost:.5},hp:1700},test:{on:'Shut in its shell! {n} more right answers to pry it open',off:'It is wide open! Double damage for {s} s',hit:'Crack!',skin:['#3f8fb0',.3]},stops:[
  {at:[-178,-26,16],stay:240e3,way:[[-166,-36],[-154,-48]]},{at:[-154.4,-49.6,15.7],stay:240e3,way:[[-128,-52],[-124,-56],[-104,-62]]},{at:[-94,-62,14],stay:240e3,way:[[-118,-60],[-126,-54],[-130,-50],[-158,-40]]}]},
 l:{n:'Solstice, the Dawn Owl',id:'solstice',size:1,el:'light',reg:'l',tall:5.4,clips:{rays:['rays',1,'shine'],dive:['dive',1.3],plumes:['plumes',.9]},fly:7,moves:['rays','dive','plumes'],calm:['plumes','rays'],
  rb:{gold:{base:1200,share:1800,top:600,lost:.5},hp:1900,time:320e3},test:{on:'It is out of reach! Stand in the light: {n} more right answers to bring it down',off:'It is down! Double damage for {s} s',hit:'Light!',skin:['#ffe9a8',.4],lit:3,up:2.6},stops:[
  {at:[144,-112,12,14],stay:240e3,way:[[130,-104]]},{at:[118,-96,10,14],stay:240e3,way:[[106,-85]]},{at:[90,-76,10,14],stay:240e3,way:[[117,-93]]}]},
 d:{n:'Blotmaw, the Great Spill',id:'blotmaw',size:1,el:'dark',reg:'d',clips:{spill:['spill',.95],jet:['jet',.7],dark:['dark',2.55]},moves:['spill','jet','dark'],calm:['jet','spill'],
  rb:{gold:{base:1200,share:1800,top:600,lost:.5},hp:1900,time:320e3},test:{on:'It sank into its ink! {n} more right answers to pull it out',off:'It is out of the ink! Double damage for {s} s',hit:'Ink!',skin:['#2a1c6e',.1],sink:1.6},stops:[
  {at:[-52,-123,14],stay:240e3,way:[[-80,-145],[-94,-145],[-110,-129],[-108,-103]]},{at:[-104,-97,14],stay:240e3,way:[[-110,-117],[-108,-131]]},{at:[-86,-153,13],stay:240e3,way:[]}]},
 s:{n:'Stillwinter, the Pale Wolf',id:'stillwinter',size:1,el:'water',reg:'s',tall:5.2,clips:{pounce:['crouch',1.4,'leap'],slide:['crouch',1.4,'slide'],freeze:['howl',2]},moves:['pounce','slide','freeze'],calm:['freeze','pounce'],
  rb:{gold:{base:1500,share:2250,top:750,lost:.5},hp:2100,time:330e3},test:{on:'Ice armor! {n} more right answers to crack it',off:'The ice is off! Double damage for {s} s',hit:'Crack!',skin:['#a9d8f4',.45]},stops:[
  {at:[56,-232,14],stay:300e3,way:[[48,-244],[44.7,-248.6],[40.3,-252.7],[30,-250],[26,-246]]},{at:[18,-236,12],stay:300e3,way:[[26,-246],[32,-252.4],[42.7,-250.7],[46.6,-246.5],[50,-242]]}]},
 a:{n:'The Overdue Dragon',id:'overdue',size:1,el:'light',reg:'a',tall:6,clips:{books:['books',.8],dive:['dive',1.3]},fly:9,moves:['books','dive','ring'],calm:['books','ring'],
  rb:{gold:{base:2000,share:3000,top:1000,lost:.5},hp:2300,time:340e3},test:{on:'Overdue books! {n} more right answers to return them',off:'All returned! Double damage for {s} s',hit:'Returned!',skin:['#ffe2a0',.35],each:2},stops:[
  {at:[39,-57,9,15],stay:240e3,way:[]},{at:[-31,-15,9,15],stay:240e3,way:[]},{at:[-35,-73,9,15],stay:240e3,way:[]}]}};
export const tagOf=b=>b.reg==='g'?'rb':'rb:'+b.reg,ofTag=k=>k==='rb'?'g':typeof k==='string'&&k.startsWith('rb:')&&Object.hasOwn(ROAMERS,k.slice(3))?k.slice(3):'';
// the lane it walks, as pieces [x, z, x, z]: nothing grows within LANE of it (realm3d.html), so its arms never go through a tree
export const LANE=5.5,lanes=b=>b.fly?[]:b.stops.flatMap((s,i)=>{const P=[s.at,...s.way,b.stops[(i+1)%b.stops.length].at];return P.slice(1).map((q,k)=>[P[k][0],P[k][1],q[0],q[1]])});
const STROLL=1.3,MARCH=2,FIGHT_IN=6;
/* ---------- when one is out ----------
   Albert, Dec 25, 2026: "If I dont summon a boss, I want the game to choose one to spawn every 3 hours, with it also despawning on its own. They should
   never be persistent and they should never be more than 1 on the map at a time". So every 3 hours (every) one comes for a while (stay), each land's once
   before any comes again. One the teacher summons takes the place of whichever is out (that one leaves at once), and the game's own next one only comes when nobody was summoned
   in the 3 hours before it. A fight that is on always goes on to its end. lead: so long before its time a summoned one is announced, and so long before
   the end no fight begins any more */
export const VISIT={every:3*3600e3,stay:30*60e3,lead:10e3};
const LANDS=Object.keys(ROAMERS),bag=k=>{const L=[...LANDS];let h=(k*2654435761^0x5bd1e995)>>>0;for(let i=L.length;i-->1;){h=Math.imul(h^h>>>15,2246822519)>>>0;const j=h%(i+1);[L[i],L[j]]=[L[j],L[i]]}return L};
const turnOf=n=>{const k=Math.floor(n/LANDS.length),L=bag(k);if(L[0]===bag(k-1).at(-1))[L[0],L[1]]=[L[1],L[0]];return L[n-k*LANDS.length]};
// call: what the teacher summoned last, {r: the land, from: when it comes}, or null. Gives {r, from, until}, or null when no boss is out at time t
export function visitAt(t,call){if(call&&t>=call.from&&t<call.from+VISIT.stay)return{r:call.r,from:call.from,until:call.from+VISIT.stay};
  const n=Math.floor(t/VISIT.every),from=n*VISIT.every;return t>=from+VISIT.stay||call&&call.from>from-VISIT.every?null:{r:turnOf(n),from,until:from+VISIT.stay}}
// when the game sends its next one by itself
export function nextVisit(t,call){let from=(Math.floor(t/VISIT.every)+1)*VISIT.every;while(call&&call.from>from-VISIT.every)from+=VISIT.every;return from}
// everything it does while nobody fights it, as straight walks: [when it sets off, ms on the way, from, to, meadow or -1]
function plan(boss){if(boss.plan)return boss.plan;const L=[];let t=0;const go=(a,b,v,i,rest=0)=>{const ms=hypot(b[0]-a[0],b[1]-a[1])/v*1000;L.push([t,ms,a,b,i]);t+=ms+rest};
  boss.stops.forEach((s,i)=>{const[x,z]=s.at,to=boss.stops[(i+1)%boss.stops.length].at,end=t+s.stay;let a=[x,z],k=0;
    L.push([t,0,a,a,i]);t+=5000;while(t<end-14e3){const g=k*2.4+i,b=[x+cos(g)*4.5,z+sin(g)*4.5];go(a,b,STROLL,i,6000);a=b;k++}go(a,[x,z],STROLL,i,1500);
    a=[x,z];for(const b of[...s.way,[to[0],to[1]]]){go(a,b,MARCH,-1);a=b}});
  return boss.plan={L,all:t}}
// where it is at time t. meadow: which one it stands in, or -1 on the way. left: ms until it leaves the meadow or gets to one
export function roamAt(boss,t){const P=plan(boss),u=((t%P.all)+P.all)%P.all;let i=0,j=P.L.length-1;while(i<j){const m=(i+j+1)>>1;if(P.L[m][0]<=u)i=m;else j=m-1}
  const[t0,ms,a,b,m]=P.L[i],k=ms?cut((u-t0)/ms,0,1):1;let e=i+1;while(e<P.L.length&&(P.L[e][4]<0)===(m<0))e++;
  return{x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,a,b,walks:k<1,meadow:m,left:(e<P.L.length?P.L[e][0]:P.all)-u}}
/* ---------- the moves ----------
   Each gives the message for the pages: in: ms until it lands. long: ms until the boss can do the next thing, when that is later. leaves: where a shard may lie afterwards.
   Boulderback's are circles that something falls on (at) and rings to jump over (rings). The others are made of zones (haz), all measured from the moment the move is told:
     {s:'fan', x, z, a: which way, w: half its angle, r}      {s:'line', p: [x, z, x, z], w: half its width}      {s:'spot', x, z, r}
     {s:'wall', x, z, a: which way it goes, r: how far, v: m a second, gap: [middle, half its width]}      {s:'beam', x, z, a, n: how many, spin: radians a second, w, r}
     {s:'safe', x, z, r, at: [[x, z, r]], go: [x, z] a second}  everywhere but in the circles
   S: seconds until it is shown (0 when left out), T: seconds until it hurts, D: for how many seconds, look: what the page draws */
const r2=v=>round(v*100)/100,WARN=rage=>2900-rage*250,turnTo=(b,p)=>r2(Math.atan2(p.x-b.x,p.z-b.z));
// a point as far from the middle of the meadow as the boss may go
const keep=(f,x,z,out=f.home[2])=>{const[hx,hz]=f.home,o=hypot(x-hx,z-hz);return o>out?[hx+(x-hx)*out/o,hz+(z-hz)*out/o]:[x,z]};
const drops=(f,{S,b,rage},r,n,far)=>{const L=S.slice(0,8).map(p=>[r2(p.x),r2(p.z),r]);for(let i=0;i<n+rage*2;i++){const a=f.rnd()*6.283,q=4+f.rnd()*far;L.push([r2(b.x+cos(a)*q),r2(b.z+sin(a)*q),r])}return L};
const spots=(L,T,D,look)=>L.map(([x,z,r])=>({s:'spot',x,z,r,T,D,look}));
const dash=(f,{b,pick,rage},look,after)=>{const[hx,hz]=f.home,out=f.run,a=Math.atan2(pick.x-b.x,pick.z-b.z);let q=0;while(q<40&&hypot(b.x+sin(a)*(q+.5)-hx,b.z+cos(a)*(q+.5)-hz)<out)q+=.5;const T=2-rage*.1,x=b.x+sin(a)*q,z=b.z+cos(a)*q,p=[r2(b.x),r2(b.z),r2(x),r2(z)];
    f.to(x,z,13,T*1000);const g=f.go;return{go:{a:g.a,b:g.b,gone:-T*1000,ms:g.ms},haz:[{s:'line',p,w:2.7,T:r2(T),D:r2(g.ms/1000+.25),look},{s:'line',p,w:1.5,T:r2(T+g.ms/1000+.8),D:4.5+rage,look:after}],in:T*1000,long:T*1000+g.ms+600}};
export const MOVES={
  slam:(f,{pick,rage})=>{const c=[r2(pick.x),r2(pick.z),4.2];return{at:[c],in:WARN(rage),leaves:c}},
  rain:(f,c)=>{const at=drops(f,c,2.7,3,11);return{at,in:WARN(c.rage),leaves:at[at.length-1]}},
  ring:(f,{rage})=>{const n=rage>1?2:1;return{rings:n,in:1700,gap:1100,long:1700+(n-1)*1100+f.R.reach/f.R.speed*1000}},
  // it walks up to somebody and stamps
  step:(f,{b,pick})=>{const d=hypot(pick.x-b.x,pick.z-b.z)||1,k=max(0,d-3)/d,[x,z]=keep(f,b.x+(pick.x-b.x)*k,b.z+(pick.z-b.z)*k);f.to(x,z,2.6);const g=f.go;return{go:{a:g.a,b:g.b,gone:0,ms:g.ms},at:[[r2(x),r2(z),5.6]],in:max(2600,g.ms+1300)}},
  // fire over a wide fan. Behind it is the safe place
  breath:(f,{b,pick,rage})=>({haz:[{s:'fan',x:r2(b.x),z:r2(b.z),a:turnTo(b,pick),w:.62,r:17,T:r2(2.5-rage*.1),D:1.1,look:'fire'}],in:2500-rage*100,long:3600}),
  // it runs straight across the meadow, past the student it looked at, and the ground burns behind it
  charge:(f,c)=>dash(f,c,'run','burn'),
  slide:(f,c)=>dash(f,c,'slide','frost'),
  // embers come down and stay hot for a while
  embers:(f,c)=>{const L=drops(f,c,2.5,3,10);return{haz:spots(L,r2(WARN(c.rage)/1000),5,'burn'),in:WARN(c.rage),long:WARN(c.rage)+1200,leaves:L[L.length-1]}},
  // one claw through half a circle, and in rage the other one after it
  claw:(f,{b,pick,rage})=>{const a=turnTo(b,pick),T=2.35-rage*.15,h=(a,T)=>({s:'fan',x:r2(b.x),z:r2(b.z),a:r2(a),w:1.5,r:10.5,T:r2(T),D:.35,look:'claw'});return{haz:rage?[h(a,T),{...h(a+3.1416,T+1.9),S:r2(T-.6)}]:[h(a,T)],in:T*1000,long:(rage?T+1.9:T)*1000+500}},
  // a wave across the whole meadow with one gap in it, and in rage a second one from the side
  tide:(f,{rage})=>{const[x,z]=f.home,a=f.rnd()*6.283,h=(a,T)=>({s:'wall',x:r2(x),z:r2(z),a:r2(a),r:20,v:7.5,gap:[r2((f.rnd()-.5)*14),2.5-rage*.2],T,D:5.4,look:'wave'});const L=[h(a,2.6)];if(rage>1)L.push({...h(a+1.571,8.6),S:5.8});return{haz:L,in:2600,long:rage>1?14200:8200}},
  // water shoots up from its back and lands in circles, twice
  spout:(f,c)=>{const T=WARN(c.rage)/1000,A=drops(f,c,2.6,3,11),B=drops(f,{...c,S:[]},2.6,5,11);return{haz:[...spots(A,r2(T),.35,'splash'),...spots(B,r2(T+1.7),.35,'splash').map(h=>({...h,S:r2(T-.2)}))],in:T*1000,long:(T+1.7)*1000+400,leaves:A[A.length-1]}},
  // rays of light turn around it like a lighthouse's
  rays:(f,{b,pick,rage})=>{const n=rage>1?3:2,D=6+rage,way=f.rnd()<.5?-1:1;return{haz:[{s:'beam',x:r2(b.x),z:r2(b.z),a:r2(turnTo(b,pick)-way*.9),n,spin:way*(.4+rage*.05),w:.9,r:15,T:2.4,D,look:'beam'}],in:2400,long:2400+D*1000+300}},
  // it goes up and comes down on somebody
  dive:(f,{b,pick,rage})=>{const T=2.7-rage*.2,[x,z]=keep(f,pick.x,pick.z,f.run);f.to(x,z,1,(T-.9)*1000);const g=f.go;g.ms=900;g.up=7;return{go:{a:g.a,b:g.b,gone:-(T-.9)*1000,ms:900,up:7},haz:[{s:'spot',x:r2(x),z:r2(z),r:4.6,T:r2(T),D:.3,look:'land'}],in:T*1000,long:T*1000+600,leaves:[r2(x),r2(z)]}},
  // feathers fly out in straight rows
  plumes:(f,{b,pick,rage})=>{const n=3+rage,a=turnTo(b,pick),T=2.2-rage*.1;return{haz:Array.from({length:n},(_,i)=>{const q=a+(i-(n-1)/2)*.62;return{s:'line',p:[r2(b.x+sin(q)*1.5),r2(b.z+cos(q)*1.5),r2(b.x+sin(q)*17),r2(b.z+cos(q)*17)],w:1.05,T:r2(T),D:.4,look:'feather'}}),in:T*1000,long:T*1000+500}},
  // ink that stays
  spill:(f,c)=>{const L=drops(f,c,2.9,3,10);return{haz:spots(L,r2(WARN(c.rage)/1000),6.5,'ink'),in:WARN(c.rage),long:WARN(c.rage)+1300,leaves:L[L.length-1]}},
  // a straight jet of ink, in rage one more after it, each at another student
  jet:(f,{S,b,rage})=>{const L=[];for(let i=0;i<=rage;i++){const p=S[f.rnd()*S.length|0],q=turnTo(b,p)+(i?(f.rnd()-.5)*.5:0),T=1.9+i*1.3;L.push({s:'line',p:[r2(b.x+sin(q)*1.2),r2(b.z+cos(q)*1.2),r2(b.x+sin(q)*19),r2(b.z+cos(q)*19)],w:1.4,S:r2(i?T-1.6:0),T:r2(T),D:.45,look:'jet'})}return{haz:L,in:1900,long:1900+rage*1300+500}},
  // it gets dark everywhere but in one patch of light, and that one moves
  dark:(f,{S,rage})=>{const[hx,hz]=f.home,D=5.5+rage,mid=k=>S.reduce((a,p)=>a+p[k],0)/S.length,[x,z]=keep(f,mid('x')+(f.rnd()-.5)*7,mid('z')+(f.rnd()-.5)*7,6),a=Math.atan2(hx-x,hz-z)+(f.rnd()-.5),v=min(1.5,2*hypot(hx-x,hz-z)/D+.4);return{haz:[{s:'safe',x:r2(hx),z:r2(hz),r:24,at:[[r2(x),r2(z),4.2-rage*.3]],go:[r2(sin(a)*v),r2(cos(a)*v)],T:3.7,D,look:'dark'}],in:3700,long:3700+D*1000+300}},
  // three leaps in a row, each at somebody
  pounce:(f,{S,b,rage})=>{const hops=[],haz=[];let p=[b.x,b.z],T=2-rage*.1;for(let i=0;i<3;i++){const q=S[f.rnd()*S.length|0],[x,z]=keep(f,q.x+(i?(f.rnd()-.5)*3:0),q.z+(i?(f.rnd()-.5)*3:0),f.run);hops.push({a:p,b:[x,z],at:r2((T-.6)*1000),ms:600,up:3});haz.push({s:'spot',x:r2(x),z:r2(z),r:3.6,S:r2(i?T-1.7:0),T:r2(T),D:.3,look:'land'});p=[x,z];T+=1.5-rage*.1}
    const l=hops[2];f.go={a:l.a,b:l.b,t:f.now()+l.at,ms:600,hops:hops.map(h=>({...h,t:f.now()+h.at}))};return{hops,haz,in:haz[0].T*1000,long:haz[2].T*1000+600}},
  // the ground freezes. Only a few warm spots stay
  freeze:(f,{pick,rage})=>{const[hx,hz]=f.home,at=[],n=3-(rage>1);for(let i=0,k=f.rnd()*6.283;i<n;i++){const[x,z]=i?keep(f,hx+cos(k+i*2.1)*7,hz+sin(k+i*2.1)*7,8):keep(f,pick.x+cos(k)*5,pick.z+sin(k)*5,8);at.push([r2(x),r2(z),2.7])}const T=3.8-rage*.15;return{haz:[{s:'safe',x:r2(hx),z:r2(hz),r:24,at,T,D:1.3,look:'ice'}],in:T*1000,long:T*1000+1700}},
  // rows of books fly across, each with a gap, one after the other
  books:(f,{rage})=>{const[x,z]=f.home,a=f.rnd()*6.283,L=[];for(let i=0;i<=rage;i++){const T=2.6+i*2.9;L.push({s:'wall',x:r2(x),z:r2(z),a:r2(a+(i%2)*3.1416),r:16,v:8,gap:[r2((f.rnd()-.5)*12),2.4],S:i?r2(T-2.9):0,T:r2(T),D:4,look:'page'})}return{haz:L,in:2600,long:(2.6+rage*2.9+4)*1000+300}}
};
MOVES.step.can=(S,b,p)=>S.some(p=>hypot(p.x-b.x,p.z-b.z)<6)||hypot(p.x-b.x,p.z-b.z)>9;
MOVES.claw.can=(S,b)=>S.some(p=>hypot(p.x-b.x,p.z-b.z)<10);
MOVES.charge.can=MOVES.slide.can=(S,b,p)=>hypot(p.x-b.x,p.z-b.z)>3;
/* the red circles a zone is made of, [x, z, r], u seconds after it began to hurt. A fan, a line and a turning ray are rows of circles,
   and hurts() asks the same circles: what is red is exactly what hurts */
export function circles(h,u=0){
  if(h.s==='beam'){const L=[],a=h.a+h.spin*max(0,u),r=h.w*1.15;for(let i=0;i<h.n;i++)for(let d=1.6+r;d<=h.r-r+.01;d+=(h.r-2*r-1.6)/Math.ceil((h.r-2*r-1.6)/(r*1.7)))L.push([h.x+sin(a+i*2*Math.PI/h.n)*d,h.z+cos(a+i*2*Math.PI/h.n)*d,r]);return L}
  let L=ROWS.get(h);if(L)return L;L=[];
  if(h.s==='spot')L.push([h.x,h.z,h.r]);
  else if(h.s==='line'){const[a,b,c,e]=h.p,n=max(1,Math.ceil(hypot(c-a,e-b)/(h.w*1.7)));for(let i=0;i<=n;i++)L.push([a+(c-a)*i/n,b+(e-b)*i/n,h.w])}
  else if(h.s==='fan'){let q=h.r;while(q>1.6){const r=min(1.5+.09*q,q/2),d=q-r,w=max(0,h.w-Math.asin(min(1,r/d))),n=Math.ceil(2*w*d/(r*1.7));for(let i=0;i<=n;i++){const a=h.a+(n?(i/n*2-1)*w:0);L.push([h.x+sin(a)*d,h.z+cos(a)*d,r])}q-=r*1.6}}
  ROWS.set(h,L);return L}
const ROWS=new WeakMap(),within=(L,x,z)=>L.some(c=>hypot(x-c[0],z-c[1])<c[2]);
// does a zone hurt somebody who stands at x, z, t seconds after the move was told? soon: is it about to (true from the moment it is shown)
export function hurts(h,x,z,t,soon){const u=t-h.T;if(u>h.D||u<0&&(!soon||t<(h.S||0)))return false;const dx=x-h.x,dz=z-h.z,d=hypot(dx,dz);
  if(h.s==='spot')return d<h.r;
  if(h.s==='fan'||h.s==='line'||h.s==='beam')return within(circles(h,u),x,z);
  if(h.s==='wall'){const on=dx*sin(h.a)+dz*cos(h.a),off=dx*cos(h.a)-dz*sin(h.a),at=-h.r+max(0,u)*h.v;return Math.abs(off)<h.r&&Math.abs(off-h.gap[0])>h.gap[1]&&(soon?on>at-.8&&on<at+(u<0?0:9):Math.abs(on-at)<.8)}
  if(h.s==='safe'){const g=h.go||[0,0],v=max(0,u);return d<h.r&&!h.at.some(c=>hypot(x-c[0]-g[0]*v,z-c[1]-g[1]*v)<c[2])}
  return false}
const turn=a=>Math.atan2(sin(a),cos(a));
export class Roam{
  constructor({now,tell,where,rnd=Math.random,boss,out=()=>({until:0})}){Object.assign(this,{now,tell,where,rnd,boss,out,k:tagOf(boss),R:{...RB,...boss.rb}});this.start()}
  start(){Object.assign(this,{on:'roam',who:new Map(),hp:this.R.hp,top:this.R.hp,stone:null,weak:0,act:null,next:0,end:0,shards:[],seq:0,last:'',go:null,home:null,stones:0,rows:null,back:0,alone:0,dirty:false});this.state()}
  // until: it was beaten before this was made, and comes back then. past: what past() gave when that fight ended, so whoever missed the end can still be paid
  away(until,past){this.on=past&&!past.won?'gone':'beaten';this.back=until;if(!past)return;this.endAt=past.endAt;this.rows=past.rows.map(({key,...r})=>{this.who.set(r.id,{key,n:r.n,dmg:r.dmg,right:r.right,streak:0,in:false});return r})}
  // it is summoned: whatever happened before, it is there again at that time
  again(from){if(this.back<=from)return false;this.back=from;this.state();return true}
  past(){return this.rows&&{won:this.on==='beaten',endAt:this.endAt,rows:this.rows.map(r=>({...r,key:this.who.get(r.id).key}))}}
  /* ---------- where the boss is ---------- */
  // the way it is on: of several leaps in a row the one it is in, or the last one it made
  leg(t=this.now()){const g=this.go;if(!g||!g.hops)return g;return g.hops.filter(h=>h.t<=t).pop()||{a:g.hops[0].a,b:g.hops[0].a,t,ms:0}}
  // what it was about to do is off. It ends the run or leap it is in, or stays where it is. down: it drops on the spot
  halt(down){const t=this.now(),g=this.leg(t);if(!g)return;const p=this.at(t);this.go=down||g.t>t?{a:[p.x,p.z],b:[p.x,p.z],t,ms:0}:g}
  at(t=this.now()){const g=this.leg(t);if(!g)return roamAt(this.boss,t);const k=g.ms?cut((t-g.t)/g.ms,0,1):1;return{x:g.a[0]+(g.b[0]-g.a[0])*k,z:g.a[1]+(g.b[1]-g.a[1])*k}}
  to(x,z,speed,wait=0){const t=this.now()+wait,p=this.at(this.now()),d=hypot(x-p.x,z-p.z);this.go={a:[p.x,p.z],b:[x,z],t,ms:d/speed*1000}}
  /* ---------- messages ---------- */
  all(m){for(const id of this.hears?this.hears():this.who.keys())this.tell(id,{k:this.k,...m})}
  state(id){if(this.back&&this.now()>=this.back)return this.start();const t=this.now(),g=this.leg(t),m={k:this.k,e:'s',on:this.on==='roam'&&!this.out(t)?'off':this.on,t,back:max(0,this.back-t),ago:this.endAt?t-this.endAt:1e9,hp:round(this.hp),top:this.top,left:this.end?this.end-t:0,go:g&&{a:g.a,b:g.b,gone:t-g.t,ms:g.ms,up:g.up},stone:this.stone&&{got:this.stone.got,need:this.stone.need,at:this.stone.at},weak:max(0,this.weak-t),shards:this.shards,help:this.on==='fight'?HELP.of(this.crew()):0,
      who:[...this.who].map(([i,w])=>({id:i,n:w.n,dmg:round(w.dmg),right:w.right,streak:w.streak,life:w.life,in:w.in,...(w.in&&this.on==='fight'&&!this.awake(w)?{idle:true}:{})})),rows:this.rows};this.dirty=false;if(id!=null)this.tell(id,m);else this.all(m)}
  /* ---------- what students do ---------- */
  say(id,m){const w=this.who.get(id),t=this.now();if(!m)return;if(this.back&&t>=this.back)this.start();
    if(m.a==='look')return this.state(id);
    // key: who it is, from whoever keeps the fight. The same student on a new connection goes on where they were
    if(m.a==='in'){if(!/roam|fight/.test(this.on))return;if(this.on==='roam'&&!(this.out(t)&&this.out(t+VISIT.lead)))return this.state(id);const p=this.where(id),b=this.at();if(!p||hypot(p.x-b.x,p.z-b.z)>this.R.join+4||this.on==='roam'&&b.meadow<0)return;
      const old=!w&&m.key&&[...this.who].find(([,o])=>o.key===m.key&&!o.in);if(old){this.renamed(old[0],id);old[1].in=true}else if(w)w.in=true;else{this.who.set(id,{key:m.key,n:String(m.n||'Student').slice(0,24),p:cut(m.p,0,1)*this.R.gear,dmg:0,right:0,wrong:0,miss:0,streak:0,best:0,boost:false,down:0,life:this.R.hearts,outs:0,last:0,in:true})}
      if(this.on==='roam'){this.on='fight';this.end=t+this.R.time;const h=this.boss.stops[b.meadow].at;this.home=[h[0],h[1],FIGHT_IN];this.run=max(FIGHT_IN,h[2]-3);this.go={a:[b.x,b.z],b:[b.x,b.z],t,ms:0};this.next=t+3500;this.helpAt=t+HELP.first}this.who.get(id).at=t;this.share();return this.state()}
    if(!w||!w.in||this.on!=='fight')return;
    if(m.a==='out'){this.leave(id);return this.state()}
    if(m.a==='hurt'){if(t<w.down)return;this.rested(w,t);w.life--;w.streak=0;const out=w.life<=0,ms=out?this.R.outFor:this.R.downFor;if(out)w.outs++;w.down=t+ms;this.all({e:'down',id,ms,life:w.life,out});this.dirty=true;return}
    if(m.a==='get'){const i=this.shards.findIndex(s=>s.i===m.i);if(i<0)return;const s=this.shards[i],p=this.where(id);if(!p||hypot(p.x-s.x,p.z-s.z)>4)return;this.shards.splice(i,1);w.boost=true;this.all({e:'got',i:s.i,id});return}
    if(m.a==='ans')this.answer(id,w,m,t)}
  // back on their feet after a knock-out, with all hearts
  rested(w,t){if(w.life<=0&&t>=w.down){w.life=this.R.hearts;this.dirty=true}}
  answer(id,w,m,t){if(t<w.down||t-w.last<this.R.again)return;this.rested(w,t);w.last=w.at=t;this.share();if(!m.ok){w.last=t+this.R.wrong[min(w.miss++,this.R.wrong.length-1)]-this.R.again;w.wrong++;w.streak=0;this.dirty=true;return}w.miss=0;   // guessing costs time, and more each time in a row
   
    let d=this.R.hit*(1+this.R.quick*cut(m.q,0,1))*(1+min(this.R.most,this.R.streak*w.streak))*(1+w.p);const boost=w.boost;if(boost){d*=1+this.R.shard;w.boost=false}
    w.right++;w.streak++;w.best=max(w.best,w.streak);if(w.streak%this.R.heal===0)w.life=min(this.R.hearts,w.life+1);const weak=t<this.weak;
    if(this.stone){const st=this.stone,p=this.where(id);if(st.at&&!(p&&st.at.some(c=>hypot(p.x-c[0],p.z-c[1])<c[2]+.5)))return this.tell(id,{k:this.k,e:'dim',why:'lit'});
      if(st.by){const n=st.by[id]||0;if(n>=this.boss.test.each&&t<st.end-this.R.stoneFor*.55)return this.tell(id,{k:this.k,e:'dim',why:'each'});st.by[id]=n+1}
      w.dmg+=d/2;this.stone.got++;this.all({e:'hit',id,d:0,boost,stone:{got:this.stone.got,need:this.stone.need}});if(this.stone.got>=this.stone.need)this.crack(t);this.dirty=true;return}
    if(weak)d*=this.R.weak;d=round(d);w.dmg+=d;
    const line=this.top*[2/3,1/3][this.stones];   // its skin turns to stone twice, at two thirds and at one third
    this.hp=max(this.stones<2?line:0,this.hp-d);this.all({e:'hit',id,d,boost,weak,hp:round(this.hp),top:this.top});this.dirty=true;
    if(this.hp<=0)return this.finish(true);
    if(this.stones<2&&this.hp<=line){this.stones++;this.weak=0;this.act=null;this.stone={got:0,need:this.R.need*max(1,this.busy().length),end:t+this.R.stoneFor,...this.trial(t)};this.next=t+3200;this.halt();this.all({e:'stone',on:true,need:this.stone.need,at:this.stone.at})}}
  // what is special about this boss's class test
  trial(t){const T=this.boss.test||{},[hx,hz]=this.home,o={};if(T.each)o.by={};if(T.lit){const k=this.rnd()*6.283;o.at=Array.from({length:T.lit},(_,i)=>{const a=k+i*6.283/T.lit;return[r2(hx+cos(a)*6.5),r2(hz+sin(a)*6.5),2.4]})}return o}
  crack(t){this.stone=null;this.weak=t+this.R.weakFor;this.next=max(this.next,this.weak+800);this.act=null;this.all({e:'stone',on:false,weak:this.R.weakFor})}
  in(){return[...this.who].filter(([,w])=>w.in)}
  awake(w){return this.now()-w.at<this.R.idle}
  busy(){return this.in().filter(([,w])=>this.awake(w))}   // in the fight, and not only standing there
  crew(){return this.busy().length||min(1,this.in().length)}   // for how many the villagers come. Nobody is left alone with the boss for thinking long about a question
  leave(id,broke){const w=this.who.get(id);if(w&&w.in){w.in=false;w.broke=!!broke;w.streak=0;this.dirty=true;if(this.on==='fight')this.share()}}
  // one student more or fewer: more or less health, as much of it gone as before, and as many answers more or fewer for its test
  share(){const n=max(1,this.busy().length),top=this.R.hp*n,more=n-round(this.top/this.R.hp);if(!more)return;this.dirty=true;this.hp*=top/this.top;this.top=top;const s=this.stone;if(s){s.need=max(1,s.need+more*this.R.need);if(s.got>=s.need)this.crack(this.now())}}
  // the same student under a new id
  renamed(old,id){const w=this.who.get(old),by=this.stone&&this.stone.by;this.who.delete(old);this.who.set(id,w);if(by&&by[old]){by[id]=by[old];delete by[old]}for(const r of this.rows||[])if(r.id===old)r.id=id}
  // a student is on the line again: what they did stays theirs, and if the fight ended without them they hear how
  meet(id,key){const e=key&&[...this.who].find(([i,w])=>w.key===key&&i!==id);if(e){this.leave(e[0]);this.renamed(e[0],id)}this.state(id);if(e&&this.rows)this.tell(id,{k:this.k,e:'end',won:this.on==='beaten',rows:this.rows,least:this.R.enough,ago:this.now()-this.endAt})}
  /* ---------- what the boss does ---------- */
  tick(){const t=this.now();
    if(this.back&&t>=this.back)return this.start();
    if(this.on!=='fight')return;
    for(const[id,w]of this.in()){this.rested(w,t);const p=this.where(id),b=this.at();if(!p||hypot(p.x-b.x,p.z-b.z)>this.R.far){this.leave(id)}}
    if(t>=this.end)return this.finish(false);
    if(!this.in().length){this.alone=this.alone||t;if(t-this.alone>([...this.who.values()].some(w=>w.broke)?this.R.hold:this.R.alone))return this.finish(false)}else this.alone=0;
    this.share();if(this.on!=='fight')return;
    if(this.stone&&t>this.stone.end){this.stone=null;this.all({e:'stone',on:false,weak:0});this.dirty=true;if(this.boss.test&&this.boss.test.burst){this.act={t:t+3500};this.next=t+4500;this.all({e:'move',m:'burst',rings:1,in:1500,gap:0})}}
    if(this.act&&t>=this.act.t){const a=this.act;this.act=null;if(a.leaves&&this.shards.length<2){const c=a.leaves,s={i:++this.seq,x:c[0],z:c[1]};this.shards.push(s);this.all({e:'shard',s})}}
    this.help(t);
    if(!this.act&&t>=this.next)this.move(t);
    if(this.dirty&&t-(this.told||0)>400){this.told=t;this.state()}}
  // the villagers' small hits stop short of the next third, and of the end: those belong to the students
  help(t){const n=HELP.of(this.crew());if(!n||t<this.helpAt)return;this.helpAt=t+HELP.every;if(this.stone)return;const line=this.stones<2?this.top*[2/3,1/3][this.stones]:0;
    if(this.hp-HELP.hit<=line+1)return;this.hp-=HELP.hit;this.all({e:'hit',id:'npc'+(this.rnd()*n|0),d:HELP.hit,hp:round(this.hp),top:this.top})}
  move(t){const S=this.in().map(([id])=>this.where(id)).filter(Boolean);if(!S.length){this.next=t+1000;return}
    const pick=S[this.rnd()*S.length|0],b=this.at(t),K=(this.stone&&this.boss.calm||this.boss.moves).filter(k=>k!==this.last&&(!MOVES[k].can||MOVES[k].can(S,b,pick))),kind=K[this.rnd()*K.length|0]||this.boss.moves[0];this.last=kind;
    const m={e:'move',m:kind,face:[r2(pick.x),r2(pick.z)],...MOVES[kind](this,{S,b,pick,rage:this.stones,t})},{leaves,rest=0}=m;delete m.leaves;delete m.rest;m.in=round(m.in);
    const long=m.long||m.in;delete m.long;this.act={t:t+long,leaves};this.next=t+long+1900-this.stones*350+rest;this.all(m)}
  /* ---------- the end ---------- */
  finish(won){this.halt(won);const G=this.R.gold,L=[...this.who].map(([id,w])=>({id,n:w.n,dmg:round(w.dmg),right:w.right,wrong:w.wrong,best:w.best,outs:w.outs,gold:0})).sort((a,b)=>b.dmg-a.dmg),top=L.length?L[0].dmg:0;
    L.forEach((r,i)=>{if(r.right<this.R.enough)return;r.gold=round((G.base+G.share*r.dmg/top)*(won?1:G.lost*(1-this.hp/this.top))*(1-min(this.R.feeMost,this.R.fee*r.outs))/10)*10+(won&&!i&&L.length>1?G.top:0)});
    this.on=won?'beaten':'gone';this.rows=L;this.endAt=this.now();this.act=this.stone=null;this.shards=[];this.back=won?max(this.now()+this.R.rest,(this.out(this.now())||{until:0}).until):this.now()+this.R.shy;this.all({e:'end',won,rows:L,least:this.R.enough});this.state();if(this.over)this.over(won,this.back)}
}
