/* The rules of Big Snowball: roll a ball through three snowy yards, grow it with snow and with everything that sticks, set it on the snowman before the bell. No picture in here.
   Yard: x -W..W, z -D..D, the snowman stands at SPOT. A ball: x,z, r how big. Snow is a grid of cells (1 fresh, 0 rolled up). */
export const W=11,D=7.4,SPOT=[0,-5.0],CELL=.4,NX=Math.round(W*2/CELL),NZ=Math.round(D*2/CELL),R0=.42;
export const YARDS=[{n:'The bottom ball',need:2,time:54,suns:1,pud:3,seed:0},{n:'The middle ball',need:1.75,time:46,suns:2,pud:5},{n:'The head',need:1.5,time:38,suns:3,pud:7}];
// need: how big the ball must be; v: how much it grows; hit: its size on the ground
export const THINGS={twig:{need:.3,v:.02,hit:.2,p:10},cone:{need:.3,v:.02,hit:.17,p:10},mitten:{need:.3,v:.025,hit:.18,p:15},hat:{need:.55,v:.07,hit:.26,p:30},ball:{need:.55,v:.08,hit:.28,p:30},pylon:{need:.6,v:.08,hit:.27,p:30},sled:{need:.8,v:.18,hit:.5,p:60},bin:{need:.95,v:.3,hit:.42,p:80},bush:{need:1.15,v:.45,hit:.55,p:100},bench:{need:1.45,v:.7,hit:.7,p:150}};
const PLAN=[['twig',9],['cone',8],['mitten',6],['hat',5],['ball',4],['pylon',5],['sled',4],['bin',4],['bush',4],['bench',3]],cl=(v,a,b)=>v<a?a:v>b?b:v;
export const PUSH=.65,REST=2.6;
export function newGame(rnd=Math.random,from=0){
  const G={phase:'play',yard:from,t:0,left:0,score:0,events:[],snow:new Uint8Array(NX*NZ),things:[],stuck:[],walls:[],suns:[],pud:[],x:0,z:0,vx:0,vz:0,r:R0,yaw:0,push:0,rest:0,stun:0,done:[],won:false,swept:0,melt:0,got:0},say=(k,o={})=>G.events.push({k,...o});
  G.Y=()=>YARDS[G.yard];
  G.start=i=>{G.yard=i;const y=G.Y();G.phase='play';G.left=y.time;G.x=0;G.z=2.2;G.vx=G.vz=0;G.r=R0;G.yaw=Math.PI;G.push=G.rest=G.stun=0;G.snow.fill(1);G.stuck=[];G.things=[];G.walls=[];G.pud=[];G.ready=false;
    const free=(x,z,m)=>Math.hypot(x,z-2.2)>1.5+m&&Math.hypot(x-SPOT[0],z-SPOT[1])>2.6+m&&!G.things.some(t=>Math.hypot(t.x-x,t.z-z)<THINGS[t.k].hit+m+.25)&&!G.pud.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+m+.1)&&!G.walls.some(p=>Math.hypot(p.x-x,p.z-z)<1.0+m),place=(m,f)=>{for(let q=0;q<90;q++){const x=(rnd()*2-1)*(W-.7-m),z=(rnd()*2-1)*(D-.7-m);if(free(x,z,m)){f(x,z);return}}};
    for(let n=0;n<y.pud;n++){const r=.75+rnd()*.4;place(r,(x,z)=>{G.pud.push({x,z,r,a:rnd()*6});for(let a=0;a<NX*NZ;a++){const cx=-W+(a%NX+.5)*CELL,cz=-D+(Math.floor(a/NX)+.5)*CELL;if(Math.hypot(cx-x,cz-z)<r)G.snow[a]=0}})}
    for(let n=0;n<2+i;n++)place(1.1,(x,z)=>G.walls.push({x,z,yaw:rnd()*3.14,on:true}));
    for(const [k,n] of [...PLAN].reverse())for(let j=0;j<n;j++)place(THINGS[k].hit,(x,z)=>G.things.push({k,x,z,yaw:rnd()*6.28,id:G.things.length}));
    for(let a=0;a<NX*NZ;a++)if(Math.hypot(-W+(a%NX+.5)*CELL-G.x,-D+(Math.floor(a/NX)+.5)*CELL-G.z)<.7)G.snow[a]=0;
    G.suns=Array.from({length:y.suns},(_,j)=>({x:(j%2?1:-1)*W*.6,z:(j-1)*3,a:rnd()*6.28,r:1.7}));say('yard',{i})};
  const grow=v=>{const was=G.r;G.r=Math.cbrt(Math.max(.03,G.r**3+v));if(!G.ready&&G.r>=G.Y().need){G.ready=true;say('ready')}else if(G.ready&&G.r<G.Y().need*.97)G.ready=false;return G.r-was},bounce=(nx,nz,k)=>{const d=G.vx*nx+G.vz*nz;if(d<0){G.vx-=nx*d*(1+k);G.vz-=nz*d*(1+k)}};
  // mx, mz: where to push (-1..1), big: the big push
  G.step=(dt,mx=0,mz=0,big=false)=>{if(G.phase==='over')return;G.t+=dt;
    for(const s of G.suns){s.a+=(rnd()-.5)*dt*3;s.x+=Math.cos(s.a)*1.15*dt;s.z+=Math.sin(s.a)*1.15*dt;if(Math.abs(s.x)>W-1.5||Math.abs(s.z)>D-1.5){s.a=Math.atan2(-s.z,-s.x)+(rnd()-.5);s.x=cl(s.x,-W+1.5,W-1.5);s.z=cl(s.z,-D+1.5,D-1.5)}}
    if(G.phase==='done'){G.vx=G.vz=0;if((G.wait-=dt)<=0){if(G.yard>=YARDS.length-1){G.phase='over';say('over')}else G.start(G.yard+1)}return}
    const was=G.left;G.left-=dt;if(was>10&&G.left<=10)say('hurry');G.stun-=dt;G.rest=Math.max(0,G.rest-dt);G.push=Math.max(0,G.push-dt);let m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m;m=1}
    if(big&&G.rest<=0&&G.stun<=0){G.push=PUSH;G.rest=REST;const a=m>.15?Math.atan2(mx,mz):G.yaw;G.vx=Math.sin(a)*10;G.vz=Math.cos(a)*10;say('push')}
    if(m>.15){const d=Math.atan2(Math.sin(Math.atan2(mx,mz)-G.yaw),Math.cos(Math.atan2(mx,mz)-G.yaw));G.yaw+=cl(d,-(7.4-G.r*1.6)*dt,(7.4-G.r*1.6)*dt)}
    const top=G.push>0?9.5:5.4-G.r*.6,acc=(G.stun>0?2:G.push>0?6:8.6-G.r*2);{const tx=mx*top,tz=mz*top,k=Math.min(1,acc*dt/Math.max(.6,Math.hypot(tx-G.vx,tz-G.vz)));G.vx+=(tx-G.vx)*k*(m>.05||G.push<=0?1:.2);G.vz+=(tz-G.vz)*k*(m>.05||G.push<=0?1:.2)}
    G.x+=G.vx*dt;G.z+=G.vz*dt;const r=G.r;if(G.x<-W+r){G.x=-W+r;bounce(1,0,.3)}if(G.x>W-r){G.x=W-r;bounce(-1,0,.3)}if(G.z<-D+r){G.z=-D+r;bounce(0,1,.3)}if(G.z>D-r){G.z=D-r;bounce(0,-1,.3)}
    // rolled snow
    {const q=r*.82,x0=Math.max(0,Math.floor((G.x-q+W)/CELL)),x1=Math.min(NX-1,Math.floor((G.x+q+W)/CELL)),z0=Math.max(0,Math.floor((G.z-q+D)/CELL)),z1=Math.min(NZ-1,Math.floor((G.z+q+D)/CELL));let n=0;for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const a=j*NX+i;if(G.snow[a]&&Math.hypot(-W+(i+.5)*CELL-G.x,-D+(j+.5)*CELL-G.z)<q+.12){G.snow[a]=0;n++}}if(n){grow(n*CELL*CELL*.011);G.swept+=n;G.score+=n}G.fresh=n}
    // things
    for(let i=G.things.length-1;i>=0;i--){const t=G.things[i],T=THINGS[t.k],dx=G.x-t.x,dz=G.z-t.z,d=Math.hypot(dx,dz)||1e-3;if(d>r*.86+T.hit)continue;if(r>=T.need){G.things.splice(i,1);t.dx=-dx/d;t.dz=-dz/d;t.at=G.t;G.stuck.push(t);G.got++;G.score+=T.p;grow(T.v*.85);say('stick',{t,p:T.p})}
      else{const s=r*.86+T.hit;G.x=t.x+dx/d*s;G.z=t.z+dz/d*s;const v=-(G.vx*dx+G.vz*dz)/d;bounce(dx/d,dz/d,.7);if(v>1.6&&G.stun<=0){G.stun=.4;G.push=0;grow(-(G.r**3)*.09);t.shake=1;say('bump',{x:t.x,z:t.z,k:t.k})}}}
    // who pushes walks behind the ball: small things there are kicked aside, big ones are walked around (snowball3d.js)
    {const b=G.r*.97+.36,fx=G.x-Math.sin(G.yaw)*b,fz=G.z-Math.cos(G.yaw)*b;for(const t of G.things){const h=THINGS[t.k].hit;if(h>.3)continue;const dx=t.x-fx,dz=t.z-fz,d=Math.hypot(dx,dz)||1e-3,m=h+.34;if(d<m){t.x=cl(fx+dx/d*m,-W+h,W-h);t.z=cl(fz+dz/d*m,-D+h,D-h);t.yaw+=dt*4}}}
    // walls of snow blocks break only under the big push
    for(const w of G.walls){if(!w.on)continue;const c=Math.cos(w.yaw),s=Math.sin(w.yaw),lx=(G.x-w.x)*c-(G.z-w.z)*s,lz=(G.x-w.x)*s+(G.z-w.z)*c,qx=cl(lx,-1,1),qz=cl(lz,-.22,.22),ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>r*.9)continue;if(G.push>0){w.on=false;G.score+=80;grow(.16+G.r*.12);say('smash',{x:w.x,z:w.z,yaw:w.yaw})}else{const k=d||1e-3,nx=(ex*c+ez*s)/k,nz=(-ex*s+ez*c)/k;G.x+=nx*(r*.9-d);G.z+=nz*(r*.9-d);if(-(G.vx*nx+G.vz*nz)>2.4)say('thud',{x:w.x,z:w.z});bounce(nx,nz,.4)}}
    // the snowman so far is solid; warm puddles and sunshine melt the ball
    const b=G.done[0];if(b){const dx=G.x-SPOT[0],dz=G.z-SPOT[1],d=Math.hypot(dx,dz)||1e-3;if(d<b*.9+r){G.x=SPOT[0]+dx/d*(b*.9+r);G.z=SPOT[1]+dz/d*(b*.9+r);bounce(dx/d,dz/d,.1)}}
    let hot=0;for(const p of G.pud)if(Math.hypot(p.x-G.x,p.z-G.z)<p.r+r*.3)hot+=.5;for(const s of G.suns)if(Math.hypot(s.x-G.x,s.z-G.z)<s.r)hot+=.32;G.melt+=((hot?1:0)-G.melt)*Math.min(1,dt*8);if(hot)grow(-hot*(.12+r*r*.5)*dt);
    if(G.ready&&Math.hypot(G.x-SPOT[0],G.z-SPOT[1])<r+(b?b*.9+.45:1.3)){G.done.push(G.r);G.phase='done';const x=Math.ceil(G.left)*20+300+Math.round(Math.max(0,G.r-G.Y().need)*400);G.score+=x;G.wait=3;if(G.yard===YARDS.length-1){G.won=true;G.wait=5.4;G.score+=1000}say('set',{b:x})}
    else if(G.left<=0){G.left=0;G.phase='over';say('over')}};
  G.start(from);return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{think:.7,err:.9,push:0,see:.35},middle:{think:.32,err:.45,push:.5,see:.8},good:{think:.1,err:.08,push:1,see:1}};
