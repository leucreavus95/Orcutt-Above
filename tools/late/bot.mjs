/* Made-up players play Late Bell: node tools/late/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../late-rules.js';
const n=+process.argv[2]||60,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],F=[],why={};for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<1500){b(G,1/60);G.step(1/60);for(const e of G.events.splice(0))if(e.k==='crash')why[e.o.k+(e.o.go?' moving':'')]=(why[e.o.k+(e.o.go?' moving':'')]||0)+1}S.push(G.score);T.push(G.t);F.push(G.s)}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'metres',Math.round(mid(F)),JSON.stringify(why))}
