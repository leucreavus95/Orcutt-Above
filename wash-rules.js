/* The rules of Wash Day: wash the mud off three big things with a water jet before the visitors come, and buy better gear in between.
   No picture in here. wash3d.js brings the shapes: every part of a thing is a list of points with the way they face (pos, nor) and a name. */
export const JOBS=[{n:'The owl statue',time:84,mud:1,pay:[30,30,40,40,40]},{n:'The ice cream truck',time:66,mud:1.6,pay:[40,40,50,50,50,60]},{n:'The school bus',time:64,mud:2.2,pay:[50,50,60,60,60,60,60]}];
export const SHOP={nozzle:{n:'Wide nozzle',d:['Washes a wider stripe','A giant fan of water'],cost:[70,150]},pump:{n:'Strong pump',d:['Mud flies off much faster','Fire hose!'],cost:[70,150]},soap:{n:'Soap balls',d:['Throw 3 balls of foam at every job','6 balls at every job'],cost:[60,110]},shoes:{n:'Quick shoes',d:['Walk round twice as fast'],cost:[40]}};
export const WIDE=[.44,.56,.7],PUMP=[4.6,6.8,9.6],WALK=[1.25,2.5],DONE=.91,FOAM=1.25;
export function newGame(rnd=Math.random,shapes=[],from=0){
  const G={phase:'wash',t:0,job:from,left:0,score:0,money:0,events:[],up:{nozzle:0,pump:0,soap:0,shoes:0},parts:[],foam:[],balls:0,yaw:.5,aim:null,spray:false,washed:0,won:false,clean:0,jobs:0},say=(k,o={})=>G.events.push({k,...o});
  G.start=i=>{G.job=i;G.left=JOBS[i].time;G.yaw=.5;G.foam=[];G.balls=[0,3,6][G.up.soap];G.aim=null;G.phase='wash';const seed=rnd()*50;
    G.parts=shapes[i].map((s,q)=>{const n=s.pos.length/3,dirt=new Float32Array(n);let sum=0;for(let j=0;j<n;j++){const x=s.pos[j*3],y=s.pos[j*3+1],z=s.pos[j*3+2],w=Math.sin(x*2.1+seed)+Math.sin(y*2.7+seed*2)+Math.sin(z*2.3-seed);dirt[j]=(1+Math.max(0,w)*.22)*JOBS[i].mud;sum+=dirt[j]}return{n:s.name,pos:s.pos,nor:s.nor,dirt,sum,left:sum,clean:false,pay:JOBS[i].pay[q]||40,box:s.box}});G.all=G.parts.reduce((a,p)=>a+p.sum,0);G.done=0;say('job',{i})};
  G.cost=k=>SHOP[k].cost[G.up[k]];G.can=k=>G.cost(k)!==undefined&&G.money>=G.cost(k);G.buy=k=>{if(!G.can(k))return false;G.money-=G.cost(k);G.up[k]++;G.score+=100;say('bought',{g:k});return true};
  G.next=()=>{if(G.phase==='shop')G.start(G.job+1)};
  // take mud away around a point: r how wide, p how much in this moment
  function wash(x,y,z,nx,ny,nz,r,p){let took=0;for(const q of G.parts){if(q.clean)continue;const b=q.box;if(x<b[0]-r||x>b[3]+r||y<b[1]-r||y>b[4]+r||z<b[2]-r||z>b[5]+r)continue;const P=q.pos,N=q.nor,D=q.dirt;let sum=0;for(let i=0,j=0;i<D.length;i++,j+=3){const d=D[i];if(d<=0)continue;const a=P[j]-x,e=P[j+1]-y,c=P[j+2]-z,l=a*a+e*e+c*c;if(l<r*r&&N[j]*nx+N[j+1]*ny+N[j+2]*nz>-.15){const f=1-Math.sqrt(l)/r,v=Math.min(d,p*(.35+f));D[i]=d-v;sum+=v;if(D[i]<.12){sum+=D[i];D[i]=0}}}if(sum>0){q.left-=sum;q.dirty=true;took+=sum;
      if(q.left<q.sum*(1-DONE)){q.left=0;D.fill(0);q.clean=true;G.money+=q.pay;G.score+=q.pay*3;G.clean++;say('part',{p:q})}}}return took}
  G.throw=()=>{if(G.phase!=='wash'||G.balls<1||!G.aim)return false;G.balls--;G.foam.push({...G.aim,t:-.35});say('ball',{a:G.aim});return true};
  G.share=()=>G.all?1-G.parts.reduce((a,p)=>a+p.left,0)/G.all:0;
  // turn -1..1 walks round, aim = where the jet hits {x,y,z,nx,ny,nz} or null
  G.step=(dt,turn=0,aim=null,spray=false)=>{if(G.phase==='over'||G.phase==='shop')return;G.t+=dt;if(G.phase==='done'){if((G.wait-=dt)<=0){if(G.job>=JOBS.length-1){G.phase='over';say('over')}else{G.phase='shop';say('shop')}}return}
    const was=G.left;G.left-=dt;if(was>15&&G.left<=15)say('hurry');G.yaw+=turn*WALK[G.up.shoes]*dt;G.turn=turn;G.aim=aim;G.spray=spray;G.took=0;
    if(spray&&aim)G.took=wash(aim.x,aim.y,aim.z,aim.nx,aim.ny,aim.nz,WIDE[G.up.nozzle],PUMP[G.up.pump]*dt);
    for(const f of G.foam){f.t+=dt;if(f.t>0){if(!f.hit){f.hit=true;say('foam',{f})}wash(f.x,f.y,f.z,f.nx,f.ny,f.nz,FOAM,.95*dt)}}G.foam=G.foam.filter(f=>f.t<2);
    const s=G.share();G.score+=Math.max(0,Math.floor(s*100)-Math.floor(G.done*100))*5;G.done=Math.max(G.done,s);
    if(G.parts.every(p=>p.clean)){G.jobs++;const v=Math.ceil(G.left);G.money+=20+v;G.bonus=200+v*10;G.score+=G.bonus;G.phase='done';G.wait=3.2;G.foam=[];if(G.job===JOBS.length-1){G.won=true;G.wait=4.4;G.score+=500}say('clean',{i:G.job,v:20+v})}
    else if(G.left<=0){G.left=0;G.phase='over';say('over')}};
  if(shapes.length)G.start(from);return G}

