// The student's 3D avatar: one shared body, with hair, face and clothes that swap on it.
// Used by the site's pictures (cards, lists, shop), the Locker's turning figure, and any 3D scene that wants the student in it.
// A look is {skin, hair, hairc, eyes, eyec, brows, nose, mouth, marks, beard, top:{m,c}, bottom:{m,c}, shoes:{m,c}, hat, eyewear, extra}: m is a model in models/student/, c its colours by part. The last three may be null.
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {MeshoptDecoder} from './three-meshopt.js';
import {makeFace,facePics} from './student-face.js?v=202612260551';
const files={},file=u=>files[u]??=fetch(new URL(u,import.meta.url)).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete files[u];throw e});
// the models are packed (tools/student/pack.mjs), so they need the decoder
const parse=async u=>{const[b]=await Promise.all([file(u),MeshoptDecoder.ready]);return new Promise((a,n)=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(b.slice(0),'',a,n))};
const SLOT=['top','bottom','shoes','hat','eyewear','extra'];
const BODY='models/student-body.glb',worn=m=>m==='academy'?'models/student-academy.glb':`models/student/${m}.glb`;
// starts every download a look needs at once, instead of the body first and the rest after it; done when all have arrived
export const ahead=l=>Promise.allSettled([facePics(l),...[BODY,l.hair&&worn('hair-'+l.hair),l.beard&&l.beard!=='A'&&worn('beard-'+l.beard),...SLOT.map(s=>l[s]&&worn(l[s].m))].map(u=>u&&file(u))]);
const LONG=['academy','joggers','jeans','cargos','wideleg','flares'];   // trousers that hang over the shoe: fur trim is tucked away under them
/* Presses hair in under a hat, so no style ever pokes through it. A hat model carries fit: hair whose distance t from the plane n.p=d
   lies between lo and hi stays within the skull grown by o; outside that it is let out again by g per unit, so it bulges out below the brim.
   A ponytail hangs free: a hair model's fit.tail says how far back it starts, fit.side how far out to the sides.
   fit.knob does the same for buns and puffs, by their distance from the head; with fit.open they still flatten under a hat that covers the head.
   fit.g makes a narrower dent under a headband.
   fit.under names the style to wear instead when a hat covers the head, with fit.band also under a crown or flowers;
   fit.short is the one to wear with a headband. A headband's own fit.to is how far down it reaches. */
const SKULL=[.885,.0975,.115,.1015,2.4];
function pressed(g,f,h={}){const c=g.clone(),P=c.attributes.position,[cy,a,b,d,k]=SKULL;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),t=f.n[0]*x+f.n[1]*y+f.n[2]*z-f.d,out=t<f.lo?f.lo-t:t>f.hi?t-f.hi:0;if(out>.12)continue;
    const Y=Math.max(y-cy,0),e=(Math.abs(x/(a+f.o))**k+(Y/(b+f.o))**k+Math.abs(z/(d+f.o))**k)**(1/k),max=1+out*(f.hi<1&&h.g||f.g);if(e<=max)continue;
    const free=Math.min(1,Math.max(0,f.to?(f.to-y)/.012:0,h.tail?(h.tail-z)/.01:0,h.side?(Math.abs(x)-h.side)/.01:0,h.knob&&!(h.open&&f.hi>1)?(e-h.knob)/.12:0)),q=max/e*(1-free)+free;P.setXYZ(i,x*q,y>cy?cy+Y*q:y,z*q)}
  c.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P.count*3),3));c.computeVertexNormals();return c}
const PADDED=['puffer','vest'];   // thick tops: straps and ribbons lie further out on them
function over(g){const c=g.clone(),P=c.attributes.position=c.attributes.position.clone();for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);P.setZ(i,z+.0115*Math.max(-1,Math.min(1,(z+.012)/.03))*Math.min(1,Math.max(0,(.748-y)/.02)))}return c}
// what is worn on the back. It comes off while they carry something there (bare)
export const BACKWEAR=['backpack','wings','cape','guitar','skateboard','satchel','jetpack','butterfly','dragonwings','foxtail','bearpack','shellpack'];
// long hair lies against the back, so a board or guitar rides behind it, this far (its strap stays on the shoulder)
const LONGHAIR={D:.06,F:.03,Q:.06,V:.06,W:.085,Y:.076,S2:.06},RIDES=['skateboard','guitar'],PACKS=['satchel','backpack','jetpack','shellpack','bearpack'];
// strap 1: only its ends at the pack go along. 2: and where the shoulder straps come down the back they go in under the shirt, or they would show through the hair when the arms swing
function behind(g,far,strap){const c=g.clone(),P=c.attributes.position=c.attributes.position.clone(),to=(v,w)=>Math.min(1,Math.max(0,v/w));for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);P.setZ(i,!strap?z-far:y<=.58?z-far*to(-z-.07,.015):strap>1?z+.035*to(.76-y,.05)*to(-z-.03,.02):z)}return c}
/* under a pack, long hair is pressed flat: from the shoulders down all of it lies between BACK and FLAT, so the pack can touch the back as it does over short hair, only CARRY further out: what sticks out of the hair ends inside the pack. The back slopes out below WAIST. more: how much further out all of it lies on a thick top.
   pack 'satchel': the hair lies over its strap, thicker, and its ends go in under the bag. 'shellpack': its rim is thin, so the hair draws together behind it and ends there. hood: the hair lies over the hood */
