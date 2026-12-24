/* The rules of Desk Dash, without any picture: the student skates to the right over a giant desk; a press jumps, and one jump lasts a little less than one beat of the music.
   x counts beats of the music, y is the height in metres. Everything stands on the beat, so whoever listens knows when to jump. */
export const DESKS=[{n:'The math desk',bpm:106},{n:'The art desk',bpm:118},{n:'The science desk',bpm:150},{n:'The music desk',bpm:168},{n:'The teacher\u2019s desk',bpm:186}],LONG=68,LAST=DESKS.length*LONG,HIGH=2.05,TIME=.84,PULL=8*HIGH/TIME**2,JUMP=4*HIGH/TIME,PAD=15.6,FLY=[26,40],ROOF=6.2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),HALF=.06;
/* Ready made pieces, [how many beats, from which desk on, what stands where]. s: spikes [beat, height they stand on], b: blocks [from, to, height], g: holes [from, to], p: springs [beat], n: notes [beat, height] */
const PIECES=[
  [2,0,{s:[[1,0]],n:[[1,2]]}],[3,0,{s:[[1,0],[2,0]],n:[[1,2],[2,2]]}],[4,0,{b:[[1.5,3.3,1]],n:[[1,1.9],[2.4,1.9]]}],[3,0,{g:[[1.1,1.9]],n:[[1.2,1.9],[1.5,2.2],[1.8,1.9]]}],
  [4,0,{s:[[1,0]],b:[[2.5,3.4,1]],n:[[1,2],[2.1,2]]}],[3,1,{s:[[1.42,0],[1.58,0]],n:[[1.5,2.3]]}],[5,1,{b:[[1.5,2.4,1],[2.5,4.2,2]],n:[[1,1.8],[2.1,2.9],[3.4,2.8]]}],[4,1,{p:[1],s:[[1.45,0],[1.65,0],[1.85,0]],n:[[1.4,3.6],[1.8,4.9],[2.2,4]]}],
  [5,1,{g:[[1.1,3.9]],b:[[1.35,2.05,.7],[2.4,3.05,.7],[3.4,4.2,.7]],n:[[1.1,2.2],[2.2,2.8],[3.2,2.8]]}],[4,2,{s:[[1,0],[2,0],[3,0]],n:[[1,2],[2,2],[3,2]]}],[5,2,{b:[[1.5,4.1,1]],s:[[2.9,1]],n:[[1,1.9],[2.9,3.1]]}],[5,2,{b:[[1.5,2.3,1],[2.5,3.3,2],[3.5,4.4,3]],n:[[1.1,2],[2,3],[3,4]]}],
  [4,3,{p:[1],g:[[1.15,2.1]],n:[[1.4,3.6],[1.8,4.9],[2.2,4]]}],[6,3,{b:[[1.5,4.9,1]],s:[[2.6,1],[3.6,1]],n:[[2.6,3.1],[3.6,3.1]]}],[4,3,{s:[[1,0],[2.42,0],[2.58,0]],n:[[1,2],[2.5,2.3]]}],[6,4,{g:[[1.1,4.9]],b:[[1.35,2,.7],[2.4,3,1.4],[3.4,4,.7],[4.4,5.1,.7]],n:[[1.1,2.2],[2.2,3],[3.2,3],[4.2,2.6]]}],[4,4,{s:[[1,0],[1.95,0],[2.9,0],[3.05,0]],n:[[1,2],[2,2],[3,2.3]]}]];
