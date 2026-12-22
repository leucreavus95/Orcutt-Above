// Chime, the porcelain bell mage, for the Realm's battles. Same controls as makeRen in ren3d.js.
// His model comes from Tripo, so its bones differ from the Meshy champions. The rig fixes below are the ones
// approved in his 3D arena demo: the bell and fist move as one solid piece, his arms start from the pose in the
// art, the bell points at the enemy on each ring, hands stay outside his helm and his feet stay planted.
// Files: models/chime-<stage>.glb (model, idle, walk, run) and models/chime-<stage>.moves.glb (skills, hit, defeat).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';

const BASE=new URL('..',import.meta.url).href,V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);
const GROW=[0,1,1.06,1.12];
// the moment each skill lands (seconds into the move) and where the move is over
export const CHIME={slash:{clip:'sound',beat:1.35,end:2.75},bolt:{clip:'shards',beat:1.25,end:2.9},ward:{clip:'burst',beat:2,end:3.4},
  hit:{clip:'hit',end:1.25},down:{clip:'down',end:4}};
let DEC=null;
async function decoder(){if(DEC)return DEC;let err;
  for(const u of['https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js','https://unpkg.com/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js'])
    try{const d=(await import(u)).MeshoptDecoder;await d.ready;return DEC=d}catch(e){err=e}
  throw err}
const files={};
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const[g,m]=await Promise.all([L.loadAsync(BASE+'models/chime-'+stage+'.glb'),L.loadAsync(BASE+'models/chime-'+stage+'.moves.glb')]);
  const W={};g.scene.traverse(o=>{if(o.isSkinnedMesh)solidify(o,W)});
  const clips=[];g.animations.forEach((c,i)=>{const n=['idle','walk','run'][i];if(!n)return;c.name=n;if(n==='idle'){calm(c,.18);seamless(c)}clips.push(c)});
  m.animations.forEach(c=>{if(c.name==='burst'){smoothClip(c,.18);calmBones(c,/(Spine|Neck|Head)/,.4)}if(c.name==='shards')calmBones(c,/(Spine|Neck|Head)/,.3);clips.push(c)});
  return{scene:g.scene,clips,W}})().catch(e=>{delete files[stage];throw e}))}

// ---------- preparing the file (once per stage) ----------
function solidify(mesh,R){
  const sk=mesh.skeleton,B=sk.bones.map(b=>b.name),I=n=>B.indexOf(n);
  const G=mesh.geometry,pos=G.attributes.position,si=G.attributes.skinIndex,sw=G.attributes.skinWeight;
  // bell fist: everything his right hand and fingers move is tied to the hand alone, so the fist and the bell are one solid
  // piece that turns with the wrist (Tripo tied parts of the bell to finger bones, so it would flap when the fingers moved)
  const hand=I('R_Hand');const arm=new Set(B.map((n,i)=>/^R_(Hand|Thumb|Index|Mid|Ring|Pinky)/.test(n)?i:-1).filter(i=>i>=0));
  const v=new THREE.Vector3();let nArm=0;const orig={i:si.array.slice(),w:sw.array.slice()};
  for(let k=0;k<pos.count;k++){const ix=[si.getX(k),si.getY(k),si.getZ(k),si.getW(k)],ws=[sw.getX(k),sw.getY(k),sw.getZ(k),sw.getW(k)];
    let a=0;for(let j=0;j<4;j++)if(arm.has(ix[j]))a+=ws[j];if(a<=0)continue;
    const m=new Map();for(let j=0;j<4;j++){const b=arm.has(ix[j])?hand:ix[j];m.set(b,(m.get(b)||0)+ws[j])}
    const e=[...m].sort((p,q)=>q[1]-p[1]).concat([[0,0],[0,0],[0,0]]).slice(0,4);si.setXYZW(k,e[0][0],e[1][0],e[2][0],e[3][0]);sw.setXYZW(k,e[0][1],e[1][1],e[2][1],e[3][1]);nArm++}
  si.needsUpdate=sw.needsUpdate=true;
  // sole points: the lowest points of each foot (in the bind pose), used every frame to stand him exactly on the floor
  R.sole={L:[],R:[]};for(const sd of['L','R']){const fb=new Set([I(sd+'_Foot'),I(sd+'_ToeBase')]);const pts=[];
    for(let k=0;k<pos.count;k++){let a=0;for(let j=0;j<4;j++)if(fb.has(orig.i[k*4+j]))a+=orig.w[k*4+j];if(a<.6)continue;v.fromBufferAttribute(pos,k).applyMatrix4(mesh.bindMatrix);pts.push([k,v.y])}
    pts.sort((p,q)=>p[1]-q[1]);R.sole[sd]=pts.slice(0,Math.min(60,pts.length)).map(p=>p[0])}
  // helm size (bind pose): how far the helm reaches out from the head bone and how low its brim hangs, so the bell can be kept outside it
  {const hi=I('Head'),pi=I('Hip');const hp0=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[hi]).invert()),pp0=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[pi]).invert());
   let r=0,lo=1e9;for(let k=0;k<pos.count;k++){let a=0;for(let j=0;j<4;j++)if(orig.i[k*4+j]===hi)a+=orig.w[k*4+j];if(a<.5)continue;v.fromBufferAttribute(pos,k);r=Math.max(r,Math.hypot(v.x-hp0.x,v.z-hp0.z));lo=Math.min(lo,v.y-hp0.y)}
   R.helm={r,brim:lo,ref:hp0.distanceTo(pp0)}
   // the bell's own axis (handle -> mouth), measured from the mesh: the points of the solid bell fist farthest from the hand bone are the
   // bell's mouth. Stage 3 holds the bell tilted in its art, so "straight up" is not the bell's axis on every stage.
   const hm=new THREE.Matrix4().copy(sk.boneInverses[hand]).invert(),hb=new THREE.Vector3().setFromMatrixPosition(hm),fp=[];
   for(let k=0;k<pos.count;k++){if(si.getX(k)!==hand||sw.getX(k)<.9)continue;v.fromBufferAttribute(pos,k);fp.push([v.distanceTo(hb),v.x,v.y,v.z])}
   fp.sort((a,b)=>b[0]-a[0]);const top=fp.slice(0,Math.max(20,fp.length*.15|0)),cx=new THREE.Vector3();top.forEach(p=>cx.add(V(p[1],p[2],p[3])));cx.divideScalar(top.length||1);
   // refine: cut the bell fist across its length, take the centre of the mouth end and of the handle end; the line between them is the axis
   let ax=cx.clone().sub(hb).normalize();const P=fp.map(p=>V(p[1],p[2],p[3]));
   for(let it=0;it<5;it++){const pr=P.map(p=>p.dot(ax)).sort((a,b)=>a-b),n=pr.length,hiT=pr[Math.floor(n*.94)],loT=pr[Math.floor(n*.04)];const ct=new THREE.Vector3(),cb=new THREE.Vector3();let nt=0,nb=0;
     for(const p of P){const d=p.dot(ax);if(d>=hiT){ct.add(p);nt++}else if(d<=loT){cb.add(p);nb++}}if(!nt||!nb)break;ax=ct.divideScalar(nt).sub(cb.divideScalar(nb)).normalize()}
   const hq=new THREE.Quaternion();hm.decompose(new THREE.Vector3(),hq,new THREE.Vector3());R.bellAxis=ax.applyQuaternion(hq.invert())}
  R.orig=orig;R.fixed={i:si.array.slice(),w:sw.array.slice()};R.mesh=mesh;R.counts={nArm}}
