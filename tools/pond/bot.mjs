/* Plays Pond Day without a screen, to see how much players earn and how fast they get deeper: node tools/pond/bot.mjs [games] [beginner|middle|expert] */
import {newGame,FISH,HOOKS,LINE,JUNK,HALF,SHOP,speedUp,zoneAt,STEP} from '../../pond-rules.js';
const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647);
// how far off they steer, how slowly they react, how often they stop too late on the meter, how well they pick fish and avoid trouble
const KIND={beginner:{off:.7,slow:.45,meter:.6,plan:.1,care:.25},middle:{off:.4,slow:.28,meter:.35,plan:.5,care:.6},expert:{off:.12,slow:.15,meter:.1,plan:1,care:.95}};
export function play(seed,B){const rnd=seeded(seed),G=newGame(seeded(seed*7+1)),log=[];let think=0,go=0,aimT=0,lost=0,sec=0;
  while(G.phase!=='over'&&sec<3600){sec+=STEP;
    if(G.phase==='aim'){if(!aimT)aimT=.8+rnd()*1.5;if(G.pt>aimT&&Math.abs(G.needle())<.12+rnd()*B.meter){G.throw();aimT=0}}
    else if(G.phase==='shop'){if(!G.pt){let n=0;for(;;){const can=Object.keys(SHOP).filter(k=>G.price(k)!==null&&G.coins>=G.price(k));if(!can.length)break;let k;const main=['line','hooks'].filter(k=>G.price(k)!==null);
          if(rnd()<B.plan){const want=main.sort((a,b)=>G.price(a)-G.price(b))[0];if(want&&can.includes(want))k=want;else if(!want||rnd()<.25)k=can.sort((a,b)=>G.price(a)-G.price(b))[0];else break}else k=can[Math.floor(rnd()*can.length)];G.buy(k);n++}
        log.push(`${G.cast}:${G.score}/${LINE[G.up.line]}m/${HOOKS[G.up.hooks]}`)}if(G.pt>3)G.next()}
    else if(G.phase==='down'){const p=G.pearls.find(p=>!p.got&&p.y>G.y+.4);if(p&&(think-=STEP)<=0){think=B.slow*.4;G.steer(p.x+(rnd()-.5)*B.off*3)}}
    else if(G.phase==='up'&&(think-=STEP)<=0){think=B.slow;const v=speedUp(G.reach);let best=0,at=null;const ahead=G.y;
      for(const f of G.fish){const up=G.y-f.y;if(up<-.3||up>7)continue;const T=Math.max(.05,up/v),x=f.x+(f.v||0)*f.d*T*.8;if(Math.abs(x-G.x)>13*T+.5)continue;const left=(HOOKS[G.up.hooks]-G.used()),w=1+B.plan*Math.log2(1+G.worth(f)/8);let s=w/(1+T);if(s>best){best=s;at=x}}
      if(at!==null){let to=at+(rnd()-.5)*B.off*2;for(const b of G.bad){const up=G.y-b.y;if(up>-.5&&up<4.5&&b.k!=='worm'&&rnd()<B.care&&Math.abs(b.x-to)<1.4)to=b.x+(to>b.x?1.7:-1.7)}G.steer(to)}
      if(G.nets&&G.fish.filter(f=>Math.hypot(f.x-G.x,f.y-G.y)<2.8).length>=(G.y<8?1:3))G.net()}
    G.step();for(const e of G.events.splice(0))if(e.lost)lost+=e.lost.length}
  return{score:G.score,min:sec/60,line:LINE[G.up.line],hooks:HOOKS[G.up.hooks],found:G.found.size,casts:G.cast,wants:G.wants,lost,log}}
if(process.argv[1].endsWith('bot.mjs')){const n=+process.argv[2]||40;for(const k of process.argv[3]?[process.argv[3]]:Object.keys(KIND)){const l=[];for(let i=1;i<=n;i++)l.push(play(i*1013,KIND[k]));const q=(f,p)=>l.map(f).sort((a,b)=>a-b)[Math.floor((n-1)*p)];
  console.log(k.padEnd(9),'score',[.1,.5,.9].map(p=>q(r=>r.score,p)).join(' / '),' min',q(r=>r.min,.5).toFixed(1),' line',q(r=>r.line,.5),' hooks',q(r=>r.hooks,.5),' kinds',q(r=>r.found,.5),' casts',q(r=>r.casts,.5),' wants',q(r=>r.wants,.5),' lost',q(r=>r.lost,.5));console.log('   ',l[0].log.join('  '))}}
