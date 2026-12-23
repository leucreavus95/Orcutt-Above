/* ================================================================
   KEEPING THE WORLD LIGHT, so it runs on a school Chromebook.
   - thinFoes: enemies are 28,000 triangles each. Two lighter copies
     of each kind are made once, beside the page, and used further
     away. The points are shared, so a copy is only a short list.
   - thinStill: the same for camp walls and gates, one copy.
   - napFar: what stands behind the haze is not worked out.
   - restPictures: pictures of places left behind leave the graphics
     card, and come back on their own when they are seen again.
   - fitPictures: on a slow computer, a thing far away gets a smaller
     picture, as soon as nothing of the large one can be seen.
   - makeNap: during a battle the world's pictures leave the graphics
     card of a slow computer.
   - fuse: many small parts of one color become one mesh.
   - makePace: watches how fast pictures come and, on a slow
     computer, gives up what is missed least, one step at a time.
   ================================================================ */
import * as THREE from './three.module.min.js';

/* ---------- lighter enemies ---------- */
const MID=20,AWAY=42,SIZES=[[9000,.012],[2600,.05]];   // from how far each copy is used; its triangles and how much it may differ
let worker,jobN=0;const jobs=new Map();
function thin(g,cb,sizes=SIZES){
  if(worker===undefined)try{worker=new Worker(new URL('./realm-thin.js'+new URL(import.meta.url).search,import.meta.url),{type:'module'});
    worker.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);if(j&&e.data.out)j(e.data.out)};worker.onerror=()=>{worker=null;jobs.clear()}}catch(e){worker=null}
  if(!worker)return;   // no copies then: enemies stay as they are
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count,at=new Float32Array(n*3),ex=new Float32Array(n*6);
  for(let i=0;i<n;i++){at[i*3]=P.getX(i);at[i*3+1]=P.getY(i);at[i*3+2]=P.getZ(i);if(N){ex[i*6]=N.getX(i);ex[i*6+1]=N.getY(i);ex[i*6+2]=N.getZ(i)}if(U){ex[i*6+3]=U.getX(i);ex[i*6+4]=U.getY(i)}}
  const id=++jobN;jobs.set(id,cb);worker.postMessage({id,index:new Uint32Array(g.index.array),at,ex,sizes})}
const kinds=new Map(),foes=[];
// the shape itself and, once they are ready, its lighter copies
function copies(g,sizes){const K=[g];g.addEventListener('dispose',()=>{for(let i=1;i<K.length;i++)K[i].dispose()});thin(g,out=>out.forEach((ix,i)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(ix instanceof Uint32Array&&g.attributes.position.count<65536?new Uint16Array(ix):ix,1));q.boundingSphere=g.boundingSphere;K[i+1]=q}),sizes);return K}
// a still thing, such as the walls of a camp: one lighter copy, used when its group is further than `from` away
export function thinStill(m,from=48){const g=m.geometry;if(!g.index||g.index.count<3600)return;let K=kinds.get(g);if(!K)kinds.set(g,K=copies(g,[[Math.round(g.index.count/3*.3),.05]]));foes.push({m,K,from})}
// root: an enemy's model, just made. Its meshes share their geometry with every other enemy of the kind
export function thinFoes(root){root.traverse(m=>{if(!m.isSkinnedMesh)return;
    // out of the picture it costs nothing. The circle around it leaves room for its widest move
    const s=new THREE.Sphere();m.geometry.computeBoundingSphere();m.computeBoundingSphere();s.copy(m.boundingSphere);s.radius*=2;m.boundingSphere=s;m.frustumCulled=true;
    const g=m.geometry;if(!g.index||g.index.count<15000)return;let K=kinds.get(g);
    if(!K)kinds.set(g,K=copies(g));
    foes.push({m,K})})}
// lighter shapes for the shadow alone: a shadow's points are much larger than what is left out. list(): the meshes that cast one now
export function thinShadows(renderer,list){const S=renderer.shadowMap,draw=S.render,own=new WeakMap();
  // three.js has noted every shape for the picture itself before it comes to the shadows, so a change here is seen by the shadows only
  S.render=function(...a){const back=[];for(const m of list()){const g=m.geometry;if(!g.index||g.index.count<15000)continue;let K=own.get(g);if(!K)own.set(g,K=copies(g,[[14000,.002]]));if(K[1]){back.push([m,g]);m.geometry=K[1]}}
    try{draw.apply(this,a)}finally{for(const[m,g]of back)m.geometry=g}}}
const at=new THREE.Vector3();
export function stepFoes(eye){for(let i=foes.length;i--;){const{m,K,from}=foes[i];let top=m;while(top.parent)top=top.parent;if(!top.isScene){foes.splice(i,1);continue}
    const d=at.setFromMatrixPosition(m.matrixWorld).distanceTo(eye),want=K[from?+(d>from):d>AWAY?2:d>MID?1:0]||K[0];if(m.geometry!==want)m.geometry=want}}

