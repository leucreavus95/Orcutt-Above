/* The look, the sound and the controls of Desk Defense. What happens in the game (waves, hits, coins) is decided in desk-rules.js; this draws it.
   The game stands on top of a school desk: homework climbs out of the paper tray and walks along a strip of paper to the student's backpack.
   Tools, homework and flying things are one instanced mesh per kind, so a full desk costs few drawings; only the bosses and the student are real figures. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {mergeGeometries} from './three-bgu.js';
import {clone} from './three-skel.js';
import {makeStudent} from './student3d.js?v=202612261150';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261150';
import * as K from './rumble-pose.js?v=202612261150';
import {foeSkin} from './realm-foeskin.js?v=202612261150';
import {newGame,TOOLS,KEYS,FOES,GW,GH,FAN,HEARTS,PER,DESKS,BOSS} from './desk-rules.js?v=202612261150';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),TAU=Math.PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
let sd=7;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const X=x=>x-(GW-1)/2,Z=y=>y-(GH-1)/2;   // from a cell to the place on the desk
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.04;R.shadowMap.enabled=true;R.localClippingEnabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#c99a63');
const camera=new THREE.PerspectiveCamera(26,1.6,1,200);
scene.add(new THREE.HemisphereLight('#fff6e8','#8a7a70',1.7));
const sun=new THREE.DirectionalLight('#fff0d4',2.5);sun.position.set(-9,17,8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:9,bottom:-9,near:4,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;scene.add(sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes ----------
   A part is a shape with one color; parts are joined into one mesh. UV (0,0) of the print picture is plain white, so only the parts that ask for it show print. */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1],keepUV){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  if(!keepUV)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2).fill(.004),2));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(9)),ball=new THREE.SphereGeometry(1,14,10),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n),lathe=(l,n=26)=>new THREE.LatheGeometry(l.map(p=>new THREE.Vector2(...p)),n);
function slab(w,h,d,r=.08,b=.03,n=2,c=4){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:n,curveSegments:c});g.translate(0,0,-d/2+b);return g}
const flat=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-Math.PI/2);          // w wide, h high, d deep, lying down
const group=(ps,at=[0,0,0],turn=[0,0,0],s=1)=>{const m=new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(s,s,s));return ps.flat(9).map(g=>g.clone().applyMatrix4(m))};
const PRINT={quiz:[.02,.02,.32,.48],lines:[.35,.02,.65,.48],book:[.68,.02,.98,.48],binder:[.02,.52,.32,.98],chart:[.35,.52,.65,.98],sign:[.68,.52,.98,.635]};
const prints=()=>canvas(1024,1024,(x,N)=>{x.fillStyle='#fff';x.fillRect(0,0,N,N);const at=(k,f)=>{const[u0,v0,u1,v1]=PRINT[k];x.save();x.translate(u0*N,(1-v1)*N);x.beginPath();x.rect(0,0,(u1-u0)*N,(v1-v0)*N);x.clip();f((u1-u0)*N,(v1-v0)*N);x.restore()};
  const rule=(w,h,y0)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.strokeStyle='#5c9fe0';x.lineWidth=4;for(let y=y0;y<h;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.strokeStyle='#ff9aa8';x.beginPath();x.moveTo(40,0);x.lineTo(40,h);x.stroke()};
  at('lines',(w,h)=>rule(w,h,40));
  at('quiz',(w,h)=>{rule(w,h,270);x.fillStyle='#fffdf4';x.fillRect(0,0,w,256);x.fillStyle='#22242c';x.font='66px '+FONT;x.textAlign='center';x.fillText('POP QUIZ',w/2,72);x.strokeStyle='#d7263d';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(w-86,h-104);x.lineTo(w-34,h-42);x.moveTo(w-34,h-104);x.lineTo(w-86,h-42);x.stroke()});
  at('book',(w,h)=>{x.fillStyle='#b3202f';x.fillRect(0,0,w,h);x.strokeStyle='#ffd27a';x.lineWidth=7;x.strokeRect(18,18,w-36,h-36);x.fillStyle='#ffd27a';x.font='88px '+FONT;x.textAlign='center';x.fillText('MATH',w/2,116);x.font='30px '+FONT;x.fillText('900 PAGES',w/2,h-44)});
  at('binder',(w,h)=>{x.fillStyle='#2b6cb8';x.fillRect(0,0,w,h);x.fillStyle='#fffdf4';x.fillRect(54,36,w-108,86);x.fillStyle='#22242c';x.font='52px '+FONT;x.textAlign='center';x.fillText('ESSAYS',w/2,98)});
  at('chart',(w,h)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.fillStyle='#d7263d';x.fillRect(0,0,w,92);x.fillStyle='#fff';x.font='58px '+FONT;x.textAlign='center';x.fillText('STAR CHART',w/2,68);const C=['#ffb400','#23b26d','#2f8bff','#e2474b'];for(let r=0;r<5;r++)for(let c=0;c<4;c++){const X=46+c*72,Y=138+r*70;x.strokeStyle='#c9d2e6';x.lineWidth=3;x.strokeRect(X-34,Y-32,68,64);if(r*4+c<14){x.fillStyle=C[(r+c)%4];x.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,q=i%2?11:25;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.fill()}}});
  at('sign',(w,h)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.fillStyle='#d7263d';x.font='58px '+FONT;x.textAlign='center';x.fillText('HOMEWORK',w/2,82)})});
const paper=texture(prints()),solid=new THREE.MeshStandardMaterial({vertexColors:true,map:paper,roughness:.58});
function printed(g,face,k){const uv=g.attributes.uv,[u0,v0,u1,v1]=PRINT[k],n=g.attributes.normal;for(let i=0;i<uv.count;i++){const on=face(n.getX(i),n.getY(i),n.getZ(i));if(on)uv.setXY(i,mix(u0,u1,uv.getX(i)),mix(v0,v1,uv.getY(i)));else uv.setXY(i,.004,.004)}return g}
const mesh=(g,m=solid,into=scene,cast=true,get=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=get;into.add(o);return o};
// a pencil lying along +z, its tip at the front. r: how thick, l: how long
const pencil=(c,r=.05,l=.8)=>[part(rod(r,r,l,6),c,[0,0,-r*2],[Math.PI/2,0,0]),part(rod(0,r,r*4,6),'#f0c795',[0,0,l/2],[Math.PI/2,0,0]),part(rod(0,r*.4,r*1.6,6),c==='#ffc21f'?'#26262e':c,[0,0,l/2+r*1.25],[Math.PI/2,0,0]),part(rod(r*1.04,r*1.04,r*1.6,12),'#c3c9d2',[0,0,-l/2-r*2.6],[Math.PI/2,0,0]),part(rod(r*.98,r*.98,r*2,12),'#ff7f9d',[0,0,-l/2-r*4.2],[Math.PI/2,0,0])];
const upright=(c,r,l,x,z,h,lx=0,lz=0)=>group(pencil(c,r,l),[x,h,z],[-Math.PI/2+lx,0,lz]);
const starShape=(r,q=.46)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,d=i%2?r*q:r;s[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)}return s};
const star=(r=.1,d=.03)=>new THREE.ExtrudeGeometry(starShape(r),{depth:d,bevelThickness:d*.4,bevelSize:d*.4,bevelSegments:1});
const eraser=(c,w=.42,h=.17,d=.24)=>[part(slab(w,h,d,.05,.025),c),part(slab(w*.5,h+.012,d+.012,.02,.008),'#3d62d8',[w*.18,0,0]),part(slab(w*.1,h+.016,d+.016,.02,.008),'#ffffff',[w*.18,0,0])];

/* ---------- the tools: a base that stands still, a head that turns to the homework, and sometimes an arm that moves when it works ---------- */
const TINT={pencil:'#2f78d8',eraser:'#e86a94',glue:'#f08a2a',stapler:'#56648a',marker:'#2d3564',chalk:'#4a5a58',bell:'#2b8f86',jar:'#7a4fd0'};
const coaster=(k,L)=>{const p=[part(flat(.9,.07,.9,.16,.02),L>2?'#f2b51c':'#ffffff',[0,.035,0]),part(flat(.8,.03,.8,.13,.01),TINT[k],[0,.075,0])];for(let i=0;i<L;i++)p.push(part(star(.075,.02).rotateX(-Math.PI/2),'#ffd42e',[(i-(L-1)/2)*.19,.09,.335]));return p};
const cup=(c,band)=>[part(lathe([[0,0],[.25,0],[.27,.03],[.29,.5],[.27,.52],[.25,.5],[.235,.06],[0,.05]]),c),...(band?[part(lathe([[.284,.2],[.296,.2],[.301,.33],[.289,.33]]),band)]:[])];
const RAIN=['#e2474b','#ff9a2a','#ffd42e','#3fae6b','#2f8bff','#8d4be0','#ff7fb8'];
const TOOL={
  pencil:(L,s)=>s==='b'?{head:[part(rod(.2,.27,.3,20),'#2f78d8',[0,.15,0]),part(slab(.34,.12,.7,.04,.02),'#e8bd6c',[0,.34,0]),...[-1,1].map(e=>part(slab(.05,.24,.5,.02,.01),'#c99a4c',[e*.17,.42,0]))],arm:group(pencil('#ffc21f',.13,.95),[0,0,.05]),at:[0,.52,0],kick:'slide'}
    :{head:group([...cup(s?'#ffffff':'#2f78d8',L>1?s?'#e2474b':'#ffd42e':null),...(s?RAIN:L>1?['#ffc21f','#ffc21f','#e2474b','#ffc21f','#3fae6b']:['#ffc21f','#ffc21f','#ffc21f']).map((c,i,l)=>{const a=i/l.length*TAU+.4,r=.13;return upright(c,.045,.6,Math.cos(a)*r,Math.sin(a)*r,.52+(i%2)*.06,Math.sin(a)*.16,-Math.cos(a)*.16)})],[0,.07,0],[.16,0,0]),kick:'squash'},
  eraser:(L,s)=>({base:[part(slab(.5,.1,.62,.04,.02),'#c99a4c',[0,.14,0])],head:[...[-1,1].map(e=>part(slab(.07,.42,.16,.03,.02),'#a9763a',[e*.2,.32,.05])),part(rod(.04,.04,.5,10),'#5c6474',[0,.44,.05],[0,0,Math.PI/2])],
    arm:[part(slab(.17,.035,.95,.03,.01),'#f0cf86',[0,.02,-.16]),part(slab(.4,.05,.32,.05,.015),'#a9763a',[0,.05,-.5]),...(s==='a'?[['#ff7fa6',-.12],['#4fb8e8',0],['#8bd450',.12]].map(([c,x])=>group(eraser(c,.24,.15,.1),[x,.15,-.5],[0,Math.PI/2,0])):s==='b'?group(eraser('#ff7fa6',.56,.32,.36),[0,.24,-.5]):group(eraser('#ff7fa6',L>1?.38:.3,L>1?.2:.15,L>1?.27:.2),[0,L>1?.18:.15,-.5]))],at:[0,.44,.05],kick:'throw'}),
  glue:(L,s)=>({head:s==='a'?[part(lathe([[0,.1],[.2,.1],[.21,.14],[.17,.62],[.07,.7],[.07,.76],[0,.76]]),'#ffd42e'),part(lathe([[.2,.18],[.212,.18],[.19,.46],[.176,.46]]),'#d7263d'),part(rod(.05,.08,.24,14),'#d7263d',[0,.86,0])]
    :[part(lathe([[0,.08],[.23,.08],[.25,.12],[.25,.52],[.2,.62],[.1,.66],[.1,.7],[0,.7]]),s?'#c9a2ff':'#ffffff'),part(lathe([[.252,.2],[.26,.2],[.26,.44],[.252,.44]]),s?'#8d4be0':L>1?'#2f78d8':'#f08a2a'),part(lathe([[0,.68],[.13,.68],[.13,.74],[.04,.94],[0,.95]]),'#f08a2a'),...(s?[...Array(14)].map((_,i)=>part(ball,RAIN[i%7],[Math.cos(i*2.4)*.262,.18+(i*.618%1)*.36,Math.sin(i*2.4)*.262],[0,0,0],[.022,.022,.022])):[])],kick:'squash'}),
  stapler:(L,s)=>{const c=s==='b'?'#2f78d8':s==='a'?'#22242c':'#d9363e',one=x=>[part(slab(.2,.07,.86,.04,.02),'#3a3f4c',[x,.16,0]),part(slab(.13,.05,.72,.03,.015),'#c3c9d2',[x,.23,.02]),part(slab(.18,.2,.16,.04,.02),'#3a3f4c',[x,.25,-.34])],top=x=>[part(slab(.19,.17,.86,.07,.04),c,[x,.03,.36]),part(slab(.195,.03,.5,.01,.008),L>1?'#ffd42e':'#ffffff',[x,.03,.36])];
    return s==='a'?{head:[one(-.15),one(.15)],arm:[top(-.15),top(.15)],at:[0,.34,-.34],kick:'snap'}:{head:[one(0)],arm:[top(0),...(s?[part(rod(.09,.05,.1,14),'#ffd42e',[0,.17,.4]),part(rod(.1,.1,.03,14),'#ffd42e',[0,.23,.4])]:[])],at:[0,.34,-.34],kick:'snap'}},
  marker:(L,s)=>{const c=s==='a'?'#ff4fa8':'#e4f02a',r=s==='b'?.2:L>1?.15:.125,l=s==='b'?.95:.74,y=.4+r*.6;return{head:[part(rod(.09,.24,.3,18),'#3a3f4c',[0,.22,0]),part(slab(r*2.5,.08,.36,.04,.02),'#5c6474',[0,.38,0])],
    arm:[part(rod(r,r,l,18),c,[0,0,-.06],[Math.PI/2,0,0]),part(rod(r*.99,r*.99,.16,18),'#22242c',[0,0,-l/2-.1],[Math.PI/2,0,0]),part(rod(r*.55,r*.95,.13,18),'#22242c',[0,0,l/2],[Math.PI/2,0,0]),part(slab(r*.8,r*.45,.14,.02,.01),c,[0,0,l/2+.11],[.0,0,0]),part(slab(r*.5,.03,l*.5,.01,.008),'#ffffff',[0,r,-.06])],at:[0,y,0],kick:'slide'}},
  chalk:(L,s)=>{const d=(y,t)=>[part(slab(.56,.1,.26,.04,.02),'#c98f4e',[0,y+.1,0]),part(slab(.58,.14,.28,.03,.015),t?'#6a7674':'#3f4a49',[0,y,0])];return{base:[part(slab(.6,.16,.38,.03,.015),'#3fae6b',[0,.16,0]),...(L>1?['#ffffff','#ffd42e','#ff8fb8','#7fdcff']:['#ffffff','#ffffff','#ffffff']).map((c,i,l)=>part(rod(.035,.035,.32,10),c,[(i-(l.length-1)/2)*.12,.26,0],[Math.PI/2,0,0]))],head:group(d(0,s==='a'),[0,.44,s==='b'?-.17:0],[Math.PI,0,0]).concat(s==='b'?group(d(0),[0,.44,.17],[Math.PI,0,0]):[]),arm:s==='b'?[group(d(0),[0,0,-.17]),group(d(0),[0,0,.17])]:s==='a'?group(d(0,true),[0,0,0],[0,0,0],1.12):d(0),at:[0,s==='a'?.592:.584,0],kick:'clap'}},
  bell:(L,s)=>{const dome=(r,c,y=0)=>part(lathe([[r*.96,0],[r,.02],[r*.97,.1*r/.3],[r*.72,.24*r/.3],[r*.3,.3*r/.3],[0,.31*r/.3]]),c,[0,y,0]);
    if(s==='a')return{base:[part(slab(.6,.66,.1,.06,.02),'#f3efe4',[0,.42,-.16]),part(slab(.7,.08,.34,.04,.02),'#3a3f4c',[0,.13,-.1])],arm:[part(lathe([[.27,0],[.29,.03],[.24,.12],[.1,.17],[0,.17]]),'#d9262f',[0,0,0],[Math.PI/2,0,0]),part(ball,'#ffd42e',[0,0,.18],[0,0,0],[.06,.06,.04])],at:[0,.46,-.1],kick:'ring'};
    if(s==='b')return{base:[...[-1,1].map(e=>part(slab(.09,.86,.12,.03,.02),'#8a5a34',[e*.34,.5,0])),part(slab(.86,.11,.16,.04,.02),'#a9763a',[0,.93,0])],arm:[part(lathe([[.27,-.44],[.29,-.42],[.2,-.3],[.17,-.1],[.1,-.03],[0,-.02]]),'#ffc42e'),part(ball,'#8a5a1e',[0,-.43,0],[0,0,0],[.07,.07,.07])],at:[0,.89,0],kick:'swing'};
    return{base:[part(rod(.33,.36,.1,26),'#6a4326',[0,.13,0])],arm:[dome(L>1?.31:.27,L>1?'#ffc42e':'#d5dbe4',0),part(rod(.035,.035,.1,10),'#8a93a2',[0,L>1?.34:.31,0]),part(ball,'#d9363e',[0,L>1?.39:.36,0],[0,0,0],[.07,.05,.07])],at:[0,.18,0],kick:'ring'}},
  jar:(L,s)=>s==='b'?{head:[...[-1,1].map(e=>part(slab(.05,.95,.05,.02,.01),'#a9763a',[e*.27,.53,-.08],[-.12,0,e*-.06])),part(slab(.05,.85,.05,.02,.01),'#8a5a34',[0,.45,-.28],[.28,0,0]),part(printed(new THREE.BoxGeometry(.72,.8,.04),(x,y,z)=>z>.5,'chart'),'#ffffff',[0,.62,0],[-.12,0,0],[1,1,1],true)],kick:'squash'}
    :{head:[part(rod(.23,.23,.03,24),'#e9f6ff',[0,.11,0]),...[...Array(s?22:L>1?13:7)].map((_,i)=>{const a=i*2.4,r=.15*Math.sqrt((i*.37)%1+.2);return part(star(.075,.035),s?'#ffc42e':RAIN[i%7],[Math.cos(a)*r,.17+i*(s?.028:.034),Math.sin(a)*r],[a,a*2,0])}),...(s?[...Array(6)].map((_,i)=>part(rod(.08,.08,.028,16),'#ffd42e',[Math.cos(i*2.2)*.35,.1+(i%3)*.012,Math.sin(i*2.2)*.33],[(i%3)*.08,0,0])):[]),...(s?[]:[part(rod(.21,.21,.08,24),'#7a4fd0',[0,.7,0])])],glass:true,kick:'squash'}};

