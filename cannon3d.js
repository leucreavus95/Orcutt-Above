/* The look, the sound and the controls of Curtain Cannon. What happens (the cannons, the flights, the landings) is decided in cannon-rules.js; this draws it.
   A school theater: a very long stage with sets cut from painted board, red curtains, footlights and an audience in the dark. x goes right along the stage. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260736';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260736';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260736';
import * as K from './rumble-pose.js?v=202612260736';
import {newGame,ACTS,PER,LAST,WAIT,MOUTH,spot,angle,actOf} from './cannon-rules.js?v=202612260736';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.cannonBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.cannonMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.cannonMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.45,MIDH=.72,TW=8,SKY=[['#2a7fc4','#8fd6f2'],['#1f8a6a','#c8f0a8'],['#5a3f9a','#ffb68a'],['#141a4a','#4a3f9a'],['#c23a5a','#ffd27a']],BAR=['#2f8bff','#ff7f3f','#a45cf0','#ff4d8a','#23b26d'].map(c=>new THREE.Color(c));
Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-4,near:1,far:44});

/* ---------- the theater ---------- */
const planks=texture(canvas(1024,512,(x,w,h)=>{x.fillStyle='#b97a45';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=0;i<4;i++){const a=(i*256+(r%2)*128+noise(r)*60)%w;x.fillStyle=['#b97a45','#c2834c','#ad6f3d','#bd7f4a'][Math.floor(noise(r*7+i)*4)];x.fillRect(a,r*64,256,64);x.fillStyle='rgba(60,28,10,.5)';x.fillRect(a,r*64,3,64)}for(let r=0;r<8;r++){x.fillStyle='rgba(60,28,10,.45)';x.fillRect(0,r*64,w,3)}for(let i=0;i<300;i++){x.fillStyle='rgba(70,34,14,.13)';x.fillRect(noise(i)*w,noise(i+.4)*h,30+noise(i+1)*120,2)}}),true);
const floorG=new THREE.PlaneGeometry(8,6).rotateX(-PI/2).translate(0,0,-1),floorM=many(floorG,new THREE.MeshStandardMaterial({map:planks,roughness:.7}),9,false,true);
const apron=many(join([box('#8a1f38',0,-.75,2.05,8,1.5,.14),box('#ffc62e',0,-.09,2.1,8,.18,.2),box('#ffc62e',0,-1.3,2.12,8,.1,.12),...Array.from({length:4},(_,i)=>[part(starG(.24,.05),'#ffc62e',[-3+i*2,-.7,2.14]),part(new THREE.SphereGeometry(.2,14,10,0,TAU,0,PI/2),'#5a5f7a',[-3+i*2,0,1.75],[PI/2-.9,0,0],[1,1,.8])])]),solid,9,false,true),lampF=many(join(Array.from({length:4},(_,i)=>part(ball,'#fff0b8',[-3+i*2,.05,1.72],[0,0,0],[.12,.1,.06]))),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),9,false),footGlow=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffb85a'}),36,false);
// cloth with folds: w wide, h high, hanging down from y 0
function cloth(w,h,n,c,deep=.16,bottom=x=>0){const g=new THREE.PlaneGeometry(w,h,n*8,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),u=(p.getY(i)+h/2)/h;p.setXYZ(i,x,-h*(1-u)+bottom(x)*(1-u),Math.sin((x/w+.5)*n*TAU)*deep*(1-.25*u))}g.computeVertexNormals();return part(g,c)}
const clothM=paint({roughness:.85,side:THREE.DoubleSide}),drapeG=join([cloth(1.9,11,5,'#b3203f',.14),part(rod(.62,.62,.16,20),GOLD,[0,-8,.02],[0,0,0],[1.45,1,.42])]),drapes=many(drapeG,clothM,12,true,true);
const swag=x=>Math.abs(Math.sin((x/4+.5)*PI))*-1.05,topG=join([cloth(4,1.5,6,'#c42848',.12,swag),(()=>{const g=cloth(4.02,.16,6,GOLD,.13);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-1.42+swag(p.getX(i)));return g})()]),tops=many(topG,clothM,12,false,true),highs=many(cloth(4,14,6,'#7d1430',.13),clothM,12,false,false);
const pull=[-1,1].map(s=>{const o=mesh([cloth(13,15,18,'#c42848',.2),box(GOLD,0,-14.9,.05,13,.3,.35)],clothM,false);o.position.set(0,-300,2.6);return o});
// the audience: heads in the dark, seen from behind
const HAIRS=['#6a4258','#8a5648','#4a3c74','#96603c','#54406a'],headG=join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.42,.5,.42]),part(new THREE.CapsuleGeometry(.36,.62,6,14).rotateZ(PI/2),'#cfa8b8',[0,-.92,.05],[0,0,0],[1,1.2,1])]),heads=many(headG,solid,130,false,false),puff=many(ball,solid,90,false,false),HC=HAIRS.map(c=>new THREE.Color(c)),seatM=many(slab(1.12,1.1,.2,.25,.05).toNonIndexed(),new THREE.MeshStandardMaterial({color:'#8a1c38',roughness:.8}),130,false,false);

