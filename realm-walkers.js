/* ================================================================
   VILLAGERS ON THEIR WAY: a few people in every village who stroll
   along the walkways, stop at a house or on the square, look round,
   or have a chat with somebody. They are the 3D people of
   realm-folk.js; who they are comes from realm-ui.js (D.folk).
   They keep to the paths, clear of doors, merchants and each other,
   stay out of the houses, and wait for a student who comes close.
   Only the village the student is near is awake.
   ================================================================ */
const CELL=.6,HALF=52,SPEED=1.1,ROOM=.5,NEAR=78,FEW=2,MANY=4;   // metres; FEW: how many on a slow device
const PATH=1.35,ROAD=1.3,ROADS_TO=34,YARD=7.4,DOOR=2.3,APART=1.6;   // half a walkway, half a road, how far along the roads, the square, how far from a door and from other people
const rnd=(a,b)=>a+Math.random()*(b-a),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const seg=(x,z,[ax,az,bx,bz])=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(ax+dx*t-x,az+dz*t-z)};
/* away(town): how many of its people are off helping against a roaming boss. A: scene, me, folk, looks (town id: list of looks), towns ([{id,x,z}]), VILLAGE, ROADS, ground, free(x,z,room), people() (everyone
   who stands still: [x,z]), solidC and dropSolid */
