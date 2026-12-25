/* The look, the sound and the controls of Recess Rider. What happens in the game (the course, the bike, tricks, crashes) is decided in rider-rules.js; this draws it.
   x runs along the course, y is up and z comes toward the camera. The course is a strip of ground cut open at the front, with the school grounds behind it.
   Every stretch of ground is one mesh, made when it comes near. Everything that is there more than once is drawn as copies of one shape. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612252332';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612252332';
import * as K from './rumble-pose.js?v=202612252332';
import {newGame,ballAt,BIKE,ZONES} from './rider-rules.js?v=202612252332';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2,PI=Math.PI;
const $=id=>document.getElementById(id),SIZE=1.5,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd(),J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#bfe6ff',34,105);
const camera=new THREE.PerspectiveCamera(40,1.6,.3,260);
const hemi=new THREE.HemisphereLight('#ffffff','#a89a86',1.7),sun=new THREE.DirectionalLight('#fff0d4',2.5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:19,top:13,bottom:-13,near:1,far:60});sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=THREE.RepeatWrapping;if(rep===2)t.wrapT=THREE.RepeatWrapping}return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);   // the signs are painted with it
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(3)),ball=new THREE.SphereGeometry(1,16,12),blob=new THREE.IcosahedronGeometry(1,1),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
// a tube from here to there
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
// a flat outline with some depth: [x,y] points
function plate(pts,d,b=.015){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,...o}),solid=paint(),shiny=paint({roughness:.32}),glow=new THREE.MeshBasicMaterial({vertexColors:true});
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=true,catches=true){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'ZYX')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}

/* ---------- the four parts of the school grounds ---------- */
const STYLE={play:{sky:['#c9ecff','#4aa6f0'],fog:'#c4e9ff',grass:['#76c043','#63ad38'],far:['#8fce62','#a9dba0'],hemi:1.75,sun:2.6,sunc:'#fff2d8'},
  sport:{sky:['#ffe2b0','#f39a5a'],fog:'#ffe0b4',grass:['#9dbb3e','#86a636'],far:['#c2b352','#e3bd78'],hemi:1.55,sun:2.7,sunc:'#ffd9a0'},
  snow:{sky:['#e9f4ff','#8fbfe6'],fog:'#e6f1fb',grass:['#f2f8ff','#dbe9f8'],far:['#dcebf8','#c7dcf0'],hemi:1.6,sun:1.9,sunc:'#fff8ee'},
  fair:{sky:['#5a4a9c','#171a48'],fog:'#4a4288',grass:['#4b8a5a','#3c7650'],far:['#3b4f86','#4a4a90'],hemi:1.35,sun:1.25,sunc:'#cfd8ff'}};
for(const k in STYLE){const s=STYLE[k];for(const q of['sky','grass','far'])s[q]=s[q].map(c=>new THREE.Color(c));s.fog=new THREE.Color(s.fog);s.sunc=new THREE.Color(s.sunc)}
const keyOf=z=>ZONES[z%ZONES.length].k,styleOf=z=>STYLE[keyOf(z)];

/* ---------- the ground ---------- */
const WIDE=1.7,DEEP=11,speck=(x,w,h,n,a,b,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=rnd()<.5?a:b;x.fillRect(rnd()*w,rnd()*h,rr(1,s),rr(1,s))}};
// the riding strip from above: grass, packed dirt with tire tracks, grass. x runs along the course
const stripPic=(edge,edge2,dirt,dark,light)=>texture(canvas(1024,384,(x,w,h)=>{x.fillStyle=dirt;x.fillRect(0,0,w,h);speck(x,w,h,2600,dark,light,6);
  for(const y of[.37,.63]){x.fillStyle=dark;x.globalAlpha=.55;x.fillRect(0,h*y-15,w,30);x.globalAlpha=.8;for(let i=0;i<w;i+=16){x.fillRect(i,h*y-13,7,11);x.fillRect(i+8,h*y+2,7,11)}x.globalAlpha=1}
  for(let i=0;i<30;i++){x.fillStyle=i%2?'rgba(255,255,255,.22)':'rgba(60,40,24,.3)';x.beginPath();x.ellipse(rnd()*w,rr(.2,.8)*h,rr(4,10),rr(3,7),0,0,TAU);x.fill()}
  for(const top of[true,false]){x.fillStyle=edge;x.beginPath();x.moveTo(0,top?0:h);for(let i=0;i<=64;i++){const n=(i%64),d=48+noise(n+(top?0:90))*30;x.lineTo(i*16,top?d:h-d)}x.lineTo(w,top?0:h);x.fill();for(let i=0;i<420;i++){x.strokeStyle=rnd()<.5?edge2:edge;x.lineWidth=2.5;const X=rnd()*w,Y=rnd()*62;x.beginPath();x.moveTo(X,top?Y:h-Y);x.lineTo(X+rr(-5,5),(top?Y:h-Y)+rr(6,15)*(top?1:-1));x.stroke()}}}),1);
// the ground cut open: grass on top, then soil that gets darker, with things lost at recess
const cutPic=(lip,lip2,a,b,c)=>texture(canvas(1024,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.2,b);g.addColorStop(.75,c);g.addColorStop(1,'#1e1420');x.fillStyle=g;x.fillRect(0,0,w,h);speck(x,w,h*.8,3600,'rgba(40,20,10,.16)','rgba(255,220,170,.12)',9);
  for(const[y,q]of[[150,'rgba(70,40,24,.30)'],[290,'rgba(250,210,160,.13)'],[440,'rgba(40,22,18,.32)']]){x.fillStyle=q;x.beginPath();x.moveTo(0,y);for(let i=0;i<=32;i++)x.lineTo(i*32,y+Math.sin(i/32*TAU*2)*12);for(let i=32;i>=0;i--)x.lineTo(i*32,y+44+Math.sin(i/32*TAU*3)*10);x.fill()}
  for(let i=0;i<46;i++){const X=rr(20,w-20),Y=rr(80,h*.7),r=rr(7,24);x.fillStyle=['#b79a7c','#9a8068','#c9b295','#7d6856'][i%4];x.beginPath();x.ellipse(X,Y,r,r*.72,rnd(),0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(X-r*.2,Y-r*.25,r*.55,r*.3,0,0,TAU);x.fill()}
  const lost=(X,Y,t,f)=>{x.save();x.translate(X,Y);x.rotate(t);f();x.restore()};
  lost(180,250,.5,()=>{x.fillStyle='#ffc21f';x.fillRect(-60,-9,96,18);x.fillStyle='#f0c795';x.beginPath();x.moveTo(36,-9);x.lineTo(60,0);x.lineTo(36,9);x.fill();x.fillStyle='#ff7f9d';x.fillRect(-74,-9,15,18)});
  lost(520,330,-.3,()=>{x.fillStyle='#fff4dc';x.fillRect(-46,-7,92,14);for(const e of[-46,46])for(const s of[-8,8]){x.beginPath();x.arc(e,s,12,0,TAU);x.fill()}});
  lost(800,220,0,()=>{for(const[r,q]of[[25,'#3f86e8'],[14,'#9cd0ff'],[6,'#ffffff']]){x.fillStyle=q;x.beginPath();x.arc(r<25?-5:0,r<25?-5:0,r,0,TAU);x.fill()}});
  lost(910,470,.7,()=>{x.strokeStyle='#d5dce6';x.lineWidth=7;x.beginPath();x.moveTo(-40,-10);x.lineTo(30,-10);x.arc(30,2,12,-PI/2,PI/2);x.lineTo(-26,14);x.stroke()});
  lost(330,520,-.5,()=>{x.fillStyle='#e2474b';x.fillRect(-40,-26,80,52);x.fillStyle='#fff';x.fillRect(-28,-14,56,10)});
  x.fillStyle=lip;x.beginPath();x.moveTo(0,0);for(let i=0;i<=64;i++)x.lineTo(i*16,i%64%2?26+noise(i%64)*30:14);x.lineTo(w,0);x.fill();x.fillStyle=lip2;x.fillRect(0,0,w,9)}),1);
const noiseT=(()=>{const t=texture(canvas(256,256,(x,w,h)=>{x.fillStyle='#e8e8e8';x.fillRect(0,0,w,h);speck(x,w,h,1500,'#ffffff','#cfcfcf',5);for(let i=0;i<260;i++){x.strokeStyle=i%2?'#ffffff':'#c4c4c4';x.lineWidth=2;const X=rnd()*w,Y=rnd()*h;x.beginPath();x.moveTo(X,Y);x.lineTo(X+rr(-4,4),Y-rr(6,13));x.stroke()}}),2);return t})();
const STRIP={},CUT={};let landM=null;
function grounds(){const s=t=>new THREE.MeshStandardMaterial({map:t,roughness:.95,vertexColors:true}),green=[stripPic('#6cb83c','#8ad45a','#c08a54','#9c6a3c','#dcae78'),cutPic('#5cab34','#8ad957','#a86c3e','#87512e','#4c2c22')],dry=[stripPic('#a3ba3c','#c6d65a','#d0905a','#a86a3e','#e6b684'),cutPic('#93ac34','#cadb5e','#b8713e','#8f522c','#4e2c22')],snow=[stripPic('#f4f9ff','#ffffff','#cfe0f2','#a9c3de','#ffffff'),cutPic('#ffffff','#ffffff','#8aa4c4','#61789e','#2e3a5a')];
  for(const[k,[a,b]]of Object.entries({play:green,sport:dry,snow})){STRIP[k]=s(a);CUT[k]=s(b)}STRIP.fair=STRIP.play;CUT.fair=CUT.play;landM=new THREE.MeshStandardMaterial({map:noiseT,vertexColors:true,roughness:1})}
class Mesher{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  v(x,y,z,nx,ny,nz,u,w,c=1){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,w);if(c.isColor)this.c.push(c.r,c.g,c.b);else this.c.push(c,c,c);return this.p.length/3-1}
  q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
  mesh(mat,shadow=false){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(this.i);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=shadow;return m}}
const inPit=(p,x)=>p.pits.some(g=>g.k!=='none'&&x>g.x+.001&&x<g.x+g.w-.001);
const ends=p=>{const l=p.land;return[p.x0,p.y0,l[l.length-1][0],l[l.length-1][1]]};
const onLand=(p,x)=>{const l=p.land;for(let i=1;i<l.length;i++)if(x<=l[i][0]&&l[i][0]>l[i-1][0])return mix(l[i-1][1],l[i][1],clamp((x-l[i-1][0])/(l[i][0]-l[i-1][0])));return l[l.length-1][1]};
const roll=(x,z)=>(Math.sin(x*.19+z*.31)+Math.sin(x*.083-z*.17+2))*.5;
// how high the grounds are at this distance from the course: beside it the same, further away smoother
function landY(p,x,z){const[a,b,c,d]=ends(p),far=mix(b,d,ease((x-a)/(c-a))),t=clamp((-z-WIDE)/6);return mix(onLand(p,x),far,ease(t))+roll(x,z)*clamp((-z-5)/9)*1.1}
const ROWS=[-WIDE,-2.9,-4.6,-7,-10,-14,-20,-29,-42,-64];
function ribbon(lines,w,mat,{z=()=>0,thick=.1,u=1,edge=null}={}){const m=new Mesher(),e=edge||mat;const pts=lines.map(s=>[s.x1,s.y1]).concat([[lines[lines.length-1].x2,lines[lines.length-1].y2]]),nr=pts.map((_,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});let far=0;const T=[],B=[],F=[];
  pts.forEach(([x,y],i)=>{if(i)far+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);const[a,b]=nr[i],Z=z(i/(pts.length-1)),q=far*u,X=x-a*thick,Y=y-b*thick;T.push([m.v(x,y,Z+w,a,b,0,q,0),m.v(x,y,Z-w,a,b,0,q,1)]);B.push([m.v(X,Y,Z+w,-a,-b,0,q,.3,.62),m.v(X,Y,Z-w,-a,-b,0,q,.6,.62)]);F.push([m.v(x,y,Z+w,0,0,1,q,.3,.85),m.v(X,Y,Z+w,0,0,1,q,.4,.75)])});
  for(let i=1;i<pts.length;i++){m.q(T[i-1][0],T[i][0],T[i][1],T[i-1][1]);m.q(B[i-1][1],B[i][1],B[i][0],B[i-1][0]);m.q(F[i-1][1],F[i][1],F[i][0],F[i-1][0])}return m.mesh(mat,true)}

