/* The rules of Bottomless Backpack, without any picture: what stands where, what fits, how the backpack grows, the rivals and the clock.
   Your backpack is a hole in the floor. Whatever is smaller than the hole falls in, and the hole grows. Three places, each with a clock and one big thing to swallow.
   hole3d.js draws this. The test players in tools/hole play it without a picture. */
// r: how big the hole must be. h: how tall. v: points. a, b: half the width and depth, to keep things apart
export const KIND={
  eraser:{n:'eraser',r:.1,h:.09,v:5},pencil:{n:'pencil',r:.13,h:.07,v:5},paper:{n:'paper ball',r:.13,h:.2,v:5},apple:{n:'apple',r:.15,h:.25,v:10},book:{n:'book',r:.24,h:.1,v:15},bag:{n:'backpack',r:.33,h:.62,v:25},bin:{n:'wastebasket',r:.34,h:.6,v:25},globe:{n:'globe',r:.38,h:.8,v:30},chair:{n:'chair',r:.45,h:1.05,v:40},plant:{n:'plant',r:.55,h:1.5,v:50},desk:{n:'desk',r:.72,h:.82,v:70,a:.62,b:.45},easel:{n:'easel',r:.8,h:1.9,v:80},shelf:{n:'bookshelf',r:1.12,h:2,v:140,a:1.1,b:.32},teacher:{n:'teacher’s desk',r:1.45,h:1.1,v:300,a:1.5,b:.7},
  fork:{n:'fork',r:.1,h:.05,v:5},grape:{n:'grapes',r:.13,h:.16,v:5},milk:{n:'milk carton',r:.14,h:.36,v:10},cup:{n:'cup',r:.13,h:.26,v:5},burger:{n:'burger',r:.18,h:.24,v:10},tray:{n:'lunch tray',r:.32,h:.22,v:25},stool:{n:'stool',r:.34,h:.62,v:30},can:{n:'trash can',r:.45,h:1.15,v:40},cart:{n:'dish cart',r:.62,h:1.25,v:60},table:{n:'table',r:1.0,h:.88,v:110,a:1.5,b:.5},drinks:{n:'drink machine',r:1.0,h:2.1,v:130,a:.6,b:.5},pot:{n:'giant soup pot',r:1.6,h:2.3,v:350,a:1.6,b:1.6},
  cone:{n:'cone',r:.2,h:.5,v:10},ball:{n:'ball',r:.2,h:.4,v:10},board:{n:'skateboard',r:.32,h:.2,v:20},scooter:{n:'scooter',r:.4,h:1,v:30},trash:{n:'trash can',r:.42,h:1.1,v:35},bush:{n:'bush',r:.6,h:.9,v:45},bike:{n:'bike',r:.66,h:1.05,v:55},bench:{n:'bench',r:.85,h:.9,v:75,a:.95,b:.35},picnic:{n:'picnic table',r:1.1,h:.9,v:120,a:1.1,b:.95},tree:{n:'tree',r:1.2,h:3.6,v:140,a:.7,b:.7},hoop:{n:'basketball hoop',r:1.3,h:3.4,v:160,a:.7,b:.7},slide:{n:'slide',r:1.5,h:2.4,v:200,a:1.6,b:.6},car:{n:'car',r:1.6,h:1.5,v:230,a:1.75,b:.85},bus:{n:'school bus',r:2.5,h:2.7,v:600,a:3.7,b:1.2}};
export const PLACES=[
  {n:'Classroom',goal:'teacher',secs:75,w:8.6,d:6.2,r0:.3,top:1.75,rivals:0,tip:'Steer the hole under small things first'},
  {n:'Cafeteria',goal:'pot',secs:80,w:10,d:7.2,r0:.32,top:1.95,rivals:1,tip:'Maya’s backpack is hungry too. The bigger one wins'},
  {n:'Schoolyard',goal:'bus',secs:90,w:13.5,d:10,r0:.42,top:3,rivals:2,tip:'Swallow the school bus before the bell'}];
