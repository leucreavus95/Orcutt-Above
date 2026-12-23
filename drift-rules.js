/* The rules of Cart Drift: the road, the cart, books and powerups. No picture and no sound here, so bots can play it too (tools/drift/bot.mjs).
   The road is made of straight pieces that lie along two directions, u (up and to the right) and v (up and to the left), with a corner between every two.
   Everything is measured on that grid: a place is (u, v) and a height y. The heading h is an angle from straight up the screen, right is positive.
   One button: held, the cart turns right; let go, it turns left. It always turns a little further than the road goes, so nobody can sit back on a straight. */
export const D=Math.PI/180,S=Math.SQRT1_2;
export const CART={fast:8.8,more:10,over:13*D,turn:3.5,quick:13,grip:6.2,wet:2.5,fall:19,shelf:20,reach:1.05};
export const POWERS={rails:7,magnet:9,gold:8};
export const ZONES=[{k:'lib',n:'The Library',tip:''},{k:'art',n:'Art Room',tip:'Wet paint is slippery'},{k:'gym',n:'The Gym',tip:'Hold your line over the jumps'},{k:'night',n:'Night Library',tip:'Mind the narrow rulers'}];
export const ZONE=260;
// a play costs coins, so a fall this early is free, twice
export const EARLY=70;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
// how hard it is this far along, from 0 to 1
export const hard=far=>1-Math.exp(-far/620);
export const speed=far=>CART.fast+CART.more*(1-Math.exp(-far/1100));
// the height of a piece at a place along it
export const heightAt=(p,a)=>p.up?p.y+p.up*clamp((a-(p.b-p.ramp))/p.ramp):p.y;
const inside=(p,u,v)=>{const a=p.d==='u'?u:v,c=p.d==='u'?v:u;return a>=p.a&&a<=p.b&&Math.abs(c-p.c)<=p.w/2};
/* the parts of the road: weight, from which zone on (counted without end), and what it asks for */
const MENU={plain:{w:5},long:{w:1.4,at:50},zig:{w:2.2,from:0,at:70},bump:{w:1.3,from:0,at:90},jump:{w:1.2,from:0,at:170},wet:{w:0,in:'art',x:3.4},bridge:{w:.7,from:1,in:'night',x:2.6}};

