/* The look, the sound and the controls of Color Gate. What happens (the hops, the turning gates) is decided in gate-rules.js; this draws it.
   The student floats in a paint bubble in front of the pages of a giant sketchbook; y goes up, the pages stand behind. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260847';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260847';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260847';
import * as K from './rumble-pose.js?v=202612260847';
import {newGame,PAGES,PER,LAST,SEG} from './gate-rules.js?v=202612260847';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.gateBest||0}catch(e){}

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1.6,.5,220);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',1.9),sun=new THREE.DirectionalLight('#fff2da',2.3);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);   // the signs are painted with it
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries([ps].flat(6)),ball=new THREE.SphereGeometry(1,18,14),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=32,a=TAU)=>new THREE.TorusGeometry(r,t,10,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
// a block with round corners and edges: w wide, h high, d deep
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const starShape=(r,a=.5)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const q=i/10*TAU+PI/2,e=(i%2?a:1)*r;s[i?'lineTo':'moveTo'](Math.cos(q)*e,Math.sin(q)*e)}return s};
const starG=(r,d=.1)=>new THREE.ExtrudeGeometry(starShape(r),{depth:d,bevelThickness:.04,bevelSize:.04,bevelSegments:2}).translate(0,0,-d/2);
const move=(ps,x,y,z=0,s=1,ry=0)=>[ps].flat(6).map(g=>{g=g.clone();if(s!==1)g.scale(s,s,s);if(ry)g.rotateY(ry);return g.translate(x,y,z)});
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,...o}),solid=paint(),shiny=paint({roughness:.34}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const mesh=(ps,m=solid,cast=true,to=scene)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;to&&to.add(o);return o};
const PAL=['#ff5a4d','#ffc62e','#2f8bff','#23b26d','#a45cf0','#ff7f3f'],GOLD='#ffc62e';

/* ---------- copies of one shape ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[],WHITE=new THREE.Color('#fff');
function many(geo,mat,n,shadow=true,catches=shadow){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,WHITE);scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));m.setColorAt(this.n,c||WHITE);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
// scraps of paper that fly
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide,emissive:'#404040'}),170,false),CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'].map(c=>new THREE.Color(c));
const scrap=(x,y,z,c,v=5,size=.2,l=1.1,vx=0,vz=0,vy=0)=>{if(scraps.length<170)scraps.push({x,y,z,vx:vx+J(v*2),vy:vy+1+Math.random()*v,vz:vz+J(v*2),c:c.isColor?c:new THREE.Color(c),k:size*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const burst=(x,y,z,n,v=5,size=.2)=>{for(let i=0;i<n;i++)scrap(x+J(.5),y+J(.5),z+J(.5),CONFETTI[i%5],v,size)};
function drawScraps(dt){for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vy-=11*dt;s.vx*=1-dt*1.2;s.vz*=1-dt*1.2;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.k;scrapM.put(s.x,s.y,s.z,s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}}
// a sky all around: a below, c at the horizon, b above; n: how many stars
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:'uniform vec3 a,b,c;uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(d);vec3 k=q.y<0.?mix(c,a,smoothstep(0.,-.5,q.y)):mix(c,b,smoothstep(0.,.6,q.y));vec3 g=floor(q*80.),f=fract(q*80.)-.5;k+=n*step(.985,h(g))*smoothstep(.3,.05,length(f))*.8;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);

/* ---------- the student ---------- */
let me=null;
const copyPose=(a,b)=>{a.hip.copy(b.hip);for(const k in b.q)a.q[k].copy(b.q[k])};
async function student(l,size){const st=await makeStudent();try{await st.set(l||LOOK,breath)}catch(e){await st.set(LOOK,breath)}const at=new THREE.Group();at.add(st.root);st.root.scale.setScalar(size);scene.add(at);lightStudent(st,shapes);return{st,at,size,P:K.newPose(),A:K.newPose(),from:K.newPose(),move:'',mix:0,ph:0}}
// one move after another: a new one starts from the pose the student is in, so nothing jumps
function act(p,name,secs,dt,f){if(p.move!==name){copyPose(p.from,p.P);p.mix=p.move?1:0;p.move=name;p.secs=secs}f(p.P);p.mix=Math.max(0,p.mix-dt/p.secs);if(p.mix>0)K.blend(p.P,p.from,ease(p.mix));K.put(p.P,p.st.bones)}
const pose=(q,o)=>K.build(q,{hip:[0,0,0],hips:[0,0,0],chest:[0,0,0],head:[0,0,0],armL:{u:[.35,-.9,.1],f:[.15,-.8,.5]},armR:{u:[-.35,-.9,.1],f:[-.15,-.8,.5]},legL:{at:[.112,.068,.018],out:10},legR:{at:[-.112,.068,-.03],out:10},...o});
const breathe=(q,t,o={})=>{const b=Math.sin(t*2.2);return pose(q,{hip:[0,-.008+b*.003,0],chest:[3+b,0,0],head:[b*.6,Math.sin(t*.7)*6,0],armL:{u:[.4,-.9,.05+b*.02],f:[.16,-.92,.3]},armR:{u:[-.4,-.9,.05+b*.02],f:[-.16,-.92,.3]},...o})};
const hooray=(q,t)=>{const b=Math.abs(Math.sin(t*8)),w=Math.sin(t*8)*.12;return pose(q,{hip:[0,-.03+b*.02,0],chest:[-5,0,w*20],head:[-8,0,0],armL:{u:[.62,.75,.2],f:[.3+w,.95,.12]},armR:{u:[-.62,.75,.2],f:[-.3+w,.95,.12]},legL:{at:[.13,.068,.02],knee:[.25,0,1],out:12},legR:{at:[-.13,.068,-.02],knee:[-.25,0,1],out:12}})};
const falling=(q,t)=>pose(q,{hips:[-8,0,Math.sin(t*7)*7],chest:[-14,Math.sin(t*8)*10,0],head:[10,0,0],armL:{u:[.8,.5+Math.sin(t*13)*.3,Math.cos(t*13)*.4],f:[.5,.8,Math.cos(t*13)*.4]},armR:{u:[-.8,.5-Math.sin(t*13)*.3,-Math.cos(t*13)*.4],f:[-.5,.8,-Math.cos(t*13)*.4]},legL:{at:[.12,.13+Math.sin(t*11)*.05,.12*Math.sin(t*11)],pitch:30},legR:{at:[-.12,.13-Math.sin(t*11)*.05,-.12*Math.sin(t*11)],pitch:30}});

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.gateMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.gateMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.12,HUE=['#ff3f7a','#ffc21a','#2f7bff','#1fc48a'].map(c=>new THREE.Color(c)),HEX=HUE.map(c=>'#'+c.getHexString()),TH=.3;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:1,far:40});

