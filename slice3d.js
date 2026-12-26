/* The look, the sound and the controls of Slice Day. What happens in the game (the scissors, the rooms, cutting, breaking) is decided in slice-rules.js; this draws it.
   The game is flat: x is right, y is up, and everything lies at z 0. Behind it stands a school room as big as the student, so the tables, pencils and scissors are at their real size.
   Everything that is there more than once is drawn as copies of one shape. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262039';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262039';
import {shapes,dye} from './slice-things.js?v=202612262039';
import * as K from './rumble-pose.js?v=202612262039';
import {newGame,CUT,KINDS,POWERS,ROOMS,rulerY} from './slice-rules.js?v=202612262039';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.03;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#bfe6ff',34,90);
const camera=new THREE.PerspectiveCamera(40,1.6,.5,220);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',1.7),sun=new THREE.DirectionalLight('#fff0d4',2.4);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-21,right:21,top:15,bottom:-15,near:1,far:60});sun.shadow.bias=-.0008;sun.shadow.normalBias=.07;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);   // the signs are painted with it
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(4)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const flatSlab=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-PI/2);          // w wide, h high, d deep, lying down
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,...o}),solid=paint(),shiny=paint({roughness:.32});
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=true,catches=true){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const C=l=>l.map(c=>new THREE.Color(c));

const dyed=dye(),dyedShiny=dye({roughness:.3});

/* ---------- the four rooms ---------- */
const plainC=new THREE.Color('#ffffff');
const STYLE={art:{wall:'#8fd6cf',low:'#5fb3b0',floor:'#d9a873',table:'#f0c287',leg:'#b77a45',sky:'#cfeeff',hemi:1.75,sun:2.3,sunc:'#fff0d4',dyes:C(['#ff5a4d','#ffc62e','#2f8bff','#8d5bef','#ff7fb0','#23b26d'])},
  lunch:{wall:'#ffdf9a',low:'#f2a65a',floor:'#e6ddd0',table:'#f7f3ea',leg:'#8d99ab',sky:'#cfeeff',hemi:1.7,sun:2.4,sunc:'#fff2dc',dyes:C(['#2f8bff','#ff5a4d','#23b26d','#8d5bef','#ff7fb0','#ff8a2f'])},
  supply:{wall:'#b9c4f4',low:'#8390d8',floor:'#a9b2c4',table:'#d9a25f',leg:'#7a5230',sky:'#d6f0ff',hemi:1.75,sun:2.2,sunc:'#fff4e2',dyes:C(['#ff5a4d','#ffc62e','#23b26d','#ff7fb0','#2f78d8','#ff8a2f'])},
  night:{wall:'#4a4a9c',low:'#34346f',floor:'#4b3a5c',table:'#b98350',leg:'#5a3b26',sky:'#1b1f56',hemi:1.35,sun:1.9,sunc:'#ffe0b0',dyes:C(['#ff6a5c','#ffd04a','#37c8f0','#b07bff','#ff8fbe','#4fd58a'])}};
const APPLES=C(['#e23b34','#7fbf3f','#c92f3a']),dyeOf=(l,o)=>o.k==='apple'?APPLES[o.tint%3]:STYLE[l.room.k].dyes[o.tint%6],WALL=-9,FLOOR=-8,HIGH=30;      // strings go up past the top of the tallest screen

const plain=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o}),wallM=plain('#fff'),lowM=plain('#fff'),railM=plain('#fff',{roughness:.6}),floorM=plain('#fff',{roughness:.7}),topM=plain('#fff',{roughness:.5}),legM=plain('#fff',{roughness:.6}),glassM=new THREE.MeshBasicMaterial({color:'#cfeeff'});
floorM.map=texture(canvas(512,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#f3f3f3','#e6e6e6','#fbfbfb','#dedede'][(i*3)%4];x.fillRect(0,i*64,w,64);for(let k=0;k<7;k++){x.strokeStyle='rgba(90,50,20,.07)';x.lineWidth=rr(1,3);const q=i*64+rr(6,58);x.beginPath();x.moveTo(0,q);x.bezierCurveTo(w*.3,q+rr(-6,6),w*.6,q+rr(-6,6),w,q);x.stroke()}x.fillStyle='rgba(60,30,10,.2)';x.fillRect(0,i*64,w,2);x.fillRect((i*197)%w,i*64,2,64)}}),1);
topM.map=texture(canvas(512,256,(x,w,h)=>{x.fillStyle='#f6f6f6';x.fillRect(0,0,w,h);for(let i=0;i<26;i++){x.strokeStyle='rgba(120,70,30,.10)';x.lineWidth=rr(1,4);const q=rnd()*h;x.beginPath();x.moveTo(0,q);x.bezierCurveTo(w*.3,q+rr(-14,14),w*.7,q+rr(-14,14),w,q);x.stroke()}}),1);
// far things never move with the camera: the wall and the floor are long planes that are shifted by whole pattern lengths
const back=new THREE.Mesh(new THREE.PlaneGeometry(200,40),wallM);back.position.set(0,FLOOR+20,WALL);back.receiveShadow=true;const low=new THREE.Mesh(new THREE.BoxGeometry(200,5.4,.24),lowM);low.position.set(0,FLOOR+2.7,WALL+.12);low.receiveShadow=true;const rail=new THREE.Mesh(new THREE.BoxGeometry(200,.34,.42),railM);rail.position.set(0,FLOOR+5.5,WALL+.2);const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,40).rotateX(-PI/2),floorM);floorM.map.repeat.set(20,4);ground.position.set(0,FLOOR,WALL+20);ground.receiveShadow=true;scene.add(back,low,rail,ground);

