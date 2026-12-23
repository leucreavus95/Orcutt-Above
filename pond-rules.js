/* The rules of Pond Day, without any picture: casting, sinking, steering past fish on the way up, selling the catch and the shop.
   Lengths are in metres. x runs across the pond (the middle is 0), y is how deep something is. pond3d.js draws it and turns the events into sound and pictures. */
export const STEP=1/60,HALF=6,CASTS=15;
export const ZONES=[{n:'Sunny Shallows',y:0},{n:'Locker Reef',y:22},{n:'Sunken Library',y:50},{n:'Lights-Out Deep',y:82},{n:"Principal's Trench",y:118}];
export const zoneAt=y=>{let z=0;while(z<4&&y>=ZONES[z+1].y)z++;return z};
/* The fish: z where it lives, v what it sells for, w how common it is, r its size, s its speed, m how it moves, g how many swim together */
export const FISH=[
 {id:'cracker',n:'Goldfish Cracker',z:0,v:3,w:5,r:.42,s:1.1,m:'cruise',g:[2,4]},{id:'pencil',n:'Pencil Minnow',z:0,v:4,w:4,r:.45,s:2,m:'cruise',g:[2,3]},{id:'eraser',n:'Eraser Guppy',z:0,v:6,w:3,r:.45,s:1.3,m:'bob',g:[1,2]},{id:'apple',n:'Apple Snapper',z:0,v:14,w:.8,r:.55,s:2.3,m:'dart',g:[1,1]},
 {id:'square',n:'Triangle Tang',z:1,v:11,w:4,r:.55,s:1.7,m:'cruise',g:[2,3]},{id:'sticky',n:'Sticky Note Ray',z:1,v:15,w:3.4,r:.65,s:1.5,m:'wave',g:[1,2]},{id:'globe',n:'Globe Puffer',z:1,v:20,w:2.6,r:.65,s:.9,m:'bob',g:[1,1]},{id:'crayon',n:'Crayon Betta',z:1,v:45,w:.8,r:.6,s:2.7,m:'dart',g:[1,1]},
 {id:'book',n:'Book Angelfish',z:2,v:32,w:4,r:.65,s:1.6,m:'cruise',g:[1,3]},{id:'ruler',n:'Ruler Eel',z:2,v:42,w:3,r:.7,s:2.6,m:'wave',g:[1,1]},{id:'horse',n:'Question Seahorse',z:2,v:55,w:2.4,r:.6,s:.8,m:'bob',g:[1,2]},{id:'paint',n:'Paintbrush Lionfish',z:2,v:130,w:.8,r:.7,s:2.8,m:'dart',g:[1,1]},
 {id:'lamp',n:'Desk Lamp Angler',z:3,v:85,w:4,r:.7,s:1.5,m:'cruise',g:[1,2]},{id:'squid',n:'Light Bulb Squid',z:3,v:105,w:3,r:.65,s:1.8,m:'bob',g:[1,3]},{id:'turtle',n:'Calculator Turtle',z:3,v:140,w:2.4,r:.8,s:1.2,m:'wave',g:[1,1]},{id:'manta',n:'Disco Manta',z:3,v:340,w:.75,r:.95,s:3,m:'wave',g:[1,1]},
 {id:'clock',n:'Alarm Clock Piranha',z:4,v:200,w:4,r:.65,s:2.6,m:'cruise',g:[2,3]},{id:'trumpet',n:'Trumpet Fish',z:4,v:270,w:3,r:.8,s:1.9,m:'wave',g:[1,2]},{id:'trophy',n:'Trophy Tuna',z:4,v:480,w:1.6,r:.8,s:3.3,m:'dart',g:[1,1]},{id:'bus',n:'School Bus Whale',z:4,v:1500,w:.45,r:1.6,s:1.3,m:'cruise',g:[1,1]}];
const kind=Object.fromEntries(FISH.map((f,i)=>[f.id,i]));
// what is in the way: junk fills a hook, a jellyfish shakes off two fish, the scissor shark cuts off half
export const JUNK=[{id:'boot',n:'Old gym shoe',r:.5},{id:'can',n:'Tin can',r:.42}],JELLY={r:.62,lose:2},SHARK={r:.85,s:6.2};
export const LINE=[14,24,36,50,66,84,104,126,150],HOOKS=[3,4,5,6,8,10,12,15];
export const GOLD=5,LASTX=2,NEWX=2;
export const SHOP={
 line:{n:'Longer line',max:LINE.length-1,p:[15,45,120,280,620,1300,2500,4600]},
 hooks:{n:'More hooks',max:HOOKS.length-1,p:[20,60,160,400,900,1900,3800]},
 net:{n:'Hand net',max:2,p:[70,1100]},bubble:{n:'Bubble shield',max:2,p:[110,1300]},magnet:{n:'Fish magnet',max:2,p:[160,1700]},duck:{n:'Diver duck',max:2,p:[240,2400]},treat:{n:'Golden bait',max:2,p:[320,2900]}};