/* ---------- the pages of the sketchbook: drawn once each, 12 metres high, and stacked ---------- */
const PH=12,PW=18,INK=['#8d87a8','#cfe6ff','#e8f2ea','#a8793f','#8a84ff'],PAPER=['#fbf6e6','#2a62b8','#2f5a4a','#f0d9a4','#221c4a'];
const wob=(x,pts,close)=>{x.beginPath();pts.forEach(([a,b],i)=>{const n=pts[(i+1)%pts.length];if(!i)x.moveTo(a,b);if(i<pts.length-1||close)x.quadraticCurveTo(a+(n[0]-a)*.5+J(5),b+(n[1]-b)*.5+J(5),n[0],n[1])});x.stroke()};
const DOODLE={
  sun:(x,r)=>{x.beginPath();x.arc(0,0,r*.5,0,TAU);x.stroke();for(let i=0;i<10;i++){const a=i/10*TAU;wob(x,[[Math.cos(a)*r*.65,Math.sin(a)*r*.65],[Math.cos(a)*r*.95,Math.sin(a)*r*.95]])}x.beginPath();x.arc(-r*.16,-r*.1,r*.05,0,TAU);x.arc(r*.16,-r*.1,r*.05,0,TAU);x.fill();x.beginPath();x.arc(0,r*.05,r*.22,.3,PI-.3);x.stroke()},
  cat:(x,r)=>{x.beginPath();x.ellipse(0,0,r*.6,r*.5,0,0,TAU);x.stroke();for(const s of[-1,1]){wob(x,[[s*r*.52,-r*.25],[s*r*.5,-r*.8],[s*r*.18,-r*.48]]);wob(x,[[s*r*.3,r*.12],[s*r*.85,r*.05]]);wob(x,[[s*r*.3,r*.2],[s*r*.82,r*.26]]);x.beginPath();x.arc(s*r*.22,-r*.08,r*.06,0,TAU);x.fill()}x.beginPath();x.arc(-r*.09,r*.16,r*.09,0,PI);x.arc(r*.09,r*.16,r*.09,PI,0,true);x.stroke()},
  rocket:(x,r)=>{wob(x,[[0,-r],[r*.34,-r*.4],[r*.34,r*.45],[-r*.34,r*.45],[-r*.34,-r*.4]],true);x.beginPath();x.arc(0,-r*.18,r*.16,0,TAU);x.stroke();for(const s of[-1,1])wob(x,[[s*r*.34,r*.05],[s*r*.7,r*.55],[s*r*.34,r*.42]]);wob(x,[[-r*.2,r*.5],[-r*.1,r*.85],[0,r*.6],[r*.1,r*.9],[r*.2,r*.5]])},
  house:(x,r)=>{x.strokeRect(-r*.6,-r*.1,r*1.2,r*.85);wob(x,[[-r*.8,-r*.05],[0,-r*.8],[r*.8,-r*.05]]);x.strokeRect(-r*.15,r*.3,r*.3,r*.45);x.strokeRect(r*.25,r*.1,r*.22,r*.22)},
  flower:(x,r)=>{for(let i=0;i<6;i++){x.beginPath();x.arc(Math.cos(i/6*TAU)*r*.34,-r*.35+Math.sin(i/6*TAU)*r*.34,r*.2,0,TAU);x.stroke()}x.beginPath();x.arc(0,-r*.35,r*.14,0,TAU);x.fill();wob(x,[[0,0],[r*.05,r*.45],[0,r*.95]]);x.beginPath();x.ellipse(r*.24,r*.5,r*.22,r*.1,-.5,0,TAU);x.stroke()},
  fish:(x,r)=>{x.beginPath();x.ellipse(0,0,r*.62,r*.36,0,0,TAU);x.stroke();wob(x,[[r*.58,0],[r,-r*.32],[r,r*.32]],true);x.beginPath();x.arc(-r*.3,-r*.08,r*.06,0,TAU);x.fill();for(let i=0;i<3;i++){x.beginPath();x.arc(-r*.05+i*r*.2,0,r*.16,-1,1);x.stroke()}},
  star:(x,r)=>{const p=[];for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,q=i%2?r*.38:r*.85;p.push([Math.cos(a)*q,Math.sin(a)*q])}wob(x,p,true)},
  spiral:(x,r)=>{x.beginPath();for(let i=0;i<80;i++){const a=i*.28,q=i/80*r*.85;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.stroke()},
  gear:(x,r)=>{x.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,q=(i%6<3?.85:.66)*r;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.stroke();x.beginPath();x.arc(0,0,r*.28,0,TAU);x.stroke()},
  plane:(x,r)=>{wob(x,[[-r,-r*.1],[r,-r*.5],[-r*.2,r*.5]],true);wob(x,[[r,-r*.5],[-r*.45,r*.12],[-r*.2,r*.5]])},
  sum:(x,r,i)=>{x.font=r*.62+'px '+FONT;x.textAlign='center';x.fillText(['7 x 8 = 56','a + b = c','1/2 + 1/4','12 : 3 = 4'][i%4],0,r*.2)},
  palm:(x,r)=>{wob(x,[[0,r*.9],[r*.08,r*.2],[r*.02,-r*.3]]);for(let i=0;i<5;i++){const a=-PI+i*PI/4;x.beginPath();x.moveTo(0,-r*.3);x.quadraticCurveTo(Math.cos(a)*r*.5,-r*.65+Math.sin(a)*r*.3,Math.cos(a)*r*.85,-r*.2+Math.sin(a)*r*.35);x.stroke()}},
  chest:(x,r)=>{x.strokeRect(-r*.7,-r*.1,r*1.4,r*.65);x.beginPath();x.moveTo(-r*.7,-r*.1);x.bezierCurveTo(-r*.7,-r*.75,r*.7,-r*.75,r*.7,-r*.1);x.stroke();x.strokeRect(-r*.1,-r*.18,r*.2,r*.26)},
  cross:(x,r)=>{const w=x.lineWidth;x.lineWidth=w*2.4;wob(x,[[-r*.5,-r*.5],[r*.5,r*.5]]);wob(x,[[r*.5,-r*.5],[-r*.5,r*.5]]);x.lineWidth=w},
  moon:(x,r)=>{x.beginPath();x.arc(0,0,r*.75,.6,TAU-.6);x.arc(r*.35,0,r*.55,TAU-1,1,true);x.closePath();x.stroke()},
  planet:(x,r)=>{x.beginPath();x.arc(0,0,r*.5,0,TAU);x.stroke();x.beginPath();x.ellipse(0,0,r*.95,r*.24,-.35,-.15,PI+.15);x.stroke()}};
