/* The rules of Cube Club: the cubes on a board of 4 by 4, sliding and melting, points, powers and the clock. Nothing here draws; cubes3d.js does that.
   A cube is {id,x,y,v}: it shows 2 to the power of v. y grows toward the player. */
export const N=4,TIME=300,DIR={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},GIFTS=[5,6,7,8,9,10],POWERS=['time','undo','broom','twin','star','crown'];
export function newGame({rnd=Math.random}={}){let id=1,back=null,due=[];
  const G={phase:'play',score:0,t:0,time:TIME,cubes:[],gone:[],best:1,moves:0,merges:0,chain:0,powers:new Set(),undos:0,brooms:0,events:[],stuck:0,
    at:(x,y)=>G.cubes.find(c=>c.x===x&&c.y===y),free(){const l=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!G.at(x,y))l.push([x,y]);return l},
    // a new cube on a free place. With the twin power it is often a copy of a cube that lies next to it, with the star power sometimes a star that fits any cube
    add(){const l=G.free();if(!l.length)return;const[x,y]=l[Math.floor(rnd()*l.length)];let v=rnd()<.9?1:2,star=false;if(G.powers.has('twin')&&rnd()<.3){const q=G.cubes.filter(c=>!c.star&&c.v<6&&Math.abs(c.x-x)+Math.abs(c.y-y)===1);if(q.length)v=q[Math.floor(rnd()*q.length)].v}if(G.powers.has('star')&&rnd()<.07&&!G.cubes.some(c=>c.star))star=true;const c={id:id++,x,y,v,star,born:true};G.cubes.push(c);G.events.push({k:'add',c})},
    fits:(a,b)=>a.star!==b.star||!a.star&&a.v===b.v,
    // where everything goes for one slide; null when nothing moves
    plan(d){const[dx,dy]=DIR[d],out=[];let moved=false;for(let l=0;l<N;l++){let last=null,put=0;for(let k=0;k<N;k++){const p=dx?[dx>0?N-1-k:k,l]:[l,dy>0?N-1-k:k],c=G.at(...p);if(!c)continue;if(last&&!last.into&&G.fits(last.c,c)){last.into=c;moved=true;continue}const to=dx?[dx>0?N-1-put:put,l]:[l,dy>0?N-1-put:put];put++;last={c,to,into:null};out.push(last);if(to[0]!==c.x||to[1]!==c.y)moved=true}}return moved?out:null},
    can:()=>Object.keys(DIR).some(d=>G.plan(d)),
    slide(d){if(G.phase!=='play')return false;const p=G.plan(d);if(!p){G.events.push({k:'wall',d});return false}back={cubes:G.cubes.map(c=>({...c,born:false})),score:G.score};G.cubes=[];G.gone=[];let sum=0,top=0,n=0;
      for(const{c,to,into}of p){c.x=to[0];c.y=to[1];c.born=false;G.cubes.push(c);if(into){into.x=c.x;into.y=c.y;into.to=c.id;G.gone.push(into);const v=Math.max(c.star?0:c.v,into.star?0:into.v)+1;c.v=v;c.star=false;n++;top=Math.max(top,v);const pts=2**v*(G.powers.has('crown')&&v>=7?2:1);sum+=pts;G.events.push({k:'melt',c,pts,v})}}
      G.moves++;G.merges+=n;G.chain=n?G.chain+1:0;if(n>1)sum=Math.round(sum*(1+(n-1)*.25));G.score+=sum;G.events.push({k:'slide',d,n,sum});G.add();
      if(top>G.best){G.best=top;G.events.push({k:'best',v:top});if(GIFTS.includes(top))due.push(top)}G.stuck=0;return true},
    undo(){if(G.phase!=='play'||G.undos<1||!back)return false;G.undos--;G.cubes=back.cubes;G.score=back.score;G.gone=[];back=null;G.events.push({k:'undo'});return true},
    // the broom takes away the smallest cubes
    broom(){if(G.phase!=='play'||G.brooms<1||G.cubes.length<3)return false;const v=Math.min(...G.cubes.filter(c=>!c.star).map(c=>c.v)),l=[...G.cubes].filter(c=>!c.star).sort((a,b)=>a.v-b.v).slice(0,Math.min(5,G.cubes.length-2));G.brooms--;G.cubes=G.cubes.filter(c=>!l.includes(c));G.stuck=0;back=null;G.events.push({k:'broom',l,v});return true},
    choose(k){if(k==='time')G.time+=45;else if(k==='undo'){G.undos+=5;G.powers.add(k)}else if(k==='broom'){G.brooms+=2;G.powers.add(k)}else G.powers.add(k);G.phase='play'},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      if(due.length&&(G.pause=(G.pause||0)+dt)>.7){due.shift();G.pause=0;const l=POWERS.filter(k=>['time','undo','broom'].includes(k)||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'});return}
      // no way to move: a power may still help, else it is over
      if(!G.can()){if(!G.stuck)G.events.push({k:'stuck',help:G.undos>0&&!!back||G.brooms>0});G.stuck+=dt;if(G.stuck>(G.undos>0&&back||G.brooms>0?12:1.6)){G.phase='over';G.full=true;G.events.push({k:'over'})}}}};
  G.add();G.add();return G}
