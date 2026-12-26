/* The look, the sound and the controls of Stomp Cake. What happens (the turning tower, the stone pieces, the time) is decided in stomp-rules.js; this draws it.
   The tower stands on the y axis and the student bounces on its front, toward the camera. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612261146';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261146';
import {shadowShapes,lightStudent} from './student-light.js?v=202612261146';
import * as K from './rumble-pose.js?v=202612261146';
import {newGame,PLACES,TOWERS,HIGH} from './stomp-rules.js?v=202612261146';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.stompBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.stompMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.stompMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.3,WIDE=1.55,FOOT=.98;Object.assign(sun.shadow.camera,{left:-7,right:7,top:8,bottom:-9,near:1,far:44});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));

/* ---------- the layers of the five kinds of towers ---------- */
const round=(r,h,b=.07,y=0)=>new THREE.LatheGeometry([[0,0],[r-b,0],[r-b*.3,b*.3],[r,b],[r,h-b],[r-b*.3,h-b*.3],[r-b,h],[0,h]].map(([x,q])=>new THREE.Vector2(x,q+y)),48),around=(n,r,y,f)=>N(n,(i,q)=>f(Math.sin(q)*r,y,Math.cos(q)*r,q,i)),H1=HIGH-.015;
const LAYER=[
  [part(round(WIDE,H1,.14),'#f0b45c'),part(round(WIDE-.13,H1+.002,.02),'#d98a34'),part(round(WIDE+.012,.1,.05,H1/2-.05),'#ffe0a0')],                                                                    // a pancake
  [part(round(WIDE-.02,H1*.55,.09),'#eab36c'),part(round(WIDE,H1*.6,.13,H1*.4),'#ffffff'),around(22,WIDE-.03,H1*.72,(x,y,z,q,i)=>part(ball,PAL[i%6],[x,y+(i%3-1)*.055,z],[i,q,i*.7],[.028,.065,.028])),around(14,WIDE*.72,H1+.005,(x,y,z,q,i)=>part(ball,PAL[(i+2)%6],[x*(i%2?1:.75),y,z*(i%2?1:.75)],[PI/2,q,i],[.03,.07,.03]))],   // a donut
  [part(round(WIDE,H1,.05),'#2fa84c'),around(16,WIDE-.012,H1/2,(x,y,z,q)=>part(cube,'#1c7a38',[x,y,z],[0,q,0],[.16,H1*.8,.05])),part(round(WIDE-.1,.012,.004,H1-.006),'#e8ffd8'),part(round(WIDE-.18,.02,.006,H1-.01),'#ff5a62'),around(12,WIDE*.7,H1+.012,(x,y,z,q)=>part(ball,'#3a1a24',[x,y,z],[0,q,0],[.035,.012,.06]))],   // a slice of melon
  [part(round(WIDE,H1*.74,.15,H1*.26),'#ffffff'),part(round(WIDE-.05,H1*.32,.05),'#e0a050'),around(26,WIDE-.055,H1*.16,(x,y,z,q)=>part(cube,'#b87830',[x,y,z],[0,q,.6],[.02,H1*.3,.03]))],            // ice cream on a waffle
  [part(round(WIDE,H1,.06),'#ffffff'),part(round(WIDE+.01,.09,.03,H1*.3),'#ff6aa8'),around(20,WIDE,H1-.05,(x,y,z)=>part(ball,'#fff4fa',[x,y,z],[0,0,0],[.12,.09,.12]))]                                     // a birthday cake
].map(g=>many(join([g].flat(3)),paint({roughness:.55}),24));
const TINT=[['#ffffff','#ffe2b4'],['#ff9acb','#8fe0ff','#ffe27a','#b9f0a0'],['#ffffff','#eaffc8'],['#ffb0d0','#fff0b0','#b8f0d8','#c8b0ff'],['#ffffff','#ffd0e6','#d8e8ff']].map(l=>l.map(c=>new THREE.Color(c))),SHINE=new THREE.Color('#ffd23a');
const wedge=(a,r,h,seg=2)=>new THREE.LatheGeometry([[0,h],[r-.05,h],[r,h-.05],[r,.05],[r-.05,0],[0,0]].map(([x,y])=>new THREE.Vector2(x,y)).reverse(),seg,-a/2,a),PIE=1/52,stoneI=many(wedge(PIE*TAU*1.06,WIDE+.055,HIGH+.012),new THREE.MeshStandardMaterial({color:'#5c6480',roughness:.9,side:THREE.DoubleSide}),760),bolt=many(new THREE.SphereGeometry(.05,10,8),new THREE.MeshStandardMaterial({color:'#aeb8d4',roughness:.4}),420,false),capI=many(wedge(PIE*TAU*1.06,WIDE-.12,.02),new THREE.MeshStandardMaterial({color:'#7a84a4',roughness:.9,side:THREE.DoubleSide}),60,false);
const slice=(()=>{const s=new THREE.Shape(),r=WIDE*.8,a=TAU/10;s.moveTo(0,0);for(let i=0;i<=8;i++){const q=PI/2-a+i/8*a*2;s.lineTo(Math.cos(q)*r,Math.sin(q)*r)}return(h,y)=>new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-PI/2).translate(0,y,WIDE*.45)})(),chunkI=many(join([part(slice(.13,-.19),'#ffffff'),part(slice(.1,-.06),'#d8b890'),part(slice(.15,.04),'#ffffff')]),paint({roughness:.6}),46),chunks=[];
const poleT=texture(canvas(64,128,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,64,128);x.fillStyle='#ff4d6a';for(const y of[-64,0,64,128]){x.beginPath();x.moveTo(0,y+34);x.lineTo(64,y-30);x.lineTo(64,y+2);x.lineTo(0,y+66);x.fill()}}),true),pole=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,60,20),new THREE.MeshStandardMaterial({map:poleT,roughness:.35}));poleT.repeat.set(1,60);pole.castShadow=true;scene.add(pole);

