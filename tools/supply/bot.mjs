/* Plays Supply Drop without a screen, to see how hard it is and that the pile behaves: node tools/supply/bot.mjs [games] [beginner|middle|expert] */
import {newGame,ITEMS,WIDE,LINE,GUM,TOP} from '../../supply-rules.js';
// how long a person thinks before a drop, how far off they aim, how often they just drop it somewhere, and how much they plan
const KIND={beginner:{think:1.7,off:.16,any:.4,plan:.2},middle:{think:1.9,off:.08,any:.1,plan:.6},expert:{think:1.8,off:.03,any:0,plan:1}};
const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647);
// where it would come to rest if dropped straight down at x, and what it would touch
export function lands(G,t,x){const r=ITEMS[t].r;let y=r,on=null;for(const b of G.items){const d=Math.abs(b.x-x),R=r+b.r;if(d<R){const h=b.y+Math.sqrt(R*R-d*d);if(h>y){y=h;on=b}}}return{y,on}}
export function choose(G,B,rnd){const t=G.hand,r=ITEMS[t].r,e=WIDE/2-r;if(rnd()<B.any)return(rnd()*2-1)*e;let best=-1e9,at=0;for(let i=0;i<=40;i++){const x=(i/20-1)*e,{y,on}=lands(G,t,x);let s=-y*1.6-(y+r>LINE?6:0)+rnd()*.1;
    if(on){if(on.t===t){s+=5;for(const b of G.items)if(b!==on&&b.t===t+1&&Math.hypot(b.x-on.x,b.y-on.y)<b.r+on.r+.12)s+=2*B.plan}else if(on.t===GUM)s-=.4;else s-=B.plan*.45*Math.abs(on.t-t-1)}
    for(const b of G.items){const d=Math.hypot(b.x-x,b.y-y)-b.r-r;if(d<.08&&b!==on){if(b.t===t)s+=3;else if(b.t===t+1)s+=.8*B.plan}if(b.t===t&&d>=.08&&Math.abs(b.x-x)<b.r&&b.y<y)s-=1.2*B.plan}
    if(s>best){best=s;at=x}}return at+(rnd()+rnd()-1)*B.off*2}
export function play(kind,seed,watch){const B=KIND[kind],rnd=seeded(seed*7919+3),G=newGame(rnd);let left=B.think;const stop=1800;while(G.phase==='play'&&G.t<stop){left-=1/60;if(left<=0&&!G.cool){
      const high=Math.max(0,...G.items.map(b=>b.y+b.r));if(G.charges&&high>LINE-.35&&rnd()<.3+B.plan*.6){const small=G.items.filter(b=>b.t>=0&&b.t<TOP),pair=small.find(a=>small.some(b=>b!==a&&b.t===a.t+1&&Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+.1)),top=G.items.slice().sort((a,b)=>b.y+b.r-a.y-a.r)[0];if(pair&&B.plan>.5)G.level(pair.id);else if(rnd()<.5)G.shake();else G.erase(top.id)}
      G.move(choose(G,B,rnd));G.drop();left=B.think*(.6+rnd()*.8)}G.step();watch&&watch(G);G.events.length=0}return G}
if(process.argv[1]&&process.argv[1].endsWith('bot.mjs')){const n=+process.argv[2]||30;for(const k of process.argv[3]?[process.argv[3]]:Object.keys(KIND)){let deep=0,fast=0,out=0,ms=0,steps=0,most=0;const watch=G=>{steps++;most=Math.max(most,G.items.length);for(const b of G.items){if(!(Math.abs(b.x)<=WIDE/2)||!(b.y>=0))out++;if(b.age>1&&!G.shaking)fast=Math.max(fast,Math.hypot(b.vx,b.vy));for(const c of G.items)if(c.id>b.id&&b.age>.6&&c.age>.6)deep=Math.max(deep,(b.r+c.r-Math.hypot(b.x-c.x,b.y-c.y))/Math.min(b.r,c.r))}};
  const T=performance.now(),R=Array.from({length:n},(_,i)=>play(k,i+1,watch));ms=performance.now()-T;const q=(f,d=0)=>[.1,.5,.9].map(p=>R.map(f).sort((a,b)=>a-b)[Math.floor(n*p)].toFixed(d)).join('/'),big={};R.forEach(g=>big[ITEMS[g.best].n]=(big[ITEMS[g.best].n]||0)+1);
  console.log(k.padEnd(9),'minutes',q(g=>g.t/60,1),'period',q(g=>g.period),'drops',q(g=>g.drops),'score',q(g=>g.score),'chain',q(g=>g.most),JSON.stringify(big),`| step ${(ms/steps).toFixed(3)} ms, most things ${most}, deepest overlap ${deep.toFixed(2)}, fastest settled ${fast.toFixed(1)}, outside ${out}`)}}
