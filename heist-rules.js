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
// where nests stand. Yours start with four; a rival's best egg is at the back
export const NESTS=[[[-3.1,3.1],[3.1,3.1],[-3.1,6.2],[3.1,6.2],[-5.5,3.1],[5.5,3.1],[-5.5,6.2],[5.5,6.2]],...[1,2,3].map(()=>[[-5.3,3.1],[5.3,3.2],[-5.3,9.5],[5.3,9.5],[0,9.7]])].map((l,r)=>l.map(p=>at(r,...p)));
const GRADE=[0,0,1,1,2],WALK=[[0,6],[-4.6,6],[0,3],[4.6,6],[0,8.3]];
export const HOME=[-14,8.6],LOCKPAD=at(0,2.9,1.05);

/* ---------- finding the way ----------
   A school is its walls and furniture, with everything that depends on where they stand. */
const C=.5,GW=X*2/C,GH=F*2/C,BODY=.36,cell=(x,z)=>Math.max(0,Math.min(GW-1,Math.floor((x+X)/C)))+GW*Math.max(0,Math.min(GH-1,Math.floor((z+F)/C)));
const mid=c=>[(c%GW+.5)*C-X,(Math.floor(c/GW)+.5)*C-F];
const hits=(b,x0,z0,x1,z1,m)=>{let a=0,c=1;for(const[p,d,l,h]of[[x0,x1-x0,b.x0-m,b.x1+m],[z0,z1-z0,b.z0-m,b.z1+m]]){if(Math.abs(d)<1e-9){if(p<l||p>h)return false}else{let s=(l-p)/d,e=(h-p)/d;if(s>e)[s,e]=[e,s];a=Math.max(a,s);c=Math.min(c,e);if(a>c)return false}}return true};
function makeSchool(WALLS,THINGS){
const SOLID=[...WALLS,...THINGS],TALL=THINGS.filter(t=>t.tall).concat(WALLS),inside=(x,z,r)=>SOLID.some(b=>{const dx=x-Math.max(b.x0,Math.min(b.x1,x)),dz=z-Math.max(b.z0,Math.min(b.z1,z));return dx*dx+dz*dz<r*r});
const FULL=new Uint8Array(GW*GH);for(let c=0;c<FULL.length;c++)FULL[c]=inside(...mid(c),BODY+.03)?1:0;
const flows=new Map();
function flow(to){let f=flows.get(to);if(f)return f;if(flows.size>150)flows.delete(flows.keys().next().value);f=new Float32Array(GW*GH).fill(1e6);let q=[to],n=[];f[to]=0;
  while(q.length){n=[];for(const c of q){const x=c%GW,y=(c/GW)|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const a=x+i,b=y+j;if(a<0||b<0||a>=GW||b>=GH)continue;const e=a+b*GW;if(FULL[e]||i&&j&&(FULL[x+i+y*GW]||FULL[x+b*GW]))continue;const d=f[c]+(i&&j?1.414:1);if(d<f[e]-.01){f[e]=d;n.push(e)}}}q=n}
  flows.set(to,f);return f}
const open=(x0,z0,x1,z1)=>!SOLID.some(b=>hits(b,x0,z0,x1,z1,BODY-.02));
const seen=(x0,z0,x1,z1)=>!TALL.some(b=>hits(b,x0,z0,x1,z1,0));
// how far one can see from here in this direction
function look(x,z,a,far){const dx=Math.cos(a),dz=Math.sin(a);let best=far;for(const b of TALL){let lo=0,hi=best;const s=[[x,dx,b.x0,b.x1],[z,dz,b.z0,b.z1]];let ok=true;for(const[p,d,l,h]of s){if(Math.abs(d)<1e-9){if(p<l||p>h){ok=false;break}}else{let u=(l-p)/d,v=(h-p)/d;if(u>v)[u,v]=[v,u];lo=Math.max(lo,u);hi=Math.min(hi,v);if(lo>hi){ok=false;break}}}if(ok&&lo>0)best=Math.min(best,lo)}return best}
// how far the way is, and the next point to walk to
const wayLength=(x,z,tx,tz)=>flow(free(tx,tz))[free(x,z)]*C;
function free(x,z){let c=cell(x,z);if(!FULL[c])return c;let best=c,bd=1e9;const cx=c%GW,cy=(c/GW)|0;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const a=cx+i,b=cy+j;if(a<0||b<0||a>=GW||b>=GH)continue;const e=a+b*GW;if(FULL[e])continue;const[mx,mz]=mid(e),d=(mx-x)**2+(mz-z)**2;if(d<bd){bd=d;best=e}}return best}
function way(x,z,tx,tz){if(open(x,z,tx,tz))return[tx,tz];const f=flow(free(tx,tz));let c=free(x,z),go=mid(c);for(let n=0;n<16;n++){const cx=c%GW,cy=(c/GW)|0;let b=c;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=cx+i,d=cy+j;if(a<0||d<0||a>=GW||d>=GH)continue;const e=a+d*GW;if(FULL[e]||i&&j&&(FULL[cx+i+cy*GW]||FULL[cx+d*GW]))continue;if(f[e]<f[b])b=e}if(b===c)break;c=b;const m=mid(c);if(n<2||open(x,z,...m))go=m;else break}return go}
// pushes a body out of walls and furniture
function push(k){for(let n=0;n<2;n++)for(const b of SOLID){const nx=Math.max(b.x0,Math.min(b.x1,k.x)),nz=Math.max(b.z0,Math.min(b.z1,k.z)),dx=k.x-nx,dz=k.z-nz,d=Math.hypot(dx,dz);if(d>=BODY)continue;
    if(d>1e-6){k.x=nx+dx/d*BODY;k.z=nz+dz/d*BODY}else{const o=[[k.x-b.x0,-1,0],[b.x1-k.x,1,0],[k.z-b.z0,0,-1],[b.z1-k.z,0,1]].sort((p,q)=>p[0]-q[0])[0];k.x+=o[1]*(o[0]+BODY);k.z+=o[2]*(o[0]+BODY)}}}
