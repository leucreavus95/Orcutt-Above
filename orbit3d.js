/* The look, the sound and the controls of Planet Hop. What happens (running round, leaping, landing) is decided in orbit-rules.js; this draws it.
   x goes right, y goes up; the student runs around the planets at z 0. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260709';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260709';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260709';
import * as K from './rumble-pose.js?v=202612260709';
import {newGame,planetAt,moonAt,PLACES,PER,LAST,HALF,LEAP,BACK} from './orbit-rules.js?v=202612260709';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.orbitBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.orbitMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.orbitMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.35;Object.assign(sun.shadow.camera,{left:-10,right:10,top:13,bottom:-13,near:1,far:52});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU)),spots=(n,seed=0)=>N(n,i=>{const y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),a=i*2.39996+seed;return[Math.cos(a)*r,y,Math.sin(a)*r]}),dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

/* ---------- the skins of the planets: a color for every direction ---------- */
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),skin=f=>texture(canvas(768,384,(x,w,h)=>{const im=x.createImageData(w,h),d=im.data;for(let j=0;j<h;j++){const y=Math.cos((j+.5)/h*PI),r=Math.sqrt(1-y*y);for(let i=0;i<w;i++){const a=i/w*TAU,c=f([-Math.cos(a)*r,y,Math.sin(a)*r],a),k=(j*w+i)*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255}}x.putImageData(im,0,0)}));
const wave=p=>Math.sin(p[0]*3.1+p[1]*2.3+1)+Math.sin(p[1]*4.1-p[2]*3.3)+Math.sin(p[2]*4.7+p[0]*2.9+2),C=Object.fromEntries(Object.entries({sea:'#3aa0f0',land:'#5ccc58',white:'#ffffff',ink:'#2a2d48',orange:'#f28a34',line:'#4a2a1c',pink:'#ff8cc0',dough:'#e8b06a',green:'#3fb85a',dark:'#1f8a48',lime:'#d8f0a0',red:'#ff5a4d',yellow:'#ffd23a',blue:'#2f8bff',sand:'#ffe09a',water:'#35c8d8',foam:'#d8fbff',ice:'#a8dcff',snow:'#f6fbff',purple:'#8a4ae0',violet:'#6a34c4',gold:'#ffc62e',amber:'#ffdc78',gray:'#c4cadc'}).map(([k,v])=>[k,rgb(v)]));
const near=(l,p)=>{let a=-2,b=-2,k=0;for(let i=0;i<l.length;i++){const d=dot3(l[i],p);if(d>a){b=a;a=d;k=i}else if(d>b)b=d}return[a,b,k]},ico=spots(12,.4),spr=spots(90,1),stars=spots(26,2),MIXC=[C.red,C.yellow,C.blue,C.green,C.white,C.purple],DISCO=['#ff7ac0','#7ad8ff','#ffe07a','#b8a0ff','#ffffff','#8af0b8'].map(rgb);
const SKINS=[
  p=>{const v=wave(p);return p[1]>.88||p[1]<-.88?C.white:v>.35?C.land:C.sea},                                                                                         // the Earth, where it starts
  p=>Math.abs(p[0])<.035||Math.abs(p[1])<.035||Math.abs(Math.abs(p[0])-.62-.18*p[1]*p[1])<.03?C.line:C.orange,                                                           // a basketball
  p=>{const[a,b]=near(ico,p);return a>.93?C.ink:a-b<.016?C.gray:C.white},                                                                                               // a soccer ball
  p=>{const e=-.35+Math.sin(Math.atan2(p[2],p[0])*7)*.13;if(p[1]<e)return C.dough;const[a,,k]=near(spr,p);return a>.9966?MIXC[k%6]:C.pink},                               // a donut ball
  (p,a)=>{const v=Math.sin(a*9+Math.sin(p[1]*9)*.7);return v>.45?C.dark:v<-.86?C.lime:C.green},                                                                         // a watermelon
  (p,a)=>Math.abs(p[1])>.93?C.white:[C.red,C.white,C.yellow,C.white,C.blue,C.white][Math.floor(a/TAU*6)%6],                                                             // a beach ball
  p=>{const v=wave(p)+.25;return v>.35?C.sand:v>.12?C.foam:C.water},                                                                                                    // islands
  p=>{const v=wave([p[0]*1.5,p[1]*1.5,p[2]*1.5]);return p[1]>.45+v*.07?C.snow:Math.abs(v)<.07?C.snow:C.ice},                                                            // ice with snow on top
  (p,a)=>Math.sin(a*4+p[1]*5)>0?C.red:C.snow,                                                                                                                           // peppermint
  p=>{const[a,,k]=near(stars,p);return a>.989?C.yellow:wave(p)>.6?C.violet:C.purple},                                                                                    // night sky
  (p,a)=>{const r=Math.floor(Math.acos(p[1])/PI*15),n=Math.max(4,Math.round(Math.sin((r+.5)/15*PI)*30)),u=a/TAU*n,v=Math.acos(p[1])/PI*15;return u%1<.09||v%1<.09?C.violet:DISCO[Math.floor(noise(r*31+Math.floor(u))*6)]},   // a disco ball
  p=>wave(p)>.9?C.amber:C.gold];                                                                                                                                        // where the aliens wait
