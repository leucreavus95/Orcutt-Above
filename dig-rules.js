/* The rules of Sandbox Dig: you sit in a little digger, dig under the sandbox, bring treasure home, buy better parts, and fetch the giant dinosaur skull before recess ends.
   No picture in here: dig3d.js draws it, tools/dig/bot.mjs plays it alone.
   The ground is a grid, one step wide and high. x runs from 0 to W, y is how deep you are (below 0 is the air over the sandbox). */
export const W=15,DEEP=54,DAY=250,R=.4;
export const SAND=1,CLAY=2,STONE=3,DARK=4,ROCK=9,HARD=[0,1.1,2.2,4.6,8],LAYERS=[[0,SAND,'Sand'],[12,CLAY,'Clay'],[27,STONE,'Stone'],[41,DARK,'Dinosaur land']];
export const THINGS={marble:{n:'Marble',v:6},car:{n:'Toy car',v:14},coin:{n:'Gold coin',v:30},bone:{n:'Old bone',v:55},gem:{n:'Crystal',v:95},egg:{n:'Dinosaur egg',v:170}};
export const SHOP={drill:{n:'Drill',d:['Steel drill, digs much faster','Big drill, clay is like sand','Diamond drill, eats stone'],cost:[40,190,560]},battery:{n:'Battery',d:['Second battery','Four batteries','Eight batteries'],cost:[35,160,460]},bag:{n:'Trailer',d:['Room for 12 things','Room for 18 things','Room for 26 things'],cost:[30,130,340]},fans:{n:'Fans',d:['Big fans, quick way up','Four fans, very quick'],cost:[60,260]}};
export const POWER=[1,1.75,2.9,4.6],CHARGE=[34,50,74,108],ROOM=[7,12,18,26],LIFT=[6.2,9,12.5],SKULL={c:7,r:DEEP-2};
const HOME=x=>x>10.6;

