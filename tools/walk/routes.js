/* routes.js [check]: the travelers' ways from town to town, kept in realm-routes.js so that they are the same for every student (realm-caravan.js).
   One way for every two towns whose lands meet, along the roads, past camps, bosses' places, houses, trees and rocks. With it the places where a bandit may lie in wait:
   open ground, well away from towns, camps, gates, the bosses' meadows and the border of the land.
   Run it again when villages, camps, roads or bosses' places were moved, and commit realm-routes.js. check: only says whether something stands in a way now */
const fs=require('fs'),path=require('path'),{start}=require(process.env.H||'/mnt/project-files/walk-check/tools/h.js'),FILE=path.join(__dirname,'../../realm-routes.js');
const LINKS=[['g0','e2'],['g0','t1'],['e2','l2'],['t1','d1'],['d1','s2'],['l2','s2'],['l2','a2'],['d1','a2']];
// While a roaming boss visits (every three hours from midnight UTC, for half an hour: VISIT in realm-roamrules.js), its meadow is cleared of trees, and a way planned then would run through them later
if(process.argv[2]!=='check'&&Date.now()%(3*36e5)<35*6e4){console.log('A roaming boss is out and its meadow is cleared. Run this again in '+Math.ceil(35-Date.now()%(3*36e5)/6e4)+' minutes');process.exit(1)}
(async()=>{const s=await start({width:320,height:220},false,{team:['fox'],pos:'g0'}),{pg}=s;
 await pg.evaluate(()=>{window.rlLvCan=()=>false;const p=P_(),st=rlSt(p);st.tut='done';st.main=40;for(const q of RL_NODES){p.seen[q.id]=1;p.vis[q.id]=1;p.clr[q.id]=1}for(const k in RL_CAST)st.flags['met_'+k]=1;RLSC.q=[];RLSC.on=null;rlSceneDraw();render();rl3dPush()});await pg.waitForTimeout(2500);
 const f=pg.frames().find(f=>/realm3d/.test(f.url()));await f.evaluate(()=>{__noDraw=true;__rlHold(false);__tick(10,50)});
 // everything around every village stands before a way is planned
 const towns=await f.evaluate(()=>__rl3.workers.towns.map(T=>({id:T.id,x:T.x,z:T.z})));for(const T of towns){await f.evaluate(T=>{__rl3.moveTo(T.x+6,T.z+8,0);__rl3.townUp(T);__tick(4,50)},T);await pg.waitForTimeout(700);await f.evaluate(()=>{__tick(3,50)})}
 if(process.argv[2]==='check'){const bad=await f.evaluate(async()=>{const{ROUTES}=await import('./realm-routes.js?x='+Math.random()),R=__rl3,bad=[];for(const Q of ROUTES)for(let i=2;i<Q.way.length;i+=2){const[a,b,c,d]=Q.way.slice(i-2,i+2),n=Math.ceil(Math.hypot(c-a,d-b)*2);for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n;if(!R.room(x,z,.4)){bad.push(Q.from+'-'+Q.to+' at '+x.toFixed(0)+','+z.toFixed(0));break}}}return bad});
  console.log(bad.length?'IN THE WAY: '+bad.join('; '):'all ways are free');await s.stop();process.exit(bad.length?1:0)}
 const out=await f.evaluate(LINKS=>{const R=__rl3,{settled,atGate,bossWay,MEADOWS}=R.land,{sampleLand,regAt,roadDist,PADS,CAMPS}=__env,T=Object.fromEntries(R.workers.towns.map(t=>[t.id,t]));
  const X0=-300,Z0=-280,W=620,H=560,N=W*H,cost=new Float32Array(N);
  const inCamp=(x,z,m)=>R.lamps.at(x,z,m)||CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+m);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+i,z=Z0+j;if(!R.room(x,z,.6)||bossWay(x,z)||inCamp(x,z,3))continue;const d=roadDist(x,z);cost[j*W+i]=(d<1.6?1:d<4?1.7:2.6)+(R.room(x,z,1.2)?0:.5)}
  const xz=k=>[X0+k%W,Z0+Math.floor(k/W)],cell=(x,z)=>Math.round(z-Z0)*W+Math.round(x-X0);
  const nb=k=>{const o=[],i=k%W;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=k+a+b*W;if(i+a<0||i+a>=W||q<0||q>=N||!cost[q])continue;if(a&&b&&(!cost[k+a]||!cost[k+b*W]))continue;o.push(q,a&&b?1.414:1)}return o};
  // where a way ends: near the shop, but never on the way out of a house (doorway). Every way of a town has its own end, and nobody works or rests there
  const doorway=(x,z)=>R.homes.some(({q})=>{const u=x-q.dx,v=z-q.dz,s=Math.sin(q.rot),c=Math.cos(q.rot),f=u*s+v*c;return f>0&&f<6&&Math.abs(u*c-v*s)<2.4});
  const taken=[],end=id=>{const t=T[id],g=R.gather.goods.find(g=>g.node===id)||{x:t.x,z:t.z},busy=[...R.workers.posts(id),...R.homes.map(o=>o.door||[1e4,1e4])];let best=null,top=1e9;for(let a=0;a<24;a++)for(const r of[4,5,6,7,8.5,10]){const x=g.x+Math.sin(a/24*6.283)*r,z=g.z+Math.cos(a/24*6.283)*r,k=cell(x,z);if(!cost[k]||!R.room(x,z,1)||doorway(x,z)||[...busy,...taken].some(p=>Math.hypot(p[0]-x,p[1]-z)<2.2))continue;const s=r+roadDist(x,z);if(s<top){top=s;best=[Math.round(x),Math.round(z)]}}taken.push(best);return best};
  const res=[];for(const[a,b]of LINKS){const A=end(a),B=end(b);if(!A||!B){res.push({from:a,to:b,no:'no end'});continue}const S=cell(...A),E=cell(...B),d=new Float64Array(N).fill(1e9),p=new Int32Array(N).fill(-1),Q=[[S]];d[S]=0;
   for(let i=0;i<Q.length&&d[E]>i/2-1;i++)for(let h=0;Q[i]&&h<Q[i].length;h++){const q=Q[i][h];if(Math.floor(d[q]*2)!==i)continue;const o=nb(q);for(let n=0;n<o.length;n+=2){const e=d[q]+o[n+1]*(cost[q]+cost[o[n]])/2;if(e<d[o[n]]-1e-9){d[o[n]]=e;p[o[n]]=q;(Q[Math.floor(e*2)]??=[]).push(o[n])}}}
   if(d[E]>1e8){res.push({from:a,to:b,no:'no way'});continue}
   const raw=[];for(let k=E;k!==-1;k=p[k])raw.unshift(xz(k));
   // straight where it can be, without leaving the road
   const line=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2),m=Math.max(cost[cell(...a)],cost[cell(...b)])+.35;for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;if(!R.room(x,z,.55)||bossWay(x,z)||cost[cell(x,z)]>m)return false}return true};
   const way=[raw[0]];for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+14);while(j>i+1&&!line(raw[i],raw[j]))j--;way.push(raw[j]);i=j}
   let len=0,spots=[],lands=[];const reg=(x,z)=>regAt(...R.M2(x,z)),
   // near: how much closer to all that a bandit may wait, where a way has hardly another place
   seek=near=>{len=0;spots=[];lands=[];for(let i=1;i<way.length;i++){const[a,b]=[way[i-1],way[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
     for(let s=Math.ceil(len/3)*3;s<len+l;s+=3){const k=(s-len)/l,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,r=reg(x,z);if(!lands.length||lands[lands.length-1][0]!==r)lands.push([r,s]);
       if(settled(x,z,10-near)||inCamp(x,z,6-near)||atGate(x,z,8-near)||MEADOWS.some(m=>Math.hypot(m[0]-x,m[1]-z)<m[2]+3-near/2)||bossWay(x,z)||PADS.some(p=>Math.hypot(p.x-x,p.z-z)<8.5)||!R.room(x,z,1.8-near/10))continue;let edge=false;for(let q=0;q<8;q++)if(reg(x+Math.sin(q*.785)*(10-near),z+Math.cos(q*.785)*(10-near))!==r)edge=true;if(!edge)spots.push(s)}len+=l}};
   for(let near=0;near<6&&spots.length<6;near+=2)seek(near);
   res.push({from:a,to:b,len:Math.round(len),way:way.flat(),spots,lands})}
  return res},LINKS);
 // for each end six places to wait, one for everybody who can be there at once: no two people of any way on the same spot, and nobody in front of a door
 if(!out.some(q=>q.no))await f.evaluate(out=>{const R=__rl3,used=[],busy=id=>[...R.workers.posts(id),...R.homes.map(o=>o.door||[1e4,1e4])];const ends=out.flatMap(q=>[[q,0,q.from,q.way.slice(0,2)],[q,1,q.to,q.way.slice(-2)]]);for(const e of ends)e[0].wait=[[],[]];
  const doorway=(x,z)=>R.homes.some(({q})=>{const u=x-q.dx,v=z-q.dz,s=Math.sin(q.rot),c=Math.cos(q.rot),f=u*s+v*c;return f>0&&f<5&&Math.abs(u*c-v*s)<1.4});
  for(let n=0;n<6;n++)for(const[q,i,id,[X,Z]]of ends){let best=null;for(let r=0;r<4.5&&!best;r+=.3)for(let a=0;a<18&&!best;a++){const x=+(X+Math.sin(a*.349+i)*r).toFixed(1),z=+(Z+Math.cos(a*.349+i)*r).toFixed(1);if(R.room(x,z,.45)&&!doorway(x,z)&&R.room((x+X)/2,(z+Z)/2,.35)&&!used.some(p=>Math.hypot(p[0]-x,p[1]-z)<.95)&&!busy(id).some(p=>Math.hypot(p[0]-x,p[1]-z)<1.4))best=[x,z]}if(!best)throw new Error('no place to wait: '+id);used.push(best);q.wait[i].push(best)}
  return out.map(q=>q.wait)},out).then(L=>L.forEach((w,i)=>out[i].wait=w));
 for(const q of out)console.log(q.from+'-'+q.to,q.no||q.len+' m, '+q.way.length/2+' points, '+q.spots.length+' places for a bandit; '+q.lands.map(l=>l.join(' ')).join(', '));
 if(out.some(q=>q.no))process.exit(1);
 fs.writeFileSync(FILE,'// The travelers\' ways from town to town: x, z, x, z, ... in metres, how far along each a bandit may wait, and where people wait at its two ends. Written by tools/walk/routes.js, not by hand\nexport const ROUTES=[\n'+out.map(q=>JSON.stringify({from:q.from,to:q.to,way:q.way,spots:q.spots,wait:q.wait})).join(',\n')+'];\n');console.log((fs.statSync(FILE).size/1024).toFixed(1)+' KB');
 console.log(s.logs.filter(l=>!/willRead|GPU/.test(l)).slice(0,5));await s.stop()})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)});
