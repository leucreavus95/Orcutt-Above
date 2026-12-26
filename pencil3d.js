/* The look, the sound and the controls of Pencil Toss. What happens (the wheels, the pencils, what sticks) is decided in pencil-rules.js; this draws it.
   The student stands on a stage at the left and throws; x goes right, y goes up, the wheel turns at z 0. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260059';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260059';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260059';
import * as K from './rumble-pose.js?v=202612260059';
import {newGame,ACTS,PER,LAST,FLY} from './pencil-rules.js?v=202612260059';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.pencilBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.pencilMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.pencilMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=2.05;
hemi.color.set('#fff0dc');hemi.groundColor.set('#8a5a58');Object.assign(sun.shadow.camera,{left:-9,right:9,top:10,bottom:-3,near:1,far:40});R.localClippingEnabled=false;
let SP=V(-3.7,0,0),HAND=V(-3,2,0),C=V(1.3,3.1,0),IN=PI;                                                                      // where the student stands, where pencils leave, the middle of the wheel, and from which side they arrive

/* ---------- the stage ---------- */
const planks=texture(canvas(1024,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#c98a52','#bf7f48','#d0935a','#c4854d'][i%4];x.fillRect(0,i*64,w,64);for(let j=0;j<9;j++){x.strokeStyle='rgba(90,45,15,.13)';x.lineWidth=2;const y=i*64+6+noise(i*9+j)*52;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+J(9),w*.6,y-J(9),w,y);x.stroke()}x.fillStyle='rgba(70,32,10,.5)';x.fillRect(0,i*64,w,3);x.fillRect(noise(i)*w,i*64,3,64)}}),1);planks.repeat.set(3,1.3);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(34,8.6).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:planks,roughness:.55}));floor.position.set(0,0,-1.6);floor.receiveShadow=true;scene.add(floor);
mesh([box('#6b1a2c',0,-1.9,2.7,34,3.7,.1),box('#ffc62e',0,-.09,2.74,34,.18,.16),box('#ffc62e',0,-.6,2.76,34,.05,.06),...Array.from({length:23},(_,i)=>[box('#7d2236',(i-11)*1.5,-1.9,2.77,1.24,2.4,.05),part(slab(.9,2,.05,.1,.02),'#8c2a40',[(i-11)*1.5,-1.9,2.8])])],solid,false);
const lampG=join([part(new THREE.SphereGeometry(.2,16,8,0,TAU,0,PI/2),'#3a2030',[0,0,0],[.5,0,0],[1,.9,1]),part(ball,'#fff2b0',[0,.07,-.1],[0,0,0],[.12,.1,.06])]);for(let i=0;i<17;i++){const o=new THREE.Mesh(lampG,shiny);o.position.set((i-8)*1.35,.02,2.45);scene.add(o)}
const lampGlow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55,color:'#ffd98a'}),24,false);
// cloth with folds, x from 0 to 1, y from 0 down to -1
function cloth(folds,deep,nx=120,scallop=0){const g=new THREE.PlaneGeometry(1,1,nx,10).translate(.5,-.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),w=Math.sin(x*folds*TAU)+.35*Math.sin(x*folds*TAU*2+1.3);p.setZ(i,w*deep*(.55-y*.45));if(scallop)p.setY(i,y*(1-scallop+scallop*Math.abs(Math.sin(x*PI*8))))}g.computeVertexNormals();return g}
const velvet=new THREE.MeshStandardMaterial({color:'#c21f3a',roughness:.75,side:THREE.DoubleSide}),velvet2=new THREE.MeshStandardMaterial({color:'#a3152e',roughness:.75,side:THREE.DoubleSide}),halfC=[-1,1].map(s=>{const o=new THREE.Mesh(cloth(9,.2),velvet);o.receiveShadow=true;o.position.set(0,15,-1.7);scene.add(o);const h=new THREE.Mesh(new THREE.PlaneGeometry(1,.35,1,1).translate(.5,.18,0),new THREE.MeshStandardMaterial({color:GOLD,roughness:.6,side:THREE.DoubleSide}));scene.add(h);h.visible=false;return o});
const wings=[-1,1].map(()=>{const o=new THREE.Mesh(cloth(5,.26),velvet2);o.receiveShadow=true;scene.add(o);return o}),valance=new THREE.Mesh(cloth(24,.14,300,.28),velvet2);scene.add(valance);
const trim=new THREE.Mesh(new THREE.BoxGeometry(1,.12,.2),new THREE.MeshStandardMaterial({color:GOLD,roughness:.4}));scene.add(trim);

