/* The look, the sound and the controls of Dodgeball Duel. What happens in the game is decided in dodge-rules.js; this draws it.
   Metres. The ring lies around 0,0; the camera looks from +z and the crowd sits at the far end. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251001';
import {early,programs,also,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251001';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251001';
import * as K from './rumble-pose.js?v=202612251001';
import {newGame,RING,BR,CHEST,TWISTS,POWERS,LIVES,DASH,PERFECT,DOWN} from './dodge-rules.js?v=202612251001';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const SIZE=1.72;

/* ---------- who plays ---------- */
const kid=(skin,hair,hairc,face,nose,top,bottom,shoes,more={})=>({skin,hair,hairc,eyes:face,eyec:'#5a3a22',brows:face,nose,mouth:'B',hat:null,eyewear:null,extra:null,top,bottom,shoes,...more}),m=(m,main,trim='#ffffff',c={})=>({m,c:{main,trim,...c}}),run=(c,k='runners')=>m(k,c,'#ffffff',{sole:'#ffffff',lace:'#ffffff'});
// a student with no saved look (the demo), and the classmate who plays with you
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
// the classmates of the ring, and the three who fight alone
const MATES=[
  kid('#e3b08a','U','#8a3f1e','C','B',m('jersey','#e2691e','#ffffff',{seam:'#a34610'}),m('shorts','#22314f'),run('#ffffff'),{eyec:'#4a7fb8'}),
  kid('#8a5a3a','H','#1f1814','C','E',m('tee','#1f9d6b'),m('joggers','#27304f'),run('#1f9d6b','sneakers')),
  kid('#c98d62','W','#2a1c14','A','B',m('hoodie','#7a4fe0','#ffffff'),m('leggings','#2a2138'),run('#ffd23a')),
  kid('#f0c9a4','T','#c98a3a','B','A',m('polo','#0e9aa7','#ffffff',{seam:'#0a6f78'}),m('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff','sneakers'),{eyewear:m('round','#22242c')}),
  kid('#6d4327','P','#17110e','D','D',m('tank','#c2408f'),m('shorts','#2a2138'),run('#c2408f','hightops'))];
const CHIEFS=[
  kid('#d9a273','I','#2a1c14','A','B',m('jersey','#b3312e','#ffffff',{seam:'#7d1f1d'}),m('shorts','#1f1f28'),run('#b3312e','hightops')),
  kid('#e8c0a0','N','#7a6a5c','B','E',m('polo','#2f6fc4','#ffffff',{seam:'#1d4a88'}),m('joggers','#1d2847'),run('#ffffff'),{beard:'C'}),
  kid('#8a5a3a','T','#b9b4ad','C','B',m('cardigan','#39455f','#26304a',{under:'#ffffff',seam:'#26304a'}),m('jeans','#4a4038','#4a4038',{cuff:'#5c5046',seam:'#6b5d50'}),run('#6b4a2f','loafers'),{eyewear:m('square','#b3312e')})];
const COLORS=['#ffd21f','#ff8a3d','#35c98a','#a07bff','#2fc4d3','#ff6fbd'];

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
const scene=new THREE.Scene();scene.background=new THREE.Color('#cfd9ea');scene.fog=new THREE.Fog('#cfd9ea',45,95);
const camera=new THREE.PerspectiveCamera(42,1.6,.5,120);
const hemi=new THREE.HemisphereLight('#ffffff','#c79a63',1.75),sun=new THREE.DirectionalLight('#fff3dc',2.1);sun.castShadow=true;sun.position.set(-5,17,8);sun.target.position.set(0,0,-.5);Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-11,near:2,far:36});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,18,14),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
const box=(c,x,y,z,w,h,d,ry=0)=>part(cube,c,[x,y,z],[0,ry,0],[w,h,d]);
function bar(c,a,b,r=.03,n=10){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});g.translate(0,0,-d/2+b);return g}
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,...o}),solid=paint(),shiny=paint({roughness:.35});
const mesh=(g,mat=solid,cast=true,at=scene)=>{const o=new THREE.Mesh(Array.isArray(g)?join(g):g,mat);o.castShadow=cast;o.receiveShadow=true;at.add(o);return o};

/* ---------- the gym ---------- */
const RX=10.6,BACK=-13,TOP=9.5,FRONT=17;
{ // the floor: boards, and the court painted on it
  const S=96,X0=-RX,Z0=BACK,w=RX*2,d=FRONT-BACK,c=canvas(Math.round(w*S),Math.round(d*S),(x,W,H)=>{x.scale(S,S);x.translate(-X0,-Z0);const pl=.16;for(let i=0;i*pl<w;i++){let z=Z0-noise(i*3.1)*2.4;while(z<FRONT){const l=1.7+noise(i*7.7+z)*1.2,q=noise(i*13.7+z*3.3);x.fillStyle=`hsl(${31+q*4},${56+q*6}%,${64+q*7}%)`;x.fillRect(X0+i*pl,z,pl+.01,l);x.fillStyle='rgba(110,66,24,.22)';x.fillRect(X0+i*pl,z,.012,l);x.fillRect(X0+i*pl,z,pl,.014);z+=l}}
    const disc=(r,c)=>{x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()},line=(r,w)=>{x.strokeStyle='#ffffff';x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()};disc(RING,'rgba(38,104,196,.9)');disc(3.1,'rgba(243,146,55,.9)');disc(.9,'rgba(255,255,255,.92)');
    x.save();x.beginPath();x.arc(0,0,RING,0,TAU);x.clip();x.globalAlpha=.10;for(let i=0;i*pl<RING*2;i++){x.fillStyle='#1a1a30';x.fillRect(-RING+i*pl,-RING,.014,RING*2)}x.restore();line(RING-.05,.12);line(3.1,.08);x.lineWidth=.08;x.beginPath();x.moveTo(-RING,0);x.lineTo(-.9,0);x.moveTo(.9,0);x.lineTo(RING,0);x.stroke();
    x.save();x.translate(0,8.6);x.fillStyle='rgba(47,111,196,.9)';x.font='1.5px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('ORCUTT',0,0);x.restore()});
  const t=texture(c),f=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.42}));f.position.set(0,0,(BACK+FRONT)/2);f.receiveShadow=true;scene.add(f)}
const brick=texture(canvas(512,512,(x,w,h)=>{x.fillStyle='#e9dcc4';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let i=-1;i<9;i++){const q=noise(r*17+((i+8)%8)*5.3);x.fillStyle=`hsl(${38+q*4},${40+q*8}%,${86+q*5}%)`;x.fillRect(i*64+(r%2?32:0)+1.5,r*32+1.5,61,29)}}),1);
{ const wall=(w,h,x,y,z,ry)=>{const t=brick.clone();t.repeat.set(w/3.2,h/3.2);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.95}));o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;scene.add(o)};
  const far=BACK-6.4;wall(RX*2+2,TOP+13,0,(TOP+13)/2,far,0);for(const s of[-1,1])wall(FRONT-far,TOP+13,s*RX,(TOP+13)/2,(FRONT+far)/2,-s*PI/2);
  const o=[];for(const s of[-1,1]){ // pads along the side walls, a painted band over them
    for(let i=0;i<13;i++)o.push(part(slab(1.86,1.9,.16,.06,.04),i%2?'#2f6fc4':'#ffb52e',[s*(RX-.09),1.05,BACK+1.2+i*1.92],[0,s*PI/2,0]));o.push(box('#2f6fc4',s*(RX-.02),4,(FRONT+far)/2,.04,.34,FRONT-far),box('#ffffff',s*(RX-.02),4.32,(FRONT+far)/2,.04,.1,FRONT-far));
    // high windows with bars
    for(const z of[-9,-3.4,2.2,7.8]){o.push(box('#f7f4ec',s*(RX-.05),7.4,z,.12,.16,4.3),box('#f7f4ec',s*(RX-.05),5.3,z,.2,.16,4.3));for(const q of[-2.1,-1.05,0,1.05,2.1])o.push(box('#f7f4ec',s*(RX-.05),6.35,z+q,.1,2.1,.1))}
    // a basketball hoop, folded up against the wall
    o.push(box('#ffffff',s*(RX-.5),4.9,-.4,.08,1.5,2.3),box('#e2502e',s*(RX-.56),4.6,-.4,.03,.08,.8),box('#e2502e',s*(RX-.56),5.05,-.4,.03,.08,.8),box('#e2502e',s*(RX-.56),4.82,-.8,.03,.5,.08),box('#e2502e',s*(RX-.56),4.82,0,.03,.5,.08),bar('#5b6478',[s*RX,5.4,-1],[s*(RX-.5),5.1,-1],.05),bar('#5b6478',[s*RX,5.4,.2],[s*(RX-.5),5.1,.2],.05),part(new THREE.TorusGeometry(.26,.025,8,26).rotateX(PI/2),'#e2502e',[s*(RX-.86),4.45,-.4]))}
  mesh(o,solid,false);const glass=new THREE.MeshBasicMaterial({color:'#dff2ff'});for(const s of[-1,1])for(const z of[-9,-3.4,2.2,7.8]){const g=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.1),glass);g.position.set(s*(RX-.02),6.35,z);g.rotation.y=-s*PI/2;scene.add(g)}}
