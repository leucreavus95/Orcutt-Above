/* The look, the sound and the controls of Double Dutch. What happens (the ropes, the jumps) is decided in dutch-rules.js; this draws it.
   Two classmates stand left and right and turn the ropes; the student jumps in the middle, facing the camera. Behind them a street, and the day goes by. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612261657';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261657';
import {shadowShapes,lightStudent} from './student-light.js?v=202612261657';
import * as K from './rumble-pose.js?v=202612261657';
import {newGame,ROUNDS,LAST,CLEAR} from './dutch-rules.js?v=202612261657';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.dutchBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.dutchMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.dutchMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=2.05,HALF=2.95,AX=1.52,RAD=1.49;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-5,near:1,far:44});

/* ---------- the street ---------- */
const chalk=texture(canvas(1536,768,(x,w,h)=>{x.fillStyle='#6f7484';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(20,24,40,.07)';x.fillRect(noise(i)*w,noise(i+.5)*h,2+noise(i+1)*4,2+noise(i+2)*4)}
  x.lineCap='round';x.lineWidth=9;const c=['#ffd6e4','#fff3b0','#c4f0ff','#d4ffd0','#e6d4ff'],q=i=>c[i%5];
  // hopscotch
  x.strokeStyle='#fff3b0';let n=1;for(const[a,b]of[[0,0],[1,-.5],[1,.5],[2,0],[3,-.5],[3,.5],[4,0]]){const X=150+a*78,Y=560+b*78;x.strokeRect(X,Y-39,78,78);x.fillStyle='#ffd6e4';x.font='48px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(n++,X+39,Y+3)}
  const sunny=(X,Y,r)=>{x.beginPath();x.arc(X,Y,r,0,TAU);x.stroke();for(let i=0;i<10;i++){const a=i/10*TAU;x.beginPath();x.moveTo(X+Math.cos(a)*r*1.3,Y+Math.sin(a)*r*1.3);x.lineTo(X+Math.cos(a)*r*1.7,Y+Math.sin(a)*r*1.7);x.stroke()}},flower=(X,Y,r,k)=>{for(let i=0;i<6;i++){x.strokeStyle=q(k);x.beginPath();x.arc(X+Math.cos(i/6*TAU)*r,Y+Math.sin(i/6*TAU)*r,r*.55,0,TAU);x.stroke()}x.fillStyle='#fff3b0';x.beginPath();x.arc(X,Y,r*.45,0,TAU);x.fill()};
  x.strokeStyle='#fff3b0';sunny(1330,600,52);flower(1160,520,40,0);flower(1010,650,32,2);x.strokeStyle='#c4f0ff';x.beginPath();x.moveTo(620,680);for(let i=0;i<9;i++)x.quadraticCurveTo(640+i*34,i%2?640:720,656+i*34,680);x.stroke();
  const st=new Path2D();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?24:56;st.lineTo(560+Math.cos(a)*r,130+Math.sin(a)*r)}st.closePath();x.strokeStyle='#ffd6e4';x.stroke(st);x.strokeStyle='#d4ffd0';x.beginPath();x.ellipse(1240,140,60,46,0,0,TAU);x.stroke();x.beginPath();x.arc(1240,140,24,.2,PI-.2);x.stroke()}));
