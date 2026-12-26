/* The student's gathering moves (chop, mine, pick), used by realm-gather.js. Made with the student body models/student-body.glb. */
// The gathering moves. Each one moves the TOOL along a swing; the body turns and shifts its weight, both arms are
// solved to hold the tool, and the legs are solved to keep the feet planted.
// Works on any avatar that uses the same bone names, faces +z and has its right hand at -x.
import * as THREE from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qt=()=>new THREE.Quaternion(),D=Math.PI/180;
/* Keys. Lengths are in avatar heights, angles in degrees. p: 0 ready, 1 fully wound up, 2 the end of the swing.
   The swing always ends past the surface; the page stops it where the tool touches something.
   hand: the left hand, at the bottom of the handle. slide: how far up the handle the right hand holds; it slides down as the tool comes round.
   az, el: where the handle points (az 0 = ahead, -90 = to the right, el 90 = up, past 90 = behind). side: leans the handle sideways.
   tilt: which way the sharp side leads (0 = sideways, 90 = down).
   hips, chest: turn (+ = left). lean: bend forward. dip: knees. shift: weight, - = back foot, + = front foot. */
export const MOVES={
  chop:[{p:0,  hand:[-0.026,0.416,0.167],slide:0.085,az:-40, el:42,side:0,tilt:0,hips:-8, chest:-10,lean:0.156,dip:.02,shift:0},
        {p:.5, hand:[-0.11,0.46,0.18],slide:0.098,az:-101, el:49,side:0,tilt:0,hips:-20,chest:-28,lean:-0.01,dip:.03,shift:-.03},
        {p:1,  hand:[-0.186,0.538,0.175],slide:0.142,az:-148,el:55,side:0,tilt:0,hips:-32,chest:-42,lean:-0.014,dip:.045,shift:-.055},
        {p:1.3,hand:[-0.198,0.45,0.134],slide:0.112,az:-109,el:41,side:0,tilt:0,hips:-14,chest:-30,lean:0.082,dip:.06,shift:-.01},
        {p:1.6,hand:[-0.038,0.387,0.218],slide:0.116,az:-48,el:35, side:0,tilt:0,hips:8,  chest:-6, lean:0.159,dip:.07,shift:.04},
        {p:2,  hand:[0.094,0.383,0.22],slide:0.082,az:24,  el:25, side:0,tilt:0,hips:22, chest:20, lean:0.212,dip:.07,shift:.06}],
  mine:[{p:0,  hand:[-0.001,0.428,0.191],slide:0.078,az:0,el:55, side:-.15,tilt:90,hips:-4, chest:-6, lean:0.163,dip:.02,shift:0},
        {p:.5, hand:[-0.049,0.55,0.239],slide:0.102,az:0,el:88, side:-.3,tilt:90,hips:-10,chest:-12,lean:-0.004,  dip:.01,shift:-.025},
        {p:1,  hand:[-0.083,0.677,0.198],slide:0.088,az:0,el:133,side:-.42,tilt:90,hips:-14,chest:-18,lean:-0.2,dip:.015,shift:-.05},
        {p:1.35,hand:[-0.084,0.578,0.245],slide:0.084,az:0,el:87, side:-.32,tilt:90,hips:-6,chest:-10,lean:-0.12,dip:.03,shift:0},
        {p:1.65,hand:[0.005,0.432,0.276],slide:0.093,az:0,el:58, side:-.14,tilt:90,hips:2, chest:0,  lean:-0.008,dip:.07,shift:.05},
        {p:2,  hand:[-0.089,0.347,0.209],slide:0.091,az:0,el:9,side:0,  tilt:90,hips:4, chest:4,  lean:0.377, dip:.12,shift:.07}],
  // a shovel: into the ground in front, a push, the lever, round to the right, a turn of the wrists, and back
  dig:[{p:0,  hand:[-.05,.615,.11],slide:.169,az:0, el:-48,side:0,tilt:90,hips:0,  chest:2,  lean:.12,dip:.03,shift:-.02},
        {p:1,  hand:[-.044,.547,.188],slide:.159,az:0,el:-61,side:0,tilt:90,hips:3,  chest:4,  lean:.36,dip:.08,shift:.05},
        {p:1.5,hand:[-.048,.465,.2],slide:.153,az:0,el:-61,side:0,tilt:90,hips:3,  chest:4,  lean:.42,dip:.11,shift:.06},
        {p:2,  hand:[.053,.467,.092],slide:.169,az:-4,el:-32,side:0,tilt:90,hips:0,  chest:0,  lean:.36,dip:.1, shift:.01},
        {p:2.55,hand:[.036,.564,.101],slide:.158,az:-31,el:-19,side:0,tilt:90,hips:-9,chest:-12,lean:.28,dip:.075,shift:0},
        {p:3,  hand:[.144,.436,.048],slide:.185,az:-52,el:-8,side:0,tilt:90,hips:-16,chest:-20,lean:.2, dip:.05,shift:-.01},
        {p:3.5,hand:[.099,.46,.096],slide:.21,az:-76,el:4,  side:0,tilt:50,hips:-22,chest:-28,lean:.16,dip:.04,shift:0},
        {p:4,  hand:[.142,.48,.14],slide:.205,az:-68,el:-4,side:0,tilt:60,hips:-18,chest:-22,lean:.14,dip:.04,shift:0},
        {p:4.5,hand:[.036,.546,.08],slide:.185,az:-33,el:-29,side:0,tilt:77,hips:-9,chest:-10,lean:.13,dip:.035,shift:-.01},
        {p:5,  hand:[-.05,.615,.11],slide:.169,az:0, el:-48,side:0,tilt:90,hips:0,  chest:2,  lean:.12,dip:.03,shift:-.02}],
  // a short hammer at the workbench: up beside the head, then straight down onto the anvil. The handle still points up a little at the blow: held level,
  // it would lie along the forearms, and to hold it so the hands turn so far round that the arms come through the sleeves
  hammer:[{p:0,  hand:[-.03,.52,.18],slide:.085,az:-12,el:38,side:0,   tilt:90,hips:-3, chest:-5, lean:.12,dip:.02,shift:0},
        {p:.5, hand:[-.07,.63,.205],slide:.09,az:-8,el:72,side:-.12,tilt:90,hips:-8, chest:-10,lean:.03,dip:.01,shift:-.015},
        {p:1,  hand:[-.1,.71,.17],slide:.09,az:-4,el:118,side:-.22,tilt:90,hips:-11,chest:-15,lean:-.08,dip:.01,shift:-.03},
        {p:1.35,hand:[-.08,.68,.235],slide:.088,az:-2,el:84,side:-.16,tilt:90,hips:-6,chest:-8,lean:0,dip:.02,shift:0},
        {p:1.65,hand:[-.03,.62,.265],slide:.084,az:0,el:52, side:-.06,tilt:90,hips:0, chest:0,  lean:.12,dip:.04,shift:.02},
        {p:2,  hand:[0,.58,.26],slide:.08,az:0,el:23,side:0,  tilt:90,hips:3, chest:4,  lean:.24,dip:.055,shift:.03}]};
