/* Chess: the board, the pieces, the controls, and matches between two students. The rules and the computer player are in chess-engine.js,
   the library and the students at the table in chess-room.js. The site hands the game everything through window.__chess (see index.html). */
import * as THREE from './three.module.min.js';
import {early,programs,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260630';
import {makeRoom,makePlayer,PALS,LOOK,TOP} from './chess-room.js?v=202612260630';
const OA=window.OAChess,QS=new URLSearchParams(location.search),VER=QS.get('v')||'';
// The site hands the game everything through window.__chess (see index.html).
// Opened on its own, the page is a practice game against the computer.
const B=(()=>{try{return window.parent!==window&&window.parent.__chess||null}catch(e){return null}})();
const MODE=B?B.mode:(QS.get('mode')||'ai');           // 'ai' or 'duel'
const ONLINE=MODE==='duel';
const ME_COLOR=B?B.color:(QS.get('color')==='b'?'b':'w');
const LVL=B&&B.lvl!=null?B.lvl:Math.max(0,Math.min(5,+(QS.get('lvl')??2)));
const BOT=OA.BOTS[LVL];
const CLOCK=B&&B.clockMs||300000,INC=B&&B.incMs!=null?B.incMs:2000;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ============================================================ game state */
const game=new OA.Game();
let over=null,flipped=ME_COLOR==='b',busy=false,hintsLeft=3,takebacks=0;
const opp=ME_COLOR==='w'?'b':'w';

/* ============================================================ 3D scene */
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(38,1,.5,140);scene.background=new THREE.Color('#e9dcc0');

// soft studio reflections, built here (no image files): a dim room with a few bright panels
{const env=new THREE.Scene(),room=new THREE.Mesh(new THREE.BoxGeometry(30,16,30),new THREE.MeshBasicMaterial({color:0x2a3352,side:THREE.BackSide}));env.add(room);
 const panel=(w,h,x,y,z,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 panel(14,4,0,7.5,0,0xffffff,4);panel(6,10,-14,3,4,0xfff1dd,2.2);panel(6,10,14,3,-4,0xbfd6ff,2);panel(20,3,0,2,-14,0xffffff,1.2);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.04).texture;pm.dispose()}
scene.environmentIntensity=.7;scene.add(new THREE.HemisphereLight(0xfff6e8,0x9a7a5c,1.45));
const sun=new THREE.DirectionalLight(0xfff0d6,2.3);sun.position.set(-13,17,7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:2,far:46});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun);
makeRoom(scene);

/* themes: board colours, frame and pieces */
const THEMES=[
 {name:'Walnut',light:'#ead9b6',dark:'#7d4a2a',frame:'#3a2314',frame2:'#5a3a22',txt:'#e8cfa4',grain:1,
  w:{tex:'wood',base:'#efdfc0',rough:.38,clear:.55},k:{tex:'wood',base:'#2a1f1a',rough:.3,clear:.85},felt:0x1f4a2c,darkW:0x3b2a1c,darkB:0x5e4a3a,
  acc:{w:{color:0xd8ae55,metal:1,rough:.28},b:{color:0xd8ae55,metal:1,rough:.28}},hl:'#ffd166'},
 {name:'Marble',light:'#eceef3',dark:'#6b7487',frame:'#1d222c',frame2:'#2c3341',txt:'#c9d1e3',grain:0,marble:1,
  w:{tex:'marble',base:'#fafafa',rough:.16,clear:1},k:{tex:'marble',base:'#25314d',rough:.16,clear:1},felt:0x1b2340,darkW:0x55607a,darkB:0xb8c2d8,
  acc:{w:{color:0xd9e1ee,metal:1,rough:.18},b:{color:0xd9e1ee,metal:1,rough:.18}},hl:'#7dd3fc'},
 {name:'Neon',light:'#2b3556',dark:'#151b31',frame:'#0b0f1e',frame2:'#151c36',txt:'#7cf7e4',grain:0,neon:1,
  w:{color:0xdff7ff,rough:.22,clear:1,em:0x0b4c5c},k:{color:0x3a0f3c,rough:.22,clear:1,em:0x6a0f5a},felt:0x0b0f1e,
  acc:{w:{color:0x5eead4,metal:.3,rough:.3,em:0x5eead4,ei:1.6},b:{color:0xff4fa8,metal:.3,rough:.3,em:0xff4fa8,ei:1.6}},hl:'#5eead4'},
];
let theme=+(localStorage.getItem('oa.chess.theme')||0)%THEMES.length;

