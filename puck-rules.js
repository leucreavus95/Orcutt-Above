/* The rules of Glow Puck: no picture, no sound, steps of 1/60 second. A table of 2*TW by 2*TL metres, the student at +z and the rival at -z, each with a pusher on a long stick. First to GOALS wins the match.
   brain() plays for a rival, and in tools/puck for the test players too. */
export const TW=1.5,TL=2.6,PR=.16,MR=.27,GOALS=3,LIVES=3,TAU=Math.PI*2;
const hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// who: which classmate, v: top speed of their pusher, skill 0..1, posts: things on the table [x,z,r,how far it swings]
export const TABLES=[
 {n:'Maya',d:'First to three goals',who:1,v:1.9,skill:.05},
 {n:'Leo',d:'Bounce the puck around the posts',who:2,v:2.4,skill:.24,posts:[[-.75,0,.14],[.75,0,.14]]},
 {n:'Priya',d:'Two pucks at once',who:3,v:2.8,skill:.42,pucks:2},
 {n:'Theo',d:'His goal slides to and fro',who:4,v:3.1,skill:.55,slide:.6},
 {n:'Zoe',d:'The post in the middle swings',who:5,v:3.4,skill:.66,posts:[[0,0,.17,.95]]},
 {n:'Leo and Priya',d:'Two pucks and swinging posts',who:2,v:4,skill:.85,pucks:2,posts:[[-.8,0,.12,.4],[.8,0,.12,.4]]},
 {n:'Zoe, the champion',d:'The last match',who:5,v:4.7,skill:.96,slide:.4}];
