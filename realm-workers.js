/* ================================================================
   VILLAGERS OUT IN THE LAND (Albert, Dec 22, 2026: "Let villagers mine
   and chop wood and harvest. Have them walk back to base with the items
   on their back [...] back to the village where they drop it off to the
   trade post (nothing happens when they do this). Nodes should take 5x
   longer for them to break [...] Travelers too").
   Three of every village walk out, one for wood, one for ore, one for
   plants, work with the student's own moves (kit of realm-gather.js),
   and carry what they got to the trading stand. The goods drop at the stump,
   and they pick them up and hold them in front of them with both hands (Albert, 11:12 PM). Two travelers walk the
   roads near the student with a sack on their back.
   Every student sees their own: nothing is saved, and nobody gets goods.
   Only the land the student is in is awake. Someone too far away to be
   seen is a spot that moves along its path, without a body.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {nameTag} from './realm-crowd.js?v=202612231011';
const CELL=1.5,SLOWER=5,LAND=170,BODY=84,LIVE=62,STEP=1.35,LADEN=1.1;   // metres; SLOWER: how many times as long as a student they need; where they get a body, and where it moves; metres a second without and with a load
const NEARBY=[14,72],SHY=9;     // how far from the village they work; they leave alone what is this close to the student when they choose
const JOBS=['chop','mine','pick'],LOAD={chop:{file:'pc-woodpile',s:.3},mine:{file:'camp-crate',s:.55},pick:{file:'camp-sack',s:.8},road:{file:'camp-sack',s:.62}};
const HELLO={chop:['Good wood this year!','Mind your head!'],mine:['Hard as ever, this rock.','Watch the splinters!'],pick:['Smell that? Fresh!','Supper won’t pick itself.'],load:['Off to the trading stand!','Heavy, but worth it.'],road:['Well met, friend!','A long road today.','Safe travels!','I came all the way on foot.']};
const rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),ease=x=>x*x*(3-2*x);
/* A: scene, me, camera, folk, kit, prop, partOf, looks (town: list of looks), towns ([{id,x,z}]), ROADS, stands(), free(x,z,room), away(x,z): is it a camp or a boss's walk,
   roadDist, regAt(x,z): the land there, others(): everybody else about [{x,z}], ground, solidC, dropSolid */
