// Wren: river stones, green leaves, and the string of her sling. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,at} from '../live-fx.js';
import {kit,ball,GRAIN,solid,GLEAF,two,warm} from '../fx-kit.js';
export const GLOW=0xe6ffc8;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'shot',beats:[.42,.86,1.12],at:1},
  {clip:'triple',beats:[.36,.84],at:1,gap:.18,each:1},
  {clip:'rain',beats:[.44,.86,1.06],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x4f8f4a,0xf4ffdc,.95,.80,.38];
const MR=[two(0x5f9a48,.25),two(0x3f7a3c,.25),two(0x9cc25c,.25)];
const MST=[solid(0x9a9688,{rough:.85}),solid(0x7e7b70,{rough:.85}),solid(0xb4af9e,{rough:.85})];
const MMOSS=solid(0x6fa04c,{rough:.95});
const BACK={clip:'idle',T:.1,x0:0,x1:.1,turn:[0,.1],fx(){}};
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.8,m:.34},{L:.8,m:.34},{L:.8,m:.34}];
export const ready=()=>warm(MR,MST,MMOSS);
export default E=>{const{FOES,TG,ROWX,ROWZ,add,later,bone,hitFoe,shake,halo}=E,{puff,dust,bits,fly,ME,facing,fwd,fling,trail,ROW,bow,floaty,way}=kit(E,INK,SAW);
  // the middle of the enemies, y high
  const MID=(y=.85)=>V(ROWX,y,ROWZ);
  // how far apart they stand
  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;
  const leaves=(p,n,o)=>floaty(GLEAF,MR,p,n,{size:.13,...o});
  const chips=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MST[i%3],p,1,{size:.065,ax:1,ay:.75,fall:5,...o})};
  const pouch=()=>bone('P_pouch',0,0,0);
  const hand_=()=>bone('P_stone',0,0,0);
  // leaves that whirl in toward the stone while the band is drawn
  function gather(p,n,life){for(let i=0;i<n;i++){const m=new T.Mesh(GLEAF,MR[i%3]),a0=i/n*6.283,w=.30*i/n,h=rnd(.35),R=.55+.25*Math.random();m.scale.setScalar(.0001);add(m,f=>{const u=(f.t-w)/(life-w);if(u<0)return true;const c=at(p),a=a0+u*7,r=R*(1-u)**.8+.07;m.position.set(c.x+.25*r*Math.sin(a*.7),c.y+Math.sin(a)*r+h*(1-u),c.z+Math.cos(a)*r);m.rotation.set(a,a*1.3,a*.7);m.scale.setScalar(.13*Math.min(1,u*6)*(1-.4*u)+.0001);return u<1})}}
  // a stone on its way, a ribbon of leaf green behind it
  function sling(a,b,T_,s,land,o={}){if(o.wait){const w=o.wait;later(w,()=>sling(a,b,T_,s,land,{...o,wait:0}));return}const A=a.clone(),pos=u=>A.clone().lerp(at(b),u).add(V(0,(o.arc||0)*4*u*(1-u),0)),q=V().copy(A);trail(()=>q.clone(),T_,o.W||.07,{hold:.02,fade:.20,n:44});fly(ball,MST[o.i||0],u=>q.copy(pos(u)).clone(),T_,s,()=>land(),{spin:11})}
  function hitStone(E,big){const p=E.at(.8);halo(p,big?1.7:1.2,.2,0xecffd0);chips(p,big?16:8,{dir:facing(),fan:3,speed:big?3:2.2,up:2.2});leaves(p,big?14:7,{sp:big?2:1.4,up:1.2});puff(p,big?5:2,.34,{life:.45});hitFoe()}
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),f=fwd();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),7,.32,.9);leaves(ME(.3),7);shake(.05)}}
    if(k==='shot'){if(n===0){dust(ME(),3,.26,.5);gather(pouch,16,.68)}
      if(n===1){halo(pouch,.7,.28,0xe6ffc8);for(let i=0;i<2;i++)gather(pouch,7,.26)}
      if(n===2){const o=pouch().addScaledVector(f,.25),e=()=>F.at(.82),d=e().sub(o),L=d.length();d.setY(0).normalize();halo(o,.9,.16);dust(ME(),5,.30,.8);leaves(o,5,{sp:1});shake(.08);sling(o,e,.17,.125,()=>{hitStone(F,1);fling(F,.50,.18,.58);const p=F.at(.82).addScaledVector(d,-.2);bow(p.clone(),d,.62,.30,.28,.09,INK,{arc:1.3,tilt:90});bow(p.clone(),d,.62,.30,.28,.09,INK,{arc:1.3});shake(.28)},{W:.11});for(let i=0;i<5;i++)later(.032*i,()=>leaves(o.clone().lerp(e(),.18*i+.1),1,{size:.11,sp:.6,up:.4}))}}
    if(k==='triple'){if(n===0)gather(pouch,8,.44);
      if(n===1){const o=pouch().addScaledVector(f,.25),i0=R.indexOf(F),L=E.HITS&&E.HITS.length?E.HITS:[0,1,2].map(i=>R[((i0+i)%N+N)%N]);halo(o,.8,.16);dust(ME(),4,.28,.7);leaves(o,4,{sp:.9});shake(.06);L.forEach((E,i)=>sling(o,()=>E.at(.82),.20,.10,()=>{hitStone(E,0);fling(E,.30,.10,.48);shake(.16)},{i:i%3,wait:i*.18,arc:.10,W:.075}))}}
    if(k==='rain'){if(n===0)gather(pouch,10,.55);if(n===1)halo(pouch,.6,.24,0xe6ffc8);
      if(n===2){const o=pouch(),up=V(f.x*.42,1,f.z*.42);halo(o,.9,.18);dust(ME(),5,.30,.8);leaves(o,6,{sp:1,up:1.4});shake(.06);for(let i=0;i<3;i++)sling(o,o.clone().addScaledVector(up,3.4).add(V(0,0,(i-1)*.7)),.34,.095,()=>{},{i,W:.08});
        R.forEach((E,j)=>{for(let i=0;i<4;i++){const w=.46+.055*j+.13*i,last=i===3,off=last?V():V(rnd(.34),0,rnd(.34)),to=()=>last||i===1?E.at(.95):E.at(0).setY(.06).add(off);later(w,()=>{const b=to();sling(b.clone().addScaledVector(f,-.75).add(V(0,3.0,0)),b,.22,last?.13:.09,()=>{if(last||i===1){hitStone(E,last?1:0);fling(E,last?.24:.08,last?.10:.03,last?.5:.12);if(!j&&last){shake(.24)}}else{chips(b,5,{speed:1.4,up:2});puff(b,2,.30,{life:.5})}},{i:(i+j)%3,W:.055})})}});
        for(let i=0;i<14;i++)later(.45+.05*i,()=>leaves(MID(1.7).add(V(rnd(.5),0,rnd(N*GAP*.5))),1,{size:.14,up:.1}))}}}
  const{goHome,tick}=way({clip:'idle',snd:[],T:.1,x0:0,x1:.1,turn:[0,.1],fx(){}});
  return{beat,tick,goHome}};