// bleachers with the crowd
const ROWS=5,rowZ=i=>BACK-.9-i*1.05,rowY=i=>.75+i*.72,fans=[];
{ const o=[box('#2f6fc4',0,.52,BACK-.05,RX*2,1.04,.12),box('#ffffff',0,1.07,BACK-.05,RX*2,.09,.2)];for(let i=0;i<ROWS;i++){o.push(box('#c98f52',0,rowY(i)-.05,rowZ(i),RX*2-.3,.1,1.05),box('#5b6b8e',0,rowY(i)/2-.05,rowZ(i)+.5,RX*2-.3,rowY(i),.05));for(let k=0;k<17;k++){if(noise(i*31+k*7.3)<.12||Math.abs(k-8)<1&&i<ROWS)continue;fans.push([(k-8)*1.2+(noise(k+i*9)-.5)*.35,rowY(i),rowZ(i)+(noise(k*3+i)-.5)*.2,0,Math.floor(noise(k*5.1+i*17)*16),noise(k*2.3+i*5.7),.95+noise(k+i*4)*.13,.9-i*.035])}}
  // the stairs in the middle
  for(let i=0;i<ROWS*2;i++)o.push(box('#e9e4d8',0,(i+1)*.36/2+.2,BACK-.55-i*.52,1.7,(i+1)*.36+.4,.52));mesh(o,solid,false)}
