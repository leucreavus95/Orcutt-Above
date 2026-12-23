// The camp captains: vines, mushrooms, crystals and stones for their skills. All real shapes that stand in the arena, small enough to leave the fighters in
// view, in the colors of the captain they belong to. realm-captains.js asks for them one by one: RlFig3d.thing(captain, [targets], name, ...).
import {T,V,rnd,canvasTex,dot,sprite,EO,clamp,sstep} from '../live-fx.js';
import {GLTFLoader} from '../../three-gltf.js';
import {MeshoptDecoder} from '../../three-meshopt.js';
export const GLOW=0xffe0a0;
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a),mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),BACK=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
const cast_=m=>{m.traverse(o=>{o.castShadow=o.receiveShadow=true});return m};
// colors painted onto a shape from its foot to its top
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3),q=new T.Color();for(let i=0;i<p.count;i++){f(q,p.getX(i),p.getY(i),p.getZ(i));c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g};
const mix=(q,a,b,k)=>q.set(a).lerp(new T.Color(b),clamp(k,0,1));

/* ---------- pieces ---------- */
// Briar: the brown vines he wears, and the pale thorns of his shoulders
const BARK=canvasTex(128,(x,n)=>{x.fillStyle='#7a5138';x.fillRect(0,0,n,n);for(let i=0;i<26;i++){const u=Math.random()*n;x.strokeStyle=i%3?'rgba(62,36,22,.5)':'rgba(166,118,82,.5)';x.lineWidth=2+Math.random()*4;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+rnd(18),n*.3,u+rnd(18),n*.6,u,n);x.stroke()}});BARK.wrapS=BARK.wrapT=T.RepeatWrapping;
const MVINE=mat(0xffffff,{map:BARK}),MTHORN=mat(0xffffff,{vertexColors:true,roughness:.6});
const GTHORN=(()=>{const g=new T.ConeGeometry(.34,1,8,4).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.22*y*y)}g.computeVertexNormals();return paint(g,(q,x,y)=>mix(q,'#8d6f4a','#e6d8b4',y*1.25))})();
const thorn=s=>{const m=new T.Mesh(GTHORN,MTHORN);m.scale.setScalar(s);m.castShadow=true;return m};
// Mossback: the flat golden mushrooms of his back
const MSHROOM=mat(0xffffff,{vertexColors:true,roughness:.7});
const GCAP=(()=>{const P=[[0,1],[.18,.99],[.38,.94],[.6,.84],[.8,.7],[.95,.54],[1,.46],[.96,.41],[.8,.43],[.5,.47],[.12,.5]].reverse().map(([r,y])=>new T.Vector2(r,y)),g=new T.LatheGeometry(P,28);g.computeVertexNormals();
  return paint(g,(q,x,y,z)=>{const r=Math.hypot(x,z);y<.44||r<.9&&y<.52?mix(q,'#8a5a24','#d9a552',1-r):mix(q,'#d98a16','#ffc648',(y-.42)*1.7)})})();
