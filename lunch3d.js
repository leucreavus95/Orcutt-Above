/* The look, the sound and the controls of Lunch Rush. What happens in the game (orders, baking, grades) is decided in lunch-rules.js; this draws it.
   There are two places: the cafeteria side of the counter (station 'line') and, 20 metres behind it, the kitchen with three work places side by side.
   The camera stands at one of the four stations. Only what that station shows is drawn, so classmates cost nothing while you cook. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260152';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260152';
import * as K from './rumble-pose.js?v=202612260152';
import {newGame,STATIONS,SAUCES,TOPS,SIDES,BAKES,BURNT,RAW,SPOTS,HEARTS,PERKS,EDGE,covered,letter} from './lunch-rules.js?v=202612260152';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2;
const $=id=>document.getElementById(id),SIZE=1.65,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n,any=a=>a[Math.floor(Math.random()*a.length)];
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene(),SKY=new THREE.Color('#ffd98a');scene.background=SKY;
const camera=new THREE.PerspectiveCamera(36,1.6,.1,60);
const hemi=new THREE.HemisphereLight('#fffaf0','#b98f6a',1.75),sun=new THREE.DirectionalLight('#fff0d4',2.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:3,bottom:-3,near:1,far:14});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(hemi,sun,sun.target);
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

/* ---------- food ---------- */
const shroom=()=>{const s=new THREE.Shape();s.moveTo(-.028,-.075);s.lineTo(.028,-.075);s.lineTo(.024,-.005);s.quadraticCurveTo(.1,-.02,.092,.03);s.quadraticCurveTo(.07,.1,0,.1);s.quadraticCurveTo(-.07,.1,-.092,.03);s.quadraticCurveTo(-.1,-.02,-.024,-.005);return new THREE.ExtrudeGeometry(s,{depth:.018,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:6}).rotateX(-Math.PI/2)};
const ring=()=>{const p=[];for(let i=0;i<30;i++){const a=i/30*TAU,r=.066+.014*Math.cos(a*3);p.push(V(Math.cos(a)*r,.016,Math.sin(a)*r))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),36,.017,7,true)};
const wedge=()=>{const s=new THREE.Shape();s.moveTo(-.03,-.045);s.lineTo(.03,-.045);s.lineTo(.085,.05);s.quadraticCurveTo(0,.085,-.085,.05);return new THREE.ExtrudeGeometry(s,{depth:.026,bevelThickness:.007,bevelSize:.007,bevelSegments:1,curveSegments:5}).rotateX(-Math.PI/2)};
// one piece of each topping, lying at height 0
const PIECE={pep:()=>join([part(rod(.082,.086,.018,20),'#c8342a',[0,.01,0]),part(rod(.07,.07,.004,18),'#dc5038',[0,.02,0]),[[.03,.02],[-.035,.01],[.005,-.04],[-.01,.045],[.045,-.025]].map(([x,z])=>part(rod(.008,.008,.004,6),'#f6a58a',[x,.0215,z]))]),
  mush:()=>join([part(shroom(),'#ecdcbb',[0,.004,0]),part(cube,'#a58563',[0,.03,-.035],[0,0,0],[.11,.004,.014])]),pepper:()=>part(ring(),'#4fae36'),
  olive:()=>join([part(new THREE.TorusGeometry(.042,.021,8,18).rotateX(Math.PI/2),'#38324a',[0,.019,0])]),pine:()=>join([part(wedge(),'#ffcf33',[0,.004,0]),[-.03,.0,.03].map(x=>part(cube,'#e0a512',[x,.041,-.012],[0,x*8,0],[.006,.004,.07]))]),
  tots:()=>join([part(new THREE.CapsuleGeometry(.036,.062,4,12).rotateZ(Math.PI/2),'#dc9038',[0,.036,0]),[[-.03,.02],[.02,-.015],[.045,.012],[-.01,-.02]].map(([x,z])=>part(cube,'#f4bd63',[x,.07,z],[.3,x*30,0],[.02,.006,.012]))])};
const carton=(c,d)=>join([part(slab(.15,.17,.13,.01,.008),'#ffffff',[0,.085,0]),part(slab(.152,.09,.132,.01,.008),c,[0,.06,0]),part(rod(.093,.107,.07,4),'#ffffff',[0,.2,0],[0,Math.PI/4,0]),part(cube,c,[0,.243,0],[0,0,0],[.14,.03,.015]),part(ball,d,[0,.075,.067],[0,0,0],[.035,.03,.006])]);
const SIDE={milk:()=>carton('#2f7fd6','#ffffff'),choco:()=>carton('#7a4526','#f3d9b0'),
  juice:()=>join([part(slab(.13,.19,.09,.01,.008),'#ff8a1f',[0,.095,0]),part(ball,'#ffd84a',[0,.1,.046],[0,0,0],[.045,.045,.006]),part(cube,'#4fae36',[.02,.15,.046],[0,0,.5],[.05,.02,.006]),part(rod(.007,.007,.1,8),'#ffffff',[.03,.23,0],[0,0,-.25])]),
  apple:()=>join([part(ball,'#d8322b',[0,.075,0],[0,0,0],[.085,.077,.085]),part(ball,'#ee6a4a',[-.03,.1,.045],[0,0,0],[.022,.03,.022]),part(rod(.006,.008,.05,6),'#6a4326',[0,.165,0],[0,0,.2]),part(ball,'#58a83a',[.035,.165,0],[0,0,.5],[.032,.007,.016])]),
  cookie:()=>join([part(rod(.093,.1,.03,20),'#d79a4e',[0,.016,0]),[[.03,.03],[-.04,.02],[.0,-.04],[.055,-.02],[-.03,-.045],[-.005,.06]].map(([x,z])=>part(ball,'#5a3019',[x,.032,z],[0,0,0],[.014,.009,.014]))]),
  fries:()=>join([part(slab(.13,.12,.075,.02,.008),'#e23b2e',[0,.06,0]),[...Array(11)].map((_,i)=>part(cube,i%2?'#ffd257':'#f5bd3c',[-.05+i*.01,.13+(i*7%5)*.012,(i%3-1)*.02],[(i%3-1)*.12,0,(i-5)*.03],[.016,.12,.016]))])};
const pieceG={},sideG={};for(const k in PIECE)pieceG[k]=PIECE[k]();for(const k in SIDE)sideG[k]=SIDE[k]();
const heap=(g,n,r,h,s=1,up=.03)=>[...Array(n)].map((_,i)=>{const a=i*2.4,d=r*Math.sqrt((i%7+.5)/7),q=g.clone();q.applyMatrix4(new THREE.Matrix4().compose(V(Math.cos(a)*d,h+Math.floor(i/7)*up-d*.12,Math.sin(a)*d),new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-.4,.4),rr(0,6),rr(-.4,.4))),V(s,s,s)));return q});
const shredG=part(cube,'#ffd95c',[0,0,0],[0,0,0],[.055,.009,.011]);

/* ---------- pizza: a crust, a painted top and pieces ----------
   Sauce and cheese are painted on canvases as you spread them. In the oven the cheese melts and the dough browns. */
