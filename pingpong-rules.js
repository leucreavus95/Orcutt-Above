/* What happens in Ping Pong Club: serves, bounces, timing, the spot you aim at, classmates who run after the ball, points and matches. Nothing here draws; ping3d.js does.
   Metres and seconds. The net is at z 0, you play from +z; the table is HW to each side and HL long on each half. */
export const HW=1.02,HL=1.85,TOP=.82,STAND=2.42,HITZ=2.12,HEARTS=3,WINDOW=.115,REACH=.24,BR=.055;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
/* ---------- the ball and the feet, also used by a match between two students (pingpong-match.js) ---------- */
// a flight: from the ball's place B to a spot (tx,tz), a bounce, and on to the one who waits there. T: seconds, far: how long their half is, y2: how high it arrives
export function flight(B,side,tx,tz,T,far,y2,o={}){const s=side?-1:1,x0=B.x,y0=B.y,z0=B.z,d1=Math.abs(tz-z0),end=-s*HITZ*(side?1:far/HL),d2=Math.max(.25,Math.abs(end-tz)),k=d1/(d1+d2),bend=o.curve||0;return{x0,y0,z0,x1:tx,z1:tz,T1:T*k,T2:T*(1-k),x2:clamp(tx+(tx-x0)*(d2/d1)*.85+bend*.55,-1.75,1.75),z2:end,y2,bend,up:Math.max(.16,.5*T*T*k*k*3.2+(o.lob||0)),miss:o.miss||''}}
export function ballAt(a,t){if(t<a.T1){const k=t/a.T1;return{x:a.x0+(a.x1-a.x0)*k+Math.sin(Math.PI*k)*-a.bend*.5,z:a.z0+(a.z1-a.z0)*k,y:a.y0+(TOP+BR-a.y0)*k+4*k*(1-k)*a.up}}const k=(t-a.T1)/a.T2;if(k<=1)return{x:a.x1+(a.x2-a.x1)*k,z:a.z1+(a.z2-a.z1)*k,y:TOP+BR+(a.y2-TOP-BR)*k+4*k*(1-k)*.2};const u=t-a.T1-a.T2;return{x:a.x2+(a.x2-a.x1)/a.T2*u,z:a.z2+(a.z2-a.z1)/a.T2*u,y:Math.max(BR,a.y2-.4*u-4.9*u*u)}}
// where to stand, so that the ball passes beside the body: on the side of the paddle hand or as a backhand
export function spot(m,x,late){const s=m.side?-1:1,f=x-s*.43*m.tall,b=x+s*.36*m.tall,fore=Math.abs(f-m.x)<=Math.abs(b-m.x)+.18;return{x:fore?f:b,fore,ball:x,late}}
export function walk(m,x,z,sp,dt){const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz),q=clamp(d/.22),k=1-Math.exp(-dt*13);m.vx+=((d>.01?dx/d:0)*sp*q-m.vx)*k;m.vz+=((d>.01?dz/d:0)*sp*q-m.vz)*k;m.x+=m.vx*dt;m.z+=m.vz*dt}
export const student=(i,side,x,z,tall=1)=>({i,side,x,y:0,z,vx:0,vz:0,tall,face:side?0:Math.PI,swing:-1,hand:1,hit:null,cool:0,stick:0,goal:null});
export const POWERS={
  paddle:{n:'Frying pan',d:'Your paddle is as big as a frying pan. Bad timing? Still a hit.'},
  comet:{n:'Comet ball',d:'A perfect hit sets the ball on fire. It is much too fast to catch.'},
  curve:{n:'Banana ball',d:'Your ball bends in the air and jumps away after the bounce.'},
  wide:{n:'Longer table',d:'Their half of the table grows, so there is much more room to hit.'},
  buddy:{n:'Backup buddy',d:'A classmate stands behind you and saves the first ball you miss in every point.'},
  gum:{n:'Bubble gum floor',d:'They stick to the floor for a moment after every hit.'}};
