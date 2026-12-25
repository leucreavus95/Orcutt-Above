/* The look, the sound and the controls of Gym Volleyball. What happens in the game is decided in volley-rules.js; this draws it.
   Metres. Your half lies at z > 0, nearest to the camera; the crowd sits behind the other half. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612250430';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612250430';
import * as K from './rumble-pose.js?v=202612250430';
import {newGame,COURT,GREEN,POWERS,teamAt,PASS,SET,FRONT as AHEAD,TOSS} from './volley-rules.js?v=202612250430';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const {w:HW,l:HL,net:NET,r:BR}=COURT,SIZE=1.72;

/* ---------- who plays ---------- */
const kid=(skin,hair,hairc,face,nose,top,bottom,shoes,more={})=>({skin,hair,hairc,eyes:face,eyec:'#5a3a22',brows:face,nose,mouth:'B',hat:null,eyewear:null,extra:null,top,bottom,shoes,...more}),m=(m,main,trim='#ffffff',c={})=>({m,c:{main,trim,...c}}),run=(c,k='runners')=>m(k,c,'#ffffff',{sole:'#ffffff',lace:'#ffffff'});
// a student with no saved look (the demo), and the classmate who plays with you
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
const MATE=kid('#e3b08a','U','#8a3f1e','C','B',m('jersey','#ffc021','#1f2a4d',{seam:'#c98a00'}),m('shorts','#1f2a4d'),run('#ffc021'),{eyec:'#4a7fb8'});
const FOES=[
  [kid('#f0c19a','B','#7a3a1c','A','C',m('tee','#2f8be8'),m('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff','sneakers')),kid('#8a5a3a','H','#1f1814','C','E',m('sweater','#2f8be8','#ffffff'),m('leggings','#27304f'),run('#2f8be8','sneakers'))],
  [kid('#d9a273','W','#2a1c14','D','B',m('turtleneck','#c2408f','#8d2c68'),m('leggings','#2a2138'),run('#c2408f','sneakers'),{extra:m('scarf','#ffd23a','#e0a800')}),kid('#6d4327','G','#1a1310','B','D',m('blouse','#ffffff','#c2408f',{seam:'#c2408f'}),m('joggers','#c2408f'),run('#2a2138','sneakers'),{extra:m('cape','#5b1f6b','#ffd23a',{gem:'#ffd23a'})})],
  [kid('#c98d62','E','#5a3018','A','B',m('tank','#1f9d6b'),m('shorts','#12513a'),run('#ff7a2f')),kid('#5b3823','L','#17110e','D','D',m('tank','#1f9d6b'),m('shorts','#12513a'),run('#ffd23a'))],
  [kid('#f0c9a4','T','#c98a3a','B','A',m('academy','#ffffff'),null,null),kid('#b87f55','J','#241812','C','C',m('polo','#0e9aa7','#ffffff',{seam:'#0a6f78'}),m('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff','sneakers'),{eyewear:m('goggles','#2a2d38','#0e9aa7',{lens:'#9fe6ef'})})],
  [kid('#7a4a2c','P','#17110e','B','D',m('jersey','#e2691e','#ffffff',{seam:'#a34610'}),m('shorts','#e2691e'),run('#e2691e','hightops')),kid('#d9a273','I','#2a1c14','A','B',m('jersey','#e2691e','#ffffff',{seam:'#a34610'}),m('shorts','#e2691e'),run('#ffffff','hightops'))],
  [kid('#e8b48c','X','#2a1c14','D','C',m('blouse','#ffffff','#2a2138',{seam:'#c9c2dc'}),m('joggers','#2a2138'),run('#2a2138','sneakers'),{hat:m('tophat','#2a2138','#7a4fe0'),extra:m('bowtie','#7a4fe0','#5a36b4')}),kid('#9a6540','Q','#3a2418','A','B',m('turtleneck','#7a4fe0','#5a36b4'),m('leggings','#2a2138'),run('#7a4fe0','sneakers'),{extra:m('cape','#2a2138','#7a4fe0',{gem:'#8fe6ff'})})],
  [kid('#e3b08a','N','#6b3018','D','E',m('tank','#b3312e'),m('shorts','#1f1f28'),run('#1f1f28','hightops')),kid('#5b3823','O','#17110e','B','D',m('tank','#1f1f28','#b3312e'),m('shorts','#b3312e'),run('#b3312e','hightops'))],
  [kid('#e8c0a0','T','#b9b4ad','B','E',m('cardigan','#39455f','#26304a',{under:'#ffffff',seam:'#26304a'}),m('jeans','#4a4038','#4a4038',{cuff:'#5c5046',seam:'#6b5d50'}),run('#6b4a2f','loafers'),{eyewear:m('round','#22242c'),beard:'C'}),kid('#8a5a3a','I','#3a2a22','C','B',m('polo','#7b3148','#ffffff',{seam:'#5c2134'}),m('joggers','#39455f'),run('#ffffff'),{eyewear:m('square','#b3312e')})]];
// the science student wears the school's own clothes under goggles
Object.assign(FOES[3][0],{top:m('cardigan','#ffffff','#d5e3ea',{under:'#0e9aa7',seam:'#c5d5dd'}),bottom:m('joggers','#27304f'),shoes:run('#0e9aa7','sneakers'),eyewear:m('goggles','#2a2d38','#0e9aa7',{lens:'#9fe6ef'})});

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#cfd9ea');scene.fog=new THREE.Fog('#cfd9ea',45,95);
const camera=new THREE.PerspectiveCamera(42,1.6,.5,120);
const hemi=new THREE.HemisphereLight('#ffffff','#c79a63',1.75),sun=new THREE.DirectionalLight('#fff3dc',2.1);sun.castShadow=true;sun.position.set(-5,17,8);sun.target.position.set(0,0,-.5);Object.assign(sun.shadow.camera,{left:-11,right:11,top:12,bottom:-12,near:2,far:36});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;scene.add(hemi,sun,sun.target);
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
    x.fillStyle='rgba(47,111,196,.88)';x.fillRect(-HW,-HL,HW*2,HL-2.6);x.fillRect(-HW,2.6,HW*2,HL-2.6);x.fillStyle='rgba(243,146,55,.88)';x.fillRect(-HW,-2.6,HW*2,5.2);x.globalAlpha=.10;for(let i=0;i*pl<HW*2;i++){x.fillStyle='#1a1a30';x.fillRect(-HW+i*pl,-HL,.014,HL*2)}x.globalAlpha=1;
    x.strokeStyle='#ffffff';x.lineWidth=.09;x.strokeRect(-HW+.045,-HL+.045,HW*2-.09,HL*2-.09);x.beginPath();x.moveTo(-HW,0);x.lineTo(HW,0);for(const z of[-2.6,2.6]){x.moveTo(-HW,z);x.lineTo(HW,z)}x.stroke();
    x.save();x.translate(0,10.6);x.fillStyle='rgba(47,111,196,.9)';x.font='1.5px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('ORCUTT',0,0);x.restore()});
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
function screen(G){const k=G.pts.join()+G.team.n;if(k===scrKey)return;scrKey=k;const x=scr.getContext('2d');x.fillStyle='#0c1222';x.fillRect(0,0,768,256);x.fillStyle='#f0a400';x.fillRect(12,12,366,62);x.fillStyle=G.team.color;x.fillRect(390,12,366,62);x.textAlign='center';x.textBaseline='middle';x.font='42px '+FONT;x.fillStyle='#1b2440';x.fillText('YOU',195,46);x.fillStyle='#fff';x.fillText(G.team.n.toUpperCase(),573,46,340);x.font='150px '+FONT;x.fillStyle='#ffd23a';x.fillText(G.pts[0],195,170);x.fillText(G.pts[1],573,170);x.fillStyle='#fff';x.fillRect(368,158,32,14);scrT.needsUpdate=true}

