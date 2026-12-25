/* The look, the sound and the controls of Trick School. What the tricks do is decided in trick-rules.js; this draws it.
   One tile is 1, x goes right, y goes up, and the student walks at z 0. A level is a school with its front taken off: walls and floors reach from BACK to FRONT.
   A loose piece of the floor must look like all the rest, so both are made by boxes(). Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251611';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251611';
import * as K from './rumble-pose.js?v=202612251611';
import {newGame,PLACES,POWERS,LEVELS,W,H,FL,CE,ME} from './trick-rules.js?v=202612251611';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
const BACK=-1.25,FRONT=.85,GOLD='#ffc62e';
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0f24');
const camera=new THREE.PerspectiveCamera(26,1.6,5,90);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',2.0),sun=new THREE.DirectionalLight('#fff4dc',2.2);sun.castShadow=true;sun.position.set(W/2-6,H/2+9,17);sun.target.position.set(W/2,H/2,0);Object.assign(sun.shadow.camera,{left:-14,right:14,top:9,bottom:-9,near:2,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.lengthSq()?d.normalize():V(0,1,0)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const move=(ps,x,y,z=0,s=1)=>ps.flat(5).map(g=>{if(s!==1)g.scale(s,s,s);return g.translate(x,y,z)});
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o}),solid=paint(),shiny=paint({roughness:.35}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const mesh=(ps,m=solid,cast=true)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;return o};

/* ---------- how each part of the school looks ---------- */
const LOOKS={hall:{wall:'#a9c4ee',low:'#5f82c6',front:'#4b5a9c',floor:'#dcc99c',line:'#fff0c4',props:['board','window','board','pictures']},
  lockers:{wall:'#a8dcc8',low:'#4f9e88',front:'#2f6b6a',floor:'#d5dde2',line:'#f2ffff',props:['banner','window','gauge','window']},
  gym:{wall:'#f0cd90',low:'#c07d42',front:'#8a5140',floor:'#e6a964',line:'#fff0c4',props:['hoop','banner','window','hoop']},
  library:{wall:'#d8b898',low:'#94613f',front:'#6d4656',floor:'#c08a54',line:'#ffe6b8',props:['window','pictures','board','window']},
  lab:{wall:'#b9c8f2',low:'#7068b8',front:'#4a4486',floor:'#ccd8e2',line:'#f2f4ff',props:['gauge','board','window','gauge']},
  office:{wall:'#c98a94',low:'#7e3f56',front:'#5c3050',floor:'#c48f5c',line:'#ffe3b0',props:['pictures','window','masks','pictures']}};
const sign=(k,r,z=.03)=>new THREE.ExtrudeGeometry(starShape(r*1.15),{depth:z,bevelEnabled:false});   // the star on a banner

/* ---------- the walls and floors ---------- */
class Mesher{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  quad(a,b,c,d,n,color,uv){const o=this.p.length/3;[a,b,c,d].forEach((p,k)=>{this.p.push(...p);this.n.push(...n);this.u.push(...uv[k]);this.c.push(color.r,color.g,color.b)});this.i.push(o,o+1,o+2,o,o+2,o+3)}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(this.i);return g}}
const speck=(x,w,h,n,l,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=l[i%l.length];x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*s,1+Math.random()*s)}};
const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// bricks for the cut front, boards for the floors. Both nearly white, so the color of the room shows
const brickT=rep(texture(canvas(256,256,(x,w,h)=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=-1;i<5;i++){x.fillStyle=['#fff','#efefef','#f7f7f7','#e4e4e4'][(r*3+i*5+8)%4];x.fillRect(i*64+(r%2?32:0)+2,r*32+2,60,28)}speck(x,w,h,200,['rgba(0,0,0,.05)','rgba(255,255,255,.3)'],4)})));
const boardT=rep(texture(canvas(256,256,(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=['#fff','#ececec','#f8f8f8','#e2e2e2'][i];x.fillRect(0,i*64,w,64);x.fillStyle='rgba(60,30,10,.3)';x.fillRect(0,i*64,w,2);x.fillRect((i*89)%w,i*64,2,64);x.strokeStyle='rgba(90,50,20,.1)';x.lineWidth=2;for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,i*64+10+k*14);x.bezierCurveTo(90,i*64+6+k*14,170,i*64+16+k*14,256,i*64+10+k*14);x.stroke()}}})));
const frontM=new THREE.MeshStandardMaterial({map:brickT,vertexColors:true,roughness:.9}),floorM=new THREE.MeshStandardMaterial({map:boardT,vertexColors:true,roughness:.55});
const S4=.25,wallC=canvas(1280,704,()=>{}),wallT=texture(wallC),wallM=new THREE.MeshStandardMaterial({map:wallT,roughness:.95});
/* one box of the school: bricks in front, boards on top. The bricks go on from one box to the next, so a loose piece of the floor looks like all the rest. o: moved back to 0,0 by x,y when it is a thing of its own */
function boxes(l,L,front=FRONT,back=BACK){const f=new Mesher(),t=new Mesher(),fc=new THREE.Color(L.front),dk=fc.clone().multiplyScalar(.7),tc=new THREE.Color(L.floor),trim=[];
  for(const b of l){const{x,y,w,h}=b,X=x+w,Y=y+h,F=b.front??front,B=back,s=S4;f.quad([x,y,F],[X,y,F],[X,Y,F],[x,Y,F],[0,0,1],fc,[[x*s,y*s],[X*s,y*s],[X*s,Y*s],[x*s,Y*s]]);
    f.quad([X,y,F],[X,y,B],[X,Y,B],[X,Y,F],[1,0,0],fc,[[F*s,y*s],[B*s,y*s],[B*s,Y*s],[F*s,Y*s]]);f.quad([x,y,B],[x,y,F],[x,Y,F],[x,Y,B],[-1,0,0],fc,[[B*s,y*s],[F*s,y*s],[F*s,Y*s],[B*s,Y*s]]);f.quad([x,y,B],[X,y,B],[X,y,F],[x,y,F],[0,-1,0],dk,[[x*s,0],[X*s,0],[X*s,.5],[x*s,.5]]);
    if(b.top!==false){t.quad([x,Y,F],[X,Y,F],[X,Y,B],[x,Y,B],[0,1,0],tc,[[x*s,0],[X*s,0],[X*s,.525],[x*s,.525]]);let e=x;for(const c of l.filter(c=>c.y<Y+.01&&c.y+c.h>Y+.1&&c.x<X&&c.x+c.w>x).sort((p,q)=>p.x-q.x)){if(c.x>e+.01)trim.push(box(L.line,(e+c.x)/2,Y-.055,F+.012,c.x-e,.11,.05));e=Math.max(e,c.x+c.w)}if(X>e+.01)trim.push(box(L.line,(e+X)/2,Y-.055,F+.012,X-e,.11,.05))}}
  const o=[new THREE.Mesh(f.geo(),frontM)];if(t.i.length)o.push(new THREE.Mesh(t.geo(),floorM));if(trim.length)o.push(mesh(trim));for(const m of o){m.castShadow=!!l[0]?.cast;m.receiveShadow=true}return o}   // the floor throws no shade: it would show where its pieces meet
function paintWall(Q,L){const x=wallC.getContext('2d'),u=64,w=wallC.width,h=wallC.height,low=new THREE.Color(L.low);x.fillStyle=L.wall;x.fillRect(0,0,w,h);const fy=h-FL*u;
  for(let i=0;i<W*2;i++){x.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(0,0,0,.03)';x.fillRect(i*32,0,32,fy)}
  x.fillStyle='#'+low.getHexString();x.fillRect(0,fy-74,w,74);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,fy-80,w,6);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,fy-74,w,3);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,fy-9,w,9);x.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<W;i++)x.fillRect(i*u+(i%2?0:u-2),fy-70,2,60);
  let g;const top=h-CE*u;g=x.createLinearGradient(0,top,0,top+60);g.addColorStop(0,'rgba(10,8,40,.5)');g.addColorStop(1,'rgba(10,8,40,0)');x.fillStyle=g;x.fillRect(0,top,w,60);
  for(const s of[0,1]){const a=s?w-u:u,e=s?a-46:a+46;g=x.createLinearGradient(a,0,e,0);g.addColorStop(0,'rgba(10,8,40,.42)');g.addColorStop(1,'rgba(10,8,40,0)');x.fillStyle=g;x.fillRect(s?w-u-46:u,0,46,h)}
  speck(x,w,h,700,['rgba(0,0,0,.03)','rgba(255,255,255,.05)'],5);wallT.needsUpdate=true}
