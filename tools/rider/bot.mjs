/* Rides Recess Rider without a screen, to check that every obstacle can be passed and how hard it is.
   node tools/rider/bot.mjs [games] [seed]            four kinds of rider, from expert to beginner, and some who hardly play
   node tools/rider/bot.mjs parts [games] [part,...]  each obstacle again and again, easy and hard: how often the expert gets over it
   A rider holds the gas, looks where the bike will land and leans to match it. Skill is how late that comes, how rough it is and how often it goes wrong. */
import {newGame,ballAt,PARTS,ZONES} from '../../rider-rules.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const KIND={expert:{late:0,oops:0,flip:0},good:{late:5,oops:.02,flip:.35},middle:{late:11,oops:.06,flip:.15},beginner:{late:18,oops:.16,flip:.05}};
const partAt=(G,x)=>G.pieces.find(p=>x>=p.x0&&x<(p.x1??1e9));
// the height and slope of what is ridden on at x
function track(G,x,from=99){let y=-1e9,a=0;for(const p of G.pieces){if(p.x0>x+1||(p.x1??1e9)<x-1)continue;for(const s of p.lines){if(s.off||s.loop||s.k==='wall'||s.x1>x||s.x2<x||s.x2-s.x1<.02)continue;const t=(x-s.x1)/(s.x2-s.x1),q=s.y1+(s.y2-s.y1)*t;if(q>y&&q<from){y=q;a=Math.atan2(s.y2-s.y1,s.x2-s.x1)}}}return[y,a]}
export function think(G,Q){const b=G.b,air=!b.on[0]&&!b.on[1],o={gas:true,brake:false,lean:0,turbo:false};
  if(air){let x=b.x,y=b.y,vy=b.vy,t=0,want=0;while(t<2.5){t+=.04;vy-=.8;x+=b.vx*.04;y+=vy*.04;const[g,a]=track(G,x,y+1);if(y-.7<g){want=a;break}}
    if(Q.spin){if(b.turn>4.7||t<.15&&b.turn>5.2)Q.spin=false;else{o.lean=-1;return o}}const e=wrap(want-b.a),u=e*5-b.w*1.3;o.lean=u>.5?-1:u<-.5?1:0;
    if(t>1.2&&!Q.asked){Q.asked=true;Q.spin=Q.r()<Q.K.flip}return o}
  Q.asked=Q.spin=false;const[,a]=track(G,b.x),e=wrap(b.a-Math.atan2(-b.n[0],b.n[1]));if(!b.on[1]&&e>.22&&!b.inLoop)o.lean=1;if(e>.7)o.gas=false;
  if(b.inLoop)return{gas:true,brake:false,lean:0,turbo:G.turbo>0};
  const near=G.pieces.filter(p=>p.x0<b.x+22&&(p.x1??1e9)>b.x-2);let top=99;
  for(const p of near){if(p.k==='sign'&&b.x<p.x0+14&&b.x>p.x0-9)top=Math.min(top,6);
    if(p.k==='island'&&b.x>p.pits[0].x+p.pits[0].w-1)top=Math.min(top,10.5);
    for(const q of p.props)if(q.k==='ball'&&q.x-b.x>1&&q.x-b.x<13){let v=b.vx,x=b.x,bad=false;for(let t=0;t<3&&x<q.x+3&&!bad;t+=.05){v+=Math.max(0,12*(1-v/17))*.05;x+=v*.05;const[X,Y]=ballAt(q,G.t+t);bad=Math.abs(X-x)<1.35&&Y-q.base<2.75}if(bad)top=Math.min(top,q.x-b.x<8.5?0:5)}
    for(const s of p.lines)if(s.lift){const l=s.lift;if(b.x<s.x1){if(s.x1-b.x<14&&!(Math.abs(s.y1-l.y)<.3&&(l.v<=0||s.x1-b.x<3)))top=Math.min(top,s.x1-b.x<4?0:s.x1-b.x<9?5:8)}else if(b.x<s.x2&&s.x2-b.x<3.4&&l.y+l.up-s.y1>.18)top=0}}
  if(b.vx>top+.6){o.gas=false;o.brake=true}else if(b.vx>top)o.gas=false;if(top===0){o.gas=false;o.brake=b.vx>.25};
  // no speed left: roll back for a run-up
  if(top>5){if(b.vx<1.2)Q.slow=(Q.slow||0)+1;else Q.slow=0;if(Q.slow>40){Q.back=G.t+2.4;Q.slow=0}}if(G.t<(Q.back||0)){o.gas=false;o.brake=true;o.lean=0}
  if(Q.K.late<9&&G.turbo>.3&&top>20&&(b.vx<9&&!b.inLoop&&near.some(p=>['jump','bus','loop','bridge','hill','tramp'].includes(p.k))))o.turbo=true;return o}
