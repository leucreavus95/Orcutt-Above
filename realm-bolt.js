/* ================================================================
   THE BOLT a student throws at a roaming boss with every right answer (realm-roam.js).
   Light gathers in the hand, a star of light flies off with a ribbon behind it, and it bursts on the boss.
   Every right answer in a row adds a small star that circles it, up to four.
     BOLTS      the looks. A new one, such as a reward to earn, is one more line here; nothing else has to change
     makeBolts({scene, camera, add, glow, sound})   add, glow: the effect tools of realm-roam.js    sound(name, 0 to 1): plays a recording of realm-sound.js
       cast({from, to, color, look, more, big, small, far, done})
         from(v), to(v): put the hand's place and the boss's into v    color: the student's own    look: a name in BOLTS    more: how many small stars
         big: a stronger one    small: a villager's, without a sound    far: metres from the listener    done(p): it hit at p
       ready(on)  puts one of each piece out of sight into the world for a moment, so the first throw doesn't wait for the graphics card
   ================================================================ */
import * as THREE from './three.module.min.js';
const {min,max,sin,cos,PI,random}=Math,WIND=.36,FLY=.46,POINTS=12;   // seconds until it leaves the hand, as the cast pose does, and until it hits
/* color: its own color, or null for the student's    long, wide: the star in metres    spin: turns a second    arc: how high it flies    ribbon: [width, seconds it stays behind]
   bits: how many pieces it bursts into    throw, hit: its recordings (REC in realm-sound.js) */
export const BOLTS={star:{color:null,long:.62,wide:.2,spin:2.2,arc:1.1,ribbon:[.3,.24],bits:9,throw:'boltthrow',hit:'bolthit'}};
const WHITE=new THREE.Color('#fffdf2'),Z=new THREE.Vector3(0,0,1),ease=x=>x*x*(3-2*x);
// a long star with four sides, pointing along z. Each side has a tone of its own, light at the tip and the student's color at the back, like something painted
const stars=new Map();
function star(c){let g=stars.get(c);if(g)return g;const P=[],C=[],col=new THREE.Color(c),tone=(k,d)=>col.clone().lerp(WHITE,k).multiplyScalar(d);
  for(let i=0;i<4;i++){const a=i*PI/2,b=a+PI/2,d=[1,.86,.94,.78][i],A=[cos(a),sin(a),.12],B=[cos(b),sin(b),.12];
    for(const[p,k]of[[[0,0,1],1],[A,.62],[B,.62],[[0,0,-1],0],[B,.4],[A,.4]]){P.push(...p);C.push(...tone(k,d).toArray())}}
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.userData.keep=true;stars.set(c,g);return g}
const PAINT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),SILK=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide});
// the ribbon: five points across, clear at its edges, white in the middle
const ACROSS=[-1,-.45,0,.45,1],CLEAR=[0,.75,1,.75,0];
function ribbon(c){const n=ACROSS.length,g=new THREE.BufferGeometry(),pos=new Float32Array(POINTS*n*3),col=new Float32Array(POINTS*n*4),I=[],own=new THREE.Color(c),mid=own.clone().lerp(WHITE,.85);
  for(let i=0;i<POINTS;i++)for(let j=0;j<n;j++){(j===2?mid:own).toArray(col,(i*n+j)*4);if(i&&j){const a=i*n+j;I.push(a,a-1,a-n,a-1,a-n-1,a-n)}}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(I);const m=new THREE.Mesh(g,SILK);m.frustumCulled=false;m.renderOrder=4;
  const D=new THREE.Vector3(),S=new THREE.Vector3(),E=new THREE.Vector3();
  // L: where the bolt was, newest first, as [place, seconds ago]
  m.lay=(L,wide,stay,eye)=>{for(let i=0;i<POINTS;i++){const[p,ago]=L[min(i,L.length-1)],q=L[min(i+1,L.length-1)][0],b=L[max(0,min(i,L.length-1)-1)][0],k=max(0,1-ago/stay);D.subVectors(b,q);S.crossVectors(D,E.subVectors(eye,p));if(S.lengthSq()<1e-9)S.set(0,1,0);S.normalize();
      for(let j=0;j<n;j++){const o=i*n+j,w=ACROSS[j]*wide*k;pos[o*3]=p.x+S.x*w;pos[o*3+1]=p.y+S.y*w;pos[o*3+2]=p.z+S.z*w;col[o*4+3]=CLEAR[j]*k}}
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true};
  return m}
// the painted flash where it hits: nine pictures in a row (the battles' own, art/fx3-hitflash.webp)
let flash=null;const flashes=()=>flash||(flash=new THREE.TextureLoader().load('art/fx3-hitflash.webp',t=>{t.ready=true}),flash.colorSpace=THREE.SRGBColorSpace,flash);