/* what hangs on the back wall */
const P5=['#e8505b','#f7b733','#3fae7a','#4a90e2','#a86be0'],pick=(l,n)=>l[Math.floor(noise(n)*l.length)%l.length];
const PROPS={
  board:n=>({w:2.3,h:1.9,g:[part(slab(2.2,1.3,.1,.05,.02),'#9a6a3c',[0,1.35,-.4]),box('#d9b27c',0,1.35,-.345,2.04,1.14,.01),...[0,1,2,3,4].map(i=>[box(pick(['#fff','#ffe9a8','#bfe6ff','#ffc9d4'],n+i),-.78+i*.4+(noise(n+i)-.5)*.1,1.35+(noise(n+i*3)-.5)*.5,-.335,.32,.42,.012,0,(noise(n+i*7)-.5)*.3),part(ball,'#e8505b',[-.78+i*.4,1.35+(noise(n+i*3)-.5)*.5+.17,-.32],[0,0,0],[.03,.03,.03])])]}),
  window:n=>({w:1.9,h:2.1,moon:1,g:[part(slab(1.8,1.5,.1,.06,.02),'#eef2ff',[0,1.3,-.42])],lit:[box('#8fd6ff',0,1.3,-.365,1.56,1.26,.01),part(ball,'#fff3c4',[.35,1.62,-.355],[0,0,0],[.18,.18,.01]),...[0,1,2,3,4,5].map(i=>part(ball,'#ffffff',[(i<3?-.42:.3)+(i%3)*.15,(i<3?1.5:.98)+(i%3===1?.05:0),-.357],[0,0,0],[.13,.075+(i%3===1?.03:0),.004]))],g2:[box('#eef2ff',0,1.3,-.35,.07,1.28,.05),box('#eef2ff',0,1.3,-.35,1.6,.07,.05),box('#dfe6fb',0,.52,-.3,1.95,.09,.3)]}),
  pictures:n=>({w:2.2,h:2.1,g:[0,1].map(i=>{const x=i?.58:-.55,y=1.5-i*.12;return[part(slab(.95,i?.8:1,.07,.02,.015),['#f7b733','#4a90e2'][i],[x,y,-.42]),box('#fffdf4',x,y,-.38,.78,i?.63:.83,.01),part(ball,P5[(i+2)%5],[x-.1,y+.1,-.372],[0,0,0],[.18,.18,.01]),part(ball,P5[(i*2+4)%5],[x+.13,y-.12,-.368],[0,0,0],[.22,.13,.01])]})}),
  hoop:()=>({w:1.8,h:2.5,g:[part(slab(1.5,1.0,.08,.06,.02),'#ffffff',[0,1.9,-.4]),box('#e8505b',0,1.72,-.35,.6,.05,.01),box('#e8505b',0,2.08,-.35,.6,.05,.01),box('#e8505b',-.28,1.9,-.35,.05,.4,.01),box('#e8505b',.28,1.9,-.35,.05,.4,.01),part(ring(.26,.03,22),'#ff6a2f',[0,1.55,-.05],[PI/2,0,0]),...Array.from({length:8},(_,i)=>{const a=i/8*TAU;return bar('#f4f6fa',[Math.cos(a)*.25,1.53,-.05+Math.sin(a)*.25],[Math.cos(a+.35)*.15,1.15,-.05+Math.sin(a+.35)*.15],.012,4)})]}),
  banner:n=>({w:1.4,h:2.4,g:[bar('#d9b24a',[-.6,2.3,-.4],[.6,2.3,-.4],.04),part(new THREE.ExtrudeGeometry(new THREE.Shape([[-.5,0],[.5,0],[.5,-1.35],[0,-1.05],[-.5,-1.35]].map(p=>new THREE.Vector2(...p))),{depth:.03,bevelEnabled:false}),pick(['#e8505b','#3f7fd0','#2f9a6a'],n),[0,2.28,-.42]),part(sign('3',.27),'#ffe08a',[0,1.75,-.385])]}),
  gauge:()=>({w:1.6,h:1.9,g:[part(slab(1.4,1.3,.25,.05,.03),'#4d5674',[0,1.2,-.35]),...[-.36,.36].map((x,i)=>[part(rod(.23,.23,.05,20),'#ffffff',[x,1.45,-.21],[PI/2,0,0]),bar('#e8505b',[x,1.45,-.17],[x+.1-i*.2,1.58,-.17],.015)]),...[0,1,2,3].map(i=>[box('#262c42',-.42+i*.28,.92,-.21,.13,.3,.03),box(P5[i],-.42+i*.28,.92+(i%2?.08:-.08),-.17,.1,.1,.06)])]}),
  masks:()=>({w:1.7,h:2.1,g:[['#ffe08a',-.36,1.6,1],['#9fd3ff',.36,1.35,-1]].map(([c,x,y,s])=>[part(ball,c,[x,y,-.4],[0,0,0],[.34,.42,.1]),...[-1,1].map(e=>part(ball,'#38203c',[x+e*.13,y+.1,-.31],[0,0,0],[.06,.05,.02])),part(ring(.14,.03,14,PI),'#38203c',[x,y-.12*s-.04,-.31],[0,0,s>0?PI:0])])})};
function hang(Q,L){const g=[],lit=[],busy=[...Q.signs.map(q=>[q[0],1.9]),...(Q.star?[[Q.star[0],.9]]:[]),...Q.st.filter(b=>b.k==='block').map(b=>[b.x+b.w/2,b.w/2+.3])];let n=Q.def.place*9+Q.def.n1*3+1,k=Q.def.n1,at=1.5;while(at<18){n+=1.37;const kind=L.props[k++%L.props.length],q=PROPS[kind](n),end=at+q.w,cx=at+q.w/2;if(end>18.7)break;if(busy.some(([b,r])=>cx-q.w/2<b+r&&cx+q.w/2>b-r)){at+=.7;continue}g.push(move(q.g,cx,FL+3.0,BACK+.42));if(q.g2)g.push(move(q.g2,cx,FL+3,BACK+.42));if(q.lit)lit.push(move(q.lit,cx,FL+3,BACK+.42));at=end+1+noise(n+3)*1.6}return{g,lit}}

