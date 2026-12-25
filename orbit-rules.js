/* The rules of Planet Hop, without any picture: the student runs around a tiny planet and leaps straight away from its middle with a press. Meet the next planet to land on it.
   x goes right and y goes up, in metres. In the air the middle of the student counts, HALF above the feet. */
export const PLACES=[{n:'Playground planets',who:'Zip'},{n:'Snack planets',who:'Bloop'},{n:'Beach planets',who:'Momo'},{n:'Ice planets',who:'Pip'},{n:'Star party',who:'Queen Zaza'}],PER=13,LAST=PLACES.length*PER,HALF=.62,LEAP=5.4,BACK=1.05;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,PI=Math.PI;
// where a planet is now: some of the later ones drift from side to side
export const planetAt=(q,t)=>({x:q.x+(q.go?Math.sin(t*q.go.v+q.go.p)*q.go.r:0),y:q.y});
// the small moon that circles a planet, .34 thick
export const moonAt=(q,t)=>{const c=planetAt(q,t),a=q.moon.p+q.moon.v*t;return{x:c.x+Math.cos(a)*(q.r+1.75),y:c.y+Math.sin(a)*(q.r+1.75)}};
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'run',score:0,hearts:5,place:0,at:0,a:PI/2+1,dir:-1,p:{x:0,y:0},v:{x:0,y:0},t:0,T:0,laps:0,fuse:99,row:0,longest:0,perfect:0,stars:0,hops:0,saved:0,planets:[],gems:[],events:[],teach},say=(k,o={})=>g.events.push({k,...o});
  let x=0,y=0,side=rnd()<.5?-1:1;for(let i=0;i<=LAST;i++){const k=i/LAST,place=Math.min(4,Math.floor(Math.max(0,i-1)/PER)),last=i>0&&i%PER===0,r=last?1.75:mix(1.75,1.2,k)+rnd()*.3-.1;
    if(i){const b=g.planets[i-1],D=b.r+r+HALF*2+mix(1.1,1.8,k)+rnd()*.6;let q=side*(.18+rnd()*.5);if(Math.abs(b.x+Math.sin(q)*D)>2.5)q=-q;side=rnd()<.7?-Math.sign(q):Math.sign(q);x=clamp(b.x+Math.sin(q)*D,-2.7,2.7);y=b.y+Math.sqrt(D*D-(x-b.x)**2)}
    g.planets.push({i,x,y,r,place,last,kind:Math.floor(rnd()*2),turn:rnd()*6,go:!last&&place>1&&rnd()<.35?{r:.4+rnd()*.35,v:1+rnd()*.5,p:rnd()*6}:null,moon:!last&&place>0&&i>PER+2&&rnd()<.2+place*.07?{p:rnd()*6,v:(rnd()<.5?-1:1)*(1.1+rnd()*.7)}:null});
    if(i>1&&rnd()<.7){const b=g.planets[i-1],q=g.planets[i],w=(rnd()-.5)*1.3,dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy),f=(b.r+HALF*2+.35)/d;g.gems.push({i,x:b.x+dx*f-dy/d*w,y:b.y+dy*f+dx/d*w})}}
  g.speed=()=>mix(2.5,4.55,g.at/LAST)*(g.teach&&g.at<2?.85:1);g.spot=(q,a,h=HALF)=>{const c=planetAt(q,g.t);return{x:c.x+Math.cos(a)*(q.r+h),y:c.y+Math.sin(a)*(q.r+h)}};g.hot=()=>g.row>=3;
  // the angle at which a leap goes straight to the next planet
  g.aim=()=>{const a=planetAt(g.planets[g.at],g.t),q=g.planets[g.at+1];if(!q)return PI/2;const b=planetAt(q,g.t);return Math.atan2(b.y-a.y,b.x-a.x)};
  const burn=()=>g.at<2?99:mix(8.5,4.3,g.at/LAST);g.burn=burn();
  function hurt(why){g.hearts--;g.row=0;say('miss',{why});if(g.hearts<=0){g.phase='over';g.T=0;say('over')}}
  function lift(to){g.mode='back';g.T=0;g.to=to;g.from={...g.p}}
  function land(q,how){const c=planetAt(q,g.t),jump=q.i-g.at;g.at=q.i;g.a=Math.atan2(g.p.y-c.y,g.p.x-c.x);g.mode='run';g.T=0;g.laps=0;g.fuse=g.burn=burn();
    // run the short way round to the next leap, or sometimes the long way
    const n=g.planets[q.i+1];if(n){const w=Math.atan2(n.y-c.y,n.x-c.x)-g.a,short=Math.sign(Math.atan2(Math.sin(w),Math.cos(w)))||1;g.dir=rnd()<.6?short:-short}
    if(how!=='back'){g.hops+=jump;const ok=how<.34;g.row=ok?g.row+1:0;g.longest=Math.max(g.longest,g.row);if(ok)g.perfect++;const n2=(ok?15+5*Math.min(6,g.row):10)+(jump>1?30:0);g.score+=n2;say('land',{ok,n:n2,row:g.row,far:jump>1,i:q.i})}
    const seen=Math.floor(q.i/PER);while(g.saved<seen){g.saved++;g.score+=100;const heart=g.hearts<5&&g.saved<5;if(heart)g.hearts++;g.place=Math.min(4,g.saved);say('saved',{m:g.saved-1,heart})}
    if(q.i===LAST&&g.phase!=='over'){g.phase='over';g.won=true;g.T=0;g.score+=500+100*g.hearts;say('won');say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;const q=g.planets[g.at];
    if(g.mode==='run'){const w=g.speed()/q.r;g.a+=g.dir*w*dt;g.laps+=w*dt/PI/2;g.p=g.spot(q,g.a);g.fuse-=dt;
      if(I.tap){g.mode='fly';g.T=0;g.v={x:Math.cos(g.a)*LEAP,y:Math.sin(g.a)*LEAP};say('leap')}
      else if(g.fuse<=0||g.at<2&&g.laps>(g.teach?5:3.5)){say('burst',{i:g.at});hurt('slow');if(g.phase!=='over')lift(g.at+1)}}
    else if(g.mode==='fly'){g.p.x+=g.v.x*dt;g.p.y+=g.v.y*dt;
      for(let i=g.at+1;i<Math.min(g.planets.length,g.at+4);i++){const n=g.planets[i],c=planetAt(n,g.t),d=Math.hypot(g.p.x-c.x,g.p.y-c.y);
        if(n.moon&&!n.hit){const m=moonAt(n,g.t);if(Math.hypot(g.p.x-m.x,g.p.y-m.y)<.62){n.hit=true;say('moon',{x:m.x,y:m.y});hurt('moon');if(g.phase!=='over')lift(g.at);return}}
        if(d<n.r+HALF){const s=Math.hypot(g.v.x,g.v.y),off=Math.abs((c.x-g.p.x)*g.v.y-(c.y-g.p.y)*g.v.x)/s/(n.r+HALF);return land(n,off)}}
      for(const s of g.gems)if(!s.got&&Math.hypot(s.x-g.p.x,s.y-g.p.y)<.72){s.got=true;g.stars++;g.score+=5;say('star',{x:s.x,y:s.y,n:g.stars})}
      if(g.T>1.1){const free=g.hops<1&&!g.free;g.free=true;if(free)say('almost');else hurt('space');if(g.phase!=='over')lift(g.at)}}
    else if(g.mode==='back'){const n=g.planets[g.to],c=planetAt(n,g.t),a=PI/2+(g.to===g.at?1.9:1.4)*(g.dir<0?1:-1),e=clamp(g.T/BACK),s=e*e*(3-2*e),z=g.spot(n,a);g.p={x:mix(g.from.x,z.x,s),y:mix(g.from.y,z.y,s)+Math.sin(e*PI)*.4};if(e>=1){g.p=z;const d=g.dir;land(n,'back');g.dir=d}}};
  g.p=g.spot(g.planets[0],g.a);return g}
