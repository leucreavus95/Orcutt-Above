/* The look, the sound and the controls of Homework Horde. What happens in the game (waves, hits, upgrades) is decided in horde-rules.js;
   this draws it. The student is about as tall as an eraser: the game is played on a desk mat, with giant school things all around.
   Small enemies are one instanced mesh per kind, so sixty of them cost six drawings; only the ink creatures and the bosses are real figures. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {mergeGeometries} from './three-bgu.js';
import {clone} from './three-skel.js';
import {makeStudent} from './student3d.js?v=202612262230';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262230';
import * as K from './rumble-pose.js?v=202612262230';
import {foeSkin} from './realm-foeskin.js?v=202612262230';
import {newGame,MAT,ME,STORM,FOES,UPGRADES,CROWD} from './horde-rules.js?v=202612262230';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),TAU=Math.PI*2;
const $=id=>document.getElementById(id),SIZE=1.65,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=7;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd(),J=n=>(Math.random()-.5)*n;
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#2f6fd6',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.06;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#2a1c14');scene.fog=new THREE.Fog('#2a1c14',26,52);
const camera=new THREE.PerspectiveCamera(38,1.6,.5,90),VIEW=V(0,13.4,10.2),look=V();
scene.add(new THREE.HemisphereLight('#fff4e2','#5a6a60',1.55));
const sun=new THREE.DirectionalLight('#ffeccd',2.7),SUN=V(-.45,.8,.38).normalize();sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:15,top:13,bottom:-13,near:5,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes ----------
   A part is a shape with one color; parts are joined into one mesh. UV (0,0) of the paper picture is plain white, so only the parts that ask for it show print. */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1],keepUV){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  if(!keepUV)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2).fill(.004),2));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps),ball=new THREE.SphereGeometry(1,14,10),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
// where the prints are on the paper picture: u0, v0, u1, v1
const PRINT={quiz:[.02,.02,.32,.48],lines:[.35,.02,.65,.48],book:[.68,.02,.98,.48],math:[.02,.52,.32,.98]};
const paper=texture(canvas(1024,1024,(x,N)=>{x.fillStyle='#fff';x.fillRect(0,0,N,N);const at=(k,f)=>{const[u0,v0,u1,v1]=PRINT[k];x.save();x.translate(u0*N,(1-v1)*N);x.beginPath();x.rect(0,0,(u1-u0)*N,(v1-v0)*N);x.clip();f((u1-u0)*N,(v1-v0)*N);x.restore()};
  const rule=(w,h,y0)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.strokeStyle='#5c9fe0';x.lineWidth=4;for(let y=y0;y<h;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.strokeStyle='#ff9aa8';x.beginPath();x.moveTo(40,0);x.lineTo(40,h);x.stroke()};
  at('lines',(w,h)=>rule(w,h,40));
  at('quiz',(w,h)=>{rule(w,h,270);x.fillStyle='#fffdf4';x.fillRect(0,0,w,256);x.fillStyle='#22242c';x.font='66px '+FONT;x.textAlign='center';x.fillText('POP QUIZ',w/2,72);x.strokeStyle='#d7263d';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(w-86,h-104);x.lineTo(w-34,h-42);x.moveTo(w-34,h-104);x.lineTo(w-86,h-42);x.stroke()});
  at('book',(w,h)=>{x.fillStyle='#b3202f';x.fillRect(0,0,w,h);x.strokeStyle='#ffd27a';x.lineWidth=7;x.strokeRect(18,18,w-36,h-36);x.fillStyle='#ffd27a';x.font='88px '+FONT;x.textAlign='center';x.fillText('MATH',w/2,116);x.font='30px '+FONT;x.fillText('900 PAGES',w/2,h-44)});
  at('math',(w,h)=>{x.fillStyle='#1f5fae';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='70px '+FONT;x.textAlign='center';x.fillText('SCIENCE',w/2,h/2)})}));
const inkM=new THREE.MeshStandardMaterial({vertexColors:true,map:paper,roughness:.72});
function printed(g,face,k){const uv=g.attributes.uv,[u0,v0,u1,v1]=PRINT[k],n=g.attributes.normal;for(let i=0;i<uv.count;i++){const on=face(n.getX(i),n.getY(i),n.getZ(i));if(on)uv.setXY(i,mix(u0,u1,uv.getX(i)),mix(v0,v1,uv.getY(i)));else uv.setXY(i,.004,.004)}return g}
// a cross face: whites, pupils that look a little inward, and heavy brows. s: size, z: how far forward
function face(s,y,z,gap=.36,o={}){const out=[];for(const e of[-1,1])out.push(part(ball,'#ffffff',[e*gap*s,y,z],[0,0,0],[.2*s,.22*s,.1*s]),part(ball,o.pupil||'#1a1420',[e*(gap-.05)*s,y-.02*s,z+.075*s],[0,0,0],[.095*s,.115*s,.05*s]),part(cube,o.brow||'#1a1420',[e*gap*s,y+.21*s,z+.05*s],[0,0,e*.42],[.46*s,.1*s,.1*s]));
  if(o.mouth!==false)out.push(part(ball,'#5a1220',[0,y-.4*s,z-.01*s],[0,0,0],[.24*s,.1*s,.08*s]),part(rod(.05*s,0,.11*s,4),'#fff',[-.09*s,y-.36*s,z+.05*s]),part(rod(.05*s,0,.11*s,4),'#fff',[.09*s,y-.36*s,z+.05*s]));return out}
const feet=(c,x,s=.15,z=.06)=>[-1,1].map(e=>part(ball,c,[e*x,s*.55,z],[0,0,0],[s,s*.6,s*1.35]));

