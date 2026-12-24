/* The rules of Snow Day Camp: the woods, the fire, days and nights, snow creatures, lost classmates and powers. No pictures and no sound in here,
   so a bot can play it without a screen (tools/camp/bot.mjs). camp3d.js draws what this says and turns `events` into effects and sounds.
   Metres, for a student 1.6 tall. The campfire is the middle of the world, x goes right and z goes toward the camera. */
export const ME={r:.32,speed:4.7,hearts:4,every:.42,ball:15,range:13.5,reach:1.75,swing:.52,hit:.3};
export const RINGS=[15,21,27,33,40],NEED=[18,26,34,44];     // how far the storm stays away at each size of the fire, and the logs it takes to grow it
export const DAY=50,DUSK=9,NIGHT=n=>Math.min(52,30+n*3),LOG=5,OUT=10,FIRE_R=1.05,FORT=5.5,GAP=.21,WALLS=5;   // OUT: seconds to light the fire again
// what stands in the camp: x, z, how wide
export const CAMP=[{k:'tent',x:-3.6,z:-7.1,r:1.35},{k:'pile',x:3.4,z:-7,r:.95},{k:'bench',x:-3.95,z:.75,r:.42},{k:'bench',x:-3.95,z:1.45,r:.42},{k:'bench',x:3.95,z:.85,r:.42},{k:'bench',x:3.95,z:1.55,r:.42}];
export const lightOf=f=>f<=0?2.4:4.6+.088*f;                // how far the light of the fire reaches

/* hp, speed, r: how wide, from: first night, w: how often, cold: what it does to the fire, pts, weight: how hard it is to push */
export const FOES={
  snowling:{hp:2,speed:2,r:.4,from:1,w:10,cold:6,pts:3,weight:1},
  tosser:{hp:5,speed:1.6,r:.55,from:2,w:4,cold:9,pts:6,weight:2},
  roller:{hp:4,speed:2.3,r:.62,from:3,w:3,cold:9,pts:6,weight:3},
  icer:{hp:3,speed:3.1,r:.42,from:4,w:3.4,cold:6,pts:5,weight:1},
  king:{hp:60,speed:1.05,r:1.35,cold:5,pts:120,weight:40}};
export const KINDS={blizzard:'Blizzard: the fire burns down faster',moon:'Full moon: Old Antlers is angry',toss:'Snowball fight: throwers everywhere',roll:'Avalanche: watch out for rolling snow'};
export const FRIENDS=[{n:'Maya',at:'tent',r:18,gathers:false},{n:'Leo',at:'bus',r:24.5,gathers:true},{n:'Zoe',at:'igloo',r:30,gathers:false},{n:'Sam',at:'cabin',r:36,gathers:true}];

// every power is something new to see or do. d: what it does, m: what one more level adds
export const POWERS={
  sled:{n:'Longer sled',d:'Your sled holds 5 more logs.',max:3},
  axe:{n:'Sharp axe',d:'Trees fall one swing sooner.',max:2},
  double:{n:'Two mittens',d:'Throw one more snowball every time.',max:2},
  giant:{n:'Giant snowball',d:'Every 4th snowball is huge and bursts on everything near it.',m:'Giant snowballs come sooner and burst wider.',max:2},
  fort:{n:'Snow fort',d:'Walls around the camp hold creatures back. They are rebuilt every morning.',m:'Thicker walls.',max:3},
  machine:{n:'Snowball machine',d:'It stands by the fire and shoots at creatures by itself.',m:'One more machine.',max:3},
  cocoa:{n:'Hot cocoa',d:'One more heart, and all hearts back.',max:3},
  boots:{n:'Snowshoes',d:'Run faster on snow.',max:2},
  lantern:{n:'Lantern',d:'Carry your own light. Old Antlers stays away from it, and the cold needs longer.',max:1},
  coals:{n:'Glowing coals',d:'The fire burns a quarter slower.',max:2},
  pop:{n:'Chestnuts',d:'When a creature jumps into the fire, hot chestnuts pop and hit everything near.',m:'They pop harder and farther.',max:2}};

