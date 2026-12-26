/* The look, the sound and the controls of Desk Dash. What happens (the jumps, the crashes, the flight) is decided in dash-rules.js; this draws it and plays the music.
   The student is as small as an eraser and skates to the right over five giant desks. The rules count in beats; one beat is U metres. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262039';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262039';
import {shadowShapes,lightStudent} from './student-light.js?v=202612262039';
import * as K from './rumble-pose.js?v=202612262039';
import {newGame,DESKS,LONG,LAST,ROOF} from './dash-rules.js?v=202612262039';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.dashBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.dashMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.dashMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.45,MIDH=.85,U=4.2,WALL=['#ffdf9e','#ffc2d2','#a8e4e8','#c8b4f8','#2c3266'].map(c=>new THREE.Color(c)),WALL2=['#ffb86a','#ff9ab8','#6cc6d8','#9a80ea','#1a1e48'].map(c=>new THREE.Color(c)),INKC=['#3a86ff','#ff5a7a','#12b8a0','#ff9a2e','#ffd35a'].map(c=>new THREE.Color(c));
Object.assign(sun.shadow.camera,{left:-13,right:13,top:11,bottom:-6,near:1,far:46});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU)),deskAt=x=>clamp(Math.floor(x/LONG),0,4);

/* ---------- the five desks ---------- */
const tile=(w,h,f)=>{const t=texture(canvas(w,h,f),true);return t},TL=[1,1,1,1,1];
const tops=[
  tile(512,512,(x,w)=>{x.fillStyle='#e8ac68';x.fillRect(0,0,w,w);for(let i=0;i<90;i++){x.fillStyle=i%2?'rgba(140,80,30,.10)':'rgba(255,230,180,.13)';x.fillRect(0,noise(i)*w,w,2+noise(i+1)*9)}x.strokeStyle='rgba(120,66,24,.35)';x.lineWidth=5;x.strokeRect(-9,2,w+18,w-4)}),
  tile(512,512,(x,w)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,w);for(let i=0;i<13;i++){x.fillStyle=PAL[i%6];const X=60+noise(i)*(w-120),Y=60+noise(i+.5)*(w-120),r=14+noise(i+1)*26;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();for(let j=0;j<5;j++){x.beginPath();x.arc(X+Math.cos(j*1.3+i)*r*1.4,Y+Math.sin(j*1.3+i)*r*1.4,r*.22,0,TAU);x.fill()}}}),
  tile(512,512,(x,w)=>{x.fillStyle='#3f7f96';x.fillRect(0,0,w,w);x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,w);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}}),
  tile(512,512,(x,w)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,w);x.fillStyle='#c9c2d8';for(let i=0;i<=4;i++)x.fillRect(i*128-2,0,5,w);x.fillStyle='#2a2440';for(const i of[1,2,3])x.fillRect(i*128-36,0,72,w*.56)}),
  tile(512,512,(x,w)=>{x.fillStyle='#5a3a2a';x.fillRect(0,0,w,w);for(let i=0;i<80;i++){x.fillStyle=i%2?'rgba(30,14,8,.16)':'rgba(255,200,140,.06)';x.fillRect(0,noise(i)*w,w,2+noise(i+1)*8)}x.fillStyle='#2f6a5a';x.fillRect(0,w*.2,w,w*.62);x.fillStyle='#e0b85a';x.fillRect(0,w*.2,w,6);x.fillRect(0,w*.82-6,w,6)})];
