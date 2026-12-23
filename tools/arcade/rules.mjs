/* Checks without a screen that no arcade game pays for playing badly: node tools/arcade/rules.mjs */
import * as L from '../../lunch-rules.js';
import * as S from '../../supply-rules.js';
import {newGame as horde,CALLS} from '../../horde-rules.js';
import {choose} from '../supply/bot.mjs';
let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++},seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647),mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
/* Lunch Rush: one perfect pizza, then the same one with something wrong */
const order={sauce:'red',tops:[{k:'pep',at:'all',n:6}],bake:'crispy',cut:4,sides:['milk']};
const pizza=(o={})=>{const p=L.newPizza({order});if(o.dab)L.spread(p,'red',0,0,.3);else if(!o.nosauce)L.spread(p,o.sauce||'red',0,0,2);if(!o.nocheese&&!o.dab)L.spread(p,'cheese',0,0,2);if(!o.dab&&!o.notops)for(let i=0;i<6;i++)p.tops.push({k:'pep',x:Math.cos(i/6*6.28)*.58,y:Math.sin(i/6*6.28)*.58});
  p.cuts=[{a:0,off:0},{a:Math.PI/2,off:0}];p.sides=['milk'];p.bake=o.bake??20;return L.grade(p,order,1)};
for(const[n,o,w]of[['perfect',{},'A+'],['never baked',{bake:0},'F'],['almost raw',{bake:7},'F'],['light instead of crispy',{bake:10},'C'],['burnt',{bake:31},'F'],['one dab of sauce',{dab:1},'F'],['no toppings',{notops:1},'F'],['no sauce',{nosauce:1},'D'],['wrong sauce',{sauce:'green'},'D'],['no cheese',{nocheese:1},'D']]){const g=pizza(o);ok('Lunch Rush, '+n,g.letter===w,g.letter+' '+(g.why||''))}
/* Supply Drop: the same aim, as fast as possible and with time to think */
const chains=[],pack=wait=>{const l=[];for(let i=1;i<=14;i++){const r=seeded(i*7919+3),g=S.newGame(r);let left=0;while(g.phase==='play'&&g.t<1200){left-=1/60;if(left<=0&&!g.cool){g.move(choose(g,{any:0,plan:1,off:.05},r));g.drop();left=.5+wait}g.step();g.events.length=0}l.push(g.score);chains.push(g.most)}return mid(l)};
{const fast=pack(0),calm=pack(1.5);ok('Supply Drop, speed alone earns little extra',fast<calm*1.35,`${fast} fast, ${calm} calm`);ok('Supply Drop, merges that set off others still chain',mid(chains)>=4,'longest x'+Math.max(...chains))}
{const g=S.newGame(seeded(5));g.items.length=0;const drop=(t,x)=>{g.hand=t;g.cool=0;g.move(x);g.drop();for(let i=0;i<50;i++)g.step()};drop(0,0);drop(0,0);ok('Supply Drop, a merge by hand is no chain',g.merges===1&&g.most===1);drop(1,0);ok('Supply Drop, a quick second one neither',g.merges===2&&g.most===1,`${g.merges} merges, chain ${g.most}`)}
/* Homework Horde: somebody who runs circles around the Paper Golem and never hits him */
{const G=horde(seeded(11));G.start();let calls=0,t=0;const hearts=()=>{G.hp=5;G.me.safe=9};while(G.wave<4&&t<900){hearts();if(G.phase==='pick')G.choose(0);for(const f of G.foes)f.hp=0.01;const n=G.foes[0];G.step(1/60,{mx:0,mz:0,aim:n?Math.atan2(n.z-G.me.z,n.x-G.me.x):0,fire:true});G.events.length=0;t+=1/60}
  for(let i=0;i<60*300;i++){hearts();const b=G.boss;if(b)b.hp=b.max;for(const f of G.foes)if(!f.boss)f.hp=.01;const n=G.foes.find(f=>!f.boss);G.step(1/60,{mx:-Math.sin(G.t*.5),mz:Math.cos(G.t*.5),aim:n?Math.atan2(n.z-G.me.z,n.x-G.me.x):0,fire:!!n});for(const e of G.events.splice(0))if(e.k==='act'&&e.act==='call')calls++}
  ok('Homework Horde, the Paper Golem runs out of paper',G.boss&&calls===CALLS,`${calls} calls in 5 minutes, wave ${G.wave}`)}
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
