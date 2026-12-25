/* The rules of Hamster Snack: yarn that swings, a strawberry on it, and what stands in the way. Nothing here draws; nibble3d.js does that.
   The board is 10 wide and 13 high, y goes up. The picture never changes how it plays: 120 small steps a second, always the same */
export const W=10,H=13,SR=.42,SHIFT=300,PUFF=.28,REACH=5.4,EAT=.8;
export const POWERS=['magnet','slow','hungry','foil','gold','time'];
const SEG=.42,G0=13;
/* The boards. h: hamster, s: strawberry, p: pins [x,y, slides to x], a: pins that grab [x,y,how far], b: bubbles, f: fans [x,y,1 blows right, -1 left, 0 up], j: trampolines [x,y,half width,tilt], c: cactus, t: seeds to collect,
   w: a way that works, [second,kind,number]: r cuts yarn, f blows, b pops the bubble. tools/puzzles/nibble-make.mjs finds w and t */
export const LEVELS=[
  {h:[5,1.3],s:[5,8.2],p:[[5,11.8]],t:[[5,6.67],[5,5.31],[5,3.9]],w:[[0.85,'r',0]]},
  {h:[2,1.3],s:[5,8],p:[[2,11.8],[8,11.8]],t:[[2.39,6.97],[0.55,7.09],[1.49,5.18]],w:[[1.02,'r',1],[3.28,'r',0]]},
  {h:[8.4,1.3],s:[2,8.6],p:[[4.6,11.8],[1,11.8]],t:[[4.61,7.67],[6.5,7.61],[7.7,6]],w:[[1.58,'r',1],[2.75,'r',0]]},
  {h:[5,10.6],s:[3,7.4],p:[[3,10.4],[6,8.8]],b:[[4.6,3]],t:[[4.06,4.78],[4.41,6.12],[4.42,8.06]],w:[[1.49,'r',0],[1.83,'r',1]]},
  {h:[8.5,1.3],s:[1.8,9],p:[[1.8,11.8]],a:[[4.4,7.4,2.9]],t:[[1.91,6.35],[2.83,4.95],[4.57,4.26]],w:[[2.26,'r',0],[3.23,'r',1]]},
  {h:[6.4,1.3],s:[2.8,9.2],p:[[2.8,12]],f:[[0.8,7,1]],t:[[2.97,7.23],[3.68,5.88],[4.35,4.73]],w:[[0.86,'r',0],[1.2,'f',0],[1.4,'f',0]]},
  {h:[8.6,1.3],s:[3.4,8],p:[[1.4,11.8],[5.4,11.8]],c:[[5.2,1.2],[5.2,2.3],[5.2,3.4]],t:[[5.39,7.5],[6.57,6.72],[7.28,5.33]],w:[[2.61,'r',0],[3.54,'r',1]]},
  {h:[1.6,5.4],s:[6.6,9.6],p:[[6.6,12],[4,11.4]],j:[[6.6,1.6,1.3,0.32]],t:[[6.69,7.61],[6.86,4.73],[6.85,2.47]],w:[[0.56,'r',1],[3.5,'r',0]]},
  {h:[4,10.4],s:[7.8,6.6],p:[[7.8,9.6],[5.4,9]],b:[[6.6,2.6]],f:[[9.4,6.4,-1],[9.4,8.8,-1]],t:[[7.13,3.75],[7.06,5.09],[6,6.73]],w:[[0.56,'r',0],[0.7,'r',1],[2.89,'f',0]]},
  {h:[8.2,1.3],s:[1.6,9.6],p:[[1.6,12]],a:[[4.2,9,3],[7.2,7.6,2.6]],t:[[2.17,6.87],[3.82,6.2],[5.58,5.37]],w:[[2.11,'r',0],[2.95,'r',1]]},
  {h:[5,1.3],s:[2.4,8.6],p:[[2.4,11.6,7.6]],c:[[3,3.6],[7,3.6]],t:[[4.32,7.25],[4.7,6.02],[5,4.8]],w:[[1.16,'r',0]]},
  {h:[8.6,6.4],s:[2,10],p:[[2,12.2],[4.4,11.6]],j:[[2.2,1.8,1.2,-0.3]],c:[[5.6,1.2],[5.6,2.3]],t:[[1.55,7.53],[1.33,4.41],[2.78,4.77]],w:[[0.41,'r',1],[3.55,'r',0]]},
  {h:[1.5,1.3],s:[5,7.6],p:[[2.6,11],[7.4,11],[8.4,6.4]],f:[[9.2,3.8,-1]],c:[[3.6,1.2],[3.6,2.3]],t:[[3.06,6.86],[1.31,7.04],[1.33,5.75]],w:[[0.4,'r',2],[1.86,'r',1],[3.77,'r',0]]},
  {h:[8.4,10.8],s:[2,8.6],p:[[2,11.6]],b:[[2,4]],f:[[0.7,6.8,1],[0.7,9.4,1]],c:[[5.2,11.8],[5.2,10.8]],t:[[2,5.28],[3.4,7.61],[5.47,9.64]],w:[[0.5,'r',0],[2.55,'f',0],[3.3,'f',1],[3.88,'f',1],[5.13,'b']]},
  {h:[1.6,1.3],s:[8,10],p:[[8,12.2]],a:[[5.6,8,2.7],[3,9.6,2.4]],j:[[4.6,1.6,1.1,0.25]],c:[[7,3.4],[8,3.4]],t:[[7.89,7.22],[6.85,5.7],[5.23,4.61]],w:[[1.87,'r',0],[2.81,'r',1]]},
  {h:[7,10.8],s:[1.8,8.8],p:[[1.8,11.8]],a:[[4,7,2.6]],b:[[6,2.8]],f:[[0.8,9.4,1],[9.4,6,-1]],c:[[2.6,1.4],[8.6,1.4]],t:[[2.34,5.04],[4.78,3.49],[6.53,4.16]],w:[[2.68,'r',0],[3.59,'r',1]]}
];
export const LAYOUT=[
  {h:[5,1.3],s:[5,8.2],p:[[5,11.8]]},
  {h:[2,1.3],s:[5,8],p:[[2,11.8],[8,11.8]]},
  {h:[8.4,1.3],s:[2,8.6],p:[[4.6,11.8],[1,11.8]]},
  {h:[5,10.6],s:[3,7.4],p:[[3,10.4],[6,8.8]],b:[[4.6,3]]},
  {h:[8.5,1.3],s:[1.8,9],p:[[1.8,11.8]],a:[[4.4,7.4,2.9]]},
  {h:[6.4,1.3],s:[2.8,9.2],p:[[2.8,12]],f:[[0.8,7,1]]},
  {h:[8.6,1.3],s:[3.4,8],p:[[1.4,11.8],[5.4,11.8]],c:[[5.2,1.2],[5.2,2.3],[5.2,3.4]]},
  {h:[1.6,5.4],s:[6.6,9.6],p:[[6.6,12],[4,11.4]],j:[[6.6,1.6,1.3,0.32]]},
  {h:[4,10.4],s:[7.8,6.6],p:[[7.8,9.6],[5.4,9]],b:[[6.6,2.6]],f:[[9.4,6.4,-1],[9.4,8.8,-1]]},
  {h:[8.2,1.3],s:[1.6,9.6],p:[[1.6,12]],a:[[4.2,9,3],[7.2,7.6,2.6]]},
  {h:[5,1.3],s:[2.4,8.6],p:[[2.4,11.6,7.6]],c:[[3,3.6],[7,3.6]]},
  {h:[8.6,6.4],s:[2,10],p:[[2,12.2],[4.4,11.6]],j:[[2.2,1.8,1.2,-0.3]],c:[[5.6,1.2],[5.6,2.3]]},
  {h:[1.5,1.3],s:[5,7.6],p:[[2.6,11],[7.4,11],[8.4,6.4]],f:[[9.2,3.8,-1]],c:[[3.6,1.2],[3.6,2.3]]},
  {h:[8.4,10.8],s:[2,8.6],p:[[2,11.6]],b:[[2,4]],f:[[0.7,6.8,1],[0.7,9.4,1]],c:[[5.2,11.8],[5.2,10.8]]},
  {h:[1.6,1.3],s:[8,10],p:[[8,12.2]],a:[[5.6,8,2.7],[3,9.6,2.4]],j:[[4.6,1.6,1.1,0.25]],c:[[7,3.4],[8,3.4]]},
  {h:[7,10.8],s:[1.8,8.8],p:[[1.8,11.8]],a:[[4,7,2.6]],b:[[6,2.8]],f:[[0.8,9.4,1],[9.4,6,-1]],c:[[2.6,1.4],[8.6,1.4]]}];