/* ---------- the net ---------- */
const netN=36,netG=new THREE.PlaneGeometry(HW*2+1.1,1.05,netN,4),netT=texture(canvas(64,64,(x)=>{x.clearRect(0,0,64,64);x.strokeStyle='#20283f';x.lineWidth=9;x.strokeRect(0,0,64,64)}),1);netT.repeat.set(66,7.5);
const netM=new THREE.Mesh(netG,new THREE.MeshStandardMaterial({map:netT,transparent:true,side:THREE.DoubleSide,roughness:.9,depthWrite:false}));netM.position.set(0,NET-.58,0);scene.add(netM);const netRest=netG.attributes.position.array.slice();let netHit=0,netX=0,netS=1;
mesh([box('#ffffff',0,NET-.045,0,HW*2+1.1,.11,.035),box('#ffffff',0,NET-1.11,0,HW*2+1.1,.055,.03),...[-1,1].flatMap(s=>[box('#ffffff',s*HW,NET-.58,0,.06,1.05,.036),bar('#f4f4f4',[s*HW,NET-.05,0],[s*HW,NET+.75,0],.014,6),bar('#e2502e',[s*HW,NET+.15,0],[s*HW,NET+.32,0],.016,6),bar('#e2502e',[s*HW,NET+.5,0],[s*HW,NET+.67,0],.016,6),
  part(rod(.055,.055,NET+.12,16),'#dfe5ef',[s*(HW+.62),(NET+.12)/2,0]),part(slab(.3,1.7,.3,.1,.05),'#2f6fc4',[s*(HW+.62),.88,0]),part(slab(.72,.09,.72,.1,.03),'#39455f',[s*(HW+.62),.045,0]),part(ball,'#ffb52e',[s*(HW+.62),NET+.15,0],[0,0,0],[.08,.08,.08])])]);
function moveNet(dt,t){if(netHit<=0)return;netHit=Math.max(0,netHit-dt*1.3);const p=netG.attributes.position;for(let i=0;i<p.count;i++){const x=netRest[i*3],y=netRest[i*3+1],d=Math.exp(-((x-netX)**2)*.8),edge=1-Math.abs(y)/.53;p.setZ(i,netS*Math.sin((1-netHit)*16)*netHit*.32*d*clamp(edge*2))}p.needsUpdate=true;netG.computeVertexNormals()}

/* ---------- the ball: six sides of three strips ---------- */
const ballG=(()=>{const g=new THREE.BoxGeometry(1,1,1,10,10,10),p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,q=V();for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2;if(a===0){const u=uv.getX(i);uv.setXY(i,uv.getY(i),u)}q.fromBufferAttribute(p,i);const c=[q.x,q.y,q.z].map(v=>Math.tan(v*2*.7854)*.5);q.set(...c).normalize();p.setXYZ(i,...q);n.setXYZ(i,...q)}return g})();
const ballT=texture(canvas(384,384,(x,w)=>{['#ffd23a','#ffffff','#2f8be8'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*128,0,128,w)});x.fillStyle='rgba(30,40,80,.55)';for(const i of[1,2])x.fillRect(i*128-3,0,6,w);x.strokeStyle='rgba(30,40,80,.55)';x.lineWidth=8;x.strokeRect(0,0,w,w)}));
const ballM=new THREE.MeshStandardMaterial({map:ballT,roughness:.5}),balls=[0,1,2].map(()=>{const o=new THREE.Mesh(ballG,ballM);o.scale.setScalar(BR);o.castShadow=true;scene.add(o);return o});
// the way it came, as a soft ribbon
const TR=18,trail=[],trG=new THREE.BufferGeometry(),trP=new Float32Array(TR*6),trC=new Float32Array(TR*8);{const ix=[];for(let i=0;i<TR-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}trG.setIndex(ix)}trG.setAttribute('position',new THREE.BufferAttribute(trP,3));trG.setAttribute('color',new THREE.BufferAttribute(trC,4));const trM=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false}));trM.frustumCulled=false;trM.renderOrder=4;scene.add(trM);

/* ---------- marks on the floor ---------- */
const markT=(f)=>texture(canvas(256,256,(x,w)=>{x.translate(128,128);f(x)}));
const flat=(t,s,o=3)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));q.scale.setScalar(s);q.position.y=.02;q.renderOrder=o;q.visible=false;scene.add(q);return q};
const wheel=(x,r0,r1,n,gap)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=a+TAU/n*(1-gap);x.beginPath();x.arc(0,0,r1,a,b);x.arc(0,0,r0,b,a,true);x.closePath();x.fill()}};
const spotT=markT(x=>{x.fillStyle='rgba(255,255,255,.34)';x.beginPath();x.arc(0,0,112,0,TAU);x.fill();x.fillStyle='#fff';wheel(x,92,114,8,.22);x.beginPath();x.arc(0,0,20,0,TAU);x.fill()}),ringT=markT(x=>{x.fillStyle='#fff';wheel(x,104,124,1,0)}),aimT=markT(x=>{x.fillStyle='#fff';wheel(x,86,112,4,.3);for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(0,-26);x.lineTo(16,-58);x.lineTo(-16,-58);x.fill()}}),discT=markT(x=>{const g=x.createRadialGradient(0,0,60,0,0,124);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.8,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,124,0,TAU);x.fill()});
const spots=[0,1,2].map(()=>flat(spotT,1.25)),ringQ=flat(ringT,2,4),aimQ=flat(aimT,1.15),feet=[0,1,2,3].map(()=>flat(discT,1.05,2));
const YOURS=new THREE.Color('#ffd21f'),THEIRS=new THREE.Color('#ffffff'),FAR=new THREE.Color('#ff8f7a'),OUT=new THREE.Color('#ff4d3d'),GO=new THREE.Color('#4dff9a');
// the gym mat that saves a ball
const mat=mesh([part(slab(2,1.5,.22,.12,.05).rotateX(PI/2),'#e2502e',[0,.11,0]),box('#ffffff',-.5,.225,0,.12,.01,1.44),box('#ffffff',.5,.225,0,.12,.01,1.44)]);mat.visible=false;let matT=0;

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

/* ---------- the four players ---------- */
const men=[];
const HANDS=join([part(slab(.36,.4,.16,.1,.05),'#ffd21f',[0,.12,0]),...[-1.5,-.5,.5,1.5].map(i=>part(new THREE.CapsuleGeometry(.047,.16+(Math.abs(i)<1?.05:0),4,10),'#ffd21f',[i*.093,.4,0],[0,0,-i*.06])),part(new THREE.CapsuleGeometry(.05,.13,4,10),'#ffd21f',[-.23,.16,0],[0,0,.8]),box('#1f2a4d',0,-.06,0,.3,.09,.17)]);
const SPRING=(()=>{const pts=[];for(let i=0;i<=60;i++){const a=i/60*TAU*3.2;pts.push(V(Math.cos(a)*.035,i/60*.075,Math.sin(a)*.035))}return join([part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),70,.008,6),'#c9d2e0'),part(rod(.045,.045,.012,16),'#e2502e',[0,0,0])])})();
/* The number on the jersey model is an 8. Without some of its strokes it is another one, so not everybody is number 8 */
function number(st,n){st.root.traverse(o=>{if(!o.isSkinnedMesh||o.material.name!=='top-seam'||o.geometry.index.count!==12600)return;const g=o.geometry,P=g.attributes.position,ix=g.index,keep=[];for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>ix.getX(i+k)),c=k=>t.reduce((a,b)=>a+P[k](b),0)/3,front=c('getZ')>0,x=c('getX')*(front?1:-1),y=c('getY')-(front?.589:.609),left=x<-.011,right=x>.011,up=y>.009&&y<.03,low=y<-.009&&y>-.03;if(n===3&&left&&(up||low)||n===6&&right&&up||n===9&&left&&low)continue;keep.push(...t)}const h=g.clone();h.setIndex(keep);o.geometry=h})}
async function man(look,i){const st=await makeStudent();await st.set(look,breath);const at=new THREE.Group(),tip=new THREE.Group();at.add(tip);st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;tip.position.y=.43*SIZE;tip.add(st.root);scene.add(at);
  const q={i,st,at,tip,look,P:K.newPose(),A:K.newPose(),U:K.newPose(),C:K.newPose(),fresh:true,yaw:i<2?PI:0,ph:i*.23,v:0,air:0,land:0,lie:0,back:0,go:0,mood:0,moodK:i%3,run:0,sf:0,sl:0,feet:null,fw:0,turning:false,twist:0,extra:[]};
  if(i===0){for(const s of['Left','Right']){const h=mesh(HANDS,paint({roughness:.8}),true,st.bones[s+'Hand']),m=s==='Left'?1:-1,k=.95/SIZE;h.scale.set(k*m,k,k);h.quaternion.setFromUnitVectors(P3.set(0,1,0),S3.set(.48*m,-.87,.08).normalize());h.position.set(.012*m,-.022,0);h.visible=false;h.userData.k='foam';q.extra.push(h);const f=mesh(SPRING,shiny,true,st.root);f.visible=false;f.userData={k:'spring',s};q.extra.push(f)}}
  if(i)number(st,[0,3,6,9][i]);men[i]=q;return q}
