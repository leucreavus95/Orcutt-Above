/* Snow Flip played by made-up players of different skill, without a picture: node tools/snow/bot.mjs [games]
   late: how far off, in seconds, their finger is; flip: how often they try a backflip; feel: how badly they judge the time in the air */
import {newGame,SPIN} from '../../snow-rules.js';
export const SKILL={first:{late:.13,flip:.35,feel:.2,miss:.05},beginner:{late:.1,flip:.5,feel:.13,miss:.025},middle:{late:.075,flip:.75,feel:.08,miss:.01},good:{late:.05,flip:.95,feel:.045,miss:.003}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random()),TAU=Math.PI*2;
export function player(G,s){let key=null,at=0,air=false,plan=0,stop=0;return()=>{const I={tap:false,hold:false};if(G.mode!=='ride'||G.phase==='over'){air=false;return I}
  if(G.air<=0){air=false;const o=[...G.things.filter(q=>!q.done).map(q=>({x:q.x-q.l,l:q.l*2,q})),...G.brooks.filter(q=>q.b>G.x).map(q=>({x:q.a,l:q.b-q.a,q}))].filter(o=>o.x>G.x).sort((a,b)=>a.x-b.x)[0];
    if(o&&o.q!==key){key=o.q;at=Math.random()<s.miss?9:gauss()*s.late}if(o&&(o.x-G.x)/G.vx<.24-Math.min(.12,o.l*.018)+at)I.tap=I.hold=true;return I}
  if(!air){air=true;const left=G.drop()+gauss()*s.feel,can=Math.floor((left-.12)*SPIN/TAU+.02);plan=Math.random()<s.flip?can:0;stop=plan*TAU-.45+gauss()*s.feel*3}
  if(plan>0&&G.turned<stop)I.hold=true;return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||100,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<900){G.step(1/60,p());for(const e of G.events.splice(0))if(e.k==='crash')w[e.why]=(w[e.why]||0)+1}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'metres',Math.round(mid(r.map(g=>g.x))),'flips',mid(r.map(g=>g.flips)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,JSON.stringify(w))}}
