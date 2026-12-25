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
// Mother Tangle: the twisted rope of her wrists, with weights in the brass of her shoulder plates
const ROPE=canvasTex(64,(x,n)=>{x.fillStyle='#a88a5e';x.fillRect(0,0,n,n);x.lineCap='round';for(let i=-3;i<7;i++)for(const[o,c,w]of[[0,'#5f482c',7],[8,'#c9ac7c',5]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-8,i*n/4+o);x.lineTo(n+8,i*n/4+o+n/2+4);x.stroke()}}),MROPE=mat(0xffffff,{map:ROPE,emissive:'#8a6d42',emissiveIntensity:.28}),MWEIGHT=mat('#c9982f',{roughness:.45,metalness:.25});
// stones, in the color of the ground or of the captain
const GROCK=[0,1,2,3].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=m[k]??=.8+Math.random()*.3;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g});
const ROCKS={},rockMat=c=>ROCKS[c]??=[1,.86,.74].map(k=>mat(new T.Color(c).multiplyScalar(k),{flatShading:true,roughness:.92}));
const rock=(i,c)=>{const m=new T.Mesh(GROCK[i%4],rockMat(c)[i%3]);m.castShadow=m.receiveShadow=true;return m};
// the ground of each captain's land
const SOIL={g:'#86704c',e:'#54423c',t:'#a59a80',l:'#cdb98e',d:'#4e4468',s:'#a8c0d6',a:'#7c5c44'},LAND={puddle:'g',mossback:'g',briar:'g',cinderpaw:'e',slagtooth:'e',scorchwing:'e',pinchworth:'t',tangle:'t',ness:'t',glint:'l',shrill:'l',vane:'l',drip:'d',nil:'d',hollow:'d',longtooth:'s',sleet:'s',howler:'s',overdue:'a',bookworm:'a',sentinel:'a'};
for(const k in SOIL)rockMat(SOIL[k]);rockMat('#d8c49c');
// Puddle's slime, Old Drip's ink, Slagtooth's slag: drops with a soft point, round lumps, and puddles with a thick edge
const GOO={slime:['#1b5222','#3f9a2e','#7cc848','#c4ec94'],ink:['#24124a','#5a35a0','#8259c6','#b9a0ea'],slag:['#47160e','#d8420f','#ff8a1c','#ffd65a']};
// slag shines by itself, the brighter its color the more
const goo=k=>{const m=mat(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:{slime:.3,ink:.32,slag:.7}[k]});if(k==='slag'){m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*.9;')};m.customProgramCacheKey=()=>'slag'}return m};
const MGOO={slime:goo('slime'),ink:goo('ink'),slag:goo('slag')},WAVY=a=>1+.1*Math.sin(a*3+1)+.07*Math.sin(a*5)+.04*Math.sin(a*8+2);
// a puddle from above: a dark rim, lighter toward the middle, with a few soft lights; on slag, plates of crust with the heat between them
const puddleTex=k=>canvasTex(256,(x,n)=>{const[d,c,l,h]=GOO[k],P=(z,ox=0,oy=0)=>{x.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,r=z*WAVY(a)*n/2.5;x.lineTo(n/2+Math.cos(a)*r+ox,n/2+Math.sin(a)*r+oy)}x.closePath()};x.fillStyle=d;x.fillRect(0,0,n,n);x.filter='blur(5px)';x.fillStyle=c;P(.88);x.fill();x.filter='blur(9px)';x.fillStyle=l;P(.6,-4,-5);x.fill();
  if(k==='slag'){x.filter='blur(7px)';x.fillStyle=h;P(.36);x.fill();x.filter='blur(1px)';for(let i=0;i<26;i++){const a=i*2.4,r=n*(.17+.2*((i*.37)%1)),X=n/2+Math.cos(a)*r,Y=n/2+Math.sin(a)*r,z=n*(.028+.03*((i*.61)%1));x.fillStyle=i%3?'#33130f':'#54201a';x.beginPath();for(let j=0;j<6;j++){const b=j/6*TAU+i;x.lineTo(X+Math.cos(b)*z*(1+.3*Math.sin(j*2.3+i)),Y+Math.sin(b)*z)}x.closePath();x.fill()}}
  else{x.filter='blur(2.5px)';x.strokeStyle=h;x.lineCap='round';for(const[r,a,w,L]of[[.3,3.7,9,.75],[.31,4.75,6,.16],[.17,.6,6,.5]]){x.lineWidth=w;x.beginPath();x.arc(n/2,n/2,n*r,a,a+L);x.stroke()}for(const[u,v,r]of[[.36,.56,7],[.62,.4,5],[.56,.68,4]]){x.fillStyle=c;x.beginPath();x.arc(n*u,n*v,r+2,0,TAU);x.fill();x.fillStyle=h;x.beginPath();x.arc(n*u-1,n*v-1.5,r*.6,0,TAU);x.fill()}}});
