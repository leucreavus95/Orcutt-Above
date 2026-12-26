/* The look, the sound and the controls of Candle Spin. What happens (the turning, the throws, the clashes) is decided in candle-rules.js; this draws it.
   A birthday cake turns on an axle like a wheel, its top toward the camera; the student stands under it and throws candles up into its edge. Five parties. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260709';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260709';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260709';
import * as K from './rumble-pose.js?v=202612260709';
import {newGame,PARTIES,PER,LAST,FLY} from './candle-rules.js?v=202612260709';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.candleBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.candleMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.candleMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.5,RC=1.55,CY=4.62,HX=0,HY=1.6,LONGC=.78,SX=.42;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-3,near:1,far:40});

/* ---------- the cakes: round, seen from above, the top toward the camera ---------- */
const disc=(c,r,z,d,n=48)=>part(rod(r,r,d,n),c,[0,0,z],[PI/2,0,0]),N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));
const icing=(c,r,a,n,z,d=.09)=>{const s=new THREE.Shape();for(let i=0;i<=120;i++){const q=i/120*TAU,e=r+a*Math.sin(q*n)+a*.4*Math.sin(q*n*2+1);s[i?'lineTo':'moveTo'](Math.cos(q)*e,Math.sin(q)*e)}return part(new THREE.ExtrudeGeometry(s,{depth:d,bevelThickness:.04,bevelSize:.04,bevelSegments:2,curveSegments:1}),c,[0,0,z])};
const cherry=(x,y,z,r)=>[part(ball,'#e2263a',[x,y,z],[0,0,0],[r,r,r]),part(ball,'#ffb0b8',[x-r*.35,y+r*.4,z+r*.8],[0,0,0],[r*.18,r*.24,r*.1]),bar('#4a9a3a',[x,y+r*.6,z+r*.4],[x+r*.9,y+r*2.1,z+r*.6],.022,6),part(ball,'#4fae4a',[x+r*1.25,y+r*1.9,z+r*.6],[0,0,-.4],[r*.5,r*.22,r*.1])],starlet=(c,x,y,z,r)=>part(starG(r*1.15,.05),c,[x,y,z+.02]),bits=(l,n,r0,r1,z)=>N(n,i=>{const q=noise(i*3+n)*TAU,r=mix(r0,r1,Math.sqrt(noise(i*7+n)));return part(new THREE.CapsuleGeometry(.024,.09,3,6),l[i%l.length],[Math.cos(q)*r,Math.sin(q)*r,z],[0,0,noise(i)*3])});
const flat=(c,pts,z,d=.05)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>s[i?'lineTo':'moveTo'](a,b));return part(new THREE.ExtrudeGeometry(s,{depth:d,bevelThickness:.02,bevelSize:.02,bevelSegments:1}),c,[0,0,z])};
const smile=(z,s=1,c='#4a2438')=>[...[-1,1].map(q=>[part(ball,c,[q*.3*s,.14*s,z],[0,0,0],[.085*s,.12*s,.05]),part(ball,'#ffffff',[q*.3*s+.025,.19*s,z+.045],[0,0,0],[.03*s,.04*s,.02]),part(ball,'#ff8fa8',[q*.5*s,-.08*s,z-.01],[0,0,0],[.12*s,.08*s,.03])]),part(ring(.17*s,.032*s,20,PI),c,[0,-.04*s,z],[0,0,PI])];
const CAKES=[
  // the five cakes for every day
  [disc('#ffd9a8',RC,-.02,.7),disc('#ff9fb8',RC+.01,-.02,.12),icing('#fff4f6',RC-.1,.06,12,.33),...N(9,(i,q)=>cherry(Math.cos(q)*1.17,Math.sin(q)*1.17,.5,.13)),bits(PAL,40,.62,1,.47),smile(.48)],
  [disc('#f2b05a',RC,-.02,.7),disc('#fff4d8',RC+.01,-.02,.12),icing('#ffe66a',RC-.12,.05,16,.33),...N(8,(i,q)=>[...N(6,(j,w)=>part(ball,'#ffffff',[Math.cos(q)*1.12+Math.cos(w)*.12,Math.sin(q)*1.12+Math.sin(w)*.12,.5],[0,0,0],[.085,.085,.05])),part(ball,'#ff8a2e',[Math.cos(q)*1.12,Math.sin(q)*1.12,.53],[0,0,0],[.08,.08,.06])]),...N(8,(i,q)=>part(ball,'#5cc46a',[Math.cos(q+.39)*1.18,Math.sin(q+.39)*1.18,.48],[0,0,q+.39],[.14,.06,.04])),smile(.48)],
  [disc('#d8f0ff',RC,-.02,.7),disc('#2f9fe0',RC+.01,-.02,.14),icing('#58c4f0',RC-.12,.09,9,.33),icing('#a8e6ff',RC-.42,.07,9,.4),icing('#f4e2b0',.72,.03,7,.46),...N(6,(i,q)=>part(starG(.15,.05),'#ff8a5a',[Math.cos(q)*1.15,Math.sin(q)*1.15,.5],[0,0,q])),...N(6,(i,q)=>starlet('#ffffff',Math.cos(q+.52)*1.3,Math.sin(q+.52)*1.3,.46,.1)),smile(.6)],
  [disc('#7a4ad0',RC,-.02,.7),disc('#ff5fd0',RC+.01,-.02,.12),icing('#3a2a8a',RC-.1,.05,14,.33),...N(18,(i,q)=>part(ball,i%2?'#59f0ff':'#ff7fe0',[Math.cos(q)*1.24,Math.sin(q)*1.24,.47],[0,0,0],[.09,.09,.09])),...N(9,(i,q)=>part(starG(.11,.04),'#ffe58a',[Math.cos(q)*.95,Math.sin(q)*.95,.47],[0,0,q*2])),smile(.48,1,'#ffffff')],
  [disc('#6a3a24',RC,-.02,.7),disc('#ffd98a',RC+.01,-.02,.12),icing('#4a2616',RC-.1,.08,11,.33),...N(12,(i,q)=>i%2?starlet('#fff0dc',Math.cos(q)*1.16,Math.sin(q)*1.16,.48,.15):[part(ball,'#e2263a',[Math.cos(q)*1.16,Math.sin(q)*1.16,.52],[0,0,0],[.13,.13,.13]),bar('#5a8a3a',[Math.cos(q)*1.16,Math.sin(q)*1.16,.62],[Math.cos(q)*1.16+.08,Math.sin(q)*1.16+.14,.72],.014,5)]),bits(['#ffd98a','#ffffff'],26,.6,.95,.47),smile(.48,1,'#fff0dc')],
  // and the last one of each party: a doughnut, a watermelon, a pizza, a record and a golden cake
  [part(new THREE.TorusGeometry(1.03,.53,20,60),'#d99a56',[0,0,-.02]),(()=>{const s=new THREE.Shape(),h=new THREE.Path();for(let i=0;i<=120;i++){const q=i/120*TAU,a=1.42+.06*Math.sin(q*13),b=.6+.05*Math.sin(q*9);s[i?'lineTo':'moveTo'](Math.cos(q)*a,Math.sin(q)*a);h[i?'lineTo':'moveTo'](Math.cos(q)*b,Math.sin(q)*b)}s.holes.push(h);return part(new THREE.ExtrudeGeometry(s,{depth:.1,bevelThickness:.06,bevelSize:.05,bevelSegments:3,curveSegments:1}),'#ff7fb8',[0,0,.42])})(),bits(['#ffffff','#ffe14a','#59d8ff','#7cf06a'],60,.72,1.34,.61)],
  [disc('#2f9a4a',RC,-.02,.7),...N(14,(i,q)=>part(cube,'#1f6f38',[Math.cos(q)*RC,Math.sin(q)*RC,-.02],[0,0,q],[.05,.2,.7])),disc('#e8ffd8',RC-.1,.34,.06),disc('#ff4d5e',RC-.22,.37,.08),...N(22,(i,q)=>part(ball,'#3a1a24',[Math.cos(q*3.3)*mix(.72,1.18,noise(i)),Math.sin(q*3.3)*mix(.72,1.18,noise(i)),.42],[0,0,q*3.3-PI/2],[.045,.085,.03])),smile(.43)],
  [disc('#e0a050',RC,-.02,.42),part(ring(RC-.12,.17,60),'#d08f42',[0,0,.18]),disc('#e8432e',RC-.2,.2,.08),icing('#ffd35a',RC-.32,.05,10,.24,.04),...N(8,(i,q)=>part(rod(.2,.2,.06,24),'#c8322a',[Math.cos(q)*.95,Math.sin(q)*.95,.34],[PI/2,0,0])),...N(10,(i,q)=>part(ring(.08,.03,14),'#3a3a4a',[Math.cos(q+.3)*1.2,Math.sin(q+.3)*1.2,.33])),...N(14,(i,q)=>part(ball,'#3f9a4a',[Math.cos(q*2.7)*mix(.6,1.1,noise(i+5)),Math.sin(q*2.7)*mix(.6,1.1,noise(i+5)),.33],[0,0,q],[.1,.05,.03])),smile(.36)],
  [disc('#1f1a3a',RC,-.02,.5),...[1.45,1.3,1.15,1,.85].map(r=>part(ring(r,.02,64),'#5a4f9a',[0,0,.24])),disc('#ff4db8',.68,.25,.08),...N(20,(i,q)=>part(cube,['#59f0ff','#ffe14a','#ff7fe0','#7cf06a'][i%4],[Math.cos(q)*RC,Math.sin(q)*RC,-.02],[0,0,q],[.06,.24,.3])),smile(.32,1,'#ffffff')],
  [disc('#ffc62e',RC,-.12,.6),icing('#fff6dc',RC-.08,.07,16,.2),disc('#ffc62e',1.12,.42,.3),icing('#ffd35a',1.04,.05,12,.55),disc('#ffc62e',.72,.75,.24),icing('#fff6dc',.65,.03,9,.86,.05),...N(20,(i,q)=>part(ball,'#ff5a7a',[Math.cos(q)*1.32,Math.sin(q)*1.32,.32],[0,0,0],[.08,.08,.08])),...N(12,(i,q)=>part(ball,'#59b8ff',[Math.cos(q)*.88,Math.sin(q)*.88,.67],[0,0,0],[.07,.07,.07])),smile(.95,.9)]].map(l=>mesh(l,paint({roughness:.5}),true));