const globeG=new THREE.SphereGeometry(1,48,32),globes=SKINS.map((f,i)=>many(globeG,new THREE.MeshStandardMaterial({map:skin(f),roughness:[.6,.75,.6,.5,.4,.45,.7,.35,.3,.6,.25,.4][i]}),5)),skinOf=q=>q.i===0?0:q.last?11:1+q.place*2+q.kind;

/* ---------- what grows on them ---------- */
const DECO=[
  [bar('#8a5a34',[0,-.1,0],[0,.45,0],.06),part(ball,'#4fbf5a',[0,.68,0],[0,0,0],[.3,.34,.3]),part(ball,'#6cd46a',[.14,.52,.12],[0,0,0],[.17,.17,.17])],
  [bar('#ffffff',[0,-.1,0],[0,.55,0],.035),part(new THREE.CylinderGeometry(.26,.26,.1,24).rotateX(PI/2),'#ff5a8a',[0,.78,0]),part(ring(.16,.035,24),'#ffffff',[0,.78,.055]),part(ring(.16,.035,24),'#ffffff',[0,.78,-.055])],
  [bar('#a8703f',[0,-.1,0],[.08,.4,0],.05),bar('#a8703f',[.08,.38,0],[.2,.78,0],.042),N(6,(i,q)=>part(ball,i%2?'#3fbf5a':'#2fa84c',[.2+Math.cos(q)*.25,.78,Math.sin(q)*.25],[0,-q,-.45],[.3,.035,.09])),part(ball,'#7a4a28',[.2,.7,.09],[0,0,0],[.07,.07,.07])],
  [bar('#8a5a34',[0,-.1,0],[0,.2,0],.06),[0,1,2].flatMap(i=>[part(new THREE.ConeGeometry(.32-i*.08,.36,14),'#2f9a6a',[0,.32+i*.22,0]),part(new THREE.ConeGeometry(.22-i*.06,.2,14),'#ffffff',[0,.42+i*.22,0])])],
  [bar('#ffffff',[0,-.1,0],[0,.6,0],.014),part(ball,'#ff5fa8',[0,.84,0],[0,0,0],[.22,.27,.22]),box('#36c0ff',.3,.1,0,.3,.3,.3,.5),box('#ffd23a',.3,.1,0,.07,.31,.31,.5),box('#ffd23a',.3,.28,0,.16,.07,.07,.5)]].map(g=>many(join(g),solid,20));
