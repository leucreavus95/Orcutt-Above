/* The rules of Wall Dash: run straight up between two buildings, jump from wall to wall, stay clear of what sticks out and kick what flies. Nothing here draws.
   s is the height in metres; side is -1 for the left wall and 1 for the right one; x is across, the walls stand at -HALF and HALF. */
export const HALF=2.7,HEARTS=5,AIR=.36,PLACE=240,KITE=4.5;
export const PLACES=[{n:'Brick Street',say:'Tap to jump to the other wall'},{n:'Glass Towers',say:'Kick the balls while you are in the air'},{n:'Sunset Roofs',say:'Lifts go up and down now'},{n:'Above the Clouds',say:'Nobody ever ran this high'}];
export const POWERS={kite:{n:'Kite ride',secs:KITE},bubble:{n:'Soap bubble',secs:18},magnet:{n:'Star magnet',secs:9}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const speedAt=s=>Math.min(40,6.2+s*.0068+Math.max(0,s-900)*.0042+Math.min(1.2,s*.008));
function maker(rnd){const r=(a,b)=>a+(b-a)*rnd();let s=13,p=1,k=0,power=120,flew=0;
  // one row: the wall of the way stays open, and there is time to jump before the next row
  return out=>{const v=speedAt(s),hard=clamp(s/1900),gap=v*mix(1.5,.58,clamp(s/2600)),old=p,c=rnd();k++;if(rnd()<mix(.55,.72,hard))p=-p;
    const room=Math.max(.9,gap-v*(AIR+mix(.5,.1,hard))),lift=s>PLACE*1.8&&rnd()<.3;
    if(k>1&&c<.72)out.things.push({k:lift?'lift':'box',v:Math.floor(rnd()*4),side:-p,s,len:lift?1.5:Math.min(room,r(.9,mix(1.6,3.2,hard))),sway:lift?Math.min(1.1,Math.max(0,room-1.5)/2):0,go:r(1.4,2.2),ph:rnd()*6,id:rnd()});
    else if(k>3&&(s>PLACE*.7||rnd()<.3)){out.things.push({k:'ball',v:Math.floor(rnd()*3),s,len:0,go:r(1.5,2.3)*(1+hard*.4),ph:rnd()*6,id:rnd()});flew++}
    // stars lead along the open wall, or across to it
    if(rnd()<.62){const n=3+Math.floor(rnd()*3);for(let i=0;i<n;i++){const f=i/(n-1);out.stars.push(old!==p&&i===0?{x:0,s:s-gap+v*AIR*.5+.4}:{x:p*(HALF-.75),s:s-gap*.35+f*Math.min(gap*.8,n*.95)})}}
    if(k>2&&rnd()<.34)out.balloons.push({x:r(-.7,.7),s:s+gap*r(.35,.7),c:Math.floor(rnd()*5),id:rnd()});
    if(s>power){out.items.push({k:rnd()<.5?'bubble':'magnet',x:p*(HALF-.8),s:s+.3});power=s+v*r(16,24)}
    s+=gap;return s}}
export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:0,hearts:HEARTS,things:[],stars:[],balloons:[],items:[],got:0,pops:0,row:0,extra:0,place:0,power:{},made:0},ev=G.events,me=G.me={side:1,x:HALF,air:0,from:1,back:false,out:0,safe:0,kick:0,land:0},next=maker(rnd),has=k=>G.power[k]>0;let want=0;
  const fill=()=>{while(G.made<G.s+34)G.made=next(G)};fill();
  G.start=()=>{G.phase='play';G.v=3;ev.push({k:'place',i:0,first:true})};
  G.at=(o,t=G.t)=>o.s+(o.sway?Math.sin(t*o.go+o.ph)*o.sway:0);G.ballX=(o,t=G.t)=>Math.sin(t*o.go+o.ph)*(HALF-.45);
  G.tap=()=>{if(G.phase!=='play'||me.out>0||has('kite'))return;if(me.air>0&&!me.back&&me.air>.07&&me.air<AIR*.8){me.back=true;const x=me.x;me.from=-me.from;me.side=-me.side;me.air=Math.max(.001,AIR-me.air);ev.push({k:'turn',x});return}want=.16};
  const count=()=>{G.score=Math.floor(G.s)*2+G.got*10+G.extra};
  function hit(o){if(me.safe>0||has('kite'))return;if(has('bubble')){G.power.bubble=0;me.safe=1.4;o.gone=.001;ev.push({k:'saved'});return}G.hearts--;G.row=0;me.out=1;me.why=o.k;me.from=me.x;ev.push({k:'hit',o,x:me.x})}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;want=Math.max(0,want-dt);me.kick=Math.max(0,me.kick-dt);me.land=Math.max(0,me.land-dt);
    for(const l of[G.things,G.balloons])for(const o of l)if(o.gone)o.gone+=dt;
    if(me.out>0){me.out-=dt;G.v=Math.max(-2.2,G.v-dt*26);G.s=Math.max(0,G.s+G.v*dt);me.x+=(0-me.x)*(1-Math.exp(-dt*6));if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}
          // back to the wall with more room
          const free=q=>Math.min(99,...G.things.filter(o=>!o.gone&&o.side===q&&G.at(o)+o.len>G.s-.5).map(o=>o.s-G.s));me.side=free(1)>free(-1)?1:-1;me.from=0;me.air=AIR*.5;me.back=true;me.safe=2.1;G.v=5;ev.push({k:'back'})}count();return}
    me.safe=Math.max(0,me.safe-dt);for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0){G.power[k]=0;if(k==='kite'){me.safe=1.5;const free=q=>Math.min(99,...G.things.filter(o=>!o.gone&&o.side===q&&o.s+o.len>G.s-1).map(o=>o.s-G.s));me.side=free(1)>free(-1)?1:-1;me.from=0;me.air=AIR*.5;me.back=true}ev.push({k:'spent',p:k})}}
    const kite=has('kite'),goal=speedAt(G.s)*(1+Math.max(0,G.t-170)*.0085)*(kite?1.9:1);G.v+=clamp(goal-G.v,-20*dt,(kite?26:9)*dt);G.s+=G.v*dt;
    if(kite){me.air=0;me.x+=(Math.sin(G.t*2.2)*1-me.x)*(1-Math.exp(-dt*5))}
    else if(me.air>0){me.air+=dt;const f=clamp(me.air/AIR);me.x=me.from===0?mix(0,me.side*HALF,clamp((f-.5)*2)):mix(me.from*HALF,me.side*HALF,f);if(me.air>=AIR){me.air=0;me.back=false;me.x=me.side*HALF;me.land=.12;ev.push({k:'land',side:me.side})}}
    else{me.x=me.side*HALF;if(want>0){want=0;me.from=me.side;me.side=-me.side;me.air=.001;me.back=false;ev.push({k:'jump',side:me.side})}}
    const inAir=me.air>0;
    for(const o of G.things){if(o.gone||o.hit)continue;if(o.k==='ball'){const x=G.ballX(o),dx=x-me.x,dy=o.s-G.s-.1;if(kite){if(Math.abs(dy)<1.2){o.gone=.001;ev.push({k:'bump',o,x})}continue}if(Math.abs(dy)<.75&&Math.abs(dx+(inAir?0:me.side*.55))<(inAir?1.25:.72)){if(inAir){o.gone=.001;o.x=x;me.kick=.25;G.extra+=25;ev.push({k:'kick',x,s:o.s})}else{hit(o);if(me.out)break}}continue}
      const a=G.at(o);if(kite){if(G.s>a-1&&G.s<a+o.len+1){o.gone=.001;ev.push({k:'bump',o,x:o.side*HALF})}continue}
      if(G.s+.42>a&&G.s-.38<a+o.len&&o.side*me.x>HALF-1.12){if(me.safe>0)continue;o.hit=true;hit(o);if(me.out)break}}
    if(!me.out){for(const b of G.balloons)if(!b.gone&&(inAir||kite)&&Math.abs(b.x-me.x)<1.15&&Math.abs(b.s-G.s-.2)<1.05){b.gone=.001;me.kick=.2;G.pops++;G.row++;G.extra+=15;ev.push({k:'pop',x:b.x,s:b.s,n:G.row,c:b.c});if(G.row>=(G.need||6)&&!kite){G.row=0;G.power.kite=KITE;G.need=(G.need||6)+3;me.air=0;ev.push({k:'item',p:'kite'});break}}
      const pull=has('magnet')?4.5:0;for(const q of G.stars){if(q.got)continue;const a=q.s-G.s;if(a<-2){q.got=true;continue}const cx=me.x*(inAir||kite?1:1-.75/HALF);if(pull&&Math.abs(a)<pull){const e=1-Math.exp(-dt*11);q.x+=(cx-q.x)*e;q.s+=(G.s+.2-q.s)*e*.6}if(Math.abs(a)<.75&&Math.abs(q.x-cx)<(kite?2:.85)){q.got=true;G.got++;ev.push({k:'star',x:q.x,s:q.s,n:G.got})}}
      for(const q of G.items)if(!q.got&&Math.abs(q.s-G.s)<.9&&Math.abs(q.x-me.x)<1.5){q.got=true;G.power[q.k]=POWERS[q.k].secs;ev.push({k:'item',p:q.k})}}
    const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&p<5&&G.t<200;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}
    G.things=G.things.filter(o=>o.s+o.len>G.s-9&&!(o.gone>1.3));G.balloons=G.balloons.filter(o=>o.s>G.s-8&&!(o.gone>.4));G.stars=G.stars.filter(q=>!q.got);G.items=G.items.filter(q=>!q.got&&q.s>G.s-7);fill();count()};
  return G}
