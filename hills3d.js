/* The look, the sound and the controls of Tiny Hills. What happens (sliding, flying, the night) is decided in hills-rules.js; this draws it.
   x goes right, y goes up; the chick slides at z 0 over strips of hills. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260630';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260630';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260630';
import * as K from './rumble-pose.js?v=202612260630';
import {newGame,PLACES,STEP,SEA,R as LOW,HEAVY} from './hills-rules.js?v=202612260630';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.hillsBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.hillsMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.hillsMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.3;Object.assign(sun.shadow.camera,{left:-16,right:16,top:14,bottom:-12,near:1,far:60});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));

/* ---------- the hills: one strip for every island, and a pattern that follows the ground ---------- */
const LOOKS=[{top:'#8fe05a',a:'#5cc24a',b:'#79d455',c:'#46a83e',kind:0},{top:'#ffe7a0',a:'#ffc766',b:'#ffd98a',c:'#f2a848',kind:1},{top:'#ffb8dc',a:'#ff7ab8',b:'#ffffff',c:'#e85a9e',kind:2},{top:'#ffffff',a:'#9fd4f8',b:'#d4eeff',c:'#76b8ec',kind:3},{top:'#a88af8',a:'#6a48d8',b:'#8262ec',c:'#4c30b0',kind:4}];
const hillT=LOOKS.map(({top,a,b,c,kind})=>{const t=texture(canvas(512,1024,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=top;x.fillRect(0,0,w,300);for(let i=0;i<40;i++){x.fillStyle=i%2?'rgba(255,255,255,.22)':'rgba(0,40,40,.06)';x.beginPath();x.ellipse(noise(i)*w,noise(i+.5)*250,9+noise(i+.2)*16,5,0,0,TAU);x.fill()}
  x.fillStyle=b;const y0=330;if(kind===0||kind===2)for(let j=0;j<8;j++)x.fillRect(0,y0+j*92+46,w,46);if(kind===1)for(let j=0;j<8;j++){x.beginPath();for(let i=0;i<=16;i++)x.lineTo(i*32,y0+j*92+(i%2?34:0));for(let i=16;i>=0;i--)x.lineTo(i*32,y0+j*92+(i%2?34:0)+40);x.fill()}
  if(kind===3)for(let j=0;j<8;j++)for(let i=0;i<4;i++){x.beginPath();x.arc(i*128+(j%2)*64+32,y0+j*88+50,27,0,TAU);x.fill();if(j%2&&i===3){x.beginPath();x.arc(-32+0,y0+j*88+50,27,0,TAU);x.fill()}}
  if(kind===4)for(let j=0;j<8;j++)for(let i=0;i<3;i++){const X=i*170+(j%2)*85+45,Y=y0+j*88+50;x.fillStyle=(i+j)%3?b:'#ffd23a';x.beginPath();for(let q=0;q<10;q++){const e=q/10*TAU-PI/2,r=q%2?13:30;x.lineTo(X+Math.cos(e)*r,Y+Math.sin(e)*r)}x.fill()}
  x.fillStyle=c;x.fillRect(0,300,w,20);x.fillStyle='rgba(255,255,255,.45)';x.fillRect(0,286,w,14)}),true);t.wrapT=THREE.ClampToEdgeWrapping;return t});