/* ---------- pictures on things ---------- */
const rulerM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,map:texture(canvas(1024,256,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);for(let i=0;i<24;i++){x.strokeStyle=`rgba(200,140,20,${rr(.1,.3)})`;x.lineWidth=2;const y=rnd()*h;x.beginPath();x.moveTo(0,y);x.lineTo(w,y+rr(-5,5));x.stroke()}x.fillStyle='#2a2430';for(let i=0;i<64;i++){const l=i%16===0?86:i%8===0?62:i%2===0?40:24;x.fillRect(i*16+2,h-l,4,l);x.fillRect(i*16+2,0,4,l*.6)}x.font='58px '+FONT;for(let i=0;i<4;i++)x.fillText(String(i+1),i*256+20,h-96)}),1)});
const sign=(w,h,bg,fg,text,size,extra)=>new THREE.MeshStandardMaterial({roughness:.7,map:texture(canvas(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(extra)extra(x,w,h);x.fillStyle=fg;x.font=size+'px '+FONT;x.textAlign='center';x.textBaseline='middle';text.split('\n').forEach((t,i,l)=>x.fillText(t,w/2,h/2+(i-(l.length-1)/2)*size*1.1))}))});
const signM=sign(512,120,'#d33f49','#fff','DUCK!',84),loopM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,map:texture(canvas(256,64,(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=i%2?'#ffffff':'#ff4d5e';x.fillRect(i*64,0,64,h)}x.fillStyle='rgba(27,36,64,.9)';x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5)}),1)});
const checkM=new THREE.MeshStandardMaterial({roughness:.6,map:texture(canvas(512,96,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?'#22242c':'#ffffff';x.fillRect(i*32,j*32,32,32)}}))}),nextM=sign(512,128,'#2f6fd6','#fff','CHECKPOINT',84),zoneM=ZONES.map((z,i)=>sign(512,128,['#ff7a2f','#d33f49','#2b8cc4','#8b4bd8'][i],'#fff',z.n.toUpperCase(),z.n.length>10?84:92));
const boostT=texture(canvas(256,128,(x,w,h)=>{x.fillStyle='#17305c';x.fillRect(0,0,w,h);x.fillStyle='#36f0ff';for(let i=-1;i<3;i++){x.beginPath();x.moveTo(i*128,8);x.lineTo(i*128+44,8);x.lineTo(i*128+98,h/2);x.lineTo(i*128+44,h-8);x.lineTo(i*128,h-8);x.lineTo(i*128+54,h/2);x.fill()}}),1),boostM=new THREE.MeshBasicMaterial({map:boostT});

/* ---------- things on the course ---------- */
const BOOKS=['#d33f49','#2f78c8','#f0b429','#3fae6b','#8b4bb8','#e2703a'];
const book=(w,h,d,c)=>join([box(c,0,h*.07,0,w,h*.14,d),box(c,0,h*.93,0,w,h*.14,d),box(c,0,h/2,-d/2+.04,w,h,.08),box('#f8efd8',0,h/2,.03,w-.08,h*.74,d-.1)]);
const bookM=many(book(1,1,2.3,'#ffffff'),solid,150);
const busG=(()=>{const W=7.2,H=1.7,D=2.3,y='#ffc21a',k='#22242c',o=[part(slab(W,H-.42,D,.16,.07),y,[0,.42+(H-.42)/2,0]),box(k,0,.95,0,W+.02,.09,D+.02),box(k,0,.6,0,W+.02,.05,D+.02),box('#fff4c8',W/2-.02,.72,.75,.08,.22,.3),box('#fff4c8',W/2-.02,.72,-.75,.08,.22,.3),box('#ff4d5e',-W/2+.02,.72,.8,.08,.2,.25),box(k,W/2+.03,.45,0,.12,.16,D),box(k,-W/2-.03,.45,0,.12,.16,D),box('#bfe6ff',W/2-.02,1.3,0,.08,.46,1.9)];
  for(let i=0;i<8;i++)for(const s of[1,-1])o.push(box('#a9dcff',-W/2+.62+i*.8,1.27,s*D/2,.62,.4,.03),box(k,-W/2+.62+i*.8,1.05,s*D/2,.66,.04,.05));
  for(const x of[-W/2+1.3,W/2-1.3])for(const s of[1,-1])o.push(part(rod(.42,.42,.26,20),k,[x,.42,s*(D/2-.1)],[PI/2,0,0]),part(rod(.2,.2,.28,14),'#cfd6e0',[x,.42,s*(D/2-.1)],[PI/2,0,0]));
  o.push(part(rod(.26,.26,.03,8),'#e2263a',[1.2,.8,D/2+.05],[PI/2,0,0]));return join(o)})(),busM=many(busG,shiny,6),busT=many(new THREE.PlaneGeometry(1.9,.2),sign(512,56,'#ffc21a','#22242c','SCHOOL BUS',46),8,false);
const pencilG=join([part(rod(.17,.17,2,6),'#ffffff',[0,1,0]),part(rod(0,.17,.42,6),'#f0c795',[0,2.21,0]),part(rod(0,.06,.15,6),'#26262e',[0,2.35,0])]),pencils=many(pencilG,solid,240);
const PENC=['#ffc21f','#ff5d6c','#3f86e8','#3fae6b','#ff8a3c'].map(c=>new THREE.Color(c));
const crateG=join([part(slab(.92,.92,.92,.06,.03),'#d6a56a'),...[0,1].map(i=>part(slab(.95,.95,.16,.05,.02),'#b98348',[0,0,i?.4:-.4])),box('#e9dcc0',0,0,.485,.5,.34,.02)]),crates=many(crateG,solid,60);
const legG=join([box('#8a5a34',0,-.5,0,.13,1,.13)]),legs=many(legG,solid,90);
const sawBase=many(join([part(rod(.0,.85,1.0,4),'#2f6fd6',[0,.5,0],[0,PI/4,0]),part(rod(.13,.13,2.5),'#e8ecf4',[0,1,0],[PI/2,0,0])]),shiny,6),sawG=(L=>join([part(slab(2*L,.16,2.3,.05,.03),'#ff5d6c',[0,-.09,0]),...[-1,1].map(s=>part(slab(1.1,.03,2.1,.02,.008),'#ffffff',[s*(L-.8),.0,0])),...[-1,1].map(s=>part(ring(.2,.035,16,PI),'#22242c',[s*(L-1.7),0,.8]))]))(3.4),saws=many(sawG,shiny,6);
// the swinging ball hangs from a goal frame
const frameG=join([[-1,1].map(s=>[bar('#f4f6fa',[-3,0,s*2.2],[0,5.5,s*1.4],.1),bar('#f4f6fa',[3,0,s*2.2],[0,5.5,s*1.4],.1)]),bar('#ff5d6c',[0,5.5,-1.6],[0,5.5,1.6],.13)]),frames=many(frameG,shiny,8),ballG=join([part(ball,'#ffd23a',[0,0,0],[0,0,0],[.55,.55,.55]),part(ring(.55,.022),'#d33f49'),part(ring(.55,.022),'#d33f49',[0,0,0],[PI/2,0,0]),part(ring(.55,.022),'#d33f49',[0,0,0],[0,PI/2,0]),part(rod(.09,.13,.2),'#22242c',[0,.58,0])]),balls=many(ballG,shiny,8),ropes=many(rod(.035,.035,1).translate(0,-.5,0),new THREE.MeshStandardMaterial({color:'#f4ead2'}),8);
const trampG=join([box('#2b3350',0,-.02,0,3,.05,2),...[-1,1].map(s=>part(slab(3.5,.12,.3,.05,.03),'#36c0ff',[0,.0,s*1.12])),...[-1,1].map(s=>part(slab(.3,.12,2.5,.05,.03),'#36c0ff',[s*1.62,.0,0])),box('#ffffff',0,.01,0,.9,.02,.12),box('#ffffff',0,.011,0,.12,.02,.9)]),tramps=many(trampG,shiny,6);
const plankG=join([part(slab(1.9,.12,2.4,.06,.03),'#e9bd80',[0,-.07,0]),box('#c98d4c',-.6,-.005,0,.05,.02,2.3),box('#c98d4c',.6,-.005,0,.05,.02,2.3)]),planks=many(plankG,solid,40);
const liftG=join([part(slab(6,.24,2.6,.06,.03),'#2f9bd8',[0,-.13,0]),box('#ffd23a',0,-.13,1.31,6,.1,.02),...[-2.9,2.9].map(x=>box('#ffffff',x,-.0,0,.12,.03,2.5))]),lifts=many(liftG,shiny,5),liftBars=many(cube,new THREE.MeshStandardMaterial({color:'#9fb0c4',roughness:.4}),50);
const signPost=join([[0,1].map(s=>[0,1].map(e=>bar('#e8ecf4',[s*3.4,0,e*3-1.5],[s*3.4,4.1,e*3-1.5],.08))),bar('#e8ecf4',[0,4.1,1.5],[3.4,4.1,1.5],.07),bar('#e8ecf4',[0,4.1,-1.5],[3.4,4.1,-1.5],.07),bar('#e8ecf4',[0,4.1,-1.5],[0,4.1,1.5],.07),bar('#e8ecf4',[3.4,4.1,-1.5],[3.4,4.1,1.5],.07)]),signPosts=many(signPost,shiny,5),signB=many(join([part(slab(3.4,.8,2.6,.08,.04),'#d33f49'),box('#ffffff',0,-.41,0,3.2,.03,2.3)]),shiny,5),signF=many(new THREE.PlaneGeometry(3.1,.72),signM,5,false),signRope=many(rod(.025,.025,1).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#c8ced8'}),20);
const archG=join([[-1,1].map(s=>[part(rod(.2,.24,4.6,14),'#ffffff',[0,2.3,s*2.05]),...[0,1,2].map(i=>part(rod(.225,.235,.5,14),'#ff5d6c',[0,.7+i*1.4,s*2.05])),part(ball,'#ffc400',[0,4.72,s*2.05],[0,0,0],[.28,.28,.28])])]),arches=many(archG,shiny,5),flagG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-.2,0,0,.2,0,-.42,0]),3));g.computeVertexNormals();return g})(),flags=many(flagG,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),160,false);
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.15:.33;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.07,bevelThickness:.04,bevelSize:.04,bevelSegments:2}).translate(0,0,-.035)})(),stars=many(starG,new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.6,roughness:.3}),90);

