// Packs a world model (house, camp, furniture, gear, scenery) smaller, in place, without changing it: node tools/realm/pack.mjs file.glb ...
// Points and paint places keep their exact numbers and the triangles their order. Directions (normals) are kept to about a tenth of a degree,
// and exactly in the few files where some point has none.
// Points on the same spot are put side by side, which saves the most: the site sends these files zipped, so judge a change by its zipped size.
// The pictures inside are not touched. Needs: npm i meshoptimizer. A file that is already packed is left alone.
// Whoever reads these files gives its loader the decoder from three-meshopt.js.
import fs from 'fs';
import {gzipSync as zip} from 'zlib';
import {MeshoptEncoder as E} from 'meshoptimizer';
await E.ready;
const EXT='EXT_meshopt_compression',SIZE={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
export function pack(b){
  const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);if(j.extensionsUsed?.includes(EXT)||!j.meshes)return b;
  // the bytes of an accessor, one item after another, each filled up to a multiple of four when asked
  const bytes=(a,pad)=>{const v=j.bufferViews[a.bufferView],w=SIZE[a.componentType]*N[a.type],st=v.byteStride||w,at=(v.byteOffset||0)+(a.byteOffset||0),s=pad?w+3&~3:w,o=new Uint8Array(a.count*s);for(let i=0;i<a.count;i++)o.set(bin.subarray(at+i*st,at+i*st+w),i*s);return[o,s]};
  const views=[],parts=[];let len=0,whole=0;const put=d=>{const at=len;parts.push(d);len+=d.length;const p=-len&3;if(p){parts.push(new Uint8Array(p));len+=p}return at};
  const plain=a=>{const[d]=bytes(a);views.push({buffer:0,byteOffset:put(d),byteLength:d.length});a.bufferView=views.length-1;delete a.byteOffset};
  const small=(a,d,count,stride,mode,filter)=>{const e=E.encodeGltfBuffer(d,count,stride,mode);views.push({buffer:1,byteOffset:whole,byteLength:count*stride,...(mode==='ATTRIBUTES'?{byteStride:stride}:{}),extensions:{[EXT]:{buffer:0,byteOffset:put(e),byteLength:e.length,byteStride:stride,count,mode,...(filter?{filter}:{})}}});whole+=count*stride+3&~3;a.bufferView=views.length-1;delete a.byteOffset};
  // which triangles use which points; points shared by several lists of triangles keep their numbers
  const users=new Map();for(const m of j.meshes)for(const p of m.primitives){if(p.indices==null||(p.mode??4)!==4||p.targets)return b;for(const i of Object.values(p.attributes))users.set(i,(users.get(i)||new Set()).add(p.indices))}
  const done=new Set();
  for(const m of j.meshes)for(const p of m.primitives){
    if(done.has(p.indices))continue;done.add(p.indices);
    const a=j.accessors[p.indices],[raw]=bytes(a),T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],ix=Uint32Array.from(new T(raw.buffer)),list=Object.values(p.attributes),count=j.accessors[list[0]].count;
    let map=null,used=count;if(list.every(i=>users.get(i).size===1)){map=new Uint32Array(count).fill(0xffffffff);used=0;
      const[at,s]=bytes(j.accessors[p.attributes.POSITION]),B=Buffer.from(at.buffer),spot=i=>B.toString('latin1',i*s,i*s+s),twins=new Map();for(const i of new Set(ix)){const k=spot(i);twins.has(k)?twins.get(k).push(i):twins.set(k,[i])}
      for(let i=0;i<ix.length;i++){if(map[ix[i]]===0xffffffff)for(const t of twins.get(spot(ix[i])))map[t]=used++;ix[i]=map[ix[i]]}}
    const wide=used>65535;a.componentType=wide?5125:5123;const o=wide?ix:Uint16Array.from(ix);small(a,new Uint8Array(o.buffer),a.count,wide?4:2,'TRIANGLES');
    for(const i of list){if(done.has(i))continue;done.add(i);const t=j.accessors[i],[d,s]=bytes(t,true);let q=d;if(map){q=new Uint8Array(used*s);for(let k=0;k<count;k++)if(map[k]!==0xffffffff)q.set(d.subarray(k*s,k*s+s),map[k]*s);t.count=used}
      const v=i===p.attributes.NORMAL&&t.componentType===5122&&t.normalized&&new Int16Array(q.buffer);
      if(v&&!v.some((x,k)=>k%4===0&&Math.hypot(x,v[k+1],v[k+2])<30000)){const f=new Float32Array(used*4);for(let k=0;k<used*4;k++)f[k]=k%4===3?0:Math.max(-1,v[k]/32767);delete t.min;delete t.max;small(t,E.encodeFilterOct(f,used,8,10),used,8,'ATTRIBUTES','OCTAHEDRAL')}
      else small(t,q,used,s,'ATTRIBUTES')}}
  j.accessors.forEach((a,i)=>{if(!done.has(i)&&a.bufferView!=null)plain(a)});   // skins and movements stay as they are
  for(const im of j.images||[]){const v=j.bufferViews[im.bufferView];views.push({buffer:0,byteOffset:put(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)),byteLength:v.byteLength});im.bufferView=views.length-1}
  j.bufferViews=views;j.buffers=[{byteLength:len},{byteLength:whole,extensions:{[EXT]:{fallback:true}}}];
  for(const k of['extensionsUsed','extensionsRequired'])j[k]=[...new Set([...(j[k]||[]),EXT])];
  let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc(-t.length&3,32)]);const B=Buffer.concat(parts),h=Buffer.alloc(20),g=Buffer.alloc(8);
  h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+t.length+B.length,8);h.writeUInt32LE(t.length,12);h.write('JSON',16);g.writeUInt32LE(B.length,0);g.write('BIN\0',4);
  return Buffer.concat([h,t,g,B])}
if(process.argv[1].endsWith('pack.mjs')){let was=0,now=0,n=0;for(const f of process.argv.slice(2)){const a=fs.readFileSync(f),b=pack(a),A=zip(a).length,B=zip(b).length,good=b!==a&&B<A;was+=A;now+=good?B:A;if(good){fs.writeFileSync(f,b);n++}}console.log(n+' of '+(process.argv.length-2)+' files packed, zipped '+was+' to '+now+' bytes')}
