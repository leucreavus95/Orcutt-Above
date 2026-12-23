/* Automatic players of three strengths, to see how far each gets: node tools/desk/bot.mjs [games] */
import {newGame,TOOLS,KEYS,GW,GH,DT} from '../../desk-rules.js';
const N=+process.argv[2]||30,seed=s=>()=>((s=(s*16807)%2147483647)/2147483647);
function play(kind,s){const R=seed(s*7919+3),G=newGame(R),any=l=>l[Math.floor(R()*l.length)];let think=0,want=null;
  const cover=(x,y,r)=>{let n=0;for(let d=0;d<G.road.len;d+=.5){const p=G.road.at(d);if(Math.hypot(p.x-x,p.y-y)<r)n++}return n};
  const spots=r=>{const l=[];for(let x=0;x<GW;x++)for(let y=0;y<GH;y++)if(G.free(x,y))l.push([cover(x,y,r),x,y]);return l.sort((a,b)=>b[0]-a[0])};
  const act=()=>{if(kind==='new'){ // builds what it can pay, close to the paper but anywhere, upgrades by chance
      const k=G.tools.length?any(KEYS):'pencil',up=any(G.tools);if(R()<.35&&up){G.upgrade(up,any(['a','b']));return}const l=spots(1.6).filter(q=>q[0]>1);if(l.length)G.build(k,...any(l).slice(1));return}
    if(!want){const n=k=>G.tools.filter(t=>t.k===k).length,ups=G.tools.filter(t=>!t.sp);
      if(kind==='good'){const plan=['pencil','pencil','eraser','stapler','glue','pencil','marker','eraser','chalk','stapler','bell','marker'];const k=plan[G.tools.length%plan.length];want=ups.length&&R()<.5&&G.tools.length>2?{up:any(ups),sp:any(['a','b'])}:{k}}
      else{const plan=['pencil','pencil','eraser','glue','stapler','jar','stapler','marker','chalk','eraser','stapler','marker','bell','pencil'],k=plan[G.tools.length%plan.length];const best=ups.filter(t=>t.k!=='jar'||G.wave%7<4).sort((a,b)=>G.price(a)-G.price(b))[0];want=best&&G.tools.length>=4&&G.price(best)<=TOOLS[k].cost*1.3?{up:best,sp:{glue:'b',stapler:'a',eraser:'b',pencil:'b',marker:'a',chalk:'b',bell:'b',jar:'a'}[best.k]}:{k}}}
    if(want.up){if(!G.tools.includes(want.up)||want.up.sp)want=null;else if(G.upgrade(want.up,want.sp))want=null}else{const r=TOOLS[want.k].lv[0].range||0,l=spots(Math.max(1.2,Math.min(r,3)));if(!l.length)want=null;else{const q=want.k==='jar'?l[l.length-1]:kind==='good'?l[Math.floor(R()*Math.min(10,l.length))]:l[0];if(G.build(want.k,q[1],q[2]))want=null}}};
  while(G.phase!=='over'&&G.t<3000&&G.wave<60){think-=DT;if(think<=0){think=kind==='new'?2.5:kind==='good'?1:.4;act();if(kind!=='new'&&G.phase==='wave'&&G.foes.some(e=>e.d>G.road.len*.6))G.fly();if(kind==='best'||kind==='good'&&R()<.4)G.toss(G.foes.slice().sort((a,b)=>b.d-a.d)[0]);if(G.phase==='build'&&(G.rest===0?G.coins<60||R()<.1:kind==='best'&&G.coins<50&&G.rest<9))G.start()}G.step();G.events.length=0}
  return{c:G.cleared,t:G.t/60,G}}
for(const k of process.argv[3]?[process.argv[3]]:['new','good','best']){const l=[];for(let i=0;i<N;i++)l.push(play(k,i+1));const c=l.map(q=>q.c).sort((a,b)=>a-b),t=l.map(q=>q.t).sort((a,b)=>a-b),at=(l,p)=>l[Math.floor((l.length-1)*p)];console.log(k.padEnd(5),'waves cleared: worst',c[0],' quarter',at(c,.25),' half',at(c,.5),' quarter',at(c,.75),' best',at(c,1),'  minutes',at(t,.5).toFixed(1),' longest',at(t,1).toFixed(1))}