/* ---------- the school grounds ---------- */
const tree=(a,b,t='#8a5a34')=>join([part(rod(.16,.26,1.9,8),t,[0,.95,0]),part(blob,a,[0,2.6,0],[0,0,0],[1.25,1.1,1.2]),part(blob,b,[.65,2.2,.35],[1,0,0],[.75,.7,.75]),part(blob,b,[-.7,2.3,-.1],[0,1,0],[.72,.68,.72]),part(blob,a,[.1,3.3,.1],[0,2,1],[.75,.65,.75])]);
const pineG=join([part(rod(.14,.2,.9,8),'#7a5238',[0,.45,0]),...[[1.25,1.3,1.3],[1.0,1.2,2.15],[.7,1.1,2.95]].flatMap(([r,h,y])=>[part(rod(0,r,h,9),'#3d8a6a',[0,y,0]),part(rod(0,r*.72,h*.62,9),'#ffffff',[0,y+h*.22,0])])]);
const bushG=join([part(blob,'#5cab34',[0,.4,0],[0,0,0],[.75,.55,.6]),part(blob,'#76c94a',[.55,.3,.1],[1,0,0],[.5,.4,.5]),part(blob,'#69ba3f',[-.55,.32,.05],[0,1,0],[.5,.42,.5])]);
const flowerG=join([[-.4,.1,.5].map((x,i)=>[bar('#4c9a34',[x,0,i*.2-.2],[x,.42,i*.2-.2],.02,5),part(ball,['#ff6b9d','#ffffff','#ffd23a'][i],[x,.46,i*.2-.2],[0,0,0],[.12,.07,.12]),part(ball,'#ff9d1c',[x,.5,i*.2-.2],[0,0,0],[.05,.05,.05])])]);
const fenceG=join([bar('#b9c6d6',[-2,0,0],[-2,1.5,0],.05),bar('#b9c6d6',[2,0,0],[2,1.5,0],.05),bar('#b9c6d6',[-2,1.45,0],[2,1.45,0],.035),bar('#b9c6d6',[-2,.75,0],[2,.75,0],.025),bar('#b9c6d6',[-2,.12,0],[2,.12,0],.025),...Array.from({length:9},(_,i)=>bar('#cfd9e6',[-1.6+i*.4,.12,0],[-1.6+i*.4,1.45,0],.014,5))]);
const swingG=join([[-1,1].map(s=>[bar('#ff5d6c',[s*2,0,-.9],[s*1.8,2.8,0],.07),bar('#ff5d6c',[s*2,0,.9],[s*1.8,2.8,0],.07)]),bar('#ffd23a',[-1.9,2.8,0],[1.9,2.8,0],.07),...[-.9,.7].map((x,i)=>[bar('#8f9bb0',[x-.25,2.8,0],[x-.25,.72,i*.5-.2],.018,5),bar('#8f9bb0',[x+.25,2.8,0],[x+.25,.72,i*.5-.2],.018,5),box('#2f6fd6',x,.68,i*.5-.2,.6,.06,.28)])]);
const slideG=join([box('#ffd23a',-1,1.75,0,1.1,.1,1.1),...[-1,1].flatMap(a=>[-1,1].map(b=>bar('#2f9bd8',[-1+a*.5,0,b*.5],[-1+a*.5,3,b*.5],.06))),part(rod(0,1,.75,4),'#ff5d6c',[-1,3.35,0],[0,PI/4,0]),part(slab(2.7,.1,.8,.04,.02),'#36c0ff',[.62,.93,0],[0,0,-.68]),...[-1,1].map(s=>part(slab(2.7,.28,.08,.05,.02),'#2f9bd8',[.66,1.02,s*.4],[0,0,-.68])),box('#36c0ff',1.9,.1,0,.6,.08,.8),...[0,1,2,3].map(i=>bar('#e8ecf4',[-1.55,.35+i*.42,-.4],[-1.55,.35+i*.42,.4],.03))]);
const barsG=join([[-1.6,1.6].map(x=>[-.5,.5].map(z=>bar('#3fae6b',[x,0,z],[x,2.2,z],.06))),[-.5,.5].map(z=>bar('#3fae6b',[-1.6,2.2,z],[1.6,2.2,z],.05)),Array.from({length:8},(_,i)=>bar('#ffd23a',[-1.4+i*.4,2.2,-.5],[-1.4+i*.4,2.2,.5],.035))]);
const windowRow=(y,n,w,c)=>Array.from({length:n},(_,i)=>[box('#f8f4ea',(i-(n-1)/2)*w,y,2.02,1.25,1.35,.08),box(c,(i-(n-1)/2)*w,y,2.07,1.05,1.15,.05),box('#f8f4ea',(i-(n-1)/2)*w,y,2.11,.06,1.15,.03)]);
const schoolG=c=>join([box('#c9593f',0,2.9,0,20,5.8,4),box('#a8452f',0,.3,0,20.2,.6,4.2),box('#f4ead6',0,5.9,0,20.6,.35,4.6),windowRow(1.9,8,2.4,c).filter((_,i)=>i!==3&&i!==4),windowRow(4.3,8,2.4,c),box('#d9694c',0,3.7,.5,4.6,7.4,4.4),box('#f4ead6',0,7.45,.5,5,.3,4.8),part(plate([[-2.4,0],[2.4,0],[0,1.5]],4.4),'#f4ead6',[0,7.6,.5]),part(rod(.72,.72,.1,24),'#ffffff',[0,6.2,2.76],[PI/2,0,0]),box('#22242c',0,6.38,2.83,.07,.42,.03),box('#22242c',.13,6.2,2.83,.32,.07,.03),box('#2f6fd6',-.55,1.25,2.74,1,2.3,.08),box('#2f6fd6',.55,1.25,2.74,1,2.3,.08),box(c,-.55,1.6,2.79,.6,.9,.04),box(c,.55,1.6,2.79,.6,.9,.04),box('#e8dcc4',0,.12,3.3,4,.24,1.4),bar('#e8ecf4',[6,5.8,1],[6,9.6,1],.06),box('#ffd23a',6.75,9.1,1,1.4,.85,.04)]);
const benchesG=join([[0,1,2,3].map(i=>[box('#e8ecf4',0,.5+i*.5,-i*.75,6,.1,.6),box('#9fb0c4',0,.25+i*.25,-i*.75-.2,6,.5+i*.5,.06)]),...[-1,1].map(s=>bar('#9fb0c4',[s*2.9,0,-2.4],[s*2.9,2.7,-2.4],.05)),...Array.from({length:15},(_,i)=>{const r=i%4,x=-2.6+noise(i)*5.2,c=['#ff5d6c','#36c0ff','#ffd23a','#8b4bd8','#3fae6b'][i%5],y=.55+r*.5,z=-r*.75;return[part(rod(.17,.22,.5,8),c,[x,y+.25,z]),part(ball,['#e8b98f','#a87047','#7a4a2c','#f2cfa8'][i%4],[x,y+.66,z],[0,0,0],[.17,.18,.17]),part(ball,['#3a2418','#c98a3c','#1c1a20'][i%3],[x,y+.73,z-.03],[0,0,0],[.18,.15,.18])]})]);
const goalG=join([bar('#ffd23a',[0,0,0],[0,1.6,0],.1),bar('#ffd23a',[-1.7,1.6,0],[1.7,1.6,0],.09),bar('#ffd23a',[-1.7,1.6,0],[-1.7,5,0],.07),bar('#ffd23a',[1.7,1.6,0],[1.7,5,0],.07),part(rod(.24,.24,1.1),'#2f6fd6',[0,.6,0])]),lightG=join([bar('#9fb0c4',[0,0,0],[0,6.2,0],.1),box('#6b7a90',0,6.6,0,2,1,.2),...[0,1,2].flatMap(i=>[0,1].map(j=>part(ball,'#fffbe0',[-.6+i*.6,6.38+j*.45,.12],[0,0,0],[.2,.17,.08])))]);
const coneG=join([box('#ff7a2f',0,.03,0,.5,.06,.5),part(rod(.03,.2,.62),'#ff7a2f',[0,.36,0]),part(rod(.095,.135,.15),'#ffffff',[0,.4,0])]);
const snowmanG=join([part(ball,'#ffffff',[0,.6,0],[0,0,0],[.7,.65,.7]),part(ball,'#ffffff',[0,1.45,0],[0,0,0],[.5,.48,.5]),part(ball,'#ffffff',[0,2.1,0],[0,0,0],[.35,.35,.35]),part(rod(0,.07,.4,8),'#ff8a3c',[.0,2.1,.5],[PI/2,0,0]),...[-1,1].map(s=>part(ball,'#22242c',[s*.13,2.2,.31],[0,0,0],[.045,.045,.045])),...[0,1,2].map(i=>part(ball,'#22242c',[0,1.25+i*.18,.47],[0,0,0],[.045,.045,.045])),bar('#7a5238',[.4,1.5,0],[1.1,2,.1],.035,5),bar('#7a5238',[-.4,1.5,0],[-1.1,1.8,.1],.035,5),part(rod(.38,.38,.05,18),'#22304f',[0,2.38,0]),part(rod(.25,.25,.4,18),'#22304f',[0,2.58,0]),part(ring(.36,.09,18),'#e2474b',[0,1.82,0],[PI/2,0,0])]),driftG=join([part(blob,'#ffffff',[0,.1,0],[0,0,0],[1.4,.5,.9]),part(blob,'#eaf3fc',[1,.05,.2],[0,1,0],[.8,.35,.6])]),iglooG=join([part(new THREE.SphereGeometry(1.5,16,8,0,TAU,0,PI/2),'#f4faff',[0,0,0]),part(rod(.62,.62,1,16),'#dcebf8',[0,.15,1.5],[PI/2,0,0]),part(rod(.45,.45,.1,16),'#3a4a70',[0,.12,2.02],[PI/2,0,0]),...[.5,.95].map(y=>part(ring(Math.sqrt(2.25-y*y),.02,30),'#bcd3e8',[0,y,0],[PI/2,0,0]))]);
const stripes=(n,r,h,a,b)=>Array.from({length:n},(_,i)=>part(new THREE.CylinderGeometry(0,r,h,2,1,true,i/n*TAU,TAU/n),i%2?a:b,[0,h/2,0]));
const tentG=join([part(new THREE.CylinderGeometry(1.9,1.9,1.9,20,1,true),'#fff4dc',[0,.95,0]),...Array.from({length:10},(_,i)=>part(new THREE.CylinderGeometry(1.92,1.92,1.9,2,1,true,i/10*TAU,TAU/20),'#ff4d7a',[0,.95,0])),...stripes(16,2.35,1.5,'#ff4d7a','#fff4dc').map(g=>g.translate(0,1.85,0)),part(ball,'#ffc400',[0,3.45,0],[0,0,0],[.16,.16,.16])]),stallG=join([box('#8b4bd8',0,.5,.6,2.6,1,.12),box('#b98348',0,1.03,.6,2.8,.08,.5),...[-1,1].map(s=>bar('#fff4dc',[s*1.25,0,.7],[s*1.25,2.4,.7],.06)),box('#6b3cae',0,1.2,-.6,2.6,2.4,.1),...Array.from({length:6},(_,i)=>part(cube,i%2?'#ffd23a':'#ffffff',[-1.17+i*.47,2.45,.25],[.35,0,0],[.47,.07,1.9])),...[0,1,2,3].map(i=>part(ball,['#ff5d6c','#36c0ff','#ffd23a','#7cf06a'][i],[-.8+i*.55,1.2,.6],[0,0,0],[.15,.15,.15]))]);
const bulbs=join([bar('#5d6a86',[-3,0,0],[-3,3.6,0],.06),...Array.from({length:13},(_,i)=>{const t=i/12;return part(ball,'#fff2a8',[-3+t*6,3.55-Math.sin(t*PI)*.75,0],[0,0,0],[.11,.13,.11])})]),wireG=join([...Array.from({length:12},(_,i)=>{const f=t=>[-3+t*6,3.62-Math.sin(t*PI)*.75,0];return bar('#2a2f50',f(i/12),f((i+1)/12),.018,4)})]),balloonG=join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.34,.42,.34]),part(rod(0,.07,.1,8),'#ffffff',[0,-.45,0]),bar('#e8ecf4',[0,-.5,0],[0,-2.2,0],.01,4)]);
const wheelG=(()=>{const o=[part(ring(4.4,.1,44),'#ff4d7a'),part(ring(4.4,.1,44),'#ff4d7a',[0,0,.9]),part(ring(2.6,.05,30),'#ffd23a'),part(rod(.35,.35,1.4,16),'#ffffff',[0,0,.45],[PI/2,0,0])];for(let i=0;i<10;i++){const a=i/10*TAU;o.push(bar('#ffe9a0',[0,0,0],[Math.cos(a)*4.4,Math.sin(a)*4.4,0],.045,6),bar('#ffe9a0',[0,0,.9],[Math.cos(a)*4.4,Math.sin(a)*4.4,.9],.045,6),part(ball,'#fff6c0',[Math.cos(a+.31)*4.4,Math.sin(a+.31)*4.4,1],[0,0,0],[.13,.13,.13]))}return join(o)})(),wheelStand=join([[-1,1].map(s=>[bar('#8b4bd8',[s*2.6,0,-.4],[0,5.4,-.4],.13),bar('#8b4bd8',[s*2.6,0,1.3],[0,5.4,1.3],.13)])]),cabG=join([part(rod(.42,.3,.5,12),'#ffffff',[0,-.65,0]),part(rod(0,.5,.3,12),'#ffd23a',[0,.05,0]),bar('#ffffff',[-.35,-.4,0],[-.35,-.05,0],.03,5),bar('#ffffff',[.35,-.4,0],[.35,-.05,0],.03,5)]);
// kind: [shape, how many at most, material]
const DECOR={tree:[tree('#5cb338','#7fd04f'),46],gold:[tree('#e8a22c','#f6c744'),40],pine:[pineG,46],night:[tree('#2f7a5c','#3f9470','#5a4238'),40],bush:[bushG,60],flower:[flowerG,60],fence:[fenceG,44],swing:[swingG,6],slide:[slideG,6],bars:[barsG,6],school:[schoolG('#a9dcff'),3],nschool:[schoolG('#ffdf7a'),3],benches:[benchesG,8],goal:[goalG,8],light:[lightG,8],cone:[coneG,30],snowman:[snowmanG,10],drift:[driftG,40],igloo:[iglooG,6],tent:[tentG,14],stall:[stallG,12],bulbs:[bulbs,24,glow],wire:[wireG,24],balloon:[balloonG,40],wheel:[wheelG,3,shiny],stand:[wheelStand,3],cab:[cabG,30,shiny]};
const decor={};for(const k in DECOR)decor[k]=many(DECOR[k][0],DECOR[k][2]||solid,DECOR[k][1],k!=='wire');
const CANDY=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#c98bff','#ff9d3c'].map(c=>new THREE.Color(c));
const SCENE={play:[['tree',5,-6,-26,.9,1.6],['bush',4,-3.4,-9,.7,1.2],['flower',6,-2.6,-8,.8,1.3],['swing',.5,-7,-11],['slide',.5,-7,-11],['bars',.4,-7,-10],['fence',0],['school',.16,-34,-38]],
  sport:[['gold',4,-8,-28,.9,1.6],['bush',3,-3.4,-9,.7,1.1],['cone',3,-2.7,-4,1,1.2],['benches',.75,-8,-11],['goal',.6,-8,-16],['light',.6,-10,-18],['fence',0],['school',.14,-36,-40]],
  snow:[['pine',7,-4.5,-28,.8,1.7],['drift',4,-3.2,-9,.6,1.2],['snowman',.9,-3.8,-8,.8,1.05],['igloo',.5,-7,-11],['fence',0],['school',.14,-36,-40]],
  fair:[['night',3,-11,-28,.9,1.6],['tent',1.3,-7,-14,1,1.3],['stall',1.1,-5.5,-7],['balloon',3,-4,-12,.9,1.2],['bulbs',0],['wheel',.35,-17,-21,1,1.1],['nschool',.16,-36,-40]]};
