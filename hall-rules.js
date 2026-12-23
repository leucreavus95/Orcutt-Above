/* The rules of Hallway Run: the hallway, the running, every fall and every hit. No pictures and no sound in here, so a bot can play it
   without a screen (tools/hall/bot.mjs). hall3d.js draws what this says and turns `events` into effects and sounds.
   The hallway is a square tube in the sky with four sides: 0 floor, 1 right wall, 2 ceiling, 3 left wall. Whichever side the student runs on
   is "down". Each side has 5 lanes, and the 20 lanes are numbered around the tube, so running right always counts up.
   Lengths are in metres for a student 1.65 tall. x: to the right on the side you run on, h: height above it, z: how far down the hallway. */
export const LANES=5,CELL=1.4,ROW=3,WIDE=LANES*CELL,AROUND=LANES*4;
export const ME={r:.3,tall:1.5,side:6.6,jump:9.2,pull:26,bounce:13.6,hearts:1,slow:9.6,fast:15.5};
export const HOLE=0,TILE=1,LOOSE=2,SLICK=3,MAT=4;       // what a piece of a side is. LOOSE falls out just before you get there
export const STARS_FOR_HEART=100,ZONE=70;                // ZONE: rows in one part of the school
export const ZONES=[{k:'main',n:'Main Hall'},{k:'lab',n:'Science Wing',tip:'Green goo is slippery'},{k:'gym',n:'Gym',tip:'Blue mats bounce you'},{k:'books',n:'Library',tip:'Taped tiles drop out'},{k:'night',n:'After Dark',tip:'Everything at once'}];
// things that stand in the way. w, h, d: how wide, high and deep. A tall one can't be jumped
export const THINGS={books:{w:1,h:.75,d:.8},sign:{w:.8,h:.8,d:.6},can:{w:.85,h:1,d:.85},bags:{w:1.1,h:.65,d:.8},vending:{w:1.25,h:2.05,d:1,tall:true},ball:{w:.8,h:.8,d:.8,rolls:5}};
// every powerup is something you can see and do. t: seconds it lasts
export const POWERS={board:{n:'Skateboard',d:'Rolls over holes and smashes through things',t:6},wings:{n:'Paper wings',d:'Hold jump in the air to glide',t:14},springs:{n:'Spring shoes',d:'Jump again in the air',t:14},bubble:{n:'Bubble',d:'Saves you once'}};

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),LIM=WIDE/2-ME.r;
export const laneOf=x=>clamp(Math.floor(x/CELL+LANES/2),0,LANES-1),xOf=lane=>(lane-(LANES-1)/2)*CELL,sideOf=u=>Math.floor(u/LANES),wrap=u=>(u%AROUND+AROUND)%AROUND;
// the hallway makes you faster, and so does every star
export const STAR_SPEED=.08,STAR_MOST=8;
export const speedAt=(z,stars=0)=>ME.slow+(ME.fast-ME.slow)*(1-Math.exp(-z/650))+Math.min(STAR_MOST,stars*STAR_SPEED);
// steering keeps up with the speed, so a lane is never too far away
export const sideAt=v=>ME.side*Math.max(1,v/ME.slow)**.8;
// the same point seen from another side of the tube
export function seenFrom(s,x,h,to){for(let n=((to-s)%4+4)%4;n--;){const nx=h-WIDE/2;h=WIDE/2-x;x=nx}return[x,h]}

/* One step of running. m is the student; at(z,u) says what the hallway has there; tops(m) how high the thing under the feet is.
   It changes only m, so a bot can try moves ahead of time on a copy. */