/* ---------- the plate, the table and the room ---------- */
const plate=mesh([part(new THREE.LatheGeometry([[0,-.1],[1.9,-.1],[2.7,.06],[2.75,.12],[2.65,.13],[1.9,-.02],[0,-.02]].map(([x,y])=>new THREE.Vector2(x,y)),64),'#ffffff'),part(ring(2.4,.035,64).rotateX(PI/2),'#5ab8ff',[0,.075,0])],paint({roughness:.3,side:THREE.DoubleSide}));
const clothT=texture(canvas(128,128,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,128,128);x.fillStyle='rgba(255,90,100,.55)';x.fillRect(0,0,64,128);x.fillRect(0,0,128,64)}),true);clothT.repeat.set(16,16);const table=new THREE.Mesh(new THREE.CircleGeometry(15,64).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:clothT,roughness:.9}));table.position.y=-.11;table.receiveShadow=true;scene.add(table);
const SKY=[['#e8904a','#ffcf7a','#ffe8b8'],['#e87ab8','#8ad8ff','#ffd8ee'],['#4ab86a','#a8f0b0','#eaffd0'],['#6a9af0','#c0b0ff','#e4f4ff'],['#5a2a9a','#8a3ac8','#ff9ad0']].map(l=>l.map(c=>new THREE.Color(c)));'abc'.split('').forEach((c,i)=>skyM.uniforms[c].value.copy(SKY[0][i]));
const cup=[[part(rod(.5,.38,.7,24),'#ffffff'),part(rod(.44,.44,.02,24),'#7a4424',[0,.365,0]),part(ring(.2,.055,20),'#ffffff',[.55,0,0])],[part(ring(.42,.25,28),'#eab36c'),part(ring(.42,.255,28),'#ff8cc0',[0,0,.03],[0,0,0],[1,1,.95]),around(12,.42,0,(x,y,z,q,i)=>part(ball,PAL[i%6],[x,z,.27],[0,0,i],[.025,.06,.025]))],[part(new THREE.CylinderGeometry(.8,.8,.2,32,1,false,0,PI).rotateX(PI/2),'#2fa84c'),part(new THREE.CylinderGeometry(.68,.68,.22,32,1,false,0,PI).rotateX(PI/2),'#ff5a62'),N(5,i=>part(ball,'#3a1a24',[.2+(i%2)*.22,-.36+i*.18,.115],[0,0,0],[.04,.06,.02]))],[part(new THREE.ConeGeometry(.36,1,20),'#e0a050',[0,-.5,0],[PI,0,0]),part(ball,'#ffb0d0',[0,.15,0],[0,0,0],[.42,.4,.42]),part(ball,'#b8f0d8',[0,.6,0],[0,0,0],[.34,.32,.34]),part(ball,'#ff4d5e',[0,.96,0],[0,0,0],[.1,.1,.1])],[part(ball,'#ffffff',[0,0,0],[0,0,0],[.52,.62,.52]),part(new THREE.ConeGeometry(.1,.14,10),'#ffffff',[0,-.66,0]),bar('#ffffff',[0,-.7,0],[.05,-1.8,0],.015,6)]].map((g,i)=>many(join([g].flat(3)),i===4?shiny:solid,16,false,false)),LOON=PAL.map(c=>new THREE.Color(c));
const rays=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),5,false),bokeh=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,opacity:.5}),26,false),candles=many(join([part(rod(.05,.05,.5,12),'#7ad8ff',[0,.25,0]),part(ball,'#ffb02a',[0,.62,0],[0,0,0],[.05,.1,.05])]),glow,8,false);

