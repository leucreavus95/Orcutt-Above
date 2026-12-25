/* The rules of Tube Rush: ride a swim ring down a long water slide tube, steer all the way around it, dodge what blocks it and hop over the low rollers. Nothing here draws.
   s is how far along the tube something is, in meters; a is the angle around it (0 is where you start, it has no end); y is the height above the wall. One way through always stays open. */
export const R=4.2,HEARTS=4,GRAV=25,HOP=8.4,TURN=2.75,PLACE=430,PI=Math.PI,TAU=PI*2,SLOT=TAU/8;
export const PLACES=[{n:'Sunny Slide',say:'Find the open gap'},{n:'Coral Reef',say:'Turning wheels ahead'},{n:'Candy Twist',say:'Rubber ducks on the loose'},{n:'Neon Night',say:'Fast and bright. Hold on!'}];
export const POWERS={magnet:{n:'Star magnet',secs:9},turbo:{n:'Turbo ring',secs:5},bubble:{n:'Bubble shield',secs:20}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI};
export const speedAt=s=>Math.min(64,13.5+s*.0092+Math.min(3.5,s*.006));
/* What an obstacle blocks: middles of the blocked parts, and half of how wide each is */
export const arcs=o=>o.k==='wall'?o.slots.map(i=>[i*SLOT,SLOT/2]):o.k==='beam'?[[0,.2],[PI,.2]]:o.k==='fan'?[0,1,2].map(i=>[i*TAU/3,.26]):o.k==='duck'?[[0,.24]]:[];
export const angleAt=(o,t)=>o.k==='duck'?o.a+Math.sin(t*o.go+o.ph)*o.span:o.a+o.go*t;
export const blocks=(o,a,t,more=.13)=>{if(o.k==='roller')return false;const q=a-angleAt(o,t);return arcs(o).some(([m,w])=>Math.abs(wrap(q-m))<w+more)};
function maker(rnd){const r=(a,b)=>a+(b-a)*rnd(),flip=()=>rnd()<.5?-1:1;let s=36,path=0,power=170,k=0,easy=0;
  return out=>{const v=speedAt(s),hard=clamp(s/2500),late=clamp((s-2500)/3500),place=Math.floor(s/PLACE)%4;k++;let gap=v*(mix(1.5,.74,hard)-late*.2);const old=path,reach=Math.min(PI*.9,gap/v*TURN*.6);path+=r(.25,1)*flip()*reach;
    const add=(k,q)=>out.things.push({k,s,a:0,go:0,id:rnd(),...q}),c=rnd();
    if(k<4)add('wall',{a:path+PI,slots:[-1,0,1].slice(k===1?1:0,3)});
    else if(c<.17)add('roller',{});
    else if(s>PLACE*.85&&(place===1?c<.6:c<.36)){const f=rnd()<.45&&hard>.12;add(f?'fan':'beam',{a:r(0,TAU),go:flip()*r(.5,.9)*(1+hard*.7)});gap*=1.25}
    else if(s>PLACE*1.8&&(place===2?c<.72:c<.5)){const n=2+Math.round(hard*2);for(let i=0;i<n;i++)add('duck',{a:path+PI*(.45+1.1*(i+.5)/n)+r(-.15,.15),go:r(1,1.7),ph:r(0,6),span:r(.25,.5)})}
    else{const open=Math.max(2,Math.round(mix(4.6,2.3,hard)+r(-.7,.7))),n=8-open;add('wall',{a:path+PI-(n-1)/2*SLOT,slots:Array.from({length:n},(_,i)=>i)});
      // two gaps instead of one, now and then
      if(n>=4&&rnd()<.35)out.things.at(-1).slots.splice(n>>1,1)}
    if(rnd()<.62){const n=4+Math.floor(rnd()*3),hop=c<.17&&k>3;for(let i=0;i<n;i++){const f=(i+1)/n;out.stars.push(hop?{a:path,s:s+(i-(n-1)/2)*1.9,y:1.6-Math.abs(i-(n-1)/2)*.3}:{a:mix(old,path,f*f*(3-2*f)),s:s-gap*.85*(1-f),y:.7})}}
    if(s>power){out.items.push({k:['magnet','turbo','bubble'][Math.floor(rnd()*3)],a:path,s:s+gap*.4,y:.8});power=s+r(230,330)}
    else if(k>5&&rnd()<.14)out.things.push({k:'pad',a:path,s:s+gap*.42,go:0,id:rnd()});
    s+=gap;return s}}
