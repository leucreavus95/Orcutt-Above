/* Checks 40 rooms of Locker Roll and lets three kinds of players play it: node tools/puzzles/roll-bot.mjs [games]
   first-timer: slow, often a wrong move; middle; good. */
import {newGame,makeRoom,solve,lands,tip,DIRS} from '../../roll-rules.js';
const N=+process.argv[2]||12;let bad=0;for(let n=0;n<40;n++){const t=performance.now(),r=makeRoom(n),w=solve(r);if(!w||w.length!==r.par)bad++;if(n<16)console.log('room',n+1,'moves',r.par,'tiles',r.tiles.size,r.button?'button':'',(performance.now()-t).toFixed(0)+' ms')}console.log(bad?bad+' rooms without a way':'every room has a way');
for(const[name,think,miss,plan]of[['first-timer',1.25,.33,3],['middle',.8,.2,5],['good',.5,.08,9]]){const S=[];for(let i=0;i<N;i++){const G=newGame();let wait=1;for(let k=0;k<60*1500&&G.phase!=='over';k++){if(G.phase==='pick')G.choose(G.offer[0]);G.step();wait-=1/60;if(G.mode==='still'&&wait<=0){wait=think*(.5+Math.random());const w=solve(G.room,G.s,G.open,G.powers.has('tape'));let d=w&&w[0];if(!d||Math.random()<miss){const l=Object.keys(DIRS).filter(q=>Math.random()<.12||lands(G.room,tip(G.s,q),G.open)==='ok');d=l[Math.floor(Math.random()*l.length)]||'up'}if(G.moves===0)wait+=think*2;G.roll(d)}G.events.length=0}S.push([G.score,G.n,G.t/60])}
  const mid=i=>S.map(s=>s[i]).sort((a,b)=>a-b)[N>>1];console.log(name,'points',mid(0),'rooms',mid(1),'minutes',mid(2).toFixed(1))}
process.exit(bad?1:0)
