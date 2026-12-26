/* The look, the sound and the controls of Ruler Bridge. What happens (the furniture, the ruler, the walk) is decided in ruler-rules.js; this draws it.
   x goes right, y goes up, and the student walks at z 0; the wall stands behind. The floor is lava. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260101';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260101';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260101';
import * as K from './rumble-pose.js?v=202612260101';
import {newGame,ROOMS,PER,LAST,PACE,LAVA,zoneAt} from './ruler-rules.js?v=202612260101';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.rulerBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.rulerMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.rulerMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.5,THIN=.09;
hemi.groundColor.set('#ffb27a');Object.assign(sun.shadow.camera,{left:-13,right:13,top:9,bottom:-9,near:1,far:50});R.localClippingEnabled=true;

/* ---------- the lava: a floor that glows and moves, and soft lumps that come up ---------- */
const lavaM=new THREE.ShaderMaterial({uniforms:{t:{value:0},hit:{value:new THREE.Vector2(0,9)}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;uniform float t;uniform vec2 hit;vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
  void main(){vec2 p=w.xz*.62;p.x+=sin(w.z*.8+t*.5)*.18;p.y+=t*.10;vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),r=h(g+o);r=.5+.42*sin(t*.55+6.28*r);float d=length(o+r-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
  float e=smoothstep(.02,.26,b-a);vec3 c=mix(vec3(1.,.86,.28),vec3(1.,.46,.08),e);c=mix(c,vec3(.93,.26,.05),smoothstep(.22,.62,b-a));float u=hit.y*7.-length(w.xz-vec2(hit.x,0.));c+=vec3(.5,.4,.15)*smoothstep(.6,0.,abs(u))*exp(-hit.y*1.6);c*=mix(1.,.82,smoothstep(2.,-6.,w.z));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
const lava=new THREE.Mesh(new THREE.PlaneGeometry(90,30).rotateX(-PI/2),lavaM);lava.position.set(0,LAVA,5);scene.add(lava);
const lump=many(ball,new THREE.MeshBasicMaterial({color:'#ffb52e',toneMapped:false}),26,false),smoke=[],smokeM=many(ball,new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8a8a96',transparent:true,opacity:.75,depthWrite:false}),40,false);
const puff=(x,y,z,s=.2,vy=1.4)=>{if(smoke.length<40)smoke.push({x,y,z,s,vy,t:0})};

/* ---------- the rooms: a wall that repeats every 26 metres, cut off where the next room begins ---------- */
const W=26,ZW=-4.6,rooms=[],INK='#5a3a22';
const clip=()=>[new THREE.Plane(V(1,0,0),0),new THREE.Plane(V(-1,0,0),0)];
function room(plain,paintWall,parts,shine=[]){const planes=clip(),t=texture(canvas(1664,832,paintWall),1),wm=new THREE.MeshStandardMaterial({map:t,roughness:.92,clippingPlanes:planes}),pm=paint({clippingPlanes:planes}),gm=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,clippingPlanes:planes}),um=new THREE.MeshStandardMaterial({color:plain,roughness:.92,clippingPlanes:planes}),geo=join(parts),gg=shine.length?join(shine):null,tiles=[];
  for(let i=0;i<4;i++){const g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(W,13),wm);a.position.set(W/2,LAVA+6.5,ZW);a.receiveShadow=true;const b=new THREE.Mesh(geo,pm);b.receiveShadow=true;const c=new THREE.Mesh(new THREE.PlaneGeometry(W,14),um);c.position.set(W/2,LAVA+20,ZW);g.add(a,b,c);if(gg)g.add(new THREE.Mesh(gg,gm));scene.add(g);tiles.push(g)}
  rooms.push({planes,tiles})}
const U=64,Y=v=>832-(v-LAVA)*U,wallBase=(c,low,line)=>(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(80,40,10,.035)';x.fillRect(noise(i)*w,noise(i+.4)*h,2+noise(i+1)*5,2+noise(i+2)*5)}x.fillStyle=low;x.fillRect(0,Y(-.2),w,h);x.fillStyle=line;x.fillRect(0,Y(-.05),w,12);const g=x.createLinearGradient(0,Y(-.6),0,h);g.addColorStop(0,'rgba(255,140,40,0)');g.addColorStop(1,'rgba(255,130,30,.75)');x.fillStyle=g;x.fillRect(0,Y(-.6),w,h)};
const frame3=(x,y,w,h,c,d=.12)=>[box(c,x,y+h/2,ZW+.1,w+.2,.16,d+.1),box(c,x,y-h/2,ZW+.1,w+.2,.16,d+.1),box(c,x-w/2,y,ZW+.1,.16,h,d+.1),box(c,x+w/2,y,ZW+.1,.16,h,d+.1)];
const windowAt=(x,y,w,h)=>[[...frame3(x,y,w,h,'#ffffff',.2),box('#ffffff',x,y,ZW+.12,.1,h,.14),box('#ffffff',x,y+h*.12,ZW+.12,w,.1,.14),box('#e8dcc4',x,y-h/2-.12,ZW+.3,w+.6,.14,.6)],[box('#a9e0fb',x,y,ZW+.05,w,h,.06),...[[-.25,.1,.5],[-.05,.16,.62],[.17,.09,.45]].map(([a,b,r])=>part(ball,'#ffffff',[x+a*w,y+b*h,ZW+.09],[0,0,0],[r,r*.6,.02]))]];
const shelfAt=(x,y,w,rows,s)=>{const o=[box('#a86f3c',x,y+rows*.62,ZW+.08,w,rows*1.24,.1)];for(let r=0;r<=rows;r++)o.push(box('#c48a50',x,y+r*1.24,ZW+.45,w+.12,.1,.8));for(const k of[-1,1])o.push(box('#c48a50',x+k*w/2,y+rows*.62,ZW+.45,.12,rows*1.24+.1,.8));let n=s;for(let r=0;r<rows;r++){let q=x-w/2+.12;while(q<x+w/2-.3){const a=.13+noise(n*3.3)*.14,h=.72+noise(n*7.1)*.32;if(noise(n*2.9)>.1)o.push(box(['#e24b4b','#2f7fd6','#ffc62e','#2fa66a','#8a56c8','#ef7d32','#f4ead2'][n%7],q+a/2,y+r*1.24+.05+h/2,ZW+.45,a*.92,h,.6,0,noise(n*1.7)>.92?.13:0));q+=a;n++}}return o};
const text=(x,s,X,YY,size,c,a='center')=>{x.fillStyle=c;x.font=size+'px '+FONT;x.textAlign=a;x.textBaseline='middle';x.fillText(s,X*U,Y(YY))};
// the classroom: a board, windows, the alphabet
{const w1=windowAt(12.6,3.1,2.8,3.2),w2=windowAt(16.4,3.1,2.8,3.2),L='ABCDEFGHIJKLMNOPQRS';room('#ffe7b0',(x,w,h)=>{wallBase('#ffe7b0','#f2b56a','#ffffff')(x,w,h);
   x.fillStyle='#2e6b52';x.fillRect(1.2*U,Y(4.4),8.6*U,3.3*U);x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++)x.fillRect((1.4+noise(i)*7)*U,Y(4.2-noise(i+3)*2.8),(.6+noise(i+5))*U,26);text(x,'THE FLOOR IS LAVA!',5.5,3.3,78,'#ffffff');text(x,'7 + 5 = 12',3.2,2.05,46,'#ffe58a');text(x,'homework: none',7.3,2.05,44,'#a8f0ff');
   for(let i=0;i<19;i++){const X=1.1+i*1.32;x.fillStyle=PAL[i%6];x.fillRect((X-.42)*U,Y(6.35),.84*U,.95*U);text(x,L[i],X,5.86,44,'#ffffff')}
   const poster=(X,c,f)=>{x.fillStyle='#fff';x.fillRect((X-1.1)*U,Y(4.3),2.2*U,2.9*U);x.fillStyle=c;x.fillRect((X-1)*U,Y(4.2),2*U,2.7*U);f(X)};
   poster(20.2,'#2f8bff',X=>{x.fillStyle='#ffd84a';x.beginPath();x.arc(X*U,Y(3.1),34,0,TAU);x.fill();x.strokeStyle='#fff';x.lineWidth=5;for(const r of[56,80])x.beginPath(),x.ellipse(X*U,Y(3.1),r*.95,r*.55,.3,0,TAU),x.stroke();x.fillStyle='#ff7f3f';x.beginPath();x.arc(X*U+50,Y(3.1)-14,11,0,TAU);x.fill();text(x,'SPACE',X,1.9,34,'#fff')});
   poster(23.4,'#23b26d',X=>{x.fillStyle='#ffffff';for(const s of[-1,1]){x.beginPath();x.moveTo(X*U,Y(2.7));x.lineTo(X*U+s*52,Y(3.05));x.lineTo(X*U+s*52,Y(3.75));x.lineTo(X*U,Y(3.4));x.fill()}text(x,'READ',X,2,40,'#fff')})},
  [frame3(5.5,2.75,8.6,3.3,'#b87842'),box('#c98a4c',5.5,1,ZW+.3,8.4,.1,.4),box('#ffffff',3,1.1,ZW+.3,.4,.08,.08),box('#ffc62e',4,1.1,ZW+.3,.3,.08,.08),box('#4a5d8a',7.6,1.13,ZW+.3,.5,.14,.2),w1[0],w2[0]],[w1[1],w2[1]])}
// the music room
{const note=(x,X,YY,s,c)=>{x.fillStyle=c;x.strokeStyle=c;x.lineWidth=7*s;x.beginPath();x.ellipse(X*U,Y(YY),17*s,12*s,-.4,0,TAU);x.fill();x.beginPath();x.moveTo(X*U+14*s,Y(YY)-4*s);x.lineTo(X*U+14*s,Y(YY)-70*s);x.lineTo(X*U+42*s,Y(YY)-52*s);x.stroke()};
 const guitar=(X,YY,c)=>[part(ball,c,[X,YY-.6,ZW+.35],[0,0,0],[.62,.55,.14]),part(ball,c,[X,YY+.05,ZW+.35],[0,0,0],[.46,.42,.14]),part(rod(.18,.18,.06,20),INK,[X,YY-.2,ZW+.5],[PI/2,0,0]),box(INK,X,YY+1.05,ZW+.42,.17,1.7,.1),box('#c98a4c',X,YY+2,ZW+.42,.3,.4,.1),box(INK,X,YY-.75,ZW+.5,.5,.1,.05),...[-.05,0,.05].map(k=>box('#f4f4f4',X+k,YY+.55,ZW+.5,.012,2.5,.012))],drum=(X,YY,r,c)=>[part(rod(r,r,.5,26),c,[X,YY,ZW+.4],[PI/2,0,0]),part(rod(r*.93,r*.93,.06,26),'#fff8e8',[X,YY,ZW+.66],[PI/2,0,0]),part(ring(r,.06),'#ffc62e',[X,YY,ZW+.62])];
 room('#d9c4ff',(x,w,h)=>{wallBase('#d9c4ff','#9a78dc','#ffffff')(x,w,h);x.strokeStyle='#ffffff';x.lineWidth=6;for(let i=0;i<5;i++){x.beginPath();for(let X=0;X<=w;X+=16){const y=Y(5.9-i*.26)+Math.sin(X/w*TAU*2)*22;X?x.lineTo(X,y):x.moveTo(X,y)}x.stroke()}for(let i=0;i<13;i++)note(x,1.2+i*2,5.1+noise(i)*.9+Math.sin((1.2+i*2)/26*TAU*2)*-.34,1,['#6b3fc0','#ff5a8a','#2f7fd6'][i%3]);
   x.fillStyle='#fff';x.fillRect(8.5*U,Y(3.9),4.8*U,1.9*U);text(x,'BAND PRACTICE',10.9,3.3,56,'#4a2f8a');text(x,'today: hot jazz',10.9,2.45,36,'#e2703a')},
  [guitar(2,2,'#e2703a'),guitar(4.2,2,'#2f8bff'),guitar(6.4,2,'#e24b6a'),drum(14.9,2.2,.75,'#e24b4b'),drum(16.8,2.5,.6,'#2fa66a'),drum(18.3,2.2,.5,'#2f7fd6'),shelfAt(22.4,.8,4.2,2,5),...[0,1,2].map(i=>part(rod(.1,.55,.7,20),'#ffc62e',[20.4+i*2,4.05,ZW+.5],[0,0,PI/2]))])}
// the library
{const w=windowAt(13.2,3.4,3.4,3.4);room('#bfe5c4',(x,q,h)=>{wallBase('#bfe5c4','#6aa878','#ffffff')(x,q,h);text(x,'SHHH...',13.2,5.75,58,'#2f6b48');text(x,'LAVA',22.9,5.75,58,'#c8502a')},[shelfAt(3,-.4,5.2,4,3),shelfAt(8.7,-.4,4.4,4,31),shelfAt(18.4,-.4,5,4,57),shelfAt(23.9,-.4,3.4,4,83),w[0]],[w[1]])}
// the gym
{const hoop=X=>[part(slab(2.8,1.9,.14,.1,.04),'#ffffff',[X,4.6,ZW+.7]),box('#e2504a',X,4.2,ZW+.8,1.1,.08,.03),box('#e2504a',X,5,ZW+.8,1.1,.08,.03),box('#e2504a',X-.55,4.6,ZW+.8,.08,.86,.03),box('#e2504a',X+.55,4.6,ZW+.8,.08,.86,.03),part(ring(.5,.05,24),'#ff6a2f',[X,3.95,ZW+1.35],[PI/2,0,0]),...Array.from({length:10},(_,i)=>{const a=i/10*TAU,b=a+.5;return[bar('#ffffff',[X+Math.cos(a)*.48,3.93,ZW+1.35+Math.sin(a)*.48],[X+Math.cos(b)*.3,3.1,ZW+1.35+Math.sin(b)*.3],.02,4)]}),bar('#4d5674',[X,4.6,ZW],[X,4.6,ZW+.65],.09)],bars=X=>[-1.2,0,1.2].flatMap(i=>box('#b87838',X+i,2.4,ZW+.2,.14,5.6,.35)).concat(Array.from({length:11},(_,i)=>bar('#e8b870',[X-1.25,.1+i*.46,ZW+.35],[X+1.25,.1+i*.46,ZW+.35],.06)));
 room('#b5dcff',(x,w,h)=>{wallBase('#b5dcff','#3f7fd6','#ffc62e')(x,w,h);for(let r=0;r<26;r++)for(let i=-1;i<26;i++){x.strokeStyle='rgba(60,100,160,.10)';x.lineWidth=2;x.strokeRect(i*64+(r%2?32:0),r*32,64,32)}wallBase('rgba(0,0,0,0)','#3f7fd6','#ffc62e')(x,w,h);text(x,'GO ORCUTT!',12.9,5.7,84,'#2f5fae');x.fillStyle='#27304a';x.fillRect(15.6*U,Y(4.7),4.2*U,2*U);text(x,'HOME 12',16.7,4.05,34,'#ffc62e');text(x,'LAVA 9',18.7,4.05,34,'#ff7a4a')},[hoop(5),bars(10.6),hoop(23),frame3(17.7,3.7,4.2,2,'#ffffff')])}
// the frame of a door between two rooms
const gates=[0,1,2].map(()=>mesh([box('#fff6e2',0,2.6,ZW+.8,.5,10.8,1.9),box('#ffc62e',0,3.9,ZW+1.78,.54,.12,.06),box('#ffc62e',0,-.2,ZW+1.78,.54,.12,.06)],solid,false));

/* ---------- the furniture: every piece is made when it comes near ---------- */
const DEEP=1.7,legs=(w,c,h=2.6,t=.14)=>[-1,1].flatMap(a=>[-1,1].map(b=>box(c,a*(w/2-t),-h/2-.1,b*(DEEP/2-t),t,h,t)));
const MAKE=[
  [(w,k)=>[part(slab(w,.2,DEEP,.06,.04),'#e0a25c',[0,-.1,0]),legs(w,'#7d8aa0'),box('#c98a4c',0,-.42,0,w-.3,.44,DEEP-.3),box(PAL[k%6],w*.1,-.42,DEEP/2-.13,w*.35,.2,.04)],                       // a desk
   (w,k)=>{const o=[];for(let i=0;i<5;i++)o.push(box(PAL[(i+k)%6],(noise(k+i)-.5)*.0,-.27-i*.54,(noise(k+i+3)-.5)*.12,w-(i?noise(k+i)*.12:0),.5,DEEP-.1),box('#fff4dc',.04,-.27-i*.54,.03,w-.08,.36,DEEP-.02));return o},     // a pile of books
   (w,k)=>[part(slab(w,.24,DEEP,.06,.04),'#c98a4c',[0,-.12,0]),box('#a96c3e',0,-1.5,0,w-.14,2.6,DEEP-.2),...[0,1,2].map(i=>[part(slab(w-.36,.62,.08,.05,.02),'#d9a066',[0,-.62-i*.74,DEEP/2-.1]),part(ball,'#ffc62e',[0,-.62-i*.74,DEEP/2-.02],[0,0,0],[.07,.07,.07])])]],   // a chest of drawers
  [(w,k)=>[part(slab(w,.22,DEEP,.05,.04),'#2a2d3e',[0,-.11,0]),box('#3a3f58',0,-1.4,-.2,w-.1,2.5,DEEP-.5),box('#2a2d3e',0,-1.12,.55,w-.04,.16,.62),box('#fffdf4',0,-1.02,.6,w-.2,.06,.5),...Array.from({length:Math.floor((w-.2)/.17)},(_,i)=>i%7===2||i%7===6?[]:box('#22242e',-w/2+.2+i*.17,-.97,.48,.07,.06,.28))],     // a piano
   (w,k)=>[part(rod(w/2,w/2,1.5,30),PAL[k%6],[0,-.8,0]),part(rod(w/2+.02,w/2+.02,.12,30),'#fff8e8',[0,-.06,0]),part(ring(w/2,.06,36),'#ffc62e',[0,-.2,0],[PI/2,0,0]),part(ring(w/2,.06,36),'#ffc62e',[0,-1.4,0],[PI/2,0,0]),...Array.from({length:8},(_,i)=>{const a=i/8*TAU;return bar('#e8edf5',[Math.cos(a)*w/2,-.2,Math.sin(a)*w/2],[Math.cos(a)*w/2,-1.4,Math.sin(a)*w/2],.03)}),part(rod(w*.3,w*.36,1.3,20),'#7d8aa0',[0,-2.2,0])],            // a drum
   (w,k)=>[part(slab(w,2.7,DEEP-.1,.1,.05),'#33384e',[0,-1.35,0]),...[-.7,-1.85].map((y,i)=>[part(rod(1,1,.06,28),'#20232f',[0,y,DEEP/2-.05],[PI/2,0,0],[Math.min(.5,w*.36),1,.5]),part(ball,'#8f98a8',[0,y,DEEP/2-.03],[0,0,0],[Math.min(.2,w*.14),.2,.08])]),box(PAL[k%6],0,-.06,0,w-.02,.12,DEEP-.08)]],                                        // a loudspeaker
  [(w,k)=>[box('#a96c3e',0,-1.4,-.55,w-.1,2.7,.1),...[0,1,2].map(i=>part(slab(w,.16,DEEP-.1,.04,.03),'#c98a4c',[0,-.08-i*1.0,0])),...[-1,1].map(s=>box('#b87842',s*(w/2-.06),-1.4,0,.12,2.7,DEEP-.14)),...[0,1].flatMap(r=>{const o=[];let q=-w/2+.16,n=k+r*13;while(q<w/2-.28){const a=.13+noise(n*3.3)*.12,h=.55+noise(n*7.1)*.24;o.push(box(PAL[n%6],q+a/2,-1.0-r+h/2+.0,.25,a*.9,h,.9));q+=a;n++}return o})],                               // a bookshelf
   (w,k)=>{const o=[];for(let i=0;i<5;i++)o.push(box(PAL[(i*5+k)%6],0,-.27-i*.54,0,w-(i?noise(k+i)*.12:0),.5,DEEP-.1),box('#fff4dc',.04,-.27-i*.54,.03,w-.08,.36,DEEP-.02));return o},
   (w,k)=>[part(slab(w,.2,DEEP,.08,.04),'#8a5632',[0,-.1,0]),legs(w,'#6b4022',2.6,.18),box('#2f9a6a',0,-.3,0,w-.3,.2,DEEP-.24)]],                             // a reading table
  [(w,k)=>[0,1,2,3].map(i=>part(slab(w-(i?.0:.1),.66,DEEP-.04,.07,.04),i?i%2?'#e0a25c':'#d2914b':'#3f7fd6',[0,-.33-i*.68,0])).concat([1,2,3].map(i=>part(slab(w*.35,.16,.06,.06,.02),INK,[0,-.33-i*.68,DEEP/2]))),                 // a vaulting box
   (w,k)=>[0,1,2,3,4,5].map(i=>part(slab(w-noise(k+i)*.06,.44,DEEP-.06,.1,.05),['#2f8bff','#ff5a4d','#ffc62e'][(i+k)%3],[0,-.22-i*.45,0])),                          // gym mats
   (w,k)=>[part(slab(w,.2,DEEP,.06,.04),'#b87842',[0,-.1,0]),box('#7d8aa0',0,-1.5,0,w-.24,.1,.1),...[-1,1].map(s=>[box('#7d8aa0',s*(w/2-.2),-1.3,0,.12,2.4,DEEP-.3)]),part(ball,'#f07a22',[0,-.75,.25],[0,0,0],[.3,.3,.3]),box('#8a5632',0,-1.1,0,w-.3,.1,DEEP-.4)]]];     // a bench with a ball
const exitG=()=>[box('#fff6e2',.35,-1.35,0,3.4,2.7,DEEP+.6),box('#e8dcc4',.35,-.02,0,3.42,.06,DEEP+.62),...[-1,1].map(s=>box('#c8443f',1.1+s*.85,1.55,-.5,.2,3.1,.3)),box('#c8443f',1.1,3.15,-.5,1.9,.22,.3)],exitS=[box('#fffbe0',1.1,1.5,-.56,1.6,3,.05),part(slab(1.5,.5,.12,.08,.03),'#23b26d',[1.1,3.6,-.4])];
const exitSign=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.42),new THREE.MeshBasicMaterial({transparent:true,map:texture(canvas(256,84,(x,w,h)=>{x.fillStyle='#fff';x.font='66px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('EXIT',w/2,h/2+4)}))}));
const views=new Map();
function piece(p){const g=new THREE.Group(),r=Math.min(3,Math.floor(p.i/PER));if(p.door){g.add(mesh(exitG(),solid,true,null),mesh(exitS,glow,false,null));const s=exitSign.clone();s.position.set(1.1,3.6,-.32);g.add(s)}else{const l=MAKE[r];g.add(mesh(l[p.kind%l.length](p.w,p.kind),solid,true,null));
    if(p.amp)g.add(mesh([-1,1].flatMap(s=>[-1,1].map(z=>part(ball,'#2a2d38',[s*(p.w/2-.2),-2.66,z*.6],[0,0,0],[.16,.16,.16]))).concat([box('#ffc62e',0,-2.5,0,p.w,.12,DEEP)]),shiny,true,null));
    const m=new THREE.Mesh(new THREE.BoxGeometry(zoneAt(p.i-1),.024,DEEP*.62),new THREE.MeshStandardMaterial({color:'#ff2f3d',roughness:.5,emissive:'#c00010',emissiveIntensity:.35}));m.position.y=.008;m.receiveShadow=true;m.visible=p.i>0;g.add(m);g.mark=m}
  scene.add(g);return{g}}
function drop(v){scene.remove(v.g);v.g.traverse(o=>{if(o.isMesh&&o.geometry!==exitSign.geometry)o.geometry.dispose()})}

/* ---------- the ruler, the star, the ball ---------- */
const rulerT=texture(canvas(1024,128,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);for(let i=0;i<10;i++){x.strokeStyle='rgba(190,130,20,.22)';x.lineWidth=2;const q=noise(i)*h;x.beginPath();x.moveTo(0,q);x.lineTo(w,q+noise(i+3)*8-4);x.stroke()}x.fillStyle='#3a2a18';for(let i=0;i<64;i++){const l=i%16===0?50:i%8===0?38:i%2===0?26:14;x.fillRect(i*16,0,3,l)}x.font='44px '+FONT;x.textAlign='center';for(let i=1;i<=4;i++)x.fillText(String(i),i*256-128,h-24)}),1);
const rulerG=new THREE.BoxGeometry(1,THIN,.62).translate(.5,THIN/2,0),rulerM=new THREE.MeshStandardMaterial({map:rulerT,roughness:.45}),ruler=new THREE.Mesh(rulerG,rulerM),hinge=new THREE.Group(),old=[];hinge.add(ruler);scene.add(hinge);ruler.castShadow=ruler.receiveShadow=true;const uv0=rulerG.attributes.uv.array.slice();
const stretch=(g,L)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.array[i*2]=uv0[i*2]*(i<8?.09:L)/4;u.needsUpdate=true};
const star=mesh(starG(.3,.1),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.55}));
const bball=mesh([part(ball,'#f07a22',[0,0,0],[0,0,0],[.33,.33,.33]),part(ring(.332,.013,30),'#3a1c10'),part(ring(.332,.013,30),'#3a1c10',[0,0,0],[0,PI/2,0]),part(ring(.332,.013,30),'#3a1c10',[0,0,0],[PI/2,0,0])],shiny);
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}),6,false);

