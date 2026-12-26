/* What the party games share (Paint Takeover, Floor Drop, Bubble Bump, Duck Parade): the picture, the students and how they move, sound, controls, the screens on top and keeping up on slow computers.
   A game brings its rules (newGame, played in steps of 1/60 s) and what it looks like. Metres; the camera looks from +z. The parts for students and slow computers follow dodge3d.js. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612261155';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261155';
import {shadowShapes,lightStudent} from './student-light.js?v=202612261155';
import * as K from './rumble-pose.js?v=202612261155';
export {THREE,K};
export const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
if(HOST)void HOST.name;   // the site wants to see within 1.5 s that the page runs
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),J=n=>(Math.random()-.5)*n;
export const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,SIZE=1.72,FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';
export const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

/* ---------- who plays ---------- */
const kid=(skin,hair,hairc,face,nose,top,bottom,shoes,more={})=>({skin,hair,hairc,eyes:face,eyec:'#5a3a22',brows:face,nose,mouth:'B',hat:null,eyewear:null,extra:null,top,bottom,shoes,...more}),m=(m,main,trim='#ffffff',c={})=>({m,c:{main,trim,...c}}),run=(c,k='runners')=>m(k,c,'#ffffff',{sole:'#ffffff',lace:'#ffffff'});
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
export const NAMES=['You','Maya','Leo','Priya','Theo','Zoe'];
const MATES=[
  kid('#e3b08a','U','#8a3f1e','C','B',m('jersey','#e2691e','#ffffff',{seam:'#a34610'}),m('shorts','#22314f'),run('#ffffff'),{eyec:'#4a7fb8'}),
  kid('#8a5a3a','H','#1f1814','C','E',m('tee','#1f9d6b'),m('joggers','#27304f'),run('#1f9d6b','sneakers')),
  kid('#c98d62','W','#2a1c14','A','B',m('hoodie','#7a4fe0','#ffffff'),m('leggings','#2a2138'),run('#ffd23a')),
  kid('#f0c9a4','T','#c98a3a','B','A',m('polo','#0e9aa7','#ffffff',{seam:'#0a6f78'}),m('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff','sneakers'),{eyewear:m('round','#22242c')}),
  kid('#6d4327','P','#17110e','D','D',m('tank','#c2408f'),m('shorts','#2a2138'),run('#c2408f','hightops'))];
export const COLORS=['#ffc21f','#ff6b3d','#27b877','#8f63f0','#17b3c4','#f0529f'];

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
export function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
export const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,18,14),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
export const box=(c,x,y,z,w,h,d,ry=0)=>part(cube,c,[x,y,z],[0,ry,0],[w,h,d]);
export function bar(c,a,b,r=.03,n=10){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
export function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});g.translate(0,0,-d/2+b);return g}
export const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,...o}),solid=paint();
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.24;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
export function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
export function hiss(f,to,len,vol=.2,q=1,at=0,into=out,rise=.01){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const whistle=()=>{for(let k=0;k<6;k++){tone(2350,2420,.05,.07,'square',k*.035);tone(2750,2700,.05,.05,'sine',k*.035)}},notes=(l,len,vol,gap,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,vol,type,i*gap));
const SOUND={tick:()=>tone(660,660,.1,.14,'triangle'),go:whistle,good:()=>notes([659,784,988],.16,.13,.07),bad:()=>notes([392,330],.2,.12,.13),win:()=>{notes([523,659,784,1047,784,1047],.24,.15,.12);hiss(900,1300,2,.16,.5,0,out,.25)},over:()=>notes([392,330,262,196],.35,.18,.2),power:()=>notes([523,784,1047],.2,.13,.07),pop:()=>{tone(700,1500,.09,.2);hiss(3500,5000,.08,.2,1)},dash:()=>hiss(700,2300,.17,.2,1.4),coin:()=>notes([988,1319],.12,.12,.06),thud:()=>{tone(170,60,.16,.35);hiss(900,300,.12,.22,.7)},splash:()=>{hiss(900,300,.4,.4,.6,0,out,.03);hiss(2600,1200,.5,.2,.8,.05)},cheer:()=>{hiss(900,1300,1.4,.12,.5,0,out,.25);hiss(1700,1500,1.1,.07,.7,.08,out,.2)}};
const last={},sound=(k,gap=60,v=0)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k](v)};
/* A song: bpm, bass (semitones from A2 for each half bar), chord (steps of the tune over the bass), kick/snare/hat patterns of 16 steps, tune: numbers for 32 or 64 steps, null is a rest */
let beatAt=0,beat=0;const hz=n=>110*2**(n/12);
function music(S,fast=1){if(!AC||muted||!S)return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(S.bpm*fast)/4;while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=S.bass[Math.floor(beat/8)%S.bass.length];
    if(S.kick[i]==='x')tone(125,45,.13,.42,'sine',d,tune);if(S.snare[i]==='x'){hiss(1700,1100,.1,.24,.8,d,tune);tone(210,150,.07,.12,'triangle',d,tune)}if(S.hat[i]==='x')hiss(7500,6200,.03,.06,1,d,tune);
    if(S.pluck[i]==='x')tone(hz(b),hz(b),len*1.8,.28,'triangle',d,tune);const n=S.tune[beat%S.tune.length];if(n!==null&&n!==undefined)tone(hz(n+24),hz(n+24),len*1.7,.085,S.wave||'square',d,tune);if(i%8===0&&S.chord)for(const c of S.chord)tone(hz(b+12+c),hz(b+12+c),len*7,.05,'sawtooth',d,tune);beat++;beatAt+=len}}

