/* The Realm's 3D champions in battle.
   realm-images.js draws every hero of a battle into a small canvas each frame. For heroes with a 3D model,
   this module renders the model instead, and that canvas shows it. Everything around it (dashes, spells, hits,
   name tags, health bars) stays as it was. If a model can't load, the picture
   of the model is shown, so a battle never waits for long.
   Enemies with a 3D model (renbattle/foe3d.js) stand here too; their art id is 'm:' and the monster's name.
   All figures share one hidden WebGL canvas (a sheet with one cell per figure).
   In a land with a 3D arena (realm-arena3d.js) they stand in the place itself instead: one picture of everything, drawn by fig.draw. */
import * as THREE from './three.module.min.js';
import * as A3 from './realm-arena3d.js?v=202612262039';
import * as LFX from './renbattle/live-fx.js';
import {clear} from './renbattle/shelf.js';
import {thinShadows,letGo} from './realm-light.js?v=202612262039';

const CHAMP={fox:'renfire',turtle:'kai',ram:'crag',moth:'nyx',tree:'fern',ice:'arlo',mole:'digby',bell:'chime',thun:'brontos',wick:'wick',beav:'burl',crab:'brakk',lynx:'voltan',glass:'lysa',phx:'solenne',crane:'origa',tort:'garrow',bug:'tink',bas:'vexis',shroom:'pip',herb:'sage',stag:'thorne',lance:'milo',med:'brenna',pan:'kestran',sal:'ignis',raven:'corvin',star:'aster',frowl:'kael',jack:'kasim',flag:'rowan',deer:'aurelle',marsh:'marla',otter:'maren',badger:'bruna',cham:'mirelle'};
// champions made in Tripo have their own file: it faces them the right way, turns their heads and knows their moves
// (the first seven were rebuilt together and share one, Origa, Garrow, Tink, Vexis, Pip, Sage, Thorne, Milo, Brenna, Brontos, Kestran, Ignis, Corvin, Aster, Kael, Kasim, Rowan, Aurelle, Marla, Maren, Bruna and Mirelle too)
const code=f=>rlAgain(f);   // asked for again when the connection was lost (realm-line.js)
const rebuilt=name=>()=>code(()=>import('./renbattle/rebuilt3d.js')).then(m=>{LFX.fetchFx(name).catch(()=>{});return m.champion(name)});
const TRIPO={...Object.fromEntries(['kai','fern','crag','nyx','arlo','digby','chime','origa','garrow','tink','vexis','pip','sage','thorne','milo','brenna','brontos','kestran','ignis','corvin','aster','kael','kasim','rowan','aurelle','marla','maren','bruna','mirelle'].map(n=>[n,rebuilt(n)])),
  renfire:()=>code(()=>import('./renbattle/renfire3d.js')).then(m=>[m.makeRenfire,m.RENFIRE]),
  wick:()=>code(()=>import('./renbattle/wick3d.js')).then(m=>[m.makeWick,m.WICK]),
  burl:()=>code(()=>import('./renbattle/burl3d.js')).then(m=>[m.makeBurl,m.BURL]),
  brakk:()=>code(()=>import('./renbattle/brakk3d.js')).then(m=>[m.makeBrakk,m.BRAKK]),
  voltan:()=>code(()=>import('./renbattle/voltan3d.js')).then(m=>[m.makeVoltan,m.VOLTAN]),
  lysa:()=>code(()=>import('./renbattle/lysa3d.js')).then(m=>[m.makeLysa,m.LYSA]),
  solenne:()=>code(()=>import('./renbattle/solenne3d.js')).then(m=>[m.makeSolenne,m.SOLENNE])};
// monsters: one file knows them all. key: what tells two figures apart
const foeOf=id=>id.startsWith('m:')&&id.slice(2);
const kind=box=>{const id=box.dataset.id;return CHAMP[id]||foeOf(id)&&id+(box.dataset.c||'')};
const MOVE=['slash','bolt','ward'];           // skill 1, 2, 3
// the drawing space of a hero's canvas: 560 x 330 units, feet at (260, 308), as in artDraw
const VW=560,VH=420,FX=260,FY=308,VIEW=[VW,VH,FX,FY]; // a monster can ask for a bigger space: [width, height, feet x, feet y]
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

rlLinePics(THREE);
let R=null,dead=false,scene,cam,sun,rim,hemi,full=false;
function gl(){if(R||dead)return R;
  try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'})}catch(e){dead=true;return null}
  R.outputColorSpace=THREE.SRGBColorSpace;R.setPixelRatio(1);R.setClearColor(0,0);R.setScissorTest(true);R.autoClear=false;
  R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;figs.clear()});
  thinShadows(R,()=>[...figs.values()].flatMap(F=>F.meshes||[]));
  scene=new THREE.Scene();scene.add(hemi=new THREE.HemisphereLight(0xfff6ea,0x6a5a70,1.9));
  sun=new THREE.DirectionalLight(0xfff2e0,2);rim=new THREE.DirectionalLight(0xbfd4ff,.9);scene.add(sun,sun.target,rim,rim.target);
  cam=new THREE.PerspectiveCamera(16,VW/VH,.5,60);return R}

/* ---------- one figure ---------- */
// every champion stands at the origin facing +x; the camera goes to his other side when he fights on the right
// Everyone faces the enemy, whatever his idle animation does: while he stands, his body and head point straight at them. Each
// figure's own stance is measured when it is built, so a new model needs no numbers here.
const UP=V(0,1,0),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_d=V();
// a bone and the way it faces, in its own space, read from the model's rest pose (Tripo models face +x, the others +z)
function facing(root,tripo,names){let out=null;root.traverse(o=>{if(!o.isSkinnedMesh||out)return;const sk=o.skeleton,i=sk.bones.findIndex(b=>names.includes(b.name));if(i<0)return;
  const q=new THREE.Quaternion();sk.boneInverses[i].decompose(V(),q,V());out={bone:sk.bones[i],fwd:V(tripo?1:0,0,tripo?0:1).applyQuaternion(q)}});return out}