/* ---------- the poses ---------- */
const stomp=(q,t)=>pose(q,{hip:[0,.0,0],hips:[-4,0,0],chest:[6,0,0],head:[16,0,0],armL:{u:[.6,.72,.1],f:[.35,.92,.1]},armR:{u:[-.6,.72,.1],f:[-.35,.92,.1]},legL:{at:[.075,.05,.04],pitch:4},legR:{at:[-.075,.05,.04],pitch:4}}),
  hop=(q,u)=>pose(q,{hip:[0,-.1+.1*u,0],hips:[10-6*u,0,0],chest:[14-12*u,0,0],head:[2,0,0],armL:{u:[.5+.25*u,-.75+.6*u,.2],f:[.35,-.5+.7*u,.55]},armR:{u:[-.5-.25*u,-.75+.6*u,.2],f:[-.35,-.5+.7*u,.55]},legL:{at:[.12,.068+.1*u,.05],knee:[.25,0,1],pitch:24*u,out:10},legR:{at:[-.12,.068+.06*u,-.03],knee:[-.25,0,1],pitch:24*u,out:10}}),
  ouch=(q,t)=>pose(q,{hip:[0,.02,0],hips:[-10,0,0],chest:[-8,Math.sin(t*16)*6,0],head:[-10,0,0],armL:{u:[.85,.3,.2],f:[.6,.7,.3]},armR:{u:[-.85,.3,.2],f:[-.6,.7,.3]},legL:{at:[.17,.24,.12],knee:[.4,.3,1],pitch:-10},legR:{at:[-.17,.2,.06],knee:[-.4,.3,1],pitch:-10}});

let camY=null,ext=0,shake=0,joyT=0,hurtT=0,squash=0,yaw=.45,endY=null,endV=0,cakeN=0;
function fresh(G){camY=null;ext=shake=joyT=hurtT=squash=0;chunks.length=0;endY=null;endV=0;yaw=.45;if(me)me.move=''}
const tintOf=(k,i,gold)=>gold?SHINE:TINT[k][(i+cakeN)%TINT[k].length];

const TB=$('timebar').firstChild,HB=$('heatbar').firstChild,FD=$('fade');