const SHAPE={
  crumple(){const g=new THREE.IcosahedronGeometry(.45,2),p=g.attributes.position,uv=g.attributes.uv,seen={},[u0,v0,u1,v1]=PRINT.lines;
    for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),s=seen[k]??=rr(.8,1.14);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s+.52,p.getZ(i)*s)}g.computeVertexNormals();
    // every facet is a scrap of a lined page, turned its own way
    for(let i=0;i<p.count;i+=3){const a=rnd()*TAU,x=rr(.3,.7),y=rr(.25,.75);for(let j=0;j<3;j++){const q=a+j/3*TAU;uv.setXY(i+j,mix(u0,u1,x+Math.cos(q)*.26),mix(v0,v1,y+Math.sin(q)*.17))}}
    return join([part(g,'#ffffff',[0,0,0],[0,0,0],[1,1,1],true),...face(.58,.62,.41),...feet('#3a4a8a',.2)])},
  quiz(){const g=new THREE.BoxGeometry(.92,1.18,.05,8,6,1),p=g.attributes.position;printed(g,(x,y,z)=>z>.5,'quiz');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)-x*x*.5+Math.max(0,y-.35)*-.35)}g.translate(0,.86,0);g.computeVertexNormals();return join([part(g,'#ffffff',[0,0,0],[0,0,0],[1,1,1],true),...face(.5,.84,.03,.36,{pupil:'#d7263d'}),...feet('#d7263d',.2)])},
  pencil(){const y=.5;return join([part(rod(.17,.17,.95,6),'#ffc21f',[0,y,-.16],[Math.PI/2,0,0]),part(rod(.0,.17,.34,6),'#f0c795',[0,y,.485],[Math.PI/2,0,0]),part(rod(.0,.062,.13,6),'#26262e',[0,y,.6],[Math.PI/2,0,0]),part(rod(.175,.175,.14,12),'#b9c0c9',[0,y,-.68],[Math.PI/2,0,0]),part(rod(.165,.165,.18,12),'#ff7f9d',[0,y,-.83],[Math.PI/2,0,0]),
    ...[-1,1].flatMap(e=>[part(ball,'#fff',[e*.1,y+.2,.14],[0,0,0],[.105,.115,.08]),part(ball,'#1a1420',[e*.085,y+.2,.205],[0,0,0],[.05,.06,.03]),part(cube,'#1a1420',[e*.1,y+.31,.18],[0,0,e*.45],[.2,.05,.06]),part(rod(.035,.035,.34,6),'#1a1420',[e*.14,.24,e*.1-.15])]),...feet('#1a1420',.14,.12,-.1)])},
  sticky(){const cs=['#ffd84a','#ff8fb8','#7fdcff','#ffd84a','#b6ef7a'],ps=cs.map((c,i)=>part(slab(1.02,1.02,.2,.03,.02),c,[Math.sin(i*2.1)*.03,.22+i*.19,Math.cos(i*3)*.03],[Math.PI/2,0,Math.sin(i*1.7)*.09]));const c=new THREE.BoxGeometry(.98,.02,.98,1,1,8),p=c.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i)+.49;p.setY(i,p.getY(i)+(1-z/.98)**2*.22)}c.computeVertexNormals();return join([...ps,part(c,'#ffe884',[0,1.14,0]),...face(.62,.66,.53),...feet('#c98a00',.27,.17,.16)])},
  note(){const g=new THREE.BoxGeometry(.62,.62,.03,6,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.31;p.setZ(i,p.getZ(i)-y*y*.45)}g.translate(0,.42,.05);g.computeVertexNormals();return join([part(g,'#ffd84a'),...face(.38,.42,.03,.36,{mouth:false}),...feet('#c98a00',.12,.09)])},
  book(){const g=new THREE.BoxGeometry(1.5,1.9,.07);printed(g,(x,y,z)=>z>.5,'book');return join([part(g,'#ffffff',[0,1.12,.28],[0,0,0],[1,1,1],true),part(cube,'#8f1826',[0,1.12,-.28],[0,0,0],[1.5,1.9,.07]),part(cube,'#8f1826',[-.73,1.12,0],[0,0,0],[.07,1.9,.6]),part(cube,'#f6ecd2',[.02,1.12,0],[0,0,0],[1.38,1.8,.5]),...[-.12,0,.12].map(z=>part(cube,'#d9caa2',[.02,1.12,z],[0,0,0],[1.4,1.815,.018])),
    ...face(1.05,1.08,.33,.36,{brow:'#3a0a12'}),...feet('#3a0a12',.42,.24,.12)])}};

