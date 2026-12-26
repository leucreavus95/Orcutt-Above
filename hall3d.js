/* The look, the sound and the controls of Hallway Run. What happens in the game (tiles, falls, powerups) is decided in hall-rules.js; this draws it.
   The hallway is made of single tiles, one instanced mesh per kind, so a whole hallway costs a few drawings. The camera turns with the student:
   the side being run on is always at the bottom of the picture. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260736';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260736';
import * as K from './rumble-pose.js?v=202612260736';
import {newGame,LANES,CELL,ROW,WIDE,ME,THINGS,POWERS,ZONES,ZONE,STARS_FOR_HEART,HOLE,TILE,LOOSE,SLICK,MAT,xOf,sideAt} from './hall-rules.js?v=202612260736';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2;
const $=id=>document.getElementById(id),SIZE=1.65,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,HALF=WIDE/2;
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd(),J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same tile, every time
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene(),SKY=new THREE.Color('#8fd0ff');scene.fog=new THREE.Fog(SKY,38,82);
const camera=new THREE.PerspectiveCamera(62,1.6,.2,260);
const hemi=new THREE.HemisphereLight('#ffffff','#a9a2b8',1.9),sun=new THREE.DirectionalLight('#fff2dc',2.1);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-6,right:6,top:22,bottom:-6,near:1,far:30});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}

/* ---------- tiles ----------
   A tile is a thin plate with beveled edges. Its picture is drawn lying on its side: x runs down the hallway, y across it. The first few pixels are plain
   gray, for the edges and for small 3D parts such as handles. */
const TW=CELL-.03,TL=ROW-.03,THICK=.22;
function tileG(right,extra=[]){   // right: text and doors stand upright on the right wall; otherwise on the left wall
  const P=[],C=[],U=[],b=.035,x=TW/2,z=TL/2,quad=(a,c,shade)=>{for(const i of[0,1,2,0,2,3]){P.push(...a[i]);C.push(shade,shade,shade);U.push(...(c?c[i]:[.006,.5]))}};
  const uv=([X,,Z])=>{const u=Z/TL+.5,v=X/TW+.5;return right?[.985-u*.965,.02+(1-v)*.96]:[.02+u*.965,.02+v*.96]};
  const T=[[-x+b,0,z-b],[x-b,0,z-b],[x-b,0,-z+b],[-x+b,0,-z+b]],M=[[-x,-b,z],[x,-b,z],[x,-b,-z],[-x,-b,-z]],B=M.map(([a,,c])=>[a,-THICK,c]);
  quad(T,T.map(uv),1);for(let i=0;i<4;i++){const j=(i+1)%4;quad([M[i],M[j],T[j],T[i]],null,1.25);quad([B[i],B[j],M[j],M[i]],null,.62)}quad([B[3],B[2],B[1],B[0]],null,.4);
  const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.computeVertexNormals();
  return extra.length?join([g,...extra.map(e=>{e.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(e.attributes.position.count*2).map((_,i)=>i%2?.5:.006),2));return e})]):g}
