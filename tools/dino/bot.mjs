/* Made-up players play Dino Dash: node tools/dino/bot.mjs [games] [first|beginner|middle|good] */
import {newGame,bot,SKILL} from '../../dino-rules.js';
const n=+process.argv[2]||40,who=process.argv[3]?[process.argv[3]]:Object.keys(SKILL),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const w of who){const S=[],T=[],D=[],why={};let eggs=0;for(let i=0;i<n;i++){const G=newGame(),b=bot(SKILL[w]);G.start();while(G.phase!=='over'&&G.t<900){G.step(1/60,b(G,1/60));for(const e of G.events)if(e.k==='crash'){const k=e.o.k+(e.o.k==='flyer'?e.o.lo>1?' high':' low':e.o.m);why[k]=(why[k]||0)+1}G.events.length=0}S.push(G.score);T.push(G.t);D.push(G.s);eggs+=G.got}
  console.log(w.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'longest',(Math.max(...T)/60).toFixed(1),'meters',Math.round(mid(D)),'eggs',Math.round(eggs/n),JSON.stringify(why))}