/* ---------- many at once ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),HID=new THREE.Matrix4().makeScale(0,0,0);
function many(geo,mat,n,shadow=true,tinted){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(tinted)for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  return{m,n:0,put(x,y,z,rx,ry,rz,sx,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}this.n=0}}}
const swarm={};for(const k in SHAPE)swarm[k]=many(SHAPE[k](),inkM,k==='note'?60:CROWD+4,true,true);
const WHITE=new THREE.Color('#fff'),FLASH=new THREE.Color(2.6,2.3,2.3),GLUED=new THREE.Color('#b8dcf4'),ICED=new THREE.Color(.4,.95,2.4),FIZZ=new THREE.Color('#ff4a3a');
// a folded paper airplane, nose toward +z
const planeG=(()=>{const g=new THREE.BufferGeometry(),n=[0,0,.42],l=[-.3,.06,-.34],r=[.3,.06,-.34],a=[-.035,.02,-.34],b=[.035,.02,-.34],k=[0,-.15,-.3];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([n,l,a,n,b,r,n,a,k,n,k,b].flat()),3));g.computeVertexNormals();const p=part(new THREE.BufferGeometry().copy(g).setAttribute('uv',new THREE.BufferAttribute(new Float32Array(24),2)),'#ffffff'),c=p.attributes.color;for(let i=6;i<12;i++)c.setXYZ(i,.55,.74,.95);return p})();
const planes=many(planeG,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.6,emissive:'#8aa4c0',emissiveIntensity:.35}),220,true,true);
// a folded crane, beak toward +z; its wings are the highest part, so squeezing it up and down makes it flap
const craneG=(()=>{const T=[[[0,0,.3],[-.12,.05,0],[0,-.14,0]],[[0,0,.3],[0,-.14,0],[.12,.05,0]],[[0,0,-.3],[0,-.14,0],[-.12,.05,0]],[[0,0,-.3],[.12,.05,0],[0,-.14,0]],[[-.05,.02,.17],[-.05,.02,-.17],[-.74,.34,-.05]],[[.05,.02,.17],[.74,.34,-.05],[.05,.02,-.17]],[[-.05,-.02,.2],[.05,-.02,.2],[0,.36,.5]],[[0,.36,.5],[-.03,.3,.46],[0,.25,.68]],[[-.05,-.02,-.2],[0,.34,-.62],[.05,-.02,-.2]]],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(T.flat(2)),3));g.computeVertexNormals();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(T.length*6),2));const p=part(g,'#ffffff'),c=p.attributes.color;for(let i=12;i<18;i++)c.setXYZ(i,1,.62,.72);return p})();
const cranes=many(craneG,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.6,emissive:'#a08a90',emissiveIntensity:.3}),3);
const streaks=many(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,-.5),new THREE.MeshBasicMaterial({color:'#dff1ff',transparent:true,opacity:.28,depthWrite:false,alphaMap:texture(canvas(8,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h)}))}),120,false);
const blobs=many(new THREE.SphereGeometry(.24,14,10),new THREE.MeshStandardMaterial({color:'#7a35ff',emissive:'#5a1fe0',emissiveIntensity:.75,roughness:.15}),160);
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.12:.26;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.05,bevelThickness:.03,bevelSize:.03,bevelSegments:1}).translate(0,0,-.025)})();
const stars=many(starG,new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.5,roughness:.3,metalness:.2}),260);
const apples=many(join([part(ball,'#e0222f',[0,.3,0],[0,0,0],[.32,.29,.32]),part(rod(.025,.03,.2,6),'#5a3a1c',[.02,.64,0],[0,0,-.2]),part(ball,'#58b04a',[.13,.68,0],[0,0,.4],[.13,.035,.07])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}),24);
const pencilG=join([part(rod(.07,.07,.78,6),'#ffc21f',[0,0,-.05],[Math.PI/2,0,0]),part(rod(0,.07,.2,6),'#f0c795',[0,0,.44],[Math.PI/2,0,0]),part(rod(0,.026,.075,6),'#26262e',[0,0,.505],[Math.PI/2,0,0]),part(rod(.07,.07,.12,10),'#ff7f9d',[0,0,-.5],[Math.PI/2,0,0])]);
const ring=many(pencilG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}),12);
const chalks=many(rod(.11,.11,.5,10),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9}),12),falling=many(join([part(slab(1.5,1.1,.42,.05),'#1f5fae'),part(cube,'#f6ecd2',[.04,0,0],[0,0,0],[1.48,1.02,.3])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),16);
const softDisc=(a,b)=>texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,a);g.addColorStop(.86,b);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)})),disc=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const flat=(map,o,n,tint)=>{const m=many(disc,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,...o}),n,false,tint);m.m.renderOrder=1;return m};
const marks=flat(softDisc('rgba(255,70,80,.55)','rgba(255,70,80,.9)'),{opacity:.42},40),marksIn=flat(softDisc('rgba(255,120,90,.9)','rgba(255,60,70,1)'),{opacity:.6},40);
const glueM=flat(softDisc('rgba(255,255,255,.75)','rgba(214,238,255,.95)'),{opacity:.5},40),splats=flat(texture(canvas(128,128,x=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,r=38+Math.sin(i*2.6)*9+Math.sin(i*5.3)*7;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.fill();for(let i=0;i<9;i++){const a=i*2.4,r=50+i%3*4;x.beginPath();x.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,3+i%3*2,0,TAU);x.fill()}})),{opacity:.55},50,true);
const under=flat(softDisc('rgba(0,0,0,.6)','rgba(0,0,0,0)'),{opacity:.55},140);

/* soft puffs of dust and chalk: points that face the camera */
const PUFFS=260,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,s,l,v=1.5,a=.6)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx:J(v*2),vy:Math.random()*v,vz:J(v*2),c:new THREE.Color(c),s,l,t:l,a})};
/* scraps of paper */
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),320,false,true);
const scrap=(x,y,z,c,v=4,s=.17,l=.9)=>{if(scraps.length<320)scraps.push({x,y,z,vx:J(v*2),vy:2+Math.random()*v,vz:J(v*2),c:new THREE.Color(c),s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const ink=[];const splat=(x,z,c,r)=>{ink.push({x,z,c:new THREE.Color(c),r,l:7,a:Math.random()*6});if(ink.length>50)ink.shift()};
const beam=new THREE.Mesh(new THREE.BoxGeometry(1,.16,1).translate(0,0,.5),new THREE.MeshBasicMaterial({color:'#e9ff3a',transparent:true,opacity:0,depthWrite:false,toneMapped:false}));beam.visible=false;scene.add(beam);let beamT=0;
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1.12,28,20),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);e=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float e;void main(){gl_FragColor=vec4(.6,.9,1.,.07+.75*pow(e,2.4));}'}));bubble.visible=false;bubble.renderOrder=4;scene.add(bubble);

/* ---------- the desk ---------- */
function desk(){
  const wood=texture(canvas(1024,1024,(x,N)=>{x.fillStyle='#8a5a34';x.fillRect(0,0,N,N);for(let i=0;i<4;i++){x.fillStyle=['#8f5f38','#82532f','#936440','#875733'][i];x.fillRect(0,i*256,N,254);for(let k=0;k<70;k++){const y=i*256+rnd()*250;x.strokeStyle=`rgba(${rnd()<.5?'60,32,14':'190,135,86'},${rr(.05,.2)})`;x.lineWidth=rr(1,3.5);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(N*.3,y+rr(-9,9),N*.7,y+rr(-9,9),N,y);x.stroke()}x.fillStyle='rgba(40,20,8,.55)';x.fillRect(0,i*256+253,N,3)}}));wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(4,3.2);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(110,88).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:wood,roughness:.6}));top.position.y=-.2;top.receiveShadow=true;scene.add(top);
  const W=MAT.x*2+2.6,H=MAT.z*2+2.6,px=2048,py=Math.round(px*H/W),u=px/W;
  const mat=texture(canvas(px,py,x=>{x.fillStyle='#17695a';x.fillRect(0,0,px,py);for(let k=0;k<5200;k++){x.fillStyle=rnd()<.5?'rgba(0,30,24,.10)':'rgba(160,230,205,.06)';x.fillRect(rnd()*px,rnd()*py,rr(1,3),rr(1,3))}
    x.save();x.translate(px/2,py/2);const X=MAT.x*u,Z=MAT.z*u;for(let i=-Math.floor(MAT.x);i<=MAT.x;i++){x.strokeStyle=i%5?'rgba(205,245,228,.09)':'rgba(205,245,228,.26)';x.lineWidth=i%5?1.5:2.5;x.beginPath();x.moveTo(i*u,-Z);x.lineTo(i*u,Z);x.stroke()}for(let i=-Math.floor(MAT.z);i<=MAT.z;i++){x.strokeStyle=i%5?'rgba(205,245,228,.09)':'rgba(205,245,228,.26)';x.lineWidth=i%5?1.5:2.5;x.beginPath();x.moveTo(-X,i*u);x.lineTo(X,i*u);x.stroke()}
    x.strokeStyle='rgba(225,250,238,.75)';x.lineWidth=5;x.strokeRect(-X,-Z,X*2,Z*2);x.fillStyle='rgba(225,250,238,.75)';x.font=`${u*.55}px `+FONT;x.textAlign='center';x.textBaseline='middle';for(let i=-10;i<=10;i+=5){x.fillText(String(i+10),i*u,-Z-u*.5);x.fillText(String(i+10),i*u,Z+u*.5)}for(let i=-10;i<=10;i+=5){x.fillText(String(i+10),-X-u*.5,i*u);x.fillText(String(i+10),X+u*.5,i*u)}
    x.strokeStyle='rgba(205,245,228,.2)';x.lineWidth=3;x.beginPath();x.arc(0,0,u*5,0,TAU);x.moveTo(-u*5,0);x.lineTo(u*5,0);x.moveTo(0,-u*5);x.lineTo(0,u*5);x.stroke();x.restore()}));
  const m=new THREE.Mesh(slab(W,H,.2,.9,.05).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#125246',roughness:.85}));m.position.y=-.1;m.receiveShadow=true;const face=new THREE.Mesh(new THREE.PlaneGeometry(W-.5,H-.5).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:mat,roughness:.85}));mat.repeat.set((W-.5)/W,(H-.5)/H);mat.offset.set(.25/W,.25/H);face.position.y=.004;face.receiveShadow=true;scene.add(m,face);
  // the giant things around it, joined into one mesh
  const P=[],bookOf=(w,h,d,c,x,y,z,t)=>{P.push(part(slab(w,h,d,.12,.05),c,[x,y,z],[-Math.PI/2,0,t]));const k=new THREE.Matrix4().makeRotationY(t),a=V(.12,0,0).applyMatrix4(k);P.push(part(cube,'#f4e8cc',[x+a.x*1.4,y,z+a.z*1.4],[0,t,0],[w-.02,d*.68,h-.24]))};
  const crayon=(x,y,z,l,c,t,lift=0,r=.55)=>{const s=(o,g,cc)=>{const e=new THREE.Euler(0,t,0),v=V(o,0,0).applyEuler(e);P.push(part(g,cc,[x+v.x,y+o*lift,z+v.z],[0,t,-Math.PI/2+lift]))};s(0,rod(r,r,l,6),c);s(l/2+r*.95,rod(0,r,r*1.9,6),'#f0c795');s(l/2+r*1.62,rod(0,r*.33,r*.66,6),c==='#ffc21f'?'#26262e':c);s(-l/2-.2,rod(r*1.02,r*1.02,.4,14),'#b9c0c9');s(-l/2-.75,rod(r*.96,r*.96,.75,14),'#ff7f9d')};
  bookOf(9,6.4,1.25,'#1f5fae',-11,.45,-17.2,.12);bookOf(8.2,6,1.05,'#d58a1a',-10.6,1.6,-17.3,-.1);bookOf(7.4,5.4,1.15,'#7c3aa8',-11.2,2.7,-17.4,.2);
  crayon(3.5,.35,-14.6,13,'#ffc21f',.05);crayon(5,.35,-16.4,11,'#e2474b',-.12);
  P.push(part(slab(5.4,2.7,1.6,.35,.12),'#ff8fb0',[15.6,.6,-15.6],[-Math.PI/2,0,.35]),part(slab(3.1,2.76,1.66,.05,.03),'#2f78c8',[16.6,.6,-15.96],[-Math.PI/2,0,.35]));
  const mug=[22.6,-6];P.push(part(new THREE.LatheGeometry([[0,.0],[2.5,0],[2.75,.3],[2.75,6.2],[2.6,6.4],[2.42,6.2],[2.42,.7],[0,.6]].map(p=>new THREE.Vector2(...p)),40),'#e9e2d4',[mug[0],-.2,mug[1]]),part(new THREE.TorusGeometry(1.5,.36,12,28),'#e9e2d4',[mug[0]+3,3,mug[1]]));
  [['#ffc21f',-.9,.6,.13],['#3fae6b',.9,.3,-.12],['#2f78c8',.1,-1,.05]].forEach(([c,x,z,t])=>P.push(part(rod(.5,.5,9,6),c,[mug[0]+x,5,mug[1]+z],[t,0,-t*1.4]),part(rod(0,.5,1.1,6),'#f0c795',[mug[0]+x+t*7,10,mug[1]+z+t*5],[t,0,-t*1.4])));
  P.push(part(new THREE.TorusGeometry(2,.62,10,40),'#dfe9ef',[22,.45,5],[Math.PI/2,0,0],[1,1,1.25]),part(new THREE.TorusGeometry(1.5,.22,8,36),'#e2474b',[22,.5,5],[Math.PI/2,0,0],[1,1,2.6]));
  [['#ffd84a',-22.4,-5,.2],['#ff8fb8',-22.6,1.2,-.15]].forEach(([c,x,z,t],i)=>P.push(part(slab(4.4,4.4,i?.5:1.1,.05,.03),c,[x,i?.1:.4,z],[-Math.PI/2,0,t])));
  // paper clips
  const clip=(x,z,t,c)=>{const pts=[[-1.2,.35],[.9,.35],[1.25,0],[.9,-.35],[-.9,-.35],[-1.15,-.12],[-.9,.12],[.6,.12]].map(([a,b])=>V(a,0,b));P.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.25),60,.07,6),c,[x,-.1,z],[0,t,0]))};clip(-19.6,7.6,.5,'#ff6b81');clip(-20.6,9.4,-.4,'#5ab0ff');clip(20,11.6,1.1,'#ffd60a');clip(10.5,-13.6,.3,'#7ee08a');
  for(const g of P){g.computeBoundingSphere();const c=g.boundingSphere.center;g.translate(Math.abs(c.x)>17.5?-Math.sign(c.x)*(17-MAT.x):0,0,c.z<-12.5?11.5-MAT.z:0)}
  const things=new THREE.Mesh(join(P),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}));things.castShadow=things.receiveShadow=true;scene.add(things);
  // a ruler along the front edge
  const rul=texture(canvas(2048,128,(x,w,h)=>{x.fillStyle='#e8bd6c';x.fillRect(0,0,w,h);x.fillStyle='#4a2f14';for(let i=0;i<=120;i++){const X=10+i*(w-20)/120;x.fillRect(X,0,3,i%10?i%5?26:42:62);if(i%10===0&&i<120){x.font='40px '+FONT;x.fillText(String(i/10),X+10,64)}}}));
  const ru=new THREE.Mesh(new THREE.BoxGeometry(31,.3,2),[0,0,rul,0,0,0].map(t=>new THREE.MeshStandardMaterial({color:t?'#fff':'#c99a4c',map:t||null,roughness:.6})));ru.position.set(-1,-.05,MAT.z+2.7);ru.rotation.y=.015;ru.castShadow=ru.receiveShadow=true;scene.add(ru)}

