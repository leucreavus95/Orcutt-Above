/* How the students move in Recess Rumble. Every move is worked out here from what the player is doing in the match (how fast, which way,
   kicking, sliding, falling), so the feet always keep pace with the grass. Lengths are in body heights; the figure faces +z, its left is +x.
   A pose is a turn for every bone plus where the hips are; poses are mixed, then put on the skeleton. */
import * as THREE from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),D=Math.PI/180,Y=V(0,1,0);
const REST={Hips:[0,.43,-.012],Spine:[0,.485,-.01],Spine01:[0,.545,-.006],Spine02:[0,.605,-.006],neck:[0,.715,-.02],Head:[0,.755,-.02],
  LeftShoulder:[.028,.685,-.015],LeftArm:[.082,.662,-.014],LeftForeArm:[.137,.566,-.027],LeftHand:[.183,.482,-.019],
  LeftUpLeg:[.054,.41,-.008],LeftLeg:[.079,.24,-.013],LeftFoot:[.102,.068,-.03],LeftToeBase:[.124,.022,.035]};
for(const k in REST)if(k.startsWith('Left'))REST['Right'+k.slice(4)]=[-REST[k][0],REST[k][1],REST[k][2]];
const PARENT={Spine:'Hips',Spine01:'Spine',Spine02:'Spine01',neck:'Spine02',Head:'neck'};
for(const s of['Left','Right'])Object.assign(PARENT,{[s+'Shoulder']:'Spine02',[s+'Arm']:s+'Shoulder',[s+'ForeArm']:s+'Arm',[s+'Hand']:s+'ForeArm',[s+'UpLeg']:'Hips',[s+'Leg']:s+'UpLeg',[s+'Foot']:s+'Leg',[s+'ToeBase']:s+'Foot'});
const ORDER=['Hips','Spine','Spine01','Spine02','neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].map(b=>s+b))];
const OFF={};for(const b of ORDER){const p=PARENT[b];OFF[b]=p?V(...REST[b]).sub(V(...REST[p])):V(...REST[b])}
const along=(a,b)=>V(...REST[b]).sub(V(...REST[a]));
const L1=along('LeftUpLeg','LeftLeg').length(),L2=along('LeftLeg','LeftFoot').length();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const newPose=()=>({hip:V(...REST.Hips),q:Object.fromEntries(ORDER.map(b=>[b,new THREE.Quaternion()]))});   // q: turns in the figure's own space
const eul=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*D,y*D,z*D,'YXZ'));
const T=V(),T2=V(),Q=new THREE.Quaternion();
// turns bone b so its length points along dir, twisting as little as possible from its parent
function aim(P,b,child,dir){const s=b.startsWith('Left')?'Left':'Right',q=P.q[b],pq=P.q[PARENT[b]];T.copy(along(b,child)).normalize().applyQuaternion(pq);T2.copy(dir).normalize();q.setFromUnitVectors(T,T2).multiply(pq);return s}
export const jointAt=(P,b)=>{const p=PARENT[b];return p?OFF[b].clone().applyQuaternion(P.q[p]).add(jointAt(P,p)):P.hip.clone()};
// how the thigh and shin must point for the ankle to be at `at`, with the knee toward `knee`
function reach(P,s,at,knee){const d=V(...at).sub(jointAt(P,s+'UpLeg'));let n=d.length();const max=(L1+L2)*.998;if(n>max){d.multiplyScalar(max/n);n=max}
  const x=(L1*L1-L2*L2+n*n)/(2*n),r=Math.sqrt(Math.max(0,L1*L1-x*x)),e=d.clone().normalize(),p=V(...(knee||[s==='Left'?.12:-.12,0,1]));p.addScaledVector(e,-p.dot(e)).normalize();
  const u=e.clone().multiplyScalar(x).addScaledVector(p,r);return[u,d.sub(u)]}
