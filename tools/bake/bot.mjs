// Plays Bake Sale without a picture: node tools/bake/bot.mjs [games]
import {play,SKILL} from '../../bake-rules.js';const n=+process.argv[2]||20;
for(const s in SKILL){const l=Array.from({length:n},()=>play(SKILL[s])),m=f=>(l.reduce((a,g)=>a+f(g),0)/n).toFixed(1);console.log(s.padEnd(9),'won',l.filter(g=>g.won).length+'/'+n,'minutes',m(g=>g.t/60),'points',m(g=>g.score),'cookies',m(g=>g.total),'| seconds to 10, 100, ...:',l[0].log.join(', '),JSON.stringify(l[0].own))}
