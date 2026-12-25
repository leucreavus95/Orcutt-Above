/* The rules of Ruler Bridge, without any picture: the floor is lava, and the student crosses from one piece of furniture to the next on rulers.
   x goes right, the tops of all furniture lie at y 0. Hold and the ruler grows, let go and it falls over. While walking, a press swings the student under the ruler and back. */
export const ROOMS=[{n:'The classroom'},{n:'The music room'},{n:'The library'},{n:'The gym'}],PER=20,LAST=ROOMS.length*PER,PACE=4.6,EDGE=.42,LAVA=-2.7,TALL=8.4;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const growAt=n=>mix(5.2,8.2,clamp(n/60)),zoneAt=n=>mix(.44,.3,clamp(n/50));   // how fast a ruler grows, and how wide the red mark is
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'stand',score:0,hearts:3,n:0,streak:0,longest:0,perfects:0,stars:0,room:0,events:[],teach,plats:[],len:0,t:0,T:0,tip:0,
    me:{x:0,y:0,v:0,under:false,vy:0},star:null,ball:null,flipped:false};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  function add(){const i=g.plats.length,p=g.plats[i-1],k=clamp(i/60);if(!p)return g.plats.push({x:-1.6,w:2.6,i,kind:0,amp:0,home:-1.6});
    const w=i<3?2.1:Math.max(.85,r(mix(1.5,.9,k),mix(2.4,1.5,k))),gap=i<3?r(1.6,2.4):r(1.3,mix(3.6,4.9,k)),amp=i>PER&&i%5===3?r(.35,.7):0;
    const x=p.home+p.w+Math.max(gap,p.amp+amp+1);g.plats.push({x,home:x,w,i,kind:Math.floor(rnd()*1e4),amp,at:rnd()*6,door:i===LAST})}
  while(g.plats.length<7)add();
  const cur=()=>g.plats[g.n],next=()=>g.plats[g.n+1],standAt=p=>p.x+p.w-Math.min(EDGE,p.w*.42);g.standAt=standAt;
  g.edge=()=>cur().x+cur().w;
  // what waits on the way across: a star under the ruler, or a ball that rolls over it
  function deal(){g.star=g.ball=null;const n=g.n,q=next();if(!q||n<2)return;const e=g.edge(),gap=q.x-e;
    if(n===2||n>3&&rnd()<.42&&gap>1.5)g.star={x:e+gap*r(.4,.62),got:false};else if(n>9&&rnd()<mix(.15,.42,clamp(n/60))&&gap>1.7)g.ball={x:q.x+q.w*.5,on:false,gone:false}}
  g.me.x=standAt(g.plats[0]);
  const hurt=why=>{g.hearts--;g.streak=0;g.mode='fall';g.T=0;g.me.vy=why==='short'||why==='long'?1.5:4;g.why=why;say('hurt',{why})};
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;const me=g.me,p=cur(),q=next();
    for(const s of g.plats)if(s.amp&&s.i>=g.n&&(s.i!==g.n+1||g.mode==='stand'||g.mode==='grow')&&s.i!==g.n){s.at+=dt*1.5;s.x=s.home+Math.sin(s.at)*s.amp}
    if(g.phase==='over')return;
    switch(g.mode){
      case'stand':if(I.tap&&g.T>.12){g.mode='grow';g.T=0;g.len=.05;say('grow')}else if(g.T>10&&!(g.teach&&g.n<3))hurt('slow');else if(g.T>7&&!g.told&&!(g.teach&&g.n<3)){g.told=true;say('hurry')}break;
      case'grow':g.len=Math.min(TALL,g.len+growAt(g.n)*dt);if(!I.hold||g.len>=TALL){g.mode='drop';g.T=0;say('kick');g.told=false}break;
      case'drop':if(g.T>=.42){const e=g.edge()+g.len,mid=q.x+q.w/2;g.tip=e;g.hit=e>=q.x-.06&&e<=q.x+q.w+.06;g.perfect=g.hit&&Math.abs(e-mid)<=zoneAt(g.n)/2;g.mode='walk';g.T=0;g.flipped=false;
        if(g.perfect){g.streak++;g.perfects++;g.longest=Math.max(g.longest,g.streak);const s=10*Math.min(g.streak,5);g.score+=s;say('perfect',{p:s,streak:g.streak,x:mid})}else{g.streak=0;say('fell',{hit:g.hit,x:e})}}break;
      case'walk':{const e=g.edge(),goal=g.hit?standAt(q):g.tip+.12,left=goal-me.x,want=g.hit?Math.min(PACE,Math.sqrt(Math.max(0,left)*2*14)+.25):PACE;me.v+=clamp(want-me.v,-30*dt,16*dt);me.x+=me.v*dt;
        const on=me.x>e+.1&&me.x<Math.min(g.tip,q.x)-.05;if(I.tap&&(on||me.under)){me.under=!me.under;g.flipped=true;say('flip',{under:me.under})}
        const s=g.star,b=g.ball;if(s&&!s.got&&Math.abs(me.x-s.x)<.34&&me.under){s.got=true;g.stars++;g.score+=15;say('star',{x:s.x})}
        if(b&&!b.gone&&g.hit){if(!b.on&&me.x>p.x+p.w-.6)b.on=true;if(b.on)b.x-=(b.x>q.x-.1?2.6:3.1)*dt;const d=b.x-me.x;if(!me.under&&Math.abs(d)<.42){hurt('ball');break}if(d<-.45&&!b.done){b.done=true;g.score+=10;say('dodge')}if(b.x<e-1)b.gone=true}
        if(me.under&&me.x>(g.hit?q.x:g.tip)-.12){if(g.hit)hurt('bonk');else hurt('long');break}
        if(!g.hit&&me.x>=g.tip+.1){hurt(g.tip<q.x?'short':'long');break}
        if(g.hit&&left<.02){me.v=0;me.x=goal;g.n++;g.score+=10;g.mode='stand';g.T=0;g.len=0;say('across',{n:g.n});while(g.plats.length<Math.min(LAST+1,g.n+7))add();
          if(g.n>=LAST){g.phase='over';g.won=true;g.score+=500+g.hearts*100;say('won');say('over');break}
          const m=Math.floor(g.n/PER);if(m>g.room){g.room=m;g.score+=50;if(g.hearts<3){g.hearts++;say('room',{m,heart:true})}else say('room',{m})}deal()}break}
      case'fall':me.vy-=20*dt;me.y+=me.vy*dt;me.x+=me.v*.35*dt;if(me.y<LAVA-.35){me.under=false;me.from=me.x;me.v=0;g.mode='bounce';g.T=0;say('splash',{x:me.x})}break;
      case'bounce':{const k=clamp(g.T/.95),to=standAt(p);me.x=mix(me.from,to,k);me.y=mix(LAVA-.35,0,k)+Math.sin(k*Math.PI)*2.6;if(k>=1){me.y=0;g.told=false;g.len=0;g.mode='stand';g.T=0;say('home');if(g.hearts<=0){g.phase='over';say('over')}else{if(g.star)g.star.got=false;if(g.ball)g.ball={x:q.x+q.w*.5,on:false,gone:false}}}}}};
  return g}
