/* Test players for Substitute Teacher: node tools/sub/bot.mjs [games] [skill,...] */
import {newGame,mind,SKILL,LEVELS} from '../../sub-rules.js';
const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647),[n=60,only]=process.argv.slice(2),mid=l=>[...l].sort((a,b)=>a-b)[l.length>>1];
for(const k of only?only.split(','):Object.keys(SKILL)){const S=[],T=[],end={},sum={};let won=0;
  for(let i=1;i<=n;i++){const r=seeded(i*7919+13),G=newGame(r,{cols:i%2?4:3});G.start();const b=mind(G,SKILL[k],r);let t=0;while(G.phase!=='over'&&t<900){const I=b(1/60);G.step(1/60,I);G.events.length=0;t+=1/60;if(!(G.loud>=0&&G.loud<=100))throw Error('loud '+G.loud)}
    if(t>=900)throw Error('never ends');S.push(G.score);T.push(t/60);won+=G.won?1:0;end[G.won?'won':G.round+1]=(end[G.won?'won':G.round+1]||0)+1;for(const q in G.stats)sum[q]=(sum[q]||0)+G.stats[q]/n}
  console.log(k.padEnd(9),'finish',won+'/'+n,'points',mid(S),'minutes',mid(T).toFixed(1),'ended',JSON.stringify(end),Object.entries(sum).map(([a,b])=>a+' '+b.toFixed(1)).join(', '))}
// nobody clicks, and somebody who clicks everybody
for(const[name,f]of[['nobody',()=>{}],['clicks all',(G,t)=>{if(Math.floor(t*3)!==Math.floor((t-1/60)*3))G.click(G.men[Math.floor(t*3)%G.men.length])}]]){const T=[],P=[];for(let i=1;i<=12;i++){const G=newGame(seeded(i*31));G.start();let t=0;while(G.phase!=='over'&&t<900){if(G.phase==='pick')G.choose(G.offer[0]);f(G,t);G.step(1/60);G.events.length=0;t+=1/60}T.push(t/60);P.push(G.score)}console.log(name,'minutes',mid(T).toFixed(1),'points',mid(P))}