function calm(clip,k){for(const t of clip.tracks){const n=t.values.length/t.times.length,v=t.values,first=v.slice(0,n);
  for(let i=0;i<t.times.length;i++){let L=0;for(let j=0;j<n;j++){v[i*n+j]=first[j]+(v[i*n+j]-first[j])*k;L+=v[i*n+j]**2}
    if(n===4&&t.name.endsWith('.quaternion')){L=Math.sqrt(L)||1;for(let j=0;j<4;j++)v[i*n+j]/=L}}}}
function smoothClip(clip,w){for(const t of clip.tracks){const n=t.values.length/t.times.length,tm=t.times,v=t.values,src=v.slice(),q=n===4&&t.name.endsWith('.quaternion');
  for(let i=1;i<tm.length-1;i++){const acc=new Float64Array(n);let wsum=0;
    for(let j=0;j<tm.length;j++){const d=Math.abs(tm[j]-tm[i]);if(d>w)continue;const wt=1-d/w;let sg=1;if(q){let dot=0;for(let c=0;c<4;c++)dot+=src[j*4+c]*src[i*4+c];sg=dot<0?-1:1}
      for(let c=0;c<n;c++)acc[c]+=src[j*n+c]*wt*sg;wsum+=wt}
    let L=0;for(let c=0;c<n;c++){v[i*n+c]=acc[c]/wsum;L+=v[i*n+c]**2}if(q){L=Math.sqrt(L)||1;for(let c=0;c<4;c++)v[i*n+c]/=L}}}}
function calmBones(clip,re,k){const keep=clip.tracks;clip.tracks=keep.filter(t=>re.test(t.name));calm(clip,k);clip.tracks=keep}
function seamless(clip,blend=.5){const T=clip.duration;const qa=[0,0,0,0];
  for(const t of clip.tracks){const n=t.values.length/t.times.length,v=t.values,tm=t.times;if(tm.length<3)continue;const first=v.slice(0,n);
    for(let i=0;i<tm.length;i++){const u=(tm[i]-(T-blend))/blend;if(u<=0)continue;const w=u>=1?1:u*u*(3-2*u);
      if(n===4){THREE.Quaternion.slerpFlat(qa,0,v,i*4,first,0,w);for(let j=0;j<4;j++)v[i*4+j]=qa[j]}
      else for(let j=0;j<n;j++)v[i*n+j]+=(first[j]-v[i*n+j])*w}}}