const school=many(join([box('#ff8a4a',0,.24,0,.9,.6,.5),part(new THREE.ConeGeometry(.72,.34,4).rotateY(PI/4),'#a8402e',[0,.7,0],[0,0,0],[1,1,.62]),N(3,i=>box('#bfe8ff',-.28+i*.28,.32,.255,.17,.2,.02)),box('#5a3a2a',0,.05,.255,.17,.24,.02),bar('#ffffff',[.3,.7,0],[.3,1.15,0],.015),box('#2f8bff',.42,1.07,0,.24,.15,.02)]),solid,1);
const UP=V(0,1,0),QA=new THREE.Quaternion(),QB=new THREE.Quaternion(),ZZ=V(0,0,1),XX=V(1,0,0);
// something that stands on a planet: a is where on the rim, back how far behind the runner
function stand(o,q,c,a,back,s,ry=0){QA.setFromAxisAngle(ZZ,a-PI/2).multiply(QB.setFromAxisAngle(XX,-back)).multiply(QB.setFromAxisAngle(UP,ry));P3.set(0,1,0).applyQuaternion(QA).multiplyScalar(q.r-.02).add(S3.set(c.x,c.y,0));if(o.isObject3D){o.visible=true;o.position.copy(P3);o.quaternion.copy(QA);o.scale.setScalar(s);return}if(o.n>=o.m.instanceMatrix.count)return;o.m.setMatrixAt(o.n,M4.compose(P3,QA,S3.set(s,s,s)));o.m.setColorAt(o.n,WHITE);o.n++}

/* ---------- the five aliens ---------- */
const alien=(a,b,k)=>{const g=[part(ball,a,[0,.42,0],[0,0,0],[.33,k===1?.3:.38,.29]),part(ball,b,[0,.34,.15],[0,0,0],[.2,.22,.17]),part(ball,a,[.15,.07,.05],[0,0,0],[.12,.08,.16]),part(ball,a,[-.15,.07,.05],[0,0,0],[.12,.08,.16]),part(ball,a,[.36,.42,.05],[0,0,-.7],[.07,.15,.07]),part(ball,a,[-.36,.42,.05],[0,0,.7],[.07,.15,.07])];
  const eye=(x,y,r)=>[part(ball,'#ffffff',[x,y,.21],[0,0,0],[r,r*1.1,r*.8]),part(ball,'#20223a',[x*.93,y,.21+r*.62],[0,0,0],[r*.52,r*.6,r*.35]),part(ball,'#ffffff',[x*.93+r*.18,y+r*.22,.21+r*.93],[0,0,0],[r*.17,r*.17,r*.1])];g.push(...(k===0?eye(0,.55,.17):k===3?[...eye(-.17,.52,.1),...eye(0,.6,.11),...eye(.17,.52,.1)]:[...eye(-.12,.54,.12),...eye(.12,.54,.12)]));
  g.push(part(new THREE.TorusGeometry(.07,.016,8,14,PI),'#7a2440',[0,.4,.295],[0,0,PI]));if(k===4)g.push(part(rod(.17,.15,.08,20),GOLD,[0,.83,0]),N(5,(i,q)=>part(new THREE.ConeGeometry(.045,.13,8),GOLD,[Math.cos(q)*.13,.92,Math.sin(q)*.13])),part(ball,'#ff5a8a',[0,.83,.16],[0,0,0],[.035,.035,.025]));else for(const s of k===0?[0]:[-1,1])g.push(bar(a,[s*.1,.74,0],[s*.18,.98,0],.02),part(ball,b,[s*.18,1,0],[0,0,0],[.06,.06,.06]));return mesh(g,shiny)};
const ALIENS=[alien('#7ce04a','#d8ffb0',0),alien('#ff8a3a','#ffe0a8',1),alien('#36c8e8','#d0faff',2),alien('#b478ff','#ecdcff',3),alien('#ff6aa8','#ffe0ee',4)];

