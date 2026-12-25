/* Locker Combo played by made-up players of different skill, without a picture: node tools/combo/bot.mjs [games]
   late: how far off, in seconds, their finger is; fooled: how often they press on a red gem; asleep: how often they miss a gem completely */
import {newGame,turnTo} from '../../combo-rules.js';
export const SKILL={first:{late:.062,fooled:.35,asleep:.03},beginner:{late:.05,fooled:.18,asleep:.015},middle:{late:.037,fooled:.07,asleep:.006},good:{late:.026,fooled:.02,asleep:.002}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let gem=null,off=0,go=true;return()=>{const I={tap:false,hold:false},q=G.gem;if(G.mode!=='lock'||!q)return I;if(q!==gem){gem=q;off=gauss()*s.late;go=q.kind==='trap'?Math.random()<s.fooled:Math.random()>s.asleep}
  const d=turnTo(q.a,G.a)*G.dir;if(go&&d>-1&&d>=(off-.008)*G.speed()&&d<1){I.tap=I.hold=true}return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<1800){G.step(1/60,p());for(const e of G.events.splice(0))if(e.k==='hurt')w[e.why]=(w[e.why]||0)+1}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'lockers',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,JSON.stringify(w))}}