/* Where a foot is now, and putting it somewhere else: {x,y,z} of the ankle, yaw it points to, pitch (heel up +), toe bend; angles in radians */
export function footOf(P,s){const a=jointAt(P,s+'Foot'),q=P.q[s+'Foot'],f=V(0,0,1).applyQuaternion(q);return{x:a.x,y:a.y,z:a.z,yaw:Math.atan2(f.x,f.z),pitch:Math.asin(clamp(-f.y,-1,1)),toe:q.angleTo(P.q[s+'ToeBase'])}}
export function setFoot(P,s,o){const[u,f]=reach(P,s,[o.x,o.y,o.z]);aim(P,s+'UpLeg',s+'Leg',u);aim(P,s+'Leg',s+'Foot',f);P.q[s+'Foot'].copy(eul(o.pitch/D,o.yaw/D,0));P.q[s+'ToeBase'].copy(P.q[s+'Foot']).multiply(eul(-o.toe/D,0,0))}
// where the feet belong when standing still
export const STAND={Left:{x:.112,z:.018,yaw:10*D},Right:{x:-.112,z:-.03,yaw:-10*D}};
/* o: hip [x,y,z] (moved from standing), hips/chest/head [lean forward, turn left, tilt] in degrees,
   armL/armR {u,f}: which way the upper arm and forearm point; legL/legR {at:[x,y,z] of the ankle, pitch, knee:[x,y,z] pole} or {u,f,pitch} */
export function build(P,o){
  P.hip.set(...REST.Hips).add(T.set(...(o.hip||[0,0,0])));
  const h=o.hipsQ||eul(...(o.hips||[0,0,0])),c=o.chestQ||eul(...(o.chest||[0,0,0])),hd=o.headQ||eul(...(o.head||[0,0,0]));
  P.q.Hips.copy(h);P.q.Spine.slerpQuaternions(h,c,.35);P.q.Spine01.slerpQuaternions(h,c,.75);P.q.Spine02.copy(c);P.q.neck.slerpQuaternions(c,hd,.45);P.q.Head.copy(hd);
  for(const[s,k]of[['Left','L'],['Right','R']]){
    P.q[s+'Shoulder'].copy(c);const a=o['arm'+k];
    aim(P,s+'Arm',s+'ForeArm',T.set(...a.u).clone());aim(P,s+'ForeArm',s+'Hand',T.set(...a.f).clone());P.q[s+'Hand'].copy(P.q[s+'ForeArm']);
    const l=o['leg'+k];let u,f;
    if(l.at)[u,f]=reach(P,s,l.at,l.knee);
    else{u=V(...l.u);f=V(...l.f)}
    aim(P,s+'UpLeg',s+'Leg',u);aim(P,s+'Leg',s+'Foot',f);
    if(l.loose){P.q[s+'Foot'].copy(P.q[s+'Leg']).multiply(eul(25,0,0))}else P.q[s+'Foot'].copy(eul(l.pitch||0,(l.out??0)*(k==='L'?1:-1)+(o.footTurn||0),0));
    P.q[s+'ToeBase'].copy(P.q[s+'Foot']);if(l.toe)P.q[s+'ToeBase'].multiply(eul(-l.toe,0,0));
  }return P}
const LOW=new Set(ORDER.filter(b=>/Hips|Leg|Foot|Toe/.test(b)));
// only the legs and hips (low), or only what is above them
export function blendPart(P,A,t,low){if(t<=0)return P;if(low)P.hip.lerp(A.hip,t);for(const b of ORDER)if(LOW.has(b)===low)P.q[b].slerp(A.q[b],t);return P}
export function blend(P,A,t){if(t<=0)return P;P.hip.lerp(A.hip,t);for(const b of ORDER)P.q[b].slerp(A.q[b],t);return P}
export function put(P,bones){bones.Hips.position.copy(P.hip);for(const b of ORDER){const p=PARENT[b];if(p)bones[b].quaternion.copy(Q.copy(P.q[p]).invert().multiply(P.q[b]));else bones[b].quaternion.copy(P.q[b])}}
// the lowest point of the figure, for resting a fallen one on the grass
const THICK={Head:.115,Spine02:.085,Hips:.085,LeftHand:.03,RightHand:.03,LeftFoot:.04,RightFoot:.04,LeftLeg:.04,RightLeg:.04,LeftForeArm:.03,RightForeArm:.03};
export function lowest(P){let m=9;for(const b in THICK){const j=jointAt(P,b);if(b==='Head')j.add(T.set(0,.125,.01).applyQuaternion(P.q.Head));m=Math.min(m,j.y-THICK[b])}return m}

