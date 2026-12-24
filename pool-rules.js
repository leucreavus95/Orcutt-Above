/* What happens in Kick Pool: a giant pool table on the playground, balls as big as footballs, two students who take turns to kick the white one. Nothing here draws; pool3d.js does.
   Metres and seconds. The table is flat: x along (L to each side), z across (W to each side). */
export const W=2.75,L=5,BR=.3,HEARTS=3,CLOCK=15,SUB=4,STAND=.68;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
export const HOLES=[[-L,-W],[-L,W],[0,-W-.12],[0,W+.12],[L,-W],[L,W]].map(([x,z],i)=>({x,z,r:i===2||i===3?.5:.56}));
export const POWERS={
  line:{n:'Crystal ball',d:'See the whole way your ball will roll after the hit.'},
  big:{n:'Giant holes',d:'All holes are much bigger when it is your turn.'},
  magnet:{n:'Magnet holes',d:'Your balls roll in by themselves when they come close to a hole.'},
  again:{n:'Second try',d:'Your first miss in every match does not end your turn.'},
  head:{n:'Head start',d:'One of your balls is already in when the match starts.'},
  trip:{n:'Untied laces',d:'Their laces are loose, so they kick crooked much more often.'}};
export const FOES=[
  {n:'Lunchbox Lou',s:'He kicks first and looks later',err:.05,wise:.7},
  {n:'Dizzy Priya',s:'She spins before she kicks',err:.032,wise:.9},
  {n:'Straight Max',s:'He only likes easy shots',err:.021,wise:1},
  {n:'Banana Bea',s:'She sees angles everywhere',err:.013,wise:1},
  {n:'Omar the Calm',s:'He never hurries',err:.007,wise:1},
  {n:'Coach Corner',s:'She drew the table herself',err:.003,wise:1}];