export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:DAY,score:0,money:0,earned:0,sold:0,trips:0,deep:0,events:[],up:{drill:0,battery:0,bag:0,fans:0},bag:[],lost:[],dig:null,skull:null,won:false,empty:0,moles:[],at:0,
    p:{x:5.5,y:-R,vx:0,vy:0,face:1,hit:0,on:true,charge:CHARGE[0],up:false}},say=(k,o={})=>G.events.push({k,...o}),p=G.p;
  // the ground
  const cell=G.cell=new Uint8Array(W*(DEEP+1)),item=G.item=new Array(W*(DEEP+1)).fill(null),I=(c,r)=>r*W+c;
  for(let r=0;r<=DEEP;r++)for(let c=0;c<W;c++){const base=LAYERS.reduce((m,l)=>r>=l[0]?l:m)[1],next=Math.min(4,base+1);let k=rnd()<.1&&r>5?next:base;if(r===0&&c>10||r===DEEP)k=ROCK;else if(r>4&&rnd()<.035+r*.0012)k=ROCK;cell[I(c,r)]=k;
    if(k!==ROCK&&r>0&&rnd()<.135){const q=r/DEEP+rnd()*.24-.1,l=['marble','car','coin','bone','gem','egg'];item[I(c,r)]=l[Math.max(0,Math.min(5,Math.floor(q*5.6)))]}}
  // round the skull it is empty enough to reach, and never walled in
  const S=SKULL;for(let c=S.c-2;c<=S.c+2;c++)for(let r=S.r-2;r<DEEP;r++){item[I(c,r)]=null;cell[I(c,r)]=r>=S.r-1&&Math.abs(c-S.c)<=1?0:DARK}
  for(const c of[4,5,6])if(cell[I(c,1)]===ROCK)cell[I(c,1)]=SAND;item[I(5,2)]='marble';item[I(6,3)]='car';item[I(4,4)]='marble';
  for(let r=11,s=1;r<DEEP-5;r+=5+Math.floor(rnd()*2),s=-s)G.moles.push({x:2+rnd()*11,r,v:s*(1.5+r*.02),has:null,wait:0});
  const solid=G.solid=(c,r)=>c<0||c>=W||r>DEEP||(r>=0&&cell[I(c,r)]>0),fill=()=>{p.charge=CHARGE[G.up.battery]};
  G.kind=(c,r)=>r<0||c<0||c>=W||r>DEEP?0:cell[I(c,r)];G.thing=(c,r)=>r<0||c<0||c>=W||r>DEEP?null:item[I(c,r)];G.room=()=>ROOM[G.up.bag];G.full=()=>CHARGE[G.up.battery];
  G.cost=k=>SHOP[k].cost[G.up[k]];G.can=k=>G.cost(k)!==undefined&&G.money>=G.cost(k);G.buy=k=>{if(!G.can(k))return false;G.money-=G.cost(k);G.up[k]++;fill();G.score+=100;say('bought',{g:k});return true};
  G.next=()=>{if(G.phase!=='shop')return;G.phase='play';fill()};
  function home(){fill();if(G.skull==='up'){G.won=true;G.phase='win';G.wait=4.2;G.bonus=1500+Math.ceil(G.left)*10;G.score+=G.bonus;say('win');return}
    if(G.away){G.away=false;G.trips++;const v=G.bag.reduce((s,k)=>s+THINGS[k].v,0);if(v){G.money+=v;G.earned+=v;G.sold+=G.bag.length;G.score+=v*2;say('sold',{v,n:G.bag.length})}G.bag=[];G.phase='shop';G.pause=v?.9:.3}}
  function tow(){G.empty++;say('empty',{n:Math.floor(G.bag.length/2)});if(G.skull==='up')G.skull=null;G.bag=G.bag.slice(0,Math.ceil(G.bag.length/2));G.phase='tow';G.wait=1.7;G.from={x:p.x,y:p.y};G.dig=null}
  G.step=(dt,ix=0,iy=0)=>{if(G.phase==='over')return;G.t+=dt;
    if(G.phase==='win'){if((G.wait-=dt)<=0){G.phase='over';say('over')}return}
    if(G.phase==='shop'){if(G.pause>0&&(G.pause-=dt)<=0)say('shop');return}
    const was=G.left;G.left-=dt;if(was>30&&G.left<=30)say('hurry');if(G.left<=0){G.left=0;G.phase='over';say('over');return}
    if(G.phase==='tow'){G.wait-=dt;const k=Math.min(1,1-G.wait/1.7);p.x=G.from.x+(8.5-G.from.x)*k;p.y=G.from.y+(-R-G.from.y)*k;p.vx=p.vy=0;if(G.wait<=0){p.y=-R;G.away=true;G.phase='play';home()}return}
    p.hit=Math.max(0,p.hit-dt);if(Math.abs(ix)>.3)p.face=Math.sign(ix);p.up=iy<-.35;const c=Math.floor(p.x),r=Math.floor(p.y+R-.02),heavy=G.skull==='up'?.62:1;
    if(p.y>.6)p.charge-=dt*(G.dig?1.25:p.up?1.35:.8);if(p.charge<=0)return tow();
    if(G.dig){const d=G.dig;d.t+=dt;const k=Math.min(1,d.t/d.need);p.x=d.x+(d.c+.5-d.x)*Math.min(1,k*1.15);p.y=d.y+(d.r+1-R-d.y)*k;p.vx=p.vy=0;if(k===1){const i=I(d.c,d.r),kind=cell[i];cell[i]=0;G.dig=null;p.on=!!solid(d.c,d.r+1);say('dug',{c:d.c,r:d.r,kind});const t=item[i];if(t){item[i]=null;if(G.bag.length<ROOM[G.up.bag]){G.bag.push(t);G.score+=10;say('got',{g:t,c:d.c,r:d.r,full:G.bag.length===ROOM[G.up.bag]})}else{G.lost.push({c:d.c,r:d.r,g:t});say('nospace',{c:d.c,r:d.r})}}}}
    else{const v=5.2*(p.hit>0?.4:1),f=1-Math.exp(-dt*12);p.vx+=(ix*v-p.vx)*f;if(p.up)p.vy+=(-LIFT[G.up.fans]*heavy-p.vy)*(1-Math.exp(-dt*5.5));else p.vy=Math.min(13,p.vy+17*dt);
      // along x, then along y
      let nx=p.x+p.vx*dt;const t=Math.floor(p.y-R+.06),b=Math.floor(p.y+R-.06),sx=Math.sign(p.vx),e=Math.floor(nx+sx*R);let side=false;if(sx&&(solid(e,t)||solid(e,b))){nx=sx>0?e-R-.001:e+1+R+.001;p.vx=0;side=true}p.x=Math.max(R,Math.min(W-R,nx));
      let ny=p.y+p.vy*dt;const l=Math.floor(p.x-R+.04),q=Math.floor(p.x+R-.04);p.on=false;if(p.vy>=0){const e=Math.floor(ny+R);if(solid(l,e)||solid(q,e)){if(p.vy>7)say('land',{v:p.vy});ny=e-R;p.vy=0;p.on=true}}else{const e=Math.floor(ny-R);if(e>=0&&(solid(l,e)||solid(q,e))){ny=e+1+R;p.vy=0}}p.y=Math.max(-6,ny);
      if(p.y<-6+.01)p.vy=0;
      if(p.on&&!p.up){const row=Math.floor(p.y+R-.02);let to=null;if(iy>.45&&Math.abs(iy)>=Math.abs(ix)){to=[Math.floor(p.x),row+1]}else if(Math.abs(ix)>.45&&side)to=[Math.floor(p.x)+Math.sign(ix),row];
        if(to&&to[0]>=0&&to[0]<W&&to[1]>=0&&to[1]<=DEEP&&solid(...to)){const k=cell[I(...to)];if(k===ROCK){if(!(G.clunk>G.t)){G.clunk=G.t+.6;say('clunk',{c:to[0],r:to[1]})}}else{G.dig={c:to[0],r:to[1],x:p.x,y:p.y,t:0,need:.34*HARD[k]/POWER[G.up.drill],dir:to[1]>row?0:Math.sign(to[0]-p.x)};say('dig',{kind:k})}}}}
    // things left lying because the trailer was full
    if(G.bag.length<ROOM[G.up.bag])for(const o of G.lost)if(Math.hypot(o.c+.5-p.x,o.r+.55-p.y)<.7){o.gone=true;G.bag.push(o.g);say('got',{g:o.g,c:o.c,r:o.r,full:G.bag.length===ROOM[G.up.bag]});break}G.lost=G.lost.filter(o=>!o.gone);
    // moles run to and fro through the ground and take something from the trailer
    for(const m of G.moles){if((m.wait-=dt)>0)continue;m.x+=m.v*dt;if(m.x<.6&&m.v<0||m.x>W-.6&&m.v>0){m.v=-m.v;m.has=null}else{const n=G.kind(Math.floor(m.x+Math.sign(m.v)*.45),m.r);if(n===ROCK){m.v=-m.v;m.x+=m.v*dt*2}}if(p.hit<=0&&Math.abs(m.x-p.x)<.72&&Math.abs(m.r+.5-p.y)<.75){p.hit=1.1;m.wait=.5;const g=G.bag.pop();p.charge=Math.max(1,p.charge-4);if(g)m.has=g;p.vx=Math.sign(p.x-m.x||1)*5;p.vy=-3;say('mole',{g,x:p.x,y:p.y})}}
    if(!G.skull&&Math.abs(p.x-SKULL.c-.5)<1.25&&Math.abs(p.y-SKULL.r)<1.2){G.skull='up';G.score+=500;say('skull')}
    if(p.y>.8&&!G.away){G.away=true}if(p.y>G.deep){const a=LAYERS.filter(l=>G.deep>=l[0]).length,b=LAYERS.filter(l=>p.y>=l[0]).length;G.score+=(Math.floor(p.y)-Math.floor(G.deep))*5;G.deep=p.y;if(b>a&&b>1)say('layer',{i:b-1})}
    if(p.on&&p.y<0&&G.away)home()};
  return G}

