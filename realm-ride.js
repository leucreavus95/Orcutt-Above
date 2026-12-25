/* ================================================================
   RIDING: a mount under the student, in the Realm world and on the
   housing island. The wolf is the same model as the wolf enemy
   (models/wolf.glb) in its own coat, with its trot, lope and gallop.
     makeMount(gltf,clone)   one mount: {g, step(dt,speed), seat, dispose}
     makeRider(group)        puts the student's body on it: before(), after(), sit(at,tall,w,gallop)
     makeRide(A)             a student's mount: call it, get on, get off. For the student in either page, and for each classmate (realm-crowd.js)
   Works on any body with the student's bone names that faces +z.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {clone} from './three-skel.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),clamp=THREE.MathUtils.clamp,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const TURN=6.5,BRAKE=30,   // a mount that comes back: how fast it turns (radians a second) and how hard it brakes and sets off (metres a second, each second)
  BESIDE=.8,CLIMB=.75,across=w=>ease((w-.4)/.6);   // how far beside the animal a student gets on and off, in metres, how long it takes, and how much of the way over to the back is done at w
// size: how much larger than the file. seat: where the rider sits, from the spine bone, in the file's own size (x is ahead). gaits: the clips it moves with, slowest first:
// [clip, metres a second it covers at its own speed, where it takes over from the one before]. A clip plays faster or slower to match, so a paw stays where it lands. coat: brighter and colder than any wolf enemy's
// fur: another coat on the same model, [the paws, the body, the top of the back and mane, glow]. The fur keeps its own light and dark, and goes from the paws' color up to the back's. Eyes and mouth stay as they are
const WOLF={file:'wolf',fore:1.55,size:1.75,back:'wSpine',seat:[-.02,.135],gaits:[['trot',2.8,.5],['lope',7,4.2],['gallop',9.6,8.6]]};
export const MOUNTS={wolf:{...WOLF,n:'Silver wolf',coat:'#dfe8f5'},
  ember:{...WOLF,n:'Ember wolf',fur:['#120c0c','#7d1f10','#ff8a1e',.35]},
  midnight:{...WOLF,n:'Midnight wolf',pace:{trot:8,gallop:11},fur:['#08081a','#1c1c4e','#6552d6',.25]},
  // one for each month's battle pass (realm-passes.js, same keys): a season reward, so the merchant (RL_MOUNTS) doesn't sell them. As fast as the silver wolf
  aurora:{...WOLF,n:'Northern lights wolf',fur:['#0a1230','#1f3f7a','#5ff0c0',.3]},
  heart:{...WOLF,n:'Heartlight wolf',fur:['#4a0f24','#a3234e','#ff6f91',.3]},
  storm:{...WOLF,n:'Storm wolf',fur:['#1f2a38','#4b6580','#ffd84a',.3]},
  blossom:{...WOLF,n:'Blossom wolf',fur:['#5b2f45','#d77fa1','#ff9fc4',.3]},
  meadow:{...WOLF,n:'Wildflower wolf',fur:['#1f4a2c','#4f9a4f','#ffd24a',.3]},
  reef:{...WOLF,n:'Reef wolf',fur:['#0c3b4a','#16808c','#ff7d6b',.3]},
  firefly:{...WOLF,n:'Firefly wolf',fur:['#14202b','#2c4a3e','#d4f25a',.3]},
  sands:{...WOLF,n:'Golden sands wolf',fur:['#5a3a1c','#c48a3e','#2cc4b8',.3]},
  maple:{...WOLF,n:'Maple wolf',fur:['#3c1a16','#a63a24','#ff9a3d',.3]},
  pumpkin:{...WOLF,n:'Pumpkin moon wolf',fur:['#1b1230','#55308c','#ff8a1f',.3]},
  harvest:{...WOLF,n:'Amber wolf',fur:['#3a2a12','#8a6420','#ffc233',.3]},
  snowglobe:{...WOLF,n:'Snow globe wolf',fur:['#17305c','#3f7fd0','#a9e4ff',.3]},
  // the forest stag: its own model, bones and clips (crafting-build/stag/rig.mjs)
  stag:{file:'stag',n:'Forest stag',size:2.1,back:'Spine',seat:[-.07,.12],gaits:[['trot',3.36,.5],['lope',7.56,4.6],['gallop',10.08,8.8]],coat:'#ffffff',pace:{trot:7.5,gallop:10}}};
function dye(m,[low,high,light,glow]){const C=c=>({value:new THREE.Color(c)}),U={fLow:C(low),fHigh:C(high),fLight:C(light),fGlow:{value:glow}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying float vFur;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFur=position.y;');
    s.fragmentShader='varying float vFur;uniform vec3 fLow,fHigh,fLight;uniform float fGlow;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 fo=diffuseColor.rgb;float fl=sqrt(dot(fo,vec3(.3,.59,.11))),fh=smoothstep(-.55,.2,vFur),fs=max(fo.r,max(fo.g,fo.b))-min(fo.r,min(fo.g,fo.b));
      vec3 fc=mix(fLow,fHigh,fh)*(.3+fl*1.05);fh=smoothstep(.0,.62,vFur);fc=mix(fc,fLight,fh*fh*smoothstep(.45,.85,fl)*.8);fc=mix(fo*.35,fc,smoothstep(.28,.5,fl));fc=mix(fc,fo*1.5,smoothstep(.3,.42,fs));diffuseColor.rgb=fc;`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fc*fh*fGlow;')};m.customProgramCacheKey=()=>'fur'}
const files={};
// the wolf's file is packed, so it needs the same unpacker as the enemies in realm3d.html. Without it there is no mount, and the student walks
export const loadMount=(k,f=MOUNTS[k].file)=>files[f]??=(async()=>{try{const d=(await import('./three-meshopt.js')).MeshoptDecoder;await d.ready;const L=new GLTFLoader();L.setMeshoptDecoder(d);return await L.loadAsync('models/'+f+'.glb?gaits=3')}catch(e){}
  delete files[f];return null})();
const TUCK={FUp:-.75,FLow:1.35,FPaw:.35,HUp:.4,HCan:.3};   // how far each part of a leg turns, in radians. fore: a mount whose front legs need more
export function makeMount(k,gltf){const M=MOUNTS[k],g=new THREE.Group(),o=clone(gltf.scene),turn=new THREE.Group();o.rotation.y=-Math.PI/2;o.scale.setScalar(M.size);turn.add(o);g.add(turn);
  const own=[];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.material=m.material.clone();if(!M.fur)m.material.color.set(M.coat);else if(m.material.map)dye(m.material,M.fur);own.push(m.material)});
  const mx=new THREE.AnimationMixer(o),clip=n=>mx.clipAction(gltf.animations.find(a=>a.name===n)),pose=clip('pose'),L=M.gaits.map(([n,v,from])=>({n,v,from,a:clip(n)}));let cur=pose,at=-1,pace=0;cur.play();const bone=o.getObjectByName(M.back),seat=V(),rest=V();mx.update(0);
  // fade(0 to 1): how much of it shows. Its depth is drawn first, so the far legs don't shine through the body
  const skins=[];let shown=1,deep=null;o.traverse(m=>{if(m.isMesh)skins.push(m)});
  const fade=a=>{if(a===shown)return;const part=a<1;if(part!==shown<1){if(part&&!deep){deep=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true});own.push(deep);for(const m of skins){const d=m.clone(false);d.material=deep;d.castShadow=d.receiveShadow=false;d.renderOrder=1;d.userData.deep=true;m.renderOrder=2;m.parent.add(d);m.userData.deepOf=d}}
      for(const m of skins){m.material.transparent=part;m.material.needsUpdate=true;if(m.userData.deepOf)m.userData.deepOf.visible=part}}
    shown=a;for(const m of skins){m.material.opacity=a;m.castShadow=a>.5}};
  // from one gait to the next in the same moment of the stride, so the legs don't start over
  const go=i=>{const a=i<0?pose:L[i].a,part=i>=0&&at>=0?cur.time/cur.getClip().duration:0;a.reset();a.time=part*a.getClip().duration;a.play();cur.crossFadeTo(a,.25,false);cur=a;at=i};
  // where the rider sits, in the mount's own space: it goes up and down with the back
  const find=()=>{g.updateWorldMatrix(true,true);bone.getWorldPosition(seat);g.worldToLocal(seat);if(!rest.y)rest.copy(seat);seat.set(0,seat.y+M.seat[1]*M.size,seat.z+M.seat[0]*M.size)};find();
  // in the air it tucks its front legs and stretches the hind ones. tuck: how much, 0 to 1. Taken off again before the clips move the bones, like the student's jump (realm-emotes.js)
  const legs=[],bent=[],right=V(),qa=Q(),qb=Q();let tuck=0;o.traverse(b=>{const n=/^w?[RL]_(FUp|FLow|FPaw|HUp|HCan)$/.exec(b.name);if(n)legs.push([b,TUCK[n[1]]*(n[1]==='FUp'?(M.fore||1)*(/L_/.test(b.name)?1.25:1):1)])});
  const bend=()=>{if(tuck<.01)return;g.updateWorldMatrix(true,true);right.set(1,0,0).applyQuaternion(g.getWorldQuaternion(qa));for(const[b,a]of legs){bent.push([b,b.quaternion.clone()]);b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(qa).invert();
    b.quaternion.premultiply(qb.setFromAxisAngle(V().copy(right).applyQuaternion(qa),a*tuck))}};
  return{g,seat,k,fade,step(dt,spd,air=0){for(const[b,q]of bent)b.quaternion.copy(q);bent.length=0;tuck+=(air-tuck)*Math.min(1,dt*20);pace+=(spd-pace)*Math.min(1,dt*12);let i=at;while(i+1<L.length&&pace>L[i+1].from)i++;while(i>=0&&pace<L[i].from-(i?.5:.2))i--;if(i!==at)go(i);
      if(at>=0)for(const g of L)g.a.timeScale=clamp(pace/g.v,.45,1.5);mx.update(dt);bend();find()},get gait(){return at<0?'pose':L[at].n},dispose(){mx.stopAllAction();own.forEach(m=>m.dispose())}}}
/* The rider's seat: hips on the back, knees out and around the ribs, hands in the fur of the neck, eyes ahead.
   Lengths are in the student's heights. */
