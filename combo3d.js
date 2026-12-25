/* The look, the sound and the controls of Locker Combo. What happens (the needle, the gems, the lockers) is decided in combo-rules.js; this draws it.
   The hallway runs along x, a giant locker every WIDE metres; the wall is at the back and the student stands in front, left of each locker. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612251118';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612251118';
import {shadowShapes,lightStudent} from './student-light.js?v=202612251118';
import * as K from './rumble-pose.js?v=202612251118';
import {newGame,HALLS,PER,LAST,WIDE} from './combo-rules.js?v=202612251118';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
let look=LOOK,best=0;try{look=HOST&&HOST.look||LOOK;best=HOST?HOST.best||0:+localStorage.comboBest||0}catch(e){}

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
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.comboMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.24,vol=.13,gap=.08)=>l.forEach((f,i)=>tone(f,f,len,vol,'triangle',i*gap)),hz=n=>220*2**(n/12);
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.comboMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. TUNE: speed, key, lead and bass of the game
let beatAt=0,beat=0;
function music(G){if(!AC||muted||paused||title||G.phase==='over')return;const M=tuneOf(G),len=60/M.speed/2;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,b=M.bass[Math.floor(beat/16)%M.bass.length]+M.key;if(i%4===0||i%8===6)tone(hz(b-12),hz(b-12),len*1.5,.2,'triangle',d,tune);if(i%2)hiss(5600,4600,.04,.04,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.09,.8,d,tune);
    const n=M.lead[(i+Math.floor(beat/64)*M.shift)%M.lead.length];if(noise(beat%64+M.seed)>.36)tone(hz(M.key+n+12),hz(M.key+n+12),len*1.3,.075,M.voice||'triangle',d,tune);beat++;beatAt+=len}}

const SIZE=2.05,CY=3.25,RR=1.5,DW=3.7,DH=6;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:9,bottom:-7,near:1,far:44});

/* ---------- the five hallways ---------- */
const H=[
  {wall:'#ffe9bd',low:'#8fc7ee',line:'#ffffff',main:'#2f7fe0',side:['#3f92f0','#2b74d0','#54a4f7'],floor:['#dfe9f4','#c4d6ea'],in:'#1c4a90',light:'#ffffff',hemi:2,sun:2.2},
  {wall:'#ffd9a8',low:'#c98a4c',line:'#ffc62e',main:'#e2433a',side:['#ee5a4c','#cf372f','#f47461'],floor:['#e2ab6c','#d59b5b'],in:'#7a1f1c',light:'#fff2cc',hemi:2,sun:2.2},
  {wall:'#4a4a8c',low:'#35356e',line:'#8a7fe0',main:'#6a3fc0',side:['#7a4fd4','#5a34a8','#8a62e0'],floor:['#4d4f8a','#41437a'],in:'#241250',light:'#b9a8ff',hemi:1.35,sun:1.25},
  {wall:'#d8f2fb',low:'#9fd8ee',line:'#ffffff',main:'#36b3cf',side:['#4cc4dd','#2ba0bd','#74d6ea'],floor:['#eefaff','#d3eef8'],in:'#14607a',light:'#e6fbff',hemi:2.1,sun:2.1},
  {wall:'#fff0c4',low:'#e8b64a',line:'#fff8e0',main:'#f0a51e',side:['#ffbd3a','#e0951a','#ffcf62'],floor:['#a8483a','#96392e'],in:'#7a4708',light:'#fff0b0',hemi:2,sun:2.3}];
const hallOf=i=>Math.min(4,Math.max(0,Math.floor(i/PER))),isVault=i=>i%PER===PER-1,r01=(i,k)=>noise(i*7.31+k*3.77);
const tiles=H.map(h=>{const t=texture(canvas(512,512,(x,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=h.floor[(i+j)%2];x.fillRect(i*128,j*128,128,128);x.strokeStyle='rgba(20,30,60,.12)';x.lineWidth=2;x.strokeRect(i*128,j*128,128,128);x.fillStyle='rgba(255,255,255,.10)';x.fillRect(i*128+6,j*128+6,116,8)}}),1);t.repeat.set(WIDE/3.9,2.2);return new THREE.MeshStandardMaterial({map:t,roughness:.42})});
// vents, a handle and a number plate: what makes a box a locker
const vents=(x,y,w,z,c,n=4)=>Array.from({length:n},(_,i)=>box(c,x,y-i*.17,z,w,.07,.03));
function sideLocker(x,c,z,k){const w=1.26,h=5.4,o=[part(slab(w,h,1,.05,.03),c,[x,h/2+.12,z-.5]),part(slab(w-.16,h-.24,.06,.05,.02),c,[x,h/2+.12,z+.02]),vents(x,h-.5,w*.5,z+.06,'rgb(28,38,78)'),vents(x,1.3,w*.5,z+.06,'rgb(28,38,78)'),box('#dfe6f2',x+w*.3,h*.52,z+.09,.1,.5,.08),part(slab(.34,.2,.03,.03,.01),'#fff8e4',[x-w*.16,h*.62,z+.06])];
  if(noise(k*5.3)>.55)o.push(part(starG(.17,.03),PAL[k%6],[x-.1,h*.44,z+.07],[0,0,noise(k)*2]));else if(noise(k*5.3)>.3)o.push(box(PAL[(k+2)%6],x-.08,h*.42,z+.06,.34,.42,.02,0,noise(k)*.3-.15),box('#ffffff',x-.08,h*.42+.03,z+.072,.24,.24,.01,0,noise(k)*.3-.15));return o}
