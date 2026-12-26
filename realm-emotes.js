/* ================================================================
   EMOTES: the moves a student can make for the others to see, in the
   Realm world and on the housing island.
     EMOTES      the list, in the order of the picker. A new one: a line here, a pose in POSES,
                 and its key in EMOTES of rumble-server/src/crew.js, or nobody else sees it
     makeEmoter  puts the pose on a student's body, over whatever its own animation did:
                 before() takes it off again, play(e) starts one, step(dt,moving) goes on with it
     makePicker  the button and the window to choose from
   Works on any body with the student's bone names that faces +z (realm-crowd.js too).
   ================================================================ */
import * as THREE from './three.module.min.js';
// T: how long it takes, in seconds. hold: goes on until the student walks. arms: only the arms and the head move, so it also works while walking and riding
export const EMOTES={wave:{n:'Wave',i:'👋',T:2.4,arms:true},cheer:{n:'Cheer',i:'🎉',T:2.6},clap:{n:'Clap',i:'👏',T:2.8},laugh:{n:'Laugh',i:'😂',T:3},bow:{n:'Bow',i:'🎩',T:2.6},flex:{n:'Flex',i:'💪',T:3},dance:{n:'Dance',i:'💃',T:4,hold:true},disco:{n:'Disco',i:'🕺',T:4,hold:true},sit:{n:'Sit',i:'🪑',T:4,hold:true},leap:{n:'Victory leap',i:'🏆',T:2.2},
  spin:{n:'Spin',i:'🌀',T:1.9},salute:{n:'Salute',i:'🫡',T:2.4,arms:true},shrug:{n:'Shrug',i:'🤷',T:2.2},facepalm:{n:'Facepalm',i:'🤦',T:2.8}};
// moves of the roaming boss fight (realm-roam.js). They are found by name but not listed, so the picker and the class's emotes leave them out
Object.defineProperties(EMOTES,{cast:{value:{n:'Cast',T:1.15,arms:true}},floor:{value:{n:'Knocked down',T:3.4}},out:{value:{n:'Knocked out',T:4,hold:true}}});
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),{sin,cos,PI,min,max,abs}=Math;
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)},ramp=(t,a,b)=>ease((t-a)/(b-a)),bump=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));

/* Where everything goes at second t. Lengths are in the student's heights; x is the student's own left, z is ahead.
   L, R: the hands, from the middle between the shoulders, turning with the chest. Lp, Rp: where the elbow points
   hip: how far the hips move    up: height above the ground    lean, side, twist: the chest    whole: the whole body turns
   head: [down, left, tilt]      Lf, Rf: how far a foot moves from where it stands    toe: how far the left and right toes tip up */