const SIT={knee:[.62,.35],foot:[.135,-.235,-.03],hand:[.052,.1,.2],lean:.2};
export function makeRider(group){
  const B={};group.traverse(o=>{if(o.isBone)B[o.name]=o});const kept=Object.values(B).map(b=>[b,b.quaternion.clone(),b.position.clone()]),p=b=>b.getWorldPosition(V());
  const turnTo=(bone,child,want)=>{const o=p(bone),q=Q().setFromUnitVectors(p(child).sub(o).normalize(),want.clone().sub(o).normalize()),w=bone.getWorldQuaternion(Q()).premultiply(q);bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(w));bone.updateWorldMatrix(false,true)};
  const limb=(a,b,c,target,pole)=>{const s=p(a),l1=s.distanceTo(p(b)),l2=p(b).distanceTo(p(c)),d=target.clone().sub(s),L=Math.min(d.length(),(l1+l2)*.985),u=d.normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
    turnTo(a,b,s.clone().addScaledVector(u,x).addScaledVector(n,h));turnTo(b,c,s.clone().addScaledVector(u,L))};
  const spin=(bone,ax,an)=>{const w=bone.getWorldQuaternion(Q()).premultiply(Q().setFromAxisAngle(ax,an));bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(w));bone.updateWorldMatrix(false,true)};
  return{bones:B,before(){for(const[b,q,o]of kept){b.quaternion.copy(q);b.position.copy(o)}},after(){for(const k of kept){k[1].copy(k[0].quaternion);k[2].copy(k[0].position)}},
    // at: the seat in the world. tall: the student's height. w: how much of the pose. gallop 0 to 1: leans into it. s0: the side they get on, 1 left or -1 right. free: they come from beside the animal
    sit(at,tall,w,gallop=0,s0=1,free=true){if(w<=0)return;group.updateWorldMatrix(true,true);const gq=group.getWorldQuaternion(Q()),right=V(1,0,0).applyQuaternion(gq),up=V(0,1,0),fwd=V(0,0,1).applyQuaternion(gq),to=(x,y,z)=>at.clone().addScaledVector(right,x*tall).addScaledVector(up,y*tall).addScaledVector(fwd,z*tall);
      // up: down in the knees, hands on the animal's back, a push, the legs pulled up. Down is the same the other way: the hands hold on until the feet are down, and the knees give
      const over=across(w),high=ease((w-.14)/.56),legs=ease((w-.22)/.42),dip=Math.sin(clamp(w/.38,0,1)*Math.PI),hold=ease(w/.32)*(1-ease((w-.7)/.3)),near=free?hold:0,mix=(a,b,h=high)=>V(a.x+(b.x-a.x)*over,a.y+(b.y-a.y)*h,a.z+(b.z-a.z)*over),stand={};for(const n of['LeftFoot','RightFoot','LeftHand','RightHand'])stand[n]=p(B[n]);const bow={};for(const k of['Left','Right'])bow[k]=p(B[k+'ForeArm']).sub(p(B[k+'Arm']).lerp(p(B[k+'Hand']),.5)).addScaledVector(fwd,-.01*tall).normalize();   // where the elbows point now
      const hip=mix(p(B.Hips),at),arc=Math.sin(w*Math.PI);hip.y+=(arc*.08*over-dip*.1)*tall;if(!free)hip.addScaledVector(right,s0*arc*.4*tall);B.Hips.position.copy(B.Hips.parent.worldToLocal(hip));B.Hips.updateWorldMatrix(false,true);
      const lean=(SIT.lean+gallop*.3)*high+dip*.3;spin(B.Hips,right,lean*.35);for(const b of['Spine','Spine01','Spine02'])spin(B[b],right,lean*.3);for(const b of['Spine','Spine01','Spine02']){spin(B[b],up,-s0*near*.2);spin(B[b],fwd,s0*near*.08)}spin(B.Head,right,-lean*1.1);
      for(const[k,s]of[['Left',1],['Right',-1]]){const f=SIT.foot,q=B[k+'Foot'].getWorldQuaternion(Q()),q0=q.clone(),foot=mix(stand[k+'Foot'],to(f[0]*s,f[1],f[2]),legs);
        // the leg on the far side swings over the animal's back
        const o=s!==s0?Math.sin(over*Math.PI):0;if(o){foot.y+=o*.2*tall;foot.addScaledVector(fwd,-o*.42*tall)}
        limb(B[k+'UpLeg'],B[k+'Leg'],B[k+'Foot'],foot,fwd.clone().multiplyScalar(SIT.knee[0]).addScaledVector(right,s*(SIT.knee[1]*over+o*.9)).addScaledVector(up,.2));
        q.premultiply(Q().setFromAxisAngle(up,s*.2)).premultiply(Q().setFromAxisAngle(right,-.12));q0.slerp(q,over);q.copy(q0);B[k+'Foot'].quaternion.copy(B[k+'Leg'].getWorldQuaternion(Q()).invert().multiply(q));B[k+'Foot'].updateWorldMatrix(false,true);
        const h=SIT.hand,hand=stand[k+'Hand'].lerp(to(s0*.11,.0,s===s0?.2:.06),free?ease(w/.32):0),end=to(h[0]*s,h[1]-gallop*.015,h[2]+gallop*.03);limb(B[k+'Arm'],B[k+'ForeArm'],B[k+'Hand'],free?hand.lerp(end,ease((w-.7)/.3)):mix(hand,end),bow[k].lerp(right.clone().multiplyScalar(s*.5).addScaledVector(up,-.3).addScaledVector(fwd,-1),free?ease(w/.32):0).lerp(right.clone().multiplyScalar(s*.9).addScaledVector(up,-.7).addScaledVector(fwd,-.2).normalize(),free?ease((w-.7)/.3):over))}}}}