const PR=.47,PX=384,ON=v=>(v*.5/1.0+.5)*PX;   // radius on the table, size of its picture, place on the picture
const crustG=(()=>{const p=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;p.push(new THREE.Vector2(PR*(.945+.075*-Math.cos(a)*-1),.0+.05*Math.sin(a)))}return new THREE.LatheGeometry(p.reverse(),56)})(),topG=new THREE.CircleGeometry(PR*.93,56).rotateX(-Math.PI/2),baseG=rod(PR*.98,PR*.95,.014,48);
const doughC=canvas(PX,PX,(x,w)=>{x.fillStyle='#f6e2b8';x.fillRect(0,0,w,w);for(let i=0;i<500;i++){x.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(190,140,70,.16)';x.beginPath();x.arc(rnd()*w,rnd()*w,rr(1,4),0,TAU);x.fill()}});
// how the dough looks after so many seconds. Tickets, meters and pizzas all use these colors
const DONE=[[0,'#fbeecb'],[6,'#f8e4b4'],[BAKES.light.t,'#f1cd86'],[BAKES.golden.t,'#db8a2c'],[BAKES.crispy.t,'#8a4416'],[25,'#4a2814'],[BURNT,'#1f1715']].map(([t,c])=>[t,new THREE.Color(c)]);
function doneness(b,c=new THREE.Color()){let i=0;while(i<DONE.length-2&&b>DONE[i+1][0])i++;return c.copy(DONE[i][1]).lerp(DONE[i+1][1],clamp((b-DONE[i][0])/(DONE[i+1][0]-DONE[i][0])))}
const LEVEL=b=>b<RAW?'Raw':b<12.5?'Light':b<17.5?'Golden':b<22.5?'Crispy':'Burnt',views=new Map();
function pizzaView(p){let v=views.get(p);if(v)return v;const g=new THREE.Group(),S=canvas(PX,PX),C=canvas(PX,PX),M=canvas(PX,PX),T=canvas(PX,PX),tex=texture(T);tex.anisotropy=8;
  const crust=new THREE.Mesh(crustG,new THREE.MeshStandardMaterial({roughness:.8})),base=new THREE.Mesh(baseG,crust.material),top=new THREE.Mesh(topG,new THREE.MeshStandardMaterial({map:tex,roughness:.6}));top.position.y=.022;crust.castShadow=true;top.receiveShadow=crust.receiveShadow=true;g.add(crust,base,top);scene.add(g);
  v={p,g,S:S.getContext('2d'),C:C.getContext('2d'),M:M.getContext('2d'),T:T.getContext('2d'),tex,crust,top,pieces:[],dirty:true,done:-1,cuts:0,spots:Array.from({length:26},()=>[J(1.5),J(1.5),.03+Math.random()*.07])};views.set(p,v);return v}
function smear(p,kind,x,y,r){const v=pizzaView(p),X=ON(x),Y=ON(-y),Q=r*PX*.5;v.dirty=true;
  if(kind==='cheese'){for(let i=0;i<Math.ceil(26*(r/.36)**2);i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*Q,cx=X+Math.cos(a)*d,cy=Y+Math.sin(a)*d,b=Math.random()*TAU,l=6+Math.random()*7;v.C.strokeStyle='rgba(120,70,0,.28)';v.C.lineWidth=4.6;v.C.lineCap='round';v.C.beginPath();v.C.moveTo(cx+1.5,cy+2);v.C.lineTo(cx+Math.cos(b)*l+1.5,cy+Math.sin(b)*l+2);v.C.stroke();v.C.strokeStyle=any(['#ffe27a','#ffd95c','#fff0ab','#ffcf45']);v.C.lineWidth=3.6;v.C.beginPath();v.C.moveTo(cx,cy);v.C.lineTo(cx+Math.cos(b)*l,cy+Math.sin(b)*l);v.C.stroke()}
    const g=v.M.createRadialGradient(X,Y,Q*.3,X,Y,Q*1.05);g.addColorStop(0,'rgba(255,212,92,.62)');g.addColorStop(1,'rgba(255,205,80,0)');v.M.fillStyle=g;v.M.beginPath();v.M.arc(X,Y,Q*1.05,0,TAU);v.M.fill()}
  else{v.S.fillStyle=SAUCES[kind].c;for(let i=0;i<7;i++){const a=i/7*TAU;v.S.beginPath();v.S.arc(X+Math.cos(a)*Q*.3,Y+Math.sin(a)*Q*.3,Q*(.62+Math.random()*.12),0,TAU);v.S.fill()}v.S.strokeStyle=kind==='white'?'rgba(255,255,255,.5)':'rgba(255,220,170,.17)';v.S.lineWidth=3;v.S.beginPath();v.S.arc(X,Y,Q*.55,Math.random()*TAU,Math.random()*TAU+2);v.S.stroke()}}
function paint(v){const{p,T}=v,b=p.bake,melt=ease(b/7),brown=clamp((b-11)/9),coal=clamp((b-24)/6);T.globalAlpha=1;T.drawImage(doughC,0,0);T.save();T.beginPath();T.arc(PX/2,PX/2,PX*.465,0,TAU);T.clip();T.drawImage(v.S.canvas,0,0);if(melt<1){T.globalAlpha=1-melt;T.drawImage(v.C.canvas,0,0)}if(melt>0){T.globalAlpha=melt;T.drawImage(v.M.canvas,0,0)}
  if(brown>0&&covered(p.cheese)>.1)for(const[x,y,r]of v.spots){T.globalAlpha=brown*.72;T.fillStyle='#a8541a';T.beginPath();T.ellipse(ON(x*.8),ON(y*.8),r*PX*.4,r*PX*.3,x*3,0,TAU);T.fill()}T.restore();
  const pale=clamp(1-Math.abs(b-9.5)/5)*covered(p.cheese);if(pale>0){T.globalAlpha=pale*.5;T.fillStyle='#fff0ae';T.beginPath();T.arc(PX/2,PX/2,PX*.45,0,TAU);T.fill()}
  if(brown>0){T.globalAlpha=brown*.58;T.fillStyle='#7a3a12';T.beginPath();T.arc(PX/2,PX/2,PX/2,0,TAU);T.fill()}if(coal>0){T.globalAlpha=Math.min(.86,.25+coal*.61);T.fillStyle='#1c1412';T.fillRect(0,0,PX,PX)}T.globalAlpha=1;
  for(const c of p.cuts){const X=ON(0),d=PX*.6,ca=Math.cos(c.a),sa=-Math.sin(c.a),ox=c.off*.5*PX*Math.sin(c.a),oy=c.off*.5*PX*Math.cos(c.a);for(const[w,s]of[[9,'rgba(90,45,10,.55)'],[4,'#3a2010']]){T.strokeStyle=s;T.lineWidth=w;T.beginPath();T.moveTo(X+ox-ca*d,X+oy-sa*d);T.lineTo(X+ox+ca*d,X+oy+sa*d);T.stroke()}}
  v.tex.needsUpdate=true;doneness(b,v.crust.material.color);v.done=b;v.cuts=p.cuts.length;v.dirty=false}
const coal=matte({color:'#3a302c'}),done=matte({color:'#e8c9ac'});
function syncPizza(v,t){const p=v.p;if(v.dirty||v.cuts!==p.cuts.length||Math.abs(p.bake-v.done)>.45)paint(v);while(v.pieces.length<p.tops.length){const q=p.tops[v.pieces.length],m=new THREE.Mesh(pieceG[q.k],solid);m.castShadow=true;m.position.set(q.x*PR,.024,-q.y*PR);m.rotation.y=q.r;m.userData.t=q.t;v.g.add(m);v.pieces.push(m)}
  for(const m of v.pieces){const a=clamp((t-m.userData.t)/.16);m.position.y=.024+(1-a)*(1-a)*.25;m.material=p.bake>26?coal:p.bake>17?done:solid;const s=a<1?1:1+Math.max(0,.2-(t-m.userData.t-.16))*.6;m.scale.set(s,2-s,s)}}
function dropView(p){const v=views.get(p);if(!v)return;scene.remove(v.g);v.tex.dispose();v.top.material.dispose();v.crust.material.dispose();views.delete(p)}

/* ---------- the cafeteria: what you see over the counter ---------- */
const KZ=-20,TOP=.94,cafe=new THREE.Group(),kitchen=new THREE.Group();kitchen.position.z=KZ;scene.add(cafe,kitchen);
{const floor=texture(canvas(256,256,(x)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#f4ead2':'#e8785a';x.fillRect(i*128,j*128,128,128)}}));floor.wrapS=floor.wrapT=THREE.RepeatWrapping;floor.repeat.set(9,9);const f=new THREE.Mesh(new THREE.PlaneGeometry(18,18).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:floor,roughness:.5}));f.position.z=1;f.receiveShadow=true;cafe.add(f);
 const wall=texture(canvas(2048,640,(x,w,h)=>{x.fillStyle='#ffd98a';x.fillRect(0,0,w,h);x.fillStyle='#1f8f8c';x.fillRect(0,h*.68,w,h*.32);x.fillStyle='#fff6df';x.fillRect(0,h*.66,w,14);
   for(let i=0;i<4;i++){const X=90+i*500,W=360,Y=70,H=300;x.fillStyle='#fff6df';x.fillRect(X-16,Y-16,W+32,H+32);const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#6fc4f2');g.addColorStop(1,'#d3f0fb');x.fillStyle=g;x.fillRect(X,Y,W,H);x.fillStyle='#fff';for(const[a,b,r]of[[80,90,26],[115,80,34],[150,92,24],[260,130,20],[288,122,26]]){x.beginPath();x.arc(X+a+i*13%40,Y+b,r,0,TAU);x.fill()}x.fillStyle='#5cb552';x.beginPath();x.ellipse(X+W*.3,Y+H+20,190,90,0,0,TAU);x.rect(X,Y+H-20,W,20);x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.beginPath();x.ellipse(X+W*.3,Y+H+20,190,90,0,0,TAU);x.fill();x.fillStyle='#3f9a4a';x.beginPath();x.ellipse(X+W*.85,Y+H+30,170,110,0,0,TAU);x.fill();x.restore();x.fillStyle='#fff6df';x.fillRect(X+W/2-7,Y,14,H);x.fillRect(X,Y+H/2-7,W,14)}
   const post=(X,Y,c,l,r)=>{x.save();x.translate(X,Y);x.rotate(r);x.fillStyle=c;x.fillRect(-46,-62,92,124);x.fillStyle='#fff';x.textAlign='center';x.font='31px '+FONT;l.forEach((s,i)=>x.fillText(s,0,-16+i*38));x.restore()};post(520,215,'#ff5a4d',['PIZZA','DAY'],-.05);post(1020,205,'#2f7fd6',['WASH','HANDS'],.04);post(1522,215,'#1f8f8c',['NO','RUNNING'],-.03)}));
 const w=new THREE.Mesh(new THREE.PlaneGeometry(17,5.3),new THREE.MeshStandardMaterial({map:wall,roughness:.9,emissive:'#ffffff',emissiveMap:wall,emissiveIntensity:.22}));w.rotation.y=Math.PI;w.position.set(0,2.3,9);cafe.add(w);
 const P=[];for(const[x,z]of[[-3.6,4.2],[0,4.6],[3.6,4.2],[-1.9,6.7],[1.9,6.7]]){P.push(part(flatSlab(2.6,.07,.85,.08,.02),'#fff3d6',[x,.74,z]),part(cube,'#8a979b',[x-.8,.37,z],[0,0,0],[.07,.72,.5]),part(cube,'#8a979b',[x+.8,.37,z],[0,0,0],[.07,.72,.5]));for(const e of[-1,1])P.push(part(flatSlab(2.5,.05,.3,.06,.015),e*x>0?'#ff7a59':'#2aa39c',[x,.44,z+e*.72]),part(cube,'#8a979b',[x,.2,z+e*.72],[0,0,0],[1.7,.4,.05]))}
 mesh(join(P),solid,cafe,false);
 // pennants across the room
 const F=[];for(let r=0;r<2;r++)for(let i=0;i<26;i++){const u=i/25,x=-6.5+u*13,y=3.35-Math.sin(u*Math.PI*3%Math.PI)*.35,tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.15,0,0,0,-.36,0,.15,0,0,.15,0,0,0,-.36,0,-.15,0,0],3));tri.computeVertexNormals();F.push(part(tri,['#ff5a4d','#ffc62e','#2aa39c','#ffffff','#2f7fd6'][(i+r)%5],[x,y,3.4+r*3]))}mesh(join(F),solid,cafe,false);
 // the counter, seen from the kitchen side
 const C=[part(flatSlab(6.6,.07,.8,.08,.02),'#e9eef0',[0,TOP,.05]),part(cube,'#1f8f8c',[0,.45,.1],[0,0,0],[6.4,.9,.6]),part(cube,'#c9d3d6',[0,TOP+.04,.2],[0,0,0],[6.2,.012,.05]),part(cube,'#c9d3d6',[0,TOP+.04,.3],[0,0,0],[6.2,.012,.05])];
 for(const x of[-3.05,3.05])C.push(part(rod(.17,.17,.16,20),'#ff5a4d',[x,TOP+.11,-.05]),[0,1,2,3,4,5].map(i=>part(rod(.012,.012,.3,6),i%2?'#ffffff':'#ffc62e',[x+Math.cos(i)*.08,TOP+.28,-.05+Math.sin(i)*.08],[Math.sin(i)*.2,0,Math.cos(i)*.2])));
 for(let i=0;i<6;i++){const x=-2.5+i;C.push(part(cube,'#176f6d',[x,.47,-.205],[0,0,0],[.92,.66,.02]),part(cube,'#2fb0a8',[x,.47,-.2],[0,0,0],[.96,.7,.02]),part(cube,'#c9d3d6',[x,.68,-.23],[0,0,0],[.3,.03,.03]))}
 for(const[x,c]of[[-1.5,'#2f9fd0'],[1.5,'#ff7a59']])for(let i=0;i<6;i++)C.push(part(flatSlab(.5,.022,.36,.05,.006),i%2?c:'#ffffff',[x,TOP+.05+i*.026,-.12],[0,(i%3-1)*.05,0]));
 mesh(join(C),shiny,cafe)}
const trayG=join([part(flatSlab(.62,.035,.44,.06,.012),'#2f9fd0',[0,.02,0]),part(flatSlab(.56,.012,.38,.05,.004),'#7fcbe8',[0,.036,0])]);

/* ---------- the kitchen ---------- */
const AT={build:0,bake:6,finish:12},steel='#cfd8db';
{const wall=texture(canvas(1024,512,(x,w,h)=>{x.fillStyle='#dfeee6';x.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=-1;i<13;i++){x.fillStyle=j===8?((i+30)%2?'#ff7a59':'#ffc62e'):j>8?'#2a9d98':['#fbfff9','#f4faf3','#f8fdf6'][(i*3+j*5+30)%3];x.fillRect(i*85.3+(j%2)*42+2,j*42.7+2,81.3,38.7)}}));wall.wrapS=THREE.RepeatWrapping;wall.repeat.set(5,1);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(24,4.2),new THREE.MeshStandardMaterial({map:wall,roughness:.35}));w.position.set(6,2.1,-1.85);w.receiveShadow=true;kitchen.add(w);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,6).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#b06a4a',roughness:.7}));fl.position.set(6,0,1);fl.receiveShadow=true;kitchen.add(fl);
 const P=[];
 for(const x of[AT.build,AT.finish]){P.push(part(flatSlab(4.6,.08,2.28,.08,.02),x?'#c98d52':'#e7edee',[x,TOP-.04,.46]),part(cube,x?'#8a5a32':'#9db0b4',[x,.44,.46],[0,0,0],[4.3,.88,2.0]))
  // a shelf with pots and jars
  P.push(part(cube,'#a9683c',[x,2.0,-1.66],[0,0,0],[4.4,.06,.34]));for(let i=0;i<9;i++){const X=x-2+i*.5,c=['#ff5a4d','#ffc62e','#2aa39c','#ffffff','#2f7fd6'][i%5];if(i%3===1)P.push(part(rod(.17,.15,.22,20),steel,[X,2.14,-1.64]),part(rod(.18,.18,.03,20),'#aebabd',[X,2.26,-1.64]),part(ball,'#33454a',[X,2.29,-1.64],[0,0,0],[.03,.03,.03]));else P.push(part(rod(.1,.1,.24,16),c,[X,2.15,-1.64]),part(rod(.085,.085,.05,16),'#5a4632',[X,2.29,-1.64]))}
  for(let i=0;i<6;i++)P.push(part(rod(.01,.01,.34,6),'#8fa0a4',[x-1.5+i*.6,1.77,-1.68]),part(ball,steel,[x-1.5+i*.6,1.57,-1.68],[0,0,0],[.06,.05,.035]))}
 mesh(join(P),solid,kitchen);
 // a round wooden board under the dough, and one under the finished pizza
 for(const x of[AT.build,AT.finish])mesh(join([part(rod(PR*1.2,PR*1.22,.03,56),x?'#8a5a32':'#d9a566',[x,TOP+.015,0]),part(rod(PR*1.13,PR*1.13,.004,56),x?'#a26c3d':'#e6b87b',[x,TOP+.032,0])]),solid,kitchen)}
