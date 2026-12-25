/* The rules of Late Bell: run to school on three lanes, jump, slide, change lanes and run over the roofs of the buses. Nothing here draws.
   s is how far along the street something is, in metres; x is across it, lanes lie LANE apart at -1, 0 and 1; y is up. The street is made up fresh as you run, and one way through it always stays open. */
export const LANE=2.3,HEARTS=3,G0=34,JUMP=11.6,TALL=1.55,LOW=.72,SLIDE=.62,BUS=2.75,RAMP=4.6,PLACE=420,PTS={star:10};
export const PLACES=[{n:'Garden Street',say:'The bell rings any minute. Run!'},{n:'Market Street',say:'Mind the shop signs'},{n:'Autumn Park',say:'Buses come your way now'},{n:'School Hill at Dusk',say:'Almost there. Faster!'}];
export const POWERS={magnet:{n:'Lunchbox magnet',secs:9},shoes:{n:'Spring shoes',secs:11},board:{n:'Skateboard',secs:16},rocket:{n:'Paper rocket',secs:6.5}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// how fast you run after d metres
export const speedAt=d=>Math.min(34,12.5+d*.0056+Math.min(3,d*.004));
/* Things in the way. low: jump it. high: slide under it. bus: go round it, or over it from a ramp. */
export const KIND={low:{w:1.75,l:.5,y0:0,y1:.82},high:{w:2.1,l:.35,y0:.95,y1:3.1},bus:{w:1.95,y0:0,y1:BUS},van:{w:1.9,y0:0,y1:2.25}};

function maker(rnd){const r=(a,b)=>a+(b-a)*rnd(),way=[1],end=[0,0,0];let k=0,s=34,power=170;
  const lane=i=>{while(way.length<=i){const l=way[way.length-1],go=rnd()<.62;way.push(go?l===1?(rnd()<.5?0:2):1:l)}return way[i]};
  // one row of the street: at least the lane of the way stays open, or can be jumped or slid
  return function next(out){const v=speedAt(s),hard=clamp(s/2200),gap=v*mix(1.12,.66,hard),p=lane(k),q=lane(k+1),stars=out.stars,things=out.things;
    const free=(l,a,b)=>{for(let j=Math.floor((a-s)/gap)-1;j<=Math.ceil((b-s)/gap);j++)if(k+j>=0&&lane(k+j)===l)return false;return end[l]<a-.5};
    const step=rnd()<(k<3?0:.45+hard*.3)?(rnd()<.5?'low':'high'):null;if(step&&end[p]<s)things.push({k:step,l:p,s,len:KIND[step].l,v:Math.floor(rnd()*3)});
    for(let l=0;l<3;l++)if(l!==p&&end[l]<s-1){const c=rnd();if(c<.16+(1-hard)*.14)continue;
      if(c<.62&&k>1){const cars=1+(rnd()<.45)+(rnd()<.2),len=cars*9.4-.4,ramp=rnd()<.42,a=ramp?s-RAMP:s;if(free(l,a,s+len+1)){things.push({k:'bus',l,s,len,cars,ramp,c:Math.floor(rnd()*3)});end[l]=s+len+1;if(ramp){const y=BUS+.9;for(let i=0;i<Math.min(14,Math.floor(len/2));i++)stars.push({x:l,s:s+1+i*2,y});if(rnd()<.35&&s>300){out.items.push({k:pick(['magnet','shoes','board']),l,s:s+len-1.5,y})}}continue}}
      if(c<.76&&s>PLACE*1.2){const u=r(6,9),D=62,a=s-D*u/(v+u)-4;if(free(l,a,s+10)&&end[l]<a){things.push({k:'bus',l,s,s0:s,len:9,cars:1,go:u,D,c:3});end[l]=s+10;continue}}
      if(c<.86&&free(l,s,s+6)){things.push({k:'van',l,s,len:4.6,c:Math.floor(rnd()*5)});end[l]=s+5.6;continue}
      things.push({k:rnd()<.5?'low':'high',l,s,len:.5,v:Math.floor(rnd()*3)})}
    // stars along the way: over a jump they make a bow, and to the next lane they lead across
    if(rnd()<.72&&end[p]<s){const n=5;for(let i=0;i<n;i++){const f=i/(n-1)-.5;stars.push({x:p,s:s+f*v*.55,y:step==='low'?1.1+1.5*(1-4*f*f):step==='high'?.55:.9})}}
    if(s>power&&k>4){power=s+r(260,380);const l=q;out.items.push({k:pick(['magnet','shoes','board','board','rocket']),l,s:s+gap*.5,y:.9})}
    k++;s+=gap;out.end=s};
  function pick(l){return l[Math.floor(rnd()*l.length)]}function mix(a,b,t){return a+(b-a)*t}}

export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:12,hearts:HEARTS,stars:[],things:[],items:[],end:0,power:{},got:0,place:0,far:0,stats:{jumps:0,best:0}},ev=G.events,make=maker(rnd);
  const me=G.me={l:1,x:0,y:0,vy:0,down:true,air:0,slide:0,want:null,ask:0,out:0,safe:0,trip:0,since:9,from:1,shift:0,on:null,fly:0,drop:false,jt:0};
  const more=()=>{while(G.end<G.s+190)make(G)};
  G.start=()=>{G.phase='play';more();ev.push({k:'place',i:0,first:true})};
  // left, right, up, down
  G.press=a=>{if(G.phase!=='play'||me.out)return;me.want=a;me.ask=.17};
  const X=l=>(l-1)*LANE,has=k=>G.power[k]>0;
  // the ground under a spot, for someone whose feet are at y
  const top=(x,y,s)=>{let h=0,on=null;for(const o of G.things){if(o.k!=='bus'&&o.k!=='van'||Math.abs(x-X(o.l))>KIND[o.k].w/2+.18)continue;const K=KIND[o.k];if(o.ramp&&s>o.s-RAMP&&s<=o.s){const q=(s-o.s+RAMP)/RAMP*K.y1;if(y>=q-.75&&q>h){h=q;on=o}}if(s>o.s&&s<o.s+o.len+.25&&y>=K.y1-.55&&K.y1>h){h=K.y1;on=o}}return[h,on]};G.top=top;
  function act(a){if(a==='left'||a==='right'){const l=me.l+(a==='left'?-1:1);if(l<0||l>2){if(me.since>.35){me.since=0;me.trip=.3;ev.push({k:'edge'})}return true}me.from=me.l;me.l=l;me.shift=.18;ev.push({k:'lane'});return true}
    if(me.fly>0)return true;
    if(a==='up'){if(!me.down&&me.air>.1)return false;me.vy=JUMP*(has('shoes')?1.38:1);me.down=false;me.air=1;me.slide=0;me.jt=0;G.stats.jumps++;ev.push({k:'jump',high:has('shoes')});return true}
    if(!me.down){me.vy=Math.min(me.vy,-17);me.drop=true;return true}me.slide=SLIDE;ev.push({k:'slide'});return true}
  function hit(o,side){if(me.safe>0||me.fly>0)return;if(side){me.l=me.from;me.shift=.18;if(me.since<3.2)return crash(o);me.since=0;me.trip=.55;G.v*=.86;ev.push({k:'trip',o});return}crash(o)}
  function crash(o){if(has('board')){G.power.board=0;me.safe=1.6;ev.push({k:'saved',o});return}G.hearts--;me.out=1.35;me.since=9;for(const q in G.power)G.power[q]=0;ev.push({k:'crash',o})}
  G.step=dt=>{if(G.phase!=='play')return;G.t+=dt;
    for(const o of G.things)if(o.go&&!me.out&&(o.live||G.s>o.s0-o.D)){if(!o.live){o.live=true;ev.push({k:'honk',o})}o.s-=o.go*dt}
    if(me.out){me.out-=dt;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';ev.push({k:'over'});return}me.safe=2.4;me.y=0;me.vy=0;me.down=true;me.slide=0;G.v=Math.max(11,G.v*.72);
        // back on a lane that is free, a little further on
        let best=me.l,far=-1;for(let l=0;l<3;l++){const o=G.things.filter(o=>o.l===l&&o.s+o.len>G.s-.5&&(o.k==='bus'||o.k==='van')).sort((a,b)=>a.s-b.s)[0],d=o?o.s-(o.ramp?RAMP:0)-G.s:99;if(d>far){far=d;best=l}}me.l=me.from=best;me.x=X(best);me.shift=0;G.things=G.things.filter(o=>o.l!==best||o.s-(o.ramp?RAMP:0)>G.s+13||o.s+o.len<G.s-1);ev.push({k:'back'})}return}
    const goal=speedAt(G.s)*(me.fly>0?1.45:1);G.v+=(goal-G.v)*(1-Math.exp(-dt*(me.trip>0?.3:.9)));G.s+=G.v*dt;more();me.safe=Math.max(0,me.safe-dt);me.trip=Math.max(0,me.trip-dt);me.since+=dt;me.slide=Math.max(0,me.slide-dt);me.jt+=dt;
    for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0)ev.push({k:'spent',p:k})}
    me.ask-=dt;if(me.want&&me.ask<=0)me.want=null;if(me.want&&act(me.want))me.want=null;
    const goX=X(me.l),was=me.x,rate=LANE/.15*dt;me.x+=clamp(goX-me.x,-rate,rate);me.shift=Math.max(0,me.shift-dt);
    if(me.fly>0){me.fly-=dt;me.y+=((me.fly>.55?6.6:me.y)-me.y)*(1-Math.exp(-dt*5));me.vy=0;me.down=false;me.air=1;if(me.fly<=0){me.safe=1.3;me.vy=-1;ev.push({k:'spent',p:'rocket'})}}
    else{me.vy-=G0*dt;const y0=me.y;me.y+=me.vy*dt;const[h,on]=top(me.x,Math.max(me.y,y0),G.s);if(me.y<=h&&me.vy<=0||me.down&&h>me.y-.02&&h-me.y<.7){if(!me.down){ev.push({k:'land',hard:me.vy<-13,h});if(me.drop){me.slide=SLIDE;me.drop=false}}me.y=h;me.vy=0;me.down=true;me.air=0;me.on=on}else{me.air+=dt;if(me.down&&me.y-h>.06){me.down=false;if(me.vy<0&&y0-h>.6)me.vy=-1.5}}}
    // running into things
    if(me.fly<=0)for(const o of G.things){if(o.hit||o.s>G.s+1||o.s+o.len<G.s-.1)continue;const K=KIND[o.k],w=K.w/2+.24;if(Math.abs(me.x-X(o.l))>w)continue;if(G.s<o.s-.18)continue;const hi=me.y+(me.slide>0?LOW:TALL);if(me.y>=K.y1-(o.k==='low'?.18:.56)||hi<=K.y0+.03)continue;if(o.ramp&&G.s<o.s)continue;
      const side=(o.k==='bus'||o.k==='van')&&Math.abs(was-X(o.l))>=w-.02&&Math.abs(goX-me.x)>.01&&G.s>o.s+.25;if(me.safe>0)continue;hit(o,side);if(!side)o.hit=true;else me.x=was;break}
    const reach=has('magnet')?9:0;
    for(const q of G.stars){if(q.got||q.s>G.s+9)continue;q.X??=X(q.x);const ds=q.s-G.s,mid=me.y+(me.slide>0?.4:.8);if(reach&&ds<reach&&ds>-2||q.pull){q.pull=true;const f=Math.min(1,dt*13);q.X+=(me.x-q.X)*f;q.y+=(mid-q.y)*f;q.s+=(G.s+.4-q.s)*f}if(Math.abs(ds)<.75+G.v*dt&&Math.abs(q.X-me.x)<.95&&Math.abs(q.y-mid)<1.05){q.got=true;G.got++;G.chain=(G.chain||0)+1;ev.push({k:'star',x:q.X,y:q.y,s:q.s,n:G.got})}}
    for(const q of G.items){if(!q.got&&Math.abs(q.s-G.s)<.8+G.v*dt&&Math.abs(X(q.l)-me.x)<1&&Math.abs(q.y-me.y-.8)<1.4){q.got=true;if(q.k==='rocket'){me.fly=POWERS.rocket.secs;me.slide=0;let l=me.l;for(let i=0;i<34;i++){if(i%6===5)l=clamp(l+(rnd()<.5?-1:1),0,2);G.stars.push({x:l,s:G.s+14+i*4.1,y:7.4})}}G.power[q.k]=POWERS[q.k].secs;ev.push({k:'item',p:q.k})}}
    G.things=G.things.filter(o=>o.s+o.len>G.s-16);G.stars=G.stars.filter(q=>!q.got&&q.s>G.s-8);G.items=G.items.filter(q=>!q.got&&q.s>G.s-8);
    G.score=Math.floor(G.s)+G.got*PTS.star;const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;if(p<6&&G.hearts<HEARTS){G.hearts++;ev.push({k:'place',i:p,heal:true})}else ev.push({k:'place',i:p})}};
  return G}