/* ---------- figures: ink creatures and bosses ---------- */
// pace: how fast the walk and the run must play for the feet to keep up, for a figure 1.6 tall (measured for the Realm)
const FIG={inkling:{file:'horde-inkling',tall:1.55,skin:['inkling','d'],dim:2.6,pace:[2.42,.549],acts:{spit:'spit'}},golem:{file:'horde-golem',tall:3.5,skin:['papergolem','a'],dim:1.25,pace:[1.73,.485],acts:{slam:'slam',call:'shuffle'}},
  blot:{file:'horde-blot',tall:3,pace:[2.66,1.01],acts:{jet:'jet',spill:'spill'}},overdue:{file:'horde-overdue',tall:3.5,pace:[2.84,.422],acts:{dive:'dive',books:'books'}}};
let decoder;const loaded={};
function figure(k){return loaded[k]??=(async()=>{try{const F=FIG[k];decoder??=(async()=>{const d=(await import('./three-meshopt.js')).MeshoptDecoder;await d.ready;return d})();const g=await new GLTFLoader().setMeshoptDecoder(await decoder).loadAsync(`models/${F.file}.glb`),o=g.scene,b=new THREE.Box3().setFromObject(o);F.scale=F.tall/(b.max.y-b.min.y);if(F.skin)foeSkin(THREE.Color,o,...F.skin,F.dim);o.traverse(q=>{if(q.isMesh){q.castShadow=true;q.frustumCulled=false}});return g}catch(e){delete loaded[k];throw e}})()}
const actors=new Map(),spare={};
function actor(f){let a=actors.get(f.id);if(a)return a;const F=FIG[f.k],free=(spare[f.k]??=[]).pop();
  if(free)a=free;else{a={k:f.k,root:new THREE.Group(),ready:false};scene.add(a.root);const get=()=>figure(f.k).then(g=>{a.o=clone(g.scene);a.o.rotation.y=-Math.PI/2;a.o.scale.setScalar(F.scale);a.mats=[];a.o.traverse(q=>{if(q.isMesh){const was=q.material;q.material=was.clone();q.material.onBeforeCompile=was.onBeforeCompile;q.material.customProgramCacheKey=was.customProgramCacheKey;q.material.emissive=new THREE.Color('#ff5a4a');q.material.emissiveIntensity=0;a.mats.push(q.material)}});a.root.add(a.o);a.mx=new THREE.AnimationMixer(a.o);a.clips=Object.fromEntries(g.animations.map(c=>[c.name,a.mx.clipAction(c)]));for(const n of[...Object.values(F.acts),'down']){a.clips[n].setLoop(THREE.LoopOnce);a.clips[n].clampWhenFinished=true}a.ready=true}).catch(e=>{console.warn("figure "+f.k+": "+e.message);setTimeout(get,2500)});get()}
  Object.assign(a,{yaw:null,now:null,dead:0,gone:false});a.root.visible=true;a.root.scale.setScalar(1);actors.set(f.id,a);return a}
function play(a,n,rate=1){const c=a.clips[n];if(a.now!==n){const was=a.clips[a.now];c.reset().play();if(was)c.crossFadeFrom(was,.16,false);else c.setEffectiveWeight(1);a.now=n}c.timeScale=rate}
function drawActor(f,dt){const a=actor(f),F=FIG[f.k];a.f=f;a.root.position.set(f.x,f.lift||0,f.z);const want=Math.PI/2-f.face;a.yaw=a.yaw===null?want:a.yaw+wrap(want-a.yaw)*(1-Math.exp(-dt*9));a.root.rotation.y=a.yaw;if(!a.ready)return false;
  const act=F.acts[f.act];if(act)play(a,act);else{const v=Math.hypot(f.vx||0,f.vz||0)*1.6/F.tall;if(v<.12)play(a,'pose');else{const w=F.pace[0]*v;w<1.9?play(a,'walk',w):play(a,'run',F.pace[1]*v)}}
  a.mats.forEach(m=>{const ice=f.ice>0&&f.hurt<=0;m.emissive.set(ice?'#3aa0ff':'#ff5a4a');m.emissiveIntensity=ice?.55:f.hurt>0?.2:0});a.mx.update(f.ice>0?dt*(f.boss?.5:0):dt);return true}
function drawFallen(dt){for(const[id,a]of actors){if(!a.gone)continue;a.dead+=dt;if(a.ready){play(a,'down',1.35);a.mats.forEach(m=>m.emissiveIntensity=0);a.mx.update(dt)}a.root.position.y*=.8;const s=1-ease((a.dead-1.3)/.4);a.root.scale.setScalar(Math.max(.001,s));if(a.dead>1.75)away(id,a)}}
// off the mat, and kept for the next one of its kind
function away(id,a){a.root.visible=false;actors.delete(id);a.mx&&a.mx.stopAllAction();a.now=null;spare[a.k].push(a)}