return{WALLS,THINGS,seen,look,way,wayLength,push}}
export const SOLO=makeSchool(WALLS,THINGS),{seen,look,way,wayLength}=SOLO;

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

const FIRST=Math.min(...Object.values(SHOP).map(s=>s.cost[0]));   // the cheapest thing in the shop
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
  // the lesson has no clock, so coins from it never reach the score or the goal, and the purse stops at what the first purchase needs
  const earn=(n,what,x,z)=>{if(G.teach){n=Math.max(0,Math.min(n,FIRST-G.coins));G.coins+=n}else{G.coins+=n;G.earned+=n;G.today+=n}if(what&&n)say('coins',{n,what,x,z});return n};
  for(let r=1;r<4;r++)G.rooms[r].nest=G.rooms[r].nest.map((_,j)=>lay(r,j));

  G.start=(teach=false)=>{G.phase='run';if(teach){G.teach=1;G.rooms[1].nest[0]=egg(0,{from:1,gold:false});G.rooms[1].nest[1]=egg(0,{from:1,gold:false})}say('day',{day:1})};
  const slide=(k,dt)=>{k.x+=k.vx*dt;k.z+=k.vz*dt;SOLO.push(k);
    // a shut gate stops rivals both ways
    if(k.r&&G.gate>0&&Math.abs(k.x+14)<D+.3&&Math.abs(k.z-Z)<.6){const o=k.side<Z?-1:1;k.z=Z+o*.6;k.vz=0}else k.side=k.z};
  const drive=(k,wx,wz,v,dt)=>{const wet=G.pools.some(p=>(p.x-k.x)**2+(p.z-k.z)**2<p.r*p.r),q=1-Math.exp(-dt*(wet?1.6:15));if(wet&&!k.slip&&Math.hypot(k.vx,k.vz)>2){k.slip=1;say('slip',{x:k.x,z:k.z,me:!k.r})}if(!wet)k.slip=0;k.vx+=(wx*v-k.vx)*q;k.vz+=(wz*v-k.vz)*q;slide(k,dt)};
  const walk=(k,x,z,v,dt)=>{const[a,b]=way(k.x,k.z,x,z),dx=a-k.x,dz=b-k.z,l=Math.hypot(dx,dz);if(l<.05){drive(k,0,0,0,dt);return}drive(k,dx/l,dz/l,Math.min(v,l/dt*.5),dt);const f=Math.atan2(dz,dx);k.face+=Math.atan2(Math.sin(f-k.face),Math.cos(f-k.face))*(1-Math.exp(-dt*9))};
  // thrown out: a short flight to the hallway in front of the door
  const toss=(k,r,t)=>{const o=ROOMS[r];k.fly={x0:k.x,z0:k.z,x1:o.x+rr(-1,1),z1:o.s*(Z-1.5),t:0,T:.75};k.down=t;k.vx=k.vz=0;k.pad=null};
  // things go back to the nest they came from; your own is paid out if you have no free nest left
  const giveBack=k=>{let paid=0;for(const i of k.bag){const R=i.from>=0?G.rooms[i.from]:null;if(!R)continue;const n=i.from?R.nest.length:G.slots();let j=R.nest.findIndex((q,j)=>!q&&j<n&&j===i.slot);if(j<0)j=R.nest.findIndex((q,j)=>!q&&j<n);if(j>=0){R.nest[j]=i;i.age=0;say('back',{i,x:NESTS[i.from][j][0],z:NESTS[i.from][j][1],mine:!i.from})}else if(!i.from)paid+=earn((i.k==='pet'?pay(i):PETS.find(p=>p.r===i.r).pay)*8,'paid',k.x,k.z-.9)}k.bag=[];return paid};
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
    const loot=k.bag.some(i=>i.from===0),gold=k.bag.find(i=>i.from<0);if(gold&&by===me&&me.bag.length<G.cap()){me.bag.push(gold);k.bag=k.bag.filter(i=>i!==gold);say('goldgot',{me:true})}const paid=giveBack(k);G.caught++;say('caught',{x:k.x,z:k.z,r:k.r,loot,paid,goose:by!==me});earn(5+G.day*5,'caught',k.x,k.z);if(roomAt(k.x,k.z)===0)toss(k,0,1.5);else k.down=1.9;settle(k)}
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
      walk(k,o.x+o.vx*.12,o.z+o.vz*.12,v,dt);if(near<REACH){if(o===me)meCaught(k);else{const paid=giveBack(o);if(paid)say('paid',{n:paid});toss(o,k.r,1.6);say('bump',{x:o.x,z:o.z});settle(o);settle(k)}}return}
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
      if(!r){if(i.k==='egg'){i.t-=dt;if(i.t<=0){i.k='pet';i.age=0;G.hatched++;if(pay(i)>G.best.pay)G.best={pay:pay(i),n:(i.gold?'Golden ':'')+PETS[i.pet].n};say('hatch',{i,x:NESTS[0][j][0],z:NESTS[0][j][1]});}}
        else{i.acc=(i.acc||0)+dt;if(i.acc>=1){i.acc-=1;const n=earn(pay(i));if(n)say('earn',{n,x:NESTS[0][j][0],z:NESTS[0][j][1]})}}}}));
    // nothing left to hatch (a stolen pet needs no hatching): on to the shop, or the end if something was bought already
    if(G.teach===3&&!G.rooms[0].nest.some(i=>i&&i.k==='egg')){if(Object.values(G.lv).some(Boolean))done();else{G.teach=4;G.coins=Math.max(FIRST,G.coins);say('teach',{n:4})}}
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

