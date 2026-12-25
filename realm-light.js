/* ================================================================
   KEEPING THE WORLD LIGHT, so it runs on a school Chromebook.
   - thinFoes: enemies are 28,000 triangles each. Two lighter copies
     of each kind are made once, beside the page, and used further
     away. The points are shared, so a copy is only a short list.
   - thinStill: the same for camp walls and gates, one copy.
   - keepPlaces: what has not moved is not worked out again.
   - lightShadows: shadows are drawn only of what can throw one into the
     picture.
   - napFar: what stands behind the haze is not worked out.
   - restPictures: pictures of places left behind leave the graphics
     card, and come back on their own when they are seen again.
   - packPictures: once the graphics card has a picture, the page's own
     unpacked copy goes, and only the small file it came from stays.
   - fitPictures: on a slow computer, a thing far away gets a smaller
     picture, as soon as nothing of the large one can be seen.
   - makeNap: during a battle the world's pictures leave the graphics
     card of a slow computer.
   - fuse: many small parts of one color become one mesh.
   - easyShadows: where the light or the shadow is whole, a point of the
     picture asks the shadow map six times instead of sixteen.
   - nearFirst: near things are drawn first, so less is painted over.
   - softStart: what needs a new drawing program is shown once it is
     ready, so that the picture doesn't stop for it.
   - makePace: watches how fast pictures come and, on a slow
     computer, gives up what is missed least, one step at a time.
   ================================================================ */
import * as THREE from './three.module.min.js';

/* ---------- one heavy thing at a time ----------
   Houses, camps, monsters and stumps are put up while the student runs toward them. Several at once stopped the picture for up to a sixth of a second
   on a Chromebook. inTurn(f): f is done in one of the next pictures, in the order asked. Under a loading picture it is done at once, nobody sees that. */
