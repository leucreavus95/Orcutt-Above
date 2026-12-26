/* The rules of Locker Roll: the rooms, how the locker tips over, the clock and the points. Nothing here draws; roll3d.js does that.
   The locker covers one tile when it stands and two when it lies. A room is a map of tiles 'x,z' -> kind:
   0 floor, 1 thin glass (breaks under a standing locker), 2 bridge (only there once the button is pressed), 3 button. */
export const DIRS={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},ROLL=.19,START=60,ROOMS=16;
const key=(x,z)=>x+','+z;
// how: 0 stands, 1 lies along x, 2 lies along z. x,z: the tile with the smaller numbers
export const covers=s=>s.how===1?[[s.x,s.z],[s.x+1,s.z]]:s.how===2?[[s.x,s.z],[s.x,s.z+1]]:[[s.x,s.z]];
export function tip(s,d){const[dx,dz]=DIRS[d],{x,z,how}=s;if(how===0)return dx?{x:dx>0?x+1:x-2,z,how:1}:{x,z:dz>0?z+1:z-2,how:2};
  if(how===1)return dx?{x:dx>0?x+2:x-1,z,how:0}:{x,z:z+dz,how:1};return dz?{x,z:dz>0?z+2:z-1,how:0}:{x:x+dx,z,how:2}}
// what happens on s: 'ok', 'fall', 'break' (glass)
export function lands(room,s,open,tough){let on=0;const c=covers(s);for(const[x,z]of c){const k=room.tiles.get(key(x,z));if(k!==undefined&&(k!==2||open))on++}if(on<c.length)return'fall';return s.how===0&&room.tiles.get(key(s.x,s.z))===1&&!tough?'break':'ok'}
const presses=(room,s)=>covers(s).some(([x,z])=>room.tiles.get(key(x,z))===3);
// the shortest way from s to the hole, as a list of directions; null if there is none
export function solve(room,s=room.start,open=false,tough=false){const id=(s,o)=>((s.x+9)*40+s.z+9)*6+s.how*2+(o?1:0),seen=new Map([[id(s,open),null]]);let q=[[s,open]];
  while(q.length){const next=[];for(const[a,o]of q)for(const d in DIRS){const b=tip(a,d);if(lands(room,b,o,tough)!=='ok')continue;const p=o||presses(room,b),k=id(b,p);if(seen.has(k))continue;seen.set(k,[id(a,o),d]);
      if(b.how===0&&b.x===room.hole[0]&&b.z===room.hole[1]){const way=[];let c=k;while(seen.get(c)){way.unshift(seen.get(c)[1]);c=seen.get(c)[0]}return way}next.push([b,p])}q=next}return null}
// n: how many rooms came before. A walk of random rolls lays the floor, so there is always a way; the best of many tries is kept
export function makeRoom(n,rnd=Math.random,tall=false){const want=Math.min(4+n*1.15,19),W=Math.min(6+Math.floor(n/2),10),H=Math.min(4+Math.floor(n/3),7),int=k=>Math.floor(rnd()*k);let best=null;
  for(let t=0;t<220;t++){const start={x:int(W),z:int(H),how:0},tiles=new Map([[key(start.x,start.z),0]]),room={tiles,start,hole:null,stars:[],n};let s=start,was=null;const stood=[];
    for(let i=0,len=want*1.6+3;i<len;i++){const l=Object.keys(DIRS).filter(d=>{const b=tip(s,d);return covers(b).every(([x,z])=>x>=0&&z>=0&&x<W&&z<H)&&!(was&&DIRS[d][0]===-DIRS[was][0]&&DIRS[d][1]===-DIRS[was][1])});if(!l.length)break;was=l[int(l.length)];s=tip(s,was);for(const[x,z]of covers(s))tiles.set(key(x,z),0);if(s.how===0&&(s.x!==start.x||s.z!==start.z))stood.push([s.x,s.z])}
    if(!stood.length)continue;
    // the hole goes where it takes longest to get to
    let way=null;for(const h of stood){room.hole=h;const w=solve(room);if(w&&(!way||w.length>way.length)){way=w;room.at=h}}if(!way)continue;room.hole=room.at;
    const path=[];let p=start;for(const d of way){p=tip(p,d);path.push(p)}
    // from room 6 on: a gap in the floor that a button closes. The button lies off the straight way before it
    if(n>=6&&n%2===0&&way.length>6){const cut=path[Math.floor(way.length*.6)],gap=covers(cut).filter(([x,z])=>key(x,z)!==key(...room.hole)&&key(x,z)!==key(start.x,start.z)),early=[...tiles.keys()].filter(k=>k!==key(...room.hole)&&k!==key(start.x,start.z)&&!gap.some(g=>key(...g)===k)&&!path.slice(0,Math.floor(way.length*.6)).some(q=>covers(q).some(c=>key(...c)===k)));
      if(gap.length&&early.length){const b=early[int(early.length)];for(const g of gap)tiles.set(key(...g),2);tiles.set(b,3);const w=solve(room);if(w&&w.length>way.length){way=w;room.button=b.split(',').map(Number)}else{for(const g of gap)tiles.set(key(...g),0);tiles.set(b,0)}}}
    // from room 3 on: thin glass where the locker lies on the shortest way but should not stand
    if(n>=3){const still=new Set();let q=start;let o=false;for(const d of way){q=tip(q,d);if(q.how===0)still.add(key(q.x,q.z))}const l=[...tiles.keys()].filter(k=>tiles.get(k)===0&&!still.has(k)&&k!==key(start.x,start.z)&&k!==key(...room.hole));for(let i=0;i<Math.min(2+Math.floor(n/2),8)&&l.length;i++)tiles.set(l.splice(int(l.length),1)[0],1)}
    const w=solve(room);if(!w)continue;room.par=w.length;const off=Math.abs(w.length-want)+(room.button||n<6||n%2?0:3)-Math.min(2,tiles.size*.03);if(!best||off<best.off){best=room;room.off=off}}
  const r=best;if(tall){const flip=([x,z])=>[z,x],T=new Map();for(const[k,v]of r.tiles)T.set(key(...flip(k.split(',').map(Number))),v);r.tiles=T;r.start={x:r.start.z,z:r.start.x,how:0};r.hole=flip(r.hole);if(r.button)r.button=flip(r.button)}
  // stars lie beside the shortest way
  const free=[...r.tiles.entries()].filter(([k,v])=>v===0&&k!==key(...r.hole)&&k!==key(r.start.x,r.start.z)).map(([k])=>k);for(let i=0;i<Math.min(3,1+Math.floor(n/3))&&free.length;i++)r.stars.push(free.splice(int(free.length),1)[0].split(',').map(Number));
  const all=[...r.tiles.keys()].map(k=>k.split(',').map(Number));r.box=[Math.min(...all.map(a=>a[0])),Math.min(...all.map(a=>a[1])),Math.max(...all.map(a=>a[0])),Math.max(...all.map(a=>a[1]))];return r}
