/* The rules of Hallway Karts: the tracks, driving, drifting, the things karts throw, and how classmates race. No picture and no sound in here, so tools/kart/bot.mjs can play whole races.
   Metres and seconds. A track is a closed line through the school; every place on it is s (how far along) and d (how far left of the middle).
   A kart faces a, where 0 is +z and more is to the left. */
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const LAPS=3,KART={r:.8,top:18,boost:7,turn:1.38,slideLow:.72,slideHigh:2.25,g:19,edge:.95},CHARGE=[.62,1.35,2.25],BOOST=[.65,1.2,1.9],PAY=[100,75,60,35,20,10];
export const RIVALS=[{n:'Maya'},{n:'Leo'},{n:'Zoe'},{n:'Sam'},{n:'Ben'}];
export const ITEMS={planes:{n:'Paper planes',c:3},hunter:{n:'Red plane',c:1},glue:{n:'Glue',c:1},soda:{n:'Shaken soda',c:1},gum:{n:'Bubble gum',c:1},ball:{n:'Basketball',c:1},bell:{n:'School bell',c:1}};
export const POWERS={
  fizz:{n:'Fizzy start',d:'A soda blast off the line, and after every spin'},pouch:{n:'Plane pouch',d:'Three paper planes at the start of every lap'},
  gum:{n:'Bubble gum',d:'A bubble at the start of every lap. It stops one hit'},magnet:{n:'Big magnet',d:'Stars and lunch bags fly over to you'},
  trail:{n:'Leaky glue',d:'Every drift boost leaves glue behind you'},wings:{n:'Paper wings',d:'Glide after a jump and land with a boost'},
  double:{n:'Double lunch',d:'A lunch bag gives you two things'},tires:{n:'Snow tires',d:'Glue and puddles do nothing to you'},
  bumper:{n:'Pencil bumper',d:'Boost into somebody and they spin'}};

/* ---------- the tracks ----------
   p: points of the middle line [x, z, height, width]. rooms: [from, look of the walls and floor], from as a part of the lap.
   things, also at a part of the lap: bags (a row), stars (a line that swings), pads, wet, ramps, movers.
   Some tracks have more: fans throw a kart up, zaps are bars across one half of the hall and then the other, flows are fast water [from, to, d].
   Some rooms drive differently (SURF): ice slides and charges a drift faster, water is slow outside the fast stream, a slide is quick, and in the planetarium everything weighs less. */
