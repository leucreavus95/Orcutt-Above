/* The rules of Rope Swing: how the student swings and flies, what is in a level, and the points. Nothing here draws.
   A student is 1.5 tall and x, y is the middle of the body. x goes right, y goes up, and the soft pit is at y 0.
   One button: hold it and a rope catches the best ring in reach, let go and you fly. Levels are made up fresh every time; a few made-up players try each one first, so it can always be done and is as hard as it should be. */
export const TRIES=8,PER=3,REACH=8.4,TOP=15.2,DECK=1.6,START=6.2,R_ME=.55,BALL=.72,PTS={level:100,first:50,star:25,hoop:20,fast:50,perfect:5};
const G0=17,VMAX=14.5,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const PLACES=[
  {id:'gym',n:'The Gym',say:'Fall in the foam and you start again',pit:'foam'},
  {id:'roof',n:'Over the Roofs',say:'Some rings are on the move',pit:'trees'},
  {id:'pool',n:'The Swimming Hall',say:'Cracked rings do not hold for long',pit:'water'},
  {id:'fair',n:'The School Fair',say:'Watch out for the tetherballs',pit:'balloons'}];
export const POWERS={
  long:{n:'Long rope',d:'Your rope reaches a third farther'},
  spring:{n:'Spring shoes',d:'The first fall in every level bounces you back up'},
  magnet:{n:'Star magnet',d:'Stars fly to you from far away'},
  aim:{n:'Flight goggles',d:'See where you will fly before you let go'},
  glide:{n:'Paper cape',d:'You fall more slowly'},
  turbo:{n:'Turbo rope',d:'Every swing gets faster sooner'},
  tries:{n:'Four more tries',d:'Four more tries, right now'}};