/* ---------- copies of one shape ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=false){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=shadow;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}),40),goldC=new THREE.Color(GOLD);
const shade=many(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#140f2e',transparent:true,opacity:.28,depthWrite:false}),4);
const drops=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),170),orbs=many(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.6}),110);
const starShape=(r,a=.5)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const q=i/10*TAU+PI/2,e=(i%2?a:1)*r;s[i?'lineTo':'moveTo'](Math.cos(q)*e,Math.sin(q)*e)}return s},starG=new THREE.ExtrudeGeometry(starShape(.3),{depth:.08,bevelThickness:.03,bevelSize:.03,bevelSegments:2}).translate(0,0,-.04);
const starM=many(starG,new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),2,true),glint=many(new THREE.ShapeGeometry(starShape(1,.32)),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,depthWrite:false}),30);

/* ---------- the things. Every one is drawn from its lower left corner ---------- */
const PENS=['#ffc62e','#e2504a','#3fae6c','#3f86e0','#ff8a3c'],BOOKC=['#d8483f','#2f7fd0','#2fa06a','#8a56c8','#e07a2c','#efe0ba'];
const pencilRow=q=>{const n=Math.max(2,Math.round(q.w/.29)),d=q.w/n,r=d*.46,o=[],s=q.down?-1:1,tip=q.h;for(let row=0;row<2;row++)for(let i=0;i<n;i++){const x=d*(i+.5),z=row?.32:-.34,c=PENS[(i*2+row*3+Math.floor(q.x))%5],H=tip-(row?.05:0),y=v=>q.down?q.h-v:v;o.push(part(new THREE.CylinderGeometry(r,r,H-.3+.9,6),c,[x,y((H-.3-.9)/2),z]),part(new THREE.CylinderGeometry(s>0?.045:r,s>0?r:.045,.24,6),'#f4d3a0',[x,y(H-.18),z]),part(new THREE.CylinderGeometry(s>0?0:.046,s>0?.046:0,.07,6),'#2a2d38',[x,y(H-.03),z]))}return o};
const vents=(x,y,w,z,n=3,c='#22305a')=>Array.from({length:n},(_,i)=>box(c,x,y+i*.09,z,w,.032,.012));
const BALLM=(()=>{const t=texture(canvas(512,256,(x,w,h)=>{x.fillStyle='#ee7d2b';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(150,60,10,.2)':'rgba(255,190,120,.2)';x.fillRect(noise(i)*w,noise(i+.5)*h,2,2)}x.strokeStyle='#3a2015';x.lineWidth=6;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);for(const X of[0,w/2,w]){x.moveTo(X,0);x.lineTo(X,h)}x.stroke();for(const X of[w/4,w*3/4]){x.beginPath();x.ellipse(X,h/2,w*.1,h*.36,0,0,TAU);x.stroke()}}));return new THREE.MeshStandardMaterial({map:t,roughness:.65})})();
const LOCK=['#3f7fd6','#d9534f','#2fa06a','#e0a030'];
const MAKE={
  floor:(q,L)=>{const g=new THREE.Group();g.add(...boxes([{...q,y:-16,h:q.y+q.h+16}],L));g.children.forEach(m=>m.position.set(-q.x,-q.y,0));return g},
  ceil:(q,L)=>{const g=new THREE.Group();g.add(...boxes([{...q,top:false,front:FRONT-.03,cast:1}],L));g.children.forEach(m=>m.position.set(-q.x,-q.y,0));return g},
  plat:(q,L)=>{const g=new THREE.Group(),w=q.w,h=q.h;g.add(mesh([part(slab(w,h-.12,1.55,.07,.03),L.front,[w/2,(h-.12)/2,-.2]),part(slab(w,.14,1.62,.04,.02),L.floor,[w/2,h-.07,-.2]),box(L.line,w/2,h-.07,.62,w-.06,.08,.02),...[-1,1].map(s=>part(rod(.07,.07,.03,14).rotateX(PI/2),L.line,[w/2+s*(w/2-.2),(h-.12)/2,.59]))]));return g},
  locker:q=>{const{w,h}=q,c=LOCK[Math.floor(q.x)%4],o=[part(slab(w,h,1.25,.05,.03),c,[w/2,h/2,-.12]),box('#22305a',w/2,h/2,.51,.025,h-.12,.01)];for(const s of[-1,1]){const x=w/2+s*w/4;o.push(part(slab(w/2-.08,h-.12,.05,.03,.012),c,[x,h/2,.52]),...vents(x,h-.42,w*.28,.555),box('#eef2fb',x-s*w*.15,h*.45,.565,.05,.18,.04),box('#eef2fb',x,h-.62,.553,.2,.1,.01))}return mesh(o)},
  bench:q=>{const{w,h}=q;return mesh([0,1,2].map(i=>part(slab(w-i*.06,h*.27,1.3-i*.06,.03,.02),i%2?'#f0c07a':'#d9954e',[w/2,h*(.14+i*.275),-.1])).concat([part(slab(w-.1,h*.2,1.2,.08,.04),'#4a90e2',[w/2,h*.9,-.1])]))},
  book:q=>{const{w,h}=q,o=[],n=Math.round(h/.36),t=h/n;for(let i=0;i<n;i++){const k=noise(i*3+q.x),b=w-.02-k*.16,x=w/2+(noise(i+q.x*2)-.5)*(w-b),c=BOOKC[(i*2+Math.floor(q.x))%5],y=t*(i+.5);o.push(part(slab(b,t*.96,1.25,.03,.015),c,[x,y,-.12]),box('#fbf3dc',x+b/2-.02,y,-.12,.05,t*.6,1.18),box('#ffe6a8',x-b*.3,y,.512,.05,t*.8,.012),box('#ffe6a8',x+b*.3,y,.512,.05,t*.8,.012),box('#ffe6a8',x,y,.512,b*.3,t*.2,.012))}
    if(h>3)for(const s of[-1,1])o.push(box('#8a5a30',w/2+s*w*.3,h/2,.53,.07,h+.02,.02),bar('#c98f52',[w/2+s*w*.3,h,-.1],[w/2+s*w*.3,h+4.2,-.1],.045));return mesh(o)},
  shelf:q=>{const{w,h}=q,o=[part(slab(w,h,1.3,.04,.02),'#7a4a2c',[w/2,h/2,-.14])],n=6,H=(h-.2)/n;for(let k=0;k<n;k++){const y=.1+k*H;o.push(box('#4a2c1a',w/2,y+H/2,.512,w-.2,H-.12,.02));let x=.14,i=0;while(x<w-.24){const b=.1+noise(k*17+i)*.1,t=(H-.2)*(.65+noise(k*5+i*3)*.33);if(noise(k*11+i*7)>.08)o.push(box(BOOKC[Math.floor(noise(i*5+k*3)*6)],x+b/2,y+.06+t/2,.53,b*.9,t,.06));x+=b;i++}o.push(box('#a8703f',w/2,y,.55,w,.1,.08))}return mesh(o)},
  pencils:q=>mesh(pencilRow(q)),
  ball:q=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(q.r,q.r>1?40:26,q.r>1?26:18),BALLM);m.castShadow=true;const f=new THREE.Group();f.position.set(q.r,q.r,q.r>.8?-.2:0);f.scale.z=q.r>.8?.6:1;f.add(m);g.add(f);g.userData.ball=m;return g},   // a very big one is flatter, so it stays inside the walls
  spring:q=>{const{w,h}=q;return mesh([part(slab(w,h,1.1,.1,.05),'#ff7f98',[w/2,h/2,-.05]),part(slab(w*.4,h+.02,1.13,.06,.03),'#3f7fd6',[w/2,h/2,-.05]),...[-1,1].map(s=>box('#ffffff',w/2+s*w*.36,h/2,.51,.05,h*.5,.012)),part(new THREE.ConeGeometry(.13,.16,3).rotateZ(0),'#ffffff',[w/2,h/2,.53],[0,0,0],[1,1,.1])])},
  slime:q=>{const m=new THREE.Mesh(slimeG(q),slimeM);m.renderOrder=2;return m}};
const DOORC='#ffb52e',DOORD='#a35f1c';
/* the way out, and the ones that only look like it: their star points down */
function doorMesh(q){const g=new THREE.Group(),lie=q.k==='fake',c=DOORC;g.add(mesh([box(c,-.58,.97,0,.13,1.94,.26),box(c,.58,.97,0,.13,1.94,.26),box(c,0,1.95,0,1.29,.15,.26),part(slab(.62,.56,.12,.08,.03),DOORD,[0,2.33,.04])]));const st=mesh([part(new THREE.ExtrudeGeometry(starShape(.2),{depth:.04,bevelEnabled:false}),'#fff3c4',[0,0,0],[0,0,lie?PI:0])],glow,false);st.position.set(0,2.33,.1);g.add(st);
  const hole=mesh([box(lie?'#6a6f8c':'#ffeaa8',0,.93,-.1,1.05,1.86,.02)],lie?solid:glow,false);g.add(hole);if(lie){const t=new THREE.Mesh(new THREE.PlaneGeometry(.92,.62),new THREE.MeshBasicMaterial({map:NOPE,transparent:true}));t.position.set(0,1.1,-.04);g.add(t)}
  const leaf=new THREE.Group();leaf.position.set(lie?0:-.52,0,.05);const cx=lie?0:.52;leaf.add(mesh([part(slab(1.03,1.84,.07,.02,.015),DOORD,[cx,.93,0]),part(slab(.66,.55,.03,.03,.01),c,[cx,1.37,.035]),part(slab(.66,.55,.03,.03,.01),c,[cx,.55,.035]),part(ball,'#fff',[cx+.41,.93,.08],[0,0,0],[.055,.055,.055])]));const turn=new THREE.Group();turn.position.copy(leaf.position);leaf.position.set(0,0,0);turn.add(leaf);g.add(turn);g.userData={leaf,turn,open:0,lie};const o=new THREE.Group();g.position.set(.5,0,BACK+.16);o.add(g);o.userData.door=g;return o}
const NOPE=texture(canvas(256,170,(x,w,h)=>{x.fillStyle='#fff';x.font='92px '+FONT;x.textAlign='center';x.textBaseline='middle';x.translate(w/2,h/2);x.rotate(-.12);x.fillText('NOPE',0,6)}));
const slimeM=new THREE.ShaderMaterial({transparent:true,uniforms:{t:{value:0}},vertexShader:'uniform float t;attribute float up;varying vec3 p;varying float u;void main(){p=(modelMatrix*vec4(position,1.)).xyz;u=up;vec3 q=position;q.y+=up*.09*(sin(p.x*2.1+t*2.2)+.6*sin(p.x*4.7-t*3.+p.z*2.));p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
  fragmentShader:`uniform float t;varying vec3 p;varying float u;float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){bool top=p.z<${(FRONT-.03).toFixed(3)};vec2 v=top?p.xz*vec2(1.6,2.2):p.xy*vec2(1.1,1.4);float k=n(v+vec2(t*.3,-t*.35))*.6+n(v*2.3-vec2(t*.4,t*.2))*.4;vec3 c=mix(vec3(.02,.33,.012),vec3(.5,.95,.06),smoothstep(.6,.7,k)*.6+(top?.35:0.)+smoothstep(.975,1.,u)*.7);gl_FragColor=vec4(c,.93);
  #include <colorspace_fragment>
  }`});
function slimeG(q){const n=q.w*5,P=[],U=[],I=[],b=0,y=q.h,F=FRONT-.02;for(let i=0;i<=n;i++){const x=i/n*q.w;P.push(x,b,F,x,y,F,x,y,F-.01,x,y,BACK+.02);U.push(0,1,1,1);if(i){const o=(i-1)*4;I.push(o,o+4,o+5,o,o+5,o+1,o+2,o+6,o+7,o+2,o+7,o+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('up',new THREE.Float32BufferAttribute(U,1));g.setIndex(I);return g}
const glassM=new THREE.MeshStandardMaterial({color:'#bfeaff',transparent:true,opacity:0,roughness:.15,emissive:'#6fc4ff',emissiveIntensity:.35});

// what is under the floor, in one piece: dark, and darker the deeper it goes
const deepM=new THREE.MeshBasicMaterial({vertexColors:true}),deepG=(()=>{const g=new THREE.PlaneGeometry(W,20,1,40).translate(W/2,FL-10,BACK+.01),p=g.attributes.position,c=[],a=new THREE.Color('#2a2150'),b=new THREE.Color('#0b0919'),q=new THREE.Color();for(let i=0;i<p.count;i++){const k=clamp((FL-p.getY(i))/7);q.copy(a).lerp(b,1-(1-k)**2);c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g})();

/* ---------- one level ---------- */
let view=null;const worldG=new THREE.Group();scene.add(worldG);
const signT=t=>texture(canvas(512,192,(x,w,h)=>{x.fillStyle='#f6dfae';x.fillRect(0,0,w,h);x.strokeStyle='rgba(140,90,40,.25)';x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,20+i*38);x.bezierCurveTo(160,10+i*38,340,32+i*38,w,18+i*38);x.stroke()}x.fillStyle='#4a2f1d';x.textAlign='center';x.textBaseline='middle';const ws=t.split(' ');let a=t,b='';if(t.length>13){let k=1,m=99;for(let i=1;i<ws.length;i++){const d=Math.abs(ws.slice(0,i).join(' ').length-ws.slice(i).join(' ').length);if(d<m){m=d;k=i}}a=ws.slice(0,k).join(' ');b=ws.slice(k).join(' ')}x.font=(b?66:76)+'px '+FONT;x.fillText(a,w/2,b?56:h/2,w-50);if(b)x.fillText(b,w/2,136,w-50)}));
function build(G){const Q=G.R,L=LOOKS[PLACES[Q.def.place].id];if(view)for(const o of[...worldG.children]){worldG.remove(o);o.traverse(q=>{if(q.geometry&&!q.userData.keep)q.geometry.dispose();if(q.userData.own){q.material.map&&q.material.map.dispose();q.material.dispose()}})}
  const v=view={Q,L,th:[],s:null};paintWall(Q,L);const st=[];for(const b of Q.st){if(b.k==='wall')st.push({x:b.x<5?-15:19,y:-16,w:16,h:44,top:false,front:FRONT+.02});else if(b.k==='roof')st.push({...b,h:16,top:false});else if(b.k==='plat'){const m=MAKE.plat(b,L);m.position.set(b.x,b.y,0);worldG.add(m)}else st.push(b.k==='floor'?{...b,y:-16,h:b.y+b.h+16}:{...b})}
  worldG.add(...boxes(st.filter(b=>b.top!==false),L),...boxes(st.filter(b=>b.top===false).map(b=>({...b,cast:1})),L));const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),wallM);back.position.set(W/2,H/2,BACK);back.receiveShadow=true;back.userData.keep=0;worldG.add(back);{const m=new THREE.Mesh(deepG,deepM);m.userData.keep=1;worldG.add(m)}
  const f=hang(Q,L);v.decor=[];if(f.g.length)v.decor.push(mesh(f.g));if(f.lit.length)v.decor.push(mesh(f.lit,glow,false));for(const o of v.decor)worldG.add(o);
  worldG.add(mesh([4,10,16].map(x=>box('#cfd6e8',x,CE-.07,-.95,1.9,.1,.34))),mesh([4,10,16].map(x=>box('#fff8e2',x,CE-.14,-.95,1.7,.07,.24)),glow,false));
  for(const[x,t]of Q.signs){const w=2.5,g=new THREE.Group();g.position.set(x,FL+4.1,BACK+.34);g.add(mesh([part(slab(w,1,.09,.06,.02),'#a8703f',[0,0,-.02]),...[-1,1].map(s=>bar('#e8d9b0',[s*w*.36,.48,0],[s*w*.36,CE-FL-4.1+.1,0],.022,6))]));const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.16,.86),new THREE.MeshStandardMaterial({map:signT(t),roughness:.9}));m.position.z=.045;m.userData.own=1;g.add(m);worldG.add(g)}
  Q.th.forEach((q,i)=>{let o=null;if(q.k==='door'||q.k==='fake')o=doorMesh(q);else if(q.ghost){const m=glassM.clone();o=new THREE.Mesh(slab(q.w,q.h*.5,1.3,.06,.03).translate(q.w/2,q.h*.75,-.15),m);o.userData={own:1,ghost:m};o.renderOrder=3}else if(MAKE[q.k])o=MAKE[q.k](q,L);if(o){worldG.add(o);o.position.set(q.x,q.y,0);o.userData.q=q}v.th[i]=o});
  R.shadowMap.needsUpdate=true}

/* ---------- the student ---------- */
const SIZE=1.5,ARMS=['Left','Right'].flatMap(s=>['Arm','ForeArm','Hand'].map(b=>s+b)),SIDES=['Left','Right'],FOOT=['x','y','z','pitch'];let me=null;
const GLIDER=(()=>{const f=(l,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(l.flat(),3));g.computeVertexNormals();return part(g,c)},A=[0,.0,.62],B=[.95,.2,-.45],C=[-.95,.2,-.45],D=[0,-.02,-.32],two=(l,c,d)=>[f(l,c),f([...l].reverse(),d)];const m=mesh([...two([A,B,D],'#ffffff','#cfdcec'),...two([A,D,C],'#f3f7fd','#cfdcec'),bar('#3f86e0',A,B,.018),bar('#3f86e0',A,C,.018),...[-1,1].map(q=>bar('#c98f52',[q*.4,-.78,-.12],[q*.16,.03,.42],.02)),bar('#c98f52',[-.46,-.78,-.12],[.46,-.78,-.12],.026)],paint({side:THREE.DoubleSide}));m.visible=false;scene.add(m);return m})();
async function student(l){const st=await makeStudent();await st.set(l,breath);const at=new THREE.Group(),tip=new THREE.Group();at.add(tip);st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;tip.position.y=.43*SIZE;tip.add(st.root);scene.add(at);
  me={st,at,tip,P:K.newPose(),A:K.newPose(),B:K.newPose(),yaw:1.3,ph:0,v:0,air:0,land:0,dip:0,arc:0,idle:0,win:0,fall:0,glide:0,pop:0,x:null,arms:Object.assign(Object.fromEntries(ARMS.map(b=>[b,new THREE.Quaternion()])),{new:true}),shown:{},off:{Left:{x:0,y:0,z:0,pitch:0},Right:{x:0,y:0,z:0,pitch:0}},job:1,dead:null}}
