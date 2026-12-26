/* Two test players play each other over a line with a delay, without a picture: does every match end the same on both sides, and how long does it take?
   node tools/pingpong/match.mjs [matches] */
import {SKILL,bot} from '../../pingpong-rules.js';import {newMatch,TO} from '../../pingpong-match.js';
const N=+process.argv[2]||60;let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
// a stand-in for the class site: one newest message, as in live.js
export function wire(delay,shake=0){let t=0;const q=[],mk=(role,o)=>({ev:null,here:{},off:false,went:false,asked:false,net:null}),S={a:mk(),b:mk()};
  for(const r of['a','b']){const o=r==='a'?'b':'a',s=S[r];s.net={role:r,name:'Player '+o,uid:r,oppUid:o,send(e){e.n=(s.ev?s.ev.n:0)+1;s.ev=e;q.push({t:t+delay+Math.random()*shake,to:o,e:structuredClone(e)})},last:()=>s.ev,ready(){s.here[r]=1;q.push({t:t+delay,to:o,r})},both:()=>!!s.here[o],gone:()=>s.went,steady:()=>!s.off,quiet(){s.asked=true;s.went=true}}}
  return{S,tick(dt){t+=dt;for(let i=0;i<q.length;i++){const m=q[i];if(m.t>t||S[m.to].off)continue;q.splice(i--,1);const s=S[m.to];if(m.r)s.here[m.r]=1;else if(!s.ev||m.e.n>s.ev.n)s.ev=m.e}}}}
export function play(ka,kb,delay,o={}){const w=wire(delay,o.shake||0),A=newMatch(w.S.a.net),C=newMatch(w.S.b.net),pa=bot(SKILL[ka]),pb=bot(SKILL[kb]);A.start();let t=0,late=o.late||0,began=false,why={},jump=0,prev=null;
  while((A.phase!=='done'||C.phase!=='done'&&!o.sleep&&began)&&t<900){t+=1/60;w.tick(1/60);if(t>=late&&!began){began=true;C.start()}A.step(1/60,pa(A));if(began&&!(o.sleep&&t>o.sleep)&&!(o.slow&&Math.floor(t*60)%2))C.step(1/60,o.silent?{hit:{}}:pb(C));if(o.drop)w.S.b.off=t>o.drop&&t<o.drop+4;
    for(const e of A.events)if(e.k==='point')why[e.why]=(why[e.why]||0)+1;A.events.length=C.events.length=0;const B=A.ball;if(prev&&B.a&&B.a===prev.a)jump=Math.max(jump,Math.hypot(B.x-prev.x,B.y-prev.y,B.z-prev.z));prev={a:B.a,x:B.x,y:B.y,z:B.z}}
  return{t,A:A.result(),C:C.result(),same:A.res!==C.res&&A.pts[0]===C.pts[1]&&A.pts[1]===C.pts[0],rally:A.stats.rally,why,jump,left:A.left,lag:A.lag}}
const mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const[a,b]of[['first','first'],['beginner','beginner'],['middle','middle'],['good','good'],['good','beginner']])for(const d of[.05,.25]){const L=[];for(let i=0;i<N;i++)L.push(play(a,b,d,{shake:d/2}));const why={};for(const g of L)for(const k in g.why)why[k]=(why[k]||0)+g.why[k];
  ok(`${a} against ${b}, ${d*1000} ms`,L.every(g=>g.same&&Math.max(g.A.my,g.A.opp)===TO&&!g.left),`minutes ${(mid(L.map(g=>g.t))/60).toFixed(1)} (longest ${(Math.max(...L.map(g=>g.t))/60).toFixed(1)}), first one won ${L.filter(g=>g.A.win).length}/${N}, longest rally ${mid(L.map(g=>g.rally))}, lag ${mid(L.map(g=>g.lag)).toFixed(2)}, ${JSON.stringify(why)}`)}
const all=(n,o,f)=>{const L=[];for(let i=0;i<12;i++)L.push(play('middle','middle',.08,o));ok(n,L.every(f),JSON.stringify(L.map(g=>[Math.round(g.t),g.A.my,g.A.opp,!!g.left])))};
all('one opens the game 20 seconds later',{late:20},g=>g.same&&!g.left);all('the line of one is down for 4 seconds',{drop:14},g=>g.same&&!g.left);all('one computer runs at half speed',{slow:true},g=>g.same&&!g.left);
all('one never touches anything: the game serves for them and they lose',{silent:true},g=>g.same&&g.A.win&&!g.left&&g.t<120);all('one falls asleep: the other wins soon after',{sleep:12},g=>g.left&&g.A.win&&g.t<40);
all('one never arrives',{late:9e9},g=>g.left&&g.t<80);
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
