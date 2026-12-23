/* The rules of Lights Out: the rooms, how the two students move, and what plates, switches, lifts, gates, crates and fans do. Nothing here draws.
   One tile is 1. x goes right, y goes up, and y 0 is the bottom of the room. A student's place is the middle of the feet.
   Student 0 carries the lantern and can wade through living shadows. Student 1 wears rain boots and can wade through water. Slime stops both. */
export const W=26,H=15,ME={w:.62,h:1.4,run:5.4,push:2.5,jump:10.75,g:26,fall:14},CRATE=.96,HEARTS=3,PTS={room:100,bulb:10,clean:50,out:500};

/* ---------- the rooms ----------
   #  floor and wall      d shadows  w water  s slime (in the place of a floor tile)
   G B where they start   X the lantern's door  Y the boots' door
   o  a bulb for the lantern   e one for the boots   C a crate   1-4 plates (work while something stands on them)   p q switches (stay on)
   things: gate {x,y,h}: slides up when on. bridge {x,w,y}: comes up out of a pool. lift {x,w,a,b}: its top goes from a to b. fan {x,w,y,h}: blows upward.
   on: which plates or switches work it (any one of them). A thing without "on" always runs. y is counted from the bottom. */
const gate=(x,y,h,on)=>({k:'gate',x:x+.3,w:.4,y,h,dx:0,dy:h-.15,on}),bridge=(x,w,y,on)=>({k:'bridge',x:x+.02,w:w-.04,y:y-.5,h:.3,dx:0,dy:.42,on}),lift=(x,w,a,b,on)=>({k:'lift',x:x+.04,w:w-.08,y:a-.3,h:.3,dx:0,dy:b-a,on}),fan=(x,w,y,h,on)=>({x,w,y,h,on});
export const ROOMS=[
{id:'lobby',n:'The Lobby',tier:0,look:'hall',time:0,map:`
##########################
#........................#
#........................#
#........................#
#........................#
#........................#
#........ee..............#
#.B..............1.....Y.#
########wwwwww############
#........................#
#........................#
#........................#
#.........oo.............#
#.G...................2X.#
########dddddd############`,move:[gate(18,1,5,'1'),gate(20,7,4,'2')]},

{id:'lockers',n:'Locker Hall',tip:'Shadows, water and one switch',tier:1,look:'hall',time:100,map:`
##########################
#........................#
#........................#
#........................#
#.......o.....e..........#
#...................X..Y.#
#...####dd####ww##########
#........................#
###......................#
#......p.....o...........#
##########dddddd#####....#
#........................#
#......................###
#.G.B....e.....o.........#
#######ww#####dd##########`,move:[bridge(10,6,5,'p')]},

{id:'art',n:'Art Room',tip:'Stand on the red plate to send the lift up',tier:1,look:'art',time:100,map:`
##########################
#........................#
#........................#
#........................#
#........e..o............#
#.................Y..X...#
#...#####dd##ww###########
#........................#
###......................#
#......p....e......2.....#
#########wwwwww######...##
#........................#
#........................#
#.G.B......1......o......#
##########################`,move:[bridge(9,6,5,'p'),lift(21,3,1,5,'12')]},

{id:'gym',n:'The Gym',tip:'Push the crate onto the plate',tier:1,look:'gym',time:110,map:`
##########################
#........................#
#........................#
#........................#
#......o....e............#
#.............2.....3.X.Y#
#...###dd###ww############
#........................#
###......................#
#......e.......o.........#
######ww######dd####...###
#........................#
#........................#
#.G.B...C.......1......o.#
##########################`,move:[gate(17,9,5,'23')],fans:[fan(20,3,1,6,'1')]},

{id:'lab',n:'Science Lab',tip:'Nobody can cross slime',tier:2,look:'lab',time:120,map:`
##########################
#........................#
#........................#
#........................#
#...........o..e.........#
#...2......X..Y..3.......#
#...##################...#
#........................#
###....................###
#.......o........e.......#
#...######ssssss######...#
#........................#
###....................###
#..........G..B..........#
####dddddd######wwwwww####`,move:[gate(7,9,5,'3'),gate(20,9,5,'2')]},

{id:'library',n:'The Library',tip:'Crates can hold plates down',tier:2,look:'library',time:130,map:`
##########################
#........................#
#........................#
#........................#
#.........o....e.........#
#.X.Y....................#
#########ss####ss####....#
#........................#
#......................###
#......C...1.........p...#
#...###########wwwwww#####
#........................#
###......................#
#.........e....o....B..G.#
########dd####ss##########`,move:[gate(13,5,4,'1'),bridge(15,6,5,'p')]},

{id:'boiler',n:'Boiler Room',tip:'Every plate starts a fan for your partner',tier:2,look:'boiler',time:130,map:`
##########################
#...........##...........#
#...........##...........#
#...........##...........#
#........o......e........#
#......3..X....Y.........#
####...#dd######ww#...####
#...........##...........#
#...........##...........#
#.......1...##...2.......#
####...############...####
#...........##...........#
#...........##...........#
#.G...o.....##..e4.....B.#
##########################`,fans:[fan(4,3,1,5,'4'),fan(4,3,5.5,5,'2'),fan(19,3,1,5,'1'),fan(19,3,5.5,5,'3')]},

{id:'cafeteria',n:'The Cafeteria',tip:'Some crates only one of you can move',tier:2,look:'food',time:150,map:`
##########################
#........................#
#........................#
#........................#
#......o......e..........#
#...................X..Y.#
#...##sss####sss##########
#........................#
###......................#
#........2........C......#
##########.dddddd####....#
#........................#
#......................###
#.G.B..C..........1...o..#
##########wwwwww##########`,move:[bridge(10,6,1,'1'),bridge(11,6,5,'2')]},

{id:'long',n:'The Long Hallway',tip:'Open the way for each other',tier:2,look:'hall',time:140,map:`
##########################
#........................#
#........................#
#........................#
#........................#
#.....ee.......e.........#
#........................#
#.B........2........4..Y.#
#####wwwww######ss########
#........................#
#........................#
#........................#
#......o.........oo......#
#.G..1........3........X.#
#######dd########ss#######`,move:[gate(10,7,4,'1'),gate(11,1,5,'2'),gate(17,7,4,'3'),gate(21,1,5,'4')]},

{id:'theater',n:'The Theater',tip:'This lift comes down for a plate. Step off to send it up',tier:3,look:'theater',time:170,map:`
##########################
#........................#
#........................#
#........................#
#......o.....e...........#
#.........3......4..X..Y.#
#...##sss#################
#...##################...#
###......................#
#....q.o....p...e...2....#
######dddd###wwwwww##...##
#........................#
#........................#
#.G.B......o...1....e....#
########ss################`,move:[lift(21,3,5,1,'12'),bridge(13,6,5,'p'),bridge(6,4,5,'q'),gate(14,9,5,'34')]},

{id:'storage',n:'Storage Room',tip:'Crates can ride the lift',tier:3,look:'boiler',time:210,map:`
##########################
#........................#
#........................#
#........................#
#........e....o..........#
#.X.Y....................#
#######ddd###www#####....#
#........................#
#......................###
#.....3.......2......o...#
#...######...#########...#
#........................#
#........................#
#.G.B1...........C...e...#
##########################`,move:[lift(10,3,1,5,'13'),gate(20,5,4,'2')]}
];

