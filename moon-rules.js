/* The rules of Moon Plane, without any picture: how the paper plane flies, what hangs in the sky, what the workshop sells and when the moon goes down.
   A plane has no engine of its own: diving makes it fast, climbing makes it slow. Fans, wings, rockets, rings and warm air take it higher, throw after throw, up to the moon.
   moon3d.js draws this. The test players in tools/moon play it without a picture. */
export const MOON=365,ROOF=7,NIGHT=210,G0=11;   // how high the moon is, where the plane starts, seconds of flying until the moon has gone down, how hard the ground pulls
export const SHOP={
  fan:{n:'Rooftop fans',d:['A fan behind you: faster throws','A second fan','A third fan','Hurricane: a fourth fan'],cost:[15,45,90,170]},
  wings:{n:'Wings',d:['Longer wings lose less speed','Striped wings, longer still','Double wings','Glider wings'],cost:[10,35,75,140]},
  rocket:{n:'Bottle rocket',d:['Hold E to fire a rocket','A bigger rocket','Two rockets','Three rockets'],cost:[20,50,100,190]},
  nose:{n:'Eraser nose',d:['Bounces off the first thing it hits','Bounces off three things'],cost:[30,110]},
  magnet:{n:'Star magnet',d:['Pulls in stars that are near','Pulls in stars from far away'],cost:[25,90]}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
// what hangs where: r is how near you must come
export const THINGS={star:{r:1.7},big:{r:2.2},ring:{r:3.2},warm:{r:4.2},bird:{r:1.7,bad:.55},kite:{r:1.9,bad:.6},storm:{r:3,bad:.5},drone:{r:1.8,bad:.55},rock:{r:2.4,bad:.5},sat:{r:2.8,bad:.5}};
export const ZONES=[{n:'Over the school',to:90},{n:'In the clouds',to:200},{n:'Edge of the sky',to:285},{n:'Space',to:9e9}];
export const zone=y=>ZONES.findIndex(z=>y<z.to);
const CW=46,CH=34;

export function newGame(rnd=Math.random){
  const G={phase:'aim',t:0,left:NIGHT,score:0,stars:0,earned:0,throws:0,best:0,far:0,events:[],up:{fan:0,wings:0,rocket:0,nose:0,magnet:0},p:null,cells:new Map(),near:[],swing:0,won:false,last:null,power:0};
  const say=(k,o={})=>G.events.push({k,...o});
  const u=G.up;G.cost=k=>SHOP[k].cost[u[k]];G.can=k=>G.cost(k)!==undefined&&G.stars>=G.cost(k);
  G.ready=()=>{G.phase='aim';G.swing=0;G.cells=new Map();G.near=[];G.p={x:0,y:ROOF+1.6,a:.6,s:0,fuel:[0,1.1,1.8,2.7,3.8][u.rocket],full:[1,1.1,1.8,2.7,3.8][u.rocket],nose:[0,1,3][u.nose],spin:0,t:0,got:0,top:0,boost:0,burn:false,hit:0};say('ready')};
  // a cell of sky, filled the first time the plane comes near
  function cell(cx,cy){const key=cx+','+cy;let l=G.cells.get(key);if(l)return l;l=[];G.cells.set(key,l);if(cy<0||cx<0||cx===0&&cy===0)return l;const y0=cy*CH,x0=cx*CW,z=zone(y0+CH/2),put=(k,x,y,o={})=>{if(y>3&&y<MOON-14&&!(x<24&&y<30))l.push({k,x,y,x0:x,y0:y,ph:rnd()*6,...o})},px=()=>x0+rnd()*CW,py=()=>y0+rnd()*CH;
    // a row of stars, rising or in a bow
    if(rnd()<.8){const x=px(),y=py(),a=-.5+rnd()*1.3,n=4+Math.floor(rnd()*3),b=(rnd()-.5)*.35;for(let i=0;i<n;i++)put('star',x+Math.cos(a+b*i)*i*3.1,y+Math.sin(a+b*i)*i*3.1,{v:[2,3,5,7][z]})}
    if(rnd()<.18)put('big',px(),py(),{v:[8,15,28,40][z]});
    if(rnd()<.36)put('ring',px(),py(),{a:.35+rnd()*.5});
    if(z<2&&rnd()<[.26,.2][z])put('warm',px(),py());
    const bad=[['bird','kite'],['storm','drone','bird'],['drone','sat','rock'],['rock','sat','rock']][z],m=[.38,.62,.72,.85][z];if(rnd()<m)put(bad[Math.floor(rnd()*bad.length)],px(),py(),{v:(rnd()-.5)*3});if(z>1&&rnd()<.4)put(bad[Math.floor(rnd()*bad.length)],px(),py(),{v:(rnd()-.5)*4});return l}
  // the pointer of the power meter: 1 in the middle
  G.meter=()=>1-Math.abs(Math.sin(G.swing*2.5+1.2));
  G.throw=()=>{if(G.phase!=='aim'||G.swing<.35)return false;const m=G.meter(),p=G.p;G.power=m;G.throws++;p.s=[27,41,57,74,92][u.fan]*(.68+.32*m);p.a=.78;G.phase='fly';say('throw',{m});return true};
  G.buy=k=>{if(G.phase!=='shop'||!G.can(k))return false;G.stars-=G.cost(k);u[k]++;say('bought',{k});return true};
  G.next=()=>{if(G.phase!=='shop')return;if(G.left<=0){over();return}G.ready()};
  function over(){G.phase='over';say('over')}
  const earn=(v,o)=>{G.stars+=v;G.earned+=v;G.p.got+=v;G.score+=v*5;say('star',{v,...o})};
  function land(){const p=G.p,h=Math.floor(p.top),v=Math.round(h/3.6+p.x/16);G.last={h,far:Math.floor(p.x),got:p.got,bonus:v,record:h>G.best};if(h>G.best){G.score+=(h-Math.floor(G.best))*5;G.best=h}G.far=Math.max(G.far,p.x);G.stars+=v;G.earned+=v;G.score+=v*5;G.phase='down';G.wait=1.5;say('down')}
  // up: the nose is pulled up. burn: the rocket is on
  G.step=(dt,up=false,burn=false)=>{G.t+=dt;if(G.phase==='aim'){G.swing+=dt;return}
    if(G.phase==='down'){if((G.wait-=dt)<=0){if(G.left<=0)over();else{G.phase='shop';say('shop')}}return}
    if(G.phase==='moon'){if((G.wait-=dt)<=0)over();return}
    if(G.phase!=='fly')return;const p=G.p;p.t+=dt;const was=G.left;G.left=Math.max(0,G.left-dt);if(was>20&&G.left<=20)say('late');
    p.spin=Math.max(0,p.spin-dt);p.hit=Math.max(0,p.hit-dt);p.boost=Math.max(0,p.boost-dt);p.burn=burn&&p.fuel>0&&p.spin<=0;if(p.burn){p.fuel=Math.max(0,p.fuel-dt);if(!p.lit){p.lit=true;say('burn')}if(!p.fuel)say('empty')}else p.lit=false;
    // the nose. A slow plane cannot hold it up
    const slow=clamp((p.s-6)/9),want=p.spin>0?-.5:up?mix(-.9,1.15,slow):-.55,rate=up?2.3:1.7;p.a+=clamp(want-p.a,-rate*dt,rate*dt);
    const drag=[.0062,.0046,.0034,.0025,.0018][u.wings],thin=clamp(1-p.y/900,.35);let ds=-G0*(1-[0,.12,.2,.27,.33][u.wings]*(p.a>0?1:.3))*Math.sin(p.a)-drag*thin*p.s*p.s-(up?1.6:.8)*(1-u.wings*.12)-Math.max(0,p.t-10)*.24-(G.left<=0?4:0);if(p.burn)ds+=[0,32,38,43,48][u.rocket];if(p.boost>0)ds+=20;p.s=clamp(p.s+ds*dt,4,110);
    p.x+=p.s*Math.cos(p.a)*dt;p.y+=p.s*Math.sin(p.a)*dt;p.top=Math.max(p.top,p.y);
    const z=zone(p.y);if(z>(G.seen||0)){G.seen=z;say('zone',{z})}
    if(p.y>=MOON-9){G.won=true;p.top=MOON;G.best=MOON;G.phase='moon';G.wait=4.2;G.bonus=1000+Math.round(G.left)*15;G.score+=G.bonus;say('moon');return}
    const cx=Math.floor(p.x/CW),cy=Math.floor(p.y/CH);G.near=[];for(let i=-1;i<=2;i++)for(let j=-1;j<=1;j++)for(const o of cell(cx+i,cy+j))if(!o.gone)G.near.push(o);
    const pull=[0,6.5,13][u.magnet];
    for(const o of G.near){const T=THINGS[o.k];if(o.v&&T.bad)o.x=o.x0+Math.sin(G.t*.5+o.ph)*o.v*2,o.y=o.y0+Math.sin(G.t*1.1+o.ph)*1.6;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);
      if(pull&&(o.k==='star'||o.k==='big')&&d<pull){const q=Math.min(d,(p.s+16)*dt);o.x+=dx/d*q;o.y+=dy/d*q}
      if(d>T.r+.6)continue;
      if(o.k==='star'||o.k==='big'){o.gone=true;earn(o.v,{o})}else if(o.k==='ring'){if(o.used)continue;o.used=true;p.boost=.55;p.a=Math.max(p.a,mix(p.a,o.a,.7));say('ring',{o})}
      else if(o.k==='warm'){p.y+=7*dt;p.a+=1.5*dt;p.s+=9*dt;if(!o.used){o.used=true;say('warm',{o})}}
      else if(!(o.hit>G.t)){o.hit=G.t+1.5;if(p.nose>0){p.nose--;p.a=Math.max(p.a,.35);say('bounce',{o});o.off=G.t}else{p.s*=T.bad;p.spin=.55;p.hit=.6;say('hit',{o})}}}
    if(p.y<=1){p.y=1;land()}};
  G.ready();return G}