/* ---------- the sky and what flies in it ---------- */
const SKY=[['#2a1c6a','#101040','#3a2c8c'],['#5a1c6a','#24104a','#7a2c84'],['#0c4a78','#0a1c50','#1c6a94'],['#1c3a8c','#0c1648','#3a68b8'],['#4a1480','#16083c','#7a24a8']].map(l=>l.map(c=>new THREE.Color(c))),HAZE=['#5a4ae0','#e04aa8','#1ca8c0','#5a9af0','#d84ae0'].map(c=>new THREE.Color(c));skyM.uniforms.n.value=1;'abc'.split('').forEach((c,i)=>skyM.uniforms[c].value.copy(SKY[0][i]));
const additive=o=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,...o}),haze=many(new THREE.PlaneGeometry(1,1),additive({map:glowT}),16,false),rays=many(new THREE.PlaneGeometry(1,1),additive({map:glowT}),14,false),far=many(globeG,new THREE.MeshStandardMaterial({roughness:.9}),6,false,false),farRing=many(new THREE.RingGeometry(1.35,1.95,60),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9}),4,false,false),tiny=many(starG(.16,.03),new THREE.MeshBasicMaterial({color:'#fff4c0'}),40,false);
const rock=many(join([part(ball,'#8a8498',[0,0,0]),spots(11,3).map(d=>part(ball,'#6a6478',d.map(v=>v*.86),[0,0,0],[.2+.09*Math.abs(d[0]),.2+.09*Math.abs(d[0]),.2]))]),paint({roughness:.9,emissive:'#ff3a1a',emissiveIntensity:.22}),4),gemI=many(starG(.27,.12),new THREE.MeshStandardMaterial({color:GOLD,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),12,false),dots=many(ball,new THREE.MeshBasicMaterial(),10,false);
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshStandardMaterial({color:'#bfeaff',transparent:true,opacity:.26,roughness:.08,depthWrite:false,emissive:'#5ab8ff',emissiveIntensity:.35})),rimB=new THREE.Mesh(new THREE.RingGeometry(.95,1.0,48),new THREE.MeshBasicMaterial({color:'#e8faff',transparent:true,opacity:.85}));scene.add(bubble,rimB);

/* ---------- the poses ---------- */
const soar=(q,t,k)=>pose(q,{hips:[4,0,0],chest:[-4-k*4,0,0],head:[-14,0,0],armL:{u:[.62,.62,.3],f:[.35,.85,.35]},armR:{u:[-.42,-.8,.1],f:[-.3,-.6,.55]},legL:{at:[.1,.1,.02],pitch:45},legR:{at:[-.1,.24,-.06],knee:[-.2,0,1],pitch:45}}),
  tuck=(q,t)=>pose(q,{hip:[0,.02,0],hips:[18,0,0],chest:[30,0,0],head:[14,0,0],armL:{u:[.5,-.5,.7],f:[-.05,-.75,.55]},armR:{u:[-.5,-.5,.7],f:[.05,-.75,.55]},legL:{at:[.12,.36,.2],knee:[.2,.4,1],pitch:20},legR:{at:[-.12,.36,.2],knee:[-.2,.4,1],pitch:20}}),
  reach=(q,t)=>pose(q,{hip:[0,-.02,0],hips:[6,0,0],chest:[12,0,0],head:[14,0,0],armL:{u:[.85,-.1,.2],f:[.7,.2,.4]},armR:{u:[-.85,-.1,.2],f:[-.7,.2,.4]},legL:{at:[.15,.09,.08],knee:[.2,0,1],out:10},legR:{at:[-.15,.09,-.02],knee:[-.2,0,1],out:10}}),
  flail=(q,t)=>{const s=Math.sin(t*7),c=Math.cos(t*7);return pose(q,{hips:[8,0,s*4],chest:[2,s*6,0],head:[6,0,0],armL:{u:[.85,-.05+s*.22,.35],f:[.6,.35+s*.2,.6]},armR:{u:[-.85,-.05-s*.22,.35],f:[-.6,.35-s*.2,.6]},legL:{at:[.13,.17+s*.05,.1*c],knee:[.2,.2,1],pitch:28},legR:{at:[-.13,.17-s*.05,-.1*c],knee:[-.2,.2,1],pitch:28}})},
  drift=(q,t,sad)=>{const s=Math.sin(t*2.4)*.05;return pose(q,{hips:[10,0,0],chest:[sad?24:8,0,0],head:[sad?28:-4,Math.sin(t*2)*10,0],armL:sad?{u:[.35,-.85,.3],f:[.1,-.9,.35]}:{u:[.8,.2+s,.25],f:[.75,.5+s,.25]},armR:sad?{u:[-.35,-.85,.3],f:[-.1,-.9,.35]}:{u:[-.8,.2-s,.25],f:[-.75,.5-s,.25]},legL:{at:[.12,.2+s,.12],knee:[.2,.3,1],pitch:25},legR:{at:[-.12,.16-s,.04],knee:[-.2,.3,1],pitch:25}})};