const tilePic=(base,f)=>texture(canvas(768,360,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.save();f(x,w,h);x.restore();x.fillStyle='#d6d6d6';x.fillRect(0,0,11,h)}));
const speck=(x,w,h,n,a,b)=>{for(let i=0;i<n;i++){x.fillStyle=rnd()<.5?a:b;x.fillRect(rnd()*w,rnd()*h,rr(1,4),rr(1,4))}};
const shadeIn=(x,X,Y,w,h,a=.3)=>{const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,`rgba(255,255,255,${a*.7})`);g.addColorStop(.12,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(X,Y,w,h)};
const LOCK=768/4;
const PIC={
  // pale vinyl squares
  vinyl:()=>tilePic('#f1ecdf',(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#f6f2e8':'#a9c3d6';x.fillRect(i*w/4,j*h/2,w/4,h/2);x.strokeStyle='rgba(40,50,70,.25)';x.lineWidth=3;x.strokeRect(i*w/4,j*h/2,w/4,h/2)}speck(x,w,h,900,'rgba(40,60,90,.10)','rgba(255,255,255,.3)')}),
  lab:()=>tilePic('#e9f4f1',(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.fillStyle=(i*3+j*5)%7===0?'#8ad3c4':'#eef7f5';x.fillRect(i*w/8+2,j*h/4+2,w/8-4,h/4-4)}}),
  // gym floor: boards along the hallway and a painted line
  wood:()=>tilePic('#d99a52',(x,w,h)=>{for(let j=0;j<6;j++){x.fillStyle=['#dfa25a','#d3924a','#e4ab66','#d79a50','#cd8b45','#e0a660'][j];x.fillRect(0,j*h/6,w,h/6);for(let k=0;k<9;k++){x.strokeStyle=`rgba(120,66,20,${rr(.08,.25)})`;x.lineWidth=2;const y=j*h/6+rnd()*h/6;x.beginPath();x.moveTo(0,y);x.lineTo(w,y+rr(-4,4));x.stroke()}x.fillStyle='rgba(80,40,10,.4)';x.fillRect(0,j*h/6,w,2);x.fillRect((j*.37%1)*w,j*h/6,3,h/6)}x.fillStyle='rgba(255,255,255,.85)';x.fillRect(0,h*.46,w,h*.08)}),
  carpet:()=>tilePic('#2f7a5c',(x,w,h)=>{speck(x,w,h,5200,'rgba(0,30,20,.22)','rgba(170,240,200,.14)');x.strokeStyle='#f0c860';x.lineWidth=9;x.strokeRect(26,22,w-52,h-44);x.fillStyle='#f0c860';x.save();x.translate(w/2,h/2);x.rotate(Math.PI/4);x.fillRect(-34,-34,68,68);x.fillStyle='#2f7a5c';x.fillRect(-20,-20,40,40);x.restore()}),
  // four half-height lockers. Tinted per zone, so painted in grays
  lockers:()=>tilePic('#8d8d93',(x,w,h)=>{for(let i=0;i<4;i++){const X=i*LOCK;x.fillStyle='#55555c';x.fillRect(X,0,LOCK,h);x.fillStyle=['#ffffff','#f2f2f4','#fbfbfb','#ebebef'][i];x.fillRect(X+6,7,LOCK-12,h-14);shadeIn(x,X+6,7,LOCK-12,h-14,.32);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(X+LOCK-18,7,12,h-14);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+6,7,5,h-14);
    for(let k=0;k<4;k++){x.fillStyle='rgba(20,20,34,.62)';x.fillRect(X+48,36+k*19,LOCK-96,9);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(X+48,45+k*19,LOCK-96,3)}
    x.fillStyle='#f7f3df';x.fillRect(X+66,134,LOCK-132,34);x.fillStyle='#33333c';x.font='27px '+FONT;x.textAlign='center';x.fillText(String(101+i*7),X+LOCK/2,161)}}),
  // glass cabinets with flasks
  cabinets:()=>tilePic('#dfeeea',(x,w,h)=>{for(let i=0;i<2;i++){const X=i*w/2;x.fillStyle='#3a9c8c';x.fillRect(X+5,5,w/2-10,h-10);shadeIn(x,X+5,5,w/2-10,h-10,.25);x.fillStyle='#17423f';x.fillRect(X+28,28,w/2-56,h-56);for(let r=0;r<2;r++){const y=28+(r+1)*(h-56)/2;x.fillStyle='#6fc4b5';x.fillRect(X+28,y-9,w/2-56,9);for(let k=0;k<5;k++){const cx=X+62+k*66,c=['#ff6b81','#ffd23a','#7cf06a','#5ab0ff','#c98bff'][(k*2+r*3+i)%5];x.fillStyle=c;x.beginPath();x.moveTo(cx-24,y-10);x.lineTo(cx+24,y-10);x.lineTo(cx+8,y-58);x.lineTo(cx-8,y-58);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.fillRect(cx-8,y-86,16,30);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(cx-9,y-46,5,30)}}
    x.fillStyle='rgba(255,255,255,.13)';x.beginPath();x.moveTo(X+60,28);x.lineTo(X+140,28);x.lineTo(X+80,h-28);x.lineTo(X+28,h-28);x.lineTo(X+28,90);x.fill()}}),
  pads:()=>tilePic('#ffffff',(x,w,h)=>{for(let i=0;i<3;i++){const X=i*w/3;x.fillStyle=['#e2474b','#f4f1ea','#2f6fd6'][i];x.fillRect(X+4,4,w/3-8,h-8);shadeIn(x,X+4,4,w/3-8,h-8,.34);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;x.strokeRect(X+22,22,w/3-44,h-44)}}),
  shelves:()=>tilePic('#6d4526',(x,w,h)=>{for(let r=0;r<2;r++){const y0=r*h/2+14,y1=(r+1)*h/2-12;x.fillStyle='#38210f';x.fillRect(20,y0,w-40,y1-y0);let X=26;while(X<w-50){const b=rr(18,42),t=rr(0,34),lean=rnd()<.08;x.fillStyle=['#c8393f','#2f6fd6','#e8b23a','#3d9a62','#8b4bb8','#f0e4cc','#e2703a','#2b8c99'][Math.floor(rnd()*8)];if(!lean){x.fillRect(X,y0+t,b-3,y1-y0-t);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(X+2,y0+t,4,y1-y0-t);x.fillStyle='rgba(255,240,200,.75)';x.fillRect(X+4,y0+t+18,b-11,6);x.fillRect(X+4,y1-26,b-11,6)}X+=b}x.fillStyle='#8a5a34';x.fillRect(11,y1,w-11,13);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(20,y0,w-40,12)}}),
  ceiling:()=>tilePic('#f0f1f4',(x,w,h)=>{for(let i=0;i<2;i++){x.fillStyle='#e6e8ee';x.fillRect(i*w/2+5,5,w/2-10,h-10);for(let k=0;k<420;k++){x.fillStyle='rgba(90,96,120,.35)';x.fillRect(i*w/2+12+rnd()*(w/2-24),12+rnd()*(h-24),3,3)}x.strokeStyle='#ffffff';x.lineWidth=8;x.strokeRect(i*w/2+4,4,w/2-8,h-8)}}),
  lamp:()=>tilePic('#ffffff',(x,w,h)=>{x.fillStyle='#fffbe6';x.fillRect(18,18,w-36,h-36);x.strokeStyle='rgba(190,200,220,.8)';x.lineWidth=4;for(let i=1;i<10;i++){x.beginPath();x.moveTo(i*w/10,18);x.lineTo(i*w/10,h-18);x.stroke()}for(let i=1;i<4;i++){x.beginPath();x.moveTo(18,i*h/4);x.lineTo(w-18,i*h/4);x.stroke()}}),
  // a notice board that takes the place of some lockers. Its papers are ours
  board:()=>tilePic('#b98a55',(x,w,h)=>{speck(x,w,h,2600,'rgba(90,50,20,.3)','rgba(255,225,170,.25)');x.strokeStyle='#e9e4d8';x.lineWidth=20;x.strokeRect(20,10,w-30,h-20);const page=(X,Y,W,H,c,r,f)=>{x.save();x.translate(X,Y);x.rotate(r);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(-W/2+5,-H/2+7,W,H);x.fillStyle=c;x.fillRect(-W/2,-H/2,W,H);x.textAlign='center';f(W,H);x.fillStyle='#e2474b';x.beginPath();x.arc(0,-H/2+13,8,0,TAU);x.fill();x.restore()};
    page(160,180,190,240,'#ffe884',-.05,()=>{x.fillStyle='#33333c';x.font='46px '+FONT;x.fillText('CHESS',0,-20);x.fillText('CLUB',0,32);x.font='28px '+FONT;x.fillText('FRIDAY',0,80)});page(390,172,200,230,'#ffffff',.04,()=>{x.fillStyle='#2f6fd6';x.font='54px '+FONT;x.fillText('NO',0,-26);x.fillText('RUNNING',0,34);x.fillStyle='#8a8fa0';x.fillRect(-70,60,140,7);x.fillRect(-70,76,110,7)});page(620,184,180,220,'#ff9ab8',-.03,()=>{x.fillStyle='#fff';x.font='44px '+FONT;x.fillText('BE KIND',0,0);x.beginPath();x.arc(0,50,24,0,TAU);x.fill()})})};
