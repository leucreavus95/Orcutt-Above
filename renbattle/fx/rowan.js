// Rowan: the red cloth of the banner and the gold of its hem. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,EO,sstep} from '../live-fx.js';
import {kit,GRAIN,solid,GPETAL,two,warm} from '../fx-kit.js';
export const GLOW=0xffdc96;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'rally',beats:[.24,.5,.8,1.48]},
  {clip:'feint',beats:[.12,.3,.64,.76],at:1,out:.98,run:{loop:'charge',fly:1,own:1,reach:1.95,go:.75,path:t=>.5*sstep(t,.02,.32)+.5*sstep(t,.62,.78)}},
  {clip:'sweep',beats:[.34,.58,.76,1.1],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x9a1f1c,0xffd98c,.95,.92,.16];
const GILD=[0xd99a34,0xfff0c4,.95,.8,.45];
const MR=[two(0xa8231e),two(0x7e1716),two(0xe2b055,.3)];
const MG=[solid(0xf0bd58,{flat:1,emi:.5}),solid(0xffe2a0,{flat:1,emi:.6})];
// a pennant that springs up out of the ground beside a friend, and waves
const PEN=(()=>{const g=new T.PlaneGeometry(.46,.30,10,1);g.translate(.23,0,0);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,P.getY(i)*(1-P.getX(i)/.50));return g})();
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.95,m:.34},{L:.95,m:.34},{L:.95,m:.34}];
export const ready=()=>warm(MR,MG);
export default E=>{const{TG,ROWX,HOME,add,later,bone,hitFoe,shake,halo}=E,{dust,bits,ME,facing,fwd,fling,trail,saw,edge,ROW,TEAM,swirl,bow,floaty,way}=kit(E,INK,SAW);
  const glints=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MG[i%2],p,1,{size:.06,...o})};
  // the free corner of the flag
  const corner=()=>bone('Saw',.50,saw().L-saw().m-.30,0);
  const shreds=(p,n,o)=>floaty(GPETAL,MR,p,n,{size:.13,...o});
  function pennant(p,life,o={}){const g=new T.Group(),c=PEN.clone(),b=c.attributes.position.array.slice(),f1=new T.Mesh(c,MR[0]),st=new T.Mesh(new T.CylinderGeometry(.016,.02,1,8).translate(0,.5,0),MG[0]),k=new T.Mesh(new T.OctahedronGeometry(.045),MG[1]);f1.position.y=.84;k.position.y=1.03;k.scale.y=1.6;f1.castShadow=st.castShadow=true;g.add(f1,st,k);g.position.copy(p);add(g,f=>{const u=f.t-(o.wait||0);if(u<0){g.scale.setScalar(.0001);return true}const a=Math.min(1,u/.18),z=sstep(u,life-.25,life),e=(a<1?EO(a)*1.0:1+.10*Math.exp(-(u-.18)*9)*Math.cos((u-.18)*24))*(1-z);g.scale.set(1.05*(1-z)+.0001,1.05*e+.0001,1.05*(1-z)+.0001);const P=c.attributes.position;for(let i=0;i<P.count;i++){const x=b[i*3];P.setZ(i,.05*x/.46*Math.sin(x*13-u*11));P.setY(i,b[i*3+1]+.02*x*Math.sin(u*9))}P.needsUpdate=true;if(z>=1){c.dispose();return false}return true})}
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(edge(.5).setY(.03),8,.32,.8);shreds(()=>corner().setY(.15),4,{up:.8});shake(.05)}}
    if(k==='rally'){if(n===0)dust(ME(),4,.28,.5);if(n===1||n===2){trail(corner,.32,.075,{life:.20,n:56});shreds(corner,3,{up:.3})}
      if(n===3){const o=edge(-1).setY(0);shake(.16);dust(ME(),9,.36,1.1);glints(o.setY(.08),10,{speed:2,up:2.2});halo(()=>edge(1),.9,.35,0xffe0a0);
        TEAM().forEach((p,i)=>{const w=i?.14:.02;swirl(p,1.55,.46,1.15,.10,INK,{wait:w,a:i*2});swirl(p,1.45,.40,1.05,.055,GILD,{wait:w+.06,a:i*2+3.1});if(i)pennant(p.clone().add(V(-.34,0,.10)),1.5,{wait:w});later(w+.2,()=>{hitFoe();shreds(p.clone().setY(1.0),4,{up:.9,sp:.6});glints(p.clone().setY(.5),4,{speed:.9,up:2.4,fall:2.4})})})}}
    if(k==='feint'){if(n===0){dust(ME(),6,.34,.9);trail(corner,.32,.10,{life:.16,n:56})}
      if(n===1){shreds(F.at(1.0).addScaledVector(fwd(),-.35),7,{sp:1.0,up:.5});F.flinch()}
      if(n===2)trail(()=>edge(1.10),.16,.085,{hold:.05,fade:.2,n:40,c:GILD});
      if(n===3){const f=fwd(),o=F.at(.85).addScaledVector(f,-.20);glints(o,14,{dir:facing(),fan:2.6,speed:2.8,up:1.6,size:.07});halo(o,1.15,.16,0xffe6b0);bow(o.clone().addScaledVector(f,-.1),f,.50,.55,.30,.05,GILD,{tilt:62});bow(o.clone().addScaledVector(f,-.1),f,.45,.45,.28,.055,INK,{tilt:-48,wait:.02});hitFoe();fling(F,.36,.10,.46);shake(.22)}}
    if(k==='sweep'){if(n===0){dust(ME(),8,.34,1);trail(corner,.78,.10,{life:.24,n:64});trail(()=>edge(1.04),.78,.045,{life:.18,n:60,c:GILD})}
      if(n===1||n===2){dust(ME(),5,.32,1.2);shreds(corner,4,{sp:1.4,up:.4})}
      if(n===3){const o=ME(.72).addScaledVector(fwd(),.55),d=fwd(),L=ROWX-HOME;shake(.2);bow(o,d,3.5,L-.35,.46,.11,INK,{arc:.92,tilt:5});bow(o.clone().setY(.86),d,3.4,L-.30,.46,.05,GILD,{arc:.92,tilt:-4,wait:.03});dust(ME(.03).addScaledVector(d,.5),8,.36,1.2);
        R.forEach((E,j)=>{const w=.24+.03*Math.abs(j-(N-1)/2);later(w,()=>{const e=E.at(.8);shreds(e,5,{sp:1.2,up:.9});glints(e,6,{dir:facing(),fan:2.4,speed:2.2,up:1.6});dust(E.at(0).setY(0),4,.3,.8);hitFoe();fling(E,.30,.09,.46);if(!j){shake(.16)}})})}}}
  // he vaults home over the pole
  const{goHome,tick}=way({clip:'vault',snd:[[.4,'vault-off',.4],[.48,'vault-fly',.65],[1.18,'vault-land',.4]],T:1.9,x0:.42,x1:1.20,turn:[.76,1.18],fx(z,t,past){if(past(.10))dust(ME(),4,.28,.6);if(past(.42)){dust(ME(),8,.36,1);trail(corner,.72,.09,{life:.24,n:60})}if(past(.80))shreds(corner,4,{up:.2});if(past(1.21)){dust(ME(),9,.36,1);shake(.07)}}});
  return{beat,tick,goHome}};
