/* How skirts move in a run: node skirts.mjs <repo>. Run it ONCE, on the models as they were (it changes shares and thickness each time).
   The front of the long skirt hangs down over a raised knee instead of standing out in a point: below the knee it follows the shin more.
   The shorts under every skirt are a little thicker, so a bent thigh doesn't come through their edge.
   Needs, beside it or above: npm i meshoptimizer @gltf-transform/core @gltf-transform/extensions */
import fs from 'fs';import path from 'path';
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder,MeshoptEncoder}from'meshoptimizer';
import{pack}from'./pack.mjs';
const SKIRTS=['pleated','plaid','aline','denimskirt','ruffle','midi'],LONG=['midi'],THICKER=.004,smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});await MeshoptDecoder.ready;await MeshoptEncoder.ready;
for(const k of SKIRTS){const f=path.join(process.argv[2],'models/student',k+'.glb'),doc=await io.read(f);for(const e of doc.getRoot().listExtensionsUsed())e.dispose();
  for(const n of doc.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const J=n.getSkin().listJoints().map(j=>j.getName());
    for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),A=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0'),c=P.getCount(),plain=a=>a.setNormalized(false).setArray(new Float32Array(Array.from({length:c},(_,i)=>a.getElement(i,[]).slice(0,3)).flat()));plain(P);plain(N);
      if(/under$/.test(p.getMaterial().getName())){const o=new Float32Array(c*3);for(let i=0;i<c;i++){const v=P.getElement(i,[]),q=N.getElement(i,[]),l=Math.hypot(...q)||1,t=THICKER*smooth(.45,.36,v[1]);for(let a=0;a<3;a++)o[i*3+a]=v[a]+q[a]/l*t}P.setNormalized(false).setArray(o);continue}
      if(!LONG.includes(k))continue;
      const id=new Uint8Array(c*4),w=new Uint8Array(c*4);
      for(let i=0;i<c;i++){const v=P.getElement(i,[]),a=A.getElement(i,[]),s=W.getElement(i,[]),front=smooth(-.02,.07,v[2]),down=smooth(.32,.215,v[1])*front*.66,S={};
        a.forEach((j,x)=>{if(s[x]>0)S[J[j]]=(S[J[j]]||0)+s[x]});
        for(const side of['Left','Right']){const t=S[side+'UpLeg']||0;S[side+'UpLeg']=t*(1-down);S[side+'Leg']=(S[side+'Leg']||0)+t*down}
        const top=Object.entries(S).sort((x,y)=>y[1]-x[1]).slice(0,4),sum=top.reduce((x,y)=>x+y[1],0);let left=255;top.forEach(([j,x],q)=>{id[i*4+q]=J.indexOf(j);left-=w[i*4+q]=Math.round(x/sum*255)});w[i*4]+=left}
      A.setArray(id);W.setNormalized(true).setArray(w)}}
  const was=fs.statSync(f).size,b=pack(Buffer.from(await io.writeBinary(doc)),true);fs.writeFileSync(f,b);console.log(k,was,'->',b.length)}