/* The student's own mount. A: {scene, me, heightAt(x,z), body(): the student's group, tall, may(): can they ride now, never(): a place no mount goes, say(text), told(k): it was called or sent away.
   If the page has them: room(x,z): can the student stand there, shift(dx,dz): moves the student, to and from the animal's side}
   me has x, z, vx, vz, yaw and up(): how high the student's feet are above the ground. air(), if the page has it: how high they jump right now. Pages call step(dt) after the student's own animation. */
// metres a second. A mount with its own pace has it in MOUNTS
const PACE={trot:7,gallop:9.5};
/* The shortest ways from one place and direction to another for something that can't turn tighter than r: arcs and straight pieces, [turn (1 left, -1 right, 0 straight), metres]. Angles as in rotation.y */
function ways(x,z,yaw,x2,z2,yaw2,r){const dz=(z2-z)/r,dx=(x2-x)/r,d=Math.hypot(dx,dz),T=Math.PI*2,m=v=>{v=(v%T+T)%T;return v>T-1e-6?0:v},th=Math.atan2(dx,dz),a=m(yaw-th),b=m(yaw2-th),sa=Math.sin(a),sb=Math.sin(b),ca=Math.cos(a),cb=Math.cos(b),c=Math.cos(a-b),out=[];
  const add=(k,t,p,q)=>out.push([[k[0],m(t)*r],[k[1],(k[1]?m(p):p)*r],[k[2],m(q)*r]]);let p=2+d*d-2*c+2*d*(sa-sb),q;
  if(p>=0){q=Math.atan2(cb-ca,d+sa-sb);add([1,0,1],q-a,Math.sqrt(p),b-q)}
  p=2+d*d-2*c+2*d*(sb-sa);if(p>=0){q=Math.atan2(ca-cb,d-sa+sb);add([-1,0,-1],a-q,Math.sqrt(p),q-b)}
  p=d*d-2+2*c+2*d*(sa+sb);if(p>=0){p=Math.sqrt(p);q=Math.atan2(-ca-cb,d+sa+sb)-Math.atan2(-2,p);add([1,0,-1],q-a,p,q-b)}
  p=d*d-2+2*c-2*d*(sa+sb);if(p>=0){p=Math.sqrt(p);q=Math.atan2(ca+cb,d-sa-sb)-Math.atan2(2,p);add([-1,0,1],a-q,p,b-q)}
  return out}
