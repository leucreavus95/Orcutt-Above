/* The look, the sound and the controls of Tower Chop. What happens (the blocks, the branches, the time) is decided in chop-rules.js; this draws it.
   Five towers stand GAP metres apart; the student knocks out the lowest block from the left or from the right. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251704';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251704';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251704';
import * as K from './rumble-pose.js?v=202612251704';
import {newGame,TOWERS,GAP,SHOW} from './chop-rules.js?v=202612251704';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.chopBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.chopMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.chopMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.75,BH=.82,BW=1.5,SX=1.52;Object.assign(sun.shadow.camera,{left:-11,right:11,top:14,bottom:-4,near:1,far:50});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));

/* ---------- which side was pressed ---------- */
let wired=false;const sides=[];
addEventListener('keydown',e=>{if(e.repeat)return;const c=e.code;if(c==='ArrowLeft'||c==='KeyA')sides.push(-1);else if(c==='ArrowRight'||c==='KeyD')sides.push(1);else if(['Space','ArrowUp','ArrowDown','KeyW','Enter'].includes(c))sides.push(0)},true);
addEventListener('pointerdown',e=>{if(e.target.closest('button,#start,#end,#paused')||e.pointerType==='mouse'&&e.button)return;sides.push(e.clientX<innerWidth/2?-1:1)},true);
// the two sides are two more keys, and every press knows its side
function wire(){sides.length=0;if(wired)return;wired=true;for(const c of['ArrowLeft','ArrowRight','KeyA','KeyD'])if(!MINE.includes(c))MINE.push(c);const plain=input;input=()=>{const I=plain();I.side=I.tap?sides.shift()||0:0;if(!I.tap)sides.length=0;return I}}