/* ---------- whoever is behind the haze holds still ----------
   Working out where every bone and board stands costs time, also for what nobody can see. Far things keep the places they have. */
const place=THREE.Object3D.prototype.updateMatrixWorld;function calm(force){if(!this.userData.nap||force)place.call(this,force)}
export function napFar(scene,eye,far){for(const g of scene.children){if(!g.isGroup||!g.children.length||!g.position.x&&!g.position.z)continue;
    const nap=Math.hypot(g.position.x-eye.x,g.position.z-eye.z)>far+40;if(nap&&g.updateMatrixWorld===place)g.updateMatrixWorld=calm;
    if(nap&&!g.userData.nap)place.call(g);g.userData.nap=nap}}

/* ---------- pictures of places left behind ----------
   A walk through every land used to leave all their pictures on the graphics card, over 600 MB. Three.js sends a picture up again when it is next drawn. */
const pics=new Map(),ball=new THREE.Sphere(),KEEP=30000;let turn=0,was=0;   // when each picture was last on something that could be seen
function seen(o,eye,far,now,shown){shown=shown&&o.visible;
  if(o.material){let near=shown&&(!o.frustumCulled||o.isInstancedMesh||o.isSprite);
    if(shown&&!near){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();ball.copy(o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);near=ball.center.distanceTo(eye)<ball.radius+far}
    for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k in m){const t=m[k];if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDataTexture&&t.image&&t.image.width>=256&&(near||!pics.has(t)))pics.set(t,now)}}
  for(const c of o.children)seen(c,eye,far,now,shown)}
// looks at a part of the world each time; far: how far the student can see
export function restPictures(scene,eye,far,now){const L=scene.children;if(now-was>5000)turn=0;was=now;   // back from a battle: look at everything once before letting go of anything
  for(let i=0;i<80;i++){if(turn>=L.length){turn=0;for(const[t,at]of pics)if(now-at>KEEP){t.dispose();pics.delete(t)}break}seen(L[turn++],eye,far+40,now,true)}}

/* While a battle is on, the world can't be seen, so its pictures leave the graphics card and make room for the fighters.
   rest(): lets go of them. wake(): sends the same ones up again, a few at a time, while the result of the battle is read.
   Should the student be back sooner, the rest goes up with the first picture, as ever. */
export function makeNap(scene,renderer){let away=[],timer=0;
  const own=(o,S)=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k in m){const t=m[k];
      if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDataTexture&&t.image&&t.image.width>=256&&renderer.properties.get(t).__webglTexture)S.add(t)}
    for(const c of o.children)own(c,S)};
  const send=()=>{timer=0;const end=performance.now()+5;while(away.length&&performance.now()<end){const t=away.pop();if(!renderer.properties.get(t).__webglTexture)renderer.initTexture(t)}
    if(away.length)timer=setTimeout(send,16)};
  return{rest(){clearTimeout(timer);timer=0;const S=new Set(away);own(scene,S);away=[...S];for(const t of away)t.dispose();
      for(const t of pics.keys())if(!S.has(t)){t.dispose();pics.delete(t)}},   // large ones that a smaller one already stands in for
    wake(){if(away.length&&!timer)send()}}}

/* ---------- pictures no larger than the screen can show ----------
   Far away, the graphics card draws from a smaller copy of a picture that it keeps next to the large one. From there on the large one only
   takes up room: 5.6 MB for 1024 points, 1.4 for 512, .4 for 256. So it is swapped for a smaller one where every point of the screen
   covers at least two (four) of its points, and swapped back before the student is close enough to tell. */
const entries=new WeakMap(),grain=new WeakMap(),EASE=5000,SLACK=2.5;   // how long a picture must be too large before it is swapped, and how many metres early the larger one is back
let halver,askN=0;const asks=new Map();
function smaller(E){if(halver===undefined)try{halver=new Worker(new URL('./realm-half.js'+new URL(import.meta.url).search,import.meta.url));
    halver.onmessage=e=>{const E=asks.get(e.data.id),out=e.data.out;asks.delete(e.data.id);if(E&&out)for(const b of out){const t=E.t[0].clone();t.source=new THREE.Source(b);t.needsUpdate=true;E.t.push(t);entries.set(t,E)}};halver.onerror=()=>{halver=null;asks.clear()}}catch(e){halver=null}
  E.asked=true;if(halver)createImageBitmap(E.t[0].image).then(image=>{const id=++askN;asks.set(id,E);halver.postMessage({id,image,dots:fits.filter(f=>f.E===E).flatMap(f=>dabs.get(f.o.geometry.attributes.position)||[])},[image])}).catch(()=>{})}
