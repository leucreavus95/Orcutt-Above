/* The rules of Big Bounce: jump on a giant trampoline, hold a side to flip that way, let go to open up and land on your feet. Every good landing sends you higher. Nothing here draws.
   y is the height of the feet above the trampoline in meters, x is across it, ang is how far you have turned (0 is upright, plus is a front flip to the right). */
export const GRAV=20,HEARTS=5,WIDE=3.3,LOW=12,TOP=40,PERFECT=.24,OPEN=.9,PI=Math.PI,TAU=PI*2;
export const PLACES=[{n:'School Field',say:'Hold to flip, let go to land',h:0},{n:'Above the Roofs',say:'Watch out for rain clouds',h:8},{n:'In the Clouds',say:'Three flips fit in here',h:18},{n:'Edge of Space',say:'Higher than the birds!',h:30}];
export const POWERS={spring:{n:'Super spring'},magnet:{n:'Star magnet',secs:14},cushion:{n:'Soft cushion'}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI};
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd();
  const G={phase:'ready',score:0,events:[],t:0,v:LOW,hearts:HEARTS,stars:[],clouds:[],items:[],got:0,flips:0,extra:0,place:0,top:0,jumps:0,row:0,power:{},best:0},ev=G.events,me=G.me={x:0,y:0,vx:0,vy:0,ang:0,w:0,hold:0,out:0,safe:0,squash:0,down:0};let gift=5;
  G.hard=()=>clamp(G.jumps/75)+clamp((G.t-190)/90)*1.1;G.tuck=()=>mix(7.6,11,clamp(G.hard()));G.slack=()=>Math.max(.25,mix(1.12,.62,clamp(G.jumps/60))-Math.max(0,G.t-175)/60*.24);
  G.air=()=>2*G.v/GRAV;G.left=()=>(me.vy+Math.sqrt(Math.max(0,me.vy*me.vy+2*GRAV*me.y)))/GRAV;
  /* where you would be turned to on landing if you let go now */
  G.guess=()=>wrap(me.ang+Math.sign(me.w)*(Math.min(Math.abs(me.w),OPEN)*G.left()+Math.max(0,Math.abs(me.w)-OPEN)**2/(2*70)));
  const drift=()=>3/G.air();
  /* new stars, clouds and powers for the next jump: the stars show the way, the clouds hang on the other side */
  function hang(){const T=G.air(),top=G.v*G.v/2/GRAV,d=Math.abs(me.x)>1.1?-Math.sign(me.x):rnd()<.5?1:-1,n=3+Math.min(5,Math.floor(top/5));G.stars=[];G.clouds=[];G.items=[];G.way=d;const at=(t,q)=>({x:clamp(me.x+q*drift()*Math.max(0,t-.15),-3.6,3.6),y:G.v*t-GRAV*t*t/2+.8});
    if(rnd()<.8)for(let i=0;i<n;i++)G.stars.push({...at(T*mix(.22,.8,i/(n-1)),d),id:rnd()});
    if(top>7&&rnd()<mix(.35,.85,clamp(G.hard()))){const m=1+(rnd()<G.hard()*.45);for(let i=0;i<m;i++){const p=at(T*(i?r(.68,.78):r(.3,.45)),-d);p.x=clamp(p.x-d*.9,-3.9,3.9);G.clouds.push({...p,ph:r(0,6),id:rnd()})}}
    if(--gift<=0){gift=5+Math.floor(rnd()*3);const k=['spring','magnet','cushion'][Math.floor(rnd()*3)];G.items.push({k,...at(T*.5,d)})}}
  function launch(v){G.v=clamp(v,LOW,TOP);me.vy=G.v;me.y=0;me.ang=0;me.squash=.16;G.jumps++;const top=G.v*G.v/2/GRAV;G.top=top;G.best=Math.max(G.best,Math.round(top));let p=0;PLACES.forEach((q,i)=>{if(top>=q.h)p=i});if(p>(G.far||0)){G.far=p;const heal=G.hearts<HEARTS;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}G.place=p;hang()}
  G.start=()=>{G.phase='play';me.safe=0;ev.push({k:'place',i:0,first:true});launch(LOW);ev.push({k:'go'})};
  const count=()=>{G.score=G.extra+G.got*10};
  function fall(why){if(G.power.cushion&&why!=='cloud'){G.power.cushion=0;ev.push({k:'saved',why});G.row=0;me.x=clamp(me.x,-2,2);me.w=me.vx=0;launch(G.v*.9);return}
    G.hearts--;G.row=0;me.out=why==='cloud'?.55:1.5;me.why=why;ev.push({k:'crash',why});if(why!=='cloud'){me.y=0;me.vy=0;me.vx=0;me.w=0}}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;const d=Math.sign(inp?.x||0);me.safe=Math.max(0,me.safe-dt);me.squash=Math.max(0,me.squash-dt);if(G.power.magnet>0)G.power.magnet=Math.max(0,G.power.magnet-dt);
    if(me.out>0){me.out-=dt;if(me.why==='cloud'){me.vy-=GRAV*dt;me.y=Math.max(0,me.y+me.vy*dt);me.ang+=me.w*dt;me.w*=1-dt*2}
      if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}if(me.why==='cloud'){me.safe=1.2;return}me.x=me.why==='off'?0:me.x;me.safe=1;ev.push({k:'back'});launch(Math.max(LOW,G.v*.8))}return}
    me.hold=d;const goal=d?d*G.tuck():Math.sign(me.w)*Math.min(Math.abs(me.w),OPEN);me.w+=clamp(goal-me.w,-70*dt,70*dt);me.ang+=me.w*dt;me.vx+=clamp((d?d*drift():me.vx*.985)-me.vx,-14*dt,14*dt);me.x+=me.vx*dt;me.vy-=GRAV*dt;me.y+=me.vy*dt;
    const cy=me.y+.75;for(const q of G.stars){if(q.got)continue;let dx=me.x-q.x,dy=cy-q.y;if(G.power.magnet>0&&Math.hypot(dx,dy)<5){const e=1-Math.exp(-dt*10);q.x+=dx*e;q.y+=dy*e;dx*=1-e;dy*=1-e}if(Math.abs(dx)<1&&Math.abs(dy)<1.15){q.got=true;G.got++;ev.push({k:'star',x:q.x,y:q.y,n:G.got})}}
    for(const q of G.items)if(!q.got&&Math.abs(me.x-q.x)<1.1&&Math.abs(cy-q.y)<1.3){q.got=true;G.power[q.k]=POWERS[q.k].secs||1;ev.push({k:'item',p:q.k,x:q.x,y:q.y})}
    for(const q of G.clouds){const x=q.x+Math.sin(G.t*1.1+q.ph)*.3;if(!q.gone&&me.safe<=0&&Math.abs(me.x-x)<1.05&&Math.abs(cy-q.y)<.95){q.gone=true;fall('cloud');me.safe=1;count();return}}
    if(me.y<=0&&me.vy<0){me.y=0;const e=wrap(me.ang),n=Math.round(Math.abs(me.ang)/TAU),s=G.slack();
      if(Math.abs(me.x)>WIDE){fall('off');count();return}
      if(Math.abs(e)>s){me.down=e;fall('flop');count();return}
      const good=n>0&&Math.abs(e)<PERFECT;let v=G.v;G.flips+=n;if(good){G.row++;v+=1.3}else if(n){G.row=0;v+=.6}else{v-=.6;G.row=0}const m=Math.min(5,1+G.row),p=n*n*5*m+(n?5:0);G.extra+=p;const spring=G.power.spring&&n>0;if(spring){G.power.spring=0;v+=5;ev.push({k:'spring'})}
      ev.push({k:'land',n,good,p,m,dir:Math.sign(me.ang),x:me.x});me.w=0;me.vx*=.2;launch(v)}
    count()};
  return G}
