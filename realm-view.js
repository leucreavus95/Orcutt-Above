/* ================================================================
   ORCUTT ABOVE · THE REALM · the battle seen from behind the champions
   Both teams stand in one straight row: the student's champions near the viewer with their backs to him, the enemies on the far side
   facing them. This file holds the camera, everybody's place on the floor, which way each fighter faces, and how he runs.
   The 3D arenas (realm-arena3d.js) are seen with exactly the camera below.
   Rules for every fighter: he runs straight at his target and straight home, never sideways, no faster than his feet can follow;
   he looks where he goes and is already facing his
   target when he arrives, so he never turns or slides on the spot before the blow; a skill is aimed at its target; a skill for the whole team faces the middle of those still
   alive (halfway between the outermost two; one left alone is the middle himself) and strikes everyone at once.
   A new fighter gets a line in BH_RUN. Loaded before realm-arenafx.js.
   ================================================================ */
const BH={wide:{pos:[0,19,37],at:[0,2.78,-4],fov:33,asp:16/9},tall:{pos:[0,25.5,44],at:[0,2,-4],fov:38,asp:9/16},
  floor:.5,        // height of the arena floor in the picture's world
  man:4.15,        // height of a fighter's square there
  // places on the floor: how far across, for a team of 1, 2, 3 or 4. Each team stands in one straight row, so far away from the middle
  row:{a:6.2,e:-16,el:-14.5,pa:8,pe:-14.9,pl:-13.3,pn:5.6,ps:6.6},   // el, pl: the enemies on a low screen (a phone held sideways) and on a short upright one, where a tall one would reach the buttons and signs at the top; pn: the champions on an upright but nearly square screen (an open folding phone), clear of the skill buttons; ps: on a short upright phone, for the same reason
  a:[[0],[-4.6,4.6],[-7.6,0,7.6],[-9.6,-3.2,3.2,9.6]],e:[[0],[-4.6,4.6],[-7.8,0,7.8],[-9.6,-3.2,3.2,9.6]],
  // on an upright phone the rows are shorter
  pa:[[0],[-2.6,2.6],[-4.4,0,4.4],[-5,-1.7,1.7,5]],pe:[[0],[-3,3],[-4.8,0,4.8],[-6,-2,2,6]]};
const BH_UPRIGHT=matchMedia('(max-aspect-ratio:1/1)'),bhTall=()=>BH_UPRIGHT.matches,bhShort=()=>bhTall()&&bhStage().height<=700;
// Asked right after something on the page was moved, the browser has to lay out the page again. So while one picture is made (bhOnce), it is measured only once
let bhSize=null;
const bhStage=()=>{const s=document.getElementById('rlb-stage');if(!s)return{left:0,top:0,width:innerWidth,height:innerHeight};if(!bhSize)return s.getBoundingClientRect();
  if(bhSize.of!==s){bhSize.of=s;bhSize.box=s.getBoundingClientRect()}return bhSize.box};
function bhOnce(f){if(bhSize)return f();bhSize={};try{return f()}finally{bhSize=null}}
// a place on the floor -> the spot on the stage, how many pixels one unit of height is there, and how steeply the camera looks down on it
// Moves are always worked out with the camera in its resting place; live: 1 for where the place is seen right now (the camera, below), or a camera of its own
function bhSee(x,z,live){const C=bhTall()?BH.tall:BH.wide,S=bhStage(),E=live===1?BH_EYE:live||BH_REST;x-=E.x;const cy=C.pos[1]+E.y,cz=C.pos[2]+E.z,p=Math.atan2(cy-C.at[1],cz-C.at[2]-E.a),dy=BH.floor-cy,dz=cz-z,
  depth=dz*Math.cos(p)-dy*Math.sin(p),up=dy*Math.cos(p)+dz*Math.sin(p),t=Math.tan(C.fov*Math.PI/360),H=Math.max(S.height*1.04,S.width*1.04/C.asp),k=H/2/t/depth;
  return{x:S.width/2+x*k,y:S.height/2-up*k,k,el:Math.atan2(-dy,Math.hypot(x,dz)),az:Math.atan2(-x,dz)}}