export const FOES=[
  {n:'Lunchbox Lou',s:'Slow feet, big smile',lv:.25,run:1.7,fast:0},
  {n:'Quick Priya',s:'She runs after everything',lv:.42,run:3.2,fast:0},
  {n:'Spinner Max',s:'His balls bend',lv:.6,run:2.7,fast:.06,curve:true},
  {n:'Smash Bea',s:'Every ball is a rocket',lv:.72,run:2.7,fast:.2},
  {n:'The Wall',s:'Nothing gets past Omar',lv:.95,run:3.9,fast:.04},
  {n:'Coach Paddle',s:'Started this club years ago',lv:1,run:3.5,fast:.16,curve:true,tall:1.24}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],ball:{x:0,y:1,z:2,t:0,a:null,from:0,fire:false},aim:{x:.5,z:-1.2},pts:[0,0],need:4,serve:0,rally:0,t:0,wait:0,stats:{won:0,points:0,perfect:0,rally:0}};
  const B=G.ball,ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k);
  const man=student;
  function match(){G.foe=FOES[G.round];G.need=G.round<5?3:4;G.pts=[0,0];G.serve=0;G.men=[man(0,0,0,STAND),man(1,1,0,-STAND,G.foe.tall||1),man(2,0,.9,4.1)];G.me=G.men[0];G.op=G.men[1];G.far=has('wide')?HL*1.25:HL;G.phase='intro';G.wait=2.2;B.a=null;hold(0);ev('match',{f:G.foe})}
  function hold(s){B.a=null;B.from=s;B.fire=false;const m=G.men[s];B.x=m.x-(s?-1:1)*.2;B.y=1.12;B.z=m.z-(s?-1:1)*.42}
  function point(){G.phase='serve';G.rally=0;G.saved=false;G.wait=G.serve?rr(.7,1.2):0;for(const m of G.men){m.goal=null;m.swing=-1;m.hit=null}ev('serve',{side:G.serve})}
  G.start=()=>match();G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  // the ball flies from where it is to a spot on the other half, bounces, and goes on to the one who waits there
  function shoot(side,tx,tz,T,o={}){B.a=flight(B,side,tx,tz,T,G.far,rr(1.02,1.14),o);B.t=0;B.from=side;B.fire=!!o.fire;B.bounced=false;G.rally++;G.stats.rally=Math.max(G.stats.rally,G.rally);
    const r=G.men[1-side],a=B.a;if(!a.miss)r.goal=spot(r,a.x2,r.side?.16-G.foe.lv*.08:.06);const w=G.men[side];w.goal={x:w.x*.35,late:.25};if(side===0&&has('gum'))G.op.stick=.24;if(side===0)foePlan();ev('shot',{side,T,fire:B.fire,curve:a.bend})}
  const tc=()=>B.a?B.a.T1+B.a.T2:0;G.tc=tc;
  const at=t=>ballAt(B.a,t);G.at=at;
  const speed=(q,side)=>Math.max(side?.5-G.foe.fast*.5:.58,1.3-Math.min(14,G.rally)*.045-(side?G.round*.055:0)-(side?G.foe.fast+G.foe.lv*.3:q>.7?.3:q*.16));
  function foePlan(){// decides now if he will miss, so that nothing depends on luck later
    const F=G.foe,a=B.a,hard=clamp((1.05-a.T1-a.T2)*1.15)+(a.bend?.05:0);G.op.fail=R()<.01+(1-F.lv)*.09+hard*(.53-F.lv*.5)+G.rally*.004;G.op.off=rr(-.03,.05)}
  function mine(q){const e=(1-q)*.85*(has('paddle')?.75:1),fire=q>.72&&has('comet');let x=G.aim.x+rr(-e,e),z=G.aim.z+rr(-e,e);const miss=Math.abs(x)>HW+.02?'wide':z<-G.far-.02?'long':z>-.12?'net':'';if(q>.72){G.stats.perfect++;G.score+=5}ev('hit',{side:0,q,m:G.me,fire});shoot(0,miss==='net'?x*.6:x,miss==='net'?-.02:z,speed(q,0)*(fire?.72:1),{fire,miss,curve:has('curve')?(x>=G.op.x?1:-1)*.75:0})}
  function theirs(){const F=G.foe,q=.4+F.lv*.6;ev('hit',{side:1,q,m:G.op});if(G.op.fail){const net=R()<.5;shoot(1,net?B.x*.5:(R()<.5?-1:1)*(HW+rr(.15,.4)),net?.02:rr(1,1.7),1,{miss:net?'net':'wide'});return}const away=R()<.25+F.lv*.6?(G.me.x>0?-1:1):R()<.5?-1:1,x=away*rr(.25,.5+F.lv*.42);shoot(1,x,rr(.8,1.65),speed(q,1),{curve:F.curve&&R()<.6?(R()<.5?-1:1)*.6:0})}
  function score(s,why){if(G.phase!=='rally')return;G.pts[s]++;G.phase='point';G.wait=1.45;const n=s?0:15+Math.min(20,G.rally)*3;if(!s){G.score+=n;G.stats.points++}const over=G.pts[s]>=G.need;ev('point',{s,why,n,rally:G.rally,pts:[...G.pts],over});G.serve=1-G.serve;for(const m of G.men)m.goal=null}
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt;const go=!!(I.hit&&I.hit.act>0),me=G.me,op=G.op;
    if(I.target){G.aim.x=I.target.x;G.aim.z=I.target.z}else{G.aim.x+=(I.mx||0)*2.6*dt;G.aim.z+=(I.mz||0)*2.6*dt}G.aim.x=clamp(G.aim.x,-HW+.07,HW-.07);G.aim.z=clamp(G.aim.z,-G.far+.08,-.4);
    for(const m of G.men){m.cool=Math.max(0,m.cool-dt);m.stick=Math.max(0,m.stick-dt);if(m.swing>=0&&(m.swing+=dt)>.5)m.swing=-1;const g=m.goal,sp=m.i===2?2.4:m.side?G.foe.run*1.05:2.3;let x=m.x,z=m.side?-STAND*(G.far/HL):STAND;if(m.i===2){x=g?g.x:.95;z=g?g.z:4.1}else if(g){g.late-=dt;if(g.late<=0&&!m.stick)x=g.x}else x=0;walk(m,x,z,sp,dt)}
    if(G.phase==='intro'){G.wait-=dt;hold(0);if(G.wait<=0)point();return}
    if(G.phase==='serve'){hold(G.serve);G.wait-=dt;if(G.serve){if(G.wait<=0){op.swing=.1;op.hand=1;op.fail=false;G.phase='rally';ev('hit',{side:1,q:.5,m:op,serve:true});shoot(1,rr(-.7,.7),rr(.9,1.5),1.3-G.foe.fast*.6,{lob:.08})}}else if(go&&!me.cool){me.swing=.1;me.hand=1;G.phase='rally';ev('hit',{side:0,q:.5,m:me,serve:true});shoot(0,G.aim.x+rr(-.08,.08),Math.min(-.55,G.aim.z),1.2,{lob:.08});me.cool=.3}return}
    if(G.phase==='rally'||G.phase==='point'){const a=B.a;if(a){const t0=B.t;B.t+=dt;const p=at(B.t);
        if(a.miss==='net'&&B.t>=a.T1*.93){if(!a.dead){a.dead=true;ev('net',{x:B.x});score(1-B.from,'net')}B.y=Math.max(TOP+BR,B.y-dt*2.4);B.z+=(B.from?-1:1)*dt*.35}
        else{Object.assign(B,p);if(t0<a.T1&&B.t>=a.T1){if(a.miss){if(!a.dead){a.dead=true;score(1-B.from,a.miss);a.T2=.5;a.y2=.1;a.x2=a.x1*1.5}}else{B.bounced=true;ev('bounce',{x:B.x,z:B.z})}}}
        if(!a.miss&&G.phase==='rally'){const rec=G.men[1-B.from],T=tc();
          if(B.from===0){const near=Math.abs(op.goal?op.goal.x-op.x:9)<REACH+.06;if(!op.hit&&B.t>=T-.1+op.off){op.hit=true;op.ok=near;if(near||Math.abs(op.goal.x-op.x)<.8){op.swing=0;op.hand=op.goal.fore?1:-1}}if(op.hit&&op.ok&&B.t>=T+op.off){op.hit=null;op.swing=.1;theirs()}else if(B.t>T+.2){op.hit=null;score(0,G.rally===1?'ace':'past')}}
          else{const W=(WINDOW+.012-G.round*.0175)*(has('paddle')?1.2:1);if(go&&!me.cool){const d=T-B.t-.07;me.cool=.5;me.swing=0;me.hand=me.goal&&!me.goal.fore?-1:1;if(d>W||Math.abs(me.goal?me.goal.x-me.x:9)>REACH+(has('paddle')?.25:0)){ev(d>W?'early':'short',{m:me})}else{me.hit={q:clamp(1-Math.abs(d)/W),t:.07};me.cool=.2}}
            if(me.hit&&(me.hit.t-=dt)<=0){const q=me.hit.q;me.hit=null;me.swing=.1;mine(q)}
            else if(B.t>T+W&&!me.hit){if(has('buddy')&&!G.saved){const b=G.men[2];if(!b.goal)b.goal={x:B.a.x2+(B.a.x2-B.a.x1)/B.a.T2*.42-.43,z:4.0};if(B.t>T+W+.22){G.saved=true;b.swing=.1;b.hand=1;b.goal=null;B.y=Math.max(B.y,.7);ev('save',{m:b});shoot(0,G.op.x>0?-.6:.6,-1.3,1.25,{lob:.2})}}else if(B.t>T+W+.12)score(1,'past')}}}}
      if(G.phase==='point'){G.wait-=dt;if(G.wait<=0){const w=G.pts.findIndex(p=>p>=G.need);if(w<0){point();return}const n=w?0:100+G.round*25+(G.pts[1]?0:50);if(!w){G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1;if(G.last)G.score+=300+G.hearts*100}else G.hearts--;G.phase='done';G.wait=2.4;G.res=w?'lost':'won';ev('done',{w,n,hearts:G.hearts,last:G.last,pts:[...G.pts]})}}return}
    if(G.phase==='done'){G.wait-=dt;if(G.wait<=0){if(G.res==='lost'){if(G.hearts<=0){G.phase='over';ev('over')}else match();return}if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}}};
  return G}
export const SKILL={first:{err:.15,aim:.2,blank:.12},beginner:{err:.1,aim:.5,blank:.06},middle:{err:.062,aim:.8,blank:.025},good:{err:.035,aim:1,blank:.005}};
// a player for the tests: aims away from the opponent and swings with a small mistake in the timing
export function bot(k,R=Math.random){let key=-1,off=0,tx=0,tz=0,w=0;const n=()=>R()+R()+R()-1.5;return G=>{const o={hit:{},on:{},mx:0,mz:0};if(G.phase==='serve'&&!G.serve){w+=1/60;if(w>.7){o.hit.act=1;w=0}o.target={x:.4,z:-1.2}}if(G.phase==='rally'&&G.ball.from===1&&G.ball.a){if(key!==G.rally){key=G.rally;off=n()*k.err*1.5+(R()<k.blank?.4:0);tx=(R()<k.aim?(G.op.x>0?-1:1):R()<.5?-1:1)*(.3+R()*.45);tz=-1-R()*.5}o.target={x:tx,z:tz};if(G.tc()-G.ball.t-.07<=off)o.hit.act=1}else key=-1;return o}}
