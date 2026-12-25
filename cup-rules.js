/* The rules of Hamster Cup: train the class hamster in running, climbing and swimming, then race for three cups. One button for everything. No picture in here.
   A way is a list of parts {k:'run'|'climb'|'swim'|'slide', len}; s is how far along it somebody is.
   run: tap jumps. climb: tap changes the side of the pole. swim: hold dives, let go floats up. */
export const CUPS=[{n:'Class Cup',need:3,skill:33,way:[['run',30],['climb',10],['run',9],['slide',16.7],['swim',20],['run',16]]},{n:'School Cup',need:2,skill:68,way:[['run',24],['swim',26],['run',12],['climb',14],['run',12],['slide',23.4],['run',22]]},{n:'City Cup',need:1,skill:102,way:[['run',26],['climb',12],['run',12],['slide',20],['swim',28],['run',14],['climb',12],['run',10],['slide',20],['run',18]]}];
export const SKILLS=['run','climb','swim'],TRAIN=16,PER=2,DEEP=2.1,JUMP=7.4,GRAV=21,STUN=.75,NAMES=['Biscuit','Pepper','Coco','Snowball'];
export const speed=(k,l)=>k==='slide'?12:k==='run'?5.2+l*.05:k==='climb'?2.9+l*.034:3.7+l*.042;
export function layout(way){let s=0,x=0,y=0;return way.map(([k,len])=>{const p={k,len,s,x,y,dx:k==='climb'?0:k==='slide'?.8:1,dy:k==='climb'?1:k==='slide'?-.6:0};s+=len;x+=p.dx*len;y+=p.dy*len;return p})}
export const at=(L,s)=>{let p=L[0];for(const q of L)if(s>=q.s)p=q;return p};
export function newGame(rnd=Math.random,cup=0){
  const G={phase:'pick',t:0,cup,done:0,skill:{run:0,climb:0,swim:0},score:0,events:[],L:[],things:[],me:null,rivals:[],press:false,left:0,seeds:0,place:0,won:false,kind:'',count:0},say=(k,o={})=>G.events.push({k,...o});let ids=0;
  const runner=(o={})=>({s:0,v:0,y:0,vy:0,side:-1,sx:-1,d:0,stun:0,turbo:0,fin:0,...o});
  function fill(L,train){G.things=[];const add=(k,s,o={})=>G.things.push({id:ids++,k,s,...o});for(const p of L){const v=speed(p.k,train?30:28);let s=p.s+(train?7:p.k==='run'?4:2.5);const end=p.s+p.len-(p.k==='climb'?1.2:2.2);
    while(s<end){if(p.k==='run'){const q=rnd();if(q<.62){add('block',s,{big:q<.22});for(const e of[-1.05,0,1.05])add('seed',s+e,{y:e?1.0:1.42})}else for(const e of[-.8,0,.8])add('seed',s+e,{y:.25});s+=v*(.98+rnd()*.35)}
      else if(p.k==='climb'){const a=rnd()<.5?-1:1;add('shelf',s,{side:a});for(const e of[-.45,.25])add('seed',s+e,{side:-a});s+=v*(.62+rnd()*.25)}
      else if(p.k==='swim'){const q=rnd(),low=q<.5;if(q<.72)add(low?'weed':'duck',s,{d:low?DEEP-.35:.1});const dd=q<.72?(low?.35:1.7):.3+rnd()*1.5;for(const e of[-.7,0,.7])add('seed',s+e,{d:dd});s+=v*(.85+rnd()*.3)}else s=end}}}
  G.train=k=>{if(G.phase!=='pick')return;G.kind=k;G.phase='train';G.left=TRAIN;G.seeds=0;G.L=layout([[k,400]]);if(k!=='run')G.L=layout([[k,400]]);G.me=runner();G.rivals=[];fill(layout([[k,150]]),true);G.count=0;say('train',{s:k})};
  G.race=()=>{G.phase='race';G.L=layout(CUPS[G.cup].way);G.len=G.L[G.L.length-1].s+G.L[G.L.length-1].len;G.me=runner();fill(G.L,false);const c=CUPS[G.cup];G.rivals=NAMES.map((n,i)=>runner({n,i,skill:Object.fromEntries(SKILLS.map((k,j)=>[k,c.skill*(.72+i*.12)*(((i+j)%3===0)?1.35:.85)])),oops:2+rnd()*3}));G.count=2.4;G.fin=0;G.place=0;say('race',{i:G.cup})};
  const rank=()=>1+G.rivals.filter(r=>r.fin?!G.me.fin||r.fin<G.me.fin:r.s>G.me.s).length;G.rank=rank;
  function move(r,dt,skill,mine){const p=at(G.L,r.s);r.stun=Math.max(0,r.stun-dt);r.turbo=Math.max(0,r.turbo-dt);let v=speed(p.k,skill[p.k]||0);if(G.phase==='train')v*=1+.12*(1-G.left/TRAIN);if(r.stun>0)v*=.22;if(r.turbo>0)v*=1.22;r.v+=(v-r.v)*Math.min(1,dt*8);r.s+=r.v*dt;const q=at(G.L,r.s);if(q!==p){r.vy=0;if(q.k!=='run')r.y=0;r.d=0}
    if(q.k==='run'){r.vy-=GRAV*dt;r.y+=r.vy*dt;if(r.y<=0){if(r.y<0&&r.vy<-3&&mine)say('land');r.y=0;r.vy=0}}r.sx+=(r.side-r.sx)*Math.min(1,dt*16);return q}
  G.tap=()=>{const r=G.me;if(!r||G.count>0||!['train','race'].includes(G.phase))return;const p=at(G.L,r.s);if(p.k==='run'){if(r.y<.05){r.vy=JUMP;r.y=.01;say('jump')}}else if(p.k==='climb'){r.side*=-1;say('side')}};
  // hold: is the button down
  G.step=(dt,hold=false)=>{if(G.phase==='over'||G.phase==='pick')return;G.t+=dt;if(G.phase==='after'){if((G.wait-=dt)<=0){if(G.next==='race')G.race();else if(G.next==='over'){G.phase='over';say('over')}else{G.phase='pick';say('pick')}}return}
    if(G.count>0){const c=Math.ceil(G.count/.8);G.count-=dt;if(Math.ceil(G.count/.8)!==c)say(G.count>0?'tick':'go');return}
    const r=G.me,train=G.phase==='train';const p=move(r,dt,G.skill,true);if(p.k==='swim'){r.d+=(hold?1:-1)*3.1*dt;r.d=Math.max(0,Math.min(DEEP,r.d))}G.hold=hold;
    for(const o of G.things){if(o.got||Math.abs(o.s-r.s)>.62)continue;const near=o.k==='seed'?.55:.36;if(Math.abs(o.s-r.s)>near)continue;const q=at(G.L,o.s);if(q!==p)continue;let hit=false;
      if(p.k==='run')hit=o.k==='seed'?Math.abs(o.y-r.y-.25)<.62:r.y<(o.big?.72:.5);else if(p.k==='climb')hit=r.sx*o.side>.25;else if(p.k==='swim')hit=Math.abs(o.d-r.d)<(o.k==='seed'?.5:.42);
      if(!hit)continue;o.got=true;if(o.k==='seed'){G.seeds++;G.score+=5;if(train){G.skill[G.kind]=Math.min(100,G.skill[G.kind]+1);say('seed',{o})}else{r.turbo=.45;say('seed',{o})}}else{r.stun=STUN;r.vy=0;o.hit=true;if(train)G.skill[G.kind]=Math.max(0,G.skill[G.kind]-2);say('bump',{o})}}
    if(train){G.left-=dt;if(G.left<=0){G.left=0;G.done++;G.phase='after';G.wait=1.7;G.next=G.done>=PER?'race':'pick';say('trained',{s:G.kind,n:G.seeds})}return}
    for(const b of G.rivals){if(b.fin){b.s+=Math.max(0,G.len+2.2+b.i*.5-b.s)*dt*2;b.v=0;continue}const q=move(b,dt,b.skill,false);if((b.oops-=dt)<0){b.oops=2.6+rnd()*3.4;b.stun=.45+rnd()*.35}if(q.k==='run'&&b.y<.02&&rnd()<dt*.55)b.vy=JUMP;if(q.k==='climb'&&rnd()<dt*1.2)b.side*=-1;if(q.k==='swim')b.d=Math.max(0,Math.min(DEEP,.8+Math.sin(G.t*1.6+b.i*2)*.8));if(b.s>=G.len)b.fin=G.t}
    const now=rank();if(G.place&&now<G.place)say('pass',{n:now});G.place=now;
    if(r.s>=G.len){r.fin=G.t;const n=rank(),c=CUPS[G.cup],ok=n<=c.need;G.place=n;G.score+=[600,350,200,80,30][n-1]*(1+G.cup*.5);G.phase='after';G.wait=3;G.done=0;if(!ok)G.next='over';else if(G.cup>=CUPS.length-1){G.won=true;G.next='over';G.wait=4.4;G.score+=1000}else{G.next='pick';G.cup++}say('finish',{n,ok,i:G.won||!ok?G.cup:G.cup-1})}};
  G.train('run');return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{miss:.38,seed:.45},middle:{miss:.17,seed:.75},good:{miss:.05,seed:.95}};
