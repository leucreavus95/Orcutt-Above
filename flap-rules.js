/* The rules of Paper Route, without any picture: how the paper plane flies, what stands in its way on each day of the week, and which folds it can get.
   One button: every tap is a gust of wind under the wings. Five days of gates, then the weekend, which gets faster until the last heart is gone.
   flap3d.js draws this. The test players in tools/flap play it without a picture. */
export const H=10,R=.5,GAP=4.2,BLOWN=1.5;   // how high the sky over the desk is, how big the plane and its rider are, the widest gap, seconds nothing can hurt after a crash
export const DAYS=[
  {n:'Monday',sub:'Math desk',gates:12,kinds:['pencil'],v:5.3},
  {n:'Tuesday',sub:'Art desk',gates:14,kinds:['pencil','slide'],v:5.7},
  {n:'Wednesday',sub:'Library desk',gates:15,kinds:['books','pencil','slide'],v:6},
  {n:'Thursday',sub:'Craft desk',gates:16,kinds:['snip','slide','books'],v:6.3},
  {n:'Friday',sub:'Science desk',gates:18,kinds:['wind','snip','slide','pencil'],v:6.6},
  {n:'Weekend',sub:'How far can you go?',gates:1e9,kinds:['pencil','slide','books','snip','wind'],v:6.9}];
export const FOLDS={
  nose:{n:'Eraser nose',d:'Once a day, bounce off a crash without losing a heart'},
  small:{n:'Tiny fold',d:'A smaller plane slips through more easily'},
  magnet:{n:'Paper clip magnet',d:'Letters fly to you from far away'},
  buddy:{n:'Wing buddy',d:'A little plane follows you and doubles every letter'},
  chute:{n:'Napkin parachute',d:'You sink more slowly'},
  spike:{n:'Sharp nose',d:'Every tenth gate, you smash right through'},
  heart:{n:'Tape roll',d:'Fixes your plane: one more heart'}};
const POINT={pencil:.75,snip:.9};   // how long the pointed end is, where there is less to bump into
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI;