/* ---------- the student ---------- */
let me=null;
async function student(l){const st=await makeStudent();await st.set(l||LOOK,breath);const at=new THREE.Group(),flip=new THREE.Group();at.add(flip);flip.position.y=.43*SIZE;st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;flip.add(st.root);scene.add(at);me={st,at,flip,P:K.newPose(),A:K.newPose(),yaw:0,back:false,ph:0,v:0,throwT:9,aimW:0,roll:0,sad:0,glad:0}}
const TWIST={Spine:.35,Spine01:.7},LOW=/Hips|Leg|Foot|Toe/,UP=V(0,1,0);
function drawStudent(G,dt,t){const m=G.me,p=me;p.at.position.set(m.x,0,m.z);const speed=Math.hypot(m.vx,m.vz)/SIZE,aim=Math.PI/2-m.aim,go=Math.PI/2-Math.atan2(m.vz,m.vx),rolling=m.roll>0;
  p.v+=(speed-p.v)*(1-Math.exp(-dt*16));
  // the hips face the way the student runs (or run backwards), and the chest turns to the target, so the feet never slide sideways
  let want=aim;if(rolling)want=go,p.back=false;else if(speed>.25){const off=Math.abs(wrap(go-aim));p.back=off>(p.back?1.45:1.85);want=p.back?go+Math.PI:go}
  p.yaw+=wrap(want-p.yaw)*(1-Math.exp(-dt*(rolling?30:15)));p.at.rotation.y=p.yaw;
  p.ph=(p.ph+K.gait(Math.max(p.v,.05)).f*dt*(p.back?-1:1)*ease(p.v/.12)+100)%1;
  const P=K.run(p.P,{v:p.v,ph:p.ph,t,turn:0,push:0});
  const fighting=G.phase==='wave'&&(INPUT.fire||p.throwT<.8)&&!rolling;p.aimW+=((fighting?1:0)-p.aimW)*(1-Math.exp(-dt*12));p.throwT+=dt;
  if(p.aimW>.01){const q=p.throwT*4.2;K.blendPart(P,K.toss(p.A,q<.7?.3+q:mix(1,.18,ease((q-.7)/.5))),p.aimW,false);
    const turn=clamp(wrap(aim-p.yaw),-1.75,1.75)*p.aimW;for(const b in P.q)if(!LOW.test(b))P.q[b].premultiply(QT.setFromAxisAngle(UP,turn*(TWIST[b]||1)))}
  let y=0,spin=0;if(rolling){const k=1-m.roll/ME.rollTime,w=Math.sin(Math.PI*clamp(k*1.05)**.8);K.blend(P,K.build(p.A,{hip:[0,0,0],hips:[30,0,0],chest:[78,0,0],head:[112,0,0],armL:{u:[.5,-.4,.8],f:[-.1,-.9,.5]},armR:{u:[-.5,-.4,.8],f:[.1,-.9,.5]},legL:{u:[.15,.15,1],f:[0,-1,-.25]},legR:{u:[-.15,.15,1],f:[0,-1,-.25]}}),w);spin=ease(k)*TAU;y=-.2*SIZE*w}
  p.sad+=((G.phase==='over'?1:0)-p.sad)*(1-Math.exp(-dt*7));if(p.sad>.01)K.blend(P,K.sad(p.A,t),p.sad);
  p.glad+=((G.phase==='clear'||G.phase==='pick'?1:0)-p.glad)*(1-Math.exp(-dt*8));if(p.glad>.01&&p.v<.5)K.blend(P,K.cheer(p.A,t,1),p.glad*ease(1-p.v*2));
  p.flip.rotation.x=spin;p.flip.position.y=.43*SIZE+y;K.put(P,p.st.bones);p.at.visible=!(m.safe>0&&m.storm<=0&&G.phase==='wave'&&t*11%1<.38)}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,muted=false;try{muted=localStorage.hordeMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
const last={};
function tone(f,to,len,vol=.2,type='sine',at=0){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const SOUND={throw:()=>hiss(1800,700,.13,.1,1.2),hit:()=>hiss(900,400,.06,.12,2),erased:()=>{hiss(2600,500,.16,.24,.8);tone(rr(300,380),140,.1,.09,'triangle')},star:()=>tone(1180,1560,.09,.05),heal:()=>{tone(520,780,.14,.14);tone(780,1040,.2,.12,'sine',.1)},ouch:()=>{tone(260,90,.3,.3,'sawtooth');hiss(500,150,.25,.3)},roll:()=>hiss(500,1300,.26,.16,.9),
  dash:()=>hiss(700,2600,.22,.2,1.5),spit:()=>tone(420,120,.18,.16,'triangle'),spill:()=>tone(240,70,.4,.24,'triangle'),slam:()=>{tone(110,34,.45,.55);hiss(300,90,.35,.4,.7)},bookfall:()=>{tone(150,50,.22,.35);hiss(700,200,.16,.25)},chalk:()=>hiss(1400,260,.3,.26,.6),beam:()=>tone(880,1760,.18,.09,'square'),snow:()=>{hiss(5200,1800,.5,.2,.7);tone(1760,880,.4,.1,'sine')},soda:()=>{hiss(500,2400,.4,.36,.6);tone(120,60,.2,.3)},pop:()=>{tone(700,1500,.1,.24);hiss(2500,1200,.12,.16)},bash:()=>{tone(170,70,.12,.3,'triangle');hiss(600,250,.1,.2)},storm:()=>{hiss(300,2200,1.5,.4,.8);tone(330,990,.9,.12,'triangle')},
  wave:()=>{for(let i=0;i<7;i++)tone(i%2?1320:1480,i%2?1300:1460,.09,.07,'square',i*.06)},clear:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.24,.14,'triangle',i*.1)),chose:()=>{tone(660,660,.1,.14,'triangle');tone(990,990,.2,.14,'triangle',.08)},over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2)),full:()=>[784,988,1319].forEach((f,i)=>tone(f,f,.18,.12,'sine',i*.07))};
const sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]&&SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.hordeMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}

