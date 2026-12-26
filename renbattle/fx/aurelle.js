// Aurelle: moonlight off her strings, dew, white flowers and mint leaves. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep,at} from '../live-fx.js';
import {kit,solid,leafGeo,GLEAF,GPETAL,two,warm} from '../fx-kit.js';
export const GLOW=0xe4f4ff;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'mend',beats:[.24,.56,.94,1.16]},
  {clip:'dew',beats:[.3,.6,.86,1.12,1.54]},
  {clip:'bloom',beats:[.44,1,1.36,1.6]},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x9fd0dc,0xffffff,.95,.55,.40];
const MP=[two(0xf4f6ff,.35),two(0xd8ecf6,.35),two(0xf2dbe6,.3)];
const ML=[two(0x3f9c80),two(0x7cc4a4)];
const MDEW=new T.MeshStandardMaterial({color:0xd4f2ff,roughness:.06,emissive:0x6fb6d6,emissiveIntensity:.55});
const MSTEM=two(0x3f8a6a);
const MYO=solid(0xf6e6b0,{emi:.5});
const MMOON=new T.MeshStandardMaterial({color:0xe6eefa,roughness:.55,emissive:0x8fb0d8,emissiveIntensity:.34,transparent:true});
const DROP=new T.SphereGeometry(1,12,9);
// a crescent moon with a thick back, as on her harp
const GMOON=(()=>{const s=new T.Shape(),n=28;for(let i=0;i<=n;i++){const a=-.72*Math.PI+1.44*Math.PI*i/n;i?s.lineTo(Math.cos(a),Math.sin(a)):s.moveTo(Math.cos(a),Math.sin(a))}for(let i=n;i>=0;i--){const v=i/n*2-1,a=-.72*Math.PI+1.44*Math.PI*i/n,w=.03+.40*(1-v*v)**.8;s.lineTo(Math.cos(a)*(1-w),Math.sin(a)*(1-w))}const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:2,curveSegments:4});g.translate(0,0,-.07);return g})();
// a white flower on its stem opens out of the ground
const GPE=(()=>{const g=leafGeo(.34,.30);g.translate(.5,0,0);return g})();
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.86,m:.34},{L:.82,m:.34},{L:.78,m:.34}];
export const ready=()=>warm(MP,ML,MDEW,MSTEM,MYO,MMOON);
export default E=>{const{TG,add,later,bone,size,hitFoe,shake,halo}=E,{dust,bits,fly,ME,fwd,ROW,TEAM,FRIEND,swirl,bow,floaty,face,way}=kit(E,INK,SAW);
  const petals=(p,n,o)=>floaty(GPETAL,MP,p,n,{size:.11,...o});
  const leaves=(p,n,o)=>floaty(GLEAF,ML,p,n,{size:.11,...o});
  const dews=(p,n,o={})=>{for(let i=0;i<n;i++)bits(DROP,MDEW,p,1,{size:.034,fall:3.6,ax:1,ay:1,...o})};
  const strings=()=>bone('Saw',-.06,0,0).lerp(bone('L_Hand'),.5);
  function moon(p,s,life,o={}){const m=new T.Mesh(GMOON,MMOON.clone());add(m,f=>{const u=f.t-(o.wait||0);if(u<0){m.scale.setScalar(.0001);return true}const a=EO(Math.min(1,u/.30)),z=sstep(u,life-.35,life);m.position.copy(at(p)).add(V(0,.05*Math.sin(u*2.4)+(1-a)*-.25,0));face(m);m.rotateZ(.35+.18*Math.sin(u*1.7));m.scale.setScalar(s*a*(1-.4*z)+.0001);m.material.opacity=1-z;return u<life})}
  function flower(p,h,life,o={}){const g=new T.Group(),hd=new T.Group(),st=new T.Mesh(new T.CylinderGeometry(.018,.026,.9,6).translate(0,.45,0),MSTEM),M=MP[(o.k??0)%3],P=[];for(let i=0;i<6;i++){const q=new T.Group(),m=new T.Mesh(GPE,M);m.scale.setScalar(.30);q.rotation.y=i*1.0472;q.add(m);m.castShadow=true;hd.add(q);P.push(m)}const b=new T.Mesh(new T.SphereGeometry(.062,10,8),MYO);b.position.y=.03;hd.add(b);hd.position.y=.9;for(const s of[0,2.4]){const q=new T.Group(),l=new T.Mesh(GPE,ML[s?1:0]);l.scale.setScalar(.34);q.rotation.y=s;q.position.y=.10+s*.08;l.rotation.z=.5;q.add(l);g.add(q)}g.add(st,hd);g.position.copy(p).setY(0);const lx=rnd(.3),lz=rnd(.3),ph=rnd(6);hd.rotation.set(.3+rnd(.3),rnd(6),rnd(.3));add(g,f=>{const u=f.t-(o.wait||0);if(u<0){g.scale.setScalar(.0001);return true}const a=Math.min(1,u/.30),k=a<1?EO(a):1+.08*Math.exp(-(u-.3)*8)*Math.cos((u-.3)*20),z=sstep(u,life-.3,life),e=sstep(u,.16,.50);g.scale.setScalar(h*k*(1-z)+.0001);for(const m of P)m.rotation.z=1.25*(1-e)+.10;g.rotation.set(lx+.05*Math.sin(u*3+ph),0,lz+.05*Math.cos(u*2.7+ph));return u<life})}
  const note=(p,n)=>{const f=fwd();for(let i=0;i<n;i++)bow(at(p).clone(),f,.34+.10*i,.36,.42,.030,INK,{tilt:78,wait:i*.05,arc:.9});dews(p,2,{speed:.8,up:1.4,size:.022});halo(p,.55,.25,0xe8f6ff)};
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),TM=TEAM();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),8,.32,.8);petals(ME(.3),6,{up:.8});shake(.05)}}
    if(k==='mend'){if(n<3)note(strings,1+n);
      if(n===3){const p=FRIEND(),b=p.clone().setY(2.05),a=strings();moon(b,.30,1.55);for(let i=0;i<7;i++)fly(DROP,MDEW,(o=>u=>a.clone().lerp(b,u).add(V(o*Math.sin(u*3.14),.5*4*u*(1-u)*(.5+i*.1),0)))(rnd(.6)),.34+.02*i,.030,()=>{},{wait:.02*i});swirl(p,1.55,.44,1.25,.085,INK,{wait:.24});for(let i=0;i<7;i++){const w=a=>a*.8976;flower(p.clone().add(V(Math.cos(w(i))*.52,0,Math.sin(w(i))*.52)),.34+.08*(i%2),1.5,{wait:.26+.03*i,k:i})}later(.34,()=>{hitFoe();for(let i=0;i<10;i++)later(.05*i,()=>dews(b.clone().add(V(rnd(.5),-.15,rnd(.4))),1,{speed:.2,up:0,fall:2.6}));petals(p.clone().setY(1.4),6,{sp:.7});halo(p.clone().setY(1),1.3,.5,0xe4f4ff)})}}
    if(k==='dew'){if(n===0){note(strings,1);moon(()=>ME(2.35*size()/1.5),.30,2.1)}if(n>0&&n<4){note(strings,1);leaves(ME(1.3),3,{sp:1.4})}
      if(n===4){TM.forEach((p,i)=>{for(let q=0;q<16;q++)later(.10*(i?1:0)+.035*q,()=>{const e=p.clone().add(V(rnd(1.0),1.95+rnd(.3),rnd(.9)));fly(DROP,MDEW,u=>e.clone().setY(e.y*(1-u*u)+.02),.42,.030,g=>{if(q%2)dews(g.setY(.04),2,{speed:.5,up:1,size:.018,life:.35})})});later(.22,()=>{hitFoe();swirl(p,1.35,.42,1.05,.06,INK,{a:i*2});leaves(p.clone().setY(1.5),5,{sp:.8});petals(p.clone().setY(1.6),3,{sp:.7});for(let q=0;q<4;q++)flower(p.clone().add(V(Math.cos(q*1.57+.6)*.46,0,Math.sin(q*1.57+.6)*.46)),.26,1.2,{k:q,wait:.05*q})})})}}
    if(k==='bloom'){if(n<3)note(strings,1+n);if(n===0){dust(ME(),5,.28,.6);leaves(ME(.2),4,{up:1.4})}if(n===1)moon(()=>ME(2.35*size()/1.5).addScaledVector(fwd(),-.35),.44,2.2);
      if(n===3){shake(.10);dust(ME(),6,.3,.9);halo(()=>ME(1),2,.5,0xe4f4ff);for(let i=0;i<34;i++){const a=i*2.39996,r=.42+.29*Math.sqrt(i),p=ME().add(V(Math.cos(a)*r*.62,0,Math.sin(a)*r*1.12));flower(p,.30+.20*((i*37%10)/10),1.75-.012*i,{wait:.018*i,k:i})}TM.forEach((p,i)=>later(.16+.12*(i?1:0),()=>{hitFoe();swirl(p,1.7,.50,1.3,.085,INK,{a:i*2});petals(p.clone().setY(1.2),9,{up:1.3,sp:1.1,life:1.5});dews(p.clone().setY(.4),5,{speed:.8,up:2.4})}))}}}
  // every one of her skills is played from her own place, so she needs no way home here; in a fight that has one she drifts
  const{goHome,tick}=way({clip:'drift',snd:[],T:2.2,x0:.34,x1:1.56,turn:[1.18,1.62],fx(z,t,past){if(past(.16))note(strings,2);if(past(.30))petals(ME(.1),6)}});
  return{beat,tick,goHome}};
