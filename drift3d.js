/* The look, the sound and the controls of Cart Drift. What happens in the game (the road, the cart, books, falling) is decided in drift-rules.js; this draws it.
   The rules count along two directions, u and v; here x is right, y is up and -z is up the screen. Every piece of road is one giant book, made when it comes near.
   Everything that is there more than once is drawn as copies of one shape. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251040';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251040';
import * as K from './rumble-pose.js?v=202612251040';
import {newGame,heightAt,speed,CART,POWERS,ZONES,ZONE,S} from './drift-rules.js?v=202612251040';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
const X=(u,v)=>(u-v)*S,Z=(u,v)=>-(u+v)*S,TURN={u:-PI/4,v:PI/4};      // a piece's own -z runs along the road

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.03;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#bfe6ff',34,90);
const camera=new THREE.PerspectiveCamera(40,1.6,.5,220);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',1.7),sun=new THREE.DirectionalLight('#fff0d4',2.4);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:24,bottom:-14,near:1,far:70});sun.shadow.bias=-.0008;sun.shadow.normalBias=.07;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);   // the signs are painted with it
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(4)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const flatSlab=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-PI/2);          // w wide, h high, d deep, lying down
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,...o}),solid=paint(),shiny=paint({roughness:.32});
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=true,catches=true){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const C=l=>l.map(c=>new THREE.Color(c));

/* ---------- the four parts of the school ---------- */
const STYLE={lib:{sky:['#d9f1ff','#5db4f2','#a9d9f7'],hemi:1.75,sun:2.5,sunc:'#fff0d2',road:C(['#c8443f','#2f74b8','#3a9464','#d98a2b','#7a4fa8']),line:'#ffe2a0',page:'#fbf1d9'},
  art:{sky:['#ffe9d6','#f58f8a','#fbc9b0'],hemi:1.75,sun:2.4,sunc:'#fff0dc',road:C(['#fdfbf5','#fff3df','#f3f7ff']),line:'#2f3350',page:'#e9ddc6'},
  gym:{sky:['#fff0b8','#f0a03a','#f9cf84'],hemi:1.6,sun:2.6,sunc:'#ffe3ae',road:C(['#e3a765','#dc9c58','#e8b077']),line:'#ffffff',page:'#a8683a'},
  night:{sky:['#4b4a9a','#12143c','#272a68'],hemi:1.5,sun:1.35,sunc:'#cfd8ff',road:C(['#4a58c0','#6a48b4','#2f7a9c']),line:'#7ef0ff',page:'#cfd4f2'}};
for(const k in STYLE){const s=STYLE[k];s.sky=C(s.sky);s.sunc=new THREE.Color(s.sunc)}
const keyOf=z=>ZONES[z%ZONES.length].k,styleOf=z=>STYLE[keyOf(z)];