const strips=LOOKS.map((l,i)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:hillT[i],roughness:.85,side:THREE.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m});
// the outline of a strip from the back over the top and down the front: z, how far below the ground, where in the picture
const CUT=[[-7,-1.5,.0],[-4.5,-.35,.1],[-1.6,0,.18],[1,0,.262],[1.3,-.1,.288],[1.42,-.32,.31],[1.42,-11,.995]];
function hills(G){strips.forEach((m,n)=>{const s=G.isles[n],a=Math.ceil(s.x0/STEP),b=Math.floor(s.x1/STEP),P=[],U=[],I=[],k=CUT.length;for(let i=a;i<=b;i++){const y=G.H[i];for(const[z,d,v]of CUT){P.push(i*STEP,y+d,z);U.push(i*STEP/5.2,1-v)}if(i<b)for(let j=0;j<k-1;j++){const q=(i-a)*k+j;I.push(q,q+1,q+k,q+1,q+k+1,q+k)}}
  // the two ends are closed
  for(const i of[a,b]){const o=P.length/3,y=G.H[i];for(const[z,d]of CUT){P.push(i*STEP,y+d,z);U.push(.1,1-.31-clamp(-d*.06,0,.6))}P.push(i*STEP,y-11,-7);U.push(.1,.02);for(let j=0;j<k-1;j++)I.push(o+k,o+j,o+j+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();m.geometry.dispose();m.geometry=g})}
const seaT=texture(canvas(256,256,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,256,256);x.strokeStyle='#d4ecff';x.lineWidth=9;x.lineCap='round';for(let j=0;j<4;j++)for(let i=0;i<2;i++){x.beginPath();x.arc(i*128+(j%2)*64+34,j*64+20,24,.5,PI-.5);x.stroke()}}),true);seaT.repeat.set(30,9);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(150,46).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:seaT,roughness:.35})),deep=new THREE.Mesh(new THREE.PlaneGeometry(150,14),new THREE.MeshStandardMaterial({roughness:.6}));sea.frustumCulled=deep.frustumCulled=false;scene.add(sea,deep);

/* ---------- what stands on the hills and flies in the sky ---------- */
const blob=(c,x,y,z,a,b=a,d=a,r=[0,0,0])=>part(ball,c,[x,y,z],r,[a,b,d]),flower=(c,x,z,h)=>[bar('#3a9a44',[x,-.1,z],[x,h,z],.025),N(5,(i,q)=>blob(c,x+Math.cos(q)*.12,h+Math.sin(q)*.12,z,.08,.08,.04)),blob('#ffd23a',x,h,z+.03,.07,.07,.05)];
const DECO=[
  [[bar('#8a5a34',[0,-.3,0],[0,1.1,0],.13),blob('#46b04a',0,1.7,0,.85,.95,.8),blob('#62cc58',.35,1.35,.35,.5),blob('#58c052',-.4,1.45,.25,.45)],[flower('#ff6aa8',-.35,.2,.45),flower('#ffffff',.1,0,.6),flower('#ff9a3a',.5,.25,.4)],[blob('#58c052',0,.12,0,.6,.45,.45),blob('#6ad860',.5,.05,.1,.4,.32,.35),blob('#ff5a4d',.1,.42,.36,.06),blob('#ff5a4d',-.25,.25,.38,.06),blob('#ff5a4d',.5,.2,.4,.06)]],
  [[bar('#a8703f',[0,-.3,0],[.14,.9,0],.1),bar('#b87c48',[.14,.86,0],[.42,1.9,0],.085),N(7,(i,q)=>blob(i%2?'#3fbf5a':'#2fa84c',.42+Math.cos(q)*.6,1.86,Math.sin(q)*.6,.68,.06,.19,[0,-q,-.42])),blob('#7a4a28',.38,1.75,.15,.13),blob('#7a4a28',.52,1.72,-.02,.13)],[bar('#ffffff',[0,-.3,0],[0,1.5,0],.045),N(8,(i,q)=>part(new THREE.CylinderGeometry(.02,1,.5,3,1,false,q,TAU/8),i%2?'#ffffff':'#ff5a4d',[0,1.55,0]))],[blob('#ff9a5a',0,.05,0,.32,.22,.3),N(5,(i,q)=>blob('#ffb27a',Math.cos(q)*.25,.14,Math.sin(q)*.2,.12,.16,.1))]],
  [[bar('#ffffff',[0,-.3,0],[0,1.35,0],.07),part(new THREE.CylinderGeometry(.62,.62,.2,32).rotateX(PI/2),'#ff4d8a',[0,1.8,0]),part(ring(.4,.07,32),'#ffffff',[0,1.8,.11]),part(ring(.17,.06,24),'#ffffff',[0,1.8,.11])],[bar('#ffffff',[0,-.3,0],[0,1.1,0],.1),part(ring(.32,.1,20,PI),'#ffffff',[.32,1.1,0]),N(5,i=>part(rod(.107,.107,.12,14),'#ff4d5e',[0,.05+i*.24,0]))],[blob('#7ae0c8',0,.1,0,.36,.36,.32),blob('#ffd23a',.55,.05,.1,.28,.28,.26),blob('#b478ff',.25,.02,.35,.22)]],
  [[bar('#8a5a34',[0,-.3,0],[0,.5,0],.12),[0,1,2].flatMap(i=>[part(new THREE.ConeGeometry(.85-i*.2,.95,16),'#2f9a72',[0,.85+i*.5,0]),part(new THREE.ConeGeometry(.55-i*.16,.5,16),'#ffffff',[0,1.1+i*.5,0])])],[blob('#ffffff',0,.25,0,.45),blob('#ffffff',0,.85,0,.31),blob('#2a2d48',-.1,.92,.27,.045),blob('#2a2d48',.1,.92,.27,.045),part(new THREE.ConeGeometry(.06,.3,10),'#ff8a3a',[0,.83,.42],[PI/2,0,0]),part(ring(.27,.07,24),'#ff4d5e',[0,.62,0],[PI/2,0,0])],[blob('#ffffff',0,0,0,.75,.35,.5),blob('#eef8ff',.6,-.02,.1,.45,.25,.4)]],
  [[N(4,i=>part(new THREE.ConeGeometry(.22-.03*i,1.5-i*.25,6),['#7af0ff','#ff8ae0','#b8a0ff','#7af0ff'][i],[(i-1.5)*.32,.45-i*.06,(i%2)*.2],[0,0,(1.5-i)*.2]))],[bar('#ffe9a0',[0,-.3,0],[0,1.2,0],.05),part(starG(.45,.12),GOLD,[0,1.6,0])],[blob('#ff8ae0',0,.45,0,.42,.26,.42),bar('#fff0ff',[0,-.2,0],[0,.4,0],.13),blob('#ffffff',.15,.58,.28,.07),blob('#ffffff',-.17,.55,.28,.06)]]].map(l=>l.map(g=>many(join([g]),solid,9)));
