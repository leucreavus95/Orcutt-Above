/* ================================================================
   VILLAGERS ON THEIR WAY: a few people in every village who stroll
   along the walkways, stop at a house or on the square, look round,
   or have a chat with somebody. They are the 3D people of
   realm-folk.js; who they are comes from realm-ui.js (D.folk).
   They keep to the paths, clear of doors, merchants and each other,
   stay out of the houses, and mind their own business: they go round a student who is in the way.
   Only the village the student is near is awake.
   Every student sees them in the same place: each has spots of their own in the village,
   and a timetable (at) says where they are at any time. Someone who was held up walks a
   little faster until they are back on it.
   ================================================================ */
import {dice,around,pass,turnTo,beside as next} from './realm-same.js?v=202612262236';
const CELL=.6,HALF=52,SPEED=1.1,ROOM=.5,NEAR=78,FEW=2,MANY=4;   // metres; FEW: how many on a slow device
const OUT=5,ASIDE=1.3;   // how far out from a door, and how far beside its middle, nobody stays
const PATH=1.35,ROAD=1.3,ROADS_TO=34,YARD=7.4,DOOR=2.3,APART=1.6;   // half a walkway, half a road, how far along the roads, the square, how far from a door and from other people
const SLOT=80,SPOTS=6;   // seconds from one place to stay to the next; how many spots each has
const seg=(x,z,[ax,az,bx,bz])=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(ax+dx*t-x,az+dz*t-z)};
/* away(town): how many of its people are off helping against a roaming boss. A: scene, me, folk, looks (town id: list of looks), towns ([{id,x,z}]), VILLAGE, ROADS, ground, room(x,z,r) (is there space: only what stands there for every student counts), build(T) (puts up what is still missing in a village, and says how much stands there), people(all, town) (everyone
   who stands still: [x,z]; without all only those every student has, and where the workers of the town rest), now() (the time everybody shares, seconds), students() ([x,z] of everybody who plays here, this student first) */
