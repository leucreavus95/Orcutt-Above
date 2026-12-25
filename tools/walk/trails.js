/* trails.js: the trails of the roaming monsters that walk through a whole land, kept in realm-trails.js so that they are the same for every student.
   Three round trips in each of the first two lands and four in the others, each past every part of it that can be reached on foot, in another order. They keep away from villages, camps, the campfires of the lantern people and the ground in front
   of their gates, the bosses' places and meadows, the shore, trees and rocks. The edge of a boss's meadow is crossed only where there is no other way. They cross roads but don't follow them, and in the first two lands they keep well away from
   roads, village entrances and the places of the story, so that a new student can walk around them.
   Run it again when villages, camps, bosses' places or many trees were moved, and commit realm-trails.js. A single new thing in the way doesn't matter: a monster walks around it. */
const fs=require('fs'),path=require('path'),{start}=require(process.env.H||'/mnt/project-files/walk-check/tools/h.js'),FILE=path.join(__dirname,'../../realm-trails.js');
const LANDS='getldsa',EACH=L=>'ge'.includes(L)?3:4;   // fewer in the first two lands
(async()=>{const s=await start({width:320,height:220},false,{team:['fox'],pos:'g0'}),{pg}=s;
 await pg.evaluate(()=>{window.rlLvCan=()=>false;const p=P_(),st=rlSt(p);st.tut='done';st.main=40;for(const q of RL_NODES){p.seen[q.id]=1;p.vis[q.id]=1;p.clr[q.id]=1}for(const k in RL_CAST)st.flags['met_'+k]=1;RLSC.q=[];RLSC.on=null;rlSceneDraw();render();rl3dPush()});await pg.waitForTimeout(2500);
 const f=pg.frames().find(f=>/realm3d/.test(f.url()));await f.evaluate(()=>{__noDraw=true;__rlHold(false);__tick(10,50)});await pg.waitForTimeout(1500);
 const out={};for(const L of LANDS){const r=await f.evaluate(([L,EACH])=>{
  const R=__rl3,{settled,atGate,bossWay,MEADOWS}=R.land,{sampleLand,regAt,roadDist,PADS}=__env,P=R.data().regs[L].poly.map(q=>R.W2(...q)),X0=Math.floor(Math.min(...P.map(p=>p[0])))-8,Z0=Math.floor(Math.min(...P.map(p=>p[1])))-8,W=Math.ceil(Math.max(...P.map(p=>p[0])))+8-X0,H=Math.ceil(Math.max(...P.map(p=>p[1])))+8-Z0;
  let rs=0;for(const c of L)rs=rs*31+c.charCodeAt(0)>>>0;const rnd=()=>{rs=rs+0x6d2b79f5>>>0;let t=Math.imul(rs^rs>>>15,rs|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const soft='ge'.includes(L),near=(x,z)=>{const d=roadDist(x,z);return d<3.5?soft?9:2:soft&&d<9?3:0};
  const dry=(x,z)=>{for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const m=R.M2(x+a,z+b);if(sampleLand(...m)<.55||regAt(...m)!==L)return false}return true};
  const ok=(x,z)=>dry(x,z)&&!settled(x,z,soft?7:3)&&!R.camps.inside(x,z,1.5)&&!R.lamps.at(x,z,1.5)&&!atGate(x,z,L==='d'?6:9)&&!PADS.some(p=>Math.hypot(p.x-x,p.z-z)<(soft?10:6))&&!MEADOWS.some(m=>Math.hypot(m[0]-x,m[1]-z)<m[2]-4)&&R.room(x,z,.55);
  const N=W*H,cost=new Float32Array(N);let free=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+i,z=Z0+j;if(!ok(x,z))continue;free++;cost[j*W+i]=1+near(x,z)+(bossWay(x,z)?3:0)+(MEADOWS.some(m=>Math.hypot(m[0]-x,m[1]-z)<m[2]+1)?8:0)+(R.room(x,z,1.3)?0:.8)+(settled(x,z,8)?10:0)+(settled(x,z,12)||R.camps.inside(x,z,3)||atGate(x,z)?2:0)}
  // the largest piece that hangs together
  const nb=k=>{const o=[],i=k%W;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=k+a+b*W;if(i+a<0||i+a>=W||q<0||q>=N||!cost[q])continue;if(a&&b&&(!cost[k+a]||!cost[k+b*W]))continue;o.push(q,a&&b?1.414:1)}return o};
  const id=new Int32Array(N),size=[0];for(let k=0;k<N;k++){if(!cost[k]||id[k])continue;const n=size.length,S=[k];id[k]=n;let c=0;while(S.length){const q=S.pop();c++;const o=nb(q);for(let i=0;i<o.length;i+=2)if(!id[o[i]]){id[o[i]]=n;S.push(o[i])}}size.push(c)}
  const big=size.indexOf(Math.max(...size)),cells=[];for(let k=0;k<N;k++)if(id[k]===big)cells.push(k);
  const from=k=>{const d=new Float64Array(N).fill(1e9),p=new Int32Array(N).fill(-1),B=[[k]];d[k]=0;   // buckets of half a metre
    for(let b=0;b<B.length;b++)for(let a=0;B[b]&&a<B[b].length;a++){const q=B[b][a];if(Math.floor(d[q]*2)!==b)continue;const o=nb(q);for(let i=0;i<o.length;i+=2){const e=d[q]+o[i+1]*(cost[q]+cost[o[i]])/2;if(e<d[o[i]]-1e-9){d[o[i]]=e;p[o[i]]=q;(B[Math.floor(e*2)]??=[]).push(o[i])}}}return{d,p}};
  const xz=k=>[X0+k%W,Z0+Math.floor(k/W)],free2=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,k=Math.round(z-Z0)*W+Math.round(x-X0);if(!cost[k]||plain[k]>1.9||!R.room(x,z,.55))return false}return true};
  const plain=cost.slice(),trails=[],seen=[];for(let t=0;t<EACH;t++){
   // places all over the land, 24 m or more apart, then the shortest round trip past them
   const S=[];for(let n=0;n<4000;n++){const k=cells[rnd()*cells.length|0],[x,z]=xz(k);if(plain[k]<1.5&&S.every(q=>Math.hypot(xz(q)[0]-x,xz(q)[1]-z)>24))S.push(k)}
   const F=S.map(from),D=(a,b)=>F[a].d[S[b]];let T=S.map((_,i)=>i);for(let i=T.length;i-->1;){const j=rnd()*(i+1)|0;[T[i],T[j]]=[T[j],T[i]]}
   for(let on=true;on;){on=false;for(let i=0;i<T.length-1;i++)for(let j=i+2;j<T.length;j++){if(!i&&j===T.length-1)continue;const a=T[i],b=T[i+1],c=T[j],d=T[(j+1)%T.length];if(D(a,c)+D(b,d)<D(a,b)+D(c,d)-1e-6){T=[...T.slice(0,i+1),...T.slice(i+1,j+1).reverse(),...T.slice(j+1)];on=true}}}
   const way=[];for(let i=0;i<T.length;i++){const a=T[i],b=S[T[(i+1)%T.length]],q=[];for(let k=b;k!==S[a];k=F[a].p[k])q.push(k);q.push(S[a]);q.reverse();q.pop();
     // straight where it can be
     const Q=[...q,b].map(xz);let k=0;while(k<Q.length-1){way.push(Q[k]);let n=Math.min(Q.length-1,k+22);while(n>k+1&&!free2(Q[k],Q[n]))n--;k=n}}
   // there and back on the same line looks silly: a short way out and home again is cut off
   for(let on=true;on;){on=false;for(let i=0;i<way.length&&way.length>8;i++){const a=way[i],c=way[(i+2)%way.length];if(Math.hypot(a[0]-c[0],a[1]-c[1])<2.5){way.splice((i+1)%way.length,1);on=true;break}}}
   trails.push(way.flat());
   // the next ones rather take other ways through the same land
   for(const k of cells){const[x,z]=xz(k);if(way.some((a,i)=>__seg(x,z,...a,...way[(i+1)%way.length])<5))cost[k]+=1.5}let len=0;way.forEach((a,i)=>{const b=way[(i+1)%way.length];len+=Math.hypot(a[0]-b[0],a[1]-b[1])});const reach=cells.filter(k=>{const[x,z]=xz(k);return way.some((a,i)=>__seg(x,z,...a,...way[(i+1)%way.length])<15)}).length/cells.length;seen.push(way.length+' points '+Math.round(len)+' m, passes within 15 m of '+Math.round(reach*100)+'%')}
  return{trails,seen,free,big:cells.length,pieces:size.slice(1).filter(n=>n>60).join()}},[L,EACH(L)]);
  out[L]=r.trails;console.log(L,'free',r.free,'in one piece',r.big,'(pieces',r.pieces+')\n  '+r.seen.join('\n  '))}
 fs.writeFileSync(FILE,'// The trails of the roaming monsters, round trips through each land: x, z, x, z, ... in metres. Written by tools/walk/trails.js, not by hand\nexport const TRAILS={\n'+Object.entries(out).map(([k,L])=>k+':'+JSON.stringify(L)).join(',\n')+'};\n');console.log((fs.statSync(FILE).size/1024).toFixed(1)+' KB');console.log(s.logs.filter(l=>!/willRead|GPU/.test(l)).slice(0,5));await s.stop()})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)});
