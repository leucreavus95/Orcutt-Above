/* The rules of Spiral Stairs: bounce down a clock tower. You turn the tower, the student falls through the gaps. Nothing here draws.
   Floor f lies at y = -f*GAP and has twelve slices around the tower. The student is always in front, at the angle -turn of the tower. */
export const GAP=3.4,N=12,SLICE=Math.PI*2/N,GRAV=31,HOP=9.6,DEEP=19,HEARTS=5,TURN=3.7,PTS=10;
export const TOWERS=[{n:'Clock Tower',say:'Turn the tower and drop through the gaps'},{n:'Cherry Tower',say:'Pink paint is slippery. Stay off!'},{n:'Sunset Tower',say:'Some floors turn by themselves'},{n:'Moon Tower',say:'Fall three floors to smash through'}];
export const POWERS={bubble:{n:'Soap bubble',d:'Takes one splash of wet paint'},comet:{n:'Comet power',d:'Smash after two floors, not three'},magnet:{n:'Star magnet',d:'Stars fly to you from all around'},heart:{n:'Extra heart',d:'One more heart'},brush:{n:'Dry brush',d:'Fewer painted slices from now on'}};
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const floorsOf=l=>Math.min(26,12+l*2);
export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,hearts:HEARTS,level:0,turn:0,spin:0,floors:[],f:0,stars:[],got:0,smashed:0,deepest:0,has:{},combo:0,end:0,clock:0},ev=G.events,me=G.me={y:1.5,vy:0,safe:0,out:0,squash:0,hot:false,face:1};
  const angleOf=(F,t=G.t)=>F.sway?F.off+Math.sin(t*F.speed+F.ph)*F.sway:F.off;G.angleOf=angleOf;
  // which slice of a floor is under the student
  G.under=(F,extra=0)=>{const a=((-G.turn-angleOf(F)+extra)%TAU+TAU)%TAU;return Math.floor(a/SLICE)%N};
  function build(){const l=G.level,n=floorsOf(l),top=G.end,hard=clamp(l/13),less=G.has.brush?.62:1;let door=3;G.floors=G.floors.filter(F=>F.f>=G.f-2);
    for(let i=0;i<n;i++){const F={f:top+i,l,s:Array(N).fill(1),off:0,sway:0,speed:0,ph:rnd()*6};if(i===0&&l===0){F.s[(N-3)]=0;F.s[N-4]=0;door=N-4}else{
        // one gap that can be reached, sometimes a second, and red slices away from the place where you land
        const step=Math.round((rnd()<.5?-1:1)*(1+rnd()*mix(3.4,5.4,hard))),land=door;door=((door+step)%N+N)%N;const w=rnd()<mix(.75,.12,hard)?2:1;for(let j=0;j<w;j++)F.s[(door+j)%N]=0;if(rnd()<mix(.5,.2,hard))F.s[(door+5+Math.floor(rnd()*3))%N]=0;
        const reds=l===0?i>5?1:0:Math.min(6,Math.round((.7+rnd()*1.2+hard*4.4)*less));for(let j=0;j<reds;j++){const k=Math.floor(rnd()*N);if(F.s[k]===1&&k!==land&&k!==(land+1)%N)F.s[k]=2}
        // beside the gap, one side at least is dry
        if(F.s[(door+N-1)%N]===2&&F.s[(door+w)%N]===2)F.s[(door+(rnd()<.5?N-1:w))%N]=1;
        if(l>1&&i>1&&rnd()<.1+hard*.32){F.sway=mix(.35,1.05,hard);F.speed=mix(.9,1.7,hard)}if(rnd()<.4){const k=F.s.findIndex((q,j)=>q!==2&&rnd()<.22);if(k>=0)G.stars.push({f:F.f,k,y:F.s[k]?1.05:.1})}}
      G.floors.push(F)}
    G.end=top+n;G.floors.push({f:G.end,l,s:Array(N).fill(1),pad:true,off:0,sway:0,speed:0,ph:0});G.end++;G.first=top;G.last=G.end-1}
  G.start=()=>{G.phase='play';ev.push({k:'tower',i:0,first:true})};
  G.pick=i=>{if(G.phase!=='pick')return;const p=G.choice[i];if(p==='heart')G.hearts++;else G.has[p]=true;G.phase='play';ev.push({k:'picked',p});down()};
  function down(){G.level++;build();const F=G.floors.find(q=>q.f===G.first-1);if(F){F.gone=.001}me.vy=2;G.combo=0;G.fell=0;ev.push({k:'tower',i:G.level})}
  const smashAt=()=>G.has.comet?2:3;
  function lose(){G.hearts--;me.vy=HOP*.9;G.combo=0;me.hot=false;G.wet=true;me.safe=1.5;me.out=.8;ev.push({k:'splash',f:G.f});if(G.hearts<=0){G.phase='over';ev.push({k:'over'})}}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;G.clock+=dt;const d=inp?.x||0;
    // turning: x is how fast the student goes around, drag is how far a finger pulled the tower
    G.spin+=clamp(d*TURN-G.spin,-26*dt,26*dt);const pull=inp?.drag||0,was=G.turn;G.turn-=G.spin*dt;G.turn+=clamp(pull,-9*dt,9*dt);if(Math.abs(G.turn-was)>.002)me.face=G.turn<was?1:-1;
    me.safe=Math.max(0,me.safe-dt);me.out=Math.max(0,me.out-dt);me.squash=Math.max(0,me.squash-dt);for(const F of G.floors)if(F.gone)F.gone+=dt;
    me.vy=Math.max(-DEEP-(me.hot?4:0),me.vy-GRAV*dt);const y0=me.y;me.y+=me.vy*dt;
    if(me.vy<0)for(const F of G.floors){const h=-F.f*GAP;if(F.gone||!(y0>=h-.001&&me.y<h))continue;const k=G.under(F),s=F.s[k];
      if(F.pad){me.y=h;me.squash=.16;me.hot=false;const bonus=Math.max(0,Math.round(floorsOf(G.level)*2.4-G.clock))*2;G.score+=50+bonus;G.clock=0;const dry=!G.wet&&G.hearts<HEARTS;if(dry)G.hearts++;G.wet=false;ev.push({k:'done',i:G.level,bonus,dry});if(G.level%2===1&&G.level<13){const l=Object.keys(POWERS).filter(p=>p==='heart'||!G.has[p]);G.choice=[];while(G.choice.length<3&&l.length)G.choice.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';ev.push({k:'choose'})}else down();break}
      if(s===0){pass(F,false);continue}
      if(me.hot){pass(F,true);me.hot=false;G.combo=0;me.vy=4;me.y=h;me.squash=.14;ev.push({k:'smash',f:F.f,p:30+G.gain});G.smashed++;G.score+=30;break}
      if(s===2&&me.safe<=0){me.y=h;me.squash=.14;F.s[k]=1;if(G.has.bubble){G.has.bubble=false;me.vy=HOP;me.safe=1;G.combo=0;ev.push({k:'saved'})}else lose();break}
      me.y=h;me.vy=HOP;me.squash=.14;G.combo=0;(F.marks||=[]).push(-G.turn-angleOf(F));if(F.marks.length>5)F.marks.shift();ev.push({k:'hop',f:F.f});break}
    for(const q of G.stars){if(q.got)continue;const F=G.floors.find(w=>w.f===q.f);if(!F){q.got=q.f<G.f;continue}const y=-q.f*GAP+q.y,a=Math.atan2(Math.sin((q.k+.5)*SLICE+angleOf(F)+G.turn),Math.cos((q.k+.5)*SLICE+angleOf(F)+G.turn));if(Math.abs(y-me.y-.7)<1.15&&(Math.abs(a)<.34||G.has.magnet)){q.got=true;G.got++;G.score+=20;ev.push({k:'star',y,a,n:G.got})}}
    G.stars=G.stars.filter(q=>!q.got)};
  function pass(F,broke){F.gone=.001;F.broke=broke;G.f=F.f+1;G.deepest=Math.max(G.deepest,G.f);G.combo++;const p=PTS*Math.min(6,G.combo)+G.level*2;G.score+=p;G.gain=p;ev.push({k:'pass',f:F.f,n:G.combo,p,broke});if(G.combo>=smashAt()&&!me.hot){me.hot=true;ev.push({k:'hot'})}}
  build();return G}