/* ---------- the road ---------- */
const speck=(x,w,h,n,l,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=l[i%l.length];x.fillRect(rnd()*w,rnd()*h,rr(1,s),rr(1,s))}};
// woven cloth for the covers, planks for the gym, thin lines for the pages
const clothT=texture(canvas(256,256,(x,w,h)=>{x.fillStyle='#ececec';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle=i%8?'rgba(255,255,255,.22)':'rgba(0,0,0,.03)';x.fillRect(i,0,2,h);x.fillStyle=i%8?'rgba(0,0,0,.025)':'rgba(255,255,255,.18)';x.fillRect(0,i,w,2)}speck(x,w,h,240,['rgba(0,0,0,.06)','rgba(255,255,255,.35)'],7)}),1);
const paperT=texture(canvas(512,512,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);speck(x,w,h,1500,['rgba(120,100,80,.07)','rgba(80,90,130,.05)'],3);const P=['#ff5a6e','#ffc62e','#37b8f0','#5fcf6a','#a56cf0'];for(let i=0;i<9;i++){const a=rr(40,w-40),b=rr(40,h-40),r=rr(8,24);x.fillStyle=P[i%5];x.beginPath();x.arc(a,b,r,0,TAU);x.fill();for(let k=0;k<7;k++){const t=rnd()*TAU,d=r*rr(1.2,2.1);x.beginPath();x.arc(a+Math.cos(t)*d,b+Math.sin(t)*d,rr(2,r*.3),0,TAU);x.fill()}}}),1);
const plankT=texture(canvas(512,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#f3f3f3','#e2e2e2','#fbfbfb','#d9d9d9'][(i*3)%4];x.fillRect(i*64,0,64,h);for(let k=0;k<9;k++){x.strokeStyle='rgba(90,50,20,.10)';x.lineWidth=rr(1,3);const q=i*64+rr(6,58);x.beginPath();x.moveTo(q,0);x.bezierCurveTo(q+rr(-6,6),h*.3,q+rr(-6,6),h*.6,q,h);x.stroke()}x.fillStyle='rgba(70,35,10,.34)';x.fillRect(i*64,0,2,h);x.fillRect(i*64,(i*197)%h,64,2)}}),1);
const pageT=texture(canvas(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=8){x.fillStyle='rgba(120,90,50,.22)';x.fillRect(0,i,w,2)}}),1);
const rulerT=texture(canvas(256,1024,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.strokeStyle='rgba(190,130,20,.2)';x.lineWidth=2;const q=rnd()*w;x.beginPath();x.moveTo(q,0);x.lineTo(q+rr(-5,5),h);x.stroke()}x.fillStyle='#3a2a18';for(let i=0;i<64;i++){const l=i%16===0?84:i%8===0?62:i%2===0?40:22;x.fillRect(0,i*16,l,4);x.fillRect(w-l*.7,i*16,l*.7,4)}x.font='62px '+FONT;x.textAlign='center';for(let i=0;i<4;i++)x.fillText(String(4-i),w/2,i*256+90)}),1);
const COVER={lib:clothT,art:paperT,gym:plankT,night:clothT},topM={},pageM=new THREE.MeshStandardMaterial({map:pageT,vertexColors:true,roughness:.9}),lineM={},rulerM=new THREE.MeshStandardMaterial({map:rulerT,roughness:.45}),plainM=paint({roughness:.7});
for(const k in COVER){topM[k]=new THREE.MeshStandardMaterial({map:COVER[k],vertexColors:true,roughness:k==='gym'?.38:.72});lineM[k]=k==='night'?new THREE.MeshBasicMaterial({color:STYLE[k].line,toneMapped:false}):new THREE.MeshStandardMaterial({color:STYLE[k].line,roughness:.5,polygonOffset:true,polygonOffsetFactor:-1})}
class Mesher{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  v(p,n,u,w,c){this.p.push(...p);this.n.push(...n);this.u.push(u,w);this.c.push(c.r,c.g,c.b);return this.p.length/3-1}
  quad(a,b,c,d,n,uv,color){const i=[a,b,c,d].map((p,k)=>this.v(p,n,...uv[k],color));this.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  mesh(mat,cast=true,get=true){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(this.i);const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=get;return m}}
/* one piece in its own space: along the road is -z, x across, the top at y 0. w wide from a to b */
const THICK=1.0,LID=.11,GAP=.03;
const views=new Map(),wetM=['#ff5a8a','#37b8f0','#8d5bef','#36c98a'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.08,metalness:.05,polygonOffset:true,polygonOffsetFactor:-2}));
const gateM=ZONES.map((z,i)=>new THREE.MeshStandardMaterial({roughness:.7,map:texture(canvas(1024,160,(x,w,h)=>{x.fillStyle=['#c8443f','#ff7a4d','#d9822b','#4a3fae'][i];x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=6;x.strokeRect(11,11,w-22,h-22);x.fillStyle='#fff';x.font='104px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(z.n.toUpperCase(),w/2,h/2+7)}))}));
function buildPiece(p,G){const g=new THREE.Group(),key=keyOf(p.zone),st=STYLE[key],L=p.b-p.a-GAP,w=p.w-GAP,hw=w/2,tint=p.ruler?new THREE.Color('#fff'):st.road[Math.floor(noise(p.s*1.7+p.zone)*st.road.length)],top=new Mesher(),pages=new Mesher(),white=new THREE.Color('#ffffff'),paper=new THREE.Color(st.page),UP=[0,1,0];
  const len=p.up?L-p.ramp:L,q=(m,x0,x1,z0,z1,y0,y1,c,s=5.2,uv)=>{const dy=y1-y0,dz=z0-z1,l=Math.hypot(dy,dz)||1;m.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1],[0,dz/l,dy/l],uv||[[x0/s,-z0/s],[x1/s,-z0/s],[x1/s,-z1/s],[x0/s,-z1/s]],c)};
  const thick=p.ruler?.2:THICK,mat=p.ruler?rulerM:topM[key],lid=p.ruler?.2:LID;
  q(top,-hw,hw,0,-len,0,0,tint,5.2,p.ruler?[[0,0],[1,0],[1,L/10],[0,L/10]]:null);
  // the two covers, and the pages between them set back a little
  const wall=(m,x0,z0,x1,z1,y0,y1,c)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz);m.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],[-dz/l,0,dx/l],[[0,y0*1.9],[l*.4,y0*1.9],[l*.4,y1*1.9],[0,y1*1.9]],c)};
  const around=(m,i,y0,y1,c)=>{const a=hw-i,z=-i,e=-L+i;wall(m,-a,z,a,z,y0,y1,c);wall(m,a,z,a,e,y0,y1,c);wall(m,a,e,-a,e,y0,y1,c);wall(m,-a,e,-a,z,y0,y1,c)},dark=tint.clone().multiplyScalar(.78);
  around(top,0,-lid,0,p.ruler?tint:dark);if(!p.ruler){around(top,0,-thick,-thick+lid,dark);{const a=hw,y=-thick+lid;top.quad([-a,y,0],[a,y,0],[a,y,-L],[-a,y,-L],UP,[[0,0],[1,0],[1,1],[0,1]],dark)}around(pages,.16,-thick+lid,-lid,paper);g.add(pages.mesh(pageM,false))}
  g.add(top.mesh(mat));
  // a line along the edge, so the end of the road is always clear to see
  if(!p.ruler){const m=new Mesher(),e=.16,t=.13,y=.012;for(const s of[-1,1])q(m,s*(hw-e)-t/2,s*(hw-e)+t/2,-e,-len+(p.up?0:e),y,y,white);if(!p.up)q(m,-hw+e,hw-e,-L+e+t,-L+e,y,y,white);const o=m.mesh(lineM[key],false);g.add(o)}
  if(key==='gym'&&!p.ruler&&!p.up){const m=new THREE.Mesh(new THREE.RingGeometry(hw*.42,hw*.42+.12,40),lineM.gym);m.rotation.x=-PI/2;m.position.set(0,.014,-L+hw);m.receiveShadow=true;g.add(m)}
  if(p.up){const m=new Mesher();for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;q(m,-hw,hw,-len-p.ramp*a,-len-p.ramp*b,p.up*a+.01,p.up*b+.01,new THREE.Color(i%2?'#ffffff':'#ff5a4d'))}for(const s of[-1,1]){const n=[s,0,0],x=s*hw,A=[x,0,-len],B=[x,0,-L],T=[x,p.up,-L];const i=(s>0?[A,B,T]:[B,A,T]).map(k=>m.v(k,n,0,0,new THREE.Color('#d8402f')));m.i.push(...i)}m.quad([hw,0,-L],[-hw,0,-L],[-hw,p.up,-L],[hw,p.up,-L],[0,0,-1],[[0,0],[0,0],[0,0],[0,0]],new THREE.Color('#d8402f'));g.add(m.mesh(plainM))}
  if(p.wet){const l=L*.8,W=w*.8,n=12,pts=[];for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),d=Math.sin(a),f=1/Math.max(Math.abs(c),Math.abs(d))**.55,k=i%2?.98:.84-noise(p.s+i)*.1;pts.push(V(c*f*W/2*k,d*f*l/2*k,0))}
    const s=new THREE.Shape(new THREE.CatmullRomCurve3(pts,true).getPoints(96).map(q=>new THREE.Vector2(q.x,q.y))),drops=[0,1,2,3,4].map(i=>{const e=noise(p.s*2+i)<.5?-1:1;return new THREE.CircleGeometry(.12+noise(p.s+i*3)*.16,20).translate(e*(w*.45-.1),(noise(p.s*5+i)-.5)*l*.9,0)}),m=new THREE.Mesh(mergeGeometries([new THREE.ShapeGeometry(s),...drops]),wetM[p.id%4]);m.rotation.x=-PI/2;m.position.set(0,.02,-L*.47);m.receiveShadow=true;g.add(m)}
  g.rotation.y=TURN[p.d];const at=p.d==='u'?[p.a+GAP/2,p.c]:[p.c,p.a+GAP/2],home=V(X(...at),p.y,Z(...at));g.position.copy(home);scene.add(g);
  // the sign where a new part of the school begins
  let gate=null;if(p.gate!==undefined){const W=w+1.6,q=new THREE.Mesh(join([-1,1].map(s=>[part(rod(.17,.2,5.2,12),'#ffffff',[s*W/2,1.9,0]),part(rod(.21,.21,.4,12),'#ffc62e',[s*W/2,2.4,0]),part(ball,'#ffc62e',[s*W/2,4.6,0],[0,0,0],[.3,.3,.3]),box('#ffffff',s*(W/2-.4),-.6,0,1.1,.16,.3)]).concat([part(slab(W-.2,1.15,.18,.1,.04),'#ffffff',[0,3.75,0])])),solid),f=new THREE.Mesh(new THREE.PlaneGeometry(W-.5,.95),gateM[p.zone%4]);f.position.set(0,3.75,.1);q.add(f);q.castShadow=true;q.position.z=-Math.min(L*.35,4);g.add(q);gate=q}
  return{g,p,home,decor:furnish(p),fence:null}}
function dropPiece(v){scene.remove(v.g);v.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});views.delete(v.p)}

/* ---------- things on the road ---------- */
const TINT=C(['#e8454a','#2f8bff','#23b26d','#ffb400','#a45cf0','#ff7f3f']),GOLD=new THREE.Color('#ffd23a');
// a book lying down: x is its spine to its open side
const bookG=join([flatSlabC(.62,.045,.82,'#ffffff',0,.1),flatSlabC(.62,.045,.82,'#ffffff',0,-.1),box('#ffffff',-.29,0,0,.045,.2,.8),box('#fff6df',.02,0,0,.54,.17,.75)]);function flatSlabC(w,h,d,c,x,y){return part(flatSlab(w,h,d,.04,.012),c,[x,y,0])}
const books=many(bookG,paint({roughness:.5}),130),glowT=texture(canvas(128,128,(x)=>{const g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.55,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)})),pads=many(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,opacity:.75}),24,false,false);
const pencilG=(()=>{const o=[part(rod(.5,.5,1,6).rotateZ(PI/2),'#ffffff')];return join(o)})(),pencils=many(pencilG,solid,16),tips=many(join([part(rod(0,.5,1.1,6).rotateZ(-PI/2),'#f2cf9b',[.55,0,0]),part(rod(0,.2,.45,6).rotateZ(-PI/2),'#2a2d38',[.9,0,0]),]),solid,16),rubbers=many(join([part(rod(.5,.5,.35,14).rotateZ(PI/2),'#cfd6e0',[-.17,0,0]),part(rod(.46,.5,.45,14).rotateZ(PI/2),'#ff7f9d',[-.55,0,0])]),solid,16);
const postG=join([part(rod(.13,.13,.95,6),'#ffffff',[0,.475,0]),part(rod(0,.13,.3,6),'#f2cf9b',[0,1.1,0]),part(rod(0,.05,.12,6),'#2a2d38',[0,1.2,0])]),posts=many(postG,solid,420);
const magnetG=join([part(ring(.3,.12,20,PI),'#e8313f',[0,.08,0]),...[-1,1].flatMap(s=>[part(rod(.12,.12,.3,14),'#e8313f',[s*.3,-.06,0]),part(rod(.122,.122,.16,14),'#eef1f6',[s*.3,-.28,0])])]),magnets=many(magnetG,shiny,6);
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.23:.5;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.1,bevelThickness:.06,bevelSize:.06,bevelSegments:2}).translate(0,0,-.05)})(),stars=many(starG,new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.55,roughness:.3}),8);
const bundleG=join([[-.2,0,.2].map((x,i)=>[part(rod(.09,.09,.7,6),['#ff5a4d','#ffc62e','#2f8bff'][i],[x,-.08,0]),part(rod(0,.09,.24,6),'#f2cf9b',[x,.39,0]),part(rod(0,.035,.09,6),'#2a2d38',[x,.47,0])]),box('#ffffff',0,-.1,0,.64,.12,.22)]),bundles=many(bundleG,solid,6);
const coneG=join([[-1,1].map(s=>part(slab(.62,.95,.05,.08,.015),'#ffc62e',[0,.45,s*.17],[s*-.33,0,0])),[-1,1].map(s=>part(new THREE.CircleGeometry(.17,3),'#2a2d38',[0,.5,s*.19],[s*-.33,s<0?PI:0,PI/2]))]),wetSigns=many(coneG,solid,6);
const plainC=new THREE.Color('#ffffff'),marks=[],MARKS=220,markM=many(new THREE.PlaneGeometry(.1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),MARKS,false,false);