const faces=(f,v)=>v.copy(f.fwd).applyQuaternion(f.bone.getWorldQuaternion(_q));
// Measuring a new figure takes up to half a second on a slow computer. When somebody joins in the middle of a fight, it is done in small parts, and the picture goes on in between.
// Whoever is measured is not on the field yet, so nothing else moves him meanwhile
const playing=()=>full&&!!document.querySelector('.rlb-u:not(.wait) .rlb-spr.fig3d')&&!document.querySelector('.cmx');   // before a fight everybody waits for the last one, so there it goes as fast as it can
const breaks=()=>{let t=performance.now();return async()=>{if(performance.now()-t<12)return;if(playing())await new Promise(r=>setTimeout(r));t=performance.now()}};
async function build(id,stage,side=1,spot=null){const rest=breaks(),foe=foeOf(id),ch=spot?kind(spot):CHAMP[id];
  let api,moves=null,view=VIEW,tall=0;if(foe){if(foe.startsWith('cap_'))LFX.fetchFx('captains',foe.slice(4)).catch(()=>{});if(typeof CAP_WAY==='object'&&CAP_WAY[foe])LFX.fetchFx('capways').catch(()=>{});if(spot.closest('.rlboss'))LFX.fetchFx('bosses').catch(()=>{});if(typeof MON_HOME==='object'&&MON_HOME[foe])LFX.fetchFx('monsters').catch(()=>{});const m=await code(()=>import('./renbattle/foe3d.js'));moves=m.FOES[foe].moves;[tall,...view]=spot.dataset.fit.split(',').map(Number);api=await m.makeFoe(foe,spot.dataset.c)}
  else{const[make,M]=await TRIPO[ch]();moves=M;api=await make(stage)}
  const F={api,ch,stage,side,show:!!(spot&&spot.closest('[data-room]')),tripo:moves,t:0,wait:0,move:'',size:1,view,tall,foe};
  F.hold=new THREE.Group();F.hold.matrixAutoUpdate=false;F.hold.add(api.root);scene.add(F.hold);api.root.visible=false;api.play('idle',{fade:0});
  F.yaw0=api.root.rotation.y;F.off=F.idleYaw=0;F.look=0;
  F.head=facing(api.root,moves,['Head']);F.open=api.root.getObjectByName('LeftHand')||api.open||null;
  // how far his idle stands turned from the enemy: the middle of a few seconds of it, hips and chest together
  const mid=['Hips,Hip','Spine02,Spine2'].map(n=>facing(api.root,moves,n.split(','))).filter(Boolean),sum=V();
  for(let i=0;i<40;i++){await rest();pose(F,.1);api.root.updateMatrixWorld(true);for(const m of mid)sum.add(faces(m,_d))}
  if(mid.length)F.off=F.idleYaw=wrap(Math.atan2(sum.z,sum.x));
  F.look=1;api.play('idle',{fade:0});
  for(let i=0;i<4;i++)pose(F,1/30);
  // size: from the floor to the top of his head and gear while he stands
  await rest();F.box=box(api.root);await rest();F.h=api.tall||F.box.max.y;F.mid=feet(api.root,F.h*.12);   // tall: for someone whose wings stand higher than her head
  F.mass=mid.map(m=>m.bone);F.crown=await crown(api.root,F.head&&F.head.bone,false,rest);
  if(api.root.getObjectByName('Cap'))F.crown.push(...await crown(api.root,F.head.bone,true,rest));   // Pip takes his cap off: then his bare head is the top
  if(foe){if(api.rest&&spot.dataset.rest)api.rest(spot.dataset.rest);F.mass=[api.body];F.crown=[];for(const b of api.tops)F.crown.push(...await crown(api.root,b,!api.whole,rest));F.open=api.open}else if(!F.show)await learnRise(F,rest);
  // in a window nobody falls, runs or stands in anybody's way, so he is there sooner
  if(F.show){F.body=[];F.trunk=[];F.lunge={};F.wide=0}else{await learnRun(F,rest);await skin(F,rest)}A3.wear(F);return F}
// Some runs were made a step ahead of the model's own middle, and seen from behind he then seems to float above his shadow.
// How far his hips are off while he runs, compared with how he stands: taken off again in pose()
async function learnRun(F,rest){let hip=F.hip;if(!hip)F.api.root.traverse(o=>{if(!hip&&/^(p|w)?(hips?|pelvis)$/i.test(o.name))hip=o});if(!hip)return;const at=async n=>{const c=V(),p=V();F.api.play(n,{fade:0,then:null});for(let i=0;i<24;i++){await rest();pose(F,.05);F.api.root.updateMatrixWorld(true);c.add(hip.getWorldPosition(p))}return c.multiplyScalar(1/24)};
  try{const a=await at('idle'),b=await at('run');if(F.api.name==='run'){a.sub(b).setY(0);if(a.length()>F.h*.1)F.runOff=a}}catch(e){}F.runW=0;F.api.play('idle',{fade:0});for(let i=0;i<4;i++)pose(F,1/30)}
/* ---------- nobody runs into anybody ----------
   Before a blow from close by, the attacker's own shape is laid against the shapes on the other side, and he stops where they would touch.
   skin: a few hundred points of a figure's surface. body: what others must not enter (a champion's hands and weapon don't count).
   trunk: what he must not push into others himself: everything but his arms, wings and tail */
const TRUNK=/hips?$|pelvis|waist|spine|trunk|chest|neck|head|jaw|clavicle|shoulder|thigh|calf|leg|foot|toe|body|core|top$|pT\d|knee|paw|fup|flow|hlow|hcan|shell/i,LOOSE=/hand|pinky|thumb|fing|index|middle|ring|tass|pin$|arrow|nock|tip|_w\d|wing|drop/i;
async function skin(F,rest){const seen=new Set(),q=F.h*.045;F.body=[];F.trunk=[];F.lunge={};F.wide=F.across=0;F.api.root.updateMatrixWorld(true);
  for(const o of skins(F.api.root)){const g=o.geometry.attributes,B=o.skeleton.bones.map(b=>b.name);
    for(let i=0;i<g.position.count;i++){if(!(i&511))await rest();let w=0,j=0;for(let k=0;k<4;k++){const v=g.skinWeight.getComponent(i,k);if(v>w){w=v;j=g.skinIndex.getComponent(i,k)}}
      o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld);const t=TRUNK.test(B[j]),c=[_p.x,_p.y,_p.z].map(v=>Math.round(v/q)).join()+t;if(seen.has(c))continue;seen.add(c);
      if(t)F.trunk.push([o,i]);if(t||F.foe||!LOOSE.test(B[j])){F.body.push([o,i]);F.across=Math.max(F.across,Math.abs(_p.z-F.mid.z));if(_p.y<F.h*.5&&!/tail|t\d$/i.test(B[j]))F.wide=Math.max(F.wide,Math.hypot(_p.x-F.mid.x,_p.z-F.mid.z))}}}}
const skins=root=>{const L=[];root.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});return L};
const CELL=.3,cellOf=(l,y)=>Math.round(l/CELL)*1000+Math.round(y/CELL);
// how far forward he comes during his skill k, for each patch of his front: [sideways, up] -> units of the place. Tried out once, in the moment before he sets out
function lungeOf(F,k){const n=MOVE[k]||'slash',s=F.unitH/F.h,id=n+s.toFixed(3);if(F.lunge[id])return F.lunge[id];const L=F.lunge[id]=new Map(),m=moveInfo(F,n),N=14;
  A3.unseat(F);F.api.play(n,{fade:0,then:null});F.api.seek(m.a);for(let j=0;j<=N;j++){pose(F,j?(m.b-m.a)*.97/N:0);F.api.root.updateMatrixWorld(true);
    for(const[o,i]of F.trunk){o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld);const c=cellOf((_p.z-F.mid.z)*s,_p.y*s),f=(_p.x-F.mid.x)*s;if(!(L.get(c)>=f))L.set(c,f)}}
  F.api.play('idle',{fade:0});F.off=F.idleYaw;pose(F,1/30);return L}
// the least distance between the spot `at` and his own, when he strikes from there looking along [hx,hz]
function roomFor(F,k,[x,z],[hx,hz],thing,to){const L=lungeOf(F,k);let far=0;
  if(thing)for(const[c,f]of L){const l=Math.round(c/1000)*CELL,y=(c-Math.round(c/1000)*1000)*CELL;if(Math.abs(l)<thing.r&&y<thing.h)far=Math.max(far,f+Math.sqrt(thing.r**2-l*l))}
  for(const G of figs.values()){if(G===F||G.side===F.side||G.dead||!G.see||!G.unit.isConnected)continue;A3.reseat(G);
    for(const[o,i]of G.body){o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld);const dx=_p.x-x,dz=_p.z-z;if(G!==to&&-dx*hx-dz*hz>2.2)continue;const f=L.get(cellOf(dz*hx-dx*hz,_p.y-BH.floor));if(f!==undefined)far=Math.max(far,f-dx*hx-dz*hz)}}
  return far?far+(F.foe?.05:.35):0}   // monsters bite and ram with their bodies, so they come close enough to touch