const HANG=s=>[s*.17,-.29,.03];
const POSES={
  wave:t=>({side:.04,head:[-.05,-.12,.1],R:[-.205+sin(t*9)*.075,.165-abs(sin(t*9))*.012,.05],Rp:[-1,-.75,-.1],L:HANG(1)}),
  cheer:t=>{const b=abs(sin(t*7));return{up:b*.05,hip:[0,-.03*(1-b),0],lean:-.08,head:[-.28,0,0],L:[.185,.27+b*.03,.03],R:[-.185,.27+b*.03,.03],Lp:[1,-.1,0],Rp:[-1,-.1,0]}},
  clap:t=>{const c=max(0,sin(t*13));return{lean:.05,head:[-.05,sin(t*2.2)*.12,0],hip:[0,-.008*c,0],L:[.028+c*.085,-.045,.2],R:[-.028-c*.085,-.045,.2],Lp:[.9,-.8,-.2],Rp:[-.9,-.8,-.2]}},
  laugh:t=>{const s=sin(t*15)*.5+.5,b=.16+.12*sin(t*1.9);return{hip:[0,-.02-s*.006,-.03],lean:b-.1+s*.07,head:[-.12-s*.14,sin(t*2.4)*.14,.06],L:[.036,-.115,.155],R:[-.036,-.14,.15],Lp:[1,-.3,-.2],Rp:[-1,-.3,-.2]}},
  bow:(t,deep=1)=>{const k=bump(t,.15,.8,1.6,2.35);return{hip:[0,-.012*k,-.07*k],lean:.85*k*deep,head:[.25*k,0,0],R:[-.13+.115*k,-.27+.13*k,.05+.2*k],Rp:[-1,-.3,-.1],L:[.17+.09*k,-.29+.1*k,.03-.13*k],Lp:[1,.1,-.6]}},
  flex:t=>{const a=ramp(t,1.35,1.75),p=sin(t*9)*.008,q=1-a;   // both arms up, then fists together in front of the belt
    return{hip:[0,-.025,0],lean:-.05+a*.2,twist:.16*sin(t*1.7)*q,head:[a*.05,.22*q*sin(t*1.7),0],L:[.2*q+.036*a,.115*q-.085*a+p,.03*q+.185*a],R:[-.2*q-.036*a,.115*q-.085*a+p,.03*q+.185*a],Lp:[1,-.25+.35*a,-.1],Rp:[-1,-.25+.35*a,-.1],Lf:[.03,0,0],Rf:[-.03,0,0]}},
  dance:t=>{const w=t*PI*2.1,s=sin(w),b=abs(cos(w));   // side to side, two beats each way, arms swinging across
    return{hip:[s*.05,-.022-b*.022,0],side:-s*.1,twist:s*.3,head:[.04-b*.07,-s*.12,s*.08],L:[.13+s*.07,-.09+max(0,s)*.13,.15],R:[-.13+s*.07,-.09+max(0,-s)*.13,.15],Lp:[1,-.7,-.3],Rp:[-1,-.7,-.3],Lf:[.03,max(0,-s)*.035,0],Rf:[-.03,max(0,s)*.035,0]}},
  disco:t=>{const w=t*PI*1.9,k=.5-.5*cos(w),c=t*1.9/8,n=Math.round(c),way=i=>i%2?-1:1,m=n&&abs(c-n)<.09?way(n-1)+(way(n)-way(n-1))*ease((c-n)/.18+.5):way(Math.floor(c));   // one arm up to the sky, then across to the other hip. The right fist passes in front of the left one. m: 1 the right arm, -1 the left one, after four beats they change over
    const up=[-.2+.27*(1-k),-.12+.36*k,.18-.1*k],rest=[-.142,-.165,.035],arm=(u,s)=>up.map((v,i)=>(rest[i]+(v-rest[i])*u)*(i?1:s)+(i>1&&s>0?.075*(1-m*m):0)),r=(1+m)/2,pole=(u,s)=>[-s,-.1-.25*u,-.45+.55*u];
    return{hip:[m*(.045-.09*k)*-1,-.02-.012*sin(w*2),0],side:m*(.09-.18*k),twist:-m*(.22*k-.18),head:[-.22*k+.08,-m*(.35*k-.15),0],R:arm(r,1),Rp:pole(r,1),L:arm(1-r,-1),Lp:pole(1-r,-1),Lf:[.04,0,0],Rf:[-.04,0,0]}},
  sit:t=>{const b=sin(t*1.6)*.004;return{hip:[0,-.338,-.1],lean:-.04+b*2,head:[-.05+b,sin(t*.5)*.2,0],L:[.082,-.1,.2],R:[-.082,-.1,.2],Lp:[1,-.5,-.3],Rp:[-1,-.5,-.3],Lf:[-.015,.012,.19],Rf:[.015,.012,.225],toe:[-.95,-1.05]}},   // on the ground, legs out in front
  leap:t=>{const c=bump(t,.02,.3,.32,.46),a=min(1,max(0,(t-.42)/.62)),h=4*a*(1-a),l=bump(t,1,1.12,1.16,1.5),u=ramp(t,.34,.55);   // down, up with a fist in the air, down softly
    return{up:h*.26,hip:[0,-.1*c-.07*l,-.02*c],lean:.2*c-.08*h+.1*l,head:[-.2*u+.1*c,0,0],R:[-.17+.02*u-.05*u*(1-u),-.27*(1-u)+.29*u,.03+.03*u-.1*c+.8*u*(1-u)],Rp:[-1,-.2,0],L:[.17+.02*u,-.29+.16*u,.03+.06*u-.1*c],Lp:[1,-.4,-.4],Lf:[0,h*.09,-h*.1],Rf:[0,h*.02,h*.02]}},
  spin:t=>{const k=ramp(t,.22,1.35),c=bump(t,0,.22,.25,.4),o=bump(t,.3,.55,.95,1.25),e=ramp(t,1.3,1.5)*(1-ramp(t,1.7,1.9));   // turns on the spot and lands with open arms
    return{whole:k*PI*2,up:sin(PI*min(1,max(0,(t-.3)/.95)))*.05,twist:-.35*c,hip:[0,-.05*c-.03*e,0],L:[.17-.1*o+.1*e,-.27+.13*o+.24*e,.03+.12*o+.05*e],R:[-.17+.1*o-.1*e,-.27+.13*o+.24*e,.03+.12*o+.05*e],Lp:[1,-.5,-.3],Rp:[-1,-.5,-.3],head:[-.1*e,0,0]}},
  salute:t=>({lean:-.05,head:[-.03,0,0],R:[-.105,.165,.09],Rp:[-1,-.1,.15],L:[.172,-.29,.015],Lp:[1,-.2,-.5]}),
  shrug:t=>{const k=bump(t,.1,.45,1.5,1.95);return{lean:-.03*k,side:.05*k,head:[.02,0,.2*k],lift:.3*k,L:[.17+.05*k,-.29+.23*k,.03+.09*k],R:[-.17-.05*k,-.29+.23*k,.03+.09*k],Lp:[.2,-1,-.45],Rp:[-.2,-1,-.45]}},
  cast:t=>{const b=bump(t,0,.2,.26,.38),f=bump(t,.26,.4,.8,1.12);   // the hand goes back, then points the bolt on its way
    return{head:[-.06*f,0,0],R:[-.17-.05*b+.1*f,-.29+.36*b+.4*f,.03-.12*b+.3*f],Rp:[-1,-.4,-.2],L:[.17-.03*f,-.29+.1*f,.03+.05*f],Lp:[1,-.5,-.3]}},
  // the same, but they stay down, dizzy, until somebody calls stop()
  out:t=>POSES.floor(min(t,1.2),0,t),
  floor:(t,deep,at=t)=>{const k=ramp(t,0,.32)*(1-ramp(t,2.6,3.2)),d=k*sin(at*5)*.09;   // thrown onto their seat, dizzy, and up again
    return{hip:[0,-.372*k,-.12*k],lean:-.22*k*(1-ramp(t,.5,1.1)*.7),side:d*.6,head:[.12*k,d*2,d],L:[.17-.03*k,-.29+.07*k,.03-.16*k],R:[-.17+.03*k,-.29+.07*k,.03-.16*k],Lp:[1,-.1,-.7],Rp:[-1,-.1,-.7],Lf:[.02*k,.012*k,.2*k],Rf:[-.03*k,.05*k,.17*k],toe:[-.9*k,-.7*k]}},
  facepalm:t=>{const k=ramp(t,.1,.55),n=sin(max(0,t-.8)*5)*.12*bump(t,.8,1,2.1,2.4);return{lean:.12*k,hip:[0,-.008*k,0],head:[.5*k,n,0],R:[-.17+.145*k,-.29+.425*k,.03+.125*k],Rp:[-1,-.55,.25],L:[.12,-.19,.09],Lp:[1,-.4,-.35]}}};

