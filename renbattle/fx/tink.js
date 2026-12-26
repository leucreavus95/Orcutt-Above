// Tink: brass cogs, sparks and steam. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,sstep,at} from '../live-fx.js';
export const GLOW=0xffc27a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, land: which blow makes the battle go on (the first)
export const SKILLS=[{clip:'gear',beats:[.24,.80],at:1},{clip:'volley',beats:[.40,.68,.96,1.24],at:1},{clip:'blast',beats:[.24,.58],at:1},{clip:'down',beats:[.10,.24,.40,.62,1.20,1.50,2.20]}];
const MBRASS=new T.MeshStandardMaterial({color:0xc4813f,roughness:.34,metalness:.72,emissive:0x5a2c0c,emissiveIntensity:.55}),MIRON=new T.MeshStandardMaterial({color:0x3a3431,roughness:.5,metalness:.6,emissive:0x15100c,emissiveIntensity:.5}),MJADE=new T.MeshStandardMaterial({color:0x35c08a,roughness:.25,emissive:0x159a66,emissiveIntensity:1.1}),MHOT=new T.MeshBasicMaterial({color:0xffc46a}),MWHITE=new T.MeshBasicMaterial({color:0xfff2cf});
const T_STEAM=dot([[0,'rgba(240,240,236,.55)'],[.5,'rgba(222,224,220,.24)'],[1,'rgba(210,214,210,0)']]),T_DUST=Object.assign(dot([[0,'rgba(196,182,160,.5)'],[.55,'rgba(180,166,146,.2)'],[1,'rgba(160,150,130,0)']]),{dust:1});
// a cog wheel, 2 across: teeth, a rim, spokes and a hole for the axle. n teeth, th thick
function cogShape(n,holes=5){const s=new T.Shape(),P=[];for(let i=0;i<n;i++){const a=i/n*6.28319,w=6.28319/n;for(const[u,r]of[[-.5,.80],[-.28,.80],[-.17,1],[.17,1],[.28,.80]])P.push([Math.cos(a+u*w)*r,Math.sin(a+u*w)*r])}P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();
  const ax=new T.Path();ax.absarc(0,0,.13,0,6.28319,true);s.holes.push(ax);for(let i=0;i<holes;i++){const a=i/holes*6.28319,w=6.28319/holes*.5-.17,h=new T.Path();h.absarc(0,0,.62,a-w,a+w,false);h.absarc(0,0,.33,a+w*.72,a-w*.72,true);h.closePath();s.holes.push(h)}return s}
const cogGeo=(n,th,holes)=>{const g=new T.ExtrudeGeometry(cogShape(n,holes),{depth:th,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:1,curveSegments:8,steps:1});g.translate(0,0,-th/2);g.computeVertexNormals();return g};
const GCOG=cogGeo(12,.22,5),GHUB=new T.TorusGeometry(.215,.07,8,24),GSPARK=new T.BoxGeometry(1,.09,.09),GBOLT=new T.CylinderGeometry(.5,.5,.55,6),GPLATE=new T.BoxGeometry(1,.16,.62);
function cog(s,o={}){const g=new T.Group(),m=new T.Mesh(GCOG,o.iron?MIRON:MBRASS),h=new T.Mesh(GHUB,o.iron?MBRASS:MJADE);m.castShadow=true;g.add(m,h);g.scale.setScalar(s);return g}
// the large cog in the look of his armor: copper teeth, a dark plate with copper bands on both sides, and one of his green stones in the middle
const PCOP=new T.MeshStandardMaterial({color:0xb67e55,roughness:.36,metalness:.3,emissive:0x3a1c0c,emissiveIntensity:.5}),PCOP2=new T.MeshStandardMaterial({color:0x8f5f40,roughness:.42,metalness:.3}),PDARK=new T.MeshStandardMaterial({color:0x35302e,roughness:.7}),PJADE=new T.MeshStandardMaterial({color:0x1f8a5c,roughness:.4,emissive:0x0c4a30,emissiveIntensity:.6});
const GWHEEL=(()=>{const h=new T.Path();h.absarc(0,0,.3,0,6.28319,true);const s=cogShape(12,0);s.holes=[h];const g=new T.ExtrudeGeometry(s,{depth:.26,bevelEnabled:true,bevelSize:.035,bevelThickness:.05,bevelSegments:2,curveSegments:16,steps:1}).translate(0,0,-.13);g.computeVertexNormals();return g})();
const GDISC=new T.CylinderGeometry(.66,.70,.44,28).rotateX(Math.PI/2),GBAND=new T.BoxGeometry(1.3,.10,.49),GRIM=new T.TorusGeometry(.68,.055,8,28),GBOSS=new T.CylinderGeometry(.23,.27,.56,16).rotateX(Math.PI/2),GSTONE=new T.SphereGeometry(.15,14,10).scale(1,1,.55),GRIVET=new T.SphereGeometry(.05,8,6);
function big(s){const g=new T.Group(),put=(geo,m,x=0,y=0,z=0,r=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=r;o.castShadow=o.receiveShadow=true;g.add(o)};put(GWHEEL,PCOP);put(GDISC,PDARK);put(GBOSS,PCOP);for(let i=0;i<3;i++)put(GBAND,PCOP2,0,0,0,i*Math.PI/3);
  for(const z of[-1,1]){put(GRIM,PCOP,0,0,z*.21);put(GSTONE,PJADE,0,0,z*.28);for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;put(GRIVET,PCOP,Math.cos(a)*.5,Math.sin(a)*.5,z*.215)}}g.scale.setScalar(s);return g}