// the board top: one canvas, squares plus a frame with the a-h / 1-8 labels
const BW=9.4,BPX=2048,UNIT=BPX/BW;
const boardCv=document.createElement('canvas');boardCv.width=boardCv.height=BPX;
const boardTex=new THREE.CanvasTexture(boardCv);boardTex.colorSpace=THREE.SRGBColorSpace;boardTex.anisotropy=8;
function drawBoard(){
  const T=THEMES[theme],g=boardCv.getContext('2d'),o=(BW-8)/2*UNIT,sq=UNIT;
  const fg=g.createLinearGradient(0,0,BPX,BPX);fg.addColorStop(0,T.frame2);fg.addColorStop(1,T.frame);g.fillStyle=fg;g.fillRect(0,0,BPX,BPX);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let f=0;f<8;f++)for(let k=0;k<8;k++){const x=o+f*sq,y=o+k*sq,light=(f+k)%2===0;g.fillStyle=light?T.light:T.dark;g.fillRect(x,y,sq+.5,sq+.5);
    if(T.grain){g.globalAlpha=.07;for(let i=0;i<14;i++){g.strokeStyle=r()<.5?'#000':'#fff';g.lineWidth=2+r()*4;const yy=y+r()*sq;g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+sq*.3,yy+r()*6-3,x+sq*.7,yy+r()*6-3,x+sq,yy+r()*4-2);g.stroke()}g.globalAlpha=1}
    if(T.marble){g.globalAlpha=light?.12:.18;g.strokeStyle=light?'#9aa3b5':'#c9d0dd';for(let i=0;i<3;i++){g.lineWidth=.6+r()*1.4;g.beginPath();let px=x+r()*sq,py=y;g.moveTo(px,py);for(let j=0;j<6;j++){px+=r()*sq*.3-sq*.15;py+=sq/6;g.lineTo(px,py)}g.stroke()}g.globalAlpha=1}}
  if(T.neon){g.strokeStyle='rgba(94,234,212,.35)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(o+i*sq,o);g.lineTo(o+i*sq,o+8*sq);g.stroke();g.beginPath();g.moveTo(o,o+i*sq);g.lineTo(o+8*sq,o+i*sq);g.stroke()}}
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;g.strokeRect(o-2.5,o-2.5,8*sq+5,8*sq+5);
  g.fillStyle=T.txt;g.font=`${Math.round(UNIT*.34)}px Anton,Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<8;i++){const L='abcdefgh'[i],N=String(8-i);
    g.fillText(L,o+(i+.5)*sq,BPX-o/2);g.save();g.translate(o+(i+.5)*sq,o/2);g.rotate(Math.PI);g.fillText(L,0,0);g.restore();
    g.fillText(N,o/2,o+(i+.5)*sq);g.save();g.translate(BPX-o/2,o+(i+.5)*sq);g.rotate(Math.PI);g.fillText(N,0,0);g.restore()}
  boardTex.needsUpdate=true;
}
drawBoard();
const frameMat=new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:.5,metalness:.05});
const frame=new THREE.Mesh(new THREE.BoxGeometry(BW,.5,BW),[frameMat,frameMat,new THREE.MeshStandardMaterial({map:boardTex,roughness:.55,metalness:0}),frameMat,frameMat,frameMat]);
frame.position.y=-.25;frame.receiveShadow=true;frame.castShadow=true;scene.add(frame);

const sx=sq=>(sq.charCodeAt(0)-97)-3.5,sz=sq=>3.5-(sq.charCodeAt(1)-49);
const sqAt=(x,z)=>{const f=Math.floor(x+4),r=Math.floor(4-z);return f>=0&&f<8&&r>=0&&r<8?'abcdefgh'[f]+(r+1):null};
const ALL=[];for(let r=1;r<=8;r++)for(const f of'abcdefgh')ALL.push(f+r);

/* square highlights, move dots and capture rings (one of each per square, shown as needed) */
const hlGeo=new THREE.PlaneGeometry(1,1),dotGeo=new THREE.CircleGeometry(.15,32),ringGeo=new THREE.RingGeometry(.36,.46,40);
const HL={},DOT={},RING={};
for(const s of ALL){
  const mk=(geo,y)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.5,color:0xffffff}));m.rotation.x=-Math.PI/2;m.position.set(sx(s),y,sz(s));m.visible=false;m.renderOrder=2;scene.add(m);return m};
  HL[s]=mk(hlGeo,.004);DOT[s]=mk(dotGeo,.008);RING[s]=mk(ringGeo,.008)}
// red glow under a king in check
const glowCv=document.createElement('canvas');glowCv.width=glowCv.height=128;{const g=glowCv.getContext('2d'),rg=g.createRadialGradient(64,64,4,64,64,64);rg.addColorStop(0,'rgba(255,60,70,1)');rg.addColorStop(.5,'rgba(255,40,60,.45)');rg.addColorStop(1,'rgba(255,0,40,0)');g.fillStyle=rg;g.fillRect(0,0,128,128)}
const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowCv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
glow.rotation.x=-Math.PI/2;glow.position.y=.012;glow.visible=false;glow.renderOrder=3;scene.add(glow);
// the hint arrow
const arrowMat=new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:.85,depthWrite:false});let arrow=null;
function showArrow(a,b){hideArrow();const dx=sx(b)-sx(a),dz=sz(b)-sz(a),L=Math.hypot(dx,dz)-.15,s=new THREE.Shape();
  s.moveTo(-.09,0);s.lineTo(.09,0);s.lineTo(.09,L-.38);s.lineTo(.24,L-.38);s.lineTo(0,L);s.lineTo(-.24,L-.38);s.lineTo(-.09,L-.38);s.closePath();
  // the shape points along +y; laid flat that is -z, then turned to face the target square
  const m=new THREE.Mesh(new THREE.ShapeGeometry(s),arrowMat);m.rotation.x=-Math.PI/2;m.renderOrder=4;
  arrow=new THREE.Group();arrow.add(m);arrow.position.set(sx(a),.03,sz(a));arrow.rotation.y=Math.atan2(-dx,-dz);scene.add(arrow);req()}
function hideArrow(){if(arrow){scene.remove(arrow);arrow.children[0].geometry.dispose();arrow=null;req()}}

/* ============================================================ pieces (HD)
   Every piece is turned like a real one on a lathe: smooth curves with
   crisp edges where a carver would cut them, a felt pad underneath, and
   carved details (crown points, battlements, the bishop's cut, the knight's
   mane). Parts are merged into a few meshes per piece so 32 pieces stay
   quick on a Chromebook. */
const V2=(r,y)=>new THREE.Vector2(r,y);
// a profile: [r,y] points, smoothed into curves; a point marked 's' is a sharp edge
function prof(pts){const out=[];let run=[];
  const flush=()=>{if(!run.length)return;const v=run.map(p=>V2(p[0],p[1]));
    const seg=v.length>=3?new THREE.SplineCurve(v).getPoints((v.length-1)*4):v;for(const p of seg){const l=out[out.length-1];if(!l||l.distanceTo(p)>1e-4)out.push(p)}};
  for(const p of pts){run.push(p);if(p[2]==='s'){flush();run=[p]}}flush();return out}
const lathe=(pts,seg=40)=>new THREE.LatheGeometry(prof(pts),seg);
// the foot every piece shares: felt line, a bold base, a cove and a bead
const FOOT=R=>[[0,.022],[R,.022,'s'],[R*1.0,.06],[R*.985,.078,'s'],[R*.905,.092],[R*.885,.112,'s'],[R*.935,.128],[R*.93,.152,'s'],[R*.8,.172,'s'],[R*.76,.2]];
// merge many parts into one geometry (position, normal, uv)
function merge(parts){const P=[],N=[],U=[];
  for(const {geo,m} of parts){const g=(geo.index?geo.toNonIndexed():geo.clone());g.applyMatrix4(m);if(!g.attributes.normal)g.computeVertexNormals();
    const pa=g.attributes.position.array,na=g.attributes.normal.array;for(let i=0;i<pa.length;i++){P.push(pa[i]);N.push(na[i])}
    const uv=g.attributes.uv,n=g.attributes.position.count;for(let i=0;i<n;i++)U.push(uv?uv.getX(i):0,uv?uv.getY(i):0);g.dispose()}
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  out.computeBoundingSphere();return out}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new THREE.Matrix4();m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),s instanceof THREE.Vector3?s:new THREE.Vector3(s,s,s));return m};
// a ring of small beads (used on collars and crowns)
const beads=(list,n,r,y,size,kind='body')=>{const g=new THREE.SphereGeometry(size,8,6);for(let k=0;k<n;k++){const a=k*Math.PI*2/n;list.push({geo:g,m:M4(Math.sin(a)*r,y,Math.cos(a)*r),k:kind})}};
// The knight's head is sculpted as a smooth tube that follows the line of the
// neck up over the poll and down to the muzzle, with a changing oval cross
// section (wide chest, slim neck, broad cheeks, narrow nose).
function loft(spine,rad,rings=56,segs=28){
  const curve=new THREE.CatmullRomCurve3(spine.map(p=>new THREE.Vector3(p[0],p[1],0)),false,'centripetal');
  const pos=[],idx=[],side=new THREE.Vector3(0,0,1),tan=new THREE.Vector3(),up=new THREE.Vector3(),c=new THREE.Vector3();
  for(let i=0;i<=rings;i++){const t=i/rings;curve.getPointAt(t,c);curve.getTangentAt(t,tan);up.crossVectors(side,tan).normalize();const [a,b]=rad(t);
    for(let j=0;j<segs;j++){const th=j/segs*Math.PI*2;pos.push(c.x+up.x*Math.cos(th)*a,c.y+up.y*Math.cos(th)*a,Math.sin(th)*b)}}
  for(let i=0;i<rings;i++)for(let j=0;j<segs;j++){const a=i*segs+j,b=i*segs+(j+1)%segs,c2=a+segs,d=b+segs;idx.push(a,b,c2,b,d,c2)}
  // round end cap on the nose
  const tip=pos.length/3;curve.getPointAt(1,c);curve.getTangentAt(1,tan);pos.push(c.x+tan.x*.012,c.y+tan.y*.012,0);
  for(let j=0;j<segs;j++){const a=rings*segs+j,b=rings*segs+(j+1)%segs;idx.push(a,tip,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const uv=[];for(let i=0;i<=rings;i++)for(let j=0;j<segs;j++)uv.push(j/segs,i/rings);uv.push(0,1);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return{g,curve}}
const sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
function knightHead(){
  // spine: up the neck (leaning back a little), over the poll, down the face to the nose
  const spine=[[-.02,.27],[-.05,.45],[-.04,.62],[.01,.77],[.09,.86],[.19,.84],[.28,.77],[.35,.70],[.375,.665]];
  // [front-back half size, side half size] along the spine
  const rad=t=>{
    const neck=[.205-.07*sm(0,.4,t),.16-.045*sm(0,.4,t)];
    const head=sm(.42,.55,t),nose=sm(.62,1,t);
    let a=neck[0]*(1-head)+.125*head,b=neck[1]*(1-head)+.112*head;   // the skull
    a=a*(1-nose)+.088*nose;b=b*(1-nose)+.08*nose;                     // narrowing to the muzzle
    const end=sm(.94,1,t);a*=1-end*.55;b*=1-end*.45;                  // rounded nose
    const cheek=Math.exp(-Math.pow((t-.56)/.06,2))*.03;b+=cheek;a+=cheek*.6;
    return[a,b]};
  return loft(spine,rad).g;
}
function pieceParts(t){
  const L=[];const add=(geo,m=M4(),k='body')=>L.push({geo,m,k});
  const R={p:.31,r:.35,n:.35,b:.33,q:.37,k:.37}[t];
  if(t==='p'){add(lathe([...FOOT(R),[.2,.235,'s'],[.175,.3],[.145,.4],[.128,.465,'s'],[.205,.49],[.215,.51],[.205,.53,'s'],[.12,.55,'s'],[.105,.58],[0,.6]]));
    add(new THREE.SphereGeometry(.168,32,20),M4(0,.735,0))}
  if(t==='r'){add(lathe([...FOOT(R),[.265,.235,'s'],[.25,.29],[.258,.305],[.25,.32,'s'],[.235,.45],[.228,.6],[.232,.625,'s'],[.29,.665],[.305,.7,'s'],[.305,.88,'s'],[.228,.88,'s'],[.228,.83,'s'],[0,.83]]));
    // battlements: six merlons with gaps between
    for(let k=0;k<6;k++){const a0=k*Math.PI/3+.12,a1=a0+Math.PI/3-.24,sh=new THREE.Shape();sh.absarc(0,0,.305,a0,a1,false);sh.absarc(0,0,.228,a1,a0,true);
      add(new THREE.ExtrudeGeometry(sh,{depth:.095,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:5}),M4(0,.88,0,-Math.PI/2))}
    // arrow slits, and a carved band of stones
    for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;add(new THREE.BoxGeometry(.03,.12,.012),M4(Math.sin(a)*.236,.47,Math.cos(a)*.236,0,a),'dark')}
    add(new THREE.TorusGeometry(.233,.012,6,40),M4(0,.6,0,Math.PI/2))}
  if(t==='n'){add(lathe([...FOOT(R),[.262,.235,'s'],[.25,.27],[.23,.295,'s'],[.2,.31],[0,.325]]));
    add(knightHead());
    // mane: carved locks down the back of the neck, and a forelock between the ears
    const lock=new THREE.SphereGeometry(1,14,10);
    const mane=[[-.02,.9,.07],[-.075,.86,.075],[-.12,.8,.08],[-.155,.73,.08],[-.18,.65,.08],[-.2,.57,.078],[-.215,.49,.075],[-.225,.41,.07],[-.225,.34,.065]];
    mane.forEach(([x,y,r],i)=>add(lock,M4(x,y,0,0,0,.55-i*.12,new THREE.Vector3(r*.8,r*1.1,r*.62))));
    add(lock,M4(.07,.93,0,0,0,-.5,new THREE.Vector3(.06,.035,.05)));
    // ears, eyes with brows, flared nostrils, the jaw and the line of the mouth
    const ear=new THREE.ConeGeometry(.04,.14,10);add(ear,M4(.03,.98,.055,-.2,0,.25));add(ear,M4(.03,.98,-.055,.2,0,.25));
    const eye=new THREE.SphereGeometry(.027,10,8);add(eye,M4(.17,.835,.112),'dark');add(eye,M4(.17,.835,-.112),'dark');
    add(lock,M4(.165,.86,.1,0,0,-.25,new THREE.Vector3(.05,.018,.03)));add(lock,M4(.165,.86,-.1,0,0,-.25,new THREE.Vector3(.05,.018,.03)));
    add(lock,M4(.36,.705,.05,0,0,0,new THREE.Vector3(.03,.03,.025)));add(lock,M4(.36,.705,-.05,0,0,0,new THREE.Vector3(.03,.03,.025)));
    const nos=new THREE.SphereGeometry(.016,12,8);add(nos,M4(.385,.7,.046),'dark');add(nos,M4(.385,.7,-.046),'dark');
    add(lock,M4(.1,.73,0,0,0,.3,new THREE.Vector3(.09,.075,.1)));}
  if(t==='b'){add(lathe([...FOOT(R),[.215,.235,'s'],[.175,.36],[.14,.55],[.118,.72,'s'],[.205,.75],[.222,.775],[.205,.8,'s'],[.125,.82,'s'],[.11,.85],[.15,.9],[.182,.97],[.19,1.02],[.175,1.09],[.13,1.16],[.065,1.225],[.03,1.245,'s'],[.04,1.26],[0,1.27]]));
    beads(L,14,.21,.775,.018,'accent');
    add(new THREE.SphereGeometry(.058,16,12),M4(0,1.31,0),'accent');
    // the bishop's cut: a thin band shaped like the mitre itself, tilted across it
    {const m=new THREE.Matrix4().makeTranslation(0,1.04,0).multiply(new THREE.Matrix4().makeRotationZ(.55)).multiply(new THREE.Matrix4().makeScale(.2,1.0,1.02)).multiply(new THREE.Matrix4().makeTranslation(0,-1.04,0));
     add(lathe([[0,.9],[.15,.9],[.182,.97],[.19,1.02],[.175,1.09],[.13,1.16],[.08,1.2],[0,1.21]],20),m,'dark')}}
  if(t==='q'){add(lathe([...FOOT(R),[.245,.24,'s'],[.2,.38],[.16,.6],[.135,.85,'s'],[.225,.885],[.24,.915],[.225,.945,'s'],[.14,.97,'s'],[.145,1.0],[.19,1.08],[.245,1.17,'s'],[.205,1.17,'s'],[.19,1.14],[.13,1.18],[.07,1.25],[0,1.27]]));
    beads(L,16,.236,.915,.018,'accent');
    const pt=new THREE.ConeGeometry(.032,.1,8);for(let k=0;k<10;k++){const a=k*Math.PI/5;add(pt,M4(Math.sin(a)*.225,1.215,Math.cos(a)*.225));add(new THREE.SphereGeometry(.026,8,6),M4(Math.sin(a)*.225,1.275,Math.cos(a)*.225),'accent')}
    add(new THREE.SphereGeometry(.07,16,12),M4(0,1.33,0),'accent')}
  if(t==='k'){add(lathe([...FOOT(R),[.25,.24,'s'],[.205,.4],[.17,.65],[.142,.92,'s'],[.232,.955],[.248,.985],[.232,1.015,'s'],[.15,1.04,'s'],[.16,1.08],[.21,1.18],[.235,1.26,'s'],[.19,1.27,'s'],[.17,1.3],[.11,1.35],[0,1.37]]));
    beads(L,16,.244,.985,.018,'accent');beads(L,12,.226,1.255,.02,'accent');
    add(new THREE.SphereGeometry(.055,16,12),M4(0,1.4,0),'accent');
    const cs=new THREE.Shape();const w=.035,h=.15,a=.1;cs.moveTo(-w,0);cs.lineTo(w,0);cs.lineTo(w,h-w*2);cs.lineTo(a,h-w*2);cs.lineTo(a,h);cs.lineTo(w,h);cs.lineTo(w,h+.07);cs.lineTo(-w,h+.07);cs.lineTo(-w,h);cs.lineTo(-a,h);cs.lineTo(-a,h-w*2);cs.lineTo(-w,h-w*2);cs.closePath();
    add(new THREE.ExtrudeGeometry(cs,{depth:.05,bevelEnabled:true,bevelThickness:.014,bevelSize:.012,bevelSegments:2}),M4(0,1.43,-.025),'accent')}
  // one merged geometry per material
  const out={};for(const k of['body','accent','dark','felt']){const ps=L.filter(x=>x.k===k);if(ps.length)out[k]=merge(ps)}
  return out;
}
const PARTS={};for(const t of'prnbqk')PARTS[t]=pieceParts(t);
/* surface textures made on the fly: wood grain, marble veins (colour + bump) */
function surfTex(kind,base,seed){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
  let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  if(kind==='wood'){for(let i=0;i<90;i++){const x=r()*512,w=.6+r()*2.4;g.strokeStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${.04+r()*.07})`;g.lineWidth=w;g.beginPath();g.moveTo(x,0);for(let y=0;y<=512;y+=32)g.lineTo(x+Math.sin(y/90+i)*6+r()*2,y);g.stroke()}}
  if(kind==='marble'){for(let i=0;i<14;i++){g.strokeStyle=`rgba(${base==='#fafafa'?'120,130,150':'210,220,240'},${.12+r()*.22})`;g.lineWidth=.6+r()*2.2;g.beginPath();let x=r()*512,y=0;g.moveTo(x,y);while(y<512){x+=(r()-.5)*60;y+=20+r()*30;g.lineTo(x,y)}g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,1);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const MATS={w:null,b:null},ACC={w:null,b:null},DARK={w:null,b:null},FELT=new THREE.MeshStandardMaterial({color:0x1f4a2c,roughness:1});
function makeMats(){const T=THEMES[theme];
  for(const c of['w','b']){const d=c==='w'?T.w:T.k;
    const m=MATS[c]||(MATS[c]=new THREE.MeshPhysicalMaterial());
    if(m.map){m.map.dispose();m.map=null}if(m.bumpMap){m.bumpMap=null}
    if(d.tex){const tx=surfTex(d.tex,d.base,c==='w'?11:29);m.map=tx;m.bumpMap=tx;m.bumpScale=.6;m.color.set(0xffffff)}else m.color.set(d.color);
    m.roughness=d.rough;m.clearcoat=d.clear;m.clearcoatRoughness=.12;m.metalness=0;m.sheen=d.sheen||0;m.emissive.set(d.em||0);m.envMapIntensity=1.25;m.needsUpdate=true;
    const a=ACC[c]||(ACC[c]=new THREE.MeshPhysicalMaterial());const ad=T.acc[c];a.color.set(ad.color);a.metalness=ad.metal;a.roughness=ad.rough;a.emissive.set(ad.em||0);a.emissiveIntensity=ad.ei||1;a.clearcoat=.6;a.envMapIntensity=1.4;a.needsUpdate=true;
    const k=DARK[c]||(DARK[c]=new THREE.MeshStandardMaterial());k.color.set(c==='w'?(T.darkW||0x2a2420):(T.darkB||0x9a9aa6));k.roughness=.5;k.emissive.set(T.neon?(c==='w'?0x0a5a66:0x7a1060):0);k.needsUpdate=true}
  FELT.color.set(T.felt||0x1f4a2c);frameMat.color.set(T.frame)}
makeMats();
// a soft dark patch under each piece, so it sits on the board instead of floating
const aoCv=document.createElement('canvas');aoCv.width=aoCv.height=128;{const g=aoCv.getContext('2d'),rg=g.createRadialGradient(64,64,10,64,64,64);rg.addColorStop(0,'rgba(0,0,0,.75)');rg.addColorStop(.55,'rgba(0,0,0,.35)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,128,128)}
const aoTex=new THREE.CanvasTexture(aoCv),aoGeo=new THREE.PlaneGeometry(1,1);
const pieces={};// square -> group
function makePiece(c,t){const g=new THREE.Group(),P=PARTS[t];
  const mats={body:MATS[c],accent:ACC[c],dark:DARK[c],felt:FELT};
  for(const k in P){const m=new THREE.Mesh(P[k],mats[k]);m.castShadow=k==='body';m.receiveShadow=true;g.add(m)}
  const ao=new THREE.Mesh(aoGeo,new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,opacity:.6}));ao.rotation.x=-Math.PI/2;ao.position.y=.003;ao.scale.setScalar(.95);ao.renderOrder=1;g.add(ao);
  // knights look ahead and a little to the side, so you see their profile
  if(t==='n')g.rotation.y=c==='w'?Math.PI/2-1.05:-Math.PI/2-1.05;g.userData={c,t,ao};return g}
function place(g,sq){g.position.set(sx(sq),0,sz(sq));g.userData.sq=sq}
function syncBoard(){for(const s in pieces){scene.remove(pieces[s]);delete pieces[s]}for(const c of'wb'){took[c].forEach(g=>scene.remove(g));took[c].length=0}
  game.caps.forEach(q=>{if(q){const c=q&8?'b':'w',g=makePiece(c,' pnbrqk'[q&7]);scene.add(g);toSide(g);const a=anims.pop();a.fn(1)}});
  for(const s of ALL){const p=game.at(s);if(p){const g=makePiece(p.c,p.t);place(g,s);scene.add(g);pieces[s]=g}}req()}

/* ============================================================ animation */
const anims=[],req=()=>{};   // every frame is drawn, so nobody has to ask for one any more; tests still call it
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(dur,fn,done){anims.push({t:0,dur,fn,done});req()}
function animMove(g,to,knight,cb){const x0=g.position.x,z0=g.position.z,x1=sx(to),z1=sz(to),d=Math.hypot(x1-x0,z1-z0),h=knight?.9:Math.min(.55,.15+d*.08);
  tween(.22+Math.min(.28,d*.045),k=>{const e=ease(k);g.position.set(x0+(x1-x0)*e,Math.sin(Math.PI*e)*h,z0+(z1-z0)*e)},()=>{g.position.y=0;tick(cb)});g.userData.sq=to}
const tick=cb=>cb&&cb();
// a captured piece bursts into shards
const parts=[];
// a taken piece hops to the side of the table, to the player who took it
function toSide(g){const c=g.userData.c,n=took[c].length,s=c==='w'?-1:1,x0=g.position.x,y0=g.position.y,z0=g.position.z,x=-s*(5.75+Math.floor(n/8)*.95),z=s*(4-(n%8)*.95);took[c].push(g);tween(.5,k=>{const e=ease(k);g.position.set(x0+(x-x0)*e,y0+(TOP-y0)*e+Math.sin(Math.PI*k)*1.9,z0+(z-z0)*e)});return g}
const took={w:[],b:[]};
function ring(x,z,color){const m=new THREE.Mesh(new THREE.RingGeometry(.3,.38,48),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);scene.add(m);tween(.6,k=>{const s=1+k*2.4;m.scale.set(s,s,s);m.material.opacity=1-k},()=>{scene.remove(m);m.geometry.dispose()})}
// confetti for a win
function confetti(){const cols=[0xffd166,0x5eead4,0xff6b7a,0x7dd3fc,0xc4b5fd,0xffffff],geo=new THREE.PlaneGeometry(.12,.2);
  for(let i=0;i<160;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:cols[i%cols.length],side:THREE.DoubleSide,transparent:true}));
    m.position.set((Math.random()-.5)*9,6+Math.random()*5,(Math.random()-.5)*9);parts.push({m,v:new THREE.Vector3((Math.random()-.5)*1.5,-1.2-Math.random()*1.5,(Math.random()-.5)*1.5),r:new THREE.Vector3(Math.random()*6,Math.random()*6,Math.random()*6),life:4.5+Math.random()*2,age:0,flutter:Math.random()*6});scene.add(m)}req()}
function stepParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;
  if(p.shard){p.v.y-=9.8*dt;p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.05){p.m.position.y=.05;p.v.y*=-.35;p.v.x*=.6;p.v.z*=.6}}
  else{p.m.position.addScaledVector(p.v,dt);p.m.position.x+=Math.sin(p.age*3+p.flutter)*dt*.6}
  p.m.rotation.x+=p.r.x*dt;p.m.rotation.y+=p.r.y*dt;p.m.rotation.z+=p.r.z*dt;
  const left=p.life-p.age;p.m.material.opacity=Math.min(1,left/.4);
  if(left<=0||p.m.position.y<-1){scene.remove(p.m);p.m.material.dispose();parts.splice(i,1)}}}
let shake=0;

/* ============================================================ camera */
const camS={th:flipped?Math.PI:0,ph:.8,d:15,y:0,h:0},camT={...camS};let topView=false,BASE_PH=.8,BASE_D=15,BASE_Y=0,resized=false,orbit=null,shown=0;
function setView(){const base=flipped?Math.PI:0;camT.th=base+Math.round((camT.th-base)/(Math.PI*2))*Math.PI*2;camT.ph=topView?.02:BASE_PH;camT.d=topView?TOP_D:BASE_D;camT.y=topView?TOP_Y:BASE_Y;camT.h=0;$('bView').title=topView?'3D view':'Top view';$('bView').setAttribute('aria-pressed',topView);$('viewbtns').classList.toggle('row',row&&topView);req()}
let TOP_D=15,TOP_Y=0,row=false;
function placeCam(){if(window.__camLook){const L=window.__camLook;cam.position.set(...L.p);cam.up.set(0,1,0);cam.lookAt(...L.t);return}const sp=Math.sin(camS.ph),z=-camS.y*Math.cos(camS.th),x=-camS.y*Math.sin(camS.th);
  cam.position.set(x+camS.d*sp*Math.sin(camS.th)+(Math.random()-.5)*shake,camS.h+camS.d*Math.cos(camS.ph)+(Math.random()-.5)*shake,z+camS.d*sp*Math.cos(camS.th));
  cam.up.set(0,1,0);if(camS.ph<.05)cam.up.set(-Math.sin(camS.th),0,-Math.cos(camS.th));cam.lookAt(x,camS.h,z)}
