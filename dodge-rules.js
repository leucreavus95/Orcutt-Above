/* The rules of Dodgeball Duel: the ring, the balls that hunt, the rivals, points and powers. No drawing here, so tools/dodge can play it without a screen.
   Metres and seconds. The ring is a circle around 0,0. A ball always hunts one student. Swat it with the lunch tray and it hunts somebody else, faster than before; miss it and you are out.
   Everything moves in steps of 1/60 s. What the player does comes in as {mx,mz,swat,dash,aim}: swat and dash are true for one step, aim is a place on the floor or null. */
export const DOWN=1.35,HITS=.56;   // how long somebody lies there, and how far from the middle of a chest a ball stops
export const RING=6.2,BR=.2,CHEST=.98,REACH=1.3,BODY=.42,SWING=.2,TIRED=.5,FAST=46,LIVES=3,HANG=2.7;   // reach: how near the ball must be for the tray. swing: how long a swat lasts. tired: the pause after one that hit nothing
export const PERFECT=.13,DASH={v:11.5,T:.2,cool:3.2};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const NAMES=['You','Maya','Leo','Priya','Theo','Zoe'];
export const TWISTS={
  curve:{n:'Curveballs',d:'Every ball swings out wide before it comes'},
  two:{n:'Two balls',d:'Watch both, and swat the right one first'},
  sneaky:{n:'Sneaky ball',d:'It slows down in the air, then darts'},
  dark:{n:'Lights off',d:'Only the ball glows'}};
export const BOSSES=[{n:'The Captain',d:'One on one. Three hits to win',tall:1.12},{n:'Coach Whistle',d:'One on one, and every throw is a curveball',tall:1.16,twist:'curve'},{n:'The Principal',d:'One on one, with two balls',tall:1.2,twist:'two'}];
/* comfort: the ball speed at which a rival misses half of the time */
export function roundAt(n){const k=Math.floor(n/4),duel=n%4===3,boss=duel?BOSSES[k%3]:null,twist=duel?boss.twist||'':n<2?'':['curve','two','sneaky','dark'][(n-(n>3?1:0)-(n>7?1:0)-(n>11?1:0)-2+400)%4];
  return{n,duel,boss,twist,rivals:duel?1:Math.min(5,3+n),comfort:duel?32+k*6:26+Math.min(n,14)*2.4,spread:duel?0:5,v0:12+Math.min(n,14)*.9,focus:1.25+Math.min(n,10)*.12,dodge:n<2?0:Math.min(.5,.1+n*.04)}}
export const POWERS={
  big:{n:'Party Tray',d:'A bigger tray that reaches farther'},
  wrists:{n:'Quick Wrists',d:'After a miss you can swat again much sooner'},
  trick:{n:'Trick Shot',d:'Your balls swing around, and rivals miss them more'},
  shoes:{n:'Turbo Sneakers',d:'Run and dash faster'},
  twodash:{n:'Double Dash',d:'Two dashes in a row before you need a rest'},
  decoy:{n:'Cardboard Copy',d:'A dash leaves a cardboard you behind. The ball falls for it'},
  bubble:{n:'Bubble Wrap',d:'Once a round, a ball bounces off you'},
  watch:{n:'Stopwatch',d:'Time slows down when a fast ball is about to reach you'},
  spice:{n:'Hot Sauce',d:'The Fire Swat fills up twice as fast'},
  copies:{n:'Photocopier',d:'Your Fire Swat sends out a second ball'},
  juice:{n:'Juice Box',d:'Get one heart back'}};

