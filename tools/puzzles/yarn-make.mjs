// Makes the boards of Yarn Link: random paths that fill the board, kept only when there is exactly one way to fill it.
// node tools/puzzles/yarn-make.mjs [boards per level] prints the list for yarn-rules.js
import {LEVELS,ABC} from '../../yarn-rules.js';
const many=+process.argv[2]||6;let s=+process.argv[3]||7;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),int=n=>Math.floor(rnd()*n);
const near=N=>[...Array(N*N)].map((_,i)=>{const x=i%N,y=i/N|0,l=[];if(x)l.push(i-1);if(x<N-1)l.push(i+1);if(y)l.push(i-N);if(y<N-1)l.push(i+N);return l});
// a random way over the whole board: start with rows, then turn round pieces of it again and again
function way(N,nb){let p=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)p.push(y*N+(y%2?N-1-x:x));for(let k=0;k<N*N*12;k++){if(rnd()<.5)p.reverse();const e=p[p.length-1],q=nb[e][int(nb[e].length)],i=p.indexOf(q);if(i===p.length-2)continue;p=p.slice(0,i+1).concat(p.slice(i+1).reverse())}return p}
/* counts the ways to fill the board, up to 2: the head with the fewest ways out moves first */
export function count(N,nb,ends,cat,max=60000){const own=new Int8Array(N*N).fill(-1);cat.forEach(i=>own[i]=99);const head=ends.map(e=>e[0]),done=ends.map(()=>false);ends.forEach((e,c)=>{own[e[0]]=own[e[1]]=c});let left=N*N-cat.length-ends.length*2,found=0,steps=0;
  // each empty square needs two neighbors that are empty, a head, or a goal still waiting
  const live=i=>own[i]===-1||own[i]<99&&!done[own[i]]&&(head[own[i]]===i||ends[own[i]][1]===i);
  const ok=i=>{if(own[i]!==-1)return true;let n=0;for(const j of nb[i])if(live(j))n++;return n>1};
  const go=()=>{if(++steps>max){found=9;return}let b=-1,bl=null;for(let c=0;c<ends.length;c++){if(done[c])continue;const l=nb[head[c]].filter(j=>own[j]===-1||j===ends[c][1]);if(!l.length)return;if(!bl||l.length<bl.length){b=c;bl=l}}if(!bl){if(!left)found++;return}
    for(const j of bl){const h=head[b];if(j===ends[b][1]){done[b]=true;if(nb[h].every(ok)&&nb[j].every(ok))go();done[b]=false}else{own[j]=b;head[b]=j;left--;if(nb[h].every(ok)&&nb[j].every(ok))go();own[j]=-1;head[b]=h;left++}if(found>1)return}};go();return found}
if(process.argv[1].endsWith('yarn-make.mjs')){const out=[];for(const[N,C,cat]of LEVELS){const nb=near(N),l=[],t0=Date.now();let tries=0;while(l.length<many&&Date.now()-t0<14000){tries++;const p=way(N,nb);
      // the cat takes two squares next to each other out of the way
      const at=cat?3+int(p.length-8):-9,cats=cat?p.slice(at,at+2):[],L=p.length;
      // how far a yarn may go from each square until it would touch itself (it would then have a shorter way)
      const far=p.map((_,i)=>{let e=i+1;for(;e<L&&e!==at;e++){let bad=false;for(let k=i;k<e-1;k++)if(nb[p[e]].includes(p[k])){bad=true;break}if(bad)break}return e}),memo=new Map();
      // can the rest from i on be cut into c yarns of 3 squares or more
      const can=(i,c)=>{if(i===at)i+=2;if(i===L)return c===0;if(!c)return false;const k=i*20+c;if(!memo.has(k)){let y=false;for(let e=i+3;e<=far[i]&&!y;e++)y=can(e,c-1);memo.set(k,y)}return memo.get(k)};
      if(!can(0,C))continue;const all=[];for(let i=0,c=C;c>0;c--){if(i===at)i+=2;const l=[];for(let e=i+3;e<=far[i];e++)if(can(e,c-1))l.push(e);const e=l[int(l.length)];all.push(p.slice(i,e));i=e}
      if(count(N,nb,all.map(q=>[q[0],q[q.length-1]]),cats)!==1)continue;l.push([all.map(q=>q.map(i=>ABC[i]).join('')).join(' '),cats])}
    console.error(N,C,cat,l.length,tries,Date.now()-t0);out.push(l.map(([a,c])=>a+(c.length?'|'+c.map(i=>ABC[i]).join(''):'')))}
  console.log(out.map(l=>JSON.stringify(l)).join(',\n'))}
