/* Candle Spin played by made-up players of different skill, without a picture: node tools/candle/bot.mjs [games]
   late: how far off, in seconds, their finger is; care: how much free room they want on both sides; slow: seconds between two throws */
import {newGame,apart,speed,FLY,GAP} from '../../candle-rules.js';
export const SKILL={first:{late:.085,care:.07,slow:.75},beginner:{late:.06,care:.08,slow:.6},middle:{late:.042,care:.08,slow:.5},good:{late:.026,care:.07,slow:.4}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let next=0,plan=null;return()=>{const I={tap:false,hold:false};if(G.mode!=='play'||G.fly.length||G.t<next)return I;
  if(plan===null){let x=G.turn,c=G.C;for(let i=0;i<14;i++){c+=1/60;x+=speed(G.cake,c)/60}const a=-Math.PI/2-x,near=G.candles.reduce((m,q)=>Math.min(m,apart(q.a,a)),9);if(near>GAP+s.care||G.t>next+4&&near>GAP+.02)plan=G.t+14/60-FLY+gauss()*s.late}
  if(plan!==null&&G.t>=plan){I.tap=I.hold=true;plan=null;next=G.t+s.slow*(.7+Math.random()*.6)}return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||150,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[];for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<900){G.step(1/60,p());G.events.length=0}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'cakes',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N)}}