// a boss stands in the middle of his row
function bhSpots(B,u){const side=B.side[u.side],n=Math.min(4,side.length),k=(bhTall()?'p':'')+(u.side?'e':'a'),X=BH[k][n-1],boss=side.find(q=>q.boss);let list=side;
  if(boss&&n===3){const o=side.filter(q=>q!==boss);list=[o[0],boss,o[1]]}
  // on a nearly square screen the rows move together, so that nobody stands past its edge
  const S=bhStage(),r=S.width/S.height,near=Math.min(1,r/(bhTall()?.5625:1.3));
  return[X[Math.max(0,Math.min(n-1,list.indexOf(u)))]*near,bhRows()[u.side?1:0]]}
// how far away each team's row is on this screen: [champions, enemies]. The middle of the arena lies halfway between them (realm-arena3d.js)
function bhRows(){const S=bhStage(),R=BH.row;return bhTall()?[S.width/S.height>.7?R.pn:bhShort()?R.ps:R.pa,bhShort()?R.pl:R.pe]:[R.a,S.height<=500?R.el:R.e]}
/* ---------- which way everybody faces ----------
   An angle on the floor: 0 is straight away from the viewer (how the champions stand), PI straight at him (the monsters).
   Whoever has nothing to do turns back to face the other team. */
const BH_AZ={};   // uid -> {side, x, z: where he stands, turn: his angle now, want: the angle he turns to, hold: keep it until his move starts, way: a run, el: how high the viewer's eye is, in the upgrade scene only}
const bhWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bhHome=side=>side?Math.PI:0,bhVec=a=>[Math.sin(a),-Math.cos(a)],bhAngle=(p,q)=>Math.atan2(q[0]-p[0],p[1]-q[1]);
// place and size as CSS variables
function rlUnitStyle(B,u){const[x,z]=bhSpots(B,u),q=bhSee(x,z),S=bhStage(),U=document.getElementById('rlb-units'),R=U?U.getBoundingClientRect():S,big=u.boss?1.5:u.elite?1.12:1;
  let A=BH_AZ[u.uid];if(!A||A.B!==B)A=BH_AZ[u.uid]={B,turn:bhHome(u.side),want:bhHome(u.side),t:0};Object.assign(A,{side:u.side,x,z});
  const X=((q.x+S.left-R.left)/R.width*100).toFixed(2),Y=Math.round((q.y+S.top-R.top)/R.height*100);
  return`--x:${X};--y:${Y};--px:${X};--py:${Y};--h:1px;--s:${(q.k*BH.man*big).toFixed(2)};--d:-${(Math.random()*3).toFixed(2)}s`}
// another window size: everyone moves to his new place
addEventListener('resize',()=>{const b=rlUI&&rlUI().b;if(!b)return;for(const u of b.B.all()){const el=document.getElementById('rlu-'+u.uid);if(el)for(const p of rlUnitStyle(b.B,u).split(';')){const i=p.indexOf(':');if(p.slice(0,i)!=='--d')el.style.setProperty(p.slice(0,i),p.slice(i+1))}}});
// the spot on the stage -> the place on the floor (bhSee the other way round)
function bhFloor(X,Y){const C=bhTall()?BH.tall:BH.wide,S=bhStage(),[,cy,cz]=C.pos,p=Math.atan2(cy-C.at[1],cz-C.at[2]),dy=BH.floor-cy,t=Math.tan(C.fov*Math.PI/360),H=Math.max(S.height*1.04,S.width*1.04/C.asp),
  v=(S.height/2-Y)*2*t/H,dz=dy*(Math.cos(p)+v*Math.sin(p))/(v*Math.cos(p)-Math.sin(p));return[(X-S.width/2)*2*t/H*(dz*Math.cos(p)-dy*Math.sin(p)),cz-dz]}
