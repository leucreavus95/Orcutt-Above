// Tink: brass cogs, sparks and steam. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,sstep,at} from '../live-fx.js';
export const GLOW=0xffc27a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, land: which blow makes the battle go on (the first)
export const SKILLS=[{clip:'gear',beats:[.24,.80],at:1},{clip:'volley',beats:[.40,.68,.96,1.24],at:1},{clip:'blast',beats:[.24,.58],at:1},{clip:'down',beats:[.10,.30,.52,.78,1.22,1.80,2.72]}];
const MBRASS=new T.MeshStandardMaterial({color:0xc4813f,roughness:.34,metalness:.72,emissive:0x5a2c0c,emissiveIntensity:.55}),MIRON=new T.MeshStandardMaterial({color:0x3a3431,roughness:.5,metalness:.6,emissive:0x15100c,emissiveIntensity:.5}),MJADE=new T.MeshStandardMaterial({color:0x35c08a,roughness:.25,emissive:0x159a66,emissiveIntensity:1.1}),MHOT=new T.MeshBasicMaterial({color:0xffc46a}),MWHITE=new T.MeshBasicMaterial({color:0xfff2cf});
const T_STEAM=dot([[0,'rgba(240,240,236,.55)'],[.5,'rgba(222,224,220,.24)'],[1,'rgba(210,214,210,0)']]),T_DUST=dot([[0,'rgba(196,182,160,.5)'],[.55,'rgba(180,166,146,.2)'],[1,'rgba(160,150,130,0)']]);
// a cog wheel, 2 across: teeth, a rim, spokes and a hole for the axle. n teeth, th thick
function cogShape(n,holes=5){const s=new T.Shape(),P=[];for(let i=0;i<n;i++){const a=i/n*6.28319,w=6.28319/n;for(const[u,r]of[[-.5,.80],[-.28,.80],[-.17,1],[.17,1],[.28,.80]])P.push([Math.cos(a+u*w)*r,Math.sin(a+u*w)*r])}P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();
  const ax=new T.Path();ax.absarc(0,0,.13,0,6.28319,true);s.holes.push(ax);for(let i=0;i<holes;i++){const a=i/holes*6.28319,w=6.28319/holes*.5-.17,h=new T.Path();h.absarc(0,0,.62,a-w,a+w,false);h.absarc(0,0,.33,a+w*.72,a-w*.72,true);h.closePath();s.holes.push(h)}return s}