/* ---------- five places, side by side ---------- */
const bamboo=(x,z,h,r=.17)=>[N(Math.ceil(h/1.1),i=>[part(rod(r,r,1.06,12),i%2?'#6cc04a':'#7ccc58',[x,i*1.1+.55,z]),part(rod(r*1.15,r*1.15,.08,12),'#4a9a34',[x,i*1.1+1.1,z])]),N(5,i=>part(ball,'#58b03e',[x+(i%2?-1:1)*.42,h-1-i*1.05,z+.05],[0,0,(i%2?-1:1)*-.5],[.46,.09,.14]))],shelfW=(x,h,id)=>[box('#8a5632',x,h/2,-3.6,3,h,.6),N(Math.floor(h/1.15),r=>[box('#b87a48',x,r*1.15+.08,-3.25,2.8,.12,.1),N(8,i=>{const q=noise(id+r*9+i),t=.62+q*.3;return box(PAL[Math.floor(noise(id*2+r*7+i)*6)],x-1.2+i*.34,r*1.15+.14+t/2,-3.24,.28,t,.12)})])],pine=(x,z,s)=>[part(rod(.18*s,.22*s,.8*s,8),'#7a4e2e',[x,.4*s,z]),N(3,i=>[part(new THREE.ConeGeometry((1.15-i*.26)*s,1.2*s,10),'#3f9a7a',[x,(1.2+i*.75)*s,z]),part(new THREE.ConeGeometry((.72-i*.18)*s,.52*s,10),'#ffffff',[x,(1.6+i*.75)*s,z])])],leaf=(x,y,z,c,a,l=1.4)=>part(ball,c,[x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.5,z],[0,0,a],[l*.6,.13,.3]),bush=(x,z,c)=>N(6,i=>leaf(x,.1,z,i%2?c:'#2f8a44',.35+i*.48,1.5)),cane=(x,z,h,c='#ff4d6e')=>[N(Math.ceil(h/.4),i=>part(rod(.16,.16,.41,12),i%2?'#ffffff':c,[x,i*.4+.2,z])),N(7,i=>{const a=PI*(i+.5)/7;return part(ball,i%2?c:'#ffffff',[x+.5-Math.cos(a)*.5,Math.ceil(h/.4)*.4+Math.sin(a)*.5,z],[0,0,0],[.19,.19,.19])})],lolly=(x,z,h,c)=>[bar('#ffffff',[x,0,z],[x,h,z],.07),part(rod(.75,.75,.2,26),c,[x,h+.6,z],[PI/2,0,0]),part(ring(.42,.07,24),'#ffffff',[x,h+.6,z+.1]),part(ball,'#ffffff',[x,h+.6,z+.1],[0,0,0],[.12,.12,.05])];
const PLACE=[
  [N(11,i=>bamboo(-5.6+i*1.1+J(0)+noise(i)*.5,-3.2-noise(i+.4)*2.6,7+noise(i+.7)*3)),box('#e2553a',-6.6,2.2,-3,.24,4.4,.24),box('#e2553a',-4,2.2,-3,.24,4.4,.24),box('#e2553a',-5.3,3.5,-3,3.2,.2,.2),box('#c8402a',-5.3,4.35,-3,4,.32,.4),part(ball,'#9aa4b4',[-3.6,.3,-1.6],[0,0,0],[.8,.5,.6]),part(ball,'#b0b8c6',[-2.7,.2,-1.3],[0,0,0],[.5,.32,.4])],
  [shelfW(-3.7,7,3),shelfW(-.5,8.2,31),shelfW(2.7,7,57),box('#e8a458',3.6,.95,-1.7,1.9,.12,1),box('#a8703f',2.8,.45,-1.7,.12,.9,.8),box('#a8703f',4.4,.45,-1.7,.12,.9,.8),part(ball,'#3f9ae0',[3.6,1.5,-1.7],[0,0,0],[.42,.42,.42]),part(ring(.5,.03,24,PI),GOLD,[3.6,1.5,-1.7],[0,0,-PI/2]),N(4,i=>box(PAL[i],-3.3+noise(i)*.1,.12+i*.22,-1.7,1.2,.2,.8))],
  [pine(-3.6,-3,1.7),pine(-2,-4.4,1.3),pine(3.3,-3.6,1.9),pine(4.8,-4.4,1.2),part(ball,'#ffffff',[-3.4,.1,-1.6],[0,0,0],[1.3,.5,.9]),part(ball,'#ffffff',[3.7,.5,-1.6],[0,0,0],[.62,.58,.6]),part(ball,'#ffffff',[3.7,1.35,-1.6],[0,0,0],[.44,.42,.42]),part(new THREE.ConeGeometry(.07,.36,8),'#ff8a2e',[3.7,1.35,-1.1],[PI/2,0,0]),part(ball,'#20243c',[3.55,1.48,-1.2],[0,0,0],[.05,.05,.04]),part(ball,'#20243c',[3.85,1.48,-1.2],[0,0,0],[.05,.05,.04]),part(ring(.4,.09,20),'#ff4d6e',[3.7,1.02,-1.6],[PI/2,0,0])],
  [N(5,i=>box(i%2?'#a8a288':'#98927a',0,.5+i*1,-5,11-i*2,1,2.4)),box('#5a5648',0,1.2,-3.75,1.6,2.4,.1),bush(-4,-2,'#3fae58'),bush(4.1,-2.2,'#4fb85a'),bush(-2.6,-3.2,'#46a850'),N(4,i=>[bar('#7a5230',[-4.8+i*3.2,0,-4.2],[-4.4+i*3.2,6.6,-4.2],.2,8),N(7,j=>leaf(-4.4+i*3.2,6.6,-4.1,j%2?'#3fae58':'#58c060',j/7*TAU,1.9))]),N(2,i=>[box('#c8b890',i*7.4-3.7,.8,-1.5,.9,1.6,.8),part(ball,GOLD,[i*7.4-3.7,1.9,-1.5],[0,0,0],[.36,.36,.36])])],
  [cane(-4,-2.4,3.2),cane(3.2,-3,4,'#59c0f0'),lolly(-2.6,-3.4,3.6,'#ffc62e'),lolly(4.8,-2.4,2.8,'#a45cf0'),lolly(1.9,-4.4,5,'#ff7fb8'),N(6,i=>part(new THREE.ConeGeometry(.55,.9,18),['#ff9ac8','#b8f0c8','#ffe07a'][i%3],[-5+i*2+noise(i),.45,-1.9-noise(i+.5)*2])),part(ball,'#ffd0e8',[-3.6,.0,-4.6],[0,0,0],[2.6,2.1,1.4]),part(ball,'#ffffff',[-3.6,1.5,-4.4],[0,0,0],[1.5,.8,1.1]),part(ball,'#ff4d6e',[-3.6,2.45,-4.3],[0,0,0],[.32,.32,.32])]].map((g,k)=>{const m=mesh(g);m.position.x=k*GAP;m.frustumCulled=false;return m});