/* ---------- what the rules say happened ---------- */
const BITS={crumple:['#fffaf0','#e8e2d2','#9fcaf2'],quiz:['#fffdf4','#d7263d','#8fc1ea'],pencil:['#ffc21f','#f0c795','#ff7f9d'],sticky:['#ffd84a','#ff8fb8','#7fdcff'],note:['#ffd84a','#ffe884'],book:['#b3202f','#f6ecd2','#f6ecd2'],inkling:['#7a35ff','#4a1fb0'],golem:['#e9c06a','#fff3d2','#b98a3a'],blot:['#7a35ff','#3a2a9a'],overdue:['#f3cf7a','#fff3d2','#3a2a1c']};
let shake=0,banner=0;
function happened(e,G){switch(e.k){
  case'erased':{const c=BITS[e.f.k],big=e.f.boss?70:e.f.r>.8?20:9;for(let i=0;i<big;i++)scrap(e.x+J(e.f.r),.4+Math.random()*e.f.r,e.z+J(e.f.r),c[i%c.length],e.f.boss?8:4,e.f.boss?.32:.17,e.f.boss?1.8:.9);puff(e.x,.6,e.z,'#fff6e0',e.f.r*2.6,.35,.6,.5);if(['inkling','blot'].includes(e.f.k))splat(e.x,e.z,'#5a2ad0',e.f.boss?3:1.1);const a=actors.get(e.f.id);if(a)a.gone=true;if(e.f.boss)shake=.7;sound('erased',45);break}
  case'hit':scrap(e.x+J(.4),.7,e.z+J(.4),BITS[e.f.k][0],2.5,.12,.5);sound('hit',50);break;
  case'throw':me.throwT=0;sound('throw',60);break;
  case'ouch':shake=.45;for(let i=0;i<8;i++)puff(e.x,1,e.z,'#ff5a68',.7,.4,3,.7);$('hurt').classList.remove('on');void $('hurt').offsetWidth;$('hurt').classList.add('on');sound('ouch');break;
  case'roll':for(let i=0;i<6;i++)puff(e.x+J(.5),.15,e.z+J(.5),'#cfe8dc',.8,.4,1.2,.35);sound('roll');break;
  case'heal':for(let i=0;i<8;i++)puff(e.x+J(.8),.6+Math.random(),e.z+J(.8),'#7dffb0',.4,.7,1.5,.8);sound('heal');break;
  case'star':sound('star',35);if(e.full)sound('full');break;
  case'slam':shake=.5;for(let i=0;i<22;i++){const a=i/22*TAU;puff(e.x+Math.cos(a)*e.r*.8,.2,e.z+Math.sin(a)*e.r*.8,'#e9dcc0',1.3,.55,2.4,.5)}sound('slam');break;
  case'bookfall':shake=Math.max(shake,.18);for(let i=0;i<8;i++)puff(e.x+J(2),.2,e.z+J(2),'#e9dcc0',1,.4,2,.45);sound('bookfall',60);break;
  case'splat':splat(e.x,e.z,'#5a2ad0',.8);break;case'spit':sound('spit',60);break;case'spill':splat(e.x,e.z,'#5a2ad0',2.2);sound('spill');break;
  case'dash':for(let i=0;i<5;i++)puff(e.x,.2,e.z,'#cfe8dc',.9,.4,1.6,.4);sound('dash',80);break;
  case'chalk':for(let i=0;i<16;i++)puff(e.x+J(e.r*1.4),.3+Math.random()*.8,e.z+J(e.r*1.4),'#ffffff',1.3,.6,1.8,.55);sound('chalk',50);break;
  case'snow':for(let i=0;i<34;i++){const a=i*2.4,d=Math.sqrt(i/34)*e.r;puff(e.x+Math.cos(a)*d,.2+Math.random()*1.2,e.z+Math.sin(a)*d,i%3?'#ffffff':'#a8e0ff',.8,.8,1.2,.75)}splat(e.x,e.z,'#d8f2ff',e.r);sound('snow');break;
  case'soda':for(let i=0;i<20;i++)puff(e.x+J(e.r*1.5),.2+Math.random()*1.5,e.z+J(e.r*1.5),['#ff5a3a','#ffb03a','#fff4e0'][i%3],1.2,.55,2.6,.7);for(let i=0;i<8;i++)scrap(e.x,.6,e.z,i%2?'#ff5a3a':'#ffd23a',6,.16,.8);splat(e.x,e.z,'#ff9a6a',e.r*.8);sound('soda',50);break;
  case'pop':for(let i=0;i<16;i++){const a=i/16*TAU;puff(e.x+Math.cos(a),.9+Math.sin(i*2)*.6,e.z+Math.sin(a),'#a8ecff',.5,.45,2.4,.9)}sound('pop');break;
  case'bash':for(let i=0;i<5;i++)puff(e.x+J(.6),.6,e.z+J(.6),'#ffe9a8',.7,.3,2.4,.8);sound('bash',40);break;
  case'beam':beamT=.26;beam.position.set(e.x,.75,e.z);beam.rotation.y=Math.PI/2-e.a;beam.scale.set(e.w*2,1,e.L);sound('beam');break;
  case'storm':sound('storm');shake=.25;break;
  case'wave':say(e.boss?e.boss:'Wave '+e.wave,e.boss?'Boss wave':e.fresh?NEW[e.fresh]:'');sound('wave');figure(e.wave<5?'golem':e.wave<9?'blot':'overdue').catch(()=>{});break;
  case'clear':say('Wave '+e.wave+' done','');sound('clear');break;
  case'pick':choices(G);break;case'chose':sound('chose');break;case'over':sound('over');finish(G);break}}
const NEW={crumple:'Crumpled homework is on the loose',quiz:'New: pop quizzes swerve as they run',pencil:'New: pencils stop, aim, then charge',inkling:'New: ink creatures spit from far away',sticky:'New: sticky pads break into small notes',book:'New: textbooks are slow but tough'};

/* ---------- the screen on top ---------- */
const ICON={volley:'<path d="M4 20 30 10 20 32 16 23Z"/><path d="M26 30l16-6-6 14-3-6z" opacity=".6"/>',pierce:'<path d="M3 24h30M27 14l16 10-16 10z" stroke="currentColor" stroke-width="5"/>',
  pencils:'<path d="M20 4h8v26l-4 9-4-9z"/><path d="M6 36a20 20 0 0 0 36 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',chalk:'<path d="M8 32 28 12l8 8-20 20z"/><circle cx="38" cy="10" r="3"/><circle cx="43" cy="17" r="2"/><circle cx="31" cy="5" r="2"/>',glue:'<path d="M20 4h8l2 10h-12zM15 16h18v26H15z"/><path d="M36 42c4 0 6 0 6-2" fill="none" stroke="currentColor" stroke-width="3"/>',beam:'<path d="M8 28 26 10l10 10-18 18z"/><path d="M6 32l8 8-9 3z"/><path d="M24 42h20" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  lunch:'<path d="M24 41C8 30 4 22 7 14c3-7 13-7 17 0 4-7 14-7 17 0 3 8-1 16-17 27z"/>',back:'<path d="M2 14 22 8l-7 14-3-6zM46 34l-20 6 7-14 3 6z"/><path d="M24 14v20" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>',boom:'<path d="M10 40a17 17 0 1 0-2-20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M4 8l3 15 14-6z"/>',
  bounce:'<path d="M4 10l14 26L30 14l12 20" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M46 42 34 38l9-7z"/>',soda:'<path d="M17 20h14l11 24H6z"/><circle cx="24" cy="12" r="5"/><circle cx="14" cy="8" r="3.5"/><circle cx="35" cy="7" r="4"/>',snow:'<path d="M24 4v40M7 14l34 20M41 14 7 34M18 7l6 6 6-6M18 41l6-6 6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  crane:'<path d="M3 10 24 26 45 10 30 34H18z"/><path d="M30 32l8-12 7 3-6 2-5 11z"/><path d="M18 33 5 30l11 8z"/>',bash:'<path d="M12 16a12 12 0 0 1 24 0v26H12z"/><path d="M17 26h14v9H17z" fill="#141218"/><path d="M19 8a5 5 0 0 1 10 0" fill="none" stroke="currentColor" stroke-width="3"/>',
  bubble:'<path d="M8 12h32v24H8z"/><path d="M14 20h14M14 28h20" stroke="#141218" stroke-width="3"/>'};
const icon=k=>`<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`,HEART='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 42C7 30 3 21 6 13c4-8 14-7 18 1 4-8 14-9 18-1 3 8-1 17-18 29z"/></svg>';
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=b?3.2:1.7}
const shown={};const set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
function hud(G,dt){set('hp',G.hp+'/'+G.most,()=>{$('hearts').innerHTML=Array.from({length:G.most},(_,i)=>`<i class="${i<G.hp?'':'off'}">${HEART}</i>`).join('');$('hearts').setAttribute('aria-label',`${G.hp} of ${G.most} hearts`)});
  set('wave',G.wave,v=>$('wave').textContent='Wave '+v);set('left',G.boss&&!G.boss.dead?'':G.phase==='wave'?G.left+' left':'',v=>$('left').textContent=v);set('erased',G.erased,v=>$('erased').textContent=v);
  const st=G.me.storm>0?0:Math.round(G.stars*100);set('stars',st,v=>{$('storm').style.setProperty('--p',v/100);$('storm').classList.toggle('full',v>=100)});
  const rw=Math.round((1-clamp(G.me.rollWait/G.rollFull()))*20)/20;set('roll',rw,v=>{$('roll').style.setProperty('--p',v);$('roll').classList.toggle('full',v>=1)});
  const B=G.boss&&!G.boss.dead?G.boss:null;set('boss',B?B.F.name:'',v=>{$('boss').hidden=!v;$('bossname').textContent=v});if(B)set('bosshp',Math.ceil(B.hp/B.max*200),v=>$('bossbar').style.width=v/2+'%');
  if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on');
  // arrows to the last few enemies, and to a boss, when they are out of sight
  const far=[];if(G.phase==='wave')for(const f of G.foes){if(!(f.boss||G.left<=5)||far.length>=5)continue;P3.set(f.x,.8,f.z).project(camera);if(Math.abs(P3.x)>1||Math.abs(P3.y)>1){const s=Math.max(Math.abs(P3.x),Math.abs(P3.y));far.push([P3.x/s,P3.y/s])}}
  document.querySelectorAll('.arrow').forEach((a,i)=>{const p=far[i];a.style.display=p?'block':'none';if(p)a.style.transform=`translate(${(p[0]*.46+.5)*innerWidth}px,${(.5-p[1]*.42)*innerHeight}px) rotate(${Math.atan2(-p[1]*innerHeight,p[0]*innerWidth)}rad)`})}