/* ---------- the sets, cut from board and painted: eight metres of each act, repeated ---------- */
const F=(c,pts,z=0,d=.09)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>s[i?'lineTo':'moveTo'](a,b));return part(new THREE.ExtrudeGeometry(s,{depth:d,bevelThickness:.015,bevelSize:.015,bevelSegments:1}),c,[0,0,z])},O=(c,x,y,r,z=0,ry=r)=>part(rod(1,1,.09,32),c,[x,y,z],[PI/2,0,0],[r,1,ry]);
const strip=(c,f,z=0)=>{const p=[[-TW/2-.02,-.6]];for(let i=0;i<=64;i++){const x=-TW/2+i/64*TW;p.push([x,f(x)])}p.push([TW/2+.02,-.6]);return F(c,p,z)},w8=n=>x=>x/TW*TAU*n,wave=(h,a,n)=>x=>h+a*(1-Math.abs(Math.sin(w8(n)(x)/2))*2),hump=(h,a,n,o=0)=>x=>h+a*Math.abs(Math.sin(w8(n)(x)/2+o)),brace=(x,h,z=-.1)=>bar('#d8b083',[x,0,z],[x,h,z],.05);
const line=(f,c,z,t=.09)=>Array.from({length:48},(_,i)=>{const a=-TW/2+i/48*TW,b=a+TW/48;return bar(c,[a,f(a)-t,z],[b,f(b)-t,z],.045,6)});
const cloud=(x,y,s,c='#ffffff')=>[O(c,x,y,.5*s),O(c,x-.5*s,y-.1*s,.34*s,.02),O(c,x+.52*s,y-.12*s,.38*s,.02),box(c,x,y-.28*s,.02,1.35*s,.34*s,.09),bar('#e8dcc4',[x-.3*s,y,-.06],[x-.3*s,y+6,-.06],.012,4),bar('#e8dcc4',[x+.3*s,y,-.06],[x+.3*s,y+6,-.06],.012,4)],hangers=(x,y)=>bar('#e8dcc4',[x,y,-.06],[x,y+6,-.06],.014,4),face=(x,y,s,z)=>[O('#2a2038',x-.22*s,y+.08*s,.07*s,z),O('#2a2038',x+.22*s,y+.08*s,.07*s,z),part(ring(.2*s,.03*s,18,PI),'#2a2038',[x,y-.08*s,z+.05],[0,0,PI]),O('#ff9fb0',x-.38*s,y-.08*s,.08*s,z),O('#ff9fb0',x+.38*s,y-.08*s,.08*s,z)];
const wavesA=wave(1.25,.24,8),wavesB=wave(.72,.2,8),wavesC=wave(.34,.14,8);
const SETS=[
  // each act: what stands at the back, in the middle and in front, and what hangs from strings
  {b:[strip('#1f6fb8',wavesA),line(wavesA,'#bfe8ff',.12),box('#8a5230',.6,1.75,-.35,.14,.1,.1),F('#a8623a',[[-2.4,1.75],[2.3,1.75],[1.75,.7],[-1.8,.7]],-.35),box('#ffd9a0',-.05,1.62,-.24,4.3,.12,.05),...[-1.2,-.1,1].map(x=>O('#ffd23a',x,1.25,.17,-.25)),box('#8a5230',-.7,3.1,-.4,.12,2.9,.08),box('#8a5230',.9,2.85,-.4,.12,2.4,.08),F('#fff6e4',[[-1.65,2.15],[.15,2.15],[0,4],[-1.4,4]],-.32),F('#ff5a4d',[[-1.6,2.7],[.1,2.7],[.05,3.2],[-1.52,3.2]],-.3),F('#fff6e4',[[.35,2.1],[1.75,2.1],[1.55,3.5],[.5,3.5]],-.32),F('#ffc62e',[[-.7,4.5],[-.7,4.05],[.2,4.25]],-.38)],
   m:[strip('#2f8fd8',wavesB),line(wavesB,'#d8f4ff',.12),O('#3f5fb8',-2.2,.95,.95,-.25,.72),F('#3f5fb8',[[-3.1,1],[-3.75,1.9],[-3.2,1.65],[-2.75,1.95],[-2.8,.9]],-.25),O('#dff0ff',-1.95,.66,.6,-.2,.36),O('#ffffff',-1.6,1.12,.13,-.18),O('#1f2230',-1.57,1.12,.07,-.15),part(ring(.32,.035,16,PI*.8),'#bfe8ff',[-2.35,1.75,-.2],[0,0,.3]),part(ring(.32,.035,16,PI*.8),'#bfe8ff',[-1.85,1.75,-.2],[0,0,.7])],
   f:[strip('#58b4f0',wavesC),line(wavesC,'#ffffff',.12,.06)],h:[O('#ffd23a',1.9,4.9,.78),...Array.from({length:12},(_,i)=>F('#ffb82e',[[1.9+Math.cos(i/12*TAU-.12)*.86,4.9+Math.sin(i/12*TAU-.12)*.86],[1.9+Math.cos(i/12*TAU)*1.2,4.9+Math.sin(i/12*TAU)*1.2],[1.9+Math.cos(i/12*TAU+.12)*.86,4.9+Math.sin(i/12*TAU+.12)*.86]])),face(1.9,4.85,1.3,.08),hangers(1.5,5),hangers(2.3,5),cloud(-1.8,5.2,1),cloud(-3.5,4,.7)],sway:[.5,-.5,.32]},
  {b:[strip('#2a7a4a',hump(1.5,.9,6)),...[-2.6,1.5].map((x,j)=>[F('#9a6238',[[x-.16,0],[x+.16,0],[x+.3+j*.1,4],[x+.1,4]],-.2),...[-2.6,-1.9,-1.1,-.4,.3].map((a,i)=>F(i%2?'#3fae5a':'#2f9a50',[[x+.2,4],[x+.2+Math.cos(a+1.4)*.9,4.25+Math.sin(a+1.4)*.9],[x+.2+Math.cos(a+1.3)*1.7,4+Math.sin(a+1.3)*1.45],[x+.2+Math.cos(a+1.1)*.8,3.9+Math.sin(a+1.1)*.7]],-.14+i*.02)),O('#8a5230',x+.08,3.85,.13,.02),O('#8a5230',x+.34,3.8,.13,.02)])],
   m:[strip('#3f9a50',hump(.75,.6,8,.4)),O('#e8a45a',-1.6,1.55,.62,-.12,.56),O('#ffd9a0',-1.6,1.42,.4,-.06,.33),O('#e8a45a',-2.15,2,.2,-.14),O('#e8a45a',-1.05,2,.2,-.14),...Array.from({length:12},(_,i)=>O('#a85a2a',-1.6+Math.cos(i/12*TAU)*.72,1.58+Math.sin(i/12*TAU)*.68,.24,-.2)),face(-1.6,1.55,1.1,.0),F('#ff5a4d',[[2.2,1.7],[2.9,1.6],[3,2.4],[2.6,2.75],[2.25,2.5]],-.2),O('#ff5a4d',2.55,2.6,.36,-.18),F('#ffc62e',[[2.2,2.75],[1.75,2.5],[2.25,2.4]],-.12),O('#ffffff',2.45,2.7,.12,-.1),O('#1f2230',2.42,2.7,.06,-.06),F('#2f8bff',[[2.65,2.2],[3.1,1.4],[3,2.4]],-.12)],
   f:[strip('#5cc46a',hump(.22,.34,12)),...[-3,-.6,2].map((x,i)=>[...Array.from({length:6},(_,j)=>O(['#ff6fa8','#ffc62e','#ffffff'][i],x+Math.cos(j/6*TAU)*.17,.62+Math.sin(j/6*TAU)*.17,.12,.08)),O('#ff9a2e',x,.62,.1,.13)])],h:[...[-3.2,-1,1.4,3.3].map((x,i)=>{const n=7+i%2*3,l=[];for(let j=0;j<n;j++){const y=7.4-j*.34;l.push(part(ball,'#2f8f4a',[x+Math.sin(j*.9)*.12,y,0],[0,0,Math.sin(j)*.8],[.05,.2,.04]),part(ball,'#5cc46a',[x+Math.sin(j*.9)*.12+(j%2?.18:-.18),y,0],[0,0,j%2?-.9:.9],[.07,.2,.03]))}return l}),O('#ffe58a',.2,5.2,.6),hangers(.2,5.3)],sway:[.05,-.12,.1]},
  {b:[strip('#5c5488',x=>1.9+(Math.floor((x+4)/.5)%2?.28:0)),...[-2.7,1.4].map((x,j)=>[box('#6f66a0',x,2.2,-.12,1.5,4.4,.09),box('#6f66a0',x,4.5,-.12,1.8,.4,.1),...[-.7,0,.7].map(q=>box('#6f66a0',x+q,4.82,-.12,.4,.3,.1)),F(j?'#ff5a4d':'#2f8bff',[[x-.95,4.95],[x+.95,4.95],[x,6.3]],-.22),F('#ffc62e',[[x,6.3],[x+.7,6.55],[x,6.8]],-.2),bar('#ffd9a0',[x,6.2,-.18],[x,6.85,-.18],.03),O('#ffd98a',x,3.5,.27,-.04,.4),box('#ffd98a',x,3.25,-.04,.54,.5,.09),box('#4a4274',x,3.4,.02,.05,.9,.04)]),...Array.from({length:16},(_,i)=>box('#746ba6',-3.7+(i%8)+((i>>3)%2)*.4,.55+(i>>3)*.65,.1,.5,.2,.03))],
   m:[strip('#4a6a4a',hump(.4,.4,4)),F('#3fae6a',[[-.2,.2],[1.2,.3],[1.5,1.5],[2.3,2.3],[3.1,2.4],[3.2,1.9],[2.3,1.6],[2.5,.2]],-.12),O('#3fae6a',2.3,2.35,.5,-.1,.42),F('#3fae6a',[[2.4,2.65],[3.55,2.45],[3.6,2.1],[2.4,1.95]],-.1),O('#ffffff',2.4,2.5,.17,-.02),O('#1f2230',2.46,2.5,.08,.03),O('#1f2230',3.4,2.38,.04,-.02),...[0,1,2].map(i=>F('#ffc62e',[[1.0+i*.35,1.3+i*.45],[1.05+i*.35,1.75+i*.45],[1.4+i*.35,1.6+i*.45]],-.18)),F('#2f8f5a',[[.2,1.2],[-1.5,2.9],[-1.2,1.9],[-1.9,1.9],[-.9,1.2],[-1.3,.8],[.3,.6]],-.2),F('#ffa02e',[[3.6,2.3],[4.3,2.65],[4.05,2.35],[4.5,2.2],[4,2.1],[4.3,1.8]],-.08)],
   f:[strip('#6aa85a',hump(.2,.2,10)),...[-3.2,-1.4,.6,2.6].map(x=>[box('#d8b083',x,.4,.1,.12,.8,.06),box('#d8b083',x+.5,.4,.1,.12,.8,.06),box('#d8b083',x+.25,.55,.12,.9,.1,.05)])],h:[cloud(0,5.7,.9,'#ffd9e8'),cloud(3.6,4.6,.7,'#ffd9e8'),O('#fff0c8',-.7,4.2,.55),hangers(-.7,4.4)],sway:[0,.06,-.04]},
  {b:[strip('#8f8fc0',hump(1.1,.5,3)),...[-3,-1.2,1,2.9].map((x,i)=>[O('#7474a8',x,.75+i%2*.35,.36,.06,.2),O('#a8a8d8',x+.05,.72+i%2*.35,.28,.1,.13)]),box('#ffffff',-1.9,2.7,-.25,1.1,2.4,.09),F('#ff5a4d',[[-2.45,3.9],[-1.35,3.9],[-1.9,5.1]],-.25),F('#ff5a4d',[[-2.45,2.2],[-3.1,1.2],[-2.45,1.5]],-.25),F('#ff5a4d',[[-1.35,2.2],[-.7,1.2],[-1.35,1.5]],-.25),O('#2f8bff',-1.9,3.2,.33,-.15),O('#bfe8ff',-1.9,3.2,.24,-.1),box('#ffc62e',-1.9,1.75,-.15,1.1,.2,.05)],
   m:[strip('#b0b0dc',hump(.5,.4,5,.6)),...[-2.4,.2,3].map((x,i)=>[O('#8f8fc4',x,.55,.3,.06,.15)]),O('#7ce08a',2.2,1.55,.5,-.14,.6),box('#7ce08a',2.2,1,-.14,.7,.8,.09),bar('#7ce08a',[2,2,-.1],[1.8,2.55,-.1],.035),bar('#7ce08a',[2.4,2,-.1],[2.6,2.55,-.1],.035),O('#ffc62e',1.8,2.6,.1,-.12),O('#ffc62e',2.6,2.6,.1,-.12),O('#ffffff',2.2,1.7,.24,-.04),O('#1f2230',2.24,1.7,.12,.01),part(ring(.17,.03,16,PI),'#1f2230',[2.2,1.32,-.02],[0,0,PI])],
   f:[strip('#d0d0f4',hump(.18,.2,7)),...[-3,0,2.7].map(x=>O('#a8a8d8',x,.18,.24,.08,.1))],h:[O('#ff9a5a',2.3,5,.6),part(ring(.95,.07,40),'#ffe0a8',[2.3,5,.08],[1.25,.25,0]),hangers(2.3,5.2),...[-3.5,-.6,.6,3.6].map((x,i)=>[part(starG(.24,.06),'#ffe58a',[x,4+noise(i)*2,0],[0,0,noise(i*3)]),hangers(x,4.1+noise(i)*2)])],sway:[0,0,0]},
  {b:[...[0,1,2,3].map(i=>box(['#ffc62e','#ff9a3a','#ffc62e','#ff9a3a'][i],0,.5+i*.55,-i*.12,TW+.02,.56,.1)),...[0,1,2,3].flatMap(i=>Array.from({length:8},(_,j)=>part(ball,'#fff6d0',[-3.5+j,.55+i*.55,.06-i*.12],[0,0,0],[.09,.09,.05]))),...[-2,2].map((x,i)=>[...Array.from({length:12},(_,j)=>F(j%2?'#ff4d8a':'#ffffff',[[x,3.9],[x+Math.cos(j/12*TAU)*1.35,3.9+Math.sin(j/12*TAU)*1.35],[x+Math.cos((j+1)/12*TAU)*1.35,3.9+Math.sin((j+1)/12*TAU)*1.35]],-.34)),part(ring(1.35,.09,40),GOLD,[x,3.9,-.28]),part(starG(.5,.08),GOLD,[x,3.9,-.18])])],
   m:[...[-3,-1,1,3].map((x,i)=>[box('#fff6e4',x,.75,0,.5,1.5,.09),box(GOLD,x,1.5,.02,.68,.14,.12),box(GOLD,x,.1,.02,.68,.2,.12),O(PAL[i%6],x,1.95,.34,-.02,.4),O(PAL[(i+2)%6],x+.42,2.15,.3,-.06,.36)])],
   f:[...Array.from({length:8},(_,i)=>O(PAL[i%6],-3.5+i,.12,.46,0,.36)),box(GOLD,0,.06,.06,TW+.02,.12,.08)],h:[...[-3.4,-2,-.7,.6,2,3.4].map((x,i)=>[part(starG(.32,.06),i%2?'#ffffff':'#ffe58a',[x,4.6+(i%3)*.6,.0],[0,0,noise(i)]),hangers(x,4.7+(i%3)*.6)])],sway:[0,0,0]}];
