/* What happens in Splash Tug: a rope over a paddling pool, a marker that swings, pulls on time, big heaves of the others and who falls in. Nothing here draws; tug3d.js does.
   G.pos: where the middle of the rope is, -1 (they are in the pool) to 1 (you are). Your team stands on the left. */
export const HEARTS=3,SHIFT=1.55,FIRST=2.8,LIMIT=40,GAP=.98,WARN=.62,FLY=.5,BACK=-.26,HEAVE=1.35;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const POWERS={
  chalk:{n:'Magic chalk',d:'Dry hands! The green zone is much wider.'},
  spikes:{n:'Spiked shoes',d:'When you hold on, their big heave does nothing at all.'},
  buddy:{n:'One more friend',d:'A fourth classmate grabs the rope and pulls with you.'},
  peel:{n:'Banana peels',d:'Now and then one of them slips, and the rope is yours.'},
  drum:{n:'Drummer',d:'A steady beat makes the marker swing more slowly.'},
  snack:{n:'Power snack',d:'With your heels at the edge of the pool, you pull twice as hard.'}};
export const FOES=[
  {n:'The Snack Pack',s:'They pull with one hand and eat with the other',men:3,pull:0.02,beat:1.8,zone:0.38,heave:0.3,every:[7,9]},
  {n:'The Book Club',s:'They know everything about ropes',men:3,pull:0.042,beat:1.7,zone:0.36,heave:0.34,every:[6,8]},
  {n:'The Track Team',s:'Strong legs, quick feet',men:3,pull:0.065,beat:1.58,zone:0.34,heave:0.38,every:[5,7]},
  {n:'The Band',s:'They pull on the beat',men:4,pull:0.088,beat:1.48,zone:0.32,heave:0.42,every:[4.5,6.5]},
  {n:'The Eighth Graders',s:'A head taller than you',men:4,pull:0.106,beat:1.38,zone:0.305,heave:0.46,every:[4,6],tall:1.14},
  {n:'The Teachers',s:'They have done this for years',men:4,pull:0.125,beat:1.3,zone:0.29,heave:0.5,every:[3.6,5.4],tall:1.24}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],pos:0,v:0,mark:0,ph:0,zone:.3,wide:.3,surge:0,next:6,hold:false,cool:0,row:0,left:0,slip:0,t:0,wait:0,tug:[0,0],stats:{won:0,pulls:0,perfect:0,best:0,held:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k);
  const man=(i,side,n,tall=1)=>({i,side,n,x:0,y:0,z:0,vx:0,vz:0,tall,face:side?-Math.PI/2:Math.PI/2,wet:-1,dx:0});
  function zone(){G.wide=G.foe.zone*(has('chalk')?1.45:1);const s=G.zone>0?-1:1;G.zone=s*rr(.12,.78-G.wide/2)}
  function match(){G.foe=FOES[G.round];G.pos=0;G.v=0;G.ph=0;G.row=0;G.cool=0;G.surge=0;G.slip=0;G.hold=false;G.left=0;G.next=rr(...G.foe.every);G.trip=rr(5,8);G.zone=.4;zone();G.men=[];const us=has('buddy')?4:3;for(let n=0;n<4;n++)G.men.push(man(n,0,n));for(let n=0;n<4;n++)G.men.push(man(4+n,1,n,G.foe.tall||1));G.me=G.men[0];for(const m of G.men){m.on=m.side?m.n<G.foe.men:m.n<us;m.x=spot(m);m.z=BACK}G.end=0;G.phase='intro';G.wait=2.4;ev('match',{f:G.foe})}
  const spot=m=>(m.side?1:-1)*(FIRST+m.n*GAP*(m.side?(m.tall-1)*.5+1:1))+G.shift();
  G.shift=()=>G.pos*SHIFT;
  G.start=match;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  function finish(w){const won=w===0;let n=0;if(won){n=120+G.round*30+Math.max(0,Math.round((30-G.left)*3));G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1}else G.hearts--;G.phase='done';G.wait=2.9;G.res=won?'won':'lost';for(const m of G.men)if(m.on&&(m.side===1)===won&&m.n<2)m.wet=m.n*-.22;ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  G.step=(dt,I={})=>{G.t+=dt;const hit=I.hit&&I.hit.act,on=!!(I.on&&I.on.act);G.tug=G.tug.map(v=>Math.max(0,v-dt*3.2));
    if(G.phase==='intro'){G.wait-=dt;if(G.wait<=0){G.phase='play';ev('go')}return}
    if(G.phase==='pick'||G.phase==='over')return;
    if(G.phase==='done'){G.wait-=dt;for(const m of G.men)if(m.on){m.vx=0;if(m.n<2&&m.side===(G.res==='won'?1:0)){const w=m.wet;m.wet+=dt;if(w<0&&m.wet>=0)ev('fly',{m});if(w<FLY&&m.wet>=FLY)ev('splash',{m});if(m.wet>=0){const k=clamp(m.wet/FLY);m.px??=m.x;m.pz??=m.z;m.x=m.px+((m.side?.1:-.1)-m.px)*k;m.z=m.pz+((m.n?-.62:.5)-m.pz)*k;m.y=Math.sin(k*Math.PI)*.62}}}
      if(G.wait<=0){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else match()}return}
    G.left+=dt;if(G.left>=LIMIT&&!G.end){G.end=G.pos<=0?-1:1;G.warned=false;G.surge=0;ev('time',{won:G.end<0})}
    if(G.end){G.v+=G.end*dt*4;G.pos+=G.v*dt;for(const m of G.men)if(m.on){const x=spot(m);m.vx=(x-m.x)/dt;m.x=x}if(G.pos*G.end>=1)finish(G.end<0?0:1);return}
    G.cool=Math.max(0,G.cool-dt);
    // the marker swings from side to side
    const beat=G.foe.beat*(has('drum')?1.28:1);G.ph+=dt/beat*Math.PI*2;const was=G.mark;G.mark=Math.sin(G.ph);
    // a big heave: first a warning, then they pull. Holding the button keeps the heels in the ground
    G.next-=dt;if(G.next<=WARN&&!G.surge&&!G.warned){G.warned=true;ev('warn')}if(G.next<=0&&!G.surge){G.surge=HEAVE;G.kept=0;ev('heave')}
    const danger=G.warned;G.hold=on&&danger;
    if(G.surge){G.surge-=dt;if(G.hold)G.kept+=dt;if(G.surge<=0){G.surge=0;G.warned=false;G.next=rr(...G.foe.every);if(G.kept>HEAVE*.7){G.score+=20;G.stats.held++;ev('held',{n:20})}zone()}}
    if(has('peel')){G.trip-=dt;if(G.trip<=0){G.trip=rr(6,9);G.slip=1.1;ev('trip',{m:G.men[4+Math.floor(R()*G.foe.men)]})}}G.slip=Math.max(0,G.slip-dt);
    if(hit&&!danger&&!G.cool){const d=Math.abs(G.mark-G.zone),h=G.wide/2;if(d<h+.02){const best=d<h*.38;G.row++;G.stats.pulls++;if(best)G.stats.perfect++;G.stats.best=Math.max(G.stats.best,G.row);const n=best?15:8;G.score+=n;G.v-=(best?.32:.23)*(1+Math.min(8,G.row)*.04)*(has('buddy')?1.2:1)*(has('snack')&&G.pos>.45?1.7:1);G.tug[0]=1;G.cool=.12;ev('pull',{best,n,row:G.row});zone()}else{G.row=0;G.v+=.11;G.cool=.42;ev('miss')}}
    let f=G.foe.pull*(1+Math.min(1,G.left/45)*.7);if(G.slip)f*=-.4;if(G.surge){f+=G.foe.heave*(G.hold?(has('spikes')?-.35:.13):1);G.tug[1]=1}
    G.v+=f*dt*2.6;G.v*=Math.exp(-dt*2.6);G.pos+=G.v*dt;
    for(const m of G.men)if(m.on){const x=spot(m);m.vx=(x-m.x)/dt;m.x=x}
    if(G.pos<=-1)finish(0);else if(G.pos>=1)finish(1)};
  return G}
export const SKILL={first:{err:.13,see:.55,skip:.4},beginner:{err:.085,see:.42,skip:.22},middle:{err:.055,see:.3,skip:.1},good:{err:.03,see:.22,skip:.02}};
// a player for the tests: presses when the marker comes to the zone, a little early or late, and holds on when a heave comes
export function bot(k,R=Math.random){let warn=0,key=null,off=0,skip=false,rest=0;return G=>{const r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='play'||G.end)return r;rest-=1/60;if(G.warned){warn+=1/60;if(warn>k.see)r.on.act=1;return r}warn=0;
  const beat=G.foe.beat*(G.powers.has('drum')?1.28:1),w=Math.PI*2/beat;if(key!==G.zone){key=G.zone;off=(R()+R()+R()-1.5)*1.15*k.err;skip=R()<k.skip;rest=.12}
  const now=Math.sin(G.ph-off*w),old=Math.sin(G.ph-off*w-w/60);if((old-G.zone)*(now-G.zone)<=0&&rest<=0){if(skip)skip=false;else{r.hit.act=1;off=(R()+R()+R()-1.5)*1.15*k.err}}return r}}