/* Made-up players for the tests: how exactly they let go, how greedy they are, how well they see the clouds */
export const SKILL={first:{late:.105,greed:.55,look:.35},beginner:{late:.085,greed:.7,look:.55},middle:{late:.055,greed:.82,look:.8},good:{late:.032,greed:.9,look:.95}};
export function bot(q,rnd=Math.random){let jump=-1,d=1,n=1,off=0,wait=0,done=false;return(G,dt)=>{const m=G.me;if(m.out>0)return{x:0};if(G.jumps!==jump){jump=G.jumps;done=false;d=Math.abs(m.x)>1?-Math.sign(m.x):(rnd()<.75?G.way:-G.way)||1;const blocked=G.clouds.some(c=>(c.x-m.x)*d>.3);if(blocked&&rnd()<q.look&&Math.abs(m.x-d*-1.4)<WIDE)d=-d;const fit=(G.air()*.86-.2)*G.tuck()/TAU;n=Math.max(rnd()<q.greed?1:0,Math.floor(fit*(.6+q.greed*.42)));off=(rnd()+rnd()+rnd()-1.5)*1.3*q.late;wait=.1+rnd()*.12+q.late}
    wait-=dt;if(wait>0||!n||done)return{x:0};const turned=Math.abs(m.ang),rest=G.left()*OPEN+.5;if(turned+rest+off*G.tuck()>=n*TAU){done=true;return{x:0}}return{x:d}}}
