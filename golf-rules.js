/* The rules of Hallway Golf: the holes, how the ball rolls, and how a game is counted. Nothing here draws; golf3d.js does that.
   x goes right, z comes toward the player and y goes up. A square of a hole is SQ wide.

   A hole is drawn in letters:
     .  floor         @  the tee       o  the cup        _  nothing (a border runs along it)
     1  2             floor one or two steps up          O  the cup, one step up
     > < ^ v          a ramp up to the first step, rising that way; R L U D the same from the first step to the second
     s  sticky        i  slippery      ~  a spill that swallows the ball
     r l u d          moving tape that pulls right, left, up or down
     a b c e          a corner cut off: up left, up right, down left, down right; A B C E the same on the first step
   net: a net runs around the hole, so a flying ball stays in.
   Things stand at places counted in squares:
     door   swings around x,z between the turns a and b        spin   turns around x,z
     cart   rolls from x,z to x2,z2 and back                   post   stands still
     bump   throws the ball back                               wall   from x,z to x2,z2
     pipe   in at x,z and out at x2,z2, going dx,dz            star   to pick up */
export const SQ=2,STEP=.7,BALL=.26,CUP=.42,MAXV=19,SPARE=6,GRAV=17,LIMIT=4,TUBE=.55;
export const PLACES=[{n:'The Hallway',say:'Mind the lockers'},{n:'The Library',say:'Over the books, quietly'},{n:'The Cafeteria',say:'Somebody spilled the milk'},{n:'The Science Lab',say:'Please do not touch anything'}];
export const HOLES=[[
  {n:'First Bell',par:2,map:['@.......','.......o'],things:[{k:'door',x:4,z:0,len:.95,a:15,b:165,w:1.5}],stars:[[5.5,.5]]},
  {n:'Locker Corner',par:2,map:['@......b','_____...','_____...','_____..o'],things:[{k:'post',x:6,z:2.2,r:.12},{k:'door',x:8,z:3,len:.9,a:110,b:200,w:1.6}],stars:[[7.4,1.6]]},
  {n:'Late for Class',par:3,map:['@....b__','.....i__','___..i__','___..iii','___c...o'],things:[{k:'cart',x:3.6,z:2.5,x2:5.4,z2:2.5,len:.5,w:1.4}],stars:[[5.5,3.4]]},
  {n:'Up the Steps',par:3,map:['___>11<..','@..>11<..','...____.o'],things:[{k:'post',x:5,z:1,r:.14},{k:'door',x:9,z:1,len:.9,a:100,b:260,w:1.4}],stars:[[4.5,.5]]},
  {n:'Rush Hour',par:3,map:['@..a..b__','...._....','....s....','___c.e..o'],things:[{k:'cart',x:5.5,z:1.6,x2:7.5,z2:1.6,len:.5,w:1.7},{k:'post',x:2.6,z:1.5,r:.12}],stars:[[4.5,2.5]]}
 ],[
  {n:'Book Bridge',par:3,map:['@..>11<..','...~~~~..','...>11<.o'],things:[{k:'wall',x:7.6,z:1,x2:8.4,z2:1}],stars:[[5,2.5]]},
  {n:'Globe Trotter',par:3,map:['@..__a..b','...__....','.........','c........','__c.....o'],things:[{k:'spin',x:4.5,z:3.2,len:1.05,w:1.5},{k:'post',x:7,z:2,r:.16}],stars:[[7,.7]]},
  {n:'Overdue',par:4,map:['@.......b','______...','a.......e','...______','c.......o'],things:[{k:'wall',x:5,z:2.5,x2:5,z2:3}],stars:[[7.6,1.5]]},
  {n:'Top Shelf',par:3,map:['@..>1R2L1','________1','o..>11111','...______'],things:[{k:'post',x:6.5,z:2.5,r:.13}],stars:[[6.5,.5]]},
  {n:'Leap of Pages',par:2,net:true,map:['@...>~~...','....>~~..o','_____~~...'],things:[{k:'spin',x:8.2,z:1.5,len:.7,w:-1.7}],stars:[[6,.5]]}
 ],[
  {n:'Spilled Milk',par:2,map:['@........','..~~~~~..','........o'],things:[{k:'cart',x:4,z:.3,x2:6,z2:.7,len:.3,w:1.6}],stars:[[4.5,2.5]]},
  {n:'Pudding Party',par:3,map:['a.......b','@........','c.......o'],things:[{k:'bump',x:3,z:.8,r:.26},{k:'bump',x:4.6,z:2.1,r:.26},{k:'bump',x:6.2,z:.9,r:.26},{k:'bump',x:7.4,z:1.9,r:.2}],stars:[[4.6,.6]]},
  {n:'Lunch Line',par:3,map:['@..rrrrb_','...____d_','...____d_','c..s....b','__...s..o'],things:[{k:'cart',x:4.5,z:3.4,x2:4.5,z2:4.6,len:.35,w:1.8}],stars:[[7.5,2.5]]},
  {n:'Tray Slide',par:3,map:['__a..b___','@...~.>1B','..~...>11','__c..e_^1','_______.o'],things:[{k:'bump',x:3.5,z:.6,r:.2},{k:'post',x:8,z:2,r:.12}],stars:[[8.5,2.5]]},
  {n:'Food Fight',par:3,map:['@.......','.s.~~.s.','...~~...','.s....s.','.......o'],things:[{k:'spin',x:5.5,z:.9,len:.8,w:2},{k:'bump',x:2.4,z:3.3,r:.24},{k:'cart',x:4,z:4.5,x2:6.4,z2:3.6,len:.3,w:1.5}],stars:[[6.5,2.4]]}
 ],[
  {n:'Test Tube',par:3,map:['@...b_a..b','.....__...','c..._____.','_____a...e','_____c..o_'],things:[{k:'pipe',x:4.5,z:1.5,x2:7.6,z2:.6,dx:1,dz:.25},{k:'post',x:2.4,z:1.4,r:.14},{k:'post',x:8,z:3.6,r:.12}],stars:[[9.4,1.6]]},
  {n:'Chain Reaction',par:3,map:['a..rr..b_','@..__...b','...__....','c..ll...o'],things:[{k:'spin',x:6.5,z:1.6,len:.95,w:2.1},{k:'bump',x:1.6,z:.7,r:.2}],stars:[[4,3.5]]},
  {n:'Slime Time',par:3,map:['@..i~~i..','...iiii..','...i__i..','...i__i~.','c..___..o'],things:[{k:'post',x:5,z:1.5,r:.13},{k:'cart',x:7.4,z:2.5,x2:8.6,z2:2.5,len:.3,w:1.5}],stars:[[6.6,2.6]]},
  {n:'Launch Pad',par:3,net:true,map:['@.rr>~~111','...._~~111','a..._~~11O','c...______'],things:[{k:'spin',x:9,z:1.1,len:.6,w:1.6}],stars:[[6,.5]]},
  {n:'Mad Science',par:4,map:['@..>1<..b','...>1<...','___~~~i..','a..>1<...','o..>1<..e'],things:[{k:'door',x:9,z:2,len:.95,a:100,b:250,w:1.8},{k:'bump',x:7.4,z:4,r:.2},{k:'spin',x:2,z:4,len:.6,w:-1.8}],stars:[[4.5,3.5],[7.5,.6]]}
 ]];