const rope=(x,y,sx,sy,len,far)=>{const n=Math.max(3,Math.round(len/SEG)),N=[];for(let i=0;i<=n;i++){const k=i/n;N.push({x:x+(sx-x)*k,y:y+(sy-y)*k,px:x+(sx-x)*k,py:y+(sy-y)*k})}return{x,y,x0:x,far,N,len:len/n,cut:-1,t:0}};
/* One board that moves: the strawberry, the yarn and the things. L is a layout */
export function world(L){
  const w={t:0,s:{x:L.s[0],y:L.s[1],px:L.s[0],py:L.s[1]},ropes:[],hooks:(L.a||[]).map(([x,y,r])=>({x,y,r,used:false})),bub:(L.b||[]).map(([x,y])=>({x,y,used:false})),fans:(L.f||[]).map(([x,y,d])=>({x,y,d,on:0})),pads:(L.j||[]).map(([x,y,w,a])=>({x,y,w,a,hit:0})),cacti:L.c||[],h:L.h,in:false,end:'',ev:[],foil:0,eat:EAT,
    cut(i,at){const r=w.ropes[i];if(!r||r.cut>=0)return false;const n=r.N.length;r.cut=Math.max(1,Math.min(n-2,at??n>>1));r.t=0;const e=r.N[n-1];e.x=w.s.x;e.y=w.s.y;w.ev.push({k:'cut',x:r.N[r.cut].x,y:r.N[r.cut].y});return true},
    pop(){if(!w.in)return false;w.in=false;w.ev.push({k:'pop',x:w.s.x,y:w.s.y});return true},
    puff(i){const f=w.fans[i];if(!f||f.on>.08)return false;f.on=PUFF;w.ev.push({k:'puff',f});return true},
    step(){for(let k=0;k<2&&!w.end;k++)w.tiny(1/120)},
    tiny(d){w.t+=d;const s=w.s;let ax=0,ay=-G0;let vx=(s.x-s.px),vy=(s.y-s.py);if(w.in){ay=5.2;vx*=.985;vy*=.985;if(vy>2.5*d)vy+=(2.5*d-vy)*.1;if(vy<-.5*d)vy*=.93}else{vx*=.9994;vy*=.9994}
      for(const f of w.fans)if(f.on>0){f.on-=d;const a=f.d?(s.x-f.x)*f.d:s.y-f.y,b=f.d?s.y-f.y:s.x-f.x;if(a>0&&a<REACH&&Math.abs(b)<1.05){const p=(1-a/REACH*.55)*(w.in?22:26);if(f.d)ax+=p*f.d;else ay+=p}}
      for(const p of w.pads)p.hit=Math.max(0,p.hit-d);
      s.px=s.x;s.py=s.y;s.x+=vx+ax*d*d;s.y+=vy+ay*d*d;
      for(const r of w.ropes){r.t+=d;if(r.far!==undefined&&r.cut<0)r.x=r.x0+(r.far-r.x0)*(.5-.5*Math.cos(w.t*1.1));for(const p of r.N){const x=p.x,y=p.y;p.x+=(p.x-p.px)*.992;p.y+=(p.y-p.py)*.992-G0*d*d;p.px=x;p.py=y}}
      for(let q=0;q<14;q++)for(const r of w.ropes){const N=r.N,n=N.length;if(r.cut>=0&&(q>4||r.t>1))continue;N[0].x=r.x;N[0].y=r.y;if(r.cut<0){N[n-1].x=s.x;N[n-1].y=s.y}
        for(let i=0;i<n-1;i++){if(i===r.cut)continue;const a=N[i],b=N[i+1],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-6;if(l<=r.len)continue;const e=(l-r.len)/l,wa=i?1:0,wb=i===n-2&&r.cut<0?.12:1,m=wa+wb;a.x+=dx*e*wa/m;a.y+=dy*e*wa/m;b.x-=dx*e*wb/m;b.y-=dy*e*wb/m}
        if(r.cut<0){s.x=N[n-1].x;s.y=N[n-1].y}}
      w.ropes=w.ropes.filter(r=>r.cut<0||r.t<1);
      for(const h of w.hooks)if(!h.used&&Math.hypot(s.x-h.x,s.y-h.y)<h.r){h.used=true;w.ropes.push(rope(h.x,h.y,s.x,s.y,h.r));w.ev.push({k:'grab',x:h.x,y:h.y})}
      if(!w.in)for(const b of w.bub)if(!b.used&&Math.hypot(s.x-b.x,s.y-b.y)<.85){b.used=true;w.in=true;s.px=s.x-(s.x-s.px)*.35;s.py=s.y-(s.y-s.py)*.35;w.ev.push({k:'bubble',x:b.x,y:b.y})}
      for(const p of w.pads){const c=Math.cos(p.a),n=Math.sin(p.a),dx=s.x-p.x,dy=s.y-p.y,u=dx*c+dy*n,v=-dx*n+dy*c;if(Math.abs(u)<p.w+.2&&v<SR+.12&&v>-.35){const vx=s.x-s.px,vy=s.y-s.py,vn=-vx*n+vy*c,vu=vx*c+vy*n;if(vn<0){const o=Math.max(-vn*.96,7.5*d);s.x+=-n*(SR+.12-v);s.y+=c*(SR+.12-v);s.px=s.x-(vu*c-o*n);s.py=s.y-(vu*n+o*c);p.hit=.35;w.ev.push({k:'boing',x:p.x,y:p.y})}}}
      for(const[x,y]of w.cacti)if(Math.hypot(s.x-x,s.y-y)<SR+.42){if(w.foil>0&&!(w.safe>w.t)){w.foil--;w.safe=w.t+.8;const l=Math.hypot(s.x-x,s.y-y)||1;s.px=s.x-(s.x-x)/l*6*d;s.py=s.y-(s.y-y)/l*6*d;w.ev.push({k:'foil',x:s.x,y:s.y})}else if(!(w.safe>w.t)){w.end='ouch';w.ev.push({k:'ouch',x:s.x,y:s.y});return}}
      if(Math.hypot(s.x-w.h[0],s.y-(w.h[1]+.35))<w.eat){w.end='yum';w.ev.push({k:'yum',x:w.h[0],y:w.h[1]});return}
      if(s.y<-1.2||s.y>H+1.6||s.x<-1.3||s.x>W+1.3){w.end='lost';w.ev.push({k:'lost',x:s.x,y:s.y})}}};
  for(const[x,y,far]of L.p||[])w.ropes.push(rope(x,y,...L.s,Math.hypot(L.s[0]-x,L.s[1]-y),far));
  // it hangs still when the board begins
  const m=w.ropes.map(r=>r.far);w.ropes.forEach(r=>r.far=undefined);for(let i=0;i<500;i++){w.tiny(1/120);w.s.px+=(w.s.x-w.s.px)*.03;w.s.py+=(w.s.y-w.s.py)*.03}w.s.px=w.s.x;w.s.py=w.s.y;w.ropes.forEach((r,i)=>r.far=m[i]);w.t=0;w.end='';w.ev=[];return w}
