/* The rules of Sprout Day: plant, water, pick and sell in the school garden, chase the rabbits, and grow the giant pumpkin before the harvest fair.
   No picture in here: sprout3d.js draws it, tools/sprout/bot.mjs plays it alone. The floor: x from -10 to 10, z from -8 (school) to 7 (hedge). */
export const DAY=270,WX=9.6,ZN=-7,ZS=6.2,SPEED=5;
export const SEEDS={radish:{n:'Radish',cost:2,v:6,grow:6},carrot:{n:'Carrot',cost:8,v:17,grow:9},berry:{n:'Strawberry',cost:20,v:13,grow:9,again:3},corn:{n:'Corn',cost:40,v:72,grow:16},flower:{n:'Sunflower',cost:90,v:148,grow:23}},KINDS=Object.keys(SEEDS);
export const SHOP={beds:{n:'More beds',d:['Four new beds','Four more beds','The last four beds'],cost:[30,110,260]},can:{n:'Watering',d:['Big can, 12 plants','Sprinklers water every bed'],cost:[45,300]},cart:{n:'Wheelbarrow',d:['Carry 24 things'],cost:[60]},crow:{n:'Scarecrow',d:['Rabbits come less and eat slowly'],cost:[130]},giant:{n:'Giant pumpkin seed',d:['Plant it on the round bed. Grow it to win!'],cost:[450]}};
export const BEDS=[];for(const z of[1.1,-1.2,3.4,-3.5])for(const x of[-3.45,-1.15,1.15,3.45])BEDS.push({x,z});
export const STALL={x:8.0,z:.6},PUMP={x:-7.8,z:.6},BIG={x:0,z:-6.0},GIANT={grow:36,drinks:4};
export const BOX=[[8.6,.6,.9,1.5],[-8.5,.6,.55,.55]];