export const POWERS={line:{n:'Long Ruler',d:'The aiming dots go on after the ball bounces.'},magnet:{n:'Magnet Cup',d:'The cup pulls in balls that roll close by.'},brake:{n:'Chewing Gum',d:'Press while the ball rolls to stop it. Once every shot.'},hop:{n:'Spring Ball',d:'Press while the ball rolls to make it hop. Once every shot.'},
  safe:{n:'Paper Towels',d:'The first splash on every hole gives your shot back.'},slow:{n:'Slow Clock',d:'Everything that moves goes half as fast.'},gold:{n:'Gold Stars',d:'Stars are worth double and give you a shot.'},shots:{n:'Three More Shots',d:'Three extra shots, right now.'}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),RAD=Math.PI/180;
const RAMP={'>':[1,0,0],'<':[-1,0,0],'^':[0,-1,0],'v':[0,1,0],R:[1,0,1],L:[-1,0,1],U:[0,-1,1],D:[0,1,1]},TAPE={r:[1,0],l:[-1,0],u:[0,-1],d:[0,1]},LEVEL={1:1,2:2,O:1,A:1,B:1,C:1,E:1};
// the cut corners: the two ends of the slanted wall, and which way it faces
const CUT={a:[0,1,1,0,1,1],b:[0,0,1,1,-1,1],c:[0,0,1,1,1,-1],e:[0,1,1,0,-1,-1]};for(const c of'abce')CUT[c.toUpperCase()]=CUT[c];
const swap=(s,p)=>s.replace(/./g,c=>{const i=p.indexOf(c);return i<0?c:p[i^1]});

