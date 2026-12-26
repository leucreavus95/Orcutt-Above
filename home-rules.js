/* What happens in Home Run Recess: pitches, swings, the flight of the ball, the classmates in the field, rounds and points. Nothing here draws; home3d.js does.
   Metres and seconds. Home plate is at 0,0 and the field lies toward -z. The batter stands at -x and bats to the left when early, to the right when late. */
export const FT=3.28;/* distances are shown in feet */
export const PITCHER=-13.5,FENCE=40,WALL=-58,LAG=.1,GRAV=9.8,HEARTS=2,BALLS=8,ROUNDS=8,ZONE={x:.42,lo:.62,hi:1.32};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),D=Math.PI/180;
export const POWERS={
  big:{n:'Giant bat',d:'A bat as long as you are. Much easier to hit the ball.'},
  fire:{n:'Fire bat',d:'Perfect hits catch fire and fly much further.'},
  triple:{n:'Triple ball',d:'Good hits burst into three balls.'},
  watch:{n:'Stopwatch',d:'The ball slows down just before it reaches you.'},
  bouncy:{n:'Bouncy ball',d:'The ball bounces high, sometimes right over the fence.'},
  butter:{n:'Butter gloves',d:'Half of the catches slip out of their hands.'},
  magnet:{n:'Window magnet',d:'Balls bend toward windows, balloons and the bell.'}};
// the pitchers, one for each round; kinds: what they throw. t: how long the ball flies
export const PITCHERS=[
  {n:'Lefty Lou',kinds:['fast','slow'],t:.98,wide:.1},{n:'Curveball Cam',kinds:['fast','curve','curve'],t:.94,wide:.16},{n:'Sneaky Sam',kinds:['fast','slow','drop'],t:.88,wide:.2},{n:'Coach Heat',kinds:['heat','fast','heat','slow'],t:.86,wide:.12,boss:1},
  {n:'Wobble Wes',kinds:['wobble','curve','fast'],t:.86,wide:.2},{n:'Dropper Dee',kinds:['drop','heat','slow'],t:.82,wide:.22},{n:'The Freezer',kinds:['stop','fast','curve'],t:.82,wide:.2},{n:'Coach Heat',kinds:['heat','stop','wobble','heat'],t:.76,wide:.18,boss:1}];