/* A smooth curve through the keys, so the tool never slows down at one. */
function curve(K,p,get){let i=0;while(i<K.length-2&&p>K[i+1].p)i++;const a=K[i],b=K[i+1],h=b.p-a.p,u=Math.min(1,Math.max(0,(p-a.p)/h)),
    slope=j=>{const k=K[j],l=K[Math.max(0,j-1)],r=K[Math.min(K.length-1,j+1)];if(l===k||r===k)return k===l?(get(r)-get(k))/(r.p-k.p):(get(k)-get(l))/(k.p-l.p);return(get(r)-get(l))/(r.p-l.p)},
    x=get(a),y=get(b),m=slope(i)*h,n=slope(i+1)*h,v=u*u,w=v*u;return x*(2*w-3*v+1)+m*(w-2*v+u)+y*(3*v-2*w)+n*(w-v)}
/* Gathering by hand. One hand (grab) goes for a berry while the other (hold) pushes the branches aside; then the body
   rocks back to pull the bunch free, and it goes into the pouch on that side. p: 0 ready, 1 hands up in front of the leaves,
   2 both hands inside, 2.4 a firm grip, 3 pulled free, 4 at the pouch, 5 the same as 1.
   null means the spot depends on the berry. head: + looks down. Written for the right hand; mirrored for the left. */