/* ---------- a hole, ready to play ---------- */
// flip: 1 left and right changed over, 2 back and front, 3 both
export function makeHole(d,flip=0,rate=1){let map=d.map.slice();const W=map[0].length,H=map.length,fx=flip&1,fz=flip&2;
  if(fx)map=map.map(r=>swap([...r].reverse().join(''),'><RLrlabceABCE'));if(fz)map=map.reverse().map(r=>swap(r,'^vUDudacbeACBE'));
  const X=x=>(fx?W-x:x)*SQ,Z=z=>(fz?H-z:z)*SQ,turn=a=>{a*=RAD;if(fx)a=Math.PI-a;if(fz)a=-a;return a},s=(fx?-1:1)*(fz?-1:1);
  const things=d.things.map((o,i)=>{const q={k:o.k,x:X(o.x),z:Z(o.z),r:(o.r||0)*SQ,i};if(o.x2!==undefined){q.x2=X(o.x2);q.z2=Z(o.z2)}if(o.len)q.len=o.len*SQ;if(o.w)q.w=o.w*(o.k==='spin'?s:1)*rate;if(o.a!==undefined){q.a=turn(o.a);q.b=turn(o.b)}if(o.dx!==undefined){const n=Math.hypot(o.dx,o.dz);q.dx=(fx?-1:1)*o.dx/n;q.dz=(fz?-1:1)*o.dz/n}q.p=i*1.7;return q});
  const h={n:d.n,par:d.par,map,W,H,w:W*SQ,d:H*SQ,things,net:!!d.net,stars:d.stars.map(p=>[X(p[0]),Z(p[1])]),flip};
  map.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='@')h.tee=[(i+.5)*SQ,(j+.5)*SQ];if(c==='o'||c==='O')h.cup=[(i+.5)*SQ,(j+.5)*SQ]}));
  h.edges=edges(h);h.far=far(h);return h}
export const cell=(h,x,z)=>{const r=h.map[Math.floor(z/SQ)];return r&&r[Math.floor(x/SQ)]||'_'};
const flat=c=>(LEVEL[c]||0)*STEP;
// how high the floor is at a place, looking at one square's own shape
function top(c,i,j,x,z){const r=RAMP[c];if(!r)return flat(c);const u=clamp(x/SQ-i),v=clamp(z/SQ-j);return STEP*(r[2]+(r[0]>0?u:r[0]<0?1-u:r[1]>0?v:1-v))}
export const ground=(h,x,z)=>{const i=Math.floor(x/SQ),j=Math.floor(z/SQ);return top(cell(h,x,z),i,j,x,z)};
export const slope=c=>{const r=RAMP[c];return r?[r[0]*STEP/SQ,r[1]*STEP/SQ]:null};
// every side of a square that stops a ball: a border, or a step up. The heights are those of the other side
function edges(h){const l=[],at=(i,j)=>h.map[j]?.[i]||'_';
  const solid=(l,di,dj,c=CUT[l]?l.toLowerCase():l)=>c==='_'||c==='a'&&(di>0||dj>0)||c==='b'&&(di<0||dj>0)||c==='c'&&(di>0||dj<0)||c==='e'&&(di<0||dj<0);   // the closed sides of a cut corner count as a border
  for(let j=0;j<h.H;j++)for(let i=0;i<h.W;i++){const c=at(i,j);if(c==='_')continue;
    if(CUT[c]){const q=CUT[c];l.push({x:(i+q[0])*SQ,z:(j+q[1])*SQ,x2:(i+q[2])*SQ,z2:(j+q[3])*SQ,h:[flat(c)+.4,flat(c)+.4],low:[flat(c),flat(c)],border:true,cut:c.toLowerCase(),i,j})}
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){if(CUT[c]&&solid(c,-di,-dj))continue;const n=at(i+di,j+dj),x=(i+(di>0))*SQ,z=(j+(dj>0))*SQ,x2=di?x:x+SQ,z2=di?z+SQ:z,e=1e-6;
      const mine=[top(c,i,j,x,z),top(c,i,j,x2,z2)];if(solid(n,di,dj)){l.push({x,z,x2,z2,h:mine.map(v=>v+.4),low:mine,border:true,di,dj});continue}
      const his=[top(n,i+di,j+dj,x,z),top(n,i+di,j+dj,x2,z2)];if(his[0]>mine[0]+e||his[1]>mine[1]+e)l.push({x,z,x2,z2,h:his,di,dj})}}
  return l}