/* ==================== a match ====================
   Two to four students, one classroom each; the computer plays the empty rooms. All four classrooms are laid out alike, with one door each. Loose eggs lie in the hallway, the
   cafeteria and the library, pets can be stolen from any classroom, and whoever earned the most coins when the time is up wins.
   The match server runs this (rumble-server/src/room.js), or the challenger's computer if the server is out of reach. Keep it free of imports. */
export const MATCH={time:240,count:3,grab:.7},SLOTS=['a','b','c','d'];
const ALL=[0,1,2,3];
export const MNESTS=ALL.map(r=>[[-3.1,3.1],[3.1,3.1],[-3.1,6.2],[3.1,6.2],[-5.5,3.1],[5.5,3.1],[-5.5,6.2],[5.5,6.2]].map(p=>at(r,...p))),MHOME=ALL.map(r=>at(r,0,7.6)),MLOCK=ALL.map(r=>at(r,2.9,1.05));
export const MPADS=ALL.map(r=>Object.keys(SHOP).map((k,i)=>{const[x,z]=at(r,(i-2)*2.55,9.05);return{k,x,z}}));
export const ARENA=makeSchool([...WALLS.filter(w=>!(Math.abs(Math.abs((w.x0+w.x1)/2)-7)<.01&&w.x1-w.x0<.3)),...[[-7,-F,-7,-Z],[7,-F,7,-Z],[-7,Z,-7,F],[7,Z,7,F]].map(w=>wall(...w))],
  [...THINGS.filter(t=>t.r<0||['artshelf','skeleton','cello'].includes(t.k)),...[[0,'shelf',2.6,.7],[1,'easel',1.7,.9],[2,'labshelf',2.6,.8],[3,'amp',2.2,.9]].map(([r,k,w,d])=>{const t=put(r,k,0,4.7,w,d,true);return{...t,x0:t.x-w/2,x1:t.x+w/2,z0:t.z-d/2,z1:t.z+d/2}})]);
// where loose eggs lie, and how good they are there. Chosen so that every classroom wins about as often (tools/heist/match.mjs)
export const SPOTS=[[-19.2,0,1.2],[-9.5,.4,1.2],[-5.6,6,1.2],[-3,10.2,1.5],[2.5,.6,1],[16.6,-9,.5],[-17,-1.5,.3],[12.4,-11.4,.7]].map(([x,z,g])=>({x,z,g}));
const round=(v,n=1000)=>Math.round(v*n)/n;

