/* The look, the sound and the controls of Book Stack. What happens (the books, the jump, the cut) is decided in stack-rules.js; this draws it.
   x and z lie on the ground, y goes up. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260931';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260931';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260931';
import * as K from './rumble-pose.js?v=202612260931';
import {newGame,ZONES,H,WIDE,MOON} from './stack-rules.js?v=202612260931';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.stackBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.stackMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.stackMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.5;
sun.position.set(6,14,9);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60});

/* ---------- books: two covers, a spine and the pages, stretched to the size of each book ---------- */
const coverT=texture(canvas(256,256,(x,w,h)=>{x.fillStyle='#dedede';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle=i%8?'rgba(255,255,255,.2)':'rgba(0,0,0,.03)';x.fillRect(i,0,2,h);x.fillRect(0,i,w,2)}x.strokeStyle='#ffffff';x.lineWidth=7;x.strokeRect(20,20,w-40,h-40);x.lineWidth=2.5;x.strokeRect(32,32,w-64,h-64);x.fillStyle='#fff';for(const[a,b]of[[32,32],[w-32,32],[32,h-32],[w-32,h-32]]){x.beginPath();x.arc(a,b,9,0,TAU);x.fill()}}));
const pageT=texture(canvas(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=7){x.fillStyle='rgba(130,95,50,'+(.14+noise(i)*.16)+')';x.fillRect(0,i,w,2)}}));
const covers=many(cube,[0,1,2,3,4,5].map(i=>new THREE.MeshStandardMaterial({map:i===2?coverT:null,color:i===2?'#fff':'#dadada',roughness:.62})),260),pages=many(cube,new THREE.MeshStandardMaterial({map:pageT,color:'#fff3d8',roughness:.9}),130);
const golds=many(cube,new THREE.MeshStandardMaterial({color:'#ffd86a',roughness:.3,metalness:.25,emissive:'#8a5a00',emissiveIntensity:.35}),260,false,true);
const BOOKC=['#8a5632','#e24b4b','#2f7fd6','#2fa66a','#e8912d','#8a56c8','#1fa3a8'].map(c=>new THREE.Color(c)),KINDC={gold:new THREE.Color('#ffc21f'),quick:new THREE.Color('#ff3f5e'),stop:new THREE.Color('#5a63d8')};
// x, z: middle; y: underside
function book(x,y,z,w,d,c,kind,rx=0,rz=0){const q=KINDC[kind]||BOOKC[c%7],t=.075;
  if(rx||rz){covers.put(x,y+H/2,z,rx,0,rz,w,H,d,q);return}
  covers.put(x,y+H-t/2,z,0,0,0,w,t,d,q);covers.put(x,y+t/2,z,0,0,0,w,t,d,q);covers.put(x-w/2+t/2,y+H/2,z,0,0,0,t*1.02,H-t,d*.999,q);
  const pw=Math.max(.05,w-.16),pd=Math.max(.05,d-.14);pages.put(x+.01,y+H/2,z,0,0,0,pw,H-t*2,pd);
  for(const k of[-.32,.32])golds.put(x-w/2-.002,y+H/2,z+d*k,0,0,0,.012,H*.62,Math.min(.07,d*.08));}
