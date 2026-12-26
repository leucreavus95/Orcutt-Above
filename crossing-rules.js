/* The rules of Bus Bridge: the gaps, what parts cost and hold, how a bridge bends and snaps, and the toy bus that drives over it. Nothing here draws; crossing3d.js does that.
   One unit is one square of the building grid. The left desk ends at x=0, y=0; the right one begins at x=gap, y=up. Everything happens in the plane z=0. */
export const PARTS={ruler:{long:2.3,cost:10,holds:92,road:true},pencil:{long:2.3,cost:7,holds:112},yarn:{long:4.5,cost:3,holds:80,pull:true}},KINDS=['ruler','pencil','yarn'];
export const TIME=270,WATER=-3.4,WHEEL=.3,BASE=1.5,TALL=.9,START=-2.9,TOWER=.88;
/* gap, up: the desks. at: pins to build from besides the desk edges. stack: a pile of books in the water, [x, top]. duck: [x0,x1,y0,y1], nothing may be built there. load: how heavy the bus is.
   way: one bridge that works, for the dots after two falls and for the tests: r ruler, p pencil, y yarn, then x,y pairs that are joined in a row */
const L=(gap,money,way,o={})=>({gap,money,way,up:0,at:[],load:1,...o});
export const BOARDS=[
 [L(4,80,['r 0,0 2,0 4,0','p 0,-1 2,0','p 4,-1 2,0'])],
 [L(6,112,['r 0,0 2,0 4,0 6,0','p 0,-1 2,0','p 6,-1 4,0']),L(5,100,['r 0,0 2,0 3,0 5,0','p 0,-1 2,0','p 5,-1 3,0'])],
 [L(8,165,['r 0,0 2,0 4,0 6,0 8,0','p 0,-1 2,0','p 4,-1 2,0','p 4,-1 4,0','p 4,-1 6,0','p 8,-1 6,0'],{stack:[4,-1]}),L(7,150,['r 0,0 2,0 3,0 5,0 7,0','p 0,-1 2,0','p 3,-1 3,0','p 3,-1 2,0','p 3,-1 5,0','p 7,-1 5,0'],{stack:[3,-1]})],
 [L(8,130,['r 0,0 2,0 4,0 6,0 8,0','y 4,3 2,0','y 4,3 4,0','y 4,3 6,0'],{at:[[4,3]]}),L(8,146,['r 0,0 2,0 4,0 6,0 8,0','p 0,-1 2,0','y 5,3 4,0','y 5,3 6,0'],{at:[[5,3]]})],
 [L(8,215,['r 0,0 2,1 4,2 6,2 8,2','p 4,0 2,1','p 4,0 4,2','p 4,0 5,1 6,2','p 8,1 6,2','p 5,1 4,2','p 0,-1 1,-1 2,1'],{up:2,stack:[4,0]}),L(8,200,['r 0,0 2,-1 4,-2 6,-2 8,-2','p 0,-1 2,-1','p 4,-3 4,-2','p 4,-3 6,-2','p 8,-3 6,-2','p 4,-3 3,-2 2,-1','p 3,-2 4,-2'],{up:-2,stack:[4,-3]})],
 [L(8,265,['r 0,0 2,0 4,0 6,0 8,0','p 0,0 1,2 3,2 5,2 7,2 8,0','p 1,2 2,0 3,2 4,0 5,2 6,0 7,2'],{duck:[1,7,-3.4,-.4]}),L(7,215,['r 0,0 2,0 4,0 6,0 7,0','p 0,0 1,1 3,1 5,1 6,1 7,0','p 1,1 2,0 3,1 4,0 5,1 6,0 6,1'],{duck:[1,6,-3.4,-.4]})],
 [L(8,300,['r 0,0 2,0 4,0 6,0 8,0','p 0,-1 1,-2 3,-2 5,-2 7,-2 8,-1','p 0,-1 2,0 3,-2 4,0 5,-2 6,0 8,-1','p 1,-2 2,0','p 7,-2 6,0'],{load:1.5}),L(6,235,['r 0,0 2,0 4,0 6,0','p 0,-1 1,-2 3,-2 5,-2 6,-1','p 1,-2 2,0 3,-2 4,0 5,-2','p 0,-1 2,0','p 6,-1 4,0'],{load:1.45})],
 [L(12,255,['r 0,0 2,0 4,0 6,0 8,0 10,0 12,0','p 0,-1 2,0','p 12,-1 10,0','y 4,4 4,0','y 4,4 2,0','y 4,4 6,0','y 8,4 8,0','y 8,4 6,0','y 8,4 10,0'],{at:[[4,4],[8,4]],duck:[3,9,-3.4,-.4]}),L(12,260,['r 0,0 2,0 4,0 6,0 8,0 10,0 12,0','p 0,-1 2,0','p 12,-1 10,0','p 6,-2 6,0','p 6,-2 5,-1 4,0','p 5,-1 6,0','y 9,4 8,0','y 9,4 10,0'],{stack:[6,-2],at:[[9,4]]})]];