export function player(k,rnd=Math.random){let a=0,t=0,slow=0;return(G,dt)=>{if(G.phase!=='play')return[0,0,false];if(Math.hypot(G.vx,G.vz)<.7&&(slow+=dt)>.5){slow=0;a+=2+rnd()*2;t=.8}if((t-=dt)<=0){t=k.think*(.6+rnd()*.8);let best=-1e9;const sn=(x,z)=>{const i=Math.floor((x+W)/CELL),j=Math.floor((z+D)/CELL);return i<0||j<0||i>=NX||j>=NZ?-1.2:G.snow[j*NX+i]};
    let far=0,fs=-1e9;for(let i=0;i<14;i++){const x=(rnd()*2-1)*(W-1.5),z=(rnd()*2-1)*(D-1.5);let q=-Math.hypot(x-G.x,z-G.z)*.35;for(let u=-2;u<3;u++)for(let w=-2;w<3;w++)q+=sn(x+u*.5,z+w*.5)*.25;if(q>fs){fs=q;far=Math.atan2(x-G.x,z-G.z)}}for(let i=0;i<20;i++){const b=i/20*6.283,sx=Math.sin(b),sz=Math.cos(b);let s=Math.cos(b-a)*1.4+Math.cos(b-far)*1.8;for(let q=1;q<=9;q++){const x=G.x+sx*q*.6,z=G.z+sz*q*.6,f=1-q*.07;s+=(sn(x,z)+sn(x+sz*G.r*.6,z-sx*G.r*.6)+sn(x-sz*G.r*.6,z+sx*G.r*.6))*.5*f;if(k.see>rnd()){for(const p of G.pud)if(Math.hypot(p.x-x,p.z-z)<p.r+G.r*.4)s-=2.2*f;for(const p of G.suns)if(Math.hypot(p.x-x,p.z-z)<p.r)s-=1.2*f}
        for(const h of G.things){const T=THINGS[h.k];if(Math.hypot(h.x-x,h.z-z)<T.hit+G.r*.8)s+=G.r>=T.need?(.8+T.v*14)*f*.5:-(k.see>rnd()?2.4:0)*f}}if(G.ready){const dx=SPOT[0]-G.x,dz=SPOT[1]-G.z;s=s*.12+Math.cos(b-Math.atan2(dx,dz))*9}if(s>best){best=s;a=b}}a+=(rnd()-.5)*2*k.err}
  let big=false;if(G.rest<=0&&rnd()<k.push*.05)big=G.walls.some(w=>w.on&&Math.hypot(w.x-G.x,w.z-G.z)<3&&Math.cos(Math.atan2(w.x-G.x,w.z-G.z)-a)>.9);return[Math.sin(a),Math.cos(a),big]}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<400){G.step(1/60,...b(G,1/60));for(const e of G.events)if(e.k==='set'||e.k==='over')log.push(Math.round(G.left)+'s '+G.r.toFixed(2)+' got '+G.stuck.length);G.events.length=0}return{won:G.won,t:G.t,score:G.score,log}}