export function makeEmoter(group){
  const B={};group.traverse(o=>{if(o.isBone)B[o.name]=o});const all=Object.values(B),kept=all.map(b=>[b,b.quaternion.clone(),b.position.clone()]);let front=1/0,deep=1,used=false,gone=false,e=null,t=0,w=0,next=null;
  const p=b=>b.getWorldPosition(V()),wq=b=>b.getWorldQuaternion(Q());
  const setW=(b,q)=>{b.quaternion.copy(wq(b.parent).invert().multiply(q));b.updateWorldMatrix(false,true)};
  const turnTo=(b,child,want)=>{const o=p(b);setW(b,wq(b).premultiply(Q().setFromUnitVectors(p(child).sub(o).normalize(),want.clone().sub(o).normalize())))};
  const spin=(b,ax,an)=>{if(b&&an)setW(b,wq(b).premultiply(Q().setFromAxisAngle(ax,an)))};
  const limb=(a,b,c,target,pole)=>{const s=p(a),l1=s.distanceTo(p(b)),l2=p(b).distanceTo(p(c)),d=target.clone().sub(s),L=max(abs(l1-l2)*1.05,min(d.length(),(l1+l2)*.985)),u=d.normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
    turnTo(a,b,s.clone().addScaledVector(u,x).addScaledVector(n,h));turnTo(b,c,s.clone().addScaledVector(u,L))};
  function pose(P,k,arms){group.updateWorldMatrix(true,true);const gq=wq(group),tall=p(B.LeftUpLeg).distanceTo(p(B.LeftLeg))/.1717,X=V(1,0,0).applyQuaternion(gq),Y=V(0,1,0),Z=V(0,0,1).applyQuaternion(gq),out=(a,b=V())=>b.addScaledVector(X,a[0]*tall).addScaledVector(Y,a[1]*tall).addScaledVector(Z,a[2]*tall);
    for(const q of kept){q[1].copy(q[0].quaternion);q[2].copy(q[0].position)}used=true;
    const feet=['Left','Right'].map(s=>[s,p(B[s+'Foot']),wq(B[s+'Foot']),p(B[s+'Foot']),wq(B[s+'Foot']),p(B[s+'ToeBase'])]),hip=p(B.Hips),mid=group.getWorldPosition(V()),turn=Q().setFromAxisAngle(Y,(P.whole||0));
    const about=v=>v.sub(mid).applyQuaternion(turn).add(mid);
    // the hips and the chest
    if(P.whole)setW(B.Hips,wq(B.Hips).premultiply(turn));for(const v of[X,Z])v.applyQuaternion(turn);
    if(!arms){about(hip);out(P.hip||[0,0,0],hip);hip.y+=(P.up||0)*tall;B.Hips.position.copy(B.Hips.parent.worldToLocal(hip));B.Hips.updateWorldMatrix(false,true)}
    const lean=arms?0:P.lean||0,side=arms?0:P.side||0,tw=arms?0:P.twist||0;spin(B.Hips,X,lean*.3);spin(B.Hips,Z,-side*.25);for(const b of['Spine','Spine01','Spine02']){spin(B[b],X,lean*.7/3);spin(B[b],Z,-side/3);spin(B[b],Y,tw/3)}
    const[nod,yaw,tilt]=P.head||[0,0,0];spin(B.neck,X,nod*.4-lean*.15);spin(B.Head,X,nod*.6-lean*.15);spin(B.Head,Y,yaw-tw*.6);spin(B.Head,Z,-tilt);
    // the legs: the feet stay where they stand
    if(!arms)for(const[s,f,fq]of feet){const m=s==='Left'?1:-1,d=P[s[0]+'f'];about(f);if(d)out(d,f);f.y+=(P.up||0)*tall;limb(B[s+'UpLeg'],B[s+'Leg'],B[s+'Foot'],f,Z.clone().addScaledVector(X,m*.12).addScaledVector(Y,P.toe?1.5:0));setW(B[s+'Foot'],fq.premultiply(turn).premultiply(Q().setFromAxisAngle(X,P.toe?P.toe[m>0?0:1]:0)))}
    // the arms: first out to the side as far as the hand is high, so that they never flip over
    const ct=Q().setFromAxisAngle(Y,tw).multiply(Q().setFromAxisAngle(X,lean)).multiply(Q().setFromAxisAngle(Z,-side)),sh=p(B.LeftArm).add(p(B.RightArm)).multiplyScalar(.5);
    for(const s of['Left','Right']){const m=s==='Left'?1:-1,h=P[s[0]];if(!h)continue;const high=ease((h[1]+.3)/.55);spin(B[s+'Shoulder'],Z,m*(high*.28+(P.lift||0)));spin(B[s+'Arm'],Z,m*high*1.7);
      limb(B[s+'Arm'],B[s+'ForeArm'],B[s+'Hand'],out(h).applyQuaternion(ct).add(sh),out(P[s[0]+'p']||[m*.8,-.3,-.6]).normalize().applyQuaternion(ct))}
    if(k<1){const to=arms?[]:feet.map(([s])=>[p(B[s+'Foot']),wq(B[s+'Foot']),p(B[s+'ToeBase'])]);
      for(const[b,q,o]of kept){b.quaternion.slerpQuaternions(q,b.quaternion.clone(),k);b.position.lerpVectors(o,b.position.clone(),k)}
      // halfway into a pose the feet go straight from where they stood to where the pose has them, and never into the ground
      if(!arms){B.Hips.updateWorldMatrix(false,true);feet.forEach(([s,,,f0,q0,t0],i)=>{const[f1,q1,t1]=to[i],hipAt=p(B[s+'UpLeg']),f=f0.clone().lerp(f1,k),knee=p(B[s+'Leg']).sub(hipAt).addScaledVector(Z,.03*tall),L=[B[s+'UpLeg'],B[s+'Leg'],B[s+'Foot']],q=q0.clone().slerp(q1,k);
        limb(...L,f,knee);setW(L[2],q);const sunk=min(t0.y,t1.y)-p(B[s+'ToeBase']).y;if(sunk>0){f.y+=sunk;limb(...L,f,knee);setW(L[2],q)}})}}}
  return{bones:B,
    // how far away somebody stands in front of them, in metres: the nearer, the smaller the bow, or two who bow to each other would knock heads
    set front(d){front=d},get on(){return e},// how much they sit: whoever walks off gets up first
    // they walk out of a dance or off the ground: the others hear it now, not when it is over
    get gone(){return gone},get sunk(){return e==='sit'?w:0},get held(){return!!e&&!!EMOTES[e].hold},get t(){return t},get up(){return w},
    // moving: they walk or ride, so only the arms can. True when it is made, now or after the one that is still going: then the others have to hear of it
    play(n,moving){if(!Object.hasOwn(EMOTES,n||'')||moving&&!EMOTES[n].arms||e===n&&EMOTES[n].hold)return false;if(e&&w>.05)next=n;else{e=n;t=0;w=0;gone=false}return true},stop(){next=null;if(e)t=max(t,1e6)},drop(){e=next=null;w=0},
    // undoes the pose, so the body's own animation starts from its own. Call before it
    before(){if(!used)return;for(const[b,q,o]of kept){b.quaternion.copy(q);b.position.copy(o)}used=false},
    // after the body's own animation. moving: they walk, so it ends
    step(dt,moving){if(!e)return;const E=EMOTES[e];if(E.arms)moving=false;{const to=min(1,max(.15,.15+(front-.7)*.95));deep=t?deep+(to-deep)*min(1,dt*6):to}t+=dt;if(moving&&E.hold)gone=true;const end=moving||gone||next||t>=1e6||!E.hold&&t>E.T-.25;w=min(1,max(0,w+(end?-dt/(e==='sit'?.4:e==='out'?.6:moving?.15:.25):dt/(E.hold?.4:.22))));
      if(end&&!w){e=null;if(moving)next=null;if(next){e=next;next=null;t=0;gone=false}return}
      pose(POSES[e](min(t,t>=1e6?E.T:t),deep),ease(w),E.arms)}}}

