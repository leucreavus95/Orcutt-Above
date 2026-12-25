/* The rules of Conga Line: no picture, no sound, steps of 1/60 second. x runs right, z runs toward the viewer, in units of about 2 feet.
   Everybody leads a line of dancers through the school. Who runs into somebody else's line loses the whole line; who runs through their own line loses everybody behind that spot. */
export const DAY=240,W=22,H=15.5,GAP=.7,R=.34,SONGS=4,LIVES=3,LOOKS=8,FINAL=40;
export const POWERS={skates:{n:'Roller Skates',d:'Full speed, and nobody gets lost',s:7},ghost:{n:'Ghost Sheet',d:'Dance right through other lines',s:7},disco:{n:'Disco Ball',d:'Dancers nearby come to you',s:9}};
export const NAMES=['You','Mia','Leo','Ava','Max','Zoe'];
// the school: low walls with wide doors around a hallway cross, and what stands in the four rooms. Boxes: middle x, z, half width, half depth
const wall=(x,z,w,d)=>({x,z,w,d,k:'wall'});
export const BOXES=[...[-1,1].flatMap(a=>[...[-1,1].flatMap(b=>[wall(a*5.9,b*3.1,2.9,.15),wall(a*18.6,b*3.1,3.4,.15),wall(a*3.1,b*4.9,.15,1.65),wall(a*3.1,b*13.5,.15,2)])]),
  ...[[8.6,-11.4],[8.6,-6.9],[16.4,-11.4],[16.4,-6.9]].map(([x,z])=>({x,z,w:2,d:.75,k:'table'})),
  ...[[-17,6.4],[-9,6.4],[-17,12.2],[-9,12.2]].map(([x,z])=>({x,z,w:2,d:.36,k:'shelf'})),
  {x:-12.6,z:-9.3,w:1.1,d:.6,k:'vault'}];
export const ROUND=[{x:12.6,z:9.3,r:1.75,k:'fountain'},{x:6.6,z:6.6,r:.75,k:'planter'},{x:18.6,z:6.6,r:.75,k:'planter'},{x:6.6,z:12.4,r:.75,k:'planter'},{x:18.6,z:12.4,r:.75,k:'planter'},{x:-13,z:9.3,r:.95,k:'desk'}];
const TAU=Math.PI*2,turn=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// pushes a round body out of walls and furniture; true if something was in the way
export function push(p,r=R){let hit=false;if(Math.abs(p.x)>W-r){p.x=Math.sign(p.x)*(W-r);hit=true}if(Math.abs(p.z)>H-r){p.z=Math.sign(p.z)*(H-r);hit=true}
  for(const b of BOXES){const dx=p.x-b.x,dz=p.z-b.z,a=b.w+r-Math.abs(dx),c=b.d+r-Math.abs(dz);if(a>0&&c>0){hit=true;if(a<c)p.x+=a*(dx<0?-1:1);else p.z+=c*(dz<0?-1:1)}}
  for(const o of ROUND){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01,m=o.r+r-d;if(m>0){hit=true;p.x+=dx/d*m;p.z+=dz/d*m}}return hit}
