/* The rules of Shrink Day, without any picture: one science room, five sizes of the same student.
   Every size has its own course. A course is measured in "steps": 1 is always the same part of the student (about 1.65 of them is the whole student), so running and jumping feel the same at every size.
   SIZES says where a course lies in the room: s is how many metres one step is, y how high the goo stands there, path the way in metres. The last thing of a course is the first of the next one, only three times as big. */
export const ME={r:.27,tall:1.55,run:5.3,jump:8.5,g:22.5},BOUNCE=11.9,STAR=.75;
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const BENCH=.9;
export const SIZES=[
  {n:'Full size',as:'5 feet 5: as tall as a student',s:1,y:0,path:[[-6.4,4.6],[5.4,4.6],[5.4,.1],[-1.8,.1]]},
  {n:'Cat size',as:'22 inches: as tall as a cat',s:1/3,y:0,path:[[-1.8,.1],[-6.3,.1],[-6.3,-4.55],[-.9,-4.55]]},
  {n:'Pencil size',as:'7 inches: as tall as a pencil',s:1/9,y:BENCH,path:[[-.9,-4.55],[.3,-4.82],[1.5,-4.32],[2.8,-4.82],[3.9,-4.36],[4.7,-4.55]]},
  {n:'Thumb size',as:'2 and a half inches: as tall as a thumb',s:1/27,y:BENCH,path:[[4.7,-4.55],[4.4,-3.98],[5.1,-3.62],[4.4,-3.12],[4.9,-2.6]]},
  {n:'Penny size',as:'Not even an inch: as tall as a penny',s:1/81,y:BENCH,path:[[4.9,-2.6],[4.88,-2.36],[5.16,-2.24],[5.18,-2.0],[4.95,-1.92]]}];
export const POWERS={spring:{n:'Spring shoes',d:'Jump a good bit higher'},double:{n:'Double jump',d:'Press Jump again in the air'},bubble:{n:'Bubble',d:'The first fall at every size floats you right back'},time:{n:'Hall pass',d:'10 more seconds at every size'},watch:{n:'Slow watch',d:'Everything that moves is a third slower'},shoes:{n:'Track shoes',d:'Run faster and jump farther'}};

/* ---------- what lies on the way. rest: just stands there; w across, d along the way, h how tall the thing itself is ---------- */
const KIT=[
  {rest:[['desk',1.3,1.0,0,.78],['chair',.95,.95,0,.5],['table',1.5,1.3,0,.92],['crate',1,1,0,.62],['stool',.85,.85,0,.7]],bounce:['beanbag',1.5,1.5,.75],slide:['cart',1.1,1.3,.8]},
  {rest:[['books',1.35,1.2,0,.9],['pack',1.4,1.25,0,1.0],['seat',1.4,1.4,0,1.4],['desk2',2.3,2.3,0,2.25],['bin',1.1,1.1,0,1.3],['lunch',1.5,1.05,0,.8]],bounce:['cushion',1.7,1.7,.75],slide:['vacuum',1.4,1.4,.5],sink:['float',1.5,1.5,.6]},
  {rest:[['book',1.8,1.5,.35],['mug',1.0,1.0,1],['calc',1.05,1.5,.3],['tin',1.2,1.2,.9],['dish',1.3,1.3,.35]],beam:['ruler',.42,3.4,.14],bounce:['sponge',1.5,1.2,.55],slide:['car',1.0,1.7,.6],sink:['cork',1.25,1.25,.4],jet:['plate',2.3,2.3,.4],swing:1},
  {rest:[['notes',1.6,1.6,.4],['dice',.95,.95,.95],['blocks',1.5,1.0,.75],['matches',1.4,1.1,.5],['tape',1.4,1.4,.6]],beam:['pencil',.4,3.8,.36],bounce:['eraser',1.5,1.15,.6],slide:['train',1.0,1.6,.75],sink:['ice',1.15,1.15,.7],spin:['watch',2.9,2.9,.35],swing:1},
  {rest:[['cracker',1.6,1.6,.24],['button',1.2,1.2,.26],['sugar',.95,.95,.95],['penny',1.15,1.15,.18],['cereal',1.15,1.15,.5]],beam:['clip',.46,3.5,.16],bounce:['gumdrop',1.35,1.35,.85],slide:['ladybug',1.3,1.6,.8],sink:['leaf',1.5,1.6,.1],spin:['compass',2.8,2.8,.35],jet:['tablet',2.2,2.2,.45]}];
