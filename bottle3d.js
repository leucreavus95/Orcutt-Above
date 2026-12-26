/* The look, the sound and the controls of Bottle Flip. What happens (the jumps, the flips, the landings) is decided in bottle-rules.js; this draws it.
   x goes right, y goes up; the bottle hops along at z 0, the student runs along in front of the furniture, and the wall stands behind. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260600';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260600';
import {shadowShapes,lightStudent} from './student-light.js?v=202612260600';
import * as K from './rumble-pose.js?v=202612260600';
import {newGame,placeOf,ROOMS,PER,LAST,TALL} from './bottle-rules.js?v=202612260600';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.bottleBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.bottleMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.bottleMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G);if(!M)return;const len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=1.45,ZS=2.15,W0=[5.2,5.2],FLAVOR=[{n:'Fresh water',c:'#4db8ff',l:'#ffffff',k:'#ff5a4d'},{n:'Orange flavor',c:'#ff9a2e',l:'#fff2d8',k:'#23b26d'},{n:'Lime flavor',c:'#7ad23a',l:'#f4ffe0',k:'#a45cf0'},{n:'Grape flavor',c:'#a660f0',l:'#f6ecff',k:'#ffc62e'},{n:'Golden lemonade',c:'#ffd02e',l:'#fffbe0',k:'#ff5fa8'}];
Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-6,near:1,far:46});
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n*TAU));

/* ---------- five rooms: a wall that repeats every 12 metres, and a floor ---------- */
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},T12=f=>texture(canvas(1536,1024,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';f(x,w,h)}),true),word=(x,s,a,b,z,c)=>{x.fillStyle=c;x.font=`${z}px ${FONT}`;x.fillText(s,a,b)};
const WALLT=[
  T12((x,w,h)=>{x.fillStyle='#ffe9b8';x.fillRect(0,0,w,h);for(let i=0;i<24;i++)for(let j=0;j<6;j++){x.fillStyle=(i+j)%2?'#8fe0c4':'#a8ecd4';x.fillRect(i*64+2,h-384+j*64+2,60,60)}x.fillStyle='#35a884';x.fillRect(0,h-402,w,20);
    x.fillStyle='#8a5a30';rr(x,110,190,520,370,18);x.fillStyle='#2f4a44';rr(x,130,210,480,330,8);word(x,'MENU',370,262,70,'#ffd35a');[['Pizza','#fff'],['Noodles','#fff'],['Apples','#fff']].forEach(([s,c],i)=>{word(x,s,300,338+i*66,46,c);x.fillStyle=['#ff7a5a','#ffd35a','#7ad23a'][i];x.beginPath();x.arc(510,336+i*66,20,0,TAU);x.fill()});
    x.fillStyle='#ffffff';rr(x,790,170,620,420,20);x.fillStyle='#ffcf8a';rr(x,812,192,576,376,10);x.fillStyle='#c9d4e4';x.fillRect(812,300,576,12);for(let i=0;i<5;i++){x.fillStyle=['#6a7a94','#e2553a','#6a7a94','#3a86d8','#6a7a94'][i];x.fillRect(862+i*112,312,10,40);x.beginPath();x.arc(867+i*112,392,40,0,TAU);x.fill()}x.fillStyle='#b8c4d8';rr(x,812,500,576,68,4);x.fillStyle='#ffffff';for(let i=0;i<4;i++)rr(x,850+i*138,474,104,28,14)}),
  T12((x,w,h)=>{x.fillStyle='#bfe3ff';x.fillRect(0,0,w,h);x.fillStyle='#e9f6ff';x.fillRect(0,h-270,w,270);x.fillStyle='#ff9a5a';x.fillRect(0,h-286,w,22);x.fillStyle='#a86a34';rr(x,90,170,800,440,14);x.fillStyle='#2c6a52';rr(x,112,192,756,396,6);word(x,'2 + 2 = 4',330,290,84,'#f4f7ea');word(x,'FLIP!',660,450,110,'#ffe07a');x.strokeStyle='#f4f7ea';x.lineWidth=7;x.beginPath();x.arc(300,460,66,0,TAU);x.moveTo(300,460);x.lineTo(366,460);x.moveTo(300,460);x.lineTo(300,394);x.stroke();
    x.fillStyle='#ffffff';x.beginPath();x.arc(1130,250,88,0,TAU);x.fill();x.strokeStyle='#ff5a4d';x.lineWidth=16;x.stroke();x.strokeStyle='#2a2d48';x.lineWidth=11;x.beginPath();x.moveTo(1130,250);x.lineTo(1130,190);x.moveTo(1130,250);x.lineTo(1172,274);x.stroke();
    ['#ff8fa8','#ffd35a','#8fd88a','#b49af4'].forEach((c,i)=>{const a=980+(i%2)*250,b=410+Math.floor(i/2)*170;x.fillStyle='#fff';x.fillRect(a,b,200,140);x.fillStyle=c;x.fillRect(a+12,b+12,176,116);x.fillStyle='#fff';x.beginPath();i%2?x.arc(a+100,b+70,34,0,TAU):x.rect(a+66,b+42,68,56);x.fill()})}),
  T12((x,w,h)=>{x.fillStyle='#8a5632';x.fillRect(0,0,w,h);for(let r=0;r<6;r++){const y=20+r*168;x.fillStyle='#5a3420';x.fillRect(14,y,w-28,146);let a=22,i=r*40;while(a<w-60){const n=noise(i),b=24+n*26,t=92+noise(i+.4)*46;if(noise(i+.7)>.93){a+=46;i++;continue}x.fillStyle=['#d8503f','#e8a83a','#3f7fc4','#3f9a68','#8a5cc4','#d87a3a','#e8dcc0'][Math.floor(noise(i+.2)*7)];x.fillRect(a,y+146-t,b-3,t);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(a+3,y+146-t+16,b-9,7);x.fillRect(a+3,y+146-t+28,b-9,4);a+=b;i++}x.fillStyle='#a86a3e';x.fillRect(0,y+146,w,22)}for(const a of[0,512,1024]){x.fillStyle='#a86a3e';x.fillRect(a,0,26,h);x.fillStyle='#c08450';x.fillRect(a,0,7,h)}}),
  T12((x,w,h)=>{x.fillStyle='#ffd9a0';x.fillRect(0,0,w,h);x.fillStyle='#fff3dc';x.fillRect(0,0,w,150);x.fillStyle='#ff7a3a';x.fillRect(0,150,w,26);for(let i=0;i<6;i++){x.fillStyle=i%2?'#3a78d8':'#4a8cec';rr(x,i*256+5,h-330,246,330,16)}x.fillStyle='#2a2d48';rr(x,130,230,420,250,20);word(x,'HOME   GUEST',340,276,38,'#ffd35a');word(x,'24',235,390,120,'#ff6a4a');word(x,'18',445,390,120,'#ff6a4a');x.fillStyle='#c98a4a';for(let i=0;i<9;i++)rr(x,760,210+i*54,400,20,10);x.fillStyle='#8a5a30';for(const a of[750,950,1150])x.fillRect(a,196,20,480);['#ff5a4d','#ffc62e','#23b26d'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(1240+i*96,220);x.lineTo(1320+i*96,220);x.lineTo(1280+i*96,430);x.fill()})}),
  T12((x,w,h)=>{for(let i=0;i<w;i+=4){const v=.5+.5*Math.sin(i/w*TAU*12);x.fillStyle=`rgb(${120+90*v|0},${22+26*v|0},${44+34*v|0})`;x.fillRect(i,0,4,h)}x.fillStyle='#ffcf4a';for(let i=0;i<12;i++){x.beginPath();x.arc(i*128+64,0,72,0,PI);x.fill()}x.fillStyle='#d89a1e';for(let i=0;i<12;i++){x.beginPath();x.arc(i*128+64,0,50,0,PI);x.fill()}x.fillStyle='rgba(255,220,120,.9)';for(let i=0;i<7;i++){const a=noise(i)*w,b=230+noise(i+.3)*430;x.save();x.translate(a,b);x.beginPath();for(let j=0;j<10;j++){const r=j%2?13:32;x.lineTo(Math.cos(j*PI/5-PI/2)*r,Math.sin(j*PI/5-PI/2)*r)}x.fill();x.restore()}x.fillStyle='#ffcf4a';x.fillRect(0,h-36,w,20)})];
const FLOORT=[['#f7f1e4','#e8c9a0'],['#e0a868','#d49a58'],['#a8483e','#983c34'],['#eab06a','#e4a55c'],['#7a4a2c','#6c3f24']].map(([a,b],k)=>texture(canvas(512,512,x=>{x.fillStyle=a;x.fillRect(0,0,512,512);x.fillStyle=b;if(k===0)for(let i=0;i<4;i++)for(let j=0;j<4;j++){if((i+j)%2)x.fillRect(i*128,j*128,128,128)}else if(k===2)for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*64+(j%2)*32,j*64+32,11,0,TAU);x.fill()}else for(let j=0;j<8;j++){x.fillRect(0,j*64,512,3);if(j%2)x.fillRect(0,j*64,512,64);x.fillRect((j*190)%512,j*64,4,64)}if(k===3){x.fillStyle='#ffffff';x.fillRect(0,236,512,14)}}),true));
const TOPC=['#ffe9b8','#bfe3ff','#6e4226','#fff3dc','#8a1f38'],rooms=ROOMS.map((_,k)=>{const wall=new THREE.Mesh(new THREE.PlaneGeometry(1,8),new THREE.MeshStandardMaterial({map:WALLT[k],roughness:.95})),high=new THREE.Mesh(new THREE.PlaneGeometry(1,20),new THREE.MeshStandardMaterial({color:TOPC[k],roughness:.95})),floor=new THREE.Mesh(new THREE.PlaneGeometry(1,16).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:FLOORT[k],roughness:.6}));for(const m of[wall,high,floor]){m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}return{wall,high,floor}});
const pillars=many(slab(.7,24,.8,.1,.05),new THREE.MeshStandardMaterial({roughness:.7}),6,true);
let built=null,doors=[];
function layRooms(G){built=G;doors=[];for(let k=0;k<5;k++){const a=k?G.spots[k*PER].x:-16,b=G.spots[(k+1)*PER].x+(k===4?22:0),w=b-a,q=rooms[k];for(const m of[q.wall,q.high,q.floor]){m.position.x=(a+b)/2;m.scale.x=w}q.wall.position.y=4;q.high.position.y=18;q.wall.position.z=q.high.position.z=-2.6;q.floor.position.set((a+b)/2,0,5.4);for(const[m,l,v]of[[q.wall,12,0],[q.floor,4,1]]){const u=m.geometry.attributes.uv;for(let i=0;i<4;i++){const x=(i%2)*w/l+(k?0:.1);u.setX(i,x);if(v)u.setY(i,i<2?4:0)}u.needsUpdate=true}if(k)doors.push(a)}}

