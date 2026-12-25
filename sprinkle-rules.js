/* The rules of Sprinkle Day: sprinkles that fall, slide and pile up, the lines of frosting a player draws, cups, color doors, fans and tunnels. Nothing here draws; sprinkle3d.js does that.
   The board is 12 wide and 11 high, y goes up. Color 0 is white, 1 red, 2 blue, 3 yellow. */
export const W=12,H=11,SHIFT=300,R=.075,THICK=.1,CUP=[.72,1.35],POWERS=['more','time','wide','slow','gold','less'];
const box=(x,y,w,h)=>({x,y,w,h});
/* A level: from: where sprinkles come out [x,y]; cups [x,y (its foot),how many,color, 0 takes all]; blocks; doors [x,y,width,color]; fans [x,y,w,h,ax,ay]; tunnel [[in x,y],[out x,y]].
   way: one way to do it, for the tests and the hint: lines, each drawn when that many cups are full */
export const LEVELS=[
  {from:[[3,10.4]],cups:[[8.6,.2,45,0]],blocks:[],way:[[0,[[2.2,6.6],[8,3]]]]},
  {from:[[6,10.4]],cups:[[2.2,.2,35,0],[9.8,.2,35,0]],blocks:[box(5.7,0,.6,3.4)],way:[[0,[[6.8,7.4],[4,4.3]]],[1,[[5.2,8.6],[8.1,4.8]]]]},
  {from:[[6,10.4]],cups:[[6,.2,50,0]],blocks:[box(3.6,4.6,4.8,.6)],way:[[0,[[5,7.6],[8.9,5.9]]],[0,[[10.6,5.6],[9.8,3.6],[6.5,2.3]]]]},
  {from:[[2.4,10.4]],cups:[[9.6,.2,45,1]],blocks:[box(5.6,0,.5,2.6)],doors:[[7.6,6.6,2.4,1]],way:[[0,[[1.5,8.8],[6.9,7.5]]],[0,[[6.7,4.6],[8.6,2.9]]]]},
  {from:[[6,10.4]],cups:[[2.4,.2,35,1],[9.6,.2,35,2]],blocks:[box(5.6,0,.8,5)],doors:[[2.4,5.6,2.6,1],[9.6,5.6,2.6,2]],way:[[0,[[6.8,8.6],[4,7.1]]],[1,[[5.2,9.4],[7.9,7.6]]]]},
  {from:[[1.8,10.4]],cups:[[10.4,4.4,45,0]],blocks:[box(9.2,3.6,2.8,.6),box(6,0,.6,3)],fans:[[4,3.6,4,4,26,0]],way:[[0,[[1,7],[4.2,5.4],[8.8,6.5]]]]},
  {from:[[2,10.4]],cups:[[9.8,.2,50,0]],blocks:[box(5.6,0,.6,11)],tunnel:[[4.4,1.6],[8,9]],way:[[0,[[1.1,5],[3.9,2.5]]],[0,[[7,6],[9,3.4]]]]},
  {from:[[1.6,10.4],[10.4,10.4]],cups:[[6,4.6,40,1],[6,.2,40,2]],blocks:[box(4.7,3.8,2.6,.6)],doors:[[2.6,7,2,1],[9.4,7,2,2]],way:[[0,[[.8,8.9],[2,8]]],[0,[[1.7,5.9],[3,6.5],[5.4,6.1]]],[0,[[11.4,8.8],[10,8]]],[0,[[10.6,4.6],[8.4,3],[6.6,2.2]]]]},
  {from:[[6,10.4]],cups:[[1.6,.2,40,3],[10.4,6.4,30,0]],blocks:[box(9.1,5.6,2.9,.6),box(3.4,0,.5,4)],doors:[[6,3.4,2.4,3]],tunnel:[[6,.9],[1.6,8]],way:[[0,[[5.3,8.6],[9.8,8.2]]],[1,null]]},
  {from:[[2,10.4]],cups:[[1.8,.2,30,1],[6,.2,30,2],[10.2,.2,30,3]],blocks:[box(3.7,0,.5,3),box(7.8,0,.5,3)],doors:[[2,4.6,2.2,1],[6,4.6,2.2,2],[10.2,4.6,2.2,3]],way:[[1,[[1.2,8.4],[4.9,6.7]]],[2,[[1.1,9.2],[8.7,6.9]]]]},
  {from:[[6,1.6]],cups:[[3.4,4.6,35,0],[8.6,4.6,35,0]],blocks:[box(2,3.8,2.6,.6),box(7.4,3.8,2.6,.6),box(4.6,0,.5,2),box(6.9,0,.5,2)],fans:[[5.1,0,1.8,8,0,30]],way:[[0,[[7,7.2],[5,8.6],[4.2,8.6],[3.2,7.8]]],[1,null],[1,[[5,7.2],[7,8.6],[7.8,8.6],[8.8,7.8]]]]},
  {from:[[1.4,10.4],[10.6,10.4]],cups:[[2.2,.2,35,1],[6,.2,35,2],[9.8,.2,35,3]],blocks:[box(3.8,0,.5,5),box(7.7,0,.5,5)],doors:[[2,6,2.4,1],[6,7.2,2.2,2],[10,6,2.4,3]],fans:[[4.3,2,3.4,2.4,7,0]],way:[[0,[[.6,4],[1.6,2.9]]],[0,[[11.4,4],[10.4,2.9]]],[2,[[.6,9.6],[5,8.2]]],[2,[[7.6,3.8],[6.3,2]]]]}];
