// node stretch.mjs geomprefix rigprefix clips.json : triangles whose edges stretch far past their length in the art, per clip
import * as T from 'three';import {readFileSync as R,writeFileSync} from 'fs';
const [,,a,b,cf,out]=process.argv,f=(p,C)=>{const x=R(p);return new C(x.buffer.slice(x.byteOffset,x.byteOffset+x.length))};
const P=f(a+'.pos',Float32Array),F=f(a+'.idx',Uint32Array),J=JSON.parse(R(b+'.json')).joints,ji=f(b+'.j',Uint16Array),jw=f(b+'.w',Float32Array),n=P.length/3;
const B=J.map(j=>new T.Matrix4().fromArray(j.w)),BI=B.map(m=>m.clone().invert()),L0=J.map((j,i)=>{const m=j.p<0?B[i].clone():BI[j.p].clone().multiply(B[i]),o={p:new T.Vector3(),q:new T.Quaternion(),s:new T.Vector3()};m.decompose(o.p,o.q,o.s);return o});
const dom=v=>J[ji[v*4]].n;const ONLY=out?out.split(','):null;const o9=[];
for(const c of JSON.parse(R(cf))){if(ONLY&&!ONLY.includes(c.name))continue;let lo={};const q={},t={},worst=new Map();for(const[i,p,v]of c.tr)(p==='rotation'?q:t)[i]=v;
  for(let k=0;k<c.t.length;k+=2){const W=[];J.forEach((j,i)=>{const m=new T.Matrix4().compose(t[i]?new T.Vector3().fromArray(t[i],k*3):L0[i].p,new T.Quaternion().fromArray(q[i],k*4),new T.Vector3(1,1,1));W[i]=j.p<0?m:W[j.p].clone().multiply(m)});const M=W.map((m,i)=>m.clone().multiply(BI[i]).elements),X=new Float32Array(n*3);
    for(let v=0;v<n;v++)for(let j=0;j<4;j++){const w=jw[v*4+j];if(!w)continue;const m=M[ji[v*4+j]],x=P[v*3],y=P[v*3+1],z=P[v*3+2];for(let d=0;d<3;d++)X[v*3+d]+=w*(m[d]*x+m[4+d]*y+m[8+d]*z+m[12+d])}
    for(let v=0;v<n;v++){const y=X[v*3+1],d=dom(v);if(y<-.03&&(!lo[d]||y<lo[d][0]))lo[d]=[y,c.t[k]]}}
 const e=Object.entries(lo).sort((a,b)=>a[1][0]-b[1][0]);if(e.length)o9.push(c.name+': '+e.slice(0,4).map(([k,v])=>k+' '+v[0].toFixed(2)+'@'+v[1].toFixed(2)).join(', '))}
console.log(a.split('/').pop()&&process.argv[4].split('/').at(-2),o9.join(' | ')||'ok');