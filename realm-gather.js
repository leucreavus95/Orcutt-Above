/* ============================================================
   GATHERING IN THE 3D WORLD, used by realm3d.html.
   The student walks up to a tree, an ore rock or a plant, and
   chops, mines or picks it. Trees fall and leave a stump, rocks
   break into rubble, plants are picked clean, and all of them grow
   back after 30 minutes (5 where a villager took them), but only while they are out of view.
   What was gathered and what is cut down is saved by the site
   (window.__rlWorld: gather and gathered). Every town also gets
   a workbench here, which opens the crafting screen; the scene
   that plays there is in realm-forge.js.
   ============================================================ */
import {inTurn} from './realm-light.js?v=202612261212';
import * as THREE from './three.module.min.js';
import {sample,gather as reach,rig,place,contact} from './realm-moves.js?v=202612261212';
import {makeForge} from './realm-forge.js?v=202612261212';
import {signPost} from './realm-village.js?v=202612261212';
import {readRooms} from './realm-rooms.js?v=202612261212';
import {makeCook} from './realm-cook.js?v=202612261212';
import {makeDig} from './realm-dig.js?v=202612261212';
import {makeMateWork} from './realm-matework.js?v=202612261212';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,ease=x=>x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=V(0,1,0);
export const TALL=1.65;            // how tall the student stands
const BACK=30*60*1000;             // how long things stay cut down
const THEIRS=5*60*1000;            // and how long when a villager took them (Albert, Dec 22, 2026)
// a plant's look in each region: its leaves, how long they are, and what is picked from it (shape, colour, glow)
export const PLANT={
  g:{leaf:['#4b9440','#5fae4b','#3f8439','#74bd55'],long:1,   fruit:'berry',c:'#d8405e',glow:'#4a0a18'},
  e:{leaf:['#4a3b3a','#5c4744','#3a2f30','#6b514b'],long:1.1, fruit:'petal',c:'#ff7a3c',glow:'#8a2408'},
  t:{leaf:['#2f9c86','#46b79c','#257f70','#69cbb0'],long:2.1, fruit:'berry',c:'#bff3dc',glow:'#1c5a4c'},
  l:{leaf:['#c9a94e','#dcc26c','#b08f3a','#ead893'],long:1.3, fruit:'puff', c:'#fff3bf',glow:'#a88a30'},
  d:{leaf:['#4f3a78','#66499a','#3f2f62','#7d5cb4'],long:1.2, fruit:'puff', c:'#d6a6ff',glow:'#6a2fb0'},
  s:{leaf:['#9fc4d6','#b9d9e6','#86adc2','#d5ecf4'],long:.9,  fruit:'puff', c:'#ffffff',glow:'#5a6a78'},
  a:{leaf:['#7a6a3e','#93814e','#645632','#a8975f'],long:1.2, fruit:'page', c:'#f6e9c6',glow:'#5a4d2c'}};
// fresh wood where a tree is cut
const WOODC={burnt:'#a4633a',palm:'#e8d3a0',twisted:'#a78fc6',mushroom:'#efe2f2',frost:'#cfe2ec',snowpine:'#e3c795',oldoak:'#c98d55'};
// the colour of the rubble a mined ore leaves. The plain rocks keep their own tint
const RUBBLE={copper:'#d8bca4',iron:'#d6c4ba',obsidian:'#7c7074',silver:'#ffffff',gold:'#f0cf98',cobalt:'#b4b8dc',platinum:'#dcecff',star:'#c8b0d4',crystal:'#d4f2ff'};

/* ---------- cutting a model in two ---------- */
// slices with a flat plane and closes both cut faces. Returns [part on the plane's front side, part behind it].
// back: only the part behind is needed (a stump), so what lies wholly in front is not even read
function cut(geo,n,dist,back){
  const g=geo.index?geo.toNonIndexed():geo,names=Object.keys(g.attributes).filter(k=>k!=='cap'),P=g.attributes.position;
  const size=Object.fromEntries(names.map(k=>[k,g.attributes[k].itemSize])),caps=g.attributes.cap;
  const vert=i=>{const v={c:caps?caps.getX(i):0};for(const k of names){v[k]=[];for(let j=0;j<size[k];j++)v[k].push(g.attributes[k].getComponent(i,j))}return v};
  const side=v=>v.position[0]*n.x+v.position[1]*n.y+v.position[2]*n.z-dist;
  const mix=(a,b,t)=>{const v={c:a.c};for(const k of names)v[k]=a[k].map((x,j)=>x+(b[k][j]-x)*t);return v};
  const out=[[],[]],edge=[];
  const ahead=i=>P.getX(i)*n.x+P.getY(i)*n.y+P.getZ(i)*n.z-dist>=0;
  for(let i=0;i<P.count;i+=3){if(back&&ahead(i)&&ahead(i+1)&&ahead(i+2))continue;const T=[vert(i),vert(i+1),vert(i+2)],D=T.map(side);
    for(const s of[0,1]){const keep=d=>s?d<0:d>=0,poly=[];
      for(let k=0;k<3;k++){const a=T[k],b=T[(k+1)%3],da=D[k],db=D[(k+1)%3];if(keep(da))poly.push(a);if(keep(da)!==keep(db)){const m=mix(a,b,da/(da-db));poly.push(m);if(!s)edge.push(m)}}
      for(let k=1;k<poly.length-1;k++)out[s].push(poly[0],poly[k],poly[k+1])}}
  // close the hole: a fan from the middle of the cut
  if(edge.length){const c=[0,1,2].map(j=>edge.reduce((a,e)=>a+e.position[j],0)/edge.length),ab=V(),ac=V();
    const mk=(p,s)=>{const v={c:1};for(const k of names)v[k]=k==='position'?p:k==='normal'?[n.x,n.y,n.z].map(x=>s?x:-x):new Array(size[k]).fill(0);return v};
    for(let i=0;i+1<edge.length;i+=2){const a=edge[i].position,b=edge[i+1].position;ab.set(a[0]-c[0],a[1]-c[1],a[2]-c[2]);ac.set(b[0]-c[0],b[1]-c[1],b[2]-c[2]);
      const up=ab.cross(ac).dot(n)>0;for(const s of[0,1])out[s].push(...((up===!!s)?[c,a,b]:[c,b,a]).map(p=>mk(p,s)))}}
  return out.map(L=>{const r=new THREE.BufferGeometry();for(const k of names)r.setAttribute(k,new THREE.Float32BufferAttribute(L.flatMap(v=>v[k]),size[k]));
    r.setAttribute('cap',new THREE.Float32BufferAttribute(L.map(v=>v.c),1));return r})}
// the material of a cut thing: its own texture, and one plain colour on the closed cut faces
export function cutMat(map,tint,cap,glow){const m=new THREE.MeshLambertMaterial({map,vertexColors:!map,color:tint||'#fff',side:THREE.DoubleSide,...glow&&map&&{emissive:'#fff',emissiveMap:map,emissiveIntensity:glow}}),c=new THREE.Color(cap);
  m.onBeforeCompile=s=>{s.uniforms.uCap={value:c};s.vertexShader='attribute float cap;varying float vCap;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCap=cap;');
    s.fragmentShader='uniform vec3 uCap;varying float vCap;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vCap>.5)diffuseColor.rgb=uCap;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vCap>.5)totalEmissiveRadiance=uCap*emissive;')};
  m.customProgramCacheKey=()=>'cut';return m}
// the middle and the width of a trunk at a height, looking only near where the trunk stands
function trunkAt(geo,y,near){const P=geo.attributes.position,I=geo.index,n=I?I.count:P.count,at=i=>I?I.getX(i):i;let x0=9,x1=-9,z0=9,z1=-9;
  for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){const a=at(i+k),b=at(i+(k+1)%3),ya=P.getY(a)-y,yb=P.getY(b)-y;if((ya<0)===(yb<0))continue;const t=ya/(ya-yb),x=lerp(P.getX(a),P.getX(b),t),z=lerp(P.getZ(a),P.getZ(b),t);
    if(Math.hypot(x,z)>near)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  return x1<x0?{x:0,z:0,r:near*.5}:{x:(x0+x1)/2,z:(z0+z1)/2,r:(x1-x0+z1-z0)/4}}
// only the triangles in front of the student and near the swing, so looking for where a tool lands stays quick.
// (mx,mz): the middle. (sx,sz): the way to the student. half: how far to each side. All in the model's own size.
function facing(geo,mx,mz,sx,sz,half,y0,y1){const P=geo.attributes.position,I=geo.index,n=I?I.count:P.count,out=[];
  for(let i=0;i<n;i+=3){let y=0,f=0,l=0;const v=[0,1,2].map(k=>{const j=I?I.getX(i+k):i+k,X=P.getX(j)-mx,Z=P.getZ(j)-mz,Y=P.getY(j),F=X*sx+Z*sz,D=X*sz-Z*sx;y|=(Y>y0?1:0)|(Y<y1?2:0);f|=F>-.02?1:0;l|=(D>-half?1:0)|(D<half?2:0);return j});
    if(y!==3||!f||l!==3)continue;for(const j of v)out.push(P.getX(j),P.getY(j),P.getZ(j))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out,3));return g}