const GROUND=['#8fd060','#d8a066','#eef6ff','#7aa850','#ffc0dc'].map(c=>new THREE.Color(c)),SKY=[['#c8f0a0','#6ac8f0','#e4f8c8'],['#f0c890','#f0c890','#f8dcb0'],['#d8ecff','#58a8f0','#e8f6ff'],['#8ac070','#3a9a90','#c8e8a0'],['#ffc0dc','#a88af0','#ffe0f0']].map(l=>l.map(c=>new THREE.Color(c)));
const lawn=N(7,i=>{const k=clamp(i-1,0,4),m=new THREE.Mesh(new THREE.PlaneGeometry(i===0||i===6?30:GAP,24).rotateX(-PI/2),new THREE.MeshStandardMaterial({roughness:.9,color:GROUND[k],map:texture(canvas(256,256,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,256,256);x.fillStyle='rgba(0,0,0,.055)';if(k===1)for(let j=0;j<8;j++)x.fillRect(0,j*32,256,j%2?32:3);else for(let j=0;j<40;j++){x.beginPath();x.arc(noise(j+k*50)*256,noise(j+.5+k*50)*256,4+noise(j+.2)*9,0,TAU);x.fill()}}),true)}));m.material.map.repeat.set((i===0||i===6?30:GAP)/4.5,24/4.5);m.position.set(i===0?-GAP/2-15:i===6?4*GAP+GAP/2+15:(i-1)*GAP,0,4);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m});

/* ---------- the blocks of the five towers, and their branches ---------- */
const face=(m)=>[part(ball,'#ffffff',[-.28,.1,.74],[0,0,0],[.13,.15,.05]),part(ball,'#ffffff',[.28,.1,.74],[0,0,0],[.13,.15,.05]),part(ball,'#20243c',[-.28,.09,.785],[0,0,0],[.06,.08,.03]),part(ball,'#20243c',[.28,.09,.785],[0,0,0],[.06,.08,.03]),box('#3a3428',0,-.17,.75,.42,.09,.04)];
const BLOCK=[[part(slab(BW,BH-.04,BW,.12,.05),'#7ccc58'),part(slab(BW+.08,.12,BW+.08,.05,.03),'#4a9a34',[0,BH/2-.08,0]),part(slab(BW+.08,.12,BW+.08,.05,.03),'#4a9a34',[0,-BH/2+.08,0]),N(3,i=>box('#a0e07a',-.45+i*.45,0,.757,.09,.42,.02))],
  [box('#ffffff',0,.33,0,BW,.1,BW),box('#ffffff',0,-.33,0,BW,.1,BW),box('#ffffff',-.7,0,0,.1,.74,BW),box('#fff3d8',.04,0,0,BW-.12,.58,BW-.1),N(4,i=>box('#e4d4b0',.05,-.18+i*.12,.71,BW-.2,.02,.02))],
  [part(slab(BW,BH-.04,BW,.16,.06),'#a8dcff'),part(slab(BW-.3,BH-.36,.1,.1,.03),'#d8f2ff',[0,0,.74]),box('#ffffff',-.36,.14,.8,.3,.08,.02,0,.5),part(ball,'#ffffff',[0,BH/2-.04,0],[0,0,0],[.72,.1,.72])],
  [part(slab(BW,BH-.04,BW,.1,.05),'#b8b090'),box('#8a8468',0,BH/2-.1,0,BW+.06,.1,BW+.06),face(),part(ball,'#58a850',[-.6,.3,.7],[0,0,0],[.2,.1,.1])],
  [part(slab(BW,BH*.42,BW,.12,.06),'#e8a860',[0,-.24,0]),part(slab(BW-.06,BH*.24,BW-.06,.1,.04),'#ffffff',[0,.02,0]),part(slab(BW,BH*.34,BW,.12,.06),'#ff8fc0',[0,.24,0]),N(9,i=>box(PAL[i%6],-.55+(i%5)*.27,.2+(i>4)*.1,.765,.12,.045,.03,0,i))]];
