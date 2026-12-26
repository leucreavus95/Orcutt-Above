/* ================================================================
   PEOPLE OF THE REALM in 3D: villagers, quest givers, prisoners in
   the camps. Each is the student's own kind of body, dressed by
   realm-people.js, thinned to a light copy by realm-crowd.js.
   Nearly everybody's body lies ready in a file (realm-bodies.js): the far one is there first, the near one comes when they are close.
   They stand and breathe, and take no notice of a student (Albert, Dec 23, 2026) until that one talks to them: then talk() turns them to the student until they part.
   The ones of realm-walkers.js and realm-helpers.js also walk and run:
   of(group).speed says how fast. fixed: they don't even turn then. emo: a makeEmoter for their gestures,
   or anything with before() and step() that moves the bones after the clip. live: from how near they move at all (45 m); whoever walks always does, or they would slide.
   makeFolk().person(look) gives a group to put anywhere.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {lightBody,pause} from './realm-crowd.js?v=202612261155';
import {readyBody,fetchPeople,landOf} from './realm-bodies.js?v=202612261155';
import {ahead as fetchLook} from './student3d.js?v=202612261155';
import {gaitTo,gaitRate,gaitClip} from './student-gait.js?v=202612261155';
const TALL=1.65,CLOSE=16,SEEN=80,FETCH=170,TURN=5.5,at=new THREE.Vector3(),turnQ=new THREE.Quaternion(),ahead=new THREE.Vector3();
const cloth=new THREE.MeshLambertMaterial({vertexColors:true}),shade=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})();
const shadeG=new THREE.PlaneGeometry(.95,.95).rotateX(-Math.PI/2);
export function makeFolk({scene}){
  const all=new Set(),line=[];let busy=0;
  // bodies are made one after another, the nearest first, and only once someone is near enough to be seen
  // Who has no ready-made body is dressed here. Two at a time, as one can be dressed while the other's body is thinned out, and the clothes of the next few are fetched meanwhile
  async function work(){if(busy>1)return;busy++;while(line.length){line.sort((a,b)=>b.d-a.d);for(const o of line.slice(-5))if(!o.sent&&!o.land){o.sent=true;fetchLook(o.look)}
    const o=line.pop();if(all.has(o))await build(o).catch(e=>console.warn('Villager',e));o.asked=2;if(o.land)await pause()}busy--}
  async function build(o){const quick=readyBody(o.look),b=await(quick?quick.catch(e=>{console.warn('Ready-made body',e);return lightBody(o.look)}):lightBody(o.look)),st=b.st,body=st.skin.parent,names=st.skin.skeleton.bones,rig=new THREE.Group();if(!all.has(o)){if(b.own)drop(b);return}
    rig.position.copy(body.position);rig.quaternion.copy(body.quaternion);rig.scale.copy(body.scale);
    const top=names.find(n=>!n.parent.isBone),bones={},copy=n=>{const c=bones[n.name]=new THREE.Bone();c.name=n.name;c.position.copy(n.position);c.quaternion.copy(n.quaternion);c.scale.copy(n.scale);for(const k of n.children)if(k.isBone)c.add(copy(k));return c};
    rig.add(copy(top));const sk=new THREE.Skeleton(names.map(n=>bones[n.name]),st.skin.skeleton.boneInverses);
    const mesh=geo=>{const m=new THREE.SkinnedMesh(geo,cloth);m.bind(sk,st.skin.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;rig.add(m);return m};
    o.near=mesh(b.near||b.far);o.whole=!!b.near;o.near.castShadow=true;o.far=mesh(b.far);
    const s=st.face.sheet,f=o.face=new THREE.Mesh(s.geometry,new THREE.MeshLambertMaterial({map:b.face,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));f.matrixAutoUpdate=false;f.matrix.copy(s.matrix);f.frustumCulled=false;bones.Head.add(f);
    rig.scale.multiplyScalar(TALL);rig.position.multiplyScalar(TALL);o.turn.add(rig);o.sk=sk;o.body=b;
    o.mx=new THREE.AnimationMixer(rig);o.acts=Object.fromEntries(['idle','walk','run'].map(k=>[k,o.mx.clipAction(gaitClip(k,st.clips).getClip())]));o.cur=o.acts.idle;o.cur.play();o.mx.update(Math.random()*3);o.ready=true}
  // the near body of somebody who has only the far one so far, which stands in for it meanwhile
  function finer(o){o.finer=true;const b=o.body;b.nearer().then(g=>{if(all.has(o))o.near.geometry=g;else if(b.own)g.dispose()}).catch(e=>console.warn('Near body',e)).then(()=>{o.whole=true})}
  const drop=b=>{if(b.near)b.near.dispose();b.far.dispose();b.face.dispose()};
  function person(look){const g=new THREE.Group(),turn=new THREE.Group(),sh=new THREE.Mesh(shadeG,shade);sh.position.y=.04;g.add(turn,sh);all.add({look,g,turn,land:landOf(look),yaw:0,ready:false,asked:false,late:0,speed:0,close:CLOSE});return g}
  const of=g=>{for(const o of all)if(o.g===g)return o};
  // someone whose group was taken out of the world is let go
  const inWorld=g=>{for(let n=g;n;n=n.parent)if(n===scene)return true;return false};
  function gone(o){all.delete(o);if(!o.ready)return;o.sk.dispose();o.face.material.dispose();if(o.body.own)drop(o.body)}
  // the student talks to whoever stands right here
  function talk(me){let b=null,m=4;for(const o of all)if(!o.fixed&&o.ready&&o.turn.visible&&o.d<m){m=o.d;b=o}if(b)b.talk=true}
  function step(dt,me,far=FETCH){for(const o of all){
    if(!inWorld(o.g)){if((o.late+=dt)>2)gone(o);continue}o.late=0;
    o.g.getWorldPosition(at);const d=o.d=Math.hypot(me.x-at.x,me.z-at.z);
    if(o.land&&!o.sent&&d<Math.min(FETCH,Math.max(SEEN,far))){o.sent=true;fetchPeople(o.land)}
    if(!o.ready){if(!o.asked&&d<SEEN){o.asked=1;line.push(o);work()}continue}
    if(!o.whole&&!o.finer&&d<o.close+14)finer(o);
    o.turn.visible=d<SEEN+15;if(!o.turn.visible)continue;
    o.near.visible=d<o.close;o.far.visible=!o.near.visible;o.face.visible=d<34;
    // the way they stand, or toward the student who talks to them
    const gait=o.speed>2.4?'run':o.speed>.12?'walk':'idle';if(o.cur!==o.acts[gait])o.cur=gaitTo(o.cur,o.acts[gait],.25);o.cur.timeScale=gaitRate(gait,o.speed);
    let want=0;if(d>TURN)o.talk=false;if(o.talk&&gait==='idle'&&d>.3){o.g.getWorldQuaternion(turnQ);ahead.set(0,0,1).applyQuaternion(turnQ);want=Math.atan2(me.x-at.x,me.z-at.z)-Math.atan2(ahead.x,ahead.z)}
    const w=Math.atan2(Math.sin(want-o.yaw),Math.cos(want-o.yaw));o.yaw+=w*Math.min(1,dt*4);o.turn.rotation.y=o.yaw;
    if(d<(o.live||45)||o.speed>.05){if(o.emo)o.emo.before();o.mx.update(dt);if(o.emo)o.emo.step(dt,o.speed>.8)}}}
  // is everyone within r metres dressed, and those close by with their near body? A loading picture waits for that
  const dressed=r=>{for(const o of all)if(!o.late&&o.d<r&&(o.ready?!o.whole&&o.d<o.close:o.asked!==2))return false;return true};
  return{person,step,talk,all,of,dressed}}