const heartG=(()=>{const s=new THREE.Shape();s.moveTo(0,-.36);s.bezierCurveTo(-.55,0,-.42,.42,-.16,.36);s.bezierCurveTo(-.04,.33,0,.22,0,.16);s.bezierCurveTo(0,.22,.04,.33,.16,.36);s.bezierCurveTo(.42,.42,.55,0,0,-.36);return new THREE.ExtrudeGeometry(s,{depth:.12,bevelThickness:.05,bevelSize:.04,bevelSegments:3}).translate(0,0,-.06)})();
const gifts={heart:many(heartG,new THREE.MeshStandardMaterial({color:'#ff4d5e',roughness:.3,emissive:'#a00018',emissiveIntensity:.3}),2),
  wide:many(join([part(slab(.95,.2,.14,.06,.03),'#ffc62e'),part(new THREE.ConeGeometry(.24,.3,4).rotateZ(-PI/2),'#ffc62e',[.55,0,0],[0,0,0],[1,1,.5]),part(new THREE.ConeGeometry(.24,.3,4).rotateZ(PI/2),'#ffc62e',[-.55,0,0],[0,0,0],[1,1,.5])]),shiny,2),
  slow:many(join([part(rod(.4,.4,.14,28),'#36a7f0',[0,0,0],[PI/2,0,0]),part(rod(.33,.33,.16,28),'#ffffff',[0,0,0],[PI/2,0,0]),bar('#22304c',[0,0,.1],[0,.22,.1],.03),bar('#22304c',[0,0,.1],[.15,-.05,.1],.03),part(ball,'#36a7f0',[-.24,.4,0],[0,0,0],[.12,.12,.08]),part(ball,'#36a7f0',[.24,.4,0],[0,0,0],[.12,.12,.08])]),shiny,2)};
const rays=many(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:texture(canvas(128,128,x=>{x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(10,10,108,108)})),transparent:true,depthWrite:false,toneMapped:false}),8,false);