const BACK=.072,FLAT=.096,CARRY=.007,WAIST=.58,OVER=.008,WIDE=.024,HOOD=.026;
function tucked(g,more,pack,hood){const wide=pack==='satchel',shell=pack==='shellpack',BK=BACK+more+(wide?OVER:0),FL=FLAT+more+(wide?OVER+WIDE:0),out=y=>Math.max(0,WAIST-y)*.12+(hood?HOOD*Math.min(1,Math.max(0,(y-(shell?.67:.62))/.04)):0)-(wide?.024*Math.min(1,Math.max(0,(.6-y)/.05)):0);const c=g.clone(),S=g.attributes.position,P=c.attributes.position=new THREE.BufferAttribute(new Float32Array(S.count*3),3);let far=FL;for(let i=0;i<S.count;i++)if(S.getY(i)<.72)far=Math.max(far,-S.getZ(i));
  const k=(FL-BK)/(far-BK);for(let i=0;i<S.count;i++){const low=S.getY(i),y=shell&&low<.6?.6-(.6-low)*.2:low,z=S.getZ(i),f=Math.min(1,Math.max(0,(.8-y)/.08));P.setXYZ(i,S.getX(i)*(shell&&-z>BK?1-.42*Math.min(1,Math.max(0,(.7-y)/.1)):1),y,-z>BK?z+(-BK-(-z-BK)*k-out(y)-z)*f:z)}return c}
/* over a cape, long hair lies on the cloth: from the shoulders down it is laid as far back as the cape hangs there, SINK of it under the cloth, so no gap shows, and it moves with that
   spot of the cloth. o: the part, g: its geometry, main: the cloth, cg: the cloth's geometry */
const SINK=.008,CELL=.01;
function draped(o,g,main,cg){const S=g.attributes.position,Q=cg.attributes.position,H=new Map(),at=(x,y)=>Math.round(x/CELL)+','+Math.round(y/CELL);
  for(let i=0;i<S.count;i++){const y=S.getY(i),z=S.getZ(i);if(y>.8||z>-.05)continue;const k=at(S.getX(i),y),q=H.get(k);if(!q)H.set(k,{x:S.getX(i),y,z});else if(z<q.z)q.z=z}
  // the outer side of the cloth, and how it hangs on the bones round each place of the hair
  const rim=new Map(),out=[],cell=(i,d=.02)=>Math.round(Q.getX(i)/d)+','+Math.round(Q.getY(i)/d);for(let i=0;i<Q.count;i++){const k=cell(i);rim.set(k,Math.min(rim.get(k)??9,Q.getZ(i)))}
  for(let i=0;i<Q.count;i++)if(Q.getZ(i)<rim.get(cell(i))+.012)out.push(i);
  const names=o.skeleton.bones.map(b=>b.name),si=cg.attributes.skinIndex,sw=cg.attributes.skinWeight,to=main.skeleton.bones.map(b=>names.indexOf(b.name)),rows=new Map();
  for(const h of H.values()){const w=new Map();let all=0,z=0;for(const i of out){const d=(Q.getX(i)-h.x)**2+(Q.getY(i)-h.y)**2;if(d>.0016)continue;const f=Math.exp(-d/.0003);all+=f;z+=f*Q.getZ(i);for(let j=0;j<4;j++){const b=to[si.getComponent(i,j)];if(b>=0)w.set(b,(w.get(b)||0)+f*sw.getComponent(i,j))}}
    if(!all)continue;h.w=w;const y=Math.round(h.y/CELL);(rows.get(y)||rows.set(y,[]).get(y)).push(h.z-z/all+SINK)}
  if(!rows.size)return g;
  const top=80,low=Math.min(...rows.keys()),far=[];let was=0;for(let y=top;y>=low;y--){const L=(rows.get(y)||[]).sort((a,b)=>a-b);was=Math.max(was,L.length?L[Math.floor(L.length*.85)]:0);far.push(was)}
  const even=far.map((v,i)=>{let a=0;for(let j=-3;j<=3;j++)a+=far[Math.min(far.length-1,Math.max(0,i+j))];return a/7});
  const c=g.clone(),n=S.count,P=c.attributes.position=new THREE.BufferAttribute(new Float32Array(n*3),3),I=new THREE.BufferAttribute(new Uint16Array(n*4),4),W=new THREE.BufferAttribute(new Float32Array(n*4),4),gi=g.attributes.skinIndex,gw=g.attributes.skinWeight;
  for(let i=0;i<n;i++){const x=S.getX(i),y=S.getY(i),z=S.getZ(i),f=top-y/CELL,a=Math.floor(f),u=f<=0?0:a>=even.length-1?even.at(-1):even[a]+(even[a+1]-even[a])*(f-a),on=Math.min(1,Math.max(0,(-z-.02)/.04));P.setXYZ(i,x,y,z-u*on);
    const h=H.get(at(x,y)),m=h&&h.w?Math.min(1,Math.max(0,(.79-y)/.07))*on:0,w=new Map();for(let j=0;j<4;j++)w.set(gi.getComponent(i,j),(w.get(gi.getComponent(i,j))||0)+gw.getComponent(i,j)*(1-m));
    if(m){let all=0;for(const v of h.w.values())all+=v;for(const[b,v]of h.w)w.set(b,(w.get(b)||0)+v/all*m)}
    const L=[...w].sort((p,q)=>q[1]-p[1]).slice(0,4),all=L.reduce((s,q)=>s+q[1],0);for(let j=0;j<4;j++){I.setComponent(i,j,L[j]?L[j][0]:0);W.setComponent(i,j,L[j]?L[j][1]/all:0)}}
  c.setAttribute('skinIndex',I);c.setAttribute('skinWeight',W);return c}