export const POWERS={magnet:{n:'Magnet strap',d:'Small things slide toward your hole'},dash:{n:'Rocket straps',d:'Space makes you shoot forward'},pocket:{n:'Side pocket',d:'A second, smaller hole circles around you'},clock:{n:'Late bell',d:'12 more seconds in every place'},start:{n:'Extra large',d:'Start every place with a bigger hole'},gold:{n:'Gold rush',d:'Every fifth thing is gold and pays triple'}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/* what stands where. on: the thing it lies on, y: how high */
function furnish(p,rnd){const L=[],rr=(a,b)=>a+(b-a)*rnd(),add=(k,x,z,ry=0,o={})=>{const t={k,x,z,ry,y:0,on:null,id:L.length,s:1,...o};L.push(t);return t},K=KIND;
  const free=(x,z,q,m=.06)=>L.every(t=>{if(t.on)return true;const a=K[t.k],c=Math.abs(Math.cos(t.ry))>.7,A=(c?a.a:a.b)||a.r*.8,B=(c?a.b:a.a)||a.r*.8;return Math.abs(t.x-x)>A+q+m||Math.abs(t.z-z)>B+q+m});
  const strew=(l,n)=>{for(let i=0;i<n;i++){const k=l[i%l.length],q=(K[k].a?Math.max(K[k].a,K[k].b):K[k].r)*.9;for(let j=0;j<60;j++){const x=rr(-p.w+q+.15,p.w-q-.15),z=rr(-p.d+q+.15,p.d-q-.15);if(Math.hypot(x,z-p.d*.45)<(p.rivals?.8:1.75)+q||!free(x,z,q))continue;add(k,x,z,rr(0,6.28));break}}};
  if(p.goal==='teacher'){add('teacher',0,-4.6);add('globe',-2.3,-4.9);add('apple',.9,-4.6,1,{on:0,y:1.0});add('book',-.7,-4.6,.3,{on:0,y:.98});add('book',-.72,-4.58,.7,{on:0,y:1.08});
    for(const x of[-6.4,-3.9,3.9,6.4])add('shelf',x,-5.75);add('easel',5.6,-3.9,-.5);add('plant',-7.8,-4.3);add('plant',7.8,-4.4);add('plant',-7.8,5.4);add('plant',7.8,5.4);
    for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=(c-2)*2.9,z=-2.3+r*2.45;if(c===2&&r===2)continue;const d=add('desk',x,z);add('chair',x+rr(-.12,.12),z+.86,Math.PI+rr(-.25,.25));const w=['book','pencil','apple','paper','eraser'];for(let i=0;i<2;i++)add(w[Math.floor(rnd()*5)],x-.28+i*.56,z+rr(-.12,.12),rr(0,6),{on:d.id,y:.8})}
    add('bin',-7.9,.6);add('bin',7.9,.6);strew(['bag','globe'],9);strew(['book','apple','pencil','paper','eraser'],64)}
  else if(p.goal==='pot'){add('pot',0,-5.1);for(const x of[-8.6,-7,7,8.6])add('drinks',x,-6.4);add('cart',-3.6,-5.6);add('cart',3.6,-5.6);
    for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=(c-1.5)*4.7,z=-2.2+r*3.1;const d=add('table',x,z);for(const e of[-1,1])for(const q of[-.85,.85])add('stool',x+q,z+e*.95);for(let i=0;i<3;i++)add(['tray','milk','burger','cup','grape'][Math.floor(rnd()*5)],x-1+i,z+rr(-.12,.12),rr(-.4,.4),{on:d.id,y:.88})}
    add('can',-9.4,0);add('can',9.4,0);add('can',-9.4,6.5);add('can',9.4,6.5);strew(['tray','can','cart'],9);strew(['milk','burger','grape','fork','cup'],72)}
  else{add('bus',-3.4,-8.2);for(const x of[4,8.2])add('car',x,-8.5);for(const[x,z]of[[-12.4,-8.8],[-12.3,-4],[-12.2,2],[-12.4,8.6],[12.4,-4.2],[12.3,1.6],[12.4,8.4],[-5,9],[5.4,9.1]])add('tree',x,z,rr(0,6));add('hoop',-8,-3.6,0);add('hoop',-8,6.6,Math.PI);add('slide',7.8,-2.6,.0);add('slide',8.2,5.6,Math.PI/2);
    for(const[x,z]of[[-2.6,-2.6],[2.4,-3.2],[-3,4.4],[3.2,4.2]])add('picnic',x,z);for(const[x,z,q]of[[-10.6,-.6,Math.PI/2],[10.7,-1,Math.PI/2],[0,8.6,0],[0,-5.4,0]])add('bench',x,z,q);strew(['bike','bush','bush','trash','bike'],20);strew(['scooter','board','bag'],18);strew(['ball','cone','apple','book','ball'],78)}
  return L}

