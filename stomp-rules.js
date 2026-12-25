/* The rules of Stomp Cake, without any picture: a tower of cake layers turns around, and the student bounces on top of it. Holding stomps down through layer after layer. The stone pieces hurt, so let go above them.
   Heights are in metres, y goes up, the ground of every tower is at 0. Angles are in turns: the student stands at 0. */
export const PLACES=[{n:'Pancake house'},{n:'Donut shop'},{n:'Melon market'},{n:'Ice cream bar'},{n:'Birthday party'}],TOWERS=10,HIGH=.42,HALF=.052,FEVER=24,DOWN=4.7;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,turn=v=>v-Math.floor(v);
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'stomp',score:0,hearts:5,place:0,tower:0,layers:[],y:0,vy:0,t:0,T:0,a:0,spin:0,hold:false,row:0,longest:0,broken:0,heat:0,fever:0,fevers:0,safe:0,left:1,secs:20,started:false,events:[],teach},say=(k,o={})=>g.events.push({k,...o});
  // a tower: the stone pieces of one layer lie a little further than those below it, so they wind around like stairs
  function build(){const k=g.tower/(TOWERS-1),n=Math.round(mix(44,84,k)),l=[];let at=rnd(),twist=.012,wide=.2,parts=1,run=0;for(let i=0;i<n;i++){if(run--<=0){run=9+Math.floor(rnd()*9);twist=(rnd()<.5?-1:1)*(.006+rnd()*mix(.008,.022,k));parts=g.tower<2?1:1+Math.floor(rnd()*(1.5+k*1.6));wide=mix(.15,.46,k)*(.75+rnd()*.5)/parts;if(rnd()<.4)at+=.3}at+=twist;
      const free=i<2||i>n-4||g.tower===0&&i>n-9;l.push({i,stone:free?[]:Array.from({length:parts},(_,j)=>[turn(at+j/parts),wide]),off:at,gold:!free&&rnd()<.05})}
    g.layers=l;g.total=n;g.y=n*HIGH+1.6;g.vy=0;g.w=0;g.goal=mix(.16,.32,k)*(rnd()<.5?-1:1);g.turnAt=g.t+5;g.secs=n/mix(1.9,2.75,k);g.left=1}
  build();
  // is there stone under the student, if the tower has turned by d more?
  g.stone=(q,d=0)=>!!q&&q.stone.some(([a,w])=>{const v=turn(-g.a-d-a+HALF);return v<w+HALF*2});
  g.top=()=>g.layers.length*HIGH;g.hot=()=>g.fever>0;
  function hurt(why){const free=why==='stone'&&!g.free;if(why==='stone')g.free=true;if(!free)g.hearts--;g.row=0;g.heat=0;g.safe=1;say('hurt',{why,free});if(g.hearts<=0){g.phase='over';g.T=0;say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;g.safe=Math.max(0,g.safe-dt);g.w+=(g.goal-g.w)*(1-Math.exp(-dt*3));g.a=turn(g.a+g.w*dt*(g.hot()?.6:1));
    if(g.mode==='next'){if(g.T>1.5){g.tower++;g.place=Math.floor(g.tower/2);build();g.mode='stomp';g.T=0;say('tower',{place:g.tower%2===0,m:g.place})}return}
    if(I.hold)g.started=true;if(g.tower>2&&g.t>g.turnAt){g.goal*=-1;g.turnAt=g.t+3.5+rnd()*3}
    if(g.started||g.t>5){g.left-=dt/g.secs;if(g.left<=0){g.left=.5;hurt('time');if(g.phase==='over')return}}
    if(g.fever>0){g.fever-=dt;if(g.fever<=0){g.fever=0;g.heat=0;say('cool')}}
    const holding=I.hold&&g.safe<=.55;g.hold=holding;if(!holding&&!g.hot())g.heat=Math.max(0,g.heat-dt*.75);
    if(holding){g.vy=Math.min(g.vy,-3);g.vy=Math.max(-DOWN*(g.fever>0?1.5:1),g.vy-60*dt)}else g.vy-=19*dt;g.y+=g.vy*dt;
    while(g.layers.length&&g.y<=g.top()){const q=g.layers[g.layers.length-1],s=g.stone(q);
      if(holding&&(!s||g.hot())){g.layers.pop();g.broken++;g.row++;g.longest=Math.max(g.longest,g.row);const n=(q.gold?10:1+Math.min(4,Math.floor(g.row/10)))*(g.hot()?2:1);g.score+=n;say('smash',{i:q.i,n,gold:q.gold,s,a:g.a});if(!g.hot()){g.heat=Math.min(1,g.heat+1/FEVER);if(g.heat>=1){g.fever=2;g.fevers++;say('fever')}}}
      else{g.y=g.top();if(holding){g.vy=6.6;hurt('stone')}else{g.vy=4.4;g.row=0;say('bounce',{s})}break}}
    if(g.phase==='over')return;
    if(!g.layers.length&&g.y<=0){g.y=0;g.vy=0;const n=50+Math.round(50*g.left);g.score+=n;if(g.tower===TOWERS-1){g.phase='over';g.won=true;g.T=0;g.score+=500+100*g.hearts;say('won');say('over')}else{const heart=g.hearts<5;if(heart)g.hearts++;g.mode='next';g.T=0;g.fever=0;g.heat=0;say('done',{n,heart})}}};
  return g}
