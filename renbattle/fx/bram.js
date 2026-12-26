// Bram: bronze, oak and trodden earth. A gate, a palisade, and the ground that shakes. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep} from '../live-fx.js';
import {kit,GRAIN,solid,warm} from '../fx-kit.js';
export const GLOW=0xffdca8;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'bash',beats:[.16,.35],at:1,out:.82,run:{loop:'charge',fly:1,own:1,reach:1.24,go:.65,path:t=>sstep(t,.14,.38)}},
  {clip:'brace',beats:[.3,.62]},
  {clip:'line',beats:[.36,.7,1.31],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x9a6430,0xffe9c6,.95,.75];
const MS_=[solid(0x8d7f6c,{flat:1,rough:.95}),solid(0x6f6354,{flat:1,rough:.95}),solid(0xab9c84,{flat:1,rough:.95})];
const MB=[solid(0xe0a860,{flat:1,rough:.35,emi:.5}),solid(0xfff0d0,{flat:1,rough:.35,emi:.8})];
const MOAK=[solid(0x6e4a2c,{rough:.9,emi:.06}),solid(0x7d5634,{rough:.9,emi:.06}),solid(0x5e3f26,{rough:.9,emi:.06})];
const MTIP=solid(0xb98d5c,{rough:.9,emi:.08});
const MROPE=solid(0xb59a68,{rough:.95});
const GSTAKE=new T.CylinderGeometry(.075,.085,.80,9).translate(0,.40,0);
const GTIP=new T.ConeGeometry(.075,.20,9).translate(0,.90,0);
const GROPE=new T.TorusGeometry(.082,.020,5,14).rotateX(Math.PI/2);
function stake(h,i){const g=new T.Group(),q=new T.Group();for(const[G,M]of[[GSTAKE,MOAK[i%3]],[GTIP,MTIP],[GROPE,MROPE]]){const m=new T.Mesh(G,M);if(G===GROPE)m.position.y=.58;m.castShadow=true;q.add(m)}q.scale.setScalar(h);q.rotation.set(rnd(.05),i*1.3,-.16+rnd(.05));g.add(q);return g}
// a small copy of his gate: oak boards, a bronze rim and a boss
const MRIM=new T.MeshStandardMaterial({color:0xb98246,roughness:.42,metalness:.35,emissive:0x5a3a16,emissiveIntensity:.35});
function gate(){const g=new T.Group(),q=new T.Group(),d=new T.Mesh(new T.CylinderGeometry(.5,.5,.06,30).rotateZ(Math.PI/2),MOAK[1]),r=new T.Mesh(new T.TorusGeometry(.5,.050,8,36).rotateY(Math.PI/2),MRIM),b=new T.Mesh(new T.SphereGeometry(.13,14,10),MRIM);b.scale.x=.6;b.position.x=.04;q.add(d,r,b);for(const z of[-.25,0,.25]){const s=new T.Mesh(new T.BoxGeometry(.075,2*Math.sqrt(.25-z*z)*.96,.018),MOAK[2]);s.position.z=z+.09;q.add(s)}for(let i=0;i<8;i++){const a=i*.785,n=new T.Mesh(new T.SphereGeometry(.032,8,6),MRIM);n.position.set(.045,Math.sin(a)*.5,Math.cos(a)*.5);q.add(n)}q.traverse(m=>m.isMesh&&(m.castShadow=true));q.position.y=.44;g.add(q);return g}
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.92,m:.34},{L:.92,m:.34},{L:.92,m:.34}];
export const ready=()=>warm(MS_,MB,MOAK,MTIP,MROPE,MRIM);
export default E=>{const{TG,ROWX,ROWZ,HOME,HOMEZ,add,later,bone,hitFoe,shake,halo}=E,{puff,dust,bits,strip,ME,facing,fwd,fling,ROW,bow,way}=kit(E,INK,SAW);
  // the middle of the enemies, y high
  const MID=(y=.85)=>V(ROWX,y,ROWZ);
  const stones=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MS_[i%3],p,1,{size:.09,ax:1,ay:.75,fall:5.5,...o})};
  const sparks=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MB[i%2],p,1,{size:.045,...o})};
  const disc=()=>bone('Saw',0,0,0);
  // something that shoots up out of the ground, stands and sinks again
  function rise(g,p,life,o={}){g.position.copy(p).setY(-2);const H=o.h||1;add(g,f=>{const u=f.t-(o.wait||0);if(u<0)return true;const a=Math.min(1,u/.13),z=sstep(u,life-.26,life),b=a<1?EO(a):1+.05*Math.exp(-(u-.13)*9)*Math.cos((u-.13)*30);g.position.set(p.x,-H*(1-b)-H*1.05*z,p.z);return u<life});later(o.wait||0,()=>{stones(p.clone().setY(.05),2,{speed:.9,up:1.5,size:.06});puff(p.clone().setY(.06),1,.30,{life:.6})})}
  // a ring that runs out over the ground
  function ringOut(p,r,life,W,o={}){const g=strip(80,true,o.c),q=[];add(g,f=>{const u=(f.t-(o.wait||0))/life;g.visible=u>=0;if(u<0)return true;const R=r*(.2+.8*(1-(1-Math.min(1,u))**2));q.length=0;const A=o.arc??3.1416;for(let i=0;i<=56;i++){const a=(i/56*2-1)*A+(o.a??0);q.push(V(p.x+Math.cos(a)*R,.03,p.z-Math.sin(a)*R))}g.userData.lay(q,W*(1-.5*u),1-sstep(u,.5,1));if(u>=1){g.userData.free();return false}return true})}
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),10,.36,.9);stones(ME(.05),5,{speed:1});shake(.09)}}
    if(k==='bash'){if(n===0){dust(ME(),9,.38,1.1);stones(ME(.05),4,{dir:facing()+Math.PI,fan:1.4,speed:1.4})}
      if(n===1){const f=fwd(),o=F.at(.75).addScaledVector(f,-.30);halo(o,1.5,.18,0xffe0b0);sparks(o,16,{dir:facing(),fan:3.2,speed:3,up:2});dust(F.at(0).setY(.03),9,.40,1.1);stones(F.at(.1),7,{speed:1.8,up:2.4});bow(o.clone(),f,.62,.34,.26,.10,[0xb07a40,0xfff0d4,.95,.7],{arc:1.2,tilt:90});bow(o.clone(),f,.62,.34,.26,.10,[0xb07a40,0xfff0d4,.95,.7],{arc:1.2});hitFoe();fling(F,.46,.20,.56);shake(.30)}}
    if(k==='brace'){if(n===0)dust(ME(),5,.3,.7);
      if(n===1){const c=ME(0);shake(.20);dust(disc().setY(.03),12,.42,1.2);stones(disc().setY(.05),9,{speed:1.6,up:2.4});ringOut(c,1.35,.5,.10);[-1.82,-.91,.91,1.82].forEach((a,i)=>{const A=facing()+a,g=gate();g.rotation.y=A;g.scale.setScalar(.62);const p=c.clone().add(V(Math.cos(A)*.92,0,-Math.sin(A)*.92));rise(g,p,1.25,{h:.75,wait:.05+.05*(i===1||i===2?0:1)})});later(.10,()=>{halo(ME(.9),1.6,.4,0xffe0b0);sparks(ME(.5),12,{speed:1.6,up:2.4})})}}
    if(k==='line'){if(n<2){const o=disc();halo(o,1.0+.2*n,.22,0xffe6c0);sparks(o.addScaledVector(fwd(),.15),6,{dir:facing(),fan:2.4,speed:2,up:1.2});ringOut(ME(0),1.6+.5*n,.45,.07);R.forEach(E=>later(.10,()=>E.flinch()));shake(.07)}
      if(n===2){const o=ME(0).addScaledVector(fwd(),.55),L=ROWX-HOME;shake(.34);dust(disc().setY(.03),14,.50,1.5);stones(disc().setY(.05),14,{speed:2.4,up:3});ringOut(ME(0),L*1.15,.55,.18,{arc:1.15,a:facing()});ringOut(ME(0),L*1.0,.6,.10,{arc:1.05,a:facing(),wait:.07});
        // the palisade stands in front of the whole team, a little bent toward the enemies
        const Z=E.OWNZ||[HOMEZ],z0=(Math.min(...Z)+Math.max(...Z))/2,Wd=Math.max(...Z)-Math.min(...Z)+1.3,x0=HOME+.95,m=Math.round(Wd/.24);for(let i=0;i<=m;i++){const s=i/m*2-1;rise(stake(.80+.16*((i*7)%5)/4,i),V(x0+.30*(1-s*s),0,z0+s*Wd/2),1.0,{h:1.05,wait:.05+.16*Math.abs(s)})}
        R.forEach((E,j)=>later(.24+.02*Math.abs(j-(N-1)/2),()=>{dust(E.at(0).setY(.03),7,.36,1);stones(E.at(.05),5,{speed:1.4,up:2.4});sparks(E.at(.7),4,{speed:1.6});hitFoe();fling(E,.14,.14,.46);if(!j)shake(.22)}))}}}
  // tucked in behind the shield he rolls home like a wheel
  const{goHome,tick}=way({clip:'roll',snd:[[.14,'gate-tuck',.3],[.24,'gate-roll',1.2],[1.44,'gate-stand',.4]],T:1.95,x0:.20,x1:1.42,turn:[1.28,1.62],ease:w=>w*w*(3-2*w)*.45+w*.55,fx(z,t,past){
  if(past(.16)){dust(ME(),9,.38,1);stones(ME(.05),4,{speed:1.2})}
  if(t>.24&&t<1.42&&(t*24|0)!==(z.k??-1)){z.k=t*24|0;const d=z.h.clone().sub(z.p).normalize();puff(ME(.06),1,.34,{v:d.clone().multiplyScalar(-.7).setY(.4),life:.55,r:.08});if(z.k%2)stones(ME(.05),1,{dir:Math.atan2(d.z,-d.x),fan:1.2,speed:1.5,up:1.4,size:.055})}
  if(past(1.44)){dust(ME(),11,.40,1.1);shake(.09)}}});
  return{beat,tick,goHome}};
