/* The rules of School Store: you run the store at lunch. Carry goods from the machines to the stands, take the money, open the next part of the store.
   No picture in here: store3d.js draws it, tools/store/bot.mjs plays it alone.
   The floor: x from -11 to 11, z from -8 (back wall) to 8 (street). Machines stand along the back, stands in two rows, the counter on the right. */
export const DAY=270,HALF=11,STAY=26;
export const GOODS={pencil:{n:'Pencils',price:4},apple:{n:'Apples',price:5},popcorn:{n:'Popcorn',price:9},juice:{n:'Juice',price:15},pack:{n:'Backpacks',price:26}},KINDS=Object.keys(GOODS);
// where goods are made: every = seconds for one, max = how many wait there
export const MAKERS={pencil:{x:-8.4,z:-6.2,every:.75,max:8},apple:{x:-4.2,z:-6.2,every:.9,max:8},popcorn:{x:0,z:-6.2,every:1.1,max:8},juice:{x:4.2,z:-6.2,every:1.2,max:6,from:'apple'},pack:{x:8.4,z:-6.2,every:2.1,max:6}};
export const STANDS={pencil:{x:-4.5,z:-1.9},apple:{x:-4.5,z:2.3},popcorn:{x:0,z:-1.9},juice:{x:0,z:2.3},pack:{x:4.5,z:-1.9}},FULL=8;
export const TILL={x:6.6,z:2.6},CLERK={x:6.6,z:1.35},LINE=i=>({x:6.6-i*1.05,z:4.5}),IN={x:-9.5,z:8.6},OUT={x:9.8,z:8.6};
// what can be bought, in this order; two pads lie on the floor at a time
export const BUYS=[{k:'apple',n:'Apple tree',cost:20},{k:'skates',n:'Roller skates',cost:30},{k:'popcorn',n:'Popcorn machine',cost:50},{k:'clerk',n:'Hire Maya for the till',cost:60},{k:'crate',n:'Big crate, carry 8',cost:70},{k:'juice',n:'Juice machine',cost:110},{k:'helper',n:'Hire Leo to fill stands',cost:120},{k:'pack',n:'Backpack machine',cost:170},{k:'sign',n:'Golden store sign',cost:400}];
export const PADS=[{x:-9.3,z:1.2},{x:9.2,z:-1.4}];
export const BOX={maker:[1.25,.85],stand:[1.15,.6],till:[1.2,.45]};

/* ---------- finding the way: three aisles and four ways across ---------- */
const AISLE=[-4.3,.2,4.3],CROSS=[-7.2,-2.25,2.25,7.4];
const aisle=z=>z<-3?0:z<1.6?1:2;
export function way(a,b){const i=aisle(a.z),j=aisle(b.z);if(i===j)return b;const cs=CROSS.filter(c=>c<7||Math.max(i,j)<2),c=cs.reduce((m,c)=>Math.abs(a.x-c)+Math.abs(b.x-c)<Math.abs(a.x-m)+Math.abs(b.x-m)?c:m);
  if(Math.abs(a.x-c)>.35&&!between(a,i,j))return{x:c,z:Math.abs(a.z-AISLE[i])>.5&&Math.abs(a.x-c)<.6?a.z:AISLE[i]};return{x:c,z:AISLE[j]+(j>i?-.15:.15)}}
const between=(a,i,j)=>CROSS.some(c=>Math.abs(a.x-c)<.45);
const spot=k=>({x:STANDS[k].x,z:STANDS[k].z+1.25}),back=k=>({x:STANDS[k].x+.0,z:STANDS[k].z+1.15}),front=k=>({x:MAKERS[k].x,z:MAKERS[k].z+1.45});