// the outermost points of the head with its horns, ears or helmet, so his health bar can sit on top of it in any pose
async function crown(root,bone,alone,rest){const out=[];if(!bone)return out;root.updateMatrixWorld(true);const at=bone.getWorldPosition(V());
  for(const o of skins(root)){const own=new Set();o.skeleton.bones.forEach((b,i)=>{for(let p=b;p;p=alone?null:p.parent)if(p===bone){own.add(i);break}});if(!own.size)continue;
    const g=o.geometry.attributes,best=[];
    for(let i=0;i<g.position.count;i++){if(!(i&511))await rest();let w=0;for(let k=0;k<4;k++)if(own.has(g.skinIndex.getComponent(i,k)))w+=g.skinWeight.getComponent(i,k);if(w<.6)continue;
      o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld).sub(at);
      for(let d=0;d<17;d++){const e=d<16?.45+(d>7)*.5:1.571,a=d*Math.PI/4,s=_p.x*Math.cos(e)*Math.cos(a)+_p.y*Math.sin(e)+_p.z*Math.cos(e)*Math.sin(a);if(!best[d]||s>best[d][0])best[d]=[s,i]}}
    for(const i of new Set(best.map(b=>b[1])))out.push([o,i])}return out}
// where his health bar goes, in units of the 240-wide hero box: centred between his body and head, on top of his head
function tagAt(F,dt){const[W,H,fx,fy]=F.view,X=v=>(v.project(cam).x+1)/2*W+120-fx,Y=v=>(1-v.y)/2*H+228-fy;let x=0,n=0,y=1e9;
  for(const b of F.mass){x+=X(b.getWorldPosition(_p));n++}
  if(n)x/=n;else x=120;if(F.head)x=(x+X(F.head.bone.getWorldPosition(_p)))/2;
  for(const[o,i]of F.crown){o.getVertexPosition(i,_p);X(_p.applyMatrix4(o.matrixWorld));y=Math.min(y,Y(_p))}
  if(F.api.firePos&&!F.dead)y=Math.min(y,Y(F.api.firePos(_p,.26).project(cam)));   // above a candle's flame
  if(y>1e8)y=6;const T=F.tag;if(T){const k=1-Math.exp(-dt*24);T[0]+=(x-T[0])*k;T[1]+=(y-T[1])*k}else F.tag=[x,y]}
// the middle of his feet while he stands: some idles stand a step away from the origin, and he should be on his spot
function feet(root,top){const b=new THREE.Box3();root.traverse(o=>{if(!o.isSkinnedMesh)return;const n=o.geometry.attributes.position.count;
  for(let i=0;i<n;i+=3){o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld);if(_p.y<top)b.expandByPoint(_p)}});
  return b.isEmpty()?V(0,0,0):b.getCenter(V(0,0,0)).setY(0)}
const _p=V(),_p2=V();
function box(root){const b=new THREE.Box3();root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isSkinnedMesh)return;const n=o.geometry.attributes.position.count;
  for(let i=0;i<n;i+=3){o.getVertexPosition(i,_p);b.expandByPoint(_p.applyMatrix4(o.matrixWorld))}});return b}
const FOE=V(3.2,.95,0);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// a point far off in the direction every head looks: across at the enemy, and level in the picture (the camera looks slightly down)
function gazeAt(F){return _p2.set(40,(F.h||1.3)*.75,0)}
function pose(F,dt){const o=F.api.root;
  if(F.moved){o.position.sub(F.moved);F.moved=null}
  if(F.was){F.was.forEach(([p,q,s],i)=>{F.nodes[i].position.copy(p);F.nodes[i].quaternion.copy(q);F.nodes[i].scale.copy(s)});F.was=null;o.updateMatrixWorld(true)}
  live(F,dt);
  if(F.runOff){F.runW+=((F.api.name==='run'?1:0)-F.runW)*Math.min(1,dt*9);if(F.runW>.01)o.position.add(F.moved=F.runOff.clone().multiplyScalar(F.runW))}
  // a move that swings his whole body around his feet (round: from when to when): on an upright phone he turns around his own middle instead, or he leaves the picture
  const M=F.tripo&&F.tripo[F.api.name],round=M&&M.round&&F.hip&&!F.show&&bhTall()?M.round:null;
  if(round){const t=F.api.time(),w=ease(round[0],round[0]+.25,t)*(1-ease(round[1]-.25,round[1],t));if(w>0){o.updateMatrixWorld(true);const p=F.hip.getWorldPosition(V()),v=V(F.mid.x-p.x,0,F.mid.z-p.z).multiplyScalar(1.4*w);o.position.add(v);F.moved=F.moved?F.moved.add(v):v}}
  // held in the air, falling and lying: his hips stay above his spot, wherever the move would take them
  if(F.pin){F.pin=Math.min(1,F.pin+dt*5);o.updateMatrixWorld(true);const p=F.hip.getWorldPosition(V());const v=V(F.mid.x-p.x,0,F.mid.z-p.z).multiplyScalar(F.pin);o.position.add(v);F.moved=F.moved?F.moved.add(v):v}
  if(!F.over)return;
  const[P,w,to]=F.over;F.was=snap(F.nodes);o.position.add(to.multiplyScalar(w));F.moved=F.moved?F.moved.add(to):to;o.rotation.y=F.yaw0+F.off*(1-w);F.nodes.forEach((o,i)=>{o.position.lerp(P[i][0],w);o.quaternion.slerp(P[i][1],w);o.scale.lerp(P[i][2],w)})}
function live(F,dt){const a=F.api,idle=a.name==='idle';
  F.off+=((idle?F.idleYaw:0)-F.off)*Math.min(1,dt*7);a.root.rotation.y=F.yaw0+F.off;
  if(F.headWas){F.head.bone.quaternion.copy(F.headWas);F.headWas=null}
  a.update(dt);if(!F.look||a.name==='down'||a.name==='thrown')return;
  turnHead(F,idle,dt)}
// Tripo champions turn their own heads while they strike; while they stand, this levels the look and evens it out
function turnHead(F,idle,dt){const H=F.head;if(!H)return;F.lookW=(F.lookW||0)+((idle?1:0)-(F.lookW||0))*Math.min(1,dt*7);if(F.lookW<.01)return;
  F.api.root.updateMatrixWorld(true);faces(H,_d);H.bone.getWorldPosition(_p);const want=gazeAt(F).sub(_p).normalize();
  _q2.setFromUnitVectors(_d,want);const ang=2*Math.acos(Math.min(1,Math.abs(_q2.w)));_q2.slerp(new THREE.Quaternion(),1-F.lookW*Math.min(1,.8/Math.max(ang,1e-4)));
  F.headWas=H.bone.quaternion.clone();const w=_q2.multiply(H.bone.getWorldQuaternion(_q));H.bone.quaternion.copy(H.bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(w))}