// where the camera is, seen by a fighter who faces +x. Used by realm-fig3d.js for every picture it draws, so he also turns here, step by step
const BH_SPIN=11;   // radians a second
window.bhDir=F=>{const uid=F.unit.id.slice(4),A=BH_AZ[uid]||{side:F.side<0,turn:bhHome(F.side<0),x:0,z:0,t:0},C=bhTall()?BH.tall:BH.wide,now=performance.now(),dt=Math.min(.1,(now-A.t)/1000)*vSp();A.t=now;
  if(F.move)A.hold=0;else if(!(A.hold>now)&&!A.way&&!F.dead)A.want=bhHome(A.side);
  if(A.way&&A.way.c)A.want=bhAlong(A.way,bhPart(A.way,now));
  if(!F.dead){const o=bhWrap(A.want-A.turn),s=BH_SPIN*dt*Math.min(1,.25+Math.abs(o)*2);A.turn+=Math.abs(o)<=s?o:Math.sign(o)*s}
  let x=A.x,z=A.z;const W=A.way;if(W){[x,z]=bhWay(W,now)}
  const ez=C.pos[2]+BH_EYE.z,ex=BH_EYE.x-x,r=Math.hypot(ex,ez-z),cx=ex/r,cz=(ez-z)/r,el=A.el??Math.atan2(C.pos[1]+BH_EYE.y-BH.floor,r),[hx,hz]=bhVec(A.turn);
  return[(cx*hx+cz*hz)*Math.cos(el),Math.sin(el),(-cx*hz+cz*hx)*Math.cos(el)]};
// how far the shadow of a point one unit high falls, as a fighter who faces +x sees it. The sun is the one of the arenas
const BH_SUN=[-.72,.09];
window.bhSun=F=>{const A=BH_AZ[F.unit.id.slice(4)],[hx,hz]=bhVec(A?A.turn:0),[x,z]=BH_SUN;return[x*hx+z*hz,-x*hz+z*hx]};
function bhFace(uid,a,at){const A=BH_AZ[uid];if(A){A.want=a;if(at==='now')A.turn=a;A.hold=performance.now()+3000}}
const M_=BH.man/1.3;   // one metre of the arena pages, on this floor
// one metre ahead and one metre to his right, on the screen, for whoever strikes at floor place p with angle a
let BH_F=[0,-.46],BH_R=[1,0];
function bhAim(d,a,p){const o=bhSee(...p),v=(x,z)=>{const q=bhSee(p[0]+x*.3,p[1]+z*.3);return[(q.x-o.x)/o.k/.3,(q.y-o.y)/o.k/.3]},[hx,hz]=bhVec(a),f=v(hx,hz);BH_F=f.map(n=>n*d);BH_R=v(-hz,hx)}
// the middle of a line-up, as a target of its own
function bhMiddle(T){const Q=[...new Set(T)].map(fxSpot).filter(Boolean);if(!Q.length)return null;const P=Q.map(q=>bhFloor(q.x,q.y)),X=P.map(p=>p[0]),x=(Math.min(...X)+Math.max(...X))/2,z=P.reduce((s,p)=>s+p[1],0)/P.length,o=bhSee(x,z),h=o.k*BH.man;
  return{x:o.x,y:o.y,h,w:h,mid:o.y-h*.55,m:h/1.3,uid:Q[0].uid}}
// in front of his target when he comes from the viewer's side, behind it when he comes from the far side
const fxDepth=(unit,tgt,s)=>{const t=document.getElementById('rlu-'+tgt);unit.style.transition=`z-index ${s/vSp()}s linear`;unit.style.zIndex=(t?+getComputedStyle(t).zIndex||60:60)+(unit.classList.contains('e')?-1:2)};
/* ---------- running ----------
   run: metres a second. gait: how fast his own run moves over the ground when it plays at normal speed; it plays faster or slower so that the
   feet match (nothing for those who float or hop). 'm:' in front of a name means only the monster, when a champion has the same name; ':rush' behind it, that gait of his (Thorne's and Brontos's charge). */
