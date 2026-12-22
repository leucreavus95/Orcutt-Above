// The Realm's monsters for its battles. Same controls as makeRen in ren3d.js.
// Every monster is one model without stages (models/<name>.glb, the file the 3D world uses too), with all of its moves in it.
// To add one: an entry here, one in RL_MON3D (realm-images.js) and its skills in RL_ARENA (realm-arenafx.js).
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href;
// moves: slash and bolt are skills 1 and 2. clip: its name in the file. beat: when it lands (seconds). after: how fast the rest plays.
// body and top: the bones his health bar follows. hand: where his blow lands from
export const FOES={
  treant:{moves:{slash:{clip:'swat',beat:.62,end:1.92,after:1.15},bolt:{clip:'timber',beat:1.42,end:3.3,after:1.05},hit:{end:.93},down:{end:2.6}},body:'pHip',top:'pTop',hand:'pR_Hand'}};
const files={};
function load(name){return files[name]||(files[name]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/'+name+'.glb');return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[name];throw e}))}

export async function makeFoe(name){
  const D=FOES[name],M=D.moves,F=await load(name),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const bone=n=>o.getObjectByName(n),hand=bone(D.hand),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(name,fade){const m=M[name],a=A[name==='idle'?'pose':m&&m.clip||name];if(!a)return;
    a.reset();a.setLoop(m?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!m;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  const api={root,stage:1,mixer:mx,hand,body:bone(D.body),top:bone(D.top),
    play(name,{fade=.18,then='idle',done}={}){onDone=M[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the team
    weaponPos(v=new THREE.Vector3()){return hand.getWorldPosition(v)},
    update(dt){mx.update(dt);const m=M[curName];
      if(m&&onDone&&cur.time>=Math.min(m.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
