/* The rules of Class Pet Heist: the school, the eggs, the rival classes, the shop and the clock. No picture and no sound here, so the tests can play it without a screen.
   Lengths are metres, x goes right and z comes toward the camera. Four classrooms and two open places lie along one hallway. Your class is room 0. */
export const HALL={x:21,z:3,far:14},DOOR=1.7;
export const ROOMS=[{k:'mine',n:'Your class',x:-14,s:1},{k:'art',n:'Art class',x:-14,s:-1},{k:'science',n:'Science class',x:0,s:-1},{k:'music',n:'Music class',x:14,s:1}];
// a place in a room: u to the right of its middle, v how deep from the hallway wall
const at=(r,u,v)=>[ROOMS[r].x+u,ROOMS[r].s*(HALL.z+v)];
export const roomAt=(x,z)=>ROOMS.findIndex(r=>Math.abs(x-r.x)<7&&z*r.s>HALL.z&&z*r.s<HALL.far);

/* ---------- walls and furniture ---------- */
const wall=(x0,z0,x1,z1)=>({x0:Math.min(x0,x1)-.14,x1:Math.max(x0,x1)+.14,z0:Math.min(z0,z1)-.14,z1:Math.max(z0,z1)+.14,tall:true}),X=HALL.x,Z=HALL.z,F=HALL.far,D=DOOR;
export const WALLS=[[-X,-F,X,-F],[-X,F,X,F],[-X,-F,-X,F],[X,-F,X,F],
  [-X,-Z,-14-D,-Z],[-14+D,-Z,-D,-Z],[D,-Z,10,-Z],[18,-Z,X,-Z],                 // the hallway's north wall: art, science, library
  [-X,Z,-14-D,Z],[-14+D,Z,-5,Z],[5,Z,14-D,Z],[14+D,Z,X,Z],                    // its south wall: your class, cafeteria, music
  [-7,-F,-7,-11.7],[-7,-8.7,-7,-Z],[7,-F,7,-11.7],[7,-8.7,7,-Z],              // side doors between art, science and the library
  [-7,Z,-7,F],[7,Z,7,8.7],[7,11.7,7,F]].map(w=>wall(...w));                   // and between the cafeteria and music
// k says how it looks, tall things hide you
const put=(r,k,u,v,w,d,tall=false)=>{const[x,z]=at(r,u,v);return{k,x,z,w,d,tall,r}},spot=(k,x,z,w,d,tall=false)=>({k,x,z,w,d,tall,r:-1});
export const THINGS=[put(1,'easel',-2.7,4.4,1.7,.9,true),put(1,'easel',2.7,4.4,1.7,.9,true),put(1,'painttable',-2.6,7.6,2.6,1.3),put(1,'painttable',2.6,7.6,2.6,1.3),put(1,'artshelf',-5.6,.55,2.3,.6,true),
  put(2,'lab',-2.8,4.3,2.6,1.2),put(2,'labshelf',2.8,4.3,2.6,.8,true),put(2,'labshelf',-2.8,7.6,2.6,.8,true),put(2,'lab',2.8,7.6,2.6,1.2),put(2,'skeleton',5.9,.7,.8,.7,true),
  put(3,'piano',-2.8,4.5,2.5,1.5,true),put(3,'drums',2.9,4.5,2.3,1.9),put(3,'stands',-2.7,7.8,2.6,.8),put(3,'amp',2.8,7.8,2.2,.9,true),put(3,'cello',6.2,.8,.9,.7,true),
  ...[9.6,13.1].flatMap(x=>[-6,-8.6].map(z=>spot('shelf',x+1,z,2.6,.7,true))),spot('beanbag',18.2,-6.4,1.2,1.2),spot('beanbag',18.9,-9,1.2,1.2),spot('readtable',17.6,-12.2,2.2,1.3),
  spot('lunchtable',-3,6.3,3.6,1.9),spot('lunchtable',3,9.8,3.6,1.9),spot('vending',-6.1,12.9,1.5,1,true),spot('vending2',-4.3,12.9,1.5,1,true),
  spot('plant',-19.9,2.2,.8,.8),spot('plant',19.9,-2.2,.8,.8),spot('bench',7,-2.25,2.4,.8)].map(t=>({...t,x0:t.x-t.w/2,x1:t.x+t.w/2,z0:t.z-t.d/2,z1:t.z+t.d/2}));
