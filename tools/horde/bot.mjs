/* Plays Homework Horde without a screen, to check the difficulty: node tools/horde/bot.mjs [games]
   Three players: one who stands still, a beginner who only backs away and throws a little beside the target, and a good one
   who leads the target, dodges and uses Paper Storm. Both only throw where they point, as a real player does. */
import {newGame,MAT} from '../../horde-rules.js';
let seed=1;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647),H=Math.hypot;
function play(kind){const G=newGame(rnd);G.start();let t=0,I={},most=0,seen=0;const waveAt=[];
  while(G.phase!=='over'&&t<60*30){if(G.phase==='pick'){waveAt[G.wave]=G.t;G.choose(Math.floor(rnd()*G.choices.length))}
    const slow=kind==='beginner'?18:6;if(Math.round(t*60)%slow===0){I={mx:0,mz:0};const m=G.me;{let f=null,nd=13;for(const o of G.foes){const d=H(o.x-m.x,o.z-m.z);if(d<nd){nd=d;f=o}}if(f){const T=kind==='good'?nd/15:0,off=(rnd()-.5)*(kind==='good'?.16:.5);I.aim=Math.atan2(f.z+(f.vz||0)*T-m.z,f.x+(f.vx||0)*T-m.x)+off;I.fire=kind==='good'||rnd()<.8}}if(kind!=='still'){
      let x=0,z=0;const push=(px,pz,r,w)=>{const dx=m.x-px,dz=m.z-pz,d=H(dx,dz)||1;if(d<r){x+=dx/d*w*(r-d)/r;z+=dz/d*w*(r-d)/r}};
      for(const f of G.foes)push(f.x,f.z,kind==='beginner'?4:5+f.r,f.boss?3:1);if(kind==='good'){for(const b of G.blobs)push(b.x+b.vx*.25,b.z+b.vz*.25,2.4,2.5);for(const w of G.warn)push(w.x,w.z,w.r+1.4,5)}
      x-=(m.x/MAT.x)**3*2.6;z-=(m.z/MAT.z)**3*2.6;x+=-m.z/MAT.z*.35;z+=m.x/MAT.x*.35;const l=H(x,z);if(l>.12){I.mx=x/l;I.mz=z/l}
      const close=G.foes.filter(f=>H(f.x-m.x,f.z-m.z)<f.r+1.1).length;I.roll=kind==='good'?close>0||G.blobs.some(b=>H(b.x-m.x,b.z-m.z)<1.2):close>1&&rnd()<.3;I.storm=G.stars>=1&&(kind==='good'?G.foes.length>9||!!G.boss:true)}}
    G.step(1/60,I);G.events.length=0;most=Math.max(most,G.foes.length);t+=1/60;seen++}
  return{wave:G.wave,erased:G.erased,t:G.t,most,waveAt}}
const n=+process.argv[2]||40;for(const k of['still','beginner','good']){const R=Array.from({length:n},()=>play(k)).sort((a,b)=>a.wave-b.wave),q=p=>R[Math.floor((n-1)*p)];
  console.log(k.padEnd(9),'wave reached 10%/50%/90%:',q(.1).wave,q(.5).wave,q(.9).wave,'| erased',q(.5).erased,'| minutes',(R.reduce((s,r)=>s+r.t,0)/n/60).toFixed(1),'| most at once',Math.max(...R.map(r=>r.most)),'| wave ends (s)',q(.9).waveAt.map(v=>Math.round(v)).filter(Boolean).slice(0,14).join(' '))}
