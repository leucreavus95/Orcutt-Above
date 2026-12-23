/* Do the other students move evenly on the screen? node tools/heist/smooth.mjs   Before the fix: 4 to 7 sudden changes of speed a second for each of them, now about 0.2 */
import{runMatch}from'../../heist-rules.js';import{liveMatch}from'../../heist-live.js';
let s=5;const rnd=()=>(s=s*16807%2147483647)/2147483647;const w=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
for(const[name,fps,jit,lag]of[['60 fps',60,0,0],['30 fps',30,.3,0],['uneven phone',45,.8,0],['server',60,.1,40]]){let T=0,mine='',mail=[],post=[];const M=runMatch({get ins(){return{a:mine}},state:v=>lag?post.push([T+lag*(.7+rnd()*.8),v]):mail=[v]},[{slot:'a'}],rnd),L=liveMatch({input:v=>{mine=v}},'a',()=>T);L.hello();
 let last=null,simT=0,bad=0,n=0,turns=0,raw=0,rl=null,rt=0,rn=0,stall=0,flips=0,sm=0;
 while(T<90000){const f=1000/fps*(1+(rnd()-.5)*jit);const e=T+f;while(simT<e){simT+=16.7;T=Math.min(simT,e);M.tick(simT);const v=M.G.kids.map(k=>[k.face,k.vx,k.vz]);if(rl&&M.G.phase==='run')for(let i=1;i<4;i++){rn++;if(w(v[i][0]-rl[i][0])>.6)rt++}rl=v}T=e;
  if(lag){while(post[0]&&post[0][0]<=T)mail.push(post.shift()[1])}for(const m of mail.splice(0))L.take(m);L.step({mx:0,mz:0});L.show(f/1000);
  const p=L.G.kids.map(k=>[k.x,k.z,k.face,k.fly||k.down>0]);if(last&&L.G.phase==='run'&&T>8000)for(let i=1;i<4;i++){if(p[i][3]||last[i][3])continue;const v=Math.hypot(p[i][0]-last[i][0],p[i][1]-last[i][1])/f*1000;n++;const q=(L.pv??=[])[i];if(q!==undefined&&Math.abs(v-q)>2&&Math.max(v,q)<14)bad++;L.pv[i]=v;if(w(p[i][2]-last[i][2])>.35)turns++}last=p}
 console.log(name,'speed jumps per runner per second',(bad/3/82).toFixed(2),'| visible sharp turns per s',(turns/3/82).toFixed(2),'| in the rules, turns >35 deg per s',(rt/rn*60).toFixed(2))}
