/* Desk Dash played by made-up players of different skill, without a picture: node tools/dash/bot.mjs [games]
   late: how far off, in seconds, their finger is; miss: how often they do not see a thing in time */
import {newGame,tick,DESKS} from '../../dash-rules.js';
export const SKILL={first:{late:.075,miss:.05},beginner:{late:.055,miss:.02},middle:{late:.04,miss:.007},good:{late:.024,miss:.001}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random()),D=1/40;
// how many beats a skater lives who jumps after `wait` beats, and where they land
function look(w,s,wait,far){const q={x:s.x,y:s.y,vy:s.vy,on:s.on,used:s.used?new Set(s.used):null};let t=0,jumped=false;while(t<far){const j=!jumped&&t>=wait&&q.on;if(j)jumped=true;q.landed=false;if(tick(w,q,D,j))return{t,dead:true};t+=D;if(jumped&&q.landed)return{t,q}}return{t,q}}
// the best moment to jump: the one with the most room before and after it, for this jump and the next two; null when no jump is needed yet, -1 when there is none
export function plan(w,s,deep=2){const r=best(w,s,deep);return r===null?null:r.a}
function best(w,s,deep){const e=look(w,s,99,1.3);if(!e.dead)return null;const l=[];for(let a=0;a<=e.t;a+=D*2){const r=look(w,s,a,3);let m=0;if(!r.dead){const p=deep>0?best(w,r.q,deep-1):null;m=p===null?9:p.m}l.push([a,m])}
  let b={a:-1,m:0};l.forEach(([a,m],i)=>{if(!m)return;let k=1;while(l[i-k]?.[1]&&(l[i+k]?.[1]))k++;const v=Math.min(m,k);if(v>b.m)b={a,m:v}});return b}
export function player(G,s){let at=null,key='',hold=false,lag=0;return()=>{const I={tap:false,hold:false};if(G.mode!=='skate'||G.phase==='over'){at=null;return I}const b=DESKS[G.desk].bpm/60;
  if(G.plane){at=null;const q=G.bars.find(q=>q.x>G.x-.08),m=q?(q.lo+q.hi)/2-.68:2.2;if(--lag<=0){lag=2+Math.random()*s.late*150;hold=G.y+G.vy*.16<m+gauss()*s.late*4}I.hold=hold;return I}
  if(!G.on){at=null;return I}if(at===null){const k=Math.floor(G.x*8);if(key===k)return I;key=k;const p=plan(G.w,G);if(p!==null)at=G.x+(p<0?.1:p)+(Math.random()<s.miss?.5:gauss()*s.late*b)}
  if(at!==null&&G.x>=at){I.tap=true;at=null}return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||40,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<900){G.step(1/60,p());for(const e of G.events.splice(0))if(e.k==='crash')w[e.why]=(w[e.why]||0)+1}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'beats',Math.round(mid(r.map(g=>g.x))),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,JSON.stringify(w))}}
