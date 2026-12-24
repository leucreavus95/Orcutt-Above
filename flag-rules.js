/* What happens in Flag Raid: two teams of four, two flags, two halves. Steal their flag and run home; whoever is caught in the other half waits in time out until a friend comes. Nothing here draws; flag3d.js does.
   Metres and seconds. Your half is z > 0, theirs is z < 0. */
export const HW=11.5,HL=18,FZ=14.2,RING=2.3,JX=8.6,JZ=13.6,HEARTS=3,DASH=.3,HOME=.0;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const POWERS={
  foam:{n:'Foam hand',d:'You catch thieves from much farther away.'},
  twice:{n:'Second dash',d:'Dash twice before you have to catch your breath.'},
  slime:{n:'Slime trail',d:'Your dash leaves slime. Everyone who chases you slips.'},
  spring:{n:'Spring shoes',d:'Your dash becomes a high leap over hay and heads.'},
  wind:{n:'Tailwind',d:'You run faster while you carry the flag.'},
  key:{n:'Short break',d:'Nobody on your team stays in time out for long.'}};
export const TEAMS=[
  {n:'The Snack Pack',s:'They mostly think of lunch',lv:.12,run:4.35,need:2},
  {n:'The Night Owls',s:'They watch everything',lv:.28,run:4.5,need:2},
  {n:'The Roadrunners',s:'Very, very quick',lv:.4,run:4.65,need:2},
  {n:'The Brick Wall',s:'Three of them stay at home',lv:.7,run:4.7,need:2,home:3},
  {n:'The Sneaky Foxes',s:'They all come at once',lv:.8,run:4.8,need:2,home:1},
  {n:'The Champions',s:'They have never lost',lv:1,run:5.05,need:3}];