const blocks=BLOCK.map((g,k)=>many(join(g),k===1?paint({roughness:.7}):solid,17)),goldB=many(join([part(slab(BW+.02,BH-.03,BW+.02,.12,.06),GOLD),part(starG(.27,.08),'#ffffff',[0,0,.8])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,emissive:'#ff9a00',emissiveIntensity:.25}),6),crackM=many(join([box('#3a3040',-.2,.1,.8,.05,.42,.02,0,.6),box('#3a3040',.05,-.1,.8,.05,.4,.02,0,-.5),box('#3a3040',.3,.12,.8,.05,.44,.02,0,.7),part(slab(.5,.5,.06,.1,.02),'#8a94a8',[.0,0,.76])]),solid,6,false);
// branches point to the right; the left ones are turned
const ARM=[[bar('#a8703f',[.6,0,0],[2.2,.12,0],.15,10),bar('#a8703f',[1.6,.08,0],[2,.5,0],.07,8),N(3,i=>part(ball,'#4fae4a',[2.05+i*.12,.35+i*.12-(i===2)*.34,.1*(i-1)],[0,0,.5+i*.4],[.34,.12,.18]))],
  [box('#ffd35a',1.45,0,0,1.8,.16,.62),N(8,i=>box('#6a4a10',.7+i*.2,.0,.32,.03,i%2?.08:.13,.02)),part(ball,'#ff5a4d',[2.3,0,0],[0,0,0],[.17,.17,.34])],
  [part(new THREE.ConeGeometry(.3,1.7,9).rotateZ(-PI/2),'#8fd0ff',[1.5,0,0]),part(new THREE.ConeGeometry(.2,1.2,8).rotateZ(-PI/2),'#d8f4ff',[1.25,.16,.18]),N(3,i=>part(new THREE.ConeGeometry(.08,.26,7),'#c8ecff',[.95+i*.35,-.27+i*.04,0],[PI,0,0]))],
  [part(slab(1.5,.42,.6,.1,.05),'#a8a080',[1.4,0,0]),part(ball,'#c8c0a0',[2.1,.02,0],[0,0,0],[.36,.36,.36]),part(ball,'#ff5a4d',[2.2,.1,.32],[0,0,0],[.09,.09,.05]),part(ball,'#ff5a4d',[2.0,.1,.33],[0,0,0],[.09,.09,.05]),leaf(1.3,.2,.2,'#4fb85a',2.2,.7),leaf(1.3,.2,.2,'#3fae58',1.2,.7)],
  [N(7,i=>part(rod(.15,.15,.23,12).rotateZ(PI/2),i%2?'#ffffff':'#ff4d6e',[.75+i*.22,0,0])),N(5,i=>{const a=PI*(i+.5)/5;return part(ball,i%2?'#ff4d6e':'#ffffff',[2.2+Math.sin(a)*.3,-.3+Math.cos(a)*.3,0],[0,0,0],[.17,.17,.17])})]].map(g=>many(join(g),solid,16));

/* ---------- five animals ---------- */
const eyes=(x,y,z,s=.09)=>[-1,1].flatMap(i=>[part(ball,'#20243c',[x*i,y,z],[0,0,0],[s,s*1.2,s*.5]),part(ball,'#ffffff',[x*i+.025,y+.04,z+s*.4],[0,0,0],[s*.35,s*.35,s*.2])]),two=(f)=>[-1,1].map(f);
const PETS=[
  [part(ball,'#ffffff',[0,.52,0],[0,0,0],[.52,.52,.46]),part(ball,'#ffffff',[0,1.22,0],[0,0,0],[.5,.43,.43]),two(s=>[part(ball,'#2a2a3a',[s*.36,1.58,0],[0,0,0],[.16,.16,.1]),part(ball,'#2a2a3a',[s*.2,1.24,.36],[0,0,s*.5],[.14,.17,.07]),part(ball,'#2a2a3a',[s*.3,.12,.24],[0,0,0],[.2,.15,.28]),part(ball,'#ffffff',[s*.19,1.26,.42],[0,0,0],[.055,.065,.03])]),part(ball,'#2a2a3a',[0,1.1,.42],[0,0,0],[.08,.05,.05]),part(ball,'#2a2a3a',[0,.86,0],[0,0,0],[.46,.16,.4])],
  [part(ball,'#ff9a4a',[0,.5,0],[0,0,0],[.44,.5,.42]),part(ball,'#fff0dc',[0,.45,.2],[0,0,0],[.3,.36,.26]),part(ball,'#ff9a4a',[0,1.16,0],[0,0,0],[.46,.4,.4]),two(s=>[part(new THREE.ConeGeometry(.17,.32,4),'#ff9a4a',[s*.28,1.58,0],[0,0,-s*.25]),part(new THREE.ConeGeometry(.09,.2,4),'#ffc0b0',[s*.28,1.56,.07],[0,0,-s*.25]),part(ball,'#ff9a4a',[s*.22,.1,.28],[0,0,0],[.15,.12,.22]),bar('#ffffff',[s*.2,1.06,.36],[s*.62,1.1,.3],.012,4),bar('#ffffff',[s*.2,1.0,.36],[s*.6,.96,.3],.012,4)]),eyes(.17,1.22,.36),part(ball,'#ff7a90',[0,1.1,.41],[0,0,0],[.05,.035,.04]),bar('#ff9a4a',[.3,.2,-.3],[.7,.7,-.35],.09),bar('#ff9a4a',[.7,.7,-.35],[.62,1.15,-.35],.08),N(3,i=>box('#e2702a',(i-1)*.12,1.5,.16,.06,.16,.1))],
  [part(ball,'#2a3a5a',[0,.66,0],[0,0,0],[.5,.66,.46]),part(ball,'#ffffff',[0,.58,.16],[0,0,0],[.38,.52,.36]),part(ball,'#2a3a5a',[0,1.32,0],[0,0,0],[.41,.38,.38]),two(s=>[part(ball,'#ffffff',[s*.15,1.3,.24],[0,0,0],[.17,.2,.14]),part(ball,'#2a3a5a',[s*.52,.7,0],[0,0,s*.35],[.1,.38,.2]),part(ball,'#ffa02e',[s*.2,.05,.2],[0,0,0],[.18,.07,.26])]),eyes(.15,1.34,.35,.065),part(new THREE.ConeGeometry(.1,.24,8),'#ffa02e',[0,1.22,.46],[PI/2,0,0]),part(ring(.36,.08,20),'#ff5a4d',[0,1.02,0],[PI/2,0,0])],
  [part(ball,'#9a5a34',[0,.5,0],[0,0,0],[.42,.5,.38]),part(ball,'#f0c898',[0,.46,.18],[0,0,0],[.28,.36,.24]),part(ball,'#9a5a34',[0,1.18,0],[0,0,0],[.44,.42,.4]),part(ball,'#f0c898',[0,1.1,.2],[0,0,0],[.33,.28,.25]),two(s=>[part(ball,'#9a5a34',[s*.46,1.2,0],[0,0,0],[.17,.19,.08]),part(ball,'#f0c898',[s*.46,1.2,.05],[0,0,0],[.11,.13,.06]),part(ball,'#f0c898',[s*.14,1.26,.27],[0,0,0],[.15,.16,.12]),part(ball,'#9a5a34',[s*.24,.1,.26],[0,0,0],[.15,.12,.24]),bar('#9a5a34',[s*.36,.75,.1],[s*.5,.3,.3],.09)]),eyes(.14,1.28,.38,.065),part(ball,'#7a4024',[0,1.02,.45],[0,0,0],[.12,.03,.03]),part(ball,'#ffd23a',[0,.66,.44],[0,0,.7],[.09,.27,.08])],
  [part(ball,'#58c8a8',[0,.52,0],[0,0,0],[.46,.54,.44]),part(ball,'#fff0b8',[0,.46,.2],[0,0,0],[.32,.42,.28]),part(ball,'#58c8a8',[0,1.22,0],[0,0,0],[.47,.42,.42]),part(ball,'#7adcc0',[0,1.08,.32],[0,0,0],[.28,.19,.2]),two(s=>[part(new THREE.ConeGeometry(.09,.3,8),'#ffe07a',[s*.2,1.68,0],[0,0,-s*.3]),part(ball,'#ff9ac0',[s*.6,.92,-.14],[0,s*.4,s*.7],[.36,.2,.05]),part(ball,'#58c8a8',[s*.24,.1,.26],[0,0,0],[.17,.13,.25]),part(ball,'#2f8a74',[s*.08,1.12,.51],[0,0,0],[.03,.03,.02])]),eyes(.19,1.32,.35,.1),N(4,i=>part(new THREE.ConeGeometry(.09,.2,6),'#ff9ac0',[0,1.5-i*.3,-.42+i*-.03],[-1,0,0]))]].map(g=>{const m=mesh(g);m.visible=false;return m});
