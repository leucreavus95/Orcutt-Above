/* The rules of Lunch Rush: who comes to the counter, what they want, how pizza is made and how it is graded. No pictures and no sound in here,
   so a bot can play it without a screen (tools/lunch/bot.mjs). lunch3d.js draws what this says and turns `events` into effects and sounds.
   A pizza is a circle of radius 1: x to the right, y away from you. Its left half is x<0. */
export const STATIONS=['line','build','bake','finish'];
export const SAUCES={red:{n:'Tomato',c:'#d63a1e'},green:{n:'Pesto',c:'#6f9c2c'},white:{n:'Garlic',c:'#f3e3bd'}};
export const TOPS={pep:{n:'Pepperoni',c:'#c62f28'},mush:{n:'Mushroom',c:'#d9c3a0'},pepper:{n:'Green pepper',c:'#4faa3a'},olive:{n:'Olive',c:'#2d2a3a'},pine:{n:'Pineapple',c:'#ffc928'},tots:{n:'Tater tot',c:'#d98a35'}};
export const SIDES={milk:{n:'Milk'},apple:{n:'Apple'},cookie:{n:'Cookie'},choco:{n:'Chocolate milk'},juice:{n:'Juice'},fries:{n:'Fries'}};
export const BAKES={light:{n:'Light',t:10},golden:{n:'Golden',t:15},crispy:{n:'Crispy',t:20}},BURNT=30,RAW=7.5;   // seconds in the oven
export const SPOTS=5,HEARTS=3,WRITE=1.1;
// every upgrade is something you can see working
export const PERKS={oven:{n:'Extra oven',d:'One more pizza bakes at the same time',most:2},ladle:{n:'Giant ladle',d:'Sauce spreads in two or three strokes'},cannon:{n:'Cheese cannon',d:'One click covers the whole pizza'},twin:{n:'Double drop',d:'Toppings land two at a time, one above the other'},
  bell:{n:'Oven keeper',d:'Pizza stays just right for 5 more seconds'},laser:{n:'Laser cutter',d:'Every cut snaps to a perfect line'},tray:{n:'Smart tray',d:'The sides hop onto the tray by themselves'},buddy:{n:'Lunch buddy',d:'A classmate takes the orders for you'},radio:{n:'Radio',d:'Everyone at the counter waits longer'},heart:{n:'Second chance',d:'Get one heart back'}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
export const letter=q=>q>=.95?'A+':q>=.88?'A':q>=.78?'B':q>=.68?'C':q>=.55?'D':'F';

/* ---------- a pizza ---------- */
const N=15,CELLS=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1;if(Math.hypot(x,y)<.84)CELLS.push([x,y])}
export const EDGE=.86;                                       // sauce, cheese and toppings belong inside this
export const newPizza=ticket=>({ticket,sauce:CELLS.map(()=>null),cheese:CELLS.map(()=>0),tops:[],cuts:[],sides:[],bake:0,kept:0});
export const covered=l=>l.reduce((n,v)=>n+(v?1:0),0)/l.length;
export function spread(p,kind,x,y,r){let n=0;CELLS.forEach(([a,b],i)=>{if(Math.hypot(a-x,b-y)>r)return;if(kind==='cheese'){if(!p.cheese[i]){p.cheese[i]=1;n++}}else if(p.sauce[i]!==kind){p.sauce[i]=kind;n++}});return n}
// how evenly pieces lie: every piece should have its own room
function even(l,half){if(l.length<2)return 1;const room=1.05*Math.sqrt((half?1.15:2.3)/l.length);return clamp(l.reduce((s,a)=>s+Math.min(room,Math.min(...l.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y)))),0)/l.length/room/.82)}
export function gradeBuild(p,o){const sauce=clamp(p.sauce.filter(k=>k===o.sauce).length/CELLS.length/.93),cheese=clamp(covered(p.cheese)/.93);let t=0;
  for(const w of o.tops){const l=p.tops.filter(q=>q.k===w.k);if(!l.length)continue;const count=clamp(1-Math.abs(l.length-w.n)/w.n*1.2),side=w.at==='all'?1:l.filter(q=>w.at==='left'?q.x<.04:q.x>-.04).length/l.length;t+=count*side*(.6+.4*even(l,w.at!=='all'))}
  const extra=p.tops.filter(q=>!o.tops.some(w=>w.k===q.k)).length;return clamp(.2*sauce+.2*cheese+.6*clamp(t/o.tops.length-extra*.12))}