const ON=[['sun','cat','house','flower','fish','star','spiral','plane'],['gear','rocket','plane','gear','house','spiral','rocket','star'],['sum','cat','sum','star','sum','spiral','flower','sum'],['palm','chest','cross','fish','sun','palm','star','cross'],['moon','planet','star','rocket','star','planet','spiral','star']];
const pageM=PAPER.map((c,k)=>new THREE.MeshStandardMaterial({roughness:.95,map:texture(canvas(1536,1024,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(40,20,60,.028)';x.fillRect(noise(i)*w,noise(i+.5)*h,2+noise(i+1)*(k===2?90:6),2+noise(i+2)*5)}
  x.lineWidth=3;if(k===0){x.strokeStyle='rgba(90,150,230,.35)';for(let i=0;i<16;i++){x.beginPath();x.moveTo(0,i*64+32);x.lineTo(w,i*64+32);x.stroke()}x.strokeStyle='rgba(255,90,110,.5)';x.beginPath();x.moveTo(170,0);x.lineTo(170,h);x.stroke()}
  if(k===1){for(let i=0;i<=48;i++){x.strokeStyle=i%4?'rgba(255,255,255,.08)':'rgba(255,255,255,.2)';x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}}
  if(k===3){x.setLineDash([26,20]);x.strokeStyle='rgba(200,60,50,.65)';x.lineWidth=8;x.beginPath();x.moveTo(300,h);x.bezierCurveTo(100,700,700,620,420,380);x.bezierCurveTo(260,220,980,260,300,0);x.stroke();x.setLineDash([])}
  if(k===4)for(let i=0;i<120;i++){x.fillStyle=['#fff','#ffe58a','#a8c8ff'][i%3];x.beginPath();x.arc(noise(i)*w,noise(i+99)*h,1+noise(i+7)*3.4,0,TAU);x.fill()}
  x.lineCap=x.lineJoin='round';x.lineWidth=k===2?9:7;const l=ON[k],cs=k===4?['#ff8fc0','#8fe0ff','#ffe58a','#a8ffce']:[INK[k]];l.forEach((n,i)=>{x.save();const col0=i%4,row=i>>2;x.translate(((col0<2?.045+col0*.15:.64+col0*.0+(col0-2)*.18)+.05)*w+(noise(i+k)-.5)*30+(col0<2?20:0),(row+.5)*h/2+(noise(i*3+k)-.5)*130);x.rotate((noise(i+k*9)-.5)*.5);x.strokeStyle=x.fillStyle=cs[i%cs.length];DOODLE[n](x,86+noise(i+k*2)*24,i);x.restore()})}))}));