/* ---------- the furniture, all from a few shapes that are stretched ---------- */
const bx=many(slab(1,1,1,.05,.025),new THREE.MeshStandardMaterial({roughness:.6}),620),cy=many(rod(.5,.5,1,22),new THREE.MeshStandardMaterial({roughness:.5}),170),wh=many(rod(.5,.5,1,18).rotateX(PI/2),new THREE.MeshStandardMaterial({roughness:.5}),40),aim=many(join([part(rod(.42,.42,.02,30),'#ff4d4d'),part(rod(.29,.29,.026,30),'#ffffff'),part(rod(.15,.15,.032,24),'#ff4d4d')]),solid,12,false,true);
const cc={},C=s=>cc[s]||(cc[s]=new THREE.Color(s)),B=(c,x,y,z,w,h,d,rz=0,ry=0)=>bx.put(x,y,z,0,ry,rz,w,h,d,C(c)),P=(c,x,y,z,r,h)=>cy.put(x,y,z,0,0,0,r*2,h,r*2,C(c));
function books(x,w,h,id,d=1.3){const n=Math.max(1,Math.round(h/.27)),e=h/n;for(let i=0;i<n;i++){const s=i===n-1?1:.93+noise(id+i)*.07,c=PAL[Math.floor(noise(id*3+i)*6)],y=e*(i+.5);B(c,x,y+e*.4,0,w*s,e*.2,d);B(c,x,y-e*.4,0,w*s,e*.2,d);B(c,x-w*s*.47,y,0,w*.06,e*.98,d);B('#fff6e0',x+w*.02,y,0,w*s*.93,e*.7,d*.94)}}
const SPOT=[
  [(x,w,h)=>{B('#ffffff',x,h-.07,0,w,.14,1.5);for(let i=0;i<4;i++)B(i%2?'#ff5a4d':'#ffffff',x-w/2+w*(i+.5)/4,h-.24,.74,w/4,.26,.05);for(const s of[-1,1])for(const z of[-.5,.5])P('#8a93ac',x+s*w*.38,h/2-.07,z,.06,h-.14)},
   (x,w,h,id)=>{const n=Math.max(1,Math.round(h/.62)),e=h/n;for(let i=0;i<n;i++){const c=['#ff8a3a','#3f9ae8','#35b880'][(id+i)%3];B(c,x,e*(i+.5),0,w,e*.97,1.3);B('#fff3dc',x,e*(i+.5),.64,w*.6,e*.36,.06)}},
   (x,w,h)=>{P('#ff5a8a',x,h-.09,0,w/2,.18);P('#d8dfec',x,h-.21,0,w*.46,.08);P('#c0c8da',x,h/2-.1,0,.13,h-.2);P('#c0c8da',x,.06,0,w*.34,.12)}],
  [(x,w,h)=>{B('#e8a458',x,h-.07,0,w,.14,1.4);B('#5a7ad8',x,h-.3,0,w*.86,.32,1.1);B('#ffffff',x,h-.3,.57,w*.3,.08,.04);for(const s of[-1,1])for(const z of[-.45,.45])P('#5a6484',x+s*w*.4,h/2-.07,z,.05,h-.14)},
   (x,w,h,id)=>books(x,w,h,id),
   (x,w,h,id)=>{const c=['#6fc48a','#ffb03a','#e86a8a'][id%3];B(c,x,h/2,0,w,h,1.2);const n=Math.max(1,Math.round(h/.7)),e=h/n;for(let i=0;i<n;i++){B('#ffffff',x,e*(i+.5),.6,w*.84,e*.8,.05);B(c,x,e*(i+.5),.625,w*.78,e*.7,.05);B('#5a6484',x,e*(i+.62),.67,w*.26,.07,.08)}}],
  [(x,w,h,id)=>{B('#b87440',x,h/2,-.55,w,h,.12);for(const s of[-1,1])B('#c98a52',x+s*(w/2-.05),h/2,0,.1,h,1.2);const n=Math.max(1,Math.round(h/.72)),e=h/n;for(let i=0;i<=n;i++)B('#d89a5c',x,clamp(i*e,.05,h-.05),0,w,.1,1.22);for(let i=0;i<n;i++)for(let j=0;j<5;j++){const t=e*(.5+noise(id+i*7+j)*.28);B(PAL[Math.floor(noise(id+i*5+j*2)*6)],x-w*.4+w*.8*(j+.5)/5,i*e+.05+t/2,.06,w*.8/5-.02,t,.9)}},
   (x,w,h,id)=>books(x,w,h,id+4),
   (x,w,h)=>{B('#3f8a6a',x,h-.07,0,w,.14,1.3);B('#8a5632',x,(h-.14)/2,0,w*.7,h-.14,.9);B('#a86a3e',x,(h-.14)/2,.44,w*.54,(h-.14)*.72,.06);P(GOLD,x+w*.18,(h-.14)/2,.5,.05,.05)}],
  [(x,w,h)=>{const n=Math.max(1,Math.round((h-.24)/.48)),e=(h-.24)/n;for(let i=0;i<n;i++){B('#e8b878',x,e*(i+.5),0,w*(1.08-.08*(i+1)/n),e*.95,1.3);B('#8a5a30',x,e*(i+.5),.655,w*.3,e*.3,.03)}B('#a8502e',x,h-.13,0,w,.26,1.34);B('#ffffff',x,h-.13,.67,w*.98,.04,.03)},
   (x,w,h,id)=>{const n=Math.max(1,Math.round(h/.3)),e=h/n;for(let i=0;i<n;i++)B(['#3a86ff','#ff5a4d','#ffc62e'][(i+id)%3],x+(i===n-1?0:(noise(id+i)-.5)*.1),e*(i+.5),0,w,e*.94,1.5)},
   (x,w,h)=>{B('#ffffff',x,h-.06,0,w,.12,1.2);B('#23b26d',x,h-.2,0,w*.98,.16,1.18);for(const s of[-1,1]){P('#dfe4f0',x+s*w*.4,h/2-.1,.4,.06,h-.2);P('#dfe4f0',x+s*w*.4,h/2-.1,-.4,.06,h-.2)}for(let y=.4;y<h-.5;y+=.5)B('#dfe4f0',x,y,.4,w*.8,.07,.07)}],
  [(x,w,h,id)=>{B('#2c2450',x,h/2,0,w,h,1.2);const n=Math.max(1,Math.round(h/1.05)),e=h/n,r=Math.min(w*.36,e*.38);for(let i=0;i<n;i++){wh.put(x,e*(i+.5),.6,0,0,0,r*2.1,r*2.1,.06,C('#7a6ad8'));wh.put(x,e*(i+.5),.62,0,0,0,r*1.6,r*1.6,.08,C(['#ff5fa8','#59e0ff','#ffd23a'][(id+i)%3]));wh.put(x,e*(i+.5),.65,0,0,0,r*.6,r*.6,.09,C('#ffffff'))}},
   (x,w,h)=>{const n=3;for(let i=0;i<n;i++)P(i%2?'#ffffff':'#ff5a8a',x,h*(i+.5)/n,0,w/2*(1.14-.07*(i+1)/n*2),h/n);P('#ffd23a',x,h-.05,0,w/2,.1)},
   (x,w,h)=>{B('#20243c',x,h/2,-.1,w,h,1);B('#20243c',x,h*.55,.5,w,.16,.5);for(let i=0;i<7;i++)B('#ffffff',x-w*.44+w*.88*(i+.5)/7,h*.55+.1,.55,w*.88/7-.02,.06,.38);for(let i=0;i<6;i++)if(i!==2)B('#101426',x-w*.44+w*.88*(i+1)/7,h*.55+.15,.48,w*.06,.06,.22);B('#ffd23a',x,h-.04,-.1,w*1.0,.08,1.02)}]];