const MPUD={};for(const k in GOO){const m=MPUD[k]=mat(0xffffff,{map:puddleTex(k),roughness:{slime:.38,ink:.4,slag:.8}[k]});if(k==='slag'){m.emissive.set('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.6}}
// each shape once for every kind, darker below and lighter above
const kinds=(g,f)=>Object.fromEntries(Object.keys(GOO).map(k=>[k,paint(g.clone(),(q,x,y,z)=>{const u=clamp(f(x,y,z),0,1),C=GOO[k];u<.4?mix(q,C[0],C[1],u/.4):u<.8?mix(q,C[1],C[2],(u-.4)/.4):mix(q,C[2],C[3],(u-.8)/.2)})]));
const GDROP=(()=>{const g=new T.SphereGeometry(1,14,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?1-.42*y:1;p.setXYZ(i,p.getX(i)*k,y>0?y*1.45:y,p.getZ(i)*k)}g.computeVertexNormals();return g})();
const GLUMP=(()=>{const g=new T.SphereGeometry(1,22,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*4+1)*Math.sin(y*3.4)+.06*Math.sin(z*4.4+y*2);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g})();
const GPUD=(()=>{const g=new T.LatheGeometry([[1,0],[.985,.45],[.93,.8],[.8,.97],[.4,1],[0,1]].map(([r,y])=>new T.Vector2(r,y)),40),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=WAVY(a);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/2.5,.5-p.getZ(i)/2.5);return g})();
// the thin wall of a splash with a wavy lip, open at the top
const GCROWN=(()=>{const g=new T.LatheGeometry([[.6,0],[.61,.3],[.66,.62],[.76,.92],[.79,1],[.74,1],[.67,.86],[.6,.5],[.57,.2]].map(([r,y])=>new T.Vector2(r,y)),48),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),l=.74+.26*Math.sin(a*5+.6)*(.7+.3*Math.sin(a*2)),k=1+.06*Math.sin(a*4)*y;p.setXYZ(i,x*k,y*(1+(l-1)*y),z*k)}g.computeVertexNormals();return g})();
// a low wave that stands round someone's feet and curls in over them
const GWAVE=(()=>{const g=new T.LatheGeometry([[1.12,0],[1.08,.3],[1.03,.62],[.93,.9],[.79,1],[.68,.9],[.7,.8],[.8,.82],[.88,.68],[.9,.35],[.9,0]].map(([r,y])=>new T.Vector2(r,y)),56),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),l=.76+.16*Math.sin(a*4+.5)+.09*Math.sin(a*7+2),k=1+.05*Math.sin(a*3)-.07*Math.sin(a*7+2)*y;p.setXYZ(i,x*k,y*l,z*k)}g.computeVertexNormals();return g})();
const KDROP=kinds(GDROP,(x,y)=>.36+.36*y),KLUMP=kinds(GLUMP,(x,y,z)=>.42+.36*y+.1*Math.sin(x*5)*Math.sin(z*5)),KCROWN=kinds(GCROWN,(x,y)=>.2+.75*y),KWAVE=kinds(GWAVE,(x,y,z)=>.12+.85*y-.25*(Math.hypot(x,z)<.86&&y<.7));
export{GPUD,MPUD};
const drop=(k,s)=>{const m=new T.Mesh(KDROP[k],MGOO[k]);m.scale.setScalar(s);m.castShadow=true;return m};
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
  // the Hollow Knight's shield: a raised rim round a plate with a ridge down its middle, one high, its face to +z
  shield:()=>{const O=[[-.2,.97],[0,.9],[.2,.97],[.3,.86],[.29,.36],[.17,.12],[0,-.02],[-.17,.12],[-.29,.36],[-.3,.86]],Sh=(k,d,z,b,f)=>{const h=new T.Shape(O.map(([x,y])=>new T.Vector2(x*k,.47+(y-.47)*k)));return paint(new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1}).translate(0,0,z),f)};
    const rim=Sh(.97,.05,-.03,.02,(q,x,y)=>mix(q,'#6f5c9c','#c3b2e6',y)),face=Sh(.8,.03,.02,.018,(q,x,y)=>mix(q,'#43356a','#8a76b8',y*1.05)),ridge=paint(new T.CylinderGeometry(.035,.02,.74,4).scale(1,1,.8).translate(0,.45,.065),(q,x,y)=>mix(q,'#6f5c9c','#bcaae2',y));return join(rim,face,ridge,...[[-.235,.8],[.235,.8],[0,.09]].map(([x,y])=>paint(new T.SphereGeometry(.028,8,6).translate(x,y,.045),one('#d3c5f0'))))},
  // Long Tooth's tusk, bent toward +x
  tusk:()=>{const g=new T.CylinderGeometry(.012,.13,1,12,14).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.42*y*y-.1*y)}g.computeVertexNormals();return paint(g,(q,x,y)=>mix(q,'#8fc0ec','#f6fbff',y*1.3))},
  // Pinchworth's anchor: dark iron with a brass ring, its point down
  anchor:()=>join(cyl(.05,.065,.8,10,0,.5,0,'#4d4a52'),bx(.46,.08,.08,0,.8,0,'#6b4a34'),paint(new T.TorusGeometry(.09,.026,8,18).translate(0,.98,0),GOLD),curve([[-.36,.36,0],[-.27,.14,0],[0,.03,0],[.27,.14,0],[.36,.36,0]],.055,18,(q,x,y)=>mix(q,'#3d3a42','#66626e',y*2)),...[-1,1].map(s=>paint(new T.ConeGeometry(.1,.2,4).scale(1,1,.6).rotateZ(-s*.35).translate(s*.38,.42,0),one('#5a5660')))),
  // the point of Seraph Vane's body in ivory, with a gold collar: it falls point first
  spike:()=>join(turn([[0,0],[.05,.2],[.12,.5],[.17,.74]],10,(q,x,y)=>mix(q,'#cdb98c','#fbf3dc',y*1.4)),turn([[.17,.72],[.21,.74],[.21,.82],[.16,.85]],12,GOLD),turn([[.16,.84],[.08,.93],[0,1]],10,(q,x,y)=>mix(q,'#d2a030','#ffe08a',(y-.8)*5))),
  // a gold band like those round Seraph Vane's arms: thick edges and round studs
  halo:()=>{const f=(q,x,y)=>mix(q,'#9a6c17','#f0c24c',y*1.6+.55);return join(turn([[.9,-.17],[1.05,-.2],[1.09,-.16],[1.07,-.1],[1,-.08],[1,.08],[1.07,.1],[1.09,.16],[1.05,.2],[.9,.17],[.9,-.17]],44,f),...Array.from({length:8},(_,i)=>{const a=i/8*TAU;return paint(new T.SphereGeometry(.085,10,8).scale(1,1,.6).rotateY(Math.PI/2).translate(1.01,0,0).rotateY(a),one('#ffd86e'))}))},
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
const MKELP=mat(0xffffff,{vertexColors:true,roughness:.65,side:T.DoubleSide}),SHAPE={},FLAT={shield:1,book:1,half:1,door:1,letter:1,sword:1};for(const k in G)SHAPE[k]=G[k]();
const GWEIGHT=new T.SphereGeometry(.042,10,8);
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
  const grow=(o,t0,up,life,on)=>add(o.m,f=>{if(on)o.m.position.copy(on());const t=f.t-t0,out=clamp((f.t-life+.35)/.35,0,1);o.m.visible=t>0;o.set(Math.max(.001,1.16*EO(clamp(t/up,0,1))*(1-out*out)));if(out>=1){o.g.dispose();return false}return true});
  // vines that wind up round someone. p: his place, r: how wide he is, h: how high they reach
  function coil(p,r,h,n,o={},t0=0){for(let q=0;q<n;q++){const dir=q%2?-1:1,a0=o.even?dir*(.55+(q>>1)*Math.PI*.9):q/n*TAU+.4,tw=(o.turns||.85)*(o.even?1:rr(.9,1.1)),H=h*(o.even?1-.22*(q>>1):[1,.74,.9,.62,.82][q%5]),pts=[];
      for(let i=0;i<=16;i++){const v=i/16,a=a0+dir*v*tw*TAU,w=v<.16?r*(o.even?1.12-.65*v:1.4-2.4*v):r*(1.02-.10*v);pts.push(V(p.x+Math.cos(a)*w,-.05+H*v**.95,p.z+Math.sin(a)*w))}grow(vine(pts,o.R||.055,{mid:p,thorns:o.thorns,thorn:o.thorn,n:56}),t0+q*.04,.34,t0+(o.life||2),o.on)}}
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
  function splash(p,k,r,h,n=8){const m=new T.Mesh(GPUD,MPUD[k]),life=rr(1.7,2);m.receiveShadow=true;m.position.copy(p).setY(.005);m.rotation.y=rnd(6);add(m,f=>{const u=EO(clamp(f.t/.25,0,1)),o=sstep(f.t/life,.7,1);m.scale.set(r*u*(1-.35*o),.07*(1-o),r*u*(1-.35*o));return f.t<life});
    const c=new T.Mesh(KCROWN[k],MGOO[k]),D=rr(.46,.54);c.castShadow=true;c.position.copy(p);c.rotation.y=rnd(6);add(c,f=>{const u=f.t/D,y=Math.sin(Math.PI*Math.min(1,u)**.75),w=r*(.55+.4*EO(Math.min(1,u)));c.scale.set(w,Math.max(.001,h*.8*y),w);return u<1});
    bits(p.clone().setY(h*.45),n,()=>drop(k,h*rr(.06,.15)),1.7)}
  // a net of rope. shape(u, a): the place of its cord at u (0 the opening, 1 the hem) and the angle a. It is laid out anew for every picture
  function net(shape,o={}){const N=o.n||13,S=16,M=5,TW=1.25,L=[];for(let i=0;i<N;i++)for(const d of[1,-1])L.push([S,o.r||.015,(k,q)=>shape(k,i/N*TAU+d*k*TW,q)]);L.push([44,(o.r||.015)*1.5,(k,q)=>shape(0,k*TAU,q)],[44,(o.r||.015)*1.7,(k,q)=>shape(1,k*TAU,q)]);
    const n=L.reduce((a,l)=>a+(l[0]+1)*(M+1),0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],g=new T.BufferGeometry(),A=V(),B=V(),C=V(),X=V(),Y=V(),UP=V(.13,1,.07);let v=0;
    for(const[S]of L){for(let e=0;e<=S;e++)for(let j=0;j<=M;j++){const a=v+e*(M+1)+j;uv[a*2]=j/M;uv[a*2+1]=e*.55;if(e<S&&j<M)ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}v+=(S+1)*(M+1)}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
    const m=new T.Mesh(g,MROPE),W=[];m.castShadow=m.receiveShadow=true;m.frustumCulled=false;for(let i=0;i<N;i++){const w=new T.Mesh(GWEIGHT,MWEIGHT);w.castShadow=true;m.add(w);W.push(w)}
    const set=()=>{let v=0;for(const[S,r,f]of L)for(let e=0;e<=S;e++){f(e/S,C);f(Math.max(0,e-.5)/S,A);f(Math.min(S,e+.5)/S,B);B.sub(A).normalize();X.crossVectors(B,UP).normalize();Y.crossVectors(B,X);for(let j=0;j<=M;j++,v++){const a=j/M*TAU,c=Math.cos(a),s=Math.sin(a);for(const[k,q]of['x','y','z'].entries()){const d=X[q]*c+Y[q]*s;nor[v*3+k]=d;pos[v*3+k]=C[q]+d*r}}}
      g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;W.forEach((w,i)=>{shape(1,(i+.5)/N*TAU,w.position);w.position.y=Math.max(w.position.y,.03)})};
    return{m,set,g}}
  // how a net lies over someone. look(points, middle): makes room for all of him, weapon and wings too; it only ever gets wider, so a limb that moves pushes it out
  // at(u, a, out): how far from his middle and how high the net is, u from the top (0) to the hem (1), in direction a
  function drape(){const A=36,H=9,U=16,GAP=.07,big=[],to=new Float32Array(A*(U+1)*2),now=new Float32Array(A*(U+1)*2);let first=true;
    const I={top:1.2,wide:.9,
      look(P,m){const top=Math.max(I.top=first?0:I.top,...P.map(p=>p.y+GAP));I.top=top;
        for(let h=0;h<H;h++){const S=big[h]||(big[h]=new Float32Array(A));   // his outline from above at this height: how far he reaches in each direction
          for(const p of P){const l=p.y/top*H;if(l<h-.35||l>h+1.35)continue;const x=p.x-m.x,z=p.z-m.z;for(let a=0;a<A;a++){const w=a/A*TAU;S[a]=Math.max(S[a],x*Math.cos(w)+z*Math.sin(w))}}}
        const C=new Float32Array(A*H);I.wide=0;for(let h=H-1;h>=0;h--)for(let a=0;a<A;a++){let r=9;   // a rope pulled tight round that outline; below, never narrower than above
          for(let b=0;b<A;b++){const k=Math.cos((a-b)/A*TAU);if(k>.05)r=Math.min(r,(Math.max(0,big[h][b])+GAP)/k)}C[h*A+a]=Math.min(1.5,Math.max(r,h<H-1?C[(h+1)*A+a]+.012:0));I.wide=Math.max(I.wide,C[h*A+a])}
        for(let a=0;a<A;a++){const L=[[.05,top+.03]];for(let h=H-1;h>=0;h--)L.push([C[h*A+a],h===H-1?top:top*(h+1)/H]);L.push([C[a]+.05,0]);const s=[0];for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));
          for(let u=0,i=1;u<=U;u++){const d=u/U*s[s.length-1];while(i<L.length-1&&s[i]<d)i++;const k=clamp((d-s[i-1])/(s[i]-s[i-1]||1),0,1),n=(a*(U+1)+u)*2;for(const e of[0,1])to[n+e]=L[i-1][e]+(L[i][e]-L[i-1][e])*k}}
        if(first){now.set(to);first=false}},
      step(dt){const k=1-Math.exp(-dt*22);for(let i=0;i<to.length;i++)now[i]+=(to[i]-now[i])*k},
      at(u,a,out){const x=((a/TAU%1)+1)%1*A,i=Math.floor(x)%A,j=(i+1)%A,f=x-Math.floor(x),v=u*U,w=Math.min(U-1,Math.floor(v)),g=v-w,G=(p,q,e)=>now[(p*(U+1)+q)*2+e];for(const e of[0,1])out[e]=(G(i,w,e)*(1-f)+G(j,w,e)*f)*(1-g)+(G(i,w+1,e)*(1-f)+G(j,w+1,e)*f)*g;return out}};return I}
  // the smallest circle round someone from above, weapon and wings too: its middle (x, z, from his own) and r. It only gets wider while he moves
  function wide(){const to=[0,0,.5],all=[];let first=true,last=0;const I={x:0,z:0,r:.5,top:0,
      look(P,m){for(const p of P){all.push([p.x-m.x,p.z-m.z]);I.top=Math.max(I.top,p.y)}let x=0,z=0,r=0;for(let i=1;i<60;i++){let far=0,q=all[0];for(const p of all){const d=(p[0]-x)**2+(p[1]-z)**2;if(d>far){far=d;q=p}}x+=(q[0]-x)/(i+1);z+=(q[1]-z)/(i+1)}
        for(const p of all)r=Math.max(r,Math.hypot(p[0]-x,p[1]-z));to[0]=x;to[1]=z;to[2]=r;all.sort((a,b)=>(b[0]-x)**2+(b[1]-z)**2-(a[0]-x)**2-(a[1]-z)**2);all.length=Math.min(all.length,150);if(first){first=false;[I.x,I.z,I.r]=to}},
      step(t){const k=1-Math.exp(-(t-last)*25);last=t;I.x+=(to[0]-I.x)*k;I.z+=(to[1]-I.z)*k;I.r+=(to[2]-I.r)*k}};return I}
  const puddles=(Q,k,time)=>run(Q,6,time,(p,i)=>splash(p,k,rr(.2,.3),.2,2)),stomp=c=>{const p=me();rocks(p,5,c);dust(p,8,c,.4,.8)},SC=()=>rr(.88,1.1);
  return{rocks,bits,dust,spring,pour:splash,drop,thing,piece,   // these also for bosses.js and capways.js
    /* Briar */
    // his vines run out of the ground under the mace, come up round everyone and pull tight
    bramble(){for(const Q of FOES){const p=flat(Q),h=Q.h*.56*SC(),a=me(),d=p.clone().sub(a),w=V(-d.z,0,d.x).normalize();
      for(let q=0;q<2;q++)grow(vine([0,1,2,3,4,5,6,7].map(i=>a.clone().addScaledVector(d,.1+.8*i/7).addScaledVector(w,(q?1:-1)*.2*Math.sin(i*1.5+.4)).setY(i%2?.1:-.05)),.05,{thorns:2.4,thorn:.13,n:70}),q*.03,.34,1.5);
      run(Q,5,.32,g=>{rocks(g,2,SOIL.g,1.2,.04);dust(g,2,'#a88f66',.28,.3)});
      later(.3,()=>{rocks(p,7,SOIL.g);dust(p,7,'#a88f66')});coil(p,.33+Q.w*.8,h,3,{R:.07,turns:1.05,thorns:5,thorn:.2,life:2},.3)}},
    // the vines he wears grow, wind round him and stand their thorns up
    hide(){const p=me(),L=V(),mid=()=>L.addVectors(E.bone('pL_Foot'),E.bone('pR_Foot')).multiplyScalar(.5).sub(p).setY(0);rocks(p,6,SOIL.g);dust(p,10,'#a88f66',.42,.9);coil(p,.3+I.w,I.h*.62,4,{on:mid,even:1,R:.075,turns:.75,thorns:3.4,thorn:.26,life:2.15})},
    thorns(n=8,y=.8){for(const Q of FOES)bits(Q.at(y),n,()=>thorn(rr(.07,.12)))},
    /* Mossback */
    // small ones pop up on the way, then a ring of his own mushrooms springs up under everyone and throws him into the air
    shrooms(){stomp(SOIL.g);for(const Q of FOES){const p=flat(Q),z=SC()*Q.h/1.4,up=(b,h,t0,life,a)=>{const m=shroom(h,h*(h>.45?.42:.5));m.userData.sy=1;spring(m,b,h,t0,life,.18,a,.22)};
      run(Q,6,.3,(b,i,v)=>{dust(b,2,'#a9b06a',.25,.3);up(b,rr(.14,.2)+.12*v,0,.95,rnd(6))});dust(p,8,'#a9b06a');
      for(let i=0;i<8;i++){const a=around(i,8),big=i%3===1,r=(big?.46:.5+rnd(.16))+Q.w,h=z*(big?rr(.55,.68):rr(.26,.4));up(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,.28+i*.03,2+rnd(.2),a)}}},
    /* Mother Tangle */
    // her net spins out over the target, falls over all of him, weapon and wings too, down to the floor
    net(){const Q=FOES[0],from=I.at(1),R=.75+Q.w,FLY=.34,LIFE=2.05,spin=rr(4,6),D=drape();let t=0,c=V(),next=FLY-.06;const at=[0,0];
      const N=net((u,a,q)=>{const k=clamp(t/FLY,0,1),d=EO(clamp((t-FLY)/.24,0,1)),o=sstep(t,LIFE-.5,LIFE-.28),f=sstep(t,LIFE-.36,LIFE-.06),b=a+spin*Math.min(t,FLY)*(1-.25*u),wob=1+.04*Math.sin(t*26+a*2)*Math.exp(-3*Math.max(0,t-.6))*d*u;D.at(u,b,at);
        // in the air: a wide shallow bell. Over him: it lies on whatever sticks out farthest. In the end it slips off to all sides and drops
        const r0=R*(.3+.7*u)*(.22+.78*k),y0=c.y+Q.h*.16*(1-u*u)*k,r1=Math.max(at[0]*wob,o*D.wide*(1.02+.16*u)),y1=at[1]*(1-f)+.05,r=r0+(r1-r0)*d,y=y0+(y1-y0)*d;
        return q.set(c.x+Math.cos(b)*r,y-.12*sstep(t,LIFE-.2,LIFE),c.z+Math.sin(b)*r)});
      add(N.m,f=>{const dt=f.t-t;t=f.t;const k=clamp(t/FLY,0,1),e=flat(Q);if(t>next&&t<LIFE-.5){D.look(Q.points(),e);next=t+.1}D.step(dt);
        c.lerpVectors(from,e,k);c.y=from.y*(1-k)+(D.top+.1)*k+.5*4*k*(1-k)*.45;N.set();if(t>LIFE){N.g.dispose();return false}return true})},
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
    lump(k,time=.4,arc=.7,z=1){for(const Q of FOES){const a=E.at0?E.at0():I.at(1),m=new T.Mesh(KLUMP[k],MGOO[k]),s=.15*z*SC();m.scale.setScalar(s);m.castShadow=true;fly(m,a,Q.at(.62),arc,time,{face:(m,u)=>{const w=1+.16*Math.sin(u*22);m.scale.set(s/w,s*w,s/w);m.rotation.z=u*5}});for(let i=0;i<3;i++){const d=drop(k,s*rr(.22,.36));later(.03+i*.03,()=>fly(d,a.clone().add(V(rnd(.1),rnd(.1),rnd(.1))),Q.at(.6),arc*rr(.8,1),time,{spin:V(3,0,4)}))}}},
    // Puddle: three lumps of slime hop over the ground to everyone, and it splashes up under him
    hops(){for(const Q of FOES){const p=flat(Q),d=p.clone().sub(me());splash(me(),'slime',.7,.35,6);for(let i=0;i<3;i++){const m=new T.Mesh(KLUMP.slime,MGOO.slime),s=[.2,.14,.11][i]*SC(),w=V(-d.z,0,d.x).normalize().multiplyScalar([0,.2,-.22][i]);m.castShadow=true;add(m,f=>{const t=f.t-i*.05,u=clamp(t/.4,0,1),y=Math.abs(Math.sin(u*Math.PI*2.5));m.visible=t>0;m.position.copy(me()).addScaledVector(d,.1+.86*u).add(w).setY(s*.8+.36*y*(1-u*.4));m.scale.set(s*(1.2-.25*y),s*(.75+.4*y),s*(1.2-.25*y));return u<1})}
      later(.42,()=>splash(p,'slime',.62+Q.w,Q.h*.55,11))}},
    spill(){for(const Q of FOES){puddles(Q,'ink',.36);later(.38,()=>splash(flat(Q),'ink',.66+Q.w,Q.h*.5,10))}},
    // Old Drip: his ink runs to everyone, stands up in one low wave and closes round the feet
    inkhand(){for(const Q of FOES){const p=flat(Q),r=.36+Q.w,h=Q.h*.3*SC(),m=new T.Mesh(KWAVE.ink,MGOO.ink),y0=rnd(6);puddles(Q,'ink',.34);later(.32,()=>{splash(p,'ink',.66+Q.w,.12,5);bits(p.clone().setY(h*.6),5,()=>drop('ink',rr(.03,.06)),1.4)});m.castShadow=m.receiveShadow=true;m.position.copy(p);
      add(m,f=>{const t=f.t-.32,u=EO(clamp(t/.3,0,1)),c=sstep(t,.16,.42),o=sstep(t,1.25,1.6),w=r*(1.5-.42*c)*(1+.02*Math.sin(t*9));m.visible=t>0;m.rotation.y=y0+t*.35;m.scale.set(w,Math.max(.001,h*u*(1+.1*Math.sin(t*7)*Math.exp(-t*2))*(1-o)),w);return o<1})}},
    // Slagtooth: the floor cracks open from his furnace to everyone, and slag spurts out
    slag(){stomp(SOIL.e);for(const Q of FOES){const p=flat(Q);run(Q,7,.36,(b,i)=>{rocks(b,2,SOIL.e,1.3,.05);splash(b,'slag',rr(.14,.2),.2,2)});later(.38,()=>{rocks(p,9,SOIL.e,2);splash(p,'slag',.5+Q.w,Q.h*.55,10);later(.22,()=>splash(p,'slag',.4+Q.w,Q.h*.4,7))})}},
    /* the Hollow Knight */
    // the Hollow Knight: copies of his own shield push up out of the ground and stand round everyone like a wall
    wall(){for(const Q of FOES){const p=flat(Q),n=4;run(Q,5,.3,b=>{rocks(b,2,SOIL.d,1.2,.045);dust(b,2,'#6d5f96',.28,.3)});later(.3,()=>{rocks(p,8,SOIL.d);dust(p,8,'#6d5f96')});for(let i=0;i<n;i++){const a=around(i,n,.12),h=Q.h*[.5,.62,.58,.46][i]*SC(),r=.5+Q.w,b=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),m=thing('shield',h),o=new T.Group();m.rotation.y=-Math.PI/2-a+rnd(.25);o.add(m);spring(o,b,h,.3+i*.045,1.75,.13,a)}}},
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
    // Long Tooth's breath freezes the floor: low ice of all sizes, no two rings the same
    rime(){for(const Q of FOES){const p=flat(Q),n=5+(Math.random()*3|0),a0=rnd(.5);for(let i=0;i<n;i++){const a=around(i,n,.5)+a0*.3,h=Q.h*rr(.14,.4),r=.36+Q.w+rr(0,.26),m=piece('fang',h,rr(1,1.5));m.rotation.y=rnd(6);spring(m,p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h,i*.035,rr(1.3,1.7),rr(.1,.45),a)}}},
    /* Tidecrest */
    // Pinchworth throws his anchor: it comes down beside everyone and sticks
    anchor(){for(const Q of FOES){const m=thing('anchor',Q.h*.68*SC());fall(m,flat(Q).add(V(-.28-Q.w,0,rnd(.1))),Q.h*.7,{t0:.08,drop:.26,tilt:.22,life:1.5,y:-.05,spin:()=>.9})}},
    // Mother Tangle: coral in the teal of her robe grows from her to everyone
    coral(){for(const Q of FOES){const p=flat(Q),z=Q.h*SC(),up=(b,h,t0,life)=>{const m=piece('coral',h,1);m.rotation.y=rnd(6);m.userData.sy=h;spring(m,b,h,t0,life,0,0,.08)};run(Q,5,.3,(b,i,v)=>{up(b,.14+.14*v,0,.95);dust(b,2,SOIL.t,.25,.3)});for(let i=0;i<4;i++){const a=around(i,4),r=.5+Q.w;up(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),z*[.36,.5,.55,.4][i],.28+i*.04,1.9)}}},
    kelp(){for(const Q of FOES){const p=flat(Q);for(let i=0;i<4;i++){const a=around(i,4),r=.36+Q.w,h=Q.h*rr(.5,.68),m=thing('kelp',1),g=new T.Group(),t0=i*.04;g.position.copy(p).add(V(Math.cos(a)*r,-.02,Math.sin(a)*r));g.rotation.y=Math.PI/2-a;g.add(m);add(g,f=>{const t=f.t-t0,u=clamp(t/.24,0,1),o=clamp((f.t-1.35)/.3,0,1);g.visible=t>0;const k=Math.max(.01,(u<1?BACK(u):1)*(1-o*o));m.scale.set(h*1.15,h*k,h);m.rotation.x=-.28*sstep(t,.2,.45)+.06*Math.sin(f.t*5+i);m.rotation.z=.08*Math.sin(f.t*4+i*2);return o<1})}}},
    /* Lumen Spires */
    // Cantor Shrill: a bell of his gold drops on everyone, rings, and tips off
    bell(){for(const Q of FOES){const h=Q.h*.52*SC(),m=piece('bell',h,1),g=new T.Group(),q=Q.at(1.3),s=rnd(1)>0?1:-1;g.add(m);let hit=0;add(g,f=>{const t=f.t-.12,u=clamp(t/.24,0,1),z=Math.max(0,t-.24);g.visible=t>0;if(u<1)g.position.set(q.x,q.y+2.2*(1-u*u),q.z);else{const v=z;g.position.set(q.x-.5*v,Math.max(.02,q.y+1.5*v-4.2*v*v),q.z+s*1*Math.min(v,.75))}g.rotation.x=u<1?0:s*Math.min(1.35,z*2.6);g.rotation.z=.16*Math.sin(t*20)*Math.exp(-3*z);if(!hit&&g.position.y<=.02&&u>=1){hit=1;dust(g.position,5,SOIL.l,.36,.5)}m.scale.setScalar(h*clamp((1.5-f.t)*6,.001,1));return f.t<1.5})}},
    // Seraph Vane: gold bands like those on his arms fly from him to everyone, one after another drop over all of him and shut round the feet
    halo(){FOES.forEach((Q,n)=>{const m=thing('halo',1),a=I.at(1.15),F=.4+n*.05,D=.2,s=rnd(1)>0?1:-1,z=SC()*.95,W=wide(),L=wide(),P=V();let hit=0,next=F-.2;m.rotation.order='YXZ';add(m,f=>{const t=f.t,u=clamp(t/F,0,1),d=clamp((t-F)/D,0,1),v=Math.max(0,t-F-D),g=EO(clamp((t-F-D*.8)/.14,0,1)),o=clamp((v-1.05)/.28,0,1),q=flat(Q),k=EO(u);
      if(t>next&&o<=0){const B=Q.points();W.look(B,q);L.look(B.filter(p=>p.y<.24),q);next=t+.1}W.step(t);L.step(t);
      // on its way small, over his head as wide as he is with all he carries, and shut round his feet
      const top=Math.max(Q.h*1.3,W.top+.2),R=W.r+(L.r-W.r)*g,w=(R+.05)/.9*(1-.5*(1-sstep(d,0,.3))),y1=.19*w*z+.01;q.add(P.set(W.x+(L.x-W.x)*g,0,W.z+(L.z-W.z)*g));
      m.position.set(a.x+(q.x-a.x)*k,u<1?a.y+(top-a.y)*k+.35*4*u*(1-u):top+(y1-top)*d*d+.1*Math.max(0,Math.sin(v*22))*Math.exp(-14*v)-.35*o*o,a.z+(q.z-a.z)*k);m.scale.set(w,w*z,w);m.rotation.y=t<F?t*7:F*7+v*.3*Math.exp(-3*v);const wb=Math.exp(-9*v)*Math.sin(v*30);m.rotation.x=(1-u)*1.1+(d<1?0:.06*s*wb);m.rotation.z=d<1?0:.05*wb;
      if(!hit&&d>=1){hit=1;bits(Q.at(.2),4,()=>thing('halo',.05),1.3);dust(q,4,'#d9c79a',.3,.4)}return o<1})})},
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
    // the Bookworm: an open book flies from him to everyone and snaps shut right before their nose, never through them
    snap(){for(const Q of FOES){const s=Q.h*.6*SC(),g=new T.Group(),a=thing('half',s),b=thing('half',s),p=Q.at(.8),o=I.at(1);g.add(a,b);b.scale.z=-s;add(g,f=>{const u=clamp(f.t/.42,0,1),c=sstep(f.t,.46,.56),v=Math.max(0,f.t-.86);g.position.lerpVectors(o,p,EO(u)).add(V(-.34*u,.5*4*u*(1-u)-2.4*v*v+.4*v,0));g.rotation.y=(1-u)*5;const w=1.25*(1-c)+.03;a.rotation.y=-w;b.rotation.y=w;g.position.x-=Math.max(0,.24+Q.w+.8*s*Math.cos(w)-.34)*u;g.rotation.z=-v*1.4;const k=clamp((1.45-f.t)*6,.001,1);g.scale.setScalar(k);return f.t<1.45})}},
    // the Sentinel: plates of his own door stand up round him
    doors(){const p=me();dust(p,10,SOIL.a,.45,1);for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI/2+.63,h=I.h*.46,r=.5+I.w,m=thing('door',h);const g=new T.Group();g.position.copy(p).add(V(Math.cos(a)*r,0,Math.sin(a)*r));g.rotation.y=Math.PI/2-a;g.add(m);add(g,f=>{const t=f.t-i*.05,u=clamp(t/.2,0,1),o=clamp((f.t-1.95)/.3,0,1);g.visible=t>0;m.position.y=1.8*(1-u*u)-h*1.1*o*o;return o<1})}},
    // copies of his key drop round everyone like the bars of a cell, and turn
    keys(){for(const Q of FOES){const p=flat(Q),h=Q.h*.62*SC();for(let i=0;i<5;i++){const a=around(i,5),r=.44+Q.w;fall(thing('key',h),p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h*1.1,{t0:.1+i*.05,drop:.22,life:1.7,y:-.03,spin:t=>1.57*sstep(t,.62,.78)-a,hit(){rocks(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),2,SOIL.a,1.2,.04)}})}}},
    // the floor breaks under a blow: slabs of it tip up in a ring and sink back. size: how wide, id: whose land. On the library's carpet nothing breaks, only its dust flies up
    crack(size=1.5,id){const c=SOIL[LAND[id]];for(const Q of FOES){const p=flat(Q),n=7+Math.round(size*2);dust(p,7,LAND[id]==='a'?'#d8c6a4':c,.3*size,.5*size);if(LAND[id]==='a')continue;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.25),r=size*rr(.24,.4),s=size*rr(.055,.085),m=rock(i,c),g=new T.Group();m.scale.set(s*1.5,s*.7,s*1.2);g.position.set(p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r);g.rotation.y=-a;m.rotation.set(rnd(.4),rnd(1),0);g.add(m);const life=rr(1.2,1.6);
      add(g,f=>{const u=EO(clamp(f.t/.12,0,1)),o=sstep(f.t/life,.65,1);m.rotation.z=.5*u;m.position.y=s*(-1+1.5*u-2.2*o);return f.t<life})}}},
    stones(n=8,id,y=0){if(LAND[id]==='a')return;for(const Q of FOES)rocks(Q.at(y),n,SOIL[LAND[id]])}}}
