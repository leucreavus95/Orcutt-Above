/* What the schoolyard games share (Home Run Recess and the games after it): the picture, the students' moves, sound, the screen on top, controls and the clock.
   Each game has its own rules file and its own picture file, and calls play({...}) at the end. Metres; one step of the rules is 1/60 s. The page brings #view, #start, #go, #load and #bar; the rest of the screen is made here. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260819';
import {early,programs,breath,fetchLooks,lighter as unshaded,nextStep} from './arcade-fast.js?v=202612260819';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260819';
import * as K from './rumble-pose.js?v=202612260819';
export {THREE,K};
export const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
if(HOST)void HOST.name;   // tells the site that the page has arrived
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),J=n=>(Math.random()-.5)*n;
export const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const SIZE=1.72,FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';
export const touchy=()=>document.body.classList.contains('touch');

/* ---------- the screen on top ---------- */
document.body.insertAdjacentHTML('beforeend',`<div class="hud" id="left"><div id="points">0</div><div id="round"></div><div id="lives" role="img"></div><div id="pows"></div></div><div class="hud" id="board"></div>
<div id="tools"><button id="mute" aria-label="Turn sound off"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="w" d="M15 8a5 5 0 0 1 0 8M17.5 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/><path class="x" d="m15 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.4"/></svg></button><button id="pausebtn" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>
<div id="stick" hidden><i></i></div><div id="btns"></div><div id="banner" aria-live="polite"></div><div id="hint" hidden></div>
<div class="over" id="pick" hidden><h2>Pick a power</h2><div id="cards"></div></div>
<div class="over" id="paused" hidden><h2>Paused</h2><button class="btn" id="resume">Keep playing</button></div>
<div class="over" id="end" hidden><h2 id="endwhy">Good game!</h2><h1 id="endscore"></h1><p id="endinfo"></p><button class="btn" id="again" hidden>Play again</button></div>`);

