/* Plays Hallway Run without a screen, to check that every part can be passed and how hard it is: node tools/hall/bot.mjs [games]
   Each player looks some way ahead, tries a few moves on a copy of the student, and takes the best one.
   good: looks far and reacts fast. beginner: looks a short way, reacts late, and sometimes does the wrong thing. */
import {newGame,run,ZONES,ZONE,ROW} from '../../hall-rules.js';
let seed=+process.argv[3]||1;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
const KIND={good:{see:1.7,every:5,oops:0},middle:{see:1.1,every:11,oops:.05},beginner:{see:.75,every:16,oops:.14}};
function plan(G,K){const best={v:-1e9};for(const a of[0,-1,1])for(const b of[0,-1,1])for(const j of[9,0,.2,.45,.75]){const m={...G.me};let t=0,v=0,dead=false;
    while(t<K.see){const x=t<.38?a:b,tap=t<=j&&t+1/30>j,n=Math.max(1,1);run(m,{x,tap,hold:t>=j&&t<j+.45},1/30,(z,u)=>{const k=G.at(z,u);return k===2?0:k},G.tops);t+=1/30;if(m.h<-.3||(G.me.safe<t&&m.board<=0&&hit(G,m,t))){dead=true;break}}
    v=dead?t*10-100:m.h>.1?-.6:0;v-=Math.abs(a)*.05+Math.abs(b)*.04+(j<9?.12:0);if(v>best.v)Object.assign(best,{v,a,b,j})}return best}
// a rolling ball will have moved by then
function hit(G,m,t){for(const o of G.things)if(o.T.rolls)o.z-=o.T.rolls*t;const h=G.hits(m);for(const o of G.things)if(o.T.rolls)o.z+=o.T.rolls*t;return h}
function play(kind){const K=KIND[kind],G=newGame(rnd);G.start();let P=null,t0=0,n=0;const lost=[];
  while(G.phase!=='over'&&G.t<600&&G.far<4000){if(n++%K.every===0){P=plan(G,K);t0=G.t;if(rnd()<K.oops)P={a:[-1,0,1][Math.floor(rnd()*3)],b:0,j:rnd()<.4?0:9}}
    const t=G.t-t0;G.step(1/60,{x:t<.38?P.a:P.b,tap:P.j<9&&t>=P.j&&t<P.j+1/60-1e-6,hold:G.me.vh>0&&!G.me.ground||P.j<9&&t>=P.j});
    for(const e of G.events.splice(0))if(e.k==='ouch'||e.k==='pop')lost.push([Math.round(G.me.z),ZONES[Math.floor(G.me.z/ROW/ZONE)%5].k,e.why||'bubble'])}
  return{far:G.far,t:G.t,stars:G.stars,lost}}
const n=+process.argv[2]||20;for(const k in KIND){const R=Array.from({length:n},()=>play(k)).sort((a,b)=>a.far-b.far),q=p=>R[Math.floor((n-1)*p)],why={};for(const r of R)for(const[,z,w]of r.lost)why[z+' '+w]=(why[z+' '+w]||0)+1;
  console.log(k.padEnd(9),'metres 10%/50%/90%:',q(.1).far,q(.5).far,q(.9).far,'| seconds',Math.round(q(.5).t),'| stars',q(.5).stars,'| lost to',JSON.stringify(why))}