/* ---------- the homework ---------- */
// a cross face: whites, pupils that look a little inward, and heavy brows. s: size, z: how far forward
function face(s,y,z,gap=.36,o={}){const out=[];for(const e of[-1,1])out.push(part(ball,'#ffffff',[e*gap*s,y,z],[0,0,0],[.2*s,.22*s,.1*s]),part(ball,o.pupil||'#1a1420',[e*(gap-.05)*s,y-.02*s,z+.075*s],[0,0,0],[.095*s,.115*s,.05*s]),part(cube,o.brow||'#1a1420',[e*gap*s,y+.21*s,z+.05*s],[0,0,e*.42],[.46*s,.1*s,.1*s]));
  if(o.mouth!==false)out.push(part(ball,'#5a1220',[0,y-.4*s,z-.01*s],[0,0,0],[.24*s,.1*s,.08*s]),part(rod(.05*s,0,.11*s,4),'#fff',[-.09*s,y-.36*s,z+.05*s]),part(rod(.05*s,0,.11*s,4),'#fff',[.09*s,y-.36*s,z+.05*s]));return out}
const feet=(c,x,s=.15,z=.06)=>[-1,1].map(e=>part(ball,c,[e*x,s*.55,z],[0,0,0],[s,s*.6,s*1.35]));
const SHAPE={
  ball(){const g=new THREE.IcosahedronGeometry(.45,2),p=g.attributes.position,uv=g.attributes.uv,seen={},[u0,v0,u1,v1]=PRINT.lines;
    for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),s=seen[k]??=rr(.8,1.14);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s+.52,p.getZ(i)*s)}g.computeVertexNormals();
    // every facet is a scrap of a lined page, turned its own way
    for(let i=0;i<p.count;i+=3){const a=rnd()*TAU,x=rr(.3,.7),y=rr(.25,.75);for(let j=0;j<3;j++){const q=a+j/3*TAU;uv.setXY(i+j,mix(u0,u1,x+Math.cos(q)*.26),mix(v0,v1,y+Math.sin(q)*.17))}}
    return join([part(g,'#ffffff',[0,0,0],[0,0,0],[1,1,1],true),...face(.62,.62,.41),...feet('#3a4a8a',.2)])},
  quiz(){const g=new THREE.BoxGeometry(.92,1.18,.05,8,6,1),p=g.attributes.position;printed(g,(x,y,z)=>z>.5,'quiz');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)-x*x*.5+Math.max(0,y-.35)*-.35)}g.translate(0,.86,0);g.computeVertexNormals();return join([part(g,'#ffffff',[0,0,0],[0,0,0],[1,1,1],true),...face(.54,.84,.03,.36,{pupil:'#d7263d'}),...feet('#d7263d',.2)])},
  note(){const g=new THREE.BoxGeometry(.8,.8,.03,6,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.4;p.setZ(i,p.getZ(i)-y*y*.4)}g.translate(0,.54,.05);g.computeVertexNormals();return join([part(g,'#ffd84a'),...face(.5,.54,.03,.36,{mouth:false}),...feet('#c98a00',.16,.12)])},
  // a ring binder with metal corners and rings: the armor
  binder(){const c=new THREE.BoxGeometry(1.06,1.26,.07);printed(c,(x,y,z)=>z>.5,'binder');return join([part(c,'#ffffff',[0,.85,.2],[0,0,0],[1,1,1],true),part(slab(1.06,1.26,.07,.03,.015),'#1f5490',[0,.85,-.2]),part(slab(.09,1.26,.46,.03,.015),'#1f5490',[-.51,.85,0]),part(cube,'#fbf4e0',[.02,.85,0],[0,0,0],[.92,1.12,.3]),
    ...[.45,.85,1.25].map(y=>part(new THREE.TorusGeometry(.15,.028,8,16),'#cfd6e0',[-.53,y,0],[Math.PI/2,0,0])),...[-1,1].flatMap(a=>[-1,1].map(b=>part(slab(.2,.2,.1,.03,.015),'#cfd6e0',[a*.45,.85+b*.55,.2]))),...face(.66,.72,.26,.36,{brow:'#0d2440'}),...feet('#0d2440',.27,.18,.1)])},
  jet(){const T=(...p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(6),2));return g},P=[],n=[0,0,.72];for(const s of[-1,1]){const a=[s*.05,.05,-.55],b=[s*.62,.12,-.55],k=[0,-.24,-.5],f=s>0;const t=(c,...q)=>P.push(part(T(...q),c),part(T(q[0],q[2],q[1]),c));t('#ffffff',n,a,b);t(f?'#dfe8f8':'#cfdcf2',n,k,a);t('#7fa4e8',[s*.02,.052,.55],[s*.24,.082,-.55],[s*.3,.09,-.55])}
    return join([...P,...group(face(.5,0,0,.36,{mouth:false,pupil:'#d7263d'}),[0,.13,.12],[-.45,0,0])])},
  pad(){const cs=['#ffd84a','#ff8fb8','#7fdcff','#ffd84a','#b6ef7a'],ps=cs.map((c,i)=>part(slab(1.02,1.02,.2,.03,.02),c,[Math.sin(i*2.1)*.03,.22+i*.19,Math.cos(i*3)*.03],[Math.PI/2,0,Math.sin(i*1.7)*.09]));const c=new THREE.BoxGeometry(.98,.02,.98,1,1,8),p=c.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i)+.49;p.setY(i,p.getY(i)+(1-z/.98)**2*.22)}c.computeVertexNormals();return join([...ps,part(c,'#ffe884',[0,1.14,0]),...face(.62,.66,.53),...feet('#c98a00',.27,.17,.16)])},
  coffee(){return join([part(lathe([[0,.12],[.36,.12],[.42,.17],[.46,1.02],[.44,1.05],[.4,1.02],[.38,.9],[0,.9]]),'#e9e2d4'),part(rod(.39,.39,.02,26),'#4a2a16',[0,.93,0]),part(lathe([[.432,.3],[.44,.3],[.452,.46],[.444,.46]]),'#d9363e'),part(new THREE.TorusGeometry(.2,.065,10,20,Math.PI*1.2),'#e9e2d4',[-.5,.6,0],[0,0,Math.PI*.4]),...face(.64,.72,.42),...feet('#6a4326',.2,.16,.08)])},
  book(){const g=new THREE.BoxGeometry(1.5,1.9,.07);printed(g,(x,y,z)=>z>.5,'book');return join([part(g,'#ffffff',[0,1.12,.28],[0,0,0],[1,1,1],true),part(cube,'#8f1826',[0,1.12,-.28],[0,0,0],[1.5,1.9,.07]),part(cube,'#8f1826',[-.73,1.12,0],[0,0,0],[.07,1.9,.6]),part(cube,'#f6ecd2',[.02,1.12,0],[0,0,0],[1.38,1.8,.5]),...[-.12,0,.12].map(z=>part(cube,'#d9caa2',[.02,1.12,z],[0,0,0],[1.4,1.815,.018])),...face(1.05,1.08,.33,.36,{brow:'#3a0a12'}),...feet('#3a0a12',.42,.24,.12)])}};
const BIG={ball:.68,quiz:.66,note:.56,binder:.66,jet:.7,pad:.62,coffee:.72,book:.66},TOP={ball:.72,quiz:1,note:.6,binder:1.05,jet:1.15,pad:.85,coffee:.86,book:1.45,golem:2.1,blot:1.9,overdue:2.2,bookworm:2.1,shrill:2,nil:2.25};

