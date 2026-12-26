/* The look, the sound and the controls of Supply Drop. What falls, stacks, merges and scores is decided in supply-rules.js; this draws it.
   The game lies in the plane z=0, seen from the front through the clear side of a backpack. The student rides a paper airplane above it and lets things go. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612261005';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612261005';
import * as K from './rumble-pose.js?v=202612261005';
import {newGame,ITEMS,WIDE,LINE,DROP,TOP,GUM,GUMR,FULL,HOLD,wait} from './supply-rules.js?v=202612261005';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n,any=a=>a[Math.floor(Math.random()*a.length)];
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#8ccfe0');
const camera=new THREE.PerspectiveCamera(26,1.6,.5,60);
const hemi=new THREE.HemisphereLight('#ffffff','#b9a7a0',1.9),sun=new THREE.DirectionalLight('#fff3dc',2.3);sun.position.set(-2.6,7.5,6.5);sun.target.position.set(0,1.9,0);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3,right:3,top:3.4,bottom:-3,near:2,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(hemi,sun,sun.target);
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
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});
const mesh=(g,m=solid,into=scene,cast=true,get=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=get;into.add(o);return o};

/* ---------- the supplies ----------
   Each is a real shape of radius 1 facing the player, with a picture painted straight onto its front (x and y are the place on the picture). */
const front=g=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*.49+.5;uv[i*2+1]=p.getY(i)*.49+.5}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g};
// a disc turned on a lathe: l is its outline from the middle out, [radius, how far forward]
const disc=l=>new THREE.LatheGeometry(l.map(([r,z])=>new THREE.Vector2(r,z)).reverse(),56).rotateX(Math.PI/2);
const orb=new THREE.SphereGeometry(1,40,28);
// paint in a space where the middle is 0,0 and the edge is 1
const paint=(px,bg,f)=>canvas(px,px,(x,w)=>{x.fillStyle=bg;x.fillRect(0,0,w,w);x.translate(w/2,w/2);x.scale(w*.49,-w*.49);x.lineCap=x.lineJoin='round';f(x)});
const dot=(x,c,a,b,r,s=r,t=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,t,0,TAU);x.fill()},path=(x,c,w,l,close)=>{x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(close)x.closePath();if(w){x.strokeStyle=c;x.lineWidth=w;x.stroke()}else{x.fillStyle=c;x.fill()}};
const arc=(x,c,w,a,b,r,s=0,e=TAU)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(a,b,r,s,e);x.stroke()};
const star=(r,q=.45,n=5)=>[...Array(n*2)].map((_,i)=>{const a=Math.PI/2+i*Math.PI/n,d=i%2?r*q:r;return[Math.cos(a)*d,Math.sin(a)*d]});
const words=(x,s,a,b,h,c)=>{x.save();x.translate(a,b);x.scale(.01,-.01);x.fillStyle=c;x.font=h*100+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,h*4);x.restore()};
const LAND=[[[-.72,.5],[-.5,.72],[-.18,.78],[-.1,.6],[-.26,.5],[-.22,.36],[-.4,.24],[-.42,.08],[-.3,.02],[-.44,.02],[-.58,.2],[-.68,.3]],[[-.3,0],[-.06,-.04],[.08,-.22],[-.04,-.42],[-.14,-.7],[-.24,-.78],[-.26,-.5],[-.38,-.24]],[[.34,.7],[.6,.62],[.84,.4],[.8,.28],[.6,.34],[.5,.24],[.36,.36],[.28,.52]],[[.36,.2],[.62,.2],[.74,.02],[.66,-.2],[.54,-.46],[.44,-.5],[.4,-.2],[.26,-.02],[.26,.14]],[[-.1,.94],[.12,.96],[.1,.8],[-.04,.8]]];
const LOOKS=[
 // push pin, seen from above
 {px:128,c:'#ffb400',g:()=>disc([[0,.62],[.42,.62],[.5,.55],[.52,.2],[.9,.08],[1,-.05],[.96,-.2],[0,-.2]]),d:x=>{dot(x,'#ffd042',0,0,.98);dot(x,'#e39300',0,.0,.62);dot(x,'#ffc61f',0,0,.5);dot(x,'#fff0b0',-.15,.18,.16,.1,.7)}},
 {px:160,c:'#1f6fe0',g:()=>orb,rough:.12,d:x=>{for(let i=0;i<3;i++){const a=i/3*TAU;x.save();x.rotate(a);x.fillStyle=['#8fd4ff','#ffffff','#38a3ff'][i];x.beginPath();x.moveTo(0,0);x.bezierCurveTo(.5,.1,.5,.7,-.1,.78);x.bezierCurveTo(.2,.5,.1,.25,0,0);x.fill();x.restore()}}},
 {px:192,c:'#ff7fa6',g:()=>disc([[0,.36],[.82,.36],[.94,.3],[1,.18],[1,-.18],[.94,-.3],[0,-.36]]),d:x=>{x.save();x.beginPath();x.arc(0,0,1.02,0,TAU);x.clip();x.fillStyle='#ffffff';x.fillRect(-1.1,-.42,2.2,.84);x.fillStyle='#3d62d8';x.fillRect(-1.1,-.42,2.2,.12);x.fillRect(-1.1,.3,2.2,.12);x.restore();words(x,'ERASER',0,0,.44,'#3d62d8')}},
 {px:192,c:'#37c9a4',g:()=>disc([[.44,.3],[.52,.34],[.64,.34],[.66,.28],[.95,.28],[1,.22],[1,-.22],[.95,-.28],[.5,-.28],[.44,-.24],[.44,.3]]),d:x=>{dot(x,'#37c9a4',0,0,1.02);for(const r of[.74,.82,.9])arc(x,'#22a585',.018,0,0,r);dot(x,'#fff6e0',0,0,.65);for(let i=0;i<8;i++){const a=i/8*TAU;dot(x,'#e8c98f',Math.cos(a)*.55,Math.sin(a)*.55,.035)}path(x,'#aef2de',.05,[[.6,.62],[.78,.44]])}},
 {px:256,c:'#df2f2b',g:()=>mergeGeometries([front(new THREE.SphereGeometry(.95,40,28).translate(0,-.05,0)),front(rod(.05,.07,.36,10).rotateZ(-.18).translate(.03,.84,.12)),front(new THREE.SphereGeometry(1,16,10).scale(.24,.11,.05).rotateZ(.35).translate(.29,.83,.2))]),d:x=>{const g=x.createRadialGradient(-.2,.1,.1,0,0,1);g.addColorStop(0,'#f2473a');g.addColorStop(1,'#b81a22');x.fillStyle=g;x.fillRect(-1.1,-1.1,2.2,2.2);dot(x,'#8f141a',.02,.68,.26,.09);x.globalAlpha=.5;for(let i=0;i<26;i++)dot(x,'#ffc27a',Math.sin(i*2.4)*.8*Math.sqrt(i/26),Math.cos(i*2.4)*.8*Math.sqrt(i/26)-.1,.018);x.globalAlpha=1;dot(x,'#ffb3a0',-.42,.32,.15,.24,.6);path(x,'#6a4326',.17,[[.02,.72],[.06,1]]);path(x,'#4fb53c',0,[[.05,.74],[.2,.98],[.56,.99],[.5,.76],[.24,.66]],true)}},
 {px:320,c:'#7a3fd0',g:()=>new THREE.IcosahedronGeometry(1,12),d:x=>{const C=['#ff4d5e','#ffb400','#23b26d','#2f8bff','#ff7fc0','#ffffff'];for(let i=0;i<34;i++){const a=i*2.399,o=((i*7)%17/17-.5)*1.5,b=.35*(i%3-1);x.save();x.rotate(a);x.beginPath();x.moveTo(-1.1,o);x.quadraticCurveTo(0,o+b+Math.sign(o)*.18,1.1,o);x.strokeStyle='rgba(20,10,40,.45)';x.lineWidth=.13;x.stroke();x.strokeStyle=C[i%6];x.lineWidth=.095;x.stroke();x.restore()}}},
 {px:320,c:'#8d4be0',g:()=>disc([[0,.22],[.7,.22],[.72,.34],[.8,.42],[.94,.42],[1,.34],[1,-.4],[.94,-.46],[0,-.46]]),d:x=>{dot(x,'#eef0f6',0,0,1.02);arc(x,'#c3c8da',.03,0,0,.97);dot(x,'#8d4be0',0,0,.75);x.save();x.beginPath();x.arc(0,0,.75,0,TAU);x.clip();for(const[r,w,c]of[[.6,.1,'#a66cf2'],[.4,.09,'#a66cf2'],[.2,.09,'#a66cf2']])arc(x,c,w,.03,.02,r,.5,5);x.restore();dot(x,'#d3b5ff',-.32,.36,.17,.09,.7);dot(x,'#8d4be0',.66,-.62,.13);dot(x,'#8d4be0',.82,-.42,.07)}},
 {px:384,c:'#ffd23f',g:()=>disc([[0,.24],[.78,.24],[.8,.4],[.88,.44],[.98,.38],[1,.28],[1,-.36],[.92,-.44],[0,-.44]]),d:x=>{dot(x,'#ffc21a',0,0,1.02);dot(x,'#fffdf4',0,0,.79);arc(x,'#e09a00',.03,0,0,.8);for(let i=0;i<60;i++){const a=i/60*TAU,b=i%5?.72:.69;path(x,'#33406e',i%5?.012:.03,[[Math.cos(a)*b,Math.sin(a)*b],[Math.cos(a)*.75,Math.sin(a)*.75]])}for(let i=1;i<=12;i++){const a=Math.PI/2-i/12*TAU;words(x,''+i,Math.cos(a)*.55,Math.sin(a)*.55,.19,'#33406e')}path(x,'#33406e',.075,[[0,0],[-.27,.2]]);path(x,'#33406e',.055,[[0,0],[.33,.36]]);path(x,'#e5243b',.025,[[0,.1],[0,-.45]]);dot(x,'#e5243b',0,0,.065)}},
 {px:384,c:'#f07a22',g:()=>orb,rough:.75,d:x=>{const g=x.createRadialGradient(-.25,.3,.1,0,0,1.05);g.addColorStop(0,'#ff9640');g.addColorStop(1,'#d95f10');x.fillStyle=g;x.fillRect(-1.1,-1.1,2.2,2.2);x.fillStyle='rgba(120,45,0,.18)';for(let i=0;i<900;i++){const a=i*2.399,r=Math.sqrt(i/900);x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,.011,0,TAU);x.fill()}const c='#3a1c10';path(x,c,.05,[[-1.1,0],[1.1,0]]);path(x,c,.05,[[0,-1.1],[0,1.1]]);arc(x,c,.05,-1.25,0,.86);arc(x,c,.05,1.25,0,.86)}},
 {px:512,c:'#2f9be8',g:()=>orb,rough:.35,d:x=>{const g=x.createRadialGradient(-.25,.3,.1,0,0,1.05);g.addColorStop(0,'#52b8f7');g.addColorStop(1,'#1b6fc4');x.fillStyle=g;x.fillRect(-1.1,-1.1,2.2,2.2);x.globalAlpha=.4;for(const y of[-.6,-.3,0,.3,.6])path(x,'#d5efff',.012,[[-1,y],[1,y]]);for(const r of[.25,.6,.9]){x.strokeStyle='#d5efff';x.lineWidth=.012;x.beginPath();x.ellipse(0,0,r,1,0,0,TAU);x.stroke()}x.globalAlpha=1;for(const l of LAND){x.beginPath();l.forEach(([a,b],i)=>{const[c,d]=l[(i+1)%l.length],m=[(a+c)/2,(b+d)/2];i?x.quadraticCurveTo(a,b,...m):x.moveTo(...m)});const[a,b]=l[0],[c,d]=l[1];x.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);x.fillStyle='#4dbb4a';x.fill();x.strokeStyle='#2c8a3a';x.lineWidth=.02;x.stroke()}}},
 {px:512,c:'#ffc62e',g:()=>mergeGeometries([front(disc([[0,.16],[.72,.16],[.75,.3],[.84,.34],[.97,.28],[1,.18],[1,-.2],[.95,-.3],[0,-.3]])),front(new THREE.ExtrudeGeometry(new THREE.Shape(star(.56).map(([a,b])=>new THREE.Vector2(a,b))),{depth:.12,bevelThickness:.05,bevelSize:.05,bevelSegments:3}).translate(0,.0,.14))]),rough:.25,metal:.35,d:x=>{dot(x,'#f0a800',0,0,1.02);for(let i=0;i<24;i++){const a=i/24*TAU;dot(x,'#d6303f',Math.cos(a)*.86,Math.sin(a)*.86,.05)}dot(x,'#e89c00',0,0,.74);path(x,'#ffd94f',0,star(.66),true);arc(x,'#fff2a8',.025,0,0,.72)}}];