const plain=PAPER.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95})),pagesO=[];for(let i=0;i<5;i++){const g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),pageM[0]);a.receiveShadow=true;const s=[-1,1].map(q=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(22,PH),plain[0]);o.position.x=q*(PW/2+11);o.receiveShadow=true;g.add(o);return o});g.add(a);scene.add(g);pagesO.push({g,a,s})}
// between two pages: the torn edge and the wire of the book
const edgeG=(()=>{const s=new THREE.Shape();s.moveTo(-31,-.5);for(let i=0;i<=124;i++)s.lineTo(-31+i*.5,.12+noise(i)*.3);s.lineTo(31,-.5);return new THREE.ShapeGeometry(s)})(),edges=PAPER.slice(0,4).map((c,k)=>{const g=new THREE.Group(),e=new THREE.Mesh(edgeG,plain[k]);e.position.z=.05;e.receiveShadow=true;const sh=new THREE.Mesh(edgeG,new THREE.MeshBasicMaterial({color:'#1a1430',transparent:true,opacity:.18}));sh.position.set(.05,.1,.03);const w=mesh(Array.from({length:40},(_,i)=>[part(ring(.42,.05,18,PI*1.5),'#cfd6e4',[(i-19.5)*1.15,0,.1],[0,PI/2,0]),part(rod(.1,.1,.04,14),'#2a2440',[(i-19.5)*1.15,-.36,.07],[PI/2,0,0]),part(rod(.1,.1,.04,14),'#2a2440',[(i-19.5)*1.15,.4,.03],[PI/2,0,0])]),shiny,true,null);g.add(sh,e,w);g.visible=false;scene.add(g);return g});