const BH_RUN={golem:[2.8,1.93],treant:[2.5,1.6],drake:[3.1,2.3],wolf:[4.2,3.68],slime:[3],specter:[3.3],wisp:[3.3],owl:[3.5],imp:[3.3],thun:[2.75,2.38],beav:[2.55,1.75],crab:[2.5,1.67],lynx:[2.9,2],glass:[2.4,1.79],phx:[2.5,1.73],turtle:[3.4,2.89],tree:[3,2.51],ram:[3.3,3],moth:[3.1,3.09],ice:[3.9,3.75],mole:[3.3,2.5],bell:[3.2,3.04],crane:[4.6],tort:[3,2.39],bug:[3.1,2.59],bas:[3.1,2.65],shroom:[2.9,2.18],herb:[3,2.65],stag:[3.3,3.31],lance:[3,2.97],med:[2.7,2.65],pan:[3,2.43],sal:[3,2.24],raven:[3,2.6],star:[3,2.6],frowl:[2.8,2.4],jack:[3,2.76],flag:[3,3.37],deer:[2.8,2.73],marsh:[3,2.8],otter:[3,2.54],badger:[3,2.63],cham:[3,2.39],chain:[3,3.23],boar:[3,1.92],sab:[3,2.79],ray:[3,2.77],drum:[3,3.14],bow:[3,3.57],panda:[3,3.02],'stag:rush':[4.6,4.46],'thun:charge':[5,4.81],'pan:charge':[5,3.04],'sal:charge':[5.2,4.16],'raven:charge':[5,4.03],'star:charge':[5,4.22],'frowl:charge':[5,3.92],'jack:charge':[5,4.5],'flag:charge':[5,5.5],'marsh:charge':[5,4.57],'otter:charge':[5,4.14],'badger:charge':[5,4.29],'cham:charge':[5,3.91],'chain:charge':[5,5.28],'boar:charge':[5,3.14],'sab:charge':[5,4.55],'ray:charge':[5,4.52],'drum:charge':[5,5.13],'panda:charge':[5,4.93],'sab:hide':[6],leviathan:[3,1.56],frostfang:[2.6,1.78],arbiter:[3],wraith:[3.1],'m:crab':[2.4,1.48],inkling:[2.8,1.35],papergolem:[2.6,1.42],any:[3.4,2.9]};
// he gathers speed and slows down; the way he has gone after a part k of the time
const bhPace=k=>{const a=.14;k=Math.min(1,Math.max(0,k));return k<a?k*k/(2*a*(1-a)):k>1-a?1-(1-k)*(1-k)/(2*a*(1-a)):(k-a/2)/(1-a)};
// c: his way bends a little, towards this point first (bhBend). e: a second such point, for a way around something (bhRound). bhOn: the place after a part k of the way; bhAlong: which way he goes there
const bhOn=({p,q,c,e},k)=>e?[0,1].map(i=>{const j=1-k;return j*j*j*p[i]+3*j*j*k*c[i]+3*j*k*k*e[i]+k*k*k*q[i]}):[0,1].map(i=>c?(1-k)*(1-k)*p[i]+2*k*(1-k)*c[i]+k*k*q[i]:p[i]+(q[i]-p[i])*k);
const bhAlong=({p,q,c,e},k)=>e?bhAngle([0,0],[0,1].map(i=>{const j=1-k;return j*j*(c[i]-p[i])+2*j*k*(e[i]-c[i])+k*k*(q[i]-e[i])})):c?bhAngle([0,0],[0,1].map(i=>(1-k)*(c[i]-p[i])+k*(q[i]-c[i]))):bhAngle(p,q);
// flow: he does not slow down at the end, because his blow carries him on. path: his way during a blow, as a function of the seconds since it began
const bhFlow=k=>{const a=.14;k=Math.min(1,Math.max(0,k));return k<a?k*k/(2*a*(1-a/2)):(k-a/2)/(1-a/2)};
const bhPart=(W,now)=>{if(W.path)return W.path(Math.max(0,now-W.t0)/1000*W.sp);const k=Math.min(1,Math.max(0,(now-W.t0)/W.ms));return W.flow?bhFlow(k):W.pace?bhPace(k):k},bhWay=(W,now)=>bhOn(W,bhPart(W,now));
// the way from p to q on which he arrives looking along `face`
const bhBend=(p,q,face)=>{const[x,z]=bhVec(face),l=Math.hypot(q[0]-p[0],q[1]-p[1])*.34;return Math.abs(bhWrap(bhAngle(p,q)-face))<.02?null:[q[0]-x*l,q[1]-z*l]};
// what stands in the way of u: the 3D things on the field (bells, fires) and, in a group fight, the friends' champions beside them. `to`: the one he runs to doesn't count
function bhThings(u,to){const F=window.RlFig3d,b=rlUI().b,L=window.RlProp3&&F&&F.full?RlProp3.things():[];if(!L.length||!b)return[];const me=F.girth(u.uid);
  for(const x of b.B.all())if(x.pal&&x.uid!==u.uid&&BH_AZ[x.uid]&&document.getElementById('rlu-'+x.uid))L.push({uid:x.uid,x:BH_AZ[x.uid].x,z:BH_AZ[x.uid].z,r:F.girth(x.uid),pal:1});
  return L.filter(t=>t.uid!=to&&t.uid!=u.uid).map(t=>({...t,r:t.r+me+.15}))}