// the order of a course: every letter group is shuffled; F is a flag, where a fall brings you back to
const PLAN=[['rR','bs','Fr','rs'],['rR','sb','Fr','kRr','F','srb'],['rR','wb','F','sjk','F','rbs','wr'],['R','bpr','F','wsk','F','rpb','swr','F','kbp','wr'],['R','kbs','F','pwr','F','jbk','srw','F','pjr','bs']];
const GAP=[[1.45,1.95],[1.7,2.3],[1.95,2.6],[2.05,2.75],[2.15,2.85]];

const lerpPath=(P,s)=>{let i=0;while(i<P.length-2&&s>P[i].l){s-=P[i].l;i++}const a=P[i],b=P[i+1],t=s/a.l;return[mix(a.x,b.x,t),mix(a.z,b.z,t)]};
// how far it is from the edge of one thing to the edge of the next, at the best moment if they move
const edge=(p,dx,dz)=>{const f=Math.abs(Math.sin(p.a)*dx+Math.cos(p.a)*dz),g=Math.sqrt(Math.max(0,1-f*f));return Math.min(p.d/2/Math.max(f,.01),p.w/2/Math.max(g,.01))+(p.m&&p.m.dx!==undefined?Math.abs(p.m.dx*dx+p.m.dz*dz)*p.m.amp:0)};
const space=(p,q)=>{let dx=q.x-p.x,dz=q.z-p.z;const l=Math.hypot(dx,dz);dx/=l;dz/=l;return l-edge(p,dx,dz)-edge(q,dx,dz)};
/* one course. from: the thing it starts on, in metres */
export function buildStage(n,rnd,from,round=0){const Z=SIZES[n],K=KIT[n],rr=(a,b)=>a+(b-a)*rnd(),any=l=>l[Math.floor(rnd()*l.length)],T={n,pieces:[],hurts:[],stars:[],flags:[]};
  const P=Z.path.map(([x,z])=>({x:(x-Z.path[0][0])/Z.s,z:(z-Z.path[0][1])/Z.s}));P.forEach((p,i)=>{const q=P[i+1];if(q)p.l=Math.hypot(q.x-p.x,q.z-p.z)});const L=P.reduce((a,p)=>a+(p.l||0),0);
  // the way with its corners rounded, and measured along itself
  const R=2.2,W=[];for(let i=0,N=Math.ceil(L/.25);i<=N;i++){const e=L*i/N,k=Math.min(R,e,L-e),l=[-1,-.5,0,.5,1].map(u=>lerpPath(P,e+u*k));W.push({x:l.reduce((a,q)=>a+q[0],0)/5,z:l.reduce((a,q)=>a+q[1],0)/5})}
  let LW=0;W.forEach((p,i)=>{const q=W[i+1];p.at=LW;if(q)LW+=p.l=Math.hypot(q.x-p.x,q.z-p.z)});const where=s=>{const[x,z]=lerpPath(W,s),a=lerpPath(W,Math.max(0,s-.5)),b=lerpPath(W,Math.min(LW,s+.5)),k=Math.hypot(b[0]-a[0],b[1]-a[1]);return{x,z,dx:(b[0]-a[0])/k,dz:(b[1]-a[1])/k}};
  const start=from||{k:'step',x:0,z:0,y:.5,w:2.4,d:2.4,h:.5,a:Math.PI/2};start.id=0;
  const w0=where(0),half=(p,dx,dz)=>{const f=Math.sin(p.a)*dx+Math.cos(p.a)*dz;return Math.abs(f)*p.d/2+Math.sqrt(Math.max(0,1-f*f))*p.w/2},end=n===0?{k:'last0',w:1.5,d:1.7,h:0,y:.9}:n===1?{k:'last1',w:1.5,d:1.6,h:0,y:BENCH*3+.24}:{k:'last'+n,w:1.8,d:1.9,h:.5,y:.5};
  let best=null,tune=0;
  for(let go=0;go<900;go++){const l=[];let y=start.y,last='',sum=0,free=half(start,w0.dx,w0.dz)-.0,lastRest='';
    const add=(o)=>{l.push(o)};
    const seq=[];for(const g of PLAN[n]){const c=[...g];if(round&&g==='F'&&seq.includes('F')&&rnd()<.6)continue;for(let i=c.length;i-->1;){const j=Math.floor(rnd()*(i+1));[c[i],c[j]]=[c[j],c[i]]}seq.push(...c)}
    // a longer or a shorter course, until it fits the way
    const more=Math.floor(tune+rr(-1.5,2.5));for(let i=0;i<more;i++)seq.splice(1+Math.floor(rnd()*(seq.length-1)),0,'r');for(let i=0;i>more;i--){const j=seq.lastIndexOf('r');seq.splice(j>0?j:1+Math.floor(rnd()*(seq.length-1)),1)}
    if(/[kb][jp]/.test(seq.join(""))) continue; // nobody can wait for steam or a clock hand on something that sinks or bounces
    let up=false;for(const c of seq){const o={c,gap:rr(...GAP[n])};let t;
      if('rRF'.includes(c)){do t=any(K.rest);while(t[0]===lastRest);lastRest=t[0];o.flag=c==='F';o.turn=rr(-.14,.14)}
      else t=K[{b:'bounce',s:'slide',k:'sink',w:'beam',j:'jet',p:'spin'}[c]];if(!t)continue;
      [o.k,o.w,o.d,o.h,o.fix]=t;if(o.flag){o.w=Math.max(1.25,o.w);o.d=Math.max(1.25,o.d)}
      // how high. Some things are always as high as they are
      let h=o.fix&&(n===0||o.k==='seat'||o.k==='desk2')?o.fix:o.fix?o.fix*rr(.85,1.3):Math.max(o.h+.06,rr(.45,1.5));if(c==='k')h=Math.max(.3,o.h*.85);else if('ws'.includes(c))h=c==='s'&&K.slide?Math.max(o.h,mix(.6,1.1,rnd())):Math.max(o.h+.1,clamp(y+rr(-.5,.35),.45,1.6));if(c==='b')h=Math.max(o.h,.6);if(c==='j'||c==='p')h=clamp(y+rr(-.3,.3),.5,1.3);
      if(up){h=n===0?Math.max(h,.9):clamp(y+rr(1.3,1.9),1.4,2.7);o.gap+=.45;up=false}else{if(h>y+1.05)h=y+1.05;if(h>y+.5)o.gap*=.86}
      if(n===0&&o.fix)h=o.fix;h=c==='k'?h:Math.max(h,o.h||.3);o.y=h;if('rRFbjp'.includes(c))o.h=0;
      if(c==='s'){o.ferry=rnd()<.5;o.amp=o.ferry?mix(1.2,1.6,rnd()):mix(1.1,1.6,n/4);o.T=mix(4.4,3.1,n/4)*rr(.92,1.08)*(round?.8:1);if(o.ferry)o.gap=.75+o.amp;o.ph=rr(0,TAU)}
      if(l.length&&l[l.length-1].ferry)o.gap=Math.max(1,o.gap-1)+.0+l[l.length-1].amp*.95;
      if(c==='b')up=true;y=h;add(o)}
    if(up&&end.y<1.4)l.pop();{const q=l[l.length-1];const o={...end,c:'E',gap:rr(...GAP[n])};if(n===1&&q.y<1.95){const m=K.rest[3];l.push({c:'R',k:m[0],w:m[1],d:m[2],h:0,y:m[4],gap:1.7});if(q.y<1.2)l.splice(l.length-1,0,{c:'R',k:'seat',w:1.4,d:1.4,h:0,y:1.4,gap:1.8})}if(q.ferry)o.gap=1+q.amp*.95;l.push(o)}
    const size=l.reduce((a,o)=>a+o.d,0)-end.d/2+free,gaps=l.reduce((a,o)=>a+o.gap,0),f=(LW-size)/gaps;if(f<.75||f>1.25){tune+=f>1?1:-1;continue}
    // where everything comes to lie, and how good the jumps are
    let s=free,bad=Math.abs(f-1),prev=start;const spots=[];for(const o of l){const E=o.c==='E';s+=o.gap*f+o.d/2;const q=where(Math.min(s,LW)),side=E||n===0||'wjp'.includes(o.c)?0:rr(-.45,.45)*Math.min(1,.4+n*.2),p={k:o.k,x:q.x-q.dz*side,z:q.z+q.dx*side,y:o.y,w:o.w,d:o.d,h:o.h||o.y,a:Math.atan2(q.dx,q.dz)+(o.turn||0)*(n?1:.4),dir:[q.dx,q.dz]};s+=o.d/2;
      if(o.c==='s')p.m={k:'slide',dx:o.ferry?q.dx:-q.dz,dz:o.ferry?q.dz:q.dx,amp:o.amp,T:o.T,ph:o.ph};
      const g=space(prev,p),up=p.y-prev.y,most=prev.c==='b'?3.05-Math.max(0,up-.9)*.6:2.75-Math.max(0,up)*.55;if(g<.75)bad+=(.75-g)*2;if(g>most)bad+=(g-most)*3;p.c=o.c;spots.push([o,p]);prev=p}
    if(!best||bad<best.bad)best={spots,bad};if(bad<.06)break}
  T.pieces.push(start);
  best.spots.forEach(([o,p],i)=>{const q={x:p.x,z:p.z,dx:p.dir[0],dz:p.dir[1]},E=o.c==='E';p.id=i+1;p.c=Math.floor(rnd()*99);if(o.flag){p.flag=true;T.flags.push(p)}if(E)p.last=true;
    if(o.c==='k')p.m={k:'sink'};if(o.c==='b')p.bounce=true;
    if(o.c==='j')T.hurts.push({k:'jet',x:p.x,z:p.z,y:p.y,r:.6,T:mix(3.2,2.5,n/4)*(round?.85:1),ph:rr(0,3),p:p.id});
    if(o.c==='p')T.hurts.push({k:'spin',x:p.x,z:p.z,y:p.y+.34,L:p.w/2-.12,w:(rnd()<.5?-1:1)*mix(1.5,2.3,n/4)*(round?1.25:1),ph:rr(0,TAU),p:p.id});
    if(o.c==='w'&&K.swing)for(const u of n>2?[-.75,.75]:[.1])T.hurts.push({k:'swing',x:p.x+q.dx*u,z:p.z+q.dz*u,dx:-q.dz,dz:q.dx,y:p.y+4.35,L:3.6,b:.36,amp:.56,T:mix(2.6,2.2,n/4)*(round?.85:1),ph:rr(0,TAU),p:p.id});
    if(!E&&!p.flag&&(o.c==='b'||rnd()<.38))T.stars.push({x:p.x+(o.c==='b'?0:q.dx*(o.d/2+.2)*0-q.dz*rr(-.3,.3)),z:p.z+(o.c==='b'?0:q.dx*rr(-.3,.3)),y:p.y+(o.c==='b'?3.1:o.c==='w'?.9:1.15),id:T.stars.length});
    T.pieces.push(p)});
  T.end=T.pieces[T.pieces.length-1];T.L=LW;T.way=W;
  // the way for whoever looks where to go next: along a beam there are two places
  T.route=[];for(const p of T.pieces)if(p.w<.6)for(const u of[-p.d/2+.45,p.d/2-.4])T.route.push({p,u});else if(p.k==='watch'||p.k==='compass')for(const u of[-1,1])T.route.push({p,u});else if(T.hurts.some(h=>h.k==='jet'&&h.p===p.id)){T.route.push({p,u:-p.d/2+.24});T.route.push({p,u:p.d/2-.3})}else T.route.push({p,u:0});
  return T}
