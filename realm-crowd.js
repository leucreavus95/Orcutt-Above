/* ================================================================
   CLASSMATES ON THE SAME ISLAND: drawing many students at once, and
   moving them by messages that arrive a few times a second.
   A dressed student is about 60,000 triangles in ten pieces, far too
   much for thirty of them. So each look is dressed once on one hidden
   figure and copied into two light bodies, each a single mesh on the
   same skeleton: `near` and `far`.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {makeStudent} from './student3d.js?v=202612231134';
import {MeshoptSimplifier as Simplify} from './three-simplify.js?v=202612231134';
import {EMOTES,makeEmoter} from './realm-emotes.js?v=202612231134';
import {gaitOf,gaitRate,gaitTo} from './student-gait.js?v=202612231134';
import {MOUNTS,loadMount,makeMount,makeRider} from './realm-ride.js?v=202612231134';
const NEAR=14,FAR=75,TALL=1.65;
const v=new THREE.Vector3(),q=new THREE.Quaternion(),qw=new THREE.Quaternion(),col=new THREE.Color();

/* ---------- the thinning runs beside the page (realm-thin.js), or in it where a page can't start one ---------- */
let worker,jobs=new Map(),jobN=0;
const breath=()=>new Promise(ok=>setTimeout(ok,0));
async function thin(index,at,ex,sizes){
  if(worker===undefined)try{worker=new Worker(new URL('./realm-thin.js'+new URL(import.meta.url).search,import.meta.url),{type:'module'});worker.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);if(j)j(e.data.out||null)};worker.onerror=()=>{worker=null;for(const j of jobs.values())j(null);jobs.clear()}}catch(e){worker=null}
  if(worker){const id=++jobN,out=await new Promise(ok=>{jobs.set(id,ok);worker.postMessage({id,index,at,ex,sizes})});if(out)return out}
  await Simplify.ready;let ix=index;const out=[];for(const[tris,err]of sizes){out.push(ix=Simplify.simplifyWithAttributes(ix,at,3,ex,6,[.25,.25,.25,.6,.6,.6],null,tris*3,err,['Permissive'])[0]);await breath()}return out}

/* ---------- dressing without a stutter ----------
   A body takes 150 ms of work, half a second on a slow computer. It is cut into pieces of about 8 ms, one for each picture of the world.
   Under a loading picture nobody sees the world move, so there the pieces follow each other at once. */
const covered=()=>{try{return!!parent.document.querySelector('.cmx')}catch(e){return false}};
const pause=()=>covered()?breath():new Promise(ok=>{let on=false;const go=()=>{if(!on){on=true;setTimeout(ok,0)}};requestAnimationFrame(go);setTimeout(go,50)});   // the timer: a hidden page has no pictures to wait for
/* ---------- light bodies from a dressed figure ----------
   Everything the student wears becomes one mesh with its colors on the points, and is then thinned out
   (three-simplify.js) to each of the given numbers of triangles. The painted face stays a sheet of its own. */
