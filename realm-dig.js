/* ================================================================
   DIGGING (Albert, Dec 25, 2026: chests "buried underground", "not visible -
   only by clues", with "a shovel animation to dig it up"), used by
   realm-gather.js. The student pushes a shovel into the ground, lifts the
   earth out and throws it to the side. What lies there is the business of
   whoever starts it: realm-finds.js.
   The move itself is MOVES.dig in realm-moves.js, the same for a classmate
   (realm-matework.js).
   ================================================================ */
import * as THREE from './three.module.min.js';
import {sample} from './realm-moves.js?v=202612261003';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=x=>x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=THREE.MathUtils.lerp;
export const SCOOP=2.1,OFF=.78;   // one shovel of earth, in seconds, and how far in front of the student it is dug
const IN=.34,OUT=1.42;             // when the blade goes in, and when the earth flies off it
// what the ground is made of in each land
const EARTH={g:'#6b4a2d',e:'#4a322a',t:'#b3925c',l:'#7a6038',d:'#4c4056',s:'#8f98a6',a:'#5c4a3c'};
// how the arms go: where each elbow points (down, out, back) and stays, and the thumbs up the handle. With elbows chosen anew in every picture, the left one jumped twice in a scoop
const ARMS={out:{Left:[0,1,.4],Right:[1,1,.8]},thumb:[-1,-1],swing:{Left:-50,Right:5}};
// the time in a scoop to the place in the move: [seconds, p]. In quickly, a push, the lever, up and round, the throw, back
const WAY=[[0,0],[IN,1],[.55,1.5],[.95,2],[1.28,3],[1.46,3.5],[1.62,4],[SCOOP,5]];
export function digPose(s){s%=SCOOP;let i=0;while(i<WAY.length-2&&s>=WAY[i+1][0])i++;const[a,p]=WAY[i],[b,q]=WAY[i+1],k=(s-a)/(b-a);const v=sample('dig',lerp(p,q,i===0?k*k:i===3||i===4?k:ease(k)));return Object.assign(v,ARMS)}
/* The shovel, in heights of the student: its handle runs along +z from the left hand, the hollow side of the blade faces +y. earth: the colour of what lies on it */
export function shovel(){const g=new THREE.Group(),L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),oak=L('#a87440'),steel=L('#b9c3ca',{side:THREE.DoubleSide}),iron=L('#5d6870'),add=(geo,m)=>{const q=new THREE.Mesh(geo,m);q.castShadow=true;g.add(q);return q};
  add(new THREE.CylinderGeometry(.0112,.0125,.46,12).rotateX(Math.PI/2).translate(0,0,.18),oak);add(new THREE.SphereGeometry(.0165,12,8).translate(0,0,-.052),oak);
  add(new THREE.CylinderGeometry(.0205,.0145,.085,12).rotateX(Math.PI/2).translate(0,.001,.405),iron);
  // the blade: hollow across, a little bent along, round at the tip. Two sheets with a rim between them
  const N=10,M=9,half=v=>.07*(v<.55?1:Math.sqrt(Math.max(.0,1-((v-.55)/.45)**2)))+.004,P=(u,v,d)=>{const x=u*half(v);return[x,x*x*3.2+.022*(v-.35)**2-d*.0065,.43+v*.175]},pos=[],idx=[];
  for(const d of[0,1])for(let j=0;j<=M;j++)for(let i=0;i<=N;i++)pos.push(...P(i/N*2-1,j/M,d));
  const at=(d,i,j)=>d*(N+1)*(M+1)+j*(N+1)+i;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=[at(0,i,j),at(0,i+1,j),at(0,i,j+1),at(0,i+1,j+1)],r=[at(1,i,j),at(1,i+1,j),at(1,i,j+1),at(1,i+1,j+1)];idx.push(q[0],q[2],q[1],q[1],q[2],q[3],r[0],r[1],r[2],r[1],r[3],r[2])}
  const rim=(a,b)=>idx.push(at(0,...a),at(0,...b),at(1,...a),at(0,...b),at(1,...b),at(1,...a));for(let i=0;i<N;i++){rim([i,0],[i+1,0]);rim([i,M],[i+1,M])}for(let j=0;j<M;j++){rim([0,j],[0,j+1]);rim([N,j],[N,j+1])}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));b.setIndex(idx);b.computeVertexNormals();add(b,steel);
  for(const s of[-1,1])add(new THREE.BoxGeometry(.045,.007,.013).translate(s*.047,.006,.431),steel);   // where a foot can push
  const clod=add(clump(.058,7),L('#6b4a2d',{flatShading:true}));clod.scale.set(1,.62,1.15);clod.position.set(0,.022,.515);clod.visible=false;g.userData.clod=clod;return g}