const metal=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,...o});
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V();
const TURN=[0,1,2,3].map(s=>new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-s*Math.PI/2));
// where a point beside, above and along a side is in the world. a: how far the side is turned
const spot=(a,x,h,z,out=P3)=>{const s=Math.sin(a),c=Math.cos(a);return out.set(-c*x+s*(h-HALF),s*x+c*(h-HALF),z)};
function many(geo,mat,n,shadow=false,catches=true){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  return{m,n:0,
    // on side s of the tube, turned by rx, ry, rz on the spot
    put(s,x,h,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;spot(s*Math.PI/2,x,h,z);QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')).premultiply(TURN[s]);m.setMatrixAt(this.n,M4.compose(P3,QT,S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    free(x,y,z,rx,ry,rz,sx,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}}}
const AHEAD=27,BEHIND=4,LOTS=(AHEAD+BEHIND+1)*LANES,all=[];
const handle=side=>[0,1,2,3].map(i=>part(cube,'#e8ebf2',[-side*.14,.03,side*(TL*(i+.5)/4-TL/2+.27)],[0,0,0],[.2,.06,.045]));
const flat=()=>tileG(false),sidePair=(pic,extra)=>{const mat=metal({map:pic});return[many(tileG(true,extra?handle(1):[]),mat,LOTS),many(tileG(false,extra?handle(-1):[]),mat,LOTS)]};
let TILES=null;
function tiles(){const fl=k=>many(flat(),metal({map:PIC[k]()}),LOTS*2),lamp=PIC.lamp(),vinyl=fl('vinyl'),lock=sidePair(PIC.lockers(),true),F={main:vinyl,lab:fl('lab'),gym:fl('wood'),books:fl('carpet'),night:vinyl},W={main:lock,lab:sidePair(PIC.cabinets()),gym:sidePair(PIC.pads()),books:sidePair(PIC.shelves()),night:lock};
  TILES={F,W,ceil:fl('ceiling'),lamp:many(flat(),metal({map:lamp,emissive:'#fff6cf',emissiveMap:lamp,emissiveIntensity:.75}),LOTS),board:sidePair(PIC.board())};
  for(const g of[F,W])for(const k in g)for(const m of[g[k]].flat())if(!all.includes(m))all.push(m);all.push(TILES.ceil,TILES.lamp,...TILES.board)}
// what each part of the school looks like. lock: colors the lockers are tinted with. sky: middle and top
const STYLE={main:{floor:'#ffffff',lock:['#3f86e8','#3a7de0','#4a90ee','#ffc83a'],ceil:'#ffffff',sky:['#a9dcff','#3f93ec'],light:1},lab:{floor:'#ffffff',lock:['#ffffff'],ceil:'#e2fff8',sky:['#c4f5e6','#2fa7a8'],light:1},gym:{floor:'#ffffff',lock:['#ffffff'],ceil:'#fff1dc',sky:['#ffd9a0','#f07a4a'],light:1},books:{floor:'#ffffff',lock:['#ffffff'],ceil:'#ffeede',sky:['#ffc8dc','#a566d8'],light:.95},night:{floor:'#7f8fd8',lock:['#8a56e0','#7b4bd2','#9a63ee','#3fd0c8'],ceil:'#8f9ade',sky:['#3b3f8c','#0f1236'],light:.72}};
for(const k in STYLE){const s=STYLE[k];s.floor=new THREE.Color(s.floor);s.ceil=new THREE.Color(s.ceil);s.lock=s.lock.map(c=>new THREE.Color(c));s.sky=s.sky.map(c=>new THREE.Color(c))}
const styleOf=z=>STYLE[ZONES[z%ZONES.length].k],keyOf=z=>ZONES[z%ZONES.length].k;
// on top of a tile: warning tape, goo and gym mats
const tapeT=texture(canvas(384,180,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(24,16,14,.62)';x.fillRect(0,0,w,h);x.save();x.beginPath();x.rect(0,0,w,h);x.rect(40,40,w-80,h-80);x.clip('evenodd');x.fillStyle='#ffd21f';x.fillRect(0,0,w,h);x.fillStyle='#22222a';for(let i=-6;i<20;i++){x.beginPath();x.moveTo(i*44,0);x.lineTo(i*44+22,0);x.lineTo(i*44-h+22,h);x.lineTo(i*44-h,h);x.fill()}x.restore();x.strokeStyle='rgba(255,214,60,.8)';x.lineWidth=5;x.lineJoin='round';for(const p of[[[60,60],[130,84],[170,60],[210,110],[320,96]],[[170,60],[190,40]],[[210,110],[190,140]]]){x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.stroke()}}));
const topG=()=>{const g=new THREE.PlaneGeometry(TL-.06,TW-.06);g.rotateX(-Math.PI/2);g.rotateY(Math.PI/2);return g};
const over=(mat,n)=>{mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-2;const m=many(topG(),mat,n);all.push(m);return m};
const tapes=over(new THREE.MeshStandardMaterial({map:tapeT,transparent:true,roughness:.7}),200);
const gooT=texture(canvas(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8dff4a');g.addColorStop(1,'#3fd43a');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<26;i++){x.fillStyle=i%3?'rgba(220,255,150,.5)':'rgba(20,140,50,.4)';x.beginPath();x.ellipse(rnd()*w,rnd()*h,rr(5,20),rr(4,12),0,0,TAU);x.fill()}}));
const goo=over(new THREE.MeshStandardMaterial({map:gooT,transparent:true,opacity:.86,roughness:.08,emissive:'#2fae2a',emissiveIntensity:.35}),200);
const mats=many(join([part(slab(TW-.08,TL-.08,.2,.1,.05),'#2f7bff',[0,.09,0],[-Math.PI/2,0,0]),...[-.9,-.1,.7].flatMap(z=>[-1,1].map(e=>part(cube,'#ffffff',[e*.2,.2,z+.12],[0,e*.75,0],[.62,.025,.17])))]),metal({roughness:.45,emissive:'#123a8a',emissiveIntensity:.35}),40,true);all.push(mats);
// a frame around the tube: where a new part of the school starts, and at the student's best distance
const frameG=join([0,1,2,3].map(s=>{const g=part(cube,'#ffffff',[0,-HALF+.02,0],[0,0,0],[WIDE+.5,.3,.42]);g.applyMatrix4(new THREE.Matrix4().makeRotationZ(s*Math.PI/2));return g})),frames=many(frameG,metal({roughness:.35}),4),bestM=many(frameG,metal({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.7}),1);all.push(frames,bestM);

/* ---------- things in the way, stars and powerups ---------- */
const MODEL={
  books:()=>join([['#d33f49',.98,.7,.2,.02],['#2f78c8',.9,.66,.18,-.12],['#f0b429',.94,.62,.2,.1],['#3fae6b',.8,.6,.16,-.05]].flatMap(([c,w,d,h,t],i)=>{const y=[.1,.29,.48,.66][i];return[part(slab(w,d,h,.03,.02),c,[0,y,0],[-Math.PI/2,0,t]),part(cube,'#f8efd8',[.03,y,-.03],[0,t,0],[w-.02,h*.6,d-.05])]})),
  sign:()=>join([-1,1].flatMap(e=>[part(slab(.72,.84,.05,.08,.02),'#ffc91f',[0,.42,e*.16],[-e*.36,0,0]),part(new THREE.CircleGeometry(.2,3),'#22222a',[0,.42,e*.195],[-e*.36+(e<0?Math.PI:0),0,Math.PI/2])]).concat(part(rod(.03,.03,.5),'#e8a800',[0,.82,0],[0,0,Math.PI/2]))),
  can:()=>join([part(rod(.42,.34,.84,20),'#5f7284',[0,.42,0]),part(rod(.46,.46,.08,20),'#8fa3b4',[0,.86,0]),part(rod(.36,.36,.1,20),'#1c2530',[0,.88,0]),...[[.1,.96,.05,'#fffaf0'],[-.14,.94,.1,'#ffe884'],[0,.95,-.15,'#fffaf0']].map(([x,y,z,c])=>part(new THREE.IcosahedronGeometry(.15,0),c,[x,y,z])),...[0,1,2,3,4,5,6,7].map(i=>part(cube,'#4c5d6d',[Math.cos(i*TAU/8)*.385,.4,Math.sin(i*TAU/8)*.385],[0,-i*TAU/8,0],[.03,.7,.07]))]),
  bags:()=>join([[-.26,0,.1,'#e2474b','#ffd23a'],[.3,.05,-.3,'#7c4dff','#ffffff']].flatMap(([x,z,t,c,q])=>[part(ball,c,[x,.32,z],[0,t,0],[.33,.36,.27]),part(ball,c,[x,.2,z],[0,t,0],[.36,.2,.31]),part(slab(.38,.28,.16,.06,.04),q,[x-.02,.24,z-.25],[0,t,0]),part(new THREE.TorusGeometry(.09,.025,6,14),'#22222a',[x,.68,z],[0,t,0])])),
  vending:()=>join([part(slab(1.2,2.26,.92,.1,.05),'#d33f49',[0,1.14,0]),part(cube,'#1b2440',[.12,1.35,-.45],[0,0,0],[.76,1.45,.06]),...[0,1,2,3].flatMap(r=>[part(cube,'#9fb4d8',[.12,.72+r*.36,-.485],[0,0,0],[.74,.03,.02]),...[0,1,2].map(i=>part(cube,['#ffd23a','#7cf06a','#5ab0ff','#ff8fb8','#ffffff'][(r*2+i)%5],[-.1+i*.22,.85+r*.36,-.485],[0,0,0],[.13,.2,.02]))]),part(cube,'#f4f1ea',[-.42,1.45,-.465],[0,0,0],[.2,.5,.03]),part(cube,'#1b2440',[.1,.33,-.465],[0,0,0],[.7,.2,.03]),part(cube,'#ffffff',[0,2.13,-.465],[0,0,0],[1,.14,.03])]).scale(1,.9,1),
  ball:()=>{const o=[part(ball,'#f07a2a',[0,0,0],[0,0,0],[.4,.4,.4])];for(const t of[[0,0,0],[Math.PI/2,0,0],[0,Math.PI/2,0]])o.push(part(new THREE.TorusGeometry(.4,.013,6,28),'#2b1a12',[0,0,0],t));return join(o)}};
const thingM=metal({roughness:.5}),things={};for(const k in MODEL)all.push(things[k]=many(MODEL[k](),thingM,26,true));
const under=many(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:texture(canvas(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})),transparent:true,opacity:.6,depthWrite:false}),80,false,false);all.push(under);
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.15:.33;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.06,bevelThickness:.04,bevelSize:.04,bevelSegments:2}).translate(0,0,-.03)})();
const stars=many(starG,new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.55,roughness:.3,metalness:.2}),90);all.push(stars);
const boardG=join([part(slab(.44,1.15,.05,.2,.015),'#ff4d7a',[0,.17,0],[-Math.PI/2,0,0]),part(slab(.4,1.1,.03,.2,.01),'#22242c',[0,.2,0],[-Math.PI/2,0,0]),...[-1,1].flatMap(z=>[-1,1].map(x=>part(rod(.075,.075,.07),'#7df0ff',[x*.17,.075,z*.36],[0,0,Math.PI/2])))]);
const wingG=(()=>{const g=new THREE.BufferGeometry(),n=[0,.02,.95],l=[-1.35,.22,-.6],r=[1.35,.22,-.6],a=[-.13,.02,-.6],b=[.13,.02,-.6],k=[0,-.32,-.5];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([n,l,a,n,b,r,n,a,k,n,k,b].flat()),3));g.computeVertexNormals();const p=part(g,'#ffffff'),c=p.attributes.color;for(let i=6;i<12;i++)c.setXYZ(i,.5,.74,1);return p})();
const coil=(r,h)=>{const pts=[];for(let i=0;i<=40;i++){const a=i/40*TAU*4;pts.push(V(Math.cos(a)*r,i/40*h,Math.sin(a)*r))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),70,.018,5)};
const coilG=join([part(coil(.075,.2),'#dfe6f0'),part(rod(.1,.1,.025),'#ff4d7a',[0,0,0]),part(rod(.1,.1,.025),'#ff4d7a',[0,.2,0])]),springG=join([-1,1].flatMap(e=>[part(coil(.13,.36),'#dfe6f0',[e*.22,-.3,0]),part(rod(.16,.16,.05),'#ff4d7a',[e*.22,-.3,0]),part(slab(.24,.5,.16,.08,.04),'#7cf06a',[e*.22,.14,.06],[-Math.PI/2,0,0])]));
const paperM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.6,emissive:'#8aa4c0',emissiveIntensity:.35}),solid=metal({roughness:.4});
const glass=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);e=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float e;void main(){gl_FragColor=vec4(.65,.93,1.,.08+.75*pow(e,2.2));}'}),bubbleG=new THREE.SphereGeometry(1,28,20);
// a powerup turns inside a ring of light, so it can be seen from far away
const gifts={board:many(boardG.clone().translate(0,-.15,0).rotateX(.5),solid,4),wings:many(wingG.clone().scale(.6,.6,.6),paperM,4),springs:many(springG,solid,4),bubble:many(bubbleG.clone().scale(.5,.5,.5),new THREE.MeshStandardMaterial({color:'#9fe8ff',emissive:'#4fb8e8',emissiveIntensity:.6,transparent:true,opacity:.75,roughness:.05}),4)};
const halo=many(new THREE.TorusGeometry(.85,.05,8,40),new THREE.MeshBasicMaterial({color:'#fff6c0'}),6,false,false);all.push(...Object.values(gifts),halo);