const jobs1=[],SHARE=3;let hid=()=>true,full=false,did=false;   // SHARE: ms of a picture; a longer job gets a picture of its own
export function inTurnWhile(now){hid=now}
const run1=f=>{try{f()}catch(e){console.error(e)}};
export function inTurn(f){if(hid()&&!jobs1.length)f();else jobs1.push(f)}
export const waitingTurns=()=>jobs1.length;
export const turnDone=()=>did;   // something was put up in this picture
export const turnTaken=()=>full;   // this picture has had its heavy job already
export const turnUsed=()=>{full=!hid()};   // something heavy was done outside of inTurn, such as a camp put up
// once for each picture
export function takeTurns(){did=jobs1.length>0;const at=performance.now(),end=at+(hid()?200:SHARE);while(jobs1.length){run1(jobs1.shift());if(performance.now()>end)break}full=!hid()&&performance.now()-at>SHARE}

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
const kinds=new Map(),foes=[],round1=new WeakMap();   // round1: the circle around an enemy of each kind. It asks for every point of the skin, so it is measured once and not for each of them
// the shape itself and, once they are ready, its lighter copies
export function copies(g,sizes,ready){const K=[g];g.addEventListener('dispose',()=>{for(let i=1;i<K.length;i++)K[i].dispose()});inTurn(()=>thin(g,out=>out.forEach((ix,i)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(ix instanceof Uint32Array&&g.attributes.position.count<65536?new Uint16Array(ix):ix,1));q.boundingSphere=g.boundingSphere;K[i+1]=q;if(ready)ready(q)}),sizes));return K}
// a still thing, such as the walls of a camp: one lighter copy, used when its group is further than `from` away
export function thinStill(m,from=48){const g=m.geometry;if(!g.index||g.index.count<3600)return;let K=kinds.get(g);if(!K)kinds.set(g,K=copies(g,[[Math.round(g.index.count/3*.3),.05]]));foes.push({m,K,from})}
// root: an enemy's model, just made. Its meshes share their geometry with every other enemy of the kind
export function thinFoes(root){root.traverse(m=>{if(!m.isSkinnedMesh)return;
    // out of the picture it costs nothing. The circle around it leaves room for its widest move
    let s=round1.get(m.geometry);if(!s){m.geometry.computeBoundingSphere();s=new THREE.Sphere();const P=m.geometry.attributes.position;for(let i=0;i<P.count;i+=4)s.expandByPoint(m.getVertexPosition(i,at));s.radius*=2.05;round1.set(m.geometry,s)}m.boundingSphere=s.clone();m.frustumCulled=true;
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

/* ---------- what has not moved keeps its place ----------
   Three.js works out the place of every single thing for every picture: 4,000 to 9,000 of them around the student, of which one in fifteen has
   moved. Now each thing remembers where it stood, how it was turned and how large it was, and only what differs is worked out again, with
   all that hangs on it. The numbers are the same as before. Things with matrixAutoUpdate off are left as they were.
   Two in three of them are hidden: rooms behind their doors, camp crews. When the whole world is gone through (its scene), those are looked at only
   every eighth time, each in its own turn, and at once when they show. So the matrixWorld of a hidden thing can be a few pictures old:
   ask with getWorldPosition or localToWorld, which work it out anew. */
const T3=THREE.Object3D.prototype,casters=[],resting=[];let pass=0,turns=0,moved=0,calmly=false;   // pass: not 0 while a whole scene is gone through
// works out its own place, if it stands otherwise than last time
function own(o){const p=o.position,q=o.quaternion,s=o.scale,e=o.matrix.elements,w=o.stood;
  if(w&&p.x===e[12]&&p.y===e[13]&&p.z===e[14]&&q._x===w[0]&&q._y===w[1]&&q._z===w[2]&&q._w===w[3]&&s.x===w[4]&&s.y===w[5]&&s.z===w[6])return;
  moved++;o.updateMatrix();   // asks for the place in the world, too
  if(w){w[0]=q._x;w[1]=q._y;w[2]=q._z;w[3]=q._w;w[4]=s.x;w[5]=s.y;w[6]=s.z}else o.stood=[q._x,q._y,q._z,q._w,s.x,s.y,s.z]}
// getWorldPosition and its like. Three.js marks everything above the thing that is asked, up to the scene, as moved: one question, and the whole world was worked out anew in every picture
function ask(up,down){const P=this.parent;if(up&&P!==null)P.updateWorldMatrix(true,false);if(this.matrixAutoUpdate)own(this);
  if(this.matrixWorldAutoUpdate===true){if(P===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(P.matrixWorld,this.matrix)}
  if(down)for(const c of this.children)c.updateWorldMatrix(false,true)}
function settle(force){const L=this.children;if(this.matrixAutoUpdate)own(this);
  if(this.matrixWorldNeedsUpdate||force){moved++;if(this.matrixWorldAutoUpdate===true){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)}this.matrixWorldNeedsUpdate=false;force=true}
  const now=pass;if(now&&this.castShadow&&(this.isMesh||this.isLine||this.isPoints))casters.push(this);   // for lightShadows
  for(let i=0,n=L.length;i<n;i++){const c=L[i];if(!now||c.visible){
      // a slow computer (drawNear): a house or a camp in which nothing has moved for a while is gone through every fourth picture. When it moves itself, at once
      if(calmly&&now&&!force&&c.isGroup&&this.isScene){const u=c.userData,p=c.position,e=c.matrix.elements,q=c.quaternion,w=c.stood;
        if(u.rests&&w&&!u.fresh)continue;   // fresh: something was just put into it, which would be drawn at the middle of the map
        if(u.still>30&&(c.id+now)&3&&w&&p.x===e[12]&&p.y===e[13]&&p.z===e[14]&&q._y===w[1]&&q._w===w[3])continue;
        const m=moved;c.updateMatrixWorld(force);u.fresh=false;u.still=moved===m?(u.still||0)+1:0;continue}
      c.updateMatrixWorld(force);continue}
    if(c.stood&&(c.id+now)&7){if(force)c.matrixWorldNeedsUpdate=true;continue}   // later, with all that hangs on it
    pass=0;c.updateMatrixWorld(force);pass=now}}
function settleAll(force){casters.length=resting.length=0;pass=++turns;try{settle.call(this,force)}finally{pass=0}}
// what is put somewhere is worked out at least once: its new place may have moved while it was away
const put=T3.add;function added(...L){for(const o of L)if(o&&o.isObject3D)o.matrixWorldNeedsUpdate=true;for(let p=this;p;p=p.parent){p.userData.still=0;p.userData.fresh=true}return put.apply(this,L)}
// once, for the page that shows the world
export function keepPlaces(scene){T3.updateMatrixWorld=settle;T3.updateWorldMatrix=ask;T3.add=added;scene.updateMatrixWorld=settleAll}

/* ---------- shadows ----------
   Three.js goes through the whole world once more for the shadows, and draws everything within 32 m of the student into them, also what stands
   behind the camera and throws its shadow away from the picture. Here the things that cast one are noted while their places are worked out
   (settle), and only those whose shadow can fall into the picture are drawn. A thing's shadow lies within the ball around it, pulled along the
   sun's rays: if that is all on the wrong side of one edge of the picture, nobody can see it. Of a group drawn together, such as the walls of a
   camp, only the pieces that count are drawn. The shadows in the picture are the same as before, point for point. */
const NONE=[],EDGE=.3,ROOM=1.25,HEAVY=6000,rays=new THREE.Vector3(),from=new THREE.Vector3(),end=new THREE.Vector3(),corner=new THREE.Vector3(),mid=new THREE.Sphere(),one=new THREE.Matrix4();
const reaches=new WeakMap(),groups=new WeakMap();let measured=false;
// how far the skin reaches from each bone, whatever the bones do. Every third point is looked at, with a little to spare. One shape for each picture, so it never stops for this
function reach(o){const P=o.geometry.attributes.position,S=o.skeleton.boneInverses;let K=reaches.get(P);if(!K)reaches.set(P,K=new WeakMap());let R=K.get(S);if(R)return R;if(measured)return null;measured=true;
  const I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,M=S.map(m=>new THREE.Matrix4().multiplyMatrices(m,o.bindMatrix)),far=new Float32Array(M.length);
  for(let i=0;i<P.count;i+=3)for(let k=0;k<4;k++){if(!(W.getComponent(i,k)>0))continue;const b=I.getComponent(i,k);corner.fromBufferAttribute(P,i).applyMatrix4(M[b]);far[b]=Math.max(far[b],corner.lengthSq())}
  R={L:[]};far.forEach((d,b)=>{if(d)R.L.push([b,Math.sqrt(d)*1.15])});K.set(S,R);return R}
// the pieces of a group: a ball around each, and one around all
function pieces(o){const a=o.instanceMatrix,g=o.geometry;let G=groups.get(o);if(!G)groups.set(o,G={v:-1,n:-1,all:new THREE.Sphere(),each:[],twin:null,key:''});
  if(G.v!==a.version||G.n!==o.count||G.g!==g){G.v=a.version;G.n=o.count;G.g=g;G.key='';G.all.makeEmpty();G.each.length=0;if(!g.boundingSphere)g.computeBoundingSphere();
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,one);if(!one.getMaxScaleOnAxis())continue;const s=g.boundingSphere.clone().applyMatrix4(one);G.each.push([i,s]);G.all.union(s)}}
  return G}
// can the shape be trusted to be where its points say?
const plain=o=>{const P=o.geometry.attributes.position;return P&&!P.version&&!o.customDepthMaterial&&!o.morphTargetInfluences};
// a ball around o as it stands now, in mid. false: nobody knows how far it reaches. null: there is nothing of it
function around(o){const g=o.geometry;
  if(o.frustumCulled){if(o.boundingSphere===undefined){if(!g.boundingSphere)g.computeBoundingSphere();mid.copy(g.boundingSphere)}else{if(!o.boundingSphere)o.computeBoundingSphere();mid.copy(o.boundingSphere)}mid.applyMatrix4(o.matrixWorld);return true}
  // three.js never leaves these out, mostly because their skin moves with bones
  if(!plain(o))return false;
  if(o.isSkinnedMesh){if(o.bindMode!=='attached')return false;const R=reach(o);if(!R||!R.L.length)return false;const B=o.skeleton.bones,c=B[R.L[0][0]].matrixWorld.elements,x=c[12],y=c[13],z=c[14];let r=0;
    for(const[b,d]of R.L){const m=B[b].matrixWorld,e=m.elements;r=Math.max(r,Math.hypot(e[12]-x,e[13]-y,e[14]-z)+d*m.getMaxScaleOnAxis())}
    mid.center.set(x,y,z);mid.radius=r+.05;return true}
  if(o.isInstancedMesh){const G=pieces(o);if(!G.each.length)return null;mid.copy(G.all)}
  else{if(!g.boundingSphere)g.computeBoundingSphere();mid.copy(g.boundingSphere)}
  mid.applyMatrix4(o.matrixWorld);return true}
// what casts in a group that was not gone through
function note(o){if(!o.visible)return;if(o.castShadow&&(o.isMesh||o.isLine||o.isPoints))casters.push(o);for(const c of o.children)note(c)}
// a group with only the pieces for which cast() says yes, or null for none
function some(o,cast){const G=pieces(o),L=[];for(const[i,s]of G.each){mid.copy(s).applyMatrix4(o.matrixWorld);if(cast())L.push(i)}
  if(!L.length)return null;if(L.length===o.count)return o;
  let t=G.twin;if(!t||t.instanceMatrix.count<L.length){if(t)t.dispose();else o.addEventListener('dispose',()=>{if(G.twin)G.twin.dispose();groups.delete(o)});t=G.twin=new THREE.InstancedMesh(o.geometry,o.material,G.each.length);t.frustumCulled=false;t.castShadow=true;G.key=''}
  const key=L.join();if(key!==G.key){G.key=key;L.forEach((i,n)=>{o.getMatrixAt(i,one);t.setMatrixAt(n,one)});t.instanceMatrix.needsUpdate=true}
  t.count=L.length;t.geometry=o.geometry;t.material=o.material;t.matrixWorld.copy(o.matrixWorld);return t}
// once, for the page that shows the world, after keepPlaces
export function lightShadows(renderer,scene){const S=renderer.shadowMap,draw=S.render,view=new THREE.Frustum(),room=new THREE.Frustum(),m=new THREE.Matrix4(),root={visible:true,layers:{test:()=>false},children:[]};
  let whole=true,every=false,box,depth;   // whole: the shadows there now have everything. every: so will the next ones
  // can the picture show anything the shadows were not drawn for? On a slow computer they are drawn every other picture, and on the map not at all
  const left=camera=>{m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert();for(let i=0;i<8;i++)if(!room.containsPoint(corner.set(i&1?1:-1,i&2?1:-1,i&4?1:-1).applyMatrix4(m)))return true;return false};
  // can the shadow of what is in mid be seen?
  const cast=()=>{const c=mid.center,r=mid.radius;for(const p of box)if(p.distanceToPoint(c)<-r)return false;if(every)return true;
    end.copy(c).addScaledVector(rays,Math.max(0,depth+r-(c.x-from.x)*rays.x-(c.y-from.y)*rays.y-(c.z-from.z)*rays.z));
    for(const p of view.planes)if(p.distanceToPoint(c)<-r-EDGE&&p.distanceToPoint(end)<-r-EDGE)return false;return true};
  // S.plain: the way three.js does it, for tests
  // S.none: circles stand in for the shadows (realm-rounds.js). The sheet is emptied once and then left alone, so no material needs a new program
  S.render=function(lights,all,camera){if(S.none){if(S.none>1||!lights.length)return;S.none=2;S.needsUpdate=true;root.children.length=0;whole=true;return draw.call(this,lights,root,camera)}
    if(!S.enabled||all!==scene||S.plain||lights.length!==1||!lights[0].isDirectionalLight){whole=true;return draw.call(this,lights,all,camera)}
    every=false;if(!S.autoUpdate&&!S.needsUpdate){if(whole||!left(camera))return;every=S.needsUpdate=true}
    const sun=lights[0],shadow=sun.shadow,L=root.children,kids=[];measured=false;if(!shadow.map)shadow.camera.updateProjectionMatrix();shadow.updateMatrices(sun);box=shadow.getFrustum().planes;depth=shadow.camera.far;
    from.setFromMatrixPosition(sun.matrixWorld);rays.setFromMatrixPosition(sun.target.matrixWorld).sub(from).normalize();
    // right after a jump, what was behind the haze still rests (napFar) but may stand right here
    end.setFromMatrixPosition(sun.target.matrixWorld);for(const g of resting)if(Math.hypot(g.position.x-end.x,g.position.z-end.z)<100)note(g);resting.length=0;
    // with room to turn, if the next picture will use these shadows too
    m.copy(camera.projectionMatrix);if(!S.autoUpdate)for(const i of[0,4,8,12,1,5,9,13])m.elements[i]/=ROOM;view.setFromProjectionMatrix(m.multiply(camera.matrixWorldInverse));if(!S.autoUpdate){for(const p of view.planes)p.constant+=1.5;view.planes[4].constant+=60}room.copy(view);
    for(let o of casters){const a=around(o);if(a===null||a&&!cast())continue;
      if(a&&o.isInstancedMesh&&o.count>3&&plain(o)&&(o.geometry.index||o.geometry.attributes.position).count*o.count>HEAVY*3&&!(o=some(o,cast)))continue;
      L.push(o);if(o.children.length){kids.push([o,o.children]);o.children=NONE}}   // what hangs on it is in the list itself
    whole=every;try{draw.call(this,lights,root,camera)}finally{for(const[o,c]of kids)o.children=c;L.length=0}}}

/* ---------- whoever is behind the haze holds still ----------
   Working out where every bone and board stands costs time, also for what nobody can see. Far things keep the places they have.
   What is put into a group while it rests (a house or a camp whose model has just come) needs its place once. Without that it was drawn at the
   middle of the map: whole houses flashed up in the Grand Archive. */
function calm(force){const u=this.userData;if(!u.nap||force){T3.updateMatrixWorld.call(this,force);return}
  if(u.fresh){u.fresh=false;const p=pass;pass=0;T3.updateMatrixWorld.call(this);pass=p}if(pass)resting.push(this)}
export function napFar(scene,eye,far){for(const g of scene.children){if(!g.isGroup||!g.children.length||!g.position.x&&!g.position.z)continue;
    const nap=Math.hypot(g.position.x-eye.x,g.position.z-eye.z)>far+40;if(nap&&g.updateMatrixWorld===T3.updateMatrixWorld)g.updateMatrixWorld=calm;
    if(nap&&!g.userData.nap)T3.updateMatrixWorld.call(g);g.userData.nap=nap}}

/* ---------- what is behind the camera takes no time ----------
   For every picture three.js asks each single board and leaf whether it is in view. On a slow computer whole groups are asked first: a house, a camp or
   a monster that is out of view is left out with all that hangs on it, and its places are worked out only every fourth picture. userData.out says so to others.
   How far a group reaches is measured every few seconds, one group for each picture. */
const SPARE=8,AGAIN=4000,looks=new THREE.Frustum(),lens=new THREE.Matrix4(),bulk=new THREE.Sphere(),part=new THREE.Vector3();
function width(g){const c=part.setFromMatrixPosition(g.matrixWorld),x=c.x,y=c.y,z=c.z;let r=0;
  const go=o=>{if(o.isLight)r=Infinity;   // a light always counts: the drawing programs depend on how many there are
    if(o.geometry&&o.material){if(o.isSkinnedMesh)r=Math.max(r,6);else{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();let s=o.geometry.boundingSphere;if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();s=o.boundingSphere}
      mid.copy(s).applyMatrix4(o.matrixWorld);r=Math.max(r,Math.hypot(mid.center.x-x,mid.center.y-y,mid.center.z-z)+mid.radius)}}
    else if(o.isSprite)r=Math.max(r,6);for(const k of o.children)go(k)};go(g);return Number.isFinite(r)?r:1e6}
