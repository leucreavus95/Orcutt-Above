/* ================================================================
   ORCUTT ABOVE · THE REALM · the battle seen from behind the champions
   Both teams stand in one straight row: the student's champions near the viewer with their backs to him, the enemies on the far side
   facing them. This file holds the camera, everybody's place on the floor, which way each fighter faces, and how he runs.
   The arena pictures (art/bh-<kind>.webp, and -p for an upright phone) are drawn with exactly the camera below.
   Rules for every fighter: he runs straight at his target and straight home, never sideways, no faster than his feet can follow;
   a skill is aimed at its target; a skill for the whole team faces the middle of the row and strikes everyone at once.
   A new fighter gets a line in BH_RUN. Loaded before realm-arenafx.js.
   ================================================================ */
const BH={wide:{pos:[0,16.5,34],at:[0,2.3,-4],fov:33,asp:16/9},tall:{pos:[0,25.5,44],at:[0,2,-4],fov:38,asp:9/16},
  floor:.5,        // height of the arena floor in the picture's world
  man:4.15,        // height of a fighter's square there
  // places on the floor: how far across, for a team of 1, 2, 3 or 4. Each team stands in one straight row, so far away from the middle
  row:{a:5.2,e:-13,pa:8,pe:-13},
  a:[[0],[-4.6,4.6],[-7.6,0,7.6],[-9.6,-3.2,3.2,9.6]],e:[[0],[-5,5],[-9,0,9],[-10.8,-3.6,3.6,10.8]],
  // on an upright phone the rows are shorter
  pa:[[0],[-2.6,2.6],[-4.4,0,4.4],[-5.4,-1.8,1.8,5.4]],pe:[[0],[-3,3],[-4.8,0,4.8],[-6,-2,2,6]]};
const bhTall=()=>matchMedia('(max-aspect-ratio:1/1)').matches;
const bhStage=()=>{const s=document.getElementById('rlb-stage');return s?s.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:innerHeight}};
// a place on the floor -> the spot on the stage, how many pixels one unit of height is there, and how steeply the camera looks down on it
function bhSee(x,z){const C=bhTall()?BH.tall:BH.wide,S=bhStage(),[,cy,cz]=C.pos,p=Math.atan2(cy-C.at[1],cz-C.at[2]),dy=BH.floor-cy,dz=cz-z,
  depth=dz*Math.cos(p)-dy*Math.sin(p),up=dy*Math.cos(p)+dz*Math.sin(p),t=Math.tan(C.fov*Math.PI/360),H=Math.max(S.height*1.04,S.width*1.04/C.asp),k=H/2/t/depth;
  return{x:S.width/2+x*k,y:S.height/2-up*k,k,el:Math.atan2(-dy,Math.hypot(x,dz)),az:Math.atan2(-x,dz)}}
// a boss stands in the middle of his row
function bhSpots(B,u){const side=B.side[u.side],n=Math.min(4,side.length),k=(bhTall()?'p':'')+(u.side?'e':'a'),X=BH[k][n-1],boss=side.find(q=>q.boss);let list=side;
  if(boss&&n===3){const o=side.filter(q=>q!==boss);list=[o[0],boss,o[1]]}
  return[X[Math.max(0,Math.min(n-1,list.indexOf(u)))],BH.row[k]]}
/* ---------- which way everybody faces ----------
   An angle on the floor: 0 is straight away from the viewer (how the champions stand), PI straight at him (the monsters).
   Whoever has nothing to do turns back to face the other team. */
const BH_AZ={};   // uid -> {side, x, z: where he stands, turn: his angle now, want: the angle he turns to, hold: keep it until his move starts, way: a run}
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
  if(!F.dead){const o=bhWrap(A.want-A.turn),s=BH_SPIN*dt*Math.min(1,.25+Math.abs(o)*2);A.turn+=Math.abs(o)<=s?o:Math.sign(o)*s}
  let x=A.x,z=A.z;const W=A.way;if(W){const k=Math.min(1,Math.max(0,(now-W.t0)/W.ms));x=W.p[0]+(W.q[0]-W.p[0])*k;z=W.p[1]+(W.q[1]-W.p[1])*k}
  const r=Math.hypot(x,C.pos[2]-z),cx=-x/r,cz=(C.pos[2]-z)/r,el=Math.atan2(C.pos[1]-BH.floor,r),[hx,hz]=bhVec(A.turn);
  return[(cx*hx+cz*hz)*Math.cos(el),Math.sin(el),(-cx*hz+cz*hx)*Math.cos(el)]};
function bhFace(uid,a,at){const A=BH_AZ[uid];if(A){A.want=a;if(at==='now')A.turn=a;A.hold=performance.now()+3000}}
const M_=BH.man/1.3;   // one metre of the arena pages, on this floor
// one metre ahead and one metre to his right, on the screen, for whoever strikes at floor place p with angle a
let BH_F=[0,-.46],BH_R=[1,0];
function bhAim(d,a,p){const o=bhSee(...p),v=(x,z)=>{const q=bhSee(p[0]+x*.3,p[1]+z*.3);return[(q.x-o.x)/o.k/.3,(q.y-o.y)/o.k/.3]},[hx,hz]=bhVec(a),f=v(hx,hz);BH_F=f.map(n=>n*d);BH_R=v(-hz,hx)}
// the middle of a line-up, as a target of its own
function bhMiddle(T){const Q=[...new Set(T)].map(fxSpot).filter(Boolean);if(!Q.length)return null;const P=Q.map(q=>bhFloor(q.x,q.y)),X=P.map(p=>p[0]),x=(Math.min(...X)+Math.max(...X))/2,z=P.reduce((s,p)=>s+p[1],0)/P.length,o=bhSee(x,z),h=o.k*BH.man;
  return{x:o.x,y:o.y,h,w:h,mid:o.y-h*.55,m:h/1.3,uid:Q[0].uid}}