export function newGame(rnd=Math.random){
  const G={phase:'wait',t:0,x:0,y:5,vy:0,score:0,hearts:3,day:0,passed:0,through:0,letters:0,perfect:0,row:0,gates:[],mail:[],events:[],folds:new Set(),offer:null,safe:0,flaps:0,nose:0,charge:0,won:false,house:0,wait:0};
  const say=(k,o={})=>G.events.push({k,...o}),has=k=>G.folds.has(k);
  G.size=()=>R*(has('small')?.72:1);
  // where the hole of a gate is right now: [bottom, top]
  G.hole=(g,t=G.t)=>{const c=g.k==='slide'?g.c+Math.sin(t*g.w+g.ph)*g.a:g.c,o=g.k==='snip'?g.gap*(.83+.17*Math.sin(t*g.w+g.ph)):g.gap;return[c-o/2,c+o/2]};
  G.speed=()=>{const D=DAYS[G.day];return D.v+(G.day===5?Math.min(4.5,G.passed*.075):0)};
  function plan(){const D=DAYS[G.day],far=G.gates.length?G.gates[G.gates.length-1].x:G.x+5;
    if(G.made>=D.gates||far>G.x+34)return;const n=G.made++,k=D.kinds[n<D.kinds.length?n:Math.floor(rnd()*D.kinds.length)];
    const space=n?8.4+G.day*.12+(k==='slide'?.5:0)+rnd()*1.2:8.9,x=far+space,hard=G.day+(G.day===5?Math.min(8,n/9):n/D.gates),gap=GAP-hard*.17+(k==='slide'?.15:k==='snip'?.45:0);
    const last=G.gates.length?G.gates[G.gates.length-1].c:5,lo=gap/2+.95,hi=H-gap/2-.55;let c=0;for(let i=0;i<9;i++){c=lo+rnd()*(hi-lo);if(Math.abs(c-last)<3.7&&Math.abs(c-last)>.7)break}c=clamp(c,last-3.7,last+3.7);
    const g={k,x,c,gap,w:0,ph:rnd()*6,a:0,half:k==='books'?1.05:k==='snip'?.5:.55,n:G.day*100+n,look:Math.floor(rnd()*1e6),hit:0,done:false};
    if(k==='slide'){g.a=.65+hard*.09;g.w=1.25+hard*.08;g.c=clamp(c,lo+g.a,hi-g.a)}
    if(k==='snip')g.w=1.7+hard*.08;
    if(k==='wind'){g.fan=rnd()<.5?1:-1}
    // letters on the way to the hole, in a bow
    if(rnd()<.72){const from=x-space+1.9,m=3+Math.floor(rnd()*2),a=last,b=g.c,up=(rnd()-.5)*1.6;for(let i=0;i<m;i++){const u=(i+1)/(m+1);G.mail.push({x:from+(space-3.4)*u,y:clamp(a+(b-a)*u+Math.sin(u*PI)*up,1,H-1),gold:i===m-1&&rnd()<.16,id:g.n*10+i,got:false})}}
    G.gates.push(g)}
  function dayStart(){G.phase='wait';G.made=0;G.passed=0;G.vy=0;G.y=5;G.gates=[];G.mail=[];G.house=0;G.nose=has('nose')?1:0;G.safe=0;G.from=G.x;for(let i=0;i<5;i++)plan();say('day',{d:G.day})}
  // the button
  G.flap=()=>{if(G.phase==='wait')G.phase='fly';if(G.phase!=='fly')return false;G.vy=6.6;G.flaps++;say('flap');return true};
  function crash(g,floor){if(G.safe>0)return;G.row=0;G.safe=BLOWN;G.vy=floor?8.2:clamp(G.vy,2.5,5);if(g){g.hit=G.t||.001;g.dead=true}
    if(G.nose>0){G.nose--;say('boing',{g});return}
    G.hearts--;say('crash',{g,floor});if(G.hearts<=0){G.phase='down';G.wait=1.5;G.vy=3}}
  G.choose=k=>{if(!G.offer||!G.offer.includes(k))return false;G.offer=null;if(k==='heart')G.hearts=Math.min(5,G.hearts+1);else G.folds.add(k);if(k==='spike')G.charge=0;G.day++;dayStart();return true};
  function home(){G.phase='home';G.wait=2.6;const b=250+G.day*150+G.hearts*50;G.score+=b;const fix=G.hearts<3;if(fix)G.hearts++;say('home',{b,d:G.day,fix});if(G.day===4)G.won=true}
  G.step=dt=>{G.t+=dt;if(G.phase==='wait'){G.y=5+Math.sin(G.t*2.4)*.16;return}
    if(G.phase==='pick'||G.phase==='over')return;
    if(G.phase==='down'){G.x+=2.2*dt;G.vy-=19*dt;G.y=Math.max(.4,G.y+G.vy*dt);if((G.wait-=dt)<=0){G.phase='over';say('over')}return}
    if(G.phase==='home'){G.x+=Math.max(0,G.house-1.7-G.x)*2.4*dt;G.y+=(3.3-G.y)*3*dt;G.vy=0;if((G.wait-=dt)<=0){const l=Object.keys(FOLDS).filter(k=>!has(k)&&(k!=='heart'||G.hearts<5));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';say('pick')}return}
    G.safe=Math.max(0,G.safe-dt);const v=G.speed(),r=G.size();G.x+=v*dt;
    const g0=G.gates.find(g=>!g.done&&g.k==='wind'),d0=g0?g0.x-G.x:99;G.blow=d0<4.2&&d0>1?g0.fan:0;   // a fan in front of the gate lifts or presses the plane
    G.vy+=(-19*(has('chute')&&G.vy<0?.68:1)+G.blow*5.2)*dt;if(has('chute'))G.vy=Math.max(G.vy,-6.5);G.vy=Math.max(G.vy,-11);G.y+=G.vy*dt;
    if(G.y>H-.3){G.y=H-.3;G.vy=Math.min(0,G.vy)}
    if(G.y<r+.1){G.y=r+.1;if(G.safe>0)G.vy=7;else crash(null,true)}
    if(G.phase!=='fly')return;
    for(const g of G.gates){if(g.done)continue;const dx=G.x-g.x;
      if(!g.dead&&Math.abs(dx)<g.half+r){const[a,b]=G.hole(g),px=clamp(G.x,g.x-g.half,g.x+g.half),d=G.x-px,q=(y0,y1,d=G.x-px)=>{const e=G.y-clamp(G.y,y0,y1);return d*d+e*e<r*r},s=POINT[g.k]||0,m=s&&G.x-clamp(G.x,g.x-.16,g.x+.16);
        if(q(-9,a-s)||q(b+s,99)||s&&(q(-9,a,m)||q(b,99,m))){if(has('spike')&&G.charge>=9){G.charge=-1;g.hit=G.t;g.dead=true;G.score+=50;say('smash',{g})}else if(G.safe<=0)crash(g);if(G.phase!=='fly')return}}
      if(dx>0&&!g.mid){g.mid=true;const[a,b]=G.hole(g);g.off=Math.abs(G.y-(a+b)/2)}
      if(dx>g.half+r*.6){g.done=true;G.passed++;G.through++;if(has('spike'))G.charge=Math.min(9,G.charge+1);
        if(!g.dead){const p=g.off<.5;if(p){G.row++;G.perfect++}else G.row=0;const w=10+(p?Math.min(5,G.row)*5:0);G.score+=w;say('gate',{g,p,w})}else say('gone',{g});
        if(G.passed===DAYS[G.day].gates){G.house=g.x+11;say('house')}}}
    if(G.house&&G.x>G.house-7){home();return}
    const pull=has('magnet')?3.6:0;
    for(const m of G.mail){if(m.got)continue;const dx=G.x-m.x,dy=G.y-m.y,d=Math.hypot(dx,dy);if(pull&&d<pull){const q=Math.min(d,15*dt);m.x+=dx/d*q;m.y+=dy/d*q}
      if(d<r+.42){m.got=true;const w=(m.gold?25:5)*(has('buddy')?2:1);G.letters++;G.score+=w;say('mail',{m,w})}}
    G.gates=G.gates.filter(g=>g.x>G.x-14);G.mail=G.mail.filter(m=>!m.got&&m.x>G.x-9);plan()};
  dayStart();return G}

/* The test players. lag: how late they see things, miss: how far off they aim, wise: whether they pick a fold with sense */
export const SKILL={first:{lag:.17,miss:.95},beginner:{lag:.13,miss:.72},middle:{lag:.085,miss:.5},good:{lag:.03,miss:.2}};
export function player(k,rnd=Math.random){let rest=0,off=0,n=-1,go=.8;return(G,dt)=>{if(G.phase==='pick'){G.choose(G.offer[Math.floor(rnd()*G.offer.length)]);go=.8;return}
  if(G.phase==='wait'){if((go-=dt)<0)G.flap();return}if(G.phase!=='fly')return;rest-=dt;
  const g=G.gates.find(g=>!g.done&&G.x<g.x+g.half+.3);let c=4;if(g){if(g.n!==n){n=g.n;off=(rnd()+rnd()+rnd()-1.5)*k.miss*1.15}const t=Math.max(0,(g.x-G.x)/G.speed()),[a]=G.hole(g,G.t+t*(1-k.lag*3));c=a+G.size()+.42+off+(t>.9?.5:0)}
  if(rest<=0&&G.y+G.vy*k.lag<c&&G.vy<3){G.flap();rest=.12+rnd()*k.lag}}}