export function drawNear(renderer,scene,camera,now){const all=scene.children,L=[],off=[];let one=false;tick++;eyes.copy(camera.position);reached=camera.far;
  lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);looks.setFromProjectionMatrix(lens);
  for(const g of all){const u=g.userData;if(!g.isGroup||!g.visible||!g.position.x&&!g.position.z){L.push(g);continue}
    if(!one&&!(now-u.spanAt<AGAIN)){one=true;u.span=width(g);u.spanAt=now}
    u.out=false;if(u.span!==undefined){bulk.center.copy(g.position);bulk.radius=u.span+SPARE;u.out=!looks.intersectsSphere(bulk)||evenHaze&&bulk.center.distanceTo(eyes)-u.span>reached}
    // far bodies move every other picture: from FARTHER metres on nobody can tell, and their bones are half the work of a busy village
    const x=g.position.x-camera.position.x,z=g.position.z-camera.position.z;u.rests=!u.out&&u.drawn&&x*x+z*z>FARTHER*FARTHER&&!((g.id+tick)&1);u.drawn=!u.out;
    if(!u.out)L.push(g);else if(!u.nap&&!((g.id+tick)&3))off.push(g)}
  scene.children=L;calmly=true;try{renderer.render(scene,camera)}finally{scene.children=all;calmly=false}for(const g of off)g.updateMatrixWorld()}
