// samelive.js: two students in two browsers, through the real live server and rules: the same places and the same way round on both screens? (needs the Firestore emulator on 8088 and wrangler dev on 8790, like seen.js)
const {seed,tok}=require('./cs.js'),{start}=require('/tmp/h2.js');(async()=>{const env=await seed();let n=0,bad=0;const ok=(t,c)=>{n++;console.log(c?'ok  ':'FAIL',t);if(!c)bad++},wait=ms=>new Promise(r=>setTimeout(r,ms));
const vp={width:760,height:480},P={team:['fox'],clr:['g1','g8'],vis:['g0'],pos:'g0'};const S=await Promise.all([start(vp,false,{...P,who:0}),start(vp,false,{team:['fox'],vis:['g0'],pos:'g0',who:1})]);
const ids=await Promise.all(S.map(s=>s.pg.evaluate(()=>[ui.sId,S(ui.sId).classId,S(ui.sId).name])));
await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();for(let i=0;i<2;i++){const[s,k,name]=ids[i];await d.doc('classes/'+k).set({owner:'T'});await d.doc('sessions/u'+i).set({sid:s,cid:k});await d.doc('students/'+s).set({name,classId:k,owner:'T'})}});
// the second computer's clock is 7 minutes wrong
await S[1].pg.evaluate(()=>{const n=Date.now.bind(Date);Date.now=()=>n()+42e4});
await Promise.all(S.map((s,i)=>s.pg.evaluate(t=>{localStorage.setItem('rumble.ws','ws://localhost:8790');window.rlLvCan=()=>true;window.rlLvToken=async()=>t;const p=P_();rlSt(p).tut='done';render()},tok('u'+i))));
S.forEach(s=>{s.fr=s.pg.frames().find(f=>/realm3d/.test(f.url()))});await wait(3500);ok('connected',(await Promise.all(S.map(s=>s.pg.evaluate(()=>!!RLLV.me&&RLLV.all.size)))).join()==='1,1');
{for(let i=0;i<40&&!(await Promise.all(S.map(s=>s.pg.evaluate(()=>RLLV.best<120)))).every(Boolean);i++)await wait(500);const c=await Promise.all(S.map(s=>s.pg.evaluate(()=>[RLLV.skew,Math.round(RLLV.best)]))),d=Math.abs(c[0][0]-c[1][0]-42e4);ok(`both have the server's time, ${d.toFixed(0)} ms apart (answers took ${c.map(q=>q[1]).join(' and ')} ms)`,d<150)}
const live=async k=>{for(let i=0;i<k;i++){await Promise.all(S.map(s=>s.fr.evaluate(()=>{__noDraw=1;__tick(3,33);__noDraw=0})));await wait(60)}};
const q=await S[0].fr.evaluate(()=>{const P=__env.PADS.find(p=>p.n.id==='g0');return[P.x,P.z]});
await Promise.all(S.map((s,i)=>s.fr.evaluate(([x,z,i])=>__rl3.moveTo(x+4+i*2.2,z+5,i?-1.2:1.2),[...q,i])));await live(30);
const T=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*57.3,me=s=>s.fr.evaluate(()=>[__rl3.me.x,__rl3.me.z,__rl3.me.yaw]),mate=s=>s.fr.evaluate(()=>{const o=[...__rl3.friends.crowd.all.values()][0];return o&&[o.x,o.z,o.yaw]});
const both=async t=>{for(const[i,j]of[[0,1],[1,0]]){const a=await mate(S[i]),b=await me(S[j]);ok(`${t}: student ${j+1} on screen ${i+1} is ${(Math.hypot(a[0]-b[0],a[1]-b[1])*100).toFixed(0)} cm and ${T(a[2],b[2]).toFixed(0)}° off`,Math.hypot(a[0]-b[0],a[1]-b[1])<.08&&T(a[2],b[2])<6)}};
await both('standing, just arrived');
await S[1].fr.evaluate(()=>{__rl3.me.yaw=2.6});await live(25);await both('turned on the spot');
await S[1].fr.evaluate(()=>__rlKey('KeyW',true));await live(8);await S[1].fr.evaluate(()=>{__rlKey('KeyW',false);__rlKey('KeyD',true)});await live(4);await S[1].fr.evaluate(()=>__rlKey('KeyD',false));await live(30);await both('after a walk');
const folk=s=>s.fr.evaluate(()=>[...__rl3.walkers.towns.flatMap(T=>(T.all||[]).map(w=>['v'+w.i,w])),...__rl3.workers.all.filter(w=>w.placed).map(w=>[w.town.id+w.job+w.i,w]),...[...__rl3.caravan.all].filter(w=>w.placed).map(w=>['t'+w.key,w])].map(([k,w])=>[k,w.x,w.z,w.rot+(w.o?w.o.yaw:0),!!w.halt,!!w.g]));
// someone who walks may be a step apart: the clocks are read while the page loads (up to half a second), and a student who stops them is seen a little late
const cmp=async t=>{const[a,b]=await Promise.all(S.map(folk)),M=new Map(b.map(q=>[q[0],q]));let far=0,rot=0,c=0,who='';for(const p of a){const o=M.get(p[0]);if(!o){who+=p[0]+' missing ';continue}c++;const d=Math.hypot(o[1]-p[1],o[2]-p[2]);if(d>far){far=d;who=p[0]}if(p[5]&&o[5])rot=Math.max(rot,T(p[3],o[3]))}ok(`${t}: ${c} villagers, furthest apart ${far.toFixed(2)} m (${who}), turned ${rot.toFixed(0)}° apart, stopped for a student: ${a.filter(q=>q[4]).length}/${b.filter(q=>q[4]).length}`,c>=9&&far<.6&&c===a.length&&c===b.length);return a};
await live(20);await cmp('villagers');
// the first student goes to stand next to a villager, the second stays away
const v=(await folk(S[0])).find(q=>q[0]==='v0');await S[0].fr.evaluate(v=>__rl3.moveTo(v[1]+1.3,v[2]+.4,0),v);await live(30);await cmp('student 1 stands by one');await live(60);await cmp('a while later');
{const st=()=>Promise.all(S.map(s=>s.fr.evaluate(()=>{const v=new (__rl3.camera.position.constructor)();return[...__rl3.folk.all].filter(o=>o.ready).map(o=>{o.g.getWorldPosition(v);return[v.x.toFixed(0)+','+v.z.toFixed(0),o.yaw,o.speed]}).filter(q=>!q[2])})));const[a,b]=await st(),M=new Map(b);let w=0,c=0;for(const[k,y]of a)if(M.has(k)){c++;w=Math.max(w,T(y,M.get(k)))}ok(`${c} people who stand still look the same way, at most ${w.toFixed(0)}° apart`,c>2&&w<15)}
await Promise.all(S.map((s,i)=>s.fr.evaluate(()=>{const l=document.getElementById('load');if(l)l.style.display='none';__tick(2,33)})));
await Promise.all(S.map((s,i)=>s.pg.screenshot({path:'/tmp/same/live'+i+'.jpg',type:'jpeg',quality:85})));
console.log(n,'checks',bad,'failed',S.flatMap(s=>s.logs).filter(l=>!/willRead|GPU/.test(l)).slice(0,5));for(const s of S)await s.stop();await env.cleanup?.();process.exit(bad?1:0)})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)})
