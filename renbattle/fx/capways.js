/* How the camp captains come in and get home, each with something of his own instead of a plain run (the bar is Brontos: Albert, Dec 24, 2026).
   realm-arenafx.js (fxOwnWay, fxRunIn) asks for it by CAP_WAY in realm-captains.js. It works like the ways in monsters.js, whose tools it uses. His clips are in
   models/cap_<name>.glb. All of them keep their eyes on the team, stay in sight and stand upright; when one falls on the way, live-fx.js sets him down at home. */
import {T,V,rnd,canvasTex,onFloor,EO,clamp,sstep} from '../live-fx.js';
import captains from './captains.js';
import monsters from './monsters.js';
import {ribbon} from './ribbon.js';
export const SKILLS=[],GLOW=0xffe0a0;
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,soft=k=>k*k*(3-2*k);
// off quickly, an even middle, and a calm end: how far after a part k of the time
// pulled by something: he picks up speed, an even middle, a short stop
const pull=k=>{k=clamp(k,0,1);return k<.3?k*k/.468:k>.86?1-(1-k)**2/.2184:(k-.15)/.78};
const ride=k=>{k=clamp(k,0,1);return k*k*(3-2*k)*.7+k*.3};

/* ---------- a wave that rolls: x is the way it goes, one high, one long, one wide on each side ---------- */
const PROF=new T.CatmullRomCurve3([[-1.5,0],[-1.05,.13],[-.6,.42],[-.2,.8],[.12,.98],[.42,.95],[.62,.76],[.6,.58],[.46,.62],[.34,.5],[.34,.22],[.5,0]].map(([x,y])=>V(x,y,0)),false,'centripetal'),NU=26,NV=22;
const wave=(C,o)=>{const S=PROF.getPoints(NU),n=(NU+1)*(NV+1),pos=new Float32Array(n*3),col=new Float32Array(n*3),ix=[],g=new T.BufferGeometry(),K=C.map(c=>new T.Color(c)),q=new T.Color();
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j;ix.push(a,a+1,a+NV+1,a+1,a+NV+2,a+NV+1)}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...o}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  // t: seconds. It is lower toward both ends, its edge swings, and light streaks climb its back toward the lip
  return{m,g,set(t){for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const a=(i*(NV+1)+j)*3,z=j/NV*2-1,P=S[i],e=Math.pow(Math.max(0,1-z*z),.55),w=1+.09*Math.sin(z*5+t*5)+.06*Math.sin(z*9-t*7),y=P.y*e*w,back=P.x<.1&&i<NU*.5;
      pos[a]=P.x*(.45+.55*e)-.28*z*z+.03*Math.sin(z*7+t*6)*P.y;pos[a+1]=y;pos[a+2]=z*(1-.12*P.y);
      const s=back?Math.sin(z*11+2.2*Math.sin(P.x*3+z*2)+.6)*.5+.5:0,f=clamp(P.y*.95+(back?.3*(s>.78?1:0)*P.y:0),0,1)*(.55+.45*e),k=f*(K.length-1),b=Math.min(K.length-2,k|0);q.copy(K[b]).lerp(K[b+1],k-b);col[a]=q.r;col[a+1]=q.g;col[a+2]=q.b}
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals()}}};
// the light of the lantern people, white hot, in the middle, at the edge
const LAMPS={g:['#fff3c4','#ffc24a','#e8871a'],e:['#ffe6a8','#ff8a34','#d0380c'],t:['#e6fdff','#4fdce6','#0f86b8'],l:['#fffbe6','#ffe08a','#d99a1e'],d:['#f2e4ff','#bd86ff','#6a2cc0'],s:['#ffffff','#a8e4ff','#4c97d8'],a:['#fff0c8','#ffb45a','#c8681a']};
const SLIME=['#1b5222','#3f9a2e','#6fc044','#a6dc78'],SNOW=['#c4dbee','#d6e7f5','#ebf5fd','#ffffff'],WATER=['#0f5f8c','#1f8fb8','#4fc3dc','#aeeaf2','#f4fdff'];

/* ---------- running slag and wet floor: bands on the ground ---------- */
const band=(L,f)=>{const t=canvasTex(128,(x,n)=>{x.clearRect(0,0,n,n);const w=(a,y)=>a+3*Math.sin(y/n*TAU*2)+2*Math.sin(y/n*TAU*5+1);for(const[a,c]of L){x.fillStyle=c;x.beginPath();for(let y=0;y<=n;y+=2)x.lineTo(w(a,y),y);for(let y=n;y>=0;y-=2)x.lineTo(n-w(a,y+40),y);x.fill()}f(x,n)});t.wrapT=T.RepeatWrapping;return t};
const TSLAG=band([[4,'#33130f'],[11,'#8c1f0a'],[18,'#e0480f'],[30,'#ff8a1c'],[46,'#ffc848']],(x,n)=>{for(let i=0;i<15;i++){const u=22+(i*37%84),v=i*53%n,z=5+i*7%8;for(const d of[-n,0,n]){x.fillStyle=i%3?'#3a1510':'#5c2018';x.beginPath();for(let j=0;j<6;j++){const b=j/6*TAU+i;x.lineTo(u+Math.cos(b)*z*(1+.3*Math.sin(j*2.3+i)),v+d+Math.sin(b)*z*.8)}x.fill()}}});
const TWET=band([[6,'#f2fcff'],[16,'#7fd4e6'],[24,'#2b9fc2'],[40,'#1a7fa6']],x=>{x.lineCap='round';x.strokeStyle='rgba(180,236,246,.8)';x.lineWidth=3;for(const[u,v,l]of[[50,10,22],[74,48,26],[58,88,20]]){x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+7,v+l/2,u,v+l);x.stroke()}});
const TICE=band([[4,'#f4fbff'],[13,'#cdeaf9'],[22,'#9fd3f0'],[42,'#b8e2f6']],x=>{x.lineCap='round';for(const[u,v,U,W,c,w]of[[34,6,60,58,'#eefaff',3],[88,40,62,96,'#eefaff',3],[48,78,40,118,'#6fb4dc',2],[76,10,90,34,'#6fb4dc',2],[70,70,84,112,'#f8fdff',4]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo((u+U)/2+5,(v+W)/2,U,W);x.stroke()}});
// the rail the Sentinel's plate runs in: a brass edge on both sides of a dark slot, with a rivet here and there
const TRAIL=canvasTex(128,(x,n)=>{x.clearRect(0,0,n,n);for(const[a,c]of[[30,'#7d5514'],[34,'#d9a93a'],[44,'#8a6018'],[49,'#2a1a14']]){x.fillStyle=c;x.fillRect(a,0,n-2*a,n)}x.fillStyle='#f3d273';for(const u of[39,n-39])for(const v of[32,96]){x.beginPath();x.arc(u,v,4,0,TAU);x.fill()}});TRAIL.wrapT=T.RepeatWrapping;
const MICE=onFloor(new T.MeshBasicMaterial({map:TICE,side:T.DoubleSide})),MRAIL=onFloor(new T.MeshBasicMaterial({map:TRAIL,side:T.DoubleSide})),MSLAG=onFloor(new T.MeshBasicMaterial({map:TSLAG,side:T.DoubleSide})),MWET=onFloor(new T.MeshBasicMaterial({map:TWET,side:T.DoubleSide}));

// the bandit as a shadow on the floor, its head to the right: long body, two round ears, a trailing cape
const TSHADE=canvasTex(256,(x,n)=>{x.clearRect(0,0,n,n);for(const[k,c]of[[1,'rgba(74,44,92,.55)'],[.88,'rgba(34,20,46,.92)']]){x.save();x.translate(128,128);x.scale(k,k);x.fillStyle=c;x.beginPath();x.moveTo(104,0);x.bezierCurveTo(100,-24,84,-34,70,-34);x.bezierCurveTo(66,-54,44,-54,46,-34);x.bezierCurveTo(10,-52,-40,-60,-112,-46);x.quadraticCurveTo(-78,-32,-96,-20);x.quadraticCurveTo(-74,-10,-120,2);x.quadraticCurveTo(-76,12,-98,26);x.quadraticCurveTo(-78,34,-108,48);x.bezierCurveTo(-40,60,10,52,46,34);x.bezierCurveTo(44,54,66,54,70,34);x.bezierCurveTo(84,34,100,24,104,0);x.fill();x.restore()}
  x.fillStyle='#ffc24a';for(const g of[-1,1]){x.beginPath();x.ellipse(198,128+g*15,13,7,g*.35,0,TAU);x.fill()}});
const MSHADE=onFloor(new T.MeshBasicMaterial({map:TSHADE,side:T.DoubleSide})),GSHADE=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),SMOKE=['#6a5580','#3a2a4c'],SMOKE2=['#8d7aa0','#584470'];

