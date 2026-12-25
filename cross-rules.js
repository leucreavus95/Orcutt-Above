/* The rules of Crossing Guard: hop across streets, canals and tram tracks and bring ducklings to their pond. Nothing here draws.
   Row 0 is where you start and rows count up ahead of you; x is counted in cells, -4 to 4. Everything that drives is worked out from how far its row has moved (row.p), so a stopped row is simply a row that does not move.
   Rows are made up fresh as you go; a way through the trees and over the lily pads always stays open. */
export const SIDE=4,FAR=17,HOP=.145,HEARTS=3,SIGNS=2,SIGNMAX=4,LINE=6,PTS={row:5,star:20,gate:50,duck:30,more:10},STOP=2.7;
export const PLACES=[{id:'maple',n:'Maple Street',say:'Bring the ducklings to the pond'},{id:'canal',n:'Canal Park',say:'Rafts do not wait for anybody'},{id:'snow',n:'Snowy Lane',say:'The tram rings before it comes'},{id:'night',n:'Downtown at Night',say:'Rush hour. Keep hopping'}];
export const CARS={car:1.75,taxi:1.75,van:2.15,ice:2.3,truck:3.3,bus:4.1};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=(x,L)=>((x+L/2)%L+L)%L-L/2,L=FAR*2;
export const at=(row,o,ahead=0)=>wrap(o.x+row.p+row.dir*row.v*row.go*ahead,L);
// the tram: s seconds until its nose is in the middle; it is TRAM cells long and drives VT cells a second
export const TRAM=13,VT=26,WARN=1.7;
export const tramAt=row=>row.dir*(-row.next*VT);   // its nose

function maker(rnd){const r=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)];let plan=[],sec=-1,open=new Set([0]),dirs=1;
  const all=()=>{const s=new Set();for(let c=-SIDE;c<=SIDE;c++)s.add(c);return s};
  // where you can get to on a row, when you may step sideways between its free cells
  const spread=(from,free)=>{const s=new Set([...from].filter(c=>free.has(c)));for(let k=0;k<9;k++)for(const c of[...s])for(const d of[-1,1])if(free.has(c+d))s.add(c+d);return s};
  function chapter(){sec++;const h=sec,l=['gate'];let n=0;const first=sec===0,kinds=first?['road','road','raft']:sec%4===1?['raft','road','pads','raft','road']:sec%4===2?['rail','road','raft','rail','road']:['road','road','rail','raft','road'];if(first)l.push('grass','grass');
    while(n<13+Math.min(h,4)){const k=kinds[Math.floor(rnd()*kinds.length)],many=k==='rail'?1:k==='pads'?1+(rnd()<.4):k==='raft'?1+Math.floor(rnd()*(1.4+Math.min(h,5)*.45)):1+Math.floor(rnd()*(1.8+Math.min(h,6)*.5));for(let i=0;i<Math.min(many,5);i++)l.push(k);l.push('grass');if(rnd()<.35)l.push('grass');n+=many+1}return l}
  return function next(i){if(!plan.length)plan=chapter();const k=plan.shift(),h=Math.min(sec,9),place=sec%4,row={i,k,place,sec,p:0,go:1,dir:1,v:0,items:[]};
    if(k==='gate'){row.sec=sec;open=all();row.trees={};return row}
    if(k==='grass'){row.trees={};const many=i<3?.12:r(.14,.34),free=all();for(let c=-SIDE;c<=SIDE;c++)if(rnd()<many&&!(i<3&&Math.abs(c)<2)){row.trees[c]=pick(['tree','tree','tree','bush','stump','box','lamp']);free.delete(c)}
      let to=spread(open,free);if(to.size<2){const c=pick([...open]);for(const d of[0,1,-1])if(Math.abs(c+d)<=SIDE){delete row.trees[c+d];free.add(c+d)}to=spread(open,free)}open=to;
      const cells=[...to];if(cells.length&&i>2){if(rnd()<.62)row.items.push({k:'duck',x:cells.splice(Math.floor(rnd()*cells.length),1)[0]});if(cells.length&&rnd()<.3)row.items.push({k:'star',x:cells.splice(Math.floor(rnd()*cells.length),1)[0]});if(cells.length&&sec>0&&rnd()<.09)row.items.push({k:pick(['sign','sign','boots','vest','heart']),x:pick(cells)})}
      for(let c=SIDE+1;c<FAR;c++)for(const s of[-1,1])if(rnd()<(c===SIDE+1?.85:.5))row.trees[c*s]=pick(c===SIDE+1?['tree','bush','tree']:['tree','tree','bush','tree','box']);return row}
    dirs=rnd()<.75?-dirs:dirs;row.dir=dirs;
    if(k==='road'){row.v=r(1.2,2.2)+h*.22+(rnd()<.12+h*.03?1.6:0);const heavy=rnd()<.28,l=[];let x=-L/2+r(0,3);while(true){const t=heavy?pick(['truck','bus','ice']):row.v>5?pick(['taxi','car']):pick(['car','car','taxi','van','ice','car']),w=CARS[t],gap=Math.max(2.1+row.v*.45,r(2.8,7.6-h*.3));if(x+w+gap>L/2+.01)break;l.push({x:x+w/2,w,t,c:Math.floor(rnd()*7)});x+=w+gap}row.list=l;if(rnd()<.16)row.items.push({k:'star',x:Math.round(r(-SIDE,SIDE))});open=all();return row}
    if(k==='raft'){row.v=r(.8,1.35)+h*.13;const l=[];let x=-L/2+r(0,2);while(true){const w=pick(h<2?[3,3,4]:h<5?[2,3,3]:[2,2,3]),gap=r(1.5,2.5+h*.12);if(x+w+gap>L/2+.01)break;l.push({x:x+w/2,w,t:w>2&&rnd()<.35?'float':'wood',c:Math.floor(rnd()*5)});x+=w+gap}row.list=l;open=all();return row}
    if(k==='pads'){row.pads={};let have=new Set();for(let c=-SIDE;c<=SIDE;c++)if(rnd()<.42)have.add(c);if(![...have].some(c=>open.has(c)))have.add(pick([...open]));for(const c of have)row.pads[c]=1;open=new Set([...have].filter(c=>open.has(c)));for(let c=SIDE+1;c<12;c++)for(const s of[-1,1])if(rnd()<.35)row.pads[c*s]=1;return row}
    row.k='rail';row.every=r(6.5,9.5)-Math.min(h*.3,2.5);row.next=r(2,row.every);row.go=1;row.v=0;open=all();return row}}