let pickAt=0;
function choices(G){pickAt=performance.now();$('pick').hidden=false;$('pickhead').textContent=`Wave ${G.wave} done. Pick one`;$('cards').innerHTML=G.choices.map((k,i)=>{const U=UPGRADES[k],l=G.level(k);return`<button class="card" data-i="${i}"><span class="ic">${icon(k)}</span><b>${U.n}</b><span class="d">${l&&U.m||U.d}</span><span class="lv">${l?`Level ${l} → ${l+1}`:'New'}</span><kbd>${i+1}</kbd></button>`}).join('')}
// a short wait first, so a key or a tap from the fight doesn't pick by accident
function pick(i){if(performance.now()-pickAt<450||!G||!G.choose(i))return;$('pick').hidden=true;keys.clear();focus()}
function finish(G){const info=`Reached wave ${G.wave}`;setTimeout(()=>{$('end').hidden=false;$('endscore').textContent=G.erased;$('endwave').textContent=info;$('again').hidden=!!HOST},900);if(HOST&&HOST.end)try{HOST.end(G.erased)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(G.erased,info)}catch(e){}},3600)}

/* ---------- controls ---------- */
const keys=new Set(),INPUT={mx:0,mz:0,aim:null,fire:false,tap:false,roll:false,storm:false};let mouse=null,down=false,stick=null,aimer=null,paused=false,G=null;
const MOVE={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
// for a laptop without a mouse: the arrow keys throw in their direction
const THROW={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(MOVE[c]||THROW[c]||c==='Space')e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled)begin();return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}
  if(!$('pick').hidden){const i=['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].indexOf(c);if(i>=0)pick(i%3);return}
  if(MOVE[c]||THROW[c])keys.add(c);if(c==='Space'||c.startsWith('Shift'))INPUT.roll=true;if(c==='KeyE'||c==='KeyQ')INPUT.storm=true});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();down=INPUT.tap=false;stick=aimer=null;knob()};
addEventListener('blur',()=>{letGo();if(G&&G.phase==='wave')pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='wave')pause(true)});
const knob=()=>{for(const[id,s]of[['stick',stick],['aimer',aimer]]){$(id).hidden=!s;if(s){$(id).style.transform=`translate(${s.x0}px,${s.y0}px)`;$(id).firstElementChild.style.transform=`translate(${s.dx*44}px,${s.dy*44}px)`}}};
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
// a mouse points and clicks. On a touch screen the left thumb walks and the right thumb throws.
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};if(e.button===2)INPUT.storm=true;else if(e.button===0){down=INPUT.tap=true;try{view.setPointerCapture(e.pointerId)}catch(_){}}}
  else{document.body.classList.add('touch');const s={id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0,dy:0};if(e.clientX<innerWidth/2)stick??=s;else aimer??=s;knob()}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};return}for(const s of[stick,aimer])if(s&&e.pointerId===s.id){let dx=(e.clientX-s.x0)/44,dy=(e.clientY-s.y0)/44;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}s.dx=dx;s.dy=dy;knob()}});