const PNAME=['panda','cat','penguin','monkey','baby dragon'];
const rays=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),4,false),warn=many(new THREE.ConeGeometry(.2,.36,3).rotateX(PI),new THREE.MeshBasicMaterial({color:'#ff4d4d'}),2,false),starM=many(starG(.17,.06),new THREE.MeshStandardMaterial({color:GOLD,emissive:'#ff9a00',emissiveIntensity:.4}),6,false);

/* ---------- the student's moves ---------- */
const UP=.37;let low=0;   // UP: how far above the middle of its block a branch sits. low: how far the student ducks under one
const guard=(q,t)=>pose(q,{hip:[0,-.035-low*.13+Math.sin(t*6)*.005,-low*.04],hips:[4+low*14,18,0],chest:[10+low*26,14,0],head:[-6+low*8,-12,0],armL:{u:[.3,-.6,.6],f:[-.05,.5,.8]},armR:{u:[-.34,-.72,.4],f:[-.02,.35,.8]},legL:{at:[.13,.068,.14],knee:[.25,0,1],out:14},legR:{at:[-.14,.068,-.12],knee:[-.3,0,1],out:30}}),hitR=(q,t)=>pose(q,{hip:[0,-.05-low*.12,.05-low*.04],hips:[6+low*14,36,0],chest:[14+low*22,48,0],head:[-6+low*8,0,0],armL:{u:[.45,-.65,.1],f:[.1,.45,.6]},armR:{u:[-.05,-.12,1],f:[.05,.0,1]},legL:{at:[.13,.068,.17],knee:[.25,0,1],out:14},legR:{at:[-.14,.075,-.14],knee:[-.3,0,1],out:30,pitch:14}}),hitL=(q,t)=>pose(q,{hip:[0,-.05-low*.12,.05-low*.04],hips:[6+low*14,-14,0],chest:[14+low*22,-34,0],head:[-6+low*8,0,0],armL:{u:[.05,-.12,1],f:[-.05,.0,1]},armR:{u:[-.45,-.65,.1],f:[-.1,.45,.6]},legL:{at:[.13,.068,.14],knee:[.25,0,1],out:14},legR:{at:[-.14,.068,-.12],knee:[-.3,0,1],out:30}}),leap=(q,t)=>pose(q,{hip:[0,-.05,0],hips:[14,0,0],chest:[18,0,0],head:[-6,0,0],armL:{u:[.6,.1,.4],f:[.3,.6,.4]},armR:{u:[-.6,.1,.4],f:[-.3,.6,.4]},legL:{at:[.12,.16,.08],knee:[.2,0,1],pitch:20},legR:{at:[-.12,.12,-.1],knee:[-.2,0,1],pitch:30}}),bonked=(q,t)=>pose(q,{hip:[0,-.09,0],hips:[8,0,Math.sin(t*9)*4],chest:[16,0,Math.sin(t*9)*8],head:[16,0,Math.sin(t*9+1)*12],armL:{u:[.55,-.5,.4],f:[-.15,.85,.1]},armR:{u:[-.55,-.5,.4],f:[.15,.85,.1]},legL:{at:[.16,.068,.05],knee:[.3,0,1],out:18},legR:{at:[-.16,.068,-.05],knee:[-.3,0,1],out:18}});
let camX=null,camY=0,drop=0,sx=-SX,jumpT=1,fromX=-SX,hand=0,hitT=0,shake=0,ext=0,fly=[],yaw=PI/2,petJ=0,barC='',walkFrom=0,overX=0;
function fresh(G){wire();camX=null;drop=0;sx=fromX=-SX;jumpT=1;hitT=shake=ext=petJ=0;fly=[];yaw=PI/2;if(me)me.move='';const b=$('timebar');if(b)b.style.opacity=1}

