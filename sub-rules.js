/* What happens in Substitute Teacher: who does what in class, what is allowed, what a click on somebody means and how loud the class gets. Nothing here draws; sub3d.js does.
   Metres and seconds. The students look toward +z, where the teacher stands. A student who is not up to anything has no act (a) and writes. */
export const HEARTS=3,LONG=38,GAPX=1.8,GAPZ=1.8,FRONT=1.75,SEE=1.05;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// what is not allowed: points, how long it takes, how loud it gets when nobody stops it
export const BAD={
  note:{n:'Note',p:30,w:20},plane:{n:'Paper plane',p:30,w:20},peek:{n:'Copying',p:25,w:19},phone:{n:'Phone',p:30,w:20},gum:{n:'Bubble gum',p:25,w:18},nap:{n:'Nap',p:20,w:16},key:{n:'Answer key thief',p:60,w:32}};
const LAST={peek:2.9,phone:4.4,gum:3.7,nap:6.5,plane:1.35};
// what is fine, though it can look like something else
export const FINE={hand:6.5,stretch:2.3,window:2.8,sneeze:1.9,drink:2.5,calc:3.8,think:3,eraser:9,sharp:99};
const SORRY={stretch:'Just stretching!',window:'Just thinking!',sneeze:'Achoo! Bless you.',drink:'Just water!',calc:'A calculator is fine!',think:'Just thinking!',eraser:'That was an eraser!',sharp:'Just a blunt pencil!'};
export const LEVELS=[
  {n:'Math test',d:'Click whoever passes a note or throws a paper plane.',men:8,every:3.1,most:2,bad:{note:3,plane:3},fine:{hand:2,stretch:2,think:2},calm:3.4},
  {n:'History test',d:'New: copying from a neighbor and bubble gum.',men:9,every:2.2,most:3,bad:{note:2,plane:2,peek:4,gum:3},fine:{hand:2,stretch:1,window:3,drink:3},calm:3},
  {n:'Science test',d:'New: phones under the desk. Calculators are fine.',men:10,every:1.75,most:3,bad:{note:2,plane:2,peek:2,gum:1,phone:4},fine:{hand:2,window:2,drink:1,sneeze:2,calc:4},calm:2.7},
  {n:'Movie day',d:'The lights are off. Use your flashlight, and wake up the sleepers.',men:11,every:1.5,most:4,bad:{note:2,plane:2,peek:1,gum:1,phone:2,nap:4},fine:{hand:2,stretch:2,sneeze:2,drink:1},calm:2.8,dark:true},
  {n:'English test',d:'New: somebody wants the answer key on your desk!',men:12,every:1.12,most:5,bad:{note:3,plane:2,peek:2,gum:1,phone:2,key:3},fine:{hand:2,window:2,calc:1,eraser:3,sharp:3,sneeze:1},calm:2.4},
  {n:'Last test before break',d:'Everybody tries everything.',men:12,every:.8,most:6,bad:{note:3,plane:3,peek:2,gum:2,phone:2,nap:1,key:3},fine:{hand:2,stretch:1,window:1,drink:1,calc:1,eraser:2,sharp:2,sneeze:1},calm:2.1}];
export const POWERS={
  chairs:{n:'Squeaky chairs',d:'A chair squeaks and wobbles as soon as somebody starts something.'},
  whistle:{n:'Whistle',d:'Once each test, everybody freezes on the spot for four seconds.'},
  owl:{n:'Class owl',d:'It sits on your desk and catches every other paper plane.'},
  star:{n:'Gold stars',d:'Once each test, blaming somebody innocent costs nothing.'},
  ruler:{n:'Long ruler',d:'Smack! It also stops whoever is up to something next to the one you click.'},
  shoes:{n:'Quiet shoes',d:'They need twice as long to notice that you are looking.'},
  basket:{n:'Phone basket',d:'Every phone rings out loud, and planes fly slower.'},
  tea:{n:'Peppermint tea',d:'The class calms down by itself, a little every second.'}};
