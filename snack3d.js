/* The look, the sound and the controls of Midnight Snack Bar. Who comes, what gives a copycat away and what it pays is decided in snack-rules.js; this draws it.
   You stand inside the snack bar and look out through its window: x goes right, y up, and z out of the picture, so the dark schoolyard lies at negative z. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262039';
import {early,programs,breath,also,made,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262039';
import * as K from './rumble-pose.js?v=202612262039';
import {newGame,player,SKILL,SIGNS,ITEMS,POWERS,HEARTS,WALK,LINE,DARK,SHIFT} from './snack-rules.js?v=202612262039';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
try{HOST&&HOST.look}catch(e){}   // the site closes a game that has not asked for the student 1.5 seconds after its page loaded
await document.fonts.load('40px Anton').catch(()=>{});   // the signs are painted with it
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,near=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r));
const $=id=>document.getElementById(id),SIZE=1.65,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n,any=a=>a[Math.floor(Math.random()*a.length)];
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene(),SKY=new THREE.Color('#141d44');scene.background=SKY;scene.fog=new THREE.Fog(SKY,9,30);
const camera=new THREE.PerspectiveCamera(44,1.6,.1,70);
/* the moon stands behind the customers, so their shadows fall along the path toward the window. The lamp in the snack bar lights their faces */
const hemi=new THREE.HemisphereLight('#a9b8ee','#4a4258',1.25),sun=new THREE.DirectionalLight('#d5deff',2.3),lamp=new THREE.PointLight('#ffd9a0',9,9,1.6),front=new THREE.DirectionalLight('#ffe2b8',.75);
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-2.8,right:2.8,top:2.6,bottom:-2.6,near:1,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;lamp.position.set(0,2.25,.35);front.position.set(.6,2.6,5);scene.add(hemi,sun,sun.target,lamp,front);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(9)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n);
function slab(w,h,d,r=.06,b=.02){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const flatSlab=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-Math.PI/2);          // w wide, h high, d deep, lying down
const matte=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,...o}),solid=matte(),shiny=matte({roughness:.28,metalness:.15});
const mesh=(g,m=solid,into=scene,shadow=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;into.add(o);return o};

const LAMPS=[[-1.75,-4.3],[1.75,-6.8],[-1.75,-10.2]];
const signT=texture(canvas(1024,215,(x,w,h)=>{x.fillStyle='#1b2240';x.beginPath();x.roundRect(0,0,w,h,36);x.fill();x.strokeStyle='#ffc62e';x.lineWidth=10;x.beginPath();x.roundRect(13,13,w-26,h-26,26);x.stroke();x.fillStyle='#ffe9b8';x.textAlign='center';x.font='118px '+FONT;x.fillText('MIDNIGHT SNACK BAR',w/2,150,w-90)}));
const boardT=texture(canvas(680,248,(x,w,h)=>{x.fillStyle='#8a5a32';x.fillRect(0,0,w,h);x.fillStyle='#26332f';x.fillRect(14,14,w-28,h-28);x.fillStyle='#f4f1ea';x.textAlign='center';x.font='64px '+FONT;x.fillText('NO INK, PLEASE',w/2,104);x.fillStyle='#ffc62e';x.font='46px '+FONT;x.fillText('Students only',w/2,184)}));
const closedT=texture(canvas(640,240,(x,w,h)=>{x.fillStyle='#d92f3a';x.beginPath();x.roundRect(0,0,w,h,34);x.fill();x.fillStyle='#fff';x.textAlign='center';x.font='150px '+FONT;x.fillText('CLOSED',w/2,176)}));

/* ---------- places ---------- */
const TOP=.94,HERE=-.62,FAR=-9.4;   // height of the counter, where a customer stands, and where they come from
let wide=true,lay=null;
const WIDE={W:2.0,me:[-1.05,1.08],mirror:[.8,1.95],at:{popcorn:[-.64,.44],cookie:[-.25,.46],juice:[.1,.46],hotdog:[.52,.44],cocoa:[.99,.42],pretzel:[1.4,.44]},size:.96,tray:[0,-.09]},
  TALL={W:1.02,me:[-.64,1.56],mirror:[.56,1.73],at:{popcorn:[-.3,.22],cookie:[.1,.22],juice:[.48,.22],hotdog:[-.12,1.04],cocoa:[.27,1.04],pretzel:[.6,1.04]},size:.86,tray:[0,-.09]};

/* ---------- the schoolyard at night ---------- */
const yard=new THREE.Group(),glowM=new THREE.MeshBasicMaterial({vertexColors:true}),bulbs=[];scene.add(yard);
const glowT=texture(canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,226,160,.95)');g.addColorStop(.35,'rgba(255,196,110,.32)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}));
let school;const glows=[],glow=(x,y,z,s,flat,o=.8)=>{const m=new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:o,fog:false}),g=new THREE.Mesh(new THREE.PlaneGeometry(s,s),m);if(flat)g.rotation.x=-PI/2;g.position.set(x,y,z);m.userData.o=o;yard.add(g);glows.push(m);return g};
let grass,path;
{const g=new THREE.MeshStandardMaterial({map:(()=>{const t=texture(canvas(256,256,(x,w)=>{x.fillStyle='#3f7355';x.fillRect(0,0,w,w);for(let i=0;i<1500;i++){x.strokeStyle=['#4c8664','#356349','#589670'][i%3];x.lineWidth=1.4;const a=rnd()*w,b=rnd()*w;x.beginPath();x.moveTo(a,b);x.lineTo(a+rr(-3,3),b-rr(4,9));x.stroke()}}));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,12);return t})(),roughness:1});
 grass=new THREE.Mesh(new THREE.PlaneGeometry(44,34).rotateX(-PI/2),g);grass.position.set(0,-.01,-14);grass.receiveShadow=true;yard.add(grass);
 const t=texture(canvas(256,512,(x,w,h)=>{x.fillStyle='#8f8aa6';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){x.fillStyle=['#cfc9dc','#c4bed4','#d8d2e2','#bdb7cf'][Math.floor(rnd()*4)];x.beginPath();x.roundRect(i*85+(j%2)*42+3,j*64+3,79,58,9);x.fill()}}));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.35,5.4);t.anisotropy=8;
 path=new THREE.Mesh(new THREE.PlaneGeometry(2.7,19).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.95}));path.position.set(0,0,-9.4);path.receiveShadow=true;yard.add(path);
 // the school
 const s=texture(canvas(2048,640,(x,w,h)=>{x.fillStyle='#2c3767';x.fillRect(0,70,w,h);x.fillStyle='#38457c';x.fillRect(0,70,w,26);x.fillStyle='#232c55';x.beginPath();x.moveTo(w/2-250,70);x.lineTo(w/2,0);x.lineTo(w/2+250,70);x.fill();
   for(let r=0;r<2;r++)for(let i=0;i<12;i++){const X=62+i*166,Y=140+r*220,on=(i*7+r*5)%9<2;if(r&&(i===5||i===6))continue;x.fillStyle='#18204a';x.fillRect(X-7,Y-7,112,144);x.fillStyle=on?'#ffd68a':'#1f2a5a';x.fillRect(X,Y,98,130);x.fillStyle='#18204a';x.fillRect(X+45,Y,8,130);x.fillRect(X,Y+60,98,8)}
   x.fillStyle='#18204a';x.fillRect(w/2-112,h-262,224,262);x.fillStyle='#ffd68a';x.fillRect(w/2-98,h-244,92,244);x.fillRect(w/2+6,h-244,92,244);x.fillStyle='#d9a24f';x.fillRect(w/2-98,h-120,196,8);
   x.fillStyle='#dfe6ff';x.beginPath();x.arc(w/2,48,27,0,TAU);x.fill();x.strokeStyle='#18204a';x.lineWidth=5;x.beginPath();x.moveTo(w/2,48);x.lineTo(w/2,28);x.moveTo(w/2,48);x.lineTo(w/2+4,34);x.stroke()}));
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(26,8.1),new THREE.MeshBasicMaterial({map:s,transparent:true,fog:false}));sc.position.set(0,3.9,-21);yard.add(sc);school=sc.material;
 // trees, bushes, lamp posts and a bench
 const P=[],wood='#5a4038';for(const[x,z,h,r]of[[-4.3,-6.2,2.3,1.25],[4.6,-7.4,2.5,1.35],[-6.2,-11,2.8,1.6],[6.8,-12,2.9,1.7],[-3.7,-13.5,2.2,1.2],[3.9,-14.5,2.3,1.2]]){P.push(part(rod(.13,.2,h,9),wood,[x,h/2,z]));for(let i=0;i<6;i++){const a=i*2.4;P.push(part(ball,['#2f6350','#28574a','#386f59'][i%3],[x+Math.cos(a)*r*.5,h+r*.35+Math.sin(a*1.7)*r*.38,z+Math.sin(a)*r*.45],[0,a,0],[r*.62,r*.56,r*.62]))}}
 for(const[x,z]of[[-2.3,-3.0],[2.5,-3.4],[-2.6,-7.7],[2.4,-9.4]])for(let i=0;i<4;i++)P.push(part(ball,['#2f6350','#386f59'][i%2],[x+(i-1.5)*.28,.2+(i%2)*.09,z+(i%3)*.12],[0,i,0],[.3,.28,.28]));
 for(const[x,z]of LAMPS)P.push(part(rod(.045,.07,2.5,10),'#39446f',[x,1.25,z]),part(rod(.13,.16,.12,12),'#39446f',[x,.06,z]),part(rod(.17,.06,.1,12),'#39446f',[x,2.5,z]),part(rod(.03,.19,.12,12),'#39446f',[x,2.93,z]));
 P.push(part(flatSlab(1.3,.06,.4,.05,.015),'#9a6a45',[-1.95,.42,-5.6],[0,PI/2,0]),part(slab(1.3,.3,.05,.05,.015),'#9a6a45',[-2.15,.72,-5.6],[0,PI/2,0]),[-.5,.5].map(e=>part(cube,'#39446f',[-1.98,.2,-5.6+e],[0,0,0],[.36,.4,.06])));
 mesh(join(P),solid,yard,false);
 mesh(join(LAMPS.map(([x,z])=>part(ball,'#ffe9b8',[x,2.7,z],[0,0,0],[.15,.17,.15]))),bulbs[0]=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),yard,false);
 for(const[x,z]of LAMPS){glow(x,2.7,z,2.3);glow(x*.8,.02,z,4.2,true,.42)}
 // the moon and some stars
 const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,4.4),new THREE.MeshBasicMaterial({map:texture(canvas(256,256,x=>{const g=x.createRadialGradient(128,128,70,128,128,127);g.addColorStop(0,'rgba(226,234,255,.5)');g.addColorStop(1,'rgba(226,234,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='#f3f1e2';x.beginPath();x.arc(128,128,74,0,TAU);x.fill();x.fillStyle='#dcdaca';for(const[a,b,r]of[[104,100,15],[150,118,10],[122,152,19],[164,156,8],[92,140,7]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}})),transparent:true,fog:false,depthWrite:false}));m.position.set(6.6,9.2,-38);yard.add(m);
 const st=[];for(let i=0;i<150;i++)st.push(rr(-26,26),rr(7,24),-40);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(st,3));yard.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#c9d6ff',size:2,sizeAttenuation:false,fog:false})))}
// eyes in the dark, for when the light goes out
const eyes=[...Array(5)].map((_,i)=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#ffe14a',fog:false,transparent:true});for(const e of[-1,1]){const o=new THREE.Mesh(ball,m);o.scale.set(.055,.075,.02);o.position.x=e*.105;o.rotation.z=e*-.25;g.add(o)}g.visible=false;g.userData={m,x:[-1.5,1.35,-.5,.8,-1.1][i],h:[1.0,1.25,.65,.8,1.6][i],i};yard.add(g);return g});

/* ---------- the snack bar ---------- */
const bar=new THREE.Group(),stage=new THREE.Group();scene.add(bar);bar.add(stage);let mirror,ringM,shutter,board,sign,posts=[],backWall;
{const wood=canvas(256,256,(x,w)=>{x.fillStyle='#1f8a86';x.fillRect(0,0,w,w);for(let i=0;i<4;i++){x.fillStyle=i%2?'#23968f':'#1d827f';x.fillRect(i*64,0,62,w);x.fillStyle='#125c5c';x.fillRect(i*64+61,0,3,w)}}),wt=texture(wood);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
 const paint=new THREE.MeshStandardMaterial({map:wt,roughness:.8}),wall=(w,h,d,x,y,z,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),paint);const u=m.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(w,d)*1.2,u.getY(i)*h);m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;stage.add(m);return m};
 // these change with the shape of the screen
 stage.userData.build=W=>{while(stage.children.length)stage.remove(stage.children[0]);const deep=wide?1.12:1.66,mid=(deep-.34)/2;
  wall(W*2+.6,.9,.1,0,.45,-.32).layers.enable(1);for(const e of[-1,1])wall(1.1,2.5,.12,e*(W+.62),1.25+.6,-.32);wall(W*2+3,3.2,.12,0,2.5+1.6,-.32);for(const e of[-1,1])wall(.1,5.6,4,e*(W+1.1),2.8,1.7);
  const P=[part(flatSlab(W*2+.35,.07,deep,.05,.02),'#e9d3ac',[0,TOP-.035,mid]),part(cube,'#c79a62',[0,TOP-.075,deep-.42],[0,0,0],[W*2+.3,.05,.03]),part(cube,'#9c6b41',[0,.44,mid-.05],[0,0,0],[W*2+.2,.88,deep-.12])];
  for(const e of[-1,1])P.push(part(slab(.14,1.62,.2,.03,.015),'#ffc62e',[e*(W+.02),TOP+.78,-.3]));P.push(part(slab(W*2+.3,.15,.22,.03,.015),'#ffc62e',[0,2.52,-.3]));
  mesh(join(P),solid,stage);
  // back wall with shelves, seen from outside
  const bw=mesh(join([part(cube,'#d98a5a',[0,2.4,3.2],[0,0,0],[W*2+2.2,4.8,.1]),[1.45,2.0].flatMap((y,j)=>[part(cube,'#8a5a32',[0,y,3.0],[0,0,0],[W*1.8,.06,.34]),...Array.from({length:Math.round(W*4)},(_,i)=>part(i%3?rod(.09,.09,.24,14):slab(.2,.26,.14,.03,.01),['#ff5a4d','#ffc62e','#2aa39c','#f4f1ea','#8b5bd0'][(i*3+j)%5],[(i-W*2+.5)*.43,y+.16,3.0]))])]),solid,stage,false);bw.userData.back=true;
  // striped awning with bulbs
  const A=[],n=Math.round(W*6)*2+1;for(let i=0;i<n;i++){const w=(W*2+.7)/n,x=-W-.35+w*(i+.5),c=i%2?'#f7f1e4':'#e0483c';A.push(part(cube,c,[x,2.86,-.8],[-.42,0,0],[w,.035,1.02]),part(rod(w/2,w/2,.035,16),c,[x,2.655,-1.265],[PI/2,0,0],[1,1,1]))}mesh(join(A),solid,stage,false);
  const B=[],k=Math.round(W*4);for(let i=0;i<=k;i++){const u=i/k,x=-W+u*W*2,y=2.4-Math.abs(Math.sin(u*PI*3))*.07;B.push(part(ball,i%2?'#ffe2a0':'#ff9d7a',[x,y,-.4],[0,0,0],[.032,.042,.032]))}mesh(join(B),glowM,stage,false);
  // name above the window, outside, and a menu board inside
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(W*1.75,W*1.75*.21),new THREE.MeshBasicMaterial({map:signT,transparent:true}));nm.position.set(0,3.42,-.4);nm.rotation.y=PI;stage.add(nm);board=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.62),new THREE.MeshStandardMaterial({map:boardT,roughness:.9}));board.position.set(0,3.02,-.25);board.visible=wide;stage.add(board);
  shutter=new THREE.Group();const S=[],rows=9;for(let i=0;i<rows;i++)S.push(part(slab(W*2-.12,.165,.045,.02,.012),i%2?'#aab4c6':'#bcc6d6',[0,.085+i*.17,0]));S.push(part(cube,'#5d6883',[0,.012,0],[0,0,0],[W*2-.12,.05,.075]),part(slab(.4,.07,.06,.03,.012),'#d92f3a',[0,.09,.045]));mesh(join(S),shiny,shutter);const no=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.43),new THREE.MeshBasicMaterial({transparent:true,map:closedT,transparent:true}));no.position.set(0,.86,.032);shutter.add(no);stage.add(shutter)};
}