LOOKS.forEach(l=>{const t=texture(paint(l.px,l.c,l.d));l.geo=front(l.g().clone());l.m=new THREE.MeshStandardMaterial({map:t,roughness:l.rough??.45,metalness:l.metal||0})});
// a chewed wad of gum: lumpy, and stringy once it has been torn
const gumG=(()=>{const g=new THREE.IcosahedronGeometry(1,6),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.93+.1*Math.sin(v.x*5+1)*Math.sin(v.y*6)*Math.cos(v.z*4));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return front(g)})();
const gumD=torn=>x=>{x.fillStyle='rgba(130,20,90,.28)';for(const[a,b,r,s,t]of[[-.3,.35,.4,.13,.5],[.35,.1,.42,.12,-.6],[-.1,-.45,.44,.12,.15]]){x.beginPath();x.ellipse(a,b,r,s,t,0,TAU);x.fill()}dot(x,'#ffc4ec',-.4,.55,.14,.08,.6);if(torn){path(x,'#6d1450',.09,[[-.75,.3],[-.35,.1],[-.15,.32],[.1,-.05],[.4,.12],[.8,-.25]]);path(x,'#6d1450',.07,[[.1,-.05],[0,-.4],[.18,-.75]])}};
const gumM=[false,true].map(t=>new THREE.MeshStandardMaterial({map:texture(paint(192,'#e85fc0',gumD(t))),roughness:.3}));