export const SURF={ice:'ice',water:'water',slide:'slide',space:'space'};
export const TRACKS=[
  {n:'First Bell',sky:0,p:[[0,0,0,11],[0,34,0,11],[0,66,0,11],[14,88,0,11],[38,92,0,11],[58,80,0,11],[62,58,0,10],[78,44,0,10],[100,46,0,11],[116,30,0,11],[112,4,0,11],[92,-12,0,11],[70,-6,0,10],[52,-20,0,10],[30,-36,0,11],[8,-28,0,11]],
    rooms:[[0,'hall'],[.23,'food'],[.45,'books'],[.71,'gym'],[.92,'hall']],
    bags:[.13,.42,.70],stars:[[.05,1],[.27,-1],[.5,1],[.63,-1],[.86,1]],pads:[[.17,0],[.58,2.4],[.94,-2]],wet:[[.33,-2.5],[.53,2.2],[.80,1.5]],ramps:[[.655,0,5.2,1.25]],movers:[[.38,'cart'],[.885,'ball']]},
  {n:'Library Loop',sky:1,p:[[0,0,0,10],[0,30,0,10],[6,56,0,10],[28,70,0,10],[50,58,0,10],[54,34,1.2,10],[38,16,3.6,10],[14,12,5.4,10],[-10,16,5.4,10],[-34,20,5.2,10],[-54,8,4.2,10],[-58,-16,3,10],[-44,-36,1.8,10],[-22,-34,.8,10],[-12,-50,.3,10],[-20,-72,0,10],[-4,-88,0,11],[16,-78,0,11],[14,-54,0,10],[4,-28,0,10]],
    rooms:[[0,'books'],[.27,'hall'],[.36,'roof'],[.56,'lab'],[.70,'books']],
    bags:[.10,.40,.68],stars:[[.05,-1],[.18,1],[.44,1],[.6,-1],[.8,1]],pads:[[.235,1.8],[.50,0],[.88,-2]],wet:[[.15,2],[.62,-2],[.93,2]],ramps:[[.455,0,5.2,1.1]],movers:[[.205,'cart'],[.66,'bucket'],[.84,'cart']]},
  {n:'Rooftop Run',sky:2,p:[[0,0,0,11],[-2,30,0,11],[-18,52,.6,10],[-42,56,2.2,10],[-60,72,4,10],[-54,94,5.4,11],[-30,102,6,11],[-4,96,6,11],[18,106,6,11],[42,102,6,10],[52,80,5.6,10],[38,62,4.8,10],[44,42,3.6,10],[66,34,2.6,10],[74,12,1.4,10],[60,-8,.6,10],[40,-2,.2,10],[26,-20,0,10],[12,-32,0,11],[-1,-22,0,11]],
    rooms:[[0,'gym'],[.13,'hall'],[.33,'roof'],[.62,'lab'],[.82,'food'],[.93,'gym']],
    bags:[.09,.37,.66],stars:[[.05,1],[.22,-1],[.4,1],[.58,-1],[.76,1],[.9,-1]],pads:[[.285,0],[.485,-2.2],[.80,1.5]],wet:[[.19,2],[.70,2],[.86,-2]],ramps:[[.445,0,5.4,1.35],[.945,0,5.2,1.1]],movers:[[.125,'ball'],[.54,'ball'],[.745,'bucket']]},
  {n:'Lab at Night',sky:3,p:[[0,0,0,10],[0,26,0,10],[14,42,0,9.5],[34,36,0,9.5],[50,48,0,9.5],[46,70,0,9.5],[24,78,0,10],[2,86,0,10],[-20,76,0,10],[-26,54,0,10],[-46,46,0,9.5],[-66,54,0,10],[-84,40,0,10],[-80,16,0,9.5],[-58,10,0,9.5],[-46,-8,0,9.5],[-60,-26,0,9.5],[-52,-46,0,10],[-28,-50,0,10],[-6,-40,0,10],[0,-20,0,10]],
    rooms:[[0,'lab'],[.24,'food'],[.42,'lab'],[.60,'hall'],[.80,'gym'],[.93,'lab']],
    bags:[.12,.36,.62,.86],stars:[[.05,1],[.2,-1],[.42,1],[.57,-1],[.76,1]],pads:[[.33,0],[.52,2],[.90,0]],wet:[[.17,2],[.45,-2],[.71,2]],ramps:[[.305,0,5,1.15],[.845,0,5,1.15]],movers:[[.10,'bucket'],[.39,'cart'],[.555,'bucket'],[.80,'ball']]},
  {n:'Snow Day Slide',sky:4,p:[[0,0,0,11],[0,32,0,11],[6,60,.6,11],[28,76,1.8,11],[54,74,2.6,11],[76,60,1.6,12],[98,58,.5,12],[114,42,0,13],[110,18,0,13],[90,6,0,13],[68,14,0,12],[46,12,0,11],[36,-8,0,10],[52,-28,0,10],[46,-52,0,10],[22,-58,0,11],[4,-44,0,11],[0,-20,0,11]],
    rooms:[[0,'snow'],[.36,'ice'],[.60,'hall'],[.80,'snow']],
    bags:[.12,.38,.72],stars:[[.05,-1],[.20,1],[.44,1],[.56,-1],[.88,1]],pads:[[.265,0],[.65,2.2],[.93,-2]],wet:[[.69,-2.2],[.76,2.2]],ramps:[[.335,0,5.2,1.2]],movers:[[.165,'snow'],[.50,'snow'],[.845,'snow']]},
  {n:'Above Orcutt',sky:5,p:[[0,0,9,11],[-2,28,9,11],[-20,48,9.6,11],[-46,48,10.6,10],[-64,64,11.6,10],[-60,88,12.4,11],[-36,98,12.6,11],[-12,90,12.4,11],[10,74,11.6,11],[34,74,10.8,11],[56,88,10.2,10],[78,78,10,10],[84,54,10,10],[68,36,9.8,10],[46,30,9.4,10],[36,10,9,10],[48,-12,9,10],[38,-36,9,10],[14,-42,9,11],[1,-24,9,11]],
    rooms:[[0,'roof'],[.24,'garden'],[.46,'roof'],[.68,'garden'],[.86,'roof']],
    bags:[.10,.40,.70],stars:[[.045,1],[.20,-1],[.36,1],[.60,-1],[.80,1]],pads:[[.27,-1.5],[.665,1.8],[.95,0]],wet:[[.17,-2],[.74,2]],ramps:[[.425,0,5.4,1.35]],movers:[[.30,'bucket'],[.565,'ball'],[.88,'bucket']],fans:[[.075,-2.4],[.075,2.4],[.475,0],[.63,-2.2],[.63,2.2],[.825,0]]},
  {n:'Pool Party',sky:6,p:[[0,0,0,11],[0,30,0,11],[10,54,.8,11],[34,64,2.6,10],[58,58,4.6,10],[76,42,5.8,10],[98,36,6,10],[116,18,4.8,10],[112,-8,2.6,10],[92,-22,.8,11],[68,-18,0,12],[50,-2,0,12],[28,0,0,12],[22,-22,0,12],[34,-42,0,12],[24,-62,0,11],[2,-60,0,11],[-6,-40,0,11],[-2,-18,0,11]],
    rooms:[[0,'pool'],[.16,'change'],[.40,'slide'],[.565,'water'],[.82,'pool']],
    bags:[.10,.35,.60,.86],stars:[[.05,1],[.21,-1],[.455,1],[.90,-1]],pads:[[.39,0],[.955,2]],wet:[[.13,-2.2],[.30,2],[.88,2.2]],ramps:[[.535,0,5.2,1.2]],movers:[[.255,'cart'],[.665,'duck'],[.765,'duck'],[.93,'ball']],flows:[[.59,.655,3],[.68,.745,-3],[.765,.815,3]]},
  {n:'Zero Gravity',sky:7,p:[[0,0,0,10],[0,28,0,10],[-14,48,0,10],[-38,50,0,10],[-58,38,0,10],[-80,46,0,10],[-90,68,0,10],[-78,90,0,10],[-54,98,0,11],[-28,96,0,12],[-2,96,0,12],[22,88,0,11],[32,66,0,10],[26,42,0,10],[38,20,0,10],[60,10,0,10],[68,-14,0,10],[52,-34,0,10],[28,-34,0,10],[8,-38,0,10],[0,-20,0,10]],
    rooms:[[0,'lab'],[.13,'volt'],[.37,'space'],[.60,'lab'],[.80,'volt'],[.93,'lab']],
    bags:[.10,.35,.62,.90],stars:[[.05,1],[.23,-1],[.66,1],[.75,-1]],pads:[[.385,0],[.70,-2]],wet:[[.64,2],[.77,-2]],ramps:[[.425,0,5.2,1.25],[.51,0,5.2,1.25]],movers:[[.115,'robot'],[.685,'robot'],[.95,'robot']],zaps:[.175,.225,.29,.83,.875]}];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export function buildTrack(i,flip=false){const D=TRACKS[i],n=D.p.length,raw=[];
  for(let k=0;k<n;k++)for(let j=0;j<40;j++){const q=[-1,0,1,2].map(o=>D.p[(k+o+n)%n]);raw.push([0,1,2,3].map(c=>cr(q[0][c],q[1][c],q[2][c],q[3][c],j/40)))}
  if(flip)for(const r of raw)r[0]*=-1;
  // even steps along the line, and the bends are smoothed so no wall ever folds
  let P=raw;for(let r=0;r<3;r++){const len=[0];for(let k=1;k<=P.length;k++){const a=P[k-1],b=P[k%P.length];len.push(len[k-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const L=len[P.length],N=Math.round(L/.5),o=[];let k=0;for(let m=0;m<N;m++){const s=L*m/N;while(len[k+1]<s)k++;const t=(s-len[k])/(len[k+1]-len[k]||1),a=P[k],b=P[(k+1)%P.length];o.push(a.map((v,c)=>mix(v,b[c],t)))}
    P=r<2?o.map((_,m)=>[0,1,2,3].map(c=>{let v=0,w=0;for(let j=-14;j<=14;j++){const g=1-Math.abs(j)/15;v+=o[(m+j+N)%N][c]*g;w+=g}return v/w})):o}
  const N=P.length;let L=0;const seg=P.map((a,k)=>{const b=P[(k+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);L+=l;return l});const ds=L/N,x=[],z=[],y=[],w=[],a=[],kk=[];
  P.forEach((p,k)=>{const b=P[(k+1)%N],c=P[(k-1+N)%N];x.push(p[0]);z.push(p[1]);y.push(p[2]);w.push(p[3]);a.push(Math.atan2(b[0]-c[0],b[1]-c[1]))});for(let k=0;k<N;k++)kk.push(wrap(a[(k+1)%N]-a[(k-1+N)%N])/2/ds);
  const T={i,flip,n:D.n,sky:D.sky,L,N,ds,x,z,y,w,a,k:kk,m:flip?-1:1};
  T.at=(s,d=0,o={})=>{s=((s%L)+L)%L;const f=s/ds,q=Math.floor(f)%N,r=(q+1)%N,t=f-Math.floor(f),A=a[q]+wrap(a[r]-a[q])*t;o.a=A;o.x=mix(x[q],x[r],t)+Math.cos(A)*d;o.z=mix(z[q],z[r],t)-Math.sin(A)*d;o.y=mix(y[q],y[r],t);o.w=mix(w[q],w[r],t);o.k=mix(kk[q],kk[r],t);return o};
  T.room=s=>{const f=((s%L)+L)%L/L;let r=D.rooms[0][1];for(const[q,k]of D.rooms)if(f>=q)r=k;return r};T.rooms=D.rooms.map(([f,k],j)=>({k,s0:f*L,s1:(D.rooms[j+1]?D.rooms[j+1][0]:1)*L}));
  T.bags=[];for(const f of D.bags){const W=T.at(f*L).w/2-1.7;for(let j=0;j<4;j++)T.bags.push({s:f*L,d:-W+j*W*2/3,off:0})}
  T.stars=[];for(const[f,q]of D.stars)for(let j=0;j<6;j++)T.stars.push({s:f*L+j*3.2,d:q*T.m*Math.sin(j/5*Math.PI)*3.1,off:0});
  T.pads=D.pads.map(([f,d])=>({s:f*L,d:d*T.m}));T.wet=D.wet.map(([f,d])=>({s:f*L,d:d*T.m,r:1.55}));T.ramps=D.ramps.map(([f,d,l,h])=>({s:f*L,d:d*T.m,l,h,w:3.1}));T.movers=D.movers.map(([f,k],j)=>({s:f*L,k,per:k==='ball'?3.1:4.2+j*.5,ph:j*1.7,amp:T.at(f*L).w/2-1.5}));
  T.fans=(D.fans||[]).map(([f,d])=>({s:f*L,d:d*T.m,r:1.35}));T.flows=(D.flows||[]).map(([a,b,d])=>({s:a*L,l:(b-a)*L,d:d*T.m,w:3.6}));T.zaps=(D.zaps||[]).map((f,j)=>({s:f*L,per:3.6,ph:j*1.1*T.m}));
  T.surf=s=>SURF[T.room(s)];T.flow=(s,d)=>T.flows.some(q=>{const g=gap(s,q.s,L);return g>=0&&g<=q.l&&Math.abs(d-q.d)<q.w/2+.2});
  return T}
export const gap=(a,b,L)=>{let d=(a-b)%L;if(d>L/2)d-=L;if(d<-L/2)d+=L;return d};
export const moverAt=(m,t)=>m.amp*Math.sin(t*TAU/m.per+m.ph);
// the half of the hall that sparks: 1 is left, -1 right. zapSoon is how long until it changes
export const zapAt=(z,t)=>Math.floor((t+z.ph)/(z.per/2)+100)%2?1:-1,zapSoon=(z,t)=>{const h=z.per/2;return h-((((t+z.ph)%h)+h)%h)};
// how high the floor is at a place, ramps included
export function floorAt(T,s,d,o){const y=T.at(s,0,o).y;for(const r of T.ramps){const q=gap(s,r.s,T.L);if(q>=0&&q<=r.l&&Math.abs(d-r.d)<r.w/2+.35)return y+r.h*q/r.l}return y}

/* ---------- one race after another ---------- */
export function newGame(rnd=Math.random,opt={}){
  const G={t:0,phase:'idle',race:0,karts:[],shots:[],glue:[],events:[],up:{},stars:0,knocks:0,paid:0,wins:0,lives:2,wait:0,T:null,places:[],offer:[],best:9},O={},O2={};let id=0;
  const say=(k,o={})=>G.events.push({k,...o});
  // every game goes through all the tracks in its own order, the plain one first, and then mirrored
  G.order=TRACKS.map((_,i)=>i);for(let i=TRACKS.length;--i>1;){const j=1+Math.floor(rnd()*i);[G.order[i],G.order[j]]=[G.order[j],G.order[i]]}
  G.points=()=>G.paid+G.stars*5+G.knocks*10;
  // the track of a race, and if it is mirrored
  G.which=race=>[opt.track??G.order[(race-1)%TRACKS.length],opt.flip??(race-1)%(TRACKS.length*2)>=TRACKS.length];
  G.next=()=>{G.race++;const n=G.race-1;G.T=buildTrack(...G.which(G.race));G.shots=[];G.glue=[];G.places=[];const T=G.T,order=[...RIVALS.keys()],first=!G.karts.length;
    if(first)G.karts=[0,1,2,3,4,5].map(id=>({id,me:id===0}));for(const c of G.karts){const slot=c.me?5:c.id-1,s=-3.2-Math.floor(slot/2)*3.4-(slot%2)*1.5,d=slot%2?1.9:-1.9,p=T.at(s,d);
      Object.assign(c,{x:p.x,z:p.z,y:p.y,vy:0,air:false,a:p.a,v:0,s,d,prog:s,lap:0,drift:0,ch:0,hop:0,boost:0,pow:0,stun:0,safe:0,stuck:0,slip:0,gum:false,item:null,n:0,spare:null,stars:0,kx:0,kz:0,place:slot+1,done:0,trick:0,airT:0,held:false,lag:0,think:null,drag:0,late:0,
        // how good a classmate is: the first ones on the grid are the fastest, and everybody gets better race after race
        q:c.me?1:.985+.012*(4-c.id)/4*2-.012+Math.min(.4,.028*n),brave:c.me?1:clamp(.55+n*.12-(c.id-1)*.07,.2,1)})}
    G.phase='grid';G.wait=3.9;G.t=0;G.count=4;G.last=0;say('race',{n:G.race})};
  G.start=()=>G.next();
  const me=()=>G.karts[0];Object.defineProperty(G,'me',{get:me});const has=(c,k)=>c.me&&G.up[k];
  function hurt(c,by,how){if(c.stun>0||c.safe>0||c.done)return false;if(c.gum){c.gum=false;c.safe=.6;say('pop',{c});return false}c.stun=1.15;c.safe=2.7;c.drift=0;c.ch=0;c.boost=0;const l=Math.min(3,c.stars);c.stars-=l;say('spin',{c,by,how,l});if(by&&by.me&&by!==c){G.knocks++;say('knock',{c,how})}return true}
  const push=(c,t,p=1)=>{c.boost=Math.max(c.boost,t);c.pow=p};
  function give(c){if(c.item&&!(has(c,'double')&&!c.spare))return;const roll=()=>{const r=(c.place-1)/5,W={planes:5,glue:5-3*r,soda:2+4*r,gum:4-2.5*r,ball:1+2.5*r,hunter:c.place===1?0:.8+2.7*r,bell:c.place<4?0:1.6*r};let t=0;for(const k in W)t+=W[k];let x=rnd()*t;for(const k in W)if((x-=W[k])<0)return k;return'planes'};
    if(!c.item){c.item=roll();c.n=ITEMS[c.item].c;if(has(c,'double'))c.spare=roll()}else c.spare=roll();c.late=.7+rnd()*2.2;say('item',{c})}
  function use(c){if(!c.item||c.stun>0||c.done)return;const k=c.item,T=G.T,e={k,c};
    if(k==='planes')G.shots.push({id:++id,k,by:c,s:c.s+1.5,d:c.d,v:Math.max(c.v,KART.top)+17,vd:Math.sin(wrap(c.a-T.at(c.s).a))*6,y:c.y-T.at(c.s).y+.75,l:2.6});
    else if(k==='hunter'){const q=G.karts.filter(o=>o.prog>c.prog&&!o.done).sort((a,b)=>a.prog-b.prog)[0];G.shots.push({id:++id,k,by:c,s:c.s+1.5,d:c.d,v:KART.top+15,vd:0,y:.9,l:9,to:q})}
    else if(k==='ball')G.shots.push({id:++id,k,by:c,s:c.s+2,d:c.d,v:Math.max(c.v,KART.top)+7,vd:rnd()<.5?4:-4,y:.55,l:8});
    else if(k==='glue')drop(c);else if(k==='soda')push(c,1.7,1.12);else if(k==='gum')c.gum=true;
    else if(k==='bell'){for(const o of G.karts)if(o.prog>c.prog&&!o.done&&!(o.safe>0)){if(o.gum){o.gum=false;say('pop',{c:o})}else{o.stuck=Math.max(o.stuck,1.9);o.boost=0;o.drift=0;o.ch=0}}}
    if(--c.n<=0){c.item=c.spare;c.spare=null;c.n=c.item?ITEMS[c.item].c:0;c.late=.8+rnd()*1.5}else c.late=.35+rnd()*.7;say('use',{c,item:k})}
  const drop=c=>{if(G.glue.length>14)G.glue.shift();G.glue.push({id:++id,by:c,s:c.s-2,d:c.d,t:0,l:30})};

  // one kart for one moment. i: steer -1..1 (left is more), slide held, brake, use
  function drive(c,i,dt){const T=G.T,go=G.phase!=='grid',K=KART,surf=T.surf(c.s),ice=surf==='ice'&&!c.air&&!has(c,'tires'),stream=surf==='water'&&T.flow(c.s,c.d);c.wade=surf==='water'&&!c.air;c.stream=stream&&!c.air;for(const k of['boost','stun','safe','stuck','slip','hop'])c[k]=Math.max(0,c[k]-dt);const was=c.stunned;c.stunned=c.stun>0;if(was&&!c.stunned&&has(c,'fizz')){push(c,1.1);say('fizz',{c})}
    let steer=clamp(i.steer||0,-1,1);const press=i.slide&&!c.held;c.held=!!i.slide;
    if(c.stun>0||c.slip>0)steer*=.2;
    if(i.use)use(c);
    // drifting: it starts with a hop, keeps its direction, and pays when the button is let go
    if(press&&go&&c.stun<=0){if(!c.air){c.hop=.22;if(!c.drift)c.want=true}else if(!c.trick&&c.airT>.08){c.trick=1;say('trick',{c})}}if(!i.slide)c.want=false;
    if(c.want&&!c.air&&c.v>9&&Math.abs(steer)>.25&&c.slip<=0){c.drift=Math.sign(steer);c.ch=0;c.want=false;say('drift',{c})}
    if(c.drift){if(c.v<7||c.stun>0||c.slip>0||c.stuck>0){c.drift=0;c.ch=0}else if(!i.slide){const l=level(c);if(l){push(c,BOOST[l-1],1);say('boost',{c,l});if(has(c,'trail'))drop(c)}c.drift=0;c.ch=0}else if(!c.air){const b=level(c);c.ch+=dt*(.75+.5*Math.max(0,steer*c.drift))*(ice?1.6:1);if(level(c)>b)say('level',{c,l:b+1})}}
    let turn=c.drift?c.drift*mix(K.slideLow,K.slideHigh,(steer*c.drift+1)/2):steer*K.turn;turn*=clamp(c.v/7)*(c.me?1:Math.max(1,c.q));if(c.air)turn*=surf==='space'?.8:.5;c.turn=turn;c.steer=steer;c.a+=turn*dt;
    // speed
    let top=K.top*c.q*(1+.007*Math.min(10,c.stars))*(c.band||1);if(!c.drift)top*=1-.07*Math.abs(steer);else top*=.985;if(c.boost>0)top+=K.boost*c.pow;if(c.stuck>0)top=Math.min(top,7.5);if(c.drag>0)top+=2.2;if(surf==='slide')top+=3.5;if(!c.air&&surf==='water')top+=stream?5:has(c,'tires')?0:-1.6;if(i.brake)top=5;if(c.stun>0)top=3.5;if(!go)top=0;if(c.done)top*=.8;
    c.v+=clamp(top-c.v,-dt*(c.stun>0?30:i.brake?22:c.stuck>0?40:11),dt*(c.boost>0?34:mix(13,4,clamp(c.v/K.top))));
    // where it goes
    const f=Math.exp(-dt*5);c.kx*=f;c.kz*=f;// on ice a kart keeps going the old way for a moment
    if(ice)c.lag-=turn*dt;c.lag*=Math.exp(-dt*(ice?5.5:12));const go_a=c.a+c.lag;c.x+=(Math.sin(go_a)*c.v+c.kx)*dt;c.z+=(Math.cos(go_a)*c.v+c.kz)*dt;
    let s=c.s;for(let n=0;n<3;n++){T.at(s,0,O);const dx=c.x-O.x,dz=c.z-O.z,sn=Math.sin(O.a),cs=Math.cos(O.a);c.d=dx*cs-dz*sn;s+=(dx*sn+dz*cs)/Math.max(.35,1-O.k*c.d)}T.at(s,0,O);const go_=gap(s,c.s,T.L);c.s=((s%T.L)+T.L)%T.L;c.prog+=go_;
    const lim=O.w/2-K.edge;c.wall=0;if(Math.abs(c.d)>lim){const side=Math.sign(c.d),rel=wrap(c.a+c.lag-O.a),into=Math.max(0,Math.sin(rel)*side);c.d=side*lim;c.x=O.x+Math.cos(O.a)*c.d;c.z=O.z-Math.sin(O.a)*c.d;c.wall=side;c.lag*=.3;const hit=into*c.v;if(hit>1.2){c.v*=1-.55*into;c.a-=side*into*(ice?.4:.62);if(hit>4){c.drift=0;c.ch=0;say('bump',{c,v:hit})}}else c.v-=c.v*.35*dt}
    {const rel=wrap(c.a-O.a);if(Math.abs(rel)>1.2)c.a=O.a+Math.sign(rel)*1.2}
    // up and down
    // the side of a ramp is a wall too
    if(!c.air)for(const r of T.ramps)if(floorAt(T,c.s,c.d,O2)-c.y>.4&&Math.abs(gap(r.s,c.s,T.L))<12){const e=Math.sign(c.d-r.d)||1,d=r.d+e*(r.w/2+.37);if(Math.abs(c.d-d)<.9){c.x+=Math.cos(O.a)*(d-c.d);c.z-=Math.sin(O.a)*(d-c.d);c.d=d}}
    const g=floorAt(T,c.s,c.d,O2);if(!c.air){const rise=(g-c.y)/dt;if(c.y-g>.12+Math.max(0,c.climb||0)*dt||(c.climb>2.2&&rise<c.climb-2)){c.air=true;c.airT=0;c.trick=0;c.vy=clamp(c.climb||0,-2,7);say('air',{c})}else{c.climb=mix(c.climb||0,rise,.5);if(rise>14)c.climb=0;c.y=g}}
    if(c.air){c.airT+=dt;const w=has(c,'wings')&&c.vy<1;c.vy-=K.g*(w?.36:1)*(surf==='space'?.42:1)*dt;c.y+=c.vy*dt;if(c.y<=g){c.y=g;c.air=false;c.climb=0;const v=-c.vy;c.vy=0;say('land',{c,v});if(c.airT>.25&&(c.trick||has(c,'wings'))&&c.stun<=0){push(c,.95);say('boost',{c,l:1})}c.trick=0}}
    // a kart close behind another one is pulled along
    let near=false;if(go)for(const o of G.karts){if(o===c)continue;const q=gap(o.s,c.s,T.L);if(q>2&&q<9&&Math.abs(o.d-c.d)<1.1)near=true}c.drag=clamp((c.drag||0)+(near?dt:-dt*2),-.6,.6);
    if(!go||c.done)return;
    // what lies on the floor
    for(const b of T.bags)if(b.off<=G.t){const m=has(c,'magnet')?3.4:1.25,q=gap(b.s,c.s,T.L);if(Math.abs(q)<(m>2?2.6:1.2)&&Math.abs(b.d-c.d)<m&&c.y-O2.y<1.6){b.off=G.t+3.5;say('bag',{c,b});give(c)}}
    for(const b of T.stars)if(b.off<=G.t){const m=has(c,'magnet')?3.6:1.15;if(Math.abs(gap(b.s,c.s,T.L))<(m>2?2.6:1.1)&&Math.abs(b.d-c.d)<m){if(!c.me&&c.stars>5)continue;b.off=G.t+9;c.stars=Math.min(10,c.stars+1);if(c.me)G.stars++;say('star',{c,b})}}
    if(!c.air){for(const p of T.pads)if(Math.abs(gap(p.s,c.s,T.L))<1.5&&Math.abs(p.d-c.d)<1.5){if(c.boost<.7)say('pad',{c});push(c,.9)}
      for(const p of T.fans)if(Math.hypot(gap(p.s,c.s,T.L),p.d-c.d)<p.r+.15){c.air=true;c.airT=0;c.trick=0;c.climb=0;c.vy=9;c.y+=.05;say('fan',{c,p});break}
      if(!has(c,'tires')&&c.stun<=0){for(const p of T.wet)if(c.slip<=0&&!(c.safe>0)&&Math.hypot(gap(p.s,c.s,T.L),p.d-c.d)<p.r+.2){c.slip=.75;c.drift=0;c.ch=0;c.v*=.86;say('slip',{c})}
        for(let n=G.glue.length;n--;){const p=G.glue[n];if(p.t>.35&&p.by!==c&&Math.hypot(gap(p.s,c.s,T.L),p.d-c.d)<1.45){G.glue.splice(n,1);if(c.gum){c.gum=false;say('pop',{c})}else if(c.safe<=0){c.stuck=1.7;c.safe=2.6;c.drift=0;c.ch=0;c.boost=0;say('stuck',{c,by:p.by});if(p.by.me){G.knocks++;say('knock',{c,how:'glue'})}}}}}}
    for(const m of T.movers)if(c.y-O2.y<.9&&Math.abs(gap(m.s,c.s,T.L))<1.25&&Math.abs(moverAt(m,G.t)-c.d)<1.35)hurt(c,null,m.k);
    for(const z of T.zaps)if(c.y-O2.y<.9&&Math.abs(gap(z.s,c.s,T.L))<.75&&c.d*zapAt(z,G.t)>.35)hurt(c,null,'zap');
    // laps
    const lap=Math.floor(c.prog/T.L);if(lap>c.lap){c.lap=lap;if(lap>=LAPS){c.done=G.t;G.places.push(c);c.place=G.places.length;c.drift=0;say('done',{c})}else{say('lap',{c,n:lap+1});if(has(c,'gum'))c.gum=true;if(has(c,'pouch')&&!c.item){c.item='planes';c.n=3}}}}
  const level=c=>c.ch>=CHARGE[2]?3:c.ch>=CHARGE[1]?2:c.ch>=CHARGE[0]?1:0;G.level=level;

  /* How a classmate drives (and the test players): looks ahead along the hall, takes the inside of the bend, drifts through the tight ones.
     sk: {slide 0..1 how often it drifts, late: how many seconds behind it sees, shaky, line 0..1, aim 0..1 how well it uses what it has} */
  G.mind=(c,dt,sk)=>{const T=G.T,M=c.think||(c.think={o:(rnd()-.5)*2.6,t:0,w:rnd()*9,in:{steer:0},slide:false,use:0,pick:0});M.t-=dt;M.w+=dt;if(M.t<=0){M.t=1.2+rnd()*2;M.o=(rnd()-.5)*(3.4-1.6*sk.line);M.sl=rnd()<sk.slide;M.see=rnd()<.35+.65*sk.line}
    const v=Math.max(6,c.v),k1=T.at(c.s+v*.5,0,O).k,k2=T.at(c.s+v*.85,0,O).k,k0=T.at(c.s+v*.12,0,O).k,W=T.at(c.s,0,O).w/2-1.5,bend=(k1+k2)/2;
    let d=clamp(bend*55*sk.line,-W*.8,W*.8)+M.o*(Math.abs(bend)>.03?.35:1);
    // lunch bags pull, dangers push
    if(!c.item)for(const b of T.bags){const q=gap(b.s,c.s,T.L);if(q>2&&q<20&&b.off<=G.t+.4&&Math.abs(b.d-c.d)<2.6){d=mix(d,b.d,.8);break}}
    const avoid=(s,e,r)=>{const q=gap(s,c.s,T.L);if(M.see&&q>-.5&&q<v*1.25&&Math.abs(d-e)<r)d=e+(d>e||e<-W+r?1:-1)*r;if(M.see&&q>-.5&&q<v*1.25&&Math.abs(d)>W+.2)d=e-(Math.sign(d))*r};
    for(const p of T.wet)avoid(p.s,p.d,2.7);for(const p of G.glue)if(p.by!==c)avoid(p.s,p.d,2.2);for(const m of T.movers){const q=gap(m.s,c.s,T.L);if(q>0&&q<v*1.25){const e=moverAt(m,G.t+q/v);avoid(m.s,e,3);if(M.see&&Math.abs(e)<2)d=Math.sign(d-e||1)*Math.min(W,Math.abs(e)+3)}}
    for(const z of T.zaps){const q=gap(z.s,c.s,T.L);if(M.see&&q>-.5&&q<v*1.2){const e=zapAt(z,G.t+q/v);if(d*e>-1.6)d=-e*Math.min(W,2.6)}}
    if(sk.line>.4)for(const f of T.flows){const q=gap(c.s,f.s,T.L);if(q>-8&&q<f.l-3)d=mix(d,f.d,.85)}
    for(const o of G.karts){if(o===c)continue;const q=gap(o.s,c.s,T.L);if(q>.5&&q<6&&o.v<c.v+1&&Math.abs(o.d-d)<1.6)d+=(d>=o.d?1:-1)*1.7}
    d=clamp(d,-W,W);const look=5+v*.42,A=T.at(c.s+look,d,O),err=wrap(Math.atan2(A.x-c.x,A.z-c.z)-c.a-c.lag*.7),om=clamp(err*2*v/look*1.15,-3,3)+Math.sin(M.w*2.3)*sk.shaky;
    const tight=Math.abs(k1)>.034&&Math.abs(k2)>.03&&k1*k2>0&&om*k1>0;if(!c.drift&&!M.slide&&tight&&M.sl&&!c.air)M.slide=true;else if(M.slide&&(c.drift?(k1*c.drift<.018&&k0*c.drift<.03)||om*c.drift<-.35:!tight))M.slide=false;
    const steer=c.drift?clamp(((om*c.drift-KART.slideLow)/(KART.slideHigh-KART.slideLow)*2-1),-1,1)*c.drift:clamp(om/KART.turn,-1,1);
    const brake=!c.drift&&!M.slide&&Math.abs(om)>KART.turn*1.5&&c.v>14;
    let u=false;c.late-=dt;if(c.item&&c.late<=0){const ah=G.karts.some(o=>o!==c&&!o.done&&(q=>q>2&&q<26)(gap(o.s,c.s,T.L))&&Math.abs(o.d-c.d)<2.4),be=G.karts.some(o=>o!==c&&!o.done&&(q=>q<-2&&q>-22)(gap(o.s,c.s,T.L)));
      u={planes:ah||rnd()<dt*.12,hunter:c.place>1,glue:be||rnd()<dt*.1,soda:Math.abs(k1)<.03&&Math.abs(k2)<.04,gum:be||c.place===1,ball:ah||rnd()<dt*.15,bell:true}[c.item];if(sk.aim<1&&!u)u=rnd()<dt*(1-sk.aim)*.6;else if(u&&rnd()>sk.aim*dt*6+dt)u=false}
    const now={steer,slide:M.slide,brake,use:u,air:c.air};if(sk.late){M.q||=[];M.q.push(now);const n=Math.round(sk.late/dt),o=M.q.length>n?M.q.shift():M.q[0];return{...o,use:u}}if(c.air&&!c.trick&&c.airT>.15&&sk.slide>.5)now.slide=!c.held;return now};
  const BOT=c=>({slide:c.brave,late:0,shaky:.12*(1-c.brave),line:.55+.4*c.brave,aim:.35+.5*c.brave});

  G.step=(dt,input)=>{G.t+=dt;const T=G.T;
    if(G.phase==='grid'){G.wait-=dt;const n=Math.ceil(G.wait);if(n!==G.count&&n<=3){G.count=n;if(n>0)say('count',{n})}for(const c of G.karts){c.steer=c.me?input.steer||0:0;c.held=c.me&&input.slide}if(G.wait<=0){G.phase='race';G.t=0;say('go');if(G.up.fizz){push(G.me,1.7);say('fizz',{c:G.me})}if(G.up.gum)G.me.gum=true;if(G.up.pouch){G.me.item='planes';G.me.n=3}}return}
    if(G.phase!=='race'&&G.phase!=='finish')return;
    for(const c of G.karts){if(!c.me){const q=c.prog-G.me.prog;c.band=G.me.done?1:q>12?mix(1,.955+.045*Math.min(1,(G.race-1)/5),clamp((q-12)/45)):q<-10?mix(1,1.05,clamp((-q-10)/40)):1}drive(c,c.me&&!c.done?input:G.mind(c,dt,c.me?{slide:0,late:0,shaky:0,line:.8,aim:0}:BOT(c)),dt)}
    // karts push each other
    for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const a=G.karts[i],b=G.karts[j];if(Math.abs(gap(a.s,b.s,T.L))>3||Math.abs(a.y-b.y)>1.2)continue;const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||.01,m=KART.r*2;if(l>=m)continue;const nx=dx/l,nz=dz/l,o=(m-l)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const rv=(Math.sin(a.a)*a.v-Math.sin(b.a)*b.v)*nx+(Math.cos(a.a)*a.v-Math.cos(b.a)*b.v)*nz;if(rv>0){const p=Math.min(5,1.2+rv*.55);a.kx-=nx*p;a.kz-=nz*p;b.kx+=nx*p;b.kz+=nz*p;if(rv>2.5)say('clash',{a,b,v:rv});if(G.up.bumper&&(a.me&&a.boost>0||b.me&&b.boost>0))hurt(a.me?b:a,G.me,'bumper')}}
    // what flies and rolls
    for(let n=G.shots.length;n--;){const p=G.shots[n],q=T.at(p.s,0,O),W=q.w/2;p.l-=dt;p.t=(p.t||0)+dt;let aim=null;
      if(p.k==='hunter'){if(!p.to||p.to.done||gap(p.to.s,p.s,T.L)<-4)p.to=G.karts.filter(o=>o!==p.by&&!o.done&&gap(o.s,p.s,T.L)>0).sort((a,b)=>gap(a.s,p.s,T.L)-gap(b.s,p.s,T.L))[0];aim=p.to;if(aim){const g=gap(aim.s,p.s,T.L),e=g<16?aim.d:0;p.d+=clamp(e-p.d,-dt*9,dt*9)}}
      else if(p.k==='planes'){for(const o of G.karts){if(o===p.by||o.done)continue;const g=gap(o.s,p.s,T.L);if(g>0&&g<18&&Math.abs(o.d-p.d)<2)aim=o}if(aim)p.vd=mix(p.vd,clamp((aim.d-p.d)*4,-5,5),1-Math.exp(-dt*5));else p.vd*=Math.exp(-dt*1.5);p.y+=(.75-p.y)*(1-Math.exp(-dt*2))}
      p.d+=p.vd*dt;p.s+=p.v*dt/Math.max(.5,1-q.k*p.d);p.s=((p.s%T.L)+T.L)%T.L;if(Math.abs(p.d)>W-.6){if(p.k==='ball'){p.d=Math.sign(p.d)*(W-.6);p.vd=-Math.sign(p.d)*Math.abs(p.vd);say('bounce',{p})}else if(p.k==='planes')p.l=0;else p.d=Math.sign(p.d)*(W-.6)}
      for(const o of G.karts){if(o===p.by&&p.t<(p.k==='ball'?1.5:99))continue;const g=gap(o.s,p.s,T.L);if(Math.abs(g)<1.15&&Math.abs(o.d-p.d)<(p.k==='ball'?1.35:1.1)&&o.y-T.at(o.s,0,O2).y<1.5){if(o.done||o.safe>0&&p.k==='ball')continue;hurt(o,p.by,p.k);if(p.k!=='ball')p.l=0;break}}
      if(p.l<=0){G.shots.splice(n,1);say('gone',{p})}}
    for(let n=G.glue.length;n--;){const p=G.glue[n];p.t+=dt;if((p.l-=dt)<=0)G.glue.splice(n,1)}
    // who is where
    const left=G.karts.filter(c=>!c.done).sort((a,b)=>b.prog-a.prog);left.forEach((c,i)=>{const p=G.places.length+i+1;if(c.place!==p){const o=c.place;c.place=p;if(c.me)say('place',{p,o})}});
    if(G.phase==='race'){const m=G.me;if(!m.done&&G.places.length===5&&!G.last)G.last=G.t+6;if(m.done||G.last&&G.t>G.last||m.place>3&&G.places.length>=3&&G.t-G.places[2].done>9){if(!m.done){G.places.push(m);m.place=G.places.length;m.done=G.t}G.phase='finish';G.wait=3.4;const pay=PAY[m.place-1];G.paid+=pay;const ok=m.place<=3;if(ok)G.wins++;else G.lives--;if(m.place===1)G.firsts=(G.firsts||0)+1;say('finish',{p:m.place,pay,ok})}}
    else if((G.wait-=dt)<=0){if(G.lives<=0){G.phase='over';say('over')}else if(G.me.place<=3){const l=Object.keys(POWERS).filter(k=>!G.up[k]);for(let i=l.length;i--;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);if(G.offer.length){G.phase='pick';say('pick')}else G.next()}else{G.race--;G.next();say('again')}}};
  G.choose=k=>{if(G.phase!=='pick'||!POWERS[k])return;G.up[k]=1;say('power',{p:k});G.next()};
  return G}
