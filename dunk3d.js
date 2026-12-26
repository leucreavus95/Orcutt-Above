/* The look, the sound and the controls of Dunk Flight. What happens (the flight, the rims, the points) is decided in dunk-rules.js; this draws it.
   x goes right, y goes up; the ball flies at z 0 and the hoops lie flat around it. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262302';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262302';
import {shadowShapes,lightStudent} from './student-light.js?v=202612262302';
import * as K from './rumble-pose.js?v=202612262302';
import {newGame,hoopAt,PLACES,PER,LAST,BALL} from './dunk-rules.js?v=202612262302';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.dunkBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.dunkMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.dunkMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.35,RB=.37,BALLS=[{a:'#f08a2e',b:'#3a2418'},{a:'#ffffff',b:'#2f8bff'},{a:'#23b26d',b:'#f4ffe8'},{a:'#ff5fa8',b:'#fff0f8'},{a:'#ffc62e',b:'#7a4a10'}];
Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-7,near:1,far:52});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));

/* ---------- five places behind the hoops ---------- */
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},T14=f=>texture(canvas(1536,1024,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';f(x,w,h)}),true),word=(x,s,a,b,z,c)=>{x.fillStyle=c;x.font=`${z}px ${FONT}`;x.fillText(s,a,b)};
const gymT=T14((x,w,h)=>{x.fillStyle='#ffd9a0';x.fillRect(0,0,w,h);x.fillStyle='#fff0d4';x.fillRect(0,0,w,330);x.fillStyle='#ff8a4a';x.fillRect(0,330,w,18);for(let i=0;i<6;i++){x.fillStyle=i%2?'#3a78d8':'#4a8cec';rr(x,i*256+5,h-250,246,250,14)}for(let i=0;i<3;i++){x.fillStyle='#ffffff';rr(x,60+i*512,60,392,210,12);x.fillStyle='#a8dcff';for(let j=0;j<4;j++)x.fillRect(76+i*512+j*92,76,82,178)}x.fillStyle='#2a2d48';rr(x,150,410,360,220,18);word(x,'24:18',330,535,116,'#ff6a4a');word(x,'SCHOOL CUP',330,446,36,'#ffd35a');['#ff5a4d','#ffc62e','#23b26d','#a45cf0'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(760+i*170,400);x.lineTo(880+i*170,400);x.lineTo(880+i*170,640);x.lineTo(820+i*170,600);x.lineTo(760+i*170,640);x.fill();word(x,'★',820+i*170,490,74,'#ffffff')})});
const stadT=T14((x,w,h)=>{x.fillStyle='#1d1b46';x.fillRect(0,0,w,h);for(let r=0;r<9;r++){x.fillStyle=r%2?'#2c2a66':'#343178';x.fillRect(0,h-120-(r+1)*92,w,92);for(let i=0;i<32;i++){const n=noise(r*40+i),X=i*48+24+(r%2)*22,Y=h-120-r*92-34;x.fillStyle=['#ffcf9a','#c98a5a','#8a5a38','#f0b88a'][n*4|0];x.beginPath();x.arc(X,Y-24,13,0,TAU);x.fill();x.fillStyle=PAL[(n*97|0)%6];rr(x,X-17,Y-10,34,38,12)}}x.fillStyle='#ff5a4d';x.fillRect(0,h-120,w,120);for(let i=0;i<3;i++)word(x,i%2?'GO GO GO':'DUNK!',256+i*512,h-56,76,'#ffffff')});
const wall=new THREE.Mesh(new THREE.PlaneGeometry(90,21),new THREE.MeshStandardMaterial({roughness:.95})),floor=new THREE.Mesh(new THREE.PlaneGeometry(110,26).rotateX(-PI/2),new THREE.MeshStandardMaterial({roughness:.7}));for(const m of[wall,floor]){m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
const plank=(a,b,l)=>texture(canvas(512,512,x=>{x.fillStyle=a;x.fillRect(0,0,512,512);x.fillStyle=b;for(let j=0;j<8;j++){x.fillRect(0,j*64,512,3);if(j%2)x.fillRect(0,j*64,512,64);x.fillRect((j*190)%512,j*64,4,64)}if(l){x.fillStyle=l;x.fillRect(0,250,512,14)}}),true),grassT=texture(canvas(256,256,x=>{x.fillStyle='#7ccf5a';x.fillRect(0,0,256,256);x.fillStyle='#74c653';x.fillRect(0,0,128,256);for(let i=0;i<90;i++){x.fillStyle=i%2?'#8edb6a':'#68b84a';x.fillRect(noise(i)*250,noise(i+.4)*250,3,8)}}),true),roofT=texture(canvas(256,256,x=>{x.fillStyle='#d86a4a';x.fillRect(0,0,256,256);for(let r=0;r<4;r++)for(let i=0;i<5;i++){x.fillStyle=(i+r)%2?'#c95c3e':'#e2785a';rr(x,i*64-(r%2)*32+2,r*64+2,60,58,14)}}),true),cloudF=texture(canvas(64,64,x=>{x.fillStyle='#f2f6ff';x.fillRect(0,0,64,64)}),true),FL=[plank('#eab06a','#e4a55c','#ffffff'),grassT,roofT,cloudF,plank('#d8a05a','#d0954e','#ffffff')],SKY=[['#ffd9a0','#ffd9a0','#ffd9a0'],['#bfe8a0','#58b6f4','#c8ecff'],['#ff9a6a','#6a6ae0','#ffb878'],['#cfe4ff','#4a9cf0','#e4f2ff'],['#1d1b46','#0e1030','#1d1b46']].map(l=>l.map(c=>new THREE.Color(c)));
// what stands behind: every place has three kinds of things, one every few metres
const puff=(c='#ffffff')=>N(5,i=>part(ball,c,[(i-2)*.9,Math.sin(i*2.1)*.22+(i===2?.35:0),noise(i)*.4],[0,0,0],[1-.14*Math.abs(i-2)*1.6+.1,.72-.1*Math.abs(i-2),.7])),tree=(c,h)=>[part(rod(.2,.28,h,10),'#8a5a34',[0,h/2,0]),part(ball,c,[0,h+.7,0],[0,0,0],[1.35,1.2,1.2]),part(ball,c,[-.8,h+.2,.2],[0,0,0],[.85,.75,.8]),part(ball,c,[.85,h+.3,.1],[0,0,0],[.9,.8,.8])],house=(c,r,w,h)=>[box(c,0,h/2,0,w,h,2),box(r,0,h+.12,0,w+.3,.26,2.3),...N(Math.floor(h/1.5)*2,i=>box('#ffe9a0',(i%2?1:-1)*w*.24,h-1-Math.floor(i/2)*1.5,1.01,w*.26,.8,.05))];
const BACK=[
  [[box('#c98a4a',0,.8,0,3.6,.16,.7),box('#8a5a30',-1.5,.4,0,.14,.8,.6),box('#8a5a30',1.5,.4,0,.14,.8,.6),part(ball,'#ff7a2f',[-.9,1.15,0],[0,0,0],[.28,.28,.28]),part(ball,'#3a86ff',[.2,1.15,0],[0,0,0],[.28,.28,.28]),part(ball,'#23b26d',[1,1.15,0],[0,0,0],[.28,.28,.28])],[N(5,i=>part(slab(3,.3,1.4,.06,.03),['#3a86ff','#ff5a4d','#ffc62e'][i%3],[(i%2)*.1,.16+i*.31,0]))],[part(rod(.9,.7,1.5,20),'#5a6ab8',[0,.75,0]),N(7,(i,q)=>part(ball,PAL[i%6],[Math.cos(q)*.45*(i<6),1.55+(i===6?.35:0),Math.sin(q)*.45*(i<6)],[0,0,0],[.32,.32,.32]))]],
  [[tree('#4fae4a',2.2)],[box('#e2553a',0,1.9,0,5.4,3.8,2),box('#ffffff',0,3.9,0,5.8,.3,2.4),...N(6,i=>box('#bfe8ff',-1.8+(i%3)*1.8,1.1+Math.floor(i/3)*1.6,1.01,1,.95,.06))],[tree('#6cc24a',1.5),part(ball,'#58b84a',[2,.45,.4],[0,0,0],[1,.6,.7])]],
  [[house('#8a6ad0','#5a3a8a',3.4,5)],[house('#e87a5a','#a8402e',2.8,3.4),part(rod(.7,.7,1.3,18),'#b8744a',[.4,4.4,0]),part(new THREE.ConeGeometry(.9,.7,18),'#7a4428',[.4,5.4,0])],[house('#4a7ac8','#2a4a8a',3,6.6),bar('#c8d0e4',[0,6.7,0],[0,8.2,0],.05),part(ball,'#ff5a4d',[0,8.25,0],[0,0,0],[.14,.14,.14])]],
  [[move(puff(),0,1.6,0,1.5)],[part(ball,'#ff6a5a',[0,5.4,0],[0,0,0],[1.5,1.75,1.5]),N(4,(i,q)=>part(ball,'#ffe07a',[Math.cos(q+.5)*.12,5.4,Math.sin(q+.5)*.12],[0,q,0],[1.52,1.72,.35])),part(slab(.8,.6,.7,.1,.04),'#a8703f',[0,2.9,0]),bar('#6a4326',[-.35,3.1,0],[-.8,4.2,0],.03,6),bar('#6a4326',[.35,3.1,0],[.8,4.2,0],.03,6)],[move(puff('#f4f8ff'),0,3.6,-1,1.1),move(puff(),1.6,.7,.6,1.1)]],
  [[bar('#c8d0e4',[0,0,0],[0,6.6,0],.12),part(slab(2.6,1.3,.3,.12,.04),'#3a3f6a',[0,7,0]),N(8,i=>part(ball,'#fff8c8',[-.96+(i%4)*.64,6.7+Math.floor(i/4)*.6,.2],[0,0,0],[.24,.24,.12]))],[box('#ff5fa8',0,.6,0,3.6,1.2,.3),box('#ffffff',0,.6,.16,3.2,.14,.04),N(5,i=>[part(ball,PAL[i],[-1.4+i*.7,1.5,-.2],[0,0,0],[.27,.27,.27]),box(PAL[(i+2)%6],-1.4+i*.7,1.1,-.2,.5,.5,.3)])],[part(slab(3.4,2,.3,.14,.04),'#15183a',[0,3,0]),bar('#c8d0e4',[-1.2,0,0],[-1.2,2.1,0],.1),bar('#c8d0e4',[1.2,0,0],[1.2,2.1,0],.1),part(starG(.7,.1),GOLD,[0,3,.2]),part(starG(.35,.1),'#ffffff',[-1.1,3,.2]),part(starG(.35,.1),'#ffffff',[1.1,3,.2])]]].map(l=>l.map(g=>many(join([g]),solid,8,true,true)));
const clouds=many(join(puff()),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:'#8a9ac0',emissiveIntensity:.25}),16,false,false);