const road=new THREE.Mesh(new THREE.PlaneGeometry(19,9.5).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:chalk,roughness:.95}));road.position.set(0,0,1.6);road.receiveShadow=true;scene.add(road);
for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.PlaneGeometry(20,9.5).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:'#6f7484',roughness:.95}));o.position.set(s*19.5,0,1.6);o.receiveShadow=true;scene.add(o)}
const nearG=new THREE.Mesh(new THREE.PlaneGeometry(60,12).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:'#6f7484',roughness:.95}));nearG.position.set(0,-.01,12.3);nearG.receiveShadow=true;scene.add(nearG);
mesh([box('#d8d2c4',0,.02,-4.6,60,.3,3),box('#eee8da',0,.04,-3.12,60,.3,.16),...Array.from({length:20},(_,i)=>box('#bfb8a8',-28.5+i*3,.175,-4.6,.05,.01,2.9))],solid,false);
const HC=['#e2705a','#f2c25a','#6fb7d8','#8ac27a','#c98ad0','#f09a6a','#7a9ae0'],panes=[],walls=[];
[-14,-10,-6,-2,2,6,10,14].forEach((X,i)=>{const h=6.4+noise(i)*1.9,c=HC[i%7],w=3.94,z=-6.1;walls.push(box(c,X,h/2,z-1,w,h,2),box('#fff6e4',X,h+.1,z-.9,w+.12,.26,2.3),box('#fff6e4',X,3.1,z+.03,w,.12,.1),box('#8a5a42',X,.45,z+.03,w,.55,.1));for(let k=-1;k<4;k++)walls.push(box('#fff6e4',X-1.6+k*.0+k*1.07+.53,h-.2,z+.05,.2,.34,.2));
  const win=(x,y,ww,hh)=>{walls.push(box('#fff6e4',x,y,z+.03,ww+.24,hh+.24,.1),box('#e8dcc4',x,y-hh/2-.17,z+.12,ww+.4,.12,.26));panes.push(box(noise(x*3+y)>.3?'#ffffff':'#8f9ab8',x,y,z+.09,ww,hh,.03));walls.push(box('#fff6e4',x,y,z+.12,.07,hh,.03),box('#fff6e4',x,y,z+.12,ww,.07,.03))};
  const dx=i%2?-.98:.98;for(let f=1;f*2.15+2.3<h;f++)for(const q of[-.98,.98])win(X+q,2.25+f*2.15,1,1.25);win(X-dx,1.85,1.15,1.3);
  walls.push(part(slab(1.05,2.1,.12,.12,.03),['#3f5fa8','#a8443a','#2f7a5a','#7a4a96'][i%4],[X+dx,1.55,z+.06]),box('#fff6e4',X+dx,2.72,z+.06,1.35,.14,.2),part(ball,GOLD,[X+dx+.34,1.5,z+.16],[0,0,0],[.06,.06,.06]),...[0,1,2].map(k=>box('#cfc6b4',X+dx,.36-k*.0-.1*k,z+.35+k*.28,1.5,.3-.1*k+.02,.3)))});
mesh(walls,solid,true);const paneM=new THREE.MeshBasicMaterial({vertexColors:true}),paneO=mesh(panes,paneM,false);paneO.receiveShadow=false;
// trees, a hydrant, a table with lemonade, and the boombox
const tree=(X,Z,s)=>[part(rod(.12,.2,2.1,10),'#8a5a38',[X,1.1,Z]),...[[0,2.9,1],[-.7,2.5,.7],[.7,2.55,.72],[.1,3.5,.7]].map(([a,b,r],i)=>part(ball,i%2?'#5cb866':'#4aa556',[X+a*s,b*s+.1,Z],[0,0,0],[r*s,r*.85*s,r*.8*s]))];
mesh([tree(-7.4,-3.9,1.05),tree(7.6,-3.9,1.15),tree(-13,-3.9,1),tree(13,-3.9,1),part(rod(.2,.24,.8,14),'#e2433a',[4.7,.58,-3.7]),part(ball,'#e2433a',[4.7,1,-3.7],[0,0,0],[.22,.16,.22]),part(rod(.09,.09,.62,10),'#ffd23a',[4.7,.72,-3.7],[0,0,PI/2]),
  box('#fff6e4',-4.95,1.1,-4,1.5,.1,.8),...[-1,1].flatMap(s=>[-1,1].map(q=>box('#c98a52',-4.95+s*.65,.62,-4+q*.3,.09,.9,.09))),box('#ffb0c4',-4.95,.9,-3.59,1.52,.34,.03),part(rod(.2,.17,.46,16),'#fff0a0',[-5.25,1.38,-4]),part(rod(.09,.07,.2,12),'#ff8fa0',[-4.8,1.25,-3.9]),part(rod(.09,.07,.2,12),'#8fd8ff',[-4.5,1.25,-4.05])],solid,true);