const B3=(q,o)=>K.build(q,{hip:[0,0,0],hips:[0,0,0],chest:[0,0,0],head:[0,0,0],armL:{u:[.35,-.9,.1],f:[.15,-.8,.5]},armR:{u:[-.35,-.9,.1],f:[-.15,-.8,.5]},legL:{at:[.13,.068,.02],knee:[.25,0,1],out:12},legR:{at:[-.13,.068,-.02],knee:[-.25,0,1],out:12},...o});
const both=(u,f)=>({armL:{u,f},armR:{u:[-u[0],u[1],u[2]],f:[-f[0],f[1],f[2]]}}),l3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const UP={ // what the upper body does; k runs from 0 to 1
  ready:(q,t)=>B3(q,{hips:[9,0,0],chest:[15+Math.sin(t*2.4)*1.2,0,0],head:[-6,0,0],...both([.5,-.72,.42],[.02,-.1+Math.sin(t*2.4)*.03,.98])}),
  pass:(q,k)=>B3(q,{hips:[14,0,0],chest:[mix(26,12,k),0,0],head:[mix(-14,-20,k),0,0],...both([.3,mix(-.8,-.38,k),mix(.55,.9,k)],[-.24,mix(-.62,-.12,k),mix(.75,.98,k)])}),
  set:(q,k)=>B3(q,{hips:[2,0,0],chest:[mix(-6,-2,k),0,0],head:[-22,0,0],...both(l3([.66,.42,.6],[.3,.92,.4],k),l3([-.3,.92,.12],[.0,.95,.34],k))}),
  wind:q=>B3(q,{hips:[-6,-16,0],chest:[-15,-34,-6],head:[-14,14,0],armL:{u:[.72,.5,.5],f:[.42,.86,.4]},armR:{u:[-.78,.42,-.5],f:[-.12,.86,-.5]}}),
  hit:(q,k)=>B3(q,{hips:[mix(4,14,k),mix(0,14,k),0],chest:[mix(4,30,k),mix(4,34,k),4],head:[mix(-8,6,k),-6,0],armL:{u:l3([.55,-.1,.7],[.55,-.72,-.1],k),f:l3([.2,-.3,.9],[.2,-.7,.5],k)},armR:{u:l3([-.2,.95,.24],[.12,-.35,.92],k),f:l3([-.04,.96,.3],[.32,-.62,.72],k)}}),
  top:q=>B3(q,{hips:[2,4,0],chest:[0,8,-13],head:[-18,-6,-4],armL:{u:[.55,-.1,.7],f:[.2,-.3,.9]},armR:{u:[-.2,.95,.24],f:[-.04,.96,.3]}}),      // the arm straight up at the ball
  lob:(q,k)=>B3(q,{hips:[-3,-10,0],chest:[-10,-22,-3],head:[mix(-6,-24,k),10,0],armL:{u:l3([.3,.1,.95],[.34,.86,.4],k),f:l3([.02,.35,.95],[.06,.97,.24],k)},armR:{u:[-.8,.3,-.5],f:[-.15,.88,-.4]}}),
  block:q=>B3(q,{hips:[2,0,0],chest:[4,0,0],head:[-12,0,0],...both([.4,.93,.2],[.06,1,.28])}),
  hold:(q,t)=>B3(q,{hips:[2,0,0],chest:[6,0,0],head:[2,0,0],armL:{u:[.4,-.75,.5],f:[-.05,.05,1]},armR:{u:[-.42,-.8,.3],f:[.15,-.1,.95]}}),
  cock:(q,k)=>B3(q,{hips:[-3*k,-12*k,0],chest:[-8*k,-26*k,-3*k],head:[-6*k,10*k,0],armL:{u:l3([.4,-.75,.5],[.3,.1,.95],k),f:l3([-.05,.05,1],[.02,.35,.95],k)},armR:{u:l3([-.42,-.8,.3],[-.8,.3,-.5],k),f:l3([.15,-.1,.95],[-.15,.88,-.4],k)}})};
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
    g.x=x+g.ox;g.z=z+g.oz;if(Math.abs(g.ox)+Math.abs(g.oz)>.002){const X=(g.x-p.x)/tall,Z=(g.z-p.z)/tall;K.setFoot(P,k,{...a,x:X*c-Z*s,z:X*s+Z*c})}}q.grip=G}
const HOPT=p=>p.vy>0?clamp(.5-p.vy/11.2,.05,.5):clamp(.5-p.vy/11.2,.5,.97);
function drawMan(q,p,G,dt,t){const s=p.team?-1:1,B=G.ball,k=(n,v,r)=>q[n]+=(v-q[n])*(1-Math.exp(-dt*r)),tall=p.tall*SIZE;q.at.scale.setScalar(p.tall);
  q.at.position.set(p.x,0,p.z);
  // turn: along the way when running, else toward the ball
  const sp=Math.hypot(p.vx,p.vz),fast=!p.air&&!p.dive&&sp>2.6,serving=G.phase==='serve'||G.phase==='intro',look=serving||!B.live?(s>0?PI:0):Math.atan2(B.x-p.x,B.z-p.z),over_=G.phase==='point'||G.phase==='won'||G.phase==='lost'||G.phase==='over'||G.phase==='pick';
  if(p.dive&&Math.hypot(p.dive.vx,p.dive.vz)>.2&&p.dive.t<p.dive.T)q.way=Math.atan2(p.dive.vx,p.dive.vz);      // a dive keeps its direction until the diver stands again
  const net=s>0?PI:0;let want=q.lie>.08&&!p.dive?q.way:fast||serving&&sp>1.4?Math.atan2(p.vx,p.vz):p.dive||q.lie>.08?q.way:p.air||p.act==='set'&&p.actT<.4?net+clamp(wrap(look-net),-.5,.5):net+clamp(wrap(look-net),-1.7,1.7);if(over_&&!fast&&!p.dive&&q.lie<=.08)want=net;if(title)want=q.i===0?.25:q.i===1?-.35:0;
  // on the spot the feet follow only when the ball is well off to the side; until then just the head and shoulders turn
  const off=wrap(want-q.yaw);if(!title&&sp<.4&&!p.air&&!p.dive&&!q.fresh){if(Math.abs(off)>.6)q.turning=true;else if(Math.abs(off)<.06)q.turning=false;if(!q.turning)want=q.yaw}else q.turning=false;q.twist+=(clamp(wrap(look-q.yaw),-.9,.9)*(serving||over_||p.air||p.dive?0:1)-q.twist)*(1-Math.exp(-dt*9));
  const dy=wrap(want-q.yaw);q.yaw=wrap(q.yaw+clamp(dy*(1-Math.exp(-dt*(p.dive?34:11))),-dt*(p.dive?32:14),dt*(p.dive?32:14)));q.at.rotation.y=q.yaw;
  // legs: v in body heights a second, to its own left and forward
  const sc=1/tall,c=Math.cos(q.yaw),n=Math.sin(q.yaw),vf=(p.vx*n+p.vz*c)*sc,vl=(p.vx*c-p.vz*n)*sc,v=Math.hypot(vf,vl);k('run',vf>1.05&&Math.abs(vl)<vf*.9?1:0,12);const P=q.P;
  if(!p.air&&!p.dive){q.ph+=dt*mix(v/K.stepLen(v),K.gait(Math.max(v,.05)).f,q.run)}
  K.step(P,q.ph,vl,vf);if(q.run>.01)K.blend(P,K.run(q.A,{v,ph:q.ph,t,turn:0,push:0}),q.run);
  k('air',p.air?1:0,p.air?30:20);if(q.air>.02){if(p.air)q.hop=HOPT(p);K.blendPart(P,K.jump(q.A,q.hop||.5,0),q.air,true)}
  if(p.act==='land'&&p.actT<.3){K.blendPart(P,K.land(q.A),Math.sin(clamp(p.actT/.3)*PI)*.7*(1-q.run),true)}
  k('sf',vf,18);k('sl',vl,18);const loose=q.air>.05||p.dive||p.down||q.lie>.03||q.back>.03;plant(q,P,p,tall,dt,loose);grip(q,P,p,tall,dt,loose);
  // the upper body
  const first=G.side===p.team?G.touches:0,a=p.act,mine=hit&&hit.p===p,T=mine?Math.max(p.actT,hit.t):p.actT,wait=mine&&!hit.o,toss=G.serve.toss>0?1-G.serve.toss/TOSS:0;let U=null,w=1;const soon=near.p===p&&(near.soon||near.k>0),held=B.held===p;
  if(held&&serving)U=toss?toss<.74?UP.lob(q.U,ease(toss/.45)):UP.top(q.U):UP.cock(q.U,G.serve.on||p.ai&&G.serve.wait<.35?1:0);else if(a==='serve'&&T<.5)U=UP.hit(q.U,ease((T-.02)/.2));else if(a==='spike'&&(T<.45||wait))U=UP.hit(q.U,wait?0:ease((T-hit_T)/.17));else if(a==='swing'&&T<.24)U=UP.hit(q.U,ease((T-.05)/.16));
  else if(p.air&&a!=='set')U=(G.side!==p.team&&G.phase==='rally'||a==='block')?UP.block(q.U):p.vy>-3.5?UP.wind(q.U):null;
  else if(a==='pass'&&T<.4)U=UP.pass(q.U,(.5+.5*ease(T/.12))*(1-ease((T-.2)/.2)*.5));else if(a==='set'&&T<.4)U=UP.set(q.U,.9+.1*ease(T/.12));else if(soon)U=first?UP.set(q.U,.9*Math.max(near.k,near.soon?.45:0)):UP.pass(q.U,.5*near.k);
  else if(G.phase==='rally'&&v<1.3)U=UP.ready(q.U,t+q.i);
  if(title&&q.i<2)U=null;
  if(U)K.blendPart(P,U,1,false);
  if(Math.abs(q.twist)>.02)turnHead(P,q.twist*(q.run>.5?.3:.6));
  // after a point
  k('mood',over_&&!p.air&&!p.dive&&!p.down&&v<.3?1:0,7);if(title)q.mood=0;if(q.mood>.01){const glad=G.phase==='won'||(G.phase==='lost'||G.phase==='over'?false:p.glad),good=p.team?(G.phase==='won'?false:G.phase==='lost'||G.phase==='over'?true:p.glad):glad;K.blend(P,good?K.cheer(q.A,t+q.i*.4,q.moodK):K.sad(q.A,t+q.i),ease(q.mood))}
  // arms and chest follow a moment later, so nothing jumps from one pose to the next
  const f=q.fresh?1:1-Math.exp(-dt*((a==='spike'||a==='swing'||a==='serve'||a==='pass')&&T<.5&&(a!=='swing'||T<.24)||toss>.7?34:a==='set'&&T<.4?25:U&&v<1.3&&!p.air?14:12));K.blendPart(q.C,P,f,false);K.blendPart(P,q.C,1,false);
  // lying down: forward in a dive, on the back when a Star Spike knocks somebody over
  const down=p.down>0,rise=p.dive&&p.dive.t>p.dive.T+.22;k('lie',p.dive&&!rise&&(q.lie>.2||Math.abs(wrap(q.way-q.yaw))<.6)?1:0,rise||!p.dive?9:20);k('back',down&&p.down>.32?1:0,down?14:8);
  if(q.lie>.01)K.blend(P,K.dive(q.A,1),ease(q.lie));if(q.back>.01)K.blend(P,B3(q.A,{chest:[-6,0,0],head:[14,0,0],...both([.85,.1,.2],[.7,.5,.3]),legL:{u:[.25,-.8,.45],f:[.15,-.9,-.3],loose:1},legR:{u:[-.2,-.7,.7],f:[-.1,-.95,-.1],loose:1}}),ease(q.back));
  q.fresh=false;K.put(P,q.st.bones);const L=ease(q.lie),Bk=ease(q.back);q.tip.rotation.x=L*1.42-Bk*1.35;q.tip.position.y=.43*SIZE+p.y/p.tall-L*(.43*SIZE-.19)-Bk*(.43*SIZE-.2)+(p.dive&&p.dive.t<p.dive.T?Math.sin(clamp(p.dive.t/p.dive.T)*PI)*.22:0);
  for(const e of q.extra){e.visible=G.powers.has(e.userData.k)&&!title;if(e.userData.s&&e.visible){const b=q.st.bones[e.userData.s+'Foot'];b.updateWorldMatrix(true,false);const w=q.st.root.worldToLocal(b.getWorldPosition(P3));e.position.set(w.x,w.y-.068-.075,w.z+.03);q.tip.position.y+=.045*SIZE*(1-L)*(1-Bk)*(e.userData.s==='Left'?1:1)}}
  const d=feet[q.i];d.visible=!title;d.position.set(p.x,.012,p.z);d.scale.setScalar((q.i?1.05:1.3)*(1-clamp(p.y*.14,0,.3)));d.material.color.copy(q.i===0?YOURS:q.i===1?col.set('#ffe9a8'):col.set(G.team.color));d.material.opacity=q.i===0?.85:.6}
