/* The rules of Bee Club: brush pollen off the flowers, bring it to the hive, fill the honey jar before the bell, three days long. No picture in here.
   Garden: x -W..W, z -D..D, the hive in the middle. A flower: x,z, c its color, n how much pollen it holds (0..3), g time until it holds one more. */
export const W=10.4,D=7,HIVE=1.75,PAD=2.9;
export const DAYS=[{n:'Monday',need:430,time:58,wasps:0},{n:'Tuesday',need:700,time:60,wasps:2},{n:'Wednesday',need:865,time:62,wasps:4}];
export const PATCHES=[[-7.2,-4.2,0],[0,-5.1,1],[7.2,-4.2,2],[-7.2,3.6,2],[-.2,5.1,0],[7.2,3.6,1]],COLORS=['pink','blue','white'];
export const SHOP={duster:{n:'Big duster',d:['Brushes more flowers at once','As wide as a flower bed'],cost:[150,320]},basket:{n:'Big basket',d:['Holds 80 pollen','Holds 140 pollen'],cost:[120,260]},bees:{n:'Two more bees',d:['They brush flowers for you','A bigger swarm','The biggest swarm'],cost:[110,190,280]},guard:{n:'Guard bee',d:['Keeps the wasps away'],cost:[170]},shoes:{n:'Garden boots',d:['Run much faster'],cost:[130]}};
export const REACH=[1.45,1.9,2.4],BAG=[45,80,140],SPEED=[6,8.2],ARC=1.25,BEAT=.36,GROW=5.5,WISH=13;
const cl=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI;
export function newGame(rnd=Math.random,from=0){
  const G={phase:'play',day:from,t:0,left:0,score:0,money:0,total:0,honey:0,bag:0,events:[],flowers:[],up:{duster:0,basket:0,bees:0,guard:0,shoes:0},x:0,z:3.2,vx:0,vz:0,yaw:0,bees:[],wasps:[],swing:0,brush:false,want:0,wantT:WISH,gold:null,goldIn:9,dizzy:0,won:false,guard:0},say=(k,o={})=>G.events.push({k,...o});
  for(const [px,pz,c] of PATCHES)for(let i=0;i<6;i++)for(let j=0;j<4;j++)G.flowers.push({x:px+(i-2.5)*.62+(j%2?.14:-.14)+(rnd()-.5)*.12,z:pz+(j-1.5)*.62+(rnd()-.5)*.12,c,n:3,g:GROW*rnd(),r:rnd()*6.28,s:.9+rnd()*.25,hit:0});
  G.Y=()=>DAYS[G.day];G.cap=()=>BAG[G.up.basket];
  G.start=i=>{G.day=i;G.money=Math.floor(G.money);const y=G.Y();G.phase='play';G.left=y.time;G.x=0;G.z=3.2;G.yaw=0;G.honey=0;G.bag=0;G.gold=null;G.goldIn=8;G.dizzy=0;G.hurried=false;for(const f of G.flowers)f.n=3;G.want=Math.floor(rnd()*3);G.wantT=WISH;
    G.bees=Array.from({length:2+G.up.bees*2},(_,i)=>({x:Math.cos(i)*.9,z:3.2+Math.sin(i)*.9,y:1.5,to:null,w:rnd(),i}));G.wasps=Array.from({length:y.wasps},(_,i)=>{const p=PATCHES[[2,3,0,5][i]];return{hx:p[0],hz:p[1],a:i*2,x:p[0],z:p[1],mode:'home',t:0,yaw:0}});say('day',{i})};
  G.cost=k=>SHOP[k].cost[G.up[k]];G.can=k=>G.cost(k)!==undefined&&G.money>=G.cost(k);G.buy=k=>{if(!G.can(k))return false;G.money-=G.cost(k);G.up[k]++;say('bought',{g:k});return true};G.next=()=>{if(G.phase==='shop')G.start(G.day+1)};
  const wall=o=>{o.x=cl(o.x,-W+.4,W-.4);o.z=cl(o.z,-D+.4,D-.4);const d=Math.hypot(o.x,o.z),q=HIVE+.62;if(d<q&&d>1e-4){o.x*=q/d;o.z*=q/d}};
  function pick(f,by){if(f.n<=0||G.bag>=G.cap())return 0;f.n--;f.hit=1;const k=f.c===G.want?2:1,v=Math.min(k,G.cap()-G.bag);G.bag+=v;say('pick',{x:f.x,z:f.z,c:f.c,v,by});if(G.bag>=G.cap())say('full');return v}
  // mx, mz: where to walk (-1..1), brush: swing the duster, face: turn there without walking, or null
  G.step=(dt,mx=0,mz=0,brush=false,face=null)=>{if(G.phase==='over'||G.phase==='shop')return;G.t+=dt;
    if(G.phase==='done'){G.vx=G.vz=0;G.brush=false;for(const b of G.bees){const a=b.i/G.bees.length*2*PI+G.t*1.5;b.x+=(Math.cos(a)*2.2-b.x)*dt*3;b.z+=(Math.sin(a)*2.2-b.z)*dt*3;b.y+=(2.6-b.y)*dt*3}if((G.wait-=dt)<=0){if(G.day>=DAYS.length-1){G.phase='over';say('over')}else{G.phase='shop';say('shop')}}return}
    const was=G.left;G.left-=dt;if(was>12&&G.left<=12)say('hurry');G.dizzy-=dt;const slow=G.dizzy>.7?.25:brush?.72:1;
    if((G.wantT-=dt)<=0){G.want=(G.want+1+Math.floor(rnd()*2))%3;G.wantT=WISH;say('want',{c:G.want})}
    const m=Math.hypot(mx,mz),v=SPEED[G.up.shoes]*slow;if(m>1){mx/=m;mz/=m}const ox=G.x,oz=G.z;G.x+=mx*v*dt;G.z+=mz*v*dt;wall(G);G.vx=(G.x-ox)/dt;G.vz=(G.z-oz)/dt;const f0=m>.15?Math.atan2(mx,mz):face;if(f0!==null&&f0!==undefined){const d=Math.atan2(Math.sin(f0-G.yaw),Math.cos(f0-G.yaw));G.yaw+=cl(d,-12*dt,12*dt)}
    const R=REACH[G.up.duster],sx=Math.sin(G.yaw),sz=Math.cos(G.yaw),front=(x,z,r)=>{const dx=x-G.x,dz=z-G.z,d=Math.hypot(dx,dz);return d<r&&(d<.5||(dx*sx+dz*sz)/d>Math.cos(ARC))};
    G.brush=brush;G.swing=Math.max(0,G.swing-dt);if(brush&&G.swing<=0&&G.dizzy<.7){G.swing=BEAT;G.side=-(G.side||1);let n=0;for(const f of G.flowers)if(f.n>0&&front(f.x,f.z,R))n+=pick(f,'me')?1:0;
      if(G.gold&&front(G.gold.x,G.gold.z,R+.5)&&G.bag<G.cap()){G.gold.n--;const v=Math.min(12,G.cap()-G.bag);G.bag+=v;n++;G.score+=10;say('gold',{x:G.gold.x,z:G.gold.z,v});if(G.bag>=G.cap())say('full');if(G.gold.n<=0)G.gold=null}
      for(const w of G.wasps)if(w.mode!=='away'&&front(w.x,w.z,R+.7)){w.mode='away';w.t=6;G.score+=25;n++;say('shoo',{x:w.x,z:w.z})}
      say(n?'brush':'swish',{n})}
    if(G.gold){if((G.gold.t-=dt)<=0){say('fade',{x:G.gold.x,z:G.gold.z});G.gold=null}}else if((G.goldIn-=dt)<=0){let x,z,q=0;do{x=(rnd()*2-1)*(W-1.4);z=(rnd()*2-1)*(D-1.2);q++}while(q<80&&(Math.hypot(x,z)<4||Math.hypot(x-G.x,z-G.z)<4||PATCHES.some(p=>Math.abs(p[0]-x)<2.5&&Math.abs(p[1]-z)<1.9)));G.gold={x,z,n:4,t:8,age:0};G.goldIn=9+rnd()*4;say('bloom',{x,z})}if(G.gold)G.gold.age+=dt;
    for(const f of G.flowers){f.hit=Math.max(0,f.hit-dt*4);if(f.n<3&&(f.g-=dt)<=0){f.n++;f.g=GROW*(.8+rnd()*.4)}}
    // the hive takes the pollen and makes honey
    const home=Math.hypot(G.x,G.z)<PAD;G.home=home;if(home&&G.bag>0){G.pour=(G.pour||0)+dt*(55+G.cap()*.9);const n=Math.min(G.bag,Math.floor(G.pour));if(n>0){G.pour-=n;G.bag-=n;G.honey+=n;G.total+=n;G.money+=n*.45;G.score+=n*3;say('pour',{n})}}else G.pour=0;
    // bees brush the flowers near you
    for(const b of G.bees){b.w-=dt;if(b.to&&(b.to.n<=0||Math.hypot(b.to.x-G.x,b.to.z-G.z)>4.2))b.to=null;if(!b.to&&b.w<=0&&G.bag<G.cap()){let s=3.4;for(let i=0;i<10;i++){const f=G.flowers[Math.floor(rnd()*G.flowers.length)],d=Math.hypot(f.x-G.x,f.z-G.z);if(f.n>0&&d<s&&!G.bees.some(o=>o.to===f)){s=d;b.to=f}}if(!b.to)b.w=.1}
      const a=b.i/G.bees.length*2*PI+G.t*1.3,tx=b.to?b.to.x:G.x+Math.cos(a)*1.15,tz=b.to?b.to.z:G.z+Math.sin(a)*1.15,ty=b.to?.72:1.75+Math.sin(G.t*3+b.i)*.15,dx=tx-b.x,dz=tz-b.z,d=Math.hypot(dx,dz)||1,V=Math.min(d*6,9.5);b.x+=dx/d*V*dt;b.z+=dz/d*V*dt;b.y+=(ty-b.y)*Math.min(1,dt*7);if(d>.05)b.yaw=Math.atan2(dx,dz);if(b.to&&d<.15&&(b.sip=(b.sip||0)+dt)>.35){b.sip=0;pick(b.to,'bee');b.to=null;b.w=.35}}
    // wasps guard their flowers; a brush with the duster makes them sneeze and fly off
    for(const w of G.wasps){const d=Math.hypot(w.x-G.x,w.z-G.z),go=(x,z,v)=>{const dx=x-w.x,dz=z-w.z,q=Math.hypot(dx,dz)||1,k=Math.min(q,v*dt);w.x+=dx/q*k;w.z+=dz/q*k;if(q>.05)w.yaw=Math.atan2(dx,dz)};w.t-=dt;w.a+=dt*1.6;
      if(w.mode==='away'){go(w.hx*1.9,w.hz*2.2,9);if(w.t<=0)w.mode='home'}
      else if(w.mode==='chase'){go(G.x,G.z,5.1);if(w.t<=0||G.home||G.dizzy>0)w.mode='home',w.t=1.2;else if(G.up.guard&&d<2.1){w.mode='away';w.t=5;say('guarded',{x:w.x,z:w.z})}else if(d<.65){const n=Math.floor(G.bag/2);G.bag-=n;G.dizzy=1.5;w.mode='home';w.t=2.5;say('sting',{n})}}
      else{go(w.hx+Math.cos(w.a)*1.7,w.hz+Math.sin(w.a)*1.2,3.4);if(w.t<=0&&d<2.9&&G.dizzy<=0&&!G.home){w.mode='chase';w.t=2.6;say('buzz',{x:w.x,z:w.z})}}}
    if(G.honey>=G.Y().need){const b=Math.ceil(G.left)*15+200;G.score+=b;G.money+=40;G.phase='done';G.wait=2.6;if(G.day===DAYS.length-1){G.won=true;G.wait=4.4;G.score+=800}say('jar',{b})}
    else if(G.left<=0){G.left=0;G.phase='over';say('over')}};
  G.start(from);return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{think:.8,fill:.55,wish:0,gold:0,look:0,shop:['shoes','guard','bees']},middle:{think:.32,fill:.85,wish:.6,gold:.4,look:.4,shop:['basket','bees','duster','shoes','guard']},good:{think:.1,fill:1,wish:1,gold:1,look:1,shop:['duster','basket','bees','shoes','guard']}};