/* ---------- the student's moves ---------- */
const push=(q,t,k)=>pose(q,{hip:[0,-.03-k*.02,-.01],hips:[3,0,0],chest:[-5-k*5,0,0],head:[-14-k*9,0,0],armL:{u:[.42,.45+k*.25,.6],f:[.1,.95,.35]},armR:{u:[-.42,.45+k*.25,.6],f:[-.1,.95,.35]},legL:{at:[.12,.068,.05],knee:[.2,0,1],out:10},legR:{at:[-.12,.068,-.06],knee:[-.2,0,1],out:12}});
const hot=(q,t)=>{const s=Math.sin(t*26);return pose(q,{hip:[0,0,0],hips:[-12,0,s*6],chest:[-22,s*8,0],head:[-6,0,0],armL:{u:[.7,-.35,-.5],f:[.1,-.6,-.75]},armR:{u:[-.7,-.35,-.5],f:[-.1,-.6,-.75]},legL:{at:[.12,.16+s*.07,.12],pitch:20},legR:{at:[-.12,.16-s*.07,.12],pitch:20}})};
let yaw=.9,flip=0,turn=0,camX=0,camV=0,camZ=0,joy=0,dip=0,shake=0,fallT=0,bounceT=0,hitT=9,room0=0,mark=0;
function fresh(G){for(const v of views.values())drop(v);views.clear();for(const o of old.splice(0))scene.remove(o.h);yaw=.9;turn=flip=joy=dip=shake=mark=0;camX=null;hitT=9;smoke.length=0;if(me){me.move='';me.ph=0}}
function drawStudent(G,dt,t){const p=me,m=G.me,mode=title?'title':G.mode;joy=Math.max(0,joy-dt);dip=Math.max(0,dip-dt*4.5);
  const want=mode==='title'?.35:G.won?.2:mode==='stand'?(joy>0?.7:1.15):PI/2;yaw+=(want-yaw)*(1-Math.exp(-dt*10));turn=clamp(turn+(m.under?dt:-dt)/.17);flip=ease(turn);
  // on top of the ruler the shoes stand a ruler's thickness higher than on the furniture
  const e=G.edge(),q=G.plats[G.n+1],up=G.mode==='walk'?THIN*ease((m.x-e+.12)/.2)*(1-ease((m.x-Math.min(G.tip,1e9)+.08)/.16)):0,off=mode==='fall'?0:up;
  p.at.position.set(m.x,m.y+off-flip*(off+.02),Math.sin(flip*PI)*.5);p.at.rotation.set(flip*PI+(mode==='bounce'?0:0),yaw,mode==='fall'?-Math.min(1.1,G.T*2.4)*(1-flip):0,'XYZ');
  if(mode==='title')act(p,'idle',.25,dt,q=>breathe(q,t));
  else if(G.won)act(p,'joy',.16,dt,q=>hooray(q,t));
  else if(mode==='grow')act(p,'grow',.12,dt,q=>push(q,t,clamp(G.len/5)));
  else if(mode==='drop')act(p,'kick',.07,dt,q=>K.kick(q,clamp(1+G.T*4.6,0,3)));
  else if(mode==='walk'){const v=m.v/SIZE;p.ph=(p.ph+K.gait(Math.max(v,.05)).f*dt)%1;act(p,'run',.1,dt,q=>K.run(q,{v,ph:p.ph,t,turn:0,push:0}))}
  else if(mode==='fall')act(p,'fall',.22,dt,q=>falling(q,G.T));
  else if(mode==='bounce'){act(p,'hot',.1,dt,q=>hot(q,t));if(Math.random()<dt*34)puff(m.x+J(.2),m.y+.5,-.1+J(.2),.08+Math.random()*.1,.8)}
  else act(p,joy>0?'joy':'idle',.16,dt,q=>{joy>0?hooray(q,t):breathe(q,t);if(dip>0)K.blend(q,K.land(p.A),Math.sin(dip*PI*.5)*.8)})}

