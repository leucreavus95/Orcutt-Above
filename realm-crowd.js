/* ================================================================
   CLASSMATES ON THE SAME ISLAND: drawing many students at once, and
   moving them by messages that arrive a few times a second.
   A dressed student is about 60,000 triangles in ten pieces, far too
   much for thirty of them. So each look is dressed once on one hidden
   figure and copied into two light bodies, each a single mesh on the
   same skeleton: `near` and `far`.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {makeStudent,BACKWEAR} from './student3d.js?v=202612262314';
import {MeshoptSimplifier as Simplify} from './three-simplify.js?v=202612262314';
import {EMOTES,makeEmoter,makeAir,makeSteps,makeKnees,CROUCH,LEAP,GRAV} from './realm-emotes.js?v=202612262314';
import {gaitOf,gaitRate,gaitTo,gaitClip,turnTo,leanTo,TURN,RIDE} from './student-gait.js?v=202612262314';
import {MOUNTS,makeRide} from './realm-ride.js?v=202612262314';
const SKYWARD=new THREE.Vector3(0,1,0),NEAR=14,FAR=75,TALL=1.65,TAGFAR=5.5,SEAT=.56;   // TAGFAR: closer than this to the camera, a name keeps its size on the screen. SEAT: whoever sits on the ground is this much lower, and so is their name
const v=new THREE.Vector3(),q=new THREE.Quaternion(),qw=new THREE.Quaternion(),col=new THREE.Color();

/* ---------- the thinning runs beside the page (realm-thin.js), or in it where a page can't start one ---------- */
// how much each of a point's eight numbers counts while thinning: normal, color, leg, forearm
const WEIGH=[.25,.25,.25,1.6,1.6,1.6,.5,.5];
let worker,jobs=new Map(),jobN=0;
const breath=()=>new Promise(ok=>setTimeout(ok,0));
async function thin(index,at,ex,sizes){
  if(worker===undefined)try{worker=new Worker(new URL('./realm-thin.js'+new URL(import.meta.url).search,import.meta.url),{type:'module'});worker.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);if(j)j(e.data.out||null)};worker.onerror=()=>{worker=null;for(const j of jobs.values())j(null);jobs.clear()}}catch(e){worker=null}
  if(worker){const id=++jobN,out=await new Promise(ok=>{jobs.set(id,ok);worker.postMessage({id,index,at,ex,sizes,w:WEIGH})});if(out)return out}
  await Simplify.ready;let ix=index;const out=[];for(const[tris,err]of sizes){out.push(ix=Simplify.simplifyWithAttributes(ix,at,3,ex,8,WEIGH,null,tris*3,err,['Permissive'])[0]);await breath()}return out}

/* ---------- dressing without a stutter ----------
   A body takes 150 ms of work, half a second on a slow computer. It is cut into pieces of about 8 ms, one for each picture of the world.
   Under a loading picture nobody sees the world move, so there the pieces are bigger and follow each other at once. */
const covered=()=>{try{return!!parent.document.querySelector('.cmx')}catch(e){return false}};
export const pause=()=>covered()?breath():new Promise(ok=>{let on=false;const go=()=>{if(!on){on=true;setTimeout(ok,0)}};requestAnimationFrame(go);setTimeout(go,50)}),piece=()=>covered()?30:8;   // the timer: a hidden page has no pictures to wait for
/* ---------- light bodies from a dressed figure ----------
   Everything the student wears becomes one mesh with its colors on the points, and is then thinned out
   (three-simplify.js) to each of the given numbers of triangles. The painted face stays a sheet of its own.
   read() needs the figure as it is dressed; what it gives back does the rest, and by then the figure may wear something else. */