/* ---------- running ----------
   A foot on the grass moves back exactly as fast as the body moves forward; the faster the run, the longer both feet are in the air. */
export function gait(v){const f=1.05+.62*Math.min(v,1.4)+.27*clamp(v-1.4,0,3),k=clamp((v-.4)/3.2);let duty=mix(.62,.27,Math.sqrt(k)),A=duty*v/f/2;const M=.205;if(A>M){A=M;duty=2*A*f/v}return{f,duty,A,k}}
function foot(u,g,run){const{duty,A}=g;let z,y,pitch,toe=0;
  if(u<duty){const s=u/duty;z=A-2*A*s;const off=clamp((s-.6)/.4);y=.068+off*off*.045*run;pitch=mix(-9*run*(1-clamp(s*4)),42*run,off*off);toe=off*off*30*run}
  else{const s=(u-duty)/(1-duty),d=(1-duty)/duty*2*A;                  // leaves and lands at the speed of the grass
    const s2=s*s,s3=s2*s;z=-A*(2*s3-3*s2+1)+A*(-2*s3+3*s2)+(-d*.5)*(s3-2*s2+s)+(-d*.5)*(s3-s2);
    const up=Math.sin(Math.PI*Math.pow(s,.72));y=.068+(.03+.15*run)*up*up*(1-.25*s)+.045*run*(1-ease(s*2.2));pitch=mix(42*run,-9*run,ease(s*1.15))+30*run*Math.sin(Math.PI*clamp(s*1.4))*(s<.71?1:0);toe=30*run*(1-ease(s*3))}
  return{z,y,pitch,toe}}
/* m: v speed, ph stride place 0..1, turn (+ = turning left), push (speeding up +, braking -), t time, ready (ball at the feet), side: sideways speed */
export function run(P,m){const{v,ph,t}=m,g=gait(Math.max(v,.05)),go=ease(v/.55),rn=ease((v-.5)/1.6),ti=m.turn||0,pu=m.push||0;
  const a=ph%1,b=(ph+.5)%1,fL=foot(a,g,rn),fR=foot(b,g,rn),sw=Math.cos((a-g.duty*.1)*2*Math.PI);   // sw: +1 when the left foot lands in front
  const bob=-Math.cos((a-g.duty/2)*4*Math.PI),br=Math.sin(t*2.1),w=Math.sin(t*1.05);
  const st=.112-.035*rn,ankle=(f,x,i)=>[mix(i*.112,x*st,go)+ti*.0,mix(.068,f.y,go),mix(i>0?.018:-.03,f.z,go)];
  const lean=mix(4,15,rn)+pu*9,tw=mix(0,13,go)*mix(.6,1,rn),bank=-ti*13*rn;
  const arm=(s,p)=>{const A=mix(16,50,rn)*go,th=(p*A-mix(0,10,rn)+lean*.5)*D,el=mix(28,92,Math.max(rn,go*.35))*D+Math.max(0,p)*14*D*rn,x=mix(.42,.3,go)*s;
    return{u:[x+.02*br*s,-Math.cos(th),Math.sin(th)],f:[mix(.12,-.28-.2*Math.max(0,p),rn)*s,-Math.cos(th+el),Math.sin(th+el)]}};
  return build(P,{hip:[mix(w*.006,0,go)-bank*.0008,mix(-.012+br*.0025,-.026-.012*rn+bob*(.008+.012*rn),go),mix(0,.012,rn)],
    hips:[mix(3,lean*.45,go),-sw*tw*.6,bank*.6+sw*0],chest:[lean+br*(1-go),sw*tw,bank],head:[mix(0,2,rn)+br*.4+(m.look||0),mix(w*4,ti*14,go),bank*.35],
    armL:arm(1,-sw),armR:arm(-1,sw),legL:{at:ankle(fL,1,1),pitch:fL.pitch*go,toe:fL.toe*go,out:mix(10,3,go)},legR:{at:ankle(fR,-1,-1),pitch:fR.pitch*go,toe:fR.toe*go,out:mix(10,3,go)}})}