const TW=new THREE.Quaternion();function turnHead(P,a){TW.setFromAxisAngle(P3.set(0,1,0),a);P.q.Head.premultiply(TW);TW.setFromAxisAngle(P3.set(0,1,0),a*.5);P.q.neck.premultiply(TW)}
const soften=q=>{q.fresh=true;q.feet=q.grip=null};

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.volleyMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.26;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out,rise=.01){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const whistle=(n=1)=>{for(let i=0;i<n;i++)for(let k=0;k<(n>1?3:6);k++){tone(2350,2420,.05,.07,'square',i*.24+k*.035);tone(2750,2700,.05,.05,'sine',i*.24+k*.035)}};
const cheerS=(v,l)=>{hiss(900,1300,l,v,.5,0,out,.25);hiss(1700,1500,l*.8,v*.6,.7,.08,out,.2)};
const SOUND={pass:()=>{tone(210,120,.1,.3);hiss(900,400,.05,.16)},set:()=>{tone(320,230,.08,.18);hiss(1500,900,.04,.1)},spike:()=>{tone(260,70,.13,.42);hiss(2400,500,.09,.4,.7);tone(900,300,.04,.12,'square')},star:()=>{tone(180,45,.35,.45);hiss(3000,300,.4,.4,.6);[784,988,1319].forEach((f,i)=>tone(f,f,.18,.12,'triangle',i*.04))},serve:()=>{tone(240,110,.11,.32);hiss(1800,600,.07,.24)},block:()=>{tone(300,140,.08,.32);hiss(1400,500,.07,.3);tone(300,140,.08,.2,'sine',.05)},
  bounce:()=>{tone(150,75,.12,.34);hiss(500,200,.05,.14)},net:()=>hiss(1100,600,.18,.2,.8),jump:()=>hiss(2600,3600,.07,.06,3),land:()=>{tone(110,70,.07,.12)},dive:()=>{hiss(700,300,.28,.16,.8);tone(130,70,.1,.18,'sine',.14)},whistle:()=>whistle(1),long:()=>whistle(3),good:()=>[659,784,988].forEach((f,i)=>tone(f,f,.16,.13,'triangle',i*.07)),bad:()=>[392,330].forEach((f,i)=>tone(f,f*.97,.2,.12,'triangle',i*.13)),ready:()=>[523,784,1047,1319].forEach((f,i)=>tone(f,f*1.01,.18,.12,'triangle',i*.05)),perfect:()=>tone(1319,1340,.14,.1,'triangle'),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.24,.15,'triangle',i*.12)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2)),power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),cheer:()=>cheerS(.13,1.5),big:()=>cheerS(.2,2.4),mat:()=>{tone(120,320,.25,.3);hiss(500,900,.15,.14)}};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.volleyMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a marching beat from the stands: drums, claps and a bass
let beatAt=0,beat=0;const LINE=[0,0,7,5,3,3,5,7],hz=n=>110*2**(n/12);
function music(G){if(!AC||muted||paused)return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(108+Math.min(5,G.round)*4)/2;while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,n=LINE[Math.floor(beat/8)%8]+(G.round%3)*2;if(i%8===0||i===3||i===10)tone(120,46,.13,.42,'sine',d,tune);if(i%8===4)for(let k=0;k<3;k++)hiss(1500+k*200,1000,.06,.2,1,d+k*.008,tune);if(i%2)hiss(6500,5200,.03,.05,1,d,tune);if(i%4===0||i===6||i===14)tone(hz(n),hz(n),len*1.5,.26,'triangle',d,tune);if(beat%64>31&&noise(beat%32+3)>.5)tone(hz(n+24+[0,3,7,10][beat%4]),hz(n+24+[0,3,7,10][beat%4]),len,.07,'square',d,tune);beat++;beatAt+=len}}