export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:0,hearts:HEARTS,things:[],stars:[],items:[],got:0,extra:0,place:0,power:{},made:0,rush:0},ev=G.events,me=G.me={a:0,va:0,y:0,vy:0,air:false,out:0,safe:0,squash:0,dir:0},next=maker(rnd),has=k=>G.power[k]>0,fill=()=>{while(G.made<G.s+150)G.made=next(G)};
  let want=0;fill();
  G.start=()=>{G.phase='play';G.v=8;ev.push({k:'place',i:0,first:true})};
  G.hop=()=>{if(G.phase==='play'&&!me.out)want=.14};
  const count=()=>{G.score=Math.floor(G.s)+G.got*10+G.extra};
  function crash(o){if(has('bubble')){G.power.bubble=0;me.safe=1.3;o.gone=.001;ev.push({k:'saved'});return}
    G.hearts--;me.out=1.1;me.va=0;me.air=false;G.v=-10;ev.push({k:'crash',o})}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;const d=clamp(inp?.x||0,-1,1);me.dir=d;want=Math.max(0,want-dt);
    for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0){G.power[k]=0;if(k==='turbo')me.safe=1.2;ev.push({k:'spent',p:k})}}
    for(const o of G.things)if(o.gone)o.gone+=dt;
    if(me.out>0){me.out-=dt;G.v+=clamp(-G.v,-20*dt,20*dt);G.s+=G.v*dt;me.y=Math.max(0,me.y-6*dt);if(me.out<=0){if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}me.out=0;me.y=me.vy=0;me.safe=2.1;G.v=8;G.things=G.things.filter(o=>!(o.s>G.s-3&&o.s<G.s+17));ev.push({k:'back'})}count();return}
    me.safe=Math.max(0,me.safe-dt);me.squash=Math.max(0,me.squash-dt);G.rush=Math.max(0,G.rush-dt);
    const goal=speedAt(G.s)*(1+Math.max(0,G.t-190)*.005)*(has('turbo')?1.5:G.rush>0?1.22:1);G.v+=clamp(goal-G.v,-14*dt,11*dt);
    me.va+=clamp(d*TURN-me.va,-17*dt,17*dt);me.a+=me.va*dt;const was=G.s;G.s+=G.v*dt;
    if(me.air){me.vy-=GRAV*dt;me.y+=me.vy*dt;if(me.y<=0){me.y=me.vy=0;me.air=false;me.squash=.16;ev.push({k:'land'})}}
    if(!me.air&&want>0&&!has('turbo')){want=0;me.air=true;me.vy=HOP;ev.push({k:'hop'})}
    for(const o of G.things){if(o.gone||o.s<=was||o.s>G.s)continue;
      if(o.k==='pad'){if(Math.abs(wrap(me.a-o.a))<.36&&me.y<.6){G.rush=1.4;G.extra+=15;ev.push({k:'pad'})}continue}
      const hit=o.k==='roller'?me.y<.55:o.k==='duck'?me.y<1.1&&blocks(o,me.a,G.t):blocks(o,me.a,G.t);
      if(hit){if(has('turbo')){o.gone=.001;G.extra+=20;ev.push({k:'smash',o});continue}if(me.safe>0)continue;crash(o);break}
      if(me.safe<=0&&!has('turbo')&&o.k!=='roller'&&blocks(o,me.a,G.t,.3)){G.extra+=5;ev.push({k:'close'})}
      else if(o.k==='roller'){G.extra+=5;ev.push({k:'over_',s:o.s})}}
    const pull=has('magnet')?8:0;for(const q of G.stars){if(q.got)continue;const g=q.s-G.s;if(g<-2){q.got=true;continue}let da=wrap(q.a-me.a);if(pull&&Math.abs(g)<pull){const e=1-Math.exp(-dt*12);q.a-=da*e;da*=1-e;q.y+=(me.y+.7-q.y)*e}if(Math.abs(g)<.9&&Math.abs(da)<.27&&Math.abs(q.y-me.y-.7)<1.05){q.got=true;G.got++;ev.push({k:'star',a:q.a,y:q.y,n:G.got})}}
    for(const q of G.items)if(!q.got&&Math.abs(q.s-G.s)<1.1&&Math.abs(wrap(q.a-me.a))<.34&&me.y<2.2){q.got=true;G.power[q.k]=POWERS[q.k].secs;ev.push({k:'item',p:q.k})}
    const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&p<6&&G.t<200;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}
    G.things=G.things.filter(o=>o.s>G.s-6);G.stars=G.stars.filter(q=>!q.got);G.items=G.items.filter(q=>!q.got&&q.s>G.s-6);fill();count()};
  return G}
/* Made-up players for the tests: how far ahead they look, how slowly they react, how often they pick a poor angle or forget to hop */
export const SKILL={first:{see:.8,lag:.32,err:.24,miss:.2,near:.1},beginner:{see:.85,lag:.28,err:.2,miss:.15,near:.14},middle:{see:.95,lag:.23,err:.15,miss:.09,near:.18},good:{see:1.1,lag:.16,err:.1,miss:.04,near:.22}};
export function bot(k,rnd=Math.random){let wait=0,aim=0,x=0,last=null,off=0;
  return(G,dt)=>{const m=G.me;wait-=dt;const ahead=G.things.filter(o=>!o.gone&&o.k!=='pad'&&o.s>G.s).sort((a,b)=>a.s-b.s),o=ahead[0];
    if(o&&o!==last&&(o.s-G.s)/G.v<k.see){last=o;off=(rnd()-.5)*2*k.err;o.skip=rnd()<k.miss}
    if(o&&o.k==='roller'&&!o.skip&&!o.hopped&&(o.s-G.s)/G.v<.3){o.hopped=true;G.hop()}
    if(wait<=0){wait=k.lag*(.6+rnd()*.8);const w=ahead.find(o=>o.k!=='roller');aim=m.a;if(w&&(w.s-G.s)/G.v<k.see){const row=ahead.filter(q=>q.s===w.s),tt=G.t+(w.s-G.s)/G.v;let best=9;for(let i=-24;i<=24;i++){const a=m.a+i*PI/24,c=Math.abs(i)*PI/24;if(c<best&&!row.some(o=>blocks(o,a,tt,k.near+.13))){best=c;aim=a}}aim+=off*(best>.02?1:.4)}
      else{const q=G.stars.find(q=>q.s>G.s+2);if(q&&(q.s-G.s)/G.v<k.see)aim=m.a+wrap(q.a-m.a)}}
    const e=aim-m.a-m.va*.09;x=Math.abs(e)<.07?0:Math.sign(e);return{x}}}
