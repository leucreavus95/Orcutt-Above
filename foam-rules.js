/* What happens in Foam Hand Fight: running, winding up, smacking, flying off the platform, rounds and points. Nothing here draws; foam3d.js does.
   Metres and seconds. The platform is round, its middle is 0,0 and its top is y 0; the foam pit lies PIT below it. */
export const RINGS=[7.4,5.9,4.5,3.1],PIT=-2.5,HEARTS=5,ROUNDS=8,WIND=.7,DOWN=1.35;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const POWERS={
  giant:{n:'Giant hand',d:'A foam hand as big as you. It reaches further.'},
  spring:{n:'Spring hand',d:'A full wind up shoots your hand far out on a spring.'},
  boom:{n:'Thunder clap',d:'A full wind up makes a blast that pushes everybody near you.'},
  save:{n:'Bouncy socks',d:'Once a round, you bounce out of the foam and land back on top.'},
  freeze:{n:'Ice hand',d:'Whoever you hit slides around on ice for a moment.'},
  spin:{n:'Spin dash',d:'Your dash is a whirl that smacks everybody on the way.'},
  shoes:{n:'Sticky shoes',d:'Gum under your shoes. You slide only half as far when hit.'}};
export const TWISTS={ice:{n:'Slippery floor',d:'Somebody spilled soap. Mind the edge!'},balls:{n:'Beach balls',d:'Giant beach balls roll across. Jump away or get bumped!'},small:{n:'Tiny platform',d:'Not much room today'}};
export const LEVELS=[{men:4},{men:5,twist:'balls'},{men:6},{men:2,boss:0},{men:5,twist:'ice'},{men:6,twist:'balls'},{men:5,twist:'small'},{men:3,boss:1}];
export const BOSSES=[{n:'Coach Biceps',d:'Hits hard and hardly slides'},{n:'The Champion',d:'And a friend, for the golden hand'}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],beach:[],ring:0,shake:0,t:0,rt:0,wait:0,me:null,stats:{out:0,wins:0,hits:0,best:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k),rad=m=>Math.hypot(m.x,m.z);
  G.radius=()=>RINGS[G.ring];G.alive=()=>G.men.filter(m=>!m.out);
  function round(){const L=G.L=LEVELS[G.round%LEVELS.length];G.ring=L.twist==='small'?1:0;G.shake=0;G.rt=0;G.men=[];G.beach=[];G.ballIn=2.5;for(let i=0;i<L.men;i++){const a=Math.PI/2+i/L.men*Math.PI*2,r=RINGS[G.ring]*.62,boss=L.boss!==undefined&&i===1;G.men.push({i,x:Math.cos(a)*r,y:0,z:Math.sin(a)*r,vx:0,vz:0,kx:0,kz:0,vy:0,face:Math.atan2(-Math.cos(a),-Math.sin(a)),dmg:0,wind:-1,swing:-1,cool:0,dash:0,dcool:0,stun:0,down:0,ice:0,out:false,fall:false,boss,tall:boss?1.25:i?.93+((i*7)%4)*.035:1,by:null,byT:9,saved:false,ai:{t:0,target:null,a:0,hold:0},act:'',actT:9})}
    G.me=G.men[0];G.phase='intro';G.wait=2.2;ev('round',{L})}
  G.start=()=>round();G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});round()};
  const reach=m=>(m.i===0&&has('giant')?1.75:m.boss?1.65:1.3),mass=m=>m.boss?.6:m.i===0?(has('shoes')?.45:.8):1;
  function knock(m,by,ax,az,c,extra=1){const l=Math.hypot(ax,az)||1,v=(3.6+5.2*c)*(1+m.dmg*.0095)*mass(m)*extra*(by&&by.boss?1.12:1);m.kx+=ax/l*v;m.kz+=az/l*v;m.dmg+=(8+13*c)*(m.i?1:.7);m.wind=-1;m.stun=Math.max(m.stun,.22+.25*c);if(by){m.by=by;m.byT=0}m.from=Math.atan2(-ax,-az);if(c>.72&&!m.down&&!m.boss){m.down=DOWN;m.wind=-1;m.swing=-1}m.act='hit';m.actT=0;if(by&&by.i===0&&has('freeze'))m.ice=2.4;if(by===G.me){G.stats.hits++;G.score+=5}ev('hit',{m,by,c,v})}
  function smack(m){const c=m.power,full=c>.95,far=m.i===0&&has('spring')&&full?3.4:reach(m),L=[];for(const o of G.men){if(o===m||o.out||o.fall)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d<far+.35&&Math.abs(wrap(Math.atan2(dx,dz)-m.face))<(d<.7?1.5:far>3?.42:.95))L.push(o)}
    for(const o of L)knock(o,m,Math.sin(m.face)*.75+(o.x-m.x)/2,Math.cos(m.face)*.75+(o.z-m.z)/2,c,m.i===0&&has('giant')?1.12:1);
    for(const b of G.beach){const dx=b.x-m.x,dz=b.z-m.z;if(Math.hypot(dx,dz)<far+b.r){b.vx=Math.sin(m.face)*(7+5*c);b.vz=Math.cos(m.face)*(7+5*c);b.by=m;ev('bop',{b})}}
    if(m.i===0&&has('boom')&&full){ev('boom',{m});for(const o of G.men){if(o===m||o.out||o.fall||L.includes(o))continue;const d=Math.hypot(o.x-m.x,o.z-m.z);if(d<3.6)knock(o,m,o.x-m.x,o.z-m.z,.35*(1-d/5))}}ev('smack',{m,c,n:L.length,far})}
  function move(m,I,dt){m.actT+=dt;m.byT+=dt;if(m.out){return}
    if(m.fall){m.vy-=15*dt;m.y+=m.vy*dt;m.x+=(m.vx+m.kx)*dt;m.z+=(m.vz+m.kz)*dt;const r=rad(m);if(r<G.radius()+.55&&m.y<-.1){const k=(G.radius()+.55)/r;m.x*=k;m.z*=k}if(m.y<=PIT){m.y=PIT;ev('splash',{m});if(m.i===0&&has('save')&&!m.saved){m.saved=true;m.vy=12.6;m.up=true;const T=1.55,k=RINGS[Math.min(3,G.ring+1)]*.45/r;m.kx=m.kz=0;m.vx=(m.x*k-m.x)/T;m.vz=(m.z*k-m.z)/T;ev('saved');return}m.out=true;m.vx=m.vz=m.kx=m.kz=0;gone(m)}else if(m.up&&m.vy<0&&m.y<=0&&r<G.radius()){m.up=false;m.fall=false;m.y=0;m.vy=0;m.vx=m.vz=0;m.dmg*=.5}return}
    for(const k of['cool','dcool','stun','ice'])m[k]=Math.max(0,m[k]-dt);const ice=G.L.twist==='ice'||m.ice>0;
    if(m.down>0){m.down=Math.max(0,m.down-dt)}
    const free=!m.down&&!m.stun;let sp=(m.boss?4.1:4.7)*(m.wind>=0?.62:1);let wx=free?I.mx*sp:0,wz=free?I.mz*sp:0;
    if(free&&I.dash&&!m.dcool&&!m.dash){const a=Math.hypot(I.mx,I.mz)>.2?Math.atan2(I.mx,I.mz):m.face;m.dash=.22;m.dcool=1.7;m.dx=Math.sin(a);m.dz=Math.cos(a);m.wind=-1;m.hitBy=new Set();ev('dash',{m})}
    if(m.dash>0){m.dash=Math.max(0,m.dash-dt);wx=m.dx*11;wz=m.dz*11;m.vx=wx;m.vz=wz;if(m.i===0&&has('spin'))for(const o of G.men)if(o!==m&&!o.out&&!o.fall&&!m.hitBy.has(o)&&Math.hypot(o.x-m.x,o.z-m.z)<1.45){m.hitBy.add(o);knock(o,m,o.x-m.x+m.dx,o.z-m.z+m.dz,.5)}}
    const k=1-Math.exp(-dt*(ice?2.1:11));m.vx+=(wx-m.vx)*k;m.vz+=(wz-m.vz)*k;const f=Math.exp(-dt*(ice?1.9:3.4));m.kx*=f;m.kz*=f;m.x+=(m.vx+m.kx)*dt;m.z+=(m.vz+m.kz)*dt;
    if(free){let a=I.aim!==undefined&&I.aim!==null?I.aim:Math.hypot(I.mx,I.mz)>.15?Math.atan2(I.mx,I.mz):m.face;m.face=wrap(m.face+clamp(wrap(a-m.face),-dt*13,dt*13))}
    // winding up and letting go
    if(free&&I.hold&&m.swing<0&&!m.cool&&!m.dash){if(m.wind<0){m.wind=0;ev('wind',{m})}m.wind=Math.min(WIND,m.wind+dt)}else if(m.wind>=0&&free){m.power=clamp(m.wind/WIND);m.wind=-1;m.swing=0;m.struck=false;m.act='swing';m.actT=0;ev('swing',{m,c:m.power})}
    if(m.swing>=0){m.swing+=dt;if(!m.struck&&m.swing>=.08){m.struck=true;smack(m)}if(m.swing>.32){m.swing=-1;m.cool=.12}}
    if(rad(m)>G.radius()+.12&&!m.dash||rad(m)>G.radius()+.9){m.fall=true;m.vy=1.6;m.wind=m.swing=-1;m.down=0;m.stun=0;m.act='fall';m.actT=0;ev('off',{m})}}
  function gone(m){const mine=m.by===G.me&&m.byT<4&&m!==G.me;if(mine){const n=50+(m.boss?150:0);G.score+=n;G.stats.out++;ev('mine',{m,n})}ev('out',{m,left:G.alive().length,mine});if(G.phase!=='play')return;
    if(m===G.me){G.hearts--;const left=G.alive().length;G.score+=Math.max(0,(G.men.length-left-1))*15;G.phase='lost';G.wait=2.3;ev('lost',{left,hearts:G.hearts})}
    else if(G.alive().length===1&&G.alive()[0]===G.me){const n=150+G.round*20;G.score+=n;G.stats.wins++;G.champ=G.round===ROUNDS-1;if(G.champ)G.score+=300+G.hearts*200;G.phase='won';G.wait=2.6;ev('won',{n,champ:G.champ})}}
  function think(m,dt,skill){const A=m.ai,lv=skill??Math.min(1,.05+G.round*.09+(m.boss?.2:0)),I={mx:0,mz:0,hold:false,dash:false,aim:null},r=rad(m);A.t-=dt;if(A.t<=0||!A.target||A.target.out||A.target.fall){A.t=rr(.7,1.7);let best=null,bd=1e9;for(const o of G.men){if(o===m||o.out||o.fall)continue;const d=Math.hypot(o.x-m.x,o.z-m.z)*(o===G.me?1.5-lv*.4:1)-rad(o)*.25+R()*1.6;if(d<bd){bd=d;best=o}}A.target=best;A.side=R()<.5?-1:1;A.full=R()<.35+lv*.3;A.err=rr(-.35,.35)*(1.2-lv)}
    const o=A.target;if(!o)return I;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz)||1,safe=G.radius()-(G.shake>0?1.5:0);let mx=dx/d,mz=dz/d;
    // comes from the middle, so that the other one stands nearer to the edge
    if(d>1.6){const ix=-o.x/(rad(o)||1),iz=-o.z/(rad(o)||1);mx+=ix*.5*lv;mz+=iz*.5*lv}if(d<.75){mx*=-.4;mz*=-.4}
    const want=A.full?WIND*.98:WIND*(.15+.35*(1-lv));if(d<reach(m)+1.5+(A.full?.7:0)&&m.swing<0){I.hold=true;if(m.wind>=want&&d<reach(m)+.15&&Math.abs(wrap(Math.atan2(dx,dz)+A.err*.5-m.face))<.6){I.hold=false;A.t=Math.min(A.t,rr(.2,.7))}else if(m.wind>=want+.0&&A.t<-.5)I.hold=false}
    // somebody winds up right in front: get out of the way
    for(const q of G.men)if(q!==m&&!q.out&&q.wind>WIND*.55&&Math.hypot(q.x-m.x,q.z-m.z)<2&&Math.abs(wrap(Math.atan2(m.x-q.x,m.z-q.z)-q.face))<.7&&R()<dt*(1.2+lv*3)){I.dash=true;mx=-dz/d*A.side-m.x*.3;mz=dx/d*A.side-m.z*.3}
    for(const b of G.beach){const bx=m.x-b.x,bz=m.z-b.z,q=Math.hypot(bx,bz);if(q<b.r+1.4&&bx*b.vx+bz*b.vz>0){mx+=-b.vz*.25*A.side;mz+=b.vx*.25*A.side}}
    if(r>safe-1.25){const k=clamp((r-(safe-1.25))/1.0)*2.6;mx-=m.x/r*k;mz-=m.z/r*k;if(m.kx*m.x+m.kz*m.z>6&&r>safe-.9&&R()<dt*(2+lv*6)){I.dash=true;mx=-m.x/r;mz=-m.z/r}}
    const l=Math.hypot(mx,mz)||1,s=Math.min(1,l)*(.66+lv*.34);I.mx=mx/l*s;I.mz=mz/l*s;I.aim=d<3?Math.atan2(dx,dz)+A.err:null;return I}
  G.step=(dt,I)=>{G.t+=dt;if(G.phase==='over'||G.phase==='pick')return;const play=G.phase==='play';
    if(play){G.rt+=dt;const every=G.L.boss!==undefined?18:15;if(G.ring<3&&!G.shake&&G.rt>every*(G.ring-(G.L.twist==='small'?1:0)+1)-2.4){G.shake=2.4;ev('shake')}if(G.shake>0&&(G.shake-=dt)<=0){G.shake=0;G.ring++;ev('drop',{ring:G.ring})}
      if(G.L.twist==='balls'&&(G.ballIn-=dt)<=0){G.ballIn=rr(3.2,4.6);const a=R()*6.283,b=a+Math.PI+rr(-.45,.45),r=RINGS[0]+.5;G.beach.push({x:Math.cos(a)*r,y:3.5,z:Math.sin(a)*r,vx:Math.cos(b)*5.4,vz:Math.sin(b)*5.4,vy:0,r:.8,t:0,c:Math.floor(R()*3),by:null,hit:new Set()});ev('beach')}}
    for(const b of G.beach){b.t+=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;const on=Math.hypot(b.x,b.z)<RINGS[G.ring]+.2;b.vy-=14*dt;b.y+=b.vy*dt;if(on&&b.y<b.r&&b.y>-.3){b.y=b.r;if(b.vy<-2)b.vy*=-.5;else b.vy=0}for(const m of G.men)if(!m.out&&!m.fall&&m.y===0&&!b.hit.has(m)&&b.by!==m&&b.y<b.r+1&&Math.hypot(m.x-b.x,m.z-b.z)<b.r+.3){b.hit.add(m);knock(m,b.by,b.vx+(m.x-b.x)*3,b.vz+(m.z-b.z)*3,.3);ev('bop',{b})}}
    G.beach=G.beach.filter(b=>b.y>PIT&&b.t<8);
    for(const m of G.men){const J=!play?{mx:0,mz:0,hold:false,dash:false}:m===G.me?{mx:I.mx||0,mz:I.mz||0,hold:!!(I.on&&I.on.smack)||(I.hit&&I.hit.smack>0),dash:!!(I.hit&&I.hit.dash>0),aim:I.aim&&typeof I.aim==='object'?Math.atan2(I.aim.x-m.x,I.aim.z-m.z):I.aim}:think(m,dt);move(m,J,dt);if(!play&&G.phase!=='intro'&&!m.out&&!m.fall)m.face=wrap(m.face+clamp(wrap(-m.face),-dt*5,dt*5))}
    // nobody stands in somebody else
    const L=G.men.filter(m=>!m.out&&!m.fall);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,q=.62*(a.tall+b.tall)/2;if(d<q){const p=(q-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
    if(!play){G.wait-=dt;if(G.wait<=0){if(G.phase==='intro'){G.phase='play';ev('go')}else if(G.phase==='won'){if(G.champ){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));if(!l.length){G.round++;round();return}G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}else if(G.phase==='lost'){if(G.hearts<=0||G.round===ROUNDS-1&&false){G.phase='over';ev('over')}else round()}}}};
  G.think=think;return G}
export const SKILL={first:{q:.5,see:.3,lv:.2},beginner:{q:.65,see:.45,lv:.45},middle:{q:.85,see:.7,lv:.75},good:{q:1,see:.9,lv:1}};
// a player for the tests: thinks like the classmates, but slower or faster
export function bot(k,R=Math.random){let I=null,n=0,go=0,gd=0;return G=>{const m=G.me;if(G.phase!=='play'||!m)return{hit:{},on:{},mx:0,mz:0};if(n--<=0||!I){n=Math.round((1-k.see)*14);I=G.think(m,1/60*(n+1),k.lv);if(R()>k.q*1.1){I.mx+=(R()-.5)*1.6;I.mz+=(R()-.5)*1.6}}const o={hit:{dash:I.dash?1:0},on:{smack:I.hold},mx:I.mx,mz:I.mz,aim:I.aim};I.dash=false;return o}}
