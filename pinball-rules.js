/* The rules of Recess Pinball: the table, the balls, the flippers, the list of jobs and the clock. Nothing here draws; pinball3d.js does that.
   The table is 10 wide and 15 long, y goes up the table */
export const W=10,H=15,R=.27,SHIFT=300,LANE=9.2,FL=1.5,REST=-.5,UP=.52;
export const POWERS=['save','long','gold','ball','post','time'];
/* Flippers: hinge, side. Bumpers: x,y,r. Lockers: small targets that fall over when hit. Lanes: lamps to roll over. Cup: catches the ball and throws it out again */
export const HINGE=[[2.85,2.35,1],[6.35,2.35,-1]],BUMP=[[3,11.1,.66],[6.2,11.1,.66],[4.6,9.1,.66]],LOCK=[[.2,6.2],[.2,7.1],[.2,8],[9,6.2],[9,7.1],[9,8]],LAMP=[[2.9,13.15],[4.6,13.4],[6.3,13.15]],CUP=[1.25,9.75,.42];
const S=[],seg=(x,y,a,b,o={})=>S.push({x,y,a,b,e:.42,...o}),line=(l,o)=>{for(let i=1;i<l.length;i++)seg(...l[i-1],...l[i],o)};
{const arc=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI;arc.push([5+Math.cos(a)*5,10+Math.sin(a)*5])}line([[10,.4],[10,10],...arc,[0,10],[0,-1]]);line([[LANE,-1],[LANE,9.4]]);seg(LANE,.4,10,.4,{e:.1});
 for(const f of[x=>x,x=>LANE-x]){line([[f(.72),5.3],[f(.95),4.7],[f(.95),3.55],[f(2.85),2.5]],{thin:1});line([[f(1.8),5.4],[f(1.8),4.05],[f(2.9),3.5]]);seg(f(1.8),5.4,f(2.9),3.5,{kick:1,e:.6,id:f(1)<5?0:1})}
 // small walls between the lamps at the top
 for(const x of[2.05,3.75,5.45,7.15])seg(x,12.75,x,13.55,{post:1})}