// the last spot of a room: a long counter with a drink station and flags
function endSpot(x,s,k){const w=s.w,h=s.h,f=FLAVOR[Math.min(4,k)];B('#ffffff',x,h-.08,0,w,.16,1.5);B(f.c,x,(h-.16)/2,0,w*.94,h-.16,1.3);for(let i=0;i<4;i++)B(i%2?'#ffffff':f.c,x-w/2+w*(i+.5)/4,h-.27,.76,w/4,.24,.05);for(const q of[-1,1]){P('#ffffff',x+q*(w/2-.12),h+.9,-.62,.05,1.8)}B(f.c,x,h+1.62,-.62,w-.2,.5,.08);P('#e8f6ff',x-.0,h+.42,-.66,.3,.8);P(f.c,x,h+.36,-.64,.31,.55)}

/* ---------- the bottle ---------- */
const lathe=(l,n=30)=>new THREE.LatheGeometry(l.map(([a,b])=>new THREE.Vector2(a,b)),n),faceT=[0,1,2].map(m=>texture(canvas(512,192,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.09)';x.fillRect(0,0,w,14);x.fillRect(0,h-14,w,14);const X=w/2;x.fillStyle='#2a2440';if(m===1){x.lineWidth=11;x.lineCap='round';x.strokeStyle='#2a2440';for(const s of[-1,1]){x.beginPath();x.arc(X+s*42,84,17,PI*1.1,PI*1.9);x.stroke()}}else for(const s of[-1,1]){x.beginPath();x.ellipse(X+s*42,78,14,21,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X+s*42+5,69,6,0,TAU);x.fill();x.fillStyle='#2a2440'}x.lineWidth=9;x.lineCap='round';x.strokeStyle='#2a2440';x.beginPath();if(m===2)x.arc(X,146,20,PI*1.15,PI*1.85);else x.arc(X,100,26,PI*.12,PI*.88);x.stroke();x.fillStyle='rgba(255,110,130,.55)';for(const s of[-1,1]){x.beginPath();x.ellipse(X+s*76,108,17,11,0,0,TAU);x.fill()}})));
const bottle=new THREE.Group(),inner=new THREE.Group();scene.add(bottle);bottle.add(inner);
const waterM=new THREE.MeshStandardMaterial({color:'#4db8ff',roughness:.25,emissive:'#4db8ff',emissiveIntensity:.18}),water=new THREE.Mesh(lathe([[0,0],[.2,0],[.215,.04],[.215,1],[0,1]]),waterM),shellM=new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.38,roughness:.08,depthWrite:false}),shell=new THREE.Mesh(lathe([[0,.0],[.2,.0],[.235,.035],[.235,.54],[.2,.63],[.105,.71],[.1,.77]]),shellM),labelM=new THREE.MeshStandardMaterial({map:faceT[0],roughness:.6}),label=new THREE.Mesh(new THREE.CylinderGeometry(.242,.242,.27,34,1,true).rotateY(PI),labelM),capM=new THREE.MeshStandardMaterial({roughness:.45}),cap=new THREE.Mesh(join([part(rod(.125,.13,.11,20),'#ffffff')]),capM);
water.position.y=.02;label.position.y=.335;cap.position.y=.81;water.castShadow=label.castShadow=cap.castShadow=true;shell.renderOrder=2;inner.add(water,shell,label,cap);for(const y of[.16,.52]){const m=new THREE.Mesh(new THREE.TorusGeometry(.236,.012,8,30).rotateX(PI/2),shellM);m.position.y=y;inner.add(m)}
const capI=many(join([part(rod(.2,.2,.07,20).rotateX(PI/2),GOLD),part(rod(.14,.14,.08,18).rotateX(PI/2),'#fff0b0'),N(12,(i,q)=>part(ball,GOLD,[Math.cos(q)*.2,Math.sin(q)*.2,0],[0,0,0],[.035,.035,.04]))]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.3}),30,false),drop=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.05,.065,.05]),part(new THREE.ConeGeometry(.045,.09,10),'#ffffff',[0,.075,0])]),new THREE.MeshStandardMaterial({roughness:.2}),14,false),rays=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),3,false);