function furnish(p){const[a,,c]=ends(p),L=c-a,st=SCENE[keyOf(p.zone)],o=[];const add=(k,x,z,s,ry=0,t=0)=>o.push({k,x,z,s,ry,t,y:landY(p,x,z)});
  for(const[k,per,z0,z1,s0=1,s1=1]of st){if(k==='fence'||k==='bulbs'){const z=k==='fence'?-5.6:-3.6,w=k==='fence'?4:6;for(let x=Math.ceil(a/w)*w;x<c;x+=w){if(k==='bulbs'){add('bulbs',x,z,1);o.push({k:'wire',x,z,s:1,ry:0,t:0,y:o[o.length-1].y})}else if(noise(x)>.12)add('fence',x,z,1)}continue}
    if(k==='school'||k==='nschool'||k==='wheel'){const w=k==='wheel'?62:118;for(let i=Math.ceil(a/w);i*w<c;i++){const x=i*w+(k==='wheel'?25:0);if(x<c)add(k,x,mix(z0,z1,noise(i)),mix(s0,s1,noise(i+2)),(noise(i+3)-.5)*.5,i)}continue}
    const n=per*L/20,m=Math.floor(n)+(noise(p.id*3.7+k.length*9+k.charCodeAt(0))<n%1?1:0);for(let i=0;i<m;i++){const q=p.id*31+i*7+k.charCodeAt(1),x=a+(i+noise(q))/m*L,z=mix(z0,z1,noise(q+1));add(k,x,z,mix(s0,s1,noise(q+2)),['school','nschool','goal','stall','igloo','snowman','wheel','light'].includes(k)?(noise(q+3)-.5)*.5:k==='benches'?0:['swing','slide','bars'].includes(k)?(noise(q+3)-.5)*.9:noise(q+3)*TAU,q)}}
  // nothing stands inside anything else
  const wide={school:11,nschool:11,wheel:5,tent:2.6,stall:1.8,benches:3.4,swing:2.4,slide:2.4,bars:2,igloo:2,goal:1.8,tree:1.1,gold:1.1,pine:1.2,night:1.1},r=e=>(wide[e.k]||.4)*e.s;o.sort((x,y)=>r(y)-r(x));const kept=[];for(const e of o){if(e.k==='fence'||e.k==='bulbs'||e.k==='wire'||kept.every(f=>f.k==='fence'||f.k==='bulbs'||f.k==='wire'||Math.hypot(f.x-e.x,(f.z-e.z)*1.3)>r(e)+r(f)))kept.push(e)}
  return kept.filter(e=>e.k==='fence'||!['swing','slide','bars','tree','gold','benches','igloo','pine'].includes(e.k)||e.z-r(e)*.6<-6.2&&e.z+r(e)*.6<-5.9||e.z>-5.2&&e.k==='pine'&&e.z+r(e)<-1.9)}

/* ---------- one stretch of the course ---------- */
const views=new Map(),shade=new THREE.Color();
function buildPiece(p){const g=new THREE.Group(),key=keyOf(p.zone),st=STYLE[key],l=p.land,[ax,,cx]=ends(p);
  const top=new Mesher(),cut=new Mesher(),land=new Mesher(),nr=i=>{const s=k=>{const dx=l[k+1][0]-l[k][0],dy=l[k+1][1]-l[k][1],q=Math.hypot(dx,dy)||1;return[-dy/q,dx/q]},ok=k=>k>=0&&k<l.length-1&&l[k+1][0]-l[k][0]>.06;const A=ok(i-1)?s(i-1):null,B=ok(i)?s(i):null;if(!A||!B)return A||B||[0,1];const x=A[0]+B[0],y=A[1]+B[1],q=Math.hypot(x,y);return[x/q,y/q]};
  for(let i=1;i<l.length;i++){const[x1,y1]=l[i-1],[x2,y2]=l[i];if(x2-x1<.001&&Math.abs(y2-y1)<.001||inPit(p,(x1+x2)/2)||p.pits.some(q=>q.k!=='none'&&Math.abs(x1-q.x)<.01&&Math.abs(x2-q.x-q.w)<.01))continue;
    // a cliff shows the soil on its side
    if(x2-x1<.06){const s=y2<y1?1:-1,v=[[y2,WIDE,Math.abs(y1-y2)],[y2,-WIDE,Math.abs(y1-y2)],[y1,-WIDE,0],[y1,WIDE,0]].map(([y,z,d])=>cut.v(x2,y,z,s,0,0,z/11,1-d/DEEP,.85));if(s>0)cut.q(...v);else cut.q(v[1],v[0],v[3],v[2]);continue}
    const[a,b]=nr(i-1),[c,d]=nr(i);
    top.q(top.v(x1,y1,WIDE,a,b,0,x1/8,0),top.v(x2,y2,WIDE,c,d,0,x2/8,0),top.v(x2,y2,-WIDE,c,d,0,x2/8,1),top.v(x1,y1,-WIDE,a,b,0,x1/8,1));
    if(x2-x1>.01)cut.q(cut.v(x1,y1-DEEP,WIDE,0,0,1,x1/11,0),cut.v(x2,y2-DEEP,WIDE,0,0,1,x2/11,0),cut.v(x2,y2,WIDE,0,0,1,x2/11,1),cut.v(x1,y1,WIDE,0,0,1,x1/11,1))}
  // pits: the walls, the back and what waits at the bottom
  for(const q of p.pits){if(q.k==='none')continue;const x=q.x,X=q.x+q.w,yA=onLand(p,x-.01),yB=Math.max(onLand(p,X+.01),-1e9),d=.55;for(const[wx,wy,s]of[[x,yA,1],[X,yB,-1]]){const v=[[wx,wy-DEEP,WIDE],[wx,wy-DEEP,-WIDE],[wx,wy,-WIDE],[wx,wy,WIDE]].map(([a,b,c],i)=>cut.v(a,b,c,s,0,0,c/11,i<2?0:1,d));if(s>0)cut.q(...v);else cut.q(v[1],v[0],v[3],v[2])}
    cut.q(cut.v(x,yA-DEEP,-WIDE,0,0,1,x/11,0,d),cut.v(X,yB-DEEP,-WIDE,0,0,1,X/11,0,d),cut.v(X,yB,-WIDE,0,0,1,X/11,1,d),cut.v(x,yA,-WIDE,0,0,1,x/11,1,d))}
  g.add(top.mesh(STRIP[key]),cut.mesh(CUT[key]));
  const xs=[];{let x=ax;const n=Math.max(1,Math.ceil((cx-ax)/1.1));for(let i=0;i<=n;i++)xs.push(mix(ax,cx,i/n));for(const q of l)xs.push(q[0]);xs.sort((a,b)=>a-b)}const X=xs.filter((x,i)=>!i||x-xs[i-1]>.04);if(X[X.length-1]<cx)X[X.length-1]=cx;
  let was=null;for(const x of X){const row=ROWS.map((z,j)=>{const y=landY(p,x,z),e=.3,dx=j?(landY(p,clamp(x+e,ax,cx),z)-landY(p,clamp(x-e,ax,cx),z))/(clamp(x+e,ax,cx)-clamp(x-e,ax,cx)):0,q=Math.hypot(dx,1);shade.copy(st.grass[0]).lerp(st.grass[1],clamp(.5+roll(x*2.3,z*3)*.6)).lerp(st.far[0],clamp((-z-16)/40));return land.v(x,y,z,-dx/q,1/q,.08,x/3.2,z/3.2,shade)});if(was)for(let j=1;j<ROWS.length;j++)land.q(was[j-1],row[j-1],row[j],was[j]);was=row}
  g.add(land.mesh(landM));
  // ramps, loops and glowing pads are ribbons along the lines the wheels touch
  let run=[];const flush=()=>{if(run.length){g.add(ribbon(run,1.25,rulerM,{thick:.13,u:1/4.5}))}run=[]};for(const s of p.lines){if(s.k==='ramp'&&(!run.length||Math.abs(run[run.length-1].x2-s.x1)<.01))run.push(s);else{flush();if(s.k==='ramp')run.push(s)}}flush();
  for(const q of p.props){if(q.k==='loop'){const s=p.lines.filter(s=>s.loop===q.L);g.add(ribbon(s,.62,loopM,{z:t=>1.05-2.1*t,thick:.16,u:.5}));const c=solid,R=q.L.R,o=[];for(const[a,z]of[[.12,.8],[-.12,-.8]].concat([[.5,.55],[-.5,-.55]])){const x=q.L.x+Math.sin(a*PI)*(R+.15),y=q.L.y-Math.cos(a*PI)*(R+.15);if(Math.abs(a)===.5)o.push(bar('#e8ecf4',[q.L.x+Math.sign(a)*(R+1.6),q.L.y-R,z*1.0],[x,y,z],.09))}o.push(bar('#e8ecf4',[q.L.x+R+1.6,q.L.y-R,-1.2],[q.L.x+.5,q.L.y+R+.12,-.1],.09),bar('#e8ecf4',[q.L.x-R-1.6,q.L.y-R,1.2],[q.L.x-.5,q.L.y+R+.12,.1],.09));const m=new THREE.Mesh(join(o),c);m.castShadow=true;g.add(m)}
    else if(q.k==='boost'){const m=new THREE.Mesh(new THREE.PlaneGeometry(q.w,2.1),boostM);m.rotation.x=-PI/2;m.position.set(q.x+q.w/2,q.y+.025,0);g.add(m)}
    else if(q.k==='arch'){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),checkM);m.position.set(q.c.x,q.c.y+.03,0);m.rotation.set(-PI/2,0,PI/2);m.scale.set(2.5,.55,1);g.add(m);const b=new THREE.Group(),f=new THREE.BoxGeometry(.24,1.05,4.1),mat=q.c.fresh?zoneM[q.c.zone%4]:nextM,mm=new THREE.Mesh(f,[mat,mat,solidW,solidW,solidW,solidW]);b.position.set(q.c.x,q.c.y+4.1,0);mm.castShadow=true;b.add(mm);const face=new THREE.Mesh(new THREE.PlaneGeometry(3.5,.9),mat);face.position.set(-.0,1.15,0);face.rotation.y=-.35;const back=new THREE.Mesh(new THREE.BoxGeometry(3.7,1.06,.12),solidW);back.position.copy(face.position).add(V(.03,0,-.08));back.rotation.y=-.35;b.add(face,back);g.add(b)}
    else if(q.k==='startsign'){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),startM);m.position.set(q.x+1,q.y+2.6,-2.9);const n=new THREE.Mesh(join([box('#ffffff',0,0,-.07,3.6,1.02,.1),bar('#ff5d6c',[-1.4,-2.7,-.12],[-1.4,.4,-.12],.07),bar('#ff5d6c',[1.4,-2.7,-.12],[1.4,.4,-.12],.07)]),shiny);startSign=[m,n];n.position.copy(m.position);n.castShadow=true;g.add(m,n)}}
  const legsAt=[];for(const q of p.props)if(q.k==='ramp')for(let i=0;i<4;i++){const t=(i+.6)/4,x=q.x+q.w*t,s=p.lines.find(s=>s.k==='ramp'&&s.x1<=x&&s.x2>=x);if(!s)continue;const y=mix(s.y1,s.y2,(x-s.x1)/(s.x2-s.x1))-.12,base=q.down&&q.y!==undefined?Math.min(onLand(p,x),y):onLand(p,x);if(y-base>.18&&!inPit(p,x))legsAt.push([x,y,y-base])}
  const pins=[];for(const q of p.pits)if(q.k==='pencils')for(let x=q.x+.35;x<q.x+q.w-.2;x+=.46)for(const z of[1.1,.35,-.4,-1.15])if(noise(x*9+z)>.12)pins.push([x+(noise(x*5+z)-.5)*.2,Math.min(q.y,q.y2)-5+noise(x+z*3)*.8,z+(noise(x*7+z)-.5)*.2,noise(x*3+z*7),(noise(x*2+z)-.5)*.16]);
  scene.add(g);return{g,p,decor:furnish(p),legsAt,pins}}