/* ---------- the five plays: a painted cloth at the back and painted boards on sticks ---------- */
const BW=17,BH=15,px=(f)=>canvas(1360,1200,(x,w,h)=>{x.scale(80,80);x.translate(0,0);f(x);x.setTransform(1,0,0,1,0,0);for(let i=0;i<900;i++){x.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(20,10,40,.03)';x.fillRect(noise(i)*w,noise(i+.5)*h,30+noise(i+1)*70,3+noise(i+2)*6)}});   // brush strokes on canvas cloth; y 0 is the top, 15 the floor
const grad=(x,a)=>{const g=x.createLinearGradient(0,0,0,15);a.forEach((c,i)=>g.addColorStop(i/(a.length-1),c));x.fillStyle=g;x.fillRect(0,0,BW,BH)},disc=(x,c,a,b,r,q=r)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,q,0,0,TAU);x.fill()},cloud=(x,a,b,s,c='#fff')=>{for(const[i,j,r]of[[-.9,.1,.5],[-.3,-.2,.7],[.45,-.05,.6],[1,.15,.42]])disc(x,c,a+i*s,b+j*s,r*s,r*s*.8);x.fillRect(a-1.1*s,b+.1*s,2.3*s,.42*s)},hills=(x,c,y,h,f,s)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,15);for(let i=0;i<=68;i++)x.lineTo(i/4,y-Math.sin(i/4*f+s)*h-Math.sin(i/4*f*2.3+s)*h*.3);x.lineTo(BW,15);x.fill()};
const BACK=[
  x=>{grad(x,['#5cbcf5','#a8e2ff','#fff1c8']);disc(x,'#ffd84a',13.2,7.2,1.3);for(let i=0;i<12;i++){x.save();x.translate(13.2,7.2);x.rotate(i*TAU/12);x.fillStyle='#ffd84a';x.fillRect(1.6,-.12,.8,.24);x.restore()}cloud(x,3,7,1.1);cloud(x,8.4,5.4,.9);cloud(x,10.6,9.2,.7);cloud(x,5.6,3.2,1);hills(x,'#8fd48a',12.4,.6,.5,1);hills(x,'#63bd6d',13.4,.45,.7,3)},
  x=>{grad(x,['#1f7a5c','#4fb56a','#d8f08a']);disc(x,'#fff3a8',8.5,9,2.2);hills(x,'#2f9a62',11.6,.9,.6,0);for(let i=0;i<9;i++){const a=i*2+.4,y=3+noise(i)*2.5;x.strokeStyle='#17604a';x.lineWidth=.16;x.beginPath();x.moveTo(a,0);x.quadraticCurveTo(a+.6,y*.5,a,y);x.stroke();for(let j=0;j<5;j++)disc(x,j%2?'#2a8f58':'#17604a',a+(j%2?.3:-.25),j*y/5+.4,.32,.15)}hills(x,'#1f7f50',13.2,.7,.9,2)},
  x=>{grad(x,['#35b6e8','#1b7fcf','#1c4f9e']);for(let i=0;i<6;i++){x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(i*3+.5,0);x.lineTo(i*3+1.6,0);x.lineTo(i*3-1.4,15);x.lineTo(i*3-3.6,15);x.fill()}for(let i=0;i<9;i++){const a=noise(i)*16,b=2+noise(i+4)*9,c=['#ffb52e','#ff6f91','#a8f0e0'][i%3];disc(x,c,a,b,.5,.32);x.beginPath();x.moveTo(a+.4,b);x.lineTo(a+.85,b-.3);x.lineTo(a+.85,b+.3);x.fill();disc(x,'#fff',a-.24,b-.06,.09);disc(x,'#12224a',a-.26,b-.06,.05)}for(let i=0;i<26;i++){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=.05;x.beginPath();x.arc(noise(i+50)*17,noise(i+80)*14,.1+noise(i)*.18,0,TAU);x.stroke()}hills(x,'#e8c98a',13.6,.3,.8,1)},
  x=>{grad(x,['#4a2f8a','#a4508f','#ff9f6a']);disc(x,'#ffe7b0',12.8,7.4,1.5);cloud(x,4.2,6.2,1,'#d98aa8');cloud(x,9.6,4,.8,'#b56aa0');hills(x,'#7a4a96',11.6,1,.45,4);x.fillStyle='#5a3a80';for(const[a,b,w]of[[2.2,8.6,1.4],[4,10,2.4],[6.6,8,1.3]]){x.fillRect(a-w/2,b,w,7);for(let i=0;i<3;i++)x.fillRect(a-w/2+i*w/2.5,b-.35,w/5,.4)}hills(x,'#4f8a5a',13.3,.4,.7,0)},
  x=>{grad(x,['#0d1140','#2a2478','#7a3fa8']);for(let i=0;i<120;i++)disc(x,i%5?'#fff':'#ffe58a',noise(i)*17,noise(i+200)*13,.03+noise(i+300)*.05);disc(x,'#ff9f5a',3.4,6.6,1.3);x.fillStyle='rgba(180,70,40,.4)';x.fillRect(2.3,6.2,2.2,.25);x.fillRect(2.2,6.9,2.4,.2);x.strokeStyle='#ffe0a0';x.lineWidth=.2;x.beginPath();x.ellipse(3.4,6.6,2.2,.5,-.3,-.35,PI+.35);x.stroke();disc(x,'#6fd8e8',13.6,4.6,.8);disc(x,'#a8f0f0',13.4,4.4,.3);hills(x,'#8a86b8',13.4,.3,.6,2);for(let i=0;i<7;i++)disc(x,'#726e9e',i*2.6+.8,14.1+noise(i)*.4,.5,.16)}];
const backM=new THREE.MeshStandardMaterial({roughness:.95}),backs=BACK.map(f=>texture(px(f))),back=new THREE.Mesh(new THREE.PlaneGeometry(BW,BH),backM);back.position.set(0,BH/2-.05,-4.6);back.receiveShadow=true;scene.add(back);backM.map=backs[0];
const cut=(pts,c,d=.12)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>s[i?'lineTo':'moveTo'](a,b));return part(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c)},round=(r,c,x,y,z=0,sy=1,d=.12)=>part(rod(r,r,d,28),c,[x,y,z+d/2],[PI/2,0,0],[1,1,sy]),stick=(x,h)=>box('#a9764a',x,h/2,-.1,.14,h,.08);
const tree=(c1,c2)=>[stick(0,2),box('#8a5632',0,.8,.06,.34,1.6,.1),round(.95,c1,0,2.3),round(.62,c2,-.6,1.95,.03),round(.6,c2,.62,2,.05),round(.3,'#ff5a4d',.1,2.6,.1,1,.05),round(.17,'#ff5a4d',-.45,2.1,.12,1,.05)],
 house=()=>[cut([[-1.1,0],[1.1,0],[1.1,1.7],[0,2.9],[-1.1,1.7]],'#ffd9a0'),cut([[-1.35,1.6],[0,3.1],[1.35,1.6],[1.15,1.45],[0,2.75],[-1.15,1.45]],'#e2504a',.18),box('#8a5632',0,.55,.14,.55,1.1,.06),box('#8fd8ff',-.68,1.15,.14,.42,.42,.06),box('#8fd8ff',.68,1.15,.14,.42,.42,.06),round(.05,GOLD,.17,.55,.17)],
 palm=()=>[cut([[-.18,0],[.18,0],[.28,1.2],[.12,2.5],[-.1,2.5],[-.02,1.2]],'#a8703e'),...[0,1,2,3,4].map(i=>part(ball,i%2?'#2fa65a':'#46c26a',[Math.cos(i*.7+.2)*.75,2.5+Math.sin(i*.7+.2)*.42,.06+i*.02],[0,0,(i*.7+.2)-.4*Math.sign(1.6-i*.7)*1],[.8,.2,.05])),round(.16,'#7a4a26',.15,2.35,.12),round(.16,'#7a4a26',-.12,2.3,.13)],
 bush=(c1,c2)=>[round(.6,c1,-.6,.35),round(.75,c2,.1,.5,.04),round(.55,c1,.8,.32,.06)],
 coral=c=>[...[[0,0,0,1.7],[0,.6,.55,1.5],[0,.9,-.6,1.9],[.28,1.05,.75,2],[-.3,1.3,-.25,2.1]].map(([a,b,e,f])=>bar(c,[a,b,.05],[e,f,.05],.13,10)),...[[0,1.7],[.55,1.5],[-.6,1.9],[.75,2],[-.25,2.1]].map(([a,b])=>part(ball,c,[a,b,.05],[0,0,0],[.19,.19,.13]))],
 weed=()=>[0,1,2].map(k=>cut(Array.from({length:19},(_,i)=>{const u=i<10?i/9:(18-i)/9;return[(k-1)*.4+Math.sin(u*7+k)*.16+(i<10?-.12:.12)*(1-u*.8),u*(1.7+k*.35)]}),k%2?'#2fb58a':'#1f9a78',.08)),
 tower=(c,h=3.1)=>[box(c,0,h/2,0,1.15,h,.14),...[-1,0,1].map(i=>box(c,i*.46,h+.14,0,.26,.3,.14)),cut([[-.75,h+.28],[.75,h+.28],[0,h+1.5]],'#e2504a',.1).translate(0,0,-.09),box('#4a3a6a',0,h*.68,.09,.3,.55,.05),box('#4a3a6a',0,h*.3,.09,.3,.55,.05),round(.15,'#4a3a6a',0,h*.68+.27,.06,1,.055),round(.15,'#4a3a6a',0,h*.3+.27,.06,1,.055)],
 rocket=()=>[cut([[-.42,.5],[.42,.5],[.46,1.7],[.3,2.5],[0,3.1],[-.3,2.5],[-.46,1.7]],'#f4f6ff'),cut([[-.3,2.5],[.3,2.5],[0,3.1]],'#ff5a4d',.16),cut([[-.42,.5],[-.95,.15],[-.44,1.4]],'#ff5a4d'),cut([[.42,.5],[.95,.15],[.44,1.4]],'#ff5a4d'),round(.24,'#2f8bff',0,1.85,.1,1,.06),round(.16,'#a9e8ff',0,1.85,.14,1,.05),cut([[-.26,.5],[.26,.5],[0,-.05]],'#ffb52e',.08)],
 planet=(c,l)=>[stick(0,2),round(.75,c,0,2.2),box(l,0,2.35,.13,1.3,.13,.03),box(l,.05,2,.13,1.38,.1,.03)];