/* ---------- the school yard that the tower stands in ---------- */
const yard=new THREE.Group();yard.position.y=-.1;scene.add(yard);
{const g=new THREE.Mesh(new THREE.CircleGeometry(75,48).rotateX(-PI/2),new THREE.MeshStandardMaterial({roughness:.95,map:texture(canvas(1024,1024,(x,w,h)=>{x.fillStyle='#86c765';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){x.fillStyle=['rgba(255,255,255,.10)','rgba(40,110,40,.13)','rgba(200,230,90,.16)'][i%3];x.fillRect(noise(i)*w,noise(i+.5)*h,2+noise(i+2)*4,2+noise(i+3)*3)}}))}));g.receiveShadow=true;g.position.y=-.02;yard.add(g);
 const o=[part(rod(4.6,4.7,.12,48),'#e9d3a6',[0,0,0]),part(rod(3.9,3.9,.14,48),'#f6e6c2',[0,.01,0]),part(slab(3.6,.5,3.6,.1,.05),'#b87842',[0,-.2,0])];
 // the school behind, in brick with white windows
 const wall=(x,z,w,h,d,c)=>{o.push(box(c,x,h/2,z,w,h,d),part(slab(w+.6,.4,d+.6,.06,.04),'#f6efe0',[x,h+.1,z]));for(let f=0;f<Math.floor(h/2.6);f++)for(let i=0;i<Math.floor(w/2.2);i++){const X=x-w/2+(i+.5)*w/Math.floor(w/2.2),Y=1.7+f*2.6;o.push(box('#f6efe0',X,Y,z+d/2,1.4,1.7,.16),box('#79bfe8',X,Y,z+d/2+.05,1.14,1.44,.12),box('#d3eefb',X-.24,Y+.3,z+d/2+.1,.3,.6,.04),box('#f6efe0',X,Y,z+d/2+.1,.08,1.44,.06))}for(let f=0;f<Math.floor(h/2.6);f++)for(let i=0;i<Math.floor(d/2.2);i++){const Z=z-d/2+(i+.5)*d/Math.floor(d/2.2),Y=1.7+f*2.6;o.push(box('#f6efe0',x+w/2,Y,Z,.16,1.7,1.4),box('#79bfe8',x+w/2+.05,Y,Z,.12,1.44,1.14))}};
 wall(-6,-17,20,6.4,7,'#d9785a');wall(-17,-3,7,5.2,18,'#e39a62');wall(8.5,-19,8,9,7,'#cf6a52');
 o.push(part(rod(1.2,1.2,.16,32),'#fffaf0',[8.5,7.6,-15.45],[PI/2,0,0]),part(ring(1.2,.1),GOLD,[8.5,7.6,-15.4]),bar('#27304a',[8.5,7.6,-15.3],[8.5,8.4,-15.3],.06),bar('#27304a',[8.5,7.6,-15.3],[9.1,7.5,-15.3],.06));
 const tree=(x,z,s,k)=>o.push(part(rod(.2*s,.3*s,2.4*s,9),'#8a5a35',[x,1.2*s,z]),...[[0,3.1,0,1.3],[.8,2.6,.3,.95],[-.85,2.65,.1,1],[.1,2.5,.75,.9],[-.1,2.6,-.8,.9]].map(([a,b,c,r],i)=>part(ball,['#5aa84a','#6cbb56','#4d9a45','#79c560'][(i+k)%4],[x+a*s,b*s,z+c*s],[0,0,0],[r*s,r*s*.92,r*s])));
 tree(-9,7,1.1,0);tree(12,-8,1.2,1);tree(-10.5,-10.5,1.1,2);tree(4,-12,1,3);tree(-11,2,.9,1);tree(14.5,-1.5,1,2);
 // tables of the book fair, with piles of books, and a line of flags
 const table=(x,z,ry,c)=>o.push(...move([part(slab(3,.14,1.3,.06,.03),'#c98a4c',[0,1,0]),box(c,0,.62,.6,2.9,.62,.04),...[-1.3,1.3].flatMap(a=>[-.5,.5].map(b=>box('#8a5632',a,.5,b,.12,1,.12))),...Array.from({length:9},(_,i)=>box(PAL[(i*2+3)%6],-1.1+(i%5)*.55,1.14+(i>4?.16:0),(i%2?.12:-.12),.42,.15,.6,noise(i)*.4))],x,0,z,1,ry));
 table(-5.8,-3.2,.5,'#ff6b5e');table(4.4,-6.4,-.35,'#36a7f0');table(-3.2,-7,.15,'#ffc62e');
 for(const[a,b]of[[[-12,5.6,-6.2],[-2.4,5.2,-13]],[[-2.4,5.2,-13],[7.6,6,-13]]]){let p=null;for(let i=0;i<=16;i++){const k=i/16,q=[mix(a[0],b[0],k),mix(a[1],b[1],k)-Math.sin(k*PI)*1.3,mix(a[2],b[2],k)];if(p)o.push(bar('#ffffff',p,q,.025,5));if(i%16)o.push(part(new THREE.ConeGeometry(.3,.6,3).scale(1,1,.12),PAL[i%6],[q[0],q[1]-.32,q[2]],[PI,.5,0]));p=q}}
 mesh(o,solid,true,yard).castShadow=false}

