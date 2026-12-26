/* ================================================================
   VILLAGERS OUT IN THE LAND (Albert, Dec 22, 2026: "Let villagers mine
   and chop wood and harvest. Have them walk back to base with the items
   on their back [...] back to the village where they drop it off to the
   trade post (nothing happens when they do this). Nodes should take 5x
   longer for them to break [...] Travelers too").
   Three of every village walk out, one for wood, one for ore, one for
   plants, work with the student's own moves (kit of realm-gather.js),
   and carry what they got to the shop. The goods drop at the stump,
   and they pick them up and hold them in front of them with both hands (Albert, 11:12 PM). Two travelers walk the
   roads around the village with a sack on their back.
   Every student sees them at the same work in the same place: each trip has its fixed time (TRIP), and
   what they do in it comes from the shared time and dice (realm-same.js). Nobody stops for a student or
   looks at them: they go round whoever is in the way. Nothing is saved, and nobody gets goods.
   Only the villages around the student are awake, on either side of a border. Someone too far away to be
   seen is a spot that moves along its path, without a body.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {dice,around,beside,pass,turnTo} from './realm-same.js?v=202612260057';
const CELL=1.5,SLOWER=5,LAND=156,BODY=84,LIVE=62,STEP=1.35,LADEN=1.1;   // metres; SLOWER: how many times as long as a student they need; where they get a body, and where it moves; metres a second without and with a load
const NEARBY=[14,72],TRIP=190,TOUR=150,CLOSER=2.5,PAUSE=4;     // how far from the village they work; seconds for one trip there and back, for a traveler's way from one place to the next where it isn't in realm-ways.js, for the last steps up to the work, and for a traveler's shortest rest (twice that is the longest)
const JOBS=['chop','mine','pick'],LOAD={chop:{file:'pc-logs',s:.5},mine:{file:'camp-crate',s:.55},pick:{file:'camp-sack',s:.8},road:{file:'camp-sack',s:.62}};
const ease=x=>x*x*(3-2*x);
/* A: scene, me, camera, folk, kit, prop, partOf, looks (town: list of looks), towns ([{id,x,z}]), ROADS, goods(): where a village's goods are brought ([{node,x,z,yaw}]), room(x,z,r): is there space (only what stands there for every student counts), build(town): put up what is still missing around it, and say how much stands there, now(): the time everybody shares (seconds), students(): [x,z] of everybody who plays here, away(x,z): is it a camp or a boss's walk,
   roadDist, regAt(x,z): the land there, others(): everybody else about [{x,z}], ground, solidC, dropSolid */