const UP=new THREE.Color();
async function bake(st,sizes){
  const names=st.skin.skeleton.bones.map(b=>b.name),P=[],N=[],C=[],J=[],W=[],I=[],parts=[];
  st.skin.parent.traverse(o=>{if(o.isSkinnedMesh&&(o===st.skin||o.visible)&&!/glass$/.test(o.material.name))parts.push([o,null])});
  for(const k in st.face.noses)if(st.face.noses[k].visible)parts.push([st.face.noses[k],names.indexOf('Head')]);
  for(const[o,bone]of parts){const g=o.geometry,m=o.material,p=g.attributes.position,nr=g.attributes.normal,uv=g.attributes.uv,vc=m.vertexColors&&g.attributes.color,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index,to=bone==null&&o.skeleton.bones.map(b=>names.indexOf(b.name));
    const im=m.map&&m.map.image,px=im&&im.getContext&&im.getContext('2d').getImageData(0,0,im.width,im.height).data,id=new Int32Array(p.count).fill(-1);
    const point=i=>{if(id[i]>=0)return id[i];const n=P.length/3;P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nr.getX(i),nr.getY(i),nr.getZ(i));col.copy(m.color);if(vc){col.r*=vc.getX(i);col.g*=vc.getY(i);col.b*=vc.getZ(i)}
      if(px){const u=Math.min(im.width-1,((uv.getX(i)%1+1)%1)*im.width|0),w=(uv.getY(i)%1+1)%1,h=Math.min(im.height-1,(m.map.flipY?1-w:w)*im.height|0),k=(h*im.width+u)*4;col.multiply(UP.setRGB(px[k]/255,px[k+1]/255,px[k+2]/255,THREE.SRGBColorSpace))}
      C.push(col.r,col.g,col.b);if(bone==null)for(let j=0;j<4;j++){J.push(to[si.getComponent(i,j)]);W.push(sw.getComponent(i,j))}else{J.push(bone,0,0,0);W.push(1,0,0,0)}return id[i]=n};
    const end=Math.min(ix.count,g.drawRange.start+g.drawRange.count);let late=performance.now()+8;for(let t=g.drawRange.start;t<end;t++){I.push(point(ix.getX(t)));if(!(t&511)&&performance.now()>late){await pause();late=performance.now()+8}}
    await pause()}
  const at=new Float32Array(P),ex=new Float32Array(P.length*2);for(let i=0;i<P.length/3;i++)for(let j=0;j<3;j++){ex[i*6+j]=N[i*3+j];ex[i*6+3+j]=C[i*3+j]}
  await pause();const out=[];for(const index of await thin(new Uint32Array(I),at,ex,sizes)){
    const map=new Map(),pick=[],ids=[];for(const i of index){let n=map.get(i);if(n==null){n=pick.length;map.set(i,n);pick.push(i)}ids.push(n)}
    const take=(a,w,T)=>{const o=new T(pick.length*w);pick.forEach((i,n)=>{for(let j=0;j<w;j++)o[n*w+j]=a[i*w+j]});return new THREE.BufferAttribute(o,w)},g=new THREE.BufferGeometry();
    g.setAttribute('position',take(P,3,Float32Array));g.setAttribute('normal',take(N,3,Float32Array));g.setAttribute('color',take(C,3,Float32Array));g.setAttribute('skinIndex',take(J,4,Uint16Array));g.setAttribute('skinWeight',take(W,4,Float32Array));g.setIndex(ids);out.push(g);await pause()}
  return out}
let tailor=null;const made=new Map();   // bodies are kept for as long as the page is open: whoever walks away and comes back is there at once
const clothMat=new THREE.MeshLambertMaterial({vertexColors:true});
// one at a time: there is only one figure to dress
let dressing=Promise.resolve();
export function lightBody(look){const b=dressing.then(()=>dressOne(look));dressing=b.catch(()=>{});return b}
async function dressOne(look){tailor??=await makeStudent();const st=tailor,key=JSON.stringify(look);if(made.has(key))return made.get(key);await st.set(look,pause);st.root.updateMatrixWorld(true);await pause();
  const[near,far]=await bake(st,[[12000,.02],[2600,.08]]);
  const src=st.face.sheet.material.map.image,c=document.createElement('canvas');c.width=476;c.height=410;c.getContext('2d').drawImage(src,0,0,476,410);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const b={near,far,face:t,st};if(made.size<80)made.set(key,b);else b.own=true;return b}