// ovens: steel boxes with a warm window. More can be bought
const OVEN=[[-1.02,.62],[0,.62],[1.02,.62],[-.51,1.56],[.51,1.56]].map(([x,y])=>[AT.bake+x,y]);
const ovenG=join([part(slab(.98,.9,1.0,.05,.02),'#b9c4c8',[0,.45,-.95]),part(slab(.92,.2,.05,.04,.012),'#ff7a59',[0,.79,-.44]),[-.3,-.1,.1,.3].map(x=>part(rod(.035,.035,.04,14).rotateX(Math.PI/2),'#fff3d6',[x,.79,-.4]))]),holeG=join([part(cube,'#2a1712',[0,.36,-.47],[0,0,0],[.84,.6,.06]),part(cube,'#ff8a2a',[0,.1,-.44],[0,0,0],[.76,.025,.02]),part(cube,'#ff8a2a',[0,.62,-.44],[0,0,0],[.76,.025,.02])]);
const glowM=new THREE.MeshBasicMaterial({vertexColors:true}),ovens=OVEN.map(([x,y],i)=>{const g=new THREE.Group();g.position.set(x,y,0);mesh(ovenG,shiny,g);mesh(holeG,glowM,g,false);kitchen.add(g);g.visible=i<3;return g});
mesh(join([part(cube,'#7d8c91',[AT.bake,.3,-.95],[0,0,0],[3.2,.62,1]),part(cube,'#5c6b70',[AT.bake,.06,-.42],[0,0,0],[3.1,.1,.04])]),shiny,kitchen);

/* ---------- things to pick up: sauces, cheese, toppings and sides ---------- */
const tag=(s,w=.27)=>{const c=canvas(256,72,(x,W,H)=>{x.fillStyle='#fffdf4';x.beginPath();x.roundRect(2,2,W-4,H-4,18);x.fill();x.fillStyle='#1d3238';let z=46;do x.font=(z--)+'px '+FONT;while(x.measureText(s).width>W-26);x.textAlign='center';x.fillText(s,W/2,H/2+z*.36)}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*72/256),new THREE.MeshBasicMaterial({map:texture(c),transparent:true,toneMapped:false}));m.rotation.x=-.75;return m};
const bins={};   // k: {g, station, x, z}
const tub=(c='#c3ced2')=>[part(flatSlab(.3,.1,.28,.04,.012),c,[0,.05,0]),part(flatSlab(.26,.01,.24,.03,.003),'#7d8c91',[0,.1,0])];
function bin(k,station,geo,label){const g=new THREE.Group();mesh(geo,solid,g);const t=tag(label);t.position.set(0,.035,.19);g.add(t);const halo=new THREE.Mesh(flatSlab(.36,.02,.35,.05,.004),new THREE.MeshBasicMaterial({color:'#ffc62e'}));halo.position.y=.012;halo.visible=false;g.add(halo);kitchen.add(g);bins[k]={k,g,station,halo,x:0,z:0,r:.21,lift:0}}
for(const k in SAUCES)bin(k,'build',join([part(rod(.14,.115,.12,26),'#c3ced2',[0,.06,0]),part(rod(.12,.12,.012,26),SAUCES[k].c,[0,.115,0]),part(new THREE.TorusGeometry(.135,.012,8,30).rotateX(Math.PI/2),'#e9eef0',[0,.12,0])]),SAUCES[k].n);
bin('cheese','build',join([tub(),heap(shredG,90,.115,.12,1.1,.009)]),'Cheese');
for(const k in TOPS)bin(k,'build',join([tub(),heap(pieceG[k],k==='olive'||k==='tots'?17:14,.085,.115,.72)]),TOPS[k].n);
for(const k in SIDES)bin(k,'finish',join([part(flatSlab(.3,.035,.28,.04,.01),'#2aa39c',[0,.018,0]),sideG[k].clone().scale(1.15,1.15,1.15).translate(0,.035,-.03)]),SIDES[k].n);
let wide=true;
function layBins(menu){const W=wide,put=(k,x,z,size=1)=>{const b=bins[k];b.x=x;b.z=z;b.size=size;b.g.scale.setScalar(size);b.g.position.set(AT[b.station]+x,TOP,z);b.g.visible=true};for(const k in bins)bins[k].g.visible=false;
  const left=[...menu.sauces,'cheese'],T=menu.tops,S=menu.sides;
  if(W){left.forEach((k,i)=>put(k,-.86-(i%2)*.37,i<2?-.32:.24));T.forEach((k,i)=>put(k,.86+(i%2)*.37,-.36+Math.floor(i/2)*.46));S.forEach((k,i)=>put(k,-.86-(i%2)*.37,-.42+Math.floor(i/2)*.52))}
  // on a tall screen everything stands in two rows below the pizza
  else for(const l of[[...left,...T],S]){const per=Math.ceil(l.length/2),gap=Math.min(.36,1.4/per);l.forEach((k,i)=>{const row=i<per?0:1,n=row?l.length-per:per;put(k,((row?i-per:i)-(n-1)/2)*gap,.72+row*.34,Math.min(1,gap/.34))})}}
const sideTray=mesh(trayG,shiny,kitchen);sideTray.scale.setScalar(1.05);
const onTray=[0,1,2,3].map(()=>{const m=mesh(sideG.milk,solid,kitchen);m.visible=false;return m});
// what is in the hand: a ladle, a pinch of cheese or a topping
const ladleG=join([part(ball,steel,[0,.05,0],[0,0,0],[.085,.055,.085]),part(rod(.012,.014,.42,8),steel,[.16,.2,.06],[0,0,-1.0]),part(rod(.02,.02,.14,8),'#d6452f',[.32,.31,.06],[0,0,-1.0])]),held=new THREE.Group();scene.add(held);
const heldLadle=mesh(ladleG,shiny,held),heldSauce=mesh(part(rod(.07,.06,.02,18),'#ffffff',[0,.085,0]),new THREE.MeshStandardMaterial({vertexColors:true}),held),heldCheese=mesh(join(heap(shredG,24,.06,.03,1,.015)),solid,held),heldPiece=mesh(pieceG.pep,solid,held);
const cutterG=join([part(rod(.13,.13,.012,32).rotateX(Math.PI/2),'#eef3f4',[0,.13,0]),part(rod(.03,.03,.04,14).rotateX(Math.PI/2),'#8a979b',[0,.13,0]),part(slab(.05,.26,.04,.02,.008),'#d6452f',[0,.32,0])]),cutter=mesh(cutterG,shiny);
const cutLineM=new THREE.Mesh(new THREE.BoxGeometry(1,.004,.012),new THREE.MeshBasicMaterial({color:'#ff3b2e',transparent:true,opacity:.85}));scene.add(cutLineM);
const notches=[...Array(8)].map(()=>{const m=new THREE.Mesh(flatSlab(.075,.012,.02,.005,.002),new THREE.MeshBasicMaterial({color:'#fff6df'}));kitchen.add(m);return m});
// upgrades you can see: cheese cannon, bells, radio, laser
const cannonG=join([part(rod(.09,.13,.42,20),'#ffc62e',[0,.32,.06],[1.0,0,0]),part(new THREE.TorusGeometry(.095,.02,8,20),'#d6452f',[0,.43,.235],[-.57,0,0]),part(slab(.34,.2,.3,.05,.02),'#33454a',[0,.12,-.06]),[-1,1].map(e=>part(rod(.1,.1,.05,18).rotateZ(Math.PI/2),'#5c6b70',[e*.2,.1,-.04]))]),cannon=mesh(cannonG,shiny,kitchen);cannon.visible=false;
const keepG=join([part(ball,'#ffc62e',[0,0,0],[0,0,0],[.09,.08,.09]),part(rod(.11,.11,.015,20),'#e0a512',[0,-.03,0]),part(ball,'#d6452f',[0,.085,0],[0,0,0],[.02,.02,.02])]),keepers=OVEN.map(([x,y])=>{const m=mesh(keepG,shiny,kitchen);m.position.set(x+.38,y+.94,-.6);m.visible=false;return m});
const radioG=join([part(slab(.46,.26,.16,.05,.02),'#ff7a59',[0,.14,0]),[-1,1].map(e=>part(rod(.075,.075,.02,20).rotateX(Math.PI/2),'#33454a',[e*.13,.13,-.085])),part(cube,'#fff3d6',[0,.215,-.085],[0,0,0],[.16,.05,.01]),part(rod(.006,.006,.3,6),steel,[.18,.4,0],[0,0,-.4])]),radio=mesh(radioG,shiny,cafe);radio.position.set(2.62,TOP+.04,-.05);radio.visible=false;

/* ---------- bits that fly: soft puffs and crumbs ---------- */
const PUFFS=150,puffs=[],puffG=new THREE.BufferGeometry(),pA=new Float32Array(PUFFS*3),pC=new Float32Array(PUFFS*4),pS=new Float32Array(PUFFS);
puffG.setAttribute('position',new THREE.BufferAttribute(pA,3));puffG.setAttribute('tint',new THREE.BufferAttribute(pC,4));puffG.setAttribute('size',new THREE.BufferAttribute(pS,1));
const puffM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}'});
const puffP=new THREE.Points(puffG,puffM);puffP.frustumCulled=false;puffP.renderOrder=5;scene.add(puffP);
const puff=(x,y,z,c,size,l,v=.4,up=.3,a=.6)=>{if(puffs.length<PUFFS)puffs.push({x,y,z,vx:J(v*2),vy:up+J(v),vz:J(v*2),c:new THREE.Color(c),s:size,l,t:l,a})};
const crumbM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.4,.5),new THREE.MeshLambertMaterial(),120),crumbs=[];crumbM.frustumCulled=false;crumbM.count=0;scene.add(crumbM);for(let i=0;i<120;i++)crumbM.setColorAt(i,col.set('#fff'));
const crumb=(x,y,z,c,v=1,s=.03,floor=TOP+.03,up=1)=>{if(crumbs.length<120)crumbs.push({x,y,z,vx:J(v*2),vy:up*(.4+Math.random())*v,vz:J(v*2),c:new THREE.Color(c),s:s*(.7+Math.random()*.6),l:.9,r:Math.random()*6,floor})};
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler();
function bits(dt){let q=0;for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs.splice(i,1);continue}const k=1-p.l/p.t;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pA.set([p.x,p.y,p.z],q*3);pC.set([p.c.r,p.c.g,p.c.b,p.a*(1-k)],q*4);pS[q++]=p.s*(.6+k*.9)}puffG.setDrawRange(0,q);for(const k in puffG.attributes)puffG.attributes[k].needsUpdate=true;
  let n=0;for(let i=crumbs.length;i--;){const s=crumbs[i];s.l-=dt;if(s.l<=0){crumbs.splice(i,1);continue}s.vy-=7*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<s.floor){s.y=s.floor;s.vx*=.5;s.vz*=.5;s.vy=0}s.r+=dt*7;const f=s.s*Math.min(1,s.l*4);crumbM.setMatrixAt(n,M4.compose(V(s.x,s.y,s.z),QT.setFromEuler(EU.set(s.r,s.r*1.3,0)),V(f,f,f)));crumbM.setColorAt(n++,s.c)}crumbM.count=n;crumbM.visible=n>0;crumbM.instanceMatrix.needsUpdate=true;crumbM.instanceColor.needsUpdate=true}