export const ROUNDS=TABLES.length;
export const POWERS={big:{n:'Big Pusher',d:'Yours is much wider'},wide:{n:'Wide Goal',d:'Their goal gets wider'},turbo:{n:'Turbo Hit',d:'Your shots fly much faster'},glue:{n:'Slow Side',d:'The puck slows down on your half'},guard:{n:'Goal Guard',d:'Saves the first shot of every match for you'},line:{n:'Laser Line',d:'You see where the puck will go'},juice:{n:'Juice Box',d:'One more heart'}};
export function newGame(rnd=Math.random,o={}){const G={round:o.round||0,lives:o.lives||LIVES,full:LIVES,score:0,powers:new Set(o.powers||[]),phase:'intro',t:0,events:[],offer:[],ready:1,aim:null,stats:{wins:0,goals:0,saves:0,clean:0},pucks:[],posts:[],goals:[0,0],men:[]},has=k=>G.powers.has(k),ev=(k,d={})=>G.events.push({k,...d}),J=s=>(rnd()-.5)*2*s;
  G.goalAt=s=>s>0?0:G.slide||0;G.goalW=s=>Math.min(1.2,(G.table.goal||.66)*(s<0&&has('wide')?1.3:1)+Math.max(0,G.t-7)*.026);
  const pusher=(id,s)=>({id,s,x:0,z:s*1.9,vx:0,vz:0,r:s>0&&has('big')?MR*1.4:MR,think:0,ax:0,az:s*1.9,err:0,skill:0,out:false});
  function setup(){const T=G.table=TABLES[G.round];G.t=0;G.goals=[0,0];G.late=false;G.guard=has('guard');G.me=pusher(0,1);G.foe=pusher(T.who,-1);G.foe.skill=T.skill;G.foe.v=T.v;G.men=[G.me];for(let i=1;i<6;i++)G.men.push(i===T.who?G.foe:{id:i,x:0,z:0});G.posts=(T.posts||[]).map(([x,z,r,w],i)=>({x,z,r,x0:x,w:w||0,hit:0,id:i}));G.slide=0;G.pucks=[];const n=T.pucks||1;for(let i=0;i<n;i++)drop(i,n===1?.9:i?-.9:.9,n===1?0:i?.7:-.7)}
  function drop(id,z,x=0){const p={id,x,z,vx:0,vz:0,wait:0,still:0,side:Math.sign(z)||1,sideT:0,y:0,by:0};G.pucks=G.pucks.filter(q=>q.id!==id);G.pucks.push(p);return p}
  // where a puck will cross the line z, with bounces off the sides
  G.cross=(p,z)=>{if(Math.abs(p.vz)<.05)return null;const t=(z-p.z)/p.vz;if(t<0||t>4)return null;const L=TW-PR;let x=p.x+p.vx*t*(1-.06*t);let n=0;while(Math.abs(x)>L&&n++<9)x=x>0?2*L-x:-2*L-x;return{x,t}};
  /* plays for the pusher m on its own side s: guards the goal, and hits the puck when it is near enough. k: skill 0..1 */
  G.brain=(m,k,dt)=>{m.think-=dt;const s=m.s;if(m.think<=0){m.think=.34-.24*k+rnd()*.08;m.err=J(.62*(1.1-k));let b=null;for(const p of G.pucks){if(p.wait>0)continue;const c=G.cross(p,s*1.9),near=p.z*s>-.05,danger=(near?2:0)+(p.vz*s>0?2/(.4+(c?c.t:2)):0)+p.z*s*.3;if(!b||danger>b.d)b={d:danger,p,c}}m.busy=b}const b=m.busy;let x=0,z=s*2.05;if(b){const p=b.p,c=G.cross(p,s*1.9),v=hyp(p.vx,p.vz),mine=p.z*s>.02;if(mine&&p.z*s>m.z*s+.02){/* it is behind: go back around it, never push it into the own goal */x=p.x+(m.x>p.x?1:-1)*(m.r+PR+.12);z=s*Math.min(TL-m.r,p.z*s+.3)}else if(mine&&(v<1.2+k*3||p.vz*s<0)){/* strike at a spot of the other goal, sometimes over the side */if(!(m.shot>0)){m.shot=.7;const g=G.goalAt(-s);m.tx=g+J(.35+.5*(1-k));if(rnd()<.35*k)m.tx=(m.tx>0?1:-1)*(2*(TW-PR))-m.tx}const T=.1,px=p.x+p.vx*T,pz=p.z+p.vz*T,dx=m.tx-px,dz=-s*TL-pz,l=hyp(dx,dz)||1,off=hyp(px-m.x,pz-m.z);if((m.x-px)*dx/l+(m.z-pz)*dz/l<-.12||off<.6){x=px+dx/l*.25+m.err*.4;z=pz+dz/l*.25}else{x=px-dx/l*.45;z=pz-dz/l*.45}}else if(c&&p.vz*s>0){x=c.x+m.err;z=s*(1.95-.25*k)}else{x=p.x*.45;z=s*(2.1-.35*k)}}if(m.shot>0)m.shot-=dt;return[cl(x,-TW+m.r,TW-m.r),s*cl(z*s,m.r*.6,TL-m.r)]};
  function push(m,x,z,v,dt){const ox=m.x,oz=m.z,dx=x-m.x,dz=z-m.z,l=hyp(dx,dz),d=Math.min(l,v*dt);if(l>1e-4){m.x+=dx/l*d;m.z+=dz/l*d}m.x=cl(m.x,-TW+m.r,TW-m.r);m.z=m.s*cl(m.z*m.s,m.r*.6,TL-m.r);const k=Math.min(1,dt*22);m.vx+=((m.x-ox)/dt-m.vx)*k;m.vz+=((m.z-oz)/dt-m.vz)*k}
  function round(m,p,r,e,kick){const dx=p.x-m.x,dz=p.z-m.z,l=hyp(dx,dz)||.01,d=r+PR-l;if(d<=0)return 0;const nx=dx/l,nz=dz/l,v=(p.vx-(m.vx||0))*nx+(p.vz-(m.vz||0))*nz;p.x+=nx*d;p.z+=nz*d;if(v<0){p.vx-=nx*v*(1+e)*kick;p.vz-=nz*v*(1+e)*kick}return v<0?-v:.01}
  function goal(p,s){const me=s<0;if(!me&&G.guard){G.guard=false;p.z=TL-PR-.02;p.vz=-Math.abs(p.vz)*.9-1;G.stats.saves++;ev('guard',{p});return}G.goals[me?0:1]++;if(me){G.score+=30;G.stats.goals++}ev('goal',{me,x:p.x,z:s*TL,p});const over=G.goals[me?0:1]>=GOALS||G.late;if(over)return end(me);const q=drop(p.id,s*.9,0);q.wait=.9}
  function end(won){G.phase='done';G.won=won;G.wait=2.8;let n=0;if(won){n=50+(G.goals[1]?0:30);G.score+=n;G.stats.wins++;if(!G.goals[1])G.stats.clean++}else G.lives--;ev('bell',{won,n})}
  G.start=()=>{setup();G.phase='intro';G.wait=2.5;G.count=4;ev('round')};
  G.choose=k=>{if(!k||G.phase!=='pick')return;if(k==='juice'){G.lives=Math.min(4,G.lives+1);G.full=Math.max(G.full,G.lives)}else G.powers.add(k);G.round++;G.start();ev('power',{p:k})};
  G.step=(dt,I={mx:0,mz:0})=>{if(G.phase==='pick'||G.phase==='over')return;const T=G.table,me=G.me,foe=G.foe;for(const o of G.posts)o.hit=Math.max(0,o.hit-dt*4);
    if(G.phase==='done'){G.wait-=dt;me.vx*=.9;me.vz*=.9;foe.vx*=.9;foe.vz*=.9;for(const p of G.pucks){p.vx*=.95;p.vz*=.95}if(G.wait<=0){if(G.lives<=0||G.won&&G.round>=ROUNDS-1){G.phase='over';G.happy=G.lives>0;ev('over')}else if(!G.won)G.start();else{G.phase='pick';const l=Object.keys(POWERS).filter(k=>!has(k)&&(k!=='juice'||G.lives<4));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);if(!G.offer.length)G.offer=['juice'];ev('pick')}}return}
    // the student's pusher: to the mouse or finger, or with the keys
    if(G.aim)push(me,G.aim[0],G.aim[1],11,dt);else{const l=hyp(I.mx,I.mz);push(me,me.x+I.mx*9,me.z+I.mz*9,l>.1?4.6*Math.min(1,l):0,dt)}
    if(G.phase==='intro'){G.wait-=dt;const c=Math.ceil(G.wait);if(c<G.count&&c>0&&c<4){G.count=c;ev('count')}if(G.wait<=0){G.phase='play';ev('go')}return}
    G.t+=dt;if(!G.late&&G.t>21){G.late=true;ev('late')}if(T.slide)G.slide=Math.sin(G.t*1.1)*T.slide;for(const o of G.posts)if(o.w)o.x=o.x0+Math.sin(G.t*1.3+o.id*2)*o.w;
    {const[x,z]=G.brain(foe,foe.skill,dt);push(foe,x,z,foe.v,dt)}
    const n=4,h=dt/n;for(const p of[...G.pucks]){if(p.wait>0){p.wait-=dt;continue}const drag=has('glue')&&p.z>0?1.5:.22,c=Math.exp(-drag*dt);p.vx*=c;p.vz*=c;
      for(let i=0;i<n;i++){p.x+=p.vx*h;p.z+=p.vz*h;const L=TW-PR;if(Math.abs(p.x)>L){p.x=Math.sign(p.x)*L;if(p.vx*p.x>0){p.vx*=-.92;ev('wall',{p,v:Math.abs(p.vx)})}}
        if(Math.abs(p.z)>TL-PR){const s=Math.sign(p.z);if(Math.abs(p.x-G.goalAt(s))<G.goalW(s)-PR*.55){if(Math.abs(p.z)>TL+PR*.6){goal(p,s);break}}else if(Math.abs(p.z)<TL+PR*.3){p.z=s*(TL-PR);if(p.vz*s>0){p.vz*=-.92;ev('wall',{p,v:Math.abs(p.vz)})}}}
        for(const m of[me,foe]){const v=round(m,p,m.r,.82,m===me&&has('turbo')?1.3:1);if(v){p.by=m.s;if(v>.4)ev('hit',{p,m,v,x:p.x,z:p.z})}}
        for(const o of G.posts){const v=round(o,p,o.r,.95,1);if(v>.3){o.hit=1;ev('post',{o,v})}}
        const v=hyp(p.vx,p.vz),V=p.by>0&&has('turbo')?11:8.5;if(v>V){p.vx*=V/v;p.vz*=V/v}}
      if(G.phase!=='play')return;p.x=cl(p.x,-TW+PR*.9,TW-PR*.9);
      // a puck that nobody can move, or that stays on one side for long, slides over
      const s=Math.sign(p.z)||1;if(s!==p.side){p.side=s;p.sideT=0}p.sideT+=dt;p.still=hyp(p.vx,p.vz)<.15?p.still+dt:0;if(p.sideT>7||p.still>3&&Math.abs(p.z)<.2){p.sideT=p.still=0;p.vz=-s*2.6;p.vx=J(1);ev('air',{p})}}
    for(let i=0;i<G.pucks.length;i++)for(let j=i+1;j<G.pucks.length;j++){const a=G.pucks[i],b=G.pucks[j];if(a.wait>0||b.wait>0)continue;const dx=b.x-a.x,dz=b.z-a.z,l=hyp(dx,dz)||.01,d=PR*2-l;if(d<=0)continue;const nx=dx/l,nz=dz/l,v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;a.x-=nx*d/2;a.z-=nz*d/2;b.x+=nx*d/2;b.z+=nz*d/2;if(v>0){a.vx-=nx*v;a.vz-=nz*v;b.vx+=nx*v;b.vz+=nz*v}}};
  return G}