const at=(g,x,z,s=1)=>move(g,x,0,z,s),SETS=[[at(house(),-5.9,-3.6),at(tree('#4fb865','#6fd07f'),4.7,-3.3,1.15),at(tree('#4fb865','#6fd07f'),-1.4,-3.9,.9),at(bush('#58bf6c','#74d282'),6.8,-3,1),at(bush('#58bf6c','#74d282'),-3.8,-3.2,.8)],[at(palm(),4.9,-3.3,1.3),at(palm(),-5.6,-3.5,1.45),at(bush('#1f8a54','#37a868'),2.7,-3.7,1.1),at(bush('#1f8a54','#37a868'),-1.6,-3.5,1),at(bush('#37a868','#1f8a54'),6.7,-2.9,1.1)],[at(coral('#ff6f91'),5,-3.3,1.2),at(coral('#ffa04a'),-5.8,-3.4,1.1),at(weed(),-1.4,-3.7,1),at(weed(),6.7,-3.1,1.2),at(weed(),-4.2,-3.6,.8),at(coral('#c08aff'),2.7,-3.9,.7)],[at(tower('#c9c2dc'),5.1,-3.4,1),at(tower('#b8b0d0',2.5),6.7,-3.7,1),at(tower('#c9c2dc'),-5.9,-3.6,1.05),at(bush('#58a86c','#6fbf7c'),-3.8,-3.3,.8),at(bush('#58a86c','#6fbf7c'),3.4,-3.2,.8)],[at(rocket(),5.1,-3.3,1.2),at(planet('#ff8a5a','#ffd84a'),-5.8,-3.5,1.1),at(planet('#5ad0e8','#ffffff'),-1.3,-3.9,.75),at(bush('#8a86b8','#a29ecc'),6.9,-3,.9),at(bush('#8a86b8','#a29ecc'),-4,-3.4,.7)]].map(s=>{const o=mesh(s,solid);o.visible=false;return o});
let actOn=0;function dress(a){actOn=a;backM.map=backs[a];SETS.forEach((s,i)=>s.visible=i===a)}