export function player(k,rnd=Math.random){let seen={},hold=false;return(G,dt)=>{if(G.phase==='pick'){const l=SKILLS.slice().sort((a,b)=>G.skill[a]-G.skill[b]);G.train(l[0]);return false}const r=G.me;if(!r||G.count>0)return false;const p=at(G.L,r.s),ok=(o,c)=>seen[o.id]===undefined?(seen[o.id]=rnd()<c):seen[o.id];
  const next=G.things.filter(o=>!o.got&&o.s>r.s+.05&&o.s<r.s+r.v*1.1&&at(G.L,o.s)===p);
  if(p.k==='run'){const b=next.find(o=>o.k==='block');if(b&&ok(b,1-k.miss)&&r.y===0&&b.s-r.s<r.v*.34)G.tap();return false}
  if(p.k==='climb'){const b=next.find(o=>o.k==='shelf');if(b&&b.side===r.side&&b.s-r.s<r.v*.42&&b.s-r.s>r.v*.08&&ok(b,1-k.miss))G.tap();return false}
  if(p.k==='swim'){const b=next.find(o=>o.k!=='seed'&&o.s-r.s<r.v*.8),s=next.find(o=>o.k==='seed'&&ok(o,k.seed));let d=s?s.d:r.d;if(b&&ok(b,1-k.miss))d=b.k==='weed'?Math.min(d,1.1):Math.max(d,.8);hold=r.d<d-.04;return hold}return false}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<500){const h=b(G,1/60);G.step(1/60,h);for(const e of G.events){if(e.k==='trained')log.push(e.s[0]+e.n);if(e.k==='finish')log.push('#'+e.n+' '+Math.round(G.me.fin))}G.events.length=0}return{won:G.won,t:G.t,score:G.score,cup:G.cup,log}}
