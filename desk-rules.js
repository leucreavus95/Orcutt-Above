/* Desk Defense, the rules only: the desks, the tools, the homework and what happens in every step. desk3d.js draws it, tools/desk tests it.
   One cell of the desk is 1 long. A cell (x,y) has its middle at x,y; homework walks from the paper tray along the notebook paper to the backpack. */
// SOFT, RICH: on a longer walk the tools reach less of it, so homework has less health there and pays more
export const HEARTS=10,PER=5,DT=1/60,SOFT=.38,RICH=.7;
// cells across and down on the desk that is being played: every desk is bigger than the one before (G.load sets them)
export let GW=14,GH=9;
// path: the corners. props: things that stand on a cell, so nothing can be built there
export const DESKS=[
  {n:'Classroom desk',size:[14,9],path:[[-1.2,2],[3,2],[3,6],[7,6],[7,2],[11,2],[11,6],[14,6]],props:[['apple',5,0],['books',0,7],['tape',13,1],['calc',9,8],['cactus',0,4]]},
  {n:'Art table',size:[16,10],path:[[-1.2,1],[13,1],[13,4],[2,4],[2,8],[16,8]],props:[['paint',15,2],['paint',0,3],['tape',7,6],['brushes',15,5],['cube',0,9],['paint',10,6]]},
  {n:'Science lab',size:[17,11],path:[[-1.2,8],[3,8],[3,1],[13,1],[13,4],[6,4],[6,9],[10,9],[10,7],[15,7],[15,4],[17,4]],props:[['flask',1,2],['books',8,6],['flask',13,9],['calc',15,1],['magnet',1,10],['flask',9,2],['cube',4,5]]},
  {n:'Library table',size:[18,11],path:[[-1.2,9],[2,9],[2,1],[5,1],[5,9],[8,9],[8,1],[11,1],[11,9],[14,9],[14,1],[16,1],[16,6],[18,6]],props:[['books',0,2],['globe',17,1],['lamp',12,3],['books',16,9],['mug',0,6],['books',6,10],['mug',9,6]]},
  {n:'Music room',size:[20,12],path:[[-1.2,1],[18,1],[18,3],[1,3],[1,10],[4,10],[4,6],[8,6],[8,10],[12,10],[12,6],[16,6],[16,10],[20,10]],props:[['drum',0,5],['metronome',19,5],['shaker',6,11],['drum',11,0],['metronome',10,8],['shaker',18,7],['drum',2,8]]},
  {n:'Midnight desk',size:[22,13],path:[[-1.2,1],[6,1],[6,4],[1,4],[1,11],[4,11],[4,7],[7,7],[7,11],[10,11],[10,1],[20,1],[20,4],[13,4],[13,7],[20,7],[20,9],[13,9],[13,11],[22,11]],props:[['clock',0,2],['mug',0,12],['lamp',21,0],['books',5,9],['mug',11,8],['cube',8,3],['clock',17,12],['books',16,5],['lamp',2,6]]}];