// how far away the camera has to be for the whole board (and, where there is room, the other student's face) to be in the picture
const fit=new THREE.PerspectiveCamera(38,1,.5,140);
function fitD(ph,y,asp,pts){let lo=8,hi=70;for(let i=0;i<18;i++){const d=(lo+hi)/2;fit.aspect=asp;fit.updateProjectionMatrix();fit.position.set(0,d*Math.cos(ph),-y+d*Math.sin(ph));fit.up.set(0,ph<.05?0:1,ph<.05?-1:0);fit.lookAt(0,0,-y);fit.updateMatrixWorld();const ok=pts.every(p=>{const v=p.clone().project(fit);return Math.abs(v.x)<=.97&&Math.abs(v.y)<=.965});if(ok)hi=d;else lo=d}return hi}
const EDGE=[[-4.8,0,4.8],[4.8,0,4.8],[-4.8,0,-4.8],[4.8,0,-4.8],[-3.5,1.2,-3.5],[3.5,1.2,-3.5]].map(p=>new THREE.Vector3(...p));
function resize(){const r=$('stage').getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),asp=w/h;renderer.setSize(w,h,false);cam.aspect=asp;cam.fov=38;cam.updateProjectionMatrix();
  // on a low picture the board comes first; elsewhere the student on the other side is seen as well
  const face=h>330;BASE_PH=face?(asp<1?.74:.86):.72;{const pts=face?[...EDGE,new THREE.Vector3(0,asp<1?8:8.7,-6.85)]:EDGE;BASE_D=99;for(let y=0;y<=5;y+=.25){const d=fitD(BASE_PH,y,asp,pts);if(d<BASE_D-.05){BASE_D=d;BASE_Y=y}}}TOP_D=fitD(.02,0,asp,EDGE.slice(0,4));TOP_Y=0;
  // from above, where there is no room for the buttons beside the board, they go in a row over it
  const size=Math.min(w,h)*.97;row=(w-size)/2<58;if(row){const small=Math.min(size,h-54);TOP_D*=size/small;TOP_Y=Math.max(0,47-(h-small)/2)*9.6/small}$('viewbtns').classList.toggle('row',row&&topView);
  if(!orbit){camT.ph=topView?.02:BASE_PH;camT.d=topView?TOP_D:BASE_D;camT.y=topView?TOP_Y:BASE_Y}if(!resized){Object.assign(camS,{d:camT.d*1.25,ph:1.22,y:camT.y+1.5,th:camT.th+1.5});resized=true}req()}