/* ---------- outside: sky, clouds and lost school things ---------- */
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:'uniform vec3 a,b;uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(d);float t=abs(q.z);vec3 c=mix(b,a,smoothstep(.1,1.,t));c=mix(c,b*.8,smoothstep(0.,-.9,q.y)*.35);vec3 g=floor(q*70.),f=fract(q*70.)-.5;c+=n*step(.985,h(g))*smoothstep(.28,.05,length(f))*(1.-t*t);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const cloudG=join([[0,0,0,1],[1.1,-.15,.2,.72],[-1.1,-.2,-.1,.78],[.45,.35,-.3,.7],[-.5,.3,.35,.62]].map(([x,y,z,r])=>part(ball,'#ffffff',[x,y,z],[0,0,0],[r,r*.75,r]))),clouds=many(cloudG,new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa8d0',emissiveIntensity:.45}),36,false,false);
const deskG=join([part(slab(1.5,1,.1,.08,.03),'#d9a05a',[0,.9,0],[-Math.PI/2,0,0]),...[-1,1].flatMap(x=>[-1,1].map(z=>part(rod(.04,.04,.9),'#8fa3b4',[x*.65,.45,z*.4]))),part(slab(.8,.7,.08,.08,.03),'#3f86e8',[0,.55,1],[-Math.PI/2,0,0]),part(slab(.8,.6,.08,.08,.03),'#3f86e8',[0,1.05,1.35]),...[-1,1].flatMap(x=>[.72,1.28].map(z=>part(rod(.03,.03,.55),'#8fa3b4',[x*.34,.27,z])))]),pencilG=join([part(rod(.2,.2,2.6,6),'#ffc21f',[0,0,0]),part(rod(0,.2,.5,6),'#f0c795',[0,1.55,0]),part(rod(0,.07,.17,6),'#26262e',[0,1.72,0]),part(rod(.21,.21,.2),'#b9c0c9',[0,-1.4,0]),part(rod(.2,.2,.28),'#ff7f9d',[0,-1.63,0])]);
const lost=[many(deskG,solid,8,false,false),many(pencilG,solid,8,false,false),many(MODEL.books(),solid,8,false,false)];all.push(clouds,...lost);
const OUT=Array.from({length:60},(_,i)=>({a:rr(0,TAU),r:i<36?rr(15,46):rr(9,22),z:rr(0,150),s:i<36?rr(1.6,5):rr(.9,1.7),t:rr(0,6),k:i<36?-1:i%3}));
function outside(z,t){const far=150;for(const o of OUT){const Z=z-22+((o.z-z)%far+far)%far,x=Math.cos(o.a)*o.r,y=Math.sin(o.a)*o.r;if(o.k<0)clouds.free(x,y,Z,0,o.t,0,o.s*1.3,o.s*.8,o.s);else lost[o.k].free(x,y+Math.sin(t*.6+o.t)*.5,Z,t*.21+o.t,o.t+t*.13,o.t*2,o.s)}}