/* ---------- the wheels: a round picture, cut in six pieces that can fly apart ---------- */
const DISC=.52,slices=6;
const paintR=(x,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()},spokes=(x,n,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i/n*TAU);f(i);x.restore()}};
const wood=(a,b,c)=>x=>{paintR(x,a,1);paintR(x,b,.9);for(let i=1;i<8;i++){x.strokeStyle=c;x.lineWidth=.022;x.beginPath();for(let q=0;q<=60;q++){const t=q/60*TAU,r=i*.115+Math.sin(t*3+i)*.012;x[q?'lineTo':'moveTo'](Math.cos(t)*r,Math.sin(t)*r)}x.stroke()}x.lineWidth=.02;spokes(x,3,()=>{x.beginPath();x.moveTo(.5,.02);x.lineTo(.88,.05);x.stroke()})};
const WHEELS={
  log:['#8a5632',wood('#8a5632','#e8b878','#b87f48')],target:['#d8dde8',x=>{paintR(x,'#fff',1);['#ff4d4d','#fff','#2f8bff','#fff','#ffc62e'].forEach((c,i)=>paintR(x,c,.86-i*.17))}],
  cookie:['#c98a4c',x=>{paintR(x,'#d89a58',1);paintR(x,'#e8b070',.92);for(let i=0;i<17;i++){const a=i*2.4,r=.2+.65*Math.sqrt(i/17);x.fillStyle='#5a3018';x.beginPath();x.ellipse(Math.cos(a)*r,Math.sin(a)*r,.085,.07,a,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(Math.cos(a)*r-.02,Math.sin(a)*r-.025,.022,0,TAU);x.fill()}}],
  melon:['#2f9a4a',x=>{paintR(x,'#2f9a4a',1);paintR(x,'#e8f5c8',.9);paintR(x,'#ff5468',.84);spokes(x,14,i=>{x.fillStyle='#3a1420';x.beginPath();x.ellipse(i%2?.62:.42,0,.055,.03,0,0,TAU);x.fill()})}],
  orange:['#ff9a2a',x=>{paintR(x,'#ff9a2a',1);paintR(x,'#fff0cc',.92);spokes(x,9,()=>{x.fillStyle='#ffab3a';x.beginPath();x.moveTo(.1,0);x.arc(0,0,.84,-.29,.29);x.fill()})}],
  flower:['#ff7fb0',x=>{paintR(x,'#ff9ec4',1);spokes(x,12,i=>{x.fillStyle=i%2?'#ff6fa5':'#ff8ab6';x.beginPath();x.ellipse(.62,0,.36,.15,0,0,TAU);x.fill()});paintR(x,'#ffc62e',.32);for(let i=0;i<22;i++)disc(x,'#d98a1a',Math.cos(i*2.4)*.27*Math.sqrt(i/22),Math.sin(i*2.4)*.27*Math.sqrt(i/22),.022)}],
  buoy:['#ffffff',x=>{spokes(x,8,i=>{x.fillStyle=i%2?'#fff':'#ff4d4d';x.beginPath();x.moveTo(0,0);x.arc(0,0,1,-PI/8-.01,PI/8+.01);x.fill()});paintR(x,'#e8edf5',.5);paintR(x,'#2f8bff',.44);spokes(x,4,()=>{x.fillStyle='#fff';x.fillRect(.08,-.045,.3,.09);x.fillRect(.3,-.1,.07,.2)});paintR(x,'#fff',.12)}],
  shell:['#f0b89a',x=>{paintR(x,'#ffd9c0',1);spokes(x,16,i=>{x.fillStyle=i%2?'#ffc4a4':'#fff0e2';x.beginPath();x.moveTo(.05,0);x.arc(0,0,.93,-.2,.2);x.fill()});spokes(x,5,()=>{x.fillStyle='#ff9f8a';x.beginPath();x.ellipse(.4,0,.26,.075,0,0,TAU);x.fill()});paintR(x,'#ff9f8a',.1)}],
  shield:['#8a93a8',x=>{paintR(x,'#c8d0e0',1);paintR(x,'#2f5fc0',.86);x.fillStyle='#ffd23a';x.fillRect(-.86,-.12,1.72,.24);x.fillRect(-.12,-.86,.24,1.72);paintR(x,'#c8d0e0',.28);paintR(x,'#eef2fa',.2);spokes(x,12,()=>disc(x,'#8a93a8',.93,0,.035))}],
  pizza:['#d9964a',x=>{paintR(x,'#d9964a',1);paintR(x,'#e8483a',.88);paintR(x,'#ffd35a',.84);for(let i=0;i<10;i++){const a=i*2.4+.5,r=.18+.55*Math.sqrt(i/10);disc(x,'#c8302a',Math.cos(a)*r,Math.sin(a)*r,.12);disc(x,'#e2584a',Math.cos(a)*r,Math.sin(a)*r,.095)}for(let i=0;i<12;i++){const a=i*2.1,r=.3+.42*noise(i);x.save();x.translate(Math.cos(a)*r,Math.sin(a)*r);x.rotate(a*3);x.fillStyle='#3f9a4a';x.fillRect(-.07,-.022,.14,.044);x.restore()}}],
  moon:['#b0b4cc',x=>{paintR(x,'#d8dcee',1);for(const[a,b,r]of[[-.4,-.3,.24],[.35,.4,.3],[.45,-.42,.15],[-.35,.5,.16],[.02,.02,.12],[-.75,.12,.1],[.72,.02,.11]]){disc(x,'#a9aeca',a,b,r);disc(x,'#bcc1da',a+.025,b+.03,r*.8)}}],
  planet:['#e07a4a',x=>{x.save();x.beginPath();x.arc(0,0,1,0,TAU);x.clip();['#ff9f5a','#ffc98a','#e8743f','#ffb56a','#ffd9a8','#e8743f','#ff9f5a'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(-1,-1+i*.29);x.bezierCurveTo(-.3,-1.08+i*.29,.3,-.9+i*.29,1,-1+i*.29);x.lineTo(1,1);x.lineTo(-1,1);x.fill()});disc(x,'#c8502a',.35,.3,.2,.12);x.restore()}],
  // the stars of the plays
  clock:['#8a5632',x=>{paintR(x,'#a96c3e',1);paintR(x,'#fff8e4',.86);x.fillStyle='#4a2f1d';x.font='.2px '+FONT;x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++)x.fillText(i,Math.sin(i/6*PI)*.71,-Math.cos(i/6*PI)*.71)}],
  lion:['#c8641e',x=>{paintR(x,'#c8641e',1);spokes(x,18,i=>{x.fillStyle=i%2?'#e88a2e':'#b8541a';x.beginPath();x.ellipse(.76,0,.24,.13,0,0,TAU);x.fill()});paintR(x,'#ffc866',.68)}],
  puffer:['#f0b82e',x=>{paintR(x,'#ffd23a',1);spokes(x,16,i=>{x.fillStyle='#f09a2a';x.beginPath();x.moveTo(.8,-.05);x.lineTo(.97,0);x.lineTo(.8,.05);x.fill()});spokes(x,9,i=>disc(x,'#ffb52e',.62,0,.09));paintR(x,'#fff0b8',.5)}],
  cheese:['#e8a82a',x=>{paintR(x,'#f0b83a',1);paintR(x,'#ffd968',.92);for(const[a,b,r]of[[.62,.5,.13],[-.66,.45,.15],[.7,-.4,.12],[-.5,-.68,.12],[.12,.8,.09],[.1,-.82,.08],[-.82,-.1,.08]]){disc(x,'#d99a26',a,b,r);disc(x,'#e8b03a',a+.015,b+.02,r*.8)}}],
  sunny:['#ff8a1a',x=>{paintR(x,'#ff8a1a',1);spokes(x,20,()=>{x.fillStyle='#ffc62e';x.beginPath();x.moveTo(.68,-.1);x.lineTo(.98,0);x.lineTo(.68,.1);x.fill()});paintR(x,'#ffd84a',.74);paintR(x,'#ffe88a',.6)}]};