let words=null;const skinOf=c=>c.boss?5+Math.floor(c.i/PER):(c.i%PER+Math.floor(c.i/PER))%5;
// what holds the cake: a wooden rack on wheels
const rack=mesh([...[-1,1].map(s=>[bar('#c98a52',[s*1.5,.24,-.75],[0,CY+.2,-.75],.1,10),part(rod(.2,.2,.12,20),'#5a5f7a',[s*1.5,.2,-.75],[PI/2,0,0]),part(rod(.08,.08,.16,14),GOLD,[s*1.5,.2,-.72],[PI/2,0,0])]),bar('#a8703f',[-.98,1.7,-.75],[.98,1.7,-.75],.07),part(rod(.13,.13,1,16),'#8d95b0',[0,CY,-.5],[PI/2,0,0])]);

/* ---------- candles ---------- */
const stickG=join([part(rod(.062,.062,LONGC,12),'#ffffff',[0,LONGC/2,0]),bar('#fff6dc',[0,LONGC,0],[0,LONGC+.07,0],.012,5)]),swirlG=join(N(5,i=>part(ring(.062,.02,14),'#ffffff',[0,.11+i*.14,0],[PI/2+.45,0,0]))),sticks=many(stickG,paint({roughness:.4}),44),swirls=many(swirlG,paint({roughness:.4}),44,false),CC=['#ff5a7a','#2fa0ff','#23b26d','#a45cf0','#ff9a2e','#12b8c0'].map(c=>new THREE.Color(c)),GREY=new THREE.Color('#b8a0c0');
const flame=many(ball,new THREE.MeshBasicMaterial({color:'#ffc040',toneMapped:false}),44,false),flameIn=many(ball,new THREE.MeshBasicMaterial({color:'#fff6c8',toneMapped:false}),44,false),halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ff9a3a'}),44,false),smoke=many(ball,new THREE.MeshBasicMaterial({color:'#e8e0ec',transparent:true,opacity:.6,depthWrite:false}),44,false);
const berryM=many(join([part(ball,'#f0283c',[0,.16,0],[0,0,0],[.17,.2,.17]),part(ball,'#f0283c',[0,.28,0],[0,0,0],[.1,.12,.1]),...N(5,(i,q)=>part(ball,'#3fae4a',[Math.cos(q)*.1,.0,Math.sin(q)*.1],[0,-q,.5],[.1,.03,.05])),...N(10,(i,q)=>part(ball,'#ffe58a',[Math.cos(q*3)*.165,.08+i*.02,Math.sin(q*3)*.165],[0,0,0],[.014,.022,.014]))]),shiny,6);
function candle(x,y,z,rz,c,lit,t,id){sticks.put(x,y,z,0,0,rz,1,1,1,c);swirls.put(x,y,z,0,0,rz);if(lit<=0)return;const L=LONGC+.14,fx=x-Math.sin(rz)*L,fy=y+Math.cos(rz)*L,f=1+Math.sin(t*17+id*3)*.12,q=rz*.55;flame.put(fx-Math.sin(q)*.05,fy+Math.cos(q)*.05,z,0,0,q,.085*lit*f,.17*lit*(2-f),.085*lit);flameIn.put(fx-Math.sin(q)*.02,fy+Math.cos(q)*.02,z+.05,0,0,q,.045*lit,.085*lit,.045*lit);halo.put(fx,fy+.04,z+.02,0,0,0,.95*lit*f)}