/* ---------- the student runs along and catches what falls ---------- */
const watch=(q,t)=>breathe(q,t,{head:[-16+Math.sin(t*2)*1.5,8,0],chest:[-3,4,0]}),wait=(q,t)=>pose(q,{hip:[0,-.05+Math.sin(t*9)*.004,0],hips:[6,0,0],chest:[-4,0,0],head:[-22,0,0],armL:{u:[.3,-.05,.75],f:[-.12,.65,.55]},armR:{u:[-.3,-.05,.75],f:[.12,.65,.55]},legL:{at:[.14,.068,.05],knee:[.3,0,1],out:14},legR:{at:[-.14,.068,-.05],knee:[-.3,0,1],out:14}}),holdIt=(q,t)=>pose(q,{hip:[0,-.01,0],chest:[2,0,0],head:[14,0,0],armL:{u:[.62,-.6,.42],f:[-.16,.22,.85]},armR:{u:[-.62,-.6,.42],f:[.16,.22,.85]},legL:{at:[.12,.068,.02],out:10},legR:{at:[-.12,.068,-.02],out:10}}),toss=(q,t)=>pose(q,{hip:[0,.01,0],chest:[-7,0,0],head:[-20,0,0],armL:{u:[.35,.8,.45],f:[.08,.95,.2]},armR:{u:[-.35,.8,.45],f:[-.08,.95,.2]},legL:{at:[.12,.075,.02],pitch:12,out:10},legR:{at:[-.12,.075,-.02],pitch:12,out:10}}),sulk=(q,t)=>pose(q,{hip:[0,-.03,0],hips:[4,0,0],chest:[12,0,0],head:[24,Math.sin(t*3)*8,0],armL:{u:[.62,-.6,.42],f:[-.16,.22,.85]},armR:{u:[-.62,-.6,.42],f:[.16,.22,.85]},legL:{at:[.12,.068,.02],out:12},legR:{at:[-.12,.068,-.02],out:12}});
let camX=null,camY=0,sx=0,sv=0,yaw=1.2,wob=0,wobV=0,sq=0,fall0=null,ext=0,faceK=0,flavor=0,joyT=0,from=null,throw0=null;const HANDS=V(),HA=V(),HB=V();
function fresh(G){camX=null;sx=G.x-1.5;sv=0;yaw=1.2;wob=wobV=sq=ext=joyT=0;fall0=throw0=null;flavor=0;layRooms(G);if(me){me.move=''}}
function hands(p){p.at.updateMatrixWorld(true);p.st.bones.LeftHand.getWorldPosition(HA);p.st.bones.RightHand.getWorldPosition(HB);return HANDS.copy(HA).add(HB).multiplyScalar(.5)}