/* ---------- one level being played ---------- */
export const hookAt=(h,t)=>h.k==='move'?[h.x+(h.ax||0)*Math.sin(t*h.w+h.p),h.y+(h.ay||0)*Math.sin(t*h.w+h.p)]:[h.x,h.y];
const hookV=(h,t)=>h.k==='move'?[(h.ax||0)*h.w*Math.cos(t*h.w+h.p),(h.ay||0)*h.w*Math.cos(t*h.w+h.p)]:[0,0];
export const ballAt=(b,t)=>{const a=Math.sin(t*b.w+b.p)*b.a;return[b.x+Math.sin(a)*b.l,b.y-Math.cos(a)*b.l,a]};
export function world(R,powers=new Set()){return{R,t:0,run:0,powers,me:{x:0,y:START+.75,vx:0,vy:0,on:-1,L:0,held:0,last:-1,since:9,wait:false,out:null,go:false,streak:0},hooks:R.hooks.map(()=>({gone:false,used:0})),star:R.stars.map(s=>({x:s[0],y:s[1],got:false})),hoop:R.hoops.map(()=>false),spring:powers.has('spring')?1:0,won:false,hit:0}}
export const reachOf=S=>REACH*(S.powers.has('long')?1.34:1);
export function target(S){const m=S.me,far=reachOf(S);let best=-1,b=1e9;S.R.hooks.forEach((h,i)=>{if(S.hooks[i].gone||i===m.last&&m.since<.45)return;const[x,y]=hookAt(h,S.t),dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(d>far||dy<.6)return;const s=d-clamp(dx,-5,6)*.75+(dx<-1?3:0);if(s<b){b=s;best=i}});return best}
export function tick(S,hold,dt,ev){const m=S.me,R=S.R,P=S.powers;if(m.out||S.won)return;S.t+=dt;m.since+=dt;S.hit=Math.max(0,S.hit-dt);
  if(!hold)m.wait=false;
  if(!m.go){if(!hold)return;m.go=true;m.vx=4.6;m.vy=3.4;ev.push({k:'jump'})}
  S.run+=dt;
  if(m.on<0&&hold&&!m.wait&&S.hit<=0){const i=target(S);if(i>=0){const[x,y]=hookAt(R.hooks[i],S.t),d=Math.hypot(x-m.x,y-m.y);m.on=i;m.L=d;m.to=clamp(d*.78,2.7,Math.min(5.2,R.hooks[i].y-2.3));m.held=0;ev.push({k:'grab',i})}}
  else if(m.on>=0&&!hold)letGo(S,ev);
  const px=m.x,py=m.y,swing=m.on>=0;
  m.vy-=G0*dt*(!swing&&P.has('glide')&&m.vy<0?.62:1)*(m.y>TOP-1.4&&m.vy>0?2.6:1);
  if(swing){m.held+=dt;const h=R.hooks[m.on],[ax,ay]=hookAt(h,S.t),[hx,hy]=hookV(h,S.t);m.vx-=hx;m.vy-=hy;m.L=Math.max(m.to,m.L-7.5*dt);
    // a push along the way it already goes, so every swing gets bigger. On the way back there is no push, so nobody loops backward
    let nx=(m.x-ax),ny=(m.y-ay),d=Math.hypot(nx,ny)||1e-6;nx/=d;ny/=d;let tx=-ny,ty=nx,v=m.vx*tx+m.vy*ty;if(v>-.6&&v<VMAX-2)v+=(P.has('turbo')?9.5:6)*dt;else if(v<-4)v+=(v<-9?40:7)*dt;let r=m.vx*nx+m.vy*ny;if(d>=m.L)r=Math.min(r,0);m.vx=tx*v+nx*r+hx;m.vy=ty*v+ny*r+hy}
  const sp=Math.hypot(m.vx,m.vy);if(sp>VMAX){m.vx*=VMAX/sp;m.vy*=VMAX/sp}
  m.x+=m.vx*dt;m.y+=m.vy*dt;
  if(swing){const h=R.hooks[m.on],[ax,ay]=hookAt(h,S.t),dx=m.x-ax,dy=m.y-ay,d=Math.hypot(dx,dy);if(d>m.L){m.x=ax+dx/d*m.L;m.y=ay+dy/d*m.L}
    if(h.k==='weak'){S.hooks[m.on].used+=dt;if(S.hooks[m.on].used>h.hold){S.hooks[m.on].gone=true;ev.push({k:'snap',i:m.on});m.last=m.on;m.since=0;m.on=-1;m.wait=true;m.streak=0}}}
  if(S.run>R.limit&&!S.won){m.out=true;m.on=-1;ev.push({k:'splash',late:true,x:m.x});return}
  if(m.y>TOP){m.y=TOP;m.vy=Math.min(0,m.vy)}
  if(m.x<-1.5){m.x=-1.5;m.vx=Math.abs(m.vx)*.4}
  // the soft towers: you bounce off the side, and off the top
  R.towers.forEach((w,i)=>{const l=w.x-w.w/2-.36,r=w.x+w.w/2+.36,top=w.h+.75;if(m.x>l&&m.x<r&&m.y<top){if(py>=top-.02||m.y>top-.25&&m.vy<0){m.y=top;if(m.vy<0){m.vy=Math.max(7.5,-m.vy*.55);m.vx=Math.max(m.vx,3.4);ev.push({k:'pad',i})}}else{const s=px<w.x?-1:1;m.x=s<0?l:r;if(m.vx*s<0){m.vx*=-.55;ev.push({k:'bump',i})}}}});
  R.tramps.forEach((q,i)=>{if(Math.abs(m.x-q.x)<q.w/2+.25&&m.y<1.75&&py>=1.6&&m.vy<0){if(m.on>=0)letGo(S,ev,true);m.y=1.75;m.vy=14.2;m.vx=clamp(m.vx,4.6,9);ev.push({k:'tramp',i})}});
  R.balls.forEach((b,i)=>{if(S.hit>0)return;const[x,y]=ballAt(b,S.t),dx=m.x-x,dy=m.y-y,d=Math.hypot(dx,dy*.85);if(d<BALL+R_ME){if(m.on>=0)letGo(S,ev,true);const nx=dx/(d||1),ny=dy/(d||1);m.vx=nx*7.5;m.vy=Math.max(ny*7,3.5);S.hit=.42;m.wait=true;m.streak=0;ev.push({k:'ball',i,x:(m.x+x)/2,y:(m.y+y)/2})}});
  S.star.forEach((s,i)=>{if(s.got)return;const d=Math.hypot(m.x-s.x,m.y-s.y);if(P.has('magnet')&&d<4.6){const k=Math.min(1,dt*(3+18/(d+.5)));s.x+=(m.x-s.x)*k;s.y+=(m.y-s.y)*k}if(d<1.05){s.got=true;ev.push({k:'star',i,x:s.x,y:s.y})}});
  R.hoops.forEach((h,i)=>{if(!S.hoop[i]&&px<h[0]&&m.x>=h[0]&&Math.abs(m.y-h[1])<1.35){S.hoop[i]=true;const v=Math.hypot(m.vx,m.vy);if(m.on<0&&v<12){m.vx*=1.12;m.vy=m.vy*1.05+1}ev.push({k:'hoop',i})}});
  if(m.x>=R.end){if(m.y>DECK+.45){S.won=true;m.on=-1;ev.push({k:'done'})}else if(m.x<R.end+1.5){m.x=R.end-.01;m.vx=-Math.abs(m.vx)*.5}}
  if(m.y<.3&&!S.won){if(S.spring){S.spring=0;m.on=-1;m.wait=true;m.y=.3;m.vy=13.4;m.vx=Math.max(m.vx,4.5);ev.push({k:'spring'})}else{m.out=true;m.on=-1;ev.push({k:'splash',x:m.x})}}}
