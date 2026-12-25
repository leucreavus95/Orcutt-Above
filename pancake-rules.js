/* The rules of Pancake Tower: giant pancakes slide in from the sides; jump on time so that each one slips under your feet. Nothing here draws.
   The tower is a list of pancakes with their place (x, z). A new pancake comes along one of four ways, at is how far it still has to go to the middle; y is the height of the feet above the top of the tower. */
export const GRAV=27,JUMP=8.6,HEARTS=5,BODY=.17,PERFECT=.3,FROM=8.5;
export const PLACES=[{n:'Breakfast Table',say:'Jump when a pancake comes close',at:0},{n:'Above the Trees',say:'Some of them stop first',at:20},{n:'Cloud Kitchen',say:'Never jump into the spatula',at:48},{n:'Brunch on the Moon',say:'Fast and fluffy!',at:85}];
export const POWERS={slow:{n:'Maple syrup',secs:9},bubble:{n:'Bubble shield'},gold:{n:'Golden butter',secs:12}};
export const WAYS=[[1,0],[-1,0],[0,-1]];
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd();
  const G={phase:'ready',score:0,events:[],t:0,hearts:HEARTS,tower:[{x:0,z:0,h:.5,r:1.9,c:0}],top:0,n:0,row:0,most:0,perfects:0,place:0,power:{},next:null,wait:1.2,made:0},ev=G.events,me=G.me={y:0,vy:0,air:false,out:0,squash:0,x:0,z:0};let want=0,gift=7,last='';
  G.hard=()=>clamp(G.n/115)+Math.max(0,G.t-165)/60*.55;G.speed=()=>5+G.hard()*6.2;const has=k=>G.power[k]>0,tip=()=>G.tower[G.tower.length-1];
  G.start=()=>{G.phase='play';ev.push({k:'place',i:0,first:true})};G.jump=()=>{if(G.phase==='play'&&!me.out)want=.13};
  G.when=h=>(JUMP+Math.sqrt(JUMP*JUMP-2*GRAV*h))/GRAV;/* seconds from the jump until the feet come down on something h high */
  function send(){G.made++;const n=G.n,c=rnd(),k=G.made<5?'plain':n>8&&last!=='spatula'&&c<.12?'spatula':n>14&&c<.34?'stop':n>26&&c<.5?'thick':c>.9&&n>6?'fast':'plain';last=k;const w=n<5?G.made%2:Math.floor(rnd()*3);
    const q=G.next={k,way:w,at:FROM,h:k==='thick'?.85:.5,r:mix(1.75,1.3,clamp(n/70)),v:G.speed()*r(.92,1.1)*(k==='fast'?1.35:k==='stop'?1.15:k==='thick'?.92:1),c:Math.floor(rnd()*4)+1,halt:k==='stop'?r(.25,.75):0,id:rnd()};
    if(k!=='spatula'&&--gift<=0){gift=9+Math.floor(rnd()*5);q.gift=['slow','bubble','gold'][Math.floor(rnd()*3)]}ev.push({k:'send',way:w,kind:k})}
  function hit(q){q.gone=true;G.next=null;G.row=0;if(has('bubble')){G.power.bubble=0;ev.push({k:'saved',q});me.vy=5;me.air=true;G.wait=.7;return}G.hearts--;me.out=1.15;me.air=false;me.vy=0;ev.push({k:'crash',q});G.wait=.45}
  function land(q){const p=q.at,[wx,wz]=WAYS[q.way],t=tip(),good=Math.abs(p)<PERFECT,off=good?0:p;G.tower.push({x:t.x+wx*off,z:t.z+wz*off,h:q.h,r:q.r,c:q.c,good,id:q.id});G.top+=q.h;G.next=null;G.n++;me.y=0;me.vy=0;me.air=false;me.squash=.16;G.wait=mix(.34,.14,clamp(G.hard()));
    if(good){G.row++;G.perfects++;G.most=Math.max(G.most,G.row)}else G.row=0;const pts=(good?20*Math.min(5,G.row):Math.abs(p)<.8?15:10)*(has('gold')?2:1);G.score+=pts;ev.push({k:'land',good,row:G.row,p:pts,off:p});if(q.gift){G.power[q.gift]=POWERS[q.gift].secs||1;ev.push({k:'item',p:q.gift})}
    const p2=PLACES.findLastIndex(o=>G.n>=o.at);if(p2>G.place){G.place=p2;const heal=G.hearts<HEARTS;if(heal)G.hearts++;ev.push({k:'place',i:p2,heal})}}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;want=Math.max(0,want-dt);me.squash=Math.max(0,me.squash-dt);for(const k of['slow','gold'])if(G.power[k]>0){G.power[k]=Math.max(0,G.power[k]-dt);if(!G.power[k])ev.push({k:'spent',p:k})}
    const t=tip(),e=1-Math.exp(-dt*14);me.x+=(t.x-me.x)*e;me.z+=(t.z-me.z)*e;
    if(me.out>0){me.out-=dt;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';ev.push({k:'over'});return}ev.push({k:'back'})}return}
    const y0=me.y;if(me.air){me.vy-=GRAV*dt;me.y+=me.vy*dt;if(me.y<=0&&!(G.next&&G.next.k!=='spatula'&&Math.abs(G.next.at)<G.next.r+BODY)){me.y=0;me.vy=0;me.air=false;me.squash=.13;ev.push({k:'thud'})}}
    if(!me.air&&want>0){want=0;me.air=true;me.vy=JUMP;ev.push({k:'jump'})}
    if(!G.next){G.wait-=dt;if(G.wait<=0)send();return}
    const q=G.next;if(q.halt>0&&q.at<5.9){q.halt-=dt;if(q.halt<=0){ev.push({k:'dash'})}}else q.at-=q.v*(has('slow')?.62:1)*dt;
    if(q.k==='spatula'){if(Math.abs(q.at)<.8&&me.y>.32){hit(q);return}if(q.at<-6){G.next=null;G.wait=.15;G.score+=15;ev.push({k:'duck',p:15})}return}
    if(Math.abs(q.at)<q.r+BODY){if(me.vy<0&&y0>=q.h-.03&&me.y<=q.h){land(q);return}if(me.y<q.h-.05)hit(q)}
    else if(q.at<-9){G.next=null;G.wait=.2;G.row=0;ev.push({k:'missed'})}};
  return G}
/* Made-up players for the tests: how exactly they time the jump, how often they fall for the spatula, how late they notice a pancake that stopped */
export const SKILL={first:{off:.095,fool:.5,late:.16},beginner:{off:.074,fool:.32,late:.12},middle:{off:.054,fool:.16,late:.08},good:{off:.037,fool:.06,late:.05}};
export function bot(k,rnd=Math.random){let q0=null,off=0,fool=false,done=false,seen=0;return(G,dt)=>{const q=G.next;if(!q||G.me.out)return{};if(q!==q0){q0=q;done=false;seen=0;off=(rnd()+rnd()+rnd()+rnd()-2)*1.75*k.off;fool=rnd()<k.fool}
  if(done||G.me.air)return{};const v=q.v*(G.power.slow>0?.62:1);if(q.k==='spatula'){if(fool&&q.at<v*.5){done=true;G.jump()}return{}}
  if(q.halt>0&&q.at<5.95){seen=0;return{}}seen+=dt;const rise=(JUMP-Math.sqrt(JUMP*JUMP-2*GRAV*q.h))/GRAV,latest=q.r+BODY+v*(rise+.03),best=Math.max(v*G.when(q.h),latest+v*.02);if(q.k==='stop'&&seen<k.late)return{};if(q.at<best+off*v){done=true;G.jump()}return{}}}