function join(list){const pos=[],nor=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}

export function makeGather(A){
  const{scene,me,B,camera,heightAt,setProp,propSeen,KIND,prop,partOf,propMat}=A,L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),shadow=m=>{m.castShadow=m.receiveShadow=true;return m};
  const mats=()=>A.data().gather||null;
  /* ---------- the things: trees, ore rocks and plants, in one list ---------- */
  const things=[],byId=new Map();
  const add=(list,job)=>{for(const o of list){const t={id:o.id,job,o,x:o.x,z:o.z,reg:o.reg,kind:o.kind||o.ore,s:o.s,rot:o.rot,y:o.y-(job==='chop'||o.plain?.08:job==='mine'?.2:0),r:job==='pick'?.5:KIND[o.kind||o.ore].w*o.s/KIND[o.kind||o.ore].s,max:job==='pick'?3:o.plain?2:4};t.hp=t.max;things.push(t);byId.set(t.id,t)}};
  add(A.TREES,'chop');add(A.ORES,'mine');add(A.BUSHES,'pick');
  const matOf=t=>t.job==='mine'?t.o.ore:mats().reg[t.reg][t.job==='chop'?'wood':'plant'];
  const deep=t=>t.o.sunk||0,cutAt=t=>.55*clamp(t.s/4,.8,1.15)+deep(t);    // how high above its foot a tree is cut. sunk: how deep the foot is in the ground
  // what is cut down now: id -> when. The site keeps the same list with the student's progress.
  const down=new Map(Object.entries((mats()||{}).cut||{}));
  for(const[id,at]of down){if(!byId.has(id)||Date.now()-at>BACK)down.delete(id);else if(byId.get(id).job!=='pick')setProp(id,false)}

  /* ---------- tools ---------- */
  const oak=L('#a87440'),steel=L('#c9d2d8',{flatShading:true}),iron=L('#5d4a3a'),tools={};
  {const T=(k,parts)=>{const g=new THREE.Group();for(const[geo,m,x,y,z,rx=0]of parts){const q=shadow(new THREE.Mesh(geo,m));q.position.set(x,y,z);q.rotation.x=rx;g.add(q)}g.visible=false;scene.add(g);tools[k]=g};
    const haft=new THREE.CylinderGeometry(.0115,.0125,.54,12).rotateX(Math.PI/2).translate(0,0,.09),blade=new THREE.Shape([[-.045,.01],[-.05,-.05],[-.085,-.14],[0,-.165],[.085,-.14],[.05,-.05],[.045,.01]].map(p=>new THREE.Vector2(...p)));
    const bg=new THREE.ExtrudeGeometry(blade,{depth:.028,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1}).translate(0,0,-.014).rotateY(Math.PI/2).translate(0,0,.08);
    T('chop',[[haft,oak,0,0,.14],[bg,steel,0,0,.36],[new THREE.BoxGeometry(.05,.06,.075),iron,0,.02,.44]]);
    T('mine',[[haft,oak,0,0,.14],[new THREE.ConeGeometry(.032,.24,6),steel,0,-.12,.455,Math.PI-.18],[new THREE.ConeGeometry(.032,.2,6),steel,0,.1,.455,.18],[new THREE.BoxGeometry(.055,.08,.06),iron,0,0,.46]])}
  const EDGE={chop:[V(0,-.171,.44),V(0,-.15,.37),V(0,-.15,.51)],mine:[V(0,-.24,.432)]},BODY={chop:[V(0,-.05,.49),V(0,.05,.44),V(0,0,.33)],mine:[V(0,-.1,.455),V(0,0,.49),V(0,0,.36)]};

  /* ---------- small bits that fly, and numbers that float up ---------- */
  const bits=[],chipG=new THREE.TetrahedronGeometry(1),chipM={};
  function chips(at,color,n,pow,size=.05){const m=chipM[color]||(chipM[color]=L(color,{flatShading:true}));for(let i=0;i<n&&bits.length<90;i++){const q=new THREE.Mesh(chipG,m);q.scale.setScalar(size*(.6+Math.random()*.8));q.position.copy(at);scene.add(q);bits.push({m:q,s:q.scale.x,y:heightAt(at.x,at.z)+.03,v:V((Math.random()-.5)*pow,Math.random()*pow*.9+.6,(Math.random()-.5)*pow),life:.9+Math.random()*.5,w:Math.random()*9})}}
  const hud=document.querySelector('.hud'),el=(tag,id)=>{const e=document.createElement(tag);e.id=id;hud.append(e);return e},ring=el('div','gring'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;ring.innerHTML='<i></i><b></b>';
  const onScreen=p=>{const q=p.clone().project(camera);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]};
  function float(at,text,big){const e=document.createElement('div'),[X,y]=onScreen(at);e.className='gfly';e.textContent=text;if(big){e.style.color=big;e.style.fontSize='34px'}hud.append(e);   // big: a colour, for the name of a rarity
    const half=e.offsetWidth/2+8,x=clamp(X,half,Math.max(half,innerWidth-half));   // never past the edge of a phone
    e.animate([{transform:`translate(${x}px,${y}px) translate(-50%,0)`,opacity:1},...(big?[{opacity:1,offset:.65}]:[]),{transform:`translate(${x}px,${y-(still?0:64)}px) translate(-50%,0)`,opacity:0}],{duration:big?2100:1300,easing:'ease-out'}).onfinish=()=>e.remove()}

  /* ---------- plants ---------- */
  const LEAF=new THREE.BufferGeometry();LEAF.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,.034,.055,.012,0,.05,0,0,0,0,0,.05,0,-.034,.055,.012,.034,.055,.012,0,.125,.02,0,.05,0,0,.05,0,0,.125,.02,-.034,.055,.012]),3));LEAF.computeVertexNormals();
  const FRUIT={berry:()=>new THREE.SphereGeometry(.06,8,6),puff:()=>new THREE.IcosahedronGeometry(.075,1),petal:()=>join([0,1,2,3,4].map(i=>new THREE.OctahedronGeometry(.045,0).scale(1,.35,.6).translate(.045,0,0).rotateZ(.4).rotateY(i*1.257))),page:()=>new THREE.BoxGeometry(.13,.17,.008)};
  const BALLS=[[0,.34,0,.46],[.36,.24,.12,.32],[-.34,.26,.1,.34],[.05,.24,-.34,.32],[.02,.22,.36,.3]],plants=new Map(),proto={};
  // every plant of a region is built the same way once, then copied
  function plantProto(r){if(proto[r])return proto[r];const P=PLANT[r],rnd=A.seed('plant-'+r),leaves=[],fruit=[],col=[];
    for(let i=0,k=0;i<130&&k<4000;k++){const b=BALLS[k%5],d=V(rnd()-.5,rnd()*.75-.2,rnd()-.5).normalize(),q=V(b[0],b[1],b[2]).addScaledVector(d,b[3]*.97);if(q.y<.08||BALLS.some(o=>o!==b&&Math.hypot(o[0]-q.x,o[1]-q.y,o[2]-q.z)<o[3]*.95))continue;
      leaves.push({home:q,out:d,q:new THREE.Quaternion().setFromUnitVectors(UP,d.clone().add(V(rnd()-.5,rnd()*.5,rnd()-.5)).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(UP,rnd()*6.3)),s:.75+rnd()*.6});col.push(new THREE.Color(P.leaf[i%4]));i++}
    for(let i=0;i<13;i++){const a=i*2.4,h=.3+.42*rnd(),rr=.5-.55*Math.max(0,h-.4);fruit.push({p:V(Math.sin(a)*rr,h,Math.cos(a)*rr),a,q:new THREE.Quaternion().setFromEuler(P.fruit==='page'?new THREE.Euler(-.3+rnd()*.5,a,rnd()-.5,'YXZ'):P.fruit==='petal'?new THREE.Euler(1.2,a,0,'YXZ'):new THREE.Euler())})}
    return proto[r]={leaves,fruit,col,long:P.long,ball:join(BALLS.map(b=>new THREE.IcosahedronGeometry(b[3],1).translate(b[0],b[1],b[2]))),ballM:L(P.leaf[0],{flatShading:true}),leafM:L('#fff',{flatShading:true,side:THREE.DoubleSide}),fruitG:FRUIT[P.fruit](),fruitM:L(P.c,{emissive:P.glow,flatShading:P.fruit!=='berry'})}}
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),v3=V(),v4=V(),sc=V();
  function fruitSet(b,i,on){const f=b.p.fruit[i];b.fruit.setMatrixAt(i,m4.compose(f.p,f.q,sc.setScalar(on?1:0)));b.has[i]=on;b.fruit.instanceMatrix.needsUpdate=true}
  // the bush seen from afar gives way without a jump: this one grows out of it for half a second, and only then the other one goes. Close by, as after a jump, it is there at once
  function plantOn(t,d){const p=plantProto(t.reg),g=new THREE.Group(),in_=new THREE.Group(),s=clamp(t.s/1.2,.85,1.2),b={g,in_,p,s,has:[],off:null,tug:0,kick:0,ka:0,grow:d<24?1:.6};g.position.set(t.x,t.y-.04,t.z);g.rotation.y=t.rot;g.scale.setScalar(s*b.grow);g.add(in_);
    b.lv=shadow(new THREE.InstancedMesh(LEAF,p.leafM,p.leaves.length));b.fruit=shadow(new THREE.InstancedMesh(p.fruitG,p.fruitM,13));in_.add(shadow(new THREE.Mesh(p.ball,p.ballM)),b.lv,b.fruit);
    p.leaves.forEach((l,i)=>{b.lv.setMatrixAt(i,m4.compose(l.home,l.q,sc.set(l.s,l.s*p.long,l.s)));b.lv.setColorAt(i,p.col[i])});
    const left=down.has(t.id)?0:Math.ceil(13*t.hp/t.max);for(let i=0;i<13;i++)fruitSet(b,i,i<left);
    scene.add(g);plants.set(t.id,b);if(b.grow===1)setProp(t.id,false)}
  function plantOff(id){const b=plants.get(id);if(!b)return;scene.remove(b.g);b.lv.dispose();b.fruit.dispose();plants.delete(id);setProp(id,true)}
  // leaves near a hand are pushed away from it, and spring back when it has gone
  function rustle(b,dt,hands){if(!hands&&!b.live)return;if(!b.off)b.off=b.p.leaves.map(()=>({o:V(),v:V()}));b.live=0;b.in_.updateWorldMatrix(true,false);const hs=hands?hands.map(h=>b.in_.worldToLocal(h.clone())):[];
    b.p.leaves.forEach((l,i)=>{const f=b.off[i];v3.set(0,0,0);for(const h of hs){v4.copy(l.home).sub(h);const d=v4.length();if(d<.23){const k=1-d/.23;v3.addScaledVector(v4.normalize(),k*.13).addScaledVector(l.out,k*.05)}}
      f.v.addScaledVector(v3.sub(f.o),dt*260).multiplyScalar(Math.exp(-dt*13));f.o.addScaledVector(f.v,dt);b.live+=f.o.lengthSq()+f.v.lengthSq()*.01;
      v4.copy(l.out).addScaledVector(f.o,7).normalize();q4.setFromUnitVectors(l.out,v4).multiply(l.q);b.lv.setMatrixAt(i,m4.compose(v4.copy(l.home).add(f.o),q4,sc.set(l.s,l.s*b.p.long,l.s)))});
    b.lv.instanceMatrix.needsUpdate=true;if(!hands&&b.live<1e-5)b.live=0}
  // the bunch in the student's hand after a pull
  const sprigs={};let sprig=null;
  function sprigOf(r){if(sprigs[r])return sprigs[r];const g=new THREE.Group(),p=plantProto(r),lf=L(PLANT[r].leaf[1],{flatShading:true,side:THREE.DoubleSide}),st=L(PLANT[r].leaf[2]);
    for(const[a,l]of[[0,.2],[.45,.17],[-.5,.16]]){const m=shadow(new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,l,5).translate(0,l/2-.05,0),st));m.rotation.z=a;g.add(m)}
    for(let i=0;i<8;i++){const m=shadow(new THREE.Mesh(LEAF,lf));m.position.set(Math.sin(i*2.4)*.03,.05+i*.013,Math.cos(i*2.4)*.03);m.rotation.set(Math.cos(i*2.4)*.9,0,-Math.sin(i*2.4)*.9);g.add(m)}
    for(const[x,y,z]of[[.05,.11,.03],[-.055,.1,.02],[.01,.15,-.03]]){const m=shadow(new THREE.Mesh(p.fruitG,p.fruitM));m.scale.setScalar(.75);m.position.set(x,y,z);g.add(m)}g.visible=false;scene.add(g);return sprigs[r]=g}

  /* ---------- stumps, falling trees and broken rocks ---------- */
  const stumps=new Map(),falling=[],cutMats={};
  const matCut=(t,parts)=>{const c=t.job==='chop'?WOODC[t.kind]||'#e9bf7d':t.o.cut,k=t.kind+c;return cutMats[k]||(cutMats[k]=cutMat(parts.map,KIND[t.kind].tint,c,KIND[t.kind].glow))};
  const fileOf=t=>KIND[t.kind].file||t.kind;
  const LOW=.38;   // a mined rock flies apart above this height, measured from where the model starts
  // what a mined rock leaves: a low heap of broken stones, always the same for one rock. They are the plain rock as it is drawn from afar, so a heap costs less than the rock did.
  // Four large stones lie in the middle, the others round them, each some way in the ground (Albert, Dec 25, 2026, about the flat grey lid that lay here before: "Not sure what this is")
  const STONE='stone-far',HEAP=10,heapMats={};   // its own material: the one of the standing rocks turns see-through close to the camera
  function heap(t){if(stumps.has(t.id))return;stumps.set(t.id,1);prop(STONE,parts=>{if(stumps.get(t.id)!==1)return;stumps.delete(t.id);if(!parts||!down.has(t.id))return;
    const geo=partOf(parts),tint=RUBBLE[t.kind]||KIND[t.kind].tint||'#ffffff',m=shadow(new THREE.InstancedMesh(geo,heapMats[tint]||(heapMats[tint]=L(tint,{vertexColors:true,flatShading:true})),HEAP)),rnd=A.seed('heap-'+t.id),wide=Math.min(1.1,t.r),a0=rnd()*6.3;
    for(let i=0;i<HEAP;i++){const big=i<4,a=a0+i*(big?1.57:1.05)+rnd()*.6,d=wide*(big?.3+rnd()*.2:.75+rnd()*.5),x=t.x+Math.sin(a)*d,z=t.z+Math.cos(a)*d,k=wide*(big?.8+rnd()*.35:.24+rnd()*.24);
      m.setMatrixAt(i,m4.compose(v3.set(x,heightAt(x,z)+k*(big?.06:.12),z),q4.setFromEuler(new THREE.Euler((rnd()-.5)*.7,rnd()*6.3,(rnd()-.5)*.7)),sc.set(k,k*(.55+rnd()*.25),k)))}
    m.computeBoundingSphere();scene.add(m);stumps.set(t.id,m)})}
  function stumpOn(t,geo,parts){if(stumps.has(t.id))return;const m=shadow(new THREE.Mesh(geo,matCut(t,parts)));m.position.set(t.x,t.y,t.z);m.rotation.y=t.rot;m.scale.setScalar(t.s);scene.add(m);stumps.set(t.id,m)}
  function stumpOff(id){const m=stumps.get(id);if(!m)return;stumps.delete(id);if(m===1)return;scene.remove(m);m.isInstancedMesh?m.dispose():m.geometry.dispose()}
  const footOf=t=>(t.job==='chop'?cutAt(t)+.08:LOW+deep(t))/t.s;
  function stumpLoad(t){if(t.job==='mine'){heap(t);return}stumps.set(t.id,1);prop(fileOf(t),parts=>inTurn(()=>{if(stumps.get(t.id)!==1)return;stumps.delete(t.id);if(!parts||!down.has(t.id))return;stumpOn(t,cut(partOf(parts),UP,footOf(t),true)[1],parts)}))}
  function regrow(t){down.delete(t.id);t.hp=t.max;stumpOff(t.id);if(t.job==='pick'){const b=plants.get(t.id);if(b)for(let i=0;i<13;i++)fruitSet(b,i,true)}else setProp(t.id,true)}
  function fell(t,W,by=me){// the hinge is the far edge of the trunk; the tree stops where its crown meets the ground
    const[top,foot]=W.pieces,dir=V(t.x-by.x,0,t.z-by.z).normalize(),c=V(W.trunk.x,0,W.trunk.z).applyAxisAngle(UP,t.rot).multiplyScalar(t.s),cy=footOf(t)*t.s,piv=new THREE.Group(),m=shadow(new THREE.Mesh(top,matCut(t,W.parts)));
    piv.position.set(t.x+c.x+dir.x*W.trunk.r*t.s,t.y+cy,t.z+c.z+dir.z*W.trunk.r*t.s);m.position.set(t.x,t.y,t.z).sub(piv.position);m.rotation.y=t.rot;m.scale.setScalar(t.s);piv.add(m);scene.add(piv);stumpOn(t,foot,W.parts);
    const p=top.attributes.position,q=V(),pts=[];for(let i=0;i<p.count;i+=5){q.fromBufferAttribute(p,i).multiplyScalar(t.s).applyAxisAngle(UP,t.rot).add(m.position);pts.push([q.dot(dir),q.y])}
    const ground=heightAt(t.x+dir.x*t.s*.7,t.z+dir.z*t.s*.7)-piv.position.y;let end=1.62;for(let a=.6;a<1.62;a+=.02){let lo=9;for(const[u,y]of pts)lo=Math.min(lo,y*Math.cos(a)-u*Math.sin(a));if(lo<ground-.12){end=a;break}}
    falling.push({t,piv,m,ax:V(dir.z,0,-dir.x),dir,end,a:.02,v:.12,at:0,st:0})}
  function shatter(t,W){const mat=matCut(t,W.parts),list=[];heap(t);
    for(const g of W.pieces.list){g.computeBoundingBox();const c=g.boundingBox.getCenter(V());g.translate(-c.x,-c.y,-c.z);const m=shadow(new THREE.Mesh(g,mat)),h=g.boundingBox.getSize(V()).y*t.s;m.scale.setScalar(t.s);m.rotation.y=t.rot;m.position.copy(c).multiplyScalar(t.s).applyAxisAngle(UP,t.rot).add(V(t.x,t.y,t.z));scene.add(m);
      const o=m.position.clone().sub(V(t.x,0,t.z)).setY(0);if(o.length()<.05)o.set(Math.random()-.5,0,Math.random()-.5);list.push({m,h,v:o.normalize().multiplyScalar(1.3+Math.random()).setY(1.8+Math.random()*1.4),spin:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(8)})}
    falling.push({t,rock:list,at:0})}
  function life(dt){
    for(let i=falling.length;i--;){const f=falling[i];f.at+=dt;
      if(f.rock){for(const b of f.rock){b.v.y-=9*dt;b.m.position.addScaledVector(b.v,dt);const lo=heightAt(b.m.position.x,b.m.position.z)+b.h*.32;if(b.m.position.y<lo){b.m.position.y=lo;b.v.y*=-.25;b.v.x*=.5;b.v.z*=.5;b.spin.multiplyScalar(.4)}b.m.rotation.x+=b.spin.x*dt;b.m.rotation.y+=b.spin.y*dt;b.m.rotation.z+=b.spin.z*dt;if(f.at>2.4)b.m.scale.setScalar(Math.max(.001,1-(f.at-2.4)/.9)*f.t.s)}
        if(f.at>3.3){f.rock.forEach(b=>{scene.remove(b.m);b.m.geometry.dispose()});falling.splice(i,1)}continue}
      if(!f.st){f.v+=(1.1+4.2*Math.sin(f.a))*dt;f.a+=f.v*dt;if(f.a>=f.end){f.a=f.end;if(f.v>.6){chips(V(f.t.x,f.piv.position.y,f.t.z).addScaledVector(f.dir,f.t.s*.62),'#8fae5a',26,4,.09);f.v*=-.16}else{f.st=1;f.at=0}}f.piv.quaternion.setFromAxisAngle(f.ax,f.a)}
      else if(f.at>1.8){f.piv.position.y-=dt*1.1;if(f.at>4.2){scene.remove(f.piv);f.m.geometry.dispose();falling.splice(i,1)}}}
    for(let i=bits.length;i--;){const b=bits[i];b.life-=dt;b.v.y-=7*dt;b.m.position.addScaledVector(b.v,dt);if(b.m.position.y<b.y){b.m.position.y=b.y;b.v.set(0,0,0)}b.m.rotation.x+=b.w*dt;if(b.life<.3)b.m.scale.setScalar(Math.max(.001,b.s*b.life/.3));if(b.life<=0){scene.remove(b.m);bits.splice(i,1)}}}

  /* ---------- where students work in a village ----------
     The workbench is in the smithy between its forge and its water, the cooking pot beside the bakery's oven, and students trade at the shop's counter or with the merchant on the square.
     realm-rooms.js says where in the room. Their places are known as soon as the village is near; the things themselves are made once the door was opened, as all furniture is */
  const benches=[],stands=[],WORK={smithy:['work','craft',.4],bakery:['cookpot','cook',.4],shop:['counter','trade',.375]};   // role: [piece in its room, job, how far its front is from its middle]
  function station(q){const[k,job,deep]=WORK[q.role],L=readRooms(q.k)[0],at=L.find(p=>p.k===k);if(!at)return null;const c=Math.cos(q.rot),s=Math.sin(q.rot),y=heightAt(q.x,q.z)+.05,put=p=>({x:q.x+p.x*c+p.z*s,z:q.z-p.x*s+p.z*c,y,yaw:q.rot+p.t});
    const b={...put(at),id:job+'-'+q.n.id,node:q.n.id,job,q,g:null,lab:null,r:.6},f=deep+.62;b.fx=b.x+Math.sin(b.yaw)*f;b.fz=b.z+Math.cos(b.yaw)*f;
    if(job==='craft')for(const[to,p]of[['fire','forge'],['tub','water']]){const o=L.find(o=>o.k===p);if(o)b[to]=put(o)}   // where a weapon is heated and cooled
    return b}
  const home=b=>A.homes.find(o=>o.q===b.q),within=b=>!b.q||(o=>!!o&&o===A.inside())(home(b));   // within: the student is in the same room. The ferry's sign is outside
  // the bench is a model (models/realm/bench.glb: 1.9 m wide, tabletop at .79, anvil at .62, .08), with the hammer the student picks up lying on it
  function benchModel(){const g=A.piece('bench'),n0=g.children.length,B=(w,h,d,c,x,z)=>{const q=shadow(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c,{flatShading:true})));q.position.set(x,.79+h/2,z);q.rotation.y=.5;g.add(q)};
    B(.32,.045,.045,'#6d4526',.08,.2);B(.09,.09,.15,'#59626b',-.06,.276);g.userData.ham=g.children.slice(n0);g.scale.setScalar(.84);return g}
  const SAYS={craft:['Workbench','#ffd96a',2.3,2.3],cook:['Cooking pot','#ffb35a',2.3,1.75],trade:['Trading stand','#ffd96a',2.6,2.1]};   // words, color, how wide and how high up
  function raise(b){const g=b.g=b.job==='craft'?benchModel():b.job==='cook'?cook.model():new THREE.Group(),[words,c,w,h]=SAYS[b.job],T=A.labelTex(words,'',c),k=g.scale.x;g.position.set(b.x,b.y,b.z);g.rotation.y=b.yaw;scene.add(g);
    b.lab=A.shy(new THREE.Sprite(new THREE.SpriteMaterial({map:T.t,transparent:true,depthTest:false})));b.lab.scale.set(w/k*.7,w/k*.7/T.a,1);b.lab.position.y=h/k;b.lab.renderOrder=5;b.lab.userData.face=true;g.add(b.lab)}
  const stations=()=>[...benches,...cook.fires,...stands];
  // they show while their room does, and their words while the student is in it
  function showStations(){for(const b of stations()){const o=home(b),on=!!o&&!!o.room&&o.room.visible;if(on&&!b.g)raise(b);if(b.g){b.g.visible=on;b.lab.visible=within(b)&&!work&&!forge.on;if(b.fire&&on)solidForge(b,o)}}}
  // the forge is whole while the student works beside it. When the finished piece is held up the camera looks from behind it, so it fades as everything else does
  function solidForge(b,o){const m=b.forge||(b.forge=(at=>at&&at.children[0])(o.room.getObjectByName('forge')));if(m)m.material=m.userData.looks[+(smith.on&&within(b)&&smith.st!=='lift'&&smith.st!=='show')]}
  // villagers bring what they gathered to the shop: its front wall beside the door
  const goods=[];
  // the merchant beside the stall on the square trades too: over the front of the stall, and from any side of the merchant (px, pz)
  const sellers=[];
  function sellerIn(n){const a=A.stallOf(n.id),[cx,cz]=A.W2(n.x,n.y),x=cx+a.x,z=cz+a.z;sellers.push({id:'seller-'+n.id,node:n.id,job:'trade',verb:'Trade with the merchant',x,z,fx:x+Math.sin(a.yaw)*1.3,fz:z+Math.cos(a.yaw)*1.3,px:cx+a.mx,pz:cz+a.mz,yaw:a.yaw,r:.6})}

  // the ferry to the housing island leaves from Orcutt Village: a sign on a post, like the houses have. It takes the clearest spot around the square, out of the roads, off the houses and the paths to their doors
  const ferries=[];
  function spotFor(n,far,hw,gap){const paths=A.VILLAGE.filter(q=>q.n.id===n.id).flatMap(q=>q.walk.slice(1).map((w,i)=>[...q.walk[i],...w])),[cx,cz]=A.W2(n.x,n.y),ST=A.data().story||{},folk=[...(ST.folk||[]),...(ST.spots||[]).filter(s=>s.kind==='npc'&&s.id!=='dot').map(s=>[s.x,s.y])].map(q=>A.spotAt(...q)),stall=A.stallOf(n.id);let best=null,bs=-1;
    for(const d of far)for(let i=0;i<48;i++){const a=i/48*Math.PI*2,x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d;let room=9;
      if(gap&&paths.some(w=>A.segDist(x,z,...w)<gap+hw-.9))continue;
      if(!A.walkable(x,z)||!A.walkable(x+Math.sin(a)*1.2,z+Math.cos(a)*1.2)||Math.hypot(x-cx-stall.x,z-cz-stall.z)<4||things.some(t=>Math.hypot(t.x-x,t.z-z)<2.6)||folk.some(([u,v])=>Math.hypot(u-x,v-z)<4||Math.hypot(u-x+Math.sin(a)*1.1,v-z+Math.cos(a)*1.1)<4.5))continue;   // people start talking at 2.3
      for(const[u,v]of[[0,0],[-hw,0],[hw,0],[-hw,.5],[hw,.5],[0,.5],[0,-1.3],[-.6,-1.3],[.6,-1.3]]){if(!A.room(x+Math.sin(a)*v+Math.cos(a)*u,z+Math.cos(a)*v-Math.sin(a)*u,.48)){room=0;break}}
      if(!room)continue;const road=Math.min(3,A.roadDist(x,z));if(road<1.9)continue;const s=road-(d-4.9)*.9+Math.abs(heightAt(x,z)-heightAt(cx,cz))*-2;if(s>bs){bs=s;best={x,z,a}}}
    return best}
  function ferryIn(n){let s=null;for(const gap of[1.6,1.2,0])if(s=spotFor(n,[5.4,6.2,7,8,9.2,10.6,12,13.5],.9,gap))break;if(!s)return;const g=new THREE.Group(),yaw=s.a+Math.PI,y=heightAt(s.x,s.z);signPost({THREE,mat:c=>L(c)},g,{post:[0,0,0],role:'Island ferry'});g.position.set(s.x,y,s.z);g.rotation.y=yaw;scene.add(g);
    A.solidB(s.x,s.z,.5,.4,yaw);ferries.push({id:'ferry-'+n.id,node:n.id,job:'sail',x:s.x,z:s.z,fx:s.x+Math.sin(yaw)*1.1,fz:s.z+Math.cos(yaw)*1.1,yaw,g,r:.3})}

  /* ---------- working ---------- */
  const TELL=4000;let ended=null;   // how long the others are told that something is cut down
  let R=null,M0=null,work=null,linger=null,near=null,w=0,lastJob=null,lastPose=null,tail=0,camK=0,slow=0,pk={berry:[-.06,.33,.27],left:false};
  const TOP={chop:1.22,mine:1.12},WIND=.8,LOOP=1.5,DROP=.32;   // a swing: wind up, drop, stick, pull free into a shorter wind-up
  const pose=(t,p)=>{const s=sample(t.job,p);if(t.job==='chop')s.hand.y+=t.lift*Math.min(1,Math.max(0,(p-1)*1.6));return s};
  const VERB={chop:'Chop',mine:'Mine',pick:'Pick',craft:'Use the workbench',cook:'Cook',trade:'Open the trading stand',sail:'Take the ferry to the housing island'};
  const nameOf=t=>t.o&&t.o.plain?(t.kind==='crystal'?'crystal':'rock'):mats().names[matOf(t)];   // an ordinary rock: two hits, or one clean one, and it gives only as it breaks: 1 of the region's metal, 2 for a clean hit. A crystal breaks the same way and gives 3 to 5 shards (Albert, Dec 22, 2026): 3 or 4, and 4 or 5 for a clean hit
  // the side of the model that faces the student along bearing a, for finding where the tool lands
  const hitM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  function target(t,W,a){const k=1/t.s,b=a-t.rot,chop=t.job==='chop',c=chop?W.trunk:{x:0,z:0},y=chop?cutAt(t):.9+deep(t);
    const m=new THREE.Mesh(facing(W.geo,c.x,c.z,Math.sin(b),Math.cos(b),chop?W.trunk.r*1.4:.6*k,(y-(chop?.5:1))*k,(y+1)*k),hitM);m.position.set(t.x,t.y,t.z);m.rotation.y=t.rot;m.scale.setScalar(t.s);m.updateMatrixWorld(true);return m}
  // a trunk hidden deep in branches (the pines) is stood in for by a plain post of the same width
  function post(t,W){const m=new THREE.Mesh(new THREE.CylinderGeometry(W.rad*.95,W.rad*.95,2.4,14),hitM);m.position.set(W.mid.x,t.y+cutAt(t)+.3,W.mid.z);m.updateMatrixWorld(true);return m}
  // stands the body at distance d from the thing along bearing a (from the thing to the student)
  const dummy=new THREE.Group();
  function stand(t,W,a,d){const c=W.mid,side=t.job==='chop'?Math.atan2(W.rad*.8,d):0;const x=c.x+Math.sin(a)*Math.hypot(d,t.job==='chop'?W.rad*.8:0),z=c.z+Math.cos(a)*Math.hypot(d,t.job==='chop'?W.rad*.8:0);return{x,z,yaw:a+Math.PI-side}}
  function tryAt(t,W,a,d){const p=stand(t,W,a,d);dummy.position.set(p.x,heightAt(p.x,p.z),p.z);dummy.rotation.y=p.yaw;dummy.updateMatrixWorld(true);if(t.job==='chop')t.lift=clamp((t.y+.08+cutAt(t)-dummy.position.y)/TALL-.39,-.16,.16);
    const c=contact(q=>place(tools[t.job],dummy,TALL,pose(t,q)),tools[t.job],EDGE[t.job],BODY[t.job],[W.hit],.05,t.job==='chop'?q=>Math.hypot(q.x-W.mid.x,q.z-W.mid.z)<W.rad*1.35:undefined);return{...p,d,stop:c.stop,point:c.point}}
  const AIM={chop:1.8,mine:1.8};   // how far through the swing the tool should land
  // a spot with nothing else in the way, starting from the side the student is on, where the swing lands well
  function findSpot(t,W,by=me,quick){const a0=Math.atan2(by.x-W.mid.x,by.z-W.mid.z);let plain=null,tries=0;
    const clear=p=>{if(!A.walkable(p.x,p.z))return false;const q=A.pushOut(p.x,p.z,.38);return q&&Math.hypot(q[0]-p.x,q[1]-p.z)<.03};
    for(let i=0;i<16;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.39;
      if(t.job==='pick'){const d=.5*W.s+.36,p={x:t.x+Math.sin(a)*d,z:t.z+Math.cos(a)*d,yaw:a+Math.PI,d};if(clear(p))return p;continue}
      const p0d=W.rad*(t.job==='chop'?.6:1)+(t.job==='chop'?1.02:.83);let d=p0d,best=null;const p0=stand(t,W,a,d);if(!clear(p0))continue;
      // where no good landing is found (a steep slope, thick branches), the swing simply ends at the near side
      if(!plain){const s=Math.sin(a)*W.rad*.8,c=Math.cos(a)*W.rad*.8;plain={...p0,a,d,stop:AIM[t.job],e:0,plain:1,point:V(W.mid.x+s,t.y+(t.job==='chop'?cutAt(t):.9+deep(t)),W.mid.z+c)}}
      if(quick){if(t.job==='chop')t.lift=clamp((t.y+.08+cutAt(t)-heightAt(p0.x,p0.z))/TALL-.39,-.16,.16);return plain}   // a villager's swing isn't measured: that takes 20 to 70 ms
      if(tries++>2)break;if(W.hit)W.hit.geometry.dispose();W.hit=W.post?post(t,W):target(t,W,a);
      for(let k=0;k<9;k++){if(k===3&&!best.point&&t.job==='chop'&&!W.post){W.post=1;W.hit.geometry.dispose();W.hit=post(t,W);d=p0d;best=null;k=0}
        const r=tryAt(t,W,a,d),e=r.point?r.stop-AIM[t.job]:.5;r.e=Math.abs(e);if(!best||r.e<best.e)best=r;if(r.e<.06)break;d=clamp(d-clamp(e*(k<4?.8:.45),-.3,.3),.5,3)}
      if(best.point&&clear(best)){tryAt(t,W,a,best.d);return best}}
    if(plain){tryAt(t,W,plain.a,plain.d)}return plain}
  function start(t){if(work||!t)return;if(t.job==='craft'){B.bench&&B.bench();return}if(t.job==='cook'){B.cook&&B.cook();return}if(t.job==='trade'){B.market&&B.market(t.node);return}if(t.job==='sail'){B.island&&B.island();return}
    const G=mats();if(G.used>=G.bag&&t.o.ore!=='shard'&&!(t.job==='pick'&&G.reg[t.reg].food)){A.say('Your bag is full. The workbench in a smithy stores what you carry.',3600);return}
    if(t.job!=='pick'&&!G.tools){A.say('You need tools for this. Bram the miller, in Orcutt Village, knows where some are.',3800);return}
    if(t.job==='pick'){const b=plants.get(t.id);if(!b)return;const W={s:b.s,mid:V(t.x,0,t.z)},sp=findSpot(t,W);if(!sp){A.say('There’s no room to pick here.');return}go(t,W,sp);return}
    prop(fileOf(t),parts=>{if(!parts||work||down.has(t.id))return;const geo=partOf(parts),W={parts,geo,trunk:null};
      if(t.job==='chop'){W.trunk=trunkAt(geo,footOf(t),KIND[t.kind].w*1.3/KIND[t.kind].s);W.rad=W.trunk.r*t.s;W.mid=V(W.trunk.x,0,W.trunk.z).applyAxisAngle(UP,t.rot).multiplyScalar(t.s).add(V(t.x,0,t.z))}else{W.rad=t.r*.8;W.mid=V(t.x,0,t.z)}
      setProp(t.id,false);const sp=findSpot(t,W);if(!sp){setProp(t.id,true);A.say(t.job==='chop'?'There’s no room to swing here.':'There’s no room to swing at this rock.');return}
      W.whole=shadow(new THREE.Mesh(geo,propMat(fileOf(t),parts,KIND[t.kind].tint)));W.whole.position.set(t.x,t.y,t.z);W.whole.rotation.y=t.rot;W.whole.scale.setScalar(t.s);scene.add(W.whole);go(t,W,sp)})}
  // which side the camera swings round to: the one with less in the way
  function sideOf(t,sp){const cost=[1,-1].map(sd=>{const a=sp.yaw+Math.PI+sd,dx=Math.sin(a),dz=Math.cos(a);let c=Math.abs(wrap(a-A.camYaw))*.5;for(const o of things){if(o===t||o.job==='pick'||down.has(o.id))continue;const x=o.x-sp.x,z=o.z-sp.z,f=x*dx+z*dz;if(f>0&&f<7&&Math.abs(x*dz-z*dx)<1.6)c+=1}return c});return cost[0]<=cost[1]?1:-1}
  function go(t,W,sp){work={t,W,sp,side:sideOf(t,sp),st:'go',at:0,s:0,hit:0,good:false,shut:-1};W.todo=t.job==='pick'?null:slices(t,W)}
  // cuts the model up while the student is still swinging, one slice a frame, so nothing stutters when it breaks
  function*slices(t,W){if(t.job==='chop'){W.pieces=cut(W.geo,UP,footOf(t));return}
    prop(STONE,()=>{});let list=[cut(W.geo,UP,footOf(t))[0]];yield;for(const[n,d]of[[V(1,.25,.3),.02],[V(-.25,.2,1),0],[V(.2,1,.1),.55]]){n.normalize();const next=[];for(const g of list){next.push(...cut(g,n,d));yield}list=next.filter(g=>g.attributes.position.count>8)}W.pieces={list}}
  function finish(){if(work.W.todo){for(const _ of work.W.todo);work.W.todo=null}}
  function stop(keep){if(!work)return;const{t,W}=work;linger=keep&&t.job!=='pick'?{sp:work.sp,side:work.side,t:1.9}:null;if(W.whole){scene.remove(W.whole);W.hit.geometry.dispose();if(!keep)setProp(t.id,true)}
    if(t.job==='pick'){const b=plants.get(t.id);if(b)b.tug=0}ring.className='';if(!keep&&t.hp<t.max)B.gathered();work=null}
  // the hand goes for the easiest bunch to reach
  function aim(t){const b=plants.get(t.id),g=R.piv;g.updateWorldMatrix(true,false);let best=9;for(let i=0;i<13;i++){if(!b.has[i])continue;const q=g.worldToLocal(b.in_.localToWorld(b.p.fruit[i].p.clone())).divideScalar(TALL),c=Math.max(0,q.z-.3)*4+Math.abs(Math.abs(q.x)-.07)+Math.abs(q.y-.33)*.5;if(c<best){best=c;pk={berry:[Math.max(-.16,-Math.abs(q.x)),clamp(q.y,.25,.39),clamp(q.z+.01,.24,.28)],left:q.x>0,i}}}}
  function land(t,at,good){if(A.sound)A.sound(t.job,good);const n=good?2:1;t.hp-=n;const wood=t.job==='chop',b=plants.get(t.id);
    chips(at,wood?WOODC[t.kind]||'#e2b574':t.job==='mine'?t.o.cut:PLANT[t.reg].leaf[1],good?12:6,good?3:2);if(wood)chips(V(t.x,t.y+t.s*.65,t.z),'#8fae5a',good?8:4,1.6,.07);
    if(b){b.kick=1;b.ka=work.sp.yaw;const have=b.has.map((h,i)=>h?i:-1).filter(i=>i>=0),keep=Math.ceil(13*Math.max(0,t.hp)/t.max),f=b.p.fruit,from=f[pk.i||0].p;have.sort((x,y)=>f[x].p.distanceTo(from)-f[y].p.distanceTo(from)).slice(0,Math.max(0,have.length-keep)).forEach(i=>fruitSet(b,i,false))}else work.kick=1;
    const done=t.hp<=0,want=t.o.plain?(done?(t.o.ore==='shard'?2+n+Math.round(Math.random()):n):0):n+(done?(t.job==='pick'?2:3):0),k=matOf(t),got=B.gather(k,want),G=mats();G.used=got.used;
    if(got.n)float(at.clone().add(V(0,t.job==='pick'?.75:.35,0)),`${good?(t.job==='pick'?'Good pick! ':'Clean hit! '):''}+${got.n} ${mats().names[k]}`);
    const free=k==='shard',full=!free&&(got.n<want||got.used>=G.bag),eat=b&&G.reg[t.reg].food;   // a bush also gives food. Food and shards take no room in the bag
    if(done&&eat){const f=B.gather(eat,2);if(f.n)float(at.clone().add(V(0,1.05,0)),`+${f.n} ${G.names[eat]}`)}
    if(done){down.set(t.id,Date.now());ended={id:t.id,till:Date.now()+TELL};B.gathered(t.id);if(wood||t.job==='mine'){finish();if(wood)fell(t,work.W);else shatter(t,work.W)}t.hp=0;tail=wood?.8:t.job==='mine'?.8:1;stop(true)}
    else if(full&&!eat){tail=.6;stop()}
    if(full)A.say(`Your bag is full (${got.used} of ${G.bag}). Store it at a workbench in town.`,3800);
    else if(done)A.say(`${mats().names[k]}: ${got.have}.${free?'':` Bag ${got.used} of ${G.bag}.`}`,2600)}
  // where the swing is at time s: [how far through, how much the body sinks on after a hit]
  function swing(job,s,end){const top=TOP[job];if(s<WIND)return[top*ease(s/WIND),0];s=(s-WIND)%LOOP;if(s<DROP)return[Math.min(end,top+(s/DROP)**1.9*(end-top)),0];if(s<.52)return[end,Math.sin(Math.min(1,(s-DROP)/.13)*Math.PI/2)];const a=s-.52;return[lerp(end,top,ease(Math.min(1,a/.86))),Math.max(0,1-a*5)]}
  function pickAt(s){s%=2.3;return s<.45?1+ease(s/.45):s<.75?2+.4*(s-.45)/.3:s<1.15?2.4+.6*ease((s-.75)/.4):s<1.7?3+ease((s-1.15)/.55):4+ease((s-1.7)/.6)}
  // the ring closes toward one moment in each move. Pressing right then makes a clean hit, worth two
  const BEAT={pick:{first:.5+.75,loop:2.3,lead:.95},swing:{first:WIND,loop:LOOP,lead:.8}},GOOD=[-.26,.12];
  const beat=()=>{const b=BEAT[work.t.job==='pick'?'pick':'swing'],k=Math.max(0,Math.ceil((work.s-GOOD[1]-b.first)/b.loop));return{k,t:work.s-(b.first+k*b.loop),lead:b.lead}};
  function press(){if(forge.on){forge.press();return}if(dig.on)return;if(!work){if(near)start(near);return}if(work.st!=='work')return;const b=beat();if(work.shut===b.k||b.t<-b.lead)return;work.shut=b.k;const ok=b.t>=GOOD[0]&&b.t<=GOOD[1];if(ok)work.good=true;ring.className='on '+(ok?'yes':'no')}

  /* ---------- each frame ---------- */
  function tick(dt){// a few times a second: what is close, what grows back, and what needs drawing
    const now=Date.now();for(const[id,at]of down)if(now-at>BACK&&!propSeen(id)&&Math.hypot(byId.get(id).x-me.x,byId.get(id).z-me.z)>3)regrow(byId.get(id));
    for(const t of things){const d=Math.hypot(t.x-me.x,t.z-me.z);if(A.gone(t.id)){if(plants.has(t.id))plantOff(t.id);if(stumps.has(t.id))stumpOff(t.id)}else if(t.job==='pick'){if(d<30){if(!plants.has(t.id))plantOn(t,d)}else if(d>36&&plants.has(t.id))plantOff(t.id)}
      else if(down.has(t.id)){if(d<75&&!stumps.has(t.id))stumpLoad(t);else if(d>95)stumpOff(t.id)}}
    for(const n of A.data().nodes)if(n.t==='town'&&Math.hypot(A.W2(n.x,n.y)[0]-me.x,A.W2(n.x,n.y)[1]-me.z)<90)settle(n)
    if(mats()&&mats().island&&!ferries.length&&settled.has('g0'))ferryIn(A.data().nodes.find(n=>n.id==='g0'))}
  // the workbench, the cooking pot and the trading counter of a town, once
  const settled=new Set();
  function settle(n){if(!n.seen||!A.places[n.id]||settled.has(n.id))return;settled.add(n.id);sellerIn(n);
    for(const q of A.VILLAGE){if(q.n.id!==n.id||!WORK[q.role])continue;const b=station(q);if(!b)continue;(b.job==='craft'?benches:b.job==='cook'?cook.fires:stands).push(b);
      if(b.job==='trade')goods.push({node:n.id,x:q.dx,z:q.dz,yaw:q.rot})}}
  function look(){near=null;if(forge.on||dig.on||!mats()||A.busy()||A.maze()||A.data().story&&A.data().story.calm)return;
    {let bd=1.7;for(const b of[...stations(),...sellers,...ferries]){if(!within(b))continue;const d=Math.min(Math.hypot(b.fx-me.x,b.fz-me.z),b.px===undefined?9:Math.hypot(b.px-me.x,b.pz-me.z));if(d<bd){bd=d;near=b}}if(near)return}
    // of the things within reach, the one the student is facing: a rock beside a tree can still be picked out
    let bs=9;const mx=me.x,mz=me.z;for(const t of things){const dx=t.x-mx,dz=t.z-mz,far=t.r+1.8;if(dx*dx+dz*dz>far*far)continue;const l=Math.hypot(dx,dz)||1,d=l-t.r;if(d>=1.7||down.has(t.id)||A.gone(t.id))continue;
      const s=d+(1-(dx*Math.sin(me.yaw||0)+dz*Math.cos(me.yaw||0))/l)*1.5;if(s<bs){bs=s;near=t}}}
  const smith=makeForge(A,{TALL,chips,ring,onScreen,float,benches,rigOf:()=>R&&R.r}),cook=makeCook(A,{TALL,chips,ring,onScreen,float,rigOf:()=>R&&R.r,busy:()=>!!work||forge.on});
  // the workbench scene and the cooking scene, as one: whichever is playing (or still fading out) answers
  const at_=()=>cook.on||!smith.on&&(cook.k>smith.k||cook.fading)?cook:smith;
  const forge={get on(){return smith.on||cook.on},get st(){return at_().st},get state(){return at_().state},get k(){return at_().k},get zoom(){return at_().zoom||0},get focus(){return at_().focus},get sp(){return at_().sp},get side(){return at_().side},
    start:o=>!smith.on&&!cook.on&&(o.kind==='cook'?cook:smith).start(o),finish:r=>at_().finish(r),press:()=>at_().press(),end:()=>{smith.end();cook.end()},drive:(dt,il)=>at_().drive(dt,il),use:()=>at_().use(),body:(...a)=>at_().body(...a),after(dt,r){smith.after(dt,r);cook.after(dt,r)}};
  // the nearest thing for a quest step: a job, the workbench or the cooking pot, in the first land unless go names another ('mine:e:iron', 'bench:e'). It stays on one thing until that is gone or another is much closer
  let led=null;
  // 'fight:e:golem,wolf' is the nearest of those monsters that is about, 'fight:e' any of them. One beside a roaming boss comes last: nobody attacks a student there.
  // Those more than a level above the team are too strong: while an easier one was just beaten, the marker waits for that one, and otherwise the weakest comes first and its level is named
  // Answers [x, z, ms until it is back, level if it is too strong]. When all were just beaten: the place where the first of them comes back
  function guide(want){const[go,reg='g',ore]=want.split(':');
    if(go==='fight'){const lv=(A.data().story||{}).lv||99;let w=null,d=1e9,soon=null,left=1e9,hard=q=>q.lv>lv+1;for(const q of A.wild){if(q.r!==reg||q.off||ore&&!ore.split(',').includes(q.m.id))continue;const M=A.monAt(q.key);if(M.rest){if(q.tr)continue;if(!soon||hard(q)<hard(soon)||hard(q)===hard(soon)&&M.back<left){left=M.back;soon=q}continue}const l=Math.hypot(q.x-me.x,q.z-me.z)+(q.tr?25:0)+(A.bossBy(q.x,q.z)?1e4:0)+Math.max(0,q.lv-lv-1)*1e3;if(l<d){d=l;w=q}}if(w&&!(hard(w)&&soon&&!hard(soon)))return[w.x,w.z,0,hard(w)?w.lv:0];return soon?[soon.hx,soon.hz,left,hard(soon)?soon.lv:0]:null}
    if(go==='bench'||go==='fire'){const L=go==='bench'?benches:cook.fires,b=L.find(b=>b.node[0]===reg)||(want==='fire'?L[0]:null);return!b?null:within(b)?[b.x,b.z]:[b.q.dx,b.q.dz]}   // to the door first, then to the place in the room
    if(go==='stand'){const far=b=>Math.hypot(b.q.dx-me.x,b.q.dz-me.z),b=stands.filter(b=>b.q&&b.node[0]===reg).sort((a,b)=>far(a)-far(b))[0];return!b?null:within(b)?[b.x,b.z]:[b.q.dx,b.q.dz]}   // the nearest one of the land, in the same way
    let best=null,bd=1e9;for(const t of things)if(t.job===go&&t.reg===reg&&(!ore||matOf(t)===ore)&&!down.has(t.id)&&!A.gone(t.id)){const d=Math.hypot(t.x-me.x,t.z-me.z)+(t.o.plain?25:0);if(d<bd){bd=d;best=t}}
    if(led&&led.job===go&&led.reg===reg&&(!ore||matOf(led)===ore)&&!down.has(led.id)&&!A.gone(led.id)&&Math.hypot(led.x-me.x,led.z-me.z)<bd*1.4+2)best=led;led=best;return best?[best.x,best.z]:null}
  // what a villager needs to do the same work (realm-workers.js). They get no goods, and nothing of it is saved with a student
  const kit={get dig(){return dig},tools,rig,reach,swing,pose,pickAt,chips,fruitSet,sprigOf,TALL,WIND,DROP,LOOP,plants,down,things,
    get theirs(){return work&&work.t},
    // the thing as something to work on, then where to stand for it when coming from `by`
    ready(t,by,then){if(t.job==='pick'){const W={s:clamp(t.s/1.2,.85,1.2),mid:V(t.x,0,t.z)};return then(W,findSpot(t,W,by))}
      prop(fileOf(t),parts=>{if(!parts)return then(null);const geo=partOf(parts),W={parts,geo,trunk:null};
        if(t.job==='chop'){W.trunk=trunkAt(geo,footOf(t),KIND[t.kind].w*1.3/KIND[t.kind].s);W.rad=W.trunk.r*t.s;W.mid=V(W.trunk.x,0,W.trunk.z).applyAxisAngle(UP,t.rot).multiplyScalar(t.s).add(V(t.x,0,t.z))}else{W.rad=t.r*.8;W.mid=V(t.x,0,t.z)}
        const sp=findSpot(t,W,by,true);then(W,sp,slices(t,W))})},
    bit:t=>t.job==='chop'?WOODC[t.kind]||'#e2b574':t.job==='mine'?t.o.cut:PLANT[t.reg].leaf[1],
    THEIRS,
    // a villager is on the way to it: what another one took some time ago has grown again, also when a student kept looking at it
    again(t){const at=down.get(t.id);if(at&&Date.now()-at>BACK&&Math.hypot(t.x-me.x,t.z-me.z)>3)regrow(t)},
    // it is done: the tree falls, the rock breaks, the bush is bare. seen: somebody is near enough to watch; left: for how long (ms), when it was done a while ago
    take(t,W,by,seen,left=THEIRS){down.set(t.id,Date.now()-BACK+left);t.hp=0;if(t.job==='pick'){const b=plants.get(t.id);if(b)for(let i=0;i<13;i++)fruitSet(b,i,false);return}setProp(t.id,false);if(seen&&W&&W.pieces){if(t.job==='chop')fell(t,W,by);else shatter(t,W)}}};
  const dig=makeDig({scene,me,heightAt,lean:A.lean,chips,maze:A.maze,held:A.held,sound:(k,n)=>A.hear(k,n)});
  // the same for a classmate (realm-matework.js), and what they are told of this student's work
  const mates=makeMateWork(A,{kit,benches,fires:cook.fires,busy:b=>[smith,cook].some(f=>f.on&&f.state.b===b)});
  function telling(){const L=[];if(dig.job&&dig.job.st==='work')L.push('Gd-'+dig.job.reg);if(ended&&Date.now()<ended.till)L.push('D'+ended.id);if(work&&work.st==='work')L.push('W'+work.t.id+'-'+Math.max(0,work.t.hp));
    const F=forge.on&&forge.state;if(F){const o=F.o,st=F.st==='go'?F.next||(o.resume?'ask':'lay'):F.st,n=st==='lift'||st==='show'?F.dish?F.dish.length:F.r||0:'';
      L.push('F'+(o.kind==='cook'?'m_'+o.meal:o.tome?'t_'+o.tome:o.stone?'s':o.kind==='raise'?`r_${o.reg}_${o.s}_${o.to}`:`c_${o.reg}_${o.s}_${o.set||''}`)+'-'+st+n)}return L.join(',')}
  // a classmate who isn't drawn here is done with this one
  function took(id){const t=byId.get(id);if(t&&!down.has(id)&&kit.theirs!==t)kit.take(t,null,me,false)}
  const api={kit,dig,mates,took,get telling(){return telling()},settle,guide,forge,fires:cook.fires,dishes:cook.DISH,get on(){return!!work||forge.on||dig.on},get camK(){return camK},get work(){return work},get near(){return near},things,down,stumps,plants,benches,stands,goods,ferries,falling,press,start,byId,BACK,get rig(){return R&&R.r},tryAt,findSpot,
    // before the student moves: where gathering wants to take them. il: how hard they are pushing to walk themselves
    drive(dt,il){
      if(forge.on)return forge.drive(dt,il);
      if(dig.on){if((slow-=dt)<=0){slow=.4;tick(dt)}return dig.drive(dt,il)}
      if(work&&(il>.25||A.held()||A.maze()||Math.hypot(me.x-work.sp.x,me.z-work.sp.z)>(work.st==='go'?9:1))){tail=0;stop()}   // walked off, or was taken somewhere else
      if(work&&A.gone(work.t.id)){tail=0;stop()}   // it made room for a roaming boss
      if((slow-=dt)<=0){slow=.4;if(!A.maze())tick(dt)}
      if(linger&&((linger.t-=dt)<=0||work||il>.25))linger=null;   // the camera stays a moment, to watch it fall
      if(!work)return null;const{t,sp:p,W}=work;work.at+=dt;
      if(work.st==='go'){let dx=p.x-me.x,dz=p.z-me.z,d=Math.hypot(dx,dz);if(d<.05||work.at>2.5){work.st='work';me.x=p.x;me.z=p.z;me.vx=me.vz=0;return{x:0,z:0}}
        // walk around the thing, never through it
        const v=Math.min(4,d/dt),nx=me.x+dx/d*v*dt,nz=me.z+dz/d*v*dt,cx=nx-W.mid.x,cz=nz-W.mid.z,r=Math.hypot(cx,cz)||1,min=Math.min(Math.hypot(p.x-W.mid.x,p.z-W.mid.z),Math.hypot(me.x-W.mid.x,me.z-W.mid.z)+v*dt),k=r<min?min/r:1,ox=me.x,oz=me.z;
        me.x=W.mid.x+cx*k;me.z=W.mid.z+cz*k;return{x:(me.x-ox)/dt,z:(me.z-oz)/dt}}
      return{x:0,z:0}},
    // how far off the student's work is, for whoever shares the F button: 0 with a tool in hand, else the way to the workbench, fire, stall or ferry they stand at
    get mine(){return forge.on||work||dig.on?0:near&&near.fx!=null?Math.hypot(near.fx-me.x,near.fz-me.z):9},
    // the same for anything F would use here, trees, rocks and bushes too
    get reach(){return near&&!forge.on&&!work&&near.fx==null?Math.hypot(near.x-me.x,near.z-me.z):this.mine},
    // what the shared F button offers here, or null (realm3d.html shows it and runs it)
    use(){if(forge.on)return forge.use();if(dig.on)return null;if(work)return work.st==='work'?[work.t.job==='pick'?'Pick!':'Swing!',press]:null;return near?[VERB[near.job]&&!near.hp?near.verb||VERB[near.job]:`${VERB[near.job]} ${nameOf(near)}`,press]:null},
    // the student's body: M is its model. mix moves the walking clips on
    body(M,dt,mix){if(M!==M0){M0=M;R={piv:M.piv,r:rig(M.piv,TALL)}}
      const r=R.r;r.before();mix();r.after();const f=forge.body(M.piv,M,dt)||dig.body(M,dt);if(f){r.pose(f[0],f[1],f[2],f[3]);for(const k in tools)tools[k].visible=false;w=0;return}let s=null,give=0,job=lastJob;
      if(work&&work.st==='work'){const{t,W}=work,first=work.s===0;job=lastJob=t.job;work.s+=dt;if(W.todo&&W.todo.next().done)W.todo=null;
        const turn=wrap(work.sp.yaw-(me.yaw||0));me.yaw=(me.yaw||0)+turn*Math.min(1,dt*12);M.yaw=me.yaw;M.piv.rotation.y=M.yaw+M.off;
        if(t.job==='pick'){const b=plants.get(t.id);if(first)work.n=0;const q=work.s-.5,c=q<0?0:q%2.3,n=Math.max(0,Math.floor(q/2.3));if(n!==work.n||first){work.n=n;work.got=work.in=false}
          if(!work.aim||work.aim!==n+1){if(Math.abs(turn)<.1){aim(t);work.aim=n+1}}
          const p=q<0?ease(work.s/.5):pickAt(q);s=reach(p,pk);b.ka=work.sp.yaw;b.tug=q<0||c<.45?0:c<.75?.012*Math.sin(c*70):c<1?.17*Math.min(1,(p-2.4)/.22):0;
          if(q>0&&!work.in&&c>.35){work.in=true;for(const k of['Left','Right'])chips(r.fist(k),PLANT[t.reg].leaf[1],3,1.2,.04)}
          if(q>0&&!work.got&&c<1.2&&p>=2.62){work.got=true;b.tug=0;const g=work.good;work.good=false;lastPose={p,reg:t.reg};land(t,r.fist(pk.left?'Left':'Right'),g)}else lastPose={p,reg:t.reg}}
        else{const end=work.sp.stop;let p;[p,give]=swing(t.job,work.s,end);s=pose(t,p);lastPose={p,t};const n=Math.floor((work.s-WIND-DROP)/LOOP)+1;
          if(n>work.hit){work.hit=n;const g=work.good;work.good=false;land(t,work.sp.point.clone(),g)}
          if(work&&W.whole){work.kick=Math.max(0,(work.kick||0)-dt*3.2);const q=Math.sin(work.kick*22)*work.kick*.03;W.whole.rotation.x=q;W.whole.rotation.z=q*.7}}
        w=lerp(w,1,Math.min(1,dt*12))}
      else if(tail>0&&lastPose){tail-=dt;if(job==='pick'){lastPose.p=Math.min(4,lastPose.p+dt*(lastPose.p<3?3.6:2.4));s=reach(lastPose.p,pk)}else{if(tail<.55)lastPose.p=Math.max(1.5,lastPose.p-dt*1.1);s=pose(lastPose.t,lastPose.p)}}
      else{w=lerp(w,0,Math.min(1,dt*9));if(w<.01)w=0;if(w&&lastPose)s=job==='pick'?reach(lastPose.p,pk):pose(lastPose.t,lastPose.p)}
      for(const k in tools)tools[k].visible=w>.4&&k===job;
      if(s&&w)r.pose(s,w,job==='pick'?null:tools[job],give);
      if(sprig)sprig.visible=false;
      if(job==='pick'&&w>.5&&lastPose&&lastPose.p>2.5&&lastPose.p<3.92){sprig=sprigOf(lastPose.reg);const a=me.yaw,p=lastPose.p,k=p>3.4?Math.max(0,1-(p-3.4)/.5):1;sprig.visible=true;sprig.position.copy(r.fist(pk.left?'Left':'Right'));sprig.scale.setScalar(.55+.45*k);sprig.quaternion.setFromUnitVectors(UP,V(Math.sin(a)*.8*(2*k-1),.9*k+.12,Math.cos(a)*.8*(2*k-1)).normalize())}
      for(const[id,b]of plants){if(b.grow<1){b.grow=Math.min(1,b.grow+dt*.8);b.g.scale.setScalar(b.s*b.grow);if(b.grow===1)setProp(id,false)}if(b.kick>0)b.kick=Math.max(0,b.kick-dt*2.2);const on=work&&work.t.id===id&&work.st==='work';if(!on&&!b.live&&!b.kick&&!b.tug)continue;const a=b.kick>0?.17*b.kick*b.kick*Math.cos((1-b.kick)*19):b.tug,ka=b.ka-b.g.rotation.y;b.in_.quaternion.setFromAxisAngle(V(Math.cos(ka),0,-Math.sin(ka)),-a);rustle(b,dt,on&&w>.5?['Left','Right'].map(k=>r.fist(k)):null)}},
    // after the student has moved: the button, the ring, the camera and everything that is falling
    after(dt){life(dt);dig.step(dt);look();showStations();document.body.classList.toggle('working',!!work);if(R)forge.after(dt,R.r);
      camK=lerp(camK,work||dig.on?1:linger?.55:0,1-Math.exp(-dt*(work?2.6:3.4)));if(camK<.002)camK=0;
      if(work&&!A.dragging()){const c=A.camYaw;A.camYaw=c+wrap(work.sp.yaw+Math.PI+work.side-c)*Math.min(1,dt*2.5)}
      if(work&&work.st==='work'){const b=beat(),t=work.t,k=clamp(-b.t/b.lead,0,1),[x,y]=onScreen(V(t.x,me.g.position.y+(t.job==='pick'?1.5:1.95),t.z)),on=b.t>=-b.lead,narrow=innerWidth<=600;if(!on)ring.className='';else if(work.shut!==b.k)ring.className='on';ring.style.transform=`translate(${clamp(x,60,innerWidth-(narrow?130:60))}px,${Math.max(y,60)}px)`;ring.lastChild.style.transform=`scale(${(1+k*1.3).toFixed(3)})`}   // a wide rock's middle can lie past the edge of an upright phone. At the right the counter of what was gathered has its place
      else if(ring.className&&!forge.on)ring.className=''}};
  return api}
