/* The rules of Locker Tower, without any picture: what stands on the tower, how a climber runs, jumps and falls, what knocks climbers off, and how classmates climb.
   Metres and seconds. The tower is a round core; everybody climbs around its outside. A place is an angle a (it grows to the right on the screen), a distance r from the middle and a height y;
   x = r sin a, z = r cos a. Every moving thing is a pure function of the time (see at() and hurts()), so a classmate can think ahead by playing the next second in their head. */
export const CORE=3.2,RIM=5.5,ME={r:.28,tall:1.6,run:5.3,jump:8.4,g:22.5},BOUNCE=11.8,STAR=.7,CLOCK_STAR=2,BALL=.36;
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const wrap=a=>a-TAU*Math.round(a/TAU);
export const POWERS={spring:{n:'Spring shoes',d:'Jump a good bit higher'},double:{n:'Double jump',d:'Press Jump again in the air'},wings:{n:'Paper wings',d:'Hold Jump while you fall to glide'},bookmark:{n:'Bookmark',d:'One big fall in every tower takes you back up'},bubble:{n:'Bubble',d:'The first two hits in every tower only pop bubbles'},watch:{n:'Slow watch',d:'Everything that moves is a quarter slower'},shoes:{n:'Track shoes',d:'Run faster and jump farther'},time:{n:'Hall pass',d:'15 more seconds in every tower'}};

/* ---------- where a piece is at time t ---------- */
// p: {k kind, a, r, y top, w wide, d deep, h thick} is a box that faces out; {k:'ring', a, s half its angle, r0, r1, y, h} is a piece of floor around the tower. m: how it moves
export function at(p,t,o={}){o.a=p.a;o.r=p.r;o.y=p.y;o.on=true;o.warn=0;const m=p.m;if(!m)return o;
  if(m.k==='slide')o.a+=m.amp*Math.sin(TAU*t/m.T+m.ph)/p.r;
  else if(m.k==='lift')o.y+=m.amp*Math.sin(TAU*t/m.T+m.ph);
  else if(m.k==='draw'){const q=(t/m.T+m.ph)%1*m.T,out=m.T*.62,mv=.55,k=q<mv?ease(q/mv):q<out?1:1-ease((q-out)/mv);o.r-=(1-k)*p.d;o.on=k>.12;o.warn=q>out-.5&&q<out?1:0;o.k=k}
  else if(m.k==='fly'){const q=(t/m.T+m.ph)%1,s=q<.5?ease((q-.06)/.38):1-ease((q-.56)/.38);o.a+=m.da*s;o.y+=m.dy*s;o.s=s;o.back=q>=.5}
  else if(m.k==='blink'){const q=(t/m.T+m.ph)%1;o.on=q<.56;o.warn=o.on?clamp((q-.40)/.16):0;o.k=o.on?1:0}
  else if(m.k==='drop'&&p.f){const q=t-p.f;if(q>=0){o.y-=11*q*q;o.on=false;o.gone=q>1.1}else o.warn=1}
  return o}
const TAPE=.6;   // how long an old book holds
/* ---------- what knocks a climber off: gives the push [around, outward] or null ---------- */
export function door(h,t){const q=((t+h.ph)%h.T+h.T)%h.T;return{open:q<.8?0:q<.92?ease((q-.8)/.12):q<1.25?1:1-ease((q-1.25)/.35),shake:q<.8?q/.8:0,bad:q>.8&&q<1.4}}
export function rolling(h,t){const u=((t/h.T+h.ph)%1+1)%1,x=(1-u)*h.n,k=Math.ceil(x),f=k-x;return{a:h.a+h.dir*(x-.5)*h.da,y:h.y+Math.min(k,h.n)*h.rise-h.rise*f+.32*4*f*(1-f)+BALL,r:h.r,u,x}}
function hurts(h,c,t,a,r){const R=ME.r;
  if(h.k==='spin'){if(c.y>h.y+.1||c.y+ME.tall<h.y-.1)return null;const f=h.w*t+h.ph,dx=Math.cos(f),dz=Math.sin(f),x=c.x-h.r*Math.sin(h.a),z=c.z-h.r*Math.cos(h.a),s=clamp(x*dx+z*dz,-h.L,h.L),ex=x-s*dx,ez=z-s*dz;if(ex*ex+ez*ez>(R+.05)**2)return null;const g=Math.sign(h.w*s||1),px=-dz*g,pz=dx*g,sa=Math.sin(a),ca=Math.cos(a);return[(px*ca-pz*sa)*5.5,(px*sa+pz*ca)*5.5+1.5]}
  if(h.k==='swing'){const x=wrap(a-h.a)*r;if(Math.abs(x)>.17+R)return null;const th=h.amp*Math.sin(TAU*t/h.T+h.ph),v=Math.cos(TAU*t/h.T+h.ph);for(let f=.4;f<=1.001;f+=.1){const y=h.y-Math.cos(th)*h.L*f,q=h.r+Math.sin(th)*h.L*f;if(Math.abs(q-r)<R+.05&&y>c.y-.02&&y<c.y+ME.tall)return[0,(v>0?1:-1)*6]}return null}
  if(h.k==='ball'){const b=rolling(h,t),x=wrap(b.a-a)*r,z=b.r-r,y=clamp(b.y,c.y+R,c.y+ME.tall-R)-b.y;return x*x+z*z+y*y<(R+BALL-.05)**2?[-h.dir*4.5,3.2]:null}
  if(h.k==='door'){if(c.y>h.y+1.9||c.y<h.y-.8)return null;const x=wrap(a-h.a)*r;return Math.abs(x)<.62+R*.6&&r<CORE+1.05+R*.6&&door(h,t).bad?[Math.sign(x||1)*1.5,6]:null}
  return null}