const boom=mesh([part(slab(1.7,.95,.5,.12,.05),'#2b3052',[0,.55,0]),...[-1,1].map(s=>[part(rod(.32,.32,.08,24),'#8f98b8',[s*.5,.5,.25],[PI/2,0,0]),part(rod(.24,.24,.1,24),'#1a1d30',[s*.5,.5,.26],[PI/2,0,0]),part(ball,'#ff6f91',[s*.5,.5,.31],[0,0,0],[.1,.1,.05])]),box('#ffd23a',0,.82,.26,.5,.16,.05),box('#8fd8ff',0,.52,.26,.24,.3,.05),box('#8f98b8',-.55,1.2,0,.08,.4,.08),box('#8f98b8',.55,1.2,0,.08,.4,.08),box('#8f98b8',0,1.38,0,1.18,.08,.08)],shiny);boom.position.set(3.1,.16,-3.75);
// light bulbs and flags on strings over the street
const LINES=[[-9,5.5,-3.6,0,4.7,-2.4],[0,4.7,-2.4,9,5.6,-3.6],[-12,6.6,-5,-2,5.9,-4.6],[-2,5.9,-4.6,12,6.8,-5]],bulbM=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),bulbs=[],wires=[],flags=[],bulbAt=[];
LINES.forEach(([a,b,c,d,e,f],k)=>{let old=null;for(let i=0;i<=16;i++){const u=i/16,p=[mix(a,d,u),mix(b,e,u)-Math.sin(u*PI)*.75,mix(c,f,u)];if(old)wires.push(bar('#4a4a5c',old,p,.014,4));old=p;if(i%2&&k<2||k>1&&i%2){if(k<2){bulbs.push(part(ball,['#ffe58a','#ff9fb0','#9fe0ff','#b8ffb0'][i%8>>1],[p[0],p[1]-.13,p[2]],[0,0,0],[.09,.12,.09]));bulbAt.push(p)}else{const s=new THREE.Shape();s.moveTo(-.24,0);s.lineTo(.24,0);s.lineTo(0,-.5);flags.push(part(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),PAL[(i>>1)%6],p))}}}});
mesh([wires,flags],solid,false);mesh(bulbs,bulbM,false).receiveShadow=false;const bulbGlow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffd98a'}),24,false);
const clouds=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff'}),20,false);
// the chalk circle to stand in
const spotM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85}),spotO=new THREE.Mesh(new THREE.RingGeometry(.62,.72,40).rotateX(-PI/2),spotM);spotO.position.set(0,.012,.05);scene.add(spotO);

/* ---------- the ropes: colored beads on a string ---------- */
const BEADS=54,bead=many(new THREE.CapsuleGeometry(.055,.075,4,10).rotateZ(PI/2),new THREE.MeshStandardMaterial({roughness:.35}),BEADS*2,true,false),BC=[['#ff4d6e','#ffffff','#ffd23a'],['#2f8bff','#ffffff','#35d08a']].map(l=>l.map(c=>new THREE.Color(c))),GC=[new THREE.Color('#ffc21a'),new THREE.Color('#fff0a0'),new THREE.Color('#ffdf60')];
const la=V(),lb=V(),lo=V();
function rope(k,turn,dir,a,b,gold){const c=gold?GC:BC[k],ph=turn*TAU,cy=-Math.cos(ph),cz=dir*Math.sin(ph);for(let i=0;i<=BEADS;i++){const u=i/BEADS,q=1-(2*u-1)**6,x=mix(a.x,b.x,u),y=mix(mix(a.y,b.y,u),Math.max(.05,AX+RAD*cy),q),z=mix(mix(a.z,b.z,u),RAD*cz,q);lb.set(x,y,z);if(i){lo.subVectors(lb,la);const l=lo.length();P3.addVectors(la,lb).multiplyScalar(.5);QT.setFromUnitVectors(AXX,lo.normalize());EU.setFromQuaternion(QT,'YXZ');bead.put(P3.x,P3.y,P3.z,EU.x,EU.y,EU.z,Math.min(1.25,l/.13),1,1,c[(i>>1)%3])}la.copy(lb)}}
const AXX=V(1,0,0);

