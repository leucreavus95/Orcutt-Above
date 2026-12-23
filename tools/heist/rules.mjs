/* Checks the rules of solo Class Pet Heist: the lesson never adds points and always ends, and a pet you win back is never lost. node tools/heist/rules.mjs */
import{newGame,pay}from'../../heist-rules.js';process.argv[2]='1';const{think,SKILL}=await import('./bot.mjs');   // the bot plays one game of each kind when it loads
let bad=0,s=5;const rnd=()=>(s=s*16807%2147483647)/2147483647,D=1/60,ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const lesson=()=>{const G=newGame(rnd),Q={K:SKILL.expert,r:rnd};G.start(true);for(let i=0;i<60*400&&G.teach!==4;i++)G.step(D,think(G,Q));return G};
{const G=lesson(),c=G.coins;for(let i=0;i<60*600;i++)G.step(D);ok('ten minutes in the last lesson step earn nothing',G.teach===4&&G.earned===0&&G.today===0&&G.coins===c&&c===30,[G.teach,G.earned,G.today,G.coins].join());
  const Q={K:SKILL.expert,r:rnd};for(let i=0;i<60*60&&G.teach;i++)G.step(D,think(G,Q));ok('the first purchase still ends the lesson',!G.teach&&G.lv.shoes===1,JSON.stringify(G.lv));const e=G.earned;for(let i=0;i<180;i++)G.step(D);ok('and then coins count',G.earned>e&&G.today===G.earned,G.earned)}
const pet=(id,o={})=>({id,k:'pet',r:4,pet:9,gold:true,t:0,age:9,from:0,...o});
{const stuck=[0,0,0,0,0],Q0={slow:.2,care:.7,dash:.5,guard:.8,far:1};for(let g=0;g<300;g++){const G=newGame(rnd),Q={K:Q0,r:rnd};G.start(true);for(let i=0;i<60*150&&G.teach;i++)G.step(D,think(G,Q));if(G.teach)stuck[G.teach]++}ok('300 lessons, nobody gets stuck in one',!stuck.some(Boolean),'by step '+stuck.slice(1).join(' '))}
const early=(it,shoes)=>{const G=newGame(rnd);G.start(true);G.teach=3;G.rooms[0].nest[0]=it;if(shoes){G.lv.shoes=1;G.coins=0}for(let i=0;i<120;i++)G.step(D);return G};
ok('shoes bought before the egg hatched: the lesson ends',early(pet(1,{k:'egg',t:1}),true).teach===0);ok('a stolen pet instead of an egg: on to the shop',early(pet(1),false).teach===4);
const thief=(full,it)=>{const G=newGame(rnd);G.start();const k=G.rivals[0],N=G.rooms[0].nest;for(let j=0;j<4;j++)if(full||j!==2)N[j]=pet(900+j,{r:0,pet:0,gold:false,slot:j});k.bag=[it];k.mode='flee';k.x=-14;k.z=5;G.me.x=-14;G.me.z=5.3;G.step(D);return{G,k,N,ev:G.events}};
{let n=0;for(let q=0;q<300;q++){const it=pet(999,{slot:2}),{G,k,ev}=thief(true,it),p=ev.find(e=>e.what==='paid');if(!k.bag.length&&p&&p.n===pay(it)*8&&G.earned===p.n+10&&ev.find(e=>e.k==='caught').paid===p.n)n++}ok('full nests: a won-back pet is paid, 300 times',n===300,n)}
{const{G,N,ev}=thief(false,pet(999,{slot:2}));ok('free nest: it goes back, nothing is paid',N[2]&&N[2].id===999&&!ev.some(e=>e.what==='paid')&&G.earned===10,G.earned)}
{const{ev}=thief(true,pet(999,{slot:2,k:'egg',gold:false,t:9})),p=ev.find(e=>e.what==='paid');ok('an egg is paid like the plainest pet of its kind',p&&p.n>0,p&&p.n)}
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
