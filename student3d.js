// The student's 3D avatar: one shared body, with hair, face and clothes that swap on it.
// Used by the site's pictures (cards, lists, shop), the Locker's turning figure, and any 3D scene that wants the student in it.
// A look is {skin, hair, hairc, eyes, eyec, brows, nose, mouth, top:{m,c}, bottom:{m,c}, shoes:{m,c}}: m is a model in models/student/, c its colours by part.
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {makeFace} from './student-face.js?v=202612220505';
const files={},file=u=>files[u]??=fetch(new URL(u,import.meta.url)).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete files[u];throw e});
const parse=async u=>{const b=await file(u);return new Promise((a,n)=>new GLTFLoader().parse(b.slice(0),'',a,n))};
const SLOT=['top','bottom','shoes'];
// Turns a copy of the bare body (its bones and skin) into the student. set(look) changes hair, face and clothes.
export async function dress(body){
  let skin;const bones={};body.traverse(o=>{if(o.isSkinnedMesh)skin=o;if(o.isBone)bones[o.name]=o});
  skin.geometry=skin.geometry.clone();skin.material=skin.material.clone();skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;
  const face=await makeFace(THREE,skin,bones.Head),full=skin.geometry.index.array.slice();
  const pieces={},on={};
  const bind=o=>{o.removeFromParent();o.bind(new THREE.Skeleton(o.skeleton.bones.map(b=>bones[b.name]),o.skeleton.boneInverses),skin.bindMatrix);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.visible=false;skin.parent.add(o)};
  const load=(id,url,node)=>pieces[id]??=parse(url).then(q=>{const at=node?q.scene.getObjectByName(node):q.scene,parts=[];let hide=[];at.traverse(o=>{if(o.userData.hide)hide=o.userData.hide;if(o.isSkinnedMesh)parts.push(o)});parts.forEach(bind);return{parts,hide}}).catch(e=>{delete pieces[id];throw e});
  let turn=0;
  // changes the look; the figure keeps its old look until every new part has arrived
  async function set(l){
    const my=++turn,want={hair:l.hair?load('hair-'+l.hair,`models/student/hair-${l.hair}.glb`):null};
    for(const s of SLOT){const w=l[s];want[s]=w?load(s+'-'+w.m,w.m==='academy'?'models/student-academy.glb':`models/student/${w.m}.glb`,w.m==='academy'?s:null):null}
    const got={};for(const k in want)got[k]=await want[k];if(my!==turn)return false;
    await face.set({eyes:l.eyes,brows:l.brows,mouth:l.mouth,nose:l.nose,iris:l.eyec,hair:l.hairc,tone:l.skin});if(my!==turn)return false;
    const off=new Set();for(const k in got){if(on[k]&&on[k]!==got[k])for(const o of on[k].parts)o.visible=false;on[k]=got[k];if(!got[k])continue;
      for(const o of got[k].parts){o.visible=true;const n=o.material.name;if(k==='hair'){if(!/band/.test(n))o.material.color.set(l.hairc).multiplyScalar(1.25)}else{const c=(l[k].c||{})[n.split('-').pop()];o.userData.own??=o.material.color.clone();if(c)o.material.color.set(c);else o.material.color.copy(o.userData.own)}}
      for(const t of got[k].hide)off.add(t)}
    const ix=skin.geometry.index;let n=0;for(let t=0;t<full.length/3;t++)if(!off.has(t)){ix.array[n++]=full[t*3];ix.array[n++]=full[t*3+1];ix.array[n++]=full[t*3+2]}ix.needsUpdate=true;skin.geometry.setDrawRange(0,n);return true}
  return{skin,bones,face,set};
}
export async function makeStudent(){
  const g=await parse('models/student-body.glb'),root=new THREE.Group();root.add(g.scene);root.updateMatrixWorld(true);
  const d=await dress(g.scene),mixer=new THREE.AnimationMixer(g.scene),clips=Object.fromEntries(g.animations.map(c=>[c.name,mixer.clipAction(c)]));
  return{root,mixer,clips,...d};
}
const lights=S=>{S.add(new THREE.HemisphereLight('#ffffff','#b9a48f',2.1));const k=new THREE.DirectionalLight('#fff3df',2);k.position.set(1.2,2.2,3);const r=new THREE.DirectionalLight('#bcd4ff',1.1);r.position.set(-2,1.6,-1.8);S.add(k,r)};
/* ---------- still pictures, drawn one at a time on one hidden canvas ---------- */
// what each picture frames: [middle height, height shown, turn]
export const VIEW={bust:[.865,.55,0],head:[.885,.33,.3],face:[.872,.215,0],top:[.62,.42,.35],bottom:[.29,.56,.4],shoes:[.085,.25,.65],body:[.51,1.12,.3]};
let studio=null,queue=Promise.resolve();
const open=()=>studio??=(async()=>{const st=await makeStudent(),R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(400,440,false);const S=new THREE.Scene();lights(S);S.add(st.root);st.clips.idle.play();st.mixer.update(.01);return{st,R,S,cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,10)}})().catch(e=>{studio=null;throw e});
export function picture(look,view='bust'){
  const job=queue.then(async()=>{const{st,R,S,cam}=await open(),[y,h,yaw]=VIEW[view];await st.set(look);const w=h*400/440;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();const x=view==='shoes'?.0:0;cam.position.set(x+Math.sin(yaw)*3,y+(view==='shoes'?.9:.12),Math.cos(yaw)*3);cam.lookAt(x,y,0);R.render(S,cam);const u=R.domElement.toDataURL('image/webp',.88);await new Promise(r=>setTimeout(r));return u});
  queue=job.catch(()=>{});return job}