/* The picker: a button, and a window with every emote. key(code): the pages hand their keys to it: B opens it, 1 to 0 make the first ten.
   A: {at: where the button goes, cls: its class, may(): can they now, play(e), riding(): are they on a mount, say(text)}
   On a mount only the `arms` ones work: the others are dim, and say why when they are picked. */
/* A jump, about 1.1 m high and three quarters of a second long, for the student and for classmates (realm-crowd.js). The pose goes on top of the clip and is taken off again
   before the next one: knees up, arms out, straightening for the landing. off() before the page's own animation, pose(dt, height, speed upward, which way they face) after it */
export const LEAP=6,GRAV=16;
export function makeAir(group){const B={},kept=[],v=V(),q=Q(),w=Q();let k=0;group.traverse(o=>{if(o.isBone)B[o.name]=o});
  return{off(){for(const[b,o]of kept)b.quaternion.copy(o);kept.length=0},pose(dt,y,up,yaw){const to=y>0?min(1,max(0,.35+up/LEAP*.2+y*.6)):0;k+=(to-k)*min(1,dt*(to?14:18));if(k<.01){k=0;return}
    const side=[cos(yaw),0,-sin(yaw)],fwd=[sin(yaw),0,cos(yaw)],turn=(n,ax,a)=>{const b=B[n];if(!b)return;kept.push([b,b.quaternion.clone()]);b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(w);
      q.setFromAxisAngle(v.fromArray(ax).applyQuaternion(w.clone().invert()),a*k);b.quaternion.premultiply(q)};
    turn('LeftUpLeg',side,-.95);turn('LeftLeg',side,1.25);turn('RightUpLeg',side,-.3);turn('RightLeg',side,.95);turn('LeftArm',fwd,.75);turn('RightArm',fwd,-.75);turn('Spine',side,.12)}}}
