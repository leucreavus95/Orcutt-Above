/* The rules of Supply Drop: what falls, how it rolls and stacks, what merges, what it scores and when the backpack is full. No pictures and no sound in here,
   so a bot can play it without a screen (tools/supply/bot.mjs). supply3d.js draws what this says and turns `events` into effects and sounds.
   Everything is a circle in an upright box: x from -WIDE/2 to WIDE/2, y up from the bottom of the backpack. Lengths are in metres, time in seconds. */
export const WIDE=2.5,LINE=2.72,DROP=3.3,ROUND=.34;           // inside width, height of the zipper, where the hand lets go, round bottom corners
// two of the same become the next one
export const ITEMS=[{n:'Push pin',r:.1},{n:'Marble',r:.14},{n:'Eraser',r:.18},{n:'Tape roll',r:.22},{n:'Apple',r:.27},{n:'Rubber band ball',r:.325},{n:'Paint pot',r:.39},{n:'Alarm clock',r:.46},{n:'Basketball',r:.54},{n:'Globe',r:.625},{n:'Gold medal',r:.72}];
export const TOP=ITEMS.length-1,GUM=-1,GUMR=.19,GUMHITS=2;     // gum never merges: two merges right beside it tear it loose
export const FULL=2.4;                                        // seconds something may stick out over the zipper
export const POWERS={shake:{n:'Shake',d:'Shake the backpack so things settle and meet'},erase:{n:'Erase',d:'Tap one thing to rub it out'},level:{n:'Level up',d:'Tap one thing to turn it into the next one'}},HOLD=2;
const G=9.5,HZ=60,SUB=6,H=1/HZ/SUB,MU=.32,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const heavy=r=>Math.pow(r,1.5);                               // big things are heavier, but not so much that they crush the small ones
export const worth=t=>(t+1)*(t+2)/2;                          // points for making this
export const every=p=>p<2?0:Math.max(4,10-p);                 // a gum wad comes after so many drops
export const wait=p=>Math.max(3.2,8.5-.8*(p-1));              // seconds before the hand lets go by itself
export const LINK=1.15;                                       // seconds a merge has to set off the next one
export const PERIOD=24;                                       // drops in one period

