/* The rules of Treasure Claw: a claw swings under a boat, dives when you tap, and winds up whatever it grabs. Every day has a money goal. No picture in here.
   x to the side, y down from the water line (0) to the bottom (H). An item: k kind, r size, v worth, w weight. */
// a narrow lake (upright phones) holds less, so its days are six seconds longer
export const TOP=.75,DAYS=[{goal:950,time:42},{goal:2300,time:44},{goal:2900,time:46},{goal:4700,time:48}];
export const KIND={gold1:{r:.27,v:60,w:.9},gold2:{r:.43,v:140,w:2.2},gold3:{r:.72,v:340,w:4.8},gem:{r:.25,v:450,w:.6},crown:{r:.42,v:700,w:2.6},rock1:{r:.42,v:15,w:3.2},rock2:{r:.7,v:30,w:6.2},chest:{r:.42,v:0,w:1.8},boot:{r:.3,v:5,w:1.1},fish:{r:.33,v:220,w:.8},barrel:{r:.42,v:0,w:0},jelly:{r:.42,v:0,w:0}};
const LAKE=[{gold1:5,gold2:3,gold3:1,rock1:3,rock2:1,chest:1,gem:0,boot:1},{gold1:4,gold2:3,gold3:2,rock1:3,rock2:2,chest:2,gem:1,fish:2,boot:1,barrel:1},{gold1:4,gold2:3,gold3:2,rock1:3,rock2:3,chest:2,gem:2,fish:2,barrel:2,jelly:2,boot:1},{gold1:3,gold2:3,gold3:3,rock1:3,rock2:3,chest:2,gem:2,crown:1,fish:3,barrel:2,jelly:3}];
export const SHOP={motor:{n:'Strong motor',d:['Winds heavy things up twice as fast','The strongest motor on the lake'],cost:[400,900]},wide:{n:'Giant claw',d:['A much bigger claw grabs from further away'],cost:[450]},fizz:{n:'Fizzy sodas',d:['Shake one to push away a heavy thing you grabbed (3)'],cost:[150],many:3},rocks:{n:'Rock museum',d:['Rocks are worth ten times as much'],cost:[350]},clover:{n:'Treasure map',d:['Chests hold only the best things'],cost:[350]}};
export const WAY=1.22,CLAW=[.26,.52],MOTOR=[1,2,3.6],DIVE=9.5,HOME=.75;
export function newGame(rnd=Math.random,W=7,H=7.4){
  const G={phase:'swing',W,H,t:0,day:0,left:DAYS[0].time,score:0,money:0,today:0,events:[],items:[],up:{motor:0,wide:0,fizz:0,rocks:0,clover:0},a:0,ph:0,len:HOME,held:null,won:false,stun:0,grabs:0},say=(k,o={})=>G.events.push({k,...o});let ids=0;
  G.pos=()=>({x:Math.sin(G.a)*G.len,y:TOP+Math.cos(G.a)*G.len});
  G.add=(k,x,y)=>{const q=KIND[k],o={id:ids++,k,x,y,r:q.r,v:q.v,w:q.w,rot:rnd()*6,dir:rnd()<.5?-1:1,x0:x,y0:y,ph:rnd()*6};if(k==='chest'){const l=[60,120,250,500],s=G.up.clover?2:0;o.v=l[s+Math.floor(rnd()*(4-s))];o.w=G.up.clover?1.5:.8+rnd()*3}G.items.push(o);return o};
  function fill(){G.items=[];const list=[];for(const k in LAKE[G.day])for(let i=0;i<LAKE[G.day][k];i++)list.push(k);list.sort((a,b)=>KIND[b].r-KIND[a].r);
    for(const k of list){const q=KIND[k],deep=k==='gem'||k==='crown'||k==='gold3'?.52:k==='jelly'?.22:k==='fish'?.25:.2,low=k==='jelly'?.55:1;for(let n=0;n<200;n++){const x=(rnd()*2-1)*(W-q.r-.2),y=TOP+HOME+.85+(H-TOP-HOME-1.35-q.r)*(deep+(low-deep)*rnd()),reach=Math.abs(Math.atan2(x,y-TOP));if(reach>WAY-.06)continue;if(G.items.some(o=>Math.hypot(o.x-x,(o.y-y))<o.r+q.r+(n<120?.42:.16)))continue;G.add(k,x,y);break}}}
  G.start=()=>{G.left=DAYS[G.day].time+(W<5.5?6:0);G.today=0;G.len=HOME;G.held=null;G.phase='swing';G.hurried=G.met=false;fill();say('day',{i:G.day})};
  G.dive=()=>{if(G.phase!=='swing'||G.stun>0)return false;G.phase='dive';say('dive');return true};
  G.bomb=()=>{if(G.phase!=='wind'||!G.held||G.up.fizz<1)return false;G.up.fizz--;const o=G.held;G.held=null;say('bomb',{o,...G.pos()});return true};
  G.cost=k=>SHOP[k].many?SHOP[k].cost[0]:SHOP[k].cost[G.up[k]];G.can=k=>G.cost(k)!==undefined&&G.money>=G.cost(k)&&!(k==='fizz'&&G.up.fizz>5);G.buy=k=>{if(!G.can(k))return false;G.money-=G.cost(k);G.up[k]+=SHOP[k].many||1;say('bought',{g:k});return true};G.offer=()=>['motor','wide','fizz',G.day===1?'clover':'rocks'];
  G.next=()=>{if(G.phase==='shop'){G.day++;G.start()}};
  G.worth=o=>o.v*(G.up.rocks&&o.k.startsWith('rock')?10:1);
  function land(){const o=G.held;G.held=null;G.phase='swing';G.len=HOME;if(!o)return;const v=G.worth(o);G.money+=v;G.today+=v;G.score+=v;G.grabs++;say('land',{o,v});if(!G.met&&G.today>=DAYS[G.day].goal){G.met=true;say('goal')}}
  function pop(o){G.items.splice(G.items.indexOf(o),1);const lost=G.items.filter(q=>Math.hypot(q.x-o.x,q.y-o.y)<1.75+q.r&&q.k!=='jelly');G.items=G.items.filter(q=>!lost.includes(q));say('blast',{x:o.x,y:o.y,lost});for(const q of lost)if(q.k==='barrel')say('blast',{x:q.x,y:q.y,lost:[]})}
  G.step=dt=>{if(G.phase==='over'||G.phase==='shop')return;G.t+=dt;if(G.phase==='done'){if((G.wait-=dt)<=0){if(G.day>=DAYS.length-1){G.phase='over';say('over')}else{G.phase='shop';say('shop')}}return}
    G.left-=dt;G.stun=Math.max(0,G.stun-dt);if(!G.hurried&&G.left<10){G.hurried=true;say('hurry')}
    for(const o of G.items){o.ph+=dt;if(o.k==='fish'){o.x+=o.dir*dt*(1.1+G.day*.2);const m=Math.min(W-.5,Math.tan(WAY)*(o.y-TOP));if(Math.abs(o.x)>m){o.x=Math.sign(o.x)*m;o.dir=-Math.sign(o.x)}}else if(o.k==='jelly'){o.x=o.x0+Math.sin(o.ph*.6)*1.3;o.y=o.y0+Math.sin(o.ph*1.7)*.25}}
    if(G.phase==='swing'){if(!G.stun){G.ph+=dt*(1.55+G.day*.12);G.a=Math.sin(G.ph)*WAY}}
    else if(G.phase==='dive'){G.len+=DIVE*dt;const p=G.pos(),c=CLAW[G.up.wide];const hit=G.items.find(o=>Math.hypot(o.x-p.x,o.y-p.y)<o.r+c*(o.k==='jelly'||o.k==='barrel'?.4:.8));
      if(hit){G.phase='wind';if(hit.k==='barrel')pop(hit);else if(hit.k==='jelly'){G.stun=1.3;say('zap',p)}else{G.items.splice(G.items.indexOf(hit),1);G.held=hit;say('grab',{o:hit})}}else if(Math.abs(p.x)>W||p.y>H){G.phase='wind';say('miss')}}
    else if(G.phase==='wind'&&!(G.stun>0)){const w=G.held?G.held.w:0;G.len-=dt*(w?Math.min(9.5,7.2/(.55+w*.72)*MOTOR[G.up.motor]):11);if(G.len<=HOME){G.len=HOME;land()}}
    const rest=G.items.some(o=>o.v&&!o.k.startsWith('rock')&&o.k!=='boot')||G.held;
    if(G.left<=0||G.met&&!rest){G.left=Math.max(0,G.left);if(G.held&&G.left<=0&&G.len<HOME+.6)land();if(G.today>=DAYS[G.day].goal){const v=Math.ceil(G.left)*10;G.score+=v;G.phase='done';G.wait=2.4;G.held=null;if(G.day===DAYS.length-1){G.won=true;G.wait=4.2;G.score+=1000}say('clear',{v})}else{G.phase='over';say('over')}}};
  G.start();return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{err:.09,want:.3,shop:['fizz','motor']},middle:{err:.05,want:.75,shop:['motor','wide','rocks','clover']},good:{err:.018,want:.8,shop:['motor','wide','clover','rocks','fizz']}};