/* ---------- the parts of the tower ----------
   Each one starts at the edge of a floor (S.a, S.y) and goes on in the direction S.dir. d: how hard, 0 to 1. step(along, up) moves on; every piece also goes on the route, which classmates follow. */
const PATH=4.5;
function builder(T,rnd){const S={a:0,y:0,dir:T.dir,rr:(a,b)=>a+(b-a)*rnd(),
    go(m,up){S.a+=S.dir*m/PATH;S.y+=up},
    piece(p,o={}){p={a:S.a,y:S.y,part:S.part,...p};p.id=T.pieces.length;if(p.r===undefined)p.r=p.k==='ring'?(p.r0+p.r1)/2:CORE+p.d/2+(p.out||0);T.pieces.push(p);if(!o.off)T.route.push({p});return p},
    bad(h){h={part:S.part,...h};h.id=T.hurts.length;T.hurts.push(h);return h},
    star(m=0,up=1,r=PATH){T.stars.push({a:S.a+S.dir*m/PATH,y:S.y+up,r,part:S.part,id:T.stars.length})}};return S}
export const PARTS={
  lockers:{n:'Locker Steps',wall:'lockers',f(S,d){for(let i=0;i<7;i++){S.go(i?S.rr(2.3,2.55+.55*d):1.6,S.rr(.92,1.05+.1*d));S.piece({k:'locker',w:1.24,d:mix(1.9,1.25,d)+S.rr(-.1,.1),h:1.0});if(i===2||i===5)S.star(1.25,1.55)}}},
  pencils:{n:'Pencil Rack',wall:'board',f(S,d){for(let i=0;i<7;i++){S.go(i?S.rr(1.95,2.2+.5*d):1.8,S.rr(.85,1.05));S.piece({k:'pencil',w:mix(.62,.42,d),d:2.1,h:.42,c:i});if(i===1||i===4)S.star(0,1.0,CORE+1.95)}}},
  stairs:{n:'Ball Stairs',wall:'gym',f(S,d){const n=15,rise=.42,da=1.02/PATH;S.go(1.4,0);const a0=S.a+S.dir*da/2,y0=S.y;for(let i=0;i<n;i++){S.go(1.02,rise);S.piece({k:'stair',w:1.32,d:2.3,h:.5,c:i})}const T=mix(4.6,3.3,d),N=Math.round(mix(2,3.4,d));for(let i=0;i<N;i++)S.bad({k:'ball',a:a0,y:y0,dir:S.dir,n:n+.5,da,rise,r:CORE+[.62,1.7,1.15][i%3],T,ph:i/N+S.rr(0,.06),c:i});S.star(-7,1.4,CORE+1.7);S.star(-2.4,1.4,CORE+.7)}},
  desks:{n:'Hanging Desks',wall:'board',f(S,d){for(let i=0;i<6;i++){S.go(i?S.rr(2.75,2.95+.4*d):2,S.rr(.95,1.1));const mv=i%2===1||d>.55;S.piece({k:'desk',w:1.5,d:1.35,h:.16,out:.35,m:mv?{k:'slide',amp:mix(.7,1.25,d),T:mix(4.2,2.9,d),ph:S.rr(0,TAU)}:null});if(i===1||i===4)S.star(0,1.6)}}},
  books:{n:'Old Bookshelf',wall:'books',f(S,d){for(let i=0;i<7;i++){S.go(i?S.rr(2.2,2.5+.4*d):1.7,S.rr(.9,1.05));const old=d<.3?i%3===1:i%3!==0;S.piece({k:'book',w:1.35,d:1.65,h:.42,c:i,m:old?{k:'drop'}:null});if(i===3)S.star(1.2,1.5);if(i===5)S.star(0,1.1,CORE+1.45)}}},
  drawers:{n:'Filing Drawers',wall:'files',f(S,d){const T=mix(4.4,3.2,d);for(let i=0;i<7;i++){S.go(i?S.rr(2.2,2.5+.3*d):1.7,S.rr(.9,1.05));const mv=d<.3?i%2===1:i%3!==0;S.piece({k:'drawer',w:1.25,d:1.6,h:.62,m:mv?{k:'draw',T,ph:S.rr(0,1)}:null});if(i===2||i===4)S.star(0,1.1,CORE+1.3)}}},
  erasers:{n:'Bouncy Erasers',wall:'board',f(S,d){S.go(1.9,.55);S.piece({k:'locker',w:1.24,d:1.8,h:.55});for(let i=0;i<4;i++){S.go(S.rr(2.7,3+.3*d),i?S.rr(1.35,1.6):-.1);S.piece({k:'eraser',w:mix(1.6,1.25,d),d:1.5,h:.42,out:.25,m:d>.45&&i%2?{k:'slide',amp:.6*d,T:3.6,ph:S.rr(0,TAU)}:null});if(i===1||i===3)S.star(.0,3)}S.go(2.9,1.5);S.piece({k:'locker',w:1.3,d:1.8,h:.8})}},
  notes:{n:'Sticky Notes',wall:'board',f(S,d){const T=mix(3.6,2.6,d);S.go(1.8,.8);S.piece({k:'locker',w:1.24,d:1.7,h:.8});for(let i=0;i<6;i++){S.go(S.rr(2.05,2.35+.25*d),S.rr(.8,.95));S.piece({k:'note',w:1.45,d:1.45,h:.12,out:.2,c:i%2,m:{k:'blink',T,ph:i%2?.5:0}});if(i===2||i===4)S.star(0,1.2)}}},
  rulers:{n:'Ruler Bridges',wall:'files',f(S,d){for(let i=0;i<3;i++){S.go(i?4.35:3.9,S.rr(1.0,1.1));const w=4.6,p=S.piece({k:'ruler',w,d:mix(.72,.5,d),h:.14,r:PATH-.1},{off:true});for(const x of[-1.7,0,1.7])S.T.route.push({p,x:x*S.dir});const N=d>.4?2:1;for(let j=0;j<N;j++)S.bad({k:'swing',a:S.a+(N>1?(j?.75:-.75):.1)*S.dir/PATH,r:PATH-.1,y:S.y+3.0,L:2.55,amp:mix(.72,.85,d),T:mix(2.9,2.1,d),ph:S.rr(0,TAU)});if(i<2)S.star(S.dir*.0+1.2,1.35);S.go(.55,0)}S.go(2.4,1);S.piece({k:'locker',w:1.24,d:1.8,h:.8})}},
  spin:{n:'Spinning Rulers',wall:'gym',f(S,d){S.go(1.7,.9);S.piece({k:'locker',w:1.24,d:1.8,h:.8});for(let i=0;i<3;i++){S.go(i?4.15:3.4,S.rr(1,1.1));const p=S.piece({k:'mat',w:2.7,d:2.5,h:.3,c:i,out:.05},{off:true});for(const x of[-1,1])S.T.route.push({p,x:x*S.dir,z:.35});S.bad({k:'spin',a:S.a,r:p.r,y:S.y+.36,L:1.45,w:(i%2?-1:1)*mix(1.55,2.5,d),ph:S.rr(0,TAU)});if(i!==1)S.star(0,1.9,p.r)}S.go(2.7,1);S.piece({k:'locker',w:1.24,d:1.7,h:.8})}},
  doors:{n:'Slamming Doors',wall:'doors',f(S,d){for(let i=0;i<3;i++){S.go(i?1.75:1.3,1.2);const len=5.2,s=len/2/PATH;S.a+=S.dir*s;const deep=mix(1.7,1.4,d),p=S.piece({k:'ring',s,r0:CORE,r1:CORE+deep,h:.35},{off:true}),N=d>.35?2:1;for(const x of[-2.2,-1,.2,1.3,2.3])S.T.route.push({p,x:x*S.dir});for(let j=0;j<N;j++){const x=N>1?(j?1.35:-.8):.3;S.bad({k:'door',a:Math.round((S.a+S.dir*x/PATH)/(TAU/16)-.5)*(TAU/16)+TAU/32,y:S.y,T:mix(3.4,2.5,d),ph:S.rr(0,3)})}if(i<2)S.star(1.9,1,CORE+.5);S.a+=S.dir*s}}},
  planes:{n:'Paper Planes',wall:'sky',f(S,d){S.go(1.8,.9);S.piece({k:'locker',w:1.24,d:1.8,h:.8});for(let i=0;i<2;i++){S.go(2.3,.7);const da=S.dir*mix(5,6.2,d)/PATH,dy=1.35;S.piece({k:'plane',w:1.9,d:1.5,h:.12,out:.25,m:{k:'fly',da,dy,T:mix(6.4,5,d),ph:S.rr(0,1)}});S.star(2.5,1.9);S.a+=da;S.y+=dy;S.go(2.4,.8);S.piece({k:'locker',w:1.24,d:1.7,h:.8});if(i===0){S.go(2.3,.9);S.piece({k:'pencil',w:.6,d:2,h:.42,c:2})}}}}};