const free=(x,z,r)=>{const p={x,z};return!push(p,r)};
export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:DAY,song:0,score:0,lives:LIVES,events:[],loose:[],lines:[],drops:[],pow:{skates:0,ghost:0,disco:0},best:0,got:0,busts:0,falls:0,won:false},say=(k,o={})=>G.events.push({k,...o});let id=0,nextDrop=9;
  const v0=()=>4.3+G.song*.28;
  const spot=(far=0,r=.6)=>{let b=null;for(let i=0;i<60;i++){const x=(rnd()*2-1)*(W-1.2),z=(rnd()*2-1)*(H-1.2);if(!free(x,z,r))continue;let d=99;for(const l of G.lines)if(!l.out){d=Math.min(d,Math.hypot(l.x-x,l.z-z));for(const q of l.men)d=Math.min(d,Math.hypot(q.x-x,q.z-z))}if(!b||d>b.d)b={x,z,d};if(d>=far)return b}return b};
  const dancer=(x,z,o={})=>({id:id++,look:Math.floor(rnd()*LOOKS),x,z,yaw:rnd()*TAU,gold:false,age:0,vx:0,vz:0,...o});
  const more=()=>{const p=spot(1.2);G.loose.push(dancer(p.x,p.z,{gold:rnd()<(G.left<FINAL?.4:.07)}))};
  function place(l,n){const p=l.id||G.t?spot(6,.9):{x:0,z:0};Object.assign(l,{x:p.x,z:p.z,out:0,v:0,go:0,D:0,men:[],path:[],boost:false,safe:2.2,lose:0,think:0,wall:null,press:0});
    // starts toward the most open side, with the line standing behind
    let a=0,m=-1;for(let i=0;i<8;i++){const h=i*TAU/8;let d=0;while(d<6&&free(p.x+Math.sin(h)*d,p.z+Math.cos(h)*d,.5))d+=.4;if(d>m+.01){m=d;a=h}}l.yaw=l.want=a;
    // the first ones come up from behind, one after another
    l.path=[{x:p.x,z:p.z,d:0}];for(let i=0;i<n;i++)l.men.push(dancer(p.x,p.z,{s:0,yaw:a,join:1}))}
  const line=i=>{const l={id:i,look:i%LOOKS,skill:0,out:1,men:[],path:[]};G.lines.push(l);place(l,i?3+Math.floor(rnd()*3):3);return l};
  G.me=line(0);
  function song(n){G.song=n;while(G.lines.length<[3,4,4,5][n])line(G.lines.length);G.lines.forEach(l=>{l.skill=.3+n*.15+l.id*.03});if(n){const h=G.lives<LIVES;if(h)G.lives++;say('song',{n,h})}}
  song(0);for(let i=0;i<20;i++)more();
  // where everybody in a line is: on the way their leader went, one behind the other
  function follow(l,dt,v){const P=l.path;let want=0,i=P.length-1;const slide=Math.max(2.4,v*.62)*dt;l.men.forEach((q,k)=>{want+=GAP;if(q.s<want)q.s=Math.min(want,q.s+slide);const at=l.D-q.s;while(i>0&&P[i].d>at)i--;const a=P[i],b=P[i+1]||{x:l.x,z:l.z,d:l.D},u=b.d>a.d?clamp((at-a.d)/(b.d-a.d),0,1):0;let x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
      if(q.join<1){q.join=Math.min(1,q.join+dt*3);const e=q.join*q.join*(3-2*q.join);x=q.jx+(x-q.jx)*e;z=q.jz+(z-q.jz)*e}
      const mx=x-q.x,mz=z-q.z;q.v=Math.hypot(mx,mz)/dt;if(q.v>.6)q.yaw+=turn(q.yaw,Math.atan2(mx,mz))*Math.min(1,dt*14);q.x=x;q.z=z});
    const end=l.D-want-2;while(P.length>2&&P[1].d<end)P.shift()}
  function release(l,from,wild=2.6){const go=l.men.splice(from);for(const q of go){const a=rnd()*TAU,f=wild*(.4+rnd()*.6);G.loose.push({...q,vx:Math.sin(a)*f,vz:Math.cos(a)*f,age:0,wait:.7,join:1})}return go.length}
  function bust(l,by){const n=release(l,0);l.out=l.id?3.5+rnd()*2:2;l.boost=false;say('bust',{l,by,n});
    if(!l.id){G.falls++;G.lives--;for(const k in G.pow)G.pow[k]=0;if(G.lives<=0){G.phase='wait';G.wait=1.6}}else if(by&&!by.id){G.busts++;G.score+=100+n*5}}
  // a wall never stops the student's line: the leader runs on beside it at full speed. Bumping into it knocks dancers off the end, and so does pushing on
  const BUMP=3;
  function along(l,ox,oz,nx,nz,far,I,dt){const n=Math.hypot(nx,nz)||1;nx/=n;nz/=n;const w=l.wall,old=w&&w.t>0,sx=Math.sin(l.yaw),sz=Math.cos(l.yaw),i=Math.hypot(I.x,I.z),into=i>.3?-(I.x*nx+I.z*nz)/i:0,head=-(sx*nx+sz*nz);let tx=-nz,tz=nx,k=old?w.tx*tx+w.tz*tz:0;
    if(Math.abs(k)<.3)k=i>.3&&Math.abs(I.x*tx+I.z*tz)>.2?I.x*tx+I.z*tz:sx*tx+sz*tz;if(Math.abs(k)<.15)k=-(l.x*tx+l.z*tz)||1;if(k<0){tx=-tx;tz=-tz}
    const go=()=>{l.x=ox+tx*far;l.z=oz+tz*far;push(l);return Math.hypot(l.x-ox,l.z-oz)>far*.5};if(!go()){
      // a corner: on along the other wall, or back
      const X=[[nx,nz],[-tx,-tz]];for(const[a,b]of X){tx=a;tz=b;if(go())break}}
    if(!old&&head>.55){bump(l,BUMP);l.press=0}else if(into>.5){if((l.press=(l.press||0)+dt)>.5){l.press=0;bump(l,1)}}
    l.wall={x:nx,z:nz,tx,tz,t:.25};const a=Math.atan2(tx,tz);if(i<.3)l.want=a;l.yaw+=clamp(turn(l.yaw,a),-dt*14,dt*14)}
  const bump=(l,k)=>{const n=Math.min(k,l.men.length);if(n)release(l,l.men.length-n,1.4);say('bump',{x:l.x,z:l.z,n,hard:k>1})};
  // rivals look ahead in several directions and take the one that is open and has dancers. skill: how far they see and how seldom they slip
  function brain(l,k=l.skill){if(l.think>0)return;l.think=.11+(1-k)*.2;const see=2.6+k*3,near=[];for(const o of G.lines)if(o!==l&&!o.out)for(const q of[o,...o.men])if(Math.hypot(q.x-l.x,q.z-l.z)<see+1)near.push(q);
    let food=null,fd=1e9;if(!l.id||l.men.length<10+G.song*2)for(const q of G.loose){const d=Math.hypot(q.x-l.x,q.z-l.z),a=Math.abs(turn(l.yaw,Math.atan2(q.x-l.x,q.z-l.z))),c=d+a*1.3-(q.gold?3:0);if(c<fd&&d>.2){fd=c;food=q}}
    if(l.id&&k>.6&&!G.me.out&&l.men.length>5){const m=G.me,ax=m.x+Math.sin(m.yaw)*3.2,az=m.z+Math.cos(m.yaw)*3.2,d=Math.hypot(ax-l.x,az-l.z);if(d<5&&d>1&&rnd()<k*.5)food={x:ax,z:az}}
    const to=food?Math.atan2(food.x-l.x,food.z-l.z):l.yaw;let b=null;const blind=rnd()<(1-k)*.13;
    for(let i=-7;i<=7;i++){const h=l.yaw+i*.3,sx=Math.sin(h),sz=Math.cos(h);let d=0;while(d<see&&free(l.x+sx*d,l.z+sz*d,.42))d+=.45;let c=Math.min(d,see)*1.1;if(!blind)for(const q of near){const ax=q.x-l.x,az=q.z-l.z,f=ax*sx+az*sz,s=Math.abs(ax*sz-az*sx);if(f>-.2&&f<see&&s<.95)c=Math.min(c,(f-.6)*1.1)}
      if(l.men.length>7)for(let j=7;j<l.men.length;j++){const q=l.men[j],ax=q.x-l.x,az=q.z-l.z,f=ax*sx+az*sz,s=Math.abs(ax*sz-az*sx);if(f>0&&f<see*.7&&s<.7)c=Math.min(c,f*1.2+.4)}
      c-=Math.abs(turn(h,to))*1.25+Math.abs(i)*.03;if(!b||c>b.c)b={c,h}}
    l.want=b.h}
  G.brain=brain;
  // ix, iz: where the player wants to go; boost: hurry, and lose somebody at the end of the line every now and then
  G.step=(dt,I={x:0,z:0,boost:false})=>{if(G.phase==='over')return;G.t+=dt;if(G.phase==='wait'){if((G.wait-=dt)<=0){G.phase='over';say('over')}for(const q of G.loose)drift(q,dt);return}
    const was=G.left;G.left-=dt;if(was>FINAL&&G.left<=FINAL)say('final');if(was>10&&G.left<=10)say('hurry');const n=Math.min(SONGS-1,Math.floor((DAY-G.left)/(DAY/SONGS)));if(n!==G.song)song(n);
    if(G.left<=0){G.left=0;const top=Math.max(...G.lines.slice(1).map(l=>l.out?0:l.men.length)),m=G.me.men.length;G.bonus=m*20+(m>top?300:0);G.won=m>top;G.score+=G.bonus;G.phase='wait';G.wait=2.6;say('end',{n:m,won:G.won});return}
    for(const k in G.pow)if(G.pow[k]>0&&(G.pow[k]-=dt)<=0){G.pow[k]=0;if(k==='ghost')G.me.safe=Math.max(G.me.safe,.6);say('spent',{p:k})}
    for(const l of G.lines){if(l.out>0){if((l.out-=dt)<=0){l.out=0;place(l,l.id?3+G.song*2:3);say('back',{l})}continue}
      l.safe=Math.max(0,l.safe-dt);l.think-=dt;const me=!l.id;if(me){if(Math.hypot(I.x,I.z)>.3)l.want=Math.atan2(I.x,I.z)}else brain(l);
      const skate=me&&G.pow.skates>0;l.boost=me&&(skate||I.boost&&l.men.length>2);if(l.boost&&!skate){if((l.lose+=dt)>.55){l.lose=0;release(l,l.men.length-1,1);say('lost')}}
      const top=v0()*(me?1.06:.92+l.skill*.08)*(l.boost?1.55:1);l.v+=(top-l.v)*Math.min(1,dt*(l.go?6:3));l.go=1;let d=turn(l.yaw,l.want);const w=l.wall;
      // who turns back beside a wall turns away from it
      if(w&&w.t>0&&(w.t-=dt)>0&&Math.abs(d)>1.7){const o=turn(l.yaw,Math.atan2(w.x,w.z));if(o*d<0)d=o<0?-3:3}
      l.yaw+=clamp(d,-dt*5.2,dt*5.2);const ox=l.x,oz=l.z;l.x+=Math.sin(l.yaw)*l.v*dt;l.z+=Math.cos(l.yaw)*l.v*dt;const wx=l.x,wz=l.z,hit=push(l);if(me&&hit)along(l,ox,oz,l.x-wx,l.z-wz,l.v*dt,I,dt);const m=Math.hypot(l.x-ox,l.z-oz);l.D+=m;l.pace=m/dt;
      // along a wall the leader turns the way they slide
      if(me){if(!hit)l.press=0}else if(hit&&m>dt*.6){const a=Math.atan2(l.x-ox,l.z-oz);l.want=a;l.yaw+=turn(l.yaw,a)*Math.min(1,dt*9)}else if(hit){l.want=l.yaw+(turn(l.yaw,Math.atan2(-l.x,-l.z))<0?-1.7:1.7)}
      const e=l.path[l.path.length-1];if(l.D-e.d>.14)l.path.push({x:l.x,z:l.z,d:l.D});follow(l,dt,l.pace);
      // somebody to take along: they step in right behind the leader, everybody else falls back one place
      for(let i=G.loose.length;i--;){const q=G.loose[i];if(q.wait>0||Math.hypot(q.x-l.x,q.z-l.z)>.85)continue;G.loose.splice(i,1);l.men.unshift({...q,jx:q.x,jz:q.z,join:0,s:GAP});if(me){G.got++;G.score+=q.gold?50:10;G.best=Math.max(G.best,l.men.length);say('join',{x:q.x,z:q.z,gold:q.gold,n:l.men.length})}}
      // the other lines never get longer than a student can still get around
      if(!me&&l.men.length>13+G.song*2)release(l,l.men.length-1,1);
      if(me)for(let i=G.drops.length;i--;){const p=G.drops[i];if(Math.hypot(p.x-l.x,p.z-l.z)<.95){G.drops.splice(i,1);G.pow[p.k]=POWERS[p.k].s;say('power',{p:p.k,x:p.x,z:p.z})}}
      // through the own line: who is behind that spot stays there
      if(!(me&&G.pow.ghost>0))for(let i=6;i<l.men.length;i++){const q=l.men[i];if(q.join>=1&&q.s>GAP*5&&Math.hypot(q.x-l.x,q.z-l.z)<.5){const n=release(l,i,1.6);say('cut',{l,n,x:l.x,z:l.z});break}}}
    // into somebody else's line
    const hits=[];for(const l of G.lines){if(l.out||l.safe>0||!l.id&&G.pow.ghost>0)continue;for(const o of G.lines){if(o===l||o.out||o.safe>0||!o.id&&G.pow.ghost>0)continue;if(o.men.some(q=>q.join>=1&&Math.hypot(q.x-l.x,q.z-l.z)<.62)){hits.push([l,o]);break}
        // head to head: the shorter line gives way
        if(Math.hypot(o.x-l.x,o.z-l.z)<.7&&(l.men.length<o.men.length||l.men.length===o.men.length&&l.id>o.id)){hits.push([l,o]);break}}}
    for(const[l,o]of hits)if(!l.out)bust(l,o);if(G.phase!=='play')return;
    for(const q of G.loose)drift(q,dt);apart();
    if(G.loose.length<20&&(G.fresh=(G.fresh||0)+dt)>.7){G.fresh=0;more()}while(G.loose.length>70)G.loose.shift();
    if((nextDrop-=dt)<=0){nextDrop=13+rnd()*5;if(G.drops.length<2){const p=spot(2,.8),l=Object.keys(POWERS).filter(k=>!G.drops.some(d=>d.k===k));G.drops.push({id:id++,k:l[Math.floor(rnd()*l.length)],x:p.x,z:p.z});say('drop')}}};
  // nobody stands inside somebody else
  function apart(){const L=G.loose;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>.72||Math.abs(dz)>.72)continue;const d=Math.hypot(dx,dz)||.01,m=(.72-d)*.06;if(m<=0)continue;a.x-=dx/d*m;a.z-=dz/d*m;b.x+=dx/d*m;b.z+=dz/d*m;push(a,.3);push(b,.3)}}
  function drift(q,dt){q.age+=dt;if(q.wait>0)q.wait-=dt;const m=G.me;q.v=0;if(G.pow.disco>0&&!m.out&&G.phase==='play'&&!(q.wait>0)){const dx=m.x-q.x,dz=m.z-q.z,d=Math.hypot(dx,dz);if(d<5&&d>.1){const v=5.6;q.x+=dx/d*v*dt;q.z+=dz/d*v*dt;q.v=v;q.yaw+=turn(q.yaw,Math.atan2(dx,dz))*Math.min(1,dt*10);push(q,.3);return}}
    if(q.vx||q.vz){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vx*=1-4*dt;q.vz*=1-4*dt;q.v=Math.hypot(q.vx,q.vz);if(q.v<.15)q.vx=q.vz=q.v=0;else q.yaw+=turn(q.yaw,Math.atan2(q.vx,q.vz))*Math.min(1,dt*8);push(q,.3)}}
  return G}

