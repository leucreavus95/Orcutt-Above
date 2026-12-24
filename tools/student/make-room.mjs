/* Runs room.js on the models that need it and writes them back: node make-room.mjs <repo> [names]
   Needs, beside it or above: npm i meshoptimizer @gltf-transform/core @gltf-transform/extensions playwright. Run it ONCE, on a model as it was built: a second run turns the boards and moves the long hair again. New clothes: node hit.js says whether hands cut through them. */
import fs from 'fs';import http from 'http';import path from 'path';import{createRequire}from'module';
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder,MeshoptEncoder}from'meshoptimizer';
import{pack}from'./pack.mjs';
const{chromium}=createRequire(import.meta.url)('playwright'),RT=path.resolve(process.argv[2]);
// way, reach: see room.js. turn: [middle], degrees, right, up (rigid parts only: those hung on one bone). fold: [hinge x, z], degrees, [in, forward]
export const JOBS={cape:{slot:'extra',way:'back',reach:.13,past:.10,top:.69,blur:.05,gap:0},butterfly:{slot:'extra',fold:[[.012,-.1],20,[.016,.024]]},dragonwings:{slot:'extra',way:'back',reach:.09},
  satchel:{slot:'extra',turn:[[-.04,.52],0,.036]},skateboard:{slot:'extra',turn:[[.002,.622],17,0]},guitar:{slot:'extra',turn:[[-.028,.59],14,.028]},
  ...Object.fromEntries(['pleated','plaid','aline','denimskirt','ruffle','midi','wideleg'].map(k=>[k,{slot:'bottom',way:'in',reach:.10}])),
  ...Object.fromEntries(['D','Q','S2','V','W','Y'].map(k=>['hair-'+k,{slot:'hair',comb:{narrow:.8,off:.03}}]))};
const want=process.argv.slice(3),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/')return r.writeHead(200,{'content-type':'text/html'}),r.end('');fs.readFile(path.join(RT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':u.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(b||'')})}).listen(0);
const br=await chromium.launch(),p=await br.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:'+srv.address().port);
for(const[k,job]of Object.entries(JOBS)){if(want.length&&!want.includes(k))continue;
  const out=await p.evaluate(async([k,job])=>{const M=await import('/student3d.js'),R=await import('/tools/student/room.js'),T=M.THREE,st=window.st??=await M.makeStudent(),bare={skin:'#ccc',hair:'',eyes:'A',nose:'A',mouth:'A',brows:'A',beard:'',top:null,bottom:null,shoes:null,hat:null,extra:null};
    await st.set({...bare,[job.slot]:job.slot==='hair'?k.slice(5):{m:k}});const nums=a=>Array.from({length:a.count*3},(_,i)=>a.getComponent(i/3|0,i%3));   // never .array: a packed file keeps its normals as four short numbers
    const parts=[];st.root.traverse(o=>{if(o.isSkinnedMesh&&o!==st.skin&&o.visible)parts.push(o)});let far=0;
    if(job.turn)R.turn(T,parts.filter(o=>{const w=o.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++)if(w.getX(i)<.99)return false;return true}),...job.turn);else if(job.fold)R.fold(T,parts,...job.fold);else if(job.comb)R.comb(T,parts,job.comb);else far=R.room(T,st,parts,job);
    return{far,parts:parts.map(o=>({name:o.material.name,pos:nums(o.geometry.attributes.position),nor:nums(o.geometry.attributes.normal)}))}},[k,job]);
  const f=path.join(RT,'models/student',k+'.glb'),doc=await io.read(f);for(const e of doc.getRoot().listExtensionsUsed())e.dispose();
  for(const m of doc.getRoot().listMeshes())for(const pr of m.listPrimitives()){const o=out.parts.filter(q=>q.name===pr.getMaterial().getName()&&q.pos.length===pr.getAttribute('POSITION').getCount()*3);if(o.length!==1)throw Error(k+' '+pr.getMaterial().getName()+' '+o.length);
    for(const[a,d]of[['POSITION',o[0].pos],['NORMAL',o[0].nor]]){pr.getAttribute(a).setNormalized(false).setArray(new Float32Array(d))}}
  const was=fs.statSync(f).size,b=pack(Buffer.from(await io.writeBinary(doc)),true);fs.writeFileSync(f,b);console.log(k,'moved at most',out.far.toFixed(3),was,'->',b.length)}
await br.close();srv.close();
