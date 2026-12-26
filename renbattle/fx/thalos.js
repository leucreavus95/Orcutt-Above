// Thalos: the deep sea, coral, and the weight of an anchor. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,dot,EO,sstep,at} from '../live-fx.js';
import {kit,ball,solid,warm} from '../fx-kit.js';
export const GLOW=0xa8ecff;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'lance',beats:[.2,.38,.68],at:1,out:.88,run:{loop:'charge',fly:1,own:1,reach:1.62,go:.75,path:t=>sstep(t,.05,.37)}},
  {clip:'blades',beats:[.44,.86,1.28],at:1,each:1},
  {clip:'current',beats:[.5,.78,1.04],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x1f7a9c,0xeefdfb,.95,.85,.42];
const SEA=Object.assign([0x0f3a6e,0x1a6f9c,0x4cc0cc,0xf2fdfb],{foam:1});
const WET={rough:.22,emi:0x0a2c50};
const MW=[solid(0x6cd4dc,{rough:.15,emi:.3}),solid(0xe8f8ff,{rough:.15,emi:.3}),solid(0x2a8fb4,{rough:.15,emi:.3})];
const T_FOAM=Object.assign(dot([[0,'rgba(248,254,255,.70)'],[.5,'rgba(226,244,252,.26)'],[1,'rgba(210,236,250,0)']]),{dust:1});
const MCO=[solid(0xe8604c,{rough:.7,emi:.22}),solid(0xf28a66,{rough:.7,emi:.22}),solid(0xd4486a,{rough:.7,emi:.22})];
const MIRON=solid(0x3c4a58,{rough:.5});
// a branch of coral: round arms that fork, blunt at their ends
const GARM=new T.CapsuleGeometry(.5,1,4,9).translate(0,.5,0);
function coralAt(h,i){const g=new T.Group(),M=MCO[i%3],arm=(p,a,b,l,r,d)=>{const q=new T.Group();q.position.copy(p);q.rotation.set(a,0,b);const m=new T.Mesh(GARM,M);m.scale.set(r,l,r);m.castShadow=true;q.add(m);g.add(q);if(d>0){q.updateMatrix();const e=V(0,l*1.0,0).applyMatrix4(q.matrix);for(const s of[1,-1])arm(e,a+s*.34*(d%2?1:.4)+.12*Math.sin(i+d),b+s*(d%2?.5:.62)+.1,l*.72,r*.78,d-1)}};arm(V(0,-.05,0),0,.10*Math.sin(i*2),.34,.11,2);g.scale.setScalar(h);return g}
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.84,m:.34},{L:.84,m:.34},{L:.84,m:.34}];
// one long wave: its outline from the back over the crest and under the lip to its foot, first as a round swell, then curled over
const WN=24,WC=72,outline=P=>new T.CatmullRomCurve3(P.map(([x,y])=>V(x,y,0))).getPoints(WN-1),CURL=outline([[-1.15,0],[-.80,.20],[-.45,.52],[-.10,.84],[.24,1],[.52,.95],[.68,.76],[.64,.58],[.47,.62],[.28,.62],[.12,.46],[.08,.24],[.20,.07],[.48,0]]),SWELL=Array.from({length:WN},(_,j)=>{const u=j/(WN-1);return V(-1.15+1.63*u,Math.sin(Math.PI*u)**1.25*.86,0)});
const MWAVE=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,emissive:0x0d5a78,emissiveIntensity:.42,transparent:true,side:T.DoubleSide});
const wave=()=>{const n=(WC+1)*WN,X=[],g=new T.BufferGeometry();for(let i=0;i<WC;i++)for(let j=0;j<WN-1;j++){const a=i*WN+j,b=a+WN;X.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*4),4));g.setIndex(X);const m=new T.Mesh(g,MWAVE);m.frustumCulled=false;m.renderOrder=3;return m};
const HUE=[0x1f86a8,0x46b9cc,0x9be4e6,0xf6fefd].map(c=>new T.Color(c));
export const ready=()=>[...warm(MW,MCO,MIRON),wave()];
export default E=>{const{TG,ROWX,ROWZ,HOME,HOMEZ,add,later,bone,hitFoe,shake,halo}=E,{dust,bits,strip,crest,soft,ME,facing,fwd,side,fling,trail,ROW,bow,way}=kit(E,INK,SAW);
  // the middle of the enemies, y high
  const MID=(y=.85)=>V(ROWX,y,ROWZ);
  const drops=(p,n,o={})=>{for(let i=0;i<n;i++)bits(ball,MW[i%3],p,1,{size:.034,fall:5.5,ax:1,ay:.85,...o})};
  const spray=(p,n,s,o)=>soft(T_FOAM,p,n,s,{up:.4,life:.6,...o});
  const head=()=>bone('Saw',0,.70,0);
  function coral(p,h,life,i=0,o={}){const g=coralAt(1,i),r=rnd(3);g.position.copy(p).setY(0);g.rotation.set(o.lx||0,r,o.lz||0);g.scale.setScalar(.0001);add(g,f=>{const u=f.t-(o.wait||0);if(u<0)return true;const a=Math.min(1,u/.16),z=sstep(u,life-.26,life),e=h*(EO(a)+.10*Math.sin(Math.min(1,u/.32)*3.14)*(a>=1?1:0))*(1-z)+.0001;g.scale.set(e,e,e);return u<life})}
  // a ring of water that runs out, flat on the ground
  function ripple(p,r,life,W,o={}){const g=strip(72,true),q=[];add(g,f=>{const u=(f.t-(o.wait||0))/life;g.visible=u>=0;if(u<0)return true;const R=o.inn?r*(1-.85*u):r*(.2+.8*(1-(1-Math.min(1,u))**2)),c=at(p);q.length=0;for(let i=0;i<=52;i++){const a=i/52*6.2832*.99+(o.spin||0)*u;q.push(V(c.x+Math.cos(a)*R,.03,c.z-Math.sin(a)*R))}g.userData.lay(q,W*(1-.4*u),Math.min(1,u*6)*(1-sstep(u,.55,1)));if(u>=1){g.userData.free();return false}return true})}
  // a wave of a few big round crests, W wide: each rears up, curls over and breaks a little before or after its neighbor, then all of it runs out flat and thin.
  // The water is lighter and thinner toward the crest, with foam only along the lip; both ends get low and fade
  function roller(p,dir,W,h,go,L=.95){const m=wave(),g=m.geometry,P=g.attributes.position,C=g.attributes.color,K=Math.max(1.5,Math.min(3.5,W/1.45)),f0=rnd(3),c=new T.Color();m.rotation.y=Math.atan2(-dir.z,dir.x);
    add(m,f=>{const u=f.t/L;if(u>=1){g.dispose();return false}m.position.copy(p).addScaledVector(dir,go*(1-(1-u)**1.7));
      for(let i=0;i<=WC;i++){const s=i/WC*2-1,q=.5+.5*Math.cos(s*Math.PI*K+f0),e=Math.sqrt(Math.max(0,1-s*s)),v=u-.07*(1-q)-.05*s*s,up=EO(Math.max(0,Math.min(1,v/.26))),b=sstep(v,.10,.40),z=sstep(v,.44,.86),H=h*(.50+.62*q)*(.25+.75*e)*up,lie=1-.93*z,A=sstep(1-Math.abs(s),0,.30)*(1-sstep(u,.60,1));
        for(let j=0;j<WN;j++){const o=i*WN+j,a=SWELL[j],k=CURL[j],y=a.y+(k.y-a.y)*b,x=a.x+(k.x-a.x)*b,r=j/(WN-1),n=.5+.5*Math.sin(s*W*7+j*.9+f0+2*Math.sin(s*W*3+u*6));
          P.setXYZ(o,x*h*.80*(.55+.45*e)+z*.55*h*y+.46*(q-.5)*h-.30*s*s,y*H*lie+.012,s*W/2);
          const lip=sstep(r,.33,.43)*(1-sstep(r,.55,.64)),foam=Math.max(lip*(.35+.65*b)*(.35+.65*sstep(n,.15,.6))*(.45+.55*q),.55*b*sstep(r,.93,1)*sstep(n,.3,.7),z*.75*sstep(n,.30,.80));c.copy(HUE[0]).lerp(HUE[1],sstep(y,.05,.65)*.8+.2*Math.sin(s*W*4.3+f0)**2).lerp(HUE[2],.75*sstep(y,.60,1)).lerp(HUE[3],foam);C.setXYZW(o,c.r,c.g,c.b,A*(.80-.22*y+.36*foam-.42*z*(1-foam)))}}
      P.needsUpdate=C.needsUpdate=true;g.computeVertexNormals();return true})}
  const splash=(p,k=1)=>{drops(p.clone().setY(.12),Math.round(18*k),{speed:1.8*k,up:3.2*k,size:.046});spray(p.clone().setY(.15),Math.round(6*k),.55*k,{sp:1.1});ripple(p,1.0*k,.55,.075);ripple(p,.65*k,.5,.05,{wait:.10})};
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),f=fwd(),s=side();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),8,.34,.9);drops(ME(.2),7,{speed:1.2,up:1});shake(.08)}}
    if(k==='lance'){if(n===0){dust(ME(),6,.34,.9);trail(head,.19,.15,{hold:.05,fade:.22,n:50})}
      if(n===1){const e=F.at(0).setY(0),o=F.at(.75).addScaledVector(f,-.2);crest(SEA,e.clone().addScaledVector(f,-.45),f,1.1,.80,{...WET,life:.55,go:.5});drops(o,20,{dir:facing(),fan:2.8,speed:2.8,up:2.6,size:.046});spray(o,5,.5);halo(o,1.4,.2,0xc8f6ff);[[0,-.34,1.0],[.30,-.12,.78],[-.32,-.10,.84],[.20,.28,.62],[-.18,.30,.70]].forEach(([z,x,h],i)=>coral(e.clone().addScaledVector(s,z).addScaledVector(f,x),h*.95,.85,i,{wait:.02*i,lz:-.25*Math.sign(-x)*.6}));hitFoe();fling(F,.34,.16,.54);shake(.28)}
      if(n===2){const o=F.at(.6);drops(o,10,{dir:facing()+Math.PI,fan:1.6,speed:2.2,up:1.6});for(let i=0;i<7;i++)bits(GARM,MCO[i%3],o,1,{size:.07,ax:.45,ay:.8,speed:1.6,up:2});F.flinch();shake(.09)}}
    if(k==='blades'){const t0=E.HITS&&E.HITS[n]||(N?R[(R.indexOf(F)+n)%N]:F),q=[1,-1,0][n],o=ME([.80,.80,.70][n]).addScaledVector(f,.8),e=t0.at(.8),d=e.clone().sub(o).setY(0),L=d.length();d.normalize();dust(ME(),4,.28,.6);trail(head,.16,.13,{hold:.03,fade:.2,n:44});shake(.07);
      const tilt=[18,-18,84][n];bow(o.clone().addScaledVector(d,-.15),d,.80,L+.4,.36,.20,INK,{tilt,arc:1.2});bow(o.clone().addScaledVector(d,-.3),d,.62,L+.4,.38,.09,INK,{tilt,arc:1.0,wait:.03});for(let i=0;i<6;i++)later(.04*i,()=>{const p=o.clone().addScaledVector(d,L*(1-(1-.111*i)**1.7));drops(p,2,{speed:.8,up:1,size:.034});spray(p.clone().setY(.6),1,.32,{life:.4})});
      later(.21,()=>{const c=t0.at(.8);halo(c,1.3,.18,0xc8f6ff);drops(c,14,{speed:2.4,up:2.6,size:.046});spray(c,4,.5);crest(SEA,t0.at(0).setY(0).addScaledVector(d,-.3),d,.8,.46,{...WET,life:.5,go:.4});hitFoe();fling(t0,.32,.11,.5);shake(.16)})}
    if(k==='current'){const w=MID(0).setY(0),Wd=N>1?Math.abs(R[N-1].at(0).z-R[0].at(0).z)+1.3:1.5;
      if(n===0){dust(ME(),7,.34,1);trail(head,.28,.14,{hold:.05,fade:.22,n:50})}
      if(n===1){const p=head().setY(0);splash(p,1.15);dust(p.clone().setY(.03),8,.4,1.2);shake(.28);R.forEach((E,j)=>{const c=E.at(0).setY(0);ripple(()=>E.at(0).setY(0),.85,.75,.07,{inn:1,spin:4,wait:.04*j});ripple(()=>E.at(0).setY(0),.70,.70,.05,{inn:1,spin:5,wait:.12+.04*j});drops(c.clone().setY(.1),4,{speed:.7,up:1.2})})}
      if(n===2){const d=f.clone().multiplyScalar(-1),b=V(ROWX,0,w.z).addScaledVector(f,1.15);shake(.12);
        roller(b,d,Wd*1.08,1.08,2.05);for(let i=0;i<9;i++)later(.20+.012*i,()=>{const e=(i-4)/4.6;spray(b.clone().addScaledVector(d,1.0+rnd(.1)).addScaledVector(s,e*Wd*.46).setY(.62*(1-.4*e*e)),1,.34,{v:d.clone().multiplyScalar(1.5),up:.2,life:.4})});
        R.forEach((E,j)=>later(.24+.02*Math.abs(j-(N-1)/2),()=>{const c=E.at(0).setY(0);drops(E.at(.7),14,{dir:facing()+Math.PI,fan:3,speed:2.4,up:2.8,size:.046});spray(E.at(.45),6,.6);for(const q of[1,-1])spray(c.clone().addScaledVector(s,q*.32).setY(.3),2,.45,{up:.9});hitFoe();fling(E,-.48,.12,.66);if(!j){shake(.26)}}));
        // it breaks and runs out: foam that slides on over the ground and thins, and rings where the last of it falls
        for(let i=0;i<16;i++)later(.42+.014*i,()=>{const e=((i*7)%16)/15*2-1,p=b.clone().addScaledVector(d,1.55+rnd(.18)).addScaledVector(s,e*Wd*.46).setY(.10);spray(p,2,.42,{v:d.clone().multiplyScalar(1.3*(1-.4*e*e)),up:.05,life:.75});if(i%3===0)drops(p.setY(.2),3,{dir:facing()+Math.PI,fan:1.6,speed:1.7,up:1.5,size:.036});if(i%4===1)ripple(p.clone().addScaledVector(d,.35),.55,.65,.045)})}}}
  // he dives into the ground as if it were the sea, swims home and leaps out
  const{goHome,tick}=way({clip:'dive',snd:[[.3,'deep-in',.5],[.45,'deep-swim',.95],[1.38,'deep-out',.6]],T:2.15,x0:.24,x1:1.60,turn:[1.52,1.90],ease:w=>w*w*(3-2*w)*.4+w*.6,fx(z,t,past){const d=z.h.clone().sub(z.p).normalize(),sd=V(-d.z,0,d.x);
  if(past(.30)){splash(ME(0).addScaledVector(d,.35),1.25);shake(.10)}
  if(past(.40))splash(ME(0),.8);
  if(t>.42&&t<1.38){const m=t*22|0;if(m!==z.k){z.k=m;const p=ME(0).addScaledVector(d,.30);for(const q of[1,-1])spray(p.clone().addScaledVector(sd,q*.20).setY(.06),1,.30,{v:sd.clone().multiplyScalar(q*1.1).addScaledVector(d,-.3),up:.3});drops(p.clone().setY(.08),1,{speed:.9,up:1.5,size:.036});if(m%5===0)ripple(p,.70,.6,.045)}}
  if(past(.46))for(const q of[1,-1])trail(()=>ME(0).addScaledVector(d,-.05).addScaledVector(sd,q*(.24+.05*Math.sin(z.t*14))).setY(.03),.90,.055,{flat:1,life:.42,n:60});
  if(past(1.38)){splash(ME(0),1.25);shake(.08)}
  if(past(1.76)){dust(ME(.03),9,.36,1);drops(ME(.2),10,{speed:1.6,up:1.4});shake(.08)}}});
  return{beat,tick,goHome}};