function letGo(S,ev,forced){const m=S.me,a=Math.atan2(m.vy,m.vx)*180/Math.PI,v=Math.hypot(m.vx,m.vy),good=!forced&&a>24&&a<60&&v>7.2,fresh=good&&!S.hooks[m.on].paid;if(good)S.hooks[m.on].paid=true;m.last=m.on;m.since=0;m.on=-1;if(good){m.streak++;m.vx*=1.07;m.vy*=1.07}else m.streak=0;if(!forced){m.vx*=1.02;m.vy=m.vy*1.02+.5}ev.push({k:'let',good,fresh,streak:m.streak,v,forced})}

/* ---------- made-up players: let go at a certain slant, a bit off every time ---------- */
export function fly(R,q,rnd,powers,path){const S=world(R,powers),ev=[],dt=1/60;let hold=true,late=0,want=q.slant+(rnd()-.5)*q.off,rest=0;
  for(let f=0;f<60*40;f++){const m=S.me;
    if(m.on>=0){const a=Math.atan2(m.vy,m.vx)*180/Math.PI,ax=hookAt(R.hooks[m.on],S.t)[0];if(hold&&m.vx>0&&a>want&&a<88&&(m.x>ax-.3)&&(Math.hypot(m.vx,m.vy)>q.v||m.held>2.4)){if((late+=dt)>q.late*(.5+rnd())){hold=false;late=0;rest=.12+rnd()*q.late}}}
    else if(!m.go)hold=true;else{rest-=dt;const i=target(S);if(m.wait)hold=false;else if(!hold&&i>=0&&rest<=0){const h=hookAt(R.hooks[i],S.t);if(h[0]>m.x-1&&(m.vy<q.fall||h[0]-m.x<3.4)||m.y<3.2&&m.vy<0){hold=true;late=0;want=q.slant+(rnd()-.5)*q.off}}else if(i<0)hold=hold&&m.since<.1}
    tick(S,hold,dt,ev);if(path)path.push([m.x,m.y,m.on,S.t]);if(S.won)return S.run;if(m.out)return 0}return 0}
export const SKILL={first:{slant:40,off:85,v:3,late:.3,fall:0},beginner:{slant:34,off:52,v:5,late:.17,fall:1},middle:{slant:38,off:28,v:6,late:.09,fall:2},good:{slant:42,off:12,v:7,late:.035,fall:3}};

