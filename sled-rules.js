/* The rules of Sled Day: slide down a snowy hill, steer around trees, jump logs and cracks in the ice, do flips off the ramps. Nothing here draws.
   s is how far down the hill something is, in metres; x is across it (the run is 2 * WIDE wide); y is the height above the snow. The hill is made up fresh as you slide, and one way down always stays open. */
export const WIDE=7,HEARTS=4,GRAV=24,JUMP=8.8,LIFT=12.2,FLIP=.62,RAMP={w:1.7,l:3.4,h:1.15},PLACE=430,SIDE=9.5;
export const PLACES=[{n:'Pine Hill',say:'Steer around the trees'},{n:'Snowman Park',say:'Rolling snowballs ahead'},{n:'Ice Canyon',say:'Jump over the cracks in the ice'},{n:'Northern Lights',say:'Fast and dark. Hold on!'}];
export const POWERS={magnet:{n:'Present magnet',secs:9},rocket:{n:'Rocket sled',secs:5},shield:{n:'Snowflake shield',secs:20}};
export const KIND={tree:{r:.5,y1:5},man:{r:.72,y1:2.1},rock:{r:.85,y1:.8},ball:{r:1,y1:2},log:{y1:.6}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const speedAt=s=>Math.min(44,12+s*.0062+Math.min(3.5,s*.006));
function maker(rnd){const r=(a,b)=>a+(b-a)*rnd();let s=34,path=0,power=190,k=0;
  // one row across the hill; the open way wanders from row to row, no faster than you can steer
  return out=>{const v=speedAt(s),hard=clamp(s/2600),gap=v*mix(1.25,.56,hard),place=Math.floor(s/PLACE)%4;k++;const old=path;path=clamp(path+r(-1,1)*Math.min(gap/v*SIDE*.62,8),-WIDE+1.3,WIDE-1.3);
    const add=(k,x,q)=>out.things.push({k,x,s:s+r(-1.6,1.6),id:rnd(),...q}),clear=mix(1.9,1.45,hard),spots=n=>{const l=[];for(let i=0;i<n*4&&l.length<n;i++){const x=r(-WIDE+.4,WIDE-.4);if(Math.abs(x-path)>clear+.6&&l.every(q=>Math.abs(q-x)>1.5))l.push(x)}return l};
    const c=rnd(),many=2+Math.round(hard*2.4+rnd());let gifts=true;
    if(k>3&&c<.2){// a log lies across the way
      const w=r(1.7,2.6);out.things.push({k:'log',x:path+r(-.5,.5),s,w,id:rnd()});for(const x of spots(many))if(Math.abs(x-path)>w+1)add('tree',x)}
    else if(k>3&&c<.32+hard*.06){const x=clamp(path,-WIDE+RAMP.w+.3,WIDE-RAMP.w-.3);out.things.push({k:'ramp',x,s,id:rnd()});gifts=false;const T=2*LIFT/GRAV;for(let i=1;i<7;i++){const t=T*i/7.4;out.gifts.push({x,s:s+RAMP.l+t*v,y:RAMP.h+LIFT*t-GRAV*t*t/2+.4})}for(const q of spots(2))if(Math.abs(q-x)>3)add('tree',q);
      // sometimes a crack in the ice waits right behind the ramp
      if(s>PLACE&&rnd()<.5)out.things.push({k:'crack',s:s+RAMP.l+2.2,len:Math.min(v*.5,r(4,9)),x:0,id:rnd()});s+=v*.55}
    else if(s>PLACE*.9&&(place>=2||rnd()<.3)&&c<.5)out.things.push({k:'crack',s,x:0,len:mix(2.6,4.6,hard),id:rnd()});
    else if(place%4===1&&c<.72||s>PLACE*2&&c<.6){const b=1+(hard>.4&&rnd()<.5);for(let i=0;i<b;i++)out.things.push({k:'ball',x0:0,x:0,s:s+i*5,span:WIDE-1.2,go:r(1,1.5)*(1+hard*.5),ph:rnd()*6,id:rnd()});for(const x of spots(1))add('man',x)}
    else for(const x of spots(many+1))add(rnd()<(place===1?.55:.14)?'man':rnd()<.3?'rock':'tree',x);
    if(gifts&&rnd()<.55){const n=3+Math.floor(rnd()*3),hop=c<.2;for(let i=0;i<n;i++){const f=i/n;out.gifts.push({x:mix(old,path,hop?1:f),s:hop?s+(i-(n-1)/2)*1.9:s-gap*(1-f)*.8,y:hop?1.5-Math.abs(i-(n-1)/2)*.35:.45})}}
    if(s>power){out.items.push({k:['magnet','rocket','shield'][Math.floor(rnd()*3)],x:path,s:s+gap*.5,y:.8});power=s+r(230,330)}
    s+=gap;return s}}
export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:0,hearts:HEARTS,things:[],gifts:[],items:[],got:0,flips:0,extra:0,place:0,power:{},made:0},ev=G.events,me=G.me={x:0,y:0,vx:0,vy:0,air:false,flip:0,out:0,safe:0,slow:0,squash:0,high:false,dir:0},next=maker(rnd);
  const fill=()=>{while(G.made<G.s+150)G.made=next(G)};
  const has=k=>G.power[k]>0;fill();
  G.start=()=>{G.phase='play';G.v=8;ev.push({k:'place',i:0,first:true})};
  G.ballX=(o,t=G.t)=>Math.sin(t*o.go+o.ph)*o.span;
  G.ground=(x,s)=>{for(const o of G.things)if(o.k==='ramp'&&s>=o.s&&s<=o.s+RAMP.l&&Math.abs(x-o.x)<RAMP.w+.25)return RAMP.h*(s-o.s)/RAMP.l;return 0};
  let want=0;
  G.jump=()=>{if(G.phase!=='play'||me.out)return;want=.13};
  const count=()=>{G.score=Math.floor(G.s)+G.got*10+G.extra};
  function crash(o){if(me.safe>0)return;if(has('shield')&&o.k!=='crack'){G.power.shield=0;me.safe=1.3;o.gone=.001;ev.push({k:'saved',x:me.x});return}
    G.hearts--;me.out=1.15;me.flip=0;me.why=o.k;me.vx=0;G.v=o.k==='crack'?8:-9.5;if(o.k!=='crack'&&o.k!=='ball')o.hit=true;ev.push({k:'crash',o,x:me.x})}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;const d=clamp(inp?.x||0,-1,1);want=Math.max(0,want-dt);me.dir=d;
    for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0){G.power[k]=0;if(k==='rocket')me.safe=1.2;ev.push({k:'spent',p:k})}}
    for(const o of G.things)if(o.gone)o.gone+=dt;
    if(me.out>0){me.out-=dt;G.v+=clamp(-G.v,-22*dt,22*dt);G.s+=G.v*dt;me.y=Math.max(0,me.y+(me.vy-=GRAV*dt)*dt);if(me.why==='crack')me.y=0;if(me.out<=0){if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}me.out=0;me.y=me.vy=0;me.air=false;me.safe=2.2;G.v=7;const near=G.things.find(o=>o.k==='crack'&&o.s<G.s+1.5&&o.s+o.len>G.s-1);if(near)G.s=near.s+near.len+1.2;G.things=G.things.filter(o=>!(o.s>G.s-3&&o.s<G.s+15));ev.push({k:'back'})}count();return}
    me.safe=Math.max(0,me.safe-dt);me.slow=Math.max(0,me.slow-dt);me.squash=Math.max(0,me.squash-dt);
    const goal=speedAt(G.s)*(has('rocket')?1.45:1)*(me.slow>0?.6:1);G.v+=clamp(goal-G.v,-16*dt,9*dt);
    me.vx+=clamp(d*SIDE-me.vx,-46*dt,46*dt)*(me.air?.62:1);me.x+=me.vx*dt;if(Math.abs(me.x)>WIDE){me.x=Math.sign(me.x)*WIDE;if(Math.abs(me.vx)>3)ev.push({k:'bank',x:me.x});me.vx*=-.45}
    const was=G.s;G.s+=G.v*dt;const g0=G.ground(me.x,was),g=G.ground(me.x,G.s);
    if(!me.air){if(g0>.8&&g===0){me.air=true;me.high=true;me.vy=LIFT;me.y=g0;want=0;ev.push({k:'ramp'})}else{me.y=g;if(want>0&&!has('rocket')){want=0;me.air=true;me.high=false;me.vy=JUMP;ev.push({k:'jump'})}}}
    else{me.vy-=GRAV*dt;me.y+=me.vy*dt;if(want>0&&!me.flip&&(me.vy>-3||me.y>1.4)&&(me.y>.5||me.high)){want=0;me.flip=.001;ev.push({k:'flip'})}
      if(me.y<=g&&me.vy<0){me.y=g;me.air=false;me.squash=.16;const done=me.flip>=FLIP;ev.push({k:'land',high:me.high,x:me.x});if(me.flip&&!done){me.slow=1;ev.push({k:'wobble'})}if(done){G.flips++;const p=50*Math.min(5,G.row=(G.row||0)+1);G.extra+=p;ev.push({k:'trick',p})}else G.row=0;me.flip=0;me.vy=0;me.high=false}}
    if(me.flip)me.flip+=dt;
    for(const o of G.things){if(o.gone||o.hit||o.k==='ramp')continue;
      if(o.k==='crack'){if(G.s>o.s+.35&&G.s<o.s+o.len-.35&&!me.air&&!has('rocket')&&g===0){if(me.safe>0)continue;crash(o);break}continue}
      if(o.k==='ball')o.x=G.ballX(o);const K=KIND[o.k],dx=Math.abs(me.x-o.x),r=o.k==='log'?0:K.r;
      const inS=o.k==='log'?was-.8<o.s+.3&&G.s+.8>o.s-.3:Math.abs(o.s-G.s)<r+.55||was<o.s&&G.s>o.s,inX=o.k==='log'?dx<o.w+.3:dx<r+.36;
      if(inS&&inX&&me.y<K.y1-.1){if(has('rocket')&&o.k!=='ramp'){o.gone=.001;G.extra+=20;ev.push({k:'smash',o});continue}if(me.safe>0)continue;crash(o);break}
      if(!o.near&&was<o.s&&G.s>=o.s&&o.k!=='log'&&dx<r+1&&me.safe<=0&&!has('rocket')&&me.y<K.y1){o.near=true;G.extra+=5;ev.push({k:'close',x:o.x})}}
    const pull=has('magnet')?7:0;for(const q of G.gifts){if(q.got)continue;const a=q.s-G.s;if(a<-2.5){q.got=true;continue}if(pull&&Math.abs(a)<pull){const e=1-Math.exp(-dt*11);q.x+=(me.x-q.x)*e;q.y+=(me.y+.6-q.y)*e;q.s+=(G.s-q.s)*e*.5}if(Math.abs(a)<.95&&Math.abs(q.x-me.x)<.95&&Math.abs(q.y-me.y-.5)<1.15){q.got=true;G.got++;ev.push({k:'gift',x:q.x,y:q.y,s:q.s,n:G.got})}}
    for(const q of G.items)if(!q.got&&Math.abs(q.s-G.s)<1.2&&Math.abs(q.x-me.x)<1.25&&me.y<2.2){q.got=true;G.power[q.k]=POWERS[q.k].secs;if(q.k==='rocket'){me.air=false;me.flip=0}ev.push({k:'item',p:q.k})}
    const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&p<6;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}
    G.things=G.things.filter(o=>o.s+(o.len||RAMP.l)>G.s-14&&!(o.gone>1.2));G.gifts=G.gifts.filter(q=>!q.got);G.items=G.items.filter(q=>!q.got&&q.s>G.s-8);fill();count()};
  return G}