let tick=0,reached=0;const FARTHER=30;   // the camera stands 11 m behind the student
// a body that rests in this picture keeps its bones as they were drawn last
const bend=THREE.Skeleton.prototype.update;THREE.Skeleton.prototype.update=function(){
  if(calmly&&this.boneTexture&&this.bent){let t=this.top;if(!t||!t.parent||!t.parent.isScene){t=this.bones[0];while(t&&t.parent&&!t.parent.isScene)t=t.parent;this.top=t}if(t&&t.userData.rests)return}
  this.bent=true;return bend.call(this)};

/* ---------- one drawing program for many ----------
   Making a drawing program stops a small graphics card for up to 90 ms (measured on Albert's Chromebook, Dec 24). Every kind of house and every tiled floor had one of
   its own, only because the numbers in it differ. So the numbers go beside the program: glsl comes back with a place in the list `name` for each
   number with a point in it (its minus too, right after a bracket or a comma), and N holds them. Two texts that are the same then share one program. */
export function numbered(glsl,name,N){return glsl.replace(/(?<![\w.])(?:(?<=[(,])-)?(?:\d+\.\d*|\.\d+)(?![\w.])/g,s=>{const i=N.push(+s)-1;return`${name}[${i>>2}].${'xyzw'[i&3]}`})}
export const fours=N=>{const L=[];for(let i=0;i<N.length;i+=4)L.push(new THREE.Vector4(N[i],N[i+1]||0,N[i+2]||0,N[i+3]||0));return L};

/* ---------- on the graphics card before it is seen ----------
   The first time a shape, its picture and its drawing program are needed, sending them to the graphics card takes long. A student who turned around met all
   that stood behind them at once: 7 pictures a second on a Chromebook (Albert, Dec 23). So on a slow computer whatever stands within view distance, on every
   side, goes up ahead of time: all of it under a loading picture, afterwards in every other picture one large thing or a few small ones, the nearest first. It is drawn for real, into a single point that is painted over right after. */
const sent=new WeakSet(),MAPS4=['map','emissiveMap','alphaMap','normalMap'],eyes=new THREE.Vector3();let lap=0,lapN=0,queue=[],coming=[],lapped=false;
// about how many KB of it are not there yet
function heavy(renderer,o){let kb=0;if(!sent.has(o.geometry))for(const k in o.geometry.attributes)kb+=(o.geometry.attributes[k].array||0).byteLength/1024||0;
  for(const m of [].concat(o.material))for(const k of MAPS4){const t=m[k];if(t&&t.image&&!renderer.properties.get(t).__webglTexture)kb+=t.image.width*t.image.height/256||0}return kb}
export const sendingAhead=()=>lapped?queue.length+coming.length:1;
export function sendAhead(renderer,scene,camera,far){const L=scene.children,quick=hid();
  if(eyes.distanceToSquared(camera.position)>400){lap=0;coming=[];queue=[];lapped=false}eyes.copy(camera.position);
  const late=o=>{if(!sent.has(o.geometry))return true;for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k of MAPS4){const t=m[k];if(t&&t.isTexture&&t.image&&!renderer.properties.get(t).__webglTexture)return true}return false};
  const go=o=>{if(!o.visible)return;if((o.isMesh||o.isSprite)&&o.geometry&&o.material&&late(o)&&![].concat(o.material).some(m=>m.map&&tooFine(m.map))){const g=o.geometry;if(!o.boundingSphere&&!g.boundingSphere)g.computeBoundingSphere();
      if(!o.isInstancedMesh||o.count){mid.copy(o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);if(!(mid.center.distanceTo(eyes)>mid.radius+far)){o.away=mid.center.distanceTo(eyes)-mid.radius;coming.push(o)}}}
    for(const c of o.children)go(c)};
  for(let i=quick?L.length:12;i--;){if(lap>=L.length){lap=0;queue=coming.sort((a,b)=>b.away-a.away);coming=[];lapped=true;break}go(L[lap++])}
  if(!queue.length||!quick&&(++lapN&1||full))return;
  const end=performance.now()+(quick?14:0),lights=L.filter(o=>o.isLight);
  do{const some=[];let kb=0;while(queue.length&&some.length<6&&(quick||kb<150)){const o=queue.pop();let p=o;while(p&&p!==scene&&p.visible)p=p.parent;
        if(p===scene&&late(o)&&[].concat(o.material).every(m=>MAPS4.every(k=>!m[k]||!m[k].image||ready(m[k])))){const w=heavy(renderer,o);if(some.length&&!quick&&kb+w>150){queue.push(o);break}kb+=w;some.push(o)}}
    if(!some.length)break;const cull=some.map(o=>o.frustumCulled),kids=some.map(o=>o.children),back=scene.background,auto=scene.matrixWorldAutoUpdate;
    for(const o of some){o.frustumCulled=false;o.children=NONE}scene.children=lights.concat(some);scene.background=null;scene.matrixWorldAutoUpdate=false;renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
    try{renderer.render(scene,camera)}finally{renderer.setScissorTest(false);scene.children=L;scene.background=back;scene.matrixWorldAutoUpdate=auto;some.forEach((o,i)=>{o.frustumCulled=cull[i];o.children=kids[i]})}
  }while(queue.length&&performance.now()<end)}

/* ---------- pictures unpacked only while they are needed ----------
   A picture of 1024 points takes 4 MB unpacked and about 100 KB as the file it came in. The page used to keep every picture unpacked for as
   long as it was open: 250 MB at the start, over 700 after a walk through all lands. Now the unpacked one goes as soon as the graphics card
   has it, or when nothing near the student uses it, and is made again from the file when it is needed, off the page's own thread.
   In its place stays a stand-in, an eighth as wide. Whatever is drawn before its picture is ready shows the stand-in for a moment, and that
   by itself asks for the picture (onUpdate). It happens behind the haze or under the loading picture: seen() asks for things in time.
   Only for models loaded with keepFiles (three-gltf.js). Never read t.image of such a picture: it may be the stand-in. */
