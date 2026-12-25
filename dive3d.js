/* The look, the sound and the controls of High Dive. What happens (the jump, the spin, the score) is decided in dive-rules.js; this draws it.
   x goes right, y goes up, the water is at y 0; the student jumps from the tower on the left and three animals on a raft are the judges. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251620';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251620';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251620';
import * as K from './rumble-pose.js?v=202612251620';
import {newGame,ringAt,PLACES,PER,LAST,MID,GO} from './dive-rules.js?v=202612251620';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.diveBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.diveMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.diveMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.9;Object.assign(sun.shadow.camera,{left:-12,right:12,top:14,bottom:-6,near:1,far:60});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU)),half=v=>{const n=Math.floor(v+.01),h=v-n>.3;return(n||!h?n:'')+(h?'\u00bd':'')};

/* ---------- the water: one big sheet, so whoever dives in is gone ---------- */
const WATER=['#2fb8e8','#2f9ab0','#1f8fc8','#3a6ad0','#5a4ae0'].map(c=>new THREE.Color(c)),FARC=['#8fe4f6','#8fd8d0','#8fd8ea','#ffb890','#a890ff'].map(c=>new THREE.Color(c));
const sea=new THREE.Mesh(new THREE.PlaneGeometry(160,70).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},t:{value:0},g:{value:0}},vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 p;uniform vec3 a,b;uniform float t,g;float w(vec2 q){float s=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.1+t*.8+f),cos(q.x*.9+t*.7+f*2.));s+=1./length(vec2(sin(q.x+t*.3),cos(q.y)))*.16;}return s;}void main(){float k=smoothstep(6.,-26.,p.z);vec3 c=mix(a,b,k*.85);float l=w(p.xz*.62);c+=(1.-k)*smoothstep(.55,1.5,l)*vec3(.34,.4,.42);c+=g*(1.-k)*smoothstep(.5,1.1,l)*vec3(.2,.1,.4);float d=smoothstep(.0,9.,p.z);c=mix(c,a*.55,d*.7);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));sea.position.z=-22;sea.frustumCulled=false;scene.add(sea);
const SKY=[['#8fe4f6','#3aa8f0','#c8f0ff'],['#8fd8d0','#58b8e8','#d8f6e8'],['#8fd8ea','#3a8ae0','#ffe8b8'],['#ffb890','#5a4ac0','#ffb070'],['#a890ff','#0e0a34','#3a2a80']].map(l=>l.map(c=>new THREE.Color(c)));

