/* What happens in Hallway Bowling: the walk along the line, the swinging arrow, the rolling ball, the glue bottles, things in the way, two balls a round. Nothing here draws; pins3d.js does.
   Metres and seconds. The line is z 0, the ball rolls towards -z, the first bottle stands at z -LEN. */
export const LEN=13,LANE=1.6,BACK=-16.4,HEARTS=3,START=2.7,RUN=.78,PR=.105,BR=.19,SPEED=7.6,BALLS=2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),S=.5;
export const POWERS={
  giant:{n:'Giant ball',d:'Your ball is as big as a beach ball and as heavy as a rock.'},
  split:{n:'Triple ball',d:'Halfway down the hall your ball turns into three.'},
  fire:{n:'Comet ball',d:'A burning ball that smashes everything out of its way.'},
  rails:{n:'Bouncy rails',d:'Rails pop up beside the lane. No more balls in the gutter.'},
  popper:{n:'Party popper',d:'The first bottle you hit goes off with a bang and blows the others over.'},
  boomer:{n:'Boomerang ball',d:'The ball bounces off the back wall and rolls through again.'}};
const TRI=[[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-3,3],[-1,3],[1,3],[3,3]].map(([x,z])=>[x*S/2,z*S*.87]);
export const RACKS={tri:TRI,two:[-1,1].flatMap(s=>[[s*.95,0],[s*.7,.45],[s*1.2,.45],[s*.95,.9],[s*.95,1.35]]),row:Array.from({length:10},(_,i)=>[(i-4.5)*.31,Math.abs(i-4.5)*.1]),zig:Array.from({length:10},(_,i)=>[-1.17+i*.26,i*.26]),ring:Array.from({length:10},(_,i)=>i?[Math.sin(i/9*6.283)*.85,1.1-Math.cos(i/9*6.283)*.85]:[0,1.1]),back:TRI.map(([x,z])=>[x*1.1,1.35-z])};
export const ROUNDS=[
  {rack:'tri',need:7,n:'Ten glue bottles'},
  {rack:'tri',need:8,n:'Wet floor',ob:[['sign',.55,-7]]},
  {rack:'two',need:7,n:'Two gangs'},
  {rack:'tri',need:8,n:'The library cart',ob:[['cart',0,-7.5,1.05,1.25]]},
  {rack:'row',need:9,n:'The long wall',ob:[['puddle',.5,-5],['puddle',-.6,-8.5]]},
  {rack:'back',need:9,n:'Signs everywhere',ob:[['sign',-.95,-4.5],['sign',.8,-6],['sign',-.35,-9]]},
  {rack:'tri',need:10,n:'The mat moves',ob:[['cart',0,-6.5,1.05,1.5]],sway:[1,1.7]},
  {rack:'ring',need:9,n:'Two carts',ob:[['cart',0,-5,1,1.7],['cart',0,-9,1,2,2]]},
  {rack:'zig',need:9,n:'The slippery hall',ob:[['puddle',0,-4],['sign',-.7,-7],['sign',.75,-8.2],['puddle',.4,-10]]},
  {rack:'two',need:10,n:'Gangs on the move',ob:[['sign',0,-6],['cart',0,-9,1.05,1.6]],sway:[.45,1.7]},
  {rack:'row',need:10,n:'The wall must go',ob:[['cart',0,-5,1.1,1.8],['cart',0,-9,1.1,2.1,3]],sway:[.4,1.5]},
  {rack:'back',need:10,n:'The last ten',ob:[['sign',-.8,-4.5],['cart',0,-6.5,1.1,2],['cart',0,-9.5,1.05,2.3,1]],sway:[.8,1.8]}];