/* ---------- the hoops ---------- */
const rimM=new THREE.MeshStandardMaterial({roughness:.35}),rims=many(new THREE.TorusGeometry(1,.075,12,48).rotateX(PI/2),rimM,10),bandO=many(new THREE.TorusGeometry(1,.095,10,8,.35).rotateX(PI/2),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.4}),40,false),netG=join(N(14,(i,q)=>[1,-1].flatMap(s=>{const P=(k,a)=>{const r=[1,.86,.76,.7][k];return[Math.cos(a)*r,-k*.36,Math.sin(a)*r]};return[0,1,2].map(k=>bar('#ffffff',P(k,q+s*k*.224),P(k+1,q+s*(k+1)*.224),.017,4))}))),nets=many(netG,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,emissive:'#ffffff',emissiveIntensity:.18}),8,true,false),poles=many(rod(.09,.09,1,14),new THREE.MeshStandardMaterial({roughness:.5}),10),boards=many(join([part(slab(2,1.35,.1,.1,.03),'#ffffff'),box('#ff5a4d',0,-.16,.06,.86,.07,.03),box('#ff5a4d',0,.4,.06,.86,.07,.03),box('#ff5a4d',-.4,.12,.06,.07,.6,.03),box('#ff5a4d',.4,.12,.06,.07,.6,.03)]),solid,8),foot=many(rod(.5,.6,.22,24),new THREE.MeshStandardMaterial({roughness:.6}),8),loons=many(join([part(ball,'#ffffff',[0,1.5,0],[0,0,0],[.36,.44,.36]),part(new THREE.ConeGeometry(.08,.12,8),'#ffffff',[0,1.02,0]),bar('#e8ecf8',[0,0,0],[0,1,0],.012,4)]),paint({roughness:.35}),34,true);
const starI=many(starG(.33,.12),new THREE.MeshStandardMaterial({color:GOLD,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.35}),24,false),arrow=many(join([box('#ffffff',0,.35,0,.16,.5,.08),part(new THREE.ConeGeometry(.28,.36,4).rotateY(PI/4),'#ffffff',[0,-.05,0],[PI,0,0])]),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:.4}),2,false),rays=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),6,false);