export const ROUNDS=BOARDS.length,POWERS=['glue','money','time','lift','long'];
const pairs=s=>s.split(' ').slice(1).map(q=>q.split(',').map(Number)),NAME={r:'ruler',p:'pencil',y:'yarn'};
export const wayParts=way=>way.flatMap(s=>{const p=pairs(s);return p.slice(1).map((b,i)=>[NAME[s[0]],...p[i],...b])});
const same=(a,b)=>Math.abs(a-b)<.01,dist=(a,b,c,d)=>Math.hypot(c-a,d-b);

/* ---------- a bridge under load: points with weight, springs between them ---------- */
// the outline of the bus, seen from the middle between its wheels: back and front below, back and front above
const BODY=[[-1.42,-.06],[1.62,-.06],[-1.35,.8],[1,.8]];
const ROOF=[[-1.35,.8],[1.2,1.1],[.3,1.75]],clamp=x=>Math.max(0,Math.min(1,x));
const SUB=16,H=1/60/SUB,GRAV=10,SOFT=.022;
export function makeSim(L,parts,{strong=1,load=1}={}){
  const N=[],M=[],find=(x,y)=>{let n=N.find(n=>same(n.x,x)&&same(n.y,y));if(!n)N.push(n={x,y,vx:0,vy:0,fx:0,fy:0,m:.08,fix:pins(L).some(p=>same(p[0],x)&&same(p[1],y))});return n};
  parts.forEach((p,i)=>{const a=find(p.x,p.y),b=find(p.X,p.Y),l=dist(p.x,p.y,p.X,p.Y),d=PARTS[p.k],s=d.holds*strong,w=l*(p.k==='yarn'?.02:.1);a.m+=w/2;b.m+=w/2;M.push({i,k:p.k,a,b,l,holds:s,ea:s/SOFT,road:!!d.road,pull:!!d.pull,t:0,peak:0})});
  const B={w:[0,1].map(i=>({x:START+i*BASE,y:WHEEL,vx:0,vy:0,m:1.15*load,on:false})),r:[0,1].map(i=>({x:START+i*BASE,y:WHEEL+TALL,vx:0,vy:0,m:.75*load})),turn:0},F=[...B.w,...B.r],
    frame=[[0,1],[2,3],[0,2],[1,3],[0,3],[1,2]].map(([a,b])=>({a:F[a],b:F[b],l:dist(F[a].x,F[a].y,F[b].x,F[b].y),ea:3200}));
  const land=[[-30,0,0,0],[L.gap,L.up,L.gap+30,L.up]].map(([x,y,X,Y])=>({a:{x,y,vx:0,vy:0},b:{x:X,y:Y,vx:0,vy:0}}));
  // the castle in the tank is solid: its top and both walls for the wheels, its corners and edges for the road and the body of the bus
  const T=L.stack&&{x0:L.stack[0]-TOWER,x1:L.stack[0]+TOWER,y:L.stack[1]};if(T)land.push(...[[T.x0,T.y,T.x1,T.y],[T.x0,-7,T.x0,T.y],[T.x1,-7,T.x1,T.y]].map(([x,y,X,Y])=>({a:{x,y,vx:0,vy:0},b:{x:X,y:Y,vx:0,vy:0}})));
  // a place on the bus, as shares of its four points
  const on=(x,y)=>{const s=x/BASE+.5,t=y/TALL;return[[B.w[0],(1-s)*(1-t)],[B.w[1],s*(1-t)],[B.r[0],(1-s)*t],[B.r[1],s*t]]};
  // a bus on its roof lies on the road: the roof and the head of the student don't go through
  function roof(roads){for(const[x,y]of ROOF){const p=on(x,y);let X=0,Y=0;for(const[n,k]of p){X+=n.x*k;Y+=n.y*k}for(const{a,b}of roads){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((X-a.x)*dx+(Y-a.y)*dy)/(dx*dx+dy*dy||1e-6)),nx=X-a.x-dx*t,ny=Y-a.y-dy*t,d=Math.hypot(nx,ny);if(d>.2||d<.01||ny<0)continue;push(p,nx/d,ny/d,.2-d);if(a.fx!==undefined)push([[a,1-t],[b,t]],-nx/d,-ny/d,.2-d)}}}
  const inT=(x,y,o=0)=>{if(x<=T.x0||x>=T.x1||y>=T.y+o)return null;const l=x-T.x0,r=T.x1-x,u=T.y+o-y;return u<=l&&u<=r?[0,1,u]:l<r?[-1,0,l]:[1,0,r]};
  const push=(pts,nx,ny,d)=>{let v=0;for(const[p,k]of pts)v+=(p.vx*nx+p.vy*ny)*k;const f=Math.max(0,1800*Math.min(d,.4)-v*22);for(const[p,k]of pts){p.fx+=nx*f*k;p.fy+=ny*f*k}};
  function castle(){for(const m of M){if(!m.road||m.off)continue;const{a,b}=m,o=a.fix||b.fix?0:.08;for(const n of[a,b])if(!n.fix){const h=inT(n.x,n.y,o);if(h)push([[n,1]],...h)}
      const dx=b.x-a.x,dy=b.y-a.y,q=dx*dx+dy*dy||1e-6,l=Math.sqrt(q);for(const s of[-1,1]){const x=s<0?T.x0:T.x1,t=((x-a.x)*dx+(T.y+o-a.y)*dy)/q;if(t<=0||t>=1)continue;let nx=-dy/l,ny=dx/l;if(nx*s+ny<0){nx=-nx;ny=-ny}const d=(x-a.x)*nx+(T.y+o-a.y)*ny;if(d>0&&d<.5)push([[a,1-t],[b,t]],nx,ny,d)}}
    const[p,o]=B.w,l=Math.hypot(o.x-p.x,o.y-p.y)||1,ux=(o.x-p.x)/l,uy=(o.y-p.y)/l,cx=(p.x+o.x)/2,cy=(p.y+o.y)/2;for(const[x,y]of[...BODY,ROOF[2]]){const h=inT(cx+ux*x-uy*y,cy+uy*x+ux*y,.07);if(h)push(on(x,y),...h)}
    for(const X of[T.x0,T.x1]){const x=(X-cx)*ux+(T.y+.07-cy)*uy,y=-(X-cx)*uy+(T.y+.07-cy)*ux,b=x-BODY[0][0],f=BODY[1][0]-x,u=y-BODY[0][1],o=BODY[2][1]-y;if(b<=0||f<=0||u<=0||o<=0)continue;const m=Math.min(b,f,u,o),[nx,ny]=m===u?[0,1]:m===b?[1,0]:m===f?[-1,0]:[0,-1];push(on(x,y),ux*nx-uy*ny,uy*nx+ux*ny,m)}}
  const S={N,M,B,t:0,first:null,events:[],still:0,far:-9,wet:false,done:false,stuck:false};
  function spring(m,damp){const{a,b}=m,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6,ux=dx/d,uy=dy/d,st=(d-m.l)/m.l;if(m.pull&&st<=0){m.f=0;return}const v=(b.vx-a.vx)*ux+(b.vy-a.vy)*uy,f=m.ea*st+damp*v;m.f=m.ea*st;a.fx+=f*ux;a.fy+=f*uy;b.fx-=f*ux;b.fy-=f*uy}
  // a wheel on whatever is under it. On a slope steeper than about 55 degrees it finds no grip, so a fallen bus can't climb out along a broken part
  function touch(w,roads,go){let best=null;for(const s of roads){const{a,b}=s,dx=b.x-a.x,dy=b.y-a.y,q=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((w.x-a.x)*dx+(w.y-a.y)*dy)/q)),px=a.x+dx*t,py=a.y+dy*t,nx=w.x-px,ny=w.y-py,d=Math.hypot(nx,ny);if(d<WHEEL&&d>.02&&ny>-.02&&(!best||d<best.d))best={s,t,d,nx:nx/d,ny:ny/d}}
    w.on=!!best;if(!best)return;const{s:{a,b},t,d,nx,ny}=best,vx=w.vx-(a.vx*(1-t)+b.vx*t),vy=w.vy-(a.vy*(1-t)+b.vy*t),n=Math.max(0,2600*(WHEEL-d)-(vx*nx+vy*ny)*26),tx=ny,ty=-nx,along=vx*tx+vy*ty,g=ny<.55?0:Math.max(-1.1*n,Math.min(1.1*n,(go-along)*w.m*22)),fx=nx*n+tx*g,fy=ny*n+ty*g;w.fx+=fx;w.fy+=fy;w.roll=along;
    for(const[p,k]of[[a,1-t],[b,t]])if(p.fx!==undefined){p.fx-=fx*k;p.fy-=fy*k}}
  function small(go){for(const n of N){n.fx=0;n.fy=-GRAV*n.m}for(const n of F){n.fx=0;n.fy=-GRAV*n.m}
    for(const m of M)if(!m.off)spring(m,m.ea*.0022);for(const m of frame)spring(m,26);const roads=[...land,...M.filter(m=>m.road&&!m.half&&!m.off)];for(const w of B.w)touch(w,roads,go);roof(roads);if(T)castle();
    for(const l of[N,F])for(const n of l){if(n.fix)continue;n.vx+=n.fx/n.m*H;n.vy+=n.fy/n.m*H;const wet=n.y<WATER;if(wet){const k=1-H*(l===F?5:7);n.vx*=k;n.vy=n.vy*k+(l===F?H*(n===B.r[0]||n===B.r[1]?Math.min(1,(WATER+.1-n.y)*2)*34:3):H*Math.min(1,(WATER-n.y)*3)*16)}else{n.vx*=1-H*.12;n.vy*=1-H*.12}n.x+=n.vx*H;n.y+=n.vy*H;
      if(n.y<-5.2){n.y=-5.2;n.vy=0}if(l===F){if(n.y<L.up-.05&&n.x>L.gap-.3&&n.x<L.gap+3){n.x=L.gap-.3;n.vx=Math.min(0,n.vx)}if(n.y<-.05&&n.x<.3&&n.x>-3){n.x=.3;n.vx=Math.max(0,n.vx)}}}
    for(const m of M){if(m.off||m.half)continue;m.t+=(m.f/m.holds-m.t)*H*60;m.peak=Math.max(m.peak,Math.abs(m.t));if(Math.abs(m.t)>1)snap(m)}}
  function snap(m){m.off=true;if(!S.first)S.first=m;const x=(m.a.x+m.b.x)/2,y=(m.a.y+m.b.y)/2;S.events.push({k:'snap',m,x,y});for(const e of[m.a,m.b]){const n={x,y,vx:(m.a.vx+m.b.vx)/2,vy:(m.a.vy+m.b.vy)/2+(m.pull?0:1.2),fx:0,fy:0,m:.08};N.push(n);M.push({i:m.i,k:m.k,a:e,b:n,l:m.l/2,holds:1e9,ea:60,half:true,pull:m.pull,t:0,end:e===m.b})}}
  S.step=()=>{S.t+=1/60;const go=S.wet||S.stuck?0:S.done?(B.w[0].x>L.gap+1?0:2.4):S.t<.45?0:2.5;for(let i=0;i<SUB;i++)small(go);const x=(B.w[0].x+B.w[1].x)/2,y=(B.w[0].y+B.w[1].y)/2;B.turn+=(B.w[0].on?B.w[0].roll||0:go)/WHEEL/60;
    if(!S.wet&&Math.min(...B.w.map(w=>w.y))<WATER){S.wet=true;S.events.push({k:'splash',x,y})}
    if(!S.wet&&!S.done&&B.w[0].x>L.gap+.1&&B.w.every(w=>w.on&&w.y>L.up)){S.done=true;S.events.push({k:'across'})}
    if(!S.wet&&!S.done&&S.t>1){if(x>S.far+.02){S.far=x;S.still=0}else if((S.still+=1/60)>2.6&&!S.stuck){S.stuck=true;S.events.push({k:'stuck'})}}
    // on its roof: it won't go on
    if(!S.wet&&!S.done&&!S.stuck&&B.r[0].y+B.r[1].y<B.w[0].y+B.w[1].y&&(S.over=(S.over||0)+1/60)>1.2){S.stuck=true;S.events.push({k:'stuck'})}};
  return S}
