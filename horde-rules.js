/* The rules of Homework Horde: waves, enemies, bosses, upgrades and every hit. No pictures and no sound in here, so a bot can play it
   without a screen (tools/horde/bot.mjs). horde3d.js draws what this says and turns `events` into effects and sounds.
   Lengths are in metres for a student 1.65 tall, x to the right and z toward the camera. The student stands on a giant desk mat. */
export const MAT={x:14.5,z:10};
export const ME={r:.38,speed:5.2,rollTime:.42,rollSpeed:11.5,rollWait:3,range:13,every:.44,plane:15,hearts:5};
export const STORM={stars:26,time:1.7,reach:9.5,dps:9};
export const CALLS=6;                      // how often the Paper Golem calls for help before he runs out of paper, so waiting beside him earns nothing
export const BOSS_EVERY=4,CROWD=60;      // a boss every fourth wave; never more than CROWD enemies on the mat, so slow computers keep up

/* hp, speed, r: how wide, stars: what it leaves behind, from: first wave it shows up in, w: how often, weight: how hard it is to push */
export const FOES={
  crumple:{hp:2,speed:2.5,r:.5,stars:1,from:1,w:10,weight:1},
  quiz:{hp:3,speed:3.4,r:.5,stars:1,from:2,w:6,weight:.8},
  pencil:{hp:3,speed:2.3,r:.42,stars:1,from:3,w:4,weight:1},
  inkling:{hp:9,speed:1.9,r:.7,stars:4,from:5,w:1.6,weight:3,most:4,model:true},
  sticky:{hp:5,speed:2.3,r:.6,stars:2,from:6,w:3,weight:1.6},
  note:{hp:1,speed:3.6,r:.32,stars:0,w:0,weight:.6},
  book:{hp:17,speed:1.5,r:.95,stars:5,from:7,w:1.4,weight:6,most:7}};
export const BOSSES=[
  {k:'golem',name:'The Paper Golem',hp:85,speed:1.9,r:1.35},
  {k:'blot',name:'The Big Blot',hp:130,speed:1.7,r:1.5},
  {k:'overdue',name:'The Overdue Dragon',hp:180,speed:2.2,r:1.4}];

// every pick is something new to see or do, never just a bigger number. d: what it does, m: what one more level adds
export const UPGRADES={
  volley:{n:'Extra airplane',d:'Throw one more paper airplane every time.',max:3},
  back:{n:'Eyes in the back',d:'Every throw also sends an airplane behind you.',max:1},
  pierce:{n:'Pointy nose',d:'Airplanes fly through one more enemy.',max:3},
  boom:{n:'Boomerang fold',d:'Airplanes turn around and fly back to you, and hit again on the way.',max:1},
  bounce:{n:'Rubber band',d:'Airplanes bounce off an enemy into the next one.',m:'Airplanes bounce one more time.',max:3},
  soda:{n:'Soda volcano',d:'Every 5th airplane is red and erupts when it hits.',m:'Red airplanes come sooner and erupt bigger.',max:3},
  snow:{n:'Snow day',d:'Every few seconds, everything close to you freezes solid.',m:'Snow reaches farther and comes sooner.',max:3},
  crane:{n:'Paper crane',d:'A folded crane flies with you and dives at enemies.',m:'One more crane joins you.',max:3},
  bash:{n:'Backpack bash',d:'Dodge into enemies to hit them and knock them away.',m:'Your backpack hits harder and wider.',max:3},
  bubble:{n:'Hall pass',d:'A bubble blocks one hit, then grows back.',m:'The bubble grows back sooner.',max:3},
  pencils:{n:'Pencil ring',d:'Sharp pencils circle around you.',m:'One more pencil in the ring.',max:4},
  chalk:{n:'Chalk bombs',d:'Lob chalk that bursts and hits everything near it.',m:'Chalk bursts bigger and comes sooner.',max:4},
  glue:{n:'Glue trail',d:'Leave sticky glue behind you. It slows and hurts enemies.',m:'A longer, wider trail.',max:4},
  beam:{n:'Highlighter',d:'Every few throws, a bright beam cuts through a whole line.',m:'A longer beam, more often.',max:4},
  lunch:{n:'Lunchbox',d:'One more heart, and heal two.',max:3}};

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;