const crate=(x,y,z,c,s=1)=>[part(slab(.95*s,.7*s,.8*s,.05,.03),c,[x,y+.35*s,z]),box('#fff0cc',x,y+.35*s,z+.41*s,.4*s,.22*s,.02)],plant=(x,y,z)=>[part(rod(.3,.22,.46,14),'#e2703a',[x,y+.23,z]),...Array.from({length:9},(_,i)=>part(ball,i%2?'#3fae5a':'#57c873',[x+Math.cos(i*2.4)*.26,y+.72+(i%3)*.14,z+Math.sin(i*2.4)*.2],[Math.sin(i*2.4)*.7,0,-Math.cos(i*2.4)*.7],[.1,.36,.05]))],trophy=(x,y,z,s=1)=>[part(rod(.3*s,.34*s,.2*s,16),'#6b4022',[x,y+.1*s,z]),part(rod(.07*s,.12*s,.3*s,12),GOLD,[x,y+.35*s,z]),part(new THREE.SphereGeometry(.34*s,18,10,0,TAU,PI/2,PI/2),GOLD,[x,y+.84*s,z]),part(rod(.34*s,.34*s,.06*s,18),'#ffe08a',[x,y+.85*s,z]),part(ring(.18*s,.04*s,16),GOLD,[x-.36*s,y+.68*s,z]),part(ring(.18*s,.04*s,16),GOLD,[x+.36*s,y+.68*s,z])],bball=(x,y,z,s=.36)=>[part(ball,'#f07a22',[x,y+s,z],[0,0,0],[s,s,s]),part(ring(s+.004,.014,24),'#3a1c10',[x,y+s,z]),part(ring(s+.004,.014,24),'#3a1c10',[x,y+s,z],[0,PI/2,0])];
const lamp=(x,h)=>[box('#5a6078',x,9.4,.9,.05,1.8,.05),part(slab(2.6,.16,.7,.05,.03),'#e8edf5',[x,8.45,.9])],lampS=x=>[box('#fffbe6',x,8.35,.9,2.4,.06,.52)];
const ICE='#f4fcff';
/* one stretch of the hallway: wall, small lockers and things on top of them; the giant locker itself opens, so it is made apart */
const Zw=-.9,frameZ=-.42;
const wallT=H.map((h,k)=>texture(canvas(998,832,(x,w,q)=>{const Y=v=>q-(v+.0)*78,X=v=>(v+WIDE/2)*128;x.fillStyle=h.wall;x.fillRect(0,0,w,q);for(let i=0;i<500;i++){x.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(30,20,60,.03)';x.fillRect(noise(i)*w,noise(i+.4)*q,3+noise(i+1)*6,3+noise(i+2)*6)}
  if(k===1){for(let r=0;r<26;r++)for(let i=-1;i<17;i++){x.strokeStyle='rgba(150,80,30,.16)';x.lineWidth=2;x.strokeRect(i*64+(r%2?32:0),r*32,64,32)}}if(k===3)for(let i=0;i<9;i++){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=4;const a=noise(i)*w,b=noise(i+9)*q*.5,s=14+noise(i+3)*20;for(let j=0;j<3;j++){const c=Math.cos(j*PI/3)*s,d=Math.sin(j*PI/3)*s;x.beginPath();x.moveTo(a-c,b-d);x.lineTo(a+c,b+d);x.stroke()}}if(k===2)for(let i=0;i<20;i++){x.fillStyle='rgba(255,240,170,.7)';x.beginPath();x.arc(noise(i)*w,noise(i+9)*q*.35,2+noise(i+3)*3,0,TAU);x.fill()}if(k===4)for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.fillStyle='rgba(240,170,40,.16)';x.save();x.translate(i*128+(j%2?64:0),j*110+30);x.rotate(PI/4);x.fillRect(-16,-16,32,32);x.restore()}
  x.fillStyle=h.low;x.fillRect(0,Y(1.1),w,q);x.fillStyle=h.line;x.fillRect(0,Y(1.16),w,9);x.fillStyle='rgba(20,20,60,.25)';x.fillRect(0,Y(.25),w,q)})));