const plateG=new THREE.BoxGeometry(1,.8,8);{const p=plateG.attributes.position,n=plateG.attributes.normal,u=plateG.attributes.uv;for(let i=0;i<p.count;i++)if(n.getY(i)<.5)u.setXY(i,.02,.02)}
const plates=tops.map(t=>{const l=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.receiveShadow=true;m.visible=false;m.frustumCulled=false;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8*2),2));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0,0,1]),3));g.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]);m.geometry=g;scene.add(m);l.push(m)}return{l,n:0}});
// one piece of desk from a to b (metres): the top, and the front edge
function plate(k,a,b){const q=plates[k];if(q.n>=q.l.length||b-a<.02)return;const m=q.l[q.n++],p=m.geometry.attributes.position,u=m.geometry.attributes.uv,z0=-5.4,z1=1.9;[[a,0,z0],[a,0,z1],[b,0,z0],[b,0,z1],[a,0,z1],[a,-.9,z1],[b,0,z1],[b,-.9,z1]].forEach((v,i)=>p.setXYZ(i,...v));const s=7.3,f=[[a/s,1],[a/s,0],[b/s,1],[b/s,0],[a/s,.015],[a/s,0],[b/s,.015],[b/s,0]];f.forEach((v,i)=>u.setXY(i,...v));p.needsUpdate=u.needsUpdate=true;m.visible=true}
const edge=many(cube,new THREE.MeshStandardMaterial({roughness:.6}),30,false,true),EDGE=['#c07f3f','#e0d2bc','#2f6478','#cfc6e0','#3f2618'].map(c=>new THREE.Color(c)),legs=many(cube,new THREE.MeshStandardMaterial({roughness:.8}),30,false,false),DEEP=['#8a5a30','#a89a88','#244a5a','#8a80a8','#22140c'].map(c=>new THREE.Color(c));
// far behind: a wall with big soft dots that light up on the beat
const wallO=new THREE.Mesh(new THREE.PlaneGeometry(150,80),new THREE.ShaderMaterial({depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},x:{value:0},p:{value:0},n:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 a,b;uniform float x,p,n;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){vec3 c=mix(b,a,smoothstep(.3,.68,u.y));vec2 q=vec2(u.x*150.+x,u.y*80.)/5.2;vec2 i=floor(q),f=fract(q)-.5;float r=.1+.2*h(i)+.07*p;float e=smoothstep(r+.02,r-.02,length(f));c=mix(c,vec3(1.),e*(.10+.12*p*step(.5,h(i+3.)))*(1.-.6*n));float s=step(.93,h(i+7.));c=mix(c,vec3(1.,.95,.7),n*s*smoothstep(.09,.04,length(f)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));wallO.renderOrder=-5;scene.add(wallO);

/* ---------- the giant things behind the desk edge: they dance to the beat ---------- */
const pencil=(c,h,tip='#3a3f5a')=>[part(rod(.3,.3,h,6),c,[0,h/2,0]),part(new THREE.ConeGeometry(.3,.62,6),'#f2d2a4',[0,h+.31,0]),part(new THREE.ConeGeometry(.12,.25,6),tip,[0,h+.5,0])],mug=(c,r,h)=>[part(rod(r,r*.9,h,26),c,[0,h/2,0]),part(rod(r*.9,r*.9,.05,26),'#3a2a3a',[0,h+.0,0])];
const cubeN=(x,y,c,s,ry)=>[part(slab(1.5,1.5,1.5,.18,.08),c,[x,y,0],[0,ry,0])];
const BIG=[
  // math: a calculator, a protractor, blocks, a compass
  [[part(slab(2.6,3.9,.6,.3,.08),'#3a4a7a',[0,1.95,0],[-.12,0,0]),part(slab(2.1,.8,.1,.1,.03),'#c8f0b8',[0,3.15,.22],[-.12,0,0]),N(12,i=>part(slab(.42,.4,.14,.1,.03),i%4===3?'#ff9a2e':'#f4f6ff',[-.78+(i%4)*.52,2.2-Math.floor(i/4)*.6,.33+Math.floor(i/4)*.07],[-.12,0,0])),box('#3a4a7a',-.6,3.16,.29,.08,.4,.03),box('#3a4a7a',-.3,3.16,.29,.08,.4,.03)],[cubeN(0,.75,'#ff5a4d',1,.2),cubeN(1.6,.75,'#ffc62e',1,-.15),cubeN(.8,2.25,'#23b26d',1,.1),part(ring(.32,.09,20),'#ffffff',[.8,2.25,.82],[0,.1,0]),box('#ffffff',.15,.75,.8,.16,.8,.1,.2),box('#ffffff',1.5,.95,.82,.7,.15,.08,-.15),box('#ffffff',1.5,.62,.82,.7,.15,.08,-.15)],[part(ring(1.9,.28,40,PI),'#59b8ff',[0,.25,0]),box('#59b8ff',0,.22,0,4.2,.42,.4),N(11,i=>{const q=PI*(i+.5)/11;return box('#ffffff',Math.cos(q)*1.88,.25+Math.sin(q)*1.88,.28,.3,.06,.05,0,q)})]],
  // art: paint tubes, brushes in a glass, a palette
  [[mug('#59c0f0',.95,1.9),N(5,(i,q)=>{const x=Math.cos(q)*.45,z=Math.sin(q)*.4;return[bar(PAL[i],[x*.6,.8,z],[x*1.6,3.5+noise(i),z*1.2],.1,8),part(ball,['#8a5a38','#ff5a7a','#ffc62e','#23b26d','#a45cf0'][i],[x*1.7,3.9+noise(i),z*1.25],[0,0,-x*.3],[.17,.42,.17])]})],[N(3,i=>[part(slab(.95,2.1,.6,.2,.08),'#f4f6fa',[i*1.15-1.1,1.55,0],[0,0,(i-1)*-.1]),part(slab(.97,.9,.62,.16,.05),['#ff4d6e','#2fa0ff','#ffc62e'][i],[i*1.15-1.1,1.4,.02],[0,0,(i-1)*-.1]),part(rod(.24,.3,.42,14),'#3a3f5a',[(i*1.15-1.1)*1.02,.3,0])])],[part(rod(1.9,1.9,.2,40),'#d8a060',[0,1.8,0],[PI/2-.2,0,0],[1.15,1,.9]),N(6,(i,q)=>part(ball,PAL[i],[Math.cos(q+.5)*1.35,1.85+Math.sin(q+.5)*1.05,.26],[0,0,0],[.36,.32,.16])),part(rod(.3,.3,.24,20),'#8a5a30',[.1,1.7,.05],[PI/2-.2,0,0])]],
  // science: a flask, test tubes, a magnet
  [[part(new THREE.LatheGeometry([[0,0],[1.3,0],[1.35,.2],[.4,2.1],[.36,3.1],[.5,3.2]].map(([a,b])=>new THREE.Vector2(a,b)),30),'#d8f6ff'),part(new THREE.LatheGeometry([[0,.02],[1.36,.05],[1.4,.22],[.86,1.2],[0,1.2]].map(([a,b])=>new THREE.Vector2(a,b)),30),'#4de08a'),N(4,i=>part(ball,'#b8ffd0',[-.5+i*.36,.5+noise(i)*.5,1.08-noise(i)*.3],[0,0,0],[.13,.13,.07]))],[box('#c98a52',0,1.5,0,3.4,.25,.8),box('#c98a52',0,.15,0,3.4,.3,1),box('#c98a52',-1.6,.8,0,.2,1.5,.8),box('#c98a52',1.6,.8,0,.2,1.5,.8),N(4,i=>[part(new THREE.CapsuleGeometry(.27,1.9,6,14),'#e8f8ff',[-1.05+i*.7,1.6,0]),part(new THREE.CapsuleGeometry(.29,.9-i*.12,6,14),['#ff5a7a','#ffc62e','#59b8ff','#a45cf0'][i],[-1.05+i*.7,.95,0])])],[part(ring(1.15,.4,30,PI),'#e2433a',[0,1.8,0]),box('#e2433a',-1.15,1.25,0,.8,1.1,.8),box('#e2433a',1.15,1.25,0,.8,1.1,.8),box('#dfe6f4',-1.15,.4,0,.82,.75,.82),box('#dfe6f4',1.15,.4,0,.82,.75,.82)]],
  // music: a loudspeaker, a drum, a xylophone standing up
  [[part(slab(2.3,3.8,1.2,.2,.08),'#3a2f6a',[0,1.9,0]),part(rod(.85,.85,.12,32),'#8f80d8',[0,1.25,.62],[PI/2,0,0]),part(rod(.62,.62,.14,32),'#ff5fa8',[0,1.25,.65],[PI/2,0,0]),part(ball,'#ffd23a',[0,1.25,.7],[0,0,0],[.24,.24,.12]),part(rod(.45,.45,.12,28),'#8f80d8',[0,2.95,.62],[PI/2,0,0]),part(rod(.28,.28,.14,28),'#59e0ff',[0,2.95,.65],[PI/2,0,0])],[part(rod(1.45,1.45,1.5,34),'#ff5a4d',[0,1.05,0]),part(rod(1.5,1.5,.2,34),'#fff6e4',[0,1.85,0]),part(rod(1.52,1.52,.2,34),'#fff6e4',[0,.25,0]),N(12,(i,q)=>bar('#ffe58a',[Math.cos(q)*1.48,.35,Math.sin(q)*1.48],[Math.cos(q+.26)*1.48,1.75,Math.sin(q+.26)*1.48],.04,5)),bar('#c98a52',[-1.6,2.6,.3],[.3,2.05,.2],.08),part(ball,'#fff0d0',[.35,2.05,.2],[0,0,0],[.17,.17,.17])],[N(6,i=>part(slab(.5,3.4-i*.38,.25,.1,.04),PAL[i],[-1.5+i*.6,1.95,0])),box('#a8703f',0,2.75,-.2,3.9,.22,.2,0,-.12),box('#a8703f',0,1.15,-.2,3.9,.22,.2,0,.12)]],
  // the teacher's desk: a lamp, an apple, a globe
  [[part(rod(.95,1.05,.25,30),'#e2433a',[0,.13,0]),bar('#e2433a',[0,.2,0],[-.7,2.1,0],.1),bar('#e2433a',[-.7,2.1,0],[.5,3.6,0],.1),part(ball,GOLD,[-.7,2.1,0],[0,0,0],[.18,.18,.18]),part(new THREE.ConeGeometry(.95,1.1,30,1,true),'#e2433a',[.85,3.35,0],[0,0,.5]),part(ball,'#fff4b8',[1.02,3.05,0],[0,0,0],[.42,.42,.42])],[part(ball,'#e2263a',[0,1.15,0],[0,0,0],[1.25,1.15,1.2]),part(ball,'#ff6a70',[-.45,1.6,.88],[0,0,.5],[.2,.32,.12]),bar('#6a4326',[0,2.15,0],[.18,2.75,0],.08),part(ball,'#4fae4a',[.65,2.6,0],[0,0,.4],[.5,.2,.12])],[part(ball,'#3f9ae0',[0,2.1,0],[0,0,0],[1.3,1.3,1.3]),N(7,i=>part(ball,'#58c46a',[Math.cos(i*2.1)*.75,2.1+Math.sin(i*1.7)*.8,Math.sqrt(Math.max(.05,1.5-(Math.cos(i*2.1)*.75)**2-(Math.sin(i*1.7)*.8)**2))-.1],[0,0,i],[.42,.28,.2])),part(ring(1.5,.08,40,PI*1.1),GOLD,[0,2.1,0],[0,0,-PI/2-.2]),part(rod(.7,.85,.25,26),'#8a5230',[0,.13,0]),part(rod(.12,.12,.6,12),GOLD,[0,.5,0])]]].map(l=>l.map(g=>many(join(g),solid,5,true,true)));

/* ---------- in the way ---------- */
const spikeG=join([part(rod(.33,.33,.3,6),'#ffffff',[0,.15,0]),part(new THREE.ConeGeometry(.33,.62,6),'#f2d2a4',[0,.6,0]),part(new THREE.ConeGeometry(.135,.255,6),'#2a2d48',[0,.79,0])]),spikes=many(spikeG,paint({roughness:.5}),50),SPC=['#ffc62e','#ff5a7a','#23b26d','#a45cf0','#59b8ff'].map(c=>new THREE.Color(c));
// books: a cover with pages inside, stretched to any length
const coverG=join([box('#ffffff',0,-.04,0,1,.08,2.5),box('#ffffff',0,-.96,0,1,.08,2.5),box('#ffffff',0,-.5,-1.2,1,1,.1)]),pagesG=box('#fff6e0',0,-.5,.02,1,.86,2.36),covers=many(coverG,paint({roughness:.55}),60),pagesM=many(pagesG,solid,60,true,true),bandM=many(cube,new THREE.MeshStandardMaterial({color:'#ffe08a',roughness:.4}),110,false),BKC=PAL.map(c=>new THREE.Color(c));
const rubber=many(slab(1,1,1,.12,.05),new THREE.MeshStandardMaterial({roughness:.8}),16),sleeve=many(slab(1,1,1,.1,.03),new THREE.MeshStandardMaterial({roughness:.6}),16);
const coil=many(join(N(4,i=>part(ring(.42,.05,24),'#c8d0e4',[0,.1+i*.1,0],[PI/2+.12,0,0]))),shiny,6),plateS=many(join([part(rod(.62,.62,.12,28),'#ff4d4d',[0,0,0]),part(rod(.4,.4,.13,28),'#ffffff',[0,.01,0]),part(rod(.22,.22,.14,28),'#ff4d4d',[0,.02,0])]),shiny,6);
const barLo=many(join([part(rod(.42,.42,1,6),'#ffffff',[0,-.5,0])]),paint({roughness:.45}),12),capLo=many(join([part(rod(.45,.45,.34,18),'#d8dce8',[0,-.55,0]),part(rod(.42,.42,.4,18),'#ff8fa8',[0,-.2,0])]),shiny,12),rulerT=texture(canvas(128,1024,(x,w,h)=>{x.fillStyle='#ffd35a';x.fillRect(0,0,w,h);x.fillStyle='#6a4a10';for(let i=0;i<64;i++)x.fillRect(0,i*16,i%4?24:52,3);x.font='44px '+FONT;x.textAlign='center';for(let i=0;i<8;i++)x.fillText(i+1,84,i*128+60)}),true),barHi=[0,1,2,3,4,5].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.84,9,.14),new THREE.MeshStandardMaterial({map:rulerT,roughness:.5}));m.castShadow=true;m.visible=false;scene.add(m);return m});
const noteI=many(join([part(ball,GOLD,[-.14,-.26,0],[0,0,.4],[.2,.15,.12]),box(GOLD,.03,.06,0,.07,.62,.09),part(slab(.34,.12,.09,.04,.02),GOLD,[.17,.3,0],[0,0,-.5])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.35}),24,false),flagM=many(join([part(rod(.04,.04,2,8),'#ffffff',[0,1,0]),part(slab(.95,.6,.05,.08,.02),'#ffffff',[.5,1.68,0]),box('#23b26d',.5,1.68,.03,.6,.12,.03),box('#23b26d',.5,1.68,.03,.12,.42,.03)]),solid,4);
const plane=mesh([(()=>{const g=new THREE.BufferGeometry(),v=[1.9,.12,0,-1.35,.28,-1.05,-1.35,.12,-.14, 1.9,.12,0,-1.35,.12,.14,-1.35,.28,1.05, 1.9,.12,0,-1.35,.12,-.14,-1.2,-.42,0, 1.9,.12,0,-1.2,-.42,0,-1.35,.12,.14];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();return part(g,'#ffffff')})(),bar('#59b8ff',[1.7,.13,.06],[-1.2,.25,.8],.02,4),bar('#59b8ff',[1.7,.13,-.06],[-1.2,.25,-.8],.02,4)],paint({side:THREE.DoubleSide,roughness:.8}));plane.visible=false;
const board=mesh([part(slab(1.25,.07,.4,.03,.02),'#23b26d',[0,.2,0]),part(slab(.26,.07,.38,.03,.02),'#23b26d',[.7,.25,0],[0,0,.4]),part(slab(.26,.07,.38,.03,.02),'#23b26d',[-.7,.25,0],[0,0,-.4]),box('#2a2d48',0,.245,0,1,.02,.36),...[-.42,.42].flatMap(x=>[box('#c8d0e4',x,.13,0,.12,.08,.34),...[-1,1].map(s=>part(rod(.095,.095,.1,16),'#ffc62e',[x,.095,s*.18],[PI/2,0,0]))])],shiny);