/* ---------- five places. Each has a tower (as high as the jump) and things that stand behind ---------- */
const tree=(c,h,x=0,z=0)=>[part(rod(.25,.35,h,10),'#8a5a34',[x,h/2,z]),part(ball,c,[x,h+.9,z],[0,0,0],[1.7,1.5,1.4]),part(ball,c,[x-1,h+.2,z+.2],[0,0,0],[1.1,.9,1]),part(ball,c,[x+1.05,h+.3,z+.1],[0,0,0],[1.1,1,1])],palm=(x,z,h)=>[bar('#a8703f',[x,0,z],[x+.5,h,z],.16,8),N(7,(i,q)=>part(ball,i%2?'#4fc05a':'#3fa84a',[x+.5+Math.cos(q)*1,h+.05-Math.abs(Math.cos(q))*.25,z+Math.sin(q)*.8],[0,-q,-.35],[1.15,.09,.3])),part(ball,'#8a5a34',[x+.4,h-.1,z+.25],[0,0,0],[.17,.17,.17])],umb=(c,x,z)=>[bar('#ffffff',[x,0,z],[x,2.5,z],.06),part(new THREE.ConeGeometry(1.5,.8,8),c,[x,2.7,z]),part(ball,'#ffffff',[x,3.12,z],[0,0,0],[.09,.09,.09])],hill=(c,x,z,w,h)=>part(ball,c,[x,-.6,z],[0,0,0],[w,h,3]);
const SCENE=[
  [box('#f4f6fa',4,.12,-9,70,.5,5),...N(30,i=>box(i%2?'#ffffff':'#8fd0f4',-30+i*2.3,.3,-6.45,2.28,.3,.12)),umb('#ff5a4d',-8,-9),umb('#ffc62e',11,-9.6),umb('#2f8bff',17,-9),box('#ffffff',9.6,.75,-8.2,2.4,.16,.9),box('#ffffff',14.4,.75,-8.4,2.4,.16,.9),box('#5ac0e8',9.6,.9,-8.2,2.2,.14,.8),box('#ff9ac0',14.4,.9,-8.4,2.2,.14,.8),box('#ffe0a8',4,2.4,-14,30,4.4,2),box('#e2553a',4,4.8,-14,31,.5,2.6),N(9,i=>box('#a8e0ff',-8+i*3,2.6,-12.95,1.8,1.8,.1)),tree('#5ac04a',2.4,-13,-11),tree('#4fae4a',2.8,23,-11),tree('#6cca5a',2.2,-19,-10)],
  [hill('#6cba5a',-14,-20,16,6),hill('#58a84e',14,-22,20,8),hill('#7ac866',34,-20,14,5),N(9,i=>tree(['#3f9a4a','#58b04a','#4fa84f'][i%3],2.4+noise(i)*1.4,-20+i*5.6+noise(i+.4)*2,-11-noise(i+.7)*4)),box('#8ac85a',4,.0,-11.5,80,.7,7),N(8,i=>[part(ball,'#4fae4a',[-9+i*4.1,.03,-5.8-noise(i)*1.6],[0,0,0],[.7,.06,.6]),i%2?part(ball,'#ff9ac8',[-9+i*4.1,.16,-5.8-noise(i)*1.6],[0,0,0],[.22,.16,.22]):[]]),box('#a8703f',14,.5,-7.6,4,.2,2),bar('#8a5a34',[12.4,-1,-6.8],[12.4,1.4,-6.8],.12),bar('#8a5a34',[15.6,-1,-6.8],[15.6,1.4,-6.8],.12)],
  [N(3,i=>[part(ball,'#ffe0a0',[-13+i*16,-.5,-14],[0,0,0],[6,1.5,3]),palm(-14+i*16,-13.5,4+i*.5),palm(-11+i*16,-14,3.2)]),box('#8a5230',19,1.8,-10,9,3.4,3),box('#6a3a20',19,3.7,-10,9.6,.4,3.4),part(ball,'#8a5230',[14.6,1.9,-10],[0,0,0],[1.6,1.7,1.5]),bar('#6a3a20',[19,3,-10],[19,11,-10],.2),box('#fff4dc',19,7.4,-9.8,5,3.6,.14),part(starG(1,.1),'#ff5a4d',[19,7.4,-9.6]),N(5,i=>part(rod(.35,.35,.12,16),'#ffd35a',[16+i*1.6,2.2,-8.45],[PI/2,0,0])),N(3,i=>[part(rod(.6,.6,1.3,16),'#a8703f',[9+i*1.4,.35+i%2*.1,-8.5],[0,0,PI/2]),part(rod(.62,.62,.14,16),'#5a6484',[8.7+i*1.4,.35+i%2*.1,-8.5],[0,0,PI/2])])],
  [part(ball,'#ffe8a0',[13,4,-40],[0,0,0],[6,6,1]),hill('#7a5a9a',-16,-26,16,7),hill('#8a64a0',24,-28,18,6),N(7,i=>part(new THREE.DodecahedronGeometry(1),['#8a7a9a','#a08cae','#76688c'][i%3],[-15+i*6+noise(i)*2,.2,-9-noise(i+.5)*3],[i,i*2,i],[1.6+noise(i),1.2+noise(i+.2)*1.2,1.4])),box('#ffffff',15,.9,-12,3.6,.9,1.4),part(new THREE.ConeGeometry(1.7,3.4,3),'#fff4dc',[15,3.6,-12],[0,.5,0],[.9,1,.2]),bar('#8a5230',[15,1,-12],[15,5.6,-12],.08)],
  [part(ball,'#6ab8ff',[13,10,-44],[0,0,0],[5,5,1]),part(ball,'#6ad88a',[11.5,11.5,-42.9],[0,0,.4],[2,1.2,.3]),part(ball,'#6ad88a',[15,8.4,-42.9],[0,0,-.3],[1.7,1,.3]),box('#b8b0d8',4,.0,-11,90,.8,7),N(10,i=>[part(rod(1.5+noise(i),1.9+noise(i),.5,24),'#d0c8ec',[-20+i*5.4,.35,-9.6-noise(i+.3)*3]),part(rod(1.1+noise(i),1.1+noise(i),.52,24),'#9a90c4',[-20+i*5.4,.37,-9.6-noise(i+.3)*3])]),N(3,i=>part(ball,'#c8c0e8',[-14+i*15,.2,-16],[0,0,0],[8,3.4+i%2,2])),part(slab(2.4,1.2,1.6,.2,.1),'#ffffff',[12,1.4,-9]),N(4,i=>part(rod(.4,.4,.3,16),'#3a3f6a',[11.2+(i%2)*1.6,.7,-9.6+Math.floor(i/2)*1.3],[PI/2,0,0])),part(ball,'#a8f0ff',[12.2,2.3,-9],[0,0,0],[.7,.6,.6])]].map(g=>{const m=mesh(g);m.visible=false;m.frustumCulled=false;return m});