export function newGame(rnd=Math.random,o={}){
  const G={phase:'ready',score:0,events:[],t:0,hearts:HEARTS,signs:SIGNS,rows:[],low:0,cam:0,far:0,moved:false,stopped:0,boots:false,vest:false,line:[],trail:[],why:'',stats:{ducks:0,stars:0,gates:0}},ev=G.events,make=maker(rnd);
  const row=i=>{while(G.rows.length<=i)G.rows.push(make(G.rows.length));return G.rows[i]};G.row=row;
  const me=G.me={x:0,r:1,x0:0,r0:1,x1:0,r1:1,hop:0,face:0,want:null,ask:0,on:-1,safe:0,out:null,wait:0,home:[0,1],bump:0};
  G.start=()=>{row(26);G.rows[0].trees={};G.rows[1].trees={};G.phase='play';me.r=me.r0=me.r1=1;G.trail=[[0,1]];ev.push({k:'place',place:0,first:true})};
  const add=(p,why)=>{G.score+=p;return p};
  // dir: 0 ahead, 1 right, 2 back, 3 left. A press during a hop is remembered
  G.press=d=>{if(G.phase!=='play'||me.out)return;me.want=d;me.ask=.2};
  G.sign=()=>{if(G.phase!=='play'||me.out||G.stopped>0)return;if(!G.signs){ev.push({k:'nosign'});return}G.signs--;G.stopped=STOP;G.from=me.r;ev.push({k:'sign'})};
  G.held=r=>me.out==='car'&&r.k==='road'&&Math.abs(r.i-me.r)<2||G.stopped>0&&r.k==='road'&&r.i>=G.from-1&&r.i<=me.r+4;
  const busy=(r,x)=>r.list.find(c=>Math.abs(at(r,c)-x)<c.w/2+.3);
  function hop(d){const dx=[0,1,0,-1][d],dr=[1,0,-1,0][d],r=me.r+dr;me.face=d;if(r<Math.max(0,Math.floor(G.low)))return ev.push({k:'bump'}),me.bump=.12,0;const to=row(r);let x=me.x+dx;const onto=to.k==='raft';
    if(!onto){x=Math.round(x);if(Math.abs(x)>SIDE){if(dr)x=clamp(x,-SIDE,SIDE);else return ev.push({k:'bump'}),me.bump=.12,0}}
    if(to.trees&&to.trees[x]){me.bump=.12;ev.push({k:'bump',tree:true,x,r});return}
    if(to.k==='road'&&to.go<.15&&busy(to,x)){me.bump=.12;ev.push({k:'bump'});return}
    if(!G.moved){G.moved=true}me.x0=me.x;me.r0=me.r;me.x1=x;me.r1=r;me.hop=HOP;me.on=-1;ev.push({k:'hop'})}
  function lose(why,o={}){if(me.safe>0)return;if(why!=='goose'&&why!=='water'&&why!=='drift'&&G.vest){G.vest=false;me.safe=1.6;ev.push({k:'saved',by:'vest'});return}if(why==='water'&&G.boots){G.boots=false;me.safe=1.5;const h=me.home;me.x0=me.x;me.r0=me.r;me.x1=h[0];me.r1=h[1];me.hop=HOP*3;me.long=HOP*3;ev.push({k:'saved',by:'boots'});return}
    G.hearts--;me.out=why;me.wait=1.45;G.why=why;const n=G.line.length;for(const d of G.line)ev.push({k:'flee',x:d.x,r:d.r});G.line=[];ev.push({k:'hit',why,x:me.x,r:me.r,ducks:n,...o})}
  function land(){const r=row(me.r);me.x0=me.x1;
    if(r.k==='raft'){const q=r.list.find(c=>Math.abs(at(r,c)-me.x)<c.w/2+.34);if(!q){lose('water');if(me.out||me.hop>0)return}else{me.on=r.list.indexOf(q);me.off=clamp(me.x-at(r,q),-q.w/2+.42,q.w/2-.42);me.x=at(r,q)+me.off;ev.push({k:'raft',i:me.on,r:me.r})}}
    else if(r.k==='pads'){if(!r.pads[me.x]){lose('water');if(me.out||me.hop>0)return}else ev.push({k:'raft',r:me.r})}
    else if(r.k==='grass'||r.k==='gate')me.home=[me.x,me.r];
    G.trail.push([me.x,me.r]);if(G.trail.length>14)G.trail.shift();
    if(me.r>G.far){add(PTS.row*(me.r-G.far));G.far=me.r}
    for(const q of r.items)if(!q.got&&Math.abs(q.x-me.x)<.6){q.got=true;const e={k:q.k==='duck'||q.k==='star'?q.k:'item',item:q.k,x:q.x,r:me.r};if(q.k==='duck'){if(G.line.length<LINE)G.line.push({x:q.x,r:me.r,f:0});G.stats.ducks++;e.n=G.line.length}else if(q.k==='star'){e.p=add(PTS.star);G.stats.stars++}else if(q.k==='sign')G.signs=Math.min(SIGNMAX,G.signs+2);else if(q.k==='heart')G.hearts=Math.min(HEARTS+1,G.hearts+1);else G[q.k]=true;ev.push(e)}
    if(r.k==='gate'&&!r.done&&r.i>0){r.done=true;const n=G.line.length,p=PTS.gate+n*PTS.duck+PTS.more*n*(n-1)/2;add(p);G.stats.gates++;G.stats.home=(G.stats.home||0)+n;G.signs=Math.min(SIGNMAX,G.signs+1);const heal=G.hearts<HEARTS;if(heal)G.hearts++;ev.push({k:'gate',p,n,heal,r:r.i,place:r.place,ducks:G.line.map(d=>({x:d.x,r:d.r}))});G.line=[]}}
  G.step=dt=>{if(G.phase!=='play')return;G.t+=dt;G.stopped=Math.max(0,G.stopped-dt);
    const lo=Math.max(0,Math.floor(G.cam)-9),hi=Math.floor(G.cam)+24;row(hi);
    for(let i=lo;i<=hi;i++){const r=G.rows[i];if(r.k==='road'||r.k==='raft'){const go=G.held(r)?0:1;r.go+=clamp(go-r.go,-dt*(me.out?9:4.5),dt*2.2);r.p+=r.dir*r.v*r.go*dt}else if(r.k==='rail'){const was=r.next;r.next-=dt;if(was>WARN&&r.next<=WARN)ev.push({k:'ring',r:i});if(was>.35&&r.next<=.35)ev.push({k:'tram',r:i});if(r.next<-(FAR*2+TRAM)/VT-.3)r.next=r.every}}
    if(me.out){me.wait-=dt;if(me.out==='water'||me.out==='drift'){}if(me.wait<=0){if(G.hearts<=0){G.phase='over';ev.push({k:'over'})}else{const h=me.home;me.x=me.x0=me.x1=h[0];me.r=me.r0=me.r1=h[1];me.out=null;me.hop=0;me.safe=1.8;me.on=-1;G.cam=Math.min(G.cam,me.r+1.2);G.trail=[[me.x,me.r]];me.want=null;ev.push({k:'back'})}}return}
    me.safe=Math.max(0,me.safe-dt);me.bump=Math.max(0,me.bump-dt);me.ask-=dt;if(me.ask<=0)me.want=null;
    if(me.hop>0){const T=me.long||HOP,was=me.hop/T;me.hop-=dt;const f=clamp(1-me.hop/T,0,1);me.x=me.x0+(me.x1-me.x0)*f;me.r=f<.5?me.r0:me.r1;if(me.hop<=0){me.hop=0;me.long=0;me.r=me.r1;me.x=me.x1;land()}}
    if(me.hop<=0&&!me.out&&me.want!==null&&me.bump<=0){const d=me.want;me.want=null;hop(d)}
    const r=row(me.r);
    if(!me.hop&&!me.out&&r.k==='raft'&&me.on>=0){me.x=at(r,r.list[me.on])+me.off;if(Math.abs(me.x)>SIDE+1.3){lose('drift')}}
    if(!me.out&&r.k==='road'&&r.go>.15&&busy(r,me.x)){const c=busy(r,me.x);lose('car',{dir:r.dir,t:c.t})}
    if(!me.out&&r.k==='rail'){const n=tramAt(r),a=Math.min(n,n-r.dir*TRAM),b=Math.max(n,n-r.dir*TRAM);if(me.x>a-.4&&me.x<b+.4)lose('tram',{dir:r.dir})}
    // the ducklings hop along the way you took
    G.line.forEach((d,i)=>{const g=G.trail[G.trail.length-2-i]||G.trail[0]||[d.x,d.r],dx=g[0]-d.x,dr=g[1]-d.r,n=Math.hypot(dx,dr),v=7.4;d.go=n>.02;if(n>.02){const s=Math.min(1,v*dt/n);d.x+=dx*s;d.r+=dr*s;d.f=Math.atan2(dx,dr);d.ph=(d.ph||0)+dt*v}const q=row(Math.round(d.r));d.wet=q.k==='raft'||q.k==='pads'&&!q.pads[Math.round(d.x)];
      if(q.k==='road'&&q.go>.15&&Math.abs(d.r-q.i)<.4&&busy(q,d.x)||q.k==='rail'&&q.next<.6&&q.next>-.6&&Math.abs(tramAt(q)-q.dir*TRAM/2-d.x)<TRAM/2)d.bad=true});
    for(let i=G.line.length;i--;)if(G.line[i].bad){ev.push({k:'flee',x:G.line[i].x,r:G.line[i].r,lost:true});G.line.splice(i,1)}
    // the street moves on by itself, and whoever stays behind is carried off by the goose
    if(G.moved){const creep=.2+Math.min(.6,G.rows[me.r].sec*.06);G.cam+=creep*dt;const want=me.r-1.2;if(G.cam<want)G.cam+=(want-G.cam)*(1-Math.exp(-dt*3.2))}G.low=G.cam-4.4;
    G.near=me.r<G.cam-2.2;if(!me.out&&me.r<G.cam-3.7)lose('goose')};
  return G}

