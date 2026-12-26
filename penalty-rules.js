/* The rules of Penalty Party: no picture, no sound, steps of 1/60 second. The goal stands at z=0, GW to each side and GH high, the ball lies at z=BZ. Student and rival take turns: one kicks, the other keeps the goal.
   The keeper is seen from behind the goal, so left and right change sides for the keys then. Both jobs use the same point, G.me: where the ball should go, or where the gloves are. Three kicks each, then sudden death. */
export const GW=2.5,GH=2,BZ=7.4,BR=.15,KICKS=3,LIVES=3,TAU=Math.PI*2;
const hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// read: how well the rival's gloves find the ball, v: how fast they are, aim: how close to the corners they kick, T: seconds their ball flies, wind: how far it blows the ball
export const MATCHES=[
 {n:'Maya',d:'You kick, then you keep the goal',who:1,read:.4,v:3,aim:.45,T:1.02},
 {n:'Leo',d:'He kicks harder',who:2,read:.56,v:3.6,aim:.6,T:.84},
 {n:'Priya',d:'Mind the wind. Look at the flag',who:3,read:.7,v:4.3,aim:.72,T:.76,wind:.55},
 {n:'Theo',d:'He looks one way and kicks the other',who:4,read:.8,v:5,aim:.84,T:.66,trick:true},
 {n:'Zoe',d:'Quick hands and a strong kick',who:5,read:.9,v:5.7,aim:.92,T:.58},
 {n:'Maya, the captain',d:'The final, with wind',who:1,read:.98,v:6.4,aim:.98,T:.53,wind:.7,trick:true}];