// who: four of {ai}. Room r belongs to kid r
export function newMatch(rnd=Math.random,who=ALL.map(()=>({ai:true}))){
  let id=0,no=0;const pick=l=>l[Math.floor(rnd()*l.length)],rr=(a,b)=>a+(b-a)*rnd(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),V=ARENA;
  const G={t:0,phase:'wait',time:MATCH.time,count:MATCH.count,events:[],gold:null,goldAt:MATCH.time-rr(55,65),pools:[],rooms:ALL.map(()=>({nest:Array(8).fill(null)})),spots:SPOTS.map((_,j)=>({egg:null,fill:j%2?rr(2,5):0})),
    kids:ALL.map(r=>({r,ai:!!who[r].ai,x:MHOME[r][0],z:MHOME[r][1],vx:0,vz:0,y:0,face:ROOMS[r].s<0?Math.PI/2:-Math.PI/2,bag:[],down:0,fly:null,safe:0,slip:0,dash:0,dashWait:0,dx:0,dz:0,grab:0,at:null,pad:null,padT:0,bought:false,
      coins:0,earned:0,stolen:0,caught:0,hatched:0,lv:{shoes:0,nest:0,bag:0,goose:0,lock:0},gate:0,gateWait:0,goose:{x:at(r,0,6.4)[0],z:at(r,0,6.4)[1],face:0,wait:0,t:0,v:0,on:false}}))};
  let quiet=false;const say=(k,o={})=>{if(!quiet)G.events.push({k,n:++no,...o})};
  const egg=(q,o={})=>({id:++id,k:'egg',r:q,pet:pick(PETS.map((p,i)=>i).filter(i=>PETS[i].r===q)),gold:rnd()<.05,t:HATCH[q],age:0,from:-2,...o});
  G.slots=r=>4+G.kids[r].lv.nest;G.cap=k=>1+k.lv.bag;G.cost=(k,w)=>SHOP[w].cost[k.lv[w]]??null;G.income=r=>G.rooms[r].nest.reduce((s,i)=>s+(i&&i.k==='pet'?pay(i):0),0);
  G.speedOf=k=>(5.3+.72*k.lv.shoes)*(1-Math.min(.4,k.bag.reduce((s,i)=>s+HEAVY[i.r],0)))*(k.ai?.86:1);
  G.rank=()=>[...G.kids].sort((a,b)=>b.earned-a.earned||b.coins-a.coins||a.r-b.r);
  for(const r of ALL)for(const j of[0,1])G.rooms[r].nest[j]=egg(0,{t:2+j*3,from:r,gold:false,age:9});

  /* moving: also used by a player's own screen, which shows their steps before the server has seen them. So nothing random in here */
  const slide=(k,dt)=>{const z=k.z;k.x+=k.vx*dt;k.z+=k.vz*dt;V.push(k);for(const o of G.kids)if(o.r!==k.r&&o.gate>0){const q=ROOMS[o.r],d=q.s*Z;if(Math.abs(k.x-q.x)<D+.3&&Math.abs(k.z-d)<.6){k.z=d+(z<d?-.6:.6);k.vz=0}}};
  G.move=(k,I,dt,silent=false)=>{quiet=silent;k.safe=Math.max(0,k.safe-dt);k.dashWait=Math.max(0,k.dashWait-dt);
    if(k.fly){const f=k.fly;f.t=Math.min(1,f.t+dt/.75);k.x=f.x0+(f.x1-f.x0)*f.t;k.z=f.z0+(f.z1-f.z0)*f.t;k.y=Math.sin(Math.PI*f.t)*2.3;if(f.t>=1){k.fly=null;k.y=0;say('thud',{x:k.x,z:k.z,by:k.r})}}
    else if(k.down>0){k.down-=dt;k.vx=k.vz=0}
    else{let x=I.mx||0,z=I.mz||0;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
      if(I.dash&&k.dashWait<=0&&l>.1){k.dash=DASH.time;k.dashWait=DASH.wait;const q=Math.hypot(x,z);k.dx=x/q;k.dz=z/q;say('dash',{x:k.x,z:k.z,by:k.r})}
      const v=G.speedOf(k);if(k.dash>0){k.dash-=dt;k.vx=k.dx*v*DASH.boost;k.vz=k.dz*v*DASH.boost}
      else{const wet=G.pools.some(p=>(p.x-k.x)**2+(p.z-k.z)**2<p.r*p.r),q=1-Math.exp(-dt*(wet?1.6:15));if(wet&&!k.slip&&Math.hypot(k.vx,k.vz)>2){k.slip=1;say('slip',{x:k.x,z:k.z,by:k.r})}if(!wet)k.slip=0;k.vx+=(x*v-k.vx)*q;k.vz+=(z*v-k.vz)*q}
      slide(k,dt);if(l>.1)k.face=Math.atan2(z,x)}
    quiet=false};

  const worth=i=>i.k==='pet'?pay(i):PETS.find(p=>p.r===i.r).pay;
  function put(r,i,j){Object.assign(i,{from:r,slot:j,age:0});G.rooms[r].nest[j]=i}
  function giveBack(k){k.bag=k.bag.filter(i=>{if(i.from<0)return true;const l=G.rooms[i.from].nest,n=G.slots(i.from);let j=i.slot<n&&!l[i.slot]?i.slot:l.findIndex((q,j)=>!q&&j<n);if(j<0){G.kids[i.from].coins+=worth(i)*8;G.kids[i.from].earned+=worth(i)*8}else{put(i.from,i,j);say('back',{r:i.from,x:MNESTS[i.from][j][0],z:MNESTS[i.from][j][1]})}return false})}
  // may a stop b? In a's room always, elsewhere when b carries something of a's, or the golden egg
  const mayStop=(a,b)=>{const here=roomAt(b.x,b.z);return here===a.r||here!==b.r&&b.bag.some(i=>i.from===a.r||i.from===-1)};
  G.mayStop=mayStop;const free=k=>!k.fly&&k.down<=0;
  function stop(b,a,goose){const loot=b.bag.some(i=>i.from===a.r),gold=b.bag.find(i=>i.from===-1),here=roomAt(b.x,b.z);if(gold&&!goose&&a.bag.length<G.cap(a)){b.bag=b.bag.filter(i=>i!==gold);a.bag.push(gold);say('goldgot',{by:a.r})}
    giveBack(b);if(loot){const n=10+5*Math.floor(G.t/60);a.coins+=n;a.earned+=n;a.caught++}say('caught',{x:b.x,z:b.z,who:b.r,by:a.r,loot,goose:!!goose});b.dash=0;b.vx=b.vz=0;b.grab=0;b.at=null;b.pad=null;
    if(here>=0){const o=ROOMS[here];b.fly={x0:b.x,z0:b.z,x1:o.x+rr(-1,1),z1:o.s*(Z-1.5),t:0};b.down=1.1;b.safe=3}else{b.down=1.5;b.safe=3}}
  function place(k){const i=k.bag.shift(),l=G.rooms[k.r].nest,n=G.slots(k.r),N=MNESTS[k.r];let j=-1,bd=1e9;for(let a=0;a<n;a++)if(!l[a]){const d=(N[a][0]-k.x)**2+(N[a][1]-k.z)**2;if(d<bd){bd=d;j=a}}
    if(j<0){let w=0;for(let a=1;a<n;a++)if(worth(l[a])<worth(l[w]))w=a;const out=worth(i)>worth(l[w])?l[w]:i,c=worth(out)*8;k.coins+=c;k.earned+=c;say('sold',{by:k.r,c,x:k.x,z:k.z});if(out===i)return;j=w}
    const stolen=i.from>=0?i.from:null;put(k.r,i,j);if(stolen!==null){k.stolen++;say('gone',{r:stolen,by:k.r,i:brief(i)})}say('placed',{by:k.r,x:N[j][0],z:N[j][1]})}
  const brief=i=>({pet:i.pet,k:i.k,gold:i.gold,r:i.r});
  function hands(k,dt){if(!free(k)){k.grab=0;k.at=null;return}const here=roomAt(k.x,k.z),room=k.bag.length<G.cap(k);
    if(room)for(const[j,s]of G.spots.entries())if(s.egg&&(SPOTS[j].x-k.x)**2+(SPOTS[j].z-k.z)**2<1.1){k.bag.push(s.egg);s.egg=null;s.fill=rr(7,12);say('grab',{x:k.x,z:k.z,by:k.r,r:-1});break}
    if(G.gold&&k.bag.length<G.cap(k)&&dist(k,G.gold)<1.05){k.bag.push(G.gold.i);G.gold=null;say('goldgot',{by:k.r})}
    // stealing takes a moment
    let j=-1;if(here>=0&&here!==k.r&&k.bag.length<G.cap(k))j=G.rooms[here].nest.findIndex((i,j)=>i&&(MNESTS[here][j][0]-k.x)**2+(MNESTS[here][j][1]-k.z)**2<1.1);
    if(j<0){k.grab=0;k.at=null}else{if(k.at!==j){k.at=j;k.grab=0}k.grab+=dt/MATCH.grab;if(k.grab>=1){const i=G.rooms[here].nest[j];G.rooms[here].nest[j]=null;i.from=here;i.slot=j;k.bag.push(i);k.grab=0;k.at=null;say('stolen',{x:k.x,z:k.z,r:here,by:k.r,i:brief(i)})}}
    if(here>=0&&here!==k.r){if(k.inside!==here){k.inside=here;say('thief',{r:here,by:k.r})}}else k.inside=null;
    if(here!==k.r){k.pad=null;return}
    if(k.bag.length&&MNESTS[k.r].some((n,j)=>j<G.slots(k.r)&&(n[0]-k.x)**2+(n[1]-k.z)**2<2.4))place(k);
    const p=MPADS[k.r].find(p=>Math.abs(p.x-k.x)<1&&Math.abs(p.z-k.z)<.95),c=p?G.cost(k,p.k):null;if((p?p.k:null)!==k.pad){k.pad=p?p.k:null;k.padT=0;k.bought=false;if(c!==null&&c>k.coins)say('poor',{by:k.r})}
    if(p&&!k.bought&&c!==null&&k.coins>=c&&(k.padT+=dt/.5)>=1){k.coins-=c;k.lv[p.k]++;k.padT=0;k.bought=true;say('bought',{by:k.r,what:p.k,x:p.x,z:p.z})}
    if(k.lv.lock&&k.gate<=0&&k.gateWait<=0&&Math.hypot(MLOCK[k.r][0]-k.x,MLOCK[k.r][1]-k.z)<.75){k.gate=LOCK[k.lv.lock];say('gate',{by:k.r,on:true})}}
  function guard(k,dt){const g=k.goose;if(!k.lv.goose)return;g.wait=Math.max(0,g.wait-dt);g.t+=dt;const o=g.wait<=0?G.kids.find(b=>b!==k&&free(b)&&b.safe<=0&&roomAt(b.x,b.z)===k.r):null,go=(x,z,v)=>{const[a,b]=V.way(g.x,g.z,x,z),dx=a-g.x,dz=b-g.z,l=Math.hypot(dx,dz);g.v=l>.1?v:0;if(l>.1){g.x+=dx/l*Math.min(l,v*dt);g.z+=dz/l*Math.min(l,v*dt);g.face=Math.atan2(dz,dx)}};
    if(o){if(!g.on)say('honk',{x:g.x,z:g.z,by:k.r});g.on=true;go(o.x,o.z,5.4+.4*k.lv.goose);if(dist(g,o)<.95){stop(o,k,true);g.wait=GOOSE[k.lv.goose]}}else{g.on=false;const[x,z]=at(k.r,Math.sin(g.t*.35)*1.7,6.9+Math.cos(g.t*.35)*1.2);go(x,z,1.2)}}
  function world(dt){
    for(const k of G.kids){G.rooms[k.r].nest.forEach((i,j)=>{if(!i)return;i.age+=dt;if(i.k==='egg'){if((i.t-=dt)<=0){i.k='pet';i.t=0;i.age=0;k.hatched++;say('hatch',{by:k.r,i:brief(i),x:MNESTS[k.r][j][0],z:MNESTS[k.r][j][1]})}}else if((i.acc=(i.acc||0)+dt)>=1){i.acc-=1;const n=pay(i);k.coins+=n;k.earned+=n}});
      if(k.gate>0){if((k.gate-=dt)<=0){k.gate=0;k.gateWait=14;say('gate',{by:k.r,on:false})}}else k.gateWait=Math.max(0,k.gateWait-dt)}
    G.spots.forEach((s,j)=>{if(!s.egg&&(s.fill-=dt)<=0)s.egg=egg(Math.min(4,Math.floor((SPOTS[j].g+G.t/60*.75)*.55+rnd()**2*1.6)))});
    G.time-=dt;if(G.goldAt&&G.time<G.goldAt){G.goldAt=G.time>75?G.time-rr(50,62):0;if(!G.gold){const[x,z]=pick([[0,8],[14.5,-7.3],[0,0],[-7,0],[9,0]]);G.gold={x,z,i:egg(Math.min(3,Math.floor(rnd()*1.4+G.t/60*.7)),{gold:true,shine:true,from:-1})};say('gold',{x,z})}}
    if(!G.pools.length&&G.t>100){for(let i=0;i<3;i++)G.pools.push({x:round(-9+i*9+rr(0,3)),z:round(rr(-1.2,1.2)),r:round(rr(.9,1.25))});say('wet')}
    if(G.time<=0){G.time=0;G.phase='over';say('over')}}

  /* the computer's students: they press the same buttons as everyone else */
  const brain=ALL.map(()=>({t:0,go:null,like:new Map(),had:-1,more:false,until:0}));
  function choose(k,Q,S){const m=[k.x,k.z],L=(x,z)=>V.wayLength(...m,x,z),home=roomAt(...m)===k.r;Q.hunt=null;
    // they make up their mind once: a new taste only every few seconds, or when their hands have changed
    if(Q.had!==k.bag.length||G.t>Q.until){Q.had=k.bag.length;Q.until=G.t+rr(5,8);Q.more=rnd()<.3;Q.like.clear()}
    const thief=G.kids.filter(b=>b!==k&&free(b)&&b.safe<=0&&mayStop(k,b)&&L(b.x,b.z)<16).sort((a,b)=>dist(a,k)-dist(b,k))[0];
    if(thief){if(Q.last!==thief){Q.last=thief;Q.will=rnd()<S.guard}if(Q.will){Q.hunt=thief;return[thief.x,thief.z]}}else Q.last=null;
    if(k.bag.length>=G.cap(k)||k.bag.length&&!Q.more){const l=G.rooms[k.r].nest;let b=0,bd=1e9;for(let j=0;j<G.slots(k.r);j++){const d=L(...MNESTS[k.r][j])+(l[j]?20:0);if(d<bd){bd=d;b=j}}return MNESTS[k.r][b]}
    if(home&&G.time>15){const w=Object.keys(SHOP).filter(w=>{const c=G.cost(k,w);return c!==null&&c<=k.coins}).sort((a,b)=>G.cost(k,a)-G.cost(k,b))[0];if(w){const p=MPADS[k.r].find(p=>p.k===w),off=k.pad===w&&k.bought;return[p.x+(off?1.3:0),p.z-(off?ROOMS[k.r].s*1.3:0)]}
      if(k.lv.lock&&k.gate<=0&&k.gateWait<=0&&G.rooms[k.r].nest.some(Boolean)&&rnd()<S.guard)return MLOCK[k.r]}
    let best=MHOME[k.r],bv=-1e9;const add=(x,z,v)=>{const q=x+','+z;if(!Q.like.has(q))Q.like.set(q,rnd());v+=Q.like.get(q)*S.noise;if(Q.go&&Q.go[0]===x&&Q.go[1]===z)v*=1.3;if(v>bv){bv=v;best=[x,z]}},rate=(i,x,z)=>(i.k==='pet'?worth(i)*1.3:worth(i))**.7*8/(L(x,z)+V.wayLength(x,z,...MHOME[k.r])+6);
    if(G.gold)add(G.gold.x,G.gold.z,rate(G.gold.i,G.gold.x,G.gold.z)*1.3);G.spots.forEach((s,j)=>{if(s.egg)add(SPOTS[j].x,SPOTS[j].z,rate(s.egg,SPOTS[j].x,SPOTS[j].z))});
    for(const o of G.kids){if(o===k||o.gate>0)continue;const risk=roomAt(o.x,o.z)===o.r?S.fear:1;G.rooms[o.r].nest.forEach((i,j)=>{if(i)add(...MNESTS[o.r][j],rate(i,...MNESTS[o.r][j])*S.steal*risk)})}
    return best}
  G.think=(k,dt,S)=>{const Q=brain[k.r];if((Q.t-=dt)<=0||!Q.go){Q.t=S.slow*(.6+rnd()*.8);Q.go=choose(k,Q,S)}let[tx,tz]=Q.go;if(Q.hunt){tx=Q.hunt.x+Q.hunt.vx*.15;tz=Q.hunt.z+Q.hunt.vz*.15}
    const[x,z]=V.way(k.x,k.z,tx,tz),dx=x-k.x,dz=z-k.z,l=Math.hypot(dx,dz);if(l<.12)return{mx:0,mz:0};return{mx:dx/l,mz:dz/l,dash:(Q.hunt||k.bag.some(i=>i.from>=-1))&&rnd()<S.dash*dt*2}};

  // the inputs of the four, in the order of their rooms
  G.step=(dt,I=[])=>{if(G.phase==='count'){if((G.count-=dt)<=0){G.count=0;G.phase='run';say('go')}return}if(G.phase!=='run')return;G.t+=dt;
    for(const k of G.kids)G.move(k,k.ai?G.think(k,dt,AI):I[k.r]||{},dt);
    for(const a of G.kids)for(const b of G.kids){if(a.r>=b.r||!free(a)||!free(b)||dist(a,b)>REACH)continue;const x=mayStop(a,b)&&b.safe<=0,y=mayStop(b,a)&&a.safe<=0;if(x&&y){const h=roomAt(a.x,a.z);if(h===b.r)stop(a,b);else if(h===a.r)stop(b,a);else{stop(a,b);stop(b,a)}}else if(x)stop(b,a);else if(y)stop(a,b)}
    for(const k of G.kids){hands(k,dt);guard(k,dt)}world(dt)};

  /* the whole match as one line of text, for the players' screens */
  const PH=['wait','count','run','over'],W=Object.keys(SHOP),pack=i=>i?[i.id,i.pet,+(i.k==='pet'),+i.gold+(i.shine?2:0),round(Math.max(0,i.t),10),i.from,round(Math.min(9,i.age),100)]:0;let recent=[];
  const unpack=a=>a?{id:a[0],pet:a[1],r:PETS[a[1]].r,k:a[2]?'pet':'egg',gold:a[3]>0&&a[3]!==2,shine:a[3]>1,t:a[4],from:a[5],age:a[6]}:null;
  // what happened lately goes along for a second, in case a message is skipped
  G.save=(seq=[])=>{for(const e of G.events.splice(0))recent.push([G.t,e]);recent=recent.filter(e=>G.t-e[0]<1);return JSON.stringify({t:round(G.t),p:PH.indexOf(G.phase),T:round(G.time,100),c:round(G.count,100),g:G.gold?[G.gold.x,G.gold.z,pack(G.gold.i)]:0,w:G.pools.map(p=>[p.x,p.z,p.r]),s:G.spots.map(s=>pack(s.egg)),e:recent.map(e=>e[1]),
    r:G.rooms.map(R=>R.nest.map(pack)),k:G.kids.map(k=>[+k.ai,round(k.x),round(k.z),round(k.vx),round(k.vz),round(k.face,100),round(k.y,100),round(Math.max(0,k.down)),round(k.safe),round(Math.max(0,k.dash)),round(k.dashWait),round(k.dx),round(k.dz),k.slip,k.fly?[k.fly.x0,k.fly.z0,k.fly.x1,k.fly.z1,k.fly.t].map(v=>round(v)):0,k.at===null?-1:k.at,round(k.grab,100),
      k.coins,k.earned,W.map(w=>k.lv[w]).join(''),round(k.gate,10),round(k.gateWait,10),k.pad?W.indexOf(k.pad):-1,round(k.padT,100),+k.bought,k.bag.map(pack),round(k.goose.x,100),round(k.goose.z,100),round(k.goose.face,100),+k.goose.on,round(k.goose.v,10),k.stolen,k.hatched,k.caught,...(seq[k.r]||[0,0])])})};
  // returns, for every kid, which of their inputs the server had and for how many steps
  G.load=text=>{const o=typeof text==='string'?JSON.parse(text):text;G.t=o.t;G.phase=PH[o.p];G.time=o.T;G.count=o.c;G.gold=o.g?{x:o.g[0],z:o.g[1],i:unpack(o.g[2])}:null;G.pools=o.w.map(([x,z,r])=>({x,z,r}));G.spots=o.s.map(e=>({egg:unpack(e)}));G.rooms=o.r.map(l=>({nest:l.map(unpack)}));G.heard=o.e;
    return o.k.map((a,r)=>{const k=G.kids[r],b=a.values(),n=()=>b.next().value;k.ai=!!n();for(const f of['x','z','vx','vz','face','y','down','safe','dash','dashWait','dx','dz','slip'])k[f]=n();const f=n();k.fly=f?{x0:f[0],z0:f[1],x1:f[2],z1:f[3],t:f[4]}:null;const j=n();k.at=j<0?null:j;for(const f of['grab','coins','earned'])k[f]=n();const l=n();W.forEach((w,i)=>{k.lv[w]=+l[i]});k.gate=n();k.gateWait=n();const p=n();k.pad=p<0?null:W[p];k.padT=n();k.bought=!!n();k.bag=n().map(unpack);
      for(const f of['x','z','face','on','v'])k.goose[f]=n();k.goose.on=!!k.goose.on;for(const f of['stolen','hatched','caught'])k[f]=n();return[n(),n()]})};
  return G}