// which places keep their heart in a round
export const safe=n=>n>1?`The first ${['two','three','four'][n-2]} are safe`:'Only first place is safe';
export async function party(D){
/* D: id ('paint3d'), test ('PAINT'), key (names what is saved in this browser), men (how many students), newGame, POWERS, ICON, HINT, SONG, SOUND, sky, light, build(k), draw(G,dt,t), happened(e,G), hud(G,dt), things(G), shot(G,t) -> {p,l,fov}, pose(), over(G) -> [headline, line], act: label of the button,
   plain: the game reads its own keys and fingers, clock(G,dt): how many seconds the rules go on (a music game asks the sound clock), halt(on): paused or not */
Object.assign(SOUND,D.SOUND);const store=(k,v)=>{try{if(v===undefined)return localStorage[D.key+k];localStorage[D.key+k]=v}catch(e){}};muted=store('Mute')==='1';
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1.6,.5,160);scene.background=new THREE.Color(D.sky||'#cfd9ea');scene.fog=new THREE.Fog(D.sky||'#cfd9ea',...(D.fog||[45,95]));
const hemi=new THREE.HemisphereLight('#ffffff','#c79a63',1.75),sun=new THREE.DirectionalLight('#fff3dc',2.1);sun.castShadow=true;const reach=D.reach||11;Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:2,far:44});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;scene.add(hemi,sun,sun.target);
// the shadow follows what is looked at, in whole points of its map, so edges don't crawl
const sunAt=(x,z,y=0)=>{const s=reach*2/1024;x=Math.round(x/s)*s;z=Math.round(z/s)*s;sun.position.set(x-5,y+17,z+8);sun.target.position.set(x,y,z)};sunAt(0,0);
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const mesh=(g,mat=solid,cast=true,at=scene)=>{const o=new THREE.Mesh(Array.isArray(g)?join(g):g,mat);o.castShadow=cast;o.receiveShadow=true;at.add(o);return o};
const flat=(f,s=1,o=3)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:texture(canvas(256,256,x=>{x.translate(128,128);f(x)})),transparent:true,depthWrite:false,toneMapped:false}));q.scale.setScalar(s);q.position.y=.02;q.renderOrder=o;scene.add(q);return q};
const RINGS={disc:x=>{const g=x.createRadialGradient(0,0,60,0,0,124);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.8,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,124,0,TAU);x.fill()},ring:x=>{x.fillStyle='#fff';x.beginPath();x.arc(0,0,124,0,TAU);x.arc(0,0,104,TAU,0,true);x.fill()}};