export function newGame(rnd=Math.random){
  const g={phase:'play',t:0,score:0,drops:0,period:1,merges:0,best:0,chain:0,most:0,items:[],hand:0,next:0,x:0,cool:.4,fuse:wait(1),gumIn:0,power:0,need:60,charges:0,shaking:0,push:0,danger:0,over:0,events:[]};
  let id=0,hits=new Map(),pairs=[];const tell=(k,o={})=>g.events.push({k,...o});
  // small things come more often than bigger ones
  const pick=()=>{const w=[5,5,4.5,3.5,2.5];let q=rnd()*w.reduce((a,b)=>a+b);for(let i=0;i<w.length;i++)if((q-=w[i])<0)return i;return 0};
  g.hand=pick()%3;g.next=pick()%3;
  const add=(t,x,y,o={})=>{const R=t===GUM?GUMR:ITEMS[t].r,b={id:++id,t,x,y,a:(rnd()-.5)*.7,vx:0,vy:0,w:0,r:R,R,age:0,met:false,out:0,hp:GUMHITS,...o};weigh(b);g.items.push(b);return b};
  const weigh=b=>{const m=heavy(b.R);b.im=1/m;b.ii=2/(m*b.R*b.R)};
  const reach=()=>WIDE/2-ITEMS[g.hand].r-.005;
  g.move=x=>{g.x=clamp(x,-reach(),reach())};
  g.drop=(auto=false)=>{if(g.phase!=='play'||g.cool>0)return false;g.move(g.x);const b=add(g.hand,g.x,DROP,{a:0,vy:-1.5,dropped:true});tell('drop',{b,auto});g.drops++;g.hand=g.next;g.next=pick();g.cool=.5;
    if(g.drops%PERIOD===0){g.period++;tell('period',{p:g.period});if(every(g.period)&&!g.gumIn)g.gumIn=every(g.period)}
    else if(g.gumIn&&--g.gumIn===0){g.gumIn=every(g.period);const r=WIDE/2-GUMR-.05;let x=(rnd()*2-1)*r;if(Math.abs(x-g.x)<.65)x=g.x>0?g.x-.65-rnd()*.3:g.x+.65+rnd()*.3;tell('gum',{b:add(GUM,x,DROP,{vy:-1})})}
    g.fuse=wait(g.period);g.move(g.x);return true};
  /* powers */
  const spend=()=>{g.charges--;tell('spend')};
  g.shake=()=>{if(g.phase!=='play'||!g.charges||g.shaking>0)return false;spend();g.shaking=1.1;tell('shake');return true};
  g.erase=i=>{const b=g.items.find(q=>q.id===i);if(g.phase!=='play'||!g.charges||!b)return false;spend();remove(b);tell('erase',{b});return true};
  g.level=i=>{const b=g.items.find(q=>q.id===i);if(g.phase!=='play'||!g.charges||!b||b.t===GUM||b.t===TOP)return false;spend();remove(b);const n=grow(b.t+1,b.x,b.y,b.vx,b.vy,b.a);g.best=Math.max(g.best,n.t);tell('level',{b:n});return true};
  const remove=b=>{const i=g.items.indexOf(b);if(i>=0)g.items.splice(i,1);b.gone=true};
  // something new swells up from the middle, so it pushes its neighbours instead of blasting them away
  const grow=(t,x,y,vx,vy,a)=>{const R=ITEMS[t].r;return add(t,clamp(x,-WIDE/2+R,WIDE/2-R),Math.max(y,R*.6),{r:R*.62,vx,vy,a,met:true})};
  function merge(a,b){remove(a);remove(b);// a chain: this merge was set off by another one, which made or pushed one of the two. A merge the hand makes itself starts at 1, so dropping fast is no chain
    const link=q=>q.link&&g.t-q.linked<LINK?q.link:0,byHand=q=>q.dropped&&q.age<LINK;g.chain=byHand(a)||byHand(b)?1:1+Math.max(link(a),link(b));g.lastMerge=g.t;const tie=q=>{q.link=g.chain;q.linked=g.t};g.most=Math.max(g.most,g.chain);g.merges++;const x=(a.x+b.x)/2,y=(a.y+b.y)/2,t=a.t+1,by=Math.min(g.chain,8);let pts,n=null;
    if(a.t===TOP){pts=250*by;tell('medals',{x,y,pts,chain:g.chain})}else{pts=worth(t)*by;n=grow(t,x,y,(a.vx+b.vx)/2,(a.vy+b.vy)/2,(a.a+b.a)/2);tie(n);if(t>g.best){g.best=t;tell('first',{t})}tell('merge',{b:n,x,y,t,pts,chain:g.chain})}
    g.score+=pts;g.power+=2+t+Math.max(0,g.chain-1)*3;while(g.power>=g.need&&g.charges<HOLD){g.power-=g.need;g.need=Math.min(150,g.need+12);g.charges++;tell('charge')}g.power=Math.min(g.power,g.need);
    const R=n?n.R:ITEMS[TOP].r;for(const q of g.items.slice()){if(q===n)continue;const dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy)||1;if(d<R+q.r+.14){if(q.t===GUM){q.hp--;tell('tear',{b:q});if(q.hp<=0){remove(q);g.score+=15;tell('gumoff',{b:q})}}tie(q);q.vx+=dx/d*.35;q.vy+=dy/d*.35}}}
  /* what touches what: found once a step, solved in small steps (soft contacts, like a modern physics engine, so tall piles stay calm) */
  function touch(){const l=g.items,keep=new Map();pairs=[];const con=(a,b,k,q)=>{const o=hits.get(k),c={a,b,k,n:o?o.n:0,f:o?o.f:0,...q};keep.set(k,c);pairs.push(c)};
    for(let i=0;i<l.length;i++){const a=l[i];for(let j=i+1;j<l.length;j++){const b=l[j],R=a.r+b.r+.03,dx=b.x-a.x,dy=b.y-a.y;if(dx*dx+dy*dy<R*R)con(a,b,a.id*1e5+b.id)}
      if(a.y-a.r<.03)con(a,null,-a.id*4,{wall:0});if(a.x-a.r<-WIDE/2+.03)con(a,null,-a.id*4-1,{wall:1});if(a.x+a.r>WIDE/2-.03)con(a,null,-a.id*4-2,{wall:2});if(a.r<ROUND&&a.y<ROUND&&Math.abs(a.x)>WIDE/2-ROUND)con(a,null,-a.id*4-3,{wall:3})}hits=keep}
  // from a to b, and how far apart they are
  function between(c){const{a,b}=c;if(b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6;c.nx=dx/d;c.ny=dy/d;c.s=d-a.r-b.r}else if(c.wall===0){c.nx=0;c.ny=-1;c.s=a.y-a.r}else if(c.wall===1){c.nx=-1;c.ny=0;c.s=a.x-a.r+WIDE/2}else if(c.wall===2){c.nx=1;c.ny=0;c.s=WIDE/2-a.x-a.r}
    else{const cx=Math.sign(a.x)*(WIDE/2-ROUND),dx=a.x-cx,dy=a.y-ROUND,d=Math.hypot(dx,dy)||1e-6;c.nx=dx/d;c.ny=dy/d;c.s=ROUND-a.r-d;if(dy>0||dx*cx<0)c.s=1}}
  const push=(c,p,x,y,j)=>{const{a,b}=c;a.vx-=x*p*a.im;a.vy-=y*p*a.im;a.w-=(c.nx*y-c.ny*x)*a.r*p*a.ii;if(b){b.vx+=x*p*b.im;b.vy+=y*p*b.im;b.w-=(c.nx*y-c.ny*x)*b.r*p*b.ii}};
  function solve(soft){for(const c of pairs){const{a,b}=c;between(c);const bx=b?b.vx:g.push,by=b?b.vy:0,k=1/(a.im+(b?b.im:0)),vn=(bx-a.vx)*c.nx+(by-a.vy)*c.ny;let bias=0,ms=1,is=0;
      if(c.s>0)bias=c.s/H;else if(soft){bias=Math.max(c.s*38,-2.4);ms=.86;is=.14}
      let p=-k*ms*(vn+bias)-is*c.n;const n=Math.max(0,c.n+p);p=n-c.n;c.n=n;push(c,p,c.nx,c.ny);
      const tx=-c.ny,ty=c.nx,vt=((b?b.vx:g.push)-a.vx)*tx+((b?b.vy:0)-a.vy)*ty-(a.w*a.r+(b?b.w*b.r:0)),kt=1/(a.im+a.r*a.r*a.ii+(b?b.im+b.r*b.r*b.ii:0));let f=-kt*vt;const m=MU*c.n,F=clamp(c.f+f,-m,m);f=F-c.f;c.f=F;push(c,f,tx,ty)}}
  function physics(){g.push=0;if(g.shaking>0){g.shaking=Math.max(0,g.shaking-1/HZ);g.push=Math.sin(g.t*30)*2.6*Math.min(1,g.shaking*3);for(const b of g.items)if(rnd()<.12)b.vy+=rnd()*.9}
    for(const b of g.items)if(b.r<b.R)b.r=Math.min(b.R,b.r+b.R*3.4/HZ);touch();const speed=new Map(pairs.map(c=>{between(c);const{a,b}=c;return[c,((b?b.vx:0)-a.vx)*c.nx+((b?b.vy:0)-a.vy)*c.ny]}));
    for(let s=0;s<SUB;s++){for(const b of g.items)b.vy-=G*H;for(const c of pairs){between(c);push(c,c.n,c.nx,c.ny);push(c,c.f,-c.ny,c.nx)}solve(true);for(const b of g.items){b.x+=b.vx*H;b.y+=b.vy*H;b.a+=b.w*H}solve(false)}
    // a little bounce, and everything calms down
    for(const c of pairs){const v=speed.get(c),{a,b}=c;if(c.n>0){if(!a.met||b&&!b.met||v<-1.6)tell('knock',{x:a.x+c.nx*a.r,y:a.y+c.ny*a.r,v:-v,t:b&&b.r<a.r?b.t:a.t});a.met=true;if(b)b.met=true;if(v<-1){const k=1/(a.im+(b?b.im:0));push(c,-v*.13*k,c.nx,c.ny)}}}
    for(const b of g.items){b.vx*=.998;b.vy*=.998;b.w*=.985;const s=Math.hypot(b.vx,b.vy);if(s>9){b.vx*=9/s;b.vy*=9/s}b.x=clamp(b.x,-WIDE/2+b.r*.9,WIDE/2-b.r*.9);b.y=Math.max(b.y,b.r*.9)}}
  g.step=()=>{const dt=1/HZ;if(g.phase!=='play')return;g.t+=dt;g.cool=Math.max(0,g.cool-dt);if(!g.cool){g.fuse-=dt;if(g.fuse<=0)g.drop(true)}physics();
    for(const c of pairs)if(c.b&&!c.a.gone&&!c.b.gone&&c.a.t===c.b.t&&c.a.t!==GUM&&c.s<.012&&(c.n>0||c.s<=0))merge(c.a,c.b);
    if(g.chain&&g.t-g.lastMerge>=LINK)g.chain=0;
    // over the zipper for too long
    let worst=0;for(const b of g.items){b.age+=dt;b.out=b.met&&b.age>.6&&b.y+b.r>LINE?b.out+dt:Math.max(0,b.out-dt*3);worst=Math.max(worst,b.out)}if(worst>.5&&g.danger<=.5)tell('warn');g.danger=worst;
    if(worst>=FULL){g.phase='over';tell('over',{b:g.items.find(b=>b.out>=FULL)})}};
  return g}