export const RUN=5.2,TIME=60;
// hay, tires and bushes: round things to run behind. The same on both halves
const SET=[[[0,5.6,1.15,'hay'],[-5.6,8.4,1.05,'bush'],[5.6,8.4,1.05,'bush'],[-7.8,3.2,.95,'tire'],[7.8,3.2,.95,'tire']],[[-3.4,4.4,1.1,'hay'],[3.4,4.4,1.1,'hay'],[0,9.2,1.05,'bush'],[-7.4,7.4,1,'tire'],[7.4,7.4,1,'tire']],[[0,3.4,1,'tire'],[-4.6,6.4,1.15,'hay'],[4.6,6.4,1.15,'hay'],[-9,4.2,.95,'bush'],[9,4.2,.95,'bush'],[0,9.6,.95,'tire']]];
export const blocks=round=>SET[round%3].flatMap(([x,z,r,k])=>[{x,z,r,k},{x:-x,z:-z,r,k}]);
const D=Array.from({length:20},(_,i)=>[Math.sin(i/20*Math.PI*2),Math.cos(i/20*Math.PI*2)]);
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],blocks:[],flags:[],slime:[],pts:[0,0],left:TIME,t:0,wait:0,stats:{won:0,flags:0,tags:0,freed:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k),S=s=>s?-1:1;
  const man=(i,side,n)=>({i,side,n,x:0,y:0,z:0,vx:0,vz:0,vy:0,face:side?0:Math.PI,tall:1,st:'run',dash:0,rest:0,uses:1,down:0,safe:0,jail:0,cool:0,job:'',goal:null,think:0,flag:null,dx:0,dz:0,run:side?G.foe.run*rr(.96,1.04):4.25});
  function place(){G.hero=null;for(const m of G.men){const s=S(m.side);m.x=[-1.4,-5.4,4.8,1.8][m.n]*(m.side?-1:1);m.z=s*[8.2,7,6.6,11.4][m.n];Object.assign(m,{y:0,vx:0,vz:0,vy:0,st:'run',down:0,dash:0,rest:0,jail:0,safe:0,flag:null,goal:null,think:0,face:m.side?0:Math.PI,uses:m.i||!has('twice')?1:2})}for(const f of G.flags){f.by=null;f.x=0;f.z=S(f.side)*FZ;f.back=0}G.slime=[]}
  function match(){G.foe=TEAMS[G.round];G.need=G.foe.need;G.pts=[0,0];G.left=TIME;G.extra=false;G.blocks=blocks(G.round);G.men=[];for(let i=0;i<8;i++)G.men.push(man(i,i<4?0:1,i%4));G.me=G.men[0];G.flags=[{side:0,by:null},{side:1,by:null}];const h=G.foe.home||2;G.men.forEach(m=>{m.role=m.side?(m.n<h?'guard':'raid'):m.n===3?'guard':m.n===2?'mix':'raid'});place();G.phase='intro';G.wait=2.3;ev('match',{f:G.foe})}
  G.start=match;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  const own=m=>m.z*S(m.side)>0,away=m=>!own(m);
  const pen=side=>({x:JX*(side?-1:1),z:-S(side)*JZ});// where team "side" sits when caught: in the other team's half
  function dash(m){if(m.dash>0||m.uses<=0||m.st!=='run'||m.down>0)return;const l=Math.hypot(m.vx,m.vz),a=l>.8?[m.vx/l,m.vz/l]:[Math.sin(m.face),Math.cos(m.face)];m.dx=a[0];m.dz=a[1];m.spring=!m.i&&has('spring');m.dash=m.spring?.46:DASH;m.uses--;m.rest=m.i?2.8:2;if(m.spring)m.vy=5.2;ev('dash',{m})}
  function caught(m,by){if(m.flag){const f=m.flag;f.by=null;f.x=0;f.z=S(f.side)*FZ;m.flag=null;ev('home',{f})}m.st='walk';m.jail=m.i?(m.side===0&&has('key')?1.2:m.side?7:8):2.6;m.dash=0;by.cool=.7;const n=!by.i?25:0;if(n){G.score+=n;G.stats.tags++}ev('tag',{m,by,n})}
  function score(m){const s=m.side;m.flag.by=null;m.flag=null;G.pts[s]++;const n=s?0:m.i?60:100;if(!s){G.score+=n;if(!m.i)G.stats.flags++}G.phase='flag';G.wait=1.9;G.lastS=s;G.hero=m;ev('score',{m,s,n,pts:[...G.pts]})}
  function finish(w){const won=w===0;let n=0;if(won){n=120+G.round*30;G.score+=n;G.stats.won++;G.last=G.round===TEAMS.length-1}else G.hearts--;G.phase='done';G.wait=2.4;G.res=won?'won':'lost';ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  /* a classmate looks round in 20 directions and takes the one that leads to the goal and away from trouble */
  function steer(m,fast,dt){const g=m.goal;if(!g){m.wx=m.wz=0;return}const gx=g.x-m.x,gz=g.z-m.z,l=Math.hypot(gx,gz);if(l<.25&&!g.go){m.wx=m.wz=0;return}let best=-9,b=D[0];const lv=m.side?G.foe.lv:.5;
    for(const d of D){let v=(d[0]*gx+d[1]*gz)/(l||1)+(d[0]*(m.lx||0)+d[1]*(m.lz||0))*.22;const px=m.x+d[0]*1.5,pz=m.z+d[1]*1.5;if(Math.abs(px)>HW-.3||Math.abs(pz)>HL-.3)v-=.8;
      for(const o of G.blocks){const ox=o.x-m.x,oz=o.z-m.z,al=ox*d[0]+oz*d[1];if(al<0||al>o.r+2.4||al>l+.5)continue;const off=Math.abs(ox*d[1]-oz*d[0]);if(off<o.r+.5)v-=1.1*(1-(al-o.r)/3)}
      if(g.shy&&away(m))for(const q of G.men)if(q.side!==m.side&&q.st==='run'&&!q.down){const ox=q.x+q.vx*.25-m.x,oz=q.z+q.vz*.25-m.z,r=Math.hypot(ox,oz);if(r<5)v-=Math.max(0,(ox*d[0]+oz*d[1])/r+.25)*(1-r/5)*(1.1+lv*1.6)}
      if(v>best){best=v;b=d}}
    m.lx=b[0];m.lz=b[1];const k=fast*(l<.8&&!g.go?l/.8:1);m.wx=b[0]*k;m.wz=b[1]*k}
  function plan(m){const s=S(m.side),mine=G.flags[m.side],their=G.flags[1-m.side],lv=m.side?G.foe.lv:.35,foes=G.men.filter(q=>q.side!==m.side&&q.st==='run'),pals=G.men.filter(q=>q.side===m.side&&q!==m);m.think=rr(.1,.2)+(1-lv)*.22;
    if(m.flag){m.goal={x:clamp(m.x*.8,-9,9),z:s*2.5,go:1,shy:1};return}
    const thieves=foes.filter(q=>away(q)&&!q.safe),t=thieves.sort((a,b)=>(near(a,m)-(a.flag?6:0))-(near(b,m)-(b.flag?6:0)))[0];
    // chase a thief: the one with the flag first. Guards always, others if they are close
    if(t&&own(m)&&(m.role==='guard'||t.flag||near(t,m)<4.5+lv*2)){const lead=clamp(near(t,m)/7,0,.7)*(.3+lv*.7),hd=t.flag?.45:0;m.goal={x:t.x+t.vx*lead,z:t.z+t.vz*lead-s*hd,go:1};return}
    if(m.role==='guard'){const w=foes.filter(q=>q.z*s<4).sort((a,b)=>a.z*s-b.z*s).reverse()[0];m.goal={x:clamp((w?w.x*.55:0)+(m.n?2.4:-2.4)*(1-lv*.4),-7,7),z:s*(m.side?7.4+lv*1.4:8.6)};return}
    if(own(m)&&!m.brave){const lined=Math.abs(m.z)<2.6;m.lane??=rr(-9,9);if(!lined){m.goal={x:m.lane,z:s*1.6};return}m.waits=(m.waits??rr(.6,3.4-lv*2))-m.think;m.goal={x:m.lane,z:s*1.6};
      // go when it looks open, or when others go too
      if(m.waits<0){m.brave=rr(4,8);m.free=pals.some(q=>q.st==='jail')&&R()<(m.side?.25+lv*.3:.45);m.waits=undefined}return}
    if(m.brave){m.brave-=m.think;if(m.brave<=0){m.brave=0;m.lane=rr(-9,9)}}
    const p=pen(m.side);if(m.free&&pals.some(q=>q.st==='jail'))m.goal={x:p.x,z:p.z,go:1,shy:1};else if(!their.by)m.goal={x:their.x,z:their.z,go:1,shy:1};else{const c=their.by;m.goal=c.side===m.side?{x:c.x+(m.x>c.x?3:-3),z:c.z,shy:1}:{x:m.lane||0,z:s*1.6}}}
  G.step=(dt,I={})=>{G.t+=dt;
    if(G.phase==='intro'){G.wait-=dt;if(G.wait<=0){G.phase='play';ev('go')}return}
    if(G.phase==='pick'||G.phase==='over')return;
    const live=G.phase==='play';if(!live){G.wait-=dt;for(const m of G.men){m.vx*=1-Math.min(1,dt*7);m.vz*=1-Math.min(1,dt*7);if(m.y>0||m.vy>0){m.vy-=14*dt;m.y=Math.max(0,m.y+m.vy*dt);if(!m.y)m.vy=0}}
      if(G.wait<=0){if(G.phase==='flag'){const w=G.pts.findIndex(p=>p>=G.need);if(w>=0||G.extra)finish(w>=0?w:G.pts[0]>G.pts[1]?0:1);else{place();G.phase='set';G.wait=1;ev('set')}}
        else if(G.phase==='set'){G.phase='play';ev('go')}
        else if(G.phase==='done'){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else match()}}
      return}
    G.left-=dt;if(G.left<=0&&!G.extra){if(G.pts[0]!==G.pts[1]){finish(G.pts[0]>G.pts[1]?0:1);return}G.extra=true;ev('extra')}
    for(const s of G.slime)s.t-=dt;G.slime=G.slime.filter(s=>s.t>0);
    for(const m of G.men){m.safe=Math.max(0,m.safe-dt);m.cool=Math.max(0,m.cool-dt);
      if(m.uses<(m.i||!has('twice')?1:2)){m.rest-=dt;if(m.rest<=0){m.uses++;m.rest=2;if(!m.i)ev('ready')}}
      if(m.down>0){m.down-=dt;m.vx*=1-Math.min(1,dt*6);m.vz*=1-Math.min(1,dt*6);m.x+=m.vx*dt;m.z+=m.vz*dt;continue}
      if(m.st==='walk'){const p=pen(m.side),q={x:p.x+(m.n%2?.8:-.8),z:p.z+(m.n<2?.8:-.8)},l=near(m,q);if(l<.15){m.st='jail';m.vx=m.vz=0;ev('jail',{m})}else{const v=Math.min(8.5,l/dt);m.vx=(q.x-m.x)/l*v;m.vz=(q.z-m.z)/l*v;m.x+=m.vx*dt;m.z+=m.vz*dt;m.face=Math.atan2(m.vx,m.vz)}continue}
      if(m.st==='jail'){m.jail-=dt;const f=G.men.find(q=>q.side===m.side&&q.st==='run'&&q!==m&&near(q,pen(m.side))<1.7);if(f||m.jail<=0){m.st='run';m.safe=f?2.4:1.6;m.brave=0;m.waits=undefined;m.uses=Math.max(1,m.uses);if(f&&!f.i){G.score+=30;G.stats.freed++}ev('free',{m,by:f||null,n:f&&!f.i?30:0})}continue}
      let fast=m.i?m.run:RUN;if(m.flag)fast*=m.i?.94:has('wind')?1.12:.96;
      if(!m.i){m.wx=(I.mx||0)*fast;m.wz=(I.mz||0)*fast;if(I.hit&&I.hit.act)dash(m)}
      else{m.think-=dt;if(m.think<=0)plan(m);if(m.safe>0&&away(m)&&!m.flag&&!m.brave)m.goal={x:m.x,z:S(m.side)*3,go:1};steer(m,fast,dt);
        const lv=m.side?G.foe.lv:.4;if(m.uses>0&&away(m)&&!m.safe){const c=G.men.find(q=>q.side!==m.side&&q.st==='run'&&!q.down&&near(q,m)<1.75);if(c&&R()<dt*(1+lv*5))dash(m)}
        if(m.uses>0&&own(m)&&m.side&&lv>.3){const t=G.men.find(q=>q.side!==m.side&&q.st==='run'&&away(q)&&!q.dash&&!q.safe&&near(q,m)<2.6&&near(q,m)>1.4);if(t&&R()<dt*lv*2.2){const l=near(t,m);m.vx=(t.x-m.x)/l*3;m.vz=(t.z-m.z)/l*3;dash(m)}}}
      if(m.dash>0){m.dash-=dt;const v=m.spring?9.2:11.5;m.vx=m.dx*v;m.vz=m.dz*v;if(!m.i&&has('slime')&&(m.drip=(m.drip||0)-dt)<=0){m.drip=.07;G.slime.push({x:m.x,z:m.z,t:4,by:m.side})}if(m.dash<=0){m.vx*=.45;m.vz*=.45}}
      else{const k=1-Math.exp(-dt*(m.i?9:13));m.vx+=(m.wx-m.vx)*k;m.vz+=(m.wz-m.vz)*k}
      if(m.vy||m.y){m.vy-=22*dt;m.y=Math.max(0,m.y+m.vy*dt);if(!m.y)m.vy=0}
      m.x+=m.vx*dt;m.z+=m.vz*dt;const sp=Math.hypot(m.vx,m.vz);if(sp>.5){const a=Math.atan2(m.vx,m.vz);m.face+=Math.atan2(Math.sin(a-m.face),Math.cos(a-m.face))*(1-Math.exp(-dt*12))}
      for(const o of G.blocks){const d=near(m,o),r=o.r+.34;if(d<r&&m.y<.9){m.x=o.x+(m.x-o.x)/(d||1)*r;m.z=o.z+(m.z-o.z)/(d||1)*r}}
      // the own team stays out of the ring around its flag
      if(own(m)){const f={x:0,z:S(m.side)*FZ},d=near(m,f);if(d<RING+.3){m.x=f.x+(m.x-f.x)/(d||1)*(RING+.3);m.z=f.z+(m.z-f.z)/(d||1)*(RING+.3)}}
      m.x=clamp(m.x,-HW+.35,HW-.35);m.z=clamp(m.z,-HL+.35,HL-.35);
      if(m.y<.2)for(const s of G.slime)if(s.by!==m.side&&near(s,m)<.75&&!m.dash){m.down=1.35;ev('slip',{m});break}
      // the flag
      const f=G.flags[1-m.side];if(!f.by&&!m.flag&&near(m,f)<.95){f.by=m;m.flag=f;m.safe=Math.max(m.safe,.0);if(!m.i)G.score+=20;ev('take',{m,n:m.i?0:20})}
      if(m.flag){m.flag.x=m.x;m.flag.z=m.z;if(own(m)){score(m);return}}}
    // friends don't run through each other
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=G.men[i],b=G.men[j];if(a.st!=='run'||b.st!=='run'||a.y>.7||b.y>.7||a.dash>0||b.dash>0)continue;const d=near(a,b);if(d<.72&&d>.001){const k=(.72-d)/2/d,x=(a.x-b.x)*k,z=(a.z-b.z)*k;a.x+=x;a.z+=z;b.x-=x;b.z-=z}}
    // tags: a dash slips through, and whoever reached for it stumbles
    for(const a of G.men)if(a.st==='run'&&!a.down&&a.cool<=0&&own(a)&&a.y<.7)for(const b of G.men)if(b.side!==a.side&&b.st==='run'&&away(b)&&b.safe<=0){const reach=(!a.i&&has('foam')?1.75:.98);if(near(a,b)<reach&&near(b,{x:0,z:S(a.side)*FZ})>RING*.0){if(b.dash>0){if(near(a,b)<1.05&&!a.dash){a.down=.95;a.cool=1.2;a.vx*=.6;a.vz*=.6;ev('miss',{a,b})}}else{caught(b,a);break}}}};
  return G}
