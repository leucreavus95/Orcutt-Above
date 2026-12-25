/* The look, the sound and the controls of Gravity Hall. What happens (the running, the flips, the traps) is decided in flip-rules.js; this draws it.
   The student runs to the right (x) through a space station cut open like a doll's house: floor at y 0, ceiling at y TOP, the back wall behind, stars all around. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251400';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251400';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251400';
import * as K from './rumble-pose.js?v=202612251400';
import {newGame,ROOMS,LONG,LAST,TOP} from './flip-rules.js?v=202612251400';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.flipBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.flipMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.flipMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.62,MID=.82,HUE=['#4fc3ff','#58d68a','#ff9a4a','#ff6a5a','#b18cff'];
Object.assign(sun.shadow.camera,{left:-13,right:13,top:9,bottom:-9,near:1,far:44});

/* ---------- space: stars and a big striped planet that slides by slowly ---------- */
skyM.uniforms.a.value.set('#0a1238');skyM.uniforms.c.value.set('#1b2362');skyM.uniforms.b.value.set('#0a0f30');skyM.uniforms.n.value=1;
const planet=new THREE.Mesh(new THREE.SphereGeometry(13,40,28),new THREE.MeshBasicMaterial({map:texture(canvas(1024,512,(x,w,h)=>{const c=['#f2a65a','#e98a4c','#f7c078','#d9713f','#f5b266','#c9613a','#f9cf8f'];for(let y=0;y<h;y+=2){const k=y/h*13+Math.sin(y*.05)*.4,i=Math.floor(k)%7;x.fillStyle=c[i];x.fillRect(0,y,w,2)}for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,240,210,.16)':'rgba(150,60,30,.13)';x.beginPath();x.ellipse(noise(i)*w,noise(i+.4)*h,30+noise(i+1)*110,2+noise(i+2)*5,0,0,TAU);x.fill()}x.fillStyle='#b9482e';x.beginPath();x.ellipse(330,330,64,28,0,0,TAU);x.fill();x.fillStyle='#d9713f';x.beginPath();x.ellipse(330,330,42,16,0,0,TAU);x.fill()}))}));scene.add(planet);
const halo=new THREE.Group();[[16,17.4,.5],[17.8,20.4,.8],[20.9,21.5,.45]].forEach(([a,b,o])=>halo.add(new THREE.Mesh(new THREE.RingGeometry(a,b,90),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,opacity:o,color:'#ffd9a0'}))));halo.rotation.set(1.32,.3,0);planet.add(halo);planet.scale.setScalar(.72);
const moonO=new THREE.Mesh(new THREE.SphereGeometry(3.2,28,20),new THREE.MeshBasicMaterial({map:texture(canvas(512,256,(x,w,h)=>{x.fillStyle='#aeb7dc';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){const r=5+noise(i)*20,a=noise(i+.3)*w,b=noise(i+.6)*h;x.fillStyle='#8f99c6';x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle='#c3cbea';x.beginPath();x.arc(a+r*.16,b+r*.16,r*.8,0,TAU);x.fill()}}))}));scene.add(moonO);

/* ---------- the station: ten metres of wall for each room, used again and again ---------- */
const ML=10,WZ=-2.1,W0=['#e9eef8','#dff2e4','#ffeeda','#59607e','#39418a'],W1=['#c4cfe6','#b8dcc4','#f3cfa6','#3f4562','#2a3170'],TRIM=['#2f8bff','#2fb56a','#ff7f3f','#ff5a4d','#ffc62e'];
// a wall with a round-cornered window from x a to b
function wallWith(c,holes){const s=new THREE.Shape();s.moveTo(-ML/2,0);s.lineTo(ML/2,0);s.lineTo(ML/2,TOP);s.lineTo(-ML/2,TOP);s.closePath();for(const[a,b,y0,y1,r]of holes){const h=new THREE.Path();h.moveTo(a+r,y0);h.lineTo(b-r,y0);h.quadraticCurveTo(b,y0,b,y0+r);h.lineTo(b,y1-r);h.quadraticCurveTo(b,y1,b-r,y1);h.lineTo(a+r,y1);h.quadraticCurveTo(a,y1,a,y1-r);h.lineTo(a,y0+r);h.quadraticCurveTo(a,y0,a+r,y0);s.holes.push(h)}return part(new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),c,[0,0,WZ-.16])}
function frame4(c,[a,b,y0,y1,r],t=.13){const s=new THREE.Shape(),g=(q,e)=>{const A=a-e,B=b+e,C=y0-e,D=y1+e,R=r+e;q.moveTo(A+R,C);q.lineTo(B-R,C);q.quadraticCurveTo(B,C,B,C+R);q.lineTo(B,D-R);q.quadraticCurveTo(B,D,B-R,D);q.lineTo(A+R,D);q.quadraticCurveTo(A,D,A,D-R);q.lineTo(A,C+R);q.quadraticCurveTo(A,C,A+R,C)};g(s,t);const h=new THREE.Path();g(h,0);s.holes.push(h);return part(new THREE.ExtrudeGeometry(s,{depth:.14,bevelThickness:.03,bevelSize:.03,bevelSegments:2}),c,[0,0,WZ-.02])}
const HOLES=[[[-3.6,.9,1.35,3.4,.6]],[[-4,-.3,1.5,3.5,.9]],[[1.1,4.1,1.7,3.4,.5]],[[-4.1,-2.1,1.4,3.3,.95],[2.3,4.3,1.4,3.3,.95]],[[-4.6,-.2,.55,3.95,.5],[.2,4.6,.55,3.95,.5]]];
const leaf=(x,y,z,s,c)=>[0,1,2,3,4].map(i=>part(ball,c,[x+Math.sin(i*1.3+s)*.17*s,y+(.2+(i%3)*.13)*s,z+Math.cos(i*1.3)*.08],[0,0,Math.sin(i*1.3+s)*-.9],[.075*s,.24*s,.05*s]));
const rnds=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const wallG=[0,1,2,3,4].map(k=>{const t=TRIM[k],z=WZ,ps=[wallWith(W0[k],HOLES[k]),HOLES[k].map(h=>frame4(k===4?'#ffd97a':k===3?'#8d95b8':'#ffffff',h)),box(W1[k],0,.22,z+.02,ML,.44,.08),box(W1[k],0,TOP-.22,z+.02,ML,.44,.08),box(t,0,.49,z+.03,ML,.09,.08),box(t,0,TOP-.49,z+.03,ML,.09,.08),box(W1[k],-4.97,TOP/2,z+.03,.14,TOP,.12)];
  if(k===0)ps.push(rnds(4,i=>[part(slab(.82,1.95,.3,.1,.04),PAL[[2,1,3,0][i]],[1.75+i*.86,1.6,z+.14]),box('#ffffff',1.75+i*.86,2.25,z+.33,.42,.05,.02),box('#ffffff',1.75+i*.86,2.1,z+.33,.42,.05,.02),part(ball,'#ffffff',[2.05+i*.86,1.55,z+.33],[0,0,0],[.05,.05,.04])]),box('#ffffff',3.04,3.2,z+.1,3.3,.5,.1),part(rod(.13,.13,.1,18),'#ff5a4d',[2,3.2,z+.17],[PI/2,0,0]),part(rod(.13,.13,.1,18),'#ffc62e',[2.45,3.2,z+.17],[PI/2,0,0]),part(rod(.13,.13,.1,18),'#23b26d',[2.9,3.2,z+.17],[PI/2,0,0]),box('#223064',3.95,3.2,z+.15,1.1,.3,.04));
  if(k===1)ps.push(rnds(3,j=>[box('#a8743f',2.4,.98+j*1.05,z+.28,3.9,.09,.5),rnds(5,i=>[part(rod(.15,.1,.24,12),['#e2705a','#f2c25a','#6fb7d8'][(i+j)%3],[.85+i*.78,1.14+j*1.05,z+.32]),leaf(.85+i*.78,1.2+j*1.05,z+.32,1+noise(i+j*9)*.25,['#37a35a','#5cc46a','#2f8f6a'][(i*2+j)%3])])]),box('#ffffff',2.4,TOP-.62,z+.3,3.7,.1,.34),rnds(5,i=>part(ball,['#ff8fb8','#ffd23a','#ffffff'][i%3],[-3.7+i*.8,1.36,z+.16],[0,0,0],[.13,.13,.07])));
  if(k===2)ps.push(box('#ffffff',-2,.98,z+.3,5,.16,.6),box('#e2433a',-2,.7,z+.22,4.9,.44,.4),rnds(4,i=>box('#ffffff',-3.8+i*1.2,.72,z+.44,.9,.05,.03)),rnds(5,i=>[part(rod(.03,.03,.42,8),'#8d95b0',[-4+i*.85,3.32,z+.2]),part(rod(.27,.22,.13,18),['#8d95b0','#3f4562','#e2705a'][i%3],[-4+i*.85,3.05,z+.22],[PI/2-.15,0,0])]),box('#8d95b0',-2.3,3.52,z+.2,4.4,.07,.07),part(rod(.28,.28,.5,18),'#c8cfe2',[-3.4,1.3,z+.32]),part(rod(.3,.3,.06,18),'#8d95b0',[-3.4,1.57,z+.32]),part(rod(.2,.15,.3,16),'#6fb7d8',[-2.4,1.2,z+.32]),rnds(3,i=>part(ball,['#ff5a4d','#8ac24a','#ffc62e'][i],[-1.4+i*.3,1.18,z+.34],[0,0,0],[.14,.14,.14])),box('#59607e',-.05,1.32,z+.28,.75,.52,.42),box('#9ff0c0',-.12,1.32,z+.5,.46,.34,.02));
  if(k===3)ps.push(rnds(3,i=>part(rod(.15,.15,ML,14),['#ff7f3f','#c0c8e0','#ffc62e'][i],[0,[.72,3.75,3.42][i],z+.24],[0,0,PI/2])),rnds(4,i=>part(rod(.2,.2,.2,14),'#8d95b8',[-3.7+i*2.5,i%2?.72:3.75,z+.24],[0,0,PI/2])),part(rod(.95,.95,.2,30),'#7a83a8',[0,2.2,z+.12],[PI/2,0,0]),part(ring(.95,.09,34),'#c0c8e0',[0,2.2,z+.22]),rnds(8,i=>part(rod(.06,.06,.1,10),'#c0c8e0',[Math.cos(i/8*TAU)*.78,2.2+Math.sin(i/8*TAU)*.78,z+.24],[PI/2,0,0])),rnds(2,i=>[part(rod(.3,.3,.12,22),'#f4f6ff',[-1.45+i*2.9,2.75,z+.12],[PI/2,0,0]),part(ring(.3,.05,24),'#ffc62e',[-1.45+i*2.9,2.75,z+.18]),box('#ff3d3d',-1.4+i*2.9,2.82,z+.2,.04,.2,.02,0,-.6),box(['#4dff9a','#ffd23a'][i],-1.45+i*2.9,2,z+.05,.34,.16,.12),box('#59d8ff',-1.45+i*2.9,1.72,z+.05,.34,.16,.12)]));
  if(k===4)ps.push(rnds(12,i=>part(starG(.09+noise(i)*.05,.03),'#ffe58a',[-4.7+i*.84,i%2?.24:TOP-.24,z+.1])),box('#ffd97a',0,2.25,z+.06,.12,3.5,.16),part(rod(.04,.05,1.1,10),'#ffd97a',[-2.2,.75,z+.42],[0,0,.22]),part(rod(.04,.05,1.1,10),'#ffd97a',[-1.75,.75,z+.42],[0,0,-.22]),part(rod(.12,.19,1.1,18),'#ffffff',[-1.9,1.45,z+.42],[0,0,-1]),part(rod(.21,.21,.16,18),'#ff6f91',[-1.45,1.73,z+.42],[0,0,-1]));
  return join(ps)});
const wallsM=wallG.map(g=>many(g,solid,5,false,true));
// lamps on the wall, and the tunnel lights in the middle of the ceiling and floor edge
const lampG=join(rnds(4,i=>[box('#ffffff',-3.75+i*2.5,TOP-.1,-1.7,1.5,.07,.2)])),lamps=many(lampG,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),8,false);
// the hull outside, over the ceiling and under the floor
const hullG=join([box('#aab4d2',0,.42,-1,ML,.34,2.2),box('#7f8ab0',0,.62,-1,ML,.1,1.7),rnds(5,i=>box('#6a7499',-4+i*2,.5,.13,1.5,.12,.06)),part(slab(3.2,.5,1.3,.18,.06),'#c6cee6',[-2.4,.9,-1]),part(ball,'#ff5a4d',[-3.3,1.24,-.8],[0,0,0],[.1,.1,.1]),bar('#8d95b8',[-1.6,1.1,-1],[-1.6,1.95,-1],.035),part(ball,'#ffc62e',[-1.6,2,-1],[0,0,0],[.09,.09,.09]),bar('#8d95b8',[2.6,.6,-1],[2.6,1.7,-1],.07),box('#2b4fb8',1.35,1.75,-1,2.1,.07,1.2,0,.06),box('#2b4fb8',3.85,1.75,-1,2.1,.07,1.2,0,.06),rnds(8,i=>box('#9fc0ff',.62+(i%4)*.5+(i>3?2.5:0),1.76+((i%4)-1.5)*.03,-.38,.03,.09,.05)),part(rod(.5,.12,.3,24),'#ffffff',[4.75,1.02,-1],[0,0,-.5])]),hull=many(hullG,solid,8,true,true);
// a bulkhead between two rooms, and the sign of the room
const gateG=(()=>{const s=new THREE.Shape();s.moveTo(-.3,0);s.lineTo(.3,0);s.lineTo(.3,TOP);s.lineTo(-.3,TOP);return join([box('#ffffff',0,.03,-.95,.7,.07,2.3),box('#ffffff',0,TOP-.03,-.95,.7,.07,2.3),part(slab(.7,TOP,.4,.05,.03),'#ffffff',[0,TOP/2,-1.95]),rnds(7,i=>part(rod(.07,.07,.06,12),'#ffc62e',[0,.45+i*.6,-1.73],[PI/2,0,0]))])})(),gates=many(gateG,solid,3);
const signs=ROOMS.map((q,i)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.8),new THREE.MeshBasicMaterial({toneMapped:false,map:texture(canvas(580,160,(x,w,h)=>{x.fillStyle='#141a44';x.beginPath();x.roundRect(4,4,w-8,h-8,34);x.fill();x.lineWidth=9;x.strokeStyle=TRIM[i];x.stroke();x.fillStyle='#fff';x.font='74px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(q.n,w/2,h/2+6,w-70)})),transparent:true}));o.position.set(i*LONG+(i?2.6:5.6),TOP-1.02,-1.62);scene.add(o);return o});

/* ---------- floor and ceiling: one long plate between two holes ---------- */
const plate=many(cube,new THREE.MeshStandardMaterial({roughness:.6}),34,true,true),seam=many(cube,new THREE.MeshBasicMaterial({color:'#6a7499'}),80,false),lip=many(join([box('#ffc62e',0,0,0,.24,.05,2.2),rnds(4,i=>box('#2a2440',0,.003,-.85+i*.56,.245,.05,.2)),box('#ff5a4d',0,-.17,1.03,.24,.3,.16)]),solid,40,false,true);
const PLATE=['#d3dcf0','#cfe6d2','#f6dcbc','#6f789c','#4d57a6'].map(c=>new THREE.Color(c));
/* ---------- the traps ---------- */
const crateG=join([part(slab(1,1,1,.12,.05),'#e08a3c'),...[-1,1].map(s=>[box('#ffd9a0',0,s*.4,.49,.86,.09,.05),box('#ffd9a0',s*.4,0,.49,.09,.86,.05)]),box('#ffd9a0',0,0,.49,.09,1,.04,0,.78),part(rod(.13,.13,.05,18),'#e2433a',[0,0,.53],[PI/2,0,0])]),crates=many(crateG,solid,40);
const cactusG=join([part(rod(.27,.2,.3,16),'#c8553d',[0,.15,0]),part(rod(.3,.3,.08,16),'#e2705a',[0,.31,0]),part(new THREE.CapsuleGeometry(.17,.36,6,14),'#2f9a56',[0,.62,0]),part(new THREE.CapsuleGeometry(.08,.16,6,10),'#38ad63',[.24,.66,0]),part(new THREE.CapsuleGeometry(.08,.12,6,10),'#38ad63',[-.24,.58,0]),bar('#38ad63',[-.24,.5,0],[0,.5,0],.07),bar('#38ad63',[.24,.56,0],[0,.56,0],.07),rnds(18,i=>part(rod(0,.022,.12,6),'#fff6d0',[Math.sin(i*2.4)*.19,.42+i*.026,Math.cos(i*2.4)*.19],[PI/2*Math.cos(i*2.4),0,-PI/2*Math.sin(i*2.4)])),part(ball,'#ff6fa8',[0,1,0],[0,0,0],[.1,.08,.1])]),cacti=many(cactusG,solid,40);
const gooM=new THREE.MeshStandardMaterial({roughness:.16,emissiveIntensity:.35}),goo=many(ball,gooM,90,true,true),GOO=['#8fe04a','#76d13a','#b2f06a'].map(c=>new THREE.Color(c)),SOUP=['#ff7a4a','#f2603a','#ffa06a'].map(c=>new THREE.Color(c));
const zapG=join([part(rod(.17,.2,.16,16),'#3a4066',[0,.08,0]),part(rod(.1,.1,.16,14),'#ffc62e',[0,.22,0]),part(ball,'#c9f4ff',[0,.34,0],[0,0,0],[.11,.11,.11])]),posts=many(zapG,shiny,40),bolt=many(cube,new THREE.MeshBasicMaterial({color:'#d8f8ff',toneMapped:false}),150,false),zglow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#59c8ff'}),30,false);
const starI=many(starG(.3,.12),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.55}),24,false);
// things without weight float along the wall
const DRIFT=[[part(rod(.05,.05,.6,6),'#ffc62e'),part(rod(.05,0,.14,6),'#f2d2a4',[0,-.37,0]),part(rod(.05,.05,.1,6),'#ff8fa0',[0,.35,0])],[part(ball,'#ff4d4d',[0,0,0],[0,0,0],[.19,.18,.19]),part(rod(.015,.015,.12,6),'#6a4326',[0,.22,0]),part(ball,'#5cc46a',[.07,.22,0],[0,0,.5],[.08,.03,.04])],[box('#2f8bff',0,0,0,.4,.52,.1),box('#ffffff',.02,0,0,.38,.48,.07),box('#ffffff',0,.08,.052,.22,.1,.01)]].map(l=>many(join(l),solid,8,false,true));
// Comet, the class hamster, in a glass ball
const comet=new THREE.Group(),hamster=mesh([part(ball,'#e8a45a',[0,-.03,0],[0,0,0],[.22,.2,.19]),part(ball,'#fff2dc',[.05,-.08,.05],[0,0,0],[.16,.14,.16]),part(ball,'#e8a45a',[.13,.12,0],[0,0,0],[.15,.14,.15]),part(ball,'#fff2dc',[.21,.08,.03],[0,0,0],[.09,.07,.11]),part(ball,'#ff9fb0',[.3,.1,.02],[0,0,0],[.025,.02,.025]),...[-1,1].map(s=>[part(ball,'#c9803f',[.07,.25,s*.09],[0,0,0],[.05,.055,.03]),part(ball,'#1f2230',[.24,.15,s*.075],[0,0,0],[.025,.032,.02]),part(ball,'#ff9fb0',[.1,-.22,s*.08],[0,0,0],[.06,.035,.045])]),part(ring(.17,.03,20),'#2f8bff',[.05,.02,0],[0,PI/2,.35])],solid,true,comet);
const glassM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float d=clamp(dot(normalize(n),normalize(v)),0.,1.),f=pow(1.-d,2.);float s=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.66))));gl_FragColor=vec4(mix(vec3(.62,.88,1.),vec3(1.),s),.1+f+s*.7);\n#include <colorspace_fragment>\n}'});
comet.add(new THREE.Mesh(new THREE.SphereGeometry(.4,28,20),glassM));scene.add(comet);const rescue=new THREE.Mesh(new THREE.SphereGeometry(1.12,32,24),glassM);scene.add(rescue);
// the rocket home, at the end of the last room
const rocket=mesh([part(rod(1.15,1.25,4,28),'#ffffff',[0,2.2,-.9]),part(new THREE.ConeGeometry(1.15,1.7,28),'#ff5a4d',[0,5.05,-.9]),part(rod(1.17,1.2,.35,28),'#2f8bff',[0,3.75,-.9]),part(rod(.5,.5,.2,24),'#ffc62e',[0,2.75,.22],[PI/2,0,0]),part(rod(.38,.38,.24,24),'#8fd8ff',[0,2.75,.23],[PI/2,0,0]),part(slab(1.05,1.75,.2,.3,.04),'#ffc62e',[0,.95,.3]),part(slab(.85,1.55,.24,.25,.03),'#3a4488',[0,.92,.3]),...[-1,1].map(s=>part(slab(.9,1.9,.2,.3,.05),'#ff5a4d',[s*1.45,.9,-.9],[0,0,-s*.18]))],shiny);rocket.position.set(LAST+13,.02,-.5);rocket.scale.setScalar(.7);

