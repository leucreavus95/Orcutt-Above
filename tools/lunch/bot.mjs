/* Plays Lunch Rush without a screen, to see how hard it is: node tools/lunch/bot.mjs [games] [beginner|middle|expert]
   A bot does one thing at a time and every action takes it as long as it would take a person. */
import {newGame,BAKES,plan} from '../../lunch-rules.js';
const KIND={beginner:{think:1.1,sauce:4.2,piece:.95,cut:2.1,side:1.1,off:.13,ang:.2,late:2.6,miss:.12,bat:.3},middle:{think:.7,sauce:3,piece:.6,cut:1.4,side:.7,off:.07,ang:.1,late:1.5,miss:.04,bat:.6},expert:{think:.4,sauce:2,piece:.38,cut:.9,side:.45,off:.03,ang:.04,late:.5,miss:0,bat:.9}};
const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647);
export function play(kind,seed){const B=KIND[kind],rnd=seeded(seed*7919+3),G=newGame(rnd),n=()=>rnd()+rnd()-1;let at='line',busy=0,todo=[];const go=s=>{if(at!==s){at=s;todo.unshift([B.think*.6,()=>{}])}},DT=1/20;G.start();
  const add=(t,f)=>todo.push([t*(.85+rnd()*.3),f]);
  function decide(){if(G.phase==='pick'){todo.push([1,()=>G.choose(G.offer[Math.floor(rnd()*G.offer.length)])]);return}
    const splat=G.splats[0];if(splat&&at!=='line')return add(.4,()=>G.bat(splat.id));
    // pizzas that are ready come first
    const i=G.ovens.findIndex(p=>p&&p.bake>=BAKES[p.ticket.order.bake].t-B.think*.8+n()*B.late);if(i>=0&&G.rack.length<3){go('bake');return add(B.think*.6,()=>G.takeOut(i))}
    const f=G.folk.filter(f=>f.state==='ask').sort((a,b)=>a.mood-b.mood)[0];if(f&&!G.writing&&(!G.perks.buddy)){go('line');return add(B.think*.6+1.1,()=>G.take(f.id))}
    const r=G.rack[0];if(r){go('finish');const m=r.ticket.order.cut/2,o=rnd()*0;for(let k=0;k<m;k++)add(B.cut,()=>{const a=o+k*Math.PI/m+n()*B.ang,q=n()*B.off,c=Math.cos(a),s=Math.sin(a);G.cut(-c-s*q,-s+c*q,c-s*q,s+c*q)});if(!G.perks.tray)for(const s of r.ticket.order.sides)add(B.side,()=>rnd()>B.miss&&G.side(s));add(B.think*.6,()=>G.serve());return}
    const p=G.build;if(p&&G.ovens.includes(null)){go('build');const o=p.ticket.order,mine=f=>()=>{if(G.build===p)f()},cover=k=>{for(let j=0;j<60;j++){const a=rnd()*6.28,d=Math.sqrt(rnd())*.8;G.spread(k,Math.cos(a)*d,Math.sin(a)*d)}};
      add(B.sauce*(G.perks.ladle?.5:1),mine(()=>cover(o.sauce)));add(G.perks.cannon?.5:B.sauce*.85,mine(()=>cover('cheese')));
      for(const w of o.tops){add(B.think*.7,()=>{});const step=G.perks.twin?2:1;for(let q=0;q<w.n;q+=step)add(B.piece,mine(()=>{if(rnd()<B.miss)return;const g=q/w.n*Math.PI*2+.3,x=w.at==='all'?Math.cos(g)*.58:(w.at==='left'?-1:1)*(q%2?.62:.28),y=w.at==='all'?Math.sin(g)*.58:((Math.floor(q/2)+.5)/Math.ceil(w.n/2)*2-1)*.55;G.drop(w.k,x+n()*B.off,y+n()*B.off)}))}
      add(B.think*.5,mine(()=>G.toOven()));return}
    todo.push([.15,()=>{}])}
  while(G.phase!=='over'&&G.t<3600){if(!todo.length)decide();todo[0][0]-=DT;if(todo[0][0]<=0)todo.shift()[1]();if(G.phase==='pick')G.t+=0;G.step(DT);for(const f of G.flying.slice())if(!f.seen){f.seen=1;if(rnd()<B.bat)G.bat(f.id)}G.events.length=0}
  return G}
if(process.argv[1]&&process.argv[1].endsWith('bot.mjs')){const n=+process.argv[2]||60;for(const k of process.argv[3]?[process.argv[3]]:Object.keys(KIND)){const R=Array.from({length:n},(_,i)=>play(k,i+1)),q=(f,p)=>R.map(f).sort((a,b)=>a-b)[Math.floor(n*p)],gr={};R.forEach(g=>{for(const l in g.grades)gr[l]=(gr[l]||0)+g.grades[l]});
  console.log(k.padEnd(9),'period',[.1,.5,.9].map(p=>q(g=>g.period,p)).join('/'),'fed',[.1,.5,.9].map(p=>q(g=>g.fed,p)).join('/'),'score',[.1,.5,.9].map(p=>q(g=>g.score,p)).join('/'),'minutes',[.1,.5,.9].map(p=>(q(g=>g.t,p)/60).toFixed(1)).join('/'),JSON.stringify(gr))}}