/* ---------- bits that fly ---------- */
const PUFFS=180,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));\n#include <colorspace_fragment>\n}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,vx=0,vy=0,vz=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz,c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.45:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}).translate(0,0,-.15)})();
const swarm=(g,max,mat)=>{const q=new THREE.InstancedMesh(g,mat||new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),max);q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,col.set('#fff'));scene.add(q);return q};
// three kinds: paper scraps, stars, drops. g: how they fall, f: how flat, slow: fall no faster than this
const FLY={scrap:{l:[],max:160,q:swarm(new THREE.PlaneGeometry(1,1),160),g:7,f:1.4,slow:2.6},star:{l:[],max:60,q:swarm(starG,60),g:9,f:1},drop:{l:[],max:140,q:swarm(new THREE.IcosahedronGeometry(1,1),140,new THREE.MeshStandardMaterial({roughness:.3})),g:15,f:1.2}};
const CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'],M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V();
const fling=(kind,x,y,z,c,v,size,life,up=1)=>{const{l,max}=FLY[kind];if(l.length<max)l.push({x,y,z,vx:J(v*2),vy:up+Math.random()*v,vz:J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.7),l:life,r:Math.random()*6,w:J(14)})};
const burst=(kind,x,y,z,c,n,v=3,size=.1,life=.7,up=0)=>{for(let i=0;i<n;i++)fling(kind,x,y,z,Array.isArray(c)?c[i%c.length]:c,v,size,life,up)};
const confetti=(x,z,n=90)=>{for(let i=0;i<n;i++)fling('scrap',x+J(10),5+Math.random()*3,z+J(8),CONFETTI[i%5],2.5,.14,3,0)};
function bits(dt){for(const k in FLY){const{l,q,g,f,slow}=FLY[k];let n=0;for(let i=l.length;i--;){const s=l[i];s.l-=dt;if(s.l<=0||k==='drop'&&s.y<.02&&s.vy<0){l.splice(i,1);continue}s.vy-=g*dt;if(slow)s.vy=Math.max(s.vy,-slow);s.vx*=1-dt*1.3;s.vz*=1-dt*1.3;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<.03&&!D.deep){s.y=.03-(k==='drop')*.02;if(k!=='drop')s.vy=0;s.w=0}s.r+=s.w*dt;const e=Math.min(1,s.l*4)*s.k;q.setMatrixAt(n,M4.compose(P3.set(s.x,s.y,s.z),QT.setFromEuler(EU.set(s.r,s.r*1.3,s.r*.7)),S3.set(e,e*f,e)));q.setColorAt(n++,s.c)}q.count=n;q.visible=n>0;if(n){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}}
  let n=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],n*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],n*4);pS[n++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,n);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true}

/* ---------- the students ---------- */
const men=[];
async function man(look,i){const st=await makeStudent();await st.set(look,breath);const at=new THREE.Group(),tip=new THREE.Group();at.add(tip);st.root.scale.setScalar(SIZE);st.root.position.y=-.43*SIZE;tip.position.y=.43*SIZE;tip.add(st.root);scene.add(at);const q={i,st,at,tip,P:K.newPose(),A:K.newPose(),fresh:true,yaw:0,ph:i*.23,run:0,air:0,mood:0,fall:0,feet:null,grip:null,fw:0};men[i]=q;return q}
/* Standing still, a foot stays exactly where it is on the floor while the body settles or turns above it. When it ends up too far from
   where it belongs, it is lifted and set down there, one foot at a time (from dodge3d.js) */
const SIDES=['Left','Right'];
function plant(q,P,p,tall,dt,off){const sp=Math.hypot(q.sf||0,q.sl||0),c=Math.cos(q.yaw),s=Math.sin(q.yaw),out=o=>({...o,x:p.x+(o.x*c+o.z*s)*tall,z:p.z+(o.z*c-o.x*s)*tall,yaw:o.yaw+q.yaw}),into=o=>{const x=(o.x-p.x)/tall,z=(o.z-p.z)/tall;return{...o,x:x*c-z*s,z:x*s+z*c,yaw:o.yaw-q.yaw}},near=(o,k,to)=>o[k]+=(to-o[k])*(1-Math.exp(-22*dt));
  const on=!off&&sp<(q.feet?.65:.45);if(!on){if(q.feet&&(q.fw=(off?0:q.fw-dt/.1))<=0)q.feet=null;if(!q.feet)return}else{if(!q.feet){q.feet={};for(const k of SIDES)q.feet[k]={...out(K.footOf(P,k)),...(q.grip?{x:q.grip[k].x,z:q.grip[k].z}:{})}}else if(q.fw<.99)for(const k of SIDES){const a=out(K.footOf(P,k)),f=q.feet[k];for(const n of['x','y','z','pitch','toe'])f[n]=mix(a[n],f[n],q.fw);f.yaw=a.yaw+wrap(f.yaw-a.yaw)*q.fw;f.s=undefined}q.fw=1}
  const F=q.feet,goal={},gap={};for(const k of SIDES){const g=K.STAND[k];goal[k]=out({y:.068,pitch:0,toe:0,...g,x:g.x*1.18});goal[k].x+=(p.vx||0)*.05;goal[k].z+=(p.vz||0)*.05;gap[k]=Math.hypot(goal[k].x-F[k].x,goal[k].z-F[k].z)/tall}
  if(on)for(const k of[...SIDES].sort((a,b)=>F[b].y-F[a].y||gap[b]-gap[a])){const f=F[k],o=F[k==='Left'?'Right':'Left'],far=gap[k];if(far>.6){Object.assign(f,goal[k]);f.s=undefined;continue}
    if(f.s===undefined&&(far>.05||f.y>.1||Math.abs(wrap(goal[k].yaw-f.yaw))>.5)&&(o.s===undefined||far>.34)){f.s=0;f.a={...f};f.up=.025+.16*Math.min(far,.25)}
    if(f.s!==undefined){f.s=Math.min(1,f.s+dt/.17);const e=ease(f.s),a=f.a,g=goal[k];f.x=mix(a.x,g.x,e);f.z=mix(a.z,g.z,e);f.y=mix(a.y,.068,e)+f.up*Math.sin(PI*f.s);f.yaw=a.yaw+wrap(g.yaw-a.yaw)*e;f.pitch=mix(a.pitch,0,e)+.3*Math.sin(PI*f.s)*(1-f.s);f.toe=mix(a.toe,0,e);if(f.s>=1)f.s=undefined}else{near(f,'y',.068);near(f,'pitch',0);near(f,'toe',0)}}
  for(const k of SIDES){const w=q.fw,a=K.footOf(P,k),b=into(F[k]),m=n=>mix(a[n],b[n],w);K.setFoot(P,k,{x:m('x'),y:m('y'),z:m('z'),yaw:a.yaw+wrap(b.yaw-a.yaw)*w,pitch:m('pitch'),toe:m('toe')})}}