const puff=many(join(N(5,i=>part(ball,'#ffffff',[(i-2)*.9,Math.sin(i*2.1)*.2+(i===2?.35:0),noise(i)*.4],[0,0,0],[1.1-.24*Math.abs(i-2),.74-.1*Math.abs(i-2),.7]))),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:'#90a0c8',emissiveIntensity:.55}),16,false,false),mound=many(new THREE.SphereGeometry(1,40,24),new THREE.MeshStandardMaterial({roughness:1}),18,false,false);
const coinI=many(join([part(new THREE.CylinderGeometry(.27,.27,.09,28).rotateX(PI/2),GOLD),part(ring(.2,.03,24),'#ffe48a',[0,0,.05]),part(starG(.11,.02),'#fff2b8',[0,0,.05]),part(ring(.2,.03,24),'#ffe48a',[0,0,-.05]),part(starG(.11,.02),'#fff2b8',[0,0,-.05])]),paint({roughness:.3,emissive:'#ff9a00',emissiveIntensity:.3}),40,false),rays=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),6,false);
const SKY=[['#a8e8ff','#48b0f8','#d8f6ff'],['#7ae0f0','#2f9af0','#c8f8f4'],['#ffc8e8','#9a8af8','#ffe0f0'],['#c0e0ff','#4a80e0','#ffe0d0'],['#5a4ac8','#1c1a5c','#c878d8']].map(l=>l.map(c=>new THREE.Color(c))),SEAC=['#4ab8f0','#38d0d8','#a890f8','#70b0f0','#5a50c8'].map(c=>new THREE.Color(c)),MOUND=['#8ad8a0','#8adcc8','#e8a8e0','#a8c8f0','#6a58c8'].map(c=>new THREE.Color(c));'abc'.split('').forEach((c,i)=>skyM.uniforms[c].value.copy(SKY[0][i]));sea.material.color.copy(SEAC[0]);

