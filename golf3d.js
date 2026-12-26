/* The look, the sound and the controls of Hallway Golf. The holes and how a ball rolls are in golf-rules.js; this draws them.
   x goes right, z comes toward the player, y goes up; the floor of a hole is y 0. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262236';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262236';
import * as K from './rumble-pose.js?v=202612262236';
import {newGame,makeHole,ranking,place as thingAt,ground,cell,slope,test,speed,think,HOLES,PLACES,POWERS,SKILL,SQ,STEP,BALL,CUP,TUBE} from './golf-rules.js?v=202612262236';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
const GOLD='#ffc62e';
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0f24');scene.fog=new THREE.Fog('#0b0f24',50,140);
const camera=new THREE.PerspectiveCamera(30,1.6,5,190);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',2.0),sun=new THREE.DirectionalLight('#fff4dc',2.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:15,bottom:-15,near:2,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.lengthSq()?d.normalize():V(0,1,0)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const move=(ps,x,y,z=0,s=1)=>ps.flat(5).map(g=>{if(s!==1)g.scale(s,s,s);return g.translate(x,y,z)});
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o}),solid=paint(),shiny=paint({roughness:.35}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const mesh=(ps,m=solid,cast=true)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;return o};
const C=l=>l.map(c=>new THREE.Color(c)),sign=r=>new THREE.ExtrudeGeometry(starShape(r),{depth:.04,bevelEnabled:false});

/* ---------- copies of one shape ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=false){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=shadow;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}),40);
const shade=many(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#140f2e',transparent:true,opacity:.28,depthWrite:false}),16);
const drops=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),170),orbs=many(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.6}),110);

// classmates for a game with friends
const PALS=[null,{...LOOK,skin:'#f0c39c',hair:'D',hairc:'#7a3f1c',mouth:'C',top:{m:'tee',c:{main:'#3f86e0',trim:'#ffffff'}},bottom:{m:'jeans',c:{main:'#39507e'}},shoes:{m:'sneakers',c:{main:'#ffffff',sole:'#ffffff',lace:'#3f86e0'}}},{...LOOK,skin:'#7a4a2c',hair:'G',hairc:'#1d1512',eyec:'#5a3a22',top:{m:'hoodie',c:{main:'#8a5be0',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#4a4f5c'}}},{...LOOK,skin:'#d99a6c',hair:'B',hairc:'#20180f',eyec:'#4a2f1d',top:{m:'tee',c:{main:'#2fa56a',trim:'#ffffff'}},bottom:{m:'shorts',c:{main:'#d8b46a'}},shoes:{m:'sneakers',c:{main:'#e2504a',sole:'#ffffff',lace:'#ffffff'}}}];
const COL=['#ffb52e','#4fa8ff','#b67cf5','#4fd07f'],NAMES=['You','Player 2','Player 3','Player 4'];

/* ---------- the four places ----------
   Each has a floor, a back wall and a few things around. The hole lies on the floor in front of the wall. */
const FLOOR=-.12,BACK=-5.4,rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const speck=(x,w,h,n,l,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=l[i%l.length];x.fillRect(noise(i*1.7)*w,noise(i*2.3+.4)*h,1+noise(i)*s,1+noise(i+.5)*s)}};
const P5=['#ff6b5e','#ffc62e','#4aa8ff','#58c878','#a878f0'];
const flat=(l,d,b=.04)=>new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p=>new THREE.Vector2(...p))),{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1});
// what each place is made of: the felt in two greens or so, the border, and what holds a raised floor up
const STYLE=[{felt:['#3faa5f','#48b669'],rim:'#ffc62e',cap:'#ff8f7f',side:'#d8923f',page:'#f0c27a',back:'#e8dcc4'},{felt:['#b8434e','#c44d58'],rim:'#9a6236',cap:'#e8b870',side:'#3f6fb0',page:'#f6ecd2',back:'#6e452a'},{felt:['#2a9d8f','#33aa9b'],rim:'#fff4e0',cap:'#ff6b5e',side:'#e2504a',page:'#fff4e0',back:'#f4e3c4'},{felt:['#5b55c9','#665fd6'],rim:'#c9d6ea',cap:'#46d6e0',side:'#39457a',page:'#7f8fc4',back:'#2c4a60'}];
const LIGHT=[{hemi:2.0,sun:2.3,c:'#fff4dc'},{hemi:1.85,sun:2.3,c:'#ffe9c4'},{hemi:2.0,sun:2.2,c:'#fffaf0'},{hemi:1.8,sun:2.0,c:'#e4f0ff'}];
const L4=(w,h,f,rx,rz)=>{const t=rep(texture(canvas(w,h,f)));t.repeat.set(rx,rz);return t},FW=96,FD=64;
const floors=[
  ()=>L4(512,512,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#efe3cb':'#a9cbdc';x.fillRect(i*128,j*128,128,128);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(i*128+4,j*128+4,120,5)}speck(x,w,h,500,['rgba(90,70,40,.07)','rgba(255,255,255,.18)'],4)},FW/6.4,FD/6.4),
  ()=>L4(512,512,(x,w,h)=>{const c=['#c98d52','#d29a60','#bd8148','#cb935a'];for(let r=0;r<8;r++)for(let i=-1;i<3;i++){const X=i*220+(r%2)*110+(r%3)*30;x.fillStyle=c[(r*3+i*5+8)%4];x.fillRect(X,r*64,218,62);x.fillStyle='rgba(90,45,15,.10)';for(let k=0;k<5;k++)x.fillRect(X+noise(r*9+i*3+k)*120,r*64+8+k*11,60+noise(r+k)*70,2)}x.fillStyle='#8a5a30';for(let r=0;r<8;r++)x.fillRect(0,r*64+62,w,2)},FW/8,FD/8),
  ()=>L4(512,512,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#fbf1dc':'#f2a07c';x.fillRect(i*128,j*128,128,128);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(i*128+4,j*128+4,120,5)}},FW/6.4,FD/6.4),
  ()=>L4(512,512,(x,w,h)=>{x.fillStyle='#7f98ad';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=['#8aa4b8','#93adbf','#86a0b5','#8fa9bb'][(i*3+j*5)%4];x.fillRect(i*128+2,j*128+2,124,124)}speck(x,w,h,700,['rgba(255,255,255,.14)','rgba(20,40,60,.1)'],4)},FW/6.4,FD/6.4)];
const sceneOf=[];
function around(p){if(sceneOf[p])return sceneOf[p];const g=new THREE.Group(),f=new THREE.Mesh(new THREE.PlaneGeometry(FW,FD).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:floors[p](),roughness:p===1?.6:.75}));f.position.set(10,FLOOR,12);f.receiveShadow=true;g.add(f);
  const o=[],gl=[],z=BACK,W=[-26,46],n=72;
  o.push(box(STYLE[p].back,10,5,z-.3,n,12,.4));
  if(p===0){// lockers, two classroom doors and a notice board
    for(let i=0;i<60;i++){const x=W[0]+.6+i*1.2;if(x>5.2&&x<8.6||x>21&&x<24.4)continue;const c=i%7===3?'#5fa0d8':'#3f7fc4';o.push(part(slab(1.14,3.9,.7,.06,.03),c,[x,1.95+FLOOR,z+.35]),box('#2f659f',x,3.35,z+.71,.7,.05,.03),box('#2f659f',x,3.2,z+.71,.7,.05,.03),box('#2f659f',x,3.05,z+.71,.7,.05,.03),part(slab(.12,.34,.1,.03,.02),'#e4ebf5',[x+.38,1.9,z+.74]),box('#fff4e0',x-.12,2.55,z+.71,.34,.2,.02))}
    o.push(box('#2f659f',10,FLOOR+3.98,z+.35,n,.16,.74));
    for(const x of[6.9,22.7]){o.push(box('#c98544',x,2.1,z+.1,3,4.5,.3),part(slab(2.5,4.1,.16,.05,.03),'#e2a45c',[x,1.95,z+.3]),box('#fff4e0',x+.45,3,z+.4,1,1.3,.03),part(ball,'#ffd45a',[x-.95,1.8,z+.5],[0,0,0],[.12,.12,.12]));gl.push(box('#bfe6fb',x+.45,3,z+.42,.84,1.14,.02))}
    // left and right: a bench with a backpack, and a bin
    for(const s of[0,1]){const X=s?25:-4.6;o.push(part(slab(3,.2,1,.08,.04),'#d8923f',[X,.75,2.4],[0,PI/2,0]),...[-1,1].map(k=>box('#5b6b8e',X,.3,2.4+k*1.1,.8,.8,.14)),part(slab(.95,1.1,.55,.25,.08),'#e2504a',[X,1.42,1.6],[0,PI/2,0]),part(slab(.6,.5,.18,.1,.05),'#ff8a7d',[X+(s?-.32:.32),1.25,1.6],[0,PI/2,0]),part(rod(.5,.42,1.2,20),'#4d5a78',[X,.48,5.4]),part(ring(.5,.06,24),'#8fa0c4',[X,1.08,5.4],[PI/2,0,0]))}}
  if(p===1){// book cases
    for(let i=0;i<18;i++){const x=W[0]+2+i*4;o.push(box('#8a5530',x,2.6,z+.1,3.9,5.5,.16));for(const s of[-1.9,1.9])o.push(box('#a86a3c',x+s,2.6,z+.5,.18,5.5,.9));for(let r=0;r<4;r++){o.push(box('#a86a3c',x,.02+r*1.32,z+.5,3.7,.14,.9));let X=x-1.72,k=0;while(X<x+1.5){const q=noise(i*31+r*17+k*3),w=.16+q*.16,h=.72+noise(q*99)*.36,lie=noise(i*7+r*5+k)>.93;if(!lie)o.push(box([...P5,'#e8dcc4','#39507e','#9a4a5a'][Math.floor(noise(q*57+k)*8)],X+w/2,.09+r*1.32+h/2,z+.55,w-.02,h,.6));X+=w+(lie?.25:0);k++}}o.push(box('#a86a3c',x,5.35,z+.5,3.98,.16,1))}
    for(const s of[0,1]){const X=s?25:-4.8;[['#e2504a',1.5],['#4aa8ff',1.35],['#ffc62e',1.45],['#58a878',1.2]].forEach(([c,w],i)=>o.push(part(slab(w,.3,1.05,.04,.02),c,[X,.05+i*.32,1.6],[0,noise(i+s*4)*.5-.2+PI/2,0]),part(slab(w-.1,.2,1.0,.02,.01),'#f6ecd2',[X+.06*(s?-1:1),.05+i*.32,1.6],[0,noise(i+s*4)*.5-.2+PI/2,0])));
      o.push(part(rod(.4,.55,.16,24),'#8a5530',[X,FLOOR+.1,5]),bar('#8a5530',[X,0,5],[X,.6,5],.07),part(ball,'#4aa0d8',[X,1.35,5],[0,0,0],[.74,.74,.74]),...[[.45,.3,.5],[-.35,.45,.45],[.1,-.35,.65],[-.5,-.1,.5],[.55,-.15,.35]].map(([a,b,c],i)=>part(ball,'#7cc26a',[X+a*.92,1.35+b*.92,5+c*.92],[0,0,0],[.26+i*.02,.2,.2])),part(ring(.84,.045,30),'#e8b870',[X,1.35,5],[0,0,.3]))}}
  if(p===2){// the counter, the menu and windows
    for(let i=0;i<72;i++)for(let r=0;r<3;r++)if((i+r)%2)o.push(box('#ff8a6a',W[0]+i+.5,3.7+r*.5,z-.07,.98,.48,.04));
    o.push(part(slab(26,1.9,1.5,.08,.05),'#e2504a',[10,.85,z+.9]),part(slab(26.4,.18,1.8,.06,.03),'#fff4e0',[10,1.9,z+.95]),...Array.from({length:13},(_,i)=>box('#fff4e0',-2+i*2,.85,z+1.68,.14,1.7,.04)));
    for(const x of[2,10,18])o.push(part(slab(5,1.7,.14,.1,.03),'#39425f',[x,4.1,z+.1]),...[0,1,2].map(i=>box(['#ffc62e','#ffffff','#ff9d8f'][i],x-1.1+i*.2,4.5-i*.4,z+.2,1.9-i*.3,.13,.02)),part(ball,'#ffc62e',[x+1.6,4.1,z+.2],[0,0,0],[.5,.5,.05]),part(ball,'#e2504a',[x+1.6,4.1,z+.25],[0,0,0],[.36,.36,.04]));
    for(const[x,c]of[[-1,'#ffc62e'],[3.5,'#58c878'],[7,'#ff9d8f'],[12.5,'#a878f0'],[16,'#ffc62e'],[21,'#4aa8ff']])o.push(part(rod(.5,.36,.3,20),'#dfe6f2',[x,2.14,z+1]),part(ball,c,[x,2.26,z+1],[0,0,0],[.44,.24,.44]));
    for(const s of[0,1]){const X=s?26:-5;o.push(part(slab(2.6,.18,5.4,.12,.04),'#4aa8ff',[X,1.25,3]),bar('#7d8aa8',[X,0,1.4],[X,1.2,1.4],.14),bar('#7d8aa8',[X,0,4.6],[X,1.2,4.6],.14),...[1.2,3,4.8].flatMap(Z=>[part(rod(.42,.42,.16,20),'#ffc62e',[X+(s?-2:2),.72,Z]),bar('#7d8aa8',[X+(s?-2:2),FLOOR,Z],[X+(s?-2:2),.7,Z],.09)]),part(slab(1,.09,.75,.08,.02),'#e2504a',[X+.3,1.4,3]),part(rod(.13,.11,.36,14),'#ffffff',[X+.55,1.6,2.85]),part(ball,'#ff5d4a',[X+.1,1.55,3.1],[0,0,0],[.15,.14,.15]))}}
  if(p===3){// cupboards with flasks that shine, and a blackboard
    for(let i=0;i<18;i++){const x=W[0]+2+i*4;if(x>7&&x<13)continue;o.push(part(slab(3.8,1.7,1.1,.06,.04),'#dfe9f2',[x,.75,z+.6]),part(slab(4,.16,1.3,.05,.03),'#39425f',[x,1.7,z+.62]),box('#9fb2c8',x,.75,z+1.17,.05,1.5,.02),part(slab(.4,.08,.1,.03,.02),'#5b6b8e',[x-.4,1.2,z+1.2]),part(slab(.4,.08,.1,.03,.02),'#5b6b8e',[x+.4,1.2,z+1.2]),box('#dfe9f2',x,3.6,z+.35,3.8,.12,.7));
      for(let k=0;k<3;k++){const X=x-1.2+k*1.2,c=['#46e0c8','#ff7ad0','#ffd45a','#7fb0ff'][(i+k)%4],Y=k===1?1.78:3.66;if(k===1){o.push(part(rod(.09,.09,.4,12),'#eaf4fb',[X,Y+.65,z+.6]));gl.push(part(new THREE.CylinderGeometry(.1,.36,.55,18),c,[X,Y+.28,z+.6]))}else{gl.push(part(ball,c,[X,Y+.28,z+.35],[0,0,0],[.27,.27,.27]));o.push(part(rod(.08,.08,.34,12),'#eaf4fb',[X,Y+.66,z+.35]))}}}
    o.push(part(slab(6.6,2.7,.16,.06,.03),'#c98f52',[10,3,z+.05]),box('#2f6b55',10,3,z+.17,6.2,2.3,.04),...[[8.2,3.5,1.6],[8.4,3.1,2],[8,2.7,1.2]].map(([x,y,w])=>box('#e6f3ea',x,y,z+.2,w,.07,.01)),part(ring(.62,.035,30),'#ffe27a',[11.7,3,z+.2],[0,0,0],[1,.38,1]),part(ring(.62,.035,30),'#ffe27a',[11.7,3,z+.2],[0,0,1.05],[1,.38,1]),part(ring(.62,.035,30),'#ffe27a',[11.7,3,z+.2],[0,0,-1.05],[1,.38,1]),part(ball,'#ff9d8f',[11.7,3,z+.21],[0,0,0],[.13,.13,.03]));
    for(const s of[0,1]){const X=s?25.4:-4.8;o.push(part(slab(2,.16,4.6,.06,.03),'#39425f',[X,1.3,3]),part(slab(1.8,1.4,4.3,.05,.03),'#dfe9f2',[X,.55,3]),part(rod(.12,.12,.9,14),'#c9d6ea',[X,1.8,1.8]),part(slab(.7,.1,.6,.05,.02),'#5b6b8e',[X,1.44,1.8]),part(rod(.13,.1,.5,14),'#5b6b8e',[X,2.3,1.95],[.5,0,0]),part(rod(.09,.09,.4,12),'#eaf4fb',[X,2.05,4]));gl.push(part(new THREE.CylinderGeometry(.1,.36,.55,18),s?'#ff7ad0':'#46e0c8',[X,1.66,4]))}}
  g.add(mesh(o));if(gl.length)g.add(mesh(gl,glow,false));g.children[1].castShadow=false;scene.add(g);g.visible=false;return sceneOf[p]=g}

