// node bodyvox2.mjs name... : the figure in its first pose as 1 cm cubes, each with the bone it moves with and its depth under the skin in millimeters (vox2.bin, vox2.json).
// Set 0: head, trunk, thighs, tail, cape and the room between cape and back. Set 1: shoulders, upper arms and the elbow half of the forearms.
import {readFileSync as R,writeFileSync as Wr} from 'fs';
for(const nm of process.argv.slice(2)){const D=`/tmp/c/${nm}/rf`,f=(p,C)=>{const x=R(D+p);return new C(x.buffer.slice(x.byteOffset,x.byteOffset+x.length))},P=f('.pos',Float32Array),F=f('.idx',Uint32Array),J=JSON.parse(R(D+'.json')).joints,ji=f('.j',Uint16Array),jw=f('.w',Float32Array),n=P.length/3,h=.01;
const dom=new Int32Array(n);for(let v=0;v<n;v++){let b=0;for(let j=1;j<4;j++)if(jw[v*4+j]>jw[v*4+b])b=j;dom[v]=ji[v*4+b]}
const at=k=>{const m=J.find(j=>j.n===k).w;return[m[12],m[13],m[14]]},arm=['L','R'].map(s=>[at(s+'_Forearm'),at(s+'_Hand')]);
const grp=J.map(j=>/^(Saw|P_|Flap)|_Hand|_(Foot|Toe|Calf)|Thumb|Index|Mid|Ring|Pinky/.test(j.n)?-1:/_(Clavicle|Upperarm|Forearm)/.test(j.n)?1:0),cape=J.map(j=>/^Cape/.test(j.n));
const vg=new Int8Array(n);for(let v=0;v<n;v++){let g=grp[dom[v]];if(/_Forearm/.test(J[dom[v]].n)){const[a,b]=arm[J[dom[v]].n[0]==='L'?0:1];let t=0,l=0;for(let k=0;k<3;k++){t+=(P[v*3+k]-a[k])*(b[k]-a[k]);l+=(b[k]-a[k])**2}if(t/l>+(process.env.FT||.5))g=-1}vg[v]=g}
const lo=[9,9,9],hi=[-9,-9,-9];for(let v=0;v<n;v++)if(vg[v]>=0)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[v*3+k]);hi[k]=Math.max(hi[k],P[v*3+k])}for(let k=0;k<3;k++){lo[k]-=.03;hi[k]+=.03}
const S=lo.map((l,k)=>Math.ceil((hi[k]-l)/h)),[sx,sy,sz]=S,N=sx*sy*sz,out=new Uint8Array(N*4);
for(const g of[0,1]){const hx=new Map(),hz=new Map(),seed=new Int16Array(N).fill(-1);
 for(let e=0;e<F.length;e+=3){const T=[F[e],F[e+1],F[e+2]],own=T.every(v=>vg[v]===g);if(!own&&!(g===0&&T.every(v=>vg[v]>=0)))continue;const cp=T.some(v=>cape[dom[v]])?1:0;
  // along x for each (y,z), along z for each (y,x)
  for(const[A,B,M]of[[2,0,hx],[0,2,hz]]){if(!own&&M===hx)continue;const p=T.map(v=>[(P[v*3+1]-lo[1])/h-.5,(P[v*3+A]-lo[A])/h-.5,(P[v*3+B]-lo[B])/h-.5]),y0=Math.ceil(Math.min(p[0][0],p[1][0],p[2][0])),y1=Math.floor(Math.max(p[0][0],p[1][0],p[2][0])),a0=Math.ceil(Math.min(p[0][1],p[1][1],p[2][1])),a1=Math.floor(Math.max(p[0][1],p[1][1],p[2][1])),den=(p[1][1]-p[0][1])*(p[2][0]-p[0][0])-(p[2][1]-p[0][1])*(p[1][0]-p[0][0]);if(Math.abs(den)<1e-9)continue;
   for(let y=y0;y<=y1;y++)for(let a=a0;a<=a1;a++){const u=((a-p[0][1])*(p[2][0]-p[0][0])-(p[2][1]-p[0][1])*(y-p[0][0]))/den,w=((p[1][1]-p[0][1])*(y-p[0][0])-(a-p[0][1])*(p[1][0]-p[0][0]))/den;if(u<0||w<0||u+w>1)continue;const k=y*1000+a;let l=M.get(k);if(!l)M.set(k,l=[]);l.push([p[0][2]+u*(p[1][2]-p[0][2])+w*(p[2][2]-p[0][2]),cp])}}
  if(!own)continue;for(const v of T){const i=[0,1,2].map(k=>Math.floor((P[v*3+k]-lo[k])/h));seed[(i[0]*sy+i[1])*sz+i[2]]=dom[v]}
  // middles of edges and of the face, so that large triangles leave seeds too
  for(const w of[[.5,.5,0],[0,.5,.5],[.5,0,.5],[.34,.33,.33]]){const i=[0,1,2].map(k=>Math.floor((T.reduce((s,v,q)=>s+P[v*3+k]*w[q],0)-lo[k])/h));seed[(i[0]*sy+i[1])*sz+i[2]]=dom[T[w[0]?0:1]]}}
 const ins=new Uint8Array(N);for(let x=0;x<sx;x++)for(let y=0;y<sy;y++){const Z=hz.get(y*1000+x);for(let z=0;z<sz;z++){const X=hx.get(y*1000+z);if(!X)continue;let a=null,b=null;for(const q of X){if(q[0]<x&&(!a||q[0]>a[0]))a=q;if(q[0]>x&&(!b||q[0]<b[0]))b=q}if(!a||!b)continue;let c=0,d=0;if(Z)for(const q of Z){if(q[0]<z)c=1;else d=1}if(c&&d||g===0&&a[1]&&b[0]-a[0]<24)ins[(x*sy+y)*sz+z]=1}}
 // depth and nearest bone by two sweeps
 const dst=new Float32Array(N),lab=new Int16Array(N).fill(-1),far=new Float32Array(N).fill(1e6);for(let i=0;i<N;i++){dst[i]=ins[i]?1e6:0;if(seed[i]>=0){far[i]=0;lab[i]=seed[i]}}
 const nb=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const o=(a*sy+b)*sz+c;if(o<0)nb.push([a,b,c,o,Math.hypot(a,b,c)])}
 for(const dir of[1,-1,1,-1])for(let q=0;q<N;q++){const i=dir>0?q:N-1-q,z=i%sz,y=((i-z)/sz)%sy,x=((i-z)/sz-y)/sy;for(const[a,b,c,o,w]of nb){const X=x+a*dir,Y=y+b*dir,Z=z+c*dir;if(X<0||Y<0||Z<0||X>=sx||Y>=sy||Z>=sz)continue;const k=i+o*dir;if(dst[k]+w<dst[i])dst[i]=dst[k]+w;if(far[k]+w<far[i]){far[i]=far[k]+w;lab[i]=lab[k]}}}
 let c=0;for(let i=0;i<N;i++)if(ins[i]&&lab[i]>=0){c++;out[i*4+g*2]=lab[i]+1;out[i*4+g*2+1]=Math.max(1,Math.min(250,Math.round((dst[i]-.5)*h*1000)))}console.log(nm,'set',g,c)}
Wr(`/tmp/c/${nm}/vox2.bin`,out);Wr(`/tmp/c/${nm}/vox2.json`,JSON.stringify({lo,S,h}))}