// how deep he would be in them at the place [x,z]
const bhInto=(T,[x,z])=>T.reduce((s,t)=>s+Math.max(0,t.r-Math.hypot(x-t.x,z-t.z))*(t.pal?.3:1),0);
// the way W, bent just as much as it takes to pass beside them. face: how he looks when he arrives
function bhRound(W,T,face){const deep=w=>{let s=0;for(let i=1;i<24;i++){const p=bhOn(w,i/24);if(Math.hypot(p[0]-W.p[0],p[1]-W.p[1])>1.2)s+=bhInto(T,p)}return s};let best=W,low=T.length?deep(W):0;if(low<.05)return W;
  const{p,q}=W,l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(p[1]-q[1])/l,(q[0]-p[0])/l],[fx,fz]=face==null?[0,0]:bhVec(face);
  for(let s=.5;s<=11;s+=.5)for(const v of[s,-s])for(const u of face==null?[1,.4,0]:[.15,.3]){const c=[0,1].map(i=>p[i]+(q[i]-p[i])*.4+n[i]*v),e=face==null?[0,1].map(i=>p[i]+(q[i]-p[i])*.7+n[i]*v*u):[q[0]-fx*l*u,q[1]-fz*l*u],w={...W,c,e},d=deep(w)+s*.02;if(d<low-.01){low=d;best=w}}
  // no way around, for someone as wide as a boss on a narrow screen: he goes straight on and leaps over it. up: how high he is after a part k of the way
  const deepIn=(w,t,d)=>Array.from({length:23},(_,i)=>bhOn(w,(i+1)/24)).some(o=>Math.hypot(o[0]-t.x,o[1]-t.z)<t.r-d);if(!T.some(t=>deepIn(best,t,.9)))return best;
  const over=T.filter(t=>!t.pal&&deepIn(W,t,0));if(!over.length)return best;
  const K=[];for(let i=0;i<=40;i++){const o=bhOn(W,i/40);if(over.some(t=>Math.hypot(o[0]-t.x,o[1]-t.z)<t.r))K.push(i/40)}if(!K.length)return W;
  const a=Math.max(0,K[0]-.06),z=Math.min(1,K[K.length-1]+.06),h=Math.max(...over.map(t=>t.h))+.5;return{...W,up:k=>k<=a||k>=z?0:h*1.15*Math.min(1,4.6*(k-a)*(z-k)/(z-a)**2)}}