export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:DAY,score:0,money:12,earned:0,sold:0,events:[],up:{beds:0,can:0,cart:0,crow:0,giant:0},seed:'radish',basket:[],water:6,beds:[],big:null,rabbits:[],sky:null,skyIn:22,won:false,eaten:0,seen:-9,
    me:{x:-.2,z:5,vx:0,vz:0,act:'',busy:0}},say=(k,o={})=>G.events.push({k,...o}),p=G.me;let hop=26,id=0;
  const add=()=>{for(let i=0;i<4;i++)G.beds.push({...BEDS[G.beds.length],i:G.beds.length,k:null})};add();
  G.can=()=>G.up.can?12:6;G.room=()=>G.up.cart?24:10;G.cost=k=>SHOP[k].cost[G.up[k]];G.may=k=>G.cost(k)!==undefined&&G.money>=G.cost(k);
  G.buy=k=>{if(!G.may(k))return false;G.money-=G.cost(k);G.up[k]++;G.score+=100;if(k==='beds')add();if(k==='can')G.water=G.can();if(k==='giant')G.big={x:BIG.x,z:BIG.z,k:null,giant:true};say('bought',{g:k});return true};
  G.next=()=>{if(G.phase==='shop')G.phase='play'};
  G.pick=k=>{G.seed=G.seed===k?null:k;say('seed',{g:G.seed})};
  G.ripe=b=>!!b.k&&b.g>=1;G.thirsty=b=>!!b.k&&b.g<1&&b.wet<=0;
  const plant=(b,k)=>{Object.assign(b,{k,g:0,wet:0,drinks:0,gold:false,left:SEEDS[k]?.again||1,at:G.t})};G.plant=plant;
  // a plant drinks at the start and again half way; the giant pumpkin drinks four times
  function grow(b,dt){if(!b.k||b.g>=1)return;const T=b.giant?GIANT.grow:SEEDS[b.k].grow,n=b.giant?GIANT.drinks:2,rain=G.sky==='rain';if(rain||G.up.can>1&&!b.giant)b.wet=1;if(b.wet<=0)return;const was=b.g;b.g=Math.min(1,b.g+dt/T*(rain?2:1));if(Math.floor(b.g*n)>Math.floor(was*n)&&b.g<1&&!rain&&(G.up.can<2||b.giant))b.wet=0;
    if(b.g>=1){if(G.sky==='gold'&&!b.giant)b.gold=true;say('ripe',{b});if(b.giant)win(b)}}
  function win(b){G.won=true;G.phase='win';G.wait=4.4;G.bonus=1500+Math.ceil(G.left)*10;G.score+=G.bonus;G.rabbits=[];say('win')}
  function rabbit(r,dt){const b=r.b;r.t+=dt;if(r.mode==='in'||r.mode==='out'){const to=r.mode==='in'?{x:b.x+.55,z:b.z+.45}:r.from,d=Math.hypot(to.x-r.x,to.z-r.z),v=r.mode==='in'?2.7:6.5;r.yaw=Math.atan2(to.x-r.x,to.z-r.z);if(d<.12){if(r.mode==='out')r.gone=true;else{r.mode='eat';r.t=0;r.need=G.up.crow?5.5:3;r.yaw=Math.atan2(b.x-r.x,b.z-r.z)}}else{r.x+=(to.x-r.x)/d*Math.min(d,v*dt);r.z+=(to.z-r.z)/d*Math.min(d,v*dt)}if(r.mode==='in'&&!b.k)r.mode='out'}
    else if(r.mode==='eat'){if(!b.k)r.mode='out';else if(r.t>r.need){if(b.giant){b.g=Math.max(0,b.g-.22);say('eaten',{b})}else{say('eaten',{b});b.k=null}G.eaten++;r.mode='out'}}
    if(r.mode!=='out'&&Math.hypot(p.x-r.x,p.z-r.z)<1.75){r.mode='out';G.score+=40;say('shoo',{x:r.x,z:r.z})}}
  G.step=(dt,ix=0,iz=0)=>{if(G.phase==='over'||G.phase==='shop')return;G.t+=dt;if(G.phase==='win'){p.vx=p.vz=0;if((G.wait-=dt)<=0){G.phase='over';say('over')}return}
    const was=G.left;G.left-=dt;if(was>30&&G.left<=30)say('hurry');if(G.left<=0){G.left=0;G.phase='over';say('over');return}
    const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}const f=1-Math.exp(-dt*14);p.vx+=(ix*SPEED-p.vx)*f;p.vz+=(iz*SPEED-p.vz)*f;p.x=Math.max(-WX,Math.min(WX,p.x+p.vx*dt));p.z=Math.max(ZN,Math.min(ZS,p.z+p.vz*dt));for(const[x,z,w,d]of BOX){const a=w+.35-Math.abs(p.x-x),b=d+.35-Math.abs(p.z-z);if(a>0&&b>0){if(a<b)p.x+=a*Math.sign(p.x-x||1);else p.z+=b*Math.sign(p.z-z||1)}}
    // sky: rain makes everything grow twice as fast, golden light turns what ripens to gold, worth double
    if((G.skyIn-=dt)<=0){if(G.sky){G.sky=null;G.skyIn=16+rnd()*10;say('clear')}else{G.sky=G.last==='rain'?'gold':'rain';G.last=G.sky;G.skyIn=G.sky==='rain'?9:12;say(G.sky)}}
    const all=G.big?[...G.beds,G.big]:G.beds;for(const b of all){grow(b,dt);if(G.phase!=='play')return}
    // hands: pick, then water, then plant, at the bed you stand on
    p.busy-=dt;p.act=p.busy>0?p.act:'';if(p.busy<=0){let best=null,s=1.12;for(const b of all){const d=Math.hypot(p.x-b.x,p.z-b.z)-(b.giant?.8:0);if(d<s){s=d;best=b}}const b=best;
      if(b){if(G.ripe(b)&&!b.giant){if(G.basket.length<G.room()){G.basket.push({k:b.k,gold:b.gold});say('pick',{b,g:b.k,gold:b.gold});p.act='pick';p.busy=.16;G.score+=5;if(--b.left>0){b.g=.45;b.wet=0;b.gold=false}else b.k=null}else if(!(G.full>G.t)){G.full=G.t+2;say('full')}}
        else if(G.thirsty(b)){if(G.water>0){G.water--;b.wet=1;p.act='water';p.busy=.24;say('water',{b})}else if(!(G.dry>G.t)){G.dry=G.t+2.5;say('dry')}}
        else if(!b.k&&b.giant){plant(b,'giant');p.busy=.3;p.act='plant';say('plant',{b})}
        else if(!b.k&&G.seed&&!(b.rest>G.t)){const c=SEEDS[G.seed].cost;if(G.money>=c){G.money-=c;plant(b,G.seed);p.act='plant';p.busy=.18;say('plant',{b})}else if(!(G.poor>G.t)){G.poor=G.t+3;say('poor')}}}}
    if(Math.hypot(p.x-PUMP.x-.3,p.z-PUMP.z)<1.6&&G.water<G.can()){G.fill=(G.fill||0)+dt;if(G.fill>.07){G.fill=0;G.water++;say('fill')}}
    if(Math.hypot(p.x-STALL.x+.4,p.z-STALL.z)<1.75){if(G.basket.length){G.sell=(G.sell||0)+dt;if(G.sell>.05){G.sell=0;const o=G.basket.pop(),v=SEEDS[o.k].v*(o.gold?2:1);G.money+=v;G.earned+=v;G.sold++;G.score+=v*2;say('sold',{v,o})}}else if(G.in!==true&&Object.keys(SHOP).some(G.may)){G.in=true;G.phase='shop';say('shop');return}else G.in=true}else G.in=false;
    if((hop-=dt)<=0){hop=(G.up.crow?17:10)+rnd()*5-Math.min(4,G.t/60);const l=all.filter(b=>b.k&&(b.g>.35||b.giant)&&!G.rabbits.some(r=>r.b===b)).sort((a,b)=>(b.giant?1e3:SEEDS[b.k].v)-(a.giant?1e3:SEEDS[a.k].v));if(l.length){const b=l[Math.floor(rnd()*Math.min(3,l.length))],e=rnd()<.5?-1:1,from={x:e*(4+rnd()*5),z:7.1};G.rabbits.push({id:id++,b,x:from.x,z:from.z,from,mode:'in',t:0,yaw:PI});say('rabbit',{b})}else hop=2}
    for(const r of G.rabbits)rabbit(r,dt);G.rabbits=G.rabbits.filter(r=>!r.gone)};
  return G}