/* ---------- what floats beside the tower, higher and higher ---------- */
const cloudG=join([[0,0,0,1],[1.1,-.15,.2,.72],[-1.1,-.2,-.1,.78],[.45,.35,-.3,.7],[-.5,.3,.35,.62],[1.8,-.3,0,.45],[-1.8,-.32,.1,.48]].map(([x,y,z,r])=>part(ball,'#ffffff',[x,y,z],[0,0,0],[r,r*.6,r]))),clouds=many(cloudG,new THREE.MeshLambertMaterial({color:'#fff',emissive:'#9fb6da',emissiveIntensity:.5}),40,false);
const balloons=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.7,.85,.7]),part(new THREE.ConeGeometry(.12,.2,8),'#ffffff',[0,-.9,0]),bar('#f4f4f4',[0,-1,0],[.1,-2.6,0],.018,4)]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25}),16,false);
const planeG=(()=>{const tri=(...p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();return g},P=[],n=[0,0,-1.2];for(const s of[-1,1]){P.push(part(tri(n,[s*.05,0,.8],[s*.75,.08,.9]),'#ffffff'),part(tri(n,[0,-.36,.8],[s*.05,0,.8]),'#dfe7f8'))}return join(P)})(),planes=many(planeG,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8,emissive:'#8fa3cc',emissiveIntensity:.35}),12,false);
const planets=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[1,1,1]),part(ring(1.55,.1,40),'#ffe2a0',[0,0,0],[1.25,.2,0],[1,1,.35])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),6,false),starsM=many(starG(.4,.12),new THREE.MeshStandardMaterial({color:'#ffd84a',roughness:.35,emissive:'#ff9d00',emissiveIntensity:.6}),22,false);
const C=l=>l.map(c=>new THREE.Color(c)),SKY=[C(['#9fdcf8','#4fa9f0','#c9ecfb']),C(['#8fd0f5','#3f98e8','#bfe6fb']),C(['#a9d4f4','#5aa6ea','#e6f4ff']),C(['#f79a6b','#5a4fae','#ffc58a']),C(['#2b2f7a','#0f1140','#3b3f94']),C(['#1c1f5c','#0a0c30','#2a2d78'])],air=SKY[0].map(c=>c.clone());
// the moon, where the tower ends
const moon=mesh([part(ball,'#fff1c2',[0,0,0],[0,0,0],[11,11,11]),...[[.55,.5,.67,2.2],[.2,.1,.97,1.5],[.75,-.1,.65,1.6],[.35,-.45,.82,2.4],[-.2,.55,.81,1.8],[.85,.4,.33,1.3]].map(([x,y,z,r])=>part(ball,'#e8d294',[x*10.8,y*10.8,z*10.8],[0,0,0],[r*.9,r*.9,r*.9]))],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,emissive:'#fff0b8',emissiveIntensity:.35}),false);moon.position.set(-15,MOON*H+3,-15);moon.rotation.y=.25;
function around(y,t){                                       // everything has its own fixed height, so it passes by as the tower grows
  const from=Math.floor((y-22)/2.2),to=Math.ceil((y+9)/2.2);for(let i=Math.max(3,from);i<=to;i++){const h=i*2.2,n=h/H,a=PI*1.25+(noise(i*3.1)-.5)*4.4,r=9+noise(i*7.3)*13,x=Math.cos(a)*r,z=Math.sin(a)*r,k=noise(i*5.7);
    if(n<64||k<.12)clouds.put(x*1.35+Math.sin(t*.1+i)*1.5,h-2,z*1.35,0,i,0,1.1+noise(i+.3)*1.5);if(n<52&&k>.45){const q=PAL[i%6];balloons.put(z*.8,h+Math.sin(t*.8+i)*.4,x*.8,0,0,Math.sin(t+i)*.08,1,1,1,new THREE.Color(q))}
    if(k<.5){const w=(noise(i+.7)*50+t*2.2)%50-25,d=4.5+k*12;planes.put(w*.707-d,h+1+Math.sin(t+i)*.3,-w*.707-d,0,-PI/4,Math.sin(t*.8+i)*.2,1.1)}
    if(n>40){starsM.put(x*1.1,h,z*1.1,0,t+i,.2,.8+k);if(i%5===0)planets.put(-z*.5-7,h,-12-k*4,.2,0,.3,1.6+k*1.4,undefined,undefined,new THREE.Color(PAL[(i/5)%6|0]))}}}

