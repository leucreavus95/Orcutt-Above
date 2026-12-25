/* Made-up players play Spiral Stairs: node tools/spiral/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../spiral-rules.js';
const n=+process.argv[2]||40,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],F=[],L=[];let smash=0;for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<1500){G.step(1/60,b(G,1/60));G.events.length=0}S.push(G.score);T.push(G.t);F.push(G.deepest);L.push(G.level);smash+=G.smashed}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'floors',mid(F),'towers',mid(L)+1,'smashes',(smash/n).toFixed(1))}
