/* Made-up players play Crossing Guard: node tools/cross/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../cross-rules.js';
const n=+process.argv[2]||60,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],F=[],D=[],why={};for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<1500){b(G,1/60);G.step(1/60);for(const e of G.events.splice(0))if(e.k==='hit')why[e.why]=(why[e.why]||0)+1}S.push(G.score);T.push(G.t);F.push(G.far);D.push(G.stats.home||0)}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'rows',mid(F),'ducks home',mid(D),JSON.stringify(why))}