/* Plays a list of moves on a board. Gives how it ended, when, and the path */
export function run(L,way,{sec=9,path}={}){const w=world(L),q=way.slice();while(!w.end&&w.t<sec){while(q.length&&q[0][0]<=w.t+1e-9){const[,k,i]=q.shift();k==='r'?w.cut(i):k==='f'?w.puff(i):w.pop()}w.step();if(path)path.push([w.s.x,w.s.y,w.t]);w.ev.length=0}return w}
export function newGame({first=0,rnd=Math.random}={}){const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,done:0,seeds:0,tries:0,powers:new Set(),events:[],wait:0,slow:0,got:[],w:null,
    level(){const L=LEVELS[G.n];G.w=world(L);G.w.foil=G.powers.has('foil')?1:0;G.w.eat=EAT+(G.powers.has('hungry')?.45:0);G.got=L.t.map(()=>false);G.mode='play';G.cuts=0;G.events.push({k:'board',n:G.n})},
    again(){if(G.phase==='play'&&G.mode==='play'&&G.cuts){G.tries++;G.level()}},
    // a stroke from one place to another cuts all yarn it crosses; a click cuts what is right beside it
    slash(ax,ay,bx,by){if(G.phase!=='play'||G.mode!=='play')return 0;let n=0;const tap=Math.hypot(ax-bx,ay-by)<.05;G.w.ropes.forEach((r,i)=>{if(r.cut>=0)return;for(let j=0;j<r.N.length-1;j++){const p=r.N[j],q=r.N[j+1];let hit;if(tap){const dx=q.x-p.x,dy=q.y-p.y,k=Math.max(0,Math.min(1,((ax-p.x)*dx+(ay-p.y)*dy)/(dx*dx+dy*dy||1)));hit=Math.hypot(p.x+dx*k-ax,p.y+dy*k-ay)<.3}else{const o=(x1,y1,x2,y2,x3,y3)=>(x2-x1)*(y3-y1)-(y2-y1)*(x3-x1);hit=o(ax,ay,bx,by,p.x,p.y)*o(ax,ay,bx,by,q.x,q.y)<0&&o(p.x,p.y,q.x,q.y,ax,ay)*o(p.x,p.y,q.x,q.y,bx,by)<0}if(hit){if(G.w.cut(i,j)){n++;G.cuts++}return}}});return n},
    // a click: the bubble, a fan or yarn
    tap(x,y){if(G.phase!=='play'||G.mode!=='play')return false;const w=G.w;if(w.in&&Math.hypot(x-w.s.x,y-w.s.y)<.95){G.cuts++;return w.pop()}for(let i=0;i<w.fans.length;i++)if(Math.hypot(x-w.fans[i].x,y-w.fans[i].y)<.85){G.cuts++;return w.puff(i)}return G.slash(x,y,x,y)>0},
    choose(k){if(k==='time')G.time+=40;else G.powers.add(k);G.phase='play';G.level()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      const w=G.w;if(G.mode==='play'){G.slow=(G.slow+(G.powers.has('slow')&&G.cuts?.62:1));while(G.slow>=1&&!w.end){G.slow--;w.step();
          LEVELS[G.n].t.forEach(([x,y],i)=>{if(!G.got[i]&&Math.hypot(w.s.x-x,w.s.y-y)<(G.powers.has('magnet')?1.35:.75)){G.got[i]=true;const pts=G.powers.has('gold')?100:50;G.events.push({k:'seed',x,y,pts,n:G.got.filter(Boolean).length})}})}G.events.push(...w.ev);w.ev=[];
        if(w.end==='yum'){const n=G.got.filter(Boolean).length,pts=100+G.n*10+n*(G.powers.has('gold')?100:50)+(n===3?50:0)+(G.tries?0:50);G.score+=pts;G.seeds+=n;G.done++;G.mode='clear';G.wait=1.5;G.events.push({k:'clear',pts,n,first:!G.tries})}else if(w.end){G.mode='miss';G.wait=1}return}
      if((G.wait-=dt)>0)return;if(G.mode==='miss'){G.tries++;G.level();return}G.n++;G.tries=0;if(G.n>=LEVELS.length){G.score+=Math.ceil(G.time)*5;G.won=true;G.phase='over';G.events.push({k:'over'});return}
      if(G.n%4===0){const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}else G.level()}};
  if(LEVELS.length)G.level();return G}