const UP=new THREE.Color();
// what lies flat on other cloth (stripes, checks, seams, chains) is lifted a little, or the thinner cloth below it would come through in places
const LIFT={'top-trim':.0025,'top-under':.002,'top-plaid':.0004,'top-seam':.0012,'bottom-plaid':.0006,'bottom-trim':.0014,'bottom-seam':.001,'extra-main':.0008,'extra-flap':.005,'extra-trim':.0012,'extra-gem':.0012};
// checks are made of thousands of thin lines: whoever wears them needs more triangles
const BUSY={flannel:21000,plaid:17000};
// a string of beads: from close by every bead stays whole (thinned out they turn into splinters), from far away this many triangles are left for all of them
const BEADS=['necklace','pearls'],FEW=600;
async function read(st,beads){
  const names=st.skin.skeleton.bones.map(b=>b.name),P=[],N=[],C=[],J=[],W=[],I=[],S=[],parts=[];
  st.skin.parent.traverse(o=>{if(o.isSkinnedMesh&&(o===st.skin||o.visible)&&!/glass$/.test(o.material.name))parts.push([o,null])});
  for(const k in st.face.noses)if(st.face.noses[k].visible)parts.push([st.face.noses[k],names.indexOf('Head')]);
  for(const[o,bone]of parts){const g=o.geometry,m=o.material,lie=bone==null&&LIFT[m.name]||0,p=g.attributes.position,nr=g.attributes.normal,uv=g.attributes.uv,vc=m.vertexColors&&g.attributes.color,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index,to=bone==null&&o.skeleton.bones.map(b=>names.indexOf(b.name));
    // the freckles on a nose are finer than its points: they would only leave rough patches, so a light body has them on the cheeks alone
    const im=bone==null&&m.map&&m.map.image,px=im&&im.getContext&&im.getContext('2d').getImageData(0,0,im.width,im.height).data,id=new Int32Array(p.count).fill(-1);
    const point=i=>{if(id[i]>=0)return id[i];const n=P.length/3;const r=lie*o.scale.x;P.push(p.getX(i)+nr.getX(i)*r,p.getY(i)+nr.getY(i)*r,p.getZ(i)+nr.getZ(i)*r);N.push(nr.getX(i),nr.getY(i),nr.getZ(i));col.copy(m.color);if(vc){col.r*=vc.getX(i);col.g*=vc.getY(i);col.b*=vc.getZ(i)}
      if(px){const u=Math.min(im.width-1,((uv.getX(i)%1+1)%1)*im.width|0),w=(uv.getY(i)%1+1)%1,h=Math.min(im.height-1,(m.map.flipY?1-w:w)*im.height|0),k=(h*im.width+u)*4;col.multiply(UP.setRGB(px[k]/255,px[k+1]/255,px[k+2]/255,THREE.SRGBColorSpace))}
      C.push(col.r,col.g,col.b);if(bone==null)for(let j=0;j<4;j++){J.push(to[si.getComponent(i,j)]);W.push(sw.getComponent(i,j))}else{J.push(bone,0,0,0);W.push(1,0,0,0)}return id[i]=n};
    const end=Math.min(ix.count,g.drawRange.start+g.drawRange.count);let late=performance.now()+piece();for(let t=g.drawRange.start;t<end;t++){(beads&&m.name==='extra-main'?S:I).push(point(ix.getX(t)));if(!(t&511)&&performance.now()>late){await pause();late=performance.now()+piece()}}
    await pause()}
  const at=new Float32Array(P),n8=P.length/3,ex=new Float32Array(n8*8),leg=names.map(n=>/(Left|Right)(Leg|Foot|Toe)/.test(n)?2:/UpLeg/.test(n)?1:0),fore=names.map(n=>/ForeArm|Hand/.test(n));
  // beside the normal and the color: how much a point belongs to the leg (the thigh counts 1, the shin 2) and to the forearm, so that hips, knees and elbows keep points of their own and nothing spans a bent joint
  for(let i=0;i<n8;i++){for(let j=0;j<3;j++){ex[i*8+j]=N[i*3+j];ex[i*8+3+j]=C[i*3+j]}for(let j=0;j<4;j++){const b=J[i*4+j],w=W[i*4+j];ex[i*8+6]+=w*leg[b];if(fore[b])ex[i*8+7]+=w}}
  return async sizes=>{await pause();const out=[],left=S.length?FEW:0,cloth=await thin(new Uint32Array(I),at,ex,sizes.map(([n,e])=>[n-left,e])),string=left?[S,...await thin(new Uint32Array(S),at,ex,[[FEW,.5]])]:null;for(const[k,bare]of cloth.entries()){const index=string?[...bare,...string[k]]:bare;
    const map=new Map(),pick=[],ids=[];for(const i of index){let n=map.get(i);if(n==null){n=pick.length;map.set(i,n);pick.push(i)}ids.push(n)}
    const take=(a,w,T)=>{const o=new T(pick.length*w);pick.forEach((i,n)=>{for(let j=0;j<w;j++)o[n*w+j]=a[i*w+j]});return new THREE.BufferAttribute(o,w)},g=new THREE.BufferGeometry();
    g.setAttribute('position',take(P,3,Float32Array));g.setAttribute('normal',take(N,3,Float32Array));g.setAttribute('color',take(C,3,Float32Array));g.setAttribute('skinIndex',take(J,4,Uint16Array));g.setAttribute('skinWeight',take(W,4,Float32Array));g.setIndex(ids);out.push(g);await pause()}
  return out}}