export const WALLS=S;
/* The list: one job after another */
export const JOBS=[{k:'bump',n:12,t:'Hit the kickballs'},{k:'lock',n:6,t:'Knock over the lockers'},{k:'lamp',n:3,t:'Light the lamps at the top'},{k:'cup',n:1,t:'Shoot into the green hole'},{k:'bump',n:30,t:'Hit the kickballs'},{k:'lock',n:9,t:'Knock over more lockers'},{k:'cup',n:2,t:'Twice into the green hole'},{k:'lamp',n:9,t:'Light the lamps three times'}];
export function newGame({rnd=Math.random}={}){let ids=1;
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,left:5,job:0,have:0,done:0,balls:[],fl:[0,0].map(()=>({a:REST,v:0,on:false})),lock:LOCK.map(()=>0),lamp:LAMP.map(()=>0),hit:BUMP.map(()=>0),sling:[0,0],mult:1,save:0,combo:0,pops:0,powers:new Set(),events:[],wait:0,cup:0,shots:0,best:0,pull:0,
    len:()=>FL*(G.powers.has('long')?1.16:1),
    serve(){G.balls.push({id:ids++,x:9.6,y:.75,vx:0,vy:0,lane:true,still:0});G.fresh=true;G.combo=0;G.events.push({k:'serve'})},
    launch(f=1){const b=G.balls.find(b=>b.lane&&b.y<1.6&&Math.abs(b.vy)<1);if(!b||G.phase!=='play')return false;b.vy=19.5+f*3+rnd()*1.2;b.gone=true;G.shots++;G.events.push({k:'launch'});if(G.fresh){G.save=G.powers.has('save')?25:13;G.fresh=false}return true},
    flip(i,on){const f=G.fl[i];if(f.on===on)return;f.on=on;if(on&&G.phase==='play')G.events.push({k:'flip',i})},
    add(n,x,y){n*=G.mult;G.score+=n;G.events.push({k:'pts',n,x,y})},
    tick(k,n=1){const j=JOBS[G.job];if(!j||j.k!==k)return;G.have+=n;if(G.have<j.n)return;G.have=0;G.done++;const pts=1000+G.job*500;G.score+=pts;G.job++;G.events.push({k:'job',pts,t:JOBS[G.job]?.t});if(k==='cup')G.more=G.job>4?2:1;if(G.job>=JOBS.length){G.score+=5000;G.job=4;G.events.push({k:'all'})}if(G.done%2===0)G.pickSoon=.9},
    choose(k){if(k==='time')G.time+=40;else if(k==='ball')G.left++;else G.powers.add(k);G.phase='play'},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if(G.pickSoon>0&&(G.pickSoon-=dt)<=0){const l=POWERS.filter(k=>k==='time'||k==='ball'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'});return}
      if(G.save>0&&!G.balls.every(b=>b.lane))G.save-=dt;for(const l of[G.hit,G.sling])l.forEach((v,i)=>l[i]=Math.max(0,v-dt));
      if(G.lockT>0&&(G.lockT-=dt)<=0){G.lock.fill(0);G.events.push({k:'reset'})}
      if(G.more&&!G.cup&&!G.balls.some(b=>b.lane)){G.more--;G.balls.push({id:ids++,x:9.6,y:.75,vx:0,vy:23+rnd(),lane:true,still:0,gone:true});G.save=Math.max(G.save,12);G.events.push({k:'extra'})}
      for(let k=0;k<8;k++)G.tiny(dt/8);
      for(let i=G.balls.length;i--;){const b=G.balls[i];if(b.lane&&b.gone&&b.y<.8&&b.vy<=0)b.gone=false;if(Math.hypot(b.vx,b.vy)<.35&&!b.held&&!(b.lane&&b.y<1)){if((b.still+=dt)>1.6){b.still=0;b.vx+=(rnd()-.5)*5;b.vy+=4;G.events.push({k:'nudge'})}}else b.still=0;
        if(b.y<-.7){G.balls.splice(i,1);if(G.save>0){G.balls.push({id:ids++,x:9.6,y:.75,vx:0,vy:23+rnd(),lane:true,still:0,gone:true});G.events.push({k:'saved'});continue}G.events.push({k:'drain',x:b.x});if(!G.balls.length){G.left--;G.mult=1;G.lamp.fill(0);if(G.left<1){G.phase='over';G.out=true;G.events.push({k:'over'});return}G.mode='wait';G.wait=1}}}
      if(G.mode==='wait'&&(G.wait-=dt)<=0){G.mode='play';G.serve()}},
    tiny(d){for(const[i,f]of G.fl.entries()){const g=f.on?UP:REST,v=f.on?24:15,o=f.a;f.a+=Math.max(-v*d,Math.min(v*d,g-f.a));f.v=(f.a-o)/d}
      for(const b of G.balls){if(b.held){if((b.held-=d)<=0){b.held=0;G.cup=0;b.x=CUP[0]+.1;b.y=CUP[1]-.1;b.vx=5.5+rnd()*2.5;b.vy=1+rnd()*3;b.free=.5;G.events.push({k:'out'})}continue}if(b.free>0)b.free-=d;
        b.vy-=11.5*d;const sp=Math.hypot(b.vx,b.vy);if(sp>25){b.vx*=25/sp;b.vy*=25/sp}b.x+=b.vx*d;b.y+=b.vy*d;
        if(b.lane&&(b.x<9.05||b.y>11))b.lane=false;
        for(const s of S){const dx=s.a-s.x,dy=s.b-s.y,u=Math.max(0,Math.min(1,((b.x-s.x)*dx+(b.y-s.y)*dy)/(dx*dx+dy*dy||1))),X=b.x-s.x-dx*u,Y=b.y-s.y-dy*u,l=Math.hypot(X,Y),m=R+(s.post?.09:.05);if(l>=m||l<1e-9)continue;bounce(b,X/l,Y/l,m-l,s.e,s.kick&&u>.08&&u<.92?9.5:0);if(s.kick&&u>.08&&u<.92&&!G.sling[s.id]){G.sling[s.id]=.18;G.add(20,b.x,b.y);G.events.push({k:'sling',i:s.id,x:b.x,y:b.y})}}
        // the lane at the right closes behind the ball
        if(!b.lane&&b.x>8.85&&b.y<9.75&&b.y>9){bounce(b,-.35,.94,.02,.3,0);b.vx-=6*d}
        for(const[i,[x,y,r]]of BUMP.entries()){const X=b.x-x,Y=b.y-y,l=Math.hypot(X,Y);if(l<r+R){bounce(b,X/l,Y/l,r+R-l,.7,11);if(!G.hit[i]){G.hit[i]=.16;G.pops++;G.add(G.powers.has('gold')?100:50,x,y);G.events.push({k:'bump',i,x,y});G.tick('bump')}}}
        for(const[i,[x,y]]of LOCK.entries()){if(G.lock[i])continue;const X=b.x-x,Y=b.y-Math.max(y-.36,Math.min(y+.36,b.y)),w=Math.abs(X);if(w<R+.16&&Math.abs(Y)<.05){bounce(b,Math.sign(X),0,R+.16-w,.6,0);G.lock[i]=1;G.add(150,x,y);G.events.push({k:'lock',i,x,y});G.tick('lock');if(G.lock.every(Boolean)){G.lockT=1.2;G.add(1000,4.6,7);G.events.push({k:'locks'})}}}
        for(const[i,[x,y]]of LAMP.entries())if(!G.lamp[i]&&Math.hypot(b.x-x,b.y-y)<.5){G.lamp[i]=1;G.add(100,x,y);G.events.push({k:'lamp',i,x,y});G.tick('lamp');if(G.lamp.every(Boolean)){G.lamp.fill(0);G.mult=Math.min(5,G.mult+1);G.events.push({k:'mult',m:G.mult})}}
        if(!(b.free>0)&&!G.cup&&Math.hypot(b.x-CUP[0],b.y-CUP[1])<CUP[2]&&Math.hypot(b.vx,b.vy)<19){b.held=1.1;b.vx=b.vy=0;b.x=CUP[0];b.y=CUP[1];G.cup=1;G.add(500,...CUP);G.events.push({k:'cup'});G.tick('cup');continue}
        if(G.powers.has('post')){const X=b.x-4.6,Y=b.y-1.15,l=Math.hypot(X,Y);if(l<R+.16)bounce(b,X/l,Y/l,R+.16-l,.75,3)}
        for(const[i,f]of G.fl.entries()){const[hx,hy,s]=HINGE[i],L=G.len(),dx=Math.cos(f.a)*L*s,dy=Math.sin(f.a)*L,u=Math.max(0,Math.min(1,((b.x-hx)*dx+(b.y-hy)*dy)/(L*L))),px=hx+dx*u,py=hy+dy*u,X=b.x-px,Y=b.y-py,l=Math.hypot(X,Y),m=R+.2-.07*u;if(l>=m||l<1e-9)continue;const nx=X/l,ny=Y/l,w=f.v*s,vx=-w*(py-hy),vy=w*(px-hx);b.x+=nx*(m-l);b.y+=ny*(m-l);const v=(b.vx-vx)*nx+(b.vy-vy)*ny;if(v<0){const e=Math.abs(f.v)>1?.5:.28;b.vx-=nx*v*(1+e);b.vy-=ny*v*(1+e);b.touch=i;if(Math.abs(f.v)>1&&!(b.fired>G.t-.1)){b.fired=G.t;G.events.push({k:'shot',x:b.x,y:b.y})}}}}
      // two balls push each other
      for(let i=0;i<G.balls.length;i++)for(let j=0;j<i;j++){const a=G.balls[i],b=G.balls[j];if(a.held||b.held)continue;const X=a.x-b.x,Y=a.y-b.y,l=Math.hypot(X,Y);if(l<R*2&&l>1e-6){const nx=X/l,ny=Y/l,o=(R*2-l)/2,v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;a.x+=nx*o;a.y+=ny*o;b.x-=nx*o;b.y-=ny*o;if(v<0){a.vx-=nx*v*.9;a.vy-=ny*v*.9;b.vx+=nx*v*.9;b.vy+=ny*v*.9}}}}};
  const bounce=(b,nx,ny,o,e,kick)=>{b.x+=nx*o;b.y+=ny*o;const v=b.vx*nx+b.vy*ny;if(v<0||kick){const n=v<0?1+e:0;b.vx-=nx*v*n;b.vy-=ny*v*n;if(kick){const w=b.vx*nx+b.vy*ny;if(w<kick){b.vx+=nx*(kick-w);b.vy+=ny*(kick-w)}}}};
  G.serve();return G}