/* ---------- the night that comes from behind ---------- */
const nightT=texture(canvas(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(18,14,58,1)');g.addColorStop(.72,'rgba(22,18,70,.95)');g.addColorStop(.88,'rgba(36,30,100,.6)');g.addColorStop(1,'rgba(50,44,130,0)');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const X=noise(i)*w*.8,Y=noise(i+.5)*h;x.fillStyle=i%4?'rgba(255,255,255,.8)':'#ffe48a';x.beginPath();x.arc(X,Y,.7+noise(i+.2)*1.1,0,TAU);x.fill()}})),nightM=new THREE.Mesh(new THREE.PlaneGeometry(60,44),new THREE.MeshBasicMaterial({map:nightT,transparent:true,depthWrite:false,toneMapped:false}));nightM.renderOrder=5;scene.add(nightM);
const moon=mesh([blob('#ffeeb0',0,0,0,1.25,1.25,.5),blob('#f4d88a',-.6,.55,.36,.2,.2,.1),blob('#f4d88a',.65,-.55,.34,.24,.24,.1),blob('#f4d88a',.1,.85,.32,.13,.13,.08),part(ring(.2,.045,20,PI),'#5a4a7a',[-.36,.12,.47],[0,0,PI]),part(ring(.2,.045,20,PI),'#5a4a7a',[.4,.12,.47],[0,0,PI]),blob('#5a4a7a',.03,-.4,.47,.13,.17,.06),blob('#ff9aa8',-.62,-.22,.42,.17,.12,.05),blob('#ff9aa8',.68,-.22,.42,.17,.12,.05),part(new THREE.ConeGeometry(.72,1.5,24),'#5a7af0',[-.35,1.55,0],[0,0,.4]),part(ring(.68,.13,28),'#ffffff',[-.12,.96,0],[PI/2+.1,.4,0],[1,.6,1]),blob('#ffffff',-.68,2.3,0,.2)],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:'#6a5a30',emissiveIntensity:.6}),false);moon.renderOrder=6;