/* ---------- the ball with wings, and its rider ---------- */
const ballT=BALLS.map(({a,b},k)=>texture(canvas(1024,512,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);if(k===3)for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#ff5fa8';x.fillRect(i*128,0,128,h)}if(k!==3){x.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<900;i++)x.fillRect(noise(i)*w,noise(i+.5)*h,4,4)}x.strokeStyle=k===3?'#ffd23a':b;x.lineWidth=13;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);for(let i=0;i<4;i++){x.moveTo(i*256+128,0);x.lineTo(i*256+128,h)}x.stroke();for(const c of[0,512,1024]){x.beginPath();x.ellipse(c,h/2,82,190,0,0,TAU);x.stroke()}})));
const flyer=new THREE.Group();scene.add(flyer);const ballM=new THREE.MeshStandardMaterial({map:ballT[0],roughness:.55}),ballO=new THREE.Mesh(new THREE.SphereGeometry(RB,36,26),ballM);ballO.castShadow=true;flyer.add(ballO);
const wingG=(()=>{const f=(l,w,a,x,y,c)=>part(slab(w,l,.05,w*.48,.018).translate(0,l/2,0),c,[x,y,0],[0,0,a]);return join([f(1.12,.24,.5,-.06,0,'#ffffff'),f(1.02,.24,.78,-.02,-.02,'#eef3ff'),f(.86,.23,1.06,.02,-.05,'#ffffff'),f(.68,.22,1.34,.04,-.08,'#eef3ff'),f(.5,.2,1.62,.05,-.1,'#ffffff'),part(ball,'#ffffff',[.0,.02,0],[0,0,0],[.17,.17,.07])])})(),wingM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:'#8090c0',emissiveIntensity:.12}),wings=[1,-1].map(s=>{const g=new THREE.Group(),m=new THREE.Mesh(wingG,wingM);m.castShadow=true;g.add(m);g.position.set(-.27,.08,s*.2);flyer.add(g);return g});
const seat=(q,t,up,o={})=>pose(q,{hip:[0,-.02+up*.03,0],hips:[8,0,0],chest:[14-up*20,0,0],head:[-6-up*6,0,0],armL:{u:[.45+up*.35,-.6+up*1.2,.62-up*.3],f:[.1+up*.2,-.45+up*1.3,.75-up*.4]},armR:{u:[-.45-up*.35,-.6+up*1.2,.62-up*.3],f:[-.1-up*.2,-.45+up*1.3,.75-up*.4]},legL:{at:[.355,.13,.06],knee:[.8,.35,1],out:10,pitch:12},legR:{at:[-.355,.13,.06],knee:[-.8,.35,1],out:10,pitch:12},...o});
const cling=(q,t)=>seat(q,t,0,{chest:[34,0,Math.sin(t*20)*3],head:[10,Math.sin(t*16)*10,0],armL:{u:[.4,-.8,.6],f:[.05,-.8,.6]},armR:{u:[-.4,-.8,.6],f:[-.05,-.8,.6]}}),cheer=(q,t)=>seat(q,t,0,{chest:[-6,0,Math.sin(t*9)*6],head:[-12,0,0],armL:{u:[.55,.8,.15],f:[.25+Math.sin(t*9)*.15,.95,.1]},armR:{u:[-.55,.8,.15],f:[-.25+Math.sin(t*9)*.15,.95,.1]}}),droop=(q,t)=>seat(q,t,0,{chest:[30,0,0],head:[26,Math.sin(t*2.6)*8,0],armL:{u:[.35,-.85,.35],f:[.08,-.9,.3]},armR:{u:[-.35,-.85,.35],f:[-.08,-.9,.3]}});
const dots=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff'}),18,false);let armK=0,camX=null,camY=0,flapK=0,rz=0,spin=0,joyT=0,hurtT=0,ext=0,netK=[],shake=0,sq=0,placeK=0,end0=null;
function fresh(G){camX=null;flapK=rz=armK=joyT=hurtT=ext=shake=sq=0;netK=[];end0=null;if(me)me.move=''}