let camX=null,camY=0,A=0,A0=0,A1=0,flyT=0,willHit=false,yaw=0,ext=0,shake=0,trail=[],joyT=0,squash=[],bub=0,overP=null,wonRun=false;
function fresh(G){camX=null;A=G.a;yaw=-G.dir*PI/2;ext=shake=joyT=bub=0;trail=[];squash=[];overP=null;if(me)me.move=''}
const turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a));
// where will this leap end? so that the feet come first
function plan(G){A0=A=G.a;flyT=0;willHit=false;let x=G.p.x,y=G.p.y;for(let i=1;i<55&&!willHit;i++){x+=G.v.x/60;y+=G.v.y/60;for(let k=G.at+1;k<Math.min(G.planets.length,G.at+4);k++){const c=planetAt(G.planets[k],G.t+i/60),r=G.planets[k].r+HALF;if(Math.hypot(x-c.x,y-c.y)<r){willHit=i/60;const d=turnTo(Math.atan2(y-c.y,x-c.x)-A0);A1=A0+(d*G.dir<0&&Math.abs(d)>2.9?d+TAU*G.dir:d);break}}}}

/* ---------- one moment ---------- */
const cA=new THREE.Color(),HOT=new THREE.Color('#ff3a2a'),LIT=new THREE.Color('#7dff8a'),FARC=['#ff9a6a','#7ad0c0','#ffd27a','#8ab0ff','#ff8ad0'].map(c=>new THREE.Color(c).lerp(new THREE.Color('#2a2270'),.62));
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,H=Math.max(10.8,8.6/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won;if(over)ext+=dt;joyT=Math.max(0,joyT-dt);shake=Math.max(0,shake-dt*3);const k=title?0:G.place,smooth=v=>dt?1-Math.exp(-dt*v):1;
  const here=G.planets[G.at],next=G.planets[G.at+1],hc=planetAt(here,G.t),nc=next?planetAt(next,G.t):{x:hc.x,y:hc.y+(won?1:0)};
  // the student
  let P=G.p,mode=title?'run':G.mode;if(over&&!won){overP??={x:P.x,y:P.y};P={x:overP.x,y:overP.y+Math.sin(ext*1.6)*.25};A+=turnTo(PI/2-A)*smooth(3);yaw+=(0-yaw)*smooth(5)}else if(won){const d=turnTo(PI/2-G.a),n=Math.abs(d)*(here.r+HALF)/3.6+.01,e=clamp(ext/n);wonRun=e<1;A=G.a+d*e;P={x:hc.x+Math.cos(A)*(here.r+HALF),y:hc.y+Math.sin(A)*(here.r+HALF)};yaw+=((wonRun?-Math.sign(d)*PI/2:0)-yaw)*smooth(9)}
  else if(mode==='run'){A=G.a;yaw+=(-G.dir*PI/2-yaw)*smooth(16)}else if(mode==='fly'){flyT+=dt;if(willHit)A=mix(A0,A1,ease(flyT/willHit*1.08-.04));else A+=dt*G.dir*4.2;yaw+=(-G.dir*PI/2*.8-yaw)*smooth(10)}
  else{const q=G.planets[G.to],a=PI/2+(G.to===G.at?1.9:1.4)*(G.dir<0?1:-1),e=clamp(G.T/BACK);A+=turnTo(a-A)*(e>.97?1:smooth(4+e*14));yaw+=((e>.75?-G.dir*PI/2:0)-yaw)*smooth(8)}
  const ux=Math.cos(A),uy=Math.sin(A);p.at.visible=true;p.at.position.set(P.x-ux*HALF,P.y-uy*HALF,0);p.at.rotation.set(0,0,A-PI/2);p.st.root.rotation.y=yaw;
  const hot=!over&&!title&&G.hot();
  if(over&&!won)act(p,'sad',.3,dt,q=>drift(q,t,true));else if(won&&!wonRun)act(p,'joy',.2,dt,q=>hooray(q,t));
  else if(mode==='run'||won){const v=(won?3.6*here.r/(here.r+HALF):G.speed())/SIZE;p.ph=(p.ph+K.gait(v).f*dt)%1;act(p,'run',.2,dt,q=>K.run(q,{v,ph:p.ph,t,turn:0,push:0}))}
  else if(mode==='fly'){if(!willHit)act(p,'lost',.35,dt,q=>flail(q,t));else{const e=flyT/willHit;if(e<.34)act(p,'soar',.24,dt,q=>soar(q,t,e));else if(e<.7)act(p,'tuck',.18,dt,q=>tuck(q,t));else act(p,'reach',.18,dt,q=>reach(q,t))}}
  else act(p,'drift',.22,dt,q=>drift(q,t,false));
  bub+=((mode==='back'||over&&!won?1:0)-bub)*smooth(12);bubble.visible=rimB.visible=bub>.03;if(bubble.visible){bubble.position.set(P.x,P.y,0);bubble.scale.setScalar(.98*bub);rimB.position.set(P.x,P.y,.3);rimB.scale.setScalar(.98*bub)}
  // the camera: the planet under the student and the next one
  let wx=(hc.x+nc.x)/2*(wide?1:.55),wy=(hc.y+nc.y)/2+(wide?.75:.9);const lx=W/2-1.5,ly=H/2-1.5;wx=clamp(wx,P.x-lx,P.x+lx);wy=clamp(wy,P.y-ly,P.y+ly);if(camX===null){camX=wx;camY=wy}camX+=(wx-camX)*smooth(3.6);camY+=(wy-camY)*smooth(3.6);const s=CALM?0:shake*.14;camera.position.set(camX+J(s),camY+J(s)+.6,d);camera.lookAt(camX,camY,0);
  const y0=camY-H/2-2.6,y1=camY+H/2+2.6;for(let i=0;i<3;i++)skyM.uniforms['abc'[i]].value.lerp(SKY[k][i],smooth(2));hemi.intensity=1.75;hemi.color.set('#e8ecff');hemi.groundColor.set('#8a7ac8');sun.color.set('#fff4e0');sun.intensity=2.4;sun.target.position.set(0,Math.round(camY),0);sun.position.set(-7,sun.target.position.y+11,15);
  for(let i=Math.floor((camY*.5-14)/6);i*6<camY*.5+14;i++){const n=noise(i+.7),m=noise(i+.2),Y=i*6+camY*.5;haze.put((n-.5)*W*1.4,Y+m*3,-16,0,0,m*3,16+n*9,11+m*5,1,cA.copy(HAZE[k]).multiplyScalar(.2+n*.12));if(((i%2)+2)%2===0){const sd=(i/2&1)?1:-1,R=1.1+n*1.3,c=FARC[((i/2|0)%5+5)%5],X=sd*(W*.42+1.2);far.put(X,Y,-11,.3,0,.2,R,R,R,c);if(m>.45)farRing.put(X,Y,-11,1.15,.3,.2,R,R,R,cA.copy(c).multiplyScalar(.8))}}
  for(let i=Math.floor((camY*.72-9)/1.1);i*1.1<camY*.72+9;i++){const n=noise(i*3+.1);tiny.put((noise(i*7+.3)-.5)*W*1.25,i*1.1+camY*.28,-5-n*3,0,0,n*6+t*.2,(.35+n*.6)*(1+Math.sin(t*3+i)*.25))}
  // the planets
  let count=0;for(const q of G.planets){if(q.y<y0||q.y>y1||q.gone)continue;if(count++>7)break;const c=planetAt(q,G.t),mine=q.i===G.at&&mode==='run'&&!title&&!over,hurry=mine&&G.fuse<2.2?1-G.fuse/2.2:0,sh=hurry*.05,sq=squash[q.i]=Math.max(0,(squash[q.i]||0)-dt*4),r=q.r*(1+Math.sin(sq*PI)*.05+hurry*.05*Math.abs(Math.sin(t*12)));const X=c.x+Math.sin(t*61)*sh,Y=c.y+Math.cos(t*53)*sh;
    cA.copy(WHITE);if(hurry)cA.lerp(HOT,.25+hurry*.45+.25*Math.sin(t*(12+hurry*10)));globes[skinOf(q)].put(X,Y,0,.35,q.turn,.25,r,r,r,cA);
    if(q.i===0)stand(school,q,c,2.35,.42,1.15);else{const D=DECO[q.place];for(let j=0;j<(q.last?2:3);j++)stand(D,q,c,q.turn+j*2.1+(q.last?.6:0),.36+noise(q.i+j)*.14,1.05+noise(q.i*3+j)*.4,j)}
    if(q.last&&q.i>G.at)rays.put(c.x,c.y,-2.2,0,0,0,q.r*5.6,q.r*5.6,1,cA.set('#b8801c'));else if(q.i===G.at+1&&!title&&!over)rays.put(c.x,c.y,-2.2,0,0,0,q.r*4.4+Math.sin(t*5)*.3,q.r*4.4+Math.sin(t*5)*.3,1,cA.set('#4a4aa8'));
    if(q.moon&&!q.hit&&q.i>G.at){const m=moonAt(q,G.t);rock.put(m.x,m.y,0,t,t*.7,0,.36);rays.put(m.x,m.y,-.5,0,0,0,1.5,1.5,1,cA.set('#a83018'))}}
  for(const s of G.gems)if(!s.got&&s.y>y0&&s.y<y1&&s.i>=G.at)gemI.put(s.x,s.y+Math.sin(t*3+s.x)*.05,0,0,0,Math.sin(t*2.4+s.x)*.7,1);
  // the first planets: dots show where a leap would go, green when it meets the next one
  if(!over&&!title&&mode==='run'&&G.at<8&&next){const dx=nc.x-G.p.x,dy=nc.y-G.p.y,f=Math.abs(dx*Math.sin(G.a)-dy*Math.cos(G.a)),ok=dx*Math.cos(G.a)+dy*Math.sin(G.a)>0&&f<next.r+HALF-.1;for(let i=0;i<5;i++){const r=1.05+i*.42+(t*1.4%1)*.42;dots.put(G.p.x+Math.cos(G.a)*r,G.p.y+Math.sin(G.a)*r,0,0,0,0,ok?.105:.07,undefined,undefined,ok?LIT:WHITE)}}
  // the aliens: waiting on their planet, then flying behind the student in small bubbles
  if(dt&&!over){trail.unshift([P.x+ux*.35,P.y+uy*.35]);if(trail.length>240)trail.length=240}
  ALIENS.forEach((o,i)=>{const q=G.planets[(i+1)*PER];o.visible=false;if(title)return;if(i>=G.saved){if(q&&q.y>y0&&q.y<y1){stand(o,q,planetAt(q,G.t),PI/2+Math.sin(t*2)*.03,.5,1.25+Math.abs(Math.sin(t*6))*.05)}return}
    if(won){stand(o,here,hc,PI/2+[-1.05,-.55,.55,1.05,0][i],i===4?.62:.3,1.1+Math.abs(Math.sin(t*7+i))*.08);return}
    const h=trail[Math.min(trail.length-1,(i+1)*17)]||[P.x,P.y];o.visible=true;o.quaternion.identity();o.rotation.set(0,Math.sin(t+i)*.4,Math.sin(t*2+i)*.2);o.scale.setScalar(.62);if(!o.at2)o.at2=[h[0],h[1]];o.at2[0]+=(h[0]-o.at2[0])*smooth(9);o.at2[1]+=(h[1]-o.at2[1])*smooth(9);o.position.set(o.at2[0],o.at2[1]-.2+Math.sin(t*3+i)*.08,-.75)});
  if(hot){rays.put(P.x,P.y,-.5,0,0,0,2.7+Math.sin(t*9)*.2,2.7,1,cA.set('#d0701c'));if(dt)for(let i=0;i<2;i++)scrap(P.x+J(.4),P.y+J(.4),J(.4),i?'#ffd23a':'#ff7a2e',.8,.18,.5)}else if(dt&&mode==='fly'&&!over)scrap(P.x-ux*.3,P.y-uy*.3,J(.3),'#cfe4ff',.6,.13,.5);
  if(won&&dt&&Math.random()<.2)burst(hc.x+J(7),hc.y+2+J(5),-1,8,4,.17)}