export const KIND={fast:'Straight ball',slow:'Slow ball',curve:'Curveball',drop:'Drop ball',heat:'Fastball',wobble:'Wobble ball',stop:'Stop and go'};
// windows of the school behind the fence: 2 rows
export const WINDOWS=[];for(const y of[3.1,7.1])for(let i=-7;i<=7;i++)if(i)WINDOWS.push({x:i*3.5,y,w:2.4,h:2,k:'window'});
export const BELL={x:0,y:13.4,r:1.5,k:'bell'};
const SPOTS=[[-13,-24],[0,-29],[13,-24]];   // where the three classmates in the field wait
/* the way of a pitch: u 0 to 1 */
export function pitchAt(p,u){let v=u;if(p.k==='stop')v=u<.42?u*1.15:u<.68?.483+(u-.42)*.35:.574+(u-.68)*1.331;const x=p.x*v-.28*(1-v)+(p.k==='curve'?Math.sin(Math.PI*Math.pow(v,1.5))*p.c*1.25:p.k==='wobble'?Math.sin(v*Math.PI*4)*.42*(1-v)*Math.min(1,v*4):0),h=p.k==='drop'?1.5*Math.pow(v,.8)*(1-Math.pow(v,3)):p.k==='slow'?1.55*Math.sin(Math.PI*v)*.75:.55*Math.sin(Math.PI*v)*.55;return{x,y:1.55+(p.y-1.55)*v+h,z:PITCHER+.35+(-PITCHER-.35)*v}}
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],balls:[],men:[],windows:WINDOWS.map(w=>({...w,broken:0})),bell:0,pitch:null,t:0,wait:0,swing:-1,streak:0,goal:null,left:0,done:0,stats:{hr:0,smash:0,best:0,perfect:0,pitches:0,rounds:0},x:0,y:0,z:0};
  G.men=SPOTS.map(([x,z],i)=>({i,x,z,hx:x,hz:z,vx:0,vz:0,act:'',actT:9,tall:.94+.06*((i*7)%3)/2}));G.balloons=[];
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R();
  const has=k=>G.powers.has(k);
  function goalOf(n){const boss=PITCHERS[n%8].boss,lvl=Math.floor(n/8),k=boss?'hr':['hr','smash','dist'][n%4],m=n+lvl*2;return k==='hr'?{k,n:boss?(n>4?6:5):2+Math.floor(m*.75),t:'home runs'}:k==='smash'?{k,n:2+Math.floor(m*.6),t:'things smashed'}:{k,n:Math.round((170+m*22)*FT/50)*50,t:'feet of flight'}}
  G.start=()=>{round()};
  function round(){G.goal=goalOf(G.round);G.done=0;G.left=BALLS;G.balls=[];G.pitch=null;G.who=PITCHERS[G.round%PITCHERS.length];G.phase='intro';G.wait=2.3;G.swing=-1;for(const w of G.windows)w.broken=0;
    G.balloons=[];const n=2+(G.goal.k==='smash'?2:0);for(let i=0;i<n;i++)G.balloons.push({k:'balloon',x:rr(-22,22),y:rr(7,13),z:rr(-46,-34),r:1.25,c:i,s:rr(.5,1.1)*(R()<.5?-1:1),on:true,ph:R()*6});ev('round',{goal:G.goal,who:G.who})}
  function throwIt(){const W=G.who,k=W.kinds[Math.floor(R()*W.kinds.length)],lvl=Math.floor(G.round/8),f=G.first?1:Math.pow(.94,lvl);let wide=G.stats.pitches>2&&R()<W.wide,x=rr(-.3,.3),y=rr(.78,1.2);if(wide)x=(R()<.5?-1:1)*rr(.85,1.05);
    const t=W.t*f*(k==='heat'?.8:k==='slow'?1.32:k==='stop'?1.25:1);G.pitch={k,x,y,wide,t,at:0,u:0,c:R()<.5?-1:1,gone:false};G.phase='pitch';G.stats.pitches++;ev('throw',{p:G.pitch})}
  const win=()=>(has('big')?.125:.09)*(G.round<2?1:.72);
  function hit(err){const w=win(),q=1-Math.abs(err)/w,p=G.pitch,perfect=Math.abs(err)<(has('big')?.036:.028),good=q>.38;
    let v=perfect?30.5:16+15*q,la=perfect?31:18+(p.y-.98)*34+rr(-6,9)+(q<.3?(R()<.5?26:-16):0),az=clamp(err/w,-1,1)*47+(perfect?rr(-15,15):p.x*9+rr(-2,2));if(p.wide){v*=.55;az+=Math.sign(p.x)*22;la-=8}
    const fire=perfect&&has('fire');if(fire)v*=1.2;G.balls=[];const n=has('triple')&&q>.38&&!p.wide?3:1;
    for(let i=0;i<n;i++){const a=(az+(i?(i===1?-15:15):0))*D,l=(la+(i?rr(-3,4):0))*D,s=v*(i?.95:1);G.balls.push({x:p.x*.5,y:p.y,z:-.35,vx:Math.sin(a)*Math.cos(l)*s,vy:Math.sin(l)*s,vz:-Math.cos(a)*Math.cos(l)*s,fire,main:!i,sure:perfect&&!i,t:0,far:0,b:0,over:false,dead:false,foul:Math.abs(az)>46,caught:null})}
    G.phase='fly';G.wait=0;p.gone=true;if(perfect)G.stats.perfect++;ev('hit',{q,perfect,fire,foul:G.balls[0].foul,az,wide:p.wide});plan()}
  // where a ball comes down
  function lands(b){let{x,y,z,vx,vy,vz}=b,t=0;while(y>.9&&t<7||vy>0){fly({},0);const s=Math.hypot(vx,vy,vz),k=.0042*s/30;vx-=vx*k;vy-=vy*k+GRAV/30;vz-=vz*k;x+=vx/30;y+=vy/30;z+=vz/30;t+=1/30}return{x,z,t}}
  const fly=()=>{};
  function plan(){const free=new Set(G.men);for(const m of G.men)m.go=null;for(const b of G.balls){if(b.foul)continue;const L=lands(b);b.land=L;if(Math.hypot(L.x,L.z)>FENCE+1)continue;let best=null,bd=1e9;for(const m of free){const d=Math.hypot(m.x-L.x,m.z-L.z);if(d<bd){bd=d;best=m}}if(best){best.go={b,x:L.x,z:L.z};free.delete(best)}}}
  function smash(b,o,pts){if(o.k==='window')o.broken=1;else if(o.k==='balloon')o.on=false;G.stats.smash++;add(pts);if(G.goal.k==='smash')G.done++;ev('smash',{o,x:b.x,y:b.y,z:b.z,pts})}
  const add=n=>{G.score+=Math.round(n)};
  function moveBall(b,dt){b.t+=dt;if(b.dead)return;const s=Math.hypot(b.vx,b.vy,b.vz),k=.0042*s*dt;b.vx-=b.vx*k;b.vy-=b.vy*k+GRAV*dt;b.vz-=b.vz*k;
    if((has('magnet')||b.sure)&&!b.foul&&b.t>.35){let T=null,bd=has('magnet')?9:4;for(const o of[...G.balloons.filter(o=>o.on),...G.windows.filter(w=>!w.broken).map(w=>Object.assign(w,{z:WALL})),{...BELL,z:WALL-2}]){const t=(o.z-b.z)/Math.min(-1,b.vz);if(t<=.1||t>2.2)continue;const d=Math.hypot(b.x+b.vx*t-o.x,(b.y+b.vy*t-GRAV*t*t/2-o.y)*.8);if(d<bd){bd=d;T={o,t}}}if(T){const{o,t}=T;b.vx+=clamp(o.x-(b.x+b.vx*t),-4,4)*dt*2.2/Math.max(.35,t)*1.4;b.vy+=clamp(o.y-(b.y+b.vy*t-GRAV*t*t/2),-4,4)*dt*2.2/Math.max(.35,t)*1.4}}
    const oz=b.z;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(!b.landed)b.far=Math.max(b.far,Math.hypot(b.x,b.z));
    if(!b.foul){for(const o of G.balloons)if(o.on&&Math.hypot(b.x-o.x,b.y-o.y,b.z-o.z)<o.r+.35)smash(b,o,60);
      if(!b.over&&b.y>0&&Math.hypot(b.x,b.z)>FENCE&&!b.landed0){if(b.y>1.9){b.over=true;homer(b)}else{b.vx*=-.3;b.vz*=-.3;b.x+=b.vx*dt*4;b.z+=b.vz*dt*4;ev('bonk',{b})}}
      if(oz>WALL&&b.z<=WALL&&Math.abs(b.x)<28&&b.y<10.6){const w=G.windows.find(w=>!w.broken&&Math.abs(w.x-b.x)<w.w/2+.45&&Math.abs(w.y-b.y)<w.h/2+.45);b.z=WALL+.05;if(w){smash(b,w,80);b.dead=true;b.gone=true}else{b.vz*=-.3;b.vx*=.4;ev('bonk',{b})}}
      if(b.z<WALL-.6&&Math.hypot(b.x-BELL.x,b.y-BELL.y)<BELL.r+.8&&!b.bell){b.bell=true;G.bell=1.6;b.vz*=-.3;add(200);G.stats.smash++;if(G.goal.k==='smash')G.done+=2;ev('bell',{x:b.x,y:b.y,z:b.z})}}
    // a classmate under it
    if(b.t>.45&&!b.foul&&!b.over&&!b.slip)for(const m of G.men)if(Math.hypot(m.x-b.x,m.z-b.z)<1.05&&b.y<2.05&&b.y>.1&&!b.landed){if(has('butter')&&R()<.5){b.slip=true;b.vx*=-.2;b.vz*=.2;b.vy=4;m.act='drop';m.actT=0;ev('slip',{m});continue}b.caught=m;b.dead=true;b.x=m.x;b.y=1.9;b.z=m.z;m.act='catch';m.actT=0;ev('caught',{m,b});return}
    if(b.y<.12){b.y=.12;const first=!b.landed;if(first){b.landed=true;b.at={x:b.x,z:b.z}}if(first&&!b.over&&!b.foul){const n=Math.round(b.far*FT);add(n/2/FT);if(G.goal.k==='dist')G.done+=n;G.stats.best=Math.max(G.stats.best,n);ev('land',{b,n})}b.b++;const up=has('bouncy')?.86:.42;if(Math.abs(b.vy)*up>1.4){b.vy=-b.vy*up;const f=has('bouncy')?.93:.62;b.vx*=f;b.vz*=f}else{b.vy=0;b.vx*=1-dt*2.4;b.vz*=1-dt*2.4;if(Math.hypot(b.vx,b.vz)<1.5||b.b>40)b.dead=true}}
    if(b.t>6.5||Math.abs(b.x)>75||b.z<-90)b.dead=true}
  function homer(b){G.stats.hr++;G.streak++;const n=100+(G.streak>1?25*Math.min(8,G.streak-1):0);add(n);if(G.goal.k==='hr')G.done++;ev('homer',{b,n,streak:G.streak,bounced:!!b.landed})}
  function flown(b){if(b.foul||b.paid)return;b.paid=true;if(b.over){const n=Math.round(b.far*FT);if(!b.landed||b.gone){if(G.goal.k==='dist'&&!b.landed)G.done+=n}G.stats.best=Math.max(G.stats.best,n)}}
  function after(){for(const b of G.balls)flown(b);if(G.balls.length&&!G.balls.some(b=>b.over))G.streak=0;if(!G.balls.length)G.streak=0;G.pitch=null;
    if(G.done>=G.goal.n){const n=100+G.left*30+(G.who.boss?100:0);add(n);G.stats.rounds++;G.phase='won';G.wait=2.2;G.champ=G.round===ROUNDS-1;if(G.champ)add(500+G.hearts*250);ev('won',{n,left:G.left,champ:G.champ});return}
    if(G.left<=0){G.hearts--;G.phase='lost';G.wait=2;ev('lost',{hearts:G.hearts,done:G.done,need:G.goal.n});return}
    G.phase='wind';G.wait=1.15;G.balls=[];ev('wind')}
  G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});round()};
  G.speedOf=()=>{const p=G.pitch;return has('watch')&&p&&p.u>.62&&p.u<1.02?.55:1};
  G.step=(dt,I)=>{G.t+=dt;if(G.phase==='over')return;const sw=(I.hit.swing||0)>0;G.bell=Math.max(0,G.bell-dt);for(const m of G.men)m.actT+=dt;
    for(const o of G.balloons){o.ph+=dt;o.x+=o.s*dt;if(Math.abs(o.x)>24)o.s=-Math.sign(o.x)*Math.abs(o.s)}
    if(G.swing>=0)G.swing+=dt;if(G.swing>.75)G.swing=-1;
    if(sw&&G.swing<0&&(G.phase==='pitch'||G.phase==='wind')){G.swing=0;ev('swing');if(G.phase==='pitch'&&G.pitch){G.pitch.err=null;G.pitch.pressAt=G.pitch.at}}
    if(G.phase==='pitch'){const p=G.pitch,rate=G.speedOf();p.at+=dt*rate;p.u=p.at/p.t;
      if(G.swing>=0&&!p.judged&&G.swing>=LAG){p.judged=true;const err=p.pressAt===undefined?-.5:(p.pressAt-p.t)/rate+LAG;G.err=err;if(Math.abs(err)<win()){hit(err);return}p.missed=true;ev('miss',{early:err<0,err})}
      // the hit is worked out when bat and ball meet; a ball that is past is gone
      if(p.u>1.32){G.left-=p.wide&&!p.judged?0:1;if(p.wide&&!p.judged){add(15);ev('eye')}else if(!p.judged)ev('looked');G.balls=[];after();return}}
    else if(G.phase==='fly'){for(const b of G.balls)moveBall(b,dt);field(dt);if(G.balls.every(b=>b.dead||b.foul&&b.t>1.3||b.landed&&!has('bouncy')&&b.t>.5||b.over&&b.landed)){G.wait+=dt;if(G.wait>.75){G.left--;after()}}}
    else{if(G.phase!=='won')for(const m of G.men)m.go=null;field(dt);for(const b of G.balls)if(!b.dead)moveBall(b,dt);G.wait-=dt;if(G.wait<=0){if(G.phase==='intro'){G.phase='wind';G.wait=1.3;ev('wind')}else if(G.phase==='wind')throwIt();else if(G.phase==='won'&&G.champ){G.phase='over';ev('over')}else if(G.phase==='won'){const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));if(!l.length){G.round++;round();return}G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}else if(G.phase==='lost'){if(G.hearts<=0||G.round===ROUNDS-1){G.phase='over';ev('over')}else{G.round++;round()}}}}};
  function field(dt){for(const m of G.men){const T=m.go&&!m.go.b.caught?m.go:{x:m.hx,z:m.hz,home:true},dx=T.x-m.x,dz=T.z-m.z,d=Math.hypot(dx,dz),top=T.home?2.6:6.2+Math.min(1.6,G.round*.12),want=m.act==='catch'&&m.actT<1?0:Math.min(top,d*4),k=1-Math.exp(-dt*7);m.vx+=((d>.08?dx/d*want:0)-m.vx)*k;m.vz+=((d>.08?dz/d*want:0)-m.vz)*k;m.x+=m.vx*dt;m.z+=m.vz*dt}}
  return G}
// players for the tests: how exactly they press (s), how often they fall for a wide ball
export const SKILL={first:{s:.075,wide:.7,late:.02},beginner:{s:.052,wide:.45,late:.01},middle:{s:.034,wide:.2,late:0},good:{s:.02,wide:.05,late:0}};
export function bot(k,R=Math.random){let p=null,at=0,go=true;const g=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.283*R());return G=>{const I={hit:{},on:{}};if(G.phase!=='pitch')return I;if(p!==G.pitch){p=G.pitch;at=g()*k.s+k.late;go=!p.wide||R()<k.wide}const rate=G.speedOf();if(go&&!p.done&&(p.at-p.t)/rate>=at-LAG){p.done=true;I.hit.swing=1}return I}}
