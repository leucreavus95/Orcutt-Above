// Plays Hamster Cup many times without a picture: node tools/cup/bot.mjs [games]
import {play,SKILL} from '../../cup-rules.js';const n=+process.argv[2]||40,R=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296);
for(const k in SKILL){const r=Array.from({length:n},(_,i)=>play(SKILL[k],R(i*77+5))),a=f=>Math.round(r.reduce((s,x)=>s+f(x),0)/n);console.log(k,'won',r.filter(x=>x.won).length,'of',n,'cups',[0,1,2].map(c=>r.filter(x=>x.cup>=c).length).join(' '),'score',a(x=>x.score),'seconds',a(x=>x.t),'\n  ',r.slice(0,4).map(x=>x.log.join(', ')).join(' | '))}