export function newGame(rnd=Math.random,opt={}){
  const G={phase:'play',at:opt.at||0,score:0,t:0,left:0,events:[],perks:{},offer:[],things:[],me:null,rivals:[],falling:[],eaten:0,goal:null,ready:0,won:false,dash:0,cool:0};
  const say=(k,o={})=>G.events.push({k,...o});
  G.place=()=>PLACES[G.at];
  const size=h=>{const p=G.place();h.R=p.r0*h.k0+(p.top-p.r0*h.k0)*Math.pow(clamp(h.mass/G.need),.7)};
  G.feed=(h,m)=>{h.mass=m;size(h)};
  G.enter=()=>{const p=G.place();G.things=furnish(p,rnd);if(G.perks.gold)G.things.forEach((t,i)=>{if(i%5===2&&t.k!==p.goal)t.gold=true});G.goal=G.things.find(t=>t.k===p.goal);G.falling=[];G.left=G.full=p.secs+(G.perks.clock?12:0);
    G.need=G.things.reduce((s,t)=>s+(t.k===p.goal?0:KIND[t.k].v),0)*[1.05,1.05,1.13][G.at];   // so much makes the hole as big as it gets
    G.me={x:0,z:p.d*.45,vx:0,vz:0,mass:0,k0:G.perks.start?1.75:1,R:.3,name:'You',me:true,out:0};size(G.me);G.me.show=G.me.R;
    G.rivals=Array.from({length:p.rivals},(_,i)=>{const r={x:(i?1:-1)*p.w*.8,z:-p.d*.2,vx:0,vz:0,mass:0,k0:1,R:.3,name:i?'Leo':'Maya',i,out:0,aim:null,think:0};size(r);return r});
    G.pocket=null;G.dash=G.cool=0;G.ready=2.2;G.warned=false;G.phase='play';say('enter',{at:G.at})};
  // a hole takes a thing: it falls for half a second
  function take(h,t,by=h){t.gone=true;t.fall=0;t.by=by;t.fx=t.x;t.fz=t.z;t.fy=t.y;G.falling.push(t);const K=KIND[t.k],v=K.v*(t.gold?3:1);h.mass+=K.v;const old=h.R;size(h);if(h.me){G.score+=v;G.eaten++;say('eat',{t,v,big:K.r>h.R*.6});if(Math.floor(h.R/.25)>Math.floor(old/.25))say('grow')}
    for(const c of G.things)if(c.on===t.id&&!c.gone){c.on=null;c.drop=c.y;take(h,c,by)}
    if(t===G.goal){if(h.me)done();else{G.phase='over';G.why='stolen';say('over')}}}
  function done(){G.phase='clear';G.clear=1.7;const b=Math.ceil(G.left)*10;G.score+=b;G.bonus=b;say('clear',{b,at:G.at})}
  const fits=(R,t)=>KIND[t.k].r<=R;G.fits=t=>fits(G.me.R,t);
  function mouth(h,x,z,R){for(const t of G.things){if(t.gone||t.on!==null)continue;const K=KIND[t.k],d=Math.hypot(t.x-x,t.z-z);t.shake=t.shake>0?t.shake-1/60:0;if(d>R+K.r)continue;if(K.r<=R){if(d<Math.max(R-K.r*.45,R*.4)){if(t===G.goal&&!h.me)continue;take(h,t,{h,x,z,R});if(G.phase!=='play')return}}else if(d<R+.1){t.shake=.12;if(h.me&&t===G.goal&&!t.told){t.told=true;say('toobig',{t})}}}}
  function drive(h,x,z,sp,dt){const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}const p=G.place(),q=1-Math.exp(-dt*9);h.vx+=(x*sp-h.vx)*q;h.vz+=(z*sp-h.vz)*q;const m=Math.min(h.R*.6,1.2);h.x=clamp(h.x+h.vx*dt,-p.w+m,p.w-m);h.z=clamp(h.z+h.vz*dt,-p.d+m,p.d-m)}
  const speed=h=>1.7+h.R*1.15;G.speed=speed;
  function swallow(a,b){a.mass+=b.mass*.35;size(a);b.out=3;b.mass*=.62;b.sx=a.x;b.sz=a.z;if(a.me){const v=100;G.score+=v;say('gulp',{b,v})}else if(b.me)say('gulped',{a});else say('rival',{a,b})}
  function rival(r,dt){if(r.out>0){r.out-=dt;if(r.out<=0){const p=G.place();size(r);r.x=(G.me.x>0?-1:1)*p.w*.8;r.z=(G.me.z>0?-1:1)*p.d*.7;r.aim=null}return}
    r.think-=dt;const me=G.me;if(r.think<=0||!r.aim||r.aim.gone){r.think=.7+rnd()*.5;let b=null,s=-1;for(const t of G.things){if(t.gone||t.on!==null||t===G.goal||!fits(r.R,t))continue;const v=KIND[t.k].v/(dist(t,r)+1.2)*(.7+rnd()*.6);if(v>s){s=v;b=t}}r.aim=b}
    let x=0,z=0;const d=dist(me,r);if(!me.out&&d<me.R+r.R+1.7&&me.R>r.R*1.08){x=r.x-me.x;z=r.z-me.z}else if(!me.out&&r.R>me.R*1.12&&d<4.5){x=me.x-r.x;z=me.z-r.z}else if(r.aim){x=r.aim.x-r.x;z=r.aim.z-r.z}const l=Math.hypot(x,z)||1;drive(r,x/l,z/l,speed(r)*.72,dt);mouth(r,r.x,r.z,r.R)}
  G.boost=()=>{if(!G.perks.dash||G.cool>0||G.phase!=='play'||G.me.out>0||G.ready>.6)return false;G.dash=.34;G.cool=3;say('dash');return true};
  // ix, iz: where the student steers
  G.step=(dt,ix=0,iz=0)=>{G.t+=dt;const f=G.falling;for(let i=f.length;i--;){f[i].fall+=dt;if(f[i].fall>.75)f.splice(i,1)}
    if(G.phase==='clear'){if((G.clear-=dt)<=0){if(G.at===PLACES.length-1){G.won=true;G.score+=500;G.phase='over';say('over')}else offer()}return}
    if(G.phase!=='play')return;const me=G.me;G.cool=Math.max(0,G.cool-dt);if(G.ready>0){G.ready-=dt;if(G.ready>.6)return}
    if(me.out>0){me.out-=dt;if(me.out<=0){const p=G.place(),far=[[-1,-1],[1,-1],[-1,1],[1,1],[0,1]].map(([a,b])=>({x:a*p.w*.7,z:b*p.d*.6})).sort((a,b)=>Math.min(...G.rivals.map(r=>dist(r,b)),99)-Math.min(...G.rivals.map(r=>dist(r,a)),99))[0];me.x=far.x;me.z=far.z;me.vx=me.vz=0;size(me);say('back')}}
    else{const l=Math.hypot(ix,iz);if(l>.1){me.dx=ix/l;me.dz=iz/l}if(G.dash>0){G.dash-=dt;drive(me,me.dx||0,me.dz===undefined?-1:me.dz,speed(me)*3.4,dt)}else drive(me,ix,iz,speed(me),dt);
      if(G.perks.magnet)for(const t of G.things){if(t.gone||t.on!==null)continue;const K=KIND[t.k],d=dist(t,me);if(K.r<me.R*.55&&d<me.R+1.5&&d>.01){const v=2.3*dt/d;t.x+=(me.x-t.x)*v;t.z+=(me.z-t.z)*v;t.slide=.1}}
      mouth(me,me.x,me.z,me.R);if(G.phase!=='play')return;
      if(G.perks.pocket){const a=G.t*2.6,q=me.R*.55+.06,p=G.place(),d=me.R+q+.5;G.pocket={x:clamp(me.x+Math.cos(a)*d,-p.w+q,p.w-q),z:clamp(me.z+Math.sin(a)*d,-p.d+q,p.d-q),R:q};mouth(me,G.pocket.x,G.pocket.z,q);if(G.phase!=='play')return}}
    for(const r of G.rivals){rival(r,dt);if(r.out>0||me.out>0)continue;const d=dist(r,me);if(me.R>r.R*1.08&&d<me.R-r.R*.25)swallow(me,r);else if(r.R>me.R*1.08&&d<r.R-me.R*.25){swallow(r,me);G.pocket=null}}
    G.left-=dt;if(G.left<=10&&!G.warned){G.warned=true;say('hurry')}if(G.left<=0){G.left=0;G.phase='over';G.why='time';say('over')}};
  function offer(){G.phase='pick';const l=Object.keys(POWERS).filter(k=>!G.perks[k]);for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);say('offer')}
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return false;G.perks[k]=1;G.at++;say('perk',{p:k});G.enter();return true};
  G.enter();return G}

