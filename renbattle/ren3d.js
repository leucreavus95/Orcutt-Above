// Ren (the fire fox) as a 3D model: one file per evolution stage, each with the clips
// walk, run, idle, slash, bolt, ward, hit, down; her dagger is part of each model, gripped in the right fist
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';

const BASE=new URL('..',import.meta.url).href;
const cache={},lcFiles={};
function loadLC(stage,id){if(typeof location!=='undefined'&&location.search.includes('nolc'))return Promise.resolve(null);const k=id+'-'+stage;return lcFiles[k]||(lcFiles[k]=fetch(BASE+'models/'+k+'.lc.json').then(r=>r.ok?r.json():null).catch(()=>null))}
export function loadRenFile(stage,id='ren'){const k=id+'-'+stage;return cache[k]||(cache[k]=new GLTFLoader().loadAsync(BASE+'models/'+k+'.glb'))}

// the part of each clip that is used (the ward clip is long; its first 2.6 s is the move)
export const CLIP_USE={idle:[0,1.7],slash:[0,1.53],bolt:[0,3.5],ward:[0,2.6],hit:[0,1.67],down:[0,2.23],walk:[0,1.07],run:[0,.67]};
// when in each move the hit lands / the bolt leaves the hand / the ward goes up (share of the clip)
export const CLIP_BEAT={slash:.42,bolt:.58,ward:.5};
// every champion's clip windows [start, end] in seconds, and the moment (share of the window) each skill lands.
// Crag's moves (Meshy 237 Charged Axe Chop, 127 Charged Ground Slam, 255 Angry Ground Stomp) start partway in.
export const CLIPS={ren:{use:CLIP_USE,beat:CLIP_BEAT},
  crag:{use:{idle:[0,11.3],slash:[3.3,5.0],bolt:[0,2.45],ward:[0,1.4],hit:[0,1.67],down:[0,2.23],walk:[0,1.07],run:[0,.67]},
        beat:{slash:.71,bolt:.73,ward:.21},floor:{bolt:[.72,1]},
        // his heavy idle (Meshy 335) stands turned away and looks around: turn him back toward the enemy
        // while it plays, and let his head follow the enemy further than usual
        yaw:{idle:45},look:75},
  // Kai: 239 Crouch Pull and Throw from the wind-up (the start is a long crouch), 238 Axe Spin Attack,
  // 129 Mage Spell Cast (trident raised overhead), 599 Idle 15 (only the stretch with the trident held low, there and back: hefting it onto his shoulder drove it through his arm guard)
  kai:{use:{idle:[0,6],slash:[.3,1.2],bolt:[0,2.5],ward:[.5,2.5],hit:[0,1.67],down:[1.0,3.3],walk:[0,1.07],run:[0,.67]},
       beat:{slash:.6,bolt:.38,ward:.25},
       // his knockdown (190) takes two steps toward the enemy first: start as he falls, on his own spot
       anchor:['down','slash'],rootMove:['slash'],rootPin:true,nudge:{ward:{out:14,fwd:52}},calm:{k:.5,look:.5}},
  // Fern, the grove sprite: 244 idle, 136 two-handed forward push (Root Snare), 130 wide sweeping cast (Seedburst;
  // 137 aimed the lantern into her own cheek),
  // 134 low forward channel (Rejuvenation Bloom), 176 hit, 183 fall backward
  fern:{use:{idle:[0,14],slash:[0,1.4],bolt:[.15,2.1],ward:[.3,3.2],hit:[.3,1.35],down:[0,3.53],walk:[0,1.07],run:[0,.67]},
        beat:{slash:.57,bolt:.67,ward:.4},
        // her big head hangs over her chest: lower her arms a little in the push so the staff passes under her chin
        nudge:{slash:{fwd:52}}},
  // Nyx: 242 Charged Slash (low sweeping cut), 97 Left Slash (sweeps the dagger out, open hand follows),
  // 131 Mage Spell Cast 2 (big swirling cast); 133 and 221 swung her dagger arm through her wings, 250 Idle 11 (dagger held low and forward), 185 slow fall backward (188 drove the dagger into her)
  nyx:{use:{idle:[0,5.55],slash:[0,2.23],bolt:[0,2.25],ward:[0,2.3],hit:[0,1.23],down:[1.5,4.43],walk:[0,1.07],run:[0,.67]},
       beat:{slash:.5,bolt:.55,ward:.54},anchor:['down']},
  // Arlo, the frost knight: idle made from his own upright rest pose with a slow breath (Meshy's 245 stood crouched and leaning), 92 Double Combo Attack (chop down, then the rising
  // slash; its first wind-up and the follow-through after the rising slash swing the sword through his head), 220 Shield Push Left (left palm shove, sword low),
  // 365 Kneel on One Knee and Stand (starts on one knee, sword point down), 177 hit, 188 fall (staggers forward:
  // pinned to his spot). Rejected: 99, 241, 202, 199, 128 (sword overhead or through the head), 140/143 (block poses
  // with the sword in his face), 147 (left fist on his face), 182 (backflip)
  arlo:{use:{idle:[0,3.4],slash:[.56,1.4],bolt:[0,1.95],ward:[0,2.15],hit:[0,1.4],down:[.2,3.53],walk:[0,1.07],run:[0,.67]},
        beat:{slash:.13,slash2:.76,bolt:.318,ward:.256},clampEnd:['slash'],anchor:['slash','down','ward','bolt'],rootMove:['down','slash'],rootPin:true},
  // Digby, the mole digger: 246 Idle 6, 260 Push Forward and Stop played 2.5x fast (Shovel Jab: a quick two-handed lunge
  // and pull-back; 262's crouch-then-strike looked goofy), 280 Crouch Pick Throw Forward (Dirt-Clod Toss: the shovel
  // scrapes the floor as he scoops, then an overhand throw; cut before the follow-through that hits his head), 256 Angry Ground Stomp 1 (Burrow Burst), 172 Electrocution Reaction (hit: arms out), 181 Electrocuted Fall
  // (pinned: it falls forward). His short arms and big low muzzle put hands at chest height right on his face: rejected
  // 241, 202, 199, 239, 104, 259, 214, 192 (shovel through the head) and 174, 171 (hand on face), 184
  digby:{use:{idle:[0,7.4],slash:[1.3,2.3],bolt:[.4,2.55],ward:[0,1.15],hit:[0,1.2],down:[3.3,5.35],walk:[0,1.07],run:[0,.67]},
         beat:{slash:.15,bolt:.88,scoop:.23,ward:.37},speed:{slash:1.5},upright:{slash:.75},charge:{from:'slash',t:1.45,strike:true},clampEnd:['hit','ward','down','bolt','slash'],floorTol:.08,floorSmooth:3,flinch:{dur:.65,back:30,head:24,arms:30},anchor:['slash','down'],rootMove:['slash','down'],rootPin:true,
         // the stomp raises the shovel arm to his cheek: lower it a little. His fall ends face down and the shovel
         // creeps against his face as he settles: the defeat stops (and holds) just before that
         nudge:{ward:{side:'R',out:-25},slash:{fwd:50},charge:{fwd:70},idle:{side:'R',out:12},bolt:{side:'R',fwd:45,near:[.22,.42]}}}};

