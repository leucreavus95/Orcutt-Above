/* What the small 3D arcade games by the Game Dev team share: the picture, shapes made of colored parts, the student, sound made in code,
   the words on the screen, pausing, keeping score and keeping up on slow computers. A game brings its own rules and its own look.
   Start with kit({...}); what it takes is written there. The page itself only needs <body> and the style sheet arcade-kit.css. */
import {shadowShapes,lightStudent} from './student-light.js?v=202612260724';
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260724';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260724';
import * as K from './rumble-pose.js?v=202612260724';
export {THREE,K};
export const PI=Math.PI,TAU=PI*2,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},J=n=>(Math.random()-.5)*n,turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
export const near=(from,to,dt,rate)=>from+(to-from)*(1-Math.exp(-dt*rate));
export const HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})(),QS=new URLSearchParams(location.search),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MYLOOK=HOST&&HOST.look,$=id=>document.getElementById(id);
// a student with no saved look (the demo)
export const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
export function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
export const join=ps=>mergeGeometries([ps].flat(6)),ball=new THREE.SphereGeometry(1,18,13),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
export const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(cube,c,[x,y,z],[rx,ry,rz],[w,h,d]),orb=(c,x,y,z,a,b=a,d=a)=>part(ball,c,[x,y,z],[0,0,0],[a,b,d]);
export function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));return g.translate(...A.add(B).multiplyScalar(.5).toArray())}
// a block with round corners (seen from the front) and soft edges
export function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5}).translate(0,0,-d/2+b)}
export const flat=(l,d,b=.04)=>new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p=>new THREE.Vector2(...p))),{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1});
export const star=(r,a=.5,d=.08)=>{const l=[];for(let i=0;i<10;i++){const q=i/10*TAU+PI/2,e=(i%2?a:1)*r;l.push([Math.cos(q)*e,Math.sin(q)*e])}return flat(l,d,.03).translate(0,0,-d/2)};
export const shift=(ps,x,y,z=0,s=1,ry=0)=>[ps].flat(6).map(g=>{g=g.clone();if(s!==1)g.scale(s,s,s);if(ry)g.rotateY(ry);return g.translate(x,y,z)});
export const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,...o}),solid=paint(),shiny=paint({roughness:.35}),soft=new THREE.MeshLambertMaterial({vertexColors:true}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
export const mesh=(ps,m=solid,cast=true)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;return o};
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const texture=(w,h,f)=>{const t=new THREE.CanvasTexture(canvas(w,h,f));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},repeat=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