const NORMAL=[['log','target','cookie'],['melon','orange','flower'],['buoy','shell','target'],['shield','pizza','log'],['moon','planet','shield']],BOSS=['clock','lion','puffer','cheese','sunny'],NAMES=['Grandpa Clock','King Lion','Puffy the Puffer','The Big Cheese','Mister Sunshine'];
const wedges=Array.from({length:slices},(_,n)=>{const s=new THREE.Shape(),a=TAU/slices;s.moveTo(0,0);for(let i=0;i<=10;i++)s.lineTo(Math.cos(i/10*a),Math.sin(i/10*a));const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5);const u=g.attributes.uv,p=g.attributes.position,co=Math.cos(n*a),si=Math.sin(n*a);for(let i=0;i<u.count;i++){const x=p.getX(i),y=p.getY(i);u.setXY(i,(x*co-y*si)*.5+.5,(x*si+y*co)*.5+.5)}return g});
const looks={};for(const k in WHEELS){const[c,f]=WHEELS[k];looks[k]=[new THREE.MeshStandardMaterial({roughness:.62,map:texture(canvas(512,512,x=>{x.fillStyle=c;x.fillRect(0,0,512,512);x.translate(256,256);x.scale(254,254);f(x)}))}),new THREE.MeshStandardMaterial({color:c,roughness:.7})]}
const wheel=new THREE.Group(),bits=[];for(let i=0;i<slices;i++){const o=new THREE.Mesh(wedges[i],looks.log);o.castShadow=o.receiveShadow=true;wheel.add(o);bits.push({o,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:i*TAU/slices,rx:0,ry:0,wx:0,wy:0})}scene.add(wheel);
const hanger=mesh([box('#5a6078',0,6,-.6,.16,12,.12),part(rod(.24,.24,.3,20),'#ffc62e',[0,0,-.5],[PI/2,0,0]),part(rod(.09,.09,.6,12),'#5a6078',[0,0,-.4],[PI/2,0,0])],shiny);
// the face of a star: eyes that follow the pencil, a mouth, eyebrows; it does not turn with the wheel
const face=new THREE.Group(),FZ=DISC/2,eyes=[-1,1].map(s=>{const g=new THREE.Group();g.add(mesh([part(ball,'#ffffff',[0,0,0],[0,0,0],[.27,.31,.1])],shiny,false,null));const p=mesh([part(ball,'#2a1a28',[0,0,0],[0,0,0],[.13,.15,.05]),part(ball,'#ffffff',[-.045,.055,.04],[0,0,0],[.04,.045,.02])],shiny,false,null);g.add(p);g.p=p;const b=mesh([part(slab(.5,.11,.1,.05,.02),'#4a2a20')],solid,false,null);b.position.set(0,.42,.03);g.add(b);g.b=b;g.s=s;g.position.set(s*.38,.2,FZ+.02);face.add(g);return g});
const mouth=mesh([part(ball,'#5a1a28',[0,0,0],[0,0,0],[.36,.2,.05]),part(ball,'#ff7f90',[0,-.09,.03],[0,0,0],[.22,.08,.03])],shiny,false,null);mouth.position.set(0,-.42,FZ+.01);face.add(mouth);scene.add(face);
const extra={clock:mesh([box('#8a5632',-.17,-.18,0,.4,.1,.08,0,.35),box('#8a5632',.17,-.18,0,.4,.1,.08,0,-.35)],solid,false,null),lion:mesh([part(ball,'#a8481a',[0,-.12,.02],[0,0,0],[.16,.1,.08])],shiny,false,null),puffer:mesh([part(ball,'#ff8a5a',[-.72,-.2,0],[0,0,0],[.14,.09,.03]),part(ball,'#ff8a5a',[.72,-.2,0],[0,0,0],[.14,.09,.03])],solid,false,null),
  cheese:mesh([cut([[-.6,.78],[.6,.78],[.68,1.28],[.32,1.02],[0,1.38],[-.32,1.02],[-.68,1.28]],'#ffb21a',.14),box('#e2504a',0,.88,.15,.14,.14,.04,0,.78),box('#2f8bff',-.36,.88,.15,.12,.12,.04,0,.78),box('#2f8bff',.36,.88,.15,.12,.12,.04,0,.78)],shiny,false,null),sunny:mesh([part(rod(.31,.31,.07,24),'#22263a',[-.38,.2,.12],[PI/2,0,0],[1,1,.86]),part(rod(.31,.31,.07,24),'#22263a',[.38,.2,.12],[PI/2,0,0],[1,1,.86]),box('#22263a',0,.26,.12,.3,.09,.06),box('#6a7090',-.46,.3,.165,.16,.05,.01,0,.6),box('#6a7090',.3,.3,.165,.16,.05,.01,0,.6)],shiny,false,null)};for(const k in extra){extra[k].position.z=FZ;face.add(extra[k])}

/* ---------- what is thrown: a new kind in every play. The point is at x 0, the rest goes out to the right ---------- */
const X=(g)=>g.rotateZ(-PI/2),tube=(c,a,b,ra,rb=ra,n=12)=>part(X(rod(rb,ra,b-a,n)),c,[(a+b)/2,0,0]);   // from x a to x b
const PENS=[[tube('#3a3a44',0,.09,.004,.03),tube('#f0cf9c',.09,.34,.03,.1,6),tube('#ffc62e',.34,1.2,.1,.1,6),tube('#cfd6e4',1.2,1.32,.105),tube('#ff8fa0',1.32,1.47,.1)],
  [tube('#2fb562',0,.08,.03,.05),tube('#2fb562',.08,.26,.05,.09),tube('#48d27c',.26,1.36,.115),tube('#1f7a44',.38,.44,.118),tube('#1f7a44',1.18,1.24,.118),tube('#2fb562',1.36,1.42,.1,.06)],
  [part(ball,'#2f8bff',[.17,0,0],[0,0,0],[.18,.08,.08]),tube('#cfd6e4',.28,.5,.075,.075),tube('#ff6f91',.5,1.1,.075,.09),tube('#ff6f91',1.1,1.5,.09,.035)],
  [tube('#3a3a44',0,.22,.004,.04),tube('#f4ead2',.22,1.5,.035,.02),...Array.from({length:9},(_,i)=>[-1,1].map(s=>part(ball,i%2?'#a45cf0':'#c08aff',[.55+i*.105,s*.1,0],[0,0,s*.55],[.16,.055,.025])))],
  [tube('#ff5a4d',0,.34,.01,.1),tube('#f4f6ff',.34,1.12,.1),part(ball,'#2f8bff',[.62,0,.09],[0,0,0],[.09,.06,.03]),tube('#ff5a4d',1.12,1.24,.105),...[0,1,2,3].map(i=>{const g=part(new THREE.BoxGeometry(.34,.17,.03),'#ff5a4d',[1.12,.15,0]);g.rotateX(i*PI/2);return g}),tube('#ffb52e',1.24,1.5,.08,.01)]].map(g=>many(join(g),shiny,40));