/* ---------- moves ---------- */
// where a move's strike is, and its window, in seconds of the clip
function moveInfo(F,name){const m=F.tripo[name]||{};return{a:0,b:m.end||1.5,hit:m.beat||.6}}
// play a skill so its strike lands `lead` seconds from now: the wind-up starts as late as it has to, a little faster than in the arena
function strike(F,k,lead){const n=MOVE[k]||'slash',m=moveInfo(F,n),pre=m.hit-m.a,rate=Math.max(1,Math.min(1.7,pre/lead));if(window.rlSfxMove)rlSfxMove(F.unit.id.slice(4),k,lead);
  F.api.play(n,{fade:.12,done:()=>{F.move='';F.rate=1}});const from=Math.max(m.a,m.hit-lead*rate);F.api.seek(from);
  F.move=n;F.rate=((m.hit-from)/lead||1)/(m.sp||1);F.hitAt=m.hit;F.after=m.after||Math.max(1.15,Math.min(1.8,(m.b-m.hit)/.75))/(m.sp||1)}
function react(F,name){const knee=F.move==='kneel',low=F.api.rest&&F.api.rest()==='under';if(knee&&name==='hit'){if(F.api.name!=='kneel')F.api.play('jolt',{fade:.05,then:'kneeling'});return}if(name==='hit'&&F.sly){fig.slip(F.unit.id.slice(4));return}if(name==='hit'&&(F.move||low))return;if(knee){F.api.play('slump',{fade:.12,then:null});F.move='';F.dead=true;F.rate=1;return}F.api.play(name,{fade:low?.35:.1,then:name==='down'?null:'idle'});F.rate=1.5;
  // a monster's fall is over in about 1.2 seconds, then it fades. A champion kneels at the speed it was made for (on his knees at .62, his head down at 1.24), and fades after that (.knees, realm-images.js)
  if(name==='down'){const m=moveInfo(F,'down');F.rate=kneels(F)?1:Math.max(1.2,(m.b-m.a)/1.2)}F.move='';F.dead=name==='down';F.after=0}

// thrown to the floor and up again, both made from his defeat: [on his feet, lying], in seconds of that clip.
// A third number: he gets up straight from the one pose to the other (Pip: his cap flies high in between and would do so again).
// He lands on his own spot, his hips right under the place he was dropped from, and he gets up along the same way (learnRise)
const FALL={renfire:[.28,1],kai:[.6,1.1],digby:[.6,1.1],chime:[.6,1.1],brontos:[.4,1],crag:[.6,1.1],wick:[.46,1],burl:[.5,1],brakk:[.5,1],nyx:[.6,1.1],fern:[.6,1.1],arlo:[.6,1.1],voltan:[.5,1],lysa:[.52,1.02],solenne:[.62,1.14],origa:[.6,1.1],garrow:[.2,.92],tink:[1.22,1.9],vexis:[.85,1.5],pip:[.03,1.06,1],sage:[.56,1.16],thorne:[.66,1.44],milo:[.4,1],brenna:[.4,1.25],kestran:[.5,1.3],ignis:[.5,1.3],corvin:[.5,1.3],aster:[.5,1.3],kael:[.5,1.4],kasim:[.5,1.4],rowan:[.5,1.4],aurelle:[.5,1.4],marla:[.5,1.4],maren:[.5,1.4],bruna:[.5,1.4],mirelle:[.5,1.4]};
const LAND=.24,RISE=1.25;                    // seconds until he lies still, and to get up
const kneels=F=>!!(F.tripo&&F.tripo.down&&F.tripo.down.knees);
const lies=F=>F.tripo&&F.tripo.thrown?'thrown':'down';   // most champions sink to their knees when they are beaten; thrown on their backs is a clip of its own
const fallOf=F=>{const m=moveInfo(F,lies(F)),[on,off]=FALL[F.ch]||[m.a+(m.b-m.a)*.22,m.a+(m.b-m.a)*.5];return[on,Math.min(off,m.b-.05)]};
const ease=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
// a pose: the place, turn and size of every joint (Garrow draws his limbs into his shell)
const snap=N=>N.map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
const mixPose=(a,b,k)=>a.map(([p,q,s],i)=>[p.clone().lerp(b[i][0],k),q.clone().slerp(b[i][1],k),s.clone().lerp(b[i][2],k)]);
// How he gets up, worked out once when he is built: the poses of his fall from the last to the first, spaced so that he moves evenly
// (a fall is slow, then very fast, then bounces) and smoothed
async function learnRise(F,rest){const N=[],[on,off]=fallOf(F),n=20,S=[],W=[];F.api.root.traverse(o=>{if(!o.isMesh&&o!==F.api.root)N.push(o)});
  F.off=0;F.api.play(lies(F),{fade:0,then:null});F.api.seek(on);pose(F,0);
  for(let i=0;i<=n;i++){await rest();if(i)pose(F,(off-on)/n);F.api.root.updateMatrixWorld(true);S.unshift(snap(N));W.unshift(N.map(o=>o.getWorldPosition(V())))}
  if((FALL[F.ch]||[])[2])for(let i=1;i<n;i++)S[i]=mixPose(S[0],S[n],i/n);
  const D=[0];for(let i=1;i<=n;i++)D.push(D[i-1]+W[i].reduce((a,p,k)=>a+p.distanceTo(W[i-1][k]),0));
  let K=[];for(let j=0,i=1;j<=12;j++){const d=D[n]*j/12;while(i<n&&D[i]<d)i++;K.push(mixPose(S[i-1],S[i],Math.min(1,(d-D[i-1])/(D[i]-D[i-1]||1))))}
  for(let r=0;r<3;r++)K=K.map((k,j)=>j&&j<12?mixPose(mixPose(K[j-1],K[j+1],.5),k,.5):k);
  // put every pose on the floor, and keep his hips above his spot, so that he does not slide away from it
  const hip=N.find(o=>/^(p|w)?(hips?|pelvis)$/i.test(o.name))||N[0],h=N.indexOf(hip),end=W[n][h],under=(p,k)=>V(F.mid.x+(end.x-F.mid.x)*k-p.x,0,F.mid.z+(end.z-F.mid.z)*k-p.z);
  F.hip=hip;
  const A=[];for(const[j,P]of K.entries()){await rest();N.forEach((o,i)=>{o.position.copy(P[i][0]);o.quaternion.copy(P[i][1]);o.scale.copy(P[i][2])});const b=box(F.api.root),v=under(hip.getWorldPosition(V()),j/12);v.y=-b.min.y*Math.min(1,j/3);A.push(v)}
  N.forEach((o,i)=>{o.position.copy(S[0][i][0]);o.quaternion.copy(S[0][i][1]);o.scale.copy(S[0][i][2])});F.nodes=N;F.rise=K;F.shift=A;F.api.play('idle',{fade:0});for(let i=0;i<4;i++)pose(F,1/30)}
function fallTo(F,lie){const[on,off]=fallOf(F);F.api.play(lies(F),{fade:.1,then:null});F.move='fall';F.rate=1;F.hitAt=1e9;F.fall={t:0,on,off,lie};F.pin=F.pin||.01}
// each frame: where in the fall he is. The figure moves on by dt itself, so that is taken off first.
// While he gets up he already stands underneath (idle), and the poses of the rise are laid over that and fade out at the end
function fallStep(F,dt){const f=F.fall,up=(f.t+dt-LAND-f.lie)/RISE;f.t+=dt;if(up>=1){F.fall=null;F.move='';F.over=null;return}
  if(up<=0)return F.api.seek(Math.max(0,f.on+(f.off-f.on)*Math.min(1,.45+.55*f.t/LAND)-dt));
  F.pin=0;if(F.api.name!=='idle')F.api.play('idle',{fade:0});const x=ease(0,.85,up)*12,j=Math.min(11,Math.floor(x));F.over=[mixPose(F.rise[j],F.rise[j+1],x-j),1-ease(.5,1,up),F.shift[j].clone().lerp(F.shift[j+1],x-j)]}