const pick=(o,R)=>{let s=0;for(const k in o)s+=o[k];s*=R();for(const k in o)if((s-=o[k])<0)return k;return Object.keys(o)[0]};
export function newGame(R=Math.random,o={}){
  const cols=o.cols||4,rows=12/cols,G={cols,rows,phase:'intro',round:o.round||0,hearts:HEARTS,score:0,loud:0,streak:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],planes:[],t:0,time:LONG,wait:0,freeze:0,look:null,n:0,stats:{caught:0,missed:0,wrong:0,helped:0,best:0,wild:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k),hard=()=>Math.min(1,G.round/5);
  const seat=i=>({c:i%cols,r:Math.floor(i/cols),x:(i%cols-(cols-1)/2)*GAPX,z:-Math.floor(i/cols)*GAPZ});
  G.desk={x:-(cols-1)/2*GAPX-.1,z:FRONT+.75};G.sharpener={x:(cols-1)/2*GAPX+1.15,z:FRONT-.35};
  function round(){const L=G.L=LEVELS[G.round];G.time=LONG;G.loud=Math.min(G.loud,20);G.planes=[];G.freeze=0;G.whistled=G.starred=false;G.badIn=1.6;G.fineIn=2.6;G.lastBad='';
    // some chairs stay empty, never two at the front
    const empty=new Set();while(empty.size<12-L.men){const i=Math.floor(R()*12);if(i>=cols&&[...empty].every(j=>Math.floor(j/cols)!==Math.floor(i/cols)||12-L.men>rows-1))empty.add(i)}
    G.men=[];for(let i=0;i<12;i++)if(!empty.has(i)){const s=seat(i);G.men.push({id:i,...s,sx:s.x,sz:s.z,a:null,cool:rr(.5,2),mood:0,moodT:0,up:false,yaw:0,v:0,got:0})}
    G.phase='intro';G.wait=2.6;ev('round',{L})}
  const at=i=>G.men.find(m=>m.id===i),next=m=>[m.c>0&&at(m.id-1),m.c<cols-1&&at(m.id+1)].filter(Boolean),free=m=>!m.a&&m.cool<=0&&!m.up&&m.moodT<=0;
  G.next=next;
  // is the teacher looking at this spot?
  const seen=(x,z)=>!!G.look&&Math.hypot(G.look.x-x,(G.look.z-z)*.8)<SEE;
  function done(m,cool=1.5){m.a=null;m.cool=rr(cool,cool+2)}
  const mood=(m,k,t)=>{m.mood=k;m.moodT=t};
  const way=(m,to)=>{const s=m.c<cols/2&&m.c>0?-1:m.c===cols-1?-1:1,ax=m.sx+s*GAPX/2;return[[m.sx,m.sz],[m.sx+s*.62,m.sz+.04],[ax,m.sz+.3],[ax,FRONT-.55],[to.x+(to===G.desk?.75:-.35),to.z-(to===G.desk?.55:.0)]]};
  G.start=()=>round();
  function begin(k,m,bad){const a=m.a={k,bad,t:0,dur:(LAST[k]||FINE[k]||4)*(bad?1-.22*hard():1),seen:0,n:++G.n};
    if(k==='note'||k==='eraser'){a.hops=k==='eraser'?1:2+Math.floor(R()*(1.4+hard()*1.4));a.hold=(k==='eraser'?1.1:1.25)-.35*hard();a.pass=0;a.to=null;a.from=null;a.side=0;aimNote(m)}
    if(k==='peek'){const l=next(m);a.side=(l[Math.floor(R()*l.length)]?.x||0)>m.x?1:-1}
    if(k==='window')a.side=1;
    if(k==='key'||k==='sharp'){a.way=way(m,k==='key'?G.desk:G.sharpener);a.i=1;a.back=false;m.up=true;a.stay=k==='key'?.5:0}
    if(k==='plane'){const l=G.men.filter(q=>q!==m&&!q.up&&Math.hypot(q.x-m.x,q.z-m.z)>2.2);a.to=R()<.45||!l.length?null:l[Math.floor(R()*l.length)]}
    if(bad){G.lastBad=k;ev('start',{m,a:k})}else if(k==='hand'||k==='sneeze')ev('fine',{m,a:k})}
  // who gets the note next: a neighbor who sits there and has nothing going on
  function aimNote(m){const a=m.a,l=next(m).filter(q=>!q.a&&!q.up&&q.moodT<=0&&q!==a.from);a.to=l.length?l[Math.floor(R()*l.length)]:null;a.side=a.to?Math.sign(a.to.x-m.x):0;a.t=0;a.pass=0}
  G.begin=begin;
  const busy=()=>G.men.filter(m=>m.a&&m.a.bad).length+G.planes.length;
  function plan(dt){G.badIn-=dt;G.fineIn-=dt;const L=G.L,left=G.time;
    if(G.badIn<=0){G.badIn=L.every*rr(.72,1.28);if(busy()<L.most&&left>2.5){let k=pick(L.bad,R);if(k===G.lastBad)k=pick(L.bad,R);if(k==='key'&&(left<13||G.men.some(m=>m.up)))k='note';
        const l=G.men.filter(m=>free(m)&&(k!=='note'&&k!=='peek'||next(m).some(q=>!q.a&&!q.up))&&(k!=='key'||m.r>0)&&!(seen(m.x,m.z)&&R()<.8));if(l.length)begin(k,l[Math.floor(R()*l.length)],true)}}
    if(G.fineIn<=0){G.fineIn=L.calm*rr(.7,1.3);const k=pick(L.fine,R);if(!(k==='sharp'&&(left<14||G.men.some(m=>m.up)))&&!(k==='hand'&&G.men.some(m=>m.a&&m.a.k==='hand'))){const l=G.men.filter(m=>free(m)&&(k!=='eraser'||next(m).some(q=>!q.a&&!q.up)));if(l.length)begin(k,l[Math.floor(R()*l.length)],false)}}}
  function louder(n){G.loud=Math.min(100,G.loud+n);if(G.loud>=100&&G.phase==='play'){G.hearts--;G.stats.wild++;G.streak=0;G.phase='wild';G.wait=2.8;for(const m of G.men){if(!m.up)m.a=null;mood(m,1,2.8)}G.planes=[];ev('wild',{hearts:G.hearts})}}
  function missed(m,k,e={}){G.stats.missed++;G.streak=0;ev('missed',{m,a:k,...e});louder(BAD[k].w)}
  function caught(m,k,x,z,extra={}){G.streak++;G.stats.caught++;G.stats.best=Math.max(G.stats.best,G.streak);const mult=1+Math.min(2,Math.floor(G.streak/5)),p=BAD[k].p*mult;G.score+=p;G.loud=Math.max(0,G.loud-4);ev('caught',{m,a:k,p,mult,x,z,...extra})}
  function stop(m,extra){const a=m.a,k=a.k;caught(m,k,m.x,m.z,extra);mood(m,-1,1.7);if(k==='key'){a.back=true;a.bad=false;a.k='home';a.i=Math.max(0,a.i-1);a.stay=.5}else{if(a.to&&k==='note'&&a.pass>0)mood(a.to,-1,1.4);done(m,2.5)}}
  // a click on a student (or on a plane in the air)
  G.click=m=>{if(G.phase!=='play'||!m)return null;let a=m.a;
    if(!a||!a.bad){const g=G.men.find(q=>q.a&&q.a.k==='note'&&q.a.pass>0&&q.a.to===m);if(g){stop(g);mood(m,-1,1.4);after(m);return'caught'}}
    if(a&&a.bad){stop(m);after(m);return'caught'}
    if(a&&a.k==='hand'){G.stats.helped++;G.score+=15;G.loud=Math.max(0,G.loud-6);mood(m,2,1.2);done(m);ev('helped',{m});return'helped'}
    if(a&&a.k==='home'||m.moodT>0&&m.mood===-1)return null;      // already told off
    const p=G.planes.find(p=>p.by===m&&p.t<.7);if(p){G.planes.splice(G.planes.indexOf(p),1);caught(m,'plane',m.x,m.z);mood(m,-1,1.5);return'caught'}
    G.stats.wrong++;const why=a&&SORRY[a.k]||'I was only writing!';if(has('star')&&!G.starred){G.starred=true;mood(m,2,1.6);ev('star',{m,why});return'star'}
    G.streak=0;mood(m,-2,1.9);ev('wrong',{m,why});louder(20);return'wrong'};
  function after(m){if(!has('ruler'))return;for(const q of G.men)if(q!==m&&q.a&&q.a.bad&&!q.up&&Math.hypot(q.x-m.x,q.z-m.z)<2.65)stop(q,{ruler:true})}
  G.grab=p=>{const i=G.planes.indexOf(p);if(i<0||G.phase!=='play')return;G.planes.splice(i,1);caught(p.by,'plane',p.x,p.z,{air:true,y:p.y})};
  G.blow=()=>{if(!has('whistle')||G.whistled||G.phase!=='play')return false;G.whistled=true;G.freeze=4;ev('whistle');return true};
  function walk(m,dt){const a=m.a,to=a.way[a.i],dx=to[0]-m.x,dz=to[1]-m.z,d=Math.hypot(dx,dz),sp=a.k==='key'?.8+.2*hard():a.k==='home'?2.1:1.35;
    if(a.k==='key'&&seen(m.x,m.z)){m.v=0;a.stay=.45;return}if((a.stay-=dt)>0){m.v=0;if(a.back&&a.stay<.5)m.yaw=Math.atan2(dx,dz);return}   // turns round before walking back
    if(d<sp*dt+.02){m.x=to[0];m.z=to[1];if(a.back){if(--a.i<0){m.up=false;m.yaw=0;m.v=0;m.x=m.sx;m.z=m.sz;done(m,2)}}
      else if(++a.i>=a.way.length){if(a.k==='key'){missed(m,'key');a.k='home';a.bad=false;a.got=true;a.back=true;a.stay=.95;a.i=a.way.length-2}else{a.back=true;a.stay=1.6;a.i=a.way.length-2;m.yaw=1.2;ev('sharpen',{m})}}return}
    m.x+=dx/d*sp*dt;m.z+=dz/d*sp*dt;m.v=sp;m.yaw=Math.atan2(dx,dz)}
  function act(m,dt){const a=m.a,k=a.k;if(a.way){walk(m,dt);return}
    // whoever notices the teacher's look puts it away again
    if(a.bad&&k!=='nap'&&seen(m.x,m.z)){a.seen+=dt;if(a.seen>(1.15-.4*hard())*(has('shoes')?2:1)){ev('hid',{m,a:k});mood(m,3,.9);m.a=null;m.cool=rr(.3,1);G.badIn=Math.min(G.badIn,1.2);return}}else a.seen=Math.max(0,a.seen-dt*.6);
    a.t+=dt;
    if(k==='note'||k==='eraser'){if(!a.to){if(a.t>a.hold){a.bad?missed(m,'note',{read:true}):0;done(m)}return}
      if(a.to.a||a.to.up){aimNote(m);return}
      if(a.t>a.hold){a.pass=clamp((a.t-a.hold)/.55);if(a.pass>=1){const q=a.to;m.a=null;m.cool=rr(1,2.5);q.a={...a,seen:a.seen*.5,from:m,hops:a.hops-1,pass:0,t:0,to:null};if(q.a.hops<=0){q.a.last=true;q.a.side=0}else aimNote(q)}}return}
    if(a.t<a.dur)return;
    if(k==='plane'){const f={x:m.x-.2,y:1.35,z:m.z+.15},g=a.to?{x:a.to.x,y:1.2,z:a.to.z}:{x:rr(-2.4,2.6),y:1.5,z:FRONT+1.6},d=Math.hypot(g.x-f.x,g.z-f.z);G.planes.push({id:a.n,by:m,f,g,at:a.to,t:0,len:(1.5+d*.24)*(1-.2*hard())*(has('basket')?1.5:1),bend:rr(-1,1),...f});ev('throw',{m});done(m);return}
    if(a.bad)missed(m,k);else if(k==='hand'){mood(m,-2,1);ev('ignored',{m});louder(5)}
    if(m.a===a)done(m)}
  function fly(dt){for(const p of[...G.planes]){p.t+=dt;const k=Math.min(1,p.t/p.len),s=Math.sin(k*Math.PI);p.x=p.f.x+(p.g.x-p.f.x)*k+p.bend*s*.9;p.z=p.f.z+(p.g.z-p.f.z)*k;p.y=p.f.y+(p.g.y-p.f.y)*k+s*.95;
      if(has('owl')&&!p.miss&&k>.42){p.miss=true;if((G.owl=(G.owl||0)+1)%2){p.owl=.45;ev('owlgo',{p})}}
      if(p.owl&&(p.owl-=dt)<=0){G.planes.splice(G.planes.indexOf(p),1);G.score+=15;ev('owl',{x:p.x,y:p.y,z:p.z});continue}
      if(k>=1){G.planes.splice(G.planes.indexOf(p),1);if(p.at&&!p.at.up)mood(p.at,1,1);missed(p.by,'plane',{x:p.x,y:p.y,z:p.z})}if(G.phase!=='play')return}}
  function over(won){G.won=won;G.phase='over';ev('over')}
  G.step=(dt,I={})=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt;if(I.look!==undefined)G.look=I.look;for(const m of G.men){if(m.moodT>0)m.moodT-=dt;if(m.cool>0)m.cool-=dt}
    if(G.phase==='play'){if(I.whistle)G.blow();if(G.freeze>0){G.freeze-=dt;G.time-=dt*.5}else{G.time-=dt;plan(dt);if(has('tea'))G.loud=Math.max(0,G.loud-dt*1.1);for(const m of G.men){if(m.a&&!(m.moodT>0&&m.mood<0&&!m.up))act(m,dt);if(G.phase!=='play')break}if(G.phase==='play')fly(dt)}
      if(G.phase==='play'&&G.time<=0){G.time=0;const p=Math.round((100-G.loud)/2);G.score+=p;G.phase='bell';G.wait=2.4;G.planes=[];for(const m of G.men){if(!m.up)m.a=null;mood(m,1,2.4)}ev('bell',{p,last:G.round===LEVELS.length-1})}return}
    for(const m of G.men)if(m.up){if(m.a.k!=='home'){m.a.k='home';m.a.bad=false;m.a.back=true;m.a.i=Math.max(0,m.a.i-1)}walk(m,dt)}
    G.wait-=dt;if(G.wait>0)return;
    if(G.phase==='intro'){G.phase='play';ev('go')}
    else if(G.phase==='wild'){if(G.hearts<=0)over(false);else{G.phase='play';G.loud=30;G.badIn=1.5;ev('quiet')}}
    else if(G.phase==='bell'){if(G.round===LEVELS.length-1){G.score+=G.hearts*100;over(true)}else{const l=Object.keys(POWERS).filter(k=>!has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick')}}};
  G.choose=k=>{if(G.phase!=='pick')return;G.powers.add(k);G.round++;round()};
  return G}
/* test players: how long until they notice something, how long the mouse takes, how often they are fooled, and how far out of their sight things can go */
export const SKILL={first:{see:1.75,move:.6,fool:.24,blind:.3},beginner:{see:1.4,move:.5,fool:.15,blind:.2},middle:{see:1.05,move:.42,fool:.08,blind:.12},good:{see:.72,move:.32,fool:.03,blind:.05},perfect:{see:.3,move:.15,fool:0,blind:0}};
export function mind(G,k,R=Math.random){const know=new Map();let busy=0,goal=null,look=null;return dt=>{const I={look};
  if(G.phase==='pick'){G.choose(G.offer[Math.floor(R()*G.offer.length)]);return I}if(G.phase!=='play'){goal=null;return I}
  if(goal){busy-=dt;if(busy<=0){const{m,p}=goal,goal0=goal;goal=null;if(p){if(R()<.8)G.grab(p)}else{const q=G.men.find(q=>q.a&&q.a.n===goal0.n)||(m.a?m:null);if(q)G.click(q)}}return I}
  const list=[...G.men.filter(m=>m.a&&m.a.k!=='home').map(m=>({m,n:m.a.n,key:m.a.n,bad:m.a.bad,hand:m.a.k==='hand'})),...G.planes.map(p=>({p,key:'p'+p.id,bad:true}))];
  const wide=1/(1+.3*Math.max(0,list.length-1));   // the more is going on, the longer it takes to notice each
  for(const q of list){let s=know.get(q.key);if(!s)know.set(q.key,s={t:0,at:k.see*(.6+R()*.9)*(G.L.dark?1.3:1)*(q.hand?.8:1)*(G.powers.has('chairs')?.75:1),go:q.bad?R()>k.blind:q.hand?R()>k.blind:R()<k.fool,hit:false});s.t+=dt*wide;if(s.go&&!s.hit&&s.t>s.at){s.hit=true;goal=q;busy=k.move*(.7+R()*.7);look=q.m?{x:q.m.x,z:q.m.z}:look;break}}
  if(G.men.length&&!I.whistle&&list.filter(q=>q.bad).length>2)I.whistle=true;return I}}