/* ---------- a hole ---------- */
let H=null,view=null;const CORNER={a:[-1,-1],b:[1,-1],c:[-1,1],e:[1,1]};   // where the solid part of a cut corner is
const own=[],keep=o=>(own.push(o),o);
// four corners as two triangles, with one color
function quad(a,b,c,d,color){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...a,...b,...c,...a,...c,...d]),3));g.computeVertexNormals();return part(g,color)}
// a beam on the outer side of an edge: its top follows the floor
function beam(e,color,w,top,low,out){const[nx,nz]=out,a=[e.x,e.low?e.low[0]:0,e.z],b=[e.x2,e.low?e.low[1]:0,e.z2],P=(p,o,y)=>[p[0]+nx*o,y,p[2]+nz*o],A=[P(a,0,low),P(a,0,a[1]+top),P(a,w,a[1]+top),P(a,w,low)],B=[P(b,0,low),P(b,0,b[1]+top),P(b,w,b[1]+top),P(b,w,low)],l=[];
  for(const[i,j]of[[0,1],[1,2],[2,3]]){const q=[A[i],B[i],B[j],A[j]],g=quad(...q,color),n=g.attributes.normal,want=i===0?[-nx,0,-nz]:i===1?[0,1,0]:[nx,0,nz];if(n.getX(0)*want[0]+n.getY(0)*want[1]+n.getZ(0)*want[2]<0)l.push(quad(q[0],q[3],q[2],q[1],color));else l.push(g)}return l}