export function player(k,rnd=Math.random){let to=null,t=0,mode=0,wait=0;return(G,dt)=>{if(G.phase==='shop'){for(let i=0;i<2;i++)for(const s of k.shop)G.buy(s);G.next();to=null;mode=0;return[0,0,false]}if(G.phase!=='play')return[0,0,false];if((wait-=dt)>0)return[0,0,false];
  if(G.bag>=G.cap()*k.fill||G.honey+G.bag>=G.Y().need){if(mode===0){mode=1;wait=k.think*(.5+rnd())}}if(mode===1&&G.bag===0){mode=0;to=null;wait=k.think*(.5+rnd())}
  let tx,tz,br=false;if(mode===1){const d=Math.hypot(G.x,G.z)||1;if(G.home&&d<PAD-.3)return[0,0,false];return[-G.x/d,-G.z/d,false]}
  if((t-=dt)<=0||!to){t=.5+k.think*rnd();let s=-1e9;const w=rnd()<k.wish;for(const f of G.flowers){if(f.n<=0)continue;let q=f.n*.4+(w&&f.c===G.want?5:0)-Math.hypot(f.x-G.x,f.z-G.z)*.9+rnd()*k.think*3;if(q>s){s=q;to=f}}if(G.gold&&rnd()<k.gold&&Math.hypot(G.gold.x-G.x,G.gold.z-G.z)<G.gold.t*4)to=G.gold}
  if(!to)return[0,0,false];const dx=to.x-G.x,dz=to.z-G.z,d=Math.hypot(dx,dz)||1,w=G.wasps.find(w=>w.mode==='chase'&&Math.hypot(w.x-G.x,w.z-G.z)<2.2);if(w&&k.look>rnd()*.9+.05)return[0,0,true,Math.atan2(w.x-G.x,w.z-G.z)];br=d<REACH[G.up.duster]+.2;let ux=dx/d,uz=dz/d;const e=Math.hypot(G.x,G.z);if(e<HIVE+.9&&ux*-G.x+uz*-G.z>0){const q=G.x*uz-G.z*ux>0?1:-1;ux=-G.z/e*q;uz=G.x/e*q}return d<.9?[0,0,br,Math.atan2(dx,dz)]:[ux,uz,br]}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];let st=0;while(G.phase!=='over'&&G.t<500){G.step(1/60,...b(G,1/60));for(const e of G.events){if(e.k==='sting')st++;if(e.k==='jar'||e.k==='over')log.push(Math.round(G.left)+'s '+G.honey+'/'+G.Y().need+' $'+G.money)}G.events.length=0}return{won:G.won,t:G.t,score:G.score,day:G.day,log,up:G.up,st}}