/* ---------- bits that fly: soft puffs, paper scraps, speed lines ---------- */
const PUFFS=160,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const at0=V(),puff=(s,x,h,z,c,size,l,v=1.5,a=.6)=>{if(puffs.length<PUFFS){spot(s*Math.PI/2,x,h,z,at0);puffs.push({x:at0.x,y:at0.y,z:at0.z,vx:J(v*2),vy:J(v*2),vz:J(v*2),c:new THREE.Color(c),s:size,l,t:l,a})}};
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),120,false,false);all.push(scrapM);
// a piece falls toward whatever side is down
const scrap=(s,x,h,z,c,v=4,size=.2,l=.9,fwd=0)=>{if(scraps.length<120)scraps.push({s,x,h,z,vx:J(v*2),vh:1+Math.random()*v,vz:fwd+J(v*2),c:new THREE.Color(c),k:size*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const lines=many(new THREE.BoxGeometry(.025,.025,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,depthWrite:false}),30,false,false);all.push(lines);
const fallen=[];   // tiles that have dropped out

/* ---------- the student ---------- */
let me=null;
async function student(l){const st=await makeStudent();await st.set(l||LOOK,breath);const at=new THREE.Group(),lean=new THREE.Group();at.add(lean);st.root.scale.setScalar(SIZE);lean.add(st.root);scene.add(at);
  const add=(g,m,o)=>{const q=new THREE.Mesh(g,m);q.castShadow=true;q.visible=false;o.add(q);return q},board=add(boardG,solid,at),wings=add(wingG,paperM,at),bubble=add(bubbleG,glass,at);bubble.castShadow=false;bubble.renderOrder=4;wings.position.set(0,2.12,0);
  const coils=[add(coilG,solid,at),add(coilG,solid,at)];
  me={st,at,lean,board,wings,bubble,coils,P:K.newPose(),A:K.newPose(),ph:0,v:0,air:0,fall:0,hit:9,ride:0,glide:0,turn:0,a:0,glad:0}}
const FLOAT={hip:[0,.02,0],hips:[6,0,0],chest:[-4,0,0],head:[-8,0,0],armL:{u:[.8,.35,.2],f:[.5,.7,.3]},armR:{u:[-.8,.35,.2],f:[-.5,.7,.3]},legL:{at:[.12,.13,.06],pitch:22},legR:{at:[-.12,.1,-.06],pitch:34}};
const HANG={hip:[0,0,0],hips:[22,0,0],chest:[16,0,0],head:[-12,0,0],armL:{u:[.42,.9,.1],f:[.12,1,.05]},armR:{u:[-.42,.9,.1],f:[-.12,1,.05]},legL:{at:[.09,.16,-.22],pitch:58},legR:{at:[-.09,.12,-.3],pitch:66}};
const RIDE={hip:[0,-.1,0],hips:[8,-62,0],chest:[12,-40,0],head:[4,-6,0],armL:{u:[.35,-.12,.95],f:[.3,.1,.95]},armR:{u:[-.3,-.1,-.95],f:[-.2,.35,-.85]},legL:{at:[.05,.068,.2],knee:[-1,0,.35]},legR:{at:[-.05,.068,-.2],knee:[-1,0,-.1]}};
const flail=t=>({hip:[0,0,0],hips:[-14,0,Math.sin(t*9)*8],chest:[-20,Math.sin(t*11)*14,0],head:[18,0,0],armL:{u:[.6,.9+Math.sin(t*17)*.3,Math.cos(t*17)*.5],f:[.3,1,Math.cos(t*17)*.6]},armR:{u:[-.6,.9-Math.sin(t*17)*.3,-Math.cos(t*17)*.5],f:[-.3,1,-Math.cos(t*17)*.6]},legL:{at:[.12,.16+Math.sin(t*15)*.05,.14*Math.sin(t*15)],pitch:30},legR:{at:[-.12,.16-Math.sin(t*15)*.05,-.14*Math.sin(t*15)],pitch:30}});
const angle=(a,b,k)=>a+(b-a)*k;
function drawStudent(G,dt,t){const m=G.me,p=me,go=(k,want,r)=>p[k]+=(want-p[k])*(1-Math.exp(-dt*r)),falling=m.h<-.25&&m.float<=0;
  p.a=angle(p.a,m.turn*Math.PI/2,1-Math.exp(-dt*15));spot(m.s*Math.PI/2,m.x,m.h+(m.board>0?.21:m.springs>0?.2:0),m.z,p.at.position);p.at.rotation.z=-p.a;
  go('v',(m.float>0?0:title?6:m.v)/SIZE,12);go('air',!m.ground&&!falling&&m.float<=0&&m.h>.05&&!title?1:0,20);go('fall',falling?1:0,14);go('ride',m.board>0?1:0,14);go('glide',m.glide?1:0,16);go('turn',clamp(m.vx/sideAt(m.v),-1,1),10);p.hit+=dt;
  p.ph=(p.ph+K.gait(Math.max(p.v,.05)).f*dt)%1;const P=K.run(p.P,{v:p.v,ph:p.ph,t,turn:-p.turn*.8,push:0});
  if(p.air>.01)K.blend(P,K.jump(p.A,clamp((ME.jump-m.vh)/(2*ME.jump)),.85),p.air);
  if(p.glide>.01)K.blend(P,K.build(p.A,HANG),p.glide);if(p.ride>.01)K.blend(P,K.build(p.A,RIDE),p.ride*(1-.5*p.air));if(p.fall>.01)K.blend(P,K.build(p.A,flail(t)),p.fall);
  if(m.float>0)K.blend(P,K.build(p.A,FLOAT),1);
  if(p.hit<.5)K.blend(P,K.build(p.A,flail(t)),.6*(1-p.hit/.5));
  K.put(P,p.st.bones);p.lean.rotation.y=-p.turn*.32*(1-p.ride);p.lean.rotation.z=p.ride*p.turn*-.22;
  p.at.visible=!(m.safe>0&&m.float<=0&&m.board<=0&&G.phase==='run'&&t*12%1<.36);
  p.board.visible=m.board>0&&!(m.board<1.6&&t*8%1<.4);p.board.position.y=-.21;p.board.rotation.y=-p.turn*.4;
  p.wings.visible=m.wings>0&&!(m.wings<2&&t*8%1<.4);p.wings.rotation.set(m.glide?-.06:.12,0,p.turn*.3);p.wings.position.y=2.12+Math.sin(t*5)*.03;
  p.bubble.visible=m.bubble||m.float>0;p.bubble.position.y=.85;p.bubble.scale.setScalar(1.12+Math.sin(t*3)*.03);
  // springs sit under the shoes and squeeze on the ground
  for(let i=0;i<2;i++){const c=p.coils[i],s=i?'Right':'Left',f=K.footOf(P,s);c.visible=m.springs>0&&!(m.springs<2&&t*8%1<.4)&&m.board<=0;c.position.set(f.x*SIZE,(f.y-.068)*SIZE-.2,f.z*SIZE);c.scale.y=1}}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.hallMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.5;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
let run3=0;const SOUND={step:()=>hiss(run3++%2?320:380,160,.06,.09,1.2),jump:()=>tone(300,620,.16,.12,'triangle'),spring:()=>{tone(260,1040,.22,.16,'triangle');tone(520,1560,.2,.06,'square')},bounce:()=>{tone(130,520,.3,.32,'triangle');hiss(300,900,.16,.12)},land:()=>{tone(130,60,.1,.22);hiss(420,160,.09,.16)},wall:()=>{hiss(500,1500,.16,.15,.9);tone(180,120,.1,.16,'triangle')},star:()=>tone(1180,1560,.09,.06),heart:()=>{tone(520,780,.14,.14);tone(780,1040,.2,.12,'sine',.1)},
  ouch:()=>{tone(260,90,.3,.28,'sawtooth');hiss(500,150,.25,.25)},fall:()=>tone(900,140,.8,.12,'sine'),smash:()=>{hiss(900,200,.24,.36,.6);tone(150,60,.16,.28)},pop:()=>{tone(700,1500,.1,.24);hiss(2500,1200,.12,.16)},loose:()=>{hiss(260,120,.3,.16,.8);tone(95,50,.25,.14)},power:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.18,.13,'triangle',i*.06)),done:()=>tone(620,310,.22,.1,'triangle'),zone:()=>{for(let i=0;i<7;i++)tone(i%2?1320:1480,i%2?1300:1460,.09,.06,'square',i*.06)},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2))};