export const GATHER=[
  {p:0,  grab:[-.17,.36,.13],hold:[.17,.36,.13],hips:0, chest:0,  lean:.2, dip:.05, shift:0,    head:.1},
  {p:1,  grab:[-.13,.42,.17],hold:[.14,.43,.18],hips:-3,chest:-6, lean:.36,dip:.1,  shift:-.01, head:.05},
  {p:1.5,grab:null,back:.075,hold:null,          hips:2, chest:4,  lean:.48,dip:.125,shift:.02,  head:.05},
  {p:2,  grab:null,back:-.012,   hold:null,          hips:5, chest:11, lean:.61,dip:.145, shift:.045, head:.05},
  {p:2.4,grab:null,back:-.026,hold:null,         hips:6, chest:13, lean:.64,dip:.15, shift:.05,  head:.08},
  {p:3,  grab:[-.14,.43,.14],hold:[.16,.42,.19],hips:-9,chest:-17,lean:.12,dip:.085,shift:-.05, head:.12},
  {p:3.5,grab:[-.2,.4,.12],  hold:[.15,.41,.18],hips:-8,chest:-13,lean:.2, dip:.085,shift:-.03, head:.25},
  {p:4,  grab:[-.17,.325,.085],hold:[.15,.42,.18],hips:-5,chest:-8,lean:.26,dip:.09,shift:-.015,head:.25},
  {p:5,  grab:[-.13,.42,.17],hold:[.14,.43,.18],hips:-3,chest:-6, lean:.36,dip:.1,  shift:-.01, head:.05}];
// at: {berry:[x,y,z], left} in avatar heights, already mirrored when the left hand grabs
export function gather(p,at){const K=GATHER,b=at.berry,c=k=>curve(K,p,o=>o[k])*(at.left&&(k==='hips'||k==='chest')?-1:1),m=at.left?-1:1;
  const grab=o=>o.grab||[b[0]*(o.p<2?.9:1)-(o.p<2?.012:0),b[1]+(o.p<2?.035:0),b[2]-o.back],hold=o=>o.hold||[Math.min(.19,b[0]+(o.p<2?.17:o.p>2?.23:.19)),Math.max(.27,b[1]-.02)+(o.p<2?.03:0),b[2]+.005-(o.p<2?.07:0)];
  const v=f=>V(curve(K,p,o=>f(o)[0])*m,curve(K,p,o=>f(o)[1]),curve(K,p,o=>f(o)[2])),g=v(grab),h=v(hold);
  return{left:at.left?g:h,right:at.left?h:g,hips:c('hips')*D,chest:c('chest')*D,lean:c('lean'),dip:c('dip'),shift:c('shift'),head:c('head')}}
export function sample(name,p){const K=MOVES[name],c=k=>curve(K,p,o=>o[k]),h=j=>curve(K,p,o=>o.hand[j]),az=c('az')*D,el=c('el')*D,ti=c('tilt')*D;
  const dir=V(Math.sin(az)*Math.cos(el)+c('side'),Math.sin(el),Math.cos(az)*Math.cos(el)).normalize();
  const edge=V(Math.cos(az),0,-Math.sin(az)).multiplyScalar(Math.cos(ti)).addScaledVector(V(-Math.sin(az)*Math.sin(el),Math.cos(el),-Math.cos(az)*Math.sin(el)),-Math.sin(ti));
  edge.addScaledVector(dir,-edge.dot(dir)).normalize();
  return{hand:V(h(0),h(1),h(2)),dir,edge,slide:c('slide'),hips:c('hips')*D,chest:c('chest')*D,lean:c('lean'),dip:c('dip'),shift:c('shift')}}
