// Packs a student model (body, hair, clothes) smaller, in place: node pack-student.mjs file.glb ...
// Same triangles in the same order (clothes name body triangles by number), same points; positions rounded to 1/65536 of the body's height.
// Needs: npm i meshoptimizer. A file that is already packed is left alone. Readers need three-meshopt.js (student3d.js, realm3d.html).
import fs from 'fs';
import {MeshoptEncoder as E} from 'meshoptimizer';
await E.ready;
const SIZE={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},ARR={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},EXT='EXT_meshopt_compression';
// every number on one grid of 1/2^n, written the way the EXPONENTIAL filter reads it
const grid=(d,n)=>Int32Array.from(d,v=>-n<<24|Math.round(v*2**n)&0xffffff);
export function pack(b,sort){
  const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);if(j.extensionsUsed?.includes(EXT))return b;
  const read=a=>{const v=j.bufferViews[a.bufferView],w=SIZE[a.componentType]*N[a.type],st=v.byteStride||w,at=(v.byteOffset||0)+(a.byteOffset||0),o=new Uint8Array(a.count*w);for(let i=0;i<a.count;i++)o.set(bin.subarray(at+i*st,at+i*st+w),i*w);return new ARR[a.componentType](o.buffer)};
  const views=[],parts=[];let len=0,whole=0;const put=d=>{const at=len;parts.push(d);len+=d.length;const p=-len&3;if(p){parts.push(new Uint8Array(p));len+=p}return at};
  const plain=a=>{const d=read(a);views.push({buffer:0,byteOffset:put(new Uint8Array(d.buffer)),byteLength:d.byteLength});a.bufferView=views.length-1;delete a.byteOffset};
  const small=(a,d,count,stride,mode,filter)=>{const e=E.encodeGltfBuffer(d,count,stride,mode),v={buffer:1,byteOffset:whole,byteLength:count*stride,extensions:{[EXT]:{buffer:0,byteOffset:put(e),byteLength:e.length,byteStride:stride,count,mode,...(filter?{filter}:{})}}};
    if(mode==='ATTRIBUTES'&&!filter?.startsWith('QUAT')&&a.type!=='SCALAR')v.byteStride=stride;whole+=count*stride+3&~3;views.push(v);a.bufferView=views.length-1;delete a.byteOffset};
  const done=new Set(),once=(i,f)=>{if(i==null||done.has(i))return;done.add(i);f(j.accessors[i])};
  // three bytes to a point: padded to four, as the packer needs
  const four=(d,c)=>{const o=new d.constructor(c*4);for(let i=0;i<c;i++)for(let k=0;k<3;k++)o[i*4+k]=d[i*3+k];return o};
  // points in the order the triangles use them; with sort, neighbouring triangles together too (never for the body, whose triangles are known by number)
  const order={};
  for(const m of j.meshes)for(const p of m.primitives){const key=p.indices,a=j.accessors[p.indices];
    if(order[key]===undefined){const d=Uint32Array.from(read(a)),[map,used]=E.reorderMesh(d,true,true);order[key]=null;if(sort){order[key]={ix:d,map,used}}
      else{const e=Uint32Array.from(read(a)),mp=new Uint32Array(map.length).fill(0xffffffff);let q=0;for(let i=0;i<e.length;i++){if(mp[e[i]]===0xffffffff)mp[e[i]]=q++;e[i]=mp[e[i]]}order[key]={ix:e,map:mp,used:q}}}
    const O=order[key];for(const i of Object.values(p.attributes)){const at=j.accessors[i];if(at.order&&at.order!==O)throw Error('points shared by two meshes');Object.defineProperty(at,'order',{value:O,enumerable:false})}Object.defineProperty(a,'order',{value:O,enumerable:false})}
  const moved=(a,d)=>{const O=a.order,w=N[a.type],o=new d.constructor(O.used*w);for(let i=0;i<O.map.length;i++)if(O.map[i]!==0xffffffff)for(let k=0;k<w;k++)o[O.map[i]*w+k]=d[i*w+k];a.count=O.used;return o};
  for(const m of j.meshes)for(const p of m.primitives){
    once(p.indices,a=>{const d=ARR[a.componentType].from(a.order.ix);small(a,d,a.count,SIZE[a.componentType],'TRIANGLES')});
    for(const[k,i]of Object.entries(p.attributes))once(i,a=>{const d=moved(a,read(a)),c=a.count;
      if(k==='POSITION')small(a,grid(d,16),c,12,'ATTRIBUTES','EXPONENTIAL');
      else if(k.startsWith('TEXCOORD')&&d instanceof Float32Array)small(a,grid(d,14),c,8,'ATTRIBUTES','EXPONENTIAL');
      else if(k==='NORMAL'&&d instanceof Float32Array){const o=new Float32Array(c*4);for(let i=0;i<c;i++){o.set(d.subarray(i*3,i*3+3),i*4)}a.componentType=5122;a.normalized=true;delete a.min;delete a.max;small(a,E.encodeFilterOct(o,c,8,12),c,8,'ATTRIBUTES','OCTAHEDRAL')}
      else{const w=SIZE[a.componentType]*N[a.type];if(w%4){if(N[a.type]!==3||w!==3)throw Error(k+' '+w);small(a,four(d,c),c,4,'ATTRIBUTES')}else small(a,d,c,w,'ATTRIBUTES')}})}
  for(const s of j.skins||[])once(s.inverseBindMatrices,plain);
  for(const an of j.animations||[]){const how={};for(const c of an.channels)how[c.sampler]=c.target.path;
    an.samplers.forEach((s,x)=>{once(s.input,plain);once(s.output,a=>{const d=read(a);if(how[x]==='rotation'&&d instanceof Float32Array){a.componentType=5122;a.normalized=true;delete a.min;delete a.max;small(a,E.encodeFilterQuat(d,a.count,8,16),a.count,8,'ATTRIBUTES','QUATERNION')}else plain(a)})})}
  for(const im of j.images||[]){const v=j.bufferViews[im.bufferView];views.push({buffer:0,byteOffset:put(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)),byteLength:v.byteLength});im.bufferView=views.length-1}
  j.accessors.forEach((a,i)=>{if(!done.has(i))throw Error('unused accessor '+i)});
  j.bufferViews=views;j.buffers=[{byteLength:len},{byteLength:whole,extensions:{[EXT]:{fallback:true}}}];
  const need=[EXT,...(j.meshes.some(m=>m.primitives.some(p=>j.accessors[p.attributes.NORMAL]?.componentType!==5126))?['KHR_mesh_quantization']:[])];
  j.extensionsUsed=[...new Set([...(j.extensionsUsed||[]),...need])];j.extensionsRequired=[...new Set([...(j.extensionsRequired||[]),...need])];
  let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc(-t.length&3,32)]);const B=Buffer.concat(parts),h=Buffer.alloc(20),g=Buffer.alloc(8);
  h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+t.length+B.length,8);h.writeUInt32LE(t.length,12);h.write('JSON',16);g.writeUInt32LE(B.length,0);g.write('BIN\0',4);
  return Buffer.concat([h,t,g,B])}
if(process.argv[1].endsWith('pack.mjs'))for(const f of process.argv.slice(2)){const a=fs.readFileSync(f),b=pack(a,!f.endsWith('student-body.glb'));if(b!==a&&b.length<a.length)fs.writeFileSync(f,b);console.log(f.split('/').pop(),a.length,b.length)}
