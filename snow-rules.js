/* The rules of Snow Flip, without any picture: the student rides a snowboard down a long hill. A press jumps, holding the button in the air turns a backflip.
   x goes right, y up; the hill is one long line of heights, half a metre apart. a is how far the board has turned, in radians; on the snow it follows the slope. */
export const ZONES=[{n:'The village'},{n:'The pine forest'},{n:'The ice field'},{n:'Sunset ridge'},{n:'The northern lights'}],LONG=440,LAST=ZONES.length*LONG,PULL=19,JUMP=7.6,SPIN=6.9,STEP=.5,EASYL=.85;
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),near=a=>{a=((a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a};
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'ride',score:0,hearts:3,zone:0,x:4,y:0,v:9,vx:9,vy:0,a:0,w:0,air:0,turned:0,T:0,t:0,inv:0,flips:0,best:0,birds:0,saved:0,dodged:0,events:[],teach,want:0},say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  // the hill: gentle waves that go down, with jumps built of snow, brooks and things in the way
  const N=Math.ceil((LAST+140)/STEP),H=g.H=new Float32Array(N+1),pts=[[-60,14],[0,0],[24,-3.5]];let x=24,y=-3.5,up=false;while(x<LAST+130){const k=clamp(x/LAST),dx=r(10,17);x+=dx;y+=up?r(-.6,mix(.5,1.5,k)):-dx*r(.24,mix(.38,.5,k));up=!up&&rnd()<.75;pts.push([x,y])}
  let j=1;for(let i=0;i<=N;i++){const X=i*STEP;while(pts[j+1]&&pts[j+1][0]<X)j++;const[a,b]=pts[j],[c,d]=pts[j+1]||pts[j],u=clamp((X-a)/(c-a||1)),e=(1-Math.cos(u*Math.PI))/2;H[i]=mix(b,d,e)}
  g.h=X=>{const q=clamp(X/STEP,0,N-1),i=Math.floor(q);return H[i]+(H[i+1]-H[i])*(q-i)};g.slope=X=>{const q=g.ramps.find(q=>X>q.x-.65&&X<q.x+1.15);if(q){if(X>q.x)X=q.x+1.15;else X=q.x-.65}const a=.6,b=.6;return Math.atan2(g.h(X+a)-g.h(X-b),a+b)};g.ramps=[];
  g.things=[];g.items=[];g.brooks=[];x=62;let n=0;while(x<LAST-40){const k=clamp(x/LAST),z=Math.min(4,Math.floor(x/LONG)),q=rnd();n++;
    const calm=()=>{let b=x,m=-9;for(let q=x;q<x+12;q+=1.5){const v=-Math.abs(g.h(q-9)+g.h(q)-2*g.h(q-4.5))-Math.abs(g.h(q-3)+g.h(q+3)-2*g.h(q));if(v>m){m=v;b=q}}x=b};if(n<3||q<.42||q>=.72)calm();   // not right behind the top of a wave, where the board flies by itself
    if(n<3||q<.42)g.things.push({x,k:['snowman','log','ice','rock','lamp'][rnd()<.7?z:Math.floor(rnd()*(z+1))],h:.85,l:rnd()<.35*k?1.5:.55,id:n});
    else if(q<.72){const L=5,up=r(1.2,1.9);for(let i=0;i<=L/STEP;i++){const u=i*STEP/L;H[Math.round(x/STEP)-L/STEP+i]+=up*u*u*(3-2*u)*.5+up*.5*u*u}g.ramps.push({x,up,L});for(let i=0;i<4;i++)g.items.push({x:x+2.5+i*1.9,y:g.h(x)+1.6+[.6,1.1,1,.3][i],k:'flake'});if(rnd()<.5+k*.3){const w=mix(2.6,3.9,k)*r(.9,1.1);g.brooks.push({a:x+.9,b:x+.9+w})}x+=9}
    else{const w=mix(2.4,4.6,k)*r(.9,1.1);g.brooks.push({a:x,b:x+w});x+=w}
    if(rnd()<.36)g.items.push({x:x+r(5,8),y:0,k:'bird'});else if(rnd()<.6)for(let i=0;i<3;i++)g.items.push({x:x+5+i*1.7,y:0,k:'flake',low:true});
    x+=r(mix(24,15,k),mix(34,22,k))}
  for(const s of g.items)if(s.k==='bird'||s.low)s.y=g.h(s.x)+(s.k==='bird'?0:.8);
  g.y=g.h(g.x);g.a=g.slope(g.x);
  function crash(why){g.hearts--;g.mode='fall';g.T=0;g.lost=g.birds;g.birds=0;g.w=0;say('crash',{why,birds:g.lost});if(g.hearts<=0){g.phase='over';say('over')}}
  // seconds until the board touches the snow, for the tests
  g.drop=()=>{let X=g.x,Y=g.y,q=g.vy,t=0;while(t<4){q-=PULL/60;X+=g.vx/60;Y+=q/60;t+=1/60;if(Y<=g.h(X))break}return t};
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;const k=clamp(g.x/LAST),s=g.slope(g.x),x0=g.x;
    if(g.mode==='fall'){g.v+=(3-g.v)*Math.min(1,dt*2.6);g.x+=g.v*Math.cos(s)*dt;const f=g.h(g.x);g.vy-=PULL*dt;g.y=Math.max(f,g.y+g.vy*dt);if(g.y<=f)g.vy=0;if(g.T>1.25){g.mode='ride';g.T=0;g.air=0;g.v=8.5;g.y=g.h(g.x);g.a=g.slope(g.x);g.inv=1.6;say('back')}return}
    g.inv-=dt;if(I.tap)g.want=.13;else g.want-=dt;
    if(g.air<=0){   // on the snow: down makes it faster, up slower
      g.v+=(-Math.sin(s)*15-(g.v-mix(9.2,12.2,k))*.75)*dt;g.v=clamp(g.v,7,19);g.vx=g.v*Math.cos(s);g.vy=g.v*Math.sin(s);g.a=s;g.x+=g.vx*dt;const f=g.h(g.x);
      if(g.want>0){g.want=0;g.air=1e-3;g.vy=Math.max(g.vy,-2.5)+JUMP;g.y=f;g.turned=0;g.w=0;say('jump')}
      else if(f<g.y+(g.vy-PULL*dt*.5)*dt-.012){g.air=1e-3;g.y+=g.vy*dt;g.turned=0;g.w=0;say('lift')}else g.y=f}
    else{g.air+=dt;g.vy-=PULL*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;const f=g.h(g.x),turn=I.hold&&g.air>.09;g.w+=((turn?SPIN:0)-g.w)*Math.min(1,dt*(turn?14:9));g.a+=g.w*dt;g.turned+=g.w*dt;if(!turn){const o=near(s-g.a);if(Math.abs(o)<1.25){const d=o*Math.min(1,dt*3.4);g.a+=d}}
      if(g.y<=f){g.y=f;const s1=g.slope(g.x),o=Math.abs(near(g.a-s1));if(o>EASYL&&g.inv<=0){g.vy=2.5;return crash('land')}const n=Math.floor((g.turned+1)/TAU);g.a=s1;g.v=clamp(g.vx*Math.cos(s1)+g.vy*Math.sin(s1),7,19);const long=g.air;g.air=0;
        if(n>0){const clean=o<.3,p=(n*n*40+(clean?15:0))+g.birds*5;g.flips+=n;g.best=Math.max(g.best,n);g.score+=p;g.v=Math.min(19,g.v+2.5);say('flip',{n,p,clean})}else say('land',{hard:long>.5})}}
    for(const q of g.things)if(!q.done&&g.x>q.x-q.l-.25){if(g.x>q.x+q.l+.25){q.done=true;if(!q.hit){g.dodged++;g.score+=10}}else if(!q.hit&&g.inv<=0&&g.y<g.h(q.x)+q.h-.12){q.hit=q.done=true;return crash(q.k)}}
    for(const q of g.brooks)if(g.air<=0&&g.x>q.a+.2&&g.x<q.b-.2&&g.inv<=0)return crash('brook');
    for(const q of g.brooks)if(!q.done&&g.x>q.b){q.done=true;g.score+=10}
    for(const q of g.items)if(!q.got&&Math.abs(q.x-g.x)<.8&&(q.k==='bird'?g.y-q.y<1.7:Math.abs(q.y-g.y-.7)<1.25)){q.got=true;if(q.k==='bird'){g.birds=Math.min(6,g.birds+1);g.saved++;g.score+=20;say('bird',{x:q.x,y:q.y})}else{g.score+=5;say('flake',{x:q.x,y:q.y})}}
    if(g.x>10&&Math.floor(g.x)>Math.floor(x0))g.score++;const m=Math.min(4,Math.floor(g.x/LONG));if(m>g.zone){g.zone=m;g.score+=100;const heart=g.hearts<3;if(heart)g.hearts++;say('zone',{m,heart})}
    if(g.x>=LAST&&g.air<=0){g.phase='over';g.won=true;g.score+=500+100*g.hearts+20*g.birds;say('won');say('over')}};
  return g}