/* The test players. see: how far they look ahead, timing: how well they stop the power meter, wise: whether they shop with sense */
export const SKILL={beginner:{see:.15,timing:.45,wise:0,lag:.5},middle:{see:.6,timing:.75,wise:.6,lag:.22},good:{see:1,timing:.95,wise:1,lag:.08}};
export function player(k,rnd=Math.random){let up=false,think=0,goal=0;return(G,dt)=>{if(G.phase==='aim'){if(!goal)goal=k.timing+rnd()*(1-k.timing)*.5-rnd()*.1;if(G.swing>.5&&G.meter()>=Math.min(.95,goal)){G.throw();goal=0}return[false,false]}
  if(G.phase==='shop'){for(;;){const l=Object.keys(SHOP).filter(G.can);if(!l.length)break;const pick=rnd()<k.wise?['fan','rocket','wings','magnet','nose'].filter(x=>l.includes(x)).sort((a,b)=>G.cost(a)*(/fan|rock|wing/.test(a)?1:4)-G.cost(b)*(/fan|rock|wing/.test(b)?1:4))[0]:l[Math.floor(rnd()*l.length)];G.buy(pick)}G.next();return[false,false]}
  if(G.phase!=='fly')return[false,false];think-=dt;const p=G.p;if(think<=0){think=k.lag*(.6+rnd()*.8);let want=null,s=1e9;for(const o of G.near){const dx=o.x-p.x;if(dx<2||dx>34)continue;const bad=THINGS[o.k].bad;if(bad||o.used)continue;const c=dx+Math.abs(o.y-p.y)*1.5-(o.k==='ring'?14:0);if(c<s){s=c;want=o}}
    const fast=k.wise>.3&&p.s>30-10*k.wise;if(fast)up=p.a<1.05;else if(want&&rnd()<k.see)up=Math.atan2(want.y-p.y,want.x-p.x)>p.a;else up=p.s>14+(1-k.see)*rnd()*14;
    for(const o of G.near)if(THINGS[o.k].bad&&rnd()<k.see){const dx=o.x-p.x,dy=o.y-(p.y+Math.tan(p.a)*dx);if(dx>0&&dx<20&&Math.abs(dy)<4)up=dy<0}if(p.y<14&&p.s>10)up=true}
  return[up,p.a>.3&&p.s<45+k.see*10]}}