/* ---------- people ---------- */
const SKIN=['#f3c9a5','#e2ad82','#c98d5f','#a87047','#85512f','#5f3a24'],HAIRC=['#2a1c14','#4a2f1d','#7a4a26','#c98f3a','#1c1a22','#a8452a'],PAINT=['#ff5a4d','#2f7fd6','#2aa39c','#ffc62e','#8b5bd0','#ff8fb0','#ffffff','#3f9a4a','#2a2d38'];
const TOPSET=['tee','hoodie','polo','varsity','jersey','sweater'],LOWSET=['jeans','joggers','shorts','cargos'],HAIRSET=['A','B','D','F','G','H','J','M'],FACES='ABCDEF';
const somebody=()=>{const c=any(PAINT);return{skin:any(SKIN),hair:any(HAIRSET),hairc:any(HAIRC),eyes:any(FACES),eyec:any(['#5a3a22','#3f7a4a','#3a6ea8']),brows:any(FACES),nose:any('ABCDEFGH'),mouth:any('BDF'),hat:null,eyewear:Math.random()<.2?{m:'round',c:{}}:null,extra:null,top:{m:any(TOPSET),c:{main:c,trim:c==='#ffffff'?'#ff5a4d':'#ffffff'}},bottom:{m:any(LOWSET),c:{main:any(['#2f4f80','#2a2d38','#5c6b70','#7a5a3a'])}},shoes:{m:'sneakers',c:{main:any(PAINT),sole:'#ffffff',lace:'#22242c'}}}};
const HEAD={skin:'#c98d5f',hair:'B',hairc:'#8f8f98',eyes:'A',eyec:'#5a3a22',brows:'A',nose:'E',mouth:'B',hat:null,eyewear:{m:'round',c:{}},extra:{m:'bowtie',c:{main:'#d6452f'}},top:{m:'cardigan',c:{main:'#35406b',trim:'#ffc62e'}},bottom:{m:'jeans',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#2a2d38',sole:'#ffffff',lace:'#2a2d38'}}};
async function person(look){const st=await makeStudent();await st.set(look,breath);st.root.scale.setScalar(SIZE);st.root.visible=false;scene.add(st.root);const tray=new THREE.Group();mesh(trayG,shiny,tray);tray.visible=false;st.root.add(tray);tray.scale.setScalar(1/SIZE);tray.position.set(0,.49,.27);return{st,tray,P:K.newPose(),A:K.newPose(),ph:0,mix:0,free:true,ready:true}}
/* The chef's apron is the front of the student's own shirt, a little larger, cut out in the shape of an apron. So it fits every shirt and moves with it.
   The hat stands on a white beanie, which presses any hairstyle in. */
const apronM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide});apronM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float arm;varying float sleeve;varying vec3 at;').replace('#include <begin_vertex>','at=position;sleeve=arm;\n#include <begin_vertex>').replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=.0009*gl_Position.w;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float sleeve;varying vec3 at;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat w=at.y>.6?.06:mix(.125,.06,smoothstep(.53,.6,at.y));bool bib=at.z>.0&&at.y<.645&&abs(at.x)<w;bool tie=at.y>.468&&at.y<.488&&abs(at.x)<.13;if(!bib&&!tie||sleeve>.5)discard;')
  .replace('#include <color_fragment>','#include <color_fragment>\nif(at.z>0.&&at.y>.545&&at.y<.56&&abs(at.x)<w)diffuseColor.rgb=vec3(.84,.13,.1);')};
const toqueG=join([part(rod(.112,.106,.075,30),'#ffffff',[0,.99,-.02]),part(rod(.1135,.1085,.018,30),'#e0382c',[0,.962,-.02]),[...Array(7)].map((_,i)=>part(ball,'#ffffff',[Math.cos(i/7*TAU)*.066,1.052,-.02+Math.sin(i/7*TAU)*.066],[0,0,0],[.064,.058,.064])),part(ball,'#ffffff',[0,1.08,-.02],[0,0,0],[.085,.06,.085])]);
function chef(p){const st=p.st;let shirts=[];st.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&/^top/.test(o.material.name))shirts.push(o)});for(const o of shirts){const g=o.geometry.clone(),a=g.attributes.position=g.attributes.position.clone(),n=g.attributes.normal,l=new THREE.Vector3(),q=new THREE.Vector3();for(let i=0;i<a.count;i++){l.fromBufferAttribute(a,i);q.fromBufferAttribute(n,i);l.addScaledVector(q,.006);a.setXYZ(i,l.x,l.y,l.z)}const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,arm=new Float32Array(a.count);for(let i=0;i<a.count;i++)for(let k=0;k<4;k++)if(/Arm|Hand/.test(o.skeleton.bones[si.getComponent(i,k)].name))arm[i]+=sw.getComponent(i,k);g.setAttribute('arm',new THREE.BufferAttribute(arm,1));const m=new THREE.SkinnedMesh(g,apronM);m.bind(o.skeleton,o.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;o.parent.add(m)}
  const skin=st.skin,i=skin.skeleton.bones.indexOf(st.bones.Head),hat=new THREE.Mesh(toqueG,matte({roughness:.85}));hat.castShadow=true;hat.matrixAutoUpdate=false;hat.matrix.copy(skin.skeleton.boneInverses[i]).multiply(skin.bindMatrix).multiply(new THREE.Matrix4().makeRotationX(-.08));hat.frustumCulled=false;st.bones.Head.add(hat)}
// the counter hides the classmates' shadows, so they are not worked out
const plain=p=>{p.st.root.traverse(o=>{if(o.isMesh)o.castShadow=false});return p};
let cook=null,buddy=null,boss=null;const crowd=[];
const FEET={legL:{at:[.1,.068,-.01],out:10},legR:{at:[-.1,.068,-.02],out:10}};
const wait=(P,t,s,m)=>K.build(P,{hip:[Math.sin(t*.8+s)*.008,-.014+Math.sin(t*2+s)*.002,0],hips:[2,0,0],chest:[4+(1-m)*8,Math.sin(t*.6+s)*4,0],head:[2+(1-m)*6,Math.sin(t*.7+s*2)*9,Math.sin(t*.5+s)*3],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:m<.35?{u:[-.6,-.7,.1],f:[.3,-.35,.6]}:{u:[-.4,-.9,.1],f:[-.2,-.8,.5]},...FEET});
const impatient=(P,t)=>K.build(P,{hip:[0,-.015,0],hips:[2,0,0],chest:[2,Math.sin(t*3)*5,0],head:[6,Math.sin(t*3)*12,0],armL:{u:[.65,-.7,.1],f:[-.35,-.5,.45]},armR:{u:[-.65,-.7,.1],f:[.35,-.5,.45]},legL:{at:[.1,.068+Math.max(0,Math.sin(t*12))*.03,.02],pitch:-14*Math.max(0,Math.sin(t*12))},legR:{at:[-.1,.068,-.02],out:12}});
const carry=P=>K.build(P,{hips:[2,0,0],chest:[-4,0,0],head:[0,0,0],armL:{u:[.45,-.72,.5],f:[-.05,.02,1]},armR:{u:[-.45,-.72,.5],f:[.05,.02,1]},...FEET});
const point=P=>K.build(P,{hips:[2,0,0],chest:[2,0,0],head:[-6,0,0],armL:{u:[.4,-.9,.1],f:[.2,-.8,.5]},armR:{u:[-.35,-.2,.9],f:[-.05,.35,.95]},...FEET});
/* Working at a table. The hands are put at a place above the table top and the arms are bent to reach it, so they never sink in.
   The body is posed first, because the shoulders move with it. g: how the chef stands, x, z: where the pointer is */
const LU=.1125,LF=.0999,sh=V(),el=V(),to=V(),pole=V();
function reachTo(c,name,at){c.st.bones[name].getWorldPosition(sh);to.copy(at).sub(sh).divideScalar(SIZE);const n=Math.min(to.length(),(LU+LF)*.985);to.normalize();const x=(LU*LU-LF*LF+n*n)/(2*n),h=Math.sqrt(Math.max(0,LU*LU-x*x));
  pole.set(name[0]==='L'?1:-1,.12,-.45);pole.addScaledVector(to,-pole.dot(to)).normalize();el.copy(to).multiplyScalar(x).addScaledVector(pole,h);return{u:el.toArray(),f:to.multiplyScalar(n).sub(el).toArray()}}
function work(c,t,x,z,busy,X,Z){const o={hip:[x*.05,-.02,.02],hips:[8,-x*8,0],chest:[15+z*5,-x*14,0],head:[9+z*8,-x*16,0],armL:{u:[.5,-.6,.5],f:[0,0,1]},armR:{u:[-.5,-.6,.5],f:[0,0,1]},...FEET};show(c,K.build(c.P,o),X,Z,0);c.st.root.updateMatrixWorld(true);
  const y=TOP+HANDS,s=Math.sin(t*14)*.018*busy;o.armL=reachTo(c,'LeftArm',V(X+.25+x*.06,y,Z+.33));o.armR=reachTo(c,'RightArm',V(X-.25+x*.1+s,y+.012+Math.cos(t*14)*.012*busy,Z+.34));K.put(K.build(c.P,o),c.st.bones)}
const HANDS=.158;
const write=(P,t)=>K.build(P,{hip:[0,-.015,0],hips:[3,0,0],chest:[8,0,0],head:[20,0,0],armL:{u:[.35,-.75,.45],f:[-.3,.25,.85]},armR:{u:[-.35,-.75,.45],f:[.32+Math.sin(t*22)*.05,.28+Math.cos(t*17)*.04,.8]},...FEET});

