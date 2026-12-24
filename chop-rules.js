/* The rules of Tower Chop, without any picture: the student stands left (-1) or right (1) of a tower and knocks out the lowest block; everything above drops down by one.
   Some blocks have a branch on one side. Whoever stands below a branch when it comes down gets bonked. An animal sits on top and wants to come down. */
export const TOWERS=[{n:'The bamboo garden',pet:'panda',len:55},{n:'The library',pet:'cat',len:70},{n:'The ice field',pet:'penguin',len:85},{n:'The jungle temple',pet:'monkey',len:100},{n:'Candy land',pet:'dragon',len:115}],GAP=9,SHOW=1.9;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'chop',score:0,hearts:3,k:0,side:-1,time:1,blocks:[],gone:0,hits:0,row:0,longest:0,saved:0,gold:0,T:0,t:0,started:false,events:[],teach},say=(k,o={})=>g.events.push({k,...o});
  // a block: arm -1, 0 or 1; hard: how many hits it needs; gold: extra points
  function tower(k){const l=[],n=TOWERS[k].len,p=mix(.42,.66,k/4);let last=0,run=0;for(let i=0;i<n;i++){let arm=0;if(i>2&&i<n-1&&rnd()<p){arm=rnd()<(last&&run<3?.5:.5)?-1:1;if(run>=3)arm=-last;
        // never a branch on the other side right after one: there must be time to change sides
        if(l[i-1].arm&&l[i-1].arm!==arm)arm=0}if(arm){run=arm===last?run+1:1;last=arm}l.push({id:k*1000+i,arm,hard:k>1&&!arm&&i>4&&rnd()<.07+.02*k?2:1,gold:i>3&&rnd()<.06})}g.blocks=l;g.gone=0}
  tower(0);g.drain=()=>[.075,.106,.142,.18,.226][g.k]*(g.teach&&g.k===0?.8:1);g.hot=()=>g.row>=30;
  function hurt(why){g.hearts--;g.row=0;g.T=0;g.time=Math.max(g.time,.55);g.mode='ouch';say('hurt',{why,side:g.side});if(g.hearts<=0){g.phase='over';say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    if(g.mode==='ouch'){if(g.T>.75){g.mode='chop';g.T=0;say('back')}return}
    if(g.mode==='save'){if(g.T>SHOW){g.k++;if(g.k>=TOWERS.length){g.k=TOWERS.length-1;g.phase='over';g.won=true;g.score+=300+100*g.hearts;say('won');say('over');return}g.mode='walk';g.T=0;g.side=-1;tower(g.k);say('walk')}return}
    if(g.mode==='walk'){if(g.T>1.8){g.mode='chop';g.T=0;g.time=1;g.started=false;say('tower')}return}
    if(g.started){g.time-=g.drain()*dt;if(g.time<=0){g.time=.6;hurt('time');return}}else if(g.T>7)g.started=true;
    if(!I.tap)return;g.started=true;const d=I.side||g.side,moved=d!==g.side,b=g.blocks[0];g.side=d;
    if(b.arm===d){b.arm=0;say('chop',{block:b,moved,bonk:true});return hurt('branch')}
    g.hits++;g.time=Math.min(1,g.time+mix(.05,.044,g.k/4));if(--b.hard>0){say('crack',{side:d,moved});return}
    g.blocks.shift();g.gone++;g.row++;g.longest=Math.max(g.longest,g.row);const n=(g.hot()?4:2)+(b.gold?15:0);if(b.gold)g.gold++;g.score+=n;say('chop',{block:b,side:d,moved,row:g.row,n});if(g.row===30)say('hot');
    const q=g.blocks[0];if(!q){g.saved++;const bonus=100+Math.round(g.time*50);g.score+=bonus;const heart=g.k<2&&g.hearts<3;if(heart)g.hearts++;g.mode='save';g.T=0;say('save',{bonus,heart});return}
    if(q.arm===d){q.arm=0;hurt('branch')}};
  return g}