/* ---------- the backpack, its lining and its clear front ---------- */
const T=.17,BACK=-.82,FRONT=.76,pack=new THREE.Group();scene.add(pack);
const U=(w,h,r,s,rev)=>{const l=[[-w,h],[-w,-0+r]];for(let i=1;i<=10;i++){const a=Math.PI+i/10*Math.PI/2;l.push([-w+r+Math.cos(a)*r,r+Math.sin(a)*r])}for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI/2;l.push([w-r+Math.cos(a)*r,r+Math.sin(a)*r])}l.push([w,h]);return l.map(([x,y])=>new THREE.Vector2(x,y+s))};
{const hw=WIDE/2,out=U(hw+T,LINE+T,.34+T,-T),inn=U(hw,LINE,.34,0),shell=new THREE.Shape([...out,...inn.slice().reverse()]);
 const body=new THREE.ExtrudeGeometry(shell,{depth:FRONT-BACK,bevelThickness:.05,bevelSize:.05,bevelOffset:-.05,bevelSegments:3}).translate(0,0,BACK),full=(d,z,l=out)=>new THREE.ExtrudeGeometry(new THREE.Shape(l),{depth:d,bevelEnabled:false}).translate(0,0,z);
 const P=[part(body,'#f0533f'),part(full(.1,BACK-.1),'#d8402f')];
 // the seam that runs around the front
 const rim=new THREE.CatmullRomCurve3(U(hw+T*.5,LINE-.02,.34+T*.5,-T*.5).map(p=>V(p.x,p.y,FRONT+.05)));P.push(part(new THREE.TubeGeometry(rim,80,.035,8),'#ffffff'));
 // the open top flap leans back behind the airplane, with the carrying loop on it
 P.push(part(slab(WIDE+T*1.5,.62,.16,.28,.05),'#f0533f',[0,LINE+.36,BACK-.2],[-.35,0,0]),part(slab(WIDE-.3,.36,.05,.16,.02),'#d8402f',[0,LINE+.38,BACK-.1],[-.35,0,0]),part(new THREE.TorusGeometry(.2,.04,10,24,Math.PI),'#1b2242',[0,LINE+.62,BACK-.3],[-.35,0,0]));
 // side pockets: a water bottle on one side, pencils and a ruler on the other
 for(const s of[-1,1]){const x=s*(hw+T+.16);P.push(part(slab(.42,.95,.8,.14,.05),'#d8402f',[x,.38,-.05]),part(slab(.46,.09,.84,.04,.02),'#ffffff',[x,.84,-.05]))}
 const bx=-hw-T-.18;P.push(part(rod(.15,.15,.95,24),'#3bb7e8',[bx,.95,0]),part(rod(.152,.152,.16,24),'#ffffff',[bx,1.15,0]),part(rod(.09,.14,.14,20),'#1b2242',[bx,1.49,0]),part(rod(.06,.06,.1,16),'#ffffff',[bx,1.6,0]));
 const px=hw+T+.16;for(const[a,h,c,t]of[[-.1,1.5,'#ffc62e',.06],[.03,1.32,'#37c9a4',-.04],[.13,1.42,'#8d4be0',-.13]])P.push(part(rod(.04,.04,h-.5,6),c,[px+a,(h+.5)/2,.08],[0,0,t]),part(new THREE.ConeGeometry(.04,.12,6),'#f2cf9b',[px+a-Math.sin(t)*(h/2-.18),h+.055,.08],[0,0,t]),part(new THREE.ConeGeometry(.015,.045,6),'#1b2242',[px+a-Math.sin(t)*(h/2-.14),h+.095,.08],[0,0,t]));
 mesh(join(P),solid,pack);
 const lining=texture(canvas(512,512,(x,w)=>{const g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,'#3b4a86');g.addColorStop(1,'#222c5a');x.fillStyle=g;x.fillRect(0,0,w,w);x.strokeStyle='rgba(255,255,255,.055)';x.lineWidth=3;for(let i=-8;i<17;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+512,512);x.moveTo(i*64+512,0);x.lineTo(i*64,512);x.stroke()}}));
 const l=mesh(new THREE.PlaneGeometry(WIDE,LINE+.02).translate(0,LINE/2,BACK+.012),new THREE.MeshStandardMaterial({map:lining,roughness:.95}),pack,false);l.receiveShadow=true;
 const inside=new THREE.ExtrudeGeometry(new THREE.Shape([...U(hw+.004,LINE,.34,-.004),...inn.map(p=>new THREE.Vector2(p.x*.994,p.y+.008)).reverse()]),{depth:FRONT-BACK-.02,bevelEnabled:false}).translate(0,0,BACK);mesh(part(inside,'#2c386c'),solid,pack,false);
 const shine=texture(canvas(256,256,(x,w)=>{x.clearRect(0,0,w,w);x.fillStyle='rgba(255,255,255,.55)';path(x,'rgba(255,255,255,.75)',0,[[20,256],[120,0],[165,0],[65,256]],true);path(x,'rgba(255,255,255,.5)',0,[[80,256],[180,0],[192,0],[92,256]],true)})),v=mesh(new THREE.PlaneGeometry(WIDE,LINE).translate(0,LINE/2,FRONT+.02),new THREE.MeshBasicMaterial({map:shine,transparent:true,opacity:.075,depthWrite:false}),pack,false,false);v.renderOrder=4}
// the zipper: yellow teeth along the opening. It turns red when something sticks out
const zipM=new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.35,emissive:'#ff1030',emissiveIntensity:0});
{const P=[],n=34;for(let i=0;i<n;i++)P.push(slab(WIDE/n*.55,.06,.05,.012,.008).translate((i+.5)/n*WIDE-WIDE/2,LINE+(i%2?.017:-.017),FRONT));for(const s of[-1,1])P.push(slab(.09,.15,.09,.03,.02).translate(s*(WIDE/2+T/2),LINE+.03,FRONT+.03));mesh(mergeGeometries(P.map(g=>g.index?g.toNonIndexed():g)),zipM,pack,false)}