/* ---------- one moment ---------- */
const cA=new THREE.Color();
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,H=Math.max(wide?9:10.8,5.3/asp),d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won,next=!title&&G.mode==='next'&&!over,smooth=v=>dt?1-Math.exp(-dt*v):1;if(over)ext+=dt;joyT=Math.max(0,joyT-dt);hurtT=Math.max(0,hurtT-dt);shake=Math.max(0,shake-dt*3);squash=Math.max(0,squash-dt*5);const k=title?0:G.place;cakeN=title?0:G.tower;
  // the student
  let Y=G.y,seen=true;if(next){const e=G.T-.75;if(e>0){Y+=e*e*18;seen=Y<camY+H*.47}}
  if(over&&!won){endY??=Y;endV-=19*dt;endY+=endV*dt;const top=G.top();if(endY<top){endY=top;endV=endV<-3?2.2:0}Y=endY}
  yaw+=((over||next?0:.45)-yaw)*smooth(6);p.at.visible=seen;p.at.position.set(0,Y,FOOT);p.at.rotation.set(0,0,0);p.st.root.rotation.y=yaw;const hold=!title&&!over&&!next&&G.hold,hot=!title&&!over&&G.hot(),jump=clamp((Y-G.top())/.55);
  if(over&&!won)act(p,'sad',.3,dt,q=>K.sad(q,t));else if(won||next)act(p,'joy',.2,dt,q=>hooray(q,t));else if(hurtT>0)act(p,'ouch',.12,dt,q=>ouch(q,t));else if(hold)act(p,'stomp',.12,dt,q=>stomp(q,t));else if(title)act(p,'calm',.2,dt,q=>breathe(q,t));else act(p,'hop',.14,dt,q=>hop(q,jump));
  if(title)p.at.position.y=G.top();
  // the camera
  const wy=(title||over||next?Math.min(Y,G.top()+1.6):Math.min(G.top()+.6,Y+.3))-(wide?.8:1.75)+(next||won?.9:0),low=wide?1.5:2;const cy=Math.max(low,wy);if(camY===null||Math.abs(cy-camY)>9)camY=cy;camY+=(cy-camY)*smooth(hold?14:6);const s=CALM?0:shake*.13;camera.position.set(J(s)+Math.sin(t*.25)*.35,camY+d*.33+J(s),d*.95);camera.lookAt(0,camY,0);
  for(let i=0;i<3;i++)skyM.uniforms['abc'[i]].value.lerp(SKY[k][i],smooth(3));hemi.intensity=1.95;hemi.groundColor.copy(SKY[k][2]);sun.intensity=2.3;sun.target.position.set(0,camY,0);sun.position.set(-5,camY+12,9);
  // the room: cups, donuts, melons, cones and balloons float by
  for(let i=Math.floor((camY-H)/2.1);i*2.1<camY+H;i++){const n=noise(i+.13+k*9),m=noise(i+.57+k*5),sd=i%2?1:-1,x=sd*(2.9+n*(wide?H*asp*.42-2.2:1.3)),y=i*2.1+m;if(y<1.2)continue;cup[k].put(x,y+Math.sin(t*.8+i)*.15,-3-m*3.5,Math.sin(t*.6+i)*.15,Math.sin(t*.4+i*2)*.7+(k===2?PI*(i%2):0),Math.sin(t*.5+i)*.2+(k===2?-PI/2:0),.75+m*.5,undefined,undefined,k===4?LOON[((i%6)+6)%6]:WHITE);bokeh.put(x*1.5-sd,y+1,-9,0,0,0,2.6+n*2.4,2.6+n*2.4,1,cA.copy(SKY[k][2]))}
  // the tower
  const A=(title?t*.05:G.a),shown=Math.ceil((H*.62+2.5)/HIGH),L=G.layers,from=Math.max(0,L.length-shown),e=1-.12*Math.sin(squash*PI);pole.visible=!won;pole.position.y=(G.total*HIGH+1.2)-30;pole.rotation.y=A*TAU;
  let lay=0;for(let j=L.length-1;j>=from&&lay<24;j--,lay++){const q=L[j],y=j*HIGH,top=j===L.length-1,sy=top?e:1;if(q.stone.reduce((a,w)=>a+w[1],0)<.97)LAYER[k].put(0,y,0,0,(A+q.off)*TAU,0,1,sy,1,tintOf(k,q.i,q.gold));
    for(const[a,w]of q.stone){const n=Math.max(1,Math.round(w/PIE));for(let u=0;u<n;u++){const f=(A+a+(u+.5)*w/n)*TAU;stoneI.put(0,y,0,0,f,0,1,sy,1);if(top||j===L.length-2)capI.put(0,y+HIGH*sy,0,0,f,0,1);if(u%4===2&&Math.cos(f)>-.2)bolt.put(Math.sin(f)*(WIDE+.05),y+HIGH/2,Math.cos(f)*(WIDE+.05),0,0,0,1)}}}
  if(L.length&&L[L.length-1].gold)rays.put(0,L.length*HIGH-.2,-.5,0,0,0,5.5,3,1,cA.set('#c8901c'));
  plate.visible=table.visible=camY<H+3;if(k===4&&L.length>0&&L.length===G.total)N(6,(i,q)=>candles.put(Math.sin(q+A*TAU)*1.15,L.length*HIGH,Math.cos(q+A*TAU)*1.15*(Math.cos(q+A*TAU)>.6?.0:1)-(Math.cos(q+A*TAU)>.6?1.1:0),0,0,0,1));
  // the pieces that fly away
  for(let i=chunks.length;i--;){const c=chunks[i];c.l-=dt;if(c.l<=0||c.y<-1){chunks.splice(i,1);continue}c.vy-=17*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.r+=c.w*dt;const f=Math.min(1,c.l*3);chunkI.put(c.x,c.y,c.z,c.r,c.q,c.r*.6,.44*f,.8*f,.44*f,c.c)}
  if(hot){rays.put(0,Y+.7,FOOT-.5,0,0,0,3.6+Math.sin(t*11)*.3,3.6,1,cA.set('#f0801c'));if(dt)for(let i=0;i<3;i++)scrap(J(.6),Y+.3+Math.random()*.9,FOOT+J(.4),['#ffd23a','#ff7a2e','#ff4d2e'][i],1,.2,.45,0,0,3)}
  if(won&&dt&&Math.random()<.25)burst(J(5),2+J(3),1,8,5,.18);
  // the two bars and the light between two towers
  TB.v!==Math.round(G.left*100)&&(TB.v=Math.round(G.left*100),TB.style.width=TB.v+'%',TB.style.background=TB.v<25?'#ff4d4d':TB.v<50?'#ffb02a':'#5fd04a');const hv=Math.round((G.fever>0?G.fever/2:G.heat)*100);if(HB.v!==hv){HB.v=hv;HB.style.width=hv+'%';HB.style.background=G.fever>0?'#ff3d2e':'#ff9a1a'}
  const fo=next?clamp((G.T-1.05)/.4):!title&&!over&&G.tower>0&&G.T<.35&&G.layers.length===G.total?1-G.T/.35:0;if(FD.v!==fo){FD.v=fo;FD.style.opacity=fo}}

