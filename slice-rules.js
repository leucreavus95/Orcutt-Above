/* The rules of Slice Day: the scissors, the tables, what can be cut and what can't. No picture and no sound here, so bots can play it too (tools/slice/bot.mjs).
   Everything happens on a flat plane seen from the side: x runs to the right, y up. The angle a is where the blades point: 0 is right, -90 degrees is down.
   One button: every press throws the scissors up and forward and turns them over once. Blades cut and stick; the handles bounce off. */
export const D=Math.PI/180;
export const CUT={up:9,on:4.3,fall:20.5,flip:.46,rest:25*D,slow:2.1,blade:1.3,grip:-.78,gripR:.42,top:9.2,spares:3};
export const POWERS={giant:7,rubber:9,gold:8};
// width and height of everything that can be cut
export const KINDS={pencil:[.36,1.9],crayon:[.46,1.35],marker:[.46,1.6],roll:[.62,1.7],glue:[.6,1.3],carrot:[.5,1.6],milk:[.78,1.3],
  eraser:[1.15,.58],clay:[.95,.8],sticky:[.95,.62],sponge:[1.25,.62],apple:[.95,.92],orange:[.95,.92],kiwi:[.8,.74],cheese:[1.15,.62],bread:[1.2,.7],
  melon:[1.75,1.5],ream:[1.7,1.2],lantern:[1,1.05],star:[1,1],gift:[1.15,1.15]};
export const ROOMS=[{k:'art',n:'Art Room',tall:['pencil','crayon','roll'],stack:['clay','eraser','apple'],big:['melon'],hang:['lantern','star']},
  {k:'lunch',n:'Lunch Room',tall:['carrot','milk'],stack:['orange','apple','kiwi','cheese','bread'],big:['melon'],hang:['lantern','orange']},
  {k:'supply',n:'Supply Room',tall:['marker','glue','pencil'],stack:['sticky','sponge','eraser'],big:['ream'],hang:['star','sticky']},
  {k:'night',n:'Night Art Show',tall:['crayon','roll','pencil'],stack:['clay','apple','sticky'],big:['melon','ream'],hang:['star','lantern']}];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a=(a+Math.PI)%(Math.PI*2);return(a<0?a+Math.PI*2:a)-Math.PI};
export const hard=n=>1-Math.exp(-n/3.6);
// a straight line from p to q and a box around (x, y): do they touch?
function crosses(px,py,qx,qy,x0,x1,y0,y1){let a=0,b=1;const dx=qx-px,dy=qy-py;for(const[p,d,l,h]of[[px,dx,x0,x1],[py,dy,y0,y1]]){if(Math.abs(d)<1e-9){if(p<l||p>h)return false;continue}let s=(l-p)/d,e=(h-p)/d;if(s>e)[s,e]=[e,s];a=Math.max(a,s);b=Math.min(b,e);if(a>b)return false}return true}
const near=(x,y,r,x0,x1,y0,y1)=>Math.hypot(x-clamp(x,x0,x1),y-clamp(y,y0,y1))<r;
// where a ruler is at a moment; some slide up and down
export const rulerY=(r,t)=>r.y+(r.move?Math.sin(t*r.speed+r.off)*r.move:0);