addEventListener('resize',resize);new ResizeObserver(resize).observe($('stage'));

/* ============================================================ sound (made on the fly, no files) */
let AC=null,soundOn=localStorage.getItem('oa.chess.sound')!=='0';
const ac=()=>{if(!AC)try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume();return AC};
function knock(f=180,dur=.09,vol=.5,noise=.6){if(!soundOn)return;const a=ac();if(!a)return;const t=a.currentTime;
  const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur*1.6);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur*2);
  const n=a.createBufferSource(),buf=a.createBuffer(1,a.sampleRate*.05,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*9;const ng=a.createGain();ng.gain.value=vol*noise;n.buffer=buf;n.connect(bp).connect(ng).connect(a.destination);n.start(t)}
function tone(fs,dur=.12,type='triangle',vol=.18){if(!soundOn)return;const a=ac();if(!a)return;fs.forEach((f,i)=>{const t=a.currentTime+i*dur*.8,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur*1.8);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur*2)})}
const SND={move:()=>knock(190,.08,.45),cap:()=>{knock(120,.12,.6,1.2);setTimeout(()=>knock(260,.05,.25),40)},castle:()=>{knock(190,.07,.4);setTimeout(()=>knock(170,.07,.4),110)},
  check:()=>tone([660,880],.09,'square',.08),win:()=>tone([523,659,784,1047],.14,'triangle',.2),lose:()=>tone([392,330,262],.2,'sine',.18),draw:()=>tone([440,440],.16,'sine',.14),tick:()=>knock(1400,.02,.08,.2),bad:()=>tone([150],.12,'sawtooth',.05)};

/* ============================================================ the side panel */
const GLYPH={w:{p:'♙',n:'♘',b:'♗',r:'♖',q:'♕',k:'♔'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}};
const meInfo=B&&B.me||{name:'You',elo:800};
const oppInfo=ONLINE?(B.opp||{name:'Opponent',elo:800}):{name:BOT.name,elo:BOT.elo,bot:true,title:BOT.title};
function cardHTML(info,color,isMe){
  const av=info.svg||(info.bot?`<img src="art/chess/bot-${LVL}.webp" alt="">`:`<span>${GLYPH[color].k}</span>`);
  return`<div class="av">${av}</div><div class="nm" title="${esc(info.name)}">${esc(info.name)}</div><div class="sub"><i class="side s${color}" title="${color==='w'?'White':'Black'}"></i><span class="word">${color==='w'?'White':'Black'} · </span><b>${info.elo||800}</b></div><div class="clk${ONLINE?'':' off'}" id="clk${color}">5:00</div><div class="caps" id="caps${color}"></div>`}
$('cOpp').innerHTML=cardHTML(oppInfo,opp,false);$('cMe').innerHTML=cardHTML(meInfo,ME_COLOR,true);
function renderCaps(){const lost={w:[],b:[]};game.caps.forEach(c=>{if(c){const col=c&8?'b':'w',t=' pnbrqk'[c&7];lost[col].push(t)}});
  const ord='qrbnp',d=game.materialDiff();
  for(const col of['w','b']){const taken=lost[col==='w'?'b':'w'].sort((a,b)=>ord.indexOf(a)-ord.indexOf(b));const adv=col==='w'?d:-d;
    const el=$('caps'+col);if(el)el.innerHTML=taken.map(t=>GLYPH[col==='w'?'b':'w'][t]).join('')+(adv>0?`<i>+${adv}</i>`:'')}}
function renderMoves(){const S=game.sans,el=$('moves');if(!S.length){el.innerHTML=`<div class="empty">${ONLINE?'White moves first.':'Your game starts here.'}</div>`;return}
  let h='';for(let i=0;i<S.length;i+=2)h+=`<div class="r"><span class="n">${i/2+1}.</span><span class="${i===S.length-1?'cur':''}">${esc(S[i])}</span><span class="${i+1===S.length-1?'cur':''}">${esc(S[i+1]||'')}</span></div>`;
  el.innerHTML=h;el.scrollTop=el.scrollHeight}
function renderTurn(){const t=game.turn();$('cMe').classList.toggle('turn',!over&&t===ME_COLOR);$('cOpp').classList.toggle('turn',!over&&t===opp)}
function renderCtrl(){
  const el=$('ctrl');
  if(over){el.innerHTML='';return}
  if(ONLINE)el.innerHTML=`<button class="b" id="cDraw" ${game.moves.length<2||drawCool()?'disabled':''}>Offer draw</button><button class="b warn" id="cResign">Resign</button>`;
  else el.innerHTML=`<button class="b" id="cHint" ${hintsLeft&&!busy?'':'disabled'}>Hint · ${hintsLeft}</button>${LVL<=2?`<button class="b" id="cBack" ${game.moves.length&&!busy?'':'disabled'}>Take back</button>`:''}<button class="b warn" id="cResign">Resign</button>`;
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
  on('cResign',()=>confirmBox('Resign this game?',ONLINE?'It counts as a loss.':'It counts as a loss against '+BOT.name+'.','Resign',()=>resign()));
  on('cDraw',offerDraw);on('cHint',hint);on('cBack',takeBack);
}
function refresh(){renderMoves();renderCaps();renderTurn();renderCtrl();showMarks()}
let bannerT=0;function banner(txt,cls=''){const b=$('banner');b.textContent=txt;b.className='show '+cls;clearTimeout(bannerT);bannerT=setTimeout(()=>b.className='',1700)}
function confirmBox(title,txt,yes,fn){const o=$('offer');o.innerHTML=`<b>${esc(title)}</b><div class="sub" style="margin-top:4px">${esc(txt)}</div><div class="row"><button class="b warn" id="okY">${esc(yes)}</button><button class="b" id="okN">Keep playing</button></div>`;o.classList.remove('hide');
  $('okY').onclick=()=>{o.classList.add('hide');fn()};$('okN').onclick=()=>o.classList.add('hide')}

/* ============================================================ highlights */
let sel=null,legalNow=[],lastMove=null,hover=null;
function showMarks(){
  const T=THEMES[theme];for(const s of ALL){HL[s].visible=false;DOT[s].visible=false;RING[s].visible=false}
  if(lastMove)for(const s of[lastMove.from,lastMove.to]){HL[s].visible=true;HL[s].material.color.set(T.hl);HL[s].material.opacity=.32}
  if(sel){HL[sel].visible=true;HL[sel].material.color.set('#5eead4');HL[sel].material.opacity=.5;
    for(const m of legalNow.filter(m=>m.from===sel)){const tgt=m.to;if(game.at(tgt)||m.ep){RING[tgt].visible=true;RING[tgt].material.color.set('#5eead4');RING[tgt].material.opacity=.75}else{DOT[tgt].visible=true;DOT[tgt].material.color.set('#0d1b2a');DOT[tgt].material.opacity=.38}}}
  if(hover&&hover!==sel&&!dragging){const p=game.at(hover);if(p&&p.c===ME_COLOR&&myTurn()){HL[hover].visible=true;HL[hover].material.color.set('#ffffff');HL[hover].material.opacity=.14}}
  const chk=!over||over.reason==='checkmate'?game.inCheck():false;glow.visible=chk;if(chk){const k=game.kingSq(game.turn());glow.position.x=sx(k);glow.position.z=sz(k)}
  req()}

/* ============================================================ input */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
function pointer(e){const r=cv.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam)}
function squareUnder(e){pointer(e);
  // a tall piece can stand in front of the square behind it: try the pieces first
  const hits=ray.intersectObjects(Object.values(pieces),true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.sq)o=o.parent;if(o&&o.userData.sq)return o.userData.sq}
  plane.constant=0;if(!ray.ray.intersectPlane(plane,hit))return null;return sqAt(hit.x,hit.z)}