/* ---------- the screen on top ---------- */
let shake=0,banner=0,best=0,beaten=false,slow=0,excite=.1,hint='',hintT=0,seenHints=new Set(),known=false;
function say(a,b='',l){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=l||(b.length>8?1.9:1.3)}
const pops=[0,1,2,3].map(()=>{const e=document.createElement('div');e.className='pop';document.body.append(e);return{e,l:0,p:V()}});
function pop(t,x,y,z,c='#fff'){const p=pops.find(p=>p.l<=0)||pops.reduce((a,b)=>a.l<b.l?a:b);p.l=.9;p.p.set(x,y,z);p.e.textContent=t;p.e.style.color=c}
const touchy=()=>document.body.classList.contains('touch'),HINT={serve:()=>touchy()?'Hold Hit, and let go in the green to serve':'Hold the mouse button or J, and let go in the green to serve',pass:()=>`Run to the yellow mark. ${touchy()?'Tap Hit':'Click or press J'} when the ring closes`,set:()=>`Set it up for your teammate: ${touchy()?'Hit':'click or J'} when the ring closes`,jump:()=>`Spike! ${touchy()?'Jump':'Press Space'} when the ring turns green, then ${touchy()?'Hit':'click'} at the top`,block:()=>`They are about to spike. Go to the net and ${touchy()?'jump':'press Space'} to block`,aim:()=>touchy()?'Your left thumb also aims your hits':'Point with the mouse, or hold a direction, to aim'};
function teach(k,l=6){if(known||seenHints.has(k)&&hint!==k)return;seenHints.add(k);hint=k;hintT=l}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},sh=V();
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('round',G.round,v=>$('round').textContent='Match '+(v+1));set('life',G.lives,v=>$('again1').classList.toggle('gone',!v));
  set('p0',G.pts[0],v=>$('s0').textContent=v);set('p1',G.pts[1],v=>$('s1').textContent=v);set('lead',Math.sign(G.pts[0]-G.pts[1]),v=>{$('s0').className=v>0?'up':'';$('s1').className=v<0?'up':''});set('team',G.team.n,v=>{$('t1').lastChild.textContent=v;$('t1').style.background=G.team.color});set('srv',G.serve.team,v=>{$('t0').lastChild.className=v?'':'on';$('t1').firstChild.className=v?'on':''});
  set('star',Math.round(G.meter*50),v=>{$('fill').style.width=v*2+'%';const f=v>=50;$('star').classList.toggle('full',f);$('star').lastChild.textContent=f?'Star Spike ready':'Star Spike'});
  const S=G.serve,on=G.phase==='serve'&&S.by===G.me;set('sv',on,v=>$('serve').hidden=!v);if(on){sh.set(G.me.x+.9,1.3,G.me.z).project(camera);const h=$('serve').offsetHeight;$('serve').style.transform=`translate(${Math.round((sh.x+1)/2*innerWidth)}px,${Math.round(Math.min((1-sh.y)/2*innerHeight-h/2,innerHeight-h-8))}px)`;$('serve').lastChild.style.bottom=`calc(${S.p*100}% - ${S.p*6}px)`}
  if(on)teach('serve',30);else if(hint==='serve')hint='';if(G.cue&&!G.cue.out)teach(G.cue.k==='jump'?'jump':G.cue.k==='set'?'set':'pass',4);else if(G.phase==='rally'&&G.side===1&&G.touches===2&&seenHints.has('jump'))teach('block',3);
  if(hintT>0&&(hintT-=dt)<=0)hint='';set('hint',hint?HINT[hint]():'',v=>{$('hint').hidden=!v;$('hint').textContent=v});
  for(const p of pops){if(p.l<=0)continue;p.l-=dt;sh.copy(p.p);sh.y+=(.9-p.l)*.8;sh.project(camera);p.e.style.transform=`translate(${Math.round((sh.x+1)/2*innerWidth)}px,${Math.round((1-sh.y)/2*innerHeight)}px) translate(-50%,-50%) scale(${(1+Math.max(0,p.l-.75)*2.5).toFixed(2)})`;p.e.style.opacity=clamp(p.l*4)}
  if(best&&!beaten&&G.score>best){beaten=true;pop('New best!',0,3.4,2,'#ffd23a');sound('good')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
const ICON={spring:'<path d="M24 60 56 52 24 43 56 35 24 26 56 18" fill="none" stroke="#5b6b8e" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="14" y="8" width="52" height="11" rx="5" fill="#ff7a2f"/><rect x="12" y="59" width="56" height="12" rx="5" fill="#e2502e"/>',double:'<path d="m40 6 20 19H48v11H32V25H20z" fill="#2f8be8"/><path d="m40 42 20 19H48v11H32V61H20z" fill="#8cc1f5"/>',foam:'<path d="M20 74V44l-8-10c-3-5 4-10 8-5l6 7V16c0-6 9-6 9 0v14h2V11c0-6 9-6 9 0v19h2V15c0-6 9-6 9 0v18h2V22c0-6 8-6 8 0v30c0 14-8 22-20 22z" fill="#ffd21f" stroke="#c98a00" stroke-width="3"/>',curve:'<path d="M12 66C16 30 34 14 58 18" fill="none" stroke="#2f8be8" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/><circle cx="60" cy="22" r="13" fill="#ffd21f" stroke="#1b2440" stroke-width="3"/><path d="M50 14c8 4 12 10 12 21M48 26c6 0 10 2 13 8" stroke="#1b2440" stroke-width="2.500" fill="none"/>',copies:'<circle cx="24" cy="50" r="13" fill="#cfe3fb" stroke="#7d93b8" stroke-width="3" stroke-dasharray="5 4"/><circle cx="56" cy="50" r="13" fill="#cfe3fb" stroke="#7d93b8" stroke-width="3" stroke-dasharray="5 4"/><circle cx="40" cy="28" r="16" fill="#ffd21f" stroke="#1b2440" stroke-width="3"/>',mat:'<rect x="6" y="54" width="68" height="16" rx="5" fill="#e2502e"/><path d="M12 62h56" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 6"/><path d="M16 38c4 8 9 11 14 12M64 38c-4 8-9 11-14 12" fill="none" stroke="#5b6b8e" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="25" r="15" fill="#ffd21f" stroke="#1b2440" stroke-width="3"/>',skates:'<path d="M14 50V26h16l8 12 24 6c6 2 8 6 8 12H14z" fill="#23b26d"/><path d="M12 56h60v8H12z" fill="#1b2440"/><path d="M2 30h8M0 42h10M4 54h5" stroke="#5b6b8e" stroke-width="4" stroke-linecap="round"/>',serve:'<path d="M54 10c10 2 14 6 16 16L48 48 32 32z" fill="#2f8be8"/><path d="M32 32 18 34l-8 12 16-2zM48 48l-2 14-12 8 2-16z" fill="#e2502e"/><path d="M26 48 10 70l22-16z" fill="#ffb52e"/><circle cx="52" cy="28" r="6" fill="#fff"/>'};
function offer(G){$('cards').innerHTML='';G.offer.forEach((k,i)=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg><b></b><span></span>`;b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;clearInput();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},350);pickAt=performance.now()}
let pickAt=0;function choose(k){if(performance.now()-pickAt<350&&!QS.has('test'))return;$('pick').hidden=true;clearInput();focus();G.choose(k)}
// the next opponents put on their clothes while the powers are on the screen
let dressed=-1;async function clothes(round){const n=round%FOES.length;if(dressed===n)return;dressed=n;await Promise.all([0,1].map(i=>men[2+i].st.set(FOES[n][i]).then(()=>number(men[2+i].st,[6,9][i])).catch(()=>{dressed=-1})))}

/* ---------- what the rules say happened ---------- */
const NAME={pass:'pass',dig:'dig',set:'set',free:'pass'};
function happened(e,G){const B=G.ball,p=e.p;switch(e.k){
  case'match':sound('long');clothes(G.round);say(G.team.n,G.team.d,2.1);screen(G);for(const q of men)soften(q);break;
  case'serving':if(G.pts[0]+G.pts[1])sound('whistle');break;
  case'serve':meet(p,'serve',G);if(p===G.me){if(e.green)pop(e.rocket?'Rocket Serve!':'Perfect serve',p.x,2.3,p.z,'#7dffae');if(hint==='serve')hint=''}break;
  case'jump':sound('jump');for(let i=0;i<4;i++)puff(p.x+J(.4),.08,p.z+J(.4),'#fff3dd',.3,.35,J(1.6),.3,J(1.6),.45);break;
  case'double':sound('jump');for(let i=0;i<9;i++)puff(p.x+J(.5),p.y,p.z+J(.5),'#cfeaff',.42,.45,J(2.4),-1.2,J(2.4),.7);break;
  case'land':sound('land');break;case'dive':sound('dive');for(let i=0;i<6;i++)puff(p.x+J(.5),.1,p.z+J(.5),'#fff3dd',.36,.5,J(2),.4,J(2),.4);break;
  case'touch':meet(p,e.dive?'dive':p.act==='set'?'set':'pass',G);if(p===G.me){if(hint===e.kind||hint==='pass')hint='';if(e.g==='perfect'){pop('Perfect '+NAME[e.kind],p.x,2.25,p.z,'#7dffae');sound('perfect')}else if(e.dive)pop('Great save!',p.x,1.5,p.z,'#8fdcff');else if(e.wild)pop('Too strong!',p.x,2,p.z,'#ffb0a0');else if(e.g==='good')pop('Good',p.x,2.25,p.z)}else if(e.wild&&p.team)pop('Knocked over!',p.x,2,p.z,'#ffd23a');if(e.wild){shake=.4;for(let i=0;i<8;i++)fling(stars,60,p.x,1,p.z,'#ffd23a',3,.12,.8)}break;
  case'spike':{meet(p,'spike',G,e.star);if(p===G.me){hint='';if(e.star)pop('Star Spike!',p.x,p.y+2.4,p.z,'#ffd23a');else if(e.g==='perfect')pop('Perfect spike',p.x,p.y+2.3,p.z,'#7dffae');if(e.g==='perfect'||e.star)slow=.13;teach('aim',4)}shake=Math.max(shake,e.star?.5:e.g==='perfect'?.28:.14);excite=Math.max(excite,.35);break}
  case'block':meet(p,'block',G);shake=Math.max(shake,.25);if(e.good)pop(p===G.me?'Blocked!':p.team?'Blocked':'Nice block!',p.x,p.y+2.3,p.z,p.team?'#ffb0a0':'#7dffae');excite=.5;break;
  case'net':sound('net');netHit=1;netX=B.x;netS=B.z>0?-1:1;break;case'bounce':sound('bounce',90);{const n=e.v>7?9:4;for(let i=0;i<n;i++)puff(e.x+J(.3),.08,e.z+J(.3),e.hot?'#ffb52e':'#fff3dd',.34,.45,J(3),.5,J(3),.5)}if(e.hot)shake=.5;break;case'wall':sound('bounce',90);break;
  case'mat':sound('mat');mat.position.set(e.x,0,e.z);matT=1.6;pop('Saved by the mat!',e.x,1.2,e.z,'#8fdcff');break;case'ready':sound('ready');pop('Star Spike ready!',G.me.x,2.5,G.me.z,'#ffd23a');break;
  case'point':{const us=e.team===0,w={ace:us?'Ace!':'Their ace',kill:e.mine?'Point!':us?'Nice spike!':'Their point',block:us?'Block!':'Blocked',out:us?'Out! Your point':'Out',net:us?'Into the net! Your point':'Into the net',in:us?'Your point!':'Their point'}[e.how];say(w,us?'+'+e.n:'',1.25);sound('whistle',300);sound(us?'good':'bad');if(us){sound('cheer');excite=1;if(e.mine||G.pts[0]>=4)for(let i=0;i<40;i++)fling(scraps,SC,J(9),6+Math.random()*2,J(5),CONFETTI[i%5],2,.13,2.4,0)}else excite=.3;screen(G);break}
  case'won':say('You win the match!','+'+e.n,2.2);sound('win');sound('big');excite=1;for(let i=0;i<110;i++)fling(scraps,SC,J(12),6+Math.random()*3,3+J(8),CONFETTI[i%5],2.5,.14,3,0);break;
  case'pick':clothes(G.round+1);offer(G);break;case'power':sound('power');break;case'lost':say('So close!','One rematch. Same team, 0 to 0',2.4);sound('bad');break;
  case'over':finish(G);break}}
function finish(G){sound('over');const n=G.score,s=G.stats,info=`${s.wins} match${s.wins===1?'':'es'} won, ${s.kills} spike${s.kills===1?'':'s'}, ${s.blocks} block${s.blocks===1?'':'s'}, ${s.aces} ace${s.aces===1?'':'s'}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;known=true;hint='';$('hint').hidden=true;$('banner').classList.remove('on');$('endwhy').textContent=`${G.team.n} won ${G.pts[1]} to ${G.pts[0]}`;try{localStorage.volleyTaught='1';if(!HOST&&better)localStorage.volleyBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},900);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},3000)}

