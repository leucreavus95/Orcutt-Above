/* Student avatars that cost less in a game with several of them, and look the same (Hallway Karts).
   One student is about 75,000 triangles in a dozen pieces, and each piece was drawn twice: for the picture and for the shadow.
   - The shadow gets one shape of its own: all pieces joined and thinned out. What is left out is far smaller than a point of the shadow map.
   - far(true) puts on lighter copies of the pieces, for students so far away that no point of the picture changes.
   The copies are made beside the page (realm-thin.js). Until they are ready, and where that does not work, everything is drawn as before.
   Call it once the student wears the whole look (after set). A later set() needs a new one. */
import * as THREE from './three.module.min.js';
import {copies} from './realm-light.js?v=202612242306';
const SHADE=[[7000,.003]],FAR=[[0,.0022]];
// the shapes that only the shadow sees: three.js notes what is in the picture before it comes to the shadows, so what shows in between is seen by them alone
export function shadowShapes(renderer){const S=renderer.shadowMap,draw=S.render,L=new Set();S.render=function(...a){for(const m of L)m.visible=true;try{draw.apply(this,a)}finally{for(const m of L)m.visible=false}};return L}
// all pieces p hang on one set of bones from now on, so it is worked out and sent to the graphics card once for each picture
function oneSkeleton(p){const bones=[],inv=[],to=p.map(m=>m.skeleton.bones.map((b,i)=>{const e=m.skeleton.boneInverses[i].elements;let k=bones.findIndex((q,j)=>q===b&&inv[j].elements.every((v,n)=>Math.abs(v-e[n])<1e-6));if(k<0){k=bones.push(b)-1;inv.push(m.skeleton.boneInverses[i])}return k})),one=new THREE.Skeleton(bones,inv),v=new THREE.Vector4();
  p.forEach((m,i)=>{if(to[i].some((k,j)=>k!==j)){const A=m.geometry.attributes.skinIndex,N=new Uint16Array(A.count*4);for(let q=0;q<A.count;q++){v.fromBufferAttribute(A,q);N.set([to[i][v.x]||0,to[i][v.y]||0,to[i][v.z]||0,to[i][v.w]||0],q*4)}m.geometry.setAttribute('skinIndex',new THREE.BufferAttribute(N,4))}m.bind(one,m.bindMatrix)});return one}
// the pieces p joined to one shape. Points that lie on each other and move together become one
function join(p){const at=[],si=[],sw=[],ix=[],seen=new Map(),v=new THREE.Vector4(),w=new THREE.Vector4();
  for(const m of p){const g=m.geometry,P=g.attributes.position,I=g.index.array,end=Math.min(I.length,g.drawRange.count),own=new Int32Array(P.count).fill(-1);
    for(let i=0;i<end;i++){const q=I[i];if(own[q]<0){const x=P.getX(q),y=P.getY(q),z=P.getZ(q);v.fromBufferAttribute(g.attributes.skinIndex,q);w.fromBufferAttribute(g.attributes.skinWeight,q);
        const key=Math.round(x*2e4)+','+Math.round(y*2e4)+','+Math.round(z*2e4)+','+v.x+','+Math.round(w.x*50);let k=seen.get(key);
        if(k===undefined){seen.set(key,k=at.length/3);at.push(x,y,z);si.push(v.x,v.y,v.z,v.w);sw.push(w.x,w.y,w.z,w.w)}own[q]=k}
      ix.push(own[q])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(ix);return g}
// st: from makeStudent. shapes: from shadowShapes. ready(): called just before the old pieces stop throwing a shadow of their own
export function lightStudent(st,shapes,ready){const parts=[],swap=[],sides=new Map();let away=false;
  st.skin.parent.traverse(o=>{if(o.isSkinnedMesh&&o.visible)parts.push(o)});const skeleton=oneSkeleton(parts);
  for(const m of parts){if(m.castShadow){const s=m.material.side;sides.has(s)||sides.set(s,[]);sides.get(s).push(m)}
    const g=m.geometry,n=Math.min(g.index.count,g.drawRange.count);if(n<3000)continue;
    let own=g;if(n<g.index.count){own=new THREE.BufferGeometry();for(const k in g.attributes)own.setAttribute(k,g.attributes[k]);own.setIndex(new THREE.BufferAttribute(g.index.array.slice(0,n),1))}
    swap.push({m,g,K:copies(own,FAR)})}
  const noses=Object.values(st.face.noses).filter(o=>o.visible);let left=sides.size;const made=[];
  for(const[side,p]of sides){copies(join(p),SHADE,q=>{const m=new THREE.SkinnedMesh(q,new THREE.MeshBasicMaterial({side}));m.frustumCulled=false;m.castShadow=true;m.visible=false;st.skin.parent.add(m);m.bind(skeleton,st.skin.bindMatrix);made.push(m);
      if(--left)return;ready&&ready();for(const o of[...p,...[...sides.values()].flat(),...noses])o.castShadow=false;for(const o of made)shapes.add(o)})}
  return{far(on){if(on===away)return;away=on;for(const{m,g,K}of swap)m.geometry=on&&K[1]||g;if(on&&swap.some(s=>!s.K[1]))away=null}}}