/* ---------- the five parties ---------- */
const rooms=PARTIES.map(()=>{const g=new THREE.Group();scene.add(g);return g}),wall=(k,c,w=40,h=16)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:c,roughness:.95}));o.position.set(0,h/2-1,-4);o.receiveShadow=true;rooms[k].add(o);return o},ground=(k,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(40,18).rotateX(-PI/2),m);o.position.set(0,0,3);o.receiveShadow=true;rooms[k].add(o)},matte=o=>new THREE.MeshStandardMaterial({roughness:.8,...o}),put=(k,l,m=solid,cast=true)=>mesh(l,m,cast,rooms[k]);
const tiles=(a,b,n=8)=>{const t=texture(canvas(256,256,(x,w)=>{x.fillStyle=a;x.fillRect(0,0,w,w);x.fillStyle=b;x.fillRect(0,0,w/2,w/2);x.fillRect(w/2,w/2,w/2,w/2)}),true);t.repeat.set(20,9);return t};
const garland=(cs,y,z=-3.7,n=22,w=18,dip=.7)=>[...N(n,i=>{const u=(i+.5)/n,x=(u-.5)*w,v=(u*3)%1,Y=y-dip*Math.sin(v*PI);return flat(cs[i%cs.length],[[x-.3,Y],[x+.3,Y],[x,Y-.62]],z)}),...N(n*2,i=>{const f=u=>[(u-.5)*w,y-dip*Math.sin(((u*3)%1)*PI)+.02,z+.03];return bar('#ffffff',f(i/n/2),f(Math.min(.9999,(i+1)/n/2)-.0001),.02,4)})];
const sign=(txt,w,h,bg,fg,line)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({roughness:.9,map:texture(canvas(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.lineWidth=16;x.strokeStyle=line;x.strokeRect(8,8,W-16,H-16);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=H*.34+'px '+FONT;txt.forEach((q,i)=>x.fillText(q,W*(i?.86:.14),H*.5,W*.2))}))}));
const gift=(x,z,s,c,r)=>[box(c,x,s/2,z,s,s,s),box(r,x,s/2,z,s*.18,s*1.02,s*1.02),box(r,x,s/2,z,s*1.02,s*1.02,s*.18),part(ring(s*.16,s*.05,16),r,[x-s*.17,s*1.1,z],[0,0,.5]),part(ring(s*.16,s*.05,16),r,[x+s*.17,s*1.1,z],[0,0,-.5])];
const gifts=mesh([gift(-3.6,-1.4,1.1,'#ff5a7a','#ffe14a'),gift(-4.7,-.8,.8,'#2fa0ff','#ffffff'),gift(-3.75,-.35,.6,'#23b26d','#ffd23a'),gift(4,-1.6,1.2,'#a45cf0','#ffe14a'),gift(5.1,-.9,.8,'#ff9a2e','#ffffff')]);
// the small table with the candles that are left
const table=mesh([part(slab(2.3,.12,.8,.05,.03),'#ffffff',[0,.74,0]),...[-1,1].flatMap(s=>[-1,1].map(q=>part(rod(.045,.045,.7,8),'#c98a52',[s*.95,.35,q*.25]))),part(slab(2.16,.16,.5,.06,.03),'#ff8fb0',[0,.88,0])]);table.position.set(1.98,0,.7);
wall(0,'#ffe6b8');ground(0,matte({map:tiles('#f2c88a','#e8b878')}));put(0,[box('#ffffff',0,.35,-3.9,40,.7,.12),box('#c98a52',0,4.3,-3.92,9.4,4.3,.1),garland(['#ff5a7a','#ffc62e','#2fa0ff','#23b26d'],8.1)]);{const s=sign(['HAPPY','B-DAY!'],9,3.9,'#2f6a52','#f4fff4','#8a5a38');s.position.set(0,4.3,-3.8);rooms[0].add(s);words=s}
wall(1,'#9fdcf8');ground(1,matte({color:'#7ac85a'}));put(1,[N(26,i=>part(ball,['#4aa84e','#3f9a48','#58b858'][i%3],[-13+i*1.04,1.2,-3.5],[0,0,0],[.95,1.3+noise(i)*.4,.5])),N(18,i=>part(ball,['#ff8fb8','#ffe14a','#ffffff'][i%3],[-9+i*1.07,.9+noise(i)*1.1,-2.98],[0,0,0],[.13,.13,.06])),...[-6.6,6.4].map(x=>[part(rod(.22,.32,4,12),'#9a6238',[x,2,-3]),...[[0,5,1.6],[-1.2,4.4,1.1],[1.2,4.5,1.15],[.2,6,1.1]].map(([a,b,r])=>part(ball,'#58b04a',[x+a,b,-3],[0,0,0],[r,r*.85,r*.6]))]),garland(['#ffffff','#ff8fb8','#ffe14a'],7.6,-2.7),N(3,i=>[-.6,0,.65].map((a,j)=>part(ball,'#ffffff',[-4.5+i*4.6+a,6.7+i%2*.8,-3.85],[0,0,0],[.75-j*.12,.42,.08])))]);
wall(2,'#8fe6f0');ground(2,matte({map:tiles('#e8f8fa','#c8ecf2')}));put(2,[box('#2fa8dc',0,.35,-3.2,40,.7,1.4),N(40,i=>part(ball,'#d8f8ff',[-14+i*.72,.7+Math.sin(i*1.7)*.05,-2.6+noise(i)*.3],[0,0,0],[.3,.03,.05])),box('#ffffff',0,.36,-2.44,40,.74,.12),part(ring(.75,.3,30),'#ff5a7a',[-3.4,1,-3],[PI/2-.35,0,0]),part(ring(.8,.3,30),'#ffc62e',[3.6,1,-3.1],[PI/2-.4,.3,0]),...[-6,6.2].map((x,s)=>[...N(8,i=>part(rod(.17,.2,.62,10),i%2?'#c98a52':'#b87a45',[x+Math.sin(i*.2)*.25,.4+i*.6,-3.3])),...N(7,(i,q)=>part(ball,i%2?'#3fae5a':'#58c46a',[x+.3+Math.cos(q)*.95,5.15+Math.sin(q)*.35,-3.3],[0,0,Math.cos(q)>0?-.5:.5],[1,.17,.25]))]),part(ball,'#ffe14a',[4.2,7.2,-3.9],[0,0,0],[.95,.95,.05]),garland(['#ff9a2e','#ffffff','#ff5a7a'],8.2,-3.6)]);
wall(3,'#3a2472');ground(3,matte({color:'#2a1a58',roughness:.35}));const danceM=new THREE.MeshBasicMaterial({vertexColors:true}),dance=many(slab(1.35,.05,1.35,.02,.01).toNonIndexed(),new THREE.MeshBasicMaterial(),70,false);put(3,[N(9,i=>part(ring(.55+i%3*.22,.05,36),['#ff5fd0','#59f0ff','#ffe14a'][i%3],[-7.6+i*1.9,2.4+(i*2.7)%4.6,-3.85])),N(7,i=>part(starG(.35,.05),['#ffe14a','#ff5fd0','#59f0ff'][i%3],[-6.6+i*2.2,7.2-(i%2)*1.2,-3.85])),...[-5.6,5.6].map(x=>[box('#1a1236',x,1.6,-3,1.7,3.2,1),part(rod(.6,.6,.1,30),'#5a4f9a',[x,1,-2.46],[PI/2,0,0]),part(rod(.38,.38,.12,30),'#ff5fd0',[x,1,-2.44],[PI/2,0,0]),part(rod(.38,.38,.1,30),'#5a4f9a',[x,2.4,-2.46],[PI/2,0,0]),part(rod(.22,.22,.12,30),'#59f0ff',[x,2.4,-2.44],[PI/2,0,0])])],danceM,false);
const mirror=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,3),new THREE.MeshStandardMaterial({color:'#e8e4ff',flatShading:true,roughness:.12,metalness:.3,emissive:'#6a5ab0',emissiveIntensity:.5}));mirror.position.set(-3.6,6.6,-1.6);rooms[3].add(mirror);
wall(4,'#1c2456');ground(4,matte({map:tiles('#6a6f92','#7a80a6')}));put(4,[N(14,i=>box(['#2c3674','#343f84','#27306a'][i%3],-12+i*1.85,1.2+noise(i)*2.2,-3.8,1.7,3.4+noise(i)*4.4,.2)),box('#8a90b8',0,.55,-3,40,1.1,.3),box('#a8aed0',0,1.13,-3,40,.12,.46)]);put(4,[N(14,i=>{const h=2.9+noise(i)*4.4;return N(Math.floor(h/.55)*3,j=>noise(i*9+j)>.42?box('#ffdf8a',-12.5+i*1.85+(j%3)*.5,1.5+Math.floor(j/3)*.55,-3.68,.24,.3,.03):[]).flat()}),part(ball,'#fff4d0',[-4.4,7.4,-3.7],[0,0,0],[.8,.8,.05]),N(30,i=>part(ball,'#ffffff',[-11+noise(i)*22,5.6+noise(i+.5)*4,-3.9],[0,0,0],[.035,.035,.02]))],new THREE.MeshBasicMaterial({vertexColors:true}),false);
const bulbs=many(ball,new THREE.MeshBasicMaterial({toneMapped:false}),30,false),bulbGlow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),30,false),balloons=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.42,.52,.42]),part(new THREE.ConeGeometry(.08,.12,10),'#ffffff',[0,-.56,0]),part(ball,'#ffffff',[-.15,.2,.33],[0,0,0],[.07,.11,.03])]),shiny,14),strings=many(rod(.012,.012,1,4),solid,14,false),NEON=['#ff5fd0','#59f0ff','#ffe14a','#7cf06a','#a45cf0'].map(c=>new THREE.Color(c)),BC=PAL.map(c=>new THREE.Color(c));