/* ---------- one moment ---------- */
function draw(G,dt,t){const m=G.me,n=G.n,e=G.edge();
  // the picture is as wide as the longest gap needs
  const asp=camera.aspect,wide=asp<1?8.6:Math.max(13,9.6*asp*.86),T=Math.tan(16*PI/180),d=title?(asp<1?9.5:8):Math.max(wide/2/T/asp,9.4/2/T),half=d*T*asp;
  const q=G.plats[n+1],aim=title?m.x:G.mode==='walk'?m.x+half*.36:mix(G.plats[n].x+half*.72,m.x+half*.5,.5),cy=title?.7:clamp(d*T-3.1,1.4,3.6)-(asp<1?.6:0);
  if(camX===null||title){camX=aim;camZ=cy}camX+=(aim-camX)*(1-Math.exp(-dt*(G.mode==='walk'?6:4)));camZ+=(cy-camZ)*(1-Math.exp(-dt*5));shake=Math.max(0,shake-dt*2);const s=CALM?0:shake*.2;
  P3.set(camX+J(s),camZ+J(s),0);camera.position.set(P3.x+(title?.6:-d*.10),P3.y+d*(title?.06:.16),d);camera.lookAt(P3);
  // furniture near the camera
  for(const p of G.plats){const far=p.x>camX+half+7||p.x+p.w<camX-half-4;let v=views.get(p);if(far&&p.i!==n){if(v){drop(v);views.delete(p)}continue}if(!v)views.set(p,v=piece(p));v.g.position.set(p.x+p.w/2,0,0);const k=v.g.mark;if(k){const on=mark>0&&p.i===n+(G.mode==='walk'||G.mode==='drop'?1:0);k.scale.set(on?1+mark:1,on?1+mark*4:1,1);k.visible=p.i>n||on||p.i===n&&n>0}}
  for(const[p,v]of views)if(!G.plats.includes(p)){drop(v);views.delete(p)}mark=Math.max(0,mark-dt*2.2);
  // the ruler stands up, falls over with a small bounce, and tips into the lava when it was too short
  const L=G.len,show=L>0&&G.phase==='run'&&G.mode!=='stand';hinge.visible=show;if(show){ruler.scale.x=L;stretch(rulerG,L);hinge.position.set(e-.02,.012,0);let a=PI/2;if(G.mode==='drop'){const k=G.T/.42;a=k<.72?PI/2*(1-(k/.72)**2):Math.abs(Math.sin((k-.72)/.28*PI))*.07}else if(G.mode!=='grow')a=0;if(!G.hit&&G.mode!=='grow'&&G.mode!=='drop'){if(G.tip<q.x)a=G.mode==='walk'?-ease((m.x-e)/Math.max(.4,L))*.12:-Math.min(1.7,.12+(G.mode==='fall'?G.T:1.4)**2*5)}hinge.rotation.z=a+(G.mode==='grow'?Math.sin(t*38)*.006*L*.3:0);ruler.position.y=0}
  for(let i=old.length;i--;)if(old[i].x<camX-half-9){scene.remove(old[i].h);old[i].r.geometry.dispose();old.splice(i,1)}
  const S=G.star,B=G.ball;star.visible=!!S&&!S.got;if(star.visible){star.position.set(S.x,-.72+Math.sin(t*3)*.06,0);star.rotation.y=t*2.2;halo.put(S.x,-.72,-.2,0,0,0,1.7,1.7,1,WHITE)}
  bball.visible=!!B&&!B.gone;if(bball.visible){const u=B.x<q.x?THIN:0;bball.position.set(B.x,.33+u+(B.x<e?-Math.max(0,0):0),0);bball.rotation.z=-(B.x-q.x)/.33}
  drawStudent(G,dt,t);
  // walls of the rooms, each up to its own door
  for(let r=0;r<4;r++){const a=r?gateX(G,r):-60,b=r<3?gateX(G,r+1):1e5,R0=rooms[r],on=a!==null&&a<camX+half+12&&(b===null||b>camX-half-12);R0.planes[0].constant=-(a??0);R0.planes[1].constant=b??1e5;const base=r?a:6.5,c=Math.floor((camX-base)/W)-1;R0.tiles.forEach((g,i)=>{g.visible=on;const x=base+(c+i)*W;g.position.x=x;if(x>camX+half+9||x+W<camX-half-9)g.visible=false})}
  gates.forEach((g,i)=>{const x=gateX(G,i+1);g.visible=x!==null;if(g.visible)g.position.x=x});
  // lava, lumps and smoke
  lavaM.uniforms.t.value=t;hitT+=dt;lavaM.uniforms.hit.value.y=hitT;lava.position.x=camX;for(let i=0;i<22;i++){const cell=Math.floor(camX/2.2)-11+i,k=(t*.38+noise(cell))%1,z=(noise(cell+.3)-.5)*7+1.4,r=.12+noise(cell+.6)*.3;if(k<.6)lump.put(cell*2.2+noise(cell+9)*2,LAVA-r+Math.sin(k/.6*PI)*r*1.25,z,0,0,0,r,r*(1-k*.3),r)}
  for(let i=smoke.length;i--;){const s=smoke[i];s.t+=dt;if(s.t>.9){smoke.splice(i,1);continue}s.y+=s.vy*dt;const k=s.t/.9;smokeM.put(s.x,s.y,s.z,0,0,0,s.s*(1+k*1.6)*(1-k*k))}
  sky.visible=false;hemi.intensity=1.75;sun.intensity=2.1;sun.target.position.set(Math.round(camX*2)/2,0,-1);sun.position.set(sun.target.position.x-5,13,9)}