const wallM=wallT.map(t=>new THREE.MeshStandardMaterial({map:t,roughness:.92}));
// the wall has an opening behind each giant locker
const wallG=(()=>{const a=WIDE/2,b=10.67,w=DW/2,h=DH+.15,s=new THREE.Shape();s.moveTo(-a,0);s.lineTo(-w,0);s.lineTo(-w,h);s.lineTo(w,h);s.lineTo(w,0);s.lineTo(a,0);s.lineTo(a,b);s.lineTo(-a,b);const g=new THREE.ShapeGeometry(s),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/WIDE+.5,p.getY(i)/b);return g})();
function stretch(i){const k=hallOf(i),h=H[k],g=new THREE.Group(),o=[],s=[],half=WIDE/2;
  const wall=new THREE.Mesh(wallG,wallM[k]);wall.position.set(0,0,Zw);wall.receiveShadow=true;const up=new THREE.Mesh(new THREE.PlaneGeometry(WIDE,9),new THREE.MeshStandardMaterial({color:h.wall,roughness:.92}));up.position.set(0,10.67+4.5,Zw);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(WIDE,8.6).rotateX(-PI/2),tiles[k]);fl.position.set(0,0,3.3);fl.receiveShadow=true;const front=new THREE.Mesh(new THREE.PlaneGeometry(WIDE,9),new THREE.MeshStandardMaterial({color:h.floor[1],roughness:.8}));front.position.set(0,-4.5,7.6);g.add(wall,up,fl,front);
  for(const[x,j]of[[-3.22,0],[2.62,1]])o.push(sideLocker(x,h.side[(i+j+60)%3],frameZ,i*3+j+60));
  // on top of the small lockers
  const tops=[()=>crate(0,0,0,PAL[(i+61)%6],.9),()=>plant(0,0,0),()=>bball(0,0,0),()=>[box(PAL[(i+60)%6],0,.12,0,.95,.22,.7),box(PAL[(i+62)%6],.05,.34,0,.85,.2,.66,.2),box(PAL[(i+64)%6],-.03,.54,0,.8,.2,.62,-.1)],()=>trophy(0,0,0)],T1=k===4?4:k===1?[2,4,0][i%3]:Math.floor(r01(i,1)*4),T2=k===4?(i%2?4:1):Math.floor(r01(i,2)*4);
  o.push(move(tops[T1](),-3.22,5.52,-.85),move(tops[T2](),2.62,5.52,-.85));
  if(!(i%2))o.push(lamp(-half,h)),s.push(lampS(-half));
  if(k===3){for(const[x,w]of[[-3.22,1.3],[2.62,1.3]]){o.push(part(ball,ICE,[x,5.52,-.8],[0,0,0],[w*.62,.26,.62]),part(ball,ICE,[x-.5,5.5,-.62],[0,0,0],[.3,.2,.4]));for(let j=0;j<4;j++)o.push(part(rod(.05,.004,.3+r01(i,j+x)*.45,7),'#bdeaff',[x-.5+j*.33,5.42-.15-r01(i,j+x)*.2,-.36]))}o.push(part(ball,ICE,[-half+.2,0,-.5],[0,0,0],[.9,.42,.5]),part(ball,ICE,[half-.35,0,-.45],[0,0,0],[.7,.3,.45]))}
  if(k===2){const x=-half+.02;if(i%2)s.push(part(ball,'#fff3b8',[x+.02,7.3,Zw+.02],[0,0,0],[.62,.62,.03])),o.push(part(ball,'#4a4a8c',[x+.28,7.45,Zw+.05],[0,0,0],[.52,.52,.03]))}
  if(i&&i%PER===0)o.push(box(h.line,-half,4.9,-.45,.42,9.8,1),box(GOLD,-half,.5,.06,.46,.14,.04),box(GOLD,-half,7.6,.06,.46,.14,.04));
  g.add(mesh(o,solid,true,null));if(s.length)g.add(mesh(s,glow,false,null));return g}

/* ---------- the giant locker: a cabinet you can look into, and its door with the lock ---------- */
const inside=h=>[box(h.in,0,DH/2+.1,-2.6,DW,DH,.1),box(h.in,-DW/2,DH/2+.1,-1.5,.12,DH,2.3),box(h.in,DW/2,DH/2+.1,-1.5,.12,DH,2.3),box(h.in,0,.1,-1.5,DW,.16,2.3),box(h.in,0,DH+.1,-1.5,DW,.16,2.3)];
function locker(i){const k=hallOf(i),h=H[k],v=isVault(i),g=new THREE.Group(),door=new THREE.Group(),steel=v?'#aeb8cc':h.main,edge=v?'#7f8aa4':h.side[1];
  const fr=v?'#8a94ac':h.side[2];g.add(mesh([inside(v?{in:'#5a3a08'}:h),box(fr,-DW/2-.09,DH/2+.1,frameZ,.2,DH+.3,.5),box(fr,DW/2+.09,DH/2+.1,frameZ,.2,DH+.3,.5),box(fr,0,DH+.22,frameZ,DW+.38,.24,.5),box(fr,0,.06,frameZ,DW+.38,.14,.5)],solid,true,null));
  const d=[part(slab(DW-.06,DH-.06,.22,.08,.04),steel,[0,DH/2,0]),part(slab(DW-.4,DH-.4,.06,.08,.02),v?'#c4cddd':h.side[0],[0,DH/2,.12]),part(slab(DW-.5,DH-.5,.05,.08,.02),v?'#8a94ac':h.side[1],[0,DH/2,-.13])];
  if(v){for(let a=0;a<4;a++)for(let b=0;b<2;b++)d.push(part(ball,'#7f8aa4',[(b?1:-1)*(DW/2-.34),.6+a*1.6,.16],[0,0,0],[.12,.12,.07]));d.push(box(GOLD,0,DH-.55,.16,1.9,.12,.04),box(GOLD,0,.62,.16,1.9,.12,.04))}
  else d.push(vents(0,DH-.42,1.5,.16,h.in,3),vents(0,.98,1.5,.16,h.in,3),box('#dfe6f2',-DW/2+.36,2.1,.2,.16,.8,.14));
  // the back of the door, seen once it is open: a mirror and pictures
  d.push(part(slab(1.1,1.5,.03,.06,.01),'#dff4ff',[-.6,4,-.17]),part(slab(1.24,1.64,.02,.06,.01),'#ffffff',[-.6,4,-.155]),box('#ffe58a',.75,4.3,-.17,.8,.6,.02,0,.1),box('#ff8fb0',.8,3.5,-.17,.6,.7,.02,0,-.12),part(starG(.24,.02),GOLD,[.1,2.5,-.17]),box('#7cf0b0',-.7,2.3,-.17,.7,.5,.02,0,.08));
  const body=mesh(d,v?shiny:solid,true,null);body.position.x=-DW/2;door.add(body);door.position.set(DW/2,.1,frameZ+.1);g.add(door);
  g.door=door;g.i=i;return g}
