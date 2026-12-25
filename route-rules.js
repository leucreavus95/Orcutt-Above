/* The rules of Scooter News: ride down three streets, throw the school newspaper onto the lit doormats, dodge what is in the way. No picture in here.
   The street runs along s (metres ridden). x: -3.6..3.6, left is negative. A house: s, side (-1, 1), want (does it get a paper), got. */
export const EDGE=3.5,MAT=8.3,BOX=5.0,FLY=.62,RAD=1.35,GAP=13;
export const STREETS=[{n:'Maple Street',len:480,speed:11.5,need:.64,thick:15,cars:.9},{n:'Hill Road',len:560,speed:13,need:.8,thick:11.5,cars:1.5},{n:'Main Street',len:640,speed:14.5,need:.84,thick:9.5,cars:2}];
export const SHOP={bag:{n:'Big paper bag',d:['Carries 18 papers','Carries 26 papers'],cost:[60,120]},twin:{n:'Twin throw',d:['Throws to both sides at once'],cost:[240]},helmet:{n:'Helmet',d:['One crash per street does nothing','Two crashes per street do nothing'],cost:[70,120]},magnet:{n:'Coin magnet',d:['Coins fly to you'],cost:[90]},plane:{n:'Paper planes',d:['Land on a mat from further away'],cost:[130]}};
export const BAG=[12,18,26],SIZE={can:.42,cone:.32,pud:.75,parked:1.05,car:1.05,dog:.42,ball:.36};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export function newGame(rnd=Math.random,from=0){
  const G={phase:'play',street:from,t:0,s:0,x:1.2,vx:0,v:0,score:0,money:0,papers:12,done:0,wanted:0,events:[],houses:[],things:[],coins:[],packs:[],air:[],up:{bag:0,twin:0,helmet:0,magnet:0,plane:0},cool:0,down:0,safe:0,save:0,won:false,row:0,crashes:0,total:0,hop:0,vy:0},say=(k,o={})=>G.events.push({k,...o});
  G.Y=()=>STREETS[G.street];G.cap=()=>BAG[G.up.bag];
  G.start=i=>{G.street=i;const y=G.Y();Object.assign(G,{phase:'play',s:0,x:1.2,vx:0,v:4,papers:G.cap(),done:0,cool:0,down:0,safe:0,save:G.up.helmet,row:0,houses:[],things:[],coins:[],packs:[],air:[],hop:0,vy:0});
    let a=[0,0];for(let s=34;s<y.len-14;s+=GAP)for(const side of[-1,1]){const at=s+(side>0?GAP*.45:0),want=a[side>0?1:0]>1?true:rnd()<.62;a[side>0?1:0]=want?0:a[side>0?1:0]+1;G.houses.push({s:at,side,want,got:false,kind:Math.floor(rnd()*3),c:Math.floor(rnd()*6)})}G.wanted=G.houses.filter(h=>h.want).length;G.need=Math.round(G.wanted*y.need);
    let last=0;for(let s=30;s<y.len-22;s+=y.thick*(.75+rnd()*.5)){let x;do x=(rnd()*2-1)*(EDGE-.3);while(Math.abs(x-last)<1.3);last=x;const r=rnd();G.things.push(r<.27?{k:'can',s,x}:r<.45?{k:'cone',s,x}:r<.6?{k:'pud',s,x:x*.8}:r<.74?{k:'parked',s,x:x<0?-2.6:2.6}:r<.88?{k:'dog',s,x:x<0?-6:6,v:x<0?2.6:-2.6,on:false}:{k:'ramp',s,x:x*.7});
      if(rnd()<.55){const cx=(rnd()*2-1)*2.7;for(let q=0;q<4;q++)G.coins.push({s:s+3+q*1.5,x:cx,h:.7})}if(G.things[G.things.length-1].k==='ramp')for(let q=0;q<4;q++)G.coins.push({s:s+2.6+q*1.7,x:x*.7,h:[1.7,2.2,2.1,1.5][q]})}
    for(let n=0,s=70;s<y.len-40;s+=50/y.cars,n++)G.things.push({k:'car',s:s*1.75,x:n%2?-1.75:-1.4,v:-6.5,c:n%5});
    for(let s=80;s<y.len-20;s+=64)G.packs.push({s:s+rnd()*10,x:(rnd()*2-1)*2.4});say('street',{i})};
  G.cost=k=>SHOP[k].cost[G.up[k]];G.can=k=>G.cost(k)!==undefined&&G.money>=G.cost(k);G.buy=k=>{if(!G.can(k))return false;G.money-=G.cost(k);G.up[k]++;say('bought',{g:k});return true};G.next=()=>{if(G.phase==='shop')G.start(G.street+1)};
  const throwTo=(side,free)=>{if(!free){if(G.papers<=0){say('empty');return}G.papers--}G.air.push({s:G.s+.5,x:G.x,x0:G.x,s0:G.s+.5,side,t:0,v:G.v*.55,h0:1.25+G.hop});say('throw',{side})};
  // steer: -1..1, or to: an x to ride to; toss: 0 none, -1 left, 1 right, 2 the side you ride on
  G.step=(dt,steer=0,to=null,toss=0)=>{if(G.phase==='over'||G.phase==='shop')return;G.t+=dt;const y=G.Y();
    if(G.phase==='done'){G.v=Math.max(0,G.v-dt*9);G.s+=G.v*dt;G.vx=0;for(const p of G.air)p.t+=dt;if((G.wait-=dt)<=0){if(G.street>=STREETS.length-1||G.failed){G.phase='over';say('over')}else{G.phase='shop';say('shop')}}return}
    G.cool-=dt;G.safe-=dt;if(G.down>0){G.down-=dt;G.v=Math.max(0,G.v-dt*22);if(G.down<=0){G.safe=1.6;G.v=3}}else G.v+=(y.speed-G.v)*Math.min(1,dt*1.3);
    if(G.down<=0){const w=to!==null?cl((to-G.x)*5,-7.2,7.2):steer*7.2;G.vx+=(w-G.vx)*Math.min(1,dt*(G.hop>0?2:11));G.x=cl(G.x+G.vx*dt,-EDGE,EDGE);if(Math.abs(G.x)>=EDGE)G.vx=0}else G.vx=0;G.s+=G.v*dt;
    if(G.hop>0||G.vy>0){G.hop+=G.vy*dt;G.vy-=13*dt;if(G.hop<=0){G.hop=0;G.vy=0;say('landed')}}
    if(toss&&G.cool<=0&&G.down<=0){G.cool=.3;const side=toss===2?(G.x<0?-1:1):toss;throwTo(side);if(G.up.twin&&G.air.length&&G.air[G.air.length-1].t===0)throwTo(-side,true)}
    // papers in the air
    for(let i=G.air.length-1;i>=0;i--){const p=G.air[i],was=p.t;p.t+=dt;const k=Math.min(1,p.t/FLY);p.x=p.x0+(p.side*MAT-p.x0)*k;p.s=p.s0+p.v*Math.min(p.t,FLY);const R=RAD+(G.up.plane?.85:0);
      const bx=Math.abs(p.x)>=BOX&&!p.past;if(bx){p.past=true;const h=G.houses.find(h=>h.want&&!h.got&&h.side===p.side&&Math.abs(h.s-2.6-p.s)<.55);if(h){h.got=true;h.box=true;G.done++;G.total++;G.row++;const b=250+G.row*10;G.score+=b;G.money+=12;say('hit',{h,b,box:true});G.air.splice(i,1);continue}}
      if(was<FLY&&p.t>=FLY){const h=G.houses.find(h=>h.want&&!h.got&&h.side===p.side&&Math.abs(h.s-p.s)<R);if(h){h.got=true;G.done++;G.total++;G.row++;const b=100+G.row*10,c=Math.abs(h.s-p.s)<.5;G.score+=b+(c?50:0);G.money+=c?9:6;p.ok=true;say('hit',{h,b:b+(c?50:0),c})}else{G.row=0;say('miss',{s:p.s,x:p.x})}}if(p.t>2.4)G.air.splice(i,1)}
    // coins and paper bundles
    for(let i=G.coins.length-1;i>=0;i--){const c=G.coins[i],ds=c.s-G.s,d=Math.abs(c.x-G.x);if(ds<-3){G.coins.splice(i,1);continue}if(G.up.magnet&&ds<4.5&&d<3&&ds>-1){c.x+=(G.x-c.x)*dt*9;c.h+=(.7+G.hop-c.h)*dt*6}if(Math.abs(ds)<.6&&d<.75&&Math.abs(c.h-.7-G.hop)<1.0){G.coins.splice(i,1);G.money+=3;G.score+=10;say('coin',{s:c.s,x:c.x})}}
    for(let i=G.packs.length-1;i>=0;i--){const c=G.packs[i];if(c.s<G.s-3){G.packs.splice(i,1);continue}if(Math.abs(c.s-G.s)<.8&&Math.abs(c.x-G.x)<1.05&&G.hop<1){G.packs.splice(i,1);const n=Math.min(9,G.cap()-G.papers);G.papers+=n;G.score+=20;say('pack',{n,s:c.s,x:c.x})}}
    // what is in the way
    for(let i=G.things.length-1;i>=0;i--){const o=G.things[i];if(o.s<G.s-9){G.things.splice(i,1);continue}if(o.k==='car')o.s+=o.v*dt;if(o.k==='dog'){if(!o.on&&o.s-G.s<17)o.on=true,say('woof',{s:o.s,x:o.x});if(o.on)o.x+=o.v*dt*1.6}
      const ds=Math.abs(o.s-G.s),dx=Math.abs(o.x-G.x);if(o.k==='ramp'){if(ds<.7&&dx<1&&G.hop<=0&&G.vy<=0){G.vy=6.3;G.hop=.01;G.score+=30;say('jump')}continue}
      const L=o.k==='car'||o.k==='parked'?2.1:SIZE[o.k];if(ds<L+.3&&dx<SIZE[o.k]+.22&&G.hop<(L>2?1.35:.7)&&G.safe<=0&&G.down<=0&&!o.hit){o.hit=true;if(o.k==='pud'){G.v*=.45;say('splash',{s:o.s,x:o.x})}else if(G.save>0){G.save--;G.safe=1;say('saved',{s:o.s,x:o.x})}else{G.down=1.15;G.crashes++;G.row=0;const n=Math.min(G.papers,2);G.papers-=n;say('crash',{s:o.s,x:o.x,k:o.k,n})}}else if(o.k!=='pud'&&!o.near&&o.s<G.s-L&&dx<SIZE[o.k]+.7&&!o.hit){o.near=true;G.score+=25;say('close',{x:o.x})}}
    if(G.s>=y.len){G.phase='done';G.failed=G.done<G.need;G.wait=G.failed?1.6:2.8;if(!G.failed){const b=200+(G.done-G.need)*50;G.score+=b;G.money+=30;if(G.street===STREETS.length-1){G.won=true;G.wait=4.4;G.score+=800}say('end',{b})}else say('short')}};
  G.start(from);return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{err:1.5,see:.45,late:.5,shop:['magnet','bag','helmet']},middle:{err:.72,see:.8,late:.25,shop:['bag','helmet','twin','plane']},good:{err:.25,see:1,late:.05,shop:['bag','twin','helmet','plane']}};