/* ---------- drawing ---------- */
// download a team's models ahead of time, so they are at hand when a battle starts (files only: nothing is built or drawn)
const asked=new Set(),NEW={renfire:'?4',kai:'?8',fern:'?8',crag:'?8',nyx:'?10',arlo:'?8',digby:'?8',chime:'?8',origa:'?8',garrow:'?8',tink:'?8',vexis:'?8',pip:'?8',sage:'?8',thorne:'?8',milo:'?8',brenna:'?8',kestran:'?8',ignis:'?8',corvin:'?8',aster:'?6',kael:'?6',kasim:'?6',rowan:'?6',aurelle:'?6',marla:'?6',maren:'?6',bruna:'?6',mirelle:'?6',wick:'?8',brontos:'?8',brakk:'?3',burl:'?3',voltan:'?2',lysa:'?2',solenne:'?2'}; // NEW: VER in renbattle/rebuilt3d.js, for wick VER in wick3d.js, for renfire, brakk and burl VER in their own files
function fetchTeam(list){for(const[id,stage]of list){const ch=CHAMP[id],k=ch+'-'+stage;if(!ch||asked.has(k))continue;asked.add(k);
  fetch(new URL('models/'+k+'.glb'+(NEW[ch]||''),import.meta.url),{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{});
  TRIPO[ch]().catch(()=>{})}}
const figs=new Map();                        // canvas -> figure
const byUid=uid=>{const u=document.getElementById('rlu-'+uid),cv=u&&u.querySelector('.rl-artcv');return cv&&figs.get(cv)};
const loading=new Set();
let cost=0,last=0,frameNo=0,tick=0;
function lensFor(F,side){const[W,H,fx,fy]=F.view,S=F.tall||(F.stage===3?238:224);       // his height in the canvas, as on his picture
  // the camera is far away with a narrow view, a little above his waist, looking slightly down
  const u=F.h*H/(S*F.size)*(+F.unit.dataset.room||1);cam.aspect=W/H;   // world height of the whole view. data-room: this much more around him (the upgrade scene)
  const d=u/2/Math.tan(cam.fov*Math.PI/360);
  const dir=V(...bhDir(F));   // where the viewer is, as this fighter sees it (realm-view.js)
  const right=V(-dir.z,0,dir.x).normalize().multiplyScalar(-1),upv=new THREE.Vector3().crossVectors(dir,right);
  // put his feet on the floor spot of the canvas
  const px=u/H,look=F.mid.clone().addScaledVector(right,(W/2-fx)*px).addScaledVector(upv,(fy-H/2)*px);
  cam.position.copy(look).addScaledVector(dir,d);cam.up.set(0,1,0);cam.near=d*.4;cam.far=d*2;cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  sun.position.copy(dir).multiplyScalar(6).addScaledVector(right,-3*side).add(V(0,6,0));rim.position.copy(dir).multiplyScalar(-6).add(V(0,4,0))}
// His real shadow: the figure pressed flat onto the floor along the sun's rays, drawn black in a small cell of its own; shown large, its
// edge is soft. Light and flames throw none
const SHADE=.3,DARK=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide}),_m=new THREE.Matrix4(),_m2=new THREE.Matrix4();
function shadow(F,x,y,w,h){if(!F.lights){F.lights=[];F.api.root.traverse(o=>{const m=o.material;if(m&&(o.isSprite||o.isPoints||m.isShaderMaterial||m.blending===THREE.AdditiveBlending))F.lights.push(o)})}
  const[sx,sz]=bhSun(F),was=F.lights.map(o=>o.visible);F.lights.forEach(o=>{o.visible=false});
  _m.set(1,sx,0,0, 0,0,0,0, 0,sz,0,0, 0,0,0,1);_m2.copy(cam.projectionMatrix);cam.projectionMatrix.multiply(cam.matrixWorldInverse).multiply(_m).multiply(cam.matrixWorld);
  scene.matrixWorldAutoUpdate=false;scene.overrideMaterial=DARK;R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.render(scene,cam);
  scene.overrideMaterial=null;scene.matrixWorldAutoUpdate=true;cam.projectionMatrix.copy(_m2);F.lights.forEach((o,i)=>{o.visible=was[i]})}
/* In a group fight a classmate's champions take turns, one each round. Whoever steps back is put aside as he is until the fight is over,
   so he doesn't have to be made anew each time he comes back. His model stayed loaded for the whole fight before, too. */
const aside=new Map(),group=()=>typeof rlCoOn==='function'&&!!rlCoOn(),place=(unit,ch,stage)=>unit.id+'|'+ch+'|'+stage;
function stepBack(F){A3.unseat(F);scene.remove(F.hold);aside.set(place(F.unit,F.ch,F.stage),F)}
function stepIn(cv,unit,ch,stage){const k=place(unit,ch,stage),F=aside.get(k);if(!F)return false;aside.delete(k);
  Object.assign(F,{unit,spr:null,see:null,at:null,top3:null,over3:null,hand:null,free:null,fire:null,marks:null,move:'',rate:1,wait:0,fall:null,over:null,pin:0,lift:null,squash:null,gone:0,shown:null,shownAt:0,stay:false,off:F.idleYaw});
  F.api.play('idle',{fade:0});pose(F,1/30);scene.add(F.hold);figs.set(cv,F);cv.closest('.rlb-spr').classList.add('fig3d');return true}
function drop(F){scene.remove(F.hold);F.api.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}
// who was in this fight, by the shapes of their models. Once it is over, the models of everyone else are cleared away
let here=new Set(),names=new Set(),over=false,shown=false,later=0;
// a window (data-room) only shows a champion for a moment: whoever was in the last fight stays, and he goes a while after it was closed, in case it is opened again
const LINGER=20000;
function enter(F){if(F.show){shown=true;return}if(over){over=false;here=new Set();names=new Set()}names.add(F.ch);F.api.root.traverse(o=>{if(o.geometry)here.add(o.geometry)})}
function leave(late){if(figs.size||loading.size||!shown&&(over||!here.size))return;if(R)R.setSize(1,1,false);   // the large sheet is not kept while nobody is on it
  if(shown&&late!==true){clearTimeout(later);later=setTimeout(leave,LINGER,true);return}
  over=true;shown=false;const sure=()=>over&&!shown&&!figs.size&&!loading.size;clear(here,sure,letGo).then(()=>{if(sure()&&LFX.rest)LFX.rest(names)}).catch(()=>{})}
