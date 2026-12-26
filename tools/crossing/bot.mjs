/* Test players for Bus Bridge: node tools/crossing/bot.mjs [games] [kind]. They know the bridge written down beside each gap, but forget parts, think and drag as slowly as people do, and the later gaps take longer to think out.
   sure: how often the first try has every part; part, think: seconds a part and before a gap */
import {newGame,wayParts,ROUNDS} from '../../crossing-rules.js';
const N=+(process.argv[2]||60),ONLY=process.argv[3],KIND={'first time':{sure:.15,part:4.2,think:16},beginner:{sure:.3,part:3.2,think:11},middle:{sure:.5,part:2.3,think:7.5},good:{sure:.75,part:1.5,think:4.5}};
function play(b,seed){let s=seed*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647,G=newGame({rnd:r});let wait=0,todo=[],n=-1,falls=0;const slow=1+(r()-.5)*.3,plan=()=>{const l=wayParts(G.L.way);todo=l;if(r()>b.sure){const k=1+Math.floor(r()*Math.min(4,l.length/3));for(let i=0;i<k;i++){const q=l.findLastIndex(p=>p[0]!=='ruler'&&r()<.4);if(q>=0)l.splice(q,1)}}wait=b.think*(1+G.n*.3)*slow*(.7+r()*.6)};
  for(let t=0;t<60*500&&G.phase!=='over';t++){if(G.phase==='pick'){G.choose(G.offer[Math.floor(r()*G.offer.length)]);continue}
    if(G.mode==='build'){if(n!==G.n){n=G.n;plan()}else if(!todo&&(wait-=1/60)<=0){todo=wayParts(G.L.way).filter(p=>!G.at(...p.slice(1)));if(G.tries<2&&todo.length>1&&r()>b.sure)todo=todo.slice(0,1);wait=b.think*.5*slow}
      if(todo&&(wait-=1/60)<=0){const i=todo.findIndex(p=>G.joint(p[1],p[2])||G.joint(p[3],p[4]));if(i<0){G.go();todo=null;wait=b.think*.4*slow}else{const[k,x,y,X,Y]=todo.splice(i,1)[0];G.joint(x,y)?G.build(k,x,y,X,Y):G.build(k,X,Y,x,y);wait=b.part*slow*(.6+r()*.8)}}}
    G.step(1/60);for(const e of G.events.splice(0))if(e.k==='splash'||e.k==='stuck')falls++}
  return{done:G.done,score:G.score,min:G.clock/60,all:G.n>=ROUNDS,falls,over:G.phase==='over'}}
const med=(l,k)=>l.map(k).sort((a,b)=>a-b)[l.length>>1];let bad=0;
for(const[n,b]of Object.entries(KIND)){if(ONLY&&n!==ONLY)continue;const l=Array.from({length:N},(_,i)=>play(b,i+1));bad+=l.filter(r=>!r.over).length;console.log(n.padEnd(11),'all gaps',l.filter(r=>r.all).length,'of',N,' gaps',med(l,r=>r.done),' falls',med(l,r=>r.falls),' points',med(l,r=>r.score),' minutes',med(l,r=>r.min).toFixed(1),'to',Math.max(...l.map(r=>r.min)).toFixed(1))}
if(bad){console.log(bad,'games never ended');process.exit(1)}
