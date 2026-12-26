// Brontos: one thing only, the lightning that lives in his hammer, in the ice blue of his eyes. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,canvasTex,onFloor,FLOOR,EO,sstep,at} from '../live-fx.js';
export const GLOW=0x8fd4ff;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, others: it runs on into the rest of the row,
// run: he goes there (reach: how close, go: the last bit during the blow, along path; mid: to the middle of all he strikes;
// loop: the storm charge, fly: its lightning begins with the run, own: from `out` on he makes his own way home, in one leap that his hammer pulls him through)
export const SKILLS=[{clip:'cleave',beats:[.26,.46,.82],at:1,others:1,out:1.44,run:{loop:'charge',fly:1,own:1,reach:1.12,go:1.60,path:t=>.4*(1-(1-Math.min(1,t/.28))**2)+.6*sstep(t,.48,.82)}},{clip:'volley',beats:[.40,.61,1.02,1.22,1.64,1.85],at:1},{clip:'tempest',beats:[.34,.82,1.0,1.16],at:1,out:1.88,run:{loop:'charge',fly:1,own:1,mid:1,reach:1.30,go:2.0,path:t=>.35*(1-(1-Math.min(1,t/.30))**2)+.65*sstep(t,.32,1.14)}},{clip:'down',beats:[.62]}];
const K=[1.55,1.56,1.7];   // how large he is at each stage
const T_DUST=Object.assign(dot([[0,'rgba(196,190,170,.5)'],[.55,'rgba(172,166,146,.2)'],[1,'rgba(150,146,130,0)']]),{dust:1}),T_SPARK=dot([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[.6,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]);
// across a bolt: a white heart, ice blue round it, deep blue at the rim
const T_BOLT=canvasTex(64,x=>{const g=x.createLinearGradient(0,0,0,64);for(const[o,c]of[[0,'rgba(40,96,220,0)'],[.26,'rgba(52,120,240,.30)'],[.42,'rgba(120,205,255,.85)'],[.47,'rgba(255,255,255,1)'],[.53,'rgba(255,255,255,1)'],[.58,'rgba(120,205,255,.85)'],[.74,'rgba(52,120,240,.30)'],[1,'rgba(40,96,220,0)']])g.addColorStop(o,c);x.fillStyle=g;x.fillRect(0,0,64,64)});
// a wave that runs out over the ground: soft inside and outside
const T_WAVE=canvasTex(256,x=>{const g=x.createRadialGradient(128,128,40,128,128,127);for(const[o,c]of[[0,'rgba(70,140,255,0)'],[.62,'rgba(80,150,255,.16)'],[.84,'rgba(150,215,255,.75)'],[.90,'rgba(225,245,255,.9)'],[1,'rgba(90,160,255,0)']])g.addColorStop(o,c);x.fillStyle=g;x.fillRect(0,0,256,256)});
// light in the air (its colors lie in the shape, or in a picture), and light on the ground
const glass=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),light=map=>new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),ground=()=>onFloor(new T.MeshBasicMaterial({map:T_WAVE,blending:T.AdditiveBlending}));
// drawn once behind the loading picture, not for the first time in the middle of a skill (LFX.ready)
const TINT=new T.PlaneGeometry(1,1);TINT.setAttribute('color',new T.BufferAttribute(new Float32Array(16).fill(1),4));
export const maps=[T_BOLT,T_WAVE];
export const ready=()=>[new T.Mesh(TINT,glass()),new T.Mesh(TINT,light(T_BOLT)),new T.Mesh(FLOOR,ground())];
export default E=>{const{FOES,TG,stage,add,later,tipAt,butt,hitFoe,shake,halo,here,put,clip,home,leg,HOME,HOMEZ,sound}=E;
  function puff(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(T_DUST,false),v=(o.v||V(0,.5,0)).clone().add(V(rnd(o.sp??.4),rnd(.25),rnd(o.sp??.4))),L=(o.life||.8)*(.7+Math.random()*.6),R=o.r??.12;q.material.rotation=rnd(3);q.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-1.5*dt);v.y+=(o.rise??.2)*dt;q.position.addScaledVector(v,dt);if(q.position.y<.06)q.position.y=.06;const k=f.t/L;q.scale.setScalar(s*(.4+.9*k));q.material.opacity=(1-k)**1.2*Math.min(1,k*8);return k<1})}}
  const dust=(p,n,s=.36,out=.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);puff(p.clone().setY(.07),1,s,{v:V(Math.cos(a)*out*2,.15+Math.random()*.25,Math.sin(a)*out*2),sp:.2,life:.6,rise:.1})}};
  // the middle of the hammer's head
  const head=()=>tipAt(-.10*K[stage-1]);
  // lightning from a to b: a jagged band, seen from every side, that jumps to a new way every few hundredths of a second. w: width in metres, jag: how wild, twigs: small side arms
  function bolt(a,b,o={}){const N=o.n||13,S=2,w=o.w||.10,L=o.life||.24,jag=o.jag??.16,B=1+(o.twigs||0),M=6,cnt=N+(B-1)*M,pa=new Float32Array(cnt*S*6),ua=new Float32Array(cnt*S*4),ix=[],geo=new T.BufferGeometry();let v0=0;
    const strips=[];for(let s=0;s<B;s++){const n=s?M:N;for(let d=0;d<S;d++){strips.push([v0,n,s,d]);for(let i=0;i<n;i++){const j=v0+i*2;ua.set([i/n,0,i/n,1],j*2);if(i<n-1)ix.push(j,j+1,j+2,j+1,j+3,j+2)}v0+=n*2}}
    geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(ua,2));geo.setIndex(ix);const m=new T.Mesh(geo,light(T_BOLT));m.frustumCulled=false;m.renderOrder=3;let next=0,P=[];
    const way=(A,E,n,j)=>{const d=E.clone().sub(A),l=d.length();d.normalize();const u=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),x=u.clone().cross(d).normalize(),y=d.clone().cross(x),Q=[];for(let i=0;i<n;i++){const k=i/(n-1),e=Math.sin(k*Math.PI)**.6*j*Math.min(l,2.2);Q.push(A.clone().lerp(E,k).addScaledVector(x,rnd(e)).addScaledVector(y,rnd(e)))}return Q};
    add(m,f=>{const k=f.t/L;if(k>=1){geo.dispose();m.material.dispose();return false}
      if(f.t>=next){next=f.t+.045;const A=at(a),E=at(b);P=[way(A,E,N,jag)];const l=A.distanceTo(E);for(let s=1;s<B;s++){const i=2+Math.floor(Math.random()*(N-4)),q=P[0][i],d=E.clone().sub(A).normalize().add(V(rnd(1.6),rnd(1.6),rnd(1.6))).normalize();P.push(way(q,q.clone().addScaledVector(d,Math.min(.5,l*.3)*(.6+Math.random()*.6)),M,.3))}}
      const D=V(),U=V(),X=V();for(const[v,n,s,d]of strips){const Q=P[s];for(let i=0;i<n;i++){D.copy(Q[Math.min(n-1,i+1)]).sub(Q[Math.max(0,i-1)]).normalize();U.set(0,1,0);if(Math.abs(D.y)>.9)U.set(1,0,0);X.crossVectors(D,U).normalize();if(d)X.cross(D).normalize();const z=w*(s?.55*(1-i/n):.35+.65*Math.sin(Math.PI*Math.min(1,.12+i/(n-1)*.8)))*.5;pa.set([Q[i].x+X.x*z,Q[i].y+X.y*z,Q[i].z+X.z*z,Q[i].x-X.x*z,Q[i].y-X.y*z,Q[i].z-X.z*z],(v+i*2)*3)}}
      geo.attributes.position.needsUpdate=true;m.material.opacity=(1-k*k)*(.75+.25*Math.random());return true})}
  // sparks that spray off a blow and fall
  function sparks(p,n,o={}){for(let i=0;i<n;i++){const q=sprite(T_SPARK),a=o.dir!==undefined?o.dir+rnd(o.fan||1.4):Math.random()*6.283,u=o.speed||2,v=V(Math.cos(a)*u,(o.up??1)*(.4+Math.random()*1.2),-Math.sin(a)*u).multiplyScalar(.45+Math.random()*.7),L=.28+Math.random()*.32,s=.045+Math.random()*.045;q.material.color.set(i%3?0x7cc8ff:0xeaf7ff);q.position.copy(at(p));add(q,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=3.2*dt;q.position.addScaledVector(v,dt);const k=f.t/L;q.scale.setScalar(s*(1-k*.6));q.material.opacity=1-k*k;return k<1})}}
  // the light that hangs in the air behind the hammer while it whips round. In-between points along the turn keep it round in slow pictures too. hi: the band stands upright, that high and pointed at both ends, for a level swing (a flat one would be seen from its edge)
  function trail(L=.3,op=.55,hi=0){const N=30,H=[],geo=new T.BufferGeometry(),pa=new Float32Array(N*9),ca=new Float32Array(N*12),ix=[];for(let i=0;i<N-1;i++)for(const s of[0,1]){const a=i*3+s;ix.push(a,a+1,a+3,a+1,a+4,a+3)}geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);const C=new T.Color(0x7cc4ff),m=new T.Mesh(geo,glass());m.frustumCulled=false;
    const now=()=>hi?[1,0,-1].map(k=>tipAt(-.08*K[stage-1]).add(V(0,k*hi,0))):[tipAt(.01),tipAt(-.11*K[stage-1]),tipAt(-.25*K[stage-1])],AGE=hi?.22:.17;let T0=0;
    // between two pictures the head runs on a bow round him, not on a straight line
    const mid=(a,b,k)=>a.map((p,j)=>{const q=b[j],c=here().p,r0=Math.hypot(p.x-c.x,p.z-c.z),r1=Math.hypot(q.x-c.x,q.z-c.z),a0=Math.atan2(p.z-c.z,p.x-c.x);let d=Math.atan2(q.z-c.z,q.x-c.x)-a0;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const r=r0+(r1-r0)*k,g=a0+d*k;return V(c.x+Math.cos(g)*r,p.y+(q.y-p.y)*k,c.z+Math.sin(g)*r)});
    add(m,(f,dt)=>{T0+=dt;if(dt>0&&f.t<L){const h=now(),l=H[0];if(l){const n=Math.min(6,Math.ceil(l.p[0].distanceTo(h[0])/.13));for(let i=1;i<n;i++)H.unshift({p:mid(l.p,h,i/n),t:l.t+(T0-l.t)*i/n})}H.unshift({p:h,t:T0})}while(H.length&&(T0-H[H.length-1].t>AGE||H.length>N))H.pop();if(H.length<2){if(f.t<L){geo.setDrawRange(0,0);return true}geo.dispose();m.material.dispose();return false}geo.setDrawRange(0,(H.length-1)*12);
      H.forEach((h,i)=>{const u=(T0-h.t)/AGE,a=op*(1-u)**1.4*Math.min(1,f.t*12);for(let j=0;j<3;j++){(hi?h.p[1].clone().lerp(h.p[j],Math.min(1,u*4)*(1-u)**.8):h.p[j]).toArray(pa,i*9+j*3);ca.set([C.r,C.g,C.b,j===1?a:0],i*12+j*4)}});geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;return true})}
  function wave(p,to,L=.6,op=.8){const m=new T.Mesh(FLOOR,ground());m.position.copy(p).setY(.03);add(m,f=>{const k=f.t/L;m.scale.setScalar(to*(.2+.8*EO(k)));m.material.opacity=op*(1-k)**1.5;if(k>=1)m.material.dispose();return k<1})}
  // small lightning that crawls over someone who was struck
  const crackle=(p,n=4,r=.34,L=.55)=>{for(let i=0;i<n;i++)later(i*L/n,()=>{const a=Math.random()*6.283,c=at(p),q=c.clone().add(V(Math.cos(a)*r,-.30+Math.random()*.45,Math.sin(a)*r));bolt(q,c.clone().add(V(Math.cos(a+1.3)*r,-.30+Math.random()*.45,Math.sin(a+1.3)*r)),{w:.055,life:.14,n:8,jag:.35})})};
  const chest=F=>()=>F.at(.78),fromHim=p=>{const d=p.clone().sub(here().p).setY(0).normalize();return Math.atan2(-d.z,d.x)};
  function struck(F,big){const p=F.at(.8);halo(p,big?1.0:.7,.22,0x9fdcff);sparks(p,big?16:9,{dir:fromHim(p),fan:3,speed:big?2.6:1.9,up:1.1});crackle(chest(F),big?5:3);hitFoe()}
  // lightning that crawls over the hammer while he holds it back
  const gather=L=>{for(let t=0;t<L;t+=.05)later(t,()=>{const r=()=>head().add(V(rnd(.55),rnd(.55),rnd(.55)));bolt(r,r,{w:.07,life:.10,n:8,jag:.4})});halo(head,1.2,L+.12,0x9fdcff)};
  // cracks of lightning that run out over the ground from where the hammer struck
  const burst=(g,n,r)=>{const a0=rnd(1);for(let i=0;i<n;i++){const a=a0+(i+rnd(.5))/n*6.283,l=r*(.7+Math.random()*.5);bolt(g,g.clone().add(V(Math.cos(a)*l,0,Math.sin(a)*l)),{w:.13,life:.30,n:9,jag:.30,twigs:1})}};
  // the blow throws someone up and back; he comes down on his own spot
  function fling(F,back,up,L=.52){const d=F.at(0).sub(here().p).setY(0).normalize();add(new T.Object3D(),f=>{const u=f.t/L;if(u>=1){F.lift();dust(F.at(0).setY(0),4,.3,.6);return false}const b=back*Math.sin(Math.PI*Math.min(1,u**.62));F.lift(d.x*b,up*4*u**.75*(1-u**.75),d.z*b);return true})}
  // a bolt that leaves the hammer and jumps on from one to the next
  function chain(i){const n=FOES.length,W=[0,1,2].slice(0,n).map(j=>FOES[(i+j)%n]);let from=head;halo(head,.95,.22,0xa9e0ff);W.forEach((F,j)=>{const a=from,b=chest(F);later(j*.11,()=>{bolt(a,b,{w:j?.13:.17,life:.22,twigs:j?1:2,jag:.15});struck(F,!j);if(!j)shake(.07)});from=b})}
  function beat(k,n){
    if(k==='down'){dust(here().p.setY(0),10,.38,.9);shake(.09);sparks(head,6,{speed:1})}
    if(k==='cleave'){const F=TG(),p0=F.at(0).setY(0);
      // he gathers it: lightning crawls over the hammer behind his shoulder
      if(n===0){dust(here().p.setY(0),7,.34,.8);gather(.24)}
      if(n===1){trail(.62,.8);dust(here().p.setY(0),8,.36,1)}
      if(n===2){const q=p0.clone().setY(.05);struck(F,true);fling(F,.55,.42);bolt(head,chest(F),{w:.24,life:.24,n:8,twigs:3,jag:.3});halo(F.at(.8),1.9,.24,0xbfe6ff);wave(p0,3.6,.55,.95);dust(p0,12,.42,1.2);sparks(F.at(.8),20,{dir:fromHim(p0),fan:1.6,speed:4,up:1.5});burst(q,6,1.3);shake(.26);
        // it runs on into the others of the row, one after the other from the middle out
        FOES.filter(q=>q!==F).sort((a,b)=>a.at(0).distanceTo(p0)-b.at(0).distanceTo(p0)).forEach((q,i)=>later(.09+i*.05,()=>{bolt(chest(F),chest(q),{w:.14,life:.24,twigs:1});struck(q,false);fling(q,.16,.12)}))}}
    if(k==='volley'){if(n%2===0)trail(.36,n===2?.6:.8);else{chain(n===1?0:n===3?2:1)}}
    if(k==='tempest'){
      // off the ground, up to where the sky strikes his hammer, and down
      if(n===0){const p=here().p.setY(0);trail(.34,.8);wave(p,2.6,.5,.85);dust(p,11,.42,1);burst(p.clone().setY(.05),4,.9);shake(.06)}
      if(n===1){bolt(()=>head().add(V(.1,3.2,.1)),head,{w:.22,life:.26,n:15,twigs:2,jag:.12});halo(head,1.5,.26,0xbfe6ff);gather(.20)}
      if(n===2)trail(.24,1);
      if(n===3){const g=head().setY(.05);wave(g,5.4,.75,1);later(.10,()=>wave(g,3.2,.6,.8));dust(g,18,.54,1.7);sparks(g,28,{speed:3.6,up:1.9});halo(g.clone().setY(.25),2.3,.28,0xbfe6ff);burst(g,8,1.7);shake(.32);
        // the ground lightning reaches all of them in the same moment
        for(const F of FOES){const q=F.at(0).setY(.06);bolt(g,q,{w:.20,life:.36,twigs:2,jag:.14});later(.08,()=>{bolt(()=>F.at(0).setY(3.6),()=>F.at(.75),{w:.17,life:.28,n:16,twigs:1,jag:.10});struck(F,true);fling(F,.30,.50)})}}}}
  // ---- his way there: the storm charge. The hammer's head skims over the ground behind him and draws a line of lightning, and every footfall cracks
  let tk=0,foot=0,last=null,haul=null;const low=()=>head().setY(.05),fwd=()=>{const a=here().a;return V(Math.cos(a),0,-Math.sin(a))};
  function streak(q,w=.13,life=.30){if(last&&last.distanceTo(q)<2)bolt(last.clone(),q.clone(),{w,life,n:7,jag:.30});last=q}
  function charge(W,dt){const F=fwd(),side=V(F.z,0,-F.x);if(W.t<=dt*1.5){tk=foot=0;last=null;const p=here().p.setY(0);wave(p,2.0,.45,.7);dust(p,7,.34,.8);halo(head,1.1,.25,0xa9e0ff)}
    tk+=dt;while(tk>.05){tk-=.05;streak(low());sparks(low(),2,{dir:Math.atan2(F.z,-F.x),fan:1.2,speed:1.9,up:.9})}
    if(W.t>=foot*.23+.10){const s=foot++%2?1:-1,p=here().p.setY(.05).addScaledVector(side,.16*s);puff(p,6,.40,{v:F.clone().multiplyScalar(-.9).setY(.18),life:.42,r:.28,rise:.05});bolt(p,p.clone().addScaledVector(F,-.45).addScaledVector(side,.42*s),{w:.07,life:.16,n:7,jag:.4,twigs:1});if(foot%2)bolt(head,low().addScaledVector(F,-.35),{w:.08,life:.13,n:7,jag:.4})}}
  // ---- his way home: the hammer swings on round him, tears him off his feet and hauls him home in one leap, lightning behind it. The curves of his turns are the ones his clip was made with (brontos.poses.js)
  const HOPUP=.16,HOPDOWN=.90,evenly=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a))),e=.3;return k<e?k*k/(2*e*(1-e)):k>1-e?1-(1-k)**2/(2*e*(1-e)):(k-e/2)/(1-e)};
  function goHome(){const o=here(),p=o.p.setY(0),h=V(HOME,0,HOMEZ),d=h.clone().sub(p),a=Math.atan2(-d.z,d.x),left=(f,g)=>((g-f)%6.2832+6.2832)%6.2832;haul={t:0,p,h,a0:o.a,d0:left(o.a,a),a,d1:left(a,0)};last=null;tk=0;put(p.x,p.z,o.a);clip('haul',.08);trail(.46,.75)}
  function wayHome(dt){const z=haul,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,u=Math.min(1,Math.max(0,(t-HOPUP-.02)/(HOPDOWN-HOPUP-.02))),k=u<.3?u*u/(.6*.85):(u-.15)/.85,q=z.p.clone().lerp(z.h,k);
    put(q.x,q.z,t<HOPDOWN?z.a0+z.d0*sstep(t,.10,.50):z.a+z.d1*evenly(t,1.02,1.84));
    if(past(HOPUP)){sound('haul-off',HOPDOWN-HOPUP);wave(z.p,2.2,.5,.75);dust(z.p,9,.38,.9);for(let i=0;i<3;i++){const a=i*2.1+rnd(1);bolt(z.p.clone().setY(.05),z.p.clone().add(V(Math.cos(a)*.8,.05,Math.sin(a)*.8)),{w:.09,life:.2,n:8,jag:.35})}shake(.06)}
    if(t>.24&&t<HOPDOWN){tk+=dt;while(tk>.045){tk-=.045;streak(butt(),.19,.34);sparks(butt,1,{speed:.8})}}
    if(past(HOPDOWN)){sound('haul-down');const g=low();wave(g,3.0,.6);dust(g,10,.42,1.1);sparks(g,16,{speed:2.6,up:1.3});halo(g.clone().setY(.25),1.4,.24,0xa9e0ff);for(let i=0;i<5;i++){const a=i*1.257+rnd(.6);bolt(g,g.clone().add(V(Math.cos(a)*1.1,0,Math.sin(a)*1.1)),{w:.10,life:.26,n:9,jag:.30,twigs:1})}shake(.14)}
    if(t>=1.97){haul=null;home()}}
  function tick(dt){const W=leg();if(W&&W.n==='in')charge(W,dt);if(haul)wayHome(dt)}
  return{beat,tick,goHome}};