export function newGame({rnd=Math.random,first=0}={}){let out=0,ids=1;
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,L:null,grains:[],lines:[],cups:[],left:0,all:0,powers:new Set(),events:[],wait:0,done:0,caught:0,held:null,spent:0,tries:0,quiet:0,first:0,
    level(again){if(!again)G.tries=0;const L=G.L=LEVELS[G.n];G.grains=[];G.lines=[];G.held=null;G.cups=L.cups.map(([x,y,need,c])=>({x,y,c,need:Math.ceil(need*(G.powers.has('less')?.7:1)),in:0,w:CUP[0]*(G.powers.has('wide')?1.45:1),h:CUP[1]}));G.all=G.left=Math.ceil(G.cups.reduce((a,c)=>a+c.need,0)*(G.powers.has('more')?3.4:2.4)+40);G.first=again?.8:1.6;G.spent=0;G.quiet=0;G.mode='play';out=0;G.events.push({k:'level',n:G.n,again});for(const l of G.solid=G.L.blocks.map(b=>[b.x,b.y,b.x+b.w,b.y+b.h]));},
    full:()=>G.cups.filter(c=>c.in>=c.need).length,
    // drawing: a line is a list of points at least .16 apart
    start(x,y){if(G.phase!=='play'||G.mode!=='play')return false;G.held={id:ids++,p:[[x,y]]};G.lines.push(G.held);G.events.push({k:'line'});return true},
    more(x,y){const l=G.held;if(!l)return;let[a,b]=l.p.at(-1),d=Math.hypot(x-a,y-b);if(d<.16)return;const n=Math.ceil(d/.3);for(let i=1;i<=n;i++)l.p.push([a+(x-a)*i/n,b+(y-b)*i/n]);l.v=(l.v||0)+1},
    end(){const l=G.held;G.held=null;if(l&&l.p.length<2)G.lines.pop()},
    wipe(x,y){let b=null,d=.45;for(const l of G.lines)for(const q of l.p){const k=Math.hypot(q[0]-x,q[1]-y);if(k<d){d=k;b=l}}if(b){G.lines.splice(G.lines.indexOf(b),1);G.events.push({k:'wipe'})}return!!b},
    back(){if(G.phase!=='play'||!G.lines.length)return false;G.held=null;G.lines.pop();G.events.push({k:'wipe'});return true},
    again(){if(G.phase!=='play'||G.mode!=='play'||!G.lines.length)return false;G.level(true);return true},
    choose(k){if(k==='time')G.time+=40;else G.powers.add(k);G.phase='play';G.level()},
    move(dt){const g=G.powers.has('slow')?8:15,top=G.powers.has('slow')?4:6.5,L=G.L,far=R+THICK;
      // where lines are: pieces by square, so a sprinkle only looks at those close by
      const near=new Map(),key=(x,y)=>Math.floor(x)*50+Math.floor(y);for(const l of G.lines)for(let i=1;i<l.p.length;i++){const a=l.p[i-1],b=l.p[i],s=[a[0],a[1],b[0]-a[0],b[1]-a[1]],ks=new Set();for(const[p,q]of[a,b])for(const u of[-.2,.2])for(const v of[-.2,.2])ks.add(key(p+u,q+v));for(const k of ks)near.has(k)?near.get(k).push(s):near.set(k,[s])}
      const by=new Map();for(const q of G.grains){const k=Math.floor(q.x*6)*500+Math.floor(q.y*6);q.k=k;by.has(k)?by.get(k).push(q):by.set(k,[q])}
      for(let i=G.grains.length;i--;){const q=G.grains[i];let ax=0,ay=-g;for(const[x,y,w,h,u,v]of L.fans||[])if(q.x>x&&q.x<x+w&&q.y>y&&q.y<y+h){ax+=u;ay+=v}q.vx+=ax*dt;q.vy+=ay*dt;const s=Math.hypot(q.vx,q.vy);if(s>top){q.vx*=top/s;q.vy*=top/s}q.x+=q.vx*dt;q.y+=q.vy*dt;const oy=q.y;
        // other sprinkles push it aside a little
        const cx=Math.floor(q.x*6),cy=Math.floor(q.y*6);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=by.get((cx+a)*500+cy+b);if(l)for(const o of l){if(o===q)continue;const dx=q.x-o.x,dy=q.y-o.y,d=dx*dx+dy*dy;if(d<R*R*3.6&&d>1e-6){const e=Math.sqrt(d),p=(R*1.9-e)*.42/e;q.x+=dx*p;q.y+=dy*p;const m=(q.vx+o.vx)/2,n=(q.vy+o.vy)/2;q.vx+=(m-q.vx)*.06;q.vy+=(n-q.vy)*.06}}}
        const hit=(nx,ny,deep)=>{q.x+=nx*deep;q.y+=ny*deep;const v=q.vx*nx+q.vy*ny;if(v<0){q.vx-=nx*v*1.18;q.vy-=ny*v*1.18;q.vx*=.98;q.vy*=.98}};
        for(const[x,y,u,v]of near.get(key(q.x,q.y))||[]){const l=u*u+v*v,k=Math.max(0,Math.min(1,((q.x-x)*u+(q.y-y)*v)/l)),dx=q.x-x-u*k,dy=q.y-y-v*k,d=Math.hypot(dx,dy);if(d<far&&d>1e-6)hit(dx/d,dy/d,far-d)}
        for(const[a,b,c,d]of G.solid){const x=Math.max(a,Math.min(c,q.x)),y=Math.max(b,Math.min(d,q.y)),dx=q.x-x,dy=q.y-y,e=Math.hypot(dx,dy);if(e<1e-6){const l=q.x-a,r=c-q.x,o=q.y-b,t=d-q.y,m=Math.min(l,r,o,t);m===t?hit(0,1,t+R):m===o?hit(0,-1,o+R):m===l?hit(-1,0,l+R):hit(1,0,r+R)}else if(e<R)hit(dx/e,dy/e,R-e)}
        let gone=q.y<-.4||q.x<-.4||q.x>W+.4;
        for(const c of G.cups){// into the cup, or against its wall
          const dx=q.x-c.x,wall=c.w-(c.y+c.h-q.y)*.12;if(q.y<c.y+c.h&&q.y>c.y&&Math.abs(dx)<wall+R){if(Math.abs(dx)<wall-R*.5){if(q.y<c.y+c.h-.12){gone=true;const ok=(!c.c||q.c===c.c)&&c.in<c.need;if(ok){c.in++;G.caught++;const p=q.gold?25:2;G.score+=p;G.events.push({k:'in',c,q,p});if(c.in===c.need)G.events.push({k:'cup',c})}else if(c.in<c.need)G.events.push({k:'wrong',c,q})}}else hit(Math.sign(dx),0,wall+R-Math.abs(dx))}}
        for(const[x,y,w,c]of L.doors||[])if(Math.abs(q.x-x)<w/2&&Math.abs(q.y-y)<.12&&q.c!==c){q.c=c;q.flash=1}
        if(L.tunnel&&!q.went){const[[x,y],[u,v]]=L.tunnel;if(Math.hypot(q.x-x,q.y-y)<.55){q.x=u+(q.x-x)*.6;q.y=v+(q.y-y)*.3;q.vx*=.3;q.vy=-1;q.went=1;G.events.push({k:'tunnel'})}}
        q.rest=Math.hypot(q.vx,q.vy)<.5?(q.rest||0)+dt:0;q.age=(q.age||0)+dt;if(q.rest>5||q.age>16)gone=true;if(gone)G.grains.splice(i,1)}},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;G.move(dt/2);G.move(dt/2);
      if(G.mode==='clear'||G.mode==='spilt'){if((G.wait-=dt)>0)return;if(G.mode==='spilt'){G.level(true);return}G.n++;if(G.n>=LEVELS.length){G.score+=Math.ceil(G.time)*10;G.won=true;G.phase='over';G.events.push({k:'over'});return}
        if(G.n%2===0){const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}else G.level();return}
      const s=Math.ceil(G.time);G.time-=dt;G.spent+=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if((G.first-=dt)<=0&&G.left>0&&(out-=dt)<=0){const F=G.L.from;out=.055/F.length;const f=F[G.left%F.length];G.left--;G.grains.push({id:ids++,x:f[0]+(rnd()-.5)*.3,y:f[1],vx:(rnd()-.5)*.4,vy:-2,c:0,gold:rnd()<(G.powers.has('gold')?.12:.02)})}
      if(G.cups.every(c=>c.in>=c.need)){const pts=200+G.n*50+Math.round(G.left)+Math.max(0,Math.round((40-G.spent)*5));G.score+=pts;G.done++;G.mode='clear';G.wait=2;G.held=null;G.events.push({k:'clear',pts});return}
      // no sprinkles left, and nothing falls any more
      if(G.left<=0){G.quiet=G.grains.some(q=>q.rest<.4)?0:G.quiet+dt;if(G.quiet>.7||!G.grains.length){G.mode='spilt';G.wait=1.5;G.tries++;G.held=null;G.time=Math.max(1,G.time-8);G.events.push({k:'spilt'})}}}};
  G.level();return G}