/* ---------- players for the tests: they steer with the rivals' eyes, but see less or more ---------- */
export const SKILL={first:{k:-.6,lag:.5,rush:0},beginner:{k:-.1,lag:.32,rush:.1},middle:{k:.45,lag:.18,rush:.25},good:{k:1,lag:.06,rush:.4}};
export function player(s,rnd=Math.random){let t=0,rush=0,I={x:0,z:0,boost:false};return(G,dt)=>{const m=G.me;t-=dt;rush-=dt;if(m.out||G.phase!=='play')return I;if(t<=0){t=s.lag*(.6+rnd()*.8);const w=m.want;m.think=0;G.brain(m,s.k);I={x:Math.sin(m.want),z:Math.cos(m.want),boost:false};m.want=w;if(s.k>=.45){const p=G.drops.slice().sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0];if(p&&Math.hypot(p.x-m.x,p.z-m.z)<3)I={x:p.x-m.x,z:p.z-m.z}}if(rnd()<s.rush*.04)rush=.8}I.boost=rush>0&&m.men.length>8;return I}}
export function play(s,seed){let q=seed*7919+13;const rnd=()=>((q=(q*16807)%2147483647)/2147483647),G=newGame(rnd),P=player(s,rnd);while(G.phase!=='over'&&G.t<400)G.step(1/60,P(G,1/60));return G}
