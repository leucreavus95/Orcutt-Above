/* The rules of Gravity Hall, without any picture: the student runs through a space station, and a press swaps floor and ceiling.
   x goes right; the floor is at y 0 and the ceiling at y TOP. side 0 is the floor, 1 the ceiling. A trap lies on one side from a to b and reaches h away from it. */
export const ROOMS=[{n:'The entrance'},{n:'The garden'},{n:'The kitchen'},{n:'The engine room'},{n:'The star room'}],LONG=380,LAST=ROOMS.length*LONG,TOP=4.5,PULL=40,EASY=.25;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const speedAt=x=>mix(6.8,12.6,clamp(x/LAST)),CROSS=Math.sqrt(2*TOP/PULL);   // CROSS: seconds from one side to the other
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'run',score:0,hearts:3,room:0,x:0,y:0,vy:0,side:0,v:0,on:true,inv:0,T:0,t:0,idle:0,stars:0,flips:0,dodged:0,streak:0,longest:0,want:0,events:[],teach,traps:[],stars_:[],made:0,safe:[],next:0};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();g.items=[];
  // the way through is made first: keep to one side for a while, then a stretch with both sides free, long enough to cross
  // a crate needs more room than a hole: out(h) is how early you must leave a side to clear a trap of height h, into(h) how late the other side's trap must be behind you
  const HIGH={gap:0,crate:1.15,plant:.95,zap:.22,slime:.85},out=h=>Math.sqrt(2*h/PULL),into=h=>CROSS-Math.sqrt(2*(TOP-h)/PULL);let at=11,side=0,count=0,next=0;
  const KINDS=[['gap','gap','crate'],['gap','plant','crate','slime'],['gap','crate','slime','slime'],['zap','gap','crate','zap'],['gap','zap','slime','crate']],pick=()=>{const l=KINDS[Math.min(4,Math.floor(at/LONG))];return l[Math.floor(rnd()*l.length)]};
  function build(){const k=clamp(at/LAST),e=clamp((at-LONG*.7)/(LAST-LONG*.9)),v=speedAt(at),end=at+v*r(mix(.62,.5,k),mix(1.35,.85,k));
    let a=at,kind=next||pick(),h=0;for(;;){const len=kind==='gap'||kind==='zap'?r(2.2,5.5):r(1.3,2.6);let b=a+len;if(b>end-1.6)b=end;h=HIGH[kind];g.traps.push({side:1-side,a,b,k:kind,h,id:Math.floor(rnd()*1e4)});if(b>=end)break;a=b+(rnd()<.5?0:r(.4,.8));if(a>end-1)break;kind=pick()}
    g.safe.push({a:at,b:end,side,go:g.go||null});g.go=null;if(count>1&&rnd()<.6)for(let i=0;i<3;i++)g.items.push({x:mix(at,end,(i+.8)/3.4),y:side?TOP-.8:.8});
    next=pick();count++;const turn=count<3||rnd()<.84,win=mix(.9,EASY,e),free=turn?v*(win-CROSS+into(h)+out(HIGH[next])):v*.1;if(turn&&rnd()<.8)g.items.push({x:end+free*.5,y:TOP/2,mid:true});
    if(turn){g.go=[end-v*(CROSS-into(h)),end+free-v*out(HIGH[next])];side=1-side}at=end+free}
  const ahead=()=>{while(at<Math.min(LAST-12,g.x+46))build()};ahead();
  g.sideAt=x=>{let s=null;for(const q of g.safe){if(q.b<x-.1)continue;s=q;break}return s?s.side:g.side};
  function hurt(k){g.hearts--;g.streak=0;g.mode='float';g.T=0;g.on=false;say('hurt',{why:k});if(g.hearts<=0){g.phase='over';say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;const full=speedAt(g.x);
    if(g.mode==='float'){g.v+=(full*.55-g.v)*Math.min(1,dt*7);g.x+=g.v*dt;g.vy=0;g.y+=(TOP/2-g.y)*Math.min(1,dt*5);if(g.T>1.05){g.mode='run';g.side=g.sideAt(g.x+full*.3);g.vy=0;g.inv=1.3;g.T=0;say('back')}ahead();return}
    if(g.inv>0)g.inv-=dt;g.v+=(full-g.v)*Math.min(1,dt*4);const x0=g.x;g.x+=g.v*dt;
    if(I.tap)g.want=.13;else g.want-=dt;
    if(g.on&&g.want>0){g.want=0;g.side=1-g.side;g.on=false;g.vy=0;g.flips++;say('flip',{side:g.side})}
    const far=()=>g.side?TOP-g.y:g.y;                                                                          // how far the feet are from the side that pulls
    const over=s=>g.traps.find(q=>q.side===s&&g.x>q.a+.12&&g.x<q.b-.12),down=over(g.side);
    if(!g.on){g.vy+=PULL*dt;let f=far()-g.vy*dt;if(f<=0){if(down&&down.k==='gap'&&g.inv<=0)return hurt('gap');f=0;g.vy=0;g.on=true;say('land',{side:g.side})}g.y=g.side?TOP-f:f}
    if(g.inv<=0)for(const s of[0,1]){const q=over(s);if(!q)continue;const d=s?TOP-g.y:g.y;if(q.k==='gap'?g.on&&g.side===s:d<q.h)return hurt(q.k)}
    for(const q of g.traps)if(!q.done&&q.b<g.x-.3){q.done=true;g.dodged++;g.streak++;g.longest=Math.max(g.longest,g.streak);g.score+=5+Math.min(10,Math.floor(g.streak/10)*2);if(g.streak%50===0)say('streak',{n:g.streak})}
    for(const s of g.items)if(!s.got&&Math.abs(s.x-g.x)<.6&&Math.abs(s.y-(.82+g.y/TOP*(TOP-1.64)))<1.05){s.got=true;g.stars++;g.score+=10;say('star',{x:s.x,y:s.y})}
    if(Math.floor(g.x)>Math.floor(x0))g.score++;
    const m=Math.min(4,Math.floor(g.x/LONG));if(m>g.room){g.room=m;g.score+=100;const heart=g.hearts<3;if(heart)g.hearts++;say('room',{m,heart})}
    if(g.x>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over');return}
    while(g.traps.length&&g.traps[0].b<g.x-24)g.traps.shift();while(g.items.length&&g.items[0].x<g.x-14)g.items.shift();while(g.safe.length&&g.safe[0].b<g.x-14)g.safe.shift();ahead()};
  return g}