/* ---------- what floats around the road ---------- */
const giantG=join([box('#ffffff',0,.46,0,1,.08,1),box('#ffffff',0,-.46,0,1,.08,1),box('#ffffff',-.47,0,0,.06,.9,1),box('#fff4dc',.015,0,0,.92,.86,.95)]);
const shelfG=(()=>{const o=[box('#8a5632',0,0,-.42,3.2,4.6,.12)];for(const s of[-1,1])o.push(box('#a96c3e',s*1.6,0,0,.16,4.7,.95));for(let i=0;i<5;i++)o.push(box('#a96c3e',0,-2.27+i*1.135,0,3.2,.13,.95));let n=0;for(let i=0;i<4;i++){let x=-1.42;while(x<1.3){const w=.14+noise(n*3.3)*.16,h=.62+noise(n*7.1)*.3;if(noise(n*2.9)>.12)o.push(box(['#d9473f','#2f78c8','#f0b429','#3fae6b','#8b4bb8','#e2703a','#f4ead2'][n%7],x+w/2,-2.2+i*1.135+h/2,.05,w*.92,h,.7,0,noise(n)>.9?.12:0));x+=w;n++}}return join(o)})();
const lampG=join([part(rod(.5,.62,.14,20),'#2f7a5a',[0,-1.5,0]),bar('#d9b24a',[0,-1.4,0],[0,.6,0],.07),part(rod(.45,1.05,.7,20),'#2f9a6a',[0,.85,0]),part(rod(1.0,1.0,.06,20),'#fff3b8',[0,.5,0]),part(ball,'#d9b24a',[0,1.25,0],[0,0,0],[.12,.12,.12])]);
const globeG=join([part(ball,'#3fa4ea',[0,.3,0],[0,0,0],[1.1,1.1,1.1]),...[[.5,.6,.75,.5],[-.6,.5,.65,.45],[.2,-.3,.95,.4],[-.7,.1,-.7,.55],[.75,.2,-.55,.42]].map(([x,y,z,r])=>part(ball,'#58bf55',[x,.3+y,z],[0,0,0],[r,r*.8,r])),part(ring(1.32,.06,30,PI*1.2),'#d9b24a',[0,.3,0],[0,0,-.9]),part(rod(.1,.14,.5),'#d9b24a',[0,-1.2,0]),part(rod(.55,.65,.14,20),'#8a5632',[0,-1.45,0])]);
const potG=join([part(rod(.75,.7,1.4,22),'#eef1f6',[0,0,0]),part(rod(.77,.77,.16,22),'#cfd6e0',[0,.68,0]),part(rod(.68,.68,.06,22),'#ffffff',[0,.75,0]),part(rod(.76,.73,.7,22),'#ffffff',[0,-.05,0]),part(ring(.72,.035,22,PI),'#9fb0c4',[0,.6,0],[0,0,0])]),potPaint=join([part(rod(.69,.69,.08,22),'#ffffff',[0,.76,0]),part(rod(.775,.75,.5,22),'#ffffff',[0,-.05,0]),part(slab(.3,.7,.12,.1,.04),'#ffffff',[.3,.35,.72])]);
const brushG=join([part(rod(.1,.16,3,12),'#e2703a',[0,-.5,0]),part(rod(.18,.17,.5,12),'#d5dce6',[0,1.2,0]),part(ball,'#ffffff',[0,1.75,0],[0,0,0],[.21,.5,.21])]);
const bballG=join([part(ball,'#f07a22',[0,0,0],[0,0,0],[1.1,1.1,1.1]),part(ring(1.1,.035,36),'#3a1c10'),part(ring(1.1,.035,36),'#3a1c10',[0,0,0],[0,PI/2,0]),part(ring(1.1,.035,36),'#3a1c10',[0,0,0],[PI/2,0,0])]);
const hoopG=join([part(slab(3,2,.14,.12,.04),'#ffffff',[0,1,0]),part(ring(.62,.06,24),'#ff5a2f',[0,.45,.75],[PI/2,0,0]),box('#ff5a2f',0,.9,.09,1.2,.08,.03),box('#ff5a2f',0,1.6,.09,1.2,.08,.03),box('#ff5a2f',-.6,1.25,.09,.08,.78,.03),box('#ff5a2f',.6,1.25,.09,.08,.78,.03),bar('#8f98a8',[0,0,-.1],[0,-4,-.1],.14),...Array.from({length:10},(_,i)=>{const a=i/10*TAU;return bar('#f4f6fa',[Math.cos(a)*.6,.42,.75+Math.sin(a)*.6],[Math.cos(a+.3)*.36,-.35,.75+Math.sin(a+.3)*.36],.022,4)})]);
const moonG=join([part(ball,'#fff3c4',[0,0,0],[0,0,0],[1.3,1.3,1.3]),...[[.5,.5,1.0,.3],[-.5,.1,1.15,.24],[.2,-.6,1.05,.2]].map(([x,y,z,r])=>part(ball,'#ecd98e',[x,y,z],[0,0,0],[r,r,r*.5]))]);
const giants=many(giantG,solid,150,false),decor={shelf:many(shelfG,solid,14,false),lamp:many(lampG,solid,10,false),globe:many(globeG,solid,10,false),pot:many(potG,shiny,14,false),potc:many(potPaint,shiny,14,false),brush:many(brushG,solid,12,false),bball:many(bballG,solid,12,false),hoop:many(hoopG,solid,8,false),moon:many(moonG,new THREE.MeshBasicMaterial({vertexColors:true}),8,false,false),glow:many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,opacity:.5,blending:THREE.AdditiveBlending,color:'#ffe9a0'}),18,false,false)};
const DECOR={lib:['shelf','globe','lamp','shelf'],art:['pot','brush','pot','brush'],gym:['bball','hoop','bball'],night:['shelf','lamp','moon','lamp']},PENCILS=C(['#ff5a4d','#ffc62e','#2f8bff','#23b26d','#a45cf0']);
// a tower of giant books holds up every corner; the rest floats beside the road and below it, so nothing hides the way
function furnish(p){const o=[],k=keyOf(p.zone),r=i=>noise(p.s*3.1+i*17.7+p.id),end=p.b-p.h*0-Math.min(p.w,p.b-p.a)/2,at=(a,c)=>p.d==='u'?[a,p.c+c]:[p.c+c,a];
  if(!p.up&&!p.ruler&&!(p.part==='bridge'&&!p.after)){let y=p.y-THICK;const[u,v]=at(end,0);for(let i=0;i<7;i++){const h=.9+r(i)*.9,w=3.1+r(i+9)*1.5,d=2.7+r(i+5)*1.2;o.push({k:'giant',x:X(u,v)+(r(i+3)-.5)*.7,y:y-h/2,z:Z(u,v)+(r(i+4)-.5)*.7,ry:r(i+6)*TAU,w,h,d,c:STYLE.lib.road[Math.floor(r(i+8)*5)]});y-=h}}
  for(const s of[-1,1])for(let i=0;i<2;i++){if(r(i+20*s)<.3)continue;const L=DECOR[k],kind=L[Math.floor(r(i+31*s)*L.length)],[u,v]=at(mix(p.a,p.b,r(i+41*s)),s*(p.w/2+6+r(i+51*s)*11+i*9));o.push({k:kind,x:X(u,v),y:p.y-4.5-r(i+61*s)*6-(kind==='shelf'?1.5:0),z:Z(u,v),ry:(r(i+71*s)-.5)*1.3,rz:(r(i+81*s)-.5)*.5,s:1+r(i+91*s)*.6,t:r(i+95*s)*9,c:PENCILS[Math.floor(r(i+97*s)*5)]})}
  return o}