let tailor=null;const made=new Map();   // bodies are kept for as long as the page is open: whoever walks away and comes back is there at once
const clothMat=new THREE.MeshLambertMaterial({vertexColors:true});
// one at a time: there is only one figure to dress. The next one gets dressed while the last one is still being thinned out
let dressing=Promise.resolve();
export function lightBody(look){const b=dressing.then(()=>dressOne(look));dressing=b.catch(()=>{});return b.then(o=>o.b)}
async function dressOne(look){tailor??=await makeStudent();const st=tailor,key=JSON.stringify(look);if(made.has(key))return{b:made.get(key)};await st.set(look,pause);st.root.updateMatrixWorld(true);await pause();
  const src=st.face.sheet.material.map.image,c=document.createElement('canvas');c.width=476;c.height=410;c.getContext('2d').drawImage(src,0,0,476,410);
  const thinned=await read(st,!!look.extra&&BEADS.includes(look.extra.m)),own=made.size>=80,b=(async()=>{const[near,far]=await thinned([[Math.max(12000,BUSY[look.top&&look.top.m]||0,BUSY[look.bottom&&look.bottom.m]||0),.02],[2600,.08]]),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return{near,far,face:t,st,own}})();
  if(!own){made.set(key,b);b.catch(()=>made.delete(key))}return{b}}
/* ---------- the class ---------- */
const BLOB=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})();
const blobG=new THREE.PlaneGeometry(.95,.95).rotateX(-Math.PI/2);
export function nameTag(text,mine){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=256;c.height=64;x.font='700 30px system-ui,sans-serif';const w=Math.min(250,x.measureText(text).width+34);
  x.fillStyle=mine?'rgba(255,210,63,.94)':'rgba(16,24,38,.78)';x.beginPath();x.roundRect((256-w)/2,8,w,48,24);x.fill();x.fillStyle=mine?'#1c1604':'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,33,226);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(1.7,.425,1);s.center.set(.5,0);s.userData.part=w/256;s.renderOrder=20;return s}   // after the light and shade of a room, which would turn the letters gray
// over the name of a classmate who runs from a pack that only they can see. One picture for all of them
let chasedT=null;const chaseTag=()=>{if(!chasedT){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=256;c.height=64;x.fillStyle='rgba(196,32,28,.95)';x.beginPath();x.roundRect(10,8,236,48,24);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';
    x.font='900 40px system-ui,sans-serif';x.fillText('!',34,33);x.font='700 28px system-ui,sans-serif';x.fillText('being chased',138,33,180);chasedT=new THREE.CanvasTexture(c);chasedT.colorSpace=THREE.SRGBColorSpace}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:chasedT,transparent:true,depthWrite:false}));s.renderOrder=20;return s},OVER=.82;   // OVER: how far above the name, in plates