// how many squares it is to the cup from everywhere (for the made-up players, and for giving a lost ball a place)
function far(h){const D=new Map(),k=(i,j)=>i+','+j,ci=Math.floor(h.cup[0]/SQ),cj=Math.floor(h.cup[1]/SQ),q=[[ci,cj]];D.set(k(ci,cj),0);
  while(q.length){const[i,j]=q.shift(),n=D.get(k(i,j));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=h.map[j+b]?.[i+a]||'_';if(c==='_'||D.has(k(i+a,j+b)))continue;const x=(i+a/2+.5)*SQ,z=(j+b/2+.5)*SQ,from=c==='~'?STEP:top(c,i+a,j+b,x,z),to=top(h.map[j][i],i,j,x,z);if(to>from+STEP*.6)continue;D.set(k(i+a,j+b),n+(c==='~'?6:1));q.push([i+a,j+b])}}
  return(x,z)=>D.get(k(Math.floor(x/SQ),Math.floor(z/SQ)))??30}

/* ---------- the things on it ---------- */
// where a thing is at time t: the line it is made of, how thick it is, and how fast it moves
export function place(o,t){const w=o.w*t+o.p;switch(o.k){
  case'door':{const m=(o.a+o.b)/2,d=(o.b-o.a)/2,a=m-d*Math.cos(w);return{x:o.x,z:o.z,x2:o.x+Math.cos(a)*o.len,z2:o.z+Math.sin(a)*o.len,r:.09,cx:o.x,cz:o.z,spin:d*Math.sin(w)*o.w,a}}
  case'spin':{const c=Math.cos(w)*o.len,s=Math.sin(w)*o.len;return{x:o.x-c,z:o.z-s,x2:o.x+c,z2:o.z+s,r:.14,cx:o.x,cz:o.z,spin:o.w,a:w}}
  case'cart':{const u=(1-Math.cos(w))/2,v=Math.sin(w)*o.w/2,dx=o.x2-o.x,dz=o.z2-o.z,x=o.x+dx*u,z=o.z+dz*u,n=Math.hypot(dx,dz),l=Math.max(0,o.len/2-.3);return{x:x-dx/n*l,z:z-dz/n*l,x2:x+dx/n*l,z2:z+dz/n*l,r:.42,vx:dx*v,vz:dz*v,cx:x,cz:z,a:Math.atan2(dz,dx)}}
  case'wall':return{x:o.x,z:o.z,x2:o.x2,z2:o.z2,r:.12};
  default:return{x:o.x,z:o.z,x2:o.x,z2:o.z,r:o.r}}}
const TALL={door:9,spin:.75,cart:9,post:9,bump:.8,wall:.62};

/* ---------- the ball ---------- */
export const newBall=(x,z,y=0)=>({x,y,z,vx:0,vy:0,vz:0,air:false,rest:true,sunk:false,home:[x,z],gone:null,lost:0,lip:false,tube:null});
// pushes the ball out of a line of thickness r and lets it bounce; true if it hit
function hit(b,x,z,x2,z2,r,bounce,vx=0,vz=0){const dx=x2-x,dz=z2-z,n=dx*dx+dz*dz,u=n?clamp(((b.x-x)*dx+(b.z-z)*dz)/n):0;let px=b.x-x-dx*u,pz=b.z-z-dz*u,d=Math.hypot(px,pz);const R=r+BALL;if(d>=R)return 0;if(d<1e-6){px=-dz||1;pz=dx;d=Math.hypot(px,pz);px*=1e-6/d;pz*=1e-6/d;d=1e-6}
  const nx=px/d,nz=pz/d,v=(b.vx-vx)*nx+(b.vz-vz)*nz;b.x+=nx*(R-d);b.z+=nz*(R-d);if(v<0){b.vx-=nx*v*(1+bounce);b.vz-=nz*v*(1+bounce);return -v+.001}return .001}