export function makeBolts({scene,camera,add,glow,sound}){flashes();
  const piece=(c,s)=>{const m=new THREE.Mesh(star(c),PAINT);m.scale.set(s*.32,s*.32,s);return m};
  function burst(p,c,L,big){const s=big?1.35:1,bits=L.bits+(big?4:0),f=glow(c,1.6*s);f.position.copy(p);add(f,.3,k=>{f.scale.setScalar(s*(1.6+k*1.8));f.material.opacity=.8*(1-k)});
    if(flashes().ready){const t=flash.clone(),o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:new THREE.Color(c).lerp(WHITE,.55),transparent:true,depthWrite:false,rotation:random()*6.283}));t.repeat.set(1/9,1);t.needsUpdate=true;o.scale.setScalar(2.9*s);o.position.copy(p);o.renderOrder=5;add(o,.34,k=>{t.offset.x=min(8,k*9|0)/9},()=>t.dispose())}
    // pieces fly off to all sides, toward the thrower more than into the boss, and fall
    const back=new THREE.Vector3().subVectors(camera.position,p).setY(0).normalize();
    for(let i=0;i<bits;i++){const a=(i+random()*.6)/bits*6.283,v=new THREE.Vector3(cos(a)*-back.z,sin(a)*.8+.35,cos(a)*back.x).addScaledVector(back,.2+random()*.7).multiplyScalar((3+random()*2.6)*s),m=piece(c,.2*s*(.7+random()*.7)),d=new THREE.Vector3(),z=m.scale.z;m.position.copy(p);
      add(m,.5+random()*.18,(k,dt)=>{v.y-=9.5*dt;m.position.addScaledVector(v,dt);m.quaternion.setFromUnitVectors(Z,d.copy(v).normalize());const q=z*(1-k*k);m.scale.set(q*.32,q*.32,q)})}}
  function cast({from,to,color,look='star',more=0,big=false,small=false,far=0,done}){
    const L=BOLTS[look]||BOLTS.star,c=L.color||color,size=small?.45:big?1.4:1,near=max(0,1-far/45),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),last=new THREE.Vector3(),O=new THREE.Object3D(),g=new THREE.Group();
    const body=new THREE.Mesh(star(c),PAINT),halo=glow(c,.1),round_=[],own=[];g.add(body,halo);O.add(g);g.visible=false;from(A);
    // light gathers: small stars run into the hand on winding ways
    if(!small){for(let i=0;i<6;i++){const m=piece(c,.13),a=i*1.047+random(),r=.42+random()*.2,up=(random()-.4)*.5,t0=i*.028;own.push([m,a,r,up,t0]);O.add(m)}
      for(let i=0;i<min(4,more);i++){const m=piece(c,.17*(big?1.2:1));round_.push(m);g.add(m)}if(sound)sound(L.throw,near)}
    const hand=glow(c,.1);O.add(hand);let trail=null,t=0,shot=false;const past=[];
    add(O,WIND+FLY,(k,dt)=>{t+=dt;
      if(t<WIND){from(A);const q=t/WIND;hand.position.copy(A);hand.scale.setScalar(size*(.12+.5*ease(q)));
        for(const[m,a,r,up,t0]of own){const u=min(1,max(0,(t-t0)/(WIND-t0-.03))),w=r*(1-ease(u));m.visible=u>0&&u<1;m.position.set(A.x+cos(a+u*4)*w,A.y+up*(1-u),A.z+sin(a+u*4)*w);m.lookAt(A);m.scale.setScalar(.13*(.4+u*.6));m.scale.x=m.scale.y=m.scale.z*.32}return}
      if(!shot){shot=true;from(A);last.copy(A);for(const[m]of own)m.visible=false;g.visible=true;trail=ribbon(c);O.add(trail);halo.scale.setScalar(.85*size)}
      const q=min(1,(t-WIND)/FLY),u=q*q*.45+q*.55;to(B);g.position.lerpVectors(A,B,u);g.position.y+=sin(u*PI)*L.arc;D.subVectors(g.position,last);if(D.lengthSq()>1e-8)g.quaternion.setFromUnitVectors(Z,D.normalize());last.copy(g.position);
      body.rotation.z=t*L.spin*6.283;round_.forEach((m,i)=>{const a=t*11+i*6.283/round_.length,r=.34*size*min(1,q*5);m.position.set(cos(a)*r,sin(a)*r,-.12);m.rotation.set(-sin(a)*.5,cos(a)*.5,0)});
      const out=min(1,.25+q*5);body.scale.set(L.wide*size*out,L.wide*size*out,L.long*size*out);hand.material.opacity=max(0,1-q*5);hand.scale.setScalar(size*(.62+q*2));
      for(const p of past)p[1]+=dt;past.unshift([g.position.clone(),0]);if(past.length>POINTS)past.pop();trail.lay(past,L.ribbon[0]*size*.5,L.ribbon[1],camera.position)
    },()=>{for(const s of[halo,hand])s.material.dispose();const p=to(B).clone();if(!small){burst(p,c,L,big);if(sound)sound(L.hit,near*(big?1.15:1))}
      if(trail){// the ribbon runs into the place where it hit
        const m=ribbon(c),L2=past.map(p=>[p[0],p[1]]);add(m,L.ribbon[1],(k,dt)=>{for(const p of L2)p[1]+=dt;m.lay(L2,L.ribbon[0]*size*.5,L.ribbon[1],camera.position)})}
      if(done)done(p)})}
  function ready(at){const o=new THREE.Group(),r=ribbon('#ffffff'),s=piece('#ffffff',.001);s.position.copy(at);s.frustumCulled=false;r.lay([[at,0],[at,0]],.0001,1,camera.position);o.add(r,s);add(o,.6,()=>{})}
  return{cast,ready}}