// one small step of a skater s in world w: x is given, jump: the button is down. Returns what they ran into, or nothing
export function tick(w,s,d,jump){s.x+=d;let f=-99;const x=s.x;let hole=false;for(const[a,b]of w.g)if(x>a+HALF*.6&&x<b-HALF*.6){hole=true;break}if(!hole)f=0;
  for(const[a,b,t]of w.b)if(x>a-HALF&&x<b+HALF){if(s.y>=t-.34)f=Math.max(f,t);else if(x<b)return'block'}
  s.hop=false;if(s.on){if(s.y>f+.02)s.on=false,s.vy=0;else if(jump){s.on=false;s.vy=JUMP;s.hop=true}}
  if(!s.on){s.vy-=PULL*d;s.y+=(s.vy+PULL*d*.5)*d;if(s.vy<=0&&s.y<=f){s.y=f;s.vy=0;s.on=true;s.landed=true}}
  for(const q of w.p)if(!s.used?.has(q)&&Math.abs(x-q)<.1&&s.y<.4){(s.used??=new Set()).add(q);s.vy=PAD;s.y=Math.max(s.y,.05);s.on=false;s.spring=true}
  for(const[a,h]of w.s)if(Math.abs(x-a)<.105&&s.y<h+.62&&s.y>h-.5)return'spike';
  if(s.y<-1.6)return'hole'}
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'skate',score:0,hearts:5,desk:0,x:0,y:0,vy:0,on:true,T:0,t:0,beat:1,jumps:0,row:0,longest:0,notes:0,crashes:0,cp:0,events:[],teach,w:{s:[],b:[],g:[],p:[]},items:[],planes:[],bars:[],marks:[],hold:0},say=(k,o={})=>g.events.push({k,...o});
  for(let k=0;k<DESKS.length;k++){const at=k*LONG;const fill=(from,to)=>{let x=from,last=-1;while(true){const ok=PIECES.map((p,i)=>[p,i]).filter(([p,i])=>p[1]<=k&&p[0]+x<=to&&i!==last&&(k<2||p[1]>0||rnd()<.35));if(!ok.length)break;const[p,i]=ok[Math.floor(rnd()*ok.length)],o=p[2];last=i;for(const[a,h]of o.s||[])g.w.s.push([x+a,h]);for(const[a,b,t]of o.b||[])g.w.b.push([x+a,x+b,t]);for(const[a,b]of o.g||[])g.w.g.push([x+a,x+b]);for(const a of o.p||[])g.w.p.push(x+a);for(const[a,h]of o.n||[])if(rnd()<.8)g.items.push({x:x+a,y:h});x+=p[0]+(k<1?1:rnd()<(k<2?.5:.15)?1:0)}};
    fill(at+4,at+15);g.marks.push(at,at+16);fill(at+17,at+27);
    // the paper plane: hold to rise, let go to sink, between rulers from above and pencils from below
    const a=at+28.5,b=at+39,n=k<2?4:5,gap=[3.5,3.25,2.9,2.7,2.55][k];g.planes.push({a,b});g.marks.push(at+27.7);let m=3;for(let i=0;i<n;i++){const x=a+2+i*(b-a-2.6)/n;m=clamp(m+(rnd()<.5?-1:1)*(.8+rnd()*1.3),.4+gap/2,ROOF-.4-gap/2);g.bars.push({x,lo:m-gap/2,hi:m+gap/2});g.items.push({x,y:m-.7});if(i<n-1)g.items.push({x:x+.8,y:m-.7})}
    g.marks.push(at+39.6);fill(at+41,at+53);g.marks.push(at+54);fill(at+55,at+67)}
  g.plane=null;const planeAt=x=>g.planes.find(p=>x>=p.a&&x<p.b)||null;g.bpm=()=>DESKS[g.desk].bpm;
  function crash(why){g.hearts--;g.crashes++;g.row=0;g.mode='crash';g.T=0;say('crash',{why});if(g.hearts<=0){g.phase='over';say('over')}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    if(g.mode==='crash'){if(g.T>.95){g.x=g.cp;g.y=0;g.vy=0;g.on=true;g.used=null;g.mode='skate';g.T=0;g.plane=null;say('back')}return}
    const d=dt*g.bpm()/60,x0=g.x;g.press=I.hold||I.tap;
    const p=planeAt(g.x);if(p&&!g.plane){g.plane=p;g.vy=Math.max(g.vy*.4,2);g.on=false;say('plane')}else if(!p&&g.plane){g.plane=null;say('off')}
    if(g.plane){g.x+=d;const up=I.hold||I.tap;g.vy=clamp(g.vy+(up?FLY[0]:-FLY[0])*dt,-6.2,6.2);g.y+=g.vy*dt;if(g.y<.25){g.y=.25;g.vy=Math.max(0,g.vy)}if(g.y>ROOF-1.2){g.y=ROOF-1.2;g.vy=Math.min(0,g.vy)}
      for(const q of g.bars)if(Math.abs(q.x-g.x)<.11&&(g.y<q.lo-.1||g.y+1.35>q.hi+.12))return crash('bar')}
    else{const was=g.on;if(I.tap)g.hold=.16;g.hold-=dt;const why=tick(g.w,g,d,I.hold||g.hold>0);if(why)return crash(why);
      if(g.hop){g.hold=0;g.jumps++;const off=Math.abs((g.x*2+1000.5)%1-.5)/2,good=off<.075;g.row=good?g.row+1:0;g.longest=Math.max(g.longest,g.row);if(good)g.score+=Math.min(10,2+g.row);say('jump',{good,row:g.row})}if(g.spring){g.spring=false;say('spring')}if(g.landed){g.landed=false;if(!was)say('land')}}
    if(Math.floor(g.x*2)>Math.floor(x0*2)){say('tick',{i:Math.floor(g.x*2)});if(g.x>1)g.score+=2}
    for(const q of g.items)if(!q.got&&Math.abs(q.x-g.x)<.14&&Math.abs(q.y-g.y-.75)<1.15){q.got=true;g.notes++;g.score+=10;say('note',{x:q.x,y:q.y,n:g.notes})}
    for(const m of g.marks)if(m>g.cp&&g.x>=m){g.cp=m;if(m%LONG>30&&g.desk<1&&g.hearts<5){g.hearts++;say('flag')}}
    const k=Math.min(DESKS.length-1,Math.floor(g.x/LONG));if(k>g.desk){g.desk=k;g.score+=100;const heart=k<4&&g.hearts<5;if(heart)g.hearts++;say('desk',{m:k,heart})}
    if(g.x>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over')}};
  return g}
