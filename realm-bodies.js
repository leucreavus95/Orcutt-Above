/* ================================================================
   READY-MADE BODIES for the people of the Realm. Dressing somebody
   takes a slow computer half a second or more, so whoever is known
   beforehand (villagers, quest givers, merchants, race keepers) is
   dressed once by tools/people/bake.js and kept in models/people:
   one file for each land with everyone's far body and face, and one
   with their near bodies. realm-bodylist.js, written by the same tool,
   says who is in which file, by their look.
   Whoever isn't in there, like a student, is dressed on the spot by
   realm-crowd.js. So a changed look is never wrong, only slower.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {MeshoptDecoder as Unpack} from './three-meshopt.js';
import {bareBody} from './student3d.js?v=202612242113';
import {BODIES,STAMP} from './realm-bodylist.js?v=202612242113';
const mark=look=>{let h=2166136261;for(const c of JSON.stringify(look))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};
const files={};   // name -> the promise of {head, bin}
const file=name=>files[name]??=fetch(new URL(`models/people/${name}.bin?v=${STAMP}`,import.meta.url)).then(r=>{if(!r.ok)throw Error(name+' '+r.status);return Promise.all([r.arrayBuffer(),Unpack.ready])})
  .then(([b])=>{const n=new DataView(b).getUint32(0,true);return{head:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),bin:new Uint8Array(b,4+n)}}).catch(e=>{setTimeout(()=>{delete files[name]},5000);throw e});
const quiet=p=>{p.catch(()=>{})};
// starts the downloads for a land, or for the land of somebody: their far bodies, and with near the others too
export function fetchPeople(land,near){if(!Object.values(BODIES).some(q=>q[0]===land))return;quiet(file(land));if(near)quiet(file(land+'-near'))}
export const landOf=look=>(BODIES[mark(look)]||[])[0];

// one shape: [points, corners, then where each packed part starts and how long it is]
function shape({bin},[n,m,...at]){let k=0;const part=(count,stride,mode,filter)=>{const o=new Uint8Array(count*stride),a=at[k++],l=at[k++];Unpack.decodeGltfBuffer(o,count,stride,bin.subarray(a,a+l),mode,filter);return o.buffer},g=new THREE.BufferGeometry(),
    laid=(A,of,w,norm)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(A,of),w,0,norm);
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(part(m,2,'TRIANGLES')),1));
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(part(n,12,'ATTRIBUTES','EXPONENTIAL')),3));
  g.setAttribute('normal',laid(new Int8Array(part(n,4,'ATTRIBUTES','OCTAHEDRAL')),4,3,true));
  if(at.length===8){g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(part(n,8,'ATTRIBUTES','EXPONENTIAL')),2));return g}   // the sheet the face is painted on
  g.setAttribute('color',laid(new Uint16Array(part(n,8,'ATTRIBUTES')),4,3,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(part(n,4,'ATTRIBUTES')),4));
  g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(part(n,4,'ATTRIBUTES')),4,true));return g}
async function face({bin},[a,l]){
  const im=await createImageBitmap(new Blob([bin.subarray(a,a+l)],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new THREE.Texture(im);
  t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
// the bones, their moves and the sheet are the same for everybody
let frame=null;
const bones=F=>frame??=bareBody().then(st=>{const s=st.skin,H=s.skeleton.bones.findIndex(b=>b.name==='Head');
  return{...st,face:{sheet:{geometry:shape(F,F.head.sheet),matrix:new THREE.Matrix4().copy(s.skeleton.boneInverses[H]).multiply(s.bindMatrix)}}}}).catch(e=>{frame=null;throw e});
/* The body of somebody with this look, or null where none is ready: {far, face, st} as lightBody gives them, and nearer(), which gets the near body.
   Bodies are kept while the page is open, up to 80; own: this one is not kept, whoever asked lets go of it. */
const made=new Map();
export function readyBody(look){const k=mark(look),q=BODIES[k];if(!q)return null;if(made.has(k))return made.get(k);const own=made.size>=80,b=take(q,own);if(!own){made.set(k,b);b.catch(()=>made.delete(k))}return b}
async function take([land,i],own){const F=await file(land),[st,pic]=await Promise.all([bones(F),face(F,F.head.faces[i])]);let near=null;
  return{far:shape(F,F.head.who[i]),face:pic,st,own,near:null,nearer(){return near??=file(land+'-near').then(N=>this.near=shape(N,N.head.who[i])).catch(e=>{near=null;throw e})}}}