/* ---------- snacks ---------- */
const crispy=(a,b)=>[...Array(4)].map((_,i)=>part(ball,i%2?a:b,[Math.cos(i*1.7)*.013,Math.sin(i*2.3)*.011,Math.sin(i*1.7)*.013],[0,0,0],[.017,.015,.017]));
function striped(top,low,h,n,a,b){const g=new THREE.CylinderGeometry(top,low,h,n*2,1,true).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2)),z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2));col.set(Math.floor((Math.atan2(z,x)/TAU+1)*n*1.0001)%2?a:b);for(let k=0;k<3;k++)col.toArray(c,(i+k)*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');return g}
const popG=join([striped(.082,.06,.15,8,'#e0483c','#fff8ec').translate(0,.075,0),part(rod(.06,.06,.006,16),'#fff8ec',[0,.004,0]),part(rod(.077,.077,.01,16),'#f6d98c',[0,.14,0]),[...Array(17)].map((_,i)=>{const a=i*2.4,r=.066*Math.sqrt((i%9+.4)/9),y=.153+(i>8?.022:0)-r*.12;return crispy('#fff3c4','#ffe39a').map(g=>g.translate(Math.cos(a)*r,y,Math.sin(a)*r))})]);
const cookieG=join([part(rod(.085,.092,.026,22),'#cf8d45',[0,.014,0]),[[.03,.03],[-.04,.02],[.0,-.04],[.055,-.02],[-.03,-.045],[-.005,.058]].map(([x,z])=>part(ball,'#4d2917',[x,.028,z],[0,0,0],[.014,.009,.014]))]);
const juiceG=join([part(slab(.12,.19,.085,.01,.008),'#ff8a1f',[0,.095,0]),part(ball,'#ffd84a',[0,.1,.044],[0,0,0],[.042,.042,.006]),part(cube,'#4fae36',[.02,.15,.044],[0,0,.5],[.05,.02,.006]),part(rod(.007,.007,.1,8),'#ffffff',[.03,.23,0],[0,0,-.25])]);
const wienerG=part(new THREE.CapsuleGeometry(.026,.17,5,14).rotateZ(PI/2),'#ffffff',[0,.026,0]);
const zig=(()=>{const p=[];for(let i=0;i<=16;i++)p.push(V(-.075+i*.0094,.062,(i%2?1:-1)*.013));return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),48,.0065,6)})();
const dogG=join([[-1,1].map(e=>part(new THREE.CapsuleGeometry(.034,.13,5,14).rotateZ(PI/2),'#dda050',[0,.034,e*.03])),part(new THREE.CapsuleGeometry(.024,.17,5,14).rotateZ(PI/2),'#b8472c',[0,.055,0]),part(zig,'#ffd02e',[0,.015,0])]);
const cupG=join([part(rod(.055,.045,.13,22),'#f4f1ea',[0,.065,0]),part(rod(.057,.054,.04,22),'#e0483c',[0,.07,0]),part(rod(.05,.05,.006,22),'#6d3c20',[0,.129,0]),[[.018,.008],[-.018,.012],[0,-.02]].map(([x,z])=>part(slab(.026,.018,.026,.006,.004),'#ffffff',[x,.136,z],[0,x*30,0]))]);
const twist=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.05,.075,.02],[-.012,.012,.014],[.03,-.045,0],[.075,-.055,0],[.1,-.005,0],[.075,.065,0],[0,.085,0],[-.075,.065,0],[-.1,-.005,0],[-.075,-.055,0],[-.03,-.045,0],[.012,.012,-.012],[.05,.075,.02]].map(p=>V(...p))),70,.0165,8);
const pretzelG=join([part(twist,'#b3672a'),[[.1,0],[.07,.065],[0,.085],[-.07,.065],[-.1,0],[-.075,-.055],[.075,-.055]].map(([x,y])=>part(cube,'#fff8ec',[x,y,.0165],[.3,.2,x*9],[.009,.009,.006]))]);
const SNACK={popcorn:popG,cookie:cookieG,juice:juiceG,hotdog:dogG,cocoa:cupG,pretzel:pretzelG.clone().rotateX(-PI/2+.0).translate(0,.018,0)};
const trayG=join([part(flatSlab(.62,.03,.32,.06,.012),'#e0483c',[0,.016,0]),part(flatSlab(.56,.012,.26,.05,.004),'#ff8a72',[0,.03,0])]);
const turnG=(g,x,y,z,ry=0,s=1)=>g.clone().scale(s,s,s).rotateY(ry).translate(x,y,z);
/* what stands on the counter */
const STAND={popcorn:join([turnG(popG,-.085,0,.0,.3,1.12),turnG(popG,.09,0,.02,1,1.12),turnG(popG,.0,0,-.12,2,1.12)]),
  cookie:join([part(rod(.15,.11,.025,26),'#f4f1ea',[0,.014,0]),part(rod(.05,.07,.02,18),'#d7dbe6',[0,.004,0]),[[-.055,0,.03],[.06,0,.02],[0,0,-.06],[-.01,.028,.02],[.04,.028,-.035],[-.045,.028,-.04],[0,.056,0]].map(([x,y,z],i)=>turnG(cookieG,x,.026+y,z,i*1.3,.86))]),
  juice:join([turnG(juiceG,-.075,0,.03,.25,1.02),turnG(juiceG,.08,0,.02,-.2,1.02),turnG(juiceG,.0,0,-.1,.05,1.02)]),
  hotdog:join([part(slab(.5,.1,.32,.03,.012),'#aeb8c8',[0,.05,0]),part(slab(.5,.05,.015,.012,.004),'#e0483c',[0,.06,.165]),[-.1,-.035,.03,.095].map(z=>part(rod(.02,.02,.46,12).rotateZ(PI/2),'#7d8799',[0,.108,z])),[-1,1].map(e=>part(slab(.03,.2,.3,.03,.01),'#8d97a9',[e*.245,.12,0])),part(ball,'#ff8a2a',[.19,.06,.175],[0,0,0],[.014,.014,.008])]),
  cocoa:join([part(slab(.3,.42,.2,.04,.015),'#7b2f4a',[0,.22,-.08]),part(slab(.32,.05,.34,.04,.012).rotateX(0),'#4a2036',[0,.025,.0]),part(slab(.3,.1,.16,.04,.015),'#93395a',[0,.375,.06]),part(rod(.016,.012,.05,10),'#dfe5f0',[0,.31,.08]),part(slab(.2,.075,.01,.015,.003),'#ffe9b8',[0,.378,.143]),part(cube,'#c9d1df',[0,.054,.06],[0,0,0],[.2,.008,.15])]),
  pretzel:join([part(rod(.12,.13,.02,26),'#8a5a32',[0,.01,0]),part(rod(.012,.012,.36,10),'#8a5a32',[0,.19,0]),part(ball,'#ffc62e',[0,.38,0],[0,0,0],[.022,.022,.022]),part(cube,'#8a5a32',[0,.33,0],[0,0,0],[.32,.018,.018]),turnG(pretzelG,-.095,.235,.018,.12,.86),turnG(pretzelG,.095,.235,.018,-.12,.86),turnG(pretzelG,0,.1,.035,0,.9)])};
