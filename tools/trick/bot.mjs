/* Plays whole games like a student who only learns a trick by falling for it: node tools/trick/bot.mjs [games] [beginner|middle|good]
   They look for a way with the tricks they know, press a little too early or late, and need a moment to notice when something moves. */
import {LEVELS,newGame,step,copy,fresh} from '../../trick-rules.js';import {solve} from './solve.mjs';
export const rand=s=>()=>((s=(s*16807)%2147483647)/2147483647),SKILL={beginner:{late:4.6,see:.36,slip:.17,forget:.3},middle:{late:2.6,see:.28,slip:.09,forget:.12},good:{late:1.2,see:.22,slip:.03,forget:.04}};
const CACHE={};
export function player(G,K,rnd){let R=null,s=null,known=new Set,plan=[],at=0,think=0,I={x:0,jump:0},seen='';const cut=()=>({...G.R,th:G.R.th.map((T,i)=>known.has(i)||T.blink?T:{...T,s:G.s.th[i].i||G.s.th[i].p>=0?T.s:[]})}),idx=()=>G.s.th.map(q=>q.seen).join('');
  const look=()=>{const Q=cut(),from=copy(G.s),id=G.s.t?'':G.def.id+G.R.v+G.R.flip+[...known].sort()+'/'+[...G.powers].sort(),r=id&&CACHE[id]||solve(Q,{max:G.s.t?3500:40000,from,grow:.02,powers:G.powers,star:false});if(id)CACHE[id]=r;plan=[];at=0;if(!r.way){plan=[[rnd()<.6?1:-1,rnd()<.4?1:0,20]];return}for(const m of r.way){const l=plan[plan.length-1];if(l&&l[0]===m[0]&&l[1]===m[1])l[2]+=6;else plan.push([...m,6])}
    for(let i=1;i<plan.length;i++){let e=Math.round((rnd()+rnd()+rnd()-1.5)*K.late);if(rnd()<K.slip)e+=Math.round((rnd()-.3)*14);e=Math.max(1-plan[i-1][2],Math.min(plan[i][2]-1,e));plan[i-1][2]+=e;plan[i][2]-=e}};
  return()=>{if(G.phase!=='play'){I={x:0,jump:G.phase==='out'&&rnd()<.03?1:0};return I}
    if(G.R!==R){R=G.R;known=new Set}if(G.s!==s){if(s)s.th.forEach((q,i)=>{if(q.seen)known.add(i);else if(known.has(i)&&rnd()<K.forget*.4)known.delete(i)});s=G.s;look();think=0;seen=idx()}
    const n=idx();if(n!==seen){const fresh_=G.s.th.some((q,i)=>q.seen&&seen[i]==='0'&&!known.has(i));seen=n;if(fresh_)think=K.see}
    if(think>0&&(think-=1/60)<=0){look()}
    while(plan.length&&plan[0][2]<=0)plan.shift();if(!plan.length)look();const p=plan[0];p[2]--;I={x:p[0],jump:p[1]};return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||4,l=[],outs={};for(const k of process.argv[3]?[process.argv[3]]:Object.keys(SKILL)){const o=[];for(let g=0;g<N;g++){const rnd=rand(77+g*131),G=newGame(rnd);G.start();const P=player(G,SKILL[k],rnd);let n=0;while(G.phase!=='over'&&G.t<1200&&G.day<1){G.step(1/60,P());for(const e of G.events.splice(0)){if(e.k==='out'){const q=G.def.id;outs[q]=(outs[q]||0)+1}if(e.k==='pick'){G.choose(G.offer[Math.floor(rnd()*3)])}}}o.push([G.score,G.stats.doors,G.t/60]);if(process.argv[4])console.log(k,G.score,'points',G.stats.doors,'doors',(G.t/60).toFixed(1),'min',G.phase)}
    o.sort((a,b)=>a[0]-b[0]);console.log(k.padEnd(9),'points',o.map(q=>q[0]).join(' '),'| doors',o.map(q=>q[1]).join(' '),'| minutes',o.map(q=>q[2].toFixed(1)).join(' '))}
  console.log('where they went out: '+LEVELS.map(q=>q.id+' '+(outs[q.id]||0)).join(', '))}