/* ---------- many at once ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),Q2=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),UP=V(0,1,0);
function many(geo,mat,n,shadow=true,tinted,get=false){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=get;m.count=0;m.visible=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(tinted)for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  return{m,n:0,put(x,y,z,rx,ry,rz,sx,sy=sx,sz=sx,c){this.putQ(x,y,z,QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),sx,sy,sz,c)},putQ(x,y,z,q,sx,sy,sz,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),q,S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}this.n=0}}}
const swarm={};for(const k in SHAPE)swarm[k]=many(SHAPE[k](),solid,90,true,true);
const kits={},kitOf=(k,L,s)=>kits[k+L+(s||'')]??=(()=>{const t=TOOL[k](L,s),g=l=>l&&l.length?many(join(l),solid,70,true,true,true):null;return{t,base:g([...coaster(k,s?3:L),...(t.base||[])]),head:g(t.head),arm:g(t.arm)}})();
const glassM=new THREE.MeshStandardMaterial({color:'#e6f6ff',emissive:'#9cc8e8',emissiveIntensity:.35,transparent:true,opacity:.36,roughness:.08,depthWrite:false}),glass=many(lathe([[.235,.09],[.27,.12],[.27,.56],[.2,.66],[.2,.7]]),glassM,30,false);glass.m.renderOrder=3;
const WHITE=new THREE.Color('#fff'),FLASH=new THREE.Color(2.4,2.1,2.1),GLUED=new THREE.Color('#b4d8f6'),NAP=new THREE.Color('#8f9fd8'),HOT=new THREE.Color(1.6,.75,1.2),RUSH=new THREE.Color('#ffb0a0'),GLIT=new THREE.Color('#dcbcff'),INKED=new THREE.Color('#4a3a78'),GHOST=new THREE.Color('#d8ffe4'),NOPE=new THREE.Color('#ff8080');
const pencils=RAIN.slice(0,3).concat('#ffc21f').map(c=>many(join(pencil(c,.05,.42)),solid,50)),giant=many(join(pencil('#ffc21f',.13,.95)),solid,14),lumps=many(join(eraser('#ff7fa6',.32,.17,.22)),solid,40),staples=many(join([part(cube,'#dfe4ec',[0,0,0],[0,0,0],[.2,.03,.03]),part(cube,'#dfe4ec',[-.09,0,-.07],[0,0,0],[.025,.03,.13]),part(cube,'#dfe4ec',[.09,0,-.07],[0,0,0],[.025,.03,.13])]),solid,60,false);
const planeG=(()=>{const g=new THREE.BufferGeometry(),n=[0,0,.42],l=[-.3,.06,-.34],r=[.3,.06,-.34],a=[-.035,.02,-.34],b=[.035,.02,-.34],k=[0,-.15,-.3];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([n,l,a,n,b,r,n,a,k,n,k,b].flat()),3));g.computeVertexNormals();const p=part(g,'#ffffff'),c=p.attributes.color;for(let i=6;i<12;i++)c.setXYZ(i,.55,.74,.95);return p})(),planes=many(planeG,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.6,emissive:'#8aa4c0',emissiveIntensity:.35}),30),gliders=many(planeG,new THREE.MeshStandardMaterial({color:'#ff4a4a',vertexColors:true,side:THREE.DoubleSide,roughness:.4,emissive:'#a81a1a',emissiveIntensity:.4}),12);
const stars=many(star(.13,.05).translate(0,0,-.025),new THREE.MeshStandardMaterial({color:'#ffc400',emissive:'#ff9d00',emissiveIntensity:.5,roughness:.3}),140,false);
const soft=(a,b,e=.86)=>texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,a);g.addColorStop(e,b);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)})),disc=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const lying=(map,o,n,tint,order=1)=>{const m=many(disc,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,...o}),n,false,tint);m.m.renderOrder=order;return m};
const under=lying(soft('rgba(30,18,10,.6)','rgba(30,18,10,0)'),{opacity:.5},90),pool=lying(soft('rgba(255,236,170,.95)','rgba(255,214,120,.5)',.55),{opacity:.55},2,false,1),flashes=lying(soft('rgba(255,255,255,.75)','rgba(255,255,255,.35)',.5),{opacity:.9},30,true,3),reach=lying(soft('rgba(255,255,255,.35)','rgba(255,255,255,.8)',.95),{opacity:.42},2,true);
const puddle=texture(canvas(256,256,x=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,r=104+Math.sin(a*5+1)*9+Math.sin(a*9)*6+Math.sin(a*3)*6;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}x.fill();x.globalCompositeOperation='destination-out';const g=x.createRadialGradient(128,128,20,128,128,120);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)})),EDGE=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>new THREE.Plane(V(x,0,z),5)),puddles=lying(puddle,{opacity:.34,clippingPlanes:EDGE},30,true),blots=lying(puddle,{opacity:.85},40,true,2);
const spots=many(flat(.84,.02,.84,.16,.008),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false}),260,false,true);spots.m.renderOrder=1;const bright=many(flat(.84,.02,.84,.16,.008),new THREE.MeshBasicMaterial({color:'#ffd42e',transparent:true,opacity:.78,depthWrite:false,toneMapped:false}),8,false);bright.m.renderOrder=1;
const beams=many(new THREE.BoxGeometry(1,.12,1).translate(0,0,.5),new THREE.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false,toneMapped:false}),14,false,true);beams.m.renderOrder=4;
const pages=many(new THREE.PlaneGeometry(.3,.4),new THREE.MeshLambertMaterial({side:THREE.DoubleSide,emissive:'#fff6df',emissiveIntensity:.25}),64,true);
const zeds=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture(canvas(64,64,x=>{x.font='60px '+FONT;x.textAlign='center';x.lineWidth=10;x.lineJoin='round';x.strokeStyle='#1b2242';x.strokeText('Z',32,54);x.fillStyle='#ffe08a';x.fillText('Z',32,54)})),transparent:true,depthWrite:false,toneMapped:false}),24,false,true);zeds.m.renderOrder=5;
const barBack=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#1b2242',depthTest:false,transparent:true}),70,false),barFill=many(new THREE.PlaneGeometry(1,1).translate(.5,0,0),new THREE.MeshBasicMaterial({depthTest:false,transparent:true,toneMapped:false}),70,false,true);barBack.m.renderOrder=6;barFill.m.renderOrder=7;

/* soft puffs of dust and chalk: points that face the camera */
const PUFFS=300,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,s,l,v=1,a=.6,vx=0)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx:J(v*2)+vx,vy:Math.random()*v,vz:J(v*2),c:new THREE.Color(c),s,l,t:l,a})};
const scraps=[],scrapM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),240,false,true);
const scrap=(x,y,z,c,v=2.4,s=.11,l=.8)=>{if(scraps.length<240)scraps.push({x,y,z,vx:J(v*2),vy:1.4+Math.random()*v,vz:J(v*2),c:new THREE.Color(c),s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const glows=[],glow=(x,z,c,r,l=.35)=>{glows.push({x,z,c:new THREE.Color(c),r,l,t:l});if(glows.length>30)glows.shift()},rays=[];

/* ---------- the desks ---------- */
const THEME=[
  {bg:'#d3a56d',wood:['#dcae76','#d3a46b','#e0b480','#cf9e64'],grain:['110,66,28','255,232,190'],mat:'#2f7f8f',dot:'rgba(220,250,250,.30)',edge:'#236472',sheet:'lines',arrow:'rgba(215,38,61,.5)'},
  {bg:'#e6e2da',wood:['#efece6','#eae6de','#f1eee9','#e7e3da'],grain:['150,140,125','255,255,255'],mat:'#7461b5',dot:'rgba(240,232,255,.30)',edge:'#584894',sheet:'craft',arrow:'rgba(255,255,255,.75)',paint:true},
  {bg:'#3d4756',wood:['#434e5e','#3e4958','#465263','#3b4553'],grain:['20,26,36','130,150,175'],mat:'#3c8c5a',dot:'rgba(220,255,230,.28)',edge:'#2b6b43',sheet:'graph',arrow:'rgba(47,120,216,.6)'},
  {bg:'#5e3526',wood:['#6f4130','#673a2a','#774836','#613626'],grain:['38,16,8','214,150,110'],mat:'#8a3040',dot:'rgba(255,226,200,.26)',edge:'#64202e',sheet:'story',arrow:'rgba(150,84,20,.6)'},
  {bg:'#b98a5a',wood:['#c1935f','#b88a57','#c99c69','#b38452'],grain:['92,52,20','255,228,180'],mat:'#2d3a63',dot:'rgba(214,226,255,.26)',edge:'#1f2948',sheet:'staff',arrow:'rgba(215,38,61,.55)'},
  {bg:'#1c2036',wood:['#262b47','#232842','#2a304e','#20253d'],grain:['10,12,24','120,130,190'],mat:'#46407e',dot:'rgba(255,240,190,.34)',edge:'#322d5e',sheet:'night',arrow:'rgba(255,214,90,.85)'}],DN=THEME.length;
const place=new THREE.Group();scene.add(place);let packMesh=null,packAt=[0,0],gulp=0;
const PROP={
  apple:()=>[part(new THREE.SphereGeometry(1,30,22),'#d92a30',[0,.3,0],[0,0,0],[.33,.3,.33]),part(rod(.02,.028,.18,8),'#5a3a1c',[.02,.63,0],[0,0,-.2]),part(ball,'#58b04a',[.13,.66,0],[0,0,.4],[.13,.03,.07])],
  books:()=>[['#7c3aa8',.8,.13,.1],['#1f8a6a',.72,.16,-.14],['#e0a020',.76,.12,.06]].reduce((o,[c,w,h,t])=>{o.p.push(part(flat(w,h,.62,.03,.015),c,[0,o.y+h/2,0],[0,t,0]),part(cube,'#f7efdc',[.012,o.y+h/2,.012],[0,t,0],[w-.02,h*.64,.625]));o.y+=h;return o},{p:[],y:.01}).p,
  tape:()=>[part(lathe([[.17,-.13],[.3,-.13],[.34,-.11],[.34,.11],[.3,.13],[.17,.13],[.17,-.13]],30),'#37c9a4',[0,.34,0],[0,.5,Math.PI/2]),part(slab(.62,.08,.4,.04,.02),'#22242c',[0,.05,0],[0,.5,0])],
  calc:()=>[part(flat(.6,.13,.82,.08,.03),'#333a4a',[0,.08,0],[0,-.2,0]),...group([part(flat(.46,.02,.2,.02,.006),'#bfe3c4',[0,.15,-.25]),...[...Array(12)].map((_,i)=>part(flat(.1,.035,.09,.02,.01),i%4===3?'#ff9a2a':'#e9edf5',[(i%4-1.5)*.125,.155,Math.floor(i/4)*.14-.02]))],[0,0,0],[0,-.2,0])],
  cactus:()=>[part(lathe([[0,0],[.2,0],[.27,.34],[.3,.35],[.3,.42],[.24,.42],[.23,.36],[0,.36]]),'#d2693c'),part(new THREE.CapsuleGeometry(.14,.42,6,14),'#3f9a55',[0,.66,0]),part(new THREE.CapsuleGeometry(.07,.16,5,10),'#4bab62',[.2,.72,0]),part(new THREE.CapsuleGeometry(.05,.1,5,10),'#4bab62',[.14,.62,0],[0,0,1.3]),part(ball,'#ff7fb8',[0,1.02,0],[0,0,0],[.09,.05,.09]),...[...Array(18)].map((_,i)=>part(cube,'#f4f8e0',[Math.cos(i*2.4)*.142,.5+(i%6)*.08,Math.sin(i*2.4)*.142],[0,-i*2.4,0],[.04,.01,.01]))],
  paint:()=>[['#e2474b',-.18,-.14],['#2f8bff',.2,-.1],['#ffd42e',0,.2]].flatMap(([c,x,z])=>[part(lathe([[0,0],[.16,0],[.17,.02],[.17,.3],[.15,.3],[.15,.26],[0,.26]]),'#f6f6f2',[x,.01,z]),part(rod(.15,.15,.02,20),c,[x,.27,z]),part(ball,c,[x+.12,.28,z+.09],[0,0,0],[.045,.02,.045])]),
  brushes:()=>[...cup('#4fb8a8','#ffffff'),...[['#a9763a','#e2474b',.1,.08],['#22242c','#2f8bff',-.1,.05],['#d9363e','#ffd42e',.02,-.11]].flatMap(([c,t,x,z])=>group([part(rod(.02,.026,.72,10),c),part(rod(.035,.028,.1,10),'#c3c9d2',[0,.4,0]),part(ball,t,[0,.51,0],[0,0,0],[.042,.09,.03])],[x*1.3,.56,z*1.3],[z*2,0,-x*2]))],
  cube:()=>group([part(slab(.6,.6,.6,.04,.02),'#1a1c24'),...[...Array(9)].flatMap((_,i)=>{const a=(i%3-1)*.19,b=(Math.floor(i/3)-1)*.19,C=['#e2474b','#ffd42e','#2f8bff','#3fae6b','#ff9a2a','#ffffff'],c=n=>C[(i*n+n)%6];return[part(slab(.165,.165,.02,.03,.006),c(5),[a,b,.302]),part(slab(.165,.165,.02,.03,.006),c(7),[.302,b,a],[0,Math.PI/2,0]),part(slab(.165,.165,.02,.03,.006),c(11),[a,.302,b],[-Math.PI/2,0,0]),part(slab(.165,.165,.02,.03,.006),c(5),[-.302,b,a],[0,-Math.PI/2,0])]})],[0,.3,0],[0,.5,0]),
  flask:()=>[part(lathe([[0,0],[.3,0],[.33,.04],[.12,.5],[.12,.72],[.15,.74],[.15,.77],[.1,.77]],26),'#dcebf5'),part(lathe([[.337,.05],[.225,.27],[.23,.28],[.343,.05]],26),'#37c9a4'),part(rod(.09,.09,.12,16),'#a9763a',[0,.82,0])],
  magnet:()=>[part(new THREE.TorusGeometry(.24,.09,12,24,Math.PI),'#d9363e',[0,.12,-.08],[-Math.PI/2,0,0]),...[-1,1].flatMap(e=>[part(rod(.09,.09,.2,14),'#d9363e',[e*.24,.12,.02],[Math.PI/2,0,0]),part(rod(.092,.092,.13,14),'#dfe4ec',[e*.24,.12,.18],[Math.PI/2,0,0])])]};
Object.assign(PROP,{
  globe:()=>[part(rod(.2,.24,.06,24),'#7a4a24',[0,.04,0]),part(rod(.025,.025,.16,10),'#d9a534',[0,.14,0]),part(new THREE.SphereGeometry(.25,28,20),'#3f8fd0',[0,.46,0]),...[[.6,.3,.17],[2.1,-.2,.15],[3.4,.35,.14],[4.6,-.1,.18],[5.5,.5,.1],[1.5,.75,.09]].map(([a,b,r])=>part(new THREE.SphereGeometry(r,12,8),'#6fbf62',[Math.cos(a)*Math.cos(b)*.135,.46+Math.sin(b)*.135,Math.sin(a)*Math.cos(b)*.135])),part(new THREE.TorusGeometry(.3,.022,8,30,Math.PI),'#d9a534',[0,.46,0],[0,.6,-Math.PI/2+.35])],
  lamp:()=>[part(rod(.24,.27,.06,24),'#23483a',[0,.04,0]),part(rod(.025,.03,.62,10),'#d9a534',[0,.36,0]),part(lathe([[.1,.0],[.34,-.2],[.32,-.2],[.09,-.02]],26),'#2f7d5e',[0,.84,0]),part(rod(.1,.1,.03,20),'#2f7d5e',[0,.84,0]),part(ball,'#fff2b8',[0,.7,0],[0,0,0],[.11,.09,.11]),part(ball,'#d9a534',[0,.88,0],[0,0,0],[.035,.035,.035])],
  mug:()=>[part(lathe([[0,0],[.21,0],[.23,.03],[.23,.42],[.2,.42],[.2,.36],[0,.36]],28),'#3f79c9'),part(rod(.2,.2,.01,24),'#4a2a16',[0,.37,0]),part(new THREE.TorusGeometry(.12,.035,10,20),'#3f79c9',[.26,.21,0]),part(lathe([[.233,.14],[.236,.14],[.236,.26],[.233,.26]],28),'#ffffff')],
  drum:()=>[part(rod(.33,.33,.3,30),'#d7323f',[0,.2,0]),...[.05,.35].map(y=>part(rod(.345,.345,.05,30),'#f0c040',[0,y,0])),part(rod(.31,.31,.03,30),'#fbf6e6',[0,.37,0]),...[0,1,2,3,4,5,6,7].map(i=>part(rod(.012,.012,.27,6),'#fbf6e6',[Math.cos(i*.785)*.335,.2,Math.sin(i*.785)*.335])),...[-1,1].flatMap(e=>[part(rod(.018,.024,.62,8),'#d9a566',[e*.07,.41,.04],[Math.PI/2,0,e*.42]),part(ball,'#d9a566',[e*.07+e*.127,.41,-.245],[0,0,0],[.035,.03,.045])])],
  metronome:()=>[part(rod(.13,.31,.72,4),'#8a4b22',[0,.38,0],[0,Math.PI/4,0]),part(cube,'#f4ead0',[0,.36,.165],[-.17,0,0],[.15,.5,.012]),part(rod(.012,.012,.6,8),'#d9dde6',[.06,.42,.19],[-.17,0,-.22]),part(cube,'#f0c040',[.095,.56,.165],[-.17,0,-.22],[.08,.07,.05]),part(flat(.52,.05,.52,.05,.015),'#6b3517',[0,.03,0])],
  shaker:()=>[-1,1].flatMap(e=>group([part(rod(.035,.045,.42,12),'#d9a566'),part(ball,e>0?'#2fa886':'#f08a2a',[0,.32,0],[0,0,0],[.15,.19,.15]),part(lathe([[.146,.3],[.154,.3],[.154,.35],[.146,.35]],24),'#fff6e0')],[e*.17,.13,e*.05],[Math.PI/2-.12,0,-e*.45])),
  clock:()=>[part(rod(.3,.3,.16,32),'#e2474b',[0,.4,0],[Math.PI/2,0,0]),part(rod(.255,.255,.02,32),'#fffdf4',[0,.4,.085],[Math.PI/2,0,0]),part(cube,'#22242c',[0,.48,.1],[0,0,0],[.025,.18,.015]),part(cube,'#22242c',[.05,.43,.1],[0,0,-.9],[.025,.13,.015]),...[0,3,6,9].map(i=>part(cube,'#22242c',[Math.cos(i*.5236)*.21,.4+Math.sin(i*.5236)*.21,.098],[0,0,0],[.03,.03,.01])),...[-1,1].flatMap(e=>[part(ball,'#f0c040',[e*.19,.7,0],[0,0,0],[.11,.09,.11]),part(rod(.025,.03,.18,10),'#f0c040',[e*.17,.1,0],[0,0,e*.4])]),part(rod(.02,.02,.1,8),'#f0c040',[0,.74,0])]});
function furnish(G){for(const o of[...place.children]){place.remove(o);o.geometry.dispose();if(o.material!==solid){o.material.map&&o.material.map.dispose();o.material.dispose()}}
  // the shadows reach as far as the desk does
  EDGE.forEach((p,i)=>{p.constant=(i<2?GW:GH)/2+.33});const grow=GW/14;Object.assign(sun.shadow.camera,{left:-12*grow,right:12*grow,top:9*grow,bottom:-9*grow});sun.shadow.camera.updateProjectionMatrix();
  sd=77+G.desk%DN;const T=THEME[G.desk%DN];scene.background.set(T.bg);
  const wood=texture(canvas(1024,1024,(x,N)=>{for(let i=0;i<4;i++){x.fillStyle=T.wood[i];x.fillRect(0,i*256,N,256);for(let k=0;k<44;k++){const y=i*256+rnd()*250;x.strokeStyle=`rgba(${T.grain[rnd()<.5?0:1]},${rr(.05,.16)})`;x.lineWidth=rr(1,3.5);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(N*.3,y+rr(-9,9),N*.7,y+rr(-9,9),N,y);x.stroke()}x.fillStyle=`rgba(${T.grain[0]},.3)`;x.fillRect(0,i*256+254,N,2)}}));wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(5,4);
  const top=mesh(new THREE.PlaneGeometry(80,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:wood,roughness:.6}),place,false);top.position.y=-.16;
  // the desk pad with one dot for each corner of a cell
  const W=GW+.7,H=GH+.7,u=104;mesh(flat(W,.15,H,.35,.03).translate(0,-.085,0),new THREE.MeshStandardMaterial({color:T.edge,roughness:.8}),place,false);
  const pad=texture(canvas(Math.round((W-.2)*u),Math.round((H-.2)*u),(x,w,h)=>{x.fillStyle=T.mat;x.fillRect(0,0,w,h);for(let k=0;k<34*GW*GH;k++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.04)';x.fillRect(rnd()*w,rnd()*h,rr(1,3),rr(1,3))}x.translate(w/2,h/2);x.fillStyle=T.dot;for(let i=0;i<=GW;i++)for(let j=0;j<=GH;j++){x.beginPath();x.arc((i-GW/2)*u,(j-GH/2)*u,4.5,0,TAU);x.fill()}
    if(T.paint)for(let k=0;k<16;k++){const X0=rr(-.47,.47)*GW*u,Y0=rr(-.46,.46)*GH*u,r=rr(8,30);x.fillStyle=['#ff8fb8','#7fdcff','#ffd84a','#8bd450'][k%4];x.globalAlpha=.4;x.beginPath();for(let i=0;i<=30;i++){const a=i/30*TAU,q=r*(1+.16*Math.sin(a*3+k)+.12*Math.sin(a*5));x.lineTo(X0+Math.cos(a)*q,Y0+Math.sin(a)*q)}x.fill();for(let i=0;i<4;i++){const a=i*2.4+k;x.beginPath();x.arc(X0+Math.cos(a)*r*1.6,Y0+Math.sin(a)*r*1.6,r*.14,0,TAU);x.fill()}x.globalAlpha=1}}));
  mesh(new THREE.PlaneGeometry(W-.2,H-.2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:pad,roughness:.85}),place,false).position.y=.0;
  // the road: one long strip cut out of a page
  const P=G.road.pts,side=s=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return new THREE.Vector2(X(p[0]-(b[1]-a[1])/l*s),-Z(p[1]+(b[0]-a[0])/l*s))}),strip=new THREE.ExtrudeGeometry(new THREE.Shape([...side(.405),...side(-.405).reverse()]),{depth:.03,bevelEnabled:false}).rotateX(-Math.PI/2),pp=strip.attributes.position,uv=strip.attributes.uv,SW=GW+3,SH=GH+1;for(let i=0;i<pp.count;i++)uv.setXY(i,pp.getX(i)/SW+.5,.5-pp.getZ(i)/SH);
  const page=texture(canvas(SW*u,SH*u,(x,w,h)=>{x.fillStyle={craft:'#d8b98c',story:'#f6e8c8',night:'#4259b5'}[T.sheet]||'#fffdf4';x.fillRect(0,0,w,h);x.lineWidth=2.5;
    if(T.sheet==='lines'){x.strokeStyle='rgba(92,159,224,.55)';for(let y=10;y<h;y+=26){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}}
    else if(T.sheet==='graph'){x.strokeStyle='rgba(92,159,224,.42)';x.lineWidth=1.6;for(let y=0;y<h;y+=21){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}for(let y=0;y<w;y+=21){x.beginPath();x.moveTo(y,0);x.lineTo(y,h);x.stroke()}}
    else if(T.sheet==='story'){for(let y=12;y<h;y+=17)for(let a=rr(0,20);a<w;){const l=rr(14,58);x.fillStyle=`rgba(90,56,30,${rr(.2,.34)})`;x.fillRect(a,y,l,4.5);a+=l+rr(8,13)}}
    else if(T.sheet==='staff'){x.strokeStyle='rgba(40,50,90,.4)';x.lineWidth=1.8;for(let y=14;y<h;y+=u)for(let k=0;k<5;k++){x.beginPath();x.moveTo(0,y+k*15);x.lineTo(w,y+k*15);x.stroke()}x.fillStyle=x.strokeStyle='rgba(40,50,90,.62)';x.lineWidth=3;for(let y=14;y<h;y+=u)for(let a=rr(20,60);a<w;a+=rr(58,96)){const q=y+Math.floor(rnd()*7)*7.5+8;x.beginPath();x.ellipse(a,q,8.5,6,-.4,0,TAU);x.fill();x.beginPath();x.moveTo(a+7.5,q-2);x.lineTo(a+7.5,q-36);if(rnd()<.4)x.lineTo(a+19,q-24);x.stroke()}}
    else if(T.sheet==='night')for(let k=0;k<900;k++){x.fillStyle=`rgba(${rnd()<.3?'255,222,130':'214,224,255'},${rr(.25,.8)})`;const r=rr(.8,2.8);x.beginPath();x.arc(rnd()*w,rnd()*h,r,0,TAU);x.fill()}
    else for(let k=0;k<1500;k++){x.fillStyle=rnd()<.5?'rgba(120,80,40,.13)':'rgba(255,245,220,.18)';x.fillRect(rnd()*w,rnd()*h,rr(4,18),1.5)}
    x.translate(w/2,h/2);x.strokeStyle=T.arrow;x.lineCap=x.lineJoin='round';x.lineWidth=9;const o={};for(let d=1.6;d<G.road.len-.4;d+=2){G.road.at(d,o);x.save();x.translate(X(o.x)*u,Z(o.y)*u);x.rotate(o.a);x.beginPath();x.moveTo(-9,-19);x.lineTo(10,0);x.lineTo(-9,19);x.stroke();x.restore()}}));
  mesh(strip,new THREE.MeshStandardMaterial({map:page,roughness:.9}),place,true).position.y=.004;
  const L=[];for(const[k,x,y]of G.map.props)L.push(...group(PROP[k](),[X(x),.0,Z(y)],[0,rr(-.3,.3),0],1.06));
  // the paper tray the homework climbs out of
  const y0=G.map.path[0][1],tx=X(-1.55),tz=Z(y0);L.push(...group([part(flat(1.5,.07,1.36,.08,.02),'#3a3f4c',[0,-.1,0]),...[-1,1].map(e=>part(flat(1.5,.5,.07,.03,.015),'#3a3f4c',[0,.1,e*.66])),part(flat(.07,.5,1.36,.03,.015),'#3a3f4c',[-.72,.1,0]),...[0,1,2,3,4].map(i=>part(flat(1.24,.035,1.12,.01,.004),i%2?'#ffffff':'#f3ecd8',[-.04+Math.sin(i*2)*.03,-.04+i*.036,Math.cos(i*3)*.03],[0,Math.sin(i*1.7)*.05,0])),part(printed(new THREE.BoxGeometry(1.36,.52,.05),(x,y,z)=>z>.5,'sign'),'#ffffff',[0,.52,.7],[-.12,0,0],[1,1,1],true)],[tx,0,tz]));
  // big things around the pad, further out around a bigger one
  const far=(ps,[x,y,z],turn,s)=>group(ps,[x*GW/14,y,z+Math.sign(z)*(GH-9)/2],turn,s);
  const N=G.desk%DN;if(N===0)L.push(...far(PROP.books(),[-6.4,-.16,-6.3],[0,.2,0],2.1),...far(pencil('#ffc21f',.13,4),[-1.6,-.03,-5.6],[0,1.5,0]),...far(pencil('#e2474b',.13,3.4),[2.9,-.03,-6],[0,1.72,0]),...far(PROP.apple(),[6.9,-.16,-6.1],[0,0,0],1.7),...far(eraser('#ff7fa6',1.4,.5,.75),[-3.6,.1,5.75],[0,.25,0]),...far(pencil('#3fae6b',.12,3),[2.4,-.04,5.8],[0,1.45,0]));
  else if(N===1)L.push(...far(PROP.paint(),[-5.8,-.16,-6],[0,.4,0],2),...far(PROP.brushes(),[-2.8,-.16,-6.2],[0,0,0],1.8),...far(PROP.paint(),[6.2,-.16,-6],[0,1.4,0],1.9),...RAIN.map((c,i)=>far([part(rod(.12,.12,1,14),c,[0,0,0],[Math.PI/2,0,0]),part(rod(.05,.11,.2,14),c,[0,0,.6],[Math.PI/2,0,0]),part(rod(.123,.123,.6,14),'#fff6e0',[0,0,-.05],[Math.PI/2,0,0])],[.2+i*.42,-.04,-5.9+Math.sin(i*2)*.12],[0,Math.sin(i*3)*.12,0])),...far(pencil('#8d4be0',.12,3),[-3,-.04,5.8],[0,1.65,0]));
  else if(N===3)L.push(...far(PROP.books(),[-6.2,-.16,-6.2],[0,.2,0],2.2),...far(PROP.globe(),[-3.3,-.16,-6.4],[0,.3,0],2.2),...far(PROP.books(),[1.4,-.16,-6.3],[0,-.2,0],1.9),...far(PROP.books(),[3.4,-.16,-6.4],[0,.35,0],1.6),...far(pencil('#ffc21f',.13,3.6),[-2.6,-.04,5.8],[0,1.45,0]),...far(PROP.books(),[3.2,-.16,6.1],[0,1.2,0],1.6))
  else if(N===4)L.push(...far(PROP.drum(),[-5.9,-.16,-6.3],[0,.4,0],2.5),...far(PROP.metronome(),[-3.4,-.16,-6.3],[0,.2,0],1.9),...far([part(slab(4.4,.24,.9,.1,.03),'#d7323f'),...[...Array(13)].map((_,i)=>part(cube,'#dfe4ec',[(i-6)*.32,.15,0],[0,0,0],[.27,.09,.8-i*.03]))],[1.6,0,-6.1],[0,.05,0]),...far(PROP.shaker(),[6.2,-.1,-6],[0,.5,0],2.2),...far(pencil('#2f8bff',.12,3),[-2.4,-.04,5.8],[0,1.6,0]))
  else if(N===5)L.push(...far(PROP.clock(),[-5.8,-.16,-6.4],[0,.2,0],2.3),...far(PROP.books(),[-3,-.16,-6.3],[0,-.15,0],2),...far(PROP.mug(),[.6,-.16,-6.2],[0,-.5,0],2),...far(pencil('#ffc21f',.13,3.4),[3.8,-.03,-6],[0,1.4,0]),...far(PROP.calc(),[-2.6,-.16,5.95],[0,1.4,0],1.5),...far(pencil('#e2474b',.12,3),[2.6,-.04,5.8],[0,1.6,0]))
  else L.push(...far(PROP.flask(),[-5.6,-.16,-6],[0,0,0],2),...far(PROP.flask(),[-3.9,-.16,-6.3],[0,0,0],1.5),...far(PROP.books(),[1.2,-.16,-6.3],[0,-.1,0],1.9),...far(PROP.magnet(),[5.8,-.16,-6],[0,.5,0],2.2),...far(PROP.calc(),[-3.4,-.16,5.95],[0,1.3,0],1.5),...far(pencil('#2f8bff',.12,3),[2,-.04,5.8],[0,1.5,0]));
  mesh(join(L),solid,place);
  // the backpack, its mouth to the road, and the books the student stands on
  const ey=G.map.path[G.map.path.length-1][1];packAt=[X(GW)+.32,Z(ey)];
  packMesh=mesh(join([part(slab(1.5,1.5,.86,.4,.11,5,10),'#e2492f',[0,.62,0]),part(slab(1.52,.1,.88,.05,.03),'#1b2242',[0,.95,0]),part(slab(1.05,.26,.12,.12,.04),'#c23a24',[0,1.14,.42]),part(slab(.98,.72,.1,.3,.03),'#1b2242',[0,.4,.41]),part(slab(.82,.58,.1,.24,.03),'#0c1024',[0,.38,.43]),...[-1,1].map(e=>part(new THREE.TorusGeometry(.33,.06,8,18,Math.PI),'#1b2242',[e*.38,.72,-.42],[0,Math.PI/2,Math.PI/2])),part(new THREE.TorusGeometry(.15,.04,8,18,Math.PI),'#1b2242',[0,1.36,0]),...[-.42,.42].map(x=>part(slab(.13,.05,.05,.02,.01),'#ffd42e',[x,.95,.45]))]),solid,place);packMesh.position.set(packAt[0],-.0,packAt[1]);packMesh.rotation.y=-Math.PI/2;
  const sx=X(GW)+.45,sz=Z(ey-1.75);stand=[sx,.36,sz];mesh(join(group([['#1f5fae',1.15,.2,.05],['#d58a1a',1.05,.17,-.1],['#3fae6b',1.1,.16,.04]].reduce((o,[c,w,h,t])=>{o.p.push(part(flat(w,h,.95,.04,.02),c,[0,o.y+h/2,0],[0,t,0]),part(cube,'#f7efdc',[-.012,o.y+h/2,.012],[0,t,0],[w-.02,h*.66,.955]));o.y+=h;return o},{p:[],y:-.17}).p,[sx,0,sz])),solid,place)}