/* ---------- the friends who skip along ---------- */
const eye=(x,y,z,r=.07)=>[part(ball,'#ffffff',[x,y,z],[0,0,0],[r,r*1.15,r*.6]),part(ball,'#1f2230',[x,y,z+r*.45],[0,0,0],[r*.55,r*.65,r*.3])],leg=(c,x,h=.3,z=0)=>[part(rod(.07,.07,h,10),c,[x,h/2+.04,z]),part(ball,c,[x,.06,z+.06],[0,0,0],[.12,.06,.17])];
const FRIENDS=[
  ['A duck',[part(ball,'#ffd23a',[0,.62,0],[0,0,0],[.42,.4,.4]),part(ball,'#ffd23a',[0,1.2,.03],[0,0,0],[.31,.3,.3]),part(ball,'#ff8a2a',[0,1.13,.33],[0,0,0],[.17,.06,.15]),eye(-.12,1.27,.27),eye(.12,1.27,.27),part(ball,'#ffbf1a',[-.42,.68,0],[0,0,-.5],[.1,.26,.22]),part(ball,'#ffbf1a',[.42,.68,0],[0,0,.5],[.1,.26,.22]),leg('#ff8a2a',-.17),leg('#ff8a2a',.17),part(ball,'#ffbf1a',[.02,1.52,0],[0,0,.3],[.05,.12,.05])]],
  ['A dog',[part(ball,'#c98a52',[0,.68,0],[0,0,0],[.36,.42,.32]),part(ball,'#fff0dc',[0,.62,.13],[0,0,0],[.25,.32,.22]),part(ball,'#c98a52',[0,1.28,.03],[0,0,0],[.33,.31,.3]),part(ball,'#fff0dc',[0,1.18,.25],[0,0,0],[.17,.13,.15]),part(ball,'#2a2028',[0,1.24,.4],[0,0,0],[.06,.045,.04]),eye(-.13,1.34,.26),eye(.13,1.34,.26),part(ball,'#7a4a2a',[-.33,1.22,0],[0,0,-.3],[.1,.26,.14]),part(ball,'#7a4a2a',[.33,1.22,0],[0,0,.3],[.1,.26,.14]),part(ball,'#ff7f90',[0,1.06,.33],[0,0,0],[.06,.08,.03]),part(rod(.3,.32,.09,18),'#e2433a',[0,1,.03]),part(ball,GOLD,[0,.94,.33],[0,0,0],[.06,.06,.04]),leg('#c98a52',-.16),leg('#c98a52',.16),part(ball,'#c98a52',[-.38,.76,.1],[.4,0,-.5],[.09,.24,.09]),part(ball,'#c98a52',[.38,.76,.1],[.4,0,.5],[.09,.24,.09])]],
  ['A robot',[part(slab(.74,.66,.5,.1,.05),'#8fb4d8',[0,.72,0]),part(slab(.62,.46,.46,.12,.05),'#a9c8e6',[0,1.34,0]),box('#22304a',0,1.36,.24,.46,.26,.03),part(ball,'#5affc8',[-.11,1.37,.26],[0,0,0],[.06,.07,.02]),part(ball,'#5affc8',[.11,1.37,.26],[0,0,0],[.06,.07,.02]),bar('#5a6a88',[0,1.56,0],[0,1.8,0],.025),part(ball,'#ff4d5e',[0,1.84,0],[0,0,0],[.07,.07,.07]),part(rod(.13,.13,.04,18),'#ffd23a',[-.15,.78,.26],[PI/2,0,0]),box('#ff6f91',.16,.84,.26,.22,.07,.03),box('#5affc8',.16,.7,.26,.22,.07,.03),...[-1,1].map(s=>[bar('#5a6a88',[s*.38,.86,0],[s*.58,.6,.12],.05),part(ball,'#ffd23a',[s*.6,.56,.13],[0,0,0],[.1,.1,.1]),part(rod(.08,.08,.32,10),'#5a6a88',[s*.18,.24,0]),part(slab(.26,.14,.38,.04,.02),'#ffd23a',[s*.18,.08,.05])])]],
  ['A dinosaur',[part(ball,'#4fc06a',[0,.68,0],[0,0,0],[.4,.46,.38]),part(ball,'#d8f5b8',[0,.62,.14],[0,0,0],[.28,.36,.28]),part(ball,'#4fc06a',[0,1.32,.08],[0,0,0],[.33,.29,.32]),part(ball,'#4fc06a',[0,1.2,.3],[0,0,0],[.26,.17,.22]),eye(-.15,1.44,.3,.08),eye(.15,1.44,.3,.08),part(ball,'#2a7a42',[-.08,1.26,.51],[0,0,0],[.025,.02,.02]),part(ball,'#2a7a42',[.08,1.26,.51],[0,0,0],[.025,.02,.02]),...[-.1,0,.1].map(q=>part(new THREE.ConeGeometry(.035,.08,6),'#ffffff',[q,1.05,.46],[PI,0,0])),...[0,1,2,3].map(i=>part(new THREE.ConeGeometry(.1,.24,4),'#ffa02a',[0,1.62-i*.2,-.12-i*.12],[-.5-i*.3,0,0])),leg('#3fa858',-.18),leg('#3fa858',.18),part(ball,'#4fc06a',[-.34,.84,.24],[.6,0,-.2],[.06,.15,.06]),part(ball,'#4fc06a',[.34,.84,.24],[.6,0,.2],[.06,.15,.06]),part(new THREE.ConeGeometry(.2,.7,10),'#4fc06a',[.2,.42,-.5],[-1.9,0,-.4])]],
  ['A penguin',[part(ball,'#27304a',[0,.72,0],[0,0,0],[.4,.54,.36]),part(ball,'#ffffff',[0,.64,.12],[0,0,0],[.3,.42,.28]),part(ball,'#27304a',[0,1.3,0],[0,0,0],[.3,.28,.28]),part(ball,'#ffffff',[-.1,1.3,.18],[0,0,0],[.13,.15,.11]),part(ball,'#ffffff',[.1,1.3,.18],[0,0,0],[.13,.15,.11]),part(ball,'#1f2230',[-.09,1.33,.28],[0,0,0],[.04,.05,.02]),part(ball,'#1f2230',[.09,1.33,.28],[0,0,0],[.04,.05,.02]),part(ball,'#ffa02a',[0,1.21,.3],[0,0,0],[.07,.05,.11]),part(rod(.28,.31,.12,18),'#ff4d6e',[0,1.06,0]),part(slab(.12,.36,.06,.03,.02),'#ff4d6e',[.17,.88,.32],[0,0,.15]),part(ball,'#27304a',[-.42,.8,0],[0,0,-.45],[.07,.3,.16]),part(ball,'#27304a',[.42,.8,0],[0,0,.45],[.07,.3,.16]),part(ball,'#ffa02a',[-.16,.1,.12],[0,0,0],[.15,.06,.2]),part(ball,'#ffa02a',[.16,.1,.12],[0,0,0],[.15,.06,.2])]],
  ['A monster',[part(ball,'#a45cf0',[0,.8,0],[0,0,0],[.46,.6,.4]),...Array.from({length:26},(_,i)=>{const a=i*2.4,y=1-i/13;return part(new THREE.ConeGeometry(.09,.2,6),i%2?'#8f48dc':'#b878ff',[Math.cos(a)*.46*Math.sqrt(1-y*y),.8+y*.58,Math.sin(a)*.38*Math.sqrt(1-y*y)-.03],[Math.sin(a)*1.2,0,-Math.cos(a)*1.2])}),part(ball,'#ffffff',[0,1.02,.32],[0,0,0],[.2,.21,.14]),part(ball,'#2f8bff',[0,1.02,.43],[0,0,0],[.1,.11,.05]),part(ball,'#1f2230',[0,1.02,.47],[0,0,0],[.05,.06,.02]),part(ball,'#4a1a5a',[0,.66,.37],[0,0,0],[.19,.1,.05]),box('#ffffff',-.07,.72,.41,.06,.07,.02),box('#ffffff',.07,.72,.41,.06,.07,.02),part(new THREE.ConeGeometry(.07,.26,8),'#ffd23a',[-.24,1.45,0],[0,0,.4]),part(new THREE.ConeGeometry(.07,.26,8),'#ffd23a',[.24,1.45,0],[0,0,-.4]),leg('#8f48dc',-.2,.2),leg('#8f48dc',.2,.2)]],
  ['A snowman',[part(ball,'#ffffff',[0,.42,0],[0,0,0],[.44,.4,.42]),part(ball,'#ffffff',[0,.98,0],[0,0,0],[.33,.31,.32]),part(ball,'#ffffff',[0,1.42,0],[0,0,0],[.26,.25,.25]),part(new THREE.ConeGeometry(.05,.28,8),'#ff8a2a',[0,1.4,.36],[PI/2,0,0]),part(ball,'#1f2230',[-.09,1.49,.22],[0,0,0],[.03,.035,.02]),part(ball,'#1f2230',[.09,1.49,.22],[0,0,0],[.03,.035,.02]),...[0,1,2].map(i=>part(ball,'#1f2230',[0,1.1-i*.15,.32-(i===2?.02:0)],[0,0,0],[.035,.035,.02])),part(rod(.27,.27,.04,18),'#22263a',[0,1.62,0]),part(rod(.18,.18,.28,18),'#22263a',[0,1.77,0]),part(rod(.185,.185,.06,18),'#e2433a',[0,1.68,0]),part(rod(.25,.27,.1,16),'#23b26d',[0,1.21,0]),bar('#7a5236',[.28,1.05,0],[.66,1.3,.08],.03,6),bar('#7a5236',[-.28,1.05,0],[-.66,1.3,.08],.03,6)]]].map(([n,g])=>{const o=mesh(g,solid);o.visible=false;return{n,o}});