const gateX=(G,r)=>{const p=G.plats[r*PER];return p?p.home-.7:G.plats.length>r*PER?null:null};

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:108+Math.min(G.n,80)*.45,key:[-2,3,0,5][G.room],lead:[0,3,7,10,7,3,5,3,0,3,7,12,10,7,5,3],bass:[0,5,-2,3],shift:5,seed:17});
function happened(e,G){const m=G.me;switch(e.k){
  case'grow':break;
  case'kick':tone(200,90,.1,.2);hiss(900,400,.08,.1);break;
  case'fell':tone(260,120,.12,.2,'triangle');hiss(1400,500,.09,.18,1.5);if(!e.hit)tone(180,120,.4,.1,'triangle',.12);break;
  case'perfect':{const n=Math.min(e.streak-1,8),f=523*2**([0,2,4,5,7,9,11,12,14][n]/12);tone(260,120,.1,.16,'triangle');tone(f,f,.3,.16,'triangle',.03);tone(f*1.5,f*1.5,.26,.08,'triangle',.09);mark=1;say(e.streak>1?'Perfect x'+e.streak:'Perfect!','+'+e.p);for(let i=0;i<10;i++)scrap(e.x+J(.6),.2,J(.8),CONFETTI[i%5],3.5,.15,.9);break}
  case'flip':hiss(e.under?1200:700,e.under?600:1600,.14,.14,1);tone(e.under?420:300,e.under?280:460,.12,.08,'triangle');break;
  case'star':chord([988,1319],.2,.12,.06);say('Star','+15');for(let i=0;i<10;i++)scrap(e.x+J(.4),-.7,J(.4),'#ffd84a',3,.13,.7);break;
  case'dodge':say('Dodged!','+10');tone(520,900,.16,.12,'triangle');break;
  case'across':{joy=G.perfect?.5:0;dip=.35;tone(330,440,.08,.07,'triangle');const g=new THREE.BoxGeometry(1,THIN,.62).translate(.5,THIN/2,0),r=new THREE.Mesh(g,rulerM),h=new THREE.Group();stretch(g,G.len||1);const a=G.plats[e.n-1];r.scale.x=G.tip-(a.x+a.w);stretch(g,r.scale.x);r.castShadow=r.receiveShadow=true;h.add(r);h.position.set(a.x+a.w-.02,.012,0);scene.add(h);old.push({h,r,x:a.x+a.w});break}
  case'hurt':shake=1;say({short:'Too short!',long:G.tip<G.plats[G.n+1].x?'Too short!':'Too long!',ball:'Bonk!',bonk:'Bonk!',slow:'The lava got you!'}[e.why],{ball:'Swing under the ruler to dodge',bonk:'Swing back up in time',slow:'Don\'t stand still for long'}[e.why]||'');tone(520,130,.45,.16,'triangle');if(e.why==='ball'||e.why==='bonk'){tone(150,70,.14,.3);hiss(600,250,.12,.2)}break;
  case'hurry':say('Hurry!','The lava is rising');chord([440,440],.12,.12,.16);break;
  case'splash':lavaM.uniforms.hit.value.x=e.x;hitT=0;hiss(300,2400,.6,.3,.6);tone(110,50,.3,.3);for(let i=0;i<26;i++)scrap(e.x+J(.6),LAVA+.2,J(.8),i%3?'#ff8a2a':'#ffd84a',4.5,.24,.9,0,0,3);for(let i=0;i<8;i++)puff(e.x+J(1),LAVA+.4,J(1),.24,1.8);break;
  case'home':dip=1;tone(140,70,.1,.2);break;
  case'room':say(ROOMS[e.m].n,e.heart?'+50, and a heart back':'+50');chord([523,659,784,1047],.3,.12,.1);burst(m.x,1.4,0,26,6);break;
  case'won':say('You made it out!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(m.x,1.6,0,60,7,.24);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'Out of the door':innerWidth<560?`${G.n%PER} of ${PER}`:`${ROOMS[G.room].n}, ${G.n%PER} of ${PER}`;
const hintOf=G=>{if(G.phase==='over')return'';const H=touchy()?'Hold':'Hold Space';if(!G.teach)return'';if(G.n<2&&(G.mode==='stand'||G.mode==='grow'))return G.mode==='grow'?'Let go when it reaches the red mark':H+' to grow the ruler';if(G.star&&G.n<9&&G.stars<2&&(G.mode==='stand'||G.mode==='walk'))return G.me.under?'Swing back up before the other side':(touchy()?'Tap':'Press Space')+' while you walk to swing under and get the star';if(G.ball&&G.n<18)return'A ball! Swing under the ruler to dodge it';return''};
const infoOf=G=>`${G.won?'Made it out, ':''}${G.n} crossing${G.n===1?'':'s'}, ${G.perfects} perfect, ${G.stars} star${G.stars===1?'':'s'}, reached ${ROOMS[G.room].n.toLowerCase()}`;
const overOf=G=>G.won?'You made it out!':'The floor was lava!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.rulerBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.rulerBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.RULER={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