const cogGeo=(n,th,holes)=>{const g=new T.ExtrudeGeometry(cogShape(n,holes),{depth:th,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:1,curveSegments:8,steps:1});g.translate(0,0,-th/2);g.computeVertexNormals();return g};
const GCOG=cogGeo(12,.22,5),GBIG=cogGeo(18,.20,6),GHUB=new T.TorusGeometry(.215,.07,8,24),GSPARK=new T.BoxGeometry(1,.09,.09),GBOLT=new T.CylinderGeometry(.5,.5,.55,6),GPLATE=new T.BoxGeometry(1,.16,.62);
function cog(s,o={}){const g=new T.Group(),m=new T.Mesh(o.big?GBIG:GCOG,o.iron?MIRON:MBRASS),h=new T.Mesh(GHUB,o.iron?MBRASS:MJADE);m.castShadow=true;g.add(m,h);if(o.big){for(const z of[-.12,.12]){const r=new T.Mesh(GHUB,MIRON);r.scale.set(2.05,2.05,.8);r.position.z=z;g.add(r)}}g.scale.setScalar(s);return g}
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
    if(k==='down'){const hd=()=>bone('Head',.05,.1,0);if(n<4){sparks(bone('Spine02',.02,.05,0),4-n,1.4);steam(vent,1,.3,{life:.6})}else if(n===4){sparks(hd(),9,1.9);sparks(bone('Spine02',.02,.05,0),5,1.5);steam(hd,5,.45,{v:V(0,.9,0),life:1.1});shake(.03)}else if(n===5){for(const s of'LR')dust(bone(s+'_Foot').setY(.04),4,.32,.5);steam(vent,3,.34,{life:.9})}else{sparks(hd(),4,1.1);steam(hd,1,.3,{v:V(0,.6,0),life:.9})}}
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
  // Cogblast: a cog goes up into the sky, and a wheel as tall as a house comes down in the middle of their row
  function skyward(){muzzle(1);const u=tipDir(),m=cog(.20),a=tipAt(.12);let w=0;add(m,(f,dt)=>{w+=dt*50;m.position.copy(a).addScaledVector(u,f.t*15);wheel(m,u,w);steam(m.position.clone(),1,.3,{v:V(0,-.4,0),life:.4});return f.t<.42});
    const zs=FOES.map(Q=>Q.at(0).z),z0=(Math.min(...zs)+Math.max(...zs))/2,c=V(FOES.reduce((s,Q)=>s+Q.at(0).x,0)/FOES.length,0,z0),half=(Math.max(...zs)-Math.min(...zs))/2;
    // between two of them it stands turned a little, so its teeth show. If someone is right in the middle, it lands across, just in front of him
    const mid=FOES.find(Q=>Math.abs(Q.at(0).z-z0)<.5);if(mid)c.x=mid.at(0).x-.62-(mid.w||0);later(.34,()=>wheelfall(c,half,mid?1.25:.55))}
  function wheelfall(c,half,yaw){const R=1.02,m=cog(R,{big:1}),T0=.44,L=1.5;let hit=0,w=0,tk=0;const pv=new T.Group();pv.add(m);m.rotation.x=0;
    // it falls standing up, like a saw, and cuts into the floor between them
    pv.position.copy(c);add(pv,(f,dt)=>{const t=f.t,k=Math.min(1,t/T0),y=6.8*(1-k*k)+R*.80,slow=t<T0?26:26*Math.exp(-(t-T0)*2.4);w-=dt*slow;const sink=sstep(t,1.12,L);pv.position.y=y-sink*2.1;pv.rotation.y=yaw+.12*Math.sin(t*2);pv.rotation.x=t>T0?.10*Math.sin((t-T0)*15)*Math.exp(-(t-T0)*3.5):0;m.rotation.z=w;
      if(!hit&&k>=1){hit=1;const p=c.clone().setY(.1);shake(.16);halo(p.clone().setY(.6),3.2,.26,0xffc27a);sparks(p,34,5,{size:.16,life:.6,up:1.1});dust(p,16,.8,1.7);parts(p.clone().setY(.4),14,3.2,{size:.075});for(let i=0;i<5;i++)later(i*.05,()=>steam(p.clone().add(V(rnd(.5),0,rnd(1.4))),2,.8,{v:V(0,1.8,0),life:.9}));
        // the shock reaches all of them at the same moment
        for(const F of FOES){hitFoe();sparks(F.at(.6),7,2.6);halo(F.at(.7),.9,.18,0xffd08a)}
        for(const s of[-1,1])roll(c,s,half,yaw);}
      if(hit&&t<1.12){tk+=dt;while(tk>.016){tk-=.016;sparks(c.clone().setY(.06).add(V(-.3+rnd(.3),0,rnd(.1))),1,4.2,{dir:Math.PI,fan:.7,up:1.1,size:.13})}}
      return t<L})}
  // two smaller wheels break loose and roll away along the row
  function roll(c,s,half,yaw){const m=cog(.30,{iron:s<0}),pv=new T.Group();pv.add(m);let w=0,z=0,v=5.4,tk=0;pv.rotation.y=-Math.PI/2;add(pv,(f,dt)=>{v*=1-1.1*dt;z+=v*dt;w+=v*dt/.29;const k=f.t/1.15,hop=Math.abs(Math.sin(f.t*9))*.16*Math.exp(-f.t*3);pv.position.set(c.x-(yaw>1?.35:.75)-.25*f.t,.28+hop,c.z+s*(.35+z));m.rotation.z=s*w;m.rotation.x=.12*Math.sin(f.t*8);pv.scale.setScalar(Math.max(.001,Math.min(1,f.t*9,(1-k)/.2)));tk+=dt;while(tk>.04){tk-=.04;sparks(pv.position.clone().setY(.03),1,1.6)}return k<1&&z<half+1.6})}
  return{beat,tick}};
