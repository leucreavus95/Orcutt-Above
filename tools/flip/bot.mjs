/* Gravity Hall played by made-up players of different skill, without a picture: node tools/flip/bot.mjs [games]
   late: how far off, in seconds, their finger is; asleep: how often they notice a change of side much too late */
import {newGame,speedAt,CROSS} from '../../flip-rules.js';
export const SKILL={first:{late:.15,asleep:.07},beginner:{late:.12,asleep:.03},middle:{late:.09,asleep:.012},good:{late:.062,asleep:.003}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let key=null,at=0;return()=>{const I={tap:false,hold:false};if(G.mode!=='run'||!G.on)return I;const q=G.safe.find(q=>q.side!==G.side&&q.b>G.x);const p=q&&G.safe[G.safe.indexOf(q)-1];if(!q)return I;
  if(q!==key){key=q;const a=p?p.b:G.x,b=q.a-CROSS*G.v;at=(a+b)/2+gauss()*s.late*G.v+(Math.random()<s.asleep?G.v*.6:0)}if(G.x>=at){I.tap=I.hold=true;key=null}return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<900){G.step(1/60,p());for(const e of G.events.splice(0))if(e.k==='hurt')w[e.why]=(w[e.why]||0)+1}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'metres',Math.round(mid(r.map(g=>g.x))),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,JSON.stringify(w))}}