/* A guitar's neck and the tips of wings stay clear of hats, also when the head leans back in a run or in the saddle.
   The guitar hangs flatter, turned by LEAN round the middle of its body, with its neck a little off the back, so the arms swing past it. Wings under a wide hat sit DROP lower and bend back above FOLD */
const LEAN=.38,OFF=.14,AWAY=.003,DROP=.05,FOLD=.7,BEND=.55,BRIMS=['wizard','capback','bucket','tophat','santa'],TIPS=['dragonwings','butterfly'];
function leaned(g){const c=g.clone(),P=c.attributes.position=c.attributes.position.clone(),N=c.attributes.normal=c.attributes.normal.clone(),s=Math.sin(-LEAN),k=Math.cos(LEAN),X=0,Y=.585;
  for(let i=0;i<P.count;i++){const x=P.getX(i)-X,y=P.getY(i)-Y,a=N.getX(i),b=N.getY(i);P.setXY(i,X+x*k-y*s,Y+x*s+y*k);N.setXY(i,a*k-b*s,a*s+b*k);P.setZ(i,P.getZ(i)-AWAY-Math.max(0,Math.hypot(x,y)-.06)*OFF*(y>0?1:0))}return c}
function folded(g){const c=g.clone(),P=c.attributes.position=c.attributes.position.clone();for(let i=0;i<P.count;i++){const y=P.getY(i);P.setY(i,y-DROP);P.setZ(i,P.getZ(i)-Math.max(0,y-FOLD)*BEND)}return c}
/* What is tied round the neck lies flat at the back under long hair: behind NAPE only a SQUASH of its depth is left */
const NAPE=.066,SQUASH=.2,TIED=['bandana','scarf'];
function flat(g){const c=g.clone(),P=c.attributes.position=c.attributes.position.clone();for(let i=0;i<P.count;i++){const z=P.getZ(i);if(z<-NAPE)P.setZ(i,-NAPE+(z+NAPE)*SQUASH)}return c}
/* A ponytail stays clear of what is worn on the back. The high one swings out this far from its band down to where the pack begins (ON), and its end moves with the back */
const TAIL={backpack:.08,bearpack:.075,jetpack:.05,shellpack:.04,skateboard:.055,guitar:.025,cape:.05,satchel:.01},ON=.72;
const tailed=(o,g)=>{const c=g.clone(),n=g.attributes.position.count,bone=k=>o.skeleton.bones.findIndex(b=>b.name===k),head=bone('Head'),back=bone('Spine02');c.attributes.position=c.attributes.position.clone();c.attributes.skinIndex=new THREE.BufferAttribute(new Uint16Array(n*4),4);c.attributes.skinWeight=new THREE.BufferAttribute(new Float32Array(n*4),4);
  return{c,P:c.attributes.position,n,hang(i,e){c.attributes.skinIndex.setXYZW(i,head,back,0,0);c.attributes.skinWeight.setXYZW(i,1-e,e,0,0)}}};
function swung(o,g,from,far){const{c,P,n,hang}=tailed(o,g);
  for(let i=0;i<n;i++){const d=Math.min(1,Math.max(0,(.97-P.getY(i))/(.97-ON)))*Math.min(1,Math.max(0,(from-P.getZ(i))/.01)),e=d*d*(3-2*d);P.setZ(i,P.getZ(i)-far*e);hang(i,e)}return c}
