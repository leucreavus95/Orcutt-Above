/* What happens in Touchdown Recess: flag football in the schoolyard. Routes, throws to a spot, catches, runs, flags, tries and drives. Nothing here draws; touch3d.js does.
   Metres and seconds. The goal line is z -50, you play towards -z; the field is WIDE to each side. */
export const GOAL=-50,END=-58,WIDE=11,HEARTS=3,GAIN=11,SPIN=.42,GRAB=.2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const POWERS={
  rocket:{n:'Rocket arm',d:'Your throws burn through the air, twice as fast and much further.'},
  gloves:{n:'Giant gloves',d:'Your friends wear huge gloves and catch what flies past them.'},
  turbo:{n:'Turbo shoes',d:'Whoever catches the ball takes off with flames behind the shoes.'},
  soap:{n:'Soapy flags',d:'The first hand that grabs your flag on every try slips off.'},
  buddy:{n:'Big buddy',d:'A giant classmate stands in front of you and holds the rusher.'},
  boom:{n:'Boom ball',d:'Where the ball comes down, the other team is blown away.'}};
export const LEVELS=[{len:36,lv:0.20,count:3,pace:.95},{len:42,lv:0.40,count:3,pace:.85},{len:48,lv:0.78,count:3,pace:.75},{len:48,lv:1.02,count:2,pace:.9},{len:50,lv:1.26,count:2,pace:.85},{len:50,lv:1.50,count:2,pace:.75}];
// where the three friends run, in metres to the side (outwards is +) and forward
const R_={go:[[0,8],[0,26]],slant:[[0,3],[-7,9],[-11,12]],out:[[0,7],[5,7.5]],inn:[[0,8],[-8,8.5]],post:[[0,9],[-6,20]],corner:[[0,8],[4,17]],curl:[[0,9],[-.5,7]],flat:[[3.5,2.5],[5,3]],cross:[[-3,4],[-14,6]],wheel:[[3,1.5],[4,16]]};
export const PLAYS=[['go','curl','slant'],['post','out','flat'],['slant','cross','go'],['curl','post','curl'],['corner','inn','flat'],['out','go','inn'],['wheel','cross','post'],['slant','corner','slant']];
const START=[-8,3.2,8];
export function newGame(R=Math.random,o={}){
  const G={phase:'set',round:o.round||0,hearts:HEARTS,score:0,powers:new Set(o.powers||[]),events:[],offer:[],men:[],ball:{x:0,y:1.2,z:0,held:null,fly:null,t:0},t:0,wait:0,me:null,aim:{x:0,z:-10},los:0,first:0,tries:4,routes:[],target:null,stats:{td:0,catches:0,yards:0,long:0,spins:0}};
  const B=G.ball,ev=(k,e={})=>G.events.push({k,...e}),rr=(a,b)=>a+(b-a)*R(),has=k=>G.powers.has(k),D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const man=(i,team,x,z)=>({i,team,x,y:0,z,vx:0,vz:0,face:team?0:Math.PI,stun:0,spin:0,scool:0,grab:-1,cool:0,out:false,tall:i===8?1.42:1,hist:[],ai:{t:0,n:0,x:0,go:0}});
  function drive(){const L=G.L=LEVELS[G.round];G.len=L.len;G.los=GOAL+L.len;G.first=Math.max(GOAL,G.los-GAIN);G.tries=4;ev('drive',{L})}
  function lineup(){const z=G.los;G.men=[man(0,0,0,z+3.4)];const p=G.play=PLAYS[Math.floor(R()*PLAYS.length)],flip=R()<.5?-1:1;G.routes=[];START.forEach((x,k)=>{const sx=x*flip,m=man(k+1,0,sx,z+.5),s=k===1?Math.sign(sx):Math.sign(sx);G.men.push(m);const r=R_[p[k]].map(([a,b])=>({x:clamp(sx+a*s,-WIDE+.8,WIDE-.8),z:Math.max(END+.9,z-b)}));m.route=r;G.routes.push([{x:sx,z:z+.2},...r])});
    G.men.push(man(4,1,rr(-1.6,1.6),z-1.1));for(let k=1;k<4;k++){const t=G.men[k],deep=k===2?rr(4,6):rr(2.4,4.4);const d=man(4+k,1,t.x+rr(-.6,.6),Math.max(END+1,z-deep));d.mark=t;G.men.push(d)}if(has('buddy'))G.men.push(man(8,0,.2,z+1.7));
    G.me=G.men[0];B.held=G.me;B.fly=null;G.aim={x:G.men[2].x*.5,z:z-9};G.used=has('soap');G.counted=0;G.ct=0;G.phase='set';G.wait=G.fresh?2.6:1.5;G.fresh=false;G.res=null;G.pt=0;ev('set',{tries:G.tries})}
  function next(){lineup()}
  G.start=()=>{drive();G.fresh=true;lineup()};G.choose=k=>{G.powers.add(k);G.round++;ev('power',{p:k});drive();G.fresh=true;lineup()};
  const far=()=>has('rocket')?46:31;G.far=far;
  function clampAim(){const q=G.men[0],d=Math.hypot(G.aim.x-q.x,G.aim.z-q.z),f=far();G.aim.x=clamp(G.aim.x,-WIDE-1,WIDE+1);G.aim.z=clamp(G.aim.z,END-1,G.los+1);if(d>f){const k=f/d;G.aim.x=q.x+(G.aim.x-q.x)*k;G.aim.z=q.z+(G.aim.z-q.z)*k}}
  function toss(){const q=G.men[0],d=Math.hypot(G.aim.x-q.x,G.aim.z-q.z),T=(.5+d*.043)*(has('rocket')?.56:1);B.held=null;B.fly={x0:q.x+.2,y0:1.75,z0:q.z-.3,x:G.aim.x,z:G.aim.z,T,up:(1+d*.13)*(has('rocket')?.5:1),d};B.t=0;q.threw=0;G.phase='air';
    // the friend who can be there runs to the spot, and so do the others' defenders who see it
    let best=null,bt=9;for(const m of G.men.slice(1,4)){const t=Math.hypot(m.x-G.aim.x,m.z-G.aim.z)/6.1;if(t<bt){bt=t;best=m}}G.target=bt<T+.6?best:null;for(const m of G.men)if(m.team&&m.mark){const d=Math.hypot(m.x-G.aim.x,m.z-G.aim.z);m.ai.go=d<5.8*T+1.5?rr(.12,.5-G.L.lv*.25):9}ev('throw',{d,T})}
  function done(why,z,e={}){if(G.phase==='end')return;G.phase='end';G.wait=why==='td'?2.6:1.55;const was=G.los,lost=why==='steal';let gain=0;if(why==='flag'||why==='out'){gain=was-z;G.los=clamp(z,GOAL,GOAL+G.len+8)}if(why==='td')gain=was-GOAL;if(gain>0){G.stats.yards+=Math.round(gain);G.stats.long=Math.max(G.stats.long,Math.round(gain));G.score+=Math.round(gain)*2}
    G.tries--;let fd=false;if(why==='td'){const n=150+G.round*25+G.tries*20;G.score+=n;G.stats.td++;e.n=n;G.last=G.round===LEVELS.length-1;if(G.last)G.score+=300+G.hearts*100}else if(!lost&&G.los<=G.first){fd=true;G.tries=4;G.first=Math.max(GOAL,G.los-GAIN);G.score+=25}
    G.res=why==='td'?'td':lost||G.tries<=0?'fail':'next';if(G.res==='fail'){G.hearts--;G.wait+=.7}ev('done',{why,gain:Math.round(gain),fd,res:G.res,hearts:G.hearts,...e})}
  function run(m,x,z,sp,dt,k=9){const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz),q=d<.25?d/.25:1;const a=1-Math.exp(-dt*k);m.vx+=((d>.01?dx/d:0)*sp*q-m.vx)*a;m.vz+=((d>.01?dz/d:0)*sp*q-m.vz)*a}
  function route(m,sp,dt){while(m.ai.n<m.route.length&&Math.hypot(m.route[m.ai.n].x-m.x,m.route[m.ai.n].z-m.z)<.6)m.ai.n++;const p=m.route[m.ai.n];if(p)run(m,p.x,p.z,sp,dt,6);else{// open himself up: slowly away from the defender
      const d=G.men[m.i+4],a=Math.atan2(m.x-d.x,m.z-d.z);run(m,clamp(m.x+Math.sin(a)*2,-WIDE+.8,WIDE-.8),clamp(m.z+Math.cos(a)*2,END+1,G.los-2),2.6,dt,4)}}
  G.step=(dt,I)=>{G.t+=dt;if(G.phase==='over'||G.phase==='pick')return;const P=G.phase,L=G.L,men=G.men,q=men[0];for(const m of men){m.scool=Math.max(0,m.scool-dt);m.stun=Math.max(0,m.stun-dt);m.cool=Math.max(0,m.cool-dt);if(m.spin>0)m.spin=Math.max(0,m.spin-dt);if(m.threw>=0)m.threw+=dt}
    if(P==='set'||P==='pass'){if(I.target){G.aim.x=I.target.x;G.aim.z=I.target.z}else if(I.mx||I.mz){G.aim.x+=(I.mx||0)*13*dt;G.aim.z+=(I.mz||0)*15*dt}clampAim()}
    const go=!!(I.hit&&I.hit.act>0),release=!!I.release||!!(I.ptr&&I.ptr.up&&!I.ptr.mouse);
    if(P==='set'){G.wait-=dt;for(const m of men){run(m,m.x,m.z,0,dt)}if(G.wait<=0||(go||release)&&G.wait<1.2){G.phase='pass';G.pt=0;ev('snap')}}
    else if(P==='pass'){G.pt+=dt;run(q,0,G.los+5.6,3.4,dt,6);const r=men[4];
      for(let k=1;k<4;k++)route(men[k],5.5,dt);
      if(G.counted<L.count){G.ct+=dt;run(r,r.x+Math.sin(G.pt*3)*.4,G.los-1,1.2,dt);if(G.ct>=L.pace){G.ct-=L.pace;G.counted++;ev('count',{n:G.counted,of:L.count,m:r})}}
      else{const b=men[8];let tx=q.x,tz=q.z,sp=5+L.lv*.9;if(b){const e=Math.hypot(r.x-b.x,r.z-b.z);if(e<1.15){sp=1.1;r.held=true}run(b,(r.x+q.x)/2,(r.z*2+q.z)/3,5.4,dt)}run(r,tx,tz,sp,dt,7);if(D(r,q)<.85){ev('flag',{m:q,by:r});done('flag',q.z,{sack:true})}}
      if((go||release)&&G.phase==='pass'&&G.pt>.25)toss()}
    else if(P==='air'){const f=B.fly;B.t+=dt;const k=B.t/f.T;B.x=f.x0+(f.x-f.x0)*k;B.z=f.z0+(f.z-f.z0)*k;B.y=f.y0+(1.25-f.y0)*k+Math.sin(Math.PI*clamp(k))*f.up;run(q,q.x,q.z,0,dt);run(men[4],q.x,q.z-1.4,1.6,dt,5);
      for(let i=1;i<4;i++){const m=men[i];if(m===G.target){const d=Math.hypot(f.x-m.x,f.z-m.z),left=Math.max(.05,f.T-B.t);run(m,f.x,f.z,clamp(d/left,2.2,6.2),dt,10)}else route(m,4.6,dt)}
      if(k>=1)land(f)}
    else if(P==='run'){const m=G.me,sp=4.9*(m.gather>0?.45:1)*(m.boost>0?1.42:1)*(m.spin>0?1.12:1);m.boost=Math.max(0,(m.boost||0)-dt);m.gather=Math.max(0,(m.gather||0)-dt);let x=I.mx||0,z=I.mz||0;if(!x&&!z){z=-1}const l=Math.hypot(x,z)||1,a=1-Math.exp(-dt*8);m.vx+=(x/l*sp-m.vx)*a;m.vz+=(z/l*sp-m.vz)*a;if(go&&!m.scool){m.spin=SPIN;m.scool=3.4;G.stats.spins++;ev('spin',{m})}
      for(const o of men)if(o!==m&&!o.team)run(o,o.x+(o.i%2?1:-1)*.6,o.z-3,o.i===0||o.i===8?1.5:4,dt,3);
      if(m.z<=GOAL)done('td',m.z,{m});else if(Math.abs(m.x)>WIDE)done('out',m.z,{m})}
    else if(P==='end'){for(const m of men)run(m,m.x,m.z+(G.res==='td'&&m===G.me?-.8:0),1.2,dt,5);if(!B.held&&B.fly){B.t+=dt;B.y=Math.max(.14,B.y-dt*6*(B.t));B.x+=(B.bx||0)*dt;B.z+=(B.bz||0)*dt}G.wait-=dt;if(G.wait<=0){if(G.res==='td'){if(G.last){G.phase='over';ev('over');return}const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(R()*l.length),1)[0]);G.phase='pick';ev('pick');return}if(G.res==='fail'){if(G.hearts<=0){G.phase='over';ev('over');return}drive();G.fresh=true}next();return}}
    // the other team
    if(P==='pass'||P==='air'||P==='run')for(const m of men){if(!m.team||m.i===4&&P!=='run')continue;const lv=L.lv;if(m.stun>0){run(m,m.x,m.z,0,dt,3);continue}
      if(P==='run'){const c=G.me,d=D(m,c),sp=(m.i===4?5.1:5.6)+lv*.9,t=clamp(d/7,0,1.1);if(m.grab>=0){m.grab+=dt;run(m,c.x,c.z,sp+1.9,dt,8);if(m.grab>GRAB){m.grab=-1;if(d<1.2&&!c.spin){if(G.used){G.used=false;m.stun=1;ev('slip',{m,c})}else{ev('flag',{m:c,by:m});done('flag',c.z,{m:c});return}}else{m.stun=.6;ev('miss',{m,c})}}}
        else{run(m,c.x+c.vx*t*(.45+lv*.5),c.z+c.vz*t*(.45+lv*.5)-(c.z<m.z?.4:0),sp,dt,4.5+lv*3);if(d<1.12&&!m.cool&&!c.spin){m.grab=0;m.cool=.5;ev('reach',{m})}}}
      else if(m.mark){const o=m.mark;o.hist.push([o.x,o.z]);const lag=Math.round((.5-lv*.3)*60);if(o.hist.length>lag+1)o.hist.splice(0,o.hist.length-lag-1);m.ai.go-=dt;if(P==='air'&&m.ai.go<=0&&B.fly){const f=B.fly;run(m,f.x,f.z+.35,5.3+lv*.8,dt,8)}else{const[x,z]=o.hist[0],deep=1.3+(m.i===6?2.6:.4);run(m,x+Math.sign(-x)*.35,Math.max(END+.6,z-deep),4.9+lv*.95,dt,6)}}}
    for(const m of men){m.x=clamp(m.x+m.vx*dt,-WIDE-1.6,WIDE+1.6);m.z=clamp(m.z+m.vz*dt,END-1,9);const v=Math.hypot(m.vx,m.vz);let a=v>.8?Math.atan2(m.vx,m.vz):m.team?Math.atan2(q.x-m.x,q.z-m.z):Math.PI;if(m===q&&(G.phase==='pass'||P==='set'))a=Math.atan2(G.aim.x-q.x,G.aim.z-q.z);if(G.phase==='air'&&v<=1.5&&m!==q&&B.fly)a=Math.atan2(q.x-m.x,q.z-m.z);if(G.phase==='end')a=v>1?a:0;m.face=wrap(m.face+clamp(wrap(a-m.face),-dt*11,dt*11))}
    for(let i=0;i<men.length;i++)for(let j=i+1;j<men.length;j++){const a=men[i],b=men[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,w=.29*(a.tall+b.tall);if(d<w){const p=(w-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
    if(B.held){const h=B.held;B.x=h.x;B.z=h.z;B.y=1.1}};
  function land(f){const spot={x:f.x,z:f.z},reach=has('gloves')?2.5:1.3,boom=has('boom');if(boom){ev('boom',spot);for(const m of G.men)if(m.team){const d=D(m,spot);if(d<3.6){const k=(1-d/4.4)*11;m.vx=(m.x-f.x)/(d||1)*k;m.vz=(m.z-f.z)/(d||1)*k;m.stun=1.15}}}
    const near=L=>L.map(m=>[D(m,spot),m]).sort((a,b)=>a[0]-b[0])[0],[dr,r]=near(G.men.slice(1,4)),[dd,d]=near(G.men.slice(5,8).concat(G.men[5])),lv=G.L.lv,fail=(why,m)=>{B.fly=f;B.t=0;B.bx=rr(-1.5,1.5);B.bz=-1.5;done(why,0,{m})};
    if(Math.abs(f.x)>WIDE||f.z<END)return fail('wide');const tight=dd<.95&&!boom;
    if(tight&&dd<dr+.25&&R()<.12+lv*.22){B.held=d;B.fly=null;return done('steal',0,{m:d})}
    if(dr<reach){if(tight&&R()<(dd<dr?.72:.34)*(.55+lv*.45)*(has('gloves')?.5:1))return fail('knock',d);G.me=r;B.held=r;B.fly=null;r.boost=has('turbo')?1.6:0;r.scool=.3;r.gather=.4;G.stats.catches++;G.score+=10;G.phase='run';ev('catch',{m:r,open:dd>2.2});if(r.z<=GOAL)done('td',r.z,{m:r});return}
    fail('drop')}
  return G}
export const SKILL={first:{see:.25,err:2.1,run:.35,open:1},beginner:{see:.5,err:1.4,run:.55,open:1.4},middle:{see:.8,err:.8,run:.8,open:1.9},good:{see:1,err:.4,run:1,open:2.1}};
// a player for the tests: looks for the friend with the most room, throws a little ahead of him and runs where there is space
export function bot(k,R=Math.random){let w=0,pick=null;return G=>{const o={hit:{},on:{},mx:0,mz:0};if(G.phase==='pass'){w-=1/60;const late=G.counted>=G.L.count,q=G.men[0];let best=null,bs=-9;for(let i=1;i<4;i++){const m=G.men[i],d=G.men[i+4],s=Math.hypot(m.x-d.x,m.z-d.z)+(G.los-m.z)*.05+(R()-.5)*(1-k.see)*3;if(s>bs){bs=s;best=m}}if(G.pt>.9&&(bs>k.open+.4||late)&&R()<.03+k.see*.1){const d=Math.hypot(best.x-q.x,best.z-q.z),T=(.5+d*.043)*(G.powers.has('rocket')?.56:1);o.target={x:best.x+best.vx*T*(.4+k.see*.55)+(R()-.5)*k.err*1.6,z:best.z+best.vz*T*(.4+k.see*.55)+(R()-.5)*k.err*1.6};o.release=true}}
    else if(G.phase==='run'){const m=G.me;let x=0,z=-1;for(const d of G.men)if(d.team&&!d.stun){const dx=m.x-d.x,dz=m.z-d.z,l=Math.hypot(dx,dz);if(l<5&&d.z<m.z+1){x+=dx/l*(5-l)*.42*k.run}if(l<1.35&&!m.scool&&R()<k.run*.4)o.hit.act=1}if(Math.abs(m.x)>WIDE-2)x-=Math.sign(m.x)*1.4;const l=Math.hypot(x,z);o.mx=x/l;o.mz=z/l}return o}}
