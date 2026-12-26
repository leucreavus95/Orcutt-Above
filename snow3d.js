/* The look, the sound and the controls of Snow Flip. What happens (the ride, the jumps, the landings) is decided in snow-rules.js; this draws it.
   The student rides a snowboard to the right (x) down one long hill, seen from the side; saved penguins slide along behind. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612261150';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261150';
import {shadowShapes,lightStudent} from './student-light.js?v=202612261150';
import * as K from './rumble-pose.js?v=202612261150';
import {newGame,ZONES,LONG,LAST} from './snow-rules.js?v=202612261150';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.snowBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.snowMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.snowMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.55,MIDH=.78,SKYC=[['#cfe9fb','#eef8ff','#4fa8ec'],['#c4e4f2','#e4f6f8','#3f93d2'],['#c8ecff','#f0fbff','#58b8f0'],['#ffb070','#ffd9a0','#7a5ac8'],['#1c2f6a','#2c4a8a','#0a1238']].map(l=>l.map(c=>new THREE.Color(c))),SNOWC=['#ffffff','#f4fbff','#e4f6ff','#ffe9dc','#a8c0f0'].map(c=>new THREE.Color(c)),UNDER=['#a8d4f2','#9accea','#84ccf4','#e8a8a0','#4a68b8'].map(c=>new THREE.Color(c)),FARC=['#8fbce0','#7fb2d4','#8fd0f0','#b87ab0','#2a3f86'].map(c=>new THREE.Color(c));
Object.assign(sun.shadow.camera,{left:-13,right:13,top:10,bottom:-9,near:1,far:46});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU)),hold0=G=>[Math.min(4,Math.floor(G/LONG)),G],zoneMix=x=>{const z=clamp(x/LONG,0,4.999),i=Math.floor(z),u=clamp((z-i-.86)/.14);return[i,Math.min(4,i+1),ease(u)]},blendC=(l,x,out)=>{const[a,b,u]=zoneMix(x);return out.copy(l[a]).lerp(l[b],u)};

/* ---------- the snow: a strip along the hill, a new one every picture ---------- */
const NC=120,snowG=new THREE.BufferGeometry(),snowP=new Float32Array(NC*5*3),snowN=new Float32Array(NC*5*3),snowK=new Float32Array(NC*5*3),snowI=[];for(let i=0;i<NC-1;i++){const a=i*5,b=a+5;for(const[p,q]of[[0,1],[2,3],[3,4]])snowI.push(a+p,a+q,b+p,b+p,a+q,b+q)}
snowG.setIndex(snowI);snowG.setAttribute('position',new THREE.BufferAttribute(snowP,3).setUsage(THREE.DynamicDrawUsage));snowG.setAttribute('normal',new THREE.BufferAttribute(snowN,3).setUsage(THREE.DynamicDrawUsage));snowG.setAttribute('color',new THREE.BufferAttribute(snowK,3).setUsage(THREE.DynamicDrawUsage));
const snowO=new THREE.Mesh(snowG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));snowO.frustumCulled=false;snowO.receiveShadow=true;scene.add(snowO);
const brookAt=(G,x)=>G.brooks.find(q=>x>q.a&&x<q.b),ca=new THREE.Color(),cb=new THREE.Color(),cc=new THREE.Color(),WATER=new THREE.Color('#3aa8e0'),WATERD=new THREE.Color('#1f6fb0');
function drawSnow(G,x0){const s=Math.floor(x0*2)/2;for(let i=0;i<NC;i++){const x=s+i*.5,w=brookAt(G,x),y=G.h(x)-(w?.55:0),sl=w?0:(G.h(x+.5)-G.h(x-.5)),nl=1/Math.hypot(sl,1);blendC(SNOWC,x,ca);blendC(UNDER,x,cb);
    // back edge, front edge, then the cut side of the hill: snow, blue ice, deep
    const pts=[[y,-17],[y,1.7],[y,1.7],[y-.5,1.72],[y-15,1.72]];for(let j=0;j<5;j++){const k=(i*5+j)*3;snowP[k]=x;snowP[k+1]=pts[j][0];snowP[k+2]=pts[j][1];if(j<2){snowN[k]=-sl*nl;snowN[k+1]=nl;snowN[k+2]=0;(w?WATER:ca).toArray(snowK,k)}else{snowN[k]=0;snowN[k+1]=.35;snowN[k+2]=.94;if(j===2)(w?WATER:ca).toArray(snowK,k);else if(j===3)(w?WATERD:cc.copy(ca).lerp(cb,.45)).toArray(snowK,k);else cc.copy(cb).multiplyScalar(.72).toArray(snowK,k)}}}
  for(const k of['position','normal','color'])snowG.attributes[k].needsUpdate=true}