/* ---------- the desk and the hallway behind it ---------- */
{const wall=texture(canvas(2048,1024,(x,w,h)=>{x.fillStyle='#bfe7ef';x.fillRect(0,0,w,h);const C=['#58b7cb','#4fadc3'];for(let i=0;i<16;i++){const X=i*128;x.fillStyle=C[i%2];x.fillRect(X+3,150,122,874);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X+3,150,7,874);x.fillStyle='rgba(15,60,80,.16)';x.fillRect(X+117,150,8,874);for(let k=0;k<5;k++){x.fillStyle='rgba(15,60,80,.3)';x.fillRect(X+34,196+k*17,60,6)}x.fillStyle='#e8f6f9';x.fillRect(X+100,520,9,54);x.fillStyle='#ffffff';x.fillRect(X+42,312,44,26);x.fillStyle='#2b6f84';x.font='20px '+FONT;x.textAlign='center';x.fillText(''+(101+i),X+64,333)}x.fillStyle='#fff3d6';x.fillRect(0,122,w,26);
   for(let i=0;i<26;i++){x.fillStyle=['#ff5a4d','#ffc62e','#ffffff','#8d4be0'][i%4];const X=i*80;x.beginPath();x.moveTo(X,20+Math.sin(i*.6)*14);x.lineTo(X+56,20+Math.sin(i*.6+.4)*14);x.lineTo(X+28,86+Math.sin(i*.6)*14);x.fill()}}));
 const w=mesh(new THREE.PlaneGeometry(18,9).translate(0,2.6,-5),new THREE.MeshBasicMaterial({map:wall,toneMapped:false}),scene,false,false);
 const wood=texture(canvas(1024,256,(x,w,h)=>{x.fillStyle='#d9a066';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=i%2?'rgba(120,70,25,.13)':'rgba(255,230,180,.16)';x.lineWidth=rr(1,4);const y=rnd()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rr(-12,12),w*.6,y+rr(-12,12),w,y);x.stroke()}}));
 mesh(new THREE.BoxGeometry(13,.3,4.2).translate(0,-T-.15-.05,-.4),new THREE.MeshStandardMaterial({map:wood,roughness:.55}),scene,false);
 const P=[],y=-T-.05;let h=y;for(const[c,w,t,a]of[['#8d4be0',1.35,.24,.05],['#23b26d',1.2,.2,-.09],['#ffc62e',1.28,.26,.03]]){P.push(part(flatSlab(w,t,.95,.04,.02),c,[-3.05,h+t/2,-.5],[0,a,0]),part(cube,'#fffaf0',[-3.05,h+t/2,-.46],[0,a,0],[w*.97,t*.68,.93]));h+=t}
 P.push(part(ball,'#df2f2b',[-3.05,h+.2,-.4],[0,0,0],[.23,.21,.23]),part(rod(.013,.018,.12,8),'#6a4326',[-3.05,h+.44,-.4],[0,0,.2]),part(ball,'#4fb53c',[-2.96,h+.45,-.4],[0,0,.4],[.09,.02,.05]));
 P.push(part(rod(.26,.23,.62,28),'#2f8bff',[3.0,y+.31,-.5]),part(rod(.265,.265,.07,28),'#ffffff',[3.0,y+.6,-.5]));for(const[a,b,c,q]of[[-.1,.12,'#ff5a4d',1.05],[.08,-.1,'#ffc62e',1.16],[.02,.02,'#23b26d',.98]])P.push(part(rod(.035,.035,q,6),c,[3+a,y+.3+q/2,-.5+b],[0,0,-a*1.4]));
 mesh(join(P),solid)}

/* ---------- the student on a paper airplane ---------- */
const SIZE=.86,WING=3.72,rider=new THREE.Group(),paper=new THREE.Group();rider.add(paper);scene.add(rider);
{const tri=(...p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();return g},nose=[.72,-.02,0],P=[];
 for(const s of[-1,1]){const a=[-.5,0,s*.03],b=[-.56,0,s*.46],k=[-.5,-.2,0];P.push(part(tri(nose,a,b),'#ffffff'),part(tri(nose,k,a),s>0?'#f4f7ff':'#e2e9f8'),part(tri([.5,-.055,s*.012],[-.5,-.06,s*.036],[-.5,-.09,s*.032]),'#7fa4e8'),part(tri([.5,.004,s*.02],[-.52,.004,s*.2],[-.52,.004,s*.23]),'#7fa4e8'),part(tri([.3,.004,s*.1],[-.54,.004,s*.36],[-.54,.004,s*.385]),'#7fa4e8'))}
 mesh(join(P),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide,emissive:'#8fa3cc',emissiveIntensity:.35}),paper)}
const cord=mesh(rod(.012,.012,1,8).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#1b2242'}),scene,false),held=mesh(LOOKS[0].geo,LOOKS[0].m,scene,true);
let me=null;async function person(look){const st=await makeStudent();await st.set(look,breath);st.root.scale.setScalar(SIZE);rider.add(st.root);return{st,P:K.newPose(),A:K.newPose()}}
const FEET={legL:{at:[.15,.068,.03],knee:[.45,0,1],out:28},legR:{at:[-.15,.068,-.03],knee:[-.45,0,1],out:28}};
const surf=(P,t,l)=>{const s=Math.sin(t*2.1);return K.build(P,{hip:[l*.02,-.045+s*.006,0],hips:[6,0,l*5],chest:[10+s,0,-l*9],head:[17,l*12,-l*4],armL:{u:[.8,-.42+l*.35,.25],f:[.75,.1+l*.3,.35]},armR:{u:[-.8,-.42-l*.35,.25],f:[-.75,.1-l*.3,.35]},...FEET})};
const letgo=P=>K.build(P,{hip:[0,-.1,0],hips:[14,0,0],chest:[26,0,0],head:[30,0,0],armL:{u:[.5,-.85,.3],f:[.25,-.75,.6]},armR:{u:[-.5,-.85,.3],f:[-.25,-.75,.6]},...FEET});
const joy=(P,t)=>K.build(P,{hip:[0,-.03+Math.abs(Math.sin(t*8))*.02,0],hips:[0,0,0],chest:[-6,0,0],head:[-4,0,0],armL:{u:[.55,.8,.15],f:[.2+Math.sin(t*12)*.12,.95,.1]},armR:{u:[-.55,.8,.15],f:[-.2+Math.sin(t*12)*.12,.95,.1]},...FEET});
const oops=(P,t)=>K.build(P,{hip:[0,-.07,0],hips:[8,0,0],chest:[20,0,0],head:[26,Math.sin(t*5)*12,0],armL:{u:[.62,.1,.5],f:[-.62,.75,-.12]},armR:{u:[-.62,.1,.5],f:[.62,.75,-.12]},...FEET});

/* ---------- where it will land, and the ring that says when the hand lets go ---------- */
const aimM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false}),aimDots=new THREE.InstancedMesh(new THREE.CircleGeometry(.022,10),aimM,40);aimDots.frustumCulled=false;aimDots.renderOrder=3;scene.add(aimDots);
const RN=64,ringBack=new THREE.Mesh(new THREE.RingGeometry(.9,1,RN),new THREE.MeshBasicMaterial({color:'#1b2242',transparent:true,opacity:.45,depthWrite:false})),ringM=new THREE.MeshBasicMaterial({color:'#ffffff'}),ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,RN,1,Math.PI/2,TAU),ringM);ringBack.renderOrder=3;ring.renderOrder=4;scene.add(ringBack,ring);
const halo=new THREE.Mesh(new THREE.RingGeometry(1,1.16,48),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthTest:false}));halo.renderOrder=6;halo.visible=false;scene.add(halo);