// a tool has level 1, level 2, and then one of two specials (a or b)
export const TOOLS={
  pencil:{n:'Pencil cup',cost:50,d:'Fires sharp pencils, quick and cheap',lv:[{dmg:3,rate:.5,range:2.4},{cost:50,dmg:4.2,rate:.38,range:2.7}],
    a:{n:'Rainbow set',cost:120,d:'Three pencils at three targets',dmg:5,rate:.38,range:2.9,multi:3},b:{n:'Giant pencil',cost:130,d:'Flies through a whole row',dmg:21,rate:.85,range:3.5,pierce:true}},
  eraser:{n:'Eraser catapult',cost:80,d:'Hits a whole group. Can\'t hit paper jets',lv:[{dmg:6,rate:1.25,range:2.8,splash:.95},{cost:70,dmg:10,rate:1.15,range:3,splash:1.1}],
    a:{n:'Eraser rain',cost:140,d:'Throws three at once',dmg:11,rate:1.15,range:3.2,splash:1.05,lumps:3},b:{n:'Jumbo eraser',cost:150,d:'Big hit that knocks homework back',dmg:34,rate:2,range:3.2,splash:1.5,push:.8}},
  glue:{n:'Glue bottle',cost:60,d:'Slows homework. Can\'t slow paper jets',lv:[{slow:.35,range:1.7},{cost:50,slow:.45,range:2.1}],
    a:{n:'Super glue',cost:110,d:'Holds everything still again and again',slow:.45,range:2.1,rate:3.4,hold:1},b:{n:'Glitter glue',cost:120,d:'Glittery homework takes a third more damage',slow:.5,range:2.3,weak:1.34}},
  stapler:{n:'Stapler',cost:90,d:'Rapid fire that goes through armor',lv:[{dmg:1.5,rate:.17,range:2.1},{cost:80,dmg:2.2,rate:.15,range:2.4}],
    a:{n:'Turbo stapler',cost:150,d:'Fires twice as fast',dmg:2.5,rate:.075,range:2.6},b:{n:'Pin stapler',cost:140,d:'Every tenth staple pins homework down',dmg:3.4,rate:.15,range:2.6,pin:10}},
  marker:{n:'Highlighter',cost:120,d:'A bright beam that hits a whole line',lv:[{dmg:12,rate:1.7,range:4.2,w:.34},{cost:100,dmg:21,rate:1.6,range:4.7,w:.36}],
    a:{n:'Neon ink',cost:160,d:'Homework it hits keeps losing health',dmg:24,rate:1.5,range:5,w:.38,burn:9},b:{n:'Mega marker',cost:180,d:'A wide beam across the whole desk',dmg:38,rate:1.9,range:25,w:.62,see:5.5}},
  chalk:{n:'Chalk duster',cost:100,d:'A cloud that hits everything around it',lv:[{dmg:4,rate:1.15,range:1.65},{cost:80,dmg:7,rate:1.05,range:1.85}],
    a:{n:'Dust storm',cost:140,d:'A huge cloud that slows too',dmg:9,rate:1.05,range:2.7,drag:.3},b:{n:'Double duster',cost:140,d:'Claps twice as often',dmg:10,rate:.52,range:1.95}},
  bell:{n:'School bell',cost:130,d:'Rings and stops homework for a moment',lv:[{dmg:3,rate:4.2,range:1.9,stun:.7},{cost:100,dmg:6,rate:3.9,range:2.2,stun:1}],
    a:{n:'Fire drill',cost:160,d:'Sends homework back the way it came',dmg:8,rate:4.2,range:2.4,push:1.7},b:{n:'Long recess',cost:160,d:'A longer break, heard further away',dmg:8,rate:3.9,range:2.9,stun:1.6}},
  jar:{n:'Star jar',cost:110,d:'Earns extra coins after every wave',lv:[{inc:24,range:0},{cost:90,inc:42,range:0}],
    a:{n:'Gold rush',cost:130,d:'Many more coins',inc:80,range:0},b:{n:'Sticker chart',cost:130,d:'Tools next to it work 30% faster',inc:42,range:1.6,cheer:1.3}}};
export const KEYS=Object.keys(TOOLS);
// hp, speed, coins, hearts it takes, r: how big it is, armor: taken off every hit (staples ignore it)
export const FOES={
  ball:{n:'Crumpled paper',hp:8,sp:1.25,pay:5,bite:1,r:.3},
  quiz:{n:'Pop quiz',hp:7,sp:2,pay:5,bite:1,r:.3,t:'Quick'},
  note:{n:'Sticky note',hp:4,sp:2.7,pay:3,bite:1,r:.22,t:'Very quick'},
  binder:{n:'Binder',hp:20,sp:1,pay:10,bite:1,r:.36,armor:3,t:'Has armor. Staples go right through'},
  jet:{n:'Paper jet',hp:13,sp:1.7,pay:7,bite:1,r:.32,fly:true,t:'Flies. Glue and erasers miss it'},
  pad:{n:'Sticky pad',hp:26,sp:.95,pay:8,bite:2,r:.4,split:'note',t:'Breaks into three sticky notes'},
  coffee:{n:'Late night coffee',hp:30,sp:1,pay:12,bite:2,r:.36,heal:true,t:'Heals the homework around it'},
  book:{n:'Textbook',hp:85,sp:.68,pay:24,bite:3,r:.5,armor:2,t:'Slow and very tough'},
  golem:{n:'The Paper Golem',hp:330,sp:.5,pay:90,bite:5,r:.7,armor:1,boss:true,every:6,t:'Boss. Calls more crumpled paper'},
  blot:{n:'The Big Blot',hp:480,sp:.5,pay:120,bite:5,r:.7,armor:1,boss:true,every:5.5,t:'Boss. Spills ink on your tools'},
  overdue:{n:'The Overdue Dragon',hp:620,sp:.46,pay:160,bite:5,r:.75,armor:2,boss:true,every:7,t:'Boss. Makes homework rush'},
  bookworm:{n:'The Bookworm',hp:700,sp:.46,pay:180,bite:5,r:.75,armor:2,boss:true,every:8,t:'Boss. Reads homework back to health'},
  shrill:{n:'Cantor Shrill',hp:780,sp:.46,pay:200,bite:5,r:.7,armor:2,boss:true,every:6.5,t:'Boss. Sings your tools to sleep'},
  nil:{n:'Postmaster Nil',hp:860,sp:.48,pay:240,bite:5,r:.7,armor:2,boss:true,every:6,t:'Boss. Sends out paper jets'}};