/* ---------- the student's moves ---------- */
let toss=0,falls=[],cakeX=0,bump=0,shake=0,puffs=[],hand=V(),blown=false,look0=0;
const ready=(q,t,k)=>{const b=Math.sin(t*2.6),u=ease(k);return pose(q,{hip:[0,-.014-u*.0+b*.003,0],chest:[-3-u*5,mix(6,-4,u),0],head:[-16-u*8,-6,0],armL:{u:[.45,-.85,.1],f:[.3,-.6,.55]},armR:{u:[mix(-.5,-.16,u),mix(-.35,.95,u),mix(.5,.14,u)],f:[mix(.02,.02,u),mix(.9,1,u),mix(.35,.05,u)]}})};
const blow=(q,t,k)=>{const a=ease(k*3),b=ease((k-.36)*7),w=b*Math.sin(t*40)*.004;return pose(q,{hip:[0,mix(.0,-.03,b),0],hips:[mix(-4,8,b),0,0],chest:[mix(-14*a,16,b),0,0],head:[mix(-30*a,-26,b)+w*90,0,0],armL:{u:[mix(.4,.5,a),-.75,mix(-.1,.35,b)],f:[-.3,.1,.8]},armR:{u:[mix(-.4,-.5,a),-.75,mix(-.1,.35,b)],f:[.3,.1,.8]}})};
const oops=(q,t)=>pose(q,{hip:[0,-.02,0],chest:[6,0,Math.sin(t*9)*2],head:[4,Math.sin(t*9)*14,0],armL:{u:[.62,.25,.35],f:[-.45,.75,.1]},armR:{u:[-.62,.25,.35],f:[.45,.75,.1]}});
function fresh(G){toss=bump=shake=0;falls=[];puffs=[];cakeX=0;if(me)me.move=''}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,wide=asp>1,H=Math.max(8.1,5.9/asp),d=H/2/Math.tan(16*PI/180),mode=title?'title':G.won?'won':G.phase==='over'?'lost':G.mode,p=me,k=title?0:G.party,cy=wide?3.4:4.15;shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.14;camera.position.set(J(s)+Math.sin(t*.3)*.15,cy+J(s)+.3,d);camera.lookAt(0,cy,-.3);
  rooms.forEach((q,i)=>q.visible=i===k);words.visible=wide;const night=k>2;hemi.intensity=night?1.45:2.1;hemi.color.set(k===3?'#e0c8ff':k===4?'#c8d4ff':'#ffffff');sun.intensity=night?1.5:2.1;sun.color.set(k===3?'#ffd0f4':'#fff2da');sun.target.position.set(0,2.5,-1);sun.position.set(-3.5,9.5,11);
  // balloons, and lights at the evening parties
  for(let i=0;i<10;i++){const e=i%2?1:-1,x=e*(3.7+(i>>1)*.62+noise(i)*.3),y=(i<4?4.4:5.3)+noise(i+3)*1.6+Math.sin(t*1.2+i)*.12,z=-2.4+noise(i+8)*.8;balloons.put(x,y,z,0,0,Math.sin(t+i)*.06,1,1,1,BC[(i+k)%6]);strings.put(x+Math.sin(t+i)*.02,y-1.55,z,0,0,0,1,2,1)}
  if(k===3){mirror.rotation.y=t*.8;for(let i=0;i<60;i++){const c=NEON[(i*7+Math.floor(t*2.2+noise(i)*3))%5],x=(i%12-5.5)*1.42,z=-2.2+Math.floor(i/12)*1.42;dance.put(x,.0,z,0,0,0,1,1,1,c)}for(let i=0;i<10;i++){const q=t*.5+i*.63;bulbGlow.put(Math.sin(q)*7,4+Math.cos(q*1.7+i)*3,-3.7,0,0,0,1.3,1.3,1,NEON[i%5])}}
  if(k===4)for(let i=0;i<26;i++){const u=(i+.5)/26,x=(u-.5)*17,y=7.6-Math.sin(((u*3)%1)*PI)*.9,c=BC[i%6];bulbs.put(x,y,-2.6,0,0,0,.1,.12,.1,c);bulbGlow.put(x,y,-2.5,0,0,0,.9+Math.sin(t*2+i)*.1,.9,1,c)}
  // the cake rolls in, turns, and rolls away
  bump=Math.max(0,bump-dt*7);const far=Math.max(9,H*asp*.5+3),out=mode==='clear'?ease((G.T-1.02)/.48):0;cakeX=title||mode==='lost'||mode==='won'?0:mode==='in'?-far*(1-ease(G.T/.5)):far*out;const gone=mode==='won',c=G.cake,sk=skinOf(c);CAKES.forEach((m,i)=>m.visible=i===sk&&!gone);rack.visible=!gone;rack.position.x=cakeX;const cm=CAKES[sk],by=CY+bump*.09,turn=title?t*.5:G.turn;cm.position.set(cakeX,by,0);cm.rotation.z=turn+(mode==='in'?-cakeX*.35:mode==='clear'?-cakeX*.35:0);const rot=cm.rotation.z;
  const lit=mode==='clear'?clamp(1-(G.T-.42)*8):1;if(!gone){G.candles.forEach((q,i)=>{const a=q.a+rot,x=cakeX+Math.cos(a)*(RC-.3),y=by+Math.sin(a)*(RC-.3);candle(x,y,0,a-PI/2,q.old?GREY:CC[q.c??=i%6],lit,t,i);if(lit<=0&&mode==='clear'&&G.T<1.2){const e=(G.T-.5)*1.3;smoke.put(cakeX+Math.cos(a)*(RC+.8)+Math.sin(t*5+i)*.06,by+Math.sin(a)*(RC+.8)+e,.1,0,0,0,.05+e*.13)}});
    for(const f of G.fruit)if(!f.got){const a=f.a+rot;berryM.put(cakeX+Math.cos(a)*(RC+.02),by+Math.sin(a)*(RC+.02),0,0,0,a-PI/2,1+Math.sin(t*4)*.04)}}
  // the candle that flies, the ones that fell, the ones that wait
  for(const f of G.fly){const u=clamp(f.t/FLY),y=mix(HY,by-RC+.3,u);candle(HX,y,0,0,CC[(G.need-G.left)%6],.5,t,9);sticks.n;}
  for(let i=falls.length;i--;){const f=falls[i];f.vy-=16*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.w*dt;if(f.y<-3){falls.splice(i,1);continue}candle(f.x,f.y,f.z,f.r,f.c,0,t,0)}
  const wait=title?5:mode==='in'||mode==='play'||mode==='lost'?G.left-G.fly.length:0;for(let i=0;i<wait-1;i++){sticks.put(1.98-.98+i*.196,.93,.7,0,0,0,.8,.62,.8,CC[(G.need-wait+1+i)%6]);swirls.put(1.98-.98+i*.196,.93,.7,0,0,0,.8,.62,.8)}
  // the student
  toss=Math.max(0,toss-dt/.2);p.at.position.set(SX,0,.35);p.at.rotation.y=-.12;const up=toss>.5?1-(toss-.5)*2*.0:toss*2;
  if(mode==='won')act(p,'joy',.2,dt,q=>hooray(q,t));else if(mode==='lost')act(p,'sad',.3,dt,q=>K.sad(q,t));else if(mode==='clear'&&G.T<1.05)act(p,'blow',.16,dt,q=>blow(q,t,G.T/1.05));else if(mode==='clear'||mode==='in')act(p,'joy',.2,dt,q=>hooray(q,t));else if(p.oops>0){p.oops-=dt;act(p,'oops',.12,dt,q=>oops(q,t))}else act(p,'aim',.17,dt,q=>ready(q,t,p.up=clamp((p.up||0)+(toss>.35?dt/.07:-dt/.16))));
  if(wait>0&&(mode==='play'||title)&&!(p.oops>0)&&toss<.3){p.at.updateMatrixWorld(true);p.st.bones.RightHand.getWorldPosition(hand);candle(hand.x-.02,hand.y-.06,hand.z+.06,0,CC[(G.need-wait)%6],title?.001:clamp((G.idle-2.5)*2),t,0)}
  goalLine.visible=!title&&G.teach&&G.n===0&&mode==='play';if(goalLine.visible){goalLine.position.set(0,(HY+LONGC+by-RC)/2+.08,0);goalLine.material.opacity=.45+Math.sin(t*6)*.25}sky.visible=false}