const labelPic=(k,n)=>canvas(320,76,(x,W,H)=>{const touch=document.body.classList.contains('touch');x.fillStyle='#fffaf0';x.beginPath();x.roundRect(2,2,W-4,H-4,18);x.fill();x.fillStyle='#1b2240';let z=48,s=ITEMS[k].n;const room=touch?W-26:W-92;do x.font=(z--)+'px '+FONT;while(x.measureText(s).width>room);x.textAlign='center';x.fillText(s,touch?W/2:W/2+31,H/2+z*.37);if(!touch){x.fillStyle='#1b2240';x.beginPath();x.roundRect(12,13,50,50,12);x.fill();x.fillStyle='#fff';x.font='38px '+FONT;x.fillText(n,37,52)}});
const spots={},dogs=[],flying=[];
function snackBar(){Object.keys(STAND).forEach((k,i)=>{const g=new THREE.Group();mesh(STAND[k],k==='hotdog'||k==='cocoa'?shiny:solid,g);const t=new THREE.Mesh(new THREE.PlaneGeometry(.34,.081),new THREE.MeshBasicMaterial({map:texture(labelPic(k,i+1)),transparent:true,toneMapped:false}));t.position.set(0,.036,k==='hotdog'?.225:.215);t.rotation.x=-.72;g.add(t);const halo=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffe27a'}));halo.position.y=.004;halo.visible=false;g.add(halo);bar.add(g);spots[k]={k,g,halo,lift:0};
    if(k==='hotdog')for(let j=0;j<3;j++){const m=mesh(wienerG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4}),g);m.position.set(0,.122,-.068+j*.065);dogs.push(m)}
    if(k==='cocoa'){const m=mesh(cupG,solid,g);m.position.set(0,.058,.08);m.visible=false;spots[k].cup=m}})}
const tray=new THREE.Group(),onTray=[0,1,2,3].map(()=>{const m=mesh(popG,solid,tray);m.visible=false;return m});mesh(trayG,shiny,tray);bar.add(tray);
const bellG=join([part(rod(.075,.08,.015,22),'#8a5a32',[0,.008,0]),part(new THREE.SphereGeometry(.062,20,10,0,TAU,0,PI/2),'#ffc62e',[0,.018,0]),part(rod(.008,.008,.02,8),'#e9edf8',[0,.088,0])]),bellM=mesh(bellG,shiny,bar);bellM.visible=false;
// the round mirror in the corner of the window shows customers from behind
const mirrorT=new THREE.WebGLRenderTarget(320,320,{samples:4}),mirrorC=new THREE.PerspectiveCamera(33,1,.1,30);mirrorC.layers.set(1);mirrorC.position.set(.7,1.75,-3.3);mirrorC.lookAt(.02,.84,-.5);
{const g=new THREE.CircleGeometry(.3,40),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));mirror=new THREE.Group();mirror.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:mirrorT.texture,fog:false})));mirror.children[0].material.color.setRGB(1.75,1.75,1.85);{const back=new THREE.Mesh(new THREE.CircleGeometry(.3,40).rotateY(PI),new THREE.MeshStandardMaterial({color:'#8a5a32',roughness:.8}));back.position.z=-.012;mirror.add(back)}ringM=new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.35,emissive:'#ffc62e',emissiveIntensity:.12});const r=new THREE.Mesh(new THREE.TorusGeometry(.31,.024,10,48),ringM);mirror.add(r);const b=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.34),ringM);b.position.set(0,.47,-.03);mirror.add(b);bar.add(mirror)}
for(const l of[hemi,sun,lamp,front])l.layers.enable(1);grass.layers.enable(1);path.layers.enable(1);

/* ---------- the ink cat: what a copycat really looks like ---------- */
const INK='#3b2a6b',inkCat=(()=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3}),tail=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.1,-.2),V(0,.16,-.36),V(.02,.36,-.4),V(.07,.48,-.34)]),20,.04,8);
  mesh(join([part(ball,INK,[0,.22,-.02],[0,0,0],[.24,.23,.24]),part(ball,INK,[0,.47,.05],[0,0,0],[.225,.19,.2]),[-1,1].flatMap(e=>[part(new THREE.ConeGeometry(.085,.17,14),INK,[e*.135,.67,.04],[0,0,e*-.28]),part(new THREE.ConeGeometry(.045,.1,12),'#8b6ad6',[e*.132,.655,.085],[-.12,0,e*-.28]),part(ball,INK,[e*.13,.05,.1],[0,0,0],[.08,.055,.1])]),part(tail,INK),part(ball,INK,[.07,.49,-.34],[0,0,0],[.045,.045,.045])]),m,g);
  g.userData.eyes=mesh(join([-1,1].flatMap(e=>[part(ball,'#ffe14a',[e*.088,.49,.225],[0,e*.35,0],[.052,.062,.03]),part(ball,'#1a1236',[e*.084,.49,.249],[0,e*.35,0],[.016,.044,.014])])),new THREE.MeshBasicMaterial({vertexColors:true}),g,false);mesh(join([part(new THREE.TorusGeometry(.03,.009,6,14,PI).rotateZ(PI),'#c8b4ff',[-.028,.415,.243]),part(new THREE.TorusGeometry(.03,.009,6,14,PI).rotateZ(PI),'#c8b4ff',[.028,.415,.243])]),m,g,false);g.visible=false;scene.add(g);return g})();

/* ---------- bits that fly: soft puffs and crumbs ---------- */
const PUFFS=150,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,v=.4,up=.3,a=.6)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx:J(v*2),vy:up+J(v),vz:J(v*2),c:new THREE.Color(c),s:size,l,t:l,a})};
const crumbM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.4,.5),new THREE.MeshLambertMaterial(),120),crumbs=[];crumbM.frustumCulled=false;crumbM.count=0;scene.add(crumbM);for(let i=0;i<120;i++)crumbM.setColorAt(i,col.set('#fff'));
const crumb=(x,y,z,c,v=1,s=.03,floor=.02,up=1)=>{if(crumbs.length<120)crumbs.push({x,y,z,vx:J(v*2),vy:up*(.4+Math.random())*v,vz:J(v*2),c:new THREE.Color(c),s:s*(.7+Math.random()*.6),l:.9,r:Math.random()*6,floor})};
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler();
function bits(dt){let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.9)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  let n=0;for(let i=crumbs.length;i--;){const s=crumbs[i];s.l-=dt;if(s.l<=0){crumbs.splice(i,1);continue}s.vy-=7*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<s.floor){s.y=s.floor;s.vx*=.5;s.vz*=.5;s.vy=0}s.r+=dt*7;const f=s.s*Math.min(1,s.l*4);crumbM.setMatrixAt(n,M4.compose(V(s.x,s.y,s.z),QT.setFromEuler(EU.set(s.r,s.r*1.3,0)),V(f,f,f)));crumbM.setColorAt(n++,s.c)}crumbM.count=n;crumbM.visible=n>0;crumbM.instanceMatrix.needsUpdate=true;crumbM.instanceColor.needsUpdate=true}

/* ---------- people ---------- */
const blobT=texture(canvas(64,64,x=>{const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(12,10,34,.62)');g.addColorStop(1,'rgba(12,10,34,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
async function person(look){const st=await makeStudent();if(look)await st.set(look,breath);st.root.scale.setScalar(SIZE);st.root.visible=false;scene.add(st.root);
  const hold=new THREE.Group();mesh(trayG,shiny,hold);const on=[0,1,2,3].map(()=>{const m=mesh(popG,solid,hold);m.visible=false;return m});hold.visible=false;hold.scale.setScalar(1/SIZE);hold.position.set(0,.49,.29);st.root.add(hold);
  const dark=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));dark.visible=false;scene.add(dark);
  return{st,hold,on,dark,P:K.newPose(),A:K.newPose(),L:K.newPose(),F:K.newPose(),ph:0,s:Math.random()*9,id:0,ready:false}}
/* The apron is the front of the student's own shirt, a little larger, cut out in the shape of an apron. So it fits every shirt and moves with it. */
const apronM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide});apronM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float arm;varying float sleeve;varying vec3 at;').replace('#include <begin_vertex>','at=position;sleeve=arm;\n#include <begin_vertex>').replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=.0009*gl_Position.w;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float sleeve;varying vec3 at;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat w=at.y>.6?.06:mix(.125,.06,smoothstep(.53,.6,at.y));bool bib=at.z>.0&&at.y<.645&&abs(at.x)<w;bool tie=at.y>.468&&at.y<.488&&abs(at.x)<.13;if(!bib&&!tie||sleeve>.5)discard;')
  .replace('#include <color_fragment>','#include <color_fragment>\nif(at.z>0.&&at.y>.545&&at.y<.56&&abs(at.x)<w)diffuseColor.rgb=vec3(.84,.13,.1);')};
