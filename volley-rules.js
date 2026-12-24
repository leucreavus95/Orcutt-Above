/* The rules of Gym Volleyball: two against two, the ball, the computer players, points, powers. No drawing here, so tools/volley can play it without a screen.
   Metres and seconds. The net stands at z 0. Your team is team 0 and stands at z > 0, the others are team 1 at z < 0; x goes to the right.
   Everything moves in steps of 1/60 s. What the player does comes in as {mx,mz,jump,hit,hold,aim}: mz -1 is toward the net, jump and hit are true for one step, hold while the hit button is down. */
export const COURT={w:4.2,l:7.6,net:2.3,r:.21,wall:11.5,side:7.6};
const {w:HW,l:HL,net:NET,r:BR}=COURT,G_=11.5,PG=12.5,HAND=1.74,DT=1/60;      // gravity on the ball and on players; how high a standing hand reaches
export const PASS=1.02,SET=1.76,FRONT=.32,TOSS=.42;                           // how high the ball is when it is passed and when it is set, how far in front of the feet, and how long the toss before a serve takes
export const WIN=5,CAP=7,GREEN=[.68,.87];                                     // first to 5 by 2, at 7 it ends anyway. The green part of the serve
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,sq=Math.sqrt;

/* skill: how well they pass and aim. react: seconds until they move. power: speed of their spikes. block: how often they go up at the net. */
export const TEAMS=[
  {n:'Homeroom 6B',d:'Friendly, and a little slow',color:'#2f8be8',skill:.22,speed:3.7,react:.36,power:.74,block:.1,jump:.85,tip:.05},
  {n:'Drama Club',d:'They love a fake: watch for soft tips',color:'#c2408f',skill:.34,speed:4,react:.32,power:.78,block:.18,jump:.92,tip:.42},
  {n:'Cross Country',d:'They run down everything',color:'#1f9d6b',skill:.46,speed:5.7,react:.24,power:.8,block:.15,jump:.95,tip:.12},
  {n:'Science Club',d:'Their spikes curve in the air',color:'#0e9aa7',skill:.5,speed:4.4,react:.26,power:.87,block:.3,jump:1.05,tip:.12,curve:1},
  {n:'Basketball Team',d:'Tall, and always at the net',color:'#e2691e',skill:.52,speed:4.4,react:.27,power:.9,block:.7,jump:1.15,tip:.08,tall:1.17},
  {n:'Magic Club',d:'Three balls, but only one is real',color:'#7a4fe0',skill:.64,speed:4.8,react:.22,power:.98,block:.4,jump:1.1,tip:.15,copies:1},
  {n:'Wrestling Team',d:'The hardest hitters in school',color:'#b3312e',skill:.68,speed:4.6,react:.22,power:1.28,block:.5,jump:1.1,tip:.03},
  {n:'The Teachers',d:'They have done this for years',color:'#39455f',skill:.84,speed:5.2,react:.17,power:1.12,block:.65,jump:1.15,tip:.2}];
// after the last team they come back, better each time
export function teamAt(round){const n=TEAMS.length,t=TEAMS[round%n],k=Math.floor(round/n);return{...t,n:k?t.n+' '+'★'.repeat(Math.min(k,3)):t.n,skill:k?Math.min(.97,Math.max(t.skill,.6)+k*.2):t.skill,speed:k?Math.max(t.speed,4.9)+k*.5:t.speed,react:k?Math.max(.09,Math.min(t.react,.22)-k*.05):t.react,power:k?Math.max(t.power,1)+k*.13:t.power,block:k?Math.min(.95,Math.max(t.block,.4)+k*.12):t.block,jump:k?Math.max(t.jump,1.1)+k*.08:t.jump}}
export const POWERS={
  spring:{n:'Spring Shoes',d:'Jump much higher and hit down over the block'},
  double:{n:'Double Jump',d:'Press jump again in the air'},
  foam:{n:'Foam Hands',d:'Giant hands that block a wide part of the net'},
  curve:{n:'Curveball',d:'Your spikes bend around the defenders'},
  copies:{n:'Photocopier',d:'Your Star Spike splits into three balls. Only one is real'},
  mat:{n:'Gym Mat',d:'Once a match, a ball that would land on your side bounces back up'},
  skates:{n:'Turbo Sneakers',d:'Run a lot faster'},
  serve:{n:'Rocket Serve',d:'A serve in the green takes off like a rocket'}};