/* one small step of one ball. o: {t, rate, powers}; ev(kind, more) hears what happens */
export function roll(h,b,dt,t,o={},ev=()=>{}){if(b.sunk||b.gone)return;if(b.tube){if((b.tube.t-=dt)<=0){const q=b.tube.q,v=b.tube.v;b.tube=null;Object.assign(b,{x:q.x2,z:q.z2,y:ground(h,q.x2,q.z2),vx:q.dx*v,vz:q.dz*v,vy:0,rest:false});ev('tube',q)}return}const slow=o.slow?.5:1,sp=Math.hypot(b.vx,b.vz);
  let c=cell(h,b.x,b.z);if(!b.air){const s=slope(c);let ax=0,az=0;if(s){ax-=s[0]*GRAV;az-=s[1]*GRAV}const T=TAPE[c];if(T&&b.vx*T[0]+b.vz*T[1]<10){ax+=T[0]*30;az+=T[1]*30}
    if(!(b.rest&&!ax&&!az)){const drag=c==='s'?[9,2.4]:c==='i'?[.9,.05]:[2.6,.36],f=drag[0]+drag[1]*sp;if(sp>0){const k=Math.max(0,sp-f*dt)/sp;b.vx*=k;b.vz*=k}b.vx+=ax*dt;b.vz+=az*dt}if(ax||az)b.rest=false}
  if(o.magnet){const mx=h.cup[0]-b.x,mz=h.cup[1]-b.z,m=Math.hypot(mx,mz);if(m<1.7&&m>.05&&!b.rest&&Math.abs(b.y-ground(h,...h.cup))<.3){b.vx+=mx/m*13*dt;b.vz+=mz/m*13*dt}}
  b.x+=b.vx*dt;b.z+=b.vz*dt;b.vy-=GRAV*dt;b.y+=b.vy*dt;
  // sides: borders and steps
  for(const e of h.edges){const lx=e.x2-e.x,lz=e.z2-e.z,n=lx*lx+lz*lz,u=clamp(((b.x-e.x)*lx+(b.z-e.z)*lz)/n),H=e.border&&h.net?9:e.h[0]+(e.h[1]-e.h[0])*u;if(b.y>=H-.06)continue;
    if(e.di||e.dj){const s=(b.x-e.x)*e.di+(b.z-e.z)*e.dj;if(s>(e.border?BALL*.9:0)||s<-BALL)continue}   // a step only stops balls that come from below it
    const v=hit(b,e.x,e.z,e.x2,e.z2,0,h.net?.3:.72);if(v>.6)ev('wall',v)}
  for(const q of h.things){if(q.k==='pipe'){if(!b.air&&Math.hypot(b.x-q.x,b.z-q.z)<.62){b.tube={t:TUBE,q,v:clamp(sp,6,11)};b.rest=false;ev('pipe',q);return}continue}
    const p=place(q,t*slow);if(b.y-ground(h,p.cx??q.x,p.cz??q.z)>TALL[q.k])continue;let vx=(p.vx||0)*slow,vz=(p.vz||0)*slow;if(p.spin){vx=-(b.z-p.cz)*p.spin*slow;vz=(b.x-p.cx)*p.spin*slow}
    const v=hit(b,p.x,p.z,p.x2,p.z2,p.r,q.k==='bump'?.9:.6,vx,vz);if(v){if(q.k==='bump'){const dx=b.x-q.x,dz=b.z-q.z,n=Math.hypot(dx,dz),k=9-(b.vx*dx+b.vz*dz)/n;if(k>0){b.vx+=dx/n*k;b.vz+=dz/n*k}}if(v>.02)b.rest=false;if(v>.5||q.k==='bump')ev(q.k==='bump'?'bump':'thing',{v,q})}}
  c=cell(h,b.x,b.z);
  // a ball squeezed or thrown off the course
  if(c==='_'){if(b.y>-1&&b.air){if(b.y<-.1){b.gone='out';ev('out')}return}b.gone='out';ev('out');return}
  // the floor
  const g=ground(h,b.x,b.z);if(b.y<=g+1e-4){const s=slope(c),along=s?s[0]*b.vx+s[1]*b.vz:0,fall=b.vy-along;if(b.air&&c==='~'){b.gone='wet';ev('wet');return}b.y=g;if(b.air&&fall<-2.2){b.vy=along-fall*.36;ev('land',-fall)}else{b.vy=along;b.air=false}}else if(b.y>g+.03)b.air=true;
  if(c==='~'&&!b.air){b.gone='wet';ev('wet');return}
  // the cup
  if(!b.air||b.y<g+.12){const dx=h.cup[0]-b.x,dz=h.cup[1]-b.z,d=Math.hypot(dx,dz),v=Math.hypot(b.vx,b.vz);if(d<CUP){if(v<(o.magnet?15:11.5)-d*8){b.sunk=true;b.x=h.cup[0];b.z=h.cup[1];b.vx=b.vz=b.vy=0;ev('cup');return}if(!b.lip){b.lip=true;ev('lip')}const k=26*dt/Math.max(d,.1);b.vx+=dx*k;b.vz+=dz*k}else b.lip=false}
  if(!b.air&&!slope(c)&&!TAPE[c]&&Math.hypot(b.vx,b.vz)<.14){b.vx=b.vz=0;b.rest=true}else if(Math.hypot(b.vx,b.vz)>.14)b.rest=false}