const B3=(q,o)=>K.build(q,{hip:[0,0,0],hips:[0,0,0],chest:[0,0,0],head:[0,0,0],armL:{u:[.35,-.9,.1],f:[.15,-.8,.5]},armR:{u:[-.35,-.9,.1],f:[-.15,-.8,.5]},legL:{at:[.13,.068,.02],knee:[.25,0,1],out:12},legR:{at:[-.13,.068,-.02],knee:[-.25,0,1],out:12},...o});
const flail=(q,t)=>B3(q,{hips:[10,0,Math.sin(t*5)*5],chest:[-6,Math.sin(t*6)*10,0],head:[6,0,0],armL:{u:[.75,.62+Math.sin(t*13)*.4,.2+Math.cos(t*13)*.4],f:[.35,.85,.3+Math.cos(t*13-.7)*.4]},armR:{u:[-.75,.62-Math.sin(t*13)*.4,.2-Math.cos(t*13)*.4],f:[-.35,.85,.3-Math.cos(t*13-.7)*.4]},legL:{at:[.12,.16+Math.sin(t*11)*.07,.05+Math.cos(t*11)*.1],pitch:20},legR:{at:[-.12,.16-Math.sin(t*11)*.07,.05-Math.cos(t*11)*.1],pitch:20}});
// one arm swings ahead and one behind in a jump, both well below the chin
const reach=(q,k)=>B3(q,{armL:{u:[.5,-.62-k*.1,-.5],f:[.3,-.75,.35]},armR:{u:[-.42,-.5+k*.2,.72],f:[-.06,.1+k*.25,1]}});
const curl=q=>B3(q,{hips:[24,0,0],chest:[30,0,0],head:[14,0,0],armL:{u:[.5,-.3,.8],f:[-.35,.35,.75]},armR:{u:[-.5,-.3,.8],f:[.35,.35,.75]},legL:{at:[.11,.27,.16],pitch:10},legR:{at:[-.11,.23,.12],pitch:16}});
const hold_=(q,t)=>B3(q,{hips:[12,0,Math.sin(t*2.6)*4],chest:[4,0,Math.sin(t*2.6)*3],head:[-8,0,0],armL:{u:[.3,.5,.82],f:[.02,.52,.86]},armR:{u:[-.3,.5,.82],f:[-.02,.52,.86]},legL:{at:[.08,.1,-.14],pitch:50},legR:{at:[-.08,.14,-.2],pitch:56}});
const LAND=2.6;
function drawStudent(G,p,k,dt,t){const go=(q,v,r)=>p[q]+=(v-p[q])*(1-Math.exp(-dt*r)),S=G.s.me,won=G.phase==='won'||G.phase==='pick',P=p.P;let x=k.x,y=k.y,z=0,sy=1,pop=1;
  if(p.s!==G.s){p.s=G.s;Object.assign(p,{x:null,yaw:S.face*1.3,air:0,land:0,dip:0,win:0,fall:0,glide:0,v:0,idle:0,dead:null,pop:0,job:1});p.arms.new=true;p.shown={}}
  p.pop=Math.min(1,p.pop+dt*5);pop=p.pop<1?ease(p.pop)*(1+.25*Math.sin(p.pop*PI)):1;
  const D=p.dead;if(D){D.t+=dt;x=D.x;y=D.y;
    if(D.by==='squash'){const q=clamp(D.t/.07);sy=mix(1,.16,ease(q));pop=D.t>.5?1-ease((D.t-.5)/.2):1}
    else if(D.by!=='fall'){const q=Math.max(0,D.t-.06);x+=D.dir*q*3.2;y+=8.6*q-15*q*q;z=ease(q/.35)*2.2}
    else{y-=17*D.t}}
  const moved=p.x===null||D||dt<=0?0:(x-p.x)/Math.max(dt,1e-3);p.x=x;const vx=Math.abs(S.vx)<.05?0:clamp(moved,-7,7)/SIZE;p.v+=(Math.abs(vx)-p.v)*(1-Math.exp(-dt*22));p.idle=p.v<.1&&S.gr?p.idle+dt:0;
  go('win',won?1:0,9);const wt=won?1.15-G.wait:0;if(won){const q=ease((wt-.12)/.5);z=mix(0,BACK+.66,q);const T=G.R.th[G.R.th.length-1],w=G.s.th[G.R.th.length-1];x=mix(x,T.x+w.x+.5,q);pop=1-ease((wt-.72)/.2)}
  const want=won?(wt>.05?S.face*PI*.98:S.face*1.3):title?.35:p.idle>1.4?S.face*.5:S.face*1.34;if(!D)p.yaw+=clamp((won?want-p.yaw:wrap(want-p.yaw))*(1-Math.exp(-dt*(won?14:p.idle>1.4?5:18))),-dt*17,dt*17);
  p.at.visible=pop>.02&&y>-4;p.at.position.set(x,y,z);p.at.scale.set(Math.max(.01,pop)*(sy<1?1+(1-sy)*.45:1),Math.max(.01,pop)*sy,Math.max(.01,pop));p.at.rotation.y=p.yaw;p.tip.rotation.x=D&&D.by!=='fall'&&D.by!=='squash'?-D.t*9:0;
  const inside=won&&wt>.12&&wt<.75,v=inside?1.1:p.v,gr=S.gr||won&&S.gr;if(gr||inside)p.ph=(p.ph+K.gait(Math.max(v,.05)).f*dt*ease(v/.12))%1;K.run(P,{v,ph:p.ph,t,turn:0,push:0});
  const fly=!S.gr&&!D&&!won;go('air',fly||D?1:0,fly?20:20);if(fly)p.arc=S.vy>0?clamp(.5-S.vy/(2*ME.jump),.03,.5):clamp(.5-S.vy/(2*ME.jump),.5,.96);
  if(p.air>.01){K.jump(p.A,p.arc||.5,clamp(p.v/3)*.75);reach(p.B,1-(p.arc||.5)*2);for(const b of ARMS)p.A.q[b].copy(p.B.q[b]);go('fall',(fly&&S.vy<-11.5||D&&D.by==='fall')&&!S.glide?1:0,8);go('glide',S.glide&&fly?1:0,10);if(p.fall>.01)K.blend(p.A,flail(p.B,t),ease(p.fall));if(p.glide>.01)K.blend(p.A,hold_(p.B,t),ease(p.glide));K.blend(P,p.A,p.air)}else p.glide=0;
  p.land=Math.max(0,p.land-dt*5);go('dip',S.gr&&!D?Math.sin(p.land*PI*.5)*clamp(1-p.v*.25):0,12);if(p.dip>.005)K.blend(P,K.land(p.A),p.dip*.75);
  if(D&&D.by!=='fall'&&D.by!=='squash')K.blend(P,curl(p.A),ease(D.t/.12));
  const soft=p.arms;if(soft.new||dt<=0){for(const b of ARMS)soft[b].copy(P.q[b]);soft.new=false}else for(const b of ARMS){const q=soft[b],a=q.angleTo(P.q[b]);if(a>1e-4)q.slerp(P.q[b],Math.min(1-Math.exp(-dt*32),dt*11/a));P.q[b].copy(q)}
  // at a takeoff or a landing the legs change their job at once: what they are off by at that moment fades, so no foot ever jumps
  const job=D?3:S.gr||won?1:2;for(const n of SIDES){const f=K.footOf(P,n),w=p.shown[n],o=p.off[n];if(w&&job!==p.job)for(const m of FOOT)o[m]=w[m]-f[m];else for(const m of FOOT)o[m]=w?o[m]*Math.exp(-dt*(S.gr?20:12)):0;for(const m of FOOT)f[m]+=o[m];if(Math.abs(o.x)+Math.abs(o.y)+Math.abs(o.z)>.002)K.setFoot(P,n,f);p.shown[n]={...f}}p.job=job;
  K.put(P,p.st.bones);
  GLIDER.visible=p.glide>.05&&p.at.visible;if(GLIDER.visible){GLIDER.rotation.set(-.12,p.yaw,Math.sin(t*2.6)*.05,'YXZ');p.st.bones.LeftHand.getWorldPosition(P3);p.st.bones.RightHand.getWorldPosition(P4);GLIDER.position.set(0,-.78,-.12).applyEuler(GLIDER.rotation).negate().add(P3.add(P4).multiplyScalar(.5));GLIDER.position.y+=.07;GLIDER.scale.setScalar(ease(p.glide))}
  // a soft shade on the floor below, so it is clear where the feet will land
  if(!D&&!won&&!S.gr){const g=under(G,x,y);if(g>-1){const h=y-g,q=.42-clamp(h*.05,0,.2);shade.put(x,g+.02,0,0,0,0,q,1,q*.8)}}
  // the juice and the moon shoes show on whoever has them
  if(G.s.fx.rev&&!D&&!won)for(let i=0;i<4;i++){const a=t*4+i*TAU/4;orbs.put(x+Math.cos(a)*.42,y+1.78+Math.sin(a*2)*.05,z+Math.sin(a)*.42,0,0,0,.085,undefined,undefined,col.set(i%2?'#c86bff':'#7be04a'))}
  if(G.s.fx.moon&&!D&&!won)for(const n of SIDES){p.st.bones[n+'Foot'].getWorldPosition(P3);halo.put(P3.x,P3.y,P3.z+.1,0,0,0,.75+Math.sin(t*6)*.08,undefined,1,moonC)}}