// the lock: one for all lockers, on the door that is being opened
const numbers=['#ffffff','#ffd23a'],numT={},numberM=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false});const numAt=n=>numT[n]??=texture(canvas(256,256,x=>{x.fillStyle='#ffffff';x.font=(n>9?150:180)+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(n,128,138)}));for(let i=0;i<13;i++)numAt(i);
const lock=new THREE.Group(),dial=new THREE.Group(),shackle=mesh([part(ring(.78,.17,30,PI),'#c8d0e0',[0,.35,0]),part(rod(.17,.17,.7,16),'#c8d0e0',[-.78,0,0]),part(rod(.17,.17,.7,16),'#c8d0e0',[.78,0,0])],shiny,true,null);
const disc=(c,r,d,z)=>part(rod(r,r,d,56),c,[0,0,z],[PI/2,0,0]),bodyL=mesh([disc('#aab4c8',1.78,.34,0),part(ring(1.78,.07,60),'#dfe6f2',[0,0,.14]),disc('#1b2036',1.7,.06,.16),part(ring(1.24,.045,56),'#dfe6f2',[0,0,.2])],shiny,true,null);
const face=new THREE.Mesh(new THREE.CircleGeometry(1.2,56),new THREE.MeshStandardMaterial({roughness:.4,map:texture(canvas(640,640,x=>{x.translate(320,320);x.fillStyle='#2b3252';x.beginPath();x.arc(0,0,320,0,TAU);x.fill();for(let i=0;i<40;i++){x.save();x.rotate(i/40*TAU);x.fillStyle='#ffffff';x.fillRect(-3,-312,6,i%5?26:50);if(i%5===0){x.font='58px '+FONT;x.textAlign='center';x.fillText(i,0,-204)}x.restore()}x.fillStyle='#1b2036';x.beginPath();x.arc(0,0,182,0,TAU);x.fill();x.strokeStyle='#aab4c8';x.lineWidth=8;x.stroke()}))}));face.position.z=.2;dial.add(face);
const num=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),numberM);num.position.z=.23;
const needle=mesh([part(slab(.74,.13,.12,.05,.03),'#fff6d8',[RR-.03,0,.3]),part(ball,'#fff6d8',[RR+.2,0,.3],[0,0,0],[.1,.1,.08])],new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),true,null);
lock.add(shackle,bodyL,dial,num,needle);shackle.position.y=1.7;scene.add(lock);
const gemG=(()=>{const g=new THREE.CylinderGeometry(.62,1,.5,8,1).rotateX(PI/2).toNonIndexed();g.computeVertexNormals();return g})(),gemC={gem:['#35e08a','#0a8a4a'],gold:['#ffd23a','#c87a00'],trap:['#ff3b4e','#b00018'],ice:['#58d0ff','#0a6ad0']},gemM=new THREE.MeshStandardMaterial({roughness:.2,transparent:true}),gemO=new THREE.Mesh(gemG,gemM);lock.add(gemO);
const arcM=new THREE.MeshBasicMaterial({transparent:true,opacity:.5,toneMapped:false}),arcs=new Map(),arcAt=s=>{const k=Math.round(s*50);if(!arcs.has(k))arcs.set(k,new THREE.RingGeometry(1.29,1.69,20,1,-k/50,k/25));return arcs.get(k)},arc=new THREE.Mesh(arcAt(.2),arcM);arc.position.z=.205;lock.add(arc);
const cross=mesh([box('#ffffff',0,0,0,.5,.1,.05,0,.785),box('#ffffff',0,0,0,.5,.1,.05,0,-.785)],glow,false,null);lock.add(cross);
const halo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));lock.add(halo);
const shine=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffe08a'}));scene.add(shine);