/* ---------- the student's moves ---------- */
const hop=(q,v)=>{const u=clamp(v/9,-1,1),k=1-Math.abs(u)*.4;return pose(q,{hip:[0,.02,0],hips:[8,0,0],chest:[10-u*8,0,0],head:[2-u*8,0,0],armL:{u:[.75,mix(.35,-.15,(u+1)/2),.15],f:[.6,.7,.3]},armR:{u:[-.75,mix(.35,-.15,(u+1)/2),.15],f:[-.6,.7,.3]},legL:{at:[.12,.068+.15*k,.06],knee:[.25,0,1],out:8,pitch:14},legR:{at:[-.12,.068+.11*k,-.04],knee:[-.25,0,1],out:8,pitch:22}})};
const ready=(q,t)=>{const b=Math.sin(t*4);return pose(q,{hip:[0,-.035+b*.004,-.01],hips:[10,0,0],chest:[16,0,0],head:[2,0,0],armL:{u:[.5,-.8,-.1],f:[.35,-.35,.75]},armR:{u:[-.5,-.8,-.1],f:[-.35,-.35,.75]},legL:{at:[.12,.068,.03],knee:[.2,0,1],out:12},legR:{at:[-.12,.068,-.02],knee:[-.2,0,1],out:12}})};
const sad=(q,t)=>pose(q,{hip:[0,-.02,0],hips:[4,0,0],chest:[16,0,0],head:[24,Math.sin(t*5)*12,0],armL:{u:[.3,-.95,.08],f:[.1,-.98,.1]},armR:{u:[-.3,-.95,.08],f:[-.1,-.98,.1]}});
let dip=0,joy=0,yaw=PI/4,hit=0,why='',off=null,flash=[],camY=2,camD=0,shake=0,endT=0,walkT=0;const seen={x:0,z:0};
function fresh(G){dip=joy=hit=shake=endT=walkT=0;off=null;flash=[];yaw=PI/4;camY=G.base()+.8;camD=0;seen.x=seen.z=0;air.forEach((c,i)=>c.copy(SKY[0][i]));if(me)me.move=''}
function drawStudent(G,dt,t){const p=me,m=G.me,b=G.base(),mv=G.mover;joy=Math.max(0,joy-dt);dip=Math.max(0,dip-dt*5);hit=Math.max(0,hit-dt);
  const want=mv&&!m.air?mv.axis==='x'?(mv.dir>0?-.15:PI/2+.15):(mv.dir>0?PI/2+.35:.15):PI/4;yaw+=((mv?mix(want,PI/4,.35):PI/4)-yaw)*(1-Math.exp(-dt*9));
  if(off){off.t+=dt;off.vy-=17*dt;off.x+=off.vx*dt;off.z+=off.vz*dt;off.y+=off.vy*dt;p.at.position.set(off.x,off.y,off.z);p.at.rotation.set(-off.t*2.6*(off.vz?1:.3),yaw,off.t*2);act(p,'fall',.12,dt,q=>falling(q,t));return}
  // knocked up into the air and down again on the same spot
  const up=hit>0&&why==='bump'?Math.sin(clamp((.75-hit)/.75)*PI)*1.25:0,y=b+(m.air?m.y:m.lift||0)+up;p.at.position.set(m.x,y,m.z);p.at.rotation.set(0,yaw+(up>0?(1-hit/.75)*TAU:0),0);
  if(title)act(p,'idle',.25,dt,q=>breathe(q,t));
  else if(up>0)act(p,'fall',.1,dt,q=>falling(q,t));
  else if(m.hurt>0)act(p,'sad',.2,dt,q=>sad(q,t));
  else if(m.air||m.lift>.02)act(p,'hop',.09,dt,q=>hop(q,m.air?m.vy:0));
  else if(G.won||joy>0&&!mv)act(p,'joy',.14,dt,q=>hooray(q,t));
  else act(p,'ready',.16,dt,q=>{ready(q,t);if(dip>0)K.blend(q,K.land(p.A),Math.sin(dip*PI*.5)*.9)})}

