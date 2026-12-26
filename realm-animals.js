/* Wild animals in the Realm: a few of each land's own around the student. They stand about, look round, wander a little
   and run off when somebody comes close. They are only there to look at: nobody fights, feeds or catches them.
   Each kind is one model (models/realm/animal-<name>.glb, in metres, nose to +z) with a skeleton of its own (RIG), and one draw call:
   the bones of all of them are in one small picture that the shader reads.
   To add one: a line in KIND, its skeleton in RIG, its model, and its land in LAND. */

import {softCircle} from './realm-rounds.js?v=202612262230';

/* gait: hop (the whole body jumps) or legs (a foot stays where it is put down while the body goes over it, then it is lifted and swung ahead).
   v, run: metres a second, calm and running away. near: how close somebody may come. herd: they like to stay together. shore: looks for the beach.
   Pairs are [calm, running]. step: metres for one round of the legs. hold: the part of a round a foot stands still. lift: how high it is picked up.
   sway: how far the spine bends from side to side. roll: rocks from foot to foot. nod: how far the back bends up and down. toes: how far a lifted foot points down.
   A hop: long [metres, metres], time [s, s], high [m, m], kick: how far the hind feet trail behind.
   stretch: how much longer a leg may get when it unfolds (a toad's is folded up when it sits). splay: how far the hind feet go out to the sides. tail: how high the tail is carried in a run.
   round: half the width and half the length of the soft shadow under it, in metres. */
const KIND={
  toad:{gait:'hop',round:[.3,.32],v:.8,run:2.6,long:[.5,.85],time:[.5,.44],high:[.24,.36],kick:.34,stretch:1.4,splay:.05,tip:.4,near:3.4},
  hare:{gait:'hop',round:[.16,.3],v:.9,run:4.2,long:[.42,1.15],time:[.36,.34],high:[.12,.26],kick:.26,splay:.035,tip:.3,near:5},
  penguin:{gait:'legs',round:[.27,.26],v:.42,run:1.2,step:[.26,.38],hold:[.6,.52],lift:[.05,.065],stretch:1.5,roll:.15,toes:.15,near:3,herd:1},
  turtle:{gait:'legs',spin:1.2,round:[.42,.44],v:.24,run:.55,step:[.3,.36],hold:[.62,.58],lift:[.07,.08],stretch:1.7,sway:.09,nod:.02,toes:0,near:2.2,shore:1},
  lizard:{gait:'legs',round:[.15,.5],v:.34,run:1.5,step:[.23,.42],hold:[.62,.42],lift:[.055,.065],sway:.16,toes:.5,stretch:1.3,near:3.6},
  fennec:{gait:'legs',round:[.14,.36],v:.65,run:2.6,step:[.36,.62],hold:[.58,.32],lift:[.075,.12],sway:.03,nod:.04,toes:.8,tail:.3,stretch:1.14,hind:.55,near:4.8},
};
const LAND={g:'hare',e:'lizard',t:'turtle',l:'fennec',d:'toad',s:'penguin',a:'hare'};
const LEAN={legs:1,hop:.8};   // how far a body tips with the slope it stands on
const MANY=5,FEW=2,SIGHT=68;

/* THE SKELETONS. Every joint is a place in the resting model (metres, nose to +z, the left side is +x); the right side is the same turned over.
   body: name, the bone it hangs on, its joint, where it ends, how thick the body is there.
   apart: the legs are pieces of their own in the model, so the skin of the body never stretches along with them.
   legs: the bone it hangs on, hip, knee, ankle, (toe joint,) end of the foot, how thick each piece is, and when in the round it steps (the right side half a round later). */