// the end of one course as the start of the next, three times as big
export function carry(n,p){const A=SIZES[n],B=SIZES[n+1],k=A.s/B.s,ax=A.path[0],bx=B.path[0];return{k:'same',x:(ax[0]+p.x*A.s-bx[0])/B.s,z:(ax[1]+p.z*A.s-bx[1])/B.s,y:(A.y+p.y*A.s-B.y)/B.s,w:p.w*k,d:p.d*k,h:p.h*k,a:p.a}}
export const toRoom=(n,x,y,z)=>{const A=SIZES[n];return[A.path[0][0]+x*A.s,A.y+y*A.s,A.path[0][1]+z*A.s]},toStep=(n,x,y,z)=>{const A=SIZES[n];return[(x-A.path[0][0])/A.s,(y-A.y)/A.s,(z-A.path[0][1])/A.s]};

/* ---------- where things are at time t ---------- */
export function at(p,t,o={}){o.x=p.x;o.z=p.z;o.y=p.y;const m=p.m;if(m&&m.k==='slide'){const s=m.amp*Math.sin(TAU*t/m.T+m.ph);o.x+=m.dx*s;o.z+=m.dz*s}else if(m)o.y-=(p.low||0);return o}
export const jet=(h,t)=>{const q=((t+h.ph)%h.T+h.T)%h.T,on=h.T*.42;return{warn:q>h.T-.7?(q-h.T+.7)/.7:0,on:q<on,k:q<on?Math.min(1,q/.12,(on-q)/.15):0}};
export const swing=(h,t)=>h.amp*Math.sin(TAU*t/h.T+h.ph);
function hurts(h,c,t){
  if(h.k==='jet'){const x=c.x-h.x,z=c.z-h.z,l=Math.hypot(x,z);if(l>h.r+ME.r*.4||c.y>h.y+3||c.y<h.y-.5||jet(h,t).k<.5)return null;return[x/(l||1)*4.5,z/(l||1)*4.5]}
  if(h.k==='spin'){if(c.y>h.y+.08||c.y+ME.tall<h.y)return null;const f=h.w*t+h.ph,dx=Math.cos(f),dz=Math.sin(f),x=c.x-h.x,z=c.z-h.z,s=clamp(x*dx+z*dz,-h.L,h.L),ex=x-s*dx,ez=z-s*dz;if(ex*ex+ez*ez>(ME.r+.06)**2)return null;const g=Math.sign(h.w*s||1);return[-dz*g*2.6,dx*g*2.6]}
  const th=swing(h,t),q=Math.sin(th)*h.L,y=h.y-Math.cos(th)*h.L,x=c.x-h.x-h.dx*q,z=c.z-h.z-h.dz*q,e=clamp(y,c.y+ME.r,c.y+ME.tall-ME.r)-y;if(x*x+z*z+e*e>(ME.r+h.b-.04)**2)return null;const v=Math.cos(TAU*t/h.T+h.ph)>0?1:-1;return[h.dx*v*5.5,h.dz*v*5.5]}