/* ---------- a figure that turns by dragging, for the Locker and the shop ---------- */
export async function stage(box,look,opt={}){
  const st=await makeStudent();await st.set(look);const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.shadowMap.enabled=true;const S=new THREE.Scene();lights(S);S.add(st.root);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(.34,.37,.045,48),new THREE.MeshStandardMaterial({color:opt.pad||'#2b2836',roughness:.8}));pad.position.y=-.0225;pad.receiveShadow=true;S.add(pad);const lip=new THREE.Mesh(new THREE.TorusGeometry(.345,.006,8,64).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:opt.ring||'#ffd60a'}));S.add(lip);
  const cam=new THREE.PerspectiveCamera(24,1,.1,20),FR={body:[.5,3],bust:[.80,1.55],head:[.88,1.0],legs:[.26,1.7],shoes:[.10,1.0]};let yaw=.35,drag=null,to='body',cur=[...FR.body],was=performance.now(),dead=false,raf=0;
  st.clips.idle.play();const C=R.domElement;C.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';C.setAttribute('role','img');C.setAttribute('aria-label','Your avatar. Drag to turn it.');box.append(C);
  C.onpointerdown=e=>{drag=e.clientX;C.setPointerCapture(e.pointerId)};C.onpointermove=e=>{if(drag===null)return;yaw+=(e.clientX-drag)*.01;drag=e.clientX};C.onpointerup=C.onpointercancel=C.onlostpointercapture=()=>{drag=null};
  const draw=n=>{if(dead||!box.isConnected){raf=0;return}raf=requestAnimationFrame(draw);if(n-was<30)return;const dt=Math.min(.06,(n-was)/1000);was=n;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;if(cam.aspect!==W/H||C.width!==Math.round(W*R.getPixelRatio())){R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
    const f=FR[to]||FR.body,k=1-Math.exp(-dt*7);cur=cur.map((v,i)=>v+(f[i]-v)*k);st.mixer.update(dt);st.root.rotation.y=yaw;const d=cur[1]*Math.max(1,.62/cam.aspect);cam.position.set(0,cur[0]+d*.07,d);cam.lookAt(0,cur[0],0);R.render(S,cam)};
  const stop=()=>{dead=true;cancelAnimationFrame(raf);R.dispose();R.forceContextLoss();C.remove()};C.addEventListener('webglcontextlost',stop);raf=requestAnimationFrame(draw);
  // off the page the figure rests; wake() starts it again after it is put back
  return{wake:()=>{if(!raf&&!dead){was=performance.now();raf=requestAnimationFrame(draw)}},dead:()=>dead,set:l=>st.set(l),frame:f=>{to=f},turn:y=>{yaw=y},stop,st,box,draw:()=>{was=-1e3;draw(performance.now())}};
}
export {THREE};