/* ---------- far away: mountains, the sun, the northern lights ---------- */
const ridge=(n,h,seed)=>{const l=[];for(let i=0;i<n;i++){const x=(i+.5)/n*60-30,H=h*(.55+noise(i+seed)*.7),w=60/n*.95;const s=new THREE.Shape();s.moveTo(x-w,-14);s.lineTo(x,H);s.lineTo(x+w,-14);l.push(part(new THREE.ShapeGeometry(s),'#ffffff',[0,0,-i%3*.1]));const c=new THREE.Shape(),e=.3,W=w*e*H/(H+14)*1.5;c.moveTo(x-W,H-(H+14)*W/w);c.lineTo(x,H);c.lineTo(x+W,H-(H+14)*W/w);c.lineTo(x+W*.45,H-(H+14)*W/w*.72);c.lineTo(x+W*.1,H-(H+14)*W/w*1.12);c.lineTo(x-W*.4,H-(H+14)*W/w*.74);l.push(part(new THREE.ShapeGeometry(c),'#ffffff',[0,0,.2]))}return l};
const caps=[],hills=[[-62,9,5,3,.93],[-46,5.5,7,31,.86],[-34,2.5,9,57,.76]].map(([z,h,n,seed,far],k)=>{const l=ridge(n,h,seed),a=join(l.filter((_,i)=>!(i%2))),b=join(l.filter((_,i)=>i%2)),ma=new THREE.MeshBasicMaterial(),mb=new THREE.MeshBasicMaterial(),o=[0,1,2,3].map(()=>{const g=new THREE.Group();g.add(new THREE.Mesh(a,ma),new THREE.Mesh(b,mb));scene.add(g);return g});return{z,h,far,o,ma,mb,k}});
const disk=new THREE.Mesh(new THREE.CircleGeometry(3.4,48),new THREE.MeshBasicMaterial({color:'#fff6d8',toneMapped:false})),diskGlow=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffd9a0',opacity:.7}));scene.add(disk,diskGlow);
const lights=new THREE.Mesh(new THREE.PlaneGeometry(130,34,1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,a;float b(float x,float s,float h){float y=h+.12*sin(x*9.+t*.5+s)+.05*sin(x*23.-t*.7+s*2.);float d=u.y-y;return smoothstep(0.,.04,d)*exp(-d*5.5)*(.65+.35*sin(x*70.+t*1.3+s*3.+sin(x*17.)*2.));}void main(){float p=b(u.x,0.,.3),q=b(u.x,2.4,.44),r=b(u.x,4.2,.2);vec3 c=p*vec3(.2,1.,.6)+q*vec3(.5,.4,1.)+r*vec3(.15,.8,.95);gl_FragColor=vec4(c*a,1.);}'}));scene.add(lights);

/* ---------- what stands on the hill ---------- */
const pine=(s,c1,c2)=>[part(rod(.12,.16,.6,8),'#8a5a38',[0,.3,0]),...[[1.05,1.2,.95],[.82,1.1,1.65],[.55,.95,2.3]].flatMap(([r,h,y],i)=>[part(new THREE.ConeGeometry(r,h,9),i%2?c2:c1,[0,y,0]),part(new THREE.ConeGeometry(r*.72,h*.62,9),'#ffffff',[0,y+h*.22,0])])].map(g=>g.scale(s,s,s));
const pineG=join(pine(1,'#2f8f6a','#3aa078')),pines=many(pineG,solid,70,true,false);
const cabin=many(join([box('#c98a52',0,.7,0,2.2,1.4,1.7),...N(4,i=>box('#a8703f',0,.2+i*.36,.86,2.22,.05,.03)),part(new THREE.CylinderGeometry(0,1.75,1.15,4).rotateY(PI/4),'#e2574a',[0,1.95,0],[0,0,0],[1.02,1,.86]),part(new THREE.CylinderGeometry(0,1.55,.95,4).rotateY(PI/4),'#ffffff',[0,2.16,0],[0,0,0],[1.02,1,.9]),box('#8a5230',.65,2.2,-.2,.34,1,.34),box('#ffffff',.65,2.72,-.2,.42,.12,.42),part(slab(.5,.95,.06,.1,.02),'#5a7ad0',[-.55,.5,.87]),box('#ffffff',.5,.8,.87,.72,.66,.05)]),solid,8,true,true),panes=many(box('#ffd98a',.5,.8,.905,.6,.54,.03),glow,8,false);
const crystal=many(join([part(new THREE.CylinderGeometry(0,.42,2.2,6),'#8fdcff',[0,1.1,0]),part(new THREE.CylinderGeometry(0,.3,1.4,6),'#b8ecff',[.45,.65,.1],[0,0,-.42]),part(new THREE.CylinderGeometry(0,.3,1.6,6),'#6cc8f4',[-.42,.7,.05],[0,0,.38])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.15,flatShading:true,emissive:'#2a8fd0',emissiveIntensity:.25}),20,true),igloo=many(join([part(new THREE.SphereGeometry(1.2,20,10,0,TAU,0,PI/2),'#f4fbff'),...[.35,.7,1.0].map(y=>part(ring(Math.sqrt(1.44-y*y)+.005,.02,30),'#a8d8f0',[0,y,0],[PI/2,0,0])),part(rod(.5,.5,.8,18),'#e8f6ff',[0,.3,1.1],[PI/2,0,0]),part(rod(.38,.38,.82,18),'#3a5a8a',[0,.28,1.11],[PI/2,0,0])]),solid,8,true);
const rockG=join([part(new THREE.IcosahedronGeometry(.9,1),'#8a7a9a',[0,.35,0],[.2,.5,.1],[1.1,.8,.9]),part(new THREE.IcosahedronGeometry(.75,1),'#ffffff',[0,.62,-.02],[.2,.5,.1],[1.05,.6,.85])]),rocks=many(rockG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true}),24,true),post=many(join([part(rod(.05,.07,2.1,8),'#3a3f5a',[0,1.05,0]),bar('#3a3f5a',[0,2.05,0],[.4,2.15,0],.035),box('#3a3f5a',.4,2.1,0,.34,.06,.34),box('#3a3f5a',.4,1.66,0,.3,.05,.3)]),solid,16,true),lantern=many(box('#ffe08a',.4,1.88,0,.24,.38,.24),glow,16,false),lampGlow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffb85a'}),24,false),fence=many(join([...[-1,0,1].map(x=>box('#a8703f',x,.4,0,.12,.95,.1)),box('#c98a52',0,.62,.06,2.6,.12,.06),box('#c98a52',0,.3,.06,2.6,.12,.06),box('#ffffff',0,.71,.06,2.6,.07,.1)]),solid,12,true),balloonG=many(join([part(ball,'#ff5a4d',[0,2,0],[0,0,0],[1.3,1.45,1.3]),...N(6,(i,q)=>part(ball,i%2?'#ffd23a':'#ffffff',[Math.cos(q)*.14,2,Math.sin(q)*.14],[0,q,0],[1.2,1.44,.6])),part(rod(.35,.28,.4,12),'#a8703f',[0,-.1,0]),bar('#6a4a30',[-.28,.1,0],[-.55,.8,0],.02,4),bar('#6a4a30',[.28,.1,0],[.55,.8,0],.02,4)]),solid,3,false);
/* ---------- in the way ---------- */
const snowman=many(join([part(ball,'#ffffff',[0,.36,0],[0,0,0],[.48,.44,.48]),part(ball,'#ffffff',[0,.92,0],[0,0,0],[.33,.31,.33]),part(new THREE.ConeGeometry(.06,.34,8),'#ff8a2e',[0,.93,.44],[PI/2,0,0]),...[-.12,.12].map(x=>part(ball,'#1f2230',[x,1.02,.29],[0,0,0],[.04,.045,.03])),...[.5,.32].map(y=>part(ball,'#1f2230',[0,y,.47],[0,0,0],[.035,.035,.03])),part(ring(.3,.075,20),'#ff4d5e',[0,.71,0],[PI/2,0,0]),box('#ff4d5e',.2,.55,.3,.13,.34,.05,0,.2),part(rod(.22,.25,.3,16),'#3a4488',[0,1.32,0]),part(rod(.36,.36,.04,18),'#3a4488',[0,1.19,0]),bar('#8a5a38',[.36,.62,0],[.8,.95,.05],.03,5),bar('#8a5a38',[-.36,.62,0],[-.8,.95,.05],.03,5)]),solid,10),logM=many(join([part(rod(.36,.36,1.9,18),'#9a6238',[0,.4,0],[PI/2,0,0]),part(rod(.37,.37,.05,18),'#e8c08a',[0,.4,.95],[PI/2,0,0]),part(ring(.2,.02,18),'#b8824a',[0,.4,.985]),part(ball,'#ffffff',[0,.68,-.05],[0,0,0],[.3,.14,.9])]),solid,10),spikes=many(join([...N(3,i=>part(new THREE.CylinderGeometry(0,.27,[.85,1.15,.75][i],6),['#8fdcff','#c8f2ff','#6cc8f4'][i],[-.32+i*.32,[.4,.55,.35][i],0],[0,0,[.2,0,-.2][i]]))]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,flatShading:true,emissive:'#2a8fd0',emissiveIntensity:.3}),16),glowPost=many(join([part(rod(.34,.4,.2,8),'#6a74a8',[0,.1,0]),part(rod(.14,.18,.5,8),'#7a84b8',[0,.42,0]),part(new THREE.ConeGeometry(.46,.34,8),'#6a74a8',[0,1.17,0]),part(ball,'#ffffff',[0,1.28,0],[0,0,0],[.36,.13,.36])]),solid,10),glowBox=many(box('#ffd070',0,.82,0,.42,.36,.42),glow,10,false);
const flag=many(join([part(rod(.035,.035,1.9,8),'#ffffff',[0,.95,0]),part(new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(0,1.85);s.lineTo(.75,1.6);s.lineTo(0,1.35);return s})(),{depth:.03,bevelEnabled:false}),'#ff4d5e')]),solid,8),flakeI=many(join([...N(3,i=>box('#dff6ff',0,0,0,.62,.09,.07,0,i*PI/3)),...N(6,(i,q)=>part(ball,'#8fdcff',[Math.cos(q)*.31,Math.sin(q)*.31,0],[0,0,0],[.075,.075,.05]))]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,emissive:'#58b8ff',emissiveIntensity:.45}),24,false);
// a penguin on its belly, looking right
const birdG=join([part(ball,'#2a3458',[0,.27,0],[0,0,0],[.46,.25,.27]),part(ball,'#ffffff',[.03,.2,0],[0,0,0],[.42,.21,.23]),part(ball,'#2a3458',[.44,.42,0],[0,0,0],[.22,.21,.21]),part(ball,'#ffffff',[.52,.38,0],[0,0,0],[.16,.14,.17]),part(new THREE.ConeGeometry(.06,.16,8),'#ff9a2e',[.7,.38,0],[0,0,-PI/2]),...[-1,1].flatMap(s=>[part(ball,'#1f2230',[.58,.46,s*.1],[0,0,0],[.03,.035,.025]),part(ball,'#2a3458',[-.06,.26,s*.29],[0,s*.35,0],[.24,.05,.1]),part(ball,'#ff9a2e',[-.47,.14,s*.11],[0,0,0],[.12,.04,.07])])]),birdsM=many(birdG,solid,14),hatG=join([part(ball,'#ffffff',[.4,.6,0],[0,0,.25],[.16,.12,.16]),part(ball,'#ffffff',[.37,.74,0],[0,0,0],[.06,.06,.06])]),hats=many(hatG,solid,14),HATS=PAL.map(c=>new THREE.Color(c));
const falling0=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:'#ffffff'}),110,false);
// the board and the big snowball
const boardM=mesh([part(slab(1.5,.05,.36,.02,.015),'#ff4d8a',[0,0,0]),part(slab(.62,.055,.365,.02,.015),'#ffd23a',[0,0,0]),part(slab(.3,.05,.34,.02,.015),'#ff4d8a',[.86,.07,0],[0,0,.5]),part(slab(.3,.05,.34,.02,.015),'#ff4d8a',[-.86,.07,0],[0,0,-.5]),box('#2a2d48',.31,.05,0,.17,.05,.34),box('#2a2d48',-.31,.05,0,.17,.05,.34)],shiny,true,null),ballO=mesh([part(new THREE.IcosahedronGeometry(1,3),'#ffffff'),...N(16,i=>part(ball,'#dceefa',[Math.sin(i*2.4)*.8*Math.cos(i),Math.cos(i*2.4)*.86,Math.sin(i*2.4)*.8*Math.sin(i)],[0,0,0],[.27,.27,.27]))]);ballO.visible=false;