/* ---------- the gates: crayons, bent and straight ---------- */
const crayonM=paint({roughness:.38}),pipe=(c,r,a0,a1,z=0)=>{const g=part(new THREE.TorusGeometry(r,TH*.5,14,26,a1-a0),c,[0,0,z],[0,0,a0]);return[g,...[[a0,-1],[a1,1]].map(([a,s])=>part(ball,c,[Math.cos(a)*r,Math.sin(a)*r,z],[0,0,0],[TH*.5,TH*.5,TH*.5]))]},band=(r,a,z=0)=>part(new THREE.TorusGeometry(r,TH*.53,12,8,.1),'#fff8ea',[0,0,z],[0,0,a]);
// each color has its own white mark too, for students who mix up red and green: 0 plain, 1 dots, 2 stripes, 3 zigzag. A mark is made of dots and short lines along the crayon: [how far along, up or down, turned, dot?]
const marks=(k,len)=>{const n=Math.max(1,Math.round(len/(k===2?.2:.3))),l=[];if(k)for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*len;l.push(k===1?[u,0,0,1]:k===2?[u,0,PI/2,0]:[u,0,i%2?.85:-.85,0])}return l},markG=(d,w=TH*.5)=>d?part(ball,'#ffffff',[0,0,w],[0,0,0],[.062,.062,.03]):part(slab(.2,.055,.05,.02,.01),'#ffffff',[0,0,w+.004]);
const markRing=(k,r,a0,a1,w)=>marks(k,(a1-a0)*r).map(([u,,q,d])=>markG(d,w).rotateZ(q-PI/2).translate(r,0,0).rotateZ((a0+a1)/2+u/r)),markStick=(k,x0,x1)=>marks(k,x1-x0).map(([u,,q,d])=>markG(d).rotateZ(q).translate((x0+x1)/2+u,0,0));
const wheelRing=r=>HEX.map((c,i)=>{const g=.07/r*1.6;return[...markRing(i,r,i*TAU/4+.48,(i+1)*TAU/4-.44),...pipe(c,r,i*TAU/4+g,(i+1)*TAU/4-g),band(r,i*TAU/4+.3),band(r,(i+1)*TAU/4-.4)]});
const stickC=(c,x0,x1)=>[...markStick(HEX.indexOf(c),x0+.45,x1-.5),part(new THREE.CapsuleGeometry(TH*.5,x1-x0-TH,6,14).rotateZ(PI/2),c,[(x0+x1)/2,0,0]),part(rod(TH*.53,TH*.53,.1,16).rotateZ(PI/2),'#fff8ea',[x0+.32,0,0]),part(rod(TH*.53,TH*.53,.1,16).rotateZ(PI/2),'#fff8ea',[x1-.38,0,0])];
const stripG=join([0,1,2,3].map(i=>[stickC(HEX[i],i*SEG+.05,(i+1)*SEG-.05)]));
const views=new Map();
function build(o){const g=new THREE.Group(),spin=[];if(o.k==='ring')for(const[r,s]of o.rings){const m=mesh(wheelRing(r),crayonM,true,null);g.add(m);spin.push([m,s])}
  else if(o.k==='cross'){const m=mesh([HEX.map((c,i)=>stickC(c,.12,o.r+TH*.5).map(q=>q.rotateZ(i*TAU/4))),part(rod(.26,.26,.42,20),'#fff8ea',[0,0,0],[PI/2,0,0]),part(rod(.14,.14,.48,20),'#2a2440',[0,0,0],[PI/2,0,0])],crayonM,true,null);m.position.x=o.x;g.add(m);spin.push([m,1])}
  else for(const[e,s]of o.rows){const m=new THREE.Group();m.position.y=e;for(let i=-3;i<3;i++){const q=new THREE.Mesh(stripG,crayonM);q.castShadow=true;q.position.x=i*SEG*4;m.add(q)}g.add(m);spin.push([m,s])}
  g.position.y=o.y;scene.add(g);return{g,spin}}
