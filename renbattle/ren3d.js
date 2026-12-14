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

// a flat, glowing, slightly curved blade, crossed with a second copy so it reads from any angle
function makeBlade(stage){
  const len=[.42,.5,.6][stage-1],w=[.07,.085,.1][stage-1];
  const geo=new THREE.PlaneGeometry(w,len,1,6);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i)/len+.5;p.setX(i,p.getX(i)+Math.sin(y*1.6)*w*.6)}  // gentle curve
  geo.translate(0,len/2,0);
  const mat=new THREE.MeshBasicMaterial({map:bladeTexture(stage),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const g=new THREE.Group(),a=new THREE.Mesh(geo,mat),b=a.clone();b.rotation.y=Math.PI/2;g.add(a,b);
  g.userData={mat,base:[.75,.85,1][stage-1]};mat.opacity=g.userData.base;return g}

export async function makeRen(stage){
  const gl=await loadRenFile(stage);const root=skelClone(gl.scene);
  let hand=null,fore=null,head=null;root.traverse(o=>{if(o.isBone&&o.name==='Head')head=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='RightHand')hand=o;if(o.isBone&&o.name==='RightForeArm')fore=o});
  // point the blade along the forearm → hand direction, as if held in a fist
  root.updateMatrixWorld(true);
  const blade=makeBlade(stage);
  if(hand&&fore){const hp=new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld),fp=new THREE.Vector3().setFromMatrixPosition(fore.matrixWorld);
    const dirW=new THREE.Vector3(0,.55,1).normalize(),inv=new THREE.Quaternion().copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
    const dirL=dirW.clone().applyQuaternion(inv);
    blade.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dirL);
    const s=1/hand.getWorldScale(new THREE.Vector3()).x;blade.scale.setScalar(s);
    blade.position.copy(dirL.clone().multiplyScalar(.04*s));hand.add(blade)}
  // the head's "forward" in its own space, taken from the rest pose (the model faces +z)
  const headFwd=head?new THREE.Vector3(0,0,1).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert()):null;
  const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_p=new THREE.Vector3();
  const mixer=new THREE.AnimationMixer(root),acts={};
  gl.animations.forEach(c=>{const a=mixer.clipAction(c);acts[c.name]=a});
  let cur=null,curName='',t0=0,onDone=null;
  const api={root,blade,hand,mixer,stage,
    // play a move; loop moves (idle/walk/run) repeat, others play once then go back to idle
    play(name,{fade=.15,then='idle',done}={}){const a=acts[name];if(!a)return;const loop=['idle','walk','run'].includes(name);
      a.reset();a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=!loop;a.play();
      if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name;t0=0;onDone=loop?null:()=>{done&&done();if(then)api.play(then)}},
    get name(){return curName},
    progress(){if(!cur)return 0;const u=CLIP_USE[curName]||[0,cur.getClip().duration];return Math.min(1,cur.time/(u[1]-u[0]))},
    update(dt){if(head&&api._headAnim)head.quaternion.copy(api._headAnim);mixer.update(dt);if(onDone&&cur){const u=CLIP_USE[curName];if(cur.time>=u[1]-.02){const f=onDone;onDone=null;f()}}
      // the blade flares while slashing
      const m=blade.userData.mat;m.opacity=blade.userData.base*(curName==='slash'&&api.progress()>.25&&api.progress()<.65?1.35:1)},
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
    bladeTip(v=new THREE.Vector3()){blade.updateMatrixWorld(true);return v.set(0,[.42,.5,.6][stage-1],0).applyMatrix4(blade.children[0].matrixWorld)},
    handPos(v=new THREE.Vector3()){return hand?v.setFromMatrixPosition(hand.matrixWorld):v.set(0,.8,0)}};
  api.play('idle');return api;
}