const SOLID=[...WALLS,...THINGS],TALL=THINGS.filter(t=>t.tall).concat(WALLS);
// where nests stand. Yours start with four; a rival's best egg is at the back
export const NESTS=[[[-3.1,3.1],[3.1,3.1],[-3.1,6.2],[3.1,6.2],[-5.5,3.1],[5.5,3.1],[-5.5,6.2],[5.5,6.2]],...[1,2,3].map(()=>[[-5.3,3.1],[5.3,3.2],[-5.3,9.5],[5.3,9.5],[0,9.7]])].map((l,r)=>l.map(p=>at(r,...p)));
const GRADE=[0,0,1,1,2],WALK=[[0,6],[-4.6,6],[0,3],[4.6,6],[0,8.3]];
export const HOME=[-14,8.6],LOCKPAD=at(0,2.9,1.05);

/* ---------- finding the way ---------- */
const C=.5,GW=X*2/C,GH=F*2/C,BODY=.36,cell=(x,z)=>Math.max(0,Math.min(GW-1,Math.floor((x+X)/C)))+GW*Math.max(0,Math.min(GH-1,Math.floor((z+F)/C)));
const mid=c=>[(c%GW+.5)*C-X,(Math.floor(c/GW)+.5)*C-F],inside=(x,z,r)=>SOLID.some(b=>{const dx=x-Math.max(b.x0,Math.min(b.x1,x)),dz=z-Math.max(b.z0,Math.min(b.z1,z));return dx*dx+dz*dz<r*r});
const FULL=new Uint8Array(GW*GH);for(let c=0;c<FULL.length;c++)FULL[c]=inside(...mid(c),BODY+.03)?1:0;
const flows=new Map();
function flow(to){let f=flows.get(to);if(f)return f;if(flows.size>150)flows.delete(flows.keys().next().value);f=new Float32Array(GW*GH).fill(1e6);let q=[to],n=[];f[to]=0;
  while(q.length){n=[];for(const c of q){const x=c%GW,y=(c/GW)|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const a=x+i,b=y+j;if(a<0||b<0||a>=GW||b>=GH)continue;const e=a+b*GW;if(FULL[e]||i&&j&&(FULL[x+i+y*GW]||FULL[x+b*GW]))continue;const d=f[c]+(i&&j?1.414:1);if(d<f[e]-.01){f[e]=d;n.push(e)}}}q=n}
  flows.set(to,f);return f}
const hits=(b,x0,z0,x1,z1,m)=>{let a=0,c=1;for(const[p,d,l,h]of[[x0,x1-x0,b.x0-m,b.x1+m],[z0,z1-z0,b.z0-m,b.z1+m]]){if(Math.abs(d)<1e-9){if(p<l||p>h)return false}else{let s=(l-p)/d,e=(h-p)/d;if(s>e)[s,e]=[e,s];a=Math.max(a,s);c=Math.min(c,e);if(a>c)return false}}return true};
const open=(x0,z0,x1,z1)=>!SOLID.some(b=>hits(b,x0,z0,x1,z1,BODY-.02));
export const seen=(x0,z0,x1,z1)=>!TALL.some(b=>hits(b,x0,z0,x1,z1,0));
// how far one can see from here in this direction
export function look(x,z,a,far){const dx=Math.cos(a),dz=Math.sin(a);let best=far;for(const b of TALL){let lo=0,hi=best;const s=[[x,dx,b.x0,b.x1],[z,dz,b.z0,b.z1]];let ok=true;for(const[p,d,l,h]of s){if(Math.abs(d)<1e-9){if(p<l||p>h){ok=false;break}}else{let u=(l-p)/d,v=(h-p)/d;if(u>v)[u,v]=[v,u];lo=Math.max(lo,u);hi=Math.min(hi,v);if(lo>hi){ok=false;break}}}if(ok&&lo>0)best=Math.min(best,lo)}return best}
// how far the way is, and the next point to walk to
export const wayLength=(x,z,tx,tz)=>flow(free(tx,tz))[free(x,z)]*C;
function free(x,z){let c=cell(x,z);if(!FULL[c])return c;let best=c,bd=1e9;const cx=c%GW,cy=(c/GW)|0;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const a=cx+i,b=cy+j;if(a<0||b<0||a>=GW||b>=GH)continue;const e=a+b*GW;if(FULL[e])continue;const[mx,mz]=mid(e),d=(mx-x)**2+(mz-z)**2;if(d<bd){bd=d;best=e}}return best}
export function way(x,z,tx,tz){if(open(x,z,tx,tz))return[tx,tz];const f=flow(free(tx,tz));let c=free(x,z),go=mid(c);for(let n=0;n<16;n++){const cx=c%GW,cy=(c/GW)|0;let b=c;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=cx+i,d=cy+j;if(a<0||d<0||a>=GW||d>=GH)continue;const e=a+d*GW;if(FULL[e]||i&&j&&(FULL[cx+i+cy*GW]||FULL[cx+d*GW]))continue;if(f[e]<f[b])b=e}if(b===c)break;c=b;const m=mid(c);if(n<2||open(x,z,...m))go=m;else break}return go}