// the tower: pieces of one metre, stacked as high as the jump; and the board on top
const TW=[join([box('#ffffff',0,.5,0,1.5,1,1.6),box('#36a0e8',0,.5,.81,1.5,.5,.04),bar('#c8d0e4',[.95,0,.5],[.95,1,.5],.05),bar('#c8d0e4',[.95,0,-.1],[.95,1,-.1],.05),bar('#c8d0e4',[.95,.25,.5],[.95,.25,-.1],.04),bar('#c8d0e4',[.95,.75,.5],[.95,.75,-.1],.04)]),join([part(rod(.95,.95,1,12),'#8a5a34',[0,.5,0]),N(4,i=>bar('#6a4326',[-.6+i*.4,0,.86-Math.abs(i-1.5)*.18],[-.55+i*.4,1,.86-Math.abs(i-1.5)*.18],.05,5)),bar('#e0c08a',[1.1,0,.3],[1.1,1,.3],.04,5),bar('#e0c08a',[1.1,0,-.3],[1.1,1,-.3],.04,5),bar('#c98a52',[1.1,.5,.34],[1.1,.5,-.34],.05,6)]),join([part(rod(.42,.42,1,14),'#a8703f',[0,.5,0]),part(rod(.46,.46,.16,14),'#ffe0a0',[0,.5,0]),bar('#e0c08a',[.46,0,.2],[1.05,1,.2],.02,4),bar('#e0c08a',[1.05,0,.2],[.46,1,.2],.02,4)]),join([part(rod(1.25,1.25,.5,28),'#ffffff',[0,.25,0]),part(rod(1.25,1.25,.5,28),'#ff5a4d',[0,.75,0])]),join([part(rod(1.05,1.05,1,26),'#f4f6ff',[0,.5,0]),part(rod(1.08,1.08,.12,26),'#ff5fa8',[0,.5,0]),part(rod(.28,.28,.08,18),'#59e0ff',[.0,.22,1.03],[PI/2,0,0])])].map(g=>many(g,solid,18));
const BOARD=[[box('#36a0e8',-1.5,-.14,0,3.8,.28,2),box('#ffffff',-1.5,.0,0,3.6,.03,1.8),bar('#c8d0e4',[-3.2,0,.85],[-3.2,1.2,.85],.05),bar('#c8d0e4',[-1.4,0,.85],[-1.4,1.2,.85],.05),bar('#c8d0e4',[-3.2,1.2,.85],[-1.4,1.2,.85],.05),bar('#c8d0e4',[-3.2,1.2,-.85],[-1.4,1.2,-.85],.05)],
  [box('#c98a52',-1.6,-.12,0,4,.24,2.2),N(8,i=>box('#a8703f',-3.4+i*.5,.01,0,.04,.02,2.2)),box('#e8a458',-3.4,1.3,-.5,1.8,2.4,1.6),part(new THREE.ConeGeometry(1.7,1.3,4).rotateY(PI/4),'#e2553a',[-3.4,3.1,-.5]),box('#8a5a34',-2.48,.9,-.4,.06,1.5,.8),part(ball,'#4fae4a',[-5.2,1.6,-.8],[0,0,0],[1.9,1.6,1.5]),part(ball,'#58b84e',[-4.3,4.2,-1.4],[0,0,0],[2.2,1.5,1.5])],
  [box('#a8703f',-1.4,-.1,0,3.7,.2,.9),box('#8a5230',-2.3,-.3,0,1.9,.4,2.2),N(5,i=>bar('#6a3a20',[-3.1+i*.42,0,1],[-3.1+i*.42,.8,1],.05)),box('#6a3a20',-2.3,.82,1,2,.12,.12),bar('#a8703f',[-2.1,0,-.3],[-2.1,4.4,-.3],.16),box('#20243c',-1.05,3.7,-.3,1.9,1.2,.06),part(ball,'#ffffff',[-1.05,3.8,-.24],[0,0,0],[.28,.27,.06]),box('#ffffff',-1.05,3.5,-.24,.3,.14,.06),part(ball,'#20243c',[-1.15,3.8,-.19],[0,0,0],[.07,.08,.04]),part(ball,'#20243c',[-.95,3.8,-.19],[0,0,0],[.07,.08,.04])],
  [part(rod(1.8,1.8,.24,30),'#3a3f6a',[-1.9,-.12,0]),box('#3a3f6a',-.6,-.1,0,2,.2,1.2),part(rod(.95,.95,1.7,20),'#fff0b0',[-2.4,.85,-.4]),part(new THREE.ConeGeometry(1.25,1,24),'#ff5a4d',[-2.4,2.2,-.4]),part(ball,GOLD,[-2.4,2.8,-.4],[0,0,0],[.14,.14,.14]),N(6,(i,q)=>bar('#ffffff',[-1.9+Math.cos(q)*1.65,0,Math.sin(q)*1.65],[-1.9+Math.cos(q)*1.65,.75,Math.sin(q)*1.65],.04))],
  [box('#ff5fa8',-1.3,-.12,0,3.4,.24,1.8),box('#59e0ff',-1.3,.01,0,3.2,.03,.2),part(new THREE.ConeGeometry(1.08,2.2,26),'#ff5fa8',[-2.2,2.9,-.3]),part(rod(1.05,1.05,1.8,26),'#f4f6ff',[-2.2,.9,-.3]),part(ball,'#59e0ff',[-2.0,1.1,.55],[0,0,0],[.42,.42,.25])]].map(g=>{const m=mesh(g);m.visible=false;return m});

