/* The rules of Museum Dash: magnet shoes shoot you from wall to wall through the tunnels of a museum, always until something stops you, while foam rises from below. Nothing here draws.
   The tunnels are cells: W wide, rows going up without an end. They are dug one dash after another, so there is always a way on. */
export const W=9,FAST=21,HEARTS=4,PLACE=64;
export const PLACES=[{n:'Dinosaur Hall',say:'Dash from wall to wall'},{n:'Space Wing',say:'Wait for the light beams'},{n:'Art Gallery',say:'Robot guards on patrol'},{n:'Crystal Vault',say:'The foam gets faster!'}];
export const POWERS={freeze:{n:'Frozen foam',secs:7},magnet:{n:'Star magnet',secs:10},bubble:{n:'Bubble shield'}};
export const DIRS={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const beamOn=(b,t)=>(t+b.ph)%b.every<b.on;
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd(),int=(a,b)=>Math.floor(r(a,b+1));
  const G={phase:'ready',score:0,events:[],t:0,rows:new Map(),stars:new Map(),beams:[],bots:[],items:[],way:[],foam:-5,far:0,got:0,hearts:HEARTS,place:0,power:{},dashes:0},ev=G.events,me=G.me={x:4,y:1,dir:null,face:[0,-1],tx:4,ty:1,ox:4,oy:1,out:0,safe:0,want:null,wait:0,land:0};
  const row=y=>{let l=G.rows.get(y);if(!l)G.rows.set(y,l=Array(W).fill(0));return l},dig=(x,y)=>{row(y)[x]=1};G.open=(x,y)=>x>=0&&x<W&&!!(G.rows.get(y)&&G.rows.get(y)[x]);
  let X=4,Y=1,gift=9,step=0;for(let x=2;x<7;x++)dig(x,1);
  const star=(x,y)=>{if(!(x===4&&y===1))G.stars.set(x+','+y,{x,y})};
  function more(){// one dash to the side and one dash up
    const hard=clamp(Y/330),first=step===0,d=X<2?1:X>W-3?-1:rnd()<.5?1:-1,room=d>0?W-1-X:X,len=first?2:int(2,Math.min(room,6)),x2=X+d*len;
    if(!first)for(let i=1;i<=len;i++)dig(X+d*i,Y);
    // a short tunnel the wrong way, sometimes with something in it
    const back=d>0?X:W-1-X;if(!first&&back>0&&rnd()<.5){const n=int(1,Math.min(back,3));for(let i=1;i<=n;i++){dig(X-d*i,Y);if(rnd()<.7)star(X-d*i,Y)}if(--gift<=0){gift=int(7,11);G.items.push({k:['freeze','magnet','bubble'][int(0,2)],x:X-d*n,y:Y});G.stars.delete((X-d*n)+','+Y)}}
    const xEnd=first?2+(d>0?4:0):x2;if(!first||1)for(let i=1;i<=Math.abs(xEnd-X);i++)star(X+d*i,Y);
    G.way.push({x:X,y:Y,go:d>0?'right':'left'},{x:xEnd,y:Y,go:'up'});const up=int(2,rnd()<.4?5:3);for(let i=1;i<=up;i++){dig(xEnd,Y+i);if(rnd()<.85)star(xEnd,Y+i)}
    const place=Math.floor(Y/PLACE)%4,n=Math.abs(xEnd-X);if(step>5){const c=rnd();
      if(c<mix(.12,.34,hard)+(place===1?.12:0)){const flat=n>=3&&rnd()<.5,every=r(1.7,2.3);G.beams.push(flat?{x:X+d*int(1,n-1),y:Y,flat:false,every,on:every*mix(.4,.55,hard),ph:r(0,2),id:rnd()}:{x:xEnd,y:Y+int(1,up-1),flat:true,every,on:every*mix(.4,.55,hard),ph:r(0,2),id:rnd()})}
      else if(c>1-(mix(.02,.24,hard)+(place===2?.14:0))&&up>=3&&Y>PLACE*.7)G.bots.push({x:xEnd,y:Y+int(1,up-1),every:r(2.6,3.4)*(1-hard*.25),ph:r(0,9),id:rnd()})}
    X=xEnd;Y+=up;step++}
  const fill=()=>{while(Y<G.me.y+24)more()};fill();
  // how far a robot is from the middle of the tunnel: it waits behind its door, rolls across, waits behind the other one
  G.botAt=(b,t=G.t)=>{const u=(t/b.every*2+b.ph)%2,f=u<1?u:2-u;return clamp((f-.5)*5.2,-1.5,1.5)};
  G.start=()=>{G.phase='play';ev.push({k:'place',i:0,first:true})};G.go=d=>{if(G.phase==='play'&&!me.out){me.want=d;me.wait=.3}};
  const count=()=>{G.score=G.far*5+G.got*5},safeRow=()=>me.y-6;
  function hurt(why){if(me.safe>0)return;if(G.power.bubble){G.power.bubble=0;me.safe=1.5;if(why==='foam')G.foam=Math.min(G.foam,me.y-6);ev.push({k:'saved'});return}
    G.hearts--;me.out=.75;me.why=why;me.dir=null;me.want=null;ev.push({k:'crash',why,x:me.x,y:me.y})}
  G.step=(dt)=>{if(G.phase!=='play')return;G.t+=dt;me.safe=Math.max(0,me.safe-dt);me.land=Math.max(0,me.land-dt);me.wait=Math.max(0,me.wait-dt);for(const k of['freeze','magnet'])if(G.power[k]>0){G.power[k]=Math.max(0,G.power[k]-dt);if(!G.power[k])ev.push({k:'spent',p:k})}
    if(me.out>0){me.out-=dt;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}me.x=me.ox;me.y=me.oy;me.safe=1.8;me.face=me.oface||[0,-1];G.foam=Math.min(G.foam,me.y-6.5);ev.push({k:'back'})}return}
    if(!me.dir&&me.want&&me.wait>0){const[dx,dy]=DIRS[me.want];let x=me.x,y=me.y;while(G.open(x+dx,y+dy)&&Math.abs(y+dy-me.y)<40){x+=dx;y+=dy}if(x!==me.x||y!==me.y){me.ox=me.x;me.oy=me.y;me.oface=me.face;me.tx=x;me.ty=y;me.dir=me.want;me.face=[dx,dy];G.dashes++;ev.push({k:'dash',d:me.want,x:me.x,y:me.y})}else if(me.face[0]!==dx||me.face[1]!==dy){me.face=[dx,dy];ev.push({k:'turn'})}me.want=null}
    if(me.dir){const[dx,dy]=DIRS[me.dir],l=Math.abs(me.tx-me.x)+Math.abs(me.ty-me.y),s=Math.min(l,FAST*dt);me.x+=dx*s;me.y+=dy*s;if(l-s<1e-6){me.x=me.tx;me.y=me.ty;me.dir=null;me.land=.14;ev.push({k:'land',x:me.x,y:me.y,d:me.face})}}
    const reach=G.power.magnet>0?3.4:.6;for(const[key,q]of G.stars){if(q.y<me.y-9){G.stars.delete(key);continue}const l=Math.hypot(q.x-me.x,q.y-me.y);if(l<.6){G.stars.delete(key);G.got++;ev.push({k:'star',x:q.x,y:q.y,n:G.got})}else if(l<reach){const e=1-Math.exp(-dt*12);q.x+=(me.x-q.x)*e;q.y+=(me.y-q.y)*e}}
    for(const q of G.items)if(!q.got&&Math.hypot(q.x-me.x,q.y-me.y)<.6){q.got=true;G.power[q.k]=POWERS[q.k].secs||1;ev.push({k:'item',p:q.k,x:q.x,y:q.y})}
    for(const b of G.beams)if(Math.abs(b.x-me.x)<.55&&Math.abs(b.y-me.y)<.55&&beamOn(b,G.t)){hurt('beam');break}
    if(!me.out)for(const b of G.bots)if(b.x===me.x&&Math.abs(b.y-me.y)<.6&&Math.abs(G.botAt(b))<.72){hurt('bot');break}
    if(!(G.power.freeze>0)){const h=me.y;G.foam=Math.max(G.foam+(.62+clamp(G.far/360)*1.5+Math.max(0,G.t-165)/60*.95)*dt,h-11)}if(!me.out&&me.y-.55<G.foam)hurt('foam');
    const at=Math.floor(me.y+.01);if(at>G.far){G.far=at;const p=Math.floor(at/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&G.t<200;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}fill();for(const y of G.rows.keys()){if(y<at-26)G.rows.delete(y);else break}for(const k of['beams','bots','items','way'])G[k]=G[k].filter(q=>q.y>at-20)}count()};
  return G}