/* ---------- pets, eggs and the shop ---------- */
export const RARE=['Common','Uncommon','Rare','Epic','Legendary'];
export const PETS=[{k:'hamster',n:'Hamster',r:0,pay:1},{k:'chick',n:'Chick',r:0,pay:1},{k:'bunny',n:'Bunny',r:1,pay:2},{k:'frog',n:'Bow Tie Frog',r:1,pay:3},{k:'turtle',n:'Globe Turtle',r:2,pay:5},{k:'hedgehog',n:'Pencil Hedgehog',r:2,pay:6},{k:'fox',n:'Paintbrush Fox',r:3,pay:11},{k:'owl',n:'Professor Owl',r:3,pay:13},{k:'unicorn',n:'Crayon Unicorn',r:4,pay:24},{k:'dragon',n:'Book Dragon',r:4,pay:30}];
export const HATCH=[4,6,8,10,13],HEAVY=[0,.04,.09,.14,.19],GOLD=3;
export const pay=i=>PETS[i.pet].pay*(i.gold?GOLD:1);
export const SHOP={shoes:{n:'Faster shoes',d:'You run faster',cost:[30,110,320,850,2000]},nest:{n:'One more nest',d:'Room for another pet',cost:[45,150,420,1100]},bag:{n:'Egg carrier',d:'Carry one more egg at a time',cost:[60,450]},goose:{n:'Guard goose',d:'Chases thieves out of your class',cost:[90,600]},lock:{n:'Door gate',d:'Step on the red button to shut out rivals',cost:[50,260,900]}};
export const PADS=Object.keys(SHOP).map((k,i)=>({k,x:-14+(i-2)*2.55,z:12.05}));
export const DASH={time:.2,wait:3,boost:2.15},DAY=60;
export const goalOf=d=>[50,300,800,1600,2600,4000,6000,8500][d-1]||Math.round(8500*1.4**(d-8)/100)*100;
const REACH=.86,LOCK=[0,9,13,18],GOOSE=[0,12,5];

