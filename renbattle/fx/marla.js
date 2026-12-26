// Marla: green marsh water, reeds, and the line on her rod. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,clamp,dot,EO,sstep} from '../live-fx.js';
import {kit,crestGeo,crestMat,ball,solid,leafGeo,GLEAF,two,warm} from '../fx-kit.js';
export const GLOW=0xc8f0d8;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'jab',beats:[.24,.38,.7],at:1,out:.92,run:{loop:'charge',fly:1,own:1,reach:1.72,go:.75,path:t=>.35*sstep(t,.0,.2)+.65*sstep(t,.26,.40)-.14*sstep(t,.54,.72)}},
  {clip:'snare',beats:[.44,.62,1.12,1.28],at:1},
  {clip:'bog',beats:[.36,.62,1.1],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x3f9a80,0xeafff4,.95,.80,.34];
const BOG=Object.assign([0x17493e,0x2c7c68,0x74c4a4,0xeefcf4],{foam:.3});
const WET={rough:.25,emi:0x0c2c24};
const MW=[solid(0x7cccb0,{rough:.15,emi:.3}),solid(0xe4fcf0,{rough:.15,emi:.3}),solid(0x3c9478,{rough:.15,emi:.3})];
const MR=[two(0x5c8c3c),two(0x3f7434),two(0x86ac50)];
const MLINE=new T.MeshStandardMaterial({color:0xf0ead6,roughness:.7,emissive:0x8a8672,emissiveIntensity:.5});
const MROPE=new T.MeshStandardMaterial({color:0xc9ae78,roughness:.9});
const T_FOAM=Object.assign(dot([[0,'rgba(240,254,248,.62)'],[.5,'rgba(206,236,224,.24)'],[1,'rgba(190,228,214,0)']]),{dust:1});
// a reed: three long blades that shoot up, sway and sink
const GREED=(()=>{const g=leafGeo(.075,.0);g.translate(.5,0,0);g.rotateZ(1.5708);return g})();
const GCAT=new T.CapsuleGeometry(.035,.17,4,8);
const MCAT=solid(0x6a4630,{rough:.95});
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.92,m:.34},{L:.92,m:.34},{L:.92,m:.34}];
export const ready=()=>warm(MW,MR,MLINE,MROPE,MCAT);
export default E=>{const{TG,add,later,hitFoe,shake,halo}=E,{dust,bits,crest,soft,ME,facing,fwd,side,fling,trail,edge,ROW,cord,floaty,way}=kit(E,INK,SAW);
  const drops=(p,n,o={})=>{for(let i=0;i<n;i++)bits(ball,MW[i%3],p,1,{size:.034,fall:5.5,ax:1,ay:.85,...o})};
  const leaves=(p,n,o)=>floaty(GLEAF,MR,p,n,{size:.13,...o});
  const spray=(p,n,s,o)=>soft(T_FOAM,p,n,s,{up:.4,life:.6,...o});
  const tip=()=>edge(.97);
  function reeds(p,h,life,o={}){const g=new T.Group(),B=[];for(let i=0;i<4;i++){const m=new T.Mesh(GREED,MR[i%3]);m.scale.set(1,.7+.3*((i*7%4)/4),1);m.rotation.set(rnd(.7),i*1.7,rnd(.7));m.castShadow=true;g.add(m);B.push([m,m.rotation.z])}const c=new T.Mesh(GCAT,MCAT);c.position.y=.86;g.add(c);const s=new T.Mesh(new T.CylinderGeometry(.010,.014,.86,5).translate(0,.43,0),MR[1]);g.add(s);g.position.copy(p).setY(0);g.rotation.y=rnd(6);add(g,f=>{const u=f.t-(o.wait||0);if(u<0){g.scale.setScalar(.0001);return true}const a=Math.min(1,u/.16),z=sstep(u,life-.28,life);g.scale.set(h*(.5+.5*a)*(1-z*.5)+.0001,h*(a<1?EO(a):1+.12*Math.exp(-(u-.16)*8)*Math.cos((u-.16)*22))*(1-z)+.0001,h*(.5+.5*a)*(1-z*.5)+.0001);for(const[m,r]of B)m.rotation.z=r+.12*Math.sin(u*8+r*9)*Math.exp(-u*.8);return u<life})}
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(edge(.5).setY(.03),8,.32,.8);leaves(edge(.9).setY(.2),4);shake(.05)}}
    if(k==='jab'){if(n===0){dust(ME(),6,.34,.9);trail(tip,.15,.085,{hold:.05,fade:.18,n:40})}
      if(n===1){const f=fwd(),o=F.at(.8).addScaledVector(f,-.22);drops(o,14,{dir:facing(),fan:2.8,speed:2.4,up:2});halo(o,.9,.14,0xe0fff0);F.flinch();shake(.12)}
      if(n===2){const f=fwd(),o=F.at(0).setY(0),d=f.clone().negate();trail(tip,.16,.10,{hold:.05,fade:.2,n:40});crest(BOG,o.clone().addScaledVector(d,-.10),d,1.0,.72,{...WET,life:.58,go:.45});drops(o.clone().setY(.5),16,{dir:facing()+Math.PI,fan:2.6,speed:2.2,up:2.6,size:.042});leaves(o.clone().setY(.7),5);for(const s of[.42,-.46])reeds(o.clone().addScaledVector(side(),s),.72,1.0);hitFoe();fling(F,-.26,.10,.5);shake(.24)}}
    if(k==='snare'){if(n===0)trail(tip,.22,.075,{hold:.03,fade:.2,n:50});
      if(n===1){let hit=false,free=false;const a=tip(),b=()=>F.at(.62),L=.30,ring=new T.Group();for(const y of[-.16,0,.16]){const m=new T.Mesh(new T.TorusGeometry(1,.075,7,26),MROPE);m.rotation.x=1.5708;m.rotation.y=y*.9;m.position.y=y*1.6;m.castShadow=true;ring.add(m)}
        const pos=()=>ring.position;add(ring,f=>{const u=Math.min(1,f.t/L);if(u<1){ring.position.copy(a).lerp(b(),u).add(V(0,.55*4*u*(1-u),0));ring.rotation.set(0,f.t*14,.5*(1-u));ring.scale.setScalar(.10+.36*u)}else{if(!hit){hit=true;F.flinch();drops(F.at(.3),6,{speed:1.2});shake(.08)}const v=Math.min(1,(f.t-L)/.14);ring.position.copy(b());ring.rotation.set(0,0,0);ring.scale.setScalar(.46-.16*EO(v))}return f.t<1.25});
        cord(tip,()=>pos(),t=>t>1.02,.009,MLINE,{sag:t=>t<L?.04:.16*(1-sstep(t,.36,.52))})}
      if(n===2)reeds(F.at(0).add(V(-.1,0,.42)),.6,.9);
      if(n===3){const o=F.at(0).setY(0),d=fwd().negate();crest(BOG,o.clone(),d,1.0,.62,{...WET,life:.55,go:.35});drops(o.clone().setY(.3),20,{speed:2,up:3.2,size:.042});leaves(o.clone().setY(.8),7,{up:1.3});spray(o.clone().setY(.2),4,.5);for(let i=0;i<4;i++)reeds(o.clone().add(V(Math.cos(i*1.57+.5)*.46,0,Math.sin(i*1.57+.5)*.46)),.62+.1*(i%2),1.0,{wait:.02*i});hitFoe();fling(F,-.34,.26,.62);shake(.22)}}
    if(k==='bog'){if(n===0){dust(ME(),7,.34,1);trail(tip,.80,.10,{life:.24,n:60});for(let i=0;i<14;i++)later(i*.05,()=>drops(tip().setY(.08),2,{speed:1.2,up:1.6}))}
      if(n===1)spray(ME(.1),5,.5,{sp:1.4});
      if(n===2){const d=fwd(),o=ME();shake(.18);dust(ME(.03).addScaledVector(d,.5),7,.34,1.1);drops(tip(),12,{dir:facing(),fan:2,speed:2.6,up:2,size:.042});
        R.forEach((E,j)=>{const e=E.at(0).setY(0),v=e.clone().sub(o),D=v.length();v.normalize();crest(BOG,o.clone().addScaledVector(v,.6),v,.85,.46,{...WET,life:.40,go:D-1.0,sink:.75});for(let i=1;i<4;i++)reeds(o.clone().addScaledVector(v,.7+(D-1.1)*i/4).addScaledVector(V(-v.z,0,v.x),i%2?.16:-.16),.34+.07*i,.8,{wait:.06*i});
          later(.26,()=>{const s=V(-v.z,0,v.x);crest(BOG,e.clone().addScaledVector(v,-.30),v,1.05,.80,{...WET,life:.6,go:.35});for(let i=0;i<4;i++)reeds(e.clone().addScaledVector(s,-.5+.33*i).addScaledVector(v,.12*(i%2)),.70+.12*(i%2),1.1,{wait:.02*i});drops(E.at(.5),9,{dir:facing(),fan:3,speed:2,up:2.8,size:.042});leaves(E.at(.9),3);hitFoe();fling(E,.22,.13,.52);if(!j){shake(.2)}})})}}}
  // the two walls of water her heels throw up
  function wake(z,q){const d=z.h.clone().sub(z.p).normalize(),s=V(-d.z,0,d.x).multiplyScalar(q),m=new T.Mesh(crestGeo(BOG),crestMat(WET));m.castShadow=true;m.rotation.y=Math.atan2(-s.z,s.x);add(m,f=>{const t=z.on?z.t:9,a=sstep(t,.80,.95),b=sstep(t,1.34,1.52);if(b>=1)return false;m.position.copy(ME()).addScaledVector(d,-.34).addScaledVector(s,.20);m.scale.set(.30,(.30+.03*Math.sin(t*22+q))*a*(1-b)+.0001,.95*a+.0001);return true})}
  // she casts to her own place, and her line pulls her home on her heels
  const{goHome,tick}=way({clip:'reel',snd:[[.36,'reel-cast',.3],[.72,'reel-ride',.75],[1.5,'reel-stop',.4]],T:2.1,x0:.72,x1:1.50,turn:[1.44,1.82],fx(z,t,past){if(past(.10))dust(ME(),4,.28,.6);if(past(.36))trail(tip,.18,.06,{hold:.03,fade:.18,n:44});if(past(.46)){const a=tip(),h=z.h.clone().addScaledVector(z.h.clone().sub(z.p).normalize(),.55).setY(.04),e=()=>{const u=clamp((z.t-.46)/.17,0,1);return a.clone().lerp(h,u).add(V(0,.5*4*u*(1-u),0))};cord(tip,e,()=>!z.on||z.t>1.50,.009,MLINE,{sag:()=>.10*(1-sstep(z.t,.60,.74))})}
  if(past(.63)){const h=z.h.clone().addScaledVector(z.h.clone().sub(z.p).normalize(),.55);drops(h,6,{speed:1,up:1.6});reeds(h.clone().add(V(.05,0,.2)),.5,1.1)}if(past(.76)){drops(ME(.05),10,{speed:1.8,up:1.8});shake(.05)}
  if(t>.76&&t<1.46){const d=z.h.clone().sub(z.p).normalize(),s=V(-d.z,0,d.x);for(const q of[1,-1])if(Math.random()<.75){const e=ME(.04).addScaledVector(d,.10).addScaledVector(s,.12*q);spray(e,1,.34,{v:s.clone().multiplyScalar(1.5*q).addScaledVector(d,-.6),up:.7});drops(e,1,{dir:Math.atan2(-s.z*q,s.x*q),fan:.6,speed:2,up:1.6,size:.036})}}if(past(.80)){for(const q of[1,-1])wake(z,q)}if(past(1.80)){dust(ME(),6,.32,.8)}}});
  return{beat,tick,goHome}};