/* what hangs on the wall and stands along it */
const windowG=join([box('#ffffff',0,2.6,0,5.2,.3,.35),box('#ffffff',0,-2.6,0,5.6,.34,.6),box('#ffffff',-2.5,0,0,.3,5.2,.35),box('#ffffff',2.5,0,0,.3,5.2,.35),box('#ffffff',0,0,0,.2,5,.25),box('#ffffff',0,.4,0,5,.2,.25)]);
const shelfG=(()=>{const o=[box('#a96c3e',0,0,0,7,.22,1.5),box('#a96c3e',0,2.5,0,7,.22,1.5),...[-3,3].flatMap(x=>[box('#8a5632',x,-.35,-.3,.16,.5,.9),box('#8a5632',x,2.15,-.3,.16,.5,.9)])];let n=0;for(const y of[.11,2.61]){let x=-3.2;while(x<3){const q=noise(n*3.3+y),c=['#d9473f','#2f78c8','#f0b429','#3fae6b','#8b4bb8','#f4ead2'][n%6];if(noise(n*2.1+y)<.45){const h=1.1+q*.7;o.push(box(c,x+.2,y+h/2,0,.34,h,1.05));x+=.36}else if(noise(n*2.1+y)<.75){o.push(part(rod(.36,.33,.8,20),'#eef1f6',[x+.5,y+.4,0]),part(rod(.37,.37,.12,20),c,[x+.5,y+.62,0]));for(let i=0;i<4;i++)o.push(bar(['#ff5a4d','#ffc62e','#2f8bff','#23b26d'][i],[x+.5+(i-1.5)*.13,y+.6,0],[x+.5+(i-1.5)*.24,y+1.5+noise(i+n)*.3,(i%2-.5)*.2],.05,6));x+=1.05}else{o.push(part(rod(.42,.42,.62,22),'#eef1f6',[x+.55,y+.31,0]),part(rod(.43,.43,.3,22),c,[x+.55,y+.31,0]));x+=1.2}n++}}return join(o)})();
const easelG=join([bar('#a96c3e',[-1.5,-4.4,.6],[-.3,3.6,0],.13),bar('#a96c3e',[1.5,-4.4,.6],[.3,3.6,0],.13),bar('#8a5632',[0,-4.4,-1.6],[0,3.4,0],.13),box('#a96c3e',0,-1.7,.5,3.6,.2,.5)]);
const lampG=join([bar('#3a3f55',[0,1,0],[0,22,0],.05),part(rod(.25,1.15,.8,26),'#8f8bb8',[0,.45,0]),part(rod(1.05,1.05,.06,26),'#fff3b8',[0,.07,0])]),lamps=many(lampG,paint({side:THREE.DoubleSide}),10,false,false);
const windows=many(windowG,solid,8,false),panes=many(new THREE.PlaneGeometry(5,5),glassM,8,false,false),shelves=many(shelfG,solid,8,false),easels=many(easelG,solid,8,false);
// pictures painted by the class
const PICS=[0,1,2,3].map(i=>texture(canvas(320,256,(x,w,h)=>{const P=['#ff5a6e','#ffc62e','#37b8f0','#5fcf6a','#a56cf0'];x.fillStyle=['#fdf6e4','#eaf6ff','#fff0ea','#22285c'][i];x.fillRect(0,0,w,h);x.lineCap='round';
  if(i===0){x.fillStyle='#ffc62e';x.beginPath();x.arc(250,58,30,0,TAU);x.fill();x.fillStyle='#5fcf6a';x.beginPath();x.ellipse(90,270,170,90,0,0,TAU);x.fill();x.fillStyle='#3da34d';x.beginPath();x.ellipse(260,280,150,80,0,0,TAU);x.fill();x.fillStyle='#d9473f';x.fillRect(96,120,74,70);x.fillStyle='#8a5632';x.beginPath();x.moveTo(84,122);x.lineTo(133,78);x.lineTo(182,122);x.fill();x.fillStyle='#fff';x.fillRect(110,140,20,22)}
  if(i===1){x.fillStyle='#37b8f0';x.fillRect(0,170,w,90);x.fillStyle='#ff5a4d';x.beginPath();x.moveTo(80,170);x.lineTo(240,170);x.lineTo(212,206);x.lineTo(106,206);x.fill();x.fillStyle='#ffffff';x.strokeStyle='#8a5632';x.lineWidth=7;x.beginPath();x.moveTo(160,170);x.lineTo(160,50);x.stroke();x.beginPath();x.moveTo(168,56);x.lineTo(232,156);x.lineTo(168,156);x.fill();x.fillStyle='#ffc62e';x.beginPath();x.moveTo(152,70);x.lineTo(100,156);x.lineTo(152,156);x.fill()}
  if(i===2){for(let k=0;k<4;k++){const X=50+k*74,Y=110+(k%2)*24;x.strokeStyle='#3da34d';x.lineWidth=8;x.beginPath();x.moveTo(X,h);x.lineTo(X,Y);x.stroke();x.fillStyle=P[k];for(let q=0;q<6;q++){x.beginPath();x.arc(X+Math.cos(q)*24,Y+Math.sin(q)*24,16,0,TAU);x.fill()}x.fillStyle=P[(k+1)%5];x.beginPath();x.arc(X,Y,14,0,TAU);x.fill()}}
  if(i===3){x.fillStyle='#fff3c4';x.beginPath();x.arc(238,70,36,0,TAU);x.fill();x.fillStyle='#22285c';x.beginPath();x.arc(222,60,32,0,TAU);x.fill();x.fillStyle='#ffe9a0';for(let k=0;k<26;k++){x.beginPath();x.arc(noise(k)*w,noise(k+40)*170,2+noise(k+9)*3,0,TAU);x.fill()}x.fillStyle='#4a58c0';x.beginPath();x.moveTo(0,h);x.lineTo(90,140);x.lineTo(170,h);x.fill();x.fillStyle='#6a48b4';x.beginPath();x.moveTo(110,h);x.lineTo(220,160);x.lineTo(w,h);x.fill()}})));