function apron(p){const st=p.st;const shirts=[];st.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&/^top/.test(o.material.name))shirts.push(o)});for(const o of shirts){const g=o.geometry.clone(),a=g.attributes.position=g.attributes.position.clone(),n=g.attributes.normal,l=V(),q=V();for(let i=0;i<a.count;i++){l.fromBufferAttribute(a,i);q.fromBufferAttribute(n,i);l.addScaledVector(q,.006);a.setXYZ(i,l.x,l.y,l.z)}const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,arm=new Float32Array(a.count);for(let i=0;i<a.count;i++)for(let k=0;k<4;k++)if(/Arm|Hand/.test(o.skeleton.bones[si.getComponent(i,k)].name))arm[i]+=sw.getComponent(i,k);g.setAttribute('arm',new THREE.BufferAttribute(arm,1));const m=new THREE.SkinnedMesh(g,apronM);m.bind(o.skeleton,o.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;o.parent.add(m)}}
/* A zipper that lies on the back of whatever top is worn: the surface is read from the clothes themselves */
const zipM=matte({roughness:.35,metalness:.3});
function zipper(p){if(p.zip){p.zip.removeFromParent();p.zip.geometry.dispose();p.zip=null}const st=p.st,back=[];const v=V();st.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&/^top/.test(o.material.name)){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);if(Math.abs(v.x)<.03&&v.z<0&&v.y>.42&&v.y<.7)back.push([v.y,v.z])}}});
  const at=y=>{let z=-.07;for(const[b,c]of back)if(Math.abs(b-y)<.022)z=Math.min(z,c);return z};const N=20,Y=i=>.475+i*.0098,Z=[];for(let i=0;i<N;i++)Z.push(at(Y(i)));const S=Z.map((z,i)=>Math.min(z,(Z[Math.max(0,i-1)]+z+Z[Math.min(N-1,i+1)])/3));
  const P=[];for(let i=0;i<N;i++)P.push(part(cube,'#1b2240',[0,Y(i),S[i]-.001],[0,0,0],[.03,.0104,.008]),part(cube,i%2?'#ffe27a':'#ffc62e',[i%2?.0045:-.0045,Y(i),S[i]-.007],[0,0,0],[.013,.006,.007]));P.push(part(slab(.024,.05,.009,.008,.003),'#ffe27a',[0,Y(N-1)-.022,S[N-1]-.017]),part(slab(.04,.02,.014,.006,.003),'#ffc62e',[0,Y(N-1)+.008,S[N-1]-.01]));
  const g=join(P);const m=new THREE.Mesh(g,zipM),skin=st.skin,i=skin.skeleton.bones.indexOf(st.bones.Spine01);m.matrixAutoUpdate=false;m.matrix.copy(skin.skeleton.boneInverses[i]).multiply(skin.bindMatrix);m.frustumCulled=false;m.layers.enable(1);st.bones.Spine01.add(m);p.zip=m}
const FEET={legL:{at:[.1,.068,-.01],out:10},legR:{at:[-.1,.068,-.02],out:10}};
const wait=(P,t,s)=>K.build(P,{hip:[Math.sin(t*.8+s)*.008,-.014+Math.sin(t*2+s)*.002,0],hips:[2,0,0],chest:[4,Math.sin(t*.6+s)*4,0],head:[2,Math.sin(t*.7+s*2)*9,Math.sin(t*.5+s)*3],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.4,-.9,.1],f:[-.2,-.8,.5]},...FEET});
const impatient=(P,t)=>K.build(P,{hip:[0,-.015,0],hips:[2,0,0],chest:[2,Math.sin(t*3)*5,0],head:[6,Math.sin(t*3)*12,0],armL:{u:[.65,-.7,.1],f:[-.35,-.5,.45]},armR:{u:[-.65,-.7,.1],f:[.35,-.5,.45]},legL:{at:[.1,.068+Math.max(0,Math.sin(t*12))*.03,.02],pitch:-14*Math.max(0,Math.sin(t*12))},legR:{at:[-.1,.068,-.02],out:12}});
const talk=(P,t)=>K.build(P,{hip:[0,-.014,0],hips:[2,0,0],chest:[4,Math.sin(t*2.2)*3,0],head:[Math.sin(t*7)*3,Math.sin(t*1.6)*5,Math.sin(t*2.1)*3],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.42,-.6,.5],f:[-.12+Math.sin(t*4)*.12,.35+Math.sin(t*5)*.12,.85]},...FEET});
const carry=P=>K.build(P,{hips:[2,0,0],chest:[-4,0,0],head:[0,0,0],armL:{u:[.45,-.72,.5],f:[-.05,.02,1]},armR:{u:[-.45,-.72,.5],f:[.05,.02,1]},...FEET});
const hover=(P,t)=>K.build(P,{hip:[0,.01,0],hips:[4,0,Math.sin(t*1.7)*3],chest:[4,0,Math.sin(t*1.7+.5)*3],head:[0,Math.sin(t*.7)*9,0],armL:{u:[.62,-.75,.1],f:[.4,-.85,.25]},armR:{u:[-.62,-.75,.1],f:[-.4,-.85,.25]},legL:{at:[.08,.05+Math.sin(t*2)*.008,-.04],pitch:52},legR:{at:[-.08,.04+Math.sin(t*2+2)*.008,-.06],pitch:58}});
const pullDown=(P,k)=>{const h=mix(.95,-.35,ease(k));return K.build(P,{hip:[0,-.015-.03*k,0],hips:[4,0,0],chest:[mix(-6,16,k),0,0],head:[mix(-12,10,k),0,0],armL:{u:[.35,h,.6],f:[.02,h*.9+.15,.75]},armR:{u:[-.35,h,.6],f:[-.02,h*.9+.15,.75]},...FEET})};
const give=P=>K.build(P,{hip:[0,-.015,.01],hips:[4,0,0],chest:[12,0,0],head:[0,0,0],armL:{u:[.42,-.5,.75],f:[-.05,.1,1]},armR:{u:[-.42,-.5,.75],f:[.05,.1,1]},...FEET});
const startle=(P,t)=>K.build(P,{hip:[0,-.05,-.03],hips:[-6,0,0],chest:[-14,Math.sin(t*30)*2,0],head:[-6,0,0],armL:{u:[.75,-.1,.6],f:[-.1,.9,.45]},armR:{u:[-.75,-.1,.6],f:[.1,.9,.45]},...FEET});
/* A hand above the counter. The arm is bent to reach the place, so it never sinks in */
const LU=.1125,LF=.0999,sh=V(),el=V(),to=V(),pole=V();
function reachTo(c,name,at){c.st.bones[name].getWorldPosition(sh);to.copy(at).sub(sh).divideScalar(SIZE);c.st.root.getWorldQuaternion(RQ).invert();to.applyQuaternion(RQ);const n=Math.min(to.length(),(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+n*n)/(2*n),h=Math.sqrt(Math.max(0,LU*LU-x*x));
  pole.set(name[0]==='L'?1:-1,.12,-.45);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);return{u:el.toArray(),f:to.multiplyScalar(n).sub(el).toArray()}}
const RQ=new THREE.Quaternion();
let me=null;const cust=[];
function show(p,pose,x,z,turn,y=0){p.st.root.visible=true;p.st.root.position.set(x,y,z);p.st.root.rotation.y=turn;K.put(pose,p.st.bones)}

/* ---------- getting the next customer ready while you serve this one ---------- */
const greyOf=c=>{const h=new THREE.Color(c).getRGB({},THREE.SRGBColorSpace),v=Math.round((.3*h.r+.59*h.g+.11*h.b)*150+70).toString(16).padStart(2,'0');return'#'+v+v+v};
const greyed=l=>{const f=o=>o&&{m:o.m,c:Object.fromEntries(Object.entries(o.c||{}).map(([k,v])=>[k,greyOf(v)]))};return{...l,skin:'#a4a4a4',hairc:greyOf(l.hairc),eyec:'#6a6a6a',top:f(l.top),bottom:f(l.bottom),shoes:f(l.shoes),hat:f(l.hat)}};
const booth=new THREE.Scene(),boothC=new THREE.PerspectiveCamera(20,86/104,.1,10),photos=new Map();booth.background=new THREE.Color('#a9c6ea');{const a=new THREE.HemisphereLight('#ffffff','#c9b8a8',2.2),b=new THREE.DirectionalLight('#fff3df',1.7);b.position.set(1.2,2,3);booth.add(a,b)}
/* three.js works out the bones once per picture number, and the shadows use one up. A picture without shadows needs a new number, or bodies show an old pose (see freshBones in realm-light.js) */
const fresh=()=>{R.info.render.frame++};
function photo(p,c){const cv=canvas(172,208),o=p.st.root,was=o.visible;booth.add(o);o.visible=true;o.position.set(0,0,0);o.rotation.set(0,0,0);p.st.bones.Head.scale.setScalar(1);K.put(wait(p.P,0,0),p.st.bones);p.hold.visible=false;boothC.position.set(0,1.45,2.05);boothC.lookAt(0,1.38,0);
  const r=R.getPixelRatio();R.setPixelRatio(1);R.setSize(172,208,false);const sm=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;fresh();R.render(booth,boothC);cv.getContext('2d').drawImage(R.domElement,0,0);R.shadowMap.autoUpdate=sm;R.setPixelRatio(r);R.setSize(innerWidth,innerHeight,false);scene.add(o);o.visible=was;photos.set(c.id,cv);if(!title)R.render(scene,camera)}
function faceSign(p,s){const cv=p.st.face.sheet.material.map.image,x=cv.getContext('2d');if(s==='nomouth')x.clearRect(270,636,420,200);
  if(s==='buttons'){x.clearRect(30,302,892,300);for(const X of[250,702]){const Y=412,r=116;x.fillStyle='#1a1430';x.beginPath();x.arc(X,Y+7,r+5,0,TAU);x.fill();x.fillStyle='#c93a44';x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.strokeStyle='#8f2330';x.lineWidth=13;x.beginPath();x.arc(X,Y,r-23,0,TAU);x.stroke();x.strokeStyle='#ea6d72';x.lineWidth=7;x.beginPath();x.arc(X,Y,r-7,PI*1.05,PI*1.6);x.stroke();x.fillStyle='#3a0f1a';for(const[a,b]of[[-25,-25],[25,-25],[-25,25],[25,25]]){x.beginPath();x.arc(X+a,Y+b,12,0,TAU);x.fill()}x.strokeStyle='#fff3d0';x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(X-25,Y-25);x.lineTo(X+25,Y+25);x.moveTo(X+25,Y-25);x.lineTo(X-25,Y+25);x.stroke()}}
  p.st.face.sheet.material.map.needsUpdate=true}
const mineLook=()=>HOST&&HOST.look||LOOK;
let glass=false;
async function prepare(p,c){p.id=c.id;p.ready=false;p.sign=c.sign;p.st.root.visible=p.dark.visible=false;const my=c.sign==='you'?mineLook():c.look;
  try{await p.st.set(c.sign==='you'?my:c.pass.look,breath);if(p.id!==c.id)return;also(R,p.st.root,boothC,booth);await made(R);if(p.id!==c.id)return;photo(p,c);const real=c.sign==='grey'?greyed(my):my;await p.st.set(real,breath);if(p.id!==c.id)return;if(c.sign==='nomouth'||c.sign==='buttons')faceSign(p,c.sign);if(c.sign==='zipper')zipper(p);else if(p.zip){p.zip.removeFromParent();p.zip.geometry.dispose();p.zip=null}}
  catch(e){console.warn(e);if(p.id!==c.id)return;if(!photos.has(c.id))photos.set(c.id,canvas(172,208))}
  p.st.root.traverse(o=>{if(o.isMesh){o.castShadow=c.sign!=='noshadow'&&o.material!==apronM&&!o.material.transparent;if(c.sign==='nomirror')o.layers.disable(1);else o.layers.enable(1)}});if(c.sign==='nomirror')p.dark.layers.disable(1);else p.dark.layers.enable(1);
  also(R,p.st.root,mirrorC,scene,mirrorT);await programs(R,scene,camera,p.st.root);if(p.id!==c.id)return;p.ph=0;p.ready=true}
