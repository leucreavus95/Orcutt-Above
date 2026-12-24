/* What happens in Teacher's Looking: running while the giant teacher writes, standing still while she looks, crates, puddles, balls, shoves and points. Nothing here draws; freeze3d.js does.
   Metres and seconds. Students run from z 0 to z -L; the teacher stands behind the finish line. */
export const HEARTS=5,ROUNDS=7,WIDE=6.6,SHOCK=.62,TIME=60;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const POWERS={
  soles:{n:'Sticky soles',d:'You stop on the spot, even in a puddle.'},
  box:{n:'Box disguise',d:'Caught? Once a round a cardboard box drops over you and she sees nothing.'},
  skates:{n:'Rocket skates',d:'You are much faster, but you roll on when you let go.'},
  toes:{n:'Tiptoes',d:'While she looks you creep on slowly. She never notices.'},
  cushion:{n:'Whoopee cushion',d:'Once a round: pffft! She turns round to find out who that was.'},
  gloves:{n:'Boxing gloves',d:'Your shove sends everybody in front of you flying.'}};
export const LEVELS=[{L:46,men:5,boxes:5},{L:50,men:5,boxes:5,puddles:5},{L:54,men:6,boxes:6,balls:2},{L:50,men:4,boxes:5,puddles:3,boss:true},{L:58,men:6,boxes:6,puddles:5,balls:2,fake:true},{L:60,men:6,boxes:7,puddles:6,balls:3,fake:true},{L:64,men:6,boxes:8,puddles:6,balls:3,fake:true,boss:true}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],boxes:[],puddles:[],balls:[],lines:[],T:{s:'write',t:2,a:0},t:0,time:TIME,wait:0,me:null,stats:{first:0,done:0,caught:0,shoved:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k);
  function round(){const L=G.L=LEVELS[G.round];G.len=L.L;G.time=TIME;G.boxes=[];G.puddles=[];G.balls=[];G.lines=[0,-L.L/3,-L.L*2/3];G.ballIn=3;G.used=G.boxed=false;G.done=0;
    const free=(x,z,r)=>[...G.boxes,...G.puddles].every(b=>Math.hypot(b.x-x,b.z-z)>b.r+r)&&G.lines.every(l=>Math.abs(z-l)>1.6||l===0),put=(list,n,make)=>{for(let i=0;i<n;i++)for(let k=0;k<40;k++){const x=rr(-5.4,5.4),z=-5-(i+rr(.05,.95))/n*(L.L-9),q=make(x,z);if(free(x,z,q.r+1.5)){list.push(q);break}}};
    put(G.boxes,L.boxes,(x,z)=>({x,z,r:.62,k:Math.floor(R()*3),a:rr(-.4,.4)}));put(G.puddles,L.puddles||0,(x,z)=>({x,z,r:rr(1.05,1.45),a:rr(0,6)}));
    G.rows=[];for(let i=0;i<(L.balls||0);i++)G.rows.push({z:-L.L*(i+.75)/(L.balls+.4),side:i%2?1:-1,in:rr(1,3)});
    G.men=[];for(let i=0;i<L.men;i++){const x=i?((i+1>>1)*(i%2?1:-1))*1.75:0;G.men.push({i,x,z:.8,y:0,vx:0,vz:0,kx:0,kz:0,face:Math.PI,stun:0,caught:0,cool:0,push:-1,safe:0,line:0,done:0,by:null,byT:9,tall:i?.93+((i*7)%4)*.035:1,lv:clamp(.25+G.round*.09+rr(-.2,.2)),ai:{t:0,x:0,late:0,go:0},from:0})}
    G.me=G.men[0];G.T={s:'write',t:rr(1.8,2.6),a:0,side:1};G.phase='intro';G.wait=2.2;ev('round',{L})}
  G.start=()=>round();G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});round()};
  G.red=()=>G.T.s==='look';
  G.hidden=m=>G.boxes.some(b=>Math.abs(b.x-m.x)<.62&&m.z-b.z>.2&&m.z-b.z<1.9);
  function teacher(dt){const T=G.T,h=Math.min(1,G.round/6),boss=G.L.boss;T.t-=dt;
    if(T.s==='write'){T.a=Math.max(0,T.a-dt*4);if(T.t<=0){T.s='turn';T.fake=!!G.L.fake&&R()<.28;T.dur=T.t=(T.quick?.42:.72-.26*h)*(boss?.9:1);T.quick=false;T.side=R()<.5?-1:1;ev('turn',{fake:T.fake})}}
    else if(T.s==='turn'){const k=1-Math.max(0,T.t)/T.dur;T.a=T.fake?.42*Math.sin(Math.min(1,k)*Math.PI):k*k*(3-2*k);if(T.t<=0){if(T.fake){T.s='write';T.t=rr(.45,1.3)}else{T.s='look';T.a=1;T.t=T.dur=rr(1.3,2.2)+(boss?.5:0);T.on=0;ev('look')}}}
    else if(T.s==='look'){T.on+=dt;if(T.t<=0){T.s='back';T.t=T.dur=.4;ev('back')}}
    else if(T.s==='back'){T.a=Math.max(0,T.t)/T.dur;if(T.t<=0){T.s='write';T.quick=R()<.12+h*.2;T.t=T.quick?rr(.7,1.1):rr(1.7,3.9-h*.8);ev('write',{t:T.t})}}
    else if(T.s==='away'){T.a=Math.max(0,T.a-dt*3);if(T.t<=0){T.s='write';T.t=rr(1.2,2)}}}
  function knock(m,by,ax,az,v,fall){const l=Math.hypot(ax,az)||1;m.kx+=ax/l*v;m.kz+=az/l*v;m.stun=Math.max(m.stun,.45);m.from=Math.atan2(-ax,-az);if(by){m.by=by;m.byT=0}if(fall)m.stun=Math.max(m.stun,.85);ev('hit',{m,by,fall})}
  function caught(m){if(m===G.me&&has('box')&&!G.boxed){G.boxed=true;m.box=3;m.vx=m.vz=m.kx=m.kz=0;m.safe=3;ev('boxed',{m});return}m.caught=.001;m.vx=m.vz=m.kx=m.kz=0;m.stun=0;m.push=-1;m.from=Math.PI;const mine=m.by===G.me&&m.byT<2.2&&m!==G.me;if(mine){G.score+=40;G.stats.shoved++}if(m===G.me){G.hearts--;G.stats.caught++}ev('caught',{m,mine,hearts:G.hearts})}
  function move(m,I,dt){for(const k of['stun','cool','safe','box'])if(m[k]>0)m[k]=Math.max(0,m[k]-dt);m.byT+=dt;
    if(m.caught>0){// jumps in shock, then trots back to the last line
      m.caught+=dt;if(m.caught<SHOCK){m.y=Math.max(0,Math.sin(m.caught/(SHOCK-.08)*Math.PI))*.5;return}m.y=0;if(m===G.me&&G.hearts<=0&&!m.sent){m.sent=true;G.phase='lost';G.wait=1.9;ev('lost')}
      const tz=G.lines[m.line]+.8,dz=tz-m.z;m.vz+=(7.6-m.vz)*(1-Math.exp(-dt*7));m.vx*=Math.exp(-dt*6);m.z+=Math.min(m.vz*dt,Math.max(0,dz)+.01);m.x=clamp(m.x+m.vx*dt,-5.4,5.4);m.face=wrap(m.face+clamp(wrap(0-m.face),-dt*12,dt*12));for(const b of G.boxes){const bx=m.x-b.x,bz=b.z-m.z;if(bz>-.7&&bz<2.4&&Math.abs(bx)<1.05){const a=Math.abs(b.x)>4.4?-Math.sign(b.x):bx<0?-1:1;m.vx+=a*26*dt}if(Math.hypot(bx,bz)<.92){const d=Math.hypot(bx,bz)||.01;m.x=b.x+bx/d*.92;m.z=b.z-bz/d*.92}}
      if(m.z>=tz-.05){m.caught=0;m.safe=.5;ev('again',{m})}return}
    const mine=m===G.me,free=!m.stun&&!m.box,wet=G.puddles.some(p=>Math.hypot(p.x-m.x,p.z-m.z)<p.r),sp=(mine?4.75*(has('skates')?1.32:1):4.0+m.lv*.62)*(m.done?.7:1),creep=mine&&has('toes')&&G.red();let l=Math.hypot(I.mx,I.mz);const q=l>1?1/l:1,go=free&&l>.12;
    let wx=go?I.mx*q*sp:0,wz=go?I.mz*q*sp:0;if(creep){wx*=.24;wz*=.24}
    const slip=wet&&!(mine&&has('soles')),rate=slip?1.25:go?6.5:mine&&has('soles')?22:mine&&has('skates')?3.2:5.6,k=1-Math.exp(-dt*rate);m.wet=wet;m.vx+=(wx-m.vx)*k;m.vz+=(wz-m.vz)*k;const f=Math.exp(-dt*4);m.kx*=f;m.kz*=f;if(!go&&!slip&&Math.hypot(m.vx,m.vz)<.28)m.vx=m.vz=0;if(Math.hypot(m.kx,m.kz)<.3)m.kx=m.kz=0;m.creep=creep&&go;
    m.x=clamp(m.x+(m.vx+m.kx)*dt,-WIDE,WIDE);m.z=Math.min(2.4,m.z+(m.vz+m.kz)*dt);
    for(const b of G.boxes){const dx=m.x-b.x,dz=m.z-b.z,d=Math.hypot(dx,dz)||.01,r=b.r+.3;if(d<r){m.x=b.x+dx/d*r;m.z=b.z+dz/d*r;const n=(m.vx*dx+m.vz*dz)/d;if(n<0){m.vx-=n*dx/d;m.vz-=n*dz/d}}}
    if(go)m.face=wrap(m.face+clamp(wrap(Math.atan2(I.mx,I.mz)-m.face),-dt*11,dt*11));
    if(m.push>=0){m.push+=dt;if(!m.struck&&m.push>=.1){m.struck=true;const g=mine&&has('gloves'),L=[];for(const o of G.men){if(o===m||o.caught||o.done||o.safe>1)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d<(g?2.3:1.35)&&Math.abs(wrap(Math.atan2(dx,dz)-m.face))<(g?1:.85))L.push(o)}for(const o of L)knock(o,m,o.x-m.x+Math.sin(m.face)*.5,o.z-m.z+Math.cos(m.face)*.5,g?8:4.6,g);ev('push',{m,n:L.length,g})}if(m.push>.36)m.push=-1}
    else if(free&&I.push&&!m.cool&&!m.done){m.push=0;m.struck=false;m.cool=1.1}
    if(mine&&I.use&&has('cushion')&&!G.used&&!m.done){G.used=true;G.T.s='away';G.T.t=3.4;ev('cushion',{m})}
    while(m.line<2&&m.z<G.lines[m.line+1]){m.line++;if(mine)ev('line',{n:m.line})}
    if(!m.done&&m.z<-G.len){m.done=++G.done;ev('done',{m,place:m.done});if(mine){const n=[200,140,100,70,50,40][m.done-1]+Math.round(G.time)*3+G.round*15;G.score+=n;G.stats.done++;G.last=G.round===ROUNDS-1;if(m.done===1){G.stats.first++;if(G.hearts<HEARTS&&!G.last){G.hearts++;G.extra=true}else G.extra=false}else G.extra=false;if(G.last)G.score+=300+G.hearts*150;G.phase='won';G.wait=2.6;ev('won',{n,place:m.done,extra:G.extra,last:G.last})}}
    if(G.red()&&G.T.on>.1&&!m.done&&!m.safe&&Math.hypot(m.vx+m.kx,m.vz+m.kz)>.62&&!m.creep&&!G.hidden(m)&&m.z<.4)caught(m)}
  function think(m,dt,lv=m.lv){const A=m.ai,I={mx:0,mz:0,push:false,use:false},T=G.T;if(m.done){if(m.z>-G.len-1.4-(m.done%3)*.8)I.mz=-1;return I}
    if(T.s!==A.s){A.s=T.s;if(T.s==='turn')A.wait=.1+(1-lv)*.26*R()+(R()<.16*(1.25-lv)?rr(.2,.5):0);if(T.s==='write'||T.s==='away')A.go=rr(.08,.5-lv*.25);if(T.s==='back')A.go=.4+rr(0,.3-lv*.2)}
    A.wait-=dt;A.go-=dt;A.t-=dt;if(A.t<=0){A.t=rr(.8,2);A.x=clamp(m.x+rr(-2,2),-5.6,5.6)}
    const stop=T.s==='look'||T.s==='turn'&&A.wait<=0||T.s==='back'&&A.go>0||T.s==='write'&&A.go>0;if(stop)return I;
    I.mz=-1;I.mx=clamp((A.x-m.x)*.5,-.45,.45);for(const b of[...G.boxes,...(R()<lv+.3?G.puddles:[])]){const d=m.z-b.z,s=b.x-m.x,w=b.r+.55;if(d>0&&d<2.6&&Math.abs(s)<w){A.side=A.of===b?A.side:s>0?-1:1;A.of=b;if(b.x+A.side*w>WIDE||b.x+A.side*w<-WIDE)A.side*=-1;I.mx=A.side*(1.3-d*.25);A.x=b.x+A.side*(w+.3)}}
    if(!m.cool&&G.round&&(T.s==='turn'||T.s==='write'&&T.t<.5)&&R()<dt*(.8+lv*2.2))for(const o of G.men)if(o!==m&&!o.done&&!o.caught&&Math.hypot(o.x-m.x,o.z-m.z)<1.3&&Math.abs(wrap(Math.atan2(o.x-m.x,o.z-m.z)-m.face))<.8)I.push=true;return I}
  G.step=(dt,I)=>{G.t+=dt;if(G.phase==='over'||G.phase==='pick')return;const play=G.phase==='play',on=play||G.phase==='won'||G.phase==='lost';
    if(play){teacher(dt);G.time-=dt;if(G.time<=0){G.time=0;G.hearts--;G.phase='late';G.wait=2.2;ev('late',{hearts:G.hearts})}
      for(const r of G.rows)if((r.in-=dt)<=0){r.in=rr(3.4,5);G.balls.push({x:r.side*(WIDE+3.2),z:r.z,y:.5,r:.5,vx:-r.side*6.2,t:0,hit:new Set()});ev('ball',{x:r.side*WIDE,z:r.z})}}
    for(const b of G.balls){b.t+=dt;b.x+=b.vx*dt;b.y=.5+Math.abs(Math.sin(b.t*5))*.22;if(on)for(const m of G.men)if(!b.hit.has(m)&&!m.caught&&!m.done&&!m.box&&Math.hypot(m.x-b.x,m.z-b.z)<b.r+.32){b.hit.add(m);knock(m,null,b.vx,(m.z-b.z)*4,5,true)}}G.balls=G.balls.filter(b=>Math.abs(b.x)<WIDE+5);
    if(on)for(const m of G.men){const J=m===G.me?play?{mx:I.mx||0,mz:I.mz||0,push:!!(I.hit&&I.hit.push>0),use:!!(I.hit&&I.hit.use>0)}:{mx:0,mz:m.done&&m.z>-G.len-2.2?-1:0}:think(m,dt);move(m,J,dt);if(m.done&&Math.hypot(m.vx,m.vz)<.5)m.face=wrap(m.face+clamp(wrap(-m.face),-dt*5,dt*5))}
    const L=G.men.filter(m=>!m.caught);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,q=.6;if(d<q){const p=(q-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
    if(!play){G.wait-=dt;if(G.wait<=0){if(G.phase==='intro'){G.phase='play';ev('go')}else if(G.phase==='lost'){G.phase='over';ev('over')}else if(G.phase==='late'){if(G.hearts<=0){G.phase='over';ev('over')}else round()}else if(G.phase==='won'){if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);if(!G.offer.length){G.round++;round()}else{G.phase='pick';ev('pick')}}}}};
  G.place=()=>G.me.done||1+G.men.filter(m=>m!==G.me&&(m.done||m.z<G.me.z)).length;G.think=think;return G}
export const SKILL={first:{lv:-.15,q:.55},beginner:{lv:.2,q:.75},middle:{lv:.6,q:.92},good:{lv:1,q:1}};
// a player for the tests: a classmate's thinking, slower or faster
export function bot(k,R=Math.random){return G=>{const m=G.me;if(G.phase!=='play'||!m)return{hit:{},on:{},mx:0,mz:0};const I=G.think(m,1/60,k.lv);return{hit:{push:I.push?1:0,use:G.T.s==='turn'&&R()<.02?1:0},on:{},mx:I.mx*k.q,mz:I.mz*k.q}}}