/* ---------- made-up players: they look some metres ahead for the emptiest way ---------- */
export const SKILL={first:{late:.3,off:.75,see:.95,miss:.24},beginner:{late:.22,off:.5,see:1.15,miss:.14},middle:{late:.13,off:.3,see:1.4,miss:.06},good:{late:.06,off:.12,see:1.7,miss:.015}};
export function bot(q,rnd=Math.random){let think=0,goal=0,last=null,skip=null;return(G,dt)=>{const m=G.me;think-=dt;
  if(think<=0){think=q.late*(.6+rnd()*.8);let best=1e9;for(let i=-13;i<=13;i++){const x=i*.5;let c=Math.abs(x-m.x)*.5+Math.abs(x)*.05;for(const o of G.things){const a=(o.s-G.s)/Math.max(8,G.v);if(a<-.05||a>q.see||o.gone)continue;if(o.k==='crack')continue;if(o.k==='ramp'){if(Math.abs(o.x-x)<1.2)c-=3;continue}const ox=o.k==='ball'?G.ballX(o,G.t+a):o.x,w=o.k==='log'?o.w+.4:KIND[o.k].r+.75,near=Math.abs(ox-x);if(near<w)c+=o.k==='log'?2:30*(1.3-a/q.see);
        if(o.k!=='log'&&Math.sign(ox-m.x)!==Math.sign(ox-x)&&a*8<Math.abs(ox-m.x)+1)c+=16}
      for(const g of G.gifts){const a=(g.s-G.s)/G.v;if(a>0&&a<.9&&Math.abs(g.x-x)<.8)c-=.8}if(c<best){best=c;goal=x+(rnd()-.5)*2*q.off}}}
  for(const o of G.things){if(o===last||o.gone||o.k!=='log'&&o.k!=='crack'&&o.k!=='rock')continue;const a=(o.s-G.s)/G.v;if(a>0&&a<.2+rnd()*.05*(1+q.off)&&(o.k==='crack'||Math.abs(o.x-m.x)<(o.w||.9)+.5)){last=o;if(rnd()>q.miss)G.jump()}}
  if(m.high&&!m.flip&&m.vy<9&&m.vy>4&&rnd()<.3)G.jump();const d=goal-m.x;return{x:Math.abs(d)<.12?0:clamp(d*1.6,-1,1)}}}
