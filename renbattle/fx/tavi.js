// Tavi: stars like cut gold paper, the lines between them, and night blue light. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep,at} from '../live-fx.js';
import {kit,warm} from '../fx-kit.js';
export const GLOW=0xfff0c0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'jab',beats:[.18,.37],at:1,out:.74,run:{loop:'charge',fly:1,own:1,reach:1.42,go:.7,path:t=>sstep(t,.08,.37)}},
  {clip:'chart',beats:[.48,.74,1.44]},
  {clip:'fall',beats:[.62,.84,1.22],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x3a62b8,0xfff6d8,.95,.80,.40];
const GSTAR=(()=>{const P=[],X=[];P.push(0,0,.16,0,0,-.16);for(let i=0;i<10;i++){const a=i*.62832+1.5708,r=i%2?.23:.5;P.push(Math.cos(a)*r,Math.sin(a)*r,0)}for(let i=0;i<10;i++){const a=2+i,b=2+(i+1)%10;X.push(0,a,b,1,b,a)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(X);const f=g.toNonIndexed();f.computeVertexNormals();return f})();
const MS_=[new T.MeshStandardMaterial({color:0xffd873,roughness:.35,emissive:0xf0b040,emissiveIntensity:.55,flatShading:true}),new T.MeshStandardMaterial({color:0xfff6dc,roughness:.35,emissive:0xfff0c8,emissiveIntensity:.5,flatShading:true}),new T.MeshStandardMaterial({color:0x9cc4ff,roughness:.35,emissive:0x6a9cf0,emissiveIntensity:.5,flatShading:true})];
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.8,m:.34},{L:.8,m:.34},{L:.8,m:.34}];
export const ready=()=>warm(MS_);
export default E=>{const{FOES,TG,ROWX,ROWZ,add,later,bone,hitFoe,shake,halo}=E,{dust,bits,strip,ME,facing,fwd,side,fling,trail,ROW,TEAM,swirl,face,way}=kit(E,INK,SAW);
  // the middle of the enemies, y high
  const MID=(y=.85)=>V(ROWX,y,ROWZ);
  // how far apart they stand
  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;
  const stars=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GSTAR,MS_[i%3],p,1,{size:.10,ax:1,ay:1,fall:2.6,...o})};
  let z7=null;
  let now=0;
  const lens=(y=.52)=>bone('P_tube2',0,y,0);
  // one star that turns slowly: it pops out, stays, and goes
  function star(p,s,life,i=0,o={}){const m=new T.Mesh(GSTAR,MS_[i%3]),r=rnd(3);m.scale.setScalar(.0001);add(m,f=>{const u=f.t-(o.wait||0);if(u<0)return true;const a=Math.min(1,u/.16),z=sstep(u,life-.25,life);m.position.copy(at(p));face(m);m.rotateY(.55*Math.sin(u*3+r));m.rotateZ(.25*Math.sin(u*2.3+r));m.scale.setScalar(s*(EO(a)+.35*Math.sin(Math.PI*Math.min(1,u/.30)))*(1-z)+.0001);return u<life})}
  // a thin line from star to star
  function line(a,b,life,o={}){const g=strip(12,false,[0x5a86dc,0xffffff,.95,.9,.5]),q=[];add(g,f=>{const u=f.t-(o.wait||0);g.visible=u>=0;if(u<0)return true;const e=EO(Math.min(1,u/.16)),A=at(a),B=at(b);q.length=0;for(let i=0;i<=6;i++)q.push(A.clone().lerp(B,i/6*e));g.userData.lay(q,.022,1-sstep(u,life-.25,life));if(u>=life){g.userData.free();return false}return true})}
  // a star that comes down on its own line of light
  function comet(a,b,T_,s,i,land,o={}){const A=at(a).clone(),q=A.clone(),m=new T.Mesh(GSTAR,MS_[i%3]);let on=true;trail(()=>q.clone(),T_,o.W||.055,{hold:.03,fade:.24,n:44});m.scale.setScalar(.0001);add(m,f=>{const u=Math.min(1,f.t/T_);q.copy(A).lerp(at(b),u**1.25);m.position.copy(q);face(m);m.rotateZ(f.t*11);m.scale.setScalar(s*Math.min(1,u*8+.15));if(u>=1&&on){on=false;land&&land();return false}return true})}
  function burst(p,r,n,o={}){for(let i=0;i<n;i++){const a=i/n*6.283+(o.a||0),d=V(-side().x*0,Math.sin(a),0).addScaledVector(side(),Math.cos(a)),c=p.clone();const g=strip(10,false),q=[];add(g,f=>{const u=f.t/(o.life||.28);const e=EO(Math.min(1,u));q.length=0;for(let j=0;j<=5;j++)q.push(c.clone().addScaledVector(d,r*(.25+.75*e*(j/5)*(1-.0)+.0)));g.userData.lay(q,.045*(1-.4*u),1-sstep(u,.5,1),sstep(u,.4,1)*.7,1);if(u>=1){g.userData.free();return false}return true})}}
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),f=fwd(),s=side();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),7,.32,.9);stars(ME(.4),7,{speed:1.3,up:1.6});shake(.05)}}
    if(k==='jab'){if(n===0)dust(ME(),6,.34,.9);
      if(n===1){const o=lens(.55);halo(o,1.4,.2,0xfff0c0);burst(o,.62,8);stars(o,14,{dir:facing(),fan:3,speed:2.8,up:2.2});hitFoe();fling(F,.42,.15,.54);shake(.24)}}
    if(k==='chart'){if(n===0)halo(lens,.6,.3,0xcfe0ff);
      if(n===1){const c=ME(0),P=[[.55,2.02,-1.00],[.62,2.34,-.62],[.70,2.12,-.22],[.72,2.44,.16],[.66,2.20,.54],[.58,2.42,.96],[.70,1.86,.30]].map(([x,y,z])=>c.clone().addScaledVector(f,x).addScaledVector(s,z).setY(y));z7=P;P.slice(0,6).forEach((p,i)=>{star(p,.20+.05*(i%2),1.42-.0*i,i,{wait:.11*i});if(i)line(P[i-1],p,1.36-.11*i,{wait:.11*i+.02})});star(P[6],.17,1.0,1,{wait:.42});line(P[4],P[6],.92,{wait:.46});line(P[6],P[2],.86,{wait:.52})}
      if(n===2){const Q=z7;halo(Q[3],1.5,.35,0xfff0c0);shake(.06);TEAM().forEach((p,i)=>{for(let j=0;j<2;j++)comet(Q[(i*2+j)%7],()=>(i?p.clone():ME()).setY(1.15),.30+.05*j,.17,i+j,j?null:()=>{const c=(i?p:ME()).clone();halo(c.clone().setY(1.0),1.3,.35,0xfff0c0);swirl(c,1.5,.46,1.1,.055,INK,{a:i*2,turns:1.7});for(let q=0;q<5;q++){const a=q*1.2566;star(()=>c.clone().add(V(Math.cos(a+now*2.2)*.50,1.75+.05*Math.sin(now*4+q),Math.sin(a+now*2.2)*.50)),.12,1.0,q,{wait:.04*q})}stars(c.clone().setY(.4),5,{speed:.8,up:2.6,size:.08})},{W:.04})})}}
    if(k==='fall'){if(n===0){const o=lens();halo(o,1,.25,0xdfe8ff);comet(o,o.clone().add(V(f.x*.5,2.6,f.z*.5)),.30,.16,1,null)}
      if(n===1){const c=lens(.6);swirl(c.clone().setY(0).addScaledVector(f,.05),.35,.40,.55,.045,INK,{y:c.y+.1,turns:1.2});for(let i=0;i<9;i++){const u=i/8*2-1;star(MID(0).setY(2.75+.18*((i*5)%3)).addScaledVector(f,-.9-.2*(i%2)).addScaledVector(s,u*(N*GAP*.5+.2)),.16+.05*(i%3),.60,i,{wait:.03*i})}}
      if(n===2){const Wd=N*GAP*.5+.2;shake(.10);R.forEach((E,j)=>{for(let i=0;i<4;i++){const big=i===3,off=big?V():V(rnd(.32),0,rnd(.32));later(.06*i+.035*j,()=>{const b=()=>big?E.at(.9):E.at(0).setY(.08).add(off),a=E.at(0).setY(2.85).addScaledVector(f,-1.0).add(V(0,0,rnd(.25)));comet(a,b,big?.27:.24,big?.36:.20,i+j,()=>{const p=b();if(big){halo(p,1.6,.22,0xfff0c0);burst(p.clone().addScaledVector(f,-.2),.62,8,{a:.2});stars(p,11,{speed:2.4,up:2.4});hitFoe();fling(E,.32,.13,.54);if(!j){shake(.26)}}else{stars(p,3,{speed:1.3,up:1.8,size:.08});halo(p,.7,.16,0xfff0c0);E.flinch()}},{W:big?.085:.05})})}})}}}
  // the tubes shoot open and throw him home, over in a high somersault
  const{goHome,tick}=way({clip:'spring',snd:[[.24,'tube-set',.2],[.36,'tube-spring',.8],[1.28,'tube-land',.4]],T:1.95,x0:.36,x1:1.27,turn:[.46,1.12],ease:w=>w,fx(z,t,past){
  if(past(.24))dust(bone('Saw',0,-.34,0).setY(.03),4,.26,.6);
  if(past(.36)){const p=bone('Saw',0,-.34,0).setY(.05);dust(p,10,.38,1.2);stars(p,11,{speed:2,up:2.4});halo(p,1.3,.22,0xfff0c0);shake(.10)}
  if(past(.44))trail(()=>lens(),.80,.07,{life:.30,n:64});
  if(t>.44&&t<1.2&&(t*16|0)!==z.k){z.k=t*16|0;stars(lens(),1,{speed:.6,up:.4,size:.085})}
  if(past(1.28)){dust(ME(),10,.38,1.1);stars(ME(.1),5,{speed:1.4,up:1.6});shake(.08)}}});
  return{beat,tick(dt){now+=dt;tick(dt)},goHome}};