const pics=PICS.map(t=>many(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:t,roughness:.9}),8,false)),frames=many(join([part(slab(1.1,1.12,.1,.02,.012),'#ffffff')]),solid,20,false);
function scenery(cx,k){const n0=Math.floor(cx/9),night=k==='night';for(let i=n0-3;i<=n0+4;i++){const x=i*9,q=noise(i*3.7+(k.length*11)),y=4.4;
  // every nine metres something else on the wall, never the same twice in a row
  const kind=(i%3+3)%3;if(kind===0){windows.put(x,y+.3,WALL+.2);panes.put(x,y+.3,WALL+.06)}else if(kind===1&&(k==='supply'||k==='lunch'))shelves.put(x,y-1.6,WALL+.85);else for(const s of kind===1?[0]:[-1.9,1.9]){const w=kind===1?6:3.2,j=((i*2+(s>0?1:0)+(kind===1?1:0))%4+4)%4;frames.put(x+s,y+.4+(s?q*.8:0),WALL+.12,0,0,0,w,w*.8,1,plainC);pics[j].put(x+s,y+.4+(s?q*.8:0),WALL+.21,0,0,0,w,w*.8,1)}
  if((k==='art'||night)&&(i%2+2)%2===1&&Math.abs(x+4.3-(me?me.st.root.position.x:0))>5){const j=((i+2)%4+4)%4,X=x+4.3;easels.put(X,FLOOR+4.4,-6.3,0,(q-.5)*.5);frames.put(X,FLOOR+5.6,-5.95,-.1,(q-.5)*.5,0,3.9,3,.8,plainC);pics[j].put(X+Math.sin((q-.5)*.5)*.1,FLOOR+5.6,-5.86,-.1,(q-.5)*.5,0,3.8,2.9,1)}
  if(night||k==='lunch')lamps.put(x+4.5,8.6,-5.4)}}

