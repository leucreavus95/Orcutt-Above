/* What happens in Field Day Dash: an obstacle race against seven classmates, over a course that is put together from pieces. Nothing here draws; field3d.js does.
   Metres and seconds. The race goes from z 0 towards -z on a track WIDE to each side; whoever steps off it drops into the ball pit and comes back at the last flag. */
export const WIDE=4,PIT=-1.5,HEARTS=3,MEN=8,DOWN=1.35,GRAV=21,JUMP=7.1,DOORW=1.6;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const POWERS={
  twice:{n:'Double jump',d:'Jump again in the air. A puff of cloud carries your shoes.'},
  cape:{n:'Superhero cape',d:'Hold the jump button and you glide like a kite.'},
  rocket:{n:'Rocket backpack',d:'It fires at the start and at every flag you pass.'},
  giant:{n:'Giant snack',d:'You grow huge. Foam balls and classmates bounce off you.'},
  bubble:{n:'Soap bubble',d:'A new bubble at every flag. It takes one hit or lifts you out of the pit.'},
  peel:{n:'Banana trail',d:'You drop banana peels. Whoever steps on one slides away.'}};
export const LEVELS=[
  {need:5,s:['hurdle','doors','ball','belts','hurdle','walls']},
  {need:4,s:['beams','spin','doors','ball','hops','hurdle']},
  {need:3,s:['walls','tramp','hurdle','spin','belts','ball','doors']},
  {need:3,s:['doors','hops','ball','beams','spin','walls','hurdle']},
  {need:2,s:['spin','belts','hops','walls','tramp','ball','hurdle','beams']},
  {need:1,s:['ball','beams','doors','walls','spin','hops','tramp','ball']}];