export const SUB=3;
// how fast a shot leaves; soft ones are easier to measure
export const speed=p=>1.6+(MAXV-1.6)*clamp(p)**1.25;
/* rolls a copy of the ball until it stops, for the aiming dots and the made-up players */
export function test(h,from,a,p,t,o={},stop=9){const b={...from,rest:false,air:false,lip:false},v=speed(p),path=[];b.vx=Math.cos(a)*v;b.vz=Math.sin(a)*v;let n=0,walls=0;const ev=k=>{if(k==='wall'||k==='thing'||k==='bump')walls++};for(;n<60*stop;n++){for(let i=0;i<SUB;i++)roll(h,b,1/60/SUB,t+(n+i/SUB)/60,o,ev);if(o.path){path.push(b.x,b.y,b.z);if(walls>=o.walls)break}if(b.rest||b.sunk||b.gone)break}return{b,n,path,walls}}

/* ---------- a game ----------
   On your own there is a bag of shots: every hole puts its par in (one less after every six holes), every shot takes one out,
   and an empty bag ends the game.
   With friends six holes are played in turns, one shot each, and the fewest shots win. */
export function newGame(rnd=Math.random,o={}){const N=o.players||1,duel=N>1,pickFrom=l=>l.splice(Math.floor(rnd()*l.length),1)[0];
  const G={n:o.n||0,duel,N,t:0,phase:'wait',events:[],who:0,left:SPARE,players:Array.from({length:N},()=>({points:0,shots:0,all:0,ball:null,done:false,holes:[]})),powers:new Set(o.powers||[]),streak:0,stats:{holes:0,aces:0,stars:0,under:0},wait:0,run:0};
  const ev=(k,m={})=>G.events.push({k,...m});let bags=[];
  const order=[0,1,1,2,3,3],placeOf=n=>duel?order[n%6]:Math.floor(n/3)%4;
  function deal(n){const p=placeOf(n);bags[p]=bags[p]?.length?bags[p]:HOLES[p].map((_,i)=>i);
    let i;if(n===0&&!duel){i=0;bags[p]=bags[p].filter(k=>k)}else i=pickFrom(bags[p]);return makeHole(HOLES[p][i],n===0&&!duel?0:Math.floor(rnd()*4),1+Math.floor(n/12)*.25)}
  Object.defineProperties(G,{me:{get:()=>G.players[G.who]},score:{get:()=>G.players[0].points,set:v=>{G.players[0].points=v}},place:{get:()=>placeOf(G.n)}});
  const opts=()=>({slow:G.powers.has('slow'),magnet:G.powers.has('magnet')});G.opts=opts;
  function begin(){G.hole=o.hole&&G.n===(o.n||0)?o.hole:deal(G.n);G.star=G.hole.stars.map(()=>false);G.saved=false;G.used=false;for(const p of G.players)Object.assign(p,{ball:null,shots:0,done:false});G.gift=duel?0:Math.max(G.n<18?1:0,G.hole.par-Math.floor(G.n/6));G.left+=G.gift;G.who=duel?G.n%N:0;ev('hole',{first:G.n%3===0});ready()}
  // puts the next player's ball down
  function ready(){const p=G.me;if(!p.ball){let[x,z]=G.hole.tee;for(let i=0;i<8&&G.players.some(q=>q!==p&&q.ball&&!q.ball.sunk&&Math.hypot(q.ball.x-x,q.ball.z-z)<BALL*2.1);i++){const a=i*Math.PI/4;x=G.hole.tee[0]+Math.cos(a)*.62;z=G.hole.tee[1]+Math.sin(a)*.62}p.ball=newBall(x,z);}G.phase='aim';G.used=false;ev('turn',{who:G.who})}
  G.start=()=>{begin();return G};
  G.shoot=(a,p)=>{if(G.phase!=='aim'||p<.02)return false;const b=G.me.ball,v=speed(p);for(const q of G.players)if(q.ball&&q.ball.rest)q.ball.home=[q.ball.x,q.ball.z];b.from=[b.x,b.z];b.vx=Math.cos(a)*v;b.vz=Math.sin(a)*v;b.rest=false;G.me.shots++;G.me.all++;if(!duel)G.left--;G.phase='roll';G.run=0;G.walls=0;ev('hit',{p,a});return true};
  // the button while the ball rolls
  G.tap=()=>{const b=G.me.ball;if(G.phase!=='roll'||G.used||!b||b.rest||b.sunk||b.gone)return false;if(G.powers.has('brake')){if(b.air)return false;b.vx=b.vz=0;G.used=true;ev('brake');return true}if(G.powers.has('hop')){if(b.air)return false;b.vy=6.2;b.air=true;b.y+=.04;G.used=true;ev('hop');return true}return false};
  G.can=()=>!G.used&&(G.powers.has('brake')||G.powers.has('hop'));
  function back(p){const b=p.ball,[x,z]=b.home;Object.assign(b,newBall(x,z,ground(G.hole,x,z)))}
  function sink(p,i){p.done=true;const h=G.hole,under=h.par-p.shots,ace=p.shots===1,far=Math.hypot(p.ball.from[0]-h.cup[0],p.ball.from[1]-h.cup[1])>9,own=i===G.who;let q=100+Math.max(0,under)*50+(ace?100:0)+(own&&far&&!ace?30:0);
    p.points+=q;p.holes.push(p.shots);let more=0;if(!i){G.stats.holes++;if(ace)G.stats.aces++;if(under>0)G.stats.under++}if(!duel&&ace){more=1;G.left+=more}ev('sunk',{who:i,p:q,shots:p.shots,under,ace,far:own&&far&&!ace,more})}
  function settle(){// everybody's ball lies still: whose turn is it?
    const m=G.me;if(!duel){if(m.done){G.phase='sunk';G.wait=2.1}else if(G.left<=0){G.phase='over';ev('over')}else ready();return}
    for(const[i,p]of G.players.entries())if(!p.done&&p.shots>=G.hole.par+LIMIT){p.done=true;p.holes.push(p.shots+1);p.all++;p.ball.gone='up';ev('up',{who:i})}
    if(G.players.every(p=>p.done)){G.phase='sunk';G.wait=2.6;ev('board');return}
    do G.who=(G.who+1)%N;while(G.me.done);ready()}
  function next(){G.n++;if(duel){if(G.n>=6){G.phase='over';ev('over');return}begin();return}
    if(G.n%3===0){const pool=Object.keys(POWERS).filter(k=>k==='shots'||!G.powers.has(k)&&!(k==='brake'&&G.powers.has('hop'))&&!(k==='hop'&&G.powers.has('brake')));G.offer=[];while(G.offer.length<3&&pool.length)G.offer.push(pickFrom(pool));if(G.offer.length>=2){G.phase='pick';ev('pick');return}G.left+=3}begin()}
  G.choose=k=>{if(G.phase!=='pick')return;if(k==='shots')G.left+=3;else G.powers.add(k);ev('power',{p:k});begin()};
  G.step=dt=>{if(G.phase==='pick'||G.phase==='over'||G.phase==='wait')return;const h=G.hole,op=opts();
    for(let s=0;s<SUB;s++){const d=dt/SUB;G.t+=d;for(const[i,p]of G.players.entries()){const b=p.ball;if(!b||b.gone||b.sunk)continue;roll(h,b,d,G.t,op,(k,m)=>{if(k==='cup')sink(p,i);else if(k==='wet'||k==='out')ev(k,{who:i,x:b.x,y:b.y,z:b.z});else{if(k==='wall')G.walls++;ev(k,{who:i,x:b.x,y:b.y,z:b.z,v:m?.v??m,q:m?.q||(k==='pipe'?m:null)})}});
        if(!b.gone&&!b.sunk)h.stars.forEach((q,j)=>{if(!G.star[j]&&Math.hypot(q[0]-b.x,q[1]-b.z)<.62&&b.y-ground(h,...q)<1.6){G.star[j]=true;const v=G.powers.has('gold')?50:25;p.points+=v;if(G.powers.has('gold')&&!duel)G.left++;if(!i)G.stats.stars++;ev('star',{x:q[0],y:ground(h,...q)+.6,z:q[1],p:v,i:j})}})}
      // balls push each other
      if(duel)for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=G.players[i].ball,b=G.players[j].ball;if(!a||!b||a.gone||b.gone||a.sunk||b.sunk||Math.abs(a.y-b.y)>BALL*1.6)continue;const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz);if(n>=BALL*2||n<1e-6)continue;const k=(BALL*2-n)/2/n,v=((a.vx-b.vx)*dx+(a.vz-b.vz)*dz)/n;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k;if(v>0){const q=v*.96/n;a.vx-=dx*q;a.vz-=dz*q;b.vx+=dx*q;b.vz+=dz*q;a.rest=b.rest=false;if(v>.4)ev('knock',{v,x:a.x+dx/2,y:a.y,z:a.z+dz/2})}}}
    if(G.phase==='sunk'){if((G.wait-=dt)<=0)next();return}
    if(G.phase==='aim'){if(G.me.done||G.players.some(p=>p.ball&&!p.ball.rest&&!p.ball.sunk)){G.phase='roll';G.run=0;ev('moved')}else return}
    G.run+=dt;let busy=false;for(const p of G.players){const b=p.ball;if(!b||b.sunk||p.done)continue;if(b.gone){b.lost=(b.lost||0)+dt;if(b.lost>.9){const mine=p===G.me;back(p);if(mine&&!duel&&G.powers.has('safe')&&!G.saved){G.saved=true;G.left++;p.shots--;ev('saved')}ev('back',{who:G.players.indexOf(p)})}busy=true}else if(!b.rest){if(G.run>13){b.vx=b.vz=0;if(!slope(cell(h,b.x,b.z))&&!TAPE[cell(h,b.x,b.z)])b.rest=true;if(G.run>16)back(p)}busy=true}}
    if(!busy)settle()};
  return G}