/* ---------- one moment ---------- */
function draw(G,dt,t){const p=me,asp=camera.aspect,wide=asp>1,over=G.phase==='over'&&!title,won=over&&G.won,H=Math.max(8.6,6.4/asp),W=H*asp,d=H/2/Math.tan(16*PI/180);if(over)ext+=dt;shake=Math.max(0,shake-dt*4);hitT=Math.max(0,hitT-dt);drop*=Math.exp(-dt*22);if(drop<.004)drop=0;
  const k=G.k,cx0=k*GAP,mode=G.mode,save=mode==='save'||won,ST=won?SHOW+ext:G.T,walk=mode==='walk',wk=walk?ease(G.T/1.7):0;
  const goal=(walk?mix((k-1)*GAP,cx0,wk):cx0)+(wide?0:0),gy=H/2-(wide?1.15:H*.2);if(camX===null){camX=goal;camY=gy}camX=walk?goal:camX+(goal-camX)*(1-Math.exp(-dt*9));camY=gy;const s=CALM?0:shake*.12;camera.position.set(camX+J(s),camY+1.5+J(s),d);camera.lookAt(camX,camY,-.3);
  const a=clamp(Math.floor(camX/GAP+.0),0,4),b=Math.min(4,a+1),u=ease(clamp(camX/GAP-a)*1.6-.3);for(const[n,i]of[['a',0],['b',1],['c',2]])skyM.uniforms[n].value.copy(SKY[a][i]).lerp(SKY[b][i],u);sky.visible=true;PLACE.forEach((m,i)=>m.visible=Math.abs(i*GAP-camX)<W/2+7);sun.target.position.set(camX,3,0);sun.position.set(camX-5,16,11);hemi.intensity=1.9;sun.intensity=2.3;
  const x0=cx0;
  // the towers: this one, and the next ones that wait
  const put=(l,tk,X,D)=>{for(let i=0;i<l.length&&i<15;i++){const q=l[i],y=BH*(i+.5)+D,w=drop?Math.sin(i*1.3+t*30)*drop*.03:0;if(q.gold)goldB.put(X+w,y,0);else blocks[tk].put(X+w,y,0,0,0,0,1,1,1,tk===1?col2(q.id):WHITE);if(q.hard>1)crackM.put(X+w,y,0,0,0,0,1);if(q.arm)ARM[tk].put(X+w,y+UP,0,0,q.arm<0?PI:0,0,1)}};
  put(G.blocks,k,x0,drop);
  for(let i=k+1;i<5&&i<k+3;i++)if(Math.abs(i*GAP-camX)<W/2+3)for(let j=0;j<15;j++)blocks[i].put(i*GAP,BH*(j+.5),0,0,0,0,1,1,1,i===1?col2(i*1000+j):WHITE);
  // the animal on top
  PETS.forEach((m,i)=>{m.visible=i===k||walk&&i===k-1;if(!m.visible)return;let X=i*GAP,Y=0,r=0,sq=1;if(i===k&&!save){const top=BH*G.blocks.length+drop;Y=top;m.visible=top<camY+H/2+1.5;r=Math.sin(t*2.6)*.05;if(mode==='chop'&&drop>.1)Y+=0;m.rotation.set(0,Math.sin(t*.9)*.3,r)}else{const T=i<k?9:ST,e=clamp(T/.45);X+=mix(0,.15,ease(e));Y=drop+Math.sin(e*PI)*.9;const h=T>.5?Math.abs(Math.sin(T*7)):0;Y+=h*.42;sq=1+(h-.3)*.12*(T>.5);m.rotation.set(0,Math.sin(T*3.4)*.35,0)}m.position.set(X,Y,0);m.scale.set(1.05/Math.sqrt(sq),1.05*sq,1.05/Math.sqrt(sq))});
  // blocks that were knocked out
  for(let i=fly.length;i--;){const f=fly[i];f.t+=dt;if(f.t>1.1){fly.splice(i,1);continue}f.vy-=24*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.y<.35&&f.vy<0){f.y=.35;f.vy*=-.4}f.r-=f.vx*dt*.7;const z=Math.min(1,(1.1-f.t)*3.5);if(f.gold)goldB.put(f.x,f.y,f.z,0,0,f.r,z);else blocks[f.k].put(f.x,f.y,f.z,0,0,f.r,z,z,z,f.k===1?col2(f.id):WHITE);if(f.arm)ARM[f.k].put(f.x,f.y,f.z,0,f.arm<0?PI:0,f.arm<0?-f.r:f.r,z)}
  // the student
  jumpT=Math.min(1,jumpT+dt/.1);let y=0,X;const want=G.side*SX;if(walk){const from=(k-1)*GAP+overX,to=x0-SX,e=clamp(G.T/1.7);X=mix(from,to,e);sx=-SX;fromX=-SX;jumpT=1}else{sx=mix(fromX,want,ease(jumpT));X=x0+sx;y=Math.sin(jumpT*PI)*.35;overX=sx}
  const near=jumpT<1?1:0,wantY=walk?PI/2:save?0:G.side<0?PI/2:-PI/2;yaw+=clamp(wantY-yaw,-dt*(jumpT<1?31:16),dt*(jumpT<1?31:16));p.at.position.set(X,y,walk?1.5*Math.sin(clamp(G.T/1.7)*PI):near?1.35*Math.sin(jumpT*PI):0);p.at.rotation.set(0,yaw,0);p.at.visible=true;
  {const q=G.blocks[1],under=mode==='chop'&&!title&&!over&&q&&q.arm===G.side?1:0;low+=clamp(under-low,-dt*9,dt*14)}
  if(walk&&G.T<1.7){const v=((GAP-SX-overX)/1.7)/SIZE;p.ph=(p.ph+K.gait(Math.max(v,.05)).f*dt)%1;act(p,'run',.25,dt,q=>K.run(q,{v,ph:p.ph,t,turn:0,push:0}))}
  else if(over&&!won||mode==='ouch')act(p,'ouch',.08,dt,q=>bonked(q,t));else if(save&&(won||G.T<SHOW-.4))act(p,'joy',.16,dt,q=>hooray(q,t));else if(save)act(p,'calm',.36,dt,q=>breathe(q,t));else if(jumpT<1)act(p,'leap',.05,dt,q=>leap(q,t));else if(hitT>0)act(p,'hit'+hand,.05,dt,q=>(hand?hitL:hitR)(q,t));else act(p,'guard',.14,dt,q=>guard(q,t));
  const hot=G.hot()&&!over&&!save||won;if(hot)rays.put(X,1.1,-.7,0,0,0,3.2+Math.sin(t*12)*.2,3.2,1,cF);if(hot&&dt&&Math.random()<.8)scrap(X+J(.6),1.2+J(.8),J(.4),Math.random()<.5?'#ffd23a':'#ff6a2e',1,.16,.4,0,0,1.6);
  if(mode==='ouch'||over&&!won)for(let i=0;i<4;i++){const q=i/4*TAU+t*5;starM.put(X+Math.cos(q)*.55,2.25+Math.sin(t*6+i)*.05,Math.sin(q)*.45,0,-q,0,1)}
  // the branch that comes next on this side
  if(mode==='chop'&&!title&&!over){const q=G.blocks[0]?.hard>1?null:G.blocks[1];if(q&&q.arm===G.side&&G.k<2)warn.put(x0+G.side*SX,2.62+Math.abs(Math.sin(t*9))*.12,.2,0,0,0,1)}
  const bar=$('timebar');if(bar){const show=!title&&!over&&(mode==='chop'||mode==='ouch');bar.style.opacity=show?1:0;const v=clamp(G.time);bar.firstChild.style.width=(v*100).toFixed(1)+'%';const c=v<.25?'#ff4d4d':v<.5?'#ffb02e':'#5fd04a';if(c!==barC)bar.firstChild.style.background=barC=c}}
