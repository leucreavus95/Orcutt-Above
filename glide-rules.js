/* What happens in Glide Hockey: air hockey on a giant table. Two students glide on discs and bump the puck, goals, bumpers, bots. Nothing here draws; glide3d.js does. You play at the near end (+z). */
export const HEARTS=2,W=2.75,L=4.5,GOAL=1.25,DISC=.5,PUCK=.32,GOALS=3,LIMIT=50,DASH=.17,COOL=1.1,SPEED=5.4;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
export const POWERS={
  big:{n:'Giant disc',d:'Your disc is much bigger and blocks a lot more.'},
  open:{n:'Open door',d:'The goal on their side is much wider.'},
  guard:{n:'Goal hamster',d:'The class hamster kicks out the first puck that would be a goal against you, in every match.'},
  rocket:{n:'Rocket bump',d:'Your bump sends the puck off much faster.'},
  slow:{n:'Flat battery',d:'The disc of your opponent runs out of air and glides slowly.'},
  head:{n:'Head start',d:'You begin every match with one goal.'}};
export const FOES=[
  {n:'Dizzy Dana',s:'She still has to learn how to steer',speed:3.6,see:.3,err:.34,hit:.4},
  {n:'Bouncy Bo',s:'Watch the springs in the middle',speed:5.4,see:.16,err:.16,hit:.7,springs:[[-1.3,0,0],[1.3,0,0]]},
  {n:'Speedy Sue',s:'She never glides slowly',speed:7,see:.09,err:.08,hit:.95},
  {n:'Sly Marcus',s:'He brought a spring that wanders',speed:7.6,see:.06,err:.04,hit:1,springs:[[0,0,1.9]]},
  {n:'Captain Frost',s:'She plays with two pucks at once',speed:8.4,see:.035,err:.025,hit:1,pucks:2}];
