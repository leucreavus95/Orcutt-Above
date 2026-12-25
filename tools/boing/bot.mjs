/* Made-up players play Big Bounce: node tools/boing/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../boing-rules.js';
const n=+process.argv[2]||40,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],D=[],why={};let flips=0,stars=0,land=[0,0,0];for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<900){G.step(1/60,b(G,1/60));for(const e of G.events){if(e.k==='crash')why[e.why]=(why[e.why]||0)+1;if(e.k==='land')land[e.good?2:e.n?1:0]++}G.events.length=0}S.push(G.score);T.push(G.t);D.push(G.best);flips+=G.flips;stars+=G.got}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'best height',mid(D),'flips',Math.round(flips/n),'stars',Math.round(stars/n),'landings none/fine/perfect',land.map(v=>Math.round(v/n)).join('/'),JSON.stringify(why))}