/* ---------- made-up players: they think a few hops ahead, and see everything a little wrong ---------- */
export const SKILL={first:{think:.52,err:.42,deep:2,miss:.09},beginner:{think:.38,err:.26,deep:3,miss:.045},middle:{think:.27,err:.14,deep:4,miss:.018},good:{think:.19,err:.06,deep:5,miss:.004}};
export function bot(q,rnd=Math.random){let wait=.6;return(G,dt)=>{const m=G.me;if(m.out||m.hop>0||G.phase!=='play')return;wait-=dt;if(wait>0)return;wait=q.think*(.7+rnd()*.6);
  if(rnd()<q.miss)return G.press(0);
  const row=G.row,e={},off=i=>e[i]??=(rnd()-.5)*2*q.err*Math.max(1,row(i).v*.5),S=q.think*1.3+.02,far=0;
  // can somebody stand at x on row i from t0 to t1?
  const safe=(i,x,t0,t1)=>{if(i<Math.max(0,Math.ceil(G.low)+1))return false;const r=row(i),o=off(i);if(r.k==='rail')return!(r.next<t1+.35&&r.next>t0-1);if(r.k==='road'){const w=G.held(r)?G.stopped:0;for(let t=Math.max(t0,w);t<=t1+.01;t+=.07)if(r.list.some(c=>Math.abs(wrap(c.x+r.p+r.dir*r.v*(t-w),L)+o-x)<c.w/2+.4))return false}return true};
  const lands=(i,x,t)=>{if(i<0)return null;const r=row(i);if(r.trees){x=clamp(Math.round(x),-SIDE,SIDE);return r.trees[x]?null:x}if(r.k==='pads'){x=clamp(Math.round(x),-SIDE,SIDE);return r.pads[x]?x:null}if(r.k==='raft')return r.list.some(c=>Math.abs(at(r,c,t)+off(i)-x)<c.w/2+.1)?x:null;return clamp(Math.round(x),-SIDE,SIDE)};
  const worth=(i,x)=>{const r=row(i);let w=i*1;if(r.k==='grass'||r.k==='gate')w+=.45;const d=r.items.find(o=>!o.got&&o.k==='duck');if(d)w+=.9-Math.min(.9,Math.abs(d.x-x)*.2);if(r.k==='raft')w-=Math.abs(x)*.12;
    // the nearest way on from here
    const n=row(i+1);if(n.trees||n.k==='pads'){let b=9;for(let c=-SIDE;c<=SIDE;c++)if(n.trees?!n.trees[c]:n.pads[c])b=Math.min(b,Math.abs(c-x));w-=b*.16}return w};
  const go=(i,x,t,n)=>{if(!n)return worth(i,x);let b=-99;for(const d of[0,-1,1,3,2]){const v=step(i,x,t,d,n);if(v>b)b=v}return b};
  const step=(i,x,t,d,n)=>{const r=row(i),drift=r.k==='raft'?r.dir*r.v*S:0;if(d<0)return safe(i,x,t,t+S)&&Math.abs(x+drift)<SIDE+1.1?go(i,x+drift,t+S,n-1)-.05:-50;const I=i+[1,0,-1,0][d],X=lands(I,x+[0,1,0,-1][d]+(I===i?0:0),t+HOP);if(X===null||!d&&0||(d===1||d===3)&&r.k!=='raft'&&X===x||!safe(i,x,t,t+HOP*.5)||!safe(I,X,t+HOP*.4,t+HOP+S))return-50;return go(I,X,t+HOP+S*.6,n-1)-.03};
  let best=-1,b=-99;for(const d of[0,-1,1,3,2]){const v=step(m.r,m.x,0,d,q.deep);if(v>b){b=v;best=d}}if(b<-20)best=-1;
  if(b<-20||best<0&&row(m.r+1).k==='road'&&rnd()<.12)if(G.signs>0&&!G.stopped&&(row(m.r+1).k==='road'||row(m.r).k==='road'))return G.sign();
  if(best>=0)G.press(best)}}