// a rough lump of earth. seed: which one
function clump(r,seed){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.16*Math.sin(x/r*3.1+seed)*Math.cos(z/r*2.7+seed*2)+.1*Math.sin(y/r*5+seed*3);p.setXYZ(i,x*n,y*n,z*n)}g.computeVertexNormals();return g}
// broken ground: an uneven patch, higher at its edge, with a dark middle
function patch(color){const g=new THREE.Group(),N=26,ring=[[0,-.0],[.3,.012],[.42,.05],[.55,.055],[.72,.004]],pos=[],col=[],idx=[],c=new THREE.Color(color),d=c.clone().multiplyScalar(.42);
  ring.forEach(([r,y],k)=>{for(let i=0;i<N;i++){const a=i/N*Math.PI*2,n=1+(k?.09*Math.sin(a*3+k)+.07*Math.sin(a*7+k*2):0);pos.push(Math.sin(a)*r*n,y+(k>1&&k<4?.018*Math.sin(a*5+k*3):0),Math.cos(a)*r*n);const q=k<2?d:c;col.push(q.r,q.g,q.b)}});
  for(let k=0;k<ring.length-1;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N;idx.push(a,a+N,b,b,a+N,b+N)}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));b.setAttribute('color',new THREE.Float32BufferAttribute(col,3));b.setIndex(idx);const f=b.toNonIndexed();f.computeVertexNormals();
  const m=new THREE.Mesh(f,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.receiveShadow=true;g.add(m);return g}

