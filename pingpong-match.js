/* Ping pong between two students, each on their own computer. Nothing here draws; ping3d.js does. The ball, the feet and the timing are those of the club (pingpong-rules.js).
   Everybody sees themselves at the near side. Your computer alone decides about your own serves, hits and misses and tells the other one:
     go: both are there; hit: my ball now flies like this (a); point: I lost this point; end: and with it the match. Every message carries the points and who serves next, so a lost one does no harm.
   The other one's ball starts here the moment the message arrives. So a slow line never takes away time to react: it only makes your own ball a little slower on its way over (lag).
   net: {role:'a'|'b', name, uid, oppUid, send(e), last() the newest message, ready() I am there, both(), gone(), steady() the line is up, quiet() he has stopped answering} */
import {HW,HL,TOP,STAND,REACH,BR,flight,ballAt,spot,walk,student} from './pingpong-rules.js?v=202612262141';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),cut=v=>Math.round(v*1000)/1000;
export const TO=5,FLIP=['x0','z0','x1','z1','x2','z2','bend'];
export function newMatch(net,R=Math.random){
  const other=net.role==='a'?'b':'a',G={match:true,phase:'intro',round:0,hearts:0,score:0,powers:new Set(),events:[],offer:[],men:[],ball:{x:0,y:1,z:2,t:0,a:null,from:0,fire:false},aim:{x:.5,z:-1.2},pts:[0,0],need:TO,serve:0,rally:0,t:0,wait:2.2,far:HL,lag:0,foe:{n:net.name},stats:{won:0,points:0,perfect:0,rally:0}};
  const B=G.ball,ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R();let seen=-1,on=false,still=0,since=0,held=0,next=null,past=0;
  const tell=(k,e={})=>{const a=net.role==='a';net.send({k,by:net.role,sa:G.pts[a?0:1],sb:G.pts[a?1:0],sv:G.serve?other:net.role,...e})};
  G.men=[student(0,0,0,STAND),student(1,1,0,-STAND),student(2,0,.9,4.1)];const me=G.me=G.men[0],op=G.op=G.men[1];
  const tc=G.tc=()=>B.a?B.a.T1+B.a.T2:0;G.at=t=>ballAt(B.a,t);
  function hold(s){B.a=null;B.from=s;B.fire=false;const m=G.men[s];B.x=m.x-(s?-1:1)*.2;B.y=1.12;B.z=m.z-(s?-1:1)*.42}
  function serve(){G.phase='serve';G.rally=0;G.wait=0;still=0;next=null;for(const m of G.men){m.goal=null;m.swing=-1;m.hit=null}ev('serve',{side:G.serve})}
  G.start=()=>{hold(0);net.ready();ev('match')};
  // a ball sets off here, mine or theirs
  function off(side,a,fire,q,first){B.a=a;B.t=0;B.from=side;B.fire=!!fire;B.bounced=false;still=since=past=0;next=null;G.phase='rally';G.rally++;G.stats.rally=Math.max(G.stats.rally,G.rally);const r=G.men[1-side],w=G.men[side];if(!a.miss)r.goal=spot(r,a.x2,.06);w.goal={x:w.x*.35,late:.25};w.swing=.1;if(first)w.hand=1;r.hit=null;held=0;ev('hit',{side,q,m:w,fire,serve:first});ev('shot',{side,T:a.T1+a.T2,fire,curve:a.bend})}
  // my shot is settled when I swing, .07 s before the paddle meets the ball: that much earlier it is on its way to the other computer
  function shot(from,x,z,T,q,first,o={}){const a=flight(from,0,x,z,T,HL,rr(1.02,1.14),o),m={};for(const k in a)m[k]=typeof a[k]==='number'?cut(FLIP.includes(k)?-a[k]:a[k]):a[k];tell('hit',{a:m,q:cut(q),f:!!o.fire,s:!!first});return{a,fire:!!o.fire,q}}
  const speed=q=>Math.max(.6,1.3-Math.min(16,G.rally)*.045-(q>.72?.22:q*.14));
  function swing(q){const e=(1-q)*.85,fire=q>.72&&G.rally>7;let x=G.aim.x+rr(-e,e),z=G.aim.z+rr(-e,e);const miss=Math.abs(x)>HW+.02?'wide':z<-HL-.02?'long':z>-.12?'net':'';if(q>.72)G.stats.perfect++;return shot(ballAt(B.a,B.t+.07),miss==='net'?x*.6:x,miss==='net'?-.02:z,speed(q)*(fire?.9:1),q,false,{fire,miss})}
  function point(s,why){if(G.phase==='point'||G.phase==='done')return;G.phase='point';G.wait=1.45;if(!s)G.stats.points++;ev('point',{s,why,rally:G.rally,pts:[...G.pts],over:G.pts[s]>=TO});for(const m of G.men){m.goal=null;m.hit=null}}
  function lost(why){if(G.phase!=='rally')return;G.pts[1]++;G.serve=1-G.serve;const over=G.pts[1]>=TO;tell(over?'end':'point',over?{why,w:net.oppUid}:{why});point(1,why)}
  function done(w,left){if(G.phase==='done')return;G.phase='done';G.res=w?'lost':'won';G.left=!!left;for(const m of G.men)m.goal=null;ev('done',{w,left:!!left,pts:[...G.pts]})}
  G.result=()=>({win:G.res==='won',...(G.left?{left:true}:{}),my:G.pts[0],opp:G.pts[1]});
  function theirs(E){off(1,{...E.a,x0:B.x,y0:B.y,z0:B.z},E.f,E.q,E.s)}
  function heard(E){still=0;const a=net.role==='a';G.pts[0]=a?E.sa:E.sb;G.pts[1]=a?E.sb:E.sa;G.serve=E.sv===net.role?0:1;
    if(E.k==='go'){on=true;G.wait=2.2;ev('both')}
    else if(E.k==='hit'){on=true;if(G.phase==='rally'&&B.from===0&&B.a&&!B.a.miss){G.lag+=(clamp(since-tc(),0,.8)-G.lag)*(G.lag?.35:1);next=E}else{if(G.phase==='serve'||G.phase==='intro')G.rally=0;theirs(E)}}
    else if(E.k==='point'||E.k==='end'){next=null;if(G.phase!=='rally')G.phase='rally';point(0,E.why)}}
  G.step=(dt,I)=>{if(G.phase==='over')return;G.t+=dt;const go=!!(I.hit&&I.hit.act>0);
    if(I.target){G.aim.x=I.target.x;G.aim.z=I.target.z}else{G.aim.x+=(I.mx||0)*2.6*dt;G.aim.z+=(I.mz||0)*2.6*dt}G.aim.x=clamp(G.aim.x,-HW+.07,HW-.07);G.aim.z=clamp(G.aim.z,-HL+.08,-.4);
    if(G.phase!=='done'){const E=net.last();if(E&&E.n>seen){seen=E.n;if(E.by===other)heard(E)}
      if(net.gone()&&!(G.phase==='point'&&G.pts.some(p=>p>=TO)))done(0,true);
      // his turn, and nothing comes: he has fallen asleep or closed his computer
      const his=!on||G.phase==='serve'&&G.serve||G.phase==='rally'&&(B.from===0?!B.a.miss:!!B.a.miss);if(his&&net.steady()){still+=dt;if(still>(!on?75:G.phase==='serve'?15:8)){still=0;net.quiet()}}else still=0}
    for(const m of G.men){m.cool=Math.max(0,m.cool-dt);if(m.swing>=0&&(m.swing+=dt)>.5)m.swing=-1;const g=m.goal;let x=m.i===2?.95:0;if(g){g.late-=dt;x=g.late<=0?g.x:m.x}walk(m,x,m.i===2?4.1:m.side?-STAND:STAND,m.side?2.9:2.3,dt)}
    if(G.phase==='intro'){hold(on?G.serve:0);if(!on){if(net.role==='a'&&net.both()){G.serve=R()<.5?0:1;on=true;tell('go');ev('both')}return}G.wait-=dt;if(G.wait<=0)serve();return}
    if(G.phase==='serve'){hold(G.serve);G.wait+=dt;if(!G.serve&&(go&&G.wait>.35||G.wait>7)){me.cool=.3;const s=shot(B,G.aim.x+rr(-.08,.08),Math.min(-.55,G.aim.z),1.2,.5,true,{lob:.08});off(0,s.a,false,.5,true)}return}
    if(G.phase==='rally'||G.phase==='point'){const a=B.a;if(a){const t0=B.t,T=tc(),mine=B.from===0&&!a.miss;since+=dt;
        // my ball takes a little longer, so that it arrives when his answer does; if that is later still, it waits at his paddle
        if(mine&&G.phase==='rally'){B.t+=dt*T/(T+G.lag);if(B.t>=T){past+=B.t-T;B.t=T;if(next)return theirs(next);past+=dt;B.t=T+.09*(1-Math.exp(-past/.09))}}else B.t+=dt;
        if(a.miss==='net'&&B.t>=a.T1*.93){if(!a.dead){a.dead=true;ev('net',{x:B.x});if(!B.from)lost('net')}B.y=Math.max(TOP+BR,B.y-dt*2.4);B.z+=(B.from?-1:1)*dt*.35}
        else{Object.assign(B,ballAt(a,B.t));if(t0<a.T1&&B.t>=a.T1){if(a.miss){if(!a.dead){a.dead=true;a.T2=.5;a.y2=.1;a.x2=a.x1*1.5;if(!B.from)lost(a.miss)}}else{B.bounced=true;ev('bounce',{x:B.x,z:B.z})}}}
        if(!a.miss&&G.phase==='rally'){
          if(mine){if(!op.hit&&B.t>=T-.1){op.hit=true;op.swing=0;op.hand=op.goal&&!op.goal.fore?-1:1}if(op.hit&&op.swing>.1&&(held+=dt)<.35)op.swing=.1}
          else{const W=.122-Math.min(16,G.rally)*.0035;if(go&&!me.cool){const d=T-B.t-.07;me.cool=.5;me.swing=0;me.hand=me.goal&&!me.goal.fore?-1:1;if(d>W||Math.abs(me.goal?me.goal.x-me.x:9)>REACH)ev(d>W?'early':'short',{m:me});else{me.hit={t:.07,s:swing(clamp(1-Math.abs(d)/W))};me.cool=.2}}
            if(me.hit&&(me.hit.t-=dt)<=0){const s=me.hit.s;off(0,{...s.a,x0:B.x,y0:B.y,z0:B.z},s.fire,s.q)}
            else if(B.t>T+W+.12&&!me.hit)lost('past')}}}
      if(G.phase==='point'&&(G.wait-=dt)<=0){const w=G.pts.findIndex(p=>p>=TO);w<0?serve():done(w)}}};
  return G}