/* ---------- making a level ---------- */
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function draft(n,rnd){const place=Math.floor(n/PER)%4,round=Math.floor(n/12),l=n%PER,hard=Math.min(1.25,(n%12)/12+round*.4),r=(a,b)=>a+(b-a)*rnd(),R={n,place,l,hooks:[],stars:[],hoops:[],towers:[],tramps:[],balls:[],end:0,limit:45},many=4+l+Math.min(3,place)+Math.min(3,round);
  let x=r(4.2,5),y=r(9.8,10.8),last='';R.hooks.push({k:'ring',x,y});
  for(let i=1;i<many;i++){const tramp=(n===0?i===2:l>0||place>0)&&last!=='tramp'&&i<many-0&&(n===0||rnd()<.24),gap=tramp?r(12.4,13.6):r(6.6,8.2)+hard*1.9;const x0=x;x+=gap;y=clamp(y+r(-2,2),7.6,11.6);if(tramp){R.tramps.push({x:x0+gap*.53,w:2.6});last='tramp';y=clamp(y,8.6,10.6)}else last='';
    const h={k:'ring',x,y};if(place>=1||round){const c=rnd();if(!tramp&&(place===1||round||place===3)&&c<.42){h.k='move';if(rnd()<.55){h.ax=r(1,1.7)}else h.ay=r(.9,1.4);h.w=r(1.1,1.7)+round*.2;h.p=r(0,6.28)}else if((place===2||place===3&&c>.72||round)&&c>.5){h.k='weak';h.hold=1.75-hard*.35}}
    if((place===2||place===3||round)&&!tramp&&rnd()<.36)R.towers.push({x:x0+gap/2,w:r(1.1,1.7),h:r(2.6,4.4)});
    else if((place===3||round)&&!tramp&&rnd()<.6)R.balls.push({x:x0+gap/2,y:r(12.6,13.4),l:r(5.2,7),a:r(.35,.6),w:r(1.3,1.8),p:r(0,6.28)});
    R.hooks.push(h)}
  R.end=x+r(6.6,7.6);return R}
// what share of a class of beginners and better ones should get through at the first go
const share=n=>clamp(.55-(n%12)*.036-Math.floor(n/12)*.2,.07,.55);
export function makeLevel(n,rnd=Math.random){let best=null,b=9;for(let k=0;k<24;k++){const g=rngOf(Math.floor(rnd()*2**31)),R=draft(n,g);let ok=0,T=[],ways=[];for(let i=0;i<14;i++){const p=[],t=fly(R,i<7?SKILL.beginner:SKILL.middle,g,undefined,p);if(t){ok++;T.push(t);ways.push(p)}}if(!ok)for(let i=0;i<4;i++){const p=[],t=fly(R,SKILL.good,g,undefined,p);if(t){T.push(t);ways.push(p)}}if(!T.length)continue;const off=Math.abs(ok/14-share(n));if(off<b){b=off;R.rate=ok/14;R.par=T.sort((p,q)=>p-q)[T.length>>1];R.limit=Math.round(clamp(R.par*2.2,30,50));deal(R,ways[Math.floor(g()*ways.length)],g);best=R}if(b<.08)break}
  return best||makeLevel(n,rnd)}
// stars and hoops lie on a way that somebody really flew
function deal(R,way,rnd){R.stars=[];R.hoops=[];const free=way.filter(p=>p[2]<0&&p[0]>5&&p[0]<R.end-2&&p[1]>2.6),seg=[];let l=null;for(const p of free){if(!l||p[3]-l[l.length-1][3]>.1)seg.push(l=[]);l.push(p)}const good=seg.filter(s=>s.length>16);
  const clear=(x,y)=>R.hooks.every(h=>Math.hypot(h.x-x,h.y-y)>1.7)&&R.stars.every(s=>Math.hypot(s[0]-x,s[1]-y)>4)&&R.hoops.every(s=>Math.hypot(s[0]-x,s[1]-y)>3)&&R.towers.every(w=>Math.abs(w.x-x)>w.w/2+.7||y>w.h+1.2);
  for(let i=good.length;i--;){const j=Math.floor(rnd()*(i+1));[good[i],good[j]]=[good[j],good[i]]}
  for(const s of good){const p=s[Math.floor(s.length*.5)];if(R.hoops.length<(R.n%PER===0?1:2)&&R.n>0&&clear(p[0],p[1])&&R.hooks.every(h=>Math.hypot(h.x-p[0],h.y-p[1])>2.6))R.hoops.push([p[0],p[1]])}
  const all=way.filter(p=>p[0]>5&&p[0]<R.end-2&&p[1]>2);for(let k=0;k<200&&R.stars.length<3;k++){const p=all[Math.floor(rnd()*all.length)],y=clamp(p[1]+(rnd()-.5)*1.2,2,13);if(clear(p[0],y))R.stars.push([p[0],y])}
  R.stars.sort((a,b)=>a[0]-b[0])}