export default E=>{const{HOME,HOMEZ,FOES,TG,add,later,bone,tipAt,tipDir,hitFoe,shake,halo,on,time}=E;
  function sparks(p,n,sp=2.6,o={}){for(let i=0;i<n;i++){const m=new T.Mesh(GSPARK,i%3?MHOT:MWHITE),a=o.dir!==undefined?o.dir+rnd(o.fan||.8):Math.random()*6.283,v=V(Math.cos(a),(o.up??.7)*(.2+Math.random()*1.3),-Math.sin(a)).multiplyScalar(sp*(.4+Math.random()*.8)),L=(o.life||.38)*(.6+Math.random()*.8),l=(o.size||.11)*(.6+Math.random()*.8);m.position.copy(p);add(m,(f,dt)=>{v.y-=7*dt;v.multiplyScalar(1-1.2*dt);m.position.addScaledVector(v,dt);if(m.position.y<.02&&v.y<0){m.position.y=.02;v.y*=-.4}m.quaternion.setFromUnitVectors(V(1,0,0),v.clone().normalize());const k=f.t/L;m.scale.set(Math.max(.001,l*(1-k)),l*(1-k*.6)+.001,l*(1-k*.6)+.001);return k<1})}}
  function steam(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(o.dust?T_DUST:T_STEAM,false),v=(o.v||V(0,.7,0)).clone().add(V(rnd(o.sp??.5),rnd(.3),rnd(o.sp??.5))),L=(o.life||.7)*(.7+Math.random()*.6);q.position.copy(at(p)).add(V(rnd(.06),rnd(.06),rnd(.06)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-2.6*dt);v.y+=.35*dt;q.position.addScaledVector(v,dt);const k=f.t/L;q.scale.setScalar(s*(.35+k));q.material.opacity=(1-k)**1.2*Math.min(1,k*14);return k<1})}}
  // dust over the floor, outward
  function dust(p,n,s=.45,out=.8){for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);steam(p.clone().setY(.06),1,s,{dust:1,v:V(Math.cos(a)*out*2,.15+Math.random()*.3,Math.sin(a)*out*2),sp:.2,life:.6})}}
  // little parts that fly off, hop once or twice and lie still before they go: bolts, plates and small cogs
  function parts(p,n,sp=1.9,o={}){for(let i=0;i<n;i++){const j=i%4,s=(o.size||.05)*(.7+Math.random()*.6),m=j===0?cog(s*1.25,{iron:i%8===0}):new T.Mesh(j===1?GPLATE:GBOLT,j===2?MIRON:MBRASS);if(j)m.scale.setScalar(s);const a=o.dir!==undefined?o.dir+rnd(o.fan||1):Math.random()*6.283,v=V(Math.cos(a),(o.up??1)*(.8+Math.random()),-Math.sin(a)).multiplyScalar(sp*(.45+Math.random()*.7)),w=V(rnd(16),rnd(16),rnd(16)),L=.95+Math.random()*.6,sz=m.scale.x;m.position.copy(p).add(V(rnd(.12),rnd(.1),rnd(.12)));add(m,(f,dt)=>{v.y-=8*dt;m.position.addScaledVector(v,dt);if(m.position.y<s*.5&&v.y<0){m.position.y=s*.5;v.y*=-.38;v.x*=.6;v.z*=.6;w.multiplyScalar(.5)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;const k=f.t/L;if(k>.75)m.scale.setScalar(sz*Math.max(.001,(1-k)/.25));return k<1})}}
  let puff=0,held=null;
  // steam that leaves the shell on his back
  const vent=()=>bone('Spine02',-.30,.16,0);
  function tick(dt){const t=time();
    // sparks are drawn into the barrel while the cog spins up; his feet throw up dust while the kick pushes him back
    if(on('gear')&&t>.26&&t<.78){puff+=dt;while(puff>.028){puff-=.028;const a=Math.random()*6.283,d=tipDir(),u=V(-d.z,0,d.x),p=tipAt(.12).addScaledVector(u,Math.cos(a)*.30).add(V(0,Math.sin(a)*.30,0)),m=new T.Mesh(GSPARK,MHOT);add(m,f=>{const k=f.t/.2,q=tipAt(.08);m.position.lerpVectors(p,q,k*k);m.lookAt(q);m.rotateY(Math.PI/2);m.scale.set(.09*(1-k*.4),.05,.05);return k<1})}}
    if(on('gear')&&t>.82&&t<1.06||on('blast')&&t>.60&&t<.70){puff+=dt;while(puff>.03){puff-=.03;for(const s of'LR')steam(bone(s+'_Foot').setY(.05),1,.34,{dust:1,v:V(.5,.25,0),life:.5})}}}
  // the shot leaves the barrel: a short flame, a ring of sparks, smoke, and steam out of his back
  function muzzle(big){const p=tipAt(.03),d=tipDir(),a=Math.atan2(-d.z,d.x);halo(p,big?1.5:.9,big?.2:.14,0xffd08a);halo(p,big?.7:.42,.1,0xffffff);sparks(p,big?15:8,big?4:3.2,{dir:a,fan:1.0,up:d.y>.6?1.6:.5});steam(p,big?6:3,big?.55:.36,{v:d.clone().multiplyScalar(big?2.0:1.5),sp:.7});steam(vent,big?5:2,.42,{v:V(-1.2,1.0,0),sp:.6});if(big)shake(.05)}
  // spins a flying cog like a wheel. y: turned aside a little, so its teeth show from behind too
  const wheel=(m,u,w,y=.62)=>{m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u.clone(),V(0,1,0).addScaledVector(u,-u.y).normalize(),V(0,0,1).crossVectors(u,V(0,1,0)).normalize()));m.rotateY(y);m.rotateZ(-w)};
  const wayTo=F=>F.at(0).setY(0).sub(V(HOME,0,HOMEZ)).normalize();
  function beat(k,n){const F=TG();
    if(k==='down'){const hd=()=>bone('Head',.05,.1,0);if(n<4){sparks(bone('Spine02',.02,.05,0),4-n,1.4);steam(vent,1,.3,{life:.6});if(n===3){for(const s of'LR')dust(bone(s+'_Calf').setY(.04),4,.32,.5);shake(.04)}}else if(n===4){sparks(hd(),9,1.9);sparks(bone('Spine02',.02,.05,0),5,1.5);steam(hd,5,.45,{v:V(0,.9,0),life:1.1});shake(.03)}else if(n===5){steam(vent,3,.34,{life:.9})}else{sparks(hd(),4,1.1);steam(hd,1,.3,{v:V(0,.6,0),life:.9})}}
    if(k==='gear'&&n===0)load_();if(k==='gear'&&n===1)shoot(F);
    if(k==='volley')ricochet(n);
    if(k==='blast'&&n===0)steam(vent,4,.5,{v:V(-1,.8,0)});if(k==='blast'&&n===1)skyward()}
  // the big cog takes shape before the mouth of the barrel and spins up
  function load_(){const m=cog(.001);held=m;let w=0;add(m,(f,dt)=>{if(held!==m)return false;if(!on('gear')){held=null;return false}const u=tipDir(),k=EO(Math.min(1,f.t/.34));w+=dt*(3+58*Math.min(1,f.t/.5)**2);m.position.copy(tipAt(.15*k+rnd(.008)));wheel(m,u,w);m.scale.setScalar(.25*k);m.w=w;return true});steam(vent,2,.4,{v:V(-1,.9,0)})}
  function shoot(F){const w0=held?.w||0;held=null;const m=cog(.25),a=tipAt(.15),u0=wayTo(F),b=F.at(.86).addScaledVector(u0,-.30-F.w),L=.24,S=.24,E_=.16;muzzle(1);let hit=0,w=w0,tk=0;
    add(m,(f,dt)=>{const t=f.t;w+=dt*(t<L?46:t<L+S?60:14);const u=b.clone().sub(a).normalize();
      if(t<L){const k=t/L;m.position.lerpVectors(a,b,k);tk+=dt;while(tk>.02){tk-=.02;sparks(m.position.clone(),1,.8,{up:.3,life:.25});steam(m.position.clone(),1,.22,{v:V(0,.2,0),life:.35})}}
      else if(t<L+S){// it eats into his armor, sparks fly back
        if(!hit){hit=1;hitFoe();halo(b,1.5,.22,0xffd08a);shake(.10);sparks(b,16,3.4,{dir:Math.atan2(u0.z,-u0.x),fan:1.8})}
        m.position.copy(b).addScaledVector(u0,.05*Math.sin((t-L)/S*3.14)).add(V(rnd(.02),rnd(.02),rnd(.02)));tk+=dt;while(tk>.014){tk-=.014;sparks(b.clone().addScaledVector(u0,.12).add(V(0,-.12+rnd(.1),0)),1,3.2,{dir:Math.atan2(u0.z,-u0.x),fan:.9,up:1.2})}}
      else{if(hit===1){hit=2;hitFoe();parts(b,11,2.3,{size:.06});sparks(b,12,3);steam(b,5,.5);halo(b,1.1,.2,0xffc27a);shake(.05);}return false}
      wheel(m,u,w);return true})}
  // a small cog flies to one enemy, clatters off it and jumps on to the next. rows: who is hit by which shot
  function ricochet(i){const N=FOES.length,R=FOES.slice().sort((p,q)=>p.at(0).z-q.at(0).z),j0=i%N,hops=[R[j0],R[N>2?(j0+2)%N:(j0+1)%N]];muzzle(0);const m=cog(.135,{iron:i%2===1});let a=tipAt(.08),j=0,t0=0,w=0;const P=[a,...hops.map((F,q)=>F.at(q?.95:.80).addScaledVector(wayTo(F),-.26-F.w))];if(N<2)P.length=2;let v=null;
    add(m,(f,dt)=>{w+=dt*34;
      if(v){v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<.13&&v.y<0){m.position.y=.13;v.y*=-.42;v.x*=.7;v.z*=.7;sparks(m.position.clone().setY(.03),2,1.2)}const k=(f.t-t0)/.75;m.rotation.z-=dt*14;m.rotation.y+=dt*3;m.scale.setScalar(.135*Math.max(.001,Math.min(1,(1-k)/.3)));return k<1}
      const p=P[j],q=P[j+1],L=j?.24:.17,k=Math.min(1,(f.t-t0)/L),u=q.clone().sub(p).normalize();m.position.lerpVectors(p,q,k);if(j)m.position.y+=.55*4*k*(1-k)*.8;wheel(m,u,w);m.scale.setScalar(.135*Math.min(1,.4+f.t*12));
      if(k>=1){const F=hops[j];hitFoe();sparks(q,9,2.7);halo(q,.7,.16,0xffd08a);j++;t0=f.t;if(j>=P.length-1){v=V(rnd(1)-.5,2.6,rnd(2.2));parts(q,3,1.6,{size:.04})}}return true})}
  // Cogblast: a cog goes up into the sky, and one comes down before every enemy: each bites into the floor, saws itself still and sinks away
  function skyward(){muzzle(1);const u=tipDir(),m=big(.20),a=tipAt(.12);let w=0;add(m,(f,dt)=>{w+=dt*50;m.position.copy(a).addScaledVector(u,f.t*15);wheel(m,u,w);steam(m.position.clone(),1,.3,{v:V(0,-.4,0),life:.4});return f.t<.42});
    later(.34,()=>FOES.forEach((F,i)=>wheelfall(F,i)))}
  function wheelfall(F,i){const R=[.46,.52,.43,.49][i%4],s=i%2?-1:1,u=wayTo(F),c=F.at(0).setY(0).addScaledVector(u,-.52-(F.w||0)).add(V(-u.z*.2*s,0,u.x*.2*s)),yaw=s*[.62,.8,.7,.55][i%4]+Math.PI/2,lean=.10*s,T0=.44,L=1.35,m=big(R),pv=new T.Group();pv.add(m);pv.position.copy(c);let hit=0,w=i,tk=0;
    add(pv,(f,dt)=>{const t=f.t,k=Math.min(1,t/T0),slow=t<T0?24:24*Math.exp(-(t-T0)*5);w-=dt*slow*s;const sink=sstep(t,1.02,L);pv.position.y=5.6*(1-k*k)+R*.62-sink*R*1.9;pv.rotation.set(0,yaw,0);pv.rotation.x=lean+(t>T0?.10*Math.sin((t-T0)*16)*Math.exp(-(t-T0)*5):0);m.rotation.z=w;
      if(!hit&&k>=1){hit=1;hitFoe();if(!i)shake(.12);dust(c,6,.42,.8);sparks(c.clone().setY(.08),7,2.6,{up:1})}
      if(hit&&t<.85){tk+=dt;while(tk>.045){tk-=.045;sparks(c.clone().setY(.05),1,2.8,{dir:Math.PI,fan:.8,up:1})}}
      return t<L})}
  return{beat,tick}};
