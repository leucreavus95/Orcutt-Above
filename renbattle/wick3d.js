// Wick, the candle, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// His model comes from Tripo, and every move was written for him in code and saved as a clip, as in his approved 3D arena page.
// Files: models/wick-<stage>.glb (model and all moves). The flame on his wick is drawn by code: wick-flame.js.
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';
import {addFlame} from './wick-flame.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over. Ember Spit throws two more embers after its beat
export const WICK={slash:{beat:.62,end:1.5},bolt:{beat:.71,end:1.7,after:1},ward:{beat:.8,end:1.8},hit:{end:.85},down:{end:2.6,knees:1},thrown:{end:2.2}};
const CLIP={slash:'glob',bolt:'spit',ward:'flick'};
// the middle of the snuffer's mouth on each stage, in the model's own rest pose
const MOUTH=[[.177,.646,.297],[.113,.616,.268],[.132,.574,.326]];
const VER='?8';   // raise it (and NEW in realm-fig3d.js) when a model file changes
const files=shelf();
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/wick-'+stage+'.glb'+VER);let mouth=null;g.scene.updateMatrixWorld(true);
  g.scene.traverse(m=>{if(!m.isSkinnedMesh||mouth)return;const sk=m.skeleton;mouth=new THREE.Vector3(...MOUTH[stage-1]).applyMatrix4(sk.boneInverses[sk.bones.findIndex(b=>b.name==='R_Hand')])});
  return{scene:g.scene,clips:g.animations,mouth}})().catch(e=>{delete files[stage];throw e}))}

export async function makeWick(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const hand=o.getObjectByName('R_Hand'),wick=o.getObjectByName('Flame'),flame=addFlame(o,.3),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=WICK[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  // his flame swells before he throws fire, and goes out when he falls
  function burn(){const t=cur.time;flame.lit=!(/down|thrown/.test(curName)&&t>.12);
    flame.swell=curName==='ward'?(t<.62?1+.35*t/.62:t<1.1?1.4:1.1):curName==='bolt'?(t<.7?1+.35*t/.7:t<1.1?1.15:.85):1}
  const api={root,stage,mixer:mx,hand,
    play(name,{fade=.18,then='idle',done}={}){onDone=WICK[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(F.mouth).applyMatrix4(hand.matrixWorld)},
    // the flame, and the place just above it where his health bar may start
    firePos(v=new THREE.Vector3(),up=.1){return wick.getWorldPosition(v).setY(v.y+up)},
    update(dt){mx.update(dt);burn();const M=WICK[curName];
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