let startSign=[];const solidW=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.6}),startM=sign(512,128,'#2f6fd6','#fff','START',92);
function dropPiece(v){scene.remove(v.g);v.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});views.delete(v.p)}

/* ---------- far away: sky, clouds and hills ---------- */
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:'uniform vec3 a,b;uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(d);vec3 c=mix(a,b,smoothstep(-.02,.42,q.y));vec3 g=floor(q*90.),f=fract(q*90.)-.5;c+=n*step(.986,h(g))*smoothstep(.28,.05,length(f))*smoothstep(.02,.2,q.y);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const cloudG=join([[0,0,0,1],[1.1,-.15,.2,.72],[-1.1,-.2,-.1,.78],[.45,.35,-.3,.7],[-.5,.3,.35,.62]].map(([x,y,z,r])=>part(ball,'#ffffff',[x,y,z],[0,0,0],[r,r*.7,r]))),clouds=many(cloudG,new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa8d0',emissiveIntensity:.5,fog:false}),16,false,false);
const hills=many(new THREE.SphereGeometry(1,28,10,0,TAU,0,PI/2),new THREE.MeshLambertMaterial({color:'#ffffff'}),26,false,false);
function outside(cx,cy,t,s){for(let i=0;i<13;i++){const W=208,x=cx-W/2+(((noise(i)*W+i*16+t*.4-cx*.92)%W)+W)%W;clouds.put(x,cy+17+noise(i+9)*17,-72-noise(i+4)*16,0,i,0,3.4+noise(i+2)*3.4,2+noise(i+5)*1.3,2.6)}
  for(let i=0;i<24;i++){const near=i%2,W=near?190:230,x=cx-W/2+((i*(W/12)+noise(i)*9-cx*(near?.72:.85))%W+W)%W;hills.put(x,cy-15,near?-68:-84,0,0,0,15+noise(i+3)*10,(near?18:24)+noise(i+7)*(near?6:9),8,s.far[near?0:1])}}

/* ---------- bits that fly: soft puffs, scraps ---------- */
const PUFFS=200,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,vx=0,vy=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz:J(1),c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),130,false,false);
const scrap=(x,y,z,c,v=5,size=.22,l=1.1,vx=0)=>{if(scraps.length<130)scraps.push({x,y,z,vx:vx+J(v*2),vy:1+Math.random()*v,vz:J(v),c:new THREE.Color(c),k:size*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};

/* ---------- the bike ---------- */
const bike=new THREE.Group(),SHELL='#e8313f',METAL='#c4ccd8',DARK='#23252e';scene.add(bike);
const tireG=(()=>{const o=[part(ring(.235,.095,30),DARK),part(ring(.155,.026,28),'#f2f4f8'),part(rod(.055,.055,.2,12),SHELL,[0,0,0],[PI/2,0,0])];for(let i=0;i<20;i++){const a=i/20*TAU;for(const z of[-.045,.045])o.push(part(cube,'#33363f',[Math.cos(a+(z>0?.12:0))*.318,Math.sin(a+(z>0?.12:0))*.318,z],[0,0,a+(z>0?.12:0)],[.036,.05,.07]))}for(let i=0;i<9;i++){const a=i/9*TAU;o.push(bar(METAL,[0,0,(i%2-.5)*.08],[Math.cos(a)*.155,Math.sin(a)*.155,0],.008,5))}return join(o)})();
const wheels=[0,1].map(()=>{const m=new THREE.Mesh(tireG,shiny);m.castShadow=true;bike.add(m);return m});
const chassis=new THREE.Mesh(join([
  // frame, engine and exhaust
  bar(METAL,[.4,.24,0],[-.12,-.2,.09],.032),bar(METAL,[.4,.24,0],[-.12,-.2,-.09],.032),bar(METAL,[.38,.34,0],[-.3,.16,0],.035),part(slab(.34,.27,.24,.05,.03),'#3a3e4a',[.05,-.1,0]),part(rod(.1,.1,.27,16),METAL,[.0,-.14,0],[PI/2,0,0]),...[0,1,2,3].map(i=>part(slab(.2,.028,.2,.01,.008),'#8f98a8',[.13,.06+i*.045,0],[0,0,-.25])),
  bar('#d9dfe8',[.2,.02,.1],[.06,-.24,.09],.035),bar('#d9dfe8',[.06,-.24,.09],[-.2,-.13,.1],.035),bar('#d9dfe8',[-.2,-.13,.1],[-.36,-.05,.17],.035),bar('#eef1f6',[-.34,-.05,.17],[-.72,.12,.17],.062,12),bar(DARK,[-.71,.115,.17],[-.75,.13,.17],.045,12),
  // pegs
  bar(METAL,[-.03,-.14,-.3],[-.03,-.14,.3],.024),...[-1,1].map(s=>box(DARK,-.03,-.13,s*.25,.1,.03,.15)),
  // tank, side panels, seat
  part(plate([[.42,.3],[.4,.12],[.18,-.02],[-.06,.08],[-.1,.27],[.12,.38]],.2,.05),SHELL),...[-1,1].map(s=>part(plate([[.47,.3],[.42,.02],[.24,-.1],[.1,.12],[.2,.3]],.03,.01),'#ffffff',[0,0,s*.135],[0,s*.12,0])),...[-1,1].map(s=>part(plate([[-.16,.2],[-.2,.0],[-.42,.02],[-.6,.2]],.03,.01),'#ffffff',[0,0,s*.12])),
  part(slab(.62,.1,.23,.05,.03),'#2b2f3b',[-.3,.25,0],[0,0,-.06]),
  // back fender and tail light
  part(plate([[-.5,.24],[-.96,.34],[-.99,.3],[-.55,.17]],.2,.02),SHELL),box('#ff8a8a',-.95,.29,0,.05,.05,.14)]),shiny);chassis.castShadow=true;bike.add(chassis);
// what turns with the fork: legs, front fender, number plate, handlebar
const FORK=[.38,.4],fork=new THREE.Group();fork.position.set(...FORK,0);bike.add(fork);const front=new THREE.Mesh(join([[-1,1].map(s=>bar('#f0b429',[0,.02,s*.115],[.17,-.42,s*.115],.03)),box(DARK,.0,.02,0,.1,.05,.29),box(DARK,.04,-.1,0,.1,.05,.29),part(plate([[-.18,-.2],[.22,-.24],[.52,-.33],[.2,-.29],[-.12,-.26]],.17,.02),SHELL),part(slab(.2,.24,.04,.05,.015),'#ffffff',[.115,-.0,0],[0,PI/2,0]),
  bar(METAL,[0,.03,-.05],[-.16,.12,-.12],.022),bar(METAL,[0,.03,.05],[-.16,.12,.12],.022),bar(METAL,[-.16,.12,-.12],[-.16,.12,.12],.022),...[-1,1].flatMap(s=>[bar(METAL,[-.16,.12,s*.12],[-.24,.145,s*.24],.022),bar(DARK,[-.225,.14,s*.19],[-.26,.15,s*.36],.034,10)])]),shiny);front.castShadow=true;fork.add(front);
const plateT=texture(canvas(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#23252e';x.font='92px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('7',w/2,h/2+6)}));{const m=new THREE.Mesh(new THREE.PlaneGeometry(.17,.2),new THREE.MeshStandardMaterial({map:plateT}));m.position.set(.142,0,0);m.rotation.y=PI/2;fork.add(m)}
const lower=[-1,1].map(s=>{const m=new THREE.Mesh(rod(.024,.024,1,10),shinyMetal());m.castShadow=true;bike.add(m);return{m,s}}),arms=[-1,1].map(s=>{const m=new THREE.Mesh(cube,shinyMetal());m.castShadow=true;bike.add(m);return{m,s}});
function shinyMetal(){return shinyMetal.m??=new THREE.MeshStandardMaterial({color:METAL,roughness:.3,metalness:.4})}
const span=(m,a,b,w)=>{const d=S3.copy(b).sub(a),L=d.length();m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(P3.set(0,1,0),d.divideScalar(L));m.scale.set(w?w:1,L,w?w*.7:1)};
const flameG=part(new THREE.ConeGeometry(.12,1,12).translate(0,.5,0),'#ffffff'),flameM=new THREE.MeshBasicMaterial({color:'#5fe4ff',transparent:true,opacity:.85,depthWrite:false}),flame=new THREE.Mesh(flameG,flameM);flame.position.set(-.76,.13,.17);flame.rotation.z=PI/2-.28;bike.add(flame);const core=new THREE.Mesh(flameG,new THREE.MeshBasicMaterial({color:'#ffffff'}));core.scale.set(.5,.6,.5);flame.add(core);

/* ---------- the student ---------- */
const HEAD0=[0,.755,-.02],HR=[.148,.152,.156],HC=[0,.897,-.011];
// a helmet: a shell with an opening for the face, a peak and a chin bar. Lies over any hair, which is pressed flat under it
function helmet(){const g=new THREE.SphereGeometry(1,40,28),P=g.attributes.position,ix=g.index.array,keep=[];const open=(x,y,z)=>z>.42&&y<.22&&y>-.95||y<-.72;for(let i=0;i<ix.length;i+=3){let n=0;for(let k=0;k<3;k++){const j=ix[i+k];if(open(P.getX(j),P.getY(j),P.getZ(j)))n++}if(n<3)keep.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(keep);const o=[part(g,SHELL,HC,[0,0,0],HR)];
  const inner=new THREE.SphereGeometry(1,40,28);inner.setIndex([...keep].reverse());o.push(part(inner,'#2b2f3b',HC,[0,0,0],HR.map(r=>r*.965)));
  // white stripe over the top, the rim round the face, peak and chin bar
  const S=new THREE.SphereGeometry(1.012,8,24,PI/2-.16,.32,0,PI*.62);S.rotateY(PI/2);o.push(part(S,'#ffffff',HC,[0,PI,0],HR));
  const rim=[];for(let i=0;i<=24;i++){const t=i/24,a=mix(-1.15,1.15,t);rim.push(V(HC[0]+Math.sin(a)*HR[0]*1.0,HC[1]+.03,HC[2]+Math.cos(a)*HR[2]*1.0))}o.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim),36,.0085,7),DARK));
  o.push(part(plate([[-.105,0],[.105,0],[.085,.1],[.04,.125],[-.04,.125],[-.085,.1]],.012,.004),SHELL,[0,.951,.118],[PI/2-.32,0,0]));
  const chin=[];for(let i=0;i<=20;i++){const a=mix(-1.45,1.45,i/20);chin.push(V(Math.sin(a)*.139,0,Math.cos(a)*.15-.012))}for(const[y,h,c]of[[.8,2,SHELL],[.8,.7,'#ffffff']])o.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chin),32,c===SHELL?.0145:.016,8),c,[0,y,0],[0,0,0],[1,h,1]));
  return join(o)}
