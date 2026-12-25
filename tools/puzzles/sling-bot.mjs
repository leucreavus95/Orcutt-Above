/* Recess Slingshot: every fort is knocked down by program with the balls it gives, then three kinds of players play it: node tools/puzzles/sling-bot.mjs [games] [solve] */
import {newGame,FORTS} from '../../sling-rules.js';
const N=+process.argv[2]||8,only=process.argv[3]==='solve';
// a copy of the game as it stands, to try a shot in
function copy(G,H){H.W.bodies=G.W.bodies.map(b=>({...b}));H.W.old=new Map();H.bag=[...G.bag];H.kind=G.kind;H.last=G.last;H.powers=G.powers;H.mode='aim';H.phase='play';H.n=G.n;H.score=0;H.flying=[];H.tapped=false;H.won=0;H.used=G.used;return H}
const spare=newGame();function test(G,a,p,tap){const H=copy(G,spare);H.shoot(a,p);for(let i=0;i<330&&H.mode==='fly'&&!H.won;i++){if(i===tap)H.tap();H.step();H.events.length=0}const l=H.imps;return l.length*1000-H.score+l.reduce((s,b)=>s+b.hp*20,0)}
function aim(G,tries){let best=null;for(let i=0;i<tries;i++){const p=.45+Math.random()*.55,a=-.1+Math.random()*1.15,tap=['trio','plane','splash'].includes(G.kind)&&Math.random()<.7?12+Math.floor(Math.random()*40):-1,s=test(G,a,p,tap);if(!best||s<best.s)best={a,p,tap,s}}return best}
const fly=(G,q)=>{G.shoot(q.a,Math.min(1,q.p));for(let i=0;i<700&&G.mode==='fly';i++){if(i===q.tap)G.tap();G.step()}G.events.length=0};
let bad=0;{let r='';for(let n=0;n<FORTS;n++){let done=0,used=0;for(let t=0;t<6&&!done;t++){const G=newGame();G.n=n;G.build();while(G.mode==='aim'){fly(G,aim(G,30));used=G.used}done=G.mode==='won'}if(!done)bad++;r+=` ${n+1}:${done?used:'NO'}`}console.log('balls needed',r)}
// does a fort stand by itself?
{const G=newGame();for(let n=0;n<FORTS;n++){G.n=n;G.build();const was=G.W.bodies.map(b=>[b.x,b.y]);G.awake=true;for(let i=0;i<240;i++)G.step();const d=Math.max(...G.W.bodies.map((b,i)=>was[i]?Math.hypot(b.x-was[i][0],b.y-was[i][1]):9));if(d>.35||G.W.bodies.length!==was.length)console.log('fort',n+1,'does not stand still',d.toFixed(2),G.W.bodies.length,was.length)}}
if(!only)for(const[name,tries,off,think]of[['first-timer',2,.09,5],['middle',5,.04,4],['good',12,.015,4]]){const S=[];for(let g=0;g<N;g++){const G=newGame();while(G.phase!=='over'&&G.t<1500){if(G.phase==='pick')G.choose(G.offer[0]);if(G.mode==='aim'){const q=aim(G,tries);q.a+=(Math.random()-.5)*2*off;q.p*=1+(Math.random()-.5)*2*off;for(let i=0;i<think*60;i++)G.step();fly(G,q)}else G.step();G.events.length=0}S.push([G.score,G.n,G.t/60])}const mid=i=>S.map(s=>s[i]).sort((a,b)=>a-b)[N>>1];console.log(name,'points',mid(0),'forts',mid(1),'minutes',mid(2).toFixed(1))}
process.exit(bad?1:0)
