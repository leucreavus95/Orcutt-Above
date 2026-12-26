// Sable: shade like cut cloth, violet at its hem, thread and scraps. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,canvasTex,dot,EO,sstep} from '../live-fx.js';
import {kit,two,warm} from '../fx-kit.js';
export const GLOW=0xd9b0f0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'cut',beats:[.06,.2,.37],at:1,out:.88,run:{loop:'charge',fly:1,own:1,reach:1.5,go:1,path:t=>sstep(t,.05,.36)}},
  {clip:'twin',beats:[.34,.5,.87,1.03],at:1},
  {clip:'veil',beats:[.03,.3,.44],at:1,out:.98,run:{loop:'hide',fly:1,own:1,reach:1.62,go:.35,path:t=>sstep(t,.18,.44)}},
  {clip:'down',beats:[.62,.74]}];
const INK=[0x4a1c58,0xe9c8fa,.95,.88,.34];
const SHADE=[0x2a1034,0xb884d8,.9,.92,.40];
const THREAD=[0xf0dcfa,0xffffff,.95,.9,.5];
const MV=[two(0x3a1748,.35),two(0x6a3482,.35),two(0x24102e,.3)];
const GRAG=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.3,.4,.06,-.42,.5,0,.28,-.3,.10,.40,0,.12,0],3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();return g})();
const T_SHADE=Object.assign(dot([[0,'rgba(52,22,66,.78)'],[.5,'rgba(66,30,84,.34)'],[1,'rgba(70,34,90,0)']]),{dust:1});
// a pool of shade on the ground with a torn edge
const T_POOL=canvasTex(256,(x,n)=>{const c=n/2;x.clearRect(0,0,n,n);for(const[R,k]of[[118,'rgba(150,96,184,.55)'],[108,'rgba(40,16,52,.92)']]){x.fillStyle=k;x.beginPath();for(let i=0;i<=72;i++){const a=i/72*6.2832,r=R*(.86+.08*Math.sin(a*5)+.06*Math.sin(a*11+1));x[i?'lineTo':'moveTo'](c+Math.cos(a)*r,c+Math.sin(a)*r)}x.fill()}});
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.84,m:.34},{L:.84,m:.34},{L:.84,m:.34}];
export const maps=[T_POOL];
export const ready=()=>warm(MV);
export default E=>{const{TG,add,later,bone,hitFoe,shake,halo,leg}=E,{dust,strip,stain,soft,ME,fwd,side,fling,trail,ROW,bow,floaty,way}=kit(E,INK,SAW);
  const rags=(p,n,o)=>floaty(GRAG,MV,p,n,{size:.12,sp:1.3,up:1,...o});
  const shade=(p,n,s,o)=>soft(T_SHADE,p,n,s,{up:.4,life:.7,...o});
  const show=on=>{seen=on;E.show(on)};
  const tips=()=>bone('P_half0',0,.84,0);
  const pool=(p,s,life,o)=>stain(T_POOL,p,s,life,o);
  // a clean cut that opens in the air: from a to b, thin and pointed
  function slit(a,b,W,life,o={}){const g=strip(30,false,o.c||INK),q=[],n=14,m=o.bend||V();for(let i=0;i<=n;i++){const u=i/n;q.push(a.clone().lerp(b,u).addScaledVector(m,4*u*(1-u)))}add(g,f=>{const u=(f.t-(o.wait||0))/life;g.visible=u>=0;if(u<0)return true;const e=EO(Math.min(1,u*3.4));g.userData.lay(q,W*(1-sstep(u,.35,1)),1-sstep(u,.6,1),sstep(u,.45,1)*.5,e);if(u>=1){g.userData.free();return false}return true})}
  // stitches: a line on the ground with short threads across it, that closes again behind him
  function stitch(p,d,life){const s=V(-d.z,0,d.x),a=p.clone().setY(.035);slit(a.clone().addScaledVector(s,-.10).addScaledVector(d,-.05),a.clone().addScaledVector(s,.10).addScaledVector(d,.05),.017,life,{c:THREAD})}
  function beat(k,n){const R=ROW(),N=R.length,F=TG(),f=fwd(),s=side();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),7,.32,.9);shade(ME(.1),5,.5);rags(ME(.3),6);shake(.05)}}
    if(k==='cut'){if(n===0){shade(ME(.3),6,.55,{v:f.clone().multiplyScalar(-1)});rags(ME(.6),4)}
      if(n===1)for(const y of[.35,.75,1.15])slit(ME(y).addScaledVector(f,-.95).addScaledVector(s,y===.75?.16:-.12),ME(y).addScaledVector(f,-.1).addScaledVector(s,y===.75?.16:-.12),.035,.28);
      if(n===2){const o=F.at(.78);halo(o,1.3,.2,0xd8a8f4);for(const q of[1,-1])slit(o.clone().addScaledVector(s,-.72).add(V(0,-.34*q,0)).addScaledVector(f,-.20),o.clone().addScaledVector(s,.72).add(V(0,.34*q,0)).addScaledVector(f,-.20),.10,.36,{bend:f.clone().multiplyScalar(-.12)});rags(o,12,{size:.13,sp:2});shade(o,4,.45);hitFoe();fling(F,.34,.11,.5);shake(.22)}}
    if(k==='twin'){if(n===0||n===2){dust(ME(),4,.28,.6);trail(tips,.22,.13,{hold:.04,fade:.22,n:50})}
      if(n===1||n===3){const q=n===1?1:-1,o=ME(.82).addScaledVector(f,.75),e=F.at(.82),L=e.clone().sub(o).setY(0).length(),d=e.clone().sub(o).setY(0).normalize();shake(.08);for(const[W,w,c]of[[.17,0,INK],[.07,.05,SHADE]])bow(o.clone().addScaledVector(d,-.12),d,.78,L+.35,.34,W,c,{tilt:q*38,arc:1.15,wait:w});for(let i=0;i<5;i++)later(.05*i,()=>{const p=o.clone().addScaledVector(d,L*(1-(1-.147*i)**1.7));shade(p.clone().setY(.5),1,.34,{life:.4});rags(p,1,{size:.09})});
        later(.20,()=>{const c=F.at(.8);halo(c,1.2,.18,0xd8a8f4);slit(c.clone().addScaledVector(s,-.62).add(V(0,-.42*q,0)).addScaledVector(f,-.2),c.clone().addScaledVector(s,.62).add(V(0,.42*q,0)).addScaledVector(f,-.2),.09,.34);rags(c,8,{size:.12,sp:1.8});hitFoe();fling(F,n===3?.36:.20,n===3?.13:.06,n===3?.5:.36);shake(.18)})}}
    if(k==='veil'){if(n===0){show(true);const p=ME(1.0);pool(ME(0),1.2,.45);shade(p,9,.75,{sp:1.2,up:.2,r:.35});rags(p,9,{sp:1.8});halo(p,1.6,.22,0x9a5cc0)}
      if(n===1)trail(()=>bone('P_half0',0,.80,0),.16,.10,{hold:.03,fade:.2,n:40}),trail(()=>bone('P_half1',0,.80,0),.16,.10,{hold:.03,fade:.2,n:40});
      if(n===2){const e=F.at(0).setY(0),o=F.at(.75);pool(e,1.7,.7,{wait:.02});halo(o,1.6,.22,0xd8a8f4);for(const q of[1,-1])slit(o.clone().addScaledVector(s,-.34*q).add(V(0,.80,0)).addScaledVector(f,-.22),o.clone().addScaledVector(s,.34*q).add(V(0,-.62,0)).addScaledVector(f,-.22),.12,.42);rags(o,16,{size:.14,sp:2.2,up:1.4});shade(e.clone().setY(.2),7,.6,{sp:1.3});dust(e.clone().setY(.03),6,.34,1);hitFoe();fling(F,.36,.17,.56);shake(.28)}}}
  // going into the veil: he sinks into his own shade, and only the shade runs on
  let sunk=0;
  let act='';
  let seen=true;
  function every(){const W=leg();if(act==='veil'&&W&&W.n==='in'){if(!sunk){sunk=1;pool(ME(0),1.25,.30);shade(ME(.4),7,.6,{sp:.7});rags(ME(.8),6)}if(W.t>.24&&seen){show(false);shade(ME(.6),8,.7,{sp:.6});halo(ME(.7),1.2,.2,0x9a5cc0)}if(W.t>.24&&W.t>sunk*.045+.2){sunk++;pool(ME(0),.62,.10,{op:.9});if(sunk%2)shade(ME(.08),1,.36,{up:.25,life:.45})}}else if(sunk){sunk=0;if(!seen)show(true)}}
  // half shade he glides home, and the tips of the scissors cut a seam into the ground
  const{goHome,tick}=way({clip:'shade',quiet:()=>act==='veil',snd:[[.1,'shade-in',.4],[.26,'shade-glide',1.05],[1.36,'shade-out',.35]],T:1.75,x0:.20,x1:1.36,turn:[1.10,1.50],fx(z,t,past){const d=z.h.clone().sub(z.p).normalize();
  if(past(.10)){shade(ME(.3),7,.6);rags(ME(.7),5);pool(ME(0),1.0,.30)}
  if(past(.24))trail(()=>tips().setY(.03),1.06,.045,{hold:.30,fade:.40,n:90,flat:1,c:SHADE});
  if(t>.26&&t<1.34){const m=t*13|0;if(m!==z.k){z.k=m;stitch(tips(),d,.75)}const j=t*20|0;if(j!==z.j){z.j=j;shade(ME(.12),1,.42,{v:d.clone().multiplyScalar(-.4),up:.2,life:.6,r:.2});if(j%4===0)rags(ME(.5),1)}}
  if(past(1.36)){shade(ME(.1),5,.45);dust(ME(),4,.28,.6)}}});
  return{beat,tick(dt){every();tick(dt)},goHome,onUse(c){act=c}}};