/* ---------- reading a room ---------- */
export function readRoom(def,flip){
  const rows=def.map.trim().split('\n');if(rows.length!==H||rows.some(r=>r.length!==W))throw Error(def.id+': '+rows.map(r=>r.length).join(' '));
  const X=(x,w=1)=>flip?W-x-w:x,room={def,flip:!!flip,solid:new Uint8Array(W*H),pool:new Uint8Array(W*H),pools:[],start:[],door:[],bulbs:[],crates:[],plates:[],switches:[],movers:[],fans:[]};
  for(let r=0;r<H;r++){const y=H-1-r;for(let c=0;c<W;c++){const k=rows[r][c],x=X(c),i=y*W+x,m=x+.5;
    if('#dws'.includes(k))room.solid[i]=1;if('dws'.includes(k)){room.pool[i]='dws'.indexOf(k)+1;if(rows[r][c-1]!==k){let n=1;while(rows[r][c+n]===k)n++;room.pools.push({k,x:X(c,n),w:n,y:y+1})}}
    if(k==='G')room.start[0]={x:m,y};if(k==='B')room.start[1]={x:m,y};if(k==='X')room.door[0]={x:m,y};if(k==='Y')room.door[1]={x:m,y};
    if(k==='o'||k==='e')room.bulbs.push({x:m,y:y+.55,who:k==='o'?0:1});if(k==='C')room.crates.push({x:m,y});if('1234'.includes(k))room.plates.push({id:k,x:m,y});if('pq'.includes(k))room.switches.push({id:k,x:m,y})}}
  for(const m of def.move||[])room.movers.push({...m,x:X(m.x,m.w)});for(const f of def.fans||[])room.fans.push({...f,x:X(f.x,f.w)});
  return room}