export const ROUNDS=MATCHES.length;
export const POWERS={gloves:{n:'Giant Gloves',d:'You catch balls that are further away'},calm:{n:'Calm Foot',d:'Your aim circle stays much smaller'},rocket:{n:'Rocket Shoe',d:'Your ball flies much faster'},slow:{n:'Sleepy Ball',d:'Their kicks are slower'},eyes:{n:'Eagle Eyes',d:'You see where they want to kick'},fool:{n:'Fake Step',d:'The first keeper dive of every match goes the wrong way'},juice:{n:'Juice Box',d:'One more heart'}};
export function newGame(rnd=Math.random,o={}){const G={round:o.round||0,lives:o.lives||LIVES,full:LIVES,score:0,powers:new Set(o.powers||[]),phase:'intro',t:0,events:[],offer:[],ready:1,aim:null,stats:{wins:0,goals:0,saves:0,stars:0},men:[]},has=k=>G.powers.has(k),ev=(k,d={})=>G.events.push({k,...d}),J=s=>(rnd()-.5)*2*s;
  G.reach=()=>has('gloves')?.62:.44;
  function setup(){G.m=MATCHES[G.round];G.t=0;G.goals=[0,0];G.kicks=[[],[]];G.fool=has('fool');G.wind=0;G.men=[];for(let i=0;i<6;i++)G.men.push({id:i,x:0,z:0});G.me=G.men[0];Object.assign(G.me,{x:0,y:.9,z:0,vx:0,vz:0});G.foe={x:0,y:.9,z:0};turn('shoot')}
  function turn(k){G.turn=k;G.stage='aim';for(const m of G.men)m.off=.12;G.st=0;G.ball={x:0,y:BR,z:BZ,p:0};G.aim=null;G.me.x=0;G.me.y=.9;G.foe.x=0;G.foe.y=.9;G.ring=.4;G.res=null;G.hit=null;G.shown=false;if(G.m.wind)G.wind=(rnd()<.5?-1:1)*(.35+.65*rnd())*G.m.wind;G.wait0=1+rnd()*.5;
    if(k==='shoot'){G.star=rnd()<.75?{x:(rnd()<.5?-1:1)*(GW-.45-rnd()*.3),y:rnd()<.5?.45:GH-.42}:null;G.sway=rnd()*6}else{G.star=null;const a=G.m.aim*(.8+rnd()*.35),s=rnd()<.5?-1:1;G.tx=cl(s*(GW-.35)*a+J(.35),-GW+.22,GW-.22);G.ty=cl(rnd()<.55?.35+rnd()*.4:1.1+rnd()*.65*a,.25,GH-.25);if(rnd()<.07*(1.4-G.m.aim)){G.ty=GH+.35}G.look=(G.m.trick&&rnd()<.6?-1:1)*Math.sign(G.tx)}ev('turn',{who:k})}
  G.spread=()=>{const k=has('calm')?.45:1,w=2.6+G.round*.25;return(.1+.3*(.5+.5*Math.cos(G.st*w)))*k};
  function shoot(){const a=rnd()*TAU,r=Math.sqrt(rnd())*G.ring;G.tx=G.me.x+Math.cos(a)*r+G.wind;G.ty=Math.max(BR,G.me.y+Math.sin(a)*r);G.stage='run';G.st=0;ev('run',{me:true})}
  function kick(me){G.stage='fly';G.st=0;G.T=me?(has('rocket')?.5:.72):G.m.T*(has('slow')?1.3:1);G.react=me?.24-.14*G.m.read:0;const g=G.foe;g.fx=g.x;g.fy=g.y;if(me){let x=G.tx,y=G.ty;/* the keeper guesses: reads the kick, or dives to a side */if(G.fool){G.fool=false;x=-G.tx||1.5;ev('fool')}else if(rnd()>G.m.read){x=J(GW*.9);y=.4+rnd()*1.2}else{x+=J(.6*(1.15-G.m.read));y+=J(.4*(1.15-G.m.read))}g.tx=cl(x,-GW,GW);g.ty=cl(y,.25,GH)}ev('kick',{me})}
  function land(me){const x=G.tx,y=G.ty,g=me?G.foe:G.me,far=hyp(g.x-x,g.y-y),reach=me?.4+.1*G.m.read:G.reach(),inside=Math.abs(x)<GW-BR*.4&&y<GH-BR*.3,post=!inside&&Math.abs(x)<GW+BR*1.6&&y<GH+BR*1.6;let r=inside?far<reach?'save':'goal':post?'post':'miss';G.res=r;G.stage='after';G.st=0;let n=0;const good=me?r==='goal':r!=='goal';if(me&&r==='goal'){n=30;G.goals[0]++;G.stats.goals++;if(G.star&&hyp(G.star.x-x,G.star.y-y)<.42){n+=25;G.stats.stars++;G.hit=true}}if(!me){if(r==='save'){n=30;G.stats.saves++}else if(r==='goal')G.goals[1]++}G.score+=n;G.kicks[me?0:1].push(me?r==='goal':r==='goal');ev('result',{r,me,good,n,x,y,star:!!G.hit})}
  function decided(){const[a,b]=G.goals,A=G.kicks[0].length,B=G.kicks[1].length,ra=Math.max(0,KICKS-A),rb=Math.max(0,KICKS-B);if(A<=KICKS&&B<=KICKS){if(a>b+rb&&(A||B))return 1;if(b>a+ra)return-1}if(A>=KICKS&&A===B&&a!==b)return a>b?1:-1;return A===B&&A>=KICKS+4?(rnd()<.5?1:-1):0}
  function end(won){G.phase='done';G.won=won;G.wait=2.8;let n=0;if(won){n=50+(G.goals[1]?0:30);G.score+=n;G.stats.wins++}else G.lives--;ev('bell',{won,n})}
  G.start=()=>{setup();G.phase='intro';G.wait=2.3;G.count=4;ev('round')};
  G.choose=k=>{if(!k||G.phase!=='pick')return;if(k==='juice'){G.lives=Math.min(4,G.lives+1);G.full=Math.max(G.full,G.lives)}else G.powers.add(k);G.round++;G.start();ev('power',{p:k})};
  G.step=(dt,I={mx:0,mz:0})=>{if(G.phase==='pick'||G.phase==='over')return;const me=G.me,foe=G.foe;
    if(G.phase==='intro'){G.wait-=dt;const c=Math.ceil(G.wait);if(c<G.count&&c>0&&c<3){G.count=c;ev('count')}if(G.wait<=0){G.phase='play';ev('go')}return}
    if(G.phase==='done'){G.wait-=dt;G.st+=dt;if(G.wait<=0){if(G.lives<=0||G.won&&G.round>=ROUNDS-1){G.phase='over';G.happy=G.lives>0;ev('over')}else if(!G.won)G.start();else{G.phase='pick';const l=Object.keys(POWERS).filter(k=>!has(k)&&(k!=='juice'||G.lives<4));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);ev('pick')}}return}
    for(const m of G.men)m.off-=dt;G.t+=dt;G.st+=dt;const shootT=G.turn==='shoot',free=shootT?G.stage==='aim':G.stage!=='after';
    // the point: straight to the mouse or finger, or with the keys. Gloves are not as quick as a mouse
    const V=shootT?9:5.6;let ox=me.x,oy=me.y;if(free){if(G.aim){const dx=G.aim[0]-me.x,dy=G.aim[1]-me.y,l=hyp(dx,dy),d=Math.min(l,V*dt);if(l>1e-4){me.x+=dx/l*d;me.y+=dy/l*d}}else{const v=shootT?3:4.4;me.x+=I.mx*v*dt*(shootT?1:-1);me.y-=I.mz*v*dt}me.x=cl(me.x,-GW-.1,GW+.1);me.y=cl(me.y,.2,GH+.1)}me.vx=(me.x-ox)/dt;me.vz=-(me.y-oy)/dt;
    G.ready=shootT&&G.stage==='aim'?1:0;const b=G.ball;
    if(G.stage==='aim'){if(shootT){G.ring=G.spread();foe.x=Math.sin(G.st*1.7+G.sway)*.7;foe.y=.9;if(I.act&&G.st>.25)shoot()}else if(G.st>G.wait0){G.stage='run';G.st=0;ev('run',{me:false})}}
    else if(G.stage==='run'){if(G.st>.68)kick(shootT)}
    else if(G.stage==='fly'){const u=Math.min(1,G.st/G.T);b.p=u;b.x=G.tx*u-G.wind*Math.sin(u*Math.PI)*.35;b.z=BZ*(1-u);b.y=BR+(G.ty-BR)*u+Math.sin(u*Math.PI)*.42;if(shootT&&G.st>G.react){const dx=foe.tx-foe.x,dy=foe.ty-foe.y,l=hyp(dx,dy),d=Math.min(l,G.m.v*dt);if(l>1e-4){foe.x+=dx/l*d;foe.y+=dy/l*d}}if(u>=1)land(shootT)}
    else if(G.st>1.45){const d=decided();if(d)return end(d>0);turn(shootT?'keep':'shoot')}
    if(G.stage==='after'){const t=G.st,r=G.res;if(r==='goal'){b.z=-Math.min(1.1,t*7);b.y=Math.max(BR,G.ty-Math.max(0,t-.12)**2*6);b.x=G.tx}else if(r==='miss'){b.z=-t*9;b.y=G.ty+t*1.6;b.x=G.tx*(1+t*.6)}else{/* back into the field */const s=Math.sign(G.tx)||1;b.x=G.tx+s*t*(r==='post'?1.2:.8);b.z=t*(r==='post'?4.5:2.2);b.y=Math.max(BR,G.ty+t*1.2-t*t*5)}}};
  return G}