const decal=(f,o={})=>new THREE.MeshStandardMaterial({map:texture(canvas(128,128,f)),transparent:true,depthWrite:false,roughness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});
const blobs=(x,c,n,r,s)=>{x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.ellipse(noise(i+s)*128,noise(i*3+s)*128,r*(.5+noise(i+9)),r*(.4+noise(i+4)*.6),noise(i)*3,0,TAU);x.fill()}};
const SPILL=[['#58b8ea','#a5dcf6'],['#2b3270','#5a64b4'],['#fffdf4','#ffffff'],['#7be04a','#c6f78f']];
const spillM=SPILL.map(([a,b],p)=>new THREE.MeshStandardMaterial({map:texture(canvas(128,128,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=5;x.lineCap='round';for(let i=0;i<5;i++){const X=14+noise(i+p)*92,Y=16+i*23;x.beginPath();x.moveTo(X-11,Y);x.quadraticCurveTo(X,Y-9,X+11,Y);x.stroke()}if(p===2){x.strokeStyle='#b9cbe4';x.lineWidth=4;for(let i=0;i<4;i++){const X=20+noise(i+7)*88,Y=26+i*25;x.beginPath();x.moveTo(X-9,Y);x.quadraticCurveTo(X,Y+7,X+9,Y);x.stroke()}}})),roughness:.12,emissive:p===3?'#3f9a1c':'#000',emissiveIntensity:.35}));
const stickyM=['#ff9dc4','#ffb0d0','#f6dc9a','#ff9ae0'].map((c,p)=>decal(x=>{x.beginPath();x.roundRect(5,5,118,118,34);x.fillStyle=c;x.fill();x.save();x.clip();blobs(x,'rgba(255,255,255,.4)',9,12,p);blobs(x,'rgba(150,60,60,.14)',8,13,p+20);x.restore()},{roughness:.4}));
const iceM=decal(x=>{x.fillStyle='#bfeaff';x.globalAlpha=.82;x.fillRect(0,0,128,128);x.globalAlpha=1;x.strokeStyle='#ffffff';x.lineWidth=7;x.lineCap='round';for(const[a,b,l]of[[24,40,26],[70,28,34],[40,96,30],[92,84,20]]){x.beginPath();x.moveTo(a,b);x.lineTo(a+l*.7,b-l*.7);x.stroke()}},{roughness:.05});
const tapeT=rep(texture(canvas(128,128,(x,w,h)=>{x.fillStyle='#39425f';x.fillRect(0,0,w,h);x.strokeStyle='#ffd45a';x.lineWidth=13;x.lineJoin='miter';for(const X of[8,72]){x.beginPath();x.moveTo(X,28);x.lineTo(X+30,64);x.lineTo(X,100);x.stroke()}x.fillStyle='#6b78a0';x.fillRect(0,0,w,9);x.fillRect(0,h-9,w,9)}))),tapeM=new THREE.MeshStandardMaterial({map:tapeT,roughness:.6});
const netT=rep(texture(canvas(64,64,x=>{x.strokeStyle='#ffffff';x.lineWidth=5;x.strokeRect(0,0,64,64)}))),netM=new THREE.MeshBasicMaterial({map:netT,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});
const cupM=new THREE.MeshBasicMaterial({map:texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,74,8,64,64,64);g.addColorStop(0,'#05070f');g.addColorStop(.75,'#141a2c');g.addColorStop(1,'#2c3550');x.fillStyle=g;x.beginPath();x.arc(64,64,63,0,TAU);x.fill()})),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const tubeM=new THREE.MeshStandardMaterial({color:'#8fe0ff',transparent:true,opacity:.42,roughness:.1,side:THREE.DoubleSide,depthWrite:false});
const flagT=[1,2,3,4,5,6,7,8,9].map(()=>null);
function number(n){return texture(canvas(128,96,(x,w,h)=>{x.fillStyle='#e2504a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font=`66px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2-6,h/2+4)}))}

// the things, each in the clothes of its place. Their middle is where the rules put it
const book=(c,w,h,d)=>[part(slab(w,h,d,.03,.02),c),part(slab(w-.08,h-.08,d*.7,.02,.01),'#f6ecd2',[.06,0,0]),box('#ffe08a',-w/2+.12,0,0,.06,h+.01,d+.012)];
const THING={
  door(p,q){const l=q.len,h=[1.9,1.75,1.85,1.8][p],o=[];if(p===1)o.push(...move(book('#3f6fb0',l-.1,h,.2),l/2+.05,h/2+.04),box('#ffe08a',l/2+.1,h*.72,.0,l*.5,.1,.225),box('#ffe08a',l/2+.1,h*.6,.0,l*.35,.06,.225));
    else{const c=['#4a90d8','','#e9eef5','#46c0cc'][p],d=['#2f659f','','#9fb0cf','#2a8a96'][p];o.push(part(slab(l-.08,h,.17,.05,.03),c,[l/2+.04,h/2+.05,0]),...[1,-1].flatMap(s=>[...[0,1,2].map(i=>box(d,l/2+.04,h-.25-i*.13,s*.09,l*.5,.05,.02)),part(slab(.1,.34,.1,.03,.02),'#ffc62e',[l-.22,h*.48,s*.12])]))}
    o.push(part(rod(.12,.12,h+.25,16),'#5b6b8e',[0,h/2+.02,0]),part(ball,'#ffc62e',[0,h+.17,0],[0,0,0],[.15,.15,.15]));return o},
  spin(p,q){const l=q.len,o=[part(rod(.3,.36,.34,24),'#5b6b8e',[0,.17,0]),part(rod(.2,.2,.62,20),'#ffc62e',[0,.36,0]),part(ball,'#ff6b5e',[0,.7,0],[0,0,0],[.2,.14,.2])];
    if(p===1)o.push(part(slab(l*2+.24,.32,.12,.03,.02),'#ffd98a',[0,.34,0]),...Array.from({length:Math.floor(l*8)},(_,i)=>{const x=-l+.1+i*.25;return[1,-1].map(s=>box('#8a5530',x,.44,s*.066,.03,i%4?.08:.14,.01))}).flat());
    else for(const s of[1,-1])o.push(part(new THREE.CylinderGeometry(.13,.13,l-.24,6),['#ffc62e','','#ff8a6a','#46e0c8'][p],[s*(l-.24)/2,.34,0],[0,0,PI/2]),part(new THREE.CylinderGeometry(.03,.13,.3,6),'#f4d4a4',[s*(l-.1),.34,0],[0,0,-s*PI/2]),part(ball,'#39425f',[s*(l+.05),.34,0],[0,0,0],[.045,.04,.04]));return o},
  cart(p,q){const l=q.len+.2,c=['#ffc62e','#a86a3c','#dfe6f2','#e9f2fa'][p],o=[...[1,-1].flatMap(a=>[1,-1].map(b=>part(rod(.13,.13,.1,14),'#2c3450',[a*(l/2-.14),.13,b*.3],[PI/2,0,0])))];
    if(p===0)o.push(part(slab(l,.75,.74,.12,.05),c,[0,.62,0]),part(slab(l*.72,.1,.58,.05,.02),'#4aa8ff',[0,1.02,0]),bar('#c98f52',[l*.2,.8,0],[l*.42,2.1,.05],.045),...[0,1,2,3,4].map(i=>bar('#ffffff',[l*.42,2.05,.05],[l*.42+.16+i*.02,1.75,-.16+i*.1],.05)),box('#39425f',0,.62,.39,l*.5,.2,.02),box('#ffffff',0,.62,.4,l*.36,.06,.02));
    else if(p===1){o.push(part(slab(l,.12,.76,.05,.03),c,[0,.32,0]),part(slab(l,.12,.76,.05,.03),c,[0,.86,0]),...[1,-1].map(s=>part(slab(.12,1.2,.76,.04,.03),c,[s*(l/2-.06),.8,0])));let x=-l/2+.2,k=0;while(x<l/2-.22){const w=.13+noise(k*3)*.08;o.push(box(P5[k%5],x+w/2,.6,0,w-.02,.4+noise(k)*.05,.56),box(P5[(k+2)%5],x+w/2,1.15,0,w-.02,.42+noise(k+5)*.12,.56));x+=w;k++}}
    else if(p===2)o.push(part(slab(l,.1,.76,.05,.03),c,[0,.4,0]),part(slab(l,.1,.76,.05,.03),c,[0,.95,0]),...[1,-1].flatMap(a=>[1,-1].map(b=>bar('#9fb0cf',[a*(l/2-.08),.2,b*.3],[a*(l/2-.08),1.25,b*.3],.04))),part(ball,'#ffc62e',[-l*.2,1.05,0],[0,0,0],[.2,.13,.2]),part(ball,'#ff6b5e',[l*.2,1.06,.05],[0,0,0],[.17,.15,.17]),part(ball,'#58c878',[0,.52,0],[0,0,0],[.26,.13,.22]));
    else o.push(part(slab(l,.7,.74,.2,.08),c,[0,.62,0]),part(ball,'#ffffff',[0,1.08,0],[0,0,0],[.3,.26,.3]),part(slab(.4,.17,.1,.07,.02),'#27304a',[0,1.12,.27]),...[-.09,.09].map(x=>part(ball,'#46e0ff',[x,1.12,.33],[0,0,0],[.045,.055,.02])),bar('#9fb0cf',[0,1.3,0],[0,1.55,0],.025),part(ball,'#ff6b5e',[0,1.58,0],[0,0,0],[.07,.07,.07]),box('#46c0cc',0,.55,.39,l*.5,.14,.02));return o},
  post(p,q){const r=q.r;if(p===0)return[part(slab(r*2.3,.07,r*2.3,.06,.02),'#ff7a2f',[0,.04,0]),part(new THREE.CylinderGeometry(.06,r*.92,1,22),'#ff7a2f',[0,.55,0]),part(new THREE.CylinderGeometry(r*.44,r*.62,.2,22),'#ffffff',[0,.6,0])];if(p===1){const o=[];['#e2504a','#ffc62e','#4aa8ff','#58a878'].forEach((c,i)=>{const w=r*1.75-i*.02;o.push(...[part(slab(w,.24,w*.86,.03,.02),c),part(slab(w-.03,.15,w*.86+.02,.02,.01),'#f6ecd2',[.03,0,0])].map(g=>g.rotateY(i*.55+.2).translate(0,.13+i*.25,0)))});return o}
    if(p===2)return[part(rod(r*.86,r*.92,.75,22),'#e2382e',[0,.38,0]),part(new THREE.CylinderGeometry(r*.3,r*.86,.3,22),'#e2382e',[0,.9,0]),part(new THREE.CylinderGeometry(.03,r*.32,.34,18),'#ffffff',[0,1.2,0]),part(new THREE.CylinderGeometry(r*.935,r*.935,.36,22),'#ffffff',[0,.42,0]),part(ball,'#58c878',[0,.44,r*.9],[0,0,0],[.12,.12,.03])];
    return[part(new THREE.CylinderGeometry(r*.35,r*.98,.62,24),'#ff7ad0',[0,.33,0]),part(rod(r*.32,r*.32,.42,18),'#eaf4fb',[0,.82,0]),part(ring(r*.36,.035,20),'#ffffff',[0,1.02,0],[PI/2,0,0]),...[[.1,.3],[-.12,.22],[.02,.46]].map(([x,y])=>part(ball,'#ffc4ec',[x,y,r*(.86-y*.5)],[0,0,0],[.05,.05,.03]))]},
  bump(p,q){const r=q.r,c=['#ff8a6a','#ff8a6a','#ff7a6b','#6fe05a'][p],d=['#ffd45a','#ffd45a','#8a3f2a','#b5ff8a'][p];return[part(new THREE.CylinderGeometry(r*.8,r*1.02,.5,28),c,[0,.26,0]),part(ball,c,[0,.5,0],[0,0,0],[r*.8,.16,r*.8]),part(ball,d,[0,.57,0],[0,0,0],[r*.62,.13,r*.62]),part(ball,p===2?'#e2384a':'#ffffff',[0,.75,0],[0,0,0],[.11,.11,.11]),part(rod(r*1.12,r*1.12,.06,28),'#ffffff',[0,.03,0])]},
  wall(p,q){const n=Math.hypot(q.x2-q.x,q.z2-q.z),k=Math.max(3,Math.round(n/.24)),o=[];for(let i=0;i<k;i++)o.push(part(slab(n/k-.015,.5+noise(i*5)*.14,.26,.02,.015),P5[(i*3)%5],[(i+.5)*n/k,.29,0]));return o}};
const starShape=(r,a=.5)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const q=i/10*TAU+PI/2,e=(i%2?a:1)*r;s[i?'lineTo':'moveTo'](Math.cos(q)*e,Math.sin(q)*e)}return s},starG=new THREE.ExtrudeGeometry(starShape(.3),{depth:.08,bevelThickness:.03,bevelSize:.03,bevelSegments:2}).translate(0,0,-.04);
const starM=many(starG,new THREE.MeshStandardMaterial({color:GOLD,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),3,true),flame=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8});

function build(G){const h=G.hole,p=G.place,S=STYLE[p];H=h;for(const o of own){o.removeFromParent();o.geometry&&o.geometry.dispose()}own.length=0;
  sceneOf.forEach(g=>g&&(g.visible=false));around(p).visible=true;sceneOf[p].position.x=0;const l=LIGHT[p];hemi.intensity=l.hemi;sun.intensity=l.sun;sun.color.set(l.c);scene.background.set(S.back);
  const o=[],dec={},at=(i,j)=>h.map[j]?.[i]||'_',put=(k,g)=>(dec[k]??=[]).push(g);
  for(let j=0;j<h.H;j++)for(let i=0;i<h.W;i++){const c=at(i,j);if(c==='_')continue;const x=i*SQ,z=j*SQ,e=1e-4,cut=CORNER[c.toLowerCase()],y=(a,b)=>ground(h,x+(a?SQ-e:e),z+(b?SQ-e:e)),Y=[[y(0,0),y(0,1)],[y(1,0),y(1,1)]];
    // the felt, in a pattern of light and dark squares
    if(c!=='~')for(let a=0;a<2;a++)for(let b=0;b<2;b++){const u=v=>x+v*SQ/2,w=v=>z+v*SQ/2,yy=(m,n)=>mix(mix(Y[0][0],Y[1][0],m/2),mix(Y[0][1],Y[1][1],m/2),n/2),Q=[[u(a),yy(a,b),w(b)],[u(a),yy(a,b+1),w(b+1)],[u(a+1),yy(a+1,b+1),w(b+1)],[u(a+1),yy(a+1,b),w(b)]];
      if(cut){const A=cut[0]>0?1:0,B=cut[1]>0?1:0;if(a===A&&b===B)continue;if(a===A||b===B){const k=A?(B?2:3):(B?1:0);Q[k]=Q[k?k-1:1]}}   // no felt under a corner that is cut off
      o.push(quad(...Q,S.felt[(a+b)%2]))}
    const plane=(d=.012)=>{const g=new THREE.PlaneGeometry(SQ,SQ).rotateX(-PI/2).translate(x+1,Y[0][0]+d,z+1);return g};
    if(c==='~')put('spill',plane(-.03));if(c==='s')put('sticky',plane());if(c==='i')put('ice',plane());
    if('rlud'.includes(c)){const g=new THREE.PlaneGeometry(SQ,SQ).rotateX(-PI/2).rotateY({r:0,l:PI,u:PI/2,d:-PI/2}[c]);put('tape',g.translate(x+1,Y[0][0]+.016,z+1))}
    // the sides of everything that stands higher than what is next to it
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){if(cut&&(di===cut[0]&&di||dj===cut[1]&&dj))continue;const n=at(i+di,j+dj),ax=di?x+(di>0?SQ:0):x,az=dj?z+(dj>0?SQ:0):z,bx=di?ax:x+SQ,bz=dj?az:z+SQ,my=q=>(di?Y[di>0?1:0][q]:Y[q][dj>0?1:0])-(c==='~'?.03:0),his=q=>n==='_'?FLOOR:ground(h,(q?bx:ax)+(di?di*e:q?-e:e),(q?bz:az)+(dj?dj*e:q?-e:e))-(n==='~'?.03:0);const a=his(0),b=his(1);if(my(0)<=a+.01&&my(1)<=b+.01)continue;
      const f=(u,v,cc)=>{const m=q=>mix(his(q),my(q),u),k=q=>mix(his(q),my(q),v),Q=[[ax,m(0),az],[bx,m(1),bz],[bx,k(1),bz],[ax,k(0),az]];o.push(di<0||dj>0?(dj?quad(...Q,cc):quad(...Q,cc)):quad(Q[1],Q[0],Q[3],Q[2],cc))};f(0,.24,S.side);f(.24,.76,S.page);f(.76,1,S.side)}}
  // borders with a round block at every corner
  const posts=new Map(),dark='#'+col.set(S.cap).multiplyScalar(.5).getHexString();for(const e of h.edges){if(!e.border)continue;let out=[e.di,e.dj];
    if(e.cut){const q=out=CORNER[e.cut];const n=Math.SQRT1_2;out=[q[0]*n,q[1]*n];const cx=(e.i+(q[0]>0?1:0))*SQ,cz=(e.j+(q[1]>0?1:0))*SQ,T=e.low[0]+.36;
      // the cut off corner is a solid block with a star on it
      const A=[e.x,T,e.z],B=[e.x2,T,e.z2],C=[cx,T,cz],nrm=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]);o.push(nrm<0?quad(A,B,C,C,S.cap):quad(A,C,B,B,S.cap));o.push(part(new THREE.ExtrudeGeometry(starShape(.27),{depth:.04,bevelEnabled:false}).rotateX(-PI/2),'#fff6df',[(A[0]+B[0]+C[0]*1.6)/3.6,T,(A[2]+B[2]+C[2]*1.6)/3.6]));
      for(const[a,b]of[[A,C],[B,C]]){const Q=[[a[0],FLOOR,a[2]],[b[0],FLOOR,b[2]],[b[0],T,b[2]],[a[0],T,a[2]]],f=a[0]===b[0]?(b[2]-a[2])*q[0]<0:(b[0]-a[0])*q[1]>0;o.push(f?quad(...Q,dark):quad(Q[1],Q[0],Q[3],Q[2],dark))}}
    o.push(...beam({...e,low:e.low||[0,0]},S.rim,.24,.4,FLOOR,out));
    for(const[x,z,y]of[[e.x,e.z,e.low?e.low[0]:0],[e.x2,e.z2,e.low?e.low[1]:0]]){const k=x.toFixed(1)+','+z.toFixed(1),q=posts.get(k)||posts.set(k,{x,z,y,l:[]}).get(k);q.y=Math.max(q.y,y);if(!q.l.some(v=>v[0]===out[0]&&v[1]===out[1]))q.l.push(out)}
    if(h.net){const n=Math.hypot(e.x2-e.x,e.z2-e.z),g=new THREE.PlaneGeometry(n,2.3),U=g.attributes.uv;for(let i=0;i<4;i++)U.setXY(i,U.getX(i)*n*2.5,U.getY(i)*5.75);g.rotateY(Math.atan2(-(e.z2-e.z),e.x2-e.x)).translate((e.x+e.x2)/2+out[0]*.12,Math.min(...(e.low||[0]))+1.5,(e.z+e.z2)/2+out[1]*.12);put('net',g)}}
  for(const q of posts.values()){let x=0,z=0;for(const v of q.l){x+=v[0];z+=v[1]}const n=q.l.length>1?1:Math.hypot(x,z)||1,X=q.x+x/n*.12,Z=q.z+z/n*.12,T=q.y+.48;if(q.l.length>1)o.push(part(rod(.25,.25,T-FLOOR,22),S.cap,[X,(T+FLOOR)/2,Z]),part(ball,S.cap,[X,T,Z],[0,0,0],[.25,.07,.25]));if(h.net&&q.l.length>1)o.push(part(rod(.05,.05,2.7,10),'#ffffff',[X,q.y+1.35,Z]),part(ball,S.rim,[X,q.y+2.75,Z],[0,0,0],[.1,.1,.1]))}
  // the tee, a little mat
  o.push(part(rod(.52,.52,.02,30),'#ffffff',[h.tee[0],.008,h.tee[1]]),part(rod(.44,.44,.024,30),S.felt[1],[h.tee[0],.009,h.tee[1]]));
  scene.add(keep(mesh(o)));const mats={spill:spillM[p],sticky:stickyM[p],ice:iceM,tape:tapeM,net:netM};for(const k in dec){const m=keep(new THREE.Mesh(mergeGeometries(dec[k]),mats[k]));m.receiveShadow=k!=='net';if(k==='net')m.renderOrder=3;scene.add(m)}
  view={things:[],cup:null,flag:null};
  for(const q of h.things){if(q.k==='pipe'){const y1=ground(h,q.x,q.z),y2=ground(h,q.x2,q.z2),d=Math.hypot(q.x2-q.x,q.z2-q.z),C=new THREE.CatmullRomCurve3([V(q.x,y1+.1,q.z),V(q.x,y1+1,q.z),V(mix(q.x,q.x2,.22),y1+1.9,mix(q.z,q.z2,.22)),V(mix(q.x,q.x2,.75),y2+1.75,mix(q.z,q.z2,.75)),V(q.x2-q.dx*.35,y2+.75,q.z2-q.dz*.35),V(q.x2+q.dx*.15,y2+.36,q.z2+q.dz*.15)]),t=keep(new THREE.Mesh(new THREE.TubeGeometry(C,50,.42,20),tubeM)),e=C.getTangent(1),end=C.getPoint(1),r=keep(mesh([part(ring(.46,.09,28),'#ffc62e',[q.x,y1+.1,q.z],[PI/2,0,0]),part(rod(.44,.44,.02,28),'#1b2440',[q.x,y1+.02,q.z])],shiny)),r2=keep(mesh([part(ring(.44,.08,28),'#ff7a59',[0,0,0])],shiny));r2.position.copy(end);r2.quaternion.setFromUnitVectors(V(0,0,1),e);t.renderOrder=2;scene.add(t,r,r2);view.things.push({q,C});continue}
    const m=keep(mesh(THING[q.k](p,q),q.k==='bump'?shiny:solid));scene.add(m);view.things.push({q,m,k:0});const c=thingAt(q,0);m.position.set(q.x,ground(h,c.cx??q.x,c.cz??q.z),q.z);if(q.k==='wall')m.rotation.y=-Math.atan2(q.z2-q.z,q.x2-q.x)}
  // the cup with its flag
  const cy=ground(h,...h.cup),cup=keep(new THREE.Mesh(new THREE.CircleGeometry(CUP,36).rotateX(-PI/2),cupM));cup.position.set(h.cup[0],cy+.012,h.cup[1]);const lip=keep(mesh([part(ring(CUP+.01,.035,40),'#ffffff',[0,0,0],[PI/2,0,0])],solid,false));lip.position.set(h.cup[0],cy+.012,h.cup[1]);
  const pole=keep(mesh([part(rod(.035,.035,2.5,10),'#ffffff',[0,1.25,0]),part(ball,GOLD,[0,2.54,0],[0,0,0],[.09,.09,.09])]));pole.position.set(h.cup[0],cy,h.cup[1]-.0);flame.map&&flame.map.dispose();flame.map=number(G.n+1);flame.needsUpdate=true;const fl=keep(new THREE.Mesh(new THREE.PlaneGeometry(1.05,.75,10,1).translate(.54,0,0),flame));fl.position.set(0,2.05,0);fl.castShadow=true;pole.add(fl);view.flag=fl;view.pole=pole;view.cupY=cy;scene.add(cup,lip,pole);
  for(const m of men)if(m)m.new=true;resize();R.shadowMap.needsUpdate=true}