const bodyOf=c=>c&&cust.find(p=>p.id===c.id);
function keepReady(){for(const p of cust)if(p.id&&!(G.now&&G.now.id===p.id)&&!G.line.some(c=>c.id===p.id)){photos.delete(p.id);p.id=0;p.ready=false;p.st.root.visible=p.dark.visible=false}
  for(const c of G.line.slice(0,cust.length-1))if(!bodyOf(c)){const p=cust.find(p=>!p.id);if(!p)break;prepare(p,c);break}
  // nobody sets out before their body is ready
  if(!G.now&&G.line.length&&G.wait<.06){const p=bodyOf(G.line[0]);if(!p||!p.ready)G.wait=.06}}

/* ---------- sound ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.snackMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.42;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const run=(l,d,len,v,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
const SOUND={come:()=>{for(let i=0;i<7;i++)hiss(420+i*20,260,.07,.07+i*.018,1.6,.25+i*.52)},here:()=>run([880,659],.13,.5,.13,'sine'),odd:()=>run([880,622],.13,.5,.13,'sine'),put:()=>{tone(420,300,.07,.18,'triangle');hiss(900,500,.05,.12)},no:()=>run([196,185],.09,.12,.12,'square'),grill:()=>{hiss(5200,3000,.6,.16,.6);tone(180,120,.08,.12)},done:()=>run([1319,1568],.08,.25,.1,'sine'),burning:()=>hiss(4200,2200,.7,.16,.5),pour:()=>hiss(500,900,.3,.12,2),cup:()=>tone(700,980,.1,.13,'triangle'),ready:()=>run([784,1047],.07,.2,.12),
  shut:()=>{for(let i=0;i<5;i++)hiss(900-i*60,400,.04,.25,1,i*.028);tone(120,45,.28,.5,'sine',.15);hiss(400,120,.22,.4,.7,.15)},open:()=>{for(let i=0;i<8;i++)hiss(700+i*50,500,.04,.12,1,i*.05)},caught:()=>{run([523,659,784,1047],.07,.22,.15);tone(900,260,.3,.09,'sawtooth',.05)},served:()=>run([659,784,988],.08,.22,.14),wrong:()=>{run([330,262],.16,.3,.16,'sawtooth');for(let i=0;i<3;i++)tone(140,90,.08,.4,'sine',.5+i*.17)},left:()=>run([392,330,262],.15,.25,.14),
  boo:()=>{tone(90,40,.9,.55,'sawtooth');tone(1250,320,.7,.16,'sawtooth');hiss(1800,300,.8,.4,.5);tone(740,1480,.32,.13,'square',.04)},dark:()=>{tone(320,40,.9,.3,'sawtooth');hiss(2400,120,.5,.2,.6)},pull:()=>{hiss(1200,500,.07,.35,1.2);tone(190,110,.1,.3)},light:()=>{tone(60,120,.5,.25,'sawtooth');run([523,784],.1,.3,.13)},hurry:()=>run([587,587],.14,.12,.13,'square'),knock:()=>{for(let i=0;i<3;i++)tone(150,90,.07,.4,'sine',i*.16)},bell:()=>{tone(2093,2080,1.4,.2);tone(3136,3120,1,.08)},night:()=>{for(let i=0;i<3;i++){tone(196,194,1.6,.24,'sine',i*.7);tone(392,390,1.1,.08,'sine',i*.7)}},dawn:()=>run([392,494,587,784,988],.1,.4,.14),perk:()=>run([523,659,784,1047],.06,.2,.13),over:()=>run([392,330,262,196],.22,.4,.18),owl:()=>{tone(410,370,.22,.08);tone(400,350,.5,.09,'sine',.34)}};
const last={},sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.snackMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a music box in the night, played a little ahead of time. Crickets answer it, and it gets quicker when somebody has waited too long
let beatAt=0,beat=0,owlAt=9;const CH=[[0,3,7,12],[-4,0,3,8],[-2,2,5,10],[-5,2,7,11]],hz=n=>220*2**(n/12);
function music(){if(!AC||muted||paused||G.phase!=='open')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const c=G.now,len=60/(c&&c.hurry?126:92+Math.min(8,G.night)*3)/2;
  while(beatAt<AC.currentTime+.12){const i=beat%16,b=Math.floor(beat/16)%8,h=CH[[0,1,2,3,0,1,3,0][b]],d=beatAt-AC.currentTime;if(!G.dark){if(i%8===0)tone(hz(h[0]-12),hz(h[0]-12),len*4,.2,'triangle',d,tune);if(i%8===4)tone(hz(h[2]-12),hz(h[2]-12),len*3,.12,'triangle',d,tune);const r=Math.sin((beat%128)*12.9898)*43758.5453,u=r-Math.floor(r);if(i%2===0?u>.18:u>.72){const n=h[Math.floor(u*89)%4]+(i>8?24:12);tone(hz(n),hz(n),len*2.6,.085,'sine',d,tune);tone(hz(n)*3,hz(n)*3,len*.8,.018,'sine',d,tune)}}
    else tone(hz(-24+(i%2)),hz(-24+(i%2)),len*1.2,.2,'triangle',d,tune);if(i%6<2)for(let k=0;k<3;k++)tone(4300,4250,.025,.012,'sine',d+k*.045,tune);beat++;beatAt+=len}}

/* ---------- pictures of the snacks, taken from the models ---------- */
const PICS={};function pics(){R.setPixelRatio(1);R.setSize(120,120,false);R.setClearColor(0,0);for(const k in SNACK){const g=SNACK[k],s=new THREE.Scene(),o=new THREE.Mesh(g,solid);g.computeBoundingSphere();const b=g.boundingSphere,q=b.radius*.96,c=new THREE.OrthographicCamera(-q,q,q,-q,.01,10);s.add(o,new THREE.HemisphereLight('#ffffff','#c9a98a',2.4));const l=new THREE.DirectionalLight('#fff',2.2);l.position.set(-1,3,2);s.add(l);const t={pretzel:1.3,cookie:1,hotdog:.8}[k]||.4;c.position.copy(b.center).add(V(.25,Math.sin(t)*3,Math.cos(t)*3));c.lookAt(b.center);R.render(s,c);PICS[k]=R.domElement.toDataURL()}}
const ICON={heart:'<path d="M12 46 46 12a11 11 0 0 1 16 0l6 6a11 11 0 0 1 0 16L34 68a11 11 0 0 1-16 0l-6-6a11 11 0 0 1 0-16z" fill="#f0b98a"/><path d="m29 29 22 22" stroke="#d99a66" stroke-width="22"/><path d="M36 32h.1M44 40h.1M32 40h.1M40 48h.1" stroke="#a86a3c" stroke-width="5" stroke-linecap="round"/>',
  charm:'<path d="m12 48 26-32h30L42 48z" fill="#ff9dbb"/><path d="M12 48h30v18H12z" fill="#f47a9f"/><path d="M42 48 68 16v18L42 66z" fill="#d95f87"/><path d="m40 22 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>',
  bell:'<path d="M14 56a26 26 0 0 1 52 0z" fill="#ffc62e"/><path d="M8 58h64v9H8z" fill="#7a4a2a"/><path d="M36 22h8v9h-8z" fill="#7a8399"/><circle cx="40" cy="19" r="7" fill="#7a8399"/><path d="M24 50a17 17 0 0 1 11-13" fill="none" stroke="#fff3c9" stroke-width="5" stroke-linecap="round"/>',
  grill:'<path d="M8 40h64v26H8z" fill="#8d97a9"/><path d="M8 40h64v8H8z" fill="#5d6883"/><rect x="14" y="24" width="52" height="14" rx="7" fill="#b8472c"/><path d="M20 58h.1M32 58h.1" stroke="#ffc62e" stroke-width="7" stroke-linecap="round"/><path d="M26 18c-5-6 5-6 0-12M40 18c-5-6 5-6 0-12M54 18c-5-6 5-6 0-12" fill="none" stroke="#e0483c" stroke-width="4" stroke-linecap="round"/>',
  cocoa:'<path d="M18 22h40l-6 46H24z" fill="#e9edf8"/><path d="M20 36h36l-4 32H24z" fill="#7a4526"/><path d="M14 36h48" stroke="#178a43" stroke-width="5" stroke-dasharray="8 5"/><path d="M58 30h6a8 8 0 0 1 0 20h-8" fill="none" stroke="#aab4c6" stroke-width="6"/>',
  bench:'<path d="M10 24h60v10H10zM10 42h60v10H10z" fill="#b9793f"/><path d="M16 20h7v50h-7zM57 20h7v50h-7z" fill="#5d6883"/><path d="M27 42h26v-9a6 6 0 0 0-6-6H33a6 6 0 0 0-6 6z" fill="#ff7a8b"/>',
  tips:'<path d="M20 22h40v6l6 8v28a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V36l6-8z" fill="#cfe4f7"/><path d="M14 46h52v18a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#ffc62e"/><path d="M18 12h44v11H18z" fill="#e0483c"/><circle cx="30" cy="55" r="7" fill="#e39a12"/><circle cx="48" cy="59" r="7" fill="#e39a12"/>',
  notes:'<path d="M18 10h46v60H18z" fill="#fff" stroke="#26407f" stroke-width="5"/><path d="M28 26h26M28 38h26M28 50h16" stroke="#8fa2d8" stroke-width="5"/><path d="M12 22h12M12 40h12M12 58h12" stroke="#e0483c" stroke-width="5"/><circle cx="52" cy="54" r="11" fill="none" stroke="#e0483c" stroke-width="5"/>'},svg=k=>`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- the screen on top ---------- */
const HEART='<path d="M24 42C7 30 3 21 6 13c4-8 14-7 18 1 4-8 14-9 18-1 3 8-1 17-18 29z"/>',shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},pops=[];
let banner=0,best=0,hintId='',taught=false;
function say(a,b='',kind='',secs=0){const e=$('banner');e.innerHTML='<b></b><span></span>';e.firstChild.textContent=a;e.lastChild.textContent=b;e.className='on '+kind;banner=secs||(b?2.6:1.6)}
const pv=V(),onScreen=(x,y,z)=>{pv.set(x,y,z).project(camera);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
function pop(s,x,y,z,c='#fff'){const e=document.createElement('div');e.className='pop';e.textContent=s;e.style.color=c;$('pops').append(e);pops.push({e,x,y,z,t:0})}
const WHERE={look:'Notebook: how does it look?',walk:'Notebook: how did it walk here?',talk:'Notebook: what does it say?',pass:'Notebook: check the pass',mirror:'Notebook: check the mirror'};
const tags=[0,1,2].map(()=>{const e=document.createElement('div');e.className='tag';e.hidden=true;$('tags').append(e);return e});
function hint(){const c=G.now;if(G.dark||G.phase!=='open'||banner>0||taught&&G.night===1||G.night>3)return'';const touch=document.body.classList.contains('touch'),kb=s=>touch?'':` (${s})`;
  if(!c||c.state!=='here')return G.night===1&&c&&c.state==='walk'?'Someone is coming. Watch closely.':'';
  if(G.night===1&&G.served+G.caught+G.mistakes.length<2){const w=c.order.find(o=>!G.tray.some(t=>t.k===o));if(!w)return'Everything all right with '+c.name+'? Then serve'+kb('Space')+'. Something odd? Shut the window'+kb('X')+'.';if(w==='hotdog')return G.grill.some(g=>g&&g.t>=1)?'The hot dog is ready. Tap the grill.':G.grill.some(Boolean)?'The hot dog needs a moment.':'Tap the grill to cook a hot dog.';return'Tap the '+ITEMS[w].n.toLowerCase()+' on the counter.'}
  if(G.night===2&&c.order.includes('cocoa')&&!G.tray.some(t=>t.k==='cocoa')&&!G.cocoaDone)return'Cocoa: hold it down, and let go at the green line.';return''}
function hud(dt){set('hp',G.hp,v=>{$('hearts').innerHTML=Array.from({length:HEARTS},(_,i)=>`<svg viewBox="0 0 48 48" class="${i<v?'':'off'}">${HEART}</svg>`).join('');$('hearts').setAttribute('aria-label',v+' hearts left')});set('score',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('where',G.night,v=>$('where').textContent='Round '+v);{const s=Math.max(0,Math.ceil(SHIFT-G.t));set('time',s,()=>{$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('time').classList.toggle('low',s<=30);if(s===60&&G.phase==='open'&&banner<=0)say('One minute left','The sun is coming up')})}set('pows',Object.keys(G.perks).join(),()=>$('pows').innerHTML=Object.keys(G.perks).map(svg).join(''));
  const c=G.now&&G.now.state==='here'?G.now:null;
  set('talk',c?c.id+'/'+G.tray.map(t=>t.k).join()+(G.dark?'d':''):'',v=>{const e=$('talk');e.hidden=!v||!!G.dark;if(!v)return;if(e.dataset.id!==String(c.id)){e.dataset.id=c.id;e.innerHTML='<span></span><ul></ul><div id="wait"><i></i></div>'+(G.perks.notes?'<div id="check"></div>':'');e.firstChild.textContent=c.line;if(G.perks.notes)$('check').textContent=WHERE[c.check];e.querySelector('ul').innerHTML=c.order.map(k=>`<li data-k="${k}"><img src="${PICS[k]}" alt="${ITEMS[k].n}"></li>`).join('')}for(const l of e.querySelectorAll('li'))l.classList.toggle('on',G.tray.some(t=>t.k===l.dataset.k))});
  if(c){const k=clamp(c.patience/c.full);set('wait',c.id+'/'+Math.round(k*80),()=>{const w=$('wait');w.firstChild.style.width=k*100+'%';w.className=k<.3?'low':k<.6?'mid':''})}
  const at=G.now&&(G.now.state==='here')&&G.night>1&&!G.dark?G.now:null;set('pass',at?at.id:0,v=>{const e=$('pass');e.hidden=!v;if(!v)return;const p=at.pass;e.innerHTML='<header><small>Hall pass</small></header><div class="in"><span></span><dl><dt>Name</dt><dd class="n"></dd><dt>Grade</dt><dd></dd><dt>Going to</dt><dd></dd><dt>Good until</dt><dd></dd></dl></div>';e.firstChild.prepend(p.school);const im=photos.get(at.id);if(im)e.querySelector('span').append(im);const d=e.querySelectorAll('dd');d[0].textContent=p.name;d[1].textContent=p.grade;d[2].textContent=p.room;d[3].textContent=p.until});
  const can=!!c&&!G.dark,ok=can&&G.ready();set('acts',can+'/'+ok,()=>{$('shut').disabled=!can;$('serve').disabled=!ok;$('serve').classList.toggle('go',ok)});set('bell',G.bell&&!!G.perks.bell,v=>{$('bell').hidden=!v;bellM.visible=v});
  set('fuse',G.dark?G.dark.n+1:0,v=>{$('fuse').hidden=!v;[...$('fuse').querySelectorAll('u')].forEach((u,i)=>u.classList.toggle('on',i<v-1))});
  // hot dogs that are ready, and the cup while it fills
  const hd=spots.hotdog.g.position,s=lay.size;tags.forEach((e,i)=>{const g=G.grill[i],v=g&&g.t>=1&&!G.dark&&!title?g.t>2.6?'Burnt':'Ready':'';if(i){e.hidden=true;return}const any1=G.grill.some(g=>g&&g.t>=1),hot=any1&&G.grill.every(g=>!g||g.t<1||g.t>2.6);const w=any1&&!G.dark?hot?'Burnt':'Ready':'';set('tag',w,()=>{e.hidden=!w;e.textContent=w;e.classList.toggle('hot',hot)});if(w){const[x,y]=onScreen(hd.x,TOP+.2*s,hd.z-.1);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}});
  const cup=G.cup;set('cup',!!cup,v=>$('cup').hidden=!v);if(cup){const g=spots.cocoa.g.position,[x,y]=onScreen(g.x-.2*s,TOP+.24*s,g.z);$('cup').style.transform=`translate(${(x-26).toFixed(1)}px,${y.toFixed(1)}px) translate(0,-50%)`;$('cup').children[1].style.height=clamp(cup.f/1.12)*100+'%';const u=$('cup').children[0];u.style.bottom=LINE[0]/1.12*100+'%';u.style.height=(LINE[1]-LINE[0])/1.12*100+'%'}
  set('hint',hint(),v=>{$('hint').hidden=!v;$('hint').textContent=v});
  for(let i=pops.length;i--;){const q=pops[i];q.t+=dt;if(q.t>1.2){q.e.remove();pops.splice(i,1);continue}const[x,y]=onScreen(q.x,q.y+q.t*.3,q.z);q.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;q.e.style.opacity=clamp((1.2-q.t)*3)}
  if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
$('ink').innerHTML=(()=>{let p='';const c=INK;for(const[X,Y,q]of[[330,190,1.25],[720,330,1.05],[560,120,.8],[180,420,.75],[860,130,.7],[470,470,.85]]){p+=`<circle cx="${X}" cy="${Y}" r="${92*q}"/>`;for(let i=0;i<13;i++){const a=i/13*TAU+X,r=(96+(i*37)%62)*q,s=(12+(i*5)%15)*q,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;p+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(0)}"/><path d="M${X} ${Y}L${x.toFixed(0)} ${y.toFixed(0)}" stroke="${c}" stroke-width="${(s*1.5).toFixed(0)}" stroke-linecap="round"/>`}p+=`<path d="M${X-18*q} ${Y}h${36*q}v${170*q}a${18*q} ${18*q} 0 0 1-${36*q} 0z"/>`}return`<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice"><g fill="${c}">${p}</g></svg>`})();