export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:DAY,score:0,events:[],money:0,earned:0,served:0,lost:0,own:{pencil:true},paid:{},pads:[],made:{},stock:{},apples:0,work:{},pile:0,line:[],shop:[],crow:null,won:false,ring:0,cap:4,
    me:{x:-2.2,z:.4,vx:0,vz:0,hand:[],wait:0},leo:null},say=(k,o={})=>G.events.push({k,...o});let come=1.2,seat=0,crowIn=30,id=0;
  for(const k of KINDS){G.made[k]=0;G.stock[k]=0;G.work[k]=0}G.made.pencil=5;
  const open=()=>KINDS.filter(k=>G.own[k]),pads=()=>{const l=BUYS.filter(b=>!G.own[b.k]&&(b.k!=='sign'||BUYS.every(o=>o.k==='sign'||G.own[o.k]))).slice(0,2);G.pads=l.map((b,i)=>{const old=G.pads.find(p=>p.k===b.k);return old||{...b,left:b.cost,fresh:true,   // a new pad waits until you have stepped off it
      at:PADS.findIndex((_,j)=>!G.pads.some(p=>l.some(b=>b.k===p.k)&&p.at===j)&&!(i&&l[0]&&G.pads.every(p=>p.k!==l[0].k)&&j===0))}});G.pads.forEach((p,i)=>{if(p.at<0||G.pads.some((o,j)=>j<i&&o.at===p.at))p.at=[0,1].find(j=>!G.pads.some(o=>o!==p&&o.at===j));Object.assign(p,PADS[p.at])})};pads();
  const boxes=()=>{const l=[[TILL.x,TILL.z,...BOX.till]];for(const k of KINDS)if(G.own[k])l.push([MAKERS[k].x,MAKERS[k].z,...BOX.maker],[STANDS[k].x,STANDS[k].z,...BOX.stand]);return l};
  const solid=p=>{p.x=Math.max(-HALF+.4,Math.min(HALF-.4,p.x));p.z=Math.max(-7.4,Math.min(7.4,p.z));for(const[x,z,w,d]of boxes()){const a=w+.34-Math.abs(p.x-x),b=d+.34-Math.abs(p.z-z);if(a>0&&b>0){if(a<b)p.x+=a*Math.sign(p.x-x||1);else p.z+=b*Math.sign(p.z-z||1)}}};
  G.boxes=boxes;
  // hands: taking from machines, filling stands and the juice machine. The same for you and for Leo
  function hands(p,cap,dt,me){p.wait-=dt;if(p.wait>0)return;
    for(const k of KINDS){if(!G.own[k])continue;const M=MAKERS[k],S=STANDS[k];
      if(M.from&&Math.hypot(p.x-M.x,(p.z-M.z-1.2)*1.1)<1.75&&G.apples<8){const i=p.hand.lastIndexOf(M.from);if(i>=0&&(me||p.job==='feed')){p.hand.splice(i,1);G.apples++;p.wait=.1;say('put',{who:p,g:M.from,x:M.x-.6,z:M.z,y:1.2,me});return}}
      if(Math.hypot(p.x-S.x,p.z-S.z)<1.95&&G.stock[k]<FULL){const i=p.hand.lastIndexOf(k);if(i>=0){p.hand.splice(i,1);G.stock[k]++;p.wait=.1;say('put',{who:p,g:k,x:S.x,z:S.z,y:1,me});return}}
      if(Math.hypot(p.x-M.x,(p.z-M.z-1.2)*1.1)<1.6&&G.made[k]>0&&p.hand.length<cap&&(me||p.want===k)){G.made[k]--;p.hand.push(k);p.wait=.11;say('take',{who:p,g:k,x:M.x,z:M.z,y:1,me,full:p.hand.length===cap});return}}}
  function walk(p,to,v,dt){const w=way(p,to),dx=w.x-p.x,dz=w.z-p.z,d=Math.hypot(dx,dz);if(d<.04){p.vx=p.vz=0;return Math.hypot(to.x-p.x,to.z-p.z)<.12}const s=Math.min(v,d/dt);p.vx=dx/d*s;p.vz=dz/d*s;p.x+=p.vx*dt;p.z+=p.vz*dt;return Math.hypot(to.x-p.x,to.z-p.z)<.12}
  function customer(){const ks=open(),n=Math.min(ks.length,1+Math.floor(rnd()*Math.min(3,ks.length))),want=[];const pool=[...ks];for(let i=0;i<n;i++){const k=i===0&&rnd()<.4?pool.splice(pool.length-1,1)[0]:pool.splice(Math.floor(rnd()*pool.length),1)[0];want.push([k,1+Math.floor(rnd()*2.4)])}
    G.shop.push({id:id++,seat:seat++%7,x:IN.x,z:IN.z,vx:0,vz:0,want,has:[],at:0,mode:'shop',mood:STAY,wait:.2,off:((seat%3)-1)*.72,pay:0})}
  function shopper(c,dt){c.vx=c.vz=0;const v=2.5;c.wait-=dt;
    if(c.mode==='shop'){const w=c.want[c.at];if(!w){c.mode='line';G.line.push(c);return}const s=spot(w[0]);if(c.z>6)return void walk(c,{x:c.x+.6,z:5.9},v,dt);if(walk(c,{x:s.x+c.off,z:s.z},v,dt)){c.there=true;if(c.wait<=0){if(G.stock[w[0]]>0){G.stock[w[0]]--;c.has.push(w[0]);c.wait=.3;c.mood=Math.min(STAY,c.mood+3);say('pick',{c,g:w[0],x:STANDS[w[0]].x,z:STANDS[w[0]].z});if(--w[1]<=0){c.at++;c.there=false}}}
        if(c.there)c.mood-=dt}}
    else if(c.mode==='line'){const i=G.line.indexOf(c),t=LINE(i);const ok=walk(c,t,v,dt);c.ready=i===0&&ok;if(ok)c.mood-=dt*.75}
    else{const t=c.mode==='mad'?{x:c.x<0?-9.8:9.8,z:8.8}:OUT;if(c.z<4&&aisle(c.z)<2)walk(c,{x:c.x,z:4.4},v,dt);else walk(c,Math.abs(c.x-t.x)>.3&&c.z<7?{x:t.x,z:6}:t,v,dt);if(c.z>8)c.gone=true}
    if((c.mode==='shop'||c.mode==='line')&&c.mood<=0){if(c.mode==='line')G.line.splice(G.line.indexOf(c),1);c.mode='mad';G.lost++;for(const k of c.has)if(G.stock[k]<FULL)G.stock[k]++;c.has=[];say('mad',{c})}}
  const atTill=p=>Math.hypot(p.x-CLERK.x,(p.z-CLERK.z)*1.1)<1.45;
  function helper(dt){const p=G.leo;p.vx=p.vz=0;
    if(!p.hand.length&&!p.want){const ks=open().filter(k=>G.stock[k]<=5).sort((a,b)=>G.stock[a]-G.stock[b]);let k=ks.find(k=>G.made[k]>0);p.job='fill';if(G.own.juice&&G.made.juice===0&&G.apples<2&&G.stock.juice<4&&G.made.apple>1){k='apple';p.job='feed'}if(k){p.want=k}else return void walk(p,{x:-2.25,z:-4.3},2.4,dt)}
    if(p.want){const ok=walk(p,front(p.want),3.1,dt);if(ok&&(p.hand.length>=4||G.made[p.want]===0)){if(p.hand.length||G.made[p.want]===0)p.want=null}}
    else if(p.hand.length){const k=p.hand[0];walk(p,p.job==='feed'?front('juice'):back(k),3.1,dt);if(p.job==='feed'?G.apples>=8:G.stock[k]>=FULL){p.stuck=(p.stuck||0)+dt;if(p.stuck>2){p.hand=[];p.stuck=0}}}
    hands(p,4,dt,false)}
  function crow(dt){const c=G.crow;if(!c){if(G.own.apple&&(crowIn-=dt)<=0){const k=open().filter(k=>G.stock[k]>=3).sort((a,b)=>GOODS[b].price-GOODS[a].price)[0];if(k){G.crow={k,t:0,x:STANDS[k].x+14,z:STANDS[k].z,y:7,mode:'in',eat:1.4};say('crow',{g:k})}else crowIn=2}return}
    c.t+=dt;const S=STANDS[c.k];if(c.mode==='in'){const k=Math.min(1,c.t/2.2);c.x=S.x+14*(1-k);c.y=1.75+6*(1-k)**2;if(k===1){c.mode='eat';c.t=0}}
    else if(c.mode==='eat'){if((c.eat-=dt)<=0){c.eat=1.3;if(G.stock[c.k]>0){G.stock[c.k]--;say('peck',{g:c.k,x:S.x,z:S.z})}}if(Math.hypot(G.me.x-S.x,G.me.z-S.z)<2){c.mode='out';c.t=0;G.score+=50;G.money+=8;say('shoo',{x:S.x,z:S.z})}else if(c.t>12||!G.stock[c.k]){c.mode='out';c.t=0}}
    else{c.x-=dt*9;c.y+=dt*4;if(c.t>2.4){G.crow=null;crowIn=24+rnd()*10}}}
  G.step=(dt,ix=0,iz=0)=>{if(G.phase==='over')return;G.t+=dt;const p=G.me;
    if(G.phase==='win'){if((G.wait-=dt)<=0){G.phase='over';say('over')}p.vx=p.vz=0;return}
    const was=G.left;G.left-=dt;if(was>30&&G.left<=30)say('hurry');
    const l=Math.hypot(ix,iz),v=G.own.skates?6.6:4.5;if(l>1){ix/=l;iz/=l}const g=1-Math.exp(-dt*(G.own.skates?7:14));p.vx+=(ix*v-p.vx)*g;p.vz+=(iz*v-p.vz)*g;const ox=p.x,oz=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;solid(p);p.rx=(p.x-ox)/dt;p.rz=(p.z-oz)/dt;
    for(const k of KINDS)if(G.own[k]){const M=MAKERS[k];if(G.made[k]<M.max&&(!M.from||G.apples>0)){if((G.work[k]+=dt)>=M.every){G.work[k]=0;G.made[k]++;if(M.from)G.apples--;say('made',{g:k})}}}
    hands(p,G.cap,dt,true);if(G.leo)helper(dt);
    const gap=Math.max(2.1,4.3-open().length*.5);if((come-=dt)<=0&&G.shop.length<7&&G.left>7){customer();come=gap*(.75+rnd()*.5)}
    for(const c of G.shop)shopper(c,dt);G.shop=G.shop.filter(c=>!c.gone);
    // the till
    const c=G.line[0];G.busy=!!(c&&c.ready&&(atTill(p)||G.own.clerk));if(G.busy){if((G.ring+=dt)>=(atTill(p)?.24:.5)){G.ring=0;const k=c.has[c.pay++];G.pile+=GOODS[k].price;say('beep',{g:k});if(c.pay>=c.has.length){G.line.shift();c.mode='go';G.served++;G.score+=20;say('paid',{c,v:c.has.reduce((s,k)=>s+GOODS[k].price,0)})}}}else G.ring=0;
    if(G.pile>0&&Math.hypot(p.x-TILL.x,p.z-TILL.z)<2.15){const v=G.pile;G.pile=0;G.money+=v;G.earned+=v;G.score+=v*2;say('cash',{v})}
    // buying: stand on a pad and the money runs into it
    G.on=null;for(const b of G.pads)if(b.fresh){if(Math.hypot(p.x-b.x,p.z-b.z)>1.25)b.fresh=false}else if(Math.hypot(p.x-b.x,p.z-b.z)<1.15&&l<.35){G.on=b;const s=Math.min(G.money,b.left,Math.max(1,Math.ceil(b.cost*dt/1.1)));if(s>0){G.money-=s;b.left-=s;say('pay',{b,s})}if(b.left<=0){G.own[b.k]=true;G.score+=150;if(b.k==='crate')G.cap=8;if(b.k==='helper')G.leo={x:-2.25,z:-4.3,vx:0,vz:0,hand:[],wait:0,want:null};if(GOODS[b.k])G.made[b.k]=b.k==='juice'?0:3;if(b.k==='juice')G.apples=2;say('open',{b});solid(p);
        if(b.k==='sign'){G.won=true;G.phase='win';G.wait=4;G.bonus=1000+Math.ceil(G.left)*10;G.score+=G.bonus;G.pads=[];say('win')}else pads();break}}
    crow(dt);if(G.left<=0&&G.phase==='play'){G.left=0;G.phase='over';say('over')}};
  return G}