/* ---------- the balls ---------- */
const ballT=c=>texture(canvas(256,128,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,54,w,20);x.fillStyle='rgba(120,140,175,.32)';for(let r=0;r<6;r++)for(let i=0;i<16;i++){const Y=12+r*21;if(Math.abs(Y-64)<16)continue;x.beginPath();x.arc(i*16+(r%2)*8+4,Y,3.4,0,TAU);x.fill()}}));
const balls=COL.map(c=>{const m=new THREE.Mesh(new THREE.SphereGeometry(BALL,28,20),new THREE.MeshStandardMaterial({map:ballT(c),roughness:.3}));m.castShadow=true;m.visible=false;scene.add(m);m.u={x:null,z:null};return m});
const AX=V(),Q1=new THREE.Quaternion();
// the rules move in steps of 1/60 s and the screen may not, so a ball is drawn between its last two places (k)
function drawBalls(G,dt,k){G.players.forEach((p,i)=>{const m=balls[i],b=p.ball,u=m.u;if(!b||b.gone&&(b.gone!=='out'||b.lost>.5)){m.visible=false;u.x=null;return}let x=b.x,y=b.y,z=b.z;const w=b.was;if(w&&!b.tube&&Math.hypot(w[0]-x,w[2]-z)<1){x=mix(w[0],x,k);y=mix(w[1],y,k);z=mix(w[2],z,k)}
    if(b.tube){const c=view.things.find(t=>t.q===b.tube.q);if(c){const P=c.C.getPoint(clamp(1-(b.tube.t+(1-k)/60)/TUBE));x=P.x;y=P.y-BALL;z=P.z}}
    if(b.sunk){u.d=(u.d||0)+dt;y=view.cupY-Math.min(.9,u.d*u.d*16);if(u.d>.35){m.visible=false;return}}else u.d=0;
    m.visible=true;m.position.set(x,y+BALL+.012,z);if(u.x!==null&&dt){const dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz);if(d>1e-4&&d<2){AX.set(dz/d,0,-dx/d);m.quaternion.premultiply(Q1.setFromAxisAngle(AX,d/BALL))}}u.x=x;u.z=z;shade.put(x,ground(H,x,z)+.022,z,0,0,0,BALL*.9)});for(let i=G.N;i<4;i++)balls[i].visible=false}

/* ---------- the students ---------- */
const SIZE=1.95,men=[null,null,null,null],FIST=.045,ARM1=.1113,ARM2=.0958+FIST,D=PI/180,go=(o,k,v,r,dt)=>o[k]+=(v-o[k])*(1-Math.exp(-dt*r));
function clubOf(c){const g=new THREE.Group(),top=mesh([part(rod(.05,.042,.36,12),'#27304a',[0,-.03,0]),part(rod(.053,.053,.05,12),c,[0,.15,0])]),shaft=mesh([part(rod(.021,.021,1,8).translate(0,-.5,0),'#dfe6f2')],shiny),head=new THREE.Group(),b=mesh([part(slab(.13,.15,.36,.04,.025),c),part(slab(.03,.13,.33,.02,.01),'#ffffff',[.07,0,0]),box('#ffffff',0,.08,0,.1,.01,.03)],shiny);head.add(b);g.add(top,shaft,head);Object.assign(g,{shaft,head});return g}
async function student(i,l){if(men[i])return men[i].st.set(l);const st=await makeStudent();await st.set(l,breath);const at=new THREE.Group(),club=clubOf(COL[i]);at.add(st.root,club);st.root.scale.setScalar(SIZE);at.visible=false;scene.add(at);
  men[i]={st,at,club,P:K.newPose(),A:K.newPose(),B:K.newPose(),new:true,x:0,z:0,y:0,yaw:0,side:1,s:1,sv:1,hop:1,from:[0,0,0],th:0,swing:0,after:0,cane:0,joy:0,sad:0,clap:0,use:0,look:0,dist:.8,watch:0,land:0,ft:null}}
const S1=V(),S2=V(),S3_=V(),E1=V();
// bends an arm so that its fist closes around g
function arm(P,s,g){const o=S1.copy(K.jointAt(P,s+'Arm')),d=S2.copy(g).sub(o),k=s==='Left'?1:-1;let n=d.length();const far=n;n=clamp(n,.06,(ARM1+ARM2)*.995);d.normalize();const x=(ARM1*ARM1-ARM2*ARM2+n*n)/(2*n),r=Math.sqrt(Math.max(0,ARM1*ARM1-x*x));S3_.set(.75*k,-.6,-.35).addScaledVector(d,-(.75*k*d.x-.6*d.y-.35*d.z)).normalize();E1.copy(d).multiplyScalar(x).addScaledVector(S3_,r);return{u:E1.toArray(),f:d.multiplyScalar(n).sub(E1).toArray(),far:far-n}}
const HANDS=V(),DIR=V(),TOP=V(),BOT=V(),GR=V();
/* Both fists on the club. s: 1 if the shot goes to the student's left. th: how far the club has swung, in degrees; under 0 is back, 0 is at the ball.
   head: where the club's head rests, in body heights. Leaves the club's place in HANDS and DIR */
