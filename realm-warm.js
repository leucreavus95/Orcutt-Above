/* ============================================================
   DRAWING PROGRAMS MADE AHEAD. Every kind of material needs its own
   program on the graphics card. A small one, as in a Chromebook,
   stands still for about a tenth of a second while it makes one, so
   each new kind of monster, house or camp stopped the picture when it
   came near (Albert's speed test, Dec 24). On a slow computer they are
   all made behind the first loading picture now. They are asked for
   before the page builds the land, so the graphics card works on them
   on the side meanwhile. Each one that is ready is drawn once, with a
   shape without any size, because its first drawing costs too. Should
   the loading picture go first, the rest is drawn while the student
   stands still.
   A new kind of material in the world gets a line in list() below.
   kinds.js (project files, optimization/run-stutter) walks through a land and names those missing.
   ============================================================ */
import * as THREE from './three.module.min.js';
import {FOE_SKIN,foeSkin} from './realm-foeskin.js?v=202612261324';

export function makeWarm({renderer,camera,scene,me,seeThrough,tiled,campMats,houses,cutMat}){
  // three points in one spot: nothing is painted
  const G=new THREE.BufferGeometry(),n=3,set=(k,size,v,T=Float32Array)=>G.setAttribute(k,new THREE.BufferAttribute(new T(n*size).fill(v),size));
  set('position',3,0);set('normal',3,.5);set('uv',2,.5);set('color',3,1);set('cap',1,0);set('skinIndex',4,0,Uint16Array);set('skinWeight',4,.25);G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1);
  const pic=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);pic.colorSpace=THREE.SRGBColorSpace;pic.needsUpdate=true;
  const bone=new THREE.Bone(),bones=new THREE.Skeleton([bone]),L=o=>new THREE.MeshLambertMaterial(o),B=o=>new THREE.MeshBasicMaterial(o),S=o=>new THREE.MeshStandardMaterial({map:pic,...o}),D=THREE.DoubleSide,lit={map:pic,emissive:'#fff',emissiveMap:pic};
  const seen=m=>{m.userData.key=m.customProgramCacheKey();return seeThrough(m)};
  const plain=(m,o)=>new THREE.Mesh(G,Object.assign(m,o)),many=(m,c)=>{const q=new THREE.InstancedMesh(G,m,1);q.setMatrixAt(0,new THREE.Matrix4());if(c)q.setColorAt(0,new THREE.Color());return q},skin=m=>{const q=new THREE.SkinnedMesh(G,m);q.add(bone.clone());q.bind(new THREE.Skeleton([q.children[0]]));return q};
  function list(){const out=[],put=(...q)=>out.push(...q);
    // things of one color, of painted wood, with their own picture, glowing ones
    put(plain(L()),plain(L({side:D})),plain(seeThrough(L({side:D}))),plain(L({side:THREE.BackSide})),plain(L({map:pic})),many(L({map:pic})),plain(L(lit)),plain(seeThrough(L(lit))),many(seeThrough(L(lit))),plain(L({flatShading:true})),many(L({flatShading:true,side:D}),1),plain(seeThrough(L({map:pic}))),many(seeThrough(L({map:pic}))),plain(cutMat(pic,'#fff','#fff',0)),plain(cutMat(pic,'#fff','#fff',.5)));
    put(plain(B()),plain(B({side:D})),plain(B({vertexColors:true})),plain(B({transparent:true})),plain(B({transparent:true,side:D})),plain(tiled('#fff','paving',2)));
    for(const k of['snow','wood','hay','glass','glow'])put(plain(campMats(k)));
    for(const m of houses(pic))put(plain(m));
    // monsters in the colors of every land, those of the great ones, and those who keep a place, which turn see-through
    put(skin(S()),skin(seen(S())),skin(S({side:D,emissive:'#fff',emissiveMap:pic})),skin(S({transparent:true})),skin(S({side:D,transparent:true})));   // the bandit of the roads comes out of thin air
    for(const k in FOE_SKIN)for(const r of[...Object.keys(FOE_SKIN[k].tint),...(FOE_SKIN[k].own?['']:[])])for(const name of FOE_SKIN[k].fire?['','fire']:k==='papergolem'?['','bookgolem']:[''])for(const see of FOE_SKIN[k].fire?[0]:[0,1]){
      const q=skin(S({name,side:FOE_SKIN[k].fire?D:THREE.FrontSide}));foeSkin(THREE.Color,q,k,r);if(see)seen(q.material);put(q)}
    const had=new Set();return out.filter(q=>{const m=q.material,k=[q.type,!!q.isInstancedMesh,!!q.instanceColor,m.flatShading,m.type,m.side,m.transparent,m.vertexColors,!!m.map,!!m.emissiveMap,m.customProgramCacheKey()].join();return!had.has(k)&&had.add(k)})}
  const LATE=8000,MANY=6;let todo=null,now=[],asked=0;
  // is its program there? After LATE ms it is drawn all the same, and the page waits for it
  const ready=q=>{const p=renderer.properties.get(q.material).currentProgram;return!p||p.isReady()||performance.now()-asked>LATE};
  const clear=()=>{for(const q of now)scene.remove(q);now.length=0};
  // asks for the programs of the first `n`, or of all, and waits for none. They are made in the order asked
  let sure=0;
  function start(n=1e9){if(!todo)todo=list();if(sure>=todo.length)return;asked=performance.now();const all=new THREE.Group(),L=todo.slice(sure,n);sure+=L.length;all.add(...L);renderer.compile(all,camera,scene);all.clear()}
  return{start,get left(){return todo?todo.length+now.length:1},
    // before a picture is drawn: puts up to `most` of those that are ready into it. The materials stay, or their programs would go with them
    step(most=MANY){if(!sure||sure<todo.length)start();clear();for(let i=0;i<todo.length&&now.length<most;i++)if(ready(todo[i])){const q=todo.splice(i--,1)[0];sure--;q.userData.sure=true;q.frustumCulled=false;q.receiveShadow=true;q.position.set(me.x,0,me.z);scene.add(q);now.push(q)}},
    // the loading picture went before all was done
    stop:clear}}