/* ---------- kicking ---------- */
const lerp3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function keys(K,p){let i=0;while(i<K.length-2&&p>K[i+1].p)i++;const a=K[i],b=K[i+1],t=ease((p-a.p)/(b.p-a.p)),o={};for(const k in a)if(k!=='p')o[k]=Array.isArray(a[k])?lerp3(a[k],b[k],t):mix(a[k],b[k],t);return o}
/* p: 0 ready, 1 leg drawn right back, 1.45 boot meets the ball, 2 followed through, 3 back on both feet */
const KICK=[
  {p:0,  hip:[.0,-.025,0],  hips:[5,0,0],   chest:[10,0,0],  head:[14,0,0], r:[-.1,.07,-.06], rp:0,  lu:[.5,-.85,.15],lf:[.25,-.7,.55],ru:[-.5,-.85,-.1],rf:[-.25,-.8,.45]},
  {p:1,  hip:[.035,-.035,.0],hips:[14,-24,3],chest:[8,18,5],  head:[24,4,0], r:[-.12,.215,-.25],rp:66,lu:[.95,-.1,.35],lf:[.7,.25,.65],  ru:[-.62,-.45,-.72],rf:[-.45,-.55,-.35]},
  {p:1.45,hip:[.04,-.03,.03],hips:[-4,10,4],chest:[14,-6,6],  head:[26,0,0], r:[-.03,.085,.2], rp:34, lu:[.95,-.3,-.05],lf:[.75,.1,.5],  ru:[-.75,-.55,.1],rf:[-.55,-.6,.4]},
  {p:2,  hip:[.035,-.005,.05],hips:[-16,26,3],chest:[6,-20,2],head:[8,0,0],  r:[.05,.345,.37],  rp:4, lu:[.75,-.4,-.62],lf:[.6,-.2,-.35],ru:[-.45,-.35,.8],rf:[-.05,.1,.9]},
  {p:3,  hip:[0,-.03,.0],   hips:[4,0,0],   chest:[9,0,0],   head:[4,0,0],  r:[-.1,.07,.05], rp:0,  lu:[.45,-.88,.05],lf:[.2,-.7,.6],ru:[-.45,-.88,.05],rf:[-.2,-.7,.6]}];
export function kick(P,p,run){const k=keys(KICK,p);return build(P,{hip:k.hip,hips:k.hips,chest:k.chest,head:k.head,armL:{u:k.lu,f:k.lf},armR:{u:k.ru,f:k.rf},
  legL:{at:[.075,.068+(p>1.8&&p<2.4?.03:0),-.03],pitch:p>1.8&&p<2.4?14:0,out:8},legR:{at:k.r,pitch:k.rp,out:4}})}

/* ---------- sliding, jumping, cheering, slumping, the keeper ---------- */
export function slide(P,t){const s=Math.sin(t*20)*.01;return build(P,{hip:[.0,-.325,-.05],hips:[-48,14,-16],chest:[-26,4,-14],head:[4,0,-4],armL:{u:[.62,-.5,-.62],f:[.3,-.9,-.35]},armR:{u:[-.72,.5,.25],f:[-.45,.8,.35]},
  legL:{at:[.1,.06,.11],knee:[1,.6,.15],pitch:35,out:40},legR:{at:[-.05,.075+s,.33],knee:[0,1,.2],pitch:-38}})}
