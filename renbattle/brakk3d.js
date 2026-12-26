// Brakk, the crab tideguard, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// His model comes from Tripo, and every move was written for him in code and saved as a clip, as in his approved 3D arena page.
// Files: models/brakk-<stage>.glb (model and all moves).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href,VER='?3';   // raise it (and NEW in realm-fig3d.js) when a model file changes
// the moment each skill lands (seconds into the move) and where the move is over. In Brine Snap that is when the water jaws open: his claw shuts .1 later
export const BRAKK={slash:{beat:.40,end:1.15},bolt:{beat:.36,end:1.25},ward:{beat:1.36,end:2.15},hit:{end:.85},down:{end:2.6,knees:1},thrown:{end:2.2},ride:{end:1.86}};   // ride: his way home in a bubble (brkHome, realm-arenafx.js)
const CLIP={slash:'guard',bolt:'snap',ward:'lunge'};
// the tip of the giant claw on each stage, in the model's own rest pose
const TOP=[[.184,.996,.31],[.192,1,.32],[.142,1,.292]];
const files=shelf();
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/brakk-'+stage+'.glb'+VER);let top=null;g.scene.updateMatrixWorld(true);
  g.scene.traverse(m=>{if(!m.isSkinnedMesh||top)return;const sk=m.skeleton;top=new THREE.Vector3(...TOP[stage-1]).applyMatrix4(sk.boneInverses[sk.bones.findIndex(b=>b.name==='R_Hand')])});
  return{scene:g.scene,clips:g.animations,top}})().catch(e=>{delete files[stage];throw e}))}

export async function makeBrakk(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const hand=o.getObjectByName('R_Hand'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=BRAKK[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,
    play(name,{fade=.18,then='idle',done}={}){onDone=BRAKK[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(F.top).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=BRAKK[curName];
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