/* ---------- players for the tests ---------- */
export const SKILL={beginner:{lag:.32,side:2,spare:.9,err:.12},middle:{lag:.18,side:3,spare:1.3,err:.05},good:{lag:.08,side:4,spare:1.15,err:.01}};
export function player(k,rnd=Math.random){let t=0,out=[0,0],back=false,want=['drill','battery','bag','fans','drill','bag','battery','drill','battery','fans','bag'];
  return(G,dt)=>{const p=G.p;if(G.phase==='shop'){for(let i=0;i<want.length;i++){const w=want[i];if(G.cost(w)===undefined){want.splice(i--,1);continue}if(G.can(w)){G.buy(w);want.splice(i,1);i=-1}else if(i>1)break}if(G.pause<=0)G.next();back=false;return[0,0]}if(G.phase!=='play')return[0,0];
    t-=dt;if(t>0&&!G.dig)return out;if(G.dig)return[0,0];t=k.lag*(.5+rnd());const c=Math.floor(p.x),r=Math.floor(p.y+R-.02);if(rnd()<k.err)return out=[rnd()<.5?1:-1,0];
    const trip=p.y/(LIFT[G.up.fans]*.8)*1.35*k.spare+4;if(G.bag.length>=G.room()||p.charge<trip||G.skull==='up'||G.left<trip+3)back=true;if(back)return out=up(G,c,r,p);
    if(!p.on&&p.y>0)return out=[Math.abs(c+.5-p.x)>.1?Math.sign(c+.5-p.x)*.5:0,0];if(p.y<0){const l=5+(G.trips%3)*2-2;let hole=-1;for(let i=0;i<W&&hole<0;i++)if(!G.kind(i,0)&&G.trips<99)hole=i;const to=hole>=0&&G.trips%2?hole:Math.min(9,l+(G.trips>>1)%3);if(c!==to||Math.abs(to+.5-p.x)>.25)return out=[Math.sign(to+.5-p.x),0];return out=[0,1]}
    // something good beside us in this row
    let best=null;for(const s of[-1,1])for(let i=1;i<=k.side;i++){const q=c+s*i,n=G.kind(q,r);if(q<0||q>=W||n===ROCK||!G.solid(q,r+1)&&i<k.side&&n===0)break;const g=G.thing(q,r);if(g&&THINGS[g].v>=G.p.y*.5){if(!best||i<best[1])best=[s,i];break}}
    if(best&&p.on)return out=[best[0],0];
    // down, toward where the skull lies
    if(G.kind(c,r+1)!==ROCK&&(Math.abs(c-SKULL.c)<DEEP-r))return out=Math.abs(c+.5-p.x)>.3?[Math.sign(c+.5-p.x),0]:[0,1];const s=c===SKULL.c?(G.kind(c+1,r)===ROCK?-1:1):Math.sign(SKULL.c-c);return out=[G.kind(c+s,r)===ROCK?-s:s,0]}}