// who won a game with friends: the fewest shots, and more points if that is the same
export const ranking=G=>G.players.map((p,i)=>({i,all:p.all,points:p.points})).sort((a,b)=>a.all-b.all||b.points-a.points);

/* ---------- made-up players, for the tests and the balance ---------- */
export const SKILL={first:{a:7,p:.13,look:14},beginner:{a:4,p:.09,look:30},middle:{a:2.2,p:.055,look:70},good:{a:1,p:.03,look:220}};
// looks at some shots and takes the one that seems to end best, and then misses it a little
export function think(G,k,rnd=Math.random){const h=G.hole,b=G.me.ball,o=G.opts();let best=null;const gauss=()=>(rnd()+rnd()+rnd()-1.5)*1.15,aim=Math.atan2(h.cup[1]-b.z,h.cup[0]-b.x);
  for(let i=0;i<k.look;i++){const a=i%3?rnd()*Math.PI*2:aim+gauss()*.35,p=.12+rnd()*.88,r=test(h,b,a,p,G.t+.3,o,7);const e=r.b;let v;if(e.sunk)v=-3;else if(e.gone)v=14;else{const d=Math.hypot(e.x-h.cup[0],e.z-h.cup[1]);v=h.far(e.x,e.z)+Math.min(d,6)*.12}if(!best||v<best.v)best={v,a,p}}
  return{a:best.a+gauss()*k.a*Math.PI/180,p:clamp(best.p*(1+gauss()*k.p*1.6),.05,1),v:best.v}}
