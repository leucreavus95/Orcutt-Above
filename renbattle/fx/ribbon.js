// A band that lies on the floor and grows and shrinks along its way: the Leviathan's wet trail, a captain's slag or water
import {T,V,clamp} from '../live-fx.js';
// a flat band on the floor along pts, w wide on each side; set(a,b): the part of it that is there, pointed at both ends
export function ribbon(pts,w,mat){const c=new T.CatmullRomCurve3(pts,false,'centripetal'),N=70,S=200,C=c.getSpacedPoints(S),len=c.getLength(),pos=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),ix=[],g=new T.BufferGeometry(),P=V(),D=V();for(let i=0;i<N;i++)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);const m=new T.Mesh(g,mat);m.frustumCulled=false;
  const at=(u,q=V())=>{const e=clamp(u,0,1)*S,i=Math.min(S-1,e|0);return q.lerpVectors(C[i],C[i+1],e-i)};
  return{m,g,len,at,set(a,z){for(let i=0;i<=N;i++){const u=a+(z-a)*i/N,r=w*Math.sqrt(clamp((u-a)*len/.3,0,1)*clamp((z-u)*len/.35,0,1));at(u,P);D.subVectors(at(u+.01),at(u-.01)).normalize();for(const k of[0,1]){const j=i*2+k,q=k?r:-r;pos[j*3]=P.x-D.z*q;pos[j*3+1]=.05;pos[j*3+2]=P.z+D.x*q;uv[j*2]=k;uv[j*2+1]=u*len*.9}}g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true}}}
