/* The rules of Lunch Match: swap two neighbors, three of the same are eaten, the rest falls down. Nothing here draws; swap3d.js does that.
   Row 0 is at the bottom. Foods: 0 apple, 1 milk, 2 banana, 3 broccoli, 4 grapes, 5 carrot, 9 cupcake (never matches, has to come down).
   s: '' plain, 'h' eats its row, 'v' its column, 'b' everything around, 'c' the bell: all of one kind */
export const C=7,R=8,SHIFT=285,KINDS=6;
export const POWERS=['moves','start','boom','bell','double','time'];
/* moves, eat: how many of which food, sauce: rows of a picture (1 or 2 layers), cakes: cupcakes to bring down, kinds: how many foods there are */
export const BOARDS=[
  {moves:12,eat:{0:10,1:10},kinds:5},
  {moves:15,sauce:['0000000','0000000','0000000','0011100','0111110','0011100','0000000','0000000'],kinds:5},
  {moves:18,cakes:2,kinds:5},
  {moves:18,eat:{2:14,3:14,5:14},kinds:6},
  {moves:20,sauce:['0000000','0000000','0110110','0111110','0011100','0001000','0000000','0000000'],kinds:5},
  {moves:20,cakes:2,eat:{4:16},kinds:5},
  {moves:22,sauce:['0000000','0000000','0111110','0122210','0111110','0000000','0000000','0000000'],eat:{0:12},kinds:5},
  {moves:26,cakes:3,sauce:['0000000','0000000','0000000','1111111','0000000','1111111','0000000','0000000'],kinds:5}
];
export function newGame({rnd=Math.random,first=0}={}){let ids=1;const ri=n=>Math.floor(rnd()*n);
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,done:0,eaten:0,best:0,combo:0,powers:new Set(),events:[],g:[],sauce:[],left:0,want:{},cakes:0,wait:0,tries:0,idle:0,sel:null,cur:null,tip:null,
    at:(c,r)=>c<0||r<0||c>=C||r>=R?null:G.g[r*C+c],
    put(c,r,q){G.g[r*C+c]=q;if(q){q.c=c;q.r=r}},
    fresh(k,c,r){return{id:ids++,k,s:'',c,r,x:c,y:r,v:0,pop:0}},
    board(){const B=BOARDS[G.n],K=B.kinds;G.kinds=K;for(let r=0;r<R;r++)for(let c=0;c<C;c++){let k;do k=ri(K);while(G.at(c-1,r)?.k===k&&G.at(c-2,r)?.k===k||r>1&&G.at(c,r-1)?.k===k&&G.at(c,r-2)?.k===k);G.put(c,r,G.fresh(k,c,r))}
      G.sauce=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)G.sauce[r*C+c]=B.sauce?+B.sauce[R-1-r][c]:0;G.want={...B.eat};G.cakes=B.cakes||0;const at=[1,5,3];for(let i=0;i<G.cakes;i++){const q=G.at(at[i],R-1);q.k=9}
      G.left=B.moves+(G.powers.has('moves')?4:0);if(G.powers.has('start'))for(const s of['h','v','b']){const l=G.g.filter(q=>!q.s&&q.k<9);l[ri(l.length)].s=s}if(G.powers.has('bell')){const l=G.g.filter(q=>!q.s&&q.k<9);const q=l[ri(l.length)];q.s='c';q.k=8}
      G.mode='play';G.combo=0;G.idle=0;G.tip=null;G.sel=null;if(!G.moves().length)return G.board();G.events.push({k:'board',n:G.n})},
    won:false,ok:()=>!G.cakes&&!G.sauce.some(Boolean)&&!Object.values(G.want).some(n=>n>0),
    // all runs of three or more; gives groups {cells,h,v} of one kind
    runs(){const g=G.g,L=[],add=(l,d)=>L.push({l,d,k:l[0].k});for(let r=0;r<R;r++)for(let c=0,s=0;c<=C;c++)if(c===C||!same(g[r*C+c],g[r*C+s])){if(c-s>2)add(g.slice(r*C+s,r*C+c),'h');s=c}for(let c=0;c<C;c++)for(let r=0,s=0;r<=R;r++)if(r===R||!same(g[r*C+c],g[s*C+c])){if(r-s>2)add(Array.from({length:r-s},(_,i)=>g[(s+i)*C+c]),'v');s=r}
      const out=[];for(const a of L){const m=out.filter(o=>o.k===a.k&&a.l.some(q=>o.set.has(q)));const o={k:a.k,set:new Set(a.l),h:a.d==='h'?a.l.length:0,v:a.d==='v'?a.l.length:0};for(const b of m){b.set.forEach(q=>o.set.add(q));o.h=Math.max(o.h,b.h);o.v=Math.max(o.v,b.v);out.splice(out.indexOf(b),1)}out.push(o)}return out},
    // all swaps that do something
    moves(){const L=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const[x,y]of[[1,0],[0,1]]){const a=G.at(c,r),b=G.at(c+x,r+y);if(!a||!b||!G.good(a,b))continue;L.push([a,b])}return L},
    good(a,b){if(a.s==='c'&&b.k<9||b.s==='c'&&a.k<9||a.s&&b.s)return true;if(a.k===b.k)return false;const A=[a.c,a.r],B=[b.c,b.r];G.g[A[1]*C+A[0]]=b;G.g[B[1]*C+B[0]]=a;const v=line(...B,a.k)||line(...A,b.k);G.g[A[1]*C+A[0]]=a;G.g[B[1]*C+B[0]]=b;return v},
    // the player swaps two neighbors
    swap(c,r,x,y){if(G.phase!=='play'||G.mode!=='play'||Math.abs(c-x)+Math.abs(r-y)!==1)return false;const a=G.at(c,r),b=G.at(x,y);if(!a||!b)return false;G.sel=null;G.tip=null;G.idle=0;G.a=a;G.b=b;G.fine=G.good(a,b);G.put(x,y,a);G.put(c,r,b);G.mode='swap';G.wait=.17;G.events.push({k:'swap',ok:G.fine});return true},
    // eats a set of cells: special ones take others with them
    eat(cells,keep=new Map(),pow=[]){const S=new Set(cells),Q=[...cells];const add=(c,r)=>{const q=G.at(c,r);if(q&&q.k!==9&&!S.has(q)){S.add(q);Q.push(q)}},row=r=>{for(let c=0;c<C;c++)add(c,r)},col=c=>{for(let r=0;r<R;r++)add(c,r)},big=(c,r,d)=>{for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++)add(c+i,r+j)};G.row=row;G.col=col;
      for(const p of pow)p({row,col,big,add,all:k=>G.g.forEach(q=>q&&q.k===k&&add(q.c,q.r))});
      while(Q.length){const q=Q.shift();if(!q.s||q.used)continue;q.used=true;if(q.s==='h'){row(q.r);G.events.push({k:'beam',c:q.c,r:q.r,d:'h'})}if(q.s==='v'){col(q.c);G.events.push({k:'beam',c:q.c,r:q.r,d:'v'})}if(q.s==='b'){big(q.c,q.r,G.powers.has('boom')?2:1);G.events.push({k:'boom',c:q.c,r:q.r})}if(q.s==='c'&&!q.told){const k=ri(G.kinds);G.g.forEach(z=>z&&z.k===k&&add(z.c,z.r));G.events.push({k:'bell',c:q.c,r:q.r})}}
      G.combo++;let pts=0;for(const q of S){pts+=20;const i=q.r*C+q.c;if(G.sauce[i]){G.sauce[i]--;pts+=20;G.events.push({k:'wipe',c:q.c,r:q.r})}if(G.want[q.k]>0){G.want[q.k]--;G.events.push({k:'got',q:{...q}})}if(keep.has(q)){q.s=keep.get(q);q.used=false;if(q.s==='c')q.k=8;q.born=G.t;continue}q.gone=true;G.g[i]=null;G.eaten++}
      pts*=Math.min(5,G.combo)*(G.powers.has('double')?2:1);G.score+=pts;G.best=Math.max(G.best,S.size);let x=0,y=0;for(const q of S){x+=q.c;y+=q.r}G.events.push({k:'eat',cells:[...S].filter(q=>q.gone),pts,x:x/S.size,y:y/S.size,combo:G.combo,made:[...keep.keys()]});G.mode='pop';G.wait=.24},
    look(){const L=G.runs();if(!L.length)return false;const cells=new Set(),keep=new Map();for(const o of L){o.set.forEach(q=>cells.add(q));let s='';if(Math.max(o.h,o.v)>4)s='c';else if(o.h>2&&o.v>2)s='b';else if(o.h>3)s='h';else if(o.v>3)s='v';if(s){const l=[...o.set].filter(q=>!q.s),q=l.find(q=>q===G.a||q===G.b)||l[l.length>>1];if(q)keep.set(q,s)}}G.a=G.b=null;G.eat(cells,keep);return true},
    fall(){for(let c=0;c<C;c++){let w=0;for(let r=0;r<R;r++){const q=G.at(c,r);if(!q)continue;if(r!==w){G.g[r*C+c]=null;G.put(c,w,q)}w++}for(let i=0;w<R;w++,i++){const q=G.fresh(ri(G.kinds),c,w);q.y=R+.3+i*1.05;G.put(c,w,q)}}G.mode='fall'},
    choose(k){if(k==='time')G.time+=40;else G.powers.add(k);G.phase='play';G.board()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      let moving=false;for(const q of G.g){if(!q)continue;if(q.x!==q.c){const d=dt*7;q.x=Math.abs(q.x-q.c)<d?q.c:q.x+Math.sign(q.c-q.x)*d}if(q.y>q.r&&G.mode==='fall'){q.v+=34*dt;q.y-=q.v*dt;if(q.y<=q.r){q.y=q.r;q.v=0;q.land=G.t}else moving=true}else if(q.y!==q.r&&G.mode!=='fall'){const d=dt*7;q.y=Math.abs(q.y-q.r)<d?q.r:q.y+Math.sign(q.r-q.y)*d}}
      if(G.mode==='play'){G.idle+=dt;if(G.idle>6&&!G.tip){const l=G.moves();G.tip=l.sort((a,b)=>worth(b)-worth(a))[0]||null}return}
      if(G.mode==='fall'){if(moving)return;
        // cupcakes that are down go to the birthday table
        const d=G.g.slice(0,C).filter(q=>q&&q.k===9);if(d.length){for(const q of d){G.g[q.c]=null;G.cakes--;G.score+=300;G.events.push({k:'cake',c:q.c,r:0})}G.fall();return}
        if(G.look())return;if(G.combo>2)G.events.push({k:'cheer',n:G.combo});G.combo=0;
        if(G.ok()){const pts=300+G.n*50+G.left*50;G.score+=pts;G.done++;G.mode='clear';G.wait=1.7;G.events.push({k:'clear',pts,left:G.left});return}
        if(G.left<1){G.mode='out';G.wait=1.7;G.events.push({k:'out'});return}
        if(!G.moves().length){G.mix();return}G.mode='play';G.idle=0;return}
      if((G.wait-=dt)>0)return;
      if(G.mode==='swap'){const{a,b}=G;if(!G.fine){const p=[a.c,a.r],q=[b.c,b.r];G.put(...q,a);G.put(...p,b);G.mode='back';G.wait=.17;return}G.left--;
        if(a.s==='c'||b.s==='c'){const z=a.s==='c'?a:b,o=z===a?b:a;z.told=true;G.events.push({k:'bell',c:z.c,r:z.r});if(o.s==='c'){o.told=true;G.eat([a,b],undefined,[p=>{for(let r=0;r<R;r++)p.row(r)}])}else{if(o.s){const s=o.s;G.g.forEach(q=>{if(q&&q.k===o.k&&!q.s)q.s=s==='b'?'b':ri(2)?'h':'v'})}G.eat([z],undefined,[p=>p.all(o.k)])}G.a=G.b=null;return}
        if(a.s&&b.s){const n=(a.s==='b')+(b.s==='b'),{c,r}=a;a.used=b.used=true;G.events.push({k:'boom',c,r,big:1});if(n<2)for(const d of['h','v'])G.events.push({k:'beam',c,r,d});G.eat([a,b],undefined,[p=>{if(n===2)p.big(c,r,2);else for(let i=n?-1:0;i<=(n?1:0);i++){if(r+i>=0&&r+i<R)p.row(r+i);if(c+i>=0&&c+i<C)p.col(c+i)}}]);G.a=G.b=null;return}
        if(!G.look())G.mode='fall';return}
      if(G.mode==='back'){G.mode='play';return}if(G.mode==='pop'){G.fall();return}if(G.mode==='mix'){G.mode='fall';return}
      if(G.mode==='out'){G.tries++;G.board();return}
      if(G.mode==='clear'){G.n++;G.tries=0;if(G.n>=BOARDS.length){G.score+=Math.ceil(G.time)*10;G.won=true;G.phase='over';G.events.push({k:'over'});return}const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(ri(l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}},
    // nothing fits any more: the tray is shaken
    mix(){for(let n=0;n<200;n++){const l=G.g.filter(q=>q.k<9).sort(()=>rnd()-.5);let i=0;const o=G.g.slice();for(let j=0;j<o.length;j++)if(o[j].k<9)G.put(j%C,Math.floor(j/C),l[i++]);if(!G.runs().length&&G.moves().length)break}for(const q of G.g)if(q.y<q.r)q.y=q.r+.01;G.mode='mix';G.wait=.5;G.events.push({k:'mix'})}};
  const same=(a,b)=>a&&b&&a.k===b.k&&a.k<8,line=(c,r,k)=>{if(k>7)return false;for(const[x,y]of[[1,0],[0,1]]){let n=1;for(const s of[1,-1])for(let i=1;G.at(c+x*i*s,r+y*i*s)?.k===k;i++)n++;if(n>2)return true}return false};
  // how useful a swap is for the board: for the tip and for the bots
  const worth=([a,b])=>{let v=0;const A=[a.c,a.r],B=[b.c,b.r];if(a.s&&b.s||a.s==='c'||b.s==='c')v+=14;G.g[A[1]*C+A[0]]=b;G.g[B[1]*C+B[0]]=a;const o=G.at,cell=(c,r)=>({c,r,k:o(c,r).k,s:o(c,r).s});const seen=(c,r,k)=>{for(const[x,y]of[[1,0],[0,1]]){const l=[cell(c,r)];for(const s of[1,-1])for(let i=1;o(c+x*i*s,r+y*i*s)?.k===k;i++)l.push(cell(c+x*i*s,r+y*i*s));if(l.length>2&&k<8){v+=(l.length-3)*5;for(const q of l)v+=1+(G.want[q.k]>0?2:0)+(G.sauce[q.r*C+q.c]?2.5:0)+(q.s?6:0)+(G.cakes&&G.g.some(z=>z&&z.k===9&&z.c===q.c&&z.r>q.r)?2:0)}}};seen(...B,a.k);seen(...A,b.k);if(a.k===9||b.k===9){const q=a.k===9?a:b,n=a.k===9?B[1]:A[1];v+=(q.r-n)*3}G.g[A[1]*C+A[0]]=a;G.g[B[1]*C+B[0]]=b;return v};G.worth=worth;
  G.board();return G}