/* one level: tables with gaps between them, things to cut on them and above them, rulers in the way, and a wall of targets at the end */
export function makeLevel(n,rnd,opt={}){
  const h=opt.hard??hard(n),room=ROOMS[n%ROOMS.length],L={n,h,room,tables:[],items:[],rulers:[],hints:[],wall:0,bands:[]},any=l=>l[Math.floor(rnd()*l.length)],rr=(a,b)=>mix(a,b,rnd());let id=0,x=-3,y=0,since=0,gift=false;
  const len=opt.len??Math.min(120,72+n*9),put=(k,x,y,col)=>{const[w,H]=KINDS[k],it={k,id:id++,x,y:y+H/2,w,h:H,tint:Math.floor(rnd()*6),col,vy:0};it.rest=it.y;L.items.push(it);return it},ruler=(k,x,y,w,H,o={})=>L.rulers.push({k,id:id++,x,y,w,h:H,...o});
  const pile=(k,x,y,n)=>{const col=[];for(let i=0,q=y;i<n;i++){col.push(put(k,x,q,col));q+=KINDS[k][1]}return col};
  const PART={row(x,y){const k=any(room.tall),s=KINDS[k][0]+.16,m=3+Math.floor(rnd()*4);for(let i=0;i<m;i++)put(k,x+s*(i+.5),y);return m*s},
    tower(x,y){const k=any(room.stack),w=KINDS[k][0];pile(k,x+w/2,y,2+Math.floor(rnd()*4));return w},
    steps(x,y){const k=any(room.stack),s=KINDS[k][0]+.08,l=any([[1,2,3],[1,2,1],[3,2,1],[2,3,2],[1,2,3,2]]);l.forEach((m,i)=>pile(k,x+s*(i+.5),y,m));return l.length*s},
    big(x,y){const k=any(room.big),w=KINDS[k][0];put(k,x+w/2,y);if(rnd()<.5){const t=pile(any(room.stack),x+w/2,y+KINDS[k][1],1),b=L.items[L.items.length-2];b.col=t[0].col;b.col.unshift(b)}return w},
    // rulers: standing, lying flat with something to cut above, and one from the ceiling
    up(x,y){const H=rr(1.5,2.1+h*1.2);ruler('up',x+.9,y+H/2,.42,H);const k=any(room.stack);pile(k,x+2.7,y,1+Math.floor(rnd()*3));return 3.3},
    flat(x,y){const w=rr(1.8,2.4+h*1.4);ruler('flat',x+w/2,y+.13,w,.26);for(let i=0;i<Math.round(w);i++)put(any(room.hang),x+.5+i*(w-1)/Math.max(1,Math.round(w)-1),y+1.9+rr(0,.9));return w},
    gate(x,y){const low=y+rr(5.2,5.8-h*.9);ruler('hang',x+.8,(low+13)/2,.42,13-low);if(h>.45&&rnd()<h*.6)ruler('up',x+.8,y+.45,.42,.9);else put(any(room.tall),x+.8,y);return 1.6}};
  const easy={row:4,tower:3.4,steps:2.4,big:1.3},bad={up:2,flat:h>.12?1.3:0,gate:h>.12?1.3:0};
  const draw=o=>{let s=0,r;for(const k in o)s+=o[k];r=rnd()*s;for(const k in o)if((r-=o[k])<=0)return k;return Object.keys(o)[0]};
  for(let i=0;x<len;i++){const w=i?rr(7.5,12.5-h*2.5):n?11:17,t={id:i,x0:x,x1:x+w,y};L.tables.push(t);let q=x+(i?1.9:n?5.5:6.2);
    if(!i&&!n){pile('clay',q+.5,0,3);PART.row(q+2.6,0);L.hints.push({x:-3,k:'flip'},{x:3,k:'fall'});q+=8.4}
    while(q<t.x1-1.1){let k=since>(n?1:4)&&x>(n?5:28)&&rnd()<.24+h*.36?draw(bad):draw(easy);if(opt.only)k=opt.only;if(bad[k]!==undefined){if(q+3.4>t.x1)break;since=0;if(!n&&!L.hints.some(o=>o.k==='ruler'))L.hints.push({x:q-6,k:'ruler'})}else since++;
      const a=L.items.length,used=PART[k](q,t.y);if(q+used>t.x1-.2&&bad[k]===undefined){L.items.length=a;break}q+=used+rr(1.3,2.5)}
    x=t.x1;if(x>=len)break;const g=i?rr(1.8,2.6+h*2.4):2,up=rr(-1.2,1.3);y=clamp(t.y+up,-1.2,1.8);const mid=x+g/2,over=Math.max(t.y,y);
    // over a gap: something to cut on the way, or a ruler that slides up and down
    if(h>.2&&g>2.6&&rnd()<h*.55)ruler('slide',mid,over+2.6,.42,2,{move:rr(1.4,2.3),speed:rr(1.1,1.5+h*.7),off:rr(0,6)});
    else if(!gift&&x>len*.3&&rnd()<.6){gift=true;put('gift',mid,over+rr(2.4,3.2)).p=['giant','rubber','gold'][(n+Math.floor(rnd()*2))%3]}
    else if(rnd()<.75){const k=any(room.hang),m=1+Math.floor(g/1.25);for(let j=0;j<m;j++)put(k,mid+(j-(m-1)/2)*1.2,over+1.5+Math.sin((j+.5)/m*Math.PI)*1.1)}
    x+=g}
  // the end: a clear table and the wall. The best target is the smallest
  const last={id:99,x0:x+2,x1:x+15,y:0};L.tables.push(last);L.wall=last.x1-1;
  const B=[[1,1.5],[2,1.7],[3,1.4],[2,1.5],[5,1.05]];if(n>1)B[0]=[8,.8];if(n>4)B[1]=[12,.65];for(let i=B.length;--i;){const j=Math.floor(rnd()*(i+1));[B[i],B[j]]=[B[j],B[i]]}let b=.7;const f=8/B.reduce((s,q)=>s+q[1],0);L.bands.push({m:1,y0:-1,y1:b});for(const[m,H]of B){L.bands.push({m,y0:b,y1:b+H*f});b+=H*f}L.bands[L.bands.length-1].y1=20;L.best=Math.max(...B.map(q=>q[0]));L.edge=b;
  // nothing hangs inside a ruler's way
  L.items=L.items.filter(i=>!L.rulers.some(r=>Math.abs(r.x-i.x)<(r.w+i.w)/2+.12&&Math.abs(r.y-i.y)<(r.h+i.h)/2+(r.move||0)+.1));
  // and nothing hangs inside something else
  {const kept=[];for(const i of L.items)if(i.col||!kept.some(k=>Math.abs(k.x-i.x)<(k.w+i.w)/2+.04&&Math.abs(k.y-i.y)<(k.h+i.h)/2+.04))kept.push(i);L.items=kept}
  L.total=L.items.length;
  // what stands on nothing hangs from a string
  for(const i of L.items)i.air=!i.col&&!L.tables.some(b=>i.x>b.x0&&i.x<b.x1&&Math.abs(i.y-i.h/2-b.y)<.05);return L}