/* t: 0 off the ground, .5 at the top, 1 back down. leap: 0 straight up with both knees tucked, 1 a running jump with the legs apart */
const HOP=[
  {p:0,  hips:[6,0,0], chest:[8,0,0],  head:[-10,0,0],a:[.5,-.5,.7],  b:[.25,.35,.9], l:[.085,.0,-.07],  r:[-.085,.0,-.07],lp:58,rp:58},
  {p:.22,hips:[-2,0,0],chest:[-6,0,0], head:[-12,0,0],a:[.5,.75,.45], b:[.2,1,.25],   l:[.09,.09,-.12],  r:[-.09,.12,-.1], lp:55,rp:50},
  {p:.5, hips:[10,0,0],chest:[8,0,0],  head:[-4,0,0], a:[.8,.45,.4],  b:[.45,.8,.45], l:[.12,.235,-.05], r:[-.12,.25,-.0], lp:34,rp:26},
  {p:.78,hips:[6,0,0], chest:[8,0,0],  head:[4,0,0],  a:[.95,.1,.2],  b:[.75,.45,.4], l:[.12,.12,.02],   r:[-.12,.12,.05], lp:12,rp:8},
  {p:1,  hips:[6,0,0], chest:[12,0,0], head:[8,0,0],  a:[.85,-.35,.2],b:[.6,-.1,.7],  l:[.115,.068,.0],  r:[-.115,.068,.0],lp:4, rp:4}];
const LEAP=[
  {p:0,  hips:[8,0,0], chest:[14,0,0], head:[-6,0,0], a:[.4,-.6,-.75],b:[.2,-.5,-.6], l:[.07,.27,.17],   r:[-.06,.02,-.2], lp:8, rp:60},
  {p:.3, hips:[4,-8,0],chest:[4,10,0], head:[-8,0,0], a:[.75,.35,-.5],b:[.5,.75,-.2], l:[.08,.29,.21],   r:[-.07,.2,-.27],lp:4,rp:80},
  {p:.6, hips:[6,-6,0],chest:[10,8,0], head:[-2,0,0], a:[.95,.15,.0], b:[.75,.5,.3],  l:[.075,.22,.27],   r:[-.07,.21,-.25], lp:-8,rp:78},
  {p:1,  hips:[8,0,0], chest:[16,0,0], head:[2,0,0],  a:[.6,-.6,-.4], b:[.4,-.4,.5],  l:[.07,.068,.17],  r:[-.07,.17,-.24],lp:-10,rp:58}];
const flip=(v,s)=>[v[0]*s,v[1],v[2]],air=(P,k,o)=>build(P,{hip:[0,0,0],hips:k.hips,chest:k.chest,head:k.head,armL:{u:k.a,f:k.b},armR:{u:o?[-k.a[0],k.a[1],-k.a[2]]:flip(k.a,-1),f:o?[-k.b[0],k.b[1],Math.abs(k.b[2])+.3]:flip(k.b,-1)},legL:{at:k.l,pitch:k.lp,out:6},legR:{at:k.r,pitch:k.rp,out:6}});
const B=newPose();
export function jump(P,t,leap){air(P,keys(HOP,t),0);return leap>.01?blend(P,air(B,keys(LEAP,t),1),leap):P}
export function land(P){return build(P,{hip:[0,-.115,-.03],hips:[24,0,0],chest:[32,0,0],head:[2,0,0],armL:{u:[.6,-.6,-.35],f:[.4,-.5,.6]},armR:{u:[-.6,-.6,-.35],f:[-.4,-.5,.6]},legL:{at:[.12,.068,-.0],knee:[.3,0,1],out:14},legR:{at:[-.12,.068,-.0],knee:[-.3,0,1],out:14}})}
export function cheer(P,t,kind){const b=Math.abs(Math.sin(t*7)),w=Math.sin(t*7);
  if(kind===1)return build(P,{hip:[0,-.05+b*.1,0],hips:[0,w*10,0],chest:[-8,w*8,w*4],head:[-14,0,-w*6],armL:{u:[.55,.8,.1],f:[.15,1,.1+.2*w]},armR:{u:[-.55,.8,.1],f:[-.15,1,.1-.2*w]},legL:{at:[.1,.068+Math.max(0,b-.4)*.12,-.03],pitch:b*30},legR:{at:[-.1,.068+Math.max(0,b-.4)*.12,-.03],pitch:b*30}});
  if(kind===2)return build(P,{hip:[w*.03,-.03-b*.02,0],hips:[4,w*16,w*4],chest:[2,-w*18,-w*7],head:[-4,w*8,w*8],armL:{u:[.7,-.2+w*.6,.4],f:[-.1,.9,.45]},armR:{u:[-.7,-.2-w*.6,.4],f:[.1,.9,.45]},legL:{at:[.12,.068,-.03]},legR:{at:[-.12,.068,-.03]}});   // arms pumping in turn
  return build(P,{hip:[0,-.03+b*.05,0],hips:[0,0,0],chest:[-4,w*6,0],head:[-10,0,0],armL:{u:[.7,-.5,.35],f:[.2,-.2,.9]},armR:{u:[-.35,.95,.05],f:[-.1,1,.12*w]},legL:{at:[.1,.068,-.03]},legR:{at:[-.1,.068,-.03]}})}   // one fist up