/* Feet that stand where they stand: while a student stops or turns on the spot, each foot stays on the ground until it has to follow, and then takes a step. Also the knees that give
   before a jump and after it. On top of the page's own animation: off() before it, pose() after it.
     stop: they brake, turn or have just stopped    rest: they stand still, so this is how their feet should stand    vx, vz: how fast they move
     ground(x,z): how high the ground is    dip: how far the hips go down, from 0 to 1, in their own time    skip: they ride, jump or make an emote */
export function makeSteps(group){const B={},kept=[];group.traverse(o=>{if(o.isBone)B[o.name]=o});const p=b=>b.getWorldPosition(V()),wq=b=>b.getWorldQuaternion(Q()),setW=(b,q)=>{b.quaternion.copy(wq(b.parent).invert().multiply(q));b.updateWorldMatrix(false,true)},
    turnTo=(b,child,want)=>{const o=p(b);setW(b,wq(b).premultiply(Q().setFromUnitVectors(p(child).sub(o).normalize(),want.clone().sub(o).normalize())))},
    legs=['Left','Right'].map(s=>({up:B[s+'UpLeg'],low:B[s+'Leg'],foot:B[s+'Foot'],home:null,q:null,at:null,from:null,t:1})),SAVE=legs.flatMap(l=>[l.up,l.low,l.foot]);let k=0,d=0,calm=0,sink=0;
  return{get on(){return k},off(){for(const[b,q,o]of kept){b.quaternion.copy(q);if(o)b.position.copy(o)}kept.length=0},
    pose(dt,{stop,rest,vx=0,vz=0,ground,dip=0,skip=false,tall=1.65}){if(!B.Hips)return;d+=((skip?0:dip)-d)*min(1,dt*(dip<=d?11:dip<1?16:20));k=skip?0:stop?(k?min(1,k+dt/.12):1):max(0,k-dt/.14);sink+=((skip?0:k)-sink)*min(1,dt*10);calm=rest&&!skip&&d<.01?calm+dt:0;const learn=calm>.3&&!legs[0].home;if(k<=0)for(const l of legs){l.at=null;if(vx*vx+vz*vz>1&&!skip&&dt){l.foot.updateWorldMatrix(true,false);const a=p(l.foot);l.v=l.was?a.clone().sub(l.was).divideScalar(dt).clampLength(0,14):null;l.was=a}else l.was=l.v=null}   // v: how fast the foot swings, so a step goes on from there
      if(k<=0&&d<.004&&!learn)return;
      group.updateWorldMatrix(true,true);const mid=group.getWorldPosition(V()),gq=wq(group),fwd=V(0,0,1).applyQuaternion(gq),yaw=Math.atan2(fwd.x,fwd.z),face=Q().setFromAxisAngle(V(0,1,0),yaw),floor=ground(mid.x,mid.z);
      if(learn)for(const l of legs){l.home=p(l.foot).sub(mid).applyQuaternion(face.clone().invert());l.home.y=p(l.foot).y-floor;l.q=face.clone().invert().multiply(wq(l.foot))}
      if(k<=0&&d<.004)return;const spd=Math.hypot(vx,vz),A=legs.map(l=>[p(l.foot),wq(l.foot)]);for(const b of SAVE)kept.push([b,b.quaternion.clone()]);kept.push([B.Hips,B.Hips.quaternion.clone(),B.Hips.position.clone()]);
      const hip=p(B.Hips);hip.y-=(d*.075+sink*.012*min(1,spd))*tall;B.Hips.position.copy(B.Hips.parent.worldToLocal(hip));B.Hips.updateWorldMatrix(false,true);
      legs.forEach((l,i)=>{const[a,aq]=A[i],other=legs[1-i];let to=a,q=aq;
        if(k>0&&l.home){const home=l.home.clone().applyQuaternion(face).add(mid);home.y=ground(home.x,home.z)+l.home.y;
          if(!l.at){l.at=a.clone();l.turn=aq.clone();l.t=1;if(a.y-home.y>.03*tall){l.from=a.clone();l.go=l.v;l.t=0}}
          l.turn.slerp(face.clone().multiply(l.q),min(1,dt*(l.t<1?4+34*l.t:12)));if(l.t>=1)l.at.y+=(home.y-l.at.y)*min(1,dt*18);
          const far=Math.hypot(home.x+vx*.1-l.at.x,home.z+vz*.1-l.at.z)/tall;if(l.t>=1&&(far>.3||far>(spd>.6?.1:.035)&&other.t>=1)){l.from=l.at.clone();l.go=null;l.t=0}
          if(l.t<1){const left=(1-l.t)*.17,end=home.clone();end.x+=vx*left;end.z+=vz*left;const long=min(1,Math.hypot(end.x-l.from.x,end.z-l.from.z)/tall/.2);l.at.lerpVectors(l.from,end,ease(l.t));if(l.go)l.at.addScaledVector(l.go,l.t*(1-l.t)**2*.17);l.at.y=max(end.y,l.at.y+sin(PI*l.t)*.06*tall*long);l.t=min(1,l.t+dt/.17)}
          const e=ease(k);to=a.clone().lerp(l.at,e);q=aq.clone().slerp(l.turn,e)}else l.at=null;
        const s=p(l.up),l1=s.distanceTo(p(l.low)),l2=p(l.low).distanceTo(p(l.foot)),v=to.clone().sub(s),L=max(abs(l1-l2)*1.05,min(v.length(),(l1+l2)*.995)),u=v.normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-x*x)),n=fwd.clone().addScaledVector(u,-fwd.dot(u)).normalize();
        turnTo(l.up,l.low,s.clone().addScaledVector(u,x).addScaledVector(n,h));turnTo(l.low,l.foot,s.clone().addScaledVector(u,L));setW(l.foot,q)})}}}