/* The low one, worn under hats, keeps its shape: it is SMALL times as big and lifted by LIFTED round its band (BAND: y, z). Past its first part (.03 to .14 below the band) all of it follows the back equally (HALF), so it never bends into a flag */
const BAND=[.845,-.135],SMALL=.75,LIFTED=.5,HALF=.7;
function lifted(o,g,from){const{c,P,n,hang}=tailed(o,g),N=c.attributes.normal=g.attributes.normal.clone(),[Y,Z]=BAND;
  for(let i=0;i<n;i++){const y=P.getY(i)-Y,z=P.getZ(i)-Z,on=Math.min(1,Math.max(0,(from-P.getZ(i))/.001))*Math.min(1,Math.max(0,(.03-y)/.02)),t=LIFTED*on,q=1-(1-SMALL)*on,s=Math.sin(t),k=Math.cos(t),a=N.getY(i),b=N.getZ(i),d=Math.min(1,Math.max(0,(-.03-y)/.11))*on;
    P.setXYZ(i,P.getX(i)*q,Y+(y*k-z*s)*q,Z+(y*s+z*k)*q);N.setXYZ(i,N.getX(i),a*k-b*s,a*s+b*k);hang(i,HALF*d*d*(3-2*d))}return c}
/* A chain or ribbon round the neck, laid on the top that is worn, whatever it is: wherever it would sink into the cloth it comes up to lie on it, and it moves with that spot of the
   cloth. Beads and stones stay whole; a ribbon keeps its thickness. o: the part, g: its geometry, tops: the parts of the top */
