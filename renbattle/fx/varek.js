// Varek: the fire in his furnace, sparks of iron, and a ring of cinders on the ground. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep,at} from '../live-fx.js';
import {kit,GRAIN,solid,warm,fires,veils} from '../fx-kit.js';
export const GLOW=0xff9a4a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'hook',beats:[.36,.5,.76],at:1,out:.99,run:{loop:'charge',fly:1,own:1,reach:2.05,go:.65,path:t=>sstep(t,.14,.48)}},
  {clip:'cinder',beats:[.36,.42,1.3],at:1},
  {clip:'furnace',beats:[.2,.63],at:1,out:1.12,run:{loop:'charge',fly:1,own:1,reach:2,go:.85,path:t=>sstep(t,.18,.60)}},
  {clip:'down',beats:[.62,.74]}];
const INK=[0xb8391c,0xffc27a,.95,.75];
const MF=[solid(0xff7a2c,{flat:1,emi:.9}),solid(0xffc062,{flat:1,emi:1}),solid(0xc93c1a,{flat:1,emi:.8})];
const MCOAL=solid(0x2a2320,{flat:1,rough:.95});
const low=(p,y=0)=>p.setY(y);
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.9,m:.34},{L:.9,m:.34},{L:.9,m:.34}];
export const ready=()=>[...warm(MF,MCOAL),fires(1),veils(2)];
export default E=>{const{FOES,TG,ROWX,HOME,add,later,bone,hitFoe,shake,halo}=E,{puff,dust,bits,ME,facing,fwd,side,fling,fire,comet,burnt,ROW,way}=kit(E,INK,SAW);
  // how far apart they stand
  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;
  const embers=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MF[i%3],p,1,{size:.055,fall:2.2,...o})};
  const coals=(p,n,o={})=>bits(GRAIN,MCOAL,p,n,{size:.08,ax:1,ay:.8,...o});
  const smoke=(p,n,s=.4,o)=>puff(p,n,s,{rise:.7,life:1,...o});
  // an open fire on the ground: slim tongues of very different heights, the tall ones in the middle, each burning down in its own time
  const blaze=(p,n,R,h,life)=>fire(Array.from({length:n},(_,i)=>{const u=Math.sqrt((i+.5)/n),a=i*2.4;return{p:p.clone().add(V(Math.cos(a)*R*u,0,Math.sin(a)*R*u)),h:h*(1.05-.62*u)*(.55+.75*Math.random()),w:.62+.35*u,hot:.10-.28*u+rnd(.10),life:life*(.55+.6*Math.random()),wait:.05*u}}));
  // a wave of fire: tongues in three rows, high and red behind, low and pale in front. It runs from o along d and spreads to Wd as it goes; at its ends it gets low and thin
  function wave(o,d,D,Wd){const L=[],z=V(-d.z,0,d.x),go=(s,x,r)=>{const g=V();return t=>{const k=EO(Math.min(1,t/.36));return g.copy(o).addScaledVector(d,.55+(D-.75)*k+x-.22*s*s*k).addScaledVector(z,s*(.45+(Wd/2-.45)*k)+r)}},n=Math.max(6,Math.min(14,Math.round(Wd/.30)));
    for(let r=0;r<3;r++){const m=n-2*r;for(let i=0;i<=m;i++){const s=Math.max(-1,Math.min(1,((i+.5*(r%2))/m*2-1)*.98+rnd(.05))),e=1-Math.abs(s)**2.6;L.push({p:go(s,.18-.20*r+rnd(.06),0),h:(.40+.60*e)*[1.12,.92,.64][r]*(.80+.42*Math.random()),w:[1.05,1.25,1.7][r]+.25*Math.random(),hot:[-.26,.0,.24][r],a:.45+.55*e,wait:.02*r,life:.95+.35*Math.random()-.2*(1-e)})}}
    fire(L);for(let i=0;i<5;i++){const s=(i-2)/2.6,p=go(s,0,0);later(.05*(i%3),()=>{const t0=.05*(i%3);let t=t0;halo(()=>p(t+=.016).clone().setY(.28),1.5,.75,0xff6a20)})}}
  const ball_=(y=0)=>bone('P_ball',0,0,0).add(V(0,y,0));
  // the furnace burns while it flies: a band of fire stays behind it and dies out at once
  const burn=(T_,W=.17,o)=>{comet(()=>ball_(-.02),T_,W,o);for(let i=0;i*.08<T_;i++)later(i*.08,()=>embers(ball_(),1,{speed:.7,up:.8}))};
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),9,.34,.9);embers(ball_(),6,{speed:1.2,up:1});shake(.06)}}
    if(k==='hook'){if(n===0){dust(ME(),6,.34,.9);burn(.17,.15)}
      if(n===1){const o=F.at(.8).addScaledVector(fwd(),-.22);halo(o,1.4,.2,0xffb070);embers(o,16,{dir:facing(),fan:3,speed:3,up:2,size:.065});coals(o,5,{dir:facing(),fan:3,speed:2});fire(Array.from({length:12},(_,i)=>({p:o.clone().add(V(0,-.46+.05*i,0)).addScaledVector(side(),rnd(.36)),h:.34+.2*Math.random(),w:1.5,hot:rnd(.16),life:.30+.12*Math.random(),wait:.006*i})));hitFoe();fling(F,.36,.12,.30);shake(.26)}
      if(n===2){const o=F.at(.7);embers(o,8,{dir:facing()+Math.PI,fan:1.6,speed:2.2,up:1.4});smoke(o,3,.3);F.flinch();fling(F,-.26,.05,.36);shake(.10)}}
    if(k==='cinder'){if(n===0){dust(ME(),8,.36,1)}
      if(n===1){burn(1.0,.16);burnt(ball_,1.0);for(let i=0;i<10;i++)later(i*.1,()=>{const p=low(ball_(),0);coals(p.clone().setY(.08),1,{speed:.7,up:.7});if(i%2)puff(p,1,.32,{life:.6})})}
      if(n===2){const o=ME(0),z1=(R[0].at(0).z+R[N-1].at(0).z)/2,Wd=N>1?Math.abs(R[N-1].at(0).z-R[0].at(0).z)+1.3:1.5,d=V(ROWX-HOME,0,z1-o.z),D=d.length();d.normalize();shake(.20);embers(ball_(),12,{dir:facing(),fan:1.8,speed:3.6,up:1.2});
        // one burning wave runs to the enemies and grows as it goes, with embers over it
        wave(o,d,D,Wd);
        for(let i=0;i<8;i++)later(.03*i,()=>{const u=(i+1)/8,c=o.clone().addScaledVector(d,.95+(D-1.15)*u).setY(.35);for(let q=0;q<3;q++)embers(c.clone().add(V(0,0,rnd(.45)*Wd*u)),1,{speed:1.2,up:2});if(i%2)smoke(c.clone().add(V(0,.3,rnd(.4)*Wd*u)),1,.36)});
        R.forEach((E,j)=>later(.22+.015*j,()=>{const e=low(E.at(0));fire(Array.from({length:7},(_,i)=>{const a=i*.898+.3;return{p:e.clone().add(V(Math.cos(a)*.34,0,Math.sin(a)*.34)),h:.62+.30*Math.random(),w:1.05,life:.75+.2*Math.random(),wait:i*.012}}));embers(E.at(.6),7,{speed:1.6,up:2.4});smoke(E.at(1),2,.3);hitFoe();fling(E,.24,.09,.5);if(!j){shake(.18)}}))}}
    if(k==='furnace'){if(n===0){dust(ME(),9,.38,1.1);burn(.42)}
      if(n===1){const e=low(F.at(0)),o=low(ball_());shake(.34);halo(o.clone().setY(.3),2.2,.26,0xffb070);dust(o.clone().setY(.03),14,.46,1.6);coals(o.clone().setY(.1),12,{speed:2.6,up:2.8,size:.11});embers(o.clone().setY(.2),20,{speed:3,up:3.2,size:.07});
        blaze(e,22,.56,1.3,.66);
        // two rings of low fire run out over the ground, each one closed
        fire([[.75,44],[1.2,68]].flatMap(([q,n],r)=>Array.from({length:n},(_,i)=>{const a=(i+rnd(.5))/n*6.2832,d=V(Math.cos(a),0,Math.sin(a)),g=V(),q0=q-.35;return{p:t=>g.copy(e).addScaledVector(d,q0+.35*EO(Math.min(1,t/.2))),h:(.36-.08*r)*(.65+.7*Math.random()),w:1.7,hot:rnd(.16),life:.36+.14*Math.random(),wait:.03+.06*r}})));
        hitFoe();fling(F,.42,.24,.62);
        R.forEach(E=>{if(E!==F&&Math.abs(E.at(0).z-e.z)<GAP*1.3)later(.13,()=>{E.flinch();embers(E.at(.4),5,{speed:1.4,up:1.8});{const p=low(E.at(0)).addScaledVector(fwd(),-.2);fire(Array.from({length:7},(_,i)=>({p:p.clone().addScaledVector(side(),(i-3)*.09).addScaledVector(fwd(),rnd(.12)),h:(.52-.06*Math.abs(i-3))*(.8+.4*Math.random()),w:1.3,hot:rnd(.16),life:.42+.16*Math.random()})))}const d=Math.sign(E.at(0).z-e.z);later(0,()=>fling(E,.14,.05,.4))})})}}}
  // he drops the furnace, the blast throws him home, and he skids to his place
  const{goHome,tick}=way({clip:'blast',snd:[[.16,'blast-drop',.3],[.27,'blast-off',.7],[.92,'blast-skid',.6]],T:2.0,x0:.27,x1:1.36,turn:[.42,1.10],ease:w=>w<.6?w*1.30:.78+.22*(1-(1-(w-.6)/.4)**2),fx(z,t,past){
  if(past(.18)){dust(low(ball_(),.03),5,.3,.7)}
  if(past(.27)){const p=low(ball_());shake(.24);halo(p.clone().setY(.4),2.1,.26,0xffb070);dust(p,12,.46,1.5);embers(p.clone().setY(.15),16,{speed:2.8,up:3,size:.065});coals(p.clone().setY(.1),5,{speed:4.6,up:3.2});blaze(p,18,.46,1.05,.5);smoke(p.clone().setY(.5),5,.5)}
  if(past(.30))comet(()=>ball_(-.02),.58,.13,{life:.24});if(t>.30&&t<.90&&(t*15|0)!==((z.k??-1))){z.k=t*15|0;smoke(ball_(),1,.24,{life:.6})}
  if(past(.92)){dust(ME(.03),12,.42,1.2);shake(.12);embers(ball_(),5)}
  if(t>.92&&t<1.36&&(t*22|0)!==(z.q??-1)){z.q=t*22|0;for(const s of[.13,-.13])puff(ME(.05).addScaledVector(side(),s).addScaledVector(fwd(),.15),1,.28,{v:fwd().multiplyScalar(.9).setY(.25),life:.5,r:.05});const b=low(ball_(),.04);embers(b,2,{dir:facing(),fan:1.2,speed:1.3,up:1.1,size:.045})}}});
  return{beat,tick,goHome}};