export const LEN={hurdle:12,spin:10.5,ball:12.5,doors:11,beams:11,hops:13.4,belts:10,walls:12.5,tramp:8};
const START=6,REST=3.2;
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],S:[],peels:[],t:0,rt:0,wait:0,me:null,done:0,stats:{first:0,falls:0,hits:0,best:0,races:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k);
  function round(){const L=G.L=LEVELS[G.round],h=G.round/5;G.S=[];G.peels=[];G.floors=[];G.done=0;G.rt=0;let z=-START;const fl=(x0,x1,a,b)=>G.floors.push({x0,x1,z0:a,z1:b});fl(-WIDE,WIDE,3.2,-START);
    L.s.forEach((k,n)=>{const len=LEN[k],s={k,n,z,len,w:1+h*.45};
      if(k==='hurdle'){s.rows=[2.6,6.2,9.8].map(d=>z-d)}
      if(k==='spin'){s.cz=z-5.2;s.v=(1.25+h*.75)*(R()<.5?-1:1);s.a0=rr(0,6);s.arms=h>.5?3:2}
      if(k==='ball')s.balls=[2.6,6.3,10].map((d,i)=>({z:z-d,p:rr(0,6),w:(1.5+h*.7)*(1+i*.08),x:0,y:0}));
      if(k==='doors')s.rows=[3.4,8.2].map((d,i)=>{const L=[0,1,2,3,4].map(()=>false),n=i||h>.5?2:3;for(let c=0;c<n;c++){let j=Math.floor(R()*5);while(L[j])j=(j+1)%5;L[j]=true}return{z:z-d,doors:L.map((soft,j)=>({soft,x:(j-2)*DOORW,open:0,shake:0}))}});
      if(k==='belts')s.lanes=(()=>{const a=[-1,-1,-1];a[Math.floor(R()*3)]=1;if(h<.4)a[Math.floor(R()*3)]=1;return[a,[...a].reverse()].map((l,i)=>({z:z-1-i*4.2,len:3.9,v:l}))})();
      if(k==='walls')s.blocks=[2.7,6.4,10.1].map((d,i)=>({z:z-d,p:rr(0,6),w:(1.05+h*.5)*(i%2?-1:1),x:0,vx:0,half:1.75}));
      if(k==='beams'){fl(-WIDE,WIDE,z,z-.9);s.beams=(R()<.5?[-2.7,0,2.7]:[-1.7,1.9]);const w=.72-h*.14;for(const x of s.beams)fl(x-w,x+w,z-.9,z-len+.9);s.bw=w;fl(-WIDE,WIDE,z-len+.9,z-len)}
      else if(k==='hops'){fl(-WIDE,WIDE,z,z-1);s.pads=[];for(let i=0;i<3;i++){const c=i%2?[-1.6,1.6]:[-3,0,3];for(const x of c)s.pads.push({x:x+rr(-.25,.25),z:z-3.2-i*3.4,r:1.08-h*.16,i})}for(const p of s.pads)fl(p.x-p.r,p.x+p.r,p.z+p.r,p.z-p.r);fl(-WIDE,WIDE,z-len+1.1,z-len)}
      else if(k==='tramp'){fl(-WIDE,WIDE,z,z-2.4);s.pads=[-2.6,0,2.6].map(x=>({x,z:z-1.6,r:.8,t:9}));fl(-WIDE,WIDE,z-len+1,z-len)}
      else fl(-WIDE,WIDE,z,z-len);
      G.S.push(s);z-=len;fl(-WIDE,WIDE,z,z-REST);z-=REST});
    G.goal=z-.6;fl(-WIDE,WIDE,z,z-9);G.end=z-9;G.men=[];const spots=Array.from({length:MEN},(_,i)=>i).sort(()=>R()-.5);
    for(let i=0;i<MEN;i++){const k=spots[i];G.men.push({i,x:-3.2+(k%4)*2.1+(k>3?.25:-.15),y:0,z:.4+(k>3?1.5:0),vx:0,vz:0,vy:0,kx:0,kz:0,face:Math.PI,ground:true,down:0,stun:0,air:0,jumps:0,fall:0,flag:0,safe:0,boost:0,bub:false,done:0,from:0,tall:i?.93+((i*7)%4)*.035:has('giant')?1.55:1,lv:clamp(.22+h*.75+(i-4)*.07+rr(-.1,.1),0,1.1),ai:{t:0,x:0,key:'',hop:0,late:0},belt:0,peel:0})}
    G.me=G.men[0];if(has('bubble'))G.me.bub=true;G.phase='intro';G.wait=4;G.count=4;ev('round',{L})}
  G.start=()=>round();G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});round()};
  G.ground=(x,z,m=.12)=>G.floors.some(f=>x>f.x0-m&&x<f.x1+m&&z<f.z0+m&&z>f.z1-m);
  G.sec=z=>G.S.find(s=>z<=s.z&&z>s.z-s.len);
  G.flagAt=n=>n?{x:0,z:G.S[n].z+1.6}:{x:0,z:1};
  G.place=m=>m.done||1+G.men.filter(o=>o!==m&&(o.done||o.z<m.z)).length;
  function spinAt(s){return s.a0+G.t*s.v}
  function hit(m,ax,az,v,why,hard=true){if(m.safe||m.fall||m.done)return;const mine=m===G.me;if(mine&&has('giant')&&why==='ball'){ev('bonk',{m});return'solid'}if(m.bub){m.bub=false;m.safe=1.1;ev('burst',{m});return}
    const l=Math.hypot(ax,az)||1;m.kx=ax/l*v;m.kz=az/l*v;m.vx=m.vz=0;m.from=Math.atan2(-ax,-az);m.safe=hard?DOWN+.5:.8;if(hard){m.down=DOWN;m.vy=Math.max(m.vy,2.4)}else m.stun=.5;if(mine)G.stats.hits++;ev('hit',{m,why})}
  function bubbles(m){if(m===G.me&&has('bubble'))m.bub=true}
  function move(m,I,dt){const mine=m===G.me;for(const k of['down','stun','safe','boost'])if(m[k]>0)m[k]=Math.max(0,m[k]-dt);
    if(m.fall){m.fall+=dt;m.vy-=GRAV*dt*.8;m.y+=m.vy*dt;m.x+=m.vx*dt*.6;m.z+=m.vz*dt*.6;if(m.y<PIT&&!m.in){m.in=true;ev('pit',{m})}if(m.y<PIT-.9){m.y=PIT-.9;m.vy=0}if(m.fall>1.25){const f=G.flagAt(m.flag);m.fall=0;m.in=false;m.x=clamp(m.x*.6+rr(-.6,.6),-3.2,3.2);m.z=f.z;m.y=2.4;m.vx=m.vz=m.vy=m.kx=m.kz=0;m.down=m.stun=0;m.safe=.9;m.ground=false;m.air=.2;m.face=Math.PI;m.back=true;bubbles(m);ev('back',{m})}return}
    const free=!m.down&&!m.stun,s=G.sec(m.z);let sp=(mine?5.35:4.6+m.lv*1.05)*(m.boost>0?1.4:1);if(!mine&&!m.done&&m.z>G.me.z+5)sp*=1.07;let ix=free?I.mx:0,iz=free?I.mz:0;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
    const k=1-Math.exp(-dt*(m.ground?m.down?4:9:4.6));m.vx+=(ix*sp-m.vx)*k;m.vz+=(iz*sp-m.vz)*k;const f=Math.exp(-dt*(m.ground?3.6:1.2));m.kx*=f;m.kz*=f;if(Math.hypot(m.kx,m.kz)<.25)m.kx=m.kz=0;
    // belts carry everybody who stands on them
    m.belt=0;if(s&&s.k==='belts'&&m.ground)for(const b of s.lanes)if(m.z<b.z&&m.z>b.z-b.len)m.belt=-b.v[clamp(Math.floor((m.x+WIDE)/(WIDE*2/3)),0,2)]*2.7;
    m.x+=(m.vx+m.kx)*dt;m.z+=(m.vz+m.kz+m.belt)*dt;if(m.z>3)m.z=3;if(m.z<G.end+.7)m.z=G.end+.7;
    if(l>.15)m.face=wrap(m.face+clamp(wrap(Math.atan2(ix,iz)-m.face),-dt*11,dt*11));
    const jump=I.jump&&free;if(jump&&(m.ground||m.air<.09)&&m.vy<=0){m.vy=JUMP;m.ground=false;m.air=.1;m.jumps=1;ev('jump',{m})}else if(jump&&mine&&has('twice')&&m.jumps<2&&!m.ground){m.vy=JUMP*.95;m.jumps=2;m.flip=.001;ev('twice',{m})}
    m.glide=mine&&has('cape')&&I.hold&&!m.ground&&m.vy<-.4&&free;if(!m.ground||m.vy>0){m.air+=dt;m.vy-=GRAV*dt*(m.glide?.12:1);if(m.glide)m.vy=Math.max(m.vy,-1.5);const y=m.y;m.y+=m.vy*dt;if(m.y<=0&&y>-.35&&m.vy<=0){if(G.ground(m.x,m.z)){m.y=0;m.ground=true;const v=m.vy;m.vy=0;m.jumps=0;m.back=false;if(m.air>.25)ev('land',{m,v});m.air=0}else if(m.y<-.3)drop(m)}}
    else if(!G.ground(m.x,m.z)){m.ground=false;m.air=0;m.jumps=0}else m.air=0;
    if(Math.abs(m.x)>WIDE+.3&&m.y<.2&&!m.ground&&!m.fall)drop(m);
    if(m.fall)return;
    // flags
    while(m.flag<G.S.length-1&&m.z<G.flagAt(m.flag+1).z+.3){m.flag++;bubbles(m);if(mine){if(has('rocket')){m.boost=.9;ev('rocket',{m})}ev('flag',{m,n:m.flag})}}
    if(mine&&has('peel')&&m.ground&&(m.peel-=dt)<=0&&m.vz<-2){m.peel=1.3;G.peels.push({x:m.x,z:m.z+.7,t:0});ev('peel',{m});if(G.peels.length>14)G.peels.shift()}
    if(!mine&&m.ground&&!m.safe&&free)for(const p of G.peels)if(!p.used&&Math.hypot(p.x-m.x,p.z-m.z)<.5){p.used=true;{const f=m.face;if(hit(m,m.vx,m.vz-1,3.4,'peel')!=='solid')m.from=f}}
    if(s)obstacles(m,s,dt);
    if(!m.done&&m.z<G.goal){m.done=++G.done;m.boost=0;ev('done',{m,place:m.done});if(mine)won()}}
  function drop(m){if(m.bub){m.bub=false;m.vy=9.5;m.y=.05;m.lift=1;m.air=.2;m.jumps=1;m.safe=.8;const f=nearFloor(m);m.kx=(f.x-m.x)*1.1;m.kz=(f.z-m.z)*1.1;m.vx=m.vz=0;ev('lift',{m});return}m.fall=.001;m.ground=false;m.down=m.stun=0;m.glide=false;if(m===G.me)G.stats.falls++;ev('drop',{m})}
  function nearFloor(m){let b=null,bd=99;for(const f of G.floors){const x=clamp(m.x,f.x0+.3,f.x1-.3),z=clamp(m.z-1,f.z1+.3,f.z0-.3),d=Math.hypot(x-m.x,z-m.z)+(z>m.z?1:0);if(d<bd){bd=d;b={x,z}}}return b}
  function obstacles(m,s,dt){const r=.27*m.tall;
    if(s.k==='hurdle')for(const z of s.rows){if(Math.abs(m.z-z)<.2&&m.y<.42&&m.vz<-.5&&!m.safe)hit(m,0,1,2.6,'hurdle',true)}
    if(s.k==='spin'){const dx=m.x,dz=m.z-s.cz,d=Math.hypot(dx,dz);if(d<.62+r){m.x=dx/(d||1)*(.62+r);m.z=s.cz+dz/(d||1)*(.62+r)}else if(d<3.75&&m.y<.5){const a=Math.atan2(dx,dz),A=spinAt(s);for(let i=0;i<s.arms;i++){const w=wrap(a-A-i*Math.PI*2/s.arms);if(Math.abs(w)*d<.24+r*.6){const q=Math.sign(s.v);hit(m,Math.cos(a)*q,-Math.sin(a)*q,6.5,'spin');break}}}}
    if(s.k==='ball')for(const b of s.balls)if(Math.abs(m.z-b.z)<.78+r*.6&&Math.hypot(m.x-b.x,(m.z-b.z))<.78+r&&m.y<1.75){const v=Math.cos(G.t*b.w+b.p)*b.w,k=hit(m,Math.sign(v||1)*1+(m.x-b.x)*.6,.25,7.6,'ball');if(k==='solid')b.stop=.5}
    if(s.k==='doors')for(const w of s.rows)if(!w.gone&&Math.abs(m.z-w.z)<.16+r&&!m.fall){const j=clamp(Math.floor((m.x+DOORW*2.5)/DOORW),0,4),d=w.doors[j];if(d.open)continue;if(d.soft||(m===G.me&&(has('giant')||m.boost>0))){d.open=.001;ev('open',{d,w,m});m.vz*=.85}else{const back=m.z>w.z?1:-1;m.z=w.z+back*(.17+r);if(m.vz*back<-1.2&&!m.stun){d.shake=.4;m.vz=0;m.kz=back*3.2;m.stun=.42;ev('door',{d,w,m});d.known=true}}}
    if(s.k==='walls')for(const b of s.blocks){const px=b.half+r-Math.abs(m.x-b.x),pz=.42+r-Math.abs(m.z-b.z);if(px>0&&pz>0&&m.y<1.5){if(pz<px){m.z=b.z+Math.sign(m.z-b.z)*(.42+r);if(m.vz<0&&m.z>b.z)m.vz=0;m.kz=0}else{const q=Math.sign(m.x-b.x);m.x=b.x+q*(b.half+r);if(b.vx*q>0&&!m.kx){m.kx=q*3;ev('shove',{m})}}}}
    if(s.k==='tramp')for(const p of s.pads)if(m.ground&&Math.abs(m.x-p.x)<p.r&&Math.abs(m.z-p.z)<p.r*.8&&!m.down){m.vy=11.6;m.ground=false;m.air=.12;m.jumps=1;p.t=0;m.boost=Math.max(m.boost,.6);m.vz=Math.min(m.vz,-6);ev('bounce',{m,p})}}
  function won(){const m=G.me,ok=m.done<=G.L.need,n=ok?[200,150,110,80,60][m.done-1]+G.round*20:0;if(ok){G.score+=n;G.stats.races++;if(m.done===1)G.stats.first++;G.last=G.round===LEVELS.length-1;if(G.last)G.score+=300+G.hearts*100;G.phase='won';G.wait=2.9;ev('won',{n,place:m.done,last:G.last})}else late()}
  function late(){G.hearts--;G.phase='lost';G.wait=2.6;ev('late',{hearts:G.hearts,place:G.place(G.me)})}
  // a classmate, and the players of the tests: looks one obstacle ahead
  function think(m,dt,lv=m.lv){const A=m.ai,I={mx:0,mz:-1,jump:false,hold:false};if(m.done){const tz=G.goal-2.2-((m.done*7)%5)*1,tx=-3+((m.done*5)%7);const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);return d>.35?{mx:dx/d*.7,mz:dz/d*.7}:{mx:0,mz:0}}
    if(m.fall||m.down)return{mx:0,mz:0};const ahead=.6+Math.max(0,-m.vz)*.28,s=G.S.find(s=>m.z>s.z-s.len+.3&&m.z<s.z+4.2),sid=s?s.n:-1;if(A.sid!==sid){A.sid=sid;A.x=clamp(m.x+rr(-1.6,1.6),-3.1,3.1);A.row=-1}
    let tx=A.x;const near=(L,f=q=>q)=>{const l=[...L].sort((a,b)=>Math.abs(f(a)-m.x)-Math.abs(f(b)-m.x));return l[Math.min(l.length-1,R()<.0?1:0)]},once=(k,f)=>{if(A.key!==k){A.key=k;A.val=f()}return A.val};
    if(s){const k=s.k;
      if(k==='hurdle'){const z=s.rows.find(z=>z<m.z-.1);if(z!==undefined){const late=once('h'+s.n+z,()=>R()<.3*(1-lv)?.02:rr(.62,1.05));if(m.ground&&m.z-z<late+.25)I.jump=true}}
      if(k==='spin'){const dx=m.x,dz=m.z-s.cz,d=Math.hypot(dx,dz);tx=(A.x>=0?1:-1)*(1.7+Math.abs(A.x)*.3);if(d<4.4&&m.ground){const a=Math.atan2(m.x+m.vx*.2,dz+m.vz*.2),B=s.a0+G.t*s.v;for(let i=0;i<s.arms;i++){const t=((wrap(a-B-i*Math.PI*2/s.arms)*Math.sign(s.v)+6.2832)%6.2832)/Math.abs(s.v);if(d>3.7&&dz>0&&t<.45&&lv>.2)I.mz=.05;if(t>.2&&t<.42&&!once('s'+s.n+i+Math.round((B+t*s.v)*.3),()=>R()<.45*(1-lv)))I.jump=true}}}
      if(k==='ball'){const b=s.balls.find(b=>b.z<m.z+.6);if(b){const t=Math.max(.05,(m.z-b.z)/5),x=Math.sin((G.t+t)*b.w+b.p)*3.3,bad=once('b'+s.n+b.z,()=>R()<.4*(1-lv));if(!bad&&m.z-b.z<2.6&&m.z-b.z>1.25&&Math.abs(x-m.x)<1.55)I.mz=.0;if(!bad&&m.z-b.z<=1.25&&Math.abs(b.x-m.x)<1.7&&m.z-b.z>.8)I.mz=.5;tx=clamp(A.x,-2.4,2.4)}}
      if(k==='doors'){const w=s.rows.find(w=>!w.gone&&w.z<m.z-.2);if(w){const o=w.doors.filter(d=>d.open);let d;if(o.length)d=near(o,d=>d.x);else{const j=once('d'+s.n+w.z+'|'+w.doors.filter(d=>d.known).length,()=>{const c=w.doors.filter(d=>!d.known),g=c.filter(d=>d.soft);return R()<lv*.45?near(g,d=>d.x):c[Math.floor(R()*c.length)]});d=j}tx=d.x;if(Math.abs(tx-m.x)>.5&&m.z-w.z<1.5)I.mz=-.12}}
      if(k==='beams'){const x=once('m'+s.n,()=>near(s.beams));tx=x+(R()<.02*(1-lv)?rr(-.4,.4):0);if(Math.abs(tx-m.x)>s.bw*.55&&m.z<s.z+.4&&m.z>s.z-1.2)I.mz=m.z>s.z-.35?-.35:0;}
      if(k==='hops'){const p0=s.pads.filter(p=>p.z<m.z-1),i=p0.length?Math.min(...p0.map(p=>p.i)):9;if(i<9){const p=near(p0.filter(p=>p.i===i),p=>p.x);tx=p.x;const gap=m.z-.42;if(m.ground&&m.z<s.z-.2&&!G.ground(m.x,gap,0))Math.abs(tx-m.x)<1.7||R()<.06?I.jump=true:I.mz=.1;if(m.ground&&Math.abs(tx-m.x)>1.7)I.mz=-.1;if(!m.ground){const tl=(m.vy+Math.sqrt(Math.max(0,m.vy*m.vy+2*GRAV*m.y)))/GRAV,q=s.pads.filter(q=>q.i>=(i?i-1:0)).sort((a,b)=>Math.hypot(a.x-m.x,(a.z-m.z-m.vz*tl)*2)-Math.hypot(b.x-m.x,(b.z-m.z-m.vz*tl)*2))[0];tx=q.x;I.mz=clamp((q.z-m.z)/Math.max(.1,tl)/5,-1,.5)}}else if(m.ground&&!G.ground(m.x,m.z-.42,0))I.jump=true;if(R()<.0035*(1-lv))I.jump=true}
      if(k==='belts'){const b=s.lanes.find(b=>b.z-b.len<m.z-.2);if(b){const L=[0,1,2].filter(i=>b.v[i]>0).map(i=>(i-1)*WIDE*2/3),x=once('e'+s.n+b.z,()=>R()<.35*(1-lv)?rr(-3,3):near(L));tx=x}}
      if(k==='walls'){const b=s.blocks.find(b=>b.z<m.z+.3);if(b){const t=Math.max(0,(m.z-b.z)/5),x=Math.sin((G.t+t*(.4+lv*.6))*b.w+b.p)*2.2;tx=x>0?Math.max(-3.5,x-2.5):Math.min(3.5,x+2.5);if(m.z-b.z<1.3&&Math.abs(b.x-m.x)<b.half+.3)I.mz=-.1}}
      if(k==='tramp'&&m.z>s.z-2.4){tx=near(s.pads,p=>p.x).x;if(Math.abs(tx-m.x)>.6&&m.z<s.z+.2)I.mz=-.05}}
    I.mx=clamp((tx-m.x)*1.4,-1,1)*(Math.abs(I.mz)<.3?1:.75);if(m.ground&&Math.abs(m.x+m.vx*.25)>3.7)I.mx=-Math.sign(m.x);
    return I}
  G.think=think;
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt;const play=G.phase==='play';
    for(const s of G.S){if(s.balls)for(const b of s.balls){b.x=Math.sin(G.t*b.w+b.p)*3.3}if(s.blocks)for(const b of s.blocks){const x=Math.sin(G.t*b.w+b.p)*2.2;b.vx=(x-b.x)/dt;b.x=x}if(s.rows&&s.k==='doors')for(const w of s.rows)for(const d of w.doors){if(G.me.z<w.z-1&&!G.me.fall)w.gone=true;if(d.open)d.open+=dt;d.shake=Math.max(0,d.shake-dt)}if(s.k==='tramp')for(const p of s.pads)p.t+=dt;if(s.k==='spin')s.a=spinAt(s)}
    if(G.phase==='intro'){G.wait-=dt;const n=Math.ceil(G.wait/.75);if(n<G.count&&n>0&&n<=3){G.count=n;ev('count',{n})}if(G.wait<=0){G.phase='play';if(has('rocket')){G.me.boost=1.2;ev('rocket',{m:G.me})}ev('go')}return}
    G.rt+=dt;for(const m of G.men){const mine=m===G.me;let J;if(mine)J=play?{mx:I.mx||0,mz:I.mz||0,jump:!!(I.hit&&I.hit.act>0),hold:!!(I.on&&I.on.act)}:m.done?think(m,dt):{mx:0,mz:0};else{m.ai.go=m.ai.go??rr(.05,.35);J=G.rt<m.ai.go?{mx:0,mz:0}:think(m,dt)}move(m,J,dt);if(m.done&&Math.hypot(m.vx,m.vz)<.6)m.face=wrap(m.face+clamp(wrap(-m.face),-dt*5,dt*5))}
    const M=G.men;for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const a=M[i],b=M[j];if(a.fall||b.fall||Math.abs(a.y-b.y)>1)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,r=.27*(a.tall+b.tall);if(d<r){const p=(r-d)/d,big=has('giant')&&i===0,q=big?0:.5;a.x-=dx*p*q;a.z-=dz*p*q;b.x+=dx*p*(1-q);b.z+=dz*p*(1-q);if(big&&!b.safe&&!b.down&&d<r*.9&&Math.hypot(a.vx,a.vz)>2)hit(b,dx,dz,4.5,'giant')}}
    if(play){if(!G.me.done&&G.done>=G.L.need)late()}
    else{G.wait-=dt;if(G.wait<=0){if(G.phase==='won'){if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}else if(G.hearts<=0){G.phase='over';ev('over')}else round()}}};
  return G}
export const SKILL={first:{lv:.0,slow:.86},beginner:{lv:.3,slow:.93},middle:{lv:.65,slow:.97},good:{lv:1,slow:1}};
// a player for the tests: thinks like the classmates, with his own skill
export function bot(k){return G=>{const o={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play')return o;const I=G.think(G.me,1/60,k.lv);o.mx=I.mx*k.slow;o.mz=I.mz*k.slow;if(I.jump)o.hit.act=1;if(I.jump||!G.me.ground)o.on.act=true;return o}}
