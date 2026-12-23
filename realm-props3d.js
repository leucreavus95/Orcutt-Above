/* Things in the 3D arena that are not fighters: the Leviathan's harbor bells, and what the bosses' Cataclysms bring down on the team
   (RlProp3 at the end: gavel, fangs of ice, eraser; realm-bossfx.js moves them).
   A box of the battle screen asks for one with data-prop="<name>". It stands on that box's place on the floor, in the same picture as the
   fighters, so they pass in front of it and behind it like behind any real thing, and it gets the light and the shadows of the arena.
   data-up="0": under the floor. data-ring="1": the bell swings and shines. Until a model is there, the painted picture of the box shows. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {clone} from './three-skel.js';
import {decoder} from './renbattle/brontos3d.js';

const BASE=new URL('.',import.meta.url).href;
// file, and its height in the units of the arena (a fighter's square is BH.man high). swing: the part that hangs and moves
const PROPS={seabell:{file:'models/realm/seabell.glb',tall:2.75,swing:'swing',shine:'#ffae2e'}};
const files={},all=new Map();
const load=n=>files[n]||(files[n]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());const s=(await L.loadAsync(BASE+(PROPS[n]?PROPS[n].file:`models/realm/${n}.glb`))).scene,b=new THREE.Box3().setFromObject(s);return{s,h:b.max.y}})().catch(e=>{setTimeout(()=>delete files[n],4000);console.warn('no model',n,e);return null}));

async function make(scene,el,name){const it={el,name,up:0,t:Math.random()*9,push:0,glow:0};all.set(el,it);const f=await load(name);if(!f){all.delete(el);return}if(all.get(el)!==it)return;
  it.o=clone(f.s);it.k=PROPS[name].tall/f.h;it.o.scale.setScalar(it.k);it.swing=it.o.getObjectByName(PROPS[name].swing);it.mats=[];
  it.o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=5});
  if(it.swing)it.swing.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.set(PROPS[name].shine);m.material.emissiveIntensity=0;it.mats.push(m.material)}});
  scene.add(it.o);el.classList.add('prop3')}
function drop(scene,it){all.delete(it.el);it.el.classList.remove('prop3');if(it.o)scene.remove(it.o);if(it.mats)it.mats.forEach(m=>m.dispose())}
export const clear=scene=>{for(const it of[...all.values()])drop(scene,it);for(const o of[...loose])RlProp3.drop(o);stage=null};
// once for every picture. floor: how high the ground is at a place
export function place(scene,dt,floor){stage=scene;early();for(const o of[...loose])if(performance.now()-o.userData.seen>1500)RlProp3.drop(o);   // its move was broken off
  for(const it of[...all.values()])if(!it.el.isConnected||it.el.dataset.prop!==it.name)drop(scene,it);
  for(const el of document.querySelectorAll('.rlb-u[data-prop]'))if(!all.has(el))make(scene,el,el.dataset.prop);
  for(const it of all.values()){const A=BH_AZ[it.el.id.slice(4)];if(!it.o)continue;if(!A){it.o.visible=false;continue}const d=it.el.dataset,up=d.up!=='0',ring=d.ring==='1';
    it.up+=((up?1:0)-it.up)*(1-Math.exp(-dt*(up?7:5)));it.o.visible=it.up>.02;if(!it.o.visible)continue;
    it.o.position.set(A.x,floor(A.x,A.z)-(1-it.up)*PROPS[it.name].tall*1.08,A.z);
    // a blow sets it swinging; once it rings it does not stop
    const hit=it.el.classList.contains('hit');if(hit&&!it.hit)it.push=1;it.hit=hit;it.push+=((ring?.8:0)-it.push)*(1-Math.exp(-dt*(ring?6:1.3)));it.t+=dt;
    if(it.swing)it.swing.rotation.z=Math.sin(it.t*(ring?6.2:5))*.36*it.push;
    it.glow+=((ring?1:0)-it.glow)*(1-Math.exp(-dt*5));for(const m of it.mats)m.emissiveIntensity=.62*it.glow*(.85+.15*Math.sin(it.t*6.2))}}

/* ---------- things a boss's move brings with it ---------- */
const MOVES={'The Gilded Arbiter':'gavel','The Eraser Wraith':'eraser','Frostfang the Snowbound':'icefang'},got={},loose=new Set();
let stage=null,known=null;
// a boss who needs one is in this battle: fetch it before his turn
function early(){const b=typeof rlUI==='function'&&rlUI().b,B=b&&b.B;if(!B||B===known)return;known=B;for(const u of[...B.side[1],...(B.waves||[]).flat()]){const n=MOVES[u.name];if(n&&!got[n])load(n).then(f=>{if(f)got[n]=f.s})}}
export const RlProp3=window.RlProp3={
  // can it be shown now? If not, the move draws a simple picture of it instead
  has:n=>!!(stage&&got[n]),
  add(n){const o=clone(got[n]);o.userData.mats=[];o.traverse(m=>{if(!m.isMesh)return;m.material=m.material.clone();o.userData.mats.push(m.material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=6});o.rotation.order='YXZ';o.userData.seen=performance.now();o.visible=false;loose.add(o);stage.add(o);return o},
  // at: place, turn: [x, y, z] in radians, size: a number or [x, y, z], a: opacity
  set(o,at,turn,size,a=1){o.visible=a>.01;o.userData.seen=performance.now();o.position.set(...at);o.rotation.set(...turn);if(Array.isArray(size))o.scale.set(...size);else o.scale.setScalar(size);for(const m of o.userData.mats){if(m.transparent!==a<.99){m.transparent=a<.99;m.needsUpdate=true}m.opacity=a}},
  drop(o){loose.delete(o);if(o.parent)o.parent.remove(o);for(const m of o.userData.mats)m.dispose()}};
