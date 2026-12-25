/* What several 3D arcade games share: the picture, students who walk, sound and music, controls, the screens on top, and keeping up on slow computers.
   A game brings its rules (a file without any picture) and draws its own world. It calls arcade({...}) once and gets everything back in one object.
   Games that use it: see grow-kit in bump.js. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251713';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251713';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251713';
import * as K from './rumble-pose.js?v=202612251713';
export {THREE,K};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,near=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r)),J=n=>(Math.random()-.5)*n,any=a=>a[Math.floor(Math.random()*a.length)];
export const turnTo=(a,b,r,dt)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*(1-Math.exp(-dt*r))};
export const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647);
export const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif',CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
try{HOST&&HOST.look}catch(e){}   // the site closes a game that has not asked for the student 1.5 seconds after its page loaded
export const TEST=QS.has('test');
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
export const myLook=()=>HOST&&HOST.look||LOOK;
const SKIN=['#f3c9a5','#e2ad82','#c98d5f','#a87047','#85512f','#5f3a24'],HAIRC=['#2a1c14','#4a2f1d','#8a5a2e','#d9a441','#1c1a22','#b0452a'],PAINT=['#ff5a4d','#2f7fd6','#2aa39c','#ffc62e','#8b5bd0','#ff8fb0','#f4f1ea','#4fae5a'];
export const classmate=(r=Math.random)=>{const p=l=>l[Math.floor(r()*l.length)],c=p(PAINT);return{skin:p(SKIN),hair:p(['A','B','D','F','G','H','J','M']),hairc:p(HAIRC),eyes:p('ABCFIJ'),eyec:p(['#5a3a22','#3f7a4a','#3a6ea8']),brows:p('AFHIL'),nose:p('ABCDEFGH'),mouth:p('FGHL'),hat:null,eyewear:r()<.2?{m:'round',c:{}}:null,extra:null,top:{m:p(['tee','hoodie','polo','varsity','jersey','sweater']),c:{main:c,trim:c==='#f4f1ea'?'#ff5a4d':'#ffffff'}},bottom:{m:p(['jeans','joggers','shorts','cargos']),c:{main:p(['#2f4f80','#2a2d38','#5c6b70','#7a5a3a'])}},shoes:{m:'sneakers',c:{main:p(PAINT),sole:'#ffffff',lace:'#22242c'}}}};

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
export function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
export const join=ps=>mergeGeometries(ps.flat(9)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r,h,n=16)=>new THREE.ConeGeometry(r,h,n),ring=(r,t,n=32,arc=TAU)=>new THREE.TorusGeometry(r,t,8,n,arc),tube=(pts,r,n=24,m=7)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,m);
export function slab(w,h,d,r=.06,b=.02){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
export const flatSlab=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-PI/2);          // w wide, h high, d deep, lying down
export const moved=(g,x,y,z,ry=0,s=1)=>g.clone().scale(s,s,s).rotateY(ry).translate(x,y,z);
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c};
export const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
export const matte=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,...o}),solid=matte(),shiny=matte({roughness:.28,metalness:.15});

/* ---------- people ---------- */
export const FEET={legL:{at:[.1,.068,-.01],out:10},legR:{at:[-.1,.068,-.02],out:10}};
export const wait=(P,t,s=0)=>K.build(P,{hip:[Math.sin(t*.8+s)*.008,-.014+Math.sin(t*2+s)*.002,0],hips:[2,0,0],chest:[4,Math.sin(t*.6+s)*4,0],head:[2,Math.sin(t*.7+s*2)*9,Math.sin(t*.5+s)*3],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.4,-.9,.1],f:[-.2,-.8,.5]},...FEET});
export const hold=(P,up=0)=>K.build(P,{hip:[0,-.012,0],hips:[0,0,0],chest:[-3,0,0],head:[2,0,0],armL:{u:[.5,-.8,.42],f:[-.2,.1+up,1]},armR:{u:[-.5,-.8,.42],f:[.2,.1+up,1]},...FEET});       // both hands in front, carrying something
export const wave=(P,t)=>K.build(P,{hip:[0,-.014,0],hips:[2,0,0],chest:[2,0,3],head:[-2,0,4],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.86,.1,.3],f:[-.3+Math.sin(t*8)*.28,.95,.2]},...FEET});
export const grab=(P,k)=>K.build(P,{hip:[0,-.03-k*.05,0],hips:[10+k*10,0,0],chest:[18+k*20,0,0],head:[8+k*6,0,0],armL:{u:[.34,-.8,.5+k*.2],f:[-.05,-.35,.95]},armR:{u:[-.34,-.8,.5+k*.2],f:[.05,-.35,.95]},...FEET});