let stand=[7,.36,1];

/* ---------- figures: the bosses ---------- */
// pace: how fast the walk must play for the feet to keep up, for a figure 1.6 tall (measured for the Realm)
const FIG={golem:{file:'horde-golem',tall:1.9,skin:['papergolem','a'],dim:1.25,pace:1.73,act:'shuffle'},blot:{file:'horde-blot',tall:1.75,pace:2.66,act:'spill'},overdue:{file:'horde-overdue',tall:2,pace:2.84,act:'books'},
  bookworm:{file:'cap_bookworm',tall:1.9,pace:1.6,act:'speedread',rate:1.65},shrill:{file:'cap_shrill',tall:1.8,pace:2.45,act:'crescendo',rate:1.6},nil:{file:'cap_nil',tall:2.05,pace:1.6,act:'deadletters',rate:1.55}};
let decoder;const loaded={};
function figure(k){return loaded[k]??=(async()=>{try{const F=FIG[k];decoder??=(async()=>{const d=(await import('./three-meshopt.js')).MeshoptDecoder;await d.ready;return d})();const g=await new GLTFLoader().setMeshoptDecoder(await decoder).loadAsync(`models/${F.file}.glb`),o=g.scene,b=new THREE.Box3().setFromObject(o);F.scale=F.tall/(b.max.y-b.min.y);if(F.skin)foeSkin(THREE.Color,o,...F.skin,F.dim);o.traverse(q=>{if(q.isMesh){q.castShadow=true;q.frustumCulled=false}});return g}catch(e){delete loaded[k];throw e}})()}
const actors=new Map(),spare={};
function actor(e){let a=actors.get(e.id);if(a)return a;const F=FIG[e.k],free=(spare[e.k]??=[]).pop();
  if(free)a=free;else{a={k:e.k,root:new THREE.Group(),ready:false};scene.add(a.root);const get=()=>figure(e.k).then(g=>{a.o=clone(g.scene);a.o.rotation.y=-Math.PI/2;a.o.scale.setScalar(F.scale);a.mats=[];a.o.traverse(q=>{if(q.isMesh){const was=q.material;q.material=was.clone();q.material.onBeforeCompile=was.onBeforeCompile;q.material.customProgramCacheKey=was.customProgramCacheKey;q.material.emissive=new THREE.Color('#ff5a4a');q.material.emissiveIntensity=0;a.mats.push(q.material)}});a.root.add(a.o);a.mx=new THREE.AnimationMixer(a.o);a.clips=Object.fromEntries(g.animations.map(c=>[c.name,a.mx.clipAction(c)]));for(const n of[F.act,'down']){a.clips[n].setLoop(THREE.LoopOnce);a.clips[n].clampWhenFinished=true}a.ready=true}).catch(x=>{console.warn('figure '+e.k+': '+x.message);setTimeout(get,2500)});get()}
  Object.assign(a,{yaw:null,now:null,dead:0,gone:false,ate:false});a.root.visible=true;a.root.scale.setScalar(1);actors.set(e.id,a);return a}