const PICKS=[1,3,5,7,9];
export function newGame(R=Math.random,o={}){
  const G={phase:'aim',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],pins:[],balls:[],obs:[],men:[],t:0,wait:0,ang:0,at:0,ball:0,down:0,streak:0,run:0,stats:{strikes:0,spares:0,pins:0,best:0}};
  const me={i:0,x:0,y:0,z:START,vx:0,vz:0,tall:1,face:Math.PI};G.me=me;G.men=[me];
  const ev=(k,e={})=>G.events.push({k,...e}),has=k=>G.powers.has(k);
  G.tries=()=>BALLS;G.up=()=>G.pins.filter(p=>p.up).length;
  function rack(){const r=G.L=ROUNDS[G.round];G.pins=RACKS[r.rack].map(([x,z],i)=>({i,x,z:-LEN-z,x0:x,z0:-LEN-z,vx:0,vz:0,up:true,fall:0,y:0,vy:0,a:0,yaw:R()*6,w:0,gone:false}));G.obs=(r.ob||[]).map(([k,x,z,a=0,w=0,p=0],i)=>({i,k,x,z,x0:x,a,w,p,r:k==='cart'?.48:k==='puddle'?.55:.24,vx:0,vy:0,vz:0,y:0,hit:false}));G.ball=0;G.down=0;G.balls=[];G.first=0;ev('rack',{L:r})}
  function aim(){G.phase=G.ball?'aim':'intro';G.wait=1.5;G.at=0;G.res=null;G.a0=R()<.5?0:Math.PI;ev('aim',{n:G.ball})}
  G.start=()=>{rack();aim()};G.choose=k=>{G.powers.add(k);ev('power',{p:k});G.round++;rack();aim()};
  const swing=()=>Math.sin(G.at*(1.75+G.round*.12)+G.a0)*.165;
  function release(){const g=has('giant'),r=g?.34:BR,sp=SPEED*(has('fire')?1.25:1),b={x:clamp(me.x+.0,-LANE+r,LANE-r),y:r,z:me.z-.55,r,m:g?16:5.2,vx:Math.sin(G.ang)*sp,vz:-Math.cos(G.ang)*sp,on:true,gut:0,back:false,slip:0,main:true,roll:0};G.balls=[b];G.phase='roll';G.rt=0;G.calm=0;G.popped=false;G.cut=false;ev('release',{b})}
  // two round things meet: a moves and maybe b too
  function bump(a,b,ma,mb,ra,rb,e){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.001,l=ra+rb-d;if(l<=0)return 0;const nx=dx/d,nz=dz/d,v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz,t=ma+mb;a.x-=nx*l*mb/t;a.z-=nz*l*mb/t;b.x+=nx*l*ma/t;b.z+=nz*l*ma/t;if(v<=0)return 0;const j=(1+e)*v*ma*mb/t;a.vx-=nx*j/ma;a.vz-=nz*j/ma;b.vx+=nx*j/mb;b.vz+=nz*j/mb;return v}
  function topple(p,v,by){if(!p.up)return;p.up=false;p.fall=.02;p.a=Math.atan2(p.vx,p.vz);p.vy=clamp(v*.28,.2,2.6)*(.6+R()*.8);p.w=(R()-.5)*v*2.4;G.hits=(G.hits||0)+1;ev('pin',{p,v,by});
    if(by&&has('popper')&&!G.popped){G.popped=true;ev('pop',{p});for(const q of G.pins)if(q!==p&&!q.gone){const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.1;if(d<1.25){const k=(1.5-d)*3.2;q.vx+=dx/d*k;q.vz+=dz/d*k;q.vy=2.2;topple(q,k)}}}}
  function sub(dt){
    for(const b of G.balls){if(!b.on)continue;if(b.gut){b.z+=b.vz*dt;b.x+=(b.gut*(LANE+.24)-b.x)*Math.min(1,dt*9);b.y+=(b.r-.17-b.y)*Math.min(1,dt*9);if(b.z<BACK+.4){b.on=false;ev('end',{b})}continue}
      b.x+=b.vx*dt;b.z+=b.vz*dt;
      if(Math.abs(b.x)>LANE-(has('rails')?b.r:0)&&b.z>BACK+.9){const s=Math.sign(b.x);if(has('rails')){if(b.vx*s>0){b.x=s*(LANE-b.r);b.vx*=-.8;ev('rail',{b,s})}}else{b.gut=s;b.vz=Math.min(-4,b.vz);b.vx=0;if(b.main)ev('gutter',{b})}}
      if(b.z<BACK+b.r){if(has('boomer')&&!b.back){b.back=true;b.z=BACK+b.r;b.vz=Math.abs(b.vz)*.8+2;b.vx=-b.x*.9;ev('bounce',{b})}else{b.on=false;ev('end',{b})}}
      if(b.back&&b.z>-LEN+4)b.on=false;if(!b.back&&(b.vz>-.7||b.z>1.5)){b.stuck=(b.stuck||0)+dt;if(b.stuck>.8)b.on=false}
      for(const o of G.obs){if(o.hit)continue;const d=Math.hypot(b.x-o.x,b.z-o.z);if(o.k==='puddle'){if(d<o.r+.05&&!b.slip){b.slip=.55;b.vx*=1.5;ev('splash',{o,b})}continue}
        if(d<b.r+o.r){if(has('fire')){o.hit=true;o.vx=(o.x-b.x)*5+(R()-.5)*2;o.vz=b.vz*.55;o.vy=4.2;ev('smash',{o,b})}else{const nx=(b.x-o.x)/d,nz=(b.z-o.z)/d,v=(b.vx-(o.v||0))*nx+b.vz*nz;b.x=o.x+nx*(b.r+o.r);b.z=o.z+nz*(b.r+o.r);if(v<0){b.vx-=nx*v*1.45;b.vz-=nz*v*1.45;o.kick=.35;ev('clonk',{o,b,v:-v})}}}}
      for(const p of G.pins){if(p.gone||p.y>b.r*1.6)continue;const v=bump(b,p,b.m,p.up?1.45:1,b.r,p.up?PR:.12,.55);if(v>.15&&p.up)topple(p,v,b)}}
    for(let i=0;i<G.balls.length;i++)for(let j=i+1;j<G.balls.length;j++){const a=G.balls[i],b=G.balls[j];if(a.on&&b.on&&!a.gut&&!b.gut&&G.rt>1.15)bump(a,b,a.m,b.m,a.r,b.r,.8)}
    const P=G.pins;for(const p of P){if(p.gone||p.up)continue;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.z<BACK+.25){p.z=BACK+.25;p.vz=Math.abs(p.vz)*.35;p.vx*=.8}if(Math.abs(p.x)>LANE+.42){p.x=Math.sign(p.x)*(LANE+.42);p.vx*=-.35}
      if(p.y>0||p.vy>0){p.vy-=9.8*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=p.vy<-1.1?-p.vy*.3:0}}const v=Math.hypot(p.vx,p.vz),f=p.y>.01?.4:3.4;if(v>0){const k=Math.max(0,v-f*dt)/v;p.vx*=k;p.vz*=k}p.fall=Math.min(1,p.fall+dt*(2.2+v*.9)*(.35+p.fall*1.6));if(p.fall>=1)p.a+=p.w*dt,p.w*=Math.exp(-dt*2.2)}
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){let a=P[i],b=P[j];if(a.gone||b.gone||a.up&&b.up)continue;if(a.y>.4||b.y>.4)continue;if(a.up){const c=a;a=b;b=c}
      if(b.up){// a falling bottle reaches further with its top
        const h=Math.sin(Math.min(1,a.fall)*1.57)*.36,c={x:a.x+Math.sin(a.a)*h,z:a.z+Math.cos(a.a)*h,vx:a.vx,vz:a.vz};const v0=Math.hypot(a.vx,a.vz);if(v0<.45&&a.fall>=1)continue;let v=bump(c,b,1,1.2,.1,PR,.5);if(v>0){a.vx=c.vx;a.vz=c.vz}else{v=bump(a,b,1,1.2,.1,PR,.5)}if(v>.3)topple(b,v)}
      else bump(a,b,1,1,.09,.09,.3)}}
  function judge(){const now=G.up();const fell=10-G.down-now;G.down=10-now;G.stats.pins+=fell;G.score+=fell*10;for(const p of G.pins)if(!p.up)p.gone=true;const last=G.ball>=G.tries()-1,all=now===0;let why='some',bonus=0;
    if(all&&G.ball===0){G.streak++;G.stats.strikes++;G.stats.best=Math.max(G.stats.best,G.streak);bonus=100*G.streak;why='strike'}else if(all){G.streak=0;G.stats.spares++;bonus=60;why='spare'}else if(last)G.streak=0;G.score+=bonus;
    if(!all&&!last){G.ball++;ev('judge',{why:fell?'some':'none',fell,left:now});aim();return}
    const ok=G.down>=G.L.need;if(!ok)G.hearts--;else{G.score+=25;G.last=G.round===ROUNDS.length-1;if(G.last)G.score+=300+G.hearts*100}G.phase='done';G.wait=all?2.1:1.9;G.res=ok?why==='some'?'pass':why:'fail';ev('done',{why:G.res,fell,down:G.down,need:G.L.need,bonus,hearts:G.hearts,streak:G.streak})}
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt;const P=G.phase,go=!!(I.hit&&I.hit.act>0);let mx=I.mx||0;
    for(const o of G.obs){if(o.hit){if(o.y>-3){o.vy-=9.8*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.spin=(o.spin||0)+dt*9;if(o.y<0&&o.vy<0&&o.z>BACK+.5){o.y=0;o.vy*=-.3;o.vx*=.6;o.vz*=.5;if(o.vy<.5)o.vy=0}}}else if(o.a){const x=Math.sin(G.t*o.w+o.p)*o.a;o.v=(x-o.x)/dt;o.x=x}o.kick=Math.max(0,(o.kick||0)-dt)}
    if(G.L.sway&&P!=='done'){const[a,w]=G.L.sway,x=Math.sin(G.t*w)*a;G.sway=x;for(const p of G.pins)if(p.up)p.x=p.x0+x}else if(!G.L.sway)G.sway=0;
    if(P==='intro'&&(G.wait-=dt)<=0)G.phase='aim';
    // the student: along the line, the run up, back again
    let tx=me.x,tz=START,sp=2.1;if(P==='aim'||P==='intro'){if(I.tx!==undefined)mx=clamp((I.tx-me.x)*4,-1,1);tx=clamp(me.x+mx*.7,-1.15,1.15);if(P==='aim')G.at+=dt;G.ang=swing();if(P==='aim'&&go&&me.z<START+.25&&me.z>START-.25&&G.at>.25){G.phase='run';G.run=0;G.a1=G.ang;ev('go')}}
    if(P==='run'){G.run+=dt;tz=.35;sp=3.3;G.ang=G.a1;if(G.run>=RUN)release()}
    if(P==='roll'){tz=G.rt<1.1?me.z:START}const dx=tx-me.x,dz=tz-me.z,d=Math.hypot(dx,dz),k=1-Math.exp(-dt*(P==='run'?12:9)),q=P==='run'?1:clamp(d/.35);me.vx+=((d>.01?dx/d:0)*sp*q-me.vx)*k;me.vz+=((d>.01?dz/d:0)*sp*q-me.vz)*k;if(P==='roll'&&G.rt<1.1){me.vz*=Math.exp(-dt*5);me.vx=0}me.x+=me.vx*dt;me.z+=me.vz*dt;me.z=Math.max(.2,me.z);
    if(P==='roll'){G.rt+=dt;for(const b of G.balls)if(b.on){b.slip=Math.max(0,b.slip-dt);if(b.main&&!b.gut&&!b.slip&&!b.back&&b.z>-LEN+.3){if(I.tx!==undefined)mx=clamp((I.tx-b.x)*2.5-b.vx*.8,-1,1);b.vx=clamp(b.vx+mx*1.45*dt,-2,2);G.steer=mx}}
      if(has('split')&&!G.cut&&G.balls[0].on&&!G.balls[0].gut&&G.balls[0].z<-LEN*.5){G.cut=true;const b=G.balls[0];for(const s of[-1,1])G.balls.push({...b,main:false,x:clamp(b.x+s*b.r*1.1,-LANE+b.r,LANE-b.r),vx:b.vx+s*.75});ev('split',{b})}
      for(let i=0;i<5;i++)sub(dt/5);const moving=G.balls.some(b=>b.on),busy=G.pins.some(p=>!p.gone&&!p.up&&(p.fall<1||Math.hypot(p.vx,p.vz)>.35));G.calm=moving||busy?0:G.calm+dt;if(G.calm>.45||G.rt>8)judge()}
    else if(P==='done'){G.wait-=dt;if(G.wait<=0){if(G.res==='fail'){if(G.hearts<=0){G.phase='over';ev('over');return}rack();aim();return}if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));if(PICKS.includes(G.round)&&l.length){G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}else{G.round++;rack();aim()}}}};
  return G}
