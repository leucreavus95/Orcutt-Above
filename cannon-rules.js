/* The rules of Curtain Cannon, without any picture: the student sits in a cannon that swings, spins or rides up and down; a press fires, and the student must land in the next one.
   x goes right along the stage, y up. A cannon turns around its middle (x, y); angles are in radians, 0 is right, PI/2 is up. */
export const ACTS=[{n:'The stormy sea'},{n:'The jungle'},{n:'The castle'},{n:'The moon'},{n:'The big finale'}],PER=11,LAST=ACTS.length*PER,SHOT=11.4,PULL=13,TIP=.75,WAIT=6,MOUTH=.62;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
export const actOf=i=>Math.min(ACTS.length-1,Math.floor(i/PER)),catchR=i=>mix(1.25,.88,clamp(i/40));
// where cannon c is at time t, and how it points when the student sits in it for T seconds
export const spot=(c,t)=>({x:c.x,y:c.y+(c.ride?c.ride*Math.sin(c.w2*t+c.p2):0)});
export function angle(c,T){const s=T*c.w+c.ph,a=c.k==='spin'?PI/2-s:c.k==='swing'?c.mid+c.amp*Math.sin(s):c.mid,b=clamp(T/.45),e=b*b*(3-2*b);return PI/2+(a-PI/2)*(c.k==='spin'?1:e)}
// how close a shot comes to the opening of the next cannon: negative means it lands
export function miss(g,c,to,a,t){const o=spot(c,t);let x=o.x+Math.cos(a)*TIP,y=o.y+Math.sin(a)*TIP,vx=Math.cos(a)*SHOT,vy=Math.sin(a)*SHOT,m=9;for(let i=1;i<150;i++){vy-=PULL/60;x+=vx/60;y+=vy/60;const q=spot(to,t+i/60);m=Math.min(m,Math.hypot(x-q.x,y-q.y-MOUTH));if(y<.3)break}return m-catchR(to.i)}
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'in',score:0,hearts:5,n:0,act:0,T:0,t:0,x:0,y:0,vx:0,vy:0,a:PI/2,shots:0,streak:0,longest:0,stars:0,events:[],teach,cannons:[],items:[],want:0};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd(),cs=g.cannons;let x=0,y=1.9;
  for(let i=0;i<=LAST;i++){const k=clamp(i/LAST),act=actOf(i),c={i,x,y,k:'swing',mid:PI/4,amp:.5,w:0,ph:0,ride:0,w2:0,p2:0};
    const kinds=i<3?['swing']:act===0?['swing','swing','spin']:act===1?['swing','spin','spin']:act===2?['ride','swing','ride','spin']:act===3?['swing','spin','ride','swing']:['spin','swing','ride','swing'];c.k=kinds[Math.floor(rnd()*kinds.length)];if(c.k==='ride'&&cs[i-1].k==='spin')c.k='swing';
    if(c.k==='ride'||i>PER*3&&i<LAST&&cs[i-1].k!=='spin'&&rnd()<.45){c.ride=c.k==='ride'?r(.85,1.2):r(.4,.8);c.w2=mix(1.7,2.5,k)*r(.9,1.1);c.p2=r(0,6);c.y=clamp(c.y,1.55+c.ride,5.4-c.ride)}
    c.w=c.k==='spin'?mix(1.15,2.15,k)*r(.92,1.08):mix(.95,2.5,k)*r(.9,1.1);c.amp=c.k==='swing'?mix(.5,.72,k):0;c.sol=.5;cs.push(c);x+=r(4.7,mix(5.4,6.2,k));y=clamp(c.y+r(-1.6,1.7),1.5,5.1)}
  cs[LAST].y=2.4;cs[LAST].ride=0;
  // aim each cannon so that a good moment comes by, a little off the middle of its swing
  for(let i=0;i<LAST;i++){const c=cs[i],to={...cs[i+1],ride:0},still={...c,ride:0};let good=[];for(let a=-.5;a<1.4;a+=.03)if(miss(g,still,to,a,0)<-.3)good.push(a);
    if(!good.length){const q=cs[i+1];q.y=clamp(c.y,1.55+q.ride,5.4-q.ride);const w={...q,ride:0};for(let a=-.5;a<1.4;a+=.03)if(miss(g,still,w,a,0)<-.3)good.push(a)}
    const low=good.filter(a=>a<.85),a=low.length?low[low.length>>1]:good.length?good[0]:.5;c.sol=a;c.mid=c.k==='ride'?a:a+c.amp*(i<2?.25:r(-.6,.6));c.ph=c.k==='swing'?(c.mid<PI/2?PI*.5:0):0;
    if(i>1&&rnd()<.5){const f=r(.35,.6),d=f*(cs[i+1].x-c.x)/Math.cos(a)/SHOT;g.items.push({i,x:c.x+Math.cos(a)*(TIP+SHOT*d),y:c.y+Math.sin(a)*(TIP+SHOT*d)-PULL*d*d/2})}}
  // from the end to the start: every cannon must offer a good moment of at least .16 seconds, whenever the student arrives
  const fair=i=>[0,1.3,2.6].every(t0=>{let run=0;for(let T=.45;T<5;T+=1/30){if(miss(g,cs[i],cs[i+1],angle(cs[i],T),t0+T)<0){if(++run>=5)return true}else run=0}return false});
  const calm=c=>{c.ride=0;if(c.k!=='swing'){c.k='swing';c.amp=.6;c.mid=c.sol;c.w=2;c.ph=PI/2}};
  for(let i=LAST-1;i>=0;i--){const c=cs[i];if(fair(i))continue;calm(cs[i+1]);if(!fair(i))calm(c);if(!fair(i))c.mid=c.sol}
  g.dist=(i=g.n)=>cs[i].x;const sit=()=>{const c=cs[g.n],o=spot(c,g.t);g.a=angle(c,g.T);g.x=o.x;g.y=o.y};sit();
  function fire(own){const c=cs[g.n],o=spot(c,g.t);g.mode='fly';g.T=0;g.a=angle(c,g.sat);g.x=o.x+Math.cos(g.a)*TIP;g.y=o.y+Math.sin(g.a)*TIP;g.vx=Math.cos(g.a)*SHOT;g.vy=Math.sin(g.a)*SHOT;g.near=9;g.shots++;say('fire',{own})}
  g.sat=0;g.spotAt=spot;
  g.step=(dt,I)=>{g.t+=dt;if(g.phase==='over')return;g.T+=dt;if(I.tap)g.want=.14;else g.want-=dt;
    if(g.mode==='in'){const old=g.sat;g.sat=g.T;sit();if(g.T>.42&&g.want>0){g.want=0;return fire(true)}if(old<WAIT-2&&g.T>=WAIT-2)say('hurry');if(g.T>=WAIT)fire(false);return}
    if(g.mode==='net'){if(g.T>1.4){g.mode='in';g.T=g.sat=0;sit();say('back')}return}
    g.vy-=PULL*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
    for(const s of g.items)if(!s.got&&Math.hypot(s.x-g.x,s.y-g.y)<.85){s.got=true;g.stars++;g.score+=10;say('star',{x:s.x,y:s.y})}
    for(let j=g.n+1;j<=Math.min(LAST,g.n+2);j++){const c=cs[j],o=spot(c,g.t),d=Math.hypot(g.x-o.x,g.y-o.y-MOUTH);if(j===g.n+1)g.near=Math.min(g.near,d);const next=Math.hypot(g.x+g.vx/60-o.x,g.y+(g.vy-PULL/60)/60-o.y-MOUTH);if(d<catchR(j)&&next>=d-.01){   // the closest moment counts, so a shot through the middle is a bullseye
        const skip=j-g.n-1,bull=d<.34;g.streak=bull?g.streak+1:0;g.longest=Math.max(g.longest,g.streak);const p=20+(bull?10*Math.min(5,g.streak):0)+skip*50;g.score+=p;g.n=j;g.mode='in';g.from={x:g.x,y:g.y};g.T=g.sat=0;g.want=0;say('land',{p,bull,skip,streak:g.streak});sit();
        if(j>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over');return}
        const m=actOf(j);if(m>g.act){g.act=m;g.score+=100;const heart=g.hearts<5;if(heart)g.hearts++;say('act',{m,heart})}return}}
    if(g.y<.45){g.hearts--;g.streak=0;g.mode='net';g.T=0;say('net',{x:g.x});if(g.hearts<=0){g.phase='over';say('over')}}};
  return g}