export const gradeBake=(p,o)=>clamp(1-Math.max(0,Math.abs(p.bake-BAKES[o.bake].t)-1)/6);
export function gradeCut(p,o){const m=o.cut/2;if(!p.cuts.length)return 0;const a=p.cuts.map(c=>c.a).sort((x,y)=>x-y);let bad=0;for(let i=0;i<a.length;i++){const g=i+1<a.length?a[i+1]-a[i]:a[0]+Math.PI-a[i];bad+=Math.abs(g-Math.PI/a.length)}
  bad/=a.length*Math.PI/m;const off=p.cuts.reduce((s,c)=>s+Math.abs(c.off),0)/a.length;return clamp(1-Math.max(0,bad-.06)*1.6-Math.max(0,off-.04)*2.2)*clamp(1-Math.abs(a.length-m)/m)}
export function gradeTray(p,o){return clamp((o.sides.filter(s=>p.sides.includes(s)).length-p.sides.filter(s=>!o.sides.includes(s)).length)/o.sides.length)}
export function grade(p,o,mood){const g={build:gradeBuild(p,o),bake:gradeBake(p,o),cut:gradeCut(p,o),tray:gradeTray(p,o),wait:clamp(mood*1.6)};g.all=.36*g.build+.25*g.bake+.17*g.cut+.12*g.tray+.1*g.wait;
  // what nobody would eat is sent back, however nice the rest is. Without the right sauce or without cheese it is a D at best
  if(p.bake>=BURNT)g.why='burnt';else if(p.bake<RAW)g.why='raw';else if(g.build<.5)g.why='bare';
  if(g.why)g.all=Math.min(g.all,.5);else if(p.sauce.filter(k=>k===o.sauce).length/CELLS.length<.3||covered(p.cheese)<.3)g.all=Math.min(g.all,.67);
  g.letter=letter(g.all);return g}
// a straight cut from one point to another: which way it goes (0 to half a turn) and how far it misses the middle
export function cutLine(x0,y0,x1,y1){let a=Math.atan2(y1-y0,x1-x0);if(a<0)a+=Math.PI;if(a>=Math.PI)a-=Math.PI;const d=Math.hypot(x1-x0,y1-y0)||1;return{a,off:(x0*(y1-y0)-y0*(x1-x0))/d}}