const drop=v=>{scene.remove(v.g);v.g.traverse(q=>{if(q.isMesh&&q.geometry!==stripG)q.geometry.dispose()})};
const star=many(starG(.26,.1),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.5}),8);
// where a new color waits: a splash of four colors
const mixG=many(join(HEX.map((c,i)=>part(new THREE.SphereGeometry(.24,16,12,i*TAU/4,TAU/4),c))),shiny,8),shelf=many(join([part(slab(2.6,.2,.7,.08,.04),'#ff9fb8',[0,0,0]),part(slab(.9,.21,.71,.08,.04),'#6fa8ff',[-.86,0,0]),box('#ffffff',-.38,0,0,.06,.205,.72)]),solid,3);
const bub=new THREE.Mesh(new THREE.SphereGeometry(.68,32,24),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color()},a:{value:1}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform vec3 c;uniform float a;void main(){float d=clamp(dot(normalize(n),normalize(v)),0.,1.),f=pow(1.-d,1.7);float s=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.66))));gl_FragColor=vec4(mix(c,vec3(1.),s*.9),(.24+f*1.1+s*.7)*a);\n#include <colorspace_fragment>\n}'}));scene.add(bub);
const badge=new THREE.Mesh(new THREE.TorusGeometry(.68,.065,12,44),new THREE.MeshBasicMaterial({toneMapped:false}));scene.add(badge);
const badgeMarks=HEX.map((c,k)=>{const o=new THREE.Mesh(k?join([0,1,2,3].map(i=>marks(k,k===1?.8:.6).map(([u,,q,d])=>markG(d,.05).scale(.8,.8,1).rotateZ(q-PI/2).translate(.68,0,0).rotateZ(i*PI/2+PI/4+u/.68)))):new THREE.BufferGeometry(),glow);o.visible=false;scene.add(o);return o});

/* ---------- the student's moves ---------- */
let camY=0,kick=0,shown0=new THREE.Color(),pulse=0,wob0=0,shake=0,push=0,byWas=0,turn0=0;
const swim=(q,t,k,v)=>{const b=Math.sin(t*3)*.05,u=ease(k);return pose(q,{hip:[0,-.02,0],hips:[6-u*8,0,b*30],chest:[4-u*10,b*60,0],head:[-6-u*6,0,0],armL:{u:[.7,mix(.35+b,-.75,u),.25],f:[.6,mix(.75,-.6,u),.3]},armR:{u:[-.7,mix(.35-b,-.75,u),.25],f:[-.6,mix(.75,-.6,u),.3]},legL:{at:[.11,mix(.2,.09,u)+b*.3,.06],knee:[.3,0,1],pitch:mix(20,46,u),out:12},legR:{at:[-.11,mix(.17,.09,u)-b*.3,-.03],knee:[-.3,0,1],pitch:mix(26,46,u),out:12}})};
function fresh(G){for(const v of views.values())drop(v);views.clear();camY=null;kick=pulse=shake=push=0;shown0.copy(HUE[G.color]);if(me)me.move=''}