/* ways(town): its ways as they stand in realm-ways.js, or nothing when the village was changed since (then they are worked out here) */
export function makeWalkers(A){
  const{me,folk}=A;
  const towns=A.towns.map(t=>({...t,all:null,cells:null}));let on=null;

  // where a village's people may walk: its square, the walkways of its houses and the start of its roads
  function plan(T){const lines=[],doors=[],id=(i,j)=>i*1000+j;T.cells=new Map();
    for(const q of A.VILLAGE)if(q.n.id===T.id){doors.push([q.dx,q.dz,Math.sin(q.rot),Math.cos(q.rot)]);q.walk.slice(1).forEach((p,i)=>lines.push([...q.walk[i],...p,PATH]))}
    for(const r of A.ROADS)if(r.a===T.id||r.b===T.id){const[x,z]=r.a===T.id?[r.bx,r.bz]:[r.ax,r.az],d=Math.hypot(x-T.x,z-T.z),k=Math.min(1,ROADS_TO/d);lines.push([T.x,T.z,T.x+(x-T.x)*k,T.z+(z-T.z)*k,ROAD])}
    T.lines=lines;T.doors=doors;const n=Math.round(HALF/CELL);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=T.x+i*CELL,z=T.z+j*CELL;if(within(T,x,z))T.cells.set(id(i+n,j+n),[x,z])}
    T.key=(x,z)=>id(Math.round((x-T.x)/CELL)+n,Math.round((z-T.z)/CELL)+n)}
  const within=(T,x,z)=>(Math.hypot(x-T.x,z-T.z)<YARD||T.lines.some(l=>seg(x,z,l)<l[4]))&&!T.doors.some(d=>Math.hypot(d[0]-x,d[1]-z)<DOOR);
  const clear=(T,x,z,room=ROOM)=>within(T,x,z)&&A.room(x,z,room)&&!T.base.some(p=>Math.hypot(p[0]-x,p[1]-z)<APART);
  // the way out of a house, where people may walk but nobody stops
  const doorway=(T,x,z)=>T.doors.some(([a,b,s,c])=>{const u=x-a,v=z-b,f=u*s+v*c;return f>0&&f<OUT&&Math.abs(u*c-v*s)<ASIDE});
  const straight=(T,a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.3);for(let i=1;i<=n;i++)if(!clear(T,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};

  // the way from one spot to another, cell by cell, then pulled straight
  function way(T,from,to){const goal=T.key(...to),first=T.key(...from);if(!T.cells.has(goal))return null;
    const cost=new Map([[first,0]]),back=new Map(),list=[[0,first]],shut=new Set(),at=k=>T.cells.get(k)||from;
    while(list.length){let b=0;for(let i=1;i<list.length;i++)if(list[i][0]<list[b][0])b=i;const k=list[b][1];list[b]=list[list.length-1];list.pop();if(shut.has(k))continue;shut.add(k);if(k===goal)break;
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=k+i*1000+j;if(!(i||j)||shut.has(q)||!T.cells.has(q))continue;if(!open(T,q))continue;const p=T.cells.get(q);
        const c=cost.get(k)+Math.hypot(i,j);if(c<(cost.get(q)??1e9)){cost.set(q,c);back.set(q,k);list.push([c+Math.hypot(p[0]-to[0],p[1]-to[1])/CELL,q])}}}
    if(!shut.has(goal))return null;const raw=[to];for(let k=back.get(goal);k!=null&&k!==first;k=back.get(k))raw.unshift(at(k));raw.unshift(from);
    const out=[];for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+24);while(j>i+1&&!straight(T,raw[i],raw[j]))j--;out.push(raw[j]);i=j}
    return out}

  // the cells that can be reached from the square and everybody's spots, found once, a little in every picture
  function*reach(T){T.ok=new Map();T.home=[T.x,T.z+3];for(let i=0;i<24;i++){const a=i*2.4,d=2+i*.2,q=[T.x+Math.sin(a)*d,T.z+Math.cos(a)*d];if(clear(T,...q)&&open(T,T.key(...q))){T.home=q;break}}
    T.hub=new Set([T.key(...T.home)]);let n=0;for(const k of T.hub)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=k+i*1000+j;if(!T.hub.has(q)&&open(T,q))T.hub.add(q);if(!(++n&511))yield}
    for(let j=0;j<MANY*SPOTS;j++){spot(T,j);yield}}
  const open=(T,k)=>{let o=T.ok.get(k);if(o===undefined){const p=T.cells.get(k);T.ok.set(k,o=!!p&&clear(T,p[0],p[1]))}return o};
  const hub=(T,p)=>T.hub.has(T.key(...p));

  // the j-th spot of the village: on the square or along a path. Everybody has their own ones, so no two ever want the same. beside: right next to it, for a chat
  function spot(T,j){if(T.spots.has(j))return T.spots.get(j);let r=null;
    for(let n=0;n<40&&!r;n++){const d=k=>dice(T.id,j,n,k);let x,z;
      if(d(0)<.4){const a=d(1)*6.283,l=3.4+d(2)*3.2;x=T.x+Math.sin(a)*l;z=T.z+Math.cos(a)*l}
      else{const l=T.lines[d(1)*T.lines.length|0],t=d(2),s=(d(3)<.5?-1:1)*(.5+d(4)*.5),dx=l[2]-l[0],dz=l[3]-l[1],L=Math.hypot(dx,dz)||1;x=l[0]+dx*t+dz/L*s;z=l[1]+dz*t-dx/L*s}
      if(!clear(T,x,z,.6)||doorway(T,x,z))continue;let shut=false;for(let q=0;q<j&&!shut;q++){const o=spot(T,q);shut=!!o&&Math.hypot(o[0]-x,o[1]-z)<APART+.5}
      if(!shut&&hub(T,[x,z]))r=[x,z]}
    T.spots.set(j,r);return r}
  function beside(T,j){const k='b'+j;if(T.spots.has(k))return T.spots.get(k);const o=spot(T,j);let r=null;if(o)for(let n=0;n<12&&!r;n++){const a=dice(T.id,j,'b')*6.283+n*.524,x=o[0]+Math.sin(a)*1.35,z=o[1]+Math.cos(a)*1.35;if(clear(T,x,z,.5)&&!doorway(T,x,z)&&hub(T,[x,z]))r=[x,z]}T.spots.set(k,r);return r}
  const mine=(T,i,k,m=0)=>i+MANY*(dice(T.id,i,k,m)*SPOTS|0);
  // where someone stays in the k-th part of the day. The second of two sometimes goes to the first, and they talk
  function stay(T,i,k){const j=mine(T,i,k);if(i%2&&dice(T.id,i,k,'chat')<.35){const f=mine(T,i-1,k),b=beside(T,f);if(b)return{p:b,face:spot(T,f)}}
    if(!(i%2)&&dice(T.id,i+1,k,'chat')<.35){const b=beside(T,j);if(b)return{p:spot(T,j),face:b}}return{p:spot(T,j)||T.home,face:null}}

  // the way in pieces, how long it is, and how long it takes with a slow first and last step
  const EASE=.7;
  const measured=P=>{const at=[0];for(let i=1;i<P.length;i++)at.push(at[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=at[at.length-1];return{P,at,len,end:P[P.length-1],T:len?len/SPEED+EASE:0}};
  function leg(T,a,b){const key=a.join()+b.join();let L=T.legs.get(key);if(L)return L;const w=T.fix||Math.hypot(a[0]-b[0],a[1]-b[1])<.05?null:way(T,a,b);
    if(!T.fix&&T.legs.size>400)T.legs.clear();T.legs.set(key,L=measured(w?[a,...w]:[a]));return L}
  function along(L,t,f){const len=L.len,E=EASE/f,v=SPEED*f,full=len/v+E;t=Math.max(0,Math.min(full,t));let d,s;
    if(len<v*E){d=len*t/full;s=len/full}else if(t<E){d=v*t*t/E/2;s=v*t/E}else if(t>full-E){const r=full-t;d=len-v*r*r/E/2;s=v*r/E}else{d=v*(t-E/2);s=v}
    let i=1;while(i<L.P.length-1&&L.at[i]<d)i++;const a=L.P[i-1],b=L.P[i],k=(d-L.at[i-1])/(L.at[i]-L.at[i-1]||1);return{x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,rot:Math.atan2(b[0]-a[0],b[1]-a[1]),speed:s}}
  /* the timetable: where w is at time t. In every part of the day they go to one of their spots, look round there,
     and go on to the place where they stay. until: standing still until then */
  function at(T,w,t){const off=(w.i>>1)*SLOT/2,u=t+off,k=Math.floor(u/SLOT),s=u-k*SLOT;let D=w.day;
    if(!D||D.k!==k){const from=stay(T,w.i,k-1),to=stay(T,w.i,k),mid=spot(T,mine(T,w.i,k,'mid'));let a=mid&&leg(T,from.p,mid),b=a&&leg(T,mid,to.p),f=1;
      if(!a||a.T+b.T>SLOT-14){a=null;b=leg(T,from.p,to.p);f=Math.max(1,b.T/(SLOT-8))}
      const rest=SLOT-(a?a.T:0)-b.T/f,wait=a&&a.len?Math.min(rest*.45,12):0;D=w.day={k,a,b,f,from,to,t1:a?a.T:0,t2:(a?a.T:0)+wait,rot:(dice(T.id,w.i,k,'r')-.5)*2.4}}
    const end=D.t2+D.b.T/D.f,t0=k*SLOT-off,last=(L,p)=>{const n=L.P.length;return n>1?Math.atan2(L.P[n-1][0]-L.P[n-2][0],L.P[n-1][1]-L.P[n-2][1]):null};
    if(D.a&&s<D.t1&&D.a.len)return{...along(D.a,s,1),go:true};
    if(s<D.t2){const p=D.a.end;return{x:p[0],z:p[1],speed:0,rot:D.b.len&&s>D.t2-1?along(D.b,0,D.f).rot:(last(D.a)??0)+D.rot,until:t0+D.t2}}   // in the last second they already turn to where they go next
    if(s<end&&D.b.len)return{...along(D.b,s-D.t2,D.f),go:true};
    const p=D.b.end,f=D.to.face;return{x:p[0],z:p[1],speed:0,rot:f&&Math.hypot(f[0]-p[0],f[1]-p[1])<2?Math.atan2(f[0]-p[0],f[1]-p[1]):(last(D.b)??last(D.a||D.b)??0)-D.rot,until:t0+SLOT}}

  /* The spots and ways of a village as they are kept in realm-ways.js, the same for every student whatever they have chopped, opened or built:
     home, spots (0: none), beside, and the ways between those one villager uses [from, to, x, z, x, z...]; centimetres from the village's middle */
  const HOME=MANY*SPOTS*2,nodes=T=>{const L=[];for(let j=0;j<MANY*SPOTS;j++){L[j]=spot(T,j);L[MANY*SPOTS+j]=beside(T,j)}L[HOME]=T.home;return L};
  function known(T,W){const p=(x,z)=>[T.x+x/100,T.z+z/100],at=v=>v?p(...v):null,n=MANY*SPOTS;T.fix=true;T.prep=null;T.home=at(W.home);T.spots=new Map();T.legs=new Map();W.spots.forEach((v,j)=>T.spots.set(j,at(v)));W.beside.forEach((v,j)=>T.spots.set('b'+j,at(v)));const N=nodes(T);
    for(const[u,v,...q]of W.legs){const P=[N[u]];for(let i=0;i<q.length;i+=2)P.push(p(q[i],q[i+1]));P.push(N[v]);T.legs.set(N[u].join()+N[v].join(),measured(P));T.legs.set(N[v].join()+N[u].join(),measured(P.slice().reverse()))}}
  // for tools/walk/ways.js, which writes that file
  function*write(T){T={...T,cells:null,fix:false,spots:new Map(),legs:new Map(),base:A.people(false,T.id)};A.build(T);plan(T);yield*reach(T);const cm=p=>p&&[Math.round((p[0]-T.x)*100),Math.round((p[1]-T.z)*100)],flat=p=>{if(p){const q=cm(p);p[0]=T.x+q[0]/100;p[1]=T.z+q[1]/100}},N=nodes(T);N.forEach(flat);const legs=[],own=MANY*SPOTS;
    for(let i=0;i<MANY;i++){const L=[HOME];for(let j=i;j<own;j+=MANY){L.push(j);if(i%2)L.push(own+j-1)}for(const u of L)for(const v of L)if(u<v&&N[u]&&N[v]&&!legs.some(l=>l[0]===u&&l[1]===v)){const w=way(T,N[u],N[v]);if(w)legs.push([u,v,...w.slice(0,-1).flatMap(cm)]);yield}}
    return{home:cm(T.home),spots:N.slice(0,own).map(p=>cm(p)||0),beside:N.slice(own,HOME).map(p=>cm(p)||0),legs}}

  // sig: what has been built in the village. When a workbench or a stand comes up, everybody plans anew
  function wake(T){const W=A.ways&&A.ways(T);if(W){if(T.sig!=='kept'){T.sig='kept';known(T,W)}T.fixed=A.people(true)}
    const sig=W?T.sig:A.build(T);if(T.sig!==sig){T.sig=sig;T.cells=null;for(const w of T.all||[])w.day=null}if(!W){T.base=A.people(false,T.id);T.fixed=A.people(true)}if(!W&&!T.cells){plan(T);T.spots=new Map();T.legs=new Map();T.prep=reach(T)}
    if(!T.all)T.all=(A.looks[T.id]||[]).slice(0,MANY).map((l,i)=>({i,g:null,look:l.look,x:0,z:0,rot:0,speed:0,placed:false,at:0,sx:0,sz:0,ax:0,az:0,side:0,way:0,turns:0,shut:false,tall:.95+(i*37%9)*.011}))}
  function sleep(T){for(const w of T.all||[])lift(w)}
  // out of the world, to be put back later
  const lift=w=>{if(w.g)A.scene.remove(w.g);Object.assign(w,{g:null,o:null,placed:false,speed:0,sx:0,sz:0,ax:0,az:0,side:0,way:0,turns:0,shut:false})};

  function think(T,w,dt,now){const S=A.students(),late=now-w.at;let p=at(T,w,w.at);
    if(late>30||late<-5)w.at=now;else if(!p.go)w.at=Math.min(now,Math.max(w.at,p.until+.01));else w.at=Math.min(now,w.at+(w.shut?0:dt*(late>dt*1.5?1.35:1)));
    p=at(T,w,w.at);
    // nobody walks through anybody: both step aside a little
    let ox=0,oz=0;for(const q of T.all.concat(T.fixed)){const f=Array.isArray(q),r=f?1.3:.95,ex=p.x-(f?q[0]:q.px??q.x),ez=p.z-(f?q[1]:q.pz??q.z),e=Math.hypot(ex,ez);if(q===w||!f&&!q.placed||e>r)continue;const k=(r-e)*(f?1:.55),a=e<.02?w.i*2+1:Math.atan2(ex,ez);ox+=Math.sin(a)*k;oz+=Math.cos(a)*k}
    if(ox||oz){if(!A.room(p.x+ox,p.z+oz,.32))ox=oz=0}w.px=p.x;w.pz=p.z;
    // a student: round them, or beside them where they stay. Whoever stands there already doesn't give way
    if(p.go||w.speed>.05){const[a,b]=p.go?around(w,p.x,p.z,p.rot,S,A.room):next(p.x,p.z,S);w.ax=a;w.az=b}ox+=w.ax;oz+=w.az;const e=Math.min(1,dt*3);w.sx+=(ox-w.sx)*e;w.sz+=(oz-w.sz)*e;
    const[x,z,met]=pass(w,p.x+w.sx,p.z+w.sz,S,A.room,dt),v=Math.hypot(x-w.x,z-w.z)/Math.max(dt,.001);const x0=w.x,z0=w.z;w.x=x;w.z=z;
    w.speed+=((v>3?0:v)-w.speed)*Math.min(1,dt*10);if(w.speed<.03)w.speed=0;
    turnTo(w,met&&v>.4?Math.atan2(x-x0,z-z0):p.rot,p.go?6:2.6,dt)}

  let last=0;
  return{towns,at,write,
    step(dt,{away,hide,weak}){const now=A.now();dt=Math.max(dt,Math.min(.25,now-last));last=now;   // a slow computer cuts its steps short, but the timetable goes on
      let T=null,b=NEAR+(on?14:0);if(!away)for(const t of towns){const d=Math.hypot(t.x-me.x,t.z-me.z);if(d<b){b=d;T=t}}
      if(T!==on){if(on)sleep(on);on=T;if(T)wake(T)}if(!T)return;
      if((T.look=(T.look||0)-dt)<0){T.look=3;T.fixed=A.people(true);if(!T.fix&&A.build(T)!==T.sig){wake(T);for(const w of T.all)w.placed=false}}
      if(T.prep){const end=performance.now()+2;while(!T.prep.next().done)if(performance.now()>end)return;T.prep=null}
      T.all.forEach((w,i)=>{if(weak&&i>=FEW){if(w.g)w.g.visible=false;w.placed=false;return}
        if(i<A.away(T.id)){if(w.g&&Math.hypot(w.x-me.x,w.z-me.z)>30)lift(w);if(!w.g)return}
        if(!w.placed){w.at=now;const p=at(T,w,now);w.x=w.px=p.x;w.z=w.pz=p.z;w.rot=p.rot;w.placed=true;
          if(!w.g){w.g=folk.person(w.look);w.o=folk.of(w.g);w.o.close=10;w.o.fixed=true;w.g.scale.setScalar(w.tall);A.scene.add(w.g)}}
        think(T,w,dt,now);w.g.visible=!hide;w.g.position.set(w.x,A.ground(w.x,w.z),w.z);w.g.rotation.y=w.rot;w.o.speed=w.speed/w.tall})}}}
