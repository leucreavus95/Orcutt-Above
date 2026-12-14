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

// one solid, flattened, gently curved blade with a glowing core: a single shape, so it shows exactly
// one tip from every angle (two crossed cards showed two tips when seen edge-on)
function makeBlade(stage){
  const len=[.42,.5,.6][stage-1],w=[.045,.055,.065][stage-1];
  const core=new THREE.Color(['#fff3c4','#fff7d6','#ffffff'][stage-1]),mid=new THREE.Color(['#ffb347','#ffa13a','#ffd25a'][stage-1]),edge=new THREE.Color(['#e0461c','#ff5a1f','#ff7a1a'][stage-1]),c=new THREE.Color();
  // leaf-shaped outline (half-width along the length), gently curved, one point at the tip
  const N=24,half=t=>w*Math.sin(Math.min(1,t*4+.25)*Math.PI*.5)*Math.pow(1-t,.8),bend=t=>t*t*w*1.2;
  const sh=new THREE.Shape();sh.moveTo(-half(0)+bend(0),0);
  for(let i=1;i<=N;i++){const t=i/N;sh.lineTo(-half(t)+bend(t),t*len)}
  for(let i=N-1;i>=0;i--){const t=i/N;sh.lineTo(half(t)+bend(t),t*len)}
  const th=w*.25,g=new THREE.ExtrudeGeometry(sh,{depth:.001,bevelEnabled:true,bevelThickness:th,bevelSize:w*.15,bevelSegments:2,curveSegments:1});
  g.translate(0,0,-.0005);
  const p=g.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const y=p.getY(i),t=Math.min(1,Math.max(0,y/len)),hw=Math.max(1e-4,half(t)+w*.15);
    const e=Math.min(1,Math.abs(p.getX(i)-bend(t))/hw);
    c.copy(core).lerp(mid,Math.min(1,e*1.4)).lerp(edge,Math.max(0,e-.6)*2.5);c.lerp(core,t*t*.5);col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true});
  const blade=new THREE.Mesh(g,mat);
  const grp=new THREE.Group();grp.add(blade);grp.userData={mat,base:[.9,.95,1][stage-1],len};return grp}

// centre of the fist in the hand bone's own space: the nearest 60% of the vertices the hand bone drives
function fistCentre(root,hand){const pts=[],v=new THREE.Vector3();
  root.traverse(o=>{if(!o.isSkinnedMesh)return;const bi=o.skeleton.bones.indexOf(hand);if(bi<0)return;
    const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;
    for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.6){
      pts.push(v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[bi]).clone());break}});
  if(pts.length<20)return null;pts.sort((a,b)=>a.lengthSq()-b.lengthSq());const keep=pts.slice(0,Math.ceil(pts.length*.6));
  const c=new THREE.Vector3();for(const q of keep)c.add(q);return c.divideScalar(keep.length)}

export async function makeRen(stage){
  const gl=await loadRenFile(stage);const root=skelClone(gl.scene);
  let hand=null,fore=null,head=null;root.traverse(o=>{if(o.isBone&&o.name==='Head')head=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='RightHand')hand=o;if(o.isBone&&o.name==='RightForeArm')fore=o});
  // point the blade along the forearm → hand direction, as if held in a fist
  root.updateMatrixWorld(true);
  const blade=makeBlade(stage);
  if(hand&&fore){const hp=new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld),fp=new THREE.Vector3().setFromMatrixPosition(fore.matrixWorld);
    const dirW=new THREE.Vector3(0,.55,1).normalize(),inv=new THREE.Quaternion().copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
    // a sword gripped in a fist runs across the hand, not along it: remove most of the hand's own long axis
    const dirL=dirW.clone().applyQuaternion(inv);dirL.addScaledVector(new THREE.Vector3(0,1,0),-dirL.y*.8).normalize();
    blade.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dirL);
    const s=1/hand.getWorldScale(new THREE.Vector3()).x;blade.scale.setScalar(s);
    // the blade's base goes through the middle of the fist (the hand bone itself sits at the wrist)
    const fist=fistCentre(root,hand)||new THREE.Vector3(0,.055*s,0);
    blade.position.copy(fist).addScaledVector(dirL,-.03*s);hand.add(blade)}
  // the head's "forward" in its own space, taken from the rest pose (the model faces +z)
  const headFwd=head?new THREE.Vector3(0,0,1).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert()):null;
  const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_p=new THREE.Vector3();
  // the scarf: Meshy's rig glues it to the body, so the loose end that flutters in the paintings just
  // hangs in the air. Find it (dark purple cloth, on the upper body, sticking out past the body's
  // outline) and give the loose end a wind-like flutter in the vertex shader.
  const flex=[],uTime={value:0};
  root.traverse(o=>{if(!o.isSkinnedMesh||!o.material.map)return;const g=o.geometry,uv=g.attributes.uv,N=uv.count,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bones=o.skeleton.bones;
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
      const m=blade.userData.mat;m.color.setScalar(curName==='slash'&&api.progress()>.25&&api.progress()<.65?1.35:1)},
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
    bladeTip(v=new THREE.Vector3()){blade.updateMatrixWorld(true);return v.set(0,blade.userData.len,0).applyMatrix4(blade.children[0].matrixWorld)},
    handPos(v=new THREE.Vector3()){return hand?v.setFromMatrixPosition(hand.matrixWorld):v.set(0,.8,0)}};
  api.play('idle');return api;
}