/* ---------- one moment ---------- */
const pageAt=i=>Math.min(4,Math.floor(i/PER));
function draw(G,dt,t){const asp=camera.aspect,T=Math.tan(16*PI/180),H=Math.max(8.7,5.9/asp),d=H/2/T,y=title?1.2:G.y,mode=title?'title':G.won?'won':G.phase==='over'?'lost':G.mode;
  const pop=mode==='pop'||mode==='lost',by=byWas=pop?Math.max(G.floor,byWas-Math.min(9.5,Math.max(0,G.T-.1)*17)*dt):y,want=title?2.2:Math.max(by+1.1,G.floor+H*.24);if(camY===null||title)camY=want;camY+=(want-camY)*(1-Math.exp(-dt*(want>camY?4.5:3)));shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.13;camera.position.set(J(s)+Math.sin(t*.3)*.25,camY+J(s)+.35,d);camera.lookAt(0,camY,0);
  // the pages: seven gates each
  const edgeY=G.edges??=[],top=camY+H*.7,low=camY-H*.7;for(const o of G.gates)if(o.i%PER===0&&o.i)edgeY[o.i/PER-1]=o.floor+.35;const pg=v=>{let k=0;while(k<4&&edgeY[k]!==undefined&&v>edgeY[k])k++;return k};
  // each tile is one page's picture; where two pages meet, the lower one ends in a torn edge that lies over the upper one
  let n=0;const show=(k,a,b)=>{const from=k?edgeY[k-1]:-60;let v=from+Math.max(0,Math.floor((a-from)/PH))*PH;for(;v<b&&n<5;v+=PH){const q=pagesO[n++];q.g.visible=true;q.a.material=pageM[k];for(const m of q.s)m.material=plain[k];q.g.position.set(0,v+PH/2,-1.6)}};
  const k0=pg(low),k1=pg(top);for(let k=k0;k<=k1;k++)show(k,Math.max(low,k?edgeY[k-1]:-1e3),Math.min(top,k<4&&edgeY[k]!==undefined?edgeY[k]:1e6));for(;n<5;n++)pagesO[n].g.visible=false;
  // a tile sticks out over the next page, so the upper page is drawn in front of it from the edge on
  for(let i=0;i<5;i++){const q=pagesO[i];if(q.g.visible)q.g.position.z=-1.6+pageM.indexOf(q.a.material)*.12}
  edges.forEach((e,k)=>{e.visible=edgeY[k]!==undefined&&edgeY[k]>low-2&&edgeY[k]<top+2;if(e.visible)e.position.set(0,edgeY[k],-1.6+(k+1)*.12)});
  for(const o of G.gates){const near=o.y+o.half>low-2&&o.y-o.half<top+2;let v=views.get(o);if(!near){if(v){drop(v);views.delete(o)}continue}if(!v)views.set(o,v=build(o));for(const[m,q]of v.spin)if(o.k==='strip'){const L=SEG*4;m.position.x=(((o.at+o.w*q*G.t)%L)+L)%L}else m.rotation.z=(o.at+o.w*G.t)*q;
    if(!title){if(o.star&&!o.got)star.put(0,o.y,0,0,t*2.4,0,1+Math.sin(t*5)*.06);if(o.i>=G.n&&o.i<LAST-1){const r=o.next;mixG.put(0,r+.05+Math.sin(t*3)*.05,0,t*1.4,t*2,0,1)}}else if(o.star)star.put(0,o.y,0,0,t*2.4,0,1)}
  shelf.put(0,(title?.35:G.floor)-.88,0,0,0,0,1);
  // the bubble and the student in it
  const p=me;if(push>0){push-=dt;kick=Math.min(1,kick+dt/.13)}else kick=Math.max(0,kick-dt*3);shown0.lerp(HUE[G.color],1-Math.exp(-dt*12));pulse=Math.max(0,pulse-dt*3);wob0=Math.sin(t*11)*clamp(Math.abs(G.vy)*.012,0,.07);
  p.at.position.set(0,by-.55,0);turn0+=((mode==='won'?0:Math.sin(t*.7)*.35)-turn0)*(1-Math.exp(-dt*6));p.at.rotation.set(0,turn0,pop&&mode!=='lost'?Math.sin(G.T*9)*.3*(1-clamp(G.T)):0);
  if(mode==='won')act(p,'joy',.18,dt,q=>hooray(q,t));else if(pop)act(p,'fall',.14,dt,q=>falling(q,t));else act(p,'swim',.2,dt,q=>swim(q,t,kick,G.vy));
  const back=mode==='play'?clamp(G.T*5+(G.t>1?0:1)):title||mode==='won'?1:0;bub.visible=badge.visible=!pop;bub.position.set(0,by,0);bub.scale.set(1+wob0+pulse*.18,1-wob0+pulse*.18,1+pulse*.18).multiplyScalar(.4+.6*ease(Math.max(back,.01)));bub.material.uniforms.c.value.copy(shown0);badge.position.copy(bub.position);badge.scale.copy(bub.scale);badge.quaternion.copy(camera.quaternion);badge.material.color.copy(shown0);badgeMarks.forEach((o,k)=>{o.visible=k>0&&k===G.color&&badge.visible;if(o.visible){o.position.copy(badge.position);o.scale.copy(badge.scale);o.quaternion.copy(badge.quaternion)}});
  sky.visible=false;hemi.intensity=2.5;sun.intensity=1.7;sun.target.position.set(0,Math.round(camY*2)/2,-1);sun.position.set(-4,sun.target.position.y+9,10)}

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:106+G.n*.9,key:[0,3,-2,5,-4][G.page],lead:[0,4,7,11,7,4,9,7,0,4,7,12,11,7,4,2],bass:[0,9,5,7],shift:3,seed:71});
function happened(e,G){const c=HEX[G.color];switch(e.k){
  case'hop':push=.13;tone(330,560,.1,.13,'sine');hiss(900,1800,.06,.05);for(let i=0;i<3;i++)scrap(J(.5),G.y-.6,.2,c,1.6,.12,.5,0,1);break;
  case'land':tone(180,110,.06,.1);break;
  case'star':chord([988,1319],.18,.12,.05);for(let i=0;i<12;i++)scrap(J(.4),e.y,.1,'#ffd84a',4,.14,.8);break;
  case'gate':{pulse=1;const n=Math.min(G.streak,12);chord([392*2**(n/12),523*2**(n/12),659*2**(n/12)],.2,.12,.05);say(e.fast?'Quick!':'Through!','+'+e.p);for(let i=0;i<18;i++)scrap(J(.6),e.y,.1,HEX[i%4],4.5,.17,.8);break}
  case'page':say(PAGES[e.pg].n,e.heart?'+50, and a heart back':'+50');chord([523,659,784,1047],.28,.12,.09);hiss(500,2600,.45,.25,.7);burst(0,G.y+1,0,30,6);break;
  case'pop':shake=1;say(e.why==='slow'?'Too slow!':'Pop!',e.why==='slow'?'The paint dried up':'Only touch your own color');tone(900,140,.12,.3,'square');hiss(3000,500,.18,.3);for(let i=0;i<26;i++)scrap(J(.8),e.y+J(.8),.3,i%4?c:'#ffffff',6,.2,.7);break;
  case'back':shown0.copy(HUE[G.color]);tone(300,600,.16,.14);break;
  case'hurry':say('Hurry!','The paint is drying');chord([440,440],.12,.12,.16);break;
  case'won':say('Off the last page!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(0,G.y+1,.5,70,7,.24);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The whole book':innerWidth<560?`Gate ${G.n%PER+1} of ${PER}`:`${PAGES[G.page].n}, gate ${G.n%PER+1} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.n===0)return G.y<.3?P+' to hop up':'Wait for your own color, then hop through';if(G.n===1)return'Your bubble has a new color now!';return''};
const infoOf=G=>`${G.n} gate${G.n===1?'':'s'}, best streak ${G.longest}, ${G.stars} star${G.stars===1?'':'s'}, reached ${PAGES[G.page].n.toLowerCase()}`;
const overOf=G=>G.won?'You finished the book!':'Out of paint!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.gateBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('end').hidden=false;$('endtitle').textContent=overOf(G);$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},700);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},2400)}

/* ---------- controls: one button ---------- */
const keys=new Set(),fingers=new Set(),MINE=['Space','ArrowUp','ArrowDown','KeyW','Enter'];let paused=false,title=true,G=null,taps=0,hold=false;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MINE.includes(c);if(mine)e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled)$('go').click();return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden)$('again').click();return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}if(mine){keys.add(c);taps++}});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();fingers.clear();taps=0};
addEventListener('blur',()=>{letGo();pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse'){if(e.button)return}else document.body.classList.add('touch');fingers.add(e.pointerId);taps++});
const up=e=>fingers.delete(e.pointerId);addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase==='over'||title))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{const I={hold:keys.size>0||fingers.size>0,tap:taps>0};if(taps)taps--;return I};

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix()}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,clock=0;
function advance(dt){if(paused)dt=0;clock+=dt;if(!title&&dt>0){let left=dt;const I=input();while(left>1e-6){const s=Math.min(left,1/60);G.step(s,I);I.tap=false;left-=s;for(const e of G.events.splice(0)){if(e.k==='over')finish(G);happened(e,G)}}music(G)}
  draw(G,dt,clock);drawScraps(dt);for(const a of all)a.done();sky.position.copy(camera.position);R.render(scene,camera);if(!title)top(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,Math.max(0,ms/1000)));pace(ms)}
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.gateBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.GATE={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
