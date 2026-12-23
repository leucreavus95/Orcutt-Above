/* ================================================================
   KEEPING THE WORLD LIGHT, so it runs on a school Chromebook.
   - thinFoes: enemies are 28,000 triangles each. Two lighter copies
     of each kind are made once, beside the page, and used further
     away. The points are shared, so a copy is only a short list.
   - thinStill: the same for camp walls and gates, one copy.
   - napFar: what stands behind the haze is not worked out.
   - restPictures: pictures of places left behind leave the graphics
     card, and come back on their own when they are seen again.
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
function copies(g,sizes){const K=[g];thin(g,out=>out.forEach((ix,i)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(ix instanceof Uint32Array&&g.attributes.position.count<65536?new Uint16Array(ix):ix,1));q.boundingSphere=g.boundingSphere;K[i+1]=q}),sizes);return K}
// a still thing, such as the walls of a camp: one lighter copy, used when its group is further than `from` away
export function thinStill(m,from=48){const g=m.geometry;if(!g.index||g.index.count<3600)return;let K=kinds.get(g);if(!K)kinds.set(g,K=copies(g,[[Math.round(g.index.count/3*.3),.05]]));foes.push({m,K,from})}
// root: an enemy's model, just made. Its meshes share their geometry with every other enemy of the kind
export function thinFoes(root){root.traverse(m=>{if(!m.isSkinnedMesh)return;
    // out of the picture it costs nothing. The circle around it leaves room for its widest move
    const s=new THREE.Sphere();m.geometry.computeBoundingSphere();m.computeBoundingSphere();s.copy(m.boundingSphere);s.radius*=2;m.boundingSphere=s;m.frustumCulled=true;
    const g=m.geometry;if(!g.index||g.index.count<15000)return;let K=kinds.get(g);
    if(!K)kinds.set(g,K=copies(g));
    foes.push({m,K})})}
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