/* ---------- one moment of running and jumping. I.mx and I.mz: the way in the room ---------- */
const A0={},A1={},Q={};
const out=(p,o,x,z,q)=>{const s=Math.sin(p.a),c=Math.cos(p.a),dx=x-o.x,dz=z-o.z;q.x=dx*c-dz*s;q.z=dx*s+dz*c;q.ex=Math.abs(q.x)-p.w/2;q.ez=Math.abs(q.z)-p.d/2;return q};
export function move(G,c,I,t,dt,say){const T=G.T,has=k=>c.powers&&c.powers.has(k),k=G.slow||1;
  c.cx=c.cz=0;if(c.on){const p=c.on,o=at(p,t-dt*k,A0);if(p.m){const n=at(p,t,A1);c.cx=n.x-o.x;c.cz=n.z-o.z;c.x+=c.cx;c.z+=c.cz;c.y=n.y}}
  c.stun=Math.max(0,c.stun-dt);c.safe=Math.max(0,c.safe-dt);c.buf=I.jump?.13:Math.max(0,c.buf-dt);c.coy=c.on?.1:Math.max(0,c.coy-dt);
  const run=ME.run*(has('shoes')?1.15:1);let mx=I.mx,mz=I.mz;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}if(c.stun)mx=mz=0;
  const acc=(c.on?46:c.stun?0:25)*dt;{const ax=mx*run-c.vx,az=mz*run-c.vz,m=Math.hypot(ax,az)||1,f=Math.min(1,acc/m);c.vx+=ax*f;c.vz+=az*f}
  if(c.buf>0&&!c.stun){const v=ME.jump*(has('spring')?1.12:1);if(c.coy>0){c.vy=v;c.on=null;c.coy=c.buf=0;c.cut=true;c.twice=has('double');if(say)say({k:'jump',c})}else if(c.twice&&!c.on&&c.vy<v*.6){c.vy=v*.94;c.buf=0;c.twice=false;c.cut=true;if(say)say({k:'double',c})}}
  if(!c.on)c.vy=Math.max(-23,c.vy-ME.g*dt*(c.cut&&!I.hold&&c.vy>2?2.1:1));else c.vy=0;
  let x=c.x+c.vx*dt,z=c.z+c.vz*dt,y=c.y+c.vy*dt,on=null,top=-1e9;const y0=c.y,was=c.on;
  for(const p of T.pieces){const o=at(p,t,A1),up=o.y,lo=up-p.h;if(y>up+.001||y+ME.tall<lo)continue;out(p,o,x,z,Q);if(Q.ex>=ME.r||Q.ez>=ME.r)continue;
    if(Q.ex<.19&&Q.ez<.19&&c.vy<=3&&(up-y<=(was?.4:.36)||y0>=up-.02)){if(up>top){top=up;on=p}continue}
    if(c.vy>0&&y0+ME.tall<=lo+.12){y=lo-ME.tall;c.vy=0;continue}if(up-y<=.02)continue;
    const s=Math.sin(p.a),e=Math.cos(p.a);if(Q.ex>Q.ez){const d=(ME.r-Q.ex)*Math.sign(Q.x||1);x+=d*e;z-=d*s;const v=c.vx*e-c.vz*s;if(v*d<0){c.vx-=v*e;c.vz+=v*s}}else{const d=(ME.r-Q.ez)*Math.sign(Q.z||1);x+=d*s;z+=d*e;const v=c.vx*s+c.vz*e;if(v*d<0){c.vx-=v*s;c.vz-=v*e}}}
  const v=c.vy;c.x=x;c.z=z;c.y=on?top:y;c.on=null;
  if(on){c.last=on;if(on.bounce){c.vy=BOUNCE*(has('spring')?1.06:1);c.cut=false;c.twice=has('double');c.buf=0;if(say)say({k:'bounce',c,p:on})}else{c.on=on;c.vy=0;if(!was&&say)say({k:'land',c,v:-v,p:on})}}
  if(!c.safe)for(const h of T.hurts){const w=hurts(h,c,t);if(!w)continue;c.hit=h;if(c.ghost)break;c.stun=.6;c.safe=1.1;c.vx=w[0];c.vz=w[1];c.vy=5;c.on=null;c.cut=false;if(say)say({k:'hit',c,h});break}
  return c}

