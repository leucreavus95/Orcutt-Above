/* The rules of Step Rush: an endless zigzag staircase. Every press is one step up, to the left or to the right; the time bar runs out faster and faster and every right step fills it a little. Nothing here draws.
   Stair i lies at x = its column and height i. */
export const HEARTS=4,PLACE=90,HOP=.105;
export const PLACES=[{n:'School Roof',say:'Left or right, one step at a time'},{n:'Above the Clouds',say:'Faster now!'},{n:'Rainbow Sky',say:'Look two steps ahead'},{n:'Moon Stairs',say:'Up, up, up!'}];
export const POWERS={clock:{n:'Time stands still',secs:5},spring:{n:'Super spring'},bubble:{n:'Bubble shield'}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function newGame(rnd=Math.random){const int=(a,b)=>Math.floor(a+rnd()*(b-a+1));
  const G={phase:'ready',score:0,events:[],t:0,n:0,time:1,stairs:[{i:0,x:0}],hearts:HEARTS,place:0,row:0,best:0,got:0,extra:0,power:{},fly:0},ev=G.events,me=G.me={x:0,y:0,fx:0,fy:0,hop:0,side:1,out:0,safe:0,next:null};
  let x=0,way=1,run=4,gift=int(16,24),coin=5;
  function more(){const i=G.stairs[G.stairs.length-1].i+1,hard=clamp((i-20)/330);if(run--<=0||Math.abs(x+way)>5){way=-way;run=int(0,Math.round(mix(5,2,hard)));if(Math.abs(x+way)>5)way=-way}x+=way;const q={i,x};if(--gift<=0){gift=int(34,48);q.gift=['clock','spring','bubble'][int(0,2)]}else if(--coin<=0){coin=int(3,8);q.star=true}G.stairs.push(q)}
  const fill=()=>{while(G.stairs[G.stairs.length-1].i<G.n+34)more()};fill();G.at=i=>G.stairs[i-G.stairs[0].i];
  // seconds until the bar is empty
  G.secs=()=>mix(4.6,1.5,clamp(G.n/420))/(1+Math.max(0,G.t-130)*.0085);
  G.start=()=>{G.phase='play';ev.push({k:'place',i:0,first:true})};
  const count=()=>{G.score=G.n*2+G.extra};
  G.press=side=>{if(G.phase!=='play'||me.out||G.fly>0)return;if(me.hop>.03){me.next=side;return}go(side)};
  function go(side){me.next=null;const q=G.at(G.n+1);me.side=side;me.fx=me.x;me.fy=me.y;if(q.x-me.x!==side){if(G.power.bubble){G.power.bubble=0;ev.push({k:'saved'});me.side=q.x-me.x}else return miss(side)}
    land(q);me.hop=HOP}
  function land(q){G.n=q.i;me.x=q.x;me.y=q.i;G.row++;G.best=Math.max(G.best,G.row);G.time=Math.min(1,G.time+mix(.16,.2,clamp(G.n/300)));ev.push({k:'step',i:q.i,x:q.x,row:G.row});
    if(G.row%25===0){G.extra+=G.row;ev.push({k:'row',n:G.row,p:G.row})}
    if(q.star){q.star=false;G.got++;G.extra+=10;ev.push({k:'star',x:q.x,y:q.i,n:G.got})}if(q.gift){const k=q.gift;q.gift=null;ev.push({k:'item',p:k,x:q.x,y:q.i});if(k==='spring')G.fly=12;else G.power[k]=POWERS[k].secs||1}
    if(G.n%14===0&&G.stairs.length>50)G.stairs.splice(0,G.stairs.length-50);fill();const p=Math.floor(G.n/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&G.t<150;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}count()}
  function miss(side){G.hearts--;G.row=0;me.out=.85;me.dir=side;me.next=null;me.why=side?'side':'time';ev.push({k:'crash',why:me.why,side})}
  G.step=dt=>{if(G.phase!=='play')return;G.t+=dt;me.hop=Math.max(0,me.hop-dt);if(G.power.clock>0){G.power.clock=Math.max(0,G.power.clock-dt);if(!G.power.clock)ev.push({k:'spent',p:'clock'})}
    if(me.out>0){me.out-=dt;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}G.time=1;me.hop=0;me.safe=1.2;ev.push({k:'back'})}return}
    me.safe=Math.max(0,me.safe-dt);if(G.fly>0){G.flyT=(G.flyT||0)-dt;if(G.flyT<=0){G.flyT=.075;const q=G.at(G.n+1);me.fx=me.x;me.fy=me.y;me.side=q.x-me.x;G.fly--;land(q);me.hop=.075;G.time=1}return}
    if(me.next&&me.hop<=.03)go(me.next);if(me.out)return;
    if(G.n>0&&!(G.power.clock>0)&&!me.safe){G.time-=dt/G.secs();if(G.time<=0){G.time=0;miss(0)}}};
  return G}
/* Made-up players for the tests: seconds for one step, more when the stairs turn, and how often a press is wrong */
export const SKILL={first:{step:.5,turn:.3,miss:.03},beginner:{step:.38,turn:.2,miss:.018},middle:{step:.28,turn:.12,miss:.011},good:{step:.2,turn:.07,miss:.007}};
export function bot(k,rnd=Math.random){let wait=1,was=0;return(G,dt)=>{const m=G.me;if(m.out||G.fly>0){wait=.5;return{}}wait-=dt;if(wait>0)return{};const q=G.at(G.n+1),side=q.x-m.x,n=G.at(G.n+2),turn=n.x-q.x!==side;G.press(rnd()<k.miss*(side!==was?2.2:.7)?-side:side);was=side;wait=(k.step+(turn?k.turn:0))*(.75+rnd()*.5)*mix(1,.72,clamp(G.n/250));return{}}}
