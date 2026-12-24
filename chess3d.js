/* Chess: the board, the pieces, the controls, matches between two students and the battle clips. The rules and the computer player are in chess-engine.js,
   the library and the students at the table in chess-room.js. The site hands the game everything through window.__chess (see index.html). */
import * as THREE from './three.module.min.js';
import {makeRoom,makePlayer,PALS,LOOK,TOP} from './chess-room.js?v=202612240407';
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
const anims=[];let need=true;const req=()=>{need=true};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(dur,fn,done){anims.push({t:0,dur,fn,done});req()}
function animMove(g,to,knight,cb){const x0=g.position.x,z0=g.position.z,x1=sx(to),z1=sz(to),d=Math.hypot(x1-x0,z1-z0),h=knight?.9:Math.min(.55,.15+d*.08);
  tween(.22+Math.min(.28,d*.045),k=>{const e=ease(k);g.position.set(x0+(x1-x0)*e,Math.sin(Math.PI*e)*h,z0+(z1-z0)*e)},()=>{g.position.y=0;tick(cb)});g.userData.sq=to}
const tick=cb=>cb&&cb();
// a captured piece bursts into shards
const shardGeo=new THREE.TetrahedronGeometry(.09);const parts=[];
// a taken piece hops to the side of the table, to the player who took it
function toSide(g){const c=g.userData.c,n=took[c].length,s=c==='w'?-1:1,x0=g.position.x,y0=g.position.y,z0=g.position.z,x=-s*(5.75+Math.floor(n/8)*.95),z=s*(4-(n%8)*.95);took[c].push(g);tween(.5,k=>{const e=ease(k);g.position.set(x0+(x-x0)*e,y0+(TOP-y0)*e+Math.sin(Math.PI*k)*1.9,z0+(z-z0)*e)});return g}
const took={w:[],b:[]};
function shatter(g){const c=g.userData.c,base=g.position.clone(),n=22;scene.remove(g);
  for(let i=0;i<n;i++){const m=new THREE.Mesh(shardGeo,MATS[c].clone());m.material.transparent=true;m.castShadow=true;m.position.set(base.x+(Math.random()-.5)*.3,.2+Math.random()*.9,base.z+(Math.random()-.5)*.3);
    const a=Math.random()*Math.PI*2,sp=1.5+Math.random()*2.6;parts.push({m,v:new THREE.Vector3(Math.cos(a)*sp,2.5+Math.random()*3,Math.sin(a)*sp),r:new THREE.Vector3(Math.random()*9,Math.random()*9,Math.random()*9),life:1.1+Math.random()*.4,age:0,shard:1});scene.add(m)}
  ring(base.x,base.z,c==='w'?0xfff3d6:0xff8aa0);req()}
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

/* ============================================================ battle clips
   When one piece takes another, the game cuts to a short scene on a lit
   stage: the attacker does its own combo on the victim, then the victim
   shatters. Each attacker type has its own moves. Positions come from pure
   functions of the clip's time, so a clip can be skipped or sped up safely. */
let clipsOn=localStorage.getItem('oa.chess.clips')!=='0';
const CLIP_GRACE=5200;   // online: the clock after a capture starts this much later, so watching costs nobody time
const PNAME={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
const arena=new THREE.Scene();arena.background=new THREE.Color(0x1d2440);arena.fog=new THREE.Fog(0x1d2440,8,17);arena.environment=scene.environment;
arena.add(new THREE.HemisphereLight(0xc6d4ff,0x10131f,.55));
const aKey=new THREE.SpotLight(0xfff1dc,90,24,.62,.55,2);aKey.position.set(-1.5,7.5,4.5);aKey.castShadow=true;aKey.shadow.mapSize.set(1024,1024);aKey.shadow.bias=-.0005;arena.add(aKey,aKey.target);
const aRimA=new THREE.PointLight(0x5eead4,14,12,2),aRimB=new THREE.PointLight(0xff6b9a,14,12,2);aRimA.position.set(-3.2,2.2,-2.6);aRimB.position.set(3.2,2.2,-2.6);arena.add(aRimA,aRimB);
const aFloorCv=document.createElement('canvas');aFloorCv.width=aFloorCv.height=1024;const aFloorTex=new THREE.CanvasTexture(aFloorCv);aFloorTex.colorSpace=THREE.SRGBColorSpace;
const aFloor=new THREE.Mesh(new THREE.CircleGeometry(4.2,72),new THREE.MeshStandardMaterial({map:aFloorTex,roughness:.5,metalness:.05}));aFloor.rotation.x=-Math.PI/2;aFloor.receiveShadow=true;arena.add(aFloor);
const aEdge=new THREE.Mesh(new THREE.RingGeometry(4.2,4.32,72),new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:.7}));aEdge.rotation.x=-Math.PI/2;aEdge.position.y=.002;arena.add(aEdge);
function drawArena(){const T=THEMES[theme],g=aFloorCv.getContext('2d'),n=8,s=1024/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?T.dark:T.light;g.fillRect(i*s,j*s,s+1,s+1)}
  const v=g.createRadialGradient(512,512,120,512,512,512);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.75,'rgba(0,0,0,.35)');v.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=v;g.fillRect(0,0,1024,1024);
  aFloorTex.needsUpdate=true;aEdge.material.color.set(T.hl)}
const lerp=(a,b,t)=>a+(b-a)*t,clamp01=t=>Math.max(0,Math.min(1,t));
const smt=(a,b,t)=>{t=clamp01((t-a)/(b-a));return t*t*(3-2*t)};
// a quick strike: a small wind-up back, a snap forward (1 at t0), then a return
const strike=(t,t0)=>{const d=t-t0;if(d<-.2||d>.3)return 0;if(d<-.07)return -.35*Math.sin((d+.2)/.13*Math.PI/2);if(d<0)return -.35+1.35*((d+.07)/.07);return 1-smt(0,.3,d)};
const VX=1.0,AX=-2.4;
/* ---- effects on the stage ---- */
const fx=[];
const addFx=(mesh,life,upd)=>{arena.add(mesh);fx.push({mesh,life,age:0,upd})};
const glowMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const sparkGeo=new THREE.TetrahedronGeometry(.05),puffGeo=new THREE.SphereGeometry(.18,12,8),orbGeo=new THREE.SphereGeometry(.09,20,14);
function sparks(x,y,z,color,n=16,sp=3){for(let i=0;i<n;i++){const m=new THREE.Mesh(sparkGeo,glowMat(color));m.position.set(x,y,z);const v=new THREE.Vector3(Math.random()-.5,Math.random()*.9,Math.random()-.5).normalize().multiplyScalar(sp*(.4+Math.random()*.8));
  addFx(m,.45+Math.random()*.3,(f,dt)=>{v.y-=6*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*12;m.material.opacity=1-f.age/f.life})}}
function shock(x,z,color,size=2.6,y=.02){const m=new THREE.Mesh(new THREE.RingGeometry(.25,.36,56),glowMat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);
  addFx(m,.6,f=>{const k=f.age/f.life,s=1+k*size;m.scale.set(s,s,s);m.material.opacity=1-k})}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),rg=g.createRadialGradient(64,64,0,64,64,64);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.25,'rgba(255,255,255,.55)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
// a burst of light: a soft glow that always faces the camera
function flash(x,y,z,color,size=1.6,life=.35){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);
  addFx(m,life,f=>{const k=f.age/f.life;m.scale.setScalar(.6+size*1.8*Math.sqrt(k));m.material.opacity=(1-k)})}
function puff(x,z){const m=new THREE.Mesh(puffGeo,new THREE.MeshStandardMaterial({color:0x8a8070,transparent:true,roughness:1,depthWrite:false}));m.position.set(x,.12,z+(Math.random()-.5)*.3);
  addFx(m,.7,f=>{const k=f.age/f.life;m.scale.setScalar(.6+k*1.6);m.position.y+=.004;m.material.opacity=.55*(1-k)})}
function slashArc(x,y,tilt,color){const m=new THREE.Mesh(new THREE.TorusGeometry(.55,.035,8,48,Math.PI*1.1),glowMat(color));m.position.set(x,y,0);m.rotation.set(0,Math.PI/2,tilt);
  addFx(m,.4,f=>{const k=f.age/f.life;m.rotation.z=tilt+k*1.4;m.material.opacity=1-k;m.scale.setScalar(1+k*.4)})}
function beam(x0,y0,x1,y1,color,life=.35){const L=Math.hypot(x1-x0,y1-y0),m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,L,16,1,true),glowMat(color));
  m.position.set((x0+x1)/2,(y0+y1)/2,0);m.rotation.z=Math.atan2(y1-y0,x1-x0)-Math.PI/2;addFx(m,life,f=>{const k=f.age/f.life;m.scale.set(1+Math.sin(k*30)*.3,1,1+Math.sin(k*30)*.3);m.material.opacity=1-k*k})}