/* ---------- made-up players: they look up the wall and jump when something comes, some too late ---------- */
export const SKILL={first:{see:.62,off:.36,miss:.3,kick:.25},beginner:{see:.68,off:.28,miss:.19,kick:.4},middle:{see:.72,off:.2,miss:.09,kick:.65},good:{see:.72,off:.13,miss:.035,kick:.9}};
export function bot(q,rnd=Math.random){let seen=new Map(),wait=0;return(G,dt)=>{const m=G.me;wait-=dt;if(m.out||m.air>0||wait>0||G.power.kite>0)return{};const v=Math.max(4,G.v),plan=o=>{if(!seen.has(o))seen.set(o,{miss:rnd()<q.miss,at:q.see+(rnd()-.65)*2*q.off,kick:rnd()<q.kick});return seen.get(o)};if(seen.size>300)seen=new Map();
  const busy=(side,a,b)=>G.things.some(o=>!o.gone&&!o.hit&&o.side===side&&G.at(o)+o.len+.5>a&&G.at(o)-.6<b);
  for(const o of G.things){if(o.gone||o.hit||o.s<G.s-1)continue;const w=plan(o),t=((o.side?G.at(o):o.s)-G.s)/v;if(o.k==='ball'){if(t>0&&t<AIR*.6&&w.kick&&!busy(-m.side,G.s+v*AIR*.6,G.s+v*(AIR+.3))){G.tap();wait=.1;return{}}continue}
    if(o.side===m.side&&!w.miss&&t<Math.max(.12,w.at)&&t>-.1&&!busy(-m.side,G.s+v*AIR*.6,G.s+v*(AIR+.12))){G.tap();wait=.12+rnd()*q.off;return{}}}
  for(const b of G.balloons)if(!b.gone&&rnd()<q.kick*.2){const t=(b.s-G.s)/v;if(t>.08&&t<.28&&!busy(-m.side,G.s+v*AIR*.5,G.s+v*(AIR+.5))){G.tap();wait=.15;return{}}}return{}}}
