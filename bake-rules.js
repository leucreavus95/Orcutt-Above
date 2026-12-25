/* The rules of Bake Sale: tap the giant cookie, buy helpers and machines that bake for you, catch golden cookies, chase the mice, and bake a million before the bell.
   No picture in here: bake3d.js draws it, tools/bake/bot.mjs plays it alone. */
export const DAY=240,GOAL=1e7,TAPS=14,GROW=1.22;
export const SHOP={pin:{n:'Rolling pin',d:'Every tap bakes much more',cost:120,rate:0,up:11},pal:{n:'Classmate',d:'bakes',cost:20,rate:1},oven:{n:'Oven',d:'bakes',cost:240,rate:7},stand:{n:'Bake stand',d:'bakes',cost:2800,rate:45},truck:{n:'Cookie truck',d:'bakes',cost:30000,rate:240},robot:{n:'Robot baker',d:'bakes',cost:260000,rate:1150},rocket:{n:'Cookie rocket',d:'bakes',cost:1900000,rate:5000},glove:{n:'Golden gloves',d:'Golden cookies stay longer and give double',cost:2500,rate:0,once:true}},KEYS=Object.keys(SHOP);
export const HOT=6,BOOST=8;
export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:DAY,n:0,total:0,score:0,own:Object.fromEntries(KEYS.map(k=>[k,0])),events:[],heat:0,hot:0,boost:0,gold:null,goldIn:16,mice:[],mouseIn:30,taps:0,caught:0,won:false,seen:{pal:true,pin:true}},say=(k,o={})=>G.events.push({k,...o});let id=0,last=[];
  G.cost=k=>{const s=SHOP[k],o=G.own[k];return s.once&&o?Infinity:Math.ceil(s.cost*(s.up?s.up**o:GROW**o))};G.can=k=>G.phase==='play'&&G.n>=G.cost(k);
  G.base=()=>KEYS.reduce((s,k)=>s+SHOP[k].rate*G.own[k],0);G.rate=()=>G.base()*(G.boost>0?5:1)*(G.hot>0?2:1);G.tapv=()=>(3**G.own.pin+G.base()*(.05+.03*G.own.pin))*(G.hot>0?4:1)*(G.boost>0?2:1);
  const add=v=>{G.n+=v;G.total+=v;if(G.total>=GOAL&&G.phase==='play'){G.won=true;G.phase='win';G.wait=4.4;G.bonus=1000+Math.ceil(G.left)*25;G.gold=null;G.mice=[];say('win')}};
  const points=()=>{G.score=Math.floor(Math.sqrt(Math.min(GOAL,G.total)))+G.caught*50+(G.bonus||0)};
  G.tap=()=>{if(G.phase!=='play')return 0;last=last.filter(t=>G.t-t<1);if(last.length>=TAPS)return 0;last.push(G.t);const v=G.tapv();G.taps++;add(v);if(G.hot<=0){G.heat=Math.min(1,G.heat+.055);if(G.heat>=1){G.heat=0;G.hot=HOT;say('hot')}}say('tap',{v});return v};
  G.buy=k=>{if(!G.can(k)||G.cost(k)===Infinity)return false;G.n-=G.cost(k);G.own[k]++;say('bought',{g:k,i:G.own[k]});return true};
  G.catch=()=>{const g=G.gold;if(!g)return false;G.gold=null;G.goldIn=11+rnd()*7;G.caught++;const m=G.own.glove?2:1;if(rnd()<.5){G.boost=BOOST*m;say('gold',{g,boost:true,s:BOOST*m})}else{const v=Math.max(15,(G.n*.12+G.base()*14)*m);say('gold',{g,v});add(v)}return true};
  G.shoo=i=>{const m=G.mice.find(m=>m.id===i&&m.mode!=='out');if(!m)return false;m.mode='out';m.t=0;G.caught++;const v=m.ate+Math.max(5,G.base()*4);say('shoo',{m,v});add(v);return true};
  G.step=dt=>{if(G.phase==='over')return;G.t+=dt;if(G.phase==='win'){points();if((G.wait-=dt)<=0){G.phase='over';say('over')}return}
    const was=G.left;G.left-=dt;if(was>30&&G.left<=30)say('hurry');G.hot=Math.max(0,G.hot-dt);if(G.boost>0)G.boost=Math.max(0,G.boost-dt);G.heat=Math.max(0,G.heat-dt*.15);add(G.rate()*dt);if(G.phase!=='play')return;
    for(const k of KEYS)if(!G.seen[k]&&G.total>=SHOP[k].cost*.35){G.seen[k]=true;say('new',{g:k})}
    if(G.gold){G.gold.t+=dt;if(G.gold.t>(G.own.glove?7.5:4.8)){G.gold=null;G.goldIn=9+rnd()*7;say('missed')}}else if((G.goldIn-=dt)<=0){G.gold={x:rnd()*2-1,y:rnd()*2-1,s:rnd()<.5?-1:1,t:0};say('golden')}
    if((G.mouseIn-=dt)<=0){G.mouseIn=15+rnd()*9;G.mice.push({id:id++,s:rnd()<.5?-1:1,t:0,mode:'in',ate:0});say('mouse')}
    for(const m of G.mice){m.t+=dt;if(m.mode==='in'&&m.t>2.2){m.mode='eat';m.t=0}else if(m.mode==='eat'){const v=Math.min(G.n,G.n*.05*dt);G.n-=v;m.ate+=v;if(m.t>9){m.mode='out';m.t=0}}else if(m.mode==='out'&&m.t>1.4)m.gone=true}G.mice=G.mice.filter(m=>!m.gone);
    points();if(G.left<=0&&G.phase==='play'){G.left=0;G.phase='over';say('over')}};
  return G}

/* ---------- players for the tests ---------- */
export const SKILL={beginner:{tps:4,look:2.6,see:.45,wise:.3},middle:{tps:5.5,look:1.3,see:.75,wise:.7},good:{tps:7.5,look:.6,see:.95,wise:1}};
export function player(k,rnd=Math.random){let a=0,b=0,g=0;return(G,dt)=>{if(G.phase!=='play')return;a+=dt*k.tps;while(a>1){a--;G.tap()}
  if((b-=dt)<=0){b=k.look*(.6+rnd()*.8);const l=KEYS.filter(q=>G.seen[q]&&G.cost(q)<Infinity).map(q=>{const c=G.cost(q),gain=q==='pin'?G.tapv()/(G.hot>0?4:1)*1.5*k.tps:q==='glove'?G.base()*.35:SHOP[q].rate*(1+k.tps*(.05+.03*G.own.pin));return[q,c/Math.max(.01,gain)+Math.max(0,c-G.n)/Math.max(1,G.base()+G.tapv()*k.tps)]}).sort((x,y)=>x[1]-y[1]);if(rnd()<k.wise){while(l[0]&&G.can(l[0][0])&&G.buy(l[0][0])&&rnd()<.6);}else{const c=l.filter(q=>G.can(q[0]));if(c.length)G.buy(c[Math.floor(rnd()*c.length)][0])}}
  if((g-=dt)<=0){g=.8;if(G.gold&&rnd()<k.see*.6)G.catch();const m=G.mice.find(m=>m.mode==='eat');if(m&&rnd()<k.see*.6)G.shoo(m.id)}}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<400){b(G,1/60);G.step(1/60);G.events.length=0;const e=Math.floor(Math.log10(Math.max(1,G.total)));if(e>(log.length))log.push(Math.round(G.t))}return Object.assign(G,{log})}