const ICON={sound:'<path d="M3 9v6h4l5 5V4L7 9z"/><path class="w" d="M15 8a5 5 0 0 1 0 8M17.5 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/><path class="x" d="m15 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.4"/>',pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'};
const TIER0=devicePixelRatio||1;

/* o: id (such as 'cross': its test door is window.CROSS with ?test=1), name, tag (one sentence), how (lines for a keyboard), touch (lines for fingers), over (heading at the end),
   newGame(rnd), a game G with phase ('play' while it runs, 'over' at the end), score, events [{k}], start(), step(1/60,input);
   sounds {name:()=>...}, tune {bpm,bass,high,key(G)}, happened(e,G), hud(G,dt), info(G), hint(G), snap(G) numbers that are drawn between two steps, draw(G,k,dt,t), resize(aspect,w,h), wipe(),
   input(), press(code) for a key going down, tap(x,y), swipe(0 up, 1 right, 2 down, 3 left), buttons [{key,label,icon,side}] for fingers, warm() draws everything once. */
export async function kit(o){
  document.body.insertAdjacentHTML('afterbegin',`<div id="view"></div><div id="fade"></div><div id="top"><div id="points">0</div><div id="more"></div><div id="where"></div></div>
<div class="tools"><button id="mute" aria-label="Turn sound off"><svg viewBox="0 0 24 24">${ICON.sound}</svg></button><button id="pausebtn" aria-label="Pause"><svg viewBox="0 0 24 24">${ICON.pause}</svg></button></div>
<div id="banner" aria-live="polite"></div><div id="hint" hidden></div><div id="pops"></div><div id="pads"></div>
<div class="over" id="pick" hidden><h2></h2><p></p><div id="cards"></div></div>
<div class="over" id="paused" hidden><h2>Paused</h2><button class="btn" id="resume">Keep going</button></div>
<div class="over" id="end" hidden><h2>${o.over||'Game over!'}</h2><h1 id="endscore"></h1><p id="endinfo"></p><button class="btn" id="again" hidden>Play again</button></div>
<div class="over" id="start"><h1>${o.name}</h1><div class="foot"><p>${o.tag}</p><div class="how k">${o.how.map(h=>`<span>${h}</span>`).join('')}</div><div class="how t">${o.touch.map(h=>`<span>${h}</span>`).join('')}</div><button class="btn" id="go" disabled>Loading</button><div id="load"><div id="bar"></div></div></div></div>`);
  const bar_=v=>$('bar').style.width=v*100+'%';bar_(.1);
  /* ---------- the picture ---------- */
  const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(o.fov||30,1.6,1,220);scene.background=new THREE.Color('#9fd8f5');scene.fog=new THREE.Fog('#9fd8f5',50,140);
  const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',2),sun=new THREE.DirectionalLight('#fff4dc',2.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:2,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);
  await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

  /* ---------- many copies of one shape, put down anew in every picture ---------- */
  const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[],white=new THREE.Color('#fff');
  function many(geo,mat=solid,n=60,shadow=false,catches=shadow){if(Array.isArray(geo))geo=join(geo);const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,white);scene.add(m);
    const q={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c=white){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));m.setColorAt(this.n++,c)},
      done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(q);return q}
  const glowT=texture(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}),60);
  const shade=many(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#140f2e',transparent:true,opacity:.28,depthWrite:false}),20);
  const chips=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),170),puffs_=many(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.6}),110);
  /* ---------- small things that fly ---------- */
  const bits=[],smoke=[],CONF=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];
  const drop=(x,y,z,c,v=3,s=.1,l=.7)=>{if(bits.length<150)bits.push({x,y,z,vx:J(v*1.4),vy:.4*v+Math.random()*v,vz:J(v),c:new THREE.Color(c),s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
  const puff=(x,y,z,c,n=5,v=2.4,s=.14)=>{for(let i=0;i<n&&smoke.length<90;i++)smoke.push({x:x+J(.5),y:y+Math.random()*.4,z:z+J(.4),vx:J(v),vy:Math.random()*v*.8,c:new THREE.Color(c),s:s*(.5+Math.random()),l:.6,t:.6})};
  const burst=(x,y,z,n=16,v=4,s=.12,l=CONF)=>{for(let i=0;i<n;i++)drop(x,y,z,l[i%l.length],v,s,.9)};
  function drawBits(dt){for(let i=bits.length;i--;){const q=bits[i];q.l-=dt;if(q.l<=0){bits.splice(i,1);continue}q.vy-=11*dt;q.vx*=1-dt*1.5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt;const f=Math.min(1,q.l*4)*q.s;chips.put(q.x,q.y,q.z,q.r,q.r*1.3,q.r*.7,f,f,f,q.c)}
    for(let i=smoke.length;i--;){const q=smoke[i];q.l-=dt;if(q.l<=0){smoke.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*3;puffs_.put(q.x,q.y,q.z,0,0,0,q.s*Math.sin(clamp(q.l/q.t)*PI*.9+.2),undefined,undefined,q.c)}}

  /* ---------- the student ----------
     at: where the feet are, and which way the figure faces. tip: turns around the hips. Put a pose in P with K.build or K.run, then call pose(dt, job); another job number is another kind of footing, and the feet glide over to it. */
  const ARMS=['Left','Right'].flatMap(s=>['Arm','ForeArm','Hand'].map(b=>s+b)),SIDES=['Left','Right'],FOOT=['x','y','z','pitch'];
  let asked=false;   // the graphics card starts with the scene while the first student is on the way
  async function student(look=MYLOOK||LOOK,size=1.8){fetchLooks([look]);if(!asked){asked=true;early(R,scene,camera)}const st=await makeStudent();await st.set(look,breath);const at=new THREE.Group(),tip=new THREE.Group(),HIP=.43*size;at.add(tip);tip.position.y=HIP;tip.add(st.root);st.root.scale.setScalar(size);st.root.position.y=-HIP;scene.add(at);
    const arms=Object.fromEntries(ARMS.map(b=>[b,new THREE.Quaternion()])),shown={},off={Left:{x:0,y:0,z:0,pitch:0},Right:{x:0,y:0,z:0,pitch:0}};let fresh=true,was=0;const p={st,at,tip,size,HIP,look,P:K.newPose(),A:K.newPose(),B:K.newPose(),ph:0,v:0,
      again(){fresh=true},
      // legs that keep pace with the ground: v in body heights a second
      run(dt,t,v,x={}){p.v=near(p.v,v,dt,18);p.ph=(p.ph+K.gait(Math.max(p.v,.05)).f*dt*ease(p.v/.12))%1;return K.run(p.P,{v:p.v,ph:p.ph,t,turn:0,push:0,...x})},
      pose(dt,job=1,quick=14){const P=p.P;for(const b of ARMS){const q=arms[b],a=q.angleTo(P.q[b]);if(fresh||dt<=0&&a>2)q.copy(P.q[b]);else if(a>1e-4)q.slerp(P.q[b],Math.min(1-Math.exp(-dt*34),dt*13/a));P.q[b].copy(q)}
        for(const n of SIDES){const f=K.footOf(P,n),w=shown[n],g=off[n];if(fresh||!w)for(const q of FOOT)g[q]=0;else if(job!==was)for(const q of FOOT)g[q]=w[q]-f[q];else for(const q of FOOT)g[q]*=Math.exp(-dt*quick);for(const q of FOOT)f[q]+=g[q];if(Math.abs(g.x)+Math.abs(g.y)+Math.abs(g.z)>.002)K.setFoot(P,n,f);shown[n]={...f}}
        was=job;fresh=false;K.put(P,st.bones)}};return p}
  const B3=(q,x)=>K.build(q,{hip:[0,0,0],hips:[0,0,0],chest:[0,0,0],head:[0,0,0],armL:{u:[.35,-.9,.1],f:[.15,-.8,.5]},armR:{u:[-.35,-.9,.1],f:[-.15,-.8,.5]},legL:{at:[.13,.068,.02],knee:[.25,0,1],out:12},legR:{at:[-.13,.068,-.02],knee:[-.25,0,1],out:12},...x});
  const POSE={
    ready:(q,t)=>{const b=Math.sin(t*2.6);return B3(q,{hip:[0,-.03+b*.006,0],hips:[8,0,0],chest:[12+b,0,0],head:[-9,0,0],armL:{u:[.5,-.8,-.05+b*.03],f:[.22,-.55,.8]},armR:{u:[-.5,-.8,-.05+b*.03],f:[-.22,-.55,.8]},legL:{at:[.115,.068,.05],knee:[.2,0,1],out:8},legR:{at:[-.115,.068,-.05],knee:[-.2,0,1],out:14}})},
    fly:(q,t)=>B3(q,{hips:[18,0,Math.sin(t*3)*4],chest:[14,Math.sin(t*3)*5,0],head:[-16,0,0],armL:{u:[.95,.2+Math.sin(t*7)*.08,.05],f:[.8,.32+Math.sin(t*7-.6)*.12,.3]},armR:{u:[-.95,.2-Math.sin(t*7)*.08,.05],f:[-.8,.32-Math.sin(t*7-.6)*.12,.3]},legL:{at:[.1,.13,-.17],pitch:52},legR:{at:[-.1,.19,-.23],pitch:60}}),
    flail:(q,t)=>B3(q,{hips:[10,0,Math.sin(t*5)*5],chest:[-6,Math.sin(t*6)*10,0],head:[6,0,0],armL:{u:[.85,.5+Math.sin(t*12)*.35,.2+Math.cos(t*12)*.35],f:[.6,.75,.3+Math.cos(t*12-.7)*.35]},armR:{u:[-.85,.5-Math.sin(t*12)*.35,.2-Math.cos(t*12)*.35],f:[-.6,.75,.3-Math.cos(t*12-.7)*.35]},legL:{at:[.12,.16+Math.sin(t*10)*.07,.05+Math.cos(t*10)*.1],pitch:20},legR:{at:[-.12,.16-Math.sin(t*10)*.07,.05-Math.cos(t*10)*.1],pitch:20}}),
    curl:q=>B3(q,{hips:[24,0,0],chest:[30,0,0],head:[14,0,0],armL:{u:[.5,-.3,.8],f:[-.35,.35,.75]},armR:{u:[-.5,-.3,.8],f:[.35,.35,.75]},legL:{at:[.11,.27,.16],pitch:10},legR:{at:[-.11,.23,.12],pitch:16}}),
    cheer:(q,t)=>{const b=Math.abs(Math.sin(t*6)),w=Math.sin(t*6);return B3(q,{hip:[0,-.035+b*.035,0],hips:[0,w*5,0],chest:[-7,w*4,w*2],head:[-8,0,-w*3],armL:{u:[.95,.32+b*.1,.12],f:[.62,.85,.12]},armR:{u:[-.95,.32+b*.1,.12],f:[-.62,.85,.12]},legL:{at:[.115,.068,.02],out:14},legR:{at:[-.115,.068,-.02],out:14}})}};

  /* ---------- sound: everything is made here, no files ---------- */
  let AC=null,out=null,tune=null,muted=false;const KEY=o.id;try{muted=localStorage[KEY+'Mute']==='1'}catch(e){}
  function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.34;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
  function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(g).connect(into);s.start(t);s.stop(t+len+.02)}
  function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
  const notes=(l,len=.18,vol=.12,gap=.06,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,vol,type,i*gap));
  const SOUND={star:()=>notes([988,1319],.17,.13),best:()=>notes([659,784,988,1319],.24,.13,.09),over:()=>[392,370,349,262].forEach((f,i)=>tone(f,f*.97,i>2?.7:.28,.18,'triangle',i*.26)),power:()=>notes([523,784,1047],.2,.13,.07),bell:()=>{for(let i=0;i<9;i++){tone(1250,1240,.09,.1,'square',i*.09);tone(940,930,.09,.08,'square',i*.09+.045)}},...o.sounds({tone,hiss,notes})};
  const last={},sound=(k,gap=60,a)=>{const n=performance.now();if(n-(last[k]||-1e4)<gap)return;last[k]=n;SOUND[k](a)};
  function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage[KEY+'Mute']=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
  let beatAt=0,beat=0;const hz=n=>196*2**(n/12);
  function music(G){if(!AC||muted||paused||G.phase==='over'||G.phase==='pick'||!o.tune)return;const T=o.tune;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(T.fast?T.fast(G):T.bpm)/2,key=T.key?T.key(G):0;
    while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=Math.floor(beat/16)%8,l=T.bass[i],h=T.high[i];if(l!==null)tone(hz(key+l-12),hz(key+l-12)*.99,.18,.24,'triangle',d,tune);if(i%4===2)hiss(5200,4200,.035,.09,2,d,tune);if(i%8===4)hiss(1900,1100,.06,.14,1.2,d,tune);if(b>1&&h!==null&&noise(b*16+i)>.2)tone(hz(key+h+(b>5?5:0)),hz(key+h+(b>5?5:0))*.997,.15,.075,b%4===3?'square':'triangle',d,tune);beat++;beatAt+=len}}

  /* ---------- the screen on top ---------- */
  let banner=0,best=0,beaten=false,shake=0,fadeIn=0;const pops=[],POP=31,shown={};
  const set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
  function say(a,b='',secs=1.5){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=secs}
  function pop(text,x,y,z=0,c='#fff'){const e=document.createElement('div');e.className='pop';e.textContent=text;e.style.color=c;$('pops').append(e);pops.push({e,x,y,z,t:0});if(pops.length>5)pops.shift().e.remove()}
  function drawPops(dt){for(let i=0;i<pops.length;i++){const q=pops[i];q.t+=dt;if(q.t>1.1){q.e.remove();pops.splice(i--,1);continue}P3.set(q.x,q.y+q.t*1.1,q.z).project(camera);q.w||=q.e.offsetWidth;const X=clamp((P3.x+1)/2*innerWidth,q.w/2+8,innerWidth-q.w/2-8),at=d=>clamp((1-P3.y)/2*innerHeight+d,70,innerHeight-20),free=d=>pops.every((p,j)=>j>=i||Math.abs(p.X-X)>(p.w+q.w)/2+4||Math.abs(p.Y-at(d))>=POP-1);q.dy=[q.dy||0,-POP,POP,-POP*2,POP*2,-POP*3,POP*3].find(free)||0;q.X=X;q.Y=at(q.dy);q.e.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${q.Y.toFixed(1)}px) scale(${(q.t<.12?.6+q.t*4:1).toFixed(2)})`;q.e.style.opacity=clamp((1.1-q.t)*4)}}
  // three things to choose from: l is a list of {n,d,icon}; done(i) hears which one
  let picking=null,pickAt=0;
  function offer(title,text,l,done){$('pick').children[0].textContent=title;$('pick').children[1].textContent=text;$('cards').innerHTML='';l.forEach((c,i)=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${c.icon}</svg><b></b><span></span>`;b.children[1].textContent=c.n;b.lastChild.textContent=c.d;b.onclick=()=>choose(i);$('cards').append(b)});$('pick').hidden=false;$('banner').classList.remove('on');letGo();picking=done;pickAt=performance.now();setTimeout(()=>{if(picking===done)$('cards').firstChild.focus()},450)}
  function choose(i){if(!picking||performance.now()-pickAt<450&&!QS.has('test'))return;const f=picking;picking=null;$('pick').hidden=true;letGo();focus();f(i);hear()}
  function hud(dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));if(o.hud)o.hud(G,dt,set);const h=o.hint&&G.phase==='play'&&!(banner>0)?o.hint(G,touchy())||'':'';set('hint',h,v=>{$('hint').hidden=!v;$('hint').innerHTML=v});
    if(best&&!beaten&&G.score>best){beaten=true;sound('best');say('New best!')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
  function finish(){const n=G.score,info=o.info(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage[KEY+'Best']=n}catch(e){}
    setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)setTimeout(()=>$('again').focus(),300)},o.after??900);
    if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
    if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},2900)}

  /* ---------- controls ---------- */
  const keys=new Set(),fingers=new Map();let paused=false,G=null,title=true;
  const MINE=['Space','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],playing=()=>G&&!title&&G.phase!=='over'&&G.phase!=='pick',letGo=()=>{keys.clear();fingers.clear()},live=()=>playing()&&!paused;
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,enter=c==='Enter'||c==='Space';
    if(!$('start').hidden){if(enter&&!$('go').disabled&&!e.repeat){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if(enter&&!$('again').hidden&&!e.repeat){e.preventDefault();$('again').click()}return}
    if(!$('pick').hidden){const n='123'.indexOf(e.key),l=[...$('cards').children];if(n>=0&&l[n])choose(n);else if(/Arrow|Key[AD]/.test(c)){e.preventDefault();const i=l.indexOf(document.activeElement);l[(i+(/Right|Down|KeyD/.test(c)?1:-1)+l.length)%l.length].focus()}return}
    if(MINE.includes(c))e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(enter){e.preventDefault();pause(false)}return}if(!playing())return;keys.add(c);if(o.press)o.press(c,G)});
  addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{letGo();if(playing())pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause(true)});
  const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());const finger=e=>{if(e.pointerType==='touch'&&!touchy()){document.body.classList.add('touch');resize()}};
  view.addEventListener('pointerdown',e=>{e.preventDefault();focus();finger(e);if(e.button>0||!live())return;try{view.setPointerCapture(e.pointerId)}catch(x){}fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,sx:e.clientX,sy:e.clientY,swiped:false,t:performance.now()});if(o.down)o.down(e.clientX,e.clientY,G)});
  view.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f)return;f.x=e.clientX;f.y=e.clientY;const dx=f.x-f.sx,dy=f.y-f.sy;if(o.swipe&&Math.hypot(dx,dy)>26&&(!f.swiped||o.swipes)){f.swiped=true;f.sx=f.x;f.sy=f.y;o.swipe(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy<0?0:2,G)}});
  const up=e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);if(e.type==='pointerup'&&live()&&!f.swiped&&o.tap)o.tap(f.x,f.y,G)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  for(const b of o.buttons||[]){const e=document.createElement('button');e.className='pad '+(b.side||'right');e.setAttribute('aria-label',b.label);e.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true">${b.icon}</svg><i></i>`;e.dataset.key=b.key;e.addEventListener('contextmenu',x=>x.preventDefault());e.addEventListener('pointerdown',x=>{x.preventDefault();finger(x);if(!live())return;try{e.setPointerCapture(x.pointerId)}catch(q){}keys.add(b.key);e.classList.add('on');if(o.press)o.press(b.key,G)});for(const k of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(k,()=>{keys.delete(b.key);e.classList.remove('on')});$('pads').append(e)}
  $('go').onclick=()=>begin();$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
  function pause(on){if(on&&!playing())return;paused=on;$('paused').hidden=!on;letGo();if(!on)focus()}
  let input=()=>o.input?o.input(keys,fingers,G):null;

  /* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
  const TIER=[[Math.min(2,TIER0),2048],[Math.min(1.5,TIER0),1024],[Math.min(1.25,TIER0),1024],[Math.min(1,TIER0),1024],[Math.min(1,TIER0),0]];let tier=0,times=[],first=0,settled=false;
  function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
  function resize(){const w=innerWidth,h=Math.max(1,innerHeight);R.setSize(w,h,false);camera.aspect=w/h;if(o.resize)o.resize(w/h,w,h,title);camera.updateProjectionMatrix()}
  addEventListener('resize',resize);
  // the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
  const noShade=lighter(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
  function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

  /* ---------- playing ---------- */
  let was=0,left=0,clock=0,hold=false,before=null;
  const snap=()=>({G,...o.snap(G)});
  function between(a,b,f){if(!a||a.G!==b.G||a.jump!==b.jump)return{...b,ahead:0};const k={...b,ahead:(f-1)/60};for(const q in b)if(typeof b[q]==='number')k[q]=mix(a[q],b[q],f);return k}   // the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places. ahead: seconds from the last step, never above 0
  function hear(){for(const e of G.events.splice(0)){if(o.happened)o.happened(e,G);if(e.k==='over'){sound('over');finish()}}}
  function advance(dt){clock+=paused?0:dt;if(!title&&!paused){left=Math.min(left+dt,.1);while(left>=1/60-1e-6){before=snap();G.step(1/60,input());left-=1/60;hear()}music(G)}
    const now=snap(),d=paused?0:dt;shake=Math.max(0,shake-d);fadeIn=Math.max(0,fadeIn-d*3.2);set('fade',fadeIn.toFixed(2),v=>$('fade').style.opacity=v);
    o.draw(G,title||hold||paused?{...now,ahead:0}:between(before,now,clamp(left*60)),d,clock);if(!CALM&&shake>0){camera.position.x+=J(shake*.6);camera.position.y+=J(shake*.6)}drawBits(d);for(const a of all)a.done();drawPops(d);R.render(scene,camera);if(!title)hud(d)}
  function frame(n){requestAnimationFrame(frame);if(hold||!G)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
  function wipe(){bits.length=smoke.length=0;for(const q of pops.splice(0))q.e.remove();left=0;before=null;shake=0;banner=0;picking=null;$('pick').hidden=true;$('banner').classList.remove('on');for(const k in shown)delete shown[k];if(o.wipe)o.wipe()}
  function begin(){try{best=HOST?HOST.best||0:+localStorage[KEY+'Best']||0}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('end').hidden=true;document.body.classList.add('live');wipe();G=o.newGame(Math.random);beaten=false;beat=0;G.start();hear();letGo();paused=false;$('paused').hidden=true;resize();focus();was=performance.now()}
  const T={THREE,R,scene,camera,hemi,sun,many,all,halo,shade,student,B3,POSE,CONF,drop,puff,burst,say,pop,offer,sound,set,touchy,keys,fingers,$,HOST,
    get G(){return G},set G(g){wipe();G=g;hear()},get title(){return title},get paused(){return paused},get best(){return best},shake:s=>{shake=Math.max(shake,s)},fade:v=>{fadeIn=v},light(p){lightStudent(p.st,shapes)},
    begin,advance,pause,choose,newGame:o.newGame,hold:v=>{hold=v},quality:l=>{settled=true;quality(l)},set auto(f){input=f},get tier(){return tier},
    // when everything is made: draws it all once, so nothing has to be prepared in the middle of a game, and opens the start button
    async open(students=[]){bar_(.8);mute(muted);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');G=o.newGame(Math.random);G.start();G.events.length=0;quality(0);for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}if(o.warm)o.warm();await programs(R,scene,camera);R.render(scene,camera);bar_(1);if(o.wipe)o.wipe();advance(.016);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus();setTimeout(()=>students.forEach(p=>lightStudent(p.st,shapes)),250);if(QS.has('test'))window[KEY.toUpperCase()]=Object.assign(T,o.test||{})}};
  return T}
export const failed=e=>{console.error(e);const g=$('go');if(!g)return;$('load').hidden=true;g.textContent='Try again';g.disabled=false;g.onclick=()=>location.reload()};