const GSTEM=(()=>{const g=new T.LatheGeometry([[.3,0],[.25,.12],[.19,.4],[.17,.75],[.2,1]].map(([r,y])=>new T.Vector2(r,y)),14);return paint(g,(q,x,y)=>mix(q,'#a88a5c','#f0dfb6',y*1.5))})();
const shroom=(h,w)=>{const g=new T.Group(),c=new T.Mesh(GCAP,MSHROOM),s=new T.Mesh(GSTEM,MSHROOM);s.scale.set(w*.6,h*.72,w*.6);c.scale.set(w,w*.72,w);c.position.y=h*.72-w*.34;g.add(s,c);g.cap=c;return cast_(g)};
// stones, in the color of the ground or of the captain
const GROCK=[0,1,2,3].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=m[k]??=.8+Math.random()*.3;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g});
const ROCKS={},rockMat=c=>ROCKS[c]??=[1,.86,.74].map(k=>mat(new T.Color(c).multiplyScalar(k),{flatShading:true,roughness:.92}));
const rock=(i,c)=>{const m=new T.Mesh(GROCK[i%4],rockMat(c)[i%3]);m.castShadow=m.receiveShadow=true;return m};
// the ground of each captain's land
const SOIL={g:'#86704c',e:'#54423c',t:'#a59a80',l:'#cdb98e',d:'#4e4468',s:'#a8c0d6',a:'#7c5c44'},LAND={puddle:'g',mossback:'g',briar:'g',cinderpaw:'e',slagtooth:'e',scorchwing:'e',pinchworth:'t',tangle:'t',ness:'t',glint:'l',shrill:'l',vane:'l',drip:'d',nil:'d',hollow:'d',longtooth:'s',sleet:'s',howler:'s',overdue:'a',bookworm:'a',sentinel:'a'};
for(const k in SOIL)rockMat(SOIL[k]);rockMat('#d8c49c');
// Puddle's slime, Old Drip's ink, Slagtooth's slag: drops with a soft point, round lumps, and puddles with a thick edge
const MGOO={slime:mat('#3f9a2e',{roughness:.42}),ink:mat('#6b43ad',{roughness:.45}),slag:mat('#e8641a',{roughness:.6,emissive:'#c8380a',emissiveIntensity:.55})};
const GDROP=(()=>{const g=new T.SphereGeometry(1,14,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?1-.42*y:1;p.setXYZ(i,p.getX(i)*k,y>0?y*1.45:y,p.getZ(i)*k)}g.computeVertexNormals();return g})();
const GLUMP=(()=>{const g=new T.SphereGeometry(1,22,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*4+1)*Math.sin(y*3.4)+.06*Math.sin(z*4.4+y*2);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g})();
const GPUD=(()=>{const g=new T.LatheGeometry([[1,0],[.985,.45],[.93,.8],[.8,.97],[.4,1],[0,1]].map(([r,y])=>new T.Vector2(r,y)),40),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.1*Math.sin(a*3+1)+.07*Math.sin(a*5)+.04*Math.sin(a*8+2);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g})();
// the thin wall of a splash with a wavy lip, open at the top
const GCROWN=(()=>{const g=new T.LatheGeometry([[.6,0],[.61,.3],[.66,.62],[.76,.92],[.79,1],[.74,1],[.67,.86],[.6,.5],[.57,.2]].map(([r,y])=>new T.Vector2(r,y)),48),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),l=.74+.26*Math.sin(a*5+.6)*(.7+.3*Math.sin(a*2)),k=1+.06*Math.sin(a*4)*y;p.setXYZ(i,x*k,y*(1+(l-1)*y),z*k)}g.computeVertexNormals();return g})();
for(const k in MGOO)MGOO[k].side=T.DoubleSide;
const drop=(k,s)=>{const m=new T.Mesh(GDROP,MGOO[k]);m.scale.setScalar(s);m.castShadow=true;return m};
// things of the captains, in their own colors: a shape from its outline (turned on a lathe) or from boxes, painted from foot to top
const MPAINT=mat(0xffffff,{vertexColors:true,roughness:.62}),MFLAT=mat(0xffffff,{vertexColors:true,roughness:.7,flatShading:true});
const turn=(P,n,f)=>paint(new T.LatheGeometry(P.map(([r,y])=>new T.Vector2(r,y)),n),f),one=c=>q=>q.set(c);
const join=(...L)=>{const P=[],N=[],C=[],ix=[];for(const g of L){const o=P.length/3,a=g.attributes;P.push(...a.position.array);N.push(...a.normal.array);C.push(...a.color.array);const n=a.position.count;if(g.index)for(const i of g.index.array)ix.push(i+o);else for(let i=0;i<n;i++)ix.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);return g};
const bx=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),typeof c==='function'?c:one(c)),cyl=(r0,r1,h,n,x,y,z,c)=>paint(new T.CylinderGeometry(r0,r1,h,n).translate(x,y,z),typeof c==='function'?c:one(c));
const curve=(P,r,n,f)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>V(...q))),n,r,9,false);return paint(g,f)};
const GOLD=(q,x,y)=>mix(q,'#a8761e','#f2c64e',y*.9+.25);
const G={
  // the Hollow Knight's sword, point up
  sword:()=>join(paint(new T.CylinderGeometry(.001,.085,.26,4).scale(1,1,.42).translate(0,.87,0),(q,x,y)=>mix(q,'#a98fd0','#e4d8f6',y)),paint(new T.CylinderGeometry(.085,.1,.74,4).scale(1,1,.42).translate(0,.37,0),(q,x,y)=>mix(q,'#6d5596','#b79fdc',y))),
  // one armored finger and the plate of his gauntlet: they reach up out of the ground
  finger:()=>join(curve([[0,0,0],[.02,.4,0],[.16,.72,0]],.13,10,(q,x,y)=>mix(q,'#4b3a6e','#7d68a6',y)),curve([[.13,.66,0],[.34,.86,0],[.6,.78,0]],.105,8,(q,x,y)=>mix(q,'#5c4884','#9582bd',y)),paint(new T.SphereGeometry(.16,10,8).translate(.12,.68,0),one('#8b77b4'))),
  // Long Tooth's tusk, bent toward +x
  tusk:()=>{const g=new T.CylinderGeometry(.012,.13,1,12,14).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.42*y*y-.1*y)}g.computeVertexNormals();return paint(g,(q,x,y)=>mix(q,'#8fc0ec','#f6fbff',y*1.3))},
  // Pinchworth's anchor: dark iron with a brass ring, its point down
  anchor:()=>join(cyl(.05,.065,.8,10,0,.5,0,'#4d4a52'),bx(.46,.08,.08,0,.8,0,'#6b4a34'),paint(new T.TorusGeometry(.09,.026,8,18).translate(0,.98,0),GOLD),curve([[-.36,.36,0],[-.27,.14,0],[0,.03,0],[.27,.14,0],[.36,.36,0]],.055,18,(q,x,y)=>mix(q,'#3d3a42','#66626e',y*2)),...[-1,1].map(s=>paint(new T.ConeGeometry(.1,.2,4).scale(1,1,.6).rotateZ(-s*.35).translate(s*.38,.42,0),one('#5a5660')))),
  // the point of Seraph Vane's body in ivory, with a gold collar: it falls point first
  spike:()=>join(turn([[0,0],[.05,.2],[.12,.5],[.17,.74]],10,(q,x,y)=>mix(q,'#cdb98c','#fbf3dc',y*1.4)),turn([[.17,.72],[.21,.74],[.21,.82],[.16,.85]],12,GOLD),turn([[.16,.84],[.08,.93],[0,1]],10,(q,x,y)=>mix(q,'#d2a030','#ffe08a',(y-.8)*5))),
  // a book in Overdue's red with cream pages, lying flat, its back to -x
  book:()=>join(bx(.86,.045,1.12,0,.19,0,'#8e2f2a'),bx(.86,.045,1.12,0,-.19,0,'#7c2724'),bx(.05,.42,1.12,-.42,0,0,'#7c2724'),bx(.8,.34,1.04,.01,0,0,(q,x,y)=>mix(q,'#cdb588','#efe0b8',y*2+.5)),...[-.32,.32].map(z=>bx(.058,.425,.07,-.42,0,z,'#c79a3e')),bx(.16,.05,.16,.02,.19,0,'#c79a3e')),
  // half of the Bookworm's book: cover and pages, hinged at x 0
  half:()=>join(bx(.8,1.08,.05,.4,0,0,'#7a3540'),bx(.74,1,.12,.38,0,.08,'#ecdcb2'),bx(.06,1.09,.07,.03,0,0,'#c79a3e')),
  // Postmaster Nil's envelope, closed with purple wax
  letter:()=>join(bx(1,.66,.05,0,0,0,'#e6d6ac'),paint((()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,.33,.03,0,-.06,.05,.5,.33,.03,-.5,.33,-.03,.5,.33,-.03,0,-.06,-.05],3));g.computeVertexNormals();return g})(),one('#cdb988')),paint(new T.CylinderGeometry(.09,.1,.05,12).rotateX(Math.PI/2).translate(0,-.05,.05),one('#6a3a9a')),paint(new T.CylinderGeometry(.09,.1,.05,12).rotateX(Math.PI/2).translate(0,-.05,-.05),one('#6a3a9a'))),
  // the Sentinel's door plate and his key
  door:()=>join(bx(.62,1,.07,0,.5,0,'#8f2c24'),...[-.31,.31].map(x=>bx(.05,1.02,.1,x,.5,0,'#d8c08a')),...[.02,.98].map(y=>bx(.66,.05,.1,0,y,0,'#d8c08a')),...[1,-1].flatMap(s=>[paint(new T.CylinderGeometry(.13,.13,.03,20).rotateX(Math.PI/2).translate(0,.5,s*.045),one('#c2912f')),bx(.045,.12,.02,0,.48,s*.062,'#2c1c14')])),
  key:()=>join(cyl(.045,.05,.86,10,0,.43,0,GOLD),paint(new T.TorusGeometry(.12,.04,9,20).translate(0,.98,0),GOLD),cyl(.075,.075,.05,12,0,.82,0,GOLD),bx(.17,.07,.05,.1,.08,0,GOLD),bx(.13,.07,.05,.08,.2,0,GOLD)),
  // a strand of kelp as broad and calm as Mother Tangle's robe
  kelp:()=>{const g=new T.PlaneGeometry(.3,1,4,18).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i)*(1-.75*y**2.2);p.setXYZ(i,x+.07*Math.sin(y*7),y,.09*Math.sin(y*6+1)+x*x*2)}g.computeVertexNormals();return paint(g,(q,x,y)=>mix(q,'#0e5f58','#35c0a4',y+.25-Math.abs(x)))}};