// a picture this can be done for: one from a model file, drawn the usual way
function entry(t){let E=entries.get(t);if(E===undefined){const i=t.image,ok=typeof ImageBitmap==='function'&&i instanceof ImageBitmap&&i.width>=512&&i.height>=512&&!t.flipY&&t.anisotropy===1&&t.generateMipmaps&&t.minFilter===THREE.LinearMipmapLinearFilter&&t.colorSpace===THREE.SRGBColorSpace;
    E=ok?{t:[t],at:0,since:0,large:Math.min(i.width,i.height)}:null;if(i)entries.set(t,E)}
  return E}
// a picture nobody needs any more, and its smaller ones: off the graphics card and out of memory
export function letGo(t){const E=entries.get(t);for(const q of E?E.t:[t]){q.dispose();pics.delete(q);if(q.image&&q.image.close)q.image.close()}}
/* How finely a shape is painted, in pictures per metre of its own space, where it is painted most coarsely: all but a 50th of its skin is finer. */
const dabs=new WeakMap();   // parts painted with one single point of the picture: those points. realm-half.js looks whether they keep their color
const A=new THREE.Vector3(),B2=new THREE.Vector3(),C=new THREE.Vector3();
function fine(m){const g=m.geometry,P=g.attributes.position,U=g.attributes.uv;if(!U)return 0;let v=grain.get(P);if(v!==undefined)return v;
  const ix=g.index,n=(ix?ix.count:P.count)/3|0,step=Math.max(1,n/3000|0),L=[],D=new Map();let all=0;const p=(i,q)=>m.isSkinnedMesh?m.getVertexPosition(i,q):q.fromBufferAttribute(P,i);
  const dab=(a,b,c)=>{const u=U.getX(a),v=U.getY(a);return Math.max(Math.abs(u-U.getX(b)),Math.abs(u-U.getX(c)),Math.abs(v-U.getY(b)),Math.abs(v-U.getY(c)))<3e-4&&[u,v]};
  for(let i=0;i<n;i++){const a=ix?ix.getX(i*3):i*3,b=ix?ix.getX(i*3+1):i*3+1,c=ix?ix.getX(i*3+2):i*3+2,q=dab(a,b,c);if(q)D.set((q[0]*8192|0)+'_'+(q[1]*8192|0),q);if(q||i%step)continue;p(a,A);p(b,B2).sub(A);p(c,C).sub(A);
    const x1=B2.length();if(!x1)continue;const x2=B2.dot(C)/x1,y2=Math.sqrt(Math.max(0,C.lengthSq()-x2*x2)),area=x1*y2/2;if(!(area>0))continue;
    const u1=U.getX(b)-U.getX(a),v1=U.getY(b)-U.getY(a),u2=U.getX(c)-U.getX(a),v2=U.getY(c)-U.getY(a),ux=u1/x1,vx=v1/x1,uy=(u2-ux*x2)/y2,vy=(v2-vx*x2)/y2;
    L.push([Math.sqrt((ux*ux+vx*vx+uy*uy+vy*vy)/2),area]);all+=area}
  L.sort((a,b)=>a[0]-b[0]);let k=0,sum=0;while(k<L.length-1&&(sum+=L[k][1])<all*.02)k++;dabs.set(P,[...D.values()]);grain.set(P,v=L.length?L[k][0]:0);return v}
// how much larger than its shape a thing stands in the world; of a group drawn together, the largest
const big=new WeakMap();function size(o){let s=o.matrixWorld.getMaxScaleOnAxis();if(!o.isInstancedMesh)return s;const a=o.instanceMatrix;let b=big.get(o);
  if(!b||b.v!==a.version||b.n!==o.count){let k=0;const e=a.array;for(let i=0;i<o.count*16;i+=16)for(let c=0;c<12;c+=4)k=Math.max(k,e[i+c]**2+e[i+c+1]**2+e[i+c+2]**2);big.set(o,b={v:a.version,n:o.count,k:Math.sqrt(k)});o.computeBoundingSphere()}
  return s*b.k}
let fits=[],next=[],walk=0,walked=0,rest=0,many=0;const stood=new THREE.Vector3();
function find(o){const m=o.material;if(m&&o.geometry)for(const q of Array.isArray(m)?m:[m])for(const k of['map','emissiveMap']){const t=q[k],E=t&&t.isTexture&&entry(t);if(E)next.push({o,q,k,E})}
  for(const c of o.children)find(c)}
