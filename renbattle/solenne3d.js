// Solenne, the phoenix archer, for the Realm's battles. Same controls as every other fighter (used by realm-fig3d.js).
// Her model comes from Tripo, and every move was written for her in code and saved as a clip, as in her approved 3D arena page. The bowstring and the arrows are parts of it.
// Files: models/solenne-<stage>.glb (model and all moves).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href;
// the moment each skill lands (seconds into the move) and where the move is over; after: how fast it plays from there.
// Sunflare Arrow and Feather Volley: the arrows leave the string. Phoenix Rain: everything lands (she grabs at .88, drops at 1.62, shoots at 2.02).
// Her clips hold no height: the battle lifts her picture while she flies (solFly in realm-arenafx.js)
export const SOLENNE={slash:{beat:.92,end:1.68,after:1},bolt:{beat:1.12,end:2.18,after:1},ward:{beat:2.1,end:3.78,after:1},hit:{end:.85},down:{end:2.6,knees:1},thrown:{end:2.2}};
const CLIP={slash:'arrow',bolt:'volley',ward:'rain'};
// the points of her arrows, seen from their nocks: the big one, then the fan of four, on each stage
const TIP=[[[0.244,-0.04,-0.411],[0.186,-0.101,-0.303],[0.188,-0.054,-0.314],[0.187,-0.007,-0.319],[0.183,0.041,-0.319]],[[0.23,-0.02,-0.421],[0.18,-0.087,-0.312],[0.179,-0.04,-0.322],[0.175,0.008,-0.326],[0.168,0.056,-0.325]],[[0.174,-0.056,-0.444],[0.132,-0.114,-0.326],[0.134,-0.067,-0.338],[0.134,-0.02,-0.344],[0.132,0.028,-0.345]]];
// her gems and feather tips light up while she casts: [from, full, off again], in seconds of the move, and how strongly
const CHARGE={slash:[.1,.5,.95,1],bolt:[.2,.5,1.15,1],ward:[.2,.5,2.2,1]};
const files=shelf();
function load(stage){return files[stage]||(files[stage]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/solenne-'+stage+'.glb?2');return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[stage];throw e}))}
function glowing(mat,power){const m=mat.clone();m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{s.uniforms.chg=power;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float chg;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat hot=smoothstep(.22,.5,diffuseColor.r)*(1.-smoothstep(.40,.52,diffuseColor.g/max(diffuseColor.r,.01)))*(1.-smoothstep(.03,.12,diffuseColor.b));totalEmissiveRadiance+=vec3(1.,.24,.03)*hot*(.04+.55*chg);')};
  m.customProgramCacheKey=()=>'solenne';return m}

export async function makeSolenne(stage){
  const F=await load(stage),root=new THREE.Group(),o=skelClone(F.scene),power={value:0};root.add(o);o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.material=glowing(m.material,power)}});
  const B=n=>o.getObjectByName(n),V=v=>new THREE.Vector3(...v),hand=B('Nock'),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const M=SOLENNE[name],a=A[CLIP[name]||name];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage,mixer:mx,hand,tall:.9,open:B('L_ToeBase'),
    marks:[...['R_W3','L_W3'].map(n=>[B(n),V([0,.1,0])]),...TIP[stage-1].map((v,i)=>[B('Arrow'+i),V(v)])],   // wing tips, arrow points
    play(name,{fade=.18,then='idle',done}={}){onDone=SOLENNE[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // her moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.setFromMatrixPosition(hand.matrixWorld)},
    update(dt){mx.update(dt);const M=SOLENNE[curName],C=CHARGE[curName],t=cur.time;power.value+=((C&&t>C[0]&&t<C[2]?C[3]*Math.min(1,(t-C[0])/(C[1]-C[0])):0)-power.value)*Math.min(1,dt*9);
      if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