/* ---------- controls ---------- */
const I={mx:0,mz:0,jump:false,hit:false,hold:false,aim:null},down=new Set(),MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},HITK=['KeyJ','KeyF','KeyE','Enter'];let paused=false,G=null,jumps=0,hits=0,holds=new Set(),stick=null,mouse=null,mouseT=-9e9;
function clearInput(){down.clear();holds.clear();jumps=hits=0;stick=null;$('stick').hidden=true;for(const b of['bhit','bjump'])$(b).classList.remove('on')}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MOVE[c]||c==='Space'||HITK.includes(c);
  if(!$('start').hidden||!$('end').hidden){const b=$('start').hidden?$('again'):$('go');if((c==='Enter'||c==='Space')&&!b.disabled&&!b.hidden){e.preventDefault();if(!e.repeat)b.click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&e.key&&G.offer[n])choose(G.offer[n]);else if(/Arrow(Left|Right|Up|Down)/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(mine)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}
  if(MOVE[c])down.add(c);if(c==='Space')jumps++;if(HITK.includes(c)){hits++;holds.add(c)}});
addEventListener('keyup',e=>{down.delete(e.code);holds.delete(e.code)});
addEventListener('blur',()=>{clearInput();if(G&&playing()&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&playing()&&!title)pause(true)});
const playing=()=>G.phase!=='over'&&G.phase!=='pick',view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};mouseT=performance.now()}else if(stick&&e.pointerId===stick.id){stick.x=e.clientX;stick.y=e.clientY}});
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(paused||title)return;if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};mouseT=performance.now();if(e.button===2){jumps++;return}if(e.button)return;hits++;holds.add('m');view.setPointerCapture(e.pointerId)}else{document.body.classList.add('touch');if(!stick){stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)}}});
for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(e.pointerType==='mouse')holds.delete('m');else if(stick&&stick.id===e.pointerId)stick=null});
for(const[id,f,g]of[['bhit',()=>{hits++;holds.add('t')},()=>holds.delete('t')],['bjump',()=>{jumps++},()=>{}]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||title)return;b.setPointerCapture(e.pointerId);b.classList.add('on');f()});for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>{b.classList.remove('on');g()});b.addEventListener('contextmenu',e=>e.preventDefault())}
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||!playing()||title))return;paused=on;$('paused').hidden=!on;clearInput();if(!on)focus()}
const ray=new THREE.Raycaster(),ground=new THREE.Plane(V(0,1,0),0),V2=new THREE.Vector2();
let input=()=>{let x=0,z=0;for(const c of down){x+=MOVE[c][0];z+=MOVE[c][1]}if(stick){const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=Math.hypot(dx,dy);if(d>8){const k=Math.min(1,d/42)/d;x=dx*k;z=dy*k}}I.mx=x;I.mz=z;I.aim=null;
  // the mouse aims while it is in use; a held key wins once the mouse has rested
  if(mouse&&performance.now()-mouseT<(x||z?2500:1e9)){V2.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2);ray.setFromCamera(V2,camera);const h=ray.ray.intersectPlane(ground,P3);if(h&&h.z<-.4)I.aim={x:clamp(h.x,-HW+.25,HW-.25),z:clamp(h.z,-HL+.3,-1.7)}}
  I.jump=jumps>0;I.hit=hits>0;I.hold=holds.size>0;jumps=hits=0;return I};

/* ---------- drawing one moment ---------- */
let title=true;const cam=V(),look=V(),spin=balls.map(()=>new THREE.Quaternion()),ax=V(),dq=new THREE.Quaternion();
/* The ball and the hands meet. The rules only know a height at which the ball is touched; here it is led to where the hands really are.
   A pass or a set can be seen coming: during the last moments the ball bends to the hands (near). A spike, a block or a dive is decided at once: then the
   ball needs a few frames to get to the hand while the arm swings (hit.T), and after it has been struck it catches up with its real way again (hit.o fades). */
const HB=V();let hit=null,hit_T=.075;const near={p:null,k:0,soon:false},shownBall=V(),LEAD={pass:.05,set:.05,dive:.05,spike:.075,block:.05,serve:0};
function coming(G,dt){const B=G.ball,p=G.taker,s=p&&p.team?-1:1;let k=0;near.soon=false;if(G.phase==='rally'&&B.live&&p&&!p.air&&!p.dive&&!p.down&&G.last!==p&&!hit?.wait&&B.vy<0){const n=G.side===p.team?G.touches:0,h=(n?SET:PASS)+.1;if(n<3){const v=-B.vy,d=B.y-h,T=d>0?(Math.sqrt(v*v+23*d)-v)/11.5:d/v,x=B.x+B.vx*T-p.x-p.vx*T,z=B.z+B.vz*T-p.z-p.vz*T+s*AHEAD;near.soon=T<.3&&T>-.15&&Math.hypot(x,z)<1.6;if(Math.hypot(x,z)<1.3&&T>-.12)k=clamp(1-T/.16)**3}}
  if(k&&near.p!==p){near.p=p;near.k=0}if(near.soon)near.p=p;near.k+=clamp(k-near.k,-dt/.12,dt/.09/Math.max(1,near.p?Math.hypot(B.x-near.p.x,B.y-1.2,B.z-near.p.z)/.6:1))}