/* o: id, name, title, intro, go, size (how tall a student is), tint (night sky of the screens), step/draw/event/hud/start/title callbacks; see the games */
export async function arcade(o){
  const D=document,$=id=>D.getElementById(id),A={o,THREE,K,$},css=D.createElement('style');
  const dark=o.dark||'18,24,52';css.textContent=`@font-face{font-family:Anton;src:url(${o.font||'art/rumble/anton.woff2'}) format('woff2');font-display:swap}
*{box-sizing:border-box}[hidden]{display:none!important}
html,body{margin:0;height:100%;overflow:hidden;color:#fff;font:600 16px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid #fff;outline-offset:3px}
#view{position:fixed;inset:0;touch-action:none}#view canvas{display:block;width:100%;height:100%}
.hud{visibility:hidden}.live .hud{visibility:visible}
#top{position:fixed;left:0;right:0;top:0;height:58px;padding:0 100px 0 12px;display:flex;align-items:center;gap:18px;pointer-events:none;z-index:2;font:400 27px/1 Anton,Impact,sans-serif;white-space:nowrap}#top>*{text-shadow:0 2px 0 rgba(${dark},.75),0 0 8px rgba(${dark},.55);font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:6px}#top img{height:36px;width:36px;object-fit:contain;background:rgba(255,255,255,.92);border-radius:9px;padding:2px}#top .big{font-size:37px}#top .low{color:#ffb0a6}#top .end{margin-left:auto}
.bar{width:min(190px,22vw);height:16px;border-radius:8px;background:rgba(${dark},.6);overflow:hidden;border:3px solid #fff;flex:none}.bar i{display:block;height:100%;background:#ffc62e;width:0}
.tools{position:fixed;right:9px;top:8px;display:flex;gap:6px;z-index:2}.tools button{width:37px;height:37px;border-radius:10px;background:rgba(${dark},.6);padding:9px}.tools svg{width:19px;height:19px;display:block;fill:currentColor}#mute[aria-pressed=true]{color:#ff8b98}#mute[aria-pressed=true] .w{display:none}#mute:not([aria-pressed=true]) .x{display:none}
#banner{position:fixed;left:50%;top:17%;width:max-content;max-width:min(92vw,720px);text-align:center;text-wrap:balance;pointer-events:none;opacity:0;transform:translate(-50%,10px);transition:opacity .2s,transform .2s;padding:10px 26px 13px;border-radius:16px;background:rgba(${dark},.86);z-index:3}#banner.on{opacity:1;transform:translate(-50%,0)}#banner b{display:block;font:400 clamp(26px,4.6vw,44px)/1.12 Anton,Impact,sans-serif}#banner span{font-size:clamp(15px,2vw,20px)}#banner.good{background:#12713a}#banner.bad{background:#a81f2b}
#arrow{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px;background:#ffc62e;clip-path:polygon(50% 4%,96% 60%,68% 60%,68% 96%,32% 96%,32% 60%,4% 60%);pointer-events:none;z-index:1;will-change:transform}
#hint{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:min(calc(100vw - 32px),36em);background:#fff;color:#1b2240;border-radius:12px;padding:9px 18px;text-align:center;font-size:clamp(14px,1.8vw,18px);text-wrap:balance;pointer-events:none;z-index:2}
.pop{position:fixed;left:0;top:0;font:400 25px/1 Anton,Impact,sans-serif;white-space:nowrap;pointer-events:none;z-index:1;text-shadow:0 2px 0 #1b2240,2px 0 0 #1b2240,-2px 0 0 #1b2240,0 -2px 0 #1b2240}
#stick{position:fixed;left:0;top:0;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:4px solid rgba(255,255,255,.75);background:rgba(${dark},.25);pointer-events:none;z-index:2}#stick i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:#fff}
.over{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:16px;background:rgba(${dark},.84);text-align:center;overflow:auto;z-index:5}.over h1,.over h2{margin:0;font:400 clamp(34px,7vw,64px)/1.05 Anton,Impact,sans-serif}.over h2{font-size:clamp(24px,4.4vw,38px)}.over p{margin:0;max-width:40em;text-wrap:balance}
.btn{border-radius:12px;background:#ffc62e;color:#1b2240;font:400 22px/1 Anton,Impact,sans-serif;padding:14px 30px;flex:none}.btn:disabled{opacity:.6;cursor:default}
#load{width:200px;height:6px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}#bar{height:100%;width:4%;background:#ffc62e;transition:width .3s}
#start{justify-content:space-between;background:linear-gradient(rgba(${dark},.72),rgba(${dark},0) 30%,rgba(${dark},0) 56%,rgba(${dark},.93) 80%)}#start h1{text-shadow:0 3px 0 rgba(${dark},.6)}#start .foot{display:flex;flex-direction:column;align-items:center;gap:12px}
#cards{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;max-width:940px}.card{width:176px;border-radius:16px;background:#fff;color:#1b2240;padding:10px 12px 12px;font:600 14px/1.3 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center}.card img{width:84px;height:74px;object-fit:contain}.card b{font:400 20px/1.1 Anton,Impact,sans-serif}.card span{flex:1}.card em{font:400 18px/1 Anton,Impact,sans-serif;background:#178a43;color:#fff;border-radius:9px;padding:7px 14px;margin-top:4px}.card:disabled{cursor:default;background:#dfe3ee;color:#565f7d}.card:disabled em{background:#a9b1c7;color:#28304e}.card:not(:disabled):hover,.card:focus-visible{background:#fff3c9;outline:4px solid #ffc62e}
@media (max-aspect-ratio:4/5){#top{gap:11px;font-size:18px;padding-left:9px}#top .big{font-size:25px}#top img{height:30px;width:30px}.card{width:min(94vw,360px);display:grid;grid-template-columns:58px 1fr auto;text-align:left;padding:7px 12px;gap:0 10px;align-items:center}.card img{width:58px;height:52px;grid-row:1/3}.card b{align-self:end}.card span{grid-column:2;align-self:start;font-size:13px}.card em{grid-column:3;grid-row:1/3;margin:0;font-size:16px;padding:7px 9px}#cards{gap:7px}}
@media (max-height:460px){#top{height:44px;font-size:18px}#top .big{font-size:24px}#top img{height:30px;width:30px}.tools{top:4px}#banner{top:13%;padding:6px 20px 8px}#hint{bottom:8px;font-size:14px;padding:6px 12px}#start p{display:none}.over{gap:8px;padding:8px}#cards{gap:7px}.card{width:150px;padding:6px 7px;font-size:12px;gap:2px;line-height:1.2}.card img{width:56px;height:44px}.card b{font-size:16px}.card em{font-size:15px;padding:5px 10px;margin-top:2px}.btn{padding:10px 22px;font-size:19px}.over h2{font-size:23px}}`+(o.css||'');D.head.append(css);
  await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);   // signs are painted with it
  D.body.insertAdjacentHTML('afterbegin',`<div id="view"></div><div id="top" class="hud"></div>
<div class="tools hud"><button id="mute" aria-label="Turn sound off"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="w" d="M15 8a5 5 0 0 1 0 8M17.5 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/><path class="x" d="m15 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.4"/></svg></button><button id="pausebtn" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>
<div id="arrow" class="hud" hidden></div><div id="hint" class="hud" hidden></div><div id="banner" aria-live="polite"></div><div id="pops"></div><div id="stick" class="hud" hidden><i></i></div>${o.html||''}
<div class="over" id="pick" hidden><h2 id="pickt"></h2><p id="picks"></p><div id="cards"></div><button class="btn" id="pickgo" hidden></button></div>
<div class="over" id="paused" hidden><h2>Paused</h2><button class="btn" id="resume">Keep going</button></div>
<div class="over" id="end" hidden><h2 id="endtitle"></h2><h1 id="endscore"></h1><p id="endinfo"></p><button class="btn" id="again" hidden>Play again</button></div>
<div class="over" id="start"><h1></h1><div class="foot"><p></p><button class="btn" id="go" disabled>Loading</button><div id="load"><div id="bar"></div></div></div></div>`);
  $('start').querySelector('h1').textContent=o.name;$('start').querySelector('p').textContent=o.intro;

  /* the picture */
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
  const scene=new THREE.Scene(),sky=new THREE.Color(o.sky||'#9ad7f5');scene.background=sky;if(o.fog)scene.fog=new THREE.Fog(sky,...o.fog);
  const camera=new THREE.PerspectiveCamera(40,1.6,.1,400),hemi=new THREE.HemisphereLight(o.light?.[0]||'#ffffff',o.light?.[1]||'#c7b9a0',o.light?.[2]||1.7),sun=new THREE.DirectionalLight(o.light?.[3]||'#fff1d6',o.light?.[4]||2.6);
  const reach=o.shade||8;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:reach*7});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(hemi,sun,sun.target);
  A.sunAt=(x,z,s=1,y=0)=>{const c=sun.shadow.camera,q=reach*s;if(c.right!==q){Object.assign(c,{left:-q,right:q,top:q,bottom:-q,far:q*7});c.updateProjectionMatrix()}const g=q*2/(sun.shadow.mapSize.x||1024);x=Math.round(x/g)*g;z=Math.round(z/g)*g;sun.target.position.set(x,y,z);sun.position.set(x-q*1.3,y+q*2.6,z+q*1.1)};A.sunAt(0,0);
  const mesh=(g,m=solid,into=scene,shadow=true)=>{const q=new THREE.Mesh(g,m);q.castShadow=shadow;q.receiveShadow=true;into.add(q);return q};
  const glowT=texture(canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}));
  const blobT=texture(canvas(64,64,x=>{const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(20,16,40,.5)');g.addColorStop(1,'rgba(20,16,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
  Object.assign(A,{R,scene,camera,hemi,sun,mesh,glowT,sky});
  const pv=V();A.onScreen=(x,y,z)=>{pv.set(x,y,z).project(camera);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
  // where a point of the screen meets the ground
  const ray=new THREE.Raycaster(),flat=new THREE.Plane(V(0,1,0),0);A.ground=(x,y,h=0)=>{flat.constant=-h;ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);const p=V();return ray.ray.intersectPlane(flat,p)?p:null};A.ray=(x,y)=>{ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);return ray};

  /* bits that fly: soft puffs and crumbs */
  const PN=140,puffs=[],pg=new THREE.BufferGeometry(),pA=new Float32Array(PN*3),pC=new Float32Array(PN*4),pS=new Float32Array(PN);pg.setAttribute('position',new THREE.BufferAttribute(pA,3));pg.setAttribute('tint',new THREE.BufferAttribute(pC,4));pg.setAttribute('size',new THREE.BufferAttribute(pS,1));
  const pM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'}),pP=new THREE.Points(pg,pM);pP.frustumCulled=false;pP.renderOrder=5;scene.add(pP);
  A.puff=(x,y,z,c='#ffffff',size=.3,l=.6,v=.4,up=.3,a=.6)=>{if(puffs.length<PN)puffs.push({x,y,z,vx:J(v*2),vy:up+J(v),vz:J(v*2),c:new THREE.Color(c),s:size,l,t:l,a})};
  const CN=150,crumbs=[],cM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.4,.6),new THREE.MeshLambertMaterial(),CN);cM.frustumCulled=false;cM.count=0;for(let i=0;i<CN;i++)cM.setColorAt(i,col.set('#fff'));scene.add(cM);
  A.crumb=(x,y,z,c='#ffffff',v=1,s=.05,floor=.02,up=1)=>{if(crumbs.length<CN)crumbs.push({x,y,z,vx:J(v*2),vy:up*(.6+Math.random())*v,vz:J(v*2),c:new THREE.Color(c),s:s*(.7+Math.random()*.6),l:1,r:Math.random()*6,floor})};
  A.burst=(x,y,z,cs,n=14,v=1.6,s=.06,floor=.02)=>{for(let i=0;i<n;i++)A.crumb(x+J(.2),y,z+J(.2),any(cs),v,s,floor)};
  const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V();
  A.put=(im,i,x,y,z,ry=0,s=1,rx=0,rz=0)=>im.setMatrixAt(i,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz)),typeof s==='number'?S3.setScalar(s):S3.set(...s)));
  A.many=(g,n,m=solid,shadow=true)=>{const q=new THREE.InstancedMesh(g,m,n);q.castShadow=shadow;q.receiveShadow=true;q.count=0;q.frustumCulled=false;scene.add(q);return q};
  function bits(dt){let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.9)}pg.setDrawRange(0,q);for(const k in pg.attributes)pg.attributes[k].needsUpdate=true;
    let n=0;for(let i=crumbs.length;i--;){const s=crumbs[i];s.l-=dt;if(s.l<=0){crumbs.splice(i,1);continue}s.vy-=7*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<s.floor){s.y=s.floor;s.vx*=.5;s.vz*=.5;s.vy=0}s.r+=dt*7;A.put(cM,n,s.x,s.y,s.z,s.r*1.3,s.s*Math.min(1,s.l*4),s.r);cM.setColorAt(n++,s.c)}cM.count=n;cM.visible=n>0;cM.instanceMatrix.needsUpdate=true;cM.instanceColor.needsUpdate=true}

  /* a student: go(dt,vx,vz) walks with feet that keep pace with the ground, then show(t) draws. arms: a pose for the upper body; act: a whole pose for a moment */
  const SIZE=o.size||1.65;A.SIZE=SIZE;
  const UPW=V(0,1,0);let asked=false;   // the graphics card starts with the scene while the first student is on the way
  A.person=async(look,light=true)=>{fetchLooks([look]);if(!asked){asked=true;early(R,scene,camera)}const st=await makeStudent();await st.set(look,breath);st.root.scale.setScalar(SIZE);st.root.visible=false;scene.add(st.root);if(light)lightStudent(st,shapes);
    const p={st,root:st.root,P:K.newPose(),A:K.newPose(),B:K.newPose(),L:K.newPose(),F:K.newPose(),x:0,y:0,z:0,yaw:0,v:0,ph:0,s:Math.random()*9,arms:0,up:0,jump:0,kind:'',back:false,twist:0,T:K.newPose(),
      go(dt,vx,vz,r=13){const v=Math.hypot(vx,vz);p.x+=vx*dt;p.z+=vz*dt;p.v=near(p.v,v,18,dt);if(v>.05)p.yaw=turnTo(p.yaw,Math.atan2(vx,vz),r,dt);p.ph=(p.ph+(p.back?-1:1)*K.gait(Math.max(.3,p.v/SIZE)).f*dt+1)%1;
        // somebody who looks one way and moves another: the legs turn with the way, and step backward when it goes back
        let d=v>.3?Math.atan2(Math.sin(Math.atan2(vx,vz)-p.yaw),Math.cos(Math.atan2(vx,vz)-p.yaw)):0;p.back=Math.abs(d)>(p.back?1.4:1.75);if(p.back)d-=Math.sign(d)*PI;p.twist=near(p.twist,d,16,dt)},
      legs(P){if(Math.abs(p.twist)>.02){K.blend(p.T,P,1);const q=new THREE.Quaternion().setFromAxisAngle(UPW,p.twist),h=new THREE.Quaternion().setFromAxisAngle(UPW,p.twist*.5);for(const b in p.T.q)p.T.q[b].premultiply(b==='Hips'?h:q);K.blendPart(P,p.T,1,true)}return P},
      // kind names what the pose f(P,t) is for; from one kind to the next the old pose fades into the new one
      show(t,dt=0,f=null,kind=''){const v=p.v/SIZE;let P;if(f)P=f(p.P,t);else{P=K.run(p.P,{v,ph:p.ph,t});if(v<.3)K.blend(P,wait(p.A,t,p.s),1-v/.3)}if(p.arms>.01)K.blendPart(P,hold(p.B,p.up),p.arms,false);
        if(kind!==p.kind){p.kind=kind;p.jump=1;K.blend(p.F,p.L,1)}if(p.jump>0){K.blend(P,p.F,ease(p.jump));p.jump-=dt*6}K.blend(p.L,P,1);
        st.root.visible=true;st.root.position.set(p.x,p.y,p.z);st.root.rotation.y=p.yaw;K.put(P,st.bones)},
      hand(s,out=V()){return st.bones[s+'Hand'].getWorldPosition(out)}};return p};

  /* sound */
  let AC=null,out=null,tune=null,muted=false,beatAt=0,beat=0;try{muted=localStorage[o.id+'Mute']==='1'}catch(e){}
  function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
  const tone=A.tone=(f,to,len,vol=.2,type='sine',at=0,into=out)=>{if(!AC)return;const t=AC.currentTime+at,q=AC.createOscillator(),g=AC.createGain();q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);q.connect(g).connect(into);q.start(t);q.stop(t+len+.02)};
  const hiss=A.hiss=(f,to,len,vol=.2,q=1,at=0)=>{if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.6);s.stop(t+len+.02)};
  const notes=A.notes=(l,d=.07,len=.2,v=.13,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
  const SOUND={no:()=>notes([196,185],.09,.12,.12,'square'),coin:()=>notes([988,1319],.06,.2,.1,'sine'),buy:()=>notes([523,659,784,1047],.06,.2,.13),good:()=>notes([659,784,988],.08,.22,.14),bad:()=>notes([330,262],.16,.3,.16,'sawtooth'),pick:()=>{tone(420,560,.08,.16,'triangle')},put:()=>{tone(420,300,.07,.18,'triangle');hiss(900,500,.05,.12)},tick:()=>tone(1200,1180,.04,.08,'sine'),win:()=>notes([523,659,784,1047,1319],.1,.4,.15),over:()=>notes([392,494,587,784],.14,.5,.15),...(o.sounds?.(A)||{})};
  const last={};A.sound=(k,gap=30,...a)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;if(AC)SOUND[k](...a)};
  function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage[o.id+'Mute']=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
  // a light tune of its own for every game: chords (steps above A3), speed, and how busy the melody is
  const CH=o.music?.chords||[[0,4,7,12],[5,9,12,17],[7,11,14,19],[0,4,7,12]],hz=n=>220*2**(n/12);
  function music(){if(!AC||muted||paused||!playing())return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const m=o.music||{},len=60/((m.speed||104)*(A.rush||1))/2;
    while(beatAt<AC.currentTime+.12){const i=beat%16,h=CH[Math.floor(beat/16)%CH.length],d=beatAt-AC.currentTime,r=Math.sin((beat%128+(m.seed||0)*31)*12.9898)*43758.5453,u=r-Math.floor(r);if(i%8===0)tone(hz(h[0]-12),hz(h[0]-12),len*3.4,.2,'triangle',d,tune);if(i%8===4)tone(hz(h[2]-12),hz(h[2]-12),len*2.6,.13,'triangle',d,tune);if(i%4===2){tone(hz(h[1]),hz(h[1]),len*.7,.05,'triangle',d,tune);tone(hz(h[2]),hz(h[2]),len*.7,.05,'triangle',d,tune)}
      if(i%2===0?u>(m.calm||.25):u>.78){const n=h[Math.floor(u*89)%4]+12;tone(hz(n),hz(n),len*1.9,.09,m.voice||'sine',d,tune);tone(hz(n)*2,hz(n)*2,len*.6,.02,'sine',d,tune)}beat++;beatAt+=len}}

  /* the screens on top */
  let banner=0,best=0;const shown={},pops=[];
  const set=A.set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
  A.stat=(k,v,cls='')=>{if(v==='1 points')v='1 point';let e=$('s-'+k);if(!e){e=D.createElement('div');e.id='s-'+k;$('top').append(e)}set('s-'+k,v+'|'+cls,()=>{e.innerHTML=v;e.className=cls;e.hidden=v===''})};
  A.say=(a,b='',kind='',secs=0)=>{const e=$('banner');e.innerHTML='<b></b><span></span>';e.firstChild.textContent=a;e.lastChild.textContent=b;e.className='on '+kind;banner=secs||(b?2.6:1.6)};
  // an arrow at the edge of the screen toward a place that is out of sight; no place, no arrow
  A.arrow=p=>{let on=false,a,b;if(p){[a,b]=A.onScreen(...p);const m=34,t=84,l=innerHeight-96;on=a<8||a>innerWidth-8||b<60||b>innerHeight-8;if(on){const cx=innerWidth/2,cy=innerHeight/2,r=Math.atan2(b-cy,a-cx)+PI/2,k=1+Math.sin(performance.now()/160)*.1;$('arrow').style.transform=`translate(${Math.max(m,Math.min(innerWidth-m,a))}px,${Math.max(t,Math.min(l,b))}px) rotate(${r}rad) scale(${k})`}}set('arrow',on,v=>{$('arrow').hidden=!v})};
  A.hint=s=>set('hint',banner>0&&!o.hintstays?'':s||'',v=>{$('hint').hidden=!v;$('hint').textContent=v});
  A.pop=(s,x,y,z,c='#fff',big=1)=>{if(pops.length>16)return;const e=D.createElement('div');e.className='pop';e.textContent=s;e.style.color=c;e.style.fontSize=25*big+'px';$('pops').append(e);pops.push({e,x,y,z,t:0})};
  A.touch=()=>D.body.classList.contains('touch');A.wide=()=>camera.aspect>.95;A.best=()=>best;
  function overlay(dt){for(let i=pops.length;i--;){const q=pops[i];q.t+=dt;if(q.t>1){q.e.remove();pops.splice(i,1);continue}const[x,y]=A.onScreen(q.x,q.y,q.z);q.e.style.transform=`translate(${x.toFixed(1)}px,${(y-q.t*46).toFixed(1)}px) translate(-50%,-50%)`;q.e.style.opacity=clamp((1-q.t)*3)}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
  // pictures taken from the models, for cards and lists
  A.PIC={};A.pics=l=>{R.setPixelRatio(1);R.setSize(160,140,false);const old=R.toneMappingExposure;for(const k in l){const[g,m,yaw=.5,tilt=.45,zoom=1]=Array.isArray(l[k])?l[k]:[l[k]],s=new THREE.Scene(),q=new THREE.Mesh(g,m||solid);g.computeBoundingSphere();const b=g.boundingSphere,w=b.radius*1.02/zoom,c=new THREE.OrthographicCamera(-w*1.14,w*1.14,w,-w,.01,b.radius*20);s.add(q,new THREE.HemisphereLight('#ffffff','#c9b59a',2.2));const d=new THREE.DirectionalLight('#fff',2.2);d.position.set(-1,3,2);s.add(d);c.position.copy(b.center).add(V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(b.radius*6));c.lookAt(b.center);R.setClearColor(0,0);R.render(s,c);A.PIC[k]=R.domElement.toDataURL()}R.toneMappingExposure=old;resize()};
  /* cards to pick from, or a shop: list of {k,pic,n,d,tag,off}. pick(k) gets the choice; returning a new list keeps the screen open. more: [label, what happens] */
  let pickAt=0,cardList=[],cardDo=null;
  A.cards=(title,sub,list,pick,more)=>{cardDo=pick;const fill=l=>{cardList=l;$('cards').innerHTML='';for(const c of l){const b=D.createElement('button');b.className='card';b.dataset.k=c.k;b.disabled=!!c.off;b.innerHTML=(c.pic?`<img alt="" src="${A.PIC[c.pic]}">`:'')+'<b></b><span></span>'+(c.tag!==undefined?'<em></em>':'');b.querySelector('b').textContent=c.n;b.querySelector('span').textContent=c.d;if(c.tag!==undefined)b.querySelector('em').textContent=c.tag;b.onclick=()=>chosen(c.k);$('cards').append(b)}};A.fillCards=(l,s)=>{fill(l);if(s!==undefined)$('picks').innerHTML=s};
    $('pickt').textContent=title;$('picks').innerHTML=sub;fill(list);$('pickgo').hidden=!more;if(more){$('pickgo').textContent=more[0];$('pickgo').onclick=()=>{if(performance.now()-pickAt<350&&!TEST)return;A.closeCards();more[1]()}}$('banner').classList.remove('on');banner=0;letGo();$('pick').hidden=false;pickAt=performance.now()};
  const chosen=k=>{if(performance.now()-pickAt<450&&!TEST)return;const c=cardList.find(c=>c.k===k);if(!c||c.off)return;cardDo(k)};A.chosen=chosen;
  A.closeCards=()=>{$('pick').hidden=true;focus()};A.picking=()=>!$('pick').hidden;

  /* controls: A.stick is where to go (x right, y down, up to 1 long), from keys, a finger or the held mouse */
  const view=$('view'),keys=new Set(),focus=()=>{try{window.focus()}catch(e){}};let paused=false,G=null,title=true,finger=null;A.stick={x:0,y:0};A.keys=keys;
  const playing=()=>G&&!title&&!paused&&G.phase!=='over'&&$('pick').hidden;A.playing=playing;
  const letGo=()=>{keys.clear();finger=null;$('stick').hidden=true;o.lift&&o.lift()};
  function steer(){let x=0,y=0;const h=(...l)=>l.some(k=>keys.has(k));if(h('KeyA','ArrowLeft'))x--;if(h('KeyD','ArrowRight'))x++;if(h('KeyW','ArrowUp'))y--;if(h('KeyS','ArrowDown'))y++;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}
    if(!n&&finger&&o.stick){if(finger.mouse&&o.center){const[a,b]=o.center();x=(finger.x-a)/90;y=(finger.y-b)/90}else{x=(finger.x-finger.ox)/46;y=(finger.y-finger.oy)/46}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}else if(l<.16)x=y=0;if(!finger.mouse){$('stick').hidden=false;$('stick').style.transform=`translate(${finger.ox}px,${finger.oy}px)`;$('stick').firstChild.style.transform=`translate(${x*36}px,${y*36}px)`}}A.stick.x=x;A.stick.y=y}
  view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType!=='mouse')D.body.classList.add('touch');if(!playing())return;if(o.tap&&o.tap(e.clientX,e.clientY,e)===true)return;if(!finger){finger={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,mouse:e.pointerType==='mouse'};try{view.setPointerCapture(e.pointerId)}catch(e){}}});
  view.addEventListener('pointermove',e=>{A.mouse=[e.clientX,e.clientY];if(finger&&finger.id===e.pointerId){finger.x=e.clientX;finger.y=e.clientY;const f=finger,d=Math.hypot(f.x-f.ox,f.y-f.oy);if(!f.mouse&&d>70){f.ox+=(f.x-f.ox)*(1-70/d);f.oy+=(f.y-f.oy)*(1-70/d)}}o.drag&&playing()&&o.drag(e.clientX,e.clientY,e)});
  const up=e=>{if(finger&&finger.id===e.pointerId){finger=null;$('stick').hidden=true}o.lift&&o.lift(e)};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(/^(Arrow|Space)/.test(c)&&!D.activeElement?.matches('button'))e.preventDefault();if(e.repeat)return;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}
    if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(!G)return;
    if(!$('pick').hidden){const n=/^(Digit|Numpad)[1-9]$/.test(c)?+c.slice(-1):0;if(n&&cardList[n-1])chosen(cardList[n-1].k);else if((c==='Enter'||c==='Space')&&!$('pickgo').hidden&&D.activeElement?.className!=='card'){e.preventDefault();$('pickgo').click()}return}
    if(!playing())return;keys.add(c);o.key&&o.key(c,e)});
  addEventListener('keyup',e=>{keys.delete(e.code);o.keyup&&o.keyup(e.code)});
  addEventListener('blur',()=>{letGo();if(playing())pause(true)});D.addEventListener('visibilitychange',()=>{if(D.hidden&&playing())pause(true)});
  function pause(on){if(on&&!playing())return;paused=on;letGo();$('paused').hidden=!on;if(!on)focus()}
  $('go').onclick=()=>begin();$('again').onclick=()=>begin();$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);

  /* the end: o.result() gives {title, score text, info} */
  let ended=false;
  function finish(){if(ended)return;ended=true;const n=Math.round(G.score),mine=G,better=n>best,r=o.result(G),info=r.info;if(!HOST&&better)try{localStorage[o.id+'Best']=n}catch(e){}letGo();A.closeCards();A.sound(r.won?'win':'over');
    setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endtitle').textContent=r.title;$('endscore').textContent=n.toLocaleString('en-US')+' '+(o.unit||(n===1?'point':'points'));$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;$('again').hidden=!!HOST;if(!HOST)setTimeout(()=>$('again').focus(),300)},r.after??1900);
    if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
    if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},(r.after??1900)+3200)}

  /* keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size */
  const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),1024],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),512],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
  const blobs=[];A.blob=(s=1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;scene.add(m);blobs.push(m);return m};A.shaded=()=>sun.castShadow;
  function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}
  function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();o.resize&&o.resize();pM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360)}addEventListener('resize',resize);
  // the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
  const noShade=lighter(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
  function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

  /* running */
  let was=0,left=0,clock=0,held=false,auto=null;const happened=e=>{o.event&&o.event(e);if(e.k==='over')finish()};
  function advance(dt){if(!paused)clock+=dt;steer();if(!title&&!paused){left=Math.min(left+dt,.1);while(left>=1/60-1e-6){left-=1/60;if(G.phase!=='over'&&$('pick').hidden){if(auto)auto(G,1/60);o.step?o.step(1/60):G.step(1/60)}for(const e of G.events.splice(0))happened(e)}music()}
    const q=paused?0:dt;o.draw(q,clock);bits(q);R.render(scene,camera);if(!title){o.hud&&o.hud(q);overlay(q)}}
  function frame(n){requestAnimationFrame(frame);if(held||!G)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
  function load(g){puffs.length=crumbs.length=0;for(const q of pops.splice(0))q.e.remove();left=banner=0;ended=false;$('banner').classList.remove('on');for(const k in shown)delete shown[k];$('pick').hidden=$('end').hidden=true;title=false;D.body.classList.add('live');G=A.G=g;o.begin&&o.begin(g);resize()}
  function begin(){audio();if(AC&&AC.state==='suspended')AC.resume();try{best=HOST?HOST.best||0:+localStorage[o.id+'Best']||0}catch(e){best=0}$('start').hidden=true;beat=0;load(o.newGame());paused=false;$('paused').hidden=true;focus();was=performance.now()}
  A.quality=quality;A.advance=advance;A.begin=begin;A.isTitle=()=>title;
  /* ready(): everything is built. All of it is drawn once now, so nothing has to be prepared in the middle of a game */
  A.bar=v=>{$('bar').style.width=v*100+'%'};
  A.ready=()=>ready().catch(A.failed);
  const ready=async()=>{mute(muted);if(matchMedia('(pointer:coarse)').matches)D.body.classList.add('touch');G=A.G=o.newGame();o.begin&&o.begin(G);quality(0);A.puff(0,0,0);A.crumb(0,0,0);const hid=[];scene.traverse(q=>{if(!q.visible&&!shapes.has(q)&&!q.isSkinnedMesh){hid.push(q);q.visible=true}});for(const m of[pP,cM])m.visible=true;await programs(R,scene,camera);R.render(scene,camera);for(const q of hid)q.visible=false;puffs.length=crumbs.length=0;title=true;A.bar(1);resize();o.draw(.016,0);R.render(scene,camera);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent=o.go||'Start';$('load').hidden=true;$('go').focus()};
  A.failed=e=>{console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()};
  // for the tests: stop the clock and step it by hand
  if(TEST)window[o.test]={A,get G(){return G},set G(g){load(g)},THREE,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame:o.newGame,hold:v=>{held=v},set auto(f){auto=f},get auto(){return auto},get tier(){return tier},pace,get title(){return title},set title(v){title=v},get clock(){return clock},set clock(v){clock=v}};
  return A}