export const SKILL={first:{see:1.6,dash:.05,lag:.4,wise:.1},beginner:{see:2.1,dash:.3,lag:.28,wise:.35},middle:{see:2.7,dash:.65,lag:.18,wise:.7},good:{see:3.2,dash:.95,lag:.1,wise:1}};
// a player for the tests: runs for the flag, looks out for guards, and helps at home when somebody has the own flag
export function bot(k,R=Math.random){let think=0,o={mx:0,mz:0},wob=0,saw=0;return G=>{const m=G.me,r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play'||m.st!=='run')return r;think-=1/60;const foe=G.men.filter(q=>q.side&&q.st==='run'&&!q.down),mine=m.z>0;
  if(think<=0){think=k.lag;wob=(R()-.5)*(1-k.wise)*1.2;let g;const thief=G.men.find(q=>q.side&&q.st==='run'&&q.z>0&&(q.flag||Math.hypot(q.x-m.x,q.z-m.z)<4.5));if(m.flag)g={x:m.x*.8,z:3};else if(thief&&mine&&R()<.4+k.wise*.6)g={x:thief.x+thief.vx*.3,z:thief.z+thief.vz*.3-.4};else{const f=G.flags[1];g=f.by?{x:4,z:2}:f}
    let best=-9;const l=Math.hypot(g.x-m.x,g.z-m.z)||1;for(const d of D){let v=(d[0]*(g.x-m.x)+d[1]*(g.z-m.z))/l+(d[0]*o.mx+d[1]*o.mz)*.15;for(const b of G.blocks){const ox=b.x-m.x,oz=b.z-m.z,al=ox*d[0]+oz*d[1];if(al>0&&al<b.r+2&&Math.abs(ox*d[1]-oz*d[0])<b.r+.45)v-=1}if(!mine)for(const q of foe){const ox=q.x+q.vx*.3-m.x,oz=q.z+q.vz*.3-m.z,e=Math.hypot(ox,oz);if(e<k.see*1.8)v-=Math.max(0,(ox*d[0]+oz*d[1])/e+.2)*(1-e/(k.see*1.8))*2.4*k.wise}if(Math.abs(m.x+d[0])>HW-.4||Math.abs(m.z+d[1])>HL-.4)v-=.8;if(v>best){best=v;o={mx:d[0],mz:d[1]}}}const a=Math.atan2(o.mx,o.mz)+wob;o={mx:Math.sin(a),mz:Math.cos(a)}}
  r.mx=o.mx;r.mz=o.mz;if(!mine&&!m.safe&&foe.some(q=>q.z<0&&Math.hypot(q.x-m.x,q.z-m.z)<1.7)&&R()<k.dash*.25)r.hit.act=1;return r}}