const RIG={
  fennec:{body:[['trunk',-1,[0,.36,-.1],[0,.36,.08],.085],['chest',0,[0,.36,.08],[0,.35,.24],.085],['head',1,[0,.41,.29],[0,.46,.4],.075],['tail',0,[0,.4,-.18],[0,.32,-.29],.045],['tip',3,[0,.31,-.29],[0,.12,-.44],.05],['ear',2,[.06,.51,.35],[.13,.62,.36],.03,1]],
    legs:[{on:1,j:[[.07,.33,.245],[.072,.215,.222],[.07,.05,.265]],end:[.07,.02,.31],r:[.05,.034,.024,.026],at:0},
      {on:0,j:[[.07,.32,-.12],[.074,.215,-.085],[.076,.14,-.185],[.076,.035,-.155]],end:[.076,.02,-.11],r:[.055,.045,.022,.026],at:.5}]},
  lizard:{body:[['trunk',-1,[0,.13,.02],[0,.13,.18],.085],['chest',0,[0,.13,.2],[0,.14,.37],.085],['head',1,[0,.17,.42],[0,.18,.58],.055],['tail',0,[0,.14,-.04],[0,.12,-.22],.055],['mid',3,[0,.12,-.22],[0,.115,-.4],.04],['tip',4,[0,.115,-.4],[0,.12,-.62],.03]],
    legs:[{on:1,j:[[.07,.125,.37],[.128,.1,.365],[.12,.03,.395]],end:[.125,.012,.45],r:[.032,.03,.022,.022],at:0},
      {on:0,j:[[.065,.13,.01],[.125,.11,.045],[.112,.035,-.035]],end:[.135,.015,.02],r:[.036,.036,.026,.022],at:.5}]},
  hare:{body:[['trunk',-1,[0,.15,-.14],[0,.15,-.02],.1],['chest',0,[0,.15,0],[0,.15,.1],.09],['head',1,[0,.18,.16],[0,.18,.25],.07],['tail',0,[0,.08,-.23],[0,.075,-.29],.035],['ear',2,[.045,.24,.19],[.095,.36,.155],.03,1]],
    legs:[{on:1,j:[[.07,.13,.09],[.08,.065,.105],[.095,.032,.185]],end:[.1,.02,.24],r:[.04,.03,.022,.022],at:0},
      {on:0,j:[[.095,.14,-.12],[.108,.1,-.05],[.108,.03,-.175]],end:[.115,.015,0],r:[.065,.06,.022,.022],at:.5}]},
  toad:{apart:1,body:[['trunk',-1,[0,.25,-.12],[0,.25,.03],.265],['chest',0,[0,.3,.03],[0,.32,.1],.23],['head',1,[0,.42,.1],[0,.45,.24],.12]],
    legs:[{on:1,j:[[.19,.27,.1],[.225,.15,.14],[.17,.04,.15]],end:[.165,.02,.2],r:[.03,.045,.045,.035],at:0},
      {on:0,j:[[.21,.12,-.09],[.25,.11,.07],[.24,.035,-.09]],end:[.25,.02,.06],r:[.05,.07,.04,.035],at:.5}]},
  penguin:{body:[['trunk',-1,[0,.1,0],[0,.35,0],.27],['head',0,[0,.48,.02],[0,.6,.04],.22],['wing',0,[.255,.45,-.01],[.31,.3,-.01],.03,1]],
    legs:[{on:0,j:[[.13,.32,-.02],[.13,.2,.05],[.14,.075,.02]],end:[.15,.03,.14],r:[-.3,-.3,.045,.06],at:0}]},
  turtle:{body:[['trunk',-1,[0,.18,-.25],[0,.18,.12],.2],['head',0,[0,.16,.24],[0,.29,.4],.11],['tail',0,[0,.2,-.36],[0,.29,-.5],.04]],
    legs:[{on:0,j:[[.2,.1,.2],[.37,.06,.25],[.47,.05,.15]],end:[.5,.09,.02],r:[.05,.06,.05,.045],at:0},
      {on:0,j:[[.16,.13,-.26],[.21,.1,-.34],[.25,.07,-.41]],end:[.28,.05,-.47],r:[.045,.045,.045,.045],at:.5}]},
};

const ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(p,k)=>p[0]+(p[1]-p[0])*k;