/* ---------- one moment ---------- */
const cA=new THREE.Color(),cB=new THREE.Color(),RIM=['#ff4d2e','#ff5a8a','#ffc62e','#a45cf0','#36c0ff'].map(c=>new THREE.Color(c)),LO=PAL.map(c=>new THREE.Color(c));
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,H=Math.max(10.6,7.7/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won;if(over)ext+=dt;joyT=Math.max(0,joyT-dt);hurtT=Math.max(0,hurtT-dt);flapK=Math.max(0,flapK-dt*3.6);shake=Math.max(0,shake-dt*3);sq=Math.max(0,sq-dt*5);
  let X=G.x,Y=G.y;if(over){end0??=[X,Y,G.vy];const e=ext;if(won){X+=5*(1-Math.exp(-e*1.6));Y=mix(end0[1],3.6,ease(e/1.2))+Math.sin(e*3)*.2;if(Math.floor(e*2.6)!==Math.floor((e-dt)*2.6)&&dt)flapK=1}else{const tl=e;let y=end0[1],v=3;for(let q=0;q<tl;q+=1/60){v-=20/60;y+=v/60;if(y<BALL){y=BALL;v=Math.abs(v)*.5;if(v<.7)v=0}}X+=2.2*(1-Math.exp(-e*1.5));Y=y}}
  const wx=X+W*(wide?.2:.24);if(camX===null){camX=wx;camY=4.5}camX+=(wx-camX)*(1-Math.exp(-dt*(over?3:14)));if(!over&&Math.abs(wx-camX)>1.2)camX=wx-1.2*Math.sign(wx-camX);const wy=wide?4.6:5.2;camY+=(wy-camY)*(1-Math.exp(-dt*3));const s=CALM?0:shake*.14;camera.position.set(camX+J(s),camY+3.1+J(s),d);camera.lookAt(camX,camY,0);
  const x0=camX-W/2-3,x1=camX+W/2+3,k=title?0:G.place,sk=SKY[k];skyM.uniforms.a.value.lerp(sk[0],dt?1-Math.exp(-dt*3):1);skyM.uniforms.b.value.lerp(sk[1],dt?1-Math.exp(-dt*3):1);skyM.uniforms.c.value.lerp(sk[2],dt?1-Math.exp(-dt*3):1);skyM.uniforms.n.value=k===4?1:0;sky.visible=true;
  const night=k===4;hemi.intensity=night?1.5:1.9;sun.intensity=night?2:2.3;sun.color.set(k===2?'#ffd0a0':'#fff2da');sun.target.position.set(Math.round(camX),3,0);sun.position.set(sun.target.position.x-6,15,12);
  wall.visible=k===0||k===4;wall.position.set(camX,10.5-(k===4?.0:0),-5.2);const wm=k===4?stadT:gymT;if(wall.material.map!==wm){wall.material.map=wm;wall.material.needsUpdate=true}wm.repeat.set(90/14,1);wm.wrapT=THREE.ClampToEdgeWrapping;wm.offset.x=((camX-45)/14)%1;wm.repeat.y=21/9.33;wm.offset.y=0;
  floor.position.set(camX,0,7.8);if(k===3)floor.position.y=-.4;if(floor.material.map!==FL[k]){floor.material.map=FL[k];floor.material.needsUpdate=true}const fr=k===1?4:k===2?5:6;FL[k].repeat.set(110/fr,26/fr);FL[k].offset.x=((camX-55)/fr)%1;floor.visible=k!==3;
  // things behind
  const step=[8.5,6.2,4.6,6.4,7.4][k];for(let i=Math.floor((x0-5)/step);i*step<x1+5;i++){const n=noise(i*3.7+k),q=((i*7)%3+3)%3;BACK[k][k===4&&q===2?2:q].put(i*step+n*1.4,k===3?n*2-1.4:k===2?-.6:0,(k===0||k===4?-3.8:-4.4)-n*.8,0,(n-.5)*.3,k===3?Math.sin(t+i)*.03:0,1+n*.15)}
  if(k===1||k===2||k===3){const par=camX*.55;for(let i=Math.floor((x0-par-8)/7);i*7<x1-par+8;i++){const n=noise(i+.3);clouds.put(i*7+par+n*3,(k===3?1:7)+n*(k===3?8:4)+(wide?0:2),-13-n*4,0,0,0,1.1+n*.9,undefined,undefined,k===2?cA.set('#ffc8b8'):WHITE)}if(k===3)for(let i=Math.floor((x0-2)/2.7);i*2.7<x1+2;i++)clouds.put(i*2.7,-.75+Math.sin(t*.8+i)*.08,-1.5+noise(i)*3.4,0,noise(i)*3,0,1.15)}
  // the hoops
  let shown=0;for(const h of G.hoops){if(h.x<x0||h.x>x1||shown>7)continue;shown++;const y=hoopAt(h,G.t),next=h.i===G.at&&!over,done=h.i<G.at,c=done?cB.set('#b8bcd0'):h.last?cB.set(GOLD):RIM[h.place];rims.put(h.x,y,0,0,0,h.tilt,h.w,1.15,h.w,c);for(let j=0;j<4;j++){const a=j*PI/2+.6;bandO.put(h.x,y,0,0,a,h.tilt,h.w,1.05,h.w)}const e=netK[h.i]?Math.max(0,1-(t-netK[h.i])*1.6):0,wv=e*Math.sin((t-(netK[h.i]||0))*16);nets.put(h.x+Math.sin(h.tilt)*0,y-.02,0,0,0,h.tilt+wv*.12,h.w*(.98+e*.3),(1.0-e*.35)*(1+Math.sin(t*2+h.i)*.03),h.w*(.98+e*.3));
    if(h.place===3||h.go){for(let j=0;j<4;j++){const a=j*PI/2+PI/4;loons.put(h.x+Math.cos(a)*h.w,y+Math.sin(a)*0+Math.cos(a)*Math.tan(h.tilt)*h.w,Math.sin(a)*h.w,0,0,-Math.cos(a)*.35+Math.sin(t*1.6+j+h.i)*.06,1,1,1,LO[(j+h.i)%6])}}else{const z=-h.w-.42,top=y+1.25;poles.put(h.x,top/2,z-.12,0,0,0,1,top,1,cA.set('#5a6ab8'));boards.put(h.x,y+.75,z+.02,0,0,0,1);poles.put(h.x,y,-h.w-.18,PI/2,0,0,.8,.5,.8,cA.set('#5a6ab8'));foot.put(h.x,.1,z-.12,0,0,0,1,1,1,cA.set('#3a4a8a'))}
    if(next){const b=Math.sin(t*6)*.14;arrow.put(h.x,y+1.75+b,0,0,t*2,0,G.teach||h.last?1.15:.85);if(h.last)rays.put(h.x,y,-1,0,0,0,5,5,1,cA.set('#a87820'))}}
  for(const q of G.stars)if(!q.got&&q.x>x0&&q.x<x1)starI.put(q.x,q.y+Math.sin(t*3+q.x)*.07,0,0,Math.sin(t*2.4+q.x)*.7,0,1);
  // the first hoops: dots show where the ball falls if you do not flap
  if(!over&&!title&&G.started&&G.at<6){let x=G.x,y=G.y,v=G.vy,u=G.vx;for(let i=1;i<76;i++){u+=(G.speed()-u)*.052;v=Math.max(-13,v-23/60);x+=u/60;y+=v/60;if(y<.3)break;if(i%5===0)dots.put(x,y,0,0,0,0,.1-.0007*i)}}
  // the flyer
  const vy=over?0:G.started?G.vy:Math.cos(t*3)*.5;rz+=(clamp(vy*.035,-.32,.3)-rz)*(1-Math.exp(-dt*9));const hot=!over&&G.hot()||won,bl=G.safe>0&&!over&&Math.sin(t*34)<-.35&&hurtT<=0;flyer.position.set(X,Y,0);flyer.rotation.z=rz;const e=1-.14*Math.sin(sq*PI);ballO.scale.set(1/Math.sqrt(e),e,1/Math.sqrt(e));if(dt&&!over)spin-=dt*1.1;ballO.rotation.set(PI/2,0,0);const bk=title?0:won?4:k;if(ballM.map!==ballT[bk])ballM.map=ballT[bk];ballM.emissive.set(hot?'#ff5a00':'#000000');ballM.emissiveIntensity=hot?.35+.15*Math.sin(t*14):0;
  // the wings: down fast with every press, then slowly up again
  const f=flapK>0?Math.sin(Math.min(1,(1-flapK)*2.6)*PI):0,glide=G.started&&!over?clamp(-vy*.05,0,.35):Math.sin(t*5)*.18;wings.forEach((w,i)=>{const s=i?-1:1,a=.62+glide-f*1.55;w.rotation.set(s*(.95-a*.55),0,-.15+a*-.25+f*.9);w.scale.setScalar(1)});
  armK+=(ease(f)-armK)*(1-Math.exp(-dt*13));const c2=Math.cos(rz),s2=Math.sin(rz),dy=-.105*SIZE;p.at.visible=true;p.at.rotation.set(0,0,rz);p.at.position.set(X-s2*dy,Y+c2*dy,0);p.st.root.rotation.y=PI/2;
  if(over&&!won)act(p,'droop',.3,dt,q=>droop(q,t));else if(hurtT>0)act(p,'cling',.08,dt,q=>cling(q,t));else if(won||joyT>0)act(p,'cheer',.14,dt,q=>cheer(q,t));else act(p,'seat',.12,dt,q=>seat(q,t,armK*.9));
  if(hot){rays.put(X,Y,-.7,0,0,0,3.4+Math.sin(t*9)*.25,3.4,1,cA.set('#d06a20'));if(dt&&!title)for(let i=0;i<2;i++)scrap(X-.35+J(.4),Y+J(.4),J(.5),i?'#ffd23a':'#ff6a2e',1,.2,.45,-1.4,0,.4)}
  else if(dt&&!title&&!over&&G.started&&f>.4&&Math.random()<.35)scrap(X-.5,Y,J(.8),'#ffffff',.8,.13,.7,-1)}

