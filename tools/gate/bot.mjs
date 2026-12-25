/* Color Gate played by made-up players of different skill, without a picture: node tools/gate/bot.mjs [games]
   They look ahead for a safe way to hop. late: how far off, in seconds, their finger is; blind: how often they don't look at all; think: how often they decide, in seconds */
import {newGame,touch,HOP,FALL} from '../../gate-rules.js';
export const SKILL={first:{late:.075,blind:.05,think:.2},beginner:{late:.055,blind:.03,think:.17},middle:{late:.036,blind:.012,think:.14},good:{late:.018,blind:.003,think:.12}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
// how good a place is: past as many parts of the gate as possible, and there in the middle, away from the colors
function worth(G,o,Y){const l=(o.k==='cross'?[-1.4,1.4]:o.k==='strip'?o.rows.map(q=>q[0]):o.rings.flatMap(q=>[-q[0],q[0]])).map(q=>o.y+q).sort((a,b)=>a-b),n=l.filter(q=>q<Y).length,lo=n?l[n-1]:G.floor*2-l[0],hi=n<l.length?l[n]:o.next;return n*4-Math.abs(Y-(n?(lo+hi)/2:G.floor))}
// the best height that can be reached from here without touching a wrong color; -99 when there is no safe way
function best(G,y,vy,t,D,deep,tap){let Y=y,v=tap?HOP:vy,s=t;const o=G.gates[G.n];for(let i=0;i<5;i++){v=Math.max(-7,v-FALL*D/5);Y+=v*D/5;s+=D/5;if(Y<G.floor){Y=G.floor;v=0}for(const q of[-.16,.1])for(const w of[-.05,.16]){const c=touch(o,Y+q,s+w);if(c>=0&&c!==G.color)return-99+i/9-deep}if(Y>o.next)return 40+deep}
  return deep<=1?worth(G,o,Y):Math.max(best(G,Y,v,s,D,deep-1,0),best(G,Y,v,s,D,deep-1,1))}
export function player(G,s){let wait=0,press=-1,t=0;return dt=>{t+=dt;const I={tap:false,hold:false};if(G.mode!=='play'){wait=t+.4;press=-1;return I}if(press>0&&t>=press){press=-1;I.tap=I.hold=true;return I}if(t<wait||press>0)return I;wait=t+s.think;
  let tap;if(Math.random()<s.blind)tap=Math.random()<.5;else tap=best(G,G.y,G.vy,G.t,.14,8,1)>best(G,G.y,G.vy,G.t,.14,8,0);if(tap)press=t+Math.max(.001,Math.abs(gauss())*s.late);return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||60,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[],w={};for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);while(G.phase!=='over'&&G.t<600){G.step(1/60,p(1/60));for(const e of G.events.splice(0))if(e.k==='pop'){const q=(e.why==='slow'?'slow ':'')+G.gates[G.n].kind;w[q]=(w[q]||0)+1}}r.push(G)}
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'gates',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,'of',N,JSON.stringify(w))}}
