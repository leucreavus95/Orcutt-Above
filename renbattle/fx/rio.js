// Rio: rings of sound, notes you can see, and ribbons in his colors. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,sstep,at} from '../live-fx.js';
import {kit,solid,two,warm} from '../fx-kit.js';
export const GLOW=0xffd2b0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'lunge',beats:[.24,.46],at:1,out:.76,run:{loop:'charge',fly:1,own:1,reach:1.2,go:.75,path:t=>.8*sstep(t,.02,.23)+.2*sstep(t,.30,.45)}},
  {clip:'notes',beats:[.38,.74,1.12],at:1},
  {clip:'burst',beats:[.4,.96,1.24],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0xb82a48,0xffe8d8,.95,.80,.40];
const BRASS=[0xb87a34,0xfff0cc,.95,.78,.42];
const MN=[solid(0xc8304e,{rough:.35,emi:.35}),solid(0xfff0e0,{rough:.4,emi:.35}),solid(0xe0a04c,{rough:.35,emi:.35})];
const MP=[two(0xc8304e,.35),two(0xfff0e0,.35),two(0xe0a04c,.35)];
const GPAPER=new T.PlaneGeometry(1,.5);
// a note: a round slanted head, a stem and a flag; two = a pair under one beam
const GHEAD=new T.SphereGeometry(.17,16,12).scale(1.25,.9,.8).rotateZ(.35);
const GSTEM=new T.CapsuleGeometry(.032,.62,4,8).translate(.18,.36,0);
const GBEAM=new T.BoxGeometry(.62,.10,.07);
const GFLAG=(()=>{const c=new T.CatmullRomCurve3([V(.18,.68,0),V(.30,.54,0),V(.42,.40,0),V(.38,.20,0)]);return new T.TubeGeometry(c,12,.040,7)})();
function noteMesh(i){const g=new T.Group(),M=MN[i%3],q=(G,x=0,y=0,r=0)=>{const m=new T.Mesh(G,M);m.position.set(x,y,0);m.rotation.z=r;m.castShadow=true;g.add(m)};if(i%2){q(GHEAD,-.24);q(GSTEM,-.24);q(GHEAD,.32,.10);q(GSTEM,.32,.10);q(GBEAM,.22,.73,.18)}else{q(GHEAD);q(GSTEM);q(GFLAG)}return g}
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.82,m:.34},{L:.82,m:.34},{L:.82,m:.34}];
export const ready=()=>warm(MN,MP);
export default E=>{const{TG,ROWX,HOME,add,bone,hitFoe,shake,halo}=E,{dust,strip,ME,fwd,side,fling,trail,ROW,floaty,face,way}=kit(E,INK,SAW);
  const paper=(p,n,o)=>floaty(GPAPER,MP,p,n,{size:.085,sp:1.6,up:1.4,...o});
  // it dances on its way and always shows its face to the one who looks
  function note(a,b,T_,s,i,land,o={}){const g=noteMesh(i),ph=rnd(3);g.scale.setScalar(.0001);let on=true;add(g,f=>{const t=f.t-(o.wait||0);if(t<0)return true;const u=Math.min(1,t/T_),B=at(b),e=u**1.15;g.position.copy(at(a)).lerp(B,e).add(V(0,(o.arc??.25)*4*u*(1-u)+.07*Math.sin(t*16+ph)*(1-u),(o.z||0)*4*u*(1-u)));face(g);g.rotateZ(.28*Math.sin(t*13+ph));g.scale.setScalar(s*Math.min(1,u*6+.1));if(u>=1&&on){on=false;land&&land();return false}return true})}
  // a ring of sound that stands in the air and opens on its way along d
  function chord(p,d,go,r0,r1,life,W,o={}){const g=strip(72,false,o.c||BRASS),q=[],s=V(-d.z,0,d.x);add(g,f=>{const u=(f.t-(o.wait||0))/life;g.visible=u>=0;if(u<0)return true;const e=1-(1-Math.min(1,u))**1.6,r=r0+(r1-r0)*e,c=at(p).clone().addScaledVector(d,go*e);q.length=0;for(let i=0;i<=52;i++){const a=i/52*6.42;q.push(c.clone().addScaledVector(s,Math.cos(a)*r).add(V(0,Math.sin(a)*r*(1+.05*Math.sin(a*6+f.t*20)),0)))}g.userData.lay(q,W*(1-.5*u),1-sstep(u,.55,1));if(u>=1){g.userData.free();return false}return true})}
  function ringOut(p,r,life,W,o={}){const g=strip(80,true,o.c||BRASS),q=[];add(g,f=>{const u=(f.t-(o.wait||0))/life;g.visible=u>=0;if(u<0)return true;const R=r*(.15+.85*(1-(1-Math.min(1,u))**2));q.length=0;for(let i=0;i<=60;i++){const a=i/60*6.24;q.push(V(p.x+Math.cos(a)*R,.03,p.z-Math.sin(a)*R))}g.userData.lay(q,W*(1-.5*u),1-sstep(u,.5,1));if(u>=1){g.userData.free();return false}return true})}
  const cR=()=>bone('Saw',0,0,0);
  const cL=()=>bone('SawL',0,0,0);
  const clash=()=>cR().lerp(cL(),.5);
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),f=fwd(),s=side();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),7,.32,.9);paper(ME(.3),8);chord(ME(.15),V(0,0,1),0,.15,.5,.4,.05);shake(.06)}}
    if(k==='lunge'){const c=n?cL():cR(),o=F.at(.80).addScaledVector(f,-.24).addScaledVector(s,n?-.12:.12);halo(o,1.2,.18,0xffd8b8);chord(o,f,.30,.16,.62,.32,.075,{c:n?INK:BRASS});chord(o,f,.45,.10,.42,.30,.045,{c:n?INK:BRASS,wait:.04});paper(o,7,{size:.075});note(o,o.clone().add(V(rnd(.3),.75,rnd(.6))),.42,.42,n,null);hitFoe();fling(F,n?.40:.16,n?.15:.05,n?.52:.20);shake(n?.24:.15);if(!n)dust(ME(),5,.32,.8)}
    if(k==='notes'){const o=clash(),e=()=>F.at([.55,.85,1.15][n]),d=F.at(0).sub(ME()).setY(0),L=d.length();d.normalize();halo(o,1.1,.18,0xffe0b8);chord(o.clone().addScaledVector(d,.1),d,.7,.18,.55,.34,.07);chord(o.clone().addScaledVector(d,.1),d,.5,.12,.40,.32,.045,{c:INK,wait:.05});paper(o,3,{size:.07});shake(.09);
      for(let i=0;i<3;i++)note(o.clone(),()=>e().add(V(0,(i-1)*.16,0)),.30+.05*i,.44,n+i,()=>{const c=e();if(i===0){halo(c,1.2,.18,0xffd2c0);chord(c.clone().addScaledVector(d,-.2),d,.25,.15,.55,.30,.06,{c:INK});hitFoe();fling(F,n===2?.38:.18,n===2?.14:.06,n===2?.5:.28);shake(n===2?.2:.12)}paper(c,3,{size:.075})},{z:(i-1)*.45,arc:.18+.10*i})}
    if(k==='burst'){const c=ME(0),L=ROWX-HOME;
      if(n===0){dust(ME(),8,.34,1);for(const g of[cR,cL])trail(g,.52,.08,{life:.24,n:60,c:g===cR?BRASS:INK})}
      if(n===1){const o=clash();halo(o,2.2,.26,0xffe6c4);shake(.34);dust(ME(.03),12,.42,1.4);chord(o.clone().addScaledVector(f,.1),f,1.6,.22,1.5,.50,.12);chord(o.clone().addScaledVector(f,.1),f,1.3,.16,1.1,.50,.075,{c:INK,wait:.05});ringOut(c,L*1.18,.60,.15);ringOut(c,L*1.0,.62,.09,{c:INK,wait:.08});paper(o,16,{size:.10,sp:2.4,up:2});
        R.forEach((E,j)=>{for(let i=0;i<2;i++)note(o.clone(),()=>E.at(.6+.4*i),.30+.04*i,.46,j+i,i?null:()=>{const p=E.at(.75);halo(p,1.3,.2,0xffd2c0);chord(p.clone().addScaledVector(f,-.2),f,.3,.15,.62,.32,.065,{c:j%2?BRASS:INK});paper(p,7,{size:.085});hitFoe();fling(E,.38,.14,.54);if(!j){shake(.22)}},{arc:.35,z:.2*(i?1:-1)})})}
      if(n===2)paper(ME(1.2),8,{sp:1.8})}}
  // two spinning leaps, a clash on each landing, and a bow
  const{goHome,tick}=way({clip:'step',snd:[[.18,'step-leap',.4],[.74,'step-clash',.6],[.9,'step-leap',.4],[1.48,'step-clash',.8]],T:2.0,x0:.18,x1:1.46,turn:[1.10,1.46],ease:w=>w<.42?.48*(w/.42):w<.56?.48+.02*(w-.42)/.14:.50+.50*(w-.56)/.44,fx(z,t,past){
  const hit=()=>{const p=clash();halo(p,1.2,.2,0xffe0b8);ringOut(ME(0),.95,.42,.07);chord(p,fwd(),.2,.12,.50,.34,.055,{c:INK});paper(p,6);for(let i=0;i<2;i++)note(p.clone(),p.clone().add(V(rnd(.4),.8,(i?1:-1)*.45)),.5,.36,i+(t>1?1:0),null);dust(ME(.03),7,.32,.9);shake(.08)};
  if(past(.18)||past(.90)){dust(ME(),6,.32,.9);for(const g of[cR,cL])trail(g,.52,.06,{life:.22,n:56,c:g===cR?BRASS:INK})}
  if(past(.74)||past(1.48))hit()}});
  return{beat,tick,goHome}};
