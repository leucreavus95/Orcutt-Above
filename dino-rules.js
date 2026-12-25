/* The rules of Dino Dash: a T. rex with the student on its back runs by itself, faster and faster. Jump over what grows on the ground, duck under what flies. Nothing here draws.
   s: meters along the way; y: how high the feet are. A thing o is o.w wide around o.s and reaches from o.lo to o.hi. */
export const HEARTS=4,PLACE=430,GRAV=44,HOP=14.6,TALL=3,LOW=1.75,HALF=.8,NEST=12;
export const PLACES=[{n:'Cactus Desert',say:'Jump over the cactuses'},{n:'Fern Jungle',say:'Duck under the flyers'},{n:'Ice Age',say:'Hold the jump to go higher'},{n:'Volcano Land',say:'Run, run, run!'}];
export const POWERS={roar:{n:'Mighty roar',secs:5},wings:{n:'Little wings',secs:9},bubble:{n:'Bubble shield'}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd(),int=(a,b)=>Math.floor(r(a,b+1));
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:0,things:[],eggs:[],items:[],got:0,babies:0,extra:0,hearts:HEARTS,place:0,power:{}},ev=G.events,me=G.me={y:0,vy:0,air:false,duck:false,early:0,flaps:0,out:0,safe:0,squash:0,held:false};
  G.speed=s=>10+Math.min(1,s/2300)*10.5;let end=26,n=0,gift=5;
  function more(){const s=end,hard=clamp((s-80)/2000),p=Math.floor(s/PLACE)%4,v=G.speed(s);n++;const c=rnd();let o;
    if(n>4&&c<mix(.2,.36,hard)+(p===1?.12:0)){const low=rnd()<.3;o={k:'flyer',s,w:1.5,lo:low?.25:1.95,hi:low?1.05:3.4,go:r(0,2.4)*hard}}
    else{const m=n<4?1:int(1,1+Math.round(hard*2.3)),h=n<4?.95:r(.85,mix(1.25,1.75,hard));o={k:'block',s,m,w:m*.72,lo:0,hi:h,go:0}}
    o.id=rnd();G.things.push(o);
    if(--gift<=0){gift=int(7,10);G.items.push({k:['roar','wings','bubble'][int(0,2)],s:s+v*r(.5,.62),y:r(1.1,1.7)})}
    // eggs show the way: an arc over it, or a low line under it
    if(rnd()<.72){if(o.k==='flyer'&&o.lo>1)for(let i=-1;i<2;i++)G.eggs.push({s:s+i*1.5,y:.7});else for(let i=-1;i<2;i++)G.eggs.push({s:s+i*v*.13,y:(o.hi+1.25)-(i?.55:0)})}
    end=s+v*r(mix(1.35,.98,hard),mix(1.9,1.5,hard))+o.w/2}
  const fill=()=>{while(end<G.s+90)more()};fill();
  G.start=()=>{G.phase='play';G.v=7;ev.push({k:'place',i:0,first:true})};
  const pay=(p,k,o={})=>{G.extra+=p;ev.push({k,p,...o})},count=()=>{G.score=Math.floor(G.s/2)+G.extra},hop=()=>{me.air=true;me.vy=HOP;me.early=0;ev.push({k:'jump'})};
  G.jump=()=>{if(G.phase!=='play'||me.out)return;if(!me.air)hop();else if(G.power.wings>0&&me.flaps<1&&me.vy<6){me.flaps++;me.vy=HOP*.86;ev.push({k:'flap'})}else me.early=.16};
  function hurt(o){o.gone=true;if(G.power.roar>0){pay(10,'smash',{o});return}if(G.power.bubble){G.power.bubble=0;me.safe=1;ev.push({k:'saved',o});return}G.hearts--;me.out=.95;me.why=o.k;me.held=false;ev.push({k:'crash',o})}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;me.safe=Math.max(0,me.safe-dt);me.squash=Math.max(0,me.squash-dt);me.early=Math.max(0,me.early-dt);for(const k of['roar','wings'])if(G.power[k]>0){G.power[k]=Math.max(0,G.power[k]-dt);if(!G.power[k])ev.push({k:'spent',p:k})}
    if(me.out>0){me.out-=dt;me.y=Math.max(0,me.y-9*dt);if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}Object.assign(me,{y:0,vy:0,air:false,safe:1.7,flaps:0});G.v=Math.max(8,G.v*.7);G.things=G.things.filter(o=>o.s<G.s||o.s>G.s+9);ev.push({k:'back'})}return}
    const down=!!(inp&&inp.down);me.held=!!(inp&&inp.up);G.v+=(G.speed(G.s)+Math.max(0,G.t-100)*.12-G.v)*Math.min(1,dt*.8);G.s+=G.v*dt;const was=me.duck;me.duck=down&&!me.air;if(me.duck&&!was)ev.push({k:'duck'});
    if(me.air){me.vy-=GRAV*dt*(down?2.4:me.held&&me.vy>0?.68:1);me.y+=me.vy*dt;if(me.y<=0){me.y=0;me.vy=0;me.air=false;me.flaps=0;me.squash=.16;ev.push({k:'land'});if(me.early>0)hop()}}
    for(const o of G.things){if(o.go)o.s-=o.go*dt;const l=Math.abs(o.s-G.s),top=me.y+(me.duck?LOW:TALL);if(o.gone)continue;if(l<o.w/2+HALF-.12&&me.y<o.hi-.14&&top>o.lo+.1){if(!me.safe){hurt(o);if(me.out)return}}else if(!o.done&&o.s+o.w/2<G.s-HALF){o.done=true;pay(5,o.k==='flyer'&&o.lo>1?'under':'over_',{o})}}
    G.eggs=G.eggs.filter(q=>{const mid=me.y+(me.duck?.9:1.4);if(Math.abs(q.s-G.s)<1.15&&Math.abs(q.y-mid)<(me.duck?1.1:1.7)){G.got++;pay(5+G.babies*2,'egg',{y:q.y,n:G.got});if(G.got%NEST===0&&G.babies<4){G.babies++;ev.push({k:'baby',n:G.babies})}return false}return q.s>G.s-7});
    G.items=G.items.filter(q=>{if(Math.abs(q.s-G.s)<1.3&&Math.abs(q.y-me.y-1.4)<2){G.power[q.k]=POWERS[q.k].secs||1;ev.push({k:'item',p:q.k,y:q.y});return false}return q.s>G.s-7});
    G.things=G.things.filter(o=>o.s>G.s-10);fill();const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&G.t<130;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}count()};
  return G}