function crownRing(x,color){const m=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,10,48),glowMat(color));m.rotation.x=Math.PI/2;m.position.set(x,2.6,0);
  addFx(m,.75,f=>{const k=f.age/f.life;m.position.y=2.6-1.7*smt(0,.8,k);m.scale.setScalar(1-.6*smt(.75,1,k));m.material.opacity=k>.9?(1-k)*10:1})}
/* ---- battle clips v2: real contact, freeze-frames on impact, damage that builds up ---- */
const R_OF={p:.31,r:.35,n:.35,b:.33,q:.37,k:.37},H_OF={p:.9,r:1.0,n:1.05,b:1.33,q:1.4,k:1.55};
const MASS={p:1.5,n:1.0,b:1.0,r:.5,q:.9,k:.8};             // how far each piece gets knocked around
const eio=u=>u*u*(3-2*u),eout=u=>1-Math.pow(1-u,3),ein=u=>u*u*u,seg=(u,a,b)=>clamp01((u-a)/(b-a));
const dispose=o=>o.traverse(m=>{if(m.material&&m.material!==glowTex){if(Array.isArray(m.material))m.material.forEach(x=>x.dispose());else m.material.dispose()}});
// sounds
function whoosh(dur=.25,f0=300,f1=1600,vol=.12){if(!soundOn)return;const a=ac();if(!a)return;const t=a.currentTime,n=a.createBufferSource(),buf=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=2;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.4);g.gain.linearRampToValueAtTime(0,t+dur);n.buffer=buf;n.connect(bp).connect(g).connect(a.destination);n.start(t)}
function boom(f=70,vol=.5){if(!soundOn)return;const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f*2.5,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+.5);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.8);knock(110,.15,vol*.8,1.6)}
const hitS=(k=1)=>{knock(150-k*30,.1,.45+k*.15,1.3);if(k>.9)boom(60,.35*k)};
function crackS(){if(!soundOn)return;knock(2400,.02,.12,2)}
function shatterS(){if(!soundOn)return;const a=ac();if(!a)return;const t=a.currentTime,n=a.createBufferSource(),buf=a.createBuffer(1,a.sampleRate*.6,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
  const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;const g=a.createGain();g.gain.value=.35;n.buffer=buf;n.connect(hp).connect(g).connect(a.destination);n.start(t)}
function whistle(){if(!soundOn)return;const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(1800,t+.6);g.gain.setValueAtTime(.08,t);g.gain.linearRampToValueAtTime(0,t+.7);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.8)}
function flashScreen(a){const el=$('clipflash');if(!el)return;el.style.transition='none';el.style.opacity=a;requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition='opacity .16s';el.style.opacity=0}))}
// cracks drawn on the floor by a slam
const gcCv=document.createElement('canvas');gcCv.width=gcCv.height=256;{const g=gcCv.getContext('2d');g.strokeStyle='rgba(0,0,0,.85)';g.lineCap='round';
  for(let i=0;i<11;i++){let a=i/11*Math.PI*2+Math.random()*.4,x=128,y=128,w=5;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){a+=(Math.random()-.5)*.7;const L=10+Math.random()*14;x+=Math.cos(a)*L;y+=Math.sin(a)*L;g.lineWidth=w;w*=.75;g.lineTo(x,y)}g.stroke()}}
const gcTex=new THREE.CanvasTexture(gcCv);
function groundCrack(x,z,size=2){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:gcTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6;m.position.set(x,.006,z);m.renderOrder=1;
  addFx(m,2.4,f=>{m.material.opacity=f.age<.1?f.age*10:Math.min(1,(f.life-f.age)/.6)})}
function chips(c,x,y,z,n=6){const mat=c.V.userData.body;for(let i=0;i<n;i++){const m=new THREE.Mesh(shardGeo,mat.clone());m.material.transparent=true;m.scale.setScalar(.25+Math.random()*.3);m.position.set(x,y,z);
  const v=new THREE.Vector3(-c.dir*(.5+Math.random()*1.5),1+Math.random()*2.2,(Math.random()-.5)*2);
  addFx(m,.9,(f,dt)=>{v.y-=9.8*dt;m.position.addScaledVector(v,dt);if(m.position.y<.04){m.position.y=.04;v.multiplyScalar(.4);v.y=Math.abs(v.y)}m.rotation.x+=dt*14;m.material.opacity=Math.min(1,(f.life-f.age)/.3)})}}
// a fading copy of the attacker, left behind on fast moves
const cloneLite=g=>{const ud=g.userData;g.userData={};const k=g.clone(true);g.userData=ud;return k};
function ghost(c){const g=cloneLite(c.A),mat=glowMat(c.acc);mat.opacity=.32;g.traverse(o=>{if(o.isMesh){if(o.material&&o.material.map===aoTex){o.visible=false;return}o.material=mat;o.castShadow=false}});
  addFx(g,.22,f=>{mat.opacity=.32*(1-f.age/f.life)})}
// the victim breaks apart, flying away from the hit
function burstAt(p,mat,color,dir,n=56){for(let i=0;i<n;i++){const m=new THREE.Mesh(shardGeo,mat.clone());m.material.transparent=true;m.castShadow=true;
    m.position.set(p.x+(Math.random()-.5)*.35,.15+Math.random()*1.0,p.z+(Math.random()-.5)*.35);m.scale.setScalar(i<6?1.6+Math.random():.4+Math.random()*.7);
    const v=new THREE.Vector3(dir*(.8+Math.random()*3.8),1.5+Math.random()*4,(Math.random()-.5)*4.5),r=new THREE.Vector3(Math.random()*12,Math.random()*12,Math.random()*12);
    addFx(m,1.6+Math.random()*.6,(f,dt)=>{v.y-=9.8*dt;m.position.addScaledVector(v,dt);if(m.position.y<.05){m.position.y=.05;v.y*=-.3;v.x*=.6;v.z*=.6}m.rotation.x+=r.x*dt;m.rotation.y+=r.y*dt;m.material.opacity=Math.min(1,(f.life-f.age)/.4)})}
  flash(p.x,.7,p.z,color,1.4,.45);shock(p.x,p.z,color,3.4);sparks(p.x,.8,p.z,color,30,4.5);shatterS()}

/* ---- the victim: real (simple) physics, so every hit pushes, rocks and spins it ---- */
function vStep(c,d){const s=c.vs,V=c.V;
  s.tiltV+=(-70*s.tilt-8*s.tiltV)*d;s.tilt=Math.max(-.75,Math.min(.75,s.tilt+s.tiltV*d));
  s.x+=s.vx*d;s.z+=(s.zT-s.z)*Math.min(1,d*14);
  if(s.y>0||s.vy>0){s.vy-=(s.launched?9:13)*d;s.y+=s.vy*d;if(s.y<0){s.y=0;s.vy=s.launched?0:(Math.abs(s.vy)>1.2?-s.vy*.25:0)}}
  s.vx*=Math.exp(-(s.y>0?.4:7)*d);if(!s.launched)s.x=Math.max(-3.6,Math.min(3.6,s.x));
  s.spinV*=Math.exp(-(s.launched?.3:3)*d);s.spin+=s.spinV*d;s.tum+=s.tumV*d;
  s.sq+=(1-s.sq)*Math.min(1,d*12);
  let sc=1,dy=0;if(s.crumble!=null){s.crumble=Math.min(1,s.crumble+d/.9);sc=1-.7*s.crumble;dy=-.3*s.crumble;
    if(Math.random()<d*14)puff(s.x+(Math.random()-.5)*.6,s.z+(Math.random()-.5)*.6);if(Math.random()<d*30)chips(c,s.x+(Math.random()-.5)*.3,.3+Math.random()*H_OF[c.vt]*sc,s.z,1);
    if(s.crumble>=1&&V.visible){V.visible=false;for(let i=0;i<8;i++)puff(s.x+(Math.random()-.5)*1.2,s.z+(Math.random()-.5)*1.2);shock(s.x,s.z,0x9a8a70,3)}}
  if(s.launched&&V.visible&&(s.t0+=d)>.85){V.visible=false;flash(s.x,s.y+.5,s.z,c.acc,1.2,.4);sparks(s.x,s.y+.5,s.z,c.acc,24,3)}
  V.position.set(s.x,s.y+dy,s.z);V.rotation.set(s.tum,c.vFace+s.spin,-s.tilt*c.dir);
  V.scale.set(sc*(1+(1-s.sq)*.5),sc*s.sq,sc*(1+(1-s.sq)*.5))}
