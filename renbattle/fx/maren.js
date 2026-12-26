// Maren: the sea, deep blue at its foot and white on its lip. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,dot,sstep} from '../live-fx.js';
import {kit,crestGeo,crestMat,ball,solid,warm} from '../fx-kit.js';
export const GLOW=0xbfe6ff;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'ram',beats:[.18,.34],at:1,out:.82,run:{loop:'charge',fly:1,own:1,reach:1.1,go:.7,path:t=>sstep(t,.14,.36)}},
  {clip:'steady',beats:[.34,.82,1.5]},
  {clip:'tidal',beats:[.34,.7,1.04],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x2a6fae,0xf2fbff,.95,.85,.42];
const SEA=Object.assign([0x123f78,0x1f6db0,0x58b4dc,0xf4fcff],{foam:1});
const WET={rough:.22,emi:0x0a2c50};
const MW=[solid(0x7cc8ea,{rough:.15,emi:.3}),solid(0xe8f8ff,{rough:.15,emi:.3}),solid(0x3a8fcb,{rough:.15,emi:.3})];
const T_FOAM=Object.assign(dot([[0,'rgba(248,254,255,.70)'],[.5,'rgba(226,244,252,.26)'],[1,'rgba(210,236,250,0)']]),{dust:1});
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.8,m:.34},{L:.76,m:.34},{L:.74,m:.34}];
export const ready=()=>warm(MW);
export default E=>{const{TG,ROWX,HOME,add,later,bone,size,hitFoe,shake,halo}=E,{dust,bits,crest,soft,ME,facing,fwd,side,fling,trail,ROW,TEAM,swirl,way}=kit(E,INK,SAW);
  const drops=(p,n,o={})=>{for(let i=0;i<n;i++)bits(ball,MW[i%3],p,1,{size:.034,fall:5.5,ax:1,ay:.85,...o})};
  const spray=(p,n,s,o)=>soft(T_FOAM,p,n,s,{up:.4,life:.6,...o});
  const hub=()=>bone('Saw',0,0,0);
  // drops thrown off the rim while the wheel turns
  const whirlDrops=(T_,w)=>{const m=Math.round(T_/.05);for(let i=0;i<m;i++)later(i*.05,()=>{const a=i*1.9;drops(bone('Saw',Math.cos(a)*.40,Math.sin(a)*.40,0),1,{speed:w,up:1.2})})};
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),8,.32,.9);drops(hub(),6,{speed:1.2,up:1});shake(.05)}}
    if(k==='ram'){if(n===0){dust(ME(),6,.34,.9);spray(ME(.12).addScaledVector(fwd(),.2),4,.4)}
      if(n===1){const f=fwd(),s=side(),o=F.at(0).setY(0);crest(SEA,o.clone().addScaledVector(f,-.42),f,1.25,1.02,{...WET,life:.62,go:.50});crest(SEA,o.clone().addScaledVector(f,-.52).addScaledVector(s,.42),f,.66,.56,{...WET,life:.55,go:.45,wait:.03});crest(SEA,o.clone().addScaledVector(f,-.52).addScaledVector(s,-.44),f,.62,.50,{...WET,life:.55,go:.42,wait:.05});drops(o.clone().setY(.7),22,{dir:facing(),fan:2.8,speed:2.8,up:2.8,size:.044});spray(o.clone().setY(.4),6,.55);hitFoe();fling(F,.40,.17,.54);shake(.24)}}
    if(k==='steady'){if(n<2){dust(ME(),4,.28,.6);whirlDrops(.35,1.3);const s=side().multiplyScalar(n?-1:1);crest(SEA,ME().addScaledVector(s,.35),s,.8,.30,{...WET,life:.55,go:.35})}
      if(n===2){halo(hub,1.1,.35,0xd8f2ff);shake(.08);TEAM().forEach((p,i)=>{const w=i?.12:0;swirl(p,1.5,.50,1.2,.10,INK,{wait:w,a:i*2,turns:1.8});later(w,()=>{hitFoe();for(let q=0;q<6;q++){const a=q*1.047+i,d=V(Math.cos(a),0,-Math.sin(a));crest(SEA,p.clone().addScaledVector(d,.40),d,.52,.34,{...WET,life:.85,go:.12,sink:.7})}drops(p.clone().setY(.4),7,{speed:1.2,up:2.6});spray(p.clone().setY(.15),4,.45)})})}}
    if(k==='tidal'){if(n===0){dust(ME(),7,.34,1);trail(()=>bone('Saw',.42,0,0),.55,.10,{life:.24,n:60});whirlDrops(.6,2)}
      if(n===1)spray(ME(.2),5,.5,{sp:1.2});
      if(n===2){const d=fwd(),o=ME().addScaledVector(d,.55),L=ROWX-HOME,Wd=(N>1?Math.abs(R[N-1].at(0).z-R[0].at(0).z):0)+1.5;shake(.26);dust(o,8,.36,1.2);drops(o.clone().setY(.2),18,{dir:facing(),fan:2.6,speed:3,up:2.6,size:.044});
        const go=L+.15;crest(SEA,o.clone(),d,Wd*.9,1.25,{...WET,life:.92,go:go-.4,sink:.72,deep:.9});crest(SEA,o.clone().addScaledVector(d,-.35),d,Wd*.62,.62,{...WET,life:.88,go:go-.5,sink:.72,wait:.06});
        for(let i=0;i<9;i++)later(.04*i,()=>{const u=1-(1-Math.min(1,.04*i/.92))**1.6;for(const e of[-.42,-.26,-.1,.06,.2,.34,.46]){const q=o.clone().addScaledVector(d,go*u+.2).addScaledVector(side(),(e+rnd(.1))*Wd*.8).setY((1-e*e*3)*1.05);spray(q,1,.30,{up:.7});if(Math.random()<.4)drops(q,1,{speed:1,up:1.6,size:.03})}});
        R.forEach((E,j)=>later(.36+.02*Math.abs(j-(N-1)/2),()=>{drops(E.at(.7),10,{dir:facing(),fan:3,speed:2.4,up:2.6,size:.044});spray(E.at(.4),3,.55);hitFoe();fling(E,.40,.13,.56);if(!j){shake(.22)}}))}}}
  function wave(z){const m=new T.Mesh(crestGeo(SEA),crestMat(WET)),d=z.h.clone().sub(z.p).normalize(),s=V(-d.z,0,d.x);m.castShadow=true;m.rotation.y=Math.atan2(-d.z,d.x);const top=new T.Mesh(crestGeo(SEA,{q:2}),m.material);top.castShadow=true;top.rotation.y=m.rotation.y;let n=0;
    const HT=t=>{const Q=[[.22,0],[.44,.12],[.66,.17],[1.10,.15],[1.36,.07],[1.46,.05]];let i=0;while(i<4&&t>Q[i+1][0])i++;const u=sstep(t,Q[i][0],Q[i+1][0]);return(Q[i][1]+(Q[i+1][1]-Q[i][1])*u)*size()};
    add(top,f=>{const t=z.on?z.t:9,a=sstep(t,.24,.46),b=sstep(t,1.36,1.60);if(b>=1)return false;top.position.copy(ME()).addScaledVector(d,-.06).setY(-.03);top.scale.set(.62*a+.0001,Math.max(.0002,(HT(t)+.02)*(1-b)),1.05*a+.0001);return true});
    add(m,f=>{const t=z.on?z.t:9,a=sstep(t,.26,.50),b=sstep(t,1.30,1.56);if(b>=1)return false;m.position.copy(ME()).addScaledVector(d,-.62*size()/1.44-.2*b).setY(-.02);m.scale.set(.62,(.62+.04*Math.sin(t*12))*a*(1-b)+.0001,1.45*(.5+.5*a));if(f.t>n*.045){n++;const q=ME().addScaledVector(d,-.4-.3*Math.random()).addScaledVector(s,rnd(1.2));spray(q.clone().setY(.2),1,.42,{up:.35});drops(q.clone().setY(.2),1,{speed:1.0,up:1.7});if(n%2){const e=ME().addScaledVector(d,.60).addScaledVector(s,n%4>1?.3:-.3).setY(.06);spray(e,1,.30,{v:s.clone().multiplyScalar(n%4>1?1.1:-1.1),up:.3})}}return true})}
  // a wave carries her home while she steers
  const{goHome,tick}=way({clip:'wave',snd:[[.22,'wave-up',.45],[.6,'wave-ride',.85],[1.46,'wave-end',.5]],T:2.05,x0:.36,x1:1.48,turn:[1.30,1.64],fx(z,t,past){if(past(.22)){dust(ME(),6,.32,.8);wave(z)}if(past(.30)){drops(ME(.1),10,{speed:1.8,up:2});spray(ME(.1),4,.5)}if(past(1.44)){drops(ME(.1),10,{speed:2,up:1.8});spray(ME(.1),5,.55,{sp:1.2})}if(past(1.62)){dust(ME(),7,.34,.9);shake(.05)}}});
  return{beat,tick,goHome}};