// decor may not touch road that comes later
const clear=(e,G)=>!G.pieces.some(p=>{const u=(e.x*S-e.z*S),v=(-e.x*S-e.z*S),a=p.d==='u'?u:v,c=p.d==='u'?v:u;return a>p.a-3.2&&a<p.b+3.2&&Math.abs(c-p.c)<p.w/2+3.2});

// nor each other: the one that came first stays, and book towers count too
const apart=(e,v)=>{for(const o of views.values()){for(const f of o.decor){if(f===e)return true;if(f.k==='giant'?Math.hypot(f.x-e.x,f.z-e.z)<3.4+2*e.s:f.ok&&Math.hypot(f.x-e.x,(f.y-e.y)*.7,f.z-e.z)<2.5*(f.s+e.s))return false}if(o===v)break}return true};

/* ---------- far away: sky above and below, clouds ---------- */
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:'uniform vec3 a,b,c;uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(d);vec3 k=q.y<-.25?mix(b,c,smoothstep(-1.,-.25,q.y)):mix(c,a,smoothstep(-.25,.1,q.y));vec3 g=floor(q*70.),f=fract(q*70.)-.5;k+=n*step(.982,h(g))*smoothstep(.3,.05,length(f))*.8;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const cloudG=join([[0,0,0,1],[1.1,-.15,.2,.72],[-1.1,-.2,-.1,.78],[.45,.35,-.3,.7],[-.5,.3,.35,.62],[1.8,-.3,0,.45],[-1.8,-.32,.1,.48]].map(([x,y,z,r])=>part(ball,'#ffffff',[x,y,z],[0,0,0],[r,r*.6,r]))),clouds=many(cloudG,new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa8d0',emissiveIntensity:.5}),26,false,false);
function outside(cx,cz,cy,t){for(let i=0;i<24;i++){const W=96,H=110,wrap=(a,m)=>((a%m)+m)%m,x=cx-W/2+wrap(noise(i)*W+t*.5-cx*.9,W),z=cz-H*.72+wrap(noise(i+50)*H-cz*.9,H);clouds.put(x,cy-17-noise(i+9)*14,z,0,i,0,2.6+noise(i+2)*3.2,2+noise(i+5)*1.4,2.4+noise(i+3)*1.5)}}