/* ---------- the chick with its tiny wings, and the rider ---------- */
const chick=new THREE.Group();scene.add(chick);
const body=mesh([blob('#ffd83a',0,0,0,.6,.42,.34),blob('#fff0a8',.04,-.12,0,.48,.31,.3),blob('#ffd83a',.56,.2,0,.31,.31,.3),blob('#ffe46a',.52,.52,0,.045,.13,.045,[0,0,-.3]),blob('#ffe46a',.6,.53,0,.04,.12,.04,[0,0,-.7]),blob('#ffc21e',-.62,.12,0,.2,.09,.17,[0,0,-.5]),blob('#ffd83a',-.58,.2,.1,.18,.07,.08,[0,0,-.75]),blob('#ffd83a',-.58,.2,-.1,.18,.07,.08,[0,0,-.75]),part(new THREE.ConeGeometry(.1,.24,14),'#ff8a2a',[.94,.16,0],[0,0,-PI/2],[1,1,1.1]),[1,-1].flatMap(s=>[blob('#ffffff',.72,.27,s*.2,.1,.115,.09),blob('#20223a',.775,.275,s*.235,.062,.075,.055),blob('#ffffff',.8,.305,s*.275,.022),blob('#ff9a8a',.7,.09,s*.24,.075,.05,.04),blob('#ff8a2a',-.12,-.36,s*.2,.16,.05,.08)])],shiny,true,chick);
const wingG=join([blob('#ffc21e',-.12,.1,0,.27,.12,.05,[0,0,-.35]),blob('#ffd83a',-.08,.02,.012,.22,.1,.05,[0,0,-.15]),blob('#ffe46a',-.03,.06,.03,.13,.07,.04,[0,0,-.2])]),wings=[1,-1].map(s=>{const g=new THREE.Group(),m=new THREE.Mesh(wingG,shiny);m.castShadow=true;g.add(m);g.position.set(-.14,.06,s*.35);chick.add(g);return g});
// a present from every island: a flower, sunglasses, a candy bow, a scarf
const gifts=[[flower('#ff6aa8',.5,.22,.55).slice(1)],[[1,-1].map(s=>part(new THREE.CylinderGeometry(.125,.125,.04,20).rotateX(PI/2),'#2a2d48',[.75,.27,s*.27],[0,s*.5,0])),bar('#ff4d8a',[.86,.29,.2],[.86,.29,-.2],.022),bar('#ff4d8a',[.7,.29,.3],[.42,.3,.31],.02),bar('#ff4d8a',[.7,.29,-.3],[.42,.3,-.31],.02)],[[1,-1].map(s=>blob('#36c0ff',.3,.4,s*.14,.09,.1,.14)),blob('#ffffff',.3,.4,0,.07)],[part(ring(.27,.075,24),'#ff4d5e',[.36,.07,0],[0,PI/2,.35]),part(slab(.12,.42,.06,.03,.015),'#ff4d5e',[.22,-.02,.38],[0,0,-.5])]].map(p=>mesh([p].flat(3),shiny,true,chick));
const seat=(q,t,up,o={})=>pose(q,{hip:[0,-.02+up*.03,0],hips:[8,0,0],chest:[14-up*20,0,0],head:[-6-up*6,0,0],armL:{u:[.45+up*.35,-.6+up*1.2,.62-up*.3],f:[.1+up*.2,-.45+up*1.3,.75-up*.4]},armR:{u:[-.45-up*.35,-.6+up*1.2,.62-up*.3],f:[-.1-up*.2,-.45+up*1.3,.75-up*.4]},legL:{at:[.36,.16,.1],knee:[1,.5,.9],out:10,pitch:12},legR:{at:[-.36,.16,.1],knee:[-1,.5,.9],out:10,pitch:12},...o});
const dive=(q,t)=>seat(q,t,0,{hips:[16,0,0],chest:[40,0,0],head:[-18,0,0],armL:{u:[.4,-.75,.62],f:[.05,-.6,.8]},armR:{u:[-.4,-.75,.62],f:[-.05,-.6,.8]}}),cheer=(q,t)=>seat(q,t,0,{chest:[-6,0,Math.sin(t*9)*5],head:[-10,0,0],armL:{u:[.55,.8,.15],f:[.25+Math.sin(t*9)*.12,.95,.1]},armR:{u:[-.55,.8,.15],f:[-.25+Math.sin(t*9)*.12,.95,.1]}}),nap=(q,t)=>seat(q,t,0,{hips:[14,0,0],chest:[36+Math.sin(t*2)*2,0,4],head:[24,0,12],armL:{u:[.4,-.75,.6],f:[.02,-.6,.8]},armR:{u:[-.4,-.75,.6],f:[-.02,-.6,.8]}});

let camX=null,camY=0,camH=11,rz=0,flap=0,joyT=0,shake=0,ext=0,end0=null,lift=0,squash=0,nightX=-40;
function fresh(G){camX=null;rz=flap=joyT=shake=ext=squash=0;end0=null;lift=0;nightX=G.night;hills(G);if(me)me.move=''}

