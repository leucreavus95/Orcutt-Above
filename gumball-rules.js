/* The rules of Gumball Pop: the gumballs in the machine, the shot, what pops and what falls, points and the clock. Nothing here draws; gumball3d.js does that.
   A gumball is 1 wide. Rows count from the ceiling down; odd rows hold one less and stand half a gumball to the right. */
export const N=11,H=12.5,DY=.866,SHIFT=240,LINE=2.75,AT=[5.5,.95],MAX=1.36,SPEED=30,JAW=6;
export const wide=r=>r%2?N-1:N,near=(r,c)=>r%2?[[r,c-1],[r,c+1],[r-1,c],[r-1,c+1],[r+1,c],[r+1,c+1]]:[[r,c-1],[r,c+1],[r-1,c-1],[r-1,c],[r+1,c-1],[r+1,c]];
export const POWERS=['line','bomb','rain','lift','time','double'];
/* The boards. Every one is a rule: which color stands at row r, place c (x: where it is from the middle). -1: nothing, 6: a jawbreaker, which never pops but can fall */
const BOARDS=[
  [5,4,(r,c)=>(Math.floor((c+r*.5)/2)+(r>>1))%4],
  [6,4,(r,c,x)=>Math.abs(x)<r-1.2?-1:(r+(x>0?2:0)+(c>>1)%2*2)%4],
  [6,4,(r,c)=>(Math.floor(c/2)*3+(r>3?1:0))%4],
  [7,5,(r,c,x)=>Math.abs(x)+Math.abs(r-1)*.9>6.2?-1:Math.floor(Math.abs(x)*.62+r*.8)%5],
  [6,5,(r,c,x)=>r===2&&Math.abs(x)<3?JAW:Math.floor((c+r)/2)%5],
  [8,5,(r,c,x)=>{const y=(3.1-r)/3.4,q=x/4.6;return r<2||(q*q+y*y-.55)**3-q*q*y**3<.02?(r<2?(c>>1)%5:Math.abs(x)<2?0:3):-1}],
  [7,5,(r,c,x)=>r>2&&Math.abs(x)<2.6?-1:(Math.floor(Math.abs(x)/1.5)*2+(r>>1))%5],
  [7,6,(r,c,x)=>(r===3&&(c===2||c===5||c===7))?JAW:(Math.floor(c/2)+(r>>1)*2)%6],
  [8,6,(r,c,x)=>(c+Math.floor(r*.5))%4===3&&r>1?-1:(Math.floor(c/2)+r)%6],
  [8,6,(r,c,x)=>Math.abs(x)<1.1&&r<7&&r>0?JAW:(Math.floor(r/2)*2+(c>>1))%6]];
