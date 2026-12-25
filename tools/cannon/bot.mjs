/* Curtain Cannon played by made-up players of different skill, without a picture: node tools/cannon/bot.mjs [games]
   late: how far off, in seconds, their finger is; look: how many good moments they let go by first */
import {newGame,angle,spot,miss} from '../../cannon-rules.js';
export const SKILL={first:{late:.13,look:.8},beginner:{late:.095,look:.5},middle:{late:.065,look:.3},good:{late:.04,look:.1}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let key='',at=0;return()=>{const I={tap:false,hold:false};if(G.mode!=='in'||G.phase==='over')return I;const id=G.n+'/'+G.hearts+'/'+G.shots;
  if(id!==key){key=id;const c=G.cannons[G.n],to=G.cannons[G.n+1];let skip=Math.random()<s.look?1:0,run=[],found=null;for(let T=.45;T<5.6;T+=1/60){if(miss(G,c,to,angle(c,T),G.t+T-G.T)<0)run.push(T);else if(run.length){if(run.length>3){found=run[run.length>>1];if(skip--<=0)break}run=[]}}at=(found??1.5)+gauss()*s.late}
  if(G.T>=at)I.tap=I.hold=true;return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||60,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[];let hit=0,all=0;for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<900){G.step(1/60,p());G.events.length=0}r.push(G);all+=G.shots;hit+=G.n}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'cannons',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,'hit',(hit/all).toFixed(2))}}