// Where the tool is for a sample: its handle runs along +z from the left hand, its sharp side faces -y.
export function place(tool,group,height,s){const q=group.getWorldQuaternion(Qt()),z=s.dir.clone().applyQuaternion(q),y=s.edge.clone().applyQuaternion(q).negate();
  tool.position.copy(group.localToWorld(s.hand.clone().multiplyScalar(height)));tool.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y,z),y,z));tool.scale.setScalar(height*group.scale.x);tool.updateMatrixWorld(true)}
/* Follows a swing from wound up to its end and finds where the tool first touches a solid. Returns the p to stop at.
   edge: points on the sharp side, which may sink in by `bite`. body: points on the head and handle, which may not.
   hard: says whether a touched spot is solid, so low branches don't stop the axe. */
export function contact(at,tool,edge,body,solids,bite,hard=()=>true){const ray=new THREE.Raycaster(),N=90,pts=[...edge,...body],was=[],d=V();let stop=2,hit=null;
  for(let i=0;i<=N;i++){const t=1+i/N;if(t>stop)break;at(t);pts.forEach((p,k)=>{const now=tool.localToWorld(p.clone()),a=was[k];was[k]=now;if(!a)return;const l=d.copy(now).sub(a).length();if(l<1e-6)return;
      ray.set(a,d.normalize());ray.far=l;const h=ray.intersectObjects(solids,false).find(h=>hard(h.point));if(!h)return;const e=k<edge.length,c=1+(i-1+(h.distance+(e?bite:0))/l)/N;if(c<stop){stop=c;hit=h.point.clone()}else if(!hit)hit=h.point.clone()})}
  return{stop:Math.max(1.05,stop),point:hit}}
