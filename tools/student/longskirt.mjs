/* How the long skirt lies in a run: node longskirt.mjs <repo>. Run it ONCE, on the model as it was (after skirts.mjs).
   The front lies closer to the legs, so a raised thigh doesn't lift an empty tent, and its hem hangs down from the knee with the shin.
   At the waist it rises less with the thigh, or it comes over the hem of the shirt, and its inside lies a little further in, or it shows through as a dark tear.
   The shorts under it get a little flatter in front too, or they come through. The back goes along with a leg that is behind, thigh and calf, so the calf doesn't come through the hem.
   Needs, beside it or above: npm i meshoptimizer @gltf-transform/core @gltf-transform/extensions */
import fs from 'fs';import path from 'path';
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder,MeshoptEncoder}from'meshoptimizer';
import{pack}from'./pack.mjs';
const FLAT=.29,SHIN=.95,CALF=.42,HOLD=.5,TUCK=.34,LESS=.2,EASE=.8,THIN=.1,smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const f=path.join(process.argv[2],'models/student/midi.glb'),doc=await io.read(f);for(const e of doc.getRoot().listExtensionsUsed())e.dispose();
for(const n of doc.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const J=n.getSkin().listJoints().map(j=>j.getName());
  for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),A=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0'),c=P.getCount(),pos=[],nor=[],id=new Uint8Array(c*4),w=new Uint8Array(c*4),under=/under$/.test(p.getMaterial().getName());
    for(let i=0;i<c;i++){const v=P.getElement(i,[]),q=N.getElement(i,[]).slice(0,3),a=A.getElement(i,[]),s=W.getElement(i,[]),S={};a.forEach((j,x)=>{if(s[x]>0)S[J[j]]=(S[J[j]]||0)+s[x]});
      const ease=EASE*smooth(-.04,.05,v[2])*smooth(.33,.43,v[1]);for(const side of['LeftUpLeg','RightUpLeg']){const m=(S[side]||0)*ease;S[side]=(S[side]||0)-m;S.Hips=(S.Hips||0)+m}
      if(!under){const y=v[1],front=smooth(-.01,.07,v[2]),back=smooth(.0,-.07,v[2]);
        const keep=S.Hips||0,go=keep*HOLD*back*smooth(.42,.3,y);if(go){const l=S.LeftUpLeg||0,r=S.RightUpLeg||0,t=l+r||1;S.Hips-=go;S.LeftUpLeg=l+go*(l+.001)/(t+.002);S.RightUpLeg=r+go*(r+.001)/(t+.002)}
        const r=Math.hypot(v[0],v[2])||1;if((q[0]*v[0]+q[2]*v[2])/r<-.2){const k=1-THIN*smooth(.3,.36,y)*smooth(.5,.47,y);v[0]*=k;v[2]*=k}
        const share=Math.max(front*SHIN*smooth(.3,.225,y),back*CALF*smooth(.32,.21,y));
        for(const side of['Left','Right']){const t=(S[side+'UpLeg']||0)+(S[side+'Leg']||0),low=Math.max(S[side+'Leg']||0,t*share);S[side+'Leg']=low;S[side+'UpLeg']=t-low}
        if(v[2]>0){const k=1-FLAT*smooth(.42,.27,y);v[2]*=k;q[2]/=k;const l=Math.hypot(...q);q.forEach((x,j)=>q[j]=x/l)}}
      else if(v[2]>0)v[2]*=1-TUCK*smooth(.48,.42,v[1])-LESS*smooth(.42,.35,v[1]);
      pos.push(...v.slice(0,3));nor.push(...q);
      const top=Object.entries(S).filter(e=>e[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,4),sum=top.reduce((x,y)=>x+y[1],0);let left=255;top.forEach(([j,x],k)=>{id[i*4+k]=J.indexOf(j);left-=w[i*4+k]=Math.round(x/sum*255)});w[i*4]+=left}
    P.setNormalized(false).setArray(new Float32Array(pos));N.setNormalized(false).setArray(new Float32Array(nor));A.setArray(id);W.setNormalized(true).setArray(w)}}
const was=fs.statSync(f).size,b=pack(Buffer.from(await io.writeBinary(doc)),true);fs.writeFileSync(f,b);console.log('midi',was,'->',b.length);