const myTurn=()=>!over&&!busy&&game.turn()===ME_COLOR&&(!ONLINE||net.ready);
let dragging=null,downAt=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{ac();cv.setPointerCapture(e.pointerId);downAt={x:e.clientX,y:e.clientY,t:performance.now()};
  const sq=e.button===0?squareUnder(e):null,p=sq&&game.at(sq);
  if(e.button===0&&sq&&myTurn()&&p&&p.c===ME_COLOR){select(sq);dragging={sq,g:pieces[sq],moved:false};return}
  if(e.button===0&&sq&&sel&&legalNow.some(m=>m.from===sel&&m.to===sq)){tryMove(sel,sq);return}
  if(e.button===0&&sq){sel=null;showMarks()}
  orbit={x:e.clientX,y:e.clientY,th:camT.th,ph:camT.ph}});
cv.addEventListener('pointermove',e=>{
  if(dragging){const dx=e.clientX-downAt.x,dy=e.clientY-downAt.y;if(!dragging.moved&&Math.hypot(dx,dy)<6)return;dragging.moved=true;pointer(e);plane.constant=-.45;
    if(ray.ray.intersectPlane(plane,hit)){dragging.g.position.set(Math.max(-4.3,Math.min(4.3,hit.x)),.45,Math.max(-4.3,Math.min(4.3,hit.z)));plane.constant=0;ray.ray.intersectPlane(plane,hit);const s=sqAt(hit.x,hit.z);if(s!==hover){hover=s;showMarks()}req()}plane.constant=0;return}
  if(orbit){const dx=e.clientX-orbit.x,dy=e.clientY-orbit.y;if(Math.hypot(dx,dy)>4){topView=false;$('bView').setAttribute('aria-pressed',false);camT.th=orbit.th-dx*.006;camT.ph=Math.max(.02,Math.min(1.15,orbit.ph-dy*.005));req()}return}
  if(e.pointerType==='mouse'){const s=squareUnder(e);if(s!==hover){hover=s;showMarks();cv.style.cursor=s&&myTurn()&&(game.at(s)?.c===ME_COLOR||(sel&&legalNow.some(m=>m.from===sel&&m.to===s)))?'pointer':'default'}}});
cv.addEventListener('pointerup',e=>{
  if(dragging){const d=dragging;dragging=null;
    if(d.moved){pointer(e);plane.constant=0;const s=ray.ray.intersectPlane(plane,hit)?sqAt(hit.x,hit.z):null;
      if(s&&legalNow.some(m=>m.from===d.sq&&m.to===s)){tryMove(d.sq,s,true);return}
      animMove(d.g,d.sq,false);d.g.userData.sq=d.sq}
    return}
  orbit=null});
cv.addEventListener('wheel',e=>{e.preventDefault();camT.d=Math.max(10,Math.min(30,camT.d*(1+Math.sign(e.deltaY)*.08)));req()},{passive:false});
function select(sq){sel=sq;legalNow=game.legal();showMarks()}

function tryMove(from,to,dropped){
  const opts=legalNow.filter(m=>m.from===from&&m.to===to);if(!opts.length)return;
  if(opts.length>1){// promotion: ask which piece
    const pr=$('promo'),row=pr.querySelector('.row');row.innerHTML=['q','r','b','n'].map(t=>`<button data-t="${t}" title="${{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[t]}">${GLYPH[ME_COLOR][t]}</button>`).join('');pr.classList.remove('hide');
    if(dropped){const g=pieces[from];g.position.set(sx(to),0,sz(to))}
    row.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;pr.classList.add('hide');playMove(from+to+b.dataset.t,true,!!dropped)};return}
  playMove(opts[0].uci,true,!!dropped);
}