// grip: where a handle runs through the left fist, measured from the wrist in the hand's own space (+z is the thumb side). Mirrored for the right.
export function rig(group,height,{grip=[.0095,-.055,.005],bend=10}={}){
  const B={};group.traverse(o=>{if(o.isBone)B[o.name]=o});const all=Object.values(B),kept=all.map(b=>[b,b.quaternion.clone(),b.position.clone()]);
  const p=b=>b.getWorldPosition(V()),toWorld=v=>group.localToWorld(v.multiplyScalar(height));
  const turnTo=(bone,child,want)=>{// swing a bone so its child points at `want`
    const o=p(bone),from=p(child).sub(o).normalize(),to=want.clone().sub(o).normalize(),q=Qt().setFromUnitVectors(from,to),w=bone.getWorldQuaternion(Qt()).premultiply(q);
    bone.quaternion.copy(bone.parent.getWorldQuaternion(Qt()).invert().multiply(w));bone.updateWorldMatrix(false,true)};
  const limb=(a,b,c,target,pole)=>{const s=p(a),l1=s.distanceTo(p(b)),l2=p(b).distanceTo(p(c)),d=target.clone().sub(s),L=Math.min(d.length(),(l1+l2)*.995),u=d.normalize();
    const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),e=s.clone().addScaledVector(u,x).addScaledVector(n,h);
    turnTo(a,b,e);turnTo(b,c,s.clone().addScaledVector(u,L))};
  const spin=(bone,axis,ang)=>{const w=bone.getWorldQuaternion(Qt()).premultiply(Qt().setFromAxisAngle(axis,ang));bone.quaternion.copy(bone.parent.getWorldQuaternion(Qt()).invert().multiply(w));bone.updateWorldMatrix(false,true)};
  const SWIVEL=1,PALM=.04,SEAT=.42;   // from the wrist to the middle of the fist
  return{bones:B,gap:0,gaps:{},wrist:{},off:{},twist:{},clear:{},roll:{},swing:{},fold:{},
    fist(k){const e=p(B[k+'ForeArm']),h=p(B[k+'Hand']);return h.addScaledVector(h.clone().sub(e).normalize(),PALM*height*group.scale.x)},
    // both hands cupped in front, w: how much of it, up: how far somebody sits on a mount, where the hands go up with the hips
    cup(w,up=0){if(w<=0)return;let y=0,z=0;if(up>0){const h=group.worldToLocal(p(B.Hips));y=(h.y/height-SEAT)*up;z=h.z/height*up}
      this.pose({arms:true,left:V(.06,.57+y,.3+z),right:V(-.06,.57+y,.3+z)},w)},
    // puts what they hold that way over both fists, wherever a step, a lean or the saddle has them. yaw: where the student looks
    over(g,yaw){const a=this.fist('Left').add(this.fist('Right')).multiplyScalar(.5);g.position.set(a.x+Math.sin(yaw)*.05,a.y+.03,a.z+Math.cos(yaw)*.05)},
    before(){for(const[b,q,o]of kept){b.quaternion.copy(q);b.position.copy(o)}},          // undo last frame's changes, so they never pile up
    after(){for(const k of kept){k[1].copy(k[0].quaternion);k[2].copy(k[0].position)}},   // remember the plain walk / stand pose
    // s: a sample of a move. w: how much of it to use. tool: moved into the hands. give: the body sinking on after a hit
    pose(s,w,tool,give=0){if(w<=0)return;group.updateWorldMatrix(true,true);
      const gq=group.getWorldQuaternion(Qt()),right=V(1,0,0).applyQuaternion(gq),up=V(0,1,0),fwd=V(0,0,1).applyQuaternion(gq),scale=height*group.scale.x;
      // s.legs: only the body and legs, the arms as they are. s.arms: only the arms, over whatever the legs are doing, for carrying something in front
      if(!s.arms){
      // a planted stance: left foot ahead, right foot behind and a little out, turned with the hips
      const step=w,feet=['Left','Right'].map((k,i)=>{const f=p(B[k+'Foot']).addScaledVector(fwd,(i?-.105:.045)*step*scale).addScaledVector(right,(i?-.035:.015)*step*scale),q=B[k+'Foot'].getWorldQuaternion(Qt());
        f.y+=Math.sin(Math.min(1,w)*Math.PI)*.02*scale*step;const heel=i?Math.max(0,s.shift)*5*step:0;   // the back heel lifts as the weight goes forward
        f.y+=heel*.05*scale;q.premultiply(Qt().setFromAxisAngle(up,(i?-32+s.hips/D*.7:4)*D*step));q.premultiply(Qt().setFromAxisAngle(V(1,0,0).applyQuaternion(q),heel*.55));return[k,f,q]});
      const lean=s.lean+give*.09,dip=s.dip+give*.012,hip=p(B.Hips);hip.y-=dip*w*scale;hip.addScaledVector(fwd,(s.shift+(s.ahead||0)-Math.max(0,lean)*.14)*w*scale);hip.addScaledVector(right,s.shift*.4*w*scale);
      B.Hips.position.copy(B.Hips.parent.worldToLocal(hip));B.Hips.updateWorldMatrix(false,true);
      spin(B.Hips,up,s.hips*w);spin(B.Hips,right,lean*.25*w);
      for(const b of['Spine','Spine01','Spine02']){spin(B[b],up,s.chest/3*w);spin(B[b],right,lean*.25*w)}
      spin(B.Head,up,-(s.hips+s.chest)*.85*w);spin(B.Head,right,(-lean*.5+(s.head||0))*w);   // eyes stay on the target
      for(const[k,f,q]of feet){limb(B[k+'UpLeg'],B[k+'Leg'],B[k+'Foot'],f,fwd.clone().addScaledVector(right,k==='Left'?.15:-.35));B[k+'Foot'].quaternion.copy(B[k+'Leg'].getWorldQuaternion(Qt()).invert().multiply(q));B[k+'Foot'].updateWorldMatrix(false,true)}
      }
      if(s.legs)return;
      this.gap=0;
      // An arm is a hinge: the elbow only folds toward the front of the upper arm, so the upper arm rolls to face the fold and the forearm
      // turns the hand (thumb up is neutral). Given where the elbow and wrist go, this gives both bones and how far each is turned.
      const Zf=V(0,0,1),frame=(u,front)=>{const y=u.clone().negate(),z=front.clone().addScaledVector(u,-front.dot(u)).normalize();return Qt().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y,z),y,z))};
      const about=(q,ax)=>{const t=2*Math.atan2(q.x*ax.x+q.y*ax.y+q.z*ax.z,q.w);return Math.atan2(Math.sin(t),Math.cos(t))};
      const hinge=(a,S,e,wr,n)=>{const u0=a[2].position.clone().normalize(),v0=a[3].position.clone().normalize(),u=e.clone().sub(S).normalize(),v=wr.clone().sub(e).normalize();
        const arm=frame(u,n.clone().negate()).multiply(frame(u0,Zf).invert()),bent=v0.clone().applyQuaternion(arm),fore=Qt().setFromUnitVectors(bent,v).multiply(arm);
        const rel=a[0].getWorldQuaternion(Qt()).invert().multiply(arm);return{arm,fore,roll:about(rel,u0),v0}};
      const put=(b,q)=>{b.quaternion.copy(b.parent.getWorldQuaternion(Qt()).invert().multiply(q));b.updateWorldMatrix(false,true)};
      const hold=(k,at,sd)=>{const a=[B[k+'Shoulder'],B[k+'Arm'],B[k+'ForeArm'],B[k+'Hand']],rest=a.map(b=>b.quaternion.clone());
        const pole=up.clone().multiplyScalar(-1).addScaledVector(right,sd*.8).addScaledVector(fwd,-.2);let t=at.clone();
        // the shoulder reaches too, then the arm bends; twice, so the middle of the fist lands on the handle
        const S=p(a[0]),A=p(a[1]),far=at.distanceTo(A)/scale-.2;if(far>0){const aim=A.clone().addScaledVector(at.clone().sub(A).normalize(),Math.min(.055,far)*scale);turnTo(a[0],a[1],aim)}
        for(let i=0;i<3;i++){limb(a[1],a[2],a[3],t,pole);const e=p(a[2]),h=p(a[3]);t=at.clone().addScaledVector(h.clone().sub(e).normalize(),-PALM*scale)}
        limb(a[1],a[2],a[3],t,pole);{const s=p(a[1]),e=p(a[2]),h=p(a[3]),u=h.clone().sub(s).normalize(),n=e.clone().sub(s);n.addScaledVector(u,-n.dot(u)).normalize();const o=hinge(a,s,e,h,n);put(a[1],o.arm);put(a[2],o.fore);a[3].quaternion.identity();a[3].updateWorldMatrix(false,true)}const e=p(a[2]),h=p(a[3]);this.gaps[k]=h.addScaledVector(h.clone().sub(e).normalize(),PALM*scale).distanceTo(at)/scale;this.gap=Math.max(this.gap,this.gaps[k]);
        if(w<1)a.forEach((b,i)=>b.quaternion.copy(rest[i].slerp(b.quaternion,w)))};
      // Holding a handle: the fist turns so the handle runs through it, thumb side toward the tool's head. The wrist bends no more than `bend`
      // degrees, so the arm stays one clean line; past that the handle lies at an angle across the palm. Of all the places the elbow could be,
      // it takes the most comfortable one: low and outside the body, with little turn in the forearm and the shoulder.
      const wrap=(k,at,axis,sd)=>{const a=[B[k+'Shoulder'],B[k+'Arm'],B[k+'ForeArm'],B[k+'Hand']],rest=a.map(b=>b.quaternion.clone()),g=V(grip[0]*sd,grip[1],grip[2]).multiplyScalar(scale),m=new THREE.Matrix4();
        const o0=s.out&&s.out[k]||[1,.5,.35],down=up.clone().multiplyScalar(-o0[0]).addScaledVector(right,sd*o0[1]).addScaledVector(fwd,-o0[2]);   // s.out: where the elbows point, down, out and back. s.thumb: 1 the thumb toward the tool's head, -1 toward the other end. s.swing: a fixed place for an elbow, in degrees
        const A0=p(a[1]),far=at.distanceTo(A0)/scale-.2;if(far>0)turnTo(a[0],a[1],A0.clone().addScaledVector(at.clone().sub(A0).normalize(),Math.min(.055,far)*scale));
        const S=p(a[1]),l1=S.distanceTo(p(a[2])),l2=p(a[2]).distanceTo(p(a[3])),iq=B.Spine01.getWorldQuaternion(Qt()).invert(),mid=p(B.Spine01);
        const clear=e=>{const c=e.clone().sub(mid).applyQuaternion(iq).divideScalar(scale);return Math.hypot(c.x/.118,c.z/.092)};   // 1 = the elbow just touches the side
        const long=a[3].position.clone().normalize(),flat=frame(long.clone().setZ(0).normalize(),Zf).invert();   // at rest the fist lies along the forearm, and that is a straight wrist
        const face=f=>{const c=f.dot(axis),y=f.clone().addScaledVector(axis,-c).normalize(),z=axis.clone(),over=Math.max(0,Math.asin(Math.min(1,Math.abs(c)))-bend*D)*Math.sign(c);
          if(over){const r=Qt().setFromAxisAngle(V().crossVectors(y,z).normalize(),over);y.applyQuaternion(r);z.applyQuaternion(r)}
          return frame(y,z).multiply(flat)};
        const solve=ang=>{let f=at.clone().sub(S).normalize(),e,wr,n,q;for(let i=0;i<4;i++){q=face(f);const W=at.clone().sub(g.clone().applyQuaternion(q)),d=W.sub(S),L=Math.min(d.length(),(l1+l2)*.995),u=d.normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
            n=down.clone().addScaledVector(u,-down.dot(u)).normalize().applyAxisAngle(u,ang*sd);e=S.clone().addScaledVector(u,x).addScaledVector(n,h);wr=S.clone().addScaledVector(u,L);f=wr.clone().sub(e).normalize()}
          q=face(f);const o=hinge(a,S,e,wr,n);return{...o,e,wr,n,q,f,turn:about(o.fore.clone().invert().multiply(q),o.v0)}};
        const pain=o=>{const c=o.f.dot(axis),t=o.turn/D,r=o.roll/D*sd;return c*c*1.5+(t/75)**2*.6+Math.max(0,Math.abs(t)-75)**2*.002+(r/80)**2*.4+Math.max(0,Math.abs(r)-80)**2*.002+Math.max(0,1.05-clear(o.e))**2*14};
        let sum=0,mean=0;for(let j=-4;j<=10;j++){const ang=j*9*D,c=pain(solve(ang))+(ang/(80*D))**2*.7,z=Math.exp(-c*9);sum+=z;mean+=z*ang}
        if(s.swing&&s.swing[k]!=null){mean=s.swing[k]*D;sum=1}
        const o=solve(mean/sum),T=B[k+'ForeArmTwist'];put(a[1],o.arm);put(a[2],o.fore);if(T){T.quaternion.setFromAxisAngle(o.v0,o.turn*w*.5);B[k+'ForeArmTwist2'].quaternion.setFromAxisAngle(o.v0,o.turn*w)}put(a[3],o.q);
        this.swing[k]=mean/sum/D;this.roll[k]=o.roll/D*sd;this.clear[k]=clear(o.e);this.twist[k]=o.turn/D*sd;this.wrist[k]=Math.acos(Math.min(1,long.clone().applyQuaternion(o.q).dot(o.f)))/D;this.off[k]=Math.acos(Math.min(1,V(0,0,1).applyQuaternion(o.q).dot(axis)))/D;
        this.fold[k]=Math.acos(Math.min(1,o.e.clone().sub(S).normalize().dot(o.f)))/D;this.gaps[k]=p(a[3]).add(g.clone().applyQuaternion(o.q)).distanceTo(at)/scale;this.gap=Math.max(this.gap,this.gaps[k]);
        if(w<1)a.forEach((b,i)=>b.quaternion.copy(rest[i].slerp(b.quaternion,w)))};
      if(s.left){hold('Left',toWorld(s.left.clone()),1);hold('Right',toWorld(s.right.clone()),-1);return}   // bare hands
      const low=toWorld(s.hand.clone()),along=s.dir.clone().applyQuaternion(gq);const T=s.thumb||[1,1];wrap('Left',low,along.clone().multiplyScalar(T[0]),1);wrap('Right',low.clone().addScaledVector(along,s.slide*scale),along.clone().multiplyScalar(T[1]),-1);
      if(tool)place(tool,group,height,s)}}}
