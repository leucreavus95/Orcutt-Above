// node mkglb.mjs prefix(pos,uv,nrm,idx) rigprefix(j,w,json) tex.jpg out.glb [clips.json]
import {Document,NodeIO} from '@gltf-transform/core';import {readFileSync as R,existsSync} from 'fs';import * as T from 'three';
const [,,a,b,tex,out,clips]=process.argv,f=(p,C)=>{const x=R(p);return new C(x.buffer.slice(x.byteOffset,x.byteOffset+x.length))};
const d=new Document(),bf=d.createBuffer(),A=(t,x)=>d.createAccessor().setType(t).setArray(x).setBuffer(bf),J=JSON.parse(R(b+'.json')).joints;
const w8=f(b+'.w',Float32Array),W=new Uint8Array(w8.length);for(let i=0;i<w8.length;i+=4){let s=0;for(let k=0;k<4;k++){W[i+k]=Math.round(w8[i+k]*255);s+=W[i+k]}W[i]+=255-s}
const pr=d.createPrimitive().setIndices(A('SCALAR',new Uint16Array(f(a+'.idx',Uint32Array)))).setAttribute('POSITION',A('VEC3',f(a+'.pos',Float32Array))).setAttribute('NORMAL',A('VEC3',f(a+'.nrm',Float32Array))).setAttribute('TEXCOORD_0',A('VEC2',f(a+'.uv',Float32Array))).setAttribute('JOINTS_0',A('VEC4',new Uint8Array(f(b+'.j',Uint16Array)))).setAttribute('WEIGHTS_0',A('VEC4',W).setNormalized(true));
const m=d.createMaterial('ren').setRoughnessFactor(.9).setMetallicFactor(0).setBaseColorTexture(d.createTexture('ren').setImage(new Uint8Array(R(tex))).setMimeType('image/jpeg'));pr.setMaterial(m);
const sc=d.createScene('ren'),top=d.createNode('ren');sc.addChild(top);const M=J.map(j=>new T.Matrix4().fromArray(j.w)),N=[],ib=[],sk=d.createSkin('ren');
J.forEach((j,i)=>{const L=j.p<0?M[i].clone():M[j.p].clone().invert().multiply(M[i]),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();L.decompose(p,q,s);N[i]=d.createNode(j.n).setTranslation(p.toArray()).setRotation(q.toArray());sk.addJoint(N[i]);ib.push(...M[i].clone().invert().toArray())});
J.forEach((j,i)=>(j.p<0?top:N[j.p]).addChild(N[i]));sk.setSkeleton(N[0]).setInverseBindMatrices(A('MAT4',new Float32Array(ib)));
top.addChild(d.createNode('body').setMesh(d.createMesh('body').addPrimitive(pr)).setSkin(sk));
if(clips)for(const c of JSON.parse(R(clips))){const an=d.createAnimation(c.name),t=A('SCALAR',new Float32Array(c.t));for(const[k,path,v]of c.tr){const s=d.createAnimationSampler().setInput(t).setOutput(A(path==='rotation'?'VEC4':'VEC3',new Float32Array(v)));an.addSampler(s).addChannel(d.createAnimationChannel().setTargetNode(N[k]).setTargetPath(path).setSampler(s))}}
await new NodeIO().write(out,d);