/* ---------- pieces ---------- */
const flat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),MDROP=flat('#8adbec',{roughness:.3}),MIVORY=flat('#fbf3dc',{side:T.DoubleSide}),MBLUE=flat('#2a4fc0',{side:T.DoubleSide});
// ice, snow, brass sparks, and what is left of a ghost's shield
const GLEAVES=new T.BoxGeometry(.812,.012,1.052).translate(.01,0,0),MLEAVES=flat('#c2a876');
const MSHARD=flat('#c4e8fb',{roughness:.25,flatShading:true}),MSNOW=flat('#f4faff'),MBRASS=flat('#f2c64e',{emissive:'#c98a1e',emissiveIntensity:.6}),MGHOST=flat('#b79fdc',{emissive:'#6a4ab0',emissiveIntensity:.5});
const GCOIN=new T.CylinderGeometry(.5,.5,.12,14),MCOIN=flat('#f0bc3c',{roughness:.35,metalness:.25,emissive:'#a86e14',emissiveIntensity:.45});
// Briar's brown vines, as he wears them
const BARK=canvasTex(64,(x,n)=>{x.fillStyle='#7a5138';x.fillRect(0,0,n,n);for(let i=0;i<16;i++){const u=Math.random()*n;x.strokeStyle=i%3?'rgba(62,36,22,.55)':'rgba(166,118,82,.55)';x.lineWidth=2+Math.random()*3;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+rnd(12),n*.3,u+rnd(12),n*.6,u,n);x.stroke()}});BARK.wrapS=BARK.wrapT=T.RepeatWrapping;const MVINE=flat('#ffffff',{map:BARK});
// Pinchworth's chain: links of dark iron
const GLINK=new T.TorusGeometry(.052,.017,6,12).scale(1.45,1,1),MIRON=flat('#6a6672',{roughness:.5,metalness:.3});
// Glint's slab: a plate broken out of the quarry floor, its top flat, its edges rough, crystals in its rim
const GFOAM=new T.IcosahedronGeometry(1,2);
const GSLAB=(()=>{const N=11,R=Array.from({length:N},(_,i)=>.86+.2*Math.sin(i*2.7)*Math.cos(i*1.3)),P=[],a=(i,r,y)=>{const w=i%N/N*TAU;return[Math.cos(w)*R[i%N]*r*1.12,y+.02*Math.sin(i%N*3.1),Math.sin(w)*R[i%N]*r]};for(let i=0;i<N;i++){const t=a(i,.9,0),t2=a(i+1,.9,0),e=a(i,1,-.07),e2=a(i+1,1,-.07),b=a(i,.72,-.26),b2=a(i+1,.72,-.26);P.push([0,.015,0],t2,t,t,t2,e2,t,e2,e,e,e2,b2,e,b2,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();return g})(),MSLAB=flat('#a98f66',{flatShading:true,side:T.DoubleSide});
// Shrill's notes: a round head, a stem and a flag, or two heads under one bar. Gold like his collar
const MNOTE=flat('#f2c64e',{roughness:.35,metalness:.25,emissive:'#a8761e',emissiveIntensity:.45}),GHEAD=new T.SphereGeometry(.15,16,12).scale(1.25,.85,.8).rotateZ(.35),GSTEM=new T.CylinderGeometry(.026,.026,.56,8).translate(.15,.3,0),GBAR=new T.BoxGeometry(.46,.1,.07).translate(.36,.56,0),
  GFLAG=new T.ExtrudeGeometry((()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.05,-.12,.2,-.2);s.quadraticCurveTo(.25,-.3,.16,-.42);s.quadraticCurveTo(.17,-.28,0,-.2);return s})(),{depth:.05,bevelEnabled:false}).translate(.16,.58,-.025);
const note=two=>{const g=new T.Group(),put=(G,x=0,y=0)=>{const m=new T.Mesh(G,MNOTE);m.position.set(x,y,0);m.castShadow=true;g.add(m)};put(GHEAD);put(GSTEM);if(two){put(GHEAD,.42,.04);put(GSTEM,.42);put(GBAR)}else put(GFLAG);return g};