/* ---------- one moment ---------- */
function draw(G,dt,t){const b=G.base(),T=G.tower,top=T[T.length-1],m=G.mover;
  const first=Math.max(0,T.length-(G.phase==='over'?64:26));for(let i=first;i<T.length;i++){const q=T[i];book(q.x,i*H,q.z,q.w,q.d,q.c,q.kind)}
  if(m){const s=m.shake&&m.stop>0?Math.sin(t*60)*.05:0,x=m.x+(m.axis==='x'?m.p+s:0),z=m.z+(m.axis==='z'?m.p+s:0),k=ease(m.age*4);book(x,b+(1-k)*.0,z,m.w*k+.01,m.d*k+.01,m.c,m.kind);if(m.item)gifts[m.item].put(x+(m.axis==='x'?0:m.w*.0),b+H+.62+Math.sin(t*4)*.07,z,0,PI/4+Math.sin(t*2)*.4,0,1)}
  for(const c of G.cut)book(c.x,c.y,c.z,c.w,c.d,c.c,c.kind,c.vz?c.r*Math.sign(c.vz):.0001,c.vx?-c.r*Math.sign(c.vx):.0001);
  for(let i=flash.length;i--;){const f=flash[i];f.t+=dt*2.2;if(f.t>=1){flash.splice(i,1);continue}const k=1+f.t*.55;rays.put(f.x,f.y+.03,f.z,0,0,0,f.w*k*1.1,1,f.d*k*1.1,f.c.clone().multiplyScalar(1))}rays.m.material.opacity=flash.length?clamp(1.1-flash[flash.length-1].t):0;
  drawStudent(G,dt,t);around(b,t);
  // the camera climbs with the tower; at the end it steps back and shows all of it
  const tall=clamp(1.35/camera.aspect,1,1.75);if(G.phase==='over')endT+=dt;const e=ease((endT-.5)/1.6),full=G.won?3:clamp(T.length*H*.5,2,17),d=mix(title?9.5:14.5,14.5+full*1.7,e)*(title?mix(1,tall,.6):tall),want=mix(b+(title?1.0:.75),G.won?b+2.4:Math.max(b-full,2),e);
  camY+=(want-camY)*(1-Math.exp(-dt*(title?20:5)));shake=Math.max(0,shake-dt*1.8);const s=CALM?0:shake*.35,cx=title?0:mix(0,top.x,.6),cz=title?0:mix(0,top.z,.6);seen.x+=(cx-seen.x)*(1-Math.exp(-dt*3));seen.z+=(cz-seen.z)*(1-Math.exp(-dt*3));
  const P=.42-e*.1,A=PI/4;P3.set(seen.x+J(s),camY+J(s)-(title&&camera.aspect<1?.6:0),seen.z);camera.position.set(P3.x+Math.sin(A)*Math.cos(P)*d,Math.max(.8,P3.y+Math.sin(P)*d),P3.z+Math.cos(A)*Math.cos(P)*d);camera.lookAt(P3);
  const Z=SKY[G.zone],k=title||!dt?1:1-Math.exp(-dt*.8),U=skyM.uniforms;air.forEach((c,i)=>c.lerp(Z[i],k));U.a.value.copy(air[0]);U.b.value.copy(air[1]);U.c.value.copy(air[2]);U.n.value+=((G.zone>=4?1:G.zone===3?.3:0)-U.n.value)*k;
  scene.fog??=new THREE.Fog('#fff',30,80);scene.fog.color.copy(air[0]);scene.fog.near=d+14;scene.fog.far=d+62;yard.visible=camY<34;moon.visible=camY>MOON*H-34;hemi.intensity+=((G.zone>=4?1.75:1.9)-hemi.intensity)*k;
  sun.target.position.set(0,Math.round(b*4)/4-2,0);sun.position.set(5,sun.target.position.y+15,8)}

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:104+Math.min(G.n,60)*.7,key:[0,2,5,-2,3,0][G.zone],lead:[0,4,7,4,9,7,4,2,0,4,7,12,11,7,4,2],bass:[0,-3,5,-5],shift:3,seed:31});
const GIFT={heart:['A heart!',''],wide:['Wider book!',''],slow:['Slow books','For six books']};
function happened(e,G){const m=G.me,b=G.base();switch(e.k){
  case'jump':tone(300,620,.16,.12,'triangle');hiss(700,1800,.12,.06,.8);break;
  case'back':dip=.7;tone(150,80,.08,.14);break;
  case'comes':if(e.m.kind==='quick'){say('Fast one!');hiss(500,2600,.4,.12,1)}else if(e.m.kind==='gold')chord([880,1175],.16,.08,.06);break;
  case'dash':hiss(400,2400,.25,.14,1);break;
  case'land':{dip=1;const n=Math.min(e.streak,12);tone(120,60,.12,.24);hiss(900,300,.08,.12);
    if(e.perfect){const f=392*2**([0,2,4,5,7,9,11,12,14,16,17,19,21][n]/12);tone(f,f,.3,.15,'triangle');tone(f*2,f*2,.22,.06,'sine',.05);flash.push({x:e.b.x,y:b,z:e.b.z,w:e.b.w,d:e.b.d,t:0,c:new THREE.Color(e.streak>2?'#ffd84a':'#ffffff')});joy=.5;say(e.streak>1?'Perfect x'+e.streak:'Perfect!','+'+e.p);if(e.streak>=3)burst(e.b.x,b+.3,e.b.z,8,3,.16)}
    else{hiss(2600,1200,.09,.1,2);const x=e.b.x,z=e.b.z;for(let i=0;i<5;i++)scrap(x+J(e.b.w),b,z+J(e.b.d),'#fff3d8',2.5,.14,.7)}
    if(e.kind==='gold'){burst(e.b.x,b+.5,e.b.z,22,4.5);chord([784,988,1319]);if(!e.perfect)say('Golden book','+'+e.p)}
    if(e.item){say(...GIFT[e.item]);chord([523,784,1047]);burst(e.b.x,b+.6,e.b.z,14,4)}break}
  case'hurt':why=e.why;shake=.8;if(e.why==='bump'){hit=.75;tone(170,60,.2,.3);hiss(700,200,.25,.22);say('Bumped!','Jump a little earlier');const q=e.m,x=m.x-(q.axis==='x'?q.dir*.7:0),z=m.z-(q.axis==='z'?q.dir*.7:0);for(let i=0;i<26;i++)scrap(x+J(1),b+.4,z+J(1),i%4?'#fff3d8':KINDC[q.kind]||BOOKC[q.c],5,.26,1.2)}else{say('It flew by','Jump a little earlier');tone(420,180,.35,.14,'triangle')}
    if(G.phase==='over'){const q=e.m;off={x:m.x,y:b,z:m.z,vx:q.axis==='x'?q.dir*4:0,vz:q.axis==='z'?q.dir*4:0,vy:6.5,t:0}}break;
  case'thin':why='thin';say('Too narrow!','Here is a wider book');tone(330,150,.4,.16,'triangle');if(G.phase==='over')off={x:m.x,y:b,z:m.z,vx:2.5,vz:0,vy:6,t:0};break;
  case'zone':say(ZONES[e.z].n,'+50');chord([523,659,784,1047],.3,.12,.1);burst(m.x,b+1,m.z,26,6);break;
  case'won':say('You reached the moon!','500 points, and 100 for every heart',4);joy=9;burst(m.x,b+1,m.z,60,8,.26);chord([523,659,784,1047,1319,1568],.4,.14,.12);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.n+(G.n===1?' book high':' books high');
const hintOf=G=>G.phase==='over'?'':G.wait?(touchy()?'Tap now to jump, and land in the middle':'Press Space now to jump, and land in the middle'):'';
const infoOf=G=>`${G.won?'All the way to the moon, ':''}${G.n} book${G.n===1?'':'s'} high, ${G.perfects} perfect, ${['still in the school yard','over the roofs','in the clouds','in the evening sky','near the stars','almost at the moon'][G.zone]}`;
const overOf=G=>G.won?'You reached the moon!':G.n<10?'The books won this time!':'What a tower!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.stackBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.stackBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.STACK={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