/* On the move, a foot that is down keeps its place too, while the body turns or speeds up. What it is off by fades while that foot is in the air. */
function grip(q,P,p,tall,dt,off){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);if(off){q.grip=null;return}const G=q.grip||{};if(q.feet&&q.fw>.98){for(const k of SIDES)G[k]={x:q.feet[k].x,z:q.feet[k].z,ox:0,oz:0};q.grip=G;return}for(const k of SIDES){const a=K.footOf(P,k),x=p.x+(a.x*c+a.z*s)*tall,z=p.z+(a.z*c-a.x*s)*tall,g=G[k]||(G[k]={x,z,ox:0,oz:0});
    if(a.y<.09){g.ox=g.x-x;g.oz=g.z-z;const d=Math.hypot(g.ox,g.oz),m=.17*tall;if(d>m){g.ox*=m/d;g.oz*=m/d}}else{const e=Math.exp(-dt*16);g.ox*=e;g.oz*=e}
    g.x=x+g.ox;g.z=z+g.oz;if(Math.abs(g.ox)+Math.abs(g.oz)>.002){const X=(g.x-p.x)/tall,Z=(g.z-p.z)/tall;K.setFoot(P,k,{...a,x:X*c-Z*s,z:X*s+Z*c})}}q.grip=G}
// both hands at places of the figure's own space, in heights of the student; the elbows find their bend
const LU=.1115,LF=.0975,to=V(),el=V(),pole=V(),UP=V(0,1,0);
function hands(q,P,L,Rt,low=-.8){const o={chestQ:P.q.Spine02.clone(),hipsQ:P.q.Hips.clone(),legL:{u:[0,-1,0],f:[0,-1,0]},legR:{u:[0,-1,0],f:[0,-1,0]}},c=Math.atan2(2*(P.q.Spine02.y*P.q.Spine02.w),1);for(const[n,k,at]of[[1,'L',L],[-1,'R',Rt]]){const sh=K.jointAt(P,(n>0?'Left':'Right')+'Arm');to.set(...at).sub(sh);const r=Math.min(to.length(),(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+r*r)/(2*r),h=Math.sqrt(Math.max(0,LU*LU-x*x));pole.set(n*.9,low,-.15).applyAxisAngle(UP,c);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);o['arm'+k]={u:el.toArray(),f:to.clone().multiplyScalar(r).sub(el).toArray()}}
  const hip=P.hip.clone();K.build(q.B||=K.newPose(),o);for(const n of SIDES)for(const b of['Shoulder','Arm','ForeArm','Hand'])P.q[n+b].copy(q.B.q[n+b]);P.hip.copy(hip)}