export function run(m,I,dt,at,tops,say=()=>{}){
  const falling=m.h<-.25;
  m.v+=((falling?1.5:m.top*(m.board>0?1.25:1))-m.v)*(1-Math.exp(-dt*(falling?9:2.5)));m.z+=m.v*dt;
  const slick=m.ground&&at(m.z,m.s*LANES+laneOf(m.x))===SLICK,grip=falling?1:slick?1.7:m.ground?17:11;
  m.vx+=(I.x*sideAt(m.v)-m.vx)*(1-Math.exp(-dt*grip));m.x+=m.vx*dt;m.buffer=I.tap?.13:m.buffer-dt;m.coyote-=dt;
  // into a wall: it becomes the new floor. Where the wall has a hole you just keep running beside it
  if(Math.abs(m.x)>LIM&&!falling){const d=Math.sign(m.x);if(m.vx*d>.5&&I.x*d>0){const s=(m.s+d+4)%4,x=clamp(d*(m.h-WIDE/2),-LIM,LIM);
      if(near(at,s,x,m.z)||m.board>0){m.turn+=d;m.h=WIDE/2-Math.abs(m.x);m.s=s;m.x=x;m.vx=d*Math.abs(m.vx)*.75;m.vh=-3;m.ground=false;m.coyote=.16;say('wall',{d})}}
    if(Math.abs(m.x)>LIM){m.x=clamp(m.x,-LIM,LIM);m.vx=0}}
  if(m.buffer>0&&m.coyote>0){m.vh=ME.jump;m.buffer=m.coyote=0;m.ground=false;m.high=false;m.again=m.springs>0;say('jump')}
  else if(I.tap&&m.again&&m.springs>0&&!m.ground&&!falling){m.vh=ME.jump;m.buffer=0;m.again=false;m.high=false;say('spring')}
  const h0=m.h;m.vh-=ME.pull*dt*(!I.hold&&!m.high&&m.vh>0?1.9:1);           // letting go early makes a small jump
  m.glide=m.wings>0&&I.hold&&m.vh<-1.3&&!falling;if(m.glide)m.vh=-1.3;m.h+=m.vh*dt;m.ground=false;
  const top=tops?tops(m,h0):0,k=top>0?TILE:m.board>0?TILE:near(at,m.s,m.x,m.z);
  if(m.h<=top&&h0>=top-.25&&m.vh<=0&&k){const hard=-m.vh;m.h=top;
    if(k===MAT&&!(m.board>0)){m.vh=ME.bounce;m.high=true;m.again=m.springs>0;m.coyote=0;say('bounce')}
    else{m.vh=0;m.ground=true;m.coyote=.1;if(hard>4)say('land',{hard})}}
  return m}
// is there something to stand on? The edges are a little wider than they look, to be kind
function near(at,s,x,z){const u=s*LANES,l=laneOf(x),k=at(z,u+l);if(k)return k;
  for(const[a,b]of[[0,-.3],[0,.25],[-.18,0],[.18,0]]){const n=at(z+b,u+laneOf(x+a));if(n)return n===MAT?TILE:n}return 0}

