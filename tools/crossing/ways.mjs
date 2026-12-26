/* Every gap can be crossed with the bridge written down beside it, and none of its parts comes near its limit: node tools/crossing/ways.mjs [-v] */
import {BOARDS,makeSim,wayParts,newGame,PARTS} from '../../crossing-rules.js';
let bad=0;const v=process.argv.includes('-v');
BOARDS.forEach((l,n)=>l.forEach((L,j)=>{const G=newGame({rnd:()=>j/l.length+.01});G.n=n;let no='';let rest=wayParts(L.way);for(let i=0;i<9&&rest.length;i++)rest=rest.filter(([k,...q])=>{if(!G.joint(q[0],q[1]))q=[q[2],q[3],q[0],q[1]];const w=G.build(k,...q);if(w&&w!=='joint')no+=` ${k} ${q}: ${w};`;return w==='joint'});if(rest.length)no+=' loose '+rest.join('/');
 const cost=G.money-G.left;G.go();const S=G.sim;let e='',low=0;for(let i=0;i<60*14&&!e;i++){S.step();for(const q of S.events.splice(0))if(q.k==='snap'){if(v)console.log('   snap',S.t.toFixed(1),q.m.k,G.parts[q.m.i].x,G.parts[q.m.i].y,G.parts[q.m.i].X,G.parts[q.m.i].Y)}else e=q.k}
 const pk=S.M.filter(m=>!m.half).sort((a,b)=>b.peak-a.peak);const ok=e==='across'&&!no&&pk[0].peak<.95;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n+1,'ab'[j],e,S.t.toFixed(1)+'s','cost',cost,'of',G.money,'parts',G.parts.length,'top',pk.slice(0,3).map(m=>m.k+' '+m.peak.toFixed(2)).join(', '),no)}));
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