const setM=paint({roughness:.8}),sets=SETS.map(s=>({b:many(join(s.b),setM,5,true,true),m:many(join(s.m),setM,5,true,true),f:many(join(s.f),setM,5,true,true),h:many(join(s.h),setM,5,true,true),sway:s.sway}));
// the painted cloth behind each set
const skies=SKY.map(([a,b],k)=>many(new THREE.PlaneGeometry(TW,12).translate(0,5.2,0),new THREE.MeshStandardMaterial({roughness:.95,map:texture(canvas(512,768,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.globalAlpha=.055;x.fillStyle=i%2?'#ffffff':a;const X=noise(i+k)*w,Y=noise(i+k+.5)*h,L=40+noise(i+1)*130,T=6+noise(i+2)*13;for(const o of[-w,0,w]){x.beginPath();x.ellipse(X+o,Y,L,T,0,0,TAU);x.fill()}}x.globalAlpha=1;if(k===3)for(let i=0;i<70;i++){x.fillStyle=i%3?'#ffffff':'#ffe58a';x.beginPath();x.arc(8+noise(i)*(w-16),noise(i+9)*h*.8,1.5+noise(i+5)*2.5,0,TAU);x.fill()}if(k===4){x.globalAlpha=.22;x.fillStyle='#fff0b0';for(let i=0;i<9;i++){x.beginPath();x.moveTo(w/2,h*.75);x.lineTo(w/2+Math.cos(i/9*TAU)*900,h*.75+Math.sin(i/9*TAU)*900);x.lineTo(w/2+Math.cos((i+.5)/9*TAU)*900,h*.75+Math.sin((i+.5)/9*TAU)*900);x.fill()}x.globalAlpha=1}}))}),5,false,true));