/* ---------- bits that fly: soft puffs, scraps ---------- */
const PUFFS=200,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));\n#include <colorspace_fragment>\n}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,vx=0,vy=0,vz=0,a=.6,grow=.8)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx,vy,vz,c:new THREE.Color(c),s:size,l,t:l,a,grow})};
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),130,false,false);
const scrap=(x,y,z,c,v=5,size=.22,l=1.1,vx=0,vz=0)=>{if(scraps.length<130)scraps.push({x,y,z,vx:vx+J(v*2),vy:1+Math.random()*v,vz:vz+J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const CONFETTI=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];

/* ---------- what can be cut: whole things and halves, as copies ---------- */
const POOL={};for(const k in KINDS){const s=shapes(k),n=k==='melon'||k==='ream'||k==='gift'?8:36;POOL[k]={all:many(s.all,dyed,n),left:many(s.left,dyed,16),right:many(s.right,dyed,16)}}
const strings=many(part(rod(.018,.018,1,5),'#f4f6fa'),solid,40,false,false);
const halves=[];   // {k,side,x,y,z,vx,vy,vz,r,w,l,c}
function split(o,c,g){const col=dyeOf(g,o);for(const side of[-1,1]){if(halves.length>44)halves.shift();halves.push({k:o.k,side,x:o.x+side*.05,y:o.y,z:0,vx:side*(1.5+Math.random()*1.1)+.6,vy:2.6+Math.random()*1.6,vz:1.6+Math.random()*2.4,r:[0,0,0],w:[J(3),-side*(1.1+Math.random()*1.4),-side*(1.6+Math.random()*2)],l:1.9,c:col,h:o.h})}}
function drawThings(G,t,dt){const L=G.L,x0=cam.x-cam.w-2,x1=cam.x+cam.w+2;for(const o of L.items){if(o.gone||o.x<x0||o.x>x1)continue;const sway=o.air?Math.sin(t*1.7+o.id)*.05:0,gift=o.k==='gift';POOL[o.k].all.put(o.x,o.y,0,0,o.air?Math.sin(t*.9+o.id*2)*(o.k==='star'?.5:.25)+(gift?t:0):(noise(o.id)-.5)*(/eraser|cheese|sponge|clay|sticky|bread|milk|ream/.test(o.k)?.24:2.2),sway,gift?1+Math.sin(t*5)*.05:1,undefined,undefined,dyeOf(L,o));if(o.air)strings.put(o.x,(o.y+o.h/2+HIGH)/2-.05,0,0,0,0,1,HIGH-o.y-o.h/2,1)}
  for(let i=halves.length;i--;){const h=halves[i];h.l-=dt;if(h.l<=0||h.y<FLOOR-1){halves.splice(i,1);continue}h.vy-=17*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;for(let k=0;k<3;k++)h.r[k]+=h.w[k]*dt;
    // they roll off the front of the table, not through it
    if(h.vy<0&&h.z<2.3)for(const b of L.tables)if(h.x>b.x0&&h.x<b.x1&&h.y<b.y+h.h*.42&&h.y>b.y-.6){h.y=b.y+h.h*.42;h.vy*=-.32;h.vz=Math.max(h.vz,2.2);break}
    const f=Math.min(1,h.l*3.5);POOL[h.k][h.side<0?'left':'right'].put(h.x,h.y,h.z,h.r[0],h.r[1],h.r[2],f,f,f,h.c)}}

/* ---------- one level: tables, rulers and the targets at the end ---------- */
const steelT=texture(canvas(128,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c9d2df');g.addColorStop(.45,'#f4f7fb');g.addColorStop(1,'#bcc6d5');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#e0322f';x.fillRect(0,0,16,h);x.fillRect(w-16,0,16,h);x.fillStyle='#2a2f3f';for(let i=0;i<32;i++){const l=i%8===0?64:i%4===0?48:28;x.fillRect(16,i*32,l,i%8===0?9:6)}}),1),steelM=new THREE.MeshStandardMaterial({map:steelT,roughness:.28,metalness:.15}),capM=paint({roughness:.35});
const TARGET=['#8fa0bd','#37b8f0','#23b26d','#ffb400','#ff5a4d','#8d5bef'],colorOf=m=>m===1?TARGET[0]:m===2?TARGET[1]:m===3?TARGET[2]:m===5?TARGET[3]:m===8?TARGET[4]:TARGET[5];
const labels=new Map(),label=m=>{if(!labels.has(m))labels.set(m,new THREE.MeshStandardMaterial({roughness:.6,map:texture(canvas(384,192,(x,w,h)=>{x.fillStyle=colorOf(m);x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<9;i++)x.fillRect(i*48-10,0,18,h);x.fillStyle='#fff';x.strokeStyle='rgba(16,24,52,.35)';x.lineWidth=12;x.font='150px '+FONT;x.textAlign='center';x.textBaseline='middle';x.strokeText('x'+m,w/2,h/2+8);x.fillText('x'+m,w/2,h/2+8)}))}));return labels.get(m)};
let stage=null,built=null;const DEEP=4.4;
function buildLevel(L){if(stage){scene.remove(stage);stage.traverse(o=>{if(o.geometry)o.geometry.dispose()})}stage=new THREE.Group();scene.add(stage);built=L;halves.length=0;const st=STYLE[L.room.k],add=(g,m,x,y,z,cast=true)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=cast;q.receiveShadow=true;stage.add(q);return q};
  wallM.color.set(st.wall);lowM.color.set(st.low);floorM.color.set(st.floor);topM.color.set(st.table);legM.color.set(st.leg);glassM.color.set(st.sky);railM.color.set(L.room.k==='night'?'#6a62b8':'#ffffff');hemi.intensity=st.hemi;sun.intensity=st.sun;sun.color.set(st.sunc);scene.fog.color.set(st.wall);
  for(const b of L.tables){const w=b.x1-b.x0,g=flatSlab(w,.42,DEEP,.35,.07),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+b.x0)/8,p.getZ(i)/4);add(g,topM,(b.x0+b.x1)/2,b.y-.21,0);const h=b.y-.4-FLOOR;for(const x of[b.x0+.7,b.x1-.7])for(const z of[-1.7,1.7])add(rod(.17,.13,h,10),legM,x,FLOOR+h/2,z);add(new THREE.BoxGeometry(w-1.2,.5,.16),legM,(b.x0+b.x1)/2,b.y-.68,1.62);add(new THREE.BoxGeometry(w-1.2,.5,.16),legM,(b.x0+b.x1)/2,b.y-.68,-1.62)}
  L.rulers.forEach(r=>{const lie=r.k==='flat',l=lie?r.w:r.h,wide=lie?r.h:r.w,deep=1.5,g=new THREE.BoxGeometry(wide,l,deep),uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i)/deep+.5:p.getX(i)/wide+.5,p.getY(i)/4+.5);if(lie)g.rotateZ(PI/2);const m=add(g,steelM,r.x,r.y,0);m.userData.r=r;
    const cap=(s)=>{const c=part(slab(wide+.12,.2,deep+.12,.04,.03),'#e0322f',[0,s*(l/2-.02),0]);if(lie)c.rotateZ(PI/2);const q=new THREE.Mesh(c,capM);q.castShadow=true;m.add(q)};cap(1);cap(-1);
    if(r.k==='slide'||r.k==='hang'){for(const s of[-.55,.55])m.add(new THREE.Mesh(part(rod(.02,.02,24,5),'#f4f6fa',[0,12+l/2,s]),solid))}});
  // the targets: a tower of painted blocks, seen from the front, open to the left
  L.view=L.bands.slice(1).map(b=>{const y1=Math.min(b.y1,L.edge),h=y1-b.y0,q=new THREE.Group(),m=new THREE.Mesh(slab(3.4,h-.07,2.6,.1,.05),plain(colorOf(b.m),{roughness:.6})),f=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(3.1,(h-.12)*2),Math.min(1.55,h-.12)),label(b.m));f.position.z=1.32;m.castShadow=m.receiveShadow=true;q.add(m,f);q.position.set(L.wall+1.7,b.y0+h/2,0);stage.add(q);return{b,g:q,hit:0}});
  add(slab(3.8,.7,3,.08,.05),legM,L.wall+1.7,.35,0);cap(L);function cap(){add(slab(3.8,.3,3,.08,.05),legM,L.wall+1.7,L.edge+.15,0)}}

/* ---------- the scissors. Their point is +x, the pivot lies at 0 ---------- */
const snips=new THREE.Group(),bladeA=new THREE.Group(),bladeB=new THREE.Group();scene.add(snips);snips.add(bladeA,bladeB);
{const STEEL='#e6ecf4',mk=(s,color,z)=>{const b=new THREE.Shape();b.moveTo(-.16,-.05);b.lineTo(1.3,-.012);b.quadraticCurveTo(1.12,.13,.7,.2);b.lineTo(.02,.2);b.quadraticCurveTo(-.16,.16,-.16,-.05);const g=new THREE.ExtrudeGeometry(b,{depth:.05,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:8}).translate(0,0,-.025),edge=new THREE.ExtrudeGeometry(new THREE.Shape([[-.05,-.045],[1.27,-.012],[1.1,.035],[0,.035]].map(p=>new THREE.Vector2(...p))),{depth:.012,bevelEnabled:false}).translate(0,0,s>0?.032:-.044);
  const o=[part(g,STEEL),part(edge,'#a9b6c8')];
  // the arm crosses over to the other side and ends in the handle
  o.push(bar(color,[-.08,.06,0],[-.5,-.2,0],.095,12),part(ball,color,[-.5,-.2,0],[0,0,0],[.095,.095,.095]));const r=new THREE.TorusGeometry(.25,.082,12,30);o.push(part(r,color,[-.8,-.27,0],[0,0,-.12],[1.22,.92,1.15]));
  const m=new THREE.Mesh(join(o),shiny);m.castShadow=true;m.position.z=z;if(s<0)m.scale.y=-1,m.material=paint({roughness:.32,side:THREE.DoubleSide});return m};
 bladeA.add(mk(1,'#ff5a3c',.036));bladeB.add(mk(-1,'#ff7a3c',-.036));const pin=new THREE.Mesh(join([part(rod(.075,.075,.2,18).rotateX(PI/2),'#ffd23a'),part(rod(.03,.03,.22,12).rotateX(PI/2),'#b98a10')]),shiny);snips.add(pin)}