export async function makeChime(stage){
  const F0=await load(stage);
  const tk=new THREE.Group(),root=new THREE.Group();root.add(tk);tk.rotation.y=Math.PI/2;
  const o=skelClone(F0.scene);o.rotation.y=-Math.PI/2;o.updateMatrixWorld(true);
  const b0=new THREE.Box3().setFromObject(o),s=1.25*GROW[stage]/((b0.max.y-b0.min.y)||1),c0=b0.getCenter(V());
  o.scale.setScalar(s);o.position.set(-c0.x*s,-b0.min.y*s,-c0.z*s);
  const BONE={},W=Object.assign({},F0.W),n=stage;let mesh=null;
  o.traverse(m=>{if(m.isBone)BONE[m.name]=m;if(m.isSkinnedMesh)mesh=m;if(m.isMesh)m.frustumCulled=false});W.mesh=mesh;
  o.updateMatrixWorld(true);
  // the bell's axis (handle to mouth) in the art pose: straight up on stage 1, leaning out and forward on stages 2 and 3
  {const h=BONE.R_Hand,rt=BONE.R_Upperarm.getWorldPosition(V()).sub(BONE.L_Upperarm.getWorldPosition(V()));rt.y=0;rt.normalize();
    const TL=[[0,0],[0,0],[15,20],[30,30]][n],D=Math.PI/180,fw=new THREE.Vector3().crossVectors(UP,rt);
    const ax=UP.clone().addScaledVector(rt,Math.tan(TL[0]*D)).addScaledVector(fw,Math.tan(TL[1]*D)).normalize();
    W.bellLocal=ax.applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()).invert())}
  W.rest=[];o.traverse(b=>{if(b.isBone&&/^(L|R)_(Clavicle|Upperarm|Forearm|Hand)$|^L_(Thumb|Index|Mid|Ring|Pinky)\d$/.test(b.name))W.rest.push([b,b.quaternion.clone()])});
  const pinky=n===3?['L_Pinky1','L_Pinky2','L_Pinky3'].map(k=>BONE[k]).filter(Boolean):[];
  tk.add(o);root.updateMatrixWorld(true);
  const HOME=V(0,0,0),FOE=V(3.2,0,0),FOES=[{pos:()=>FOE.clone()}],ws={kick:true,hold:true,arms:true};
  let busy=false,act=null,cur=null,curName='idle',aimT=null,onDone=null,sup=0;
  const qh=new THREE.Quaternion(),tmpA=V(),tmpB=V();
  let headFwd=V(1,0,0).applyQuaternion(BONE.Head.getWorldQuaternion(qh).invert()),hipFwd=V(1,0,0).applyQuaternion(BONE.Hip.getWorldQuaternion(qh).invert());
  // the hips only go up and down: the battle moves him across the field itself
  const hip=BONE.Hip,q0=hip.parent.getWorldQuaternion(new THREE.Quaternion()),qi=q0.clone().invert(),mx=new THREE.AnimationMixer(o),A={};
  for(const c0 of F0.clips){const c=c0.clone();for(const t of c.tracks)if(t.name==='Hip.position'){const v=t.values=t.values.slice(),b=[v[0],v[1],v[2]],d=V();
      for(let i=0;i<v.length;i+=3){d.set(v[i]-b[0],v[i+1]-b[1],v[i+2]-b[2]).applyQuaternion(q0);d.x=d.z=0;d.applyQuaternion(qi);v[i]=b[0]+d.x;v[i+1]=b[1]+d.y;v[i+2]=b[2]+d.z}}
    A[c.name]=mx.clipAction(c)}
  A.idle.timeScale=.6;
  const wp=b=>()=>{b.updateMatrixWorld(true);return b.getWorldPosition(new THREE.Vector3())};
  // ---------- turning bones ----------
  const kicks=[],kick=p=>kicks.push({t:0,p}),qa=new THREE.Quaternion(),qp=new THREE.Quaternion(),bv=V();
  function addRot(bone,axis,ang){if(!bone||!ang)return;bone.parent.getWorldQuaternion(qp);qa.setFromAxisAngle(axis,ang);const qpi=qp.clone().invert();bone.quaternion.premultiply(qpi.multiply(qa).multiply(qp))}
  function applyKick(dt){let k=0;for(const K of kicks){K.t+=dt;const x=K.t;k+=K.p*(x<.04?x/.04:Math.exp(-(x-.04)/.13))}
    for(let i=kicks.length-1;i>=0;i--)if(kicks[i].t>1)kicks.splice(i,1);
    if(!ws.kick||k<=0)return;
    // chime faces +X; his left-right axis is Z: turning about +Z tips a forward-pointing arm up and leans the back backward
    const ax=V(0,0,1);addRot(BONE.Spine01,ax,.16*k);addRot(BONE.Spine02,ax,.14*k);const ak=k*(1-.9*sup);addRot(BONE.R_Clavicle,ax,.12*ak);addRot(BONE.R_Upperarm,ax,.42*ak);addRot(BONE.R_Forearm,ax,.22*ak);addRot(BONE.Spine02,ax,.12*k*sup);addRot(BONE.Head,ax,-.1*k);
    tk.position.x=HOME.x-.03*k}
  function pointBone(b,childPos,target,w){b.updateMatrixWorld(true);b.getWorldPosition(bv);const x=childPos().sub(bv),c=target.clone().sub(bv);
    if(x.lengthSq()<1e-8||c.lengthSq()<1e-8)return;x.normalize();c.normalize();const ang=Math.acos(THREE.MathUtils.clamp(x.dot(c),-1,1));if(ang<1e-3)return;
    addRot(b,new THREE.Vector3().crossVectors(x,c).normalize(),ang*w)}
  function fwdV(){return V(1,0,0).applyAxisAngle(UP,tk.rotation.y-Math.PI/2)}
  function bellDirW(){const h=BONE.R_Hand;return W.bellLocal?W.bellLocal.clone().applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())):UP.clone()}
  function bellPos(){if(!BONE.R_Hand)return tk.position.clone().add(V(.3,.8,0));BONE.R_Hand.getWorldPosition(tmpB);return tmpB.clone().addScaledVector(bellDirW(),.16*tk.scale.y)}
  // ---------- feet on the floor ----------
  let footRef=0;const fv=new THREE.Vector3();
  function footMin(){let m=1e9;for(const n of['L_Foot','R_Foot','L_ToeBase','R_ToeBase']){const b=BONE[n];if(b){b.getWorldPosition(fv);m=Math.min(m,fv.y)}}return m}
  function settle(o){tk.updateMatrixWorld(true);o.traverse(c=>{if(c.isSkinnedMesh)c.skeleton.update()});const bx=new THREE.Box3().setFromObject(o,true);tk.position.y-=bx.min.y;tk.updateMatrixWorld(true);footRef=footMin()}
  const FL={L:{lock:null,w:0,step:0,from:null},R:{lock:null,w:0,step:0,from:null}},_sv=new THREE.Vector3();
  function soleMin(sd){const m=W.mesh,ids=W.sole&&W.sole[sd];if(!ids||!ids.length)return null;let mn=1e9;for(const k of ids){m.getVertexPosition(k,_sv);_sv.applyMatrix4(m.matrixWorld);if(_sv.y<mn)mn=_sv.y}return mn}
  function legIK(sd,target,wt){const T=BONE[sd+'_Thigh'],C=BONE[sd+'_Calf'],F=BONE[sd+'_Foot'];if(!T||!C||!F||wt<.001)return;
    const fq=F.getWorldQuaternion(new THREE.Quaternion());const sh=wp(T)(),la=sh.distanceTo(wp(C)()),lb=wp(C)().distanceTo(wp(F)());
    const d=target.clone().sub(sh),dl=Math.min(d.length(),(la+lb)*.995),dn=d.clone().normalize();
    const ca=THREE.MathUtils.clamp((la*la+dl*dl-lb*lb)/(2*la*dl),-1,1),along=la*ca,off=Math.sqrt(Math.max(0,la*la-along*along));
    // knee points the way it already points in the animation (so it never flips backwards)
    const kn=wp(C)().sub(sh);kn.addScaledVector(dn,-kn.dot(dn));if(kn.lengthSq()<1e-6)kn.copy(fwdV());kn.normalize();
    const E=sh.clone().addScaledVector(dn,along).addScaledVector(kn,off);
    for(let i=0;i<2;i++){pointBone(T,wp(C),E,wt);pointBone(C,wp(F),target,wt)}
    // the foot keeps the angle it had in the animation
    const pq=F.parent.getWorldQuaternion(new THREE.Quaternion()).invert();F.quaternion.slerp(pq.multiply(fq),wt)}
  function plantFeet(dt){if(!W.mesh)return;tk.updateMatrixWorld(true);
    const down=cur===A.down;
    // 1) floor contact from the real sole points
    const sl=soleMin('L'),sr=soleMin('R');if(sl===null||sr===null){const m=footMin();if(m<1e8&&!down)tk.position.y+=footRef-m;return}
    if(!down){tk.position.y-=Math.min(sl,sr);tk.updateMatrixWorld(true)}
    else{// falling in Defeat: rest whatever part of him is lowest (knees, shell, back) on the floor, easing down
      const m=W.mesh,n=m.geometry.attributes.position.count;let mn=1e9;for(let k=0;k<n;k+=37){m.getVertexPosition(k,_sv);_sv.applyMatrix4(m.matrixWorld);if(_sv.y<mn)mn=_sv.y}
      tk.position.y-=mn*Math.min(1,dt*12);tk.updateMatrixWorld(true)}
    // 2) foot locks
    for(const sd of['L','R']){const st=FL[sd],F=BONE[sd+'_Foot'];if(!F)continue;const h=(sd==='L'?sl:sr)-Math.min(sl,sr);const fp=wp(F)();
      const onGround=!down&&h<.035;
      if(onGround&&!st.lock&&st.step<=0){st.lock=fp.clone()}
      if(!onGround&&st.step<=0){st.lock=null}
      st.w+=((st.lock?1:0)-st.w)*Math.min(1,dt*10);
      if(st.lock){// too far from where the animation wants the foot: take a short step there
        const dx=Math.hypot(fp.x-st.lock.x,fp.z-st.lock.z);if(st.step<=0&&dx>.14){st.step=.16;st.from=st.lock.clone()}}
      let tgt=null;
      if(st.step>0){st.step-=dt;const u=1-Math.max(0,st.step)/.16,e=u*u*(3-2*u);tgt=st.from.clone().lerp(fp,e);tgt.y=fp.y+Math.sin(Math.PI*u)*.05;if(st.step<=0)st.lock=fp.clone()}
      else if(st.lock){tgt=V(st.lock.x,fp.y,st.lock.z)}
      if(tgt)legIK(sd,tgt,st.w)}
    // settle again after the legs moved
    tk.updateMatrixWorld(true);if(!down){const a=soleMin('L'),b=soleMin('R');tk.position.y-=Math.min(a,b)}}
  // ---------- facing the enemy ----------
  let aimYaw=0;
  function aim(dt){if(!BONE.R_Hand)return;
    // aim only until just after the last shot; then ease back to straight ahead
    const want=false;
    if(want){BONE.R_Forearm.getWorldPosition(tmpA);BONE.R_Hand.getWorldPosition(tmpB);const d=tmpB.clone().sub(tmpA);
      if(Math.abs(d.y)<d.length()*.6){const to=aimT.clone().sub(tmpB);const err=Math.atan2(-to.z,to.x)-Math.atan2(-d.z,d.x);const e=Math.atan2(Math.sin(err),Math.cos(err));aimYaw+=e*Math.min(1,dt*6)}}
    else aimYaw*=Math.max(0,1-dt*4);
    aimYaw=THREE.MathUtils.clamp(aimYaw,-.7,.7);tk.rotation.y=Math.PI/2+aimYaw;
    // hips: cancel any turning that is baked into the move, so he keeps facing his target line
    const Hb=BONE.Hip;if(Hb&&cur!==A.down){Hb.updateMatrixWorld(true);Hb.getWorldQuaternion(qh);if(!hipFwd)hipFwd=V(1,0,0).applyQuaternion(qh.clone().invert());
      const hf=hipFwd.clone().applyQuaternion(qh),face=Math.PI/2+aimYaw-Math.PI/2;const err=0-(Math.atan2(-hf.z,hf.x)-face);const e=Math.atan2(Math.sin(err),Math.cos(err));addRot(Hb,UP,e)}
    // head: look straight at the enemy (their head height), turning and lifting the head; the chest helps lift
    const H=BONE.Head;if(!H||cur===A.down)return;
    const tgt=(aimT&&act)?aimT.clone().setY(1.15):FOES[0].pos().add(V(0,1.15,0));
    for(let pass=0;pass<2;pass++){H.updateMatrixWorld(true);H.getWorldQuaternion(qh);const f=headFwd.clone().applyQuaternion(qh);H.getWorldPosition(tmpA);const to=tgt.clone().sub(tmpA);
      // turn
      let e=Math.atan2(-to.z,to.x)-Math.atan2(-f.z,f.x);e=Math.atan2(Math.sin(e),Math.cos(e));e=THREE.MathUtils.clamp(e,-.87,.87);addRot(H,UP,e*(pass?1:.9));
      // lift (positive = look up)
      const fh=Math.hypot(f.x,f.z),th=Math.hypot(to.x,to.z);let p=Math.atan2(to.y,th)-Math.atan2(f.y,fh);p=THREE.MathUtils.clamp(p,-.6,.7);
      const right=V(Math.cos(Math.atan2(-to.z,to.x)+Math.PI/2)*0,0,0);const fwdH=V(to.x,0,to.z).normalize(),ax=new THREE.Vector3().crossVectors(fwdH,UP).normalize();
      if(pass===0&&BONE.Spine02)addRot(BONE.Spine02,ax,p*.3);addRot(H,ax,p*(pass?1:.6))}}
  // ---------- arms: from the art pose, placed by a few key poses in each skill ----------
  let holdW=1;
  function holdPose(dt){if(!W.rest)return;const skillArms=busy&&(act==='sound'||act==='shards'||act==='burst')&&ws.arms,hitArms=busy&&(cur===A.hit||cur===A.down)&&ws.arms;const want=(skillArms||hitArms)?1:(!busy&&ws.hold)?.88:(busy?0:.88);holdW+=(want-holdW)*Math.min(1,dt*6);if(holdW<.002)return;
    for(const[b,q]of W.rest)b.quaternion.slerp(q,holdW)}
  // how he holds the bell while he stands: elbow bent, fist in front of his right shoulder, the bell straight up
  // (the fist's own bell direction is a little off on each stage: forward, to his right)
  let standW=1;const STAND=[0,[-.4,-.38],[-.75,-.3],[.05,0]];
  function standGoal(){const S=BONE.R_Upperarm,E=BONE.R_Forearm,H=BONE.R_Hand,sh=wp(S)(),L=sh.distanceTo(wp(E)())+wp(E)().distanceTo(wp(H)()),f=fwdV(),r=sh.clone().sub(wp(BONE.L_Upperarm)());r.y=0;r.normalize();
    return{p:sh.addScaledVector(f,.55*L).addScaledVector(r,.3*L).addScaledVector(UP,-.22*L),b:UP.clone().addScaledVector(f,STAND[n][0]).addScaledVector(r,STAND[n][1]).normalize()}}
  function armStand(dt){if(!ws.arms||!BONE.R_Hand)return;standW+=((busy?0:1)-standW)*Math.min(1,dt*7);if((busy&&AK[act])||standW<.01)return;
    const g=standGoal(),w=ss(standW);solveArm(wp(BONE.R_Hand)().lerp(g.p,w),bellDirW().lerp(g.b,w).normalize(),1.6)}
  const AK={sound:[[0,'rest'],[.55,'wind'],[1.12,'wind'],[1.35,'aim'],[1.95,'aim'],[2.7,'rest']],
    shards:[[0,'rest'],[.75,'raise'],[1.08,'raise'],[1.25,'aim'],[1.45,'raise'],[1.58,'raise'],[1.75,'aim'],[2.2,'aim'],[2.85,'rest']],
    burst:[[0,'rest'],[.85,'gather'],[1.72,'gather'],[2.0,'up'],[2.6,'up'],[3.35,'rest']]};
  const ss=x=>x*x*(3-2*x),MAXWRIST=1.05;
  function armSkill(dt){if(!ws.arms||!busy||!AK[act]||!cur)return;const S=BONE.R_Upperarm,E=BONE.R_Forearm,H=BONE.R_Hand,HD=BONE.Head;if(!S||!E||!H||!HD)return;
    const t=cur.time,K=AK[act];let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const k0=K[i],k1=K[i+1];const u=ss(THREE.MathUtils.clamp((t-k0[0])/Math.max(1e-3,k1[0]-k0[0]),0,1));
    const sh=wp(S)(),la=sh.distanceTo(wp(E)()),lb=wp(E)().distanceTo(wp(H)()),L=la+lb;
    const f=fwdV(),lsh=wp(BONE.L_Upperarm)(),r=sh.clone().sub(lsh);r.y=0;r.normalize();const tgt=FOES[0].pos().add(V(0,.85,0));
    const art={p:wp(H)(),b:bellDirW()},rest=standGoal();
    const tilt=(b,fw,up)=>b.clone().addScaledVector(f,fw).addScaledVector(UP,up).normalize();
    const pose=n=>{switch(n){case'rest':return rest;
      case'wind':return{p:art.p.clone().addScaledVector(f,-.22*L).addScaledVector(UP,.16*L).addScaledVector(r,.06*L),b:tilt(art.b,-.45,.1)};
      case'raise':return{p:art.p.clone().addScaledVector(UP,.1*L).addScaledVector(r,.08*L),b:tilt(art.b,.25,.2)};
      case'up':return{p:art.p.clone().addScaledVector(UP,.14*L).addScaledVector(r,.14*L),b:UP.clone()};
      case'gather':return{p:sh.clone().addScaledVector(f,.58*L).addScaledVector(r,.12*L).addScaledVector(UP,-.36*L),b:tilt(UP,.15,0)};
      case'aim':{const d=tgt.clone().sub(sh).normalize();const p=sh.clone().addScaledVector(d,.95*L);return{p,b:tgt.clone().sub(p).normalize()}}}};
    const A0=pose(k0[1]),A1=pose(k1[1]);const goal=A0.p.clone().lerp(A1.p,u),bw=A0.b.clone().lerp(A1.b,u).normalize();
    const a0=k0[1]==='aim',a1=k1[1]==='aim';if(!a0&&!a1){solveArm(goal,bw,MAXWRIST);return}
    // AIM: take the forearm and fist exactly as they are in the art and turn them together, as one solid piece, until the bell's mouth
    // points at the enemy. The wrist keeps its art angle (no bending, no wringing), so it works for every stage's grip. The elbow is
    // then placed where the upper arm reaches, and the hand sits out in front toward the enemy.
    const F=E,restFq=F.getWorldQuaternion(new THREE.Quaternion()),restHw=H.getWorldQuaternion(new THREE.Quaternion()),restHq=H.quaternion.clone(),restB=bellDirW();
    const dirFw=wp(H)().sub(wp(F)()).normalize(),axF=dirFw.clone().applyQuaternion(restFq.clone().invert());
    const ta=FOES[0].pos();ta.y=Math.max(.85,sh.y);const dE=ta.clone().sub(sh).normalize();
    const q=new THREE.Quaternion().setFromUnitVectors(restB,dE),Fa=q.clone().multiply(restFq),dA=axF.clone().applyQuaternion(Fa);
    const ud=dE.clone();ud.y*=.5;ud.normalize();const c=ud.dot(dA),disc=lb*lb*c*c-lb*lb+la*la;let tt=disc>0?lb*c+Math.sqrt(disc):L*.9;tt=Math.min(tt,L*.98);
    const aimP=sh.clone().addScaledVector(ud,tt);
    const Ha=q.clone().multiply(restHw);let Fx=Fa,Hx=Ha,pX=aimP;if(!(a0&&a1)){const o=a0?A1:A0;solveArm(o.p.clone(),o.b,MAXWRIST);Fx=F.getWorldQuaternion(new THREE.Quaternion());Hx=H.getWorldQuaternion(new THREE.Quaternion());pX=wp(H)()}
    const w=a0&&a1?1:a1?u:1-u;const Fq=Fx.clone().slerp(Fa,w),Hw=Hx.clone().slerp(Ha,w),g=pX.clone().lerp(aimP,w);
    const dF=axF.clone().applyQuaternion(Fq);let el=g.clone().addScaledVector(dF,-lb);el=sh.clone().add(el.sub(sh).normalize().multiplyScalar(la));
    // keep the elbow out of his face: out to his side, no higher than just above the shoulder, and outside the helm's reach.
    // The forearm and bell stay as they are, so moving the elbow just slides the fist outward; the bell keeps pointing at the enemy.
    {const hc=wp(HD)(),R0=W.helm?W.helm.r*(hc.distanceTo(wp(BONE.Hip)())/W.helm.ref)*1.05:.3*L;
     for(let it=0;it<4;it++){const o=el.clone().sub(sh).dot(r);if(o<.45*la)el.addScaledVector(r,.45*la-o);if(el.y>sh.y+.08*la)el.y=sh.y+.08*la;
       const v=el.clone().sub(hc);v.y=0;const dl2=v.length();if(dl2<R0&&dl2>1e-4)el.addScaledVector(v.divideScalar(dl2),R0-dl2);el=sh.clone().add(el.sub(sh).normalize().multiplyScalar(la))}}
    for(let j=0;j<2;j++){S.parent.updateMatrixWorld(true);pointBone(S,wp(F),el,1);S.updateMatrixWorld(true)}
    F.parent.updateMatrixWorld(true);F.quaternion.copy(F.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(Fq));F.updateMatrixWorld(true);
    // the fist is set by its world turn (not relative to its parent), so any twist bone between forearm and hand cannot throw the bell off
    H.parent.updateMatrixWorld(true);H.quaternion.copy(H.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(Hw));H.updateMatrixWorld(true);
    // last touch: aim from where the bell actually ended up (the elbow rule can slide the fist outward), so the mouth points right at the enemy
    {const bp=bellPos(),want=ta.clone().sub(bp).normalize(),bd=bellDirW(),an=Math.acos(THREE.MathUtils.clamp(bd.dot(want),-1,1));if(an>1e-3)addRot(H,new THREE.Vector3().crossVectors(bd,want).normalize(),Math.min(an,.5)*w);H.updateMatrixWorld(true)}}
  function helmPush(goal,bw,L){if(!W.helm||!BONE.Head)return 0;const hc=wp(BONE.Head)(),sc=hc.distanceTo(wp(BONE.Hip)())/W.helm.ref,R0=W.helm.r*sc*1.12,brim=hc.y+W.helm.brim*sc,band=.12*L,bl=.3*L;
    const r=wp(BONE.R_Upperarm)().sub(wp(BONE.L_Upperarm)());r.y=0;r.normalize();let tot=0;
    for(let it=0;it<3;it++)for(const P of(bw?[goal.clone(),goal.clone().addScaledVector(bw,bl)]:[goal.clone()])){const w=ss(THREE.MathUtils.clamp((P.y-(brim-band))/band,0,1));if(w<=0)continue;
      const v=P.clone().sub(hc);v.y=0;const dlen=v.length();if(dlen>=R0)continue;const dir=dlen>1e-4?v.divideScalar(dlen):r;const m=(R0-dlen)*w;goal.addScaledVector(dir,m);tot+=m}
    return tot}
  function solveArm(goal,bw,cap){const S=BONE.R_Upperarm,E=BONE.R_Forearm,H=BONE.R_Hand;
    const sh=wp(S)(),la=sh.distanceTo(wp(E)()),lb=wp(E)().distanceTo(wp(H)()),L=la+lb;helmPush(goal,bw,L);
    const f=fwdV(),r=sh.clone().sub(wp(BONE.L_Upperarm)());r.y=0;r.normalize();
    const d=goal.clone().sub(sh),dl=Math.min(d.length(),L*.985),dn=d.clone().normalize();
    const ca=THREE.MathUtils.clamp((la*la+dl*dl-lb*lb)/(2*la*dl),-1,1),along=la*ca,off=Math.sqrt(Math.max(0,la*la-along*along));
    const pole=r.clone().addScaledVector(UP,-.75).addScaledVector(f,-.2);pole.addScaledVector(dn,-pole.dot(dn)).normalize();
    const el=sh.clone().addScaledVector(dn,along).addScaledVector(pole,off),gl=sh.clone().addScaledVector(dn,dl);
    for(let j=0;j<2;j++){S.parent.updateMatrixWorld(true);pointBone(S,wp(E),el,1);S.updateMatrixWorld(true);pointBone(E,wp(H),gl,1);E.updateMatrixWorld(true)}
    if(!bw)return;H.updateMatrixWorld(true);const bd=bellDirW(),ang=Math.acos(THREE.MathUtils.clamp(bd.dot(bw),-1,1));
    if(ang>1e-3)addRot(H,new THREE.Vector3().crossVectors(bd,bw).normalize(),Math.min(ang,cap))}
  function guardHit(dt){const on=busy&&(cur===A.hit||cur===A.down)&&ws.arms&&W.rest;if(!on)return;
    const H=BONE.R_Hand;if(!H)return;const goal=wp(H)(),bw=bellDirW();const L=wp(BONE.R_Upperarm)().distanceTo(wp(BONE.R_Forearm)())*2;
    const g2=goal.clone();if(helmPush(g2,bw,L)>1e-4)solveArm(g2,null,0)}
  function burstFist(){if(!(busy&&act==='burst'&&cur&&ws.arms))return;const S=BONE.L_Upperarm,E=BONE.L_Forearm,H=BONE.L_Hand,C=BONE.L_Calf,T=BONE.L_Thigh;if(!S||!E||!H||!C||!T)return;
    const t=cur.time,w=t<.3?0:t<.85?ss((t-.3)/.55):t<2.8?1:t<3.35?1-ss((t-2.8)/.55):0;if(w<=0)return;
    const sh=wp(S)(),la=sh.distanceTo(wp(E)()),lb=wp(E)().distanceTo(wp(H)()),L=la+lb,kn=wp(C)(),thl=wp(T)().distanceTo(kn),f=fwdV();
    const out=sh.clone().sub(wp(BONE.R_Upperarm)());out.y=0;out.normalize();
    const goal=kn.clone().addScaledVector(UP,thl*.95).addScaledVector(out,.28*L).addScaledVector(f,.18*L);goal.lerp(wp(H)(),1-w);
    const d=goal.clone().sub(sh),dl=Math.min(d.length(),L*.985),dn=d.clone().normalize();
    const ca=THREE.MathUtils.clamp((la*la+dl*dl-lb*lb)/(2*la*dl),-1,1),along=la*ca,off=Math.sqrt(Math.max(0,la*la-along*along));
    const pole=out.clone().addScaledVector(f,-.5).addScaledVector(UP,-.2);pole.addScaledVector(dn,-pole.dot(dn)).normalize();
    const el=sh.clone().addScaledVector(dn,along).addScaledVector(pole,off),gl=sh.clone().addScaledVector(dn,dl);
    for(let j=0;j<2;j++){S.parent.updateMatrixWorld(true);pointBone(S,wp(E),el,1);S.updateMatrixWorld(true);pointBone(E,wp(H),gl,1);E.updateMatrixWorld(true)}}
  let lgA=0;const segD=(p,a,b)=>{const ab=b.clone().sub(a),t=THREE.MathUtils.clamp(p.clone().sub(a).dot(ab)/ab.lengthSq(),0,1);return p.distanceTo(a.addScaledVector(ab,t))};
  function legGuard(dt){const U=BONE.L_Upperarm,H=BONE.L_Hand,T=BONE.L_Thigh,C=BONE.L_Calf,F=BONE.L_Foot;if(!U||!H||!T||!C||!F)return;
    const th=wp(T)(),kn=wp(C)(),ft=wp(F)(),rad=th.distanceTo(kn)*.9;const out=wp(BONE.L_Upperarm)().sub(wp(BONE.R_Upperarm)());out.y=0;out.normalize();
    const axis=new THREE.Vector3().crossVectors(UP,out).normalize();// rotating about this lifts the arm out to his left side
    const FA=BONE.L_Forearm;const near=()=>{U.updateMatrixWorld(true);const h=wp(H)(),fa=FA?wp(FA)():h.clone(),k=h.clone().addScaledVector(h.clone().sub(fa),.45);// wrist and knuckles
      return Math.min(segD(h,th.clone(),kn.clone()),segD(h,kn.clone(),ft.clone()),segD(k,th.clone(),kn.clone()),segD(k,kn.clone(),ft.clone()))<rad};
    let a=lgA;if(a>0){addRot(U,axis,-a)}let it=0;while(near()&&it++<16){addRot(U,axis,-.04);a+=.04}if(it===0)a=Math.max(0,a-dt*.8);lgA=Math.min(a,1)}
  function start(name,fade){const M=CHIME[name],a=A[M?M.clip:name];if(!a)return;a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name;busy=!!M;act=['slash','bolt','ward'].includes(name)?M.clip:null;aimT=act?FOE.clone().setY(.85):null;kicked=false}
  let kicked=false;
  const api={root,stage,mixer:mx,hand:BONE.R_Hand,
    play(name,{fade=.18,then='idle',done}={}){onDone=CHIME[name]?()=>{done&&done();if(then)api.play(then)}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // aim() already turns his head to the enemy
    weaponPos(v=V()){return v.copy(bellPos())},
    update(dt){mx.update(dt);pinky.forEach(b=>b.scale.setScalar(.02));const M=CHIME[curName];
      if(M&&M.beat&&!kicked&&cur.time>=M.beat){kicked=true;kick(.45)}
      aim(dt);applyKick(dt);holdPose(dt);plantFeet(dt);tk.updateMatrixWorld(true);armStand(dt);armSkill(dt);burstFist();guardHit(dt);legGuard(dt);
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);settle(o);
  return api}