/* Where somebody wants to glide. s: 1 for the near end, -1 for the far one. k: {see: seconds between two looks, err: how far off, hit: how often they bump} */
export function brain(G,m,s,k,R){const b=m.mind??={t:0,x:0,z:0,go:false};b.t-=1/60;let p=null,best=9;for(const q of G.pucks){const d=(L-q.z*s)/Math.max(1,q.vz*s+2);if(d<best){best=d;p=q}}if(!p||p.out)return{mx:0,mz:0,dash:false};
  if(b.t<=0){b.t=k.see*(.7+R()*.6);b.ex=(R()+R()-1)*k.err;b.ez=(R()+R()-1)*k.err*.6;b.x=p.x;b.z=p.z;b.vx=p.vx;b.vz=p.vz;b.want=R()<k.hit;b.corner=(R()<.5?-1:1)*GOAL*.62;b.bank=R()<.3}
  const lead=.12,px=p.x*.45+b.x*.55+b.vx*lead+b.ex,pz=p.z*.45+b.z*.55+b.vz*lead+b.ez,mine=pz*s>-.25;let tx,tz,dash=false;
  if(b.vz*s>3.2||!mine){let x=px;if(b.vz*s>1){const t=Math.max(0,(L-1-pz*s)/(b.vz*s));x=px+b.vx*t;for(let i=0;i<4;i++){if(x>W-PUCK)x=2*(W-PUCK)-x;if(x<-W+PUCK)x=-2*(W-PUCK)-x}tx=clamp(x,-GOAL-.3,GOAL+.3)}else tx=clamp(px*.45,-GOAL,GOAL);tz=s*(L-1.05)}
  else if((pz-m.z)*s>.1){const side=m.x>px?1:-1;tx=clamp(px+side*(DISC+PUCK+.15),-W+DISC,W-DISC);tz=clamp(pz*s+1,0,L-DISC)*s;if(Math.abs(m.x-px)<DISC+PUCK)tz=m.z}
  else if(pz*s>L-1.05&&Math.abs(px)>.3){const o=px>0?1:-1;tx=px;tz=pz;if(Math.abs(m.x)>Math.abs(px)-.2){tx=px-o*1;tz=pz}}
  else{let gx=b.corner-px;const gz=-s*L-pz;if(b.bank)gx=(b.corner>0?1:-1)*(2*W)-px;const d=hyp(gx,gz),ux=gx/d,uz=gz/d,r=m.r+PUCK;const cx=px-ux*(r+.12),cz=pz-uz*(r+.12);if(hyp(m.x-cx,m.z-cz)<.42){tx=px+ux;tz=pz+uz;dash=b.want}else{tx=cx;tz=cz}}
  const dx=tx-m.x,dz=tz-m.z,d=hyp(dx,dz),q=Math.min(1,d*3.2)/(d||1);return{mx:dx*q,mz:dz*q,dash}}
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],pucks:[],springs:[],goals:[0,0],left:LIMIT,gold:false,t:0,wait:0,guard:false,stats:{won:0,goals:0,saves:0,fast:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),has=k=>G.powers.has(k);
  const man=i=>({i,x:0,y:0,z:(i?-1:1)*(L-1.2),vx:0,vz:0,ax:0,az:0,r:!i&&has('big')?DISC*1.42:DISC,tall:1,dash:0,cool:0,dx:0,dz:0,hit:0,rides:true});
  G.wide=()=>has('open')?GOAL*1.35:GOAL;
  const put=(s,i=0)=>({x:G.pucks.length>1||i?(i?.8:-.8):0,z:s*1.3,vx:0,vz:0,idle:0,out:0,spin:0,last:-1});
  function drop(s){G.pucks=[];const n=G.foe.pucks||1;for(let i=0;i<n;i++)G.pucks.push({...put(n>1?(i?-1:1):s,i)});if(n===1)G.pucks[0].x=(R()-.5)*1.2}
  function match(){G.foe=FOES[G.round];G.men=[man(0),man(1)];G.springs=(G.foe.springs||[]).map(([x,z,go])=>({x,z,go,r:.34,hit:0,x0:x}));G.goals=[has('head')?1:0,0];G.left=LIMIT;G.gold=false;G.guard=has('guard');G.first=1;drop(1);G.phase='intro';G.wait=2.4;ev('match',{f:G.foe})}
  G.start=match;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  function finish(won){let n=0;if(won){n=120+G.round*40+(G.goals[0]-G.goals[1])*20;G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1}else G.hearts--;G.phase='done';G.wait=2.8;G.res=won?'won':'lost';ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  function goal(p,side){const mine=side<0,i=mine?0:1;p.out=.001;G.goals[i]++;let n=0;if(mine){n=40+Math.round(hyp(p.vx,p.vz)*3);G.score+=n;G.stats.goals++;G.stats.fast=Math.max(G.stats.fast,hyp(p.vx,p.vz))}ev('goal',{i,n,x:p.x,z:side*L});if(G.goals[i]>=GOALS||G.gold){G.over=.7;G.winner=i;G.phase='goal';G.wait=.9;return}G.phase='goal';G.next=mine?-1:1;G.wait=1.3}
  function move(m,I,dt){const s=m.i?-1:1,top=m.i?G.foe.speed*(has('slow')?.62:1):SPEED;let wx=0,wz=0;m.cool=Math.max(0,m.cool-dt);m.hit=Math.max(0,m.hit-dt*3);
    if(I.target){const dx=I.target.x-m.x,dz=I.target.z-m.z,d=hyp(dx,dz),v=Math.min(top*1.12,d*11);if(d>.01){wx=dx/d*v;wz=dz/d*v}}else{wx=I.mx*top;wz=I.mz*top}
    if(I.dash&&!m.cool){let l=hyp(wx,wz);m.dx=l>.6?wx/l:0;m.dz=l>.6?wz/l:-s;m.dash=DASH;m.cool=COOL;ev('dash',{m})}
    const ox=m.vx,oz=m.vz;if(m.dash>0){m.dash-=dt;m.vx=m.dx*11.5;m.vz=m.dz*11.5}else{const k=1-Math.exp(-dt*(I.target?16:11));m.vx+=(wx-m.vx)*k;m.vz+=(wz-m.vz)*k}
    const x0=m.x,z0=m.z;m.x=clamp(m.x+m.vx*dt,-W+m.r,W-m.r);const a=s>0?m.r*.55:-L+m.r,b=s>0?L-m.r:-m.r*.55;m.z=clamp(m.z+m.vz*dt,a,b);
    for(const q of G.springs){const dx=m.x-q.x,dz=m.z-q.z,d=hyp(dx,dz),r=m.r+q.r;if(d<r&&d>.001){m.x+=dx/d*(r-d);m.z+=dz/d*(r-d)}}m.vx=(m.x-x0)/dt;m.vz=(m.z-z0)/dt;const k=1-Math.exp(-dt*9);m.ax+=((m.vx-ox)*6-m.ax)*k;m.az+=((m.vz-oz)*6-m.az)*k}
  function touch(p,m){const dx=p.x-m.x,dz=p.z-m.z,d=hyp(dx,dz)||.001,r=m.r+PUCK;if(d>=r)return;const nx=dx/d,nz=dz/d;p.x=m.x+nx*r;p.z=m.z+nz*r;const v=(p.vx-m.vx)*nx+(p.vz-m.vz)*nz;if(v<0){const boost=m.dash>0?1.12:1,j=-v*(1+.82*boost);p.vx+=nx*j;p.vz+=nz*j;if(m.dash>0&&!m.i&&has('rocket')){p.vx*=1.4;p.vz*=1.4}p.last=m.i;p.idle=0;m.hit=1;if(-v>.8)ev('hit',{m,p,v:-v,dash:m.dash>0});if(!m.i&&p.z>L*.55&&v<-5&&G.t-(m.saved||-9)>.8){G.stats.saves++;m.saved=G.t}}}
  function slide(p,dt){const sp=hyp(p.vx,p.vz),max=has('rocket')&&p.last===0?17:13.5;if(sp>max){p.vx*=max/sp;p.vz*=max/sp}const f=Math.exp(-dt*.28);p.vx*=f;p.vz*=f;p.x+=p.vx*dt;p.z+=p.vz*dt;p.spin+=dt*(1+sp*.5);p.idle+=dt;p.slow=sp<1.4&&!p.free?(p.slow||0)+dt:0;
    if(Math.abs(p.x)>W-PUCK){p.x=Math.sign(p.x)*(W-PUCK);if(p.vx*p.x>0){p.vx*=-.92;if(Math.abs(p.vx)>.7)ev('bank',{p,v:Math.abs(p.vx)})}}
    for(const q of G.springs){const dx=p.x-q.x,dz=p.z-q.z,d=hyp(dx,dz)||.001,r=PUCK+q.r;if(d<r){const nx=dx/d,nz=dz/d;p.x=q.x+nx*r;p.z=q.z+nz*r;const v=p.vx*nx+p.vz*nz;if(v<0){p.vx-=nx*v*2;p.vz-=nz*v*2;p.vx+=nx*2.4;p.vz+=nz*2.4;q.hit=1;ev('spring',{q})}}}
    const s=Math.sign(p.z),w=s<0?G.wide():GOAL;if(Math.abs(p.z)>L-PUCK){if(Math.abs(p.x)<w-PUCK*.45){if(s>0&&G.guard&&p.vz>0){G.guard=false;p.vz=-Math.max(6,p.vz);p.vx=(R()-.5)*4;ev('guard',{p});return}if(Math.abs(p.z)>L+PUCK)return goal(p,s)}else{p.z=s*(L-PUCK);if(p.vz*s>0){p.vz*=-.92;if(Math.abs(p.vz)>.7)ev('bank',{p,v:Math.abs(p.vz)})}}}
    if(p.idle>5||p.slow>3.5||Math.abs(p.z)>L-PUCK&&Math.abs(p.z)<L+PUCK&&p.idle>2){Object.assign(p,put(p.z>0?1:-1));p.x=(R()-.5)*1.4;p.vz=0;p.idle=p.slow=0;ev('again',{p})}}
  G.step=(dt,I={})=>{G.t+=dt;for(const q of G.springs){q.hit=Math.max(0,q.hit-dt*4);if(q.go)q.x=Math.sin(G.t*1.1)*q.go}
    if(G.phase==='intro'){G.wait-=dt;if(G.wait<=0){G.phase='play';ev('go')}return}
    if(G.phase==='pick'||G.phase==='over')return;
    const still={mx:0,mz:0,dash:false},on=G.phase==='play';
    if(on||G.phase==='goal'){move(G.men[0],on?{mx:I.mx||0,mz:I.mz||0,target:I.target,dash:!!(I.hit&&I.hit.act)}:still,dt);move(G.men[1],on?brain(G,G.men[1],-1,G.foe,R):still,dt)}else for(const m of G.men){m.vx*=.9;m.vz*=.9;m.ax*=.9;m.az*=.9}
    for(const p of G.pucks)if(p.out){p.out+=dt;p.z+=Math.sign(p.z)*dt*2}
    if(on){for(let i=0;i<2;i++)for(const p of G.pucks){if(p.out)continue;slide(p,dt/2);if(G.phase!=='play')return;for(const m of G.men)touch(p,m);p.x=clamp(p.x,-W+PUCK,W-PUCK);if(Math.abs(p.x)>GOAL*1.35)p.z=clamp(p.z,-L+PUCK,L-PUCK);for(const m of G.men){const dx=m.x-p.x,dz=m.z-p.z,d=hyp(dx,dz)||.001,r=m.r+PUCK;/* squeezed against the edge: the disc gives way */if(d<r-.004){m.x=clamp(p.x+dx/d*r,-W+m.r,W-m.r);m.z=clamp(p.z+dz/d*r,m.i?-L+m.r:m.r*.55,m.i?-m.r*.55:L-m.r);m.vx*=.5;m.vz*=.5}}}
      if(G.pucks.length>1){const[a,b]=G.pucks,dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.001,r=PUCK*2;if(!a.out&&!b.out&&d<r){const nx=dx/d,nz=dz/d,k=(r-d)/2,v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;a.x-=nx*k;a.z-=nz*k;b.x+=nx*k;b.z+=nz*k;if(v<0){a.vx+=nx*v;a.vz+=nz*v;b.vx-=nx*v;b.vz-=nz*v}}}
      if(!G.gold){G.left-=dt;if(G.left<=0){G.left=0;if(G.goals[0]!==G.goals[1]){ev('time');finish(G.goals[0]>G.goals[1])}else{G.gold=true;G.pucks.push({...put(R()<.5?1:-1,1),x:0,z:0,vx:(R()-.5)*3});ev('gold')}}}return}
    G.wait-=dt;if(G.phase==='goal'){if(G.wait<=0){if(G.over){G.over=0;finish(G.winner===0)}else{drop(G.next);G.phase='play';ev('drop')}}return}
    if(G.wait<=0){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else match()}};
  return G}
export const SKILL={first:{see:.42,err:.5,hit:.25,go:.7},beginner:{see:.3,err:.34,hit:.45,go:.82},middle:{see:.2,err:.2,hit:.7,go:.95},good:{see:.13,err:.1,hit:.95,go:1}};
export function bot(k,R=Math.random){return G=>{const r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play')return r;const b=brain(G,G.men[0],1,k,R);r.mx=b.mx*k.go;r.mz=b.mz*k.go;if(b.dash&&!G.men[0].cool)r.hit.act=1;return r}}