export function newGame(R=Math.random,o={}){
  const G={phase:'intro',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],balls:[],turn:0,aim:Math.PI,charge:0,load:false,t:0,wait:0,clock:CLOCK,streak:0,left:[2,2],stats:{won:0,balls:0,best:0,fouls:0}};
  const ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k),gauss=()=>(R()+R()+R()-1.5)*1.15;
  const man=i=>({i,side:i,x:i?1.7:-1.7,y:0,z:-W-1.1,vx:0,vz:0,face:0,tall:1,kick:-1,goal:null});
  // team: 0 yours, 1 theirs, 2 the gold one, 3 the white one you kick
  function match(){G.foe=FOES[G.round];G.men=[man(0),man(1)];G.me=G.men[0];G.men[1].tall=G.round===5?1.2:1;const s=[3,...[0,1,1,0,2]],P=[[-2.6,0],[1.4,-.32],[1.4,.32],[2,.64],[2,-.64],[2.05,0]];G.balls=s.map((team,i)=>({i,team,x:P[i][0]+rr(-.02,.02),z:P[i][1]+rr(-.02,.02),vx:0,vz:0,in:0,sink:0,hole:null,rx:0,rz:0}));G.cue=G.balls[0];
    if(has('head')){const b=G.balls.find(b=>b.team===0);b.in=1;b.sink=9}G.tries=has('again')?1:0;G.turn=0;G.phase='intro';G.wait=2.3;G.streak=0;count();ev('match',{f:G.foe})}
  const count=()=>{G.left=[0,1].map(t=>G.balls.filter(b=>b.team===t&&!b.in).length)};
  G.start=match;G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});match()};
  G.goals=t=>G.balls.filter(b=>!b.in&&(G.left[t]?b.team===t:b.team===2));
  const hr=h=>h.r*(has('big')&&G.turn===0?1.25:1);G.hr=hr;
  function turn(t,again){G.turn=t;G.phase='aim';G.clock=CLOCK;G.charge=0;G.load=false;G.wait=t?rr(1.1,1.8):0;G.plan=null;G.first=null;G.sunk=[];const c=G.cue;if(!again)G.streak=0;const g=G.goals(t)[0];if(g)G.aim=Math.atan2(g.x-c.x,g.z-c.z);ev('turn',{t,again:!!again})}
  /* the best shot: which ball in which hole, and where to aim */
  const free=(a,b,not,w=BR*2)=>{const dx=b.x-a.x,dz=b.z-a.z,l=hyp(dx,dz)||1;for(const q of G.balls){if(q.in||q===a||not.includes(q))continue;const k=((q.x-a.x)*dx+(q.z-a.z)*dz)/l;if(k>0&&k<l&&Math.abs((q.x-a.x)*dz-(q.z-a.z)*dx)/l<w*.97)return false}return true};
  G.shot=(t,wise=1)=>{const c=G.cue,all=[];for(const b of G.goals(t)){for(const h of HOLES){const dx=h.x-b.x,dz=h.z-b.z,l=hyp(dx,dz);const g={x:b.x-dx/l*BR*1.98,z:b.z-dz/l*BR*1.98},gx=g.x-c.x,gz=g.z-c.z,gl=hyp(gx,gz)||.01,cut=(gx*dx+gz*dz)/gl/l;if(cut<.18||Math.abs(g.z)>W-BR*.9||Math.abs(g.x)>L-BR*.9)continue;if(!free(c,g,[b])||!free(b,h,[c]))continue;if(h.r<.52&&Math.abs(dz)/l<.55)continue;all.push({a:Math.atan2(gx,gz),v:clamp((2.6+l*.8+gl*.42)/Math.max(.45,cut),3.4,10.5),q:cut*2-l*.12-gl*.09,b})}}
    all.sort((a,b)=>b.q-a.q);if(all.length&&R()<wise)return all[0];if(all.length)return all[Math.floor(R()*all.length)];const g=G.goals(t).sort((a,b)=>hyp(a.x-c.x,a.z-c.z)-hyp(b.x-c.x,b.z-c.z)).find(b=>free(c,b,[b]))||G.goals(t)[0];return{a:Math.atan2(g.x-c.x,g.z-c.z)+rr(-.06,.06),v:rr(5,8),q:-9,b:g}};
  function kick(m,a,v){G.phase='run';G.kicker=m;G.dir=a;G.speed=v;G.wait=2.6;m.kick=-1}
  function hit(){const c=G.cue;c.vx=Math.sin(G.dir)*G.speed;c.vz=Math.cos(G.dir)*G.speed;G.phase='roll';G.wait=0;ev('kick',{m:G.kicker,v:G.speed})}
  // where the white ball goes first: for the line on the ground
  G.look=a=>{const c=G.cue,dx=Math.sin(a),dz=Math.cos(a);let best=99,b=null;for(const q of G.balls){if(q.in||q===c)continue;const ox=q.x-c.x,oz=q.z-c.z,k=ox*dx+oz*dz,off=Math.abs(ox*dz-oz*dx);if(k<=0||off>BR*2)continue;const l=k-Math.sqrt(BR*BR*4-off*off);if(l<best){best=l;b=q}}const wx=dx?((dx>0?L-BR:-L+BR)-c.x)/dx:99,wz=dz?((dz>0?W-BR:-W+BR)-c.z)/dz:99,w=Math.min(wx,wz);if(b&&best<w){const x=c.x+dx*best,z=c.z+dz*best,l=hyp(b.x-x,b.z-z)||1;return{x,z,b,nx:(b.x-x)/l,nz:(b.z-z)/l}}return{x:c.x+dx*w,z:c.z+dz*w,b:null}};
  function roll(dt){let moving=false;const h=dt/SUB;for(let n=0;n<SUB;n++){for(const b of G.balls){if(b.in)continue;const v=hyp(b.vx,b.vz);if(v>0){const w=Math.max(0,v-(1.2+v*.27)*h);b.vx*=w/v;b.vz*=w/v;b.x+=b.vx*h;b.z+=b.vz*h}
        if(has('magnet')&&b.team===0)for(const o of HOLES){const d=hyp(o.x-b.x,o.z-b.z);if(d<1&&v>.02){b.vx+=(o.x-b.x)/d*4*h;b.vz+=(o.z-b.z)/d*4*h}}
        let near=false;for(const o of HOLES){const d=hyp(o.x-b.x,o.z-b.z),r=hr(o);if(d<r*.86){sink(b,o);near=true;break}if(d<r+.12)near=true}if(b.in||near)continue;
        if(Math.abs(b.x)>L-BR){const s=Math.sign(b.x);b.x=s*(L-BR);if(b.vx*s>0){if(Math.abs(b.vx)>.6)ev('bank',{x:b.x,z:b.z,v:Math.abs(b.vx)});b.vx*=-.78}}if(Math.abs(b.z)>W-BR){const s=Math.sign(b.z);b.z=s*(W-BR);if(b.vz*s>0){if(Math.abs(b.vz)>.6)ev('bank',{x:b.x,z:b.z,v:Math.abs(b.vz)});b.vz*=-.78}}}
      for(let i=0;i<G.balls.length;i++)for(let j=i+1;j<G.balls.length;j++){const a=G.balls[i],b=G.balls[j];if(a.in||b.in)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz);if(d>=BR*2||d<1e-6)continue;const nx=dx/d,nz=dz/d,o=(BR*2-d)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(v<=0)continue;const k=v*.97;a.vx-=nx*k;a.vz-=nz*k;b.vx+=nx*k;b.vz+=nz*k;if(!G.first&&(a===G.cue||b===G.cue))G.first=a===G.cue?b:a;if(v>.25)ev('click',{x:(a.x+b.x)/2,z:(a.z+b.z)/2,v})}}
    for(const b of G.balls){b.rx+=b.vz*dt/BR;b.rz-=b.vx*dt/BR;if(!b.in&&hyp(b.vx,b.vz)>.05)moving=true;else if(!b.in)b.vx=b.vz=0}return moving}
  function sink(b,o){b.in=1;b.sink=0;b.hole=o;b.vx=b.vz=0;G.sunk.push(b);ev('sink',{b,o,mine:b.team===G.turn})}
  function spot(b,x,z){for(let k=0;k<60;k++){const X=clamp(x+Math.sin(k*2.4)*k*.09,-L+BR,L-BR),Z=clamp(z+Math.cos(k*2.4)*k*.09,-W+BR,W-BR);if(G.balls.every(q=>q===b||q.in||hyp(q.x-X,q.z-Z)>BR*2.05)){b.x=X;b.z=Z;break}}b.in=0;b.sink=0;b.vx=b.vz=0;b.hole=null}
  function judge(){const t=G.turn,was=G.left[t];count();const mine=G.sunk.filter(b=>b.team===t).length,gold=G.sunk.find(b=>b.team===2),white=G.sunk.includes(G.cue),wrong=!G.first||(was?G.first.team!==t:G.first.team!==2),foul=white||!G.first;
    if(gold){if(!was&&!white){finish(t);return}spot(gold,2.05,0);ev('early',{t})}
    if(white)spot(G.cue,-2.6,0);
    if(mine&&!t&&!white){G.streak+=mine;const n=mine*40+(G.streak-1)*20;G.score+=n;G.stats.balls+=mine;G.stats.best=Math.max(G.stats.best,G.streak);ev('good',{n,streak:G.streak})}
    if(foul&&!t)G.stats.fouls++;if(foul)ev('foul',{t,white});
    if(mine&&!foul&&!gold){turn(t,true);return}if(!t&&!foul&&!gold&&G.tries>0){G.tries--;ev('retry');turn(0,true);return}turn(1-t)}
  function finish(w){const won=w===0;let n=0;if(won){n=120+G.round*30+G.left[1]*20;G.score+=n;G.stats.won++;G.last=G.round===FOES.length-1}else G.hearts--;G.phase='done';G.wait=2.6;G.res=won?'won':'lost';ev('done',{won,n,hearts:G.hearts,last:!!G.last})}
  // students walk round the balls, never through them
  function walk(m,x,z,fast,dt,solid=true){const px=m.x,pz=m.z,dx=x-m.x,dz=z-m.z,l=hyp(dx,dz);let ux=l?dx/l:0,uz=l?dz/l:0;if(solid)for(const b of G.balls){if(b.in)continue;const ox=b.x-m.x,oz=b.z-m.z,d=hyp(ox,oz),k=ox*ux+oz*uz;if(k>0&&k<l+.3&&d<1.15&&Math.abs(ox*uz-oz*ux)<.62){const s=ox*uz-oz*ux>0?-1:1;const w=(1.15-d)*2.2;ux+=uz*s*w;uz-=ux*s*w}}const q=hyp(ux,uz)||1,v=Math.min(fast,l*7),k=1-Math.exp(-dt*12);m.gx=(m.gx||0)+(ux/q*v-(m.gx||0))*k;m.gz=(m.gz||0)+(uz/q*v-(m.gz||0))*k;m.x+=m.gx*dt;m.z+=m.gz*dt;if(solid)for(const b of G.balls){if(b.in)continue;const d=hyp(m.x-b.x,m.z-b.z),r=BR+.26;if(d<r&&d>.001){m.x+=(m.x-b.x)/d*(r-d)*.5;m.z+=(m.z-b.z)/d*(r-d)*.5}}if(solid)for(const h of HOLES){const d=hyp(m.x-h.x,m.z-h.z),r=h.r+.2;if(d<r&&d>.001&&hyp(x-h.x,z-h.z)>r){m.x+=(m.x-h.x)/d*(r-d);m.z+=(m.z-h.z)/d*(r-d)}}m.vx=(m.x-px)/dt;m.vz=(m.z-pz)/dt;const s=hyp(m.vx,m.vz);const a=s>.7?Math.atan2(m.vx,m.vz):m.look??m.face;m.face+=Math.atan2(Math.sin(a-m.face),Math.cos(a-m.face))*(1-Math.exp(-dt*11));return l}
  const home=(m,dt)=>{m.look=0;walk(m,m.i?1.7:-1.7,-W-1.1,4.6,dt)};
  // over the edge of the table with a small hop
  const hop=m=>{const d=Math.abs(Math.abs(m.z)-W-.14),y=d<.62?.36*(1-(d/.62)**2):0;m.y=y};
  G.step=(dt,I={})=>{for(const m of G.men)hop(m);G.t+=dt;const on=I.on&&I.on.act,act=I.hit&&I.hit.act;for(const b of G.balls)if(b.in)b.sink+=dt;
    for(const m of G.men)if(m.kick>=0){m.kick+=dt;if(m.kick>.6)m.kick=-1}
    if(G.phase==='intro'){G.wait-=dt;for(const m of G.men)home(m,dt);if(G.wait<=0)turn(0);return}
    if(G.phase==='pick'||G.phase==='over')return;
    if(G.phase==='done'){G.wait-=dt;roll(dt);for(const m of G.men){m.vx=m.vz=0;m.gx=m.gz=0;m.face+=Math.atan2(Math.sin(-m.face),Math.cos(-m.face))*(1-Math.exp(-dt*5))}if(G.wait<=0){if(G.last||G.hearts<=0){G.phase='over';ev('over')}else if(G.res==='won'){const l=Object.keys(POWERS).filter(k=>!has(k));for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';ev('pick')}else match()}return}
    const m=G.men[G.turn],c=G.cue;home(G.men[1-G.turn],dt);
    if(G.phase==='aim'){
      if(!G.turn){if(I.target){const d=hyp(I.target.x-c.x,I.target.z-c.z);if(d>.3)G.aim=Math.atan2(I.target.x-c.x,I.target.z-c.z)}else if(I.mx||I.mz){const x=Math.abs(I.mx||0)>Math.abs(I.mz||0)?-(I.mx||0):0;G.aim+=x*Math.abs(x)*(G.quick=Math.min(1.7,(G.quick||.25)+dt*1.5))*dt}else G.quick=.25;
        G.clock-=dt;if(act&&!G.load){G.load=true;G.charge=0;G.up=0;ev('load')}if(G.load){G.up+=dt;const u=G.up/.95%2;G.charge=u<1?u:2-u;if(!on&&G.up>.06||G.up>3.7){kick(m,G.aim,3+G.charge*G.charge*2.5+G.charge*5.5);G.load=false}}
        else if(G.clock<=0)kick(m,G.aim,5)}
      else{G.wait-=dt;if(!G.plan){const s=G.shot(1,G.foe.wise);G.plan={a:s.a+gauss()*G.foe.err*(has('trip')?1.6:1),v:s.v*rr(.94,1.12)}}const d=Math.atan2(Math.sin(G.plan.a-G.aim),Math.cos(G.plan.a-G.aim));G.aim+=d*(1-Math.exp(-dt*5));if(G.wait<=0)kick(m,G.plan.a,G.plan.v)}
      m.look=G.aim;walk(m,c.x-Math.sin(G.aim)*(STAND+.35),c.z-Math.cos(G.aim)*(STAND+.35),4.6,dt);return}
    if(G.phase==='run'){G.wait-=dt;const x=c.x-Math.sin(G.dir)*STAND,z=c.z-Math.cos(G.dir)*STAND;m.look=G.dir;if(m.kick<0){const l=walk(m,x,z,5.6,dt);const f=Math.abs(Math.atan2(Math.sin(G.dir-m.face),Math.cos(G.dir-m.face)));if(l<.12&&f<.25||G.wait<=0){if(G.wait<=0&&l>.5){m.x=x;m.z=z;m.face=G.dir;ev('puff',{x,z})}m.kick=0;m.vx=m.vz=0;m.gx=m.gz=0}}else{m.vx=m.vz=0;m.face+=Math.atan2(Math.sin(G.dir-m.face),Math.cos(G.dir-m.face))*(1-Math.exp(-dt*14));if(m.kick>=.2)hit()}return}
    if(G.phase==='roll'){G.wait+=dt;const go=roll(dt);if(m.kick<0)walk(m,m.x,m.z,2,dt);else m.vx=m.vz=0;if((!go&&G.wait>.5)||G.wait>9)judge()}};
  return G}
export const SKILL={first:{err:.075,wise:.4,pow:.35},beginner:{err:.045,wise:.7,pow:.22},middle:{err:.026,wise:.95,pow:.12},good:{err:.013,wise:1,pow:.06}};
// a player for the tests: looks for a shot, aims with a small mistake and lets go near the right power
export function bot(k,R=Math.random){let plan=null,t=0;return G=>{const r={hit:{},on:{},mx:0,mz:0};if(G.phase!=='aim'||G.turn){plan=null;t=0;return r}t+=1/60;if(!plan){const s=G.shot(0,k.wise),v=Math.max(3,Math.min(11,s.v*(1+(R()-.5)*2*k.pow)));let c=0;while(c<.95&&3+c*c*2.5+c*5.5<v)c+=.02;plan={a:s.a+(R()+R()+R()-1.5)*1.15*k.err,c}}r.target={x:G.cue.x+Math.sin(plan.a)*3,z:G.cue.z+Math.cos(plan.a)*3};if(t>1.6){if(!G.load&&!plan.go){r.hit.act=1;r.on.act=1;plan.go=1}else r.on.act=G.charge<plan.c?1:0}return r}}