export function newGame(rnd=Math.random,opt={}){
  const G={phase:'ready',t:0,score:0,part:0,level:0,spares:CUT.spares,free:2,cuts:0,chain:0,best:0,mode:'fly',wait:0,events:[],power:{giant:0,rubber:0,gold:0},L:null,c:null,cleared:0};const say=(k,o={})=>G.events.push({k,...o});
  const big=c=>c.big?1.5:1;
  const place=(c,x,y,a=-72*D)=>Object.assign(c,{x:x-Math.cos(a)*CUT.blade*big(c),y:y-.22-Math.sin(a)*CUT.blade*big(c),a,vx:0,vy:0,w:0,turn:0,stuck:true,deaf:0});
  /* one step of the scissors. do() is told what they touch, so the same step serves the game and a bot that only imagines it */
  function move(c,dt,press,t,touch){
    if(press){c.vy=CUT.up;c.vx=CUT.on;c.turn=wrap(c.a-CUT.rest);if(c.turn<0)c.turn+=Math.PI*2;if(c.turn<150*D)c.turn+=Math.PI*2;c.w=-c.turn/CUT.flip;if(c.stuck)c.lift=.13;c.stuck=false;c.deaf=c.was?.12:0;c.was=0}
    if(c.stuck)return;
    if(c.turn>0){c.turn+=c.w*dt;if(c.turn<=0)c.w=-CUT.slow*2}else c.w+=(-CUT.slow-c.w)*Math.min(1,dt*9);
    c.a+=c.w*dt;c.vy-=CUT.fall*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.y>CUT.top){c.y=CUT.top;c.vy=Math.min(c.vy,0)}c.deaf=Math.max(0,c.deaf-dt);c.lift=Math.max(0,(c.lift||0)-dt);
    const s=big(c),X=Math.cos(c.a),Y=Math.sin(c.a),r=.07*s,px=c.x+X*.05*s,py=c.y+Y*.05*s,qx=c.x+X*CUT.blade*s,qy=c.y+Y*CUT.blade*s,gx=c.x+X*CUT.grip*s,gy=c.y+Y*CUT.grip*s,gr=CUT.gripR*s,L=G.L;
    const blade=(x,y,w,h,m=r)=>crosses(px,py,qx,qy,x-w/2-m,x+w/2+m,y-h/2-m,y+h/2+m),grip=(x,y,w,h,m=0)=>near(gx,gy,gr-m,x-w/2,x+w/2,y-h/2,y+h/2);
    for(const o of L.rulers){if(Math.abs(o.x-c.x)>4)continue;const y=rulerY(o,t);if(blade(o.x,y,o.w,o.h,.02)||grip(o.x,y,o.w,o.h,.06)){if(touch.ruler(o,y)){return}c.vx=c.x<o.x?-2.4:3;c.vy=6.5;c.turn=Math.PI*2;c.w=-c.turn/.6;return}}
    for(const o of L.items){if(o.gone||Math.abs(o.x-c.x)>4||touch.had(o))continue;if(blade(o.x,o.y,o.w,o.h))touch.cut(o);
      else if(!c.deaf&&c.turn<=0&&grip(o.x,o.y,o.w,o.h,.1)){c.vx=c.x<o.x?-2.2:2;c.vy=Math.max(5,c.vy);c.turn=Math.PI*2+wrap(c.a-CUT.rest);c.w=-c.turn/.62;c.deaf=.3;touch.bonk(o)}}
    if(qx>=L.wall&&qy>-.3){if(X>.25){const m=L.bands.find(b=>qy<b.y1);c.x=L.wall+.25-X*CUT.blade*s;c.vx=c.vy=c.w=c.turn=0;c.stuck=true;touch.wall(m,qy);return}}
    if(gx+gr>=L.wall){c.x-=gx+gr-L.wall;if(c.vx>0){c.vx=-2.4;c.vy=Math.max(c.vy,4);c.turn=Math.PI*2+wrap(c.a-CUT.rest);c.w=-c.turn/.62;c.deaf=.3;touch.bonk(null)}}
    for(const b of L.tables){if(c.x+3<b.x0||c.x-3>b.x1)continue;const mid=(b.x0+b.x1)/2,w=b.x1-b.x0;
      // blades first: they stick. A table edge just missed still counts
      if(!c.lift&&Y<.1&&blade(mid,b.y-.4,w,.8,0)){const down=b.y-qy;if(qx<b.x0+.1&&c.y<b.y-.5&&down>1.3)continue;const a=clamp(wrap(c.a),-148*D,-32*D),tx=clamp(qx,b.x0+.3,b.x1-.3);place(c,tx,b.y,a);c.was=1;touch.stick(b);return}
      if(!c.deaf&&c.vy<0&&grip(mid,b.y-.4,w,.8)&&gy>b.y-.2){c.y+=b.y+gr-gy>0?b.y+gr-gy:0;c.vy=6.6;c.vx=-1.5;c.turn=Math.PI*2+wrap(c.a-CUT.rest);c.w=-c.turn/.6;c.deaf=.2;touch.bonk(b);return}}
    if(c.y<-6)touch.fell()}
  const add=n=>{const p=n*(G.power.gold>0?2:1);G.score+=p;G.part+=p;return p};
  function lose(why,o={}){G.mode='lost';G.wait=why==='fell'?.75:.95;G.chain=0;const early=!G.level&&G.free>0;if(early)G.free--;else G.spares--;say('lost',{why,free:early,left:G.spares,...o})}
  const world={had:()=>false,
    ruler(o,y){if(G.power.rubber>0){say('rubber',{o});G.chain=0;return false}lose('ruler',{o,y});return true},
    cut(o){o.gone=true;G.cuts++;G.chain++;G.best=Math.max(G.best,G.chain);let fall=0;if(o.col)for(const q of o.col){if(q===o)fall=o.h;else if(fall&&!q.gone)q.rest-=fall}
      const p=add(Math.min(G.chain,10));if(o.k==='gift'){G.power[o.p]=POWERS[o.p];if(o.p==='giant')G.c.big=true;say('power',{p:o.p,o})}say('cut',{o,p,n:G.chain});G.done=(G.done||0)+1},
    bonk(o){G.chain=0;say('bonk',{o})},stick(b){G.chain=0;G.safe={x:G.c.x,y:b.y};say('stick',{b})},fell(){lose('fell')},
    wall(b,y){const all=G.done>=G.L.total*.9;if(all){G.score+=50;G.part+=50}const p=G.part*(b.m-1);G.score+=p;G.mode='bank';G.wait=2.1;const top=b.m===G.L.best,spare=top&&G.spares<CUT.spares;if(spare)G.spares++;G.cleared++;say('wall',{m:b.m,p,y,all,top,spare,b,part:G.part,done:G.done,total:G.L.total})}};
  function open(n){G.level=n;G.L=makeLevel(n,rnd,opt);G.part=0;G.done=0;G.chain=0;G.told=0;G.mode='fly';G.c={big:false};for(const k in G.power)G.power[k]=0;place(G.c,0,0);G.c.was=1;say('level',{n})}
  // put back on the last table that was reached
  function back(){const x=G.c.x,ok=(X,Y)=>!G.L.rulers.some(r=>Math.abs(r.x-X)<1.5&&r.k!=='hang'),l=G.L.tables.filter(b=>b.x0<x).reverse();let b=l.find(b=>ok(b.x0+1.2,b.y))||G.L.tables[0];const X=b.x0+(b.id?1.1:3);for(const k in G.power)G.power[k]=0;G.c={big:false};place(G.c,X,b.y);G.c.was=1;for(const o of G.L.items)if(!o.gone&&Math.abs(o.x-X)<1.3&&o.y<b.y+3.2)o.gone=true;G.mode='fly';say('back')}
  G.start=()=>{G.phase='run';open(opt.level||0)};G.open=open;G.back=back;
  // I.press is true for the one step in which the button goes down
  G.step=(dt,I)=>{if(G.phase!=='run')return;const slow=1+G.L.h*.22,d=dt*slow;G.t+=dt;
    for(const o of G.L.items)if(!o.gone&&o.y>o.rest){o.vy+=22*d;o.y=Math.max(o.rest,o.y-o.vy*d);if(o.y===o.rest)o.vy=0}
    if(G.mode==='lost'){G.wait-=dt;const c=G.c;c.vy-=CUT.fall*d;c.x+=c.vx*d;c.y+=c.vy*d;c.a+=c.w*d;if(G.wait<=0){if(G.spares<0){G.phase='over';say('over')}else back()}return}
    if(G.mode==='bank'){if((G.wait-=dt)<=0)open(G.level+1);return}
    if(!G.c.stuck)for(const k in G.power)if(G.power[k]>0&&(G.power[k]-=dt)<=0){G.power[k]=0;if(k==='giant')G.c.big=false;say('end',{p:k})}
    while(G.told<G.L.hints.length&&G.c.x>G.L.hints[G.told].x)say('hint',{h:G.L.hints[G.told++].k});
    const press=!!I.press;if(press)say('flip',{n:G.c.stuck?0:1});move(G.c,d,press,G.t,world);
    if(G.mode==='lost'){const c=G.c;if(G.events.some(e=>e.why==='ruler')){c.vx=-2.6;c.vy=6;c.w=9}}};
  /* for bots: what happens if the button is pressed at these moments (seconds from now)? Nothing in the game changes */
  G.peek=(plan,T,dt=1/30)=>{const c={...G.c},had=new Set(),out={cuts:0,dead:false,m:0,bonk:0,stick:0};let t=0,i=0,ch=G.chain,stop=false;const slow=1+G.L.h*.22,see={had:o=>had.has(o),cut:o=>{had.add(o);ch++;out.cuts+=Math.min(ch,10)+(o.k==='gift'?8:0)},ruler:()=>{if(G.power.rubber>t)return false;out.dead=stop=true;return true},bonk:()=>{ch=0;out.bonk++},stick:()=>{ch=0;out.stick++},fell:()=>{out.dead=stop=true},wall:b=>{out.m=b.m;stop=true}};
    while(t<T&&!stop){let p=false;if(i<plan.length&&t>=plan[i]-1e-6){p=true;i++}move(c,dt*slow,p,G.t+t,see);t+=dt}out.c=c;out.t=t;return out};
  G.points=()=>Math.floor(G.score);G.lose=lose;return G}