/* ---------- the student's moves ---------- */
let camX=null,camY=0,shake=0,pulse=0,rz=0,flipT=0,flipL=0,squash=0,boardX=0,boardY=0,boardR=0,boardV=null,planeK=0,fall0=null,ext=0,hoot=0;
const skate=(q,t,low,pl)=>{const b=pl*.02;return pose(q,{hip:[-.01,-.05-low*.09-b,-.01],hips:[10+low*14,18,0],chest:[14+low*14,30,Math.sin(t*2)*3],head:[-2,54,0],armL:{u:[.75,-.45-low*.1,.3],f:[.7,.05+pl*.12,.25]},armR:{u:[-.78,-.35-low*.2,.1],f:[-.7,.1+pl*.12,.2]},legL:{at:[.17,.068,.01],knee:[.35,0,1],out:18},legR:{at:[-.17,.068,-.01],knee:[-.35,0,1],out:4}})};
const hop=(q,t)=>pose(q,{hip:[0,-.12,-.02],hips:[18,14,0],chest:[22,24,0],head:[-8,46,0],armL:{u:[.72,.5,.2],f:[.55,.85,.2]},armR:{u:[-.8,.35,.0],f:[-.65,.7,.1]},legL:{at:[.17,.068,.01],knee:[.4,0,1],out:18},legR:{at:[-.17,.068,-.01],knee:[-.4,0,1],out:4}});
const tumble=(q,t)=>pose(q,{chest:[-10,0,Math.sin(t*9)*8],head:[-10,0,0],armL:{u:[.85,.5+Math.sin(t*15)*.25,.1],f:[.6,.8,.1]},armR:{u:[-.85,.5-Math.sin(t*15)*.25,.1],f:[-.6,.8,.1]},legL:{at:[.2,.13,.1],knee:[.3,0,1],pitch:20},legR:{at:[-.2,.1,-.06],knee:[-.3,0,1],pitch:30}});
function fresh(G){camX=null;shake=pulse=rz=flipT=squash=planeK=ext=hoot=0;boardV=null;fall0=null;if(me){me.move='';me.at.visible=true}}