/* ---------- what falls out ---------- */
const toysG={
  ball:[join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.3,.3,.3])]),.3],basket:[join(bball(0,-.32,0,.32)),.32],
  duck:[join([part(ball,'#ffd23a',[0,-.04,0],[0,0,0],[.27,.2,.22]),part(ball,'#ffd23a',[.17,.21,0],[0,0,0],[.15,.15,.15]),part(ball,'#ff8a2a',[.34,.18,0],[0,0,0],[.09,.035,.07]),part(ball,'#22242e',[.27,.26,.1],[0,0,0],[.025,.03,.025]),part(ball,'#22242e',[.27,.26,-.1],[0,0,0],[.025,.03,.025]),part(ball,'#ffc21a',[-.24,.08,0],[0,0,.6],[.11,.07,.09]),part(ball,'#ffc21a',[-.02,0,.19],[0,0,.2],[.14,.09,.05]),part(ball,'#ffc21a',[-.02,0,-.19],[0,0,.2],[.14,.09,.05])]),.24],
  balloon:[join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.36,.42,.36]),part(rod(.01,.07,.1,10),'#ffffff',[0,-.45,0]),bar('#e8e8f0',[0,-.5,0],[.05,-1.3,0],.012,5)]),.4],
  book:[join([box('#ffffff',0,0,0,.5,.12,.38),box('#fff4dc',.02,0,.01,.48,.08,.38)]),.09],
  shoe:[join([part(slab(.62,.1,.24,.04,.02),'#ffffff',[0,-.1,0]),part(ball,'#ff5a4d',[.1,.0,0],[0,0,0],[.24,.13,.12]),part(ball,'#ff5a4d',[-.14,.07,0],[0,0,0],[.16,.18,.12]),box('#ffffff',.08,.12,0,.16,.03,.14)]),.16],
  ghost:[join([part(ball,'#ffffff',[0,.1,0],[0,0,0],[.3,.36,.26]),part(rod(.3,.34,.4,16),'#ffffff',[0,-.12,0]),...[0,1,2,3,4,5].map(i=>part(ball,'#ffffff',[Math.cos(i*TAU/6)*.25,-.32,Math.sin(i*TAU/6)*.22],[0,0,0],[.11,.1,.11])),part(ball,'#2a2448',[-.11,.14,.245],[0,0,0],[.05,.075,.03]),part(ball,'#2a2448',[.11,.14,.245],[0,0,0],[.05,.075,.03]),part(ball,'#2a2448',[0,-.03,.29],[0,0,0],[.06,.045,.03]),part(ball,'#ffb0c8',[-.2,.02,.235],[0,0,0],[.05,.03,.02]),part(ball,'#ffb0c8',[.2,.02,.235],[0,0,0],[.05,.03,.02])]),.4],
  candy:[join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.2,.18,.18]),part(rod(.16,.03,.18,8),'#ffffff',[.26,0,0],[0,0,PI/2]),part(rod(.03,.16,.18,8),'#ffffff',[-.26,0,0],[0,0,PI/2]),part(ring(.185,.022,20),'#fff6d8',[0,0,0],[0,PI/2,0])]),.18],
  snow:[join([part(ball,ICE,[0,0,0],[0,0,0],[.28,.28,.28]),part(ball,'#ffffff',[.05,.08,.05],[0,0,0],[.24,.23,.24])]),.28],
  penguin:[join([part(ball,'#27304a',[0,0,0],[0,0,0],[.27,.36,.25]),part(ball,'#ffffff',[0,-.05,.07],[0,0,0],[.2,.28,.2]),part(ball,'#27304a',[0,.36,0],[0,0,0],[.19,.18,.18]),part(ball,'#ffffff',[-.07,.36,.12],[0,0,0],[.075,.085,.07]),part(ball,'#ffffff',[.07,.36,.12],[0,0,0],[.075,.085,.07]),part(ball,'#1a1c28',[-.06,.38,.18],[0,0,0],[.025,.03,.02]),part(ball,'#1a1c28',[.06,.38,.18],[0,0,0],[.025,.03,.02]),part(ball,'#ff9a2a',[0,.31,.2],[0,0,0],[.05,.03,.07]),part(ball,'#ff9a2a',[-.1,-.35,.08],[0,0,0],[.09,.04,.13]),part(ball,'#ff9a2a',[.1,-.35,.08],[0,0,0],[.09,.04,.13]),part(ball,'#27304a',[-.28,0,0],[0,0,-.4],[.05,.2,.11]),part(ball,'#27304a',[.28,0,0],[0,0,.4],[.05,.2,.11])]),.38],
  coin:[join([part(rod(.24,.24,.06,22),'#ffd23a',[0,0,0],[PI/2,0,0]),part(ring(.21,.03,22),'#ffb21a',[0,0,.02]),part(ring(.21,.03,22),'#ffb21a',[0,0,-.02]),part(starG(.11,.02),'#fff0a8',[0,0,.03]),part(starG(.11,.02),'#fff0a8',[0,0,-.03])]),.2],
  cup:[join(trophy(0,-.45,0,.9)),.42],
  gem:[join([part(new THREE.OctahedronGeometry(.24),'#ffffff')]),.2]};