const goalLine=new THREE.Mesh(join(N(4,i=>part(ball,'#ffffff',[0,-.36+i*.24,0],[0,0,0],[.045,.045,.045]))),new THREE.MeshBasicMaterial({transparent:true,color:'#ffffff'}));scene.add(goalLine);

/* ---------- what the rules say happened ---------- */
// every candle plays the next note of the birthday song
const SONG=[10,10,12,10,15,14,10,10,12,10,17,15,10,10,22,19,15,14,12,20,20,19,15,17,15];
const tuneOf=G=>({speed:100+G.n*2,key:3,lead:[0,4,7,4,0,4,7,4,-1,2,7,2,-1,2,7,2],bass:[0,0,7,0],shift:0,seed:19});
function happened(e,G){switch(e.k){
  case'throw':toss=1;hiss(900,2600,.09,.12,1.2);break;
  case'stick':{bump=1;const n=SONG[e.note%SONG.length];tone(hz(n),hz(n),.42,.26,'triangle');tone(hz(n+12),hz(n+12),.3,.07,'sine');tone(130,60,.08,.22);if(e.close){say('What a squeeze!','+'+e.p)}for(let i=0;i<8;i++)scrap(J(.3),CY-RC-.05,.3,i%2?'#ffffff':'#ff9fb8',2.4,.09,.5,0,1,-1);break}
  case'berry':say('Strawberry!','+25');chord([988,1319],.16,.1,.05);for(let i=0;i<12;i++)scrap(J(.3),CY-RC-.1,.3,i%3?'#f0283c':'#5cc46a',3.4,.13,.6);break;
  case'clash':shake=1;me.oops=.6;falls.push({x:0,y:CY-RC-.9,z:.4,vx:1.6+Math.random()*1.6,vy:-1,r:0,w:-11,c:CC[(G.need-G.left)%6]});say('Clash!','Two candles must not touch');tone(700,200,.16,.25,'square');hiss(3000,900,.12,.25);break;
  case'hurry':say('Hurry!','Your candle is burning down');chord([660,660],.1,.12,.16);break;
  case'burnt':shake=.6;me.oops=.6;say('Too slow!','The candle burned down');tone(300,120,.3,.2,'triangle');hiss(2600,600,.4,.2);for(let i=0;i<12;i++)scrap(J(.3),HY+.4,.4,'#d8d0dc',1.6,.16,.8);break;
  case'clear':say(e.boss?'What a cake!':'All lit up!','+'+e.p);chord([523,659,784],.2,.12,.07);hiss(500,1600,.4,.3,.6,.42);setTimeout(()=>burst(cakeX,CY,.8,34,7),paused?0:620);break;
  case'cake':hiss(300,700,.4,.1,.8);if(e.boss)say('The last cake of the party',{0:'A giant doughnut!',1:'A watermelon!',2:'A birthday pizza!',3:'A record that spins!',4:'The golden cake!'}[Math.floor(e.i/PER)]);break;
  case'party':say(PARTIES[e.m].n,e.heart?'+100, and a heart back':'+100');chord([523,659,784,1047],.28,.12,.09);break;
  case'won':say('Best party ever!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(0,4,.5,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All the parties':innerWidth<560?`Party ${G.party+1}, ${Math.min(PER,G.n%PER+1)} of ${PER}`:`${PARTIES[G.party].n}, cake ${Math.min(PER,G.n%PER+1)} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.n===0)return G.stuck<1?P+' to throw a candle':G.left>0?'Leave some room between the candles':'';if(G.n===1&&G.mode==='play')return'The table shows how many candles are left';return''};
const infoOf=G=>`${G.n} cake${G.n===1?'':'s'}, best row of ${G.longest} candle${G.longest===1?'':'s'}, ${G.berries} strawberr${G.berries===1?'y':'ies'}`;
const overOf=G=>G.won?'Happy birthday to all!':'The party is over!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.candleBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.candleBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.CANDLE={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