/* ---------- the room while it is played. s holds everything that changes, so a test can copy it ---------- */
const HW=ME.w/2,CW=CRATE/2;
export function newRoom(def,flip){const R=readRoom(def,flip);
  const s={me:[0,1].map(i=>({x:R.start[i].x,y:R.start[i].y,vx:0,vy:0,gr:1,co:0,buf:0,held:0,out:0,sx:R.start[i].x,sy:R.start[i].y,safe:0,at:0,push:0,face:R.start[i].x<W/2?1:-1,wet:0,air:0})),cr:R.crates.map(c=>({x:c.x,y:c.y,vy:0})),mv:R.movers.map(()=>0),pl:R.plates.map(()=>0),sw:R.switches.map(()=>0),got:R.bulbs.map(()=>0)};
  const ev=[],solidAt=(x,y)=>x<0||x>=W||y<0?1:y>=H?1:R.solid[y*W+x];
  // a gate rolls up into its top edge, so it never sticks out into the floor above
  const mx=i=>R.movers[i].x+R.movers[i].dx*s.mv[i],my=i=>R.movers[i].y+R.movers[i].dy*s.mv[i],mh=i=>R.movers[i].h-(R.movers[i].k==='gate'?R.movers[i].dy*s.mv[i]:0);
  // is the box from x0 to x1 and y0 to y1 free? Returns the top of what is in the way, or -1. skip: a crate that doesn't count
  function hit(x0,x1,y0,y1,skip){let top=-1;const e=1e-4,a=Math.floor(x0+e),b=Math.floor(x1-e),c=Math.floor(y0+e),d=Math.floor(y1-e);
    for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)if(solidAt(x,y))top=Math.max(top,y+1);
    for(let i=0;i<R.movers.length;i++){const m=R.movers[i],X=mx(i),Y=my(i),T=Y+mh(i);if(x0<X+m.w-e&&x1>X+e&&y0<T-e&&y1>Y+e)top=Math.max(top,T)}
    for(let i=0;i<s.cr.length;i++){if(i===skip)continue;const k=s.cr[i];if(x0<k.x+CW-e&&x1>k.x-CW+e&&y0<k.y+CRATE-e&&y1>k.y+e)top=Math.max(top,k.y+CRATE)}
    return top}
  const onIds=()=>{let o='';for(let i=0;i<s.pl.length;i++)if(s.pl[i])o+=R.plates[i].id;for(let i=0;i<s.sw.length;i++)if(s.sw[i])o+=R.switches[i].id;return o},works=(t,o)=>{if(!t.on)return true;for(const c of t.on)if(o.includes(c))return true;return false};
  const crateFree=(i,x,y)=>hit(x-CW,x+CW,y,y+CRATE,i)<0&&!s.me.some(p=>!p.out&&p.x-HW<x+CW-1e-3&&p.x+HW>x-CW+1e-3&&p.y<y+CRATE-1e-3&&p.y+ME.h>y+1e-3);
  function crateMove(i,dx){const k=s.cr[i];if(!crateFree(i,k.x+dx,k.y))return false;k.x+=dx;return true}
  const rides=(p,w,X,Y,m)=>p.x-w<X+m.w-.02&&p.x+w>X+.02&&Math.abs(p.y-(Y+m.h))<.03;
  function movers(dt,o){for(let i=0;i<R.movers.length;i++){const m=R.movers[i],to=works(m,o)?1:0,was=s.mv[i];if(was===to)continue;const len=Math.abs(m.dx)+Math.abs(m.dy),v=(m.k==='lift'?2.6:m.k==='gate'?6:1.1)*dt/len,X=mx(i),Y=my(i),g=m.k==='gate',up=g?[]:s.me.filter(p=>!p.out&&p.vy<=.01&&rides(p,HW,X,Y,m)),cr=g?[]:s.cr.filter(k=>rides(k,CW,X,Y,m));
      s.mv[i]=to>was?Math.min(to,was+v):Math.max(to,was-v);const ddx=mx(i)-X,ddy=my(i)-Y,undo=[];
      for(const k of cr){undo.push([k,k.x,k.y]);k.x+=ddx;k.y+=ddy;for(const p of s.me)if(!p.out&&!up.includes(p)&&Math.abs(p.x-k.x)<HW+CW-.02&&Math.abs(p.y-(k.y-ddy)-CRATE)<.03)up.push(p)}for(const p of up){undo.push([p,p.x,p.y]);p.x+=ddx;p.y+=ddy}
      // nobody is ever squeezed: if there is something in the way, it waits
      const X2=mx(i),Y2=my(i),T2=Y2+mh(i),bad=s.me.some(p=>!p.out&&(p.x-HW<X2+m.w-.02&&p.x+HW>X2+.02&&p.y<T2-.02&&p.y+ME.h>Y2+.02||up.includes(p)&&hit(p.x-HW+.02,p.x+HW-.02,p.y+.05,p.y+ME.h)>=0))||s.cr.some((k,j)=>k.x-CW<X2+m.w-.02&&k.x+CW>X2+.02&&k.y<T2-.02&&k.y+CRATE>Y2+.02||cr.includes(k)&&hit(k.x-CW+.02,k.x+CW-.02,k.y+.05,k.y+CRATE,j)>=0);
      if(bad){s.mv[i]=was;for(const[q,x,y]of undo){q.x=x;q.y=y}}
      else if(was===0||was===1)ev.push({k:'move',i,to})}}
  function student(i,inp,dt){const p=s.me[i];
    if(p.out>0){p.out-=dt;if(p.out<=0){p.out=0;p.x=p.sx;for(let q=0;q<3&&hit(p.x-HW,p.x+HW,p.sy+.02,p.sy+ME.h)>=0;q+=.25)for(const e of[-1,1]){const x=p.sx+e*q;if(hit(x-HW,x+HW,p.sy+.02,p.sy+ME.h)<0&&[-.3,.3].every(o=>solidAt(Math.floor(x+o),p.sy-1)&&!R.pool[(p.sy-1)*W+Math.floor(x+o)])){p.x=x;break}}p.y=p.sy;p.vx=p.vy=0;p.gr=1;ev.push({k:'back',i})}return}
    const dir=inp.x||0,a=(p.gr?46:30)*dt;p.vx+=Math.max(-a,Math.min(a,dir*ME.run-p.vx));if(dir)p.face=dir>0?1:-1;
    p.buf=inp.jump&&!p.held?.11:Math.max(0,p.buf-dt);p.held=inp.jump?1:0;p.co=p.gr?.08:Math.max(0,p.co-dt);
    if(p.buf>0&&p.co>0){p.vy=ME.jump;p.buf=p.co=0;p.gr=0;p.hop=1;ev.push({k:'jump',i})}
    if(p.hop&&p.vy>0&&!p.held){p.vy*=.5;p.hop=0}if(p.vy<=0)p.hop=0;
    let blown=0;const o=onNow;for(const f of R.fans)if(p.x>f.x-.1&&p.x<f.x+f.w+.1&&p.y>=f.y-.05&&p.y<f.y+f.h&&works(f,o)){blown=1;const want=Math.min(7,(f.y+f.h-.5-p.y)*4);p.vy+=Math.max(-60*dt,Math.min(75*dt,want-p.vy));if(p.vy>.5)p.gr=0;p.hop=0}
    p.fan=blown;if(!blown)p.vy=Math.max(-ME.fall,p.vy-ME.g*dt);
    // sideways: over a small step, pushing a crate, or stopped by a wall
    p.push=0;let dx=p.vx*dt;if(dx){const s0=Math.sign(dx);let nx=p.x+dx,top=hit(nx-HW,nx+HW,p.y,p.y+ME.h);
      if(top>=0&&p.gr&&top-p.y<=.36&&hit(nx-HW,nx+HW,top,top+ME.h)<0){p.y=top;top=-1}
      if(top>=0){if(p.gr&&dir)for(let j=0;j<s.cr.length;j++){const k=s.cr[j];if((k.x-p.x)*s0>0&&Math.abs(nx-k.x)<HW+CW&&p.y<k.y+CRATE-.05&&p.y+ME.h>k.y+.05){const q=s0*Math.min(Math.abs(dx),ME.push*dt);if(Math.abs(k.y-p.y)<.4&&crateMove(j,q)){p.push=1;nx=p.x+q;if(hit(nx-HW,nx+HW,p.y,p.y+ME.h)<0)top=-1;p.vx=s0*ME.push}break}}
        if(top>=0){for(let n=0;n<4;n++){dx/=2;if(hit(p.x+dx-HW,p.x+dx+HW,p.y,p.y+ME.h)<0)p.x+=dx}p.vx=0;nx=p.x}}
      p.x=nx}
    // up and down
    const was=p.gr,vy=p.vy;let ny=p.y+p.vy*dt;const top=hit(p.x-HW,p.x+HW,ny,ny+ME.h);p.gr=0;
    if(top<0)p.y=ny;else if(p.vy<=0){let t=p.y;for(let g=0;g<3;g++){const q=hit(p.x-HW,p.x+HW,ny,Math.min(p.y+.05,ny+ME.h));if(q<0)break;ny=q;t=q}if(hit(p.x-HW,p.x+HW,t,t+ME.h)<0&&t<=p.y+.4)p.y=t;p.gr=1;p.vy=0;if(!was&&vy<-5)ev.push({k:'land',i,v:-vy})}
    else{let d=p.vy*dt;for(let n=0;n<4;n++){d/=2;if(hit(p.x-HW,p.x+HW,p.y+d,p.y+d+ME.h)<0)p.y+=d}p.vy=0;p.hop=0}
    p.air=p.gr?0:p.air+dt;
    // what is under the feet
    p.wet=0;const f=Math.round(p.y);let near=0;if(Math.abs(p.y-f)<.05&&p.gr){const y=f-1;for(const q of[-.16,.16]){const c=Math.floor(p.x+q),k=y>=0?R.pool[y*W+c]:0;if(k){if(k===i+1)p.wet=k;else return out(p,i,k)}}for(const q of[-.9,.9]){const c=Math.floor(p.x+q);if(c>0&&c<W&&y>=0&&R.pool[y*W+c]&&R.pool[y*W+c]!==i+1)near=1}
      for(let m=0;m<R.movers.length;m++)if(R.movers[m].k==='gate'&&Math.abs(p.x-mx(m)-.2)<.8&&p.y<R.movers[m].y+R.movers[m].h&&p.y+2>R.movers[m].y)near=1;   // not under a gate: it may be closed when they come back
      if(!near&&!p.wet&&solidAt(Math.floor(p.x-.3),y)&&solidAt(Math.floor(p.x+.3),y)){p.safe+=dt;if(p.safe>.15){p.sx=p.x;p.sy=f}}else p.safe=0}else p.safe=0;
    for(let b=0;b<R.bulbs.length;b++){const q=R.bulbs[b];if(!s.got[b]&&q.who===i&&Math.abs(q.x-p.x)<.62&&Math.abs(q.y-(p.y+.6))<.95){s.got[b]=1;ev.push({k:'bulb',i,b})}}
    for(let b=0;b<R.switches.length;b++){const q=R.switches[b];if(!s.sw[b]&&Math.abs(q.x-p.x)<.5&&Math.abs(q.y-p.y)<.8){s.sw[b]=1;ev.push({k:'switch',i,b,id:q.id})}}
    const d=R.door[i],at=p.gr&&Math.abs(d.x-p.x)<.55&&Math.abs(d.y-p.y)<.1?1:0;if(at&&!p.at)ev.push({k:'door',i});p.at=at}
  function out(p,i,k){p.out=.9;p.at=0;p.push=0;p.wet=0;ev.push({k:'out',i,by:k,x:p.x,y:p.y})}
  function crates(dt){for(let i=0;i<s.cr.length;i++){const k=s.cr[i];if(hit(k.x-CW,k.x+CW,k.y-.02,k.y+.1,i)>=0&&k.vy<=0){k.vy=0;continue}k.vy=Math.max(-ME.fall,k.vy-ME.g*dt);let ny=k.y+k.vy*dt;const t=hit(k.x-CW,k.x+CW,ny,k.y+.1,i);if(t>=0){ny=t;if(k.vy<-4)ev.push({k:'thud',c:i});k.vy=0}if(!s.me.some(p=>!p.out&&Math.abs(p.x-k.x)<HW+CW-.01&&p.y<k.y&&p.y+ME.h>ny+.01))k.y=ny;else k.vy=0}}
  let onNow='';
  function step(dt,inp){for(let i=0;i<R.plates.length;i++){const q=R.plates[i],on=s.me.some(p=>!p.out&&Math.abs(p.x-q.x)<.62&&Math.abs(p.y-q.y)<.12)||s.cr.some(k=>Math.abs(k.x-q.x)<.62&&Math.abs(k.y-q.y)<.12)?1:0;if(on!==s.pl[i]){s.pl[i]=on;ev.push({k:'plate',b:i,on,id:q.id})}}
    onNow=onIds();movers(dt,onNow);crates(dt);student(0,inp[0],dt);student(1,inp[1],dt);return s.me[0].at&&s.me[1].at}
  return{R,s,ev,step,hit,mx,my,on:()=>onNow,works:t=>works(t,onNow),still:()=>{const o=onIds();return R.movers.every((m,i)=>s.mv[i]===(works(m,o)?1:0)||s.stuck)}}}