export function newGame(rnd=Math.random,opt={}){
  const G={phase:'ready',t:0,far:0,score:0,bonus:0,books:0,got:0,cards:0,close:0,streak:0,streakT:0,best:0,zone:0,pieces:[],things:[],power:{rails:0,magnet:0,gold:0},events:[],mode:'ride',teach:opt.teach?1:0,spare:opt.spare??2,wait:'',
    c:{u:0,v:3,y:0,vy:0,h:-45*D,m:-45*D,w:0,air:false,slip:0,v0:0,edge:9,near:0},hold:false,at:null,back:0,over:opt.teach?0:CART.over};   // in the lesson a straight takes care of itself
  let id=0,cur={u:0,v:0,y:0},dir='v',w=7.6,made=0,lastW=w,zig=0,sincePow=0,sinceBook=0,n=0;const say=(k,o={})=>G.events.push({k,...o});
  const pick=()=>{if(opt.only)return n%3===2?opt.only:'plain';const z=Math.floor(made/ZONE),k=ZONES[z%4].k;let l=[],s=0;for(const q in MENU){const m=MENU[q];let x=m.w;if(m.at&&made<m.at)x=0;if(m.from&&z<m.from)x=0;if(m.in===k)x=m.x;if(q==='jump'&&k==='gym')x=3.2;if(q==='bump'&&k==='lib')x*=1.5;if(q===G.lastPart&&q!=='plain')x*=.3;l.push([q,x]);s+=x}let r=rnd()*s;for(const[q,x]of l)if((r-=x)<=0)return q;return'plain'};
  // one straight and the corner at its end. It owns that corner; the one it starts from belongs to the piece before
  function build(){const h=opt.hard??hard(made),z=Math.floor(made/ZONE),v=speed(made);let part=n<(opt.teach?5:1)?'plain':zig>0?'zig':pick();if(part==='zig'&&zig<=0)zig=2+Math.floor(rnd()*(2+h*3));if(zig>0)zig--;
    let W=mix(7.8,3.8,h)+(rnd()-.5)*mix(.6,.9,h),L=mix(7.5,11,rnd())+v*.3;
    if(n<(opt.teach?5:1)){W=7.6;L=opt.teach?21:17}
    else if(n<5){W=Math.max(W,8);L=Math.max(L,13);if(part==='long')part='plain'}
    else if(part==='zig'){L=W*.5+w*.5+mix(3,1.4,h)+rnd()*2+v*.12;W=Math.max(W,4)}else if(part==='long')L+=5+rnd()*7;else if(part==='jump')L=v*1.75+rnd()*3;else if(part==='bump')L+=v*.5;else if(part==='wet'){L+=2;W+=.5}else if(part==='bridge'){L+=v*.35+rnd()*2}
    n++;G.lastPart=part;const next=W,d=dir,o=d==='u'?'v':'u',s0=cur[d]+w/2*(made?1:-1),end=cur[d]+L+next/2,c=cur[o],base={d,c,w:lastW,zone:z,part,s:made,n,h},put=(a,b,x={})=>{const p={id:id++,...base,y:cur.y,a,b,...x};G.pieces.push(p);return p};
    // the width of this straight was decided by the corner before it; the corner at the end is as deep as the next one is wide
    const from=cur[d],lane={a:from-w/2,b:end,from};let main;
    if(part==='jump'){const gap=v*mix(.3,.43,h),len=2.6,edge=from+L*.42,down=.5+rnd()*.9;main=put(s0,edge,{up:.62,ramp:len,lane});cur.y-=down;put(edge+gap,end,{lane,after:true,s:made+edge+gap-from})}
    else if(part==='bridge'){const x=from+L*.3,y=from+L*.3+mix(3.5,6,h)+v*.12,nw=mix(2.7,2.05,h);put(s0,x,{lane});main=put(x,y,{w:nw,lane,ruler:true,s:made+x-from});put(y,end,{lane,after:true,s:made+y-from})}
    else main=put(s0,end,{lane,wet:part==='wet'});
    if(part==='bump')G.things.push({k:'bump',id:id++,d,a:from+L*mix(.3,.42,rnd()),c,w:lastW,y:cur.y,zone:z});
    // books lie toward the inside of the coming corner, where a good line goes
    const side=d==='v'?1:-1,free=lastW/2-.75;sincePow+=L;sinceBook++;
    if(made>12&&part!=='bridge'&&part!=='jump'){const pow=sincePow>(opt.pow||230)&&part!=='bump'&&rnd()<.5;
      if(pow&&!G.teach){sincePow=0;const k=['rails','magnet','gold'][Math.floor(rnd()*3)];G.things.push({k:'power',p:k,id:id++,d,a:from+L*.55,c:c+side*free*.3*(rnd()<.5?1:-1),y:cur.y,zone:z})}
      else if(rnd()<.62||sinceBook>2){sinceBook=0;const m=part==='zig'?1:1+Math.floor(rnd()*3),q=(rnd()<.72?side:-side)*free*mix(.45,.95,rnd());for(let i=0;i<m;i++)G.things.push({k:'book',id:id++,d,a:from+L*.62-(m-1-i)*1.7,c:c+q*mix(.45,1,m>1?i/(m-1):1),y:cur.y,zone:z,tint:Math.floor(rnd()*6)})}}
    if(part==='bridge'&&rnd()<.7)G.things.push({k:'book',id:id++,d,a:(main.a+main.b)/2,c,y:cur.y,zone:z,tint:Math.floor(rnd()*6),gold:true});
    cur[d]+=L;made+=L;w=lastW;lastW=next;w=main.w===lastW?w:w;dir=o;w=base.w}
  const at=t=>t.d==='u'?[t.a,t.c]:[t.c,t.a];
  const ahead=()=>{while(made<G.far+95)build();while(G.pieces.length&&G.pieces[0].s<G.far-60)G.pieces.shift();while(G.things.length&&G.things[0].gone||G.things.length&&(G.things[0].s0??=G.far)<G.far-90)G.things.shift()};
  G.under=(u,v,y,slack=.4)=>{let b=null,by=-1e9;for(const p of G.pieces)if(inside(p,u,v)){const q=heightAt(p,p.d==='u'?u:v);if(q<=y+slack&&q>by){b=p;by=q}}return b?{p:b,y:by}:null};
  // how far the nearest edge is, sideways, looking at every piece that is there
  G.edge=(u,v)=>{let m=9;for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let r=.2;r<2.2;r+=.2){const U=u+Math.cos(a)*r,V=v+Math.sin(a)*r;if(!G.pieces.some(p=>inside(p,U,V))){m=Math.min(m,r);break}}}return m};
  const add=n=>{G.score+=n*(G.power.gold>0?2:1)};
  function fell(){const c=G.c;say('fell',{u:c.u,v:c.v});G.mode='fall';G.free=!!G.teach||G.far<EARLY&&G.spare-->0;G.back=G.free||G.cards>0?1:0;G.fallT=0;G.streak=0;if(!G.back)G.ending=1.0}
  // put back on the start of the next straight that goes left, because there the cart runs by itself
  function rescue(){const s=G.at?G.at.s:0,calm=p=>p.d==='v'&&!/jump|bridge|wet|zig/.test(p.part)&&!p.after,then=(p,i)=>{const q=G.pieces.find(q=>q.n===p.n+i);return q&&q.part!=='zig'},good=p=>calm(p)&&p.b-p.a>speed(G.far)*1.05+4&&then(p,1)&&then(p,2);
    // the next straight that is long enough to find the line again and has no zigzag behind it. The metres skipped give no points
    const find=q=>G.pieces.find(p=>p.s>=s-1&&q(p));let p=find(good)||find(p=>calm(p)&&then(p,1));for(let i=0;i<40&&!p;i++){build();p=find(good)}p||=find(p=>p.d==='v');G.far=Math.max(G.far,p.s);ahead();const c=G.c;Object.assign(c,{u:p.c,v:p.a+2.4,y:p.y,vy:0,h:-45*D,m:-45*D,w:0,air:false,slip:0,near:0});G.at=p;G.mode='ready';G.readyT=.9;if(!G.free)G.cards--;say('back',{free:G.free})}
  G.start=()=>{G.phase='run';ahead();const p=G.pieces[0];G.at=p;say('zone',{zone:0})};
  /* the first round: at the first corners the world waits until the button is held, and then until it is let go */
  const LEAD=.36;
  function lesson(I){const c=G.c,p=G.at;if(!G.teach)return false;const v=speed(G.far);G.asked??={};
    if(p.n>=5){G.teach=0;G.over=CART.over;G.wait='';say('taught');return false}
    const a=p.d==='u'?c.u:c.v,mid=p.b-3.3;if(p.n<=4&&!G.asked[p.n]&&a>mid-v*LEAD-.6&&!c.air){G.asked[p.n]=1;G.wait=p.d==='v'?'hold':'free'}
    if(G.wait){if((G.wait==='hold')===!!I.hold){G.wait='';say('good');return false}return true}return false}
  G.step=(dt,I)=>{if(G.phase!=='run')return;const c=G.c;
    if(G.mode==='fall'){G.fallT+=dt;c.vy-=CART.fall*dt;c.y+=c.vy*dt;const v=c.v0;c.u+=(Math.sin(c.m)+Math.cos(c.m))*S*v*dt*.8;c.v+=(Math.cos(c.m)-Math.sin(c.m))*S*v*dt*.8;if(G.back&&G.fallT>.9)rescue();else if(!G.back&&G.fallT>G.ending){G.phase='over';G.why='fell';say('over')}return}
    if(G.mode==='ready'){if((G.readyT-=dt)<=0)G.mode='ride';else return}
    if(lesson(I))return;
    G.t+=dt;G.hold=!!I.hold;for(const k in G.power)if(G.power[k]>0&&(G.power[k]-=dt)<=0){if(k==='rails'&&(c.air||G.at&&G.at.ruler)){G.power[k]=.05;continue}G.power[k]=0;say('end',{p:k})}
    if(G.streakT>0&&(G.streakT-=dt)<=0)G.streak=0;
    const v=c.v0=speed(G.far),max=45*D+G.over,wet=!c.air&&G.at&&G.at.wet,go=(I.hold?1:-1)*CART.turn*(.8+v/52)*(c.air?.55:1);
    c.w+=(go-c.w)*(1-Math.exp(-dt*CART.quick));const h=c.h+c.w*dt;c.h=clamp(h,-max,max);if(c.h!==h)c.w=0;
    c.m+=(c.h-c.m)*(1-Math.exp(-dt*(c.air?1.2:wet?CART.wet:CART.grip)));c.slip=c.h-c.m;
    const du=(Math.sin(c.m)+Math.cos(c.m))*S*v*dt,dv=(Math.cos(c.m)-Math.sin(c.m))*S*v*dt,pu=c.u,pv=c.v;c.u+=du;c.v+=dv;
    // pencil rails hold the cart on the road, over gaps too. In front of a ruler they lead to its middle, and over a gap they carry the cart
    let rail=null;if(G.power.rails>0){const L=G.pieces.filter(p=>p.s>G.at.s-45&&p.s<G.at.s+45),ruler=p=>p.part==='bridge'&&!p.ruler&&L.find(q=>q.ruler&&q.n===p.n);let b=null,m=1e9;
      for(const p of L){const u=p.d==='u',x=u?c.u:c.v,y=u?c.v:c.u,r=ruler(p),first=p.a<=p.lane.a+.01,last=p.b>=p.lane.b-.01,A=clamp(x,first?p.a+.42:p.a,last?p.b-.42:p.part==='jump'?p.lane.b-.42:p.b);
        let w=p.w;if(r)w=Math.min(w,r.w+1.1*(p.after?A-p.a:p.b-A));const C=clamp(y,p.c-w/2+.42,p.c+w/2-.42),q=Math.hypot(A-x,C-y);if(q<m){m=q;b=[u?A:C,u?C:A,p]}}
      if(b){if(m>1e-6){c.u=b[0];c.v=b[1];say('rub')}rail=b[2]}}
    // up and down
    const f=G.under(c.u,c.v,c.y,.45);
    if(!c.air){if(f&&f.y>=c.y-.12){const p=f.p,a=p.d==='u'?c.u:c.v,on=p.up&&a>p.b-p.ramp;c.vy=on?p.up/p.ramp*v*Math.max(.3,p.d==='u'?du/v/dt:dv/v/dt)*1.25:0;c.y=f.y;G.at=p}else{c.air=true;c.t0=G.t;if(c.vy>1)say('jump')}}
    if(c.air){c.vy-=CART.fall*dt;c.y+=c.vy*dt;
      if(rail&&c.vy<0){const low=Math.min(...G.pieces.filter(p=>p.n===rail.n).map(p=>p.y));if(c.y<low){c.y=low;c.vy=0}}
      const g=G.under(c.u,c.v,c.y,.5);if(g&&c.vy<=0&&c.y<=g.y+.02&&c.y>g.y-.5){c.y=g.y;c.air=false;say('land',{v:-c.vy,long:G.t-c.t0});if(g.p.after&&g.p.part==='jump'&&!g.p.done){g.p.done=true;add(10);say('cleared',{p:10})}c.vy=0;G.at=g.p}
      else if(c.y<(G.at?G.at.y:0)-2.4)return fell()}
    // how far along: measured on the road, never backwards
    const p=G.at,q=p.s+Math.max(0,(p.d==='u'?c.u:c.v)-(p.part==='bridge'||p.after?p.a:p.lane.from)),far=Math.max(G.far,Math.min(q,G.far+v*dt*1.5));add(far-G.far);G.far=far;
    const z=Math.floor(G.far/ZONE);if(z>G.zone){G.zone=z;say('zone',{zone:z})}
    // close calls: right along an edge, and away from it again
    if(!c.air&&G.power.rails<=0){c.edge=G.edge(c.u,c.v);if(c.edge<=.42)c.near=Math.max(c.near,.01)+dt;else if(c.near&&c.edge>1.0){c.near=0;if(!G.teach){G.streak=G.streakT>0?G.streak+1:1;G.streakT=6;G.close++;const n=5*Math.min(G.streak,5);add(n);say('close',{p:n,n:G.streak})}}}
    for(const t of G.things){if(t.gone)continue;const[tu,tv]=at(t),e=Math.hypot(tu-c.u,tv-c.v);
      if(t.k==='bump'){const a=t.d==='u'?c.u:c.v,b=t.d==='u'?pu:pv,x=t.d==='u'?c.v:c.u;if(b<t.a&&a>=t.a&&Math.abs(x-t.c)<t.w/2+.2&&!c.air){c.air=true;c.t0=G.t;c.vy=2.5;say('bump')}continue}
      if(t.k==='book'&&G.power.magnet>0&&e<8&&!t.fly)t.fly=.0001;
      if(t.fly){t.fly+=dt;const k=Math.min(1,dt*(5+t.fly*22));t.pu=(t.pu??tu)+(c.u-(t.pu??tu))*k;t.pv=(t.pv??tv)+(c.v-(t.pv??tv))*k;if(Math.hypot(t.pu-c.u,t.pv-c.v)<.9||t.fly>.8)take(t);continue}
      if(e<CART.reach&&Math.abs(c.y-t.y)<1.5)take(t)}
    ahead()};
  function take(t){t.gone=true;if(t.k==='power'){G.power[t.p]=POWERS[t.p];say('power',{p:t.p});return}
    const n=t.gold?3:1;G.got+=n;G.books+=n;add(5*n);say('book',{t,n});if(G.books>=CART.shelf){G.books-=CART.shelf;if(G.cards<1){G.cards++;say('card')}else{add(100);say('full',{p:100})}}}
  G.points=()=>Math.floor(G.score);G.where=at;G.ahead=ahead;G.fell=fell;return G}