/* ---------- the music ---------- */
const TUNES=[{speed:118,key:0,lead:[0,4,7,4,9,7,4,2],bass:[0,5,-3,-5],shift:3,seed:6},{speed:122,key:4,lead:[7,9,12,9,7,4,2,4],bass:[0,-3,5,-5],shift:2,seed:12},{speed:124,key:-1,lead:[0,3,5,7,10,7,5,3],bass:[0,-2,-4,3],shift:5,seed:18},{speed:128,key:3,lead:[12,9,7,4,7,9,11,7],bass:[0,5,2,-5],shift:3,seed:24,voice:'sine'},{speed:136,key:0,lead:[7,7,9,7,12,11,7,4],bass:[0,-5,5,0],shift:3,seed:33}],tuneOf=G=>TUNES[G.place];

/* ---------- what the rules say happened ---------- */
let pitch=0;
function happened(e,G){const Y=G.y;switch(e.k){
  case'smash':{pitch=Math.min(18,G.row);const f=300*2**(pitch/12);tone(f,f*1.25,.09,.1,'triangle');hiss(1100+pitch*60,500,.07,.13,.8);const c=e.s?cS:tintOf(G.place,e.i,e.gold),base=e.s?cS:G.place===0?cP:G.place===2?cR:c;for(let i=0;i<3&&chunks.length<44;i++){const a=(e.a+i/3+.12)*TAU+J(.8);chunks.push({x:Math.sin(a)*.9,y:e.i*HIGH+.2,z:Math.cos(a)*.9,vx:Math.sin(a)*3.4+(Math.sin(a)<0?-3:3),vy:3.4+Math.random()*2.6,vz:Math.cos(a)*2.4-1.2,q:a,r:0,w:J(12),l:.85,c:e.gold?SHINE:base})}if(e.gold){say('Golden layer!','+'+e.n);chord([1047,1319,1568],.12,.09,.05);burst(0,Y,1,14,4,.16)}break}
  case'bounce':squash=1;tone(170,95,.09,.13,'sine');break;
  case'hurt':hurtT=.55;shake=1;if(e.why==='stone'){say('Ouch, stone!',e.free?'The first one is free. Let go above the gray pieces':'Let go above the gray pieces');tone(210,60,.25,.32,'triangle');hiss(2400,500,.12,.25,2);for(let i=0;i<10;i++)scrap(J(.6),Y,FOOT+.3,i%2?'#8a94b4':'#ffd23a',3.5,.15,.5)}else{say('Too slow!','Stomp before the green bar is empty');chord([392,330,262],.25,.14,.12)}break;
  case'fever':say('On fire!','Smash everything, even stone!',1.6);chord([523,659,784,1047],.2,.13,.05);hiss(400,2600,.4,.25,.6);break;
  case'cool':tone(600,240,.25,.1,'sine');break;
  case'done':joyT=1.4;say('Tower eaten!',e.heart?`+${e.n}, and a heart back`:'+'+e.n,1.5);chord([523,659,784,1047],.26,.13,.08);burst(0,1.6,1,34,6,.2);tone(90,45,.2,.3,'sine');break;
  case'tower':say(e.place?PLACES[e.m].n:'One more!',`Tower ${G.tower+1} of ${TOWERS}`,1.6);chord([659,784],.16,.1,.07);break;
  case'won':say('Cake champion!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(0,2,1,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const cS=new THREE.Color('#6c7494'),cP=new THREE.Color('#f0b45c'),cR=new THREE.Color('#ff5a62');
const lineOf=G=>G.won?'All ten towers':`Tower ${G.tower+1} of ${TOWERS}, ${G.layers.length} to go`;
const hintOf=G=>{if(G.phase==='over')return'';const P=touchy()?'Hold':'Hold Space';if(!G.started)return P+' to stomp through the cake';if(!G.teach||G.tower>0)return'';return'Let go above the gray stone, then stomp again'};
const infoOf=G=>`${G.broken} layers, ${G.longest} in a row, ${G.tower+(G.won?1:0)} of ${TOWERS} towers`;
const overOf=G=>G.won?'You stomped every tower!':'What a mess!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.stompBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.stompBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.STOMP={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