function golf(m,P,th,t){const s=m.sv,a=s*th*D,h=a*.55,up=clamp(Math.abs(th)/110),turn=s*th*.3,br=Math.sin(t*2.2)*.6;HANDS.set(Math.sin(h)*.185,.66-.185*Math.cos(h)+up*.035,.205);const cx=-m.sv*(BALL+.1)/SIZE,cy=m.head[1]-.475,cz=(m.head[0]-.205)*(1-up*.55);DIR.set(cx*Math.cos(a)-cy*Math.sin(a),cx*Math.sin(a)+cy*Math.cos(a),cz);m.len=Math.hypot(cx,cy,m.head[0]-.205);DIR.normalize();
  const o={hip:[s*th*.00022,-.025,-.03],hips:[13,turn*.45,0],chest:[mix(21,11,up)+br,turn,0],head:[title?-4:mix(16,2,up),mix(turn*.3,m.look,m.watch),0],armL:{u:[.4,-.9,.2],f:[-.2,-.7,.7]},armR:{u:[-.4,-.9,.2],f:[.2,-.7,.7]},legL:{at:[.125,.068,.0],knee:[.25,0,1],out:12},legR:{at:[-.125,.068,.0],knee:[-.25,0,1],out:12}};
  K.build(P,o);TOP.copy(HANDS).addScaledVector(DIR,-.034*s);BOT.copy(HANDS).addScaledVector(DIR,.034*s);o.armL=arm(P,'Left',TOP);o.armR=arm(P,'Right',BOT);return K.build(P,o)}
/* A foot on the floor stays exactly where it is. When the body has moved or turned away from it, it takes a quick step to where it belongs, one foot at a time */
function feet(m,P,dt){if(m.hop<1){m.ft=null;return}const c=Math.cos(m.face),s=Math.sin(m.face),home=k=>[m.x+k*.125*SIZE*c,m.z-k*.125*SIZE*s,m.face+k*.21];m.ft??=[1,-1].map(k=>{const[x,z,w]=home(k);return{k,x,z,w,t:1,a:[x,z,w]}});
  const err=f=>{const h=home(f.k);return Math.hypot(h[0]-f.x,h[1]-f.z)+Math.abs(wrap(h[2]-f.w))*.18};
  for(const f of m.ft)if(f.t<1){f.t=Math.min(1,f.t+dt/.15);const h=home(f.k),u=ease(f.t);f.x=mix(f.a[0],h[0],u);f.z=mix(f.a[1],h[1],u);f.w=f.a[2]+wrap(h[2]-f.a[2])*u}
  if(m.ft.every(f=>f.t>=1)){const f=err(m.ft[0])>err(m.ft[1])?m.ft[0]:m.ft[1];if(err(f)>.07){f.t=0;f.a=[f.x,f.z,f.w]}}
  for(const f of m.ft){const dx=(f.x-m.x)/SIZE,dz=(f.z-m.z)/SIZE,up=Math.sin(PI*clamp(f.t));K.setFoot(P,f.k>0?'Left':'Right',{x:dx*c-dz*s,y:.068+up*.055,z:dx*s+dz*c,yaw:wrap(f.w-m.face),pitch:up*.35,toe:0})}}
// one fist up, well clear of any hair or hat, and the other hand on the club
const hooray=(P,t)=>{const b=Math.abs(Math.sin(t*6)),w=Math.sin(t*6);return K.build(P,{hip:[0,-.035+b*.03,0],hips:[0,w*4,0],chest:[-5,w*4,w*2],head:[-7,0,-w*3],armL:{u:[.75,-.62,.3],f:[.35,-.35,.85]},armR:{u:[-.85,.2+b*.12,.55],f:[-.5,.85,.5]},legL:{at:[.115,.068,.02],out:14},legR:{at:[-.115,.068,-.02],out:14}})};
// a place to stand next to the ball: on the side away from the camera if there is room, never in a border or in the way of something
function spot(m,G,b,a){const h=H,px=-Math.sin(a),pz=Math.cos(a);let best=null;for(const s of[1,-1])for(const d of[.8,.95,1.12,.68]){const x=b.x+px*s*d,z=b.z+pz*s*d,c=cell(h,x,z);let v=pz*s*1.2+(s===m.side?-.7:0)+Math.abs(d-.8)*.8+(m.dist===d&&s===m.side?-.25:0);
    for(const e of h.edges){const lx=e.x2-e.x,lz=e.z2-e.z,u=clamp(((x-e.x)*lx+(z-e.z)*lz)/(lx*lx+lz*lz)),q=Math.hypot(x-e.x-lx*u,z-e.z-lz*u),far=e.border&&(c==='_')?.5:.27;if(q<far)v+=2+(far-q)*4}
    for(const o of h.things){let q;if(o.k==='cart'||o.k==='wall'){const lx=o.x2-o.x,lz=o.z2-o.z,u=clamp(((x-o.x)*lx+(z-o.z)*lz)/(lx*lx+lz*lz));q=Math.hypot(x-o.x-lx*u,z-o.z-lz*u)-(o.k==='cart'?.45+o.len/2:.15)}else{q=Math.hypot(x-o.x,z-o.z)-(o.len||(o.k==='pipe'?.5:o.r));if(o.k==='pipe')q=Math.min(q,Math.hypot(x-o.x2,z-o.z2)-.6)}if(q<.32)v+=3+(.32-q)*2}
    if(c==='~')v+=1.5;const y=c==='_'?FLOOR:ground(h,x,z);if(Math.abs(y-b.y)>.3)v+=1+Math.abs(y-b.y);if(Math.hypot(x-h.cup[0],z-h.cup[1])<.45)v+=1;if(!best||v<best.v)best={v,x,z,y,s,d}}
  return best}
const bench=(G,i)=>({x:H.w/2+(i-(G.N-1)/2)*1.5,z:-2.6,y:FLOOR});
function startHop(m){m.from=[m.x,m.y,m.z];m.hop=0}
function drawMan(G,i,dt,t){const m=men[i];if(!m)return;const on=G.duel||i===0;m.at.visible=on&&i<G.N;if(!m.at.visible)return;const P=m.P,b=G.players[i].ball,mine=i===G.who&&b&&G.phase!=='over'&&!(G.phase==='sunk'&&G.duel),sunk=G.phase==='sunk'||G.phase==='pick';
  let q;if(mine&&(G.phase==='aim'||m.new)){q=spot(m,G,b,aim.a);if(q.s!==m.side||q.d!==m.dist){m.side=q.s;m.dist=q.d}m.want=q;m.bx=b.x;m.bz=b.z;m.by=b.y}else if(mine||!G.duel)q=m.want||bench(G,i);else q=m.want=bench(G,i);
  m.active=mine||!G.duel;let turned=true;const gap=Math.hypot(q.x-m.x,q.z-m.z);
  if(m.new){Object.assign(m,{x:q.x,z:q.z,y:q.y,hop:1,new:false,th:0,after:0,swing:0,joy:0,sad:0,cane:0,clap:0,ft:null,use:m.active?1:0,face:null});}
  else if(m.hop>=1&&(gap>.75||Math.abs(q.y-m.y)>.3&&gap>.02))startHop(m);
    if(m.hop<1){const far=Math.hypot(q.x-m.from[0],q.z-m.from[2]),T=.36+.032*Math.min(far,14);m.hop=Math.min(1,m.hop+dt/T);const u=m.hop,e=mix(u,ease(u),.35),top=.55+.13*Math.min(far,12);m.x=mix(m.from[0],q.x,e);m.z=mix(m.from[2],q.z,e);m.y=mix(m.from[1],q.y,e)+4*u*(1-u)*top;if(m.hop>=1){m.land=1;if(dt)sound('land',90);puff(m.x,q.y+.05,m.z,4)}}
  else{const k=Math.min(1-Math.exp(-dt*11),2.6*dt/Math.max(gap,1e-6));m.x+=(q.x-m.x)*k;m.z+=(q.z-m.z)*k;m.y+=(q.y-m.y)*(1-Math.exp(-dt*11))}
  // facing the ball, or on the bench the player whose turn it is
  const wb=G.players[G.who].ball,look=wb&&!wb.gone?[wb.x,wb.z]:[H.cup[0],H.cup[1]];let yaw=m.active?Math.atan2(m.bx-m.x,m.bz-m.z):Math.atan2(look[0]-m.x,look[1]-m.z)*.8;if(m.active&&sunk&&m.joy>.05)yaw=mixA(yaw,.15,ease(m.joy));m.face=m.face===null||m.face===undefined?yaw:m.face+clamp(wrap(yaw-m.face)*(1-Math.exp(-dt*12)),-dt*9,dt*9);
  const c=Math.cos(m.face),s=Math.sin(m.face);
  const dirx=Math.cos(aim.a),dirz=Math.sin(aim.a);if(m.active&&G.phase==='aim'){const w=dirx*c-dirz*s>0?1:-1;turned=w===m.s;if(!turned&&Math.abs(m.th)<9)m.s=w}else turned=true;   // is the shot going to its left? The club changes sides only when it hangs down
  if(dt)m.sv+=clamp(m.s-m.sv,-dt*11,dt*11);else m.sv=m.s;
  if(shot&&m.active&&m.swing===0&&m.hop>=1&&turned&&Math.abs(m.s-m.sv)<.1&&Math.hypot(q.x-m.x,q.z-m.z)<.12&&Math.abs(wrap(yaw-m.face))<.25){m.back=Math.min(m.th,-14);m.swing=1e-3}
  if(shot&&G.phase!=='aim')shot=null;   // something moved the ball before the club did: that putt is off
  // the swing
  if(m.active&&m.swing>0){m.swing+=dt/(m.swing<1?.11:.26);if(m.swing>=1&&shot&&G.phase==='aim'){const q=shot;shot=null;G.shoot(q.a,q.p)}m.th=m.swing<1?mix(m.back,0,m.swing**1.7):mix(0,105,1-(1-clamp(m.swing-1))**2.2);if(m.swing>=2){m.swing=0;m.after=1}}
  else if(m.after>0){m.th=105;if(G.phase==='aim'&&m.hop<1&&m.hop>=.45)m.after=0;if(m.hop>=1&&G.phase==='aim'&&gap<.2&&!shot)m.after=0}
  else go(m,'th',m.hop<.45?105:m.active&&G.phase==='aim'&&turned?-aim.p*78+(aim.p<.02?Math.sin(t*2.6)*2.5:0):m.active?0:0,m.hop<1?14:16,dt);
  
  m.head=[clamp((Math.hypot((m.bx??m.x)-m.x,(m.bz??m.z)-m.z))/SIZE,.3,.62),clamp(((m.by??m.y)-(m.hop<1?q.y:m.y)+.12)/SIZE,-.08,.3)];
  if(!m.active)m.head=[.4,.06];
  const wx=look[0]-m.x,wz=look[1]-m.z,ang=clamp(wrap(Math.atan2(wx,wz)-m.face)/D,-68,68),rolling=G.phase==='roll'||sunk;go(m,'look',ang,10,dt);go(m,'watch',rolling&&m.active?1:0,8,dt);
  const mePlayer=G.players[i],happy=sunk&&(G.duel?mePlayer.done&&!mePlayer.ball?.gone:mePlayer.done)&&m.hop>=1;go(m,'joy',happy&&(m.active||G.duel&&i===cheerer)?1:0,9,dt);go(m,'sad',G.phase==='over'&&!G.duel?1:0,6,dt);go(m,'clap',!m.active&&m.hop>=1&&clapT>0&&i!==cheerer?1:0,8,dt);go(m,'cane',m.joy>.3||m.sad>.2?1:0,9,dt);go(m,'use',m.active?1:0,12,dt);
  // the pose
  golf(m,P,m.th,t+i);HANDS.multiplyScalar(1);H1.copy(HANDS);D1.copy(DIR);let len=m.len;
  if(m.use<.995){K.run(m.A,{v:0,ph:0,t:t+i*1.7,turn:0,push:0});K.blend(P,m.A,1-ease(m.use))}
    if(m.joy>.01)K.blend(P,hooray(m.B,t),ease(m.joy));if(m.sad>.01)K.blend(P,K.sad(m.B,t),ease(m.sad));if(m.clap>.01)K.blend(P,K.clap(m.B,t+i*.13),ease(m.clap));
  const u=m.hop;if(u<1)K.blendPart(P,K.jump(m.B,u,0),ease(Math.min(u,1-u)*7),true);
  m.land=Math.max(0,(m.land||0)-dt*4.5);if(m.land>0&&m.hop>=1)K.blendPart(P,K.land(m.B),Math.sin(m.land*PI)*.55,true);
  feet(m,P,dt);K.put(P,m.st.bones);m.at.position.set(m.x,m.y,m.z);m.at.rotation.y=m.face;
  // the club: in both fists, or stood on the floor beside the student
  const g=m.club;g.visible=m.use>.04;if(g.visible){const e=ease(m.cane);if(e>0){GR.copy(K.jointAt(P,'LeftHand')).add(V(0,-.02,FIST*.8));H1.lerp(GR,e);D1.lerp(V(.12,-1,.05),e).normalize();len=mix(len,GR.y/Math.max(.3,-D1.y)-.035,e)}
    g.position.copy(H1).multiplyScalar(SIZE);AX.copy(D1).negate();E1.set(m.s,0,0);E1.addScaledVector(AX,-E1.dot(AX)).normalize();S3_.crossVectors(E1,AX);M4.makeBasis(E1,AX,S3_);g.quaternion.setFromRotationMatrix(M4);g.shaft.scale.y=len*SIZE;g.shaft.position.y=-.02;g.head.position.y=-len*SIZE;g.head.rotation.x=Math.atan2(D1.z,-D1.y)*m.s*(1-ease(clamp(Math.abs(m.th)/60)))*-1;g.scale.setScalar(Math.max(.01,ease(m.use)))}
  const gy=cell(H,m.x,m.z)==='_'?FLOOR:ground(H,m.x,m.z);shade.put(m.x,gy+.024,m.z,0,0,0,.5-clamp((m.y-gy)*.1,0,.25))}