const bone=(q,n,o)=>{const b=q.st.bones[n];b.updateWorldMatrix(true,false);return b.getWorldPosition(o)},H1=V(),H2=V(),H3=V();
function palm(q,kind,o,x){const f=Math.sin(q.yaw),c=Math.cos(q.yaw),big=q.i===0&&q.extra[0].visible?.1:0,go=(u,w)=>{o.y+=u+big;o.x+=f*w;o.z+=c*w;return o};
  if(kind==='spike'||kind==='serve'){bone(q,'RightHand',o);bone(q,'RightForeArm',H1);H1.subVectors(o,H1).normalize();o.addScaledVector(H1,.13);return go(.13,.15)}
  const l=bone(q,'LeftHand',H1),r=bone(q,'RightHand',H2);if(kind==='block'){o.copy(Math.abs(l.x-x)<Math.abs(r.x-x)?l:r);o.x+=clamp(x-o.x,-.12-big,.12+big);return go(.1,.21)}
  o.addVectors(l,r).multiplyScalar(.5);if(kind==='set'){const w=l.distanceTo(r)/2;return go(Math.sqrt(Math.max(.01,.0729-w*w))+.03,.11)}
  bone(q,'LeftForeArm',H3).add(bone(q,'RightForeArm',H1)).multiplyScalar(.5);o.lerp(H3,.2);return go(kind==='dive'?.22:.235,.03)}
function meet(p,kind,G,star){const n={p,kind,star,t:0,T:LEAD[kind]*(kind==='pass'||kind==='set'?near.p===p?1-near.k:1:1),from:shownBall.clone(),o:null,wait:true};if(n.T>.012)n.T=Math.max(n.T,Math.min(.11,palm(men[p.id],kind,HB,n.from.x).distanceTo(n.from)*.1));else n.T=0;if(hit&&hit.wait&&hit.T)hit.next=n;else hit=n;if(kind==='spike')hit_T=n.T}
// the moment itself: the sound and the sparks belong here, not a few frames before
function struck(h,o){const x=o.x,y=o.y,z=o.z;if(h.kind==='spike'){sound(h.star?'star':'spike');puff(x,y,z,h.star?'#ffb52e':'#ffffff',.9,.16,0,0,0,.8,1.5);for(let i=0;i<(h.star?14:5);i++)fling(stars,60,x,y,z,h.star?CONFETTI[i%3===0?2:i%5]:'#ffffff',h.star?4:2.4,h.star?.13:.07,.6,0)}else if(h.kind==='block'){sound('block');for(let i=0;i<5;i++)fling(stars,60,x,y,z,'#ffffff',2.4,.07,.5,0)}else if(h.kind==='serve')sound('serve');else{sound(h.kind==='set'?'set':'pass');puff(x,y,z,'#ffffff',.5,.18,0,0,0,.6,1.2)}}
function lead(G,dt,o){const B=G.ball;o.set(B.x,B.y,B.z);if(hit&&(!B.live||title))hit=null;
  if(hit){const h=hit,q=men[h.p.id];if(h.wait){if(h.T)h.t+=dt;palm(q,h.kind,HB,h.from.x);if(h.t<h.T-1e-4){o.lerpVectors(h.from,HB,h.t/h.T);return}h.wait=false;h.o=HB.sub(o).clone();h.at=0;h.len=h.kind==='pass'||h.kind==='dive'?.42:clamp(h.o.length()*.17,.12,.22);near.k=0;struck(h,P3.copy(o).add(h.o));o.add(h.o);if(h.next){h.next.from.copy(o);hit=h.next}return}
    h.t+=dt;h.at+=dt;const k=1-ease(h.at/h.len);if(k<=0)hit=null;else o.addScaledVector(h.o,k);return}
  if(near.k>0&&near.p)o.lerp(palm(men[near.p.id],(G.side===near.p.team?G.touches:0)?'set':'pass',HB),near.k)}
// nobody gets a ball through the head: its way bends a little to the side on which it already is, before it gets there
const bent=V(),bend=V();function aside(G,dt,o){const B=G.ball,v=Math.hypot(B.vx,B.vy,B.vz)||1;bend.set(0,0,0);H3.set(B.vx/v,B.vy/v,B.vz/v);if(v>1)for(const q of men){const p=G.players[q.i];const his=hit&&hit.p===p,w=his?0:near.p===p?1-near.k:1;if(!w)continue;
    bone(q,'Head',H1).y+=.2;H2.subVectors(o,H1);const along=H2.dot(H3),d=H2.addScaledVector(H3,-along).length(),R=.5;if(d<R&&d>1e-3)bend.addScaledVector(H2,w*(R/d-1)*ease(1.25*(1-Math.abs(along)/Math.max(.65,v*.085))))}
  bent.lerp(hit&&hit.wait?bend.set(0,0,0):bend,1-Math.exp(-dt*50));if(!(hit&&hit.wait)){o.add(bent);if(!near.k)for(const q of men){if(hit&&hit.p.id===q.i)continue;bone(q,'Head',H1).y+=.2;const d=H2.subVectors(o,H1).length();if(d<.38&&d>1e-3)o.addScaledVector(H2,.38/d-1)}}      // a head that comes at the ball itself, as in a dive that is too late
  // whoever passes or dives has it come around the head to the arms, and leave the same way
  if(hit&&(hit.kind==='pass'||hit.kind==='dive')){const q=men[hit.p.id],fx=Math.sin(q.yaw),fz=Math.cos(q.yaw);bone(q,'Head',H1).y+=.2;H2.subVectors(o,H1);const f=H2.x*fx+H2.z*fz,l=H2.x*fz-H2.z*fx,n=.194-H2.y*H2.y-l*l;if(n>0){const w=clamp(Math.sqrt(n)-f,0,.45)*ease(n/.12)*(hit.wait?1:1-ease((hit.at-.08)/.12));o.x+=fx*w;o.z+=fz*w}}}