const packs=new WeakMap(),kept=new Set(),line=[],NEARBY=110,HOLD=6000,PLAIN={premultiplyAlpha:'none',colorSpaceConversion:'none'};let making=0,clock=0;
let opener,openN=0;const opens=new Map(),here=(f,to=PLAIN)=>createImageBitmap(f,to);
function open(f){if(opener===undefined)try{opener=new Worker(new URL('./realm-half.js'+new URL(import.meta.url).search,import.meta.url));
    opener.onmessage=e=>{const q=opens.get(e.data.id);opens.delete(e.data.id);if(q)e.data.out?q.ok(e.data.out):here(q.f,q.to).then(q.ok,q.no)};opener.onerror=()=>{opener=null;for(const q of opens.values())here(q.f,q.to).then(q.ok,q.no);opens.clear()}}catch(e){opener=null}
  return opener?new Promise((ok,no)=>{const id=++openN;opens.set(id,{f,ok,no});opener.postMessage({id,file:f})}):here(f)}
// the stand-in, made from the file away from the page. On the page itself each took up to 10 ms of a Chromebook, three of them twice a second
const stand=S=>{const to={...PLAIN,resizeWidth:Math.max(32,S.w>>3),resizeHeight:Math.max(32,S.h>>3),resizeQuality:'medium'},f=S.s.file;
  return f&&opener?new Promise((ok,no)=>{const id=++openN;opens.set(id,{f,ok,no,to});opener.postMessage({id,file:f,to})}):createImageBitmap(S.s.data,to)};
// t: a picture. make: how to unpack it again, if it has no file. Gives its pack, or null for a picture that is left alone
function pack(t,make){const s=t.source;let S=packs.get(s);
  if(S===undefined){const i=s.data,f=s.file;S=typeof ImageBitmap==='function'&&i instanceof ImageBitmap&&i.width>=256&&(make||f)?{s,w:i.width,h:i.height,make:make||(()=>open(f)),full:true,small:null,users:new Set(),card:new Set(),near:clock,since:clock,busy:false}:null;packs.set(s,S);if(S)kept.add(S)}
  if(S&&!S.users.has(t)){S.users.add(t);t.onUpdate=()=>{if(S.full){S.card.add(t);S.since=clock}else queueMicrotask(()=>unpack(S,true))};t.addEventListener('dispose',()=>S.card.delete(t))}
  return S}
const wide=t=>{const S=pack(t);return S?S.w:t.image.width},tall=t=>{const S=pack(t);return S?S.h:t.image.height};
const ready=t=>{const S=pack(t);return!S||S.full||S.card.has(t)};   // can it be drawn right now?
// the picture itself again. now: something is waiting for it
function unpack(S,now){if(S.full||S.busy)return;S.busy=true;now?line.unshift(S):line.push(S);work()}
function work(){while(making<12&&line.length){const S=line.shift();making++;S.make().then(b=>{S.s.data=b;S.full=true;S.since=S.near=clock;S.s.needsUpdate=true;for(const t of S.users){t.dispose();t.needsUpdate=true}},()=>{}).then(()=>{S.busy=false;making--;work()})}}
// something that uses this picture is being put up
export function want(t){const S=t&&t.image&&pack(t);if(S&&!S.full&&!S.card.has(t)){S.near=clock;unpack(S,true)}}
export const unpacking=()=>making+line.length;
// lets go of unpacked pictures, a few at a time. walking: false on the map, where nobody checks what is near. Then only what the graphics card has goes
export function packPictures(now,walking){clock=now;let n=0;for(const S of kept){if(!S.full||S.busy||now-S.since<HOLD/4||!S.card.size&&!(walking&&now-S.near>HOLD*2))continue;
    S.busy=true;const done=()=>{S.busy=false;if(S.card.size||now-S.near>HOLD){const b=S.s.data;S.s.data=S.small;S.full=false;inTurn(()=>b.close())}};   // letting go of a large one can take 5 ms
    if(S.small)done();else stand(S).then(b=>{S.small=b;done()},()=>{S.busy=false});
    if(++n>=(walking?3:12))break}}

/* ---------- pictures of places left behind ----------
   A walk through every land used to leave all their pictures on the graphics card, over 600 MB. Three.js sends a picture up again when it is next drawn. */
const pics=new Map(),ball=new THREE.Sphere(),KEEP=30000;let turn=0,was=0,spot=new THREE.Vector3();   // when each picture was last on something that could be seen
function seen(o,eye,far,now,shown){shown=shown&&o.visible;
  if(o.material){let near=!o.frustumCulled||o.isInstancedMesh||o.isSprite;
    // what is hidden but not far, such as a room behind its door or the crew of a camp, can show at any moment: its pictures stay unpacked. So can a herd of animals, which is placed anew all the time
    if(!near&&o.geometry){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();ball.copy(o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);near=ball.center.distanceTo(eye)<ball.radius+(shown?far:NEARBY)}
    else if(near&&!shown)near=o.isInstancedMesh&&o.parent.isScene||at.setFromMatrixPosition(o.matrixWorld).distanceTo(eye)<NEARBY;
    for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k in m){const t=m[k];if(!t||!t.isTexture||t.isRenderTargetTexture||t.isDataTexture||!t.image||wide(t)<256)continue;
      if(near){const S=pack(t);if(S){S.near=now;if(!S.full&&!S.card.has(t))unpack(S)}}
      if(near&&shown||!pics.has(t))pics.set(t,now)}}
  for(const c of o.children)seen(c,eye,far,now,shown)}
// looks at a part of the world each time, at what stands close by every time, and at everything after a jump; far: how far the student can see. keep: true in a labyrinth, where the land outside stays on the graphics card
export function restPictures(scene,eye,far,now,keep){const L=scene.children;if(now-was>5000)turn=0;was=now;   // back from a battle: look at everything once before letting go of anything
  const all=spot.distanceToSquared(eye)>400;spot.copy(eye);for(const c of L)if(all||(c.position.x||c.position.z)&&Math.hypot(c.position.x-eye.x,c.position.z-eye.z)<55)seen(c,eye,far+40,now,true);
  for(let i=0;i<80;i++){if(turn>=L.length){turn=0;for(const[t,at]of pics)if(!keep&&now-at>KEEP){t.dispose();pics.delete(t)}break}seen(L[turn++],eye,far+40,now,true)}}

/* While a battle is on, the world can't be seen, so its pictures leave the graphics card and make room for the fighters.
   rest(): lets go of them. wake(): sends the same ones up again, a few at a time, while the result of the battle is read.
   Should the student be back sooner, the rest goes up with the first picture, as ever. */