export function clap(P,t){const w=.5+.5*Math.sin(t*16);return build(P,{hip:[0,-.012,0],chest:[2,0,0],head:[-4,0,0],armL:{u:[.42,-.7,.6],f:[-.35-.3*w,.5,.8]},armR:{u:[-.42,-.7,.6],f:[.35+.3*w,.5,.8]},legL:{at:[.1,.068,-.03]},legR:{at:[-.1,.068,-.03]}})}
export function sad(P,t){const b=Math.sin(t*1.6);return build(P,{hip:[0,-.03,0],hips:[8,0,0],chest:[24+b,0,0],head:[42+b*2,Math.sin(t*2.4)*10,0],armL:{u:[.3,-.95,.18],f:[.05,-.95,.3]},armR:{u:[-.3,-.95,.18],f:[-.05,-.95,.3]},legL:{at:[.1,.068,-.03]},legR:{at:[-.1,.068,-.03]}})}
/* v: sideways speed (+ = to its left). ph: place in the side-step, which moves on by one for every sidestep(v) covered. One foot steps out and
   the other follows; a foot on the grass stays where it is while the body passes over it, and the feet never cross. */
export const sidestep=v=>.13+.2*clamp(Math.abs(v));
export function keeper(P,t,ph,v){const go=ease(Math.abs(v)/.1),D=sidestep(v),h=Math.sin(t*3)*.006,DU=.56;
  const step=u=>{if(u<DU)return[D*(DU/2-u),0];const s=(u-DU)/(1-DU);return[D*DU*(ease(s)-.5),Math.sin(Math.PI*s)]};
  const[lx,ly]=step(ph%1),[rx,ry]=step((ph+.5)%1),up=.035+.05*clamp(Math.abs(v)),bob=Math.max(ly,ry)*.016*go;
  return build(P,{hip:[v*.015,-.066+h*(1-go)+bob,0],hips:[16,0,-v*5],chest:[22,0,-v*4],head:[-4,0,0],
  armL:{u:[.75,-.55,.45],f:[.35,.1+h*8,.95]},armR:{u:[-.75,-.55,.45],f:[-.35,.1+h*8,.95]},
  legL:{at:[.145+lx*go,.068+up*ly*go,0],knee:[.35,0,1],pitch:ly*go*16,out:16},legR:{at:[-.145+rx*go,.068+up*ry*go,0],knee:[-.35,0,1],pitch:ry*go*16,out:16}})}
/* Lining up a kick on the move: the body may be going any way while it faces the shot, so the feet step along whichever way that is.
   l, f: speed to its left and forwards. ph moves on by one for every stepLen(speed) covered; a foot on the grass stays put. */
