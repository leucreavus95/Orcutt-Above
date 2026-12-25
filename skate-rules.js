/* What happens in Half-Pipe Heroes: rolling up and down the pipe, jumping off the edge, turning in the air, landing, points and contests. Nothing here draws; skate3d.js does.
   Metres and seconds. The pipe is seen from the side: x to the right, y up. Flat in the middle (FLAT to each side), then a quarter circle of radius RAD up to a vertical edge. */
export const FLAT=2.3,RAD=3.3,EDGE=FLAT+RAD,ARC=RAD*Math.PI/2,LIP=FLAT+ARC,MID=.85,GRAV=11.5,HEARTS=3,VMAX=10.4,VMIN=4.6,TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const POWERS={
  rocket:{n:'Rocket board',d:'A rocket under your board pushes you at the bottom of the pipe.'},
  moon:{n:'Moon air',d:'You fall more slowly, so there is time for one more turn.'},
  sticky:{n:'Sticky shoes',d:'You stay on the board, even when you land crooked.'},
  magnet:{n:'Letter magnet',d:'Letters fly to you from far away.'},
  flame:{n:'Hot wheels',d:'After a clean landing your wheels burn. The next trick counts double.'},
  helmet:{n:'Bouncy helmet',d:'The first fall in every run does not hurt. You bounce right back up.'}};
export const FOES=[
  {n:'Lunchbox Lou',s:'He just got his first board',need:200,time:36},
  {n:'Spinner Priya',s:'She spins until she is dizzy',need:700,time:38},
  {n:'Max Air',s:'He waves from above the edge',need:1200,time:40},
  {n:'Double Bea',s:'One flip is never enough',need:1900,time:42},
  {n:'Omar the Legend',s:'His name is on the ramp',need:2600,time:44},
  {n:'Coach Wheels',s:'She built this pipe',need:3900,time:46}];