/* ---------- one moment ---------- */
const cA=new THREE.Color(),cB=new THREE.Color(),BP=V();
function draw(G,dt,t){if(built!==G)layRooms(G);const p=me,asp=camera.aspect,wide=asp>1,H=Math.max(8.4,8.4/asp),W=H*asp,d=H/2/Math.tan(16*PI/180),over=G.phase==='over'&&!title,won=over&&G.won,miss=G.mode==='miss';if(over)ext+=dt;joyT=Math.max(0,joyT-dt);sq=Math.max(0,sq-dt*4.5);
  const s=G.spot(),nx=G.next(),mid=miss&&G.T>1?placeOf(s,G.t):G.x,wx=mid+W*(wide?.17:.27),hTop=Math.max(s.h,nx?nx.h:0),wy=wide?clamp(hTop*.4+2.1,2.95,3.3):4.4;if(camX===null){camX=wx;camY=wy}camX+=(wx-camX)*(1-Math.exp(-dt*7));camY+=(Math.max(wy,G.mode==='air'&&wide?Math.min(3.5,G.y-1):0)-camY)*(1-Math.exp(-dt*3.4));camera.position.set(camX,camY+2.3,d);camera.lookAt(camX,camY-.1,0);
  const x0=camX-W/2-2,x1=camX+W/2+2;hemi.intensity=1.9;sun.intensity=2.2;sun.target.position.set(Math.round(camX),2,0);sun.position.set(sun.target.position.x-6,13,11);sky.visible=false;
  for(let k=0;k<5;k++){const a=k?doors[k-1]:-99,b=k<4?doors[k]:1e9;for(const m of Object.values(rooms[k]))m.visible=b>x0&&a<x1}for(const x of doors)if(x>x0-1&&x<x1+1)pillars.put(x,12,-2.4,0,0,0,1,1,1,C('#ffffff'));
  // the furniture
  for(const q of G.spots){const x=placeOf(q,G.t);if(x+q.w<x0||x-q.w>x1)continue;const here=q.i===G.at&&G.mode==='stand'&&sq>0?-.05*Math.sin(sq*PI)*sq:0;if(q.end)endSpot(x,q,q.i/PER);else{const l=q.go?.26:0;const h=q.h;if(l){SPOT[q.room][q.room===2?2:q.k](x,q.w,h,q.i);for(const e of[-1,1])for(const z of[-.5,.62])wh.put(x+e*q.w*.36,.15,z,0,0,-x/.15,.3,.3,.14,C('#2a2d48'));B('#ffd23a',q.x,.012,.9,q.go.r*2+q.w,.02,.12);B('#ffd23a',q.x,.012,-.8,q.go.r*2+q.w,.02,.12)}else SPOT[q.room][q.k](x,q.w,h,q.i)}
    if(q.i>G.at||title)aim.put(x,q.h+.012,0,0,0,0,q.end?1.3:Math.min(1,q.w/.95))}
  for(const q of G.items)if(!q.got&&q.i>G.at-1&&q.x>x0&&q.x<x1)capI.put(q.x,q.y+Math.sin(t*3+q.x)*.05,0,0,t*2.4+q.x,0,1.05);
  // where the bottle is
  const F=FLAVOR[won?4:flavor],hot=G.row>=3||won;let bz=0,rz=0,bx_=G.x,by=G.y,held=false;
  // the student: runs after the bottle
  const T=over&&!won?Math.max(G.T,ext):G.T;let goal=G.x-(wide?1.25:1.05);if(miss)goal=G.x+(G.why==='side'?-.5:0);if(won)goal=G.x-1.5;let v=0;
  if(miss&&T>.52&&!over){}else{const g=goal-sx,vm=miss?9:6.4;v=clamp(g*5,-vm,vm);if(Math.abs(g)<.04)v=0;sv+=(v-sv)*(1-Math.exp(-dt*14));if(Math.abs(sv)<.12&&!v)sv=0;sx+=sv*dt}
  const run=Math.abs(sv)>.35&&!(miss&&T>.5),wy2=run?(sv>0?PI/2:-PI/2):miss?.35:won&&ext>.4?0:1.25;yaw+=(wy2-yaw)*(1-Math.exp(-dt*13));p.at.position.set(sx,0,ZS);p.at.rotation.set(0,yaw,0);
  if(run){const q=Math.abs(sv)/SIZE;p.ph=(p.ph+K.gait(Math.max(q,.05)).f*dt)%1;act(p,'run',.12,dt,o=>K.run(o,{v:q,ph:p.ph,t,turn:0,push:0}))}
  else if(miss&&!over)T<.56?act(p,'wait',.12,dt,q=>wait(q,t)):T<1.12?act(p,'hold',.16,dt,q=>holdIt(q,t)):T<1.5?act(p,'toss',.13,dt,q=>toss(q,t)):act(p,'watch',.25,dt,q=>watch(q,t));
  else if(over&&!won)T<.56?act(p,'wait',.12,dt,q=>wait(q,t)):act(p,'sulk',.3,dt,q=>sulk(q,t));
  else if(won||joyT>0)act(p,'joy',.18,dt,q=>hooray(q,t));else act(p,'watch',.2,dt,q=>watch(q,t));
  if(miss){fall0??={x:G.x,y:G.y,r:from??0};const e=clamp(T/.56),h=hands(p);if(T<.56){const k=e;bx_=mix(fall0.x,h.x,ease(k));by=mix(fall0.y,h.y-.33,k)+Math.sin(k*PI)*(fall0.y>2?.35:.9);bz=mix(0,h.z,Math.min(1,k*1.25));rz=mix(fall0.r,Math.round(fall0.r/TAU)*TAU-TAU,k)}else if(T<1.18||over){bx_=h.x;by=h.y-.33;bz=h.z+.06;held=true;throw0=null}else{throw0??=[h.x,h.y-.33,h.z];const k=clamp((T-1.18)/.55);const c=placeOf(s,G.t);bx_=mix(throw0[0],c,k);by=mix(throw0[1],s.h,k)+Math.sin(k*PI)*1.6;bz=mix(throw0[2],0,ease(k));rz=-TAU*ease(k)}wob=wobV=0}
  else{fall0=null;const a=G.angle();if(G.mode==='air'){const lean=G.flipT<0?-.12*clamp(G.T*6):0;rz=-TAU*(a<1?a:Math.round(a))+lean;if(a>=G.turns)rz=0;wob=wobV=0}else{wobV+=(-wob*190-wobV*9)*dt;wob+=wobV*dt;rz=wob}from=rz}
  if(title){rz=Math.sin(t*2)*.04}
  bottle.position.set(bx_,by,bz);bottle.scale.setScalar(1-.33*clamp(bz/ZS));const e=G.mode==='air'||miss?1:1-.16*Math.sin(clamp(sq)*PI);inner.scale.set(1/Math.sqrt(e),e,1/Math.sqrt(e));if(G.mode==='stand'&&!miss){inner.position.set(0,0,0);bottle.rotation.z=rz;const o=rz>0?-.2:.2;bottle.position.x+=o*(1-Math.cos(rz));bottle.position.y+=Math.abs(Math.sin(rz))*.2}else{inner.position.y=-TALL/2;bottle.position.y+=TALL/2*bottle.scale.y;bottle.rotation.z=rz}
  const lv=clamp(miss&&T>.7?Math.max(G.water,clamp((T-.7)*2.4)):title?1:G.water);water.scale.y=Math.max(.012,lv*.6);waterM.color.lerp(cA.set(F.c),1-Math.exp(-dt*6));waterM.emissive.copy(waterM.color);capM.color.set(F.k);labelM.color.set(hot?'#ffe27a':F.l);shellM.color.set(hot?'#ffe9a0':'#dff4ff');const low=lv<.36&&G.mode==='stand'&&!title,m=miss?2:low?2:joyT>0||G.mode==='air'&&G.flipT>=0||won?1:0;if(labelM.map!==faceT[m])labelM.map=faceT[m];bottle.rotation.y=held?0:.0;
  if(hot)rays.put(bottle.position.x,bottle.position.y+(G.mode==='stand'?.4:0),bz-.3,0,0,0,2.3+Math.sin(t*7)*.15,2.3,1,C('#c89a30'));
  if(G.mode==='stand'&&!title&&!over){const n=low?4:2;for(let i=0;i<n;i++){const k=(t*(low?1.7:1)+i/n)%1;const f=Math.max(0,k-.4),z=clamp(k*3);drop.put(G.x+.2+(low?i*.03-.04:0),G.y+.1-f*f*3.2,.2+f*1.6,0,0,0,z*1.15,z*1.15,z*1.15,C(F.c))}}
  if(dt>0&&!title&&G.mode==='air'&&(hot||G.flipT>=0)&&Math.random()<.8)scrap(bottle.position.x-.1,bottle.position.y,bz,hot?'#ffd23a':F.c,.9,.12,.4)}

