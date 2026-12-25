/* The rules of Locker Combo, without any picture: a needle runs around a giant lock, and a press must come while it is over the gem. Then it turns back and the next gem appears.
   Angles are in radians and go around the lock; x is the way along the hallway, one locker every WIDE metres. */
export const HALLS=[{n:'The blue hallway'},{n:'The gym hallway'},{n:'The night hallway'},{n:'The ice hallway'},{n:'The golden hallway'}],PER=5,LAST=HALLS.length*PER,WIDE=7.8,BESIDE=2.55,FAST=7;
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const turnTo=(a,b)=>{const d=((b-a)%TAU+TAU)%TAU;return d>Math.PI?d-TAU:d};
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'run',score:0,hearts:3,n:0,hall:0,T:0,t:0,events:[],teach,streak:0,longest:0,perfects:0,opened:0,a:0,dir:1,slow:0,gem:null,left:0,need:0,me:{x:-BESIDE-4.2,v:0}};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  const hard=()=>g.n/(LAST-1),boss=()=>g.n%PER===PER-1;g.boss=boss;g.spot=()=>g.n*WIDE-BESIDE;
  g.speed=()=>mix(2.15,3.7,hard())*(boss()?1+.28*Math.sin(g.t*1.7):1)*(g.slow>0?.6:1)*(g.n===0?.86:1);
  function deal(){const k=hard(),n=g.n,h=Math.floor(n/PER),far=r(mix(1.25,.95,k),mix(3.1,3.6,k));let kind='gem',size=mix(.27,.19,k);const c=rnd();
    if(n>1&&c<.13){kind='gold';size*=.72}else if(n>3&&c<.27&&g.gem?.kind!=='trap'){kind='trap'}else if(n>5&&c<.33&&g.slow<=0)kind='ice';
    g.gem={a:g.a+g.dir*far,kind,size,drift:h>0&&kind==='gem'&&rnd()<mix(.15,.5,k)?r(.3,.75)*(rnd()<.5?-1:1):0,ghost:h===2&&rnd()<.6,born:g.t};say('gem',{kind})}
  function lock(){g.mode='lock';g.T=0;g.need=g.left=boss()?Math.round(mix(8,12,hard())):Math.round(mix(4,8,hard())+rnd()*.99);if(!g.n)g.left=g.need=4;g.a=-Math.PI/2;g.dir=rnd()<.5?1:-1;g.slow=0;deal();say('lock',{boss:boss()})}
  function hurt(why){g.hearts--;g.streak=0;g.mode='jam';g.T=0;say('hurt',{why});if(g.hearts<=0){g.phase='over';say('over')}}
  function hit(d){const G=g.gem,near=Math.abs(d)<=Math.max(.055,G.size*.3);g.streak++;g.longest=Math.max(g.longest,g.streak);let p=G.kind==='gold'?30:10;if(near){g.perfects++;p+=5}p+=Math.min(10,Math.floor(g.streak/5)*2);g.score+=p;g.left--;if(G.kind==='ice')g.slow=4;say('hit',{kind:G.kind,near,p,a:g.a,streak:g.streak});
    if(g.left<=0){g.mode='open';g.T=0;g.opened++;const q=boss()?100:25;g.score+=q;g.gem=null;say('open',{p:q,boss:boss()});return}
    g.dir=-g.dir;deal()}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;const me=g.me;if(g.phase==='over')return;g.slow=Math.max(0,g.slow-dt);
    if(g.mode==='run'){const left=g.spot()-me.x,want=Math.min(FAST,Math.sqrt(Math.max(0,left)*2*13)+.3);me.v+=clamp(want-me.v,-34*dt,15*dt);me.x+=me.v*dt;if(left<.03){me.x=g.spot();me.v=0;lock()}return}
    if(g.mode==='lock'){const G=g.gem;if(g.T<.35)return;g.a+=g.dir*g.speed()*dt;G.a+=G.drift*dt;const d=turnTo(G.a,g.a)*g.dir,on=Math.abs(d)<=G.size+.05;     // d: how far the needle is past the middle of the gem
      if(I.tap){if(G.kind==='trap')return hurt('trap');if(on)return hit(d);return hurt('miss')}
      if(d>G.size+.09&&d<1.2&&(G.near||g.t-G.born>.25)){if(G.kind==='trap'){g.score+=5;say('past');deal();return}if(g.teach&&g.n===0&&g.left>2){G.a+=g.dir*TAU/2.2;return}return hurt('late')}if(d>-.6&&d<0)G.near=true;return}
    if(g.mode==='jam'){if(g.T>.75){g.mode='lock';g.T=.2;g.dir=-g.dir;deal()}return}
    if(g.mode==='open'){if(g.T<(boss()?1.9:1.15))return;g.n++;if(g.n>=LAST){g.phase='over';g.won=true;g.n=LAST;g.score+=500+100*g.hearts;say('won');say('over');return}
      g.mode='run';g.T=0;const h=Math.floor(g.n/PER);if(h>g.hall){g.hall=h;const heart=g.hearts<3;if(heart)g.hearts++;say('hall',{h,heart})}}};
  return g}
