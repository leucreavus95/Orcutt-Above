/* Pencil Toss played by made-up players of different skill, without a picture: node tools/pencil/bot.mjs [games]
   late: how far off, in seconds, their finger is; room: how much free space they want to see beside other pencils; sees: how well they foresee the wheel turning back; look: how long they watch before the next throw */
import {newGame,apart,FLY,HALF} from '../../pencil-rules.js';
export const SKILL={first:{late:.11,room:1.15,sees:.3,look:.75},beginner:{late:.08,room:1.25,sees:.6,look:.6},middle:{late:.055,room:1.35,sees:.9,look:.45},good:{late:.034,room:1.4,sees:1,look:.32}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let press=0,think=.3,t=0;return dt=>{t+=dt;if(G.mode!=='play'){press=0;think=t+s.look*(.6+Math.random()*.6);return{tap:false,hold:false}}
  if(press){if(t>=press){press=0;think=t+s.look*(.5+Math.random());return{tap:true,hold:true}}return{tap:false,hold:false}}
  if(t<think||G.air)return{tap:false,hold:false};const D=.2,w=G.wheel;let to=0;for(let i=0;i<16;i++)to+=G.speedNow((i+.5)*(D+FLY)/16*s.sees)*(D+FLY)/16;const a=-(G.turn+to),near=Math.min(9,...w.pins.map(p=>apart(p.a,a)));
  if(G.golden||near>HALF*2/w.r*s.room||t>think+2.5&&near>HALF*2/w.r)press=t+D+gauss()*s.late;return{tap:false,hold:false}}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[];for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<1800){G.step(1/60,p(1/60));G.events.length=0}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'wheels',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N)}}