/* Made-up players for the tests: how much too early or late they are (seconds), and how often they do nothing or the wrong thing */
export const SKILL={first:{off:.085,miss:.1},beginner:{off:.062,miss:.06},middle:{off:.045,miss:.028},good:{off:.03,miss:.012}};
export function bot(k,rnd=Math.random){let o=null,off=0,miss=false,hold=0;const g=()=>(rnd()+rnd()+rnd()-1.5)*1.6;return(G,dt)=>{const m=G.me;hold=Math.max(0,hold-dt);const q=G.things.find(q=>!q.gone&&q.s+q.w/2>G.s-HALF);if(q!==o){o=q;off=g()*k.off;miss=rnd()<k.miss}if(!q||miss)return{};
  const high=q.k==='flyer'&&q.lo>1,front=(q.s-q.w/2-G.s-HALF)/(G.v+q.go),half=(q.w+HALF*2)/(G.v+q.go)/2,mid=front+half;if(high)return{down:front<.16+off};
  // the top of the jump over the middle of the thing
  const top=HOP/GRAV+(q.hi>1.35||q.w>1.6?.1:0);if(!m.air&&mid<top+off&&front>-.05&&!m.out){G.jump();hold=q.hi>1.35||q.w>1.6?.4:.05}return{up:hold>0}}}