/* The test players. see: how well they pick what to go for, turn: seconds until they change their mind */
export const SKILL={beginner:{see:.2,turn:1.5,speed:.8},middle:{see:.6,turn:.7,speed:.93},good:{see:.95,turn:.3,speed:1}};
export function player(k,rnd=Math.random){let aim=null,t=0;return(G,dt)=>{if(G.phase==='pick'){G.choose(G.offer[Math.floor(rnd()*G.offer.length)]);return[0,0]}if(G.phase!=='play')return[0,0];const me=G.me;t-=dt;
  if(t<=0||!aim||aim.gone){t=k.turn*(.6+rnd()*.8);let s=-1;aim=null;for(const o of G.things){if(o.gone||o.on!==null||!G.fits(o))continue;const v=(o===G.goal?9999:KIND[o.k].v/(dist(o,me)+.6))*(1-k.see*.0+(rnd()-.5)*2*(1-k.see));if(v>s){s=v;aim=o}}}
  for(const r of G.rivals)if(!r.out&&r.R>me.R*1.08&&dist(r,me)<r.R+2&&k.see>.4){const d=dist(r,me);return[(me.x-r.x)/d,(me.z-r.z)/d]}
  if(!aim)return[0,0];const d=dist(aim,me)||1;if(k.see>.5)G.boost();const q=k.speed*Math.min(1,d*4);return[(aim.x-me.x)/d*q,(aim.z-me.z)/d*q]}}