/* ---------- what the rules say happened ---------- */
let shake=0,shutK=0,shutTo=0,shutFor=0,act={k:'',t:9},scared=0,dim=1,pour=0;
const doing=k=>{act={k,t:0}};
function happened(e){const c=e.c;switch(e.k){
  case'night':sound('night');say('Round '+e.n,e.tip,'',e.n===1?2.8:3.6);break;case'come':sound('come');break;case'here':sound('here');break;
  case'put':{const g=spots[e.i],n=G.tray.length-1;g.lift=1;flying.push({k:e.i,from:V().copy(g.g.position).add(V(0,.15,0)),n,t:0});doing('reach');act.at=g.g.position;sound('put');if(e.i==='cocoa')G.cocoaDone=true;if(e.q<1)pop(e.i==='hotdog'?'Burnt':'Spilled',g.g.position.x,TOP+.35,g.g.position.z,'#ffb3a8');break}
  case'ready':sound('ready');break;case'grill':spots.hotdog.lift=1;doing('reach');act.at=spots.hotdog.g.position;sound('grill');break;case'done':sound('done',200);break;case'burning':sound('burning');break;
  case'pour':sound('pour');break;case'cup':if(e.r==='good'){sound('cup');pop('Perfect',spots.cocoa.g.position.x,TOP+.5,spots.cocoa.g.position.z,'#b9f5c9')}else if(e.r==='more')pop('A bit more',spots.cocoa.g.position.x,TOP+.5,spots.cocoa.g.position.z);break;
  case'no':sound('no',200);if(e.i){const p=spots[e.i].g.position,on=G.tray.some(t=>t.k===e.i);if(e.why==='order')pop(on?'Already on the tray':'Not ordered',p.x,TOP+.4,p.z);else if(e.why==='full')pop('Grill is full',p.x,TOP+.4,p.z);else if(e.why==='wait')pop('Not ready yet',p.x,TOP+.4,p.z)}else if(e.why==='tray')pop('Not finished',0,TOP+.35,0);break;
  case'points':if(e.what!=='night')pop('+'+e.n,e.what==='light'?0:-.42,e.what==='caught'?1.3:1.95,HERE,'#ffe27a');break;
  case'served':{sound('served');doing('give');const p=bodyOf(c);if(p){p.hold.visible=false;p.on.forEach((m,i)=>{const k=c.order[i];m.visible=!!k;if(k){m.geometry=SNACK[k];m.position.set((i-(c.order.length-1)/2)*.145,.036,0)}})}if(G.streak&&G.streak%5===0)say(G.streak+' right in a row','','good');break}
  case'caught':sound('shut');doing('pull');shutTo=1;shutFor=.7;shake=.12;setTimeout(()=>sound('caught'),420);say('Copycat!',e.t,'good');break;
  case'wrong':sound('shut');doing('pull');shutTo=1;shutFor=1.0;shake=.12;setTimeout(()=>{if(G&&!title)sound('wrong')},520);break;
  case'attack':scared=1.7;setTimeout(()=>{sound('boo');shake=.55;$('ink').classList.remove('on');void $('ink').offsetWidth;$('ink').classList.add('on')},CALM?350:430);break;
  case'left':sound('left');break;case'hurt':say(e.why,'You lose a heart','bad',3);break;case'charm':say(e.why,'The lucky eraser saved you','bad',3);break;
  case'hurry':sound('hurry');break;case'bell':sound('bell');say(e.real?'Real student':'Copycat!','The bell never lies',e.real?'good':'bad',2);break;
  case'dark':sound('dark');$('banner').classList.remove('on');banner=0;break;case'pull':sound('pull');shake=.12;doing('pull');break;case'light':sound('light');break;case'boo':sound('boo');shake=.5;scared=1.4;break;
  case'dawn':offer(e.n);break;case'perk':sound('perk');lay&&place();break;case'over':finish();break}}
let pickAt=0;
function offer(n){sound('dawn');$('banner').classList.remove('on');banner=0;const mine=G;setTimeout(()=>{if(G!==mine||G.phase!=='pick')return;$('cards').innerHTML='';$('next').textContent=`Round ${n} is over. ${G.caught} ${G.caught===1?'copycat':'copycats'} caught so far.`;G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=svg(k)+'<b></b><span></span>';b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;pickAt=performance.now();setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},450)},QS.has('test')?0:700)}
function choose(k){if(performance.now()-pickAt<450&&!QS.has('test'))return;$('pick').hidden=true;letGo();focus();G.choose(k)}
function finish(){const sun=G.sun;if(sun){$('banner').classList.remove('on');say('The sun is up!',`${G.hp*50} points for ${G.hp} ${G.hp===1?'heart':'hearts'}`,'good',3)}const n=G.score,mine=G,better=n>best,why=G.mistakes.at(-1),info=`Round ${G.night}, ${G.served} served, ${G.caught} ${G.caught===1?'copycat':'copycats'} caught`;if(!HOST&&better)try{localStorage.snackBest=n}catch(e){}letGo();sound(sun?'dawn':'over');
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+' points';$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;$('endtitle').textContent=sun?'You made it to sunrise!':'The snack bar is closed';$('endwhy').textContent=why?'Last mistake: '+why:'Not one mistake!';$('again').hidden=!!HOST;if(!HOST)setTimeout(()=>$('again').focus(),300)},2300);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},5200)}

