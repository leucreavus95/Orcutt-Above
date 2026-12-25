/* Book Stack played by made-up players of different skill, without a picture: node tools/stack/bot.mjs [games]
   err: how far off, in seconds, their presses are; slip: how often one looks away and presses far too late or early */
import {newGame,AIR} from '../../stack-rules.js';
export const SKILL={first:{err:.085,slip:.05},beginner:{err:.06,slip:.03},middle:{err:.042,slip:.015},good:{err:.026,slip:.005}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let m=null,e=0;return()=>{const q=G.mover;if(!q||G.me.air)return{tap:false};if(q!==m){m=q;e=gauss()*s.err+(Math.random()<s.slip?(Math.random()-.5)*.5:0)}return{tap:G.wait||!(q.stop>0)&&-q.p*q.dir<=q.v*(AIR+e)}}}
const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[];for(let i=0;i<N;i++){const G=newGame(Math.random,{});const p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<1800)G.step(1/60,p());r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'books',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'perfect',(mid(r.map(g=>g.perfects/Math.max(1,g.n)))*100|0)+'%')}