// one step of a fighter's own movement
function act(F,dt,i,slow,speed){const died=F.unit.classList.contains('dead');
    if(kneels(F)&&(F.knelt!==F.unit||F.pace!==speed)){F.knelt=F.unit;F.pace=speed;F.unit.classList.add('knees');F.unit.style.setProperty('--dn',1/(speed||1))}
    if(F.move!=='fall'){F.fall=F.over=null;if(!F.dead&&F.move!=='held')F.pin=0}
    if(died&&!F.dead){if(F.fall&&!F.over){F.fall=null;F.move='';F.dead=true;F.rate=1}else{react(F,'down');if(full)LFX.cast(F,3,[],[])}}else if(!died&&F.dead){F.dead=false;F.api.play('idle',{fade:.3});F.rate=1}
    F.wait+=dt;const busy=F.move||F.api.name!=='idle';
    if(busy||(frameNo+i)%slow===0){let r=1;if(F.move||F.api.name==='hit'||F.dead)r=(F.move&&F.api.time()>=F.hitAt?F.after:F.rate)*(speed||1);const step=Math.min(.12,F.wait)*r;if(F.fall)fallStep(F,step);pose(F,step);F.wait=0}
    // a blow from close by is about to land on someone who dodges it: he is out of its way just before
    if(F.move&&F.hitAt<1e6&&full&&F.api.time()>=F.hitAt-.13*F.rate)for(const Q of figs.values())if(Q.sly===1&&Q!==F&&F.see&&Q.see&&F.see.p.distanceTo(Q.see.p)<1.4*(Q.unitH||0))fig.slip(Q.unit.id.slice(4))}
/* ---------- in the 3D arena ---------- */
const BLANK=[null,0,0,4,4];let spent=0;
// everybody moves on by himself here; the picture is made by fig.draw, right after the camera has moved
function whole(list,now,speed){if(!full){full=true;for(const[,F]of list){F.api.root.visible=true;F.dark=null}}
  if(spent>14&&now-tick<30)return;const dt=Math.min(.1,(now-tick)/1000);tick=now;frameNo++;const t0=performance.now();
  list.forEach(([,F],i)=>{A3.unseat(F);act(F,dt,i,spent>20?2:1,speed);F.api.root.visible=true;F.at=BLANK;F.tallH=(F.tall||(F.stage===3?238:224))/240/F.size});
  spent=spent*.9+(performance.now()-t0)*.1}
function draw(now){const box=full&&!dead&&A3.arena.place&&A3.wanted();if(!box)return;const list=[...figs.values()].filter(F=>F.tallH&&F.unit.isConnected),dt=Math.min(.1,(now-last)/1000);last=now;if(!list.length)return;
  A3.draw({R,scene,sun,rim,hemi,figs:list,box,now,fx(){LFX.step(scene,dt*vSp())},lights:LFX.lights});
  for(const F of list){if(!F.see)continue;const[fx,fy,k]=A3.onStage(F.see.p),u=k*F.boxH/240,at=v=>{const[x,y]=A3.onStage(v);return[(x-fx)/u,(fy-y)/u-12]};
    const h=F.api.weaponPos?F.api.weaponPos(_p):F.api.fxTip?F.api.fxTip(FOE,_p):_p.set(.3,.8,0).applyMatrix4(F.hold.matrixWorld);F.hand=at(h);if(F.api.firePos)F.fire=at(F.api.firePos(h));if(F.open)F.free=at(F.open.getWorldPosition(h));
    if(F.api.marks)F.marks=F.api.marks.map(([b,o])=>at(h.copy(o).applyMatrix4(b.matrixWorld)));
    // his health bar: over the middle of his body and head, on top of what he wears there. While he is folded up (F.squash) it stays where it was
    const[lx,ly,lk]=A3.onStage(F.see.p,1);let x=0,n=0,y=1e9;for(const b of F.mass){x+=A3.onStage(b.getWorldPosition(_p),1)[0];n++}x=n?x/n:lx;if(F.head)x=(x+A3.onStage(F.head.bone.getWorldPosition(_p),1)[0])/2;
    for(const[o,i]of F.crown){o.getVertexPosition(i,_p);y=Math.min(y,A3.onStage(_p.applyMatrix4(o.matrixWorld),1)[1])}if(F.api.firePos&&!F.dead)y=Math.min(y,A3.onStage(F.api.firePos(_p,.6),1)[1]);if(y>1e8)y=ly-lk*F.unitH;if(F.api.rest)y=Math.min(y,ly-lk*F.unitH*.22);   // never under the floor with him
    if(F.dead)F.dives=0;else if(F.dives===1&&F.head&&F.head.bone.getWorldPosition(_p).y<BH.floor+F.unitH*.2)F.dives=2;   // from here on it stays and fades (away)
    const T=F.over3||(F.over3=[(x-lx)/lk,(y-ly)/lk]),q=F.squash&&F.squash[1]<.999?0:F.gone||(F.back=(F.back||0)-dt*vSp())>0?1:1-Math.exp(-dt*24*vSp());if(F.gone)F.back=.6;   // just come out of the ground: it goes up with him, not after him
   T[0]+=((x-lx)/lk-T[0])*q;T[1]+=((y-ly)/lk-T[1])*q;F.top3=[lx+T[0]*lk,ly+T[1]*lk]}
  ripen(list)}
/* While the loading picture is up, one fighter after another gets ready what would hold the picture up in the middle of his first skills: what his effects
   need (LFX.ready; missing for some minutes after an update, while a browser still holds the older file), and how far forward he comes in his close attacks (lungeOf). Who joins a fight that is already going on learns the second when he needs it */
function ripen(list){const free=!playing(),t=performance.now();
  do{const F=list.find(F=>!F.ripe&&F.see);if(!F)return;
    if(!F.todo){const l=F.foe||!LFX.ready?[]:LFX.ready(F);if(!l)return;A3.bring(l);F.todo=LFX.runs?LFX.runs(F):[]}
    else if(free&&F.todo.length)lungeOf(F,F.todo.shift());
    else F.ripe=true}
  while(free&&performance.now()-t<12)}
