// node polehead.mjs name[:clip,clip]... : does the shaft of the weapon go through the head or hat (or body)? depth in body heights. R = radius of the shaft
import * as T from 'three';import {readFileSync as R} from 'fs';
const rr=+(process.env.R||.022);for(const a0 of process.argv.slice(2)){const[nm,cl]=a0.split(':'),D=`/tmp/c/${nm}/`,f=(p,C)=>{const x=R(D+p);return new C(x.buffer.slice(x.byteOffset,x.byteOffset+x.length))};
const P=f('rf.pos',Float32Array),J=JSON.parse(R(D+'rf.json')).joints,ji=f('rf.j',Uint16Array),jw=f('rf.w',Float32Array),n=P.length/3,saw=JSON.parse(R(D+'bow.json')).saw,V=(...a)=>new T.Vector3(...a);
const B=J.map(j=>new T.Matrix4().fromArray(j.w)),BI=B.map(m=>m.clone().invert()),L0=J.map((j,i)=>{const m=j.p<0?B[i].clone():BI[j.p].clone().multiply(B[i]),o={p:V(),q:new T.Quaternion(),s:V()};m.decompose(o.p,o.q,o.s);return o});
const ix=J.findIndex(j=>j.n==='Saw'),G={Head:[],Spine02:[],Hip:[]};for(let v=0;v<n;v++){let b=0;for(let j=1;j<4;j++)if(jw[v*4+j]>jw[v*4+b])b=j;const d=J[ji[v*4+b]].n;if(G[d]&&jw[v*4+b]>.8&&v%2===0)G[d].push(v)}
const o=[];for(const c of JSON.parse(R(D+'clips.json'))){if(cl?!cl.split(',').includes(c.name):/idle|walk|hit/.test(c.name))continue;const q={},t={};for(const[i,p,v]of c.tr)if(p!=='scale')(p==='rotation'?q:t)[i]=v;
 for(const g in G){let best=[0,0],ts=[];for(let k=0;k<c.t.length;k+=2){const M=i=>{const j=J[i],m=new T.Matrix4().compose(t[i]?V(...t[i].slice(k*3,k*3+3)):L0[i].p,new T.Quaternion(...q[i].slice(k*4,k*4+4)),V(1,1,1));return j.p<0?m:M(j.p).multiply(m)};const X=M(ix).invert().multiply(M(J.findIndex(j=>j.n===g))).multiply(BI[J.findIndex(j=>j.n===g)]),e=X.elements;let d=0,cnt=0;
   for(const v of G[g]){const x=P[v*3],y=P[v*3+1],z=P[v*3+2],Y=e[1]*x+e[5]*y+e[9]*z+e[13];if(Y<-saw.m||Y>saw.L-saw.m)continue;const a=e[0]*x+e[4]*y+e[8]*z+e[12],b=e[2]*x+e[6]*y+e[10]*z+e[14],r=Math.hypot(a,b);if(r<rr){cnt++;d=Math.max(d,rr-r)}}
   if(cnt>3){ts.push(c.t[k]);if(cnt>best[0])best=[cnt,c.t[k]]}}
  if(ts.length>1)o.push(`${c.name} ${g} ${ts.length}f ${ts[0].toFixed(2)}-${ts[ts.length-1].toFixed(2)} max ${best[0]}@${best[1].toFixed(2)}`)}}
console.log('## '+nm+'\n  '+o.join('\n  '))}