export const FIRST=['lockers','stairs','pencils','desks','books'],ALL=Object.keys(PARTS);
export const hard=n=>clamp(.08+n*.17,0,1),floors=n=>Math.min(8,4+n);
/* n: which tower. catch: how far around a floor reaches: the wider, the sooner it stops a fall */
export function buildTower(n,rnd,want){const T={n,dir:n%2?-1:1,pieces:[],hurts:[],stars:[],route:[],parts:[]},S=builder(T,rnd),d=hard(n),shuffle=l=>{l=[...l];for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};S.T=T;
  const list=want||(n===0?['lockers',...shuffle(FIRST.slice(1)).slice(0,3)]:n===1?shuffle(['drawers','erasers','doors','rulers','spin']).slice(0,3).concat(shuffle(FIRST).slice(0,2)).sort(()=>rnd()-.5):shuffle(ALL).slice(0,floors(n)));
  const half=[1.95,1.35,.95,.7,.55][Math.min(n,4)];
  list.forEach((k,i)=>{S.part=i;const from=S.y,a=S.a;PARTS[k].f(S,clamp(d+(i/list.length-.4)*.15));S.go(1.35,k==='stairs'?.42:.95);const top=i===list.length-1,room=Math.min(...T.pieces.filter(q=>q.y>S.y-3.35&&q.y<S.y-.1).map(q=>{const e=q.a-T.dir*(q.k==='ring'?q.s:(q.w/2+(q.m&&q.m.amp||0))/q.r);let g=T.dir*(e-S.a)%TAU;while(g<.4)g+=TAU;return g})),s=Math.min(top?1.95:half,room/2-.08);S.a+=S.dir*s;const p=S.piece({k:'ring',floor:true,s,r0:CORE,r1:RIM,h:.4},{off:true});for(const x of[-s*PATH+.7,-s*PATH+Math.min(2.4,s*PATH)])T.route.push({p,x:x*S.dir});S.a-=S.dir*(s-1.6/PATH);T.parts.push({k,n:PARTS[k].n,wall:PARTS[k].wall,y0:from,y1:S.y,a});if(top){T.top=S.y;const roof=S.piece({k:'ring',roof:true,a:0,s:PI,r0:0,r1:CORE,r:CORE/2,h:.4},{off:true});T.route.push({p:roof,bell:true})}});
  // what can be reached at which height
  const put=(l,y0,y1,o)=>{for(let i=Math.floor((y0-2.4)/4);i<=Math.floor((y1+2.4)/4);i++)(l[i]??=[]).push(o)};T.near={};T.nearH={};
  for(const p of T.pieces){const m=p.m,y=p.y;put(T.near,Math.min(y-p.h,m&&m.k==='lift'?y-m.amp:y),Math.max(y,m&&m.k==='fly'?y+m.dy:m&&m.k==='lift'?y+m.amp:y),p)}
  for(const h of T.hurts)put(T.nearH,h.k==='swing'?h.y-h.L:h.y-.5,h.k==='ball'?h.y+h.n*h.rise+1:h.k==='door'?h.y+2:h.y,h);
  return T}