/* ---------- the picture ---------- */
export const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
export const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1.6,.4,400);
export const hemi=new THREE.HemisphereLight('#ffffff','#b9a06a',1.75),sun=new THREE.DirectionalLight('#fff3dc',2.2);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;scene.add(hemi,sun,sun.target);
// where the shadows are sharp: around x,z, r metres to each side
export function sunAt(x,z,r,dir=[-5,14,7]){const l=Math.hypot(...dir),d=r*2+14;sun.position.set(x+dir[0]/l*d,dir[1]/l*d,z+dir[2]/l*d);sun.target.position.set(x,0,z);const c=sun.shadow.camera;if(c.right!==r){Object.assign(c,{left:-r,right:r,top:r,bottom:-r,near:2,far:d+r*2});c.updateProjectionMatrix()}sun.target.updateMatrixWorld()}
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
export function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
export const join=ps=>mergeGeometries(ps.flat(5)),ballG=new THREE.SphereGeometry(1,18,14),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
export const box=(c,x,y,z,w,h,d,ry=0)=>part(cube,c,[x,y,z],[0,ry,0],[w,h,d]);
export function bar(c,a,b,r=.03,n=10,r2=r){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r2,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
export function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});g.translate(0,0,-d/2+b);return g}
export const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o}),solid=paint(),shiny=paint({roughness:.35});
export const mesh=(g,mat=solid,cast=true,at=scene)=>{const o=new THREE.Mesh(Array.isArray(g)?join(g):g,mat);o.castShadow=cast;o.receiveShadow=true;at.add(o);return o};
export const sign=(t,w,h,bg,fg,at,ry=0,px=128)=>{const T=texture(canvas(Math.round(w*px),Math.round(h*px),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font=`${Math.round(H*.62)}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H*.53,W*.92)})),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:T,roughness:.85}));o.position.set(...at);o.rotation.y=ry;o.receiveShadow=true;scene.add(o);return o};

/* ---------- marks on the ground ---------- */
const markT=f=>texture(canvas(256,256,x=>{x.translate(128,128);f(x)})),arc=(x,r0,r1,a,b)=>{x.beginPath();x.arc(0,0,r1,a,b);x.arc(0,0,r0,b,a,true);x.closePath();x.fill()};
const MARKS={disc:x=>{const g=x.createRadialGradient(0,0,60,0,0,124);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.8,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,124,0,TAU);x.fill()},soft:x=>{const g=x.createRadialGradient(0,0,20,0,0,124);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-128,-128,256,256)},
  ring:x=>{x.fillStyle='#fff';arc(x,104,124,0,TAU)},spot:x=>{x.fillStyle='rgba(255,255,255,.32)';x.beginPath();x.arc(0,0,120,0,TAU);x.fill();x.fillStyle='#fff';arc(x,102,122,0,TAU)},aim:x=>{x.fillStyle='#fff';for(let i=0;i<4;i++){arc(x,92,114,.3,TAU/4-.3);x.rotate(PI/2)}},arrow:x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,-112);x.lineTo(70,10);x.lineTo(28,10);x.lineTo(28,110);x.lineTo(-28,110);x.lineTo(-28,10);x.lineTo(-70,10);x.closePath();x.fill()}},markTs={};
export function mark(kind,size=1,color='#ffffff',order=3){const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:markTs[kind]??=markT(MARKS[kind]),color,transparent:true,depthWrite:false,toneMapped:false}));q.scale.setScalar(size);q.position.y=.02;q.renderOrder=order;q.visible=false;scene.add(q);return q}

/* ---------- a soft ribbon behind a ball ---------- */
const dirV=V(),eye=V(),side=V();
export function trail(n=18,w=.1){const g=new THREE.BufferGeometry(),P=new Float32Array(n*6),C=new Float32Array(n*8),ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,4));const t=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));t.frustumCulled=false;t.renderOrder=4;t.visible=false;scene.add(t);const W=[],c=new THREE.Color();
  return{o:t,clear(){W.length=0;t.visible=false},add(x,y,z){W.unshift([x,y,z]);if(W.length>n)W.pop()},fade(k=2){W.splice(Math.max(0,W.length-k))},draw(color,strong=.6){t.visible=W.length>1;if(!t.visible)return;c.set(color);for(let i=0;i<n;i++){const q=W[Math.min(i,W.length-1)],b=W[Math.min(i+1,W.length-1)],a=W[Math.max(0,Math.min(i,W.length-1)-1)];dirV.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);eye.set(camera.position.x-q[0],camera.position.y-q[1],camera.position.z-q[2]);side.crossVectors(dirV,eye);if(side.lengthSq()<1e-8)side.set(1,0,0);side.normalize();const f=1-i/(W.length-1),r=w*Math.max(0,f),l=i<W.length?f*f*strong:0;P.set([q[0]+side.x*r,q[1]+side.y*r,q[2]+side.z*r,q[0]-side.x*r,q[1]-side.y*r,q[2]-side.z*r],i*6);C.set([c.r,c.g,c.b,l,c.r,c.g,c.b,l],i*8)}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}

/* ---------- bits that fly ---------- */
const PUFFS=200,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));\n#include <colorspace_fragment>\n}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=6;scene.add(puffP);
export const puff=(x,y,z,c,size,l,vx=0,vy=0,vz=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz,c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const SC=170,scraps=[],scrapM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),SC),starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.45:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}).translate(0,0,-.15)})(),starM=new THREE.InstancedMesh(starG,new THREE.MeshLambertMaterial({color:'#fff'}),70),stars=[];
for(const q of[scrapM,starM]){q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,col.set('#fff'));scene.add(q)}
export const CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V();
const fling=(l,max,x,y,z,c,v,size,life,up=1)=>{if(l.length<max)l.push({x,y,z,vx:J(v*2),vy:up+Math.random()*v,vz:J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.7),l:life,r:Math.random()*6,w:J(14)})};
export const confetti=(x,y,z,n=90,wide=8)=>{for(let i=0;i<n;i++)fling(scraps,SC,x+J(wide),y+Math.random()*3,z+J(wide),CONFETTI[i%5],2.5,.14,3,0)},burst=(x,y,z,c,n,v=3,size=.1)=>{for(let i=0;i<n;i++)fling(stars,70,x,y,z,c[i%c.length],v,size,.7,0)},dust=(x,z,n=6,c='#e9dcc0',s=.4)=>{for(let i=0;i<n;i++)puff(x+J(.5),.1,z+J(.5),c,s,.45,J(2),.5,J(2),.45)};
function bits(dt){for(const[l,q,g,f]of[[scraps,scrapM,7,1.4],[stars,starM,9,1]]){let n=0;for(let i=l.length;i--;){const s=l[i];s.l-=dt;if(s.l<=0){l.splice(i,1);continue}s.vy-=g*dt;if(l===scraps)s.vy=Math.max(s.vy,-2.6);s.vx*=1-dt*1.3;s.vz*=1-dt*1.3;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<.03){s.y=.03;s.vy=0;s.w=0}s.r+=s.w*dt;const k=Math.min(1,s.l*4)*s.k;q.setMatrixAt(n,M4.compose(P3.set(s.x,s.y,s.z),QT.setFromEuler(EU.set(s.r,s.r*1.3,s.r*.7)),S3.set(k,k*f,k)));q.setColorAt(n++,s.c)}q.count=n;q.visible=n>0;if(n){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}}
  let n=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],n*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],n*4);pS[n++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,n);puffP.visible=n>0;if(n)for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true}

/* ---------- the students ---------- */
export const kid=(skin,hair,hairc,face,nose,top,bottom,shoes,more={})=>({skin,hair,hairc,eyes:face,eyec:'#5a3a22',brows:face,nose,mouth:'B',hat:null,eyewear:null,extra:null,top,bottom,shoes,...more}),wear=(m,main,trim='#ffffff',c={})=>({m,c:{main,trim,...c}}),run=(c,k='runners')=>wear(k,c,'#ffffff',{sole:'#ffffff',lace:'#ffffff'});
// a student with no saved look (the demo), and classmates
export const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
export const MATES=[
  kid('#e3b08a','U','#8a3f1e','C','B',wear('jersey','#e2691e','#ffffff',{seam:'#a34610'}),wear('shorts','#22314f'),run('#ffffff'),{eyec:'#4a7fb8'}),
  kid('#8a5a3a','H','#1f1814','C','E',wear('tee','#1f9d6b'),wear('joggers','#27304f'),run('#1f9d6b','sneakers')),
  kid('#c98d62','W','#2a1c14','A','B',wear('hoodie','#7a4fe0','#ffffff'),wear('leggings','#2a2138'),run('#ffd23a')),
  kid('#f0c9a4','T','#c98a3a','B','A',wear('polo','#0e9aa7','#ffffff',{seam:'#0a6f78'}),wear('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff','sneakers'),{eyewear:wear('round','#22242c')}),
  kid('#6d4327','P','#17110e','D','D',wear('tank','#c2408f'),wear('shorts','#2a2138'),run('#c2408f','hightops'))];
export const SIDES=['Left','Right'];
export const men=[];
export async function man(look,i=men.length){const st=await makeStudent();await st.set(look,breath);const at=new THREE.Group(),tip=new THREE.Group();at.add(tip);st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;tip.position.y=.43*SIZE;tip.add(st.root);scene.add(at);const q={i,st,at,tip,P:K.newPose(),A:K.newPose(),B:K.newPose(),fresh:true,yaw:0,ph:i*.23,run:0,sf:0,sl:0,feet:null,grip:null,fw:0,first:null,turning:false,air:0,s:{}};men[i]=q;return q}
export const soften=q=>{q.fresh=true;q.feet=q.grip=q.first=q.land=null;q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*SIZE,0);q.air=0;q.s={}};
// a number of the student that follows its goal smoothly: near(q,'name',goal,how fast,dt)
export const near=(q,k,v,r,dt)=>q.s[k]=q.fresh||q.s[k]===undefined?v:q.s[k]+(v-q.s[k])*(1-Math.exp(-dt*r));
const knots=(q,k,v,r,dt)=>q[k]+=(v-q[k])*(1-Math.exp(-dt*r));
/* Standing still, a foot stays exactly where it is on the ground while the body settles or turns above it. When it ends up too far from where it belongs, it is lifted and set down there, one foot at a time. */
function plant(q,P,p,tall,dt,off){const sp=Math.hypot(q.sf,q.sl),c=Math.cos(q.yaw),s=Math.sin(q.yaw),out=o=>({...o,x:p.x+(o.x*c+o.z*s)*tall,z:p.z+(o.z*c-o.x*s)*tall,yaw:o.yaw+q.yaw}),into=o=>{const x=(o.x-p.x)/tall,z=(o.z-p.z)/tall;return{...o,x:x*c-z*s,z:x*s+z*c,yaw:o.yaw-q.yaw}},nr=(o,k,to)=>o[k]+=(to-o[k])*(1-Math.exp(-22*dt));
  const on=!off&&sp<(q.feet?.65:.45);if(!on){if(q.feet&&(q.fw=(off?0:q.fw-dt/.1))<=0)q.feet=null;if(!q.feet)return}else{if(!q.feet){q.feet={};for(const k of SIDES)q.feet[k]={...out(K.footOf(P,k)),...(q.grip?{x:q.grip[k].x,z:q.grip[k].z}:{})}}else if(q.fw<.99)for(const k of SIDES){const a=out(K.footOf(P,k)),f=q.feet[k];for(const n of['x','y','z','pitch','toe'])f[n]=mix(a[n],f[n],q.fw);f.yaw=a.yaw+wrap(f.yaw-a.yaw)*q.fw;f.s=undefined}q.fw=1}
  const F=q.feet,goal={},gap={},ST=q.stand||K.STAND;for(const k of SIDES){const g=ST[k];goal[k]=out({y:.068,pitch:0,toe:0,...g,x:g.x*1.18});goal[k].x+=p.vx*.05;goal[k].z+=p.vz*.05;gap[k]=Math.hypot(goal[k].x-F[k].x,goal[k].z-F[k].z)/tall}
  if(on)for(const k of[...SIDES].sort((a,b)=>F[b].y-F[a].y||gap[b]-gap[a])){const f=F[k],o=F[k==='Left'?'Right':'Left'],far=gap[k];if(far>.6){Object.assign(f,goal[k]);f.s=undefined;continue}
    if(f.s===undefined&&(far>.05||f.y>.1||Math.abs(wrap(goal[k].yaw-f.yaw))>.5)&&(o.s===undefined||far>.34)){f.s=0;f.a={...f};f.up=.025+.16*Math.min(far,.25)}
    if(f.s!==undefined){f.s=Math.min(1,f.s+dt/.17);const e=ease(f.s),a=f.a,g=goal[k];f.x=mix(a.x,g.x,e);f.z=mix(a.z,g.z,e);f.y=mix(a.y,.068,e)+f.up*Math.sin(PI*f.s);f.yaw=a.yaw+wrap(g.yaw-a.yaw)*e;f.pitch=mix(a.pitch,0,e)+.3*Math.sin(PI*f.s)*(1-f.s);f.toe=mix(a.toe,0,e);if(f.s>=1)f.s=undefined}else{nr(f,'y',.068);nr(f,'pitch',0);nr(f,'toe',0)}}
  for(const k of SIDES){const w=q.fw,a=K.footOf(P,k),b=into(F[k]),m=n=>mix(a[n],b[n],w);K.setFoot(P,k,{x:m('x'),y:m('y'),z:m('z'),yaw:a.yaw+wrap(b.yaw-a.yaw)*w,pitch:m('pitch'),toe:m('toe')})}}
/* On the move, a foot that is down keeps its place too, while the body turns, speeds up or changes from side steps to running. What it is off by fades while that foot is in the air. */
function grip(q,P,p,tall,dt,off){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);if(off){q.grip=null;return}const G=q.grip||{};if(q.feet&&q.fw>.98){for(const k of SIDES)G[k]={x:q.feet[k].x,z:q.feet[k].z,ox:0,oz:0};q.grip=G;return}for(const k of SIDES){const a=K.footOf(P,k),x=p.x+(a.x*c+a.z*s)*tall,z=p.z+(a.z*c-a.x*s)*tall,g=G[k]||(G[k]={x,z,ox:0,oz:0});
    if(a.y<.09){g.ox=g.x-x;g.oz=g.z-z;const d=Math.hypot(g.ox,g.oz),m=.17*tall;if(d>m){g.ox*=m/d;g.oz*=m/d}}else{const e=Math.exp(-dt*16);g.ox*=e;g.oz*=e}
    g.x=x+g.ox;g.z=z+g.oz;if(Math.abs(g.ox)+Math.abs(g.oz)>.002){const X=(g.x-p.x)/tall,Z=(g.z-p.z)/tall;K.setFoot(P,k,{...a,x:X*c-Z*s,z:X*s+Z*c})}}q.grip=G}
/* Legs, turning and place of a student this moment. p: {x,y,z,vx,vz,tall}. o.face: where the body looks (radians, 0 = +z) when it is not running; o.run: may turn into the way it goes; o.lock: turn fast and exactly;
   o.jump: 0 to 1 through a jump, o.leap: how much of a running jump. Afterwards the game changes the upper body and calls pose(q). */
export function legs(q,p,dt,t,o={}){const tl=p.tall||1,tall=tl*SIZE;q.at.visible=true;q.at.scale.setScalar(tl);q.at.position.set(p.x,p.y||0,p.z);
  if(q.melting&&!q.first){q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*SIZE,0)}
  if(q.first){melt(q,.18);if(q.fs<1.25)q.land=null;q.first=null;q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*SIZE,0);if(q.land&&!q.fresh){const c=Math.cos(q.yaw),n=Math.sin(q.yaw);q.feet={};q.fw=1;for(const k of SIDES){const f=q.land[k];q.feet[k]={x:p.x+(f.x*c+f.z*n)*tall,y:.068,z:p.z+(f.z*c-f.x*n)*tall,yaw:f.yaw+q.yaw,pitch:0,toe:0}}}q.land=null}
  const sp=Math.hypot(p.vx,p.vz),fast=o.run!==false&&sp>(q.run>.5?1.1:1.8);let want=fast?Math.atan2(p.vx,p.vz):o.face??q.yaw;const off=wrap(want-q.yaw);if(sp<.4&&!q.fresh&&!o.lock){if(Math.abs(off)>.6)q.turning=true;else if(Math.abs(off)<.06)q.turning=false;if(!q.turning)want=q.yaw}else q.turning=false;
  const rate=o.lock?20:13;q.yaw=q.fresh?want:wrap(q.yaw+clamp(wrap(want-q.yaw)*(1-Math.exp(-dt*(o.lock?26:16))),-dt*rate,dt*rate));q.at.rotation.y=q.yaw;
  const sc=1/tall,c=Math.cos(q.yaw),n=Math.sin(q.yaw),vf=(p.vx*n+p.vz*c)*sc,vl=(p.vx*c-p.vz*n)*sc,v=Math.hypot(vf,vl),P=q.P,off_=o.jump!==undefined;knots(q,'run',vf>.6&&Math.abs(vl)<vf*1.1?1:0,q.fresh?999:13,dt);
  q.ph+=dt*mix(Math.min(4.2,v/K.stepLen(v)),K.gait(Math.max(v,.05)).f,q.run);K.step(P,q.ph,vl,vf);if(q.run>.01)K.blend(P,K.run(q.A,{v,ph:q.ph,t,turn:o.turn||0,push:o.push||0}),q.run);
  knots(q,'sf',vf,18,dt);knots(q,'sl',vl,18,dt);plant(q,P,p,tall,dt,off_);grip(q,P,p,tall,dt,off_);q.air=q.fresh?+off_:clamp(q.air+(off_?dt/.07:-dt/.12));if(off_)q.jp=o.jump;if(q.air>0)K.blend(P,K.jump(q.A,q.jp??1,o.leap||0),ease(q.air));return P}
// the arms, chest and head of a pose made with K.build's settings, mixed in by w. low: the legs too
const L0={u:[0,-1,0],f:[0,-1,0]};
export function upper(q,o,w=1,low=false){if(w<=.001)return;const A=o.q?o:K.build(q.B,{legL:L0,legR:L0,...o});const hip=low?null:q.P.hip.clone();if(low)K.blend(q.P,A,w);else{K.blendPart(q.P,A,w,false);q.P.hip.copy(hip)}}
export const mixPose=(a,b,t)=>{const o={};for(const k in a){const x=a[k],y=b[k]??x;o[k]=typeof x==='number'?mix(x,y,t):Array.isArray(x)?x.map((v,i)=>mix(v,y[i],t)):{u:x.u.map((v,i)=>mix(v,y.u[i],t)),f:x.f.map((v,i)=>mix(v,y.f[i],t))}}return o};
// keys: [[time,pose],...] in order; the pose at time t, soft between two keys
export function through(L,t){let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,A]=L[i],[b,B]=L[i+1];return mixPose(A,B,ease((t-a)/(b-a)))}
// a student whose pose changes at once (hit while lying, falling while getting up) melts from the old pose into the new one
const twin=(q,P)=>{q.hip.copy(P.hip);for(const b in P.q)q.q[b].copy(P.q[b])};
export function melt(q,d=.22){if(q.fresh||!q.last)return;q.old??={P:K.newPose(),t:new THREE.Quaternion(),p:V()};twin(q.old.P,q.last.P);q.old.t.copy(q.last.t);q.old.p.copy(q.last.p);q.old.at=clock;q.old.d=d;q.melting=true}
const melted=q=>{const w=q.fresh?0:1-ease((clock-q.old.at+1/60)/q.old.d);if(w<=0)q.melting=false;else{K.blend(q.P,q.old.P,w);q.tip.quaternion.slerp(q.old.t,w);q.tip.position.lerp(q.old.p,w)}};
export const pose=q=>{q.last??={P:K.newPose(),t:new THREE.Quaternion(),p:V()};if(q.melting)melted(q);if(!q.fresh&&SIDES.some(k=>{const f=K.footOf(q.P,k),l=K.footOf(q.last.P,k);return Math.hypot(f.x-l.x,f.y-l.y,f.z-l.z)>.17})){melt(q,.12);melted(q)}twin(q.last.P,q.P);q.last.t.copy(q.tip.quaternion);q.last.p.copy(q.tip.position);K.put(q.P,q.st.bones);q.fresh=false};
/* The hands go exactly to a place in the world (or as near as the arms reach). to: {Left:Vector3,Right:Vector3}; w: how much. The elbows stay low and outside. Call it instead of pose(q). o.grip: which way the thing they hold points, so that it runs through the fists. Returns how far each hand stays away, in metres */
const LU=.1115,LF=.0975,FIST=.04,LH=LF+FIST,FISTS={Left:V(.0192,-.0351,0),Right:V(-.0192,-.0351,0)},sh=V(),to=V(),el=V(),pole=V(),wr=V(),tw=V(),ax_=V(),mt=new THREE.Matrix4(),qt=new THREE.Quaternion();
export function hands(q,goal,w=1,o={}){K.put(q.P,q.st.bones);q.at.updateMatrixWorld(true);const far={},arm={armL:{u:[.4,-1,0],f:[.2,-1,.3]},armR:{u:[-.4,-1,0],f:[-.2,-1,.3]}};
  for(const s of SIDES){if(!goal[s])continue;const n=s==='Left'?1:-1;q.st.bones[s+'Arm'].getWorldPosition(sh);q.st.root.worldToLocal(sh);q.st.root.worldToLocal(wr.copy(goal[s]));to.copy(wr).sub(sh);const want=to.length(),r=clamp(want,.06,(LU+LH)*.985);far[s]=(want-r)*SIZE;to.normalize();const x=(LU*LU-LH*LH+r*r)/(2*r),h=Math.sqrt(Math.max(0,LU*LU-x*x));pole.set(n*(o.out??.9),o.up??-.8,o.back??-.25);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);arm['arm'+s[0]]={u:el.toArray(),f:to.clone().multiplyScalar(r).sub(el).toArray()}}
  K.build(q.B,{chestQ:q.P.q.Spine02.clone(),hipsQ:q.P.q.Hips.clone(),legL:L0,legR:L0,...arm});if(o.grip){tw.copy(o.grip).transformDirection(mt.copy(q.st.root.matrixWorld).invert());for(const s of SIDES)if(goal[s]){const h=q.B.q[s+'Hand'],f=ax_.copy(FISTS[s]).normalize().applyQuaternion(h),a=sh.set(0,0,1).applyQuaternion(h),d=to.copy(tw).addScaledVector(f,-tw.dot(f));if(d.lengthSq()<.02)continue;a.addScaledVector(f,-a.dot(f)).normalize();d.normalize();let n=Math.atan2(el.crossVectors(a,d).dot(f),a.dot(d));if(n>PI/2)n-=PI;if(n<-PI/2)n+=PI;h.premultiply(qt.setFromAxisAngle(f,n));q.B.q[s+'ForeArm'].premultiply(qt.setFromAxisAngle(f,n*.5))}}for(const s of SIDES)if(goal[s])for(const b of['Shoulder','Arm','ForeArm','Hand'])q.P.q[s+b].slerp(q.B.q[s+b],w);pose(q);q.at.updateMatrixWorld(true);return far}
// the middle of a fist, in the world
export const palm=(q,s,out=V())=>q.st.bones[s+'Hand'].localToWorld(out.copy(FISTS[s]));
/* Falling on the back and getting up again, 1.35 s. s: seconds since the hit. The feet leave the ground, land where they will stand, and stay there while the student sits up and rises */
export const DOWN=1.35;const FALL=[[0,0,.43,0],[.1,.3,.375,-.05],[.22,.92,.215,-.17],[.34,1.36,.09,-.27],[.43,1.27,.1,-.275],[.54,1.35,.089,-.27],[.68,1.33,.089,-.27],[.9,.42,.1,-.235],[1.06,-.3,.2,-.14],[1.2,-.27,.345,-.045],[DOWN,0,.43,0]],KICK=[[0,0,0],[.06,.03,.02],[.2,.2,.13],[.32,.18,.12],[.46,0,0],[DOWN,0,0]];
function along(L,t){let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h),p=L[i-1],n=L[i+2],sl=(x,y,j)=>(y[j]-x[j])/(y[0]-x[0]);return a.slice(1).map((v,m)=>{const j=m+1,s=sl(a,b,j),l=p?sl(p,a,j):0,r=n?sl(b,n,j):0,g=(x,y)=>x*y<=0?0:2*x*y/(x+y),d0=g(l,s)*h,d1=g(s,r)*h,k=u*u,c=k*u;return v*(2*c-3*k+1)+d0*(c-2*k+u)+b[j]*(3*k-2*c)+d1*(c-k)})}
export function fallen(q,p,s,face,dt){const tl=p.tall||1;q.at.visible=true;q.at.scale.setScalar(tl);q.at.position.set(p.x,p.y||0,p.z);if(!q.first||s<q.fs-.1){melt(q,.16);q.first=null}q.fs=s;if(!q.first){q.first={};for(const k of SIDES)q.first[k]=K.footOf(q.P,k);q.feet=q.grip=null;q.air=0}
  q.yaw=wrap(q.yaw+clamp(wrap(face-q.yaw)*(1-Math.exp(-dt*30)),-dt*22,dt*22));q.at.rotation.y=q.yaw;const l=ease(s/.3)*(1-ease((s-.66)/.3));K.step(q.P,q.ph,0,0);upper(q,{chest:[-6,0,0],head:[14,0,0],armL:{u:[.85,.1,.2],f:[.7,.5,.3]},armR:{u:[-.85,.1,.2],f:[-.7,.5,.3]}},l);
  const[a,y,z]=along(FALL,s);q.tip.rotation.set(-a,0,0);q.tip.position.set(0,y*SIZE,z*SIZE);const c=Math.cos(a),n=Math.sin(a);q.land={};
  for(const k of SIDES){const[up,out]=along(KICK,k==='Left'?s:Math.max(0,s-.05)),g=K.STAND[k],f=q.first[k],e=ease(s/.3),X=mix(f.x,g.x*1.18,e),Y=mix(f.y,.068,e)+up,Z=mix(f.z,g.z,e)+out,yaw=f.yaw+wrap(g.yaw-f.yaw)*e;q.land[k]={x:X,y:Y,z:Z,yaw};K.setFoot(q.P,k,{x:X,y:(Y-y)*c-(Z-z)*n+.43,z:(Y-y)*n+(Z-z)*c,yaw,pitch:mix(f.pitch,0,e)-up*2.4+a,toe:mix(f.toe,0,e)})}pose(q)}

/* ---------- a crowd of painted classmates ---------- */
export const uTime={value:0},uExcite={value:.1};let excite=.1;export const cheerUp=v=>{excite=Math.max(excite,v)};
// fans: [x,y,z,turn,which of 16,chance,height,shade]
export function crowd(fans){/* in mixed order, so that half of them still fill every row */fans=fans.map((f,i)=>[noise(i*7.3+1.7),f]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);const tex=new THREE.TextureLoader().load(new URL('./art/rumble/crowd.webp',import.meta.url).href);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const g=new THREE.InstancedBufferGeometry(),h=2,w=h*128/176;g.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,0,0,w/2,0,0,w/2,h,0,-w/2,h,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(0,4))),4));g.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(4,8))),4));g.instanceCount=fans.length;
  const mt=new THREE.ShaderMaterial({uniforms:{t:{value:tex},uTime,uExcite},side:THREE.DoubleSide,alphaToCoverage:true,
    vertexShader:`attribute vec4 aP,aL;uniform float uTime,uExcite;varying vec2 vU;varying float vS;void main(){float id=aL.y,k=floor(uTime*(1.6+id)+id*9.),r=fract(sin(k*12.9+id*78.2)*437.5),row=0.;float up=step(fract(id*7.7),uExcite);
      if(up>.5)row=2.+step(.5,r);else if(r<.16+uExcite*.6)row=1.;float hop=up*abs(sin(uTime*(6.+id*3.)+id*20.))*.26;vec3 p=position*aL.z;p.y+=hop;vec4 q=viewMatrix*vec4(aP.x+p.x*cos(aP.w),aP.y+p.y,aP.z-p.x*sin(aP.w),1.);vS=aL.w;vU=vec2((aL.x+uv.x)/16.,1.-(row+1.-uv.y)/4.);gl_Position=projectionMatrix*q;}`,
    fragmentShader:`uniform sampler2D t;varying vec2 vU;varying float vS;void main(){vec4 c=texture2D(t,vU);float a=clamp((c.a-.45)/max(fwidth(c.a),.0001)+.5,0.,1.);if(a<.02)discard;gl_FragColor=vec4(c.rgb/max(c.a,.3)*c.a*vS,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  const o=new THREE.Mesh(g,mt);o.frustumCulled=false;scene.add(o);lighter(few=>g.instanceCount=few?Math.ceil(fans.length/2):fans.length);return o}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.24;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
export function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
export function hiss(f,to,len,vol=.2,q=1,at=0,into=out,rise=.01){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
export const whistle=(n=1)=>{for(let i=0;i<n;i++)for(let k=0;k<(n>1?3:6);k++){tone(2350,2420,.05,.07,'square',i*.24+k*.035);tone(2750,2700,.05,.05,'sine',i*.24+k*.035)}};
const cheerS=(v,l)=>{hiss(900,1300,l,v,.5,0,out,.25);hiss(1700,1500,l*.8,v*.6,.7,.08,out,.2)};
export const SOUND={tick:()=>tone(660,660,.1,.14,'triangle'),go:()=>whistle(1),whistle2:()=>whistle(2),good:()=>[659,784,988].forEach((f,i)=>tone(f,f,.16,.13,'triangle',i*.07)),bad:()=>[392,330].forEach((f,i)=>tone(f,f*.97,.2,.12,'triangle',i*.13)),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.24,.15,'triangle',i*.12)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2)),power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),coin:()=>[988,1319].forEach((f,i)=>tone(f,f*1.01,.14,.13,'triangle',i*.05)),cheer:()=>cheerS(.12,1.4),big:()=>cheerS(.2,2.4),aww:()=>{hiss(700,380,.9,.12,.6,0,out,.15)},whoosh:()=>hiss(700,2300,.17,.2,1.4),jump:()=>tone(260,520,.12,.12,'triangle'),land:()=>{tone(150,75,.1,.2);hiss(900,300,.08,.1)},thud:()=>{tone(170,50,.24,.42);hiss(1200,250,.18,.3,.6)},pop:()=>{tone(700,1500,.09,.2);hiss(3500,5000,.08,.2,1)}};
const last={};export const sound=(k,gap=60,v=0)=>{const n=performance.now();if(n-(last[k]||0)<gap||!SOUND[k])return;last[k]=n;SOUND[k](v)};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage[C.id+'Mute']=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// drums, claps, a bass and now and then a tune. C.tune: {bpm(G), line:[8 bass notes], lead:[notes], key}
let beatAt=0,beat=0;const hz=n=>110*2**(n/12);
function music(G){if(!AC||muted||paused||!C.tune)return;const T=C.tune;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/T.bpm(G)/2;while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,n=T.line[Math.floor(beat/8)%8]+(T.key||0);if(i%8===0||i===3||i===10)tone(120,46,.13,.42,'sine',d,tune);if(i%8===4)for(let k=0;k<3;k++)hiss(1500+k*200,1000,.06,.2,1,d+k*.008,tune);if(i%2)hiss(6500,5200,.03,.05,1,d,tune);if(i%4===0||i===6||i===14)tone(hz(n),hz(n),len*1.5,.26,'triangle',d,tune);if(beat%64>31&&noise(beat%32+3)>.45){const m=hz(n+24+T.lead[beat%T.lead.length]);tone(m,m,len,.07,'square',d,tune)}beat++;beatAt+=len}}