export const NEW={2:'quiz',3:'note',4:'binder',5:'jet',6:'pad',9:'coffee',10:'book'},BOSS=['golem','blot','overdue','bookworm','shrill','nil'];
export const FAN={full:100,time:1.3,push:3.2};
// the student throws paper airplanes without being asked, slowly at first. WIND: how long the arm swings before the plane leaves the hand
export const PLANES={n:'Paper airplanes',d:'You throw them on your own, at the homework closest to your backpack',lv:[
  {rate:3.2,dmg:6,grow:1,multi:1},{n:'Two at once',d:'Every throw sends two airplanes',cost:80,rate:3.2,dmg:6,grow:1,multi:2},{n:'Quick hands',d:'Throws almost twice as often',cost:150,rate:1.8,dmg:7,grow:1.1,multi:2}],
  a:{n:'Loop glider',cost:240,d:'Flies on from one to the next, six times',rate:1.8,dmg:12,grow:1.6,multi:1,hops:6},b:{n:'Paper fleet',cost:240,d:'Five airplanes with every throw',rate:1.8,dmg:7,grow:1.1,multi:5}},WIND=.3,PLANE={speed:13};
const book=t=>t.k==='plane'?PLANES:TOOLS[t.k];
export const tough=w=>1+.18*(w-1)+.05*(w-1)**2+.0016*(w-1)**3;

// the walk with round corners: a point and a direction for every distance
export function walk(path){const R=.42,P=[];const add=(x,y)=>P.push([x,y]);add(...path[0]);
  for(let i=1;i<path.length-1;i++){const[a,b,c]=[path[i-1],path[i],path[i+1]],u=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],v=[Math.sign(c[0]-b[0]),Math.sign(c[1]-b[1])];
    for(let k=0;k<=8;k++){const t=k/8*Math.PI/2,s=1-Math.sin(t),q=1-Math.cos(t);add(b[0]-u[0]*R*s+v[0]*R*q,b[1]-u[1]*R*s+v[1]*R*q)}}
  add(...path[path.length-1]);const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return{len:D[D.length-1],pts:P,at(d,o={}){d=Math.max(0,Math.min(this.len,d));let i=1;while(i<D.length-1&&D[i]<d)i++;const t=(d-D[i-1])/(D[i]-D[i-1]||1),a=P[i-1],b=P[i];o.x=a[0]+(b[0]-a[0])*t;o.y=a[1]+(b[1]-a[1])*t;o.a=Math.atan2(b[1]-a[1],b[0]-a[0]);return o}}}

export function wave(w,rnd=Math.random){const r=(w-1)%PER+1,lap=Math.floor((w-1)/PER),pool=Object.keys(NEW).filter(k=>w>=+k).map(k=>NEW[k]),fresh=NEW[w],q=[],hm=tough(w),pick=l=>l[Math.floor(rnd()*l.length)];
  const packs=2+Math.floor((r-1)/3)+(lap?1:0),many=5+Math.round(r*1.2+lap*1.4);
  const cost={ball:1,quiz:1,note:.6,binder:1.6,jet:1.2,pad:2,coffee:2.2,book:4};
  for(let p=0;p<packs;p++){const main=p===packs-1&&fresh?fresh:p===0||!pool.length?'ball':pick(pool);let left=many;
    while(left>0){const k=rnd()<.7?main:pick(['ball',...pool]);left-=cost[k];q.push({k,hm,gap:{note:.24,quiz:.42,book:1.3,pad:.8,coffee:.8}[k]||.55})}q[q.length-1].gap=2.4}
  if(r===PER)q.push({k:BOSS[lap%6],hm:hm**.8*(1+.25*Math.floor(lap/6)),gap:1});
  return{q,fresh,boss:r===PER?BOSS[lap%6]:null,kinds:[...new Set(q.map(e=>e.k))]}}