/* ---------- a test player: tries the next step in the head before doing it ---------- */
export const SKILL={first:{think:.9,err:.42,slip:.17},beginner:{think:.55,err:.31,slip:.1},middle:{think:.27,err:.2,slip:.055},good:{think:.08,err:.1,slip:.018},perfect:{think:0,err:0,slip:0}};
const O1={},IN={mx:0,mz:0,jump:false,hold:false};
export function mind(G,K,rnd){let i=0,wait=0,ex=0,ez=0,slip=0,seen=null,tick=0,plan=null,ax=0,az=0,stuck=0;const I={mx:0,mz:0,jump:false,hold:false},g3=()=>(rnd()+rnd()+rnd()-1.5)*1.2;
  const goal=(n,t)=>{const o=at(n.p,t,O1),s=Math.sin(n.p.a),c=Math.cos(n.p.a),q=n.side||0;return{x:o.x+s*n.u+c*q,z:o.z+c*n.u-s*q,y:o.y}},head=(c,g,a=0,b=0)=>{const dx=g.x-c.x+a,dz=g.z-c.z+b;return[clamp(dx*3.2-c.vx*.12,-1,1),clamp(dz*3.2-c.vz*.12,-1,1),Math.hypot(dx,dz)]};
  const think=(c,n,jump,a,b,secs)=>{const q={...c,ghost:true,hit:null,safe:0},from=c.y,dt=1/60;let t=G.t,air=false,d=9,calm=0;for(let k=0;t<G.t+secs;k++){t+=dt*(G.slow||1);const g=goal(n,t),[mx,mz,l]=head(q,g,a,b);d=l;IN.mx=mx;IN.mz=mz;IN.jump=jump&&!k;IN.hold=jump;move(G,q,IN,t,dt);if(q.hit)return 0;if(!q.on)air=true;if(q.y<Math.min(from,g.y)-.6)return 0;if(jump&&air&&q.last===n.p&&(q.on||n.p.bounce&&q.vy>8)&&(n.p.w<.6||l<.7)){if(!q.on||++calm>9)return 1}if(!jump&&d<.25&&q.on)return 1}return 0};
  return()=>{const c=G.me,R=G.T.route;I.mx=I.mz=0;I.jump=I.hold=false;if(G.phase!=='run'){seen=null;return I}const p=c.on||(c.vy>8?c.last:null);
    if(p&&p!==seen){seen=p;i=R.findIndex(n=>n.p===p);const b=R.findIndex((n,k)=>k>i&&n.p===p);if(b>0&&Math.hypot(...(g=>[g.x-c.x,g.z-c.z])(goal(R[b],G.t)))<Math.hypot(...(g=>[g.x-c.x,g.z-c.z])(goal(R[i],G.t))))i=b;ex=g3()*K.err;ez=g3()*K.err;slip=rnd()<K.slip?1:0;ax=slip*(rnd()-.5)*4.4;az=slip*(rnd()-.5)*4.4;wait=K.think*(.5+rnd());plan=null;stuck=0}
    const n=R[i+1];if(c.stun)return I;if(!n){if(c.on)[I.mx,I.mz]=head(c,{x:c.on.x,z:c.on.z});return I}
    if(!c.on){const[mx,mz]=head(c,goal(n,G.t+.05),ex+ax,ez+az);I.mx=mx;I.mz=mz;I.hold=true;plan=null;tick=0;return I}
    wait-=1/60;const g=goal(n,G.t);if(n.p===c.on&&head(c,g)[2]<.35){i++;return I}
    if(--tick<=0){tick=3;plan=null;const same=n.p===c.on;if(same&&think(c,n,false,0,0,.9))plan='walk';else if((wait<=0||same)&&think(c,n,true,ex*.4,ez*.4,1.25))plan='jump';
      else{const q={...c,ghost:true,hit:null,safe:0};let bad=false;for(let k=0;k<8;k++){move(G,q,{mx:0,mz:0},G.t+(k+1)/30,1/30);if(q.hit){bad=true;break}}
        if(bad)plan=think(c,{p:c.on,u:R[i].u},true,0,0,.9)?'hop':'back';else if(!same)plan='edge'}}
    stuck+=1/60;
    if(plan==='walk'){[I.mx,I.mz]=head(c,g)}else if(plan==='jump'){const[mx,mz]=head(c,g);I.mx=mx;I.mz=mz;I.jump=I.hold=true;plan=null;tick=0}else if(plan==='hop'){I.jump=I.hold=true;plan=null}
    else if(plan==='back'){const b=goal(R[i],G.t);[I.mx,I.mz]=head(c,b)}
    else if(plan==='edge'){ // to the place on this thing that is closest to the next one
      const o=c.on,a=at(o,G.t,O1);out(o,a,g.x,g.z,Q);const e=stuck>4?.35+rnd()*.3:.16,X=clamp(Q.x,-Math.max(0,o.w/2-e),Math.max(0,o.w/2-e)),Z=clamp(Q.z,-Math.max(0,o.d/2-e),Math.max(0,o.d/2-e)),s=Math.sin(o.a),k=Math.cos(o.a);if(stuck>6)stuck=0;[I.mx,I.mz]=head(c,{x:a.x+X*k+Z*s,z:a.z-X*s+Z*k});I.mx*=.6;I.mz*=.6}
    return I}}