const MKELP=mat(0xffffff,{vertexColors:true,roughness:.65,side:T.DoubleSide}),SHAPE={},FLAT={book:1,half:1,door:1,letter:1,sword:1};for(const k in G)SHAPE[k]=G[k]();
const thing=(k,s=1)=>{const m=new T.Mesh(SHAPE[k],k==='kelp'||k==='letter'?MKELP:FLAT[k]?MFLAT:MPAINT);m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m};
// Glint: the crystals that stand in the world, in the blue of his hammer
const PART={},L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const hue=(t,f)=>{const im=t.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const q=f(a[i],a[i+1],a[i+2]);a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}x.putImageData(d,0,0);const n=new T.CanvasTexture(c);n.flipY=t.flipY;n.colorSpace=t.colorSpace;n.wrapS=t.wrapS;n.wrapT=t.wrapT;return n};
// a piece of the world, one high, standing on its foot. f: other colors
const part=async(name,file,f,o={})=>{const g=await L.loadAsync(new URL('../../models/realm/'+file+'.glb',import.meta.url).href);g.scene.updateMatrixWorld(true);let m;g.scene.traverse(q=>{if(q.isMesh&&!m)m=q});const G=new T.BufferGeometry();
  for(const k of['position','normal','uv','color']){const a=m.geometry.attributes[k];if(!a)continue;const b=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)b[i*a.itemSize+j]=a.getComponent(i,j);G.setAttribute(k,new T.BufferAttribute(b,a.itemSize))}G.setIndex(m.geometry.index);G.applyMatrix4(m.matrixWorld);G.computeBoundingBox();
  const b=G.boundingBox,h=b.max.y-b.min.y;G.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2).scale(1/h,1/h,1/h);const M=m.material.clone();if(f&&M.map)M.map=hue(M.map,f);Object.assign(M,o);PART[name]=[G,M]};
const lum=(r,g,b)=>(r*.3+g*.59+b*.11)/255,ramp=(...C)=>{const Q=C.map(c=>{const q=parseInt(c.slice(1),16);return[q>>16,q>>8&255,q&255]});return k=>{const u=clamp(k,0,1)*(Q.length-1),i=Math.min(Q.length-2,u|0),f=u-i;return Q[i].map((v,j)=>v+(Q[i+1][j]-v)*f)}};
const BLUE=ramp('#0e1f66','#1f43b8','#3f78ea','#cfe2ff');
const TEAL=ramp('#0c4f4c','#1c8a80','#3cc4a8','#a8ecd4'),BRASS=ramp('#6e4a12','#b8862a','#ecc04a','#fff0b4');
const PIECES={blue:['crystal',(r,g,b)=>b-r>22?BLUE((lum(r,g,b)-.3)*1.45):[r,g*.93,b*.8]],coral:['maze-t-coral',(r,g,b)=>r-b>45&&r-g>35?TEAL(lum(r,g,b)*1.35):[r,g,b]],bell:['maze-t-bell',(r,g,b)=>BRASS((lum(r,g,b)-.15)*1.3)],blocks:['camp-iceblocks'],fang:['icefang']},NEED={glint:['blue'],tangle:['coral'],shrill:['bell'],sleet:['blocks','fang'],longtooth:['fang'],howler:['fang']};
// the pieces of the world a captain uses
export const need=id=>Promise.all((NEED[id]||[]).filter(k=>!PART[k]).map(k=>part(k,...PIECES[k])));
const piece=(n,h,w=1)=>{if(!PART[n])return new T.Group();const m=new T.Mesh(...PART[n]);m.scale.set(h*w,h,h*w);m.castShadow=m.receiveShadow=true;return m};
const T_DUST={},dustTex=c=>T_DUST[c]??=(q=>dot([[0,`rgba(${q},.6)`],[.6,`rgba(${q},.22)`],[1,`rgba(${q},0)`]]))(new T.Color(c).getStyle().slice(4,-1));