function play(a,n,rate=1){const c=a.clips[n];if(a.now!==n){const was=a.clips[a.now];c.reset().play();if(was)c.crossFadeFrom(was,.2,false);else c.setEffectiveWeight(1);a.now=n}c.timeScale=rate}
function drawActor(e,dt){const a=actor(e),F=FIG[e.k];a.root.position.set(X(e.x),.03,Z(e.y));const want=Math.PI/2-e.a;a.yaw=a.yaw===null?want:a.yaw+wrap(want-a.yaw)*(1-Math.exp(-dt*7));a.root.rotation.y=a.yaw;a.root.scale.setScalar(ease(e.age*2+.05));if(!a.ready)return;
  if(e.act)play(a,F.act,F.rate||1.25);else if(Math.abs(e.v||0)<.03)play(a,'pose');else play(a,'walk',F.pace*e.v*1.6/F.tall);
  // a hit is a short soft glow, and not again for a while, so a boss under steady fire keeps its own colors
  a.glow=Math.max(0,(a.glow||0)-dt/.12);a.calm=(a.calm||0)-dt;if(e.hurt>0&&a.calm<=0){a.glow=1;a.calm=.7}a.mats.forEach(m=>{m.emissiveIntensity=a.glow*.08});a.mx.update(dt)}
// while the golem calls paper balls its body flies apart into loose pages that whirl around the book, and comes together again
function whirl(e,a,t){const on=a.ready&&a.now==='shuffle'?a.clips.shuffle.time/a.clips.shuffle.getClip().duration:0,k=on>0&&on<1?ease(on/.2)*ease((1-on)/.16):0;if(k<=0)return;
  for(let i=0;i<46;i++){const h=(i*.618)%1,c=i*1.71+t*(5+(i%5)*.5),r=(.3+.42*Math.sin(h*Math.PI)+.1*Math.sin(i*5+t*3))*mix(.5,1,k),s=k*(.75+.5*((i*.37)%1));pages.put(X(e.x)+Math.cos(c)*r,.15+h*1.45+Math.sin(t*4+i)*.05,Z(e.y)+Math.sin(c)*r,Math.sin(i*3+t*5)*.7,-c,Math.cos(i*2+t*4)*.6,s)}}
function drawFallen(dt){for(const[id,a]of actors){if(!a.gone)continue;a.dead+=dt;if(a.ready&&!a.ate){play(a,'down',1.3);a.mats.forEach(m=>m.emissiveIntensity=0);a.mx.update(dt)}const s=a.ate?1-ease(a.dead/.3):1-ease((a.dead-1.4)/.4);a.root.scale.setScalar(Math.max(.001,s));if(a.dead>1.85||a.ate&&a.dead>.3)away(id,a)}}
function away(id,a){a.root.visible=false;actors.delete(id);a.mx&&a.mx.stopAllAction();a.now=null;spare[a.k].push(a)}

/* ---------- the student ---------- */
let me=null;const SIZE=1.4;
async function student(l){const st=await makeStudent();await st.set(l||LOOK,breath);st.root.scale.setScalar(SIZE);scene.add(st.root);me={st,hand:V(),P:K.newPose(),A:K.newPose(),yaw:-Math.PI/2+.5,want:-Math.PI/2+.5,turn:0,toss:9,glad:0,gladT:0,sad:0,sadT:0}}
function drawStudent(G,dt,t){const p=me,rest=tall()?Math.PI/2-.4:-.75;p.toss+=dt*speed;p.gladT-=dt;p.sadT-=dt;p.st.root.position.set(...stand);const want=p.toss<.95?p.want:rest,go=wrap(want-p.yaw)*(p.toss<.95?13*speed:5);p.turn+=(go-p.turn)*(1-Math.exp(-dt*22*speed));p.yaw+=p.turn*dt;p.st.root.rotation.y=p.yaw;
  const P=K.run(p.P,{v:0,ph:0,t,turn:0,push:0});
  // the arm goes back, swings, and the airplane leaves the hand when the rules say so (WIND); then it comes down slowly
  const q=p.toss,arm=clamp((q-.13)/.36);if(q<.95)K.blendPart(P,K.toss(p.A,arm),q<.55?ease(q/.17):1-ease((q-.55)/.4),false);
  p.glad+=((p.gladT>0?1:0)-p.glad)*(1-Math.exp(-dt*8));if(p.glad>.01)K.blend(P,K.cheer(p.A,t,1),p.glad);
  p.sad+=((G.phase==='over'||p.sadT>0?1:0)-p.sad)*(1-Math.exp(-dt*7));if(p.sad>.01)K.blend(P,K.sad(p.A,t),p.sad);K.put(P,p.st.bones);
  // the airplanes in the hand, and where they leave it
  if(p.toss<1){p.st.root.updateMatrixWorld(true);p.st.bones.RightHand.getWorldPosition(p.hand)}if(G.me.wind>0){const n=G.stat(G.me).multi,s=ease(p.toss/.1)*(G.me.sp==='a'?.8:.6);for(let i=0;i<Math.min(3,n);i++)(G.me.sp==='a'?gliders:planes).put(p.hand.x,p.hand.y+.1+i*.07,p.hand.z,-.15,p.yaw+(i-(Math.min(3,n)-1)/2)*.22,0,s)}}

