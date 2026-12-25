/* Double Dutch played by made-up players of different skill, without a picture: node tools/dutch/bot.mjs [games]
   late: how far off, in seconds, their jump is; asleep: how often they miss a rope completely; bold: how often they hold for a star */
import {newGame,UP,DOWN} from '../../dutch-rules.js';
export const SKILL={first:{late:.105,asleep:.02,bold:.3,know:.5},beginner:{late:.085,asleep:.012,bold:.4,know:.8},middle:{late:.066,asleep:.006,bold:.6,know:.95},good:{late:.046,asleep:.002,bold:.8,know:.99}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random()),AIR=UP/DOWN;
export function player(G,s){let id=-1,off=0,go=true,hold=0;return dt=>{const I={tap:false,hold:hold>0};hold-=dt;if(G.mode!=='turn')return I;if(G.next+G.round*1000!==id){id=G.next+G.round*1000;off=gauss()*s.late;go=Math.random()>s.asleep}
  const gold=G.gold&&G.next>=G.gold.at-.01;if(gold&&G.gold.left<2)return I;if(go&&G.y<=0&&G.soon()<=AIR+off-(gold?.09:0)){go=false;I.tap=I.hold=true;if(gold?Math.random()<s.know:G.star&&Math.random()<s.bold)hold=.3}return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<1800){G.step(1/60,p(1/60));for(const e of G.events.splice(0))if(e.k==='trip')w[G.round+1]=(w[G.round+1]||0)+1}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'rounds',mid(r.map(g=>g.round+(g.won?1:0))),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,'trips in round',JSON.stringify(w))}}
