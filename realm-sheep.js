/* The sheep of Hazel's fold and the wolf among them (realm-camps.js): how they walk, graze and look round.
   Each is one model (side-sheep, side-wolfsheep; metres, nose to +z) that gets its skeleton here. A foot that is down stays on its spot in the
   world while the body goes over it, then it is lifted and put down ahead; whoever stops brings the feet home one by one.
   sheep: {q: its group, x, z, yaw: where it is in the fold, w: the wolf, t: its clock, down: how far the head is down, 0 to 1} */

const HIP=.42,KNEE=.2,HOOF=.06,UP=HIP-KNEE,LOW=KNEE-HOOF,SPEED=.5,STEP=.4,HOLD=.64,LIFT=.055,APART=1.5,ROOM=3;
// the legs: where the shin stands (x, z), when it steps in the round, and which way its knee goes. Left is +x
const LEGS={sheep:[[.14,.317,.25,1],[-.156,.235,.75,1],[.14,-.44,0,-1],[-.14,-.445,.5,-1]],wolf:[[.14,.31,.25,1],[-.192,.315,.75,1],[.158,-.435,0,-1],[-.202,-.435,.5,-1]]};
const NECK=[0,.7,.2],HEAD=[.05,.9,.42],TAIL=[0,.62,-.56],AHEAD=-.45;   // AHEAD: the model looks to its left, this turns the head to the front
const soft=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),held=(v,m)=>Math.max(-m,Math.min(m,v));

// which bones each corner of the model follows: 0 body, 1 neck, 2 head, 3 tail, then three for each leg
function skin(THREE,g,wolf){const P=g.attributes.position,n=P.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),L=LEGS[wolf?'wolf':'sheep'];
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),S=[];let rest=1;const take=(b,w)=>{w*=rest;if(w>.004){S.push([b,w]);rest-=w}};
    let near=0,d=9;L.forEach((l,j)=>{const u=Math.hypot(x-l[0],z-l[1]);if(u<d){d=u;near=j}});
    if(wolf)take(3,soft(-.52,-.66,z)*soft(.72,.62,y));if(wolf&&y<.45)take(3,soft(-.53,-.57,z));   // before the legs: its tip hangs beside a hoof
    const leg=soft(.43,.3,y)*(y<.24?1:soft(.15,.085,d));take(6+near*3,leg*soft(.095,.045,y));take(5+near*3,Math.min(1,leg*soft(.255,.155,y)/Math.max(.001,rest)));take(4+near*3,Math.min(1,leg/Math.max(.001,rest)));
    take(2,soft(.34,.52,z+Math.abs(x)*.35)*soft(.64,.76,y));take(1,soft(.02,.5,z)*Math.max(soft(.46,.74,y),.62*soft(.34,.5,y)*soft(.3,.48,z)));take(0,1);
    // the shares must add up to exactly 1, or the corner is pulled toward the middle of the world
    const top=S.sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((s,q)=>s+q[1],0);top.forEach(([b,w],c)=>{I[i*4+c]=b;W[i*4+c]=w/sum})}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4))}

// gives a loaded sheep its skeleton. mesh: the plain mesh of the model, which it replaces
export function rigSheep(THREE,s,mesh){const g=mesh.geometry,L=LEGS[s.w?'wolf':'sheep'];if(!g.attributes.skinIndex)skin(THREE,g,s.w);
  const o=new THREE.SkinnedMesh(g,mesh.material),bone=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);p.add(b);return b},sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const base=bone(o,0,0,0),body=bone(base,0,0,0),neck=bone(body,...NECK),head=bone(neck,...sub(HEAD,NECK)),tail=bone(body,...TAIL);
  const legs=L.map(([x,z,at,k])=>{const up=bone(base,x,HIP,z),low=bone(up,0,-UP,0),hoof=bone(low,0,-LOW,0);return{x,z,at,k,up,low,hoof,foot:null,u:-1}});
  o.castShadow=mesh.castShadow;o.receiveShadow=mesh.receiveShadow;mesh.parent.add(o);mesh.removeFromParent();o.updateMatrixWorld(true);
  o.bind(new THREE.Skeleton([body,neck,head,tail,...legs.flatMap(l=>[l.up,l.low,l.hoof])]));if(s.w)tail.position.z+=.085;   // the wolf's tail starts inside the wool
  Object.assign(s,{m:o,base,body,neck,head,tail,legs})}