const last={},sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.hallMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a small tune, played a little ahead of time. It gets faster as you do, and each part of the school has its own key
let beatAt=0,beat=0;const KEYS=[0,3,-2,5,-4],LEAD=[0,4,7,9,7,4,2,4, 0,4,7,12,9,7,4,2],BASS=[0,0,-3,-5],hz=n=>220*2**(n/12);
function music(G){if(!AC||muted||paused||G.phase!=='run')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(116+(G.me.top-ME.slow)*5)/2;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,k=KEYS[Math.max(0,G.zone)%5],i=beat%16,b=BASS[Math.floor(beat/16)%4];if(i%4===0)tone(hz(k+b-12),hz(k+b-12),len*1.7,.2,'triangle',d,tune);if(i%4===2)hiss(5200,4200,.05,.06,1,d,tune);if(i%8===0)tone(120,45,.12,.24,'sine',d,tune);if(i%8===4)hiss(1500,700,.09,.1,.8,d,tune);
    const n=LEAD[(i+Math.floor(beat/64)*3)%16];if(noise(beat%64+3)>.3)tone(hz(k+n+12),hz(k+n+12),len*1.3,.07,'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
const BITS={books:['#d33f49','#2f78c8','#f0b429','#f8efd8'],sign:['#ffc91f','#22222a'],can:['#8fa3b4','#fffaf0','#ffe884'],bags:['#e2474b','#7c4dff','#ffd23a'],vending:['#d33f49','#ffd23a','#5ab0ff','#7cf06a'],ball:['#f07a2a','#2b1a12']};
let shake=0,banner=0,best=0,beaten=false;
const flash=()=>{$('hurt').classList.remove('on');void $('hurt').offsetWidth;$('hurt').classList.add('on')};
function happened(e,G){const m=G.me;switch(e.k){
  case'jump':case'spring':for(let i=0;i<5;i++)puff(m.s,m.x+J(.4),m.h+.08,m.z-.2,e.k==='spring'?'#b8ff9a':'#ffffff',.5,.35,.9,.4);sound(e.k);break;
  case'bounce':for(let i=0;i<10;i++)puff(m.s,m.x+J(1),.2,m.z+J(1),'#8fc0ff',.7,.4,2,.6);shake=.2;sound('bounce');break;
  case'land':for(let i=0;i<5;i++)puff(m.s,m.x+J(.5),m.h+.08,m.z+J(.4),'#ffffff',.55,.35,1.1,.4);sound('land',80);break;
  case'wall':for(let i=0;i<6;i++)puff(m.s,m.x+J(.4),.1,m.z+J(.6),'#ffffff',.55,.35,1.2,.4);sound('wall',120);break;
  case'star':puff(e.d.s,e.d.x,e.d.h,e.d.z,'#ffe27a',1.1,.3,.3,.8);sound('star',35);if(e.up){say('Extra life','');sound('heart')}break;
  case'power':say(POWERS[e.p].n,POWERS[e.p].d);for(let i=0;i<14;i++)puff(e.d.s,e.d.x+J(1),e.d.h+J(1),e.d.z+J(1),['#ffe27a','#ffffff','#8ff0ff'][i%3],.6,.5,2.4,.9);sound('power');break;
  case'done':sound('done');break;
  case'smash':for(let i=0;i<22;i++)scrap(e.o.s,e.o.x+J(.7),.2+Math.random()*e.o.T.h,e.o.z,BITS[e.o.k][i%BITS[e.o.k].length],5,.24,1,m.v*.6);puff(e.o.s,e.o.x,.6,e.o.z,'#fff6e0',2.4,.35,.6,.6);shake=.4;sound('smash',60);break;
  case'ouch':flash();shake=.45;if(e.why==='bump')me.hit=0;sound(e.why==='fall'?'fall':'ouch');break;
  case'pop':for(let i=0;i<18;i++){const a=i/18*TAU;puff(m.s,m.x+Math.cos(a),m.h+.9+Math.sin(a),m.z,'#a8ecff',.5,.5,2.4,.9)}sound('pop');break;
  case'loose':sound('loose',120);break;
  case'zone':{const Z=ZONES[e.zone%ZONES.length];say(Z.n,Z.tip&&e.zone<ZONES.length?Z.tip:'');if(e.zone)sound('zone');break}
  case'over':sound('over');finish(G);break}}

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 42C7 30 3 21 6 13c4-8 14-7 18 1 4-8 14-9 18-1 3 8-1 17-18 29z"/></svg>';
const ICON={board:'<path d="M4 20c4 6 8 6 12 6h16c4 0 8 0 12-6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="15" cy="34" r="5"/><circle cx="33" cy="34" r="5"/>',wings:'<path d="M24 6 46 38 28 32l-4 10-4-10L2 38z"/>',springs:'<path d="M12 42h24M12 34l24-6M12 24l24-6M12 14l24-6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'};
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=b?2.4:1.5}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
function hud(G,dt){const most=Math.max(ME.hearts,G.hp);set('hp',G.hp+'/'+most,()=>{$('hearts').innerHTML=Array.from({length:most},(_,i)=>`<i class="${i<G.hp?'':'off'}">${HEART}</i>`).join('');$('hearts').setAttribute('aria-label',G.hp+' hearts left')});
  set('far',G.far,v=>$('far').textContent=v+' m');set('fast',G.me.top.toFixed(1),v=>$('fast').textContent=v+' m/s');set('stars',G.stars%STARS_FOR_HEART,v=>{$('stars').textContent=v+' / '+STARS_FOR_HEART});
  if(best&&!beaten&&G.far>best){beaten=true;say('New best','');sound('best')}
  for(const k in ICON){const v=G.me[k]>0?Math.ceil(G.me[k]/POWERS[k].t*40)/40:0;set(k,v,()=>{const el=$('p-'+k);el.hidden=!v;el.style.setProperty('--p',v)})}
  if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const Z=ZONES[G.zone%ZONES.length].n,info='Reached the '+Z.replace(/^After Dark$/,'dark hallway');const better=G.far>best;if(!HOST&&better)try{localStorage.hallBest=G.far}catch(e){}
  setTimeout(()=>{$('end').hidden=false;$('endscore').textContent=G.far+' m';$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best} m`:info;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},800);if(HOST&&HOST.end)try{HOST.end(G.far)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(G.far,info)}catch(e){}},3000)}
for(const k in ICON){const d=document.createElement('i');d.id='p-'+k;d.hidden=true;d.innerHTML=`<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;$('powers').appendChild(d)}

/* ---------- controls ---------- */
const keys=new Set(),INPUT={x:0,tap:false,hold:false};let paused=false,G=null,steer=null,jumper=null;
const LEFT=['KeyA','ArrowLeft'],RIGHT=['KeyD','ArrowRight'],JUMP=['Space','KeyW','ArrowUp'],any=l=>l.some(k=>keys.has(k));
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,mine=[...LEFT,...RIGHT,...JUMP,'ArrowDown'].includes(c);if(mine)e.preventDefault();if(e.repeat)return;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}
  if(mine)keys.add(c);if(JUMP.includes(c))INPUT.tap=true});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();steer=jumper=null;INPUT.tap=false;pads()};