/* ---------- bits that fly: soft flashes and confetti ---------- */
const glowT=texture(canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)})),flashes=Array.from({length:12},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;s.renderOrder=5;scene.add(s);return{s,l:0}});
const flash=(x,y,c,size,l=.35)=>{const f=flashes.reduce((a,b)=>a.l<b.l?a:b);f.l=f.t=l;f.size=size;f.s.position.set(x,y,.5);f.s.material.color.set(c)};
const BITS=160,bitM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.6,.14),new THREE.MeshLambertMaterial(),BITS),bits=[];bitM.frustumCulled=false;bitM.count=0;scene.add(bitM);for(let i=0;i<BITS;i++)bitM.setColorAt(i,col.set('#fff'));
const PAPER=['#ff5a4d','#ffc62e','#37c9a4','#2f8bff','#8d4be0','#ffffff'],bit=(x,y,c,v=1,s=.05)=>{if(bits.length<BITS)bits.push({x,y,z:.35+J(.5),vx:J(v*2.4),vy:(.3+Math.random())*v,vz:Math.random()*.7,c:new THREE.Color(c),s:s*(.6+Math.random()*.7),l:1.1,r:Math.random()*6})};
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),ONE=V(1,1,1),pv=V(),sv=V();
function fly(dt){for(const f of flashes){f.l-=dt;f.s.visible=f.l>0;if(f.l>0){const k=1-f.l/f.t;f.s.scale.setScalar(f.size*(.7+k*.8));f.s.material.opacity=(1-k)*(1-k)*.85}}
  let n=0;for(let i=bits.length;i--;){const b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}b.vy-=5.5*dt;b.vx*=1-dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=dt*8;const s=b.s*Math.min(1,b.l*4);bitM.setMatrixAt(n,M4.compose(pv.set(b.x,b.y,b.z),QT.setFromEuler(EU.set(b.r,b.r*1.3,b.r*.4)),sv.set(s,s,s)));bitM.setColorAt(n++,b.c)}bitM.count=n;bitM.visible=n>0;bitM.instanceMatrix.needsUpdate=true;bitM.instanceColor.needsUpdate=true}

/* ---------- sound ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.supplyMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.4;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const run=(l,d,len,v,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
// each merge plays the next note up, so a long chain climbs a scale
const SCALE=[0,2,4,7,9,12,14,16,19,21,24],note=n=>262*2**(n/12);
// what things sound like when they knock into something: pitch, and how woody or soft
const KNOCK=[[2100,.03],[2600,.05],[420,.05],[620,.06],[300,.07],[230,.09],[520,.12],[1250,.16],[120,.16],[330,.14],[900,.3]];
const SOUND={drop:()=>hiss(900,2200,.12,.07,.9),auto:()=>{tone(700,500,.09,.12,'square');hiss(900,2200,.12,.09,.9)},gum:()=>{tone(180,420,.12,.2);tone(420,140,.16,.16,'sine',.12)},tear:()=>hiss(1500,3600,.14,.16,1.6),gumoff:()=>{tone(300,900,.09,.2);hiss(1200,3000,.1,.14)},
  charge:()=>run([659,880,1175],.07,.25,.13),shake:()=>{for(let i=0;i<8;i++)hiss(i%2?700:1100,500,.09,.2,.9,i*.12)},erase:()=>{for(let i=0;i<3;i++)hiss(2600,1500,.08,.17,1.4,i*.08)},level:()=>run([523,659,784,1047],.05,.2,.12),pick:()=>tone(620,820,.06,.1,'triangle'),no:()=>run([210,175],.09,.11,.13,'square'),
  period:()=>{for(let i=0;i<9;i++)tone(i%2?1320:1480,i%2?1300:1460,.08,.05,'square',i*.055)},first:()=>run([784,988,1175,1568],.08,.3,.12),warn:()=>run([880,880],.13,.09,.12,'square'),tick:()=>tone(1500,1450,.035,.1,'square'),medals:()=>run([523,659,784,1047,1319,1568,2093],.07,.4,.14),over:()=>{hiss(300,2400,.35,.4,.7);tone(160,50,.4,.4);[392,330,262,196].forEach((f,i)=>tone(f,f,.35,.17,'triangle',.4+i*.2))}};
const last={},sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
let knocks=0;function knock(e){if(knocks>3)return;knocks++;const v=clamp((e.v-.5)/5)*.3;if(v<.015)return;if(e.t===GUM)return tone(170,90,.08,v);const[f,l]=KNOCK[e.t];tone(f*(1+J(.08)),f*.8,l,v*.8,f>1000?'triangle':'sine');hiss(f*2,f,.03,v*.5,1)}
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.supplyMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a light plucked tune, written a little ahead of time. It gets quicker with every period and when the backpack is too full
let beatAt=0,beat=0;const CH=[[0,4,7,11],[-3,0,4,9],[5,9,12,16],[-5,2,7,11]],hz=n=>220*2**(n/12);
function music(){if(!AC||muted||paused||G.phase!=='play')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(96+Math.min(8,G.period)*6+(G.danger>.5?24:0))/2;
  while(beatAt<AC.currentTime+.12){const i=beat%16,bar=Math.floor(beat/16)%8,c=CH[[0,1,2,3,0,2,1,3][bar]],d=beatAt-AC.currentTime+(i%2?len*.2:0),r=Math.sin((beat%128)*78.233)*43758.5453,u=r-Math.floor(r);if(i%8===0||i%8===5)tone(hz(c[0]-12),hz(c[0]-12),len*2,.2,'triangle',d,tune);if(i%4===2)for(const n of c.slice(1))tone(hz(n),hz(n),len*.7,.045,'triangle',d,tune);if(i%2===0)hiss(7000,6000,.03,.04,1,d,tune);if(i%8===4)hiss(1500,800,.07,.08,.8,d,tune);
    if(u>.36){const n=c[Math.floor(u*89)%4]+12;tone(hz(n),hz(n),len*1.3,.075,'sine',d,tune);tone(hz(n+12),hz(n+12),len*.5,.02,'triangle',d,tune)}beat++;beatAt+=len}}

/* ---------- pictures of the supplies for the screen, taken from the models ---------- */
const PICS={};function photos(){R.setPixelRatio(1);R.setSize(128,128,false);R.setClearColor(0,0);const s=new THREE.Scene(),o=new THREE.Mesh(),c=new THREE.OrthographicCamera(-1.03,1.03,1.03,-1.03,.1,10),l=new THREE.DirectionalLight('#fff',2.2);l.position.set(-1.5,3,4);c.position.z=5;s.add(o,new THREE.HemisphereLight('#ffffff','#c9b9b0',2.2),l);const shot=(k,g,m)=>{o.geometry=g;o.material=m;R.render(s,c);PICS[k]=R.domElement.toDataURL()};LOOKS.forEach((q,i)=>shot(i,q.geo,q.m));shot('gum',gumG,gumM[0]);
  $('chain').innerHTML=ITEMS.map((q,i)=>`<div data-i="${i}"><img src="${PICS[i]}" alt=""><span>${q.n}</span></div>`).join('');$('gumpic').src=PICS.gum;$('rule').innerHTML=`<img src="${PICS[2]}" alt="Eraser"><b>+</b><img src="${PICS[2]}" alt="eraser"><b>=</b><img src="${PICS[3]}" alt="tape roll">`}