const cF=new THREE.Color('#c86a20'),BC=PAL.map(c=>new THREE.Color(c)),col2=id=>BC[Math.floor(noise(id*1.7)*6)];

/* ---------- the music ---------- */
const TUNES=[{speed:124,key:0,lead:[0,2,4,7,9,7,4,2],bass:[0,-3,0,-5],shift:3,seed:3},{speed:130,key:5,lead:[0,4,7,4,2,5,9,5],bass:[0,2,-5,0],shift:2,seed:7},{speed:136,key:2,lead:[7,12,9,7,4,7,2,4],bass:[0,5,-3,-5],shift:5,seed:14},{speed:144,key:-3,lead:[0,3,5,7,10,7,5,3],bass:[0,-2,3,-4],shift:3,seed:19},{speed:152,key:4,lead:[12,7,9,4,7,12,14,12],bass:[0,5,-3,-5],shift:3,seed:25,voice:'square'}],tuneOf=G=>TUNES[G.k];

/* ---------- what the rules say happened ---------- */
const CHIP=[['#7ccc58','#4a9a34'],['#fff3d8','#ff5a4d'],['#d8f2ff','#8fd0ff'],['#b8b090','#8a8468'],['#ff8fc0','#ffffff']];
function strike(G,moved){if(moved){fromX=sx;jumpT=0}hand=1-hand;hitT=.11}
function happened(e,G){const x0=G.k*GAP;switch(e.k){
  case'save':drop=.5;say(`You saved the ${PNAME[G.k]}!`,`+${e.bonus}${e.heart?', and a heart back':''}`,2.2);chord([523,659,784,1047],.28,.13,.09);burst(x0,2,.4,46,6,.2);break;
  case'chop':{strike(G,e.moved);if(e.bonk)break;drop=BH;const d=G.side;fly.push({k:G.k,id:e.block.id,gold:e.block.gold,arm:e.block.arm,x:x0,y:BH/2,z:.1,vx:-d*(11+Math.random()*3),vy:4.5+Math.random()*3,vz:1.5+Math.random()*2,r:0,t:0});const n=Math.min(12,e.row%24);tone(170+n*8,80,.09,.3,'triangle');hiss(1500+n*60,500,.06,.2);for(let i=0;i<6;i++)scrap(x0+d*.6,.5,.6,CHIP[G.k][i%2],3,.14,.45,-d*2);if(e.block.gold){say('Gold!','+15');chord([1047,1319,1568],.12,.09,.05);burst(x0,1,.6,14,5,.16)}break}
  case'crack':strike(G,e.moved);tone(420,260,.09,.24,'square');hiss(2600,1200,.06,.2);for(let i=0;i<7;i++)scrap(x0+e.side*.6,.5,.7,'#c8d0e0',3,.13,.45);break;
  case'hot':say('Fists of fire!','Double points');chord([523,784,1047,1319],.16,.11,.05);break;
  case'hurt':shake=1;say(e.why==='time'?'Time is up!':'Bonk!',e.why==='time'?'Hit faster':'Watch the branches');tone(260,80,.25,.32,'triangle');hiss(900,250,.18,.26);for(let i=0;i<16;i++)scrap(x0+e.side*SX,2,.3,CHIP[G.k][i%2],4,.17,.7);break;
  case'back':break;
  
  case'walk':break;
  case'tower':say(TOWERS[G.k].n,`Save the ${PNAME[G.k]}!`,1.8);chord([392,523,659],.18,.12,.07);break;
  case'won':say('Everyone is safe!','300 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(x0,3,0,80,7,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.3);break}}
const lineOf=G=>G.won?'All five animals':G.mode==='save'?`The ${PNAME[G.k]} is safe`:`${G.blocks.length} block${G.blocks.length===1?'':'s'} to the ${PNAME[G.k]}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach||G.k>0||G.gone>12||G.mode!=='chop')return'';const q=G.blocks[1];if(q&&q.arm===G.side)return'A branch! Change sides';return touchy()?'Tap left or right of the tower':'Left and right arrow, or click left and right'};
const infoOf=G=>`${G.saved} animal${G.saved===1?'':'s'} saved, ${G.hits} hits, ${G.longest} in a row`;
const overOf=G=>G.won?'You are a hero!':'Your fists need a rest!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.chopBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.chopBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.CHOP={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