const toyI={};for(const k in toysG)toyI[k]=many(toysG[k][0],k==='ghost'||k==='gem'?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#ffffff',emissiveIntensity:.16}):shiny,k==='cup'||k==='penguin'||k==='ghost'?14:34);
const toys=[],TC=PAL.map(c=>new THREE.Color(c)),INSIDE=[['ball','balloon','book','duck'],['basket','shoe','ball','duck'],['ghost','candy','ghost','balloon'],['snow','penguin','snow','penguin'],['coin','gem','cup','coin']],FLOAT=new Set(['balloon','ghost']),PLAIN=new Set(['basket','duck','shoe','ghost','snow','penguin','coin','cup']);
function spill(i,x){const k=hallOf(i),v=isVault(i),kinds=v?['coin','gem',INSIDE[k][0]]:[INSIDE[k][i%PER]],n=v?46:FLOAT.has(kinds[0])?12:kinds[0]==='penguin'?9:kinds[0]==='cup'?7:26;for(let j=0;j<n;j++){const kind=kinds[j%kinds.length],f=FLOAT.has(kind);toys.push({kind,x:x+J(2.6),y:.7+Math.random()*4.6,z:-1.9+Math.random()*1.1,vx:J(3)+.5,vy:f?.6+Math.random()*1.2:1+Math.random()*3,vz:f?2+Math.random()*1.4:3.6+Math.random()*4.4,rx:J(5),ry:kind==='ghost'||kind==='penguin'?J(1):J(6),rz:kind==='penguin'?J(.6):J(5),wx:J(9),wy:J(4),wz:J(9),c:PLAIN.has(kind)?WHITE:TC[j%6],s:.85+Math.random()*.4,t:0,w:Math.random()*.16,p:Math.random()*6})}}
function drawToys(dt,t){for(let i=toys.length;i--;){const o=toys[i];if(o.w>0){o.w-=dt}else{o.t+=dt;const r=toysG[o.kind][1]*o.s;if(FLOAT.has(o.kind)){o.vz*=1-dt*1.6;o.vx*=1-dt;o.y+=(o.vy+.7*o.t)*dt;o.x+=(o.vx+Math.sin(t*3+o.p)*.8)*dt;o.z+=o.vz*dt;o.rx=0;o.rz=Math.sin(t*3+o.p)*.15}
      else{o.vy-=16*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const still=o.kind==='penguin';if(o.y<r){o.y=r;if(o.vy<-1.2)o.vy*=-.45;else o.vy=0;o.vx*=1-Math.min(1,dt*(still?1:3));o.vz*=1-Math.min(1,dt*(still?1:3));o.wx=o.vz/r;o.wz=-o.vx/r;o.wy*=.9}if(still){o.rx*=.9;o.rz=Math.sin(t*9+o.p)*.16}else{o.rx+=o.wx*dt;o.rz+=o.wz*dt;o.ry+=o.wy*dt}
        if(o.z>6.6&&o.vz>0)o.vz=-.3*o.vz}}
    const life=FLOAT.has(o.kind)?3.4:3;if(o.t>life){toys.splice(i,1);continue}const f=o.s*clamp((life-o.t)*3);toyI[o.kind].put(o.x,o.y,o.z,o.rx,o.ry,o.rz,f,f,f,o.c)}}

/* ---------- the student's moves ---------- */
let yaw=1.2,push=0,sad=0,joy=0,shake=0,camX=null,shack=0,spin=0,bump=0;const doors=new Map(),lanes=new Map();
const STEP={legL:{at:[.12,.068,.09],knee:[.18,0,1],out:10},legR:{at:[-.12,.068,-.09],knee:[-.25,0,1],out:22}};
const crack=(q,t,k)=>{const b=Math.sin(t*2.6)*.02;return pose(q,{hip:[0,-.05+b*.4-k*.02,k*.02],hips:[3,-6,0],chest:[7+k*4,-10+k*18,0],head:[-14,4,0],armL:{u:[.4,.1+b,.85],f:[-.05,.5+b,.85]},armR:{u:[-.42,-.1+k*.25,.75],f:[.02,.62-k*.3,.6+k*.4]},...STEP})};
const zap=(q,t)=>pose(q,{hip:[0,-.03,-.03],hips:[-6,0,Math.sin(t*42)*3],chest:[-12,Math.sin(t*38)*6,0],head:[-8,Math.sin(t*40)*6,0],armL:{u:[.7,.35,.35],f:[.3,.9,.1+Math.sin(t*45)*.06]},armR:{u:[-.7,.35,.35],f:[-.3,.9,.1-Math.sin(t*45)*.06]},...STEP});
function clear(m){for(const g of m.values()){scene.remove(g);g.traverse(o=>{if(o.isMesh&&o.geometry!==wallG&&!tiles.includes(o.material)&&o.parent!==lock)o.geometry.dispose()})}m.clear()}
function fresh(G){clear(doors);clear(lanes);toys.length=0;yaw=1.2;push=sad=joy=shake=shack=spin=bump=0;camX=null;if(me){me.move='';me.ph=0}}
function drawStudent(G,dt,t){const p=me,m=G.me,mode=title?'title':G.won?'won':G.phase==='over'?'lost':G.mode;push=Math.max(0,push-dt/.18);
  const want=mode==='title'?.5:mode==='won'?.2:mode==='lost'?.6:mode==='run'?PI/2:mode==='open'?.62:mode==='jam'?.9:1.75;yaw+=(want-yaw)*(1-Math.exp(-dt*10));p.at.position.set(title?-2.55:m.x,0,1.15);p.at.rotation.set(0,yaw,0);
  if(mode==='title')act(p,'idle',.25,dt,q=>breathe(q,t));else if(mode==='won')act(p,'joy',.18,dt,q=>hooray(q,t));else if(mode==='lost')act(p,'lost',.3,dt,q=>K.sad(q,t));
  else if(mode==='run'){const v=m.v/SIZE;p.ph=(p.ph+K.gait(Math.max(v,.05)).f*dt)%1;act(p,'run',.16,dt,q=>K.run(q,{v,ph:p.ph,t,turn:0,push:0}))}
  else if(mode==='jam')act(p,'zap',.16,dt,q=>zap(q,t));else if(mode==='open')act(p,G.T<.18?'pull':'joy',.2,dt,q=>G.T<.18?crack(q,t,1):hooray(q,t));
  else act(p,'crack',.26,dt,q=>crack(q,t,Math.sin(push*PI)))}

/* ---------- one moment ---------- */
function draw(G,dt,t){const asp=camera.aspect,tall=asp<1,T=Math.tan(16*PI/180),n=Math.min(G.n,LAST-1),X=n*WIDE;
  const Hh=tall?Math.max(6.5/asp,10.4):Math.max(innerHeight<430?9:8,8.6/asp),d=Hh/2/T,half=Hh/2*asp,run=G.mode==='run'&&!title,aim=title?X-(tall?.62:.5):mix(X-(tall?.62:.5),G.me.x+BE,run?tall?1:.35:0),cy=tall?Hh/2-3.4:innerHeight<430?4.05:3.35;
  if(camX===null||title)camX=aim;camX+=(aim-camX)*(1-Math.exp(-dt*(tall?9:5)));shake=Math.max(0,shake-dt*3);const s=CALM?0:shake*.12;P3.set(camX+J(s),cy+J(s),0);camera.position.set(P3.x+.5,P3.y+.7,d);camera.lookAt(P3);
  for(let i=Math.floor((camX-half-3)/WIDE);i<=Math.ceil((camX+half+3)/WIDE);i++){if(!lanes.has(i)){const g=stretch(i);g.position.x=i*WIDE;scene.add(g);lanes.set(i,g);const o=locker(Math.max(0,Math.min(i,LAST-1)));o.position.x=i*WIDE;scene.add(o);doors.set(i,o);if(i<0)o.shut=true}}
  for(const m of[lanes,doors])for(const[i,g]of m)if(Math.abs(i*WIDE-camX)>half+WIDE*1.6){scene.remove(g);if(lock.parent===g.door)scene.add(lock);g.traverse(o=>{if(o.isMesh&&o.geometry!==wallG&&!tiles.includes(o.material))o.geometry.dispose()});m.delete(i)}
  // doors: the ones behind stay open, this one swings open with a small bounce
  for(const[i,g]of doors){let a=0;if(i<G.n||G.won&&i<=n)a=1;if(i===n&&G.mode==='open'&&!title){const k=clamp((G.T-.2)/.6);a=k<.75?ease(k/.75):1-Math.sin((k-.75)/.25*PI)*.05}g.door.rotation.y=i<0?0:a*2.98}
  const D=doors.get(n);if(D&&lock.parent!==D.door)D.door.add(lock);lock.position.set(-DW/2,CY-.1,.36);lock.visible=!G.won;const v=isVault(n);
  shack+=((G.mode==='open'?1:0)-shack)*(1-Math.exp(-dt*24));shackle.position.y=1.42+shack*.4;bump=Math.max(0,bump-dt*7);const jam=G.mode==='jam';lock.rotation.z=jam?Math.sin(t*60)*.05*(1-clamp(G.T/.5)):0;lock.scale.setScalar(1+bump*.035);
  spin*=Math.exp(-dt*9);dial.rotation.z+=spin*dt*8;const q=G.gem,live=!title&&!!q&&(G.mode==='lock'||jam);needle.rotation.z=G.a;needle.visible=!title&&G.mode!=='run';
  if(title){needle.visible=true;needle.rotation.z=t*1.6}
  numberM.map=numAt(clamp(G.mode==='run'||title?0:G.left,0,12));num.visible=!title&&G.mode!=='run'&&G.left>0;
  gemO.visible=arc.visible=halo.visible=live;cross.visible=live&&q.kind==='trap';if(live){const c=gemC[q.kind],pop=clamp((G.t-q.born)/.16),far=Math.abs(((q.a-G.a)%TAU+TAU*1.5)%TAU-PI),al=q.ghost?clamp(.16+(1-Math.min(1,Math.abs(far-1.7)/.9))*.0+Math.abs(Math.sin((G.t-q.born)*2.6+1.2))*.84):1,s=(q.size*1.02+.02)*(1+Math.sin(t*9)*.05)*(.4+.6*ease(pop))*1.35;
    gemO.position.set(Math.cos(q.a)*RR*.995,Math.sin(q.a)*RR*.995,.3);gemO.scale.set(s,s,s);gemO.rotation.z=q.a;gemM.color.set(c[0]);gemM.emissive.set(c[1]);gemM.emissiveIntensity=.7;gemM.opacity=al;arc.geometry=arcAt(q.size);arc.rotation.z=q.a;arcM.color.set(c[0]);arcM.opacity=.42*al;halo.position.set(gemO.position.x,gemO.position.y,.24);halo.scale.setScalar(1.5);halo.material.color.set(c[0]);halo.material.opacity=.65*al;cross.position.set(gemO.position.x,gemO.position.y,.3+s*.32);cross.scale.setScalar(s*1.9)}
  // light from inside an open locker
  const open=G.mode==='open'?clamp((G.T-.25)*4)*clamp(((v?1.9:1.15)-G.T)*3):0;shine.visible=open>.01;shine.position.set(X,3,-.2);shine.scale.set(8,9,1);shine.material.opacity=open*(v?.95:.45);
  drawToys(dt,t);drawStudent(G,dt,t);const h=H[hallOf(n)],e=1-Math.exp(-dt*3);sky.visible=false;hemi.intensity+=(h.hemi-hemi.intensity)*e;sun.intensity+=(h.sun-sun.intensity)*e;sun.color.lerp(col.set(h.light),e);hemi.groundColor.lerp(col.set(h.floor[1]),e);sun.target.position.set(Math.round(camX*2)/2,2,0);sun.position.set(sun.target.position.x-5,13,12)}
const BE=2;

/* ---------- what the rules say happened ---------- */
const tuneOf=G=>({speed:116+G.n*1.5,key:[0,2,-3,4,5][G.hall],lead:G.hall===2?[0,3,7,8,7,3,2,3,0,3,8,12,11,8,7,3]:[0,7,4,7,9,7,4,2,0,4,7,12,9,7,5,2],bass:G.hall===2?[0,8,5,7]:[0,9,5,7],shift:7,seed:43});
const LOOT={ball:'Bouncy balls!',balloon:'Balloons!',book:'Lost library books!',duck:'Rubber ducks!',basket:'Basketballs!',shoe:'So many sneakers!',ghost:'Friendly ghosts!',candy:'Candy!',snow:'Snowballs!',penguin:'Penguins!',coin:'Gold coins!',gem:'Jewels!',cup:'Trophies!'};
function happened(e,G){const X=G.n*WIDE;switch(e.k){
  case'lock':if(e.boss){say('The vault','A long combination');chord([196,262,311,392],.24,.13,.1)}else tone(300,200,.06,.12,'square');break;
  case'gem':if(e.kind==='trap')tone(240,180,.12,.07,'sawtooth');break;
  case'hit':{push=1;bump=1;spin=-G.dir*1.2;const n=Math.min(e.streak-1,14),f=440*2**([0,2,4,5,7,9,11,12,14,16,17,19,21,23,24][n]/12);tone(1700,900,.035,.16,'square');tone(180,90,.07,.25,'triangle');tone(f,f,.18,.12,'triangle',.01);if(e.near)tone(f*1.5,f*1.5,.2,.07,'triangle',.05);const x=X+Math.cos(e.a)*RR,y=CY+Math.sin(e.a)*RR,c=gemC[e.kind][0];for(let i=0;i<9;i++)scrap(x,y,.6,i%2?c:'#ffffff',3,.13,.6,0,2);
    if(e.kind==='gold'){say('Gold!','+'+e.p);chord([988,1319],.18,.1,.05)}else if(e.kind==='ice'){say('Slow motion','');tone(1200,300,.5,.1)}else if(e.streak%10===0)say(e.streak+' in a row!','');break}
  case'past':tone(520,780,.1,.08,'triangle');say('Good eye!','+5');break;
  case'hurt':shake=1;sad=.7;say({miss:'Not yet!',late:'Missed it!',trap:'That was a trap!'}[e.why],e.why==='trap'?'Let the needle pass red gems':'');tone(160,70,.35,.3,'sawtooth');hiss(2400,600,.25,.2,3);for(let i=0;i<14;i++)scrap(X+J(2.4),CY+J(2.4),.7,i%2?'#ff5a4d':'#ffe58a',4,.12,.5,0,2);break;
  case'open':{const kind=INSIDE[G.hall][G.n%PER];spill(G.n,X);say(e.boss?'Treasure!':LOOT[kind],'+'+e.p);tone(900,1500,.08,.2,'square');tone(120,60,.2,.3,'triangle',.12);hiss(400,1400,.4,.2,.8,.15);chord(e.boss?[523,659,784,1047,1319]:[523,659,784],.25,.13,.08);if(kind==='duck'&&!e.boss)for(let i=0;i<5;i++)tone(700+J(200),420,.12,.08,'sawtooth',.3+i*.13);if(kind==='ghost'&&!e.boss)tone(400,800,.6,.08,'sine',.3);if(e.boss)burst(X,3.4,1,50,7,.22);break}
  case'hall':say(HALLS[e.h].n,e.heart?'A heart back':'');chord([392,523,659,784],.3,.12,.1);break;
  case'won':say('Every locker is open!','500 points, and 100 for every heart',4);chord([523,659,784,1047,1319,1568],.4,.14,.12);burst(G.me.x,3,1.5,70,7,.24);break;
  case'over':if(!G.won)chord([392,330,262,196],.35,.18,.2);break}}
const lineOf=G=>G.won?'All lockers open':innerWidth<560?`Locker ${G.n%PER+1} of ${PER}`:`${HALLS[G.hall].n}, locker ${G.n%PER+1} of ${PER}`;
const hintOf=G=>{if(G.phase==='over'||!G.teach||G.mode==='run'||G.mode==='open')return'';const P=touchy()?'Tap':'Press Space';if(G.gem&&G.gem.kind==='trap'&&G.n<8)return'A red gem is a trap: don\'t press!';if(G.n===0)return G.left>2?P+' when the needle is over the green gem':'Every hit turns the needle around';return''};
const infoOf=G=>`${G.opened} locker${G.opened===1?'':'s'} open, best streak ${G.longest}, ${G.perfects} perfect, reached ${HALLS[G.hall].n.toLowerCase()}`;
const overOf=G=>G.won?'You cracked them all!':'Locked out!';

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.5C21.5 15 12 21 12 21z" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/></svg>';
let banner=0,beaten=false;
function say(a,b='',long){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=long||(b.length>10?2.2:1)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function top(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('line',lineOf(G),v=>$('line').textContent=v);
  set('hearts',G.hearts+'/'+Math.max(3,G.hearts),v=>{const[a,b]=v.split('/').map(Number);$('hearts').innerHTML=Array.from({length:b},(_,i)=>HEART.replace('<svg','<svg class="'+(i<a?'':'off')+'"')).join('');$('hearts').setAttribute('aria-label',a+(a===1?' heart':' hearts'))});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  if(best&&!beaten&&G.score>best){beaten=true;say('New best!');chord([659,784,988,1319])}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=infoOf(G),better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.comboBest=n}catch(e){}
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
function begin(){let known=false;try{best=HOST?HOST.best||0:+localStorage.comboBest||0;known=best>0}catch(e){}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');scraps.length=0;G=newGame(Math.random,{teach:!known});fresh(G);beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);me=await student(look,SIZE);if(typeof more==='function')await more();bar(.8);G=newGame(Math.random,{});G.events.length=0;fresh(G);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);for(const a of all)a.n=0;requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests: stop the clock and step it by hand
if(QS.has('test'))window.COMBO={get G(){return G},set G(g){G=g;fresh(g)},THREE,K,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get title(){return title}};