/* ---------- the screen on top ---------- */
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};let best=0,bannerT=0,aimPow=null,pops=[],seen=0;
const onScreen=(x,y,z=0)=>{pv.set(x,y,z).project(camera);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
function say(a,b='',l=1.6){$('banner').innerHTML=`<b>${a}</b><span>${b}</span>`;$('banner').classList.add('on');bannerT=l}
function pop(x,y,pts,chain){for(let i=pops.length;i--;)if(Math.hypot(pops[i].x-x,pops[i].y-y)<.55){pops[i].e.remove();pops.splice(i,1)}const e=document.createElement('div');e.className='pop';e.innerHTML=(chain>1?`<em>x${chain}</em>`:'')+'+'+pts;e.style.fontSize=clamp(17+Math.sqrt(pts)*1.7,18,46)+'px';$('pops').appendChild(e);pops.push({e,x,y,l:.95});if(pops.length>10)pops.shift().e.remove()}
function hud(dt){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('on');
  set('score',G.score,v=>$('score').textContent=v.toLocaleString('en-US'));set('best',Math.max(best,G.score),v=>$('best').textContent='Best '+v.toLocaleString('en-US'));set('per',G.period,v=>$('per').textContent='Period '+v);
  set('next',G.next,v=>{$('nextpic').src=PICS[v];$('nextpic').alt=ITEMS[v].n});set('gum',G.gumIn,v=>{$('gum').hidden=!v;$('gum').classList.toggle('soon',v===1);$('gumtext').textContent=v===1?'Gum after this drop':`Gum in ${v} drops`});
  set('now',G.hand+'/'+(seen=Math.max(seen,G.best,G.hand)),()=>[...$('chain').children].forEach((d,i)=>{d.className=i===G.hand?'now':i>seen?'new':''}));
  set('pips',G.charges,v=>{$('pips').innerHTML=Array.from({length:HOLD},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('');document.querySelectorAll('#pow button').forEach(b=>b.disabled=!v)});set('fill',G.charges>=HOLD?1:Math.round(G.power/G.need*50)/50,v=>$('fill').style.transform=`scaleX(${v})`);
  set('aim',aimPow,v=>{document.querySelectorAll('#pow button').forEach(b=>b.classList.toggle('on',b.dataset.p===v));});
  set('hint',aimPow==='erase'?'Pick the thing to rub out':aimPow?'Pick the thing to level up':step?STEPS[step]():teach?howto():'',v=>{$('hint').hidden=!v;$('hint').textContent=v});set('step',!!step&&!aimPow,v=>$('hint').classList.toggle('step',v));
  const bad=G.danger>.35&&G.phase==='play';set('red',bad?Math.round(G.danger/FULL*10)/10:0,v=>$('red').style.opacity=v*.9);$('warn').hidden=!bad;if(bad){const[x,y]=onScreen(0,LINE);$('warn').textContent=`Too full! ${Math.max(.1,FULL-G.danger).toFixed(1)}`;$('warn').style.transform=`translate(${x}px,${y+16}px) translateX(-50%)`}
  for(let i=pops.length;i--;){const p=pops[i];p.l-=dt;if(p.l<=0){p.e.remove();pops.splice(i,1);continue}const[x,y]=onScreen(p.x,p.y,.4);p.e.style.transform=`translate(${x}px,${y-(.95-p.l)*46}px) translate(-50%,-50%)`;p.e.style.opacity=clamp(p.l*4)}}
let teach=false,step=0,stepT=0;const howto=()=>touchy?'Slide to aim, let go to drop':'Move the mouse to aim, click to drop. Or use the arrow keys and Space';
/* The first game teaches itself: two erasers, one on top of the other, and then what to watch out for. The ring waits until the first merge. */
const STEPS=[,()=>touchy?'Slide your finger to aim. Let go to drop the eraser':'Move the mouse to aim. Click to drop the eraser',()=>'Now drop this eraser onto the other one',()=>'Two of the same make the next, bigger thing!',()=>'Keep everything under the yellow zipper, or the backpack bursts',()=>'Drop before the ring runs out. Good luck!'];
const goStep=n=>{step=n<STEPS.length?n:0;stepT=4;if(!step)try{localStorage.supplyTaught='1'}catch(e){}};
function lesson(dt){if(!step)return;if(step<3){G.fuse=wait(1);G.hand=G.next=2}else if((stepT-=dt)<=0)goStep(step+1)}

/* ---------- what happened ---------- */
let shake=0,glad=0,dropped=0;const views=new Map();
function happened(e){switch(e.k){
  case'drop':dropped=.32;sound(e.auto?'auto':'drop');if(e.auto)say('Too slow!','',.7);if(step===1)goStep(2);if(G.drops>2)teach=false;break;
  case'knock':knock(e);{const v=views.get(e.b);if(v)v.sq=1}break;
  case'merge':{if(step&&step<3)goStep(3);const c=LOOKS[e.t].c,r=ITEMS[e.t].r;flash(e.x,e.y,c,r*3.1);for(let i=0;i<5+e.t*2+e.chain*2;i++)bit(e.x+J(r),e.y+J(r),Math.random()<.5?c:any(PAPER),1+e.t*.12,.035+e.t*.004);const n=note(SCALE[Math.min(10,e.chain-1)]+(e.t<4?12:0));tone(n,n,.22,.2,'triangle');tone(n*2,n*2,.12,.07);tone(420-e.t*28,130-e.t*7,.12,.14+e.t*.012);pop(e.x,e.y,e.pts,e.chain);if(e.t>=7||e.chain>=4){glad=1;shake=Math.max(shake,.05+e.t*.02)}if(e.chain===4)say('Chain!','',.8);if(e.chain===6)say('Super chain!','',.9);if(e.chain===8)say('Unbelievable!','',1);break}
  case'first':if(e.t>=6){sound('first');say(ITEMS[e.t].n+'!',e.t===TOP?'You made the biggest one':'',1.3);glad=1.6;for(let i=0;i<30;i++)bit(J(2),LINE-.6+J(1),any(PAPER),2,.07)}break;
  case'medals':sound('medals');say('Two gold medals!','+'+e.pts,2);pop(e.x,e.y,e.pts,e.chain);for(let i=0;i<90;i++)bit(e.x+J(1.6),e.y+J(1.4),any(['#ffc62e','#fff2a8','#ff5a4d']),2.6,.08);flash(e.x,e.y,'#ffd94f',4.4,.7);shake=.4;glad=2;break;
  case'gum':sound('gum');say('Gum!','Merge things next to it to get rid of it',1.4);break;case'tear':sound('tear');for(let i=0;i<5;i++)bit(e.b.x,e.b.y,'#e85fc0',.8,.04);break;case'gumoff':sound('gumoff');flash(e.b.x,e.b.y,'#ff9be0',.8);for(let i=0;i<12;i++)bit(e.b.x+J(.2),e.b.y+J(.2),'#e85fc0',1.2,.05);pop(e.b.x,e.b.y,15,1);break;
  case'charge':sound('charge');break;case'shake':sound('shake');break;case'erase':sound('erase');for(let i=0;i<16;i++)bit(e.b.x+J(e.b.r),e.b.y+J(e.b.r),i%2?'#ff7fa6':'#ffffff',.8,.045);flash(e.b.x,e.b.y,'#ffffff',e.b.r*3);break;case'level':sound('level');flash(e.b.x,e.b.y,LOOKS[e.b.t].c,e.b.R*3.4,.5);break;
  case'period':sound('period');say('Period '+e.p,e.p===2?'Watch out for chewed gum':'Your hand lets go sooner');break;case'warn':sound('warn',500);break;case'over':sound('over');finish(e.b);break}}
let burst=null;
function finish(b){aimPow=null;shake=.5;burst=0;for(const v of views.values()){const q=v.b,up=clamp((q.y-LINE+1.5)/1.5);v.v=[J(2.4)+q.x*1.2,up*(3.4+Math.random()*2.4),up*(1.2+Math.random()*2.2)];v.free=up>0}for(let i=0;i<70;i++)bit(J(WIDE),LINE+J(.5),any(PAPER),2.6,.07);flash(b.x,b.y,'#ffffff',4,.5);say('It burst!','',1.4);
  const info=`Period ${G.period}, biggest: ${ITEMS[Math.max(0,G.best)].n.toLowerCase()}, longest chain x${Math.max(1,G.most)}`,better=G.score>best;if(!HOST&&better)try{localStorage.supplyBest=G.score}catch(e){}const mine=G;
  setTimeout(()=>{if(G!==mine)return;$('end').hidden=false;$('endscore').textContent=G.score.toLocaleString('en-US')+' points';$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},1700);if(HOST&&HOST.end)try{HOST.end(G.score)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(G.score,info)}catch(e){}},4600)}