/* ---------- one climber, one step ---------- */
const NEAR=.48;   // how close to the wall somebody gets, so that arms have room
const A0={},A1={},GROUND={k:'ground',id:-1,y:0,h:1};
// how far outside the edge of a piece somebody is: around and in depth (below 0: inside)
function out(p,o,x,z,a,r,q){if(p.k==='ring'){const w=wrap(a-o.a);q.x=w*r;q.z=r-(p.r0+p.r1)/2;q.ex=(Math.abs(w)-p.s)*Math.max(r,.3);q.ez=Math.max(p.r0-r,r-p.r1);if(p.s>=PI)q.ex=-9}else{const s=Math.sin(o.a),c=Math.cos(o.a),dx=x-o.r*s,dz=z-o.r*c;q.x=dx*c-dz*s;q.z=dx*s+dz*c;q.ex=Math.abs(q.x)-p.w/2;q.ez=Math.abs(q.z)-p.d/2}return q}
const Q={};
export function move(G,c,I,t,dt,say){const T=G.T,has=k=>c.powers&&c.powers.has(k);let ghost=c.ghost;
  if(c.on&&c.on.m){const p=c.on,o=at(p,t-dt,A0),n=at(p,t,A1);if(!n.on)c.on=null;else{const s=Math.sin(o.a),k=Math.cos(o.a),dx=c.x-o.r*s,dz=c.z-o.r*k,lx=dx*k-dz*s,lz=dx*s+dz*k,s2=Math.sin(n.a),k2=Math.cos(n.a);const x=n.r*s2+lx*k2+lz*s2,z=n.r*k2-lx*s2+lz*k2;c.cx=x-c.x;c.cz=z-c.z;c.x=x;c.z=z;c.y+=n.y-o.y}}else c.cx=c.cz=0;
  let r=Math.hypot(c.x,c.z)||.001,a=Math.atan2(c.x,c.z);
  c.stun=Math.max(0,c.stun-dt);c.safe=Math.max(0,c.safe-dt);c.buf=I.jump?.13:Math.max(0,c.buf-dt);c.coy=c.on?.1:Math.max(0,c.coy-dt);
  const run=ME.run*(has('shoes')?1.16:1);let mx=I.mx,mz=I.mz;{const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}}if(c.stun)mx=mz=0;
  const acc=(c.on?48:c.stun?0:26)*dt,go=(v,w)=>v+clamp(w-v,-acc,acc);c.vt=go(c.vt,mx*run);c.vr=go(c.vr,mz*run*.8);
  if(c.buf>0&&!c.stun){const v=ME.jump*(has('spring')?1.12:1);if(c.coy>0){c.vy=v;c.on=null;c.coy=c.buf=0;c.cut=true;c.twice=has('double');if(say)say({k:'jump',c})}else if(c.twice&&!c.on&&c.vy<v*.6){c.vy=v*.94;c.buf=0;c.twice=false;c.cut=true;if(say)say({k:'double',c})}}
  if(!c.on){c.vy-=ME.g*dt*(c.cut&&!I.hold&&c.vy>2?2.1:1);c.glide=has('wings')&&I.hold&&c.vy<-2&&!c.stun;c.vy=Math.max(c.vy,c.glide?-2.7:-23)}else{c.vy=0;c.glide=false}
  a+=c.vt*dt/Math.max(r,.6);r=Math.abs(r+c.vr*dt);if(r>11){r=11;c.vr=0}const y0=c.y;let y=y0+c.vy*dt;
  const wall=()=>{if(y<T.top-.4&&r<CORE+NEAR){r=CORE+NEAR;c.vr=Math.max(0,c.vr)}};wall();let x=r*Math.sin(a),z=r*Math.cos(a);
  let on=null,top=-1e9;const was=c.on;
  if(y<=0){on=GROUND;top=0}
  for(const p of T.near[Math.floor(y/4)]||[]){const o=at(p,t,A1);if(!o.on)continue;const up=o.y,lo=up-p.h;if(y>up+.001||y+ME.tall<lo)continue;out(p,o,x,z,a,r,Q);if(Q.ex>=ME.r||Q.ez>=ME.r)continue;
    const step=was?.45:.42;if(Q.ex<.2&&Q.ez<.2&&c.vy<=3&&(up-y<=step||y0>=up-.02)){if(up>top){top=up;on=p}continue}
    if(c.vy>0&&y0+ME.tall<=lo+.12){y=lo-ME.tall;c.vy=0;continue}
    if(up-y<=.02)continue;
    // pushed out at the nearer side. Nothing pushes into the tower
    const s=Math.sin(o.a),k=Math.cos(o.a);if(Q.ex>Q.ez||p.k==='ring'&&Q.ez<-.4){const d=(ME.r-Q.ex)*Math.sign(Q.x||1);if(p.k==='ring'){a+=d/r;x=r*Math.sin(a);z=r*Math.cos(a)}else{x+=d*k;z-=d*s}if(c.vt*d<0)c.vt=0}else{const d=ME.r-Q.ez;x+=d*s;z+=d*k;if(c.vr<0)c.vr=0}
    r=Math.hypot(x,z);a=Math.atan2(x,z);const r0=r;wall();if(r!==r0){x=r*Math.sin(a);z=r*Math.cos(a)}}
  const v=c.vy;c.x=x;c.z=z;c.y=on?top:y;c.on=null;
  if(on){c.last=on;if(on.k==='eraser'){c.vy=BOUNCE*(has('spring')?1.06:1);c.cut=false;c.twice=has('double');c.buf=0;if(say)say({k:'bounce',c,p:on})}else{c.on=on;c.vy=0;if(!was&&say)say({k:'land',c,v:-v});if(on.m&&on.m.k==='drop'&&!on.f&&!ghost){on.f=t+TAPE;if(say)say({k:'loose',p:on})}}if(on===GROUND)c.drop=0}
  else if(was)c.fell=c.y;
  if(!c.safe)for(const h of T.nearH[Math.floor(c.y/4)]||[]){const w=hurts(h,c,t,a,r);if(!w)continue;c.hit=h;if(ghost)break;if(c.bubbles>0){c.bubbles--;c.safe=1.1;if(say)say({k:'pop',c});break}c.stun=.62;c.safe=1.1;c.vt=w[0];c.vr=w[1];c.vy=5;c.on=null;c.cut=false;if(say)say({k:'hit',c,h});break}
  return c}