const P4=new THREE.Vector3(),moonC=new THREE.Color('#7fd0ff');
function under(G,x,y){let g=-9;const Q=G.R,a=.2;for(const b of Q.st)if(x>b.x-a&&x<b.x+b.w+a&&b.y+b.h<=y+.05)g=Math.max(g,b.y+b.h);Q.th.forEach((T,i)=>{const s=G.s.th[i];if(T.solid&&!s.gone&&!T.ghost&&x>T.x+s.x-a&&x<T.x+s.x+T.w+a&&T.y+s.y+T.h<=y+.05)g=Math.max(g,T.y+s.y+T.h)});return g}

/* ---------- small things that fly ---------- */
const bits=[],drop=(x,y,z,c,v=3,s=.1,l=.7)=>{if(bits.length<150)bits.push({x,y,z,vx:J(v*1.4),vy:.4*v+Math.random()*v,vz:J(v*.4),c:typeof c==='string'?new THREE.Color(c):c,s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const smoke=[];const puffs=(x,y,c,n,v,s)=>{for(let i=0;i<n&&smoke.length<90;i++)smoke.push({x:x+J(.5),y:y+Math.random()*.7,z:.3+J(.4),vx:J(v),vy:Math.random()*v*.8,c:new THREE.Color(c),s:s*(.5+Math.random()),l:.6,t:.6})};
const CONF=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.trickMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.34;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const SOUND={jump:()=>tone(290,560,.14,.11,'triangle'),two:()=>{tone(420,860,.15,.11,'triangle');hiss(2200,3400,.1,.08,2)},land:()=>{tone(110,60,.08,.15);hiss(420,200,.06,.09)},step:()=>hiss(900,500,.04,.05,1),spring:()=>{tone(170,680,.26,.26,'triangle');tone(340,1250,.2,.07,'sine',.03)},star:()=>[988,1319].forEach((f,i)=>tone(f,f*1.01,.17,.13,'triangle',i*.06)),
  drop:()=>{hiss(500,130,.35,.34,.8);tone(140,50,.3,.24)},slide:()=>{hiss(300,480,.3,.2,1.6);tone(95,130,.28,.09,'sawtooth')},poke:()=>{for(let i=0;i<3;i++)hiss(3000+i*500,2200,.03,.24,4,i*.03);tone(620,1100,.07,.1,'square')},slam:()=>{tone(120,40,.2,.42);hiss(900,160,.18,.36,.7)},rumble:()=>{hiss(120,90,.8,.4,1);tone(52,44,.8,.22,'triangle')},fake:()=>{hiss(500,300,.25,.2,2);tone(196,98,.3,.2,'triangle',.18);hiss(300,120,.12,.3,1,.3)},door:()=>{hiss(500,900,.35,.16,2);tone(330,660,.3,.09,'triangle')},ball:()=>{tone(95,60,.12,.3);hiss(240,140,.1,.14)},
  rev:()=>[660,520,700,480].forEach((f,i)=>tone(f,f*1.2,.12,.12,'sine',i*.07)),moon:()=>tone(240,960,.6,.12,'sine'),
  out:()=>{tone(420,150,.28,.22,'square');hiss(1400,300,.16,.26,.8)},fall:()=>tone(720,120,.55,.16,'triangle'),squash:()=>{tone(180,50,.22,.36,'triangle');hiss(700,200,.2,.3,.6)},slime:()=>{hiss(300,1200,.35,.2,4);tone(160,420,.3,.14)},
  back:()=>tone(330,620,.14,.08,'triangle'),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.13,'triangle',i*.07)),first:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.22,.13,'triangle',.05+i*.07)),bell:()=>{for(let i=0;i<9;i++){tone(1250,1240,.09,.1,'square',i*.09);tone(940,930,.09,.08,'square',i*.09+.045)}},power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),saved:()=>{tone(300,220,.1,.3,'square');tone(700,900,.12,.1,'triangle',.06)},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,370,349,262].forEach((f,i)=>tone(f,f*.97,i>2?.7:.28,.18,'triangle',i*.26))};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.trickMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a tiptoe tune: plucked, with gaps in it, as if somebody were up to something. Every place has it in another key
