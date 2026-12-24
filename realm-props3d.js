/* Things in the 3D arena that are not fighters: Thornback's roots, the Colossus's plates, the Leviathan's harbor bells, Frostfang's fires, the Arbiter's scales, the Eraser Wraith's pages, the Blank's story, and what the bosses' Cataclysms bring down on the team
   (RlProp3 at the end: scythe, vines, fangs of ice, eraser, and the Blank's page; realm-bossfx.js moves them).
   A box of the battle screen asks for one with data-prop="<name>". It stands on that box's place on the floor, in the same picture as the
   fighters, so they pass in front of it and behind it like behind any real thing, and it gets the light and the shadows of the arena.
   data-up="0": under the floor. data-ring="1": the bell swings and shines. data-heat: how high its fire burns, 0 to 1. data-weight: how far its scale has tipped, 0 to 1. data-ink: how much of its page is written, 0 to 1. data-lines, data-inks: how much each student has
   written on a page of the story (0 to 1), and in which color; data-full="1": it shines. data-size: how large it is, 1 as a rule. Until a model is there, the painted picture of the box shows. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {clone} from './three-skel.js';
import {decoder} from './renbattle/brontos3d.js';
import * as water from './realm-water3d.js';

const BASE=new URL('.',import.meta.url).href;
// file, and its height in the units of the arena (a fighter's square is BH.man high). swing: the part that hangs and moves
const PROPS={seabell:{file:'models/realm/seabell.glb',tall:2.75,swing:'swing',shine:'#ffae2e'},
  // fire: where its flames stand and how wide the bowl is there, as parts of its height
  firebowl:{file:'models/realm/maze-s-firebowl.glb',tall:1.85,fire:[.66,.62],shine:'#ff7a22'},
  // scale: the height of its pivot, the length of an arm, how large a pan is, in the units of its model (post and beam); r: how much room it takes
  judgescale:{file:'models/realm/maze-t-scale.glb',tall:3.15,scale:[2.17,.99,1],r:1.4,shine:'#ffcf5a'},
  // page: the middle of its sheet, how wide and high the writing is, and how the sheet is turned and leans, in the units of its model
  namepage:{file:'models/realm/maze-d-tablet.glb',tall:3.1,page:[-.01,.9,.12,.6,.86,-.197,.05],r:.95,shine:'#ffd98a'},
  // lines: the same for a page with a line from every student
  storypage:{file:'models/realm/maze-a-tablet.glb',tall:3.1,lines:[0,.98,.045,.66,1.06,0,0],r:.95,shine:'#ffd98a'},
  // broken: what is left of it once it is cut, and how high that is. turn: its front faces the students
  root:{file:'models/realm/root-living.glb',tall:2.95,broken:['root-broken',1.62],turn:Math.PI/2,r:.85,light:1.6},
  plate:{file:'models/realm/plate.glb',tall:3.1,broken:['plate-broken',.9],turn:0,r:1.05,light:1.15,sink:.3}};
// the flame of the battle effects (fx3-flame: 16 pictures), as a sprite that always looks at the camera
let flameTex=null;
function flames(it,P){if(!flameTex){flameTex=new THREE.TextureLoader().load(BASE+'art/fx3-flame.webp');flameTex.colorSpace=THREE.SRGBColorSpace}
  it.fire=[[0,-.22,1],[-.31,-.1,.66],[.3,-.06,.7],[.03,.06,.54]].map(([x,z,s],i)=>{const t=flameTex.clone();t.repeat.set(1/16,1);const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.center.set(.5,.05);m.renderOrder=7+i;m.position.set(x*P.fire[1]*P.tall*.8,P.fire[0]*P.tall,z*P.fire[1]*P.tall*.8);m.userData={s,t:i*.37};it.g.add(m);return m})}
// a scale in balance with what lies in its pans: a stone on the left, and light on the right, one crystal for each right answer
const gild=(o,c,x,g)=>o.traverse(m=>{if(!m.isMesh)return;m.material=m.material.clone();m.material.color.setRGB(...c);if(g){m.material.emissive.set(g);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=x}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=5});
async function pans(it,P){const[pan,stone,crystal]=await Promise.all(['maze-t-scalepan','stone','crystal'].map(load));if(!pan||!stone||!crystal)return false;const[y,arm,k]=P.scale,b=new THREE.Group(),beam=it.o.getObjectByName('beam');
  b.position.y=y;beam.position.y-=y;it.o.add(b);b.add(beam);beam.scale.y*=1.35;beam.scale.z*=1.5;beam.position.y*=1.35;const post=it.o.getObjectByName('post');post.scale.x*=1.3;post.scale.z*=1.3;gild(it.o,[2.5,1.45,.4]);it.o.traverse(m=>{if(m.isMesh){m.material.emissive.set(P.shine);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=0;it.mats.push(m.material)}});
  const put=(f,w,x,z,turn)=>{const o=clone(f.s),s=w/(2*f.r);o.scale.setScalar(s);o.position.set(x,.1,z);o.rotation.y=turn;return o};
  it.pans=[-1,1].map(s=>{const g=new THREE.Group(),p=clone(pan.s);gild(p,[3,1.7,.45]);g.add(p);g.scale.setScalar(k);g.userData={s,h:pan.h*k,arm,y};it.o.add(g);return g});
  const rock=put(stone,.72,0,0,.6);gild(rock,[.34,.3,.42]);it.pans[0].add(rock);it.light=[[-.16,.06,.4],[.2,-.05,2.2]].map(([x,z,t])=>{const o=put(crystal,.58,x,z,t);gild(o,[1.6,1.35,.8],1.1,'#ffdc8c');o.userData.k=o.scale.x;o.visible=false;it.pans[1].add(o);return o});it.tip=0;it.v=0;return true}
// a sheet that gets written, line after line. The ink lies just in front of it
let inkPic=null;
function writing(){if(inkPic)return inkPic;const c=document.createElement('canvas'),W=c.width=384,H=c.height=560,n=c.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a);n.lineCap=n.lineJoin='round';n.strokeStyle='#fff';
  for(let y=84;y<H-8;y+=92){let x=rnd(8,30);const end=W-rnd(14,70);while(x<end-40){n.beginPath();n.moveTo(x,y);n.lineWidth=rnd(11,14);for(let j=0,L=rnd(4,10)|0;j<L&&x<end;j++){const h=j%2?rnd(-2,4):Math.random()<.25?58:rnd(28,36);n.quadraticCurveTo(x+4,y-h-8,x+17,y-h);x+=20}n.stroke();x+=32}}
  inkPic=new THREE.CanvasTexture(c);inkPic.anisotropy=4;return inkPic}
function sheetOf(it,P){const[x,y,z,w,h,turn,lean]=P.page,s=new THREE.Group(),m=new THREE.MeshBasicMaterial({map:writing().clone(),color:'#2b1458',transparent:true,depthWrite:false,side:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),g=new THREE.PlaneGeometry(w,h).translate(0,-h/2,0),o=new THREE.Mesh(g,m);
  s.position.set(x,y,z);s.rotation.set(-lean,turn,0,'YXZ');s.translateZ(.075);o.position.y=h/2;o.renderOrder=6;s.add(o);it.o.add(s);it.ink=o;it.w=0;
  // the model's sheet looks a little to the side: turned back to the students
  const g0=new THREE.Group();it.o.rotation.y=-turn;g0.add(it.o);it.o=g0}
// a page with one line for each student, in their color, written from left to right
function linesOf(it,P){const[x,y,z,w,h,turn,lean]=P.lines,s=new THREE.Group();s.position.set(x,y,z);s.rotation.set(-lean,turn,0,'YXZ');it.o.add(s);it.lines=[];it.sheet=s;it.size=[w,h]}
function pens(it,d,dt){const V=(d.lines||'').split(',').map(Number),C=(d.inks||'').split(','),[w,h]=it.size;
  if(it.lines.length!==V.length){for(const o of it.lines){it.sheet.remove(o);o.material.map.dispose();o.material.dispose();o.geometry.dispose()}
    it.lines=V.map((_,i)=>{const t=writing().clone(),b=h/V.length,g=new THREE.PlaneGeometry(w,b*.84).translate(w/2,0,0),o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,color:C[i],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));t.offset.y=.646-.1643*i;t.repeat.y=.3286;   // two of the sheet's six rows
      o.position.set(-w/2,h/2-b*(i+.5),0);o.renderOrder=6;o.userData.v=0;it.sheet.add(o);return o})}
  it.lines.forEach((o,i)=>{const q=o.userData;q.v+=Math.sign(V[i]-q.v)*Math.min(Math.abs(V[i]-q.v),dt*(V[i]>q.v?1.1:2.4));o.visible=q.v>.01;o.scale.x=Math.max(.01,q.v);o.material.map.repeat.x=q.v});
  it.gold=(it.gold||0)+((d.full==='1'?1:0)-(it.gold||0))*(1-Math.exp(-dt*4));for(const m of it.mats)m.emissiveIntensity=.12+(.5+.1*Math.sin(it.t*3))*it.gold}
const files={},all=new Map(),TUG=.2;
// the thing of this box as a skill's own 3D effects want to see one they strike (cast in renbattle/live-fx.js): its place, its size and its body. Null while it isn't there
export function figure(uid){const el=document.getElementById('rlu-'+uid),it=el&&all.get(el);if(!it||!it.o||!it.o.visible||it.up<.3)return null;const P=PROPS[it.name],k=+el.dataset.size||1,h=P.tall*k,r=it.r*k;
  const f=it.fig||(it.fig={unit:el,foe:true,lift:null,api:{},see:{p:new THREE.Vector3()},box:new THREE.Box3()});f.api.root=it.o;f.h=f.unitH=h;f.box.min.set(-r,0,-r);f.box.max.set(r,h,r);f.see.p.copy(it.o.position);return f}
const load=n=>files[n]||(files[n]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());const s=(await L.loadAsync(BASE+(PROPS[n]?PROPS[n].file:`models/realm/${n}.glb`))).scene,b=new THREE.Box3().setFromObject(s);return{s,h:b.max.y,r:Math.max(b.max.x-b.min.x,b.max.z-b.min.z)/2}})().catch(e=>{setTimeout(()=>delete files[n],4000);console.warn('no model',n,e);return null}));

async function make(scene,el,name){const it={el,name,up:0,t:Math.random()*9,push:0,glow:0};all.set(el,it);const f=await load(name);if(!f){all.delete(el);return}if(all.get(el)!==it)return;
  const P=PROPS[name],rest=P.broken&&await load(P.broken[0]);if(P.broken&&!rest){all.delete(el);return}if(all.get(el)!==it)return;
  it.o=clone(f.s);it.k=P.tall/f.h;it.r=f.r*it.k;it.o.scale.setScalar(it.k);it.swing=it.o.getObjectByName(PROPS[name].swing);it.mats=[];
  it.o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=5});
  if(it.swing)it.swing.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.set(PROPS[name].shine);m.material.emissiveIntensity=0;it.mats.push(m.material)}});
  if(P.fire){const g=it.g=new THREE.Group();it.o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.set(P.shine);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=0;it.mats.push(m.material)}});g.add(it.o);it.o=g;it.heat=0;flames(it,P)}
  if(P.scale){if(!await pans(it,P)||all.get(el)!==it){if(all.get(el)===it)all.delete(el);return}it.r=P.r}
  if(P.page){it.o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.set(P.shine);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=.12;it.mats.push(m.material)}});sheetOf(it,P);it.r=P.r}
  if(P.lines){const g=new THREE.Group();it.o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.set(P.shine);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=.12;it.mats.push(m.material)}});linesOf(it,P);g.add(it.o);it.o=g;it.r=P.r}
  if(P.broken)cut(it,P,rest);
  scene.add(it.o);el.classList.add('prop3')}
// something that breaks for good: whole and broken stand on the same spot, and only one of them shows. A withered one turns gray
function cut(it,P,b){const g=new THREE.Group(),whole=it.o,rest=clone(b.s);rest.scale.setScalar(P.broken[1]/b.h);whole.rotation.y=rest.rotation.y=P.turn;whole.position.y=-(P.sink||0);g.add(whole,rest);
  for(const o of[whole,rest])o.traverse(m=>{if(!m.isMesh)return;m.material=m.material.clone();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=5;it.tint=[...it.tint||[],m.material]});
  it.o=g;it.whole=whole;it.rest=rest;it.kw=whole.scale.x;it.kr=rest.scale.x;it.r=P.r;it.dead=it.el.classList.contains('dead');it.cut=it.dead?1:0;it.gray=0}
function cutting(it,dt){const c=it.el.classList,dead=c.contains('dead'),quiet=c.contains('co-quiet'),on=dead&&!quiet;it.cut+=((on?1:0)-it.cut)*(1-Math.exp(-dt*(on?16:6)));it.gray+=((quiet?1:0)-it.gray)*(1-Math.exp(-dt*3));
  const w=1-it.cut,a=.035*Math.sin(it.t*13)*it.push;it.whole.visible=w>.04;it.rest.visible=it.cut>.3;it.whole.scale.set(it.kw*(1+.12*it.cut),it.kw*Math.max(.02,w)*(1-.12*it.gray),it.kw*(1+.12*it.cut));it.rest.scale.setScalar(it.kr*Math.min(1,.7+.3*it.cut));
  it.whole.rotation.x=a;it.whole.rotation.z=a*.6;for(const m of it.tint){m.color.setScalar(PROPS[it.name].light*(1-.55*it.gray));if(m.emissiveMap)m.emissiveIntensity=(1+.12*Math.sin(it.t*2.3))*(1-.85*it.gray)}}
function drop(scene,it){all.delete(it.el);it.el.classList.remove('prop3');if(it.o)scene.remove(it.o);if(it.mats)it.mats.forEach(m=>m.dispose());if(it.tint)it.tint.forEach(m=>m.dispose());if(it.lines)for(const o of it.lines){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}if(it.ink){it.ink.material.map.dispose();it.ink.material.dispose();it.ink.geometry.dispose()}if(it.fire)it.fire.forEach(m=>{m.material.map.dispose();m.material.dispose()})}
export const clear=scene=>{for(const it of[...all.values()])drop(scene,it);for(const o of[...loose])RlProp3.drop(o);stage=null};
// once for every picture. floor: how high the ground is at a place
export function place(scene,dt,floor){stage=scene;early();for(const o of[...loose])if(performance.now()-o.userData.seen>1500)RlProp3.drop(o);   // its move was broken off
  for(const it of[...all.values()])if(!it.el.isConnected||it.el.dataset.prop!==it.name)drop(scene,it);
  for(const el of document.querySelectorAll('.rlb-u[data-prop]'))if(!all.has(el))make(scene,el,el.dataset.prop);
  for(const it of all.values()){const A=BH_AZ[it.el.id.slice(4)];if(!it.o)continue;if(!A){it.o.visible=false;continue}const d=it.el.dataset,up=d.up!=='0',ring=d.ring==='1';
    it.up+=((up?1:0)-it.up)*(1-Math.exp(-dt*(up?7:5)));it.o.visible=it.up>.02;if(!it.o.visible)continue;
    it.o.position.set(A.x,floor(A.x,A.z)-(1-it.up)*PROPS[it.name].tall*1.08,A.z);if(d.size)it.o.scale.setScalar(+d.size*(it.k1||(it.k1=it.o.scale.x)));
    // a skill that lifts who it hits only tugs at a thing
    if(it.fig&&it.fig.lift){const L=it.fig.lift;it.o.position.x+=L[0]*TUG;it.o.position.y+=L[1]*TUG;it.o.position.z+=L[2]*TUG;it.o.rotation.z=L[3]}else if(it.fig)it.o.rotation.z=0;
    // a blow sets it swinging; once it rings it does not stop
    const hit=it.el.classList.contains('hit');if(hit&&!it.hit)it.push=1;it.hit=hit;it.push+=((ring?.8:0)-it.push)*(1-Math.exp(-dt*(ring?6:1.3)));it.t+=dt;
    if(it.whole)cutting(it,dt);
    if(it.swing)it.swing.rotation.z=Math.sin(it.t*(ring?6.2:5))*.36*it.push;
    it.glow+=((ring?1:0)-it.glow)*(1-Math.exp(-dt*5));for(const m of it.mats)m.emissiveIntensity=it.fire?.9*it.heat*(.88+.12*Math.sin(it.t*11)):.62*it.glow*(.85+.15*Math.sin(it.t*6.2));
    // the beam follows the weight like a real one: it swings a little past, and settles
    if(it.pans){const w=+d.weight||0,n=Math.min(dt,.05);it.v+=((w-it.tip)*26-it.v*4.2+(hit?(it.tip<.5?1.1:-1.1):0))*n;it.tip+=it.v*n;const a=.27-.54*it.tip;it.pans[0].parent.children.find(o=>o.type==='Group'&&!it.pans.includes(o)).rotation.z=a;
      for(const p of it.pans){const q=p.userData;p.position.set(q.s*q.arm*Math.cos(a),q.y+q.s*q.arm*Math.sin(a)-q.h,0)}
      it.light.forEach((o,i)=>{const on=w>=(i?.9:.25)?1:0,s=o.userData.s=(o.userData.s||0)+(on-(o.userData.s||0))*(1-Math.exp(-dt*7));o.visible=s>.03;o.scale.setScalar(o.userData.k*s)});
      it.gold=(it.gold||0)+((w>.9?1:0)-(it.gold||0))*(1-Math.exp(-dt*4));for(const m of it.mats)m.emissiveIntensity=.55*it.gold*(.88+.12*Math.sin(it.t*3))}
    // the writing grows from the top; a page that is wiped loses it from the bottom, faster. A full page shines
    if(it.ink){const w=Math.min(1,+d.ink||0),o=it.ink;it.w+=Math.sign(w-it.w)*Math.min(Math.abs(w-it.w),dt*(w>it.w?.55:1.6));o.visible=it.w>.01;o.scale.y=Math.max(.01,it.w);o.material.map.repeat.y=it.w;o.material.map.offset.y=1-it.w;
      it.gold=(it.gold||0)+((it.w>.98?1:0)-(it.gold||0))*(1-Math.exp(-dt*4));for(const m of it.mats)m.emissiveIntensity=.12+(.62+.12*Math.sin(it.t*3))*it.gold}
    if(it.lines)pens(it,d,dt);
    if(it.fire){it.heat+=((+d.heat||0)-it.heat)*(1-Math.exp(-dt*3.5));for(const m of it.fire){const q=m.userData,h=Math.max(0,Math.min(1,it.heat*1.5-(1-q.s)*.9)),z=PROPS[it.name].tall*1.55*q.s*(.35+.65*it.heat);q.t+=dt*1.7;m.visible=it.heat>.03&&h>.02;m.material.map.offset.x=Math.floor(q.t%1*16)/16;m.material.opacity=Math.min(1,h*1.6);const f=1+.09*Math.sin(it.t*13+q.s*40);m.scale.set(z*.667*(2-f),z*f,1)}}}}

/* ---------- things a boss's move brings with it ---------- */
const MOVES={'Thornback the Elder':['thornvine','vinearch'],'The Gilded Arbiter':['scythe'],'The Eraser Wraith':['eraser'],'Frostfang the Snowbound':['icefang']},got={},loose=new Set();
let stage=null,known=null;
// a boss who needs one is in this battle: fetch it before his turn
function early(){const b=typeof rlUI==='function'&&rlUI().b,B=b&&b.B;if(!B||B===known)return;known=B;for(const u of[...B.side[1],...(B.waves||[]).flat()])for(const n of MOVES[u.name]||[])if(!got[n])load(n).then(f=>{if(f)got[n]=f.s})}
export const RlProp3=window.RlProp3={
  // what stands on the field now, for whoever runs there (bhRound in realm-view.js): whose box it is, its place, how wide and how high it is
  things:()=>[...all.values()].filter(it=>it.o&&it.up>.3&&BH_AZ[it.el.id.slice(4)]).map(it=>({uid:it.el.id.slice(4),x:it.o.position.x,z:it.o.position.z,r:it.r*(+it.el.dataset.size||1),h:(it.cut>.5?PROPS[it.name].broken[1]:PROPS[it.name].tall)*(+it.el.dataset.size||1)*(1+1.1*(it.heat||0))})),
  // can it be shown now? If not, the move draws a simple picture of it instead
  has:n=>!!(stage&&got[n]),
  add(n){const o=clone(got[n]);o.userData.mats=[];o.traverse(m=>{if(!m.isMesh)return;m.material=m.material.clone();o.userData.mats.push(m.material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=6});o.rotation.order='YXZ';o.userData.seen=performance.now();o.visible=false;loose.add(o);stage.add(o);return o},
  // at: place, turn: [x, y, z] in radians, size: a number or [x, y, z], a: opacity
  set(o,at,turn,size,a=1){o.visible=a>.01;o.userData.seen=performance.now();o.position.set(...at);o.rotation.set(...turn);if(Array.isArray(size))o.scale.set(...size);else o.scale.setScalar(size);for(const m of o.userData.mats){if(m.transparent!==a<.99){m.transparent=a<.99;m.needsUpdate=true}m.opacity=a}},
  drop(o){loose.delete(o);if(o.parent)o.parent.remove(o);for(const m of o.userData.mats)m.dispose();if(o.userData.geo)o.userData.geo.dispose()},
  sheet:(...a)=>stage&&sheet(...a),
  // what: 'whirl', 'spout' or 'drops' of realm-water3d.js
  water(what,o){if(!stage)return null;const w=water[what](o);w.o.visible=false;loose.add(w.o);stage.add(w.o);return w}};

/* the Blank's page: a sheet of paper that really falls. Its points are held together by threads, it lies down over whoever stands
   under it (people: x, z, r and h, how wide and how high they are), and when it is ripped its two halves fly apart along the middle. */
let paper=null;
function paperPics(){if(paper)return paper;const W=2048,H=1024,C=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},rnd=(a,b)=>a+Math.random()*(b-a),tex=(c,color)=>{const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const a=C(),c=a.getContext('2d'),b=C(),d=b.getContext('2d'),i=C(),n=i.getContext('2d');c.fillStyle='#efe4c8';c.fillRect(0,0,W,H);
  // old paper: stains, a darker rim, fibers
  for(let k=0;k<90;k++){const x=rnd(0,W),y=rnd(0,H),r=rnd(60,330),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k%2?'rgba(255,250,232,.2)':'rgba(176,140,84,.1)');g.addColorStop(1,'rgba(200,170,110,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  for(const[x0,y0,x1,y1]of[[0,0,110,0],[W,0,W-110,0],[0,0,0,90],[0,H,0,H-90]]){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(120,80,34,.5)');g.addColorStop(.35,'rgba(150,108,56,.18)');g.addColorStop(1,'rgba(150,108,56,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  for(let k=0;k<2600;k++){const x=rnd(0,W),y=rnd(0,H),r=rnd(0,6.3),l=rnd(5,20);c.strokeStyle=k%3?'rgba(120,92,50,.13)':'rgba(255,255,255,.22)';c.lineWidth=rnd(.6,1.5);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(r)*l,y+Math.sin(r)*l);c.stroke()}
  c.lineWidth=3;for(let y=150;y<H-40;y+=82){c.strokeStyle='rgba(74,118,170,.42)';c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='rgba(190,60,72,.5)';c.lineWidth=5;c.beginPath();c.moveTo(190,0);c.lineTo(190,H);c.stroke();
  // creases, as heights
  d.fillStyle='#808080';d.fillRect(0,0,W,H);for(let k=0;k<70;k++){let x=rnd(0,W),y=rnd(0,H),r=rnd(0,6.3);for(let j=0;j<9;j++){const X=x+Math.cos(r)*70,Y=y+Math.sin(r)*70,w=rnd(10,30),nx=-Math.sin(r)*w,ny=Math.cos(r)*w,g=d.createLinearGradient(x-nx,y-ny,x+nx,y+ny);g.addColorStop(0,'rgba(128,128,128,0)');g.addColorStop(.48,'rgba(215,215,215,.5)');g.addColorStop(.54,'rgba(40,40,40,.5)');g.addColorStop(1,'rgba(128,128,128,0)');d.fillStyle=g;d.beginPath();d.moveTo(x-nx,y-ny);d.lineTo(X-nx,Y-ny);d.lineTo(X+nx,Y+ny);d.lineTo(x+nx,y+ny);d.fill();x=X;y=Y;r+=rnd(-.5,.5)}}
  // a page of handwriting, in no language: joined loops, one word after the other
  n.lineCap=n.lineJoin='round';n.strokeStyle='#2b1d57';for(let y=150,q=0;y<H-60;y+=82,q++){let x=230+(q%4===0?90:0);const end=W-rnd(80,q%4===3?1100:240);while(x<end){const L=rnd(2,8)|0;n.beginPath();n.moveTo(x,y-6);for(let j=0;j<L*2;j++){const up=j%2===0,h=up?(Math.random()<.22?rnd(46,58):rnd(22,30)):rnd(-3,4)-(Math.random()<.1?20:0),w=rnd(11,17);n.lineWidth=rnd(4.2,6);n.bezierCurveTo(x+w*.9,y-(up?4:h+18),x+w*(up?1.5:-.1),y-(up?h:26),x+w,y-(up?h:h+2));x+=w}n.stroke();x+=rnd(26,40)}}
  return paper={map:tex(a,1),bump:tex(b),ink:tex(i,1)}}
// x0, x1: the edges of the team, z: its place, y: the floor, high: how far up it starts
function sheet({x0,x1,y,z,people,high=9}){const P=paperPics(),half=30,N=half*2+2,M=34,w=x1-x0,dep=11.4,n=N*M,p=new Float32Array(n*3),old=new Float32Array(n*3),uv=new Float32Array(n*2),I=[],at=(i,j)=>j*N+i;
  // the middle is there twice: one ragged edge for each half
  const col=i=>(i>half?i-1:i)/(half*2),rag=Array.from({length:M},(_,j)=>(j%2?1:-1)*(.1+.24*Math.random()));
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=at(i,j),u=col(i),v=j/(M-1),X=u*w+(i===half||i===half+1?rag[j]:0);p[k*3]=x0+X;p[k*3+2]=z-dep*.43+dep*v;p[k*3+1]=y+high+.45*Math.sin(u*9+v*3)+1.6*(1-v);uv[k*2]=X/w;uv[k*2+1]=1-v;if(i<N-1&&i!==half&&j<M-1)I.push(k,k+N,k+1,k+1,k+N,k+N+1)}
  old.set(p);const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',pos);geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(I);
  // threads: to the neighbors, across, and to the one after next, which keeps paper stiff
  const T=[],R=[],seam=[],thread=(a,b,s)=>{T.push(a,b,s);R.push(Math.hypot(p[a*3]-p[b*3],0,p[a*3+2]-p[b*3+2]))};
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=at(i,j),same=(q)=>q<N&&(i<=half)===(q<=half);if(same(i+1))thread(a,at(i+1,j),1);if(j<M-1)thread(a,at(i,j+1),1);if(j<M-1&&same(i+1)){thread(a,at(i+1,j+1),.6);thread(at(i+1,j),at(i,j+1),.6)}if(same(i+3))thread(a,at(i+3,j),.3);if(j<M-3)thread(a,at(i,j+3),.3);if(i===half)seam.push(a,at(i+1,j))}
  const g=new THREE.Group(),lay=(m,o)=>{const x=new THREE.Mesh(geo,m);x.frustumCulled=false;x.renderOrder=o;g.add(x);return x},page=new THREE.MeshStandardMaterial({map:P.map,bumpMap:P.bump,bumpScale:5,roughness:.92,side:THREE.DoubleSide,transparent:true}),ink=new THREE.MeshStandardMaterial({map:P.ink,transparent:true,depthWrite:false,roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  // near: how much closer to the eye the paper counts as when it meets a fighter, so an ear or a wing tip that sticks into it stays hidden
  const near={value:0};for(const m of[page,ink])m.onBeforeCompile=q=>{q.uniforms.near=near;q.vertexShader='uniform float near;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 closer=projectionMatrix*vec4(mvPosition.xyz*(1.-near/length(mvPosition.xyz)),1.);gl_Position.z=closer.z/closer.w*gl_Position.w;')};
  const body=lay(page,7);body.castShadow=body.receiveShadow=true;lay(ink,8);g.userData={mats:[page,ink],geo,seen:performance.now()};loose.add(g);stage.add(g);
  let ripped=false,left=0,free=0;const H=1/90,mid=(x0+x1)/2;
  const step=()=>{if(ripped)free+=H;for(let k=0;k<n;k++){const a=k*3,drag=ripped?.975:.988;for(let c=0;c<3;c++){const v=(p[a+c]-old[a+c])*drag;old[a+c]=p[a+c];p[a+c]+=v}p[a+1]-=(ripped?9:38)*H*H}
    for(let r=0;r<7;r++){for(let q=0,e=0;q<T.length;q+=3,e++){const a=T[q]*3,b=T[q+1]*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(l-R[e])/l*.5*T[q+2];if(T[q+2]<.5&&l>R[e])continue;p[a]+=dx*f;p[a+1]+=dy*f;p[a+2]+=dz*f;p[b]-=dx*f;p[b+1]-=dy*f;p[b+2]-=dz*f}
      if(!ripped)for(let q=0;q<seam.length;q+=2){const a=seam[q]*3,b=seam[q+1]*3;for(let c=0;c<3;c++)p[a+c]=p[b+c]=(p[a+c]+p[b+c])/2}}
    for(let k=0;k<n;k++){const a=k*3;if(free<.2)for(const o of people){const dx=p[a]-o.x,dz=p[a+2]-o.z,top=y+o.h-o.r,cy=Math.min(p[a+1],top),dy=p[a+1]-cy,l=Math.hypot(dx,dy,dz);if(l<o.r&&l>1e-5){const f=o.r/l;p[a]=o.x+dx*f;p[a+1]=cy+dy*f;p[a+2]=o.z+dz*f;old[a]+=(p[a]-old[a])*.5;old[a+2]+=(p[a+2]-old[a+2])*.5}}
      if(p[a+1]<y+.06){p[a+1]=y+.06;old[a]+=(p[a]-old[a])*.6;old[a+2]+=(p[a+2]-old[a+2])*.6}}};
  return{o:g,
    // dt: seconds since the last picture; words: how much of the writing is left; a: opacity; close: see near
    move(dt,words,a,close=0){near.value=close;g.userData.seen=performance.now();left=Math.min(left+dt,.07);while(left>=H){step();left-=H}pos.needsUpdate=true;geo.computeVertexNormals();page.opacity=a;ink.opacity=words*a;g.visible=a>.01},
    rip(){ripped=true;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=at(i,j)*3,s=i<=half?-1:1,near=1-Math.abs(p[a]-mid)/(w/2),v=j/(M-1);old[a]=p[a]-s*(7+9*near)*H;old[a+1]=p[a+1]-(5+17*near+3*Math.sin(v*5+i*.3))*H;old[a+2]=p[a+2]-(2*(v-.4)+1.5*Math.sin(i*.4))*H}}}}