/* ---------- cannons, nets, stars ---------- */
const lathe=(pts,n=36)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),n);
const barrel=many(join([part(lathe([[0,-.98],[.3,-.94],[.5,-.75],[.54,-.45],[.49,0],[.47,.45],[.52,.6]]),'#ffffff')]),paint({roughness:.35}),10),trim=many(join([part(lathe([[.52,.52],[.63,.58],[.66,.7],[.6,.77],[.5,.75],[.46,.5],[.45,-.5],[0,-.55]]),GOLD),part(ring(.53,.055,36),GOLD,[0,-.45,0],[PI/2,0,0]),part(ring(.49,.045,36),GOLD,[0,.12,0],[PI/2,0,0]),part(ball,GOLD,[0,-1.05,0],[0,0,0],[.15,.15,.15]),part(rod(.15,.15,1.3,20),'#5a5f7a',[0,0,0],[PI/2,0,0]),part(rod(.22,.22,.08,20),GOLD,[0,0,.62],[PI/2,0,0]),...[-1,1].map(s=>part(starG(.12,.04),'#ffffff',[s*.0,s>0?.33:-.2,.5]))]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.1}),10);
const pole=many(join([part(rod(.11,.11,1,14),'#8a5a38',[0,.5,0])]),solid,20),forkG=join([part(slab(.24,.9,.16,.08,.03),'#a8703f',[0,-.28,.5]),part(slab(.24,.9,.16,.08,.03),'#a8703f',[0,-.28,-.5]),box('#a8703f',0,-.72,0,.34,.2,1.2)]),forks=many(forkG,solid,10),foot=many(join([box('#8a5a38',0,.09,0,1.3,.18,.34),box('#8a5a38',0,.09,0,.34,.18,1.5),part(rod(.2,.24,.24,18),GOLD,[0,.26,0])]),solid,10);
const netM=new THREE.MeshStandardMaterial({roughness:.8,alphaTest:.5,side:THREE.DoubleSide,map:texture(canvas(256,256,(x,w)=>{x.clearRect(0,0,w,w);x.strokeStyle='#ffffff';x.lineWidth=13;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,w);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}}),true)});
const netG=new THREE.PlaneGeometry(1,1,12,4).rotateX(-PI/2);{const u=netG.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*1.4)}const nets=many(netG,netM,12,true,true),frameN=many(join([box('#ff5a4d',0,0,.8,1,.09,.09),box('#ff5a4d',0,0,-.8,1,.09,.09)]),solid,12),endN=many(join([box('#ff5a4d',0,0,0,.09,.09,1.69),box('#5a5f7a',0,-.2,.76,.08,.4,.08),box('#5a5f7a',0,-.2,-.76,.08,.4,.08)]),solid,24);
const starI=many(starG(.3,.12),new THREE.MeshStandardMaterial({color:'#ffd03a',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.55}),16),fuse=many(rod(.03,.03,1,6),new THREE.MeshStandardMaterial({color:'#f4e8d0'}),3,false),spark=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffd070',toneMapped:false}),4,false);
// where to land: a ring over the next cannon
const goal=new THREE.Mesh(ring(.62,.05,40),new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:.9,toneMapped:false}));goal.rotation.x=PI/2-.35;scene.add(goal);
// the follow spot: a cone of light and a bright round patch on the cloth
const coneM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float h;varying vec3 n,v;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.93,.72),e*.2*h);}'}),cone=new THREE.Mesh(new THREE.ConeGeometry(1.15,1,40,1,true).translate(0,-.5,0),coneM);cone.frustumCulled=false;scene.add(cone);
const patch=new THREE.Mesh(new THREE.CircleGeometry(1.9,48),new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(patch);

/* ---------- the student's moves ---------- */
let camX=null,camUp=0,edgeUp=0,camY=0,shake=0,kickB=0,xb=[],spin=0,cheer=0,pullK=1,endT=0,puffT=0;const C0=V(),C1=V(),spotAtV=V();
const sitting=(q,t)=>{const b=Math.sin(t*2.4)*.03;return pose(q,{chest:[2,0,0],head:[-6,Math.sin(t*1.1)*12,0],armL:{u:[.62,.35+b,.35],f:[.5,.1,.3]},armR:{u:[-.62,.35+b,.35],f:[-.5,.1,.3]}})};
const soar=(q,t)=>{const b=Math.sin(t*16)*.02;return pose(q,{hip:[0,-.01,0],hips:[-6,0,0],chest:[-10,0,0],head:[-24,0,0],armL:{u:[.4,.92,.18],f:[.12+b,1,.1]},armR:{u:[-.75,-.35,.1],f:[-.35,-.75,.25]},legL:{at:[.08,.05,-.05],pitch:55},legR:{at:[-.08,.1,-.09],knee:[-.1,0,1],pitch:60}})};
const flop=(q,t)=>pose(q,{hip:[0,-.03,0],hips:[-20,0,0],chest:[-4,0,Math.sin(t*3)*3],head:[14,0,0],armL:{u:[.95,.15,.1],f:[.9,.3,.1]},armR:{u:[-.95,.15,.1],f:[-.9,.3,.1]},legL:{at:[.2,.1,.12],knee:[.4,0,1],pitch:10},legR:{at:[-.2,.1,.16],knee:[-.4,0,1],pitch:10}});
function fresh(G){camX=null;camUp=edgeUp=0;shake=kickB=spin=cheer=endT=0;xb=ACTS.map((_,k)=>k?G.cannons[k*PER].x-2.6:-14);xb.push(G.cannons[LAST].x+16);if(me){me.move='';me.at.rotation.order='ZYX';me.rz=0;me.yaw=0}pullK=title?.62:1}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,wide=asp>1,H=Math.max(8.9,9.2/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),cs=G.cannons,c=cs[G.n],nx=cs[Math.min(LAST,G.n+1)],mode=title?'title':G.won?'won':G.mode,p=me,over=G.phase==='over'&&!title;if(over)endT+=dt;
  const mid=(c.x+nx.x)/2+(mode==='fly'?clamp((G.x-c.x)/(nx.x-c.x||1))*(nx.x-c.x)*.55:0),wx=title?2.2:over&&G.won?c.x:mid+(mode==='fly'||mode==='net'&&G.T<.7?Math.max(0,G.x-nx.x)*1.05-Math.max(0,c.x-1-G.x)*1.05:0),high=mode==='fly'?Math.max(0,G.y-5.7):0;camUp+=(high-camUp)*(1-Math.exp(-dt*(high?12:4)));/* a high flight takes the picture along, and the curtain's edge goes up out of the way */const lift=mode==='fly'?Math.max(0,G.y-(wide?3.9:5.4)):0;edgeUp+=(lift-edgeUp)*(1-Math.exp(-dt*(lift?14:4)));const wy=(wide?3.45:3.3)+camUp;if(camX===null)camX=wx;camX+=(wx-camX)*(1-Math.exp(-dt*(mode==='fly'||mode==='net'?6.5:4.2)));shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.15;camera.position.set(camX+J(s)+Math.sin(t*.25)*.2,wy+J(s)+.5,d);camera.lookAt(camX,wy,-.5);
  const x0=camX-W/2-2,x1=camX+W/2+2;
  for(let i=Math.floor((x0-2)/8);i*8<x1+8;i++){floorM.put(i*8+4,0,0);apron.put(i*8+4,0,0);lampF.put(i*8+4,0,0);for(let j=0;j<4;j++)footGlow.put(i*8+1+j*2,.18,1.95,0,0,0,1.5+Math.sin(t*3+j+i)*.06)}
  for(let i=Math.floor((x0-2)/4);i*4<x1+4;i++){tops.put(i*4+2,(wide?8.05:9.6)+edgeUp,1.5);if(!wide)highs.put(i*4+2,23.4+edgeUp,1.4)}
  // the audience: rows of heads that bob, higher after a good shot
  cheer=Math.max(0,cheer-dt*.7);for(let r=0;r<(wide?2:4);r++){const z=4.2+r*1.05,y=wide?-.98-r*.5:-2.2-r*1.5,e=1.35;for(let i=Math.floor(x0/e)-1;i*e<x1+1;i++){const k=noise(i*7+r*31),X=i*e+(r%2)*.65,b=Math.abs(Math.sin(t*(5+k*3)+k*9))*cheer*.32+Math.sin(t*1.3+k*20)*.02,h=HC[Math.floor(k*5)];heads.put(X,y+b,z,0,0,Math.sin(t*.9+k*30)*.05,1,1,1,h);if(k>.45){const u=k>.75;if(u){puff.put(X-.36,y+b+.42,z,0,0,0,.2,.2,.2,h);puff.put(X+.36,y+b+.42,z,0,0,0,.2,.2,.2,h)}else puff.put(X,y+b+.5,z,0,0,0,.24,.2,.24,h)}seatM.put(X,y-1.25,z+.42)}}
  // the sets
  sets.forEach((q,k)=>{const a=xb[k],b=xb[k+1];if(b<x0||a>x1)return;const n=Math.round((b-a)/TW),w=(b-a)/n,e=w/TW;for(let i=0;i<n;i++){const X=a+w*(i+.5);if(X<x0-TW/2||X>x1+TW/2)continue;skies[k].put(X,0,-3.9,0,0,0,e*1.001,1,1);const o=(j,v)=>Math.sin(t*v+j)*q.sway[j];q.b.put(X+o(0,.9),Math.sin(t*1.3)*Math.abs(q.sway[0])*.12,-3,0,0,0,e,1,1);q.m.put(X+o(1,1.1),Math.sin(t*1.5+1)*Math.abs(q.sway[1])*.12,-1.9,0,0,0,e,1,1);q.f.put(X+o(2,1.2),0,1.25,0,0,0,e,1,1);q.h.put(X+Math.sin(t*.8+i)*.1,wide?0:.8,-2.4,0,0,Math.sin(t*.8+i)*.008,e,1,1)}});
  for(let k=0;k<=5;k++)if(xb[k]>x0-2&&xb[k]<x1+2)for(const z of[-3.4,-1.2])drapes.put(xb[k]+(z>-2?.25:-.1),11,z);
  // the cannons on their poles
  const net=(a0,a1)=>{if(a1>x0&&a0<x1){const dip=!title&&G.mode==='net'&&G.x>a0-1&&G.x<a1+1?Math.max(0,Math.sin(G.T*9))*Math.exp(-G.T*3)*.12:0;nets.put((a0+a1)/2,.42-dip,0,0,0,0,a1-a0,1,1.6);frameN.put((a0+a1)/2,.42,0,0,0,0,a1-a0,1,1);endN.put(a0,.42,0);endN.put(a1,.42,0)}};
  kickB=Math.max(0,kickB-dt*4);for(let i=Math.max(0,G.n-3);i<=Math.min(LAST,G.n+4);i++){const q=cs[i],o=spot(q,G.t);if(o.x<x0-1||o.x>x1+1)continue;const on=i===G.n&&!title,a=on?(mode==='in'||mode==='won'?angle(q,mode==='won'?0:G.T):mode==='fly'?mix(G.a,PI/2,ease(G.T*2)):PI/2):PI/2,kk=on&&mode==='fly'?ease(kickB)*.26:0,sq=on&&mode==='in'?Math.max(0,1-G.T*4)*.12:0,X=o.x-Math.cos(a)*kk,Y=o.y-Math.sin(a)*kk;
    barrel.put(X,Y,0,0,0,a-PI/2,1+sq,1-sq,1+sq,BAR[actOf(i)]);trim.put(X,Y,0,0,0,a-PI/2,1+sq,1-sq,1+sq);forks.put(o.x,o.y,0);pole.put(o.x,.2,0,0,0,0,1,Math.max(.05,o.y-.95),1);foot.put(o.x,0,0);
    if(on&&mode==='in'){const left=clamp(1-G.T/WAIT),L=.75*left+.05,bx=X-Math.cos(a)*1.12,by=Y-Math.sin(a)*1.12,q2=a+PI+.5;fuse.put(bx+Math.cos(q2)*L/2,by+Math.sin(q2)*L/2,0,0,0,q2-PI/2,1,L,1);if(G.T>.3){const ex=bx+Math.cos(q2)*L,ey=by+Math.sin(q2)*L;spark.put(ex,ey,.1,0,0,t*9,.6+Math.sin(t*40)*.15+(left<.34?.35:0));if(Math.random()<dt*24)scrap(ex,ey,.1,'#ffd070',1.6,.07,.3)}}
    {const a0=q.x+.85,a1=i<LAST?cs[i+1].x-.85:q.x+7;if(!i)net(q.x-7,q.x-.85);net(a0,a1)}}
  for(const q of G.items)if(!q.got&&q.x>x0&&q.x<x1)starI.put(q.x,q.y+Math.sin(t*3+q.x)*.05,0,0,t*2.6+q.x,0,1);
  goal.visible=!title&&!over&&G.n<LAST;{const o=spot(nx,G.t),u=1+Math.sin(t*5)*.06;goal.position.set(o.x,o.y+.95+Math.sin(t*5)*.05,0);goal.scale.setScalar(u)}
  // the student
  let rz=0,yaw=0,X,Y;const at=p.at;
  if(mode==='fly'){X=G.x;Y=G.y;spin+=dt;rz=Math.atan2(G.vy,G.vx)-PI/2;yaw=.75;act(p,'soar',.12,dt,q=>soar(q,t))}
  else if(mode==='net'){   // one bounce, and the net throws the student back into the cannon
    const h=Math.sin(clamp(G.T/.5)*PI)*.8,B=.72;X=G.x;Y=.72+h+(G.y-.72)*(1-ease(G.T*6));rz=-1.45;act(p,'flop',.16,dt,q=>flop(q,t));
    if(G.T>.5&&!over){const u=clamp((G.T-.5)/.9),o=spot(c,G.t);X=mix(G.x,o.x,ease(u));Y=mix(B,o.y+MIDH-.3,u)+Math.sin(u*PI)*2.1*(1-u*.35);rz=mix(-1.45,0,ease(u*1.3))}}
  else{const o=spot(c,G.t),T=title?9:mode==='won'?endT:G.T,a=title||mode==='won'?PI/2:G.a,up=mode==='won'?ease(endT*2-.7)*.62:title?.62:0,l=MIDH-.3+up;C1.set(o.x+Math.cos(a)*l,o.y+Math.sin(a)*l,0);rz=a-PI/2;
    if(G.from&&T<.38&&!G.popped){const u=T/.38;X=mix(G.from.x,C1.x,ease(u*1.35));Y=mix(G.from.y,C1.y,ease(u))+Math.sin(u*PI)*.45}else{X=C1.x;Y=C1.y}
    if(title||mode==='won'&&endT>.4)act(p,'joy',.25,dt,q=>hooray(q,t));else act(p,'sit',.2,dt,q=>sitting(q,t))}
  const far=((rz-p.rz+PI)%TAU+TAU)%TAU-PI;if(mode==='in'&&G.T>.5||title)p.rz=rz;else p.rz+=clamp(far,-dt*10,dt*10);p.yaw+=(yaw-p.yaw)*(1-Math.exp(-dt*9));at.rotation.set(0,p.yaw,p.rz);P3.set(0,-MIDH,0).applyEuler(at.rotation);at.position.set(X,Y,0).add(P3);at.visible=true;
  // light
  spotAtV.set(X,Y,0);patch.position.set(X-.4,Y-.3,-3.86);patch.scale.setScalar(1);cone.position.set(X+3.2,Y+9.5,5);P3.set(X,Y,0).sub(cone.position);const L=P3.length()+.6;cone.scale.set(1,L,1);cone.quaternion.setFromUnitVectors(S3.set(0,-1,0),P3.normalize());
  // the big curtain opens when the show starts and closes after the last bow
  const wantK=title?.62:over&&G.won&&endT>1.5?.45:1;pullK+=clamp(wantK-pullK,-dt*.7,dt*.55);pull.forEach((o,i)=>{const q=i?1:-1,edge=mix(0,W*.5+.7,clamp((pullK-.3)/.7));o.visible=pullK<.995;o.position.set(camX+q*(edge+6.5),wide?9:13,2.6);o.scale.set(1,1,1)});
  sky.visible=false;hemi.intensity=1.75;sun.intensity=2;sun.color.set('#fff0d0');sun.target.position.set(Math.round(camX),2,-1);sun.position.set(sun.target.position.x+4,11,12)}