export function newGame({rnd=Math.random,first=0}={}){let ids=1;const any=l=>l[Math.floor(rnd()*l.length)];
  const G={phase:'play',mode:'aim',score:0,t:0,time:SHIFT,n:first-1,at:new Map(),off:0,misses:5,aim:0,ball:null,now:0,next:0,shots:0,combo:0,best:0,popped:0,boards:0,picks:0,wait:0,powers:new Set(),events:[],
    get:(r,c)=>G.at.get(r*20+c),place:(r,c)=>[.5+c+(r%2?.5:0),H-.5-(r+G.off)*DY],every:()=>(G.n<3?5:4)+(G.powers.has('lift')?3:0),
    colors(){const s=new Set();for(const b of G.at.values())if(b.c<JAW)s.add(b.c);return[...s]},
    // the next one to shoot is always a color that is still in the machine
    load(){const l=G.colors(),k=G.shots+2;return G.powers.has('bomb')&&k%8===0?8:G.powers.has('rain')&&k%6===3?7:l.length?any(l):0},
    board(){G.n++;const i=G.n,[rows,many,f]=BOARDS[i<BOARDS.length?i:3+(i*7)%7],p=[0,1,2,3,4,5].sort(()=>rnd()-.5);G.at.clear();G.off=0;for(let r=0;r<rows;r++)for(let c=0;c<wide(r);c++){const x=c+(r%2?.5:0)-5;let k=f(r,c,x);if(k<0)continue;if(k<JAW){k=k%many;if(rnd()<.1+Math.min(.14,i*.02))k=Math.floor(rnd()*many);k=p[k]}G.at.set(r*20+c,{id:ids++,c:k,r,q:c})}
      G.tidy();const l=[...G.at.values()].filter(b=>b.r>1&&b.c<JAW);if(l.length)any(l).clock=1;G.misses=G.every();G.mode='aim';G.now=G.load();G.next=G.load();G.events.push({k:'board',n:i})},
    // whatever hangs on nothing falls
    tidy(){const ok=new Set(),go=[...G.at.values()].filter(b=>b.r===0);go.forEach(b=>ok.add(b.id));while(go.length){const b=go.pop();for(const[r,c]of near(b.r,b.q)){const o=G.get(r,c);if(o&&!ok.has(o.id)){ok.add(o.id);go.push(o)}}}const l=[...G.at.values()].filter(b=>!ok.has(b.id));for(const b of l)G.at.delete(b.r*20+b.q);return l},
    touches(x,y){if(y>H-.5-G.off*DY)return true;for(const b of G.at.values()){const[a,d]=G.place(b.r,b.q);if((a-x)**2+(d-y)**2<.75)return true}return false},
    free(x,y){let best=null,d=1e9;for(let r=0;r<16;r++)for(let c=0;c<wide(r);c++){if(G.get(r,c)||r&&!near(r,c).some(([a,b])=>G.get(a,b)))continue;const[a,b]=G.place(r,c),k=(a-x)**2+(b-y)**2;if(k<d){d=k;best=[r,c]}}return best},
    // where a shot goes: the points on its way and the place it ends in
    trace(a,far=60){let[x,y]=AT,vx=Math.sin(a)*.12,vy=Math.cos(a)*.12,l=0;const way=[[x,y]];while(l<far){x+=vx;y+=vy;l+=.12;if(x<.5){x=1-x;vx=-vx;way.push([.5,y])}if(x>N-.5){x=2*N-1-x;vx=-vx;way.push([N-.5,y])}if(G.touches(x,y)){way.push([x,y]);return{way,end:G.free(x,y),l}}}way.push([x,y]);return{way,end:null,l}},
    shoot(a=G.aim){if(G.phase!=='play'||G.mode!=='aim'||G.ball)return false;G.aim=a=Math.max(-MAX,Math.min(MAX,a));G.ball={id:ids++,x:AT[0],y:AT[1],vx:Math.sin(a)*SPEED,vy:Math.cos(a)*SPEED,c:G.now};G.shots++;G.now=G.next;G.next=G.load();G.events.push({k:'shoot',c:G.ball.c});return true},
    swap(){if(G.phase!=='play'||G.mode!=='aim'||G.now===G.next)return false;[G.now,G.next]=[G.next,G.now];G.events.push({k:'swap'});return true},
    land(){const b=G.ball,p=G.free(b.x,b.y);G.ball=null;const[r,c]=p,o={id:b.id,c:b.c,r,q:c,from:[b.x,b.y]};let gone=[];
      if(b.c===8){const[x,y]=G.place(r,c);gone=[...G.at.values()].filter(k=>{const[a,d]=G.place(k.r,k.q);return(a-x)**2+(d-y)**2<4.6});gone.push(o);G.events.push({k:'bomb',x,y})}
      else{G.at.set(r*20+c,o);const all=new Map(),same=k=>{const f=new Map([[o.id,o]]),go=[o];while(go.length){const b=go.pop();for(const[r,c]of near(b.r,b.q)){const n=G.get(r,c);if(n&&!f.has(n.id)&&n.c===k){f.set(n.id,n);go.push(n)}}}return f};
        // a rainbow gumball counts as every color it touches
        for(const k of b.c===7?new Set(near(r,c).map(([a,d])=>G.get(a,d)).filter(q=>q&&q.c<JAW).map(q=>q.c)):[b.c]){const f=same(k);if(f.size>=3)for(const[i,q]of f)all.set(i,q)}gone=[...all.values()]}
      if(!gone.length){G.combo=0;G.events.push({k:'stick',b:o});if(--G.misses<=0){G.off++;G.misses=G.every();G.events.push({k:'down'})}}
      else{G.combo++;G.best=Math.max(G.best,G.combo);const m=Math.min(5,G.combo),at=q=>{const[x,y]=G.place(q.r,q.q);return{x,y,c:q.c,clock:q.clock}};for(const q of gone)G.at.delete(q.r*20+q.q);let fall=G.tidy();if(!G.colors().length){fall=[...fall,...G.at.values()];G.at.clear()}
        const pts=(gone.length*10+fall.length*(G.powers.has('double')?40:20))*m,s=[...gone,...fall].filter(q=>q.clock).length*5;G.score+=pts;G.time+=s;G.popped+=gone.length+fall.length;const[x,y]=G.place(r,c);G.events.push({k:'pop',x,y,gone:gone.map(at),fall:fall.map(at),pts,m,s});
        if(!G.at.size){const pts=300+100*Math.min(9,G.n);G.score+=pts;G.boards++;G.mode='clear';G.wait=1.5;G.events.push({k:'clear',pts});return}
        // colors that are gone from the machine are not shot any more
        const l=G.colors();if(G.now<JAW&&!l.includes(G.now))G.now=any(l);if(G.next<JAW&&!l.includes(G.next))G.next=any(l)}
      // too low: the machine jams, spits out its lowest rows and that costs time
      if([...G.at.values()].some(q=>G.place(q.r,q.q)[1]<LINE)){const l=[...G.at.values()].filter(q=>q.r+G.off>5).map(q=>{const[x,y]=G.place(q.r,q.q);return{x,y,c:q.c}});for(const q of[...G.at.values()])if(q.r+G.off>5)G.at.delete(q.r*20+q.q);G.off=Math.min(G.off,3);G.tidy();G.time=Math.max(1,G.time-15);G.combo=0;G.misses=G.every();G.events.push({k:'jam',l});if(!G.colors().length)G.board()}},
    choose(k){if(k==='time')G.time+=30;else G.powers.add(k);G.phase='play';G.board()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;
      if(G.mode==='clear'){if((G.wait-=dt)>0)return;const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));if(l.length>=3&&G.picks<5){G.picks++;G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}else G.board();return}
      const b=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<b&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if(G.ball)for(let i=0;i<4&&G.ball;i++){const q=G.ball;q.x+=q.vx*dt/4;q.y+=q.vy*dt/4;if(q.x<.5||q.x>N-.5){q.x=q.x<.5?1-q.x:2*N-1-q.x;q.vx=-q.vx;G.events.push({k:'wall'})}if(G.touches(q.x,q.y))G.land()}}};
  G.board();return G}