export function newGame(rnd=Math.random){
  const G={t:0,wave:0,phase:'ready',hp:ME.hearts,most:ME.hearts,stars:0,erased:0,up:{},foes:[],shots:[],blobs:[],drops:[],glue:[],bombs:[],warn:[],events:[],
    me:{x:0,z:0,vx:0,vz:0,aim:Math.PI/2,safe:0,roll:0,rollWait:0,rx:0,rz:0,storm:0,want:0,bubble:0},
    left:0,total:0,queue:[],gap:0,spawnIn:0,rest:0,choices:null,boss:null,ring:0,cd:{throw:.4,chalk:1,glue:0,beam:1.5,snow:2},cranes:[],thrown:0,rolls:0,id:0};
  const say=(k,o)=>G.events.push({k,...o}),lv=k=>G.up[k]||0,me=G.me;
  const tough=()=>1+.07*(G.wave-1)+Math.max(0,G.wave-8)**1.6*.06;

  /* ---------- waves ---------- */
  function startWave(){
    G.wave++;G.phase='wave';G.choices=null;G.queue=[];const w=G.wave,bossy=w%BOSS_EVERY===0;let n=Math.min(95,Math.round(6+4.8*w));if(bossy)n=Math.round(n*.45);
    const pool=Object.entries(FOES).filter(([,f])=>f.from&&f.from<=w),fresh=pool.find(([,f])=>f.from===w);
    const sum=pool.reduce((s,[,f])=>s+f.w,0);
    for(let i=0;i<n;i++){let q=rnd()*sum,k=pool[0][0];for(const[id,f]of pool){q-=f.w;if(q<=0){k=id;break}}G.queue.push(k)}
    if(fresh)for(let i=0;i<Math.min(4,fresh[1].most||4);i++)G.queue[2+i*2]=fresh[0];       // a new enemy is always seen in its first wave
    G.total=n+(bossy?1:0);G.gap=Math.min(26,8+1.9*w)/n;G.spawnIn=1.2;G.boss=null;
    say('wave',{wave:w,fresh:fresh&&fresh[0],boss:bossy?BOSSES[(w/BOSS_EVERY-1)%BOSSES.length].name:null});
    if(bossy){const B=BOSSES[(w/BOSS_EVERY-1)%BOSSES.length],lap=Math.floor((w/BOSS_EVERY-1)/BOSSES.length);G.boss=put(B.k,0,-MAT.z-2,{...B,stars:12,weight:40},B.hp*(1+.85*lap)*(1+.03*w));G.boss.boss=B;G.boss.wait=2.4;G.boss.turn=0;G.boss.lap=lap}}
  function put(k,x,z,F=FOES[k],hp=F.hp*tough()){const f={id:++G.id,k,F,x,z,hp,max:hp,speed:F.speed*(.92+rnd()*.16)*(1+Math.min(.3,G.wave*.012)),r:F.r,kx:0,kz:0,face:0,hurt:0,age:0,ph:rnd()*TAU,act:null,at:0,wait:1+rnd()*2,inside:false,tick:0};G.foes.push(f);return f}
  function arrive(k){let x,z;for(let i=0;i<6;i++){const s=rnd()*(MAT.x+MAT.z)*4;if(s<MAT.x*4){x=(s/(MAT.x*4)*2-1)*MAT.x;z=(rnd()<.5?-1:1)*(MAT.z+2)}else{z=(rnd()*2-1)*MAT.z;x=(rnd()<.5?-1:1)*(MAT.x+2)}if(hyp(x-me.x,z-me.z)>8)break}put(k,x,z)}
  function deal(){const pool=Object.keys(UPGRADES).filter(k=>lv(k)<UPGRADES[k].max);const out=[];
    while(out.length<3&&pool.length)out.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);
    // the first pick always offers something that throws more, so every start feels strong
    if(G.wave===1&&!out.some(k=>['volley','back','boom','bounce','pencils'].includes(k)))out[0]='volley';return out}

  /* ---------- hits ---------- */
  function hurt(f,d,px=0,pz=0){if(f.dead)return;f.hp-=d;f.hurt=.13;f.kx+=px/f.F.weight;f.kz+=pz/f.F.weight;if(f.hp>0){say('hit',{x:f.x,z:f.z,f});return}
    f.dead=true;G.erased++;say('erased',{x:f.x,z:f.z,f});
    for(let i=0;i<f.F.stars;i++){const a=rnd()*TAU,r=f.F.stars>1?.3+rnd()*f.r*1.3:0;drop('star',f.x+Math.cos(a)*r,f.z+Math.sin(a)*r)}
    if(f.k==='sticky')for(let i=0;i<3;i++){const a=f.ph+i/3*TAU,n=put('note',f.x+Math.cos(a)*.5,f.z+Math.sin(a)*.5);n.kx=Math.cos(a)*6;n.kz=Math.sin(a)*6;n.inside=true;G.total++}
    if(f.boss){for(const o of G.foes)if(!o.dead&&o!==f)hurt(o,999);G.queue=[];G.blobs=[];G.warn=[];drop('apple',f.x+.8,f.z);drop('apple',f.x-.8,f.z)}
    else if(rnd()<(f.F.stars>=4?.14:.018))drop('apple',f.x,f.z)}
  function drop(k,x,z){G.drops.push({id:++G.id,k,x:clamp(x,-MAT.x+.5,MAT.x-.5),z:clamp(z,-MAT.z+.5,MAT.z-.5),age:0,pull:false})}
  function ouch(x,z){if(me.safe>0||me.roll>0||me.storm>0||G.phase!=='wave')return false;
    if(lv('bubble')&&me.bubble<=0){me.bubble=24-5*lv('bubble');me.safe=.9;say('pop',{x:me.x,z:me.z})}else{G.hp--;me.safe=1.35;say('ouch',{x:me.x,z:me.z})}
    for(const f of G.foes){const dx=f.x-me.x,dz=f.z-me.z,d=hyp(dx,dz)||1;if(d<3.2){f.kx+=dx/d*9/f.F.weight;f.kz+=dz/d*9/f.F.weight}}
    if(G.hp<=0){G.phase='over';say('over',{})}return true}
  const blob=(x,z,a,v,life=3.2)=>G.blobs.push({id:++G.id,x,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,life});
  // something lands here in `wait` seconds: a mark on the mat shows where, then it hits
  const mark=(x,z,r,wait,o)=>G.warn.push({id:++G.id,x:clamp(x,-MAT.x,MAT.x),z:clamp(z,-MAT.z,MAT.z),r,t:0,wait,...o});

  /* ---------- enemies ---------- */
  function move(f,dt){
    const dx=me.x-f.x,dz=me.z-f.z,d=hyp(dx,dz)||1;let ux=dx/d,uz=dz/d,v=f.speed;f.age+=dt;f.hurt-=dt;f.tick-=dt;f.slow=false;f.ice=Math.max(0,(f.ice||0)-dt);const stuck=f.ice>0&&!f.boss;
    for(const g of G.glue)if(hyp(g.x-f.x,g.z-f.z)<g.r+f.r*.5){v*=f.boss?.8:.45;f.slow=true;f.gl=(f.gl||0)+dt;if(f.gl>.4){f.gl=0;hurt(f,.55+.3*lv('glue'))}break}
    if(G.left<=5&&!G.queue.length&&!f.boss)v*=1.5;                   // the last few come running, so nobody has to go looking for them
    if(f.ice>0)v*=.5;
    if(stuck)v=0;
    else if(f.boss)v=bossMove(f,dt,d,ux,uz,v);
    else if(f.k==='quiz'){const s=Math.sin(f.age*3.2+f.ph)*.75;[ux,uz]=[ux-uz*s,uz+ux*s];const l=hyp(ux,uz);ux/=l;uz/=l}
    else if(f.k==='pencil'){f.at+=dt;
      if(f.act==='wind'){v=0;f.face=Math.atan2(dz,dx);f.dx=ux;f.dz=uz;if(f.at>.7){f.act='dash';f.at=0;say('dash',{x:f.x,z:f.z})}}
      else if(f.act==='dash'){v=0;f.x+=f.dx*12.5*dt;f.z+=f.dz*12.5*dt;if(f.at>.55){f.act=null;f.at=0;f.wait=1.6+rnd()*1.4}}
      else if((f.wait-=dt)<=0&&d<7&&f.inside){f.act='wind';f.at=0}}
    else if(f.k==='inkling'){f.at+=dt;
      if(f.act==='spit'){v=0;f.face=Math.atan2(dz,dx);if(!f.shot&&f.at>.62){f.shot=true;const a=Math.atan2(dz,dx);for(const o of G.wave>9?[-.22,0,.22]:[0])blob(f.x+ux*.8,f.z+uz*.8,a+o,6.4);say('spit',{x:f.x,z:f.z})}if(f.at>1.3){f.act=null;f.wait=2+rnd()*1.2}}
      else{f.wait-=dt;if(d<9.5&&f.inside&&f.wait<=0){f.act='spit';f.at=0;f.shot=false}else if(d<6){const s=f.id%2?1:-1;[ux,uz]=[-uz*s*.8-ux*.5,ux*s*.8-uz*.5]}}}
    if(v&&!f.act&&!stuck)f.face=Math.atan2(uz,ux);
    f.vx=ux*v;f.vz=uz*v;f.x+=(f.vx+f.kx)*dt;f.z+=(f.vz+f.kz)*dt;const k=Math.exp(-dt*7);f.kx*=k;f.kz*=k;
    if(!f.inside&&Math.abs(f.x)<MAT.x-f.r&&Math.abs(f.z)<MAT.z-f.r)f.inside=true;
    if(f.inside){f.x=clamp(f.x,-MAT.x+f.r,MAT.x-f.r);f.z=clamp(f.z,-MAT.z+f.r,MAT.z-f.r)}
    if(d<f.r+ME.r&&!f.dead&&!stuck)ouch(f.x,f.z)}
  const begin=(f,act)=>{f.act=act;f.at=0;f.did=0;say('act',{f,act})};
  const angry=f=>f.hp<f.max*.5;
  function bossMove(f,dt,d,ux,uz,v){f.at+=dt;const a=Math.atan2(uz,ux);
    if(!f.act){f.wait-=dt;if(f.wait<=0&&f.inside){f.turn++;const odd=f.turn%2;
        begin(f,f.k==='golem'?(odd||f.calls>=CALLS?'slam':'call'):f.k==='blot'?(odd?'jet':'spill'):(odd?'dive':'books'));
        if(f.act==='slam'){f.tx=me.x;f.tz=me.z;f.sx=f.x;f.sz=f.z;mark(f.tx,f.tz,2.9,.95,{slam:1})}
        if(f.act==='dive'){f.dx=ux;f.dz=uz;const L=13;for(let i=1;i<=6;i++)mark(f.x+ux*L*i/6,f.z+uz*L*i/6,1.45,.95+i*.07,{quiet:1})}
        f.face=a}return angry(f)?v*1.25:v}
    const done=w=>{f.act=null;f.wait=w*(angry(f)?.65:1)};
    if(f.act==='slam'){const p=clamp((f.at-.4)/.55,0,1);f.x=f.sx+(f.tx-f.sx)*p*.8;f.z=f.sz+(f.tz-f.sz)*p*.8;f.lift=Math.sin(Math.PI*p)*1.7;
      if(!f.did&&f.at>.96){f.did=1;f.lift=0;const n=angry(f)?12:8;for(let i=0;i<n;i++)blob(f.x,f.z,i/n*TAU+f.turn,5.2,2.4)}if(f.at>1.7)done(2.2)}
    else if(f.act==='call'){if(!f.did&&f.at>.8){f.did=1;f.calls=(f.calls||0)+1;for(let i=0;i<3+f.lap+(angry(f)?2:0);i++){const q=f.face+(i-1)*.8,c=put('crumple',f.x+Math.cos(q)*1.8,f.z+Math.sin(q)*1.8);c.kx=Math.cos(q)*7;c.kz=Math.sin(q)*7;c.inside=true;G.total++}}if(f.at>1.9)done(1.8)}
    else if(f.act==='jet'){f.face=a;const n=angry(f)?8:5;if(f.did<n&&f.at>.7+f.did*.13){blob(f.x+ux*1.5,f.z+uz*1.5,a+(f.did%2?.1:-.1)*(f.did>1),7.4);f.did++;say('spit',{x:f.x,z:f.z})}if(f.at>1.9)done(1.9)}
    else if(f.act==='spill'){const waves=angry(f)?3:2;if(f.did<waves&&f.at>.75+f.did*.42){for(let i=0;i<13;i++)blob(f.x,f.z,(i+f.did*.5)/13*TAU,4.3,3.6);f.did++;say('spill',{x:f.x,z:f.z})}if(f.at>2.3)done(2)}
    else if(f.act==='dive'){const p=clamp((f.at-.9)/.55,0,1);f.lift=Math.sin(Math.PI*clamp(f.at/1.5,0,1))*1;if(p>0&&p<1){f.x+=f.dx*13/.55*dt;f.z+=f.dz*13/.55*dt;if(!f.did){f.did=1;say('dash',{x:f.x,z:f.z})}}if(f.at>2)done(1.9)}
    else if(f.act==='books'){const n=angry(f)?9:6;if(f.did<n&&f.at>.5+f.did*.16){const lead=f.did%3===0;mark(me.x+(lead?me.vx*.7:(rnd()-.5)*8),me.z+(lead?me.vz*.7:(rnd()-.5)*8),1.35,1.05,{book:1});f.did++}if(f.at>2.4)done(2)}
    return 0}

  /* ---------- one step ---------- */
  // input: mx, mz where the student walks (length up to 1), aim: an angle, or null to face the way the student walks,
  // fire: held down, keep throwing. tap: one press, remembered until the next throw is ready. roll, storm: pressed
  function step(dt,I){
    if(G.phase==='pick'||G.phase==='ready'||G.phase==='over')return;G.t+=dt;
    me.safe=Math.max(0,me.safe-dt);me.rollWait=Math.max(0,me.rollWait-dt);me.bubble=Math.max(0,me.bubble-dt);me.want=I.tap?ME.every:me.want-dt;
    let mx=I.mx||0,mz=I.mz||0;const ml=hyp(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    const sp=ME.speed;
    if(I.roll&&me.roll<=0&&me.rollWait<=0){const a=ml>.1?Math.atan2(mz,mx):me.aim;me.rx=Math.cos(a);me.rz=Math.sin(a);me.roll=ME.rollTime;me.rollWait=ME.rollWait+ME.rollTime;G.rolls++;say('roll',{x:me.x,z:me.z})}
    if(me.roll>0){me.roll-=dt;const v=ME.rollSpeed*(.55+.45*clamp(me.roll/ME.rollTime*1.6,0,1));me.vx=me.rx*v;me.vz=me.rz*v}
    else{const k=1-Math.exp(-dt*14);me.vx+=(mx*sp-me.vx)*k;me.vz+=(mz*sp-me.vz)*k}
    me.x=clamp(me.x+me.vx*dt,-MAT.x+ME.r,MAT.x-ME.r);me.z=clamp(me.z+me.vz*dt,-MAT.z+ME.r,MAT.z-ME.r);

    if(I.storm&&G.stars>=1&&me.storm<=0){G.stars=0;me.storm=STORM.time;G.blobs=[];say('storm',{x:me.x,z:me.z})}
    if(me.storm>0){me.storm-=dt;me.safe=Math.max(me.safe,.5);G.blobs=G.blobs.filter(b=>hyp(b.x-me.x,b.z-me.z)>STORM.reach);
      for(const f of G.foes){const dx=f.x-me.x,dz=f.z-me.z,d=hyp(dx,dz)||1;if(d<STORM.reach&&f.tick<=0){f.tick=.2;hurt(f,STORM.dps*.2*(1+.06*G.wave)*(f.boss?1.2:1),dx/d*4-dz/d*3,dz/d*4+dx/d*3)}}}

    // who comes next
    if(G.queue.length&&(G.spawnIn-=dt)<=0&&G.foes.length<CROWD){const k=G.queue.shift(),F=FOES[k];if(F.most&&G.foes.filter(f=>f.k===k).length>=F.most)G.queue.splice(Math.min(6,G.queue.length),0,k==='inkling'||G.queue.length<4?'crumple':k);else arrive(k);G.spawnIn=G.gap*(.6+rnd()*.8)}

    // the student throws where the player points, and only when asked to: nothing here looks for an enemy
    if(I.aim!=null)me.aim=I.aim;else if(ml>.1)me.aim=Math.atan2(mz,mx);
    for(const k in G.cd)G.cd[k]-=dt;const ax=Math.cos(me.aim),az=Math.sin(me.aim),near=r=>G.foes.filter(f=>!f.dead&&hyp(f.x-me.x,f.z-me.z)<r+f.r);
    if((I.fire||me.want>0)&&me.roll<=0&&G.cd.throw<=0&&G.phase==='wave'){
      const n=1+lv('volley'),soda=lv('soda')&&++G.thrown%(6-lv('soda'))===0,out=(a,o)=>G.shots.push({id:++G.id,x:me.x+Math.cos(a)*.5,z:me.z+Math.sin(a)*.5,vx:Math.cos(a)*ME.plane,vz:Math.sin(a)*ME.plane,life:ME.range/ME.plane*1.05,left:1+lv('pierce'),bounce:lv('bounce'),boom:lv('boom'),hit:[],...o});
      for(let i=0;i<n;i++)out(me.aim+(i-(n-1)/2)*.15,{soda:soda&&i===(n-1>>1)});if(lv('back'))out(me.aim+Math.PI);
      G.cd.throw=ME.every;me.want=0;say('throw',{x:me.x,z:me.z});
      if(lv('beam')&&G.cd.beam<=0){const L=11+lv('beam'),w=.55+.08*lv('beam');for(const f of G.foes){const rx=f.x-me.x,rz=f.z-me.z,al=rx*ax+rz*az;if(al>0&&al<L&&Math.abs(rx*az-rz*ax)<w+f.r)hurt(f,2.2+1.5*lv('beam'),ax*3,az*3)}say('beam',{x:me.x,z:me.z,a:me.aim,L,w});G.cd.beam=3.4-.32*lv('beam')}}
    if(lv('chalk')&&G.cd.chalk<=0){const N=near(10);for(let i=0;N.length&&i<(lv('chalk')>=4?2:1);i++){const f=N[Math.floor(rnd()*N.length)];G.bombs.push({id:++G.id,x0:me.x,z0:me.z,x:f.x+(f.vx||0)*.4,z:f.z+(f.vz||0)*.4,t:0,T:.55,r:1.7+.22*lv('chalk')})}if(N.length)G.cd.chalk=2.7-.26*lv('chalk')}
    if(lv('snow')&&G.cd.snow<=0){const R=3.6+.8*lv('snow'),N=near(R);if(N.length>1||N.some(f=>f.boss)){for(const f of N){f.ice=1.5+.4*lv('snow');if(f.act==='wind'||f.act==='dash'||f.act==='spit')f.act=null;hurt(f,1)}say('snow',{x:me.x,z:me.z,r:R});G.cd.snow=9-1.5*lv('snow')}}
    if(lv('bash')&&me.roll>0)for(const f of near(.75+.2*lv('bash')))if(f.bashed!==G.rolls){f.bashed=G.rolls;const dx=f.x-me.x,dz=f.z-me.z,d=hyp(dx,dz)||1;hurt(f,2+2*lv('bash'),dx/d*13,dz/d*13);say('bash',{x:f.x,z:f.z})}
    // cranes circle above the student and dive now and then, each at an enemy of its own
    while(G.cranes.length<lv('crane'))G.cranes.push({t:-1-G.cranes.length*.6,x:me.x,z:me.z,y:2.4,a:0});
    G.cranes.forEach((c,i)=>{c.t+=dt;const a=G.t*1.5+i/G.cranes.length*TAU,hx=me.x+Math.cos(a)*1.5,hz=me.z+Math.sin(a)*1.5;
      if(!c.f&&c.t>1.9){const N=near(7.5).filter(f=>!G.cranes.some(o=>o.f===f));if(N.length){c.f=N[Math.floor(rnd()*N.length)];c.t=0;c.did=false}}
      if(c.f){const k=clamp(c.t/.75,0,1),p=Math.sin(Math.PI*k),ox=c.x,oz=c.z;c.x=hx+(c.f.x-hx)*p;c.z=hz+(c.f.z-hz)*p;c.y=2.4-1.7*p;c.a=Math.atan2(c.z-oz,c.x-ox);if(k>=.5&&!c.did){c.did=true;if(!c.f.dead)hurt(c.f,3.5,(c.f.x-me.x)*1.2,(c.f.z-me.z)*1.2)}if(k>=1){c.f=null;c.t=0}}
      else{c.x=hx;c.z=hz;c.y=2.4+Math.sin(G.t*3+i)*.12;c.a=a+Math.PI/2}});
    if(lv('glue')&&G.cd.glue<=0&&hyp(me.vx,me.vz)>1){G.glue.push({id:++G.id,x:me.x,z:me.z,r:.95+.13*lv('glue'),life:3+.5*lv('glue'),age:0});G.cd.glue=.95-.09*lv('glue')}
    if(lv('pencils')){const n=lv('pencils')+1;G.ring+=dt*3.1;for(let i=0;i<n;i++){const a=G.ring+i/n*TAU,x=me.x+Math.cos(a)*2.1,z=me.z+Math.sin(a)*2.1;for(const f of G.foes)if(f.tick<=0&&hyp(f.x-x,f.z-z)<f.r+.38){f.tick=.32;hurt(f,1.1+.35*lv('pencils'),(f.x-me.x)*2.2,(f.z-me.z)*2.2)}}}

    for(const f of G.foes)if(!f.dead)move(f,dt);
    // nobody stands inside anybody else
    const E=G.foes;for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j],dx=b.x-a.x,dz=b.z-a.z,R=(a.r+b.r)*.92;if(Math.abs(dx)<R&&Math.abs(dz)<R){const d=hyp(dx,dz)||.01;if(d<R){const wa=b.F.weight/(a.F.weight+b.F.weight),p=(R-d)/d*.5;a.x-=dx*p*wa*2;a.z-=dz*p*wa*2;b.x+=dx*p*(1-wa)*2;b.z+=dz*p*(1-wa)*2}}}

    const erupt=s=>{s.soda=false;const r=1.7+.3*lv('soda');say('soda',{x:s.x,z:s.z,r});for(const f of G.foes){const dx=f.x-s.x,dz=f.z-s.z,d=hyp(dx,dz)||1;if(d<r+f.r)hurt(f,2.5+lv('soda'),dx/d*6,dz/d*6)}};
    const home=(s,f)=>{s.boom=0;s.back=true;s.left=1+lv('pierce');s.hit=f?[f.id]:[];s.life=2};
    for(const s of G.shots){s.life-=dt;
      if(s.back){const dx=me.x-s.x,dz=me.z-s.z,d=hyp(dx,dz)||1,k=1-Math.exp(-dt*9);s.vx+=(dx/d*ME.plane-s.vx)*k;s.vz+=(dz/d*ME.plane-s.vz)*k;if(d<.7){s.life=0;continue}}
      s.x+=s.vx*dt;s.z+=s.vz*dt;
      for(const f of G.foes){if(f.dead||s.hit.includes(f.id)||hyp(f.x-s.x,f.z-s.z)>f.r+.28)continue;s.hit.push(f.id);hurt(f,1,s.vx*.22,s.vz*.22);if(s.soda)erupt(s);if(--s.left>0)continue;
        let n=null,nd=6;if(s.bounce>0)for(const o of G.foes){const d=hyp(o.x-s.x,o.z-s.z);if(!o.dead&&!s.hit.includes(o.id)&&d<nd){nd=d;n=o}}
        if(n){s.bounce--;s.left=1;s.life=Math.max(s.life,.5);s.vx=(n.x-s.x)/nd*ME.plane;s.vz=(n.z-s.z)/nd*ME.plane}else if(s.boom)home(s,f);else s.life=0;break}
      if(s.life<=0&&!s.back){if(s.soda)erupt(s);if(s.boom)home(s)}}
    for(const b of G.blobs){b.life-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;if(Math.abs(b.x)>MAT.x+1||Math.abs(b.z)>MAT.z+1)b.life=0;if(hyp(b.x-me.x,b.z-me.z)<ME.r+.24&&ouch(b.x,b.z)){b.life=0;say('splat',{x:b.x,z:b.z})}}
    for(const m of G.warn){m.t+=dt;if(m.t>=m.wait&&!m.done){m.done=true;if(!m.quiet)say(m.book?'bookfall':'slam',{x:m.x,z:m.z,r:m.r});if(hyp(m.x-me.x,m.z-me.z)<m.r+ME.r*.4&&!m.quiet)ouch(m.x,m.z)}}
    for(const b of G.bombs){b.t+=dt;if(b.t>=b.T&&!b.done){b.done=true;say('chalk',{x:b.x,z:b.z,r:b.r});for(const f of G.foes){const dx=f.x-b.x,dz=f.z-b.z,d=hyp(dx,dz)||1;if(d<b.r+f.r)hurt(f,2+1.1*lv('chalk'),dx/d*5,dz/d*5)}}}
    for(const g of G.glue){g.age+=dt;g.life-=dt}
    for(const p of G.drops){p.age+=dt;const dx=me.x-p.x,dz=me.z-p.z,d=hyp(dx,dz)||1;if(d<(p.k==='star'?3.6:1.7)||G.phase==='clear')p.pull=true;if(p.k==='apple'&&G.hp>=G.most&&G.phase!=='clear')p.pull=false;
      if(p.pull&&p.age>.25){const v=Math.min(d,(8+p.age*4)*dt);p.x+=dx/d*v;p.z+=dz/d*v}
      if(d<.6&&p.pull){p.got=true;if(p.k==='apple'){G.hp=Math.min(G.most,G.hp+1);say('heal',{x:me.x,z:me.z})}else{const was=G.stars;if(me.storm<=0)G.stars=Math.min(1,G.stars+1/(STORM.stars+G.wave*2.2));say('star',{full:was<1&&G.stars>=1})}}}
    G.foes=G.foes.filter(f=>!f.dead);G.shots=G.shots.filter(s=>s.life>0);G.blobs=G.blobs.filter(b=>b.life>0);G.warn=G.warn.filter(m=>!m.done);G.bombs=G.bombs.filter(b=>!b.done);G.glue=G.glue.filter(g=>g.life>0);G.drops=G.drops.filter(p=>!p.got);
    G.left=G.foes.length+G.queue.length;
    if(G.phase==='wave'&&!G.left){G.phase='clear';G.rest=1.5;G.blobs=[];G.warn=[];say('clear',{wave:G.wave})}
    else if(G.phase==='clear'&&(G.rest-=dt)<=0){G.choices=deal();if(G.choices.length){G.phase='pick';say('pick',{})}else startWave()}}
  function choose(i){const k=G.choices&&G.choices[i];if(!k||G.phase!=='pick')return false;G.up[k]=lv(k)+1;if(k==='lunch'){G.most++;G.hp=Math.min(G.most,G.hp+2)}say('chose',{up:k});startWave();return true}
  return Object.assign(G,{step,choose,start:startWave,level:lv,rollFull:()=>ME.rollWait+ME.rollTime})}
