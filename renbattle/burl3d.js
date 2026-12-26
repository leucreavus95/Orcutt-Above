// Burl, the beaver builder, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// His model comes from Tripo, and every move was written for him in code and saved as a clip, as in his approved 3D arena page.
// Files: models/burl-<stage>.glb (model and all moves).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href,VER='?3';   // raise it (and NEW in realm-fig3d.js) when a model file changes
// the moment each skill lands (seconds into the move) and where the move is over. Timber Toss stamps at .42 and bats the log at its beat
export const BURL={slash:{beat:.445,end:1.5},bolt:{beat:.98,end:2,after:1.05},ward:{beat:.65,end:1.5},hit:{end:.85},down:{end:2.6,knees:1},thrown:{end:2.2},ride:{end:2.15}};   // ride: his way home on a rolling log (burlHome, realm-arenafx.js)
const CLIP={slash:'whack',bolt:'toss',ward:'wall'};
// the thick end of the trunk on each stage, in the model's own rest pose
const TOP=[[.11,.93,.31],[.049,.917,.286],[.051,.926,.264]];
const files=shelf();
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/burl-'+stage+'.glb'+VER);let top=null;g.scene.updateMatrixWorld(true);
  g.scene.traverse(m=>{if(!m.isSkinnedMesh||top)return;const sk=m.skeleton;top=new THREE.Vector3(...TOP[stage-1]).applyMatrix4(sk.boneInverses[sk.bones.findIndex(b=>b.name==='R_Hand')])});
  return{scene:g.scene,clips:g.animations,top}})().catch(e=>{delete files[stage];throw e}))}

export async function makeBurl(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const hand=o.getObjectByName('R_Hand'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=BURL[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,
    play(name,{fade=.18,then='idle',done}={}){onDone=BURL[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(F.top).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=BURL[curName];
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
