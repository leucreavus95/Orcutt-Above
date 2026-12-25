/* The rules of Pencil Toss, without any picture: a wheel turns on a stage, and every press throws one pencil into its rim. A pencil that hits another one bounces off.
   Angles are in radians and count around the wheel; a pencil always arrives at angle 0 of the stage, so it sticks at -turn on the wheel. */
export const ACTS=[{n:'The school play'},{n:'The jungle play'},{n:'Under the sea'},{n:'The castle play'},{n:'The space play'}],PER=5,LAST=ACTS.length*PER,FLY=.12,HALF=.115,GOLDEN=6;
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const apart=(a,b)=>{const d=((a-b)%TAU+TAU)%TAU;return Math.min(d,TAU-d)};
// how the wheel turns at time t: k the kind, w how fast, s where in its pattern it starts
const TURN={calm:(t,w)=>w,wave:(t,w,s)=>w*(1+.55*Math.sin(t*1.5+s)),back:(t,w,s)=>w*1.25*clamp(Math.sin(t*1.05+s)*2.2,-1,1),stops:(t,w,s)=>w*1.5*clamp(.5+Math.sin(t*2.1+s)*1.6),spurt:(t,w,s)=>w*(((t+s)%2.6)<1.7?.8:-1.9*Math.sin(((t+s)%2.6-1.7)/.9*Math.PI)),flip:(t,w,s,n)=>n%2?-w:w};
const PLAN=[['calm','calm','wave','back','wave'],['calm','wave','stops','back','flip'],['wave','stops','calm','spurt','back'],['back','spurt','wave','stops','flip'],['spurt','back','stops','flip','spurt']];
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'enter',score:0,hearts:3,n:0,act:0,T:0,t:0,events:[],teach,streak:0,longest:0,stuck:0,bounced:0,stars:0,golden:false,air:null,wait:0,idle:0,turn:0,w:0,wheel:null,queue:false,clean:true};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  function free(list,gap){for(let i=0;i<60;i++){const a=r(0,TAU);if(list.every(o=>apart(a,o.a)>gap/g.wheel.r))return a}return null}
  function deal(){const n=g.n,i=n%PER,act=Math.floor(n/PER),boss=i===PER-1,k=n/(LAST-1),w=g.wheel={n,act,boss,r:boss?1.75:mix(1.55,1.25,rnd()*.6+k*.4),kind:Math.floor(rnd()*1e4),plan:PLAN[act][i],speed:mix(1.15,1.9,k)*(boss?.92:1)*(rnd()<.5?-1:1),seed:r(0,6),need:boss?8+Math.min(act,3):Math.round(mix(5.5,9,k)+rnd()*.99),in:0,pins:[],gifts:[]};
    if(n===0){w.need=5;w.speed=1.1}
    const old=n<2?0:Math.min(3,Math.floor(rnd()*2+n/12+.5));for(let j=0;j<old;j++){const a=free(w.pins,.8);if(a!==null)w.pins.push({a,old:true})}
    const stars=n<1?0:rnd()<.75?1+(rnd()<.35?1:0):0;for(let j=0;j<stars;j++){const a=free([...w.pins,...w.gifts],.62);if(a!==null)w.gifts.push({a,k:'star'})}
    if((i===1||i===3)&&g.hearts<3){const a=free([...w.pins,...w.gifts],.62);if(a!==null)w.gifts.push({a,k:'heart'})}
    g.turn=r(0,TAU);g.mode='enter';g.T=0;g.clean=true;say('wheel',{boss,n})}
  g.speedNow=(on=0)=>{const w=g.wheel;return TURN[w.plan](g.T+on,w.speed,w.seed,w.in)};   // on: that many seconds from now
  deal();g.events.length=0;
  function throwIt(){g.air={t:0,gold:g.golden};if(g.golden)g.golden=false;g.wait=.17;g.idle=0;g.told=false;say('throw',{gold:g.air.gold})}
  function lose(why){g.hearts--;g.streak=0;g.clean=false;if(g.hearts<=0){g.phase='over';say('hurt',{why});say('over')}else say('hurt',{why})}
  function arrive(){const w=g.wheel,a=((-g.turn)%TAU+TAU)%TAU,gold=g.air.gold;g.air=null;let hit=null;for(const p of w.pins)if(apart(p.a,a)<HALF/w.r*2&&(!hit||apart(p.a,a)<apart(hit.a,a)))hit=p;
    if(hit&&!gold){g.bounced++;say('bounce',{a});return lose('bounce')}
    if(gold){for(let i=w.pins.length;i--;)if(apart(w.pins[i].a,a)<HALF/w.r*2.2){say('smash',{a:w.pins[i].a,old:w.pins[i].old});w.pins.splice(i,1);g.score+=20}}
    w.pins.push({a,gold,at:g.t});w.in++;g.stuck++;g.streak++;g.longest=Math.max(g.longest,g.streak);g.score+=gold?30:10;say('stick',{a,gold,streak:g.streak});
    for(const s of w.gifts)if(!s.got&&apart(s.a,a)<.3/w.r){s.got=true;if(s.k==='star'){g.stars++;g.score+=25;say('star',{a:s.a})}else{g.hearts=Math.min(3,g.hearts+1);say('heart',{a:s.a})}}
    if(w.in>=w.need){g.mode='break';g.T=0;const p=w.boss?100:20;g.score+=p+(g.clean?10:0);say('break',{boss:w.boss,p:p+(g.clean?10:0),clean:g.clean})}
    else if(g.streak%GOLDEN===0){g.golden=true;say('gold')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;const w=g.wheel;g.wait=Math.max(0,g.wait-dt);
    if(g.mode==='enter'){g.w=g.speedNow();g.turn+=g.w*dt;if(g.T>=.62){g.mode='play';g.T=0}if(I.tap&&g.T>.4)g.queue=true;return}
    if(g.mode==='play'){g.w=g.speedNow();g.turn+=g.w*dt;if(I.tap&&!g.queue&&(g.air||g.wait>0))g.queue=g.wait<.12||!!g.air;else if((I.tap||g.queue)&&!g.air&&g.wait<=0&&w.in<w.need){g.queue=false;throwIt()}
      if(g.air){g.air.t+=dt;if(g.air.t>=FLY)arrive()}
      else{g.idle+=dt;const calm=g.teach&&g.n<1;if(!calm&&g.idle>6&&!g.told){g.told=true;say('hurry')}if(!calm&&g.idle>9){g.idle=0;g.told=false;lose('slow')}}return}
    if(g.mode==='break'){g.queue=false;if(g.T<(w.boss?1.7:.75))return;g.n++;if(g.n>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over');return}
      if(g.n%PER===0){g.mode='curtain';g.T=0;g.act++;const heart=g.hearts<3;if(heart)g.hearts++;say('curtain',{act:g.act,heart})}else deal();return}
    if(g.mode==='curtain'){if(g.T>=2.1)deal()}};
  return g}
