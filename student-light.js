/* Student avatars that cost less in a game with several of them, and look the same (Hallway Karts).
   One student is about 75,000 triangles in a dozen pieces, and each piece was drawn twice: for the picture and for the shadow.
   - The shadow gets one shape of its own: all pieces joined and thinned out. What is left out is far smaller than a point of the shadow map.
   - far(true) puts on lighter copies of the pieces, for students so far away that no point of the picture changes.
   - Everything worn that is one plain color becomes one piece, with the colors on its points. It was about ten, each drawn by itself.
   The copies are made beside the page (realm-thin.js). Until they are ready, and where that does not work, everything is drawn as before.
   Call it once the student wears the whole look (after set). A later set() needs a new one. */
import * as THREE from './three.module.min.js';
import {copies} from './realm-light.js?v=202612251100';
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
// The plain pieces p joined to one, in the order they were drawn in. far: the lighter copy of a piece, if it has one. Its points are the same, so only the corners are kept twice
const plain=m=>{const a=m.material;return a.isMeshStandardMaterial&&!a.map&&!a.normalMap&&!a.transparent&&!a.alphaTest&&!a.alphaHash&&!a.flatShading&&!a.emissive.getHex()&&a.onBeforeCompile===THREE.Material.prototype.onBeforeCompile};
function oneCloth(p,far,skeleton,skin){const kinds=new Map(),out=[];
  for(const m of p){if(!plain(m))continue;const a=m.material,k=[a.type,a.roughness,a.metalness,a.side,m.renderOrder,m.receiveShadow].join();kinds.has(k)||kinds.set(k,[]);kinds.get(k).push(m)}
  for(const l of kinds.values()){if(l.length<2)continue;l.sort((a,b)=>a.material.id-b.material.id);const n=l.reduce((n,m)=>n+m.geometry.attributes.position.count,0),at=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),near=[],thin=[],v=new THREE.Vector4(),c=new THREE.Color();let e=0;
    for(const m of l){const g=m.geometry,{position:P,normal:N,color:C,skinIndex:I,skinWeight:W}=g.attributes,ix=g.index.array,end=Math.min(ix.length,g.drawRange.count),f=far(m);for(let i=0;i<end;i++)near.push(ix[i]+e);if(f)for(const q of f.index.array)thin.push(q+e);else for(let i=0;i<end;i++)thin.push(ix[i]+e);
      for(let i=0;i<P.count;i++,e++){at[e*3]=P.getX(i);at[e*3+1]=P.getY(i);at[e*3+2]=P.getZ(i);nor[e*3]=N.getX(i);nor[e*3+1]=N.getY(i);nor[e*3+2]=N.getZ(i);c.copy(m.material.color);if(C&&m.material.vertexColors){c.r*=C.getX(i);c.g*=C.getY(i);c.b*=C.getZ(i)}c.toArray(col,e*3);v.fromBufferAttribute(I,i).toArray(si,e*4);v.fromBufferAttribute(W,i).toArray(sw,e*4)}}
    const g=new THREE.BufferGeometry(),w=new THREE.BufferGeometry(),A={position:[at,3],normal:[nor,3],color:[col,3],skinIndex:[si,4],skinWeight:[sw,4]};for(const k in A){g.setAttribute(k,new THREE.BufferAttribute(...A[k]));w.setAttribute(k,g.attributes[k])}g.setIndex(near);w.setIndex(thin);
    const a=l[0].material.clone();a.name='worn';a.color.set('#ffffff');a.vertexColors=true;const m=new THREE.SkinnedMesh(g,a);m.frustumCulled=false;m.receiveShadow=l[0].receiveShadow;m.renderOrder=l[0].renderOrder;skin.parent.add(m);m.bind(skeleton,skin.bindMatrix);for(const o of l){o.visible=false;o.geometry.dispose()}out.push({m,g,K:[g,w],of:l})}
  return out}
// st: from makeStudent. shapes: from shadowShapes. ready(): called just before the old pieces stop throwing a shadow of their own
export function lightStudent(st,shapes,ready){const parts=[],swap=[],sides=new Map();let away=false,waits=1;
  // once the shadow has its own shape and every copy is there, the plain pieces become one
  const joined=()=>{if(waits)return;const of=m=>swap.find(s=>s.m===m),was=away;if(was)view.far(false);const one=oneCloth(parts,m=>of(m)&&of(m).K[1],skeleton,st.skin);for(const o of one)for(const m of o.of){const i=swap.indexOf(of(m));if(i>=0)swap.splice(i,1)}swap.push(...one);if(was)view.far(true)};
  st.skin.parent.traverse(o=>{if(o.isSkinnedMesh&&o.visible)parts.push(o)});const skeleton=oneSkeleton(parts);
  for(const m of parts){if(m.castShadow){const s=m.material.side;sides.has(s)||sides.set(s,[]);sides.get(s).push(m)}
    const g=m.geometry,n=Math.min(g.index.count,g.drawRange.count);if(n<3000)continue;
    let own=g;if(n<g.index.count){own=new THREE.BufferGeometry();for(const k in g.attributes)own.setAttribute(k,g.attributes[k]);own.setIndex(new THREE.BufferAttribute(g.index.array.slice(0,n),1))}
    waits++;const K=copies(own,FAR,()=>{waits--;joined()});swap.push({m,g,K})}
  const noses=Object.values(st.face.noses).filter(o=>o.visible);let left=sides.size;const made=[];
  for(const[side,p]of sides){copies(join(p),SHADE,q=>{const m=new THREE.SkinnedMesh(q,new THREE.MeshBasicMaterial({side}));m.frustumCulled=false;m.castShadow=true;m.visible=false;st.skin.parent.add(m);m.bind(skeleton,st.skin.bindMatrix);made.push(m);
      if(--left)return;ready&&ready();for(const o of[...p,...[...sides.values()].flat(),...noses])o.castShadow=false;for(const o of made)shapes.add(o);waits--;joined()})}
  const view={far(on){if(on===away)return;away=on;for(const{m,g,K}of swap)m.geometry=on&&K[1]||g;if(on&&swap.some(s=>!s.K[1]))away=null}};return view}