let me=null;const seat=new THREE.Group();bike.add(seat);
async function student(l){const st=await makeStudent();l={...(l||LOOK)};await st.set({...l,hat:{m:'beanie',c:{main:DARK,trim:DARK}},extra:null},breath);st.root.scale.setScalar(SIZE);st.root.rotation.y=PI/2;seat.add(st.root);st.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&/beanie|^hat/.test(o.material.name+o.name))o.visible=false});
  const h=new THREE.Mesh(helmet(),paint({roughness:.28}));h.castShadow=true;h.position.set(-HEAD0[0],-HEAD0[1],-HEAD0[2]);st.bones.Head.add(h);me={st,P:K.newPose(),A:K.newPose(),helmet:h,lean:0,crouch:0,stand:0,out:null,wave:0,bz:0}}
/* Riding. The body is posed first, then the arms and legs are bent so that hands and shoes stay on the grips and pegs.
   All places are in the bike's own space: x forward, y up, z toward the camera */
const HIP=[-.3,.435],GRIP=[.085,.6,.27],PEG=[-.03,-.018,.25],LU=.1125,LF=.0999,sh=V(),to=V(),el=V(),pole=V();
const toFig=(x,y,z,o)=>[-z/SIZE,(y-o.y)/SIZE,(x-o.x)/SIZE],root0=V();
function reach(name,at){me.st.bones[name].getWorldPosition(sh);me.st.root.worldToLocal(sh);to.fromArray(at).sub(sh);const want=to.length(),n=Math.min(want,(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+n*n)/(2*n),h=Math.sqrt(Math.max(0,LU*LU-x*x));pole.set(name[0]==='L'?1:-1,.25,-.5);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);return{o:{u:el.toArray(),f:to.clone().multiplyScalar(n).sub(el).toArray()},far:Math.max(0,want-n),d:to.clone()}}
function ridePose(t){const p=me,l=p.lean,c=p.crouch,s=p.stand,rt=p.st.root;root0.set(HIP[0]-.012*SIZE*0-l*-.07-s*.02,HIP[1]-c*.05+s*.085,0);
  // where the figure's own origin is, so that its hips are at root0
  rt.position.set(root0.x+.012*SIZE,root0.y-.43*SIZE,0);const o=rt.position,[,py,pz]=toFig(PEG[0],PEG[1],0,o),px=PEG[2]/SIZE,chest=33+l*13+c*9-s*3,leg=e=>({at:[e*px,py,pz],knee:[e*.55,.35,1],pitch:-4,out:6});
  const q={hip:[0,0,0],hips:[10+l*7+c*4,0,0],chest:[chest,0,0],head:[chest*.16-l*3,0,0],armL:{u:[.4,-.4,.8],f:[0,0,1]},armR:{u:[-.4,-.4,.8],f:[0,0,1]},legL:leg(1),legR:leg(-1)};
  K.put(K.build(p.P,q),p.st.bones);rt.updateMatrixWorld(true);const gl=toFig(GRIP[0],GRIP[1],-GRIP[2],o),gr=toFig(GRIP[0],GRIP[1],GRIP[2],o);
  // out of reach: the whole body comes forward a little
  let a=reach('LeftArm',gl);if(a.far>.001){q.hip=[0,a.d.y*a.far*1.1,a.d.z*a.far*1.1];K.put(K.build(p.P,q),p.st.bones);rt.updateMatrixWorld(true);a=reach('LeftArm',gl)}
  q.armL=a.o;q.armR=reach('RightArm',gr).o;p.far=a.far;K.put(K.build(p.P,q),p.st.bones)}
const loose=t=>({hip:[0,0,0],hips:[-6,0,Math.sin(t*7)*6],chest:[-12,Math.sin(t*8)*10,0],head:[8,0,0],armL:{u:[.8,.5+Math.sin(t*13)*.3,Math.cos(t*13)*.4],f:[.5,.8,Math.cos(t*13)*.4]},armR:{u:[-.8,.5-Math.sin(t*13)*.3,-Math.cos(t*13)*.4],f:[-.5,.8,-Math.cos(t*13)*.4]},legL:{at:[.12,.13+Math.sin(t*11)*.05,.12*Math.sin(t*11)],pitch:30},legR:{at:[-.12,.13-Math.sin(t*11)*.05,-.12*Math.sin(t*11)],pitch:30}});
const FLAT={hip:[0,0,0],hips:[0,0,0],chest:[4,0,0],head:[10,14,0],armL:{u:[.9,-.3,.05],f:[.7,.5,.1]},armR:{u:[-.9,-.2,.05],f:[-.6,-.7,.1]},legL:{at:[.16,.07,.02],pitch:20},legR:{at:[-.14,.08,.05],pitch:14,knee:[-.6,0,1]}};
// after a crash the student flies off, tumbles and sits on the ground. Never below it
const flung=new THREE.Group();scene.add(flung);
function fling(G){const b=G.b;me.out={x:b.x,y:b.y+.45,vx:b.vx*.55+1.2,vy:Math.max(3.6,b.vy*.3+4),a:b.a,w:-5.5-Math.random()*3,t:0,rest:0,z:me.bz};flung.add(me.st.root);me.st.root.position.set(0,-.55*SIZE,0)}
function comeBack(){if(!me.out)return;me.out=null;seat.add(me.st.root);me.st.root.rotation.y=PI/2}
const BODY=[['Head',.21,[0,.13,.01]],['Spine02',.13],['Hips',.13],['LeftHand',.06],['RightHand',.06],['LeftFoot',.07],['RightFoot',.07],['LeftToeBase',.05],['RightToeBase',.05],['LeftLeg',.07],['RightLeg',.07],['LeftForeArm',.05],['RightForeArm',.05]];
// how deep the deepest part of the body is in the ground below it, slopes and steps included
const sunk=G=>{let m=-1e9;flung.updateMatrixWorld(true);for(const[n,r,o]of BODY){const b=me.st.bones[n];o?b.localToWorld(sh.fromArray(o)):b.getWorldPosition(sh);m=Math.max(m,top(G,sh.x,sh.y+.7)-sh.y+r)}return m};
function flyOff(G,dt,t){const o=me.out;o.t+=dt;o.vy-=16*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.w*dt;o.z+=(.35-o.z)*dt*2;const pit=G.pieces.find(p=>p.x0<=o.x&&o.x<(p.x1??1e9)),hole=pit&&inPit(pit,o.x);
  const P=K.build(me.P,loose(o.t));if(o.rest>0)K.blend(P,K.build(me.A,FLAT),ease(o.rest*4));K.put(P,me.st.bones);flung.position.set(o.x,o.y,o.z);flung.rotation.z=o.a;const up=hole?0:sunk(G);if(up>0){const y=top(G,o.x,o.y+1);o.y+=up;flung.position.y+=up;if(o.vy<-2.5&&o.rest===0&&o.t<.8){o.vy*=-.32;o.vx*=.6;o.w*=.6;for(let i=0;i<5;i++)puff(o.x+J(1),y+.1,J(1),'#fff',.7,.4,J(2),.6,.5)}else{o.vy=Math.max(0,o.vy);o.vx*=Math.exp(-dt*5);o.rest+=dt;const flat=Math.round((o.a-PI/2)/TAU)*TAU+PI/2;o.w=0;o.a+=(flat-o.a)*(1-Math.exp(-dt*9))}}}
// the highest thing to lie on there
function top(G,x,from=1e9){let y=-1e9;for(const p of G.pieces){if(p.x0>x+1||(p.x1??1e9)<x-1)continue;for(const s of p.lines){if(s.off||s.loop||s.k==='wall'||Math.min(s.x1,s.x2)>x||Math.max(s.x1,s.x2)<x)continue;const q=s.x2===s.x1?Math.max(s.y1,s.y2):mix(s.y1,s.y2,(x-s.x1)/(s.x2-s.x1));if(q<from)y=Math.max(y,q)}}return y}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,motor=null,muted=false;try{muted=localStorage.riderMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.42;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n;
  // the motor: two soft tones that rise with speed
  const g=AC.createGain(),f=AC.createBiquadFilter(),a=AC.createOscillator(),b=AC.createOscillator();g.gain.value=0;f.type='lowpass';f.frequency.value=500;a.type='sawtooth';b.type='square';a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();motor={g,f,a,b}}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const SOUND={land:()=>{tone(120,55,.12,.26);hiss(420,150,.12,.2)},thud:()=>{tone(90,40,.2,.34);hiss(300,110,.18,.26)},tramp:()=>{tone(140,620,.34,.3,'triangle');tone(280,1000,.26,.08)},boost:()=>{hiss(500,2600,.45,.26,.8);tone(200,760,.4,.12,'sawtooth')},turbo:()=>hiss(900,2400,.3,.16,.7),star:()=>tone(1180,1560,.09,.06),helmet:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),
  trick:()=>[659,880,1175].forEach((f,i)=>tone(f,f*1.01,.18,.13,'triangle',i*.055)),small:()=>tone(740,990,.14,.1,'triangle'),crash:()=>{tone(260,70,.35,.28,'sawtooth');hiss(700,120,.35,.36,.6)},boxes:()=>{hiss(800,220,.2,.3,.7);tone(170,80,.12,.2)},crack:()=>{hiss(1500,500,.07,.2,1.4);tone(200,110,.08,.12,'square')},clack:()=>{tone(210,90,.12,.24,'triangle');hiss(500,200,.08,.18)},check:()=>[784,1047].forEach((f,i)=>tone(f,f,.2,.13,'triangle',i*.09)),tick:()=>tone(1000,980,.05,.12,'square'),zone:()=>{for(let i=0;i<7;i++)tone(i%2?1320:1480,i%2?1300:1460,.09,.06,'square',i*.06)},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2))};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.riderMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