export function newGame(rnd=Math.random,{round=0,teach=false,powers=[]}={}){
  const G={phase:'intro',t:0,wait:0,round,teach,score:0,lives:1,pts:[0,0],events:[],players:[],powers:new Set(powers),offer:[],meter:0,rally:0,best:0,stats:{kills:0,aces:0,blocks:0,digs:0,perfect:0,wins:0},ball:{x:0,y:1,z:5,vx:0,vy:0,vz:0,curve:0,live:false,held:null,kind:'',id:0,cool:0,fakes:[]},touches:0,side:0,last:null,serve:{team:0,who:[0,0],p:0,up:1,on:false},cue:null,mat:0,points:()=>G.score};
  const B=G.ball,ev=(k,o={})=>G.events.push({k,...o}),J=n=>(rnd()-.5)*2*n,sg=t=>t?-1:1;
  const has=k=>G.powers.has(k);
  function people(){const T=G.team=teamAt(G.round),mk=(team,slot,ai,s)=>({id:team*2+slot,team,slot,ai,x:0,y:0,z:0,vx:0,vy:0,vz:0,air:false,jumps:0,tall:1,swing:0,since:0,lock:0,dive:null,down:0,act:'',actT:9,goal:{x:0,z:0},think:0,seen:-1,pick:0,err:0,slip:0,up:0,plan:'',mark:0,...s});
    const mate=mk(0,1,true,{skill:clamp(.52+G.round*.04,0,.85),speed:4.7+G.round*.06,react:.24,power:.86+G.round*.02,block:.45,jump:1.05,tip:.1});
    G.me=mk(0,0,false,{skill:1,speed:5.3,power:1,jump:1.15});G.players=[G.me,mate,...[0,1].map(i=>mk(1,i,true,{skill:T.skill,speed:T.speed*(i?1:.96),react:T.react,power:T.power,block:T.block,jump:T.jump,tip:T.tip,tall:T.tall||1,curve:T.curve,copies:T.copies}))];refit()}
  function refit(){const m=G.me;m.jump=has('spring')?1.75:1.15;m.speed=has('skates')?7:5.3}
  const base=(p,def)=>({x:(p.slot?1:-1)*sg(p.team)*(def?2:1.9),z:sg(p.team)*(def?4.7:4.2)});
  /* ---------- where the ball is going, as far as anyone can see (a curve can't be seen coming) ---------- */
  function when(h,b=B){const d=b.vy*b.vy+2*G_*(b.y-h);return d<0?-1:(b.vy+sq(d))/G_}
  function at(t,b=B){return{x:b.x+b.vx*t,z:b.z+b.vz*t,y:b.y+b.vy*t-.5*G_*t*t}}
  const spot=(h=BR,b=B)=>{const t=when(h,b);return t<0?null:{...at(t,b),t}};
  G.landing=(b=B)=>B.live?spot(BR,b):null;
  const inside=(x,z,m=BR)=>Math.abs(x)<=HW+m&&Math.abs(z)<=HL+m;
  /* sends the ball from where it is to q in T seconds, slower if it would touch the net. y: how high it is when it gets there */
  function send(q,T,o={}){const y=q.y??BR,c=o.curve||0,dx=q.x-B.x,dz=q.z-B.z;for(let i=0;i<60;i++){B.vz=dz/T;B.vy=(y-B.y+.5*G_*T*T)/T;const n=B.vz?-B.z/B.vz:-1;if(o.raw||n<=0||n>=T||at(n).y>=NET+BR+.1)break;T*=1.035}
    B.vx=dx/T-.5*c*T;B.curve=c;B.kind=o.kind||'pass';B.id++;B.cool=.1;B.fakes=[];B.hot=!!o.hot;B.by=o.by||null;B.T=T;B.age=0;
    if(o.copies)for(const s of[-1,1]){const x=clamp(q.x+s*(2.6+rnd()),-HW+.3,HW-.3),z=q.z*(.62+rnd()*.4);B.fakes.push({x:B.x,y:B.y,z:B.z,vx:(x-B.x)/T,vz:(z-B.z)/T,vy:B.vy,curve:0})}
    if(o.copies)G.real=Math.floor(rnd()*3)}
  const lob=(q,top,y)=>sq(Math.max(.02,2*(top-B.y)/G_))+sq(Math.max(.02,2*(top-y)/G_));       // seconds for a ball that rises to top and comes down to y
  /* ---------- touching ---------- */
  const canTouch=p=>G.phase==='rally'&&B.live&&!B.held&&B.cool<=0&&!p.down&&B.z*sg(p.team)>-.3&&G.last!==p&&!(G.side===p.team&&G.touches>=3);
  function count(p){if(G.side!==p.team){G.side=p.team;G.touches=0}G.touches++;G.last=p;G.lastTeam=p.team;G.rally++}
  const attack=(p,k)=>{G.att={p,k,n:G.rally}};
  const other=p=>G.players.find(q=>q.team===p.team&&q!==p);
  const GRADE=q=>q>.8?'perfect':q>.45?'good':'ok';
  function gain(p,g,n=0){if(p.team)return;if(p===G.me&&g==='perfect'){G.stats.perfect++;G.score+=1}if(G.meter<1){G.meter=Math.min(1,G.meter+n+(p===G.me?(g==='perfect'?.16:g==='good'?.07:.02):.03));if(G.meter>=1)ev('ready')}}
  // a touch from the floor: pass, set, or over the net on the third
  function ground(p,q,dive){const s=sg(p.team),hs=hyp(B.vx,B.vz),n=G.side===p.team?G.touches:0,hot=B.hot,by=B.by;count(p);const g=GRADE(q);let kind=n===0?'pass':n===1?'set':'free';if(dive)kind='dig';act(p,dive?'dive':n===0||B.y<1.35?'pass':'set');
    let err=.25+(1-q)*(dive?1:.75)+Math.max(0,hs-(p.ai?10:12))*(p.ai?.17*(1.25-p.skill):.07),wild=false;if(hot&&n===0){if(p.ai?rnd()<.8-p.skill*.35:q<.8){wild=true;p.down=.9;act(p,'fall')}else err+=.6}
    if(n===2){const free=aimOf(p),d=.5+(1-q)*1.1;send({x:clamp(free.x+J(d),-HW-.4,HW+.4),z:free.z+J(d)},1.55,{kind:'free',by:p})}
    else if(wild)send({x:p.x+J(5),z:p.z+s*(1.5+rnd()*3)},.95+rnd()*.3,{kind,by:p,raw:1});
    else if(n===0){const m=other(p),x=clamp(mix(m.x,0,.45)+J(err*1.3),-HW,HW),z=s*clamp(2+J(err),.7,6.5),top=4.3+J(.3)-(dive?.3:0);send({x,z,y:1.9},lob(0,Math.max(top,B.y+.6),1.9),{kind,by:p,raw:1})}
    else{const m=other(p),e=.12+(1-q)*.75,x=clamp((p.ai?mix(m.x,Math.sign(m.x||1)*2,.4):p.aimX?p.aimX*2.6:m.x*.8)+J(e),-3.5,3.5),z=s*clamp(1.15+J(e*.7),.55,3),top=5.1+J(.2)-(1-q)*.5;send({x,z,y:2.7},lob(0,Math.max(top,B.y+.8),2.7),{kind:'set',by:p,raw:1})}
    if(!p.team&&n===0&&(hs>10.5||dive)){G.stats.digs+=p===G.me;gain(p,g,.08)}else gain(p,g);ev('touch',{p,kind,g,hot,dive:!!dive,hs,wild})}
  // where a player wants the ball to go on the other side
  function aimOf(p){const s=-sg(p.team);if(!p.ai)return p.aim?{x:clamp(p.aim.x,-HW+.25,HW-.25),z:clamp(p.aim.z,-HL+.3,-1.7)}:{x:(p.aimX||0)*3.5,z:-(p.aimZ<0?6.9:p.aimZ>0?2.6:5.3)};
    const D=G.players.filter(q=>q.team!==p.team);let best=null;for(const[x,z]of[[-3.4,6.6],[3.4,6.6],[0,6.7],[-3.4,4],[3.4,4],[0,4],[-3,2.3],[3,2.3]]){const d=Math.min(...D.map(q=>hyp(q.x-x,q.z-s*z))),v=d*p.skill+rnd()*4.5*(1.1-p.skill);if(!best||v>best.v)best={v,x,z:s*z}}return best}
  function spike(p,D){p.hitUp=true;const q=clamp(1.18-D/.85),g=GRADE(q),mine=p===G.me,star=!p.team&&mine&&G.meter>=1&&q>.3,a=aimOf(p);count(p);act(p,'spike');const tip=p.ai&&rnd()<p.tip;
    const e=p.ai?(1-p.skill)*1.25+.2:g==='perfect'?.12:g==='good'?.45:1.05,s=-sg(p.team);let x=a.x+J(e),z=a.z+J(e);if(p.ai&&tip){x=clamp(p.x+J(2.6),-3.4,3.4);z=s*(1.6+rnd()*1.2)}
    const sp=(p.ai?13.4+J(1):11.6+q*4.4)*p.power*(star?1.3:1),d=hyp(x-B.x,z-B.z),cv=(p.ai?p.curve:has('curve'))&&!tip?(rnd()<.5?-1:1)*(p.ai?9:12):0;
    send({x,z},tip?.8:d/sp,{kind:tip?'tip':'spike',by:p,hot:star,curve:cv,copies:!tip&&(p.ai?p.copies&&rnd()<.6:star&&has('copies'))});
    attack(p,tip?'tip':'spike');if(star){G.meter=0}else gain(p,g,.04);p.lock=.1;ev('spike',{p,g,star,tip,q,speed:hyp(B.vx,B.vy,B.vz)})}
  function act(p,k){p.act=k;p.actT=0}
  function jump(p){if(p.down||p.dive||p.lock>.2)return;if(!p.air){p.air=true;p.hitUp=false;p.jumps=1;p.vy=sq(2*PG*p.jump);p.y=.001;act(p,'jump');ev('jump',{p})}else if(p===G.me&&has('double')&&p.jumps<2&&p.y>.2){p.jumps=2;p.hitUp=false;p.vy=sq(2*PG*.95);ev('double',{p})}}
  // the hit button of the player, or a computer player that has decided to hit
  function press(p){if(p.down||p.dive||p.lock>0)return;p.swing=p.air?.17:.3;p.since=0;if(p.air){act(p,'swing');return}
    if(!canTouch(p))return;const n=G.side===p.team?G.touches:0,s=spot(n?1.5:.75);if(!s||s.t>.62)return;const d=hyp(s.x-p.x,s.z-p.z);if(d>1.2&&d<3.1&&s.z*sg(p.team)>.35)lunge(p,s)}
  function lunge(p,s){const d=Math.max(.01,hyp(s.x-p.x,s.z-p.z)),l=Math.min(d-.45,2.5),t=clamp(s.t,.16,.5);p.dive={t:0,T:t,vx:(s.x-p.x)/d*l/t,vz:(s.z-p.z)/d*l/t};p.swing=0;act(p,'dive');ev('dive',{p})}
  function contact(p){if(!canTouch(p))return;const s=sg(p.team),dx=B.x-p.x,dz=B.z-p.z,d=hyp(dx,dz);
    if(p.dive){if(d<1.05&&B.y<1.25)ground(p,p.ai?.35+p.skill*.3:.55,true);return}
    if(p.swing<=0)return;
    if(p.air&&p.y>.12){if(p.hitUp)return;const D=hyp(dx,B.y-(p.y+HAND*p.tall),dz+s*.22);if(D<.95){p.swing=0;if(B.y<2.05&&Math.abs(B.z)<.6)return;spike(p,D)}return}
    const n=G.side===p.team?G.touches:0,ideal=n?SET:PASS;if(hyp(dx,dz+s*FRONT)<1.25&&B.y<=ideal+.1&&B.y>.2&&(B.vy<0||B.y<ideal)){const late=B.vy<-.5?clamp((ideal-B.y-.12)/-B.vy,0,.3):0,e=Math.max(p.since-.05,0)+late*1.3;p.swing=0;ground(p,p.ai?clamp(.42+p.skill*.55+J(.2)):clamp(1.05-e*2.6-Math.max(0,hyp(dx,dz+s*FRONT)-.6)*.35))}}
  // where a blocked ball comes down: close behind the spiker, but beside the body and not through it
  function past(q,s){const near=Math.max(.35,q.z*s-B.z*s),z=Math.min(1.3+rnd()*1.7,Math.max(1.2,near*2.8)),d=B.x-q.x;let e=d+J(.3)<0?-1:1;const to=e=>B.x+clamp((e*(.7+rnd()*.25)-d)*z/near,-2.8,2.8);let x=to(e);if(Math.abs(x)>HW-.1)x=to(-e);return{x,z:s*z}}
  // hands over the net
  function block(){if(B.kind!=='spike'&&B.kind!=='tip'&&B.kind!=='free'||!B.by)return;const s=sg(B.by.team);if(B.z*s<-.1||B.z*s>.45)return;for(const p of G.players){if(p.team===B.by.team||!p.air||Math.abs(p.z)>1.25||p.y<.18||p.act==='swing'&&p.actT<.3||p.act==='spike')continue;const wide=p===G.me&&has('foam')?1.15:.6*p.tall,dx=Math.abs(B.x-p.x),top=p.y+(HAND+.28)*p.tall+(p===G.me&&has('foam')?.35:0);if(dx>wide||B.y>top||B.y<p.y+.8)continue;
      const good=dx<wide*.62&&!B.hot&&(p.ai?rnd()<.25+p.skill*.45:true),me=-s;act(p,'block');const was=B.by;B.z=me*.05+s*.12;if(good){B.z=s*.3;send(past(was,s),.42,{kind:'block',by:p,raw:1})}else send({x:clamp(B.x+J(2),-4.6,4.6),z:me*(2.5+rnd()*3)},1.35,{kind:'touch',by:p,raw:1});
      if(good)attack(p,'block');G.touches=0;G.last=null;G.side=good?was.team:p.team;G.lastTeam=p.team;if(p===G.me){if(good)G.stats.blocks++;gain(p,'good',good?.22:.06)}ev('block',{p,good});return}}
  /* ---------- a point ---------- */
  function begin(){const S=G.serve,T=S.team,p=G.players.find(q=>q.team===T&&q.slot===S.who[T]);G.phase='serve';G.touches=0;G.last=null;G.side=T;G.rally=0;G.cue=null;S.by=p;S.on=false;S.p=0;S.up=1;S.toss=0;S.wait=p.ai?1.15:0;B.live=false;B.held=p;B.fakes=[];B.curve=0;B.hot=false;B.kind='';for(const q of G.players){Object.assign(q,{swing:0,lock:0,dive:null,down:0,plan:'',mark:0});const s=sg(q.team);q.home=q===p?{x:s*1.6*(q.slot?1:-1),z:s*(HL+.35)}:q.team===T?{x:s*(q.slot?1:-1)*1.4,z:s*3}:base(q,true)}ev('serving',{p})}
  const toss=m=>{G.serve.m=m;G.serve.toss=TOSS;ev('toss',{p:G.serve.by})};       // the ball goes up, and is hit when it comes down
  function serve(p,m){const s=-sg(p.team),x=p.ai?J(3.3)*(.4+p.skill*.6):p.aim?clamp(p.aim.x,-3.8,3.8):(p.aimX||0)*3.3,green=m>=GREEN[0]&&m<=GREEN[1],rocket=p===G.me&&has('serve')&&green;B.held=null;B.live=true;B.x=p.x+.1*s;B.y=1.84*p.tall;B.z=p.z+s*.27;count(p);G.rally=0;act(p,'serve');
    let z=s*mix(4.6,6.7,clamp(m/.87)),T=mix(1.75,1.12,clamp(m/.87));if(green)T=.98;if(m>GREEN[1]+.05){z=s*mix(HL-.2,HL+2.6,(m-GREEN[1]-.05)/(.95-GREEN[1]));T=1.05}if(p.ai)T=mix(1.7,1.02,p.skill)+J(.08);if(rocket)T=.62;
    send({x:clamp(x+J(green?.15:.4),-HW,HW),z:z+J(.25)},T,{kind:'serve',by:p,hot:rocket,curve:p.ai&&p.curve?J(6):0});G.phase='rally';attack(p,'serve');ev('serve',{p,green,m,rocket})}
  function point(team,why,p){if(G.phase!=='rally')return;G.phase='point';G.wait=1.75;G.pts[team]++;B.fakes=[];const S=G.serve,A=G.att,own=A&&A.p.team===team&&G.rally-A.n<=1&&(why==='in'&&B.by===A.p||B.by&&B.by.team!==team),mine=!!own&&A.p===G.me;let how=why==='in'&&!own?'in':why;if(own)how={serve:'ace',spike:'kill',tip:'kill',block:'block'}[A.k];
    if(team===0){const n=10+G.round*2+(mine?{ace:10,kill:10,block:12}[how]:0);if(mine){G.stats[how+'s']++;if(how==='kill')G.meter=Math.min(1,G.meter+.1)}G.gain=n;G.score+=n}else G.gain=0;const by=own?A.p:B.by;
    if(S.team!==team){S.team=team;S.who[team]^=1}
    for(const q of G.players)q.glad=q.team===team;ev('point',{team,how,mine,x:B.x,z:B.z,n:G.gain,by})}
  function over(){const[a,b]=G.pts,hi=Math.max(a,b);return hi>=WIN&&(Math.abs(a-b)>=2||hi>=CAP)}
  function after(){if(!over())return begin();const won=G.pts[0]>G.pts[1];if(won){const n=40+G.round*15+(G.pts[0]-G.pts[1])*5;G.score+=n;G.stats.wins++;G.phase='won';G.wait=2.4;ev('won',{n})}else if(G.lives>0){G.lives--;G.phase='lost';G.wait=2.6;ev('lost')}else{G.phase='over';ev('over')}}
  function match(){G.pts=[0,0];people();G.mat=has('mat')?1:0;G.serve.team=0;G.serve.who=[0,0];for(const p of G.players){const b=base(p,true);p.x=b.x;p.z=b.z;p.goal=b}begin();G.phase='intro';G.wait=2;ev('match',{team:G.team})}
  G.start=match;
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return;G.powers.add(k);G.round++;ev('power',{power:k});match()};
  /* ---------- the computer players ---------- */
  function takers(){// who goes for the ball: settled once for every flight
    if(!B.live||G.phase!=='rally')return;if(G.flight===B.id)return;G.flight=B.id;G.taker=null;const L=spot(1);if(!L)return;const t=L.z>0?0:1,l=G.players.filter(p=>p.team===t),n=G.side===t?G.touches:0;if(n>=3)return;
    if(n&&G.last&&G.last.team===t)G.taker=other(G.last);else{const d=l.map(p=>hyp(p.x-L.x,p.z-L.z)-(p.ai?0:.35)+(p.down?3:0));G.taker=l[d[0]<=d[1]?0:1]}
    const X=spot(BR);G.out=X&&!inside(X.x,X.z,.05)&&n===0&&B.kind!=='touch'&&B.kind!=='block'}
  function brain(p,dt){const s=sg(p.team),mineSide=G.side===p.team,n=mineSide?G.touches:0,L=G.landing(),here=L&&L.z*s>0;p.think-=dt;
    if(p.seen!==B.id){p.seen=B.id;p.think=B.by&&B.by.team===p.team?.06:p.react*(.75+rnd()*.5);p.err=(1-p.skill)*.55;p.ex=J(p.err);p.ez=J(p.err);p.pick=B.fakes.length&&rnd()<.62?1+Math.floor(rnd()*2):0;p.jit=J(.085*(1.2-p.skill));p.goUp=undefined;p.out=G.out&&rnd()<.35+p.skill*.6}
    if(p.think>0&&!p.air)return;
    if(p.air&&p.plan==='attack'){   // up in the air: meet the ball
      const q=at(.1),v=(d,k)=>clamp(d*7,-3,3)*k;p.vx=mix(p.vx,v(q.x-p.x,1),dt*8);p.vz=mix(p.vz,v(q.z+s*.22-p.z,1),dt*8);const D=hyp(B.x-p.x,B.y-(p.y+HAND*p.tall),B.z-p.z+s*.22),N=at(DT),D2=hyp(N.x-p.x,N.y-(p.y+p.vy*DT+HAND*p.tall),N.z-p.z+s*.22);if(p.swing<=0&&(D<.34||D<.8&&D2>D))press(p);return}
    if(G.taker===p&&here&&canTouchSoon(p)){
      if(p.out){p.goal={x:p.x,z:p.z};return}
      if(n===2||n===1&&rnd2(p)<.12*p.skill&&Math.abs(L.z)<3){const reach=HAND*p.tall+p.jump*.96,a=spot(reach);if(a&&Math.abs(a.z)<4.5){const ta=sq(2*p.jump/PG),X=a.x+p.ex*.4,Z=a.z+s*.24+p.ez*.3;const d=hyp(X-p.x,Z-p.z),run=d/p.speed+.12;p.goal=a.t>Math.max(run+.25,ta+.42)?{x:X,z:Z+s*1.5}:{x:X,z:Z};p.plan='attack';if(!p.air&&a.t<=ta+p.jit&&d<1.3)jump(p);return}}
      const f=B.fakes[p.pick-1],h=n?SET:PASS,a=spot(h,f||B)||L;p.goal={x:a.x+p.ex*(n?.5:1),z:clampSide(a.z+p.ez*(n?.5:1)+s*FRONT,s)};p.plan='take';if(p.air)return;const d=hyp(B.x-p.x,B.z-p.z+s*FRONT);if(d<1.15&&B.y<h+.45&&B.vy<2)press(p);
      else if(a.t<.42&&n<2){const D=hyp(a.x-p.x,a.z-p.z+s*FRONT);if(D>1.15+p.speed*a.t*.75&&D<2.7){if(p.goUp===undefined)p.goUp=rnd()<.25+p.skill*.6;if(p.goUp&&a.t<.34)lunge(p,{...a,t:Math.max(a.t,.16)})}}return}
    if(p.air)return;p.plan='';
    if(mineSide||here){const m=other(p),t=G.touches;   // ours: be where the next ball will come
      if(!mineSide||t===0)p.goal={x:clamp(m.x*.35,-2,2),z:s*2.1};else if(t===1&&G.last===p)p.goal={x:clamp(p.x,-3.2,3.2)*.9||1.8,z:s*3.3};else p.goal={x:clamp(B.x*.4+(p.x>B.x?1:-1),-3,3),z:s*3.4};return}
    // theirs: defend, and one goes to the net when they are about to attack
    const m=other(p),att=G.touches===2&&B.kind==='set',a=att&&spot(2.85);let up=false;if(p.wall!==B.id){p.wall=B.id;p.isUp=att&&rnd()<p.block&&(p.team===0?(Math.abs(G.me.z)>2.6||Math.abs(G.me.x-B.x)>3):Math.abs(p.x-(a?a.x:0))<=Math.abs(m.x-(a?a.x:0)))}
    up=p.isUp&&(p.air||p.team===1||G.me.z>2.3||Math.abs(G.me.x-(a?a.x:9))>2.2);if(up&&a){p.plan='block';p.goal={x:clamp(a.x+p.ex*.5,-3.9,3.9),z:s*.62};const ta=sq(2*p.jump/PG);if(a.t<ta*.82+.03+p.jit*.8&&Math.abs(p.z)<1.3&&Math.abs(p.x-a.x)<1.2){jump(p);act(p,'block')}return}
    const mUp=m.ai?m.isUp&&m.wall===B.id:Math.abs(m.z)<2.2;p.goal=att||B.kind==='free'?mUp?{x:clamp(B.x*-.25,-1.6,1.6),z:s*5}:{x:(p.slot?1:-1)*s*1.95,z:s*(4.9-p.skill*.3)}:mUp&&!m.ai?{x:-m.x*.4,z:s*4.9}:base(p,true)}
  const rnd2=p=>{if(p.dice!==B.id){p.dice=B.id;p.roll=rnd()}return p.roll},canTouchSoon=p=>G.last!==p&&!p.down&&!(G.side===p.team&&G.touches>=3),clampSide=(z,s)=>s>0?Math.max(.6,z):Math.min(-.6,z);
  function walk(p,dx,dz,sp,dt){const a=p.air?5:34,tx=dx*sp,tz=dz*sp,ex=tx-p.vx,ez=tz-p.vz,d=hyp(ex,ez),k=d?Math.min(1,a*dt/d):0;if(p.air&&!dx&&!dz)return;p.vx+=ex*k;p.vz+=ez*k}
  function toward(p,g,dt,sp=p.speed){const dx=g.x-p.x,dz=g.z-p.z,d=hyp(dx,dz);if(d<.05)return walk(p,0,0,0,dt);walk(p,dx/d,dz/d,Math.min(sp,Math.max(.35,sq(2*11*d))),dt)}
  function body(p,dt){const s=sg(p.team);p.actT+=dt;p.lock=Math.max(0,p.lock-dt);if(p.swing>0){p.swing-=dt;p.since+=dt;if(p.swing<=0&&!p.air&&!p.dive&&!p.ai&&G.phase==='rally')p.lock=.12}
    if(p.down>0&&(p.down-=dt)<=0)p.down=0;
    if(p.dive){const d=p.dive;d.t+=dt;const k=d.t<d.T+.05?1:Math.max(0,1-(d.t-d.T-.05)*5);p.vx=d.vx*k;p.vz=d.vz*k;if(d.t>d.T+.5){p.dive=null;p.lock=.12;act(p,'rise')}}
    if(p.air){p.vy-=PG*dt;p.y+=p.vy*dt;if(p.y<=0&&p.vy<0){p.y=0;p.vy=0;p.air=false;p.jumps=0;p.vx*=.45;p.vz*=.45;p.lock=Math.max(p.lock,.07);act(p,'land');ev('land',{p})}}
    if(p.down)p.vx=p.vz=0;
    p.x=clamp(p.x+p.vx*dt,-COURT.side+.5,COURT.side-.5);p.z+=p.vz*dt;const near=.46;if(p.z*s<near){p.z=near*s;if(p.vz*s<0)p.vz=0}p.z=clamp(p.z,-COURT.wall+.6,COURT.wall-.6)}
  function apart(){for(const t of[0,1]){const[a,b]=G.players.filter(p=>p.team===t),dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01;if(d<.75&&!a.dive&&!b.dive){const k=(.75-d)/d*.5,w=a===G.me?.25:1;a.x-=dx*k*w;a.z-=dz*k*w;b.x+=dx*k*(2-w);b.z+=dz*k*(2-w)}}}
  function cue(){G.cue=null;if(G.phase!=='rally'||!B.live||G.taker!==G.me||G.last===G.me)return;const L=G.landing();if(!L||L.z<0)return;const n=G.side===0?G.touches:0;if(n===2||n===1&&B.kind==='pass'){const h=HAND+G.me.jump*.95,a=spot(h),t=sq(2*G.me.jump/PG);if(a&&a.z<4.2){if(n===2)return void(G.cue={k:'jump',x:a.x,z:a.z+.24,t:a.t-t,out:false})}}const a=spot(n?SET:PASS)||L;G.cue={k:n===2?'over':n?'set':'pass',x:a.x,z:Math.max(.5,a.z+FRONT),t:a.t,out:!!G.out&&!inside(L.x,L.z,.05)}}
  function fly(dt){B.cool=Math.max(0,B.cool-dt);B.age+=dt;const z0=B.z;for(const f of[B,...B.fakes]){f.vx+=f.curve*dt;f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt-.5*G_*dt*dt;f.vy-=G_*dt}
    // the net: under the tape it stops the ball, on the tape it may roll over
    if(z0*B.z<=0&&z0!==0&&Math.abs(B.x)<HW+.9&&B.y<NET+BR*.7){const s=Math.sign(z0);if(B.y>NET-.06){B.vz*=.35;B.vy=Math.max(B.vy,1.3);B.z=-s*.04}else{B.z=s*(BR+.02);B.vz*=-.12;B.vx*=.3;B.vy=Math.min(B.vy*.3,0)}B.curve=0;B.kind='net';B.hot=false;B.fakes=[];B.id++;ev('net')}
    if(G.phase==='rally')block();
    const wall=COURT.wall-BR,side=COURT.side+2;if(Math.abs(B.z)>wall){B.z=Math.sign(B.z)*wall;B.vz*=-.45;B.curve=0;ev('wall')}if(Math.abs(B.x)>side){B.x=Math.sign(B.x)*side;B.vx*=-.45;B.curve=0;ev('wall')}
    if(B.y<BR){const ok=inside(B.x,B.z),t=B.z>0?0:1;if(G.phase==='rally'){if(ok&&t===0&&G.mat>0&&B.kind!=='net'){G.mat--;B.y=BR;send({x:B.x*.6,z:clamp(B.z*.6,1.2,4),y:1.9},1.5,{kind:'mat',raw:1});G.touches=0;G.side=0;G.last=null;ev('mat',{x:B.x,z:B.z});return}
        const by=G.lastTeam;ev('bounce',{x:B.x,z:B.z,v:-B.vy,hot:B.hot});if(ok)point(t^1,B.kind==='net'?'net':'in');else point(by^1,'out')}else if(B.vy<-1.6)ev('bounce',{x:B.x,z:B.z,v:-B.vy});
      B.y=BR;B.vy=Math.abs(B.vy)*.62;if(B.vy<.7)B.vy=0;B.vx*=.8;B.vz*=.8;B.curve=0}}
  /* ---------- one step ---------- */
  G.step=(dt,I)=>{G.t+=dt;const me=G.me,ph=G.phase;if(ph==='over'||ph==='pick')return;
    me.aimX=I.mx||0;me.aimZ=I.mz||0;me.aim=I.aim||null;
    if(ph==='intro'||ph==='point'||ph==='won'||ph==='lost'){G.wait-=dt;if(G.wait<=0){if(ph==='intro'){G.phase='serve';ev('ready2')}else if(ph==='point')after();else if(ph==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));if(!l.length){G.round++;match()}else{for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}return}else match()}}
    const serving=G.phase==='serve'||G.phase==='intro',S=G.serve;takers();
    for(const p of G.players){if(p.down||p.dive){body(p,dt);continue}
      if(serving){const by=S.by===p;if(p.ai||by||G.phase==='intro')toward(p,p.home,dt,p.speed*.8);else control(p,I,dt)}
      else if(G.phase==='rally'){if(p.ai){brain(p,dt);if(!p.air)toward(p,p.goal,dt)}else control(p,I,dt)}
      else if(!p.air)walk(p,0,0,0,dt);
      if(!p.ai&&!serving){if(I.jump)jump(p);if(I.hit)press(p)}else if(!p.ai&&serving&&S.by!==p&&I.jump)jump(p);
      body(p,dt);if(G.phase==='rally')contact(p)}
    apart();
    if(G.phase==='serve'){const p=S.by,home=hyp(p.x-p.home.x,p.z-p.home.z)<.25;if(S.toss>0){S.toss-=dt;if(S.toss<=0)serve(p,S.m)}else if(p.ai){if(home&&(S.wait-=dt)<=0)toss(.75)}
      else{if(!S.on&&I.hold&&home){S.on=true;S.p=0;S.up=1;ev('charge')}else if(S.on&&!I.hold){S.on=false;toss(S.p)}else if(S.on){S.p+=S.up*dt/1.05;if(S.p>=1){S.p=1;S.up=-1}else if(S.p<=0){S.p=0;S.up=1}}}}
    if(B.held){const p=B.held,s=-sg(p.team);B.x=p.x+.3*s;B.y=p.y+1.05*p.tall;B.z=p.z+s*.32;B.vx=B.vy=B.vz=0}else fly(dt);cue()};
  function control(p,I,dt){let x=I.mx||0,z=I.mz||0;const m=hyp(x,z);if(m>1){x/=m;z/=m}const c=G.cue;if(m>.12){walk(p,x,z,p.speed*(p.air?.55:1),dt);return}
    // standing close to the right place without pressing anything: a small step does the rest
    if(c&&!c.out&&hyp(c.x-p.x,c.z-p.z)<.95&&!p.lock){if(p.air){p.vx+=(c.x-p.x)*dt*5;p.vz+=(c.z-p.z)*dt*5}else toward(p,c,dt,2.6)}else walk(p,0,0,0,dt)}
  return G}
