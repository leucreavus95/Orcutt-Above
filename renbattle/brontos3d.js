// Brontos, the storm hammer knight, for the Realm's battles. Same controls as makeRen in ren3d.js.
// His model comes from Tripo. Every move was recorded from his approved 3D arena page, with its fixes already in it
// (both fists on the hammer, wide swings, planted feet, the fall), so here the clips only have to be played.
// Files: models/brontos-<stage>.glb (model, pose, walk, run) and models/brontos-<stage>.moves.glb (skills, hit, defeat).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over. Chain-Bolt Volley: the first of its swings
export const BRONTOS={slash:{beat:1.37,end:2.5},bolt:{beat:.78,end:1.9},ward:{beat:1.42,end:2.5},hit:{end:1.25},down:{end:2.6}};
// the middle of the hammer head, measured from the right hand's bone
const HEAD=[null,[-.058,.19,-.357],[-.348,.228,.195],[-.095,-.073,-.313]];
let DEC=null;
export async function decoder(){if(DEC)return DEC;let err;
  for(const u of['https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js','https://unpkg.com/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js'])
    try{const d=(await import(u)).MeshoptDecoder;await d.ready;return DEC=d}catch(e){err=e}
  throw err}
const files={};
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const[g,m]=await Promise.all([L.loadAsync(BASE+'models/brontos-'+stage+'.glb'),L.loadAsync(BASE+'models/brontos-'+stage+'.moves.glb')]);
  return{scene:g.scene,clips:[...g.animations,...m.animations]}})().catch(e=>{delete files[stage];throw e}))}

export async function makeBrontos(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const hand=o.getObjectByName('R_Hand'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=BRONTOS[name],a=A[name==='idle'?'pose':name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,
    play(name,{fade=.18,then='idle',done}={}){onDone=BRONTOS[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.fromArray(HEAD[stage]).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=BRONTOS[curName];
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