/* ---------- a lunch ---------- */
export const plan=p=>({n:Math.min(12,4+p),gap:Math.max(5.5,17.5-1.6*p),order:Math.max(12,38-2.8*p),food:Math.max(24,90-6.2*p)});
export function newGame(rnd=Math.random){
  const G={t:0,phase:'ready',period:0,hp:HEARTS,score:0,streak:0,fed:0,perks:{},folk:[],tickets:[],build:null,ovens:[null,null,null],rack:[],events:[],offer:[],left:0,next:0,writing:null,flying:[],fight:0,fightAt:-1,splats:[],id:0,num:0,grades:{}};
  const say=(k,o)=>G.events.push({k,...o}),int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)],mix=a=>{a=a.slice();for(let i=a.length;--i>0;){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const has=k=>G.perks[k]||0;let P=null,lateBoss=false;
  // what is on the menu. New things arrive with every period
  G.menu=()=>{const p=G.period;return{sauces:['red','green',...p>2?['white']:[]],tops:['pep','mush','pepper',...p>1?['olive']:[],...p>2?['pine']:[],...p>3?['tots']:[]],sides:['milk','apple','cookie',...p>1?['choco']:[],...p>2?['juice']:[],...p>3?['fries']:[]],cuts:p>1?[4,6,8]:[4,6]}};
  function order(boss){const M=G.menu(),p=G.period,n=boss?3:p<2?int(1,2):p<4?2:int(2,3),k=mix(M.tops).slice(0,n),halves=rnd()<.6;
    const tops=k.map((k,i)=>{const at=n===1?pick(['all','all','left','right']):halves&&i<2?['left','right'][i]:n===3&&i===2?'all':'all';return{k,at,n:at==='all'?(n===3?4:pick([4,6,6,8])):4}});
    return{sauce:pick(M.sauces),tops,bake:pick(Object.keys(BAKES)),cut:boss?M.cuts[M.cuts.length-1]:pick(M.cuts),sides:mix(M.sides).slice(0,boss?3:Math.min(3,int(1,p>1?3:2)))}}
  function arrive(boss){const free=[2,1,3,0,4].find(s=>!G.folk.some(f=>f.spot===s));if(free===undefined)return false;const f={id:++G.id,spot:free,boss,seed:Math.floor(rnd()*1e6),state:'in',at:G.t,mood:1,order:order(boss),pat:boss?.9:1};G.folk.push(f);say('arrive',{f});return true}
  const wait=(f,dt)=>{const slow=(has('radio')?.72:1);f.mood-=dt*slow/(f.state==='ask'?P.order:P.food)/f.pat};
  G.start=()=>{G.phase='serve';G.nextPeriod()};
  G.nextPeriod=()=>{G.period++;G.phase='serve';P=plan(G.period);G.left=P.n;G.next=.4;lateBoss=true;G.fightAt=G.period>1?G.t+P.gap*(1.6+rnd()*(P.n-3)):-1;say('period',{p:G.period})};
  /* ---------- what the student can do. Each returns whether it worked ---------- */
  G.take=id=>{const f=G.folk.find(f=>f.id===id);if(!f||f.state!=='ask'||G.writing||G.phase!=='serve')return false;G.writing={f,t:WRITE};f.state='tell';say('write',{f});return true};
  function written(f){const t={id:f.id,num:++G.num,f,order:f.order,state:'new'};f.state='wait';f.ticket=t;f.mood=Math.min(1,f.mood+.35);G.tickets.push(t);say('ticket',{t});if(!G.build)G.pickTicket(t.id)}
  // the pizza on the table always belongs to one ticket. It can still be swapped while the dough is empty
  const bare=p=>!p.tops.length&&!covered(p.sauce)&&!covered(p.cheese);
  G.pickTicket=id=>{const t=G.tickets.find(t=>t.id===id);if(!t||t.state!=='new'||G.build&&!bare(G.build))return false;G.build=newPizza(t);say('dough');return true};
  const nextDough=()=>{G.build=null;const t=G.tickets.find(t=>t.state==='new');if(t)G.pickTicket(t.id)};
  G.brush=k=>k==='cheese'?.36:has('ladle')?.62:.3;
  G.spread=(k,x,y)=>{const p=G.build;if(!p||Math.hypot(x,y)>1.05)return false;if(k==='cheese'&&has('cannon')){if(covered(p.cheese)===1)return false;spread(p,k,0,0,2);say('cannon');return true}const n=spread(p,k,x,y,G.brush(k));if(n)say('spread',{s:k});return n>0};
  G.drop=(k,x,y)=>{const p=G.build;if(!p||Math.hypot(x,y)>EDGE||p.tops.length>=30)return false;const put=(x,y)=>{p.tops.push({k,x,y,r:rnd()*TAU,t:G.t});say('plop',{t:k,x,y})};put(x,y);if(has('twin')){let y2=-y;if(Math.abs(y)<.17){y2=y+(y<0?.34:-.34)}if(Math.hypot(x,y2)<=EDGE)put(x,y2)}return true};
  G.scrap=()=>{if(!G.build||bare(G.build))return false;G.build=newPizza(G.build.ticket);say('scrap');return true};
  G.toOven=()=>{const p=G.build,i=G.ovens.indexOf(null);if(!p||bare(p)||i<0){if(p&&i<0)say('full');return false}G.ovens[i]=p;p.ticket.state='bake';say('oven',{i});nextDough();return true};
  G.takeOut=i=>{const p=G.ovens[i];if(!p)return false;if(G.rack.length>=3){say('full');return false}G.ovens[i]=null;p.ticket.state='finish';G.rack.push(p);say('out',{i,p});if(has('tray')){p.sides=p.ticket.order.sides.slice()}return true};
  G.cut=(x0,y0,x1,y1)=>{const p=G.rack[0];if(!p||Math.hypot(x1-x0,y1-y0)<.8||p.cuts.length>=p.ticket.order.cut/2)return false;const c=cutLine(x0,y0,x1,y1);if(Math.abs(c.off)>.6)return false;
    if(has('laser')){const m=p.ticket.order.cut/2,base=p.cuts.length?p.cuts[0].a:0;let best=null;for(let i=0;i<m;i++){const a=(base+i*Math.PI/m)%Math.PI,d=Math.abs(Math.atan2(Math.sin(2*(a-c.a)),Math.cos(2*(a-c.a))));if(!p.cuts.some(q=>Math.abs(q.a-a)<.01)&&(!best||d<best[1]))best=[a,d]}c.a=best[0];c.off=0}
    p.cuts.push(c);say('cut',{c});return true};
  G.side=k=>{const p=G.rack[0];if(!p)return false;const i=p.sides.indexOf(k);if(i>=0)p.sides.splice(i,1);else if(p.sides.length<4)p.sides.push(k);else return false;say('side',{s:k,on:i<0});return true};
  G.serve=()=>{const p=G.rack[0];if(!p||!p.cuts.length)return false;const t=p.ticket,f=t.f,g=grade(p,t.order,f.mood);G.rack.shift();G.tickets=G.tickets.filter(q=>q!==t);f.state='out';f.at=G.t;f.glad=g.letter!=='F';f.pizza=p;G.fed++;G.grades[g.letter]=(G.grades[g.letter]||0)+1;
    G.streak=g.all>=.88?G.streak+1:0;let pts=Math.round(g.all*100)*(f.boss?2:1)+Math.round(clamp(f.mood)*40)+(G.streak>1?Math.min(10,G.streak)*10:0);if(!f.glad)pts=0;G.score+=pts;say('served',{f,g,pts,streak:G.streak});if(!f.glad)lose('bad',f);return true};
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return false;G.perks[k]=has(k)+1;if(k==='oven')G.ovens.push(null);if(k==='heart')G.hp=Math.min(HEARTS,G.hp+1);if(k==='laser'||k==='tray')say('perk',{p:k});G.nextPeriod();return true};
  // the food fight: bat a flying roll away before it lands, or wipe the splat off
  G.bat=id=>{const i=G.flying.findIndex(f=>f.id===id);if(i>=0){const[f]=G.flying.splice(i,1);G.score+=5;say('bat',{f});return true}const j=G.splats.findIndex(s=>s.id===id);if(j<0)return false;const s=G.splats[j];if(--s.n<=0){G.splats.splice(j,1);say('wipe',{s})}else say('rub',{s});return true};
  function lose(why,f){G.hp--;G.streak=0;say('lost',{why,f});if(G.hp<=0){G.phase='over';say('over')}}

  G.step=dt=>{G.t+=dt;if(G.phase!=='serve')return;
    G.next-=dt;if(G.left>0&&G.next<=0){const boss=G.left===1;if(arrive(boss)){G.left--;G.next=P.gap*(.75+rnd()*.5)}else G.next=.5}
    // nobody to serve yet: the next one hurries
    if(G.left>0&&!G.folk.some(f=>f.state!=='out')&&G.next>1.2)G.next=1.2;
    for(const f of G.folk){if(f.state==='in'&&G.t-f.at>1.1){f.state='ask';say('ask',{f})}
      if(f.state==='ask'||f.state==='wait'){const was=f.mood;wait(f,dt);if(was>.3&&f.mood<=.3)say('grumble',{f});
        if(f.mood<=0){f.state='out';f.at=G.t;f.glad=false;f.walkout=true;const t=f.ticket;if(t){G.tickets=G.tickets.filter(q=>q!==t);if(G.build&&G.build.ticket===t)nextDough();G.ovens=G.ovens.map(p=>p&&p.ticket===t?null:p);G.rack=G.rack.filter(p=>p.ticket!==t)}lose('left',f);if(G.phase==='over')return}}}
    G.folk=G.folk.filter(f=>f.state!=='out'||G.t-f.at<1.9);
    if(G.writing&&(G.writing.t-=dt)<=0){const f=G.writing.f;G.writing=null;written(f)}
    if(has('buddy')&&!G.writing){const f=G.folk.find(f=>f.state==='ask'&&f.mood<.96);if(f)G.take(f.id)}
    G.ovens.forEach((p,i)=>{if(!p)return;const T=BAKES[p.ticket.order.bake].t,b=p.bake;if(has('bell')&&b>=T&&p.kept<5)p.kept+=dt;else p.bake+=dt;if(b<T&&p.bake>=T)say('ding',{i});if(b<T+4&&p.bake>=T+4)say('smoke',{i});if(b<BURNT&&p.bake>=BURNT)say('burnt',{i})});
    if(G.fightAt>0&&G.t>=G.fightAt){G.fightAt=-1;G.fight=8;G.throwAt=.8;say('fight')}
    if(G.fight>0){G.fight-=dt;G.throwAt-=dt;if(G.throwAt<=0){G.throwAt=Math.max(.5,1.05-.07*G.period);G.flying.push({id:++G.id,x:.16+rnd()*.68,y:.26+rnd()*.42,t:0,k:int(0,2)});say('throw')}}
    for(const f of G.flying)f.t+=dt/1.5;for(const f of G.flying.filter(f=>f.t>=1)){G.splats.push({id:++G.id,x:f.x,y:f.y,k:f.k,t:9,n:2,r:rnd()*TAU});say('splat',{f})}G.flying=G.flying.filter(f=>f.t<1);
    for(const s of G.splats)s.t-=dt;G.splats=G.splats.filter(s=>s.t>0);
    if(G.left<=0&&!G.folk.length){G.phase='pick';G.flying=[];G.splats=[];G.fight=0;G.build=null;const l=mix(Object.keys(PERKS).filter(k=>k==='heart'?G.hp<HEARTS&&rnd()<.5:has(k)<(PERKS[k].most||1)));G.offer=l.slice(0,3);say('pick');if(!G.offer.length)G.nextPeriod()}};
  return G}