const GENTLE=90;   // ms from one to the next
export function makeNap(scene,renderer,hurry=()=>true){let away=[],soon=[],timer=0;
  const own=(o,S)=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k in m){const t=m[k];
      if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDataTexture&&t.image&&wide(t)>=256&&renderer.properties.get(t).__webglTexture)S.add(t)}
    for(const c of o.children)own(c,S)};
  // hurry: a loading picture is up. Otherwise the student still looks at the result of the battle, and each picture costs the graphics card far more than it costs the page: one at a time then
  const send=()=>{timer=0;const fast=hurry(),end=performance.now()+5;let one=0;while(away.length&&performance.now()<end&&(fast||one<1)){const t=away.pop();one++;
      if(!ready(t)){if(unpacking()>(fast?11:1)){away.push(t);break}const S=pack(t);unpack(S);soon.push(t);continue}if(!renderer.properties.get(t).__webglTexture)renderer.initTexture(t)}
    // those just unpacked go up next time around
    for(let i=soon.length;i--;)if(ready(soon[i]))away.push(...soon.splice(i,1));else if(!pack(soon[i]).busy)soon.splice(i,1);
    if(away.length||soon.length)timer=setTimeout(send,fast?16:GENTLE)};
  return{rest(){clearTimeout(timer);timer=0;const S=new Set(away.concat(soon));soon=[];own(scene,S);away=[...S];for(const t of away)t.dispose();
      for(const t of pics.keys())if(!S.has(t)){t.dispose();pics.delete(t)}},   // large ones that a smaller one already stands in for
    wake(){if(away.length&&!timer)send()}}}

/* ---------- pictures no larger than the screen can show ----------
   Far away, the graphics card draws from a smaller copy of a picture that it keeps next to the large one. From there on the large one only
   takes up room: 5.6 MB for 1024 points, 1.4 for 512, .4 for 256. So it is swapped for a smaller one where every point of the screen
   covers at least two (four) of its points, and swapped back before the student is close enough to tell. */
const entries=new WeakMap(),grain=new WeakMap(),EASE=5000,SLACK=2.5,AHEAD=12;   // how long a picture must be too large before it is swapped, how many metres early the larger one is back, and how many more metres early it is unpacked
const NOTHING=Object.assign([],{small:[]});let halver,askN=0;const asks=new Map();
// sizes(E): the picture at a half and at a quarter, made beside the page
function sizes(E){if(halver===undefined)try{halver=new Worker(new URL('./realm-half.js'+new URL(import.meta.url).search,import.meta.url));
    halver.onmessage=e=>{const ok=asks.get(e.data.id);asks.delete(e.data.id);if(ok)ok(Object.assign(e.data.out||[],{small:e.data.small||[]}))};halver.onerror=()=>{halver=null;for(const ok of asks.values())ok(NOTHING);asks.clear()}}catch(e){halver=null}
  if(!halver)return Promise.resolve(NOTHING);const S=pack(E.t[0]);
  return(S&&!S.full?S.make():createImageBitmap(E.t[0].image)).then(image=>new Promise(ok=>{const id=++askN;asks.set(id,ok);halver.postMessage({id,image,dots:E.dots},[image])}))}
/* A picture of 1024 points is 5.6 MB, and a small graphics card stands still while it comes. A slow computer draws about 500 lines of picture in all,
   so there 512 points are the most (coarse(true)), and the large one is never sent if there is time to make the smaller one. */
let rough=false;export const coarse=v=>{rough=v};
const least=E=>rough&&E.large>=1024&&halver!==null&&!E.bad?1:0;
function tooFine(t){const E=entries.get(t);return!!E&&E.at<least(E)&&E.t[E.at]===t}
function smaller(E){E.asked=true;E.dots=fits.filter(f=>f.E===E).flatMap(f=>dabs.get(f.o.geometry.attributes.position)||[]);
  // unpacked again later, a smaller one is made anew from the large one
  const again=n=>()=>sizes(E).then(out=>{out.forEach((b,i)=>{if(i!==n)b.close()});out.small.forEach(b=>b.close());if(!out[n])throw 0;return out[n]});
  sizes(E).then(out=>out.forEach((b,i)=>{const t=E.t[0].clone();t.source=new THREE.Source(b);t.needsUpdate=true;const S=pack(t,again(i));if(S)S.small=out.small[i]||null;E.t.push(t);entries.set(t,E)})).catch(()=>{}).then(()=>{if(E.t.length<2)E.bad=true})}
// a picture this can be done for: one from a model file, drawn the usual way
function entry(t){let E=entries.get(t);if(E===undefined){const i=t.image,ok=typeof ImageBitmap==='function'&&i instanceof ImageBitmap&&wide(t)>=512&&tall(t)>=512&&!t.flipY&&t.anisotropy===1&&t.generateMipmaps&&t.minFilter===THREE.LinearMipmapLinearFilter&&t.colorSpace===THREE.SRGBColorSpace;
    E=ok?{t:[t],at:0,since:0,large:Math.min(wide(t),tall(t))}:null;if(i)entries.set(t,E)}
  return E}
// a picture nobody needs any more, and its smaller ones: off the graphics card and out of memory
export function letGo(t){const E=entries.get(t);for(const q of E?E.t:[t]){q.dispose();pics.delete(q);kept.delete(packs.get(q.source));if(q.image&&q.image.close)q.image.close()}}
/* How finely a shape is painted, in pictures per metre of its own space, where it is painted most coarsely: all but a 50th of its skin is finer. */
const dabs=new WeakMap();   // parts painted with one single point of the picture: those points. realm-half.js looks whether they keep their color
const A=new THREE.Vector3(),B2=new THREE.Vector3(),C=new THREE.Vector3();
// two numbers for each point as one plain list, which is read much faster (all points of a shape are looked at)
function plainPairs(U){if(!U.isInterleavedBufferAttribute&&!U.normalized&&U.itemSize===2)return U.array;const n=U.count,f=new Float64Array(n*2),D=U.data||U,A=D.array,w=D.stride||U.itemSize,o=U.offset||0,k=U.normalized?A instanceof Uint16Array?65535:A instanceof Uint8Array?255:A instanceof Int16Array?32767:A instanceof Int8Array?127:0:1;
  for(let i=0;i<n;i++)if(k){f[i*2]=Math.max(A[i*w+o]/k,-1);f[i*2+1]=Math.max(A[i*w+o+1]/k,-1)}else{f[i*2]=U.getX(i);f[i*2+1]=U.getY(i)}return f}
