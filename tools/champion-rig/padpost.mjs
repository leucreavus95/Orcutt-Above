// node padpost.mjs name [share] : the shoulder plates hang on the collar bones alone; here those turn with a share of the upper arm's swing, about the shoulder. So a plate stays stiff and whole however high the arm goes.
import * as T from 'three';import {readFileSync as R,writeFileSync as W,existsSync} from 'fs';
const n=process.argv[2],D=`/tmp/c/${n}/`,J=JSON.parse(R(D+'rf.json')).joints,cfg=existsSync(D+'padk.json')?JSON.parse(R(D+'padk.json')):{},K=+(process.argv[3]||cfg.k||.55),MAX=(cfg.max||62)*Math.PI/180,IX={};J.forEach((j,i)=>IX[j.n]=i);
const V=a=>new T.Vector3(...a),P=J.map(j=>V(j.pos)),C=JSON.parse(R(D+'clips.json'));
for(const c of C){const tr={};c.tr.forEach(x=>tr[x[0]+x[1]]=x);const N=c.t.length;
  for(const s of'LR'){const cl=IX[s+'_Clavicle'],up=IX[s+'_Upperarm'],el=IX[s+'_Forearm'],rc=tr[cl+'rotation'][2],ru=tr[up+'rotation'][2],tu=tr[up+'translation']?.[2],d0=P[el].clone().sub(P[up]).normalize(),v0=P[up].clone().sub(P[cl]),c0=P[cl].clone().sub(P[J[cl].p]),tc=[],tU=[],ou=ru.slice(),oc=rc.slice();let p1=null,p2=null;
    for(let i=0;i<N;i++){const qc=new T.Quaternion(...rc.slice(i*4,i*4+4)),qu=new T.Quaternion(...ru.slice(i*4,i*4+4)),lu=tu?V(tu.slice(i*3,i*3+3)):v0,Up=qc.clone().multiply(qu),S=c0.clone().add(lu.clone().applyQuaternion(qc));// in the chest's space
      const sw=new T.Quaternion().setFromUnitVectors(d0,d0.clone().applyQuaternion(Up));let a=2*Math.acos(Math.min(1,Math.abs(sw.w)));const want=MAX*Math.tanh(a*K/MAX);const q=new T.Quaternion().slerp(sw,a>1e-4?want/a:0);
      const nu=q.clone().invert().multiply(Up),pc=S.clone().sub(v0.clone().applyQuaternion(q));if(p1&&q.dot(p1)<0)q.set(-q.x,-q.y,-q.z,-q.w);if(p2&&nu.dot(p2)<0)nu.set(-nu.x,-nu.y,-nu.z,-nu.w);p1=q.clone();p2=nu.clone();
      q.toArray().forEach((v,k)=>oc[i*4+k]=+v.toFixed(5));nu.toArray().forEach((v,k)=>ou[i*4+k]=+v.toFixed(5));tc.push(...pc.toArray().map(v=>+v.toFixed(5)))}
    tr[cl+'rotation'][2]=oc;tr[up+'rotation'][2]=ou;c.tr=c.tr.filter(x=>!(x[0]===up&&x[1]==='translation'));c.tr.push([cl,'translation',tc])}}
// a cape that lies close on the back never swings forward into it
if(cfg.capz)for(const c of C)for(const k of['Cape1','Cape2','Cape3']){const x=c.tr.find(x=>x[0]===IX[k]&&x[1]==='rotation');if(!x)continue;const m=k==='Cape1'?cfg.capz:cfg.capz*.4,a=x[2];for(let i=0;i<a.length;i+=4){const q=new T.Quaternion(...a.slice(i,i+4)),e=new T.Euler().setFromQuaternion(q,'ZYX');if(e.z>0){e.z=m*Math.PI/180*Math.tanh(e.z/(m*Math.PI/180));q.setFromEuler(e);if(i&&q.x*a[i-4]+q.y*a[i-3]+q.z*a[i-2]+q.w*a[i-1]<0)q.set(-q.x,-q.y,-q.z,-q.w);q.toArray().forEach((v,j)=>a[i+j]=+v.toFixed(5))}}}
W(D+'clips2.json',JSON.stringify(C));