/* ---------- words on the screen ---------- */
let shake=0,banner=0,best=0,beaten=false,slow=0,hint='',hintT=0,seen=new Set(),known=false,C={id:'play'};
export const shakeIt=v=>{shake=Math.max(shake,v)},slowly=s=>{slow=Math.max(slow,s)};
export function say(a,b='',l){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=l||(b.length>8?1.9:1.3)}
const pops=[0,1,2,3,4,5].map(()=>{const e=document.createElement('div');e.className='pop';document.body.append(e);return{e,l:0,p:V()}});
export function pop(t,x,y,z,c='#fff'){const p=pops.find(p=>p.l<=0)||pops.reduce((a,b)=>a.l<b.l?a:b);p.l=.95;p.p.set(x,y,z);p.e.textContent=t;p.e.style.color=c}
// one line of help, once a game, and only for somebody who hasn't finished a game yet (always: for everybody)
export function teach(k,l=6,always=false){if(known&&!always||seen.has(k)&&hint!==k)return;seen.add(k);hint=k;hintT=l}
export const taught=k=>{if(hint===k){hint='';hintT=0}},knows=()=>known;
const shown={};export const set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
export const HEART='<svg viewBox="0 0 24 24" fill="#ff5d5d"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>';
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));
  set('lives',C.lives?C.lives(G).join('/'):'',v=>{if(!v){$('lives').innerHTML='';return}const[n,of]=v.split('/').map(Number);$('lives').innerHTML=(C.lifeIcon||HEART).repeat(of);[...$('lives').children].forEach((h,i)=>h.classList.toggle('gone',i>=n));$('lives').setAttribute('aria-label',`${n} of ${of} ${C.lifeWord||'hearts'} left`)});
  set('pows',G.powers?[...G.powers].join():'',()=>{$('pows').innerHTML=G.powers?[...G.powers].filter(k=>C.icons&&C.icons[k]).map(k=>`<svg viewBox="0 0 80 80">${C.icons[k]}</svg>`).join(''):''});
  set('round',C.round?C.round(G):'',v=>$('round').textContent=v);if(C.hud)C.hud(G,dt);
  if(hintT>0&&(hintT-=dt)<=0)hint='';const line=hint&&banner<=0&&G.phase!=='pick'&&G.phase!=='over'?C.hints[hint]:'';set('hint',typeof line==='function'?line():line,v=>{$('hint').hidden=!v;$('hint').innerHTML=v});
  for(const p of pops){if(p.l<=0)continue;p.l-=dt;P3.copy(p.p);P3.y+=(.95-p.l)*.8;P3.project(camera);const w=p.e.offsetWidth/2+6;p.e.style.transform=`translate(${Math.round(clamp((P3.x+1)/2*innerWidth,w,innerWidth-w))}px,${Math.round(clamp((1-P3.y)/2*innerHeight,60,innerHeight-30))}px) translate(-50%,-50%) scale(${(1+Math.max(0,p.l-.8)*2.5).toFixed(2)})`;p.e.style.opacity=clamp(p.l*4)}
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!','',1.1);sound('good')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
let pickAt=0;
// three cards; C.powers[k]={n,d}, C.icons[k]: the inside of an 80 by 80 svg
export function offer(G,title='Pick a power'){$('pick').firstChild.textContent=title;$('cards').innerHTML='';G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${C.icons[k]}</svg><b></b><span></span>`;b.children[1].textContent=C.powers[k].n;b.lastChild.textContent=C.powers[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;clearInput();setTimeout(()=>{if(!$('pick').hidden&&!touchy())$('cards').firstChild.focus()},350);pickAt=performance.now()}
export function choose(k){if(performance.now()-pickAt<350&&!QS.has('test'))return;$('pick').hidden=true;clearInput();focus();sound('power');G.choose(k)}
function finish(G,e){sound('over');const n=G.score,info=C.info(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;known=true;hint='';$('hint').hidden=true;$('banner').classList.remove('on');$('endwhy').textContent=C.why?C.why(G):'Good game!';try{localStorage[C.id+'Taught']='1';if(!HOST&&better)localStorage[C.id+'Best']=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},C.endWait||900);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},(C.endWait||900)+2200)}

/* ---------- controls ----------
   I.mx, I.mz: where the student should go (keys or the left thumb). I.hit.name: presses since the last step; I.on.name: held down. I.ptr: mouse or finger on the picture {x,y,x0,y0,down,up,moved}; I.aim: where the mouse points on the ground */
export const I={mx:0,mz:0,hit:{},on:{},aim:null,ptr:{x:0,y:0,x0:0,y0:0,down:false,up:false,moved:-9e9}};
const down=new Set(),MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},hits={},btnOn=new Set();let paused=false,G=null,stick=null,ptrId=null,tapOn=false;
const act=c=>Object.keys(C.keys||{}).find(k=>C.keys[k].includes(c)),press=k=>{hits[k]=(hits[k]||0)+1};
function clearInput(){down.clear();btnOn.clear();for(const k in hits)delete hits[k];stick=null;tapOn=false;ptrId=null;I.ptr.down=I.ptr.up=false;$('stick').hidden=true;for(const b of $('btns').children)b.classList.remove('on')}
const playing=()=>G&&G.phase!=='over'&&G.phase!=='pick',view=$('view');
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,a=act(c),mine=a||C.move&&MOVE[c];
  if(!$('start').hidden||!$('end').hidden){const b=$('start').hidden?$('again'):$('go');if((c==='Enter'||c==='Space')&&!b.disabled&&!b.hidden){e.preventDefault();if(!e.repeat)b.click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&e.key&&G.offer[n])choose(G.offer[n]);else if(/Arrow(Left|Right|Up|Down)/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(mine)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}
  if(mine)down.add(c);if(a)press(a)});
addEventListener('keyup',e=>down.delete(e.code));
addEventListener('blur',()=>{clearInput();if(playing()&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing()&&!title)pause(true)});
view.addEventListener('contextmenu',e=>e.preventDefault());
const setPtr=e=>{I.ptr.x=e.clientX;I.ptr.y=e.clientY;I.ptr.moved=performance.now();I.ptr.mouse=e.pointerType==='mouse'};
view.addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id){stick.x=e.clientX;stick.y=e.clientY}else if(e.pointerType==='mouse'||ptrId===e.pointerId)setPtr(e)});
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(paused||title)return;const m=e.pointerType==='mouse';if(!m)document.body.classList.add('touch');
  if(!m&&C.move&&!stick&&(!C.stick||C.stick(G))&&(!C.drag||e.clientX<innerWidth*.45)){stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId);return}
  setPtr(e);if(m&&e.button===2){if(C.right)press(C.right);return}if(m&&e.button)return;if(C.tap&&(m||!C.move)){press(C.tap);tapOn=true}ptrId=e.pointerId;Object.assign(I.ptr,{x0:e.clientX,y0:e.clientY,down:true,up:false});view.setPointerCapture(e.pointerId)});
for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(stick&&stick.id===e.pointerId)stick=null;else if(ptrId===e.pointerId){setPtr(e);ptrId=null;tapOn=false;if(I.ptr.down){I.ptr.down=false;I.ptr.up=k==='pointerup'}}});
$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
export function pause(on){if(on&&(!playing()||title||C.live))return;paused=on;$('paused').hidden=!on;clearInput();if(!on)focus()}
const ray=new THREE.Raycaster(),V2=new THREE.Vector2(),ground=new THREE.Plane(V(0,1,0),0);
export const pointOn=(x,y,plane=ground)=>{V2.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(V2,camera);return ray.ray.intersectPlane(plane,V())};
let auto=null;
function input(first){if(auto)return auto(G,first);let x=0,z=0;if(C.move)for(const c of down)if(MOVE[c]&&!act(c)){x+=MOVE[c][0];z+=MOVE[c][1]}if(stick){const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=Math.hypot(dx,dy);if(d>8){const k=Math.min(1,d/42)/d;x=dx*k;z=dy*k}$('stick').hidden=false;$('stick').style.transform=`translate(${stick.x0}px,${stick.y0}px)`;const k=Math.min(1,42/(d||1));$('stick').firstChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}else $('stick').hidden=true;
  const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}I.mx=x;I.mz=z;for(const k in C.keys||{}){I.hit[k]=hits[k]||0;hits[k]=0;I.on[k]=C.keys[k].some(c=>down.has(c))||btnOn.has(k)||C.tap===k&&tapOn}I.aim=C.aim&&I.ptr.mouse?pointOn(I.ptr.x,I.ptr.y):null;return I}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
// lighter(few => ...): called with true on the lowest step, to draw less of something, and with false when the full picture comes back
const less=[];export const lighter=f=>less.push(f);
function quality(l){tier=clamp(l,0,TIER.length-1);for(const f of less)f(tier===TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=unshaded(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- the camera ---------- */
const cam=V(),look=V();let fovNow=42;
// glides to a place and a point to look at; k: how fast, 0 = at once
export function camTo(pos,at,k,dt,fov=42){const w=cam.lengthSq()===0||title||!k?1:1-Math.exp(-dt*k);cam.lerp(pos,w);look.lerp(at,w);fovNow=mix(fovNow,fov,w);shake=Math.max(0,shake-dt*1.7);const s=CALM?0:shake*shake*.5;camera.position.set(cam.x+J(s),cam.y+J(s),cam.z);camera.fov=fovNow;camera.lookAt(look.x+J(s),look.y+J(s),look.z);camera.updateProjectionMatrix();camera.updateMatrixWorld()}

/* ---------- playing ---------- */
export let title=true;let was=0,left=0,clock=0,hold=false,test=null;const from=new Map();
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){slow=Math.max(0,slow-dt);left=Math.min(left+dt*(slow>0?.3:1),.1);let first=true;while(left>=1/60-1e-6){for(const o of C.things(G))from.set(o,[o.x,o.y||0,o.z]);const i=first?input(true):{...I,hit:{},ptr:{...I.ptr,up:false}};first=false;G.step(1/60,i);I.ptr.up=false;left-=1/60;for(const e of G.events.splice(0))if(e.k==='over')finish(G,e);else C.happened(e,G)}if(from.size>80)from.clear();music(G)}
  const k=clamp(left*60),l=[];if(!title&&!hold&&!paused)for(const o of C.things(G)){const f=from.get(o);if(!f||Math.hypot(o.x-f[0],(o.y||0)-f[1],o.z-f[2])>1.6)continue;l.push([o,o.x,o.y,o.z]);o.x=mix(f[0],o.x,k);o.z=mix(f[2],o.z,k);if(o.y!==undefined)o.y=mix(f[1],o.y,k)}
  draw(paused?0:dt);if(!title)hud(G,paused?0:dt);for(const[o,x,y,z]of l){o.x=x;o.y=y;o.z=z}}
let shot=null;
function draw(dt){uTime.value=clock;excite+=(.1-excite)*(1-Math.exp(-dt*.9));uExcite.value=clamp(excite,0,1);C.draw(G,dt*(slow>0&&!title?.3:1),clock);if(shot)shot();bits(dt);R.render(scene,camera)}
function frame(n){requestAnimationFrame(frame);if(hold||!G)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){scraps.length=puffs.length=stars.length=0;left=slow=shake=0;hint='';banner=0;$('banner').classList.remove('on');cam.set(0,0,0);from.clear();for(const p of pops){p.l=0;p.e.style.opacity=0}for(const q of men)soften(q);for(const k in shown)delete shown[k];if(C.wipe)C.wipe()}
function begin(){try{best=HOST?HOST.best||0:+localStorage[C.id+'Best']||0;known=best>0||localStorage[C.id+'Taught']==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=$('end').hidden=true;document.body.classList.add('live');wipe();seen=new Set();G=C.newGame();beaten=false;beat=0;G.start();clearInput();paused=false;$('paused').hidden=true;focus();was=performance.now()}
export const bar_=v=>$('bar').style.width=v*100+'%';
/* c: {id, test:'NAME', newGame, things(G), happened(e,G), draw(G,dt,t), titleGame(), looks:[...], load(), info(G), why(G), keys, buttons:[{k,label,big}], move, tap, right, aim, drag, hints, powers, icons, lives, lifeIcon, lifeWord, round, hud, tune, wipe, warm(), live: true in a match with a classmate, which nobody can pause} */
export async function play(c){C=c;try{muted=false;try{muted=localStorage[C.id+'Mute']==='1'}catch(e){}mute(muted);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
    for(const b of C.buttons||[]){const e=document.createElement('button');e.id='b'+b.k;e.tabIndex=-1;e.textContent=b.label;if(b.big)e.className='big';e.addEventListener('pointerdown',v=>{v.preventDefault();if(paused||title)return;e.setPointerCapture(v.pointerId);e.classList.add('on');press(b.k);btnOn.add(b.k)});for(const k of['pointerup','pointercancel'])e.addEventListener(k,()=>{e.classList.remove('on');btnOn.delete(b.k)});e.addEventListener('contextmenu',v=>v.preventDefault());$('btns').append(e)}
    quality(0);fetchLooks([HOST&&HOST.look||C.looks[0],...C.looks.slice(1)]);early(R,scene,camera);bar_(.12);let n=0;const N=C.looks.length;await Promise.all([...C.looks.map((l,i)=>man(i?l:HOST&&HOST.look||l,i).then(()=>bar_(.15+.7*++n/N))),C.load&&C.load()]);if(C.ready)C.ready();
    G=C.titleGame();await programs(R,scene,camera);draw(.016);if(C.warm)C.warm(true);scrapM.visible=starM.visible=puffP.visible=true;fling(scraps,SC,0,-9,0,'#fff',1,.1,1);fling(stars,60,0,-9,0,'#fff',1,.1,1);puff(0,-9,0,'#fff',1,1);const vis=men.map(q=>q.at.visible);men.forEach(q=>q.at.visible=true);bits(.001);await programs(R,scene,camera);R.render(scene,camera);men.forEach((q,i)=>q.at.visible=vis[i]);if(C.warm)C.warm(false);scraps.length=stars.length=puffs.length=0;bar_(1);for(const q of men)soften(q);draw(.016);requestAnimationFrame(frame);
    $('go').disabled=false;$('go').textContent='Start';$('go').onclick=begin;$('again').onclick=begin;$('load').hidden=true;$('go').focus();const light=(i=0)=>{const q=men[i];if(!q)return;if(!(C.changing||[]).includes(i))lightStudent(q.st,shapes);setTimeout(light,60,i+1)};setTimeout(light,250)}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}}
// for the tests: stop the clock and step it by hand (?test=1)
export const door=more=>({get G(){return G},set G(g){wipe();$('pick').hidden=true;G=g;for(const e of G.events.splice(0))if(e.k==='over')finish(G,e);else C.happened(e,G)},THREE,K,begin,advance,I,quality:l=>{settled=true;quality(l)},R,scene,camera,men,choose,known:v=>{known=v},hold:v=>{hold=v},set auto(f){auto=f},set shot(f){shot=f},get tier(){return tier},pace,get C(){return C},...more});