export async function makeRen(stage,id='ren'){
  const USE=CLIPS[id].use;
  const CLAMPEND=(CLIPS[id]&&CLIPS[id].clampEnd)||[];
  // CLIPS.<id>.speed={move:x}: play that move x times faster (Digby's jab is Meshy's slow two-handed push, sped up)
  const SPEED=(CLIPS[id]&&CLIPS[id].speed)||{};
  const gl=await loadRenFile(stage,id);const root=skelClone(gl.scene);
  const CALM=(CLIPS[id]&&CLIPS[id].calm)||null,calmB=[];if(CALM)root.traverse(o=>{if(o.isBone&&(o.name==='Head'||o.name==='neck'))calmB.push([o,o.quaternion.clone()])});
  let hand=null,fore=null,head=null;root.traverse(o=>{if(o.isBone&&o.name==='Head')head=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='RightHand')hand=o;if(o.isBone&&o.name==='RightForeArm')fore=o});
  // the dagger is part of the Meshy model itself (built gripped in her fist). Find its tip once: the
  // vertex driven by the right hand that lies farthest from the hand bone.
  const blade=new THREE.Group();let tipMesh=null,tipIdx=-1,buttIdx=-1,api_rigid=0,api_dbg=null;const wIdx=[];
  if(hand){let best=-1;const v=new THREE.Vector3();
    root.traverse(o=>{if(!o.isSkinnedMesh)return;const bi=o.skeleton.bones.indexOf(hand);if(bi<0)return;
      const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;
      for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.5){
        const d=v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[bi]).lengthSq();
        if(d>best){best=d;tipMesh=o;tipIdx=i}break}})
    // the weapon's other end (handle butt): hand-weighted vertex farthest from the tip
    if(tipMesh){const o=tipMesh,bi=o.skeleton.bones.indexOf(hand),P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,T0=new THREE.Vector3().fromBufferAttribute(P,tipIdx);let bd=-1;
      for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.5){const d=v.fromBufferAttribute(P,i).distanceToSquared(T0);if(d>bd){bd=d;buttIdx=i}break}}}
  // Make the weapon rigid: Meshy's rig ties parts of it to the forearm as well as the hand, so it bends when
  // the arm moves. The weapon is fused to the fist, so it is traced through the mesh: start at the tip and
  // spread across connected surface (texture seams joined), never back past the fist toward the wrist.
  // Everything reached is tied to the hand alone. The recipe's clear gap keeps the body out of reach.
  if(tipMesh){const o=tipMesh,bi=o.skeleton.bones.indexOf(hand),G=o.geometry,P=G.attributes.position,I=G.attributes.skinIndex,W=G.attributes.skinWeight,n0=P.count;
    const M=o.skeleton.boneInverses[bi].clone().multiply(o.bindMatrix),T=new THREE.Vector3().fromBufferAttribute(P,tipIdx).applyMatrix4(M),L2=T.lengthSq(),v=new THREE.Vector3();
    const tt=new Float32Array(n0);for(let i=0;i<n0;i++)tt[i]=v.fromBufferAttribute(P,i).applyMatrix4(M).dot(T)/L2;
    const key=new Map(),can=new Int32Array(n0);for(let i=0;i<n0;i++){const k=Math.round(P.getX(i)*4000)+','+Math.round(P.getY(i)*4000)+','+Math.round(P.getZ(i)*4000);if(!key.has(k))key.set(k,i);can[i]=key.get(k)}
    const adj=new Map(),link=(x,y)=>{if(!adj.has(x))adj.set(x,[]);adj.get(x).push(y)},ix=G.index?G.index.array:null;
    for(let f=0;f<(ix?ix.length:n0);f+=3){const A=can[ix?ix[f]:f],B=can[ix?ix[f+1]:f+1],C=can[ix?ix[f+2]:f+2];link(A,B);link(B,A);link(B,C);link(C,B);link(A,C);link(C,A)}
    // may spread anywhere past the wrist joint (the fist, the handle inside it, the whole weapon), never back
    // into the forearm (in the hand bone's space the forearm lies below y=0; a small margin keeps the wrist soft)
    const hy=new Float32Array(n0);for(let i=0;i<n0;i++)hy[i]=v.fromBufferAttribute(P,i).applyMatrix4(M).y;
    // the fist's middle (median height of the vertices the hand bone drives); the cut sits a third of the way
    // from the wrist joint to it, so the wrist itself still bends smoothly
    const hv=[];for(let i=0;i<n0;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.6){hv.push(hy[i]);break}
    hv.sort((a,b)=>a-b);const fistMid=hv.length?hv[hv.length>>1]:0,cut=fistMid*.33;api_dbg=[Math.sqrt(L2),fistMid,hv.length];
    const seen=new Set([can[tipIdx]]),q=[can[tipIdx]];while(q.length){const x=q.pop();for(const y of adj.get(x)||[])if(!seen.has(y)&&tt[y]>.12){seen.add(y);q.push(y)}}
    // Weapons are often several overlapping pieces (prongs set into a separate shaft) that the rig may tie to
    // the forearm or even a nearby leg. A tube runs along the weapon: from the tip through the fist and out past
    // it, wide at the head and narrow along the shaft. Every separate piece of mesh that lies almost entirely
    // inside that tube is weapon; the body (one big piece, mostly outside the tube) never is.
    {const F=new THREE.Vector3();let nf=0;
      for(let i=0;i<n0;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.6){F.add(v.fromBufferAttribute(P,i).applyMatrix4(M));nf++;break}
      F.divideScalar(Math.max(1,nf));const D=T.clone().sub(F),DL2=D.lengthSq(),DL=Math.sqrt(DL2);
      const inTube=i=>{const p=v.fromBufferAttribute(P,i).applyMatrix4(M).sub(F),u=p.dot(D)/DL2;if(u<-1||u>1.1)return false;return p.addScaledVector(D,-u).length()<(u>.62?.34:.09)*DL};
      // start from every vertex in the tube that the rig gave to the hand or forearm, then spread to connected
      // vertices that are also in the tube (shaft parts the rig gave to a nearby leg come along; the leg doesn't)
      const fa=o.skeleton.bones.indexOf(hand.parent),inT=new Uint8Array(n0),st=[];
      for(let i=0;i<n0;i++){if(!inTube(i))continue;inT[can[i]]=1;let dom=-1,dw=0;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>dw){dw=w;dom=I.getComponent(i,k)}}
        if((dom===bi||dom===fa)&&!seen.has(can[i])){seen.add(can[i]);st.push(can[i])}}
      for(const x of seen)st.push(x);
      while(st.length){const x=st.pop();for(const y of adj.get(x)||[])if(inT[y]&&!seen.has(y)){seen.add(y);st.push(y)}}}
    let n=0;for(let i=0;i<n0;i++)if(seen.has(can[i])){I.setXYZW(i,bi,0,0,0);W.setXYZW(i,1,0,0,0);n++;wIdx.push(i)}
    I.needsUpdate=W.needsUpdate=true;api_rigid=n}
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
  // charge: CLIPS.<id>.charge={from,t}: a run-in where the legs run (the run's hips and legs) while the upper body holds
  // the pose of move <from> at time t (Digby charges in with his shovel held out instead of running, then stopping to jab)
  const CHARGE=(CLIPS[id]&&CLIPS[id].charge)||null;let chargeOn=false;
  if(CHARGE){const low=n=>/^(Hips|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg|LeftFoot|RightFoot|LeftToe|RightToe)/.test(n.split('.')[0]);
    const runC=gl.animations.find(c=>c.name==='run'),upC=gl.animations.find(c=>c.name===CHARGE.from);
    if(runC&&upC){acts.chargeLegs=mixer.clipAction(new THREE.AnimationClip('chargeLegs',runC.duration,runC.tracks.filter(t=>low(t.name))));
      acts.charge=mixer.clipAction(new THREE.AnimationClip('charge',upC.duration,upC.tracks.filter(t=>!low(t.name))));
      const idC=gl.animations.find(c=>c.name==='idle');if(idC)acts.standLegs=mixer.clipAction(new THREE.AnimationClip('standLegs',idC.duration,idC.tracks.filter(t=>low(t.name))))}}
  let strikeOn=false;
  let cur=null,curName='',t0=0,onDone=null;
  const api={root,blade,hand,mixer,stage,flexMeshes:flex,
    // play a move; loop moves (idle/walk/run) repeat, others play once then go back to idle
    play(name,{fade=.15,then='idle',done}={}){if(name==='hit'&&FLINCH){api.play('idle',{fade:.08});curName='hit';flT=0;flCb=()=>{curName='idle';done&&done();if(then&&then!=='idle')api.play(then)};return}if(flT>=0&&name!=='idle'){flT=-1;flCb=null}
      if(name==='charge'&&acts.charge){const a=acts.charge,L=acts.chargeLegs;a.reset();a.timeScale=0;a.time=CHARGE.t;a.play();L.reset();L.setLoop(THREE.LoopRepeat,Infinity);L.play();
        if(cur&&cur!==a){cur.crossFadeTo(a,fade,false);L.fadeIn(fade)}cur=a;curName='charge';t0=0;onDone=null;chargeOn=true;return}
      // the strike after a charge carries straight on: the upper body plays on from the held pose (no jump back), the legs
      // blend from running to standing (CLIPS.<id>.charge.strike)
      if(chargeOn&&CHARGE.strike&&name===CHARGE.from&&acts.standLegs){const a=acts.charge,S=acts.standLegs;a.timeScale=SPEED[name]||1;
        S.reset();S.setLoop(THREE.LoopRepeat,Infinity);S.play();acts.chargeLegs.crossFadeTo(S,.22,false);strikeOn=true;curName=name;t0=0;onDone=()=>{done&&done();if(then)api.play(then)};return}
      if(chargeOn){const f2=strikeOn?acts.standLegs:acts.chargeLegs;f2.fadeOut(fade);if(strikeOn)acts.chargeLegs.stop();chargeOn=false;strikeOn=false}
      const a=acts[name];if(!a)return;const loop=['idle','walk','run'].includes(name);
      a.reset();a.timeScale=SPEED[name]||1;a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=!loop;a.play();if(!loop&&USE[name])a.time=USE[name][0];
      if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name;t0=0;onDone=loop?null:()=>{done&&done();if(then)api.play(then)}},
    get name(){return curName},
    // jump to a moment of the move that is playing (seconds), and read where it is
    seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    progress(){if(!cur)return 0;const u=USE[curName]||[0,cur.getClip().duration];return Math.min(1,Math.max(0,(cur.time-u[0])/(u[1]-u[0])))},
    update(dt){uTime.value+=dt;if(head&&api._headAnim)head.quaternion.copy(api._headAnim);hipsRestore();clampEnd(dt);if(strikeOn&&cur&&USE[curName]&&cur.time+dt*cur.timeScale>=USE[curName][1]){cur.time=USE[curName][1];cur.timeScale=0}mixer.update(dt);snapBones();upright();armNudge();flinch(dt);headClear(dt);headCalm();api.turnBody&&api.turnBody(dt);anchorHips();bodyFloor();contact(dt);limbClear(dt);if(hand)(api._handAnim||(api._handAnim=new THREE.Quaternion())).copy(hand.quaternion);api._clearDt=dt;clearBlade(dt);floorFix();if(onDone&&cur){const u=USE[curName];if(cur.time>=u[1]-.02){const f=onDone;onDone=null;f()}}
      },
    // turn the head toward a point in the world (after the animation has posed him): weight 0..1, limited to 40°.
    // max: another limit in degrees, for a head that has to follow all the way (the Realm's battles)
    lookAt(target,weight=.8,dt=1/60,max=0){if(!head)return;if(!max&&CALM&&CALM.look!=null)weight*=CALM.look;(api._headAnim||(api._headAnim=new THREE.Quaternion())).copy(head.quaternion);root.updateMatrixWorld(true);
      head.getWorldQuaternion(_q);const cur=_v.copy(headFwd).applyQuaternion(_q).normalize();
      head.getWorldPosition(_p);const want=_v2.copy(target).sub(_p).normalize();
      const corr=_q2.setFromUnitVectors(cur,want);const ang=2*Math.acos(Math.min(1,Math.abs(corr.w)));const lim=Math.min(1,((max||LOOKMAX)*Math.PI/180)/Math.max(ang,1e-4));
      corr.slerp(new THREE.Quaternion(),1-weight*lim);
      const world=corr.multiply(_q);
      // ease the head toward its new direction, so a jump in the animation (like an idle loop
      // restarting) turns into a smooth motion instead of a twitch
      if(!api._hw||window.__noSmooth)api._hw=world.clone();else api._hw.slerp(world,1-Math.exp(-dt*9));
      const pq=head.parent.getWorldQuaternion(new THREE.Quaternion()).invert();head.quaternion.copy(pq.multiply(api._hw.clone()));
      // the head moved: redo the weapon clearance from the animated wrist
      if(hand&&api._handAnim){hand.quaternion.copy(api._handAnim);clearBlade(0)}floorFix()},
    // where the blade tip is in the world (for effects)
    bladeTip(v=new THREE.Vector3()){if(tipIdx<0)return v.setFromMatrixPosition(hand.matrixWorld);tipMesh.updateMatrixWorld(true);return tipMesh.getVertexPosition(tipIdx,v).applyMatrix4(tipMesh.matrixWorld)},
    // fxTip: where a thrown effect leaves the weapon: just in front of the fist, toward the target, at the weapon's height (an upright trident's prongs sit beside his face)
    fxTip(target,v=new THREE.Vector3()){const h=v.setFromMatrixPosition(hand.matrixWorld);if(!target)return h;const d=target.clone().sub(h);d.y=0;d.normalize();return h.addScaledVector(d,.3).add(new THREE.Vector3(0,.04,0))},
    handPos(v=new THREE.Vector3()){return hand?v.setFromMatrixPosition(hand.matrixWorld):v.set(0,.8,0)}};
  function weaponPts(out){out.length=0;if(!wIdx.length)return out;const step=Math.max(1,Math.floor(wIdx.length/40));
    for(let j=0;j<wIdx.length;j+=step)out.push(tipMesh.getVertexPosition(wIdx[j],new THREE.Vector3()).applyMatrix4(tipMesh.matrixWorld));return out}
  // Ground contact: during a ground slam (CLIPS[id].floor: the part of the move, as shares of it, when the
  // weapon should be on the floor), swing the weapon arm down and lean the chest forward just enough for the
  // weapon to meet the floor, blended in and out so it reads as leaning into the blow.
  const FLOORWIN=(CLIPS[id]&&CLIPS[id].floor)||{};let armB=null,spineB=null;root.traverse(o=>{if(o.isBone&&o.name==='RightArm')armB=o;if(o.isBone&&(o.name==='Spine01'||o.name==='Spine1'||(!spineB&&o.name==='Spine')))spineB=o});
  let cW=0;const _ax2=new THREE.Vector3(),_qq=new THREE.Quaternion(),_qa=new THREE.Quaternion(),_qb=new THREE.Quaternion();
  function turnBone(b,axis,ang){b.getWorldQuaternion(_qa);b.parent.getWorldQuaternion(_qb).invert();_qq.setFromAxisAngle(axis,ang);b.quaternion.copy(_qb.multiply(_qq.multiply(_qa)));b.updateMatrixWorld(true)}
  function contact(dt){const win=FLOORWIN[curName];let want=0;if(win&&cur){const p=api.progress();want=p<win[0]||p>win[1]?0:Math.min(1,(p-win[0])/(win[2]||.04),(win[1]-p)/.06)}
    cW+=(want-cW)*Math.min(1,dt*20);if(cW<.01||!armB||!wIdx.length)return;
    root.updateMatrixWorld(true);if(api.weaponLow()<=.01)return;
    _ax2.set(1,0,0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
    const aq=armB.quaternion.clone(),sq=spineB?spineB.quaternion.clone():null;
    // find the smallest arm swing (then extra lean) that brings the weapon down to the floor
    let best=null;for(const sg of [1,-1]){for(let a=0;a<=135;a+=5){armB.quaternion.copy(aq);if(sq)spineB.quaternion.copy(sq);
        const arm=Math.min(a,100),lean=Math.max(0,a-100);if(spineB&&lean)turnBone(spineB,_ax2,sg*lean*Math.PI/180);turnBone(armB,_ax2,sg*arm*Math.PI/180);
        root.updateMatrixWorld(true);const low=api.weaponLow();if(!best||low<best.low-.005||(best.low>.01&&low<=.01))best={a,sg,low};if(low<=.01)break}if(best&&best.low<=.01)break}
    armB.quaternion.copy(aq);if(sq)spineB.quaternion.copy(sq);if(!best)return;
    const arm=Math.min(best.a,100),lean=Math.max(0,best.a-100);
    if(spineB&&lean)turnBone(spineB,_ax2,best.sg*lean*cW*Math.PI/180);turnBone(armB,_ax2,best.sg*arm*cW*Math.PI/180);root.updateMatrixWorld(true)}
  // Limb clearance (every champion with a solid part: Nyx's wings, Kai's shell): Meshy moves swing the
  // arms wide and back, so a forearm, hand or the weapon can pass through the wings or shell. Each frame,
  // if one does, the upper arm turns forward (or up) by the smallest angle that clears it; the turn comes in
  // fast and eases out slowly, so it reads as part of the swing. Solid part = vertices tied entirely to a
  // spine bone that sit behind the body in the rest pose (the bake tools make wings and shells that way).
  const LC={sides:[],hard:[],cache:new Map()};
  if(tipMesh||root){let m=null;root.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o});
    if(m){const g=m.geometry,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,bones=m.skeleton.bones,N=P.count,v=new THREE.Vector3();
      const bi=n=>bones.findIndex(b=>b.name===n),hipI=bi('Hips'),spines=new Set(['Spine01','Spine02','Spine1','Spine2'].map(bi).filter(i=>i>=0));
      const hipsBind=new THREE.Matrix4().copy(m.skeleton.boneInverses[hipI]).invert(),hz=new THREE.Vector3().setFromMatrixPosition(hipsBind).z;
      let ymin=1e9,ymax=-1e9;for(let i=0;i<N;i+=7){v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix);ymin=Math.min(ymin,v.y);ymax=Math.max(ymax,v.y)}const Hh=ymax-ymin;
      const side={L:{arm:bi('LeftArm'),verts:[]},R:{arm:bi('RightArm'),verts:[]}},own={};
      for(const sd of ['L','R'])for(const n of [sd==='L'?'LeftForeArm':'RightForeArm',sd==='L'?'LeftHand':'RightHand'])own[bi(n)]=sd;
      const wSet=new Set(wIdx);
      for(let i=0;i<N;i++){let bw=0,bb=-1;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>bw){bw=w;bb=I.getComponent(i,k)}}
        if(bw>.999&&spines.has(bb)){v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix);if(v.z<hz-.05*Hh&&i%2===0)LC.hard.push(i)}
        else if(own[bb]!==undefined&&(i%2===0||wSet.has(i)))side[own[bb]].verts.push(i)}
      if(true)for(const sd of ['L','R'])if(side[sd].arm>=0&&side[sd].verts.length)LC.sides.push({sd,bone:bones[side[sd].arm],fore:bones[bi(sd==='L'?'LeftForeArm':'RightForeArm')],verts:side[sd].verts,q:new THREE.Quaternion(),q2:new THREE.Quaternion()});
      // the body itself (torso, neck, thighs): an arm or the weapon inside it counts too. Each body vertex
      // remembers its bone's segment; a limb point is inside when it is closer to that segment than the
      // body surface beside it.
      let BODY=['Hips','Spine','Spine01','Spine02','Spine1','Spine2','neck','LeftUpLeg','RightUpLeg'],CH={Hips:['Spine'],Spine:['Spine01','Spine1'],Spine01:['Spine02'],Spine1:['Spine2'],Spine02:['neck'],Spine2:['neck'],neck:['Head'],LeftUpLeg:['LeftLeg'],RightUpLeg:['RightLeg'],Head:['head_end']};
      if(CLIPS[id]&&CLIPS[id].headSolid)BODY.push('Head');
      LC.segs=[];const segOf={};for(const n of BODY){const a=bi(n);if(a<0)continue;const c=(CH[n]||[]).map(bi).find(x=>x>=0);if(c===undefined)continue;segOf[a]=LC.segs.length;LC.segs.push([bones[a],bones[c]])}
      LC.body=[];LC.bseg=[];const hardS=new Set(LC.hard);
      for(let i=0;i<N;i+=2){if(hardS.has(i))continue;let bw=0,bb=-1;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>bw){bw=w;bb=I.getComponent(i,k)}}if(segOf[bb]!==undefined){LC.body.push(i);LC.bseg.push(segOf[bb])}}
      if(false)for(const sd of ['L','R'])if(side[sd].arm>=0&&side[sd].verts.length)LC.sides.push({sd,bone:bones[side[sd].arm],fore:bones[bi(sd==='L'?'LeftForeArm':'RightForeArm')],verts:side[sd].verts,q:new THREE.Quaternion(),q2:new THREE.Quaternion()});
      LC.mesh=m;LC.C=.03*Hh/1.2}}
  api.limbInfo=()=>({hard:LC.hard.length,sides:LC.sides.map(S=>[S.sd,S.verts.length])});
  api.limbHits=()=>{const r={};if(!LC.mesh)return r;lcGrid();for(const S of LC.sides)r[S.sd]=lcCount(S);return r};
  const _lv=new THREE.Vector3();let lcG=null;
  const _sa=new THREE.Vector3(),_sb=new THREE.Vector3();let lcSeg=[],lcB=null;
  function segDist(si,x,y,z){const g=lcSeg[si];const abx=g[3]-g[0],aby=g[4]-g[1],abz=g[5]-g[2],L=abx*abx+aby*aby+abz*abz||1e-9;let t=((x-g[0])*abx+(y-g[1])*aby+(z-g[2])*abz)/L;t=t<0?0:t>1?1:t;
    const dx=x-(g[0]+abx*t),dy=y-(g[1]+aby*t),dz=z-(g[2]+abz*t);return Math.sqrt(dx*dx+dy*dy+dz*dz)}
  function lcGrid(){root.updateMatrixWorld(true);if(LC.segs){lcSeg=LC.segs.map(([a,b])=>{a.getWorldPosition(_sa);b.getWorldPosition(_sb);return[_sa.x,_sa.y,_sa.z,_sb.x,_sb.y,_sb.z]});
      const m=LC.mesh,C=LC.C*1.4;lcB=new Map();for(let j=0;j<LC.body.length;j++){m.getVertexPosition(LC.body[j],_lv);m.localToWorld(_lv);const si=LC.bseg[j];const k=Math.floor(_lv.x/C)+','+Math.floor(_lv.y/C)+','+Math.floor(_lv.z/C);let L=lcB.get(k);if(!L)lcB.set(k,L=[]);L.push(_lv.x,_lv.y,_lv.z,si,segDist(si,_lv.x,_lv.y,_lv.z))}}
    lcGrid0()}
  function lcGrid0(){const m=LC.mesh,C=LC.C;root.updateMatrixWorld(true);lcG=new Map();for(const i of LC.hard){m.getVertexPosition(i,_lv);m.localToWorld(_lv);const k=Math.floor(_lv.x/C)+','+Math.floor(_lv.y/C)+','+Math.floor(_lv.z/C);let L=lcG.get(k);if(!L)lcG.set(k,L=[]);L.push(_lv.x,_lv.y,_lv.z)}}
  function lcCount(S,limit=1e9){const m=LC.mesh,C=LC.C,C2=C*C;S.bone.updateMatrixWorld(true);let n=0;
    for(const i of S.verts){m.getVertexPosition(i,_lv);m.localToWorld(_lv);const cx=Math.floor(_lv.x/C),cy=Math.floor(_lv.y/C),cz=Math.floor(_lv.z/C);let hit=false;
      for(let dx=-1;dx<=1&&!hit;dx++)for(let dy=-1;dy<=1&&!hit;dy++)for(let dz=-1;dz<=1&&!hit;dz++){const L=lcG.get((cx+dx)+','+(cy+dy)+','+(cz+dz));if(!L)continue;
        for(let j=0;j<L.length;j+=3){const ex=L[j]-_lv.x,ey=L[j+1]-_lv.y,ez=L[j+2]-_lv.z;if(ex*ex+ey*ey+ez*ez<C2){hit=true;break}}}
      if(!hit&&lcB){const C=LC.C*1.4,bx=Math.floor(_lv.x/C),by=Math.floor(_lv.y/C),bz=Math.floor(_lv.z/C);let bd=1e9,bs=-1,br=0;
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){const L=lcB.get((bx+dx)+','+(by+dy)+','+(bz+dz));if(!L)continue;
          for(let j=0;j<L.length;j+=5){const ex=L[j]-_lv.x,ey=L[j+1]-_lv.y,ez=L[j+2]-_lv.z,d=ex*ex+ey*ey+ez*ez;if(d<bd){bd=d;bs=L[j+3];br=L[j+4]}}}
        if(bs>=0&&bd<C*C&&segDist(bs,_lv.x,_lv.y,_lv.z)<br-LC.C*.35)hit=true}
      if(hit&&++n>limit)return n}return n}
  const _lq=new THREE.Quaternion(),_lq2=new THREE.Quaternion(),_lup=new THREE.Vector3(),_lfw=new THREE.Vector3(),_lsd=new THREE.Vector3();
  function applyOffset(b,q){b.getWorldQuaternion(_qa);b.parent.getWorldQuaternion(_qb).invert();b.quaternion.copy(_qb.multiply(_lq2.copy(q).multiply(_qa)));b.updateMatrixWorld(true)}
  function limbClear(dt){if(!LC.sides.length||api.noLimbClear||CLIPS[id].noLimb)return;const rq=root.getWorldQuaternion(new THREE.Quaternion());
    _lup.set(0,1,0).applyQuaternion(rq);_lfw.set(0,0,1).applyQuaternion(rq);_lsd.set(1,0,0).applyQuaternion(rq);
    // loops (idle, walk, run) keep the pose as approved: corrections only during skills and hit reactions
    const off=curName==='down'||curName==='idle'||curName==='walk'||curName==='run'||curName==='charge'||strikeOn;
    // the wanted corrections depend only on the move and the moment in it: remember them (20 per second),
    // so a move costs this search only the first time it plays
    // precomputed (smoothed) corrections: blend between the two stored moments around now, then follow
    // gently (so switching moves never snaps)
    if(LC.pre){const ft=cur?cur.time*20:0,k0=Math.floor(ft),f=ft-k0,A=off?LC.ident:(LC.cache.get(curName+'|'+k0)||LC.ident),B=off?LC.ident:(LC.cache.get(curName+'|'+(k0+1))||LC.ident);
      LC.sides.forEach((S,j)=>{const w1=A[j][0].clone().slerp(B[j][0],f),w2=A[j][1].clone().slerp(B[j][1],f),k=1-Math.exp(-dt*12);
        S.q.slerp(w1,k);S.q2.slerp(w2,k);if(2*Math.acos(Math.min(1,Math.abs(S.q.w)))>.002)applyOffset(S.bone,S.q);if(S.fore&&2*Math.acos(Math.min(1,Math.abs(S.q2.w)))>.002)applyOffset(S.fore,S.q2)});return}
    const key=curName+'|'+(cur?Math.round(cur.time*20):0),hitC=LC.cache.get(key);
    if(hitC){LC.sides.forEach((S,j)=>{const [w1,w2]=hitC[j];smoothApply(S,w1,w2,dt)});return}
    const rec=[];
    for(const S of LC.sides){const want=new THREE.Quaternion(),want2=new THREE.Quaternion();
      if(!off&&(lcGridOnce(),lcCount(S,2)>2)){const aq=S.bone.quaternion.clone();let best=null;
        // the arm comes forward around the body's up axis, or lifts forward around its side axis
        const axes=[[_lup,S.sd==='L'?-1:1],[_lup,S.sd==='L'?1:-1],[_lsd,1],[_lsd,-1],[_lfw,S.sd==='L'?1:-1]];
        let bestN=lcCount(S);const n0=bestN;
        // keep turning the same way as last time when it works (steady corrections, no flip-flopping)
        if(S.lastAx>0){const t=axes[S.lastAx];axes.splice(S.lastAx,1);axes.unshift(t)}
        for(let a=8;a<=128&&bestN>2;a+=a<48?8:16)for(const [ax,sg] of axes){S.bone.quaternion.copy(aq);_lq.setFromAxisAngle(ax,sg*a*Math.PI/180);applyOffset(S.bone,_lq);
          const n=lcCount(S,bestN);if(n<bestN-2&&n<n0*.85){bestN=n;best=_lq.clone();S._ax=[ax,sg];if(n<=3)break}}
        S.bone.quaternion.copy(aq);if(best){want.copy(best);const AX0=[[_lup,S.sd==='L'?-1:1],[_lup,S.sd==='L'?1:-1],[_lsd,1],[_lsd,-1],[_lfw,S.sd==='L'?1:-1]];S.lastAx=Math.max(0,AX0.findIndex(([a,g])=>a===S._ax[0]&&g===S._ax[1]))}
        // still in: bend the elbow too (forearm turns the same ways, up to 60°)
        if(bestN>3&&S.fore){if(best)applyOffset(S.bone,best);const fq=S.fore.quaternion.clone();let b2=null;
          for(let a=10;a<=60&&bestN>2;a+=10)for(const [ax,sg] of axes){S.fore.quaternion.copy(fq);_lq.setFromAxisAngle(ax,sg*a*Math.PI/180);applyOffset(S.fore,_lq);
            const n=lcCount(S,bestN);if(n<bestN-2){bestN=n;b2=_lq.clone();if(n<=3)break}}
          S.fore.quaternion.copy(fq);S.bone.quaternion.copy(aq);if(b2)want2.copy(b2)}}
      rec.push([want.clone(),want2.clone()]);smoothApply(S,want,want2,dt)}
    LC.cache.set(key,rec);lcG=null}
  function lcGridOnce(){if(!lcG)lcGrid()}
  function smoothApply(S,want,want2,dt){{
      const ang=2*Math.acos(Math.min(1,Math.abs(want.w))),cang=2*Math.acos(Math.min(1,Math.abs(S.q.w)));
      S.q.slerp(want,ang>cang?1:1-Math.exp(-dt*6));
      if(2*Math.acos(Math.min(1,Math.abs(S.q.w)))>.002)applyOffset(S.bone,S.q);
      if(S.fore){const a2=2*Math.acos(Math.min(1,Math.abs(want2.w))),c2=2*Math.acos(Math.min(1,Math.abs(S.q2.w)));S.q2.slerp(want2,a2>c2?1:1-Math.exp(-dt*6));
        if(2*Math.acos(Math.min(1,Math.abs(S.q2.w)))>.002)applyOffset(S.fore,S.q2)}}}
  // Body floor (every champion): Meshy falls and kneels often push the shell, wings, back or knees under the
  // floor. Right after the animation poses the body, find its lowest point (a sample of the skin) and lift the
  // hips just enough to rest it on the floor. The animation resets the hips every frame, so nothing builds up.
  const hipsB=(()=>{let h=null;root.traverse(o=>{if(o.isBone&&o.name==='Hips'&&!h)h=o});return h})();
  const bodyMeshes=[];root.traverse(o=>{if(o.isSkinnedMesh)bodyMeshes.push(o)});
  const _bv=new THREE.Vector3(),_bw=new THREE.Vector3();
  const wSet=new Set(wIdx);
  api.bodyLow=()=>{root.updateMatrixWorld(true);let lo=1e9;const fy=root.getWorldPosition(_bw).y;for(const o of bodyMeshes){const n=o.geometry.attributes.position.count,skipW=o===tipMesh;for(let i=0;i<n;i+=5){if(skipW&&wSet.has(i))continue;o.getVertexPosition(i,_bv);o.localToWorld(_bv);if(_bv.y<lo)lo=_bv.y}}return lo-fy};
  // standing height of the lowest point (feet sink a little into the floor in every model): measured once in the
  // rest pose; only dips below that are lifted
  let bodyBase=Math.min(0,api.bodyLow());
  // ...and through the idle (feet settle a bit lower than in the rest pose): standing must never be lifted
  if(acts.idle&&hipsB){const a=acts.idle,d=a.getClip().duration;a.reset().play();for(let k=0;k<12;k++){a.time=d*k/12;mixer.update(0);bodyBase=Math.min(bodyBase,api.bodyLow())}a.stop();mixer.update(0)}
  api.bodyBase=bodyBase;
  // Anchor: some moves start partway in (Kai's knockdown skips the two steps he takes first). The hips are
  // offset so that at the start of the window they sit where the rest pose has them: no jump, no drift.
  const ANCH={};if(hipsB&&CLIPS[id].anchor)for(const n of CLIPS[id].anchor){const a=acts[n];if(!a||!USE[n])continue;
    let b0=hipsB.position.clone();if(acts.idle){const ai=acts.idle;ai.reset().play();ai.time=0;mixer.update(0);b0=hipsB.position.clone();ai.stop()}a.reset().play();a.time=USE[n][0];mixer.update(0);const p=hipsB.position.clone();a.stop();mixer.update(0);
    ANCH[n]=new THREE.Vector3(p.x-b0.x,0,p.z-b0.z);ANCH[n].b0=b0}
  function anchorHips(){if(!hipsB)return;api._hipsRaw=(api._hipsRaw||new THREE.Vector3()).copy(hipsB.position);const d=ANCH[curName];if(!d){rmName=null;fadeOut();return}const w=cur?cur.getEffectiveWeight():1;hipsB.position.x-=d.x*w;hipsB.position.z-=d.z*w;
    // rootMove: a stepping strike carries the whole champion forward instead of only the hips, so nothing snaps back when it ends
    if(RM.includes(curName)&&d.b0){if(rmName!==curName||(cur&&cur.time<rmT)){rmName=curName;rmLast.set(0,0,0)}rmT=cur?cur.time:0;
      const ox=(hipsB.position.x-d.b0.x)*w,oz=(hipsB.position.z-d.b0.z)*w;hipsB.position.x-=ox;hipsB.position.z-=oz;
      hipsB.parent.updateMatrixWorld(true);const e=hipsB.parent.matrixWorld.elements,vx=e[0]*ox+e[8]*oz,vz=e[2]*ox+e[10]*oz;
      if(root.parent){const ip=root.parent.matrixWorld.clone().invert().elements;_rmv.set(ip[0]*vx+ip[8]*vz,0,ip[2]*vx+ip[10]*vz)}else _rmv.set(vx,0,vz);
      if(!RMPIN)root.position.add(_rmv.clone().sub(rmLast));rmLast.copy(_rmv);rmAct=cur;rmOff.set(d.x+ox/Math.max(w,1e-3),0,d.z+oz/Math.max(w,1e-3))}else{rmName=null;fadeOut()}}
  function fadeOut(){if(!rmAct)return;const w=rmAct.getEffectiveWeight();if(w<=0||rmAct===cur){rmAct=null;return}hipsB.position.x-=rmOff.x*w;hipsB.position.z-=rmOff.z*w}
  const RM=(CLIPS[id]&&CLIPS[id].rootMove)||[],RMPIN=!!(CLIPS[id]&&CLIPS[id].rootPin);let rmName=null,rmT=0,rmAct=null;const rmOff=new THREE.Vector3();const rmLast=new THREE.Vector3(),_rmv=new THREE.Vector3();
  // before the animation poses the next frame, put the hips back where the animation left them, so the
  // anchor and floor lifts never pile up on a finished (held) move
  // armNudge: CLIPS.<id>.nudge = {move:{out:deg, fwd:deg, down:deg}} turns both upper arms by a fixed amount during that move
  // (e.g. elbows out so guarding fists stay in front of the face instead of in it); blended with the move's weight
  // clampEnd: CLIPS.<id>.clampEnd=[moves] freezes those moves at the end of their window, so while they fade out
  // (e.g. into the run home) the clip doesn't play on into the part that was cut (Arlo's second cut goes through his head)
  function clampEnd(dt){for(const n of CLAMPEND){const a=acts[n],u=USE[n];if(!a||!u||!a.isRunning())continue;if(a.time+dt*a.timeScale>=u[1]){a.time=u[1];a.timeScale=0}}}
  // flinch: CLIPS.<id>.flinch={dur,back,head,arms} replaces the hit move with a recoil built in code on top of the idle:
  // the upper body snaps back, the head jerks, the arms swing out, then it eases back (Digby: every Meshy hit reaction
  // either put his hand or shovel on his big low face, or looked like dancing)
  const FLINCH=(CLIPS[id]&&CLIPS[id].flinch)||null;let flT=-1,flCb=null;const flB={};
  if(FLINCH)root.traverse(o=>{if(o.isBone&&['Spine01','Spine02','Spine1','Spine2','neck','Head','LeftArm','RightArm'].includes(o.name))flB[o.name]=o});
  function flinch(dt){if(flT<0||!FLINCH)return;flT+=dt;const u=flT/FLINCH.dur;if(u>=1){flT=-1;const f=flCb;flCb=null;f&&f();return}
    const e=u<.14?Math.sin(u/.14*Math.PI/2):Math.pow(1-(u-.14)/.86,2)*(1+.35*Math.sin((u-.14)*14)*(1-u));
    root.updateMatrixWorld(true);const rq=root.getWorldQuaternion(new THREE.Quaternion());const side=new THREE.Vector3(1,0,0).applyQuaternion(rq),fw=new THREE.Vector3(0,0,1).applyQuaternion(rq);const D=Math.PI/180;
    for(const n of ['Spine01','Spine1','Spine02','Spine2'])if(flB[n])turnBone(flB[n],side,-FLINCH.back*.5*e*D);
    if(flB.neck)turnBone(flB.neck,side,-FLINCH.head*.5*e*D);if(flB.Head)turnBone(flB.Head,side,-FLINCH.head*.5*e*D);
    if(flB.RightArm)turnBone(flB.RightArm,fw,FLINCH.arms*e*D);if(flB.LeftArm)turnBone(flB.LeftArm,fw,-FLINCH.arms*e*D)}
  // upright: CLIPS.<id>.upright={move:k} stands the body back up by k (0..1) while that move plays: the hips turn back
  // toward their standing angle (the legs are turned back the other way, so the feet stay put), then the chest toward
  // vertical; the arms keep their motion (Digby's jab is Meshy's leaning push: his hips tipped ~65 deg, he looked bent over)
  const UPRIGHT=(CLIPS[id]&&CLIPS[id].upright)||{};const upB={};let upHips=null,upLegs=[],upRest=null;
  if(Object.keys(UPRIGHT).length){root.traverse(o=>{if(!o.isBone)return;if(['Spine','Spine01','Spine02'].includes(o.name))upB[o.name]=o;if(o.name==='Hips')upHips=o;if(o.name==='LeftUpLeg'||o.name==='RightUpLeg')upLegs.push(o)});
    if(upHips){root.updateMatrixWorld(true);const rq=root.getWorldQuaternion(new THREE.Quaternion()).invert();upRest=new THREE.Vector3(0,1,0).applyQuaternion(rq.multiply(upHips.getWorldQuaternion(new THREE.Quaternion())))}}
  const _upTurn=(bone,dq)=>{const pw=bone.parent.getWorldQuaternion(new THREE.Quaternion()),bw=bone.getWorldQuaternion(new THREE.Quaternion());bone.quaternion.copy(pw.invert().multiply(dq.clone().multiply(bw)));bone.updateMatrixWorld(true)};
  function upright(){for(const [mv,k] of Object.entries(UPRIGHT)){const a=acts[mv];const w=a&&a.isRunning()?a.getEffectiveWeight():0;if(w<=0)continue;root.updateMatrixWorld(true);
    const rq=root.getWorldQuaternion(new THREE.Quaternion());
    if(upHips&&upRest){const cur=new THREE.Vector3(0,1,0).applyQuaternion(upHips.getWorldQuaternion(new THREE.Quaternion())).normalize(),rest=upRest.clone().applyQuaternion(rq).normalize();
      const dq=new THREE.Quaternion().setFromUnitVectors(cur,cur.clone().lerp(rest,k*w).normalize());
      const legW=upLegs.map(l=>l.getWorldQuaternion(new THREE.Quaternion()));_upTurn(upHips,dq);
      upLegs.forEach((l,i)=>{l.quaternion.copy(l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(legW[i]));l.updateMatrixWorld(true)})}
    // Meshy's spine names run bottom-up or top-down depending on the rig: take the chain order instead of the names
    const L=Object.values(upB);if(L.length<2)continue;const depth=b=>{let d=0;for(let p=b.parent;p;p=p.parent)d++;return d};L.sort((x,y)=>depth(x)-depth(y));const low=L[0],top=L[L.length-1];root.updateMatrixWorld(true);
    const ch=new THREE.Vector3(0,1,0).applyQuaternion(top.getWorldQuaternion(new THREE.Quaternion())).normalize();
    _upTurn(low,new THREE.Quaternion().setFromUnitVectors(ch,ch.clone().lerp(new THREE.Vector3(0,1,0),k*w).normalize()))}}
  const NUDGE=(CLIPS[id]&&CLIPS[id].nudge)||{};const nArms={};root.traverse(o=>{if(o.isBone&&(o.name==='LeftArm'||o.name==='RightArm'))nArms[o.name]=o});
  function armNudge(){for(const [mv,cfg] of Object.entries(NUDGE)){const a=acts[mv];if(!a)continue;const w=(a.isRunning()||(mv==='charge'&&chargeOn&&a.enabled))?a.getEffectiveWeight():0;if(w<=0)continue;
      root.updateMatrixWorld(true);const rq=root.getWorldQuaternion(new THREE.Quaternion());const fw=new THREE.Vector3(0,0,1).applyQuaternion(rq),up=new THREE.Vector3(0,1,0),rt=new THREE.Vector3(-1,0,0).applyQuaternion(rq);
      let k=1;if(cfg.near&&hcHead&&hcEnd){const hb=nArms.RightArm&&nArms.RightArm.children.find(c=>c.isBone);const hn=hand;if(hn){const c=hcHead.getWorldPosition(new THREE.Vector3()).add(hcEnd.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5);
        const d=new THREE.Vector3().setFromMatrixPosition(hn.matrixWorld).distanceTo(c),t=Math.max(0,Math.min(1,(cfg.near[1]-d)/(cfg.near[1]-cfg.near[0])));k=t*t*(3-2*t)}}
      if(k<=0)continue;
      for(const [n,b] of Object.entries(nArms)){if(cfg.side&&n!==(cfg.side==='R'?'RightArm':'LeftArm'))continue;const sgn=n==='RightArm'?1:-1;const q=new THREE.Quaternion();
        if(cfg.out)q.multiply(new THREE.Quaternion().setFromAxisAngle(fw,-sgn*cfg.out*w*k*Math.PI/180));
        if(cfg.fwd)q.multiply(new THREE.Quaternion().setFromAxisAngle(rt,-cfg.fwd*w*k*Math.PI/180));
        const pw=b.parent.getWorldQuaternion(new THREE.Quaternion()),bw=b.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(pw.invert().multiply(q.multiply(bw)));b.updateMatrixWorld(true)}}}
  // headClear: CLIPS.<id>.headClear={moves:[...],r:metres} tilts the weapon hand just enough that both weapon ends stay
  // outside a sphere around the head (e.g. Kai twirling his trident in his idle); eased so it never twitches
  const HC=(CLIPS[id]&&CLIPS[id].headClear)||null;const hcIds=[];
  if(HC&&tipMesh){const o=tipMesh,bi=o.skeleton.bones.indexOf(hand),I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;for(let i=0;i<o.geometry.attributes.position.count;i+=5)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.5){hcIds.push(i);break}}let hcHead=null,hcEnd=null;root.traverse(o=>{if(o.isBone&&o.name==='Head')hcHead=o;if(o.isBone&&o.name==='head_end')hcEnd=o});
  const hcQ=new THREE.Quaternion(),_hc=new THREE.Vector3(),_hh=new THREE.Vector3(),_hp=new THREE.Vector3();
  function headClear(dt){if(!HC||!hand||!hcHead||!hcEnd||tipIdx<0)return;const on=HC.moves.includes(curName);let want=new THREE.Quaternion();
    if(on){root.updateMatrixWorld(true);_hc.copy(hcHead.getWorldPosition(new THREE.Vector3())).add(hcEnd.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5);_hh.setFromMatrixPosition(hand.matrixWorld);
      let best=0,ax=null;for(const vi of hcIds){if(vi<0)continue;tipMesh.getVertexPosition(vi,_hp).applyMatrix4(tipMesh.matrixWorld);const a=_hp.clone().sub(_hh),b=_hc.clone().sub(_hh),L=a.length(),D=b.length();if(L<1e-4||D<1e-4)continue;
        const th=a.angleTo(b),c=(L*L+D*D-HC.r*HC.r)/(2*L*D);if(c<=-1)continue;const need=Math.acos(Math.max(-1,Math.min(1,c)))-th;if(need>best){best=need;ax=b.clone().cross(a).normalize()}}
      if(ax&&best>0)want.setFromAxisAngle(ax,Math.min(best*1.1,1.2))}
    hcQ.slerp(want,1-Math.exp(-dt*(HC.k||28)));if(Math.abs(hcQ.w)>.99999)return;const pw=hand.parent.getWorldQuaternion(new THREE.Quaternion()),hw=hand.getWorldQuaternion(new THREE.Quaternion());
    hand.quaternion.copy(pw.invert().multiply(hcQ.clone().multiply(hw)));hand.updateMatrixWorld(true)}
  // calm: CLIPS.<id>.calm={k,look}: the head and neck turn only k of the way the animation asks (relative to their rest
  // pose), and the look-at toward the enemy is scaled by look. For champions whose head is fused to a shell or hood.
  function headCalm(){if(!CALM)return;for(const [b,r] of calmB){const q=r.clone().slerp(b.quaternion,CALM.k);b.quaternion.copy(q)}}
  function hipsRestore(){if(hipsB&&api._hipsRaw)hipsB.position.copy(api._hipsRaw);
    // every bone back to the pose the animation left it in: a finished (held) move is not re-applied by the
    // mixer, so the arm/wrist/floor corrections would otherwise stack up frame after frame
    if(_snap)for(let i=0;i<_bones.length;i++)_bones[i].quaternion.copy(_snap[i])}
  const _bones=[];root.traverse(o=>{if(o.isBone)_bones.push(o)});let _snap=null;
  function snapBones(){if(!_snap)_snap=_bones.map(b=>b.quaternion.clone());else for(let i=0;i<_bones.length;i++)_snap[i].copy(_bones[i].quaternion)}
  function bodyFloor(){if(!hipsB||api.noBodyFloor)return;const low=api.bodyLow()-bodyBase;api.bodyLift=0;if(low>=-.004)return;
    const w=hipsB.getWorldPosition(_bw);w.y+=-low;hipsB.parent.worldToLocal(w);hipsB.position.copy(w);api.bodyLift=-low;root.updateMatrixWorld(true)}
  // Floor: the very last step each frame. If any part of the weapon is below the floor, raise the weapon arm
  // the smallest amount that lifts it back onto the floor (no memory between frames, so it never lags).
  // CLIPS.<id>.floorTol: how far the weapon may dip into the floor before the arm is lifted (Digby's shovel digs in a
  // little when he scoops; lifting it at once swung it up into his face)
  const FTOL=-((CLIPS[id]&&CLIPS[id].floorTol)||.003);
  // CLIPS.<id>.floorSmooth: blend the floor lift in and out over a few frames instead of jumping to whatever arm turn
  // the search finds first (Digby falls onto his shovel: the search flipped between very different turns frame to frame)
  const FSMOOTH=(CLIPS[id]&&CLIPS[id].floorSmooth)||0;const _fsd=new THREE.Quaternion(),_fsI=new THREE.Quaternion();
  function floorFix(){if(FSMOOTH)return floorFixSmooth();if(!armB||!wIdx.length)return;root.updateMatrixWorld(true);if(api.weaponLow()>=FTOL)return;
    _ax2.set(1,0,0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));const aq=armB.quaternion.clone();let best=null;
    const axs=[_ax2.clone(),new THREE.Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())),new THREE.Vector3(0,1,0)];let bax=null;
    for(let a=1;a<=120&&best===null;a+=2)for(const ax of axs){for(const sg of [1,-1]){armB.quaternion.copy(aq);turnBone(armB,ax,sg*a*Math.PI/180);root.updateMatrixWorld(true);if(api.weaponLow()>=FTOL){best=sg*a;bax=ax;break}}if(best!==null)break}
    armB.quaternion.copy(aq);if(best!==null){turnBone(armB,bax,best*Math.PI/180);root.updateMatrixWorld(true)}}
  function floorFixSmooth(){if(!armB||!wIdx.length)return;root.updateMatrixWorld(true);const aq=armB.quaternion.clone();let want=_fsI;
    if(api.weaponLow()<FTOL){_ax2.set(1,0,0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));let best=null,bax=null;
      const axs=[_ax2.clone(),new THREE.Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())),new THREE.Vector3(0,1,0)];
      for(let a=1;a<=120&&best===null;a+=2)for(const ax of axs){for(const sg of [1,-1]){armB.quaternion.copy(aq);turnBone(armB,ax,sg*a*Math.PI/180);root.updateMatrixWorld(true);if(api.weaponLow()>=FTOL){best=sg*a;bax=ax;break}}if(best!==null)break}
      armB.quaternion.copy(aq);if(best!==null){turnBone(armB,bax,best*Math.PI/180);want=aq.clone().invert().multiply(armB.quaternion);armB.quaternion.copy(aq)}}
    const k=1-Math.exp(-(api._clearDt||1/30)*FSMOOTH);_fsd.slerp(want,k);armB.quaternion.copy(aq).multiply(_fsd);root.updateMatrixWorld(true)}
  // Keep the weapon out of the champion's own body and out of the floor. Each body part (head, chest,
  // hips, legs) is an ellipsoid fitted to the vertices its bone drives; the floor is y=0. If any part of the
  // weapon would be inside one, turn the wrist the smallest amount (5° steps, up to 150°) that clears it,
  // snapping in at once and easing back out gently.
  const PARTS=[['Head',1.1],['neck',1],['Spine02',1],['Spine01',1],['Spine2',1],['Spine1',1],['Spine',1],['Hips',1],['LeftUpLeg',.95],['RightUpLeg',.95],['LeftLeg',.95],['RightLeg',.95]];
  const obs=[];for(const [nm,f] of PARTS){let bone=null;root.traverse(o=>{if(o.isBone&&o.name===nm)bone=o});if(!bone)continue;
    const pts=[],v=new THREE.Vector3();
    root.traverse(o=>{if(!o.isSkinnedMesh)return;const bi=o.skeleton.bones.indexOf(bone);if(bi<0)return;const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;
      for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(I.getComponent(i,k)===bi&&W.getComponent(i,k)>.6){pts.push(v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[bi]).clone());break}});
    if(pts.length<20)continue;const C=new THREE.Vector3();pts.forEach(p=>C.add(p));C.divideScalar(pts.length);
    const R=['x','y','z'].map(a=>{const d=pts.map(p=>Math.abs(p[a]-C[a])).sort((x,y)=>x-y);return Math.max(1e-4,d[Math.floor(d.length*.85)]*f)});
    obs.push({bone,C,R,inv:new THREE.Matrix4(),w:new THREE.Vector3()})}
  // a small, smooth correction only: big or sudden wrist turns read as the weapon bending
  const MAXTURN=100,TURNRATE=260;
  const WV=[],FLOOR=.03,_a=new THREE.Vector3(),_b=new THREE.Vector3(),_qw=new THREE.Quaternion(),_qh=new THREE.Quaternion(),_qp=new THREE.Quaternion(),_t=new THREE.Vector3(),_u=new THREE.Vector3();
  let clr=new THREE.Quaternion(),clrTarget=new THREE.Quaternion();
  // how badly the weapon (hand -> tip, turned by q about the hand) cuts into the body or the floor; 0 = clear
  function bad(h,tip,q){let s=0,worst=null,wv=0;
    for(let k=0;k<=12;k++){_t.copy(tip).sub(h).applyQuaternion(q).multiplyScalar(.25+.75*k/12).add(h);
      for(const o of obs){_u.copy(_t).applyMatrix4(o.inv);const e=((_u.x-o.C.x)/o.R[0])**2+((_u.y-o.C.y)/o.R[1])**2+((_u.z-o.C.z)/o.R[2])**2;
        if(e<1.1){s+=(1.1-e)*.1;if((1.1-e)*.1>wv){wv=(1.1-e)*.1;worst=o}}}}
    return {s,worst}}
  function clearBlade(dt){if(!hand||tipIdx<0||!obs.length||api.noClear)return;root.updateMatrixWorld(true);
    for(const o of obs){o.inv.copy(o.bone.matrixWorld).invert();o.w.copy(o.C).applyMatrix4(o.bone.matrixWorld)}
    weaponPts(WV);_a.setFromMatrixPosition(hand.matrixWorld);api.bladeTip(_b);
    clrTarget.identity();const id=new THREE.Quaternion(),now=bad(_a,_b,id);
    if(now.s>0){const bd=_b.clone().sub(_a).normalize(),away=now.worst?now.worst.w.clone().sub(_a).normalize():new THREE.Vector3(0,-1,0);
      // turn away from what it hits first; then try lifting and sideways axes, both ways
      const axes=[new THREE.Vector3().crossVectors(bd,away),new THREE.Vector3(0,1,0).cross(bd),new THREE.Vector3().crossVectors(bd,new THREE.Vector3(0,1,0).cross(bd))].map(a=>a.normalize());
      // if nothing clears it completely, take the turn that leaves the least overlap
      let best=null,part=null,partS=now.s*.6;
      for(let d=5;d<=MAXTURN&&!best;d+=5)for(const ax of axes){if(ax.lengthSq()<.5)continue;for(const sg of [-1,1]){_qw.setFromAxisAngle(ax,sg*d*Math.PI/180);const r=bad(_a,_b,_qw).s;if(r===0){best=_qw.clone();break}if(r<partS){partS=r;part=_qw.clone()}}if(best)break}
      if(best||part)clrTarget.copy(best||part)}
    // react fast while the weapon is actually cutting into the body, ease back slowly once clear
    {const need=clr.angleTo(clrTarget),rate=bad(_a,_b,clr).s>0?1400:TURNRATE,step=dt>0?dt:1/60;if(need>1e-4)clr.slerp(clrTarget,Math.min(1,rate*Math.PI/180*step/need))}
    api.clrDeg=clr.angleTo(id)*180/Math.PI;if(clr.angleTo(id)<1e-3)return;
    hand.getWorldQuaternion(_qh);hand.parent.getWorldQuaternion(_qp).invert();hand.quaternion.copy(_qp.multiply(clr.clone().multiply(_qh)));hand.updateMatrixWorld(true)}
  // for checks: how much the weapon cuts into the body or floor right now, after clearance (0 = clean)
  api.weaponBad=()=>{if(!hand||tipIdx<0)return 0;root.updateMatrixWorld(true);for(const o of obs){o.inv.copy(o.bone.matrixWorld).invert();o.w.copy(o.C).applyMatrix4(o.bone.matrixWorld)}
    weaponPts(WV);return bad(_a.setFromMatrixPosition(hand.matrixWorld),api.bladeTip(_b),new THREE.Quaternion()).s};
  // for checks: deepest the weapon goes below the floor (m), and the deepest it goes into a body part (share of its size)
  api.weaponDepth=()=>{root.updateMatrixWorld(true);weaponPts(WV);let f=0;for(const p of WV)f=Math.max(f,-p.y);let b=0;
    const h=new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld),tp=api.bladeTip(new THREE.Vector3());
    for(const o of obs){o.inv.copy(o.bone.matrixWorld).invert();for(let k=0;k<=12;k++){const q=tp.clone().sub(h).multiplyScalar(.25+.75*k/12).add(h).applyMatrix4(o.inv);
      const e=((q.x-o.C.x)/o.R[0])**2+((q.y-o.C.y)/o.R[1])**2+((q.z-o.C.z)/o.R[2])**2;if(e<1)b=Math.max(b,1-e)}}return [f,b]};
  const LOOKMAX=(CLIPS[id]&&CLIPS[id].look)||40,YAW=(CLIPS[id]&&CLIPS[id].yaw)||{};
  const top=root.children.find(o=>!o.isMesh)||null,topQ=top?top.quaternion.clone():null;let yawCur=0;
  api.turnBody=(dt)=>{if(!top)return;const want=(YAW[curName]||0)*Math.PI/180;yawCur+=(want-yawCur)*Math.min(1,dt*5);
    top.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yawCur).multiply(topQ))};
  api.rigidCount=api_rigid;api.rigidDbg=api_dbg;
  api.weaponSample=()=>{root.updateMatrixWorld(true);return weaponPts([])};
  api.weaponAll=()=>{root.updateMatrixWorld(true);return wIdx.map(i=>tipMesh.getVertexPosition(i,new THREE.Vector3()).applyMatrix4(tipMesh.matrixWorld))};
  // lowest point of the weapon in the world (every 4th weapon vertex)
  api.weaponLow=()=>{root.updateMatrixWorld(true);weaponPts(WV);let m=9;for(const p of WV)if(p.y<m)m=p.y;return m};
  // precomputed limb corrections (models/<id>-<stage>.lc.json, made by api.lcExport after playing every move)
  {const pre=CLIPS[id].noLimb?null:await loadLC(stage,id);if(pre&&pre.n===LC.sides.length){LC.pre=true;LC.ident=LC.sides.map(()=>[new THREE.Quaternion(),new THREE.Quaternion()])}if(pre&&pre.n===LC.sides.length)for(const [k,arr] of Object.entries(pre.c)){
      LC.cache.set(k,LC.sides.map((S,j)=>{const a=arr[j]||[0,0,0,1,0,0,0,1];return[new THREE.Quaternion(a[0],a[1],a[2],a[3]),new THREE.Quaternion(a[4],a[5],a[6],a[7])]}))}}
  api.lcExport=()=>{const c={};for(const [k,v] of LC.cache){const arr=v.map(([a,b])=>[a.x,a.y,a.z,a.w,b.x,b.y,b.z,b.w].map(x=>+x.toFixed(4)));
      if(arr.some(r=>Math.abs(r[3])<.99999||Math.abs(r[7])<.99999))c[k]=arr}return{n:LC.sides.length,c}};
  api.lcKeys=()=>LC.cache.size;
  api.play('idle');return api;
}
