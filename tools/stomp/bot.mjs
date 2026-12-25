// made-up players of different skill: node tools/stomp/bot.mjs [games]
import {newGame,HIGH,DOWN} from '../../stomp-rules.js';
const n=+process.argv[2]||100,S=1/60,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
// late: how long they need to react, in seconds; off: how much that differs; calm: how much room they want before they stomp, in seconds; blind: how often they do not see a piece coming
const SKILL={first:[.3,.12,.55,.2],beginner:[.24,.1,.45,.11],middle:[.18,.07,.33,.06],good:[.12,.03,.2,.015]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[late,off,calm,blind]=SKILL[skill];let now=false,want=false,at=0,miss=false,was=true;
  // how long the way down stays free of stone, looking ahead at most s seconds
  const free=s=>{for(let q=0;q<s;q+=.03){const y=g.y-DOWN*q,k=Math.floor(y/HIGH);if(k<0)return s;if(k<g.layers.length&&g.stone(g.layers[k],g.w*q))return q}return s};
  return()=>{if(g.mode!=='stomp'||g.phase==='over'){now=want=false;return{tap:false,hold:false}}const ahead=late*.55+.1,ok=g.hot()&&g.fever>.35||(now?free(ahead)>=ahead:free(calm)>=calm);if(was&&!ok)miss=Math.random()<blind;was=ok;const w=ok||miss&&now;if(w!==want){want=w;at=g.t+Math.max(.02,late*.55+gauss()*off*.6)}if(g.t>=at)now=want;return{tap:false,hold:now}}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,towers=0,time=0,long=0,won=0,fevers=0;const why={};
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(S,play());for(const q of g.events.splice(0))if(q.k==='hurt')why[q.why]=(why[q.why]||0)+1}
    pts+=g.score;towers+=g.tower+(g.won?1:0);time+=g.t;fevers+=g.fevers;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'towers',(towers/n).toFixed(1),'fevers',(fevers/n).toFixed(1),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n,JSON.stringify(why))}