export function newGame(rnd=Math.random){
  const G={t:0,phase:'ready',hp:ME.hearts,stars:0,got:0,rows:[],things:[],drops:[],events:[],zone:-1,far:0,id:0,
    me:{s:0,turn:0,x:0,h:0,z:4,vx:0,vh:0,v:0,top:ME.slow,ground:true,coyote:0,buffer:0,again:false,high:false,glide:false,board:0,wings:0,springs:0,bubble:false,safe:0,float:0,down:0}};
  const me=G.me,say=(k,o)=>G.events.push({k,...o});
  const row=z=>G.rows[Math.floor(z/ROW)];
  G.at=(z,u)=>{const r=row(z);if(!r)return TILE;const k=r.c[u];return k===LOOSE&&r.drop&&r.drop[u]?HOLE:k};

  /* ---------- building the hallway ----------
     A path is walked first (one lane per row) and always stays open; the rest is taken away around it. */
  let path=2,dir=1,sincePower=0,lastKind='';
  const chance=p=>rnd()<p,int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)];
  const vAt=()=>speedAt(G.rows.length*ROW,G.stars),hard=()=>{const z=G.rows.length*ROW;return z<60?0:Math.min(1,.3+z/650)},zoneNow=()=>Math.floor(G.rows.length/ZONE);
  function add(f,o={}){const i=G.rows.length,c=new Uint8Array(AROUND);for(let u=0;u<AROUND;u++)c[u]=f(u,sideOf(u),u%LANES);if(!o.gap&&!c[path])c[path]=TILE;G.rows.push({c,path,gap:!!o.gap,zone:zoneNow()});sincePower++;return i}
  const step=d=>{path=wrap(path+d)},apart=(a,b)=>{const d=Math.abs(wrap(a)-wrap(b));return Math.min(d,AROUND-d)};
  const drop=(k,i,u,h=.9)=>G.drops.push({id:++G.id,k,z:(i+.5)*ROW,s:sideOf(u),x:xOf(u%LANES),h});
  const thing=(k,i,u)=>{const T=THINGS[k];G.things.push({id:++G.id,k,T,z:(i+.5)*ROW,s:sideOf(u),x:xOf(u%LANES),h:0,v:0})};
  const rest=n=>{while(n--)add(()=>TILE)};
  // how often the path may move over by one lane at this speed
  const every=()=>1;
  const spare=()=>{const k=ZONES[Math.min(ZONES.length-1,zoneNow()%ZONES.length)].k;return(k==='books'||k==='night')&&chance(.35)?LOOSE:HOLE};
  const PARTS={
    holes(){const p=.2+.45*hard(),n=int(4,7);let hold=0;for(let i=0;i<n;i++){if(hold--<=0&&chance(.8)){step(pick([-1,1]));hold=hard()?every()-1:2}const a=add(u=>apart(u,path)>0&&chance(p)?spare():TILE);if(chance(.6))drop('star',a,path)}},
    // the side you are on ends; the wall beside it goes on. This comes after nearly every other part, so nobody can stay on one side
    walls(){dir=chance(.65)?dir:-dir;const s=sideOf(path),to=(s+dir+4)%4;let k=0;while(k<2){const a=add(u=>apart(u,path)>1&&chance(.5*hard())?HOLE:TILE);drop('star',a,path);if(sideOf(path)===to)k++;if(sideOf(path)!==to||k<2)step(dir);if(!hard())add(()=>TILE)}
      const n=int(3,5);for(let i=0;i<n;i++){const a=add((u,q)=>q===to&&!(apart(u,path)>1&&chance(.6*hard()))?TILE:q===(to+2)%4&&chance(.25)?TILE:HOLE);if(i%2)drop('star',a,path)}},
    // along a corner: a few tiles on one side, then on the other, and back
    corner(){const edge=dir>0?LANES-1:0;while(path%LANES!==edge){step(dir);add(()=>TILE)}const s=sideOf(path),here=path,there=wrap(path+dir),n=int(3,5);
      for(let k=0;k<n;k++){path=k%2?here:there;const q=sideOf(path),old=k%2?there:here;add(u=>apart(u,path)<=1||apart(u,old)<=1?TILE:HOLE);for(let i=0;i<3;i++){const a=add((u,q2)=>q2===q&&apart(u,path)<=1?TILE:HOLE);if(i===1)drop('star',a,path)}}},
    // a gap all the way around: jump
    gap(){const g=(2*ROW+1.4)<=vAt()*.7&&chance(.5)?2:1;rest(1);for(let i=0;i<g;i++){const a=add(()=>HOLE,{gap:true});drop('star',a,path,2)}const land=Math.max(3,Math.ceil(vAt()*.75/ROW)-g+1);for(let i=0;i<land;i++)add(u=>apart(u,path)>1&&chance(.55*hard())?HOLE:TILE)},
    // a strip that winds around the tube
    ribbon(){const n=int(9,14),e=2;dir=chance(.6)?dir:-dir;for(let i=0;i<n;i++){if(i%e===e-1)step(dir);const wide=hard()<.4?2:1,a=add(u=>apart(u,path)<=wide||apart(u,path+10)<1&&chance(.4)?TILE:HOLE);if(i%2===0)drop('star',a,path)}},
    stones(){const n=int(3,5);rest(1);for(let k=0;k<n;k++){const a=add(()=>HOLE,{gap:true});drop('star',a,path,1.9);if(k&&vAt()<13)step(dir);const long=vAt()>14?4:3;for(let i=0;i<long;i++)add(u=>apart(u,path)<=1?TILE:chance(.12)?TILE:HOLE)}},
    clutter(){const n=int(5,8),low=['books','sign','can','bags'];let quiet=1;for(let i=0;i<n;i++){const a=add(u=>apart(u,path)>1&&chance(.4*hard())?HOLE:TILE);
        for(let s=0;s<4;s++)if(chance(.65+.3*hard())){const u=s*LANES+int(1,3);if(!G.rows[a].c[u])continue;if(apart(u,path)>1)thing(chance(.35)?'vending':pick(low),a,u);else if(i>1&&i<n-2&&--quiet<0){thing(pick(low),a,u);quiet=2}}
        if(chance(.4))drop('star',a,path,1.1)}rest(1)},
    goo(){const n=int(5,8);let hold=1;for(let i=0;i<n;i++){if(hold--<=0&&chance(.6)){step(dir);hold=2}const a=add(u=>apart(u,path)<=1?SLICK:chance(.3)?SLICK:apart(u,path)>2&&chance(.15+.3*hard())?HOLE:TILE);if(i%2)drop('star',a,path)}},
    mats(){rest(1);const s=sideOf(path);add((u,q)=>q===s?MAT:chance(.7)?TILE:HOLE);const air=2*ME.bounce/ME.pull*vAt(),g=clamp(Math.floor((air-2.5)/ROW),1,6);for(let i=0;i<g;i++){const a=add(()=>HOLE,{gap:true});drop('star',a,path,3)}rest(4)},
    balls(){const n=int(6,9);for(let i=0;i<n;i++){const a=add(u=>apart(u,path)>1&&chance(.12)?HOLE:TILE);if(i>3&&(i%2===0||chance(.5*hard())))thing('ball',a,sideOf(path)*LANES+int(0,4));if(i%3===0)drop('star',a,path,1.1)}},
    loose(){const n=int(5,8);let hold=1;for(let i=0;i<n;i++){if(hold--<=0){step(pick([-1,1]));hold=every()}const a=add(u=>apart(u,path)>0&&chance(.4+.25*hard())?LOOSE:TILE);if(i%2)drop('star',a,path)}}};
  const MENU={main:{holes:3,corner:3,gap:3,clutter:2,ribbon:2},lab:{goo:4,holes:2,gap:2,corner:2,ribbon:3},gym:{mats:4,balls:3,clutter:2,gap:1,corner:2,stones:1},books:{loose:4,clutter:2,corner:3,stones:2,ribbon:2},night:{stones:2,mats:2,goo:1,loose:2,corner:3,ribbon:3,balls:1,gap:2,clutter:2}};
  function build(){while(G.rows.length*ROW<me.z+110){const i=G.rows.length;
      if(!i){rest(6);PARTS.walls();PARTS.gap();PARTS.walls();continue}
      const z=ZONES[zoneNow()%ZONES.length].k,M=Object.entries(MENU[z]).filter(([k])=>k!==lastKind);let q=rnd()*M.reduce((s,[,w])=>s+w,0),k=M[0][0];for(const[n,w]of M){q-=w;if(q<=0){k=n;break}}
      PARTS[k]();lastKind=k;if(k!=='corner'&&k!=='ribbon'||chance(.5)){rest(1);PARTS.walls()}rest(1);
      if(sincePower>55){sincePower=0;rest(2);G.drops=G.drops.filter(d=>d.z<G.rows.length*ROW);// a bubble is as good as a life, so it is rare
        drop(!me.bubble&&G.rows.length>130&&chance(.12)?'bubble':pick(['board','wings','springs']),G.rows.length-1,path,1)}}}

  /* ---------- things you bump into, land on or pick up ---------- */
  const tops=(m,h0)=>{let t=0;for(const o of G.things){if(o.gone||o.T.tall||o.s!==m.s||o.h<0)continue;if(Math.abs(o.z-m.z)<o.T.d/2+.2&&Math.abs(o.x-m.x)<o.T.w/2+.2&&h0>=o.T.h-.25&&m.vh<=0)t=Math.max(t,o.T.h)}return t};
  const touches=(m,o)=>{if(o.gone||Math.abs(o.z-m.z)>o.T.d/2+.22)return false;if(o.s===m.s)return Math.abs(o.x-m.x)<o.T.w/2+.2&&m.h<o.h+o.T.h-.16&&m.h>o.h-1;
    const[x,h]=seenFrom(m.s,m.x,m.h+.8,o.s);return Math.abs(x-o.x)<o.T.w/2+.1&&h<o.T.h};
  G.tops=tops;G.hits=m=>G.things.some(o=>touches(m,o));
  function lose(why){if(me.bubble){me.bubble=false;say('pop');return false}G.hp--;say('ouch',{why});if(G.hp<=0){G.phase='over';say('over')}return true}
  // carried back over solid ground: the nearest lane of this side that goes on for a while, or else the open path
  function rescue(){let i=Math.floor(me.z/ROW);const ok=(i,u)=>[0,1,2,3].every(k=>G.rows[i+k]&&[TILE,SLICK].includes(G.rows[i+k].c[u])&&!G.things.some(o=>!o.gone&&o.s===sideOf(u)&&Math.abs(o.x-xOf(u%LANES))<1&&Math.abs(o.z-(i+k+.5)*ROW)<2));
    for(let k=0;k<30;k++,i++){let best=null;for(let u=0;u<AROUND;u++)if(ok(i,u)){const c=(sideOf(u)===me.s?0:9)+Math.abs(xOf(u%LANES)-me.x)+(u===G.rows[i].path?-.5:0);if(best===null||c<best[0])best=[c,u]}if(best){const u=best[1],s=sideOf(u);let d=((s-me.s)%4+4)%4;if(d===3)d=-1;me.turn+=d;me.s=s;return{x:xOf(u%LANES),z:(i+.35)*ROW}}}
    return{x:0,z:me.z}}

  G.start=()=>{G.phase='run';build();G.zone=-1};
  G.step=(dt,I)=>{G.t+=dt;if(G.phase!=='run')return;build();
    const at=G.at;me.top=speedAt(me.z,G.stars);
    if(me.float>0){me.float-=dt;const k=1-Math.exp(-dt*7);me.x+=(me.to.x-me.x)*k;me.z+=(me.to.z-me.z)*k;me.h+=(1.1-me.h)*k;me.vh=0;me.vx=0;me.v=0;if(me.float<=0){me.v=me.top*.6;me.x=me.to.x;me.safe=1.2;me.coyote=.3;say('go')}}
    else{const s0=say;run(me,I,dt,at,tops,s0);if(me.board<=0&&me.h<-2.6){if(lose('fall')&&G.phase==='over')return;me.to=rescue();me.float=.9;me.h=Math.max(me.h,-2.6);me.wings=me.springs=0;return}}
    me.safe-=dt;
    for(const k of['wings','springs'])if(me[k]>0&&(me[k]-=dt)<=0)say('done',{p:k});
    // the board only runs out over solid ground
    if(me.board>0){me.board-=dt;if(me.board<=0){const u=me.s*LANES+laneOf(me.x);if([0,2,4].some(d=>!at(me.z+d,u)))me.board=.05;else{me.safe=.6;say('done',{p:'board'})}}}
    // tiles with tape on them drop out just before you arrive
    const i0=Math.floor(me.z/ROW),i1=Math.floor((me.z+me.v*.62)/ROW);for(let i=i0+1;i<=i1;i++){const r=G.rows[i];if(!r||r.drop)continue;r.drop={};for(let u=0;u<AROUND;u++)if(r.c[u]===LOOSE)r.drop[u]=G.t;if(Object.keys(r.drop).length)say('loose',{z:(i+.5)*ROW})}
    for(const o of G.things){if(o.gone)continue;if(o.T.rolls&&o.z-me.z<34){o.z-=o.T.rolls*dt;if(o.h<0||!at(o.z,o.s*LANES+laneOf(o.x))){o.v-=ME.pull*dt;o.h+=o.v*dt}}
      if(me.float<=0&&touches(me,o)){if(me.board>0){o.gone=true;say('smash',{o})}else if(me.safe<=0){o.gone=true;say('smash',{o});me.safe=1.4;me.v*=.45;if(lose('bump')&&G.phase==='over')return}}}
    for(const d of G.drops){if(d.gone||Math.abs(d.z-me.z)>.9)continue;const[x,h]=seenFrom(me.s,me.x,me.h+.8,d.s);if(Math.hypot(x-d.x,h-d.h)>(d.k==='star'?1.15:1.35))continue;d.gone=true;
      if(d.k==='star'){G.stars++;let up=false;if(G.stars%STARS_FOR_HEART===0&&G.hp<3){G.hp++;up=true}say('star',{d,up})}else{if(d.k==='bubble')me.bubble=true;else{me[d.k]=POWERS[d.k].t;if(d.k==='board'&&me.h<0){me.h=0}}say('power',{d,p:d.k})}}
    G.far=Math.max(G.far,Math.floor(me.z-4));
    const zn=row(me.z).zone;if(zn!==G.zone){G.zone=zn;say('zone',{zone:zn})}
    const back=me.z-14;if(G.things.length&&G.things[0].z<back)G.things=G.things.filter(o=>o.z>back);if(G.drops.length&&G.drops[0].z<back)G.drops=G.drops.filter(o=>o.z>back)};
  return G}