function fine(m){const g=m.geometry,P=g.attributes.position,U=g.attributes.uv;if(!U)return 0;let v=grain.get(P);if(v!==undefined)return v;
  const ix=g.index,n=(ix?ix.count:P.count)/3|0,step=Math.max(1,n/(rough?1500:3000)|0),X=ix&&ix.array,F=plainPairs(U),L=[],D=new Map();let all=0;const p=(i,q)=>m.isSkinnedMesh?m.getVertexPosition(i,q):q.fromBufferAttribute(P,i);
  const flat=(p,q)=>{const d=p-q;return d<3e-4&&d>-3e-4},dab=(a,b,c)=>{const u=F[a*2],v=F[a*2+1];return flat(u,F[b*2])&&flat(u,F[c*2])&&flat(v,F[b*2+1])&&flat(v,F[c*2+1])&&[u,v]};
  for(let i=0;i<n;i++){const a=X?X[i*3]:i*3,b=X?X[i*3+1]:i*3+1,c=X?X[i*3+2]:i*3+2,q=dab(a,b,c);if(q)D.set((q[0]*8192|0)+'_'+(q[1]*8192|0),q);if(q||i%step)continue;p(a,A);p(b,B2).sub(A);p(c,C).sub(A);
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
  if(on)for(let i=all?-L.length:0;i<(tick?12:40);i++){if(walk>=L.length){walk=0;fits=next;next=[];walked++;break}find(L[walk++])}
  if(!fits.length||on&&!all&&rest++%3)return;const P=camera.projectionMatrix.elements,f=renderer.domElement.height*P[5]/2*Math.sqrt(1+1/P[0]**2+1/P[5]**2);   // points of the screen for a metre at one metre, in the corners, where it is most
  for(const{E}of fits){E.want=E.soon=on?2:0;E.skip=false}
  // measuring a new shape takes a while: 3 ms of a picture at most (1 on a slow computer, so one of them), and those left over keep the picture they have until it is their turn
  let shrunk=hid()?-99:turnTaken()?1:0;const end=hid()?Infinity:turnTaken()?0:performance.now()+(rough?1:3),late=()=>performance.now()>end;
  for(const{o,E}of fits){if(!E.want)continue;const k=size(o);if(!k)continue;   // a group with nothing in it
    const g=o.geometry;if(on&&(o.isSkinnedMesh&&!o.boundingSphere||!grain.has(g.attributes.position))&&late()){E.skip=true;continue}
    if(o.isSkinnedMesh&&!o.boundingSphere){o.computeBoundingSphere();o.boundingSphere.radius*=1.5}   // room to move
    if(!g.boundingSphere)g.computeBoundingSphere();ball.copy(o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);
    const d=ball.center.distanceTo(camera.position)-ball.radius-SLACK,one=d>0?fine(o)*E.large/(k*f):0,fit=d=>one*d>=4?2:one*d>=2?1:0;const low=least(E);E.want=Math.max(low,Math.min(E.want,fit(d)));E.soon=Math.max(low,Math.min(E.soon,fit(d-AHEAD)))}
  // t: is it there to be drawn? If not, it is asked for, and the one in use stays until then
  const got=(E,i,now)=>{const t=E.t[i];if(!t||ready(t))return true;unpack(pack(t),now);return false};
  for(const{q,k,E}of fits){if(E.skip){if(q[k]!==E.t[E.at])q[k]=E.t[E.at];continue}
    if(E.soon<E.at&&E.soon<E.want)got(E,E.soon);
    if(E.want<E.at){if(got(E,E.want,true)||!ready(E.t[E.at]))E.at=E.want}
    else if(E.want===E.at)E.since=now;
    else if(now-E.since>EASE||E.at<least(E)){if(!E.asked){if(shrunk++>0)continue;smaller(E)}const to=Math.min(E.want,E.t.length-1);if(to>E.at&&got(E,to)){E.at=to;E.since=now;E.gone=walked+2}}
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

/* ---------- less to paint ----------
   A soft shadow (PCFSoftShadowMap, three.js r169) looks at 16 points of the shadow map for every point of the picture. Six of them come first now:
   the four corners and two in the middle. When they agree the other ten would too, and are left out; at a shadow's edge the sum is the old one.
   A computer that was slow on an earlier visit (makePace) looks at four points and no more: edges are a little less soft.
   whole: never that, for a game that keeps its own pace.
   Call it before the first material is drawn. */
export function easyShadows(whole){let slow=false;try{slow=!whole&&+localStorage.getItem('rl3-pace2')>2}catch(e){}
  const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',s=C[k];if(s.includes('eB0'))return;
  const i=s.indexOf('shadow = (',s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')),j=s.indexOf('( 1.0 / 9.0 );',i);if(i<0||j<0)return;
  const at=(x,y)=>`texture2DCompare( shadowMap, uv + vec2( ${x} * dx, ${y} * dy ), shadowCoord.z )`;
  if(slow){C[k]=s.slice(0,i)+`shadow = mix( mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), ${at('1.0','0.0')}, f.x ), mix( ${at('0.0','1.0')}, texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ), f.y );`+s.slice(j+'( 1.0 / 9.0 );'.length);return}
  C[k]=s.slice(0,i)+`float eA0 = ${at('-1.0','-1.0')}, eB0 = ${at('2.0','-1.0')}, eA1 = ${at('-1.0','2.0')}, eB1 = ${at('2.0','2.0')}, eM0 = texture2DCompare( shadowMap, uv, shadowCoord.z ), eM1 = texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z );
      float eSum = eA0 + eB0 + eA1 + eB1 + eM0 + eM1;
      if ( eSum < 0.5 ) shadow = 0.0; else if ( eSum < 5.5 ) shadow = ( eM0 + eM1 + ${at('1.0','0.0')} + ${at('0.0','1.0')} +
        mix( ${at('-1.0','0.0')}, ${at('2.0','0.0')}, f.x ) + mix( ${at('-1.0','1.0')}, ${at('2.0','1.0')}, f.x ) +
        mix( ${at('0.0','-1.0')}, ${at('0.0','2.0')}, f.y ) + mix( ${at('1.0','-1.0')}, ${at('1.0','2.0')}, f.y ) +
        mix( mix( eA0, eB0, f.x ), mix( eA1, eB1, f.x ), f.y ) ) * ( 1.0 / 9.0 );`+s.slice(j+'( 1.0 / 9.0 );'.length)}
/* Three.js measures the haze straight ahead. At the sides of a wide screen a thing twice as far away still showed: with a view of 65 m, houses 130 m away were
   drawn there, and turning the camera brought many of them in at once. On a slow computer the haze is as far away on every side, and what lies wholly behind it
   isn't drawn (drawNear). Call it before the first material is drawn. */
let evenHaze=false;
export function roundHaze(){if(!keptStep())return;const C=THREE.ShaderChunk;evenHaze=true;for(const k of['fog_pars_vertex','fog_pars_fragment'])C[k]=C[k].replace('float vFogDepth','vec3 vFogDepth');
  C.fog_vertex=C.fog_vertex.replace('- mvPosition.z','mvPosition.xyz');C.fog_fragment=C.fog_fragment.replaceAll('vFogDepth','length( vFogDepth )')}
const hits=THREE.Frustum.prototype.intersectsSphere;
THREE.Frustum.prototype.intersectsSphere=function(s){return(!evenHaze||!calmly||s.center.distanceTo(eyes)-s.radius<=reached)&&hits.call(this,s)};
// three.js sorts by material and then by distance. Rings of distance come first now, so walls and trees nearby hide what lies behind them before it is painted
const ring=z=>z<12?0:z<25?1:z<50?2:3;
export function nearFirst(renderer){renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||ring(a.z)-ring(b.z)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)}

/* ---------- no stop for something new ----------
   The first time a kind of material is drawn, the graphics card needs a program for it, and three.js waits until it is made: the picture stood still
   for a moment whenever a new kind of house or monster came into view. Now such a thing is left out of the picture until its program is ready,
   which the graphics card sees to on the side (KHR_parallel_shader_compile). Without that, all is as before.
   now(): true where nothing may be left out. On a slow computer that is only while the land is built: under a loading picture the page goes on with its
   work meanwhile, and the picture waits until nothing is missing (waiting). Things one can see through, and those with a shader of their own, are left out only there: under().
   A thing with userData.sure has its program already (realm-warm.js). */
export function softStart(renderer,scene,camera,lights,now,under=()=>false){const draw=renderer.renderBufferDirect,mine=new WeakMap(),known=new Set(),wait=new Map(),
  MAPS=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','alphaMap','specularColorMap','specularIntensityMap'],
  room=o=>({isScene:true,fog:null,environment:null,traverseVisible:f=>lights.forEach(f),...o}),day=room(),night=room(),sheet=()=>lights.find(l=>l.shadow).shadow.map;
  // what decides which program it gets, as far as this world uses it
  const kind=(m,o,g,b)=>[m.type,m.isShaderMaterial?m.id:0,b,m.transparent,m.side,m.flatShading,m.vertexColors&&(g.attributes.color||0).itemSize,m.alphaTest>0,MAPS.map(k=>m[k]?1:0).join(''),m.customProgramCacheKey()].join();
  renderer.renderBufferDirect=function(cam,sc,g,m,o,group){
    if(!m.transparent&&!m.isShaderMaterial||under()){const b=(o.isSkinnedMesh?1:0)|(o.isInstancedMesh?2:0)|(o.instanceColor?4:0)|(o.receiveShadow?8:0)|m.side<<4|(m.map?64:0)|(m.alphaMap?128:0)|(m.alphaTest>0?256:0);let K=mine.get(m);if(!K||K.v!==m.version)mine.set(m,K={v:m.version});
      if(!K[b]){const k=kind(m,o,g,b);if(now()){if(sc&&!sc.fog)return draw.call(this,cam,sc,g,m,o,group);known.add(k)}else if(o.userData.sure)known.add(k);   // without haze, for the small map, it is another program
        if(known.has(k))K[b]=1;else{if(!wait.has(k))wait.set(k,{m,o,sc,at:performance.now(),as:{side:m.side,map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest}});return}}}
    sent.add(g);draw.call(this,cam,sc,g,m,o,group)};
  // after the picture: ask for the programs that were missing, and see which are ready
  return{get waiting(){return wait.size},step(){for(const[k,w]of wait){
      if(!w.p)try{
        // the material of the shadows is one for all things and changes with each: put it back as it was for this one
        const back={};for(const q in w.as){back[q]=w.m[q];w.m[q]=w.as[q]}const one=Object.create(w.o,{material:{value:w.m}}),to=w.sc?day:night;day.fog=scene.fog;
        // a shadow's program is made for the shadow map, not for the screen
        if(to===night)renderer.setRenderTarget(sheet());renderer.compile({traverse:f=>f(one),traverseVisible(){}},camera,to);w.p=renderer.properties.get(w.m).currentProgram;if(to===night)renderer.setRenderTarget(null);Object.assign(w.m,back)}catch(e){w.p={isReady:()=>true}}
      if(w.p.isReady()||performance.now()-w.at>(under()?9000:3000)){known.add(k);wait.delete(k)}}}}}

/* ---------- a slow computer ----------
   Step 1, for every computer that doesn't reach 60 pictures a second (Albert, Dec 23): circles for shadows, no grass tufts, less in the air, fewer
   wild animals (light in realm3d.html). It stays for a week, then the computer may try again. 2: a little less sharp on a fine screen. 3: one point
   per screen point, never fewer: that blurs the student. 4: fewer villagers out and about. 5: a fifth fewer points each way after all, when it is still slow. A step is taken after two slow stretches in a row, and taken back when the pictures
   come fast again for ten seconds, twice at most. The step is remembered in the browser, and the next visit starts one lower, so a slow day
   does not count forever. The time under a loading picture says nothing about the computer: rest() there. */
const SLOW=[55,36,28,27,26],KEY='rl3-pace2',WEEK=6048e5;
// a Chromebook starts light and stays light (Albert, Dec 23)
const BOOK=/\bCrOS\b/.test(navigator.userAgent);
/* Call this before a picture that leaves its shadows as they are. three.js (r169) works out the bones of a body once per picture number, and drawing
   the shadows uses up the number of the picture after it. So a picture without shadows, right after one with them, showed every body in its old pose
   and its old place, while the world moved on: walking looked broken on a Chromebook. One number further and the bones are worked out again. */
export const freshBones=renderer=>{renderer.info.render.frame++};
// the step a visit starts with. Above 0: circles instead of shadows, in fights too (realm-arena3d.js)
export function keptStep(){let k=0;try{const v=+localStorage.getItem(KEY)||0;k=Math.min(5,v>1?v-1:v&&Date.now()-localStorage.getItem(KEY+'-at')<WEEK?1:0)}catch(e){}return BOOK?Math.max(1,k):k}
export function makePace({renderer,resize,base,less}){let step=0,n=0,t=0,bad=0,odd=0,good=0,backs=0;
  const cap=()=>step>1?Math.min(step>4?.8:step>2?1:1.25,base):base,keep=()=>{try{localStorage.setItem(KEY,step);localStorage.setItem(KEY+'-at',Date.now())}catch(e){}};
  // steady.js: held at 30 pictures a second, which must not count as slow
  const run=()=>{try{return parent.steadyRun}catch(e){}};
  const set=v=>{const was=cap();step=v;if(v>1){const s=run();if(s)s.slow()}if(cap()!==was){renderer.setPixelRatio(cap());resize()}if(step>0)less()};
  const kept=keptStep();
  if(kept)set(kept);
  return{get step(){return step},set,
    // before a picture is drawn
    shadows(){const s=renderer.shadowMap;s.autoUpdate=!s.none;if(s.none===2&&!odd){odd=1;freshBones(renderer)}},
    // also before it, because a new size empties the picture. A page in the background, or one still loading, tells nothing about the computer
    count(now){if(!t||now-t>5000){t=now;n=0;return}n++;if(now-t<2000)return;const fps=n/((now-t)/1000);n=0;t=now;
      const s=run();bad=step<5&&fps<Math.min(SLOW[step],s&&s.capped?27:99)?bad+1:0;if(bad>1){bad=0;set(step+1);keep()}
      good=step>1&&backs<2&&fps>56?good+1:0;if(good>4){good=0;backs++;set(step-1);keep()}},
    rest(now){n=0;t=now;bad=good=0}}}