let rev=0;function hum(G,dt){if(!motor)return;const b=G.b,on=!paused&&!title&&G.phase==='run'&&G.mode==='ride',want=clamp((b.on[0]?Math.abs(b.vx)/17:b.gas?1:.25)*.8+b.gas*.2);rev+=(want-rev)*(1-Math.exp(-dt*7));const T=AC.currentTime+.03,f=46+rev*96+(b.turbo?22:0);motor.a.frequency.linearRampToValueAtTime(f,T);motor.b.frequency.linearRampToValueAtTime(f*.503,T);motor.f.frequency.linearRampToValueAtTime(260+rev*900,T);motor.g.gain.linearRampToValueAtTime(on?.05+rev*.05:0,T)}
// a small tune, played a little ahead of time. Every part of the grounds has its own key
let beatAt=0,beat=0;const KEYS=[0,3,5,-2],LEAD=[0,7,4,7,9,7,4,2, 0,4,7,9,12,9,7,4],BASS=[0,-3,-7,-5],hz=n=>220*2**(n/12);
function music(G){if(!AC||muted||paused||G.phase!=='run')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/132/2;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,k=KEYS[G.zone%4],i=beat%16,b=BASS[Math.floor(beat/16)%4];if(i%4===0||i%8===3)tone(hz(k+b-12),hz(k+b-12),len*1.5,.2,'triangle',d,tune);if(i%4===2)hiss(5200,4200,.05,.06,1,d,tune);if(i%8===0)tone(120,45,.12,.24,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.1,.8,d,tune);
    const n=LEAD[(i+Math.floor(beat/64)*5)%16];if(noise(beat%64+7)>.35)tone(hz(k+n+12),hz(k+n+12),len*1.3,.065,'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let shake=0,banner=0,best=0,beaten=false,step=0,flags0=0,lastTick=9;
const flash=()=>{$('hurt').classList.remove('on');void $('hurt').offsetWidth;$('hurt').classList.add('on')};
const dust=G=>{const k=keyOf(G.zone);return k==='snow'?'#ffffff':k==='sport'?'#e0b080':'#d0a878'};
function happened(e,G){const b=G.b;switch(e.k){
  case'land':if(e.v>.3){for(let i=0;i<7;i++)puff(e.x+J(1.3),e.y+.1,J(1.2),dust(G),.7,.5,J(3),.6,.5);sound('land',90);shake=Math.max(shake,Math.min(.35,e.v*.16))}break;
  case'thud':for(let i=0;i<4;i++)puff(e.x+J(.5),e.y,J(1),dust(G),.6,.4,J(4),1,.5);sound('thud',140);shake=Math.max(shake,.28);break;
  case'tramp':for(let i=0;i<10;i++)puff(e.x+J(1.6),e.y+.1,J(1.6),'#a8ecff',.55,.45,J(3),2.5,.7);sound('tramp');shake=.15;break;
  case'boost':sound('boost');break;case'crack':for(let i=0;i<3;i++)puff(e.x+J(1),e.y,J(1.4),'#e9bd80',.4,.4,J(1),-.6,.6);sound('crack',50);break;case'clack':sound('clack',200);shake=.12;break;
  case'star':puff(e.q.x,e.q.y,.2,'#ffe27a',1.2,.3,0,0,.8);sound('star',35);break;
  case'helmet':say('Extra helmet','');sound('helmet');for(let i=0;i<12;i++)puff(e.q.x+J(1),e.q.y+J(1),J(1),i%2?'#ffe27a':'#ffffff',.6,.5,J(3),1,.9);break;
  case'boxes':for(let i=0;i<20;i++)scrap(e.x+J(.9),e.y+.3+Math.random()*1.5,J(1.6),['#d6a56a','#b98348','#e9dcc0'][i%3],6,.34,1.2,e.v*.7);sound('boxes');shake=.22;break;
  case'trick':if(e.flips){say(e.n,G.teach?'':`+${e.p}${e.c>1?`  x${e.c}`:''}   +${e.flips} s`);sound('trick');for(let i=0;i<16;i++)scrap(b.x+J(1),b.y+.4,J(1),['#ff5d6c','#36c0ff','#ffd23a','#7cf06a'][i%4],5,.16,1.1,b.vx*.8)}else if(!G.teach){say(e.n,`+${e.p}${e.c>1?`  x${e.c}`:''}`);sound('small')}break;
  case'crash':flash();shake=.55;sound('crash');for(let i=0;i<12;i++)puff(e.x+J(1),e.y+J(1),J(1),i%2?'#ffffff':dust(G),1,.55,J(5),1.5,.7);fling(G);say({pit:'Into the pit!',ball:'Bonk!',sign:'Duck next time!'}[e.why]||'Wipeout!',G.teach?'Practice is free. Try again':'');break;
  case'back':comeBack();camSnap=true;break;
  case'check':if(e.first){endLesson();say('Go!','Reach the next arch before the clock runs out')}else if(!e.c.fresh)say('Checkpoint','More time');for(let i=0;i<26;i++)scrap(e.c.x+J(1),e.c.y+3+J(1.4),J(3),['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'][i%5],4,.18,1.5,4);sound('check');break;
  case'zone':if(e.zone||!G.teach){const Z=ZONES[e.zone%ZONES.length];say(Z.n,Z.tip&&e.zone<ZONES.length?Z.tip:'');if(e.zone)sound('zone')}break;
  case'drop':{const v=views.get(e.p);if(v)dropPiece(v);break}
  case'over':sound('over');finish(G);break}}

/* ---------- the first round explains itself ---------- */
const touchy=()=>document.body.classList.contains('touch'),STEPS=[,()=>touchy()?'Hold the arrow on the right to ride':'Hold W to ride',()=>touchy()?'In the air, the left buttons tip you back and forward. Land on both wheels':'In the air, A tips you back and D tips you forward. Land on both wheels',()=>touchy()?'Trampoline! In the air, hold the first button for a backflip. Let go to land':'Trampoline! In the air, hold A for a backflip. Let go to land',()=>touchy()?'Tricks fill your turbo. Hold the lightning button':'Tricks fill your turbo. Hold Space to use it',()=>touchy()?'The square brakes. Stop, then go when the ball swings up':'S brakes. Stop, then go when the ball swings up',()=>'Great! The clock starts at the arch'];
function lesson(G){if(!G.teach){step=0;return}const b=G.b,at=k=>G.pieces.find(p=>p.k===k),x=k=>at(k)?.x0??-1e9,lastT3=G.pieces.filter(p=>p.k==='t3').pop();
  // it only goes forward, so a hop does not bring an old step back
  let n=1;if(b.x>x('t5')+9&&x('t5')>-1e8)n=6;else if(b.x>x('t5')-4&&x('t5')>-1e8)n=5;else if(lastT3&&(b.x>lastT3.x0+30||G.did&&b.on[0]))n=4;else if(lastT3&&b.x>G.pieces.find(p=>p.k==='t3').x0-12)n=3;else if(b.x>13)n=2;step=Math.max(step,n);if(step===4)G.turbo=Math.max(G.turbo,.5)}
function endLesson(){step=0;try{localStorage.riderTaught='1'}catch(e){}}

/* ---------- the screen on top ---------- */
const HAT='<svg viewBox="0 0 54 48" aria-hidden="true"><path fill-rule="evenodd" d="M25 3C12 3 3 13 3 26v10c0 5 3 8 8 8h29c4 0 6-2 6-6v-3H30c-3 0-5-2-5-5v-3c0-3 2-5 5-5h22l-3-6C45 8 36 3 25 3z"/></svg>';
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=b?1.7:1.3}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
function hud(G,dt){const most=Math.max(BIKE.helmets,G.hp);set('hp',G.hp+'/'+most,()=>{$('hats').innerHTML=Array.from({length:most},(_,i)=>`<i class="${i<G.hp?'':'off'}">${HAT}</i>`).join('');$('hats').setAttribute('aria-label',G.hp+' helmets left')});
  const s=Math.ceil(G.time);set('time',G.teach?'':s,v=>{$('clock').textContent=v===''?'':Math.floor(v/60)+':'+String(v%60).padStart(2,'0');$('clock').classList.toggle('low',v!==''&&v<=5)});if(!G.teach&&G.phase==='run'&&s<=5&&s!==lastTick&&s>0)sound('tick');lastTick=s;
  set('points',G.teach?'Practice':G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('far',G.teach?'':G.far,v=>$('far').textContent=v===''?'':v+' m');set('combo',G.combo>1&&G.comboT>0?G.combo:0,v=>{$('combo').hidden=!v;$('combo').textContent='x'+v+' tricks'});
  set('fuel',Math.round(G.turbo*100),v=>$('fuelbar').style.width=v+'%');set('burn',!!G.b.turbo,v=>$('fuel').classList.toggle('on',v));lesson(G);set('hint',step?STEPS[step]():'',v=>{document.body.classList.toggle('hinted',!!v);$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&!G.teach&&G.score>best){beaten=true;say('New best','');sound('best')}
  if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const info=`${G.far} m, ${G.flips} flip${G.flips===1?'':'s'}, reached the ${ZONES[G.zone%ZONES.length].n.toLowerCase()}`,better=G.score>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.riderBest=G.score}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endwhy').textContent=G.why==='time'?'Out of time':'Out of helmets';$('endscore').textContent=G.score.toLocaleString('en-US')+' points';$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},600);
  if(HOST&&HOST.end)try{HOST.end(G.score)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(G.score,info)}catch(e){}},1900)}

/* ---------- controls ---------- */
const keys=new Set(),INPUT={gas:false,brake:false,lean:0,turbo:false};let paused=false,G=null;const fingers=new Map();
const KEY={gas:['KeyW','ArrowUp'],brake:['KeyS','ArrowDown'],back:['KeyA','ArrowLeft'],front:['KeyD','ArrowRight'],turbo:['Space','ShiftLeft','ShiftRight']},any=l=>l.some(k=>keys.has(k)),MINE=Object.values(KEY).flat();
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MINE.includes(c);if(mine)e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if(c==='Enter'&&!$('again').hidden){e.preventDefault();$('again').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(mine)keys.add(c)});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();fingers.clear();pads()};
addEventListener('blur',()=>{letGo();if(G&&G.phase==='run'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='run'&&!title)pause(true)});
// touch: a finger presses the nearest button on its half of the screen and can slide between them
const PADS=['back','front','stop','gas','boost'],pads=()=>{const on=new Set(fingers.values());for(const k of PADS)$(k).classList.toggle('on',on.has(k))};
const nearest=e=>{let b=null,d=1e9;for(const k of PADS){const r=$(k).getBoundingClientRect(),q=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)/(k==='gas'?1.25:1);if(q<d&&(e.clientX<innerWidth/2)===(k==='back'||k==='front')){d=q;b=k}}return b},view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse')return;document.body.classList.add('touch');fingers.set(e.pointerId,nearest(e));pads()});
addEventListener('pointermove',e=>{if(fingers.has(e.pointerId)){fingers.set(e.pointerId,nearest(e));pads()}});const up=e=>{fingers.delete(e.pointerId);pads()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='run'||title))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{const f=new Set(fingers.values());INPUT.gas=any(KEY.gas)||f.has('gas')||f.has('boost');INPUT.brake=any(KEY.brake)||f.has('stop');INPUT.turbo=any(KEY.turbo)||f.has('boost');INPUT.lean=(any(KEY.front)||f.has('front')?1:0)-(any(KEY.back)||f.has('back')?1:0);return INPUT};

/* ---------- drawing one moment ---------- */
let title=true,camSnap=true;const cam={x:0,y:0,d:13,a:0},skyA=new THREE.Color(),skyB=new THREE.Color(),fogC=new THREE.Color(),tint=new THREE.Color(),look=V(),A3=V(),B3=V();let light=[1.7,2.5],night=0,flick=0;
// inside a loop the track moves from the front to the back, so the way out passes beside the way in
function lane(G){const b=G.b;let z=0;for(const p of G.pieces){if(p.x0>b.x+16||p.x0<b.x-40)continue;for(const q of p.props)if(q.k==='loop'){const L=q.L,dx=b.x-L.x,dy=b.y-L.y;if(Math.abs(dx)>L.R+7)continue;const inside=Math.hypot(dx,dy)<L.R+.2;if(!L.half&&dx<0)z=1.05*ease((dx+9)/6);else if(inside||L.half&&dx<0){let a=Math.atan2(dx,-dy);if(a<0||L.half&&a<.9&&dx>=0)a=a<0?a+TAU:TAU;z=1.05-2.1*clamp(a/TAU)}else if(L.half||dx>0&&me.bz<0)z=-1.05*(1-ease((dx-1)/7))}}return z}
function drawBike(G,dt,t){const b=G.b,p=me;p.bz+=(lane(G)-p.bz)*(1-Math.exp(-dt*14));bike.position.set(b.x,b.y,p.bz);bike.rotation.z=b.a;const go=(k,v,r)=>p[k]+=(v-p[k])*(1-Math.exp(-dt*r)),air=!b.on[0]&&!b.on[1];
  for(let i=0;i<2;i++){const e=i?1:-1,y=-(BIKE.rest-b.comp[i]);wheels[i].position.set(e*BIKE.half,wheels[i].position.y+(y-wheels[i].position.y)*(1-Math.exp(-dt*(b.on[i]?40:12))),0);wheels[i].rotation.z=-b.spin[i]}
  const F=wheels[1].position,W=wheels[0].position;for(const q of lower)span(q.m,A3.set(F.x,F.y,q.s*.115),B3.set(.55,.0,q.s*.115));for(const q of arms)span(q.m,A3.set(W.x-.03,W.y,q.s*.13),B3.set(-.12,-.13,q.s*.1),.055);
  go('lean',b.lean,12);go('crouch',clamp((b.comp[0]+b.comp[1])*2.6-.35),16);go('stand',air?1:0,8);flick+=dt;flame.visible=!!b.turbo;if(b.turbo){flame.scale.set(1,.75+Math.sin(flick*70)*.18+Math.random()*.15,1);sound('turbo',240);if(Math.random()<.6)puff(b.x-Math.cos(b.a)*1.3,b.y+.1-Math.sin(b.a)*1.3,p.bz+.17,'#8feaff',.4,.3,b.vx*.4,0,.6)}
  if(p.out)flyOff(G,dt,t);else ridePose(t);
  if(!title&&G.mode==='ride'&&b.on[0]&&b.gas&&!paused&&Math.random()<(b.vx<6?.7:.25))puff(b.x-Math.cos(b.a)*.8,b.y-.6-Math.sin(b.a)*.8,p.bz+J(.3),dust(G),.45,.5,-1.5+J(1),.9,.45)}