const H1=V(),D1=V(),mixA=(a,b,k)=>a+wrap(b-a)*k;let cheerer=-1,clapT=0;

/* ---------- small things that fly ---------- */
const bits=[],drop=(x,y,z,c,v=3,s=.1,l=.7)=>{if(bits.length<150)bits.push({x,y,z,vx:J(v*1.4),vy:.4*v+Math.random()*v,vz:J(v*1.2),c:typeof c==='string'?new THREE.Color(c):c,s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const smoke=[],puff=(x,y,z,n=4,c='#ffffff',v=2,s=.13)=>{for(let i=0;i<n&&smoke.length<90;i++)smoke.push({x:x+J(.3),y,z:z+J(.3),vx:J(v),vy:Math.random()*v*.4,vz:J(v),c:new THREE.Color(c),s:s*(.5+Math.random()),l:.5,t:.5})};
const CONF=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.golfMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.34;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const chord=(l,len=.2,gap=.07,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,.13,type,i*gap));
const SOUND={hit:p=>{tone(620+p*300,300,.07,.32,'triangle');hiss(2600,900,.05,.16+p*.2,1.5);if(p>.7)hiss(700,1500,.25,.14,1.2)},wall:v=>{const k=clamp(v/12);tone(340+k*120,190,.07,.08+k*.24,'triangle');hiss(1400,700,.03,.05+k*.14,2)},thing:()=>{tone(210,120,.12,.26,'triangle');hiss(900,400,.06,.18)},bump:()=>{tone(150,520,.2,.3,'triangle');tone(300,980,.16,.08,'sine',.02)},knock:()=>{tone(980,700,.05,.26,'triangle');hiss(3200,1600,.03,.14,3)},pipe:()=>{hiss(500,2600,.5,.28,1.4);tone(240,720,.5,.09,'sine')},tube:()=>{tone(700,340,.12,.2,'triangle');hiss(2400,600,.12,.16)},
  land:()=>{tone(130,65,.09,.18);hiss(420,200,.07,.1)},drop:()=>tone(220,120,.07,.18,'triangle'),cup:()=>{tone(520,240,.1,.24,'triangle');tone(330,170,.12,.2,'triangle',.09);tone(260,150,.12,.14,'triangle',.18)},lip:()=>tone(520,700,.08,.12,'triangle'),win:()=>chord([523,659,784,1047]),ace:()=>{chord([523,659,784,1047,1319,1568],.26,.08);chord([262,392,523],.5,.24)},star:()=>chord([988,1319],.17,.06),wet:p=>{hiss(900,300,.4,.4,.6);hiss(2600,900,.25,.16,1,.06);tone(200,80,.2,.18)},out:()=>{tone(420,140,.34,.16,'triangle')},back:()=>tone(330,620,.13,.1,'triangle'),brake:()=>{tone(260,90,.16,.24,'square');hiss(700,250,.12,.2)},hop:()=>{tone(180,700,.22,.26,'triangle')},
  turn:()=>chord([660,880],.12,.08),bell:()=>{for(let i=0;i<9;i++){tone(1250,1240,.09,.09,'square',i*.09);tone(940,930,.09,.07,'square',i*.09+.045)}},power:()=>chord([523,784,1047]),best:()=>chord([659,784,988,1319],.24,.09),over:()=>[392,370,349,262].forEach((f,i)=>tone(f,f*.97,i>2?.7:.28,.18,'triangle',i*.26)),hopup:()=>tone(260,480,.13,.09,'triangle')};
const last={},sound=(k,gap=60,a)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k](a)};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.golfMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// an easy tune with a walking bass. Every place has it in another key
let beatAt=0,beat=0;const hz=n=>196*2**(n/12),BASS=[0,null,null,7, 9,null,7,null, 5,null,null,9, 7,null,4,2],HIGH=[16,null,19,null, 24,null,21,19, null,17,null,21, 19,null,null,14];
function music(G){if(!AC||muted||paused||G.phase==='over'||G.phase==='pick')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const p=G.place,len=60/(104+p*3)/2,key=[2,-3,4,-1][p];
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,bar=Math.floor(beat/16)%8;if(BASS[i]!==null)tone(hz(key+BASS[i]-12),hz(key+BASS[i]-12)*.99,.24,.22,'triangle',d,tune);if(i%4===2)hiss(5200,4200,.035,.07,2,d,tune);if(i%8===4)hiss(1900,1100,.05,.1,1.2,d,tune);if(bar>1&&HIGH[i]!==null&&noise(bar*16+i)>.15)tone(hz(key+HIGH[i]+(bar>5?5:0)-12),hz(key+HIGH[i]+(bar>5?5:0)-12)*.997,.22,.085,'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let banner=0,best=0,beaten=false,shake=0,known=false,shot=null;const pops=[],POP=31,aim={a:0,p:0,keys:0,up:1};
function pop(text,x,y,z,c){const e=document.createElement('div');e.className='pop';e.textContent=text;e.style.color=c||'#fff';$('pops').append(e);pops.push({e,x,y,z,t:0});if(pops.length>5)pops.shift().e.remove()}
const UNDER=n=>n===1?'One under par':n+' under par';
function happened(e,G){const p=G.place;switch(e.k){
  case'hole':build(G);fadeIn=1;camX=null;cheerer=-1;clapT=0;tour=1.5;{const gift=G.gift?`Par ${G.hole.par}. You get ${G.gift} more shot${G.gift===1?'':'s'}`:`Par ${G.hole.par}`;if(e.first&&!G.duel){say(PLACES[p].n,PLACES[p].say+'. '+gift,2.4);sound('bell')}else say(G.hole.n,gift,2)}break;
  case'turn':if(!men[e.who])break;aim.p=0;aim.keys=0;letGo();{const b=G.me.ball,m=men[e.who];aim.a=Math.atan2(H.cup[1]-b.z,H.cup[0]-b.x);if(G.duel){if(!banner)say(NAMES[e.who]+(e.who?'':', your turn'),'',.9);sound('turn')}}break;
  case'hit':sound('hit',0,e.p);{const b=G.me.ball;puff(b.x,b.y+.05,b.z,3+Math.round(e.p*5),'#ffffff',1.5+e.p*2,.1)}if(e.p>.93)shake=.12;known=true;try{localStorage.golfTaught='1'}catch(x){}break;
  case'wall':sound('wall',50,e.v);if(e.v>6)puff(e.x,e.y+.2,e.z,2,STYLE[p].rim,2,.08);break;
  case'thing':sound('thing',90);puff(e.x,e.y+.2,e.z,3);break;
  case'bump':{sound('bump',60);const o=view.things.find(t=>t.q===e.q);if(o)o.k=1;for(let i=0;i<8;i++)drop(e.x,e.y+.3,e.z,['#ffd45a','#ff9d8f','#b5ff8a'][i%3],3,.09,.5);break}
  case'knock':sound('knock',50);break;case'land':sound('drop',60);puff(e.x,e.y+.05,e.z,3);break;case'pipe':sound('pipe');break;case'tube':sound('tube');puff(e.x,e.y+.2,e.z,5,'#c8f0ff');break;case'lip':sound('lip',200);break;
  case'star':sound('star');pop('+'+e.p,e.x,e.y+.7,e.z,'#ffe27a');for(let i=0;i<14;i++)drop(e.x,e.y,e.z,i%3?GOLD:'#ffffff',3.6,.13,.7);break;
  case'wet':sound('wet');for(let i=0;i<22;i++)drop(e.x,e.y+.1,e.z,SPILL[p][i%2],4.5,.13,.7);pop('Splash!',e.x,.9,e.z);break;
  case'out':sound('out');pop('Out!',e.x,.9,e.z);break;case'back':sound('back');{const b=G.players[e.who].ball;puff(b.x,b.y+.1,b.z,6)}break;case'saved':{const b=G.me.ball;pop('Shot back!',b.x,1,b.z,'#8ff0a8');break}
  case'brake':sound('brake');{const b=G.me.ball;puff(b.x,b.y+.1,b.z,6,'#ff9dc4')}break;case'hop':sound('hop');{const b=G.me.ball;puff(b.x,b.y,b.z,5)}break;
  case'moved':break;case'power':sound('power');break;
  case'sunk':{sound('cup');setTimeout(()=>sound(e.ace?'ace':'win'),160);cheerer=e.who;clapT=2;const c=H.cup,y=view.cupY;for(let i=0;i<(e.ace?46:24);i++)drop(c[0],y+.4,c[1],CONF[i%5],e.ace?6.5:4.6,.15,1.4);
    const l=[];if(e.shots>1&&e.under>0)l.push(UNDER(e.under));if(e.far)l.push('long putt');if(e.more)l.push('one more shot for you');const a=e.ace?'Hole in one!':`In with ${e.shots}!`;say((G.duel&&e.who?NAMES[e.who]+': ':'')+a,'+'+e.p+(l.length?', '+l.join(', '):''),1.9);break}
  case'up':say(NAMES[e.who]+(e.who?' picks':', pick')+' the ball up','',1.3);break;case'board':break;
  case'pick':offer(G);sound('power');break;
  case'over':if(G.duel)sound('best');else sound('over');finish(G);break}}

/* ---------- the screen on top ---------- */
function say(a,b,secs){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=secs||1.5}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function hintOf(G){if(banner>0||paused)return'';if(G.phase==='roll'&&G.can()&&!touchy()&&G.stats.holes<9){return`Press <kbd>Space</kbd> or click to make the ball ${G.powers.has('hop')?'hop':'stop'}`}if(known||G.phase!=='aim')return'';return aim.p>.02?'The further you pull, the harder you hit. Let go to putt':touchy()?'Put a finger down, pull back and let go':'Hold the mouse button, pull back and let go. Or turn with <kbd>A</kbd><kbd>D</kbd> and hold <kbd>Space</kbd>'}
const ICON={line:'<path d="M8 58 58 8l14 14-50 50z" fill="#ffd98a" stroke="#c98f3f" stroke-width="4" stroke-linejoin="round"/><path d="m20 46 7 7M30 36l10 10M40 26l7 7M50 16l10 10" stroke="#8a5530" stroke-width="4"/>',magnet:'<path d="M14 40V34a24 24 0 0 1 48 0v6H48v-6a10 10 0 0 0-20 0v6z" fill="#e2502e"/><path d="M14 40h14v11H14zM48 40h14v11H48z" fill="#dfe6f2"/><ellipse cx="38" cy="67" rx="22" ry="7" fill="#1b2440"/>',brake:'<path d="M12 56c-4-20 14-22 20-14 8-14 30-8 26 8 12 4 10 20-4 20H22c-8 0-12-6-10-14z" fill="#ff8fc0"/><circle cx="40" cy="30" r="17" fill="#fff" stroke="#b9c6de" stroke-width="3"/><path d="M34 26h.1M42 22h.1M46 31h.1M37 34h.1" stroke="#9fb0cf" stroke-width="5" stroke-linecap="round"/>',hop:'<path d="M24 74l32-6-32-6 32-6-32-6 32-6" fill="none" stroke="#5b6b8e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="40" cy="24" r="17" fill="#fff" stroke="#b9c6de" stroke-width="3"/><path d="M34 20h.1M42 16h.1M46 25h.1M37 28h.1" stroke="#9fb0cf" stroke-width="5" stroke-linecap="round"/>',
  safe:'<path d="M20 14h34v48H20z" fill="#fff" stroke="#b9c6de" stroke-width="3"/><ellipse cx="37" cy="14" rx="17" ry="7" fill="#dfe8f5" stroke="#b9c6de" stroke-width="3"/><ellipse cx="37" cy="14" rx="5" ry="2.500" fill="#c98f52"/><path d="M54 30h14v36H54" fill="#fff" stroke="#b9c6de" stroke-width="3"/><path d="M26 34c5-4 8 4 13 0s7 3 10 0M26 48c5-4 8 4 13 0s7 3 10 0" stroke="#4fa8ff" stroke-width="3" fill="none"/>',slow:'<circle cx="40" cy="42" r="28" fill="#fff" stroke="#e2504a" stroke-width="7"/><path d="M40 26v17l-11 8" fill="none" stroke="#1b2440" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 16 24 8M66 16 56 8" stroke="#e2504a" stroke-width="7" stroke-linecap="round"/>',gold:'<path d="m40 6 10 22 24 3-18 16 5 24-21-12-21 12 5-24L6 31l24-3z" fill="#ffc62e" stroke="#e09a00" stroke-width="4" stroke-linejoin="round"/>',
  shots:[[24,50],[56,50],[40,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#9fb0cf" stroke-width="3"/><path d="M${x-5} ${y-3}h.1M${x+4} ${y-6}h.1M${x+5} ${y+4}h.1M${x-3} ${y+6}h.1" stroke="#9fb0cf" stroke-width="4" stroke-linecap="round"/>`).join('')},svg=k=>`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg>`;
let pickAt=0;
function offer(G){$('cards').innerHTML='';$('next').textContent=`Next: ${PLACES[Math.floor(G.n/3)%4].n}`;G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=svg(k)+'<b></b><span></span>';b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;$('banner').classList.remove('on');banner=0;letGo();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},450);pickAt=performance.now()}
function choose(k){if(performance.now()-pickAt<450&&!QS.has('test'))return;$('pick').hidden=true;letGo();focus();G.choose(k);for(const e of G.events.splice(0))happened(e,G)}
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));$('tries').hidden=G.duel;$('who').hidden=!G.duel;
  set('tries',G.duel?0:G.left,v=>{$('n').textContent=v;$('tries').setAttribute('aria-label',v+' shots left');$('tries').classList.toggle('low',v<=2);if(v<(shown.was??v)){$('tries').classList.remove('hit');void $('tries').offsetWidth;$('tries').classList.add('hit')}shown.was=v});
  if(G.duel)set('who',G.who+'|'+G.players.map(p=>p.all),()=>{$('who').innerHTML=G.players.map((p,i)=>`<span class="${i===G.who?'on':''}"><i style="background:${COL[i]}"></i>${touchy()||innerWidth<700?(i?'P'+(i+1):'You'):NAMES[i]} ${p.all}</span>`).join('')});
  set('par',G.hole.par+'/'+G.me.shots,()=>$('par').innerHTML=innerWidth<620?`Par ${G.hole.par}`:`Par ${G.hole.par}, <b>shot ${Math.max(1,G.me.shots+(G.phase==='aim'?1:0))}</b>`);
  set('where',G.n,()=>$('where').textContent=`Hole ${G.duel?Math.min(6,G.n+1):G.n+1}${G.duel?' of 6':''}  ${G.hole.n}`);set('pows',[...G.powers].join(),()=>$('pows').innerHTML=[...G.powers].map(svg).join(''));
  const tap=G.phase==='roll'&&G.can()&&touchy();set('tapit',tap,v=>{$('tapit').hidden=!v;$('tapit').textContent=G.powers.has('hop')?'HOP':'STOP'});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').innerHTML=v});
  if(best&&!beaten&&G.score>best&&!G.duel){beaten=true;sound('best');pop('New best!',H.w/2,2.4,H.d/2,'#ffe27a')}if(banner>0&&(banner-=dt)<=0){banner=0;$('banner').classList.remove('on')}}