export function newGame(rnd=Math.random){
  const G={wave:0,cleared:0,desk:0,coins:150,hearts:HEARTS,erased:0,phase:'build',rest:0,t:0,tools:[],foes:[],shots:[],events:[],fan:0,fanT:0,me:{id:0,k:'plane',L:1,sp:null,cd:1,wind:0,spent:0},queue:[],spawnT:0,next:null,boss:null,early:0};
  let id=1;const say=(k,o)=>G.events.push({k,...o}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  G.load=i=>{const D=G.map=DESKS[i%DESKS.length];[GW,GH]=D.size;G.road=walk(D.path);G.closed=new Set();for(let k=1;k<D.path.length;k++){const[a,b]=[D.path[k-1],D.path[k]],n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(let j=0;j<=n;j++)G.closed.add(Math.round(a[0]+(b[0]-a[0])*j/n)+','+Math.round(a[1]+(b[1]-a[1])*j/n))}G.prop=new Set(D.props.map(p=>p[1]+','+p[2]))};
  G.book=book;G.stat=t=>t.sp?book(t)[t.sp]:book(t).lv[t.L-1];
  G.at=(x,y)=>G.tools.find(t=>t.x===x&&t.y===y);
  G.free=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&!G.closed.has(x+','+y)&&!G.prop.has(x+','+y)&&!G.at(x,y);
  G.build=(k,x,y)=>{const T=TOOLS[k];if(G.phase==='over'||!G.free(x,y)||G.coins<T.cost)return null;G.coins-=T.cost;const t={id:id++,k,x,y,L:1,sp:null,cd:.2,spent:T.cost,a:0,n:0,ink:0,age:0,shot:9};G.tools.push(t);say('build',{t});return t};
  // the next step is a level (undefined: there are none left, now a special is chosen) or the special you name
  G.level=t=>t.sp?undefined:book(t).lv[t.L];
  G.price=(t,sp)=>{const B=book(t),n=G.level(t);return t.sp?null:n?n.cost:sp?B[sp].cost:Math.min(B.a.cost,B.b.cost)};
  G.upgrade=(t,sp)=>{if(G.phase==='over'||t.sp||t!==G.me&&!G.tools.includes(t))return false;const n=G.level(t);if(!n&&sp!=='a'&&sp!=='b')return false;const c=G.price(t,sp);if(G.coins<c)return false;G.coins-=c;t.spent+=c;t.L++;if(!n)t.sp=sp;say('up',{t});return true};
  G.worth=t=>Math.round(t.spent*.7);
  G.sell=t=>{if(G.phase==='over'||!G.tools.includes(t))return;G.coins+=G.worth(t);G.tools=G.tools.filter(q=>q!==t);say('sell',{t})};
  // starting before the break is over pays a coin for each second left
  G.start=()=>{if(G.phase!=='build')return false;const tip=G.rest>0?Math.floor(G.rest)*2:0;G.coins+=tip;G.wave++;const W=G.next;G.queue=W.q;G.next=null;G.phase='wave';G.spawnT=.5;G.rest=0;say('wave',{n:G.wave,fresh:W.fresh,boss:W.boss,tip});return true};
  // long: how much longer the walk is than the first one. On a longer walk everything steps a bit quicker, bosses most, so a wave does not drag on
  const long=()=>Math.max(1,G.road.len/26),speed=e=>e.F.sp*long()**(e.F.boss?.5:.3);
  const spawn=(k,hm,d=0,o={})=>{const F=FOES[k],hp=F.hp*hm*long()**-SOFT,e={id:id++,k,F,hp,max:hp,hm,d,x:0,y:0,a:0,slow:1,drag:0,dragT:0,stun:0,burn:0,burnT:0,weak:1,back:0,used:0,rush:0,hurt:0,age:0,cast:F.every||0,act:null,actT:0,ph:rnd()*6.28,...o};G.road.at(d,e);G.foes.push(e);if(F.boss)G.boss=e;return e};G.spawn=spawn;
  // a bigger desk needs more tools, so homework pays more there
  const kill=e=>{const pay=Math.round(e.F.pay*long()**RICH);e.dead=true;G.erased++;G.coins+=pay;G.fan=Math.min(FAN.full,G.fan+(e.F.boss?30:e.k==='note'?1:2.2));say('gone',{e,pay});if(e.F.split)for(let i=0;i<3;i++)spawn(e.F.split,e.hm,Math.max(0,e.d-.32*(i-1)));if(e.F.boss)G.boss=null};
  const hurt=(e,n,through)=>{if(e.dead||e.gone)return;const a=e.F.armor||0,d=Math.max(n*.25,through?n:n-a)*e.weak;e.hp-=d;e.hurt=.12;if(a&&!through&&n-a<n*.6)say('clank',{e});if(e.hp<=0)kill(e)};
  // homework gets used to being stopped and pushed: every time works a quarter less, so nothing can be held forever
  const tired=(e,n)=>{const k=(e.F.boss?.3:1)*.75**e.used;e.used++;return n*k};
  const shove=(e,n)=>{if(e.back<=0)e.back=tired(e,n)},stun=(e,n)=>{if(e.stun<=0)e.stun=tired(e,n)};
  G.fly=()=>{if(G.fan<FAN.full||G.phase!=='wave'||!G.foes.length)return false;G.fan=0;G.fanT=FAN.time;for(const e of G.foes){e.back=Math.max(e.back,FAN.push*(e.F.boss?.35:1));hurt(e,4+G.wave,true)}say('fan',{});return true};
  // the student: the arm swings first, then the airplanes leave the hand for the homework that is furthest along
  const ahead=()=>G.foes.filter(e=>!e.dead&&!e.gone&&e.d>.4).sort((a,b)=>b.d-a.d);
  function student(dt){const m=G.me;m.cd-=dt;if(m.wind>0){if((m.wind-=dt)>0)return;const S=G.stat(m),l=ahead(),y=G.road.at(G.road.len).y-1.75;if(!l.length)l.push(m.aim);for(let i=0;i<S.multi;i++)G.shots.push({id:id++,k:'plane',i:i-(S.multi-1)/2,x:GW+.25,y,h:1.35,e:l[i%l.length],dmg:S.dmg+S.grow*G.wave,v:PLANE.speed,hops:S.hops||1,been:new Set(),t:0});return}
    if(m.cd>0)return;const e=ahead()[0];if(!e)return;m.cd=G.stat(m).rate;m.wind=WIND;m.aim=e;say('toss',{e})}
  // an airplane looks for other homework when its own is gone or it can fly on
  const other=s=>{let b=null,d=1e9;for(const e of G.foes){if(e.dead||e.gone||s.been.has(e.id))continue;const q=dist(e,s);if(q<d){d=q;b=e}}return b};
  const near=(t,r,ok)=>{const l=[];for(const e of G.foes)if(!e.dead&&e.d>.4&&Math.hypot(e.x-t.x,e.y-t.y)<r+e.F.r*.5&&(!ok||ok(e)))l.push(e);return l.sort((a,b)=>b.d-a.d)};G.near=near;
  function work(t,dt){t.age+=dt;t.shot+=dt;if(t.ink>0){t.ink-=dt;return}const S=G.stat(t);if(t.k==='jar')return;let fast=1;for(const j of G.tools)if(j.sp==='b'&&j.k==='jar'&&Math.hypot(j.x-t.x,j.y-t.y)<=TOOLS.jar.b.range)fast=TOOLS.jar.b.cheer;t.fast=fast;
    if(t.k==='glue'){for(const e of near(t,S.range,e=>!e.F.fly)){e.slow=Math.min(e.slow,1-S.slow*(e.F.boss?.5:1));if(S.weak)e.weak=S.weak}if(!S.hold)return}
    t.cd-=dt*fast;if(t.cd>0)return;const l=near(t,S.see||S.range,t.k==='eraser'||t.k==='glue'?e=>!e.F.fly:null);if(!l.length)return;const e=l[0];t.cd=S.rate;t.shot=0;t.a=Math.atan2(e.y-t.y,e.x-t.x);say('fire',{t,e});
    if(t.k==='pencil'){if(S.pierce)G.shots.push({id:id++,k:'giant',x:t.x,y:t.y,h:.75,vx:Math.cos(t.a)*11,vy:Math.sin(t.a)*11,left:S.range+1.6,dmg:S.dmg,hit:new Set()});else for(let i=0;i<(S.multi||1);i++)G.shots.push({id:id++,k:'pencil',c:i,x:t.x,y:t.y,h:.75,e:l[i%l.length],dmg:S.dmg,v:11})}
    else if(t.k==='stapler'){t.n++;G.shots.push({id:id++,k:'staple',x:t.x+Math.cos(t.a)*.4,y:t.y+Math.sin(t.a)*.4,h:.5,e,dmg:S.dmg,v:15,through:true,pin:S.pin&&t.n%S.pin===0})}
    // the catapult aims at where the homework will be
    else if(t.k==='eraser')for(let i=0;i<(S.lumps||1);i++){const q=l[Math.min(i,l.length-1)],T=.55+i*.09,p=G.road.at(q.d+(q.stun>0?0:speed(q)*q.slow*T)-(i>=l.length?.5*i:0));G.shots.push({id:id++,k:'lump',x0:t.x,y0:t.y,x1:p.x,y1:p.y,x:t.x,y:t.y,t:0,T,dmg:S.dmg,splash:S.splash,push:S.push,big:!!S.push})}
    else if(t.k==='marker'){const c=Math.cos(t.a),s=Math.sin(t.a);for(const q of G.foes){const rx=q.x-t.x,ry=q.y-t.y,al=rx*c+ry*s;if(al>0&&al<S.range&&Math.abs(rx*s-ry*c)<S.w+q.F.r*.6){hurt(q,S.dmg);if(S.burn){q.burn=S.burn;q.burnT=3}}}}
    else if(t.k==='chalk')for(const q of l){hurt(q,S.dmg);if(S.drag){q.drag=S.drag;q.dragT=1.1}}
    else if(t.k==='bell')for(const q of l){hurt(q,S.dmg,true);if(S.stun)stun(q,S.stun);if(S.push)shove(q,S.push)}
    else if(t.k==='glue')for(const q of l)stun(q,S.hold)}
  function cast(e){const near2=G.tools.filter(t=>t.ink<=0).sort((a,b)=>dist(a,e)-dist(b,e));e.act='cast';e.actT=1.4;
    if(e.k==='golem')for(let i=0;i<3;i++)spawn('ball',e.hm*.8,Math.max(0,e.d-.5+i*.5));
    else if(e.k==='blot'){for(const t of near2.slice(0,2))if(dist(t,e)<4.5){t.ink=4;t.nap=false;say('ink',{e,t})}}
    else if(e.k==='bookworm'){for(const q of G.foes)if(!q.dead)q.hp=Math.min(q.max,q.hp+q.max*(q===e?.02:.25));for(let i=0;i<2;i++)spawn('binder',e.hm*.6,Math.max(0,e.d-.6+i*.7))}
    else if(e.k==='shrill'){for(const t of near2.slice(0,4))if(dist(t,e)<5){t.ink=3;t.nap=true;say('song',{e,t})}for(let i=0;i<3;i++)spawn('note',e.hm*.8,Math.max(0,e.d-.5+i*.4))}
    else if(e.k==='nil')for(let i=0;i<3;i++)spawn('jet',e.hm*.6,Math.max(0,e.d-.7+i*.6));
    else for(const q of G.foes)if(q!==e&&!q.F.boss&&dist(q,e)<4)q.rush=3;if(e.k==='overdue')for(let i=0;i<4;i++)spawn('quiz',e.hm*.7,Math.max(0,e.d-.6+i*.4),{rush:3});say('cast',{e})}
  G.step=(dt=DT)=>{if(G.phase==='over')return;G.t+=dt;G.fanT=Math.max(0,G.fanT-dt);
    if(G.phase==='build'){if(G.rest>0&&(G.rest-=dt)<=0){G.rest=0;G.start()}}
    else{G.spawnT-=dt;if(G.spawnT<=0&&G.queue.length){const q=G.queue.shift();spawn(q.k,q.hm);G.spawnT=q.gap}}
    for(const e of G.foes){e.slow=1;e.weak=1}
    for(const t of G.tools)work(t,dt);if(G.phase==='wave')student(dt);
    for(const e of G.foes){if(e.dead)continue;e.age+=dt;e.hurt-=dt;
      if(e.burnT>0){e.burnT-=dt;e.hp-=e.burn*dt*e.weak;if(e.hp<=0){kill(e);continue}}
      if(e.F.heal)for(const q of G.foes)if(!q.F.heal&&!q.F.boss&&!q.dead&&q.healT!==G.t&&q.hp<q.max&&dist(q,e)<1.5){q.healT=G.t;q.hp=Math.min(q.max,q.hp+q.max*.06*dt)};
      if(e.actT>0&&(e.actT-=dt)<=0)e.act=null;if(e.F.boss&&e.d>1.5&&(e.cast-=dt)<=0){e.cast=e.F.every;cast(e)}
      let v=speed(e)*e.slow;if(e.dragT>0){e.dragT-=dt;v*=1-e.drag*(e.F.boss?.5:1)}if(e.rush>0){e.rush-=dt;v*=1.5}if(e.act)v=0;
      if(e.back>0){const m=Math.min(e.back,dt*3.2);e.back-=m;e.d=Math.max(0,e.d-m);e.v=-3.2}else if(e.stun>0){e.stun-=dt;e.v=0}else{e.d+=v*dt;e.v=v}
      G.road.at(e.d,e);if(e.d>=G.road.len){e.gone=true;G.hearts=Math.max(0,G.hearts-e.F.bite);if(e.F.boss)G.boss=null;say('leak',{e,n:e.F.bite})}}
    for(const s of G.shots){if(s.k==='lump'){s.t+=dt;const k=Math.min(1,s.t/s.T);s.x=s.x0+(s.x1-s.x0)*k;s.y=s.y0+(s.y1-s.y0)*k;s.h=.6*(1-k)+Math.sin(k*Math.PI)*1.5;if(k>=1){s.done=true;for(const e of G.foes)if(!e.F.fly&&Math.hypot(e.x-s.x,e.y-s.y)<s.splash+e.F.r*.4){hurt(e,s.dmg);if(s.push)shove(e,s.push)}say('splat',{x:s.x,y:s.y,r:s.splash,big:s.big})}}
      else if(s.k==='giant'){s.x+=s.vx*dt;s.y+=s.vy*dt;s.left-=11*dt;for(const e of G.foes)if(!e.dead&&!s.hit.has(e.id)&&Math.hypot(e.x-s.x,e.y-s.y)<.3+e.F.r){s.hit.add(e.id);hurt(e,s.dmg);say('hit',{x:e.x,y:e.y,s:s.k})}if(s.left<=0)s.done=true}
      else{if(s.k==='plane'){s.t+=dt;if(s.e.dead||s.e.gone)s.e=other(s)||s.e}const e=s.e;if(e.dead||e.gone){s.done=true;say('miss',{x:s.x,y:s.y,h:s.h,s:s.k});continue}const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy),m=s.v*dt;s.a=Math.atan2(dy,dx);if(d<=m+.12){s.done=true;hurt(e,s.dmg,s.through);if(s.pin)stun(e,1);say('hit',{x:e.x,y:e.y,s:s.k,pin:s.pin});if(s.k==='plane'&&--s.hops>0){s.been.add(e.id);const n=other(s);if(n){s.e=n;s.done=false;s.h=.8}}}else{s.x+=dx/d*m;s.y+=dy/d*m;s.h+=(.45-s.h)*Math.min(1,m/d)}}}
    G.shots=G.shots.filter(s=>!s.done);G.foes=G.foes.filter(e=>!e.dead&&!e.gone);
    if(G.hearts<=0){G.phase='over';say('over',{});return}
    if(G.phase==='wave'&&!G.queue.length&&!G.foes.length){G.cleared=G.wave;let jar=0;for(const t of G.tools)if(t.k==='jar'){jar+=G.stat(t).inc;say('jar',{t,n:G.stat(t).inc})}const pay=22+G.wave*4+jar;G.coins+=pay;G.phase='build';G.shots=[];G.me.wind=0;G.next=wave(G.wave+1,rnd);G.rest=12;say('clear',{n:G.wave,pay});
      // the boss of this desk is beaten: everything is packed up, paid back, and the next desk begins without a clock
      if(G.wave%PER===0){const back=Math.round(G.tools.reduce((a,t)=>a+t.spent,0)*.9);G.coins+=back;G.hearts=Math.min(HEARTS,G.hearts+3);G.tools=[];G.desk++;G.load(G.desk);G.rest=0;say('desk',{n:G.map.n,back})}}};
  G.load(0);G.next=wave(1,rnd);return G}