/* ---------- one moment ---------- */
const cA=new THREE.Color(),cB=new THREE.Color();
function draw(G,dt,t){const asp=camera.aspect,wide=asp>1,H=Math.max(8.8,8.3/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won,crash=G.mode==='crash',p=me;if(over)ext+=dt;const beatN=title?t*1.9:G.x,X=(title?1.6*U:G.x*U)+(won?5*(1-Math.exp(-ext*2)):0),Y=title?0:won?Math.max(0,G.y-ext*9):G.y;
  pulse=Math.exp(-((beatN%1+1)%1)*3.2);if(won||title)pulse*=.8;
  const wx=X+W*(wide?.23:.3),wy=clamp(Y*.4,0,2)+(wide?2.65:2.9);if(camX===null){camX=wx;camY=wy}if(crash&&!over){if(G.T>.5)camX+=(G.cp*U+W*(wide?.23:.3)-camX)*(1-Math.exp(-dt*13))}else if(Math.abs(wx-camX)>.6)camX+=(wx-camX)*(1-Math.exp(-dt*16));else camX=wx;camY+=(wy-camY)*(1-Math.exp(-dt*5));shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.16;camera.position.set(camX+J(s)-.5,camY+J(s)+1.1,d);camera.lookAt(camX,camY,-.5);
  const x0=camX-W/2-3,x1=camX+W/2+3,b0=x0/U,b1=x1/U,k=title?0:deskAt(camX/U),k2=Math.min(4,k+1),u=ease((camX/U-k*LONG-(LONG-2.5))/2.5);
  wallO.position.set(camX,camY+4,-26);const wu=wallO.material.uniforms;wu.a.value.copy(WALL[k]).lerp(WALL[k2],u);wu.b.value.copy(WALL2[k]).lerp(WALL2[k2],u);wu.x.value=camX*.35;wu.p.value=pulse;const night=k===4?1:k2===4?u:0;wu.n.value=night;hemi.intensity=mix(2,1.35,night);hemi.color.set('#ffffff').lerp(cA.set('#a8b0ff'),night);sun.intensity=mix(2.1,1.7,night);sun.color.set('#fff2da').lerp(cA.set('#ffc890'),night);sun.target.position.set(Math.round(camX),2,-1);sun.position.set(sun.target.position.x-5,12,11);
  // the desks, cut where a gap is
  for(const q of plates)for(let i=0;i<q.n;i++)q.l[i].visible=false;for(const q of plates)q.n=0;const cuts=[...G.w.g.map(([a,b])=>[a*U,b*U])];for(let i=1;i<5;i++)cuts.push([i*LONG*U-.12,i*LONG*U+.12]);const vis=cuts.filter(q=>q[1]>x0&&q[0]<x1).sort((a,b)=>a[0]-b[0]);let a=x0;const run=(a,b)=>{const q=deskAt((a+b)/2/U);plate(q,a,b);edge.put((a+b)/2,-.16,1.93,0,0,0,b-a,.3,.08,EDGE[q]);legs.put((a+b)/2,-7.9,-1.75,0,0,0,b-a,14,7.2,DEEP[q])};for(const q of vis){if(q[0]>a)run(a,q[0]);a=Math.max(a,q[1])}if(a<x1)run(a,x1);
  // giant things behind, one every 5.6 metres
  for(let i=Math.floor((x0-6)/6.6);i*6.6<x1+6;i++){const x=i*6.6+2,q=deskAt(x/U),n=noise(i*2.3);if(x<-14||G.w.g.some(([a,b])=>x>a*U-2&&x<b*U+2)||Math.abs(x-Math.round(x/U/LONG)*LONG*U)<2.4)continue;const e=1+pulse*.035*(i%2?1:.6);BIG[q][((i%3)+3)%3].put(x,0,-3.5-n*.5,0,(n-.5)*.4,Math.sin(beatN*PI+i)*.012,.95+n*.12,(.95+n*.12)*e,.95+n*.12)}
  for(const[q,h]of G.w.s)if(q>b0&&q<b1)spikes.put(q*U,h-.03,0,0,q*9,0,1,1+pulse*.05,1,SPC[deskAt(q)]);
  for(const[q,b,h]of G.w.b){if(b<b0||q>b1)continue;const x=(q+b)/2*U,w=(b-q)*U-.06,id=Math.round(q*10);if(h===.7||h===1.4){for(let i=0;i<h/.7-.01;i++){rubber.put(x,.35+i*.7,0,0,0,0,w*.98,.7,1.9,cA.set(['#ff8fa8','#8fc8ff'][(id+i)%2]));sleeve.put(x,.35+i*.7,.02,0,0,0,w*.55,.72,1.94,cA.set(['#3a86ff','#ffffff'][(id+i)%2]))}}else for(let i=0;i<h*2-.01;i++){const o=i===h*2-1?0:(noise(id+i)-.5)*.0,c=BKC[(id+i*5)%6],Yt=(i+1)*.5;covers.put(x+o,Yt,-.05,0,0,0,w,.5,.86,c);pagesM.put(x+o,Yt,-.05,0,0,0,w*.985,.5,.86);bandM.put(x+o-w*.42,Yt-.25,1.045,0,0,0,.12,.44,.03);bandM.put(x+o+w*.42,Yt-.25,1.045,0,0,0,.12,.44,.03)}}
  for(const q of G.w.p)if(q>b0&&q<b1){const e=!title&&G.used?.has(q)?1.6*Math.exp(-(G.x-q)*5)+1:1;coil.put(q*U,0,0,0,0,0,1,.8*e,1);plateS.put(q*U,.42*e,0)}
  let hi=0;for(const q of G.bars){if(q.x<b0||q.x>b1)continue;const x=q.x*U,c=SPC[(Math.round(q.x*3))%5];barLo.put(x,q.lo-.3,0,0,0,0,1,Math.max(.1,q.lo-.3),1,c);capLo.put(x,q.lo+.03,0);if(hi<6){const m=barHi[hi++];m.visible=true;m.position.set(x,q.hi+4.5,0)}}for(;hi<6;hi++)barHi[hi].visible=false;
  for(const q of G.items)if(!q.got&&q.x>b0&&q.x<b1)noteI.put(q.x*U,q.y+pulse*.12,0,0,Math.sin(t*2+q.x)*.5,Math.sin(beatN*PI)*.15,1.05);
  for(const q of G.marks)if(q>0&&q>b0&&q<b1)flagM.put(q*U,0,-1.6,0,0,Math.sin(t*3+q)*.03);
  // the student
  const at=p.at,air=!title&&!won&&!crash&&!G.on&&!G.plane;planeK+=((G.plane&&!crash&&!title?1:0)-planeK)*(1-Math.exp(-dt*14));squash=Math.max(0,squash-dt*5);hoot=Math.max(0,hoot-dt);
  if(crash){if(!fall0){fall0={x:X,y:Y,r:rz};boardV={x:X,y:Y,vx:3,vy:6,r:rz}}const e=over?Math.max(G.T,ext):G.T,fx=fall0.x-e*2.6,fy=Math.max(over?.55:-9,fall0.y+.7+7.5*e-13*e*e);rz=clamp(fall0.r+e*7,fall0.r,fall0.r+(over?PI/2+.0:9));at.visible=over||e<.62;at.rotation.set(0,0,rz);P3.set(0,-MIDH,0).applyEuler(at.rotation);at.position.set(fx,fy,0).add(P3);act(p,'fall',.1,dt,q=>tumble(q,over?Math.min(t,ext):t));boardV.vy-=20*dt;boardV.x+=boardV.vx*dt;boardV.y=Math.max(over?0:-9,boardV.y+boardV.vy*dt);boardV.r-=dt*(boardV.y>.01?9:0);board.visible=at.visible;board.position.set(boardV.x,boardV.y,0);board.rotation.z=boardV.r}
  else{if(fall0){rz=0;flipT=0;squash=1}fall0=null;at.visible=board.visible=true;let want=0;if(G.plane&&!title)want=clamp(G.vy*.075,-.45,.45);if(flipT>0){flipT=Math.max(0,flipT-dt);const e=1-flipT/flipL;rz=-TAU*ease(e);if(flipT===0)rz=0}else rz+=(want-rz)*(1-Math.exp(-dt*12));
    const lift=.235+planeK*.1,Cx=X,Cy=Y+lift+MIDH-.0;at.rotation.set(0,0,rz);P3.set(0,-MIDH,0).applyEuler(at.rotation);at.position.set(Cx,Cy,0).add(P3);board.rotation.z=rz;P3.set(0,-MIDH-lift,0).applyEuler(at.rotation);board.position.set(Cx,Cy,0).add(P3);
    if(won&&ext>.5)act(p,'joy',.25,dt,q=>{hooray(q,t)});else if(air)act(p,'hop',.09,dt,q=>hop(q,t));else act(p,'skate',.13,dt,q=>skate(q,t,squash,pulse))}
  plane.visible=planeK>.03&&at.visible;plane.position.set(X,Y+.12*planeK-.1,0);plane.rotation.z=rz;plane.scale.setScalar(ease(planeK)*1.12);
  if(!title&&!over&&!crash&&dt>0){if(G.plane){if(Math.random()<.5)scrap(X-1.6,Y+.2,J(.5),'#ffffff',.8,.12,.5,-2)}else if(G.on&&Math.random()<.45)scrap(X-.55,Y+.08,J(.2),'#ffe58a',1.1,.08,.35,2)}
  sky.visible=false}

/* ---------- the music: every half beat of the game plays its own notes, so what you hear is where you are ---------- */
const tuneOf=()=>null,KEYN=[0,3,5,-2,2],BASS=[[0,0,-4,-4,3,3,-2,-2],[0,0,5,5,-4,-4,-2,-2],[0,0,3,3,-4,-4,5,7],[0,0,-2,-2,-4,-4,-5,-5],[0,0,-4,-4,-2,-2,3,5]],LEAD=[[12,0,15,12,19,0,15,12],[12,15,0,19,0,15,17,0],[24,0,19,22,0,19,15,17],[12,19,24,19,15,22,27,22],[24,22,19,0,24,27,22,19]];
function beatSound(G,i){if(muted)return;const k=G.desk,h=((i%16)+16)%16,bar=Math.floor(i/4),key=KEYN[k]-0,b=BASS[k][((bar%8)+8)%8]+key,part2=G.x%LONG>16&&G.x%LONG<54,l=LEAD[k][(i+bar*(bar%4===3?3:0)&7)];
  if(i%2===0){tone(150,42,.13,.34,'sine');tone(hz(b-24),hz(b-24),.2,.2,'triangle')}else{hiss(7000,5200,.04,.07);tone(hz(b-12),hz(b-12),.13,.13,'triangle')}if(i%4===2)hiss(1900,900,.1,.16,.8);if(l)tone(hz(l+key),hz(l+key),.17,G.plane?.07:.1,k===3?'triangle':'square',0,tune);if(part2&&l)tone(hz(l+key+7),hz(l+key+7),.12,.05,'triangle',.02,tune);if(h===0)tone(hz(b+12),hz(b+12),.5,.05,'sawtooth',0,tune)}

/* ---------- what the rules say happened ---------- */
function happened(e,G){const X=G.x*U;switch(e.k){
  case'tick':beatSound(G,e.i);break;
  case'jump':hiss(1400,3000,.07,.1);if(e.good){if(e.row===5||e.row===10||e.row%20===0&&e.row)say(`On the beat x${e.row}!`,'');for(let i=0;i<6;i++)scrap(X,G.y+.2,J(.4),'#ffd23a',2.6,.12,.45,3)}break;
  case'land':squash=1;tone(190,120,.05,.12,'triangle');for(let i=0;i<4;i++)scrap(X,G.y+.08,J(.4),'#ffffff',1.6,.1,.3,4);break;
  case'spring':flipT=flipL=1.3*60/G.bpm();tone(220,980,.3,.22,'sine');hiss(700,2600,.2,.14);for(let i=0;i<12;i++)scrap(X,.5,J(.5),'#ff4d4d',4,.14,.6,3);break;
  case'plane':say('Paper plane!','Hold to rise, let go to sink');hiss(500,2400,.4,.2,.6);chord([523,784],.2,.1,.06);break;
  case'off':chord([784,523],.16,.1,.06);hiss(2000,600,.2,.14);break;
  case'note':chord([1047+e.n%5*60,1319+e.n%5*70],.12,.08,.04);for(let i=0;i<6;i++)scrap(e.x*U,e.y,.1,'#ffd23a',3,.12,.5,4);break;
  case'desk':say(DESKS[e.m].n,e.heart?'+100, and a heart back':'+100');chord([523,659,784,1047],.28,.12,.09);break;
  case'flag':say('Flag!','A heart is back');chord([523,784,1047],.2,.1,.07);break;
  case'crash':shake=1;say({spike:'Ouch, sharp!',block:'Bonk!',hole:'Off the desk!',bar:'Paper crash!'}[e.why],'');tone(320,55,.35,.34,'sawtooth');hiss(2400,300,.3,.35);for(let i=0;i<24;i++)scrap(X+.3,Math.max(0,G.y)+.7,J(.5),CONFETTI[i%5],5,.18,.7);break;
  case'back':tone(300,620,.14,.14);for(let i=0;i<14;i++)scrap(X,.8,J(.6),'#ffffff',3.4,.16,.5);break;
  case'won':say('Last desk done!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X+3,3,0,70,7,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All five desks':`${DESKS[G.desk].n}, ${Math.floor(clamp(G.x/LAST)*100)}%`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.plane&&G.desk===0)return'Hold to rise, let go to sink';if(G.x<14)return G.jumps<2?P+' to jump':'Jump right on the beat for extra points';return''};
const infoOf=G=>`${Math.floor(clamp(G.x/LAST)*100)}% of the way, ${G.notes} note${G.notes===1?'':'s'}, ${G.longest} jump${G.longest===1?'':'s'} on the beat in a row`;
const overOf=G=>G.won?'You rocked every desk!':'Out of hearts!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.dashBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.dashBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.DASH={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
