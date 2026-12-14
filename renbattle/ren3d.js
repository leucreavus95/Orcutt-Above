// Ren (the fire fox) as a 3D model: one file per evolution stage, each with the clips
// walk, run, idle, slash, bolt, ward, hit, down — plus a flame blade in his right hand
// (the 3D models came out without the dagger his paintings carry).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';

const BASE=new URL('..',import.meta.url).href;
const cache={};
export function loadRenFile(stage){return cache[stage]||(cache[stage]=new GLTFLoader().loadAsync(BASE+'models/ren-'+stage+'.glb'))}

// the part of each clip that is used (the ward clip is long; its first 2.6 s is the move)
export const CLIP_USE={idle:[0,1.7],slash:[0,1.53],bolt:[0,2.7],ward:[0,2.6],hit:[0,1.67],down:[0,2.53],walk:[0,1.07],run:[0,.67]};
// when in each move the hit lands / the bolt leaves the hand / the ward goes up (share of the clip)
export const CLIP_BEAT={slash:.42,bolt:.55,ward:.5};

function bladeTexture(stage){
  const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');
  const core=['#fff3c4','#fff7d6','#ffffff'][stage-1],mid=['#ffb347','#ffa13a','#ffd25a'][stage-1],edge=['#e0461c','#ff5a1f','#ff7a1a'][stage-1];
  const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.18,edge);g.addColorStop(.38,mid);g.addColorStop(.5,core);g.addColorStop(.62,mid);g.addColorStop(.82,edge);g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(32,0);x.quadraticCurveTo(60,60,46,256);x.lineTo(18,256);x.quadraticCurveTo(4,60,32,0);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}

// Ren's dagger: a Meshy model made from her painting (models/ren-dagger.glb, tip along +y, handle at -y).
// The grip (middle of the handle) sits in her fist; later stages make it a little bigger and hotter.
const DAGGER_GRIP=-.30,DAGGER_TIP=.476;   // in the model's own units
async function makeBlade(stage){
  const gl=await loadRenFile('dagger');const inner=gl.scene.clone(true);
  const mats=[];inner.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=true;mats.push(o.material);
    o.material.emissive=new THREE.Color('#ff6a1a');o.material.emissiveIntensity=0}});
  const k=[.5,.56,.62][stage-1]/(DAGGER_TIP-(-.476));inner.scale.setScalar(k);inner.position.y=-DAGGER_GRIP*k;
  const grp=new THREE.Group();grp.add(inner);
  grp.userData={mats,base:[0,.06,.16][stage-1],len:(DAGGER_TIP-DAGGER_GRIP)*k};
  for(const m of mats)m.emissiveIntensity=grp.userData.base;return grp}

// The fist, measured from the vertices the hand bone drives (in the hand bone's own space, +y = from the
// wrist toward the knuckles): its centre is the middle of the curled-finger part, and the handle runs along
// the fist's widest direction across the hand (the line of the knuckles), like a real grip.
function fistShape(root,hand){const pts=[],v=new THREE.Vector3();
  root.traverse(o=>{if(!o.isSkinnedMesh)return;const bi=o.skeleton.bones.indexOf(hand);if(bi<0)return;
    const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;
    for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.6){
      pts.push(v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[bi]).clone());break}});
  if(pts.length<20)return null;
  // drop stray far vertices (cuffs, armour), then keep the fingers' part of the hand
  pts.sort((a,b)=>a.lengthSq()-b.lengthSq());const near=pts.slice(0,Math.ceil(pts.length*.85));
  const ys=near.map(p=>p.y).sort((a,b)=>a-b),lo=ys[Math.floor(ys.length*.35)],hi=ys[Math.floor(ys.length*.97)];
  const f=near.filter(p=>p.y>=lo&&p.y<=hi),c=new THREE.Vector3();for(const p of f)c.add(p);c.divideScalar(f.length);
  // widest direction in the plane across the hand (x/z): 2x2 principal axis
  let xx=0,zz=0,xz=0;for(const p of f){const dx=p.x-c.x,dz=p.z-c.z;xx+=dx*dx;zz+=dz*dz;xz+=dx*dz}
  const ang=.5*Math.atan2(2*xz,xx-zz);return {centre:c,across:new THREE.Vector3(Math.cos(ang),0,Math.sin(ang))}}