// cracks spread across the victim with every hit
function crack(c,y,k){const C=c.crack;if(!C)return;C.n++;
  const facing=c.dir>0?.75:.25,u=(c.vt==='n'?(facing+.5)%1:facing)+(Math.random()-.5)*.08,v=clamp01(y/H_OF[c.vt]);
  const g=C.g,x0=u*512,y0=(1-v)*512,nb=3+Math.round(k*3);
  const lines=[];for(let i=0;i<nb;i++){let a=Math.random()*Math.PI*2,x=x0,yy=y0;const L=[[x,yy]];for(let j=0;j<4+k*4;j++){a+=(Math.random()-.5)*.9;const s=12+Math.random()*20*k;x+=Math.cos(a)*s;yy+=Math.sin(a)*s*1.4;L.push([x,yy])}lines.push(L)}
  for(const off of[-512,0,512])for(const[w,col]of[[6,'rgba(20,8,2,.92)'],[1.8,'#ffcf6b']]){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';for(const L of lines){g.beginPath();g.moveTo(L[0][0]+off,L[0][1]);for(const p of L)g.lineTo(p[0]+off,p[1]);g.stroke()}}
  C.tex.needsUpdate=true;crackS()}
function landHit(c,h){const s=c.vs,m=MASS[c.vt],k=h.k||1,dir=c.dir,px=s.x-dir*R_OF[c.vt]*.9,py=h.y??H_OF[c.vt]*.5;
  if(c.dodge&&!c.dodged&&!h.final){c.dodged=true;whoosh(.3,300,1400,.14);puff(px,s.z);sparks(px,py,0,0xffffff,6,1.5);return}// the queen slips the first blow
  if(h.final)return ko(c,h);
  const t=h.type||'hit';
  if(t==='hit'){s.vx+=dir*.9*k*m;s.tiltV+=9*k*m}
  else if(t==='up'){s.vy+=3.2*k*m;s.vx+=dir*.6*k*m;s.tiltV+=6*k*m}
  else if(t==='down'){s.sq=.7;s.tiltV+=(Math.random()-.5)*5;groundCrack(s.x,s.z,1.8)}
  else if(t==='spin'){s.spinV+=14*k*m*dir;s.vx+=dir*.4*k*m;s.tiltV+=4*k*m}
  else if(t==='sweep'){s.tiltV-=11*k*m;s.spinV+=8*dir;s.vy+=1.1*k*m}
  crack(c,py,k);chips(c,px,py,s.z,2+Math.round(k*3));sparks(px,py,s.z,0xffd166,10+Math.round(k*12),2.5+k);flash(px,py,s.z,0xfff2cc,.5+k*.4,.2);
  hitS(k);c.stop=.05+.06*k;c.fovKick=3+4*k;c.shake=Math.max(c.shake,.04+.1*k);if(k>=1)flashScreen(.35)}
function ko(c,h){const s=c.vs,dir=c.dir,p=c.V.position.clone(),type=h.ko||'shatter',px=s.x-dir*R_OF[c.vt]*.9,py=h.y??H_OF[c.vt]*.5;
  c.stop=.16;c.slow=.5;c.fovKick=9;c.shake=.28;flashScreen(.7);boom(55,.6);if(c.crack)c.crack.mesh.material.color.setRGB(3,2.4,1.6);
  sparks(px,py,s.z,0xffd166,26,4);flash(px,py,s.z,0xffffff,1.2,.3);
  if(type==='shatter'){c.V.visible=false;burstAt(p,c.V.userData.body,c.col,dir)}
  else if(type==='crumble'){s.crumble=0;s.sq=.8;groundCrack(s.x,s.z,2.6)}
  else if(type==='launch'){s.launched=true;s.t0=0;s.vy=7.5;s.vx=dir*4.2;s.spinV=24*dir;s.tumV=9*dir;whistle()}
  else if(type==='slice')slice(c);
}
// cut in two: both halves slide apart along the cut, then break up
function slice(c){const V=c.V,dir=c.dir,n=new THREE.Vector3(dir*.45,1,(Math.random()-.5)*.5).normalize(),P=new THREE.Vector3(c.vs.x,H_OF[c.vt]*.5,c.vs.z);
  renderer.localClippingEnabled=true;
  for(const sg of[1,-1]){const half=cloneLite(V),pl=new THREE.Plane(),nn=n.clone().multiplyScalar(sg);
    half.traverse(o=>{if(o.isMesh){if(o.material.map===aoTex){o.visible=false;return}o.material=o.material.clone();o.material.clippingPlanes=[pl];o.material.side=THREE.DoubleSide}});
    const base=half.position.clone(),off=new THREE.Vector3(),vel=nn.clone().multiplyScalar(.9);if(sg<0)vel.y=0;
    pl.setFromNormalAndCoplanarPoint(nn,P);
    addFx(half,1.25,(f,dt)=>{if(f.age>.08){vel.y-=(sg>0?3:0)*dt;off.addScaledVector(vel,dt)}if(base.y+off.y<-1)off.y=-1-base.y;half.position.copy(base).add(off);pl.setFromNormalAndCoplanarPoint(nn,P.clone().add(off));
      if(f.age>1.05&&!f.b){f.b=1;half.visible=false;burstAt(half.position.clone().add(new THREE.Vector3(0,0,0)),c.V.userData.body,c.col,sg*dir,26)}})}
  V.visible=false;slashArc(P.x,P.y,dir*.4,0xffffff);whoosh(.25,800,3000,.18)}

/* ---- moves: each one starts from where the attacker stands; impacts land on the victim's surface ---- */
function setA(c,x,y,z,lean=0,side=0,spin=0,sq=1){const A=c.A;A.position.set(x,y,z);A.rotation.set(side,c.face+spin,-lean*c.dir);A.scale.set(1+(1-sq)*.45,sq,1+(1-sq)*.45)}
const touch=(c,gap=0)=>c.vs.x-c.dir*(c.contact+gap);
const F=(o)=>Object.assign({cam:'side',hits:[],ev:[]},o);
const fin=(k,ko,y)=>({final:true,k,ko,y});
const mv={
 hop:(n=2,gap=.32,cam='side')=>F({dur:.32*n,cam,start(c){c.tx=touch(c,gap)},
   pose(c,u){const f=c.f,k=u*n,i=Math.min(n-1,Math.floor(k)),fr=k-i,land=i?Math.max(0,1-fr*6):0;setA(c,lerp(f.x,c.tx,(i+eio(fr))/n),Math.sin(Math.PI*fr)*.4,f.z*(1-u),.15*Math.sin(Math.PI*fr),0,0,1-.18*land)},
   ev:Array.from({length:n},(_,i)=>({u:(i+1)/n-.002,fx:c=>{knock(200,.05,.3);puff(c.A.position.x,c.A.position.z)}}))}),
 glide:(zig=0,spin=0,gap=.32,cam='side')=>F({dur:.65,cam,start(c){c.tx=touch(c,gap)},
   pose(c,u){const f=c.f;setA(c,lerp(f.x,c.tx,eio(u)),.04+.03*Math.sin(u*12),f.z*(1-u)+Math.sin(u*Math.PI*2)*zig,.12*Math.sin(Math.PI*u),0,spin*eio(u)*Math.PI*2)},ev:[{u:.05,fx:()=>whoosh(.6,300,900,.06)}]}),
 gallop:(gap=.32,cam='side')=>F({dur:.95,cam,start(c){c.tx=touch(c,gap)},
   pose(c,u){const f=c.f;setA(c,lerp(f.x,c.tx,u),Math.abs(Math.sin(u*3*Math.PI))*.32,f.z*(1-u),Math.sin(u*6*Math.PI)*.16)},
   ev:[.33,.66,.99].map(u=>({u,fx:c=>{knock(240,.05,.3);puff(c.A.position.x,c.A.position.z)}}))}),
 march:(gap=.34,cam='over')=>F({dur:.9,cam,start(c){c.tx=touch(c,gap)},
   pose(c,u){const f=c.f,k=u*3,i=Math.min(2,Math.floor(k)),fr=k-i;setA(c,lerp(f.x,c.tx,(i+eio(seg(fr,0,.7)))/3),Math.sin(Math.PI*seg(fr,0,.7))*.14,f.z*(1-u),-.05,0,0,1-.1*Math.max(0,1-Math.abs(fr-.72)*8))},
   ev:[.24,.57,.9].map(u=>({u,fx:c=>{knock(110,.1,.45);c.shake=Math.max(c.shake,.05);puff(c.A.position.x,c.A.position.z)}}))}),
 leapIn:(gap=.4,cam='top')=>F({dur:.8,cam,start(c){c.tx=touch(c,gap)},
   pose(c,u){const f=c.f,land=Math.max(0,1-seg(u,.92,1)*0);setA(c,lerp(f.x,c.tx,eio(u)),Math.sin(Math.PI*u)*2.2,f.z*(1-u),0,0,u*Math.PI*2,u>.92?1-.25*Math.sin(Math.PI*seg(u,.92,1)):1)},
   ev:[{u:.02,fx:()=>whoosh(.7,150,900)},{u:.92,fx:c=>{boom(50,.5);shock(c.A.position.x,c.A.position.z,c.acc,3);groundCrack(c.A.position.x,0,2.2);c.shake=.16;for(let i=0;i<5;i++)puff(c.A.position.x+(Math.random()-.5),(Math.random()-.5))}}]}),
 teleport:(cam='side')=>F({dur:.55,cam,start(c){c.tx=c.vs.x+c.dir*(c.contact+.3)},
   pose(c,u){const f=c.f;if(u<.45){const w=seg(u,0,.4);setA(c,f.x,f.y,f.z,0,0,w*3,1+w*1.5);c.A.scale.x=c.A.scale.z=Math.max(.01,1-w)}
     else{const w=seg(u,.5,.9);setA(c,c.tx,0,0,0,0,Math.PI+(1-w)*3,1+(1-w)*1.5);c.A.scale.x=c.A.scale.z=Math.max(.01,w)}},
   ev:[{u:.35,fx:c=>{flash(c.A.position.x,.7,0,c.acc,1,.3);sparks(c.A.position.x,.7,0,c.acc,14,2);tone([1200,600],.06,'sine',.06)}},{u:.5,fx:c=>{flash(c.tx,.7,0,c.acc,1,.3);tone([600,1200],.06,'sine',.06)}}]}),
 bash:(k=1,cam='side',final,ko)=>F({dur:.55,cam,start(c){c.tx=touch(c,-.04);c.rx=touch(c,.3)},
   pose(c,u){const f=c.f;let x,l;if(u<.42){const w=eio(u/.42);x=f.x-c.dir*.14*w;l=-.3*w}else if(u<.55){const w=eout(seg(u,.42,.55));x=lerp(f.x-c.dir*.14,c.tx,w);l=lerp(-.3,.45,w)}else{const w=eio(seg(u,.55,1));x=lerp(c.tx,final?c.tx:c.rx,w);l=.45*(1-w)}setA(c,x,0,f.z*(1-u),l)},
   hits:[final?{u:.55,...fin(k,ko)}:{u:.55,k}],ev:[{u:.43,fx:()=>whoosh(.18,400,2000,.12)}],fast:true}),
 headbutt:(k=.7,cam='rev')=>F({dur:.62,cam,start(c){c.tx=touch(c,-.04)},
   pose(c,u){const f=c.f,t=u*.62,s=Math.max(strike(t,.2),strike(t,.45)*1.1);setA(c,f.x+(c.tx-f.x)*Math.max(0,Math.min(1,s)),0,f.z,.55*s)},
   hits:[{u:.2/.62,k:k*.8,y:.75},{u:.45/.62,k,y:.8}],ev:[{u:.25,fx:()=>whoosh(.12,500,2000,.08)}]}),
 uppercut:(k=1,cam='low',final,ko)=>F({dur:.8,cam,fast:true,start(c){c.tx=touch(c,-.03)},
   pose(c,u){const f=c.f;if(u<.35){setA(c,f.x+c.dir*.04*u,0,f.z,.1,0,0,1-.28*eio(u/.35))}else if(u<.55){const w=eout(seg(u,.35,.55));setA(c,lerp(f.x,c.tx,w),.9*w,f.z,-.35*w,0,w*Math.PI*.5,lerp(.72,1.15,w))}
     else{const w=seg(u,.55,1);setA(c,c.tx-c.dir*.15*w,.9*(1-w*w),f.z,-.35*(1-w),0,Math.PI*.5+w*Math.PI*1.5,w>.9?.85:1)}},
   hits:[final?{u:.48,...fin(k,ko,.6)}:{u:.48,k,type:'up',y:.6}],ev:[{u:.36,fx:()=>whoosh(.25,200,2400,.14)}]}),
 spin3:(k=.5,cam='orbit',final,ko)=>F({dur:.95,cam,fast:true,start(c){c.tx=touch(c,-.02);c.rx=touch(c,.3)},
   pose(c,u){const f=c.f;const sp=u<.2?-.6*eio(u/.2):-.6+eio(seg(u,.2,.85))*(Math.PI*4+.6);const x=u<.85?lerp(f.x,c.tx,eout(seg(u,.2,.4)))+Math.sin(u*40)*.03:lerp(c.tx,final?c.tx:c.rx,eio(seg(u,.85,1)));setA(c,x,.03,f.z,.12,0,sp,u<.2?1-.12*eio(u/.2):1)},
   hits:[{u:.38,k,type:'spin'},{u:.56,k,type:'spin'},final?{u:.74,...fin(k*3,ko)}:{u:.74,k:k*1.3,type:'spin'}],ev:[{u:.2,fx:()=>whoosh(.6,300,1800,.12)}]}),
 slam:(k=1,cam='side',final,ko)=>F({dur:.9,cam,start(c){c.tx=c.vs.x-c.dir*.05;c.lx=final?c.vs.x:touch(c,.3)},
   pose(c,u){const f=c.f,top=H_OF[c.vt]*.85;if(u<.15)setA(c,f.x,0,f.z,-.1,0,0,1-.25*eio(u/.15));else if(u<.72){const w=seg(u,.15,.72);setA(c,lerp(f.x,c.tx,eio(w)),2.0*Math.sin(w*Math.PI*.5)+.0,f.z*(1-w),-.2*Math.sin(Math.PI*w),0,eio(w)*Math.PI*2,1.12)}
     else if(u<.8){const w=ein(seg(u,.72,.8));setA(c,c.tx,lerp(2.0,top,w),0,.1,0,0,1.15)}
     else{const w=seg(u,.8,1),yy=final?lerp(top,0,eio(w))*(1-w)+Math.sin(Math.PI*w)*.15:Math.sin(Math.PI*w)*.4+top*(1-w)*(1-w);setA(c,lerp(c.tx,c.lx,eio(w)),Math.max(0,yy),0,0,0,0,w>.9?.82:1)}},
   hits:[final?{u:.8,...fin(k,ko)}:{u:.8,k,type:'down',y:.95}],ev:[{u:.16,fx:()=>whoosh(.5,150,900)}],fast:true}),
 sweep:(k=.8,cam='rev')=>F({dur:.7,cam,start(c){c.tx=touch(c,-.07);c.rx=touch(c,.3)},
   pose(c,u){const f=c.f;let x,l;if(u<.35){const w=eio(u/.35);x=f.x-c.dir*.08*w;l=-.45*w}else if(u<.5){const w=eout(seg(u,.35,.5));x=lerp(f.x-c.dir*.08,c.tx,w);l=-.45}else{const w=eio(seg(u,.5,1));x=lerp(c.tx,c.rx,w);l=-.45*(1-w)}setA(c,x,0,f.z,l,0,u*1.2)},
   hits:[{u:.48,k,type:'sweep',y:.15}],ev:[{u:.36,fx:c=>{whoosh(.2,200,1200,.12);puff(c.A.position.x,0)}}],fast:true}),
 stomp:(k=.9,cam='side',final,ko)=>F({dur:.8,cam,start(c){c.tx=touch(c,-.05);c.rx=touch(c,.3)},
   pose(c,u){const f=c.f;if(u<.4){const w=eio(u/.4);setA(c,lerp(f.x,c.tx-c.dir*.12,w),.1*w,f.z,-.6*w)}else if(u<.53){const w=ein(seg(u,.4,.53));setA(c,lerp(c.tx-c.dir*.12,c.tx,w),.1*(1-w),f.z,lerp(-.6,.35,w))}
     else{const w=eio(seg(u,.53,1));setA(c,lerp(c.tx,final?c.tx:c.rx,w),0,f.z,.35*(1-w))}},
   hits:[final?{u:.53,...fin(k,ko,.7)}:{u:.53,k,type:'down',y:.8}],ev:[{u:.1,fx:()=>tone([330,440],.1,'sawtooth',.05)},{u:.53,fx:c=>{shock(c.vs.x,c.vs.z,0xffd166,1.8);puff(c.A.position.x,0)}}]}),
 dash:(k=.8,cam='side',final,ko)=>F({dur:.75,cam,fast:true,start(c){c.tx=c.vs.x+c.dir*(c.contact*1.2+.1);c.dz=(Math.random()<.5?1:-1)*.3},
   pose(c,u){const f=c.f;if(u<.25){const w=eio(u/.25);setA(c,f.x-c.dir*.06*w,0,f.z,-.2*w,0,0,1-.15*w)}else if(u<.5){const w=eio(seg(u,.25,.5));setA(c,lerp(f.x,c.tx,w),.05,f.z+Math.sin(Math.PI*w)*c.dz,.35)}
     else{const w=eio(seg(u,.55,.95));setA(c,c.tx+c.dir*.08*Math.sin(Math.PI*seg(u,.5,.7)),0,f.z,.35*(1-w),0,Math.PI*w)}},
   hits:[final?{u:.37,...fin(k,ko)}:{u:.37,k,type:'spin'}],ev:[{u:.26,fx:c=>{whoosh(.25,500,3000,.15);slashArc(c.vs.x,.7,c.dir*.5,c.acc)}}]}),
 slash:(k=.8,side=1,cam='side',final,ko)=>F({dur:.6,cam,fast:true,start(c){c.tx=touch(c,-.03);c.rx=touch(c,.32)},
   pose(c,u){const f=c.f,t=u*.6,s=strike(t,.3);setA(c,f.x+(c.tx-f.x)*Math.max(0,s),.03,f.z,.2*s,side*.75*s,side*.3*s)},
   hits:[final?{u:.5,...fin(k,ko)}:{u:.5,k,y:.8}],ev:[{u:.5,fx:c=>slashArc(c.vs.x,.8,side*.8,c.acc)},{u:.36,fx:()=>whoosh(.15,600,2600,.1)}]}),
 bolt:(k=.8,cam='over',final,ko)=>F({dur:.75,cam,start(c){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c.acc,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.scale.setScalar(.45);o.visible=false;arena.add(o);c.proj=o},
   end(c){if(c.proj){arena.remove(c.proj);c.proj.material.dispose();c.proj=null}},
   pose(c,u){const f=c.f;setA(c,f.x,.25*eio(seg(u,0,.3))*(1-seg(u,.75,1)),f.z,-.1*seg(u,0,.3),0,u*2);c.glowT=1-seg(u,.62,.9);
     const o=c.proj;if(!o)return;o.visible=u>.35&&u<.62;if(o.visible){const w=seg(u,.35,.62),hx=c.A.position.x,hy=c.A.position.y+H_OF[c.at],tx=c.vs.x-c.dir*R_OF[c.vt],ty=.75;o.position.set(lerp(hx,tx,w),lerp(hy,ty,w)+Math.sin(Math.PI*w)*.4,0);if(Math.random()<.6)sparks(o.position.x,o.position.y,0,c.acc,1,.6)}},
   hits:[final?{u:.62,...fin(k,ko,.75)}:{u:.62,k,y:.75}],ev:[{u:.35,fx:()=>tone([880,1320],.06,'sine',.07)}]}),
 orbs:(k=.5,cam='side',final,ko)=>F({dur:1.0,cam,start(c){c.orbs=[0,1,2].map(()=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c.acc,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.scale.setScalar(.35);arena.add(o);return o})},
   end(c){for(const o of c.orbs||[]){arena.remove(o);o.material.dispose()}c.orbs=[]},
   pose(c,u){const f=c.f;setA(c,f.x,.05+.04*Math.sin(u*10),f.z,0,0,u*6);c.glowT=1;c.orbs.forEach((o,i)=>{const T0=.35+i*.17,a=u*14+i*Math.PI*2/3,ox=f.x+Math.cos(a)*.55,oz=Math.sin(a)*.55;o.visible=u<T0+.1;
     if(u<T0)o.position.set(ox,1.0,oz);else{const w=seg(u,T0,T0+.1);o.position.set(lerp(ox,c.vs.x-c.dir*R_OF[c.vt],w),lerp(1.0,.75,w),lerp(oz,0,w))}})},
   hits:[{u:.45,k},{u:.62,k},final?{u:.79,...fin(k*3,ko)}:{u:.79,k:k*1.3}],ev:[{u:.05,fx:()=>tone([880,1175],.1,'sine',.06)}]}),
 shock:(k=1,cam='side',final,ko)=>F({dur:.85,cam,start(c){c.ring=null},
   pose(c,u){const f=c.f;if(u<.3)setA(c,f.x,.55*eout(u/.3),f.z,-.1,0,0,1.08);else if(u<.38)setA(c,f.x,.55*(1-ein(seg(u,.3,.38))),f.z,.1,0,0,1);else setA(c,f.x,0,f.z,0,0,0,1-.2*Math.exp(-(u-.38)*20));c.glowT=u<.38?1:0;
     if(c.ring){const w=seg(u,.38,.66);c.ring.position.x=lerp(f.x,c.vs.x,w);c.ring.scale.setScalar(1+w*1.5);c.ring.material.opacity=1-seg(u,.62,.75)}},
   end(c){if(c.ring){arena.remove(c.ring);c.ring.material.dispose();c.ring=null}},
   hits:[final?{u:.66,...fin(k,ko,.2)}:{u:.66,k,type:'up',y:.2}],ev:[{u:.38,fx:c=>{boom(50,.55);c.shake=.14;groundCrack(c.A.position.x,0,2);shock(c.A.position.x,0,c.acc,2.5);
     const r=new THREE.Mesh(new THREE.TorusGeometry(.3,.06,8,40),glowMat(c.acc));r.rotation.x=Math.PI/2;r.position.set(c.A.position.x,.06,0);arena.add(r);c.ring=r}}]}),
 crown:(k=1.8,cam='low',final=true,ko='crumble')=>F({dur:.95,cam,start(c){const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,10,48),glowMat(c.acc));r.rotation.x=Math.PI/2;arena.add(r);c.ring=r},
   end(c){if(c.ring){arena.remove(c.ring);c.ring.material.dispose();c.ring=null}},
   pose(c,u){const f=c.f;setA(c,f.x,.15*eio(seg(u,0,.3)),f.z,-.08,0,0);c.glowT=1;const r=c.ring;if(r){r.position.set(c.vs.x,lerp(2.8,H_OF[c.vt]*.6,eio(seg(u,0,.74))),0);r.scale.setScalar(u<.74?1:Math.max(.05,1-seg(u,.74,.8)));r.visible=u<.82}},
   hits:[{u:.78,...fin(k,ko,.8)}],ev:[{u:.05,fx:()=>tone([392,523,659,784],.1,'triangle',.07)}]}),
 beam:(k=1.8,cam='low',final=true,ko='shatter')=>F({dur:1.0,cam,start(c){c.bm=null},
   end(c){if(c.bm){arena.remove(c.bm);c.bm.material.dispose();c.bm=null}},
   pose(c,u){const f=c.f;setA(c,f.x,.5*eio(seg(u,0,.35))*(1-seg(u,.85,1)),f.z,-.12,0,u*4);c.glowT=1;
     if(u<.5&&Math.random()<.5){const a=Math.random()*6.3;sparks(f.x+Math.cos(a)*.8,1+Math.random()*.6,Math.sin(a)*.8,c.acc,1,.3)}
     const on=u>.5&&u<.85;if(on&&!c.bm){const x0=c.A.position.x,y0=c.A.position.y+H_OF[c.at],x1=c.vs.x,y1=.7,L=Math.hypot(x1-x0,y1-y0);c.bm=new THREE.Mesh(new THREE.CylinderGeometry(.07,.14,L,16,1,true),glowMat(c.acc));c.bm.position.set((x0+x1)/2,(y0+y1)/2,0);c.bm.rotation.z=Math.atan2(y1-y0,x1-x0)-Math.PI/2;arena.add(c.bm)}
     if(c.bm){c.bm.visible=on;const p=1+Math.sin(u*80)*.25;c.bm.scale.set(p,1,p)}},
   hits:[{u:.6,...fin(k,ko,.7)}],ev:[{u:.05,fx:()=>tone([523,659,784,1047],.09,'sine',.07)},{u:.5,fx:()=>whoosh(.4,600,3000,.15)}]}),
 outro:()=>F({dur:.9,cam:'wide',pose(c,u){const f=c.f,w=seg(u,.15,.6);setA(c,f.x,Math.max(0,f.y*(1-eio(seg(u,0,.15))))+Math.sin(Math.PI*w)*.3,f.z,0,0,eio(w)*Math.PI*2,u>.6&&u<.7?.85:1)}}),
};
const COMBOS={
 p:[{name:'Brawler',b:()=>[mv.hop(2),mv.bash(.9),mv.headbutt(.7),mv.uppercut(1.8,'low',true,'launch')]},
    {name:'Spin Slam',b:()=>[mv.glide(.25,1),mv.spin3(.5),mv.slam(1.8,'low',true,'shatter')]},
    {name:'Scrapper',b:()=>[mv.hop(1,.36),mv.sweep(.8),mv.bash(.9,'over'),mv.dash(1.8,'low',true,'slice')]}],
 n:[{name:'Stampede',b:()=>[mv.gallop(),mv.stomp(.8),mv.stomp(.9,'rev'),mv.slam(1.8,'low',true,'shatter')]},
    {name:'Lance Run',b:()=>[mv.gallop(.5),mv.dash(.8),mv.dash(.8,'rev'),mv.stomp(1.8,'low',true,'crumble')]},
    {name:'Sky Rider',b:()=>[mv.leapIn(),mv.bash(.8,'rev'),mv.headbutt(.8,'side'),mv.uppercut(1.8,'low',true,'launch')]}],
 b:[{name:'Holy Cross',b:()=>[mv.glide(.5,.5),mv.slash(.8,1),mv.slash(.9,-1,'rev'),mv.beam(1.8,'low',true,'crumble')]},
    {name:'Phantom',b:()=>[mv.glide(0,0,.9),mv.teleport(),mv.bash(.9,'rev'),mv.slam(1.8,'low',true,'shatter')]},
    {name:'Judgment',b:()=>[mv.glide(.2,0,.9,'over'),mv.bolt(.8),mv.bolt(.9,'side'),mv.dash(1.8,'low',true,'slice')]}],
 r:[{name:'Battering Ram',b:()=>[mv.march(.4),mv.bash(1.1),mv.bash(1.0,'rev'),mv.slam(1.9,'low',true,'shatter')]},
    {name:'Siege Spin',b:()=>[mv.march(),mv.bash(1.0),mv.spin3(.6,'orbit',true,'launch')]},
    {name:'Earthquake',b:()=>[mv.leapIn(.4),mv.shock(1.0),mv.slam(1.9,'low',true,'crumble')]}],
 q:[{name:'Royal Orbs',b:()=>[mv.glide(0,1.5,.9),mv.orbs(.6),mv.beam(1.8,'low',true,'shatter')]},
    {name:'Blade Dance',b:()=>[mv.teleport(),mv.dash(.8),mv.dash(.8,'rev'),mv.dash(1.8,'low',true,'slice')]},
    {name:'Tempest',b:()=>[mv.glide(.3,1),mv.spin3(.5),mv.bolt(1.8,'low',true,'launch')]}],
 k:[{name:'Crown of Light',b:()=>[mv.march(),mv.shock(1.0),mv.crown(1.8,'low',true,'crumble')]},
    {name:'Royal Decree',b:()=>[mv.march(),mv.bash(.9),mv.bash(1.0,'rev'),mv.slam(1.8,'low',true,'shatter')]},
    {name:'Thunder King',b:()=>[mv.march(),mv.bolt(.8),mv.shock(1.8,'side',true,'launch')]}],
};
let clip=null;
function startClip(at,ac,vt,vc,cb,forceIdx){
  if(clip)endClip();
  for(const o of[...arena.children])if(o.userData&&o.userData.t&&o.isGroup)arena.remove(o);// any piece left over from before
  drawArena();for(const f of fx){arena.remove(f.mesh);dispose(f.mesh)}fx.length=0;
  const A=makePiece(ac,at),V=makePiece(vc,vt);
  for(const g of[A,V]){g.rotation.order='ZYX';g.rotation.set(0,0,0);arena.add(g)}
  V.traverse(o=>{if(o.isMesh&&o.material===MATS[vc]){o.material=o.material.clone();V.userData.body=o.material;V.userData.bodyMesh=o}});
  let accMat=null,accBase=0;A.traverse(o=>{if(o.isMesh&&o.material===ACC[ac]){o.material=o.material.clone();accMat=o.material;accBase=o.material.emissiveIntensity;if(!THEMES[theme].neon){accMat.emissive.set(0xffc04d);accBase=0}}});
  // cracks: a layer over the victim's body that each hit draws on
  let crk=null;const bm=V.userData.bodyMesh;if(bm){const cv=document.createElement('canvas');cv.width=cv.height=512;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(bm.geometry,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));mesh.scale.setScalar(1.004);V.add(mesh);crk={g:cv.getContext('2d'),tex,mesh,n:0}}
  // pick one of this piece's combos (never the same one twice in a row)
  const L=COMBOS[at];let idx=forceIdx!=null?forceIdx:Math.floor(Math.random()*L.length);const last=+(localStorage.getItem('oa.chess.combo.'+at)??-1);
  if(forceIdx==null&&L.length>1&&idx===last)idx=(idx+1+Math.floor(Math.random()*(L.length-1)))%L.length;localStorage.setItem('oa.chess.combo.'+at,idx);
  const combo=L[idx],beats=[...combo.b(),mv.outro()];
  // the slam finisher lands on top of the victim, whatever its height
  for(const b of beats)for(const h of b.hits)if(h.final&&h.y==null)h.y=H_OF[vt]*.6;
  const acc=THEMES[theme].neon?(ac==='w'?0x5eead4:0xff4fa8):0xffd166;
  const c=clip={A,V,at,vt,ac,vc,beats,bi:-1,bt:0,t:0,cb,stop:0,slow:0,fovKick:0,shake:0,glowT:0,accMat,accBase,crack:crk,acc,col:vc==='w'?0xfff0d6:0xff9a6a,
    contact:R_OF[at]+R_OF[vt]-.03,dir:1,face:0,vFace:vt==='n'?Math.PI:0,dodge:vt==='q',dodged:false,lastGhost:0,shot:'',cp:new THREE.Vector3(),cl:new THREE.Vector3(),orbs:[],
    vs:{x:VX,y:0,z:0,vx:0,vy:0,tilt:0,tiltV:0,spin:0,spinV:0,tum:0,tumV:0,sq:1,zT:0,launched:false,crumble:null,t0:0}};
  A.position.set(AX,0,0);
  if(vt==='n')c.vs.tiltV=-3;// a knight rears back as the attacker comes
  const ui=$('clipui');ui.querySelector('.cap').innerHTML=`<span>${GLYPH[ac][at]}</span> ${PNAME[at]} <i>takes</i> ${PNAME[vt]} <span>${GLYPH[vc][vt]}</span><small>${esc(combo.name)}</small>`;ui.classList.remove('hide');requestAnimationFrame(()=>ui.classList.add('on'));
  nextBeat(c);vStep(c,0);camStep(c,0,true);
}
function nextBeat(c){const ob=c.beats[c.bi];if(ob&&ob.end)ob.end(c);c.bi++;c.bt=0;const b=c.beats[c.bi];if(!b)return;
  const A=c.A;c.f={x:A.position.x,y:A.position.y,z:A.position.z};c.dir=Math.sign(c.vs.x-A.position.x)||c.dir;c.face=c.dir>0?0:Math.PI;
  for(const h of b.hits)h.done=false;for(const e of b.ev)e.done=false;
  // the queen sidesteps the first real blow of the combo
  if(c.dodge&&!c.dodged&&b.hits.length&&!b.hits.every(h=>h.final)){c.vs.zT=.55;c.dodgeBeat=c.bi}else if(c.dodgeBeat!=null&&c.bi>c.dodgeBeat)c.vs.zT=0;
  if(b.start)b.start(c)}