export function player(k,rnd=Math.random){let to=1,t=0,aim=new Map;return(G,dt)=>{if(G.phase==='shop'){for(let i=0;i<2;i++)for(const s of k.shop)G.buy(s);G.next();return[0,null,0]}if(G.phase!=='play')return[0,null,0];
  if((t-=dt)<=0){t=.12+k.late*rnd();let best=-1e9;for(let i=0;i<9;i++){const x=-3+i*.75;let s=-Math.abs(x-G.x)*.35+rnd()*.3;for(const o of G.things){if(o.seen===undefined)o.seen=rnd()<k.see;const lead=(o.s-G.s)/(G.v+(o.k==='car'?6.5:0)+.1);if(!o.seen||o.k==='ramp'||lead<-.1||lead>1.5)continue;const ox=o.k==='dog'?o.x+o.v*1.6*lead:o.x;if(Math.abs(ox-x)<SIZE[o.k]+.6)s-=5*(1.7-lead)}for(const c of G.coins)if(c.s>G.s&&c.s<G.s+12&&Math.abs(c.x-x)<.6)s+=.25;for(const c of G.packs)if(c.s>G.s&&c.s<G.s+16&&Math.abs(c.x-x)<.8)s+=G.papers<7?2.5:.8;const h=G.houses.find(h=>h.want&&!h.got&&h.s>G.s+4);if(h&&!G.up.twin&&h.side*x>0)s+=1.3;if(s>best){best=s;to=x}}}
  let toss=0;for(const h of G.houses){if(!h.want||h.got||h.s<G.s||h.s>G.s+14)continue;if(!aim.has(h))aim.set(h,(rnd()-.5)*2*k.err*1.9);if(aim.get(h)===99)continue;if(G.s+.5+G.v*.55*FLY>=h.s+aim.get(h)-.1&&(G.up.twin||(G.x<0?-1:1)===h.side)&&G.cool<=0){toss=2;aim.set(h,99)}}return[0,to,toss]}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<500){G.step(1/60,...b(G,1/60));for(const e of G.events)if(e.k==='end'||e.k==='short')log.push(G.done+'/'+G.need+' of '+G.wanted+' $'+G.money+' c'+G.crashes+' p'+G.papers);G.events.length=0}return{won:G.won,t:G.t,score:G.score,log}}