const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function newGame(rnd=Math.random){
  const G={t:0,night:0,phase:'ready',time:0,long:DAY,fuel:62,level:1,fed:0,storm:RINGS[0],out:0,score:0,hp:ME.hearts,most:ME.hearts,up:{},kind:null,
    me:{x:0,z:2.6,vx:0,vz:0,aim:Math.PI/2,safe:0,job:null,cold:0,warm:0,want:0,wait:0,logs:0,thrown:0},
    trees:[],spots:[],friends:[],foes:[],shots:[],logs:[],gifts:[],men:[],walls:[],machines:[],moose:null,king:null,queue:[],gap:1,spawnIn:0,offer:null,events:[],id:0,
    stats:{nights:0,logs:0,trees:0,foes:0,friends:0,gifts:0}};
  const me=G.me,say=(k,o)=>G.events.push({k,...o}),lv=k=>G.up[k]||0,rr=(a,b)=>a+(b-a)*rnd(),at=(a,r)=>({x:Math.sin(a)*r,z:Math.cos(a)*r}),far=o=>hyp(o.x,o.z);
  G.lv=lv;G.cap=()=>5+5*lv('sled');G.light=()=>lightOf(G.fuel);G.need=()=>NEED[G.level-1]||0;G.points=()=>Math.round(G.score);G.dark=()=>G.phase==='night';
  const lit=o=>far(o)<G.light()+.4;

  /* ---------- the woods ---------- */
  {const a0=rnd()*TAU,turn=rnd()<.5?-1:1;FRIENDS.forEach((f,i)=>{const a=a0+turn*(i*2.2+rr(-.3,.3)),p=at(a,f.r),s={k:f.at,...p,a,r:{tent:1.5,bus:2.1,igloo:1.7,cabin:2.2}[f.at]};G.spots.push(s);
      const q=at(a,f.r-s.r-1.35);G.friends.push({id:i,n:f.n,gathers:f.gathers,home:s,...q,vx:0,vz:0,face:Math.atan2(-q.z,-q.x),state:'lost',dig:0,wait:0,job:null,logs:0,cried:0})});
    // a real bus is long: three circles in a row
    const b=G.spots[1],s=Math.sin(b.a+Math.PI/2),c=Math.cos(b.a+Math.PI/2);b.r=1.35;b.parts=[-2.3,0,2.3].map(d=>({x:b.x+s*d,z:b.z+c*d,r:1.35}));
    const free=(x,z,d)=>!(Math.abs(x)<5.4&&z<-5&&z>-10.6)&&G.spots.every(s=>(s.parts||[s]).every(q=>hyp(q.x-x,q.z-z)>q.r+d))&&G.friends.every(f=>hyp(f.x-x,f.z-z)>2.4)&&G.trees.every(t=>hyp(t.x-x,t.z-z)>d);
    for(let i=0;i<2600&&G.trees.length<235;i++){const r=8.6+34*Math.sqrt(rnd())*(i<500?.34:1),p=at(rnd()*TAU,r);if(r<43&&free(p.x,p.z,r<16?2:2.15))G.trees.push({id:G.trees.length,...p,r:.34,s:rr(.85,1.25),k:Math.floor(rnd()*3),turn:rnd()*TAU,hp:4,up:true,t:9,shake:0,fall:0})}
    // snowmen that somebody built. Most of them are only snowmen
    for(let i=0;i<40&&G.men.length<9;i++){const p=at(rnd()*TAU,rr(11,38));if(free(p.x,p.z,1.7)&&G.men.every(m=>hyp(m.x-p.x,m.z-p.z)>6))G.men.push({id:++G.id,...p,r:.5,face:rnd()*TAU,awake:false})}}
  const openSpot=(a,b)=>{for(let i=0;i<60;i++){const p=at(rnd()*TAU,rr(a,b));if(solids(p.x,p.z,1).length===0)return p}return at(rnd()*TAU,a)};
  // everything somebody of width r could bump into near x, z
  function solids(x,z,r){const o=[];for(const t of G.trees)if(t.up&&Math.abs(t.x-x)<3&&hyp(t.x-x,t.z-z)<t.r+r)o.push(t);for(const s of G.spots)for(const q of s.parts||[s])if(hyp(q.x-x,q.z-z)<q.r+r)o.push(q);for(const m of G.men)if(hyp(m.x-x,m.z-z)<m.r+r)o.push(m);if(hyp(x,z)<10)for(const c of CAMP)if(hyp(c.x-x,c.z-z)<c.r+r)o.push(c);for(const m of G.machines)if(hyp(m.x-x,m.z-z)<.5+r)o.push({...m,r:.5});if(hyp(x,z)<FIRE_R+r)o.push({x:0,z:0,r:FIRE_R,fire:1});return o}
  G.solids=solids;
  const wallAt=(x,z,r)=>{const d=hyp(x,z);if(!G.walls.length||Math.abs(d-FORT)>.36+r)return null;const a=Math.atan2(x,z);return G.walls.find(w=>w.hp>0&&Math.abs(wrap(a-w.a))<w.s+r*.7/FORT)};
  function bump(o,r,skip){for(const s of solids(o.x,o.z,r)){if(skip&&skip(s))continue;const dx=o.x-s.x,dz=o.z-s.z,d=hyp(dx,dz)||.01,p=s.r+r-d;if(p>0){o.x+=dx/d*p;o.z+=dz/d*p}}
    const w=wallAt(o.x,o.z,r);if(w){const d=far(o),e=Math.abs(wrap(Math.atan2(o.x,o.z)-w.a));if(e>w.s-.02){const a=w.a+Math.sign(wrap(Math.atan2(o.x,o.z)-w.a))*(w.s+r*.7/FORT+.002);o.x=Math.sin(a)*d;o.z=Math.cos(a)*d}else{const q=(d<FORT?FORT-.36-r:FORT+.36+r)/d;o.x*=q;o.z*=q}}return w}
  // which way to walk to get to x, z without running into a trunk
  function way(o,x,z,r,own){let tx=x,tz=z;const d0=far(o),d1=hyp(x,z);
    if(own&&G.walls.length&&(d0<FORT)!==(d1<FORT)&&G.walls.some(w=>w.hp>0)){const a=Math.atan2(o.x,o.z);let best=9;for(let i=0;i<WALLS;i++){const g=(i+.5)/WALLS*TAU,q=Math.abs(wrap(a-g));if(q<best){best=q;const R=Math.abs(d0-FORT)<1.1&&q<.16?(d1<FORT?FORT-1.4:FORT+1.4):FORT+(d0<FORT?-.95:.95),p=at(g,R);tx=p.x;tz=p.z}}}
    let ux=tx-o.x,uz=tz-o.z;const d=hyp(ux,uz)||1;ux/=d;uz/=d;let near=null,nd=2.1;
    for(const s of solids(o.x+ux*1.1,o.z+uz*1.1,1.3)){const dx=s.x-o.x,dz=s.z-o.z,al=dx*ux+dz*uz,side=dx*uz-dz*ux;if(al>0&&al<nd&&al<d-.2&&Math.abs(side)<s.r+r+.12&&hyp(s.x-tx,s.z-tz)>s.r+.3){nd=al;near=side}}
    if(near!==null){const k=(near>0?-1:1)*(1.25-nd/2.1*.5),a=ux+uz*k,b=uz-ux*k,l=hyp(a,b);return[a/l,b/l,d]}return[ux,uz,d]}

  /* ---------- day and night ---------- */
  function morning(first){G.night++;G.phase='day';G.time=G.long=DAY;G.kind=null;G.offer=null;G.queue=[];
    if(lv('fort'))G.walls=Array.from({length:WALLS},(_,i)=>({id:i,a:i/WALLS*TAU,s:Math.PI/WALLS-GAP,hp:5+4*lv('fort'),max:5+4*lv('fort')}));
    // some trees grow back, gifts turn up, and out in the woods a snowman or two wakes up when somebody comes close
    if(!first)for(const t of G.trees)if(!t.up&&rnd()<.4&&hyp(t.x-me.x,t.z-me.z)>2.5&&t.t>30){t.up=true;t.hp=4;t.t=0;t.fall=0}
    for(let i=G.gifts.length;i<2+G.level;i++){const p=openSpot(11,G.storm-1.5);G.gifts.push({id:++G.id,...p,age:0})}
    for(const m of G.men)m.awake=far(m)>13&&rnd()<.3+.05*G.night;
    say('day',{n:G.night,first})}
  function dusk(){G.phase='night';const n=G.night;G.time=G.long=NIGHT(n);const boss=n%4===0;
    G.kind=!boss&&n>2?Object.keys(KINDS)[Math.floor(rnd()*4)]:null;
    const pool=Object.entries(FOES).filter(([,f])=>f.from&&f.from<=n).map(([k,f])=>[k,f.w*(G.kind==='toss'&&k==='tosser'||G.kind==='roll'&&k==='roller'?5:1)]),sum=pool.reduce((s,p)=>s+p[1],0),fresh=Object.keys(FOES).find(k=>FOES[k].from===n);
    let N=Math.round(3+n*2.8+Math.max(0,n-5)*1.6);if(boss)N=Math.round(N*.55);N=Math.min(60,N);G.queue=[];for(let i=0;i<N;i++){let q=rnd()*sum,k=pool[0][0];for(const[id,w]of pool){q-=w;if(q<=0){k=id;break}}G.queue.push(k)}
    if(fresh)for(let i=0;i<2;i++)G.queue[1+i*2]=fresh;if(boss)G.queue.splice(2,0,'king');
    G.gap=G.time*.78/G.queue.length;G.spawnIn=1.5;G.moose=n>1?{...at(rnd()*TAU,G.storm+3),vx:0,vz:0,face:0,state:'roam',t:0,hits:0,wait:4,step:0,flinch:0}:null;
    for(const m of G.men)m.awake=false;say('night',{n,boss,kind:G.kind,fresh})}
  function dawn(){G.stats.nights++;G.score+=100;for(const f of G.foes)say('melt',{x:f.x,z:f.z,f});G.foes=[];G.queue=[];G.shots=G.shots.filter(s=>s.by!=='foe');G.king=null;if(G.moose){say('bye',{x:G.moose.x,z:G.moose.z});G.moose=null}
    const pool=Object.keys(POWERS).filter(k=>lv(k)<POWERS[k].max);G.offer=[];while(G.offer.length<3&&pool.length)G.offer.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);
    if(G.night===1&&!G.offer.some(k=>['double','giant','fort','machine'].includes(k)))G.offer[0]='double';G.phase='pick';me.job=null;say('dawn',{n:G.night})}
  G.start=()=>{if(G.phase==='ready')morning(true)};
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return false;G.up[k]=lv(k)+1;if(k==='cocoa'){G.most++;G.hp=G.most}if(k==='machine')G.machines.push({...at([.75,-2.2,2.9][lv(k)-1],3.1),face:0,wait:0,kick:0});say('power',{p:k});morning();return true};

  /* ---------- the fire ---------- */
  const cool=(v,x,z)=>{G.fuel=Math.max(0,G.fuel-v);say('hiss',{v,x,z})};
  function feed(x,z){G.fuel=Math.min(100,G.fuel+LOG);G.score++;G.stats.logs++;G.fed++;say('feed',{x,z});if(G.out>0){G.out=0;say('relit',{})}
    if(G.level<RINGS.length&&G.fed>=G.need()){G.fed=0;G.level++;say('grow',{level:G.level});for(let i=0;i<2;i++){const p=openSpot(RINGS[G.level-2]-1,RINGS[G.level-1]-2);G.gifts.push({id:++G.id,...p,age:0})}}}

  /* ---------- hits ---------- */
  function hurt(f,d,px=0,pz=0){if(f.dead)return;f.hp-=d;f.hurt=.14;f.kx+=px/f.F.weight;f.kz+=pz/f.F.weight;
    if(f.hp>0){say('hit',{x:f.x,z:f.z,f});if(f.k==='king'&&f.hp<f.max*(.66-.33*f.calls)&&f.calls<2){f.calls++;for(let i=0;i<4;i++){const a=i/4*TAU+.4;put('snowling',f.x+Math.sin(a)*1.9,f.z+Math.cos(a)*1.9)}say('call',{x:f.x,z:f.z})}return}
    f.dead=true;G.stats.foes++;G.score+=f.F.pts;say('smash',{x:f.x,z:f.z,f});if(f===G.king){G.king=null;for(let i=0;i<3;i++){const a=i/3*TAU;G.gifts.push({id:++G.id,x:f.x+Math.sin(a)*1.1,z:f.z+Math.cos(a)*1.1,age:0})}}}
  const burst=(x,z,r,d,skip)=>{for(const f of G.foes){const dx=f.x-x,dz=f.z-z,q=hyp(dx,dz);if(f!==skip&&q<r+f.r)hurt(f,d,dx/(q||1)*5,dz/(q||1)*5)}};
  function ouch(n,x,z,why){if(me.safe>0||G.phase==='over'||G.phase==='pick')return false;G.hp=Math.max(0,G.hp-n);me.safe=1.4;me.warm=0;me.job=null;const dx=me.x-x,dz=me.z-z,d=hyp(dx,dz)||1;if(why!=='cold'){me.vx+=dx/d*(n>1?11:6);me.vz+=dz/d*(n>1?11:6)}say('ouch',{n,why,x:me.x,z:me.z});if(G.hp<=0)end(why==='cold'?'cold':'hearts');return true}
  function end(why){G.phase='over';G.why=why;say('over',{why})}
  function put(k,x,z){const F=FOES[k],n=G.night,hp=k==='king'?F.hp*(1+.7*(n/4-1)):F.hp*(1+.09*Math.max(0,n-2)),f={id:++G.id,k,F,x,z,vx:0,vz:0,kx:0,kz:0,hp,max:hp,r:F.r,speed:F.speed*rr(.92,1.08)*(1+Math.min(.3,.02*n)),face:Math.atan2(-z,-x),hurt:0,age:0,ph:rnd()*TAU,act:null,at:0,wait:rr(.6,1.6),calls:0};G.foes.push(f);if(k==='king')G.king=f;return f}
  const lob=(f,tx,tz,v=8,big)=>{const a=Math.atan2(tz-f.z,tx-f.x);G.shots.push({id:++G.id,by:'foe',x:f.x+Math.cos(a)*(f.r+.2),z:f.z+Math.sin(a)*(f.r+.2),vx:Math.cos(a)*v,vz:Math.sin(a)*v,life:14/v,t:0,big});say('lob',{x:f.x,z:f.z,f})};

  /* ---------- creatures ---------- */
  function moveFoe(f,dt){f.age+=dt;f.hurt=Math.max(0,f.hurt-dt);f.at+=dt;f.wait-=dt;const pd=hyp(me.x-f.x,me.z-f.z),fd=far(f),k=f.k;let vx=0,vz=0,v=f.speed;
    const go=(x,z,q=1)=>{const[a,b]=way(f,x,z,f.r);vx=a*v*q;vz=b*v*q};
    if(k==='snowling'){const after=pd<2.6;if(f.act==='jump'){const q=f.at/.42;f.lift=Math.sin(Math.PI*clamp(q))*1;f.x=f.sx*(1-q);f.z=f.sz*(1-q);if(q>=1)inFire(f);return}
      if(fd<FIRE_R+f.r+.5&&!after){f.act='jump';f.at=0;f.sx=f.x;f.sz=f.z;return}go(after?me.x:0,after?me.z:0,after?1.15:1)}
    else if(k==='tosser'){const onMe=pd<8.6,tx=onMe?me.x:0,tz=onMe?me.z:0,d=onMe?pd:fd;if(f.act==='throw'){f.face=Math.atan2(tz-f.z,tx-f.x);if(!f.done&&f.at>.55){f.done=true;const l=onMe?d/8:0;lob(f,tx+me.vx*l*.5*onMe,tz+me.vz*l*.5*onMe)}if(f.at>1.05){f.act=null;f.wait=rr(2.1,3.2)}}
      else if(d<(onMe?7.5:6.4)){f.face=Math.atan2(tz-f.z,tx-f.x);if(f.wait<=0){f.act='throw';f.at=0;f.done=false}}else go(tx,tz)}
    else if(k==='roller'){if(f.act==='wind'){const tx=f.on?me.x:0,tz=f.on?me.z:0;f.face=Math.atan2(tz-f.z,tx-f.x);if(f.at>.85){f.act='roll';f.at=0;f.go=f.face;say('rolls',{x:f.x,z:f.z})}}
      else if(f.act==='roll'){f.r=.62+Math.min(.28,f.at*.2);f.x+=Math.cos(f.go)*8.6*dt;f.z+=Math.sin(f.go)*8.6*dt;f.spin=(f.spin||0)+8.6*dt/f.r;const hit=solids(f.x,f.z,f.r).find(s=>!s.fire);if(far(f)<FIRE_R+f.r-.1)return inFire(f);const w=wallAt(f.x,f.z,f.r);if(w){w.hp-=3;say('wall',{w});if(w.hp<=0)say('broken',{w})}if(hit||w||f.at>1.7){f.act='daze';f.at=0;f.x-=Math.cos(f.go)*.25;f.z-=Math.sin(f.go)*.25;if(hit||w)say('crash',{x:f.x,z:f.z,s:hit});if(hit&&hit.hp)hit.shake=1}}
      else if(f.act==='daze'){if(f.at>1.1){f.act=null;f.wait=rr(.7,1.4);f.r=.62}}
      else{const on=pd<8;if((on||fd<8.5)&&f.wait<=0){f.act='wind';f.at=0;f.on=on}else go(on?me.x:0,on?me.z:0);f.spin=(f.spin||0)+hyp(vx,vz)*dt/f.r}}
    else if(k==='icer'){const on=pd<10&&!(f.id%3===0),q=(f.age*1.25+f.ph)%1;f.lift=q<.5?Math.sin(q*TAU)*.75:0;if(!on&&fd<FIRE_R+f.r+.35)return inFire(f);go(on?me.x:0,on?me.z:0,q<.5?1.9:.0)}
    else if(k==='king'){if(f.act==='throw'){f.face=Math.atan2(me.z-f.z,me.x-f.x);if(!f.done&&f.at>.8){f.done=true;for(const o of[-.3,0,.3]){const a=f.face+o;lob(f,f.x+Math.cos(a)*9,f.z+Math.sin(a)*9,7.6,true)}}if(f.at>1.6){f.act=null;f.wait=rr(2.6,3.6)}}
      else if(f.act==='stomp'){if(!f.done&&f.at>.7){f.done=true;cool(f.F.cold+2,f.x,f.z);say('stomp',{x:f.x,z:f.z});if(pd<2.9)ouch(1,f.x,f.z,'king')}if(f.at>1.4){f.act=null;f.wait=.9}}
      else if(fd<FIRE_R+f.r+.9){f.face=Math.atan2(-f.z,-f.x);if(f.wait<=0){f.act='stomp';f.at=0;f.done=false}}else if(pd<11&&f.wait<=0){f.act='throw';f.at=0;f.done=false}else go(0,0)}
    if(f.hurt>0&&k!=='king'){vx*=.35;vz*=.35}
    f.vx=vx;f.vz=vz;if(vx||vz)f.face=f.face+wrap(Math.atan2(vz,vx)-f.face)*(1-Math.exp(-dt*9));f.x+=(vx+f.kx)*dt;f.z+=(vz+f.kz)*dt;const q=Math.exp(-dt*7);f.kx*=q;f.kz*=q;
    if(f.act!=='roll'){const w=bump(f,f.r*.85,s=>s.fire&&(k==='snowling'||k==='icer'));if(w&&far(f)>FORT-.2&&(vx||vz)){f.dig=(f.dig||0)+dt;if(f.dig>.55){f.dig=0;w.hp-=k==='king'?4:1;say('wall',{w});if(w.hp<=0)say('broken',{w})}}}
    if(pd<f.r+ME.r+.02&&!(f.lift>.6))ouch(1,f.x,f.z,k)}
  function inFire(f){f.dead=true;cool(f.F.cold,f.x,f.z);say('sunk',{x:f.x,z:f.z,f});if(lv('pop')){say('chestnuts',{r:2.6+lv('pop')});burst(0,0,2.6+lv('pop'),2+lv('pop'),f)}}
  /* Old Antlers cannot be beaten. He walks around the edge of the light, and whoever leaves it is chased. Snowballs make him turn away for a while */
  function moveMoose(dt){const m=G.moose;if(!m)return;m.t+=dt;m.flinch=Math.max(0,m.flinch-dt);const L=G.light(),d=hyp(me.x-m.x,me.z-m.z),out=!lit(me)&&!lv('lantern'),angry=G.kind==='moon';let v=0,tx=m.x,tz=m.z;
    if(m.state==='roam'){const a=Math.atan2(m.x,m.z),pa=Math.atan2(me.x,me.z),R=L+3.4,q=at(a+clamp(wrap(pa-a),-.35,.35)+(Math.abs(wrap(pa-a))<.3?.3*Math.sin(m.t*.5):0),R);tx=q.x;tz=q.z;v=angry?3.6:2.7;m.wait-=dt;if(out&&d<15&&m.wait<=0){m.state='warn';m.t=0;say('snort',{x:m.x,z:m.z})}}
    else if(m.state==='warn'){m.face+=wrap(Math.atan2(me.z-m.z,me.x-m.x)-m.face)*(1-Math.exp(-dt*7));if(m.t>(angry?.6:.95)){m.state='charge';m.t=0}}
    else if(m.state==='charge'){tx=me.x;tz=me.z;v=angry?6.6:5.9;if(!out||m.t>6){m.state='roam';m.t=0;m.wait=1.6}else if(d<1.45){if(ouch(2,m.x,m.z,'moose')){m.state='roam';m.t=0;m.wait=3.5}}}
    else{const q=far(m)||1;tx=m.x/q*(G.storm+5);tz=m.z/q*(G.storm+5);v=6;if(m.t>(angry?7:11)){m.state='roam';m.t=0;m.wait=1.5;m.hits=0}}
    if(m.flinch>0)v*=.3;
    // the light is a wall for him
    if(v){const[a,b,dd]=way(m,tx,tz,.7);v=Math.min(v,dd*3);m.vx+=(a*v-m.vx)*(1-Math.exp(-dt*5));m.vz+=(b*v-m.vz)*(1-Math.exp(-dt*5))}else{m.vx*=Math.exp(-dt*8);m.vz*=Math.exp(-dt*8)}
    m.x+=m.vx*dt;m.z+=m.vz*dt;bump(m,.6);const q=far(m),min=L+1.2;if(q<min){m.x*=min/q;m.z*=min/q}const s=hyp(m.vx,m.vz);m.v=s;if(s>.3)m.face+=wrap(Math.atan2(m.vz,m.vx)-m.face)*(1-Math.exp(-dt*6))}

  /* ---------- classmates ---------- */
  function moveFriend(f,dt){f.wait-=dt;f.act&&(f.act.t+=dt);const spot=at(f.id*TAU/4+.5,2.75),night=G.phase==='night';let v=0,tx=0,tz=0;
    if(f.state==='lost'){f.vx=f.vz=0;return}
    if(f.act){if(f.act.k==='throw'){if(!f.act.done&&f.act.t>.2){f.act.done=true;ball(f.x,f.z,f.aim,'friend')}if(f.act.t>.55)f.act=null}
      else if(f.act.k==='chop'){const T=f.act.tree;f.face=Math.atan2(T.z-f.z,T.x-f.x);if(!T.up){f.act=null;f.job=null}else if(f.act.t>.95){f.act.t=0;chop(T,f);if(!T.up){f.logs=2;f.act=null;f.job=null}}else if(night)f.act=null}
      f.vx=f.vz=0;return}
    if(f.state==='walk'){tx=spot.x;tz=spot.z;v=4.2;if(hyp(f.x-tx,f.z-tz)<.5){f.state='camp';say('home',{f})}}
    else if(night||!f.gathers||f.logs&&false){tx=spot.x;tz=spot.z;v=3.6;if(f.logs&&far(f)<3.4){feed(f.x,f.z);f.logs--}
      if(night&&f.wait<=0){let best=null,bd=9.5;for(const o of G.foes){const d=hyp(o.x-f.x,o.z-f.z);if(d<bd&&!o.dead){bd=d;best=o}}if(best&&far(f)<4.5){const l=bd/ME.ball;f.aim=Math.atan2(best.z+best.vz*l-f.z,best.x+best.vx*l-f.x);f.face=f.aim;f.act={k:'throw',t:0};f.wait=f.gathers?2.3:1.35;return}}}
    else if(f.logs){tx=spot.x;tz=spot.z;v=3.1;if(far(f)<3.3&&f.wait<=0){feed(f.x,f.z);f.logs--;f.wait=.35}}
    else{if(!f.job||!f.job.up){let best=null,bd=99;for(const T of G.trees){if(!T.up||far(T)>G.storm-1.5||G.friends.some(o=>o!==f&&o.job===T)||me.job&&me.job.tree===T)continue;const d=hyp(T.x-f.x,T.z-f.z)+far(T)*.4;if(d<bd){bd=d;best=T}}f.job=best}
      if(G.time<6||!f.job){tx=spot.x;tz=spot.z;v=3.4}else{const T=f.job,d=hyp(T.x-f.x,T.z-f.z);tx=T.x;tz=T.z;v=3.6;if(d<T.r+.95){f.act={k:'chop',t:0,tree:T};f.vx=f.vz=0;return}}}
    const[a,b,d]=way(f,tx,tz,.3,true);v=d<.12?0:Math.min(v,d*4);const k=1-Math.exp(-dt*9);f.vx+=(a*v-f.vx)*k;f.vz+=(b*v-f.vz)*k;f.x+=f.vx*dt;f.z+=f.vz*dt;bump(f,.3);
    if(f.state==='camp'&&hyp(f.x-me.x,f.z-me.z)<.75){const d=hyp(f.x-me.x,f.z-me.z)||1;f.x+=(f.x-me.x)/d*dt*2.2;f.z+=(f.z-me.z)/d*dt*2.2}
    for(const o of G.friends)if(o!==f&&o.state!=='lost'){const dx=f.x-o.x,dz=f.z-o.z,q=hyp(dx,dz)||1;if(q<.8){f.x+=dx/q*dt*1.6;f.z+=dz/q*dt*1.6}}
    if(hyp(f.vx,f.vz)>.4)f.face=Math.atan2(f.vz,f.vx);else if(f.state==='camp'&&hyp(f.x-spot.x,f.z-spot.z)<.6)f.face=Math.atan2(-f.z,-f.x)}

  function chop(T,who){T.hp-=who===me?1:.8;T.shake=1;T.from=Math.atan2(T.z-who.z,T.x-who.x);say('chop',{T,who});if(T.hp>(who===me?lv('axe'):0)+.01)return;
    T.up=false;T.t=0;T.fall=T.from;G.stats.trees++;say('timber',{T,who});if(who===me)for(let i=0;i<3;i++){const d=.9+i*.75;G.logs.push({id:++G.id,x:T.x+Math.cos(T.fall)*d+rr(-.25,.25),z:T.z+Math.sin(T.fall)*d+rr(-.25,.25),age:-.85,a:rnd()*TAU})}}
  const ball=(x,z,a,by,big)=>{G.shots.push({id:++G.id,by,x:x+Math.cos(a)*.45,z:z+Math.sin(a)*.45,vx:Math.cos(a)*ME.ball,vz:Math.sin(a)*ME.ball,life:ME.range/ME.ball,t:0,big})};
  // the tree or buried classmate that the student could work on from here
  G.target=()=>{let best=null,bd=9;const see=(o,r,k)=>{const dx=o.x-me.x,dz=o.z-me.z,d=hyp(dx,dz)-r;if(d<ME.reach-.35){const q=d+.35*Math.abs(wrap(Math.atan2(dz,dx)-(me.face??me.aim)));if(q<bd){bd=q;best={k,o}}}};for(const f of G.friends)if(f.state==='lost')see(f,.5,'dig');if(best)return best;for(const T of G.trees)if(T.up&&T.t>1)see(T,T.r,'chop');return best};

  /* ---------- one step ---------- */
  // input: mx, mz where the student walks (length up to 1), aim: an angle or null, fire: held down, tap: one press, work: chop or dig, held
  G.step=(dt,I)=>{
    if(G.phase!=='day'&&G.phase!=='night')return;G.t+=dt;G.time-=dt;me.safe=Math.max(0,me.safe-dt);me.wait-=dt;me.want=I.tap?ME.every:me.want-dt;
    const n=G.night,dark=G.phase==='night';
    if(!dark){if(!G.warned&&G.time<DUSK){G.warned=true;say('dusk',{})}if(G.time<=0){G.warned=false;dusk()}}else if(G.time<=0){dawn();return}
    G.storm+=clamp(RINGS[G.level-1]-G.storm,-dt*3,dt*3);
    // the fire burns down
    G.fuel=Math.max(0,G.fuel-dt*(dark?1.05+.06*Math.min(n,8):.5)*(G.kind==='blizzard'?1.5:1)*(1-.25*lv('coals')));
    if(G.fuel<=0){if(G.out<=0){G.out=OUT;say('out',{})}G.out-=dt;if(G.out<=0){end('fire');return}}

    /* the student */
    let mx=I.mx||0,mz=I.mz||0;const ml=hyp(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    if(I.aim!=null)me.aim=I.aim;else if(ml>.1)me.aim=Math.atan2(mz,mx);
    const J=me.job;
    if(J){const o=J.o,gone=J.k==='chop'?!o.up:o.state!=='lost';if(ml>.35&&J.t>.12||gone||!I.work&&(J.k==='dig'||J.t>ME.hit+.05||J.t<.08)){me.job=null;if(J.k==='dig'&&!gone)say('stopdig',{})}
      else{J.t+=dt;J.age+=dt;me.vx=me.vz=0;const dx=o.x-me.x,dz=o.z-me.z,d=hyp(dx,dz)||1,w=J.k==='chop'?o.r+STAND:.95,q=clamp(d-w,-dt*2.5,dt*2.5);me.x+=dx/d*q;me.z+=dz/d*q;me.face=Math.atan2(dz,dx);
        if(J.k==='chop'){if(!J.done&&J.t>=ME.hit){J.done=true;chop(o,me)}if(J.t>=ME.swing){J.t-=ME.swing;J.done=false}}
        else{o.dig+=dt/2.2;J.tick=(J.tick||0)+dt;if(J.tick>.45){J.tick=0;say('dig',{f:o})}if(o.dig>=1){o.state='walk';me.job=null;G.stats.friends++;G.score+=60;G.hp=Math.min(G.most,G.hp+1);say('found',{f:o})}}}}
    else if(I.work&&ml<.35){const T=G.target();if(T)me.job={...T,t:0,age:0,done:false}}
    const cold=far(me)>G.storm,sp=ME.speed*(1+.16*lv('boots'))*(cold?.72:1);if(!me.job){const k=1-Math.exp(-dt*12);me.vx+=(mx*sp-me.vx)*k;me.vz+=(mz*sp-me.vz)*k;me.x+=me.vx*dt;me.z+=me.vz*dt;if(hyp(me.vx,me.vz)>.5)me.face=Math.atan2(me.vz,me.vx)}
    bump(me,ME.r);{const d=far(me);if(d>43){me.x*=43/d;me.z*=43/d}}
    if((I.fire||me.want>0)&&!me.job&&me.wait<=0){const m=1+lv('double'),big=lv('giant')&&++me.thrown%(5-lv('giant'))===0;for(let i=0;i<m;i++)ball(me.x,me.z,me.aim+(i-(m-1)/2)*.13,'me',big&&i===m-1>>1);me.wait=ME.every;me.want=0;say('throw',{x:me.x,z:me.z,big})}
    // in the storm it gets cold fast. By the fire it gets warm again
    if(cold){me.cold+=dt*(lv('lantern')?.5:1);if(me.cold>3.4){me.cold=1.6;ouch(1,me.x,me.z,'cold');if(G.phase==='over')return}}else me.cold=Math.max(0,me.cold-dt*2);
    if(far(me)<3.4&&G.fuel>25&&G.hp<G.most&&me.safe<=0){me.warm+=dt/9;if(me.warm>=1){me.warm=0;G.hp++;say('warm',{})}}else me.warm=Math.max(0,me.warm-dt);
    // logs jump on the sled, and off it into the fire
    for(const l of G.logs){l.age+=dt;if(!l.got&&l.age>.1&&me.logs<G.cap()&&hyp(l.x-me.x,l.z-me.z)<1.35){l.got=true;me.logs++;say('log',{l})}}G.logs=G.logs.filter(l=>!l.got);
    if(me.logs&&far(me)<2.9&&(me.toss=(me.toss||0)-dt)<=0){me.toss=.13;me.logs--;feed(me.x,me.z)}
    for(const g of G.gifts){g.age+=dt;if(!g.got&&hyp(g.x-me.x,g.z-me.z)<.95){g.got=true;G.stats.gifts++;G.score+=10;let w=['cocoa','coal','wood','stars'][Math.floor(rnd()*4)];if(w==='cocoa'&&G.hp>=G.most)w='coal';if(w==='cocoa')G.hp++;if(w==='coal'){G.fuel=Math.min(100,G.fuel+25);if(G.out>0){G.out=0;say('relit',{})}}if(w==='wood')for(let i=0;i<4;i++)G.logs.push({id:++G.id,x:g.x+Math.sin(i*1.6)*.7,z:g.z+Math.cos(i*1.6)*.7,age:-.3,a:i});if(w==='stars')G.score+=15;say('gift',{x:g.x,z:g.z,w})}}G.gifts=G.gifts.filter(g=>!g.got);

    /* everybody else */
    for(const f of G.friends){moveFriend(f,dt);if(f.state==='lost'&&far(f)<G.storm-1&&!f.cried){f.cried=1;say('cry',{f})}}
    if(dark&&G.queue.length&&(G.spawnIn-=dt)<=0&&G.foes.length<34){const k=G.queue.shift(),R=Math.max(12.5,G.light()+4.5);let p=null;for(let i=0;i<20;i++){p=at(rnd()*TAU,Math.min(R+rnd()*3,G.storm+2));if(hyp(p.x-me.x,p.z-me.z)>7&&!solids(p.x,p.z,.8).length)break}const f=put(k,p.x,p.z);say(k==='king'?'king':'come',{f});G.spawnIn=G.gap*rr(.6,1.4)}
    // a snowman that opens its eyes
    for(const m of G.men)if(m.awake&&!m.gone&&hyp(m.x-me.x,m.z-me.z)<4.2){m.gone=true;const f=put(rnd()<.5&&n>1?'tosser':'snowling',m.x,m.z);if(f.k==='tosser')f.wait=1;f.wild=true;say('wake',{x:m.x,z:m.z,f})}G.men=G.men.filter(m=>!m.gone);
    for(const f of G.foes)if(!f.dead)moveFoe(f,dt);if(G.phase==='over')return;
    for(let i=0;i<G.foes.length;i++)for(let j=0;j<i;j++){const a=G.foes[i],b=G.foes[j];if(a.dead||b.dead||a.act==='jump'||b.act==='jump')continue;const dx=a.x-b.x,dz=a.z-b.z,d=hyp(dx,dz)||.01,q=(a.r+b.r)*.95-d;if(q>0){const w=a.F.weight/(a.F.weight+b.F.weight);a.x+=dx/d*q*(1-w);a.z+=dz/d*q*(1-w);b.x-=dx/d*q*w;b.z-=dz/d*q*w}}
    moveMoose(dt);if(G.phase==='over')return;
    for(const m of G.machines){m.wait-=dt;m.kick=Math.max(0,m.kick-dt*4);let best=null,bd=10.5;for(const o of G.foes){const d=hyp(o.x-m.x,o.z-m.z);if(d<bd&&!o.dead){bd=d;best=o}}if(best){const l=bd/ME.ball,a=Math.atan2(best.z+best.vz*l-m.z,best.x+best.vx*l-m.x);m.face+=wrap(a-m.face)*(1-Math.exp(-dt*8));if(m.wait<=0&&Math.abs(wrap(a-m.face))<.2){m.wait=1.3;m.kick=1;ball(m.x,m.z,a,'machine');say('puff',{x:m.x,z:m.z})}}}
    for(const s of G.shots){s.t+=dt;s.life-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;if(s.life<=0){s.dead=true;say('splat',{s});continue}
      const T=G.trees.find(t=>t.up&&Math.abs(t.x-s.x)<.4&&hyp(t.x-s.x,t.z-s.z)<.32);if(T){s.dead=true;T.shake=Math.max(T.shake,.4);say('splat',{s});continue}
      if(s.by==='foe'){if(hyp(s.x-me.x,s.z-me.z)<ME.r+(s.big?.5:.2)){s.dead=true;ouch(1,s.x-s.vx,s.z-s.vz,'ball');say('splat',{s});if(G.phase==='over')return}else if(far(s)<FIRE_R*.8){s.dead=true;cool(s.big?5:2.5,s.x,s.z)}continue}
      const f=G.foes.find(f=>!f.dead&&hyp(f.x-s.x,f.z-s.z)<f.r+(s.big?.4:.2)),v=hyp(s.vx,s.vz);
      if(f){s.dead=true;hurt(f,1,s.vx/v*5,s.vz/v*5);if(s.big)burst(s.x,s.z,1.5+.5*lv('giant'),2+lv('giant'),null);say('splat',{s,f});continue}
      const M=G.moose;if(M&&M.state!=='away'&&hyp(M.x-s.x,M.z-s.z)<.95){s.dead=true;M.flinch=.5;M.hits+=s.big?3:1;say('splat',{s});say('moosehit',{x:M.x,z:M.z});if(M.hits>=6){M.state='away';M.t=0;say('flee',{x:M.x,z:M.z})}continue}
      const m=G.men.find(m=>hyp(m.x-s.x,m.z-s.z)<.6);if(m){s.dead=true;say('splat',{s});m.hit=(m.hit||0)+1;if(m.awake){m.gone=true;const f=put('tosser',m.x,m.z);f.wild=true;say('wake',{x:m.x,z:m.z,f})}else if(m.hit>2){m.gone=true;say('smash',{x:m.x,z:m.z,f:{k:'tosser',r:.55,only:1}})}}}
    G.shots=G.shots.filter(s=>!s.dead);G.foes=G.foes.filter(f=>!f.dead);G.men=G.men.filter(m=>!m.gone);for(const t of G.trees){t.t+=dt;t.shake=Math.max(0,t.shake-dt*3)}
  };
  return G}
export const STAND=.72;   // how far from the bark a student stands to swing an axe
