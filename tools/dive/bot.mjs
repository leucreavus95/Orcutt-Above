// made-up players of different skill: node tools/dive/bot.mjs [games]
import {newGame,ringAt,SPIN,SLOW} from '../../dive-rules.js';
const n=+process.argv[2]||200,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
// err: how many seconds they let go too early or late; brave: how often they try for more than the judges wish
const SKILL={first:[.12,.05,1.6],beginner:[.082,.15,1.2],middle:[.055,.4,1],good:[.03,.8,.9]};
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[err,brave,wait]=SKILL[skill];let end=null,go=1;return()=>{const I={tap:false,hold:false};if(g.mode==='ready'){if(end!==null){end=null;go=g.t+wait*(.6+Math.random()*.8)}
        if(g.t>=go&&(Math.abs(ringAt(g.d.ring,g.t+g.d.air)-g.d.go*g.d.air)<.5||g.t>go+3)){I.tap=I.hold=true;const w=Math.min(g.d.most,g.d.wish+(Math.random()<brave?.5:0));end=Math.max(.1,(w-SLOW*g.d.air)/(g.d.spin-SLOW)+.09+gauss()*err)}}
      else if(g.mode==='air')I.hold=g.T<end;return I}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,dives=0,time=0,long=0,won=0,flop=0,perf=0;
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(1/60,play());for(const e of g.events.splice(0))if(e.k==='splash'){flop+=e.flop;perf+=e.perfect}}
    pts+=g.score;dives+=g.dives;time+=g.t;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'dives',(dives/n).toFixed(1),'perfect',(perf/n).toFixed(1),'flops',(flop/n).toFixed(1),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n)}