addEventListener('blur',()=>{letGo();if(G&&G.phase==='run'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='run'&&!title)pause(true)});
// touch: the two arrows on the left steer (a thumb can slide between them), anywhere on the right half jumps
const pads=()=>{$('left').classList.toggle('on',!!steer&&steer.x<0);$('right').classList.toggle('on',!!steer&&steer.x>0);$('jump').classList.toggle('on',jumper!==null)};
const side=e=>{const a=$('left').getBoundingClientRect(),b=$('right').getBoundingClientRect();return e.clientX<(a.right+b.left)/2?-1:1},view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='mouse')return;document.body.classList.add('touch');if(e.clientX<innerWidth/2)steer={id:e.pointerId,x:side(e)};else{jumper=e.pointerId;INPUT.tap=true}pads()});
addEventListener('pointermove',e=>{if(steer&&e.pointerId===steer.id){steer.x=side(e);pads()}});
const up=e=>{if(steer&&e.pointerId===steer.id)steer=null;if(e.pointerId===jumper)jumper=null;pads()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='run'||title))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{INPUT.x=steer?steer.x:(any(RIGHT)?1:0)-(any(LEFT)?1:0);INPUT.hold=jumper!==null||any(JUMP);return INPUT};

/* ---------- drawing one moment ---------- */
let title=true,roll=0,view5=62,swayX=0,swayH=0,stepPh=0;const tint=new THREE.Color(),skyA=new THREE.Color(),skyB=new THREE.Color();let light=1,night=0;
function hallway(G,t,from,to){const T=TILES;
  for(let i=Math.max(0,from);i<=to;i++){const r=G.rows[i];if(!r)continue;const z=(i+.5)*ROW,st=styleOf(r.zone),kz=keyOf(r.zone),away=Math.abs(z-G.me.z),k=clamp((away-56)/22),k2=k*k;
    // far away, the hallway is still putting itself together
    for(let u=0;u<LANES*4;u++){const c=r.c[u];if(!c)continue;const s=Math.floor(u/LANES),lane=u%LANES,x=xOf(lane),n=noise(i*20+u),gone=c===LOOSE&&r.drop&&r.drop[u];let h=-k2*(5+n*12),rz=k2*(n-.5)*3,rx=k2*(n-.3)*2;
      if(gone){const a=t-r.drop[u]-(tShift||0);if(a>1.1)continue;const f=Math.max(0,a-.02);h-=13*f*f+.12;rx=f*(n-.5)*3;rz=f*(n*7%1-.5)*3}
      const lum=.94+n*.09;let m;if(s===0){m=T.F[kz];tint.copy(st.floor)}else if(s===2){m=lane===2&&i%3===0||(lane===0||lane===4)&&i%6===4?T.lamp:T.ceil;tint.copy(st.ceil)}else{const j=s===1?0:1,wall=kz==='main'||kz==='night';if(wall&&noise(i*3+s)>.86&&(lane===2)){m=T.board[j];tint.set('#ffffff')}else{m=T.W[kz][j];tint.copy(st.lock[wall?(noise(i*7+s+lane*3)>.9?3:(i+lane)%3):0])}}
      m.put(s,x,h,z,rx,0,rz,1,1,1,tint.multiplyScalar(lum));
      if(c===LOOSE)tapes.put(s,x,h+.006,z,rx,0,rz);else if(c===SLICK)goo.put(s,x,h+.006,z,rx,0,rz);else if(c===MAT)mats.put(s,x,h,z,rx,0,rz,1,1+Math.sin(t*6)*.04,1)}
    if(i&&r.zone!==G.rows[i-1].zone)frames.put(0,0,HALF,i*ROW,0,0,0,1+k2*2,1+k2*2,1,styleOf(r.zone).sky[1])}
  if(best&&!title&&best+4<(to+1)*ROW&&best+4>from*ROW)bestM.put(0,0,HALF,best+4)}