function finish(G){const n=G.score,q=G.stats,pl=(k,w)=>`${k} ${w}${k===1?'':'s'}`;let info=`${pl(q.holes,'hole')}, ${q.aces===1?'1 hole in one':q.aces+' holes in one'}, ${pl(q.stars,'star')}, reached ${PLACES[G.place].n.replace(/^The/,'the')}`;const mine=G,better=n>best;let head='Out of shots!',line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;
  $('table').hidden=!G.duel;if(G.duel){const r=ranking(G),w=r.filter(q=>q.all===r[0].all&&q.points===r[0].points);head=w.length>1?'A draw!':r[0].i?NAMES[r[0].i]+' wins!':'You win!';info=`${w.some(q=>!q.i)?'won':'played'} against ${pl(G.N-1,'friend')}, ${G.players[0].all} shots for 6 holes`;line='The fewest shots win. Your points:';$('table').innerHTML='<tr><th></th>'+[1,2,3,4,5,6].map(i=>`<th>${i}</th>`).join('')+'<th>Shots</th></tr>'+r.map(({i,all})=>`<tr><td><i style="background:${COL[i]}"></i>${NAMES[i]}</td>${G.players[i].holes.map(h=>`<td>${h}</td>`).join('')}<td>${all}</td></tr>`).join('')}
  if(!HOST&&better&&!G.duel)try{localStorage.golfBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endhead').textContent=head;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)setTimeout(()=>$('again').focus(),300)},G.duel?300:1300);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},G.duel?6500:3600)}

/* ---------- controls: pull back and let go, or turn with the keys and hold Space for power ---------- */
const keys=new Set();let paused=false,G=null,drag=null;
const LEFT=['KeyA','ArrowLeft','KeyQ'],RIGHT=['KeyD','ArrowRight','KeyE'],MINE=['Space','KeyW','KeyS','ArrowUp','ArrowDown',...LEFT,...RIGHT],playing=()=>G&&!title&&G.phase!=='over'&&G.phase!=='pick',letGo=()=>{keys.clear();drag=null;aim.keys=0;if(!shot)aim.p=0},down=l=>l.some(k=>keys.has(k));
const ready=()=>{const m=G&&men[G.who];return playing()&&!paused&&G.phase==='aim'&&inView&&!shot&&m&&m.hop>=1&&!m.new&&m.swing===0};
function putt(){if(!ready()||aim.p<.03){aim.p=0;return}shot={a:aim.a,p:aim.p}}   // the student swings as soon as they stand right
const RAY=new THREE.Raycaster(),PL=new THREE.Plane(V(0,1,0),0),floorAt=(x,y)=>{RAY.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);return RAY.ray.intersectPlane(PL,V())};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled&&!e.repeat&&!document.activeElement?.dataset?.n){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden&&!e.repeat){e.preventDefault();$('again').click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&G.offer[n])choose(G.offer[n]);else if(/Arrow|Key[AD]/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down|KeyD/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(MINE.includes(c))e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(c==='Space'&&G.phase==='roll'){G.tap();return}if(MINE.includes(c)){tour=0;keys.add(c)}});
addEventListener('keyup',e=>{if(e.code==='Space'&&keys.has('Space')&&aim.keys){aim.keys=0;putt()}keys.delete(e.code)});addEventListener('blur',()=>{letGo();if(playing())pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause(true)});
$('view').addEventListener('contextmenu',e=>e.preventDefault());$('view').addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='touch'&&!touchy()){document.body.classList.add('touch');resize()}if(e.button>0||!playing()||paused)return;if(G.phase==='roll'){if(e.pointerType!=='touch')G.tap();return}if(drag)return;tour=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!ready())return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.hypot(dx,dy),full=Math.min(260,Math.max(130,Math.min(innerWidth,innerHeight)*.42));if(d<9){aim.p=0;return}PL.constant=-G.me.ball.y;const w=camera.position.distanceTo(CT)*.12,cx=innerWidth/2,cy=innerHeight/2,a=floorAt(cx,cy),b=floorAt(cx+dx/d*40,cy+dy/d*40);if(!a||!b)return;aim.a=Math.atan2(a.z-b.z,a.x-b.x);aim.p=clamp((d-9)/(full-9))});
const up=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(e.type==='pointerup')putt();else aim.p=0};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('tapit').addEventListener('pointerdown',e=>{e.preventDefault();if(playing()&&!paused)G.tap()});
$('go').onclick=()=>begin(1);for(const b of document.querySelectorAll('#friends button'))b.onclick=()=>begin(+b.dataset.n);$('again').onclick=()=>{$('end').hidden=true;begin(G.N)};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&!playing())return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
// the keys, every moment: a short press turns a little, a long one faster
let turnFor=0;function steer(dt){if(!ready())return;const s=(down(RIGHT)?1:0)-(down(LEFT)?1:0);if(s){turnFor+=dt;aim.a+=s*dt*mix(.35,2.2,clamp(turnFor*1.3-.12))}else turnFor=0;if(keys.has('Space')&&!drag){if(!aim.keys){aim.keys=1;aim.k=0}aim.k+=dt/1.15;const u=aim.k%2;aim.p=Math.max(.03,u<1?u:2-u)}}

