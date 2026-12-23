// Lysa, the glassmaker, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// Her model comes from Tripo, and every move was written for her in code and saved as a clip, as in her approved 3D arena page.
// Files: models/lysa-<stage>.glb (model and all moves).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over; after: how fast it plays from there.
// Shardline: the spear leaves the lens. Prism Snare: the lid shuts. Glassfall: the window breaks, and hits .27 later
export const LYSA={slash:{beat:.78,end:1.6,after:1},bolt:{beat:1.18,end:2,after:1},ward:{beat:1.52,end:2.4,after:1},hit:{end:.85},down:{end:2.2}};
const CLIP={slash:'shard',bolt:'snare',ward:'fall'};
// the middle of the lens on each stage, seen from the bone of the hand that holds it
const LENS=[[.063,.0053,-.0238],[.0537,-.003,-.0342],[-.0705,-.0428,.0238]];
// the amber glass she wears lights up while she casts: [from, full, off again], in seconds of the move, and how strongly
const CHARGE={slash:[.1,.5,.78,1],bolt:[.4,.6,1.18,1],ward:[.12,.64,1.52,1]};
const files=shelf();
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/lysa-'+stage+'.glb');return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[stage];throw e}))}
function glowing(mat,power){const m=mat.clone();m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{s.uniforms.chg=power;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float chg;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat am=smoothstep(.18,.36,diffuseColor.r)*(1.-smoothstep(.27,.34,diffuseColor.g/max(diffuseColor.r,.01)))*(1.-smoothstep(.02,.08,diffuseColor.b));totalEmissiveRadiance+=vec3(1.,.27,.02)*am*(.08+.95*chg);')};
  m.customProgramCacheKey=()=>'lysa';return m}

export async function makeLysa(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene),power={value:0};root.add(o);o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.material=glowing(m.material,power)}});
  const hand=o.getObjectByName('R_Hand'),lens=new THREE.Vector3(...LENS[stage-1]),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=LYSA[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,grip:{tip:LENS[stage-1],butt:LENS[stage-1],dir:[0,0,1]},   // for her real 3D effects (fx/lysa.js)
    
    play(name,{fade=.18,then='idle',done}={}){onDone=LYSA[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},get clip(){return CLIP[curName]||curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // her moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(lens).applyMatrix4(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=LYSA[curName],C=CHARGE[curName],t=cur.time;power.value+=((C&&t>C[0]&&t<C[2]?C[3]*Math.min(1,(t-C[0])/(C[1]-C[0])):0)-power.value)*Math.min(1,dt*9);
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
