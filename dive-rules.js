/* The rules of High Dive, without any picture: the student jumps from a high place into the water. While the button is held they roll up and spin fast; let go, and they stretch out and turn slowly.
   Straight into the water, hands or feet first, is a good dive. x and y are the middle of the body in metres (y 0 is the water); ang counts turns, 0 is standing upright. */
export const PLACES=[{n:'The big pool'},{n:'The tree house lake'},{n:'The pirate harbor'},{n:'The lighthouse'},{n:'The moon pool'}],PER=5,LAST=PLACES.length*PER,MID=1.12,PULL=11.5,SPIN=1.32,SLOW=.15,GO=2.5;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const ringAt=(d,t)=>d.x+Math.sin(t*d.v+d.p)*d.r;
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'ready',score:0,hearts:3,place:0,n:0,x:0,y:0,vx:0,vy:0,ang:0,tuck:false,T:0,t:0,row:0,longest:0,dives:0,flops:0,perfects:0,flips:0,total:0,events:[],teach,cards:null},say=(k,o={})=>g.events.push({k,...o});
  // one dive: how high, how many flips the judges want to see, and where the swim ring floats
  function plan(n){const k=n/(LAST-1),h=mix(5.6,13.2,k)+rnd()*1.6-.6,moon=n>=PER*4,pull=moon?8.2:PULL,spin=mix(SPIN,1.62,k),up=5.4+rnd()*1.2,air=(up+Math.sqrt(up*up+2*pull*(h+MID-.9)))/pull,most=Math.floor((air-.12)*spin*2)/2,go=Math.min(GO,4.9/air),wish=clamp(Math.floor((air*spin*mix(.6,.84,k)-.12)*2)/2,1,most);return{h,pull,up,air,wish,most,spin,go,ring:{x:go*air,r:mix(.7,1.9,k)*(.8+rnd()*.4),v:mix(.9,1.7,k)*(.85+rnd()*.3),p:rnd()*6}}}
  function ready(){g.d=plan(g.n);g.mode='ready';g.T=0;g.x=0;g.y=g.d.h+MID;g.vx=g.vy=0;g.ang=0;g.tuck=false;g.cards=null;g.last=null;say('ready',{wish:g.d.wish})}
  // how far from straight, in turns: 0 to a quarter
  g.off=()=>{const a=g.ang*2;return Math.abs(a-Math.round(a))/2};g.straight=()=>Math.round(g.ang*2)/2;
  function splash(){const off=g.off(),flips=g.straight(),ring=Math.abs(g.x-ringAt(g.d.ring,g.t))<.8,flop=off>mix(.135,.064,g.n/(LAST-1)),less=flips<g.d.wish;let q=flop?0:off<.038?10:off<.07?8.6:6.6;if(less)q=Math.min(q,5);const perfect=!flop&&!less&&off<.038;
    g.cards=[0,1,2].map(()=>flop?Math.floor(rnd()*2):clamp(Math.round(q+(perfect?0:(rnd()-.5)*1.8)),2,perfect?10:9));const sum=g.cards.reduce((a,b)=>a+b),n=flop?0:Math.round(sum*Math.max(1,flips))+(ring?25:0);g.total=n;g.dives++;g.mode='wet';g.T=0;
    const free=flop&&!g.flops;if(flop){g.row=0;g.flops++;if(!free)g.hearts--}else{if(perfect){g.row++;g.perfects++;g.longest=Math.max(g.longest,g.row)}else g.row=0;g.flips+=flips;g.score+=n+(perfect&&g.row>1?10*g.row:0)}
    g.last={off,flips,ring:ring&&!flop,flop,free,less,perfect,n,row:g.row};say('splash',g.last);if(g.hearts<=0){g.phase='over';say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    if(g.mode==='ready'){if(I.tap&&g.T>.12||g.T>12){g.mode='air';g.T=0;g.vx=g.d.go;g.vy=g.d.up;g.tuck=I.hold||I.tap;say('jump')}return}
    if(g.mode==='air'){const now=I.hold||I.tap;if(now!==g.tuck){g.tuck=now;say(now?'tuck':'open')}const a=g.ang;g.ang+=(g.tuck&&g.T>.1?g.d.spin:SLOW)*dt;if(Math.floor(g.ang)>Math.floor(a))say('turn',{n:Math.floor(g.ang)});
      g.vy-=g.d.pull*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.y<.9)splash();return}
    if(g.T>2.15){g.n++;if(g.n>=LAST){g.phase='over';g.won=true;g.score+=300+100*g.hearts;say('won');say('over');return}
      const m=Math.floor(g.n/PER);if(m>g.place){g.place=m;g.score+=50;const heart=m<4&&g.hearts<3;if(heart)g.hearts++;ready();say('place',{m,heart})}else ready()}};
  ready();return g}