export const stepLen=v=>.15+.27*Math.min(v,1.7);
export function step(P,ph,l,f){const v=Math.hypot(l,f)||1e-6,go=ease(v/.12),D=stepLen(v),DU=.5,dx=l/v,dz=f/v,wide=.1+.05*Math.abs(dx);
  const at=u=>{if(u<DU)return[D*(DU/2-u),0];const s=(u-DU)/(1-DU);return[D*DU*(ease(s)-.5),Math.sin(Math.PI*s)]};
  const[a,ay]=at(ph%1),[b,by]=at((ph+.5)%1),up=.04+.045*Math.min(v,1.7),bob=Math.max(ay,by)*.014*go;
  return build(P,{hip:[0,-.05+bob,0],hips:[8,0,-dx*3*go],chest:[14,0,0],head:[14,0,0],armL:{u:[.5,-.85,.15],f:[.25,-.7,.55]},armR:{u:[-.5,-.85,-.1],f:[-.25,-.8,.45]},
    legL:{at:[wide+a*dx*go,.068+up*ay*go,-.02+a*dz*go],knee:[.2,0,1],pitch:ay*go*20,out:8},legR:{at:[-wide+b*dx*go,.068+up*by*go,-.02+b*dz*go],knee:[-.2,0,1],pitch:by*go*20,out:8}})}
// stretched out in the air; d: +1 = diving to its left
export function dive(P,d){const L=d>0;return build(P,{hip:[0,0,0],hips:[4,0,-d*4],chest:[2,-d*8,-d*10],head:[-6,d*18,d*8],armL:{u:[L?.25:.5,1,.12],f:[L?-.02:-.12,1,.16]},armR:{u:[L?-.5:-.25,1,.12],f:[L?.12:.02,1,.16]},
  legL:{at:L?[.09,.07,-.03]:[.11,.17,-.02],pitch:35},legR:{at:L?[-.11,.17,-.02]:[-.09,.07,-.03],pitch:35}})}
export function hug(P,t){return build(P,{hip:[0,-.02,0],hips:[4,0,0],chest:[8,0,0],head:[2,Math.sin(t*2)*18,0],armL:{u:[.42,-.72,.55],f:[-.42,.2,.88]},armR:{u:[-.42,-.72,.55],f:[.42,.2,.88]},legL:{at:[.11,.068,-.02],out:10},legR:{at:[-.11,.068,-.04],out:10}})}
export function toss(P,p){const k=keys([{p:0,c:[-6,-30,0],u:[-.7,.45,-.6],f:[-.25,.9,-.3],l:[.6,-.2,.75]},{p:.5,c:[10,8,0],u:[-.45,.75,.5],f:[-.05,.5,.86],l:[.6,-.6,.4]},{p:1,c:[24,34,0],u:[.0,-.55,.85],f:[.3,-.6,.7],l:[.5,-.8,-.3]}],p);return build(P,{hip:[0,-.03,.02],hips:[6,k.c[1]*.5,0],chest:k.c,head:[2,0,0],armL:{u:k.l,f:[k.l[0]*.5,k.l[1],k.l[2]+.3]},armR:{u:k.u,f:k.f},legL:{at:[.09,.068,.1]},legR:{at:[-.09,.08,-.13],pitch:25}})}

/* ---------- falling ----------
   A tackled player is a real ragdoll in the match: every limb points wherever the match's own body points. dir(a,b) gives that line in the figure's space. */
export function ragdoll(P,dir){const up=dir('hip','chest').normalize(),hq=new THREE.Quaternion().setFromUnitVectors(Y,up),nk=dir('chest','head').normalize(),h=new THREE.Quaternion().setFromUnitVectors(Y,nk),a=(v,x=0)=>[v.x+x,v.y,v.z];   // x: limbs flop outward a little, so nobody lands stiff as a board
  return build(P,{hipsQ:hq,chestQ:hq,headQ:hq.clone().slerp(h,.7),armL:{u:a(dir('shL','elbowL').normalize(),.75),f:a(dir('elbowL','handL').normalize(),-.1)},armR:{u:a(dir('shR','elbowR').normalize(),-1.1),f:a(dir('elbowR','handR').normalize(),-.5)},
    legL:{u:a(dir('hip','kneeL').normalize(),.22),f:a(dir('kneeL','footL').normalize(),-.1),loose:1},legR:{u:a(dir('hip','kneeR').normalize(),-.4),f:a(dir('kneeR','footR').normalize(),.35),loose:1}})}
