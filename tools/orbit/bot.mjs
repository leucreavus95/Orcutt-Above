// made-up players of different skill: node tools/orbit/bot.mjs [games]
import {newGame,moonAt,LEAP} from '../../orbit-rules.js';
const n=+process.argv[2]||200,S=1/60,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random()),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// late: how far off their presses are, in seconds; moon: how often they look out for the moon; wait: how often they let a chance go by
const SKILL={first:[.17,.3,.4],beginner:[.13,.5,.25],middle:[.088,.8,.12],good:[.045,.97,.04]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[late,moon,wait]=SKILL[skill];let e=0,seen='',look=true,skip=false,was=9;return()=>{const I={tap:false};if(g.mode!=='run'){seen='';return I}const k=g.at+'/'+Math.floor(g.laps);if(k!==seen){if(seen==='')e=gauss()*late;seen=k;look=Math.random()<moon;skip=Math.random()<wait}
  const w=g.speed()/g.planets[g.at].r,d=turn(g.aim()-g.a)*g.dir/w+e;if(d<=S&&was>S&&Math.abs(d)<.3){const q=g.planets[g.at+1];let clear=true;if(look&&q.moon&&!q.hit)for(let i=0;i<50;i++){const m=moonAt(q,g.t+i*S);if(Math.hypot(g.p.x+Math.cos(g.a)*LEAP*i*S-m.x,g.p.y+Math.sin(g.a)*LEAP*i*S-m.y)<.75){clear=false;break}}if(clear&&!(skip&&g.fuse>4))I.tap=true;else{e=gauss()*late;skip=false}}was=d;return I}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,at=0,time=0,long=0,won=0,perfect=0;const why={};
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(S,play());for(const q of g.events.splice(0))if(q.k==='miss')why[q.why]=(why[q.why]||0)+1}
    pts+=g.score;at+=g.at;time+=g.t;perfect+=g.perfect;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'planets',Math.round(at/n),'perfect',Math.round(perfect/n),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n,JSON.stringify(why))}