const LAID=['necklace','pearls','medal'],HIGHEST=.035;
function laid(o,g,tops){const c=g.clone(),P=c.attributes.position=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3),n=P.count,src=g.attributes.position,ix=g.index,up=Array.from({length:n},(_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};
  const same=new Map();for(let i=0;i<n;i++){P.setXYZ(i,src.getX(i),src.getY(i),src.getZ(i));const k=[0,1,2].map(q=>Math.round(P.array[i*3+q]*2e4)).join();if(same.has(k))up[root(i)]=root(same.get(k));else same.set(k,i)}
  for(let i=0;i<ix.count;i+=3){up[root(ix.getX(i+1))]=root(ix.getX(i));up[root(ix.getX(i+2))]=root(ix.getX(i))}
  // the cloth's triangles near the neck: a corner, two sides, the middle, the way it faces, and whose they are
  const box=new THREE.Box3().setFromBufferAttribute(src).expandByScalar(.05),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),F=[];
  for(const t of tops){const p=t.geometry.attributes.position,x=t.geometry.index;for(let i=0;i<x.count;i+=3){const v=[x.getX(i),x.getX(i+1),x.getX(i+2)];A.fromBufferAttribute(p,v[0]);if(!box.containsPoint(A))continue;B.fromBufferAttribute(p,v[1]).sub(A);C.fromBufferAttribute(p,v[2]).sub(A);
    const w=B.clone().cross(C);F.push({a:A.clone(),e:B.clone(),f:C.clone(),m:A.clone().addScaledVector(B,1/3).addScaledVector(C,1/3),w,t,v})}}
  /* How far a spot has to come out so that it lies clear above the outermost cloth there. Out is the way the cloth round it faces on the whole; the height is measured along that line */
  const D=new THREE.Vector3(),H=new THREE.Vector3(),T=new THREE.Vector3(),Q=new THREE.Vector3(),O=new THREE.Vector3();
  const lift=(x,y,z,clear)=>{O.set(x,y,z);D.set(0,0,0);const N=[];for(const q of F){const d=q.m.distanceToSquared(O);if(d<.0036){N.push(q);if(q.w.x*x+q.w.z*z+q.w.y*.1>0)D.addScaledVector(q.w,1/(d+.0002))}}
    if(!D.lengthSq())return[0,0,0,0,null];D.normalize();let far=-1,by=null;
    for(const q of N){H.crossVectors(D,q.f);const e=q.e.dot(H);if(Math.abs(e)<1e-12)continue;T.subVectors(O,q.a);const u=T.dot(H)/e;if(u<0||u>1)continue;Q.crossVectors(T,q.e);const v=D.dot(Q)/e;if(v<0||u+v>1)continue;const h=q.f.dot(Q)/e;if(h>-.03&&h<HIGHEST&&(!by||h>far)){far=h;by=[q.t,q.v[u+v<.5?0:u>v?1:2]]}}
    const u=by?Math.max(0,far+clear):0;return[D.x*u,D.y*u,D.z*u,u,by]};
  const I=new THREE.BufferAttribute(new Uint16Array(n*4),4),W=new THREE.BufferAttribute(new Float32Array(n*4),4),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,names=o.skeleton.bones.map(b=>b.name);for(let i=0;i<n;i++)for(let k=0;k<4;k++){I.setComponent(i,k,si.getComponent(i,k));W.setComponent(i,k,sw.getComponent(i,k))}
  const hang=(i,q)=>{if(!q)return;const[s,v]=q,t=s.geometry.attributes,B=s.skeleton.bones,to=[0,1,2,3].map(k=>names.indexOf(B[t.skinIndex.getComponent(v,k)].name));if(to.some((j,k)=>j<0&&t.skinWeight.getComponent(v,k)>0))return;for(let k=0;k<4;k++){I.setComponent(i,k,Math.max(0,to[k]));W.setComponent(i,k,t.skinWeight.getComponent(v,k))}};
  const of=new Map();for(let i=0;i<n;i++){const r=root(i);(of.get(r)||of.set(r,[]).get(r)).push(i)}
  const beads=[];for(const L of of.values()){const lo=[9,9,9],hi=[-9,-9,-9];for(const i of L)for(let k=0;k<3;k++){const v=P.array[i*3+k];lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)}
    const size=Math.max(...hi.map((h,k)=>h-lo[k])),m=lo.map((l,k)=>(l+hi[k])/2);
    if(size<.02){const u=lift(...m,Math.min(...hi.map((h,k)=>h-lo[k]))*.42);beads.push({L,m,at:new THREE.Vector3(m[0]+u[0],m[1]+u[1],m[2]+u[2]),by:u[4]})}   // a bead
    else if(size<.07){let u=[0,0,0,0];for(const i of L){const q=lift(P.getX(i),P.getY(i),P.getZ(i),.0004);if(q[3]>u[3])u=q}for(const i of L)P.setXYZ(i,P.getX(i)+u[0],P.getY(i)+u[1],P.getZ(i)+u[2])}   // a stone or its frame
    else{const at=L.map(i=>new THREE.Vector3().fromBufferAttribute(P,i)),U=at.map(p=>lift(p.x,p.y,p.z,.0012)),round=at.map(p=>{const E=[];for(let e=0;e<at.length;e++)if(at[e].distanceToSquared(p)<.0004)E.push(e);return E}),by=f=>round.map((E,a)=>f(a,E));
      const most=by((a,E)=>Math.max(...E.map(e=>U[e][3]))),even=by((a,E)=>Math.max(U[a][3],E.reduce((m,e)=>m+most[e],0)/E.length)),way=by((a,E)=>{const w=new THREE.Vector3();for(const e of E)w.x+=U[e][0],w.y+=U[e][1],w.z+=U[e][2];return w.normalize()});
      // every point moves like the ones round it, right across the ribbon, or its edges would fray in a run
      L.forEach((i,a)=>hang(i,U[a][4]));const own=L.map(i=>[0,1,2,3].map(k=>[I.getComponent(i,k),W.getComponent(i,k)])),soft=at.map(p=>{const w=new Map();at.forEach((q,e)=>{const f=.035-q.distanceTo(p);if(f>0)for(const[j,x]of own[e])w.set(j,(w.get(j)||0)+x*f)});return[...w].sort((x,y)=>y[1]-x[1]).slice(0,4)});
      L.forEach((i,a)=>{const p=at[a].clone().addScaledVector(way[a],even[a]),all=soft[a].reduce((x,y)=>x+y[1],0);P.setXYZ(i,p.x,p.y,p.z);for(let k=0;k<4;k++){I.setComponent(i,k,soft[a][k]?soft[a][k][0]:0);W.setComponent(i,k,soft[a][k]?soft[a][k][1]/all:0)}})}}   // a ribbon, lifted evenly
  // over folds and collars the beads would bunch up here and leave gaps there: they are set at even distances along the string they make round the neck
  if(beads.length>2){beads.sort((a,b)=>Math.atan2(a.m[0],a.m[2]+.01)-Math.atan2(b.m[0],b.m[2]+.01));const n=beads.length,far=beads.map((b,i)=>b.at.distanceTo(beads[(i+1)%n].at)),step=far.reduce((x,y)=>x+y)/n;
    const to=[];for(let i=0,j=0,past=0;i<n;i++){while(j<n-1&&past+far[j]<step*i)past+=far[j++];to.push(beads[j].at.clone().lerp(beads[(j+1)%n].at,(step*i-past)/far[j]))}
    beads.forEach((b,i)=>{for(const v of b.L){P.setXYZ(v,P.getX(v)+to[i].x-b.m[0],P.getY(v)+to[i].y-b.m[1],P.getZ(v)+to[i].z-b.m[2]);hang(v,b.by)}});
    // and each one moves like its neighbors too, or a raised arm would pull the string apart
    const own=beads.map(b=>{const w=new Map();for(let k=0;k<4;k++){const j=I.getComponent(b.L[0],k);w.set(j,(w.get(j)||0)+W.getComponent(b.L[0],k))}return w}),round=Math.max(2,Math.round(.04/step));
    beads.forEach((b,i)=>{const w=new Map();for(let e=-round;e<=round;e++)for(const[j,x]of own[(i+e+n)%n])w.set(j,(w.get(j)||0)+x*(round+1-Math.abs(e)));const top=[...w].sort((x,y)=>y[1]-x[1]).slice(0,4),all=top.reduce((x,y)=>x+y[1],0);for(const v of b.L)for(let k=0;k<4;k++){I.setComponent(v,k,top[k]?top[k][0]:0);W.setComponent(v,k,top[k]?top[k][1]/all:0)}})}
  c.setAttribute('skinIndex',I);c.setAttribute('skinWeight',W);return c}