const along=(P,s)=>{let[x,z,w]=P.from;for(const[k,n]of P.legs){const l=Math.min(s,n);if(k){const e=w+k*l/P.r;x+=k*P.r*(Math.cos(w)-Math.cos(e));z+=k*P.r*(Math.sin(e)-Math.sin(w));w=e}else{x+=Math.sin(w)*l;z+=Math.cos(w)*l}s-=l;if(s<=0)break}return[x,z,w]};
export function makeRide(A){
  const me=A.me;let k=null,st='',w=0,t=0,M=null,R=null,Rg=null,gal=0,x=0,z=0,yaw=0,busy=false,low=0,tilt=0,from=0,side=1,free=true,ox=0,oz=0,out=0,again=false,bright=0,go=null,vel=0,path=null;
  const gone=()=>{if(M){A.scene.remove(M.g);M.dispose();M=null}st='';w=0;again=false};
  const off=now=>{if(!st)return;again=false;const was=st;if(now||was==='come'){gone()}else if(was==='on'){st='off';[ox,oz]=out>.02?[ox,oz]:beside()}if(was==='come'||was==='on')A.told(null)};
  // here: a classmate who already rode when they came into sight, so nothing comes running
  // the side to get on and off: the student's left, or the right where there is no room. (ox, oz): from the student to the animal while they stand beside it, out: how much of that is left
  const beside=()=>{const y=me.yaw||0,a=Math.cos(y)*BESIDE,b=-Math.sin(y)*BESIDE;free=true;for(side of[1,-1])if(!A.room||A.room(me.x+a*side,me.z+b*side)){return[-a*side,-b*side]}side=1;free=false;return[0,0]};
  let lx=me.x,lz=me.z;const busyNow=()=>st==='off'||st==='on'&&w<1;
  const shift=to=>{if(A.shift)A.shift(-ox*(out-to),-oz*(out-to));out=to};
  // Ride pressed again while it is still leaving (again): it turns round and comes back
  function back(){again=false;if(!A.may())return;st='come';t=0;w=0;path=null;place(side);
    const d=Math.hypot(me.x+ox-x,me.z+oz-z),n=(me.yaw||0)-yaw;if(d<.9&&Math.hypot(me.x-x,me.z-z)>.55&&Math.abs(Math.atan2(Math.sin(n),Math.cos(n)))<.6||d<.15)path={end:true};else plan();A.told(k)}
  // where it stands for getting on: on side s, on the other one if there is no room, or under the student
  function place(s){const a=me.yaw||0;free=true;for(side of[s,-s]){ox=-Math.cos(a)*BESIDE*side;oz=Math.sin(a)*BESIDE*side;if(!A.room||A.room(me.x+ox,me.z+oz))return}side=1;free=false;ox=oz=0}
  // the way back to the student's side: it brakes, turns in a bow and ends up looking where the student looks. The shortest way that goes round the student and past walls, or the one that touches least
  function plan(){const a=me.yaw||0,X=me.x+ox,Z=me.z+oz,all=[];for(const r of[.85,.6]){const v=r*TURN,run=Math.max(0,(vel*vel-v*v)/(2*BRAKE)),x0=x+Math.sin(yaw)*run,z0=z+Math.cos(yaw)*run;for(const l of ways(x0,z0,yaw,X,Z,a,r)){const legs=[[0,run],...l];all.push({from:[x,z,yaw],legs,r,len:legs.reduce((n,l)=>n+l[1],0),X,Z,a,at:t})}}
    all.sort((p,q)=>p.len-q.len);let best=null;for(const p of all){let hit=0;for(let s=.3;s<p.len;s+=.3){const[u,v,w]=along(p,s),sx=Math.sin(w),sz=Math.cos(w);if(free&&(Math.hypot(u-me.x,v-me.z)<.62||Math.hypot(u+sx*.8-me.x,v+sz*.8-me.z)<.5||Math.hypot(u-sx*.7-me.x,v-sz*.7-me.z)<.5))hit+=4;if(!clear(u,v))hit+=2;else if(!clear(u+sx*.8,v+sz*.8))hit++}
      p.hit=hit;if(!best||hit*2+p.len<best.hit*2+best.len)best=p;if(!hit)break}path=best;path.s=0}
  // which way it leaves: ahead and away from the student, or the first way that meets no wall or tree, head included. Where every way does, the longest, and it is gone before it gets there. Hemmed in, it fades where it stands. [turn, seconds, stays]
  const clear=A.clear||A.room||(()=>true),fits=(x,z,w)=>[-.3,0,.3].every(d=>clear(x+Math.cos(w)*d,z-Math.sin(w)*d)),nose=(x,z,w)=>clear(x+Math.sin(w),z+Math.cos(w));
  const heads=(a,t)=>{const e=Math.min(1,t/(.35*Math.max(1,a/1.3)));return[from-side*a*e*e*(3-2*e),a>1?8*(.05+.95*e*e):8]};   // where it looks t seconds after it set off, and how fast it goes: a wide turn is made nearly on the spot
  function leaving(){let best=null;for(const a of[.7,1.3,1.9,2.5,3.1]){let X=x,Z=z,t=0,open=nose(x,z,yaw);while(t<1.2){t+=.05;const[w,v]=heads(a,t);X+=Math.sin(w)*v*.05;Z+=Math.cos(w)*v*.05;if(Math.hypot(X-x,Z-z)>.8&&!fits(X,Z,w))break;if(nose(X,Z,w))open=true;else if(open||t>.4)break}if(!best||t>best[1]+.05)best=[a,Math.min(1.2,t)];if(t>=1.2)break}return best[1]<.5?[0,.35,true]:best}
  async function call(here){if(k&&(st==='off'||st==='away')&&!here&&A.may()){again=true;return}if(!k||st||busy||!A.may())return;busy=true;const f=await loadMount(k);busy=false;if(!f){A.say('Your mount can’t come right now. Check your connection.');return}if(st||!k||!A.may())return;
    // it comes running from behind the student
    M=makeMount(k,f);A.scene.add(M.g);const a=(me.yaw||0)+Math.PI+.5;x=me.x+Math.sin(a)*7;z=me.z+Math.cos(a)*7;yaw=a+Math.PI;st='come';bright=0;path=null;t=0;w=0;if(here===true){st='on';w=1;out=0;t=9;x=me.x;z=me.z;yaw=me.yaw||0}else place(1);A.told(k)}
  return{own(v){const n=v&&Object.hasOwn(MOUNTS,v)?v:null;if(n===k)return;k=n;off(true)},toggle(){st==='on'||st==='come'||again?off(false):call()},call,off,get has(){return k},get pace(){return MOUNTS[k]?.pace||PACE},get on(){return st==='on'},get up(){return w},
    // they are getting on or off: the pages let them walk slowly then
    get busy(){return busyNow()},get state(){return st},get mount(){return M},
    // undoes the seat, so the page's own animation starts from its own pose. Call before it
    before(){if(R&&R.used){R.before();R.used=false}},
    step(dt){if(!st)return;const spd=Math.hypot(me.vx,me.vz);if(A.never())return off(true);if(!A.may())off();if(!st)return;t+=dt;let v=spd,s=1;
      // carried off to another place (a map, a gate) while getting on or off: that is over then
      if(busyNow()&&Math.hypot(me.x-lx,me.z-lz)>3+spd*dt*2){out=0;if(st==='on')w=1;else return gone()}lx=me.x;lz=me.z;
      if(st==='come'&&path){s=Math.max(bright,Math.min(1,t/.35));const a=me.yaw||0,n=a-(path.a??a);
        if(path.end||path.s>=path.len||t>4){path=null;st='on';t=0;out=1;ox=x-me.x;oz=z-me.z;if(Math.hypot(ox,oz)>2)place(side);v=spd}
        else if(spd>1.5){   // the student is on the way: it runs after them, turning no faster than in its bows, until it is beside them
          place(side);const dx=me.x+ox-x,dz=me.z+oz-z,d=Math.hypot(dx,dz),q=(d<.8?a:Math.atan2(dx,dz))-yaw,e=Math.atan2(Math.sin(q),Math.cos(q));
          yaw+=clamp(e,-TURN*dt,TURN*dt);const top=Math.abs(e)>.5?.85*TURN:Math.min(Math.max(11,spd+7),spd+d*4);vel+=clamp(top-vel,-BRAKE*dt,BRAKE*dt);x+=Math.sin(yaw)*vel*dt;z+=Math.cos(yaw)*vel*dt;v=vel;path.X=1e9;path.at=-1;if(d<.6&&Math.abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)))<.6)path.end=true}
        else{if(t-path.at>.2&&(Math.hypot(me.x+ox-path.X,me.z+oz-path.Z)>.35||Math.abs(Math.atan2(Math.sin(n),Math.cos(n)))>.35)){place(side);plan()}   // the student walked on or turned
          // slower in the bows and at the end, fast in between
          let p=path.s,far=0,top=Math.max(11,spd+7);const bow=path.r*TURN;for(const[k,l]of path.legs){if(p<l){if(k){top=Math.min(top,far?Math.sqrt(bow*bow+2*BRAKE*far):bow);if(far)break}far+=l-p;p=0}else p-=l}
          const rest=path.len-path.s;top=Math.min(top,Math.sqrt(Math.max(2,spd)**2+2*BRAKE*rest));vel+=clamp(top-vel,-BRAKE*dt,BRAKE*dt);path.s=Math.min(path.len,path.s+vel*dt);[x,z,yaw]=along(path,path.s);v=vel}}
      else if(st==='come'){const dx=me.x+ox-x,dz=me.z+oz-z,d=Math.hypot(dx,dz),pace=Math.max(11,spd+7)*Math.min(1,.3+d/3);v=pace;s=Math.max(bright,Math.min(1,t/.35));if(d<pace*dt+.12||t>2.5){st='on';t=0;out=1;if(d<2){ox=x-me.x;oz=z-me.z}}else{x+=dx/d*pace*dt;z+=dz/d*pace*dt;const to=d<1.4?me.yaw||0:Math.atan2(dx,dz);yaw+=Math.atan2(Math.sin(to-yaw),Math.cos(to-yaw))*Math.min(1,dt*12)}}
      if(st==='on'){w=Math.min(1,w+dt/CLIMB);shift(1-across(w));x=me.x+ox*out;z=me.z+oz*out;const d=(me.yaw||0)-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*(12+t*40))}   // once they sit, both turn as one
      if(st==='off'){w=Math.max(0,w-dt/CLIMB*(A.mate&&spd>3?2:1));shift(1-across(w));x=me.x+ox*out;z=me.z+oz*out;if(!w){if(again){bright=1;vel=0;back()}else{st='away';t=0;from=yaw;go=leaving()}}}
      if(st==='away'){[yaw,v]=heads(go[0],t);if(go[2])v=0;vel=v;x+=Math.sin(yaw)*v*dt;z+=Math.cos(yaw)*v*dt;s=1-clamp((t/go[1]-.25)/.75,0,1);if(t>go[1]){if(again){bright=0;back()}else return gone()}else if(again){bright=s;back()}}
      // on a slope it leans with the ground, so all four paws reach it, and over a crest it stands as low as its paws do
      const nx=Math.sin(yaw)*.75,nz=Math.cos(yaw)*.75,front=A.heightAt(x+nx,z+nz),rear=A.heightAt(x-nx,z-nz),y=Math.min(A.heightAt(x,z),(front+rear)/2),up=st==='on'||st==='off'?me.up():0,ground=(st==='on'||st==='off')&&t>.3?low+(y-low)*Math.min(1,dt*14):y;low=ground;
      M.g.position.set(x,ground+up,z);M.g.rotation.order='YXZ';M.g.rotation.y=yaw;M.g.rotation.z=(me.bank||0)*w;
      const lean=clamp(Math.atan2(rear-front,1.5),-.4,.4);tilt+=((up>.05?0:lean)-tilt)*Math.min(1,dt*10);M.g.rotation.x=tilt;M.fade(s);M.step(dt,v,A.air?clamp(A.air()*1.6,0,1):0);gal+=((v>8?1:v>4?.45:0)-gal)*Math.min(1,dt*6);
      if(w>0){const g=A.body();if(!g)return;if(g!==Rg){Rg=g;R=makeRider(g)}R.after();R.used=true;R.sit(M.g.localToWorld(M.seat.clone()),A.tall,w,gal,side,free)}}}}
