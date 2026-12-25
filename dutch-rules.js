/* The rules of Double Dutch, without any picture: ropes turn, and the student must be in the air each time one passes under the feet.
   turn counts whole turns of the rope: it is under the feet at every whole number, and a second rope is there at every half. */
export const ROUNDS=[
  {n:'Warm up',need:12,a:1.0,b:1.2},{n:'Star jumps',need:18,a:1.2,b:1.4,stars:.3},{n:'Fast and slow',need:22,a:1.1,b:1.5,wave:.24,stars:.15,gold:.12},{n:'Double Dutch',need:32,a:.74,b:.86,two:true},
  {n:'Golden rope',need:26,a:1.45,b:1.75,gold:.24,stars:.1},{n:'Tricky double',need:38,a:.86,b:1.0,two:true,wave:.2},{n:'Speed run',need:34,a:1.68,b:2.02,gold:.12,wave:.12},{n:'The grand finale',need:54,a:.94,b:1.06,two:true,wave:.07}],LAST=ROUNDS.length;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const UP=6.3,DOWN=28,CLEAR=.13,STAR=1.02;
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'ready',score:0,hearts:3,round:0,passed:0,jumps:0,streak:0,longest:0,perfects:0,stars:0,big:0,turn:.5,w:0,y:0,vy:0,air:0,T:0,t:0,events:[],teach,gold:null,star:null,friends:0,next:1};
  const say=(k,o={})=>g.events.push({k,...o}),R=()=>ROUNDS[Math.min(g.round,LAST-1)];g.R=R;
  const step=()=>R().two?.5:1;g.step1=step;
  g.pace=()=>{const r=R(),k=clamp(g.passed/r.need),easy=g.teach&&g.round===0?.88:1;return mix(r.a,r.b,k)*(1+(r.wave||0)*Math.sin(g.passed*.9))*easy};
  // what the coming passes are: a golden pass is two quick ones in one jump; a star hangs up high
  function plan(){const r=R();g.star=null;if(g.gold&&g.gold.left>0)return;g.gold=null;if(g.passed<2||r.need-g.passed<4)return;const c=rnd();if(c<(r.gold||0)&&!g.wasGold){g.gold={at:g.next+step(),left:2};g.wasGold=true;say('gold')}else{g.wasGold=false;if(c>1-(r.stars||0))g.star={got:false}}}
  function trip(){g.hearts--;g.streak=0;g.mode='trip';g.T=0;g.gold=g.star=null;g.air=0;say('trip');if(g.hearts<=0){g.phase='over';say('over')}}
  function pass(){if(g.y<CLEAR)return trip();const mid=Math.abs(g.vy)<2.3,two=g.gold&&g.next>=g.gold.at-.01;g.passed++;g.jumps++;g.next+=step();
    if(two){g.gold.left--;if(g.gold.left===0){g.big++;g.score+=30;g.streak++;say('double',{p:30})}else say('pass',{p:0,two:true})}
    else{g.streak++;if(mid)g.perfects++;const p=(mid?10:5)+Math.min(10,Math.floor(g.streak/10)*2);g.score+=p;say('pass',{p,mid,streak:g.streak})}
    g.longest=Math.max(g.longest,g.streak);if(g.passed>=R().need){g.mode='done';g.T=0;g.gold=g.star=null;g.score+=50;say('round',{r:g.round});return}plan()}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    // jumping: a longer press makes a higher jump
    if(I.tap)g.want=.12;else if(g.want>0)g.want-=dt;
    if(g.y<=0&&g.want>0&&g.mode!=='trip'){g.want=0;g.vy=UP;g.y=.001;g.held=0;g.high=true;say('jump')}
    if(g.y>0){if(!I.hold)g.high=false;const soft=g.high&&g.held<.24;if(soft)g.held+=dt;g.vy-=DOWN*(soft?.42:1)*dt;g.y+=g.vy*dt;g.air+=dt;if(g.star&&!g.star.got&&g.y>STAR){g.star.got=true;g.stars++;g.score+=25;say('star')}if(g.y<=0){g.y=0;g.vy=0;g.air=0;say('land')}}
    if(g.mode==='ready'){g.w=0;g.turn=.5;if(g.T>(g.round?1.1:.9)){g.mode='turn';g.T=0;g.passed||=0;g.next=1;say('go')}return}
    if(g.mode==='turn'){let w=g.pace();if(g.gold&&g.turn>g.gold.at-.45)w=Math.max(w*1.55,2.1);w*=clamp(.62+g.T*.3);g.w+=(w-g.w)*Math.min(1,dt*9);g.turn+=g.w*dt;while(g.turn>=g.next&&g.mode==='turn')pass();return}
    if(g.mode==='trip'){g.w=0;if(g.T>1.15){g.mode='ready';g.T=.5;g.y=g.vy=0}return}
    if(g.mode==='done'){g.w=Math.max(0,g.w-dt*1.2);if(g.w>.02&&Math.abs(((g.turn%1)+1)%1-.5)>.04)g.turn+=Math.max(.45,g.w)*dt;if(g.T<2.3)return;g.round++;g.passed=0;g.wasGold=false;if(g.round>=LAST){g.phase='over';g.won=true;g.round=LAST-1;g.score+=500+100*g.hearts;say('won');say('over');return}
      g.friends=Math.min(LAST-1,g.round);const heart=g.hearts<3&&g.round%2===0;if(heart)g.hearts++;g.mode='ready';g.T=0;say('next',{r:g.round,heart})}};
  // seconds until the rope is under the feet
  g.soon=()=>g.mode==='turn'?(g.next-g.turn)/Math.max(.3,g.w):9;
  return g}