/* ---------- sound ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.deskMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.34;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const run=(l,d,len,v,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
const SOUND={pencil:()=>hiss(2400,1200,.06,.07,1.4),stapler:()=>{tone(300,140,.03,.07,'square');hiss(3200,1800,.025,.07,2)},eraser:()=>{tone(160,320,.09,.12);hiss(700,1400,.1,.07)},marker:()=>{hiss(1800,4200,.16,.1,3);tone(700,1100,.12,.05,'triangle')},chalk:()=>hiss(900,400,.18,.17,.7),bell:()=>{for(const[f,v]of[[1318,.12],[2640,.05],[3950,.025]])tone(f,f*.995,1.1,v)},glue:()=>tone(260,120,.2,.12),
  splat:()=>{tone(170,80,.1,.2);hiss(500,250,.08,.12)},clank:()=>tone(1900,1500,.05,.05,'triangle'),gone:()=>{hiss(1700,3600,.12,.12,1.2);tone(420,640,.07,.06,'triangle')},toss:()=>hiss(800,2600,.13,.09,.9),boss:()=>{hiss(300,1800,.4,.35,.7);run([392,523,659,784],.09,.3,.14)},leak:()=>{tone(300,90,.3,.24,'sawtooth');hiss(400,150,.2,.2)},
  build:()=>{tone(220,140,.09,.25);tone(880,900,.07,.08,'triangle',.05)},up:()=>run([523,659,784,1047],.055,.2,.13),special:()=>run([523,659,784,1047,1319,1568],.06,.32,.14),sell:()=>run([784,523],.07,.12,.12),no:()=>run([210,175],.09,.11,.13,'square'),pick:()=>tone(620,820,.05,.09,'triangle'),
  wave:()=>run([392,392,587],.1,.18,.13),bosswave:()=>{run([147,139,131],.22,.4,.22,'sawtooth')},clear:()=>run([523,659,784],.08,.25,.12),jar:()=>run([1319,1568],.06,.2,.08),fan:()=>{hiss(300,1500,1.2,.4,.6);tone(90,180,1.1,.12,'triangle')},ready:()=>run([784,1175],.1,.25,.1),ink:()=>{tone(200,60,.25,.2);hiss(400,200,.2,.14)},roar:()=>{tone(130,70,.45,.24,'sawtooth');hiss(260,120,.4,.2)},over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f,.35,.17,'triangle',.1+i*.2)),coin:()=>run([988,1319],.05,.1,.09)};
const last={},sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.deskMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a marching tune, written a little ahead of time; calm between waves, with drums during one, faster for a boss
let beatAt=0,beat=0;const CH=[[0,4,7],[5,9,12],[-3,0,4],[-5,-1,2]],hz=n=>262*2**(n/12);
function music(){if(!AC||muted||paused||G.phase==='over')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const fight=G.phase==='wave',len=60/(fight?G.boss?132:116:100)/2;
  while(beatAt<AC.currentTime+.12){const i=beat%8,c=CH[Math.floor(beat/8)%4],d=beatAt-AC.currentTime,r=Math.sin((beat%64)*78.233)*43758.5453,u=r-Math.floor(r);if(i===0||i===4)tone(hz(c[0]-24),hz(c[0]-24),len*1.6,.22,'triangle',d,tune);if(i%2)for(const n of c)tone(hz(n-12),hz(n-12),len*.4,.035,'triangle',d,tune);
    if(fight){hiss(6500,5500,.03,i%2?.03:.05,1,d,tune);if(i%4===2)hiss(1500,800,.07,.1,.8,d,tune);if(i%4===0)tone(110,50,.1,.24,'sine',d,tune)}if(u>.45){const n=c[Math.floor(u*89)%3]+(u>.8?12:0);tone(hz(n),hz(n),len*1.2,.07,'square',d,tune)}beat++;beatAt+=len}}

/* ---------- what the rules tell us ---------- */
let shake=0;const at3=e=>[X(e.x),.45,Z(e.y)];
const BITS={ball:'#fffdf4',quiz:'#ff9aa8',note:'#ffd84a',binder:'#2b6cb8',jet:'#cfdcf2',pad:'#ff8fb8',coffee:'#6a4326',book:'#b3202f',golem:'#ffe2a0',bookworm:'#f3e2b0',shrill:'#ffd042',nil:'#7a3fb0',blot:'#5a2ad0',overdue:'#c23a24'};
function happened(e){switch(e.k){
  case'fire':{const t=e.t,S=G.stat(t),x=X(t.x),z=Z(t.y);sound(t.k,t.k==='stapler'?70:50);
    if(t.k==='marker')rays.push({x,z,a:t.a,w:S.w*1.7,L:S.range,c:new THREE.Color(t.sp==='a'?'#ff5ab4':'#e6f52a'),l:.26});
    else if(t.k==='chalk'){const n=t.sp==='a'?20:11;for(let i=0;i<n;i++){const a=i*2.4+t.age,d=Math.sqrt((i+.5)/n)*S.range;puff(x+Math.cos(a)*d*.7,.3+Math.random()*.3,z+Math.sin(a)*d*.7,'#ffffff',.85,.6,.7,.42)}}
    else if(t.k==='bell'){glow(x,z,t.sp==='a'?'#ff8a70':'#ffe08a',S.range,.5);if(t.sp==='a')shake=Math.max(shake,.12)}
    else if(t.k==='glue')glow(x,z,'#ffe27a',S.range,.4);break}
  case'hit':if(e.s==='staple'){if(e.pin)scrap(X(e.x),.6,Z(e.y),'#ffd42e',1.6)}else{puff(X(e.x),.5,Z(e.y),e.s==='plane'?'#dff1ff':'#fff2c0',.4,.2,.6,.7);if(e.s!=='pencil')for(let i=0;i<4;i++)scrap(X(e.x),.5,Z(e.y),'#ffffff')}break;
  case'miss':puff(X(e.x),e.h,Z(e.y),'#ffffff',.25,.2,.3,.5);break;case'clank':sound('clank',90);break;
  case'splat':glow(X(e.x),Z(e.y),'#ffb0c8',e.r*1.05,.28);for(let i=0;i<(e.big?14:7);i++)scrap(X(e.x),.2,Z(e.y),'#ff9ab8',e.big?3.2:2.2,.09);if(e.big)shake=Math.max(shake,.14);sound('splat',50);break;
  case'gone':{const[x,y,z]=at3(e.e),B=e.e.F.boss;for(let i=0;i<(B?34:8);i++)scrap(x,y+(B?.6:0),z,i%3?BITS[e.e.k]:'#ffffff',B?4.5:2.4,B?.17:.11,B?1.3:.8);puff(x,y,z,'#ffffff',B?1.8:.7,.35,.5,.6);say2('+'+e.pay,x,y+.3,z);const a=actors.get(e.e.id);if(a)a.gone=true;if(B){shake=.45;me.gladT=2.2;sound('boss')}else sound('gone',40);break}
  case'leak':{gulp=1;shake=Math.max(shake,.25);me.sadT=1.1;red=1;say2('-'+e.n+(e.n>1?' hearts':' heart'),packAt[0]-.4,1.7,packAt[1],'bad');const a=actors.get(e.e.id);if(a)a.gone=a.ate=true;sound('leak',120);break}
  case'build':{const x=X(e.t.x),z=Z(e.t.y);for(let i=0;i<7;i++)puff(x+J(.9),.1,z+J(.9),'#ffffff',.45,.35,.9,.5);sound('build');break}
  case'up':{const M=e.t===G.me,x=M?stand[0]:X(e.t.x),z=M?stand[2]:Z(e.t.y);if(M)me.gladT=1.2;glow(x,z,'#ffe27a',.9,.5);for(let i=0;i<(e.t.sp?22:12);i++)scrap(x,.8,z,RAIN[i%7],2.6);sound(e.t.sp?'special':'up');e.t.pop=1;break}
  case'sell':for(let i=0;i<8;i++)puff(X(e.t.x)+J(.7),.4,Z(e.t.y)+J(.7),'#ffffff',.5,.35,1,.5);sound('sell');if(sel===e.t)sel=null;break;
  case'jar':say2('+'+e.n,X(e.t.x),1.1,Z(e.t.y));sound('jar',80);break;
  case'wave':say(e.boss?FOES[e.boss].n:'Wave '+e.n,e.boss?FOES[e.boss].t:e.fresh?`New: ${FOES[e.fresh].n}. ${FOES[e.fresh].t}`:e.tip?`Early start: +${e.tip} coins`:'',e.boss?3:2.2);sound(e.boss?'bosswave':'wave');if(G.wave%PER===PER-2)figure(BOSS[G.desk%BOSS.length]).catch(()=>{});break;
  case'clear':me.gladT=1.8;if(G.wave%PER)say('Wave '+e.n+' done',`+${e.pay} coins`,1.7);sound('clear');break;
  case'desk':sel=pickd=null;furnish(G);$('wipe').classList.remove('go');void $('wipe').offsetWidth;$('wipe').classList.add('go');lens();say(`Level ${G.desk+1}: ${e.n}`,`Your tools are packed up and paid back: +${e.back} coins`,4.2);break;
  case'fan':sound('fan');wind=FAN.time;shake=.15;break;case'toss':me.toss=0;me.want=Math.atan2(X(e.e.x)-stand[0],Z(e.e.y)-stand[2]);sound('toss');break;
  case'cast':sound('roar');puff(X(e.e.x),1.2,Z(e.e.y),BITS[e.e.k],1.6,.6,1,.6);if(e.e.k==='overdue')glow(X(e.e.x),Z(e.e.y),'#ff8a70',4,.5);
    else if(e.e.k==='bookworm')for(const q of G.foes)if(q.max){glow(X(q.x),Z(q.y),'#7dffa8',.7,.7);for(let i=0;i<4;i++)scrap(X(q.x),.7,Z(q.y),'#fff6df',1.6,.15,1)}break;
  case'song':for(let i=0;i<6;i++){const k=i/5;puff(X(mix(e.e.x,e.t.x,k)),1+Math.sin(k*Math.PI)*.8,Z(mix(e.e.y,e.t.y,k)),'#ffd042',.32,.35+k*.35,.2,.9)}break;
  case'ink':{const n=8;for(let i=0;i<n;i++){const k=i/n;puff(X(mix(e.e.x,e.t.x,k)),.9+Math.sin(k*Math.PI)*1,Z(mix(e.e.y,e.t.y,k)),'#5a2ad0',.5,.3+k*.3,.2,.9)}sound('ink');break}
  case'over':sound('over');finish(G);break}}
let wind=0,red=0;

/* ---------- pictures of the tools and the homework for the screen, taken from the models ---------- */
const PICS={};function photos(){R.setPixelRatio(1);R.setSize(144,144,false);R.setClearColor(0,0);const s=new THREE.Scene(),o=new THREE.Group(),c=new THREE.OrthographicCamera(-1,1,1,-1,.1,20),l=new THREE.DirectionalLight('#fff',2.4);l.position.set(-2,4,4);s.add(o,new THREE.HemisphereLight('#ffffff','#c9b9b0',2.2),l);const bb=new THREE.Box3(),m=V(),z=V();
  const shot=(k,gs,yaw,up=.5)=>{o.clear();o.rotation.y=yaw;for(const[g,p,m]of gs){const q=new THREE.Mesh(g,m||solid);if(p)q.position.set(...p);o.add(q)}s.updateMatrixWorld(true);bb.setFromObject(o);bb.getCenter(m);bb.getSize(z);const r=Math.max(z.y*.92+z.z*.2,z.x)*.56;Object.assign(c,{left:-r,right:r,top:r,bottom:-r});c.position.set(m.x,m.y+Math.sin(up)*8,m.z+Math.cos(up)*8);c.lookAt(m);c.updateProjectionMatrix();R.render(s,c);PICS[k]=R.domElement.toDataURL()};
  const kit=(n,k,L,sp)=>{const t=TOOL[k](L,sp),gs=[];const b=[...(t.base||[]),...(t.head||[])];if(b.length)gs.push([join(b)]);if(t.arm)gs.push([join(t.arm),t.at]);if(t.glass)gs.push([glass.m.geometry,null,glassM]);shot(n,gs,.62)};
  shot('plane',[[planeG,null,planes.m.material]],-.9,.9);shot('planea',[[planeG,null,gliders.m.material]],-.9,.9);shot('planeb',[-1,0,1].map(i=>[planeG,[i*.34,i?0:.12,i?-.25:.15],planes.m.material]),-.9,.9);
  for(const k of KEYS){kit(k,k,1);kit(k+'a',k,3,'a');kit(k+'b',k,3,'b')}for(const k in SHAPE)shot(k==='book'?'fbook':k,[[swarm[k].m.geometry]],.3,.25)}
const picOf=k=>PICS[k==='book'?'fbook':k];

/* ---------- the screen on top ---------- */
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};let best=0,bannerT=0,pops=[];
const onScreen=(x,y,z)=>{P3.set(x,y,z).project(camera);return[(P3.x+1)/2*innerWidth,(1-P3.y)/2*innerHeight]};
function say(a,b,l=2){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');bannerT=l}
function say2(s,x,y,z,c=''){if(pops.length>14)return;const e=document.createElement('div');e.className='pop '+c;e.textContent=s;$('pops').appendChild(e);const[a,b]=onScreen(x,y,z);pops.push({e,a,b,l:c?1.3:.8})}
const COIN='<i class="coin"></i>',STARS=n=>'★'.repeat(n);
$('bar').innerHTML=KEYS.map((k,i)=>`<button data-k="${k}" aria-label="${TOOLS[k].n}, ${TOOLS[k].cost} coins"><img alt=""><span class="nm">${TOOLS[k].n}</span><span class="pr">${COIN}${TOOLS[k].cost}</span><kbd>${i+1}</kbd></button>`).join('');
function panel(){const t=sel;$('panel').hidden=!t;$('bar').classList.toggle('away',!!t);if(!t)return;const T=G.book(t),S=G.stat(t),M=t===G.me,N=G.level(t),opt=(s,n,d,c,p)=>`<button class="opt" data-up="${s}" ${G.coins<c?'disabled':''}><img src="${PICS[p]}" alt=""><span><b>${n}</b><small>${d}</small></span><em>${COIN}${c}</em></button>`;
  $('panel').innerHTML=`<div class="who"><img src="${PICS[t.k+(t.sp||'')]}" alt=""><div><b>${S.n||T.n}</b><small>${STARS(t.L)} ${S.d||T.d}</small></div></div><div class="opts">${t.sp?'<p class="max">This is as good as it gets!</p>':N?opt('2',N.n||'Level 2',N.d||gain(t),N.cost,t.k):opt('a',T.a.n,T.a.d,T.a.cost,t.k+'a')+opt('b',T.b.n,T.b.d,T.b.cost,t.k+'b')}</div>${M?'':`<button class="sell" data-sell>Sell<em>${COIN}${G.worth(t)}</em></button>`}<button class="shut" data-shut aria-label="Close">×</button>`}
function gain(t){const[a,b]=TOOLS[t.k].lv,o=[];if(b.dmg>a.dmg)o.push('stronger');if(b.rate<a.rate)o.push('faster');if(b.range>a.range)o.push('reaches further');if(b.slow>a.slow)o.push('slows more');if(b.stun>a.stun)o.push('longer stop');if(b.inc)o.push(`+${b.inc} coins a wave`);const s=o.slice(0,2).join(', ');return s[0].toUpperCase()+s.slice(1)}
function hud(dt){set('wave',G.wave,v=>$('wave').textContent=v?'Wave '+v:'Get ready');set('best',(G.desk<DESKS.length?'':'Again: ')+G.map.n+(best?', best '+best:''),v=>$('best').textContent=v);set('hearts',G.hearts,v=>{$('hearts').textContent=v;$('hearts').parentNode.classList.toggle('low',v<=3)});set('coins',Math.floor(G.coins),v=>{$('coins').textContent=v;document.querySelectorAll('#bar button').forEach(b=>b.classList.toggle('poor',TOOLS[b.dataset.k].cost>v))});
  set('pick',pickd,v=>document.querySelectorAll('#bar button').forEach(b=>b.classList.toggle('on',b.dataset.k===v)));
  set('panel',sel?[sel.id,sel.L,sel.sp,G.coins>=(G.level(sel)||G.book(sel).a).cost,G.coins>=G.book(sel).b.cost].join():'',panel);
  const B=G.phase==='wave'&&G.boss;set('mid',G.phase+(B?B.k:''),()=>{$('next').hidden=G.phase!=='build';$('boss').hidden=!B;$('left').hidden=G.phase!=='wave'||!!B;if(B)$('bossname').textContent=B.F.n;if(G.phase==='build')$('coming').innerHTML=G.next.kinds.map(k=>picOf(k)?`<img src="${picOf(k)}" alt="${FOES[k].n}" title="${FOES[k].n}">`:'<i class="skull">BOSS</i>').join('')});
  if(B)set('bosshp',Math.ceil(B.hp/B.max*200),v=>$('bossbar').style.width=v/2+'%');if(G.phase==='wave')set('left',G.queue.length+G.foes.length,v=>$('left').textContent=v+' to go');if(G.phase==='build')set('rest',Math.ceil(G.rest),v=>$('startwave').innerHTML=`Start wave ${G.wave+1}${v?`<small>${v}</small>`:''}`);
  set('fan',Math.floor(G.fan),v=>{$('fan').style.setProperty('--p',v/FAN.full);const f=v>=FAN.full;if(f&&!$('fan').classList.contains('full'))sound('ready');$('fan').classList.toggle('full',f)});set('speed',speed,v=>{$('speed').textContent=v+'×';$('speed').classList.toggle('on',v>1)});
  set('hint',pickd&&!step?`${TOOLS[pickd].n}: ${TOOLS[pickd].d}`:!step?'':LESSON[step](),v=>{$('hint').hidden=!v;$('hint').textContent=v;$('hint').classList.toggle('step',!!step)});
  // the button over the student: how good the airplanes are, and what the next step costs
  const cost=G.price(G.me),can=cost!==null&&G.coins>=cost,mb=$('meup');set('meup',[G.me.L,cost,can,sel===G.me].join(),()=>{mb.innerHTML=`<img src="${PICS['plane'+(G.me.sp||'')]}" alt=""><span>${cost===null?STARS(G.me.L):COIN+cost}</span>`;mb.classList.toggle('can',can);mb.classList.toggle('on',sel===G.me)});
  // on a tall screen it stands beside the student, below the desk: over the head it would cover squares for tools
  const mw=mb.offsetWidth/2+4,up=tall();let[mx,my]=onScreen(stand[0],stand[1]+(up?0:2),stand[2]);mb.classList.toggle('low',up);
  if(up){const side=onScreen(stand[0],0,stand[2]-.75)[0]+mw;mx=side+mw<innerWidth?side:onScreen(packAt[0],0,packAt[1]+.95)[0]-mw;my=onScreen(X(GW-1)+.95,0,0)[1]+36}
  else if(my-34<$('btns').getBoundingClientRect().bottom)my=onScreen(stand[0],-.1,stand[2]+.45)[1]+34;
  set('mepos',Math.round(clamp(mx,mw,innerWidth-mw))+'px,'+Math.round(my)+'px',v=>mb.style.translate=v.replace(',',' '));
  if(bannerT>0&&(bannerT-=dt)<=0)$('banner').classList.remove('on');red=Math.max(0,red-dt*1.8);$('red').style.opacity=Math.max(red*.9,G.hearts<=3&&G.phase==='wave'?.28:0);
  for(let i=pops.length;i--;){const p=pops[i];p.l-=dt;p.b-=dt*34;if(p.l<=0){p.e.remove();pops.splice(i,1);continue}p.e.style.transform=`translate(${p.a}px,${p.b}px) translate(-50%,-50%)`;p.e.style.opacity=Math.min(1,p.l*4)}}
function finish(){pickd=sel=null;step=0;const n=G.cleared,info=`Reached wave ${G.wave}, ${G.erased} pieces of homework erased`,mine=G,better=n>best;if(!HOST&&better)try{localStorage.deskBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine)return;$('end').hidden=false;$('endscore').textContent=n===1?'1 wave cleared':n+' waves cleared';$('endinfo').textContent=(better&&best?'New best! ':'')+info+(best&&!better?`. Your best: ${best}`:'');$('again').hidden=!!HOST;if(!HOST)$('again').focus()},1300);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},4300)}