/* ---------- controls: tap what stands on the counter ---------- */
let paused=false,G=null,title=true,pouring=null;const view=$('view'),focus=()=>{try{window.focus()}catch(e){}};
const letGo=()=>{if(pouring!==null){pouring=null;if(G)G.pour(false)}};
function grab(k,id){if(!G||paused||title)return;if(k==='cocoa'){pouring=id;G.pour(true);spots.cocoa.lift=1}else G.take(k)}
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(title||paused||!G||G.phase!=='open')return;let b=null,d=1e9;for(const k of G.menu()){const p=spots[k].g.position,s=lay.size,[x,y]=onScreen(p.x,TOP+.1*s,p.z+.06),[x2]=onScreen(p.x+.2*s,TOP+.1*s,p.z+.06),r=Math.max(34,(x2-x)*1.12),q=Math.max(Math.abs(e.clientX-x)/r,Math.abs(e.clientY-y)/(r*(k==='cocoa'||k==='pretzel'?1.7:1.15)));if(q<1&&q<d){d=q;b=k}}if(b)grab(b,e.pointerId)});
const up=e=>{if(pouring===e.pointerId)letGo()};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const c=e.code;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(!G)return;const n=/^(Digit|Numpad)\d$/.test(c)?+c.slice(-1):0;
  if(G.phase==='pick'){if(!$('pick').hidden&&G.offer[n-1])choose(G.offer[n-1]);return}if(G.phase!=='open')return;const k=Object.keys(ITEMS)[n-1];if(k)grab(k,'k'+n);
  else if(c==='Space'||c==='Enter'){e.preventDefault();if(G.dark)G.pull();else G.serve()}else if(c==='KeyX'||c==='KeyQ')G.shut();else if(c==='KeyB')G.ring();else if(c==='KeyF')G.pull()});
addEventListener('keyup',e=>{if(pouring==='k'+e.code.slice(-1))letGo()});
addEventListener('blur',()=>{letGo();if(G&&G.phase==='open'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='open'&&!title)pause(true)});
for(const[id,f]of[['shut',()=>G.shut()],['serve',()=>G.serve()],['bell',()=>G.ring()],['fuse',()=>G.pull()]])$(id).onclick=()=>{if(G&&!paused)f();$(id).blur()};
$('go').onclick=()=>begin();$('again').onclick=()=>begin();$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='open'||title))return;paused=on;letGo();$('paused').hidden=!on;if(on){const l=Object.keys(SIGNS),f=l.filter(k=>G.found[k]);$('foundn').textContent=f.length?`Signs you found: ${f.length} of ${l.length}`:'Shut the window on copycats to collect their signs here.';$('found').hidden=!f.length;$('found').innerHTML='';for(const k of l){const e=document.createElement('li');e.textContent=G.found[k]?SIGNS[k].t:'Not found yet';e.className=G.found[k]?'on':'';$('found').append(e)}}else focus()}

/* ---------- drawing one moment ---------- */
const eye=V(),look=V();
function place(){lay=wide?WIDE:TALL;stage.userData.build(lay.W);const menu=G&&!title?G.menu():Object.keys(ITEMS);for(const k in spots){const[x,z]=lay.at[k],g=spots[k].g;g.position.set(x,TOP,z);const q=!wide&&k==='cocoa'?.7:1;g.scale.setScalar(lay.size*q);g.children[1].scale.setScalar(.95/q);g.visible=menu.includes(k)}tray.position.set(lay.tray[0],TOP,lay.tray[1]);bellM.position.set(wide?-1.12:-.8,TOP,wide?.12:.1);mirror.position.set(lay.mirror[0],lay.mirror[1],-.16);mirror.scale.setScalar(wide?1.12:.9);mirror.lookAt(eye.set(0,1.75,2.7))}
function cam(t){if(title){const a=camera.aspect<.8;eye.set((a?-.7:-1.3)+Math.sin(t*.25)*.12,a?1.9:1.95,a?-7.2:-6.3);look.set(0,a?1.3:1.72,0);camera.fov=a?50:41}
  else if(wide){eye.set(0,1.78,2.72);look.set(0,1.22,-.62);camera.fov=clamp(2*Math.atan(1.16/Math.max(1.35,camera.aspect)*1.0*.62)*180/PI,42,54)}
  else{eye.set(0,2.45,3.3);look.set(0,.86,-.4);camera.fov=clamp(2*Math.atan(.83/2.5/camera.aspect)*180/PI,42,72)}
  camera.position.copy(eye);if(shake>0&&!CALM)camera.position.add(V(J(shake*.1),J(shake*.1),0));camera.lookAt(look);camera.updateProjectionMatrix()}
const burst=(x,y,z,n=1)=>{for(let i=0;i<26*n;i++)puff(x+J(.5),y+J(1.1),z+J(.4),any([INK,'#5a43a0','#2a1d52']),.34+Math.random()*.2,.6+Math.random()*.5,.9,.5,.85);for(let i=0;i<20*n;i++)crumb(x+J(.5),y+J(.9),z,any(['#fff8ec','#dfe6f7','#ffe27a']),1.8,.07)};
// turns first and then walks off, a little away from the counter, always the way the body faces
function walkOff(p,side,go,z,top,dt){const o=p.off||={x:0,z},v=top*ease((go-.24)/.4);o.a=side*(PI*.5*ease(go/.42)+.34*ease((go-.1)/.35)*(1-ease((go-.7)/.6)));o.v=v;o.x+=Math.sin(o.a)*v*SIZE*dt;o.z+=Math.min(0,Math.cos(o.a))*v*SIZE*dt;p.ph=(p.ph+K.gait(Math.max(.3,v)).f*dt)%1;return o}
let mirN=0;
function people(dt,t){for(const p of cust)if(!G.now||p.id!==G.now.id){p.st.root.visible=p.dark.visible=false}
  const c=G.now,p=bodyOf(c);inkCat.visible=false;
  if(c&&p&&p.ready&&!title){const s=c.sign,B=p.st.bones;B.Head.scale.setScalar(s==='tiny'?.6:1);let x=0,z=HERE,y=0,turn=0,P,vis=true;const age=c.t;
    if(c.state==='walk'){// an even walk that slows down over the last steps
      const T=WALK-.15,k=clamp(age/T),d=HERE-FAR,e=.86,f=u=>u<e?u:e+(1-e)*(1-(1-(u-e)/(1-e))**2)*.5,D=e+(1-e)*.5,w=f(k)/D;z=FAR+d*w;const v=d/D/T*(k<e?1:(1-k)/(1-e))/SIZE;if(s==='float')P=hover(p.P,t);else{p.ph=(p.ph+(s==='backward'?-1:1)*K.gait(Math.max(.3,v)).f*dt+1)%1;P=K.run(p.P,{v:clamp(v,.02,1.5),ph:p.ph,t});if(v<.25)K.blend(P,wait(p.A,t,p.s),1-v/.25)}if(s==='backward')turn=PI}
    else if(c.state==='here'){P=s==='float'?hover(p.P,t):wait(p.P,t,p.s);const tk=clamp(age*3)*clamp((2.4-age)*3);if(tk>0&&s!=='float')K.blend(P,talk(p.A,t),tk);p.mad=near(p.mad||0,c.hurry&&s!=='float'?1:0,6,dt);if(p.mad>.01)K.blend(P,impatient(p.A,t),p.mad);if(s==='backward')turn=PI*(1-ease(age/.55))}
    else if(c.state==='served'){const side=c.id%2?1:-1,go=age-.6;p.hold.visible=age>.28;P=age<.6?K.blend(wait(p.P,t,p.s),carry(p.A),ease((age-.1)/.3)):P;if(go<=0)p.off=null;else{const o=walkOff(p,side,go,z,1.25,dt);x=o.x;z=o.z;turn=o.a;P=K.run(p.P,{v:o.v,ph:p.ph,t});K.blendPart(P,carry(p.A),1,false)}}
    else if(c.state==='sent'){const side=c.id%2?1:-1,go=age-(c.verdict==='wrong'?1.35:.8);P=K.sad(p.P,t);z=HERE-ease(age/.14)*.34;if(go<=0)p.off=null;else{const o=walkOff(p,side,go,z,1.3,dt);x=o.x;z=o.z;turn=o.a;P=K.blendPart(K.run(p.P,{v:o.v,ph:p.ph,t}),K.sad(p.A,t),.6,false)}}
    else if(c.state==='caught'){vis=age<.2;P=p.P;if(age>.2&&!c.burst){c.burst=1;burst(0,1,HERE,1)}if(age>.62&&!c.burst2){c.burst2=1;burst(0,.8,HERE-.3,.7)}
      if(age>.2){const k=Math.max(0,age-.62);inkCat.visible=true;const hop=Math.abs(Math.sin(k*8.5));inkCat.position.set(Math.sin(k*3)*.25,hop*.34,HERE-.25-k*4.1);inkCat.rotation.set(0,PI-ease(1-k*2)*PI,0);inkCat.scale.set(1.12-hop*.12,.95+hop*.16,1.12);inkCat.userData.eyes.visible=true;if(hop<.12&&k>.1&&Math.random()<dt*30)puff(inkCat.position.x,.06,inkCat.position.z,INK,.3,.5,.3,.1,.7)}}
    else if(c.state==='attack'){vis=age<.16;P=p.P;if(age>.16&&!c.burst){c.burst=1;burst(0,1.1,HERE,1)}if(age>.14&&age<1.05){const k=clamp((age-.14)/.34);inkCat.visible=inkCat.userData.eyes.visible=true;inkCat.position.set(0,mix(.55,wide?1.12:1.22,k)+Math.sin(k*PI)*.42,mix(HERE,eye.z-1.12,k));inkCat.rotation.set(-.12,Math.sin(age*26)*.08,0);inkCat.scale.setScalar(mix(1,1.05,k)*(CALM?.8:1));if(age>.9)inkCat.scale.multiplyScalar(clamp((1.05-age)*6.6))}}
    if(s==='float'&&vis&&c.state!=='served')y=.2+Math.sin(t*2.2)*.035;
    if(s==='flicker'&&(c.state==='here'||c.state==='walk')){const f=(t*.9+p.s)%1;if(f>.86&&f<.9||f>.93&&f<.985)vis=false}
    // from one thing to the next without a jump: the last pose fades into the new one
    if(P&&c.state!=='caught'&&c.state!=='attack'){if(p.state!==c.state+c.id){p.jump=c.state==='walk'?0:1;p.state=c.state+c.id;K.blend(p.F,p.L,1)}if(p.jump>0){K.blend(P,p.F,ease(p.jump));p.jump-=dt*5}K.blend(p.L,P,1)}
    if(P&&vis){show(p,P,x,z,turn,y);p.dark.visible=s!=='noshadow';p.dark.position.set(x,.012,z);p.dark.scale.setScalar((sun.castShadow?.75:1.05)*(1-y));p.dark.material.opacity=sun.castShadow?.8:1}else p.st.root.visible=p.dark.visible=false}
  // the student in the snack bar
  if(title){show(me,K.blend(wait(me.P,t,0),me.A.q?waveTo(me.A,t):me.A,.5+.5*Math.sin(clamp(t%7-1.2,0,2.4)/2.4*TAU-PI/2)),.05,1.0+(wide?0:.2),PI);inkCat.visible=true;inkCat.position.set(wide?-1.45:-.74,TOP,.12);inkCat.rotation.set(0,PI+.25+Math.sin(t*.9)*.3,0);inkCat.scale.setScalar(.72);inkCat.userData.eyes.visible=t%4.1>.14;return}
  act.t+=dt;scared=Math.max(0,scared-dt);const[mx,mz]=lay.me,toC=PI-Math.atan2(-mx,mz-HERE)*(wide?.8:.6),o={};let P=wait(me.P,t,0);me.turn=near(me.turn??toC,toC,8,dt);
  const k=act.t;if(act.k==='pull'&&k<.75)K.blend(P,pullDown(me.A,clamp(k/.2)),clamp(k*12)*clamp((.75-k)*5));if(act.k==='give'&&k<.7)K.blend(P,give(me.A),clamp(k*9)*clamp((.7-k)*5));if(scared>0)K.blend(P,startle(me.A,t),clamp(scared*4)*clamp((1.75-scared)*8));
  show(me,P,mx,mz,me.turn);
  if(act.k==='reach'&&k<.42&&act.at){const w=clamp(k*10)*clamp((.42-k)*7);me.st.root.updateMatrixWorld(true);const a=reachTo(me,'RightArm',V(clamp(act.at.x,mx-.1,mx+.42),TOP+.17,mz-.44));K.blend(P,K.build(me.A,{hip:[0,-.015,.01],hips:[4,-6,0],chest:[11,-14,0],head:[10,-16,0],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:a,...FEET}),w)}
  if(me.act!==act){me.act=act;me.jump=1;K.blend(me.F,me.L,1)}if(me.jump>0){K.blend(P,me.F,ease(me.jump));me.jump-=dt*9}K.blend(me.L,P,1);K.put(P,me.st.bones)}