/* ---------- the whole game: rooms, hearts, battery, points ---------- */
export function newGame(rnd=Math.random,{teach=false,only=null,flip=null}={}){
  const shuffle=l=>{l=[...l];for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l},tier=n=>shuffle(ROOMS.filter(r=>r.tier===n));
  const events=[],G={phase:'ready',events,score:0,hearts:HEARTS,rooms:0,night:0,bulbs:0,room:null,teach,t:0,left:0,full:0,misses:0,done:0,list:[],lesson:false};
  const deal=()=>only?ROOMS.filter(r=>r.id===only):[...tier(1),...tier(2),...tier(3)];
  function load(def,mirror){const r=newRoom(def,mirror);G.room=r;G.def=def;G.mirror=mirror;G.misses=0;G.kept=0;G.full=G.left=def.tier?Math.round(def.time*Math.max(.55,.85**G.night)):0;G.lesson=!def.tier;G.done=0;G.stay=0;events.push({k:'room',def,n:G.rooms+1})}
  function next(){if(!G.list.length){if(G.rooms){G.night++;if(!only){G.score+=PTS.out;events.push({k:'escaped',p:PTS.out})}}G.list=G.night?shuffle(deal()):deal()}load(G.list.shift(),flip===null?rnd()<.5:flip)}
  G.start=()=>{G.phase='run';if(teach)load(ROOMS[0],false);else next()};
  // the room starts over: what was picked up in it goes back
  G.again=()=>{if(G.phase!=='run'||G.done)return;const n=G.room.s.got.reduce((a,b)=>a+b,0);if(!G.lesson){G.score-=n*PTS.bulb;G.bulbs-=n}const l=G.left,m=G.misses;load(G.def,G.mirror);events.pop();if(!G.lesson){G.left=l;G.misses=m}events.push({k:'again'})};
  const hurt=()=>{G.misses++;if(G.lesson)return;G.hearts--;if(G.hearts<=0){G.phase='over';events.push({k:'over'})}};
  G.step=(dt,inp)=>{if(G.phase!=='run')return;G.t+=dt;G.stay+=dt;
    if(G.done){G.done-=dt;if(G.done<=0)next();return}
    const all=G.room.step(dt,inp);for(const e of G.room.ev.splice(0)){events.push(e);if(e.k==='bulb'&&!G.lesson){G.score+=PTS.bulb;G.bulbs++}if(e.k==='out')hurt()}
    if(G.phase!=='run')return;
    if(all){const e={k:'cleared',lesson:G.lesson};if(!G.lesson){e.time=Math.ceil(G.left);e.clean=G.misses?0:PTS.clean;e.heart=G.room.s.got.every(Boolean)&&G.hearts<HEARTS?1:0;G.hearts+=e.heart;e.p=PTS.room+e.time+e.clean;G.score+=e.p;G.rooms++}G.done=e.lesson?2.2:3;events.push(e);return}
    if(!G.lesson){const was=G.left;G.left=Math.max(0,G.left-dt);if(was>20&&G.left<=20)events.push({k:'low'});if(!G.left){G.left=G.full;events.push({k:'empty'});hurt()}}};
  return G}
