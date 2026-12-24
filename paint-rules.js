/* The rules of Paint Sort: jars with four layers of paint, pouring, finished jars, points and the clock. Nothing here draws; paint3d.js does that.
   A jar is a list of colors from the bottom up. */
export const FULL=4,SHIFT=270,PICS=10;
// which colors each picture needs (0 red, 1 orange, 2 yellow, 3 green, 4 lime, 5 blue, 6 sky, 7 purple, 8 pink, 9 brown)
export const NEEDS=[[6,5,0],[6,3,2,0],[5,1,2,3,8],[7,6,0,1,2],[4,9,8,2,6,0],[6,4,7,1,9,0],[6,2,5,3,4,1,0],[6,4,0,9,5,2,3,1],[8,7,0,9,2,3,5,1],[5,2,9,1,7,8,3,0,6]];
export const POWERS=['jar','undo','time','fast','eye','gold'];
export const done=j=>j.length===FULL&&j.every(c=>c===j[0]);
const top=j=>j[j.length-1],run=j=>{let n=0;while(n<j.length&&j[j.length-1-n]===top(j))n++;return n};
export const fits=(J,a,b)=>a!==b&&J[a].length>0&&!done(J[a])&&J[b].length<FULL&&(!J[b].length||top(J[b])===top(J[a]));
// a pour that changes nothing (one color from its own jar into an empty one) does not count
const useful=(J,a,b)=>fits(J,a,b)&&!(J[b].length===0&&run(J[a])===J[a].length);
export const moves=J=>{const l=[];for(let a=0;a<J.length;a++)for(let b=0;b<J.length;b++)if(useful(J,a,b))l.push([a,b]);return l};
const pour=(J,a,b)=>{const K=J.map(j=>[...j]),n=Math.min(run(K[a]),FULL-K[b].length);for(let i=0;i<n;i++)K[b].push(K[a].pop());return K};
/* Looks for a way to sort everything. Gives the pours, or null if there is none (or it takes too long to find) */
export function solve(J,most=30000){const seen=new Set(),way=[];let left=most;const go=J=>{if(J.every(j=>!j.length||done(j)))return true;const k=J.map(j=>j.join('')).sort().join('|');if(seen.has(k)||--left<0)return false;seen.add(k);
    const l=moves(J).map(([a,b])=>{const n=run(J[a]);return[a,b,(J[b].length?6:0)+(n===J[a].length?5:0)+(J[b].length+n>FULL?-5:0)+(J[b].length&&J[b].length+n===FULL&&run(J[b])===J[b].length?6:0)+n]}).sort((p,q)=>q[2]-p[2]);let hole=false;for(const[a,b]of l){if(!J[b].length){if(hole===a)continue;hole=a}way.push([a,b]);if(go(pour(J,a,b)))return true;way.pop()}return false};return go(J)?way:null}
export function mixUp(n,rnd){const C=NEEDS[n%PICS];for(;;){const l=C.flatMap(c=>Array(FULL).fill(c));for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}const J=C.map((_,i)=>l.slice(i*FULL,i*FULL+FULL));if(J.some(j=>run(j)>2))continue;J.push([],[]);const w=solve(J,4000);if(w)return{J,w}}}
export function newGame({rnd=Math.random,first=0}={}){let saved=null;
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,J:[],dark:[],pours:[],back:[],undos:3,combo:0,since:9,best:0,finished:0,pics:0,powers:new Set(),events:[],wait:0,stuck:0,gold:-1,extra:0,moves:0,
    long:()=>G.powers.has('fast')?.42:.72,
    pic(again){if(!again)saved=mixUp(G.n,rnd);G.J=saved.J.map(j=>[...j]);for(let i=0;i<G.extra;i++)G.J.push([]);
      // from the seventh picture on, some jars are too dirty to see what is below the top
      G.dark=G.J.map((j,i)=>G.n>=6&&i%2===G.n%2&&j.length?FULL-1:0);G.back=[];G.pours=[];G.undos=G.powers.has('undo')?9:3;G.gold=G.powers.has('gold')?NEEDS[G.n%PICS][Math.floor(rnd()*NEEDS[G.n%PICS].length)]:-1;G.mode='play';G.stuck=0;G.combo=0;G.events.push({k:'pic',n:G.n,again})},
    busy:i=>G.pours.some(p=>p.a===i||p.b===i),
    pour(a,b){if(G.phase!=='play'||G.mode!=='play'||G.busy(a)||G.busy(b)||!fits(G.J,a,b))return false;const n=Math.min(run(G.J[a]),FULL-G.J[b].length),c=top(G.J[a]);G.back.push({J:G.J.map(j=>[...j]),dark:[...G.dark]});G.J=pour(G.J,a,b);G.moves++;G.pours.push({a,b,n,c,t:0,far:G.long()});G.events.push({k:'pour',a,b,n,c});return true},
    undo(){if(G.phase!=='play'||G.mode!=='play'||G.pours.length||!G.back.length||G.undos<1)return false;const q=G.back.pop();if(q.J.filter(done).length<G.J.filter(done).length){G.back.push(q);return false}G.undos--;G.J=q.J;G.stuck=0;G.events.push({k:'undo'});return true},
    again(){if(G.phase!=='play'||G.mode!=='play'||!G.back.length)return false;const keep=G.finished-G.J.filter(done).length;G.finished=keep;G.pic(true);return true},
    // the pour a helper would make now
    hint(){const w=solve(G.J,6000);return w&&w[0]},
    choose(k){if(k==='jar')G.extra++;if(k==='time')G.time+=40;else if(k!=='jar'||!G.powers.has('jar'))G.powers.add(k);G.phase='play';G.pic()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;G.since+=dt;
      for(let i=G.pours.length;i--;){const p=G.pours[i];if((p.t+=dt)<p.far)continue;G.pours.splice(i,1);G.events.push({k:'poured',p});const j=G.J[p.a];if(G.dark[p.a]>=j.length)G.dark[p.a]=Math.max(0,j.length-1);
        if(done(G.J[p.b])){const c=G.J[p.b][0];G.finished++;G.combo=G.since<9?G.combo+1:1;G.since=0;G.best=Math.max(G.best,G.combo);const pts=(c===G.gold?400:100)*Math.min(5,G.combo);G.score+=pts;G.events.push({k:'done',i:p.b,c,pts,m:Math.min(5,G.combo)});
          if(G.J.every(j=>!j.length||done(j))){const pts=200+G.n*50+G.undos*20;G.score+=pts;G.pics++;G.mode='clear';G.wait=2.4;G.events.push({k:'clear',pts})}}}
      if(G.mode==='clear'){if((G.wait-=dt)>0)return;G.n++;if(G.n>=PICS){G.score+=Math.ceil(G.time)*10;G.won=true;G.phase='over';G.events.push({k:'over'});return}
        if(G.n%2===0){const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}else G.pic();return}
      if(G.mode==='stuck'){if((G.wait-=dt)<=0){G.finished-=G.J.filter(done).length;G.pic(true)}return}
      const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      // nothing can be poured any more and there is no undo left: the picture starts again
      if(!G.pours.length&&!moves(G.J).length){G.stuck+=dt;if(G.stuck>(G.undos?4:1.2)){G.mode='stuck';G.wait=1.4;G.time=Math.max(1,G.time-10);G.events.push({k:'stuck'})}}else G.stuck=0}};
  G.pic();return G}