// Turns a copy of the bare body (its bones and skin) into the student. set(look) changes hair, face and clothes.
export async function dress(body){
  let skin;const bones={};body.traverse(o=>{if(o.isSkinnedMesh)skin=o;if(o.isBone)bones[o.name]=o});
  skin.geometry=skin.geometry.clone();skin.material=skin.material.clone();skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;
  const face=await makeFace(THREE,skin,bones.Head),full=skin.geometry.index.array.slice();
  const pieces={},on={};
  // clothes and hair that hang on the same bones in the same way share one skeleton, so it is worked out and sent to the graphics card once
  const skels=[],shared=s=>{const B=s.bones.map(b=>bones[b.name]),I=s.boneInverses;let k=skels.find(q=>q.bones.length===B.length&&q.bones.every((b,i)=>b===B[i])&&q.boneInverses.every((m,i)=>m.elements.every((e,j)=>Math.abs(e-I[i].elements[j])<1e-6)));
    if(!k)skels.push(k=new THREE.Skeleton(B,I));return k};
  const bind=o=>{o.removeFromParent();o.bind(shared(o.skeleton),skin.bindMatrix);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.visible=false;skin.parent.add(o)};
  const load=(id,url,node)=>pieces[id]??=parse(url).then(q=>{const at=node?q.scene.getObjectByName(node):q.scene,parts=[];let hide=[],fit=null;at.traverse(o=>{if(o.userData.hide)hide=o.userData.hide;if(o.userData.fit)fit=o.userData.fit;if(o.isSkinnedMesh)parts.push(o)});parts.forEach(bind);return{parts,hide,fit}}).catch(e=>{delete pieces[id];throw e});
  let turn=0,light=false,back=false;const bare=v=>{light=v;if(on.extra&&back)for(const o of on.extra.parts)o.visible=!v};
  // changes the look; the figure keeps its old look until every new part has arrived. pause: where nobody is looking at the figure, waits between two pieces of work
  async function set(l,pause){
    const my=++turn,want={hair:l.hair?load('hair-'+l.hair,worn('hair-'+l.hair)):null,beard:l.beard&&l.beard!=='A'?load('beard-'+l.beard,worn('beard-'+l.beard)):null};
    for(const s of SLOT){const w=l[s];want[s]=w?load(s+'-'+w.m,worn(w.m),w.m==='academy'?s:null):null}
    const got={};for(const k in want)got[k]=await want[k];const a=got.hair&&got.hair.fit,b=got.hat&&got.hat.fit,low=a&&b&&(b.hi>1||a.band&&b.n[1]>.5?a.under:b.n[2]===1?a.short:null);if(low)got.hair=await load('hair-'+low,worn('hair-'+low));if(my!==turn)return false;
    await face.set({eyes:l.eyes,brows:l.brows,mouth:l.mouth,nose:l.nose,iris:l.eyec,hair:l.hairc,tone:l.skin,marks:l.marks,beard:l.beard},pause);if(my!==turn)return false;
    const off=new Set();for(const k in got){if(on[k]&&on[k]!==got[k])for(const o of on[k].parts)o.visible=false;on[k]=got[k];if(!got[k])continue;
      for(const o of got[k].parts){const n=o.material.name;o.visible=!(k==='shoes'&&/fur$/.test(n)&&l.bottom&&LONG.includes(l.bottom.m));if(k==='hair'||k==='beard'){if(!/band/.test(n))o.material.color.set(l.hairc).multiplyScalar(1.25)}else{const c=(l[k].c||{})[n.split('-').pop()];o.userData.own??=o.material.color.clone();if(c)o.material.color.set(c);else o.material.color.copy(o.userData.own);if(/glass$/.test(n)){o.material.transparent=true;o.material.opacity=.14;o.material.depthWrite=false;o.castShadow=false}else if(/lens$/.test(n))o.material.roughness=.25}}
      for(const t of got[k].hide)off.add(t)}
    if(got.hair){const fits=['hat','eyewear'].filter(k=>got[k]&&got[k].fit),key='fit '+fits.map(k=>l[k].m).join(' ');for(const o of got.hair.parts){o.userData.full??=o.geometry;o.geometry=fits.length?(o.userData[key]??=fits.reduce((g,k)=>pressed(g,got[k].fit,got.hair.fit||undefined),o.userData.full)):o.userData.full;
      if(got.extra&&LONGHAIR[l.hair]&&PACKS.includes(l.extra.m)){const more=l.top&&PADDED.includes(l.top.m)?.0115:0,hood=!!l.top&&l.top.m==='hoodie';o.geometry=o.userData['tucked '+more+l.extra.m+hood+key]??=tucked(o.geometry,more,l.extra.m,hood)}
      else if(got.extra&&l.hair==='E'&&TAIL[l.extra.m]&&!/band/.test(o.material.name))o.geometry=o.userData['swung '+l.extra.m+key]??=low?lifted(o,o.geometry,got.hair.fit.tail):swung(o,o.geometry,got.hair.fit.tail,TAIL[l.extra.m]);
      else if(got.extra&&LONGHAIR[l.hair]&&l.extra.m==='cape'){const thick=!!l.top&&PADDED.includes(l.top.m),q=got.extra.parts.find(q=>/main$/.test(q.material.name));q.userData.full??=q.geometry;o.geometry=o.userData['cape '+thick+key]??=draped(o,o.geometry,q,thick?(q.userData.over??=over(q.userData.full)):q.userData.full)}}}
    if(got.extra){const thick=l.top&&PADDED.includes(l.top.m);for(const o of got.extra.parts){o.userData.full??=o.geometry;const pack=PACKS.includes(l.extra.m),strap=/trim$/.test(o.material.name),far=(pack||RIDES.includes(l.extra.m)&&!/loop$/.test(o.material.name))&&LONGHAIR[l.hair]&&(pack?CARRY:LONGHAIR[l.hair]);o.geometry=thick&&(pack||!far)?(o.userData.over??=over(o.userData.full)):o.userData.full;
      if(far)o.geometry=o.userData['behind'+far+(pack&&thick)]??=behind(o.geometry,far,pack&&strap?l.extra.m==='satchel'?1:2:0);
      const G=o.geometry,m=l.extra.m,turned=m==='guitar'&&!/loop$/.test(o.material.name)?leaned:TIPS.includes(m)&&l.hat&&BRIMS.includes(l.hat.m)?folded:TIED.includes(m)&&LONGHAIR[l.hair]?flat:null;
      if(turned)o.geometry=o.userData[turned.name+G.uuid]??=turned(G);
      if(got.top&&LAID.includes(l.extra.m))o.geometry=o.userData['on '+l.top.m]??=laid(o,o.geometry,got.top.parts)}}
    back=!!(l.extra&&BACKWEAR.includes(l.extra.m));bare(light);
    const ix=skin.geometry.index;let n=0;for(let t=0;t<full.length/3;t++)if(!off.has(t)){ix.array[n++]=full[t*3];ix.array[n++]=full[t*3+1];ix.array[n++]=full[t*3+2]}ix.needsUpdate=true;skin.geometry.setDrawRange(0,n);return true}
  // how high and how far out to the side the hat and hair reach, for framing
  const reach=()=>{let top=0,side=0;for(const k of['hat','hair'])if(on[k])for(const o of on[k].parts){const g=o.geometry;g.boundingBox||g.computeBoundingBox();top=Math.max(top,g.boundingBox.max.y);if(k==='hair')side=Math.max(side,g.boundingBox.max.x)}return{top,side}};
  return{skin,bones,face,set,bare,reach};
}
export async function makeStudent(){
  const g=await parse(BODY),root=new THREE.Group();root.add(g.scene);root.updateMatrixWorld(true);
  const d=await dress(g.scene),mixer=new THREE.AnimationMixer(g.scene),clips=Object.fromEntries(g.animations.map(c=>[c.name,mixer.clipAction(c)]));
  return{root,mixer,clips,...d};
}
// the body as it is, with its bones and moves but without hair, face or clothes: all that ready-made bodies need (realm-bodies.js)
export async function bareBody(){const g=await parse(BODY),root=new THREE.Group();root.add(g.scene);root.updateMatrixWorld(true);let skin;g.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
  const mixer=new THREE.AnimationMixer(g.scene);return{root,skin,clips:Object.fromEntries(g.animations.map(c=>[c.name,mixer.clipAction(c)]))}}