export const pins=L=>[[0,0],[0,-1],[L.gap,L.up],[L.gap,L.up-1],...L.at,...(L.stack?[L.stack]:[])];

/* ---------- a whole game ---------- */
export function newGame({rnd=Math.random}={}){
  const pick=BOARDS.map(l=>l[Math.floor(rnd()*l.length)]);
  const G={phase:'play',mode:'build',score:0,events:[],powers:new Set(),offer:[],n:0,done:0,time:TIME,clock:0,wait:0,tries:0,parts:[],kind:'ruler',sim:null,firsts:0,saved:0,
    get L(){return pick[Math.min(G.n,ROUNDS-1)]},get money(){return Math.round(G.L.money*(G.powers.has('money')?1.3:1))},get t(){return G.clock},get left(){return G.money-G.parts.reduce((s,p)=>s+p.cost,0)},
    reach(k){return PARTS[k].long+(G.powers.has('long')&&k!=='yarn'?.9:0)},price:(k,x,y,X,Y)=>Math.ceil(PARTS[k].cost*dist(x,y,X,Y)-.001),
    // a joint something can be built from
    joint:(x,y)=>pins(G.L).some(p=>same(p[0],x)&&same(p[1],y))||G.parts.some(p=>same(p.x,x)&&same(p.y,y)||same(p.X,x)&&same(p.Y,y)),
    free(x,y){const L=G.L;if(pins(L).some(p=>same(p[0],x)&&same(p[1],y)))return true;if(x<0||x>L.gap||y>4||y<-3)return false;if(x===0&&y<0||x===L.gap&&y<L.up)return false;if(L.stack&&Math.abs(x-L.stack[0])<.9&&y<=L.stack[1])return false;return true},
    // why a part can't go there, or '' if it can
    why(k,x,y,X,Y){const L=G.L,l=dist(x,y,X,Y);if(l<.5)return'short';if(l>G.reach(k)+.01)return'long';if(!G.joint(x,y))return'joint';if(!G.free(X,Y))return'place';
      for(let i=1;i<20;i++){const a=x+(X-x)*i/20,b=y+(Y-y)*i/20;if(L.duck&&a>L.duck[0]&&a<L.duck[1]&&b>L.duck[2]&&b<L.duck[3])return'duck';if(L.stack&&Math.abs(a-L.stack[0])<.85&&b<L.stack[1]-.05)return'place'}
      const o=G.at(x,y,X,Y);if(o&&o.k===k)return'same';if(G.price(k,x,y,X,Y)>G.left+(o?o.cost:0))return'money';return''},
    at:(x,y,X,Y)=>G.parts.find(p=>same(p.x,x)&&same(p.y,y)&&same(p.X,X)&&same(p.Y,Y)||same(p.x,X)&&same(p.y,Y)&&same(p.X,x)&&same(p.Y,y)),
    build(k,x,y,X,Y){if(G.mode!=='build')return'mode';const w=G.why(k,x,y,X,Y);if(w){if(w!=='short'&&w!=='same')G.events.push({k:'no',why:w,x:X,y:Y});return w}const o=G.at(x,y,X,Y);if(o)G.parts.splice(G.parts.indexOf(o),1);const p={k,x,y,X,Y,cost:G.price(k,x,y,X,Y),born:G.clock};G.parts.push(p);G.events.push({k:'part',p});return''},
    near(x,y,r=.3){let b=null,m=r;for(const p of G.parts){const dx=p.X-p.x,dy=p.Y-p.y,t=Math.max(.12,Math.min(.88,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy))),d=dist(x,y,p.x+dx*t,p.y+dy*t);if(d<m){m=d;b=p}}return b},
    // takes one part away, and with it all that no longer hangs on a pin
    remove(p){if(G.mode!=='build')return false;const i=G.parts.indexOf(p);if(i<0)return false;G.parts.splice(i,1);const ok=new Set(pins(G.L).map(p=>p.join()));for(let go=true;go;){go=false;for(const q of G.parts){const a=q.x+','+q.y,b=q.X+','+q.Y;if(ok.has(a)!==ok.has(b)){ok.add(a);ok.add(b);go=true}}}G.parts=G.parts.filter(q=>ok.has(q.x+','+q.y));G.events.push({k:'gone',p});return true},
    back:()=>G.parts.length>0&&G.remove(G.parts.at(-1)),
    go(){if(G.mode!=='build')return false;G.mode='drive';G.tries++;for(const p of G.parts)delete p.bad;G.sim=makeSim(G.L,G.parts,{strong:G.powers.has('glue')?1.35:1,load:G.L.load*(G.powers.has('lift')?.68:1)});G.events.push({k:'go'});return true},
    stop(){if(G.mode==='drive')G.fix()},
    fix(){const f=G.sim&&G.sim.first;if(f&&G.parts[f.i])G.parts[f.i].bad=1;G.sim=null;G.mode='build';G.events.push({k:'fix'});if(G.time<=0)G.end()},
    enter(){G.parts=[];G.sim=null;G.mode='build';G.tries=0;G.kind='ruler';G.events.push({k:'board'})},
    choose(k){if(G.phase!=='pick')return;G.powers.add(k);if(k==='time')G.time+=30;G.phase='play';G.enter()},
    end(){if(G.phase==='over')return;G.phase='over';G.events.push({k:'over'})},
    step(d){if(G.phase!=='play')return;G.clock+=d;if(G.mode!=='won'){const w=Math.ceil(G.time);G.time=Math.max(0,G.time-d);if(Math.ceil(G.time)<w&&G.time<10&&G.time>0)G.events.push({k:'tick'})}
      if(G.time<=0&&G.mode==='build')return G.end();   // a bus that is on its way may still arrive
      if(G.sim){G.sim.step();for(const e of G.sim.events.splice(0)){if(e.k==='across'&&G.mode==='drive'){const one=G.tries===1,pts=100+G.n*50+Math.max(0,G.left)+(one?50:0);G.score+=pts;G.done++;G.saved+=G.left;if(one)G.firsts++;G.mode='won';G.wait=2;G.events.push({k:'across',pts,one,left:G.left})}else if((e.k==='splash'||e.k==='stuck')&&G.mode==='drive'){G.mode='lost';G.wait=e.k==='splash'?2:1.1;G.events.push(e)}else if(e.k==='snap')G.events.push(e)}}
      if(G.wait>0&&(G.wait-=d)<=0){if(G.mode==='lost')G.fix();else if(G.mode==='won'){G.n++;if(G.n>=ROUNDS){G.bonus=Math.round(G.time)*3;G.score+=G.bonus;return G.end()}
        if(G.time<=0)return G.end();if(G.n===2||G.n===4||G.n===6){const l=POWERS.filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(...l.splice(Math.floor(rnd()*l.length),1));G.phase='pick';G.events.push({k:'pick'})}else G.enter()}}}};
  return G}