/* ---------- a player for the tests: goes to the nearest mud it can see ---------- */
export const SKILL={beginner:{v:2.1,lag:.42,see:.4,shop:['pump','nozzle','soap']},middle:{v:3.1,lag:.25,see:.75,shop:['nozzle','pump','soap','shoes']},good:{v:4.6,lag:.12,see:1,shop:['nozzle','pump','shoes','soap']}};
export function player(k,rnd=Math.random){let a=null,to=null,t=0,turn=0;return(G,dt)=>{if(G.phase==='shop'){for(let i=0;i<2;i++)for(const s of k.shop)G.buy(s);G.next();a=to=null;return[0,null,false]}if(G.phase!=='wash')return[0,null,false];
  if((t-=dt)<=0){t=k.lag*(.7+rnd()*.6);let best=null,s=1e9;const cx=Math.sin(G.yaw),cz=Math.cos(G.yaw);for(const p of G.parts){if(p.clean)continue;const st=Math.max(1,Math.floor(p.dirt.length/260)),o=Math.floor(rnd()*st);for(let i=o;i<p.dirt.length;i+=st){if(p.dirt[i]<.3)continue;const j=i*3,f=p.nor[j]*cx+p.nor[j+2]*cz+p.nor[j+1]*.45,d=a?Math.hypot(p.pos[j]-a.x,p.pos[j+1]-a.y,p.pos[j+2]-a.z):rnd()*3,q=d+(f<.12?6-f*3:0);if(q<s){s=q;best={x:p.pos[j],y:p.pos[j+1],z:p.pos[j+2],nx:p.nor[j],ny:p.nor[j+1],nz:p.nor[j+2],f}}}}to=best;turn=0;if(to&&to.f<.12){const w=Math.atan2(to.nx,to.nz)-G.yaw;turn=Math.sign(Math.atan2(Math.sin(w),Math.cos(w)))}if(rnd()>k.see)t+=k.lag;if(G.balls&&to&&to.f>.3&&rnd()<.08)G.throw()}
  if(!to||to.f<.12)return[turn,null,false];if(!a)a={...to};const d=Math.hypot(to.x-a.x,to.y-a.y,to.z-a.z),m=Math.min(1,k.v*dt/Math.max(.001,d));for(const q of['x','y','z'])a[q]+=(to[q]-a[q])*m;a.nx=to.nx;a.ny=to.ny;a.nz=to.nz;return[0,{...a},true]}}
export function play(k,shapes,rnd=Math.random){const G=newGame(rnd,shapes),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<500){const x=b(G,1/20);G.step(1/20,...x);for(const e of G.events)if(e.k==='clean')log.push(Math.round(G.left));G.events.length=0}return{won:G.won,t:G.t,score:G.score,jobs:G.jobs,share:G.share(),log,up:G.up}}