const PLACE=[[1.32,0],[-1.32,0],[-2.0,-2.35],[1.9,-2.35],[-.68,-2.75],[.68,-2.75],[-3.2,-2.7]];

/* ---------- the classmates who turn the ropes ---------- */
const kid=(skin,hair,hairc,top,bottom,shoe,x={})=>({skin,hair,hairc,eyes:'B',eyec:'#5a3a22',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top,bottom,shoes:{m:'sneakers',c:{main:shoe,sole:'#ffffff',lace:'#22242c'}},...x});
const LEFT=kid('#f0c19a','B','#7a3a1c',{m:'tee',c:{main:'#2f8be8'}},{m:'jeans',c:{main:'#2b3f66',trim:'#2b3f66',cuff:'#3a5487',seam:'#c9a15a'}},'#ffffff'),RIGHT=kid('#8a5a3a','C','#1f1814',{m:'sweater',c:{main:'#c2408f',trim:'#ffffff'}},{m:'leggings',c:{main:'#27304f'}},'#35d08a');
let turners=[];async function more(){turners=await Promise.all([student(LEFT,SIZE),student(RIGHT,SIZE)])}
// each hand goes around with the end of its rope
const winding=(q,a,b,t)=>{const c=.42,arm=(s,v)=>v===null?{u:[.32*s,-.92,.08],f:[.1*s,-.85,.35]}:{u:[.3*s+Math.sin(v)*.18*1,-.62-Math.cos(v)*.2,.58],f:[Math.sin(v)*c,-Math.cos(v)*c+.06,.8]};return pose(q,{hip:[0,-.03+Math.sin(t*5)*.004,.0],hips:[3,0,0],chest:[4,0,0],head:[-3,0,0],armL:arm(1,a),armR:arm(-1,b),legL:{at:[.12,.068,.1],knee:[.15,0,1],out:10},legR:{at:[-.12,.068,-.1],knee:[-.2,0,1],out:20}})};

