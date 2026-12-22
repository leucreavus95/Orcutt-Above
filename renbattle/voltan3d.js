// Voltan, the lynx striker, for the Realm's battles. Same controls as makeRen in ren3d.js.
// His model comes from Tripo, and every move was written for him in code and saved as a clip, as in his approved 3D arena page.
// Files: models/voltan-<stage>.glb (model and all moves).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over; after: how fast it plays from there.
// home_...: the way home after a blow, for a short and a long run. realm-arenafx.js (voltHome) moves him along with it
export const VOLTAN={slash:{beat:.44,end:1.2,after:1},bolt:{beat:.92,end:1.7,after:1},ward:{beat:1.36,end:2.1,after:1},hit:{end:.85},down:{end:2.2},
  home_fist1:{end:3.05},home_fist2:{end:3.05},home_storm1:{end:3.05},home_storm2:{end:3.05}};
const CLIP={slash:'fist',bolt:'chain',ward:'storm'};
// the striking plate of each gauntlet, seen from its hand bone, on each stage
const PLATE=[[[0.0445,0.1068,-0.0214],[0.0464,0.1049,0.0261]],[[0.0089,0.0836,-0.0633],[-0.0289,-0.0089,-0.1008]],[[0.0302,0.0701,-0.081],[0.0871,0.068,-0.0138]]];
// how bright the bolts on his gauntlets are: they light up while he charges. [from, to, off again], in seconds of the move
const CHARGE={slash:[.06,.4,.5],bolt:[.5,.6,1],ward:[.1,.45,1.4]};
const files={};
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/voltan-'+stage+'.glb');return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[stage];throw e}))}
function glowing(mat,power){const m=mat.clone();m.onBeforeCompile=s=>{s.uniforms.chg=power;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float chg;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat cy=smoothstep(.16,.34,diffuseColor.g)*smoothstep(.18,.36,diffuseColor.b-diffuseColor.r);totalEmissiveRadiance+=vec3(.12,.62,1.)*cy*(.28+1.5*chg);')};
  m.customProgramCacheKey=()=>'voltan';return m}

export async function makeVoltan(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene),power={value:0};root.add(o);o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.material=glowing(m.material,power)}});
  const hand=o.getObjectByName('R_Hand'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  const [L,R]=PLATE[stage-1].map(p=>new THREE.Vector3(...p)),open=new THREE.Object3D();open.position.copy(L);o.getObjectByName('L_Hand').add(open);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=VOLTAN[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,open,
    play(name,{fade=.18,then='idle',done}={}){onDone=VOLTAN[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(R).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=VOLTAN[curName],C=CHARGE[curName],t=cur.time;power.value+=((C&&t>C[0]&&t<C[2]?Math.min(1,(t-C[0])/(C[1]-C[0])):0)-power.value)*Math.min(1,dt*9);
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