R.setClearColor('#1c0a14');

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:116+G.n*.5,key:[0,2,-3,5,3][G.act],lead:[0,4,7,4,12,7,4,7,9,7,5,4,2,5,7,11],bass:[0,5,7,0],shift:2,seed:53,voice:'square'});
function happened(e,G){const col=BAR[actOf(G.n)];switch(e.k){
  case'fire':kickB=1;shake=.5;G.popped=false;tone(150,38,.35,.5,'sine');hiss(1200,160,.3,.4,.7);tone(400,1100,.45,.07,'sine',.04);for(let i=0;i<16;i++)scrap(G.x,G.y,J(.4),i%2?'#ffffff':'#e8dcd0',2.4,.26,.55,G.vx*.25,0,G.vy*.2);if(!e.own)say('The fuse ran out!');break;
  case'star':chord([988,1319],.16,.1,.05);for(let i=0;i<9;i++)scrap(e.x,e.y,.1,'#ffd84a',3.4,.13,.6);break;
  case'land':{G.popped=false;const n=Math.min(e.streak,10);tone(210,120,.12,.25,'triangle');if(e.bull){chord([523*2**(n/12),659*2**(n/12),784*2**(n/12)],.2,.13,.05);say(e.streak>1?`Bullseye x${e.streak}!`:'Bullseye!','+'+e.p);cheer=1;for(let i=0;i<18;i++)scrap(G.x,G.y+.9,J(.4),i%2?col:'#ffd84a',5,.17,.8)}else{chord([392,523],.16,.1,.06);cheer=Math.max(cheer,.35);if(e.skip)say('Skipped one!','+'+e.p)}if(e.skip)cheer=1;break}
  case'act':say(ACTS[e.m].n,e.heart?'+100, and a heart back':'+100');chord([523,659,784,1047],.28,.12,.09);cheer=1.4;hiss(2200,3000,1.1,.16,.5);burst(G.x,G.y+1.4,0,30,6);break;
  case'net':shake=.3;say('Into the net!','');tone(220,90,.25,.2,'triangle');tone(180,320,.25,.14,'sine',.12);hiss(600,300,.2,.2);break;
  case'back':G.popped=true;tone(300,620,.16,.14);for(let i=0;i<10;i++)scrap(G.x,G.y+.8,0,CONFETTI[i%5],3,.13,.6);break;
  case'hurry':say('Hurry!','The fuse is nearly gone');chord([880,880],.1,.12,.15);break;
  case'won':say('Take a bow!','500 points, and 100 for every heart',4);cheer=5;chord([523,659,784,1047,1319,1568],.4,.14,.12);hiss(2500,3200,2.4,.2,.5);burst(G.x,G.y+1.5,.4,80,8,.22);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'The last bow':innerWidth<560?`Act ${G.act+1}, ${G.n%PER+1} of ${PER}`:`${ACTS[G.act].n}, cannon ${G.n%PER+1} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space';if(G.n===0)return G.mode==='net'?'Wait until it points at the ring':P+' when the cannon points at the ring';if(G.n===1)return'Hit the middle for a bullseye';return''};
const infoOf=G=>`${G.n} cannon${G.n===1?'':'s'}, best row of bullseyes ${G.longest}, reached ${ACTS[G.act].n.toLowerCase()}`;
const overOf=G=>G.won?'The show was a hit!':'The show is over!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(4,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.cannonBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.cannonBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.CANNON={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
