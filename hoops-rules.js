/* What happens in Recess Hoops: running, dribbling, shooting with a good moment, dunks, blocks, steals and the matches. Nothing here draws; hoops3d.js does.
   Metres and seconds, seen from the side: x along the court, y up. You play to the right, the other one to the left. */
export const HALF=8,RIMX=6.95,RIMY=2.75,THREE=4.9,HEARTS=3,TIME=32,APEX=.4,BALL=.15,GB=9.8,STEAL=.34;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),G0=12.8,JUMP=G0*APEX;
export const POWERS={
  spring:{n:'Spring shoes',d:'You jump sky high and dunk from far away.'},
  banana:{n:'Banana dribble',d:'Dash past somebody with the ball and they slip and fall.'},
  hands:{n:'Giant hands',d:'Huge foam hands. You block nearly every shot in front of you.'},
  magnet:{n:'Magnet ball',d:'A loose ball flies straight into your hands.'},
  meteor:{n:'Meteor dunk',d:'Your dunks shake the court, knock the other one over and count 3.'},
  rainbow:{n:'Rainbow shot',d:'Your shots fly so high that nobody can block them.'}};
export const FOES=[{n:'Quick Ruby',d:'Fast, but in a hurry with every shot',lv:.42,run:5,jump:1},{n:'Sneaky Kim',d:'Keep the ball moving, or it is gone',lv:.75,run:5,jump:1.05,steal:3},{n:'Sniper Sam',d:'Shoots threes all day. Get in the way!',lv:1.12,run:5.4,jump:1.1,three:.8,steal:1.4},{n:'Dunking Dee',d:'Runs straight at the basket',lv:1.22,run:6.2,jump:1.25,steal:1.8,three:.08},{n:'Trick Theo',d:'Dashes left and right',lv:1.32,run:6.5,jump:1.25,dash:3,steal:2.6},{n:'Coach Tower',d:'Tall. Very tall. Mind the blocks',lv:1.42,run:6.5,jump:1.28,tall:1.24,steal:3}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],ball:{x:0,y:1,z:0,vx:0,vy:0,held:null,by:null,shot:null,t:0,spin:0},t:0,time:TIME,mine:0,theirs:0,row:0,wait:0,me:null,stats:{points:0,perfect:0,blocks:0,steals:0,dunks:0,wins:0}};
  const B=G.ball,ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=(m,k)=>m===G.me&&G.powers.has(k),other=m=>G.men[1-m.i];
  const fresh=(i,x)=>({i,x,y:0,z:i?-.42:.42,vx:0,vy:0,dir:i?-1:1,shot:-1,rel:9,steal:-1,cool:0,dash:0,dcool:0,stun:0,down:0,dunk:null,air:false,tall:i?G.foe.tall||1:1,from:0,ai:{t:0,x:0,hold:0,go:0,jump:0,want:0}});
  const give=(m)=>{B.held=m;B.shot=null;B.vx=B.vy=0;B.by=m;B.t=0;m.ai.t=0;m.ai.plan=null};
  function place(first){G.men=[fresh(0,first===0?-3.2:-1.2),fresh(1,first===0?1.2:3.2)];G.me=G.men[0];give(G.men[first]);B.x=G.men[first].x;B.y=1}
  function round(){G.foe=FOES[G.round];G.time=TIME;G.mine=G.theirs=0;G.row=0;G.last=G.round===FOES.length-1;G.sudden=false;place(0);G.phase='intro';G.wait=2.3;ev('round',{foe:G.foe})}
  G.start=()=>round();G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});round()};
  G.goal=m=>m.i?-RIMX:RIMX;G.far=m=>Math.abs(G.goal(m)-m.x);G.hot=()=>G.row>=3;
  const reach=m=>1.76*m.tall;
  function shoot(m){const e=m.shot-APEX*(m===G.me&&G.powers.has('spring')?1.12:1),win=m===G.me?(G.hot()?.13:.062):.05,d=G.far(m),o=other(m),near=!o.down&&Math.abs(o.x-m.x)<1.15&&(o.x-m.x)*m.dir>-.2,q=Math.abs(e)<win?0:(Math.abs(e)-win)*(e<0?1:1.1),perfect=q===0;let off=q*(1.25+d*.16)*(e<0?-1:1)*(near&&!perfect?1.4:1)+(perfect?(d>8?rr(-.12,.12):rr(-.03,.03)):rr(-.06,.06)*(1+d*.12));if(near&&!perfect)off+=rr(-.12,.12);
    const x=m.x+m.dir*.36,y=m.y+1.68*m.tall,s=m.i?-1:1,T=.72+d*.052+(has(m,'rainbow')?.62:0),tx=G.goal(m)+off*s;B.held=null;B.x=x;B.y=y;B.vx=(tx-x)/T;B.vy=(RIMY-y)/T+GB*T/2;B.shot={m,three:d>THREE,perfect,d,high:has(m,'rainbow')};B.by=m;B.t=0;m.rel=0;m.shot=-1;if(perfect&&m===G.me)G.stats.perfect++;ev('shoot',{m,perfect,err:e,three:d>THREE})}
  function basket(m,n,dunk,perfect){const mine=m===G.me;if(mine){G.mine+=n;G.row++;const p=n*10+(perfect?10:0)+(dunk?10:0);G.score+=p;G.stats.points+=n;G.pts=p}else{G.theirs+=n;G.row=0}B.shot=null;G.phase='point';G.wait=dunk?1.7:1.5;G.next=1-m.i;ev('basket',{m,n,dunk,perfect,mine,hot:mine&&G.row===3})}
  function loose(vx,vy){B.held=null;B.shot=null;B.vx=vx;B.vy=vy;B.t=0}
  function fall(m,dir,d=1.35){m.down=d;m.shot=-1;m.dunk=null;m.from=dir>0?-Math.PI/2:Math.PI/2;m.vx=dir*2.2;if(B.held===m)loose(dir*2,3);ev('fall',{m})}
  function move(m,I,dt){const o=other(m),hot=B.held===m,sp=m.i?G.foe.run:4.75;for(const k of['cool','dcool','stun','down'])m[k]=Math.max(0,m[k]-dt);m.rel+=dt;
    if(m.dunk){const D=m.dunk;D.t+=dt;const k=clamp(D.t/D.T),gx=G.goal(m)-m.dir*(.42*m.tall),gy=Math.max(.2,RIMY+.22-reach(m));if(D.t<D.T){m.x=D.x+(gx-D.x)*k;m.y=D.y+(gy-D.y)*k+Math.sin(k*Math.PI)*(.42+(has(m,'spring')?.5:0));if(!o.down&&o.y>.35&&(o.x-m.x)*m.dir>-.3&&Math.abs(o.x-m.x)<.62+(has(o,'hands')?.4:0)&&k>.2&&k<.86&&!has(m,'meteor')){m.dunk=null;loose(-m.dir*3.5,2.6);m.stun=.4;m.air=true;m.vy=0;blocked(o,m);return}}
      else if(!D.done){D.done=true;m.x=gx;m.y=gy;B.held=null;B.x=G.goal(m);B.y=RIMY-.12;B.vx=0;B.vy=-3.4;B.t=0;const big=has(m,'meteor');basket(m,big?3:2,true,false);if(m===G.me)G.stats.dunks++;if(big&&!o.down)fall(o,o.x>m.x?1:-1);ev('dunk',{m,big})}else if(D.t>D.T+.5){m.dunk=null;m.air=true;m.vy=0;m.vx=0}else{m.x=gx;m.y=gy}return}
    if(m.air){m.vy-=G0*dt;m.y+=m.vy*dt;m.x+=m.vx*dt;if(m.y<=0){m.y=0;m.air=false;m.vy=0;ev('land',{m})}}
    const free=!m.stun&&!m.down;
    if(m.shot>=0){m.shot+=dt;if(!hot)m.shot=-1;else if(!I.shoot||m.shot>APEX*1.7)shoot(m)}
    if(m.steal>=0){m.steal+=dt;if(!m.struck&&m.steal>.1){m.struck=true;const h=B.held,d=Math.abs(o.x-m.x);if(h===o&&d<1.12*(has(m,'hands')?1.3:1)&&(o.x-m.x)*m.dir>-.25&&!o.air&&!o.dunk&&!o.dash){if(R()<(m===G.me?.5:.4+m.lv*.22)){loose(m.dir*-1.6+rr(-.6,.6),3);o.stun=.35;m.cool=.25;m.got=true;ev('steal',{m,o});if(m===G.me){G.stats.steals++;G.score+=10}}else{m.stun=.3;ev('miss',{m})}}else{if(h===o&&o.dash&&d<1.4&&!m.air)fall(m,-m.dir,1.35);else m.stun=.16;ev('miss',{m})}}if(m.steal>STEAL)m.steal=-1}
    let w=free&&!m.air&&m.shot<0?clamp(I.mx||0,-1,1)*sp:0;const near=Math.abs(o.x-m.x)<.62&&!o.down&&!o.air;if(near&&!m.dash&&(o.x-m.x)*w>0)w*=hot?.38:.6;if(hot)w*=.93;
    if(m.dash>0){m.dash=Math.max(0,m.dash-dt);w=m.ddir*8.6;m.vx=w;if(has(m,'banana')&&hot&&!o.down&&!o.air&&Math.abs(o.x-m.x)<.7)fall(o,m.ddir)}
    if(!m.air)m.vx+=(w-m.vx)*(1-Math.exp(-dt*(m.down?3:13)));if(!m.air)m.x+=m.vx*dt;m.x=clamp(m.x,-HALF+.3,HALF-.3);
    if(free&&m.shot<0&&!m.air){if(Math.abs(I.mx||0)>.25)m.dir=I.mx>0?1:-1;else if(hot)m.dir=m.i?-1:1;else m.dir=(B.held?o.x:B.x)>m.x?1:-1}
    if(free&&I.press&&!m.air&&m.shot<0&&!m.dash){const J=JUMP*(m.i?G.foe.jump:G.powers.has('spring')?1.28:1);if(hot){m.dir=m.i?-1:1;const d=G.far(m),run=m.vx*m.dir>1.6,lim=has(m,'spring')?4.6:m.i&&G.foe.jump>1.1?3.6:3.1;if(d<lim&&(run||d<1.5)){m.dunk={t:0,T:.34+d*.085,x:m.x,y:0,done:false};ev('leap',{m})}else{m.shot=0;m.air=true;m.vy=J;m.vx*=.25;ev('jump',{m})}}else{m.air=true;m.vy=J;m.vx*=.8;ev('jump',{m})}}
    if(free&&I.act&&!m.air&&m.shot<0){if(hot){if(!m.dcool){m.dash=.26;m.dcool=1.5;m.ddir=Math.abs(I.mx||0)>.25?(I.mx>0?1:-1):m.dir;m.dir=m.ddir;ev('dash',{m})}}else if(m.steal<0&&!m.cool){m.steal=0;m.struck=false;m.cool=.7;ev('grab',{m})}}}
  function blocked(m,o){ev('block',{m,o});if(m===G.me){G.stats.blocks++;G.score+=15}}
  function fly(dt){B.t+=dt;if(B.held){B.x=B.held.x;B.y=B.held.y+1;return}const px=B.x,py=B.y;B.vy-=GB*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.spin+=B.vx*dt;
    const S=B.shot;if(S&&B.t<.42&&!S.high){const o=other(S.m),big=has(o,'hands');if(!o.down&&o.y>.28&&Math.abs(o.x-B.x)<(big?.75:.36)*o.tall&&Math.abs(o.y+reach(o)-B.y)<(big?.95:.42)){loose(-Math.sign(B.vx||1)*rr(2.4,3.8),rr(.5,2));blocked(o,S.m);return}}
    for(const s of[-1,1]){// the board, the rim's two sides, the net
      const bx=s*(RIMX+.42);if((px-bx)*(B.x-bx+s*BALL)<=0&&B.y>RIMY-.15&&B.y<RIMY+1&&s*px<s*bx){B.x=bx-s*BALL;B.vx*=-.62;ev('board')}
      for(const rx of[s*(RIMX-.24),s*(RIMX+.24)]){const dx=B.x-rx,dy=B.y-RIMY,d=Math.hypot(dx,dy);if(d<BALL+.01&&d>.001){const n=(B.vx*dx+B.vy*dy)/d;B.x=rx+dx/d*(BALL+.012);B.y=RIMY+dy/d*(BALL+.012);if(n<0){B.vx-=1.55*n*dx/d;B.vy-=1.55*n*dy/d;ev('rim',{v:-n});if(B.shot)B.shot.touched=true}}}
      if(py>=RIMY&&B.y<RIMY&&Math.abs(B.x-s*RIMX)<.2&&B.vy<0){B.vx*=.12;B.vy*=.45;ev('net',{s});if(G.phase==='play'||G.phase==='buzzer'){const w=G.men[s>0?0:1],S=B.shot;basket(w,S&&S.m===w&&S.three?3:2,false,S&&S.m===w&&S.perfect&&!S.touched)}}}
    if(B.y<BALL&&B.vy<0){B.y=BALL;if(B.shot&&G.phase==='buzzer')B.dead=true;B.shot=null;if(B.vy<-1)ev('bounce',{v:-B.vy});B.vy*=-.68;B.vx*=.82;if(B.vy<.5)B.vy=0}
    if(Math.abs(B.x)>HALF-BALL){B.x=Math.sign(B.x)*(HALF-BALL);B.vx*=-.7}
    if(G.phase!=='play')return;
    if(G.powers.has('magnet')&&!B.shot&&!G.me.down&&B.t>.25){const m=G.me,dx=m.x-B.x,d=Math.abs(dx)||.1;B.vx+=dx/d*26*dt;if(d<1.5)B.vy+=(m.y+1.1-B.y)*22*dt}
    let best=null,bd=9;for(const m of G.men){if(m.down||m.stun||m.dunk||S&&S.m===m&&B.t<.5||B.shot&&B.vy>-1)continue;const d=Math.hypot(m.x-B.x,(m.y+1.05*m.tall-B.y)*.62);if(d<.62&&d<bd){bd=d;best=m}}if(best&&(!B.shot||B.y<RIMY-.25)&&B.t>.16){give(best);ev('catch',{m:best})}}
  function think(m,dt,lv){const A=m.ai,o=other(m),I={mx:0,shoot:false,press:false,act:false},hot=B.held===m,F=m.i?G.foe:{three:.45,dash:1.6,steal:1.3},s=m.i?-1:1;A.t-=dt;
    if(m.shot>=0){I.shoot=m.shot<A.hold;return I}
    if(hot){if(!A.plan||A.t<=0){A.plan=R()<(F.three??.35)?'three':R()<.6?'dunk':'mid';A.t=rr(1.8,3.4);A.spot=G.goal(m)-s*(A.plan==='three'?rr(5.2,6.2):A.plan==='mid'?rr(2.9,4.4):.8);A.lag=rr(.0,.5*(1.1-lv))}
      const d=(A.spot-m.x)*s,front=(o.x-m.x)*s,guard=!o.down&&front>-.1&&front<1.3;I.mx=d>.25?s*(.72+lv*.28):d<-.4&&A.plan!=='dunk'?-s*.8:0;
      const fire=()=>{I.press=true;I.shoot=true;A.hold=APEX+(R()+R()-1)*(.2-.155*lv)+(R()<.2*(1-lv)?.12:0)};
      if(A.plan==='dunk'){if(G.far(m)<2.9&&Math.abs(m.vx)>1.7&&!(o.air&&front>0&&front<1))fire()}else if(Math.abs(d)<.45||d<0){A.lag-=dt;if(A.lag<=0&&(!guard||R()<dt*(2+lv*2)))fire();else if(guard&&R()<dt*2)A.spot-=s*rr(.5,1.4)}
      if(guard&&!m.dcool&&R()<dt*(F.dash||.9)*(1+lv*1.5)){I.act=true;I.mx=A.plan==='three'?-s:s}if(G.time<1.4&&R()<dt*5&&G.phase==='play')fire();return I}
    if(B.held===o){const own=-G.goal(m)*1,gx=G.goal(o),want=o.x+Math.sign(gx-o.x)*(.85+(1-lv)*.35);A.x+=(want-A.x)*(1-Math.exp(-dt*(3+lv*9)));const d=A.x-m.x;I.mx=Math.abs(d)>.14?clamp(d*2.4,-1,1)*(.74+lv*.26):0;const close=Math.abs(o.x-m.x);
      if((o.shot>=0||o.dunk)&&close<(o.dunk?1.7:1.35)){if(!A.saw){A.saw=true;A.jump=R()<.28+lv*.6?rr(.03,.16)+(1-lv)*.14:9}A.jump-=dt;if(A.jump<=0){I.press=true;A.jump=9}}else A.saw=false;
      if(!m.cool&&close<1.05&&!o.air&&R()<dt*(F.steal||.75)*(.6+lv*.9))I.act=true;return I}
    A.saw=false;const tx=B.shot?G.goal(B.shot.m)-Math.sign(G.goal(B.shot.m))*rr(.5,1.1):B.x+B.vx*.25;const d=tx-m.x;I.mx=Math.abs(d)>.15?clamp(d*2.2,-1,1)*(.76+lv*.24):0;if(!B.shot&&Math.abs(d)<.5&&B.y>1.9&&B.y<3&&B.vy<0&&R()<dt*5*lv)I.press=true;return I}
  let was=false;G.step=(dt,I)=>{G.t+=dt;if(G.phase==='over'||G.phase==='pick')return;const play=G.phase==='play',P=G.phase;
    if(play&&!G.sudden){G.time=Math.max(0,G.time-dt);if(G.time<=0){if(B.shot||G.men.some(m=>m.dunk&&!m.dunk.done)){G.phase='buzzer';G.wait=2.5}else end()}}
    const on=!!(I.on&&I.on.shoot),hit=!!(I.hit&&I.hit.shoot>0);for(const m of G.men){m.lv=m.i?G.foe.lv:1;const idle={mx:0,shoot:false,press:false,act:false},J=G.phase==='intro'||G.phase==='point'||G.phase==='won'||G.phase==='lost'?idle:m===G.me?{mx:I.mx||0,shoot:on,press:hit,act:!!(I.hit&&I.hit.act>0)}:think(m,dt,G.foe.lv);if(G.phase==='buzzer'&&!m.air&&!m.dunk)Object.assign(J,idle);move(m,J,dt)}
    const[a,b]=G.men;if(a.y<.1&&b.y<.1&&!a.down&&!b.down&&Math.abs(a.x-b.x)<.3){const p=(.3-Math.abs(a.x-b.x))/2*(a.x<b.x?1:-1);a.x-=p;b.x+=p}
    fly(dt);if(G.phase==='play'||G.phase==='intro')return G.phase==='intro'&&(G.wait-=dt)<=0?(G.phase='play',ev('go')):undefined;
    G.wait-=dt;if(G.phase==='buzzer'){if(B.dead||G.wait<=0||B.held){B.dead=false;end()}return}
    if(G.wait>0)return;
    if(G.phase==='point'){if(G.time<=0||G.sudden){end();return}place(G.next);G.phase='play';ev('reset',{m:G.men[G.next]})}
    else if(G.phase==='won'){if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}
    else if(G.phase==='lost'){if(G.hearts<=0){G.phase='over';ev('over')}else round()}};
  function end(){if(G.mine===G.theirs){G.sudden=true;place(R()<.5?0:1);G.phase='play';ev('sudden');return}for(const m of G.men){m.shot=-1;if(B.held===m&&m.air)loose(0,1)}
    if(G.mine>G.theirs){const n=100+(G.mine-G.theirs)*10+G.round*20+(G.last?300+G.hearts*100:0);G.score+=n;G.stats.wins++;G.phase='won';G.wait=2.8;ev('won',{n,last:G.last})}else{G.hearts--;G.phase='lost';G.wait=2.6;ev('lost',{hearts:G.hearts})}}
  G.think=think;return G}
export const SKILL={first:{lv:.05},beginner:{lv:.3},middle:{lv:.6},good:{lv:.95}};
// a player for the tests: thinks like the others
export function bot(k,R=Math.random){let slow=[];return G=>{const m=G.me;if(G.phase!=='play'||!m)return{hit:{},on:{},mx:0,mz:0};const I=G.think(m,1/60,k.lv);if(!I.press&&R()>.2+k.lv*.8)I.act=false;slow.push(I.mx);if(slow.length>2+(1-k.lv)*20)slow.shift();return{hit:{shoot:I.press?1:0,act:I.act?1:0},on:{shoot:I.shoot},mx:slow[0]*(.8+k.lv*.2),mz:0}}}