/* ---------- the student's moves ---------- */
let camX=null,camY=0,shake=0,rz=0,gk=1,squash=0,ballK=0,roll=0,trail=[],lost=[],cheerT=0,ext=0,tail=[];
const ride=(q,t,low,v)=>{const b=Math.sin(t*3.1)*.008,l=low;return pose(q,{hip:[-.012,-.075-l*.07+b,-.02],hips:[14+l*12,16,0],chest:[20+l*14,28,Math.sin(t*1.7)*3],head:[-4,58,0],armL:{u:[.78,-.35-l*.15,.3],f:[.7,.12+Math.sin(t*2.3)*.08,.25]},armR:{u:[-.8,-.25-l*.2,.12],f:[-.72,.2+Math.sin(t*2+1)*.08,.2]},legL:{at:[.2,.068,.01],knee:[.35,0,1],out:18},legR:{at:[-.2,.068,-.01],knee:[-.35,0,1],out:4}})};
const tuck=(q,t)=>pose(q,{hip:[0,-.15,-.03],hips:[26,8,0],chest:[42,14,0],head:[10,40,0],armL:{u:[.55,-.75,.35],f:[.1,-.85,.3]},armR:{u:[-.85,.35,-.1],f:[-.6,.75,.05]},legL:{at:[.2,.068,.01],knee:[.4,0,1],out:18},legR:{at:[-.2,.068,-.01],knee:[-.4,0,1],out:4}});
const flail=(q,t)=>pose(q,{chest:[0,0,Math.sin(t*9)*6],head:[-6,0,0],armL:{u:[.95,.3,.1],f:[.9,.4+Math.sin(t*14)*.25,.1]},armR:{u:[-.95,.3,.1],f:[-.9,.4-Math.sin(t*14)*.25,.1]},legL:{at:[.26,.1,.02],knee:[.3,0,1],out:20},legR:{at:[-.26,.1,-.02],knee:[-.3,0,1],out:20}});
const joyful=(q,t)=>{const b=Math.abs(Math.sin(t*7));return pose(q,{hip:[0,-.05+b*.025,0],chest:[-4,20,0],head:[-8,20,0],armL:{u:[.6,.76,.2],f:[.3,.95,.12]},armR:{u:[-.6,.76,.2],f:[-.3,.95,.12]},legL:{at:[.2,.068,.01],knee:[.35,0,1],out:18},legR:{at:[-.2,.068,-.01],knee:[-.35,0,1],out:4}})};
function fresh(G){camX=null;shake=squash=ballK=roll=cheerT=ext=0;gk=1;rz=G.a;trail=[];lost=[];if(me){me.move='';if(!me.board){me.board=boardM;me.at.add(boardM);boardM.position.y=.035}}}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,wide=asp>1,H=Math.max(9,10/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won,fall=G.mode==='fall',p=me;if(over)ext+=dt;const X=(title?26:G.x)+(won?6*(1-Math.exp(-ext*1.6)):0),gy=G.h(X),Y=title||won?gy:G.y,air=!title&&!won&&(G.air>0);
  const wx=X+W*(wide?.24:.24),wy=mix(G.h(X+W*.16),Y,.45)+(wide?1.75:.6);if(camX===null){camX=wx;camY=wy}camX=wx;camY+=(wy-camY)*(1-Math.exp(-dt*5));shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.16;camera.position.set(camX+J(s)-.6,camY+J(s)+1.5,d);camera.lookAt(camX,camY,-.6);const x0=camX-W/2-2,x1=camX+W/2+2,far=1+17/d,f0=camX-W/2*far-3,f1=camX+W/2*far+3;
  drawSnow(G,Math.max(0,camX-29));
  // the time of day goes by with the way down
  blendC(SKYC.map(l=>l[0]),X,skyM.uniforms.a.value);blendC(SKYC.map(l=>l[1]),X,skyM.uniforms.c.value);blendC(SKYC.map(l=>l[2]),X,skyM.uniforms.b.value);const[za,zb,zu]=zoneMix(X),dark=(za===4?1:zb===4?zu:0),dusk=za===3?1-dark:zb===3?zu:0;skyM.uniforms.n.value=dark;sky.visible=true;hemi.intensity=mix(1.9,1.25,dark);hemi.color.set('#ffffff').lerp(ca.set('#ffd8c0'),dusk).lerp(ca.set('#a8c0ff'),dark);sun.intensity=mix(2.1,1.15,dark);sun.color.set('#fff6e4').lerp(ca.set('#ffb478'),dusk).lerp(ca.set('#b8ccff'),dark);sun.target.position.set(Math.round(camX),Math.round(camY),-2);sun.position.set(sun.target.position.x-5,sun.target.position.y+13,10);
  const cz=camera.position.z;for(const h of hills){blendC(FARC,X,ca);cb.copy(ca).lerp(skyM.uniforms.c.value,.62-h.k*.24);h.ma.color.copy(cb);h.mb.color.copy(cb).lerp(cc.set(dark>.5?'#8fa8e8':'#ffffff'),.62);const o=camX*(1-h.far),i0=Math.floor((o-90)/60);h.o.forEach((g,i)=>g.position.set(camX+(i0+i+.5)*60-o+30,camY-3.5-h.k*2.6+Math.sin(X*.002)*2,h.z))}
  const sy=mix(9,3,dusk)+dark*8;disk.position.set(camX+(wide?14:4),camY+sy+(wide?0:9),-75);diskGlow.position.copy(disk.position).z+=.5;disk.material.color.set('#fffbe8').lerp(ca.set('#ffd070'),dusk).lerp(ca.set('#f4f6ff'),dark);diskGlow.material.color.set('#fff0c0').lerp(ca.set('#ff9a50'),dusk).lerp(ca.set('#8fa8ff'),dark);diskGlow.material.opacity=mix(.2,.75,dusk)+dark*.1;lights.visible=dark>.02;lights.position.set(camX,camY+13+(wide?0:8),-72);lights.material.uniforms.t.value=t;lights.material.uniforms.a.value=dark*.95;
  // trees and houses, the same ones at the same places every time
  for(let i=Math.floor(f0/2.4);i*2.4<f1;i++){const n=noise(i*1.7),m=noise(i*3.1+5),x=i*2.4+n*1.6,z=-3.4-m*11,z0=clamp(Math.floor(x/LONG),0,4),y=G.h(x)-.08;if(x<1||brookAt(G,x-.7)||brookAt(G,x+.7)||G.ramps.some(r=>x>r.x-4&&x<r.x+1.6))continue;const s=.75+noise(i+9)*.75,k=noise(i*5.3);
    if(z0===0){if(k<.16)cabin.put(x,y,z-1,0,.15-n*.3,0,1.15),panes.put(x,y,z-1,0,.15-n*.3,0,1.15);else if(k<.3)fence.put(x,y,-5.2);else if(k<.75)pines.put(x,y,z,0,n*6,0,s)}
    else if(z0===1){pines.put(x,y,z,0,n*6,0,s*1.15);if(k<.7)pines.put(x+1.1,G.h(x+1.1)-.08,-5-k*13,0,k*6,0,s*1.3)}
    else if(z0===2){if(k<.34)crystal.put(x,y,z,0,n*6,0,s*1.05);else if(k<.45)igloo.put(x,y,z-.5,0,.2-n*.4,0,1.1);else if(k<.6)pines.put(x,y,z-2,0,n*6,0,s*.8)}
    else if(z0===3){if(k<.36)rocks.put(x,y,z,0,n*6,0,s*1.2);else if(k<.74)pines.put(x,y,z,0,n*6,0,s)}
    else{if(k<.3){post.put(x,y,-2.7-m*3);lantern.put(x,y,-2.7-m*3);lampGlow.put(x+.4,y+1.9,-2.5-m*3,0,0,0,2.6+Math.sin(t*3+i)*.1)}else if(k<.82)pines.put(x,y,z,0,n*6,0,s*1.1);else cabin.put(x,y,z-1,0,.15-n*.3,0,1.15),panes.put(x,y,z-1,0,.15-n*.3,0,1.15)}}
  if(dusk>.02)for(let i=0;i<3;i++)balloonG.put(camX-14+i*15+Math.sin(t*.1+i)*2-((X*.12)%12),camY+4.5+i%2*2.4+Math.sin(t*.4+i*2)*.4+(1-dusk)*14,-24-i*3,0,t*.1+i,0,1.25);
  for(const q of G.ramps)if(q.x>x0-3&&q.x<x1+3){flag.put(q.x-.35,G.h(q.x-.35),-1.5);flag.put(q.x-.35,G.h(q.x-.35),1.35,0,0,0,.8)}
  for(const q of G.things){if(q.x<x0||q.x>x1)continue;const y=G.h(q.x)-.05,a=Math.atan(G.h(q.x+.5)-G.h(q.x-.5))*.6;if(q.hit&&!title){continue}const l=q.l>1?[-.85,.85]:[0];for(const o of l){const yy=G.h(q.x+o)-.05;if(q.k==='snowman')snowman.put(q.x+o,yy,-.1,0,-.35,a*.4+Math.sin(t*2+q.id)*.03,.92);else if(q.k==='log')logM.put(q.x+o,yy,-.15,0,0,0,.95);else if(q.k==='ice')spikes.put(q.x+o,yy,-.1,0,q.id,a,.95);else if(q.k==='rock')rocks.put(q.x+o,yy,-.2,0,q.id,a,.82);else{glowPost.put(q.x+o,yy,-.1,0,0,a*.5,.86);glowBox.put(q.x+o,yy,-.1,0,0,a*.5,.86);lampGlow.put(q.x+o,yy+.7,.2,0,0,0,1.9)}}}
  for(const q of G.items)if(!q.got&&q.x>x0&&q.x<x1){if(q.k==='bird'){const h=Math.abs(Math.sin(t*6+q.x))*.16;birdsM.put(q.x,q.y+.42+h,.25,0,-.5,PI/2-.1);hats.put(q.x,q.y+.42+h,.25,0,-.5,PI/2-.1,1,1,1,HATS[Math.floor(q.x)%6])}else flakeI.put(q.x,q.y+Math.sin(t*3+q.x)*.06,0,0,t*1.6+q.x,t*.5,.85)}
  // the student: turns around the middle of the body in the air, around the board on the snow
  const want=title?Math.atan(G.h(X+.6)-G.h(X-.6)>0?.01:(G.h(X+.6)-G.h(X-.6))/1.2):won?G.slope(X):fall?rz:G.a;gk+=((air||fall?0:1)-gk)*(1-Math.exp(-dt*16));squash=Math.max(0,squash-dt*4.5);
  ballK+=((fall&&(!over||ext<9)?1:0)-ballK)*(1-Math.exp(-dt*(fall?11:16)));if(fall){roll=clamp(roll+dt*24,0,G.phase==='over'?2+1.2*Math.max(0,1-ext):7);rz-=roll*dt}else{const o=((want-rz+PI)%TAU+TAU)%TAU-PI;rz+=clamp(o,-dt*13,dt*13);if(Math.abs(o)<.02)roll=0}
  const at=p.at,cxx=X-Math.sin(rz)*MIDH*gk,cyy=Y+MIDH*mix(1,Math.cos(rz),gk)+(fall?.12:0);at.rotation.set(0,0,rz);at.position.set(cxx+Math.sin(rz)*MIDH,cyy-Math.cos(rz)*MIDH,0);
  if(won&&ext>.7)act(p,'joy',.25,dt,q=>joyful(q,t));else if(fall)act(p,'fall',.12,dt,q=>flail(q,t));else if(air&&G.w>2)act(p,'tuck',.13,dt,q=>tuck(q,t));else act(p,'ride',.16,dt,q=>ride(q,t,Math.max(squash,air?.0:0),G.v));
  ballO.visible=ballK>.03;ballO.position.set(cxx,cyy,0);ballO.rotation.z=rz;ballO.scale.setScalar(.92*ease(ballK));p.board.visible=true;
  // snow sprays behind the board
  if(!title&&!over&&!air&&!fall&&dt>0){const n=G.v>10?2:1;for(let i=0;i<n;i++)scrap(X-.75,Y+.06,J(.35),'#ffffff',1.1+G.v*.05,.12,.45,G.vx*.35)}
  // the penguins slide along the same way, a little later, and copy every flip
  if(!title){if(!trail.length||X-trail[trail.length-1][0]>.12)trail.push([X,Y,rz,air?1:0]);while(trail.length&&trail[0][0]<X-12)trail.shift();const n=G.birds;for(let i=0;i<n;i++){const x=X-1.65-i*1.02;let j=trail.length-1;while(j>0&&trail[j][0]>x)j--;const a=trail[j]||[x,G.h(x),0,0],b=trail[j+1]||a,u=clamp((x-a[0])/(b[0]-a[0]||1)),yy=Math.max(G.h(x),mix(a[1],b[1],u)),an=a[2]+(((b[2]-a[2]+PI)%TAU+TAU)%TAU-PI)*u,m=a[3]?MIDH*.35:0;const px=x+Math.sin(an)*m,py=yy+m-Math.cos(an)*m;birdsM.put(px,py,.12*(i%2?1:-1),0,0,an+(a[3]?0:Math.sin(t*9+i)*.04));hats.put(px,py,.12*(i%2?1:-1),0,0,an+(a[3]?0:Math.sin(t*9+i)*.04),1,1,1,HATS[i%6])}}
  else for(let i=0;i<2;i++){const x=X-1.7-i*1.05,a=Math.atan(G.h(x+.5)-G.h(x-.5));birdsM.put(x,G.h(x),0,0,0,a);hats.put(x,G.h(x),0,0,0,a,1,1,1,HATS[i])}
  for(let i=lost.length;i--;){const b=lost[i];b.vy-=17*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=G.h(b.x);if(b.y<f){b.y=f;b.vy=Math.abs(b.vy)*.35}b.r+=b.w*dt;b.l-=dt;if(b.l<0){lost.splice(i,1);continue}birdsM.put(b.x,b.y+.2,b.z,0,0,b.r,Math.min(1,b.l*3));hats.put(b.x,b.y+.2,b.z,0,0,b.r,Math.min(1,b.l*3),Math.min(1,b.l*3),Math.min(1,b.l*3),HATS[i%6])}
  for(let i=0;i<110;i++){const sp=.6+noise(i)*.9,wx2=((noise(i+.3)*W*1.5+t*-.7*sp-camX*.9)%(W*1.5)+W*1.5)%(W*1.5),wy2=((noise(i+.6)*H*1.3-t*1.5*sp-camY*.9)%(H*1.3)+H*1.3)%(H*1.3);falling0.put(camX-W*.75+wx2,camY-H*.65+wy2,-5+noise(i+.9)*8,0,0,0,.028+noise(i+2)*.035)}}

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:108+G.zone*5,key:[3,-2,5,0,-4][G.zone],lead:[0,7,4,7,12,11,7,4,9,7,5,4,2,4,5,7],bass:[0,9,5,7],shift:3,seed:83,voice:'sine'});
function happened(e,G){switch(e.k){
  case'jump':tone(260,620,.18,.15,'sine');hiss(2600,4200,.14,.12);for(let i=0;i<9;i++)scrap(G.x-.4,G.y+.05,J(.5),'#ffffff',2.4,.14,.5,G.vx*.3);break;
  case'lift':hiss(3000,4400,.18,.07);break;
  case'land':squash=1;if(e.hard){hiss(1800,500,.14,.18);for(let i=0;i<10;i++)scrap(G.x,G.y+.05,J(.6),'#ffffff',2.6,.14,.5,G.vx*.4)}break;
  case'flip':squash=1;cheerT=1;say(e.n>2?`${e.n} flips!!`:e.n>1?'Double flip!':e.clean?'Perfect flip!':'Backflip!','+'+e.p);chord(e.n>1?[523,659,784,1047,1319]:[523,659,784],.2,.13,.06);hiss(1800,500,.16,.2);for(let i=0;i<18;i++)scrap(G.x,G.y+.1,J(.7),i%3?'#ffffff':'#ffd23a',3.8,.16,.7,G.vx*.6);break;
  case'bird':say('A penguin joins you!','+20');tone(700,1100,.09,.14,'square');tone(900,1300,.1,.12,'square',.12);for(let i=0;i<8;i++)scrap(e.x,e.y+.5,.2,'#ffffff',2.4,.12,.5,G.vx*.6);break;
  case'flake':tone(1319,1760,.12,.09,'sine');for(let i=0;i<5;i++)scrap(e.x,e.y,.1,'#8fdcff',2.4,.1,.5,G.vx*.6);break;
  case'zone':say(ZONES[e.m].n,e.heart?'+100, and a heart back':'+100');chord([523,659,784,1047],.28,.12,.09);break;
  case'crash':shake=1;roll=1;say({snowman:'Hello, snowman!',log:'Bonk!',ice:'Crack!',rock:'Ouch!',lamp:'Clonk!',brook:'Splash!',land:'Upside down!'}[e.why],e.why==='land'?'Let go before you land':'');tone(230,60,.3,.32,'triangle');hiss(e.why==='brook'?700:1600,300,.35,.35);for(let i=0;i<26;i++)scrap(G.x+.4,G.y+.4,J(.6),e.why==='brook'?'#3aa8e0':'#ffffff',5,.22,.8,G.vx*.3);for(let i=0;i<e.birds;i++)lost.push({x:G.x-1.6-i,y:G.y+.3,z:J(.6),vx:G.vx*(.3+Math.random()*.5),vy:4+Math.random()*4,r:0,w:J(16),l:1.3+Math.random()*.5});trail=[];break;
  case'back':ballK=1;tone(300,620,.16,.14);for(let i=0;i<26;i++)scrap(G.x,G.y+.8,J(.8),'#ffffff',4,.24,.7,G.vx*.5);break;
  case'won':say('All the way down!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(G.x+3,G.y+3,0,70,7,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The end of the hill':`${ZONES[G.zone].n}, ${Math.floor(clamp(G.x/LAST)*100)}%`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.x<75)return G.dodged<1&&G.x<66?P+' to jump over things':'';if(G.flips<1&&G.x<260)return'Hold in the air to flip, let go before you land';return''};
const infoOf=G=>`${Math.floor(clamp(G.x/LAST)*100)}% of the hill, ${G.flips} flip${G.flips===1?'':'s'}, ${G.saved} penguin${G.saved===1?'':'s'}`;
const overOf=G=>G.won?'What a ride!':'Snowed in!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.snowBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.snowBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.SNOW={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