// the way home through what has been dug
function up(G,c,r,p){const q=[[c,r]],from=new Map([[r*W+c,-1]]);let end=null;while(q.length){const[a,b]=q.shift();if(b<=0){end=[a,b];break}for(const[x,y]of[[a,b-1],[a-1,b],[a+1,b],[a,b+1]]){if(x<0||x>=W||y<0||y>DEEP||G.kind(x,y)||from.has(y*W+x))continue;from.set(y*W+x,b*W+a);q.push([x,y])}}
  if(!end){if(p.y<.2)return[0,p.y<-1?0:-1];return[c<7?1:-1,0]}let k=end[1]*W+end[0],n=k;if(end[1]===r&&end[0]===c)return p.y<-.9?[1,0]:[0,-1];while(from.get(k)!==r*W+c&&from.get(k)!==-1){n=k;k=from.get(k)}const tc=k%W,tr=Math.floor(k/W),dx=tc+.5-p.x;if(tr<r)return[Math.abs(c+.5-p.x)>.07?Math.sign(c+.5-p.x)*.45:0,-1];if(tr>r)return[0,0];return[Math.sign(dx),p.on?0:p.vy>.5?-1:0]}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<500){const[x,y]=b(G,1/60);G.step(1/60,x,y);for(const e of G.events)if(e.k==='sold')log.push(Math.round(DAY-G.left)+'s $'+e.v+' '+Math.round(G.deep)+'m');else if(e.k==='empty')log.push('empty');G.events.length=0}return Object.assign(G,{log})}