export const climber=(id,powers)=>({id,x:0,y:0,z:CORE+3.4,vt:0,vr:0,vy:0,on:GROUND,last:GROUND,cx:0,cz:0,coy:0,buf:0,stun:0,safe:0,cut:false,twice:false,glide:false,best:0,done:0,drop:0,bubbles:powers&&powers.has('bubble')?2:0,marks:powers&&powers.has('bookmark')?1:0,powers});

/* ---------- how somebody climbs along the route ----------
   They look at the next place and play the next moment in their head: walking there, or jumping now. If that works out they do it, else they wait. K: how good they are.
   think: seconds of looking before each jump, err: metres they are off, slip: how often a jump goes wrong */
export const SKILL={beginner:{think:.75,err:.27,slip:.09},middle:{think:.33,err:.17,slip:.045},good:{think:.1,err:.09,slip:.015},perfect:{think:0,err:0,slip:0}};
const O1={},IN={mx:0,mz:0,jump:false,hold:false};
function goal(node,t){const o=at(node.p,t,O1);if(node.bell)return{a:0,r:.2,y:o.y};if(node.x===undefined&&!node.z)return{a:o.a,r:node.p.k==='ring'?(node.p.r0+node.p.r1)/2:o.r,y:o.y};const r=node.p.k==='ring'?(node.p.r0+node.p.r1)/2:o.r,x=node.x||0,z=node.z||0;return{a:o.a+(node.p.k==='ring'?x/PATH:Math.atan2(x,r+z)),r:node.p.k==='ring'?r:Math.hypot(x,r+z),y:o.y}}
function head(c,g,ex=0,ez=0){const r=Math.hypot(c.x,c.z),a=Math.atan2(c.x,c.z);if(g.r<1)return[clamp(-c.vt*.3,-1,1),-1,r];const dx=wrap(g.a-a)*r+ex,dz=g.r-r+ez;return[clamp(dx*3.2-c.vt*.12,-1,1),clamp(dz*3.2-c.vr*.12,-1,1),Math.hypot(dx,dz)]}
function think(G,c,node,jump,ex,ez,secs){const q={...c,ghost:true,hit:null},from=c.y,dt=1/60;let t=G.t,air=false,calm=0,d0=0,d1=0;for(let n=0;t<G.t+secs;n++){t+=dt;const g=goal(node,Math.min(t+(q.on?0:.05),G.t+secs)),[mx,mz,d]=head(q,g,ex,ez);IN.mx=mx;IN.mz=mz;IN.jump=jump&&!n;IN.hold=jump;move(G,q,IN,t,dt);if(q.hit)return 0;d0||=d;d1=d;if(!q.on)air=true;if(q.y<Math.min(from,g.y)-.55)return 0;if(jump&&air&&q.last===node.p&&(q.on||node.p.k==='eraser'&&q.vy>8)){if(node.p.k!=='ring'){out(node.p,at(node.p,t,O1),q.x,q.z,Math.atan2(q.x,q.z),Math.hypot(q.x,q.z),Q);if(Math.max(Q.ex,Q.ez)>-.06)continue}if(!q.on||++calm>10)return t-G.t}if(!jump&&(d<.32||n>19&&q.on))return q.on?t-G.t:0}return!jump&&q.on&&d1<d0-.25?1:0}
export function mind(G,c,K,rnd,lane=0){let i=-1,wait=Math.abs(lane)?.6+rnd()*1.4:0,plan=null,ex=0,ez=0,tick=0,seen=null,slip=0,near=1.5,off=0,px=0,pz=0,pi=-2,stuck=0,turn=[0,0];const I={mx:0,mz:0,jump:false,hold:false},R=G.T.route,g3=()=>(rnd()+rnd()+rnd()-1.5)*1.2;
  return()=>{I.mx=I.mz=0;I.jump=false;I.hold=false;const p=c.on||(c.vy>8?c.last:null);
    if(p&&p!==seen){seen=p;if(p.id<0)i=-1;else if(!(R[i]&&R[i].p===p)){let j=-1,b=9e9;R.forEach((n,k)=>{if(n.p!==p)return;const d=head(c,goal(n,G.t))[2];if(d<b-.3){b=d;j=k}});if(j>=0)i=R[j].bell?j-1:j}plan=null;ex=g3()*K.err;ez=g3()*K.err*.7+lane*Math.min(.55,(p.d||1.7)/2-.4);slip=rnd()<K.slip?(rnd()-.4)*2.6:0;wait=K.think*(.5+rnd())*(p.id<0?.4:p.m&&p.m.k==='drop'?.3:1)}
    const n=R[i+1];if(!n||c.done||c.stun)return I;
    // nothing works for a while: some steps back or outward, then once more
    if(c.on){if(Math.abs(c.x-px)+Math.abs(c.z-pz)>1.6||i!==pi){px=c.x;pz=c.z;pi=i;stuck=0}else if((stuck+=1/60)>5.5)stuck=-.7-rnd()*.5;if(stuck<0){if(stuck<-.65)turn=[-G.T.dir*(.4+rnd()*.6),rnd()*.9];I.mx=turn[0];I.mz=turn[1];tick=0;return I}}
    if(!c.on){const T=G.t+.05,[mx,mz]=head(c,goal(n,T),ex+slip,ez);I.mx=mx;I.mz=mz;I.hold=true;plan=null;tick=0;return I}
    wait-=1/60;const g=goal(n,G.t),[mx,mz,d]=head(c,g);
    if(n.p===c.on&&d<.4){i++;return I}
    if(--tick<=0){tick=4;const same=n.p===c.on||n.p.k==='stair'||n.p.roof;plan=null;if(same&&think(G,c,n,false,0,0,.55))plan='walk';else if((wait<=0||same)&&think(G,c,n,true,ex*.5,ez*.5,1.15))plan='jump';
      else{ // up to the edge, if it is safe there; hop when something comes along the floor
        const q={...c,ghost:true,hit:null};let bad=false;for(let k=0;k<9;k++){move(G,q,{mx:0,mz:0,jump:false,hold:false},G.t+(k+1)/30,1/30);if(q.hit){bad=true;break}}
        if(bad)plan=think(G,c,{p:c.on,x:0},true,0,0,.9)||rnd()<.5?'hop':'back';else if(c.on.id>=0&&c.on.k!=='ring'&&n.p!==c.on){const o=at(c.on,G.t,O1),e=c.on.w/2-.22,r=Math.hypot(c.x,c.z),l=wrap(Math.atan2(c.x,c.z)-o.a)*r,w=clamp(wrap(g.a-o.a)*r,-e,e)-l,z=clamp(g.r,o.r-(c.on.d/2-.3),o.r+(c.on.d/2-.3))-r;I.ex=w;I.ez=z;plan='edge'}else plan=c.on.id<0||n.p!==c.on?'near':null}}
    if(plan==='walk'){I.mx=mx;I.mz=mz}
    else if(plan==='jump'){I.mx=mx;I.mz=mz;I.jump=true;I.hold=true;plan=null;tick=0}
    else if(plan==='hop'){I.jump=true;I.hold=true;plan=null}
    else if(plan==='back'){I.mx=-Math.sign(mx)*.8}
    else if(plan==='edge'){I.mx=clamp(I.ex*4,-.6,.6);I.mz=clamp(I.ez*4,-.6,.6);I.ex*=.93;I.ez*=.93}
    else if(plan==='near'){const at_={a:g.a-G.T.dir*(near+(n.p.w||1)/2)/g.r,r:g.r+off,y:0},past=wrap(Math.atan2(c.x,c.z)-at_.a)*G.T.dir>.6;if(past)at_.r=c.on.id<0?6.2:RIM-.2;const f=head(c,at_);if(past&&f[1]>.5)f[0]*=.2;if(f[2]<.35&&rnd()<.03){near=1+rnd()*2;off=rnd()*1.5}I.mx=f[0];I.mz=f[1]}
    return I}}