// how the computer's students play
export const AI={slow:.7,guard:.5,noise:1.8,steal:1.05,fear:.5,dash:.5};

/* Runs a match for everyone: on the server, or on the challenger's computer. ch.ins holds what each player pressed last ("number,x,z,dashes"), ch.state sends the match to all.
   It waits until every student's game has loaded (15 seconds at most), counts down and plays. */
export function runMatch(ch,players,rnd=Math.random){
  const who=ALL.map(r=>players.find(p=>p.slot===SLOTS[r])||{ai:true}),G=newMatch(rnd,who),had=ALL.map(()=>({s:null,I:{},n:0,age:0,d:0}));let last=null,left=0,waited=0,tick=0;
  const read=r=>{const h=had[r],s=(ch.ins||{})[SLOTS[r]];h.I.dash=false;if(s!==h.s&&typeof s==='string'){const[n,x,z,d]=s.split(',').map(Number);if([n,x,z,d].every(Number.isFinite)){h.I={mx:Math.max(-1,Math.min(1,x)),mz:Math.max(-1,Math.min(1,z)),dash:h.s!==null&&d>h.d};h.n=n;h.d=d;h.age=0}h.s=s}h.age++;return h.I};
  return{G,get over(){return G.phase==='over'},left(slot){const k=G.kids[SLOTS.indexOf(slot)];if(k&&!who[k.r].ai){k.ai=true;k.quit=true}},back(slot){const k=G.kids[SLOTS.indexOf(slot)];if(k&&!who[k.r].ai&&k.quit){k.ai=false;k.quit=false}},
    tick(ms){left+=last===null?0:Math.min(1000,ms-last);last=ms;while(left>=1000/60){left-=1000/60;const I=ALL.map(read);if(G.phase==='wait'){waited+=1/60;if(waited>15||G.kids.every(k=>k.ai||had[k.r].s!==null))G.phase='count'}else G.step(1/60,I);if(++tick%3===0)ch.state(G.save(had.map(h=>[h.n,h.age])))}}}}