const STOOP={lean:1.42,dip:.245,ahead:.13,head:-.12};   // how far down they go, in body heights and radians
export function makeWorkers(A){
  const{me,folk,kit}=A,all=[];let on=null,plan=null;const queue=[];
  const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),P=new THREE.Vector3();
  const seen=(x,z)=>{const d=Math.hypot(x-me.x,z-me.z);if(d>BODY)return false;P.set(x,A.ground(x,z)+1,z).project(A.camera);return P.z<1&&Math.abs(P.x)<1.1&&Math.abs(P.y)<1.3};

  /* ---------- the way ---------- */
  // over open ground, along the roads where that is not much longer. A little of it every frame, so nothing stutters
  function*search(from,to,near){const key=(i,j)=>i*4096+j,I=x=>Math.round(x/CELL)+2048,X=i=>(i-2048)*CELL,ok=new Map(),cost=new Map(),back=new Map(),shut=new Set(),heap=[];
    const push=(f,k)=>{let i=heap.length;heap.push([f,k]);while(i){const p=i-1>>1;if(heap[p][0]<=f)break;heap[i]=heap[p];i=p}heap[i]=[f,k]},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[i]=heap[c];i=c}heap[i]=l}return r};
    const s=key(I(from[0]),I(from[1])),gx=to[0],gz=to[1];cost.set(s,0);push(0,s);let n=0,end=null;
    while(heap.length&&n<9000){const[,k]=pop();if(shut.has(k))continue;shut.add(k);const i=k/4096|0,j=k%4096,x=X(i),z=X(j);if(Math.hypot(x-gx,z-gz)<=near){end=k;break}
      if(++n%9===0)yield;
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!(a||b))continue;const q=key(i+a,j+b);if(shut.has(q))continue;let w=ok.get(q);if(w===undefined){const u=X(i+a),v=X(j+b);w=!A.free(u,v,.55)||A.away(u,v)?0:A.roadDist(u,v)<1.5?1:1.35;ok.set(q,w)}if(!w)continue;
        const c=cost.get(k)+Math.hypot(a,b)*w;if(c<(cost.get(q)??1e9)&&A.free(x+a*CELL/2,z+b*CELL/2,.45)){cost.set(q,c);back.set(q,k);push(c+Math.hypot(X(i+a)-gx,X(j+b)-gz)/CELL,q)}}}
    if(end==null)return null;const raw=[];for(let k=end;k!==s&&k!=null;k=back.get(k))raw.unshift([X(k/4096|0),X(k%4096)]);if(near<1.2)raw.push(to);raw.unshift(from);yield;
    // pulled straight, but it stays on the road where it was on one
    const line=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(d/.5);for(let i=1;i<m;i++){const x=a[0]+(b[0]-a[0])*i/m,z=a[1]+(b[1]-a[1])*i/m;if(!A.free(x,z,.5)||A.away(x,z))return false}return true},out=[from];
    for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+7);while(j>i+1&&!line(raw[i],raw[j]))j--;out.push(raw[j]);i=j;yield}
    return out}
  function go(w,to,near,then){w.path=null;w.asked=true;queue.push({w,run:search([w.x,w.z],to,near),then})}
  function think(){const end=performance.now()+1.2;for(let n=0;n<14&&queue.length&&performance.now()<end;n++){const q=queue[0];if(!all.includes(q.w)){queue.shift();continue}const r=q.run.next();if(r.done){queue.shift();q.w.asked=false;q.then(r.value)}}}
  const walk=(w,path)=>{w.path=path;w.leg=1;w.stuck=0};
  // once, when a land wakes up, everybody is somewhere along their way already
  function along(w){const p=w.path;let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    for(let n=0;n<12;n++){let d=rnd(0,.9)*len;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d>l){d-=l;continue}const x=p[i-1][0]+(p[i][0]-p[i-1][0])*d/(l||1),z=p[i-1][1]+(p[i][1]-p[i-1][1])*d/(l||1);if(seen(x,z)&&!on.fresh||Math.hypot(x-me.x,z-me.z)<6)break;w.x=x;w.z=z;w.leg=i;w.rot=Math.atan2(p[i][0]-x,p[i][1]-z);return}}}

  /* ---------- what they carry ---------- */
  // in front, between both hands; on a traveler's back; or on the ground
  const mats={};
  function goods(kind){const g=new THREE.Group(),L=LOAD[kind];A.prop(L.file,m=>{if(!m)return;const q=new THREE.Mesh(A.partOf(m),mats[L.file]||(mats[L.file]=new THREE.MeshLambertMaterial({map:m.map,vertexColors:!m.map}))),b=q.geometry.boundingBox||(q.geometry.computeBoundingBox(),q.geometry.boundingBox);q.castShadow=true;q.scale.setScalar(L.s);
      q.position.set(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2).multiplyScalar(L.s);if(b.max.x-b.min.x<b.max.z-b.min.z){const t=q.position.x;q.rotation.y=Math.PI/2;q.position.x=q.position.z;q.position.z=-t}
      g.userData.deep=Math.min(b.max.x-b.min.x,b.max.z-b.min.z)*L.s;g.userData.tall=(b.max.y-b.min.y)*L.s;g.userData.wide=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)*L.s;g.add(q)});return g}
  // (materials of their own: the camera doesn't see through what somebody carries)
  const drop=w=>{if(w.pack){w.pack.removeFromParent();w.pack=null}};
  // the load moves with the chest, a hand's width behind it
  const mid=new THREE.Vector3(),q0=new THREE.Quaternion();
  function onBack(w){const b=w.R&&w.R.bones.Spine02;if(!w.pack||!b)return;if(w.pack.parent!==A.scene)A.scene.add(w.pack);w.pack.visible=w.g.visible&&w.o.turn.visible;b.getWorldPosition(mid);const d=.13+(w.pack.userData.deep||.3)/2,a=w.rot+w.o.yaw;
    w.pack.position.set(mid.x-Math.sin(a)*d,mid.y+.02,mid.z-Math.cos(a)*d);w.o.turn.getWorldQuaternion(q0);w.pack.quaternion.copy(q0)}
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
  function bare(w){if(w.g)A.scene.remove(w.g);if(w.tool)A.scene.remove(w.tool);if(w.pack)w.pack.removeFromParent();if(w.solid)A.dropSolid(w.solid);if(w.tag)hush(w);Object.assign(w,{g:null,o:null,R:null,tool:null,solid:null,move:null,last:null})}
  const hush=w=>{w.tag.removeFromParent();w.tag.material.map.dispose();w.tag.material.dispose();w.tag=null};
  function hello(w,kind){if(w.said>0||!w.g||all.some(q=>q.tag))return;w.said=rnd(40,70);w.tag=nameTag(any(HELLO[kind]));w.tag.position.y=2;w.tag.scale.multiplyScalar(1.2);w.g.add(w.tag);w.talk=3}

  /* ---------- a day's work ---------- */
  // something to work on in the land of their village, sooner where the student may come by, never what the student is after
  function choose(w){const T=w.town;let best=null,top=-1e9;for(const t of kit.things){if(t.job!==w.job||t.reg!==T.id[0]||kit.down.has(t.id)||kit.wanted(t)||all.some(q=>q.thing===t)||w.skip.has(t.id))continue;const d=Math.hypot(t.x-T.x,t.z-T.z);if(d<NEARBY[0]||d>NEARBY[1])continue;
      const m=Math.hypot(t.x-me.x,t.z-me.z);if(m<SHY||A.away(t.x,t.z))continue;const s=-d*.12-Math.max(0,m-22)*.18+rnd(0,9);if(s>top){top=s;best=t}}return best}
  function out(w){const t=choose(w);if(!t){w.wait=6;return}w.thing=t;go(w,[t.x,t.z],t.r+2,p=>{if(w.thing!==t)return;if(!p){w.skip.add(t.id);w.thing=null;w.wait=1;return}walk(w,p);w.st='out';if(w.new){w.new=false;along(w)}})}
  // the last steps to the right spot, once somebody can see it
  function begin(w){const t=w.thing;w.st='wait';w.path=null;const fair=()=>w.st==='wait'&&w.thing===t&&!kit.down.has(t.id);
    if(far(w,me)>LIVE){w.st='blind';w.left=(t.job==='pick'?3*2.3:t.max*kit.LOOP)*SLOWER;return}
    kit.ready(t,w,(W,sp,todo)=>{if(!fair())return;if(!W||!sp){w.skip.add(t.id);w.thing=null;w.st='home';w.wait=.5;return}w.W=W;w.sp=sp;w.todo=todo;walk(w,[[w.x,w.z],[sp.x,sp.z]]);w.st='near'})}
  function work(w,dt){const t=w.thing,W=w.W;if(kit.down.has(t.id)||kit.theirs===t)return quit(w);
    w.s+=dt;w.want=w.sp.yaw;if(w.todo&&w.todo.next().done)w.todo=null;
    if(!w.o||!w.o.ready||!w.R){if(w.s>SLOWER*9)done(w);return}
    if(t.job==='pick'){const q=w.s-.5,c=q<0?0:q%2.3,n=Math.max(0,Math.floor(q/2.3)),p=q<0?ease(w.s/.5):kit.pickAt(q),b=kit.plants.get(t.id),at={berry:[-.06,.33,.27],left:n%2>0};w.move={s:kit.reach(p,at)};
      if(b){b.ka=w.sp.yaw;b.tug=q<0||c<.45?0:c<.75?.012*Math.sin(c*70):c<1?.17*Math.min(1,(p-2.4)/.22):0;if(n!==w.n&&c>1){w.n=n;b.tug=0;b.kick=.7;kit.chips(w.R.fist(at.left?'Left':'Right'),kit.bit(t),4,1.4,.04);const have=b.has.map((h,i)=>h?i:-1).filter(i=>i>=0),keep=Math.ceil(13*(1-(n+1)/(3*SLOWER)));have.slice(0,Math.max(0,have.length-keep)).forEach(i=>kit.fruitSet(b,i,false))}}
      if(q>3*SLOWER*2.3)done(w)}
    else{const[p,give]=kit.swing(t.job,w.s,w.sp.stop);w.move={s:kit.pose(t,p),tool:true,give};const n=Math.floor((w.s-kit.WIND-kit.DROP)/kit.LOOP)+1;
      if(n>w.n){w.n=n;if(far(w,me)<40)kit.chips(w.sp.point?w.sp.point.clone():new THREE.Vector3(t.x,t.y+1,t.z),kit.bit(t),4,2);if(n>=t.max*SLOWER)done(w)}}}
  function quit(w){const b=w.thing&&kit.plants.get(w.thing.id);if(b)b.tug=0;w.move=null;w.thing=w.W=w.todo=null;w.st='home';w.wait=rnd(1,2);if(w.solid){A.dropSolid(w.solid);w.solid=null}}
  function done(w){const t=w.thing,near=far(w,me)<70;if(w.todo){for(const _ of w.todo);w.todo=null}kit.take(t,w.W,w,near);const b=kit.plants.get(t.id);if(b)b.tug=0;w.move=null;w.thing=w.W=null;if(w.solid){A.dropSolid(w.solid);w.solid=null}w.st='load';w.t=t.job==='chop'?-3.2:-1.4;w.up=1;w.low=null;w.air=0;w.half=false;
    // the goods drop on the ground at the stump, right in front of whoever cut it down; next to a bush, since that stays, and next to the rubble of a rock
    if(w.g&&w.o.ready){const a=w.rot+({pick:1.25,mine:.95}[t.job]||0),d=.56;w.low=[w.x+Math.sin(a)*d,w.z+Math.cos(a)*d];w.up=-2;w.air=.75;w.fall=0;w.pack=goods(w.job)}}
  // bending down for the load, and to put it down again (Albert, 11:48 PM: "npc should bend down all the way to pick it up"): the goods lie
  // still until both hands are on them, then they come up together with the body. k: 0 upright, 1 all the way down
  const stoop=k=>({legs:true,hips:0,chest:0,lean:STOOP.lean*k,dip:STOOP.dip*k,shift:0,ahead:STOOP.ahead*k,head:STOOP.head*k});
  function bend(w,dt,up){if(w.air>0){w.fall+=9*dt;w.air=Math.max(0,w.air-w.fall*dt);if(!w.air&&w.fall>1.6){w.air=.001;w.fall*=-.28}}else if(w.fall<0)w.fall=0;
    w.t+=dt;if(w.t<0)return false;w.air=0;const T=w.t,at=Math.max(0,Math.min(1,T<1.4?T/1:1-(T-1.4)/1.05));w.move={s:stoop(ease(at))};
    if(up){if(T>.3)w.up=T>1.4?1-at:0}else w.up=1-at;
    if(!up&&T>1.15&&w.pack)put(w);if(T>2.45){w.move=null;return true}return false}
  function home(w){const T=w.town,s=A.stands().find(s=>s.node===T.id);let to=[T.x,T.z],near=5;w.pile=null;
    if(s){const i=JOBS.indexOf(w.job),c=Math.cos(s.yaw),n=Math.sin(s.yaw);let best=null;for(const u of[[-1.85,1.85,2.5],[1.85,-1.85,-2.5],[2.5,-2.5,1.85]][i])for(const v of[.2,.75,-.4]){const x=s.x+c*u+n*v,z=s.z-n*u+c*v,e=.6,X=x+n*e,Z=z+c*e;if(!best&&A.free(x,z,.3)&&A.free(X,Z,.45)&&!T.piles.some(p=>p.slot!==w.job&&Math.hypot(p.g.position.x-x,p.g.position.z-z)<.75))best={x,z,X,Z,yaw:s.yaw,slot:w.job}}
      if(best){w.pile=best;to=[best.X,best.Z];near=1.1;w.low=[best.x,best.z]}}
    go(w,to,near,p=>{if(!p){w.fail=(w.fail||0)+1;w.st='home';w.wait=2;if(w.fail>3&&!seen(w.x,w.z)){w.fail=0;drop(w);w.x=T.x+3;w.z=T.z+3}return}w.fail=0;walk(w,p);w.st='back'})}

  /* ---------- travelers ---------- */
  // from one place on the roads to another that lies beyond the student, so somebody always comes by
  function roadSpot(a,b){for(let n=0;n<40;n++){const r=any(A.ROADS),t=rnd(.12,.88),x=r.ax+(r.bx-r.ax)*t,z=r.az+(r.bz-r.az)*t,d=Math.hypot(x-me.x,z-me.z);if(d<a||d>b||!A.free(x,z,.6)||A.away(x,z))continue;return[x,z]}return null}
  function travel(w){let to=null;for(let n=0;n<8&&!to;n++){const p=roadSpot(35,105);if(p&&Math.hypot(p[0]-w.x,p[1]-w.z)>45)to=p}if(!to){w.wait=3;return}go(w,to,1.6,p=>{if(!p){w.wait=2;if(!seen(w.x,w.z))w.lost=true;return}walk(w,p);w.st='road';w.lost=false})}
  function start(w){const p=roadSpot(on.fresh?25:55,100);if(!p||seen(...p)&&!on.fresh){w.wait=1;return}w.x=p[0];w.z=p[1];w.st='rest';w.wait=0;w.lost=false}

  /* ---------- each frame ---------- */
  function move(w,dt,pace){let s=0,want=w.want??w.rot;const p=w.path&&w.path[w.leg],d=far(w,me);
    if(p){let dx=p[0]-w.x,dz=p[1]-w.z,l=Math.hypot(dx,dz);const last=w.leg===w.path.length-1;if(l<(last?.1:.5)){if(last)w.path=null;else w.leg++}
      if(w.path){want=Math.atan2(dx,dz);
        if(w.g){// a student in the way: stop, and say something
          const halt=d<(w.halt?2.7:2)&&w.st!=='near';if(halt&&!w.halt)hello(w,w.job==='road'?'road':w.pack?'load':w.job);w.halt=halt;
          for(const q of w.halt?[]:A.others().concat(all)){if(q===w)continue;const e=Math.hypot(q.x-w.x,q.z-w.z);if(e>1.6||e<.01)continue;const a=turn(want,Math.atan2(q.x-w.x,q.z-w.z));if(Math.abs(a)>1.2)continue;const side=want-(a>0?1:-1)*(e<1?1.3:.8);if(A.free(w.x+Math.sin(side)*.6,w.z+Math.cos(side)*.6,.35)){want=side;break}}
          const off=Math.abs(turn(w.rot,want));s=w.halt?0:pace*(off>1.3?.15:Math.max(.35,Math.cos(off)))*(last?Math.min(1,.35+l):1)}
        else{w.halt=false;w.rot=want;const m=Math.min(l,pace*dt);w.x+=Math.sin(want)*m;w.z+=Math.cos(want)*m;w.speed=pace;return}}}
    else w.halt=false;
    if(!w.g){w.speed=0;w.rot=want;return}
    // nobody walks through anybody
    if(w.path&&!w.solid)for(const q of A.others().concat(all)){const ex=w.x-q.x,ez=w.z-q.z,e=Math.hypot(ex,ez);if(q===w||e>.95||e<.01)continue;const k=(.95-e)*Math.min(1,dt*5)/e;if(A.free(w.x+ex*k,w.z+ez*k,.34)){w.x+=ex*k;w.z+=ez*k}}
    w.speed+=(s-w.speed)*Math.min(1,dt*6);if(!s&&w.speed<.05)w.speed=0;w.rot+=turn(w.rot,want)*Math.min(1,dt*5);
    if(w.speed>0){const x=w.x+Math.sin(w.rot)*w.speed*dt,z=w.z+Math.cos(w.rot)*w.speed*dt,r=w.st==='near'?.2:.33;if(w.slip||A.free(x,z,r)){w.x=x;w.z=z}else if(A.free(x,w.z,r))w.x=x;else if(A.free(w.x,z,r))w.z=z;else w.speed=0;w.stuck=w.speed<.2&&!w.halt?w.stuck+dt:Math.max(0,w.stuck-dt)}
    else if(w.path&&!w.halt)w.stuck+=dt}
  const open_=w=>{for(let r=.3;r<5;r+=.3)for(let i=0;i<14;i++){const a=i*.449+r,x=w.x+Math.sin(a)*r,z=w.z+Math.cos(a)*r;if(A.free(x,z,.65)&&!A.away(x,z)&&!(w.bad&&Math.hypot(w.bad[0]-x,w.bad[1]-z)<1))return w.bad=[x,z]}return null};
  function step(w,dt){w.said-=dt;if(w.tag&&(w.talk-=dt)<0)hush(w);w.want=null;const d=far(w,me);
    if(d<BODY)body(w);else if(d>BODY+8&&w.g)bare(w);
    if(w.st==='home'){if(!w.asked&&(w.wait-=dt)<0){if(w.pack)home(w);else out(w)}}
    else if(w.st==='out'){if(kit.down.has(w.thing.id)||kit.theirs===w.thing)quit(w);else if(!w.path)begin(w)}
    else if(w.st==='near'){if(!w.path||w.stuck>1.2){w.path=null;w.st='work';w.s=0;w.n=0;w.want=w.sp.yaw;if(w.stuck<=1.2){w.x=w.sp.x;w.z=w.sp.z}if(w.g)w.solid=A.solidC(w.x,w.z,.28)}}
    else if(w.st==='work'){work(w,dt);if(d<4.5&&w.st==='work')hello(w,w.job)}
    else if(w.st==='blind'){if(d<LIVE)begin(w);else if((w.left-=dt)<0)done(w)}
    else if(w.st==='load'){if(w.low)w.want=Math.atan2(w.low[0]-w.x,w.low[1]-w.z);if(!w.g||!w.low||bend(w,dt,true)){if(!w.pack)w.pack=goods(w.job);w.up=1;w.low=null;w.move=null;w.st='home';w.wait=0}}
    else if(w.st==='back'){if(!w.path){if(w.pile){w.st='drop';w.t=-.4}else{drop(w);w.st='home';w.wait=rnd(4,9)}}}
    else if(w.st==='drop'){w.want=Math.atan2(w.pile.x-w.x,w.pile.z-w.z);if(!w.g||bend(w,dt,false)){if(w.pack)put(w);w.move=null;w.low=null;w.up=1;w.st='home';w.wait=rnd(3,8)}}
    else if(w.st==='slip'){if(!w.path||w.stuck>1){w.path=null;w.slip=false;w.st=w.job==='road'?'rest':'home';w.wait=0}}
    else if(w.st==='rest'){if(!w.asked&&(w.wait-=dt)<0){if(w.lost||d>125&&!w.g)start(w);travel(w)}}
    else if(w.st==='road'){if(!w.path){w.st='rest';w.wait=rnd(2,6)}else if(d>135){w.path=null;w.st='rest';w.lost=true;w.wait=0}}
    // caught at a wall or a fence: out into the open first, then on from there
    if(w.stuck>1.6){w.stuck=0;const p=open_(w),was=w.st;w.st=w.job==='road'?'rest':'home';w.wait=.1;if(was==='out')w.thing=null;w.path=null;if(p){if(seen(w.x,w.z)){w.path=[[w.x,w.z],p];w.leg=1;w.slip=true;w.st='slip'}else{w.x=p[0];w.z=p[1]}}}
    move(w,dt,w.pack&&w.job!=='road'?LADEN:STEP);
    if(w.g){w.g.position.set(w.x,A.ground(w.x,w.z),w.z);w.g.rotation.y=w.rot;w.o.speed=w.speed;w.o.fixed=w.st!=='rest'&&!w.halt;if(!w.o.ready||far(w,me)>LIVE){if(w.tool)w.tool.visible=false;if(w.pack&&(!w.o.ready||w.job!=='road'))w.pack.visible=w.o.ready&&far(w,me)<BODY}}}
  function wake(T){T.piles=T.piles||[];T.fresh=true;T.t=0;(A.looks[T.id]||[]).slice(5,10).forEach((l,i)=>all.push({look:l.look,town:T,job:i<3?JOBS[i]:'road',st:i<3?'home':'rest',x:T.x+3-i*2,z:T.z+4,rot:0,speed:0,wait:i*.2,said:0,stuck:0,new:true,lost:i>2,skip:new Set(),i}));for(const w of all)if(w.job==='road')w.pack=goods('road')}
  function sleep(){for(const w of all.splice(0)){bare(w);drop(w)}queue.length=0;for(const p of on.piles.splice(0))p.g.removeFromParent()}
  return{all,get on(){return on},
    step(dt,{away,hide,weak}){let T=null,b=LAND;if(!away){const reg=A.regAt(me.x,me.z);for(const t of A.towns){if(t.id[0]!==reg&&t!==on)continue;const d=Math.hypot(t.x-me.x,t.z-me.z)-(t.id[0]===reg?60:0);if(d<b){b=d;T=t}}}
      if(T!==on){if(on)sleep();on=T;if(T)wake(T)}if(!T)return;T.t+=dt;if(T.t>3)T.fresh=false;think();
      for(const w of all){if(weak&&(w.i===1||w.i===4)){if(w.g)bare(w);continue}step(w,dt);if(w.g)w.g.visible=!hide}}}}