export default E=>{const{MATES,add,later,HOME,HOMEZ,put,squash,shake,heat,clip,seek,bone}=E,I=MATES[0],h=V(HOME,0,HOMEZ),K=captains(E),M=monsters(E),{go,start,bits,dust,blaze,puff,rope,soil,GLEAF,MLEAF,MFIRE,GDROP,GROCK,GPAGE,MPAPER,MSOIL,puffTex}=M.tools;
  const rock=(p,n,r,s=.045,up=1.7)=>bits(p,n,GROCK,MSOIL[r]||MSOIL.g,s,1,up),drops=(p,n,mat=MDROP,s=.06,out=1.1,up=1.9)=>bits(p,n,GDROP,mat,s,out,up),leaves=(p,n,geo=GLEAF,mat=MLEAF,s=.14)=>bits(p,n,geo,mat,s,1.1,1.6,2.3,{drag:2,tall:.6,life:1.4});
  // something that carries him: if he is beaten on the way, it sinks into the ground at once
  const prop=(o,f)=>{let z=0;add(o,(q,dt)=>{if(!E.dead())return f(q,dt);z+=dt;o.position.y-=dt*(1+z*12);return z<.3})};
  // a short settling after he has come down, z seconds ago
  const land=(z,k=.07)=>{if(z>0){const b=k*Math.exp(-9*z)*Math.sin(z*24);squash(1+b*.5,1-b,1+b*.5,0)}};
  // the bandit's smoke: round clouds that roll out along the floor and up
  const smoke=(p,n,size)=>{for(let i=0;i<n;i++){const g=i/n*TAU+rnd(.3),o=i%3?.62:.2;puff(p.clone().add(V(Math.cos(g)*o*.35,rr(.1,i%3?.4:I.h*.75),Math.sin(g)*o*.35)),size*rr(.75,1.15),puffTex(...(i%2?SMOKE:SMOKE2)),rr(.55,.85),V(Math.cos(g)*o,rr(.25,.8),Math.sin(g)*o),.92)}};
  // someone who rides a wave home. UP: it lifts him, OFF: it sets him down
  // foam along the foot of a wave W, all the way round, in uneven heaps; it hides where the wave meets the floor. k: how much of it there is
  // heap: so many more lie all over its back
  function foam(W,L,c,heap=0){const N=84+heap,m=new T.InstancedMesh(heap?GROCK[1]:GFOAM,flat(c,heap?{roughness:1,emissive:'#7fb0e0',emissiveIntensity:.3}:{roughness:.55}),N),x=W.g.attributes.position,F=Array.from({length:N},(_,i)=>{if(i>=84)return{on:1,row:rr(1,NU*.62)|0,z:rr(.06,.94),r:i%4?rr(.05,.1):rr(.13,.2),a:rr(0,TAU),v:rr(2,5),out:0,sx:rr(.9,1.3),up:-.35};const b=i<54;return{row:b?0:NU,z:b?rr(.02,.98):rr(.04,.96),r:rr(.05,.09)+(i%5?0:rr(.03,.07)),a:rr(0,TAU),v:rr(4,8),out:rr(-.05,.1)*(b?-1:1),sx:rr(1,1.7),up:rr(0,.5)}}),o=new T.Object3D(),v=V(),w=V();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    return{m,set(t,k){W.m.updateMatrix();w.set(1,0,0).applyQuaternion(W.m.quaternion);F.forEach((e,i)=>{const y=clamp(e.z,0,1)*NV,j=Math.min(NV-1,y|0),u=y-j,n=e.row*(NV+1)+j;v.set(mix(x.getX(n),x.getX(n+1),u),e.on?x.getY(n):0,mix(x.getZ(n),x.getZ(n+1),u)).applyMatrix4(W.m.matrix).addScaledVector(w,e.out);const s=e.r*L*Math.min(1,k*1.4)*(1+.28*Math.sin(e.a+t*e.v))+1e-4;o.position.set(v.x,(e.on?v.y:0)+s*e.up,v.z);o.scale.set(s*e.sx,s*.8,s*1.2);o.rotation.y=e.a;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true},end(){m.material.dispose();m.dispose()}}}
  function surf(r,o){const{p,d,f,s,a}=start(),UP=.3,OFF=1.3,END=1.72,W=wave(o.col,o.mat),H=o.high,L=o.wide,S=foam(W,L,o.foam,o.heap),yaw=Math.atan2(-f.z,f.x),way=t=>ride((t-UP*.6)/(OFF-UP*.6)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,.1*Math.sin(k*TAU)*Math.sin(Math.PI*k));clip(o.clip,.22);
    const high=t=>EO(clamp((t-.04)/UP,0,1))*(1-sstep(t,OFF-.04,OFF+.26));
    // it goes on a little, breaks behind his place and runs out
    prop(W.m,q=>{const t=q.t,k=high(t),on=t>OFF?.5*EO(clamp((t-OFF)/.4,0,1)):0;W.m.visible=k>.01;W.m.position.copy(at(way(t))).addScaledVector(f,.16+on);W.m.rotation.y=yaw;W.m.scale.set(.62*L*(1+.25*(1-k)),Math.max(.001,H*k*(1+.04*Math.sin(t*9))),L*(.7+.3*k)*(1+.25*sstep(t,OFF,OFF+.3)));W.set(t);S.set(t,k);if(t>OFF+.28){S.gone=true;W.g.dispose();W.m.material.dispose();return false}return true});prop(S.m,()=>{if(S.gone)S.end();return!S.gone});
    o.begin(p);let next=.25,n=0;later(OFF+.02,()=>{if(!E.dead())o.end(h)});
    go(t=>{const k=way(t),q=at(k),e=high(t),z=t-OFF-.2;put(q.x,q.z,a*(1-soft(k)));I.lift(0,H*.86*e+.03*e*Math.sin(t*9),0,.06*Math.sin(t*5)*e);if(t>next&&t<OFF-.05){next=t+.09;o.trail(q,f,s,n++)}if(z>0)land(z,.05);return t<END},.3)}
  // something flat that carries him home. o.make(): it lies on the floor, long toward +x, the way it goes. GO: it sets out, OFF: he is there, high: how high his feet stand on it, bend: how wide it swings
  function board(r,o){const{p,d,f,s,a}=start(),{GO=.36,OFF=1.32,high,bend=0,bob=0}=o,END=OFF+.42,yaw=Math.atan2(-f.z,f.x),B=o.make(),way=t=>ride((t-GO)/(OFF-GO)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,bend*Math.sin(k*TAU)*Math.sin(Math.PI*k)),up=t=>EO(clamp((t-GO+.2)/.2,0,1))*(1-sstep(t,OFF,OFF+.24));
    const on=t=>high*up(t)+bob*Math.sin(t*6.5)*up(t)*sstep(t,GO,GO+.2);B.rotation.order='YXZ';if(o.clip)clip(o.clip,.2);
    prop(B,q=>{const t=q.t,k=way(t),e=up(t),z=at(k),v=(at(Math.min(1,k+.02)).sub(at(Math.max(0,k-.02))).dot(s))/.04*(k>0&&k<1?1:0),lean=clamp(v*.22,-.3,.3);B.visible=t>GO-.2;B.position.copy(z).setY(on(t)-.45*(1-e));B.rotation.set(-lean*(o.bank||0),yaw-lean*.5,(o.nose||0)*e*(1-sstep(t,OFF-.2,OFF)));B.scale.setScalar(.35+.65*EO(clamp((t-GO+.2)/.16,0,1)));if(o.move)o.move(B,t);return t<OFF+.26});
    if(o.lay)o.lay(p,at);later(GO-.18,()=>o.begin(p,f));later(OFF+.04,()=>{if(!E.dead())o.end(h)});let next=GO+.05,n=0,rest=0;
    go(t=>{const k=way(t),q=at(k);if(o.seek)seek(o.seek(t));put(q.x,q.z,a*(1-soft(k)));I.lift(0,on(t),0,.05*Math.sin(k*TAU)*(o.bank||0));if(t>next&&t<OFF-.04){next=t+.055;o.trail(q,f,s,n++)}if(t>OFF+.06&&!o.seek&&!rest){rest=1;clip('idle',.32)}land(t-OFF-.2,.04);return t<END},.3)}
  // a long shape of the captains (one high, or a book), laid flat with its foot or its end ahead
  // its upper side is at height 0. The book is thinner than those that fall, and one sees its single pages
  const lay=(k,z,face)=>{const m=K.thing(k,z),g=new T.Group();if(face){m.position.y=-.05*z;m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0)));m.position.x=z*.5}else{for(let i=0;i<5;i++){const l=new T.Mesh(GLEAVES,MLEAVES);l.position.y=-.12+i*.06;m.add(l)}m.scale.y=z*.62;m.position.y=-.2125*z*.62;m.rotation.y=Math.PI/2}g.add(m);return g};
  // someone who leaps home. GO: he leaves the ground, LAND: he is down, up: how high
  function leap(GO,LAND,END,up,o){const{p,d,s,a}=start();clip(o.clip,.12);
    later(GO,()=>o.off(p));later(LAND,()=>o.down(h));let next=GO;
    go(t=>{const u=clamp((t-GO)/(LAND-GO),0,1),e=mix(u,soft(u),.5),q=p.clone().addScaledVector(d,e),y=4*u*(1-u)*up;seek(o.at(t));put(q.x,q.z,a*(1-soft(u)));I.lift(0,y,0);if(o.air&&u>0&&u<.85&&t>next){next=t+.07;o.air(q.setY(y+I.h*.4),s)}land(t-LAND);return t<END},.3)}
  return{
    /* ---------- on the way in ----------
       what: his way in, r: the land, time: how long it takes. With every step (when his clip begins anew) something happens under him */
    rush(what,r,time){let was=9,next=0,n=0;const fire=MFIRE.e,X={
        roll:[q=>{dust(q,4,soil(r),.38,.8);rock(q,2,r)},.07,()=>M.tools.flame(bone('pHead'),rr(.12,.2),LAMPS[r]||LAMPS.g,.28,V(0,.3,0),rnd(.5),true)],
        hop:[q=>{K.pour(q,'slime',.26,.16,3);dust(q,3,soil(r),.3,.6)}],
        gallop:[r==='e'?q=>{for(const w of['R_Claw','L_Claw'])blaze(bone(w).setY(.02),rr(.34,.46),fire,.5);dust(q,3,soil(r),.36,.7)}:q=>{dust(q,5,soil(r),.42,.9);rock(q,3,r);leaves(q.clone().setY(I.h*.6),3)}],
        // the mace plows the ground
        drag:[q=>dust(q,3,soil(r),.36,.7),.045,()=>{const w=bone('R_Claw').setY(.03);rock(w,2,r,.05,1.5);if(n%2)dust(w,1,soil(r),.36,.5)}],
        steam:[q=>{dust(q,5,soil(r),.42,.9);rock(q,3,r);shake(.045)},.06,()=>{const w=bone('pTop').setY(I.h*.95);puff(w.add(V(-.18,0,rnd(.24))),rr(.3,.44),puffTex('#8a817c','#4c4441'),.55,V(-.5,.75,rnd(.3)),.8)}],
        swoop:[null,.05,()=>{const w=bone(n%2?'R_Claw':'L_Claw');blaze(w,rr(.16,.26),fire,.32,V(0,-.2,rnd(.4)))}],
        sidle:[null,.055,q=>{drops(q.clone().add(V(rnd(.6),.04,n%2?.3:-.3)),2,MDROP,.05,1,1.5);if(n%3===0)dust(q,2,soil(r),.32,.6)}],
        dash:[q=>drops(q,5),.05,q=>{const g=n%2?1:-1;drops(q.clone().add(V(.15,.05,g*.24)),2,MDROP,.055,.9,1.5)}],
        tote:[q=>{dust(q,5,soil(r),.42,.9);rock(q,4,r);shake(.045)}],
        skim:[null,.13,()=>{const w=bone('pTrunk'),g=note(n%2);g.scale.setScalar(.01);const v=V(-.5,.5,rnd(.7));w.z+=rnd(.4);add(g,(e,dt)=>{w.addScaledVector(v,dt);g.position.copy(w);g.rotation.set(0,Math.PI/2+.4*Math.sin(e.t*6),.25*Math.sin(e.t*7));g.scale.setScalar(.5*Math.max(.01,Math.min(1,e.t*9)*clamp((.7-e.t)*4,0,1)));return e.t<.7})}],
        // the knight behind his shield, the walrus with his tusks down, the old giant, the ram
        charge:[q=>{dust(q,4,soil(r),.38,.8);rock(q,3,r);shake(.03)}],
        stampede:[q=>{dust(q,6,soil(r),.46,1);bits(q,4,GROCK,MSNOW,.05,1.2,1.8);shake(.05)}],
        lumber:[q=>{dust(q,6,soil(r),.46,1);bits(q,4,GROCK,MSNOW,.055,1.1,1.7);shake(.045)}],
        hunt:[q=>{dust(q,4,soil(r),.42,.9);bits(q,4,GROCK,MSNOW,.045,1.2,1.9)},.05,q=>bits(q.clone().setY(.08),1,GROCK,MSNOW,.045,.9,1.7)],
        stride:[q=>{dust(q,5,soil(r),.42,.9);bits(q.clone().setY(I.h*.5),2,GPAGE,MPAPER,.16,1,1.4,2.3,{drag:2,life:1.2});shake(.045)}],
        inch:[q=>dust(q,4,soil(r),.38,.8),.11,q=>bits(q.clone().setY(.2),1,GPAGE,MPAPER,.17,.7,1.5,2.3,{drag:2,life:1.2,light:1})],
        joust:[q=>{dust(q,3,soil(r),.34,.7);rock(q,2,r);shake(.03)}],
        lance:[null,.07,()=>bits(bone(n%2?'pR_W2':'pL_W2'),1,GLEAF,MIVORY,.13,.4,.3,1.7,{drag:1.8,life:1.4,light:1})]}[what];
      if(!X)return;add(new T.Object3D(),e=>{const q=E.here().p.setY(0),c=E.clock();if(e.t>.1&&c<was&&X[0])X[0](q);was=c;if(X[1]&&e.t>.12&&e.t>next){next=e.t+X[1];n++;X[2](q)}return e.t<time&&!E.dead()})},

    /* The Lampkeeper: he bounces off whoever he bumped, tumbles home through the air as a ball, touches down once and pops back onto his feet */
    rebound(r){const{p,d,a}=start(),DOWN=.72,LAND=1,END=1.62,K1=.84,C=LAMPS[r]||LAMPS.g,N=2;clip('roll',.06);seek(.46);let next=.04,up=0;
      const hop=q=>{dust(q,6,soil(r),.42,1);rock(q,4,r,.045,1.7);for(let i=0;i<3;i++)M.tools.flame(bone('pHead'),rr(.16,.24),C,.34,V(rnd(1.2),1.1,rnd(1.2)))};later(DOWN,()=>{hop(p.clone().addScaledVector(d,K1));shake(.05)});later(LAND,()=>hop(h));
      go(t=>{const u=clamp(t/DOWN,0,1),w=clamp((t-DOWN)/(LAND-DOWN),0,1),k=t<DOWN?K1*u:mix(K1,1,w),y=t<DOWN?4*u*(1-u)*(.62+.1*d.length()):4*w*(1-w)*.24,q=p.clone().addScaledVector(d,k),z=t-LAND;
        // two turns backward on the way; then the end of his blow, where he comes out of the ball
        if(z<0)seek((N-Math.min(1,t/LAND)*N)*.5%.5);else{if(!up){up=1;clip('bump',.1)}seek(Math.min(1.79,1.13+z*1.08))}
        put(q.x,q.z,a*(1-soft(k)));I.lift(0,y,0);if(t>next&&z<-.1){next=t+.05;M.tools.flame(bone('pHead'),rr(.13,.22),C,.3,V(0,.3,0),rnd(.5),true)}
        land(z,.08);return t<END},.3)},
    /* Puddle: a swell of pond slime comes up under him and carries him home */
    pond(r){surf(r,{clip:'surf',col:SLIME,mat:{roughness:.32},foam:'#7fd63e',high:.52,wide:.86,begin(p){K.pour(p,'slime',.62,.3,7);dust(p,5,soil(r),.4,.8)},trail(q,f,s,n){if(n%2)K.pour(q.clone().addScaledVector(f,-.42).addScaledVector(s,rnd(.3)),'slime',rr(.2,.3),.12,2);K.bits(q.clone().addScaledVector(f,.55).setY(.5),1,()=>K.drop('slime',rr(.03,.06)),1.2)},
      end(p){K.pour(p,'slime',.8,.34,10);shake(.06)}})},
    /* Ness: he rides his own wave home like a surfer */
    surf(r){surf(r,{clip:'surf',col:WATER,mat:{roughness:.28},foam:'#eefbff',high:.62,wide:1,begin(p){drops(p,12);dust(p,5,soil(r),.4,.8)},trail(q,f,s,n){drops(q.clone().addScaledVector(f,.5).addScaledVector(s,rnd(1.2)).setY(.6),2,MDROP,.05,.7,1.2);drops(q.clone().addScaledVector(f,-.5).addScaledVector(s,n%2?.4:-.4),1,MDROP,.05,.6,1.1)},
      end(p){drops(p.clone().setY(.2),16,MDROP,.07,1.7,2.3);shake(.06)}});
      const p=E.here().p.setY(0),d=h.clone().sub(p),w=ribbon([p.clone(),p.clone().addScaledVector(d,.33).add(V(0,0,.05)),p.clone().addScaledVector(d,.66).add(V(0,0,-.05)),h.clone()],.4,MWET);add(w.m,q=>{const a=sstep(q.t,1,2),b=ride((q.t-.2)/1.1);w.set(Math.min(.985,a),Math.max(.012,b));if(a>=1){w.g.dispose();return false}return true})},
    /* Mossback: one long bound home, leaves flying, and he lands on his knuckles */
    bound(r){leap(.3,.98,1.5,1.05,{clip:'bound',at:t=>t<.3?t:t<.98?t+.02:Math.min(1.68,t+.02),off(p){dust(p,8,soil(r),.5,1.1);rock(p,8,r,.055,2);leaves(p.clone().setY(I.h*.5),10);shake(.05)},air(q){leaves(q,2)},down(p){dust(p,10,soil(r),.55,1.4);rock(p,10,r,.06,2.1);leaves(p.clone().setY(I.h*.5),12);shake(.12)}})},
    /* Briar: his vines shoot over the ground past his place, take hold and pull him home, his heels plowing the earth */
    vines(r){const{p,d,f,s,a}=start(),HOLD=.36,OFF=1.22,END=1.6,way=t=>pull((t-HOLD)/(OFF-HOLD));clip('hauled',.2);
      // each of them from a place on him to one in the ground
      [['pR_Arm',-1.25,.5],['pL_Arm',1.25,.5],['pTop',.12,1.15]].forEach(([b,x,far],i)=>{const g=h.clone().addScaledVector(s,x*.75).addScaledVector(f,far),R=rope(.07,MVINE),N=11,T0=i*.04;
        prop(R.m,q=>{const t=q.t-T0,o=bone(b).addScaledVector(f,.06),e=EO(clamp(t/(HOLD-.06),0,1)),back=sstep(q.t,OFF+.02,OFF+.3),tip=o.clone().lerp(g,Math.max(.03,e)).setY(mix(o.y,-.05,e)+.75*Math.sin(Math.PI*e)*(1-e*.6)),taut=sstep(q.t,HOLD-.02,HOLD+.1),root=o.clone().lerp(g,back).setY(o.y*(1-back)-.12*back);
          R.set(u=>{const c=root.clone().lerp(tip,u),y=Math.sin(Math.PI*u);c.y+=y*((1-taut)*.22*Math.sin(u*9+t*14)-.1*taut*(1-back))+.02*y*taut*Math.sin(u*20+t*40);c.addScaledVector(s,y*.12*(1-taut)*Math.sin(u*7+t*11+i));return c});if(back>=1){R.g.dispose();return false}return true});
        later(HOLD-.03+T0,()=>{rock(g,5,r,.05,1.8);dust(g,4,soil(r),.36,.7)});later(OFF+.16,()=>{rock(g,3,r);dust(g,2,soil(r),.3,.5)})});
      later(HOLD,()=>{shake(.06);dust(p,6,soil(r),.42,.9)});later(OFF-.02,()=>{dust(h,9,soil(r),.5,1.1);rock(h,7,r,.05,1.9);shake(.07)});let next=HOLD+.03,n=0;
      go(t=>{const k=way(t),q=p.clone().addScaledVector(d,k),on=sstep(t,HOLD,HOLD+.08)*(1-sstep(t,OFF-.1,OFF));put(q.x,q.z,a*(1-soft(k)));I.lift(0,0,0,.03*Math.sin(t*22)*on);if(t>next&&t<OFF-.03){next=t+.05;const w=q.clone().addScaledVector(s,n++%2?.2:-.2).addScaledVector(f,-.12);rock(w,2,r,.05,1.6);dust(w,1,soil(r),.36,.5)}
        if(t>OFF+.02&&!go.up){go.up=1;clip('idle',.3)}land(t-OFF,.05);return t<END},.3);go.up=0},
    /* Cinderpaw: he bounds home in a curve on burning paws, like a wolf */
    paws(r){let n=0;M.gallop(r,{run:['gallop',.27,.44],trot:['run',.25,.5],step:(q,k)=>{for(const w of n++%2?['R_Claw','pL_Foot']:['L_Claw','pR_Foot'])blaze(bone(w).setY(.02),rr(.3,.5)*(k>2?1:.75),MFIRE.e,rr(.5,.7));dust(q,2,soil(r),.32,.7)}})},
    /* Slagtooth: slag runs out from under him in a glowing stream, and he slides home on it */
    slag(r){const{p,d,f,s,a}=start(),GO=.22,OFF=1.26,END=1.68,way=t=>ride((t-GO)/(OFF-GO)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,.12*Math.sin(k*TAU)),R=ribbon([p.clone().addScaledVector(f,-.45),p.clone(),at(.25),at(.5),at(.75),h.clone(),h.clone().addScaledVector(f,.5)],.4,MSLAG);clip('slide',.24);
      // the stream runs on ahead of him and cools behind him
      add(R.m,q=>{const t=q.t,b=clamp(ride(t/(OFF-.16))+.02,.02,1),e=Math.min(.985,sstep(t,1.05,2.05));TSLAG.offset.y=-t*1.1;R.set(e,Math.max(e+.012,b));if(t>2.05){R.g.dispose();return false}return true});
      K.pour(p,'slag',.62,.42,9);shake(.05);let next=GO,n=0;later(OFF-.02,()=>{K.pour(h,'slag',.66,.36,9);dust(h,6,soil(r),.46,1);shake(.06)});
      go(t=>{const k=way(t),q=at(k),e=sstep(t,.05,GO+.1)*(1-sstep(t,OFF,OFF+.2)),v=Math.cos(k*TAU)*e;put(q.x,q.z,a*(1-soft(k)));I.lift(0,.05*e+.012*e*Math.sin(t*17),0,.09*v);heat(1,.42,.06,.4*e);
        if(t>next&&t<OFF-.04){next=t+.055;const w=q.clone().addScaledVector(s,n++%2?.3:-.3);K.bits(w.setY(.06),1,()=>K.drop('slag',rr(.03,.06)),1.5);if(n%3===0)blaze(w.setY(.02).addScaledVector(f,-.3),rr(.22,.36),MFIRE.e,.45)}
        if(t>OFF+.06&&!go.up){go.up=1;clip('idle',.32)}land(t-OFF-.12,.045);return t<END},.3);go.up=0},
    /* Scorchwing: he beats his way up, flies home over the others and comes down on his place with his wings high */
    soar(r){const{p,d,s,a}=start(),DOWN=1.26,END=1.78,TOP=1.15;clip('soar',.16);dust(p,10,soil(r),.55,1.5);for(let i=0;i<6;i++)later(i*.015,()=>{const g=i/6*TAU;blaze(p.clone().add(V(Math.cos(g)*.35,0,Math.sin(g)*.35)),rr(.34,.5),MFIRE.e,.5)});shake(.05);let next=.1,n=0,fold=0;
      go(t=>{const u=clamp(t/DOWN,0,1),k=soft(clamp((u-.06)/.8,0,1)),q=p.clone().addScaledVector(d,k),y=TOP*Math.sin(Math.PI*u**.82)**.9;put(q.x,q.z,a*(1-k));I.lift(0,y,0,.1*Math.sin(TAU*u)*Math.sign(s.z||1));
        if(t>next&&u<.75){next=t+.06;blaze(bone(n++%2?'R_Claw':'pT4'),rr(.16,.28),MFIRE.e,.36,V(0,-.4,rnd(.3)))}
        if(t>DOWN-.24&&!fold){fold=1;clip('perch',.14)}return t<END},.3);
      later(DOWN,()=>{dust(h,10,soil(r),.52,1.4);rock(h,6,r);shake(.08)})},
    /* Pinchworth: he hurls his anchor back past his place, it bites, and the chain hauls him home on his hull */
    anchor(r){const{p,d,f,s,a}=start(),THROW=.26,BITE=.54,OFF=1.32,END=1.75,g=h.clone().addScaledVector(f,.95).addScaledVector(s,.16),A=K.thing('anchor',.74),yaw=Math.atan2(-f.z,f.x),way=t=>pull((t-BITE-.02)/(OFF-BITE-.02));clip('tow',.14);
      // the chain ends in the ring of the anchor
      const G=new T.Group(),L=Array.from({length:44},()=>{const m=new T.Mesh(GLINK,MIRON);m.castShadow=true;G.add(m);return m}),X=V(1,0,0),q1=new T.Quaternion(),q2=new T.Quaternion(),D=V();
      prop(A,q=>{const t=q.t,u=clamp((t-THROW)/(BITE-THROW),0,1),o=sstep(t,OFF+.05,OFF+.36),c=bone('R_Claw');A.visible=true;A.rotation.set(0,yaw,0,'YXZ');if(u<=0){A.position.copy(c).add(V(0,-.3,0));A.scale.setScalar(.74*EO(clamp(t/.14,.02,1)))}else{A.scale.setScalar(.74);A.position.copy(c.add(V(0,-.3,0))).lerp(g,u);A.position.y=mix(A.position.y,0,u)*(1-u)+1.15*4*u*(1-u)*.6-.16*sstep(u,.85,1)-.9*o;A.rotation.z=-TAU*(1-u)*.9-.42*sstep(u,.6,1)}return o<1});
      prop(G,q=>{const t=q.t,o=sstep(t,OFF+.02,OFF+.3),from=bone('R_Claw').addScaledVector(f,.02),e=V(0,.72,0).applyEuler(A.rotation).add(A.position),taut=sstep(t,BITE,BITE+.1),b=from.clone().lerp(e,o),len=b.distanceTo(e),n=Math.min(L.length,Math.ceil(len/.125)),sag=(1-taut)*(.12+.1*Math.sin(t*20))+.02*Math.sin(t*60)*taut,at=u=>b.clone().lerp(e,u).add(V(0,-4*u*(1-u)*sag,0));
        L.forEach((m,i)=>{m.visible=i<n&&t>.12&&o<1;if(!m.visible)return;const u=(i+.5)/n;m.position.copy(at(u));D.copy(at(Math.min(1,u+.02))).sub(at(u-.02)).normalize();q1.setFromUnitVectors(X,D);m.quaternion.copy(q1).multiply(q2.setFromAxisAngle(X,i%2?Math.PI/2:0))});return o<1});
      later(BITE,()=>{rock(g,8,r,.055,2);dust(g,6,soil(r),.42,.9);shake(.08)});later(OFF-.02,()=>{drops(h,12,MDROP,.065,1.5,2);dust(h,6,soil(r),.42,1);shake(.06)});let next=BITE+.04,n=0;
      go(t=>{const k=way(t),q=p.clone().addScaledVector(d,k),on=sstep(t,BITE,BITE+.08)*(1-sstep(t,OFF-.08,OFF));seek(Math.min(1.73,t<OFF?t*1.02:1.35+(t-OFF)));put(q.x,q.z,a*(1-soft(k)));I.lift(0,.02*on*Math.abs(Math.sin(t*26)),0,.035*Math.sin(t*19)*on);
        if(t>next&&t<OFF-.03){next=t+.045;const w=q.clone().addScaledVector(s,n++%2?.36:-.36).setY(.04);drops(w,2,MDROP,.055,1,1.7);if(n%3===0)rock(w,1,r)}land(t-OFF,.04);return t<END},.3)},
    /* Glint: he pounds the floor, a slab breaks out of it under his feet and grinds home with him, and settles into the ground */
    slab(r){const{p,d,f,s,a}=start(),HIT=.36,OFF=1.32,END=1.72,Y=.24,way=t=>ride((t-HIT-.08)/(OFF-HIT-.08)),B=new T.Group(),m=new T.Mesh(GSLAB,MSLAB);m.castShadow=m.receiveShadow=true;B.add(m);for(let i=0;i<4;i++){const c=K.piece('blue',rr(.34,.48),1.05),w=i*TAU/4+.7;c.position.set(Math.cos(w)*.86,-.1,Math.sin(w)*.74);c.rotation.set(Math.sin(w)*.6,i,-Math.cos(w)*.6);B.add(c)}
      clip('slab',.14);const high=t=>EO(clamp((t-HIT)/.16,0,1))*(1-sstep(t,OFF,OFF+.22));
      prop(B,q=>{const t=q.t,e=high(t);B.visible=t>HIT;const z=p.clone().addScaledVector(d,way(t));B.position.copy(z).setY(Y*e-.3*(1-e)*sstep(t,OFF,OFF+.3)+.012*Math.sin(t*37)*e);B.rotation.set(.03*Math.sin(t*23)*e,a,(.07-.02*Math.sin(t*19))*e*Math.sign(-f.x||1));B.scale.set(.72+I.w,1,.7+I.w);return t<OFF+.32});
      later(HIT,()=>{rock(p,14,r,.065,2.4);dust(p,10,soil(r),.52,1.3);K.bits(p,5,()=>K.piece('blue',rr(.08,.14),1),1.8);shake(.12)});later(OFF+.08,()=>{rock(h,9,r,.055,1.8);dust(h,10,soil(r),.5,1.2);shake(.08)});let next=HIT+.12,n=0;
      go(t=>{const k=way(t),q=p.clone().addScaledVector(d,k),e=high(t);seek(Math.min(1.68,t));put(q.x,q.z,a*(1-soft(k)));I.lift(0,Y*e+.012*Math.sin(t*37)*e,0,.03*Math.sin(t*9)*e);if(t>next&&t<OFF-.03){next=t+.05;const w=q.clone().addScaledVector(s,n++%2?.5:-.5).addScaledVector(f,.2);rock(w,2,r,.05,1.6);dust(w,1,soil(r),.4,.6)}land(t-OFF-.16,.04);return t<END},.3)},
    /* Shrill: a rising row of golden notes sounds under him, he glides up from one to the next and down to his place */
    notes(r){const{p,d,len,s,a}=start(),N=5,GO=.16,DOWN=1.36,END=1.74,tall=k=>1.15*Math.sin(Math.PI*k**1.25)**.85,at=k=>p.clone().addScaledVector(d,k),when=k=>GO+(DOWN-GO)*k,face=Math.PI/2;clip('glide',.16);
      for(let i=0;i<N;i++){const k=(i+.55)/(N+.3),g=note(i%2),q=at(k),y=Math.max(.05,tall(k)-.42),hit=when(k),t0=Math.max(.02,hit-.3),z=rr(.9,1.05);
        prop(g,e=>{const t=e.t,u=clamp((t-t0)/.2,0,1),b=t-hit,o=sstep(b,.16,.44),dip=b>0?.14*Math.exp(-7*b)*Math.sin(b*21):0;g.visible=t>t0;g.position.copy(q).addScaledVector(s,.04*Math.sin(t*4+i)-(i%2?.2:0)).setY(y-dip+.35*o);g.rotation.set(0,face+.25*Math.sin(t*3+i),.14*Math.sin(t*9+i)*Math.exp(-2*Math.max(0,b)));g.scale.setScalar(Math.max(.001,z*(u<1?1+2.7*(u-1)**3+1.7*(u-1)**2:1)*(1-o)*(1+.18*(b>0?Math.exp(-9*b):0))));return o<1});
        later(hit,()=>bits(q.clone().setY(y+.35),2,GLEAF,MBLUE,.11,.7,.7,2,{drag:2,life:1.2,light:1}))}
      dust(p,6,soil(r),.42,1);later(DOWN,()=>{dust(h,7,soil(r),.44,1.1);bits(h.clone().setY(I.h*.5),5,GLEAF,MBLUE,.12,.9,1.1,2,{drag:2,life:1.3});shake(.045)});let up=0;
      go(t=>{const k=clamp((t-GO)/(DOWN-GO),0,1),e=mix(k,soft(k),.45),q=at(k<.001?0:e);put(q.x,q.z,a*(1-soft(k)));I.lift(0,tall(k)*(1-.0*e),0,.07*Math.sin(k*TAU*2));if(t>DOWN-.1&&!up){up=1;clip('idle',.26)}land(t-DOWN,.05);return t<END},.3)},
    /* The Hollow Knight: a shield like those of his Grave Wall comes up under his feet, and he rides it home in a curve like a sled */
    sled(r){board(r,{clip:'sled',high:.22,bend:.42,bank:.6,nose:.13,make:()=>lay('shield',I.h*1.3,1),begin(p){dust(p,8,soil(r),.46,1.1);rock(p,9,r,.055,2);bits(p,6,GDROP,MGHOST,.05,1.1,1.9);shake(.07)},
      trail(q,f,s,n){const w=q.clone().addScaledVector(s,n%2?.24:-.24).addScaledVector(f,-.3).setY(.05);bits(w,2,GDROP,MGHOST,.035,.8,1.4,8,{light:1});rock(w,1,r,.045,1.4);dust(w,1,soil(r),.4,.5)},end(p){dust(p,8,soil(r),.46,1);rock(p,6,r);shake(.06)}})},
    /* Long Tooth: the floor freezes ahead of him, and he drifts home on it, swinging his heavy body across and back */
    ice(r){const{p,d,f,s,a}=start(),GO=.2,OFF=1.34,END=1.74,way=t=>ride((t-GO)/(OFF-GO)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,.3*Math.sin(k*TAU)*Math.sin(Math.PI*k)),R=ribbon([p.clone().addScaledVector(f,-.8),p.clone(),at(.2),at(.4),at(.6),at(.8),h.clone(),h.clone().addScaledVector(f,.7)],.56,MICE),out=Math.sign(s.z*(h.z>.2?-1:1))||1;clip('glide',.24);
      add(R.m,q=>{const t=q.t,b=clamp(ride(t/(OFF-.2))+.03,.03,1),e=Math.min(.985,sstep(t,1.15,2.1));R.set(e,Math.max(e+.012,b));if(t>2.1){R.g.dispose();return false}return true});
      bits(p,9,GROCK,MSHARD,.055,1.2,1.9);dust(p,6,soil(r),.46,1);shake(.05);let next=GO,n=0,rest=0;later(OFF,()=>{if(E.dead())return;bits(h.clone().addScaledVector(f,.4),12,GROCK,MSHARD,.055,1.3,1.8);dust(h,7,soil(r),.46,1);shake(.06)});
      go(t=>{const k=way(t),q=at(k),v=Math.sin(Math.PI*clamp(k*1.12,0,1))**1.5;put(q.x,q.z,a*(1-soft(k))+out*1.05*v);I.lift(0,0,0,.07*Math.sin(k*TAU));if(t>next&&t<OFF-.03){next=t+.05;const w=q.clone().addScaledVector(s,n++%2?.34:-.34).addScaledVector(f,.25);bits(w,2,GROCK,MSHARD,.032,.7,1.3,9,{light:1});dust(w,1,'#f4fbff',.44,.55)}
        if(t>OFF-.02&&!rest){rest=1;clip('idle',.34)}land(t-OFF,.03);return t<END},.3)},
    /* Old Sleet: an avalanche rolls up behind him and carries him home on its crest */
    avalanche(r){surf(r,{clip:'surf',col:SNOW,mat:{roughness:.9},foam:'#eaf3fb',heap:110,high:.55,wide:1,begin(p){bits(p,14,GROCK,MSNOW,.07,1.4,2.1);dust(p,8,'#f4fbff',.6,1.2);shake(.06)},
      trail(q,f,s,n){const w=q.clone().addScaledVector(f,.5).addScaledVector(s,rnd(1.3));bits(w.clone().setY(.4),2,GROCK,MSNOW,.06,.8,1.3);puff(w.setY(.18),rr(.4,.62),puffTex('#ffffff','#c9dff0'),.5,f.clone().multiplyScalar(.5).setY(.4),.85);if(n%3===0)dust(q.clone().addScaledVector(f,-.4),1,'#f4fbff',.5,.5)},
      end(p){bits(p.clone().setY(.2),18,GROCK,MSNOW,.075,1.8,2.2);for(let i=0;i<7;i++){const g=i/7*TAU;puff(p.clone().add(V(Math.cos(g)*.5,.12,Math.sin(g)*.5)),rr(.5,.7),puffTex('#ffffff','#c9dff0'),.6,V(Math.cos(g)*.8,.3,Math.sin(g)*.8),.85)}shake(.08)}})},
    /* The Howler: he runs home in a wide curve, and the snow flies up behind his paws */
    chase(r){M.gallop(r,{run:['hunt',.234,.42],trot:['trot',.3,.5],step(q,k){dust(q,k,soil(r),.42,1);bits(q,k+1,GROCK,MSNOW,.05,1.1,1.9)}})},
    /* Overdue: a book as large as a boat rises under him and floats home, losing pages */
    book(r){board(r,{clip:'ride',GO:.4,high:.46,bend:.12,bank:.5,bob:.035,make:()=>lay('book',I.h*.92),begin(p){dust(p,8,soil(r),.46,1);bits(p.clone().setY(.2),9,GPAGE,MPAPER,.2,1.4,1.9,2.3,{drag:2,life:1.3});shake(.06)},
      trail(q,f,s,n){if(n%2)bits(q.clone().addScaledVector(f,-.5).addScaledVector(s,rnd(.6)).setY(.3),1,GPAGE,MPAPER,.18,.5,.7,1.7,{drag:1.8,life:1.4,light:1});else dust(q,1,soil(r),.4,.5)},end(p){dust(p,8,soil(r),.46,1);bits(p.clone().setY(.25),10,GPAGE,MPAPER,.2,1.4,1.8,2.3,{drag:2,life:1.3});shake(.06)}})},
    /* The Bookworm: loose pages pour together under him and carry him home like a stream */
    pages(r){const{p,d,f,s,a}=start(),GO=.3,OFF=1.34,END=1.78,N=150,way=t=>ride((t-GO)/(OFF-GO)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,.22*Math.sin(k*TAU)*Math.sin(Math.PI*k)),m=new T.InstancedMesh(GPAGE,MPAPER,N),o=new T.Object3D(),high=t=>EO(clamp((t-.06)/.26,0,1))*(1-sstep(t,OFF,OFF+.3)),yaw=Math.atan2(-f.z,f.x);clip('glide',.22);o.rotation.order='YXZ';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
      // each page runs backward under him from the head of the stream to its end, and is taken in again at the head
      const F=Array.from({length:N},(_,i)=>({u:i/N,z:rr(-1,1),v:rr(.5,.8),a:rr(0,TAU),w:rr(3,7),s:rr(.2,.29),y:rr(0,1)}));
      prop(m,q=>{const t=q.t,e=high(t),k=way(t),c=at(k),run=clamp((t-.05)/.3,0,1);F.forEach((g,i)=>{const u=(g.u+t*g.v)%1,x=mix(.95,-1.05,u),b=Math.sin(Math.PI*u)**.6,l=Math.sqrt(1-Math.min(1,g.z*g.z*.8)),y=(.04+.32*e*b*l*(.35+.65*g.y))+.03*Math.sin(t*9+g.a+x*4)*b;o.position.copy(c).addScaledVector(f,x*(1+.5*(1-e))).addScaledVector(s,g.z*.52*(.55+.45*b)*(1+.6*(1-e)));o.position.y=y;o.rotation.set(-Math.PI/2+.38*Math.sin(t*g.w+g.a),yaw+g.a*.5,.3*Math.sin(t*g.w*1.2+g.a*2)-.35*(u-.5));o.scale.setScalar(Math.max(.001,g.s*Math.min(1,b*1.5)*run*(1-sstep(t,OFF+.12,OFF+.36))));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;if(t>OFF+.36){m.dispose();return false}return true});
      bits(p.clone().setY(.2),8,GPAGE,MPAPER,.2,1.4,1.8,2.3,{drag:2,life:1.2});dust(p,6,soil(r),.42,.9);let next=GO,rest=0;later(OFF+.06,()=>{if(E.dead())return;bits(h.clone().setY(.25),14,GPAGE,MPAPER,.2,1.5,1.9,2.3,{drag:2,life:1.3});dust(h,6,soil(r),.42,.9);shake(.05)});
      go(t=>{const k=way(t),q=at(k),e=high(t);put(q.x,q.z,a*(1-soft(k)));I.lift(0,.3*e+.02*e*Math.sin(t*8),0,.06*Math.sin(k*TAU));if(t>next&&t<OFF-.04){next=t+.07;bits(q.clone().addScaledVector(f,-.8).addScaledVector(s,rnd(.6)).setY(.2),1,GPAGE,MPAPER,.18,.5,.9,1.9,{drag:1.8,life:1.2,light:1})}if(t>OFF+.02&&!rest){rest=1;clip('idle',.34)}land(t-OFF-.24,.04);return t<END},.3)},
    /* The Sentinel: he sets his key into the floor and turns it, the plate under his feet comes loose, and it runs home in its rail like a bolt being drawn */
    plate(r){let R=null;clip('unlock',.14);board(r,{GO:.46,OFF:1.34,high:.09,seek:t=>Math.min(1.7,t),make:()=>lay('door',I.h*1.32,1),
      lay(p,at){const f=at(1).sub(at(0)).normalize();R=ribbon([p.clone().addScaledVector(f,-.7),p.clone(),at(.5),h.clone(),h.clone().addScaledVector(f,.7)],.34,MRAIL);add(R.m,q=>{const t=q.t,b=sstep(t,.2,.62),e=Math.min(.985,sstep(t,1.3,1.85));R.m.visible=t>.2;R.set(e,Math.max(e+.012,b));if(t>1.86){R.g.dispose();return false}return true})},
      begin(p){bits(p.clone().setY(.1),12,GDROP,MBRASS,.035,1.3,2,8,{light:1});dust(p,6,soil(r),.42,.9);rock(p,6,r);shake(.07)},trail(q,f,s,n){const w=q.clone().addScaledVector(s,n%2?.3:-.3).setY(.05);bits(w,2,GDROP,MBRASS,.026,.8,1.4,8,{light:1});if(n%3===0)dust(w,1,soil(r),.34,.5);if(n%4===0)shake(.02)},
      end(p){bits(p.clone().setY(.1),12,GDROP,MBRASS,.035,1.3,1.9,8,{light:1});dust(p,7,soil(r),.42,1);shake(.09)}})},
    /* The bandit: he throws smoke, sinks into his cape and slips home over the floor as his own shadow, two eyes in front, and unfolds out of it on his place */
    shade(r){const{p,d,f,s,a}=start(),GO=.36,OFF=1.2,END=1.96,yaw=Math.atan2(-f.z,f.x),way=t=>ride((t-GO+.06)/(OFF-GO+.06)),at=k=>p.clone().addScaledVector(d,k).addScaledVector(s,.2*Math.sin(k*TAU)*Math.sin(Math.PI*k)),m=new T.Mesh(GSHADE,MSHADE);let part=0,next=GO,n=0;clip('vanish',.1);
      later(.1,()=>smoke(p,12,.62));m.renderOrder=2;
      prop(m,q=>{const t=q.t,k=way(t),b=at(Math.min(1,k+.03)).sub(at(Math.max(0,k-.03))),on=EO(clamp((t-.16)/.26,0,1))*(1-sstep(t,OFF+.02,OFF+.26)),run=sstep(t,GO,GO+.16)*(1-sstep(t,OFF-.2,OFF)),L=I.h*(.85+.4*run)*on;m.visible=on>.01;m.position.copy(at(k)).setY(.012);m.rotation.y=k>0&&k<1?Math.atan2(-b.z,b.x):yaw;m.scale.set(Math.max(.001,L),1,Math.max(.001,I.h*(.8-.08*run)*on*(1+.07*Math.sin(t*26))));return t<OFF+.28});
      later(OFF-.05,()=>{if(!E.dead())smoke(h,10,.52)});
      go(t=>{const k=way(t),q=at(k);
        if(t<GO){seek(.36+t*1.2);E.cut(I.h*(1.12-1.3*clamp((t-.12)/(GO-.12),0,1)),.2,.1,8,SMOKE[0])}
        else if(t<OFF){if(!part){part=1;E.show(false);E.cut(-.4)}}
        else{if(part<2){part=2;E.show(true);clip('rise',0)}if(t<OFF+.3)E.cut(I.h*(1.3*clamp((t-OFF)/.26,0,1)-.1),.2,.1,8,SMOKE[0]);else E.cut();if(t>OFF+.5&&part<3){part=3;clip('idle',.22)}}   // rise is .75 s long and would begin again
        put(q.x,q.z,a*(1-soft(k)));if(t>next&&t<OFF-.04){next=t+.07;puff(q.clone().addScaledVector(f,-.35).addScaledVector(s,n++%2?.12:-.12).setY(.08),rr(.2,.32),puffTex(...SMOKE2),.42,V(0,.3,0),.7)}return t<END},.25)},
    /* The bandit's Vanish: smoke, and for a moment there is nothing else */
    vanish(){const p=I.at(0).setY(0),IN=.34,OUT=.98,END=1.3;let part=0;smoke(p,14,.7);later(.3,()=>smoke(p,8,.6));later(OUT-.04,()=>{if(!E.dead())smoke(p,12,.6)});
      add(new T.Object3D(),q=>{const t=q.t;if(E.dead()||t>END){E.show(true);E.cut();return false}
        if(t<IN)E.cut(I.h*(1.12-1.3*clamp((t-.06)/(IN-.06),0,1)),.2,.1,8,SMOKE[0]);else if(t<OUT){if(!part){part=1;E.show(false);E.cut(-.4)}if(t>.5&&part<2){part=2;for(const g of[.16,.34])later(g-.1,()=>puff(p.clone().add(V(rnd(.3),.3,rnd(.3))),.5,puffTex(...SMOKE2),.6,V(0,.4,0),.8))}}
        else{if(part<3){part=3;E.show(true)}E.cut(I.h*(1.3*clamp((t-OUT)/.28,0,1)-.1),.2,.1,8,SMOKE[0])}return true})},
    /* The bandit dodges: he ducks under his cape and slips aside, and the blow lands in the smoke he leaves behind. He stays in sight all the way, then hops back onto his place once the blow is over. landed(): has it landed yet? */
    slip(landed){const a=start().a,w=Math.random()<.5?1:-1,p=h.clone(),OUT=.17,X=-.3,Z=1.3*w;clip('rise',.07);smoke(p,9,.55);later(.05,()=>smoke(p,5,.5));let up=0,STAY=9,BACK=9;
      go(t=>{if(STAY>8&&(landed()||t>1.6)){STAY=t+.95;BACK=STAY+.34;later(BACK-t-.02,()=>dust(p,4,soil('g'),.3,.6))}
        const o=EO(clamp(t/OUT,0,1)),k=o*(1-sstep(t,STAY,BACK)),low=o*(1-sstep(t,STAY-.1,STAY+.12));if(t<STAY-.08)seek(.05+.06*Math.min(t,.5)+.01*Math.sin(t*5));if(t>STAY+.14&&!up){up=1;clip('idle',.2)}
        I.lift(X*k,.2*Math.sin(Math.PI*clamp((t-STAY)/(BACK-STAY),0,1)),Z*k,.3*w*low);if(t<BACK+.18)return true;I.lift();return false},.2)},
    /* Coins out of a pocket he has cut open */
    coins(){const Q=E.FOES&&E.FOES[0];if(Q)bits(Q.at(.75),7,GCOIN,MCOIN,.11,1,2.1,7,{life:1})},
    /* Vane: he rises on two beats of his wings, folds them over his place and drops into it, blade first. Where others stand close (an upright phone) the wings stay folded */
    drop(r){const{p,d,a}=start(),TOP=.98,DOWN=1.16,END=1.76,Y=1.25,tight=MATES.slice(1).some(q=>Math.abs(q.at(0).z-h.z)<1.7);let set=0;clip('rise',.14);bits(p.clone().setY(I.h*.6),6,GLEAF,MIVORY,.16,.9,1.1,1.8,{drag:2,tall:.5,life:1.5});dust(p,6,soil(r),.42,1);let next=.2;
      go(t=>{const u=clamp((t-.08)/(TOP-.08),0,1),k=soft(clamp(u*1.04,0,1)),q=p.clone().addScaledVector(d,k),v=clamp((t-TOP)/(DOWN-TOP),0,1),y=Y*(Math.sin(Math.PI/2*u)**1.25+.05*Math.sin(u*TAU*2)*(1-u))*(1-v*v),z=t-DOWN;if(!set)seek(tight?Math.min(.8,t):Math.min(1.83,t));if(tight&&z>0&&!set){set=1;clip('idle',.3)}put(q.x,q.z,a*(1-k));I.lift(0,y-(z>0?.05*Math.exp(-6*z):.05*v),0);
        if(t>next&&u<.95){next=t+.12;bits(q.setY(y+I.h*.6),1,GLEAF,MIVORY,.15,.4,.3,1.6,{drag:1.8,life:1.5,light:1})}return t<END},.3);
      later(DOWN,()=>{rock(h,12,r,.06,2.2);dust(h,10,soil(r),.5,1.4);bits(h.clone().setY(I.h*.5),7,GLEAF,MIVORY,.15,1.1,1.3,1.9,{drag:2,life:1.4});E.halo(h.clone().setY(.12),1.5,.35,0xffd97a);shake(.12)})}
  }};