function camStep(c,dt,snap){
  const b=c.beats[Math.min(c.bi,c.beats.length-1)],u=b?clamp01(c.bt/b.dur):1,shot=b?b.cam:'wide',A=c.A.position,s=c.vs,ax=A.x,vx=c.V.visible?s.x:Math.max(-3,Math.min(3,s.x)),m=(ax+vx)/2,d=Math.abs(vx-ax),h=Math.max(A.y,c.V.visible?s.y:0),D=c.dir;let p,l;
  if(shot==='side'){p=[m,1.0+h*.45,2.7+d*.7+h*.45];l=[m,.62+h*.5,0]}
  else if(shot==='over'){p=[ax-1.9*D,1.45+A.y*.5,1.5];l=[vx-.2*D,.65+s.y*.5,0]}
  else if(shot==='rev'){p=[vx+.9*D,.95+h*.3,2.5+h*.4];l=[m,.68+h*.4,0]}
  else if(shot==='low'){p=[vx-(1.9+h*.5)*D,.42,1.75+h*.5];l=[vx-.15*D,.78+h*.55,0]}
  else if(shot==='top'){p=[m-.4,3.4+h*.5,2.3];l=[m,.35+h*.4,0]}
  else if(shot==='orbit'){const a=.65-u*1.3;p=[m+Math.sin(a)*(3.0+h),1.1+h*.4,Math.cos(a)*(3.0+h)];l=[m,.62+h*.5,0]}
  else{p=[lerp(m-.6,-.3,eio(u)),lerp(1.2,2.6,eio(u)),lerp(2.9,5.4,eio(u))];l=[m,.55,0]}
  if(snap||shot!==c.shot){c.shot=shot;c.cp.set(...p);c.cl.set(...l)}else{const k=Math.min(1,dt*7);c.cp.lerp(new THREE.Vector3(...p),k);c.cl.lerp(new THREE.Vector3(...l),k)}
  const sh=c.shake;cam.position.set(c.cp.x+(Math.random()-.5)*sh,c.cp.y+(Math.random()-.5)*sh,c.cp.z+(Math.random()-.5)*sh);cam.up.set(0,1,0);cam.lookAt(c.cl);
  cam.fov=38-c.fovKick;cam.updateProjectionMatrix()}