export function makeAnimals({THREE,scene,me,prop,partOf,ground,free,regionAt,shore}){
  // a soft shadow right under each of them, as people have: the sun's own shadow starts a little beside the feet
  const under=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:softCircle(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),MANY);
  under.count=0;under.frustumCulled=false;under.renderOrder=1;scene.add(under);
  const still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),rnd=(a,b)=>a+Math.random()*(b-a),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),X=V3(1,0,0);
  const herds={},all=[];for(let i=0;i<MANY;i++)all.push({k:null,wait:0,x:0,z:0,rot:0,size:0});
  let fresh=true;

  // a skeleton with both sides written out. bones: every piece with its two ends; legs: which bones they use
  function skeleton(k){const R=RIG[k],bones=[],legs=[],at={},flip=(p,s)=>V3(p[0]*s,p[1],p[2]);
    R.body.forEach(([name,on,a,b,r,two],i)=>{at[i]=bones.length;for(const s of two?[1,-1]:[1])bones.push({name,side:s,on:on<0?-1:at[on],a:flip(a,s),b:flip(b,s),r,m:new THREE.Matrix4()})});
    for(const L of R.legs)for(const s of[1,-1]){const j=L.j.map(p=>flip(p,s)),end=flip(L.end,s),first=bones.length,P=[...j,end];
      j.forEach((a,i)=>bones.push({name:'leg',leg:legs.length,side:s,a,b:P[i+1],r:L.r[i],m:new THREE.Matrix4()}));
      const[h,n,t]=j,line=t.clone().sub(h).normalize(),bend=n.clone().sub(h);bend.addScaledVector(line,-bend.dot(line)).normalize();
      legs.push({on:at[L.on],j,end,first,side:s,front:L===R.legs[0],at:L.at+(s<0?.5:0),up:n.clone().sub(h),low:t.clone().sub(n),bend,l1:h.distanceTo(n),l2:n.distanceTo(t),sole:0})}
    return{bones,legs}}

  // for a model whose legs are pieces of their own: which leg (and bone) every corner belongs to, leg -1 for the body, which is the biggest piece
  function pieces(P,S){const N=P.count,up=[],at={},id=[],root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};
    for(let i=0;i<N;i++){const k=P.getX(i).toFixed(4)+','+P.getY(i).toFixed(4)+','+P.getZ(i).toFixed(4);if(at[k]==null){at[k]=up.length;up.push(up.length)}id.push(at[k])}
    for(let i=0;i<N;i+=3){up[root(id[i+1])]=root(id[i]);up[root(id[i+2])]=root(id[i])}
    const of={};for(let i=0;i<N;i++){const o=of[root(id[i])]??={n:0,x:0,y:0,z:0};o.n++;o.x+=P.getX(i);o.y+=P.getY(i);o.z+=P.getZ(i)}
    const all=Object.values(of),big=all.reduce((a,o)=>o.n>a.n?o:a);
    for(const o of all){let low=1e9;o.leg=-1;if(o!==big)S.legs.forEach((l,n)=>{const m=l.j.reduce((a,p)=>[a[0]+p.x/l.j.length,a[1]+p.z/l.j.length],[0,0]),d=Math.hypot(o.x/o.n-m[0],o.z/o.n-m[1]);if(d<low){low=d;o.leg=n}})}
    // a leg may come in several pieces, each round at its joint: then every piece follows one bone only, the one it lies along
    S.legs.forEach((l,n)=>{const own=all.filter(o=>o.leg===n);if(own.length>1)for(const o of own){let low=1e9;l.j.forEach((p,q)=>{const e=l.j[q+1]||l.end,d=Math.hypot(o.x/o.n-(p.x+e.x)/2,o.y/o.n-(p.y+e.y)/2,o.z/o.n-(p.z+e.z)/2);if(d<low){low=d;o.bone=l.first+q}})}});
    return id.map(i=>of[root(i)])}

  // which bones each corner of the model follows: the nearest ones, softly shared where two meet
  function skin(g,S,apart){const P=g.attributes.position,N=P.count,I=new Float32Array(N*4),W=new Float32Array(N*4),p=V3(),q=V3(),d=V3(),low=S.legs.map(()=>9),soft=.045,seen={},own=apart?pieces(P,S):null;
    for(let i=0;i<N;i++){p.set(P.getX(i),P.getY(i),P.getZ(i));const same=p.x.toFixed(4)+p.y.toFixed(4)+p.z.toFixed(4),old=seen[same];   // every corner is there several times
      if(old!=null){for(let c=0;c<4;c++){I[i*4+c]=I[old*4+c];W[i*4+c]=W[old*4+c]}continue}seen[same]=i;
      const L=S.bones.map((b,n)=>{if(own&&(own[i].leg!==(b.leg??-1)||own[i].bone!=null&&own[i].bone!==n))return[9,n];d.copy(b.b).sub(b.a);const t=Math.max(0,Math.min(1,q.copy(p).sub(b.a).dot(d)/d.lengthSq()));return[q.copy(b.a).addScaledVector(d,t).distanceTo(p)-b.r,n]}).sort((a,b)=>a[0]-b[0]).slice(0,4);
      let sum=0;const w=L.map(([v])=>{const u=Math.max(0,1-(v-L[0][0])/soft);sum+=u*u;return u*u});
      L.forEach(([,n],c)=>{I[i*4+c]=n;W[i*4+c]=w[c]/sum});
      S.legs.forEach((l,n)=>{if(L[0][1]===l.first+l.j.length-1)low[n]=Math.min(low[n],p.y)})}
    S.legs.forEach((l,n)=>l.sole=low[n]<9?low[n]:0);
    g.setAttribute('aBone',new THREE.BufferAttribute(I,4));g.setAttribute('aShare',new THREE.BufferAttribute(W,4))}

  // the mesh of a kind, loaded the first time the student is in its land
  function herd(k){if(herds[k])return herds[k];const S=skeleton(k),H=herds[k]={o:null,S};
    prop('animal-'+k,parts=>{if(!parts)return;const g=partOf(parts);skin(g,S,RIG[k].apart);
      const w=S.bones.length*3,data=new Float32Array(w*MANY*4),tex=H.tex=new THREE.DataTexture(data,w,MANY,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
      const pose=sh=>{sh.uniforms.uBones={value:tex};sh.vertexShader=`attribute vec4 aBone,aShare;uniform sampler2D uBones;
        mat4 boneOf(float b){int i=int(b+.5)*3;return transpose(mat4(texelFetch(uBones,ivec2(i,gl_InstanceID),0),texelFetch(uBones,ivec2(i+1,gl_InstanceID),0),texelFetch(uBones,ivec2(i+2,gl_InstanceID),0),vec4(0.,0.,0.,1.)));}
        `+sh.vertexShader.replace('void main() {','void main() {\n mat4 rig=boneOf(aBone.x)*aShare.x+boneOf(aBone.y)*aShare.y+boneOf(aBone.z)*aShare.z+boneOf(aBone.w)*aShare.w;')
          .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=mat3(rig)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=(rig*vec4(transformed,1.)).xyz;')};
      const m=new THREE.MeshLambertMaterial({map:parts.map}),dark=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=dark.onBeforeCompile=pose;m.customProgramCacheKey=dark.customProgramCacheKey=()=>'animal';
      const o=new THREE.InstancedMesh(g,m,MANY);o.customDepthMaterial=dark;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.count=0;scene.add(o);H.o=o});
    return H}

  // free ground of the student's land for one more, out of sight or far off; right after arriving it may stand closer
  function place(k){const K=KIND[k];let best=null,low=1e9;const pal=K.herd&&all.find(a=>a.k===k);
    for(let i=0;i<14;i++){const a=rnd(0,6.283),d=fresh?rnd(13,40):rnd(40,60);let x=me.x+Math.sin(a)*d,z=me.z+Math.cos(a)*d;
      if(pal&&i<9){x=pal.x+rnd(-4,4);z=pal.z+rnd(-4,4);if(Math.hypot(x-me.x,z-me.z)<(fresh?9:36))continue}
      if(LAND[regionAt(x,z)]!==k||!free(x,z,.9)||all.some(o=>o.k&&Math.hypot(o.x-x,o.z-z)<1.3))continue;
      const c=K.shore?shore(x,z):0;if(c<low){low=c;best=[x,z];if(!K.shore)break}}
    return best}

  function think(a,K,dt){const d=Math.hypot(a.x-me.x,a.z-me.z),fast=Math.hypot(me.vx||0,me.vz||0);
    if(d<K.near+(fast>5?1.6:0)&&!(a.flee>.4)){a.flee=rnd(1.6,2.6);a.want=Math.atan2(a.x-me.x,a.z-me.z)+rnd(-.5,.5);a.go=9}
    a.flee=Math.max(0,a.flee-dt);
    if(a.go>0){a.go-=dt;if(!a.flee&&a.go>6)a.go=rnd(.3,.9)}
    else if((a.next-=dt)<0){const r=Math.random();a.next=rnd(1.5,5);
      if(r<.6){a.go=rnd(1.2,3.6);a.want=Math.hypot(a.x-a.hx,a.z-a.hz)>5?Math.atan2(a.hx-a.x,a.hz-a.z):a.rot+rnd(-1.3,1.3)}else if(r<.75)a.want=a.rot+rnd(-1.2,1.2)}
    a.pace+=((a.flee?1:0)-a.pace)*Math.min(1,dt*6);
    const left=turn(a.rot,a.want),swing=left*Math.min(1,dt*(a.flee?8:3));let s=0;
    if(K.gait==='hop'){   // a jump, a short rest, the next jump; it turns only in the air
      a.land=Math.max(0,a.land-dt*6);
      if(a.jump>0){a.jump-=dt;a.rot+=left*Math.min(1,dt*9);if(a.far)s=a.far/a.long;if(a.jump<=0){a.jump=0;a.land=1}}
      else if(a.go>0||Math.abs(left)>.3){if((a.rest-=dt)<0){const f=a.flee?1:0;a.long=K.time[f];a.far=a.go>0?K.long[f]:0;a.up=K.high[f]*(a.far?1:.6);a.jump=a.long;a.rest=f?.09:rnd(.3,.9)}}
      else a.rest=Math.max(a.rest,.15)}
    else{const most=(K.spin||3.4)*dt,by=Math.max(-most,Math.min(most,swing));a.rot+=by;if(a.go>0)s=K.v+(K.run-K.v)*a.pace;a.round+=Math.abs(by)*.3/(mix(K.step,a.pace)*a.big*a.size);   // no faster than its feet can follow
      a.lift+=((s>0||Math.abs(left)>.15?1:0)-a.lift)*Math.min(1,dt*9)}
    a.speed+=(s-a.speed)*(K.gait==='hop'?1:Math.min(1,dt*9));s=a.speed;
    if(s>.004){const x=a.x+Math.sin(a.rot)*s*dt,z=a.z+Math.cos(a.rot)*s*dt;
      if(free(x,z,.45)){a.x=x;a.z=z;a.bump=0;if(K.step)a.round+=s*dt/(mix(K.step,a.pace)*a.big*a.size)}
      else{a.speed=0;a.want=a.rot+(a.side=a.side||(Math.random()<.5?-1:1))*rnd(1,1.8);a.bump++;if(a.bump>60&&!a.flee){a.go=0;a.bump=0;a.side=0}}}
    if(K.step)a.move+=(Math.min(1,s/K.v)-a.move)*Math.min(1,dt*14)}

  /* the pose: first the body's bones, each turned at its joint, then every leg is bent so that its foot is where the gait wants it */
  const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion(),h=V3(),t=V3(),n=V3(),dir=V3(),side=V3(),foot=V3(),tmp=V3(),one=V3(1,1,1);
  // turns a bone at its joint, moves the joint from one place to another and, for a leg that unfolds, makes it longer and slimmer
  /* Where a leg's foot is, as far from its place at rest: a foot on the ground stays on the spot where it came down, however the body moves, turns or tips over it (at: that spot in
     the world), and from where it left the ground it swings to the next one. Whoever stops with a foot far out takes one small step with it, one foot after the other */
  const inv=new THREE.Matrix4(),here=V3(),SETTLE=.24;
  function plant(a,l,i,z,u,far,most){const F=a.feet[i]??={at:null,x:0,z,rx:0,rz:0,t:0};
    if(u<0){if(!F.at)F.at=V3(l.end.x+F.x,l.sole,l.end.z+F.z).applyMatrix4(M);
      if(F.t>0){F.t-=a.dt;const e=ease(0,1,1-Math.max(0,F.t)/SETTLE);F.x=F.rx*(1-e);F.z=z+F.rz*(1-e);F.at=F.t>0?F.at:null;return}
      here.copy(F.at).applyMatrix4(inv);F.x=here.x-l.end.x;F.z=here.z-l.end.z;const off=Math.hypot(F.x,F.z-z);
      if(off>most){F.x*=most/off;F.z=z+(F.z-z)*most/off;F.at=null}
      else if(off>.012&&!a.speed&&a.move<.03&&a.lift<.1&&!a.feet.some(q=>q.t>0)){F.t=SETTLE;F.rx=F.x;F.rz=F.z-z}}
    else{if(F.at||F.t>0){F.at=null;F.t=0;F.rx=F.x;F.rz=F.z+far/2}const e=ease(0,1,u);F.x=F.rx*(1-e);F.z=z+F.rz*(1-e)}}
  const about=(b,from,to,q,d,long=1)=>{b.m.compose(to,q,one);if(long>1.001){const w=1/Math.sqrt(long),k=long-w;b.m.multiply(M2.set(w+k*d.x*d.x,k*d.x*d.y,k*d.x*d.z,0,k*d.x*d.y,w+k*d.y*d.y,k*d.y*d.z,0,k*d.x*d.z,k*d.y*d.z,w+k*d.z*d.z,0,0,0,0,1))}return b.m.multiply(M2.makeTranslation(-from.x,-from.y,-from.z))};
  function bend(b,parent,x,y,z,dy=0){E.set(x,y,z);tmp.copy(b.a);tmp.y+=dy;about(b,b.a,tmp,Q.setFromEuler(E));if(parent)b.m.premultiply(parent.m)}
  // l: the leg. dx, dy, dz: how far the tip of its foot is from its place at rest; tip: how far the foot points down
  function leg(S,l,dx,dy,dz,tip,stretch=1){const B=S.bones,j=l.j,last=j.length-1;Q.setFromAxisAngle(X,tip);h.copy(j[0]).applyMatrix4(B[l.on].m);
    foot.copy(j[last]).sub(l.end).applyQuaternion(Q).add(l.end);foot.x+=dx;foot.y+=dy-l.sole;foot.z+=dz;const fq=Q.clone();let mq=null;
    if(last===3){mq=new THREE.Quaternion().setFromAxisAngle(X,tip*.75);t.copy(j[2]).sub(j[3]).applyQuaternion(mq).add(foot)}else t.copy(foot);
    dir.copy(t).sub(h);const far=dir.length()||1e-4,full=(l.l1+l.l2)*.992,long=Math.max(1,Math.min(stretch,far/full)),l1=l.l1*long,l2=l.l2*long,d=Math.max(Math.abs(l1-l2)*1.03,Math.min(full*long,far));dir.multiplyScalar(1/far);
    if(d!==far){tmp.copy(dir).multiplyScalar(d-far);t.add(tmp);foot.add(tmp)}
    side.copy(l.bend);side.addScaledVector(dir,-side.dot(dir)).normalize();const u=(l1*l1-l2*l2+d*d)/(2*d),v=Math.sqrt(Math.max(0,l1*l1-u*u));
    n.copy(h).addScaledVector(dir,u).addScaledVector(side,v);
    about(B[l.first],j[0],h,Q.setFromUnitVectors(tmp.copy(l.up).normalize(),side.copy(n).sub(h).normalize()),tmp,long);
    about(B[l.first+1],j[1],n,Q.setFromUnitVectors(tmp.copy(l.low).normalize(),side.copy(t).sub(n).normalize()),tmp,long);
    if(mq)about(B[l.first+2],j[2],t,mq);about(B[l.first+last],j[last],foot,fq)}
  function pose(a,K,S,T,i){const B=S.bones,W=6.2832,r=a.round,by=(name,f)=>{for(const b of B)if(b.name===name)f(b,b.on<0?null:B[b.on])},calm=1-Math.min(1,a.lift+a.speed*2),breath=Math.sin(T*2.2+i*1.7);
    const look=Math.sin(T*.5+i*2.1)*Math.sin(T*.23+i)*.5*calm;let pitch=0,rise=0;
    if(K.gait==='legs'){const m=a.move,s=Math.sin(r*W),sw=(K.sway||0)*m,nod=(K.nod||0)*m*(1+a.pace),hold=mix(K.hold,a.pace),far=mix(K.step,a.pace)*hold*m,lift=mix(K.lift,a.pace)*Math.max(m,a.lift*.7);
      by('trunk',(b,p)=>bend(b,p,nod*Math.sin(r*W*2),-sw*s*.6,-(K.roll||0)*Math.max(m,a.lift*.6)*s,breath*.002+m*(K.roll?.012:.006)*Math.cos(r*W*2)-(K.nod&&!K.shore?.036*a.pace:0)));
      by('chest',(b,p)=>bend(b,p,-nod*1.6*Math.sin(r*W*2),sw*s*1.3,0));
      by('head',(b,p)=>bend(b,p,nod*.6*Math.sin(r*W*2)+Math.max(0,look)*.2,look-sw*s*.7,(K.roll||0)*m*s*.6));
      by('tail',(b,p)=>bend(b,p,(K.tail||-.12)*a.pace,sw*1.2*Math.sin(r*W-.9)+Math.sin(T*1.1+i)*.08*calm,0));by('mid',(b,p)=>bend(b,p,0,sw*1.8*Math.sin(r*W-1.9),0));
      by('tip',(b,p)=>bend(b,p,(K.tail||-.15)*a.pace,sw*2*Math.sin(r*W-2.7)+Math.sin(T*1.1+i-.8)*.12*calm,0));
      by('ear',(b,p)=>bend(b,p,-.35*a.pace,0,b.side*(-.2*a.pace+.06*Math.max(0,Math.sin(T*3+i*5+b.side)-.8)*5*calm)));
      by('wing',(b,p)=>bend(b,p,0,0,b.side*(.12*m+.35*a.pace*m+.1*m*Math.sin(r*W*2))));
      inv.copy(M).invert();a.feet??=[];S.legs.forEach((l,i)=>{const p=(r+l.at)%1,u=(p-hold)/(1-hold),F=(plant(a,l,i,p<hold?far*(.5-p/hold):far*(-.5+ease(0,1,u)),p<hold?-1:u,far,far*.5+.07),a.feet[i]);l.down=p<hold&&!(F.t>0);
        if(p<hold)leg(S,l,F.x,F.t>0?.35*mix(K.lift,0)*Math.sin(Math.PI*F.t/SETTLE):0,F.z,K.stretch?0:K.toes*.45*m*ease(.72,1,p/hold),K.stretch);
        else{const up=Math.sin(Math.PI*u),low=l.front?1:K.hind||1;   // hind: a hind leg that folds up less, and a little outward, or the thigh sinks into the body
          leg(S,l,F.x+(l.front||!K.hind?0:l.side*.025*up*m),lift*low*up,F.z,low*K.toes*m*(.45*(1-ease(0,.3,u))+Math.sin(Math.PI*Math.min(1,u*1.35))*.6)-.12*K.toes*m*Math.sin(Math.PI*ease(.6,1,u)),K.stretch)}})}
    else{const up=a.jump>0,q=up?1-a.jump/a.long:0,air=up?Math.sin(Math.PI*q):0,crouch=up?1-ease(0,.12,q):Math.max(Math.sin(a.land*Math.PI)*.8,a.go>0?1-ease(0,.14,a.rest):0),big=up?a.up/K.high[1]:0,D=a.far||0;
      rise=air*(up?a.up:0);pitch=up?-K.tip*big*Math.sin(q*W)*(q<.5?1:.7):0;const c=Math.cos(pitch),e=Math.sin(pitch);
      by('trunk',(b,p)=>bend(b,p,-.05*crouch,0,0,breath*.003-.035*crouch));by('chest',(b,p)=>bend(b,p,.1*crouch-.12*air*big,0,0));
      by('head',(b,p)=>bend(b,p,-.08*crouch-pitch*.5,look*.7,0));by('ear',(b,p)=>bend(b,p,-.75*air*big-.1*crouch,0,b.side*.12*Math.max(0,Math.sin(T*3+i*5+b.side)-.8)*5*calm));by('tail',(b,p)=>bend(b,p,1.1*Math.max(air,ease(0,.12,q)*(1-ease(.85,1,q))),0,0));
      for(const l of S.legs){const k=big*(D?1:.4);
        // where the foot would be if it still stood on the ground it jumped from, or already on the ground it comes down to, seen from the tipped body
        const held=(w)=>{const y=l.end.y-rise,z=l.end.z+w;return[y*c+z*e-l.end.y,z*c-y*e-l.end.z]},[oy,oz]=held(-D*q),[ly,lz]=held(D*(1-q));let y=0,z=0,tip=0,x=0;l.down=!up;
        if(up&&l.front){const g=ease(.02,.16,q),f=ease(.45,.78,q),o=ease(.8,1,q);y=oy*(1-g)+g*((1-f)*.07+f*.03)*k;z=oz*(1-g)+g*(-.05*(1-f)+.09*f)*k;tip=g*(1-f)*.9*k;y+=(ly-y)*o;z+=(lz-z)*o}
        else if(up){const g=ease(.16,.34,q),f=ease(.5,.82,q),o=ease(.84,1,q);y=oy*(1-g)+g*((1-f)*-.02+f*.05)*k;z=oz*(1-g)+g*(-K.kick*(1-f)+.05*f)*k;x=l.side*(K.splay||0)*g*(1-f)*k;tip=(ease(.02,.2,q)*.6+g*.6)*(1-f)*Math.max(k,.5);y+=(ly-y)*o;z+=(lz-z)*o}
        leg(S,l,x,y,z,tip,l.front?1:K.stretch)}}
    return[pitch,rise]}

  const P=V3(),G=V3(),A=new THREE.Euler(0,0,0,'YXZ'),AQ=new THREE.Quaternion(),count={};let T=0;
  return{all,herds,KIND,LAND,RIG,
    off(){under.count=0;for(const k in herds)if(herds[k].o)herds[k].o.count=0;for(const a of all)a.k=null;fresh=true},
    step(dt,{house,weak}){T+=dt;const reg=regionAt(me.x,me.z),k=LAND[reg],many=still?0:weak?FEW:MANY;
      if(k&&!still)herd(k);
      all.forEach((a,i)=>{
        if(a.k&&(i>=many||Math.hypot(a.x-me.x,a.z-me.z)>SIGHT))a.k=null;
        if(!a.k){if(i>=many||!k||house||!herds[k].o||(a.wait-=dt)>0)return;a.wait=fresh?0:rnd(.5,2);const p=place(k);if(!p)return;
          Object.assign(a,{k,x:p[0],z:p[1],hx:p[0],hz:p[1],rot:rnd(0,6.283),go:0,flee:0,jump:0,rest:0,far:0,up:0,long:1,land:0,next:rnd(0,3),move:0,lift:0,speed:0,pace:0,round:Math.random(),size:fresh?1:0,lie:null,tip:null,feet:null,big:rnd(.88,1.12),bump:0,side:0});a.want=a.rot}
        a.size=Math.min(1,a.size+dt*2);think(a,KIND[a.k],dt)});
      if(k&&herds[k]&&herds[k].o)fresh=false;
      for(const q in herds)count[q]=0;under.count=0;
      all.forEach((a,i)=>{if(!a.k)return;const K=KIND[a.k],H=herds[a.k],j=count[a.k]++,s=a.big*a.size;
        // it stands on the ground as it is drawn and tips with it, so nobody hovers on a slope; measured again only after a few steps
        if(!a.lie||Math.hypot(a.lie[0]-a.x,a.lie[1]-a.z)>.07){const r=.3;a.lie=[a.x,a.z,ground(a.x,a.z),(ground(a.x+r,a.z)-ground(a.x-r,a.z))/(2*r),(ground(a.x,a.z+r)-ground(a.x,a.z-r))/(2*r)];a.tip=a.tip||a.lie.slice(2)}
        for(let q=0;q<3;q++)a.tip[q]+=(a.lie[q+2]-a.tip[q])*(q?.35:.6);
        const c=Math.cos(a.rot),e=Math.sin(a.rot),l=LEAN[K.gait],[g,sx,sz]=a.tip,f=sx*e+sz*c,u=sx*c-sz*e;
        const stand=(pitch,rise)=>{A.set(pitch-Math.atan(f)*l,a.rot,Math.atan(u)*l);a.y=g+rise*s-Math.min(.08,Math.hypot(f,u)*(1-l)*.2);M.compose(P.set(a.x,a.y,a.z),AQ.setFromEuler(A),G.set(s,s,s))};
        a.dt=dt;stand(0,0);const[pitch,rise]=pose(a,K,H.S,T,i);if(pitch||rise)stand(pitch,rise);H.o.setMatrixAt(j,M);
        const D=H.tex.image.data,w=H.S.bones.length*12;H.S.bones.forEach((b,n)=>{const v=b.m.elements,o=j*w+n*12;for(let r=0;r<3;r++)for(let q=0;q<4;q++)D[o+r*4+q]=v[q*4+r]});
        // flat on the slope, and smaller while the animal is in the air
        const wide=s*(1-Math.min(.45,rise*1.1));A.set(-Math.atan(f),a.rot,Math.atan(u));M2.compose(P.set(a.x,g+.03,a.z),AQ.setFromEuler(A),G.set(K.round[0]*wide,1,K.round[1]*wide));under.setMatrixAt(under.count++,M2);
        if(window.__feet)__feet(a,H.S,M)});
      for(const q in herds){const H=herds[q];if(!H.o)continue;H.o.count=count[q];H.o.visible=count[q]>0;if(count[q]){H.o.instanceMatrix.needsUpdate=true;H.tex.needsUpdate=true}}
      under.visible=under.count>0;if(under.count)under.instanceMatrix.needsUpdate=true;
    }}}