const ARMS=SIDES.flatMap(s=>['Shoulder','Arm','ForeArm','Hand'].map(b=>s+b));
// falling through the air: arms and legs row
const flail=(A,t)=>{const s=Math.sin(t*15),c=Math.cos(t*15);return K.build(A,{hip:[0,0,0],hips:[14,0,s*4],chest:[-4,s*8,0],head:[-16,0,0],armL:{u:[.8,.55+s*.25,c*.35],f:[.4,.9,c*.3]},armR:{u:[-.8,.55-s*.25,-c*.35],f:[-.4,.9,-c*.3]},legL:{u:[.16,-.9,.35+s*.4],f:[.05,-.85,-.35+s*.2]},legR:{u:[-.16,-.9,.35-s*.4],f:[-.05,-.85,-.35-s*.2]}})};
/* Draws a student. p: x,y,z, vx,vz; face: the angle to look at while slow; mood 1 cheers, -1 is sad; air: 0..1 through a jump, or 'fall'; slip: seconds since slipping (falls on the belly);
   hold(q,P): the game puts the hands somewhere; sit: on a chair that is .4 high; tilt: leaning [x,z] in radians. */
function drawMan(q,p,dt,t){const tall=(p.tall||1)*SIZE,sp=Math.hypot(p.vx||0,p.vz||0),slip=p.slip>=0;q.at.visible=true;q.at.scale.setScalar(p.tall||1);q.at.position.set(p.x,p.y||0,p.z);
  const want=p.face!==undefined&&sp<1||p.stare?p.face??0:sp>.3?Math.atan2(p.vx,p.vz):q.yaw,off=wrap(want-q.yaw);q.yaw=q.fresh?want:wrap(q.yaw+clamp(off*(1-Math.exp(-dt*16)),-dt*(p.spin||14),dt*(p.spin||14)));q.at.rotation.y=q.yaw;
  const c=Math.cos(q.yaw),n=Math.sin(q.yaw),vf=((p.vx||0)*n+(p.vz||0)*c)/tall,vl=((p.vx||0)*c-(p.vz||0)*n)/tall,v=Math.hypot(vf,vl),P=q.P,k=(n,v,r)=>{const o=q[n]||0;q[n]=q.fresh?v:o+(v-o)*(1-Math.exp(-dt*r))};
  k('turn',clamp(-off*1.2,-.7,.7),16);k('run',vf>.85&&Math.abs(vl)<vf*1.1?1:0,13);q.ph+=dt*mix(Math.min(4.2,v/K.stepLen(v)),K.gait(Math.max(v,.05)).f,q.run);K.step(P,q.ph,vl,vf);if(q.run>.01)K.blend(P,K.run(q.A,{v,ph:q.ph,t:t+q.i,turn:q.turn,push:p.push||0}),q.run);k('sf',vf,18);k('sl',vl,18);
  const fly=p.air!==undefined&&p.air!==null,loose=fly||slip||!!p.sit;plant(q,P,p,tall,dt,loose);grip(q,P,p,tall,dt,loose);
  k('air',fly&&p.air!=='fall'?1:0,fly?30:18);k('fall',p.air==='fall'?1:0,14);if(fly&&p.air!=='fall')q.airT=p.air;if(q.air>.01)K.blend(P,K.jump(q.A,clamp(q.airT||0),v>1?1:0),q.air);if(q.fall>.01)K.blend(P,flail(q.A,t+q.i),q.fall);
  k('mood',p.mood>0&&!loose&&sp<.4?1:0,8);k('blue',p.mood<0&&!loose&&sp<.4?1:0,6);if(q.mood>.01)K.blendPart(P,K.cheer(q.A,t+q.i*.4,1),ease(q.mood),false);if(q.blue>.01)K.blendPart(P,K.sad(q.A,t),ease(q.blue),false);
  if(q.mood>.01){const h=Math.abs(Math.sin((t+q.i*.4)*7))*.0;P.hip.y+=h}
  k('sit',p.sit?1:0,16);if(q.sit>.01)K.blend(P,K.build(q.A,{hip:[0,-.125,-.03],hips:[-6,0,0],chest:[1+Math.sin(t*2+q.i)*1.5,0,0],head:[-2,Math.sin(t*1.3+q.i*2)*10,0],armL:{u:[.3,-.9,.3],f:[-.12,-.42,.9]},armR:{u:[-.3,-.9,.3],f:[.12,-.42,.9]},legL:{at:[.1,.052,.165]},legR:{at:[-.1,.052,.165]}}),q.sit);
  // hands go to what they hold, and let go of it, without a jump
  k('grab',p.hold?1:0,p.hold?14:10);if(p.hold)q.holding=p.hold;if(q.grab>.01&&q.holding){const was=q.grab<.99&&ARMS.map(b=>P.q[b].clone());q.holding(q,P);if(was)ARMS.forEach((b,i)=>P.q[b].copy(was[i].slerp(P.q[b],q.grab)))}
  if(slip){const s=p.slip,l=ease(s/.32);K.build(q.A,{hip:[0,0,0],hips:[4,0,0],chest:[-10,0,0],head:[-34,0,0],armL:{u:[.55,.85,.15],f:[.3,1,.1]},armR:{u:[-.55,.85,.15],f:[-.3,1,.1]},legL:{u:[.16,-1,-.1],f:[.1,-.8,-.5-Math.sin(s*14)*.3]},legR:{u:[-.16,-1,-.1],f:[-.1,-.8,-.5+Math.sin(s*14)*.3]}});K.blend(P,q.A,l);q.tip.rotation.set(l*1.45,0,0);q.tip.position.y=mix(.43,.075,ease(s/.38))*SIZE+Math.sin(clamp(s/.38)*PI)*.16}
  else{const a=p.tilt||[0,0];q.tip.rotation.set(a[0],0,a[1]);q.tip.position.y=.43*SIZE}
  K.put(P,q.st.bones);q.fresh=false}