/* ---------- made-up players: they look a second ahead, choose a lane, and press a little early or late ---------- */
export const SKILL={first:{see:.55,late:.17,miss:.2},beginner:{see:.7,late:.12,miss:.11},middle:{see:.95,late:.08,miss:.05},good:{see:1.25,late:.04,miss:.012}};
export function bot(q,rnd=Math.random){let think=0;const X=l=>(l-1)*LANE,seen=new Map();return(G,dt)=>{const m=G.me;if(m.out||G.phase!=='play')return;if(m.fly>0)return;
  const ahead=(l,y)=>G.things.filter(o=>o.l===l&&o.s+o.len>G.s-.2&&o.s-(o.ramp?RAMP:0)<G.s+G.v*q.see).filter(o=>!(o.k==='bus'&&(y>BUS-.6||o.ramp&&G.s<o.s-RAMP))).sort((a,b)=>a.s-b.s)[0];
  const cost=l=>{const o=ahead(l,m.y);let c=l===m.l?0:.25;if(o){const t=(o.s-G.s)/(G.v+(o.go||0));c+=o.k==='bus'||o.k==='van'?t<.12?99:6/(t+.25):.5}const st=G.stars.some(s=>s.x===l&&s.s>G.s&&s.s<G.s+G.v*q.see);return c-(st?.35:0)};
  think-=dt;if(think<=0&&m.shift<=0){think=q.late+rnd()*q.late*2;const l=m.l,o=[l,l-1,l+1].filter(k=>k>=0&&k<3).map(k=>[cost(k),k]);if(l!==1&&o.length)o.push([cost(2-l)+(cost(1)>40?99:.8),2-l]);o.sort((a,b)=>a[0]-b[0]);const w=o[0][1];if(w!==l)G.press(w<l?'left':'right')}
  const o=ahead(m.l,m.y);if(o&&(o.k==='low'||o.k==='high')){let e=seen.get(o);if(!e){e={skip:rnd()<q.miss,at:.24+(rnd()-.5)*q.late*2.2};seen.set(o,e)}const t=(o.s-G.s)/G.v;if(!e.skip&&!e.done&&t<e.at&&m.down){e.done=true;G.press(o.k==='low'?'up':'down')}}}}