// back to a picture of each fighter, when the arena could not be loaded
function flat(list){full=false;LFX.clear(scene);A3.rested(R.domElement);sun.castShadow=false;R.shadowMap.enabled=false;for(const F of figs.values()){A3.unseat(F);F.hold.visible=true;F.at=null;F.see=F.top3=F.over3=null;F.api.root.visible=false;F.fx.gain.value.set(1,0,0,1);F.fx.glow.value.w=0;if(F.clear)for(const m of F.mats){m.transparent=false;m.needsUpdate=true}F.clear=false}}
/* called once per frame with the battle's hero canvases; poses and renders every figure that is ready */
function frame(cvs,now,speed){
  if(dead)return;const list=[];
  for(const cv of cvs){const unit=cv.closest('.rlb-u');if(!unit)continue;const box=cv.parentNode,id=box.dataset.id,who=kind(box);if(!who)continue;
    // the battle screen was drawn again (a points update, say): the same fighter keeps the figure he had
    if(!cv.__f3)for(const[old,F]of figs)if(!old.isConnected&&F.unit.id===unit.id&&F.ch===who&&F.stage===+box.dataset.s+1){cv.__f3=1;figs.delete(old);F.unit=unit;F.api.root.visible=false;figs.set(cv,F);cv.closest('.rlb-spr').classList.add('fig3d');break}
    if(!cv.__f3&&aside.size&&stepIn(cv,unit,who,+box.dataset.s+1))cv.__f3=1;
    if(!cv.__f3){cv.__f3=1;const st=+box.dataset.s+1;if(gl()){loading.add(cv);const side=unit.classList.contains('e')?-1:1;build(id,st,side,box).then(F=>{loading.delete(cv);if(cv.isConnected&&!dead){F.unit=unit;F.lag=figs.size;figs.set(cv,F);enter(F);cv.closest('.rlb-spr').classList.add('fig3d')}else if(!dead){drop(F);if(F.show){shown=true;leave()}}}).catch(e=>{loading.delete(cv);cv.__miss=(cv.__miss||0)+1;if(cv.__miss<4&&!dead)setTimeout(()=>{cv.__f3=0},700*cv.__miss);else cv.__f3='none';console.warn('3D champion unavailable',id,e)})}}   // a download that failed is tried again
    const F=figs.get(cv);if(F)list.push([cv,F])}
  for(const[cv,F]of figs)if(!cv.isConnected){figs.delete(cv);if(full&&!F.foe&&!F.dead&&group())stepBack(F);else drop(F)}
  if(aside.size&&!group()){for(const F of aside.values())drop(F);aside.clear()}
  if(!cvs.length)leave();
  const box=A3.ready(scene);if(!box&&full)flat(list);
  // while the place and the fighters are on their way, the drawing programs of the skills are made already
  if(cvs.length&&(box?!list.length:A3.arena.busy)&&gl())A3.early(R,scene,sun,LFX.lights);
  if(!list.length||!box&&A3.arena.busy)return;
  if(box)return whole(list,now,speed);
  // 30 frames a second is plenty for figures this size, and leaves room for the effects
  if(now-tick<30)return;const dt=Math.min(.1,(now-tick)/1000);tick=now;frameNo++;
  const t0=performance.now(),dpr=Math.min(1.5,window.devicePixelRatio||1);
  let cw=0,ch=0;for(const[cv]of list){cw=Math.max(cw,Math.round(cv.clientWidth*dpr));ch=Math.max(ch,Math.round(cv.clientHeight*dpr))}
  if(cw<8||ch<8)return;const fit=Math.min(1,(list[0][1].unit.dataset.room?1600:900)/cw);cw=Math.round(cw*fit);ch=Math.round(ch*fit);
  const cols=Math.min(list.length,Math.max(1,Math.floor(4096/cw))),rows=Math.ceil(list.length/cols),sw=Math.ceil(cw/4),sh=Math.ceil(ch/4),SW=Math.max(cw*cols,sw*list.length),SH=ch*rows+sh,el=R.domElement;
  if(el.width<SW||el.height<SH||el.width>SW*1.6||el.height>SH*1.6)R.setSize(SW,SH,false);
  const EH=el.height;R.setScissor(0,0,el.width,EH);R.setViewport(0,0,el.width,EH);R.clear();
  // on a slow computer, figures that only stand and breathe are posed every third turn
  const slow=cost>14?3:cost>8?2:1;
  list.forEach(([cv,F],i)=>{act(F,dt,i,slow,speed);
    const x=(i%cols)*cw,y=Math.floor(i/cols)*ch,[W,H,fx,fy]=F.view,w=Math.min(cw,Math.round(cv.clientWidth*dpr*fit)),h2=Math.min(ch,Math.round(w*H/W));lensFor(F,F.side);
    for(const[,G]of list)G.api.root.visible=G===F;
    R.setViewport(x,EH-y-h2,w,h2);R.setScissor(x,EH-y-h2,w,h2);R.render(scene,cam);F.at=[x,y,w,h2];const lit=cost<22&&typeof bhSun==='function';if(lit){const a=Math.ceil(w/4),b=Math.ceil(h2/4);shadow(F,i*sw,EH-ch*rows-b,a,b);F.dark=[i*sw,ch*rows,a,b]}else F.dark=null;F.unit.classList.toggle('sunlit',lit);tagAt(F,dt);
    // where his weapon hand is in the canvas, for the spells he throws
    const h=F.api.weaponPos?F.api.weaponPos(_p):F.api.fxTip?F.api.fxTip(FOE,_p):_p.set(.3,.8,0);h.project(cam);F.hand=[(h.x+1)/2*W-fx,fy-(1-h.y)/2*H];
    if(F.api.firePos){F.api.firePos(h).project(cam);F.fire=[(h.x+1)/2*W-fx,fy-(1-h.y)/2*H]}
    if(F.open){F.open.getWorldPosition(h).project(cam);F.free=[(h.x+1)/2*W-fx,fy-(1-h.y)/2*H]}
    if(F.api.marks)F.marks=F.api.marks.map(([b,o])=>{h.copy(o).applyMatrix4(b.matrixWorld).project(cam);return[(h.x+1)/2*W-fx,fy-(1-h.y)/2*H]})});
  for(const[,G]of list)G.api.root.visible=false;
  cost=cost*.9+(performance.now()-t0)*.1}