// run from floor place p to q, looking where he goes; face: which way he looks when he arrives (without it, a straight line). Gives the time in seconds, and a promise for the arrival
const bhLong=W=>{let s=0,a=W.p;for(let i=1;i<=16;i++){const b=bhOn(W,i/16);s+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return s};
function bhRun(u,p,q,loop='run',face=null,flow=0,to=null){const uid=u.uid,A=BH_AZ[uid],F=RlFig3d,unit=document.getElementById('rlu-'+uid),spr=unit.querySelector('.rlb-spr'),shadow=unit.querySelector('.rlb-shadow'),home=bhSee(A.x,A.z),big=u.boss?1.5:u.elite?1.12:1,
  [v,gait]=u.kind!=='hero'&&(BH_RUN['m:'+rlMonArt(u)+':'+loop]||BH_RUN['m:'+rlMonArt(u)])||BH_RUN[u.id+':'+loop]||BH_RUN[u.id]||BH_RUN.any,W=bhRound({p,q,c:face==null?null:bhBend(p,q,face)},bhThings(u,to),face),dist=bhLong(W)/M_/big,s=Math.max(.45,Math.min(2.1,dist/v)),sp=vSp(),a=bhAlong(W,0),turn=Math.abs(bhWrap(a-A.turn))>1.2?.2:0;
  A.want=a;const rate=gait?Math.max(.8,Math.min(1.6,dist/s/gait)):1;F.loop(uid,loop,rate);if(typeof rlSfxFeet==='function')rlSfxFeet(u,rate,s+turn);
  const N=20,K=Array.from({length:N+1},(_,i)=>{const e=flow?bhFlow(i/N):bhPace(i/N),o=bhSee(...bhOn(W,e));return{transform:`translate(${(o.x-home.x).toFixed(1)}px,${(o.y-home.y).toFixed(1)}px) scale(${(o.k/home.k).toFixed(3)})`}});
  A.way={...W,t0:performance.now()+turn*1000/sp,ms:s*1000/sp,pace:1,flow};if(A.x!==q[0]||A.z!==q[1])bhWatch(q,u.side,s*1000+3500,1,uid);else bhWatch(null);const old=A.runs||[];
  A.runs=[spr,shadow].map(x=>{x.style.transformOrigin=x===spr?'50% 100%':'50% 50%';return x.animate(K,{duration:s*1000/sp,delay:turn*1000/sp,fill:'both'})});old.forEach(r=>r.cancel());
  return{time:s+turn,done:rlbDelay((s+turn)*1000)}}
// during his blow he goes on from p to q; path(t): which part of it he has gone after t seconds, `time` seconds in all. It follows a bhRun
function bhStep(u,p,q,path,time){const uid=u.uid,A=BH_AZ[uid],unit=document.getElementById('rlu-'+uid),home=bhSee(A.x,A.z),sp=vSp(),N=24,W={p,q},old=A.runs||[],
  K=Array.from({length:N+1},(_,i)=>{const o=bhSee(...bhOn(W,path(i/N*time)));return{transform:`translate(${(o.x-home.x).toFixed(1)}px,${(o.y-home.y).toFixed(1)}px) scale(${(o.k/home.k).toFixed(3)})`}});
  A.way={...W,path,sp,t0:performance.now(),ms:time*1000/sp};A.runs=['.rlb-spr','.rlb-shadow'].map(s=>{const x=unit.querySelector(s);return x.animate(K,{duration:time*1000/sp,fill:'both'})});old.forEach(r=>r.cancel())}
// he is home: everything as it was
function bhRest(uid){const A=BH_AZ[uid];(A.runs||[]).forEach(r=>r.cancel());A.runs=A.way=null;const unit=document.getElementById('rlu-'+uid);if(unit)for(const x of unit.querySelectorAll('.rlb-spr,.rlb-shadow'))x.style.transformOrigin=''}
// from which angle he strikes: straight from where he stands, but never so exactly in line with the viewer that one hides the other
function bhStrike(u,p,t,least=.3){const h=bhHome(u.side);let o=bhWrap(bhAngle(p,t)-h);if(Math.abs(o)<least){const mid=(u.side?-1:1)*(t[0]<0?-1:1);o=least*(Math.abs(o)>.12?Math.sign(o):mid)}return h+o}
// how far a champion turns to one friend (1: all the way). Brenna's long lantern would reach into whoever stands beside her
const BH_LOOK={med:.45};
// before a skill he turns to his target; to the middle of the row when it is for all of them
function bhTurn(u,e){const A=BH_AZ[u.uid],T=[...new Set(e.t)];if(!A)return;const foe=T.length&&T.every(t=>BH_AZ[t]&&BH_AZ[t].side!==u.side),q=foe&&!A.way&&(T.length>1?bhMiddle(T):fxSpot(T[0]));
  if(q){const t=bhFloor(q.x,q.y);bhWatch([t[0]*.5,(t[1]+A.z)/2],u.side,1900,.4);const a=bhAngle([A.x,A.z],t);bhFace(u.uid,a);bhAim(fxDir(u),a,t)}else{bhAim(fxDir(u),bhHome(u.side),[A.x,A.z]);
    // a skill for one friend (Sage): the caster turns to them, and back again as the move ends
    const f=!foe&&T.length===1&&T[0]!==u.uid&&!A.way&&BH_AZ[T[0]];if(f){const h=bhHome(u.side);bhFace(u.uid,h+bhWrap(bhAngle([A.x,A.z],[f.x,f.z])-h)*(BH_LOOK[u.id]||1));A.hold=performance.now()+1800/vSp()}}}
// a skill for the whole team lands on everyone at once: the first number of each target comes at the same moment
function bhAtOnce(ev,B){const out=[];for(let i=0;i<ev.length;){const e=ev[i];out.push(e);i++;if(e.k!=='act')continue;let j=i;while(j<ev.length&&ev[j].k!=='act')j++;const seg=ev.slice(i,j),u=B.find(e.u),s=u&&u.sk[e.s];i=j;
  if(s&&s.tg==='eA'&&!s.bounce&&new Set(e.t).size>1){const seen=new Set(),first=seg.filter(x=>x.k==='hit'&&!x.dot&&e.t.includes(x.u)&&!seen.has(x.u)&&seen.add(x.u));first.forEach((x,k)=>{if(k<first.length-1)x.now=1});out.push(...first,...seg.filter(x=>!first.includes(x)))}else out.push(...seg)}return out}

/* ---------- the camera ----------
   It rests at the places in BH, and moves a little: it drifts, leans in for a spell, and goes along with whoever
   runs to his target. Everything in the battle is still worked out for the resting camera; once per frame each fighter and the
   effects are moved to where the camera sees them now (bhCamera). bhHere is the way back, from the screen to the resting picture. */
const BH_REST={x:0,y:0,z:0,a:0},BH_EYE={x:0,y:0,z:0,a:0,gx:0,gz:-2,v:{x:0,y:0,z:0,a:0,gx:0,gz:0},t:0};
let bhShot=null;   // what it looks at: floor place, how near it goes (0 to 1), until when
function bhWatch(q,side,ms=0,k=1,uid=null){bhShot=q&&{q,side,k,uid,end:performance.now()+ms/vSp()}}
// on an upright phone the picture is narrow: when a champion sets out for home, the camera goes back at once, so that he lands inside it
function bhBack(uid){if(bhShot&&bhTall()&&(bhShot.uid==null||bhShot.uid==uid))bhShot={...bhShot,k:0}}
const bhStill=()=>typeof STILL!=='undefined'&&STILL;
function bhCamera(){const E=BH_EYE,now=performance.now(),dt=Math.min(.1,(now-E.t)/1000);if(dt<=0)return;E.t=now;const box=document.getElementById('rlb-units');if(!box)return;
  const S=bhShot&&now<bhShot.end?bhShot:null,t=now/1000,to={x:.3*Math.sin(t*.42),y:.18*Math.sin(t*.31+1),z:0,a:0,gx:0,gz:-2};
  if(S){const k=S.k,far=!S.side||S.k<1;to.x+=S.q[0]*(far?.38:.28)*k;to.y-=(far?3:1.8)*k;to.z-=(far?5.4:2)*k;to.a-=(far?2:0)*k;const A=BH_AZ[S.uid];[to.gx,to.gz]=A&&A.way?bhWay(A.way,now):S.q}
  if(rlUI().b)bhKeep(to,rlUI().b.B);
  // a spring without a bounce: it starts and stops softly
  const w=(S?3.4:2.8)*vSp();for(const c in to){if(bhStill()){E[c]=BH_REST[c]||0;continue}const n=Math.max(1,Math.ceil(dt*60)),h=dt/n,f=c[0]==='g'?w*3:w;for(let i=0;i<n;i++){E.v[c]+=(f*f*(to[c]-E[c])-2*f*E.v[c])*h;E[c]+=E.v[c]*h}}
  if(bhStill())return;
  const R=bhStage();E.W=R.width;E.H=R.height;
  for(const el of box.children){const A=BH_AZ[el.id.slice(4)];if(!A)continue;const p=A.way?bhWay(A.way,now):[A.x,A.z],h=bhSee(A.x,A.z),b=A.way?bhSee(...p):h,l=bhSee(...p,1),s=l.k/b.k;
    A.cam=[s,l.x-h.x-s*(b.x-h.x),l.y-h.y-s*(b.y-h.y),h.x,h.y];el.style.scale=s.toFixed(4);el.style.translate=`${A.cam[1].toFixed(2)}px ${A.cam[2].toFixed(2)}px`}
  // the effects are flat pictures at the place of whoever runs, or else where the camera looks (E.gx, E.gz)
  const g=bhSee(E.gx,E.gz),l=bhSee(E.gx,E.gz,1),s=l.k/g.k,m=(E.m=[s,l.x-s*g.x,l.y-s*g.y])&&`matrix(${s.toFixed(4)},0,0,${s.toFixed(4)},${(l.x-s*g.x).toFixed(2)},${(l.y-s*g.y).toFixed(2)})`;
  for(const c of[document.getElementById('rlb-vfx'),typeof fxFloorCv!=='undefined'&&fxFloorCv,typeof fxHitCv!=='undefined'&&fxHitCv])if(c){c.style.transformOrigin='0 0';c.style.transform=m}}
// the camera goes only so near and so far to the side that all the champions stay in the picture, each as broad as he is. On a wide screen there is room for his weapon and his health bar too.
// Where even its resting place is too near for them it steps back a little. On a short phone it also stays far enough away to keep them above the skill buttons
function bhKeep(to,B){const L=B.side[0].filter(u=>u.hp>0&&BH_AZ[u.uid]).map(u=>[BH_AZ[u.uid],(window.RlFig3d&&RlFig3d.across&&RlFig3d.across(u.uid)||1.1)+(bhTall()?.15:.6)]);if(!L.length)return;
  const l=Math.min(...L.map(([A,w])=>A.x-w)),r=Math.max(...L.map(([A,w])=>A.x+w)),z=L[0][0].z,S=bhStage(),half=()=>S.width/2/bhSee(0,z,to).k,low=bhShort()?bhSee(0,z).y+S.height*.03:1e9,near=()=>half()*2<r-l||bhSee(0,z,to).y>low;
  for(let i=0;i<8&&near();i++)for(const c of'yza')to[c]*=.8;for(let i=0;i<10&&half()*2<r-l;i++)to.z+=.4;
  const h=half(),a=r-h,b=l+h;to.x=a>b?(a+b)/2:Math.max(a,Math.min(b,to.x))}
// a box on the screen (from the stage's corner) that belongs to a fighter -> the same box for the resting camera
function bhHere(uid,r){const A=BH_AZ[uid],C=A&&A.cam;if(!C||bhStill())return r;const[s,tx,ty,hx,hy]=C;return{x:hx+(r.x-hx-tx)/s,y:hy+(r.y-hy-ty)/s,w:r.w/s,h:r.h/s}}