/* ---------- sound ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.lunchMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.42;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const run=(l,d,len,v,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
const SOUND={arrive:()=>run([988,784],.11,.3,.13,'sine'),write:()=>{for(let i=0;i<7;i++)hiss(3200,2400,.05,.09,2,i*.13)},ticket:()=>{hiss(1800,900,.09,.22);tone(880,880,.1,.08,'triangle',.04)},sauce:()=>hiss(340,220,.12,.2,1.5),cheese:()=>hiss(4200,3000,.07,.07,1),plop:()=>{tone(240,110,.07,.24);hiss(700,300,.05,.12)},pick:()=>tone(620,760,.05,.09,'triangle'),cannon:()=>{tone(160,50,.3,.45);hiss(900,200,.35,.45,.6)},go:()=>hiss(900,1900,.09,.07,.8),
  oven:()=>{tone(110,70,.18,.3);hiss(260,140,.24,.24)},out:()=>{hiss(3400,5200,.4,.12,.7);tone(140,180,.1,.18)},ding:()=>{tone(1568,1560,.7,.2);tone(2349,2340,.5,.07)},smoke:()=>{for(let i=0;i<3;i++)tone(740,730,.12,.1,'square',i*.2)},burnt:()=>{for(let i=0;i<4;i++)tone(980,960,.11,.13,'square',i*.17)},cut:()=>{hiss(1400,3800,.16,.2,.8);tone(190,120,.08,.22,'sine',.13)},side:()=>{tone(420,300,.07,.18,'triangle');hiss(900,500,.05,.1)},
  A:()=>run([659,784,988,1319],.08,.24,.14),B:()=>run([659,784,988],.09,.2,.12),C:()=>run([587,587],.12,.16,.11),D:()=>run([440,370],.14,.22,.12),F:()=>run([330,262,196],.16,.3,.16,'sawtooth'),lost:()=>{tone(300,90,.45,.25,'sawtooth');hiss(500,150,.3,.18)},grumble:()=>{tone(150,110,.22,.2,'sawtooth');tone(130,95,.22,.16,'sawtooth',.2)},period:()=>{for(let i=0;i<9;i++)tone(i%2?1320:1480,i%2?1300:1460,.08,.06,'square',i*.055)},fight:()=>{run([392,523,392,523,659],.1,.14,.15,'square')},throw:()=>hiss(500,1500,.3,.08,1.2),bat:()=>{tone(500,900,.08,.2,'triangle');hiss(1600,700,.07,.2)},splat:()=>{hiss(500,130,.28,.45,.7);tone(150,60,.14,.25)},wipe:()=>hiss(1200,2600,.18,.14,1.4),full:()=>run([200,170],.1,.12,.16,'square'),perk:()=>run([523,659,784,1047],.06,.2,.13),over:()=>run([392,330,262,196],.2,.35,.18)};
const last={},sound=(k,gap=30)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.lunchMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a bouncy kitchen tune, played a little ahead of time. It gets faster with every period, and faster still when someone is about to leave
let beatAt=0,beat=0;const CH=[[0,4,7,9],[-3,0,4,7],[5,9,12,14],[7,11,14,17]],hz=n=>196*2**(n/12);
function music(G){if(!AC||muted||paused||G.phase!=='serve')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const hurry=G.folk.some(f=>f.state!=='out'&&f.mood<.25),len=60/(112+Math.min(8,G.period)*6+(hurry?18:0))/2;
  while(beatAt<AC.currentTime+.12){const i=beat%16,bar=Math.floor(beat/16)%8,c=CH[[0,1,2,3,0,1,3,0][bar]],sw=i%2?len*.28:0,d=beatAt-AC.currentTime+sw;if(i%4===0)tone(hz(c[0]-12),hz(c[0]-12),len*1.5,.22,'triangle',d,tune);if(i%4===2)tone(hz(c[2]-12),hz(c[2]-12),len*1.2,.16,'triangle',d,tune);if(i%2)hiss(6200,5200,.035,.05,1,d,tune);if(i%8===4)hiss(1700,900,.08,.1,.8,d,tune);
    if(i%4===2)for(const n of c.slice(1))tone(hz(n+12),hz(n+12),len*.5,.035,'square',d,tune);const r=Math.sin((beat%64)*12.9898)*43758.5453,u=r-Math.floor(r);if(u>.42)tone(hz(c[Math.floor(u*97)%4]+(i>9?24:12)),hz(c[Math.floor(u*97)%4]+(i>9?24:12)),len*.95,.07,'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- pictures of things for tickets and cards, taken from the models ---------- */
const PICS={};function photo(k,g,m=solid,tilt=.9){const s=new THREE.Scene(),o=new THREE.Mesh(g,m);g.computeBoundingSphere();const b=g.boundingSphere,c=new THREE.OrthographicCamera(-b.radius,b.radius,b.radius,-b.radius,.01,10);s.add(o,new THREE.HemisphereLight('#ffffff','#c9a98a',2.4));const l=new THREE.DirectionalLight('#fff',2.2);l.position.set(-1,3,2);s.add(l);c.position.copy(b.center).add(V(.25,Math.sin(tilt)*3,Math.cos(tilt)*3));c.lookAt(b.center);R.render(s,c);PICS[k]=R.domElement.toDataURL()}
function photos(){R.setPixelRatio(1);R.setSize(112,112,false);R.setClearColor(0,0);for(const k in pieceG)photo(k,pieceG[k],solid,1.15);for(const k in sideG)photo(k,sideG[k],solid,.35);
  photo('oven',ovenG,shiny,.25);photo('ladle',ladleG,shiny,.5);photo('cannon',cannonG,shiny,.4);photo('bell',keepG,shiny,.4);photo('radio',radioG.clone().rotateY(Math.PI),shiny,.2);photo('laser',join([cutterG,part(cube,'#ff3b2e',[0,.0,0],[0,0,0],[.6,.012,.012])]),shiny,.35);photo('twin',join([pieceG.pep.clone().translate(-.06,.05,-.05),pieceG.pep.clone().translate(.07,0,.06)]),solid,.95);photo('tray',join([trayG,sideG.milk.clone().translate(-.16,.04,0),sideG.apple.clone().translate(.08,.04,-.05),sideG.cookie.clone().translate(.13,.04,.11)]),shiny,.6);photo('buddy',toqueG,solid,.2);
  const h=new THREE.Shape();h.moveTo(0,-.5);h.bezierCurveTo(-.9,.1,-.5,.7,0,.3);h.bezierCurveTo(.5,.7,.9,.1,0,-.5);photo('heart',part(new THREE.ExtrudeGeometry(h,{depth:.16,bevelThickness:.06,bevelSize:.05,bevelSegments:3}),'#ff5a4d'),shiny,.1)}