/* ---------- bits that fly: soft puffs, scraps ---------- */
const PUFFS=200,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));\n#include <colorspace_fragment>\n}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,vx=0,vy=0,vz=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz,c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),130,false,false);
const scrap=(x,y,z,c,v=5,size=.22,l=1.1,vx=0,vz=0)=>{if(scraps.length<130)scraps.push({x,y,z,vx:vx+J(v*2),vy:1+Math.random()*v,vz:vz+J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];

/* ---------- the library cart. Its front is -z; it stands on the road at y 0 ---------- */
const BIG=1.42,cart=new THREE.Group(),tilt=new THREE.Group(),RED='#ff5a3c',STEEL='#d5dce6',DARK='#2a2d38';cart.scale.setScalar(BIG);cart.add(tilt);scene.add(cart);
const HANDLE=[.27,1.03,.8],STEP=[.15,.2,1.12];
{const side=s=>part(new THREE.ExtrudeGeometry(new THREE.Shape([[-.74,.28],[.66,.28],[.66,.98],[.52,1.0],[-.6,1.0],[-.74,.86]].map(p=>new THREE.Vector2(...p))),{depth:.04,bevelThickness:.012,bevelSize:.012,bevelSegments:2}).translate(0,0,-.02).rotateY(PI/2),RED,[s*.47,0,0]);
 const o=[side(-1),side(1),box('#ffffff',0,.3,.04,.92,.05,1.4),box('#ffffff',0,.62,.04,.92,.045,1.36),box('#ffffff',0,.985,.04,.92,.04,1.24),...[-1,1].flatMap(s=>[box('#ffd23a',s*.5,.62,.04,.02,.09,1.3)]),
  // the push handle and the step at the back
  ...[-1,1].map(s=>[bar(STEEL,[s*.42,.95,.64],[s*.42,1.03,.8],.027),bar(STEEL,[s*.36,.28,.66],[s*.36,.17,1.3],.03)]),bar(STEEL,[-.42,1.03,.8],[.42,1.03,.8],.027),...[-1,1].map(s=>bar(DARK,[s*.16,1.03,.8],[s*.38,1.03,.8],.038,12)),part(flatSlab(.84,.05,.5,.06,.015),'#ffd23a',[0,.175,1.1]),...[-.15,0,.15].map(z=>box('#d99a10',0,.203,1.1+z,.7,.008,.04)),
  // a bumper and a headlight
  part(slab(1.04,.12,.1,.05,.03),DARK,[0,.34,-.8]),part(rod(.1,.12,.1,16),'#ffd23a',[0,.8,-.78],[PI/2,0,0]),part(rod(.085,.085,.02,16),'#fffbe0',[0,.8,-.84],[PI/2,0,0])];
 // books in both sides of the cart
 let n=0;for(const y of[.325,.645]){for(const s of[-1,1]){let z=-.58;while(z<.62){const w=.07+noise(n*5.3)*.06,h=.2+noise(n*3.7)*.075;o.push(box(['#2f8bff','#ffb400','#23b26d','#a45cf0','#fff1d0','#e8454a','#ff7f3f'][n%7],s*.25,y+h/2,z+w/2,.34,h,w*.9));z+=w;n++}}}
 const m=new THREE.Mesh(join(o),shiny);m.castShadow=true;m.receiveShadow=true;tilt.add(m);
 const m2=new THREE.Mesh(new THREE.PlaneGeometry(.62,.2),new THREE.MeshStandardMaterial({map:texture(canvas(256,80,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#ff5a3c';x.font='56px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('LIBRARY',w/2,h/2+4)}))}));m2.position.set(0,.5,.712);tilt.add(m2);const back=new THREE.Mesh(join([box(RED,0,.63,.69,.92,.66,.03),box(RED,0,.63,-.7,.92,.66,.03)]),shiny);back.castShadow=true;tilt.add(back)}
const casterG=join([part(rod(.11,.11,.07,18).rotateZ(PI/2),DARK,[0,.11,.05]),part(rod(.05,.05,.08,12).rotateZ(PI/2),STEEL,[0,.11,.05]),...[-1,1].map(s=>box(STEEL,s*.055,.17,.035,.018,.16,.07)),box(STEEL,0,.25,.0,.13,.03,.13)]),casters=[[-.36,-.6],[.36,-.6],[-.36,.52],[.36,.52]].map(([x,z])=>{const m=new THREE.Mesh(casterG,shiny);m.position.set(x,0,z);m.castShadow=true;cart.add(m);return m});
const load=[];for(let i=0;i<CART.shelf;i++){const m=new THREE.Mesh(bookG,new THREE.MeshStandardMaterial({vertexColors:true,color:TINT[i%6],roughness:.5}));m.castShadow=true;m.visible=false;tilt.add(m);load.push({m,x:0,pop:0})}
const mag=new THREE.Mesh(magnetG,shiny);mag.position.set(0,.62,-1.0);mag.rotation.x=-PI/2;mag.scale.setScalar(1);tilt.add(mag);const goldStar=new THREE.Mesh(starG,stars.m.material);goldStar.castShadow=true;scene.add(goldStar);
// a giant paper airplane brings a fallen cart back
const plane=(()=>{const tri=(...p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();return g},P=[],nose=[0,-.05,-3.4];for(const s of[-1,1]){const a=[s*.14,0,2.2],b=[s*2,.12,2.5],k=[0,-.95,2.2];P.push(part(tri(nose,a,b),'#ffffff'),part(tri(nose,k,a),s>0?'#f1f5ff':'#dfe7f8'),part(tri([s*.1,.012,-2.2],[s*.75,.05,2.25],[s*.95,.06,2.28]),'#7fa4e8'))}const m=new THREE.Mesh(join(P),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8,emissive:'#8fa3cc',emissiveIntensity:.3}));m.castShadow=true;m.visible=false;scene.add(m);return m})();

/* ---------- the student, on the step at the back ---------- */
const SIZE=1.5,LU=.1125,LF=.0999,HEEL=.068,sh=V(),to=V(),el=V(),pole=V();let me=null;const flung=new THREE.Group();scene.add(flung);
async function student(l){const st=await makeStudent();await st.set(l||LOOK,breath);st.root.scale.setScalar(SIZE);st.root.rotation.y=PI;tilt.add(st.root);me={st,P:K.newPose(),A:K.newPose(),lean:0,cheer:0,wave:0,air:0,out:0,kick:0,panic:0}}
function reach(name,at){me.st.bones[name].getWorldPosition(sh);me.st.root.worldToLocal(sh);to.fromArray(at).sub(sh);const want=to.length(),n=Math.min(want,(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+n*n)/(2*n),h=Math.sqrt(Math.max(0,LU*LU-x*x));pole.set(name[0]==='L'?1:-1,-.55,-.5);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);return{u:el.toArray(),f:to.clone().multiplyScalar(n).sub(el).toArray(),far:Math.max(0,want-n),d:to.clone()}}
const toFig=(x,y,z,o)=>[-(x-o.x)/SIZE,(y-o.y)/SIZE,-(z-o.z)/SIZE];
const loose=t=>({hip:[0,0,0],hips:[-6,0,Math.sin(t*7)*6],chest:[-12,Math.sin(t*8)*10,0],head:[8,0,0],armL:{u:[.8,.5+Math.sin(t*13)*.3,Math.cos(t*13)*.4],f:[.5,.8,Math.cos(t*13)*.4]},armR:{u:[-.8,.5-Math.sin(t*13)*.3,-Math.cos(t*13)*.4],f:[-.5,.8,-Math.cos(t*13)*.4]},legL:{at:[.12,.13+Math.sin(t*11)*.05,.12*Math.sin(t*11)],pitch:30},legR:{at:[-.12,.13-Math.sin(t*11)*.05,-.12*Math.sin(t*11)],pitch:30}});
// riding: hands on the handle, shoes on the step, the body hangs out of the turn. One foot kicks free in a hard drift
function ridePose(t){const p=me,l=p.lean,rt=p.st.root,air=p.air;rt.position.set(0,STEP[1],STEP[2]);const o=rt.position,foot=s=>({at:[s*STEP[0]/SIZE,HEEL,.015],knee:[s*.35,.1,1],out:9}),q={hip:[-l*.075,-.055-Math.abs(l)*.02+air*.035,-.03-Math.abs(l)*.012],hips:[13,0,l*9],chest:[25+Math.abs(l)*5-air*6,l*9,l*20],head:[8,-l*16,-l*4],armL:{u:[.4,-.4,.8],f:[0,0,1]},armR:{u:[-.4,-.4,.8],f:[0,0,1]},legL:foot(1),legR:foot(-1)};
  const k=p.kick;if(k>.01){q.legR.at=[mix(-STEP[0]/SIZE,-.27,k),HEEL+.055*k,mix(.015,-.1,k)];q.legR.pitch=18*k;q.legR.out=9+16*k}else if(k<-.01){const j=-k;q.legL.at=[mix(STEP[0]/SIZE,.27,j),HEEL+.055*j,mix(.015,-.1,j)];q.legL.pitch=18*j;q.legL.out=9+16*j}
  const once=()=>{K.put(K.build(p.P,q),p.st.bones);rt.updateMatrixWorld(true)};once();const gl=toFig(-HANDLE[0],HANDLE[1]+.02,HANDLE[2]+.015,o),gr=toFig(HANDLE[0],HANDLE[1]+.02,HANDLE[2]+.015,o);
  // out of reach: the whole body comes along a little
  for(let i=0;i<3;i++){const a=reach('LeftArm',gl),b=reach('RightArm',gr),w=a.far>b.far?a:b;if(w.far<.001)break;q.hip=q.hip.map((v,k)=>v+w.d.getComponent(k)*w.far*1.15);once()}
  q.armL=reach('LeftArm',gl);const c=ease(p.wave);q.armR=reach('RightArm',gr);if(c>0){const n=t*9,A=[-.45,.85,.1],B=[-.15+Math.sin(n)*.2,1,.1],s=(v,w)=>{const L=Math.hypot(...v);return v.map((x,i)=>mix(x/L,w[i],c))};q.armR={u:s(q.armR.u,A),f:s(q.armR.f,B)}}
  p.far=Math.max(q.armL.far,q.armR.far||0);K.put(K.build(p.P,q),p.st.bones)}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,roll=null,muted=false;try{muted=localStorage.driftMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.4;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n;
  // small wheels rattling over the covers, and their squeal in a drift
  const mk=(type,f,q)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start();return{s,b,g}};roll={a:mk('lowpass',300,1),b:mk('bandpass',2300,9)}}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
let run=0,runT=0;
const SOUND={book:()=>{run=runT>0?Math.min(run+1,12):0;runT=1.1;const f=620*2**(run/12);tone(f,f*1.35,.1,.1,'triangle');hiss(1800,900,.05,.1,1)},close:()=>{hiss(900,3200,.22,.16,1.2);tone(880,1320,.14,.08,'triangle')},jump:()=>{hiss(500,1800,.3,.16,.8);tone(240,520,.24,.1,'triangle')},bump:()=>{tone(150,70,.12,.26);hiss(700,240,.1,.2)},land:()=>{tone(125,55,.14,.28);hiss(480,160,.14,.24)},rub:()=>{tone(320,190,.06,.09,'triangle');hiss(1500,700,.05,.07,1.5)},
  power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),card:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.26,.14,'triangle',i*.09)),good:()=>tone(740,1110,.16,.12,'triangle'),end:()=>tone(520,300,.2,.1,'triangle'),fell:()=>{tone(700,110,.9,.2,'triangle');hiss(900,240,.6,.12,.7)},back:()=>{hiss(300,1500,.6,.18,.8);tone(330,660,.5,.1,'triangle')},zone:()=>{for(let i=0;i<7;i++)tone(i%2?1320:1480,i%2?1300:1460,.09,.06,'square',i*.06)},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2))};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.driftMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
