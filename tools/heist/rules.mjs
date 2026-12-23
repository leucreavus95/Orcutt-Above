/* Checks two rules of solo Class Pet Heist: the lesson never adds points, and a pet you win back is never lost. node tools/heist/rules.mjs */
import{newGame,pay}from'../../heist-rules.js';process.argv[2]='1';const{think,SKILL}=await import('./bot.mjs');   // the bot plays one game of each kind when it loads
let bad=0,s=5;const rnd=()=>(s=s*16807%2147483647)/2147483647,D=1/60,ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const lesson=()=>{const G=newGame(rnd),Q={K:SKILL.expert,r:rnd};G.start(true);for(let i=0;i<60*400&&G.teach!==4;i++)G.step(D,think(G,Q));return G};
{const G=lesson(),c=G.coins;for(let i=0;i<60*600;i++)G.step(D);ok('ten minutes in the last lesson step earn nothing',G.teach===4&&G.earned===0&&G.today===0&&G.coins===c&&c===30,[G.teach,G.earned,G.today,G.coins].join());
  const Q={K:SKILL.expert,r:rnd};for(let i=0;i<60*60&&G.teach;i++)G.step(D,think(G,Q));ok('the first purchase still ends the lesson',!G.teach&&G.lv.shoes===1,JSON.stringify(G.lv));const e=G.earned;for(let i=0;i<180;i++)G.step(D);ok('and then coins count',G.earned>e&&G.today===G.earned,G.earned)}
const pet=(id,o={})=>({id,k:'pet',r:4,pet:9,gold:true,t:0,age:9,from:0,...o});
const thief=(full,it)=>{const G=newGame(rnd);G.start();const k=G.rivals[0],N=G.rooms[0].nest;for(let j=0;j<4;j++)if(full||j!==2)N[j]=pet(900+j,{r:0,pet:0,gold:false,slot:j});k.bag=[it];k.mode='flee';k.x=-14;k.z=5;G.me.x=-14;G.me.z=5.3;G.step(D);return{G,k,N,ev:G.events}};
{let n=0;for(let q=0;q<300;q++){const it=pet(999,{slot:2}),{G,k,ev}=thief(true,it),p=ev.find(e=>e.what==='paid');if(!k.bag.length&&p&&p.n===pay(it)*8&&G.earned===p.n+10&&ev.find(e=>e.k==='caught').paid===p.n)n++}ok('full nests: a won-back pet is paid, 300 times',n===300,n)}
{const{G,N,ev}=thief(false,pet(999,{slot:2}));ok('free nest: it goes back, nothing is paid',N[2]&&N[2].id===999&&!ev.some(e=>e.what==='paid')&&G.earned===10,G.earned)}
{const{ev}=thief(true,pet(999,{slot:2,k:'egg',gold:false,t:9})),p=ev.find(e=>e.what==='paid');ok('an egg is paid like the plainest pet of its kind',p&&p.n>0,p&&p.n)}
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