/* ---------- the student's moves ---------- */
let seen=.5,dip=0,joy=0,yaw=0,flash=0,flashC='#ffffff',beatB=0,camS=0,shake=0,day=0,boomT=0,fire=0,ends=[V(),V(),V(),V()];const hops=FRIENDS.map(()=>({t:9,d:0}));
const skip=(q,t,h,big,down)=>{const u=clamp(h/.7),k=big?1:0;return pose(q,{hip:[0,-.035-down*.09+u*.02,0],hips:[4+down*10,0,0],chest:[4+down*12-u*6,0,0],head:[-4-down*6,0,0],armL:{u:[.62+u*.1,mix(-.75,.55*k-.3,u),.25],f:[.45,mix(-.5,.5+k*.4,u),.55]},armR:{u:[-.62-u*.1,mix(-.75,.55*k-.3,u),.25],f:[-.45,mix(-.5,.5+k*.4,u),.55]},legL:{at:[.09,.068+u*.17,.01],knee:[.2,0,1],pitch:u*34,out:8},legR:{at:[-.09,.068+u*.17,-.01],knee:[-.2,0,1],pitch:u*34,out:8}})};
const stumble=(q,t,T)=>{const s=1-clamp(T/1.1),w=Math.sin(t*15)*s;return pose(q,{hip:[w*.03,-.05,.02],hips:[8,0,w*9],chest:[14,w*10,-w*9],head:[8,-w*8,0],armL:{u:[.8,.2+w*.6,.2],f:[.6,.5+w*.5,.2]},armR:{u:[-.8,.2-w*.6,.2],f:[-.6,.5-w*.5,.2]},legL:{at:[.12,.068,.06],knee:[.2,0,1],out:12},legR:{at:[-.1,.068+Math.max(0,s-.2)*.12,-.08],knee:[-.2,0,1],pitch:s*24,out:8}})};
function fresh(G){seen=G.turn;dip=joy=yaw=flash=shake=0;fire=0;hops.forEach((h,i)=>h.t=i<G.friends?9:-1);if(me){me.move='';for(const p of turners)p.move=''}day=G.round/(LAST-1)}