/* ---------- players for the tests ---------- */
export const SKILL={beginner:{lag:.55,idle:.16,grab:.5,see:.35},middle:{lag:.3,idle:.07,grab:.8,see:.7},good:{lag:.12,idle:0,grab:1,see:1}};
export function player(k,rnd=Math.random){let t=0,to=null,rest=0;return(G,dt)=>{const p=G.me;if(G.phase!=='play')return[0,0];t-=dt;if(rest>0){rest-=dt;return[0,0]}
  if(t<=0||!to){t=k.lag*(.7+rnd()*.6);if(rnd()<k.idle*k.lag){rest=.7;return[0,0]}to=plan(G,k,rnd)}
  if(!to)return[0,0];const w=way(p,to),dx=w.x-p.x,dz=w.z-p.z,d=Math.hypot(dx,dz);if(Math.hypot(to.x-p.x,to.z-p.z)<(to.r||.3))return[0,0];return d<.05?[0,0]:[dx/d,dz/d]}}
function plan(G,k,rnd){const p=G.me,ks=KINDS.filter(k=>G.own[k]),n=p.hand.length;
  if(G.crow&&G.crow.mode==='eat'&&rnd()<k.see)return back(G.crow.k);
  const b=G.pads.find(b=>!b.fresh&&(G.money>=b.left||G.on===b&&G.money>0));if(b)return{x:b.x,z:b.z,r:.6};
  if(G.pile>40||G.pile>0&&G.pads.some(b=>G.money+G.pile>=b.left))return{x:CLERK.x,z:CLERK.z-.2,r:.5};
  if(!G.own.clerk&&(G.line.length>=2||G.line.length&&(G.line[0].mood<14||n===0||Math.hypot(p.x-CLERK.x,p.z-CLERK.z)<2)))return{x:CLERK.x,z:CLERK.z-.2,r:.5};
  const near=k=>Math.hypot(p.x-MAKERS[k].x,p.z-MAKERS[k].z-1.45)<1;
  if(n&&n<G.cap*k.grab){const m=ks.find(k=>near(k)&&G.made[k]>0);if(m)return front(m)}
  const need=ks.map(k=>[k,G.stock[k]+p.hand.filter(h=>h===k).length+(k==='apple'&&G.own.juice&&G.apples<3?-1:0)]).sort((a,b)=>a[1]-b[1]);
  if(n<G.cap*k.grab){const w=need.find(([k,s])=>s<5&&G.made[k]>1);if(w&&(n===0||p.z<-3))return front(w[0])}
  if(n){if(G.own.juice&&p.hand.includes('apple')&&G.apples<3&&G.stock.apple>1)return front('juice');const h=p.hand.filter(k=>G.stock[k]<FULL).sort((a,b)=>G.stock[a]-G.stock[b])[0];if(h)return back(h);if(G.own.juice&&p.hand.includes('apple')&&G.apples<8)return front('juice')}
  const w=need.find(([k])=>G.made[k]>0);return n<G.cap&&w?front(w[0]):{x:CLERK.x,z:CLERK.z-.2,r:.5}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<400){const[x,z]=b(G,1/60);G.step(1/60,x,z);for(const e of G.events)if(e.k==='open')log.push(e.b.k+' '+Math.round(G.t));G.events.length=0}return Object.assign(G,{log})}