/* ---------- the class ---------- */
const BLOB=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})();
const blobG=new THREE.PlaneGeometry(.95,.95).rotateX(-Math.PI/2);
export function nameTag(text,mine){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=256;c.height=64;x.font='700 30px system-ui,sans-serif';const w=Math.min(250,x.measureText(text).width+34);
  x.fillStyle=mine?'rgba(255,210,63,.94)':'rgba(16,24,38,.78)';x.beginPath();x.roundRect((256-w)/2,8,w,48,24);x.fill();x.fillStyle=mine?'#1c1604':'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,33,226);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(1.7,.425,1);s.center.set(.5,0);return s}
// close: how many at most get the full body, the nearest ones. late: how far in the past the others are shown, step: the usual time between two messages (seconds)
export function makeCrowd({scene,heightAt,camera,late=.33,step:usual=.2,close=99}){
  const all=new Map(),frustum=new THREE.Frustum(),M=new THREE.Matrix4(),ball=new THREE.Sphere();let queue=Promise.resolve();
  // someone comes ashore: {id, name, look}. They appear once their body is made
  function join(p){const o={...p,buf:[],x:0,z:0,y:0,yaw:0,spd:0,gait:'idle',em:null,emo:null,due:null,g:null,skip:0};all.set(p.id,o);
    const g=new THREE.Group();g.visible=false;scene.add(g);o.g=g;
    queue=queue.then(async()=>{if(all.get(p.id)!==o)return;const b=await lightBody(p.look),st=b.st;o.own=b.own;if(all.get(p.id)!==o)return;
      // a skeleton of their own, copied from the tailor's figure
      const body=st.skin.parent,rig=new THREE.Group(),names=st.skin.skeleton.bones;rig.position.copy(body.position);rig.quaternion.copy(body.quaternion);rig.scale.copy(body.scale);
      const top=names[0].parent&&!names[0].parent.isBone?names[0]:names.find(n=>!n.parent.isBone),copy=n=>{const c=new THREE.Bone();c.name=n.name;c.position.copy(n.position);c.quaternion.copy(n.quaternion);c.scale.copy(n.scale);for(const k of n.children)if(k.isBone)c.add(copy(k));return c};
      rig.add(copy(top));o.bones={};rig.traverse(n=>{if(n.isBone)o.bones[n.name]=n});const sk=new THREE.Skeleton(names.map(n=>o.bones[n.name]),st.skin.skeleton.boneInverses);
      const mesh=geo=>{const m=new THREE.SkinnedMesh(geo,clothMat);m.bind(sk,st.skin.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;rig.add(m);return m};
      o.near=mesh(b.near);o.near.castShadow=true;o.far=mesh(b.far);
      const s=st.face.sheet,f=o.face=new THREE.Mesh(s.geometry,new THREE.MeshLambertMaterial({map:b.face,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));f.matrixAutoUpdate=false;f.matrix.copy(s.matrix);f.frustumCulled=false;o.bones.Head.add(f);
      const turn=o.turn=new THREE.Group();turn.scale.setScalar(TALL);turn.add(rig);g.add(turn);
      o.blob=new THREE.Mesh(blobG,BLOB);o.blob.position.y=.04;g.add(o.blob);o.tag=nameTag(p.name);o.tag.position.y=1.98;g.add(o.tag);
      o.mx=new THREE.AnimationMixer(rig);o.clips={};for(const k of['idle','walk','run','sprint'])if(st.clips[k])o.clips[k]=o.mx.clipAction(st.clips[k].getClip());o.cur=o.clips.idle;o.cur.play();o.mx.update(Math.random()*2);o.ready=true;
      await new Promise(r=>setTimeout(r,12))}).catch(e=>console.warn('Classmate',p.name,e));return o}
  // someone on a mount: it stands under them, and they sit on it. o.ride: its name, or nothing
  function mounted(o,dt,y){const k=Object.hasOwn(MOUNTS,o.ride||'')?o.ride:null;if(o.mount&&o.mount.k!==k){o.g.remove(o.mount.g);o.mount.dispose();o.mount=null;o.tag.position.y=1.98}
    if(k&&!o.mount&&!o.asked){o.asked=true;loadMount(k).then(f=>{o.asked=!f;if(!f||!all.has(o.id)||o.ride!==k||o.mount)return;o.mount=makeMount(k,f);o.g.add(o.mount.g);o.tag.position.y=2.75})}
    const m=o.mount;if(!m)return;m.g.rotation.y=o.yaw;m.step(dt,o.spd);o.rider??=makeRider(o.turn);o.rider.after();o.sat=true;o.rider.sit(m.g.localToWorld(m.seat.clone()),TALL,1,o.spd>8?1:o.spd>4?.45:0)}
  function leave(id){const o=all.get(id);if(!o)return;all.delete(id);scene.remove(o.g);if(o.mount)o.mount.dispose();if(o.ready){if(o.own){o.near.geometry.dispose();o.far.geometry.dispose();o.face.material.map.dispose()}o.face.material.dispose();o.tag.material.map.dispose();o.tag.material.dispose();o.near.skeleton.dispose()}}
  // news of someone: where they were at time t (seconds, on the sender's clock)
  function news(id,m){const o=all.get(id);if(!o)return;if(m.e)o.due={e:m.e,t:m.t};const b=o.buf;const l=b[b.length-1];if(l&&m.t<=l.t)return;
    if(l&&m.t-l.t>usual*2+.05)b.push({t:m.t-usual,x:l.x,z:l.z});   // they stood still in between, and only now set off
    b.push(m);if(b.length>12)b.shift()}
  /* Everyone is shown a little in the past, so there is nearly always a next message to walk toward. */
  const LATE=late;const stats={near:0,far:0,hidden:0};
  function step(dt,now,me){const t=now-LATE;camera.updateMatrixWorld();frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));stats.near=stats.far=stats.hidden=0;
    let edge=NEAR;if(all.size>close){const D=[];for(const o of all.values())if(o.ready)D.push(Math.hypot(o.x-camera.position.x,o.z-camera.position.z));if(D.length>close)edge=Math.min(NEAR,D.sort((p,q)=>p-q)[close-1]+.01)}
    for(const o of all.values()){const b=o.buf;if(!b.length)continue;
      while(b.length>2&&b[1].t<=t)b.shift();let x=b[0].x,z=b[0].z;
      if(b.length>1&&t>b[0].t){const k=Math.min(1,(t-b[0].t)/(b[1].t-b[0].t));x+=(b[1].x-x)*k;z+=(b[1].z-z)*k}
      if(!o.placed){o.placed=true;o.x=x;o.z=z}
      const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d>12){o.x=x;o.z=z}else{o.x=x;o.z=z}
      const sp=d>12?0:d/Math.max(dt,.001);o.spd+=(sp-o.spd)*Math.min(1,dt*9);
      if(o.spd>.5&&d>.001){const w=Math.atan2(dx,dz)-o.yaw;o.yaw+=Math.atan2(Math.sin(w),Math.cos(w))*Math.min(1,dt*9)}
      if(!o.ready)continue;if(o.off){o.g.visible=false;stats.hidden++;continue}const dm=Math.hypot(o.x-camera.position.x,o.z-camera.position.z),y=heightAt(o.x,o.z)+(o.up||0);
      if(o.due&&(t>=o.due.t+.6||t>=o.due.t&&(o.spd<.8||o.mount))){(o.emo??=makeEmoter(o.turn)).play(o.due.e,o.spd>.8||!!o.mount);o.due=null}   // when they are seen to be where they made it
      ball.center.set(o.x,y+.9,o.z);ball.radius=1.5;const seen=dm<FAR+30&&frustum.intersectsSphere(ball);
      o.skip+=dt;if(!seen){o.g.visible=false;stats.hidden++;if(o.emo&&o.emo.on&&!EMOTES[o.emo.on].hold)o.emo.drop();continue}
      o.g.visible=true;o.g.position.set(o.x,y,o.z);const near=dm<edge+(o.near.visible&&edge===NEAR?1.5:0);o.near.visible=near;o.face.visible=dm<42;o.far.visible=!near;o.blob.visible=!near;near?stats.near++:stats.far++;
      o.turn.rotation.y=o.yaw;o.tag.visible=dm<32;if(o.tag.visible)o.tag.material.opacity=Math.min(1,(32-dm)/6);
      // far away, the body moves in fewer steps
      const every=dm<20?0:dm<40?.032:.065;if(o.skip<every)continue;const run=o.skip;o.skip=0;if(o.emo)o.emo.before();if(o.sat){o.rider.before();o.sat=false}
      const g=o.mount?'idle':gaitOf(o.gait,o.spd,o.clips);if(g!==o.gait){o.gait=g;o.cur=gaitTo(o.cur,o.clips[g],.22)}
      o.cur.timeScale=gaitRate(g,o.spd);o.mx.update(Math.min(run,.2));mounted(o,Math.min(run,.2),y);
      if(o.emo)o.emo.step(run,o.spd>.8||!!o.mount);o.em=o.emo&&o.emo.on}}
  return{all,join,leave,news,step,stats,ready:()=>queue}}