function rattle(G,on){if(!roll)return;const T=AC.currentTime+.04,c=G.c,v=(c.v0||0)/20,ride=on&&G.phase==='run'&&G.mode==='ride'&&!c.air&&!G.wait,s=clamp((Math.abs(c.slip)-.1)*2.4);roll.a.b.frequency.linearRampToValueAtTime(220+v*520,T);roll.a.g.gain.linearRampToValueAtTime(ride?.12+v*.16:0,T);roll.b.b.frequency.linearRampToValueAtTime(1900+s*700,T);roll.b.g.gain.linearRampToValueAtTime(ride?s*(G.at&&G.at.wet?.05:.16):0,T)}
// a small tune, played a little ahead of time. Every part of the school has its own key, and it gets faster with the cart
let beatAt=0,beat=0;const KEYS=[0,5,3,-2],LEAD=[0,4,7,12,11,7,4,7, 9,7,5,4,2,4,5,7],BASS=[0,-3,-7,-5],hz=n=>220*2**(n/12);
function music(G){if(!AC||muted||paused||G.phase!=='run')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(122+speed(G.far)*1.5)/2;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,k=KEYS[G.zone%4],i=beat%16,b=BASS[Math.floor(beat/16)%4];if(i%4===0||i%8===6)tone(hz(k+b-12),hz(k+b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.045,1,d,tune);if(i%8===0)tone(120,45,.12,.24,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.1,.8,d,tune);
    const n=LEAD[(i+Math.floor(beat/64)*3)%16];if(noise(beat%64+31)>.38)tone(hz(k+n+12),hz(k+n+12),len*1.2,.06,'square',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let shake=0,banner=0,best=0,beaten=false,fallAt=null,saver=0;
const WHAT={rails:['Pencil rails','You can\'t fall'],magnet:['Book magnet','Books fly to you'],gold:['Double points','']};
function happened(e,G){const c=G.c,x=X(c.u,c.v),z=Z(c.u,c.v),dx=(Math.sin(c.m))*(c.v0||0),dz=-Math.cos(c.m)*(c.v0||0);switch(e.k){
  case'book':{const l=load[(G.books-1+CART.shelf)%CART.shelf];l.pop=1;const i=e.t;if(e.n>1)say('Golden book','+15');for(let k=0;k<(e.n>1?14:4);k++)scrap(x+J(.8),c.y+1.4+J(.4),z+J(.8),e.n>1?'#ffd23a':'#fff6df',2.4,.14,.6,dx*.8,dz*.8);sound('book',30);break}
  case'close':say(e.n>1?'Close call x'+e.n:'Close call','+'+e.p);sound('close');me.cheer=.7;break;
  case'cleared':me.cheer=.8;break;case'jump':sound('jump');break;case'bump':sound('bump');shake=.16;break;
  case'land':sound('land',90);shake=Math.max(shake,clamp(e.v*.045,0,.4));if(e.long>.25)for(let i=0;i<9;i++)puff(x+J(1.4),c.y+.1,z+J(1.4),'#ffffff',.7,.45,dx*.4+J(3),.7,dz*.4+J(3),.5);break;
  case'rub':sound('rub',110);if(Math.random()<.5)scrap(x,c.y+.4,z,'#ffd23a',2.5,.1,.4,dx*.6,dz*.6);break;
  case'power':say(...WHAT[e.p]);sound('power');for(let i=0;i<22;i++)scrap(x+J(1),c.y+1.2+J(1),z+J(1),CONFETTI[i%5],4,.17,1,dx*.8,dz*.8);if(e.p==='rails')railT=0;break;
  case'end':sound('end');break;
  case'card':say('Library card','It saves you from one fall');sound('card');me.cheer=1.6;for(const l of load)l.fly=1;break;case'full':say('Full shelf','+'+e.p);sound('card');me.cheer=1.2;for(const l of load)l.fly=1;break;
  case'fell':sound('fell');fallAt={h:c.h,t:0};shake=.3;say(G.free?'Free retry':G.back?'Saved by your library card':'Off the shelf!','');break;
  case'back':fallAt=null;saver=1;railT=0;sound('back');camGlide=1;break;
  case'good':sound('good');break;case'taught':taught();say('You\'ve got it!','From here the cart pulls to one side. Keep it on the road');sound('zone');break;
  case'zone':{const Q=ZONES[e.zone%ZONES.length];if(!G.teach){say(Q.n,e.zone<ZONES.length?Q.tip:'Narrower and faster');if(e.zone)sound('zone')}break}
  case'over':sound('over');finish(G);break}}
const taught=()=>{try{localStorage.driftTaught='1'}catch(e){}};

/* ---------- the screen on top ---------- */
const CARD='<svg viewBox="0 0 48 34" aria-hidden="true"><rect width="48" height="34" rx="6" fill="#ffc62e"/><rect x="5" y="6" width="14" height="16" rx="3" fill="#fff"/><path d="M24 9h18M24 16h18M5 27h37" stroke="#7a4a00" stroke-width="3" stroke-linecap="round"/></svg>';
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=b&&b.length>8?2:1.2}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function hud(G,dt){set('points',G.teach?'Practice':G.points(),v=>$('points').textContent=v.toLocaleString('en-US'));set('far',G.teach?'':Math.floor(G.far),v=>$('far').textContent=v===''?'':v+' m');
  set('books',G.books,v=>{$('fill').style.width=v/CART.shelf*100+'%';$('count').textContent=v+' / '+CART.shelf;$('shelf').setAttribute('aria-label',v+' of '+CART.shelf+' books')});set('cards',G.cards,v=>$('card').classList.toggle('have',v>0));
  for(const k in G.power)set(k,Math.ceil(G.power[k]/POWERS[k]*50),v=>{$('p-'+k).hidden=!v;$('p-'+k).firstElementChild.style.width=v*2+'%'});set('gold2',G.power.gold>0,v=>$('points').classList.toggle('gold',v));
  set('hint',G.wait==='hold'?(touchy()?'Hold anywhere to turn right':'Hold Space to turn right'):G.wait==='free'?'Let go to turn left':'',v=>{$('hint').hidden=!v;$('hint').textContent=v;document.body.classList.toggle('hinted',!!v)});
  if(best&&!beaten&&!G.teach&&G.points()>best){beaten=true;say('New best','');sound('best')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){setTimeout(()=>{if(G===mine)$('banner').classList.remove('on')},240);const n=G.points(),info=`${Math.floor(G.far)} m, ${G.got} book${G.got===1?'':'s'}, reached the ${ZONES[G.zone%ZONES.length].n.toLowerCase().replace(/^the /,'')}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.driftBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},250);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},1900)}

/* ---------- controls: one button ---------- */
const keys=new Set(),fingers=new Set(),INPUT={hold:false},MINE=['Space','ArrowRight','ArrowUp','KeyD','KeyW'];let paused=false,G=null;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MINE.includes(c);if(mine)e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden){e.preventDefault();$('again').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(mine)keys.add(c)});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();fingers.clear()};
addEventListener('blur',()=>{letGo();if(G&&G.phase==='run'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='run'&&!title)pause(true)});
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse'){if(e.button)return}else document.body.classList.add('touch');fingers.add(e.pointerId)});
const up=e=>fingers.delete(e.pointerId);addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='run'||title))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{INPUT.hold=keys.size>0||fingers.size>0;return INPUT};

/* ---------- drawing one moment ---------- */
let title=true,camSnap=true,camGlide=0,railT=0,wheel=0,sway=0,swayV=0;const cam={x:0,y:0,z:0,d:1},look=V(),light=[1.7,2.4];let night=0;
function drawCart(G,dt,t){const c=G.c,p=me,go=(k,v,r)=>p[k]+=(v-p[k])*(1-Math.exp(-dt*r)),x=X(c.u,c.v),z=Z(c.u,c.v),st=p.st.root;let y=c.y;
  // a rescued cart comes down on the airplane, which folds away as soon as the wheels touch
  if(saver>0){const on=G.mode==='ready',k=on?ease(clamp(G.readyT/.9)):0;y+=k*5;plane.visible=on&&k>.02;plane.position.set(x,y-.02,z);plane.rotation.set(0,PI/4,Math.sin(t*3)*.05,'YXZ');plane.scale.setScalar(clamp(k*5));if(!on){saver=0;sound('land');for(let i=0;i<16;i++)scrap(x+J(2),y+.3,z+J(2),'#ffffff',4,.24,.8)}}else plane.visible=false
  cart.position.set(x,y,z);const slip=c.slip,L=clamp(c.w/4.2,-1,1);sway+=swayV*dt;swayV+=(-sway*90-swayV*9+c.w*7)*dt;
  if(fallAt){fallAt.t+=dt;const f=fallAt.t;cart.rotation.set(-f*2.4,-c.h,f*2.1*(L>=0?1:-1),'YXZ')}else{const ramp=G.at&&G.at.up&&!c.air?((G.at.d==='u'?c.u:c.v)>G.at.b-G.at.ramp?.22:0):c.air?clamp(c.vy*.045,-.25,.25):0;p.pitch=(p.pitch||0)+(ramp-(p.pitch||0))*(1-Math.exp(-dt*12));cart.rotation.set(p.pitch,-c.h,0,'YXZ')}
  tilt.rotation.z=clamp(sway*.07,-.12,.12);wheel+=(c.v0||0)*dt;for(const w of casters)w.rotation.y=(slip+(c.air?Math.sin(t*20)*.3:0));
  // the books already collected lie on top in two piles and wobble
  for(let i=0;i<load.length;i++){const l=load[i],on=i<G.books;l.pop=Math.max(0,l.pop-dt*4);if(l.fly>0&&!on){l.fly-=dt*1.6;l.m.visible=l.fly>0;const k=1-l.fly;l.m.position.y=1.1+Math.floor(i/2)*.235*.62+k*2.6;l.m.scale.setScalar(.62*(1-k));l.m.rotation.y+=dt*9;continue}l.fly=0;l.m.visible=on;if(!on)continue;const h=Math.floor(i/2),k=h/10,s=.62*(1+l.pop*.5);l.m.position.set((i%2?.23:-.23)+sway*.09*k*k,1.075+h*.235*.62+l.pop*.35,.04+(noise(i)-.5)*.06-k*.03);l.m.rotation.set(0,(noise(i+3)-.5)*.35+(i%2?PI:0),0);l.m.scale.setScalar(s)}
  mag.visible=G.power.magnet>0;mag.scale.setScalar(1+Math.sin(t*12)*.06);goldStar.visible=G.power.gold>0;goldStar.position.set(x,y+3.5+Math.sin(t*4)*.1,z);goldStar.rotation.y=t*3;
  go('lean',clamp(L*.75+slip*.75,-1,1),10);go('air',c.air?1:0,9);go('kick',G.wait?0:clamp((Math.abs(slip)-.2)*4)*Math.sign(slip)*(c.air?0:1),9);p.cheer=Math.max(0,p.cheer-dt);p.wave=clamp(p.wave+(p.cheer>.3?dt/.17:-dt/.3));   // the arm goes up and comes down, never in one jump
  if(fallAt){const f=fallAt.t;if(st.parent!==flung){flung.add(st);st.position.set(0,-.62*SIZE,0);p.fx=x;p.fy=y+1.6;p.fz=z;p.fvy=6.5}p.fvy-=17*dt;p.fy+=p.fvy*dt;p.fx+=Math.sin(c.m)*(c.v0||0)*.55*dt;p.fz-=Math.cos(c.m)*(c.v0||0)*.55*dt;flung.scale.setScalar(BIG);flung.position.set(p.fx,p.fy,p.fz);flung.rotation.set(-f*3.1,-fallAt.h,f*1.2,'YXZ');K.put(K.build(p.P,loose(f)),p.st.bones)}
  else{if(st.parent!==tilt){tilt.add(st)}st.rotation.y=PI;cart.updateMatrixWorld(true);ridePose(t)}
  if(!title&&!paused&&G.mode==='ride'&&!c.air&&!G.wait&&dt>0){const s=Math.abs(slip);if(s>.13){for(const q of[2,3]){const w=casters[q].getWorldPosition(sh);if(marks.length>=MARKS)marks.shift();marks.push({x:w.x,y:c.y+.03,z:w.z,a:-c.m,l:Math.max(.25,(c.v0||9)*dt*1.25),t:2.4,c:G.at&&G.at.wet?wetM[G.at.id%4].color:null,p:G.at})}if(Math.random()<s*1.3)puff(sh.x+J(.5),c.y+.12,sh.z+J(.5),G.at&&G.at.wet?wetM[G.at.id%4].color:'#ffffff',.5,.45,J(1.5),.6,J(1.5)+2,.45)}}}
function rise(v,G){const p=v.p,pass=G.far-(p.s+(p.b-p.a)),k=1-ease((p.s-G.far-44)/22),out=pass>13&&p!==G.at?pass-13:0;return[(k-1)*9,out>0?-out*out*.05-out*.12:0]}
const inPiece=(p,u,v,m)=>{const a=p.d==='u'?u:v,c=p.d==='u'?v:u;return a>p.a-m&&a<p.b+m&&Math.abs(c-p.c)<p.w/2+m};
function drawRoad(G,t,dt){for(const p of G.pieces){if(p.s>G.far+72)continue;if(p.gate===undefined&&p.zone>0&&!p.ruler&&!p.up){const i=G.pieces.indexOf(p),b=G.pieces[i-1];if(b&&b.zone!==p.zone)p.gate=p.zone}if(!views.has(p))views.set(p,buildPiece(p,G))}
  for(const v of[...views.values()]){const p=v.p,[a,b]=rise(v,G);if(!G.pieces.includes(p)||b<-26){if(!G.pieces.includes(p))dropPiece(v);else v.g.visible=false;continue}v.y=a+b;v.g.visible=true;v.g.position.y=v.home.y+v.y;v.g.rotation.z=b<0?b*.012*(p.id%2?1:-1):0;
    for(const e of v.decor){if(e.k==='giant'){giants.put(e.x,e.y+v.y,e.z,0,e.ry,0,e.w,e.h,e.d,e.c);continue}if(e.ok===undefined||t>e.look){e.ok=clear(e,G)&&apart(e,v);e.look=t+.4}if(!e.ok)continue;const y=e.y+v.y*.6+Math.sin(t*.7+e.t)*.3,s=e.s,ry=e.ry+(e.k==='bball'?t*.5:0);decor[e.k].put(e.x,y,e.z,0,ry,e.rz,s);if(e.k==='pot')decor.potc.put(e.x,y,e.z,0,ry,e.rz,s,s,s,e.c);if(e.k==='lamp'||e.k==='moon')if(night>.3)decor.glow.put(e.x,y+(e.k==='lamp'?.5:0)*s,e.z+1,-.8,0,0,6*s*night)}
    if(p.wet)for(const s of[1]){const c=s*(p.w/2-.45),[u,w]=p.d==='u'?[p.a+1.1,p.c+c]:[p.c+c,p.a+1.1];wetSigns.put(X(u,w),p.y+v.y,Z(u,w),0,TURN[p.d]+.25,0,1.15)}
    // pencil rails stand up along every free edge near the cart
    const on=G.power.rails>0;if(on||railT>0){if(Math.abs(p.s-G.far)<46&&b===0){v.fence??=[];if(!v.fence.length||v.seen!==G.pieces.length){v.seen=G.pieces.length;v.fence=[];const put=(a,c)=>{const[u,w]=p.d==='u'?[a,c]:[c,a];if(!G.pieces.some(q=>q!==p&&inPiece(q,u,w,.12)))v.fence.push([X(u,w),Z(u,w),p.d==='u'?u:w])};for(let a=p.a+.3;a<p.b;a+=.62)for(const s of[-1,1])put(a,p.c+s*(p.w/2-.16));for(let c=-p.w/2+.4;c<p.w/2;c+=.62){if(!p.up)put(p.b-.16,p.c+c)}}
      const f=railT;for(let i=0;i<v.fence.length;i++){const q=v.fence[i],k=ease(f*1.6-noise(i)*.4),y=heightAt(p,q[2]),wob=on&&G.power.rails<1.4?Math.sin(t*30+i)*.05:0;if(k>0)posts.put(q[0],y+v.y-1.3*(1-k),q[1],wob,0,wob,1,1,1,PENCILS[(i+p.id)%5])}}}}
  railT=clamp(railT+(G.power.rails>0?dt*2.4:-dt*3));
  for(const o of G.things){if(o.gone)continue;const[u0,v0]=G.where(o),u=o.pu??u0,v=o.pv??v0,x=X(u,v),z=Z(u,v),far=Math.hypot(x-cam.x,z-cam.z);if(far>62)continue;let lift=0;for(const q of views.values())if(inPiece(q.p,u0,v0,0)){lift=q.y;break}if(lift<-8)continue;const y=o.y+lift;
    if(o.k==='book'){const f=o.fly?Math.sin(clamp(o.fly*2)*PI)*1.2:0,b=.95+f+Math.sin(t*3+o.id)*.08;books.put(x,y+b,z,.5,t*1.7+o.id,0,o.gold?1.35:1.12,o.gold?1.35:1.12,o.gold?1.35:1.12,o.gold?GOLD:TINT[o.tint]);if(!o.fly)pads.put(x,y+.045,z,0,0,0,1.5,1,1.5,o.gold?GOLD:plainC)}
    else if(o.k==='power'){const b=y+1.15+Math.sin(t*3+o.id)*.1,k={rails:bundles,magnet:magnets,gold:stars}[o.p];k.put(x,b,z,0,Math.sin(t*2+o.id)*.9,0,1.55);pads.put(x,y+.05,z,0,0,0,3.1+Math.sin(t*5)*.25,1,3.1+Math.sin(t*5)*.25,TINT[{rails:3,magnet:0,gold:3}[o.p]])}
    else if(o.k==='bump'){const ry=TURN[o.d],w=o.w-.1,c=PENCILS[o.id%5],dx=Math.cos(ry),dz=-Math.sin(ry),L=w-1.0;pencils.put(x-dx*.0,y+.12,z,0,ry,0,L,.34,.34,c);tips.put(x+dx*L/2,y+.12,z+dz*L/2,0,ry,0,.4,.34,.34);rubbers.put(x-dx*L/2,y+.12,z-dz*L/2,0,ry,0,.4,.34,.34)}}
  for(let i=marks.length;i--;){const m=marks[i];m.t-=dt;if(m.t<=0){marks.splice(i,1);continue}if(views.get(m.p)&&views.get(m.p).y<-.02)continue;markM.put(m.x,m.y,m.z,0,m.a,0,Math.min(1,m.t)*1.1,1,m.l,m.c||plainC)}}
function draw(G,dt,t){const c=G.c;drawCart(G,dt,t);drawRoad(G,t,dt);
  // the camera never turns. It looks a little ahead, and stays above the road when the cart falls
  const tall=clamp(1.5/camera.aspect,.86,1.75),k=camSnap?1:1-Math.exp(-dt*(camGlide>0?4:9)),fx=X(c.u,c.v)+(title?.5:Math.sin(c.m)*2.6/tall),fz=Z(c.u,c.v)-(title?-.5:tall>1.2?7:4.2),fy=fallAt?G.at.y-clamp(fallAt.t*1.2,0,1.4):c.air?mix(c.y,G.at.y,.6):c.y;camGlide=Math.max(0,camGlide-dt);cam.x+=(fx-cam.x)*k;cam.z+=(fz-cam.z)*(camSnap||title?1:1-Math.exp(-dt*(camGlide>0?4:14)));cam.y+=(fy-cam.y)*(camSnap?1:1-Math.exp(-dt*4));
  const want=(title?8.6:21.5+(speed(G.far)-CART.fast)*.3)*tall;cam.d=camSnap?want:cam.d+(want-cam.d)*(1-Math.exp(-dt*2.5));camSnap=false;shake=Math.max(0,shake-dt*1.6);const sh2=CALM?0:shake*shake*.7;
  look.set(cam.x+J(sh2),cam.y+(title?1.0:.3)+J(sh2),cam.z);if(title)camera.position.set(look.x-cam.d*.98,look.y+cam.d*.3,look.z+cam.d*.02);else camera.position.set(look.x,look.y+cam.d*.78,look.z+cam.d*.7);camera.lookAt(look);camera.fov=40;camera.updateProjectionMatrix();sky.position.copy(camera.position);
  const st=styleOf(G.zone),ks=title||!dt?1:1-Math.exp(-dt*1.3),U=skyM.uniforms;U.a.value.lerp(st.sky[0],ks);U.b.value.lerp(st.sky[1],ks);U.c.value.lerp(st.sky[2],ks);light[0]+=(st.hemi-light[0])*ks;light[1]+=(st.sun-light[1])*ks;night+=((st===STYLE.night?1:0)-night)*ks;U.n.value=night;scene.fog.color.copy(U.c.value).lerp(U.b.value,.25);scene.fog.near=cam.d+22;scene.fog.far=cam.d+72;hemi.intensity=light[0];sun.intensity=light[1];sun.color.lerp(st.sunc,ks);clouds.m.material.color.setScalar(1-night*.62);clouds.m.material.emissiveIntensity=.5-night*.34;
  outside(cam.x,cam.z,cam.y,t);
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vy-=12*dt;s.vx*=1-dt*1.2;s.vz*=1-dt*1.2;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.k;scrapM.put(s.x,s.y,s.z,s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}
  for(const a of all)a.done();
  let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  sun.target.position.set(Math.round(cam.x*2)/2,Math.round(cam.y*2)/2,Math.round(cam.z*2)/2-2);sun.position.copy(sun.target.position).add(P3.set(-9,22,7));R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(20*PI/180)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false;
// the rules move in steps of 1/60 s and the screen may not, so the cart is drawn between its last two places
const Q=['u','v','y','h','m'],from={},real={};
function advance(dt){clock+=paused?0:dt;runT-=dt;if(!title&&!paused){const I=input();left=Math.min(left+dt,.1);while(left>=1/60-1e-6){for(const q of Q)from[q]=G.c[q];G.step(1/60,I);left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G)}
  const c=G.c,between=!title&&!hold&&!paused&&from.u!==undefined&&Math.hypot(c.u-from.u,c.v-from.v)<1.5,k=clamp(left*60);
  if(between)for(const q of Q){real[q]=c[q];c[q]=mix(from[q],c[q],k)}
  draw(G,paused?0:dt,clock);if(between)Object.assign(c,real);rattle(G,!title&&!paused);if(!title)hud(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){for(const v of[...views.values()])dropPiece(v);scraps.length=puffs.length=marks.length=0;fallAt=null;saver=0;railT=0;sway=swayV=0;for(const l of load)l.fly=l.pop=0;camSnap=true;camGlide=0;left=0;for(const q of Q)delete from[q];if(me)Object.assign(me,{lean:0,cheer:0,wave:0,air:0,kick:0,pitch:0})}
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.driftBest||0;known=best>0||localStorage.driftTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');wipe();G=newGame(Math.random,{teach:!known});beaten=false;beat=0;night=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];G.start();letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);$('card').innerHTML=CARD;if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);await student(HOST&&HOST.look);bar(.8);G=newGame(Math.random,{teach:true});G.start();G.c.v=6;G.books=9;G.events.length=0;
    // everything is drawn once now, so nothing has to be prepared in the middle of a ride
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}plane.visible=mag.visible=goldStar.visible=true;const warm=[];for(const m of[...Object.values(topM),...Object.values(lineM),...wetM,...gateM,rulerM,pageM,plainM]){const q=new THREE.Mesh(m.vertexColors?bookG:cube,m);q.receiveShadow=q.castShadow=true;q.position.y=-300;scene.add(q);warm.push(q)}await programs(R,scene,camera);R.render(scene,camera);warm.forEach(q=>scene.remove(q));bar(1);draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/drift: stop the clock and step it by hand
if(QS.has('test'))window.DRIFT={get G(){return G},set G(g){wipe();G=g},THREE,begin,advance,INPUT,quality:l=>{settled=true;quality(l)},R,scene,camera,cart,tilt,load,views,SIZE,HANDLE,STEP,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier},pace};