// close: how many at most get the full body, the nearest ones. late: how far in the past the others are shown when the connection is good, step: the usual time between two messages (seconds)
const LONGEST=2.6,SPARE=.15,TELE=16;   // never further in the past than this; what stays in hand when the slowest message comes; faster than this (metres a second) nobody moves, so it was a jump to another place
export function makeCrowd({scene,heightAt,camera,late=.33,step:usual=.2,close=99}){
  const all=new Map(),frustum=new THREE.Frustum(),M=new THREE.Matrix4(),ball=new THREE.Sphere();let queue=Promise.resolve();
  // someone comes ashore: {id, name, look}. They appear once their body is made
  function join(p){const o={...p,buf:[],x:0,z:0,y:0,yaw:0,spd:0,gait:'idle',em:null,emo:null,due:[],words:[],looks:[],g:null,jy:0,jv:0,skip:0,play:null,rate:1,need:0,vx:0,vz:0};all.set(p.id,o);
    const g=new THREE.Group();g.visible=false;scene.add(g);o.g=g;
    queue=queue.then(async()=>{if(all.get(p.id)!==o)return;const b=await lightBody(p.look),st=b.st;o.own=b.own;if(all.get(p.id)!==o)return;
      // a skeleton of their own, copied from the tailor's figure
      const body=st.skin.parent,rig=new THREE.Group(),names=st.skin.skeleton.bones;rig.position.copy(body.position);rig.quaternion.copy(body.quaternion);rig.scale.copy(body.scale);
      const top=names[0].parent&&!names[0].parent.isBone?names[0]:names.find(n=>!n.parent.isBone),copy=n=>{const c=new THREE.Bone();c.name=n.name;c.position.copy(n.position);c.quaternion.copy(n.quaternion);c.scale.copy(n.scale);for(const k of n.children)if(k.isBone)c.add(copy(k));return c};
      rig.add(copy(top));o.bones={};rig.traverse(n=>{if(n.isBone)o.bones[n.name]=n});const sk=new THREE.Skeleton(names.map(n=>o.bones[n.name]),st.skin.skeleton.boneInverses);
      const mesh=geo=>{const m=new THREE.SkinnedMesh(geo,clothMat);m.bind(sk,st.skin.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;rig.add(m);return m};
      o.near=mesh(b.near);o.near.castShadow=true;o.far=mesh(b.far);
      const s=st.face.sheet,f=o.face=new THREE.Mesh(s.geometry,new THREE.MeshLambertMaterial({map:b.face,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));f.matrixAutoUpdate=false;f.matrix.copy(s.matrix);f.frustumCulled=false;o.bones.Head.add(f);
      const turn=o.turn=new THREE.Group();turn.rotation.order='YXZ';turn.scale.setScalar(TALL);turn.add(rig);g.add(turn);
      o.blob=new THREE.Mesh(blobG,BLOB);o.blob.position.y=.04;g.add(o.blob);o.tag=nameTag(p.name);o.tag.position.y=1.98;g.add(o.tag);
      o.mx=new THREE.AnimationMixer(rig);o.clips={};for(const k of['idle','walk','run','sprint']){const c=gaitClip(k,st.clips);if(c)o.clips[k]=o.mx.clipAction(c.getClip())}o.cur=o.clips.idle;o.cur.play();o.mx.update(Math.random()*2);o.ready=true;
      await new Promise(r=>setTimeout(r,12))}).catch(e=>console.warn('Classmate',p.name,e));return o}
  // someone puts on something else: they keep the old clothes until the new ones are made, and go on with what they do. key: names the look
  function wear(o,look,key){if(o.key===key)return;o.key=key;
    queue=queue.then(async()=>{const on=()=>all.get(o.id)===o&&o.ready&&o.key===key;if(!on())return;const b=await lightBody(look);if(!on())return shed(b);
      if(o.own){const w=o.worn||{near:o.near.geometry,far:o.far.geometry};w.near.dispose();w.far.dispose();o.face.material.map.dispose()}shed(o.plain);
      o.look=look;o.own=b.own;o.plain=o.worn=null;o.near.geometry=b.near;o.far.geometry=b.far;o.face.material.map=b.face;if(o.light){o.light=false;bare(o,true)}}).catch(e=>{if(o.key===key)o.key='';console.warn('Classmate',o.name,e)})}
  /* someone who rides (o.ride: the mount's name, or nothing): the same as on their own screen, with makeRide. It comes running, they sit up, it leans with the ground, and it fades away
     when they get off. here: they come into sight, so what they do now began long ago. o.mount: the one they sit on */
  function mounted(o,dt,here){const k=Object.hasOwn(MOUNTS,o.ride||'')?o.ride:null;if(!o.saddle&&!k)return;
    const me=o.seat??={x:0,z:0,vx:0,vz:0,yaw:0,up:()=>(o.up||0)+o.jy},s=o.saddle??=makeRide({scene,me,heightAt,tall:TALL,body:()=>o.turn,air:()=>o.jy,mate:true,clear:(x,z)=>!api.free||api.free(x,z),may:()=>all.get(o.id)===o,never:()=>false,say:()=>{o.again=5},told(){}});
    me.x=o.g.position.x;me.z=o.g.position.z;me.yaw=o.yaw;me.vx=o.spd;me.bank=o.bank;if(k&&s.has!==k)s.own(k);
    if(!k){if(here)s.off(true);else s.off()}else if((!s.state||s.state==='off'||s.state==='away')&&!((o.again=(o.again||0)-dt)>0))s.call(here||o.late);   // a file that didn't come is asked for again after 5 seconds
    o.late=!!k&&!s.state&&(here||o.late);s.step(dt);o.mount=s.on?s.mount:null;if(s.mount)s.mount.g.visible=true}
  // with a load on their back, what they wear there comes off: a second body without it, made the first time it is needed
  function bare(o,v){if(o.light===v)return;o.light=v;const put=()=>{const b=o.light&&o.plain||o.worn;if(b){o.near.geometry=b.near;o.far.geometry=b.far}};
    if(v&&!o.plain&&!o.worn&&o.look&&o.look.extra&&BACKWEAR.includes(o.look.extra.m)){o.worn={near:o.near.geometry,far:o.far.geometry};
      const l=o.look;lightBody({...l,extra:null}).then(b=>{if(all.get(o.id)===o&&o.look===l){o.plain=b;put()}else shed(b)}).catch(e=>console.warn('Classmate',o.name,e))}else put()}
  const shed=b=>{if(b&&b.own){b.near.dispose();b.far.dispose();b.face.dispose()}};
  function leave(id){const o=all.get(id);if(!o)return;all.delete(id);scene.remove(o.g);if(o.work)o.work.drop();if(o.saddle)o.saddle.off(true);if(o.ready){if(o.own){const b=o.worn||{near:o.near.geometry,far:o.far.geometry};b.near.dispose();b.far.dispose();o.face.material.map.dispose()}shed(o.plain);o.face.material.dispose();o.tag.material.map.dispose();o.tag.material.dispose();if(o.hunt)o.hunt.material.dispose();o.near.skeleton.dispose()}}
  /* news of someone: where they were at time t (seconds, on the clock of this page), u, how high above the ground, and w, which way they face.
     Everyone is shown a little in the past, so there is nearly always a next message to walk toward. How little depends on their connection and ours:
     need is the longest wait for a message lately. When the next one is late all the same, they slow down and wait, and never jump. */
  function news(id,m){const o=all.get(id);if(!o)return;const last=o.due[o.due.length-1],held=last?!!last.e&&EMOTES[last.e]?.hold:o.emo?.held;
    if(m.e||held&&m.e===0){o.due.push({e:m.e,t:m.t});if(o.due.length>3)o.due.shift()}   // 0: the dance they were in is over (their page says so)
    if((m.l||'')!==(o.seesNow||'')){o.seesNow=m.l||'';o.looks.push({t:m.t,l:o.seesNow})}   // who they look at (realm-friends.js)
    if((m.k||'')!==(o.heard||'')){o.heard=m.k||'';o.words.push({t:m.t,k:o.heard})}   // what they work on now
    const b=o.buf,l=b[b.length-1];if(l&&m.t<=l.t)return;
    if(l){const gap=m.t-l.t,far=Math.hypot(m.x-l.x,m.z-l.z);
      if(gap>usual*2+.05){const p=b[b.length-2],stood=p?Math.hypot(l.x-p.x,l.z-p.z)<.05:o.spd<.3,from=Math.max(l.t,m.t-(stood&&far>12?usual:Math.max(usual,far/8)));   // whoever stood and is suddenly far off has traveled there: nothing to walk after
        if(from>l.t+.05)b.push({t:from,x:l.x,z:l.z,u:l.u,w:l.w});if(o.play!==null)o.play=Math.min(o.play,from)}   // they stood still in between, and only now set off
      else{const wait=performance.now()/1000-l.t;if(wait<9)o.need=Math.max(o.need,Math.min(LONGEST,wait));if(o.play!==null&&o.play>l.t){o.play=l.t;o.rate=0}}}   // the walk goes on where it had to stop
    b.push(m);if(b.length>24)b.shift()}
  // each one's own clock: it runs evenly, a little faster or slower to get back to where it should be, and slows down before it runs out of messages
  function clock(o,now,dt){const b=o.buf,end=b[b.length-1].t;o.need=Math.max(0,o.need-dt*.04);const want=now-Math.min(LONGEST,Math.max(late,o.need+SPARE));
    if(o.play===null||want-o.play>9)o.play=want;else if(o.play>=end)o.play=Math.max(o.play,want);
    else{const off=want-o.play-dt,go=Math.min(1+Math.max(-.2,Math.min(off>1.2?.35:.15,off*.6)),Math.max(.1,(end-o.play)/SPARE));o.rate+=(go-o.rate)*Math.min(1,dt*10);o.play=Math.min(end,o.play+dt*o.rate)}
    return o.play}
  // where they are at time t: along a curve through the places they told, so their speed and direction change little by little
  const bend=(p,q,m,n,k,h)=>{const a=k*k,c=a*k;return p*(2*c-3*a+1)+m*h*(c-2*a+k)+q*(3*a-2*c)+n*h*(c-a)},most=(v,s)=>{const m=Math.abs(s)*3+1.2;return Math.max(-m,Math.min(m,v))};
  function spot(o,t){const b=o.buf;while(b.length>1&&b[1].t<=t){const[p,q]=b,h=q.t-p.t;o.vx=(q.x-p.x)/h;o.vz=(q.z-p.z)/h;if(Math.hypot(o.vx,o.vz)>TELE)o.vx=o.vz=0;b.shift()}
    const p=b[0],q=b[1];if(!q||t<=p.t){if(!q)o.vx=o.vz=0;return[p.x,p.z,p.u||0]}
    const h=q.t-p.t,k=(t-p.t)/h,sx=(q.x-p.x)/h,sz=(q.z-p.z)/h;if(Math.hypot(sx,sz)>TELE&&Math.hypot(q.x-p.x,q.z-p.z)>5)return[p.x,p.z,p.u||0];
    return[bend(p.x,q.x,most(o.vx,sx),sx,k,h),bend(p.z,q.z,most(o.vz,sz),sz,k,h),(p.u||0)+((q.u||0)-(p.u||0))*k]}
  // the round shadow lies on the ground, also on a slope. On a floor it is flat
  const lay=o=>{if(o.up)v.set(0,1,0);else {const x=o.x+(o.ax||0),z=o.z+(o.az||0);v.set(heightAt(x-.4,z)-heightAt(x+.4,z),.8,heightAt(x,z-.4)-heightAt(x,z+.4)).normalize()};o.blob.position.y+=(1-v.y)*.5;o.blob.quaternion.setFromUnitVectors(SKYWARD,v)};
  const hide=(o,dt)=>{o.g.visible=false;if(o.work)o.work.hide(dt);if(o.saddle?.mount)o.saddle.mount.g.visible=false};
  // Names of classmates who stand close together would lie on each other: the nearest keeps its place, the others go up above it. Where they are is measured on the screen, in
  // half screens; at: the lower edge, high: how high the drawn plate is
  const taken=[],rows=[];
  function names(dt,mine){taken.length=rows.length=0;const P=camera.projectionMatrix.elements;
    const add=(t,o)=>{t.getWorldPosition(v).applyMatrix4(camera.matrixWorldInverse);const far=-v.z;if(far<.3)return;rows.push({o,t,far,x:v.x*P[0]/far,at:v.y*P[5]/far,half:t.scale.x*(t.userData.part||1)*P[0]/far/2,high:t.scale.y*P[5]/far,rows:o&&o.chased?1+OVER:1})};
    if(mine&&mine.visible)add(mine,null);for(const o of all.values())if(o.ready&&o.g.visible&&o.tag.visible)add(o.tag,o);
    rows.sort((a,b)=>!!a.o-!!b.o||a.far-b.far);
    for(const r of rows){let at=r.at;for(let i=0;i<taken.length;i++){const q=taken[i];if(Math.abs(q.x-r.x)<q.half+r.half&&at<q.at+q.high*.8&&at+r.high*r.rows*.8>q.at){at=q.at+q.high*.8;i=-1}}
      taken.push({x:r.x,half:r.half,at,high:r.high*r.rows});if(r.o){const to=(at-r.at)/r.high;r.o.lift=(r.o.lift||0)+(to-(r.o.lift||0))*Math.min(1,dt*10);r.t.center.y=-r.o.lift;if(r.o.hunt)r.o.hunt.center.y=-r.o.lift-OVER}}}
  let seenAt=null;const stats={near:0,far:0,hidden:0};
  function step(dt,now,me){dt=seenAt===null?dt:Math.max(0,Math.min(.25,now-seenAt));seenAt=now;   // the page's own step is cut short on a slow computer, but the others don't wait for it
    camera.updateMatrixWorld();frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));stats.near=stats.far=stats.hidden=0;
    let edge=NEAR;if(all.size>close){const D=[];for(const o of all.values())if(o.ready)D.push(Math.hypot(o.x-camera.position.x,o.z-camera.position.z));if(D.length>close)edge=Math.min(NEAR,D.sort((p,q)=>p-q)[close-1]+.01)}
    for(const o of all.values()){if(!o.buf.length)continue;const t=clock(o,now,dt),[x,z,up]=spot(o,t);o.up=up;
      // they look where they look on their own screen, also between two messages
      const[f0,f1]=o.buf,face=f0.w!=null&&f1&&f1.w!=null&&t>f0.t?f0.w+Math.atan2(Math.sin(f1.w-f0.w),Math.cos(f1.w-f0.w))*Math.min(1,(t-f0.t)/(f1.t-f0.t)):f0.w;if(!o.placed){o.placed=true;o.x=x;o.z=z;o.yaw=face||0}
      const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),sp=d>5?0:d/Math.max(dt,.001);o.x=x;o.z=z;if(dt)o.spd+=(sp-o.spd)*Math.min(1,dt*12);
      while(o.looks.length&&t>=o.looks[0].t-.001)o.eyes=o.looks.shift().l;
      const way=o.gaze!=null?o.gaze:face!=null?face:o.spd>.5&&d>.001?Math.atan2(dx,dz):null,was=o.pace||0;turnTo(o,way,dt,(o.saddle?.up>.3?RIDE:TURN)*1.15);leanTo(o,o.spd,dt);
      if(dt){o.mx0=dx/dt;o.mz0=dz/dt;o.pace=was+(o.spd-was)*Math.min(1,dt*6)}const brakes=o.spd<o.pace-.5&&o.spd<4||o.spd<.45;   // pace: how fast they were a moment ago
      const A=o.aside,sl=Math.min(1,dt*(A?9:5));const ux=((A?A[0]:0)-(o.ax||0))*sl,uz=((A?A[1]:0)-(o.az||0))*sl,cut=Math.min(1,dt*3.5/(Math.hypot(ux,uz)||1));o.ax=(o.ax||0)+ux*cut;o.az=(o.az||0)+uz*cut;const gx=o.x+o.ax,gz=o.z+o.az;   // aside: how far beside their real place they are drawn (realm-friends.js), on the ground that is there
      if(o.jy>0){o.jv-=GRAV*dt;o.jy=Math.max(0,o.jy+o.jv*dt);if(!o.jy)o.knees.land()}else if(o.dip>0&&(o.dip-=dt)<=0){o.jv=LEAP;o.jy=.001}if(!o.ready)continue;
      while(o.words.length&&t>=o.words[0].t-.001){const{k}=o.words.shift();if(k&&!o.work&&api.work)o.work=api.work(o);if(o.work)o.work.told(k)}
      if(o.off||api.above&&api.above(o)){hide(o,dt);stats.hidden++;continue}const dm=Math.hypot(o.x-camera.position.x,o.z-camera.position.z),y=heightAt(gx,gz)+(o.up||0)+o.jy;
      const due=o.due[0];if(due&&(t>=due.t+.6||t>=due.t&&(o.spd<.8||o.mount||due.e==='jump'||EMOTES[due.e]?.arms))){if(due.e==='jump'){(o.knees??=makeKnees()).down();o.dip=CROUCH;if(o.emo?.held)o.emo.stop()}else if(due.e)(o.emo??=makeEmoter(o.turn)).play(due.e,o.spd>.8||!!o.mount);else if(o.emo?.held)o.emo.stop();o.due.shift()}   // when they are seen to be where they made it. Two quickly after each other come one after the other
      ball.center.set(o.x,y+.9,o.z);ball.radius=1.5;const seen=dm<FAR+30&&frustum.intersectsSphere(ball);
      o.skip+=dt;if(!seen){hide(o,dt);stats.hidden++;if(o.emo&&o.emo.on&&!EMOTES[o.emo.on].hold)o.emo.drop();continue}
      o.g.visible=true;o.g.position.set(gx,y,gz);const near=dm<edge+(o.near.visible&&edge===NEAR?1.5:0);o.blob.position.y=.04-o.jy;o.near.visible=near;o.face.visible=dm<42;o.far.visible=!near;o.blob.visible=!near||api.round;if(o.blob.visible)lay(o);near?stats.near++:stats.far++;
      o.turn.rotation.set(o.jy>0||o.saddle?.up>.05?0:o.tip,o.yaw,o.bank);if(o.work){o.work.place(dt);o.work.carry()}if(o.pack||o.work||o.light)bare(o,!!(o.pack||o.work&&o.work.loaded));o.tag.visible=dm<32&&api.names;if(o.tag.visible){o.tag.material.opacity=Math.min(1,(32-dm)/6);const k=Math.min(1,Math.max(.06,camera.position.distanceTo(v.copy(o.g.position).setY(y+o.tag.position.y))/TAGFAR));o.tag.scale.set(1.7*k,.425*k,1)}   // the camera comes close at a workbench: the name doesn't grow with it
      // far away, the body moves in fewer steps
      const every=dm<20?0:dm<40?.032:.065;if(o.skip<every)continue;const run=o.skip;o.skip=0;if(o.work)o.work.before();if(o.emo)o.emo.before();if(o.saddle)o.saddle.before();if(o.feet)o.feet.off();if(o.air)o.air.off();
      const g=o.saddle?.up>.3?'idle':gaitOf(o.gait,o.spd,o.clips);if(g!==o.gait&&!(o.gaitT>now)){o.gaitT=now+.25;o.gait=g;o.cur=gaitTo(o.cur,o.clips[g],.22)}
      o.cur.timeScale=gaitRate(o.gait,o.spd);o.mx.update(Math.min(run,.2)*(o.jy?.25:1));if(o.jy>0)o.air??=makeAir(o.turn);if(o.air&&!(o.saddle?.up>.05))o.air.pose(Math.min(run,.2),o.jy,o.jv,o.yaw);(o.feet??=makeSteps(o.turn)).pose(Math.min(run,.2),{stop:brakes&&(o.spd>.05||Math.abs(o.tr)>.5||o.gait!=='idle'),rest:o.gait==='idle'&&o.spd<.05&&Math.abs(o.tr)<.1,vx:o.mx0,vz:o.mz0,ground:(x,z)=>heightAt(x,z)+(o.up||0),dip:o.knees?o.knees.dip(run):0,skip:!near||!!(o.work&&o.work.on)||o.jy>0||o.saddle?.up>.05||!!(o.emo&&o.emo.on),tall:TALL});mounted(o,Math.min(run,.2),run>1||!o.met);o.met=true;
      if(o.emo)o.emo.step(run,o.spd>.8||!!o.mount);o.tag.position.y=1.98+(o.saddle?o.saddle.up*.77:0)-(o.emo?o.emo.sunk*SEAT:0);if(o.chased&&!o.hunt)o.g.add(o.hunt=chaseTag());if(o.hunt&&(o.hunt.visible=!!o.chased&&o.tag.visible)){o.hunt.position.copy(o.tag.position);o.hunt.scale.copy(o.tag.scale);o.hunt.material.opacity=o.tag.material.opacity}
      if(o.work)o.work.step(Math.min(run,.25));o.em=o.emo&&o.emo.on}
    if(api.names)names(dt,me&&me.tag)}
  // work(o): what plays the work of classmate o (realm-matework.js), or null
  // names: they are left out while the student is at work, where the camera is close
  // free(x, z): nothing stands there, so a mount that leaves can run that way
  // round: a circle lies under those close by, too, where nothing throws a detailed shadow
  // above(o): they are on a floor over the student's head, which is taken off while the student is under it
  const api={above:null,all,join,leave,wear,news,step,stats,ready:()=>queue,round:false,names:true,free:null,work:null};return api}