function drawCourse(G,t){const x0=cam.x-34,x1=cam.x+46;
  for(const p of G.pieces){if(p.x1===undefined&&p===G.pieces[G.pieces.length-1])continue;if(p.x0>x1+18||(p.x1??1e9)<x0-24)continue;if(!views.has(p))views.set(p,buildPiece(p))}
  for(const v of[...views.values()]){const p=v.p,on=p.x0<x1+14&&(p.x1??1e9)>x0-12;v.g.visible=on;if(!on){if(!G.pieces.includes(p))dropPiece(v);continue}
    for(const e of v.decor){if(e.z>-14&&(e.x<x0-2||e.x>x1+2))continue;if(e.k==='wheel'){const y=e.y+5.4*e.s,a=t*.22+e.t;decor.wheel.put(e.x,y,e.z,0,e.ry,a,e.s);decor.stand.put(e.x,e.y,e.z,0,e.ry,0,e.s);for(let i=0;i<10;i++){const q=a+i/10*TAU,r=4.4*e.s,X=Math.cos(q)*r;decor.cab.put(e.x+X*Math.cos(e.ry)+.45*e.s*Math.sin(e.ry),y+Math.sin(q)*r,e.z-X*Math.sin(e.ry)+.45*e.s*Math.cos(e.ry),0,e.ry,0,e.s,e.s,e.s,CANDY[i%6])}}
      else if(e.k==='balloon')decor.balloon.put(e.x,e.y+2.2*e.s+Math.sin(t+e.t)*.08,e.z,0,0,Math.sin(t*.8+e.t)*.07,e.s,e.s,e.s,CANDY[Math.floor(e.t)%6]);else decor[e.k].put(e.x,e.y,e.z,0,e.ry,0,e.s)}
    for(const[x,y,h]of v.legsAt)for(const z of[-.85,.85])legs.put(x,y,z,0,0,0,1,h,1);
    for(const[x,y,z,c,r]of v.pins)pencils.put(x,y,z,r,0,r,1,1.5,1,PENC[Math.floor(c*5)]);
    for(const s of p.stars)if(!s.got)stars.put(s.x,s.y+Math.sin(t*4+s.id)*.06,0,0,t*2.4+s.id,0,1);
    for(const q of p.props)switch(q.k){
      case'bus':busM.put(q.x+q.w/2,q.y,0);for(const z of[1])busT.put(q.x+q.w/2-1.2,q.y+.8,z*1.162);break;
      case'books':{const n=Math.max(1,Math.round(q.h/.24)),h=q.h/n;for(let i=0;i<n;i++)bookM.put(q.x+q.w/2+(noise(q.x+i)-.5)*.07,q.y+i*h,0,0,(noise(q.x*3+i)-.5)*.05,0,q.w,h,1,tint.set(BOOKS[Math.floor(noise(q.x*7+i*3)*6)]));break}
      case'crates':{const n=Math.max(1,Math.round(q.h)),h=q.h/n;for(let i=0;i<n;i++)for(let a=0;a<2;a++)for(let z=0;z<3;z++)crates.put(q.x+.5+a,q.y+h*(i+.5),z*.82-.82,0,0,0,1.06,h/.92,.88);break}
      case'boxes':if(!q.done)for(const[a,b,z,r]of[[0,0,.6,.1],[.05,0,-.45,-.12],[0,1,.1,.2]])crates.put(q.x+a,q.y+.46+b*.93,z,0,r,0,1);break;
      case'tramp':{const j=G.b&&Math.abs(G.b.x-q.x-1.7)<2&&G.b.y<q.y+1.6?-.05:0;tramps.put(q.x+1.7,q.y+.03+j,0);break}
      case'saw':sawBase.put(q.s.x,q.y,0,0,0,0,1,Math.max(.2,q.s.y-q.y-.05),1);saws.put(q.s.x,q.s.y,0,0,0,q.s.a);break;
      case'ball':{const[X,Y,a]=ballAt(q,G.t);frames.put(q.x,q.base,0);ropes.put(q.x,q.base+5.5,0,0,0,a,1,q.len-.3,1);balls.put(X,Y,0,0,0,a);break}
      case'sign':signPosts.put(q.x,q.y,0);signB.put(q.x+1.7,q.y+q.h+.4,0);signF.put(q.x+1.7,q.y+q.h+.4,1.315);for(const a of[.4,3])for(const z of[-1.1,1.1])signRope.put(q.x+a,q.y+q.h+.8,z,0,0,0,1,4.1-q.h-.8,1);break;
      case'plank':{const s=q.s,f=s.fall?Math.max(0,G.t-s.fall-.42):0,j=s.fall&&!f?J(.05):0;if(f<1.6)planks.put((s.x1+s.x2)/2,s.y1-8*f*f+j,0,f*(noise(s.x1)-.5)*4,0,f*(noise(s.x1+1)-.5)*3+j);break}
      case'lift':{const s=q.s,l=s.lift,cx=(s.x1+s.x2)/2,b0=l.y-3.6,H=s.y1-.26-b0,n=3;lifts.put(cx,s.y1,0);for(let i=0;i<n;i++){const h=H/n,y=b0+h*(i+.5),w=4.6,L=Math.hypot(w,h),a=Math.atan2(h,w);for(const z of[1,-1])for(const e of[1,-1])liftBars.put(cx,y,z+e*.06,0,0,a*e,L,.13,.09)}break}
      case'arch':{const c=q.c;arches.put(c.x,c.y,0);for(let i=0;i<16;i++)flags.put(c.x,c.y+3.55,-1.9+i*.25,Math.sin(t*5+i)*.05,0,Math.sin(t*4+i)*.2,1,1,1,CANDY[i%6]);break}
      case'helmet':if(!q.got)spare.put(q.x,q.y+Math.sin(t*3)*.1,0,0,t*1.8,0,2.6);break}}}
const spare=many(helmet().translate(-HC[0],-HC[1],-HC[2]),paint({roughness:.28,emissive:'#ff9d00',emissiveIntensity:.35}),4);
function draw(G,dt,t){const b=G.b;drawBike(G,dt,t);for(const m of startSign)m.visible=!title;
  // the camera looks ahead, further when fast and wider when high up
  const o=me.out,fx=o?o.x:b.x,fy=o?Math.max(o.y,G.cp.y-3):b.y,ground=top(G,b.x,b.y+1),high=ground>-1e8?clamp((b.y-ground-2)/7):0,tall=clamp(1.55/camera.aspect,1,2.1),want=(title?6.6:13.2+clamp(b.vx/20)*3.6+high*3)*(title?Math.max(1,.8*tall):tall),k=camSnap?1:1-Math.exp(-dt*3.2),k2=camSnap?1:1-Math.exp(-dt*6);
  const ahead=title?.2:o?.5:(3.4+clamp(b.vx,-6,20)*.17)/(tall>1.3?1.7:1);cam.d+=(want-cam.d)*k;cam.x+=(fx+ahead-cam.x)*(camSnap?1:1-Math.exp(-dt*7));cam.y+=(clamp(fy,G.cp.y-30,fy)-cam.y)*k2;camSnap=false;shake=Math.max(0,shake-dt*1.5);const sh=CALM?0:shake*shake*.55,D=cam.d;
  look.set(cam.x+J(sh),cam.y+(title?-.1:1.35-high*2.4)+J(sh),0);camera.position.set(look.x-D*(title?-.42:.24),look.y+D*(title?.1:.25),D*(title?.9:.94));camera.lookAt(look);camera.fov=40;camera.updateProjectionMatrix();sky.position.copy(camera.position);
  const st=styleOf(G.zone),ks=title||!dt?1:1-Math.exp(-dt*1.3);skyA.lerp(st.sky[0],ks);skyB.lerp(st.sky[1],ks);fogC.lerp(st.fog,ks);light[0]+=(st.hemi-light[0])*ks;light[1]+=(st.sun-light[1])*ks;night+=((st===STYLE.fair?1:0)-night)*ks;skyM.uniforms.a.value.copy(skyA);skyM.uniforms.b.value.copy(skyB);skyM.uniforms.n.value=night;scene.fog.color.copy(fogC);scene.fog.near=30+D;scene.fog.far=108+D;hemi.intensity=light[0];sun.intensity=light[1];sun.color.lerp(st.sunc,ks);clouds.m.material.color.setScalar(1-night*.6);clouds.m.material.emissiveIntensity=.5-night*.35;
  outside(cam.x,cam.y,t,st);drawCourse(G,t);boostT.offset.x=-t*2%1;
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vy-=13*dt;s.vx*=1-dt*1.2;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.k;scrapM.put(s.x,s.y,s.z,s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}
  for(const a of all)a.done();
  let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  sun.target.position.set(Math.round(cam.x*2)/2+1,Math.round(cam.y*2)/2,0);sun.position.copy(sun.target.position).add(P3.set(-9,20,11));R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(20*PI/180)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- riding ---------- */
let was=0,left=0,clock=0,hold=false;
// the rules move in steps of 1/60 s and the screen may not, so the bike is drawn between its last two places
const from={x:0,y:0,a:0},real={x:0,y:0,a:0};
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){const I=input();left=Math.min(left+dt,.1);while(left>=1/60-1e-6){const b=G.b;from.x=b.x;from.y=b.y;from.a=b.a;G.step(1/60,I);left-=1/60}for(const e of G.events.splice(0))happened(e,G);music(G)}
  const b=G.b,between=!title&&!hold&&Math.hypot(b.x-from.x,b.y-from.y)<1.5&&Math.abs(b.a-from.a)<1,k=clamp(left*60);
  if(between){for(const q in real){real[q]=b[q];b[q]=mix(from[q],b[q],k)}}
  draw(G,paused?0:dt,clock);if(between)Object.assign(b,real);hum(G,dt);if(!title)hud(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function clear(){for(const v of[...views.values()])dropPiece(v);scraps.length=puffs.length=0;comeBack();camSnap=true}
function begin(){let taught=false;try{best=HOST?HOST.best||0:+localStorage.riderBest||0;taught=best>0||localStorage.riderTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');clear();G=newGame(Math.random,{teach:!taught});beaten=false;beat=0;step=0;Object.assign(me,{lean:0,crouch:0,stand:0,bz:0});night=0;
  for(const k in shown)delete shown[k];G.start();letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.15);grounds();bar(.3);await student(HOST&&HOST.look);bar(.8);G=newGame(Math.random,{teach:true});G.start();for(let i=0;i<30;i++)G.step(1/60,{lean:0});G.events.length=0;
    // everything is drawn once now, so nothing has to be prepared in the middle of a ride
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}flame.visible=true;await programs(R,scene,camera);bar(1);flame.visible=false;draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/rider: stop the clock and step it by hand
if(QS.has('test'))window.RIDER={get G(){return G},set G(g){clear();G=g},THREE,begin,advance,INPUT,keys,quality:l=>{settled=true;quality(l)},R,scene,camera,bike,seat,views,SIZE,GRIP,PEG,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get step(){return step},get tier(){return tier},pace};