const PI=Math.PI;

/* ---------- players for the tests ---------- */
export const SKILL={beginner:{lag:.6,see:.35,idle:.18},middle:{lag:.32,see:.7,idle:.07},good:{lag:.12,see:1,idle:0}};
export function player(k,rnd=Math.random){let t=0,to=null,rest=0;const order=['beds','can','cart','beds','beds','crow','giant'];return(G,dt)=>{const p=G.me;
  if(G.phase==='shop'){if(!G.up.giant&&G.may('giant'))G.buy('giant');for(const w of order){if(w==='giant'&&G.up.giant)continue;if(G.cost(w)!==undefined&&G.may(w)&&(w!=='crow'||G.money>300)&&!(w==='beds'&&G.up.beds>1&&G.money<500&&G.t>150))G.buy(w)}if(!G.up.giant&&G.may('giant'))G.buy('giant');G.next();return[0,0]}if(G.phase!=='play')return[0,0];
  t-=dt;if(rest>0){rest-=dt;return[0,0]}if(t<=0||!to){t=k.lag*(.6+rnd()*.8);if(rnd()<k.idle){rest=.6;return[0,0]}if(!G.up.giant&&G.money>=450&&!G.basket.length&&G.in!==true)G.sellNow=true;else G.sellNow=G.basket.length>=8;const most=[...KINDS].reverse().find(q=>SEEDS[q].cost*3<=G.money)||'radish';if(G.seed!==most)G.pick(most);to=plan(G,k,rnd)}
  if(!to)return[0,0];const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz);return d<(to.r||.45)?[0,0]:[dx/d,dz/d]}}
function plan(G,k,rnd){const p=G.me,all=G.big?[...G.beds,G.big]:G.beds,near=l=>l.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  const r=G.rabbits.find(r=>r.mode!=='out'&&(r.mode==='eat'||r.z<5));if(r&&rnd()<k.see)return{x:r.x,z:r.z,r:.2};
  const stall={x:STALL.x-1.2,z:STALL.z,r:.5},pump={x:PUMP.x+.9,z:PUMP.z,r:.5};if(!G.up.giant&&G.money>=450||G.basket.length>=G.room()||G.sellNow&&G.basket.length||G.basket.length>=5&&G.left<14||G.money<3&&G.basket.length)return stall;
  if(G.big&&(!G.big.k||G.thirsty(G.big))&&(G.water>0||!G.big.k))return G.big;const th=G.beds.filter(G.thirsty);if(G.water<1&&(th.length||G.big&&G.thirsty(G.big)))return pump;
  const w=G.beds.filter(b=>G.ripe(b)&&G.basket.length<G.room()||G.thirsty(b)&&G.water>0||!b.k&&G.seed&&G.money>=SEEDS[G.seed].cost&&G.left>SEEDS[G.seed].grow+8);if(w.length)return near(w);
  if(G.basket.length>=3)return stall;if(G.water<G.can()*.6&&G.up.can<2)return pump;return G.basket.length?stall:{x:p.x<0?-1:1,z:0,r:.8}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<400){const[x,z]=b(G,1/60);G.step(1/60,x,z);for(const e of G.events)if(e.k==='bought')log.push(e.g+' '+Math.round(G.t));G.events.length=0}return Object.assign(G,{log})}