/* ---------- the game ---------- */
export const FRIENDS=[{n:'Maya'},{n:'Leo'}];
export const seconds=(T,extra=0)=>Math.round(T.parts.length*Math.max(17,27-T.n*2.2))+extra;
export function newGame(rnd=Math.random,o={}){
  const G={t:0,n:o.n||0,score:0,phase:'intro',events:[],powers:new Set(o.powers||[]),stats:{towers:0,stars:0,metres:0,falls:0,best:0},climbers:[],minds:[],offer:[],rush:false,time:0};
  const say=e=>G.events.push(e);
  G.start=()=>{const T=G.T=buildTower(G.n,rnd,o.parts);G.climbers=[climber(0,G.powers),...(o.alone?[]:FRIENDS.map((f,i)=>climber(i+1)))];G.me=G.climbers[0];G.climbers.forEach((c,i)=>{const a=-T.dir*(.12+i*.28);c.x=(CORE+2.6+(i%2)*.7)*Math.sin(a);c.z=(CORE+2.6+(i%2)*.7)*Math.cos(a)});
    // classmates get better from tower to tower
    const k=clamp(G.n*.16),S=(a,b)=>({think:mix(a.think,b.think,k),err:mix(a.err,b.err,k),slip:mix(a.slip,b.slip,k)});G.minds=G.climbers.slice(1).map((c,i)=>mind(G,c,S(i?SKILL.beginner:SKILL.middle,i?SKILL.middle:SKILL.good),rnd,i?.8:-.8));
    G.time=G.full=seconds(T,G.powers.has('time')?15:0);G.rush=false;G.done=0;G.got=new Set();G.phase='intro';G.wait=2.6;G.high=0;G.part=-1;say({k:'tower',n:G.n})};
  G.choose=k=>{if(G.phase!=='pick')return;G.powers.add(k);say({k:'power',p:k});G.n++;G.start()};
  G.points=()=>G.score+Math.floor(G.high||0);
  const none={mx:0,mz:0,jump:false,hold:false};
  G.step=(dt,I)=>{
    const T=G.T,k=G.powers.has('watch')?.75:1;
    // nothing counts any more, but whoever was in the air still comes down
    if(G.phase==='pick'||G.phase==='over'){G.t+=dt*k;for(const c of G.climbers)rest(c,dt);return}
    if(G.phase==='intro'){G.t+=dt*k;if((G.wait-=dt)<=0){G.phase='climb';say({k:'go'})}}
    else if(G.phase==='top'){G.t+=dt*k;for(const c of G.climbers)rest(c,dt);if((G.wait-=dt)<=0){const l=Object.keys(POWERS).filter(p=>!G.powers.has(p));if(!l.length){G.n++;G.start()}else{for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';say({k:'pick'})}}return}
    if(G.phase!=='climb')return;
    // the world runs on G.t. With the slow watch it runs slower than the climbers do, so what carries them is worked out on its own clock
    G.t+=dt*k;for(const p of T.pieces)if(p.f&&G.t-p.f>2.6)p.f=0;
    G.climbers.forEach((c,i)=>{if(c.done)return rest(c,dt);const y=c.y,J=i?polite(c,i,dt)?none:G.minds[i-1]():I;if(k!==1&&c.on&&c.on.m){at(c.on,G.t-dt*k,A0);at(c.on,G.t,A1)}G.scale=k;moveOn(c,J,dt,k);
      if(!c.on&&c.y<y)c.drop+=y-c.y;else if(c.on){if(c.drop>3.5){if(!i)G.stats.falls++;say({k:'fall',c,h:c.drop})}c.drop=0}
      if(c.y>c.best&&c.on)c.best=c.y;
      if(!i&&c.marks&&c.drop>4.5&&c.vy<-8&&c.best>5){const f=[...T.pieces].reverse().find(p=>p.floor&&p.y<=c.best+.1);if(f){c.marks--;const a=f.a-T.dir*(f.s-.9/PATH);Object.assign(c,{x:PATH*Math.sin(a),z:PATH*Math.cos(a),y:f.y+.6,vt:0,vr:0,vy:0,on:null,drop:0,stun:0});say({k:'marked',c})}}
      if(c.y>T.top-.1&&Math.hypot(c.x,c.z)<1.75){c.done=++G.done;say({k:'bell',c,place:c.done});if(i){if(!G.rush){G.rush=true;say({k:'rush',c})}}else{const left=Math.ceil(G.time),first=c.done===1?25:0,m=Math.round(T.top);G.score+=m+left+first;G.high=0;G.stats.metres+=m;G.stats.towers++;G.phase='top';G.wait=2.8;say({k:'won',m,left,first})}}});
    if(G.phase!=='climb')return;const c=G.me;
    G.high=Math.max(G.high,c.best);const part=T.parts.findIndex(p=>c.y<p.y1-.05&&c.y>=p.y0-.1);if(c.on&&part>G.part){G.part=part;say({k:'part',i:part})}
    for(const s of T.stars)if(!G.got.has(s.id)){const x=s.r*Math.sin(s.a)-c.x,z=s.r*Math.cos(s.a)-c.z,y=clamp(s.y,c.y,c.y+ME.tall)-s.y;if(x*x+y*y+z*z<STAR*STAR){G.got.add(s.id);G.score+=5;G.stats.stars++;G.time+=CLOCK_STAR;say({k:'star',s})}}
    G.time-=dt*(G.rush?1.5:1);if(G.time<=0){G.time=0;G.phase='over';G.score+=Math.floor(G.high);G.stats.metres+=Math.floor(G.high);G.high=0;say({k:'over'})}};
  // whoever has rung the bell makes room for the next one, on one side of it
  const way={mx:0,mz:0,jump:false,hold:false};
  function rest(c,dt){way.mx=way.mz=0;if(c.done&&c.id){const e=G.T.route[G.T.route.length-2],g=[2.35,e.p.a+e.x/PATH+(c.id===1?-.85:.85)],a=Math.atan2(c.x,c.z),r=Math.hypot(c.x,c.z),d=wrap(g[1]-a)*r;if(Math.abs(d)>.12||Math.abs(g[0]-r)>.12){way.mz=clamp((g[0]-r)*2,-.7,.7);way.mx=r>1.2?clamp(d*2,-.7,.7):0}}c.safe=9;move(G,c,way,G.t,dt)}
  // classmates wait for whoever is right in front of them, and step aside, so nobody walks through anybody
  function polite(c,i,dt){let w=false;for(const o of G.climbers){if(o===c||o.done||o.id>c.id&&o.id)continue;const dx=c.x-o.x,dz=c.z-o.z,l=Math.hypot(dx,dz);if(l>1||Math.abs(o.y-c.y)>1.4)continue;
      const a=Math.atan2(c.x,c.z),s=Math.sin(a),q=Math.cos(a),back=(dx*q-dz*s)*-G.T.dir;   // how far behind the other one it stands
      if(back>-.1&&c.on)w=true;
      const far=c.on&&c.on.id<0?1.05:.62;   // the ground has room enough for more
      if(l<far){const u=l>.05?[dx/l,dz/l]:[-G.T.dir*q,G.T.dir*s],k=Math.min(far-l,7*dt);c.x+=u[0]*k;c.z+=u[1]*k;const r=Math.hypot(c.x,c.z);if(r<CORE+NEAR&&c.y<G.T.top-.5){c.x*=(CORE+NEAR)/r;c.z*=(CORE+NEAR)/r}}}
    c.wait=w?(c.wait||0)+dt:Math.max(0,(c.wait||0)-dt*2);return w&&c.wait<1.6}   // it doesn't wait for ever
  const moveOn=(c,I,dt,k)=>k===1?move(G,c,I,G.t,dt,say):slow(c,I,dt,k);
  // the same step while the world is slower: carried by the slow world first, then a normal step in a world that stands still
  function slow(c,I,dt,k){const p=c.on;if(p&&p.m){const o={...at(p,G.t-dt*k)},n=at(p,G.t);if(n.on){const s=Math.sin(o.a),q=Math.cos(o.a),dx=c.x-o.r*s,dz=c.z-o.r*q,lx=dx*q-dz*s,lz=dx*s+dz*q,s2=Math.sin(n.a),q2=Math.cos(n.a),x=n.r*s2+lx*q2+lz*s2,z=n.r*q2-lx*s2+lz*q2;c.x=x;c.z=z;c.y+=n.y-o.y;const m={x,z};c.on={...p,m:null};move(G,c,I,G.t,dt,say);c.cx=x-m.x;c.cz=z-m.z;return}}move(G,c,I,G.t,dt,say)}
  return G}