const goldG=many(join([tube('#fff3c0',0,.34,.01,.1,6),tube('#ffd23a',.34,1.2,.11,.11,6),tube('#fff8dc',1.2,1.32,.115),tube('#ffb21a',1.32,1.47,.11)]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,emissive:'#ff9a00',emissiveIntensity:.45}),20);
const tackG=many(join([tube('#cfd6e4',0,.34,.012,.03),tube('#e2304a',.3,.4,.19),tube('#e2304a',.4,.72,.1,.13),tube('#ff5268',.72,.84,.22)]),shiny,30);
const starI=many(starG(.25,.1),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.5}),6),heartG=(()=>{const s=new THREE.Shape();s.moveTo(0,-.26);s.bezierCurveTo(-.36,-.02,-.3,.26,-.12,.24);s.bezierCurveTo(-.05,.23,0,.17,0,.13);s.bezierCurveTo(0,.17,.05,.23,.12,.24);s.bezierCurveTo(.3,.26,.36,-.02,0,-.26);return new THREE.ExtrudeGeometry(s,{depth:.1,bevelThickness:.03,bevelSize:.03,bevelSegments:2}).translate(0,0,-.05)})(),heartI=many(heartG,new THREE.MeshStandardMaterial({color:'#ff4d6e',roughness:.35,emissive:'#c01030',emissiveIntensity:.35}),4);
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}),8,false),loose=[];
const DIP=.2,pen=(kind,x,y,z,rz,s=1,rx=0,ry=0)=>(kind==='tack'?tackG:kind==='gold'?goldG:PENS[kind]).put(x,y,z,rx,ry,rz,s),fling=(kind,x,y,rz,vx,vy,vz,w)=>{if(loose.length<46)loose.push({kind,x,y,z:0,rz,rx:0,vx,vy,vz,w,t:0})};