const lights=S=>{S.add(new THREE.HemisphereLight('#ffffff','#b9a48f',2.1));const k=new THREE.DirectionalLight('#fff3df',2);k.position.set(1.2,2.2,3);const r=new THREE.DirectionalLight('#bcd4ff',1.1);r.position.set(-2,1.6,-1.8);S.add(k,r)};
/* ---------- still pictures, drawn one at a time on one hidden canvas ---------- */
// what each picture frames: [middle height, height shown, turn, how far in front of the middle it looks]
export const VIEW={bust:[.865,.55,0],head:[.885,.33,.3],face:[.872,.215,0],eyes:[.862,.158,0],nose:[.832,.115,.4,.1],mouth:[.803,.115,0],chin:[.825,.26,.35],top:[.62,.42,.35],bottom:[.29,.56,.4],shoes:[.092,.285,.65],boots:[.13,.33,.65],body:[.51,1.12,.3],hat:[.925,.36,.4],eyewear:[.87,.235,.4],extra:[.67,.36,.35],backpack:[.62,.42,3.6],wings:[.62,.72,3.45],cape:[.56,.52,3.6],guitar:[.68,.60,3.45],skateboard:[.63,.44,3.45],satchel:[.60,.42,3.45],jetpack:[.56,.46,3.6],butterfly:[.66,.80,3.45],dragonwings:[.68,.80,3.45],foxtail:[.54,.46,3.4],bearpack:[.62,.40,3.45],shellpack:[.62,.40,3.45]};
const WHOLE=['bust','body','hat','head'];   // these views stretch upward for tall hair or a tall hat
let studio=null,queue=Promise.resolve();
const open=()=>studio??=(async()=>{const st=await makeStudent(),R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(400,440,false);const S=new THREE.Scene();lights(S);S.add(st.root);st.clips.idle.play();st.mixer.update(.01);return{st,R,S,cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,10)}})().catch(e=>{studio=null;throw e});
// the browser packs a picture in the background, so the next one can be drawn meanwhile; drawn() says when the canvas is free again
const pack=c=>new Promise((a,n)=>c.toBlob(b=>{if(!b)return n(Error('no picture'));const f=new FileReader();f.onload=()=>a(f.result);f.onerror=()=>n(f.error);f.readAsDataURL(b)},'image/webp',.88));
export const drawn=()=>queue;
export function picture(look,view='bust'){
  ahead(look);
  const job=queue.then(async()=>{const{st,R,S,cam}=await open();let[y,h,yaw,z=0]=VIEW[view];await st.set(look);if(WHOLE.includes(view)){const low=y-h/2,far=st.reach(),top=Math.max(y+h/2,far.top+.015);y=(low+top)/2;h=top-low;if(view==='head')h=Math.max(h,far.side*2.2)}const w=h*400/440;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();const x=0;cam.position.set(x+Math.sin(yaw)*3,y+(view==='shoes'||view==='boots'?.9:.12),z+Math.cos(yaw)*3);cam.lookAt(x,y,z);R.render(S,cam);const u=pack(R.domElement);u.catch(()=>{});await new Promise(r=>setTimeout(r));return[u]});
  queue=job.catch(()=>{});return job.then(([u])=>u)}