export const NETR=2.7,NETN=[0,3,6],PULL=[0,2,3],GILD=[.025,.09,.18];
export const speedUp=r=>3.3+r*.026,speedDown=r=>r/(1.5+r/42);

export function newGame(rnd=Math.random){
  const rr=(a,b)=>a+(b-a)*rnd(),ri=(a,b)=>Math.floor(rr(a,b+1)),pick=l=>{let t=l.reduce((s,f)=>s+f.w,0)*rnd();for(const f of l)if((t-=f.w)<=0)return f;return l[l.length-1]};
  const G={phase:'aim',t:0,pt:0,cast:0,casts:CASTS,coins:0,score:0,up:{line:0,hooks:0,net:0,bubble:0,magnet:0,duck:0,treat:0},x:0,y:0,to:0,vx:0,reach:0,fish:[],pearls:[],bad:[],hung:[],events:[],found:new Set(),best:null,deepest:0,want:null,wants:0,nets:0,shield:0,safe:0,duck:null,extra:0,calm:false,pearlRun:0,zone:0};
  const ev=(k,o={})=>G.events.push({k,...o}),go=p=>{G.phase=p;G.pt=0};let ids=0;
  G.cap=()=>HOOKS[G.up.hooks];G.used=()=>G.hung.filter(h=>!h.free).length;G.len=()=>LINE[G.up.line];G.last=()=>G.casts-G.cast<=(G.phase==='aim'||G.phase==='shop'?1:0);
  G.price=k=>G.up[k]<SHOP[k].max?SHOP[k].p[G.up[k]]:null;
  // the needle of the casting meter swings from -1 to 1; the middle is best
  G.needle=()=>Math.sin(G.pt*(G.calm?1.7:2.5)+4.7);
  G.worth=f=>Math.round((f.junk?1:FISH[f.i].v)*(f.gold?GOLD:1));
  function newWant(){const z=zoneAt(G.len()),l=FISH.filter(f=>f.w>1&&(f.z===z&&G.len()-ZONES[z].y>8||f.z===z-1||z===0&&f.z===0)&&!(G.want&&G.want.i===kind[f.id]));const f=pick(l),n=f.z?2:3;G.want={i:kind[f.id],n,got:0,pay:Math.round(f.v*n*1.5)}}
  newWant();
  /* ---------- filling the pond for one cast ---------- */
  function fill(){G.fish=[];G.bad=[];G.pearls=[];const R=G.reach,gild=GILD[G.up.treat];let y=3.4;
    while(y<R+1.5){const z=zoneAt(y),l=FISH.filter(f=>f.z===z||f.z===z-1&&f.w>2&&y-ZONES[z].y<9),f=pick(l),n=ri(...f.g),x=rr(-HALF+1,HALF-1),d=rnd()<.5?-1:1,s=f.s*rr(.85,1.2);
      for(let i=0;i<n;i++)G.fish.push({id:++ids,i:kind[f.id],x:Math.max(-HALF,Math.min(HALF,x-d*i*(f.r*2+.35))),y:y+(i%2?.55:-.1)*f.r*1.4+rr(-.15,.15),y0:0,d,s,t:rnd()*9,gold:f.id!=='bus'&&rnd()<gild,wait:0});
      y+=rr(1.15,2)+(f.r>1?1.5:0)}
    for(const f of G.fish)f.y0=f.y;
    // trouble starts once the line has been made longer
    const clear=(y,r)=>!G.bad.some(b=>Math.abs(b.y-y)<r);
    for(let y=9;y<R-1;y+=rr(3.6,6.4)*(y>50?1:1.2)){if(y<22&&G.cast<2)continue;if(rnd()<.42)G.bad.push({k:'junk',j:rnd()<.6?0:1,x:rr(-HALF+.5,HALF-.5),y,t:rnd()*9});else if(y>12)G.bad.push({k:'jelly',x:rr(-HALF+1,HALF-1),y,y0:y,d:rnd()<.5?-1:1,t:rnd()*9})}
    for(let y=58;y<R-3;y+=rr(18,28))G.bad.push({k:'shark',x:-HALF-6,y:y+rr(-2,2),d:1,t:0,wait:rr(0,1.5)});
    if(G.extra<3&&R>30&&rnd()<.34)G.bad.push({k:'worm',x:rr(-HALF+1,HALF-1),y:rr(R*.35,R-3),t:rnd()*9});
    // a trail of pearls for the way down
    const v=speedDown(R),gap=Math.max(1.05,v*.13),a=rr(1.6,2.6),b=rr(.75,1)*(G.up.line?1.5:1.1),p=rnd()*6;for(let q=3,i=0;q<R-2;q+=gap,i++)if(i%11<8)G.pearls.push({x:Math.sin(q/v*b*2+p)*a*Math.min(1,q/8),y:q,v:1+zoneAt(q)*zoneAt(q)*2})}
  /* ---------- what the player does ---------- */
  G.steer=x=>{G.to=Math.max(-HALF,Math.min(HALF,x))};
  G.throw=()=>{if(G.phase!=='aim'||G.pt<.15)return false;const n=Math.abs(G.needle()),q=n<.16?2:n<.55?1:0;G.reach=G.len()*(q===2?1.1:q===1?1:Math.max(.72,1-(n-.55)*.6));G.cast++;G.x=G.to=0;G.y=0;G.vx=0;G.hung=[];G.nets=G.up.net?1:0;G.shield=G.up.bubble;G.safe=0;G.duck=G.up.duck?{n:G.up.duck,x:1.5,y:-1,t:2.2,at:null}:null;G.pearlRun=0;G.zone=0;if(FISH[G.want.i].z<zoneAt(G.len())-1)newWant();fill();go('fly');ev('cast',{q});return true};
  G.net=()=>{if(G.phase!=='up'||!G.nets)return false;G.nets--;const l=G.fish.filter(f=>!f.got&&Math.hypot(f.x-G.x,f.y-G.y)<NETR+FISH[f.i].r*.5).sort((a,b)=>G.worth(b)-G.worth(a)).slice(0,NETN[G.up.net]);ev('net',{x:G.x,y:G.y,n:l.length});for(const f of l)hang(f,true);return true};
  G.buy=k=>{const p=G.price(k);if(G.phase!=='shop'||p===null||G.coins<p)return false;G.coins-=p;G.up[k]++;ev('buy',{what:k,n:G.up[k]});return true};
  G.next=()=>{if(G.phase!=='shop')return false;go('aim');return true};
  function hang(f,free=false){f.got=true;G.fish=G.fish.filter(q=>q!==f);f.free=free;f.hx=f.x;f.hy=f.y;f.ht=0;G.hung.push(f);ev('hook',{f,free,n:G.used()});if(!free&&G.used()>=G.cap()&&!G.full){G.full=true;ev('full')}}
  function shake(n,why,b){if(G.safe>0||G.full)return;G.safe=1.1;if(G.shield){G.shield--;ev('shield',{b});return}const l=[];for(let i=0;i<n&&G.hung.some(h=>!h.free);i++){const j=G.hung.map(h=>!h.free).lastIndexOf(true);l.push(...G.hung.splice(j,1))}ev(why,{b,lost:l})}
  /* ---------- how everything swims ---------- */
  function swim(dt){for(const f of G.fish){if(Math.abs(f.y-G.y)>16)continue;const k=FISH[f.i];f.t+=dt;let v=f.s;
      if(k.m==='dart'){const q=f.t%2.1;v=q<.7?f.s*2.1*(1-q/.9):f.s*.18;if(q<dt&&rnd()<.4)f.d*=-1}
      f.x+=f.d*v*dt;f.v=v;const e=HALF+.3-k.r*.4;if(f.x>e&&f.d>0||f.x<-e&&f.d<0)f.d*=-1;
      f.y=f.y0+(k.m==='wave'?Math.sin(f.t*1.5)*.75:k.m==='bob'?Math.sin(f.t*1.1)*.4:Math.sin(f.t*.9)*.12)}
    for(const b of G.bad){b.t+=dt;if(b.k==='jelly'){b.x+=b.d*.7*dt;if(Math.abs(b.x)>HALF)b.d=-Math.sign(b.x);b.y=b.y0+Math.sin(b.t*1.2)*.7}
      // the shark waits outside, shows itself by a warning, then rushes across
      if(b.k==='shark'&&Math.abs(b.y-G.y)<14){if(b.wait>0){b.wait-=dt;if(b.wait<.9&&!b.told&&G.phase==='up'){b.told=true;ev('warn',{b})}}else{b.x+=b.d*SHARK.s*dt;if(Math.abs(b.x)>HALF+6){b.x=b.d*(HALF+6);b.d*=-1;b.wait=rr(1.1,2);b.told=false}}}}}
  const near=(o,r)=>Math.hypot(o.x-G.x,o.y-G.y)<r;
  function sell(){let sum=0,l=[];const rows=[];for(const f of G.hung){let v=G.worth(f),fresh=false;if(!f.junk){if(!G.found.has(f.i)){G.found.add(f.i);fresh=true;v*=NEWX}if(!G.best||G.worth(f)>G.worth(G.best))G.best=f}
      if(G.casts===G.cast)v*=LASTX;sum+=v;rows.push({f,v,fresh})}
    G.haul=rows;if(G.want){const n=G.hung.filter(f=>!f.junk&&f.i===G.want.i).length;G.want.got=Math.min(G.want.n,G.want.got+n);if(G.want.got>=G.want.n){G.want.done=true;sum+=G.want.pay}}
    G.sum=sum;return rows}
  G.step=(dt=STEP)=>{G.t+=dt;G.pt+=dt;G.safe=Math.max(0,G.safe-dt);
    if(G.phase==='fly'){if(G.pt>=.95){go('down');ev('splash')}return}
    if(G.phase==='down'||G.phase==='turn'||G.phase==='up'){const w=G.vx,d=(G.to-G.x)*11,m=15;G.vx=Math.max(-m,Math.min(m,d));G.x=Math.max(-HALF,Math.min(HALF,G.x+G.vx*dt));swim(dt);const z=zoneAt(G.y);if(z!==G.zone){if(G.phase==='down')ev('zone',{z,first:!(G.seen||=new Set()).has(z)}),G.seen.add(z);G.zone=z}}
    if(G.phase==='down'){const v=speedDown(G.reach)*Math.min(1,.35+G.pt*2,.25+(G.reach-G.y)/4);G.y=Math.min(G.reach,G.y+v*dt);G.v=v;for(const p of G.pearls)if(!p.got&&Math.abs(p.y-G.y)<.55+v*dt&&Math.abs(p.x-G.x)<.75){p.got=true;G.pearlRun++;G.coins+=p.v;G.score+=p.v;ev('pearl',{p,n:G.pearlRun})}
      if(G.reach-G.y<.03){G.deepest=Math.max(G.deepest,G.reach);go('turn');ev('bottom')}}
    else if(G.phase==='turn'){G.v=0;if(G.pt>.45){go('up');G.full=false}}
    else if(G.phase==='up'){const v=G.full?Math.max(20,G.y*1.1)*Math.min(1,.3+(G.fullT=(G.fullT||0)+dt)*2):speedUp(G.reach)*Math.min(1,.2+G.pt*1.6);if(!G.full)G.fullT=0;G.v=v;G.y=Math.max(0,G.y-v*dt);for(const h of G.hung)h.ht+=dt;
      if(!G.full){for(const f of G.fish.slice()){if(G.full)break;const r=FISH[f.i].r,p=PULL[G.up.magnet],a=Math.hypot(f.x-G.x,f.y-G.y);if(p&&a<p+r&&a>.1){const q=5.5*dt/a;f.x-=(f.x-G.x)*q;f.y0-=(f.y-G.y)*q;f.y-=(f.y-G.y)*q}if(a<r*.8+.42)hang(f)}
        for(const b of G.bad.slice()){if(G.full)break;if(b.k==='junk'&&near(b,JUNK[b.j].r+.32)){G.bad.splice(G.bad.indexOf(b),1);hang({id:++ids,junk:true,j:b.j,x:b.x,y:b.y})}else if(b.k==='jelly'&&near(b,JELLY.r+.35))shake(JELLY.lose,'sting',b);else if(b.k==='shark'&&Math.abs(b.y-G.y)<.75&&Math.abs(b.x-G.x)<1.5)shake(Math.ceil(G.used()/2),'snip',b);else if(b.k==='worm'&&near(b,1)){G.bad.splice(G.bad.indexOf(b),1);G.casts++;G.extra++;ev('worm',{b})}}
        const D=G.duck;if(D&&D.n>0&&(D.t-=dt)<=0&&!D.at){const l=G.fish.filter(f=>f.y<G.y+1&&f.y>G.y-6).sort((a,b)=>G.worth(b)-G.worth(a));if(l.length){D.at=l[0];D.at.booked=true}else D.t=.4}}
      const D=G.duck;if(D){const a=D.at;if(a&&a.got){D.at=null;D.t=.5}else if(a){const dx=a.x-D.x,dy=a.y-D.y,q=Math.hypot(dx,dy),s=Math.min(q,(9+v)*dt);D.x+=dx/q*s||0;D.y+=dy/q*s||0;if(q<.4){D.at=null;D.n--;D.t=2;hang(a,true);ev('duck',{f:a})}}else{const q=1-Math.exp(-dt*6);D.x+=(G.x+(G.x>0?-2.7:2.7)-D.x)*q;D.y+=(G.y+.2-D.y)*q}}
      if(G.y<=0){G.full=false;const rows=sell();go('land');G.landT=rows.length*.17+(rows.length?1.25:.7);ev('land',{rows})}}
    else if(G.phase==='land'&&G.pt>=G.landT){const add=G.sum;G.coins+=add;G.score+=add;ev('sold',{sum:add,want:G.want.done?G.want:null});if(G.want.done){G.wants++;newWant()}else if(FISH[G.want.i].z<zoneAt(G.len())-1)newWant();if(G.cast>=G.casts){go('over');ev('over')}else go('shop')}};
  return G}
