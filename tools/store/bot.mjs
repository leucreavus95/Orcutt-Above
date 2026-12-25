// Plays School Store without a picture: node tools/store/bot.mjs [games]
import {play,SKILL} from '../../store-rules.js';import {readFileSync} from 'fs';const n=+process.argv[2]||20;
for(const s in SKILL){const l=Array.from({length:n},()=>play(SKILL[s])),m=f=>(l.reduce((a,g)=>a+f(g),0)/n).toFixed(1);console.log(s.padEnd(9),'won',l.filter(g=>g.won).length+'/'+n,'minutes',m(g=>g.t/60),'points',m(g=>g.score),'served',m(g=>g.served),'lost',m(g=>g.lost),'earned',m(g=>g.earned),'|',l[0].log.join(', '))}