/* ---------- the screen on top ---------- */
const HEART='<path d="M24 42C7 30 3 21 6 13c4-8 14-7 18 1 4-8 14-9 18-1 3 8-1 17-18 29z"/>',shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
const mood=m=>m>.55?'#2ea35a':m>.28?'#f0a020':'#e23b2e',meter=m=>`<i><u style="width:${Math.round(clamp(m)*100)}%;background:${mood(m)}"></u></i>`;
let banner=0,best=0,station='line',tool=null,press=null,ptr={x:0,y:0,on:false},lastGrade=0,hintOn='';
function say(a,b){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b||'';$('banner').classList.add('on');banner=b?2.5:1.5}
const NAV={line:'Counter',build:'Build',bake:'Ovens',finish:'Finish'};
$('nav').innerHTML=STATIONS.map((s,i)=>`<button data-s="${s}"><kbd>${i+1}</kbd>${NAV[s]}<em hidden></em></button>`).join('');
const halfPic=at=>`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#f1e3c0"/><path d="${at==='left'?'M20 3a17 17 0 0 0 0 34z':at==='right'?'M20 3a17 17 0 0 1 0 34z':'M20 3a17 17 0 1 0 .01 0z'}" fill="#e2661f"/><circle cx="20" cy="20" r="17" fill="none" stroke="#a8672c" stroke-width="3"/>${at==='all'?'':'<path d="M20 3v34" stroke="#a8672c" stroke-width="2"/>'}</svg>`;
const cutPic=n=>`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#ffd977" stroke="#a8672c" stroke-width="3"/>${[...Array(n/2)].map((_,i)=>{const a=i/n*TAU+Math.PI/2;return`<path d="M${20-Math.cos(a)*17} ${20-Math.sin(a)*17}L${20+Math.cos(a)*17} ${20+Math.sin(a)*17}" stroke="#7a4218" stroke-width="2.4"/>`}).join('')}</svg>`;
const bakePic=k=>`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#${doneness(BAKES[k].t).getHexString()}" stroke="rgba(0,0,0,.25)" stroke-width="2"/></svg>`;
const sideWord={all:'all over',left:'left half',right:'right half'};
function ticketHTML(t){const o=t.order,s=station;return`<h3>${t.f.boss?'Principal':'Order '+t.num}${t.f.boss?'<span>Double points</span>':''}</h3>
<div class="${s==='build'?'now':''}"><span class="sw" style="background:${SAUCES[o.sauce].c}"></span>${SAUCES[o.sauce].n} sauce + cheese</div>${o.tops.map(w=>`<div class="${s==='build'?'now':''}"><img src="${PICS[w.k]}" alt=""><b>${w.n}</b><span>${TOPS[w.k].n}<br>${sideWord[w.at]}</span>${halfPic(w.at)}</div>`).join('')}
<div class="${s==='bake'?'now':''}">${bakePic(o.bake)}${BAKES[o.bake].n} bake</div><div class="${s==='finish'?'now':''}">${cutPic(o.cut)}${o.cut} slices</div><div class="sides ${s==='finish'?'now':''}">${o.sides.map(k=>`<img src="${PICS[k]}" alt="${SIDES[k].n}">`).join('')}</div>`}
const focusTicket=()=>station==='build'?G.build&&G.build.ticket:station==='finish'?G.rack[0]&&G.rack[0].ticket:null;
const bubs=[...Array(SPOTS)].map((_,i)=>{const b=document.createElement('button');b.className='bub';b.hidden=true;b.onclick=()=>{const f=G.folk.find(f=>f.spot===i);if(f)tapPerson(f)};$('bubs').append(b);return b}),dials=OVEN.map((_,i)=>{const b=document.createElement('button');b.className='dial';b.hidden=true;b.onclick=()=>G.takeOut(i);$('dials').append(b);return b});
const BAR=`linear-gradient(90deg,${DONE.map(([t,c])=>`#${c.getHexString()} ${(t/BURNT*100).toFixed(1)}%`)})`,pct=t=>(clamp(t/BURNT)*100).toFixed(1)+'%';
const pv=V(),onScreen=(x,y,z)=>{pv.set(x,y,z).project(camera);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
function hint(){if(!G||G.phase!=='serve')return'';const first=G.fed<1;if(G.fight>0)return'Food fight! Tap the flying food before it hits you.';if(G.splats.length)return'Tap the splat twice to wipe it off.';
  if(station==='line'){if(G.folk.some(f=>f.state==='ask'))return first?'Tap your classmate to take the order.':'';if(first&&G.tickets.some(t=>t.state==='new'))return'Got it. Now go to Build.';return''}
  if(station==='build'){const p=G.build;if(!p)return G.tickets.length?'Nothing to build. Check the ovens or the counter.':'Take an order at the counter first.';if(!first)return G.ovens.includes(null)?'':'All ovens are full.';if(covered(p.sauce)<.85)return tool&&SAUCES[tool]?'Hold and drag to spread the sauce to the edge.':'Pick up the sauce on the ticket.';if(covered(p.cheese)<.85)return'Now sprinkle cheese the same way.';const w=p.ticket.order.tops.find(w=>p.tops.filter(q=>q.k===w.k).length<w.n);return w?`Tap to drop ${w.n} × ${TOPS[w.k].n.toLowerCase()}, ${sideWord[w.at]}. Spread them out.`:'Looks good. Into the oven!'}
  if(station==='bake'){if(!G.ovens.some(Boolean))return G.rack.length?'Now slice it at Finish.':'The ovens are empty.';return first||G.period===1&&G.fed<3?'Take it out when the arrow reaches the green box. Build the next one while you wait.':''}
  const p=G.rack[0];if(!p)return'Take a pizza out of the oven first.';if(!first&&G.period>1)return'';const m=p.ticket.order.cut/2;if(p.cuts.length<m)return`Drag straight across to cut, ${m} times. Go from mark to mark.`;return G.perks.tray||p.ticket.order.sides.every(s=>p.sides.includes(s))?'Serve it!':'Add the sides on the ticket to the tray.'}
function hud(dt){set('hp',G.hp,v=>{$('hearts').innerHTML=Array.from({length:HEARTS},(_,i)=>`<svg viewBox="0 0 48 48" class="${i<v?'':'off'}">${HEART}</svg>`).join('');$('hearts').setAttribute('aria-label',v+' hearts left')});set('score',G.score,v=>$('score').textContent=v);set('per',G.period+'/'+(G.left+G.folk.filter(f=>f.state!=='out').length),()=>$('per').innerHTML=`Lunch ${G.period}<br>${G.left+G.folk.filter(f=>f.state!=='out').length} to feed`);
  const foc=focusTicket(),WORD={new:'to build',bake:'in oven',finish:'to finish'};
  set('strip',G.tickets.map(t=>t.id+t.state+Math.round(t.f.mood*25)).join()+(foc&&foc.id),()=>{$('strip').innerHTML=G.tickets.map(t=>`<button class="tk ${t===foc?'on':''} ${t.f.boss?'boss':''}" data-t="${t.id}"><b>${t.f.boss?'P':t.num}</b><small>${WORD[t.state]}</small>${meter(t.f.mood)}</button>`).join('')});
  set('card',foc?foc.id+station:'',v=>{$('card').hidden=!v;if(v)$('card').innerHTML=ticketHTML(foc);lens()});
  const count={line:G.folk.filter(f=>f.state==='ask').length,build:0,bake:G.ovens.filter(p=>p&&p.bake>=BAKES[p.ticket.order.bake].t-1.5).length,finish:G.rack.length};set('nav',station+JSON.stringify(count),()=>{for(const b of $('nav').children){const k=b.dataset.s,e=b.querySelector('em');b.classList.toggle('on',k===station);e.hidden=!count[k];e.textContent=count[k]||'';e.classList.toggle('hot',k==='bake')}});
  const p=G.build,q=G.rack[0],full=p&&!G.ovens.includes(null),doIt=station==='build'&&p?[full?'Ovens full':'To the oven',!full&&(p.tops.length>0||covered(p.sauce)>0),true]:station==='finish'&&q?['Serve',q.cuts.length>=q.ticket.order.cut/2,false]:null;set('act',JSON.stringify(doIt),()=>{$('act').hidden=!doIt;if(doIt){$('do').textContent=doIt[0];$('do').disabled=!doIt[1];$('scrap').hidden=!doIt[2]||!doIt[1]&&!full}});
  set('hint',hint(),v=>{$('hint').hidden=!v;$('hint').textContent=v;$('hint').classList.toggle('wide',!doIt)});set('hintAt',station==='bake',v=>$('hint').classList.toggle('aside',v));
  bubs.forEach((b,i)=>{const f=station==='line'&&G.folk.find(f=>f.spot===i&&(f.state==='ask'||f.state==='wait'||f.state==='tell'));set('bh'+i,!f,v=>b.hidden=v);if(!f)return;const[x,y]=onScreen(spotX(i),f.boss?2.02:1.78,BACK);b.style.transform=`translate(${x.toFixed(1)}px,${Math.max(y,128).toFixed(1)}px)`;set('b'+i,f.id+f.state+Math.round(f.mood*30),()=>{b.className='bub '+(f.state==='ask'?'ask':'')+(f.mood<.28?' low':'');b.innerHTML=(f.state==='ask'?'Order!':f.state==='tell'?'...':f.boss?'Principal':'Order '+f.ticket.num)+meter(f.mood)})});
  dials.forEach((b,i)=>{const p=station==='bake'&&G.ovens[i];set('dh'+i,!p,v=>b.hidden=v);if(!p)return;const want=BAKES[p.ticket.order.bake],T=want.t,side=i>2&&camera.aspect>.8?(i>3?1:-1):0,[x,y]=onScreen(OVEN[i][0]+side*.52,OVEN[i][1]+(i<3?-.05:side?.4:.74),KZ-.43),wide=(onScreen(OVEN[i][0]+.47,OVEN[i][1],KZ-.43)[0]-onScreen(OVEN[i][0]-.47,OVEN[i][1],KZ-.43)[0]);
    // under the lower ovens; beside the upper ones, or above them on a tall screen
    b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${side?side>0?'0':'-100%':'-50%'},${i<3?'0':side?'-50%':'-100%'})`;b.style.width=Math.round(wide)+'px';const g=Math.abs(p.bake-T)<=1.2,late=p.bake>T+1.2;
    set('d'+i,p.ticket.id+p.bake.toFixed(1),()=>{b.className='dial '+(g?'good':late?'bad':'');b.innerHTML=`<b>${p.ticket.f.boss?'Principal':'Order '+p.ticket.num}<em>${want.n}</em></b><span class="bar" style="background:${BAR}"><u style="left:${pct(T-1.2)};width:${pct(2.4)}"></u><s style="left:${pct(p.bake)}"></s></span><small>${g?'Take it out!':p.bake>=22.5?'Burnt!':late?'Too long: '+LEVEL(p.bake).toLowerCase():'Now: '+LEVEL(p.bake).toLowerCase()}</small>`;b.setAttribute('aria-label','Take out pizza '+p.ticket.num)})});
  const sp=G.splats.map(s=>s.id+':'+s.n).join();set('splats',sp,()=>{$('splats').innerHTML=G.splats.map(s=>`<button class="splat ${s.n<2?'half':''}" data-f="${s.id}" aria-label="Wipe off" style="left:${s.x*100}%;top:${s.y*100}%"><svg viewBox="0 0 200 200" style="transform:rotate(${s.r}rad)">${BLOB[s.k]}</svg></button>`).join('')});
  if(lastGrade>0&&(lastGrade-=dt)<=0)$('grade').classList.remove('on');if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
const blob=(c,d)=>{let p='<circle cx="100" cy="100" r="54"/>';for(let i=0;i<13;i++){const a=i/13*TAU,r=52+(i*37)%34,q=9+(i*5)%9,X=100+Math.cos(a)*r,Y=100+Math.sin(a)*r;p+=`<circle cx="${X}" cy="${Y}" r="${q}"/><path d="M100 100L${X} ${Y}" stroke="${c}" stroke-width="${q*1.5}" stroke-linecap="round"/>`}return`<g fill="${c}">${p}<circle cx="18" cy="52" r="7"/><circle cx="184" cy="150" r="9"/></g><ellipse cx="80" cy="76" rx="20" ry="10" fill="${d}" transform="rotate(-28 80 76)"/><ellipse cx="124" cy="124" rx="12" ry="6" fill="${d}"/>`},BLOB=[blob('#d63a1e','#f58a6a'),blob('#6a3d22','#a8744c'),blob('#f6d84c','#fff3a8')];
function gradeCard(e){const g=e.g,row=(n,v)=>`<p>${n} <b>${letter(v)}</b></p>`;$('grade').innerHTML=`<div class="L">${g.letter}</div><strong>${e.f.boss?'Principal':'Order '+e.f.ticket.num}</strong>${row('Build',g.build)}${row('Bake',g.bake)}${row('Slices',g.cut)}${row('Sides',g.tray)}<strong>+${e.pts}${e.streak>1?` &nbsp;${e.streak} in a row`:''}</strong>`;$('grade').classList.add('on');lastGrade=3.4}

/* ---------- what the rules say happened ---------- */
let shake=0,orderAt=0,served=null;const flash=()=>{$('hurt').classList.remove('on');void $('hurt').offsetWidth;$('hurt').classList.add('on')};
const BACK=1.06;   // where classmates stand, clear of the counter
const spotX=i=>(2-i)*(wide?1.0:.8),tableAt=s=>[AT[s],TOP+.035,KZ];
function happened(e){const c=(s,x,y)=>[AT[s]+x*PR,TOP+.06,KZ-y*PR];switch(e.k){
  case'arrive':sound('arrive',200);break;case'period':{const m=['','Fresh today: olives and 8 slices','Fresh today: pineapple, garlic sauce and juice','Fresh today: tater tots and fries'][e.p-1];layBins(G.menu());say(e.p===1?'Lunch is open':'Lunch '+e.p,m||(e.p===1?'':'Faster now'));sound('period');break}
  case'write':sound('write');break;case'ticket':sound('ticket');break;case'spread':sound(e.s==='cheese'?'cheese':'sauce',e.s==='cheese'?70:120);break;
  case'cannon':smear(G.build,'cheese',0,0,1);smear(G.build,'cheese',.1,.1,.9);for(let i=0;i<60;i++)crumb(AT.build+J(.8),TOP+.5,KZ+J(.8),'#ffd95c',.8,.04);shake=.3;sound('cannon');break;
  case'plop':{const[x,y,z]=c('build',e.x,e.y);for(let i=0;i<3;i++)puff(x,y,z,'#ffffff',.09,.25,.25,.1,.4);sound('plop',25);break}
  case'scrap':sound('splat');break;case'oven':sound('oven');break;case'full':say('No room','');sound('full',300);break;
  case'out':{const[x,y]=OVEN[e.i];for(let i=0;i<8;i++)puff(x+J(.6),y+.5,KZ-.2,'#ffffff',.4,.7,.25,.5,.45);sound('out');break}
  case'ding':sound('ding');break;case'smoke':sound('smoke');break;case'burnt':sound('burnt');say('Burnt!','');break;
  case'cut':sound('cut');for(let i=0;i<10;i++)crumb(AT.finish+J(.8),TOP+.08,KZ+J(.8),any(['#dd9a45','#ffd95c']),.6,.022);break;case'side':sound(e.on?'side':'pick');break;
  case'served':gradeCard(e);sound(e.g.letter[0]);go('line');say(e.g.letter==='F'?'Sent back!':e.f.boss&&e.g.all>.78?'The principal loved it':e.g.letter==='A+'?'Perfect lunch':'',{raw:'It was still raw',burnt:'It was burnt',bare:'Too little on it'}[e.g.why]||'');if(!$('banner').firstChild.textContent)$('banner').classList.remove('on');if(e.f.glad)for(let i=0;i<14;i++)crumb(spotX(e.f.spot)+J(.7),1.7+J(.5),.7,any(PAINT),1.4,.045,.95);break;
  case'grumble':sound('grumble',400);break;case'lost':flash();shake=.35;sound('lost');if(e.why==='left')say(e.f.boss?'The principal left':'A classmate left hungry','');break;
  case'fight':say('Food fight!','Tap the flying food away');sound('fight');break;case'throw':sound('throw',80);break;case'splat':sound('splat');shake=.3;break;case'bat':{const f=fly.find(q=>q.id===e.f.id);if(f){for(let i=0;i<16;i++)crumb(f.m.position.x,f.m.position.y,f.m.position.z,FOOD[e.f.k],1.2,.05,0);}sound('bat');break}case'wipe':case'rub':sound('wipe');break;
  case'perk':sound('perk');break;case'pick':offer();break;case'over':sound('over');finish();break}}
function offer(){sound('perk');say('','');$('banner').classList.remove('on');setTimeout(()=>{if(G.phase!=='pick')return;$('pick').hidden=false;$('cards').innerHTML=G.offer.map((k,i)=>`<button data-k="${k}"><img src="${PICS[k]}" alt=""><b>${PERKS[k].n}</b><span>${PERKS[k].d}</span></button>`).join('')},700)}
$('cards').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.k)};
function choose(k){if(!G.choose(k))return;$('pick').hidden=true;sound('perk');if(k==='oven')ovens[G.ovens.length-1].visible=true;cannon.visible=!!G.perks.cannon;radio.visible=!!G.perks.radio;keepers.forEach((m,i)=>m.visible=!!G.perks.bell&&i<G.ovens.length);if(k==='bell'||k==='oven')keepers.forEach((m,i)=>m.visible=!!G.perks.bell&&i<G.ovens.length);if(k==='buddy'&&!buddy){buddy={loading:true};person({...somebody(),hat:null}).then(p=>{buddy=p;const l=somebody();return p.st.set({...l,top:{m:'tee',c:{main:'#2aa39c',trim:'#ffffff'}},hat:{m:'beanie',c:{main:'#ffffff',trim:'#ffffff'}}}).then(()=>chef(p))}).catch(()=>{buddy=null})}go('line');focus()}
function finish(){const info=`Lunch ${G.period}, ${G.fed} ${G.fed===1?'tray':'trays'} served`,better=G.score>best;if(!HOST&&better)try{localStorage.lunchBest=G.score}catch(e){}
  setTimeout(()=>{$('end').hidden=false;$('endscore').textContent=G.score+' points';$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best}`:info;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},900);if(HOST&&HOST.end)try{HOST.end(G.score)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(G.score,info)}catch(e){}},3600)}