export function player(k,rnd=Math.random){let aim=null,off=0,t=0,skip={};return(G,dt)=>{if(G.phase==='shop'){for(const s of k.shop)if(G.offer().includes(s))G.buy(s);G.next();return}if(G.phase!=='swing'){aim=null;return}
  if(!aim||!G.items.includes(aim)||(t-=dt)<0){t=2.5;const rate=o=>{const d=Math.hypot(o.x,o.y-TOP);return(o.k==='chest'?180:G.worth(o))/(1+d/DIVE+d*(.55+o.w*.72)/7.2/MOTOR[G.up.motor])*(o.k==='fish'?.5:1)},l=G.items.filter(o=>o.v&&!(skip[o.id]>G.t)).sort((a,b)=>rate(b)-rate(a));aim=rnd()<k.want?l[0]:l[Math.floor(rnd()*l.length)];off=(rnd()+rnd()-1)*2*k.err}
  if(!aim)return;const d=Math.hypot(aim.x,aim.y-TOP),ax=aim.x+(aim.k==='fish'?aim.dir*1.3*(d-HOME)/DIVE:0),a=Math.atan2(ax,aim.y-TOP)+off;if(Math.abs(G.a-a)<.035){const bad=G.items.some(o=>(o.k==='jelly'||o.k==='barrel'||o.k==='rock2')&&Math.hypot(o.x,o.y-TOP)<d&&Math.abs(Math.atan2(o.x,o.y-TOP)-a)*Math.hypot(o.x,o.y-TOP)<o.r+.15);if(!bad||rnd()>k.want)G.dive();else skip[aim.id]=G.t+4;aim=null}}}
export function play(k,rnd=Math.random,W,H){const G=newGame(rnd,W,H),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<600){b(G,1/60);if(G.phase==='swing'&&G.left>0&&!G.events.length){}G.step(1/60);for(const e of G.events)if(e.k==='clear'||e.k==='over')log.push(G.today);G.events.length=0}return{won:G.won,t:G.t,score:G.score,day:G.day,log}}
