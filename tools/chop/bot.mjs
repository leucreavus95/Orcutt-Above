// made-up players of different skill: node tools/chop/bot.mjs [games]
import {newGame} from '../../chop-rules.js';
const n=+process.argv[2]||200;
// rate: hits in a second, slip: how often they do not see the next branch, late: they slow down when sides change
const SKILL={first:[2.5,.11,.16],beginner:[3.1,.075,.12],middle:[4.1,.045,.08],good:[5.6,.015,.05]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[rate,slip,late]=SKILL[skill];let next=1;return()=>{const I={tap:false};if(g.mode!=='chop')next=g.t+.35;else if(g.t>=next){I.tap=true;const a=g.blocks[0],b=a.hard>1?a:g.blocks[1];let side=g.side;const bad=s=>a.arm===s||b&&b.arm===s;if(Math.random()>slip&&bad(side))side=-side;if(bad(side)&&!bad(-side)&&Math.random()>slip)side=-side;I.side=side;next=g.t+1/rate*(.75+Math.random()*.5)+(side!==g.side?late:0)}return I}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,hits=0,time=0,long=0,won=0,saved=0;const why={};
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(1/60,play());for(const e of g.events.splice(0))if(e.k==='hurt')why[e.why]=(why[e.why]||0)+1}
    pts+=g.score;hits+=g.hits;time+=g.t;saved+=g.saved;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'hits',Math.round(hits/n),'animals',(saved/n).toFixed(1),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n,JSON.stringify(why))}