/* ---------- controls: pick something up by tapping it, then tap or drag on the pizza ---------- */
let paused=false,G=null,title=true;
function go(s){if(station===s)return;station=s;press=null;tool=s==='build'?tool:null;sound('go');slide=.16;aim()}
const tapPerson=f=>{if(f.state==='ask'&&G.take(f.id))orderAt=f.spot;else if(f.ticket){const t=f.ticket;go(t.state==='new'?'build':t.state)}};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.s)};const openTicket=e=>{const b=e.target.closest('button'),t=b&&G.tickets.find(t=>t.id===+b.dataset.t);if(!t||paused||e.type==='click'&&e.detail)return;if(t.state==='new')G.pickTicket(t.id);go(t.state==='new'?'build':t.state)};$('strip').onpointerdown=openTicket;$('strip').onclick=openTicket;   // the click is for the keyboard
$('splats').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)G.bat(+b.dataset.f)});
const act=()=>{if(station==='build')G.toOven();else if(station==='finish'){const q=G.rack[0];if(q&&q.cuts.length>=q.ticket.order.cut/2){served=q;G.serve()}}};$('do').onclick=()=>{act();$('do').blur()};$('scrap').onclick=()=>{const p=G.build;if(G.scrap())dropView(p);$('scrap').blur()};
const ray=new THREE.Raycaster(),flat=new THREE.Plane(V(0,1,0),-(TOP+.05)),hit=V();
function spotAt(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);return ray.ray.intersectPlane(flat,hit)?{x:(hit.x-AT[station])/PR,y:-(hit.z-KZ)/PR,wx:hit.x-AT[station],wz:hit.z-KZ}:null}
const binAt=q=>{let b=null;for(const k in bins){const o=bins[k];if(o.station!==station||!o.g.visible)continue;const d=Math.max(Math.abs(o.x-q.wx)/.19/o.size,Math.abs(o.z+.02-q.wz)/.21);if(d<1&&(!b||d<b[1]))b=[o,d]}return b&&b[0]};
const view=$('view');view.addEventListener('contextmenu',e=>e.preventDefault());
// a stroke or a cut belongs to the pizza it began on. If that one goes away, the next one must not get it
const pizza=()=>(station==='build'?G.build:G.rack[0])||null,letGo=()=>{if(press&&press.p!==pizza())press=null;return!press};
function stroke(q){if(!tool||TOPS[tool]||!G.build)return;const a=press.last||q,n=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)/.12));if(tool==='cheese'&&G.perks.cannon){G.spread('cheese',0,0);return}
  for(let i=1;i<=n;i++){const x=mix(a.x,q.x,i/n),y=mix(a.y,q.y,i/n);if(Math.hypot(x,y)>1.05)continue;const r=G.brush(tool);G.spread(tool,x,y);smear(G.build,tool,x,y,r);if(tool==='cheese'&&Math.random()<.7)crumb(AT.build+x*PR+J(.1),TOP+.2,KZ-y*PR+J(.1),'#ffd95c',.25,.035)}press.last=q}
view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(title||paused||G.phase!=='serve'||press)return;ptr={x:e.clientX,y:e.clientY,on:true};
  for(const f of fly){const[x,y]=onScreen(f.m.position.x,f.m.position.y,f.m.position.z);if(Math.hypot(x-e.clientX,y-e.clientY)<Math.max(56,innerHeight*.12)){G.bat(f.id);return}}
  if(station==='line'){const f=G.folk.filter(f=>f.state!=='in'&&f.state!=='out').map(f=>[f,Math.abs(onScreen(spotX(f.spot),1.2,BACK)[0]-e.clientX)]).sort((a,b)=>a[1]-b[1])[0];if(f&&f[1]<innerWidth*.09+12)tapPerson(f[0]);return}
  if(station==='bake'){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);const p=ray.ray.intersectPlane(new THREE.Plane(V(0,0,1),-(KZ-.42)),hit);if(p)OVEN.forEach(([x,y],i)=>{if(i<G.ovens.length&&Math.abs(p.x-x)<.5&&p.y>y&&p.y<y+.92)G.takeOut(i)});return}
  const q=spotAt(e);if(!q)return;const b=binAt(q);if(b){if(station==='build'){tool=tool===b.k&&TOPS[b.k]?tool:b.k;sound('pick');b.lift=1}else{G.side(b.k);b.lift=1}return}
  if(station==='build'){if(!tool||!G.build)return;if(TOPS[tool])G.drop(tool,q.x,q.y);else{press={id:e.pointerId,p:pizza(),last:null};stroke(q)}}
  else if(G.rack[0]&&Math.hypot(q.x,q.y)<1.7)press={id:e.pointerId,p:pizza(),from:q,to:q}});
addEventListener('pointermove',e=>{ptr={x:e.clientX,y:e.clientY,on:e.pointerType==='mouse'||!!press};if(!press||e.pointerId!==press.id||title||letGo())return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const m of l.length?l:[e]){const q=spotAt(m);if(!q)continue;if(station==='build')stroke(q);else press.to=q}});
const up=e=>{if(press&&e.pointerId===press.id&&!letGo()){if(station==='finish'&&press.from&&e.type==='pointerup'){const a=press.from,b=press.to;G.cut(a.x,a.y,b.x,b.y)}press=null}if(e.pointerType!=='mouse')ptr.on=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const c=e.code;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled){e.preventDefault();$('go').click()}return}
  if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(!G)return;
  const n=+c.replace('Digit','').replace('Numpad','');if(G.phase==='pick'){if(!$('pick').hidden&&G.offer[n-1])choose(G.offer[n-1]);return}if(G.phase!=='serve')return;
  if(n>=1&&n<=4)go(STATIONS[n-1]);else if(c==='ArrowRight'||c==='KeyD')go(STATIONS[(STATIONS.indexOf(station)+1)%4]);else if(c==='ArrowLeft'||c==='KeyA')go(STATIONS[(STATIONS.indexOf(station)+3)%4]);else if(c==='Space'){e.preventDefault();act()}});
addEventListener('blur',()=>{press=null;if(G&&G.phase==='serve'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='serve'&&!title)pause(true)});
$('go').onclick=begin;$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&(!G||G.phase!=='serve'||title))return;paused=on;press=null;$('paused').hidden=!on;if(!on)focus()}

/* ---------- drawing one moment ---------- */
const FOOD=['#d63a1e','#8a5a32','#f6d84c'],foodG=[part(ball,FOOD[0],[0,0,0],[0,0,0],[.13,.115,.13]),join([part(ball,'#c98d52',[0,0,0],[0,0,0],[.17,.09,.1]),part(ball,'#e6b87b',[0,.03,0],[0,0,0],[.14,.075,.08])]),join([part(rod(.13,.09,.14,18),'#ffffff'),part(ball,FOOD[2],[0,.07,0],[0,0,0],[.12,.08,.12])])],fly=[];
let slide=0;const eye=V(),look=V();
function cam(){const tall=camera.aspect<.8,mid=camera.aspect<1.35;if(title){eye.set(1.35,1.75,KZ+2.7*(tall?1.5:1));look.set(tall?0:.12,1.16,KZ-.7);camera.fov=40;return}
  if(station==='line'){const half=2*(wide?1:.8)+.62,z=-8;eye.set(0,3.1,z);look.set(0,tall?.9:1.42,.85);camera.fov=clamp(2*Math.atan(half/(Math.hypot(.85-z,1.1))/camera.aspect)*180/Math.PI,19,62)}
  else if(station==='bake'){const up=G.ovens.length>3;eye.set(AT.bake,up?2.05:1.75,KZ+(tall?4.6:3.1));look.set(AT.bake,up?1.42:1.12,KZ-.6);camera.fov=clamp(2*Math.atan((tall?1.62:1.85)/(tall?5:3.6)/camera.aspect)*180/Math.PI,up?44:36,64)}
  else{const x=AT[station];if(wide){eye.set(x,2.9,KZ+1.72);look.set(x,.98,KZ-.13);camera.fov=mid?52:45}else{eye.set(x,3.5,KZ+2.35);look.set(x,.9,KZ+.52);camera.fov=clamp(2*Math.atan(.74/2.95/camera.aspect)*180/Math.PI,40,64)}}}
let shift=[0,0];
function lens(){const w=innerWidth,h=innerHeight,c=!$('card').hidden&&!title,small=w<=700;let dx=0,dy=0;if(!title){if(c&&!small)dx=Math.min(120,w*.08);dy=station==='line'?0:small?(c?$('card').getBoundingClientRect().bottom+8-h*.245:-h*.02):-22}shift=[dx,dy];camera.setViewOffset(w,h,-dx,-dy,w,h)}
function aim(){cam();camera.position.copy(eye);if(slide>0)camera.position.x+=slide*slide*18*(CALM?0:1);if(shake>0&&!CALM)camera.position.add(V(J(shake*.09),J(shake*.09),0));camera.lookAt(look);lens();camera.updateProjectionMatrix();
  const[x,z]=station==='line'&&!title?[0,0]:[title?0:AT[station],KZ];sun.target.position.set(x,.8,z);sun.position.set(x-2.2,6,z+(station==='line'&&!title?-3:3.2));cafe.visible=station==='line'&&!title;kitchen.visible=!cafe.visible;hemi.position.set(0,1,0)}
function show(p,pose,x,z,turn,y=0){p.st.root.visible=true;p.st.root.position.set(x,y,z);p.st.root.rotation.y=turn;K.put(pose,p.st.bones)}
function people(dt,t){const line=station==='line'&&!title;for(const c of[...crowd,boss])c.st.root.visible=false;
  // customers
  for(const f of G.folk){let c=f.body;if(!c){c=f.boss&&boss.free?boss:crowd.find(c=>c.free&&c.ready)||null;if(!c)continue;c.free=false;f.body=c;c.mix=0;c.ph=0;c.s=f.id*1.7;c.from=f.spot<2.5?1:-1;c.tray.visible=false}
    const X=spotX(f.spot),age=G.t-f.at;let x=X,z=BACK,turn=Math.PI,P;const speed=2.1;
    if(f.state==='in'){const k=clamp(age/1.05);x=X+c.from*(1-k)*3.2;z=BACK+(1-k)*.9;turn=c.from*-Math.PI/2+(k>.8?(k-.8)*5*(c.from>0?-1:1)*Math.PI/2:0);c.ph=(c.ph+K.gait(speed).f*dt)%1;P=K.run(c.P,{v:speed*(k>.9?.4:1),ph:c.ph,t})}
    else if(f.state==='out'){if(age<.95){P=f.glad?K.cheer(c.P,t,f.id%2?1:0):K.sad(c.P,t);if(f.glad)c.tray.visible=false}else{const k=age-.95;c.tray.visible=f.glad;x=X+c.from*k*3.2;z=BACK+Math.min(.8,k*1.6);turn=c.from*Math.PI/2;c.ph=(c.ph+K.gait(1.6).f*dt)%1;P=K.run(c.P,{v:1.6,ph:c.ph,t});if(f.glad)K.blendPart(P,carry(c.A),1,false)}}
    else{P=wait(c.P,t,c.s,f.mood);if(f.state==='ask')K.blend(P,point(c.A),.5+.5*Math.sin(t*3+c.s));c.mix+=((f.mood<.3?1:0)-c.mix)*(1-Math.exp(-dt*6));if(c.mix>.01)K.blend(P,impatient(c.A,t),c.mix)}
    if(line){show(c,P,x,z,turn,0)}}
  // someone who has left changes clothes and comes back as somebody else
  for(const c of crowd)if(!c.free&&!G.folk.some(f=>f.body===c)){c.free=true;c.ready=false;c.st.set(somebody(),breath).catch(()=>{}).then(()=>{plain(c);return programs(R,scene,camera,c.st.root)}).then(()=>{c.ready=true})}if(!G.folk.some(f=>f.body===boss))boss.free=true;
  // the chef
  const wr=G.writing;if(title){work(cook,t,Math.sin(t*1.3)*.35,-.6,1,0,KZ-.9);return}
  if(line){const x=wr&&!G.perks.buddy?spotX(wr.f.spot)+(wr.f.spot>2?.5:-.5):-(wide?2.5:1.95);cook.x=mix(cook.x??0,x,1-Math.exp(-dt*9));cook.ph=(cook.ph+dt*2.2)%1;const mv=Math.abs(x-cook.x);let P=wait(cook.P,t,0,1);if(wr&&!G.perks.buddy)P=write(cook.P,t);if(mv>.12)P=K.run(cook.P,{v:1.4,ph:cook.ph,t});show(cook,P,cook.x,-.82,mv>.12?Math.sign(x-cook.x)*Math.PI/2:0)}
  else if(station==='bake'){show(cook,wait(cook.P,t,0,1),AT.bake+2.05,KZ-.35,-.5);cook.st.root.visible=wide}
  else{const q=ptr.on?spotAt({clientX:ptr.x,clientY:ptr.y}):null,x=q?clamp(q.x,-1.3,1.3)*.6:0,z=q?clamp(q.y,-1,1):0;cook.wx=mix(cook.wx||0,x,1-Math.exp(-dt*12));work(cook,t,cook.wx,-z*.7,press?1:.15,AT[station]+cook.wx*.12,KZ-(wide?.9:.95))}
  if(buddy&&buddy.st){const v=line&&G.perks.buddy;buddy.st.root.visible=v;if(v){buddy.x=mix(buddy.x??2.5,wr?spotX(wr.f.spot)+(wr.f.spot>2?.5:-.5):wide?2.5:1.95,1-Math.exp(-dt*7));show(buddy,wr?write(buddy.P,t):wait(buddy.P,t,2,1),buddy.x,-.82,0)}}}
