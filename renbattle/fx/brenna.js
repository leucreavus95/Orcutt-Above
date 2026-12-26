// Brenna: everything is the light of her own lantern, and the sun she wears on her coat. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,canvasTex,onFloor,FLOOR,EO,sstep,at} from '../live-fx.js';
export const GLOW=0xffc46a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, team: it reaches her whole side as well,
// run: she goes there (reach: how close, go: the last bit during the blow, along path; own: from `out` on she makes her own way home)
export const SKILLS=[{clip:'swing',beats:[.33,.45],at:1,team:1,out:.98,run:{reach:1.42,go:.30,path:t=>sstep(t,.16,.42),own:1}},{clip:'rally',beats:[.62,.96]},{clip:'dawn',beats:[.46,1.22]},{clip:'down',beats:[.62,.68]}];
const K=[1.5,1.53,1.73];   // how large she is at each stage
const T_DUST=Object.assign(dot([[0,'rgba(196,184,150,.5)'],[.55,'rgba(172,160,126,.2)'],[1,'rgba(150,140,110,0)']]),{dust:1}),T_WARM=dot([[0,'rgba(255,236,190,.9)'],[.3,'rgba(255,196,104,.42)'],[.65,'rgba(255,150,60,.12)'],[1,'rgba(255,130,40,0)']]),T_SPARK=dot([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[.6,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]);
// one lick of candle flame: a drop with a pointed tip, pale inside and amber outside
const T_FLAME=canvasTex(64,x=>{const f=(w,h,c0,c1)=>{const g=x.createLinearGradient(0,60-h,0,60);g.addColorStop(0,c1);g.addColorStop(1,c0);x.fillStyle=g;x.beginPath();x.moveTo(32,60-h);x.bezierCurveTo(32+w*.35,60-h*.62,32+w,60-h*.42,32+w*.86,60-h*.2);x.bezierCurveTo(32+w*.7,61,32-w*.7,61,32-w*.86,60-h*.2);x.bezierCurveTo(32-w,60-h*.42,32-w*.3,60-h*.62,32,60-h);x.fill()};x.filter='blur(1.2px)';f(17,56,'rgba(232,120,34,.95)','rgba(255,170,60,.75)');f(11,40,'rgba(255,190,84,1)','rgba(255,214,120,.95)');f(6,24,'rgba(255,246,214,1)','rgba(255,240,190,1)')});
// the sun from her coat: a round middle and eight leaf-shaped rays, drawn as light
const T_SUN=canvasTex(256,x=>{x.translate(128,128);x.filter='blur(1.5px)';x.fillStyle='rgba(255,226,160,1)';x.beginPath();x.arc(0,0,33,0,7);x.fill();for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4);x.beginPath();x.moveTo(0,-43);x.quadraticCurveTo(19,-68,0,i%2?-96:-112);x.quadraticCurveTo(-19,-68,0,-43);x.fill();x.restore()}x.lineWidth=3;x.strokeStyle='rgba(255,200,110,.75)';x.beginPath();x.arc(0,0,120,0,7);x.stroke()});
// light in the air (its colors lie in the shape), and the two kinds of light on the ground
const glass=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),sunLight=()=>onFloor(new T.MeshBasicMaterial({map:T_SUN,color:0xffb54e,blending:T.AdditiveBlending})),ringLight=()=>onFloor(new T.MeshBasicMaterial({color:0xffc268,blending:T.AdditiveBlending}));
// the column of light: a flat sheet that turns to the camera. It is brightest in the middle and runs out long and thin to both sides, so no edge shows, in the dark either
const GBEAM=(()=>{const g=new T.PlaneGeometry(2.1,1.9,28,8).translate(0,.95,0),p=g.attributes.position,c=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const u=Math.cos(p.getX(i)/1.05*Math.PI/2)**4,y=p.getY(i)/1.9;c.set([1,.78,.42,.42*u*(1-y)**1.2*Math.min(1,.35+y*5)],i*4)}g.setAttribute('color',new T.BufferAttribute(c,4));return g})();
function toCam(r,sc,cam){this.rotation.y=Math.atan2(cam.matrixWorld.elements[8],cam.matrixWorld.elements[10]);this.updateMatrixWorld()}
const GRING=new T.RingGeometry(.945,1,64,1).rotateX(-Math.PI/2);
// drawn once behind the loading picture, not for the first time in the middle of a skill (LFX.ready)
export const maps=[T_FLAME,T_SUN,T_WARM];
export const ready=()=>[new T.Mesh(GBEAM,glass()),new T.Mesh(FLOOR,sunLight()),new T.Mesh(GRING,ringLight())];
export default E=>{const{MATES,TG,stage,add,later,tipAt,butt,hitFoe,shake,halo,on,here,way,put,clip,home,HOME,HOMEZ,sound}=E;
  function puff(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(T_DUST,false),v=(o.v||V(0,.5,0)).clone().add(V(rnd(o.sp??.4),rnd(.25),rnd(o.sp??.4))),L=(o.life||.8)*(.7+Math.random()*.6),R=o.r??.12;q.material.rotation=rnd(3);q.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-1.5*dt);v.y+=(o.rise??.2)*dt;q.position.addScaledVector(v,dt);if(q.position.y<.06)q.position.y=.06;const k=f.t/L;q.scale.setScalar(s*(.4+.9*k));q.material.opacity=(1-k)**1.2*Math.min(1,k*8);return k<1})}}
  const dust=(p,n,s=.36,out=.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);puff(p.clone().setY(.07),1,s,{v:V(Math.cos(a)*out*2,.15+Math.random()*.25,Math.sin(a)*out*2),sp:.2,life:.6,rise:.1})}};
  const lamp=()=>tipAt(-.24*K[stage-1]);
  // a small flame that floats: from a to b along a soft bow, or up on its own
  function flame(p,o={}){const q=sprite(T_FLAME,false),s=(o.size||.17)*(.8+Math.random()*.4),L=(o.life||1.1)*(.85+Math.random()*.3),ph=rnd(6),v=o.v||V(rnd(.12),.55+Math.random()*.3,rnd(.12)),a=at(p).clone();q.scale.setScalar(.001);add(q,f=>{const k=f.t/L;if(o.to){const e=k*k*(3-2*k);q.position.lerpVectors(a,at(o.to),e);q.position.y+=(o.bow??.5)*4*k*(1-k)}else q.position.copy(a).addScaledVector(v,f.t*(1-.35*k));q.position.x+=.03*Math.sin(f.t*6+ph);const z=s*Math.min(1,k*7)*(1-sstep(k,.72,1));q.scale.set(Math.max(.001,z*(.92+.08*Math.sin(f.t*19+ph))),Math.max(.001,z*(1.12+.14*Math.sin(f.t*16+ph*2))),1);if(k>=1)o.land?.();return k<1})}
  // sparks off the lantern
  function sparks(p,n,o={}){for(let i=0;i<n;i++){const q=sprite(T_SPARK),a=o.dir!==undefined?o.dir+rnd(o.fan||1.4):Math.random()*6.283,u=o.speed||2,v=V(Math.cos(a)*u,(o.up??1)*(.4+Math.random()*1.2),-Math.sin(a)*u).multiplyScalar(.45+Math.random()*.7),L=.35+Math.random()*.35,s=.05+Math.random()*.05;q.material.color.set(i%3?0xffb648:0xffe7b0);q.position.copy(at(p));add(q,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=2.6*dt;q.position.addScaledVector(v,dt);const k=f.t/L;q.scale.setScalar(s*(1-k*.6));q.material.opacity=1-k*k;return k<1})}}
  // the light that hangs in the air behind the lantern while it whips round
  function trail(L=.34){const N=20,H=[],geo=new T.BufferGeometry(),pa=new Float32Array(N*9),ca=new Float32Array(N*12),ix=[];for(let i=0;i<N-1;i++)for(const s of[0,1]){const a=i*3+s;ix.push(a,a+1,a+3,a+1,a+4,a+3)}geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);const C=new T.Color(0xffbf62),m=new T.Mesh(geo,glass());m.frustumCulled=false;
    add(m,(f,dt)=>{if(dt>0&&f.t<L){H.unshift([tipAt(-.03),lamp(),tipAt(-.40*K[stage-1])]);if(H.length>N)H.pop()}else if(dt>0)H.pop();if(H.length<2){if(f.t<L)return true;geo.dispose();m.material.dispose();return false}for(let i=0;i<N;i++){const h=H[Math.min(i,H.length-1)],u=i/(H.length-1),a=u<1?.62*(1-u)**1.5*Math.min(1,f.t*12):0;for(let j=0;j<3;j++){h[j].toArray(pa,i*9+j*3);ca.set([C.r,C.g,C.b,j===1?a:0],i*12+j*4)}}geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;return true})}
  // her sun on the ground: opens from the middle, stands a moment, fades. s: how wide
  function sunMark(p,s,o={}){const m=new T.Mesh(FLOOR,sunLight()),L=o.life||1.7,r=rnd(3);m.position.copy(p).setY(.025);add(m,f=>{const k=f.t/L,e=EO(Math.min(1,f.t/.32));m.scale.setScalar(s*(.25+.75*e));m.rotation.y=r+f.t*.35;m.material.opacity=(o.op??.75)*Math.min(1,f.t*9)*(1-sstep(k,.6,1));if(k>=1)m.material.dispose();return k<1})}
  // a ring of light that runs out over the grass
  function ring(p,to,L=.75){const m=new T.Mesh(GRING,ringLight());m.position.copy(p).setY(.03);add(m,f=>{const k=f.t/L;m.scale.setScalar(.15+to*EO(k));m.material.opacity=.5*(1-k)**1.5;if(k>=1)m.material.dispose();return k<1})}
  // the morning light over a friend: soft and wide, open at the top, never hides them
  function beam(p){const m=new T.Mesh(GBEAM,glass());m.onBeforeRender=toCam;m.position.copy(p).setY(.02);add(m,f=>{const k=f.t/1.5;m.scale.set(1,.2+.8*EO(Math.min(1,f.t/.45)),1);m.material.opacity=Math.min(1,f.t*6)*(1-sstep(k,.45,1));if(k>=1)m.material.dispose();return k<1})}
  // healed: small flames come up round the feet and go out over the shoulders
  function healed(Q,n=9){const p=Q.at(0);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.3),r=.44+Q.w+rnd(.08);later(i*.055,()=>flame(p.clone().add(V(Math.cos(a)*r,.12,Math.sin(a)*r)),{life:1.15,size:.20}))}}
  // the glass of her lantern glows while she uses it, more when she calls on it, and goes out when she falls
  let glowIs=1,glowTo=1;
  function onUse(c){const q=sprite(T_WARM);let on1=0;glowTo=c==='down'?1:1.2;add(q,(f,dt)=>{const live=on(c);if(live)on1=1;const k=Math.min(1,f.t*4);if(on1&&!live)glowTo=0;glowIs+=(glowTo-glowIs)*Math.min(1,dt*7);q.position.copy(lamp());q.scale.setScalar(.85*(.75+.25*glowIs)*K[stage-1]/1.5);q.material.opacity=Math.min(1,(.42+.03*Math.sin(f.t*7)+.02*Math.sin(f.t*17))*glowIs)*k;return f.t<9&&!(on1&&!live&&glowIs<.03)})}
  function beat(k,n){const c0=here().p.setY(0);
    if(k==='down'){if(n===1){dust(tipAt(-.24*K[stage-1]).setY(0),4,.26,.4);shake(.03);glowTo=.25;sparks(lamp,10,{speed:1.2})}else{dust(c0,9,.36,.8);shake(.05)}return}
    const F=TG();
    if(k==='swing'&&n===0){trail(.32);glowTo=1.7;dust(c0,6,.32,.6)}
    if(k==='swing'&&n===1){const d=way(F),yaw=Math.atan2(-d.z,d.x),p=F.at(.82).addScaledVector(d,-.26-F.w);halo(p,1.0,.26,0xffd48a);sparks(p,22,{dir:yaw,fan:2.6,speed:2.6,up:1.2});dust(F.at(0).setY(0).addScaledVector(d,-.1-F.w),5,.3,.6);hitFoe();shake(.13);glowTo=1;
      // the light it knocks loose goes home to her side, two flames for each friend
      const N=MATES.length;for(let i=0;i<Math.max(6,N*2);i++)later(.10+i*.045,()=>flame(p.clone().add(V(rnd(.15),rnd(.2),rnd(.15))),{to:()=>MATES[i%N].at(.75),life:.85,bow:.55,size:.21}))}
    if(k==='rally'&&n===0){glowTo=2.0;halo(lamp,1.2,.5,0xffc873)}
    if(k==='rally'&&n===1){const p=butt().setY(0);dust(p,6,.28,.6);shake(.08);sunMark(p,1.5,{life:1.8,op:.6});ring(p,2.5);glowTo=1.2;later(.20,()=>MATES.forEach(Q=>{if(!Q.me)sunMark(Q.at(0),1.25+Q.w,{life:1.6,op:.6});healed(Q,MATES.length>3?7:9)}));later(.25,()=>hitFoe())}
    if(k==='dawn'&&n===0){glowTo=1.5;for(let i=0;i<5;i++)later(i*.07,()=>flame(lamp,{to:()=>F.at(.15+.05*i),life:.75,bow:.45,size:.22}));later(.62,()=>sunMark(F.at(0),1.7+F.w,{life:2.1,op:.8}))}
    if(k==='dawn'&&n===1){glowTo=2.6;halo(lamp,1.5,.6,0xffcf80);hitFoe();healed(F,12);beam(F.at(0));later(.75,()=>glowTo=1)}}
  // ---- the way home: she lifts her lantern, its light swells and carries her off the ground like a paper lantern; small flames rise along with her and stay behind on her way, and she comes down softly on her own spot in a ring of light. Same times as her clip (brenna.ride.js): off the ground .36, down 1.46
  let float=null;
  function goHome(){const h=here(),p=h.p.setY(0),to=V(HOME,0,HOMEZ),d=to.clone().sub(p),L=d.length();d.normalize();const b=Math.atan2(-d.z,d.x),left=(a,c)=>a+((c-a)%6.2832+6.2832)%6.2832,a1=left(h.a,b);
    float={t:0,p,to,d,L,a0:h.a,a1,a2:left(a1,0),n:0};glowTo=1.6;clip('ride',.2)}
  // the light that carries her: a soft glow round the lantern, and its shine on the ground below her
  function lifted(){const z=float,q=sprite(T_WARM),g=new T.Mesh(FLOOR,onFloor(new T.MeshBasicMaterial({map:T_WARM,color:0xffb85c,blending:T.AdditiveBlending})));let a=0;
    add(q,(f,dt)=>{a+=((float===z&&z.t<1.40?1:0)-a)*Math.min(1,dt*6);q.position.copy(lamp());q.scale.setScalar((1.25+.10*Math.sin(f.t*8))*K[stage-1]/1.5*(.6+.4*a));q.material.opacity=.62*a;return f.t<.3||a>.02});
    add(g,f=>{g.position.copy(here().p).setY(.028);g.scale.setScalar(1.7*(.7+.3*a));g.material.opacity=.50*a;const on=f.t<.3||a>.02;if(!on)g.material.dispose();return on})}
  function wayHome(dt){const z=float,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,k=Math.max(0,Math.min(1,(t-.36)/1.10)),e=k<.3?k*k/.42:k>.7?1-(1-k)**2/.42:(k-.15)/.70,q=z.p.clone().addScaledVector(z.d,z.L*Math.min(1,e));
    put(q.x,q.z,z.a0+(z.a1-z.a0)*sstep(t,.16,.62)+(z.a2-z.a1)*sstep(t,.86,1.42));
    if(past(.12))lifted();
    if(past(.24)){sound('lamp-up');glowTo=2.8;halo(lamp,1.3,.5,0xffcf80);sparks(lamp,8,{speed:1.1,up:1})}
    if(past(.36)){sound('lamp-ride',1.05);ring(z.p.clone(),1.15,.6);dust(z.p.clone(),6,.3,.5);for(let i=0;i<8;i++){const a=i/8*6.283;flame(z.p.clone().add(V(Math.cos(a)*.42,.08,Math.sin(a)*.42)),{life:1.0,size:.19,v:V(z.d.x*.5,.75,z.d.z*.5)})}}
    // little flames stay hanging in the air where she flew
    if(t>.44&&t<1.36){z.n+=dt;while(z.n>.055){z.n-=.055;const c=here().p;flame(c.add(V(rnd(.26),.30+Math.random()*.55,rnd(.26))),{life:.95,size:.15,v:V(rnd(.08),.22+Math.random()*.16,rnd(.08))})}}
    if(past(1.46)){sound('lamp-land');const c=z.to.clone();glowTo=1;dust(c,8,.32,.6);ring(c,1.35,.7);sunMark(c,1.15,{life:1.1,op:.45});shake(.03)}
    if(t>=2.00){float=null;home()}}
  // ---- end of the way home
  return{beat,onUse,goHome,tick(dt){if(float)wayHome(dt)}}};