const STOOP={lean:1.42,dip:.245,ahead:.13,head:-.12};   // how far down they go, in body heights and radians
export function makeWorkers(A){
  const{me,folk,kit}=A,all=[];const queue=[];
  const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

  /* ---------- the way ---------- */
  // over open ground, along the roads where that is not much longer. A little of it every frame, so nothing stutters
  function*search(from,to,near){const key=(i,j)=>i*4096+j,I=x=>Math.round(x/CELL)+2048,X=i=>(i-2048)*CELL,ok=new Map(),cost=new Map(),back=new Map(),shut=new Set(),heap=[];
    const push=(f,k)=>{let i=heap.length;heap.push([f,k]);while(i){const p=i-1>>1;if(heap[p][0]<=f)break;heap[i]=heap[p];i=p}heap[i]=[f,k]},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[i]=heap[c];i=c}heap[i]=l}return r};
    const s=key(I(from[0]),I(from[1])),gx=to[0],gz=to[1];cost.set(s,0);push(0,s);let n=0,end=null;
    while(heap.length&&n<9000){const[,k]=pop();if(shut.has(k))continue;shut.add(k);const i=k/4096|0,j=k%4096,x=X(i),z=X(j);if(Math.hypot(x-gx,z-gz)<=near){end=k;break}
      if(++n%9===0)yield;
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!(a||b))continue;const q=key(i+a,j+b);if(shut.has(q))continue;let w=ok.get(q);if(w===undefined){const u=X(i+a),v=X(j+b);w=!A.room(u,v,.55)||A.away(u,v)?0:A.roadDist(u,v)<1.5?1:1.35;ok.set(q,w)}if(!w)continue;
        const c=cost.get(k)+Math.hypot(a,b)*w;if(c<(cost.get(q)??1e9)&&A.room(x+a*CELL/2,z+b*CELL/2,.45)){cost.set(q,c);back.set(q,k);push(c+Math.hypot(X(i+a)-gx,X(j+b)-gz)/CELL,q)}}}
    if(end==null)return null;const raw=[];for(let k=end;k!==s&&k!=null;k=back.get(k))raw.unshift([X(k/4096|0),X(k%4096)]);if(near<1.2)raw.push(to);raw.unshift(from);yield;
    // pulled straight, but it stays on the road where it was on one
    const line=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(d/.5);for(let i=1;i<m;i++){const x=a[0]+(b[0]-a[0])*i/m,z=a[1]+(b[1]-a[1])*i/m;if(!A.room(x,z,.5)||A.away(x,z))return false}return true},out=[from];
    for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+7);while(j>i+1&&!line(raw[i],raw[j]))j--;out.push(raw[j]);i=j;yield}
    return out}
  function think(){const end=performance.now()+1.2;for(let n=0;n<14&&queue.length&&performance.now()<end;n++)if(!queue[0].w.town.on||queue[0].run.next().done)queue.shift()}
  const long=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
  // the place d metres along a way, and which way it goes there
  function along(p,d){for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d>l&&i<p.length-1){d-=l;continue}const k=l?Math.min(1,d/l):1;return{x:p[i-1][0]+(p[i][0]-p[i-1][0])*k,z:p[i-1][1]+(p[i][1]-p[i-1][1])*k,rot:Math.atan2(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])}}return{x:p[0][0],z:p[0][1],rot:0}}

  /* ---------- what they carry ---------- */
  // in front, between both hands; on a traveler's back; or on the ground
  const mats={};
  function goods(kind){const g=new THREE.Group(),L=LOAD[kind];A.prop(L.file,m=>{if(!m)return;const q=new THREE.Mesh(A.partOf(m),mats[L.file]||(mats[L.file]=new THREE.MeshLambertMaterial({map:m.map,vertexColors:!m.map}))),b=q.geometry.boundingBox||(q.geometry.computeBoundingBox(),q.geometry.boundingBox);q.castShadow=true;q.scale.setScalar(L.s);
      q.position.set(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2).multiplyScalar(L.s);if(b.max.x-b.min.x<b.max.z-b.min.z){const t=q.position.x;q.rotation.y=Math.PI/2;q.position.x=q.position.z;q.position.z=-t}
      g.userData.deep=Math.min(b.max.x-b.min.x,b.max.z-b.min.z)*L.s;g.userData.tall=(b.max.y-b.min.y)*L.s;g.userData.wide=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)*L.s;g.add(q)});return g}
  // (materials of their own: the camera doesn't see through what somebody carries)
  const drop=w=>{if(w.pack){unload(w.pack);w.pack=null}},unload=g=>{g.removeFromParent();if(g.userData.K)for(const s of g.children)if(s.isMesh)s.geometry.dispose()};   // the straps are cut for one body only
  // the load moves with the chest, a hand's width behind it
  const mid=new THREE.Vector3();
  /* The traveler's sack, held by two straps: over the shoulder, down the chest and under the arm back to the sack. They are laid round the body they have
     (whatever they wear) as it stands before it moves, and from then on sack and straps go with the chest like its clothes. K: from the chest's bone to there */
  const CHEST=/Hips|Spine|Shoulder/i,strapMat=new THREE.MeshLambertMaterial({color:'#6d4a2c'});
  // the outside of a heap of points [a,b], all the way round
  const hull=P=>{P=P.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const half=L=>{const h=[];for(const p of L){while(h.length>1){const[a,b]=[h[h.length-2],h[h.length-1]];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;h.pop()}h.push(p)}h.pop();return h};return half(P).concat(half(P.reverse()))};
  // how far out it goes from (0,b0) in the direction (sin t, cos t)
  const reach=(H,b0,t)=>{const s=Math.sin(t),c=Math.cos(t);let r=0;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length],ex=q[0]-p[0],ey=q[1]-p[1],D=s*ey-c*ex;if(Math.abs(D)<1e-9)continue;const py=p[1]-b0,u=(p[0]*ey-py*ex)/D,v=(p[0]*c-py*s)/D;if(u>r&&v>=-1e-6&&v<=1.000001)r=u}return r||.07};
  function strapped(w){const m=w.o.near,sk=m.skeleton,at=sk.bones.findIndex(b=>b.name==='Spine02'),G=m.geometry,P=G.attributes.position,J=G.attributes.skinIndex,W=G.attributes.skinWeight,c=new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[at].clone().invert()),v=new THREE.Vector3(),L=[];
    for(let i=0;i<P.count;i++){let b=0;for(let k=1;k<4;k++)if(W.getComponent(i,k)>W.getComponent(i,b))b=k;v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix).sub(c);const n=sk.bones[J.getComponent(i,b)].name;if(!CHEST.test(n)&&!(/Arm$/.test(n)&&Math.abs(v.x)<.105))continue;L.push([v.x,v.y,v.z])}
    const K=sk.boneInverses[at].clone().multiply(new THREE.Matrix4().makeTranslation(c.x,c.y,c.z)),S=new THREE.Matrix4().multiplyMatrices(w.R.bones.Spine02.matrixWorld,K).getMaxScaleOnAxis(),U=w.pack.userData,deep=U.deep/S,tall=U.tall/S;
    const back=Math.min(...L.filter(p=>Math.abs(p[0])<.08&&Math.abs(p[1])<.1).map(p=>p[2])),g=new THREE.Group(),sack=w.pack;g.add(sack);sack.visible=true;sack.scale.setScalar(1/S);sack.position.set(0,.01,back-deep*.31);
    for(const side of[-1,1]){const X=.07,low=-.05,Q=[],N=[],put=(x,y,z,nx,ny,nz)=>{Q.push(new THREE.Vector3(x*side,y,z));N.push(new THREE.Vector3(nx*side,ny,nz))},gap=.012;
      const over=hull(L.filter(p=>Math.abs(p[0]*side-X)<.03).map(p=>[p[2],p[1]])),round=hull(L.filter(p=>Math.abs(p[1]-low+.02)<.06).map(p=>[p[0]*side,p[2]]));
      const mid=(H,k)=>{let a=1e9,b=-1e9;for(const p of H){a=Math.min(a,p[k]);b=Math.max(b,p[k])}return(a+b)/2},mz=mid(over,0),O=over.map(p=>[p[0]-mz,p[1]]),rz=mid(round,1);
      put(X*.9,tall*.3,back-deep*.2,0,1,0);
      for(let t=-1.1;t<1.75;t+=.2){const r=reach(O,low,t)+gap;if(low+Math.cos(t)*r<low+.035)break;put(X,low+Math.cos(t)*r,mz+Math.sin(t)*r,0,Math.cos(t),Math.sin(t))}
      const t0=Math.atan2(X,.12);for(let t=t0+.42;t<2.6;t+=.22){const r=reach(round,rz,t)+gap+.004;put(Math.sin(t)*r,low-.03+.012*(t-t0),rz+Math.cos(t)*r,Math.sin(t),0,Math.cos(t))}
      put(X*.9,-tall*.3,back-deep*.25,0,0,-1);g.add(new THREE.Mesh(ribbon(Q,N),strapMat));g.children[g.children.length-1].castShadow=true}
    g.userData={K};g.matrixAutoUpdate=false;w.pack=g}
  // a flat band with a little thickness along the points Q, its face turned to N
  function ribbon(Q,N,wide=.017,thick=.0045){const n=Q.length*4,C=new THREE.CatmullRomCurve3(Q,false,'centripetal'),pos=[],ix=[],p=new THREE.Vector3(),t=new THREE.Vector3(),o=new THREE.Vector3(),s=new THREE.Vector3();
    for(let i=0;i<=n;i++){const u=i/n,k=Math.min(Q.length-2,Math.floor(u*(Q.length-1)));C.getPoint(u,p);C.getTangent(u,t);o.copy(N[k]).lerp(N[k+1],u*(Q.length-1)-k).addScaledVector(t,-o.dot(t)).normalize();s.crossVectors(t,o);
      for(const[a,b]of[[-1,-1],[-1,1],[1,1],[1,-1]])pos.push(p.x+s.x*a*wide+o.x*b*thick,p.y+s.y*a*wide+o.y*b*thick,p.z+s.z*a*wide+o.z*b*thick);
      if(i<n)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;ix.push(a,b,a+4,b,b+4,a+4)}}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();return g}
  function onBack(w){const b=w.R&&w.R.bones.Spine02;if(!w.pack||!b)return;if(!w.pack.userData.K){if(!w.pack.userData.deep||!w.o.near)return;   // the sack or the body isn't loaded yet
      w.pack.removeFromParent();b.updateWorldMatrix(true,false);strapped(w)}
    if(w.pack.parent!==A.scene)A.scene.add(w.pack);w.pack.visible=w.g.visible&&w.o.turn.visible;b.updateWorldMatrix(true,false);w.pack.matrix.multiplyMatrices(b.matrixWorld,w.pack.userData.K);w.pack.matrixWorldNeedsUpdate=true}
  // in front of the chest, or on its way between there and the ground (w.low: the place on the ground, w.up: 0 on the ground, 1 carried). The hands go where it is
  const spot=new THREE.Vector3(),flat=(g,x,z)=>A.ground(x,z)+(g.userData.tall||.4)/2-.02;
  function inFront(w,dt){const g=w.pack,b=w.R&&w.R.bones.Spine02;w.grip+=((g&&w.up>-1?1:0)-w.grip)*Math.min(1,dt*(w.st==='load'?4.5:w.st==='drop'&&!g?3:8));if(g&&b){if(g.parent!==A.scene)A.scene.add(g);g.visible=w.g.visible&&w.o.turn.visible;const a=w.rot+w.o.yaw,U=g.userData,d=.2+(U.deep||.3)/2,k=ease(Math.max(0,Math.min(1,w.up)));
      b.getWorldPosition(mid);g.position.set(mid.x+Math.sin(a)*d,mid.y-.1,mid.z+Math.cos(a)*d);if(k<1&&w.low){spot.set(w.low[0],flat(g,w.low[0],w.low[1])+(w.air||0),w.low[1]);g.position.lerpVectors(spot,g.position.clone(),k)}g.rotation.set(0,a,0);
      const h=Math.min(.34,(U.wide||.5)/2+.015),y=g.position.y+(U.tall||.4)*(.2-.32*k),c=Math.cos(a),s=Math.sin(a),n=(U.deep||.3)*.3,at=x=>w.o.turn.worldToLocal(new THREE.Vector3(g.position.x+c*x-s*n,y,g.position.z-s*x-c*n)).divideScalar(kit.TALL);w.hands={arms:true,left:at(h),right:at(-h)}}
    if(w.grip>.02&&w.hands)w.R.pose(w.hands,w.grip)}
  function put(w){const T=w.town,s=w.pile;if(!w.pack||!s)return;const g=w.pack;w.pack=null;g.rotation.set(0,w.rot+(w.o?w.o.yaw:0),0);g.visible=true;g.position.set(s.x,flat(g,s.x,s.z),s.z);A.scene.add(g);
    const old=T.piles.find(q=>q.slot===s.slot);if(old){old.g.removeFromParent();T.piles.splice(T.piles.indexOf(old),1)}T.piles.push({g,slot:s.slot,t:0})}

  /* ---------- bodies ---------- */
  function body(w){if(w.g)return;w.g=folk.person(w.look);w.o=folk.of(w.g);w.o.close=11;w.o.live=LIVE;w.g.scale.setScalar(1);w.g.position.set(w.x,A.ground(w.x,w.z),w.z);w.g.rotation.y=w.rot;A.scene.add(w.g);w.w=0;w.grip=0;
    // the working moves go over the clip, like the student's
    w.o.emo={before(){if(!w.R)w.R=kit.rig(w.o.turn,kit.TALL);w.R.before()},step(dt){const r=w.R;r.after();w.w+=((w.move?1:0)-w.w)*Math.min(1,dt*9);if(w.move)w.last=w.move;if(w.w>.02&&w.last)r.pose(w.last.s,w.w,w.last.tool&&tool(w),w.last.give||0);if(w.tool)w.tool.visible=!!(w.last&&w.last.tool&&w.w>.4&&w.g.visible);if(w.job==='road')onBack(w);else inFront(w,dt)}}}
  function tool(w){if(!w.tool){w.tool=kit.tools[w.job].clone();A.scene.add(w.tool)}return w.tool}
  function bare(w){if(w.g)A.scene.remove(w.g);if(w.tool)A.scene.remove(w.tool);if(w.pack)unload(w.pack);if(w.solid)A.dropSolid(w.solid);Object.assign(w,{pack:null,low:null,g:null,o:null,R:null,tool:null,solid:null,move:null,last:null})}

  /* ---------- a day's work ---------- */
  // where each of a village's three stands at the shop's front, and where the goods go
  function posts(T){const s=A.goods().find(s=>s.node===T.id),done=[];T.posts=JOBS.map((job,i)=>{let best=null;
    if(s){const c=Math.cos(s.yaw),n=Math.sin(s.yaw);for(const u of[[-1.85,1.85,2.5],[1.85,-1.85,-2.5],[2.5,-2.5,1.85]][i])for(const v of[.2,.75,-.4]){const x=s.x+c*u+n*v,z=s.z-n*u+c*v,X=x+n*.6,Z=z+c*.6;if(!best&&A.room(x,z,.3)&&A.room(X,Z,.45)&&!done.some(p=>Math.hypot(p.x-x,p.z-z)<.75))best={x,z,X,Z,slot:job}}}
    if(!best)for(let n=0;n<40&&!best;n++){const a=n*2.4+i,d=3+n*.12,X=T.x+Math.sin(a)*d,Z=T.z+Math.cos(a)*d;if(A.room(X,Z,.45)&&!done.some(p=>Math.hypot(p.X-X,p.Z-Z)<1.2))best={x:X,z:Z+.6,X,Z,slot:job}}
    best??={x:T.x,z:T.z+4,X:T.x,Z:T.z+3.4,slot:job};done.push(best);return best})}
  /* A traveler goes round the ways of realm-ways.js without end, each at a walk, with a few seconds' rest after it (Albert, Dec 25, 2026: "stuck traveler for quite
     some time": every way had the same 150 seconds, and what was left of them they stood on the road). from: when each way begins, in seconds of the round */
  function round(T,i){const L=T.kept&&T.kept.tours[i-3];if(!L||!L.length)return null;let len=0;const from=L.map((q,m)=>{const at=len,l=long(un(T,q));len+=l/STEP+(l>8?PAUSE*(1+dice(T.id,i,'rest',m)):0);return at});return len?{from,len}:null}
  // when the k-th trip begins, and which one it is at the time t
  const begins=(w,k)=>{const R=w.round;if(!R)return k*w.len-w.off;const n=R.from.length,m=((k%n)+n)%n;return(k-m)/n*R.len+R.from[m]-w.off};
  const which=(w,t)=>{const R=w.round;if(!R)return Math.floor((t+w.off)/w.len);const c=Math.floor((t+w.off)/R.len),s=t+w.off-c*R.len;let m=R.from.length-1;while(m&&R.from[m]>s)m--;return c*R.from.length+m};
  const effort=t=>t.job==='pick'?.5+3*SLOWER*2.3:kit.WIND+kit.DROP+(t.max*SLOWER-1)*kit.LOOP+.05,wait=t=>t.job==='chop'?3.2:1.4;   // seconds of work, and until a tree has come to rest
  /* the k-th trip: to which tree, rock or bush, and when each part of it begins. Each one takes a third of what grows there in turn,
     so nobody comes back to a stump. A trip that fills the time well is taken first; what is left of it they rest at the stand. */
  function*trip(w,k){const T=w.town,all=T.things[w.job],third=all.filter((_,i)=>i%3===((k%3)+3)%3),h=[w.post.X,w.post.Z];let best=null,n=0;
    const mixed=L=>L.map(t=>[dice(T.id,w.job,k,t.id),t]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
    for(const t of[...mixed(third),null,...mixed(all)]){if(!t){if(best)break;n=0;continue}const d=Math.hypot(t.x-h[0],t.z-h[1]),work=effort(t),load=wait(t)+2.45,rest=TRIP-work-load-CLOSER*2-2.85;if(d/STEP+d/LADEN>rest||best&&d<best.d+4)continue;if(n++>5)continue;
      const path=yield*search(h,[t.x,t.z],t.r+2);if(!path)continue;const l=long(path),free=rest-l/STEP-l/LADEN;if(free<2)continue;
      if(!best||free<best.free){let a=free;const at={home:0};for(const[st,s]of[['out',l/STEP],['near',CLOSER],['work',work],['load',load],['back',l/LADEN+CLOSER],['drop',2.85]]){at[st]=a;a+=s}best={t,path,l,d,free,at}}if(free<40)break}
    w.trips.set(k,best)}
  /* The same from realm-ways.js, where the ways are kept so that they are alike for every student, whatever each has chopped, opened or built: for each of the three
     jobs the places of each third [id, strokes, how wide, x, z, their spot x, z, yaw, then the way], for the two travelers a round of ways; centimetres from the village's middle */
  const cm=(T,p)=>p.flatMap(q=>[Math.round((q[0]-T.x)*100),Math.round((q[1]-T.z)*100)]),un=(T,l)=>{const p=[];for(let i=0;i<l.length;i+=2)p.push([T.x+l[i]/100,T.z+l[i+1]/100]);return p};
  const times=(t,l)=>{const work=effort(t),load=wait(t)+2.45,free=TRIP-work-load-CLOSER*2-2.85-l/STEP-l/LADEN,at={home:0};let a=free;for(const[st,s]of[['out',l/STEP],['near',CLOSER],['work',work],['load',load],['back',l/LADEN+CLOSER],['drop',2.85]]){at[st]=a;a+=s}return{free,at}};
  function known(w,k){const T=w.town,W=T.kept,mod=n=>((k%n)+n)%n;if(w.job==='road'){const L=W.tours[w.i-3],q=L[mod(L.length)];if(!q)return null;const path=un(T,q),l=long(path);return{path,l,at:{road:0,rest:l/STEP}}}
    const L=W.trips[w.i][mod(3)];if(!L.length)return null;const[id,max,r,x,z,sx,sz,yaw,...q]=L[dice(T.id,w.job,k)*L.length|0],own=kit.things.find(t=>t.id===id),[at,sp]=un(T,[x,z,sx,sz]),t=own||{id,job:w.job,x:at[0],z:at[1],r:r/100,max},path=un(T,q),l=long(path);
    // a few trees and rocks stand elsewhere for some students: there they stop at the same place all the same
    return{t,path,l,...times({job:w.job,max},l),sp:{x:sp[0],z:sp[1],yaw:yaw/100},...own?{}:{asked:true,told:true,again:true}}}
  // for tools/walk/ways.js, which writes that file
  function*write(T0){const T={...T0,sig:null,kept:null};ready(T,true);const out={posts:T.posts.map(p=>cm(T,[[p.X,p.Z],[p.x,p.z]])),trips:[],tours:[]};T.posts=out.posts.map((p,i)=>{const[[X,Z],[x,z]]=un(T,p);return{X,Z,x,z,slot:JOBS[i]}});
    for(let i=0;i<3;i++){const job=JOBS[i],h=[T.posts[i].X,T.posts[i].Z];out.trips.push([]);for(let m=0;m<3;m++){const L=[];
      for(const t of T.things[job].filter((_,q)=>q%3===m)){const path=yield*search(h,[t.x,t.z],t.r+2);if(!path)continue;const flat=cm(T,path),l=long(un(T,flat)),{free}=times(t,l);if(free<2)continue;let sp;kit.ready(t,{x:path[path.length-1][0],z:path[path.length-1][1]},(W,s)=>{sp=W&&s||null});while(sp===undefined)yield 'wait';if(sp)L.push([free,[t.id,t.max,Math.round(t.r*100),...cm(T,[[t.x,t.z],[sp.x,sp.z]]),Math.round(sp.yaw*100),...flat]])}
      out.trips[i].push(L.sort((a,b)=>a[0]-b[0]).slice(0,6).map(q=>q[1]))}}
    for(let i=3;i<5;i++){const N=12,w={town:T,i},P=[];for(let k=0;k<N;k+=2)P[k]=stop(w,k,0);for(let k=1;k<N;k+=2){const a=P[k-1],b=P[(k+1)%N];let top=-1;P[k]=null;for(let n=0;n<6&&a&&b;n++){const p=stop(w,k,n),m=p?Math.min(Math.hypot(p[0]-a[0],p[1]-a[1]),Math.hypot(p[0]-b[0],p[1]-b[1])):-1;if(m>top){top=m;P[k]=p}}}
      // a round without a gap: a place that can't be reached from the last one, or without a way home, is left out
      // If that leaves fewer than four ways, the place it starts from is the one cut off, so the next place is tried as the start
      const Q=P.filter(Boolean);let best=[];for(let s=0;s<Q.length&&best.length<4;s++){const L=[],S=Q.slice(s);let at=S[0],home=null;for(const b of S.slice(1)){const p=yield*search(at,b,.8),h=p&&(yield*search(b,S[0],.8));if(!h)continue;L.push(cm(T,p));at=b;home=h}if(home)L.push(cm(T,home));if(L.length>best.length)best=L}out.tours.push(best)}
    return out}
  // a traveler's places: on the roads, every other one as far as can be from the two around it
  const stop=(w,k,n)=>{const T=w.town;for(let m=0;m<30;m++){const d=q=>dice(T.id,w.i,k,n,m,q),r=T.roads[d(0)*T.roads.length|0];if(!r)return null;const t=.12+.76*d(1),x=r.ax+(r.bx-r.ax)*t,z=r.az+(r.bz-r.az)*t,l=Math.hypot(x-T.x,z-T.z);if(l>14&&l<115&&A.regAt(x,z)===T.id[0]&&A.room(x,z,.6)&&!A.away(x,z))return[x,z]}return null};
  function place(w,k){const key='p'+k;if(w.trips.has(key))return w.trips.get(key);let r=stop(w,k,0);if(k%2){const a=place(w,k-1),b=place(w,k+1);let top=-1;for(let n=0;n<6&&a&&b;n++){const p=stop(w,k,n),m=p?Math.min(Math.hypot(p[0]-a[0],p[1]-a[1]),Math.hypot(p[0]-b[0],p[1]-b[1])):-1;if(m>top){top=m;r=p}}}w.trips.set(key,r);return r}
  function*tour(w,k){const a=place(w,k-1),b=place(w,k),path=a&&b&&(yield*search(a,b,.8));if(!path){w.trips.set(k,null);return}const l=long(path),s=Math.min(TOUR-6,l/STEP);w.trips.set(k,{path,l,at:{road:0,rest:s}})}
  const ask=(w,k)=>{if(w.trips.has(k)||w.asked.has(k))return;if(w.town.kept){w.trips.set(k,known(w,k));return}w.asked.add(k);queue.push({w,run:function*(){yield*w.job==='road'?tour(w,k):trip(w,k);w.asked.delete(k)}()})};
  // which part of a trip it is s seconds after it began
  const part=(D,s)=>{let r=null;for(const st in D.at)if(D.at[st]<=s)r=st;return r};
  // someone who comes by later finds what they took gone as well
  function gone(w,k,now){const D=w.trips.get(k);if(!D||!D.t||D.told)return;const left=kit.THEIRS/1000-(now-begins(w,k)-D.at.load);if(now<begins(w,k)+D.at.load)return;D.told=true;if(left>0&&!kit.down.has(D.t.id)&&kit.theirs!==D.t)kit.take(D.t,null,w,false,left*1000)}
  // the spot to stand at, once somebody can see it
  function begin(w,D){if(D.asked||!w.g||far(w,me)>LIVE||kit.down.has(D.t.id))return;D.asked=true;const e=D.path[D.path.length-1];kit.ready(D.t,{x:e[0],z:e[1]},(W,sp,todo)=>{if(!W||!sp)return;D.W=W;D.sp={...sp,...D.sp};D.todo=todo})}
  function work(w,D,s){const t=D.t,W=D.W;if(!W||!w.o||!w.o.ready||!w.R||kit.down.has(t.id)||kit.theirs===t){w.move=null;return}   // somebody else got it: they wait beside it
    if(D.todo&&D.todo.next().done)D.todo=null;const first=w.n<0;
    if(t.job==='pick'){const q=s-.5,c=q<0?0:q%2.3,n=Math.max(0,Math.floor(q/2.3)),p=q<0?ease(s/.5):kit.pickAt(q),b=kit.plants.get(t.id),at={berry:[-.06,.33,.27],left:n%2>0};w.move={s:kit.reach(p,at)};
      if(b){b.ka=D.sp.yaw;b.tug=q<0||c<.45?0:c<.75?.012*Math.sin(c*70):c<1?.17*Math.min(1,(p-2.4)/.22):0;if(n!==w.n&&(c>1||first)){w.n=n;if(!first){b.tug=0;b.kick=.7;kit.chips(w.R.fist(at.left?'Left':'Right'),kit.bit(t),4,1.4,.04)}const have=b.has.map((h,i)=>h?i:-1).filter(i=>i>=0),keep=Math.ceil(13*(1-(n+(first?0:1))/(3*SLOWER)));have.slice(0,Math.max(0,have.length-keep)).forEach(i=>kit.fruitSet(b,i,false))}}}
    else{const[p,give]=kit.swing(t.job,s,D.sp.stop);w.move={s:kit.pose(t,p),tool:true,give};const n=Math.max(0,Math.floor((s-kit.WIND-kit.DROP)/kit.LOOP)+1);
      if(n>w.n){if(!first&&far(w,me)<40)kit.chips(D.sp.point?D.sp.point.clone():new THREE.Vector3(t.x,t.y+1,t.z),kit.bit(t),4,2);w.n=n}}}
  // the last stroke: it falls, breaks or is bare
  function done(w,D){const t=D.t,b=kit.plants.get(t.id);if(D.todo){for(const _ of D.todo);D.todo=null}if(b)b.tug=0;w.move=null;if(D.told||kit.down.has(t.id)||kit.theirs===t)return;D.told=true;kit.take(t,D.W||null,w,far(w,me)<70)}
  // the goods drop on the ground at the stump, right in front of whoever cut it down; next to a bush, since that stays, and next to the rubble of a rock
  function goodsDown(w,D,fresh){const a=w.rot+({pick:1.25,mine:.95}[D.t.job]||0),d=.56;w.low=[w.x+Math.sin(a)*d,w.z+Math.cos(a)*d];w.up=fresh?-2:0;w.air=fresh?.75:0;w.fall=0;w.pack=goods(w.job)}
  // bending down for the load, and to put it down again (Albert, 11:48 PM: "npc should bend down all the way to pick it up"): the goods lie
  // still until both hands are on them, then they come up together with the body. k: 0 upright, 1 all the way down
  const stoop=k=>({legs:true,hips:0,chest:0,lean:STOOP.lean*k,dip:STOOP.dip*k,shift:0,ahead:STOOP.ahead*k,head:STOOP.head*k});
  function bend(w,dt,t,up){if(w.air>0){w.fall+=9*dt;w.air=Math.max(0,w.air-w.fall*dt);if(!w.air&&w.fall>1.6){w.air=.001;w.fall*=-.28}}else if(w.fall<0)w.fall=0;
    if(t<0)return;w.air=0;const T=t,at=Math.max(0,Math.min(1,T<1.4?T/1:1-(T-1.4)/1.05));w.move={s:stoop(ease(at))};
    if(up){if(T>.3)w.up=T>1.4?1-at:0}else w.up=1-at;
    if(!up&&T>1.15&&w.pack)put(w)}

  /* ---------- each frame ---------- */
  // where w is s seconds into the trip D, by the timetable
  function where(w,D,s,st){const p=D.path,e=p[p.length-1],sp=D.sp||{x:e[0],z:e[1],yaw:D.t?Math.atan2(D.t.x-e[0],D.t.z-e[1]):0},from=D.at[st],post=w.post;
    if(st==='road')return{...along(p,(s-from)*D.l/(D.at.rest||1)),go:true};if(st==='rest')return{...along(p,D.l),go:false};
    if(st==='home'||st==='drop')return{x:post.X,z:post.Z,rot:Math.atan2(post.x-post.X,post.z-post.Z)};
    if(st==='out')return{...along(p,(s-from)*STEP),go:true};
    if(st==='near'||st==='back'&&s-from<CLOSER){const k=st==='near'?(s-from)/CLOSER:1-(s-from)/CLOSER,x=e[0]+(sp.x-e[0])*k,z=e[1]+(sp.z-e[1])*k,l=Math.hypot(sp.x-e[0],sp.z-e[1]);return{x,z,rot:l<.1?sp.yaw:Math.atan2(sp.x-e[0],sp.z-e[1])+(st==='near'?0:Math.PI),go:l>.1}}
    if(st==='back'){const q=along(p,Math.max(0,D.l-(s-from-CLOSER)*LADEN));return{...q,rot:q.rot+Math.PI,go:true}}
    return{x:sp.x,z:sp.z,rot:st==='load'&&w.low?Math.atan2(w.low[0]-w.x,w.low[1]-w.z):sp.yaw}}
  function step(w,dt,now){const S=A.students();let late=now-w.at,D=w.trips.get(which(w,w.at));
    if(late>30||late<-5||!w.placed){w.at=now;late=0;w.placed=false}
    w.at=Math.min(now,(w.st==='home'||w.st==='rest')&&D?Math.min(now,Math.max(w.at,(w.st==='home'?begins(w,which(w,w.at))+(D.at.out??0):begins(w,which(w,w.at)+1))+.01)):w.at+(w.shut?0:dt*(late>dt*1.5?1.35:1)));
    const k=which(w,w.at);if(k!==w.k){w.k=k;for(const q of w.trips.keys())if(typeof q==='number'?q<k-2:+q.slice(1)<k-4)w.trips.delete(q)}
    ask(w,k);ask(w,k+1);if(w.job!=='road'){ask(w,k-1);gone(w,k-1,now);if(w.st!=='work')gone(w,k,now)}
    D=w.trips.get(k);if(!D){// nowhere to go this time, or not worked out yet
      if(w.job==='road'||D===undefined&&!w.placed){if(w.g)bare(w);w.placed=false;return}D={at:{home:0},path:[[w.post.X,w.post.Z]]}}
    const s=w.at-begins(w,k),st=part(D,s),was=w.st,at=s-D.at[st],fresh=!w.placed;
    if(st!==was||fresh){if(was==='work'&&w.move)w.move=null;if(st==='load'&&!fresh)done(w,D);if(st==='work')w.n=at<1?0:-1;if(st!=='load'&&st!=='drop'){w.move=null;w.low=null}if(st==='home'||st==='out')drop(w);w.st=st}
    if(st==='out'&&!D.again){D.again=true;kit.again(D.t)}
    const p=where(w,D,s,st),ox0=w.sx,oz0=w.sz;let ox=0,oz=0;
    const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<BODY)w.see=true;else if(d>BODY+8)w.see=false;
    // nobody walks through anybody: they step aside a little
    if(w.g&&p.go&&st!=='near')for(const q of[...A.others(),...all.filter(q=>q!==w&&q.placed)]){const ex=p.x-q.x,ez=p.z-q.z,e=Math.hypot(ex,ez);if(e>.95)continue;const h=.95-e,a=e<.02?w.i*2+1:Math.atan2(ex,ez);ox+=Math.sin(a)*h;oz+=Math.cos(a)*h}
    if((ox||oz)&&!A.room(p.x+ox,p.z+oz,.33))ox=oz=0;
    // a student: round them, or beside them where they stay. Whoever stands there already doesn't give way
    if(p.go||w.speed>.05){const[a,b]=p.go&&st!=='near'?around(w,p.x,p.z,p.rot,S,A.room):beside(p.x,p.z,S);w.ax=a;w.az=b}ox+=w.ax;oz+=w.az;const e=Math.min(1,dt*3);w.sx=ox0+(ox-ox0)*e;w.sz=oz0+(oz-oz0)*e;
    // to where the timetable wants them, never through a student. A spot that turned out a little different is walked to, not jumped to
    const x0=w.x,z0=w.z,free=fresh||!w.g,[nx,nz,met]=free?[p.x+w.sx,p.z+w.sz,false]:pass(w,p.x+w.sx,p.z+w.sz,S,A.room,dt),dx=nx-x0,dz=nz-z0,l=Math.hypot(dx,dz);w.x=nx;w.z=nz;if(free)w.shut=false;
    const v=l/Math.max(dt,.001);w.speed+=((v>3?0:v)-w.speed)*Math.min(1,dt*10);if(w.speed<.04)w.speed=0;
    if(fresh){w.rot=p.rot;w.spin=0;w.placed=true;w.speed=0}else turnTo(w,(met||!p.go)&&v>.4?Math.atan2(dx,dz):p.rot,5,dt);
    if(w.see)body(w);else if(w.g)bare(w);if(!w.g)return;
    if(D.t&&st!=='home')begin(w,D);
    if(st==='work'){work(w,D,at)}
    else if(st==='load'&&w.o.ready){if(!w.pack)goodsDown(w,D,at<1);bend(w,dt,at-wait(D.t),true)}
    else if((st==='back'||st==='drop'&&at<1.4||st==='road'||st==='rest')&&!w.pack){w.pack=goods(w.job);w.up=1}
    if(st==='back'){w.up=1;w.low=null;w.move=null}
    if(st==='drop'){w.pile=w.post;w.low=[w.post.x,w.post.z];bend(w,dt,at-.4,false)}
    const rooted=!['out','back','road'].includes(st)&&st!=='near'&&!p.go&&w.speed<.05&&w.job!=='road';if(rooted&&!w.solid&&Math.hypot(w.x-me.x,w.z-me.z)>.75)w.solid=A.solidC(w.x,w.z,.28);else if(!rooted&&w.solid){A.dropSolid(w.solid);w.solid=null}
    w.g.position.set(w.x,A.ground(w.x,w.z),w.z);w.g.rotation.y=w.rot;w.o.speed=w.speed;w.o.fixed=true;if(!w.o.ready||far(w,me)>LIVE){if(w.tool)w.tool.visible=false;if(w.pack&&(!w.o.ready||w.job!=='road'))w.pack.visible=w.o.ready&&far(w,me)<BODY}}
  // what grows around a village, its roads, and where its people rest. All of it is worked out again when something was built there
  function ready(T,anew){const W=!anew&&A.ways&&A.ways(T);if(W){if(!T.kept){T.kept=W;T.sig='kept';T.posts=W.posts.map((p,i)=>{const[[X,Z],[x,z]]=un(T,p);return{X,Z,x,z,slot:JOBS[i]}})}return}
    const sig=A.build(T);if(T.sig===sig)return;T.sig=sig;posts(T);T.roads=A.ROADS.filter(r=>[.12,.5,.88].some(t=>Math.hypot(r.ax+(r.bx-r.ax)*t-T.x,r.az+(r.bz-r.az)*t-T.z)<115));
    T.things=Object.fromEntries(JOBS.map(j=>[j,kit.things.filter(t=>{const d=Math.hypot(t.x-T.x,t.z-T.z);return t.job===j&&t.reg===T.id[0]&&d>NEARBY[0]&&d<NEARBY[1]&&!A.away(t.x,t.z)}).sort((a,b)=>a.id<b.id?-1:1)]))}
  function wake(T){T.on=true;T.piles=T.piles||[];T.look=3;ready(T);
    (A.looks[T.id]||[]).slice(5,10).forEach((l,i)=>all.push({look:l.look,town:T,sig:T.sig,job:i<3?JOBS[i]:'road',st:'',i,k:null,len:i<3?TRIP:TOUR,round:i<3?null:round(T,i),off:i<3?i*63:(i-3)*75,way:0,turns:0,shut:false,post:T.posts[i],trips:new Map(),asked:new Set(),at:A.now(),x:T.x,z:T.z,rot:0,speed:0,sx:0,sz:0,ax:0,az:0,side:0,n:0,up:1,placed:false}))}
  function sleep(T){T.on=false;for(let i=all.length;i--;)if(all[i].town===T){bare(all[i]);drop(all[i]);all.splice(i,1)}for(const p of T.piles.splice(0))p.g.removeFromParent()}
  let last=0;
  return{all,towns:A.towns,write,posts(id){const T=A.towns.find(t=>t.id===id);if(!T)return[];ready(T);return T.posts.map(p=>[p.X,p.Z])},
    step(dt,{away,hide,weak}){const now=A.now();dt=Math.max(dt,Math.min(.25,now-last));last=now;
      for(const T of A.towns){const near=!away&&Math.hypot(T.x-me.x,T.z-me.z)<LAND+(T.on?14:0);if(near!==!!T.on)near?wake(T):sleep(T);if(T.on&&(T.look-=dt)<0){T.look=3;ready(T);if(all.some(w=>w.town===T&&w.sig!==T.sig)){sleep(T);wake(T)}}}
      think();
      for(const w of all){if(weak&&(w.i===1||w.i===4)){if(w.g)bare(w);w.placed=false;continue}step(w,dt,now);if(w.g)w.g.visible=!hide}}}}