// before each picture is drawn. on: false puts every large picture back
export function fitPictures(scene,camera,renderer,now,on=true){const L=scene.children;
  // a jump to another place, or something new in the scene: look at everything at once, or it would be blurred for a moment
  const all=on&&(L.length>many||stood.distanceToSquared(camera.position)>16);many=L.length;stood.copy(camera.position);if(all){walk=0;next=[]}
  if(on)for(let i=all?-L.length:0;i<40;i++){if(walk>=L.length){walk=0;fits=next;next=[];walked++;break}find(L[walk++])}
  if(!fits.length||on&&!all&&rest++%3)return;const P=camera.projectionMatrix.elements,f=renderer.domElement.height*P[5]/2*Math.sqrt(1+1/P[0]**2+1/P[5]**2);   // points of the screen for a metre at one metre, in the corners, where it is most
  for(const{E}of fits)E.want=on?2:0;
  for(const{o,E}of fits){if(!E.want)continue;const k=size(o);if(!k)continue;   // a group with nothing in it
    const g=o.geometry;if(o.isSkinnedMesh&&!o.boundingSphere){o.computeBoundingSphere();o.boundingSphere.radius*=1.5}   // room to move
    if(!g.boundingSphere)g.computeBoundingSphere();ball.copy(o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);
    const d=ball.center.distanceTo(camera.position)-ball.radius-SLACK,dots=d>0?fine(o)*E.large*d/(k*f):0;E.want=Math.min(E.want,dots>=4?2:dots>=2?1:0)}
  for(const{q,k,E}of fits){
    if(E.want<E.at)E.at=E.want;
    else if(E.want===E.at)E.since=now;
    else if(now-E.since>EASE){if(!E.asked)smaller(E);const to=Math.min(E.want,E.t.length-1);if(to>E.at){E.at=to;E.since=now;E.gone=walked+2}}
    const t=E.t[E.at];if(q[k]!==t)q[k]=t}
  for(const{E}of fits)if(E.gone&&walked>=E.gone){E.gone=0;for(let i=0;i<E.at;i++){E.t[i].dispose();pics.delete(E.t[i])}}}   // by now nothing uses the larger one

/* ---------- small parts into one ---------- */
// joins the meshes that sit right in g and share a material. keep: the ones that move, blink or change on their own
export function fuse(g,keep=[]){const sets=new Map();
  for(const m of g.children){if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.children.length||keep.includes(m)||!m.visible||Array.isArray(m.material)||m.renderOrder||m.geometry.attributes.color)continue;
    const k=m.material.uuid+m.castShadow+m.receiveShadow;sets.has(k)?sets.get(k).push(m):sets.set(k,[m])}
  for(const L of sets.values()){if(L.length<2)continue;const p=[],n=[],u=[];
    for(const m of L){m.updateMatrix();const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix);if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));
      if(m.matrix.determinant()<0)for(const a of[q.attributes.position,q.attributes.normal,q.attributes.uv])for(let i=0;i<a.count;i+=3)for(let c=0;c<a.itemSize;c++){const t=a.getComponent(i,c);a.setComponent(i,c,a.getComponent(i+1,c));a.setComponent(i+1,c,t)}
      for(const v of q.attributes.position.array)p.push(v);for(const v of q.attributes.normal.array)n.push(v);for(const v of q.attributes.uv.array)u.push(v)}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
    const one=new THREE.Mesh(o,L[0].material);one.castShadow=L[0].castShadow;one.receiveShadow=L[0].receiveShadow;for(const m of L)g.remove(m);g.add(one)}
  return g}

/* ---------- a slow computer ----------
   Step 1: shadows are drawn every other picture. 2: at most one point per screen point. 3: three quarters of that.
   4: no grass tufts, and the air holds less. A step is taken after two slow stretches in a row. The step is remembered in the
   browser, and the next visit starts one lower, so a slow day does not count forever. */
const SLOW=[46,36,27,22],KEY='rl3-pace';
export function makePace({renderer,resize,base,less}){let step=0,n=0,t=0,bad=0,odd=0;
  const cap=()=>step>2?.75:step>1?Math.min(1,base):base;
  const set=v=>{const was=cap();step=v;if(cap()!==was){renderer.setPixelRatio(cap());resize()}if(step>3)less()};
  let kept=0;try{kept=Math.max(0,Math.min(4,(+localStorage.getItem(KEY)||0)-1))}catch(e){}
  if(kept)set(kept);
  return{get step(){return step},set,
    // before a picture is drawn
    shadows(){const s=renderer.shadowMap;s.autoUpdate=step<1;if(step>0&&(odd^=1))s.needsUpdate=true},
    // after it. A page in the background, or one still loading, tells nothing about the computer
    count(now){if(!t||now-t>5000){t=now;n=0;return}n++;if(now-t<2000)return;const fps=n/((now-t)/1000);n=0;t=now;
      bad=step<4&&fps<SLOW[step]?bad+1:0;if(bad>1){bad=0;set(step+1);try{localStorage.setItem(KEY,step)}catch(e){}}},
    rest(now){n=0;t=now;bad=0}}}