// places around someone who is hit, i of n: on his sides and beyond him. In front of the camera, which looks over his shoulder, stands nothing
const around=(i,n,jit=.1)=>Math.PI+((i+.5)/n-.5)*4.3+rnd(jit);
export default E=>{const{FOES,MATES,add,later}=E,I=MATES[0],me=()=>flat(I),flat=q=>q.at(0).setY(0);
  // a vine that grows along a line, thick at its foot, with thorns on it. set(k): how much of it is there
  function vine(pts,R,o={}){const c=new T.CatmullRomCurve3(pts,false,'centripetal'),N=o.n||48,M=8,g=new T.BufferGeometry(),n=(N+1)*(M+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],F=c.computeFrenetFrames(N),C=c.getSpacedPoints(N),len=c.getLength();
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const a=i*(M+1)+j;uv[a*2]=j/M;uv[a*2+1]=i/N*len*1.6;if(i<N&&j<M)ix.push(a,a+1,a+M+1,a+1,a+M+2,a+M+1)}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
    const m=new T.Mesh(g,o.mat||MVINE);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const nt=Math.round(len*(o.thorns??5)),L=[];
    for(let i=0;i<nt;i++){const u=.08+.86*(i+.5)/nt,e=Math.round(u*N),a=i*2.4+rnd(.8),d=F.normals[e].clone().multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[e],Math.sin(a)),t=thorn(.001);if(o.mid){const w=C[e].clone().sub(o.mid).setY(0).normalize();if(d.dot(w)<0)d.addScaledVector(w,-1.7*d.dot(w)).normalize()}t.quaternion.setFromUnitVectors(V(0,1,0),d);t.position.copy(C[e]).addScaledVector(d,R*(1-.6*u)*.6);m.add(t);L.push({t,u,s:(o.thorn||.13)*rr(.75,1.15)*(1-.35*u)})}
    const q=V(),set=k=>{for(let i=0;i<=N;i++){const u=i/N,on=clamp((k-u)/.14,0,1),r=R*(1-.68*u)*(.93+.1*Math.sin(u*31+len*9))*Math.sqrt(on),e=Math.min(u,k)*N,i0=Math.min(N-1,e|0),P=q.lerpVectors(C[i0],C[i0+1],e-i0),nn=F.normals[i],b=F.binormals[i];
        for(let j=0;j<=M;j++){const a=j/M*TAU,x=(i*(M+1)+j)*3,ca=Math.cos(a)*r,sa=Math.sin(a)*r;pos[x]=P.x+nn.x*ca+b.x*sa;pos[x+1]=Math.max(-.02,P.y+nn.y*ca+b.y*sa);pos[x+2]=P.z+nn.z*ca+b.z*sa}}
      g.attributes.position.needsUpdate=true;g.computeVertexNormals();for(const w of L)w.t.scale.setScalar(Math.max(.001,w.s*BACK(clamp((k-w.u)/.1,0,1))))};
    return{m,set,g}}
  // grow it, let it stand, pull it back into the ground. t0: when, up: how fast, life: until it is gone
  const grow=(o,t0,up,life)=>add(o.m,f=>{const t=f.t-t0,out=clamp((f.t-life+.35)/.35,0,1);o.m.visible=t>0;o.set(Math.max(.001,1.16*EO(clamp(t/up,0,1))*(1-out*out)));if(out>=1){o.g.dispose();return false}return true});
  // vines that wind up round someone. p: his place, r: how wide he is, h: how high they reach
  function coil(p,r,h,n,o={},t0=0){for(let q=0;q<n;q++){const a0=q/n*TAU+.4,dir=q%2?-1:1,tw=(o.turns||.85)*rr(.9,1.1),H=h*[1,.74,.9,.62,.82][q%5],pts=[];
      for(let i=0;i<=16;i++){const v=i/16,a=a0+dir*v*tw*TAU,w=v<.16?r*(1.4-2.4*v):r*(1.02-.10*v);pts.push(V(p.x+Math.cos(a)*w,-.05+H*v**.95,p.z+Math.sin(a)*w))}grow(vine(pts,o.R||.055,{mid:p,thorns:o.thorns,thorn:o.thorn,n:56}),t0+q*.04,.34,t0+(o.life||2))}}
  function rocks(p,n,c,sp=1.7,size=.055){for(let i=0;i<n;i++){const m=rock(i,c),a=Math.random()*TAU,s=size*rr(.45,1.4),v=V(Math.cos(a)*.7,rr(.9,1.8),Math.sin(a)*.7).multiplyScalar(sp*rr(.5,1.15)),w=V(rnd(12),rnd(12),rnd(12)),life=rr(1,1.5);m.position.copy(p).add(V(rnd(.15),.03,rnd(.15)));
    add(m,(f,dt)=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<s*.6&&v.y<0){m.position.y=s*.6;v.y*=-.3;v.x*=.5;v.z*=.5;w.multiplyScalar(.4)}m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.min(1,(life-f.t)*4));return f.t<life})}}
  function bits(p,n,make,sp=1.7){for(let i=0;i<n;i++){const m=make(i),a=Math.random()*TAU,v=V(Math.cos(a)*.8,rr(.8,1.7),Math.sin(a)*.8).multiplyScalar(sp*rr(.6,1.15)),w=V(rnd(14),rnd(14),rnd(14)),k0=m.scale.clone(),life=rr(.75,1.1);m.position.copy(p).add(V(rnd(.2),rnd(.2),rnd(.2)));
    add(m,(f,dt)=>{v.y-=7.5*dt;m.position.addScaledVector(v,dt);if(m.position.y<.03&&v.y<0){m.position.y=.03;v.set(v.x*.4,-v.y*.3,v.z*.4);w.multiplyScalar(.4)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.copy(k0).multiplyScalar(clamp((life-f.t)*5,.001,1));return f.t<life})}}
  function dust(p,n,c,s=.36,out=.7){const t=dustTex(c);for(let i=0;i<n;i++){const o=sprite(t,false),a=i/n*TAU+rnd(.6),v=V(Math.cos(a)*out,rr(.1,.3),Math.sin(a)*out).multiplyScalar(rr(.6,1.2)),life=rr(.5,.85);o.position.copy(p).add(V(0,.05,0));add(o,(f,dt)=>{v.multiplyScalar(1-2.6*dt);o.position.addScaledVector(v,dt);const k=f.t/life;o.scale.setScalar(s*(.5+k));o.material.opacity=(1-k)**1.3;return k<1})}}
  // something that springs up out of the ground at p, leaning outward, and sinks back. h: its height
  function spring(m,p,h,t0,life,lean=0,a=0,wob=0){const g=new T.Group();g.position.copy(p);g.rotation.set(Math.sin(a)*lean,0,-Math.cos(a)*lean);g.add(m);add(g,f=>{const t=f.t-t0,u=clamp(t/.2,0,1),o=clamp((f.t-life+.3)/.3,0,1);g.visible=t>0;m.position.y=-h*1.05*(1-(u<1?BACK(u):1))-h*1.05*o*o;if(wob){const w=wob*Math.exp(-4*Math.max(0,t-.15))*Math.sin(Math.max(0,t-.15)*22);m.scale.y=m.userData.sy*(1+w);m.scale.x=m.scale.z=m.userData.sy*(1-w*.6)}return o<1})}
  // what a captain starts runs over the ground to the one it is for: f(place, i, how far) for each step of the way, `time` seconds in all
  function run(Q,n,time,f){const a=me(),b=flat(Q),d=b.clone().sub(a),w=V(-d.z,0,d.x).normalize();for(let i=1;i<=n;i++){const v=i/(n+1);later(time*v,()=>f(a.clone().addScaledVector(d,.12+.76*v).addScaledVector(w,(i%2?1:-1)*rr(.03,.14)),i,v))}return time}
  // from a to b on an arc. o: spin, hit
  function fly(m,a,b,arc,time,o={}){const sp=o.spin||V();add(m,f=>{const u=Math.min(1,f.t/time);m.position.lerpVectors(a,b,u);m.position.y+=arc*4*u*(1-u);if(o.face)o.face(m,u);else m.rotation.set(sp.x*f.t,sp.y*f.t,sp.z*f.t);if(u>=1){o.hit&&o.hit();return false}return true})}
  // it falls to p in `drop` seconds, sticks there and later sinks (or is gone, if it breaks). m stands on its foot
  function fall(m,p,h,o={}){const g=new T.Group(),t0=o.t0||0,D=o.drop||.24,life=o.life||1.4;g.add(m);g.position.copy(p);let hit=0;add(g,f=>{const t=f.t-t0,u=clamp(t/D,0,1),q=clamp((f.t-t0-life+.3)/.3,0,1);g.visible=t>0;m.position.y=(o.y||0)+2.6*(1-u*u)-(u>=1?h*1.1*q*q:0)+(u>=1?.04*Math.exp(-9*(t-D))*Math.sin((t-D)*34):0);g.rotation.z=(o.tilt||0)+(u>=1?.05*Math.exp(-7*(t-D))*Math.sin((t-D)*30):0);if(o.spin)m.rotation.y=o.spin(t);if(!hit&&u>=1){hit=1;o.hit&&o.hit()}return q<1})}
  // a low splash: a puddle, a crown of drops that rises to h and falls back, and a few that fly off
  function splash(p,k,r,h,n=8){const m=new T.Mesh(GPUD,MGOO[k]),life=rr(1.7,2);m.receiveShadow=true;m.position.copy(p).setY(.005);m.rotation.y=rnd(6);add(m,f=>{const u=EO(clamp(f.t/.25,0,1)),o=sstep(f.t/life,.7,1);m.scale.set(r*u*(1-.35*o),.045*(1-o),r*u*(1-.35*o));return f.t<life});
    const c=new T.Mesh(GCROWN,MGOO[k]),D=rr(.46,.54);c.castShadow=true;c.position.copy(p);c.rotation.y=rnd(6);add(c,f=>{const u=f.t/D,y=Math.sin(Math.PI*Math.min(1,u)**.75),w=r*(.55+.4*EO(Math.min(1,u)));c.scale.set(w,Math.max(.001,h*.8*y),w);return u<1});
    bits(p.clone().setY(h*.45),n,()=>drop(k,h*rr(.06,.15)),1.7)}
  const puddles=(Q,k,time)=>run(Q,6,time,(p,i)=>splash(p,k,rr(.2,.3),.2,2)),stomp=c=>{const p=me();rocks(p,5,c);dust(p,8,c,.4,.8)},SC=()=>rr(.88,1.1);
  return{
    /* Briar */
    // his vines run out of the ground under the mace, come up round everyone and pull tight
    bramble(){for(const Q of FOES){const p=flat(Q),h=Q.h*.56*SC(),a=me(),d=p.clone().sub(a),w=V(-d.z,0,d.x).normalize();
      for(let q=0;q<2;q++)grow(vine([0,1,2,3,4,5,6,7].map(i=>a.clone().addScaledVector(d,.1+.8*i/7).addScaledVector(w,(q?1:-1)*.2*Math.sin(i*1.5+.4)).setY(i%2?.1:-.05)),.05,{thorns:2.4,thorn:.13,n:70}),q*.03,.34,1.5);
      run(Q,5,.32,g=>{rocks(g,2,SOIL.g,1.2,.04);dust(g,2,'#a88f66',.28,.3)});
      later(.3,()=>{rocks(p,7,SOIL.g);dust(p,7,'#a88f66')});coil(p,.33+Q.w*.8,h,3,{R:.07,turns:1.05,thorns:5,thorn:.2,life:2},.3)}},
    // the vines he wears grow, wind round him and stand their thorns up
    hide(){const p=me();rocks(p,6,SOIL.g);dust(p,10,'#a88f66',.42,.9);coil(p,.3+I.w,I.h*.6,3,{R:.085,turns:1,thorns:3.4,thorn:.3,life:2.15})},
    thorns(n=8,y=.8){for(const Q of FOES)bits(Q.at(y),n,()=>thorn(rr(.07,.12)))},
    /* Mossback */
    // small ones pop up on the way, then a ring of his own mushrooms springs up under everyone and throws him into the air
    shrooms(){stomp(SOIL.g);for(const Q of FOES){const p=flat(Q),z=SC()*Q.h/1.4,up=(b,h,t0,life,a)=>{const m=shroom(h,h*(h>.45?.42:.5));m.userData.sy=1;spring(m,b,h,t0,life,.18,a,.22)};
      run(Q,6,.3,(b,i,v)=>{dust(b,2,'#a9b06a',.25,.3);up(b,rr(.14,.2)+.12*v,0,.95,rnd(6))});dust(p,8,'#a9b06a');
      for(let i=0;i<8;i++){const a=around(i,8),big=i%3===1,r=(big?.46:.5+rnd(.16))+Q.w,h=z*(big?rr(.55,.68):rr(.26,.4));up(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,.28+i*.03,2+rnd(.2),a)}}},
    /* Glint */
    // the floor breaks from his hammer to everyone, and crystal pushes up out of it
    geode(){stomp(SOIL.l);for(const Q of FOES){const p=flat(Q),z=SC()*Q.h/1.4,up=(b,h,t0,life,a)=>{const m=piece('blue',h,1.05);m.rotation.y=rnd(6);spring(m,b,h,t0,life,.3,a)};
      run(Q,6,.28,(b,i,v)=>{rocks(b,2,SOIL.l,1.2,.04);dust(b,2,SOIL.l,.25,.3);up(b,.14+.16*v,0,.95,rnd(6))});later(.26,()=>{rocks(p,8,SOIL.l);dust(p,7,SOIL.l)});
      for(let i=0;i<6;i++){const a=around(i,6),h=z*[.36,.55,.68,.62,.5,.4][i],r=.44+Q.w+(h<.5?.08:0);up(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,.26+.03*i,1.9,a)}}},
    // slabs of pale stone with crystal in their seams stand up round him
    bedrock(){const p=me();rocks(p,8,SOIL.l,2);dust(p,12,SOIL.l,.45,1);for(let i=0;i<9;i++){const a=i/9*TAU+.2,r=.5+I.w,b=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h=I.h*(i%2?.3:.4);if(i%3===2){const m=piece('blue',h*.95,1.05);m.rotation.y=rnd(6);spring(m,b,h,i*.03,2.1,.2,a)}
      else{const g=new T.Group(),s=rock(i,'#d8c49c'),t=rock(i+1,'#d8c49c');s.scale.set(.17,h*.55,.22);s.position.y=h*.42;t.scale.set(.13,.13,.16);t.position.set(.12,.08,.1);g.add(s,t);g.rotation.y=-a;spring(g,b,h,i*.03,2.1,.12,a)}}},
    gems(n=9,y=.3){for(const Q of FOES)bits(Q.at(y),n,()=>piece('blue',rr(.09,.16),1),1.9)},
    /* slime, ink and slag */
    // a low splash at everyone's feet. k: slime, ink or slag
    splash(k,z=1){for(const Q of FOES)splash(flat(Q),k,(.5+Q.w)*z,Q.h*.42*z,8)},
    drops(k,n=6,y=.7){for(const Q of FOES)bits(Q.at(y),n,()=>drop(k,rr(.035,.075)),1.5)},
    // a lump flies from the hand to everyone and bursts
    lump(k,time=.4,arc=.7,z=1){for(const Q of FOES){const a=E.at0?E.at0():I.at(1),m=new T.Mesh(GLUMP,MGOO[k]),s=.15*z*SC();m.scale.setScalar(s);m.castShadow=true;fly(m,a,Q.at(.62),arc,time,{face:(m,u)=>{const w=1+.16*Math.sin(u*22);m.scale.set(s/w,s*w,s/w);m.rotation.z=u*5}});for(let i=0;i<3;i++){const d=drop(k,s*rr(.22,.36));later(.03+i*.03,()=>fly(d,a.clone().add(V(rnd(.1),rnd(.1),rnd(.1))),Q.at(.6),arc*rr(.8,1),time,{spin:V(3,0,4)}))}}},
    // Puddle: three lumps of slime hop over the ground to everyone, and it splashes up under him
    hops(){for(const Q of FOES){const p=flat(Q),d=p.clone().sub(me());splash(me(),'slime',.7,.35,6);for(let i=0;i<3;i++){const m=new T.Mesh(GLUMP,MGOO.slime),s=[.2,.14,.11][i]*SC(),w=V(-d.z,0,d.x).normalize().multiplyScalar([0,.2,-.22][i]);m.castShadow=true;add(m,f=>{const t=f.t-i*.05,u=clamp(t/.4,0,1),y=Math.abs(Math.sin(u*Math.PI*2.5));m.visible=t>0;m.position.copy(me()).addScaledVector(d,.1+.86*u).add(w).setY(s*.8+.36*y*(1-u*.4));m.scale.set(s*(1.2-.25*y),s*(.75+.4*y),s*(1.2-.25*y));return u<1})}
      later(.42,()=>splash(p,'slime',.62+Q.w,Q.h*.55,11))}},
    spill(){for(const Q of FOES){puddles(Q,'ink',.36);later(.38,()=>splash(flat(Q),'ink',.66+Q.w,Q.h*.5,10))}},
    // Old Drip: his ink runs to everyone, and the fingers of a hand of ink close round the feet
    inkhand(){for(const Q of FOES){const p=flat(Q),r=.42+Q.w,h=Q.h*.46*SC();puddles(Q,'ink',.34);later(.34,()=>splash(p,'ink',.62+Q.w,.3,7));for(let i=0;i<5;i++){const a=around(i,5),c=Math.cos(a),s=Math.sin(a),at=(k,y)=>V(p.x+c*r*k,y,p.z+s*r*k);grow(vine([at(1.15,-.04),at(1.22,h*.5),at(1,h*.95),at(.62,h),at(.5,h*.72)],.095,{thorns:0,mat:MGOO.ink,n:30}),.36+i*.03,.26,1.9)}}},
    // Slagtooth: the floor cracks open from his furnace to everyone, and slag spurts out
    slag(){stomp(SOIL.e);for(const Q of FOES){const p=flat(Q);run(Q,7,.36,(b,i)=>{rocks(b,2,SOIL.e,1.3,.05);splash(b,'slag',rr(.14,.2),.2,2)});later(.38,()=>{rocks(p,9,SOIL.e,2);splash(p,'slag',.5+Q.w,Q.h*.55,10);later(.22,()=>splash(p,'slag',.4+Q.w,Q.h*.4,7))})}},
    /* the Hollow Knight */
    // the fingers of his gauntlets reach up and hold everyone by the ankles
    grip(){for(const Q of FOES){const p=flat(Q),r=.36+Q.w,h=Q.h*.34;run(Q,5,.3,b=>{rocks(b,2,SOIL.d,1.2,.045);dust(b,2,'#6d5f96',.28,.3)});for(const side of[-1,1])for(let i=0;i<4;i++){const a=side*1.57+(i-1.5)*.42+Math.PI*(side<0?0:0),m=thing('finger',h*rr(.92,1.08)),b=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r));m.rotation.y=Math.PI-a;spring(m,b,h,.3+i*.03,1.7,-.12,a)}later(.3,()=>{rocks(p,7,SOIL.d);dust(p,7,'#6d5f96')})}},
    // three of his swords break through the floor
    swords(){stomp(SOIL.d);for(const Q of FOES){const p=flat(Q),z=Q.h*SC();run(Q,5,.28,b=>{rocks(b,2,SOIL.d,1.3,.045);dust(b,2,'#6d5f96',.28,.3)});for(let i=0;i<3;i++){const a=around(i,3),h=z*[.55,.7,.5][i],m=thing('sword',h),r=.36+Q.w;m.rotation.y=-a;spring(m,p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,.28+i*.07,1.8,.3,a)}later(.3,()=>rocks(p,8,SOIL.d))}},
    /* Frostfall */
    // Long Tooth: his tusks plough through the snow and close on everyone from both sides
    tusks(){for(const Q of FOES){const p=flat(Q),h=Q.h*.6*SC(),r=.52+Q.w;run(Q,6,.34,b=>{dust(b,3,'#eaf4ff',.34,.35);rocks(b,2,'#dbe9f6',1.3,.05)});for(const s of[-1,1]){const m=thing('tusk',h);m.rotation.y=s>0?Math.PI/2:-Math.PI/2;const g=new T.Group();g.add(m);g.position.copy(p).add(V(-.05,0,s*r));add(g,f=>{const t=f.t-.32,u=clamp(t/.16,0,1),c=sstep(t,.2,.32),o=clamp((f.t-1.5)/.3,0,1);g.visible=t>0;m.position.y=-h*(1-BACK(u))-h*1.1*o*o;g.rotation.x=s*(.32-.5*c);return o<1})}later(.34,()=>{rocks(p,7,'#dbe9f6');dust(p,7,'#eaf4ff')})}},
    // Old Sleet: blocks of ice stack up to everyone's waist and break
    blocks(){for(const Q of FOES){const p=flat(Q),h=Q.h*.6*SC();run(Q,6,.3,(b,i,v)=>{const m=piece('fang',.16+.14*v,1.1);m.rotation.y=rnd(6);spring(m,b,.3,0,.8,.2,rnd(6));dust(b,2,'#eaf4ff',.28,.3)});for(let i=0;i<4;i++){const a=around(i,4),r=.46+Q.w,k=h*[.7,1,.9,.62][i],m=piece('blocks',k,.92);m.rotation.y=rnd(6);const b=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),g=new T.Group();g.position.copy(b);g.add(m);add(g,f=>{const t=f.t-.28-i*.04,u=clamp(t/.18,0,1);g.visible=t>0;m.position.y=-k*(1-BACK(u));return f.t<1.15});later(1.15,()=>{bits(b.clone().setY(k*.5),6,()=>piece('fang',rr(.1,.18),1.1),1.6);dust(b,3,'#eaf4ff',.4,.4)})}}},
    // three teeth of ice stand up round him
    fangs(){const p=me();dust(p,10,'#eaf4ff',.45,1);rocks(p,6,'#dbe9f6');for(let i=0;i<5;i++){const a=i/5*TAU+.6,h=I.h*[.5,.36,.46,.34,.42][i],r=.46+I.w,m=piece('fang',h,1.15);m.rotation.y=rnd(6);spring(m,p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,i*.03,2.1,.16,a)}},
    ice(n=3,z=.5){for(const Q of FOES){const p=flat(Q);for(let i=0;i<n;i++){const a=around(i,n),h=Q.h*z*rr(.75,1.05),r=.4+Q.w,m=piece('fang',h,1.1);m.rotation.y=rnd(6);spring(m,p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,i*.04,.95,.25,a)}}},
    /* Tidecrest */
    // Pinchworth throws his anchor: it comes down beside everyone and sticks
    anchor(){for(const Q of FOES){const m=thing('anchor',Q.h*.68*SC());fall(m,flat(Q).add(V(-.28-Q.w,0,rnd(.1))),Q.h*.7,{t0:.08,drop:.26,tilt:.22,life:1.5,y:-.05,spin:()=>.9})}},
    // Mother Tangle: coral in the teal of her robe grows from her to everyone
    coral(){for(const Q of FOES){const p=flat(Q),z=Q.h*SC(),up=(b,h,t0,life)=>{const m=piece('coral',h,1);m.rotation.y=rnd(6);m.userData.sy=h;spring(m,b,h,t0,life,0,0,.08)};run(Q,5,.3,(b,i,v)=>{up(b,.14+.14*v,0,.95);dust(b,2,SOIL.t,.25,.3)});for(let i=0;i<4;i++){const a=around(i,4),r=.5+Q.w;up(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),z*[.36,.5,.55,.4][i],.28+i*.04,1.9)}}},
    kelp(){for(const Q of FOES){const p=flat(Q);for(let i=0;i<4;i++){const a=around(i,4),r=.36+Q.w,h=Q.h*rr(.5,.68),m=thing('kelp',1),g=new T.Group(),t0=i*.04;g.position.copy(p).add(V(Math.cos(a)*r,-.02,Math.sin(a)*r));g.rotation.y=Math.PI/2-a;g.add(m);add(g,f=>{const t=f.t-t0,u=clamp(t/.24,0,1),o=clamp((f.t-1.35)/.3,0,1);g.visible=t>0;const k=Math.max(.01,(u<1?BACK(u):1)*(1-o*o));m.scale.set(h*1.15,h*k,h);m.rotation.x=-.28*sstep(t,.2,.45)+.06*Math.sin(f.t*5+i);m.rotation.z=.08*Math.sin(f.t*4+i*2);return o<1})}}},
    /* Lumen Spires */
    // Cantor Shrill: a bell of his gold drops on everyone, rings, and tips off
    bell(){for(const Q of FOES){const h=Q.h*.52*SC(),m=piece('bell',h,1),g=new T.Group(),q=Q.at(1.3),s=rnd(1)>0?1:-1;g.add(m);let hit=0;add(g,f=>{const t=f.t-.12,u=clamp(t/.24,0,1),z=Math.max(0,t-.24);g.visible=t>0;if(u<1)g.position.set(q.x,q.y+2.2*(1-u*u),q.z);else{const v=z;g.position.set(q.x-.5*v,Math.max(.02,q.y+1.5*v-4.2*v*v),q.z+s*1*Math.min(v,.75))}g.rotation.x=u<1?0:s*Math.min(1.35,z*2.6);g.rotation.z=.16*Math.sin(t*20)*Math.exp(-3*z);if(!hit&&g.position.y<=.02&&u>=1){hit=1;dust(g.position,5,SOIL.l,.36,.5)}m.scale.setScalar(h*clamp((1.5-f.t)*6,.001,1));return f.t<1.5})}},
    // Seraph Vane: the ivory point of his own body, thrown from above
    spike(){for(const Q of FOES){const h=Q.h*.7*SC();fall(thing('spike',h),flat(Q).add(V(-.24-Q.w,0,rnd(.2))),h,{t0:.12,drop:.24,tilt:.16,life:1.5,y:-.08})}},
    /* Hollowmere */
    // Postmaster Nil: one heavy letter spins from his bag to everyone and slaps shut on him
    letter(){for(const Q of FOES){const m=thing('letter',Q.h*.52*SC()),b=Q.at(.95);m.rotation.order='YXZ';fly(m,I.at(.8),b,.5,.4,{face(m,u){m.rotation.set(-.35,Math.PI/2,u*6.283)},hit(){bits(b,5,()=>thing('letter',rr(.13,.19)),1.7)}})}},
    /* the Grand Archive */
    // books drop on everyone one after the other and slide off. n: how many
    books(n=4,gap=.08,t0=0,z=1){for(const Q of FOES)for(let i=0;i<n;i++){const m=thing('book',Q.h*.3*z*SC()),q=Q.at(1.25).add(V(rnd(.3),0,rnd(.3))),s=i%2?1:-1,y0=rnd(6),w=V(rnd(5),rnd(3),s*4);add(m,f=>{const t=f.t-t0-i*gap,u=clamp(t/.18,0,1),v=Math.max(0,t-.18);m.visible=t>0;m.position.set(q.x-.35*v,u<1?q.y+2.3*(1-u*u):Math.max(.07,q.y+1.5*v-4.6*v*v),q.z+s*Math.min(.7,1.15*v));if(m.position.y>.08)m.rotation.set(.3+w.x*v,y0+w.y*v,.2+w.z*v);else{m.rotation.x*=.7;m.rotation.z*=.7}if(v>.85)m.scale.multiplyScalar(.8);return v<1.05})}},
    // five heavy books circle around him like a wall
    shelf(){const p=me();for(let i=0;i<5;i++){const m=thing('book',I.h*.3);add(m,f=>{const a=i/5*TAU+f.t*1.1,u=EO(clamp((f.t-i*.04)/.3,0,1)),o=clamp((f.t-1.95)/.3,0,1),r=(.48+I.w)*(.4+.6*u);m.position.set(p.x+Math.cos(a)*r,I.h*(.34+.14*(i%2))+1.3*(1-u)-I.h*.4*o*o,p.z+Math.sin(a)*r);m.rotation.set(Math.PI/2,0,a+Math.PI/2,'YXZ');m.rotation.set(0,-a,Math.PI/2);m.scale.setScalar(I.h*.3*Math.max(.001,1-o));return o<1})}},
    // the Bookworm: an open book flies from him to everyone and snaps shut
    snap(){for(const Q of FOES){const s=Q.h*.6*SC(),g=new T.Group(),a=thing('half',s),b=thing('half',s),p=Q.at(.8),o=I.at(1);g.add(a,b);b.scale.z=-s;add(g,f=>{const u=clamp(f.t/.42,0,1),c=sstep(f.t,.46,.56),v=Math.max(0,f.t-.86);g.position.lerpVectors(o,p,EO(u)).add(V(-.34*u,.5*4*u*(1-u)-2.4*v*v+.4*v,0));g.rotation.y=(1-u)*5;const w=1.25*(1-c)+.03;a.rotation.y=-w;b.rotation.y=w;g.rotation.z=-v*1.4;const k=clamp((1.45-f.t)*6,.001,1);g.scale.setScalar(k);return f.t<1.45})}},
    // the Sentinel: plates of his own door stand up round him
    doors(){const p=me();dust(p,10,SOIL.a,.45,1);for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI/2+.63,h=I.h*.46,r=.5+I.w,m=thing('door',h);const g=new T.Group();g.position.copy(p).add(V(Math.cos(a)*r,0,Math.sin(a)*r));g.rotation.y=Math.PI/2-a;g.add(m);add(g,f=>{const t=f.t-i*.05,u=clamp(t/.2,0,1),o=clamp((f.t-1.95)/.3,0,1);g.visible=t>0;m.position.y=1.8*(1-u*u)-h*1.1*o*o;return o<1})}},
    // copies of his key drop round everyone like the bars of a cell, and turn
    keys(){for(const Q of FOES){const p=flat(Q),h=Q.h*.62*SC();for(let i=0;i<5;i++){const a=around(i,5),r=.44+Q.w;fall(thing('key',h),p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h*1.1,{t0:.1+i*.05,drop:.22,life:1.7,y:-.03,spin:t=>1.57*sstep(t,.62,.78)-a,hit(){rocks(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),2,SOIL.a,1.2,.04)}})}}},
    // the floor breaks under a blow: slabs of it tip up in a ring and sink back. size: how wide, id: whose land
    crack(size=1.5,id){const c=SOIL[LAND[id]];for(const Q of FOES){const p=flat(Q),n=7+Math.round(size*2);dust(p,7,c,.3*size,.5*size);for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.25),r=size*rr(.24,.4),s=size*rr(.055,.085),m=rock(i,c),g=new T.Group();m.scale.set(s*1.5,s*.7,s*1.2);g.position.set(p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r);g.rotation.y=-a;m.rotation.set(rnd(.4),rnd(1),0);g.add(m);const life=rr(1.2,1.6);
      add(g,f=>{const u=EO(clamp(f.t/.12,0,1)),o=sstep(f.t/life,.65,1);m.rotation.z=.5*u;m.position.y=s*(-1+1.5*u-2.2*o);return f.t<life})}}},
    stones(n=8,id,y=0){for(const Q of FOES)rocks(Q.at(y),n,SOIL[LAND[id]])}}}