let tShift=0;
function draw(G,dt,t){const m=G.me;tShift=t-G.t;drawStudent(G,dt,t);
  const row=Math.floor(m.z/ROW);if(title)hallway(G,t,row-AHEAD,row+BEHIND);else hallway(G,t,row-BEHIND,row+AHEAD);
  for(const o of G.things){// one that has gone by shrinks away, so it never hides the student from the camera
    const by=ease((o.z-m.z+1.7)/1.2);if(o.gone||o.z-m.z>72||o.h<-9||by<=0)continue;const far=clamp((o.z-m.z-50)/20);things[o.k].put(o.s,o.x,o.h+(o.T.rolls?.4:0)-far*far*9,o.z,o.T.rolls?-o.z/.4:0,o.T.rolls||o.k==='vending'?0:noise(o.id)*.7-.35,0,by);if(o.h>=0&&far<=0&&by>=1)under.put(o.s,o.x,.012,o.z,0,0,0,o.T.w*.75,1,o.T.d*.8)}
  for(const d of G.drops){if(d.gone||d.z-m.z>62)continue;const b=Math.sin(t*4+d.id)*.07,s=ease((62-(d.z-m.z))/10);if(d.k==='star')stars.put(d.s,d.x,d.h+b,d.z,0,t*2.4+d.id,0,s);else{gifts[d.k].put(d.s,d.x,d.h+b,d.z,0,t*1.6,0,s);halo.put(d.s,d.x,d.h+b,d.z,0,0,0,s*(1+Math.sin(t*5)*.06))}}
  // a soft shadow right under the student, so it is clear where a jump will land
  if(!title&&m.h>-.1&&(G.at(m.z,m.s*LANES+clamp(Math.floor(m.x/CELL+LANES/2),0,LANES-1))||m.board>0)){const s=.42+Math.min(.3,m.h*.08);under.put(m.s,m.x,.014,m.z,0,0,0,s,1,s)}
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vh-=14*dt;s.x+=s.vx*dt;s.h+=s.vh*dt;s.z+=s.vz*dt;s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.k;scrapM.put(s.s,s.x,s.h,s.z,s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}
  const rush=clamp((m.v-11)/9);if(rush>0&&!title&&!CALM)for(let i=0;i<22;i++){const a=i*2.4,r=2.5+i%5*.18,z=m.z+18-((t*(20+i%7*3)+i*7.3)%24);lines.free(Math.cos(a)*r,Math.sin(a)*r,z,0,0,0,rush,rush,1.2+rush*2)}
  outside(title?m.z-120:m.z,t);for(const a of all)a.done();
  let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.8)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  // colors of the sky and the light change slowly from one part of the school to the next
  const st=styleOf(Math.max(0,G.zone)),ks=1-Math.exp(-dt*1.4);skyA.lerp(st.sky[0],ks);skyB.lerp(st.sky[1],ks);light+=(st.light-light)*ks;night+=((st===STYLE.night?1:0)-night)*ks;skyM.uniforms.a.value.copy(skyA);skyM.uniforms.b.value.copy(skyB);skyM.uniforms.n.value=night;scene.fog.color.copy(skyA);clouds.m.material.color.setScalar(1-night*.55);clouds.m.material.emissive.set('#8fa8d0').multiplyScalar(1-night*.75);hemi.intensity=1.9*light;sun.intensity=2.1*light;
  // the camera turns with the student
  roll+=(m.turn*Math.PI/2-roll)*(1-Math.exp(-dt*(CALM?14:7.5)));shake=Math.max(0,shake-dt*1.6);const sh=CALM?0:shake*shake*.5,tall=clamp(1.25/camera.aspect,1,1.7);
  spot(m.s*Math.PI/2,m.x,m.h,m.z,at0);const s=Math.sin(roll),c=Math.cos(roll),px=-c*at0.x+s*at0.y,ph=s*at0.x+c*at0.y+HALF,ka=1-Math.exp(-dt*9);swayX+=(px-swayX)*ka;swayH+=(clamp(ph,-1.5,4)-swayH)*ka;
  camera.up.set(s,c,0);
  if(title){camera.position.set(1.1,-HALF+1.35,m.z+3.5*Math.max(1,1/camera.aspect));camera.lookAt(.1,-HALF+1.12,m.z-1);camera.fov=52}
  else{const want=(tall>1?72:60)+(CALM?0:rush*9);view5+=(want-view5)*(1-Math.exp(-dt*3));camera.fov=view5;spot(roll,swayX*.62+J(sh),2.95+swayH*.32+J(sh),m.z-4.9*Math.sqrt(tall),camera.position);const L=spot(roll,swayX*.72,1.15+swayH*.3,m.z+6);camera.lookAt(L)}
  camera.updateProjectionMatrix();sky.position.copy(camera.position);
  hemi.position.set(s,c,0);sun.target.position.set(s*-HALF,c*-HALF,m.z+(title?-6:0));sun.position.copy(sun.target.position).add(P3.set(s*9+c*2.6,c*9-s*2.6,-3.4));R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),1024],[Math.min(1.5,DPR),512],[Math.min(1.25,DPR),512],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(30*Math.PI/180)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false;
// the rules move in steps of 1/60 s and the screen may not, so the student is drawn between the last two places. On a new side of the hallway the old place means nothing
const PLACE=['x','h','z'],from={s:-1},real={};
function advance(dt){clock+=paused?0:dt;if(title){G.me.z+=6*dt;grow(G)}
  else if(!paused){const I=input();left=Math.min(left+dt,.1);while(left>=1/60-1e-6){for(const q of PLACE)from[q]=G.me[q];from.s=G.me.s;from.g=G;G.step(1/60,I);left-=1/60;I.tap=false}for(const e of G.events.splice(0))happened(e,G);music(G);
    const f=Math.floor(me.ph*2);if(f!==stepPh){stepPh=f;if(G.me.ground&&G.me.board<=0&&G.phase==='run'&&G.me.float<=0)sound('step',90)}}
  const m=G.me,between=!title&&from.g===G&&from.s===m.s&&Math.abs(m.z-from.z)<1.5,k=clamp(left*60);
  if(between)for(const q of PLACE){real[q]=m[q];m[q]=from[q]+(m[q]-from[q])*k}
  draw(G,paused?0:dt,clock);if(between)for(const q of PLACE)m[q]=real[q];if(!title)hud(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
// the start screen: the student jogs toward you down a hallway with a few holes in it
function grow(G){while(G.rows.length*ROW<G.me.z+16){const c=new Uint8Array(LANES*4).map((_,u)=>u>0&&u<4?TILE:noise(G.rows.length*31+u)<.3?HOLE:TILE);G.rows.push({c,path:2,zone:0})}}
function pose(){const g=newGame();g.me.z=100;grow(g);return g}
function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');G=newGame();scraps.length=puffs.length=0;Object.assign(me,{a:0,hit:9,ride:0,air:0,fall:0});roll=swayX=swayH=0;view5=60;beaten=false;beat=0;try{best=HOST?HOST.best||0:+localStorage.hallBest||0}catch(e){best=0}
  const s=styleOf(0);skyA.copy(s.sky[0]);skyB.copy(s.sky[1]);light=1;night=0;for(const k in shown)delete shown[k];G.start();letGo();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');quality(0);const bar=v=>$('bar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});bar(.15);tiles();bar(.3);await student(HOST&&HOST.look);bar(.8);
    // everything is drawn once now, so nothing has to be prepared in the middle of a run
    G=pose();const s=styleOf(0);skyA.copy(s.sky[0]);skyB.copy(s.sky[1]);for(const a of all){a.free(0,-300,0,0,0,0,.01);a.done()}for(const o of[me.board,me.wings,me.bubble,...me.coils])o.visible=true;await programs(R,scene,camera);bar(1);draw(G,.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/hall: stop the clock and step it by hand
if(QS.has('test'))window.HALL={get G(){return G},begin,advance,INPUT,keys,quality,R,scene,camera,me:()=>me,hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier}};
