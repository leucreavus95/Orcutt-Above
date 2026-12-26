// Ren, the fire fox, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// Her rebuilt model comes from Tripo, and every move was written for her in code and saved as a clip, as in her approved 3D arena page.
// Files: models/renfire-<stage>.glb (model and all moves). The older models/ren-<stage>.glb are only used by the renbattle demo pages.
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over
export const RENFIRE={slash:{beat:.27,end:1.2},bolt:{beat:.735,end:1.55},ward:{beat:.885,end:2},hit:{end:.78},down:{end:2.6,knees:1},thrown:{end:2.2},ride:{end:2.06}};   // ride: her way home as a fox of fire (renHome, realm-arenafx.js)
const HER=['Hip','Spine02','NeckTwist01','Head','L_Ear','R_Ear','L_Upperarm','L_Forearm','L_Hand','R_Upperarm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot','Tail1','Tail2','Tail3','Tail4'];
let DEC=null;
async function decoder(){if(DEC)return DEC;const d=(await import('../three-meshopt.js')).MeshoptDecoder;await d.ready;return DEC=d}
// the tip of her blade, measured from the right hand's bone: the point furthest to her right in the pose of the art
function bladeTip(scene){let tip=null;scene.updateMatrixWorld(true);scene.traverse(m=>{if(!m.isSkinnedMesh||tip)return;
  const P=m.geometry.attributes.position,v=new THREE.Vector3(),sk=m.skeleton;let far=-Infinity;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix);if(v.z>far){far=v.z;tip=v.clone()}}
  tip.applyMatrix4(sk.boneInverses[sk.bones.findIndex(b=>b.name==='R_Hand')])});return tip}
const files=shelf(),VER='?4';   // raise it when a model file changes, and the same number in NEW in realm-fig3d.js
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/renfire-'+stage+'.glb'+VER);return{scene:g.scene,clips:g.animations,tip:bladeTip(g.scene)}})().catch(e=>{delete files[stage];throw e}))}

export async function makeRenfire(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const hand=o.getObjectByName('R_Hand'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  // where her joints are on the picture, for the fire that takes her shape (FOX_HER in realm-arenafx.js, same order; the last one is the tip of her blade)
  const zero=new THREE.Vector3(),marks=[...HER.map(n=>[o.getObjectByName(n),zero]),[hand,F.tip]];
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=RENFIRE[name],a=A[name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,marks,
    play(name,{fade=.18,then='idle',done}={}){onDone=RENFIRE[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // her moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(F.tip).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=RENFIRE[curName];
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