const up=e=>{if(e.pointerType==='mouse'){if(e.type!=='pointerup'||e.button===0)down=false;return}if(stick&&e.pointerId===stick.id)stick=null;if(aimer&&e.pointerId===aimer.id){if(Math.hypot(aimer.dx,aimer.dy)<=.3)INPUT.tap=true;aimer=null}knob()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('roll').addEventListener('pointerdown',e=>{e.preventDefault();INPUT.roll=true});$('storm').addEventListener('pointerdown',e=>{e.preventDefault();INPUT.storm=true});
$('cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b)pick(+b.dataset.i)});$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase==='over'||!$('pick').hidden))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
const ray=new THREE.Raycaster(),ground=new THREE.Plane(UP,-.7),hitAt=V();
function input(){let x=0,z=0;for(const k of keys)if(MOVE[k]){x+=MOVE[k][0];z+=MOVE[k][1]}if(stick&&Math.hypot(stick.dx,stick.dy)>.18){x=stick.dx;z=stick.dy}INPUT.mx=x;INPUT.mz=z;
  let ax=0,az=0;for(const k of keys)if(THROW[k]){ax+=THROW[k][0];az+=THROW[k][1]}if(aimer&&Math.hypot(aimer.dx,aimer.dy)>.3){ax=aimer.dx;az=aimer.dy}
  INPUT.line=!!(ax||az);INPUT.fire=down||INPUT.line;INPUT.aim=null;
  if(INPUT.line)INPUT.aim=Math.atan2(az,ax);
  else if(mouse){ray.setFromCamera({x:mouse.x/innerWidth*2-1,y:1-mouse.y/innerHeight*2},camera);if(ray.ray.intersectPlane(ground,hitAt))INPUT.aim=Math.atan2(hitAt.z-G.me.z,hitAt.x-G.me.x)}return INPUT}

/* ---------- drawing one moment ---------- */
const stormAt=i=>[i*2.399,.5+(i*.618%1)*2.3];
function draw(G,dt,t){
  drawStudent(G,dt,t);const m=G.me;
  for(const f of G.foes){if(FIG[f.k]){if(!drawActor(f,dt))swarm.book.put(f.x,f.lift||0,f.z,0,Math.PI/2-f.face,0,f.r);under.put(f.x,.02,f.z,0,0,0,f.r*1.5);continue}
    const S=swarm[f.k],yaw=Math.PI/2-f.face,sp=Math.hypot(f.vx||0,f.vz||0),c=f.hurt>0?FLASH:f.ice>0?ICED:f.slow?GLUED:WHITE,rate={crumple:9,quiz:10,pencil:15,sticky:7.5,note:13,book:5}[f.k]*(f.slow?.6:1);f.hop=(f.hop??f.ph)+(f.ice>0?0:rate*dt*(sp>.1?1:.25));
    const s=Math.abs(Math.sin(f.hop)),grow=ease(f.age*4+.2),land=1-s,h=(f.k==='book'?.28:f.k==='sticky'?.3:.26)*s*(sp>.1?1:.2),sq=1-.16*land**4;let rx=f.k==='pencil'?0:-.2,rz=Math.sin(f.hop)*(f.k==='book'?.11:.09),y=h;
    if(f.act==='wind'){rx=-.12;y=.05;rz=Math.sin(t*46)*.06}else if(f.act==='dash'){rx=.1;y=.04;if(Math.random()<.4)puff(f.x,.2,f.z,'#cfe8dc',.6,.3,.8,.35)}else if(f.k==='quiz')rx=-.12+Math.sin(t*7+f.ph)*.1;
    S.put(f.x,y,f.z,rx,yaw,rz,grow/Math.sqrt(sq),grow*sq,grow/Math.sqrt(sq),c)}
  for(const k in swarm)swarm[k].done();drawFallen(dt);
  for(const s of G.shots){const a=Math.atan2(s.vx,s.vz);planes.put(s.x,.95,s.z,.02,a,Math.sin(t*18+s.id)*.22,s.soda?1.45:1.15,undefined,undefined,s.soda?FIZZ:WHITE);streaks.put(s.x,.92,s.z,0,a,0,.2,1,1.25)}
  if(m.storm>0){const k=1-m.storm/STORM.time,on=Math.min(1,k*6)*Math.min(1,m.storm*4);for(let i=0;i<54;i++){const[a0,y]=stormAt(i),r=(1.2+(i*.381%1)*(STORM.reach-1.5))*ease(k*2.6),a=a0+t*(9-r*.55);planes.put(m.x+Math.cos(a)*r,y,m.z+Math.sin(a)*r,0,-a,.75,1.25*on,undefined,undefined,WHITE);if(i%3===0)streaks.put(m.x+Math.cos(a)*r,y,m.z+Math.sin(a)*r,0,-a,0,.3,1,2.2*on)}if(Math.random()<.7)puff(m.x+J(9),.3,m.z+J(9),'#dff3ff',1.4,.5,2.5,.25)}
  // where the airplanes will go, for players without a mouse pointer
  if(INPUT.line&&G.phase==='wave')streaks.put(m.x+Math.cos(m.aim)*7,.06,m.z+Math.sin(m.aim)*7,0,Math.PI/2-m.aim,0,.4,1,6);
  planes.done();streaks.done();
  for(const c of G.cranes)cranes.put(c.x,c.y,c.z,c.f?.35:0,Math.PI/2-c.a,0,1.1,1.1*(.45+Math.abs(Math.sin(t*(c.f?16:7)+c.y))),1.1);cranes.done();
  bubble.visible=!!G.level('bubble')&&m.bubble<=0&&G.phase!=='over';if(bubble.visible){bubble.position.set(m.x,.85,m.z);bubble.scale.setScalar(1+Math.sin(t*2.4)*.025)}
  for(const b of G.blobs){const s=1+Math.sin(t*16+b.id)*.08;blobs.put(b.x,.65,b.z,0,0,0,s,2-s,s);under.put(b.x,.02,b.z,0,0,0,.34)}blobs.done();
  for(const p of G.drops){const y=.42+Math.sin(t*4+p.id)*.08,s=ease(p.age*5);if(p.k==='star')stars.put(p.x,y,p.z,-.75,Math.sin(t*2.6+p.id)*.7,0,s*1.05);else apples.put(p.x,y-.25,p.z,0,t*1.5,0,s*1.15);under.put(p.x,.015,p.z,0,0,0,.28)}stars.done();apples.done();under.done();
  const n=G.level('pencils');if(n)for(let i=0;i<=n;i++){const a=G.ring+i/(n+1)*TAU;ring.put(m.x+Math.cos(a)*2.1,.75,m.z+Math.sin(a)*2.1,0,-a,0,1.25)}ring.done();
  for(const b of G.bombs){const k=b.t/b.T;chalks.put(mix(b.x0,b.x,k),.9+Math.sin(Math.PI*k)*2.6-k*.7,mix(b.z0,b.z,k),k*9,b.id,k*4,1)}chalks.done();
  for(const w of G.warn){const k=clamp(w.t/w.wait);marks.put(w.x,.03,w.z,0,0,0,w.r);marksIn.put(w.x,.035,w.z,0,0,0,w.r*k);if(w.book&&k>.45)falling.put(w.x,.3+(1-(k-.45)/.55)**1*13,w.z,-Math.PI/2+(1-k)*.8,w.id,(1-k)*2,1)}marks.done();marksIn.done();falling.done();
  for(const g of G.glue)glueM.put(g.x,.02,g.z,0,g.id,0,g.r*ease(g.age*6)*ease(g.life*2));glueM.done();
  for(let i=ink.length;i--;){const s=ink[i];s.l-=dt;if(s.l<=0){ink.splice(i,1);continue}splats.put(s.x,.018,s.z,0,s.a,0,s.r*ease((7-s.l)*8)*ease(s.l),1,s.r*ease((7-s.l)*8)*ease(s.l),s.c)}splats.done();
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vx*=1-dt*1.6;s.vz*=1-dt*1.6;s.vy-=11*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<.04){s.y=.04;s.vx=s.vz=s.vy=s.w=0}s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.s;scrapM.put(s.x,s.y,s.z,s.y<.05?-Math.PI/2:s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}scrapM.done();
  let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.8)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  beamT-=dt;beam.visible=beamT>0;beam.material.opacity=clamp(beamT/.26)*.75;
  // the camera follows, and stops before it would show nothing but desk
  const wide=clamp(1.5/camera.aspect,1,1.75),d=G.boss&&!G.boss.dead?1.14:1,tx=clamp(m.x+m.vx*.12,-MAT.x+6.5,MAT.x-6.5),tz=clamp(m.z+m.vz*.12,-MAT.z+4,MAT.z-3.4);zoom+=(wide*d-zoom)*(1-Math.exp(-dt*2));const k=1-Math.exp(-dt*5);look.x+=(tx-look.x)*k;look.z+=(tz-look.z)*k;shake=Math.max(0,shake-dt*1.6);const sh=CALM?0:shake*shake*.9;
  if(title){const w=Math.max(1,1.25/camera.aspect);camera.position.set(0,2.5+w*.4,5.4*w+1.1);camera.lookAt(0,1.15,0)}else{camera.position.set(look.x+VIEW.x+J(sh),VIEW.y*zoom+J(sh),look.z+VIEW.z*zoom);camera.lookAt(look.x,.4,look.z-.4)}
  sun.target.position.set(look.x,0,look.z-1);sun.position.copy(sun.target.position).addScaledVector(SUN,32);
  R.render(scene,camera)}
let zoom=1.15,title=true;

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*Math.PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false;
function advance(dt){clock+=dt;if(!paused){const I=input();left=Math.min(left+dt,.1);while(left>=1/60){G.step(1/60,I);left-=1/60;I.roll=I.storm=I.tap=false}for(const e of G.events.splice(0))happened(e,G)}draw(G,paused?0:dt,clock);hud(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function reset(){for(const[id,a]of actors)away(id,a);ink.length=0;G=newGame();look.set(0,0,0);for(const k in shown)delete shown[k]}
// the start screen: the student in front, the horde behind
function pose(){const G=newGame();for(const[k,x,z,a]of[['crumple',-1.75,-.7,1.4],['book',2.35,-2.1,1.75],['quiz',1.45,-.5,1.8],['sticky',-2.75,-2.1,1.3],['pencil',3.5,-.6,2.1],['crumple',.6,-2.6,1.6],['note',-.95,.35,1.3],['inkling',-1,-3.1,1.4],['crumple',-4,-.4,1.1]])G.foes.push({id:-G.foes.length-1,k,F:FOES[k],x,z,r:FOES[k].r,face:a,age:9,ph:x*3,hurt:0,vx:0,vz:0});return G}
function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');reset();G.start();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});bar(.15);desk();await Promise.all([student(HOST&&HOST.look),figure('inkling').catch(()=>{})]);bar(.8);G=newGame();for(const k in swarm)swarm[k].put(0,-9,0,0,0,0,1);
    for(const k in swarm){swarm[k].m.count=1;swarm[k].m.visible=true}await programs(R,scene,camera);bar(1);G=pose();draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/horde: stop the clock and step it by hand
if(QS.has('test'))window.HORDE={get G(){return G},begin,pick,advance,INPUT,keys,quality,R,scene,camera,me:()=>me,actors,hold:v=>{hold=v},set auto(f){input=f}};