/* ---------- the first game explains itself ---------- */
let step=0,stepT=0;const TAP=()=>matchMedia('(pointer:coarse)').matches?'Tap':'Click',LESSON={1:()=>TAP()+' the pencil cup',2:()=>TAP()+' a bright spot next to the paper',3:()=>'Homework is coming for your backpack. Start the wave!',4:()=>'You throw paper airplanes on your own. '+TAP()+' yourself to throw more',5:()=>TAP()+' your pencil cup to make it better'};
// the best place for the first tool: next to most of the paper
const goodSpots=()=>{const l=[];for(let x=0;x<GW;x++)for(let y=0;y<GH;y++)if(G.free(x,y)){let n=0;for(let d=0;d<G.road.len;d+=.5){const p=G.road.at(d);if(Math.hypot(p.x-x,p.y-y)<2.4)n++}l.push([n,x,y])}return l.sort((a,b)=>b[0]-a[0]).slice(0,5)};let good=[];
function lesson(dt){if(!step)return;const was=step;stepT+=dt;if(step===1&&pickd)step=2;else if(step===2&&!pickd)step=G.tools.length?3:1;if(step<=2&&G.tools.length)step=3;if(step<4&&G.phase==='wave')step=G.foes.some(e=>e.d>1.5)?5:step===3?3:step;if(step===3&&G.phase==='wave')$('hint').hidden=true;if(step===5&&(sel&&sel!==G.me||G.tools.some(t=>t.L>1)||G.wave>2))step=4;if(step===4&&(G.me.L>1||sel===G.me||G.wave>4))step=0;const poor=step===5?G.coins<50:step===4&&(G.coins<80||!!sel);
  if(step!==was){stepT=0;if(!step)try{localStorage.deskTaught='1'}catch(e){}}document.body.dataset.step=poor?0:step;if(poor)$('hint').hidden=true;else if(step&&shown.hint)$('hint').hidden=step===3&&G.phase==='wave'}

/* ---------- controls ---------- */
let paused=false,G=null,title=true,speed=1,sel=null,pickd=null,hover=null,cur=null,ptr=null,drag=null;
const ray=new THREE.Raycaster(),flatP=new THREE.Plane(UP,0),hit=V(),live=()=>G&&!title&&!paused&&G.phase!=='over';
function cellAt(x,y,h=0){flatP.constant=-h;ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);if(!ray.ray.intersectPlane(flatP,hit))return null;return{x:Math.round(hit.x+(GW-1)/2),y:Math.round(hit.z+(GH-1)/2)}}
function choose(k){if(!live())return;sel=null;if(pickd===k){pickd=null;sound('pick');return}if(G.coins<TOOLS[k].cost){sound('no',200);const b=document.querySelector(`#bar [data-k=${k}]`);b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');return}pickd=k;sound('pick')}
function put(c,keep){if(!c||!pickd)return;if(G.build(pickd,c.x,c.y)){if(!keep||G.coins<TOOLS[pickd].cost)pickd=null}else if(G.at(c.x,c.y)){pickd=null;sel=G.at(c.x,c.y);sound('pick')}else sound('no',200)}
function improve(s){if(!live()||!sel)return;if(!G.upgrade(sel,s==='2'?undefined:s))sound('no',200)}
function begin2(){if(live())G.start()}
function gust(){if(live()&&!G.fly())sound('no',300)}
const view=$('view');view.addEventListener('contextmenu',e=>{e.preventDefault();pickd=null;sel=null});
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(!live()||e.button)return;ptr={x:e.clientX,y:e.clientY};cur=null;if(pickd){hover=cellAt(ptr.x,ptr.y);if(e.pointerType==='mouse')put(hover,e.shiftKey);else drag={id:e.pointerId,lift:0};return}
  const c=cellAt(ptr.x,ptr.y),c2=cellAt(ptr.x,ptr.y,.5),[a,b]=onScreen(stand[0],stand[1]+.7,stand[2]),[,b1]=onScreen(stand[0],stand[1]+1.4,stand[2]),t=c&&G.at(c.x,c.y)||c2&&G.at(c2.x,c2.y)||Math.hypot(ptr.x-a,ptr.y-b)<Math.max(24,(b-b1)*1.2)&&G.me;if(t){sel=sel===t?null:t;sound('pick')}else sel=null});
$('meup').onclick=()=>{if(!live())return;pickd=null;sel=sel===G.me?null:G.me;sound('pick');$('meup').blur()};
addEventListener('pointermove',e=>{if(!live())return;ptr={x:e.clientX,y:e.clientY};if(pickd&&(e.pointerType==='mouse'||drag&&drag.id===e.pointerId)){if(drag&&!drag.on&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>12)drag.on=true;hover=e.target===view.firstChild||drag?cellAt(ptr.x,ptr.y-(drag&&drag.lift||0)):null;cur=null}});
const up=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(!live()||e.type!=='pointerup')return;if(d.card){if(d.on){const c=cellAt(e.clientX,e.clientY-d.lift);if(document.elementFromPoint(e.clientX,e.clientY-d.lift)?.closest('#bar'))pickd=null;else put(c)}}else put(cellAt(e.clientX,e.clientY))};addEventListener('pointerup',up);addEventListener('pointercancel',up);
// a tool can also be dragged from the bar onto the desk; a finger hides the spot, so the tool floats a little above it
$('bar').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();focus();b.releasePointerCapture&&b.hasPointerCapture&&b.hasPointerCapture(e.pointerId)&&b.releasePointerCapture(e.pointerId);const k=b.dataset.k;choose(k);if(pickd===k){hover=null;drag={id:e.pointerId,card:true,x0:e.clientX,y0:e.clientY,on:false,lift:e.pointerType==='mouse'?0:46}}});
$('bar').addEventListener('click',e=>{if(!e.detail){const b=e.target.closest('button');b&&choose(b.dataset.k)}});
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!live())return;if(b.dataset.up)improve(b.dataset.up);else if('sell'in b.dataset)G.sell(sel);else sel=null;focus()});
$('startwave').onclick=()=>{begin2();$('startwave').blur()};$('fan').onclick=()=>{gust();$('fan').blur()};$('speed').onclick=()=>{speed=3-speed;$('speed').blur()};
const DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled&&!e.repeat){e.preventDefault();$('go').click()}return}
  if((DIR[c]||c==='Space')&&$('end').hidden)e.preventDefault();if(c==='KeyM'&&!e.repeat)return mute(!muted);if((c==='KeyP'||c==='Escape')&&!e.repeat){if(c==='Escape'&&(pickd||sel)){pickd=sel=null;return}return pause(!paused)}if(paused){if(!e.repeat&&(c==='Space'||c==='Enter'))pause(false);return}if(!live())return;
  // the arrow keys move a spot over the desk, Enter builds there or opens the tool
  if(DIR[c]){let[dx,dy]=DIR[c];if(tall())[dx,dy]=[dy,-dx];cur=cur?{x:clamp(cur.x+dx,0,GW-1),y:clamp(cur.y+dy,0,GH-1)}:{x:6,y:4};hover=cur;return}if(e.repeat)return;
  if(c==='Enter'){e.preventDefault();if(!cur)return;if(pickd)put(cur,e.shiftKey);else{const t=G.at(cur.x,cur.y);sel=t&&t!==sel?t:null}return}
  const d=/^(Digit|Numpad)([1-8])$/.exec(c);if(d)return choose(KEYS[d[2]-1]);if(c==='Space')return begin2();if(c==='KeyE')return gust();if(c==='KeyF'){speed=3-speed;return}
  if(c==='Digit9'||c==='Numpad9'){pickd=null;sel=sel===G.me?null:G.me;return}if(sel){if(c==='KeyU')improve(G.level(sel)?'2':'a');else if(c==='KeyI')improve(G.level(sel)?'2':'b');else if((c==='KeyS'||c==='Delete')&&sel!==G.me)G.sell(sel)}});
addEventListener('blur',()=>{drag=null;if(G&&G.phase==='wave')pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&!live())return;paused=on;$('paused').hidden=!on;if(!on)focus()}

/* ---------- the camera: the whole desk fits between the panels. On a tall screen the desk is seen from its right end, so homework walks down the screen ---------- */
const tall=()=>innerWidth<innerHeight*.95,eye=V(),aim=V(),corners=()=>[[-1.75,-.6,0],[-1.75,GH-.4,0],[GW+.95,-.6,0],[GW+.95,GH-.4,0],[GW+.9,0,1]];
function lens(){const w=innerWidth,h=innerHeight,T=tall(),low=!T&&h<=500;let l=6,r=w-6,t=low?46:66,b=h-(low?64:104);if(T){t=100;b=h-150}if(title){t=h*.2;b=h*.8}
  const e=T?1.02:.98,D=T?V(Math.cos(e),Math.sin(e),0):V(0,Math.sin(e),Math.cos(e)),c=V(.35,0,0),ey=G?G.map.path[G.map.path.length-1][1]:6,ty=G?G.map.path[0][1]:2,pts=[...corners().map(([x,y,z])=>V(X(x),z,Z(y))),V(X(-2.4),.4,Z(ty+.8)),V(X(-2.4),.4,Z(ty-.8)),V(X(GW)+.8,1.9,Z(ey-1.75)),V(X(GW)+.8,1.4,Z(ey-.8)),V(X(GW)+.8,0,Z(ey+.8)),...(T?[V(X(GW)+1,-.1,Z(ey)),V(X(GW)+1,-.1,Z(ey-1.75))]:[])];camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix();
  const box=d=>{camera.position.copy(c).addScaledVector(D,d);camera.lookAt(c);camera.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){P3.copy(p).project(camera);x0=Math.min(x0,P3.x);x1=Math.max(x1,P3.x);y0=Math.min(y0,P3.y);y1=Math.max(y1,P3.y)}return[(x0+1)/2*w,(x1+1)/2*w,(1-y1)/2*h,(1-y0)/2*h]};
  let lo=8,hi=170;for(let i=0;i<26;i++){const m=(lo+hi)/2,[a,b2,c2,d]=box(m);if(b2-a>r-l||d-c2>b-t)lo=m;else hi=m}const[a,b2,c2,d]=box(hi);eye.copy(camera.position);aim.copy(c);camera.setViewOffset(w,h,(a+b2)/2-(l+r)/2,(c2+d)/2-(t+b)/2,w,h);camera.updateProjectionMatrix()}

/* ---------- drawing one moment ---------- */
const HP=[new THREE.Color('#3fd07a'),new THREE.Color('#ffc62e'),new THREE.Color('#ff4a4a')];
function drawTool(t,dt,time,ghost){const S=kitOf(t.k,t.L,t.sp),T=S.t,x=X(t.x),z=Z(t.y),c=ghost||(t.ink>0?t.nap?NAP:INKED:null)||WHITE,s=t.shot,born=ghost?1:ease(t.age*5),pop=t.pop>0?1+Math.sin(t.pop*Math.PI)*.22:1;if(t.pop>0)t.pop=Math.max(0,t.pop-dt*3.5);t.yaw=t.yaw===undefined?(tall()?Math.PI/2:.35):t.yaw;
  const aims=t.k!=='bell'&&t.k!=='jar'&&t.k!=='glue';if(!ghost&&aims&&t.n0!==undefined||s<5&&aims)t.yaw+=wrap(Math.PI/2-t.a-t.yaw)*(1-Math.exp(-dt*16));if(s<5)t.n0=1;const yaw=aims?t.yaw:tall()?Math.PI/2:0,g=born*pop,y=ghost?.08+Math.sin(time*5)*.03:(1-born)*.9;
  let sx=g,sy=g,ax=0,az=0,dz=0,dy=0;const k=clamp(s/.24);
  if(T.kick==='squash'&&s<.24){const q=Math.sin(k*Math.PI)*.13;sy*=1-q;sx*=1+q*.6}
  else if(T.kick==='slide'&&s<.4)dz=-Math.sin(clamp(s/.4)*Math.PI)*.17;
  else if(T.kick==='throw')ax=s<.14?mix(-.32,1.15,ease(s/.14)):mix(1.15,-.32,ease((s-.14)/.5));
  else if(T.kick==='snap')ax=-.2+(s<.09?Math.sin(clamp(s/.09)*Math.PI)*.24:0);
  else if(T.kick==='clap'){const lift=t.cd<.26&&t.cd>-.05&&s>.1&&s<3?.22:0;t.lift=(t.lift||0)+(lift-(t.lift||0))*(1-Math.exp(-dt*(lift?16:38)));dy=t.lift}   // the upper duster is lifted just before the clap and rests on the lower one otherwise
  else if(T.kick==='ring'&&s<.9)az=Math.sin(s*46)*.12*(1-s/.9);
  else if(T.kick==='swing')ax=s<2.4?Math.sin(s*6.5)*.55*(1-s/2.4):0;
  S.base.put(x,y,z,0,0,0,g,g,g,c);if(S.head)S.head.put(x,y,z,0,yaw,0,sx,sy,sx,c);
  if(S.arm){const[px,py,pz]=T.at;P3.set(px*g,0,(pz+dz)*g).applyAxisAngle(UP,yaw);const ox=P3.x,oz=P3.z;S.arm.put(x+ox,y+(py+dy)*g,z+oz,ax,yaw,az,g,g,g,c)}
  if(T.glass&&!ghost)glass.put(x,y,z,0,0,0,g);
  if(t.ink>0&&t.nap)for(let i=0;i<2;i++){const k=(time*.7+i*.5+t.id*.3)%1;zeds.putQ(x+.2+k*.25,.95+k*.6,z,camera.quaternion,.16+k*.2,.16+k*.2,1,WHITE)}else if(t.ink>0&&Math.random()<.25)puff(x+J(.6),.9,z+J(.6),'#5a2ad0',.3,.5,.3,.7);
  if(t.fast>1&&t.k!=='jar'&&!(t.ink>0))stars.put(x+Math.cos(time*2.4+t.id)*.42,.95+Math.sin(time*4+t.id)*.05,z+Math.sin(time*2.4+t.id)*.42,0,time*3,0,.62)}