/* ---------- one moment ---------- */
const DAY=[['#4aa8ec','#bfe6fa','#ffffff',2.2,2.4,'#fff4dc'],['#5a86d8','#ffd9a0','#ffe2b0',2,2.2,'#ffd9a0'],['#4a3f98','#ff9a7a','#ff9f8a',1.55,1.5,'#ffb08a'],['#0c1440','#2a2f7a','#5a62a8',1.25,1.1,'#b8c4ff']].map(([a,b,c,h,s,l])=>({a:new THREE.Color(a),b:new THREE.Color(b),c:new THREE.Color(c),h,s,l:new THREE.Color(l)}));
function draw(G,dt,t){const asp=camera.aspect,tall=asp<1,T=Math.tan(16*PI/180),H=Math.max(tall?8:6.7,7.9/asp),d=H/2/T,cy=tall?H/2-3.4:2.28;shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.1;P3.set(J(s),cy+J(s),0);camera.position.set(Math.sin(t*.25)*.35,P3.y+(tall?1.5:.95),d);camera.lookAt(P3);
  // the time of day follows the rounds
  day+=(((title?0:G.round)/(LAST-1))-day)*(1-Math.exp(-dt*.9));const f=day*3,i0=Math.min(2,Math.floor(f)),k=clamp(f-i0),A=DAY[i0],B=DAY[i0+1],u=skyM.uniforms;u.b.value.lerpColors(A.a,B.a,k);u.c.value.lerpColors(A.b,B.b,k);u.a.value.copy(u.c.value);const night=clamp(day*2.2-1);u.n.value=night*1.2;hemi.intensity=mix(A.h,B.h,k);sun.intensity=mix(A.s,B.s,k);sun.color.lerpColors(A.l,B.l,k);hemi.color.lerpColors(WHITE,col.set('#aab4ff'),night*.7);hemi.groundColor.set('#8f8a90');
  paneM.color.set('#a8d8f0').lerp(col.set('#ffd47a'),clamp(day*2.6-.8));bulbM.color.setScalar(mix(.82,1.15,night));for(const p of bulbAt)if(night>.05)bulbGlow.put(p[0],p[1]-.13,p[2]+.05,0,0,0,.95*night);for(let i=0;i<5;i++){const x=((i*9.7+t*.25+noise(i)*5)%44)-22,y=9.5+noise(i+3)*3.6;for(let j=0;j<4;j++)clouds.put(x+(j-1.5)*1.1,y+(j%2)*.35,-22,0,0,0,1.1-Math.abs(j-1.5)*.25,.62-Math.abs(j-1.5)*.12,.4)}clouds.m.material.color.copy(A.c).lerp(B.c,k);
  // the ropes; after a trip they swing back up
  const live=!title&&G.phase==='run',two=!title&&G.R().two;if(title)seen=t*.9;else if(G.mode==='turn'||G.mode==='done')seen=G.turn;else if(G.mode==='trip')seen+=(Math.round(G.next)-seen)*(two?0:1-Math.exp(-dt*18));else{const g=Math.floor(seen)+.5;seen+=(g-seen)*(1-Math.exp(-dt*6))}
  const swing=G.mode==='ready'&&!title?Math.sin(t*4)*.06:0,ph=(seen+swing)*TAU,ph2=(seen+.5+swing)*TAU;
  turners.forEach((p,i)=>{const side=i?1:-1;p.at.position.set(side*(HALF+.42),0,0);p.at.rotation.set(0,-side*PI/2,0);// seen from the left one, the front of the picture is at the right hand
    act(p,G.won?'joy':'wind',.2,dt,q=>G.won?hooray(q,t+i*.2):winding(q,i?ph:two?-ph2:null,i?two?ph2:null:-ph,t));p.at.updateMatrixWorld(true);p.st.bones[i?'LeftHand':'RightHand'].getWorldPosition(ends[i]);p.st.bones[i?'RightHand':'LeftHand'].getWorldPosition(ends[2+i])});
  const gold=!title&&!!G.gold&&G.next>=G.gold.at-1.05;if(!G.won){rope(0,seen+swing,1,ends[0],ends[1],gold);if(two)rope(1,seen+.5+swing,-1,ends[2],ends[3],false)}
  // the student
  const p=me;dip=Math.max(0,dip-dt*7);joy=Math.max(0,joy-dt);p.at.position.set(0,G.y,0);p.at.rotation.set(0,Math.sin(t*.8)*.12,0);
  if(title){act(p,'idle',.25,dt,q=>breathe(q,t))}else if(G.won)act(p,'joy',.18,dt,q=>hooray(q,t));else if(G.phase==='over')act(p,'lost',.3,dt,q=>K.sad(q,t));else if(G.mode==='trip')act(p,'trip',.14,dt,q=>stumble(q,t,G.T));else if(G.mode==='done'&&G.y<=0&&G.T>.25)act(p,'joy',.18,dt,q=>hooray(q,t));else act(p,'skip',.16,dt,q=>skip(q,t,G.y,G.held>.12,G.y>0?0:dip));
  if(title){seen=.5;p.at.position.y=0}
  // the friends hop just in time
  const near=live&&G.mode==='turn'?((seen*(two?2:1))%1+1)%1:0,arc=near>.5?near-.5:near+.5,hop=live&&G.mode==='turn'?Math.sin(arc*PI)**1.4:G.mode==='done'||G.won?Math.abs(Math.sin(t*6)):0;
  FRIENDS.forEach((F,i)=>{const h=hops[i],o=F.o;o.visible=!title&&h.t>=0;if(!o.visible)return;h.t+=dt;const[X,Z]=PLACE[i],q=clamp(h.t/1),side=X<0?-1:1,x=mix(X+side*7,X,ease(q)),z=mix(-2.2,Z,ease(q*1.2-.2)),inRope=i<2,y=q<1?Math.abs(Math.sin(q*PI*4))*.6:inRope?hop*(two?.5:.62):hop*.4,sq=y<.06?.94-.06*Math.sin(t*9):1;o.position.set(x,y,z);o.scale.set(.98/Math.sqrt(sq),.98*sq,.98);o.rotation.set(0,q<1?-side*.9*(1-q):Math.sin(t*1.3+i)*.2,q<1?0:Math.sin(t*3+i)*.03)});
  spotM.color.set(flash>0?flashC:'#ffffff');flash=Math.max(0,flash-dt*2.6);spotO.scale.setScalar(1+flash*.28);spotM.opacity=.7+flash*.3;
  const S=G.star;starO.visible=!title&&!!S&&!S.got&&G.mode==='turn';if(starO.visible){starO.position.set(0,3.42+Math.sin(t*4)*.04,0);starO.rotation.y=t*2.4;bulbGlow.put(0,3.42,-.3,0,0,0,1.9)}
  boomT+=dt;const bs=G.phase==='run'&&!title?1+Math.abs(Math.sin(t*G.w*PI))*.05:1;boom.scale.set(1/bs,bs,1);
  if(!title&&(G.round===LAST-1||G.won)){fire-=dt;if(fire<=0){fire=G.won?.45:1.15;const x=J(13),y=6.4+Math.random()*2.6,c=PAL[Math.floor(Math.random()*6)];for(let i=0;i<16;i++)scrap(x,y,-6.5,i%3?c:'#ffffff',4.2,.2,1.1);hiss(700,200,.4,.07,.6);tone(120,50,.25,.08)}}
  sky.visible=true;sun.target.position.set(0,1.5,0);sun.position.set(-5.5+day*3,12,9)}