/* ---------- the music ---------- */
const TUNES=[{speed:108,key:0,lead:[0,4,7,11,12,7,4,2],bass:[0,-3,5,-5],shift:3,seed:3,voice:'sine'},{speed:114,key:3,lead:[7,9,12,9,7,4,2,4],bass:[0,5,-3,-5],shift:2,seed:9},{speed:116,key:-2,lead:[0,4,7,9,12,9,7,4],bass:[0,5,7,-5],shift:5,seed:14},{speed:120,key:2,lead:[12,7,4,7,11,7,4,2],bass:[0,-4,5,-5],shift:3,seed:22,voice:'sine'},{speed:130,key:0,lead:[12,12,7,9,12,16,12,7],bass:[0,-3,5,-5],shift:3,seed:29}],tuneOf=G=>TUNES[G.place];

/* ---------- what the rules say happened ---------- */
function happened(e,G){const X=G.p.x,Y=G.p.y;switch(e.k){
  case'leap':plan(G);tone(260,780,.2,.15,'sine');hiss(500,1800,.16,.14,.8);squash[G.at]=1;break;
  case'land':squash[e.i]=1;tone(130,70,.12,.26,'sine');if(e.ok){say(e.row>1?`Perfect x${e.row}!`:'Perfect!',e.row===3?'You are a comet!':'+'+e.n);chord([523+e.row*28,784+e.row*28,1047+e.row*28],.17,.12,.05);burst(X,Y,.4,10+Math.min(6,e.row)*3,4,.15)}else{say(e.far?'Super leap!':'Landed!','+'+e.n);chord([523,659],.15,.11,.06);for(let i=0;i<6;i++)scrap(X,Y,.3,'#ffffff',2.5,.13,.5)}break;
  case'star':chord([1175+e.n%6*60,1568+e.n%6*60],.1,.07,.04);for(let i=0;i<6;i++)scrap(e.x,e.y,0,'#ffd23a',2.6,.12,.45);break;
  case'saved':ALIENS[e.m].at2=null;say(PLACES[e.m].who+' is coming along!',e.heart?'+100, and a heart back':'+100',2.4);chord([523,659,784,1047],.28,.12,.09);[0,1,2].forEach(i=>tone(700+i*160,1100+i*160,.12,.1,'square',.4+i*.13));burst(X,Y+1,0,34,6,.2);break;
  case'moon':say('Bonk!','Watch out for the little moons');shake=1;tone(240,70,.25,.3,'triangle');hiss(900,250,.2,.3);for(let i=0;i<16;i++)scrap(e.x,e.y,0,i%2?'#8a8498':'#6a6478',4.5,.2,.7);break;
  case'burst':G.planets[e.i].gone=true;shake=1;say('Pop!','Leap before the planet glows red');hiss(700,120,.4,.4,.6);tone(180,50,.35,.3,'triangle');{const q=planetAt(G.planets[e.i],G.t);for(let i=0;i<30;i++)scrap(q.x+J(1.8),q.y+J(1.8),J(1),CONFETTI[i%5],6,.26)}break;
  case'miss':if(e.why==='space'){shake=.6;say('Lost in space!','Wait until the next planet is above your head');tone(620,140,.5,.2,'sine')}break;
  case'almost':say('Lost in space!','The first time is free');tone(620,220,.5,.18,'sine');break;
  case'won':say('Star party!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X,Y+1,0,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All five aliens':`${G.saved*PER+PER-G.at} to ${PLACES[Math.min(4,G.saved)].who}`;
const hintOf=G=>{if(G.phase==='over')return'';const P=touchy()?'Tap':'Press Space';if(G.hops<1)return P+' when the next planet is right above your head';if(!G.teach||G.at>3)return'';return'Meet the middle of the planet for more points'};
const infoOf=G=>`${G.hops} planet${G.hops===1?'':'s'}, ${G.perfect} perfect, ${G.saved} of 5 aliens`;
const overOf=G=>G.won?'You brought everyone home!':'What a trip!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.orbitBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.orbitBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.ORBIT={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
