/* Strings the necklace and the pearls anew, complete: node beads.mjs <repo>. The old ones had no beads on top of the shoulders, so the chain stopped there.
   Every bead is a whole ball of its own; student3d.js (laid) puts each one on top of the cloth that is worn. The stone and its frame stay as they are.
   Needs, beside it or above: npm i meshoptimizer @gltf-transform/core @gltf-transform/extensions */
import fs from 'fs';import path from 'path';
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder,MeshoptEncoder}from'meshoptimizer';
import{pack}from'./pack.mjs';
// r: how big a bead is, gap: from one middle to the next, front: the way from the shoulder down to the middle of the chest, round and rows: how fine a ball is
const CHAINS={necklace:{r:.0037,gap:.0077,front:[[.0902,.7434,.0069],[.0824,.7432,.0118],[.073,.7426,.0157],[.0307,.7124,.0465],[.0263,.706,.0498],[0,.6861,.0585]],round:8,rows:5},
  pearls:{r:.0082,gap:.0166,front:[[.089,.7436,.007],[.0261,.7051,.051],[0,.6862,.0585]],round:12,rows:7}};
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
// spots at even distances along a line, both ends included
const even=(L,gap)=>{const at=[0];for(let i=1;i<L.length;i++)at.push(at[i-1]+far(L[i],L[i-1]));const all=at.at(-1),n=Math.round(all/gap),o=[];for(let i=0,j=1;i<=n;i++){const d=all*i/n;while(j<L.length-1&&at[j]<d)j++;o.push(mix(L[j-1],L[j],(d-at[j-1])/(at[j]-at[j-1])))}return o};
for(const[k,c]of Object.entries(CHAINS)){const f=path.join(process.argv[2],'models/student',k+'.glb'),doc=await io.read(f);for(const e of doc.getRoot().listExtensionsUsed())e.dispose();
  const p=doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).find(p=>/main$/.test(p.getMaterial().getName())),get=n=>{const a=p.getAttribute(n);return Array.from({length:a.getCount()},(_,i)=>a.getElement(i,[]))},V=get('POSITION'),J=get('JOINTS_0'),W=get('WEIGHTS_0');
  // half the way round: behind the neck, over the shoulder, down the chest; then drawn to where the old beads lie
  const half=[];for(let t=0;t<=1.45;t+=.05)half.push([.0935*Math.sin(t),.744,-.012-.0573*Math.cos(t)]);half.push([.0938,.744,-.006],...c.front);
  let L=even(half,.002).map((q,i,A)=>{const N=V.map(v=>[Math.abs(v[0]),v[1],v[2]]).filter(v=>far(v,q)<c.r*2);return i&&i<A.length-1&&q[0]<.085&&N.length>12?mix(q,N.reduce((s,v)=>s.map((x,a)=>x+v[a]/N.length),[0,0,0]),.8):q});
  for(let n=0;n<12;n++)L=L.map((q,i)=>i&&i<L.length-1?mix(q,mix(L[i-1],L[i+1],.5),.5):q);
  const whole=[...L,...L.slice(0,-1).reverse().map(q=>[-q[0],q[1],q[2]])],B=even(whole,c.gap).slice(0,-1),P=[],N=[],I=[],JJ=[],WW=[];
  for(const m of B){let b=0;V.forEach((v,i)=>{if(far(v,m)<far(V[b],m))b=i});const s=P.length/3,put=(x,y,z)=>{P.push(m[0]+x*c.r,m[1]+y*c.r,m[2]+z*c.r);N.push(x,y,z);JJ.push(...J[b]);WW.push(...W[b])};
    put(0,1,0);for(let i=1;i<c.rows;i++)for(let j=0;j<c.round;j++){const a=Math.PI*i/c.rows,e=2*Math.PI*(j+i%2/2)/c.round;put(Math.sin(a)*Math.cos(e),Math.cos(a),Math.sin(a)*Math.sin(e))}put(0,-1,0);
    const at=(i,j)=>s+1+(i-1)*c.round+j%c.round,end=s+1+(c.rows-1)*c.round;
    for(let j=0;j<c.round;j++){I.push(s,at(1,j+1),at(1,j),end,at(c.rows-1,j),at(c.rows-1,j+1));for(let i=1;i<c.rows-1;i++){const o=i%2;I.push(at(i,j),at(i,j+1),at(i+1,j+o),at(i,j+1),at(i+1,j+1+o),at(i+1,j+o))}}}
  // (the rows are turned by half a step in turn, so the triangles are even)
  p.getAttribute('POSITION').setNormalized(false).setArray(new Float32Array(P));p.getAttribute('NORMAL').setNormalized(false).setArray(new Float32Array(N));p.getAttribute('JOINTS_0').setArray(new Uint8Array(JJ));
  p.getAttribute('WEIGHTS_0').setNormalized(true).setArray(new Uint8Array(WW.map(w=>Math.round(w*255))));p.getIndices().setArray(new Uint16Array(I));
  const was=fs.statSync(f).size,b=pack(Buffer.from(await io.writeBinary(doc)),true);fs.writeFileSync(f,b);console.log(k,B.length,'beads,',was,'->',b.length)}