export function stepSheep(all,dt,groundAt){for(const s of all){
  if(s.want==null)Object.assign(s,{want:s.yaw,go:0,tr:0,round:Math.random(),bob:0,look:0,T:Math.random()*50});
  s.t+=dt;s.T+=dt;const k=s.t%7,walk=k<2;
  if(k-dt<0||s.t===dt)s.want=Math.hypot(s.x,s.z)>ROOM*.6?Math.atan2(-s.x,-s.z)+Math.random()-.5:s.yaw+Math.random()*2-1;
  // it only ever goes the way it looks, and stops for the fence and for the others
  const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),stop=(x,z)=>Math.hypot(x,z)>ROOM&&x*fx+z*fz>0||all.some(o=>o!==s&&Math.hypot(o.x-x,o.z-z)<APART&&(o.x-x)*fx+(o.z-z)*fz>0),shut=stop(s.x+fx*.12,s.z+fz*.12);
  if(walk&&shut&&Math.abs(wrap(s.want-s.yaw))<.2){let x=-s.x*.5,z=-s.z*.5;for(const o of all){const d=Math.hypot(o.x-s.x,o.z-s.z);if(o!==s&&d<2.2){x-=(o.x-s.x)/d;z-=(o.z-s.z)/d}}s.want=Math.atan2(x,z)}
  const left=walk?wrap(s.want-s.yaw):0;s.tr+=(held(left*2.5,.9)-s.tr)*Math.min(1,dt*6);s.yaw+=s.tr*dt;
  s.go+=((walk&&!shut?1:0)-s.go)*Math.min(1,dt*(shut?12:5));if(s.go<.01)s.go=0;const v=stop(s.x,s.z)?0:SPEED*s.go;s.x+=Math.sin(s.yaw)*v*dt;s.z+=Math.cos(s.yaw)*v*dt;
  // real sheep put their heads down to graze; the wolf never does, he looks round
  s.down+=((!s.w&&k>2.4&&k<6.5?1:0)-s.down)*Math.min(1,dt*3);
  s.q.position.set(s.x,groundAt(s.x,s.z),s.z);s.q.rotation.y=s.yaw;if(!s.m)continue;
  const c=Math.cos(s.yaw),e=Math.sin(s.yaw),turn=Math.abs(s.tr)*.4,pace=v+turn,move=Math.min(1,pace/SPEED),calm=1-move;s.bob+=(move-s.bob)*Math.min(1,dt*6);s.round+=pace*dt/STEP;
  const low=.014*s.bob+.012*s.down+.005*s.bob*Math.cos(s.round*12.566),W=s.round*6.283;s.base.position.y=-low;
  s.body.rotation.set(.05*s.down+.012*s.bob*Math.sin(W*2),0,.022*s.bob*Math.sin(W));
  const chew=s.down*Math.sin(s.T*7)*.035,breath=Math.sin(s.T*1.9)*.012,glance=Math.sin(s.T*.55)*Math.sin(s.T*.21+1)*(s.w?.55:.35)*(1-s.down)*(.35+.65*calm);s.look+=(glance-s.look)*Math.min(1,dt*3);
  s.neck.rotation.set(1.2*s.down+.045*s.bob*Math.sin(W*2+.6)+breath,s.look*.4,0);s.neck.position.set(NECK[0],NECK[1]-.09*s.down,NECK[2]+.05*s.down);
  s.head.rotation.set(-.12*s.down+chew,AHEAD+s.look*.7,0);
  s.tail.rotation.set(.05*Math.sin(s.T*1.3),0,(s.w?.16:0)*Math.sin(s.T*2.1)*(.5+.5*Math.sin(s.T*.4)));
  // the feet
  const still=pace<.02,busy=s.legs.some(l=>l.u>=0);let sent=busy;
  for(const l of s.legs){const home=(d)=>[s.x+l.x*c+(l.z+d)*e,s.z-l.x*e+(l.z+d)*c];if(!l.foot)l.foot=home(0);
    const far=STEP*HOLD*Math.min(1,v/SPEED),p=(s.round+l.at)%1;
    if(l.u<0){const h=home(0),off=Math.hypot(l.foot[0]-h[0],l.foot[1]-h[1]);
      if(!still&&p>=HOLD&&off>.015||still&&!sent&&off>.02||off>.26){l.u=0;l.from=[...l.foot];l.long=still?.26:Math.max(.12,Math.min(.4,(1-HOLD)*STEP/pace));sent=true}}
    if(l.u>=0){l.u=Math.min(1,l.u+dt/l.long);const t=soft(0,1,l.u),h=home(far/2);l.foot=[l.from[0]+(h[0]-l.from[0])*t,l.from[1]+(h[1]-l.from[1])*t]}
    const wx=l.foot[0]-s.x,wz=l.foot[1]-s.z,dx=wx*c-wz*e-l.x,dz=wx*e+wz*c-l.z,up=l.u>=0?LIFT*Math.sin(Math.PI*l.u)*(still?.6:1):0;if(l.u>=1)l.u=-1;
    // hip and knee bend so that the foot is there, and the hoof stands flat
    const h=HIP-HOOF-low-up,len=Math.min((UP+LOW)*.9995,Math.hypot(h,dz)),hip=Math.acos(held((UP*UP+len*len-LOW*LOW)/(2*UP*len),1)),bend=Math.PI-Math.acos(held((UP*UP+LOW*LOW-len*len)/(2*UP*LOW),1));
    l.up.rotation.set(-Math.atan2(dz,h)-l.k*hip,0,Math.atan2(dx,h));l.low.rotation.x=l.k*bend;
    l.hoof.rotation.x=Math.atan2(dz,h)+l.k*(hip-bend)+(l.u>=0?.55*Math.sin(Math.PI*l.u):0)}
}}