/* ---------- made-up players: they turn the tower until a gap is in front, and try not to stop over red paint ---------- */
export const SKILL={first:{late:.24,off:.32,blind:.4},beginner:{late:.17,off:.22,blind:.24},middle:{late:.1,off:.14,blind:.1},good:{late:.045,off:.07,blind:.02}};
export function bot(q,rnd=Math.random){let think=0,goal=0,err=0;return(G,dt)=>{if(G.phase==='pick'){G.pick(Math.floor(rnd()*G.choice.length));return{x:0}}const m=G.me;think-=dt;if(think<=0){think=q.late*(1+rnd());const F=G.floors.find(w=>!w.gone&&-w.f*GAP<m.y+.05);if(!F||F.pad){goal=G.turn;return{x:0}}const h=-F.f*GAP,t=(m.vy+Math.sqrt(Math.max(0,m.vy*m.vy+2*GRAV*(m.y-h))))/GRAV,reach=TURN*t*.92,next=G.floors.find(w=>w.f===F.f+1);let best=-1e9,b=0;const careless=rnd()<q.blind;
      for(let i=-24;i<=24;i++){const e=i*.13,a=((-G.turn-G.angleOf(F,G.t+t)+e)%TAU+TAU)%TAU,k=Math.floor(a/SLICE)%N,edge=Math.min(a%SLICE,SLICE-a%SLICE),s=F.s[k],d=Math.abs(e);let c=-d*.5+Math.min(edge,.2)*3;if(s===0){c+=9;if(next&&!careless){const z=next.s[Math.floor((((-G.turn-G.angleOf(next)+e)%TAU+TAU)%TAU)/SLICE)%N];if(z===2&&!m.hot)c-=12;if(z===0)c+=2}}if(s===2&&!careless&&!m.hot)c-=14;if(d>reach)c-=s===0?6:12;if(c>best){best=c;b=e}}
      err=(rnd()-.5)*2*q.off;goal=G.turn-b-err}
  const d=G.turn-goal;return{x:Math.abs(d)<.06?0:clamp(d*7,-1,1)}}}