function drawBall(G,dt,t){const B=G.ball,L=[B,...B.fakes];balls.forEach((o,i)=>{const b=L[i];o.visible=!!b;if(!b)return;o.position.set(b.x,b.y,b.z);const v=Math.hypot(b.vx,b.vz);if(v>.05&&!B.held){ax.set(b.vz/v,0,-b.vx/v);dq.setFromAxisAngle(ax,Math.min(v,14)*(b.y<=BR+.02?1/BR:1.1)*dt);spin[i].premultiply(dq)}o.quaternion.copy(spin[i])});
  // while serving, the ball lies in the left hand, goes up from there and comes down onto the right one
  if(B.held&&men[B.held.id]){const q=men[B.held.id],p=B.held,s=p.team?1:-1,T=G.serve.toss>0?1-G.serve.toss/TOSS:0;bone(q,'LeftHand',P3);P3.y+=BR+.05;P3.z+=s*.1;if(T>.2){const k=(T-.2)/.8;if(!q.lob)q.lob=P3.clone();H3.set(p.x+.1*s,1.84*p.tall,p.z+s*.27);if(k>.55)H3.lerp(palm(q,'serve',HB),ease((k-.55)/.35));P3.lerpVectors(q.lob,H3,k);P3.y+=4*k*(1-k)*.5}else q.lob=null;balls[0].position.copy(P3);hit=null;near.k=0}
  else{lead(G,dt,balls[0].position);if(B.live&&!title)aside(G,dt,balls[0].position);const o=balls[0].position;B.fakes.forEach((f,i)=>balls[i+1].position.add(P3.set(o.x-B.x,o.y-B.y,o.z-B.z)))}
  shownBall.copy(balls[0].position);const at=shownBall;
  const fast=B.live&&(B.kind==='spike'||B.kind==='serve'||B.hot);if(dt>0){if(fast){trail.unshift([at.x,at.y,at.z]);if(trail.length>TR)trail.pop()}else trail.splice(-2)}
  col.set(B.hot?'#ffb52e':'#ffffff');for(let i=0;i<TR;i++){const q=trail[Math.min(i,trail.length-1)]||[0,-9,0],f=trail.length?1-i/trail.length:0,w=BR*.85*f;trP.set([q[0]-w*.7,q[1]+w*.7,q[2],q[0]+w*.7,q[1]-w*.7,q[2]],i*6);const a=i<trail.length?f*f*(B.hot?.85:.42):0;trC.set([col.r,col.g,col.b,a,col.r,col.g,col.b,a],i*8)}trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true;
  if(B.hot&&B.live&&dt>0){puff(at.x+J(.15),at.y+J(.15),at.z+J(.15),Math.random()<.5?'#ff8a1f':'#ffd23a',.5,.35,J(1),.6,J(1),.75,.3);if(Math.random()<.5)fling(stars,60,at.x,at.y,at.z,'#ffd23a',1.4,.08,.5,0)}
  // marks: where it comes down, where you should stand, and where you aim
  const L0=G.phase==='rally'&&!title?G.landing():null,c=G.cue;spots.forEach((o,i)=>{const b=L[i],l=L0&&b?(i?G.landing(b):L0):null;o.visible=!!l&&Math.abs(l.x)<9;if(!l)return;const yours=c&&!i;o.position.set(yours?c.x:l.x,.02+i*.001,yours?c.z:l.z);o.rotation.y=t*.8;o.scale.setScalar(yours?1.45:1.05);o.material.color.copy(yours?c.out?OUT:YOURS:l.z<0?FAR:THEIRS);o.material.opacity=yours?1:.6});
  ringQ.visible=!!c&&!c.out&&!title;if(ringQ.visible){const w=clamp(c.t/.9,0,1),go=c.t<.12;ringQ.position.set(c.x,.03,c.z);ringQ.scale.setScalar(1.35+w*2.6);ringQ.material.color.copy(go?GO:YOURS);ringQ.material.opacity=go?1:.35+.6*(1-w);if(go)spots[0].material.color.copy(GO)}
  const srv=G.phase==='serve'&&G.serve.by===G.me,mine=c&&(c.k==='jump'||c.k==='over')||G.me.air&&!G.me.hitUp&&G.side===0;aimQ.visible=!title&&(srv||mine);if(aimQ.visible){const a=I.aim,m=G.me,x=a?a.x:clamp(m.aimX||0,-1,1)*(srv?3.3:3.5),z=srv?-5.8:a?a.z:-(m.aimZ<-.3?6.9:m.aimZ>.3?2.6:5.3);const f=aimQ.userData.on?1-Math.exp(-dt*18):1;aimQ.userData.on=true;aimQ.position.x+=(x-aimQ.position.x)*f;aimQ.position.z+=(z-aimQ.position.z)*f;aimQ.rotation.y=-t}else aimQ.userData.on=false;aimQ.material.color.copy(YOURS);
  matT=Math.max(0,matT-dt);mat.visible=matT>0;if(matT>0){const k=matT>1.4?(1.6-matT)*5:Math.min(1,matT*4);mat.scale.set(k,matT>1.25?.55+.45*Math.abs(Math.cos((1.6-matT)*18)):1,k)}}
function shot(G,dt,t){const asp=camera.aspect,fov=asp<.8?58:asp<1.2?50:42,T=Math.tan(fov*PI/360),d=Math.max(13.6,(HW+(asp<.8?.95:1.4))/(T*asp)+3),b=G.ball,mz=Math.max(0,G.me.z-3.4),fx=clamp(b.live?mix(G.me.x,b.x,.35):G.me.x,-5,5)*(asp<1?.3:.22),up=clamp((b.y-3.4)*.16,0,.7);
  let px=fx*1.2,py=d*.47,pz=d*.93-.6+mz*.72,lx=fx,ly=1+up,lz=-.9+mz*.45;if(title){const w=asp<1?1.65:1;px=1.2;py=1.9;pz=4+4.6*w;lx=0;ly=asp<1?1.2:.95;lz=0}
  const k=dt?1-Math.exp(-dt*4):1;if(cam.lengthSq()===0||title){cam.set(px,py,pz);look.set(lx,ly,lz)}else{cam.lerp(P3.set(px,py,pz),k);look.lerp(P3.set(lx,ly,lz),k)}shake=Math.max(0,shake-dt*1.7);const s=CALM?0:shake*shake*.5;camera.position.set(cam.x+J(s),cam.y+J(s),cam.z);camera.fov=fov;camera.lookAt(look.x+J(s),look.y+J(s),look.z);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
function draw(G,dt,t){signs.visible=!title;uTime.value=t;excite+=(.1-excite)*(1-Math.exp(-dt*.9));uExcite.value=G.phase==='won'?1:excite;coming(G,dt);men.forEach((q,i)=>drawMan(q,G.players[i],G,dt,t));if(G.powers.has('skates')&&!title&&dt>0){const m=G.me;if(Math.hypot(m.vx,m.vz)>4.5&&!m.air&&Math.random()<.5)puff(m.x,.12,m.z,'#7dffae',.4,.35,0,.3,0,.5)}
  shot(G,dt,t);drawBall(G,dt,t);moveNet(dt,t);bits(dt);R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the students are missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false;
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places. The buttons are asked about only when a step is due, so no press gets lost
const from=new Map(),real=[],things=()=>[G.ball,...G.players],Q=['x','y','z'];
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){slow=Math.max(0,slow-dt);const pts=G.pts[0]+G.pts[1],k=slow>0?.22:!known&&!G.round&&pts<4?.8:1;left=Math.min(left+dt*k,.1);let first=true;while(left>=1/60-1e-6){for(const o of things())from.set(o,[o.x,o.y,o.z,o.id]);const i=first?input():{...I,jump:false,hit:false};first=false;G.step(1/60,i);left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G)}
  const k=clamp(left*60),l=[];if(!title&&!hold&&!paused)for(const o of things()){const f=from.get(o);if(!f||o===G.ball&&o.held||Math.hypot(o.x-f[0],o.y-f[1],o.z-f[2])>.8)continue;l.push([o,o.x,o.y,o.z]);Q.forEach((q,i)=>o[q]=mix(f[i],o[q],k))}
  draw(G,paused?0:dt,clock);if(!title)hud(G,paused?0:dt);for(const[o,x,y,z]of l){o.x=x;o.y=y;o.z=z}}
function frame(n){requestAnimationFrame(frame);if(hold||!G||men.length<4)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){scraps.length=puffs.length=stars.length=trail.length=0;left=0;slow=0;shake=0;hint='';matT=0;netHit=0;hit=null;near.k=0;bent.set(0,0,0);cam.set(0,0,0);from.clear();for(const p of pops){p.l=0;p.e.style.opacity=0}for(const q of men)Object.assign(q,{fresh:true,feet:null,grip:null,lie:0,back:0,mood:0,air:0});for(const k in shown)delete shown[k]}
function begin(){try{best=HOST?HOST.best||0:+localStorage.volleyBest||0;known=best>0||localStorage.volleyTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=true;document.body.classList.add('live');wipe();seenHints=new Set();G=newGame(Math.random,{teach:!known});beaten=false;beat=0;$('banner').classList.remove('on');banner=0;G.start();clearInput();paused=false;$('paused').hidden=true;focus();was=performance.now()}
// the picture behind the title: the two teammates in front of the net
function pose(){const g=newGame(()=>.4);g.start();g.events.length=0;Object.assign(g.players[0],{x:-1.15,z:3.4});Object.assign(g.players[1],{x:1.25,z:3});Object.assign(g.players[2],{x:-2.4,z:-3.4});Object.assign(g.players[3],{x:2.5,z:-3.8});g.phase='rally';g.ball.held=null;g.ball.live=true;Object.assign(g.ball,{x:.05,y:2.05,z:2.6});return g}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK,MATE,...FOES[0]]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.15);let n=0;dressed=0;await Promise.all([HOST&&HOST.look||LOOK,MATE,FOES[0][0],FOES[0][1]].map((l,i)=>man(l,i).then(()=>bar(.2+.17*++n))));G=pose();screen(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    const hid=[mat,...spots,ringQ,aimQ,...feet,...men[0].extra,...balls];hid.forEach(o=>o.visible=true);fling(scraps,SC,0,-9,0,'#fff',1,.1,1);fling(stars,60,0,-9,0,'#fff',1,.1,1);puff(0,-9,0,'#fff',1,1);bits(.001);await programs(R,scene,camera);R.render(scene,camera);hid.forEach(o=>o.visible=false);scraps.length=stars.length=puffs.length=0;bar(1);draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/volley: stop the clock and step it by hand
if(QS.has('test'))window.VOLLEY={get G(){return G},set G(g){wipe();G=g},THREE,begin,advance,I,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,men,clothes,choose,balls,get hit(){return hit},near,known:v=>{known=v},hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier},pace,cam};
