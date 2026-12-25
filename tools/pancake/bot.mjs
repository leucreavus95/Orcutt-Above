/* Made-up players play Pancake Tower: node tools/pancake/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../pancake-rules.js';
const n=+process.argv[2]||40,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],D=[],why={};let perfect=0,miss=0;for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<900){G.step(1/60,b(G,1/60));for(const e of G.events){if(e.k==='crash')why[e.q.k]=(why[e.q.k]||0)+1;if(e.k==='missed')miss++}G.events.length=0}S.push(G.score);T.push(G.t);D.push(G.n);perfect+=G.perfects}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'pancakes',mid(D),'most',Math.max(...D),'perfect',Math.round(perfect/n),'missed',miss,JSON.stringify(why))}
