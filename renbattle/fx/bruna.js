// Bruna: coals, round tongues of fire, and a supper you can see. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep,at} from '../live-fx.js';
import {kit,T_STEAM,GRAIN,solid,GLEAF,two,warm,fires} from '../fx-kit.js';
export const GLOW=0xffb76a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'smack',beats:[.22,.37],at:1,out:.8,run:{loop:'charge',fly:1,own:1,reach:1.72,go:.75,path:t=>sstep(t,.04,.36)}},
  {clip:'supper',beats:[.34,.6,.86,1.24,1.7]},
  {clip:'flambe',beats:[.36,.6,1.26],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0xb4552a,0xffd9a0,.95,.75];
const MF=[solid(0xff9a3c,{flat:1,emi:.9}),solid(0xffd27a,{flat:1,emi:1}),solid(0xd9542a,{flat:1,emi:.8})];
const MHERB=[two(0x5f8f3a),two(0x86ad4c)];
const MBUN=solid(0xc98a48,{rough:.8});
const MBUN2=solid(0xecc588,{rough:.8});
const MCAR=solid(0xe2702c,{rough:.6});
const MRED=solid(0xc23a2c,{rough:.45});
// what comes out of the pan: a bun with a pale top, a carrot, a tomato
function food(k){const g=new T.Group();if(k===0){const b=new T.Mesh(new T.SphereGeometry(.5,16,10),MBUN);b.scale.y=.62;const c=new T.Mesh(new T.SphereGeometry(.36,14,8),MBUN2);c.position.y=.13;c.scale.y=.60;g.add(b,c)}else if(k===1){const c=new T.Mesh(new T.ConeGeometry(.24,1.1,10),MCAR);c.rotation.x=Math.PI;g.add(c);for(const a of[-.5,0,.5]){const l=new T.Mesh(GLEAF,MHERB[0]);l.scale.setScalar(.55);l.rotation.z=1.57+a;l.position.set(-.25*Math.sin(a),.76,0);g.add(l)}}else{const b=new T.Mesh(new T.SphereGeometry(.40,16,12),MRED);b.scale.y=.85;g.add(b);for(let i=0;i<5;i++){const l=new T.Mesh(GLEAF,MHERB[0]);l.scale.setScalar(.36);const p=new T.Group();p.rotation.y=i*1.2566;l.position.set(.17,.33,0);p.add(l);g.add(p)}}g.traverse(m=>m.isMesh&&(m.castShadow=true));return g}
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.95,m:.34},{L:.95,m:.34},{L:.95,m:.34}];
export const ready=()=>[...warm(MF,MHERB,MBUN,MBUN2,MCAR,MRED),fires(1)];
export default E=>{const{TG,ROWX,HOME,add,later,bone,hitFoe,shake,halo}=E,{dust,bits,soft,ME,facing,fwd,side,fling,trail,fire,saw,edge,ROW,TEAM,swirl,floaty,way}=kit(E,INK,SAW);
  const embers=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MF[i%3],p,1,{size:.055,fall:2.2,...o})};
  const steam=(p,n,s=.4,o)=>soft(T_STEAM,p,n,s,{up:.6,...o});
  function serve(k,a,b,T_,s,land,top=1.0){const g=food(k),r=rnd(3);let on=true;g.scale.setScalar(.0001);add(g,f=>{const u=Math.min(1,f.t/T_);g.position.copy(a).lerp(at(b),u).add(V(0,top*4*u*(1-u),0));g.rotation.set(r+f.t*5,f.t*3,r+f.t*4);g.scale.setScalar(s*Math.min(1,u*7+.1));if(u>=1&&on){on=false;land();return false}return true})}
  const panAt=(y=0)=>bone('Saw',0,.92*.95-saw().m,.02).add(V(0,y,0));
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03).addScaledVector(fwd(),-.3),9,.34,.9);shake(.06)}}
    if(k==='smack'){if(n===0){dust(ME(),6,.34,.9);trail(()=>edge(.98),.26,.13,{hold:.04,fade:.2,n:50})}
      if(n===1){const f=fwd(),o=F.at(.9).addScaledVector(f,-.25);halo(o,1.35,.18,0xffd9a0);embers(o,14,{dir:facing(),fan:3,speed:2.8,up:2,size:.065});fire(Array.from({length:8},(_,i)=>({p:o.clone().add(V(0,-.42+.09*i,0)).addScaledVector(side(),(i%2?.13:-.13)+rnd(.05)),h:.36+.16*Math.random(),w:1.25,life:.32+.1*Math.random(),wait:.01*i})));hitFoe();fling(F,.40,.15,.52);shake(.26)}}
    if(k==='supper'){if(n<=2){steam(panAt(.08),3,.34);embers(panAt(-.06),3,{speed:.6,up:.5});if(n<2)for(let i=0;i<3;i++)serve(i,panAt(.05),()=>panAt(.05),.24,.13,()=>{},.22)}
      if(n===3){steam(panAt(.1),6,.5);const a=panAt(.1);TEAM().forEach((p,i)=>{serve(i,a,i?p.clone().setY(1.0):()=>panAt(.06),i?.62:.46,.27,()=>{const c=(i?p:ME()).clone();hitFoe();steam(c.clone().setY(1.1),5,.46,{sp:.5});floaty(GLEAF,MHERB,c.clone().setY(1.2),6,{size:.11,sp:.8,up:.9});halo(c.clone().setY(1.05),1.0,.4,0xffdca4);swirl(c,1.35,.42,1.0,.07,[0xe8a860,0xfff0d0,.9,.55],{a:i*2})},i?1.15:.62)})}}
    if(k==='flambe'){if(n===0){dust(ME(),7,.34,1);fire(Array.from({length:10},(_,i)=>{const a=i*2.4,r=i?.06+.085*Math.sqrt(i/9):0,x=Math.cos(a)*r,y=Math.sin(a)*r;return{p:()=>panAt(-.02).add(V(x,0,y)),h:(.50-.9*r)*(.85+.4*Math.random()),w:1.15,hot:i%3?0:.15,life:1.02+rnd(.08),wait:.02*i}}))}
      if(n===1){let q0=null;for(let i=0;i<20;i++)later(i*.031,()=>{const p=panAt(-.04),L=[];
        // the fire stays behind the pan as one band that burns out quickly
        for(let k=0;k<4;k++){if(!q0&&k<3)continue;L.push({p:(q0||p).clone().lerp(p,(k+1)/4).add(V(rnd(.05),rnd(.05),rnd(.05))),h:.24+.18*Math.random(),w:1.5,hot:-.1+rnd(.12),life:.17+.10*Math.random(),wait:.008*k,a:.8})}q0=p.clone();fire(L);if(i%2)embers(p,1,{speed:.8,up:1})})}
      if(n===2){const o=ME(0);shake(.22);dust(ME(.03).addScaledVector(fwd(),.5),8,.36,1.2);embers(panAt(),14,{dir:facing(),fan:1.6,speed:4,up:1.4});
        // out of the pan a stream of fire rushes to every enemy: tongues that lie close together, low at her end and high at theirs
        R.forEach((E,j)=>{const e=E.at(0).setY(0),d=e.clone().sub(o),D=d.length();d.normalize();const s=V(-d.z,0,d.x);
          fire(Array.from({length:22},(_,i)=>{const u=(i+Math.random()*.6)/22,x=.75+(D-1.0)*u,z=rnd(.10+.10*u),g=V(),r=.10+.14*u;return{p:t=>{const k=EO(Math.min(1,t/r));return g.copy(o).addScaledVector(d,.55+(x-.55)*k).addScaledVector(s,z*k)},h:(.30+.50*u)*(.75+.5*Math.random()),w:1.35,hot:rnd(.16),life:.34+.26*u+.1*Math.random(),wait:.05*u*Math.random()}}));
          later(.21,()=>{fire(Array.from({length:10},(_,i)=>{const a=i*.698+.3,r=.34+.06*(i%2);return{p:e.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),h:(.60+.34*Math.random())*(i%3?1:1.25),w:1.15,hot:rnd(.14),life:.58+.24*Math.random(),wait:i*.008}}));embers(E.at(.6),7,{speed:1.6,up:2.4});hitFoe();fling(E,.22,.10,.5);if(!j){shake(.18)}})})}}}
  // the pan springs her home, over in a slow somersault like a pancake
  const{goHome,tick}=way({clip:'flip',snd:[[.24,'pan-down',.2],[.34,'pan-spring',.6],[1.32,'pan-land',.4]],T:1.95,x0:.34,x1:1.33,turn:[.40,1.10],ease:w=>w,fx(z,t,past){if(past(.24))dust(ME(),4,.28,.6);if(past(.34)){const p=panAt().setY(.05);dust(p,10,.38,1.2);embers(p,10,{speed:2,up:2});halo(p,1.1,.2,0xffd09a);shake(.09);steam(ME(.2),4,.5)}if(past(.70))steam(ME(1.0),3,.4,{up:.1});if(past(1.33)){dust(ME(),10,.38,1.1);shake(.09)}}});
  return{beat,tick,goHome}};