/* ---------- the judges on their raft ---------- */
const eye=(x,y,z,s=.1)=>[part(ball,'#ffffff',[x,y,z],[0,0,0],[s,s*1.1,s*.6]),part(ball,'#20243c',[x,y,z+s*.5],[0,0,0],[s*.5,s*.6,s*.3])];
const JUDGE=[[part(ball,'#58c04a',[0,.55,0],[0,0,0],[.52,.55,.45]),part(ball,'#d8f0a8',[0,.45,.2],[0,0,0],[.38,.4,.32]),part(ball,'#58c04a',[0,1.2,0],[0,0,0],[.5,.36,.42]),part(ball,'#58c04a',[-.25,1.52,.08],[0,0,0],[.17,.17,.17]),part(ball,'#58c04a',[.25,1.52,.08],[0,0,0],[.17,.17,.17]),eye(-.25,1.55,.2,.12),eye(.25,1.55,.2,.12),N(7,i=>part(ball,'#2f6a2a',[-.24+i*.08,1.14-Math.sin(i/6*PI)*.07,.41-Math.abs(i-3)*.012],[0,0,0],[.045,.022,.03]))],
  [part(ball,'#ffd23a',[0,.5,0],[0,0,0],[.52,.5,.48]),part(ball,'#ffe070',[0,.42,.22],[0,0,0],[.36,.34,.3]),part(ball,'#ffd23a',[0,1.2,0],[0,0,0],[.4,.4,.38]),part(ball,'#ff8a2e',[0,1.12,.4],[0,0,0],[.2,.08,.2]),eye(-.16,1.3,.32),eye(.16,1.3,.32),part(new THREE.ConeGeometry(.1,.26,8),'#ffd23a',[0,1.66,0],[.3,0,.2]),part(rod(.2,.3,.14,16),'#2f8bff',[0,.88,0])],
  [part(ball,'#a8703f',[0,.6,0],[0,0,0],[.6,.62,.5]),part(ball,'#e0b888',[0,.52,.24],[0,0,0],[.4,.42,.32]),part(ball,'#a8703f',[0,1.36,0],[0,0,0],[.48,.44,.42]),part(ball,'#a8703f',[-.34,1.72,0],[0,0,0],[.16,.16,.1]),part(ball,'#a8703f',[.34,1.72,0],[0,0,0],[.16,.16,.1]),part(ball,'#e0b888',[0,1.26,.34],[0,0,0],[.22,.17,.18]),part(ball,'#20243c',[0,1.33,.5],[0,0,0],[.08,.06,.05]),eye(-.17,1.48,.36,.08),eye(.17,1.48,.36,.08),part(starG(.17,.05),'#ff5a4d',[0,.98,.44])]].map(g=>mesh(g)),PAW=['#58c04a','#ffd23a','#a8703f'].map(c=>new THREE.Color(c)),arms=many(ball,new THREE.MeshStandardMaterial({roughness:.68}),8);