const gripM=new THREE.Mesh(join([-1,1].map(s=>part(new THREE.TorusGeometry(.25,.13,12,30),'#2f9d5c',[-.8,s*.27,0],[0,0,s*.12],[1.22,.92,1.1]))),paint({roughness:.8}));snips.add(gripM);gripM.visible=false;
const goldM=new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.4,roughness:.3}),star=new THREE.Mesh(shapes('star').all,goldM);goldM.vertexColors=false;star.scale.setScalar(.6);star.castShadow=true;scene.add(star);
// the way the blades went, as a thin white sheet that fades
const TRAIL=16,trail=[],trG=new THREE.BufferGeometry(),trP=new Float32Array(TRAIL*6),trC=new Float32Array(TRAIL*8);{const ix=[];for(let i=0;i<TRAIL-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}trG.setIndex(ix)}trG.setAttribute('position',new THREE.BufferAttribute(trP,3));trG.setAttribute('color',new THREE.BufferAttribute(trC,4));const trM=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false}));trM.frustumCulled=false;trM.renderOrder=4;scene.add(trM);

/* ---------- the student, standing behind the tables: waving at the start of a room, cheering at the end ---------- */
const TALL=13.4,HEEL=.068;let me=null;
async function student(l){const st=await makeStudent();await st.set(l||LOOK,breath);st.root.scale.setScalar(TALL);scene.add(st.root);me={st,P:K.newPose(),wave:0,cheer:0,oh:0,look:0,up:0,mood:'',moodT:0}}
const lerp3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function drawStudent(G,dt,t){const p=me,c=G.c,L=G.L,end=c.x>L.wall*.5,x=end?L.wall-5.2:title?-3.4:-3.3,go=(k,v,r)=>p[k]+=(v-p[k])*(1-Math.exp(-dt*r));p.moodT=Math.max(0,p.moodT-dt);const m=p.moodT>0?p.mood:'';
  go('wave',m==='wave'||title?1:0,7);go('cheer',m==='cheer'?1:0,8);go('oh',m==='oh'?1:0,8);const dx=clamp((c.x-x)/9,-1,1),dy=clamp((c.y-2)/8,-.6,1);go('look',dx,6);go('up',dy,6);
  const hop=p.cheer*Math.abs(Math.sin(t*7))*.03,w=Math.sin(t*8)*.42,b=Math.sin(t*2)*.004,ch=ease(p.cheer),wv=ease(p.wave)*(1-ch),oh=ease(p.oh)*(1-ch);p.st.root.position.set(x,FLOOR+hop*TALL,-5.3);
  let aL={u:[.34,-.94,.05],f:[.12,-.95,.28]},aR={u:[-.34,-.94,.05],f:[-.12,-.95,.28]};
  // on the way up and down the arms swing out to the side
  const to=(a,u,f,k)=>{const o=Math.sin(k*PI)*Math.sign(a.u[0]+u[0]);return{u:lerp3(a.u,u,k).map((v,i)=>v+[o*.8,0,.1*Math.abs(o)][i]),f:lerp3(a.f,f,k).map((v,i)=>v+[o*.9,0,.4*Math.abs(o)][i])}};aR=to(aR,[-.85,.45,.2],[-.3+w*1.3,1,.15],wv);aL=to(aL,[.62,.2,.55],[-.35,.9,.1],oh);aR=to(aR,[-.62,.2,.55],[.35,.9,.1],oh);aL=to(aL,[.6,.85,.1],[.2-w*.6,1,.05],ch);aR=to(aR,[-.6,.85,.1],[-.2+w*.6,1,.05],ch);
  K.put(K.build(p.P,{hip:[0,b-.006,0],hips:[0,p.look*6,0],chest:[2-ch*5,p.look*14,0],head:[-p.up*14,p.look*36,oh*5],armL:aL,armR:aR,legL:{at:[.112,HEEL,.0],out:10},legR:{at:[-.112,HEEL,.0],out:10}}),p.st.bones)}
const feel=(m,l=1.6)=>{if(me){me.mood=m;me.moodT=l}};

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.sliceMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const WET=/apple|orange|kiwi|melon|carrot/,HARD=/pencil|crayon|marker|glue/,snip=n=>{const f=520*2**(Math.min(n,14)/12);tone(f,f*1.3,.09,.09,'triangle');hiss(5200,2600,.045,.16,2);hiss(3400,6000,.04,.1,2,.035)};
const SOUND={flip:()=>{hiss(420,1500,.2,.13,.8);tone(250,470,.13,.06,'triangle')},stick:()=>{tone(170,85,.1,.26);hiss(1100,300,.07,.16)},bonk:()=>{tone(230,420,.09,.16,'triangle');tone(420,190,.13,.12,'triangle',.07)},rubber:()=>{tone(180,520,.16,.18,'triangle');tone(520,260,.14,.1,'triangle',.12)},
  ruler:()=>{for(const f of[1870,2790,3910])tone(f,f*.985,.5,.09,'sine');hiss(4200,2600,.09,.26,2);tone(360,90,.5,.14,'triangle',.08)},fell:()=>{tone(620,110,.6,.18,'triangle')},power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),end:()=>tone(520,300,.2,.1,'triangle'),back:()=>tone(330,660,.3,.1,'triangle'),
  wall:()=>{tone(120,60,.16,.3);[523,659,784].forEach((f,i)=>tone(f,f,.22,.13,'triangle',.08+i*.08))},top:()=>{tone(120,60,.16,.3);[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.26,.14,'triangle',.08+i*.08))},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2))};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