export function newGame(rnd=Math.random,{round=0,powers=[],lives=LIVES}={}){
  const G={phase:'intro',t:0,wait:0,round,lives,score:0,events:[],men:[],balls:[],decoy:null,powers:new Set(powers),offer:[],meter:0,sight:null,cue:null,slow:false,count:0,top:0,stats:{wins:0,swats:0,perfect:0,outs:0,dodges:0,best:0},points:()=>G.score};
  const ev=(k,o={})=>G.events.push({k,...o}),J=n=>(rnd()-.5)*2*n,has=k=>G.powers.has(k),alive=()=>G.men.filter(p=>!p.out);G.alive=alive;
  const reach=p=>REACH*(p===G.me&&has('big')?1.35:1)*(p.tall>1.05?1.1:1);G.reach=reach;
  function people(){const R=G.R=roundAt(G.round),n=R.rivals+1;G.men=[];for(let i=0;i<n;i++){const a=PI/2-i/n*PI*2;G.men.push({id:i,x:Math.cos(a)*4.3,z:Math.sin(a)*4.3,vx:0,vz:0,tall:i&&R.boss?R.boss.tall:1,name:i&&R.boss?R.boss.n:NAMES[i],hp:i&&R.duel?3:1,out:false,down:0,swing:0,cool:0,act:'',actT:9,dash:0,dx:0,dz:0,rest:[0,0],comfort:R.comfort+(n>2?(i-1)/(n-2)*2-1:0)*R.spread,speed:i?3+rnd()*.7:has('shoes')?6.8:5.2,goal:null,think:rnd(),plan:null,safe:0,bubble:!i&&has('bubble')})}G.me=G.men[0];G.sight=null;G.decoy=null}
  /* ---------- the balls ---------- */
  const newBall=(wait,o={})=>({x:0,y:HANG,z:0,dx:0,dy:0,dz:1,v:G.R.v0,rush:1,target:null,by:null,age:0,wait,hot:false,trick:0,straight:0,flight:0,id:++ids,n:0,...o});let ids=0;
  const far=(b,p)=>hyp(p.x-b.x,CHEST*p.tall-b.y,p.z-b.z),speed=b=>b.v*b.rush;G.speed=speed;
  // how fast it goes right now, and its turn toward x,y,z during dt
  function pace(b,dt){let v=speed(b);if(b.sneak&&b.age>b.sneak){b.held+=dt;v*=b.held<.45?.22:b.held<.6?1:1.25;if(b.held>.9)b.sneak=0}return v}
  function steer(b,x,y,z,v,dt){x-=b.x;y-=b.y;z-=b.z;const d=hyp(x,y,z)||1,a=Math.acos(clamp((x*b.dx+y*b.dy+z*b.dz)/d,-1,1)),r=Math.max(.35,(b.trick||G.R.twist==='curve'?2.9:2.3)-b.age*2.2),w=v/r*dt;if(a<=w||a<1e-4){b.dx=x/d;b.dy=y/d;b.dz=z/d;return}
    const k=w/a,s=Math.sin(a);if(s<1e-3)b.dx+=.05;else{const A=Math.sin((1-k)*a)/s,B=Math.sin(k*a)/s;b.dx=b.dx*A+x/d*B;b.dy=b.dy*A+y/d*B;b.dz=b.dz*A+z/d*B}const n=hyp(b.dx,b.dy,b.dz);b.dx/=n;b.dy/=n;b.dz/=n}
  // how long until it hits somebody who stays there: its way is flown ahead
  // how far along its way, at most s, a ball meets a body that is x,y,z away: at the front of it, not in the middle. -1: it doesn't
  function meet(b,x,y,z,p,s){const t=Math.max(0,x*b.dx+y*b.dy+z*b.dz),m=hyp(x-b.dx*t,y-b.dy*t,z-b.dz*t),h=HITS*p.tall;if(m>=BODY)return -1;const e=Math.max(0,t-Math.sqrt(h*h-m*m));return e<=s?e:-1}
  const ghost={};function when(b,p){if(b.wait>0)return 9;Object.assign(ghost,b);const g=ghost,y=CHEST*p.tall,h=1/60;for(let i=0;i<150;i++){g.age+=h;const v=pace(g,h);if(g.straight>0)g.straight-=h;else steer(g,p.x,y,p.z,v,h);const s=v*h,x=p.x-g.x,q=y-g.y,z=p.z-g.z;if(g.straight<=0){const e=meet(g,x,q,z,p,s);if(e>=0)return i*h+e/v}g.x+=g.dx*s;g.y+=g.dy*s;g.z+=g.dz*s}return 2.5}G.when=when;
  // sends a ball after somebody. bend: how far it starts off to the side, in radians
  // a ball that was just swatted leaves away from the one who swatted it, also when it has to go to somebody behind them
  function away(b){const p=b.by;if(!p)return;const x=b.x-p.x,z=b.z-p.z,d=hyp(x,z);if(d>.8*p.tall||d<.01)return;const k=(b.dx*x+b.dz*z)/d;if(k>=.3)return;b.dx+=(.3-k)*x/d;b.dz+=(.3-k)*z/d;const n=hyp(b.dx,b.dy,b.dz);b.dx/=n;b.dy/=n;b.dz/=n}
  function send(b,p,o={}){const a=Math.atan2(p.x-b.x,p.z-b.z),R=G.R,c=(o.bend??.35)*(rnd()<.5?-1:1)*(.55+rnd()*.45)+(R.twist==='curve'?(rnd()<.5?-1:1)*.75:0),up=.08+rnd()*.3;b.dx=Math.sin(a+c)*Math.cos(up);b.dz=Math.cos(a+c)*Math.cos(up);b.dy=Math.sin(up);away(b);b.target=p;b.age=0;b.sure=null;b.id=++ids;b.straight=0;b.sneak=R.twist==='sneaky'&&rnd()<.6?.12+rnd()*.25:0;b.held=0;
    // from close by it first swings away, so there is always a moment to see it coming
    const least=clamp(.8-speed(b)*.0145-G.round*.012,Math.max(.19,.3-G.round*.014),.62),sd=wrap(Math.atan2(b.dx,b.dz)-a)<0?-1:1,other=G.balls.find(c=>c!==b&&c.target===p&&!c.wait),busy=other?when(other,p):0;for(let i=1;i<9&&((b.flight=when(b,p))<least||busy&&Math.abs(b.flight-busy)<.42);i++){const e=a+sd*Math.min(2.3,c*sd+i*.3);b.dx=Math.sin(e)*Math.cos(up);b.dz=Math.cos(e)*Math.cos(up);b.dy=Math.sin(up);away(b);if(i>2)b.straight=(i-2)*.05}plan(p,b);if(p===G.me)ev('hunt',{b})}
  function choose(p,b){let l=alive().filter(q=>q!==p);if(!l.length)return null;if(G.balls.length>1){const f=l.filter(q=>!G.balls.some(c=>c!==b&&c.target===q&&!c.wait));if(f.length)l=f}      // two balls hunt two different students while they can
    const w=l.map(q=>(q===G.me?G.R.focus:1)*(p&&p.last===q?.55:1));let r=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<l.length;i++)if((r-=w[i])<=0)return l[i];return l[l.length-1]}
  // a rival decides when the ball is sent whether this one is too much
  function plan(p,b){if(p===G.me)return;const v=speed(b)+Math.max(0,.5-b.flight)*14+(b.hot?8:0)+(b.trick?3.5:0)+(G.R.twist==='sneaky'?1:0),miss=.02+.96/(1+Math.exp(-(v-p.comfort)/2.9));p.plans??=new Map();p.plans.set(b,rnd()<miss?rnd()<G.R.dodge&&p.rest[0]<=0?{k:'dodge',t:.17}:rnd()<.55?{k:'swat',t:.34+rnd()*.12}:{k:'none',t:0}:{k:'swat',t:.05+rnd()*.13})}
  function swatted(b,p){const me=p===G.me,t=me?p.at:.5,perfect=me&&t<PERFECT,fire=me&&G.meter>=1,q=me?G.sight&&!G.sight.out?G.sight:choose(p,b):choose(p,b);p.swing=0;p.cool=.05;p.last=q;p.act='hit';p.actT=0;
    const d=hyp(b.x-p.x,b.z-p.z)||1,h=.62*p.tall;p.from=Math.atan2(b.x-p.x,b.z-p.z);b.x=p.x+(b.x-p.x)/d*h;b.z=p.z+(b.z-p.z)/d*h;b.y=CHEST*p.tall;b.v=Math.min(FAST,b.v*1.055+.6+(perfect?.8:0));b.by=p;b.hot=fire;b.rush=fire?1.3:1;b.trick=me&&(fire||has('trick'))?1:0;b.n++;G.top=Math.max(G.top,b.v);G.stats.best=Math.max(G.stats.best,b.v);if(!q)return;p.face=Math.atan2(q.x-p.x,q.z-p.z);
    if(me){G.stats.swats++;G.score+=perfect?5:2;if(perfect)G.stats.perfect++;if(fire)G.meter=0;else{const m=G.meter;G.meter=Math.min(1,m+(perfect?.2:.08)*(has('spice')?2:1));if(m<1&&G.meter>=1)ev('ready')}}
    send(b,q,{bend:b.trick?1.15:.35});ev('swat',{p,b,perfect,fire,to:q});
    if(fire&&has('copies')){const l=alive().filter(r=>r!==p&&r!==q),r=l.length?l[Math.floor(rnd()*l.length)]:q,c=newBall(0,{x:b.x,y:b.y,z:b.z,v:b.v,by:p,hot:true,rush:1.15,trick:1,once:true});G.balls.push(c);send(c,r,{bend:1.3})}}
  function hit(b,p){const by=b.by,mine=by===G.me&&p!==G.me;
    if(p.bubble){p.bubble=false;p.safe=.5;const q=choose(p);b.by=p;ev('bubble',{p,b});if(q){b.x=p.x+(b.x-p.x)*1.6;b.z=p.z+(b.z-p.z)*1.6;send(b,q)}return}
    p.hp--;p.swing=0;p.dash=0;p.act='fall';p.actT=0;p.fx=b.dx;p.fz=b.dz;p.down=DOWN;p.vx=b.dx*3.2;p.vz=b.dz*3.2;p.safe=DOWN+.35;const out=p.hp<=0;if(out)p.out=true;ev('out',{p,by,b:{x:b.x,y:b.y,z:b.z,hot:b.hot},mine,out,left:alive().length});
    if(p!==G.me){if(mine){G.score+=15;if(out)G.stats.outs++}else if(!G.me.out)G.score+=5}
    // it goes back to the middle and starts again, a bit faster than the first time
    if(b.once)b.gone=true;else Object.assign(b,{fromX:b.x,fromY:b.y,fromZ:b.z,wait:1.5,back:1.5,target:null,by:null,v:G.R.v0+(b.v-G.R.v0)*.35,rush:1,hot:false,trick:0,age:0});
    for(const c of G.balls)if(c!==b&&c.target===p){if(c.once||alive().length<2){c.once?c.gone=true:c.target=null;continue}const q=c.by&&!c.by.out&&c.by!==G.me?choose(p):choose(c.by&&!c.by.out?c.by:p);if(q)send(c,q)}
    if(p===G.me){G.lives--;G.phase='lost';G.wait=2.3;ev('lost',{left:alive().length+1})}
    else if(alive().length<2){G.phase='won';G.wait=2.6;G.stats.wins++;const n=40+G.round*15+(G.R.duel?40:0);G.score+=n;ev('won',{n})}}
  function fly(b,dt){if(b.wait>0){b.wait-=dt;if(b.back){const k=clamp(1-(b.wait-.45)/(b.back-.45)),j=clamp((k-.12)/.88),e=j*j*(3-2*j),u=1-(1-k)**2.4;b.x=b.fromX*(1-e);b.z=b.fromZ*(1-e);b.y=b.fromY*(1-u)+HANG*u+Math.sin(k*PI)*.4}/* up first, then over whoever fell */if(b.wait<=0){b.wait=0;b.back=0;const l=alive();let q=choose(null,b);if(G.round===0&&!b.n&&q===G.me)q=l[1];b.n++;send(b,q);ev('launch',{b})}return}
    let p=b.target;if(!p)return;b.age+=dt;const D=G.decoy&&p===G.me&&G.decoy.t>0?G.decoy:null,tx=D?D.x:p.x,tz=D?D.z:p.z,ty=CHEST*p.tall;
    const v=pace(b,dt);b.now=v;if(b.straight>0)b.straight-=dt;else steer(b,tx,ty,tz,v,dt);
    const s=v*dt,qx=tx-b.x,qy=ty-b.y,qz=tz-b.z,along=clamp(qx*b.dx+qy*b.dy+qz*b.dz,0,s),near=hyp(qx-b.dx*along,qy-b.dy*along,qz-b.dz*along);
    if(D){if(near<BODY+.1){G.decoy=null;b.x+=b.dx*along;b.z+=b.dz*along;b.by=p;b.n++;ev('fooled',{x:D.x,z:D.z,b});G.score+=3;const q=choose(p);if(q)send(b,q);return}}
    else if((b.sure===p||p.swing>0&&near<reach(p))&&p.dash<=0&&!p.out){b.sure=p;b.straight=0;p.swing=Math.max(p.swing,.05);const h=.62*p.tall,q=hyp(qx,qy,qz);if(near<h||q<h){const e=clamp(q-h,0,s);b.x+=b.dx*e;b.y+=b.dy*e;b.z+=b.dz*e;b.sure=null;return swatted(b,p)}}
    else if(p.dash>0){if(near<1.5&&!p.missed){p.missed=true;b.straight=.16+2.4/v;b.age=0;if(p===G.me){G.stats.dodges++;G.score+=3}ev('dodge',{p,b})}}
    else if(p.safe<=0&&b.straight<=0){const e=meet(b,qx,qy,qz,p,s);if(e>=0){b.x+=b.dx*e;b.y+=b.dy*e;b.z+=b.dz*e;return hit(b,p)}}
    b.x+=b.dx*s;b.y+=b.dy*s;b.z+=b.dz*s;
    // it goes around everybody else, never through them
    for(const q of G.men)if(q!==p&&q.down<=0&&b.y<2.15*q.tall){const x=b.x-q.x,z=b.z-q.z,d=hyp(x,z)||.01,m=(q===b.by?.6:.68)*q.tall;if(d<m){const k=(m-d)/d*(q===b.by?1:Math.min(1,dt*28));b.x+=x*k;b.z+=z*k}}
    if(b.y<BR){b.y=BR;b.dy=Math.abs(b.dy)*.7}if(b.y>4)b.dy=Math.min(b.dy,0);
    if(Math.abs(b.x)>9.9){b.x=Math.sign(b.x)*9.9;b.dx*=-1;b.straight=0;ev('wall',{b})}if(b.z<-11||b.z>12){b.z=clamp(b.z,-11,12);b.dz*=-1;b.straight=0;ev('wall',{b})}}
  /* ---------- the students ---------- */
  function press(p){if(p.out||p.down>0||p.cool>0||p.swing>0||p.dash>0)return false;p.swing=SWING;p.act='swing';p.actT=0;p.at=Math.min(9,...G.balls.filter(b=>b.target===p).map(b=>when(b,p)));ev('press',{p});return true}
  function dash(p,x,z){const two=p===G.me&&has('twodash'),i=p.rest[0]<=0?0:two&&p.rest[1]<=0?1:-1;if(i<0||p.out||p.down>0||p.dash>0||p.swing>0)return;const d=hyp(x,z);if(d<.1){const b=G.balls.find(b=>b.target===p&&!b.wait);if(b){x=-b.dz;z=b.dx;if((p.x+x*2)**2+(p.z+z*2)**2>(p.x-x*2)**2+(p.z-z*2)**2){x=-x;z=-z}}else{x=0;z=p.z>0?-1:1}}const n=hyp(x,z)||1;
    if(p===G.me&&has('decoy')&&!G.decoy&&!(G.decoyRest>0)){G.decoy={x:p.x,z:p.z,t:2.2,yaw:p.yaw||0};G.decoyRest=8;ev('decoy',{x:p.x,z:p.z})}
    p.dash=DASH.T;p.missed=false;p.dx=x/n;p.dz=z/n;p.rest[i]=DASH.cool;p.act='dash';p.actT=0;ev('dash',{p})}
  function walk(p,x,z,sp,dt){const a=30,ex=x*sp-p.vx,ez=z*sp-p.vz,d=hyp(ex,ez),k=d?Math.min(1,a*dt/d):0;p.vx+=ex*k;p.vz+=ez*k}
  function brain(p,dt){const hunts=G.balls.filter(b=>b.target===p&&!b.wait).sort((a,b)=>when(a,p)-when(b,p)),b=hunts[0];p.think-=dt;
    if(b&&p.plans){const q=p.plans.get(b);if(q&&q.k!=='none'&&when(b,p)<=q.t){if(q.k==='swat'){if(press(p)&&q.t>.3)p.plans.set(b,{k:'none',t:0})}else{const s=rnd()<.5?-1:1;dash(p,-b.dz*s,b.dx*s);p.plans.set(b,{k:'swat',t:.05+rnd()*.13})}}}
    if(!p.goal||p.think<=0||hyp(p.goal.x-p.x,p.goal.z-p.z)<.2){p.think=1+rnd()*1.8;let best=null;for(let i=0;i<5;i++){const a=rnd()*PI*2,r=2.2+rnd()*3.4,x=Math.cos(a)*r,z=Math.sin(a)*r,m=Math.min(...alive().filter(q=>q!==p).map(q=>hyp(q.x-x,q.z-z)))-hyp(x-p.x,z-p.z)*.25;if(!best||m>best.m)best={m,x,z}}p.goal=best;p.pace=rnd()<.3?0:.45+rnd()*.55}
    const m=G.me;if(!m.out&&hyp(p.x-m.x,p.z-m.z)<2.3&&p.pace<.5){const e=hyp(p.x-m.x,p.z-m.z)||1;p.goal={x:p.x+(p.x-m.x)/e*1.6,z:p.z+(p.z-m.z)/e*1.6};p.pace=.7;if(hyp(p.goal.x,p.goal.z)>5.6)p.goal={x:-p.goal.z*.7,z:p.goal.x*.7}}
    const near=b&&when(b,p)<.45,dx=p.goal.x-p.x,dz=p.goal.z-p.z,d=hyp(dx,dz)||1;if(near||p.pace===0)walk(p,0,0,0,dt);else walk(p,dx/d,dz/d,Math.min(p.speed*p.pace,Math.max(.4,Math.sqrt(16*d))),dt)}
  function body(p,dt){p.actT+=dt;p.cool=Math.max(0,p.cool-dt);p.safe=Math.max(0,p.safe-dt);for(const i of[0,1])p.rest[i]=Math.max(0,p.rest[i]-dt);
    if(p.swing>0&&(p.swing-=dt)<=0){p.swing=0;p.cool=TIRED*(p===G.me&&has('wrists')?.35:1);ev('whiff',{p})}
    if(p.dash>0){p.dash-=dt;const v=DASH.v*(p===G.me&&has('shoes')?1.25:1);p.vx=p.dx*v;p.vz=p.dz*v;if(p.dash<=0){p.vx*=.3;p.vz*=.3}}
    if(p.down>0){p.down-=dt;const k=Math.exp(-dt*5);p.vx*=k;p.vz*=k;if(p.down<=0){p.down=0;p.act='rise';p.actT=0}}
    p.x+=p.vx*dt;p.z+=p.vz*dt;if(!p.out||p.down>0){const r=hyp(p.x,p.z),m=RING-.35;if(r>m){p.x*=m/r;p.z*=m/r}}}
  // who is out runs to the bench behind the ring
  function leave(p,dt){const x=(p.id-3)*1.5,z=-7.9,dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);if(d<.08){p.seated=true;return walk(p,0,0,0,dt)}const a=Math.atan2(p.x,p.z);let ux=dx/d,uz=dz/d;for(const q of alive()){const ex=p.x-q.x,ez=p.z-q.z,e=hyp(ex,ez)||1;if(e<1.4){const s=(ex*uz-ez*ux)>=0?1:-1;ux+=uz*s*(1.4-e);uz-=ux*s*(1.4-e)*.5}}const n=hyp(ux,uz)||1;walk(p,ux/n,uz/n,Math.min(4,Math.max(.4,Math.sqrt(16*d))),dt)}
  function apart(){for(let i=0;i<G.men.length;i++)for(let j=i+1;j<G.men.length;j++){const a=G.men[i],b=G.men[j],dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01,m=a.down>0||b.down>0?1.25:a.bubble?1.6:1.1;if(d<m){const k=(m-d)/d*.5*(a.down>0||b.down>0?.12:a.bubble?.2:.5),w=a.down>0?0:1,u=b.down>0?0:1;a.x-=dx*k*w;a.z-=dz*k*w;b.x+=dx*k*u;b.z+=dz*k*u}}}
  function begin(){people();G.decoyRest=0;G.balls=[newBall(3)];if(G.R.twist==='two')G.balls.push(newBall(6.5,{x:0,y:-1,z:0,late:true}));G.phase='intro';G.wait=3;G.count=4;G.slow=false;G.cue=null;ev('round',{R:G.R})}
  G.start=begin;
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return;if(k==='juice')G.lives=Math.min(LIVES,G.lives+1);else G.powers.add(k);G.round++;ev('power',{power:k});begin()};
  function sight(I){const l=alive().filter(p=>p!==G.me);if(!l.length)return G.sight=null;const m=G.me,s=G.sight;if(I.aim)return G.sight=l.reduce((a,b)=>hyp(a.x-I.aim.x,a.z-I.aim.z)-(a===s?.3:0)<=hyp(b.x-I.aim.x,b.z-I.aim.z)-(b===s?.3:0)?a:b);
    if(hyp(I.mx||0,I.mz||0)>.3){const a=Math.atan2(I.mx,I.mz),o=q=>Math.abs(wrap(Math.atan2(q.x-m.x,q.z-m.z)-a))-(q===s?.25:0);return G.sight=l.reduce((a,b)=>o(a)<=o(b)?a:b)}if(!s||s.out)G.sight=l.reduce((a,b)=>hyp(a.x-m.x,a.z-m.z)<=hyp(b.x-m.x,b.z-m.z)?a:b)}
  /* ---------- one step ---------- */
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;const me=G.me;
    if(has('watch')&&G.phase==='play'&&!me.out){const b=G.balls.filter(b=>b.target===me&&!b.wait).find(b=>speed(b)>17&&when(b,me)<.4);G.slow=!!b;if(b)dt*=.6}else G.slow=false;
    G.t+=dt;if(G.phase==='intro'){G.wait-=dt;const n=Math.ceil(G.wait);if(n<G.count&&n>0){G.count=n;ev('count',{n})}if(G.wait<=0){G.phase='play';ev('go')}}
    else if(G.phase==='won'||G.phase==='lost'){G.wait-=dt;if(G.wait<=0){if(G.phase==='won'){const l=Object.keys(POWERS).filter(k=>k!=='juice'&&!has(k));for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);if(G.lives<LIVES&&(rnd()<.6||G.offer.length<3))G.offer[Math.min(2,G.offer.length)]='juice';if(!G.offer.length){G.round++;begin()}else{G.phase='pick';ev('pick')}return}if(G.lives<=0){G.phase='over';ev('over');return}begin();return}}
    if(!me.out)sight(I);G.decoyRest=Math.max(0,G.decoyRest-dt);if(G.decoy&&(G.decoy.t-=dt)<=0)G.decoy=null;
    for(const p of G.men){if(p.down>0||p.dash>0){}else if(p.out){if(p===me)walk(p,0,0,0,dt);else leave(p,dt)}
      else if(p===me){let x=I.mx||0,z=I.mz||0;const m=hyp(x,z);if(m>1){x/=m;z/=m}if(I.dash)dash(p,x,z);if(I.swat&&G.phase==='play')press(p);if(p.dash<=0)walk(p,m>.12?x:0,m>.12?z:0,p.speed*(G.phase==='won'?.5:p.swing>0||p.act==='hit'&&p.actT<.15?.35:1),dt)}
      else if(G.phase==='play')brain(p,dt);else walk(p,0,0,0,dt);body(p,dt)}
    apart();if(G.phase==='play')for(const b of[...G.balls]){if(b.late&&b.wait<=1.1){b.late=false;b.drop=true;ev('second',{b})}if(b.drop){const k=Math.max(0,b.wait-.35)/.75;b.y=HANG+k*k*6;if(!k)b.drop=false}if(G.phase==='play'&&!b.gone)fly(b,dt)}else if(G.phase==='intro')G.balls.forEach(b=>b.wait-=dt);else for(const b of G.balls)if(b.back&&b.wait>.05)fly(b,dt);
    if(G.phase==='play'&&G.balls.some(b=>b.gone))G.balls=G.balls.filter(b=>!b.gone);
    G.cue=null;if(G.phase==='play'&&!me.out&&!G.decoy)for(const b of G.balls)if(b.target===me&&!b.wait){const t=when(b,me);if(!G.cue||t<G.cue.t)G.cue={t,b}}};
  return G}