/* ---------- one moment ---------- */
const cA=new THREE.Color(),SHUT=new THREE.Color('#fff2ee');
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,over=G.phase==='over'&&!title,won=over&&G.won,smooth=v=>dt?1-Math.exp(-dt*v):1;if(over)ext+=dt;joyT=Math.max(0,joyT-dt);shake=Math.max(0,shake-dt*3);squash=Math.max(0,squash-dt*4);
  const k=title?0:G.place,sleepy=!title&&(G.sleep>0||over&&!won);let X=G.x,Y=G.y,vx=G.vx,vy=G.vy;
  if(over){end0??={x:X,y:Y,vx,vy};const e=end0;if(won){X=e.x+11*ext;const go=Math.max(6,e.vy);Y=e.y+Math.min(5.5,go*(1-Math.exp(-ext*1)))+Math.sin(ext*2.4)*.35;vx=11;vy=3*Math.exp(-ext)+Math.cos(ext*2.4)}else{e.vx*=1-Math.min(1,dt*2.2);e.vy-=20*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const g=G.ground(e.x),low=(g??SEA)+LOW;if(e.y<low){e.y=low;e.vy=0}X=e.x;Y=e.y;vx=3;vy=g===null?0:3*G.slope(e.x)}}
  // the camera: the higher the flight, the more it shows
  const base=wide?-3.1:-6.4,W0=wide?0:9.6/asp,want=Math.max(wide?11.2:W0,Y+2.9-base);camH+=(want-camH)*smooth(want>camH?5:1.4);if(camX===null)camH=want;const H=camH,W=H*asp,d=H/2/Math.tan(16*PI/180),lead=W*(wide?.2:.18)+clamp(vx*.05,0,1),wx=X+lead;if(camX===null)camX=wx;camX+=(wx-camX)*smooth(over?3:16);if(!over)camX=clamp(camX,wx-1.1,wx+1.1);camY=base+H/2;const s=CALM?0:shake*.15;camera.position.set(camX+J(s),camY+2.2+J(s),d);camera.lookAt(camX,camY,0);
  const x0=camX-W/2-3,x1=camX+W/2+3,Wb=W*1.5,b0=camX-Wb/2-7,b1=camX+Wb/2+7;for(let i=0;i<3;i++)skyM.uniforms['abc'[i]].value.lerp(SKY[k][i],smooth(1.6));skyM.uniforms.n.value+=((k===4?1:0)-skyM.uniforms.n.value)*smooth(1.5);sea.material.color.lerp(SEAC[k],smooth(1.6));deep.material.color.copy(sea.material.color).multiplyScalar(.8);
  hemi.intensity=k===4?1.7:1.95;sun.intensity=2.3;sun.color.set(k===3||k===2?'#ffe0c8':'#fff4de');sun.target.position.set(Math.round(camX),1,0);sun.position.set(sun.target.position.x+6,17,13);
  sea.position.set(camX,SEA+Math.sin(t*1.6)*.05,-22);seaT.offset.set(camX/5+t*.05,0);deep.position.set(camX,SEA-7+Math.sin(t*1.6)*.05,1);
  strips.forEach((m,i)=>{const q=G.isles[i];m.visible=q.x1>x0-2&&q.x0<x1+2});
  // far hills, clouds, and the things that grow
  for(let i=Math.floor((b0-camX*.6)/7);i*7<b1-camX*.6;i++){const n=noise(i+.31),q=i*7+camX*.6;mound.put(q+n*3,SEA-1,-19-n*4,0,0,0,4.6+n*2.4,3.6+n*4,2,cA.copy(MOUND[k]).lerp(SKY[k][2],.25+n*.25))}
  for(let i=Math.floor((b0-camX*.45)/8);i*8<b1-camX*.45;i++){const n=noise(i+.77);puff.put(i*8+camX*.45+n*4,(wide?8.5:9)+n*7,-14-n*3,0,0,0,1.1+n*.8,undefined,undefined,k===3||k===2?SHUT:WHITE)}
  for(let i=Math.floor(x0/2.3);i*2.3<x1;i++){const n=noise(i*1.7+.2),q=i*2.3+n*1.3,n2=q>0?G.isles.findIndex(s=>q>s.x0+1&&q<s.x1-1.5):-1;if(n2<0||n<.22)continue;const g=G.ground(q);if(g===null)continue;const kind=Math.floor(noise(i+.6)*3);DECO[n2][kind].put(q,g-.12-(kind===0?.1:0),-1.9-noise(i+.4)*1.6,0,(n-.5)*.8,0,.9+noise(i+.9)*.45)}
  for(const q of G.gems)if(!q.got&&q.x>x0&&q.x<x1)coinI.put(q.x,q.y+Math.sin(t*3+q.x)*.05,0,0,t*3+q.x,0,1);
  // the chick
  const hold=!title&&!over&&G.hold&&!G.carry,on=!title&&!over?G.on:!won,ang=on&&!over?Math.atan(G.slope(G.x)):Math.atan2(vy,Math.max(4,vx));rz+=(clamp(ang,-1.05,.95)-rz)*smooth(on?18:9);const e=1-.18*Math.sin(squash*PI);lift+=((hold?1:0)-lift)*smooth(14);
  chick.position.set(X,Y-.02,0);chick.rotation.z=rz;chick.scale.set(1/Math.sqrt(e),e,1/Math.sqrt(e));const hot=!over&&!title&&G.hot();flap+=dt*(won?17:G.carry&&!title?26:hold||on?3:20);const f=Math.sin(flap*(1)),up=hold?-.15:on&&!won?.12+f*.08:.55+f*.6;wings.forEach((w,i)=>w.rotation.set((i?1:-1)*up*-1.1,(i?-1:1)*.25,-.1));gifts.forEach((m,i)=>m.visible=!title&&(G.place>i||won));body.material.emissive.set(hot?'#ff7a00':'#000000');body.material.emissiveIntensity=hot?.22:0;
  const c=Math.cos(rz),s2=Math.sin(rz),ox=-.1,oy=-.14;p.at.visible=true;p.at.rotation.set(0,0,rz);p.at.position.set(X+c*ox-s2*oy,Y+s2*ox+c*oy,0);p.st.root.rotation.y=PI/2;
  if(sleepy)act(p,'nap',.3,dt,q=>nap(q,t));else if(won||joyT>0)act(p,'cheer',.18,dt,q=>cheer(q,t));else if(hold)act(p,'dive',.14,dt,q=>dive(q,t));else act(p,'seat',.16,dt,q=>seat(q,t,on||title?0:.28));
  if(sleepy&&dt&&Math.random()<.12)scrap(X+.6,Y+1,.4,'#cfd8ff',.6,.2,1.1,-.6,0,2.4);
  if(hot){rays.put(X,Y+.2,-.6,0,0,0,3.4+Math.sin(t*9)*.25,3.4,1,cA.set('#d07a1c'));if(dt)for(let i=0;i<2;i++)scrap(X-.5+J(.4),Y+J(.4),J(.5),CONFETTI[Math.random()*5|0],1.2,.17,.6,-vx*.3)}
  if(dt&&!over&&!title&&on&&vx>6&&Math.random()<vx*.04)scrap(X-.5,Y-.35,J(.5),LOOKS[k].top,1.6,.13,.5,-1.5,0,.8);if(dt&&!over&&!on&&vx>11)scrap(X-.6,Y+J(.5),J(.5),'#ffffff',.4,.1,.45,-2);
  // the night
  nightX+=(G.night-nightX)*(title?1:smooth(G.sleep>0?2.5:14));const nx=over&&!won?nightX+clamp(ext*1.2)*Math.max(0,X+W-nightX)*.8:nightX;nightM.visible=moon.visible=!title&&!won;nightM.position.set(nx-26+(over?6:0),camY,2.2);nightM.scale.set(1,Math.max(1,H/40),1);const mx=over?X-1.5:nx-2.6;moon.visible&&=mx>camX-W/2-3;moon.position.set(mx,camY+H*(wide?.2:.16)+Math.sin(t*1.3)*.25,2.6);moon.rotation.z=Math.sin(t*1.1)*.08;moon.scale.setScalar(wide?1:1.1)}