/* ---------- controls: aim with the mouse, a finger or the arrow keys ---------- */
let paused=false,G=null,title=true,press=null,ptr={x:0,y:0,on:false},touchy=matchMedia('(pointer:coarse)').matches;const keys={};
const ray=new THREE.Raycaster(),flat=new THREE.Plane(V(0,0,1),0),hit=V();
function spotAt(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);return ray.ray.intersectPlane(flat,hit)?{x:hit.x,y:hit.y}:null}
const under=(x,y,slack=.12)=>{const q=spotAt(x,y);if(!q)return null;let b=null,d=slack;for(const i of G.items){const k=Math.hypot(i.x-q.x,i.y-q.y)-i.r;if(k<d&&(aimPow!=='level'||i.t!==GUM&&i.t!==TOP)){b=i;d=k}}return b};
const live=()=>G&&!title&&!paused&&G.phase==='play';
function power(k){if(!live())return;if(!G.charges){sound('no',200);return}if(k==='shake'){aimPow=null;G.shake();return}aimPow=aimPow===k?null:k;sound('pick');keyPick=null}
let keyPick=null;function use(b){if(!b)return;const k=aimPow;aimPow=null;keyPick=null;if(!G[k](b.id))sound('no')}
$('pow').onclick=e=>{const b=e.target.closest('button');if(b){power(b.dataset.p);b.blur()}};
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
const aimTo=e=>{ptr={x:e.clientX,y:e.clientY,on:true};if(live()&&!aimPow){const q=spotAt(e.clientX,e.clientY);if(q)G.move(q.x)}};
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();touchy=e.pointerType!=='mouse';if(!live()||press)return;if(aimPow){ptr={x:e.clientX,y:e.clientY,on:true};const b=under(e.clientX,e.clientY,touchy?.2:.1);if(b)use(b);else{aimPow=null;sound('no')}return}aimTo(e);if(touchy)press=e.pointerId;else G.drop()});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||press===e.pointerId)aimTo(e)});
const up=e=>{if(press===e.pointerId){press=null;if(live()&&e.type==='pointerup')G.drop()}if(e.pointerType!=='mouse')ptr.on=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled&&!e.repeat){e.preventDefault();$('go').click()}return}
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(c)&&$('end').hidden)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape'){if(c==='Escape'&&aimPow){aimPow=null;return}return pause(!paused)}if(paused){if(c==='Space'||c==='Enter')pause(false);return}if(!live())return;
  if(c==='Digit1'||c==='Numpad1')return power('shake');if(c==='Digit2'||c==='Numpad2')return power('erase');if(c==='Digit3'||c==='Numpad3')return power('level');
  if(aimPow){const l=G.items.filter(b=>aimPow!=='level'||b.t!==GUM&&b.t!==TOP).sort((a,b)=>b.y-a.y);if(!l.length)return;ptr.on=false;const i=l.findIndex(b=>b.id===keyPick),n={ArrowRight:1,KeyD:1,ArrowDown:1,ArrowLeft:-1,KeyA:-1,ArrowUp:-1}[c];if(n)keyPick=l[(i+n+l.length)%l.length].id;else if(c==='Space'||c==='Enter')use(l[Math.max(0,i)]);return}
  keys[c]=true;if(c==='Space'||c==='ArrowDown'||c==='KeyS')G.drop()});addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{press=null;for(const k in keys)keys[k]=false;pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&!live())return;paused=on;press=null;$('paused').hidden=!on;if(!on)focus()}

/* ---------- drawing one moment ---------- */
// the part of the screen the backpack may use: beside the panels on a wide screen, between them on a tall one
function lens(){const w=innerWidth,h=innerHeight,tall=w<=h,low=!tall&&h<=500;let l=0,t=8,r=w,b=h-6;if(!title){if(tall){t=92;b=h-126}else if(low){l=150;r=w-150}else{l=196;r=w-174;b=h-10}}else{t=h*.14;b=h*(low?.66:.74)}
  const y0=-.34,y1=4.8,span=WIDE+T*2+(tall||title?.16:.9),s=Math.min((b-t)/(y1-y0),(r-l)/span),d=h/(2*Math.tan(camera.fov*Math.PI/360)*s),mid=(y0+y1)/2;camera.position.set(0,mid+d*.05,d);camera.lookAt(0,mid,0);if(shake>0&&!CALM)camera.position.add(pv.set(J(shake*.12),J(shake*.12),0));camera.setViewOffset(w,h,-((l+r)/2-w/2),-((t+b)/2-h/2),w,h);camera.updateProjectionMatrix()}
let rx=0,rv=0,face=1,turn=0;
function things(dt){for(const b of G.items)if(!views.has(b)){const m=b.t===GUM?mesh(gumG,gumM[0]):mesh(LOOKS[b.t].geo,LOOKS[b.t].m);views.set(b,{b,m,sq:0})}
  for(const[b,v]of views){if(b.gone||!G.items.includes(b)){scene.remove(v.m);views.delete(b);continue}
    if(v.v&&v.free){v.v[1]-=7*dt;v.x=(v.x??b.x)+v.v[0]*dt;v.y=(v.y??b.y)+v.v[1]*dt;v.z=(v.z??0)+v.v[2]*dt;v.m.position.set(v.x,v.y,v.z);v.m.rotation.z+=v.v[0]*dt*2;continue}
    v.m.position.set(b.x+pack.position.x,b.y,0);v.m.rotation.z=b.a;const p=b.r<b.R?1+.12*Math.sin((b.r/b.R-.62)/.38*Math.PI):1;v.m.scale.setScalar(b.r*p);if(b.t===GUM)v.m.material=gumM[b.hp<2?1:0]}}