// in front of his target when he comes from the viewer's side, behind it when he comes from the far side
const fxDepth=(unit,tgt,s)=>{const t=document.getElementById('rlu-'+tgt);unit.style.transition=`z-index ${s/vSp()}s linear`;unit.style.zIndex=(t?+getComputedStyle(t).zIndex||60:60)+(unit.classList.contains('e')?-1:1)};
/* ---------- running ----------
   run: metres a second. gait: how fast his own run moves over the ground when it plays at normal speed; it plays faster or slower so that the
   feet match (nothing for those who float or hop). 'm:' in front of a name means only the monster, when a champion has the same name. */
const BH_RUN={golem:[2.8,1.93],treant:[2.5,1.6],drake:[3.1,2.3],wolf:[4.2,3.68],slime:[3],specter:[3.3],wisp:[3.3],owl:[3.5],imp:[3.3],thun:[2.9,2.6],beav:[2.55,1.75],crab:[2.5,1.67],lynx:[2.9,2],glass:[2.4,1.79],'m:crab':[2.4,1.48],inkling:[2.8,1.35],papergolem:[2.6,1.42],any:[3.4,2.9]};
// run in a straight line from floor place p to q, looking where he goes. Gives the time in seconds, and a promise for the arrival
function bhRun(u,p,q,loop='run'){const uid=u.uid,A=BH_AZ[uid],F=RlFig3d,unit=document.getElementById('rlu-'+uid),spr=unit.querySelector('.rlb-spr'),shadow=unit.querySelector('.rlb-shadow'),home=bhSee(A.x,A.z),big=u.boss?1.5:u.elite?1.12:1,
  [v,gait]=u.kind!=='hero'&&BH_RUN['m:'+u.id]||BH_RUN[u.id]||BH_RUN.any,dist=Math.hypot(q[0]-p[0],q[1]-p[1])/M_/big,s=Math.max(.45,Math.min(2.1,dist/v)),sp=vSp(),a=bhAngle(p,q),turn=Math.abs(bhWrap(a-A.turn))>1.2?.2:0;
  A.want=a;F.loop(uid,loop,gait?Math.max(.8,Math.min(1.6,dist/s/gait)):1);
  const N=10,K=Array.from({length:N+1},(_,i)=>{const o=bhSee(p[0]+(q[0]-p[0])*i/N,p[1]+(q[1]-p[1])*i/N);return{transform:`translate(${(o.x-home.x).toFixed(1)}px,${(o.y-home.y).toFixed(1)}px) scale(${(o.k/home.k).toFixed(3)})`}});
  A.way={p,q,t0:performance.now()+turn*1000/sp,ms:s*1000/sp};const old=A.runs||[];
  A.runs=[spr,shadow].map(x=>{x.style.transformOrigin=x===spr?'50% 100%':'50% 50%';return x.animate(K,{duration:s*1000/sp,delay:turn*1000/sp,fill:'both'})});old.forEach(r=>r.cancel());
  return{time:s+turn,done:rlbDelay((s+turn)*1000)}}
// he is home: everything as it was
function bhRest(uid){const A=BH_AZ[uid];(A.runs||[]).forEach(r=>r.cancel());A.runs=A.way=null;const unit=document.getElementById('rlu-'+uid);if(unit)for(const x of unit.querySelectorAll('.rlb-spr,.rlb-shadow'))x.style.transformOrigin=''}
// from which angle he strikes: straight from where he stands, but never so exactly in line with the viewer that one hides the other
function bhStrike(u,p,t,least=.5){const h=bhHome(u.side);let o=bhWrap(bhAngle(p,t)-h);if(Math.abs(o)<least){const mid=(u.side?-1:1)*(t[0]<0?-1:1);o=least*(Math.abs(o)>.12?Math.sign(o):mid)}return h+o}
// before a skill he turns to his target; to the middle of the row when it is for all of them
function bhTurn(u,e){const A=BH_AZ[u.uid],T=[...new Set(e.t)];if(!A)return;const foe=T.length&&T.every(t=>BH_AZ[t]&&BH_AZ[t].side!==u.side),q=foe&&!A.way&&(T.length>1?bhMiddle(T):fxSpot(T[0]));
  if(q){const t=bhFloor(q.x,q.y),a=bhAngle([A.x,A.z],t);bhFace(u.uid,a);bhAim(fxDir(u),a,t)}else bhAim(fxDir(u),bhHome(u.side),[A.x,A.z])}
// a skill for the whole team lands on everyone at once: the first number of each target comes at the same moment
function bhAtOnce(ev,B){const out=[];for(let i=0;i<ev.length;){const e=ev[i];out.push(e);i++;if(e.k!=='act')continue;let j=i;while(j<ev.length&&ev[j].k!=='act')j++;const seg=ev.slice(i,j),u=B.find(e.u),s=u&&u.sk[e.s];i=j;
  if(s&&s.tg==='eA'&&!s.bounce&&new Set(e.t).size>1){const seen=new Set(),first=seg.filter(x=>x.k==='hit'&&!x.dot&&e.t.includes(x.u)&&!seen.has(x.u)&&seen.add(x.u));first.forEach((x,k)=>{if(k<first.length-1)x.now=1});out.push(...first,...seg.filter(x=>!first.includes(x)))}else out.push(...seg)}return out}