/* ---------- the music ---------- */
const TUNES=[{speed:116,key:3,lead:[0,4,7,9,12,9,7,4],bass:[0,5,-3,-5],shift:3,seed:5},{speed:120,key:0,lead:[7,9,7,4,12,9,7,2],bass:[0,-3,5,-5],shift:2,seed:11},{speed:124,key:5,lead:[12,11,7,4,7,9,4,2],bass:[0,5,-3,2],shift:5,seed:17},{speed:126,key:-2,lead:[0,7,4,7,12,7,9,4],bass:[0,-4,5,-5],shift:3,seed:23,voice:'sine'},{speed:134,key:2,lead:[12,12,9,7,14,12,9,7],bass:[0,-3,5,7],shift:3,seed:31}],tuneOf=G=>TUNES[G.place];

/* ---------- what the rules say happened ---------- */
function happened(e,G){const X=G.x,Y=G.y;switch(e.k){
  case'slide':joyT=.45;say(e.row===3?'Fever!':e.row>1?`Perfect x${e.row}!`:'Perfect slide!',e.row===3?'Double points':'+'+e.n);chord([523+e.row*24,784+e.row*24,1047+e.row*24],.16,.12,.05);hiss(900,2600,.22,.14,.7);burst(X,Y,.3,8+Math.min(6,e.row)*3,4,.15);break;
  case'land':squash=1;tone(e.hard?130:170,60,.13,e.hard?.3:.16,'sine');if(e.hard){shake=.5;for(let i=0;i<8;i++)scrap(X,Y-.3,J(.8),LOOKS[G.place].top,3,.17,.6)}if(e.lost)say('Fever over','Land where the hill goes down');break;
  case'coin':chord([1175+e.n%6*60,1568+e.n%6*60],.09,.06,.04);for(let i=0;i<4;i++)scrap(e.x,e.y,0,'#ffd23a',2.4,.11,.4);break;
  case'cloud':say('Up in the clouds!','+'+e.n);chord([784,988,1319],.25,.1,.07);for(let i=0;i<14;i++)scrap(X+J(2),Y+J(1),J(1),'#ffffff',2,.28,.9);break;
  case'splash':shake=.6;say('Splash!','Jump off the last hill with speed');hiss(1400,300,.35,.32,.6);tone(300,700,.25,.14,'sine');for(let i=0;i<22;i++)scrap(X,Y,J(1),i%2?'#d8f4ff':'#7ad0ff',4,.2,.8,0,0,4);break;
  case'gust':say('Flap, flap!');for(let i=0;i<4;i++)hiss(500,1300,.1,.2,.7,i*.11);for(let i=0;i<8;i++)scrap(X-.3,Y-.3,J(1),'#fff0a8',2,.15,.7);break;
  case'isle':joyT=1;say(PLACES[e.m].n,e.heart?'+100, and a heart back':'+100, and a present for your chick',2.4);chord([523,659,784,1047],.28,.12,.09);burst(X,Y+1,0,30,6,.2);break;
  case'night':shake=.7;say('Good night!',G.hearts>0?'Wake up and slide faster':'');chord([523,440,349,262],.4,.13,.16);break;
  case'won':say('It can fly!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X+3,Y+2,0,80,8,.22);break;
  case'over':break}}
const lineOf=G=>G.won?'All five islands':`Island ${G.place+1} of 5, night ${Math.max(0,Math.round((G.x-G.night)*3.28))} ft`;
const hintOf=G=>{if(G.phase==='over')return'';const P=touchy()?'Hold':'Hold Space';if(!G.started)return P+' when the hill goes down, let go when it goes up';if(!G.teach||G.slides>1||G.t>30)return'';return'Down the hill: hold. Up the hill: let go'};
const infoOf=G=>`${G.place+(G.won?1:0)} of 5 islands, ${G.slides} perfect slide${G.slides===1?'':'s'}, ${G.coins} coins`;
const overOf=G=>G.won?'Your chick can fly!':'Sweet dreams!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.hillsBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.hillsBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.HILLS={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