let beatAt=0,beat=0;const hz=n=>196*2**(n/12),BASS=[0,null,7,null,0,null,6,7, 0,null,3,null,5,6,7,null],HIGH=[12,null,15,18,19,null,18,15, 12,null,10,12,null,6,7,null];
function music(G){if(!AC||muted||paused||G.phase==='over'||G.phase==='pick')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(126+G.def.place*5)/2,key=[0,2,5,-2,3,7][G.def.place];
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,bar=Math.floor(beat/16)%8;if(BASS[i]!==null)tone(hz(key+BASS[i]-12),hz(key+BASS[i]-12)*.99,.2,.24,'triangle',d,tune);if(i%4===2)hiss(4600,3800,.03,.08,2,d,tune);if(i%8===4)hiss(1700,1000,.05,.12,1.2,d,tune);if(bar>1&&HIGH[i]!==null&&noise(bar*16+i)>.22)tone(hz(key+HIGH[i]),hz(key+HIGH[i])*.995,.16,.075,bar>5?'square':'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let banner=0,best=0,beaten=false,shake=0,talk=0,known=false,lastQuip='';
const QUIP={fall:['The floor was fine a minute ago.','Mind the gap. The new one.','We are still fixing that part.','That hole is not on the map.','Going down?'],pencils:['Those were just sharpened.','Somebody left their pencils out. Again.','That is a sharp idea.','Please do not sit on the pencils.'],squash:['Please look up, too.','That was heavier than it looks.','You found the storage room.','Flat is a shape too.'],ball:['Coach says nice catch.','Heads up! Oh. Too late.','The ball was here first.'],slime:['The science fair is going well.','That is not juice.'],any:['Nobody has complained before.','Try the other way. Or not.','The door is right there!','Almost. Not really.','Have you tried walking slower? Or faster?','I would never trick you.']};
function speak(t,l=2.6){$('talk').lastElementChild.textContent=t;$('talk').classList.add('on');talk=l}
const mid=(G,i)=>{const T=G.R.th[i],q=G.s.th[i];return[T.x+q.x+T.w/2,T.y+q.y,T]};
function happened(e,G){switch(e.k){
  case'level':build(G);fadeIn=1;shown.where=null;if(e.first){say(G.place.n,G.day?'Once more, and quicker':G.place.say,2.2);sound('bell')}break;
  case'again':fadeIn=.35;sound('back');break;
  case'jump':sound(e.two?'two':'jump');if(e.two)puffs(G.s.me.x,G.s.me.y-.3,'#ffffff',7,2,.13);break;case'land':me.land=clamp(e.v/12);sound('land');for(let i=0;i<4;i++)puffs(G.s.me.x,G.s.me.y-.35,'#e8ddcc',1,1.2,.09);break;
  case'spring':sound('spring');{const o=view.th[e.i];o.userData.squash=1}break;
  case'star':sound('star');for(let i=0;i<14;i++)drop(G.R.star[0],G.R.star[1],.2,i%3?'#ffc62e':'#ffffff',3.4,.12,.7);break;
  case'trick':case'move':{const[x,y,T]=mid(G,e.i),a=T.s[G.s.th[e.i].i]||{},k=T.k;if(k==='pencils'){if(a.dy>0||T.down)sound('poke');else if(a.dx)sound('slide');if(T.hidden&&a.dy>0)for(let i=0;i<7;i++)drop(x+J(T.w),FL+.05,.4,view.L.floor,2.6,.1,.6)}else if(k==='floor'||k==='plat'){if(a.dy<-3){sound('drop');for(let i=0;i<8;i++)puffs(x+J(T.w),T.y+T.h-.4,'#efe6d6',1,1.6,.12)}else if(!T.blink&&a.t)sound('slide',200)}else if(k==='ball'&&T.r>1||k==='shelf'||k==='ceil'||k==='slime')sound('rumble',500);else if(k==='fake')sound('fake');else if(k==='door')sound('door');break}
  case'stop':{const[x,y,T]=mid(G,e.i);if(T.k==='ball'&&e.a.dy<0){sound('ball');if(T.r>1)shake=.2}else if((T.k==='locker'||T.k==='book')&&e.a.dy<-1){sound('slam');shake=.22;for(let i=0;i<9;i++)puffs(x+J(T.w+.5),y-.3,'#e8ddcc',1,2.2,.15)}break}
  case'fx':sound(e.fx);if(e.on)speak(e.fx==='rev'?'Left is right now. And right is left.':'Moon shoes on. Tap to jump softly.',2.4);else speak('And back to normal.',1.6);for(let i=0;i<14;i++)drop(G.s.me.x,G.s.me.y+.8,.3,e.fx==='rev'?(i%2?'#c86bff':'#7be04a'):'#7fd0ff',3.4,.12,.8);break;
  case'saved':sound('saved');shake=.15;for(let i=0;i<10;i++)drop(G.s.me.x,G.s.me.y+1.2,.3,i%2?'#ff5d6c':'#ffffff',3.4,.12,.6);say('Saved by the helmet','',1);break;
  case'out':{const m=G.s.me;me.dead={t:0,x:m.x,y:m.y,by:e.by,dir:-m.face};sound(e.by==='fall'?'fall':e.by==='squash'?'squash':e.by==='slime'?'slime':'out');shake=e.by==='fall'?.08:.26;if(e.by==='fall')puffs(m.x,.2,'#e4defa',10,2,.15);else for(let i=0;i<14;i++)drop(m.x,m.y+.7,.3,CONF[i%5],4.4,.12,.7);
    const l=[...QUIP[e.by]||[],...Math.random()<.4?QUIP.any:[]].filter(q=>q!==lastQuip);lastQuip=l[Math.floor(Math.random()*l.length)];speak(G.tries===5?'Five tries left. No pressure.':G.tries===1?'This is your last try. Good luck!':lastQuip);break}
  case'win':sound(e.first?'first':'win');say(e.first?'First try!':'+'+e.p,e.first?'+'+e.p:e.star?'with the star':'',1.1);try{localStorage.trickTaught='1'}catch(x){}known=true;for(let k=0;k<22;k++)drop(G.s.me.x+J(1),G.s.me.y+1.2,.3,CONF[k%5],5,.14,1.3);break;
  case'free':say('You made it through the whole school!',`+${e.p} for the tries you kept. Once more, and quicker`,3);sound('best');break;
  case'pick':offer(G,e.place);sound('power');break;case'power':sound('power');break;
  case'over':sound('over');finish(G);break}}

/* ---------- the screen on top ---------- */
function say(a,b,secs){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=secs||1.5}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function hintOf(G){if(known||G.n>1||G.phase!=='play')return'';const k=s=>`<kbd>${s}</kbd>`;return G.n===0?touchy()?'Walk with the arrows, jump with JUMP. Reach the door':`Walk with ${k('A')} ${k('D')} or the arrows, jump with ${k('Space')}. Reach the door`:touchy()?'Hold JUMP to jump higher':`Hold ${k('Space')} to jump higher`}
const ICON={double:'<path d="m40 6 20 19H48v11H32V25H20z" fill="#2f8be8"/><path d="m40 42 20 19H48v11H32V61H20z" fill="#8cc1f5"/>',glider:'<path d="M40 14 76 44 40 38 4 44z" fill="#fff" stroke="#3f86e0" stroke-width="4" stroke-linejoin="round"/><path d="M40 14v24" stroke="#3f86e0" stroke-width="3"/><path d="M27 41v13h26V41" fill="none" stroke="#c98f52" stroke-width="5" stroke-linejoin="round"/><path d="M40 60v14M32 67l8 8 8-8" fill="none" stroke="#5b6b8e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',helmet:'<path d="M8 50C8 26 22 14 42 14s30 14 30 34l-2 6H10z" fill="#e2502e"/><path d="M24 20c-3 9-4 18-4 30M42 14c-1 12-1 24 0 36M58 19c3 9 4 19 4 31" stroke="#ffd8c9" stroke-width="5" fill="none"/><path d="M8 50h64l3 8H6z" fill="#27304a"/><path d="M20 58c2 10 10 14 18 14" stroke="#27304a" stroke-width="4" fill="none"/>',glasses:'<circle cx="22" cy="42" r="15" fill="#fff2b8" stroke="#27304a" stroke-width="5"/><circle cx="58" cy="42" r="15" fill="#fff2b8" stroke="#27304a" stroke-width="5"/><path d="M36 39c3-3 6-3 8 0" stroke="#27304a" stroke-width="5" fill="none"/><path d="m22 33 3 6 6 3-6 3-3 6-3-6-6-3 6-3zM58 33l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#ff9d1c"/>',tries:'<rect x="7" y="19" width="66" height="42" rx="7" fill="#ffd23a" stroke="#a87800" stroke-width="3.500"/><path d="M52 20v40" stroke="#a87800" stroke-width="3" stroke-dasharray="4 5"/><path d="M29 29v22M18 40h22" stroke="#27304a" stroke-width="6" stroke-linecap="round"/><path d="M62 31v18" stroke="#a87800" stroke-width="4" stroke-linecap="round"/>',skip:'<rect x="12" y="8" width="38" height="64" rx="3" fill="#ffb52e"/><rect x="18" y="14" width="26" height="52" rx="2" fill="#a35f1c"/><circle cx="38" cy="42" r="3" fill="#fff"/><path d="M48 26h20l-7-8M68 26l-7 8" fill="none" stroke="#2fa06a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'},svg=k=>`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg>`;
let pickAt=0;
function offer(G,place){$('cards').innerHTML='';$('next').textContent=`3 more tries for you. Next: ${place.n}`;G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=svg(k)+'<b></b><span></span>';b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;$('banner').classList.remove('on');$('talk').classList.remove('on');letGo();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},350);pickAt=performance.now()}
function choose(k){if(performance.now()-pickAt<350&&!QS.has('test'))return;$('pick').hidden=true;letGo();focus();G.choose(k);for(const e of G.events.splice(0))happened(e,G)}
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('tries',G.tries,v=>{$('n').textContent=v;$('tries').setAttribute('aria-label',v+' tries left');$('tries').classList.toggle('low',v<=5);if(v<(shown.was??v)){$('tries').classList.remove('hit');void $('tries').offsetWidth;$('tries').classList.add('hit')}shown.was=v});
  if(shown.where!==G.def){shown.where=G.def;$('where').textContent=`${G.def.place+1}-${G.def.n1+1}  ${G.def.n}`}set('pows',[...G.powers].join(),()=>$('pows').innerHTML=[...G.powers].map(svg).join(''));
  const h=talk>0?'':hintOf(G);set('hint',h,v=>{$('hint').hidden=!v;$('hint').innerHTML=v});
  if(best&&!beaten&&G.score>best){beaten=true;sound('best');say('New best!','')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on');if(talk>0&&(talk-=dt)<=0)$('talk').classList.remove('on')}
function finish(G){const n=G.score,q=G.stats,info=`${q.doors} door${q.doors===1?'':'s'}, ${q.firsts} on the first try, ${q.stars} star${q.stars===1?'':'s'}, reached ${G.place.n.replace(/^The /,'the ')}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.trickBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('talk').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},700);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},2700)}

/* ---------- controls ---------- */
const keys=new Set(),pads=new Map(),I={x:0,jump:false};let paused=false,G=null,tap=false;
const MINE=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'],JUMP=['KeyW','ArrowUp','Space'],playing=()=>G&&!title&&G.phase!=='over'&&G.phase!=='pick';
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;
  if(!$('start').hidden){if(c==='Enter'&&!$('go').disabled&&document.activeElement===document.body){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden&&!e.repeat){e.preventDefault();$('again').click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&G.offer[n])choose(G.offer[n]);else if(/Arrow|Key[AD]/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down|KeyD/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(MINE.includes(c))e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused)return;if(MINE.includes(c)){keys.add(c);if(JUMP.includes(c))tap=true}});
addEventListener('keyup',e=>keys.delete(e.code));
const light=()=>document.querySelectorAll('.pad [data-k]').forEach(q=>q.classList.toggle('on',[...pads.values()].includes(q.dataset.k))),letGo=()=>{keys.clear();pads.clear();tap=false;light()};
addEventListener('blur',()=>{letGo();if(playing())pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause(true)});
$('view').addEventListener('contextmenu',e=>e.preventDefault());$('view').addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='touch'&&!touchy()){document.body.classList.add('touch');resize()}});
// thumbs may slide from one button to the next
const press=e=>{const b=document.elementFromPoint(e.clientX,e.clientY),k=b&&b.dataset?b.dataset.k:null,was=pads.get(e.pointerId);if(k===was)return;pads.set(e.pointerId,k);if(k==='u')tap=true;light()};
for(const id of['padL','padR']){$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(e.target.releasePointerCapture)try{e.target.releasePointerCapture(e.pointerId)}catch(x){}press(e)});$(id).addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(pads.has(e.pointerId))press(e)});const up=e=>{if(pads.delete(e.pointerId))light()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=()=>begin();$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&!playing())return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{const h=[...pads.values()],l=keys.has('KeyA')||keys.has('ArrowLeft')||h.includes('l'),r=keys.has('KeyD')||keys.has('ArrowRight')||h.includes('r');I.x=(r?1:0)-(l?1:0);I.jump=tap||JUMP.some(k=>keys.has(k))||h.includes('u');tap=false;return I};

/* ---------- drawing one moment ---------- */
let title=true,fadeIn=0,camX=W/2,stepT=0;const hatC=new THREE.Color('#fff2a8');
function draw(G,dt,t,L){const Q=view.Q,s=G.s;slimeM.uniforms.t.value=t;const glasses=G.powers.has('glasses');
  Q.th.forEach((T,i)=>{const o=view.th[i],q=s.th[i];if(!o)return;const x=T.x+L.th[i][0],y=T.y+L.th[i][1]+(T.k==='floor'?Math.min(0,L.th[i][1]+5)*2:0),u=o.userData;o.position.set(x,y,0);
    if(T.k==='ball'){const m=u.ball;m.rotation.z=-L.th[i][0]/T.r;if(T.r<1)m.rotation.x=.35;if(T.r<1&&!q.i&&q.p<0)o.visible=false;else o.visible=true}
    else if(T.k==='spring'){u.squash=Math.max(0,(u.squash||0)-dt*4);o.scale.y=1-Math.sin(u.squash*PI*3)*.4*u.squash}
    else if(T.blink){const a=T.s[q.i],w=q.p<0&&typeof a.on==='number'?a.on-(q.w||0):9;u.k=(u.k??1)+((q.gone?0:1)-(u.k??1))*(1-Math.exp(-(dt||1)*22));o.visible=u.k>.03;o.scale.set(u.k,1,1);o.position.x=x+T.w*(1-u.k)/2+(!q.gone&&w<.35?Math.sin(t*60)*.035:0)}
    else if(T.ghost){const on=s.me.on===i;if(on&&!s.me.out)q.lit=1;const g=u.ghost;g.opacity+=((q.lit?.62:0)-g.opacity)*(1-Math.exp(-(dt||1)*12));o.visible=g.opacity>.01;const c=(t*.45+i*.37)%1;if(!q.lit&&c<.3)glint.put(x+T.w*(.15+.7*noise(Math.floor(t*.45+i*.37)*3+i)),y+T.h,.6,0,0,t*2,.16*Math.sin(c/.3*PI),undefined,1,col.set('#dff6ff'))}
    else if(u.door){const g=u.door,d=g.userData;if(d.lie){const k=q.i?1:q.p>=0?q.p:0;d.open+=(k-d.open)*(1-Math.exp(-(dt||1)*14));d.leaf.rotation.x=d.open*PI/2;d.leaf.position.y=.05*d.open}else{const wt=G.phase==='won'?1.15-G.wait:0,a=G.phase==='won'&&wt<.85?1:0;d.open+=(a-d.open)*(1-Math.exp(-dt*13));d.leaf.rotation.y=d.open*1.5;d.turn.scale.z=mix(1,.12,clamp(d.open*5));   // it opens into the wall, pressed flat, so it never meets the student
      halo.put(x+.5,y+1.1,BACK+.75,0,0,0,3.1,3.5,1,col.copy(goldC).multiplyScalar(.32*(1-d.open)));if(d.open>.01)halo.put(x+.5,y+1.1,BACK+.04,0,0,0,4.1,4.5,1,col.copy(goldC).multiplyScalar(.8*d.open));if(q.p>=0&&q.p<1&&!CALM)g.rotation.z=Math.sin(t*30)*.07;else g.rotation.z=0}}
    if(glasses&&T.s.length&&!q.seen&&!T.blink&&T.k!=='fx'&&G.phase==='play'){const c=(t*.8+i*.31)%1,gx=clamp(x+T.w/2,1.4,18.6),gy=T.hidden||y<0?FL+.12:y>=CE-.2?CE-.18:y+T.h+.1;if(c<.55)glint.put(gx+Math.sin(i*5+Math.floor(t*.8+i*.31)*2)*T.w*.3,gy,.75,0,0,t*3,.24*Math.sin(c/.55*PI),undefined,1,hatC)}});
  if(Q.star&&!s.star){const[x,y]=Q.star;starM.put(x,y+Math.sin(t*2.4)*.07,0,0,t*2,0,1);halo.put(x,y,-.3,0,0,0,1.5,undefined,1,goldC)}
  drawStudent(G,me,L,dt,t);
  for(let i=bits.length;i--;){const p=bits[i];p.l-=dt;if(p.l<=0){bits.splice(i,1);continue}p.vy-=11*dt;p.vx*=1-dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;const f=Math.min(1,p.l*4)*p.s;drops.put(p.x,p.y,p.z,p.r,p.r*1.3,p.r*.7,f,f,f,p.c)}
  for(let i=smoke.length;i--;){const p=smoke[i];p.l-=dt;if(p.l<=0){smoke.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*3;orbs.put(p.x,p.y,p.z,0,0,0,p.s*Math.sin(clamp(p.l/p.t)*PI*.9+.2),undefined,undefined,p.c)}
  for(const a of all)a.done();
  shake=Math.max(0,shake-dt);const sh=CALM?0:shake*.5;fit(L,dt);camera.position.x+=J(sh);camera.position.y+=J(sh);
  fadeIn=Math.max(0,fadeIn-dt*3.4);const f=Math.max(fadeIn,G.phase==='won'&&G.wait<.22?1-G.wait/.22:0);set('fade',f.toFixed(2),v=>$('fade').style.opacity=v);R.render(scene,camera)}
/* the whole level is on the screen, under the bar at the top and clear of the touch buttons. A tall screen shows a part of it and follows */
const box4={t:50,b:0,s:0,w:W-.3};
function fit(L,dt){const w=innerWidth,h=innerHeight,T=Math.tan(camera.fov*PI/360),iw=w-box4.s*2,ih=h-box4.t-box4.b,tile=Math.min(iw/box4.w,ih/(H-1.1)),D=h/tile/2/T;let x=W/2;
  if(box4.w<W-2){const half=box4.w/2;x=clamp(L.x+G.s.me.face*1.2,half+.1,W-half-.1);camX+=(x-camX)*(1-Math.exp(-dt*5));if(fadeIn>.9)camX=x;x=camX}
  const up=.17,cy=H/2+.45;camera.position.set(x,cy+Math.sin(up)*D,Math.cos(up)*D);camera.lookAt(x,cy,0);camera.near=D-12;camera.far=D+14;camera.setViewOffset(w,h,0,-(box4.t-box4.b)/2,w,h)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){const w=innerWidth,h=Math.max(1,innerHeight),t=touchy();R.setSize(w,h,false);camera.aspect=w/h;box4.t=h<430?42:50;box4.s=t&&w/h>=1.7?Math.min(130,Math.max(0,(w-(h-box4.t)/(H-1.1)*(W-.3))/2)):0;box4.b=title?Math.min(230,h*.3):t&&w/h<1.7?120:0;box4.w=(w-box4.s*2)/(h-box4.t-box4.b)<1.05?12.5:W-.3}   // a tall screen: closer, and it follows
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false,before=null;
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places
const snap=G=>({s:G.s,x:G.s.me.x,y:G.s.me.y,th:G.s.th.map(q=>[q.x,q.y])});
function between(a,b,k){if(!a||a.s!==b.s)return b;const far=Math.hypot(a.x-b.x,a.y-b.y)>1;return{s:b.s,x:far?b.x:mix(a.x,b.x,k),y:far?b.y:mix(a.y,b.y,k),th:b.th.map((q,i)=>[mix(a.th[i][0],q[0],k),mix(a.th[i][1],q[1],k)])}}
function feet(G,dt){stepT-=dt;if(stepT>0)return;const m=G.s.me;if(G.phase==='play'&&m.gr&&Math.abs(m.vx)>2){stepT=.17;sound('step',90)}}
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){left=Math.min(left+dt,.1);while(left>=1/60-1e-6){before=snap(G);G.step(1/60,input());left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G);feet(G,dt)}
  const now=snap(G);draw(G,paused?0:dt,clock,title||hold||paused?now:between(before,now,clamp(left*60)));if(!title)hud(G,paused?0:dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){bits.length=smoke.length=0;left=0;before=null;shake=0;talk=0;banner=0;$('talk').classList.remove('on');$('banner').classList.remove('on');for(const k in shown)delete shown[k];if(me)me.s=null}
function begin(){try{best=HOST?HOST.best||0:+localStorage.trickBest||0;known=best>0||localStorage.trickTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=$('end').hidden=true;document.body.classList.add('live');wipe();G=newGame(Math.random);beaten=false;beat=0;
  G.start();for(const e of G.events.splice(0))happened(e,G);letGo();paused=false;$('paused').hidden=true;resize();focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');const bar_=v=>$('bar').style.width=v*100+'%';bar_(.2);await student(HOST&&HOST.look||LOOK);bar_(.7);quality(0);
    // every kind of thing is drawn once now, so nothing has to be prepared in the middle of a level
    for(const[n,v]of[[0,0],[7,0],[13,0],[16,0],[15,0],[23,0],[24,0],[9,0]]){G=newGame(()=>.4,{n,v,flip:false,powers:['glasses']});G.start();G.events.length=0;build(G);G.s.th.forEach(q=>q.i=0);GLIDER.visible=true;for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}worldG.traverse(o=>{o.frustumCulled=false});await programs(R,scene,camera)}GLIDER.visible=false;
    G=newGame(()=>.4,{n:1,v:0,flip:false});G.start();G.events.length=0;Object.assign(G.s.me,{x:6.9,y:FL});build(G);bar_(1);draw(G,.016,0,snap(G));requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/trick: stop the clock and step it by hand
if(QS.has('test'))window.TRICK={get G(){return G},set G(g){wipe();$('pick').hidden=true;G=g;for(const e of G.events.splice(0))happened(e,G)},THREE,begin,advance,I,LEVELS,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,SIZE,choose,get me(){return me},get view(){return view},known:v=>{known=v},hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier},pace};