const cutSound=(o,n)=>{const t=performance.now();if(t-(last.cut||0)<28)return;last.cut=t;snip(n);if(WET.test(o.k))hiss(900,350,.1,.2,.8);else if(HARD.test(o.k))tone(780,300,.04,.13,'square');else if(/roll|ream|lantern|star|sticky/.test(o.k))hiss(2600,1500,.1,.13,.7);else tone(260,150,.06,.14,'triangle')};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.sliceMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a light tune, played a little ahead of time; every room has its own key
let beatAt=0,beat=0;const KEYS=[0,3,5,-2],LEAD=[0,7,4,7,12,7,4,2, 0,4,7,9,7,4,2,-1],BASS=[0,5,-3,-5],hz=n=>220*2**(n/12);
function music(G){if(!AC||muted||paused||G.phase!=='run')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(116+G.L.h*22)/2;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,k=KEYS[G.level%4],i=beat%16,b=BASS[Math.floor(beat/16)%4];if(i%4===0||i===7||i===14)tone(hz(k+b-12),hz(k+b-12),len*1.4,.2,'triangle',d,tune);if(i%2)hiss(6200,5200,.03,.05,1,d,tune);if(i%8===0)tone(115,45,.12,.22,'sine',d,tune);if(i%8===4)hiss(1700,800,.08,.1,.8,d,tune);
    if(noise(beat%64+17)>.42)tone(hz(k+LEAD[(i+Math.floor(beat/32)*5)%16]+12),hz(k+LEAD[(i+Math.floor(beat/32)*5)%16]+12),len*1.1,.075,'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let shake=0,banner=0,best=0,beaten=false,known=false,soft=0,snap=0,wipeT=0,chainT=0,hint='',hintT=0;
const JUICE={apple:'#fff0c0',orange:'#ffab3d',kiwi:'#8fd04a',melon:'#ff5562',carrot:'#ff9b3a',milk:'#ffffff',glue:'#fbf6e0'},WHAT={giant:'Giant scissors',rubber:'Rubber grips',gold:'Double points'};
function happened(e,G){const c=G.c,sp=n=>Math.min(1,n/10);switch(e.k){
  case'flip':sound('flip',40);if(hint==='flip')hint='';break;
  case'cut':{const o=e.o;split(o,c,G.L);snap=1;cutSound(o,e.n);const col=JUICE[o.k];if(col)for(let i=0;i<(o.k==='melon'?14:7);i++)puff(o.x+J(o.w*.6),o.y+J(o.h*.6),.3+Math.random()*.5,col,.28+Math.random()*.2,.5,J(5),1+Math.random()*3,2,.85,.2);else for(let i=0;i<6;i++)scrap(o.x+J(o.w*.5),o.y+J(o.h*.5),.4,i%2?'#fffaf0':'#'+dyeOf(G.L,o).getHexString(),3,.17,.7);
    if(o.k==='melon'||o.k==='ream')shake=Math.max(shake,.22);chainT=.9;if(hint==='fall'&&G.cuts>2)hint='';if(e.n===10)feel('cheer',1.2);break}
  case'stick':sound('stick',90);for(let i=0;i<5;i++)puff(c.x+Math.cos(c.a)*1.3+J(.5),e.b.y+.1,.2+J(.6),'#ffffff',.4,.4,J(2.5),.7,1,.5);break;
  case'bonk':sound('bonk',90);for(let i=0;i<4;i++)puff(c.x-Math.cos(c.a),c.y-Math.sin(c.a)*.9,.3,'#ffffff',.4,.35,J(3),J(2),1,.5);break;case'rubber':sound('rubber',120);break;
  case'power':say(WHAT[e.p],e.p==='rubber'?'Rulers can\'t hurt you':'');sound('power');for(let i=0;i<24;i++)scrap(e.o.x+J(1),e.o.y+J(1),.3,CONFETTI[i%5],5,.18,1.1);break;case'end':sound('end');break;
  case'lost':sound(e.why==='ruler'?'ruler':'fell');shake=e.why==='ruler'?.5:.2;feel('oh',1.4);say(e.why==='ruler'?'Metal ruler!':'Dropped!',e.free?'Free retry':e.left<0?'':e.left?`${e.left} spare${e.left>1?'s':''} left`:'Last pair');if(e.why==='ruler')for(let i=0;i<16;i++)scrap(c.x+Math.cos(c.a),c.y+Math.sin(c.a),.4,i%2?'#ffd23a':'#ffffff',6,.1,.5);break;
  case'back':sound('back');break;
  case'wall':{const w=G.L.view.find(v=>v.b===e.b);if(w)w.hit=1;sound(e.top?'top':'wall');shake=.3;feel('cheer',2.4);say('x'+e.m,(e.p?`+${e.p.toLocaleString('en-US')} points`:'No bonus')+(e.all?' · Clean cut +50':'')+(e.spare?' · A new spare pair':''));for(let i=0;i<(e.top?60:26);i++)scrap(G.L.wall+J(1.5),e.y+J(1.5),.8+J(1),CONFETTI[i%5],e.top?8:5,.22,1.5,-2);break}
  case'level':{buildLevel(G.L);camSnap=true;trail.length=0;soft=0;if(!title){wipeT=.35;feel('wave',2.2);if(G.level)say(G.L.room.n,`Room ${G.level+1}`)}break}
  case'hint':if(!known){hint=e.h;hintT=e.h==='flip'?99:5}break;
  case'over':sound('over');finish(G);break}}
const HINT={flip:()=>touchy()?'Tap to flip the scissors':'Press Space or click to flip the scissors',fall:()=>'Come down blades first to cut the tower',ruler:()=>`Metal rulers break scissors. ${touchy()?'Tap':'Press'} again in the air to fly over`};

/* ---------- the screen on top ---------- */
const PAIR='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 15 27 3c1 5-2 10-7 14zM15 15 5 3c-1 5 2 10 7 14z" fill="#eef2f8" stroke="#7f8ca3" stroke-width="1"/><circle cx="9.500" cy="24" r="4.500" fill="none" stroke="#ff5a3c" stroke-width="3.400"/><circle cx="22.500" cy="24" r="4.500" fill="none" stroke="#ff5a3c" stroke-width="3.400"/><path d="m12 20 6-6m2 6-6-6" stroke="#ff5a3c" stroke-width="3"/><circle cx="16" cy="16" r="1.600" fill="#ffd23a"/></svg>';
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=b&&b.length>8?1.9:1.2}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function hud(G,dt){set('points',G.points(),v=>$('points').textContent=v.toLocaleString('en-US'));set('room',G.level,v=>$('far').textContent='Room '+(v+1));set('spares',G.spares,v=>{$('spares').innerHTML=PAIR.repeat(CUT.spares);[...$('spares').children].forEach((s,i)=>s.classList.toggle('gone',i>=v));$('spares').setAttribute('aria-label',Math.max(0,v)+' spare scissors')});set('way',Math.round(clamp(G.c.x/G.L.wall)*100),v=>$('fill').style.width=v+'%');
  for(const k in G.power)set(k,Math.ceil(G.power[k]/POWERS[k]*50),v=>{$('p-'+k).hidden=!v;$('p-'+k).firstElementChild.style.width=v*2+'%'});set('gold2',G.power.gold>0,v=>$('points').classList.toggle('gold',v));
  if(hintT>0&&(hintT-=dt)<=0)hint='';set('hint',hint?HINT[hint]():'',v=>{$('hint').hidden=!v;$('hint').textContent=v;document.body.classList.toggle('hinted',!!v)});
  // how many cuts in one flight, next to the scissors
  chainT=G.chain>1?Math.min(chainT,.9):Math.min(chainT,.12);chainT=Math.max(0,chainT-dt);if(G.chain>1)set('chain',G.chain,v=>{$('chain').textContent=v+' cuts';$('chain').classList.toggle('hot',v>=10)});sh.set(G.c.x,G.c.y+1.9,0).project(camera);$('chain').style.transform=`translate(${Math.round((sh.x+1)/2*innerWidth)}px,${Math.round((1-sh.y)/2*innerHeight)}px) translate(-50%,-50%) scale(${(1+snap*.25).toFixed(2)})`;$('chain').style.opacity=clamp(chainT*5);
  wipeT=Math.max(0,wipeT-dt);$('wipe').style.opacity=G.mode==='bank'&&G.wait<.3?1-G.wait/.3:wipeT/.35;
  if(best&&!beaten&&G.points()>best){beaten=true;say('New best','');sound('best')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
const sh=V();
function finish(G){setTimeout(()=>{if(G===mine)$('banner').classList.remove('on')},240);known=true;const n=G.points(),info=`${G.cuts} cut${G.cuts===1?'':'s'}, best chain ${G.best}, reached room ${G.level+1}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;try{localStorage.sliceTaught='1';if(!HOST&&better)localStorage.sliceBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},250);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},1900)}

/* ---------- controls: one button ---------- */
const INPUT={press:false},MINE=['Space','ArrowUp','KeyW','ArrowRight','KeyD'];let paused=false,G=null,presses=0;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=MINE.includes(c);if(mine)e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden){e.preventDefault();$('again').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(mine)presses++});
addEventListener('blur',()=>{if(G&&G.phase==='run'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='run'&&!title)pause(true)});
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse'){if(e.button)return}else document.body.classList.add('touch');if(!paused&&!title)presses++});
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='run'||title))return;paused=on;$('paused').hidden=!on;presses=0;if(!on)focus()}
// a press counts once, also when two come within one picture
let input=()=>{INPUT.press=presses>0;if(presses)presses=Math.min(presses-1,1);return INPUT};

/* ---------- drawing one moment ---------- */
let title=true,camSnap=true,open=.2,shownA=0;const cam={x:0,y:0,w:12},look=V();
function drawSnips(G,dt,t){const c=G.c,s=c.big?1.5:1;soft*=Math.exp(-dt*26);const a=c.a+soft;shownA=a;snips.position.set(c.x,c.y,0);snips.rotation.set(0,0,a);const S=snips.scale.x+(s-snips.scale.x)*Math.min(1,dt*12);snips.scale.setScalar(S);snap=Math.max(0,snap-dt*6);
  // they open on the way and close on every cut; standing in a table they are shut
  const want=G.mode==='lost'?.5:c.stuck?.05:c.turn>0?.34:.26;open+=(want*(1-snap*.9)-open)*Math.min(1,dt*(snap>.3?40:14));bladeA.rotation.z=open;bladeB.rotation.z=-open;
  // still trembling a little after sticking
  if(c.stuck&&G.mode==='fly')snips.rotation.z+=Math.sin(t*46)*.05*Math.max(0,1-(t-stuckAt)*5);
  gripM.visible=G.power.rubber>0&&(G.power.rubber>1.5||Math.sin(t*20)>0);star.visible=G.power.gold>0;star.position.set(c.x,c.y+2.2*S,0);star.rotation.y=t*3;
  const X=Math.cos(a),Y=Math.sin(a);if(!c.stuck&&dt>0){trail.unshift([c.x+X*.35*S,c.y+Y*.35*S,c.x+X*1.3*S,c.y+Y*1.3*S]);if(trail.length>TRAIL)trail.pop()}else if(dt>0)trail.pop();
  for(let i=0;i<TRAIL;i++){const q=trail[Math.min(i,trail.length-1)]||[0,-99,0,-99],f=1-i/Math.max(1,trail.length-1);trP.set([q[0],q[1],-.06,q[2],q[3],-.06],i*6);trC.set([1,1,1,0,1,1,1,i<trail.length?f*.5:0],i*8)}trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true}
let stuckAt=-9;
function draw(G,dt,t){const c=G.c,L=G.L,k=L.room.k;if(built!==L)buildLevel(L);drawSnips(G,dt,t);drawStudent(G,dt,t);
  for(const m of stage.children)if(m.userData.r&&m.userData.r.move)m.position.y=rulerY(m.userData.r,G.t+(between?(left-1/60):0));
  for(const v of L.view){v.hit=Math.max(0,v.hit-dt*1.6);const q=Math.sin(v.hit*PI*3)*v.hit*.12;v.g.scale.set(1+q,1-q*.5,1+q);v.g.position.x=L.wall+1.7+v.hit*.18}
  // the camera looks ahead; on a tall screen it steps back so there is enough to see on both sides
  const asp=camera.aspect,H=Math.max(13.4,12.4/asp),d=(title?H*.74:H)/2/Math.tan(15*PI/180),end=L.wall+3.4-H*asp/2+1.2,fx=title?(asp<1?-.8:.6):Math.min(c.x+Math.min(3.2,H*asp*(asp<1?.26:.17)),Math.max(c.x-H*asp*.3,end)),fy=title?1.2:clamp(c.y*.42+1.5,.6,5)-(asp<1?1:0),q=camSnap?1:1-Math.exp(-dt*7);cam.x+=(fx-cam.x)*q;cam.y+=(fy-cam.y)*(camSnap?1:1-Math.exp(-dt*3.6));cam.w=H*asp/2+3;camSnap=false;shake=Math.max(0,shake-dt*1.8);const sk=CALM?0:shake*shake*1.1;
  look.set(cam.x+J(sk),cam.y+J(sk),0);camera.position.set(look.x-d*.12,look.y+d*.15,d);camera.lookAt(look);camera.fov=30;camera.updateProjectionMatrix();scene.fog.near=d+14;scene.fog.far=d+60;
  const w=Math.round(cam.x/10)*10;for(const m of[back,low,rail,ground])m.position.x=w;
  scenery(cam.x,k);drawThings(G,t,dt);
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vy-=12*dt;s.vx*=1-dt*1.2;s.vz*=1-dt*1.2;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.k;scrapM.put(s.x,s.y,s.z,s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}
  for(const a of all)a.done();
  let n=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.vy-=(p.grow<.5?14:0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],n*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],n*4);pS[n++]=p.s*(.6+k*p.grow)}puffG.setDrawRange(0,n);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  sun.target.position.set(Math.round(cam.x*2)/2,0,-2);sun.position.copy(sun.target.position).add(P3.set(-9,20,17));R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(15*PI/180)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false,between=false;
// the button is asked about only when a step is due, so no press gets lost on fast screens. The rules move in steps of 1/60 s and the screen may not, so the scissors are drawn between their last two places
const Q=['x','y','a'],from={},real={};
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){left=Math.min(left+dt,.1);let first=true;while(left>=1/60-1e-6){for(const q of Q)from[q]=G.c[q];const was=G.c,a0=was.a+soft;G.step(1/60,first?input():{press:false});first=false;left-=1/60;const c=G.c;
      if(c===was&&c.stuck&&Math.abs(c.a-from.a)>.02){soft=a0-c.a;soft-=Math.round(soft/TAU)*TAU;stuckAt=clock;from.a=c.a}
      for(const e of G.events.splice(0))happened(e,G)}music(G)}
  const c=G.c,k=clamp(left*60);between=!title&&!hold&&!paused&&from.x!==undefined&&Math.hypot(c.x-from.x,c.y-from.y)<1.5&&Math.abs(c.a-from.a)<1.5;
  if(between)for(const q of Q){real[q]=c[q];c[q]=mix(from[q],c[q],k)}
  draw(G,paused?0:dt,clock);if(!title)hud(G,paused?0:dt);if(between)Object.assign(c,real)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){scraps.length=puffs.length=halves.length=trail.length=0;camSnap=true;left=0;soft=0;snap=0;shake=0;chainT=0;hint='';stuckAt=-9;for(const q of Q)delete from[q];if(me)Object.assign(me,{wave:0,cheer:0,oh:0,moodT:0})}
function begin(){try{best=HOST?HOST.best||0:+localStorage.sliceBest||0;known=best>0||localStorage.sliceTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');wipe();G=newGame();beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];G.start();presses=0;paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';bar(.25);await student(HOST&&HOST.look);bar(.8);G=newGame();G.start();G.events.length=0;buildLevel(G.L);
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}gripM.visible=star.visible=true;const warm=[1,2,3,5,8,12].map(m=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1),label(m));q.position.y=-300;scene.add(q);return q});const q=new THREE.Mesh(cube,steelM);q.castShadow=q.receiveShadow=true;q.position.y=-300;scene.add(q);warm.push(q);await programs(R,scene,camera);R.render(scene,camera);warm.forEach(q=>scene.remove(q));bar(1);draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/slice: stop the clock and step it by hand
if(QS.has('test'))window.SLICE={get G(){return G},set G(g){wipe();G=g},THREE,begin,advance,INPUT,quality:l=>{settled=true;quality(l)},R,scene,camera,snips,newGame,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get angle(){return shownA},get tier(){return tier},pace,halves};