export const POWERS=['clock','glue','map','tape','slow','gold'];
export function newGame({rnd=Math.random,tall=false}={}){
  const G={phase:'play',score:0,time:START,t:0,n:0,moves:0,falls:0,perfect:0,stars:0,streak:0,powers:new Set(),events:[],room:null,s:null,open:false,busy:0,mode:'come',wait:0,broken:null,queue:null,
    // what the locker does now: mode 'come' (the room builds up), 'still', 'roll', 'fall', 'sink'
    enter(){G.room=makeRoom(G.n,rnd,tall);G.s=G.room.start;G.open=false;G.moves=0;G.saved=false;G.left=new Set(G.room.stars.map(s=>s.join()));G.mode='come';G.wait=.75;G.events.push({k:'room'})},
    roll(d){if(G.phase!=='play')return;if(G.mode==='roll'&&G.wait<ROLL*.75||G.mode==='come'&&G.wait<.3){G.queue=d;return}if(G.mode!=='still')return;const to=tip(G.s,d),end=lands(G.room,to,G.open,G.powers.has('tape'));
      if(end!=='ok'&&G.powers.has('glue')&&!G.saved){G.saved=true;G.events.push({k:'saved',d});return}
      G.from=G.s;G.dir=d;G.s=to;G.end=end;G.mode='roll';G.wait=ROLL;G.moves++;G.events.push({k:'roll',d})},
    again(){G.s=G.room.start;G.open=false;G.moves=0;G.mode='come';G.wait=.45;G.left=new Set([...G.left]);G.events.push({k:'again'})},
    hint(){return G.mode==='still'&&G.powers.has('map')?solve(G.room,G.s,G.open,G.powers.has('tape')):null},
    choose(k){if(k==='clock'){G.time+=20}else G.powers.add(k);G.phase='play';G.enter()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;if(G.mode!=='come'&&G.mode!=='sink'){const b=Math.ceil(G.time);G.time-=dt*(G.powers.has('slow')?.82:1);if(Math.ceil(G.time)<b&&G.time<10&&G.time>0)G.events.push({k:'tick'})}
      if(G.time<=0&&G.mode!=='roll'){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if(G.wait>0){G.wait-=dt;if(G.wait>0)return;G.wait=0;
        if(G.mode==='come'){G.mode='still'}
        else if(G.mode==='roll'){for(const[x,z]of covers(G.s))if(G.end==='ok'&&G.left.delete(key(x,z))){G.stars++;const p=G.powers.has('gold')?60:25;G.score+=p;G.time+=1;G.events.push({k:'star',x,z,p})}
          if(G.end!=='ok'){G.mode='fall';G.wait=.95;G.falls++;G.streak=0;G.time=Math.max(.5,G.time-3);G.events.push({k:G.end});return}
          if(G.s.how===0&&G.s.x===G.room.hole[0]&&G.s.z===G.room.hole[1]){G.mode='sink';G.wait=.95;const best=G.moves<=G.room.par;if(best){G.perfect++;G.streak++}else G.streak=0;const p=100+G.n*10+(best?50+25*Math.min(4,G.streak-1):0),more=Math.max(4,Math.round(2+G.room.par*Math.max(.25,1.05-G.n*.065)));G.score+=p;G.time+=more;G.events.push({k:'done',best,p,more});return}
          G.mode='still';if(!G.open&&presses(G.room,G.s)){G.open=true;G.events.push({k:'button'})}else G.events.push({k:'land',how:G.s.how});}
        else if(G.mode==='fall'){G.again();return}
        else if(G.mode==='sink'){G.n++;if(G.n>=ROOMS){G.bonus=Math.round(G.time)*10;G.score+=G.bonus;G.phase='over';G.events.push({k:'over'});return}if(G.n%4===0){const l=POWERS.filter(k=>k==='clock'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);if(l.length+G.offer.length>=3){G.phase='pick';G.events.push({k:'pick'})}return}G.enter();return}}
      if(G.mode==='still'&&G.queue){const d=G.queue;G.queue=null;G.roll(d)}}};
  G.enter();return G}