/* A: {scene, me, heightAt, lean, sound(kind, n), maze(), held(), gone from realm3d.html, chips(at, color, n, pow, size)} */
export function makeDig(A){
  const{scene,me,heightAt}=A,holes=[];let job=null,tool=null,w=0,s=0,last=null;
  const earth=r=>EARTH[r]||EARTH.g;
  /* Digs at x, z. o: {reg, n: how many shovels, then(hole): when the last one is out, keep: the hole stays}. The student steps back so that it lies in front of them */
  function start(x,z,o){if(job)return;const dx=me.x-x,dz=me.z-z,d=Math.hypot(dx,dz),a=d>.05?Math.atan2(dx,dz):(me.yaw||0)+Math.PI;
    job={...o,x,z,sx:x+Math.sin(a)*OFF,sz:z+Math.cos(a)*OFF,yaw:a+Math.PI,st:'go',t:0,out:0,hits:0,hole:null}}
  function stop(){if(!job)return;if(job.hole&&!job.done)job.hole.left=6;job=null}
  function open(job){const g=patch(earth(job.reg)),y=heightAt(job.x,job.z),h={g,x:job.x,z:job.z,k:.3,to:.3,left:1/0,heap:null};A.lean(g,job.x,job.z,job.yaw);g.position.set(job.x,y+.012,job.z);
    // what is thrown out lies to the right of the student
    const r=job.yaw-Math.PI/2,hx=job.x+Math.sin(r)*.95-Math.sin(job.yaw)*.12,hz=job.z+Math.cos(r)*.95-Math.cos(job.yaw)*.12,q=new THREE.Mesh(clump(.4,3),new THREE.MeshLambertMaterial({color:earth(job.reg),flatShading:true}));q.position.set(hx,heightAt(hx,hz)-.02,hz);q.scale.setScalar(.01);q.castShadow=q.receiveShadow=true;
    h.heap=q;h.rise=0;scene.add(g,q);holes.push(h);return h}
  return{start,stop,holes,open,get on(){return!!job},get job(){return job},get tool(){return tool},earth,
    // where digging takes the student. il: how hard they push to walk themselves
    drive(dt,il){if(!job)return null;job.t+=dt;if(il>.25&&job.t>.35||A.maze()||A.held()||Math.hypot(me.x-job.sx,me.z-job.sz)>3){stop();return null}
      if(me.rides&&job.st==='go'){job.t-=dt;return{x:0,z:0}}   // off the mount first
      if(job.st==='go'){const dx=job.sx-me.x,dz=job.sz-me.z,d=Math.hypot(dx,dz);if(d<.12||job.t>1.2){job.st='work';s=0;return{x:0,z:0}}const v=Math.min(3,d/Math.max(dt,.001));return{x:dx/d*v,z:dz/d*v}}
      return{x:0,z:0}},
    // the pose for the student's body, as [sample, how much of it, tool, give], or null. M: their model
    body(M,dt){if(job&&job.st==='work'){if(!tool){tool=shovel();scene.add(tool)}
        const turn=wrap(job.yaw-(me.yaw||0));me.yaw=(me.yaw||0)+turn*Math.min(1,dt*12);M.yaw=me.yaw;M.piv.rotation.y=M.yaw+M.off;
        if(w>.75||s)s+=dt;const n=Math.floor(s/SCOOP),q=s-n*SCOOP,clod=tool.userData.clod;clod.material.color.set(earth(job.reg));
        const at=V(job.x,heightAt(job.x,job.z)+.08,job.z);
        if(job.hits===n&&q>=IN&&n<job.n){job.hits=n+1;if(!job.hole)job.hole=open(job);job.hole.to=.45+.55*(n+1)/job.n;A.sound('dig',n);A.chips(at,earth(job.reg),7,1.5,.05);if(n===job.n-1&&job.hit)A.sound('lay',4)}
        if(job.out===n&&q>=OUT&&n<job.n){job.out=n+1;job.hole.rise=job.out/job.n;const h=job.hole.heap.position;A.chips(tool.localToWorld(V(0,.02,.52)),earth(job.reg),9,1.4,.06);A.chips(h.clone().setY(h.y+.25),earth(job.reg),4,.8,.05)}
        clod.visible=n<job.n&&q>.62&&q<OUT+.03;last=digPose(s);
        if(s>=job.n*SCOOP-.02){const o=job;o.done=true;job=null;if(!o.keep)o.hole.left=5;s=0;last=digPose(0);if(o.then)o.then(o.hole)}
        w=lerp(w,1,Math.min(1,dt*12))}
      else{w=lerp(w,0,Math.min(1,dt*9));if(w<.01)w=0}
      if(tool){tool.visible=w>.4;if(!job)tool.userData.clod.visible=false}
      return w&&last?[last,w,tool,0]:null},
    // the holes: they get wider and the heap grows. One with nothing in it closes again
    step(dt){for(let i=holes.length;i--;){const h=holes[i];h.left-=dt;const f=Math.min(1,Math.max(0,h.left/1.2));h.k+=(h.to-h.k)*Math.min(1,dt*7);h.g.scale.set(h.k*f||.001,f||.001,h.k*f||.001);const c=h.heap.scale,to=(.25+.75*h.rise)*(h.rise?1:0)*f,k=Math.max(.01,c.x+(to-c.x)*Math.min(1,dt*6));c.set(k,k*.5,k);
      if(h.left<=0){scene.remove(h.g,h.heap);for(const m of[h.g.children[0],h.heap]){m.geometry.dispose();m.material.dispose()}holes.splice(i,1)}}}}}