/* ---------- the music ---------- */
const TUNES=[{speed:112,key:0,lead:[0,4,7,9,7,4,2,4],bass:[0,5,-3,-5],shift:3,seed:4},{speed:116,key:2,lead:[7,9,12,9,7,4,2,4],bass:[0,-3,5,-5],shift:2,seed:8},{speed:120,key:-2,lead:[0,3,7,10,12,10,7,3],bass:[0,-4,3,-2],shift:5,seed:12},{speed:122,key:4,lead:[0,7,12,7,4,9,7,2],bass:[0,5,-3,2],shift:3,seed:21},{speed:132,key:0,lead:[12,12,7,9,12,7,4,7],bass:[0,0,5,-5],shift:3,seed:27,voice:'square'}],tuneOf=G=>TUNES[G.place];

/* ---------- what the rules say happened ---------- */
function happened(e,G){const X=G.x,Y=G.y;switch(e.k){
  case'flap':flapK=1;hiss(420,1300,.13,.2,.7);tone(300,470,.09,.09,'sine');break;
  case'rim':sq=1;tone(520,440,.22,.16,'triangle');tone(1240,1180,.16,.06,'sine');shake=Math.max(shake,.4);for(let i=0;i<5;i++)scrap(e.x,e.y,0,'#ffb04a',2.4,.11,.4);break;
  case'dunk':netK[e.i]=clock;hiss(2600,900,.24,.24,.7);if(e.clean){joyT=.55;say(e.row>1?`Swish x${e.row}!`:'Swish!',e.heal?'A heart back!':e.row===3?'You are on fire!':'+'+e.n);chord([523+e.row*30,784+e.row*30,1047+e.row*30],.18,.13,.05);burst(X,Y-.4,0,12+Math.min(6,e.row)*4,4,.16)}else{say('Dunk!',e.heal?'A heart back!':'+'+e.n);chord([523,659],.16,.12,.06);burst(X,Y-.4,0,7,3,.14)}break;
  case'star':chord([1175+e.n%6*60,1568+e.n%6*60],.1,.07,.04);for(let i=0;i<6;i++)scrap(e.x,e.y,0,'#ffd23a',2.6,.12,.45);break;
  case'place':joyT=1.1;say(PLACES[e.m].n,e.m===PLACES.length-1?'Now touching the rim saves no heart':e.heart?'+100, and a heart back':'+100',2.4);chord([523,659,784,1047],.28,.12,.09);burst(X,Y+1,0,34,6,.2);break;
  case'miss':hurtT=.55;shake=1;say('Missed the hoop!',G.place<3?'The next hoops grow for you':'');tone(300,90,.28,.28,'triangle');hiss(1300,300,.18,.24);for(let i=0;i<14;i++)scrap(X,Y,0,'#ffffff',4,.16,.7);break;
  case'almost':say(e.free?'Missed!':'Almost!',e.free?'Warm-up, no heart lost':'The rim saved your heart');tone(520,300,.2,.16,'triangle');break;
  case'bounce':sq=1;hurtT=.3;say('Boing!','Keep flapping');tone(110,60,.12,.28,'sine');break;
  case'won':say('Slam dunk champion!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X+2,5,0,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All five places':`${PLACES[G.place].n}, ${Math.min(PER,G.at-G.place*PER+1)} of ${PER}`;
const hintOf=G=>{if(G.phase==='over')return'';const P=touchy()?'Tap':'Press Space';if(!G.started)return P+' to flap';if(!G.teach||G.at>2)return'';return G.at===0?'Get above the hoop, then fall through it':'Do not touch the rim for extra points'};
const infoOf=G=>`${G.dunks} dunk${G.dunks===1?'':'s'}, ${G.clean} without the rim, ${G.longest} in a row`;
const overOf=G=>G.won?'You dunked every hoop!':'The wings need a rest!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.dunkBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.dunkBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.DUNK={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
