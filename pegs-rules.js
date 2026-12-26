/* The rules of Peg Party: the boards full of balloons, the bouncing ball, the bucket, points and the clock. Nothing here draws; pegs3d.js does that.
   The board is 14 wide and 12.6 high, y goes up. Kinds of balloons: 0 blue, 1 orange (all of these have to pop), 2 green (a second ball), 3 purple (many points) */
export const W=14,H=12.6,GUN=[7,12.2],R=.2,PR=.27,MAX=1.42,SPEED=11.5,G0=9.5,SHIFT=300,BOARDS=8,CUP=1.15,PRIZE=[200,500,1000,500,200];
export const POWERS=['long','boom','wide','balls','magnet','time'];
const ring=(L,x,y,r,n,a=0,m)=>{for(let i=0;i<n;i++){const k=a+i/n*Math.PI*2;L.push(m?{x:x+Math.cos(k)*r,y:y+Math.sin(k)*r,m:{k:'turn',x,y,r,a:k,v:m}}:{x:x+Math.cos(k)*r,y:y+Math.sin(k)*r})}},row=(L,y,x0,x1,n,m)=>{for(let i=0;i<n;i++){const x=n<2?x0:x0+(x1-x0)*i/(n-1);L.push(m?{x,y,m:{k:'slide',x,y,far:m[0],v:m[1]}}:{x,y})}},arc=(L,x,y,r,a,b,n)=>{for(let i=0;i<n;i++){const k=a+(b-a)*i/(n-1);L.push({x:x+Math.cos(k)*r,y:y+Math.sin(k)*r})}};
/* The boards, as lists of places. m: a balloon that moves, on a circle or from side to side */
export const PLAN=[
  L=>{for(let r=0;r<6;r++)row(L,8.8-r*1.25,r%2?1.6:2.3,r%2?12.4:11.7,r%2?9:8)},
  L=>{arc(L,7,5.6,3.9,0,Math.PI*2-.24,26);for(const s of[-1,1]){ring(L,7+s*1.5,6.8,.55,5);row(L,3+(s>0?0:0),7+s*5,7+s*6,2);row(L,8.6,7+s*5,7+s*6,2)}arc(L,7,5.8,2.2,Math.PI*1.15,Math.PI*1.85,9)},
  L=>{for(let r=0;r<4;r++)for(let i=0;i<14;i++)L.push({x:1.1+i*.91,y:8.6-r*1.75+Math.sin(i*.95+r)*.62})},
  L=>{for(const[x,y]of[[3,7.6],[11,7.6],[7,4.2]]){ring(L,x,y,1.75,13,.1);ring(L,x,y,.8,6)}row(L,2,1.4,12.6,9)},
  L=>{for(let i=0;i<44;i++){const a=i*.42+.6,r=.75+i*.112;L.push({x:7+Math.cos(a)*r*1.12,y:5.5+Math.sin(a)*r*.82})}},
  L=>{for(let i=0;i<30;i++){const a=i/30*Math.PI*2;L.push({x:7+16*Math.sin(a)**3*.27,y:5.6+(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.25})}for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.1;L.push({x:7+16*Math.sin(a)**3*.13,y:5.8+(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.12})}for(const s of[-1,1])row(L,9.3,7+s*5.6,7+s*6.3,2)},
  L=>{row(L,9,2.6,10.4,9,[1.2,.7]);row(L,7.6,1.2,12.8,13);row(L,6.2,3.4,11.4,9,[1.4,-.9]);row(L,4.8,1.2,12.8,12);row(L,3.4,2.6,10.4,9,[1.2,1.1]);row(L,2.1,2,12,6)},
  L=>{ring(L,7,5.6,1.15,8,0,.7);ring(L,7,5.6,2.5,16,0,-.45);ring(L,7,5.6,3.9,24,0,.28);for(const s of[-1,1])for(const y of[2.2,5.6,9])row(L,y,7+s*5.4,7+s*6.3,2)}];
// the places of a board, without those that would touch another
export const plan=n=>{const L=[];PLAN[n](L);return L.filter((p,i)=>L.every((q,j)=>j>=i||Math.hypot(p.x-q.x,p.y-q.y)>PR*2+.03))};
export function newGame({rnd=Math.random,first=0}={}){let ids=1;
  const G={phase:'play',mode:'aim',score:0,t:0,time:SHIFT,n:first,pegs:[],balls:[],left:17,aim:0,cup:7,cw:CUP,cv:1,shots:0,lit:0,goal:0,all:0,hits:0,best:0,popped:0,done:0,powers:new Set(),events:[],wait:0,slow:1,fever:false,
    mult(){const k=1-G.goal/G.all;return k>.85?5:k>.65?3:k>.35?2:1},
    board(){const L=plan(G.n);const mix=L.map((_,i)=>i).sort(()=>rnd()-.5),many=Math.min(24,8+Math.round(G.n*1.1));G.pegs=L.map(p=>({...p,id:ids++,c:0,lit:0}));for(const i of mix.slice(0,many))G.pegs[i].c=1;G.pegs[mix[many]].c=2;G.pegs[mix[many+1]].c=2;G.goal=G.all=many;G.fever=false;G.slow=1;G.mode='aim';G.purple();G.events.push({k:'board',n:G.n})},
    purple(){for(const p of G.pegs)if(p.c===3)p.c=0;const l=G.pegs.filter(p=>p.c===0&&!p.lit);if(l.length)l[Math.floor(rnd()*l.length)].c=3},
    where(p,t=G.t){if(!p.m)return p;const m=p.m;if(m.k==='turn'){const a=m.a+t*m.v;p.x=m.x+Math.cos(a)*m.r;p.y=m.y+Math.sin(a)*m.r}else p.x=m.x+Math.sin(t*m.v)*m.far;return p},
    shoot(a=G.aim){if(G.phase!=='play'||G.mode!=='aim'||G.left<1)return false;G.aim=a=Math.max(-MAX,Math.min(MAX,a));G.left--;G.shots++;G.hits=0;G.mode='fly';G.free=0;G.balls=[{id:ids++,x:GUN[0]+Math.sin(a)*1.1,y:GUN[1]-Math.cos(a)*1.1,vx:Math.sin(a)*SPEED,vy:-Math.cos(a)*SPEED,still:0,ox:0,oy:0,age:0}];G.events.push({k:'shoot'});return true},
    // one ball, one small step. dry: only for looking ahead, touches nothing
    move(b,dt,dry){b.vy-=G0*dt;if(G.powers.has('magnet')){let q=null,d=2.4;for(const p of G.pegs)if(p.c===1&&!p.lit){const k=Math.hypot(p.x-b.x,p.y-b.y);if(k<d){d=k;q=p}}if(q){b.vx+=(q.x-b.x)/d*7*dt;b.vy+=(q.y-b.y)/d*7*dt}}
      const s=Math.hypot(b.vx,b.vy);if(s>17){b.vx*=17/s;b.vy*=17/s}b.x+=b.vx*dt;b.y+=b.vy*dt;let hit=null;if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)*.86}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)*.86}if(b.y>H-R){b.y=H-R;b.vy=-Math.abs(b.vy)*.8}
      for(const p of G.pegs){if(p.gone)continue;const dx=b.x-p.x,dy=b.y-p.y,d=dx*dx+dy*dy,m=R+PR;if(d<m*m&&d>1e-9){const l=Math.sqrt(d),nx=dx/l,ny=dy/l,v=b.vx*nx+b.vy*ny;b.x=p.x+nx*m;b.y=p.y+ny*m;if(v<0){b.vx-=nx*v*1.76;b.vy-=ny*v*1.76}hit=p;if(!dry)G.touch(p,b)}}return hit},
    touch(p,b){if(p.lit)return;p.lit=G.t||.01;G.hits++;const m=G.mult(),pts=[10,40,20,250][p.c]*m;G.score+=pts;G.events.push({k:'hit',p,n:G.hits,pts,m});if(p.c===1){G.goal--;if(!G.goal){G.fever=true;G.slow=.3;G.slowT=1.1;G.events.push({k:'fever',p})}else if(G.mult()>m)G.events.push({k:'mult',m:G.mult()})}
      if(p.c===2){if(G.balls.length<4){G.balls.push({id:ids++,x:p.x,y:p.y+.5,vx:-b.vx*.8+(rnd()-.5),vy:5.5,still:0,ox:0,oy:0,age:0});G.events.push({k:'twin',p})}if(G.powers.has('boom')){G.events.push({k:'boom',p});for(const q of G.pegs)if(!q.gone&&!q.lit&&Math.hypot(q.x-p.x,q.y-p.y)<1.9)G.touch(q,b)}}},
    pop(){for(const p of G.pegs)if(p.lit&&!p.gone){p.gone=true;G.popped++;G.events.push({k:'pop',p})}G.pegs=G.pegs.filter(p=>!p.gone)},
    // the way to the first balloon, and with the power also behind it
    trace(a=G.aim){const b={x:GUN[0]+Math.sin(a)*1.1,y:GUN[1]-Math.cos(a)*1.1,vx:Math.sin(a)*SPEED,vy:-Math.cos(a)*SPEED},way=[],far=G.powers.has('long')?1.5:.62;let hits=0;for(let t=0;t<far;t+=1/240){const h=G.move(b,1/240,true);if(Math.round(t*240)%12===0)way.push([b.x,b.y]);if(h&&(++hits>1||!G.powers.has('long')))break}return way},
    choose(k){if(k==='time')G.time+=40;else if(k==='balls')G.left+=4;else G.powers.add(k);if(k==='wide')G.cw=1.75;G.phase='play';G.board()},
    step(dt=1/60){if(G.phase!=='play')return;if(G.slow<1){if((G.slowT-=dt)<=0)G.slow=1}const D=dt*G.slow;G.t+=D;for(const p of G.pegs)if(p.m)G.where(p);
      G.cup+=G.cv*D*3.1;if(G.cup<G.cw+.2){G.cup=G.cw+.2;G.cv=1}if(G.cup>W-G.cw-.2){G.cup=W-G.cw-.2;G.cv=-1}
      if(G.mode==='clear'){if((G.wait-=dt)>0)return;G.n++;if(G.n>=BOARDS){G.score+=Math.ceil(G.time)*10+G.left*100;G.won=true;G.phase='over';G.events.push({k:'over'});return}const l=POWERS.filter(k=>k==='time'||k==='balls'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'});return}
      const s=Math.ceil(G.time);if(!G.fever)G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if(G.mode!=='fly')return;
      for(let i=G.balls.length;i--;){const b=G.balls[i];b.age+=D;for(let k=0;k<4;k++)G.move(b,D/4);
        // a ball that hangs somewhere: the balloons it has touched pop right away
        if((b.still+=D)>.9){if(Math.hypot(b.x-b.ox,b.y-b.oy)<.75)G.pop();b.still=0;b.ox=b.x;b.oy=b.y}if(b.age>14)G.pop();
        if(!G.fever&&b.vy<0&&b.y<.75&&b.y>.2&&Math.abs(b.x-G.cup)<G.cw){G.balls.splice(i,1);G.left++;G.free++;G.events.push({k:'cup',x:G.cup})}
        else if(b.y<(G.fever?.6:-.4)){G.balls.splice(i,1);if(G.fever){const q=Math.max(0,Math.min(4,Math.floor(b.x/W*5))),pts=PRIZE[q]*(1+(G.n>>2));G.score+=pts;G.events.push({k:'prize',x:(q+.5)*W/5,q,pts})}}}
      if(!G.balls.length){G.best=Math.max(G.best,G.hits);G.events.push({k:'end',n:G.hits});G.pop();
        if(G.hits>=15&&!G.fever){G.left++;G.events.push({k:'extra',n:G.hits})}
        if(!G.goal){const pts=300+G.n*100;G.score+=pts;G.done++;G.left+=6;G.mode='clear';G.wait=2;G.events.push({k:'clear',pts});return}
        if(G.left<1){G.phase='over';G.out=true;G.events.push({k:'over'});return}G.mode='aim';G.purple()}}};
  G.board();return G}