/* ---------- the game ---------- */
export const CLOCK=[[19,17,18,21,22],[9,7,7,9,9]];   // seconds every size gives, in the first and the second period; what is left is kept until the period ends, then it is points
export function newGame(rnd=Math.random,o={}){
  const G={t:0,n:o.n||0,score:0,phase:'intro',events:[],powers:new Set(o.powers||[]),offer:null,falls:0,starsGot:0,time:0,wait:0,won:false,t0:0,round:0},say=e=>G.events.push(e),none={mx:0,mz:0,jump:false,hold:false};
  const c=G.me={x:0,y:0,z:0,vx:0,vy:0,vz:0,on:null,last:null,coy:0,buf:0,stun:0,safe:0,cut:false,twice:false,cx:0,cz:0,powers:G.powers};
  // every course is made before the start, so the whole room can be drawn once
  const lay=round=>{const l=[];let from;for(let n=0;n<SIZES.length;n++){const T=buildStage(n,rnd,from,round);l.push(T);if(n<SIZES.length-1)from=carry(n,T.end)}return l};G.stages=lay(0);
  const enter=()=>{G.T=G.stages[G.n];G.slow=G.powers.has('watch')?.67:1;G.flag=G.T.pieces[0];G.reached=0;G.bubble=G.powers.has('bubble')?1:0;G.got=new Set();G.time+=CLOCK[G.round][G.n]+(G.powers.has('time')?10:0)};
  const put=p=>{const q=at(p,G.t,A0);Object.assign(c,{x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:0,on:p,last:p,stun:0,safe:1.2,buf:0,coy:0,hit:null})};
  enter();put(G.T.pieces[0]);G.wait=1.6;say({k:'size',n:G.n});
  G.choose=k=>{if(G.phase!=='pick')return;G.offer=null;G.powers.add(k);say({k:'power',p:k});deeper()};
  const deeper=()=>{const[x,y,z]=toStep(G.n+1,...toRoom(G.n,c.x,c.y,c.z));G.n++;enter();Object.assign(c,{x,y,z,vx:0,vy:0,vz:0,on:G.T.pieces[0],last:G.T.pieces[0],safe:3});G.phase='shrink';G.wait=2.1;say({k:'shrink',n:G.n})};
  G.step=(dt,I=none)=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt*G.slow;G.t0+=dt;const T=G.T;
    for(const p of T.pieces)if(p.m&&p.m.k==='sink'){const on=c.on===p;p.low=on?Math.min(2.4,(p.low||0)+dt*((p.low||0)*1.5+.28)*G.slow):Math.max(0,(p.low||0)-dt*1.3);if(on)c.y=p.y-p.low}
    if(G.phase==='intro'||G.phase==='shrink'){move(G,c,none,G.t,dt);if((G.wait-=dt)<=0){if(G.phase==='shrink')say({k:'size',n:G.n});G.phase='run'}return}
    if(G.phase==='drink'){move(G,c,none,G.t,dt);if((G.wait-=dt)<=0){const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}if(!l.length)return deeper();G.offer=l.slice(0,3);G.phase='pick';say({k:'pick'})}return}
    if(G.phase==='grow'){if((G.wait-=dt)<=0){if(G.round){G.phase='over';say({k:'over'})}else{G.round=1;G.stages=G.next;G.next=null;G.n=0;G.time=0;enter();put(G.T.pieces[0]);G.phase='intro';G.wait=1.6;say({k:'round'});say({k:'size',n:0})}}return}
    if(G.phase==='splash'){c.y-=dt*1.6;if((G.wait-=dt)<=0){put(G.back);say({k:'back',c,bubble:G.back!==G.flag});G.phase='run'}}
    else{move(G,c,I,G.t,dt,say);
      if(c.on&&c.on.id>G.reached){const n=c.on.id-G.reached;G.reached=c.on.id;G.score+=5*n;say({k:'step',n:5*n,p:c.on});if(c.on.flag&&c.on.id>G.flag.id){G.flag=c.on;say({k:'flag',p:c.on})}}
      if(c.last&&c.last.bounce&&c.last.id>G.reached){G.score+=5*(c.last.id-G.reached);G.reached=c.last.id;say({k:'step',n:5,p:c.last})}
      for(const s of T.stars)if(!G.got.has(s.id)){const x=s.x-c.x,z=s.z-c.z,y=clamp(s.y,c.y,c.y+ME.tall)-s.y;if(x*x+y*y+z*z<STAR*STAR){G.got.add(s.id);G.starsGot++;G.score+=10;G.time+=1;say({k:'star',s})}}
      if(c.y<-.25){G.falls++;G.phase='splash';G.wait=.75;G.back=G.bubble&&c.last&&!c.last.bounce&&!c.last.m?c.last:G.flag;if(G.back!==G.flag)G.bubble=0;say({k:'splash',c})}
      else if(c.on===T.end&&Math.hypot(c.x-T.end.x,c.z-T.end.z)<.75){const left=Math.ceil(G.time);G.score+=50;if(G.n===SIZES.length-1){G.score+=100;G.score+=left*2;if(G.round)G.won=true;else G.next=lay(1);G.phase='grow';G.wait=5;say({k:'won',left,round:G.round})}else{G.phase='drink';G.wait=.9;say({k:'drink',n:G.n})}return}}
    G.time-=dt;if(G.time<=0){G.time=0;G.phase='over';say({k:'over'})}};
  return G}
