/* How the cape hangs: node cape.mjs <cape as it was built.glb> <out.glb>. The built one: git show b4ad0746^:models/student/cape.glb, or shared project files, locker-cape/.
   Needs what make-room.mjs needs. Run it once, on the built model. It replaces room.js for the cape: pushing the cloth behind the elbows left a hard bend across the back.
   D: how far the hem stands off the body, pow: how early the curve leaves the shoulders. W: how much of the upper arm's swing the sides follow, so an elbow
   lifts the cloth, from top down over ramp. H: how much the lower part follows the hips instead of the chest. */
import fs from 'fs';import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder,MeshoptEncoder}from'meshoptimizer';import{pack}from'./pack.mjs';
const[,,src,out,js]=process.argv,C={D:.105,W:.42,H:.25,pow:2.2,top:.725,ramp:.11,...JSON.parse(js||'{}')};
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(src);for(const e of doc.getRoot().listExtensionsUsed())e.dispose();
const skin=doc.getRoot().listSkins()[0],J=skin.listJoints().map(j=>j.getName()),id=n=>{const i=J.indexOf(n);if(i<0)throw Error('no joint '+n+' in '+J);return i};
const soft=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const normals=(P,ix,key)=>{const N=new Float64Array(P.length);for(let t=0;t<ix.length;t+=3){const[a,b,c]=[0,1,2].map(k=>key[ix[t+k]]*3),u=[0,1,2].map(j=>P[b+j]-P[a+j]),v=[0,1,2].map(j=>P[c+j]-P[a+j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let j=0;j<3;j++)N[q+j]+=n[j]}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;for(let j=0;j<3;j++)N[i+j]/=l}return N};
for(const m of doc.getRoot().listMeshes())for(const pr of m.listPrimitives()){if(/gem/.test(pr.getMaterial().getName()))continue;
 const A=k=>pr.getAttribute(k),n=A('POSITION').getCount(),e=[],P=new Float32Array(n*3),NN=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Float32Array(n*4),ix=pr.getIndices().getArray();
 const ref=new Map(),key=[];for(let i=0;i<n;i++){const p=A('POSITION').getElement(i,[]);P.set(p,i*3);const k=p.map(v=>Math.round(v*1e5)).join();if(!ref.has(k))ref.set(k,i);key.push(ref.get(k))}
 const old=normals(P,ix,key);
 for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],[x,y,z]=p,w={};A('WEIGHTS_0').getElement(i,e).forEach((v,j)=>{if(v)w[A('JOINTS_0').getElement(i,[])[j]]=(w[A('JOINTS_0').getElement(i,[])[j]]||0)+v});
  const back=soft((-.0-z)/.07),t=Math.min(1,Math.max(0,(.725-y)/.36));
  P[i*3+2]=z-C.D*(1-(1-t)**C.pow)*back;
  // the side of the cape goes along with the upper arm, all the way down the same distance: the elbow lifts it and it hangs from there
  const arm=C.W*soft((Math.abs(x)-.02)/.10)*soft((C.top-y)/C.ramp)*Math.min(1,.115/Math.max(.02,.662-y))*back,hip=C.H*soft((.60-y)/.22)*back;
  const S=x>0?'Left':'Right';for(const k in w)w[k]*=(1-arm)*(1-hip);w[id(S+'Arm')]=(w[id(S+'Arm')]||0)+arm;w[id('Spine')]=(w[id('Spine')]||0)+hip*(1-arm);
  const L=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,q)=>a+q[1],0);L.forEach(([k,v],j)=>{I[i*4+j]=+k;W[i*4+j]=v/s})}
 const neu=normals(P,ix,key);for(let i=0;i<n;i++){const o=key[i]*3,a=[old[o],old[o+1],old[o+2]],b=[neu[o],neu[o+1],neu[o+2]],q=A('NORMAL').getElement(i,[]);
  // turn q by the rotation from a to b
  const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=1/(1+Math.max(d,-.99)),cq=[c[1]*q[2]-c[2]*q[1],c[2]*q[0]-c[0]*q[2],c[0]*q[1]-c[1]*q[0]],cd=c[0]*q[0]+c[1]*q[1]+c[2]*q[2],r=[0,1,2].map(j=>q[j]*d+cq[j]+c[j]*cd*k),l=Math.hypot(...r)||1;NN.set(r.map(v=>v/l),i*3)}
 A('POSITION').setNormalized(false).setArray(P);A('NORMAL').setNormalized(false).setArray(NN);A('JOINTS_0').setNormalized(false).setArray(I);const U=new Uint8Array(n*4);for(let i=0;i<n;i++){let s=0;for(let j=1;j<4;j++)s+=U[i*4+j]=Math.round(W[i*4+j]*255);U[i*4]=255-s}A('WEIGHTS_0').setArray(U).setNormalized(true)}
const b=pack(Buffer.from(await io.writeBinary(doc)),true);fs.writeFileSync(out,b);console.log(b.length);