function draw(dt,t){shake=Math.max(0,shake-dt);wind=Math.max(0,wind-dt);drawStudent(G,dt,t);
  gulp=Math.max(0,gulp-dt*2.6);const gs=Math.sin(gulp*Math.PI)*.2;if(packMesh)packMesh.scale.set(1+gs,1-gs*.7,1+gs);
  const camYaw=tall()?Math.PI/2:0,cq=camera.quaternion;
  for(const e of G.foes){const F=e.F,x=X(e.x),z=Z(e.y);
    if(F.boss){drawActor(e,dt);if(e.k==='golem')whirl(e,actor(e),t);if(e.k==='nil')pool.put(x,.045,z,0,0,0,1.9);under.put(x,.04,z,0,0,0,F.r*1.25)}
    else{const v=Math.abs(e.v??F.sp),c=e.hurt>0?FLASH:e.burnT>0?HOT:e.weak>1?GLIT:e.slow<1||e.dragT>0?GLUED:e.rush>0?RUSH:WHITE;
      // they look where they go, turned a little toward the player, so the face can be seen
      const go=Math.PI/2-e.a,want=go+clamp(wrap(camYaw-go),-1.5,1.5)*.42;e.yaw=e.yaw===undefined?want:e.yaw+wrap(want-e.yaw)*(1-Math.exp(-dt*9));
      const s=BIG[e.k]*ease(e.age*3.5+.1);e.hop=(e.hop??e.ph)+dt*(v<.02?0:3+v*4.6);
      if(e.k==='jet'){const y=.72+Math.sin(t*4+e.ph)*.07;swarm.jet.put(x,y,z,Math.sin(t*3+e.ph)*.08,e.yaw,Math.sin(t*2.6+e.ph)*.16+(e.stun>0?Math.sin(t*30)*.1:0),s,s,s,c);under.put(x,.04,z,0,0,0,.34)}
      else{const h=Math.abs(Math.sin(e.hop)),still=v<.02,land=1-h,sq=still?1:1-.14*land**4,y=.035+(still?0:h*(e.k==='book'?.1:.15));
        swarm[e.k].put(x,y,z,e.k==='quiz'?-.12+Math.sin(t*7+e.ph)*.08:-.08,e.yaw,still?Math.sin(t*34)*.03:Math.sin(e.hop)*.09,s/Math.sqrt(sq),s*sq,s/Math.sqrt(sq),c);under.put(x,.04,z,0,0,0,F.r*1.25)}
      if(F.heal&&Math.random()<dt*7)puff(x+J(.2),.8,z+J(.2),'#ffffff',.35,.8,.25,.4)}
    if(e.stun>0)for(let i=0;i<3;i++){const a=t*4+i*2.09;stars.put(x+Math.cos(a)*F.r*1.1,TOP[e.k]+.1,z+Math.sin(a)*F.r*1.1,0,camYaw,t*3,.6)}
    if(e.burnT>0&&Math.random()<dt*9)puff(x+J(.3),.6,z+J(.3),'#ff5ab4',.25,.4,.4,.8);
    if(!F.boss&&e.hp<e.max){const w=.36+F.r*.7,k=clamp(e.hp/e.max),y=TOP[e.k]+.14;barBack.putQ(x,y,z,cq,w+.05,.13,1);P3.set(-w/2,0,.01).applyQuaternion(cq);const bx=x+P3.x,by=y+P3.y,bz=z+P3.z;barFill.putQ(bx,by,bz,cq,Math.max(.001,w*k),.08,1,HP[k>.6?0:k>.3?1:2])}}
  for(const k in swarm)swarm[k].done();pages.done();drawFallen(dt);barBack.done();barFill.done();
  for(const q of G.tools){drawTool(q,dt,t);if(q.k==='glue'){const S=G.stat(q),g=ease(q.age*3);puddles.put(X(q.x),.038,Z(q.y),0,q.id,0,S.range*g,1,S.range*g,q.sp==='b'?GLIT:q.sp==='a'?HP[1]:WHITE);if(q.sp==='b'&&Math.random()<dt*8){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*S.range;puff(X(q.x)+Math.cos(a)*d,.1,Z(q.y)+Math.sin(a)*d,RAIN[Math.floor(Math.random()*7)],.16,.6,.2,1)}}if(q.ink>0&&!q.nap)blots.put(X(q.x),.1,Z(q.y),0,q.id,0,.62*ease(q.ink*3),1,.62*ease(q.ink*3),INKED)}
  // building: every free cell is lit, and the tool floats over the chosen one
  if(pickd&&live()){const T=TOOLS[pickd];for(let x=0;x<GW;x++)for(let y=0;y<GH;y++)if(G.free(x,y)){const g=step===2&&good.some(q=>q[1]===x&&q[2]===y),p=g?1+Math.sin(t*6)*.07:.94;(g?bright:spots).put(X(x),g?.03:.015,Z(y),0,0,0,p,1,p)}
    if(hover&&hover.x>=0&&hover.y>=0&&hover.x<GW&&hover.y<GH){const ok=G.free(hover.x,hover.y),r=T.lv[0].range||.5;drawTool({k:pickd,L:1,sp:null,x:hover.x,y:hover.y,shot:9,a:0,ink:0,id:0},dt,t,ok?GHOST:NOPE);reach.put(X(hover.x),.05,Z(hover.y),0,0,0,r,1,r,ok?GHOST:NOPE)}}
  else if(cur&&live())bright.put(X(cur.x),.04,Z(cur.y),0,0,0,1.05,1,1.05);
  if(sel&&G.tools.includes(sel)){const r=Math.min(9,G.stat(sel).see||G.stat(sel).range);if(r)reach.put(X(sel.x),.05,Z(sel.y),0,0,0,r,1,r,WHITE);bright.put(X(sel.x),.05,Z(sel.y),0,0,0,1.18,1,1.18)}
  for(const k in kits){const q=kits[k];q.base.done();q.head&&q.head.done();q.arm&&q.arm.done()}glass.done();zeds.done();puddles.done();blots.done();spots.done();bright.done();reach.done();
  for(const s of G.shots){const x=X(s.x),z=Z(s.y);if(s.k==='pencil')pencils[G.shots.length&&s.multi?0:s.c||3].put(x,s.h,z,0,Math.PI/2-(s.a||0),0,1);else if(s.k==='giant')giant.put(x,s.h,z,0,Math.PI/2-Math.atan2(s.vy,s.vx),t*9,1);else if(s.k==='staple')staples.put(x,s.h,z,0,Math.PI/2-(s.a||0),0,1.1);else if(s.k==='plane'){const g=s.hops>1||s.been.size,k=1-ease(s.t/.3),w=Math.sin(clamp(s.t/.7)*Math.PI)*s.i*.55,yw=Math.PI/2-(s.a||0);s.from??=[me.hand.x-x,me.hand.y+.1-s.h,me.hand.z-z];(g?gliders:planes).put(x+s.from[0]*k-Math.sin(s.a||0)*w,s.h+s.from[1]*k+(g?Math.sin(s.t*7)*.12+.1:0),z+s.from[2]*k+Math.cos(s.a||0)*w,.06,yw,Math.sin(t*(g?9:16)+s.i)*(g?.5:.2),mix(.6,g?1.25:.95,1-k));if(g&&Math.random()<dt*40)puff(x,s.h,z,'#ffe27a',.2,.35,.1,.8)}else{const q=s.big?1.9:1;lumps.put(x,s.h,z,s.t*9,s.id,s.t*6,q)}}
  for(const p of pencils)p.done();giant.done();staples.done();planes.done();gliders.done();lumps.done();stars.done();under.done();pool.done();
  for(let i=rays.length;i--;){const b=rays[i];b.l-=dt;if(b.l<=0){rays.splice(i,1);continue}const k=b.l/.26,q=k>.75?1:k/.75;beams.put(b.x+Math.cos(b.a)*.5,.5,b.z+Math.sin(b.a)*.5,0,Math.PI/2-b.a,0,b.w*q,1,b.L-.4,b.c)}beams.done();
  for(let i=glows.length;i--;){const g=glows[i];g.l-=dt;if(g.l<=0){glows.splice(i,1);continue}const k=1-g.l/g.t,r=g.r*(.35+.65*ease(k*1.6));col.copy(g.c);flashes.put(g.x,.07,g.z,0,0,0,r*(1-k*k*.0),1,r,col);}flashes.m.material.opacity=glows.length?.65*Math.min(1,Math.max(...glows.map(g=>g.l/g.t))*1.6):0;flashes.done();
  // the desk fan blows from the backpack to the tray
  if(wind>0)for(let i=0;i<4;i++)puff(X(GW)-Math.random()*GW,.3+Math.random()*1.2,J(GH),'#eef8ff',.5,.5,.2,.4,-9);
  for(let i=scraps.length;i--;){const s=scraps[i];s.l-=dt;if(s.l<=0){scraps.splice(i,1);continue}s.vx*=1-dt*1.6;s.vz*=1-dt*1.6;if(wind>0)s.vx-=dt*20;s.vy-=9*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<.05){s.y=.05;s.vx=s.vz=s.vy=s.w=0}s.r+=s.w*dt;const f=Math.min(1,s.l*4)*s.s;scrapM.put(s.x,s.y,s.z,s.y<.06?-Math.PI/2:s.r,s.r*1.3,s.r*.7,f,f*1.3,f,s.c)}scrapM.done();
  let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.8)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  const sh=CALM?0:shake*shake*.8;camera.position.copy(eye);if(sh)camera.position.add(P3.set(J(sh),J(sh),J(sh)));R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);lens();puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(camera.fov*Math.PI/360)}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false;
function advance(dt){if(!paused)clock+=dt;if(!title&&!paused){left=Math.min(left+dt*speed,.2);while(left>=1/60){G.step();left-=1/60}for(const e of G.events.splice(0))happened(e);lesson(dt);music()}
  draw(paused?0:dt,clock);if(!title)hud(dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.08,ms/1000));pace(ms)}
function clean(){for(const[id,a]of actors)away(id,a);scraps.length=puffs.length=glows.length=rays.length=0;for(const p of pops)p.e.remove();pops=[]}
// the start screen: a desk in the middle of a wave
function pose(){let s=5;const g=newGame(()=>((s=(s*16807)%2147483647)/2147483647));g.coins=9999;for(const[k,x,y,l,sp]of[['pencil',4,3,2],['eraser',2,3,1],['marker',8,5,2,'a'],['stapler',5,5,1],['bell',10,3,1],['jar',12,3,1],['chalk',6,4,1],['glue',9,3,1],['pencil',12,5,2,'a']]){const t=g.build(k,x,y);if(l>1)g.upgrade(t);if(sp)g.upgrade(t,sp);t.age=9;t.a=2.4}g.phase='wave';for(const[k,d]of[['ball',22],['quiz',19.6],['binder',17],['note',15],['ball',13.4],['coffee',11],['jet',8.6],['book',5.6],['pad',3],['ball',1.2]])g.spawn(k,1,d,{age:9});g.events=[];g.coins=0;return g}
function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');clean();G=newGame();furnish(G);sel=pickd=hover=cur=drag=null;speed=1;gulp=wind=red=shake=0;beat=0;try{best=HOST?HOST.best||0:+localStorage.deskBest||0}catch(e){best=0}
  for(const k in shown)delete shown[k];paused=false;$('paused').hidden=true;$('banner').classList.remove('on');let known=best>0;try{known=known||!!localStorage.deskTaught}catch(e){}step=known?0:1;stepT=0;document.body.dataset.step=step;good=goodSpots();lens();focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);const load=v=>$('loadbar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});paper.image=prints();paper.needsUpdate=true;photos();early(R,scene,camera);document.querySelectorAll('#bar button').forEach(b=>b.querySelector('img').src=PICS[b.dataset.k]);quality(0);load(.3);
    await student(HOST&&HOST.look);load(.85);G=pose();furnish(G);resize();
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    await programs(R,scene,camera);draw(.016,0);scene.traverse(o=>{if(o.isInstancedMesh&&!o.visible){o.count=1;o.visible=true;o.setMatrixAt(0,M4.makeScale(0,0,0))}});await programs(R,scene,camera);R.render(scene,camera);load(1);draw(.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/desk: stop the clock and step it by hand
if(QS.has('test'))window.DESK={THREE,get G(){return G},begin,advance,quality,R,scene,camera,onScreen,X,Z,lens,draw,furnish,actors,get me(){return me},hold:v=>{hold=v},get tier(){return tier},get step(){return step},get sel(){return sel},set sel(v){sel=v},get pick(){return pickd},get speed(){return speed},set title(v){title=v}};