function food(dt,t){const live=new Set();const put=(p,x,y,z,s=1,rx=0)=>{live.add(p);const v=pizzaView(p);syncPizza(v,G.t);v.g.visible=true;v.g.position.set(x,y,z);v.g.scale.setScalar(s);v.g.rotation.set(rx,0,0);v.crust.castShadow=!rx;for(const m of v.pieces)m.castShadow=!rx;return v};for(const v of views.values())v.g.visible=false;
  if(G.build){if(station==='build')put(G.build,...tableAt('build'));else live.add(G.build)}
  G.ovens.forEach((p,i)=>{if(!p)return;if(station==='bake'){put(p,OVEN[i][0]-.02,OVEN[i][1]+.35,KZ-.33,.62,1.2);const T=BAKES[p.ticket.order.bake].t;if(p.bake>T+3&&Math.random()<dt*(p.bake>26?26:9))puff(OVEN[i][0]+J(.6),OVEN[i][1]+.6,KZ-.3,p.bake>26?'#2c2626':'#8d8580',.3,1.1,.12,.6,.55)}else live.add(p)});
  G.rack.forEach((p,i)=>{if(station!=='finish'){live.add(p);return}if(i===0)put(p,...tableAt('finish'));else put(p,AT.finish+(wide?(i===1?.98:1.4):(i===1?-.5:.5)),TOP+.02,KZ+(wide?-.55:-.72),.42)});
  if(served){dropView(served);served=null}for(const p of[...views.keys()])if(!live.has(p))dropView(p);
  // sides that are on the tray
  const q=station==='finish'&&G.rack[0];sideTray.visible=!!q&&wide;sideTray.position.set(AT.finish+(wide?1.0:0),TOP,wide?.12:.72);onTray.forEach((m,i)=>{const k=q&&q.sides[i];m.visible=!!k&&wide;if(k){m.geometry=sideG[k];m.position.set(sideTray.position.x+(i-(q.sides.length-1)/2)*.16,TOP+.045,sideTray.position.z)}});
  for(const k in bins){const b=bins[k];b.lift=Math.max(0,b.lift-dt*5);b.g.position.y=TOP+b.lift*b.lift*.05;b.halo.visible=b.station==='build'?tool===k:!!q&&q.sides.includes(k)}
  // the thing in the hand
  const s=ptr.on&&!title&&!paused&&G.phase==='serve'?spotAt({clientX:ptr.x,clientY:ptr.y}):null,h=!!s&&station==='build'&&tool&&G.build&&Math.hypot(s.x,s.y)<1.35;held.visible=!!h;if(h){held.position.set(AT.build+s.x*PR,TOP+(press?.05:.11),KZ-s.y*PR);const sc=SAUCES[tool];heldLadle.visible=heldSauce.visible=!!sc;if(sc){heldSauce.material.color.set(sc.c);held.scale.setScalar(G.perks.ladle?1.9:1.15)}else held.scale.setScalar(1);heldCheese.visible=tool==='cheese';heldPiece.visible=!!TOPS[tool];if(TOPS[tool])heldPiece.geometry=pieceG[tool]}
  const cutting=q&&q.cuts.length<q.ticket.order.cut/2,over=s&&station==='finish'&&Math.hypot(s.x,s.y)<1.6&&cutting;cutter.visible=!!over;if(over){cutter.position.set(AT.finish+s.x*PR,TOP+.05,KZ-s.y*PR);if(press&&press.from)cutter.rotation.y=Math.atan2(s.y-press.from.y,s.x-press.from.x)}
  cutLineM.visible=!!(press&&press.from&&cutting);if(cutLineM.visible){const a=press.from,b=press.to,l=Math.hypot(b.x-a.x,b.y-a.y);cutLineM.position.set(AT.finish+(a.x+b.x)/2*PR,TOP+.085,KZ-(a.y+b.y)/2*PR);cutLineM.rotation.y=Math.atan2(b.y-a.y,b.x-a.x);cutLineM.scale.x=Math.max(.01,l*PR)}
  // marks around the board show where even slices would go
  notches.forEach((m,i)=>{const n=q?q.ticket.order.cut:0;m.visible=i<n;if(i<n){const a=i/n*TAU+Math.PI/2;m.position.set(AT.finish+Math.cos(a)*PR*1.12,TOP+.036,-Math.sin(a)*PR*1.12);m.rotation.y=a}});
  cannon.position.set(wide?-.62:-.62,TOP,wide?-.62:-.5);cannon.rotation.y=.75;
  if(station==='bake')for(let i=0;i<G.ovens.length;i++)if(Math.random()<dt*2)puff(OVEN[i][0]+J(.7),OVEN[i][1]+.7,KZ-.36,'#ffffff',.16,.8,.05,.3,.2);
  // flying food
  for(let i=fly.length;i--;)if(!G.flying.some(f=>f.id===fly[i].id)){scene.remove(fly[i].m);fly.splice(i,1)}
  for(const f of G.flying){let o=fly.find(o=>o.id===f.id);if(!o){o={id:f.id,m:mesh(foodG[f.k],solid,scene,false)};fly.push(o)}const d=mix(4.2,.75,f.t),k=ease(f.t),sx=mix(.5,f.x,k),sy=mix(.16,f.y,k)-Math.sin(f.t*Math.PI)*.12;pv.set(sx*2-1,1-sy*2,.5).unproject(camera).sub(camera.position).normalize();o.m.position.copy(camera.position).addScaledVector(pv,d);o.m.rotation.set(t*5,t*7,0);o.m.scale.setScalar(.55+.35*f.t)}}
function draw(dt,t){shake=Math.max(0,shake-dt);slide=Math.max(0,slide-dt);aim();people(dt,t);food(dt,t);bits(dt);if(radio.visible)radio.scale.y=1+Math.abs(Math.sin(t*7))*.05;R.render(scene,camera)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),1024],[Math.min(1.5,DPR),512],[Math.min(1.25,DPR),512],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);wide=camera.aspect>.8;puffM.uniforms.h.value=innerHeight*R.getPixelRatio()/2/Math.tan(20*Math.PI/180);if(G)layBins(G.period?G.menu():{sauces:['red','green'],tops:['pep','mush','pepper'],sides:['milk','apple','cookie']})}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- running ---------- */
let was=0,left=0,clock=0,hold=false,auto=null;
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){left=Math.min(left+dt,.2);while(left>=1/60){G.step(1/60);left-=1/60}if(auto)auto(dt);letGo();for(const e of G.events.splice(0))happened(e);music(G)}
  draw(paused?0:dt,clock);if(!title)hud(dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!cook)return;const ms=n-was;was=n;advance(Math.min(.08,ms/1000));pace(ms)}
// the start screen: the chef at work on a pizza that is nearly done
function pose(){const g=newGame();g.build=null;const t={id:0,num:0,order:{},f:{}};g.build={ticket:t,sauce:[1],cheese:[1],tops:[],cuts:[],sides:[],bake:4};return g}
function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');for(const p of[...views.keys()])dropView(p);for(const c of crowd)c.free=true;if(boss)boss.free=true;puffs.length=crumbs.length=0;G=newGame();ovens.forEach((o,i)=>o.visible=i<3);cannon.visible=radio.visible=false;keepers.forEach(k=>k.visible=false);station='line';tool=null;press=null;orderAt=2;beat=0;lastGrade=0;$('grade').classList.remove('on');try{best=HOST?HOST.best||0:+localStorage.lunchBest||0}catch(e){best=0}
  for(const k in shown)delete shown[k];G.start();paused=false;$('paused').hidden=true;focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK,HEAD]);const bar=v=>$('bar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});photos();early(R,scene,camera);quality(0);bar(.15);
    for(const k in bins){const t=bins[k].g.children[1];if(t.material.map){const n=SAUCES[k]?SAUCES[k].n:k==='cheese'?'Cheese':(TOPS[k]||SIDES[k]).n,m=tag(n);t.material=m.material}}
    const mine=(HOST&&HOST.look)||LOOK;cook=await person({...mine,hat:{m:'beanie',c:{main:'#ffffff',trim:'#ffffff'}}});chef(cook);bar(.4);boss=plain(await person(HEAD));boss.st.root.scale.setScalar(SIZE*1.14);bar(.55);for(let i=0;i<SPOTS;i++){crowd.push(plain(await person(somebody())));bar(.55+.08*(i+1))}
    G=pose();const p=G.build;for(let i=0;i<70;i++){const a=i*2.4,d=Math.sqrt(i/70)*.86;smear(p,'red',Math.cos(a)*d,Math.sin(a)*d,.2);smear(p,'cheese',Math.cos(a)*d,Math.sin(a)*d,.2)}for(let i=0;i<9;i++){const a=i*2.4,d=Math.sqrt(i/9)*.72;p.tops.push({k:['pep','mush','olive'][i%3],x:Math.cos(a)*d,y:Math.sin(a)*d,r:a,t:-9})}station='build';resize();
    // everything is drawn once now, so nothing has to be prepared in the middle of a lunch
    cafe.visible=kitchen.visible=true;for(const c of[...crowd,boss])c.st.root.visible=true;await programs(R,scene,camera);bar(1);draw(.016,0);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Open the kitchen';$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/lunch: stop the clock and step it by hand
if(QS.has('test'))window.LUNCH={THREE,showOvens:()=>ovens.forEach(o=>o.visible=true),people:()=>[cook,boss,...crowd],pointer:(x,y)=>{ptr={x,y,on:true}},get views(){return views},get G(){return G},begin,advance,go,quality,R,scene,camera,bins,onScreen,AT,TOP,KZ,PR,OVEN,spotX,get station(){return station},get tool(){return tool},set tool(v){tool=v},smear,hold:v=>{hold=v},set auto(f){auto=f},get tier(){return tier}};
