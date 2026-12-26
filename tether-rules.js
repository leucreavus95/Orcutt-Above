/* What happens in Tetherball Club: a ball on a rope goes round a pole. You push it one way, the other one pushes it back; whoever winds the rope up wins. Nothing here draws; tether3d.js does.
   G.a: how far the rope is wound, in turns. Above 0 it is wound your way. You stand at the near end (angle 0), they at the far one (half a turn). */
export const HEARTS=3,TURNS=4,LIMIT=60,EARLY=.42,LOWY=.98,HIGHY=1.72,REACH=1.6;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const POWERS={
  hands:{n:'Big hands',d:'Your hits may come clearly earlier or later.'},
  thunder:{n:'Thunder hit',d:'A perfect hit makes the ball much faster.'},
  soap:{n:'Soapy ball',d:'The ball is slippery, so they miss it more often.'},
  post:{n:'Taller pole',d:'They need one turn more to win.'},
  head:{n:'Head start',d:'Every match begins with one turn wound your way.'},
  calm:{n:'Calm eyes',d:'When the ball comes at you, it slows down a little.'}};
export const FOES=[
  {n:'Lazy Larry',s:'He is still eating his sandwich',back:0.56,push:0.45,v:0.56},
  {n:'Twirly Tess',s:'She likes the ball up high',back:0.76,push:0.68,v:0.7,high:.7},
  {n:'Quick Quinn',s:'He hits before you blink',back:0.9,push:0.86,v:0.86},
  {n:'Tall Tamika',s:'She reaches everything',back:0.96,push:0.95,v:1,tall:1.12},
  {n:'Coach Pole',s:'He put this pole here himself',back:0.99,push:0.985,v:1.14,tall:1.18}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],a:0,dir:1,v:.5,high:0,y:LOWY,left:LIMIT,t:0,wait:0,row:0,stats:{won:0,hits:0,perfect:0,best:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),has=k=>G.powers.has(k);
  const man=(i,tall=1)=>({i,x:0,y:0,z:i?-2.12:2.12,vx:0,vz:0,tall,face:i?0:Math.PI,hit:-1,up:0,cool:0,jump:-1,plan:null,rides:false});
  G.win=()=>.092-G.round*.016+(has('hands')?.045:0);G.need=()=>TURNS+(has('post')?1:0);
  // when the ball passes somebody: seconds until then (below 0: seconds since the last time)
  G.until=i=>{const at=i?.5:0,s=G.dir*G.v,u=G.a-at,f=u-Math.floor(u);const next=(G.dir>0?1-f:f)/G.v,last=(G.dir>0?f:1-f)/G.v;return last<next&&last<.2?-last:next};
  const fresh=()=>{G.high=R()<(G.foe.high??.45)?1:0};
  function match(){G.foe=FOES[G.round];G.men=[man(0),man(1,G.foe.tall||1)];G.a=(has('head')?1:0)+.25;G.dir=-1;G.v=.42;G.left=LIMIT;G.row=0;G.y=LOWY;G.high=0;G.done=[0,0];G.phase='intro';G.wait=2.4;ev('match',{f:G.foe})}
  G.start=match;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  function finish(won){let n=0;if(won){n=120+G.round*40+Math.round(G.left*2);G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1}else G.hearts--;G.phase='done';G.wait=2.9;G.res=won?'won':'lost';ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  function strike(m,best){const s=m.i?-1:1,back=G.dir!==s;const top=(m.i?G.foe.v:.62)*(best?1.2:1)*(best&&!m.i&&has('thunder')?1.25:1);G.v=clamp(back?Math.max(top,G.v*.86):G.v+(best?.15:.09),.42,1.32);if(back){const at=m.i?.5:0;/* it turns round exactly in front of the hand */G.a=Math.round(G.a-at)+at}G.dir=s;m.did=G.t;fresh();if(!m.i){G.row++;G.stats.hits++;G.stats.best=Math.max(G.stats.best,G.row);if(best)G.stats.perfect++;const n=best?15:8;G.score+=n;ev('hit',{m,best,n,back,row:G.row})}else ev('hit',{m,best,back});G.men[1].plan=null}
  function swing(m,up){m.hit=0;m.up=up;m.cool=.34;if(up)m.jump=0;ev('swing',{m,up})}
  G.step=(dt,I={})=>{G.t+=dt;for(const m of G.men){m.cool=Math.max(0,m.cool-dt);if(m.hit>=0){m.hit+=dt;if(m.hit>.5)m.hit=-1}if(m.jump>=0){m.jump+=dt;const T=.5;if(m.jump>=T){m.jump=-1;m.y=0}else m.y=4*.2*(m.jump/T)*(1-m.jump/T)}}
    if(G.phase==='intro'){G.wait-=dt;if(G.wait<=0){G.phase='play';ev('go')}return}
    if(G.phase==='pick'||G.phase==='over')return;
    if(G.phase==='done'){G.wait-=dt;const e=(G.res==='won'?1:-1)*(TURNS+1.6);if(Math.abs(G.a)<Math.abs(e)&&G.wait>.4)G.a+=Math.sign(e)*dt*2.2;if(G.wait<=0){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else match()}return}
    G.left-=dt;const near=G.until(0),slow=has('calm')&&near<.4&&near>0?.8:1;G.v+=(.4-G.v)*dt*.05;G.a+=G.dir*G.v*slow*dt;G.y+=((G.high?HIGHY:LOWY)-G.y)*(1-Math.exp(-dt*9));
    // you: one button for low balls, one for high ones
    const me=G.men[0],k=I.hit||{};if((k.low||k.high)&&!me.cool){const up=k.high?1:0,d=G.until(0),ok=Math.abs(d)<G.win()&&G.t-(me.did??-9)>.25;swing(me,up);if(ok&&up===G.high){strike(me,Math.abs(d)<.042)}else{G.row=0;ev('miss',{why:ok?up?'low':'high':d>0&&d<EARLY?'early':'late'});me.cool=.42}}
    // the other one decides once for every pass
    const m=G.men[1],d=G.until(1);if(d>0&&d<.3&&!m.plan&&G.t-(m.did??-9)>.3){const back=G.dir>0,p=(back?G.foe.back:G.foe.push)-Math.max(0,G.v-.7)*.34-(has('soap')?.09:0);m.plan={go:R()<p,at:.01+R()*.03,seen:G.dir}}
    if(m.plan&&m.plan.go&&d<=m.plan.at+.0&&!m.plan.ok){m.plan.ok=true;swing(m,G.high);strike(m,R()<.25+G.round*.08);m.plan=null}else if(m.plan&&!m.plan.go&&d<.03&&!m.plan.ok){m.plan.ok=true;if(G.dir>0){swing(m,1-G.high);ev('foemiss',{m})}}if(m.plan&&d>.35)m.plan=null;
    if(G.a>=G.need()-(G.need()-TURNS))finish(true);else if(G.a<=-G.need())finish(false);else if(G.left<=0){G.left=0;ev('time',{won:G.a>0});finish(G.a>0)}};
  return G}
export const SKILL={first:{err:.1,wrong:.24,skip:.2},beginner:{err:.072,wrong:.13,skip:.1},middle:{err:.05,wrong:.06,skip:.04},good:{err:.028,wrong:.02,skip:.01}};
export function bot(k,R=Math.random){let set=false,at=0,skip=false,wrong=false;return G=>{const r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play')return r;const d=G.until(0);if(d>.3||d<-.15)set=false;if(d<=.3&&d>.1&&!set){set=true;at=(R()+R()+R()-1.5)*1.6*k.err;skip=R()<k.skip;wrong=R()<k.wrong}if(set&&!skip&&d<=at+.008){set=false;skip=true;const h=wrong?1-G.high:G.high;r.hit[h?'high':'low']=1}return r}}