const starO=mesh(starG(.3,.1),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.55}));

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:clamp((G.R().two?2:1)*G.pace()*60*(G.pace()*(G.R().two?2:1)<1.35?2:1)*(G.pace()*(G.R().two?2:1)<1.35?.62:1.05),92,138),key:[0,2,4,5,-3,0,2,7][G.round],lead:[0,4,7,9,7,4,2,4,0,4,9,12,9,7,4,7],bass:[0,5,9,7],shift:5,seed:57});
function happened(e,G){switch(e.k){
  case'go':tone(700,700,.08,.14,'square');break;
  case'jump':tone(300,560,.1,.1,'triangle');break;
  case'land':dip=1;tone(150,80,.07,.16);break;
  case'pass':{hiss(2600,1500,.05,.16,1.4);if(e.two){tone(660,880,.1,.1,'triangle');break}const n=Math.min(12,e.streak-1);if(e.mid){tone(494*2**(n%8/12*1),494*2**(n%8/12),.12,.09,'triangle');flash=1;flashC='#ffd23a'}else{flash=.6;flashC='#ffffff'}if(e.streak%10===0){say(e.streak+' in a row!','');chord([784,988],.15,.1,.06)}break}
  case'gold':say('Golden rope: hold!','Stay up for two turns');chord([988,1319,1568],.16,.1,.05);break;
  case'double':say('Double under!','+'+e.p);chord([784,1047,1319],.2,.13,.06);burst(0,2.4,0,18,5,.18);break;
  case'star':say('Star','+25');chord([988,1319],.2,.13,.06);for(let i=0;i<12;i++)scrap(J(.5),3.2,.1,'#ffd84a',4,.14,.8);break;
  case'trip':shake=1;say('Tripped!',G.hearts===1?'One heart left':'');tone(420,120,.4,.16,'triangle');hiss(500,200,.15,.2);break;
  case'round':joy=1.6;say(e.r===LAST-1?'What a finish!':ROUNDS[e.r].n+': done','+50');chord([523,659,784,1047],.26,.13,.08);burst(0,2.6,.4,34,6,.2);break;
  case'next':{const f=FRIENDS[e.r-1];if(f)hops[e.r-1].t=0;say(ROUNDS[e.r].n,(f?f.n+' joins in':'')+(e.heart?', and a heart back':''));chord([392,523,659],.22,.11,.09);break}
  case'won':say('Best of the block!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(0,3,.5,70,7,.24);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The whole party':innerWidth<560?`Round ${G.round+1}, ${G.passed} of ${G.R().need}`:`${ROUNDS[G.round].n}, ${G.passed} of ${G.R().need}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.round===0&&G.passed<4)return P+' just before the rope reaches your feet';if(G.star&&G.stars<1)return'Hold for a high jump to get the star';if(G.gold&&G.big<1)return'The rope is gold: hold to stay up for two turns';if(G.round===3&&G.passed<3)return'Two ropes! Jump twice as often';return''};
const infoOf=G=>`${G.jumps} rope${G.jumps===1?'':'s'} jumped, best streak ${G.longest}, ${G.perfects} perfect, ${G.stars} star${G.stars===1?'':'s'}, round ${G.round+1} of ${LAST}`;
const overOf=G=>G.won?'Best of the block!':'Tangled up!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(2,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.dutchBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.dutchBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.DUTCH={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