/* ---------- drawing one moment ---------- */
let inView=true,title=true,fadeIn=0,camX=null,camZ=0,tour=0,view_={d:20};const CT=V(),high=()=>title?.42:.88;   // how steeply the camera looks down
const dots=many(new THREE.CircleGeometry(1,16).rotateX(-PI/2),new THREE.MeshBasicMaterial({toneMapped:false,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),70),ringM=many(new THREE.RingGeometry(.78,1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({toneMapped:false,depthWrite:false,transparent:true,opacity:.9}),2),weak=new THREE.Color('#ffffff'),strong=new THREE.Color('#ff4f3a'),middle=new THREE.Color('#ffd23a'),tint=new THREE.Color();
function aimLine(G,t){if(G.phase!=='aim'||shot||title)return;const b=G.me.ball,m=men[G.who];if(!m||m.hop<1)return;const p=aim.p>.02?aim.p:.42,long=G.powers.has('line'),r=test(H,b,aim.a,p,G.t,{...G.opts(),path:1,walls:long?3:1},4).path;tint.copy(aim.p<.5?weak:middle).lerp(aim.p<.5?middle:strong,aim.p<.5?aim.p*2:aim.p*2-1);if(aim.p<=.02)tint.copy(weak);
  ringM.put(b.x,b.y+.03,b.z,0,0,0,BALL*(1.75+Math.sin(t*5)*.12),undefined,undefined,COLC[G.who]);const max=long?26:aim.p>.02?8.5:3.2;let far=0,next=.75,x=b.x,y=b.y,z=b.z;for(let i=0;i<r.length&&far<max;i+=3){const d=Math.hypot(r[i]-x,r[i+2]-z);if(d>2){x=r[i];y=r[i+1];z=r[i+2];continue}far+=d;x=r[i];y=r[i+1];z=r[i+2];if(far>=next){dots.put(x,y+.035,z,0,0,0,.115*(1-far/max*.45),undefined,undefined,tint);next+=.5}}}
const COLC=COL.map(c=>new THREE.Color(c)),goldC=new THREE.Color(GOLD);
function draw(G,dt,t,k){const h=H,T=G.t-(1-k)/60;
  view.things.forEach(o=>{const q=o.q;if(!o.m)return;const p=thingAt(q,T*(G.powers.has('slow')?.5:1));if(q.k==='door'||q.k==='spin')o.m.rotation.y=-p.a;else if(q.k==='cart'){o.m.position.x=p.cx;o.m.position.z=p.cz;o.m.position.y=ground(h,p.cx,p.cz);o.m.rotation.y=Math.abs(Math.sin(p.a))<.3?0:-p.a}else if(q.k==='bump'){o.k=Math.max(0,o.k-dt*3);const e=Math.sin(o.k*PI*3)*o.k;o.m.scale.set(1+e*.16,1-e*.22,1+e*.16)}});
  tapeT.offset.x=-(t*1.1%1);h.stars.forEach((s,i)=>{if(G.star[i])return;const y=ground(h,...s);starM.put(s[0],y+.72+Math.sin(t*2.4+i)*.07,s[1],-.35,t*1.8+i,0,1.05);halo.put(s[0],y+.72,s[1],-.8,0,0,1.5,undefined,1,goldC);shade.put(s[0],y+.022,s[1],0,0,0,.24)});
  const f=view.flag.geometry.attributes.position;for(let i=0;i<f.count;i++){const a=(f.getX(i)-.015)/1.05;f.setZ(i,Math.sin(a*4-t*5)*.09*a)}f.needsUpdate=true;const near=G.players.some(p=>p.ball&&!p.ball.gone&&(p.ball.sunk||Math.hypot(p.ball.x-h.cup[0],p.ball.z-h.cup[1])<1.6&&!p.ball.rest));view.pole.u=(view.pole.u||0)+((near?1:0)-(view.pole.u||0))*(1-Math.exp(-dt*8));view.pole.position.y=view.cupY+view.pole.u*1.7;
  clapT=Math.max(0,clapT-dt);drawBalls(G,dt,k);for(let i=0;i<4;i++)drawMan(G,i,dt,t);aimLine(G,t);
  for(let i=bits.length;i--;){const q=bits[i];q.l-=dt;if(q.l<=0){bits.splice(i,1);continue}q.vy-=11*dt;q.vx*=1-dt*1.5;q.vz*=1-dt*1.5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt;const f=Math.min(1,q.l*4)*q.s;drops.put(q.x,q.y,q.z,q.r,q.r*1.3,q.r*.7,f,f,f,q.c)}
  for(let i=smoke.length;i--;){const q=smoke[i];q.l-=dt;if(q.l<=0){smoke.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*3;q.vz*=1-dt*3;orbs.put(q.x,q.y,q.z,0,0,0,q.s*Math.sin(clamp(q.l/q.t)*PI*.9+.2),undefined,undefined,q.c)}
  for(const a of all)a.done();
  // the camera: the whole hole if it fits, or along with the ball on a narrow screen
  const b=G.players[G.who].ball||{x:h.tee[0],z:h.tee[1]},bx=clamp(b.x,0,h.w),bz=clamp(b.z,0,h.d),lx=Math.max(0,(h.w+3.4-view_.w)/2),lz=Math.max(0,(h.d+3-view_.h)/2),wx=clamp(bx+(G.phase==='aim'&&aim.p>.02?Math.cos(aim.a)*2.4*Math.min(1,lx):0),h.w/2-lx,h.w/2+lx),wz=mix(clamp(bz,h.d/2-lz,h.d/2+lz),bz,view_.tall?.6:0);const far=tour>0&&!title&&lx+lz>.8&&!drag&&G.phase==='aim',tx=far?clamp(h.cup[0],h.w/2-lx,h.w/2+lx):wx,tz=far?clamp(h.cup[1],h.d/2-lz,h.d/2+lz):wz;tour-=dt;if(camX===null||title){camX=tx;camZ=tz}else{const r=1-Math.exp(-dt*(G.phase==='roll'?4.5:3));camX+=(tx-camX)*r;camZ+=(tz-camZ)*r}inView=title||inView&&aim.p>.02||Math.abs(camX-wx)<1.5&&Math.abs(camZ-wz)<1.5;   // nobody aims before they see their ball
  shake=Math.max(0,shake-dt);const sh=CALM?0:shake*.5,d=view_.d;CT.set(camX+J(sh),.4,camZ+view_.up+J(sh));camera.position.set(CT.x,CT.y+Math.sin(high())*d,CT.z+Math.cos(high())*d);camera.lookAt(CT);
  sun.position.set(camX-9,22,camZ+9);sun.target.position.set(camX,0,camZ);
  fadeIn=Math.max(0,fadeIn-dt*2.8);set('fade',fadeIn.toFixed(2),v=>$('fade').style.opacity=v);
  for(let i=0;i<pops.length;i++){const q=pops[i];q.t+=dt;if(q.t>1.1){q.e.remove();pops.splice(i--,1);continue}P3.set(q.x,q.y+q.t*1.1,q.z).project(camera);q.w||=q.e.offsetWidth;const X=clamp((P3.x+1)/2*innerWidth,q.w/2+8,innerWidth-q.w/2-8),at=d=>clamp((1-P3.y)/2*innerHeight+d,70,innerHeight-20),free=d=>pops.every((o,j)=>j>=i||Math.abs(o.X-X)>(o.w+q.w)/2+4||Math.abs(o.Y-at(d))>=POP-1);q.dy=[q.dy||0,-POP,POP,-POP*2,POP*2,-POP*3,POP*3].find(free)||0;q.X=X;q.Y=at(q.dy);q.e.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${q.Y.toFixed(1)}px) scale(${(q.t<.12?.6+q.t*4:1).toFixed(2)})`;q.e.style.opacity=clamp((1.1-q.t)*4)}
  R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){const w=innerWidth,h=Math.max(1,innerHeight),a=w/h,T=Math.tan(camera.fov*PI/360);R.setSize(w,h,false);camera.aspect=a;const hw=H?H.w:16,hd=H?H.d:6,s=Math.sin(high());
  // far enough away to see all of the hole, but never so far that the ball gets too small to aim
  const need=Math.max((hw+3.4)/a,(hd+3.2)*s+3.4)*1.06,most=Math.max(13.5/a,Math.min(w,h)<520?11:13);const near=a<.8?40:27;let tall=title?6.6:Math.max(9,w/(need*a)<near?Math.min(need,w/near/a,Math.max(most,11)):need);const d=tall/2/T;view_={d,w:tall*a*.93,h:tall/s*.86,up:title?.9:a<.8?-2.6:-.9,tall:a<.8};camera.near=Math.max(.5,d-16);camera.far=d+60;camera.updateProjectionMatrix();scene.fog.near=d+22;scene.fog.far=d+70;scene.fog.color.copy(scene.background)}
addEventListener('resize',()=>{resize();delete shown.par;delete shown.who});
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false,auto=null;
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){if(auto)auto();steer(dt);left=Math.min(left+dt,.1);while(left>=1/60-1e-6){for(const p of G.players)if(p.ball)p.ball.was=[p.ball.x,p.ball.y,p.ball.z];G.step(1/60);left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G)}
  draw(G,paused?0:dt,clock,title||paused||hold?1:clamp(left*60));for(const e of G.events.splice(0))happened(e,G);if(!title)hud(G,paused?0:dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!men[0])return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){bits.length=smoke.length=0;for(const q of pops.splice(0))q.e.remove();left=0;shake=0;banner=0;shot=null;$('banner').classList.remove('on');for(const k in shown)delete shown[k];for(const m of men)if(m){m.new=true;m.want=null}}
let busy=false;
async function begin(n=1){if(busy)return;busy=true;audio();if(AC&&AC.state==='suspended')AC.resume();if(n>1&&!men[n-1]){$('go').disabled=true;for(const b of document.querySelectorAll('#friends button'))b.disabled=true;const was=$('go').textContent;$('go').textContent='Loading';try{for(let i=1;i<n;i++)if(!men[i])await student(i,PALS[i])}catch(e){console.error(e);n=1}$('go').textContent=was;$('go').disabled=false;for(const b of document.querySelectorAll('#friends button'))b.disabled=false}
  busy=false;try{best=HOST?HOST.best||0:+localStorage.golfBest||0;known=best>0||localStorage.golfTaught==='1'}catch(e){best=0}title=false;$('start').hidden=$('pick').hidden=$('end').hidden=true;document.body.classList.add('live');wipe();G=newGame(Math.random,{players:n});beaten=false;beat=0;
  G.start();for(const e of G.events.splice(0))happened(e,G);letGo();paused=false;$('paused').hidden=true;resize();focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');const bar_=v=>$('bar').style.width=v*100+'%';bar_(.2);await student(0,HOST&&HOST.look||LOOK);bar_(.6);quality(0);
    // one hole of every place, with every kind of thing on it, is drawn now, so nothing has to be prepared in the middle of a game
    const every={n:'',par:3,net:true,map:['@..>1<.','.sirlud','a~....o'],things:[{k:'door',x:2,z:0,len:.9,a:20,b:160,w:1},{k:'spin',x:3,z:1.5,len:.6,w:1},{k:'cart',x:5,z:2.5,x2:6,z2:2.5,len:.5,w:1},{k:'post',x:1,z:1,r:.13},{k:'bump',x:4,z:2.4,r:.2},{k:'wall',x:5,z:0,x2:5,z2:.5},{k:'pipe',x:1.5,z:1.5,x2:4.5,z2:2.5,dx:1,dz:0}],stars:[[2,2]]};
    for(const p of[1,2,3,0]){G=newGame(()=>.4,{n:p*3,hole:makeHole(every)});G.start();G.events.length=0;build(G);for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}men[0].at.visible=true;for(const b of balls)b.visible=true;await programs(R,scene,camera);R.render(scene,camera);bar_(.65+p*.08)}
    G=newGame(()=>.4,{hole:makeHole({...HOLES[0][0],map:['@.....','.....o'],things:[{k:'door',x:4,z:0,len:.95,a:15,b:165,w:1.5}],stars:[[3,1.6]]})});G.start();G.events.length=0;build(G);aim.a=.25;
    bar_(1);resize();draw(G,.016,0,1);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Play';$('friends').hidden=false;$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/golf: stop the clock and step it by hand
if(QS.has('test'))window.GOLF={get G(){return G},set G(g){wipe();$('pick').hidden=true;title=false;G=g;for(const e of G.events.splice(0))happened(e,G)},THREE,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,makeHole,HOLES,SKILL,think,thingAt,ground,aim,ready,student,PALS,putt:(a,p)=>{aim.a=a;aim.p=p;putt()},SIZE,choose,men,balls,resize,get view(){return view},known:v=>{known=v},hold:v=>{hold=v},set auto(f){auto=f},get tier(){return tier},pace};