export async function makeRen(stage){
  const gl=await loadRenFile(stage);const root=skelClone(gl.scene);
  let hand=null,fore=null,head=null;root.traverse(o=>{if(o.isBone&&o.name==='Head')head=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='RightHand')hand=o;if(o.isBone&&o.name==='RightForeArm')fore=o});
  // point the blade along the forearm → hand direction, as if held in a fist
  root.updateMatrixWorld(true);
  const blade=await makeBlade(stage);
  if(hand&&fore){const hp=new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld),fp=new THREE.Vector3().setFromMatrixPosition(fore.matrixWorld);
    const dirW=new THREE.Vector3(0,.55,1).normalize(),inv=new THREE.Quaternion().copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
    // the handle runs through the fist along the knuckle line; pick the end that points the way she swings
    const fs=fistShape(root,hand);let dirL=dirW.clone().applyQuaternion(inv);
    if(fs){const a=fs.across.clone();if(a.dot(dirL)<0)a.negate();dirL=a.addScaledVector(new THREE.Vector3(0,1,0),.15).normalize()}
    else dirL.addScaledVector(new THREE.Vector3(0,1,0),-dirL.y*.8).normalize();
    blade.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dirL);
    const s=1/hand.getWorldScale(new THREE.Vector3()).x;blade.scale.setScalar(s);
    blade.position.copy(fs?fs.centre:new THREE.Vector3(0,.055*s,0));hand.add(blade)}
  // the head's "forward" in its own space, taken from the rest pose (the model faces +z)
  const headFwd=head?new THREE.Vector3(0,0,1).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert()):null;
  const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_p=new THREE.Vector3();
  // the scarf: Meshy's rig glues it to the body, so the loose end that flutters in the paintings just
  // hangs in the air. Find it (dark purple cloth, on the upper body, sticking out past the body's
  // outline) and give the loose end a wind-like flutter in the vertex shader.
  const flex=[],uTime={value:0};
  // Off since the rebuild: the scarf is now a short neckerchief (set FLUTTER to true for a champion with loose cloth)
  const FLUTTER=false;
  if(FLUTTER)root.traverse(o=>{if(!o.isSkinnedMesh||!o.material.map)return;const g=o.geometry,uv=g.attributes.uv,N=uv.count,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bones=o.skeleton.bones;
    const upper=new Set(['Spine','Spine01','Spine02','neck','Head','LeftShoulder','RightShoulder'].map(n=>bones.findIndex(b=>b.name===n)).filter(i=>i>=0));
    const im=o.material.map.image,c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(im,0,0,256,256);const d=x.getImageData(0,0,256,256).data;
    const spine=bones.find(b=>b.name==='Spine02')||bones[0],sp=new THREE.Vector3().setFromMatrixPosition(spine.matrixWorld),nk=bones.find(b=>b.name==='neck');const ny=nk?new THREE.Vector3().setFromMatrixPosition(nk.matrixWorld).y:sp.y+.2;
    const a=new Float32Array(N),v=new THREE.Vector3();
    for(let i=0;i<N;i++){let best=-1,bw=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;best=si.getComponent(i,k)}}if(!upper.has(best))continue;
      const px=Math.min(255,uv.getX(i)*256|0),py=Math.min(255,uv.getY(i)*256|0),q=(py*256+px)*4,r=d[q],gg=d[q+1],b=d[q+2];
      if(!(r<120&&gg<70&&b<90&&r>=gg))continue;                       // dark purple cloth
      o.getVertexPosition(i,v);o.localToWorld(v);
      const radial=Math.hypot(v.x-sp.x,v.z-sp.z);if(v.y>ny+.08)continue;  // not the hood/hair
      // cloth hanging behind the back (he faces +z) or sticking out sideways; the lower it hangs, the freer it moves
      const behind=THREE.MathUtils.smoothstep(sp.z-v.z,.02,.12),side=THREE.MathUtils.smoothstep(radial,.18,.4);
      a[i]=Math.max(behind,side)*THREE.MathUtils.smoothstep(ny-v.y,.04,.32)}
    // the scarf's flame-patterned tips aren't purple: grow the selection into nearby cloth behind the back,
    // so the whole scarf moves as one piece instead of tearing at the tips
    {const P=new Float32Array(N*3);for(let i=0;i<N;i++){o.getVertexPosition(i,v);o.localToWorld(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
      for(let pass=0;pass<3;pass++){const sel=[];for(let i=0;i<N;i++)if(a[i]>.05)sel.push(i);
        for(let i=0;i<N;i++){if(a[i]>0)continue;let best=-1,bw=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;best=si.getComponent(i,k)}}if(!upper.has(best))continue;
          if(P[i*3+1]>ny+.08||P[i*3+2]>sp.z)continue;let m=0;for(const j of sel){const dx=P[i*3]-P[j*3],dy=P[i*3+1]-P[j*3+1],dz=P[i*3+2]-P[j*3+2];if(dx*dx+dy*dy+dz*dz<.0016&&a[j]>m)m=a[j]}if(m)a[i]=m*.95}}}
    // spread the weight a little so the cloth moves as one piece
    g.setAttribute('aFlex',new THREE.BufferAttribute(a,1));flex.push(o);
    o.material=o.material.clone();o.material.onBeforeCompile=sh=>{sh.uniforms.uTime=uTime;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFlex;uniform float uTime;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nif(aFlex>0.){float ph=uTime*7.+position.y*9.+position.x*6.;transformed+=vec3(sin(ph*.9)*.25,sin(ph)*.55,cos(ph*1.1)*.35)*aFlex*.15;}')}});
  const mixer=new THREE.AnimationMixer(root),acts={};
  gl.animations.forEach(c=>{const a=mixer.clipAction(c);acts[c.name]=a});
  let cur=null,curName='',t0=0,onDone=null;
  const api={root,blade,hand,mixer,stage,flexMeshes:flex,
    // play a move; loop moves (idle/walk/run) repeat, others play once then go back to idle
    play(name,{fade=.15,then='idle',done}={}){const a=acts[name];if(!a)return;const loop=['idle','walk','run'].includes(name);
      a.reset();a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=!loop;a.play();
      if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name;t0=0;onDone=loop?null:()=>{done&&done();if(then)api.play(then)}},
    get name(){return curName},
    progress(){if(!cur)return 0;const u=CLIP_USE[curName]||[0,cur.getClip().duration];return Math.min(1,cur.time/(u[1]-u[0]))},
    update(dt){uTime.value+=dt;if(head&&api._headAnim)head.quaternion.copy(api._headAnim);mixer.update(dt);if(onDone&&cur){const u=CLIP_USE[curName];if(cur.time>=u[1]-.02){const f=onDone;onDone=null;f()}}
      // the blade flares while slashing
      const u=blade.userData,hot=curName==='slash'&&api.progress()>.25&&api.progress()<.65;for(const m of u.mats)m.emissiveIntensity=u.base+(hot?.35:0)},
    // turn the head toward a point in the world (after the animation has posed him): weight 0..1, limited to 40°
    lookAt(target,weight=.8,dt=1/60){if(!head)return;(api._headAnim||(api._headAnim=new THREE.Quaternion())).copy(head.quaternion);root.updateMatrixWorld(true);
      head.getWorldQuaternion(_q);const cur=_v.copy(headFwd).applyQuaternion(_q).normalize();
      head.getWorldPosition(_p);const want=_v2.copy(target).sub(_p).normalize();
      const corr=_q2.setFromUnitVectors(cur,want);const ang=2*Math.acos(Math.min(1,Math.abs(corr.w)));const lim=Math.min(1,(40*Math.PI/180)/Math.max(ang,1e-4));
      corr.slerp(new THREE.Quaternion(),1-weight*lim);
      const world=corr.multiply(_q);
      // ease the head toward its new direction, so a jump in the animation (like an idle loop
      // restarting) turns into a smooth motion instead of a twitch
      if(!api._hw||window.__noSmooth)api._hw=world.clone();else api._hw.slerp(world,1-Math.exp(-dt*9));
      const pq=head.parent.getWorldQuaternion(new THREE.Quaternion()).invert();head.quaternion.copy(pq.multiply(api._hw.clone()))},
    // where the blade tip is in the world (for effects)
    bladeTip(v=new THREE.Vector3()){blade.updateMatrixWorld(true);return v.set(0,blade.userData.len,0).applyMatrix4(blade.matrixWorld)},
    handPos(v=new THREE.Vector3()){return hand?v.setFromMatrixPosition(hand.matrixWorld):v.set(0,.8,0)}};
  api.play('idle');return api;
}