const soften=q=>{q.fresh=true;q.feet=q.grip=null;q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*SIZE,0);q.mood=q.blue=q.air=q.fall=q.sit=0;q.at.visible=false};
const lighten=(i=0)=>{const q=men[i];if(!q)return;lightStudent(q.st,shapes);setTimeout(lighten,60,i+1)};

/* ---------- the screen on top ---------- */
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;store('Mute',on?'1':'0');$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
let shake=0,banner=0,best=0,beaten=false,slow=0,hint='',hintT=0,seen=new Set(),known=false,title=true,G=null,paused=false;
function say(a,b='',l){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=l||(b.length>8?1.9:1.3)}
const pops=[0,1,2,3,4].map(()=>{const e=document.createElement('div');e.className='pop';document.body.append(e);return{e,l:0,p:V()}}),sh=V();
function pop(t,x,y,z,c='#fff'){const p=pops.find(p=>p.l<=0)||pops.reduce((a,b)=>a.l<b.l?a:b);p.l=.9;p.p.set(x,y,z);p.e.textContent=t;p.e.style.color=c}
const touchy=()=>document.body.classList.contains('touch');
function teach(k,l=6){if(known||seen.has(k))return;seen.add(k);hint=k;hintT=l}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},HEART='<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>';
function hud(dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));if(G.lives!==undefined)set('life',G.lives+'/'+(G.full||3),()=>{const n=Math.max(G.lives,G.full||3);$('hearts').innerHTML=HEART.repeat(n);[...$('hearts').children].forEach((h,i)=>h.classList.toggle('gone',i>=G.lives));$('hearts').setAttribute('aria-label',G.lives+' hearts left')});
  D.hud(G,dt);if(D.act&&G.ready!==undefined)set('act',Math.round(clamp(G.ready)*40),v=>{$('bact').style.setProperty('--k',v/40*100+'%');$('bact').classList.toggle('ready',v>=40)});
  if(hintT>0&&(hintT-=dt)<=0)hint='';set('hint',hint&&banner<=0?D.HINT[hint](touchy()):'',v=>{$('hint').hidden=!v;$('hint').textContent=v});
  for(const p of pops){if(p.l<=0)continue;p.l-=dt;sh.copy(p.p);sh.y+=(.9-p.l)*.8;sh.project(camera);const w=p.e.offsetWidth/2+6;p.e.style.transform=`translate(${Math.round(clamp((sh.x+1)/2*innerWidth,w,innerWidth-w))}px,${Math.round(clamp((1-sh.y)/2*innerHeight,60,innerHeight-30))}px) translate(-50%,-50%) scale(${(1+Math.max(0,p.l-.75)*2.5).toFixed(2)})`;p.e.style.opacity=clamp(p.l*4)}
  if(best&&!beaten&&G.score>best){beaten=true;pop('New best!',camLook.x,2.5,camLook.z,'#ffd23a');sound('good')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
let pickAt=0;function offer(){$('banner').classList.remove('on');banner=0;$('cards').innerHTML='';G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${D.ICON[k]}</svg><b></b><span></span>`;b.children[1].textContent=D.POWERS[k].n;b.lastChild.textContent=D.POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;clearInput();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},350);pickAt=performance.now()}
function choose(k){if(performance.now()-pickAt<350&&!QS.has('test'))return;$('pick').hidden=true;clearInput();focus();G.choose(k);sound('power')}
function finish(){const[head,info]=D.over(G);sound(G.happy?'win':'over');const n=G.score,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;known=true;hint='';$('hint').hidden=true;$('banner').classList.remove('on');$('endwhy').textContent=head;store('Taught','1');if(!HOST&&better)store('Best',n);
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},900);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},3000)}

/* ---------- controls ---------- */
const I={mx:0,mz:0,act:false,held:false},down=new Set(),MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},ACT=['Space','ShiftLeft','ShiftRight','KeyE','KeyJ'];let acts=0,held=0,stick=null,mouseOn=null;
function clearInput(){down.clear();acts=held=0;stick=mouseOn=null;$('stick').hidden=true;$('bact').classList.remove('on')}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MOVE[c]||ACT.includes(c);
  if(!$('start').hidden||!$('end').hidden){const b=$('start').hidden?$('again'):$('go');if((c==='Enter'||c==='Space')&&!b.disabled&&!b.hidden){e.preventDefault();if(!e.repeat)b.click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&e.key&&G.offer[n])choose(G.offer[n]);else if(/Arrow(Left|Right|Up|Down)/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(mine)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}
  if(D.plain?c==='Space'||/^Shift/.test(c):ACT.includes(c)){acts++;held++}if(MOVE[c]&&!D.plain)down.add(c)});
addEventListener('keyup',e=>{down.delete(e.code);if(ACT.includes(e.code))held=0});
const playing=()=>G.phase!=='over'&&G.phase!=='pick',view=$('view');
addEventListener('blur',()=>{clearInput();if(G&&playing()&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&playing()&&!title)pause(true)});
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id){stick.x=e.clientX;stick.y=e.clientY}});
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(paused||title)return;if(D.plain){if(e.pointerType!=='mouse')document.body.classList.add('touch');return}if(e.pointerType==='mouse'){if(!e.button){acts++;held=1}}else{document.body.classList.add('touch');if(!stick){stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)}}});
for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(stick&&stick.id===e.pointerId)stick=null;else if(e.pointerType==='mouse')held=0});
{const b=$('bact');b.hidden=!D.act;b.textContent=D.act||'';b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||title)return;b.setPointerCapture(e.pointerId);b.classList.add('on');acts++;held=1});for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>{b.classList.remove('on');held=0});b.addEventListener('contextmenu',e=>e.preventDefault())}
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||!playing()||title))return;paused=on;$('paused').hidden=!on;clearInput();D.halt&&D.halt(on);if(!on)focus()}
let input=()=>{let x=0,z=0;for(const c of down){x+=MOVE[c][0];z+=MOVE[c][1]}if(stick){const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=Math.hypot(dx,dy);if(d>8){const k=Math.min(1,d/42)/d;x=dx*k;z=dy*k}$('stick').hidden=false;$('stick').style.transform=`translate(${stick.x0}px,${stick.y0}px)`;const k=Math.min(1,42/(d||1));$('stick').firstChild.style.transform=`translate(${dx*k}px,${dy*k}px)`;
    // a thumb that wanders off takes the ring along
    if(d>62){stick.x0+=dx*(1-62/d);stick.y0+=dy*(1-62/d)}}else $('stick').hidden=true;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}I.mx=x;I.mz=z;I.act=acts>0;I.held=held>0;acts=0;return I};

/* ---------- drawing one moment ---------- */
const cam=V(),camLook=V();let jumpCam=true,rate=4.5;
function look(G,dt,t){const s=D.shot(G,t,camera.aspect,title),k=jumpCam||title?1:1-Math.exp(-dt*(s.rate||rate));cam.lerp(P3.set(...s.p),k);camLook.lerp(P3.set(...s.l),k);jumpCam=false;shake=Math.max(0,shake-dt*1.7);const e=CALM?0:shake*shake*.5;camera.position.set(cam.x+J(e),cam.y+J(e),cam.z);camera.fov=s.fov;camera.lookAt(camLook.x+J(e),camLook.y+J(e),camLook.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(!D.still)sunAt(camLook.x,camLook.z,D.deep?Math.round(camLook.y*4)/4:0)}
function draw(G,dt,t){look(G,dt,t);D.draw(G,dt,t,title);bits(dt);R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold_=false;const from=new Map();
function happened(e){if(e.k==='pick')offer();else if(e.k==='over')finish();else if(e.k==='count')sound('tick');D.happened(e,G)}
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places. The buttons are asked about only when a step is due, so no press gets lost
function advance(dt){clock+=paused?0:dt;if(D.clock&&!title&&!paused){slow=0;G.step(D.clock(G,dt),input());for(const e of G.events.splice(0))happened(e)}else if(!title&&!paused){slow=Math.max(0,slow-dt);left=Math.min(left+dt*(slow>0?.25:1),.1);let first=true;while(left>=1/60-1e-6){for(const o of D.things(G))from.set(o,[o.x,o.y||0,o.z]);const i=first?input():{...I,act:false};first=false;G.step(1/60,i);left-=1/60;for(const e of G.events.splice(0))happened(e)}if(from.size>400)from.clear();if(G.phase!=='over'&&!G.hush)music(D.SONG,G.fast||1)}
  const k=clamp(left*60),l=[];if(!title&&!hold_&&!paused)for(const o of D.things(G)){const f=from.get(o);if(!f||Math.hypot(o.x-f[0],(o.y||0)-f[1],o.z-f[2])>1.1)continue;l.push([o,o.x,o.y,o.z]);o.x=mix(f[0],o.x,k);o.z=mix(f[2],o.z,k);if(o.y!==undefined)o.y=mix(f[1],o.y,k)}
  draw(G,paused?0:dt,clock);if(!title)hud(paused?0:dt);for(const[o,x,y,z]of l){o.x=x;o.y=y;o.z=z}}
function frame(n){requestAnimationFrame(frame);if(hold_||!G||men.length<D.men)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){for(const k in FLY)FLY[k].l.length=0;puffs.length=0;left=slow=shake=0;hint='';jumpCam=true;from.clear();for(const p of pops){p.l=0;p.e.style.opacity=0}for(const q of men)soften(q);for(const k in shown)delete shown[k];D.wipe&&D.wipe()}
function begin(){best=HOST?HOST.best||0:+store('Best')||0;known=best>0||store('Taught')==='1';title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=true;document.body.classList.add('live');seen=new Set();G=D.newGame();wipe();beaten=false;beat=0;$('banner').classList.remove('on');banner=0;G.start();clearInput();paused=false;$('paused').hidden=true;focus();was=performance.now()}
const k={THREE,R,scene,camera,hemi,sun,sunAt,mesh,flat,RINGS,men,drawMan,hands,puff,fling,burst,confetti,swarm,say,pop,teach,set,sound,starG,soften,HEART,get title(){return title},get paused(){return paused},get held(){return hold_},get audio(){return AC&&{AC,out,tune}},get G(){return G},shake(v){shake=Math.max(shake,v)},slow(v){slow=v},cut(){jumpCam=true},cam,camLook,M4,compose:(x,y,z,rx,ry,rz,sx,sy=sx,sz=sx)=>M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz)),S3.set(sx,sy,sz))};
try{mute(muted);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.12);fetchLooks([HOST&&HOST.look||LOOK,...MATES].slice(0,D.men));D.build(k);early(R,scene,camera);bar(.2);let n=0;await Promise.all([HOST&&HOST.look||LOOK,...MATES].slice(0,D.men).map((l,i)=>man(l,i).then(()=>bar(.2+.7*++n/D.men))));if(D.dressed)D.dressed(k);
  G=D.pose();await programs(R,scene,camera);draw(G,.016,0);
  // everything is drawn once now, so nothing has to be prepared in the middle of a game
  const hid=[];scene.traverse(o=>{if(!o.visible&&!(o.isMesh&&o.isSkinnedMesh)&&!men.some(q=>{let p=o.parent;while(p){if(p===q.st.root)return true;p=p.parent}return o===q.st.root})){hid.push(o);o.visible=true}});for(const s in FLY)fling(s,0,-9,0,'#fff',1,.1,1);puff(0,-9,0,'#fff',1,1);bits(.001);await programs(R,scene,camera);R.render(scene,camera);hid.forEach(o=>o.visible=false);for(const s in FLY)FLY[s].l.length=0;puffs.length=0;bar(1);for(const q of men)soften(q);jumpCam=true;draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus();setTimeout(lighten,250)}
catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}
// for the tests in tools/party: stop the clock and step it by hand
if(QS.has('test'))window[D.test]={get G(){return G},set G(g){wipe();$('pick').hidden=true;G=g;for(const e of G.events.splice(0))happened(e)},THREE,begin,advance,I,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame:D.newGame,men,choose,k,D,known:v=>{known=v},hold:v=>{hold_=v},set auto(f){input=f},get tier(){return tier},pace};
return k}