// where the board is at s (0 = middle, + = right), and which way is up for the skater there
export function pipe(s){const a=Math.abs(s),d=Math.sign(s)||1;if(a<=FLAT)return{x:s,y:0,up:0};const k=(a-FLAT)/RAD;return{x:d*(FLAT+Math.sin(k)*RAD),y:RAD-Math.cos(k)*RAD,up:d*k}}
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],t:0,wait:0,left:40,run:0,combo:0,last:'',letters:[],stats:{won:0,tricks:0,best:0,falls:0,words:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k);
  G.me={s:0,v:0,x:0,y:0,up:0,air:false,side:1,vy:0,T:0,at:0,turn:0,spin:0,wt:0,ws:0,grab:0,hold:false,crouch:0,press:9,down:0,flame:false,safe:true,vx:0,vz:0,z:0};
  G.me.rides=true;G.men=[G.me];const M=G.me,grav=()=>GRAV*(has('moon')?.72:1);
  function letters(){const side=R()<.5?-1:1;G.letters='SKATE'.split('').map((c,i)=>({c,side:i%2?side:-side,h:[.9,1.4,1.9,2.5,3.1][i]+rr(-.15,.15)+Math.min(1,G.round*.12),got:false}))}
  function run(){G.foe=FOES[G.round];G.left=G.foe.time;G.run=0;G.combo=0;G.recent=[];letters();Object.assign(M,{s:-LIP+.05,v:0,air:false,turn:0,spin:0,wt:0,ws:0,grab:0,hold:false,press:9,down:0,flame:false,helmet:has('helmet'),crouch:0});place();G.phase='intro';G.wait=2.3;ev('match',{f:G.foe})}
  function place(){const p=pipe(M.s);M.x=p.x;M.y=p.y;M.up=p.up}
  G.start=run;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});run()};
  function leave(side){const q=M.press<.1?'perfect':M.press<.24?'good':'';let v=Math.abs(M.v);v=q==='perfect'?v+1.25:q?v+.55:v*.95;v=clamp(v,VMIN,VMAX);M.air=true;M.side=side;M.vy=v;M.T=2*v/grav();M.at=0;M.turn=M.spin=M.wt=M.ws=M.grab=0;M.hold=false;M.late=!q;M.fresh=M.press<.24;M.press=9;M.top=0;ev('jump',{q,h:v*v/2/grav(),side})}
  /* what the turns are called */
  function name(f,s,g){const F=Math.abs(f),S=Math.abs(s)*180,p=[];if(F)p.push((F>1?['','','Double ','Triple ','Quad '][Math.min(4,F)]:'')+(f*M.side>0?'Backflip':'Frontflip'));if(S)p.push(S);if(g>.25)p.push('Grab');return p.join(' ')||'Air'}
  function land(){const f=Math.round(M.turn/TAU),s=Math.round(M.spin/Math.PI),e=Math.abs(M.turn-f*TAU)*57.3,e2=Math.abs(M.spin-s*Math.PI)*57.3,tol=has('sticky')?1.7:1,bad=e>32*tol||e2>42*tol||M.hold&&M.grab>.3&&!has('sticky'),clean=!bad&&e<13*tol&&e2<18*tol&&!M.hold;M.air=false;M.s=M.side*(LIP-.02);M.v=-M.side*M.vyIn;M.turn=M.spin=0;M.wt=M.ws=0;place();
    if(bad){if(M.helmet){M.helmet=false;ev('bounce');G.combo=0;M.v*=.8;return}M.down=1.7;M.v*=.45;G.combo=0;M.flame=false;G.stats.falls++;ev('fall',{side:M.side});return}
    const n=name(f,s,M.grab),same=n!=='Air'&&G.recent.includes(n);let p=Math.abs(f)*(70+Math.abs(f)*30)+Math.abs(s)*(24+Math.abs(s)*4)+M.grab*70+M.top*8;if(f&&s)p*=1.25;if(same)p*=.4;p*=clean?1.4:.75;G.combo=clean&&n!=='Air'?Math.min(8,G.combo+1):n==='Air'?G.combo:0;const x=1+Math.max(0,G.combo-1)*.25;p*=x;const hot=M.flame;if(hot)p*=2;M.flame=has('flame')&&clean&&n!=='Air';G.recent=[n,...G.recent].slice(0,3);p=Math.round(p/50)*5;add(p);G.stats.tricks+=n!=='Air';if(p>G.stats.best){G.stats.best=p;G.bestName=n}M.hold=false;
    if(!clean)M.v*=.92;ev('land',{n,p,clean,same,x,hot,side:M.side,f,s})}
  function add(p){const was=G.run>=G.foe.need;G.run+=p;G.score+=p;if(!was&&G.run>=G.foe.need)ev('enough')}
  function finish(){const won=G.run>=G.foe.need;let n=0;if(won){n=100+G.round*50;G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1}else G.hearts--;G.phase='done';G.wait=2.6;G.res=won?'won':'lost';ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  function roll(dt,push){const a=Math.abs(M.s),k=a>FLAT?Math.sin((a-FLAT)/RAD)*Math.sign(M.s):0;M.v-=GRAV*k*dt;M.v*=1-.035*dt;if(push&&has('rocket')&&a<FLAT&&M.down<=0&&Math.abs(M.v)>.5)M.v+=Math.sign(M.v)*4.2*dt;M.s+=M.v*dt}
  G.step=(dt,I={})=>{G.t+=dt;const hit=I.hit&&I.hit.act,on=I.on&&I.on.act;
    if(G.phase==='intro'){G.wait-=dt;if(G.wait<=0){G.phase='play';M.v=2.4;ev('go')}return}
    if(G.phase==='done'){G.wait-=dt;if(!M.air){roll(dt);M.v*=1-dt*.9;if(Math.abs(M.s)>LIP-.05){M.s=Math.sign(M.s)*(LIP-.05);M.v=-M.v*.5}place()}if(G.wait<=0){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else run()}return}
    if(G.phase!=='play')return;
    G.left=Math.max(0,G.left-dt);M.press=hit?0:M.press+dt;
    if(M.air){M.at+=dt;const g=grav();M.vyNow=M.vy-g*M.at;const h=M.vy*M.at-g*M.at*M.at/2;M.top=Math.max(M.top,h);
      if(hit&&M.late&&M.at<.09){M.late=false;M.vy=Math.min(VMAX,M.vy+.55);M.T=2*M.vy/g;ev('pop')}
      // turning: let go, and the skater straightens out by itself if the next good angle is near
      const mx=I.mx||0,mz=I.mz||0,W=7.4,S=9.2;if(Math.abs(mx)>.35)M.wt+=(-Math.sign(mx)*W-M.wt)*(1-Math.exp(-dt*9));else{const e=Math.round(M.turn/TAU+M.wt*.02)*TAU-M.turn;M.wt+=(clamp(e*7,-2.3,2.3)-M.wt)*(1-Math.exp(-dt*12))}
      if(Math.abs(mz)>.35)M.ws+=(-Math.sign(mz)*S-M.ws)*(1-Math.exp(-dt*9));else{const e=Math.round(M.spin/Math.PI+M.ws*.02)*Math.PI-M.spin;M.ws+=(clamp(e*7,-2.6,2.6)-M.ws)*(1-Math.exp(-dt*12))}
      M.turn+=M.wt*dt;M.spin+=M.ws*dt;if(!on)M.fresh=false;M.hold=!!on&&!M.fresh&&M.at>.12;if(M.hold)M.grab+=dt;
      M.y=RAD+h;M.x=M.side*EDGE;M.up=M.side*Math.PI/2;
      for(const l of G.letters)if(!l.got&&l.side===M.side&&Math.abs(h-l.h)<(has('magnet')?1.6:.42)){l.got=true;const all=G.letters.every(q=>q.got);const n=all?60:5;add(n);ev('letter',{l,n,all});if(all){G.stats.words++;letters()}break}
      if(M.at>=M.T){M.vyIn=M.vy;land()}
      return}
    if(M.down>0){M.down-=dt;M.v*=1-dt*.8}
    const was=M.s;roll(dt,true);
    if(G.left<=0&&Math.abs(M.s)<FLAT+.6){finish();place();return}
    if(Math.abs(M.s)>=LIP){const side=Math.sign(M.s);if(M.down>0){M.s=side*(LIP-.02);M.v=-M.v*.6}else if(G.left<=0){M.s=side*(LIP-.02);M.v=-Math.abs(M.v)*.7*side}else leave(side)}
    // never stuck: somebody who is too slow for the edge gets a push at the bottom
    if(Math.abs(M.s)<FLAT&&M.down<=0){const e=Math.sqrt(2*GRAV*RAD)+VMIN*.62;if(Math.abs(M.v)<e)M.v+=(Math.sign(M.v)||1)*Math.min(e-Math.abs(M.v),9*dt)}
    place()};
  return G}
