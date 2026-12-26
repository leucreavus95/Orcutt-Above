/* What every 3D arcade game shares so that it opens fast and never stands still on a slow computer. The picture stays the same.
   Every kind of material needs its own program on the graphics card, and a small card takes about a tenth of a second for each. Whoever draws with one
   that isn't finished waits for it, and the page stands still. So the programs are asked for early, and nothing is drawn before they are finished.
   early(R,scene,camera)          at the start of loading: the card works on them while the students are downloaded and dressed
   await programs(R,scene,camera)  before the first picture: asks for what is still missing, and lets the page live until all are there
   also(R,what,camera,scene,target)  asks for the programs of a picture that goes somewhere else; await made(R) waits for them
   st.set(look,breath)             a student is dressed in small pieces, so the page never stands still for it
   fetchLooks(looks)              all files of these students are on their way at once, not the clothes after the body
   await programs(R,scene,camera,what)  the same for somebody new in the scene who wears something nobody wore before
   lighter(R,scene,camera,sun)    the programs of the picture without shadows, made during play. ask() starts it, step() once a picture, done: all are there
   nextStep(TIER,tier)            the next step that changes anything: on a screen of plain density some are the same */
import * as THREE from './three.module.min.js';
import {ahead} from './student3d.js?v=202612260623';
const LATE=9000,used=new WeakSet();
// true once every program is finished. Each finished one is opened, `most` in a turn, because its first use costs too
function opened(R,most){let all=true;for(const p of R.info.programs){if(used.has(p))continue;if(!p.isReady()||most--<=0){all=false;continue}used.add(p);p.getUniforms();p.getAttributes()}return all}
// The shadows are drawn with programs of their own, which compile() doesn't know: one for each way a thing that throws a shadow can be built
const SIDE={[THREE.FrontSide]:THREE.BackSide,[THREE.BackSide]:THREE.FrontSide,[THREE.DoubleSide]:THREE.DoubleSide};
const kept=new Map();   // by kind; without its material a program would go too
function shades(R,scene,camera,what){const L=new Map();what.traverse(o=>{const m=o.material;if(!o.isMesh||!o.castShadow||!m||m.length||o.customDepthMaterial)return;const map=m.map||null,k=[o.isSkinnedMesh,o.isInstancedMesh,!!o.instanceColor,!!map,m.side,Object.keys(o.geometry.attributes)].join();
    if(!kept.has(k)&&!L.has(k))L.set(k,Object.create(o,{material:{value:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:m.shadowSide??SIDE[m.side],map})}}))});
  if(!L.size)return;const was=R.getRenderTarget(),to=new THREE.WebGLRenderTarget(1,1);R.setRenderTarget(to);R.compile({traverse:f=>L.forEach(f),traverseVisible(){}},camera,{isScene:true,fog:null,environment:null,traverseVisible:f=>scene.traverseVisible(f)});R.setRenderTarget(was);to.dispose();L.forEach((o,k)=>kept.set(k,o))}
const ask=(R,scene,camera,what=scene)=>{shades(R,scene,camera,what);R.compile(what,camera,scene)};
export const breath=()=>new Promise(r=>setTimeout(r,0)),rest=()=>new Promise(r=>setTimeout(r,8));   // not requestAnimationFrame: that stops in a tab nobody looks at
export const early=(R,scene,camera,what)=>{ask(R,scene,camera,what)};
// for a picture into something else than the screen (a mirror, a photo): what is in it, its own scene for the light, and where it goes
export function also(R,what,camera,scene=what,target=null){const was=R.getRenderTarget();R.setRenderTarget(target);try{R.compile(what,camera,scene)}finally{R.setRenderTarget(was)}}
// painted pictures (faces, skin, signs) go to the graphics card one at a time, not all in the first picture they are seen in
async function painted(R,what){const L=new Set();what.traverse(o=>{for(const m of[o.material].flat())if(m)for(const k of['map','emissiveMap'])if(m[k]&&m[k].version&&!m[k].isRenderTargetTexture)L.add(m[k])});for(const t of L){const was=performance.now();R.initTexture(t);if(performance.now()-was>2)await breath()}}
export async function programs(R,scene,camera,what){ask(R,scene,camera,what);await painted(R,what||scene);await made(R)}
export async function made(R){const end=performance.now()+LATE;await rest();while(!opened(R,2)&&performance.now()<end)await rest()}
export const fetchLooks=looks=>{for(const l of looks)ahead(l)};
const none={traverse(){},traverseVisible(){}};
// only what takes light, and what is drawn from both sides one after the other: everything else keeps its program, and would wait for the new one if it was asked for.
// more: [camera, target] of other views of the same scene (a mirror). With them every program is looked up anew in every picture anyway
// others(): things that will be drawn with another material later on
export function lighter(R,scene,camera,sun,more=[],others=()=>[]){const lit={traverse:f=>{const g=o=>{const m=o.material;if(m&&(more.length||m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial||m.lights||m.transparent&&m.side===THREE.DoubleSide&&!m.forceSinglePass))f(o)};scene.traverse(g);others().forEach(g)},traverseVisible(){}};let since=0,done=false,list=[];
  // one of each kind is enough, a few in every picture
  const kind=o=>[o.material.id,o.isSkinnedMesh,o.isInstancedMesh,!!o.instanceColor,o.receiveShadow,Object.keys(o.geometry.attributes)].join();
  const some=l=>{const few={traverse:f=>l.forEach(f),traverseVisible(){}},was=sun.castShadow;sun.castShadow=false;try{R.compile(few,camera,scene);for(const[c,to]of more)also(R,few,c,scene,to)}finally{sun.castShadow=was;back()}};
  // three.js draws the shadows with the lights it noted last. Whoever turns them off or on says so here, or every shadow needs a new program once
  const back=()=>R.compile(none,camera,scene);
  return{get done(){return done},back,ask(){if(since)return;since=performance.now();const L=new Map();lit.traverse(o=>{const k=o.geometry&&kind(o);if(k&&!L.has(k))L.set(k,o)});list=[...L.values()]},
    step(){if(!since||done)return;if(list.length)some(list.splice(0,6));else done=opened(R,1)||performance.now()-since>LATE}}}
export const nextStep=(T,l)=>{let n=l+1;while(n<T.length-1&&T[n].join()===T[l].join())n++;return n};