const RED=new THREE.Color('#ff2f45'),WHITE=new THREE.Color('#ffffff'),AMBER=new THREE.Color('#ffc62e');
function draw(dt,t){shake=Math.max(0,shake-dt);glad=Math.max(0,glad-dt);dropped=Math.max(0,dropped-dt);lens();pack.position.x=G.shaking>0&&!CALM?Math.sin(G.t*30)*.05*Math.min(1,G.shaking*3):0;things(dt);
  // the rider glides to where the hand is; the hand itself is always exactly where it will drop
  const was=rx;rx=mix(rx,G.x,1-Math.exp(-dt*22));if(dt>0)rv=mix(rv,(rx-was)/dt,1-Math.exp(-dt*9));const lean=clamp(rv/4,-1,1);if(Math.abs(rv)>.4)face=Math.sign(rv);turn=mix(turn,face>0?-.35:Math.PI+.35,1-Math.exp(-dt*7));paper.rotation.y=turn;
  const lost=burst!==null;if(lost)burst+=dt;const y=WING+Math.sin(t*2.1)*.02+(lost?Math.min(.12,burst*.5):0);rider.position.set(rx,y,0);rider.rotation.z=-lean*.16;
  if(me){let P=surf(me.P,t,lean);const d=dropped/.32;if(lost)P=oops(me.P,t);else if(glad>0)K.blend(P,joy(me.A,t),clamp(glad*5));else if(d>0)K.blend(P,letgo(me.A),Math.sin(d*Math.PI)*.8);me.st.root.position.set(0,.012,0);me.st.root.rotation.y=lean*.4;K.put(P,me.st.bones)}
  // what hangs under the airplane, on a string
  const r=ITEMS[G.hand].r,on=!lost,k=clamp(1-G.cool/.3);held.visible=cord.visible=on;if(on){const L=LOOKS[G.hand];held.geometry=L.geo;held.material=L.m;held.position.set(G.x,DROP+(1-k)*.12,0);held.scale.setScalar(Math.max(.01,r*k));held.rotation.z=clamp(rv*.09,-.4,.4);const a=y-.13,b=held.position.y+r*k*.96,dx=G.x-rx,dy=b-a;cord.position.set(rx,a,0);cord.scale.y=Math.hypot(dx,dy);cord.rotation.z=Math.atan2(-dx,dy)}
  // where it would land
  let land=r;for(const b of G.items){const d=Math.abs(b.x-G.x),q=r+b.r;if(d<q)land=Math.max(land,b.y+Math.sqrt(q*q-d*d))}const show=on&&!title&&!aimPow&&G.phase==='play'&&G.cool<.3;let n=0;if(show)for(let y=DROP-r-.1;y>land&&n<40;y-=.11)aimDots.setMatrixAt(n++,M4.makeTranslation(G.x,y,.02));aimDots.count=n;aimDots.visible=n>0;aimDots.instanceMatrix.needsUpdate=true;
  // the ring around the hand empties; it turns red for the last two seconds
  const f=clamp(G.fuse/wait(G.period)),R2=r+.1;ring.visible=ringBack.visible=show;if(show){for(const o of[ring,ringBack]){o.position.set(G.x,DROP,.32);o.scale.setScalar(R2)}ring.position.z=.33;ring.geometry.setDrawRange(0,Math.ceil(f*RN)*6);ringM.color.copy(G.fuse<2?RED:G.fuse<3.5?AMBER:WHITE);const s=Math.ceil(G.fuse);if(s!==ticked){ticked=s;if(s<=2&&s>0&&!paused)sound('tick')}}
  const hot=G.danger>.35;zipM.emissiveIntensity=hot?1.1+Math.sin(t*16)*.7:0;zipM.color.set(hot?'#ff4a3a':'#ffc62e');
  let pick=null;if(aimPow&&live())pick=ptr.on?under(ptr.x,ptr.y):G.items.find(b=>b.id===keyPick);if(step===2&&live())pick=G.items.find(b=>b.met&&b.t===2);halo.visible=!!pick;if(pick){halo.position.set(pick.x,pick.y,0);halo.scale.setScalar(pick.r*(1.02+Math.sin(t*9)*.03))}
  fly(dt);R.render(scene,camera)}
let ticked=9;

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),1024],[Math.min(1.5,DPR),512],[Math.min(1.25,DPR),512],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);if(G)lens()}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false,auto=null;
function advance(dt){if(!paused)clock+=dt;if(!title&&!paused){const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(k&&live()&&!aimPow)G.move(G.x+k*2.3*dt);if(auto)auto(dt);lesson(dt);left=Math.min(left+dt,.1);while(left>=1/60){G.step();left-=1/60}knocks=0;for(const e of G.events.splice(0))happened(e);music()}
  draw(paused?0:dt,clock);if(!title)hud(dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.08,ms/1000));pace(ms)}
// the start screen: a backpack that is already half full
function pose(){let s=21;const g=newGame(()=>((s=(s*16807)%2147483647)/2147483647));for(const[t,x]of[[9,-.6],[8,.65],[10,-.1],[5,1],[4,-1],[6,.75],[3,-.9],[2,.2],[1,-.4],[0,0]]){g.hand=t;g.cool=0;g.move(x);g.drop();for(let i=0;i<70&&g.phase==='play';i++){g.fuse=9;g.step()}if(t>8)g.danger=0;for(const b of g.items)b.out=0}g.events=[];g.hand=4;g.x=.35;g.danger=0;return g}
function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');for(const v of views.values())scene.remove(v.m);views.clear();bits.length=0;for(const p of pops)p.e.remove();pops=[];G=newGame();burst=null;aimPow=null;glad=dropped=shake=0;seen=0;beat=0;try{best=HOST?HOST.best||0:+localStorage.supplyBest||0}catch(e){best=0}
  for(const k in shown)delete shown[k];paused=false;$('paused').hidden=true;step=0;let known=best>0;try{known=known&&!!localStorage.supplyTaught}catch(e){}teach=known;if(!known)goStep(1);lesson(0);if(ptr.on)aimTo({clientX:ptr.x,clientY:ptr.y});focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);const bar=v=>$('bar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});
    // the letters on the eraser and the clock need the font
    LOOKS.forEach((l,i)=>{if(i===2||i===7){l.m.map=texture(paint(l.px,l.c,l.d));l.m.needsUpdate=true}});photos();early(R,scene,camera);quality(0);bar(.3);
    me=await person((HOST&&HOST.look)||LOOK);bar(.9);G=pose();resize();rx=G.x;
    // everything is drawn once now, so nothing has to be prepared in the middle of a game
    const warm=[...LOOKS.map(l=>mesh(l.geo,l.m)),...gumM.map(m=>mesh(gumG,m))];for(const m of warm)m.scale.setScalar(.01);for(const f of flashes)f.s.visible=true;bitM.count=1;halo.visible=ring.visible=ringBack.visible=aimDots.visible=true;await programs(R,scene,camera);R.render(scene,camera);for(const m of warm)scene.remove(m);bar(1);draw(.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start packing';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/supply: stop the clock and step it by hand
if(QS.has('test'))window.SUPPLY={THREE,get G(){return G},begin,advance,quality,R,scene,camera,onScreen,rider,get me(){return me},hold:v=>{hold=v},set auto(f){auto=f},get tier(){return tier},get aim(){return aimPow},get step(){return step},WING,SIZE};