export const SKILL={first:{time:.45,err:.34,plan:.62,grab:.1},beginner:{time:.65,err:.23,plan:.74,grab:.3},middle:{time:.85,err:.14,plan:.86,grab:.6},good:{time:1,err:.06,plan:.95,grab:.9}};
// a player for the tests: jumps near the edge, plans turns that fit in the air time and lets go with a small mistake
export function bot(k,R=Math.random){let was=false,plan=null,want=0;return G=>{const m=G.me,r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play')return r;
  if(!m.air){plan=null;const left=(LIP-Math.abs(m.s))/Math.max(1,Math.abs(m.v));if(m.v*m.s>0&&left<.3){if(!was){was=true;want=R()<k.time?.05+Math.abs(R()-.5)*k.err*1.6:-1}if(want>0&&left<want){r.hit.act=1;want=-1}}else was=false;return r}
  if(!plan){const T=m.T*k.plan-.12,flips=Math.max(0,Math.floor((T-.12)/.87)),dir=R()<.5?-1:1;const spin=Math.max(0,Math.floor((T-.1)/.37));const mode=R();plan={dir,ds:R()<.5?-1:1,f:mode<.65?flips:0,s:mode<.35||mode>=.65?spin:0,ef:(R()-.5)*k.err*2,es:(R()-.5)*k.err*2,g:R()<k.grab};if(!plan.f&&!plan.s)plan.s=T>.4?1:0}
  if(plan.f&&Math.abs(m.turn)<plan.f*TAU-1.05+plan.ef*6)r.mx=plan.dir;if(plan.s&&Math.abs(m.spin)<plan.s*Math.PI-1.1+plan.es*6)r.mz=plan.ds;if(plan.g&&m.at>.15&&m.at<m.T*.78)r.on.act=1;return r}}