export function makeWalkers(A){
  const{me,folk}=A,still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  const towns=A.towns.map(t=>({...t,all:null,cells:null}));let on=null;

  // where a village's people may walk: its square, the walkways of its houses and the start of its roads
  function plan(T){const lines=[],doors=[],id=(i,j)=>i*1000+j;T.cells=new Map();
    for(const q of A.VILLAGE)if(q.n.id===T.id){doors.push([q.dx,q.dz]);q.walk.slice(1).forEach((p,i)=>lines.push([...q.walk[i],...p,PATH]))}
    for(const r of A.ROADS)if(r.a===T.id||r.b===T.id){const[x,z]=r.a===T.id?[r.bx,r.bz]:[r.ax,r.az],d=Math.hypot(x-T.x,z-T.z),k=Math.min(1,ROADS_TO/d);lines.push([T.x,T.z,T.x+(x-T.x)*k,T.z+(z-T.z)*k,ROAD])}
    T.lines=lines;T.doors=doors;const n=Math.round(HALF/CELL);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=T.x+i*CELL,z=T.z+j*CELL;if(within(T,x,z))T.cells.set(id(i+n,j+n),[x,z])}
    T.key=(x,z)=>id(Math.round((x-T.x)/CELL)+n,Math.round((z-T.z)/CELL)+n)}
  const within=(T,x,z)=>(Math.hypot(x-T.x,z-T.z)<YARD||T.lines.some(l=>seg(x,z,l)<l[4]))&&!T.doors.some(d=>Math.hypot(d[0]-x,d[1]-z)<DOOR);
  const clear=(T,x,z,room=ROOM)=>within(T,x,z)&&A.free(x,z,room)&&!T.fixed.some(p=>Math.hypot(p[0]-x,p[1]-z)<APART);
  const straight=(T,a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.3);for(let i=1;i<=n;i++)if(!clear(T,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};

  // the way from one spot to another, cell by cell, then pulled straight
  function way(T,from,to){const goal=T.key(...to),first=T.key(...from);if(!T.cells.has(goal))return null;
    const cost=new Map([[first,0]]),back=new Map(),open=[[0,first]],shut=new Set(),ok=new Map(),at=k=>T.cells.get(k)||from;
    while(open.length){let b=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[b][0])b=i;const k=open[b][1];open[b]=open[open.length-1];open.pop();if(shut.has(k))continue;shut.add(k);if(k===goal)break;
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=k+i*1000+j;if(!(i||j)||shut.has(q)||!T.cells.has(q))continue;const p=T.cells.get(q);if(!ok.has(q))ok.set(q,clear(T,p[0],p[1]));if(!ok.get(q))continue;
        const c=cost.get(k)+Math.hypot(i,j);if(c<(cost.get(q)??1e9)){cost.set(q,c);back.set(q,k);open.push([c+Math.hypot(p[0]-to[0],p[1]-to[1])/CELL,q])}}}
    if(!shut.has(goal))return null;const raw=[to];for(let k=back.get(goal);k!=null&&k!==first;k=back.get(k))raw.unshift(at(k));raw.unshift(from);
    const out=[];for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+24);while(j>i+1&&!straight(T,raw[i],raw[j]))j--;out.push(raw[j]);i=j}
    return out}

  // whether a spot can be reached from the square
  const hub=(T,p)=>{for(let i=0;i<24;i++){const a=i*2.4,d=2+i*.2,q=[T.x+Math.sin(a)*d,T.z+Math.cos(a)*d];if(clear(T,...q))return way(T,[p.x,p.z],q)}return null};

  // somewhere to go: near a house, on the square, along a path, or up to somebody for a chat
  function spot(T,w,far){const taken=(x,z,o)=>T.all.some(q=>q!==w&&q!==o&&(Math.hypot(q.x-x,q.z-z)<APART+.3||q.to&&Math.hypot(q.to[0]-x,q.to[1]-z)<APART+.3));
    for(let n=0;n<30;n++){let x,z,face=null,pal=null;const r=Math.random();
      if(r<.25&&n<8){pal=T.all[Math.random()*T.all.length|0];if(pal===w||pal.go||pal.pal||!pal.placed)continue;const a=pal.rot+rnd(-.5,.5);x=pal.x+Math.sin(a)*1.35;z=pal.z+Math.cos(a)*1.35;face=Math.atan2(pal.x-x,pal.z-z)}
      else if(r<.5){const a=rnd(0,6.283),d=rnd(3.4,6.6);x=T.x+Math.sin(a)*d;z=T.z+Math.cos(a)*d}
      else{const l=T.lines[Math.random()*T.lines.length|0],t=Math.random(),s=(Math.random()<.5?-1:1)*rnd(.5,1),dx=l[2]-l[0],dz=l[3]-l[1],L=Math.hypot(dx,dz)||1;x=l[0]+dx*t+dz/L*s;z=l[1]+dz*t-dx/L*s}
      if(Math.hypot(x-w.x,z-w.z)<(far||0)||Math.hypot(x-me.x,z-me.z)<2.2||!clear(T,x,z,.6)||taken(x,z,pal))continue;
      return{x,z,face,pal}}
    return null}

  function wake(T){T.fixed=A.people();if(!T.cells)plan(T);
    if(!T.all)T.all=(A.looks[T.id]||[]).slice(0,MANY).map((l,i)=>({i,g:null,look:l.look,x:0,z:0,rot:0,speed:0,placed:false,go:null,to:null,wait:0,stuck:0,pal:null,solid:null,tall:.95+(i*37%9)*.011}))}
  function sleep(T){for(const w of T.all||[])lift(w)}
  // out of the world, to be put somewhere else later
  const lift=w=>{if(w.g)A.scene.remove(w.g);if(w.solid)A.dropSolid(w.solid);Object.assign(w,{g:null,o:null,solid:null,placed:false,go:null,to:null,pal:null,speed:0,lost:0})};
  const stay=(w,s)=>{w.go=null;w.to=null;w.wait=s;w.stuck=0};

  function think(T,w,dt){const d=Math.hypot(w.x-me.x,w.z-me.z);let want=w.rot,s=0;
    // a student close by: they stand still, look over (realm-folk.js), and can't be walked through
    const halt=d<(w.halt?3.1:2.4);w.halt=halt;
    if(halt&&!w.solid&&d>.8&&w.speed<.05)w.solid=A.solidC(w.x,w.z,.3);else if(!halt&&w.solid){A.dropSolid(w.solid);w.solid=null}
    if(w.go&&!halt){let p=w.go[0],dx=p[0]-w.x,dz=p[1]-w.z,l=Math.hypot(dx,dz);
      if(l<(w.go.length>1?.45:.12)){w.go.shift();if(!w.go.length){stay(w,rnd(4,11));if(w.face!=null)w.rot2=w.face;else w.rot2=w.rot+rnd(-1.2,1.2);if(w.pal){if(w.pal.go||Math.hypot(w.pal.x-w.x,w.pal.z-w.z)>1.9)w.pal=null;else{w.wait=w.pal.wait=rnd(7,13);w.pal.pal=w;w.pal.rot2=Math.atan2(w.x-w.pal.x,w.z-w.pal.z)}}}else{p=w.go[0];dx=p[0]-w.x;dz=p[1]-w.z;l=Math.hypot(dx,dz)}}
      if(w.go){want=Math.atan2(dx,dz);
        // somebody in the way: a step to the right, or a short wait
        for(const q of T.all){if(q===w||!q.placed)continue;const ex=q.x-w.x,ez=q.z-w.z,e=Math.hypot(ex,ez);if(e>1.9)continue;const a=turn(want,Math.atan2(ex,ez));if(Math.abs(a)>1.1)continue;
          const side=want+(a>0&&!q.go?-1:q.go?-1:1)*(e<1.1?1.2:.7);if(clear(T,w.x+Math.sin(side)*.7,w.z+Math.cos(side)*.7)){want=side;break}s=-1}
        const off=Math.abs(turn(w.rot,want));s=s<0?0:SPEED*(off>1.3?.12:Math.max(.35,Math.cos(off)))*(w.go.length<2?Math.min(1,.35+l):1)}}
    else if(!w.go){want=w.rot2??w.rot;
      if(!halt&&!still&&(w.wait-=dt)<0){if(w.pal){if(w.pal.pal===w)w.pal.pal=null;w.pal=null}const g=spot(T,w,5),p=g&&way(T,[w.x,w.z],[g.x,g.z]);if(p){w.go=p;w.to=[g.x,g.z];w.face=g.face;w.pal=g.pal;w.rot2=null;w.lost=0}else{w.wait=rnd(1,2);w.lost=(w.lost||0)+1}}}
    w.speed+=(s-w.speed)*Math.min(1,dt*6);if(w.speed<.03)w.speed=s?w.speed:0;
    w.rot+=turn(w.rot,want)*Math.min(1,dt*(w.go?5:2.6));
    if(w.speed>0){const x=w.x+Math.sin(w.rot)*w.speed*dt,z=w.z+Math.cos(w.rot)*w.speed*dt;
      if(A.free(x,z,.32)){w.x=x;w.z=z}else if(A.free(x,w.z,.32))w.x=x;else if(A.free(w.x,z,.32))w.z=z;else w.speed=0}
    if(w.go&&!halt)w.stuck=w.speed<.2?w.stuck+dt:Math.max(0,w.stuck-dt);
    // nobody walks through anybody: whoever is on their way gives room
    if(w.go)for(const q of T.all){const ex=w.x-q.x,ez=w.z-q.z,e=Math.hypot(ex,ez);if(q===w||!q.placed||e>.95||e<.01)continue;const k=(.95-e)*Math.min(1,dt*5)/e;if(A.free(w.x+ex*k,w.z+ez*k,.34)&&!T.fixed.some(p=>Math.hypot(p[0]-w.x-ex*k,p[1]-w.z-ez*k)<1.35)){w.x+=ex*k;w.z+=ez*k}}
    if(w.stuck>2.5)stay(w,rnd(.5,2))}

  return{towns,
    step(dt,{away,hide,weak}){let T=null,b=NEAR+(on?14:0);if(!away)for(const t of towns){const d=Math.hypot(t.x-me.x,t.z-me.z);if(d<b){b=d;T=t}}
      if(T!==on){if(on)sleep(on);on=T;if(T)wake(T)}if(!T)return;
      if((T.look=(T.look||0)-dt)<0){T.look=3;T.fixed=A.people()}
      T.all.forEach((w,i)=>{if(weak&&i>=FEW){if(w.g)w.g.visible=false;return}
        if(i<A.away(T.id)){if(w.g&&Math.hypot(w.x-me.x,w.z-me.z)>30)lift(w);if(!w.g)return}
        if(!w.placed){if((w.wait-=dt)>0)return;w.wait=1;const p=spot(T,w,0);if(!p||p.pal||!hub(T,p))return;w.x=p.x;w.z=p.z;w.rot=rnd(-3,3);w.rot2=null;w.placed=true;stay(w,rnd(.5,6));
          w.g=folk.person(w.look);w.o=folk.of(w.g);w.o.close=10;w.g.scale.setScalar(w.tall);A.scene.add(w.g)}
        // a house or a rock that came in later stands where they are, or shuts them in
        if(!w.solid&&(!A.free(w.x,w.z,.31)||w.lost>4&&Math.hypot(w.x-me.x,w.z-me.z)>18)){lift(w);return}
        think(T,w,dt);w.g.visible=!hide;w.g.position.set(w.x,A.ground(w.x,w.z),w.z);w.g.rotation.y=w.rot;w.o.speed=w.speed/w.tall})}}}
