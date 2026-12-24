/* The rules of Book Stack, without any picture: books slide in, the student jumps, and a book stops where the student lands on it.
   What does not lie on the book below is cut off. A book that reaches the student's shoes, or that flies by, costs a heart.
   Places are counted from the middle of the tower; y is the height above the ground. */
export const H=.6,WIDE=2.7,FAR=8.5,G=32,LEAP=Math.sqrt(2*G*1.35),AIR=LEAP/G+Math.sqrt(2*(1.35-H)/G),SHOE=.3,LEAST=.62,MOON=150;
export const ZONES=[{at:0,n:'The school yard'},{at:12,n:'Over the roofs'},{at:26,n:'In the clouds'},{at:44,n:'The evening sky'},{at:64,n:'Near the stars'},{at:105,n:'Almost at the moon'}];
const mix=(a,b,t)=>a+(b-a)*t;
export const speedAt=n=>4.6+Math.min(n,70)*.05+Math.max(0,n-70)*.012,closeAt=n=>mix(.24,.15,Math.min(1,n/45));     // how fast books come in, and how near the middle is perfect
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'ride',score:0,hearts:4,n:0,streak:0,longest:0,perfects:0,zone:0,events:[],teach,tower:[],cut:[],slow:0,wait:false,t:0,rest:.7,mover:null,
    me:{x:0,z:0,y:0,vy:0,air:false,hurt:0,dir:[0,1]}};
  const say=(k,o={})=>g.events.push({k,...o}),T=()=>g.tower[g.tower.length-1];
  g.tower.push({x:0,z:0,w:WIDE,d:WIDE,c:0,kind:'book',n:0});
  g.base=()=>g.tower.length*H;
  function next(){const n=g.n,t=T(),axis=n%2?'z':'x',dir=n>9&&rnd()<.35?-1:1;let kind='book',item=null;const r=rnd();
    if(n>5&&n%7===0)kind='gold';else if(n>11&&r<.22)kind='stop';else if(n>18&&r<.4)kind='quick';
    if(n>4&&n%9===7)item=g.hearts<4?'heart':rnd()<.5?'wide':'slow';
    const v=speedAt(n)*(kind==='quick'?1.3:1)*(g.slow>0?.8:1);
    g.mover={axis,dir,p:-dir*FAR,v,w:t.w,d:t.d,x:t.x,z:t.z,kind,item,c:1+Math.floor(rnd()*6),stop:kind==='stop'?.45+rnd()*.5:0,age:0};if(g.slow>0)g.slow--;say('comes',{m:g.mover})}
  const lose=why=>{g.hearts--;g.streak=0;g.me.hurt=1.15;say('hurt',{why,m:g.mover});g.mover=null;g.rest=1.25;if(g.hearts<=0){g.phase='over';say('over')}};
  function place(){const m=g.mover,t=T(),x=m.axis==='x',size=x?t.w:t.d,off=Math.abs(m.p),over=size-off,b={x:t.x,z:t.z,w:t.w,d:t.d,c:m.c,kind:m.kind,n:g.n+1};let p=10,perfect=off<=closeAt(g.n);
    if(perfect){g.streak++;g.perfects++;g.longest=Math.max(g.longest,g.streak);p+=Math.min(g.streak,8)*5;if(g.streak>=3){b.w=Math.min(WIDE,b.w+.3);b.d=Math.min(WIDE,b.d+.3)}}
    else{g.streak=0;const s=Math.sign(m.p);if(x){b.w=over;b.x=t.x+m.p/2;g.cut.push({x:t.x+s*(size/2+off/2),z:t.z,w:off,d:t.d,y:g.base(),vx:s*1.6,vz:0,vy:0,r:0,c:m.c,kind:m.kind})}else{b.d=over;b.z=t.z+m.p/2;g.cut.push({x:t.x,z:t.z+s*(size/2+off/2),w:t.w,d:off,y:g.base(),vx:0,vz:s*1.6,vy:0,r:0,c:m.c,kind:m.kind})}}
    if(m.kind==='gold')p*=3;if(m.kind==='quick'||m.kind==='stop')p+=10;
    if(m.item==='heart'){g.hearts=Math.min(4,g.hearts+1)}else if(m.item==='wide'){b.w=Math.min(WIDE,b.w+.8);b.d=Math.min(WIDE,b.d+.8)}else if(m.item==='slow')g.slow=6;
    g.tower.push(b);if(!perfect||g.me.x!==b.x||g.me.z!==b.z)g.me.skip={x:g.me.x,z:g.me.z,t:0};g.n++;g.score+=p;g.mover=null;g.rest=.22;say('land',{n:g.n,perfect,p,streak:g.streak,off,kind:m.kind,item:m.item,b});
    if(Math.min(b.w,b.d)<LEAST){b.w=Math.max(b.w,1.5);b.d=Math.max(b.d,1.5);g.hearts--;g.me.hurt=1;g.rest=1.2;say('thin');if(g.hearts<=0){g.phase='over';say('over')}}
    if(g.phase==='run'&&g.n>=MOON){g.phase='over';g.won=true;g.score+=500+g.hearts*100;say('won');say('over');return}
    const z=ZONES.findLastIndex(q=>g.n>=q.at);if(z>g.zone){g.zone=z;g.score+=50;say('zone',{z})}}
  g.step=(dt,I)=>{g.t+=dt;const me=g.me;
    for(let i=g.cut.length;i--;){const c=g.cut[i];c.vy-=16*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.r+=dt*1.6;if(c.y<g.base()-26)g.cut.splice(i,1)}
    if(g.phase==='over')return;
    const t=T();me.lift=0;if(me.skip){const s=me.skip;s.t=Math.min(1,s.t+dt/.26);me.x=mix(s.x,t.x,s.t);me.z=mix(s.z,t.z,s.t);if(!me.air)me.lift=Math.sin(s.t*Math.PI)*.2;if(s.t>=1)me.skip=null}
    if(me.hurt>0){me.hurt-=dt}
    const m=g.mover;if(!m){if((g.rest-=dt)<=0&&!me.air)next()}
    else{m.age+=dt;const ahead=-m.p*m.dir;     // how far the middle still has to go
      const ideal=m.v*AIR;g.wait=g.teach&&g.n<2&&!me.air&&ahead<=ideal+.03;
      if(!g.wait){if(m.stop>0&&ahead<4.6){m.stop-=dt;m.shake=true;if(m.stop<=0)say('dash',{m})}else m.p+=m.dir*m.v*dt}
      const half=(m.axis==='x'?m.w:m.d)/2,now=-m.p*m.dir;
      if(!me.air&&me.hurt<=0&&now>0&&now-half<SHOE)return lose('bump');
      if(now<-FAR*.8)g.mover=null,g.rest=.3}
    if(I.tap&&!me.air&&me.hurt<=0&&(!g.teach||g.n>1||g.wait||!m)){me.air=true;me.vy=LEAP;me.y=0;say('jump')}
    if(me.air){me.vy-=G*dt;me.y+=me.vy*dt;const m=g.mover;
      if(m&&me.vy<0&&me.y<=H){const half=(m.axis==='x'?m.w:m.d)/2;if(Math.abs(m.p)<half){me.air=false;me.y=0;return place()}}
      if(me.y<=0){me.y=0;me.air=false;say('back');if(m&&-m.p*m.dir<0)return lose('miss')}}};
  return g}