const raft=mesh([N(7,i=>part(rod(.24,.24,2,12).rotateX(PI/2),i%2?'#c98a52':'#b87840',[-2+i*.667,.1,0])),box('#8a5a34',0,.36,.6,4.4,.1,.16),box('#8a5a34',0,.36,-.6,4.4,.1,.16)]);
const cardT=N(11,i=>texture(canvas(160,192,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.strokeStyle=i>8?'#ffb400':i>5?'#2f8bff':'#ff5a4d';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);x.fillStyle=i>8?'#d88a00':i>5?'#1f5ac8':'#d8362a';x.font=`${i>9?96:120}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(i,w/2,h/2+6)}))),cards=N(3,()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.86,1.02,.05),new THREE.MeshStandardMaterial({map:cardT[0],roughness:.7}));m.castShadow=true;scene.add(m);return m}),cardUp=[0,0,0];
const swim=mesh(N(12,(i,q)=>part(new THREE.TorusGeometry(1,.27,12,6,TAU/12).rotateZ(q).rotateX(PI/2),i%2?'#ffffff':'#ff5a4d')),shiny),waves=many(new THREE.TorusGeometry(1,.045,6,44).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:.75}),12,false),jet=many(rod(.62,.85,1,22),new THREE.MeshStandardMaterial({color:'#bff0ff',roughness:.3,emissive:'#5ac8f0',emissiveIntensity:.35}),4,false),foam=many(ball,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,emissive:'#a8d8f0',emissiveIntensity:.35}),70,false),mark=many(new THREE.TorusGeometry(.5,.05,8,30).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}),1,false);
const veil=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float e=o*1.6-.3+.06*sin(u.x*24.)+.04*sin(u.x*9.+2.);float a=smoothstep(e+.02,e-.02,1.-u.y)*step(.001,o);gl_FragColor=vec4(mix(vec3(.55,.88,1.),vec3(.95,1.,1.),smoothstep(e-.1,e,1.-u.y)),a);}'}));veil.frustumCulled=false;veil.renderOrder=50;scene.add(veil);

/* ---------- the student's moves ---------- */
const stand=(q,t)=>breathe(q,t,{armL:{u:[.42,-.88,.08+Math.sin(t*2)*.03],f:[.18,-.9,.3]},armR:{u:[-.42,-.88,.08+Math.sin(t*2)*.03],f:[-.18,-.9,.3]},head:[10+Math.sin(t*1.3)*4,0,0]}),spring=(q,t)=>pose(q,{hip:[0,.0,0],chest:[-4,0,0],head:[-6,0,0],armL:{u:[.3,.92,.25],f:[.05,1,.1]},armR:{u:[-.3,.92,.25],f:[-.05,1,.1]},legL:{at:[.08,.06,-.03],pitch:35},legR:{at:[-.08,.06,-.03],pitch:35}}),tucked=(q,t)=>pose(q,{hip:[0,.1,-.08],hips:[34,0,0],chest:[62,0,0],head:[66,0,0],armL:{u:[.42,-.62,.62],f:[-.22,-.62,.5]},armR:{u:[-.42,-.62,.62],f:[.22,-.62,.5]},legL:{at:[.075,.3,.05],knee:[.25,.8,1],pitch:20},legR:{at:[-.075,.3,.05],knee:[-.25,.8,1],pitch:20}}),long=(q,t)=>pose(q,{hip:[0,.0,0],chest:[-3,0,0],head:[2,0,0],armL:{u:[.27,.95,.08],f:[-.1,1,.02]},armR:{u:[-.27,.95,.08],f:[.1,1,.02]},legL:{at:[.05,.062,-.01],pitch:46,out:2},legR:{at:[-.05,.062,-.01],pitch:46,out:2}}),float=(q,t)=>pose(q,{hip:[0,0,0],chest:[0,0,Math.sin(t*5)*5],head:[-8,Math.sin(t*2)*10,0],armL:{u:[.7,.45+Math.sin(t*8)*.2,.2],f:[.35,.9,.1]},armR:{u:[-.7,.45-Math.sin(t*8)*.2,.2],f:[-.35,.9,.1]}}),ouch=(q,t)=>pose(q,{hip:[0,0,0],chest:[14,0,Math.sin(t*3)*4],head:[22,Math.sin(t*4)*14,0],armL:{u:[.75,-.3,.5],f:[-.2,.35,.7]},armR:{u:[-.75,-.3,.5],f:[.2,.35,.7]}});
let camX=0,camY=0,camH=0,bh=0,ext=0,veilK=0,placeNow=-1,wavesL=[],shake=0,back0=null,lookP=0;
function fresh(G){camH=0;ext=shake=0;veilK=0;placeNow=-1;bh=G.d.h;wavesL=[];back0=null;cardUp.fill(0);if(me)me.move=''}
const wave=(x,s,l=1.2)=>wavesL.push({x,s,l,t:0});

/* ---------- one moment ---------- */
const cA=new THREE.Color();
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,over=G.phase==='over'&&!title,won=over&&G.won,D=G.d,mode=G.mode,T=over?Math.max(G.T,ext):G.T;if(over)ext+=dt;if(over&&ext<=dt*1.5)ext=G.T;const k=title?0:G.place,land=D.go*D.air;
  if(k!==placeNow){if(placeNow>=0)veilK=1;placeNow=k;SCENE.forEach((m,i)=>m.visible=i===k);BOARD.forEach((m,i)=>m.visible=i===k);skyM.uniforms.a.value.copy(SKY[k][0]);skyM.uniforms.b.value.copy(SKY[k][1]);skyM.uniforms.c.value.copy(SKY[k][2]);skyM.uniforms.n.value=k===4?1:0;sea.material.uniforms.a.value.copy(WATER[k]);sea.material.uniforms.b.value.copy(FARC[k]);sea.material.uniforms.g.value=k===4?1:0;hemi.intensity=[1.9,1.8,1.9,1.7,1.7][k];sun.intensity=[2.4,2.2,2.4,2.2,1.9][k];sun.color.set(['#fff2da','#fff2da','#fff0c8','#ffc890','#d8d0ff'][k])}
  veilK=Math.max(0,veilK-dt*1.5);veil.material.uniforms.o.value=veilK;veil.visible=veilK>0;sea.material.uniforms.t.value=t;bh+=(D.h-bh)*(1-Math.exp(-dt*6));shake=Math.max(0,shake-dt*2.6);
  // the camera: first the whole height, then close to the diver, then the water
  const wMin=wide?0:8.8/asp;let H,cx,cy,jy0=-9;if(mode==='ready'||title){H=Math.max(D.h+6.6,wMin);cy=H/2-2.5;cx=H*asp/2-(wide?Math.max(3.4,H*asp*.27):2.3)}else if(mode==='air'){const e=ease(G.T/D.air);H=Math.max(mix(D.h+6.6,8.6,e),wMin);cy=Math.max(mix(H/2-2.5,G.y+.3,Math.min(1,e*1.3)),H/2-2.4);cx=mix(H*asp/2-3.4,land+(wide?.6:-.9),e);if(!wide)cx=mix(H*asp/2-2.3,land-1.4,e)}else{H=Math.max(8.6,wMin);cy=H/2-2.4;cx=land+(wide?.6:-1.2);if(!over&&T>1.15){const e=ease((T-1.15)/.95);H=Math.max(mix(H,D.h+6.6,e),wMin);cy=H/2-2.5;cx=mix(cx,wide?H*asp/2-Math.max(3.4,H*asp*.27):H*asp/2-2.3,e);jy0=mix(.2,D.h+MID,ease((T-1.15)/.95))+Math.sin(ease((T-1.15)/.95)*PI)*.8}}
  if(!camH){camH=H;camX=cx;camY=cy}const cr=1-Math.exp(-dt*6);camH+=(H-camH)*cr;camX+=(cx-camX)*cr;camY+=(cy-camY)*cr;if(mode==='air'){camY=clamp(camY,G.y-camH*.33,G.y+camH*.42);camX=clamp(camX,G.x-camH*asp*.36,G.x+camH*asp*.36)}if(jy0>camY+camH*.26)camY=jy0-camH*.26;if(mode==='ready'&&!title&&bh+MID>camY+camH*.3)camY=bh+MID-camH*.3;const d=camH/2/Math.tan(16*PI/180),s=CALM?0:shake*.16;camera.position.set(camX+J(s),camY+d*.14+J(s),d);camera.lookAt(camX,camY,-.5);sky.visible=true;sun.target.position.set(3,Math.min(7,camY),0);sun.position.set(-3,sun.target.position.y+15,14);
  // the tower and its board
  const tx=k===2?-2.1:-2.2,top=bh-.24;for(let i=0;i<17&&i<top+1;i++)TW[k].put(tx,top-1-i,k===1||k===2?-.3:0);const bend=mode==='air'&&G.T<.5&&k===0?Math.sin(G.T*26)*.05*(1-G.T*2):0;BOARD[k].position.set(0,bh,0);BOARD[k].rotation.z=bend;
  // the judges
  const rx=land+(wide?.5:-.6),ry=Math.sin(t*1.4)*.06,rr_=Math.sin(t*1.1)*.02;raft.position.set(rx,ry-.05,-3.3);raft.rotation.z=rr_;const show=G.cards&&(mode==='wet'&&T>.75||window.CARDUP);JUDGE.forEach((m,i)=>{const x=rx-1.45+i*1.45,c=cardUp[i]+=((show&&(window.CARDUP||T>.75+i*.17)&&!(T>1.95&&!over)?1:0)-cardUp[i])*(1-Math.exp(-dt*14)),hop=mode==='wet'&&G.last&&G.last.perfect&&T>.8?Math.abs(Math.sin(t*9+i))*.18:0,y=ry+.36+(x-rx)*rr_+hop;m.position.set(x,y,-3.3);const w=mode==='air'?-(G.x-x)*.09:0;m.rotation.set(mode==='air'?-.1:0,clamp(-w,-.5,.5),0);const b=1+Math.sin(t*3+i)*.012;m.scale.set(1/b,b,1/b);const tall=[1.7,1.75,1.85][i],cy_=y+mix(.55,tall+.55,c);for(const s of[-1,1])arms.put(x+s*mix(.5,.42,c),y+mix(.6,tall-.12,c),-3.0,0,0,s*mix(.5,.05,c),.13,mix(.26,.42,c),.13,PAW[i]);const q=cards[i];q.visible=c>.04;q.position.set(x,cy_,-2.92);q.scale.setScalar(ease(c)+.001);q.rotation.z=(i-1)*-.05;if(G.cards&&q.material.map!==cardT[G.cards[i]])q.material.map=cardT[G.cards[i]]});
  let sr=ringAt(D.ring,G.t);if(mode==='wet'){const L=G.last,e=ease(T/.45),q=sr-G.x;sr=L.ring?mix(sr,G.x,e):Math.abs(q)<2.1?mix(sr,G.x+(q<0?-2.1:2.1),e):sr}swim.position.set(sr,.06+Math.sin(t*2)*.04,0);swim.rotation.set(Math.sin(t*1.7)*.04,t*.3,Math.cos(t*1.3)*.04);if(mode==='ready'&&!title)mark.put(land,.05,0,0,0,0,1+Math.sin(t*5)*.12);
  for(let i=wavesL.length;i--;){const w=wavesL[i];w.t+=dt;if(w.t>w.l){wavesL.splice(i,1);continue}const e=w.t/w.l;waves.put(w.x,.04,0,0,0,0,w.s*(.25+e*2.2),1-e*.8,w.s*(.25+e*2.2))}if(title||mode!=='wet')for(let i=0;i<3;i++){const e=(t*.35+i/3)%1;waves.put(rx+(i-1)*1.2,.02,-2.9,0,0,0,.6+e*1.2,.5*(1-e),.6+e*1.2)}
  // the diver
  const at=p.at;at.visible=true;let x=G.x,y=G.y,ang=G.ang,yaw=PI/2;
  if(mode==='ready'||title){y=bh+MID;x=title?0:0;act(p,'stand',.2,dt,q=>stand(q,t));back0=null}
  else if(mode==='air'){if(G.T<.1)act(p,'spring',.08,dt,q=>spring(q,t));else if(G.tuck)act(p,'tuck',.13,dt,q=>tucked(q,t));else act(p,'long',.13,dt,q=>long(q,t))}
  else{const L=G.last,ex=G.x;if(T<.42){// down under the water
      const v=6.5;y=G.y-v*T+T*T*3;ang=G.ang+(L.straight??0);if(L.flop){y=G.y-T*3.4;act(p,'long',.13,dt,q=>long(q,t))}else act(p,'long',.13,dt,q=>long(q,t));at.visible=T<.38}
    else if(T<1.15||over){const e=ease((T-.42)/.3);at.visible=T>.47;ang=0;yaw=.25;x=ex;y=mix(-1.7,L.flop?-.1:.06,e)+Math.sin(t*2.6)*.05;if(L.flop||over&&!won)act(p,'ouch',.01+(p.move==='ouch'?.15:0),dt,q=>ouch(q,t));else act(p,'float',.01+(p.move==='float'?.15:0),dt,q=>float(q,t))}
    else{// a jet of water carries the student back up
      const e=ease((T-1.15)/.95),e2=e;x=mix(ex,0,e2*e2);y=mix(.2,D.h+MID,e)+Math.sin(e*PI)*.8;yaw=mix(.25,PI/2,e);ang=0;act(p,'jet',.16,dt,q=>hooray(q,t));const jy=y-MID;if(jy>0){jet.put(x,jy/2-.1,0,0,t*6,0,1,jy+.2,1);jet.put(x,jy/2-.1,0,0,-t*5,0,1.25,jy*.8,1.25);for(let i=0;i<9;i++)foam.put(x+Math.cos(i*.7+t*7)*.75,jy+Math.sin(i*2+t*9)*.13,Math.sin(i*.7+t*7)*.75,0,0,0,.3)}}}
  const r=-TAU*ang;at.rotation.set(0,0,r);p.st.root.rotation.y=yaw;at.position.set(x+Math.sin(r)*MID,y-Math.cos(r)*MID,0);
  // the first moments after the splash: a crown of white drops
  if(mode==='wet'&&T<.75){const e=T/.75,L=G.last,w=L.flop?1.9:L.perfect?.5:1,h=L.flop?1.3:L.perfect?3.6:2.3;for(let i=0;i<26;i++){const a=i*2.4,q=noise(i),r=w*(.3+e*1.5)*(.5+q*.7),yy=h*(.4+q)*Math.sin(Math.min(1,e*1.1)*PI);if(yy>.02)foam.put(G.x+Math.cos(a)*r,yy,Math.sin(a)*r,0,0,0,(.24-.14*e)*(L.flop?1.3:1))}}
  else if(mode==='wet'&&(T<1.15||over))for(let i=0;i<7;i++){const a=i/7*TAU+t*.6;foam.put(G.x+Math.cos(a)*.62,.02,Math.sin(a)*.62,0,0,0,.13+Math.sin(t*4+i)*.03)}
  if(dt&&!title&&mode==='air'&&G.tuck&&G.T>.12&&Math.random()<.6)scrap(x+J(.8),y+J(.8),0,'#ffffff',.6,.1,.35)}

/* ---------- the music ---------- */
const TUNES=[{speed:112,key:5,lead:[0,4,7,12,9,7,4,7],bass:[0,5,-3,-5],shift:3,seed:6},{speed:108,key:0,lead:[7,4,2,4,7,9,7,4],bass:[0,-3,5,-5],shift:2,seed:11},{speed:120,key:-3,lead:[0,3,7,8,7,3,2,3],bass:[0,-4,3,-5],shift:5,seed:15},{speed:116,key:2,lead:[0,7,4,9,7,4,2,0],bass:[0,5,-3,2],shift:3,seed:23},{speed:126,key:-2,lead:[0,7,10,14,12,10,7,3],bass:[0,-2,-4,3],shift:3,seed:29,voice:'square'}],tuneOf=G=>TUNES[G.place];

/* ---------- what the rules say happened ---------- */
const drops=(x,n,v,w=0)=>{for(let i=0;i<n;i++)scrap(x+J(.6),.2,J(.6),i%3?'#dff6ff':'#8fdcff',v,.16,1,J(w),J(w)*.5,v*.6)};
function happened(e,G){const X=G.x;switch(e.k){
  case'ready':break;
  case'jump':tone(180,420,.16,.2,'sine');hiss(500,1600,.16,.14);if(G.place===0){tone(130,90,.3,.18,'triangle')}break;
  case'tuck':hiss(700,1500,.1,.1);break;
  case'open':hiss(1800,700,.12,.14);tone(620,820,.08,.07,'triangle');break;
  case'turn':tone(520+e.n*130,640+e.n*150,.1,.13,'triangle');break;
  case'splash':{hiss(1400,300,.5,e.flop?.42:.3,.6);wave(X,1);wave(X,.6,1.6);if(e.ring)wave(X,1.4);if(e.flop){shake=1;tone(150,50,.3,.4,'triangle');say('Belly flop!',e.free?'The first one is free. Enter the water straight':'Enter the water straight',2);drops(X,34,4,7)}else{tone(300,90,.16,.2,'sine');drops(X,e.perfect?26:18,e.perfect?7:5,1);const f=`${half(e.flips)||0} flip${e.flips===1||e.flips===.5?'':'s'}`;say(e.less?'Not enough flips':e.perfect?e.row>1?`Perfect x${e.row}!`:'Perfect!':e.off<.07?'Great dive!':'A bit crooked',`${f}${e.ring?', through the ring':''}, +${e.n}`,2);
      G.cards.forEach((c,i)=>tone(e.perfect?784+i*160:440+c*22,e.perfect?784+i*160:440+c*22,.18,.14,'triangle',.78+i*.17));if(e.perfect)chord([1047,1319,1568],.3,.1,.07)}break}
  case'place':say(PLACES[e.m].n,e.heart?'+50, and a heart back':'+50',2.2);chord([523,659,784,1047],.28,.12,.09);hiss(900,300,.5,.3,.6);break;
  case'won':say('Diving champion!','300 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X,4,0,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.9);break}}
const lineOf=G=>G.won?'All five places':G.mode==='air'?`${half(Math.floor(G.ang*2+.15)/2)||0} flip${Math.abs(G.ang-.9)<.45?'':'s'}`:`${PLACES[G.place].n}, ${G.n-G.place*PER+1} of ${PER}`;
const hintOf=G=>{if(G.phase==='over')return'';const h=touchy()?'Hold':'Hold Space';if(G.teach&&G.n<2&&G.mode==='air'){return G.ang+.15*Math.max(0,G.d.air-G.T)>=G.d.wish-.07?'Let go: stretch out!':'Keep holding to spin'}if(G.mode==='ready')return G.teach&&G.n<2?`${h} to jump and spin`:`The judges wish: ${half(G.d.wish)} flip${G.d.wish<=1?'':'s'}`;return''};
const infoOf=G=>`${half(G.flips)||0} flips, ${G.perfects} perfect dive${G.perfects===1?'':'s'}, ${G.longest} in a row`;
const overOf=G=>G.won?'The judges love you!':'That stings! Dry off.';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.diveBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.diveBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.DIVE={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