/* ---------- the student's moves ---------- */
let k=0,swing=0,yaw=1.1,sad=0,joy=0,jolt=0,pop=0,ouch=0,glad=0,curtain=0,shake=0,camY=0,drop=0,flash=0;const LEG={legL:{at:[.1,.068,.13],knee:[.15,0,1],out:6},legR:{at:[-.12,.068,-.13],knee:[-.3,0,1],out:28}};
const aimP=(q,t,e)=>{const b=Math.sin(t*2.4)*.02;return pose(q,{hip:[0,-.035+b*.3,-.03],hips:[0,-18,0],chest:[-4,-26,0],head:[-e*14,6,0],armL:{u:[.45,-.35+b,.75],f:[.05,.25+b,.95]},armR:{u:[-.62,-.35,-.1],f:[-.3,.75,-.45]},...LEG})};
const throwP=(q,t,e)=>pose(q,{hip:[0,-.05,.05],hips:[4,14,0],chest:[12-e*14,24,0],head:[-e*14,-6,0],armL:{u:[.5,-.62,.2],f:[.3,-.3,.6]},armR:{u:[-.12,.1+e*.75,1-e*.4],f:[0,.05+e*.8,1-e*.45]},...LEG});
const oops=(q,t)=>pose(q,{hip:[0,-.04,-.02],hips:[0,-8,0],chest:[8,-6,Math.sin(t*16)*3],head:[12,Math.sin(t*16)*9,0],armL:{u:[.75,.25,.3],f:[-.55,.75,.05]},armR:{u:[-.75,.25,.3],f:[.55,.75,.05]},...LEG});
const bow=(q,t,b)=>pose(q,{hip:[0,-.01,-.06*b],hips:[28*b,0,0],chest:[62*b,0,0],head:[60*b,0,0],armL:{u:[.75,-.35+.2*b,.2],f:[.7,-.2,.45]},armR:{u:[-.3,-.75,.35*b+.05],f:[.6*b-.15,-.35,.7]}});
function fresh(G){loose.length=0;k=swing=sad=joy=jolt=pop=ouch=glad=shake=flash=0;curtain=0;drop=0;yaw=1.1;dress(G.act);wheelOn(G);if(me)me.move=''}
function wheelOn(G){const w=G.wheel,n=w.boss?BOSS[w.act]:NORMAL[w.act][w.kind%3];for(const b of bits){b.o.material=looks[n];b.x=b.y=b.z=b.rx=b.ry=0}wheel.name=n;face.visible=w.boss;for(const q in extra)extra[q].visible=q===n;eyes.forEach(e=>{e.p.visible=true;e.b.visible=n!=='sunny'&&n!=='puffer'});eyes.forEach(e=>e.visible=n!=='sunny')}
const palmAt=V();
function drawStudent(G,dt,t){const p=me,mode=title?'title':G.won?'won':G.phase==='over'?'lost':G.mode==='curtain'?'curtain':sad>0?'sad':G.mode==='break'&&joy>0?'joy':'aim',e=clamp((IN-PI)/(PI/2));sad=Math.max(0,sad-dt);joy=Math.max(0,joy-dt);
  if(swing>0){swing-=dt;k=Math.min(1,k+dt/.12)}else k=Math.max(0,k-dt/.18);
  const want=mode==='title'?.55:mode==='won'||mode==='curtain'?.12:mode==='lost'?.7:mode==='joy'?.5:1.22;yaw+=(want-yaw)*(1-Math.exp(-dt*11));p.at.position.copy(SP);p.at.scale.setScalar(camera.aspect<1?1.28:1);p.at.rotation.set(0,yaw,0);
  if(mode==='title'||mode==='aim')act(p,'aim',.26,dt,q=>{aimP(q,t,e);if(k>0){throwP(p.A,t,e);K.blend(q,p.A,ease(k))}});
  else if(mode==='won'||mode==='curtain'){const b=ease(Math.sin(clamp(((mode==='won'?t%2.6:G.T)-.35)/1.3)*PI)*1.3);act(p,'bow',.2,dt,q=>bow(q,t,b))}
  else if(mode==='lost')act(p,'lost',.25,dt,q=>K.sad(q,t));
  else if(mode==='sad')act(p,'sad',.2,dt,q=>oops(q,t));else act(p,'joy',.14,dt,q=>hooray(q,t));
  // the next pencil, in the right hand
  if((mode==='title'||mode==='aim')&&!G.air&&k<.55&&(title||G.wheel.in<G.wheel.need||G.mode==='enter')){p.at.updateMatrixWorld(true);p.st.bones.RightHand.getWorldPosition(palmAt);const h=ease((.55-k)/.4),f=PENS[0]&&(G.golden?'gold':G.act);const a=IN+(1-h)*.5;pen(f,palmAt.x+Math.cos(a)*-.62+.06,palmAt.y-Math.sin(a)*.62+.03,palmAt.z+.06,a,.35+h*.65);if(G.golden)halo.put(palmAt.x,palmAt.y,palmAt.z-1.1,0,0,0,2.3,2.3,1,WHITE)}}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,tall=asp<1,T=Math.tan(16*PI/180),w=G.wheel;
  const H=tall?Math.max(6.7/asp,10):Math.max(7.5,9.8/asp),d=H/2/T,half=H/2*asp,cx=tall?.05:-.9,cy=tall?H/2-2.6:3.05;
  if(tall){SP.set(-1.85,0,.2);C.set(.45,Math.min(6.4,cy+H/2-5.3),0)}else{SP.set(-4.1,0,.2);C.set(1.5,3.12,0)}HAND.set(SP.x+(tall?.8:.95),tall?2.7:2.0,0);IN=Math.atan2(HAND.y-C.y,HAND.x-C.x);if(IN<0)IN+=TAU;
  shake=Math.max(0,shake-dt*2.6);const s=CALM?0:shake*.13;P3.set(cx+J(s),cy+J(s),-.5);const pk=title?1:0;camera.position.set(P3.x+(title?-.4:.25),P3.y+.55,d-.5);camera.lookAt(P3);
  // the cloths go to the edges of the picture
  const wantC=G.mode==='curtain'&&G.phase==='run'?1-ease((G.T-1.55)/.5):0;curtain=G.mode==='curtain'?Math.min(wantC,ease(G.T/.6)):Math.max(0,curtain-dt*2);if(G.mode==='curtain'&&G.T>.8&&actOn!==G.act)dress(G.act);
  const top=cy+H/2,open=half*(tall?.98:.86);halfC.forEach((o,i)=>{const sgn=i?1:-1,inner=mix(open,-.05,curtain),wd=half+4-inner;o.scale.set(-sgn*wd,top+2,1);o.position.set(cx+sgn*(half+4),top+2,-1.7);o.visible=true});
  wings.forEach((o,i)=>{const sgn=i?1:-1;o.scale.set(-sgn*(tall?1.7:2.4),top+2,1);o.position.set(cx+sgn*(half+(tall?1.45:1.6)),top+2,.9)});valance.scale.set(half*2+6,tall?1.5:1.0,1);valance.position.set(cx-half-3,top+(tall?.5:.45),1);trim.scale.set(half*2+6,1,1);trim.position.set(cx,top+.45,1.1);trim.visible=false;
  back.position.x=cx;const bs=Math.max(1,(half*2+3)/BW,(top+2.5)/BH);back.scale.setScalar(bs);back.position.y=BH*bs/2-.05;SETS.forEach(o=>{o.position.x=tall?0:cx+.6;o.scale.setScalar(tall?.62:1);o.position.z=tall?-1.4:0});
  for(let i=0;i<17;i++)lampGlow.put((i-8)*1.35,.2,2.3,0,0,0,.9+Math.sin(t*3+i)*.05);
  // the wheel comes down on its rod, turns, and bursts
  if(G.mode==='enter')drop=1-ease(G.T/.5);else if(G.mode==='curtain')drop=1;else if(G.mode==='break')drop=0;else drop=Math.max(0,drop-dt*4);if(title)drop=0;const gone=G.mode==='break'||G.mode==='curtain'||G.won,up=drop*7;pop=Math.max(0,pop-dt*7);jolt=Math.max(0,jolt-dt*9);
  const wx=C.x-Math.cos(IN)*jolt*.12,wy=C.y+up-Math.sin(IN)*jolt*.12,turn=title?t*.9:G.turn;wheel.position.set(wx,wy,0);wheel.rotation.z=IN+turn;wheel.visible=G.mode!=='curtain';hanger.position.set(wx,wy+(gone?Math.min(9,G.T*G.T*9):0),0);
  bits.forEach((b,i)=>{if(gone&&G.mode!=='curtain'){b.vy-=13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.rx+=b.wx*dt;b.ry+=b.wy*dt}b.o.position.set(b.x,b.y,b.z);b.o.rotation.set(b.rx,b.ry,b.r,'XYZ');b.o.scale.set(w.r,w.r,DISC)});if(gone){wheel.rotation.z=0;wheel.position.set(C.x,C.y,0)}
  const pin=(a,kind,s=1)=>{const f=IN+a+turn,r=w.r-DIP;pen(kind,wx+Math.cos(f)*r,wy+Math.sin(f)*r,0,f,s)};
  if(!gone&&!title){for(const p of w.pins)pin(p.a,p.old?'tack':p.gold?'gold':G.act);for(const g of w.gifts)if(!g.got){const f=IN+g.a+turn,r=w.r+.36,x=wx+Math.cos(f)*r,y=wy+Math.sin(f)*r;(g.k==='star'?starI:heartI).put(x,y,.05,0,0,g.k==='star'?f-PI/2:Math.sin(t*4)*.15,1+Math.sin(t*5)*.06);halo.put(x,y,-.3,0,0,0,1.15,1.15,1,WHITE)}}else if(title)for(let i=0;i<5;i++)pin(i*1.17,0);
  if(G.air){const q=clamp(G.air.t/FLY),r=w.r-DIP,x=mix(HAND.x,wx+Math.cos(IN)*r,q),y=mix(HAND.y,wy+Math.sin(IN)*r,q);pen(G.air.gold?'gold':G.act,x,y,0,IN);if(G.air.gold)halo.put(x,y,-.1,0,0,0,2,2,1,WHITE)}
  for(let i=loose.length;i--;){const o=loose[i];o.t+=dt;o.vy-=17*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.rz+=o.w*dt;if(o.y<.12&&o.vy<0&&o.z<2.6){o.y=.12;o.vy*=-.35;o.vx*=.6;o.vz*=.6;o.w*=.4;o.floor=1}if(o.t>1.6||o.y<-5){loose.splice(i,1);continue}const f=clamp((1.6-o.t)*4);pen(o.kind,o.x,o.y,o.z,o.rz,f,0,0)}
  // the face looks at the pencil, winks and grumbles
  if(w.boss){const fr=!gone;face.visible=fr;face.position.set(wx,wy,0);face.scale.setScalar(w.r/1.55);ouch=Math.max(0,ouch-dt*2.6);glad=Math.max(0,glad-dt);const nod=Math.sin(t*2)*.03;face.rotation.z=nod+Math.sin(ouch*22)*ouch*.08;const dx=HAND.x-C.x,dy=HAND.y-C.y,l=Math.hypot(dx,dy),wink=t%3.4<.13;eyes.forEach(e=>{e.p.position.set(dx/l*.1,dy/l*.11,.08);e.scale.y=ouch>.45?.25:wink?.12:1;e.b.rotation.z=glad>0?-e.s*.12:e.s*(.28+ouch*.2);e.b.position.y=.42+(glad>0?.08:-ouch*.06)});if(glad>0)mouth.scale.set(1.15,1.15+Math.sin(t*22)*.2,1);else if(ouch>0)mouth.scale.set(.5,1.35,1);else mouth.scale.set(.85,.5,1)}
  if(!title){const A=$('ammo');if(shown.ammo!==w.need+'/'+w.in+G.golden){shown.ammo=w.need+'/'+w.in+G.golden;A.innerHTML=Array.from({length:w.need},(_,i)=>`<i class="${i<w.in?'off':i===w.in?'next':''}"></i>`).join('');A.classList.toggle('gold',G.golden)}}
  drawStudent(G,dt,t);sky.visible=false;const dim=G.mode==='curtain'?1:0;hemi.intensity=2.1;sun.intensity=2.5;sun.target.position.set(cx,2,-1);sun.position.set(cx-4.5,12,11)}

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:112+G.n*1.6,key:[0,-3,2,-2,5][G.act],lead:[0,4,7,12,7,4,9,7,5,9,12,9,7,4,2,4],bass:[0,5,7,0],shift:3,seed:31});
const spot=(G,a)=>{const f=IN+a+G.turn;return[C.x+Math.cos(f)*G.wheel.r,C.y+Math.sin(f)*G.wheel.r,f]};
function happened(e,G){switch(e.k){
  case'wheel':wheelOn(G);if(e.boss){say(NAMES[G.act],'The star of the play');chord([262,330,392,523],.22,.13,.09)}else hiss(400,900,.25,.08);break;
  case'throw':swing=.125;hiss(1400,3200,.09,.2,.8);if(e.gold)tone(700,1500,.14,.12,'triangle');break;
  case'stick':{const[x,y]=spot(G,e.a);jolt=1;ouch=1;tone(190,85,.09,.32,'triangle');hiss(900,300,.05,.24,1.2);const n=Math.min(e.streak-1,12);tone(392*2**(n/12),392*2**(n/12),.14,.08,'triangle',.02);const c=looks[wheel.name][1].color;for(let i=0;i<7;i++)scrap(x,y,.2,c,3,.12,.6,Math.cos(IN)*2,1);break}
  case'bounce':{const[x,y]=spot(G,e.a);swing=0;fling(G.act,x+Math.cos(IN)*.9,y+Math.sin(IN)*.9,IN,-3.4,5.2,1.6,15);tone(1500,900,.1,.18,'square');tone(2100,1300,.12,.08,'square',.02);for(let i=0;i<9;i++)scrap(x+Math.cos(IN)*.9,y+Math.sin(IN)*.9,.2,'#fff2a0',4,.13,.5);break}
  case'hurt':shake=1;sad=.5;glad=.9;say(e.why==='slow'?'Too slow!':'Clink!',e.why==='slow'?'The crowd wants a show':'Two pencils bumped');tone(440,120,.4,.14,'triangle',.05);break;
  case'hurry':say('Hurry!','The crowd is waiting');chord([440,440],.12,.12,.16);break;
  case'smash':{const[x,y,f]=spot(G,e.a);fling(e.old?'tack':G.act,x,y,f,Math.cos(f)*5,Math.sin(f)*4+3,2,13);say('Smash!','+20');tone(300,60,.2,.3,'square');hiss(1800,400,.2,.25);break}
  case'gold':say('Golden pencil!','It smashes through anything');chord([784,988,1175,1568],.2,.12,.06);break;
  case'star':case'heart':{const[x,y]=spot(G,e.a);chord(e.k==='star'?[988,1319]:[659,880,1109],.2,.13,.06);say(e.k==='star'?'Star':'A heart back',e.k==='star'?'+25':'');for(let i=0;i<12;i++)scrap(x,y,.2,e.k==='star'?'#ffd84a':'#ff6f8a',4,.14,.8);break}
  case'break':{joy=e.boss?1.6:.6;shake=e.boss?1:.4;bits.forEach((b,i)=>{const a=IN+G.turn+b.r,m=a+TAU/slices/2;b.r=a;b.x=b.y=b.z=b.rx=b.ry=0;b.vx=Math.cos(m)*(3.4+noise(i)*2);b.vy=Math.sin(m)*3.4+4.2;b.vz=1+noise(i+5)*2.4;b.wx=J(9);b.wy=J(9)});for(const p of G.wheel.pins){const[x,y,f]=spot(G,p.a);fling(p.old?'tack':p.gold?'gold':G.act,x,y,f,Math.cos(f)*4,Math.sin(f)*4+3,1+Math.random()*2,J(18))}
    burst(C.x,C.y,.4,e.boss?70:22,e.boss?8:5,.22);hiss(1200,200,.3,.35,.6);tone(160,50,.25,.35);chord(e.boss?[523,659,784,1047,1319]:[523,659,784],.25,.13,.07);say(e.boss?'What a show!':e.clean?'Clean wheel!':'Wheel done!','+'+e.p);break}
  case'curtain':say(ACTS[e.act].n,e.heart?'New pencils, and a heart back':'New pencils');chord([392,523,659,784],.35,.12,.12);hiss(500,1100,.6,.12);break;
  case'won':say('Bravo!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(SP.x+1,3,1,70,7,.24);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The final bow':innerWidth<560?`Wheel ${G.n%PER+1} of ${PER}`:`${ACTS[G.act].n}, wheel ${Math.min(PER,G.n%PER+1)} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach||G.mode!=='play'&&G.mode!=='enter')return'';if(G.n===0)return G.wheel.in<2?(touchy()?'Tap':'Press Space')+' to throw a pencil':'Never hit another pencil';if(G.n===1&&G.wheel.in<2)return'Hit the stars on the rim for extra points';return''};
const infoOf=G=>`${G.won?'All five plays, ':''}${G.n} wheel${G.n===1?'':'s'}, ${G.stuck} pencil${G.stuck===1?'':'s'}, ${G.stars} star${G.stars===1?'':'s'}, reached ${G.act===2?'the sea':ACTS[G.act].n.toLowerCase()}`;
const overOf=G=>G.won?'Take a bow!':'The curtain falls!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.pencilBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.pencilBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.PENCIL={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