/* ---------- the music ---------- */
const TUNES=[{speed:116,key:0,lead:[0,4,7,4,9,7,4,2],bass:[0,-3,5,-5],shift:3,seed:2},{speed:120,key:2,lead:[7,4,0,4,5,2,0,2],bass:[0,5,-3,-5],shift:2,seed:5},{speed:124,key:-3,lead:[0,3,7,10,7,3,5,2],bass:[0,-4,3,-2],shift:5,seed:9},{speed:130,key:0,lead:[0,7,4,7,9,12,7,4],bass:[0,0,5,-5],shift:3,seed:13,voice:'square'},{speed:136,key:3,lead:[12,7,4,7,9,5,4,0],bass:[0,5,-3,-5],shift:3,seed:17}],tuneOf=G=>TUNES[G.room];

/* ---------- what the rules say happened ---------- */
function happened(e,G){const X=G.x,Y=G.y;switch(e.k){
  case'jump':tone(260,560,.13,.17,'sine');hiss(900,2200,.1,.1);sq=0;break;
  case'flip':hiss(700,3200,.22,.2,.8);tone(420,980,.2,.12,'triangle');if(e.turns>1){chord([784,1047],.12,.07,.05)}for(let i=0;i<8;i++)scrap(X,Y+.4,0,FLAVOR[flavor].c,2.6,.13,.5,-1);break;
  case'land':sq=1;wobV=(G.off<0?1:-1)*(e.perfect?.6:2.4);tone(150,85,.1,.3,'sine');hiss(1900,700,.05,.16);if(e.same)break;if(e.perfect){joyT=.8;say(e.row>1?`Perfect x${e.row}!`:'Perfect!',e.row===3?'Next flips turn twice, for double points':'+'+e.n);chord([659,784+e.row*20,988+e.row*25],.2,.13,.06);burst(X,Y+.3,.2,16+Math.min(5,e.row)*5,4,.16)}else{tone(520,660,.1,.1,'triangle',.04);if(e.steps>1)say('Skipped one!','');for(let i=0;i<5;i++)scrap(X,Y+.05,.2,'#ffffff',1.8,.1,.35)}break;
  case'cap':chord([1175+e.n%6*60,1568+e.n%6*60],.1,.07,.04);for(let i=0;i<5;i++)scrap(e.x,e.y,0,'#ffd23a',2.6,.11,.45);break;
  case'room':flavor=e.m;joyT=1.3;say(ROOMS[e.m].n,FLAVOR[e.m].n+(e.heart?', +100, and a heart back':', +100'),2.4);chord([523,659,784,1047],.28,.12,.09);burst(X,Y+1,.3,30,5,.18);break;
  case'miss':say({side:'Bonk!',edge:'So close!',floor:'Too short!',tip:'Not upright!',dry:'All dripped out!'}[e.why],e.why==='dry'?'Do not wait too long':'');tone(300,90,.25,.26,'triangle');hiss(1500,400,.16,.24);for(let i=0;i<16;i++)scrap(X,Y+.5,.1,FLAVOR[flavor].c,4,.14,.6);if(G.hearts>0){hiss(600,300,.08,.2,1,.55);tone(500,900,.2,.12,'sine',1.15)}break;
  case'back':sq=1;wobV=2;tone(150,85,.1,.28,'sine');hiss(1900,700,.05,.14);break;
  case'won':say('What a trip!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(X+1,3.5,0,70,7,.2);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All five rooms':`${ROOMS[G.room].n}, ${Math.min(PER,G.at-G.room*PER)} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach)return'';const P=touchy()?'Tap':'Press Space',n=G.next();if(G.at>4)return'';if(G.mode==='stand')return G.at===0?P+' to jump':'The later you flip, the further you fly';if(G.mode==='air'&&G.flipT<0&&n&&n.best)return G.T>n.best-.12?P+' now to flip!':'Wait...';return''};
const infoOf=G=>`${G.at} landing${G.at===1?'':'s'}, ${G.caps} cap${G.caps===1?'':'s'}, ${G.longest} perfect in a row`;
const overOf=G=>G.won?'You flipped through the whole school!':'The bottle needs a break!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.bottleBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.bottleBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.BOTTLE={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
