// made-up players of different skill: node tools/hills/bot.mjs [games]
import {newGame,HEAVY,R} from '../../hills-rules.js';
const n=+process.argv[2]||100,S=1/60,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
// late: how long after the right moment they press or let go, in seconds; off: how much that differs; blind: how often they miss a hill
const SKILL={first:[.24,.16,.3],beginner:[.17,.12,.16],middle:[.1,.07,.06],good:[.05,.03,.01]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[late,off,blind]=SKILL[skill];let want=false,at=0,now=false,last=false,skip=false;return()=>{let w;if(g.on)w=g.slope(g.x+g.vx*.03)<-.04;else{let x=g.x,y=g.y,v=g.vy,k=0;for(;k<90;k++){v-=HEAVY*S;x+=g.vx*S;y+=v*S;const h=g.ground(x);if(h!==null&&y<h+R||y<-2)break}w=g.ground(x)!==null&&g.slope(x)<-.12}
  if(w!==last){last=w;if(w)skip=Math.random()<blind;want=w&&!skip;at=g.t+Math.max(0,late+gauss()*off)}if(g.t>=at)now=want;return{tap:false,hold:now}}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,far=0,time=0,long=0,won=0,slides=0,wet=0,clouds=0;
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(S,play());for(const q of g.events.splice(0))if(q.k==='splash')wet++}
    pts+=g.score;far+=g.x;time+=g.t;slides+=g.slides;clouds+=g.clouds;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'metres',Math.round(far/n),'speed',(far/time).toFixed(1),'slides',Math.round(slides/n),'clouds',Math.round(clouds/n),'splashes',(wet/n).toFixed(1),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n)}