/* ---------- the student's moves ---------- */
let endY=0,shake=0,roll=0,ext=0,vx=0,landK=0,cometY=1,cometR=0,cometX=0,camX=null,overT=0;
const flying=(q,t,k)=>{const b=Math.sin(t*15)*.09;return pose(q,{hip:[0,-.02,0],hips:[14,0,0],chest:[8,0,b*20],head:[-4,0,0],armL:{u:[.75,.3+b,.2],f:[.6,.7,.2]},armR:{u:[-.75,.3-b,.2],f:[-.6,.7,.2]},legL:{at:[.1,.17+b*.4,.14],knee:[.12,0,1],pitch:22},legR:{at:[-.1,.13-b*.4,-.13],knee:[-.12,0,1],pitch:44}})};
function fresh(G){shake=ext=landK=overT=0;roll=G.side*PI;vx=0;camX=null;cometY=1.6;cometR=roll;cometX=G.x-1.3;if(me)me.move=''}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,wide=asp>1,H=Math.max(7.1,9.6/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won,float=G.mode==='float'||over&&!won,p=me;
  if(over){overT+=dt;vx=Math.max(0,vx-dt*(won?6.4:4));ext+=vx*dt}else vx=G.v;const X=(title?6:G.x)+ext,y=title?0:won?endY=Math.max(0,endY-dt*8):endY=G.y;
  // the camera runs along: the student stands left, so the traps are seen early
  const lead=W*(wide?.23:.3),cx=title?X+(wide?W*.2:0):X+lead;camX=cx;shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.16,cy=TOP/2+(wide?.12:.5);camera.position.set(camX+J(s)+.6,cy+J(s)+.25,d);camera.lookAt(camX,cy,-.4);
  planet.position.set(camX+W*.62-((camX*.012)%46)*.6,cy+(wide?1.6:H*.2),-46);planet.rotation.set(.25,t*.03,.2);moonO.position.set(camX-W*.5+18-(camX*.02)%40,cy-H*.36,-34);
  const x0=camX-W/2-2.5,x1=camX+W/2+2.5,xe=Math.min(x1,LAST+20);
  // walls, lamps, hull
  for(let i=Math.floor(x0/ML);i*ML<x1;i++){const m=(i+.5)*ML,k=clamp(Math.floor(m/LONG),0,4),end=m>LAST+20;if(!end){wallsM[k].put(m,0,0);lamps.put(m,0,0);lamps.put(m,TOP-.0,0,0,0,PI)}if(!end){hull.put(m,TOP,0);hull.put(m,0,0,0,0,PI)}
    for(let j=0;j<2;j++){const n=noise(i*7+j),a=m-3+j*5+n*2,b=1.3+noise(i*3+j)*2;if(!end)DRIFT[Math.floor(n*3)].put(a+Math.sin(t*.4+i)*.3,b+Math.sin(t*.7+n*9)*.25,-1.25,t*.5+n*6,t*.3,n*6+t*.4)}}
  for(let i=1;i<5;i++)if(i*LONG>x0&&i*LONG<x1)gates.put(i*LONG,0,0);for(const o of signs)o.visible=o.position.x>x0-2&&o.position.x<x1+2;rocket.visible=x1>LAST;
  // floor and ceiling, with holes
  for(const q of[0,1]){const Y=q?TOP+.17:-.17,holes=G.traps.filter(h=>h.side===q&&h.k==='gap'&&h.b>x0&&h.a<x1);let a=x0;const run=(a,b)=>{while(b-a>.01){const k=clamp(Math.floor((a+.001)/LONG),0,4),e=Math.min(b,k<4?(k+1)*LONG:b);plate.put((a+e)/2,Y,-.98,0,0,0,e-a,.34,2.3,PLATE[k]);a=e}};
    for(const h of holes){if(h.a>a){run(a,h.a);lip.put(h.a-.12,q?TOP-.005:.005,-.98,0,0,q?PI:0)}lip.put(h.b+.12,q?TOP-.005:.005,-.98,0,0,q?PI:0);a=Math.max(a,h.b)}if(a<xe)run(a,xe);
    for(let i=Math.ceil(x0/1.25);i*1.25<xe;i++){const v=i*1.25;if(!holes.some(h=>v>h.a-.3&&v<h.b+.3))seam.put(v,q?TOP-.001:.001,-.98,0,0,0,.035,.01,2.28)}}
  // the traps
  for(const h of G.traps){if(h.b<x0||h.a>x1)continue;const up=h.side,L=h.b-h.a,Y=up?TOP:0,f=up?-1:1,R=up?PI:0;
    if(h.k==='crate'){const n=Math.max(1,Math.round(L/1.05)),w=L/n;for(let i=0;i<n;i++){const hi=noise(h.id+i)>.45?1.12:.94;crates.put(h.a+w*(i+.5),Y+f*hi/2,-.35-noise(h.id+i*3)*.15,0,0,R,w*.98,hi,1.05)}}
    else if(h.k==='plant'){const n=Math.max(2,Math.round(L/.62)),w=L/n;for(let i=0;i<n;i++)cacti.put(h.a+w*(i+.5),Y,-.3-noise(h.id+i)*.35,0,0,R+Math.sin(t*2+i)*.03,.95+noise(h.id+i*5)*.12)}
    else if(h.k==='slime'){const n=Math.ceil(L/.42),c=clamp(Math.floor(h.a/LONG),0,4)===2?SOUP:GOO;goo.put((h.a+h.b)/2,Y,-.6,0,0,0,L/2,.13,.95,c[1]);for(let i=0;i<n;i++){const u=(i+.5)/n,e=Math.sin(u*PI)**.5,b=.5+.5*Math.sin(t*(2+noise(h.id+i)*2)+i*2);goo.put(h.a+L*u,Y+f*.05,-.45-noise(h.id+i)*.5,0,0,0,.34,(.34+.4*b*noise(h.id+i*7)+.12)*e+.08,.34,c[i%3])}}
    else if(h.k==='zap'){const n=Math.max(1,Math.round(L/2)),w=(L-.4)/n;for(let i=0;i<=n;i++){const a=h.a+.2+w*i;posts.put(a,Y,-.3,0,0,R);if(i<n){let ox=a,oy=.34,oz=-.3;for(let j=1;j<=7;j++){const nx=a+w*j/7,m=Math.sin(j/7*PI),ny=.34+(noise(j+Math.floor(t*18)+h.id+i)-.5)*.5*m,nz=-.3+(noise(j*3+Math.floor(t*18))-.5)*.3*m,l=Math.hypot(nx-ox,ny-oy);bolt.put((ox+nx)/2,Y+f*(oy+ny)/2,(oz+nz)/2,0,0,Math.atan2(ny-oy,nx-ox)*f,l+.02,.045,.045);ox=nx;oy=ny;oz=nz}zglow.put(a+w/2,Y+f*.34,-.2,0,0,0,w*1.25,1.1+Math.sin(t*30)*.15,1)}}}}
  for(const q of G.items)if(!q.got&&q.x>x0&&q.x<x1)starI.put(q.x,q.y+Math.sin(t*3+q.x)*.05,0,0,t*2.6+q.x,0,1);
  // the student: rolls over sideways while falling to the other side
  const want=title||won&&endY<.01||float?0:PI*ease(y/TOP);roll+=clamp(want-roll,-dt*(float?7:15),dt*(float?7:15));
  const at=p.at,body=mix(MID,TOP-MID,clamp(y/TOP));landK=Math.max(0,landK-dt*5);
  if(p.flo===undefined)p.flo=0;p.flo+=((float?1:0)-p.flo)*(1-Math.exp(-dt*10));const my=body;
  const tilt=over&&!won?Math.sin(overT*1.3)*.35:float?Math.sin(G.T*6)*.22:0;at.rotation.set(roll,PI/2-(title?.9:won?clamp(1-vx/3)*1.25:0),tilt);at.position.set(X,my,-.05);
  P3.set(0,-MID,0).applyEuler(at.rotation);at.position.add(P3);
  const v=vx/SIZE;if(title)act(p,'idle',.2,dt,q=>breathe(q,t));else if(won&&vx<.6)act(p,'joy',.25,dt,q=>hooray(q,t));else if(float)act(p,'fall',.14,dt,q=>falling(q,t*.7));else if((won?endY>.01:!G.on))act(p,'fly',.12,dt,q=>flying(q,t));
  else{p.ph=(p.ph+K.gait(Math.max(v,.05)).f*dt)%1;act(p,'run',.12,dt,q=>{K.run(q,{v,ph:p.ph,t,turn:0,push:0});q.hip.y-=landK*.03})}
  p.at.visible=true;rescue.visible=p.flo>.03;rescue.position.set(X,my,-.05);rescue.scale.setScalar(ease(p.flo)*(1+Math.sin(t*7)*.03));
  if(!title&&G.inv>0&&!over)scrap(X-.5,my+J(1),J(.4),'#9fe6ff',1,.09,.35);
  // Comet floats behind and turns over a moment later
  cometR+=(roll-cometR)*(1-Math.exp(-dt*6));const wy=title?1.5:TOP/2-Math.cos(cometR)*.75;cometY+=(wy-cometY)*(1-Math.exp(-dt*5));cometX=title?X+1.5:X-1.45;comet.position.set(cometX+Math.sin(t*1.7)*.08,cometY+Math.sin(t*2.6)*.1,.1);comet.rotation.set(cometR,title?-.6:-.35,Math.sin(t*2)*.12);
  sky.visible=true;hemi.intensity=2.1;sun.intensity=2;sun.target.position.set(Math.round(camX),TOP/2,-1);sun.position.set(sun.target.position.x+3,TOP/2+2.2,15)}

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:112+G.x*.014,key:[0,3,5,-2,7][G.room],lead:[0,7,12,7,3,10,15,10,0,7,14,12,10,7,3,5],bass:[0,-4,3,-2],shift:3,seed:37,voice:'triangle'});
function happened(e,G){const Y=G.side?TOP-.1:.1;switch(e.k){
  case'flip':{const up=e.side;tone(up?260:620,up?760:210,.2,.15,'sine');hiss(up?700:2400,up?2600:600,.18,.07);for(let i=0;i<7;i++)scrap(G.x-.1,up?.1:TOP-.1,J(.6),HUE[G.room],2.4,.13,.5,G.v*.5,0,up?0:-3);break}
  case'land':landK=1;tone(150,80,.09,.2);hiss(900,400,.06,.12);for(let i=0;i<5;i++)scrap(G.x,Y,J(.5),'#ffffff',1.6,.1,.35,G.v*.6);break;
  case'star':chord([988,1319],.16,.1,.05);for(let i=0;i<9;i++)scrap(e.x,e.y,.1,'#ffd84a',3.4,.13,.6,G.v*.7);break;
  case'streak':say(`${e.n} traps in a row!`,'Every trap is worth more now');chord([659,784,988],.18,.12,.06);break;
  case'room':say(ROOMS[e.m].n,e.heart?'+100, and a heart back':'+100');chord([523,659,784,1047],.28,.12,.09);burst(G.x+2,TOP/2,-.5,28,5);break;
  case'hurt':shake=1;say({gap:'Into space!',crate:'Crash!',plant:'Ouch!',zap:'Bzzt!',slime:'Splat!'}[e.why],'');tone(e.why==='zap'?1200:300,60,.3,.3,e.why==='zap'?'square':'sawtooth');hiss(e.why==='slime'?500:2400,300,.25,.35);for(let i=0;i<20;i++)scrap(G.x+.4,Y,J(.5),{gap:'#9fe6ff',crate:'#e08a3c',plant:'#5cc46a',zap:'#fff6a0',slime:G.room===2?'#ff7a4a':'#8fe04a'}[e.why],5,.18,.8);break;
  case'back':tone(300,620,.16,.14);hiss(1500,3000,.12,.1);break;
  case'won':say('Time to fly home!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(G.x+2,TOP/2,0,60,6,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The rocket home':`${ROOMS[G.room].n}, ${Math.floor(clamp(G.x/LAST)*100)}%`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.flips===0)return P+' to flip to the ceiling';if(G.flips===1)return P+' again to come back down';if(G.x<60)return'Flip before the traps, never into them';return''};
const infoOf=G=>`${Math.floor(clamp(G.x/LAST)*100)}% of the station, best streak ${G.longest} traps, ${G.stars} star${G.stars===1?'':'s'}`;
const overOf=G=>G.won?'You caught the rocket!':'Lost in space!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.flipBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.flipBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.FLIP={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