const uTime={value:0},uExcite={value:.1};
{ const crowdTex=new THREE.TextureLoader().load(new URL('./art/rumble/crowd.webp',import.meta.url).href,()=>{crowdIn=true});crowdTex.colorSpace=THREE.SRGBColorSpace;crowdTex.anisotropy=4;
  const g=new THREE.InstancedBufferGeometry(),h=2,w=h*128/176;g.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,0,0,w/2,0,0,w/2,h,0,-w/2,h,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(0,4))),4));g.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(4,8))),4));g.instanceCount=fans.length;
  const mt=new THREE.ShaderMaterial({uniforms:{t:{value:crowdTex},uTime,uExcite},side:THREE.DoubleSide,alphaToCoverage:true,
    vertexShader:`attribute vec4 aP,aL;uniform float uTime,uExcite;varying vec2 vU;varying float vS;void main(){float id=aL.y,k=floor(uTime*(1.6+id)+id*9.),r=fract(sin(k*12.9+id*78.2)*437.5),row=0.;float up=step(fract(id*7.7),uExcite);
      if(up>.5)row=2.+step(.5,r);else if(r<.16+uExcite*.6)row=1.;float hop=up*abs(sin(uTime*(6.+id*3.)+id*20.))*.26;vec3 p=position*aL.z;p.y+=hop;vec4 q=viewMatrix*vec4(aP.x+p.x,aP.y+p.y,aP.z,1.);vS=aL.w;vU=vec2((aL.x+uv.x)/16.,1.-(row+1.-uv.y)/4.);gl_Position=projectionMatrix*q;}`,
    fragmentShader:`uniform sampler2D t;varying vec2 vU;varying float vS;void main(){vec4 c=texture2D(t,vU);float a=clamp((c.a-.45)/max(fwidth(c.a),.0001)+.5,0.,1.);if(a<.02)discard;gl_FragColor=vec4(c.rgb/max(c.a,.3)*c.a*vS,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  const o=new THREE.Mesh(g,mt);o.frustumCulled=false;scene.add(o)}
let crowdIn=false;
// the scoreboard on the far wall, and two banners
const scr=canvas(768,256,()=>{}),scrT=texture(scr),signs=new THREE.Group();scene.add(signs);
{const z=BACK-6.25;mesh([part(slab(7.4,2.7,.3,.12,.04),'#1d2847',[0,7.15,z])],solid,false,signs);const p=new THREE.Mesh(new THREE.PlaneGeometry(7,2.333),new THREE.MeshBasicMaterial({map:scrT}));p.position.set(0,7.15,z+.17);signs.add(p);
  [['GO TEAM!','#ffb52e','#1d2847',-7.3],['ORCUTT GYM','#2f6fc4','#ffffff',7.3]].forEach(([t,a,b,x])=>{const T=texture(canvas(512,192,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle=b;c.lineWidth=8;c.strokeRect(14,14,w-28,h-28);c.fillStyle=b;c.font='92px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+6,w-70)})),o=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.8),new THREE.MeshStandardMaterial({map:T,roughness:.9}));o.position.set(x,7.2,z);signs.add(o)})}
let scrKey='';
function screen(G){const n=G.alive().length,b=G.balls[0],sp=Math.round(b?b.v:0),k=[G.round,n,sp].join();if(k===scrKey)return;scrKey=k;const x=scr.getContext('2d');x.fillStyle='#0c1222';x.fillRect(0,0,768,256);x.fillStyle='#e2502e';x.fillRect(12,12,744,58);x.textAlign='center';x.textBaseline='middle';x.font='40px '+FONT;x.fillStyle='#fff';x.fillText('ROUND '+(G.round+1),384,44);x.font='34px '+FONT;x.fillStyle='#9fb2dd';x.fillText('LEFT',195,100);x.fillText('BALL SPEED',573,100);x.font='118px '+FONT;x.fillStyle='#ffd23a';x.fillText(n,195,186);x.fillText(sp,573,186);scrT.needsUpdate=true}

/* ---------- the balls ---------- */
const ballT=texture(canvas(512,256,(x,w,h)=>{x.fillStyle='#e23a2e';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=noise(i)<.5?'rgba(120,10,8,.16)':'rgba(255,170,150,.14)';x.fillRect(noise(i*1.7)*w,noise(i*2.3)*h,2,2)}x.fillStyle='#ffffff';x.fillRect(0,h*.44,w,h*.12);x.fillStyle='#a81f18';for(const y of[.425,.56])x.fillRect(0,h*y,w,4)}));
const ballG=new THREE.SphereGeometry(1,28,20),ballM=new THREE.MeshStandardMaterial({map:ballT,roughness:.55}),litM=new THREE.MeshBasicMaterial({map:ballT,color:'#ffd9c9',toneMapped:false}),glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
/* each ball draws the way it came as a soft ribbon that faces the camera */
const TR=16,NB=4,balls=Array.from({length:NB},()=>{const o=new THREE.Mesh(ballG,ballM);o.scale.setScalar(BR);o.castShadow=true;scene.add(o);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));glow.renderOrder=4;scene.add(glow);
  const g=new THREE.BufferGeometry(),P=new Float32Array(TR*6),C=new Float32Array(TR*8),ix=[];for(let i=0;i<TR-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,4));const t=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));t.frustumCulled=false;t.renderOrder=3;scene.add(t);return{o,glow,t,P,C,way:[],q:new THREE.Quaternion(),of:null,squash:0,ax:V(0,0,1)}});

/* ---------- marks on the floor ---------- */
const markT=(f)=>texture(canvas(256,256,(x,w)=>{x.translate(128,128);f(x)}));
const flat=(t,s,o=3)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));q.scale.setScalar(s);q.position.y=.02;q.renderOrder=o;q.visible=false;scene.add(q);return q};
const wheel=(x,r0,r1,n,gap)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=a+TAU/n*(1-gap);x.beginPath();x.arc(0,0,r1,a,b);x.arc(0,0,r0,b,a,true);x.closePath();x.fill()}};
const discT=markT(x=>{const g=x.createRadialGradient(0,0,60,0,0,124);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.8,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,124,0,TAU);x.fill()}),ringT=markT(x=>{x.fillStyle='#fff';wheel(x,106,124,1,0)}),huntT=markT(x=>{x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.arc(0,0,120,0,TAU);x.fill();x.fillStyle='#fff';wheel(x,102,122,1,0)}),sightT=markT(x=>{x.fillStyle='#fff';wheel(x,92,114,4,.34);for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(0,-66);x.lineTo(17,-98);x.lineTo(-17,-98);x.fill()}});
const feet=[0,1,2,3,4,5].map(()=>flat(discT,1.05,2)),hunts=[0,1,2].map(()=>flat(huntT,1.5,3)),ringQ=flat(ringT,2,4),sightQ=flat(sightT,1.75,3);
const RED=new THREE.Color('#ff3b2b'),YOURS=new THREE.Color('#ffd21f'),GO=new THREE.Color('#4dff9a'),PALE=new THREE.Color('#ffffff');


/* ---------- bits that fly ---------- */
const PUFFS=180,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));\n#include <colorspace_fragment>\n}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,vx=0,vy=0,vz=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz,c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const SC=160,scraps=[],scrapM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),SC),starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.45:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}).translate(0,0,-.15)})(),starM=new THREE.InstancedMesh(starG,new THREE.MeshLambertMaterial({color:'#fff'}),60),stars=[];
for(const q of[scrapM,starM]){q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,col.set('#fff'));scene.add(q)}
const CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'],M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V();
const fling=(l,max,x,y,z,c,v,size,life,up=1)=>{if(l.length<max)l.push({x,y,z,vx:J(v*2),vy:up+Math.random()*v,vz:J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.7),l:life,r:Math.random()*6,w:J(14)})};
function bits(dt){for(const[l,q,g,f]of[[scraps,scrapM,7,1.4],[stars,starM,9,1]]){let n=0;for(let i=l.length;i--;){const s=l[i];s.l-=dt;if(s.l<=0){l.splice(i,1);continue}s.vy-=g*dt;if(l===scraps)s.vy=Math.max(s.vy,-2.6);s.vx*=1-dt*1.3;s.vz*=1-dt*1.3;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<.03){s.y=.03;s.vy=0;s.w=0}s.r+=s.w*dt;const k=Math.min(1,s.l*4)*s.k;q.setMatrixAt(n,M4.compose(P3.set(s.x,s.y,s.z),QT.setFromEuler(EU.set(s.r,s.r*1.3,s.r*.7)),S3.set(k,k*f,k)));q.setColorAt(n++,s.c)}q.count=n;q.visible=n>0;if(n){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}}
  let n=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],n*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],n*4);pS[n++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,n);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true}

/* ---------- the students and their lunch trays ---------- */
const men=[];
// a cafeteria tray in heights of a student: it faces +z and is held at its two short sides
const TW_=.142,TH_=.108,trayG=(()=>{const g=[part(slab(TW_*2,TH_*2,.016,.028,.005),'#ffffff',[0,0,0])],rim=(w,h,r,z)=>{const p=[],n=8;for(const[cx,cy,a0]of[[w-r,h-r,0],[r-w,h-r,1],[r-w,r-h,2],[w-r,r-h,3]])for(let i=0;i<=n;i++){const a=(a0+i/n)*PI/2;p.push(V(cx+Math.cos(a)*r,cy+Math.sin(a)*r,z))}return new THREE.CatmullRomCurve3(p,true,'catmullrom',.1)};
  g.push(part(new THREE.TubeGeometry(rim(TW_-.004,TH_-.004,.026,0),96,.0085,8,true),'#ffffff',[0,0,.009]));
  for(const[x,y,w,h]of[[-.055,-.034,.118,.1],[.07,-.034,.09,.1],[-.07,.052,.088,.05],[.04,.052,.115,.05]])g.push(part(new THREE.TubeGeometry(rim(w/2,h/2,.014,0),56,.0032,6,true),'#e4e4e4',[x,y,.0085]));return join(g)})();
async function man(look,i){const st=await makeStudent();await st.set(look,breath);const at=new THREE.Group(),tip=new THREE.Group();at.add(tip);st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;tip.position.y=.43*SIZE;tip.add(st.root);scene.add(at);
  const tray=mesh(trayG,paint({roughness:.42,color:COLORS[i]}),true,st.root);
  const q={i,st,at,tip,tray,P:K.newPose(),A:K.newPose(),fresh:true,yaw:0,ph:i*.23,run:0,sf:0,sl:0,feet:null,grip:null,fw:0,first:null,up:0,twist:0,mood:0,T:{y:.545,z:.16,p:-.3,r:0,a:0,lean:0},turning:false};men[i]=q;return q}
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1.08,32,24),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));vec3 c=mix(vec3(.55,.86,1.),vec3(1.,.8,1.),f*f);float s=smoothstep(.93,.98,dot(normalize(n),normalize(vec3(-.45,.7,.55))));gl_FragColor=vec4(c+s*.4,(.07+.6*pow(f,2.4)+s*.6)*k);}'}));bubble.visible=false;bubble.renderOrder=6;scene.add(bubble);
/* Standing still, a foot stays exactly where it is on the floor while the body settles or turns above it. When it ends up too far from
   where it belongs, it is lifted and set down there, one foot at a time (the same idea as in rumble-hd.js). f: that foot's place in the gym; f.s: how far through its step */
const SIDES=['Left','Right'];
function plant(q,P,p,tall,dt,off){const sp=Math.hypot(q.sf,q.sl),c=Math.cos(q.yaw),s=Math.sin(q.yaw),out=o=>({...o,x:p.x+(o.x*c+o.z*s)*tall,z:p.z+(o.z*c-o.x*s)*tall,yaw:o.yaw+q.yaw}),into=o=>{const x=(o.x-p.x)/tall,z=(o.z-p.z)/tall;return{...o,x:x*c-z*s,z:x*s+z*c,yaw:o.yaw-q.yaw}},near=(o,k,to)=>o[k]+=(to-o[k])*(1-Math.exp(-22*dt));
  const on=!off&&sp<(q.feet?.65:.45);if(!on){if(q.feet&&(q.fw=(off?0:q.fw-dt/.1))<=0)q.feet=null;if(!q.feet)return}else{if(!q.feet){q.feet={};for(const k of SIDES)q.feet[k]={...out(K.footOf(P,k)),...(q.grip?{x:q.grip[k].x,z:q.grip[k].z}:{})}}else if(q.fw<.99)for(const k of SIDES){const a=out(K.footOf(P,k)),f=q.feet[k];for(const n of['x','y','z','pitch','toe'])f[n]=mix(a[n],f[n],q.fw);f.yaw=a.yaw+wrap(f.yaw-a.yaw)*q.fw;f.s=undefined}q.fw=1}
  const F=q.feet,goal={},gap={};for(const k of SIDES){const g=K.STAND[k];goal[k]=out({y:.068,pitch:0,toe:0,...g,x:g.x*1.18});goal[k].x+=p.vx*.05;goal[k].z+=p.vz*.05;gap[k]=Math.hypot(goal[k].x-F[k].x,goal[k].z-F[k].z)/tall}
  if(on)for(const k of[...SIDES].sort((a,b)=>F[b].y-F[a].y||gap[b]-gap[a])){const f=F[k],o=F[k==='Left'?'Right':'Left'],far=gap[k];if(far>.6){Object.assign(f,goal[k]);f.s=undefined;continue}
    if(f.s===undefined&&(far>.05||f.y>.1||Math.abs(wrap(goal[k].yaw-f.yaw))>.5)&&(o.s===undefined||far>.34)){f.s=0;f.a={...f};f.up=.025+.16*Math.min(far,.25)}
    if(f.s!==undefined){f.s=Math.min(1,f.s+dt/.17);const e=ease(f.s),a=f.a,g=goal[k];f.x=mix(a.x,g.x,e);f.z=mix(a.z,g.z,e);f.y=mix(a.y,.068,e)+f.up*Math.sin(PI*f.s);f.yaw=a.yaw+wrap(g.yaw-a.yaw)*e;f.pitch=mix(a.pitch,0,e)+.3*Math.sin(PI*f.s)*(1-f.s);f.toe=mix(a.toe,0,e);if(f.s>=1)f.s=undefined}else{near(f,'y',.068);near(f,'pitch',0);near(f,'toe',0)}}
  for(const k of SIDES){const w=q.fw,a=K.footOf(P,k),b=into(F[k]),m=n=>mix(a[n],b[n],w);K.setFoot(P,k,{x:m('x'),y:m('y'),z:m('z'),yaw:a.yaw+wrap(b.yaw-a.yaw)*w,pitch:m('pitch'),toe:m('toe')})}}
/* On the move, a foot that is down keeps its place too, while the body turns, speeds up or changes from side steps to running. What it is off by fades while that foot is in the air. */
function grip(q,P,p,tall,dt,off){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);if(off){q.grip=null;return}const G=q.grip||{};if(q.feet&&q.fw>.98){for(const k of SIDES)G[k]={x:q.feet[k].x,z:q.feet[k].z,ox:0,oz:0};q.grip=G;return}for(const k of SIDES){const a=K.footOf(P,k),x=p.x+(a.x*c+a.z*s)*tall,z=p.z+(a.z*c-a.x*s)*tall,g=G[k]||(G[k]={x,z,ox:0,oz:0});
    if(a.y<.09){g.ox=g.x-x;g.oz=g.z-z;const d=Math.hypot(g.ox,g.oz),m=.17*tall;if(d>m){g.ox*=m/d;g.oz*=m/d}}else{const e=Math.exp(-dt*16);g.ox*=e;g.oz*=e}
    g.x=x+g.ox;g.z=z+g.oz;if(Math.abs(g.ox)+Math.abs(g.oz)>.002){const X=(g.x-p.x)/tall,Z=(g.z-p.z)/tall;K.setFoot(P,k,{...a,x:X*c-Z*s,z:X*s+Z*c})}}q.grip=G}/* The arms follow the tray: its place decides where the hands are, and from there each arm finds its bend. All in heights of the student. */
const LU=.1115,LF=.0975,sh=V(),to=V(),el=V(),pole=V(),TQ=new THREE.Quaternion(),TC=V(),TE=new THREE.Euler(),UP=V(0,1,0),TW=new THREE.Quaternion(),TWIST={Spine:.35,Spine01:.7},LOW=/Hips|Leg|Foot|Toe/;
function arm(q,name,at,side){q.st.bones[name].getWorldPosition(sh);q.st.root.worldToLocal(sh);to.copy(at).sub(sh);const want=to.length(),n=Math.min(want,(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+n*n)/(2*n),h=Math.sqrt(Math.max(0,LU*LU-x*x));pole.set(side*.9,-.8,-.15).applyAxisAngle(UP,q.up);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);q.far=Math.max(q.far,want-n);return{u:el.toArray(),f:to.clone().multiplyScalar(n).sub(el).toArray()}}
const EDGE=V();function hold(q,P){const T=q.T,big=q.big?1:0;q.tray.scale.set(1+big*.1,1+big*.42,1+big*.2);const c=Math.cos(q.up),s=Math.sin(q.up),x=P.hip.x,z=P.hip.z+.012;TC.set(x+T.z*s,T.y+(P.hip.y-.43),z+T.z*c);TQ.setFromEuler(TE.set(T.p,q.up+T.a,T.r,'YXZ'));K.put(P,q.st.bones);q.at.updateMatrixWorld(true);const o={chestQ:P.q.Spine02.clone(),hipsQ:P.q.Hips.clone(),legL:{u:[0,-1,0],f:[0,-1,0]},legR:{u:[0,-1,0],f:[0,-1,0]}};// where the arms are too short, the tray comes closer
  for(let i=0;i<4;i++){q.far=0;for(const[n,k]of[[1,'L'],[-1,'R']])o['arm'+k]=arm(q,(n>0?'Left':'Right')+'Arm',EDGE.set(n*(TW_*(1+big*.1)+.012),-.006,-.034).applyQuaternion(TQ).add(TC),n);if(q.far<.004)break;TC.x-=s*q.far*1.2;TC.z-=c*q.far*1.2}
  const hip=P.hip.clone();K.build(q.A,o);for(const n of SIDES)for(const b of['Shoulder','Arm','ForeArm','Hand'])P.q[n+b].copy(q.A.q[n+b]);P.hip.copy(hip);K.put(P,q.st.bones);q.tray.position.copy(TC);q.tray.quaternion.copy(TQ)}
/* Falling and getting up. s: seconds since the hit; the rest in heights of the student, with the feet around 0: how far the body leans back (radians), how high the hips are and how far behind the feet.
   The feet leave the floor, land where they will stand, and stay there while the student sits up, leans over them and rises. */
const FALL=[[0,0,.43,0],[.1,.3,.375,-.05],[.22,.92,.215,-.17],[.34,1.36,.09,-.27],[.43,1.27,.1,-.275],[.54,1.35,.089,-.27],[.68,1.33,.089,-.27],[.9,.42,.1,-.235],[1.06,-.3,.2,-.14],[1.2,-.27,.345,-.045],[DOWN,0,.43,0]],
  KICK=[[0,0,0],[.06,.03,.02],[.2,.2,.13],[.32,.18,.12],[.46,0,0],[DOWN,0,0]];
function along(L,t){let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h),p=L[i-1],n=L[i+2],sl=(x,y,j)=>(y[j]-x[j])/(y[0]-x[0]);return a.slice(1).map((v,m)=>{const j=m+1,s=sl(a,b,j),l=p?sl(p,a,j):0,r=n?sl(b,n,j):0,g=(x,y)=>x*y<=0?0:2*x*y/(x+y),d0=g(l,s)*h,d1=g(s,r)*h,k=u*u,c=k*u;return v*(2*c-3*k+1)+d0*(c-2*k+u)+b[j]*(3*k-2*c)+d1*(c-k)})}
const lies=(q,s)=>{const[a,y,z]=along(FALL,s);q.tip.rotation.x=-a;q.tip.position.set(0,y*SIZE,z*SIZE);const c=Math.cos(a),n=Math.sin(a);q.land={};
  for(const k of SIDES){const[up,out]=along(KICK,k==='Left'?s:Math.max(0,s-.05)),g=K.STAND[k],f=q.first[k],e=ease(s/.3),X=mix(f.x,g.x*1.18,e),Y=mix(f.y,.068,e)+up,Z=mix(f.z,g.z,e)+out,yaw=f.yaw+wrap(g.yaw-f.yaw)*e;q.land[k]={x:X,y:Y,z:Z,yaw};
    K.setFoot(q.P,k,{x:X,y:(Y-y)*c-(Z-z)*n+.43,z:(Y-y)*n+(Z-z)*c,yaw,pitch:mix(f.pitch,0,e)-up*2.4+a,toe:mix(f.toe,0,e)})}};
const smooth=(o,k,v,r,dt)=>o[k]+=(v-o[k])*(1-Math.exp(-dt*r));
function drawMan(q,p,G,dt,t){const tall=p.tall*SIZE,k=(n,v,r)=>smooth(q,n,v,r,dt);if(p.down>0){const s=DOWN-p.down;if(!q.first){q.first={};for(const k of SIDES)q.first[k]=K.footOf(q.P,k);q.at_=0}q.at_=clamp(q.at_+dt*(slow>0?.25:1),s-1/60,s+1/60)}q.at.visible=true;q.at.scale.setScalar(p.tall);q.at.position.set(p.x,0,p.z);
  const sp=Math.hypot(p.vx,p.vz),down=p.down>0,over_=G.phase==='won'&&!p.out||p.out&&!down&&p.id&&p.seated||G.phase==='over'||G.phase==='pick';
  // whom the body watches: the ball that hunts this student, else the nearest one
  let b=null,bt=9;for(const c of G.balls){if(c.wait>0&&!c.back)continue;const d=c.target===p?(c.wait?8:G.when(c,p)):9+Math.hypot(c.x-p.x,c.z-p.z)*.1;if(d<bt){bt=d;b=c}}const mine=b&&b.target===p&&!b.wait,hot=mine&&bt<.4,swing=p.swing>0,struck=p.act==='hit'&&p.actT<.34;
  let look=title?0:b?Math.atan2(b.x-p.x,b.z-p.z):Math.atan2(-p.x,-p.z);if(b&&Math.hypot(b.x-p.x,b.z-p.z)<.35)look=q.look??look;if(struck)look=p.actT<.12?p.from:p.face;if(over_&&!title)look=0;q.look=look;
  const fast=!down&&sp>(q.run>.5?1.5:2.4)&&!(hot||swing||struck)||p.dash>0||p.out&&!down&&sp>.6;let want=down?Math.atan2(-p.fx,-p.fz):fast?Math.atan2(p.vx,p.vz):look;if(title)want=[.28,-.3,.4,-.45,0,0][q.i];
  const off=wrap(want-q.yaw);if(!title&&sp<.4&&!down&&!q.fresh&&!swing&&!struck){if(Math.abs(off)>.6)q.turning=true;else if(Math.abs(off)<.06)q.turning=false;if(!q.turning)want=q.yaw}else q.turning=false;
  const rate=down?22:hot||swing||struck?17:13;q.yaw=q.fresh?want:wrap(q.yaw+clamp(wrap(want-q.yaw)*(1-Math.exp(-dt*(down?30:16))),-dt*rate,dt*rate));q.at.rotation.y=q.yaw;
  // legs: v in body heights a second, to its own left and forward
  const sc=1/tall,c=Math.cos(q.yaw),n=Math.sin(q.yaw),vf=(p.vx*n+p.vz*c)*sc,vl=(p.vx*c-p.vz*n)*sc,v=Math.hypot(vf,vl),P=q.P;k('run',vf>.85&&Math.abs(vl)<vf*1.1?1:0,13);
  if(!down)q.ph+=dt*mix(Math.min(4.2,v/K.stepLen(v)),K.gait(Math.max(v,.05)).f,q.run);
  K.step(P,q.ph,vl,vf);if(q.run>.01)K.blend(P,K.run(q.A,{v,ph:q.ph,t,turn:0,push:p.dash>0?.6:0}),q.run);
  k('sf',vf,18);k('sl',vl,18);const loose=down;
  if(!down&&q.first){q.first=null;q.tip.rotation.x=0;q.tip.position.set(0,.43*SIZE,0);if(q.land&&!q.fresh){q.feet={};q.fw=1;for(const k of SIDES){const o=q.land[k];q.feet[k]={x:p.x+(o.x*c+o.z*n)*tall,y:.068,z:p.z+(o.z*c-o.x*n)*tall,yaw:o.yaw+q.yaw,pitch:0,toe:0}}}}
  plant(q,P,p,tall,dt,loose);grip(q,P,p,tall,dt,loose);
  // the upper body turns after the ball, at most as far as a back can
  const T=q.T,rel=title||down?0:clamp(wrap(look-q.yaw),-1.25,1.25);q.up+=clamp((rel-q.up)*(1-Math.exp(-dt*(struck||hot||swing?30:11))),-dt*17,dt*17);if(q.fresh)q.up=rel;
  const tired=p.cool>.06&&p.act==='swing',br=Math.sin(t*2.3+q.i),glad=over_&&!p.out&&(G.phase==='won'||q.i>0),bored=over_&&p.out,mood=over_&&!title;q.big=!q.i&&!title&&G.powers.has('big');const W=Math.sin(t*8+q.i);
  // y up, z out, p tilt, r roll, a turn, lean of the chest
  let g={y:.545+br*.004,z:.165,p:-.32,r:0,a:0,lean:7},r=13;
  if(down)g={y:.605,z:.17,p:-.12,r:0,a:0,lean:-4};else if(struck){const h=p.actT<.1;g=h?{y:.585,z:.25,p:-.06,r:0,a:0,lean:22}:{y:.575,z:.2,p:-.18,r:-.06,a:clamp(wrap(p.face-q.yaw)-q.up,-.2,.2),lean:14};r=h?45:16}
  // a swat: the tray is drawn back, and goes out so that it meets the ball, or just before the swat runs out
  else if(swing){let e=p.swing;for(const b of G.balls)if(b.target===p&&!b.wait)e=Math.min(e,(Math.hypot(b.x-p.x,b.y-CHEST*p.tall,b.z-p.z)-.62*p.tall)/Math.max(6,b.now||b.v));const u=1-clamp(e/.07),w=u*u*.4+u*.6;g={y:mix(.55,.58,w),z:mix(.118,.228,w),p:mix(-.2,-.03,w),r:0,a:0,lean:mix(3,18,w)};r=u>0?95:45}
  else if(tired){g={y:.475,z:.165,p:.42,r:.1,a:0,lean:25};r=14}else if(p.dash>0)g={y:.56,z:.155,p:-.2,r:0,a:0,lean:12};
  else if(mood&&glad){g={y:.64+Math.abs(W)*.045,z:.175,p:-.55,r:W*.16,a:0,lean:-3};r=16}else if(mood)g=bored?{y:.535,z:.168,p:-.04,r:0,a:0,lean:3}:{y:.5,z:.165,p:-.5,r:0,a:0,lean:14};else if(hot)g={y:.55,z:.125,p:-.22,r:0,a:0,lean:4};
  if(title)g={y:.55+br*.004,z:.18,p:-.15,r:[-.1,.12,.1,-.08,0,0][q.i],a:0,lean:3};
  for(const n in g)q.fresh?T[n]=g[n]:smooth(T,n,g[n],r,dt);
  k('mood',mood&&glad&&!down?1:0,8);if(q.mood>.01){const A=K.cheer(q.A,t+q.i*.4,1);K.blendPart(P,A,ease(q.mood),true)}
  // the chest leans and turns; the head looks a little further round than the chest
  const lean=TW.setFromAxisAngle(to.set(1,0,0),T.lean*PI/180).clone();for(const[n,w]of[['Spine',.35],['Spine01',.75],['Spine02',1],['neck',.6]])P.q[n].copy(P.q.Hips).slerp(lean,q.run>.5&&!swing&&!struck?.55:w);P.q.Head.identity().slerp(lean,mood&&!glad?1.2:.15);if(mood&&!glad&&!bored)P.q.Head.multiply(TW.setFromAxisAngle(to,.4));
  if(Math.abs(q.up)>.001)for(const n in P.q)if(!LOW.test(n))P.q[n].premultiply(TW.setFromAxisAngle(UP,q.up*(TWIST[n]||1)));
  hold(q,P);
  // knocked over by a ball: onto the back, and up again
  if(down){const s=q.at_,l=ease(s/.3)*(1-ease((s-.66)/.3)),L=q.A;if(l>0){K.build(L,{chest:[-6,0,0],head:[14,0,0],armL:{u:[.85,.1,.2],f:[.7,.5,.3]},armR:{u:[-.85,.1,.2],f:[-.7,.5,.3]},legL:{u:[0,-1,0],f:[0,-1,0]},legR:{u:[0,-1,0],f:[0,-1,0]}});K.blendPart(P,L,l,false)}lies(q,s);hold(q,P)}
  q.fresh=false;
  const d=feet[q.i];d.visible=!title;d.position.set(p.x,.012,p.z);d.scale.setScalar(q.i?1:1.3);d.material.color.set(COLORS[q.i]);d.material.opacity=p.out?.25:q.i?.55:.9}
const soften=q=>{q.fresh=true;q.feet=q.grip=q.first=null;q.tip.rotation.x=0;q.tip.position.set(0,.43*SIZE,0);q.mood=0};

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.dodgeMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.26;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out,rise=.01){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const whistle=(n=1)=>{for(let i=0;i<n;i++)for(let k=0;k<(n>1?3:6);k++){tone(2350,2420,.05,.07,'square',i*.24+k*.035);tone(2750,2700,.05,.05,'sine',i*.24+k*.035)}};
const cheerS=(v,l)=>{hiss(900,1300,l,v,.5,0,out,.25);hiss(1700,1500,l*.8,v*.6,.7,.08,out,.2)};
const SOUND={swat:v=>{tone(300+v*7,95,.11,.4);tone(1250+v*22,760,.07,.13,'triangle');hiss(2200,600,.07,.32,.7)},perfect:v=>{tone(300+v*7,90,.13,.42);hiss(2600,600,.08,.34,.7);[988,1319].forEach((f,i)=>tone(f,f*1.01,.17,.14,'triangle',i*.045))},fire:()=>{tone(180,45,.35,.45);hiss(3200,300,.45,.42,.6);[784,988,1319].forEach((f,i)=>tone(f,f,.18,.12,'triangle',i*.04))},far:v=>{tone(260+v*5,95,.09,.17);tone(1100+v*18,700,.05,.05,'triangle')},press:()=>hiss(900,1700,.09,.1,1.5),
  hunt:()=>{tone(620,880,.07,.1,'square')},hit:()=>{tone(190,50,.28,.5);hiss(1500,250,.2,.42,.6);tone(520,140,.16,.16,'square')},pop:()=>{tone(700,1500,.09,.2);hiss(3500,5000,.08,.2,1)},dash:()=>hiss(700,2300,.17,.2,1.4),bounce:()=>{tone(150,75,.12,.3)},launch:()=>{tone(240,620,.16,.18,'triangle');hiss(800,2200,.14,.12)},tick:()=>tone(660,660,.1,.14,'triangle'),go:()=>whistle(1),card:()=>{tone(170,110,.08,.25);hiss(1200,500,.12,.22,1)},
  good:()=>[659,784,988].forEach((f,i)=>tone(f,f,.16,.13,'triangle',i*.07)),bad:()=>[392,330].forEach((f,i)=>tone(f,f*.97,.2,.12,'triangle',i*.13)),ready:()=>[523,784,1047,1319].forEach((f,i)=>tone(f,f*1.01,.18,.12,'triangle',i*.05)),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.24,.15,'triangle',i*.12)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2)),power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),cheer:()=>cheerS(.12,1.4),big:()=>cheerS(.2,2.4)};
const last={},sound=(k,gap=60,v=0)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k](v)};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.dodgeMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a beat from the stands: drums, claps and a bass, faster with the ball
let beatAt=0,beat=0;const LINE=[0,0,3,3,-2,-2,5,7],hz=n=>110*2**(n/12);
function music(G){if(!AC||muted||paused)return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(112+Math.min(46,G.balls[0]?G.balls[0].v:0)*1.15)/2;while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,n=LINE[Math.floor(beat/8)%8]+(G.round%3)*2;if(i%8===0||i===3||i===10)tone(120,46,.13,.42,'sine',d,tune);if(i%8===4)for(let k=0;k<3;k++)hiss(1500+k*200,1000,.06,.2,1,d+k*.008,tune);if(i%2)hiss(6500,5200,.03,.05,1,d,tune);if(i%4===0||i===6||i===14)tone(hz(n),hz(n),len*1.5,.26,'triangle',d,tune);if(beat%64>31&&noise(beat%32+3)>.5)tone(hz(n+24+[0,3,7,10][beat%4]),hz(n+24+[0,3,7,10][beat%4]),len,.07,'square',d,tune);beat++;beatAt+=len}}

/* ---------- the screen on top ---------- */
let shake=0,banner=0,best=0,beaten=false,slow=0,excite=.1,hint='',hintT=0,seenHints=new Set(),known=false;
function say(a,b='',l){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=l||(b.length>8?1.9:1.3)}
const pops=[0,1,2,3,4].map(()=>{const e=document.createElement('div');e.className='pop';document.body.append(e);return{e,l:0,p:V()}});
function pop(t,x,y,z,c='#fff'){const p=pops.find(p=>p.l<=0)||pops.reduce((a,b)=>a.l<b.l?a:b);p.l=.9;p.p.set(x,y,z);p.e.textContent=t;p.e.style.color=c}
const touchy=()=>document.body.classList.contains('touch'),HINT={swat:()=>`The ball is after you. ${touchy()?'Tap Swat':'Click or press Space'} when the ring closes around you`,aim:()=>touchy()?'Your left thumb also aims: the yellow arrows show who gets the ball next':'Point the mouse at somebody to send the ball there. The yellow arrows show who is next',dash:()=>`Too fast? ${touchy()?'Dash':'Press Shift or E to dash'} out of the way, and the ball flies past`,early:()=>'Too early! Wait until the ring is almost as small as your circle',fire:()=>'Fire Swat ready! Your next swat is hard to return'};
function teach(k,l=6,again){if(known&&!again||seenHints.has(k)&&hint!==k&&!again)return;seenHints.add(k);hint=k;hintT=l}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},HEART='<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>';
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('round',G.round,v=>$('round').textContent='Round '+(v+1));set('life',G.lives,v=>{$('hearts').innerHTML=HEART.repeat(LIVES);[...$('hearts').children].forEach((h,i)=>h.classList.toggle('gone',i>=v));$('hearts').setAttribute('aria-label',v+' hearts left')});
  const n=G.alive().length,b=G.balls.filter(b=>!b.wait&&b.target).sort((a,b)=>b.v-a.v)[0],duel=G.R.duel,boss=duel&&G.men[1];set('left',duel?'d'+boss.hp:n,()=>{$('count').innerHTML=duel?HEART.repeat(3):'';if(duel)[...$('count').children].forEach((h,i)=>h.classList.toggle('gone',i>=boss.hp));else $('count').textContent=n;$('who').textContent=duel?boss.name:'left'});
  set('speed',b?Math.round(b.v*2.237):0,v=>{$('speed').textContent=v;$('mph').className=v>75?'hot':v>50?'warm':''});
  set('fire',Math.round(G.meter*50),v=>{$('fill').style.width=v*2+'%';const f=v>=50;$('star').classList.toggle('full',f);$('star').lastChild.textContent=f?'Fire Swat ready':'Fire Swat'});
  const r=G.powers.has('twodash')?Math.min(...G.me.rest):G.me.rest[0];set('dash',Math.round(clamp(1-r/DASH.cool)*40),v=>{$('bdash').style.setProperty('--k',v/40*100+'%');$('bdash').classList.toggle('ready',v>=40)});
  if(G.cue&&!known)teach('swat',3);if(hintT>0&&(hintT-=dt)<=0)hint='';set('hint',hint&&banner<=0?HINT[hint]():'',v=>{$('hint').hidden=!v;$('hint').textContent=v});
  const red=G.cue&&G.phase==='play'?clamp(1.15-G.cue.t):0;set('edge',Math.round(red*12),v=>$('edge').style.opacity=v/12*.8);
  for(const p of pops){if(p.l<=0)continue;p.l-=dt;sh.copy(p.p);sh.y+=(.9-p.l)*.8;sh.project(camera);const w=p.e.offsetWidth/2+6;p.e.style.transform=`translate(${Math.round(clamp((sh.x+1)/2*innerWidth,w,innerWidth-w))}px,${Math.round((1-sh.y)/2*innerHeight)}px) translate(-50%,-50%) scale(${(1+Math.max(0,p.l-.75)*2.5).toFixed(2)})`;p.e.style.opacity=clamp(p.l*4)}
  if(best&&!beaten&&G.score>best){beaten=true;pop('New best!',0,3,0,'#ffd23a');sound('good')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
const TRAY='<rect x="10" y="20" width="60" height="42" rx="8" fill="#ffd21f" stroke="#c98a00" stroke-width="3"/><path d="M18 28h24v12H18zM48 28h14v12H48zM18 46h44v8H18z" fill="none" stroke="#c98a00" stroke-width="2.500" stroke-linejoin="round"/>',BALL=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e23a2e"/><path d="M${x-r} ${y}h${r*2}" stroke="#fff" stroke-width="${r*.28}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8d1a13" stroke-width="2.500"/>`;
const ICON={big:'<rect x="4" y="12" width="72" height="56" rx="10" fill="#ffd21f" stroke="#c98a00" stroke-width="3"/><rect x="13" y="21" width="28" height="18" rx="4" fill="none" stroke="#c98a00" stroke-width="3"/><rect x="48" y="21" width="19" height="18" rx="4" fill="none" stroke="#c98a00" stroke-width="3"/><rect x="13" y="46" width="54" height="13" rx="4" fill="none" stroke="#c98a00" stroke-width="3"/>',
  wrists:'<path d="M40 12a28 28 0 1 1-26 18" fill="none" stroke="#2f8be8" stroke-width="7" stroke-linecap="round"/><path d="M5 34 15 14l15 16z" fill="#2f8be8"/><path d="M43 24 30 44h10l-3 15 14-21H41z" fill="#ffb52e" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>',
  trick:'<path d="M10 68C6 34 30 12 52 22" fill="none" stroke="#7a4fe0" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>'+BALL(58,30,14),
  shoes:'<path d="M14 50V26h16l8 12 24 6c6 2 8 6 8 12H14z" fill="#23b26d"/><path d="M12 56h60v8H12z" fill="#1b2440"/><path d="M2 30h8M0 42h10M4 54h5" stroke="#5b6b8e" stroke-width="4" stroke-linecap="round"/>',
  twodash:'<path d="M10 16 34 40 10 64V48l8-8-8-8z" fill="#8cc1f5"/><path d="M40 16 64 40 40 64V48l8-8-8-8z" fill="#2f8be8"/>',
  decoy:'<path d="M26 68V44l-8-4V30l12-4a13 13 0 1 1 20 0l12 4v10l-8 4v24z" fill="#d9a867" stroke="#8a5a2a" stroke-width="3" stroke-linejoin="round"/><path d="M34 18h.1M46 18h.1" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/><path d="M34 25q6 5 12 0" fill="none" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><path d="M14 72h52" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/>',
  bubble:'<circle cx="40" cy="40" r="31" fill="#d5f0ff" stroke="#58b7e8" stroke-width="4"/><path d="M22 32q4-11 15-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="54" cy="54" r="4" fill="#fff"/>',
  watch:'<circle cx="40" cy="46" r="26" fill="#fff" stroke="#1b2440" stroke-width="5"/><path d="M34 8h12v9H34z" fill="#1b2440"/><path d="M40 46V30M40 46l11 6" stroke="#e2502e" stroke-width="5" stroke-linecap="round"/>',
  spice:'<path d="M32 8h16v10H32z" fill="#23b26d"/><path d="M33 18h14c0 10 10 11 10 24v26a5 5 0 0 1-5 5H28a5 5 0 0 1-5-5V42c0-13 10-14 10-24z" fill="#e2402e"/><path d="M40 38c8 8 9 12 9 16a9 9 0 0 1-18 0c0-4 4-5 4-9 3 1 5-2 5-7z" fill="#ffd21f"/>',
  copies:BALL(26,50,15)+BALL(54,30,15)+'<path d="M12 16l14 4-10 10zM66 66l-14-4 10-10z" fill="#ffb52e"/>',
  juice:'<path d="M22 26h36v46H22z" fill="#ff8a3d"/><path d="M22 26l6-9h36l-6 9z" fill="#ffc08f"/><path d="M58 26l6-9v46l-6 9z" fill="#d96a20"/><path d="M42 18V6l12-3" fill="none" stroke="#5b6b8e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 62c-8-6-11-10-11-14a5.500 5.500 0 0 1 11-1.500A5.500 5.500 0 0 1 51 48c0 4-3 8-11 14z" fill="#fff"/>'};
let pickAt=0;function offer(G){$('cards').innerHTML='';G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg><b></b><span></span>`;b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;clearInput();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},350);pickAt=performance.now()}
function choose(k){if(performance.now()-pickAt<350&&!QS.has('test'))return;$('pick').hidden=true;clearInput();focus();G.choose(k)}
// who stands in the second place of the ring: a classmate, or the one of the next duel. Put on while the powers are on the screen
let dressed='';async function clothes(round){const k=round%4===3?'c'+Math.floor(round/4)%3:'m';if(dressed===k)return;dressed=k;await men[1].st.set(k==='m'?MATES[0]:CHIEFS[+k[1]]).catch(()=>{dressed=''});if(dressed===k)men[1].tray.material.color.set(k==='m'?COLORS[1]:['#b3312e','#2f6fc4','#dfe5ef'][+k[1]])}

/* ---------- what the rules say happened ---------- */
// the shadows of the students get lighter shapes of their own, one student after the other. Not the second one, who changes clothes for a duel
const lighten=(i=0)=>{const q=men[i];if(!q)return;if(i!==1)lightStudent(q.st,shapes);setTimeout(lighten,60,i+1)};
let decoyMesh=null;
function burst(x,y,z,c,n,v=3){for(let i=0;i<n;i++)fling(stars,60,x,y,z,c[i%c.length],v,.1,.7,0)}
function happened(e,G){const p=e.p;switch(e.k){
  case'round':{clothes(G.round);const R=G.R,T=TWISTS[R.twist];say(R.duel?R.boss.n:'Round '+(G.round+1)+(T?': '+T.n:''),R.duel?R.boss.d:T?T.d:G.round?'Last one standing wins':'Swat the ball. Last one standing wins',2.6);for(const q of men)soften(q);for(const b of balls)b.of=null;screen(G);break}
  case'count':sound('tick');break;case'go':sound('go');break;case'launch':sound('launch');break;case'second':pop('Second ball!',0,2,0,'#ffb0a0');break;
  case'hunt':sound('hunt',120);break;case'press':if(p===G.me)sound('press');break;
  case'whiff':if(p===G.me&&!G.me.out){pop('Miss',p.x,2.1,p.z,'#ffb0a0');if(!known&&G.cue&&G.cue.t>.15)teach('early',3)}break;
  case'swat':{const b=e.b,me=p===G.me,x=b.x,z=b.z,y=b.y,sc=balls.find(o=>o.of===b);if(sc)sc.squash=1;if(me){sound(e.fire?'fire':e.perfect?'perfect':'swat',30,b.v);if(e.fire)pop('Fire Swat!',p.x,2.3,p.z,'#ffd23a');else if(e.perfect)pop('Perfect!',p.x,2.3,p.z,'#7dffae');shake=Math.max(shake,e.fire?.5:e.perfect?.3:.16);if(hint==='swat'||hint==='early')hint='';if(G.stats.swats===2)teach('aim',5);if(G.stats.swats===5)teach('dash',5)}else sound('far',30,b.v);
    puff(x,y,z,e.fire?'#ffb52e':'#ffffff',e.fire?1.3:.85,.16,0,0,0,.8,1.5);burst(x,y,z,e.fire?['#ffb52e','#ffd23a','#ff5d3d']:e.perfect?['#7dffae','#ffffff']:['#ffffff'],e.fire?14:e.perfect?8:3,e.fire?4:2.4);excite=Math.max(excite,Math.min(.5,b.v/70));break}
  case'ready':sound('ready');pop('Fire Swat ready!',G.me.x,2.5,G.me.z,'#ffd23a');teach('fire',4);break;
  case'dash':if(p===G.me)sound('dash');for(let i=0;i<7;i++)puff(p.x+J(.5),.1,p.z+J(.5),'#fff3dd',.36,.4,J(2)-p.dx*1.5,.4,J(2)-p.dz*1.5,.45);break;
  case'dodge':pop(p===G.me?'Dodged!':'Dodge',p.x,2.2,p.z,p===G.me?'#8fdcff':'#fff');break;
  case'decoy':if(decoyMesh){decoyMesh.position.set(e.x,0,e.z);decoyMesh.rotation.y=clamp(men[0].yaw,-.8,.8);sound('card')}break;
  case'fooled':sound('card');pop('Fooled!',e.x,2,e.z,'#8fdcff');for(let i=0;i<14;i++)fling(scraps,SC,e.x,1+Math.random()*.6,e.z,i%2?'#d9a867':'#b98546',2,.12,1.1,1);break;
  case'bubble':sound('pop');pop('Bubble popped!',p.x,2.2,p.z,'#8fdcff');for(let i=0;i<14;i++){const a=i/14*TAU;puff(p.x+Math.cos(a)*.8,1+Math.sin(i*2.4)*.7,p.z+Math.sin(a)*.8,'#c9efff',.3,.4,Math.cos(a)*2,1,Math.sin(a)*2,.8)}break;
  case'out':{sound('hit');shake=Math.max(shake,p===G.me?.65:.35);if(p===G.me||e.mine)slow=.16;burst(e.b.x,e.b.y,e.b.z,['#ffd23a','#ffffff','#ff8a3d'],12,3.4);puff(e.b.x,e.b.y,e.b.z,'#ffffff',1.2,.2,0,0,0,.8,1.4);if(p!==G.me){pop(e.out?p.name+' is out!':p.hp===1?'One more!':'Hit!',p.x,2.2,p.z,e.mine?'#7dffae':'#fff');sound('cheer',400);excite=.8;if(e.mine)sound('good')}break}
  case'won':say('You win the round!','+'+e.n,2.3);sound('win');sound('big');excite=1;for(let i=0;i<110;i++)fling(scraps,SC,J(12),6+Math.random()*3,J(10),CONFETTI[i%5],2.5,.14,3,0);break;
  case'lost':{const l=G.lives;say('You are out',l?`${e.left===2?'Second':e.left===3?'Third':e.left+'th'} place. ${l} heart${l===1?'':'s'} left`:'No hearts left',2.1);sound('bad');break}
  case'pick':clothes(G.round+1);offer(G);break;case'power':sound('power');break;case'over':finish(G);break}}
function finish(G){sound('over');const n=G.score,s=G.stats,info=`${s.wins} round${s.wins===1?'':'s'} won, ${s.swats} swat${s.swats===1?'':'s'}, ${s.perfect} perfect, fastest ball ${Math.round(s.best*2.237)} mph`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;known=true;hint='';$('hint').hidden=true;$('banner').classList.remove('on');$('endwhy').textContent=`Out in round ${G.round+1}`;try{localStorage.dodgeTaught='1';if(!HOST&&better)localStorage.dodgeBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},900);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},3000)}

/* ---------- controls ---------- */
const I={mx:0,mz:0,swat:false,dash:false,aim:null},down=new Set(),MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},SWATK=['Space','KeyJ','Enter'],DASHK=['ShiftLeft','ShiftRight','KeyE','KeyK'];let paused=false,G=null,swats=0,dashes=0,stick=null,mouse=null,mouseT=-9e9;
function clearInput(){down.clear();swats=dashes=0;stick=null;$('stick').hidden=true;for(const b of['bswat','bdash'])$(b).classList.remove('on')}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MOVE[c]||SWATK.includes(c)||DASHK.includes(c);
  if(!$('start').hidden||!$('end').hidden){const b=$('start').hidden?$('again'):$('go');if((c==='Enter'||c==='Space')&&!b.disabled&&!b.hidden){e.preventDefault();if(!e.repeat)b.click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&e.key&&G.offer[n])choose(G.offer[n]);else if(/Arrow(Left|Right|Up|Down)/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(mine)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}
  if(MOVE[c])down.add(c);if(SWATK.includes(c))swats++;if(DASHK.includes(c))dashes++});
addEventListener('keyup',e=>down.delete(e.code));
addEventListener('blur',()=>{clearInput();if(G&&playing()&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&playing()&&!title)pause(true)});
const playing=()=>G.phase!=='over'&&G.phase!=='pick',view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};mouseT=performance.now()}else if(stick&&e.pointerId===stick.id){stick.x=e.clientX;stick.y=e.clientY}});
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(paused||title)return;if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};mouseT=performance.now();if(e.button===2)dashes++;else if(!e.button)swats++}else{document.body.classList.add('touch');if(!stick){stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)}}});
for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(stick&&stick.id===e.pointerId)stick=null});
for(const[id,f]of[['bswat',()=>swats++],['bdash',()=>dashes++]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||title)return;b.setPointerCapture(e.pointerId);b.classList.add('on');f()});for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>b.classList.remove('on'));b.addEventListener('contextmenu',e=>e.preventDefault())}
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||!playing()||title))return;paused=on;$('paused').hidden=!on;clearInput();if(!on)focus()}
const ray=new THREE.Raycaster(),ground=new THREE.Plane(V(0,1,0),0),V2=new THREE.Vector2();
let input=()=>{let x=0,z=0;for(const c of down){x+=MOVE[c][0];z+=MOVE[c][1]}if(stick){const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=Math.hypot(dx,dy);if(d>8){const k=Math.min(1,d/42)/d;x=dx*k;z=dy*k}$('stick').hidden=false;$('stick').style.transform=`translate(${stick.x0}px,${stick.y0}px)`;const k=Math.min(1,42/(d||1));$('stick').firstChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}else $('stick').hidden=true;I.mx=x;I.mz=z;I.aim=null;
  // the mouse aims while it is in use; a held key wins once the mouse has rested
  if(mouse&&performance.now()-mouseT<(x||z?2500:1e9)){V2.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2);ray.setFromCamera(V2,camera);const h=ray.ray.intersectPlane(ground,P3);if(h)I.aim={x:h.x,z:h.z}}
  I.swat=swats>0;I.dash=dashes>0;swats=dashes=0;return I};

/* ---------- drawing one moment ---------- */
let title=true;const cam=V(),look=V(),dq=new THREE.Quaternion(),side=V(),dirV=V(),eye=V();let dark=0;
function drawBalls(G,dt,t){const L=G.balls;for(const s of balls)if(s.of&&!L.includes(s.of)){s.of=null;s.way.length=0}for(const b of L)if(!balls.some(s=>s.of===b)){const s=balls.find(s=>!s.of);if(s){s.of=b;s.way.length=0;s.squash=0}}
  for(const s of balls){const b=s.of,on=!!b&&!(b.late&&b.y<0);s.o.visible=on;s.glow.visible=s.t.visible=on;if(!on)continue;const o=s.o,mine=b.target===G.me&&!b.wait&&!title,v=b.wait?2:G.speed(b);let y=b.y;if(b.wait&&!b.back&&!title)y+=Math.sin(t*3)*.06;o.position.set(b.x,y,b.z);
    if(dt>0){s.ax.set(b.dz,0,-b.dx);if(s.ax.lengthSq()<.01)s.ax.set(1,0,0);dq.setFromAxisAngle(s.ax.normalize(),Math.min(v,22)*1.1*dt);o.quaternion.premultiply(dq)}
    s.squash=Math.max(0,s.squash-dt*9);o.scale.setScalar(BR*(1-s.squash*.16));o.material=dark>.5?litM:ballM;const flying=!b.wait;
    if(dt>0){if(flying){s.way.unshift([b.x,y,b.z]);if(s.way.length>TR)s.way.pop()}else s.way.splice(-2)}
    col.set(b.hot?'#ff9a1f':mine?'#ff4a38':'#ffffff');const heat=clamp((v-9)/28);s.glow.position.copy(o.position);s.glow.scale.setScalar(b.hot?1.7:dark>.5?1.6:.7+heat*.7);s.glow.material.color.copy(col);s.glow.material.opacity=b.hot?.85:dark>.5?.75:mine?.6:heat*.35;
    const W=s.way;for(let i=0;i<TR;i++){const q=W[Math.min(i,W.length-1)]||[0,-9,0],n=W[Math.min(i+1,W.length-1)]||q,a=W[Math.max(0,Math.min(i,W.length-1)-1)]||q;dirV.set(a[0]-n[0],a[1]-n[1],a[2]-n[2]);eye.set(camera.position.x-q[0],camera.position.y-q[1],camera.position.z-q[2]);side.crossVectors(dirV,eye);if(side.lengthSq()<1e-8)side.set(1,0,0);side.normalize();const f=W.length>1?1-i/(W.length-1):0,w=BR*.9*Math.max(0,f);s.P.set([q[0]+side.x*w,q[1]+side.y*w,q[2]+side.z*w,q[0]-side.x*w,q[1]-side.y*w,q[2]-side.z*w],i*6);const l=i<W.length&&(q[0]-b.x)**2+(q[1]-y)**2+(q[2]-b.z)**2>BR*BR*1.7?f*f*(b.hot?.9:mine?.75:.3+heat*.35):0;s.C.set([col.r,col.g,col.b,l,col.r,col.g,col.b,l],i*8)}s.t.geometry.attributes.position.needsUpdate=s.t.geometry.attributes.color.needsUpdate=true;
    if(b.hot&&flying&&dt>0){puff(b.x+J(.15),y+J(.15),b.z+J(.15),Math.random()<.5?'#ff8a1f':'#ffd23a',.5,.35,J(1),.6,J(1),.75,.3)}}
  // marks: whom each ball hunts, when it comes, and whom you aim at
  hunts.forEach((o,i)=>{const b=L[i],p=b&&!b.wait&&!title&&G.phase==='play'?b.target:null;o.visible=!!p&&!p.out;if(!o.visible)return;const D=p===G.me&&G.decoy;o.position.set(D?D.x:p.x,.024+i*.001,D?D.z:p.z);o.scale.setScalar(p===G.me?1.9:1.6);o.material.color.copy(RED);o.material.opacity=p===G.me?1:.75});
  const c=G.cue;ringQ.visible=!!c&&!title&&c.t<1.6;if(ringQ.visible){const go=G.round<2&&c.t<.27,w=clamp((c.t-.06)/1);ringQ.position.set(G.me.x,.03,G.me.z);ringQ.scale.setScalar(1.95+w*5.5);ringQ.material.color.copy(go?GO:PALE);ringQ.material.opacity=go?1:.35+.65*(1-w);if(go)hunts.forEach((o,i)=>{if(L[i]===c.b)o.material.color.copy(GO)})}
  const s=G.sight;sightQ.visible=!!s&&!title&&!s.out&&(G.phase==='play'||G.phase==='intro')&&!G.me.out;if(sightQ.visible){sightQ.position.set(s.x,.028,s.z);sightQ.rotation.y=-t*1.4;sightQ.scale.setScalar(2.15);sightQ.material.color.copy(YOURS)}
  bubble.visible=!title&&!!G.me.bubble&&!G.me.out;if(bubble.visible){bubble.position.set(G.me.x,.92+Math.sin(t*2)*.02,G.me.z);bubble.scale.set(1+Math.sin(t*3)*.012,1+Math.cos(t*3)*.012,1)}
  if(decoyMesh){decoyMesh.visible=!!G.decoy&&!title;if(decoyMesh.visible){const k=2.2-G.decoy.t;decoyMesh.scale.setScalar(clamp(k*9));decoyMesh.rotation.z=Math.sin(k*16)*.12*Math.exp(-k*5)}}}
function shot(G,dt,t){const asp=camera.aspect,fov=asp<.8?56:asp<1.2?50:42,T=Math.tan(fov*PI/360),half=asp<.8?4.1:asp<1.2?6.2:7.2,d=Math.max(14.3,half/(T*asp)+3.4),m=G.me,fx=m.x*(asp<.8?.72:asp<1.2?.4:.2),fz=m.z*(asp<.8?.4:.25);
  let px=fx*1.05,py=d*.57,pz=d*.8+fz+.7,lx=fx,ly=.35,lz=fz+.35;if(title){const w=asp<1?1.6:1;px=.9;py=1.75;pz=3.2+4.7*w;lx=0;ly=asp<1?1.2:.98;lz=0}
  const k=dt?1-Math.exp(-dt*4.5):1;if(cam.lengthSq()===0||title){cam.set(px,py,pz);look.set(lx,ly,lz)}else{cam.lerp(P3.set(px,py,pz),k);look.lerp(P3.set(lx,ly,lz),k)}shake=Math.max(0,shake-dt*1.7);const s=CALM?0:shake*shake*.5;camera.position.set(cam.x+J(s),cam.y+J(s),cam.z);camera.fov=fov;camera.lookAt(look.x+J(s),look.y+J(s),look.z);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
function draw(G,dt,t){signs.visible=!title;uTime.value=t;excite+=(.1-excite)*(1-Math.exp(-dt*.9));uExcite.value=G.phase==='won'?1:excite;
  const lights=!title&&G.R.twist==='dark'&&(G.phase==='play'||G.phase==='intro'&&G.wait<1.6||G.phase==='lost')?1:0;dark+=clamp(lights-dark,-dt*2.2,dt*2.2);R.toneMappingExposure=1.02*mix(1,.2,ease(dark));
  men.forEach((q,i)=>{const p=G.men[i];if(p)drawMan(q,p,G,dt,t);else{q.at.visible=false;feet[i].visible=false;q.fresh=true}});if(!title)screen(G);
  if(G.powers.has('shoes')&&!title&&dt>0){const m=G.me;if(Math.hypot(m.vx,m.vz)>4.5&&Math.random()<.5)puff(m.x,.12,m.z,'#7dffae',.4,.35,0,.3,0,.5)}
  shot(G,dt,t);drawBalls(G,dt,t);bits(dt);R.render(scene,camera)}


/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the students are missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold_=false;
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places. The buttons are asked about only when a step is due, so no press gets lost
const from=new Map(),things=()=>[...G.balls,...G.men],Q=['x','y','z'];
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){slow=Math.max(0,slow-dt);left=Math.min(left+dt*(slow>0?.25:1),.1);let first=true;while(left>=1/60-1e-6){for(const o of things())from.set(o,[o.x,o.y||0,o.z]);const i=first?input():{...I,swat:false,dash:false};first=false;G.step(1/60,i);left-=1/60;for(const e of G.events.splice(0))happened(e,G)}if(from.size>40)from.clear();music(G)}
  const k=clamp(left*60),l=[];if(!title&&!hold_&&!paused)for(const o of things()){const f=from.get(o);if(!f||Math.hypot(o.x-f[0],(o.y||0)-f[1],o.z-f[2])>1.1)continue;l.push([o,o.x,o.y,o.z]);o.x=mix(f[0],o.x,k);o.z=mix(f[2],o.z,k);if(o.y!==undefined)o.y=mix(f[1],o.y,k)}
  draw(G,paused?0:dt,clock);if(!title)hud(G,paused?0:dt);for(const[o,x,y,z]of l){o.x=x;o.y=y;o.z=z}}
function frame(n){requestAnimationFrame(frame);if(hold_||!G||men.length<6)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){scraps.length=puffs.length=stars.length=0;left=0;slow=0;shake=0;dark=0;hint='';cam.set(0,0,0);from.clear();for(const s of balls){s.of=null;s.way.length=0}for(const p of pops){p.l=0;p.e.style.opacity=0}for(const q of men)soften(q);for(const k in shown)delete shown[k];scrKey=''}
function begin(){try{best=HOST?HOST.best||0:+localStorage.dodgeBest||0;known=best>0||localStorage.dodgeTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=true;document.body.classList.add('live');wipe();seenHints=new Set();G=newGame();beaten=false;beat=0;$('banner').classList.remove('on');banner=0;G.start();clearInput();paused=false;$('paused').hidden=true;focus();was=performance.now()}
// the picture behind the title: four of them with their trays, and the ball above
function pose(){const g=newGame(()=>.4);g.start();g.events.length=0;const at=[[-.72,2],[.75,1.75],[-2.35,.6],[2.4,.5]];g.men.forEach((p,i)=>{p.x=at[i][0];p.z=at[i][1]});g.phase='play';g.balls[0].wait=9;Object.assign(g.balls[0],{x:.02,y:1.72,z:1.9});return g}
/* The cardboard copy: one picture of the student as they look, on a board. The next frame number makes three.js work out the bones again, or the body stays at its old place */
const cardC=new THREE.OrthographicCamera(-.72,.72,2.1,-.06,.1,20),cardS=new THREE.Scene(),cardT=new THREE.WebGLRenderTarget(256,384,{samples:4,type:THREE.HalfFloatType});cardS.add(new THREE.HemisphereLight('#ffffff','#c9a27a',2.4));
function cardboard(){const q=men[0],W=256,H=384,rt=cardT,c=cardC,hid=[];const s2=cardS,keep=q.at.parent;q.at.position.set(0,0,0);q.at.rotation.y=0;s2.add(q.at);c.position.set(0,0,8);c.lookAt(0,0,0);c.updateMatrixWorld();const bg=R.getClearColor(new THREE.Color()),al=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.info.render.frame++;R.render(s2,c);R.info.render.frame++;R.setRenderTarget(null);R.setClearColor(bg,al);keep.add(q.at);rt.texture.colorSpace=THREE.LinearSRGBColorSpace;
  // seen from behind it is plain cardboard; a brown edge shows all around
  const g=new THREE.Group(),plane=new THREE.PlaneGeometry(1.44,2.16),front=new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},px:{value:new THREE.Vector2(3.2/W,3.2/H)}},side:THREE.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec4 c=texture2D(t,u);float a=c.a;for(int i=0;i<12;i++){float w=float(i)*.5236;a=max(a,texture2D(t,u+vec2(cos(w),sin(w))*px).a);}if(a<.5)discard;vec3 card=vec3(.62,.38,.17);gl_FragColor=vec4(gl_FrontFacing?mix(card,c.rgb/max(c.a,.01),smoothstep(.55,.95,c.a)):card*.8,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const f=new THREE.Mesh(plane,front);f.position.y=1.02;g.add(f);const foot=mesh([part(slab(.5,.05,.42,.02,.01),'#a9743c',[0,.03,-.02]),part(slab(.06,.5,.3,.02,.01),'#b98546',[0,.27,-.2],[-.25,0,0])],solid,true,g);g.visible=false;scene.add(g);decoyMesh=g}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK,...MATES]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.12);let n=0;dressed='m';await Promise.all([HOST&&HOST.look||LOOK,...MATES].map((l,i)=>man(l,i).then(()=>bar(.15+.13*++n))));G=pose();screen(G);also(R,men[0].at,cardC,cardS,cardT);await programs(R,scene,camera);draw(G,.016,0);cardboard();
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    const hid=[...hunts,ringQ,sightQ,...feet,bubble,decoyMesh,...balls.flatMap(b=>[b.o,b.glow,b.t]),...men.map(q=>q.at)];hid.forEach(o=>o.visible=true);balls[1].o.material=litM;fling(scraps,SC,0,-9,0,'#fff',1,.1,1);fling(stars,60,0,-9,0,'#fff',1,.1,1);puff(0,-9,0,'#fff',1,1);bits(.001);await programs(R,scene,camera);R.render(scene,camera);hid.forEach(o=>o.visible=false);scraps.length=stars.length=puffs.length=0;bar(1);for(const q of men)soften(q);draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus();setTimeout(lighten,250)}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/dodge: stop the clock and step it by hand
if(QS.has('test'))window.DODGE={get G(){return G},set G(g){wipe();$('pick').hidden=true;G=g;for(const e of G.events.splice(0))happened(e,G)},THREE,begin,advance,I,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,men,balls,clothes,choose,known:v=>{known=v},hold:v=>{hold_=v},set auto(f){input=f},get tier(){return tier},pace,cam,get decoy(){return decoyMesh},set shot(f){shot=f}};