/* ---------- a figure that turns by dragging, for the Locker and the shop ---------- */
export async function stage(box,look,opt={}){
  ahead(look);const st=await makeStudent();await st.set(look);const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.shadowMap.enabled=true;const S=new THREE.Scene();lights(S);S.add(st.root);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(.34,.37,.045,48),new THREE.MeshStandardMaterial({color:opt.pad||'#2b2836',roughness:.8}));pad.position.y=-.0225;pad.receiveShadow=true;S.add(pad);const lip=new THREE.Mesh(new THREE.TorusGeometry(.345,.006,8,64).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:opt.ring||'#ffd60a'}));S.add(lip);
  const cam=new THREE.PerspectiveCamera(24,1,.1,20),FR={body:[.5,3],bust:[.80,1.55],head:[.88,1.0],legs:[.26,1.7],hat:[.92,1.15],extra:[.68,1.55],shoes:[.10,1.0]};let yaw=.35,drag=null,to='body',back=false,turnTo=null,cur=[...FR.body],was=performance.now(),dead=false,raf=0;
  st.clips.idle.play();const C=R.domElement;C.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';C.setAttribute('role','img');C.setAttribute('aria-label','Your avatar. Drag to turn it.');box.append(C);
  C.onpointerdown=e=>{drag=e.clientX;turnTo=null;C.setPointerCapture(e.pointerId)};C.onpointermove=e=>{if(drag===null)return;yaw+=(e.clientX-drag)*.01;drag=e.clientX};C.onpointerup=C.onpointercancel=C.onlostpointercapture=()=>{drag=null};
  const draw=n=>{if(dead||!box.isConnected){raf=0;return}raf=requestAnimationFrame(draw);if(n-was<30)return;const dt=Math.min(.06,(n-was)/1000);was=n;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;if(cam.aspect!==W/H||C.width!==Math.round(W*R.getPixelRatio())){R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
    let f=to==='extra'&&back?[.62,2]:FR[to]||FR.body;const k=1-Math.exp(-dt*7),T=Math.tan(Math.PI/15);if(to==='body'||to==='bust'||to==='extra'||to==='hat'||to==='head'){const far=st.reach(),low=f[0]-f[1]*T,top=Math.max(f[0]+f[1]*T,far.top+.03);f=[(low+top)/2,Math.max((top-low)/2/T,to==='head'?(far.side+.015)/T/Math.max(cam.aspect,.62):0)]}if(turnTo!==null){yaw+=(turnTo-yaw)*k;if(Math.abs(turnTo-yaw)<.01)turnTo=null}cur=cur.map((v,i)=>v+(f[i]-v)*k);st.mixer.update(dt);st.root.rotation.y=yaw;const d=cur[1]*Math.max(1,.62/cam.aspect);cam.position.set(0,cur[0]+d*.07,d);cam.lookAt(0,cur[0],0);R.render(S,cam)};
  const home=()=>{yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));turnTo=back?2.6:.35};   // to the side that shows the most
  const stop=()=>{dead=true;cancelAnimationFrame(raf);R.dispose();R.forceContextLoss();C.remove()};C.addEventListener('webglcontextlost',stop);raf=requestAnimationFrame(draw);
  // frame('body back') also turns it round, for things worn on the back
  // off the page the figure rests; wake() starts it again after it is put back
  return{wake:()=>{if(!raf&&!dead){was=performance.now();raf=requestAnimationFrame(draw)}},dead:()=>dead,set:l=>st.set(l),home,frame:f=>{const b=/ back$/.test(f);to=f.split(' ')[0];if(b!==back){back=b;home()}},turn:y=>{yaw=y},stop,st,box,draw:()=>{was=-1e3;draw(performance.now())}};
}
export {THREE};
