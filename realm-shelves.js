/* ================================================================
   MOVING SHELVES AND WHITE PATCHES: the camps of the Grand Archive.
   Tall bookcases travel on rails between two places, by themselves or
   when somebody turns a wheel. They are solid, nobody can look through
   them, and no watch lamp shines through them. White patches wander
   over the floor and wipe whoever steps on them back to the gate.
   The places are in realm-archive.js (RL_CAMPS); realm-camps.js builds
   the camp around them.
   ================================================================ */
const DEEP=.8,REST=5,TRIP=2.2;

/* a bookcase of len metres along x, built from cases of about 2 m side by side (models/realm/camp-bookcase.glb is 2.3 m long, with books on both
   sides; its feet and top stand out, so the cases overlap a little and no gap is left between them) */
function bookcases(A,len){const g=new A.THREE.Group(),n=Math.max(1,Math.round(len/2)),w=len/n;for(let i=0;i<n;i++){const q=A.piece('camp-bookcase');q.position.set((i-(n-1)/2)*w,i%2*.012,0);q.scale.x=w/2.12;if(i%2)q.rotation.y=Math.PI;g.add(q)}return g}

/* K: {A, at(c,x,z), local(c,x,z), depth, toGate(id), say} from realm-camps.js */
export function shelvesOf({A,at,local,depth,toGate,say}){const{THREE,mat,me}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;return q};
  const white=new THREE.MeshBasicMaterial({color:'#ffffff'}),scrap=new THREE.MeshBasicMaterial({color:'#fffdf4',side:THREE.DoubleSide});
  const size=s=>s.lie?[DEEP,s.len]:[s.len,DEEP],set=(c,s)=>{const[w,d]=size(s);s.solid=A.solidB(...at(c,s.x,s.z),w,d,c.rot)},drop=s=>{if(s.solid)A.dropSolid(s.solid);s.solid=null};
  function build(c,D){const g=c.g,iron=mat('#4a4c55',{flatShading:true}),stops=[],ties=[],tracks=[];
    c.sh=(D.slides||[]).map(([ax,az,bx,bz,len,lie,wheel],i)=>{const m=bookcases(A,len),dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz),along=lie?Math.abs(dz)>Math.abs(dx):Math.abs(dx)>Math.abs(dz),off=along?.26:len*.36,s={ax,az,bx,bz,len,lie,wheel,m,k:0,to:0,t:-i*1.7,x:ax,z:az,solid:null};
      if(lie)m.rotation.y=Math.PI/2;m.position.set(ax,0,az);g.add(m);
      // a track shows the whole way it travels: two rails on wooden planks, with a buffer at each end
      const more=along?len/2+.2:.65;for(const q of[-1,1]){const r=G(new THREE.BoxGeometry(.13,.07,L+more*2),iron,(ax+bx)/2+Math.cos(a)*off*q,.08,(az+bz)/2-Math.sin(a)*off*q);r.rotation.y=a;r.castShadow=false;g.add(r);
        for(const e of[-1,1])stops.push([i,(ax+bx)/2+Math.cos(a)*off*q+Math.sin(a)*e*(L/2+more),(az+bz)/2-Math.sin(a)*off*q+Math.cos(a)*e*(L/2+more),a+(e>0?Math.PI:0)])}
      const T=L+more*2-.5,n=Math.round(T/.6);for(let k=0;k<=n;k++){const e=(k/n-.5)*T;ties.push([i,(ax+bx)/2+Math.sin(a)*e,(az+bz)/2+Math.cos(a)*e,a])}
      tracks.push([(ax+bx)/2,(az+bz)/2,a,L/2+more]);set(c,s);return s});
    // where two tracks meet, the first one keeps its planks, and no buffer stands in the way of the other shelf
    const on=([i,x,z],w,all)=>tracks.some(([cx,cz,a,h],k)=>(all?k!==i:k<i)&&Math.abs((x-cx)*Math.cos(a)-(z-cz)*Math.sin(a))<w&&Math.abs((x-cx)*Math.sin(a)+(z-cz)*Math.cos(a))<h+.2);
    const many=(name,L)=>{if(L.length)A.prop(name,m=>{if(!m)return;const o=new THREE.InstancedMesh(A.partOf(m),A.propMat(name,m),L.length),d=new THREE.Object3D();L.forEach(([,x,z,r],i)=>{d.position.set(x,0,z);d.rotation.y=r;d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=o.receiveShadow=true;g.add(o)})};
    many('camp-railstop',stops.filter(q=>!on(q,.75,true)));many('camp-sleeper',ties.filter(q=>!on(q,.72)));
    c.wheels=(D.wheels||[]).map(([x,z])=>{const q=new THREE.Group(),w=A.piece('camp-turnwheeltop'),post=A.piece('camp-turnwheel');q.position.set(x,0,z);post.scale.set(.75,.69,.75);w.position.y=1.256;w.scale.set(.75,.8,.75);q.add(post);q.add(w);g.add(q);A.solidC(...at(c,x,z),.5);return{x,z,w}});
    c.voids=(D.voids||[]).map(([ax,az,bx,bz,r,v],i)=>{const q=new THREE.Group(),d=new THREE.Mesh(new THREE.CircleGeometry(r,26).rotateX(-Math.PI/2),white);d.position.y=.1;q.add(d);const bits=[];for(let k=0;k<12;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(.2+k%3*.09,.26),scrap);q.add(b);bits.push(b)}g.add(q);return{ax,az,bx,bz,r,v,q,bits,L:Math.hypot(bx-ax,bz-az),t:i*2.6,x:ax,z:az}})}
  // is somebody at (x,z) in the way of a shelf that wants to stand at (px,pz)?
  const inWay=(s,px,pz,x,z)=>{const[w,d]=size(s);return Math.abs(x-px)<w/2+.5&&Math.abs(z-pz)<d/2+.5};
  function step(c,dt,now,quiet){const done=c.D.done,raid=c.open&&!c.wait&&!done,[lx,lz]=local(c,me.x,me.z),dp=depth(c.k.poly,lx,lz);
    if(!quiet&&dp>-12)for(const s of c.sh){if(!s.wheel&&!done&&s.k===s.to){s.t+=dt;if(s.t>REST){s.t=0;s.to=1-s.to}}
      if(s.k===s.to)continue;const k=s.to>s.k?Math.min(s.to,s.k+dt/TRIP):Math.max(s.to,s.k-dt/TRIP),e=k*k*(3-2*k),x=s.ax+(s.bx-s.ax)*e,z=s.az+(s.bz-s.az)*e;
      if(inWay(s,x,z,lx,lz)&&Math.hypot(lx-x,lz-z)<Math.hypot(lx-s.x,lz-s.z))continue;   // it stops in front of the student and waits
      s.k=k;s.x=x;s.z=z;s.m.position.set(x,0,z);drop(s);set(c,s)}
    for(const w of c.wheels)w.w.rotation.y+=((w.a||0)-w.w.rotation.y)*Math.min(1,dt*3);
    if(raid&&dp>.3&&!c.told){c.told=1;say(c.voids.length?'White patches wander over the floor. Whoever steps on one is wiped off the page.':c.wheels.length?'Shelves on rails. The wheel moves them, and no light gets through them.':'The shelves move! Nobody can see you through them. Wait for your gap.',4600)}
    for(const o of c.voids){o.q.visible=!done;if(done)continue;if(!quiet&&dp>-12)o.t+=dt*o.v/o.L*2;const u=(1-Math.cos(o.t))/2;o.x=o.ax+(o.bx-o.ax)*u;o.z=o.az+(o.bz-o.az)*u;o.q.position.set(o.x,0,o.z);o.q.scale.setScalar(1+Math.sin(now*.004)*.04);
      o.bits.forEach((b,i)=>{const a=i*2.4+now*.0011,f=(now*.00035+i/12)%1;b.position.set(Math.sin(a)*o.r*(1-f*.3),.15+f*1.5,Math.cos(a)*o.r*(1-f*.3));b.rotation.set(a,i+now*.002,0);b.scale.setScalar(1-f*.8)});
      if(raid&&!quiet&&!A.covered()&&dp>-.3&&Math.hypot(lx-o.x,lz-o.z)<o.r-.1){toGate(c.id);say('White! For a moment you have never been here at all. You are back at the gate.',4200);return}}}
  // the wheel the student stands at
  const here=camps=>{for(const c of camps)if(c.built&&c.wheels.length&&c.open&&!c.D.done&&!c.wait)for(const w of c.wheels){const[x,z]=at(c,w.x,w.z);if(Math.hypot(x-me.x,z-me.z)<1.9)return{c,w}}return null};
  function turn({c}){for(const s of c.sh)if(s.wheel)s.to=1-s.to;for(const w of c.wheels)w.a=(w.a||0)+Math.PI*1.5;return null}
  /* the first shelf on the straight line from (x,z) in direction a, or far if there is none: how far away it stands */
  function dist(c,x,z,a,far){const dx=Math.sin(a),dz=Math.cos(a);for(const s of c.sh){const[w,d]=size(s);let t0=0,t1=far;for(const[p,q,h]of[[x-s.x,dx,w/2],[z-s.z,dz,d/2]]){if(Math.abs(q)<1e-6){if(Math.abs(p)>h){t1=-1;break}continue}const a0=(-h-p)/q,a1=(h-p)/q;t0=Math.max(t0,Math.min(a0,a1));t1=Math.min(t1,Math.max(a0,a1))}if(t1>t0)far=Math.min(far,t0)}return far}
  // can the camp's monsters at world spot (px,pz) not see (x,z), because a shelf stands between?
  const hides=(c,px,pz,x,z)=>{const[a,b]=local(c,px,pz),[u,v]=local(c,x,z),d=Math.hypot(u-a,v-b);return dist(c,a,b,Math.atan2(u-a,v-b),d)<d-.01};
  return{build,step,here,turn,dist,hides,lift:c=>c.sh.forEach(drop),stand:c=>c.sh.forEach(s=>{drop(s);set(c,s)})}}