export const SKILL={first:{err:.75,steer:.25,see:.1},beginner:{err:.5,steer:.45,see:.4},middle:{err:.3,steer:.7,see:.75},good:{err:.14,steer:1,see:1}};
// a player for the tests: picks a spot among the bottles that still stand, waits for the arrow and steers a little
export function bot(k,R=Math.random){let key='',spot=0,off=0,from=0;return G=>{const o={hit:{},on:{},mx:0,mz:0};if(G.phase==='aim'){const id=G.round+'|'+G.ball+'|'+G.hearts;if(id!==key){key=id;const up=G.pins.filter(p=>p.up);let b=-1;for(let x=-1.4;x<=1.4;x+=.1){const n=up.filter(p=>Math.abs(p.x0-x)<.42).length+(Math.abs(Math.abs(x)-.15)<.06&&up.length===10?.5:0)+R()*.6;if(n>b){b=n;spot=x}}off=(R()+R()-1)*k.err*1.5;from=(R()-.5)*1.6*k.see}
      o.mx=clamp((from-G.me.x)*4,-1,1);const sw=G.L.sway?Math.sin((G.t+2.4)*G.L.sway[1])*G.L.sway[0]*k.see:0,x=G.me.x+Math.tan(G.ang)*(LEN+2.3);if(G.at>.8&&Math.abs(from-G.me.x)<.2&&Math.abs(x-spot-off-sw)<.14)o.hit.act=1}
    else if(G.phase==='roll'){const b=G.balls[0];let want=spot+off*.7+(G.L.sway?G.sway*k.see:0);for(const q of G.obs)if(q.k!=='puddle'&&!q.hit&&q.z<b.z&&b.z-q.z<6&&R()<k.see){const t=(b.z-q.z)/SPEED,qx=q.a?Math.sin((G.t+t)*q.w+q.p)*q.a:q.x,bx=b.x+b.vx*t;if(Math.abs(bx-qx)<q.r+b.r+.12)want=qx+(bx>=qx?1:-1)*(q.r+b.r+.3)}const T=Math.max(.2,(b.z+LEN)/SPEED);o.mx=clamp((want-b.x-b.vx*T)*2.2/T,-1,1)*k.steer}return o}}