export function newGame(rnd=Math.random,opt={}){
  let id=0;const pick=l=>l[Math.floor(rnd()*l.length)],rr=(a,b)=>a+(b-a)*rnd(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const kid=(r,x,z)=>({r,x,z,vx:0,vz:0,face:r?0:-Math.PI/2,bag:[],down:0,fly:null,mode:'home',sus:0,wait:rr(0,1),wp:0,prey:null,goal:null,grab:0,calm:0,slip:0});
  const G={t:0,phase:'ready',day:1,time:DAY,teach:0,coins:0,earned:0,today:0,stolen:0,caught:0,tagged:0,lostPets:0,hatched:0,events:[],lv:{shoes:0,nest:0,bag:0,goose:0,lock:0},gold:null,pools:[],
    me:Object.assign(kid(0,HOME[0],HOME[1]),{dash:0,dashWait:0,pad:null,padT:0}),rivals:[1,2,3].map(r=>{const[x,z]=at(r,...WALK[0]);return kid(r,x,z)}),
    rooms:ROOMS.map((q,r)=>({nest:NESTS[r].map(()=>null),fill:NESTS[r].map(()=>0)})),gate:0,gateWait:0,goose:{x:HOME[0],z:7.7,face:0,wait:0,t:0},raid:14,goldAt:0,best:{pay:0}};
  const say=(k,o={})=>G.events.push({k,...o}),me=G.me;
  const egg=(r,o={})=>{const c=PETS.map((p,i)=>i).filter(i=>PETS[i].r===r);return{id:++id,k:'egg',r,pet:pick(c),gold:rnd()<.06,t:HATCH[r],age:0,from:-1,...o}};
  // better eggs further away, deeper in the room and later in the game
  const lay=(r,j)=>{const L=(r-1)+GRADE[j]*.5+(G.day-1)*.28,q=Math.min(4,Math.floor(L*.55+rnd()**2*1.6)),i=egg(q);if(rnd()<.3){i.k='pet';i.t=0}i.from=r;return i};
  G.slots=()=>4+G.lv.nest;G.cap=()=>1+G.lv.bag;G.income=()=>G.rooms[0].nest.reduce((s,i)=>s+(i&&i.k==='pet'?pay(i):0),0);
  G.price=k=>SHOP[k].cost[G.lv[k]]??null;
  G.speed=()=>(5.3+.72*G.lv.shoes)*(1-Math.min(.4,me.bag.reduce((s,i)=>s+HEAVY[i.r],0)));
  G.sight=()=>Math.min(8.4,6+.3*(G.day-1));G.angle=.56;
  const rivalSpeed=k=>Math.min(8.9,4.9+.36*(G.day-1)+(k.r-1)*.22);
  const earn=(n,what,x,z)=>{G.coins+=n;G.earned+=n;G.today+=n;if(what)say('coins',{n,what,x,z})};
  for(let r=1;r<4;r++)G.rooms[r].nest=G.rooms[r].nest.map((_,j)=>lay(r,j));

  G.start=(teach=false)=>{G.phase='run';if(teach){G.teach=1;G.rooms[1].nest[0]=egg(0,{from:1,gold:false});G.rooms[1].nest[1]=egg(0,{from:1,gold:false})}say('day',{day:1})};
  const slide=(k,dt)=>{k.x+=k.vx*dt;k.z+=k.vz*dt;for(let n=0;n<2;n++)for(const b of SOLID){const nx=Math.max(b.x0,Math.min(b.x1,k.x)),nz=Math.max(b.z0,Math.min(b.z1,k.z)),dx=k.x-nx,dz=k.z-nz,d=Math.hypot(dx,dz);if(d>=BODY)continue;
      if(d>1e-6){k.x=nx+dx/d*BODY;k.z=nz+dz/d*BODY}else{const o=[[k.x-b.x0,-1,0],[b.x1-k.x,1,0],[k.z-b.z0,0,-1],[b.z1-k.z,0,1]].sort((p,q)=>p[0]-q[0])[0];k.x+=o[1]*(o[0]+BODY);k.z+=o[2]*(o[0]+BODY)}}
    // a shut gate stops rivals both ways
    if(k.r&&G.gate>0&&Math.abs(k.x+14)<D+.3&&Math.abs(k.z-Z)<.6){const o=k.side<Z?-1:1;k.z=Z+o*.6;k.vz=0}else k.side=k.z};
  const drive=(k,wx,wz,v,dt)=>{const wet=G.pools.some(p=>(p.x-k.x)**2+(p.z-k.z)**2<p.r*p.r),q=1-Math.exp(-dt*(wet?1.6:15));if(wet&&!k.slip&&Math.hypot(k.vx,k.vz)>2){k.slip=1;say('slip',{x:k.x,z:k.z,me:!k.r})}if(!wet)k.slip=0;k.vx+=(wx*v-k.vx)*q;k.vz+=(wz*v-k.vz)*q;slide(k,dt)};
  const walk=(k,x,z,v,dt)=>{const[a,b]=way(k.x,k.z,x,z),dx=a-k.x,dz=b-k.z,l=Math.hypot(dx,dz);if(l<.05){drive(k,0,0,0,dt);return}drive(k,dx/l,dz/l,Math.min(v,l/dt*.5),dt);const f=Math.atan2(dz,dx);k.face+=Math.atan2(Math.sin(f-k.face),Math.cos(f-k.face))*(1-Math.exp(-dt*9))};
  // thrown out: a short flight to the hallway in front of the door
  const toss=(k,r,t)=>{const o=ROOMS[r];k.fly={x0:k.x,z0:k.z,x1:o.x+rr(-1,1),z1:o.s*(Z-1.5),t:0,T:.75};k.down=t;k.vx=k.vz=0;k.pad=null};
  const giveBack=k=>{for(const i of k.bag){const R=i.from>=0?G.rooms[i.from]:null;if(!R)continue;const n=i.from?R.nest.length:G.slots();let j=R.nest.findIndex((q,j)=>!q&&j<n&&j===i.slot);if(j<0)j=R.nest.findIndex((q,j)=>!q&&j<n);if(j>=0){R.nest[j]=i;i.age=0;say('back',{i,x:NESTS[i.from][j][0],z:NESTS[i.from][j][1],mine:!i.from})}}k.bag=[]};
  const settle=k=>{k.mode=roomAt(k.x,k.z)===k.r?'home':'return';k.prey=null;k.goal=null;k.sus=0;k.wait=.4};
  const store=(k)=>{const R=G.rooms[k.r];for(const i of k.bag){const j=R.nest.findIndex(q=>!q);if(j>=0){i.lost=i.from===0;i.from=k.r;R.nest[j]=i;i.age=0}}k.bag=[]};

  function grabFrom(k,r,j){const i=G.rooms[r].nest[j];G.rooms[r].nest[j]=null;G.rooms[r].fill[j]=rr(8,13);i.from=r;i.slot=j;k.bag.push(i);say('grab',{x:k.x,z:k.z,i,me:!k.r,r,by:k.r})}
  function place(i){const R=G.rooms[0],n=G.slots();let j=-1,bd=1e9;for(let a=0;a<n;a++)if(!R.nest[a]){const d=(NESTS[0][a][0]-me.x)**2+(NESTS[0][a][1]-me.z)**2;if(d<bd){bd=d;j=a}}
    if(j<0){// every nest is taken: the weakest pet makes room, or the egg is sold
      const v=q=>PETS[q.pet].pay*(q.k==='pet'&&q.gold?GOLD:1);let w=0;for(let a=1;a<n;a++)if(v(R.nest[a])<v(R.nest[w]))w=a;const old=R.nest[w],low=PETS.find(p=>p.r===i.r).pay;if((i.k==='pet'?v(i):low)>v(old)){earn(v(old)*8,'sold',...NESTS[0][w]);say('sold',{i:old});j=w}else{earn(v(i)*8,'sold',me.x,me.z);say('sold',{i});return}}
    i.from=0;i.slot=j;i.lost=false;i.age=0;R.nest[j]=i;say('placed',{i,x:NESTS[0][j][0],z:NESTS[0][j][1]})}

  function player(dt,I){
    if(me.fly)return fly(me,dt);if(me.down>0){me.down-=dt;me.vx=me.vz=0;return}
    let x=I.mx||0,z=I.mz||0;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
    me.dashWait=Math.max(0,me.dashWait-dt);if(I.dash&&me.dashWait<=0&&l>.1){me.dash=DASH.time;me.dashWait=DASH.wait;me.dx=x/(l>1?1:l);me.dz=z/(l>1?1:l);say('dash',{x:me.x,z:me.z})}
    if(me.dash>0){me.dash-=dt;const v=G.speed()*DASH.boost;me.vx=me.dx*v;me.vz=me.dz*v;slide(me,dt)}else drive(me,x,z,G.speed(),dt);
    if(l>.1)me.face=Math.atan2(z,x);
    const here=roomAt(me.x,me.z);
    if(here>0&&me.bag.length<G.cap())for(let j=0;j<NESTS[here].length;j++){const i=G.rooms[here].nest[j];if(!i||(NESTS[here][j][0]-me.x)**2+(NESTS[here][j][1]-me.z)**2>1)continue;grabFrom(me,here,j);G.stolen++;if(G.teach===1){G.teach=2;say('teach',{n:2})}break}
    if(G.gold&&me.bag.length<G.cap()&&dist(me,G.gold)<1.05){me.bag.push(G.gold.i);G.gold=null;say('goldgot',{me:true})}
    if(here===0&&me.bag.length&&NESTS[0].some((n,j)=>j<G.slots()&&(n[0]-me.x)**2+(n[1]-me.z)**2<2.4)){place(me.bag.shift());if(G.teach===2){G.teach=3;G.rooms[0].nest.forEach(i=>{if(i)i.t=Math.min(i.t,3)});say('teach',{n:3})}}
    // the shop: stand on a mat to buy
    const p=PADS.find(p=>Math.abs(p.x-me.x)<1&&Math.abs(p.z-me.z)<.95);if((p&&p.k)!==me.pad){me.pad=p?p.k:null;me.padT=0;me.bought=false;if(p&&G.price(p.k)>G.coins)say('poor')}
    if(p&&!me.bought&&G.price(p.k)!==null&&G.coins>=G.price(p.k)){me.padT+=dt/.5;if(me.padT>=1){G.coins-=G.price(p.k);G.lv[p.k]++;me.padT=0;me.bought=true;say('bought',{what:p.k,x:p.x,z:p.z});if(G.teach===4)done()}}
    if(G.lv.lock&&G.gate<=0&&G.gateWait<=0&&Math.hypot(LOCKPAD[0]-me.x,LOCKPAD[1]-me.z)<.75){G.gate=LOCK[G.lv.lock];say('gate',{on:true})}
  }
  function done(){G.teach=0;say('teach',{n:0})}
  function fly(k,dt){const f=k.fly;f.t+=dt/f.T;const q=Math.min(1,f.t);k.x=f.x0+(f.x1-f.x0)*q;k.z=f.z0+(f.z1-f.z0)*q;k.y=Math.sin(Math.PI*q)*2.3;if(f.t>=1){k.fly=null;k.y=0;k.side=k.z;say('thud',{x:k.x,z:k.z,me:!k.r})}}
  function caught(k,by){// a rival is caught by you or by the goose
    const loot=k.bag.some(i=>i.from===0),gold=k.bag.find(i=>i.from<0);if(gold&&by===me&&me.bag.length<G.cap()){me.bag.push(gold);k.bag=k.bag.filter(i=>i!==gold);say('goldgot',{me:true})}giveBack(k);G.caught++;say('caught',{x:k.x,z:k.z,r:k.r,loot,goose:by!==me});earn(5+G.day*5,'caught',k.x,k.z);if(roomAt(k.x,k.z)===0)toss(k,0,1.5);else k.down=1.9;settle(k)}
  function meCaught(k){G.tagged++;const had=me.bag.length,here=roomAt(me.x,me.z),gold=me.bag.find(i=>i.from<0);if(gold){me.bag=me.bag.filter(i=>i!==gold);k.bag.push(gold)}giveBack(me);say('ouch',{x:me.x,z:me.z,r:k.r,had});if(here>0)toss(me,here,1);else{me.down=1.4;me.vx=me.vz=0}me.dash=0;settle(k);if(gold)k.mode='flee';k.calm=2.6;if(G.teach===2){G.teach=1;say('teach',{n:1})}}

  function rival(k,dt){
    if(k.fly)return fly(k,dt);if(k.down>0){k.down-=dt;k.vx=k.vz=0;return}k.calm=Math.max(0,k.calm-dt);
    const v=rivalSpeed(k),here=roomAt(k.x,k.z),own=here===k.r;
    // who is in the room that should not be
    if(own&&k.mode!=='chase'&&!k.bag.length&&k.calm<=0){let top=null,most=0;for(const o of[me,...G.rivals]){if(o===k||o.fly||o.down>0||roomAt(o.x,o.z)!==k.r||o.mode==='chase')continue;const d=dist(o,k),a=Math.atan2(o.z-k.z,o.x-k.x)-k.face,off=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if((d<G.sight()&&off<G.angle||d<1.35)&&seen(k.x,k.z,o.x,o.z)){const w=1/(.16+.42*d/G.sight());if(w>most){most=w;top=o}}}
      if(top){k.sus+=most*dt*(1+.06*(G.day-1));if(top===me&&k.sus>.25&&!k.asked){k.asked=true;say('huh',{x:k.x,z:k.z,r:k.r})}if(k.sus>=1){k.mode='chase';k.prey=top;k.lost=0;say('spotted',{r:k.r,x:k.x,z:k.z,me:top===me})}}else{k.sus=Math.max(0,k.sus-dt*.8);if(k.sus<=0)k.asked=false}}
    if(k.mode==='home'){if(!own){k.mode='return';return}
      if(G.teach===1&&k.r===1){const[x,z]=at(1,0,8.3);k.wait=1;if(Math.hypot(x-k.x,z-k.z)>.4)walk(k,x,z,3,dt);else{drive(k,0,0,0,dt);k.face+=Math.atan2(Math.sin(-Math.PI/2-k.face),Math.cos(-Math.PI/2-k.face))*dt*4}return}
      if(k.sus>.15){drive(k,0,0,0,dt);return}                                       // stops and stares
      if(k.wait>0){k.wait-=dt;drive(k,0,0,0,dt);k.face+=Math.sin(k.wait*2.1+k.r)*dt*(1.5+.08*G.day);if(k.wait<=0){let n;do n=Math.floor(rnd()*WALK.length);while(n===k.wp);k.wp=n}return}
      const[x,z]=at(k.r,...WALK[k.wp]);if(Math.hypot(x-k.x,z-k.z)<.35){k.wait=Math.max(.5,rr(1.1,2.4)-.1*G.day);return}walk(k,x,z,2.1+.12*G.day,dt);return}
    if(k.mode==='chase'){const o=k.prey,there=roomAt(o.x,o.z),near=dist(o,k),gold=o.bag.some(i=>i.from<0);if(o.fly||o.down>0||o===me&&there===0||near>11||!o.bag.length&&there!==k.r){k.lost+=dt;if(o.fly||o.down>0||o===me&&there===0||k.lost>.5){if(o===me)say('safe',{gold});return settle(k)}}else k.lost=0;
      walk(k,o.x+o.vx*.12,o.z+o.vz*.12,v,dt);if(near<REACH){if(o===me)meCaught(k);else{giveBack(o);toss(o,k.r,1.6);say('bump',{x:o.x,z:o.z});settle(o);settle(k)}}return}
    if(k.mode==='return'){const[x,z]=at(k.r,0,5.6);if(own&&Math.hypot(x-k.x,z-k.z)<.8){k.mode='home';k.wait=.8;return}walk(k,x,z,v*.8,dt);return}
    if(k.mode==='flee'){if(!k.bag.length)return settle(k);if(own){const j=G.rooms[k.r].nest.findIndex(q=>!q),[x,z]=NESTS[k.r][j<0?4:j];if(Math.hypot(x-k.x,z-k.z)<1.1||j<0){const mine=k.bag.some(i=>i.from===0);store(k);if(mine){G.lostPets++;say('gone',{r:k.r})}return settle(k)}walk(k,x,z,v,dt);return}
      const[x,z]=at(k.r,0,5.6);walk(k,x,z,v*(1-.1*k.bag.length)*.94,dt);return}
    if(k.mode==='gold'){if(!G.gold){if(me.bag.some(i=>i.from<0)&&roomAt(me.x,me.z)!==0&&dist(me,k)<9){k.mode='chase';k.prey=me;k.lost=0;say('spotted',{r:k.r,x:k.x,z:k.z,me:true});return}return settle(k)}walk(k,G.gold.x,G.gold.z,v*.92,dt);if(dist(k,G.gold)<.8){k.bag.push(G.gold.i);G.gold=null;k.mode='flee';say('goldgot',{r:k.r})}return}
    if(k.mode==='raid'){const R=G.rooms[k.target];if(k.goal===null||!R.nest[k.goal]){let b=-1,bv=-1;R.nest.forEach((i,j)=>{if(!i)return;const w=pay(i)*(i.k==='pet'?1:.7)*rr(.6,1.4);if(w>bv){bv=w;b=j}});if(b<0)return settle(k);k.goal=b;k.grab=0}
      if(k.target===0&&G.gate>0&&here!==0)return settle(k);
      if(k.target===0&&here===0&&!k.told){k.told=true;say('thief',{r:k.r})}
      const[x,z]=NESTS[k.target][k.goal];if(Math.hypot(x-k.x,z-k.z)<.95){drive(k,0,0,0,dt);k.grab+=dt/Math.max(.45,1-.05*G.day);if(k.grab>=1){grabFrom(k,k.target,k.goal);if(!k.target)say('stolen',{r:k.r,i:k.bag[k.bag.length-1]});k.mode='flee'}}else{k.grab=0;walk(k,x,z,v*.9,dt)}return}
  }
  function goose(dt){const g=G.goose;if(!G.lv.goose)return;g.wait=Math.max(0,g.wait-dt);g.t+=dt;const o=g.wait<=0?G.rivals.find(k=>!k.fly&&k.down<=0&&roomAt(k.x,k.z)===0&&(k.mode==='raid'||k.bag.some(i=>i.from===0))):null;const go=(x,z,v)=>{const[a,b]=way(g.x,g.z,x,z),dx=a-g.x,dz=b-g.z,l=Math.hypot(dx,dz);g.v=l>.1?v:0;if(l>.1){g.x+=dx/l*Math.min(l,v*dt);g.z+=dz/l*Math.min(l,v*dt);g.face=Math.atan2(dz,dx)}};
    if(o){if(!g.on)say('honk',{x:g.x,z:g.z});g.on=true;go(o.x,o.z,5.6+.36*G.day);if(dist(g,o)<.95){caught(o,g);g.wait=GOOSE[G.lv.goose]}}else{g.on=false;const a=g.t*.35;go(HOME[0]+Math.sin(a)*1.7,7.7+Math.cos(a)*2.2,1.2)}}

  function world(dt){
    G.rooms.forEach((R,r)=>R.nest.forEach((i,j)=>{if(!i){if(r&&(R.fill[j]-=dt)<=0){R.nest[j]=lay(r,j)}return}i.age+=dt;
      if(!r){if(i.k==='egg'){i.t-=dt;if(i.t<=0){i.k='pet';i.age=0;G.hatched++;if(pay(i)>G.best.pay)G.best={pay:pay(i),n:(i.gold?'Golden ':'')+PETS[i.pet].n};say('hatch',{i,x:NESTS[0][j][0],z:NESTS[0][j][1]});if(G.teach===3){G.teach=4;G.coins+=Math.max(0,30-G.coins);say('teach',{n:4})}}}
        else{i.acc=(i.acc||0)+dt;if(i.acc>=1){i.acc-=1;const n=pay(i);earn(n);say('earn',{n,x:NESTS[0][j][0],z:NESTS[0][j][1]})}}}}));
    if(G.gate>0){G.gate-=dt;if(G.gate<=0){G.gateWait=14;say('gate',{on:false})}}else G.gateWait=Math.max(0,G.gateWait-dt);
    if(G.teach)return;
    const was=G.time;G.time-=dt;if(G.time<10&&Math.ceil(was)!==Math.ceil(G.time)&&G.time>0)say('tick');
    // who goes out to steal
    if((G.raid-=dt)<=0){const busy=G.rivals.filter(k=>k.mode==='raid'||k.mode==='flee').length;if(busy>=(G.day>6?3:G.day>3?2:1))G.raid=2;else{const k=pick(G.rivals.filter(k=>k.mode==='home'&&k.sus<.15&&k.down<=0&&!k.fly));if(!k)G.raid=1.5;else{const rich=G.rooms[0].nest.some(Boolean)&&G.gate<=0;k.target=rich&&rnd()<.78?0:pick([1,2,3].filter(r=>r!==k.r));k.mode='raid';k.goal=null;k.told=false;G.raid=Math.max(5,17-1.7*G.day)*rr(.8,1.25)}}}
    if(G.goldAt&&G.time<G.goldAt){G.goldAt=0;const[x,z]=pick([[0,8],[14.5,-7.3],[0,0],[15.5,-10.6]]);G.gold={x,z,i:egg(Math.min(3,Math.floor(rnd()*1.4+G.day*.35)),{gold:true,shine:true})};say('gold',{x,z});const n=G.day>4?2:1;G.rivals.filter(k=>k.mode==='home').sort(()=>rnd()-.5).slice(0,n).forEach(k=>{k.mode='gold';k.wait=0})}
    if(G.time<=0){if(G.today<goalOf(G.day)){G.phase='over';G.time=0;say('over');return}
      G.day++;G.today=0;G.time=DAY;G.goldAt=G.day>1?rr(30,44):0;G.pools=[];if(G.day>2){const n=Math.min(4,G.day-1);for(let i=0;i<n;i++)G.pools.push({x:-9+i*27/n+rr(0,3.5),z:rr(-1.2,1.2),r:rr(.9,1.25)})}say('day',{day:G.day})}
  }
  G.step=(dt,I={})=>{if(G.phase!=='run')return;G.t+=dt;player(dt,I);for(const k of G.rivals)rival(k,dt);goose(dt);
    // you catch thieves by running into them
    if(!me.fly&&me.down<=0)for(const k of G.rivals)if(!k.fly&&k.down<=0&&k.mode!=='chase'&&dist(me,k)<REACH&&(k.bag.some(i=>i.from===0||i.from<0)||roomAt(k.x,k.z)===0&&k.mode==='raid'))caught(k,me);
    world(dt)};
  G.skipShop=()=>{if(G.teach===4)done()};
  return G}
