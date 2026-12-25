// Kestran: one thing only, his own jade. Scales off his tail, and crystal like the club of his last stage. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js).
import {T,V,rnd,clamp,dot,sprite,onFloor,EO,sstep,at} from '../live-fx.js';
export const GLOW=0x9ff0c0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target,
// run: he goes there (reach: how close, go: the last bit during the blow, along path; mid: to the middle of all he strikes; loop: the shield charge,
// fly: its dust begins with the run, own: from `out` on he makes his own way home, thrown through the air by his coiled tail)
export const SKILLS=[{clip:'smash',beats:[.14,.24,.44,.72],at:1,out:.79,run:{loop:'charge',fly:1,own:1,reach:1.10,go:1.75,path:t=>1-(1-Math.min(1,t/.50))**1.5}},{clip:'rain',beats:[.18,.44,.58,1.26],at:1},{clip:'quake',beats:[.16,.42,.60],at:1,out:.98,run:{loop:'charge',fly:1,own:1,mid:1,reach:1.62,go:1.7,path:t=>1-(1-Math.min(1,t/.62))**1.8}},{clip:'down',beats:[1.28]}];
const T_DUST=Object.assign(dot([[0,'rgba(196,190,170,.5)'],[.55,'rgba(172,166,146,.2)'],[1,'rgba(150,146,130,0)']]),{dust:1});
// one scale of his: a broad leaf with a ridge down the middle, jade on a gold rim, thick enough to be a plate. It points up, its face looks along +x. 1 high
const paintGeo=(tri)=>{const p=[],c=[],C=new T.Color();for(const[a,b,d,col]of tri){p.push(...a,...b,...d);C.set(col);for(let i=0;i<3;i++)c.push(C.r,C.g,C.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g};
const leafGeo=(hi,mid,lo)=>{const O=[[0,-.5],[.27,-.20],[.30,.10],[0,.5],[-.30,.10],[-.27,-.20]],I=O.map(([z,y])=>[z*.80,y*.86-.01]),t=[],n=O.length,G=0xc9a04e,Gd=0x1c4a34;for(let i=0;i<n;i++){const j=(i+1)%n,a=O[i],b=O[j],c=I[i],d=I[j],up=i>=2&&i<=3;
    t.push([[.0,a[1],a[0]],[.0,b[1],b[0]],[.05,d[1],d[0]],G],[[.0,a[1],a[0]],[.05,d[1],d[0]],[.05,c[1],c[0]],G]);
    t.push([[.05,c[1],c[0]],[.05,d[1],d[0]],[.12,-.04,0],[mid,lo,mid,hi,mid,lo][i]]);
    t.push([[-.05,-.02,0],[.0,b[1],b[0]],[.0,a[1],a[0]],Gd])}return paintGeo(t)};
const GLEAF=[leafGeo(0x4fa873,0x2f7f55,0x1f5c3d),leafGeo(0x4fae76,0x2c8557,0x1c603e),leafGeo(0x63cf96,0x2fa36b,0x197048)],MLEAF=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.08,flatShading:true,side:T.DoubleSide});
// one jade crystal: six sides and a blunt cut point, like the club of his tail. 1 high, stands on the ground
const cryGeo=(()=>{const n=6,A=[],B=[],D=[],t=[],W=[0x2f9a66,0x166c43,0x208552,0x115636,0x1d7a4b,0x43b47d];for(let i=0;i<n;i++){const a=i/n*6.283,c=Math.cos(a),s=Math.sin(a);A.push([c*.15,0,s*.15]);B.push([c*.19,.66+.05*Math.sin(i*2.1),s*.19]);D.push([c*.07+.02,.96+.03*Math.cos(i*1.7),s*.07])}for(let i=0;i<n;i++){const j=(i+1)%n;t.push([A[i],B[i],B[j],W[i]],[A[i],B[j],A[j],W[i]],[B[i],D[i],D[j],W[(i+5)%n]],[B[i],D[j],B[j],W[(i+5)%n]],[D[i],[.02,1,0],D[j],0x74d6a4])}return paintGeo(t)})(),MCRY=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.05,flatShading:true,side:T.DoubleSide,emissive:0x0c4a2e,emissiveIntensity:.25});
// light in the air (its colors lie in the shape), and the two parts of a crack: dark ground, and his light in it
const glass=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),MCRACK=new T.MeshBasicMaterial({color:0x16241c,side:T.DoubleSide}),MGLOWC=new T.MeshBasicMaterial({color:0x3fae78,side:T.DoubleSide});
// drawn once behind the loading picture, not for the first time in the middle of a skill (LFX.ready)
const TINT=new T.PlaneGeometry(1,1);TINT.setAttribute('color',new T.BufferAttribute(new Float32Array(16).fill(1),4));
export const ready=()=>[...GLEAF.map(g=>new T.Mesh(g,MLEAF)),new T.Mesh(cryGeo,MCRY),new T.Mesh(TINT,glass()),new T.Mesh(TINT,onFloor(MCRACK.clone()))];
export default E=>{const{FOES,TG,stage,add,later,bone,hitFoe,shake,halo,here,put,clip,home,leg,HOME,HOMEZ,sound}=E;
  function puff(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(T_DUST,false),v=(o.v||V(0,.5,0)).clone().add(V(rnd(o.sp??.4),rnd(.25),rnd(o.sp??.4))),L=(o.life||.8)*(.7+Math.random()*.6),R=o.r??.12;q.material.rotation=rnd(3);q.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-1.5*dt);v.y+=(o.rise??.2)*dt;q.position.addScaledVector(v,dt);if(q.position.y<.06)q.position.y=.06;const k=f.t/L;q.scale.setScalar(s*(.4+.9*k));q.material.opacity=(1-k)**1.2*Math.min(1,k*8);return k<1})}}
  const dust=(p,n,s=.36,out=.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);puff(p.clone().setY(.07),1,s,{v:V(Math.cos(a)*out*2,.15+Math.random()*.25,Math.sin(a)*out*2),sp:.2,life:.6,rise:.1})}};
  // a scale of his, in the colors of his stage
  const leaf=()=>{const m=new T.Mesh(GLEAF[Math.max(0,stage-1)]||GLEAF[0],MLEAF);m.castShadow=true;return m};
  // chips of scale that fly off a blow, turn over and fall
  function chips(p,n,o={}){for(let i=0;i<n;i++){const m=leaf(),a=o.dir!==undefined?o.dir+rnd(o.fan||2.4):Math.random()*6.283,u=(o.speed||2)*(.5+Math.random()*.7),v=V(Math.cos(a)*u,(o.up??1.6)*(.5+Math.random()*.8),-Math.sin(a)*u),w=V(rnd(16),rnd(16),rnd(16)),s=(o.size||.10)*(.7+Math.random()*.6),L=.55+Math.random()*.25;m.scale.setScalar(s);m.position.copy(at(p));m.rotation.set(rnd(6),rnd(6),rnd(6));let dn=0;add(m,(f,dt)=>{if(!dn){v.y-=7.5*dt;m.position.addScaledVector(v,dt);m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;if(m.position.y<s*.2&&v.y<0){dn=1;m.position.y=s*.12;m.rotation.set(0,m.rotation.y,1.5)}}const k=f.t/L;m.scale.setScalar(s*Math.min(1,(1-k)*4));return k<1})}}
  // the end of his tail, and which way someone is from him
  const TIP=[[.019,.105,.021],[-.015,.111,.034],[-.017,.222,-.037]][stage-1],tailTip=()=>bone('Tail8',...TIP),fromHim=p=>{const d=p.clone().sub(here().p).setY(0).normalize();return Math.atan2(-d.z,d.x)};
  // the blow throws someone up and back; he comes down on his own spot
  function fling(F,back,up,L=.52){const d=F.at(0).sub(here().p).setY(0).normalize();add(new T.Object3D(),f=>{const u=f.t/L;if(u>=1){F.lift();dust(F.at(0).setY(0),4,.3,.6);return false}const b=back*Math.sin(Math.PI*Math.min(1,u**.62));F.lift(d.x*b,up*4*u**.75*(1-u**.75),d.z*b);return true})}
  // the light behind the tail: one thin bow, wide where the tail is now and gone at its end. Round at any picture rate: the tail's way is asked for at places in between
  function trail(L=.3,op=.5,wd=.30){const N=30,H=[],geo=new T.BufferGeometry(),pa=new Float32Array(N*9),ca=new Float32Array(N*12),ix=[];for(let i=0;i<N-1;i++)for(const s of[0,1]){const a=i*3+s;ix.push(a,a+1,a+3,a+1,a+4,a+3)}geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);const C=new T.Color(0x8ff0b8),m=new T.Mesh(geo,glass());m.frustumCulled=false;const AGE=.15;let T0=0;
    const now=()=>{const a=tailTip(),b=bone('Tail7');return[a,a.clone().lerp(b,wd),a.clone().lerp(b,wd*2.2)]},cr=(p0,p1,p2,p3,u)=>{const o=V();for(const c of'xyz')o[c]=.5*(2*p1[c]+(p2[c]-p0[c])*u+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*u*u+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*u*u*u);return o};
    add(m,(f,dt)=>{T0+=dt;if(dt>0&&f.t<L)H.unshift({p:now(),t:T0});while(H.length&&T0-H[H.length-1].t>AGE)H.pop();if(H.length<2){if(f.t<L){geo.setDrawRange(0,0);return true}geo.dispose();m.material.dispose();return false}geo.setDrawRange(0,(N-1)*12);
      const n=H.length-1,g=i=>H[clamp(i,0,n)];for(let i=0;i<N;i++){const x=i/(N-1)*n,k=Math.min(n-1,Math.floor(x)),u=x-k,t=g(k).t+(g(k+1).t-g(k).t)*u,q=(T0-t)/AGE,a=op*Math.max(0,1-q)**1.4*Math.min(1,f.t*14),P=[0,1,2].map(j=>cr(g(k-1).p[j],g(k).p[j],g(k+1).p[j],g(k+2).p[j],u)),w=1-Math.min(1,q)**1.5;P[0].lerp(P[1],1-w);P[2].lerp(P[1],1-w);P.forEach((p,j)=>{p.toArray(pa,i*9+j*3);ca.set([C.r,C.g,C.b,j===1?a:0],i*12+j*4)})}geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;return true})}
  // a scale that flies from his tail to a place, in a bow, turning on its length, and stays stuck there a moment before it sinks
  function dart(from,to,T_,h,s,o={}){const m=leaf(),a=from.clone(),n=V(),pv=a.clone(),up=V(0,1,0),X_=new T.Quaternion(),Rl=new T.Quaternion(),r0=rnd(6);let hit=0;add(m,f=>{const u=Math.min(1,f.t/T_),e=u;if(!hit){m.position.copy(a).lerp(to,e);m.position.y+=h*4*e*(1-e);n.copy(m.position).sub(pv);if(n.lengthSq()>1e-8){X_.setFromUnitVectors(up,n.normalize());m.quaternion.copy(X_).multiply(Rl.setFromAxisAngle(up,r0+f.t*9))}pv.copy(m.position);m.scale.setScalar(s*Math.min(1,.4+u*4));if(u>=1){hit=1;o.land?.()}return true}
    const k=(f.t-T_)/(o.stay||.75);m.position.y=to.y-Math.max(0,k-.6)*s*2;return k<1})}
  // a crack that runs over the ground from a to b, with his green light in it
  function crack(a,b,time,life=1.2,W=.075){const n=16,d=b.clone().sub(a).setY(0),l=d.length(),w=V(-d.z/l,0,d.x/l),q=[];for(let i=0;i<=n;i++)q.push(a.clone().setY(0).addScaledVector(d,i/n).addScaledVector(w,i&&i<n?rnd(.26):0));const g=new T.Group(),A_=[[1,MCRACK,.008],[.34,MGLOWC,.012]].map(([k,mt,y])=>{const p=[],ix=[];for(let i=0;i<=n;i++){const e=q[Math.max(0,i-1)],f=q[Math.min(n,i+1)],x=f.x-e.x,z=f.z-e.z,m=Math.hypot(x,z)||1,h=W*k*(.6+.7*((i*7+3)%5)/5)*Math.min(1,(n-i)/3+.15);p.push(q[i].x-z/m*h,y,q[i].z+x/m*h,q[i].x+z/m*h,y,q[i].z-x/m*h);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(ix);const t=onFloor(mt.clone()),s=new T.Mesh(G,t);s.frustumCulled=false;g.add(s);return s});
    add(g,f=>{const u=Math.min(1,f.t/time),o=1-sstep(f.t/life,.55,1);A_.forEach((s,i)=>{s.geometry.setDrawRange(0,Math.floor(u*n)*6);s.material.opacity=o*(i?.9*(1-sstep(f.t/life,.2,.8)):.75)});if(f.t>=life){A_.forEach(s=>{s.geometry.dispose();s.material.dispose()});return false}return true})}
  // jade crystals break out of the ground round someone's feet: waist high at most, each group its own
  function crystals(p,yaw,o={}){const n=o.n||5,g0=Math.random();for(let i=0;i<n;i++){const a=yaw+Math.PI+(i-(n-1)/2)*(4.4/n)+rnd(.3),R=.40+rnd(.10),h=(o.h||.62)*(.55+.45*((i*3+Math.floor(g0*5))%5)/4),m=new T.Mesh(cryGeo,MCRY),dx=Math.cos(a),dz=-Math.sin(a),L=.95+Math.random()*.15,dl=rnd(.03)+.03;m.castShadow=true;m.rotation.set(dz*.42+rnd(.12),rnd(6),-dx*.42+rnd(.12),'XZY');add(m,f=>{const t=f.t-dl,u=clamp(t/.13,0,1),k=EO(u)*(1+.10*Math.sin(Math.PI*clamp(t/.24,0,1))),dn=sstep(t,L-.28,L);m.visible=t>0;m.position.set(p.x+dx*R,-h*(1-k)-dn*h*1.05,p.z+dz*R);m.scale.set(h*1.15,h,h*1.15);return t<L})}puff(p.clone().setY(.1),7,.42,{v:V(0,.5,0),sp:1.3,life:.6,r:.3})}
  // his shield: scales rise round him, two rows one over the other like the scales on his own back, close, and sink
  function scaleWall(){const near=innerWidth<innerHeight?.73:1,c=V(HOME,0,HOMEZ),g=new T.Group(),S_=[];g.position.copy(c);for(let r=0;r<2;r++)for(let i=0;i<10;i++){const m=leaf();m.castShadow=false;const a=(i+r*.5)/10*6.283;m.userData={a,r,d:.02*i+.10*r};g.add(m);S_.push(m)}
    add(g,f=>{const T_=1.5,out=sstep(f.t,T_-.35,T_);for(const m of S_){const{a,r,d}=m.userData,u=clamp((f.t-d)/.26,0,1),k=EO(u)*(1+.12*Math.sin(Math.PI*u)),R=(.98-.10*r)*near+(1-k)*(near<1?-.05:.35),s=.66*near*k*(1-out)+.001;m.position.set(Math.cos(a)*R,(.24+.34*r)*k-(1-k)*.3-out*.1,Math.sin(a)*R);m.rotation.set(0,-a,.20+.06*r,'YXZ');m.scale.set(s*.9,s,s*1.15)}return f.t<T_});halo(()=>c.clone().setY(.7),2.2,.4)}
  let now='';
  function beat(k,n){
    now=k;if(k==='down'){dust(here().p.setY(0).add(V(.4,0,0)),10,.38,.9);shake(.07)}
    if(k==='smash'){const F=TG(),p0=F.at(0).setY(0);
      if(n===0)dust(here().p.setY(0),8,.36,.9);
      if(n===1)trail(.40,.62);
      if(n===2){const p=F.at(1.0),y=fromHim(p0);halo(F.at(.95),1.5,.20,0xc8ffdf);chips(p,13,{dir:y,fan:3.6,speed:2.9,up:2.4,size:.13});dust(p0,12,.42,1.3);crack(p0.clone().add(V(-Math.cos(y)*.25,0,Math.sin(y)*.25)),p0.clone().add(V(Math.cos(y)*.8,0,-Math.sin(y)*.8)),.10,.9,.06);hitFoe();fling(F,.50,.16,.50);shake(.24)}
      if(n===3){dust(here().p.setY(0),7,.34,.8);shake(.05)}}
    if(k==='rain'){
      // the scales of his tail stand up and rattle
      if(n===0)for(let i=0;i<5;i++)later(i*.05,()=>chips(()=>bone('Tail'+(4+i%4)).add(V(0,.10,0)),1,{speed:.5,up:.8,size:.06}));
      if(n===1)trail(.24,.6);
      if(n===2){shake(.05);halo(tailTip(),.9,.18,0xc8ffdf);const NL=5;FOES.forEach((F,j)=>{const p=F.at(0).setY(0),y=fromHim(p);for(let i=0;i<NL;i++){const a=y+Math.PI+(i-2)*.62+rnd(.3),R=i===2?.0:.36+Math.random()*.16,q=i===2?F.at(1.02).add(V(-Math.cos(y)*.24,0,Math.sin(y)*.24)):p.clone().add(V(Math.cos(a)*R,.12,-Math.sin(a)*R));later(i*.018,()=>dart(tailTip().add(V(rnd(.15),rnd(.15),rnd(.15))),q,.44-i*.018,.85+Math.random()*.35,.30+Math.random()*.08,{stay:i===2?.45:.85}))}
          later(.44,()=>{hitFoe();halo(F.at(.85),.9,.18,0xc8ffdf);chips(F.at(.85),4,{dir:y,speed:1.6,size:.08});puff(p.clone().setY(.08),4,.32,{sp:.8,life:.5});if(!j)shake(.13)})})}
      if(n===3)scaleWall()}
    if(k==='quake'){
      if(n===0)dust(here().p.setY(0),9,.38,1);
      if(n===1)trail(.24,.7);
      if(n===2){const g=tailTip().setY(0);dust(g,14,.50,1.6);dust(g.clone().lerp(here().p.setY(0),.5),8,.40,1);halo(g.clone().setY(.2),1.7,.22,0xc8ffdf);chips(g.clone().setY(.15),8,{speed:2,up:2,size:.10});shake(.30);
        FOES.forEach((F,j)=>{const p=F.at(0).setY(0),y=fromHim(p);crack(g,p,.12,1.3);later(.13,()=>{crystals(p,y,{n:[5,4][j%2],h:[.60,.66,.62,.56][j%4]});hitFoe();halo(F.at(.6),1.2,.2,0xc8ffdf);fling(F,.10,.42,.50)})});later(.13,()=>{shake(.24)})}}}
  // ---- the charge: every footfall of the heavy shield bearer throws up dust
  let foot=0,spring=null;function charge(W){if(W.t<.03)foot=0;if(W.t>=foot*.19+.05){const s=foot++%2?1:-1,a=here().a,p=here().p.setY(.05).add(V(Math.sin(a)*.18*s,0,Math.cos(a)*.18*s));puff(p,4,.34,{v:V(-Math.cos(a)*.9,.2,Math.sin(a)*.9),life:.42,r:.14,rise:.05});if(!(foot%2))shake(.025)}}
  // ---- his way home: the coiled tail throws him home through the air. Forward or backward over comes from his clips (vault, vault3), here he only travels
  const UPT=.22,DNT=1.04;function goHome(){const o=here();spring={t:0,p:o.p.setY(0),h:V(HOME,0,HOMEZ),a:o.a,q:now==='quake'};put(o.p.x,o.p.z,o.a);clip(now==='quake'?'vault3':'vault',.08)}
  function wayHome(dt){const z=spring,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,u=clamp((t-UPT)/(DNT-UPT),0,1),k=u<.18?u*u/(.36*.91):(u-.09)/.91,q=z.p.clone().lerp(z.h,k);put(q.x,q.z,z.a*(1-sstep(t,.30,.95)));
    if(past(UPT)){const g=bone('Tail5').setY(0);dust(g,12,.44,1.2);chips(g.clone().setY(.1),4,{speed:1.3,size:.07});trail(.50,.42);sound('haul-off',DNT-UPT);shake(.07)}
    if(past(DNT)){dust(z.h,12,.44,1.2);sound('haul-down');shake(.12)}
    if(t>=1.50){spring=null;home()}}
  function tick(dt){const W=leg();if(W&&W.n==='in')charge(W);if(spring)wayHome(dt)}
  return{beat,tick,goHome}};