/* ============================================================ playing a move */
function playMove(uci,mine,dropped){
  if(over)return false;let after,hand=false;for(const c in men)men[c].finish();if(over)return false;   // a hand still on its way puts its piece down first
  if(mine&&ONLINE&&!netBeforeMove())return false;
  const info=game.move(uci);if(!info)return false;
  const by=mine?!dropped&&men[ME_COLOR]&&men[ME_COLOR].fade>.5?men[ME_COLOR]:null:camS.ph<.4?null:men[opp];for(const a of anims.splice(0)){a.fn(1);a.done&&a.done()}
  sel=null;hideArrow();lastMove=info;
  const g=pieces[info.from];delete pieces[info.from];
  const cg=info.cap&&pieces[info.capSq];if(cg){delete pieces[info.capSq];if(!by)setTimeout(()=>{toSide(cg);ring(sx(info.capSq),sz(info.capSq),0xffd166)},dropped?0:140)}
  const land=()=>{
    if(info.promo){scene.remove(g);const ng=makePiece(info.piece&8?'b':'w',info.promo);place(ng,info.to);ng.scale.setScalar(.01);scene.add(ng);pieces[info.to]=ng;
      tween(.4,k=>{const s=.01+ease(k)*.99;ng.scale.setScalar(s)});ring(sx(info.to),sz(info.to),0xffd166);banner('Promoted to a '+{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[info.promo]+'!','gold')}
    if(by&&cg){toSide(cg);ring(sx(info.capSq),sz(info.capSq),0xffd166)}
    if(by)after();req()};
  if(g){pieces[info.to]=g;if(dropped){place(g,info.to);g.position.y=0;land()}else if(by){hand=true;g.userData.sq=info.to;by.move(V3(sx(info.from),0,sz(info.from)),V3(sx(info.to),0,sz(info.to)),TIP[g.userData.t],g.userData.t==='n'?1.5:cg?1.3:.8,ONLINE,(x,y,z)=>{g.position.set(x,y,z)},land)}else animMove(g,info.to,g.userData.t==='n',land)}
  if(info.rook){const r=pieces[info.rook[0]];delete pieces[info.rook[0]];if(r){pieces[info.rook[1]]=r;setTimeout(()=>animMove(r,info.rook[1],false),120)}}
  const st=game.status();
  if(mine&&ONLINE)netAfterMove();
  if(!ONLINE&&B&&B.progress)try{B.progress(game.moves.slice(),ME_COLOR)}catch(e){}
  after=()=>{
    react(info,mine);
    if(info.check){SND.check();shake=.06}else if(info.cap)SND.cap();else if(info.castle)SND.castle();else SND.move();
    if(!st.over){if(info.check)banner('Check!','chk');else if(info.castle)banner('Castled');else if(info.ep)banner('En passant!','gold');
      else if(info.cap&&(info.cap&7)===5)banner('Queen captured!','gold')}
    refresh();
    if(st.over)finish(st);
    else if(!ONLINE&&game.turn()===opp)botTurn();
  };
  if(hand)refresh();else after();
  return true;
}

// where a hand grips each piece, and what the students make of a move
const TIP={p:.86,n:.98,r:.95,b:1.3,q:1.35,k:1.55},V3=(x,y,z)=>new THREE.Vector3(x,y,z),men={};
function react(info,mine){const a=men[mine?ME_COLOR:opp],b=men[mine?opp:ME_COLOR],big=info.cap&&(info.cap&7)>1;for(const q of[a,b])if(q)q.look.set(sx(info.to),0,sz(info.to));
  if(b&&(big||info.check))b.set('ouch',.9);if(a&&big&&(info.cap&7)===5)a.set('glad',1.2);const next=men[game.turn()];if(next&&!over)setTimeout(()=>{if(!over&&men[game.turn()]===next&&next.mood==='idle')next.set('think')},1100);const done=men[game.turn()==='w'?'b':'w'];if(done&&done.mood==='think')done.set('idle')}

/* ============================================================ the computer */
let worker=null,reqId=0;
function getWorker(){if(!worker){worker=new Worker('chess-engine.js?v='+VER)}return worker}
function ask(opts){return new Promise(res=>{const id=++reqId,w=getWorker();const on=e=>{if(e.data.id!==id)return;w.removeEventListener('message',on);res(e.data)};w.addEventListener('message',on);w.postMessage({id,start:OA.START,moves:game.moves.slice(),...opts})})}
async function botTurn(){
  if(over)return;busy=true;renderCtrl();$('thinking').classList.remove('hide');
  const t0=performance.now(),r=await ask({lvl:LVL});
  // the gentle levels take a moment, like a person would
  const wait=Math.max(0,(LVL<4?700+Math.random()*700:350)-(performance.now()-t0));await new Promise(r=>setTimeout(r,wait));
  $('thinking').classList.add('hide');busy=false;
  if(over||game.turn()!==opp)return;
  if(!r.move){refresh();return}
  playMove(r.move,false,false);
}
async function hint(){if(!hintsLeft||busy||over||game.turn()!==ME_COLOR)return;hintsLeft--;busy=true;renderCtrl();$('thinking').classList.remove('hide');
  const r=await ask({ms:800});$('thinking').classList.add('hide');busy=false;renderCtrl();if(r.move){showArrow(r.move.slice(0,2),r.move.slice(2,4));banner('Try the gold arrow','gold')}}
function takeBack(){if(busy||over||!game.moves.length)return;for(const c in men)men[c].finish();anims.length=0;
  game.undo();if(game.turn()!==ME_COLOR&&game.moves.length)game.undo();
  if(game.turn()!==ME_COLOR){/* we were Black and took back to the very start */ botTurn()}
  takebacks++;lastMove=null;sel=null;hideArrow();syncBoard();refresh();
  if(B&&B.progress)try{B.progress(game.moves.slice(),ME_COLOR)}catch(e){}}

/* ============================================================ online play
   Each player writes their own record in the match: their move list, their
   clock after their last move, and the server time of that move. The longer
   move list is the game; clocks run from the last mover's timestamp, so both
   screens agree on whose time is running out. */
const net={ready:!ONLINE,mine:{mv:'',clk:[CLOCK,CLOCK],at:0,off:-1,acc:-1,res:'',v:1},clk:[CLOCK,CLOCK],at:0,seenOpp:false,started:performance.now(),oppFlagAt:0,lastOff:-99};
const ch=ONLINE?B.ch:null;
const snow=()=>ch&&ch.now?ch.now():Date.now();
const ci=c=>c==='w'?0:1;
function netWrite(){if(!ch)return;try{ch.put({...net.mine})}catch(e){console.warn(e)}}
function netOpp(){if(!ch||!ch.x)return null;for(const k in ch.x)if(k!==ch.me)return ch.x[k];return null}
function remaining(c){const i=ci(c);if(!net.at||game.turn()!==c||over)return net.clk[i];return net.clk[i]-Math.max(0,snow()-net.at)}
function netBeforeMove(){const rem=remaining(ME_COLOR);if(rem<=0){flagMe();return false}net.clk[ci(ME_COLOR)]=rem+INC;net.at=snow();return true}
function netAfterMove(){Object.assign(net.mine,{mv:game.moves.join(' '),clk:net.clk.slice(),at:net.at,off:-1});netWrite()}
function netInit(){
  if(!ONLINE)return;ch.clock=()=>performance.now();
  netWrite();setInterval(netPoll,100);
}
function netPoll(){
  if(over)return;const o=netOpp();
  if(ch.gone||ch.dead){return finish({over:true,reason:'left',winner:ME_COLOR})}
  if(!o){if(!net.seenOpp&&performance.now()-net.started>30000)finish({over:true,reason:'noshow'});return}
  if(!net.seenOpp){net.seenOpp=true;net.ready=true;
    // White's clock starts once both players are here
    if(ME_COLOR==='w'&&!game.moves.length){net.at=snow();net.mine.at=net.at;netWrite()}
   $('wait')&&$('wait').remove();refresh();banner(ME_COLOR==='w'?'You are White: your move':'You are Black')}
  // the opponent's moves
  const om=o.mv?String(o.mv).split(' '):[];
  if(om.length>game.moves.length&&game.moves.every((m,i)=>om[i]===m)){
    for(let i=game.moves.length;i<om.length;i++){if(!playMove(om[i],false,false)){console.warn('bad move from opponent',om[i]);break}}
    if(Array.isArray(o.clk))net.clk=o.clk.slice();net.at=o.at||snow();
  }else if(!game.moves.length&&ME_COLOR==='b'&&o.at&&!net.at){net.at=o.at}
  if(over)return;
  if(o.res==='resign')return finish({over:true,reason:'resign',winner:ME_COLOR});
  if(o.res==='flag')return finish(game.flag(opp));
  // draw offers: valid until the next move
  if(o.off===game.moves.length&&net.mine.acc!==o.off&&net.mine.dec!==o.off)showOffer(o.off);else if($('offer').dataset.k==='draw'&&o.off!==game.moves.length)hideOffer();
  if(net.mine.off===game.moves.length&&o.acc===net.mine.off)return finish({over:true,reason:'agree'});
  if(net.mine.off===game.moves.length&&o.dec===net.mine.off&&!net.declined){net.declined=true;banner('Draw declined')}
  // their clock ran out: their own screen says so at once; if it doesn't (they've gone quiet), call it after a few seconds
  if(game.turn()===opp&&net.at&&remaining(opp)<=0){if(!net.oppFlagAt)net.oppFlagAt=performance.now();if(performance.now()-net.oppFlagAt>3500)finish(game.flag(opp))}else net.oppFlagAt=0;
}
function flagMe(){if(over||game.status().over)return;net.mine.res='flag';netWrite();finish(game.flag(ME_COLOR))}
const drawCool=()=>game.moves.length-net.lastOff<10;
function offerDraw(){if(drawCool())return;net.lastOff=game.moves.length;net.declined=false;net.mine.off=game.moves.length;netWrite();banner('Draw offered');renderCtrl()}
function showOffer(k){const o=$('offer');if(o.dataset.k==='draw'&&!o.classList.contains('hide'))return;o.dataset.k='draw';
  o.innerHTML=`<b>${esc(oppInfo.name)} offers a draw</b><div class="row"><button class="b pri" id="dY">Accept draw</button><button class="b" id="dN">Keep playing</button></div>`;o.classList.remove('hide');
  $('dY').onclick=()=>{net.mine.acc=k;netWrite();hideOffer();finish({over:true,reason:'agree'})};$('dN').onclick=()=>{net.mine.dec=k;netWrite();hideOffer()}}
function hideOffer(){const o=$('offer');o.classList.add('hide');o.dataset.k=''}
function resign(){if(over)return;if(ONLINE){net.mine.res='resign';netWrite()}finish({over:true,reason:'resign',winner:opp})}

/* clocks */
const fmt=ms=>{ms=Math.max(0,ms);if(ms<20000){const s=Math.floor(ms/1000),t=Math.floor(ms%1000/100);return`0:${String(s).padStart(2,'0')}.${t}`}const s=Math.ceil(ms/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
let lastTickS=-1;
setInterval(()=>{if(!ONLINE)return;for(const c of['w','b']){const el=$('clk'+c);if(!el)continue;const r=remaining(c);el.textContent=fmt(r);el.classList.toggle('low',r<20000&&game.turn()===c&&!over&&!!net.at)}
  if(over||!net.at)return;const r=remaining(ME_COLOR);
  if(game.turn()===ME_COLOR){if(r<=0)flagMe();else if(r<10000){const s=Math.ceil(r/1000);if(s!==lastTickS){lastTickS=s;SND.tick()}}}},100);

/* ============================================================ the end */
const REASON={checkmate:'by checkmate',stalemate:'Stalemate: no legal move, and no check',fifty:'50 moves with no capture or pawn move',repetition:'The same position came up three times',
  material:'Neither side has enough pieces left to checkmate',time:'on time',timeMaterial:'Time ran out, but the other side had too few pieces to ever checkmate',resign:'by resignation',agree:'Draw agreed',left:'Your opponent left the game',noshow:"Your opponent didn't join"};
function finish(st){
  if(over)return;over=st;sel=null;busy=false;$('thinking').classList.add('hide');hideOffer();$('promo').classList.add('hide');
  if(ONLINE&&!net.mine.end){net.mine.end=st.reason;netWrite()}
  const draw=!st.winner&&st.reason!=='noshow',win=st.winner===ME_COLOR,result=st.reason==='noshow'?'void':draw?'draw':win?'win':'loss';
  const res={result,reason:st.reason,moves:game.moves.slice(),sans:game.sans.slice(),color:ME_COLOR,lvl:ONLINE?null:LVL,takebacks,hints:3-hintsLeft};
  let sum=null;try{if(B&&B.report)sum=B.report(res)}catch(e){console.warn(e)}
  refresh();shown=.01;for(const c in men){men[c].finish();men[c].set(draw||result==='void'?'idle':st.winner===c?'glad':'sad');men[c].look.set(0,0,0);if(!ONLINE&&c===opp&&st.winner===ME_COLOR)men[c].st.set({...PALS[LVL],eyes:'C',brows:'A',mouth:'B'})}   // a classmate who lost stops smiling
  // the losing king topples over
  if(st.reason==='checkmate'){const k=pieces[game.kingSq(game.turn())];if(k){const dir=Math.random()<.5?1:-1;setTimeout(()=>{tween(.9,t=>{const e=t<.7?ease(t/.7):1+Math.sin((t-.7)/.3*Math.PI)*.04;k.rotation.z=dir*1.42*e;k.position.y=.28*Math.min(1,e)})},350)}}
  setTimeout(()=>{if(win){SND.win();confetti()}else if(draw)SND.draw();else if(result==='loss')SND.lose();
    const title=result==='void'?'Game cancelled':draw?'Draw':win?(st.reason==='checkmate'?'Checkmate! You win':'You win!'):(st.reason==='checkmate'?'Checkmate':'You lost');
    const why=st.reason==='checkmate'?'':REASON[st.reason]||'';
    let elo='';if(sum&&sum.delta!=null){const d=sum.delta;elo=`<div class="elo">Rating ${sum.old} → ${sum.now} <span class="${d>=0?'up':'dn'}">${d>=0?'+':''}${d}</span></div>`}
    else if(sum&&sum.note)elo=`<p>${esc(sum.note)}</p>`;
    const e=$('end');e.innerHTML=`<h2 class="${win?'win':''}">${esc(title)}</h2>${why?`<p>${esc(why)}</p>`:''}${elo}${sum&&sum.coins?`<p class="coins">${esc(sum.coins)}</p>`:''}${sum&&sum.badge?`<p class="coins">${esc(sum.badge)}</p>`:''}
      <div class="row"><button class="b" id="eLook">See the board</button><button class="b pri" id="eDone">${B?'Continue':'Play again'}</button></div>`;
    e.classList.remove('hide');
    $('eLook').onclick=()=>{e.classList.add('hide');looking=true;setView();setTimeout(()=>{const b=document.createElement('button');b.className='b pri';b.textContent='Continue';b.onclick=done;b.style.cssText='position:absolute;right:12px;top:12px;flex:none';$('stage').appendChild(b)},50)};
    $('eDone').onclick=done},st.reason==='checkmate'?1400:500);
}
function done(){if(B&&B.close){try{worker&&worker.terminate()}catch(e){}B.close()}else location.reload()}

/* ============================================================ view buttons */
$('bView').onclick=()=>{topView=!topView;camT.th=flipped?Math.PI:0;setView()};
$('bFlip').onclick=()=>{flipped=!flipped;camT.th+=Math.PI;setView()};
$('bTheme').onclick=()=>{theme=(theme+1)%THEMES.length;localStorage.setItem('oa.chess.theme',theme);drawBoard();makeMats();showMarks();banner(THEMES[theme].name+' board')};
const sb=()=>{$('bSound').setAttribute('aria-pressed',!soundOn);$('bSound').title=soundOn?'Sound on':'Sound off'};sb();
$('bSound').onclick=()=>{soundOn=!soundOn;localStorage.setItem('oa.chess.sound',soundOn?'1':'0');sb();if(soundOn)SND.move()};
addEventListener('keydown',e=>{if(e.key==='Escape'){sel=null;showMarks()}if(e.key==='f'||e.key==='F')$('bFlip').click();if(e.key==='t'||e.key==='T')$('bView').click()});

/* ============================================================ a slow computer gets less detail, but never a picture coarser than its screen */
const DPR=devicePixelRatio||1,TIERS=[[Math.min(2,Math.max(DPR,1)),2048],[Math.min(DPR,1.5),1024],[Math.min(DPR,1),1024],[Math.min(DPR,1),0]];let tier=0,times=[],settled=false,first=0;
function quality(l){tier=Math.max(0,Math.min(TIERS.length-1,l));const[p,s]=TIERS[tier];const lit=sun.castShadow!==s>0;renderer.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}resize()}
// the grainy materials of the fade (see) are asked for too
const noShade=lighter(renderer,scene,cam,sun,[],()=>Object.values(men).flatMap(m=>(m.mats||[]).flatMap(({o,a,b})=>[a,b].filter(q=>!q.length).map(material=>Object.create(o,{material:{value:material}})))));
function pace(ms){if(settled||intro>0||!(ms<200))return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIERS.length-1){noShade.ask();const to=nextStep(TIERS,tier);return to<TIERS.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ============================================================ loop */
let lastT=performance.now();
function loop(t){if(window.__hold)return;requestAnimationFrame(loop);const ms=t-lastT;lastT=t;tickAll(Math.max(0,Math.min(.05,ms/1000)),ms,t)}
function tickAll(dt,ms,t){
  for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;const k=Math.min(1,a.t/a.dur);a.fn(k);if(k>=1){anims.splice(i,1);a.done&&a.done()}}
  stepParts(dt);
  for(const k in pieces){const g=pieces[k],ao=g.userData.ao;if(ao){ao.position.y=.003-g.position.y;ao.material.opacity=.6*Math.max(0,1-g.position.y*1.6)}}
  // camera eases toward where it's been asked to be
  for(const k of['th','ph','d','y','h']){const d=camT[k]-camS[k];if(Math.abs(d)>1e-4){camS[k]+=d*Math.min(1,dt*(intro>0?2.6:7))}}
  if(shake>0){shake=Math.max(0,shake-dt*.25)}
  if(intro>0)intro-=dt;
  if(over&&shown>0){shown+=dt;if(shown>1.3&&!orbit&&!dragging&&!topView&&!looking){camT.th=(flipped?Math.PI:0)+1.38+Math.sin((shown-1.3)*.22)*.3;camT.ph=1.18;camT.d=Math.max(30,TOP_D*1.9);camT.y=0;camT.h=1.5}}
  for(const c in men){const near=Math.cos(camS.th)*(c==='w'?1:-1)*Math.sin(camS.ph)>.5||camS.ph<.4;men[c].fade=Math.max(0,Math.min(1,(men[c].fade??1)+(near?-dt:dt)*4));see(men[c]);men[c].step(dt)}
  if(glow.visible){glow.material.opacity=.55+Math.sin(t/180)*.35}
  placeCam();
  pace(ms);if(!quiet)renderer.render(scene,cam)}
// whoever sits with their back to the camera fades away, so nobody is ever in front of the board
function see(m){const f=m.fade;m.st.root.visible=f>0;const on=f>0&&f<1;if(!m.mats){m.mats=[];m.st.root.traverse(o=>{if(!o.isMesh)return;const thin=q=>{const n=q.clone();n.alphaHash=true;return n},a=o.material;m.mats.push({o,a,b:Array.isArray(a)?a.map(thin):thin(a)})})}
  // the grainy materials are only worn during the fade: on a face they would make the edges of the painted eyes and mouth grainy too
  if(on!==!!m.thin){m.thin=on;for(const q of m.mats){if(on&&q.b.color)q.b.color.copy(q.a.color);q.o.material=on?q.b:q.a}}if(on)for(const q of m.mats)for(const n of[q.b].flat())n.opacity=f}
let quiet=false,intro=1.4,looking=false;

/* ============================================================ start */
const bar=v=>$('bar').style.width=v*100+'%';bar(.15);quality(0);
if(!ONLINE&&B&&B.resume&&Array.isArray(B.resume))for(const m of B.resume)if(!game.move(m))break;
syncBoard();
if(game.moves.length){const L=game.moves.length;lastMove={from:game.moves[L-1].slice(0,2),to:game.moves[L-1].slice(2,4)}}
refresh();
// the game never waits longer than this for the students, and goes on without them if they cannot be loaded
fetchLooks([meInfo.look||LOOK,ONLINE?oppInfo.look||PALS[1]:PALS[LVL]]);early(renderer,scene,cam);
const seats=Promise.all([[ME_COLOR,meInfo.look||LOOK],[opp,ONLINE?oppInfo.look||PALS[1]:PALS[LVL]]].map(([c,l],i)=>makePlayer(scene,l,c==='w').then(q=>{men[c]=q;bar(.55+.2*i)}).catch(e=>console.warn(e))));
if(ONLINE){$('moves').innerHTML=`<div class="empty" id="wait">Waiting for ${esc(oppInfo.name)} to join…</div>`;netInit()}
await Promise.race([seats,new Promise(r=>setTimeout(r,ONLINE?6000:15000))]);
for(const f of[.5,1]){for(const k in men){men[k].fade=f;see(men[k])}await programs(renderer,scene,cam)}placeCam();renderer.render(scene,cam);bar(1);$('load').classList.add('gone');setTimeout(()=>$('load')?.remove(),450);
lastT=performance.now();requestAnimationFrame(loop);
if(!ONLINE){const st=game.status();if(st.over)finish(st);else if(game.turn()===opp)setTimeout(botTurn,900);else setTimeout(()=>{if(!over)banner(game.moves.length?'Welcome back: your move':`You play ${ME_COLOR==='w'?'White':'Black'} against ${BOT.name}`);men[ME_COLOR]&&men[ME_COLOR].set('think')},900)}
window.__chessTest={game,playMove,finish,net,pieces,remaining,get over(){return over},cam,scene,renderer,req,camT,camS,men,took,anims,THREE,quality,get tier(){return tier},
  step(dt,n=1){quiet=true;while(n-->0)tickAll(dt,16,performance.now());quiet=false},hold(v){const was=window.__hold;window.__hold=v;if(was&&!v){lastT=performance.now();requestAnimationFrame(loop)}},skipIntro(){intro=0;Object.assign(camS,camT)}};
