/* The rules of Book Blocks: the shelf of 8 by 8 places, the pieces, full rows, points and the clock. Nothing here draws; books3d.js does that.
   x goes right, y goes up, 0,0 is the lower left place. A piece is a list of [x,y] and a color. */
export const S=8,SHIFT=270,PICKAT=9;
const line=n=>Array.from({length:n},(_,i)=>[i,0]),flip=p=>p.map(([x,y])=>[y,x]),up=p=>p.map(([x,y])=>[x,1-y]);
// shape, how often, how hard it is to fit (0 easy, 2 hard)
const L=[[0,0],[0,1],[1,0]],T=[[0,0],[1,0],[2,0],[1,1]],Z=[[0,0],[1,0],[1,1],[2,1]],LL=[[0,0],[1,0],[2,0],[2,1]],V5=[[0,0],[1,0],[2,0],[0,1],[0,2]],sq=n=>Array.from({length:n*n},(_,i)=>[i%n,Math.floor(i/n)]);
export const SHAPES=[[[[0,0]],1,0],[line(2),2,0],[flip(line(2)),2,0],[line(3),3,0],[flip(line(3)),3,0],[line(4),3,1],[flip(line(4)),3,1],[line(5),2,2],[flip(line(5)),2,2],[sq(2),4,0],[sq(3),2,2],[[...sq(2),[0,2],[1,2]],2,1],[[...sq(2),[2,0],[2,1]],2,1],...[0,1,2,3].flatMap(k=>[[turn(L,k),1.2,0],[turn(T,k),.9,1],[turn(LL,k),.8,1],[turn(up(LL),k),.8,1],[turn(V5,k),.7,2]]),...[0,1].flatMap(k=>[[turn(Z,k),.9,1],[turn(up(Z),k),.9,1]])];
export function turn(p,k=1){for(;k>0;k--){p=p.map(([x,y])=>[y,-x]);const a=Math.min(...p.map(q=>q[0])),b=Math.min(...p.map(q=>q[1]));p=p.map(([x,y])=>[x-a,y-b])}return p}
export const POWERS=['turn','broom','time','ink','gold','worm'];
export function newGame({rnd=Math.random}={}){let ids=1;const any=l=>l[Math.floor(rnd()*l.length)];
  const G={phase:'play',score:0,t:0,time:SHIFT,at:Array(S*S).fill(null),tray:[null,null,null],lines:0,need:PICKAT,picks:0,combo:0,since:9,best:0,brooms:1,placed:0,powers:new Set(),events:[],wormT:42,stuck:0,
    get:(x,y)=>x<0||y<0||x>=S||y>=S?undefined:G.at[y*S+x],
    fits:(p,x,y)=>p.every(([a,b])=>G.get(x+a,y+b)===null),
    room(p){const l=[];for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(G.fits(p,x,y))l.push([x,y]);return l},
    // can this piece go anywhere (also turned, with the power)
    usable:p=>p&&(G.powers.has('turn')?[0,1,2,3]:[0]).some(k=>G.room(turn(p.s,k)).length>0),
    deal(){const hard=Math.min(1,G.placed/60);for(let t=0;t<30;t++){const l=[0,1,2].map(()=>{const W=SHAPES.map(([s,w,h])=>w*(h===0?1-hard*.45:h===2?.55+hard*.9:1));let r=rnd()*W.reduce((a,b)=>a+b,0),i=0;while((r-=W[i])>0)i++;const gold=rnd()<(G.powers.has('gold')?.3:.14);const s=SHAPES[i][0];return{id:ids++,s,c:Math.floor(rnd()*6),gold:gold?Math.floor(rnd()*s.length):-1}});
        // the first deals always fit; later at least one of the three does, if anything does
        if(l.some(p=>G.usable(p))||t>28){G.tray=l;break}}G.events.push({k:'deal'})},
    rotate(i){const p=G.tray[i];if(!p||!G.powers.has('turn')||G.phase!=='play')return false;const n=turn(p.s);p.s=n;G.events.push({k:'turn',i});return true},
    // which rows and columns would be full with p there
    full(p,x,y){const has=(a,b)=>G.get(a,b)!==null||p.s.some(([q,r])=>q+x===a&&r+y===b),R=[],C=[];for(let i=0;i<S;i++){let r=true,c=true;for(let k=0;k<S;k++){r=r&&has(k,i);c=c&&has(i,k)}if(r)R.push(i);if(c)C.push(i)}return{R,C}},
    place(i,x,y){const p=G.tray[i];if(G.phase!=='play'||!p||!G.fits(p.s,x,y))return false;const{R,C}=G.full(p,x,y);p.s.forEach(([a,b],k)=>{G.at[(y+b)*S+x+a]={id:ids++,c:p.c,gold:p.gold===k}});G.tray[i]=null;G.placed++;G.score+=p.s.length;G.events.push({k:'place',x,y,p});
      const n=R.length+C.length;if(n){G.since=0;G.combo++;G.best=Math.max(G.best,G.combo);const gone=new Set();for(const r of R)for(let k=0;k<S;k++)gone.add(r*S+k);for(const c of C)for(let k=0;k<S;k++)gone.add(k*S+c);let gold=0,worms=0;const cells=[...gone].map(q=>{const c=G.at[q];if(c.gold)gold++;if(c.worm)worms++;G.at[q]=null;return{x:q%S,y:Math.floor(q/S),c}});
          const pts=50*n*n*Math.min(6,G.combo)+gold*100+worms*50;G.score+=pts;G.lines+=n;G.events.push({k:'clear',n,cells,pts,combo:G.combo,gold,worms,x:x+1,y:y+1});if(!G.at.some(Boolean)){G.score+=500;G.events.push({k:'empty'})}
          if(G.powers.has('ink')&&n>1)G.time+=5}
      else if(++G.since>=3)G.combo=0;
      if(G.tray.every(q=>!q))G.deal();if(n&&G.lines>=G.need&&G.picks<4)G.offerUp();return true},
    offerUp(){G.picks++;G.need=G.lines+PICKAT+G.picks;const l=POWERS.filter(k=>k==='broom'||k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})},
    choose(k){if(k==='broom')G.brooms++;else if(k==='time')G.time+=40;else G.powers.add(k);G.phase='play'},
    // the broom sweeps out the four fullest rows
    sweep(){if(G.phase!=='play'||G.brooms<1||!G.at.some(Boolean))return false;G.brooms--;G.stuck=0;const n=Array.from({length:S},(_,y)=>[y,G.at.slice(y*S,y*S+S).filter(Boolean).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(q=>q[0]),cells=[];for(const y of n)for(let x=0;x<S;x++){const c=G.at[y*S+x];if(c){cells.push({x,y,c});G.at[y*S+x]=null}}G.events.push({k:'sweep',cells});return true},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const b=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<b&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.why='time';G.phase='over';G.events.push({k:'over'});return}
      // a bookworm crawls into an empty place now and then
      if(!G.powers.has('worm')&&(G.wormT-=dt)<=0){G.wormT=Math.max(12,24-G.t/20);const l=G.at.map((c,i)=>c?-1:i).filter(i=>i>=0);if(l.length>14){const i=any(l);G.at[i]={id:ids++,c:6,worm:1};G.events.push({k:'worm',x:i%S,y:Math.floor(i/S)})}}
      if(G.tray.some(p=>G.usable(p))){G.stuck=0;return}G.stuck+=dt;if(G.brooms>0){if(G.stuck>.9)G.sweep();return}if(G.stuck>1.4){G.why='full';G.phase='over';G.events.push({k:'over'})}}};
  G.deal();return G}