function stepClip(dt){
  const c=clip;if(!c)return;
  c.shake=Math.max(0,c.shake-dt*.7);c.fovKick*=Math.exp(-dt*9);
  // freeze-frame on impact: everything holds for a moment, only the camera shakes
  if(c.stop>0){c.stop-=dt;camStep(c,dt);return}
  let sc=1;if(c.slow>0){c.slow-=dt;sc=.3}
  const d=dt*sc;c.t+=d;
  const b=c.beats[c.bi];
  if(b){c.bt+=d;const u=Math.min(1,c.bt/b.dur);c.glowT=0;b.pose(c,u);
    for(const e of b.ev)if(!e.done&&u>=e.u){e.done=true;try{e.fx(c)}catch(err){console.warn(err)}}
    for(const h of b.hits)if(!h.done&&u>=h.u){h.done=true;landHit(c,h);if(c.stop>0)break}
    if(b.fast&&c.t-c.lastGhost>.035){c.lastGhost=c.t;ghost(c)}
    if(c.accMat)c.accMat.emissiveIntensity+=(c.accBase+c.glowT*3.5-c.accMat.emissiveIntensity)*Math.min(1,d*10);
    if(u>=1&&c.stop<=0)nextBeat(c)}
  for(let i=0;i<4;i++)vStep(c,d/4);
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.age+=d;f.upd(f,d);if(f.age>=f.life){arena.remove(f.mesh);dispose(f.mesh);fx.splice(i,1)}}
  camStep(c,dt);
  if(c.bi>=c.beats.length)endClip();
}
function endClip(silent){const c=clip;if(!c)return;clip=null;const b=c.beats[c.bi];if(b&&b.end)b.end(c);
  for(const f of fx){arena.remove(f.mesh);dispose(f.mesh)}fx.length=0;arena.remove(c.A,c.V);if(c.crack){c.crack.tex.dispose();c.crack.mesh.material.dispose()}renderer.localClippingEnabled=false;
  cam.fov=38;cam.updateProjectionMatrix();
  const ui=$('clipui');ui.classList.remove('on');setTimeout(()=>{if(!clip)ui.classList.add('hide')},250);
  placeCam();req();if(!silent&&c.cb)c.cb()}