// the knees around a jump: down() before it, land() when they touch the ground again; dip(dt) goes to makeSteps
export const CROUCH=.07;
export function makeKnees(){let c=0,l=0;return{down(){c=CROUCH+.02},land(){l=.11},dip(dt){c-=dt;l-=dt;return c>0?.7:l>0?1:0}}}
const KEYS=[...'1234567890'];
export function makePicker({at,cls='',may,play,riding=()=>false,say=()=>{}}){
  const names=Object.keys(EMOTES),b=document.createElement('button'),w=document.createElement('div');b.className='emo-b '+cls;b.type='button';b.innerHTML='<span aria-hidden="true">👋</span><b>Emotes</b><kbd>B</kbd>';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Emotes');
  w.className='emo-w';w.setAttribute('role','group');w.setAttribute('aria-label','Pick an emote');w.innerHTML=names.map((n,i)=>`<button type="button" data-e="${n}"><span aria-hidden="true">${EMOTES[n].i}</span><b>${EMOTES[n].n}</b>${KEYS[i]?`<kbd>${KEYS[i]}</kbd>`:''}</button>`).join('')+'<button type="button" class="x"><span aria-hidden="true">✕</span><b>Close</b></button>';   // by touch the window covers its own button, so Close lies in the same place
  const st=document.createElement('style');st.textContent=`.emo-b,.emo-w button{font:700 14px/1.1 system-ui,sans-serif;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.emo-b{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(18,16,30,.82);pointer-events:auto}.emo-b span{font-size:19px}.emo-b[aria-expanded=true]{background:#ffd23f;color:#1c1604}
.emo-w{display:none;position:fixed;z-index:4;left:50%;bottom:76px;transform:translateX(-50%);grid-template-columns:repeat(7,84px);gap:6px;padding:10px;border-radius:16px;background:#15121f;border:1px solid rgba(255,255,255,.18);box-shadow:0 16px 40px rgba(0,0,0,.5);pointer-events:auto}.emo-w.on{display:grid}
.emo-w button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:70px;padding:6px 2px;border:0;border-radius:11px;background:rgba(255,255,255,.08);font-size:12.5px}.emo-w button span{font-size:26px;line-height:1}.emo-w button:hover,.emo-w button:focus-visible{background:rgba(255,210,63,.28)}
.emo-w button[aria-disabled=true]{opacity:.4}.emo-w .x{display:none;order:-1}.touch .emo-w .x{display:flex}
.emo-b kbd,.emo-w kbd{font:700 11px/1 system-ui,sans-serif;border:1px solid currentColor;border-radius:5px;padding:2px 4px;opacity:.65;background:none}.emo-w kbd{position:absolute;right:4px;top:4px;border:0}
.touch .emo-b kbd,.touch .emo-w kbd{display:none}@media(max-width:660px){.emo-w{grid-template-columns:repeat(4,1fr);width:min(360px,calc(100vw - 20px));box-sizing:border-box;bottom:auto;top:50%;transform:translate(-50%,-50%)}}
/* an upright phone: at the lower edge, clear of the page's buttons at the right */
@media(max-width:660px) and (min-height:481px){.emo-w{top:auto;bottom:12px;transform:translateX(-50%)}
/* three low rows, so the student stays in sight above them */
.touch .emo-w{grid-template-columns:repeat(5,1fr);gap:5px;padding:8px}.touch .emo-w button{min-height:58px;gap:3px;padding:4px 1px;font-size:11.5px}.touch .emo-w button span{font-size:23px}}
@media(max-width:380px) and (min-height:481px){.touch .emo-w button{font-size:11px}}
/* a sideways phone: two low rows at the lower edge, so the classmates stay in sight */
@media(max-height:480px){.touch .emo-w{grid-template-columns:repeat(8,1fr);grid-auto-flow:row;gap:5px;width:min(675px,calc(100vw - 20px));box-sizing:border-box;padding:8px;top:auto;bottom:8px;transform:translateX(-50%)}
.touch .emo-w button{min-height:46px;gap:2px;padding:3px 1px;font-size:11.5px}.touch .emo-w button span{font-size:20px}.touch .emo-w .x{order:0;grid-area:2/2}}
@media(max-height:480px) and (max-width:760px){.touch .emo-w .x{grid-area:2/3}}`;document.head.append(st);
  const can=n=>EMOTES[n].arms||!riding();
  const open=on=>{on=on&&may();if(on)for(const k of w.children)if(k.dataset.e)k.setAttribute('aria-disabled',!can(k.dataset.e));w.classList.toggle('on',on);b.setAttribute('aria-expanded',on)},isOn=()=>w.classList.contains('on'),go=n=>{open(false);if(!may())return;if(can(n))play(n);else say('Get off your mount for that one. While riding you can wave and salute.')};
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=()=>{open(!isOn());b.blur()};w.addEventListener('pointerdown',e=>e.stopPropagation());w.onclick=e=>{const k=e.target.closest('button');if(k){k.blur();if(k.dataset.e)go(k.dataset.e);else open(false)}};
  addEventListener('pointerdown',()=>open(false));at.append(b);document.body.append(w);
  return{button:b,open,get on(){return isOn()},key(code){if(code==='KeyB'){open(!isOn());return true}if(code==='Escape'&&isOn()){open(false);return true}const i=/^Digit\d$/.test(code)?KEYS.indexOf(code[5]):-1;if(i<0||!names[i])return false;go(names[i]);return true}}}