/* ---------- the whole game ---------- */
export function newGame(rnd=Math.random,o={}){const G={phase:'ready',n:o.n||0,score:0,tries:o.tries??TRIES,powers:new Set(o.powers||[]),events:[],offer:[],wait:0,fresh:true,stats:{levels:0,firsts:0,stars:0,perfect:0,hoops:0},R:null,s:null,next:null};
  const ev=G.events,pace=()=>1+.07*Math.min(5,Math.floor(G.n/12));
  const load=()=>{G.R=o.level||G.next||makeLevel(G.n,rnd);G.next=null;G.fresh=true;G.place=PLACES[G.R.place];set();ev.push({k:'level',first:G.n%PER===0})},set=()=>{G.s=world(G.R,G.powers);G.phase='play';G.wait=0;G.got=0};
  G.start=()=>load();
  G.add=(p,why)=>{G.score+=p;return p};
  G.ahead=()=>{G.next||=makeLevel(G.n+1,rnd)};                                             // the next level, made while the student is still cheering
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return;if(k==='tries')G.tries+=4;else G.powers.add(k);ev.push({k:'power',p:k});G.n++;load()};
  G.step=(dt,hold)=>{if(G.phase==='over'||G.phase==='pick')return;
    if(G.phase==='won'){G.wait-=dt;const m=G.s.me;                                                 // onto the landing mat, run out and stand
      if(!m.down){m.vy-=G0*dt;m.vx=Math.min(m.vx,9);m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y<=DECK+.75){m.y=DECK+.75;m.down=true;m.vy=0;ev.push({k:'land'})}}else{m.vx=Math.max(0,m.vx-11*dt);m.x+=m.vx*dt}
      if(m.x>G.R.end+7.5){m.x=G.R.end+7.5;m.vx=0}
      if(G.wait<=0){if(G.n%PER===PER-1){G.phase='pick';G.tries+=1;const l=Object.keys(POWERS).filter(k=>k==='tries'||!G.powers.has(k));for(let i=l.length;i--;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);if(!G.offer.includes('tries')&&l.length<3)G.offer.push('tries');ev.push({k:'pick',place:(Math.floor(G.n/PER)+1)%4})}else{G.n++;load()}}return}
    if(G.phase==='out'){G.wait-=dt;const m=G.s.me;m.vy-=G0*dt*.5;m.y=Math.max(-3.2,m.y+m.vy*dt*.55);m.x+=m.vx*dt*.25;m.vx*=1-dt*4;if(G.wait<=0){if(G.tries<=0){G.phase='over';ev.push({k:'over'})}else{G.fresh=false;const st=G.s.star;set();G.s.star.forEach((s,i)=>s.paid=st[i].paid||st[i].got);ev.push({k:'again'})}}return}
    const e=[];tick(G.s,hold,dt*pace(),e);for(const q of e){
      if(q.k==='star'){const s=G.s.star[q.i];q.p=s.paid?0:G.add(PTS.star);if(!s.paid)G.stats.stars++}
      if(q.k==='hoop'){q.p=G.add(G.fresh?PTS.hoop:PTS.hoop/2);G.stats.hoops++}
      if(q.k==='let'&&q.fresh){q.p=G.fresh?G.add(PTS.perfect*Math.min(5,q.streak)):0;G.stats.perfect++}
      if(q.k==='splash'){G.tries--;G.phase='out';G.wait=.85}
      if(q.k==='done'){const t=G.s.run,fast=Math.round(PTS.fast*clamp((G.R.par*1.35-t)/(G.R.par*.6))/5)*5;q.first=G.fresh;q.fast=fast;q.p=G.add(PTS.level+(G.fresh?PTS.first:0)+fast);G.stats.levels++;if(G.fresh)G.stats.firsts++;G.phase='won';G.wait=2.35}
      ev.push(q)}};
  return G}
