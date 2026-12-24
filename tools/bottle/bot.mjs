// made-up players of different skill: node tools/bottle/bot.mjs [games]
import {newGame,placeOf,reach,ROOMS,PER,LAST,GO,TURN} from '../../bottle-rules.js';
const n=+process.argv[2]||60,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
// err: how many seconds the flip is off; wait: how long they think
const SKILL={first:[.135,1.1],beginner:[.095,.85],middle:[.06,.6],good:[.033,.42]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[err,wait]=SKILL[skill];let at=0,go=.8,flip=null;return()=>{const I={tap:false,hold:false};if(g.mode==='stand'){if(flip!==null||go===null){flip=null;go=g.t+wait*(.7+Math.random()*.6)}if(go!==null&&g.t>=go){const s=g.next(),h=g.y;let best=0,bd=9;for(let q=0;q<.76;q+=.01){const d=reach(h,s.h,q);if(d<0)continue;const o=Math.abs(g.x+d-placeOf(s,g.t+d/GO));if(o<bd&&(!q||d/GO-q>TURN*.93)){bd=o;best=q}}if(bd<.12||g.t>go+2){I.tap=true;flip=best?Math.max(.03,best+gauss()*err):9;at=g.t;go=null}}}
      else if(g.mode==='air'&&g.flipT<0&&flip!==null&&g.t-at>=flip)I.tap=true;return I}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,hops=0,time=0,long=0,won=0;const why={};
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(1/60,play());for(const e of g.events.splice(0))if(e.k==='miss')why[e.why]=(why[e.why]||0)+1}
    pts+=g.score;hops+=g.at;time+=g.t;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'jumps',Math.round(hops/n),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n,JSON.stringify(why))}