const waveTo=(P,t)=>K.build(P,{hip:[0,-.014,0],hips:[2,0,0],chest:[2,0,3],head:[-2,0,4],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.86,.1,.3],f:[-.3+Math.sin(t*8)*.28,.95,.2]},...FEET});
const DAWN=new THREE.Color('#f08a78'),rawC=new THREE.Color('#e59a8a'),doneC=new THREE.Color('#b8472c'),burntC=new THREE.Color('#2a1a18');
function things(dt,t){// the shutter
  if(shutFor>0&&(shutFor-=dt)<=0){shutTo=0;if(!title)sound('open')}shutK=shutTo?Math.min(1,shutK+dt*6.5):Math.max(0,shutK-dt*2.6);const s=shutTo?shutK*shutK:ease(shutK);shutter.position.set(0,TOP+(1-s)*1.62,-.24);shutter.visible=shutK>.002;
  for(const k in spots){const p=spots[k];p.lift=Math.max(0,p.lift-dt*5);p.g.position.y=TOP+p.lift*p.lift*.04;const w=G.now&&G.now.state==='here'&&!title&&G.night===1&&G.served+G.caught<2&&G.now.order.find(o=>!G.tray.some(t=>t.k===o))===k;p.halo.visible=!!w;if(w)p.halo.material.opacity=.55+.3*Math.sin(t*6)}
  dogs.forEach((m,i)=>{const g=G.grill[i];m.visible=!!g||title;if(g){const c=m.material.color;c.copy(rawC).lerp(doneC,clamp(g.t));if(g.t>1.7)c.lerp(burntC,clamp((g.t-1.7)/.9));m.rotation.x=t*2.2;m.position.y=.122;if(g.t>2.6&&Math.random()<dt*7){const h=spots.hotdog.g.position;puff(h.x+J(.3),TOP+.22,h.z,'#4a4550',.18,.9,.1,.4,.5)}}else if(title)m.material.color.copy(doneC)});
  spots.cocoa.cup.visible=title||!!G.cup;if(G.cup&&G.cup.on&&Math.random()<dt*24){const h=spots.cocoa.g.position;crumb(h.x,TOP+.29*lay.size,h.z+.08,'#7a4526',.12,.02,TOP+.12,0)}
  // snacks fly to the tray, then stand on it
  for(let i=flying.length;i--;){flying[i].t+=dt*3.4;if(flying[i].t>=1)flying.splice(i,1)}const live=!title&&G.now&&G.now.state==='here';tray.visible=!!live;if(!live)flying.length=0;const N=live?G.now.order.length:0;
  onTray.forEach((m,i)=>{const q=live&&G.tray[i];m.visible=!!q;if(!q)return;m.geometry=SNACK[q.k];const X=(i-(N-1)/2)*.145,f=flying.find(f=>f.n===i);m.position.set(X,.036,0);m.rotation.y=.2-i*.15;if(f){const k=ease(f.t);m.position.set(mix(f.from.x-tray.position.x,X,k),mix(f.from.y-TOP,.036,k)+Math.sin(k*PI)*.24,mix(f.from.z-tray.position.z,0,k))}});
  // the light. In the last minute the sun comes up
  const up=title?0:ease((G.t-SHIFT+60)/60);SKY.set('#141d44').lerp(DAWN,up);scene.fog.color.copy(SKY);school.color.setRGB(1+up*1.9,1+up*.75,1+up*.25);
  const D=G.dark&&!title;dim=near(dim,D?.1:1,D?9:7,dt);const fl=D?0:Math.sin(t*3.1)*.02+Math.sin(t*7.7)*.012;lamp.intensity=9*(dim+fl);front.intensity=.75*dim;hemi.intensity=mix(.55,1.25,dim)+up*1.3;hemi.color.set('#a9b8ee').lerp(DAWN,up*.6);sun.intensity=mix(.7,2.3,dim);for(const m of glows)m.opacity=m.userData.o*clamp((dim-.1)/.9);bulbs[0].color.setScalar(mix(.18,1,dim));glowM.color.setScalar(mix(.16,1,dim));ringM.emissiveIntensity=.12*dim;
  for(const e of eyes){const u=e.userData,k=D?clamp((G.dark.t-u.i*.5)/(DARK-1.2)):0;e.visible=k>0;if(k>0){const z=mix(-9,-1.5,k);e.position.set(u.x*mix(1.4,.75,k),u.h+Math.abs(Math.sin(t*3+u.i))*.07,z);e.scale.setScalar(1.5);e.scale.y=(t*.8+u.i*.37)%1>.94?.12:1.5;u.m.opacity=clamp(k*8)}}
  const z=G.now&&!title&&bodyOf(G.now)?clamp(cust.length&&bodyOf(G.now).st.root.position.z,-8.5,.2):title?-.6:HERE;sun.target.position.set(0,.6,z);sun.position.set(-5.4,4.4,z-2.3)}
// what the mirror shows.    white light in the mirror, so a pink shirt stays pink
function reflect(){const s=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;fresh();const h=hemi.color.getHex(),d=sun.color.getHex();hemi.color.set('#f4efe6');sun.color.set('#fff6ea');const c=G.now&&bodyOf(G.now);sun.shadow.intensity=c&&c.sign==='nomirror'?0:1;R.setRenderTarget(mirrorT);R.render(scene,mirrorC);R.setRenderTarget(null);R.shadowMap.autoUpdate=s;sun.shadow.intensity=1;hemi.color.setHex(h);sun.color.setHex(d)}
function draw(dt,t){shake=Math.max(0,shake-dt);cam(t);people(dt,t);things(dt,t);bits(dt);
  // The mirror is drawn every second picture, and only with a customer in the yard. It uses the shadows of the picture before
  if(glass&&!title&&G.now&&++mirN%2===0)reflect();
  R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),1024],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),512],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);wide=camera.aspect>.95;cam(0);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*PI/360);place()}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun,[[mirrorC,mirrorT]]);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false,auto=null;
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){keepReady();left=Math.min(left+dt,.1);while(left>=1/60-1e-6){if(auto)auto(G,1/60);G.step(1/60);left-=1/60;for(const e of G.events.splice(0))happened(e)}if(pouring!==null&&!G.cup)pouring=null;music();if((owlAt-=dt)<0){owlAt=14+Math.random()*16;if(!muted)sound('owl')}}
  draw(paused?0:dt,clock);for(const e of G.events.splice(0))happened(e);if(!title)hud(paused?0:dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){puffs.length=crumbs.length=flying.length=0;for(const q of pops.splice(0))q.e.remove();left=shake=banner=scared=shutK=shutTo=shutFor=0;dim=1;act={k:'',t:9};$('banner').classList.remove('on');$('ink').classList.remove('on');$('talk').dataset.id='';for(const k in shown)delete shown[k];for(const p of cust){p.id=0;p.ready=false}photos.clear()}
function load(g){wipe();$('pick').hidden=$('end').hidden=true;title=false;document.body.classList.add('live');G=g;resize()}
function begin(){audio();if(AC&&AC.state==='suspended')AC.resume();try{best=HOST?HOST.best||0:+localStorage.snackBest||0;taught=best>0}catch(e){best=0}$('start').hidden=true;load(newGame());beat=0;G.start();place();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');const bar_=v=>$('bar').style.width=v*100+'%';pics();early(R,scene,camera);snackBar();bar_(.2);
    me=await person(mineLook());apron(me);me.st.root.traverse(o=>{if(o.isMesh)o.castShadow=false});bar_(.45);const g=newGame();for(let i=0;i<3;i++){cust.push(await person(g.customer(null).look));bar_(.5+i*.12)}
    G=newGame();quality(0);
    // everything is drawn once now, in both views, so nothing has to be prepared in the middle of a night
    title=false;place();shutter.visible=inkCat.visible=true;for(const p of cust)p.st.root.visible=p.dark.visible=p.hold.visible=true;for(const e of eyes)e.visible=true;zipper(cust[0]);puff(0,1,-3,'#fff',.01,.1);crumb(0,1,-3,'#fff');bits(.001);await programs(R,scene,camera);R.render(scene,camera);bar_(.95);also(R,scene,mirrorC,scene,mirrorT);R.setRenderTarget(mirrorT);R.setClearColor(scene.fog.color);R.clear();R.setRenderTarget(null);also(R,cust[0].st.root,boothC,booth);
    puffs.length=crumbs.length=0;for(const p of cust){p.ready=false;p.hold.visible=false}title=true;place();bar_(1);resize();draw(.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Open the snack bar';$('load').hidden=true;$('start').classList.add('ready');$('go').focus();await breath();await made(R);glass=true;reflect()}   // the mirror has nobody to show until the first customer stands there
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/snack: stop the clock and step it by hand
if(QS.has('test'))window.SNACK={get G(){return G},set G(g){load(g)},THREE,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,player,SKILL,SIGNS,ITEMS,onScreen,spots,me:()=>me,cust,bodyOf,keepReady,place,resize,person,zipper,inkCat,choose,SIZE,HERE,TOP,get lay(){return lay},get title(){return title},set title(v){title=v;place()},hold:v=>{hold=v},set auto(f){auto=f},get tier(){return tier},pace,get clock(){return clock},set clock(v){clock=v}};
