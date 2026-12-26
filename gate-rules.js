/* The rules of Color Gate, without any picture: a bubble hops up through turning gates and may only touch its own color.
   The bubble is always at x 0; y goes up. A gate has parts that touch x 0 at some height, each in one of four colors (0 to 3). */
export const PAGES=[{n:'The notebook'},{n:'The blueprint'},{n:'The chalkboard'},{n:'The treasure map'},{n:'The night page'}],PER=7,LAST=PAGES.length*PER,HOP=6,FALL=15,BALL=.27,THICK=.26,SEG=1.7,SMALL=1.45;
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mod=(a,b)=>((a%b)+b)%b;
// the color that touches x 0 at height y at time t, or -1
export function touch(o,y,t){const d=y-o.y,near=THICK/2+BALL*.8;
  if(o.k==='cross'){for(let i=0;i<4;i++){const a=o.at+o.w*t+i*TAU/4,ux=Math.cos(a),uy=Math.sin(a),px=-o.x,s=clamp(px*ux+d*uy,.12,o.r),ex=px-ux*s,ey=d-uy*s;if(ex*ex+ey*ey<near*near*.8)return i}return -1}
  if(o.k==='strip'){for(const[e,s]of o.rows)if(Math.abs(d-e)<near)return mod(Math.floor((-(o.at+o.w*s*t))/SEG),4);return -1}
  for(const[r,s]of o.rings)if(Math.abs(Math.abs(d)-r)<near)return mod(Math.floor(mod((d<0?-Math.PI/2:Math.PI/2)-(o.at*s+o.w*s*t),TAU)/(TAU/4)),4);return -1}
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'play',score:0,hearts:3,n:0,page:0,y:0,vy:0,color:0,stars:0,streak:0,longest:0,T:0,t:0,idle:0,floor:0,events:[],teach,gates:[],best:0};
  const say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  const KIND=[['ring','ring','strip'],['ring','cross','strip','ring'],['cross','double','strip2','ring'],['double','cross','strip2','ring'],['double','strip2','cross','double']];
  function add(){const i=g.gates.length,p=g.gates[i-1],k=i/(LAST-1),pg=Math.min(PAGES.length-1,Math.floor(i/PER)),l=KIND[pg];let kind=i<2?'ring':l[Math.floor(rnd()*l.length)];if(p&&kind!=='ring'&&p.kind===kind)kind='ring';
    const way=rnd()<.5?-1:1,w=mix(1.3,1.7,k)*way,o={i,kind,at:r(0,TAU),star:true};
    if(kind==='ring')Object.assign(o,{k:'ring',half:i<2?2.25:r(1.75,2.25),w});if(kind==='ring')o.rings=[[o.half,1]];
    if(kind==='double')Object.assign(o,{k:'ring',half:2.6,rings:[[2.6,1],[1.75,1]],w:w*.75});
    if(kind==='cross')Object.assign(o,{k:'cross',half:1.5,r:1.95,x:(rnd()<.5?-1:1)*1.4,w:w*.72,star:false});
    if(kind==='strip')Object.assign(o,{k:'strip',half:.2,rows:[[0,1]],w:mix(1.3,2.2,k)*way,star:false});
    if(kind==='strip2')Object.assign(o,{k:'strip',half:1.3,rows:[[-1.3,1],[1.3,-1]],w:mix(1.1,1.6,k)*way});
    const base=p?p.y+p.half+.95:0;o.floor=base;o.y=base+1.75+o.half;o.next=o.y+o.half+1.05;g.gates.push(o)}
  while(g.gates.length<5)add();
  const recolor=()=>{const c=g.color;while(g.color===c)g.color=Math.floor(rnd()*4)};
  function pop(why){g.hearts--;g.streak=0;g.mode='pop';g.T=0;say('pop',{why,y:g.y});if(g.hearts<=0){g.phase='over';say('over')}}
  g.color=Math.floor(rnd()*4);
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    if(g.mode==='pop'){if(g.T>1.1){g.mode='play';g.T=0;g.idle=0;g.y=g.floor;g.vy=0;const o=g.gates[g.n];if(o&&o.got){o.got=false}say('back')}return}
    if(I.tap){g.vy=HOP;say('hop')}g.vy-=FALL*dt;g.vy=Math.max(g.vy,-7);g.y+=g.vy*dt;if(g.y<g.floor){if(g.vy<-2)say('land');g.y=g.floor;g.vy=0}
    const o=g.gates[g.n];g.idle+=dt;const calm=g.teach&&g.n<2;if(!calm&&g.idle>15&&!g.told){g.told=true;say('hurry')}if(!calm&&g.idle>20)return pop('slow');
    const bad=q=>{const c=touch(o,g.y,g.t+q);return c>=0&&c!==g.color};const slip=g.n<5?.2:.1;if(bad(0)&&bad(-slip)&&bad(slip))return pop('color');   // a brush with the edge of a color is forgiven
    if(o.star&&!o.got&&Math.abs(g.y-o.y)<.6){o.got=true;g.stars++;g.score+=10;say('star',{y:o.y})}
    if(g.y>o.next){g.n++;g.streak++;g.longest=Math.max(g.longest,g.streak);const fast=g.idle<4.5,p=20+(fast?10:0)+Math.min(20,g.streak*2);g.score+=p;g.floor=o.next-.1;g.idle=0;g.told=false;say('gate',{p,fast,y:o.next});while(g.gates.length<Math.min(LAST,g.n+5))add();
      if(g.n>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over');return}recolor();
      const pg=Math.floor(g.n/PER);if(pg>g.page){g.page=pg;g.score+=50;const heart=g.hearts<3;if(heart)g.hearts++;say('page',{pg,heart})}}};
  return g}