/* ---------- what realm-images.js and realm-battle.js use ---------- */
export const fig={
  frame,
  // the figure's picture for this canvas: [sheet, x, y, w, h], or null while there is none
  pic(cv){const F=figs.get(cv);return F&&F.at?F.at===BLANK?BLANK:[R.domElement,...F.at]:null},
  // his shadow for the same place: [sheet, x, y, w, h, how dark]
  shade(cv){const F=figs.get(cv);return F&&F.dark?[R.domElement,...F.dark,F.dead?SHADE*.6:SHADE]:null},
  // is the battle in a 3D arena, its picture, and where a fighter's health bar goes there: [x, y] on the stage
  get full(){return full},draw,over(el){const cv=full&&el.querySelector('.rl-artcv'),F=cv&&figs.get(cv);return F&&F.top3||null},
  // hide him or show him again, for the skills drawn in realm-arenafx.js
  hide(uid,on){const u=document.getElementById('rlu-'+uid),F=u&&figs.get(u.querySelector('.rl-artcv'));if(F)F.gone=on?1:0},
  // is he out of sight right now (Digby under the floor, Vexis in his venom, Nyx among her moths)? Then his name and health bar go too. 1: he is, 2: he is just coming out of it
  away(el){const cv=full&&el.querySelector('.rl-artcv'),F=cv&&figs.get(cv);return F?F.gone||F.dives===2?1:F.back>.45?2:0:0},
  has(uid){const u=document.getElementById('rlu-'+uid),cv=u&&u.querySelector('.rl-artcv');return !!(cv&&figs.has(cv)&&figs.get(cv).at)},
  // where the health bar goes: [x, y] in the 240-wide hero box
  tag(cv){const F=figs.get(cv);return F&&F.tag||null},
  // no 3D figure is coming for this canvas: the picture of his model stands in
  none(cv){return dead||cv.__f3==='none'},fetchTeam,
  get cost(){return cost},get count(){return figs.size},get loading(){return loading.size},arenaFiles:A3.arenaFiles,get warmed(){return !full||A3.warmed()&&[...figs.values()].every(F=>F.ripe||!F.see)},
  // cast(cv, skill, lead): play a skill whose strike lands `lead` seconds from now (at 1x speed)
  cast(cv,k,lead){const F=figs.get(cv);if(F&&!F.dead)strike(F,k,lead)},
  hit(cv){const F=figs.get(cv);if(F&&!F.dead)react(F,'hit')},
  // for the arena skills (realm-arenafx.js), by fighter: play a skill like cast, turn him around to face his own side, or let him stand
  move(uid,k,lead){const F=byUid(uid);if(F&&!F.dead)strike(F,k,lead)},
  // the same with his real 3D effects (renbattle/live-fx.js). foes, team: the fighters it is for. liveSkill: what it needs (null: he has none, or it can't be shown now)
  liveSkill(uid,k){const F=full&&byUid(uid),M=F&&!F.dead&&LFX.skill(F.ch,k);return M?{...M,beat:F.tripo[MOVE[k]].beat}:null},
  // given(uid, effect): does this skill give it to him. wait: he only sets out now, and strikes with strike() on what this gives
  // single 3D pieces of a captain's skill (renbattle/fx/captains.js): `what` for those it is for ('vanish@capways': from another file there). False when they can't be shown now
  thing(uid,foes,what,...a){const F=full&&byUid(uid),T=foes.map(byUid).filter(q=>q&&q.see),[k,from='captains']=what.split('@');return!!(F&&!F.dead&&(T.length||!foes.length)&&LFX.cast(F,0,T,[],null,[from,k,a]))},
  // own way home after a blow. from: whose they are (bosses, monsters or capways in renbattle/fx/), land: whose colors it has. Null: he runs, as everybody does
  wayHome(uid,from,what,land){const F=full&&byUid(uid);return F&&!F.dead?LFX.cast(F,0,[],[F,...[...figs.values()].filter(G=>G!==F&&G.side===F.side&&!G.dead&&G.see&&G.unit.isConnected)],null,[from,what,[land],1]):null},
  // what a captain leaves behind him on his way in, for `time` seconds
  wayIn(uid,what,land,time){const F=full&&byUid(uid);if(F&&!F.dead)LFX.cast(F,0,[],[F],null,['capways','rush',[what,land,time]])},
  live(uid,k,foes,team,given,wait){const F=byUid(uid),of=l=>l.map(t=>byUid(t)||A3.thing(t)).filter(q=>q&&q.see),L=F&&!F.dead?LFX.cast(F,k,of(foes),of(team),given):null;if(L){L.strike=()=>{L.struck=1;strike(F,k,F.tripo[MOVE[k]].beat)};if(!wait)L.strike()}return L},
  idle(uid,fade=0){const F=byUid(uid);if(F&&!F.dead){F.move='';F.rate=1;F.api.play('idle',{fade})}},
  // the blow begun with move(): waits until the figure itself is there. On a slow computer the picture runs behind the clock, and the hit would come before his teeth do
  async lands(uid,most=1200){for(const end=performance.now()+most;performance.now()<end;){const F=byUid(uid);if(!F||F.dead||!F.move||!MOVE.includes(F.move)||F.api.time()>=F.hitAt-.03)return;await new Promise(r=>setTimeout(r,16))}},
  // how large he is: units of the place for one unit of his model
  scale(uid){const F=byUid(uid);return F&&F.unitH?F.unitH/F.h:0},
  // how far from a spot of the floor he has to stop, so that his body doesn't enter anybody's while he strikes along dir; to: the one he strikes (of the others only what is right beside that spot counts), thing: a bell or a fire he strikes (0: nobody can tell, or nobody is there)
  room(uid,k,at,dir,to,thing){const F=full&&byUid(uid);return F&&!F.dead&&F.see?roomFor(F,k,at,dir,thing,to==null?null:byUid(to)):0},
  // how wide he is near the floor, from his middle
  // how far he reaches to either side while he stands, in units of the place (0: not known yet)
  across(uid){const F=byUid(uid);return F&&F.unitH&&F.across?F.across*F.unitH/F.h:0},
  girth(uid){const F=byUid(uid);return F&&F.unitH?F.wide*F.unitH/F.h:1},
  // how he waits from now on: under water ('under'), or as always ('pose'). Gives how he waits now
  stance(uid,name,later){const F=byUid(uid);return F&&F.api.rest&&!F.dead?F.api.rest(name,later):'pose'},
  // keep a move going until the next call: running, or a hop home (once)
  loop(uid,name,rate=1){const F=byUid(uid);if(F&&!F.dead){F.api.play(name,{fade:.12,then:null});F.move=name;F.rate=rate;F.hitAt=1e9}},
  // brought to his knees: he drops, then breathes there until he rises or falls for good (needs the clips kneel, kneeling, jolt, rise and slump)
  kneel(uid){const F=byUid(uid);if(!F||F.dead||F.move==='kneel'||!(F.tripo&&F.tripo.kneel))return;F.api.play('kneel',{fade:.12,then:'kneeling'});F.move='kneel';F.rate=1;F.hitAt=Infinity},
  rise(uid){const F=byUid(uid);if(!F||F.dead||F.move!=='kneel')return;F.api.play('rise',{fade:.2,done:()=>{F.move=''}});F.move='rise';F.rate=1;F.hitAt=Infinity},
  // the skill that is played now misses these: instead of flinching they slip aside, once, when the blow would land (or when the battle says that it missed: landed). He comes back when it is over
  dodges(L){for(const F of figs.values())F.sly=L.includes(+F.unit.id.slice(4))?1:0},
  slip(uid,landed){const F=byUid(uid);if(!F||!F.sly)return false;if(F.sly===1){F.sly=2;if(full&&!F.dead&&!F.move)LFX.cast(F,0,[],[F],null,['capways','slip',[()=>F.sly===3],1])}if(landed)F.sly=3;return true},
  // knocked off his feet by something big: he plays his hit once and takes no other hits meanwhile. Then he just stands, or everyone would wait
  // for him (busy, below). stay: he is thrown or lifted, and whoever does that puts him down again with the next loop, idle or fall
  knock(uid,stay){const F=byUid(uid);if(fig.slip(uid))return;if(F&&!F.dead){F.api.play('hit',{fade:.06,done:()=>{if(F.move==='knock'&&!F.stay){F.move='';F.rate=1}}});F.move='knock';F.stay=!!stay;F.rate=1.2;F.hitAt=1e9}},
  // hurled to the floor: he lands in his defeat pose, lies there for `lie` seconds and gets up. Gives the seconds until he stands
  fall(uid,lie=.5){const F=byUid(uid);if(!F||F.dead)return 0;fallTo(F,lie);return LAND+lie+RISE+.2},
  // grabbed and lifted: like knock, but he hangs where he was
  held(uid){const F=byUid(uid);fig.knock(uid,true);if(F&&F.hip&&F.move==='knock'){F.move='held';F.pin=.01}},
  down(uid){const F=byUid(uid);return !F||!!F.dead},
  // is anyone on the field doing anything but standing? The defeated don't count, and neither does one on his knees: he stays there for rounds
  busy(){for(const F of figs.values())if(F.unit.isConnected&&!F.dead&&F.move!=='kneel'&&(F.move||F.api.name!=='idle'))return true;return false},
  // the weapon hand (or the open one), in units of the 240-wide hero box: how far in front of his feet, and how high
  // 'fire' is the flame on a candle's head
  hand(uid,open){const F=byUid(uid),H=F&&(open==='fire'?F.fire:open&&F.free||F.hand);return H?[Math.abs(H[0])*Math.sign(H[0]*F.side||1),H[1]]:null},
  // other spots on a figure that its effects follow (wing tips, arrow points), counted from the screen's left: [x, height]
  mark(uid,i){const F=byUid(uid);return F&&F.marks&&F.marks[i]||null},
  // for making the card pictures (tools only)
  _:{gl,build,pose,lensFor,box,get R(){return R},get scene(){return scene},get cam(){return cam},get sun(){return sun},get rim(){return rim},figs,moveInfo,learnRise,fallTo,fallStep}
};
window.RlFig3d=fig;
