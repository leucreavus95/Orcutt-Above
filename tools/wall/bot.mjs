/* Made-up players play Wall Dash: node tools/wall/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../wall-rules.js';
const n=+process.argv[2]||40,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],D=[],why={};let pops=0,kites=0;for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<900){G.step(1/60,b(G,1/60));for(const e of G.events){if(e.k==='hit')why[e.o.k]=(why[e.o.k]||0)+1;if(e.p==='kite'&&e.k==='item')kites++}G.events.length=0}S.push(G.score);T.push(G.t);D.push(G.s);pops+=G.pops}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'metres',Math.round(mid(D)),'pops',(pops/n).toFixed(1),'kites',(kites/n).toFixed(1),JSON.stringify(why))}