/* Made-up players for the tests: how long they think at every stop, how often they pick a wrong way, how often they wait for a beam or a robot */
export const SKILL={first:{think:.62,wrong:.24,care:.55},beginner:{think:.46,wrong:.17,care:.7},middle:{think:.31,wrong:.09,care:.84},good:{think:.2,wrong:.04,care:.94}};
export function bot(k,rnd=Math.random){let wait=.6,care=true,slip=false,was='';return(G,dt)=>{const m=G.me;if(m.dir||m.out)return{};wait-=dt;const at=m.x+','+m.y;if(at!==was){was=at;wait=k.think*(.55+rnd()*.9);care=rnd()<k.care;slip=rnd()<k.wrong}if(wait>0)return{};
  const w=G.way.find(q=>q.x===m.x&&q.y===m.y);let go=w&&w.go;if(!go)go=G.way.some(q=>q.y===m.y&&q.x>m.x)?'right':G.way.some(q=>q.y===m.y)?'left':'up';if(slip){slip=false;go=['left','right','up'][Math.floor(rnd()*3)]}
  else if(care){const[dx,dy]=DIRS[go];for(let i=1;i<9;i++){const x=m.x+dx*i,y=m.y+dy*i;if(!G.open(x,y))break;const t=G.t+i/FAST;for(const b of G.beams)if(b.x===x&&b.y===y&&([-.09,-.05,0,.05,.09].some(o=>beamOn(b,t+o))))return{};for(const b of G.bots)if(b.x===x&&b.y===y&&[-.09,0,.09].some(o=>Math.abs(G.botAt(b,t+o))<.8))return{}}}
  G.go(go);wait=.12+rnd()*.15;return{}}}