function rand(seed){let s=seed*7919+13;return()=>((s=(s*16807)%2147483647)/2147483647)}
export function ride(kind,seed,opt={},most=300){const r=rand(seed),G=newGame(r,opt),K=KIND[kind],Q={K,r},line=[],lost=[],met={};G.start();let O=null,until=0,cur=null;
  while(G.phase==='run'&&G.t<most){if(opt.only){G.time=30;G.hp=3}const w=think(G,Q);line.push(w);let I=line.length>K.late?line.shift():w;if(K.oops&&r()<K.oops/20){O={gas:r()<.8,lean:Math.floor(r()*3)-1};until=G.t+.35}if(O&&G.t<until)I=O;
    G.step(1/60,I);const p=partAt(G,G.b.x);if(p&&p!==cur&&!met[p.id]){cur=p;met[p.id]=p}for(const e of G.events.splice(0))if(e.k==='crash'){const p=partAt(G,e.x);lost.push((p?p.k:'?')+' '+e.why)}}
  return{far:G.far,t:G.t,score:G.score,flips:G.flips,why:G.why||'long',lost,met:Object.values(met).map(p=>p.k)}}
const count=l=>JSON.stringify(Object.fromEntries(Object.entries(l.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]))),[,,A,B,C]=process.argv;
if(!process.argv[1].endsWith('bot.mjs')){}else if(A==='parts'){for(const k of(C?C.split(','):Object.keys(PARTS)))for(const hard of[0,1]){let met=0,t=0,lost=[];for(let g=0;g<(+B||5);g++){const r=ride('expert',g+1,{only:k,hard},60);met+=r.met.filter(q=>q===k).length;lost.push(...r.lost);t+=r.t}console.log(k.padEnd(7),hard?'hard':'easy','passed',met-lost.length,'of',met,'| seconds each',(t/met).toFixed(1),'|',count(lost))}}
else{const n=+A||40,s0=(+B||1)*1000,show=(k,R)=>{R.sort((a,b)=>a.far-b.far);const q=p=>R[Math.floor((n-1)*p)];console.log(k.padEnd(12),'metres 10/50/90%:',q(.1).far,q(.5).far,q(.9).far,'| seconds',Math.round(q(.5).t),'| points',q(.5).score,'| flips',q(.5).flips,'| ends',count(R.map(r=>r.why)),'| lost to',count(R.flatMap(r=>r.lost)))};
  const LAZY={'only gas':()=>({gas:true,lean:0}),'gas+turbo':()=>({gas:true,turbo:true,lean:0}),'gas+forward':()=>({gas:true,lean:1})};
  for(const k in LAZY)show(k,Array.from({length:n},(_,i)=>{const G=newGame(rand(s0+i));G.start();while(G.phase==='run'&&G.t<300){G.step(1/60,LAZY[k]());G.events.length=0}return{far:G.far,t:G.t,score:G.score,flips:G.flips,why:G.why,lost:[]}}));
  for(const k in KIND)show(k,Array.from({length:n},(_,i)=>ride(k,s0+i)))}