/* ============================================================ camera */
const camS={th:flipped?Math.PI:0,ph:.8,d:15,y:0,h:0},camT={...camS};let topView=false,BASE_PH=.8,BASE_D=15,BASE_Y=0,resized=false,orbit=null,shown=0;
function setView(){const base=flipped?Math.PI:0;camT.th=base+Math.round((camT.th-base)/(Math.PI*2))*Math.PI*2;camT.ph=topView?.02:BASE_PH;camT.d=topView?TOP_D:BASE_D;camT.y=topView?TOP_Y:BASE_Y;camT.h=0;$('bView').title=topView?'3D view':'Top view';$('bView').setAttribute('aria-pressed',topView);req()}
let TOP_D=15,TOP_Y=0;
function placeCam(){if(window.__camLook){const L=window.__camLook;cam.position.set(...L.p);cam.up.set(0,1,0);cam.lookAt(...L.t);return}const sp=Math.sin(camS.ph),z=-camS.y*Math.cos(camS.th),x=-camS.y*Math.sin(camS.th);
  cam.position.set(x+camS.d*sp*Math.sin(camS.th)+(Math.random()-.5)*shake,camS.h+camS.d*Math.cos(camS.ph)+(Math.random()-.5)*shake,z+camS.d*sp*Math.cos(camS.th));
  cam.up.set(0,1,0);if(camS.ph<.05)cam.up.set(-Math.sin(camS.th),0,-Math.cos(camS.th));cam.lookAt(x,camS.h,z)}
