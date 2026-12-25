/* The rules of Note Hop: you hop from tile to tile, always one hop for each beat of the music, and move to the side to land on the next one. Every landing plays the next note. Nothing here draws.
   Tile i lies at row i and at x (meters to the right of the middle), and is w wide. */
export const HEARTS=5,EDGE=4.2,PLACE=100;
export const PLACES=[{n:'Music Room',say:'Land on every tile'},{n:'City Lights',say:'Some tiles slide!'},{n:'Under the Sea',say:'Follow the melody'},{n:'Star Stage',say:'The grand finale!'}];
export const POWERS={wide:{n:'Wide tiles',secs:8},magnet:{n:'Tile magnet',secs:6},bubble:{n:'Bubble shield'}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd(),int=(a,b)=>Math.floor(r(a,b+1));
  const G={phase:'ready',score:0,events:[],t:0,n:0,u:0,tiles:[],hearts:HEARTS,place:0,row:0,best:0,got:0,extra:0,power:{},note:7},ev=G.events,me=G.me={x:0,vx:0,out:0,safe:0,sq:0};
  // seconds for one hop: the music gets faster
  G.beat=()=>mix(.68,.37,clamp(G.n/380))/(1+Math.max(0,G.t-140)*.0045);
  let x=0,gift=int(14,20),star=4;
  function more(){const i=G.tiles.length?G.tiles[G.tiles.length-1].i+1:0,hard=clamp((i-12)/330);const last=G.tiles[G.tiles.length-1],q={i,x,x0:x,w:i<3?2.6:mix(2.5,1.35,clamp(i/300)),go:0,far:0,id:rnd()};
    if(i>PLACE*.9&&rnd()<mix(.1,.32,hard)){q.go=r(1.2,2);q.far=r(.4,.9)}
    // never further than a student can get to in one hop, also when both tiles slide
    if(i>2){const far=Math.min(mix(1.6,3.2,hard),3.1-q.far-last.far),wide=EDGE-.4-q.far;let nx=x+r(-far,far);if(rnd()<.18)nx=x;if(Math.abs(nx)>wide)nx=x-(nx-x);nx=clamp(nx,-wide,wide);x=clamp(nx,x-far,x+far);q.x=q.x0=x}
    if(--gift<=0){gift=int(24,34);q.gift=['wide','magnet','bubble'][int(0,2)]}else if(--star<=0){star=int(3,7);q.star=true}G.tiles.push(q)}
  const fill=()=>{while(!G.tiles.length||G.tiles[G.tiles.length-1].i<G.n+26)more()};fill();G.at=i=>G.tiles[i-G.tiles[0].i];
  G.xOf=(q,t=G.t)=>q.go?q.x0+Math.sin(t*q.go+q.id*9)*q.far:q.x;G.wOf=q=>q.w+(G.power.wide>0?.9:0);
  G.start=()=>{G.phase='play';ev.push({k:'place',i:0,first:true})};const count=()=>{G.score=G.n+G.extra};
  function land(){const q=G.at(G.n+1),d=me.x-G.xOf(q),w=G.wOf(q);let hit=Math.abs(d)<w/2+.28;if(!hit&&(me.safe>0||G.power.bubble)){if(!(me.safe>0)){G.power.bubble=0;ev.push({k:'saved'})}me.x=G.xOf(q);me.vx=0;hit=true}
    if(!hit){G.hearts--;G.row=0;me.out=1;ev.push({k:'crash',near:Math.abs(d)<w/2+.8});return}
    G.n++;G.u-=1;me.sq=.14;G.row++;G.best=Math.max(G.best,G.row);const mid=Math.abs(d)<Math.min(.34,w*.2)&&!(G.power.magnet>0);G.note=clamp(G.note+int(-2,2),0,14);if(mid)G.extra+=2;ev.push({k:'land',i:q.i,x:me.x,mid,row:G.row,note:G.note});
    if(G.row%25===0){G.extra+=G.row;ev.push({k:'row',n:G.row,p:G.row})}
    if(q.star){q.star=false;G.got++;G.extra+=5;ev.push({k:'star',n:G.got})}if(q.gift){const k=q.gift;q.gift=null;G.power[k]=POWERS[k].secs||1;ev.push({k:'item',p:k})}
    if(G.tiles[0].i<G.n-8)G.tiles.splice(0,1);fill();const p=Math.floor(G.n/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&G.t<170;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}count()}
  // inp.x: -1 to 1 with keys, or inp.to: where the finger or the mouse wants you to be
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;me.sq=Math.max(0,me.sq-dt);for(const k of['wide','magnet'])if(G.power[k]>0){G.power[k]=Math.max(0,G.power[k]-dt);if(!G.power[k])ev.push({k:'spent',p:k})}
    if(me.out>0){me.out-=dt;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}const q=G.at(G.n);G.u=0;me.x=G.xOf(q);me.vx=0;me.safe=G.beat()*2.2;ev.push({k:'back'})}return}
    me.safe=Math.max(0,me.safe-dt);const q=G.at(G.n+1);if(G.power.magnet>0)me.x+=(G.xOf(q)-me.x)*(1-Math.exp(-dt*9));
    else if(inp&&inp.to!==undefined&&inp.to!==null){const w=clamp(inp.to,-EDGE-.6,EDGE+.6),d=(w-me.x)*(1-Math.exp(-dt*16));me.vx=0;me.x+=clamp(d,-15*dt,15*dt)}else{const u=inp&&inp.x||0;me.vx+=(u*9.2-me.vx)*(1-Math.exp(-dt*(u?16:22)));me.x=clamp(me.x+me.vx*dt,-EDGE-.8,EDGE+.8)}
    G.u+=dt/G.beat();if(G.u>=1)land()};
  return G}
/* Made-up players for the tests: seconds until they react to the next tile, by how much they miss, how often they do not look */
export const SKILL={first:{slow:.21,off:.62,miss:.03},beginner:{slow:.16,off:.5,miss:.018},middle:{slow:.12,off:.4,miss:.01},good:{slow:.08,off:.32,miss:.005}};
export function bot(k,rnd=Math.random){let n=-1,wait=0,off=0;const g=()=>(rnd()+rnd()+rnd()-1.5)*1.15;return(G,dt)=>{if(G.n!==n){n=G.n;wait=k.slow*(.6+rnd()*.8);off=g()*k.off*2;if(rnd()<k.miss)off+=2.2}wait-=dt;if(wait>0)return{x:0};const q=G.at(G.n+1),left=(1-G.u)*G.beat(),d=G.xOf(q,G.t+left)+off-G.me.x-G.me.vx*.05;return{x:Math.abs(d)<.12?0:Math.sign(d)}}}