// how far away the camera has to be for the whole board (and, where there is room, the other student's face) to be in the picture
const fit=new THREE.PerspectiveCamera(38,1,.5,140);
function fitD(ph,y,asp,pts){let lo=8,hi=70;for(let i=0;i<18;i++){const d=(lo+hi)/2;fit.aspect=asp;fit.updateProjectionMatrix();fit.position.set(0,d*Math.cos(ph),-y+d*Math.sin(ph));fit.up.set(0,ph<.05?0:1,ph<.05?-1:0);fit.lookAt(0,0,-y);fit.updateMatrixWorld();const ok=pts.every(p=>{const v=p.clone().project(fit);return Math.abs(v.x)<=.97&&Math.abs(v.y)<=.965});if(ok)hi=d;else lo=d}return hi}
const EDGE=[[-4.8,0,4.8],[4.8,0,4.8],[-4.8,0,-4.8],[4.8,0,-4.8],[-3.5,1.2,-3.5],[3.5,1.2,-3.5]].map(p=>new THREE.Vector3(...p));
function resize(){const r=$('stage').getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),asp=w/h;renderer.setSize(w,h,false);cam.aspect=asp;cam.fov=38;cam.updateProjectionMatrix();
  // on a low picture the board comes first; elsewhere the student on the other side is seen as well
  const face=h>330;BASE_PH=face?(asp<1?.74:.86):.72;{const pts=face?[...EDGE,new THREE.Vector3(0,asp<1?8:8.7,-6.85)]:EDGE;BASE_D=99;for(let y=0;y<=5;y+=.25){const d=fitD(BASE_PH,y,asp,pts);if(d<BASE_D-.05){BASE_D=d;BASE_Y=y}}}TOP_D=fitD(.02,0,asp,EDGE.slice(0,4));TOP_Y=asp<1?.45:0;   // held upright, the buttons are above the board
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
const RANKS=[[0,'Pawn'],[600,'Knight'],[800,'Bishop'],[1000,'Rook'],[1200,'Queen'],[1400,'King'],[1600,'Grandmaster']];
const rankOf=e=>{let r=RANKS[0][1];for(const[x,n]of RANKS)if(e>=x)r=n;return r};
const meInfo=B&&B.me||{name:'You',elo:800};
const oppInfo=ONLINE?(B.opp||{name:'Opponent',elo:800}):{name:BOT.name,elo:BOT.elo,bot:true,title:BOT.title};
const BOT_ICON=['♟','♞','♝','♜','♛','♚'];
function cardHTML(info,color,isMe){
  const av=info.svg||(info.bot?`<img src="art/chess/bot-${LVL}.webp" alt="">`:`<span>${GLYPH[color].k}</span>`);
  return`<div class="av">${av}</div><div class="nm" title="${esc(info.name)}">${esc(info.name)}</div><div class="sub"><i class="side s${color}"></i>${color==='w'?'White':'Black'} · <b>${info.elo||800}</b></div><div class="clk${ONLINE?'':' off'}" id="clk${color}">5:00</div><div class="caps" id="caps${color}"></div>`}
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
const myTurn=()=>!over&&!busy&&!clip&&game.turn()===ME_COLOR&&(!ONLINE||net.ready);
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
  // a capture cuts to a battle clip; the board jumps straight to the result underneath
  const useClip=clipsOn&&!!info.cap&&!!g;
  if(useClip){
    const cg=pieces[info.capSq];if(cg){delete pieces[info.capSq];toSide(cg)}
    pieces[info.to]=g;place(g,info.to);g.position.y=0;
    if(info.promo){scene.remove(g);const ng=makePiece(info.piece&8?'b':'w',info.promo);place(ng,info.to);scene.add(ng);pieces[info.to]=ng}
  }else{
    const cg=info.cap&&pieces[info.capSq];if(cg){delete pieces[info.capSq];if(!by)setTimeout(()=>{toSide(cg);ring(sx(info.capSq),sz(info.capSq),0xffd166)},dropped?0:140)}
    const land=()=>{
      if(info.promo){scene.remove(g);const ng=makePiece(info.piece&8?'b':'w',info.promo);place(ng,info.to);ng.scale.setScalar(.01);scene.add(ng);pieces[info.to]=ng;
        tween(.4,k=>{const s=.01+ease(k)*.99;ng.scale.setScalar(s)});ring(sx(info.to),sz(info.to),0xffd166);banner('Promoted to a '+{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[info.promo]+'!','gold')}
      if(by&&cg){toSide(cg);ring(sx(info.capSq),sz(info.capSq),0xffd166)}
      if(by)after();req()};
    if(g){pieces[info.to]=g;if(dropped){place(g,info.to);g.position.y=0;land()}else if(by){hand=true;g.userData.sq=info.to;by.move(V3(sx(info.from),0,sz(info.from)),V3(sx(info.to),0,sz(info.to)),TIP[g.userData.t],g.userData.t==='n'?1.5:cg?1.3:.8,ONLINE,(x,y,z)=>{g.position.set(x,y,z)},land)}else animMove(g,info.to,g.userData.t==='n',land)}
  }
  if(info.rook){const r=pieces[info.rook[0]];delete pieces[info.rook[0]];if(r){pieces[info.rook[1]]=r;setTimeout(()=>animMove(r,info.rook[1],false),120)}}
  const st=game.status();
  if(mine&&ONLINE)netAfterMove();
  if(!ONLINE&&B&&B.progress)try{B.progress(game.moves.slice(),ME_COLOR)}catch(e){}
  after=()=>{
    react(info,mine);
    if(info.check){SND.check();shake=.06}else if(useClip){}else if(info.cap)SND.cap();else if(info.castle)SND.castle();else SND.move();
    if(!st.over){if(info.check)banner('Check!','chk');else if(info.castle)banner('Castled');else if(info.ep)banner('En passant!','gold');
      else if(info.promo&&useClip)banner('Promoted to a '+{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[info.promo]+'!','gold');
      else if(info.cap&&(info.cap&7)===5&&!useClip)banner('Queen captured!','gold')}
    refresh();
    if(st.over)finish(st);
    else if(!ONLINE&&game.turn()===opp)botTurn();
  };
  if(useClip){refresh();const T=' pnbrqk';startClip(T[info.piece&7],info.piece&8?'b':'w',T[info.cap&7],info.cap&8?'b':'w',after)}
  else if(hand)refresh();else after();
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
function takeBack(){if(busy||over||clip||!game.moves.length)return;for(const c in men)men[c].finish();anims.length=0;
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
function lastGrace(){const n=game.caps.length;return n&&game.caps[n-1]?CLIP_GRACE:0}
function remaining(c){const i=ci(c);if(!net.at||game.turn()!==c||over)return net.clk[i];return net.clk[i]-Math.max(0,snow()-net.at-lastGrace())}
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
  if(!clip&&om.length>game.moves.length&&game.moves.every((m,i)=>om[i]===m)){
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
  if(over)return;if(clip)endClip(true);over=st;sel=null;busy=false;$('thinking').classList.add('hide');hideOffer();$('promo').classList.add('hide');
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
$('clipui').addEventListener('pointerdown',e=>{e.stopPropagation();endClip()});
const cb2=()=>{$('bClips').setAttribute('aria-pressed',!clipsOn);$('bClips').title=clipsOn?'Battle clips on':'Battle clips off'};cb2();
$('bClips').onclick=()=>{clipsOn=!clipsOn;localStorage.setItem('oa.chess.clips',clipsOn?'1':'0');cb2();banner(clipsOn?'Battle clips on':'Battle clips off')};
addEventListener('keydown',e=>{if(clip&&(e.key===' '||e.key==='Escape'||e.key==='Enter')){e.preventDefault();endClip();return}if(e.key==='Escape'){sel=null;showMarks()}if(e.key==='f'||e.key==='F')$('bFlip').click();if(e.key==='t'||e.key==='T')$('bView').click()});

/* ============================================================ a slow computer gets less detail, but never a picture coarser than its screen */
const DPR=devicePixelRatio||1,TIERS=[[Math.min(2,Math.max(DPR,1)),2048],[Math.min(DPR,1.5),1024],[Math.min(DPR,1),1024],[Math.min(DPR,1),0]];let tier=0,times=[],settled=false,first=0;
function quality(l){tier=Math.max(0,Math.min(TIERS.length-1,l));const[p,s]=TIERS[tier];renderer.setPixelRatio(p);sun.castShadow=s>0;if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}resize()}
function pace(ms){if(settled||clip||intro>0||!(ms<200))return;times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIERS.length-1)return quality(tier+1);settled=true;if(mid>first*.85)quality(0)}

/* ============================================================ loop */
let lastT=performance.now();
function loop(t){if(window.__hold)return;requestAnimationFrame(loop);const ms=t-lastT;lastT=t;tickAll(Math.max(0,Math.min(.05,ms/1000)),ms,t)}
function tickAll(dt,ms,t){
  for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;const k=Math.min(1,a.t/a.dur);a.fn(k);if(k>=1){anims.splice(i,1);a.done&&a.done()}}
  stepParts(dt);
  for(const k in pieces){const g=pieces[k],ao=g.userData.ao;if(ao){ao.position.y=.003-g.position.y;ao.material.opacity=.6*Math.max(0,1-g.position.y*1.6)}}
  // camera eases toward where it's been asked to be
  let moving=false;for(const k of['th','ph','d','y','h']){const d=camT[k]-camS[k];if(Math.abs(d)>1e-4){camS[k]+=d*Math.min(1,dt*(intro>0?2.6:7));moving=true}}
  if(shake>0){shake=Math.max(0,shake-dt*.25);moving=true}
  if(intro>0)intro-=dt;
  if(over&&shown>0){shown+=dt;if(shown>1.3&&!orbit&&!dragging&&!topView&&!looking){camT.th=(flipped?Math.PI:0)+1.38+Math.sin((shown-1.3)*.22)*.3;camT.ph=1.18;camT.d=Math.max(30,TOP_D*1.9);camT.y=0;camT.h=1.5;camera2=true;moving=true}}
  for(const c in men){const near=Math.cos(camS.th)*(c==='w'?1:-1)*Math.sin(camS.ph)>.5||camS.ph<.4;men[c].fade=Math.max(0,Math.min(1,(men[c].fade??1)+(near?-dt:dt)*4));see(men[c]);men[c].step(dt)}
  if(glow.visible){glow.material.opacity=.55+Math.sin(t/180)*.35;moving=true}
  if(clip){stepClip(dt);if(clip)renderer.render(arena,cam);return}
  placeCam();
  pace(ms);if(!quiet)renderer.render(scene,cam)}
// whoever sits with their back to the camera fades away, so nobody is ever in front of the board
function see(m){const f=m.fade;m.st.root.visible=f>0;const on=f>0&&f<1;if(!m.mats){m.mats=[];m.st.root.traverse(o=>{if(!o.isMesh)return;const thin=q=>{const n=q.clone();n.alphaHash=true;return n},a=o.material;m.mats.push({o,a,b:Array.isArray(a)?a.map(thin):thin(a)})})}
  // the grainy materials are only worn during the fade: on a face they would make the edges of the painted eyes and mouth grainy too
  if(on!==!!m.thin){m.thin=on;for(const q of m.mats){if(on&&q.b.color)q.b.color.copy(q.a.color);q.o.material=on?q.b:q.a}}if(on)for(const q of m.mats)for(const n of[q.b].flat())n.opacity=f}
let quiet=false,intro=1.4,looking=false,camera2=false;

/* ============================================================ start */
const bar=v=>$('bar').style.width=v*100+'%';bar(.15);quality(0);
if(!ONLINE&&B&&B.resume&&Array.isArray(B.resume))for(const m of B.resume)if(!game.move(m))break;
syncBoard();
if(game.moves.length){const L=game.moves.length;lastMove={from:game.moves[L-1].slice(0,2),to:game.moves[L-1].slice(2,4)}}
refresh();
// the game never waits longer than this for the students, and goes on without them if they cannot be loaded
const seats=Promise.all([[ME_COLOR,meInfo.look||LOOK],[opp,ONLINE?oppInfo.look||PALS[1]:PALS[LVL]]].map(([c,l],i)=>makePlayer(scene,l,c==='w').then(q=>{men[c]=q;bar(.55+.2*i)}).catch(e=>console.warn(e))));
if(ONLINE){$('moves').innerHTML=`<div class="empty" id="wait">Waiting for ${esc(oppInfo.name)} to join…</div>`;netInit()}
await Promise.race([seats,new Promise(r=>setTimeout(r,ONLINE?6000:15000))]);
for(const f of[.5,1]){for(const k in men){men[k].fade=f;see(men[k])}renderer.compile(scene,cam)}placeCam();renderer.render(scene,cam);bar(1);$('load').classList.add('gone');setTimeout(()=>$('load')?.remove(),450);
lastT=performance.now();requestAnimationFrame(loop);
if(!ONLINE){const st=game.status();if(st.over)finish(st);else if(game.turn()===opp)setTimeout(botTurn,900);else setTimeout(()=>{if(!over)banner(game.moves.length?'Welcome back: your move':`You play ${ME_COLOR==='w'?'White':'Black'} against ${BOT.name}`);men[ME_COLOR]&&men[ME_COLOR].set('think')},900)}
window.__chessTest={game,playMove,finish,net,pieces,remaining,get over(){return over},cam,scene,renderer,req,camT,camS,startClip,men,took,anims,THREE,quality,get tier(){return tier},get clip(){return clip},
  step(dt,n=1){quiet=true;while(n-->0)tickAll(dt,16,performance.now());quiet=false},hold(v){const was=window.__hold;window.__hold=v;if(was&&!v){lastT=performance.now();requestAnimationFrame(loop)}},skipIntro(){intro=0;Object.assign(camS,camT)},
  clipRun(sec){let n=Math.round(sec/.016);while(clip&&n-->0)stepClip(.016);if(clip)renderer.render(arena,cam);return !!clip}};
