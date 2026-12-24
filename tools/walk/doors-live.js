// doors-live.js: two students in two browsers through the real live server: is a house door, or a camp gate, open on both screens at the same time? (needs the Firestore emulator on 8088 and wrangler dev on 8790, like seen.js)
const {seed,tok}=require('./cs.js'),{start}=require('/tmp/h2.js');(async()=>{const env=await seed();let n=0,bad=0;const ok=(t,c)=>{n++;console.log(c?'ok  ':'FAIL',t);if(!c)bad++},wait=ms=>new Promise(r=>setTimeout(r,ms));
const vp={width:760,height:480};const S=await Promise.all([0,1].map(who=>start(vp,false,{team:['fox'],vis:['g0'],pos:'g0',who})));
const ids=await Promise.all(S.map(s=>s.pg.evaluate(()=>[ui.sId,S(ui.sId).classId,S(ui.sId).name])));
await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();for(let i=0;i<2;i++){const[s,k,name]=ids[i];await d.doc('classes/'+k).set({owner:'T'});await d.doc('sessions/u'+i).set({sid:s,cid:k});await d.doc('students/'+s).set({name,classId:k,owner:'T'})}});
await Promise.all(S.map((s,i)=>s.pg.evaluate(t=>{localStorage.setItem('rumble.ws','ws://localhost:8790');window.rlLvCan=()=>true;window.rlLvToken=async()=>t;const p=P_();rlSt(p).tut='done';for(const n of RL_NODES){p.seen[n.id]=1;if(RL_CAMPS[n.id])rlCampSt(p,n.id).paid=1}RLSC.q=[];RLSC.on=null;rlSceneDraw();render();rl3dPush();window.rlScene=()=>{};window.rlSceneShow=()=>{}},tok('u'+i))));
S.forEach(s=>{s.fr=s.pg.frames().find(f=>/realm3d/.test(f.url()))});await wait(3500);ok('connected',(await Promise.all(S.map(s=>s.pg.evaluate(()=>!!RLLV.me&&RLLV.all.size)))).join()==='1,1');
const live=async sec=>{for(let t=0;t<sec*1000;t+=100){await Promise.all(S.map(s=>s.fr.evaluate(()=>{__noDraw=1;__tick(3,33);__noDraw=0})));await wait(45)}};
const go=(i,x,z)=>S[i].fr.evaluate(([x,z])=>{__rl3.wild.forEach(w=>w.cd=99);__rl3.moveTo(x,z,0)},[x,z]),door=()=>Promise.all(S.map(s=>s.fr.evaluate(()=>+__rl3.homes[__h0].open.toFixed(1))));
// in front of the inn: where the door is, and which way is out
const D=await S[0].fr.evaluate(()=>{const R=__rl3,v=R.VILLAGE.find(q=>q.n.id==='g0'&&/inn/i.test(q.role||q.k))||R.VILLAGE.find(q=>q.n.id==='g0');return[v.x,v.z,v.dx,v.dz]}),out=[D[2]-D[0],D[3]-D[1]],l=Math.hypot(...out),at=d=>[D[2]+out[0]/l*d,D[3]+out[1]/l*d];
await Promise.all(S.map(s=>s.fr.evaluate(()=>{__rl3.townUp(__rl3.walkers.towns.find(t=>t.id==='g0'))})));await go(0,...at(1));await go(1,...at(16));await live(3);
await Promise.all(S.map(s=>s.fr.evaluate(D=>{window.__h0=__rl3.homes.findIndex(o=>o.q.x===D[0]&&o.q.z===D[1])},D)));
ok('both shut at first '+await door(),(await door()).join()==='0,0');
await S[0].fr.evaluate(()=>__rl3.doors.ask(__rl3.homes[__h0]));await live(2.2);let a=await door();ok('student 1 opens the inn: '+a,a.join()==='1,1');
ok('the other one sees the room too',await S[1].fr.evaluate(()=>!!__rl3.homes[__h0].room));
await live(5);a=await door();ok('it stays open while student 1 stands there: '+a,a.join()==='1,1');
await go(0,...at(12));await live(1.5);a=await door();ok('still open just after they left: '+a,a.join()==='1,1');await live(4);a=await door();ok('then shut for both: '+a,a.join()==='0,0');
// both at the door, the one who opened it goes
await go(0,...at(1));await live(1);await S[0].fr.evaluate(()=>__rl3.doors.ask(__rl3.homes[__h0]));await live(1.5);await go(1,...at(3));await live(1.5);await go(0,...at(14));await live(6);a=await door();ok('student 2 still stands there: '+a,a.join()==='1,1');await go(1,...at(15));await live(6);a=await door();ok('both are gone: '+a,a.join()==='0,0');
// a student who comes later
await go(1,D[0]+400,D[1]);await go(0,...at(1));await live(1);await S[0].fr.evaluate(()=>__rl3.doors.ask(__rl3.homes[__h0]));await live(2);await go(1,...at(16));await live(3.5);a=await door();ok('student 2 comes along later and finds it open: '+a,a.join()==='1,1');
await Promise.all(S.map(s=>s.fr.evaluate(()=>{const l=document.getElementById('load');if(l)l.style.display='none';__tick(2,33)})));await Promise.all(S.map((s,i)=>s.pg.screenshot({path:'/tmp/same/door'+i+'.jpg',type:'jpeg',quality:85})));
// camp gates
const G=await S[0].fr.evaluate(()=>{const c=__rl3.camps.camps.find(c=>c.id[0]==='g');return c.id}),gate=()=>Promise.all(S.map(s=>s.fr.evaluate(G=>{const c=__rl3.camps.camps.find(c=>c.id===G);return[+!c.shut&&+!!c.open,+Math.abs(c.leaf[0].rotation.y).toFixed(1)]},G)));
const gz=(i,d)=>S[i].fr.evaluate(([G,d])=>{const R=__rl3,c=R.camps.camps.find(c=>c.id===G);R.wild.forEach(w=>w.cd=99);R.moveTo(...R.camps.at(c,0,c.gz+d),0);if(c.packs)c.packs.forEach(P=>{P.step=()=>null;P.alert=()=>{}})},[G,d]);
await S[0].fr.evaluate(G=>__rl3.moveTo(__rl3.camps.camps.find(c=>c.id===G).x+30,__rl3.camps.camps.find(c=>c.id===G).z,0),G);await S[1].fr.evaluate(G=>__rl3.moveTo(__rl3.camps.camps.find(c=>c.id===G).x+30,__rl3.camps.camps.find(c=>c.id===G).z+3,0),G);await live(5);await gz(0,2);await gz(1,14);await live(2);a=await gate();ok('the gate of '+G+' is shut for both '+JSON.stringify(a),!a[0][0]&&!a[1][0]);
await S[0].fr.evaluate(()=>{const u=__rl3.camps.use();u[1]()});await live(3);a=await gate();ok('student 1 opens it: '+JSON.stringify(a),a[0][0]&&a[1][0]&&a[0][1]>.5&&a[1][1]>.5);
await gz(0,12);await live(7);a=await gate();ok('and it shuts for both: '+JSON.stringify(a),!a[0][0]&&!a[1][0]);
// one who hasn't paid must not get in through the other's gate
await S[1].pg.evaluate(G=>{rlCampSt(P_(),G).paid=0;rl3dPush()},G);await live(1);await gz(0,2);await live(1);await S[0].fr.evaluate(()=>{const u=__rl3.camps.use();u[1]()});await live(3);a=await gate();ok('student 2 has not paid: it stays shut for them '+JSON.stringify(a),a[0][0]&&!a[1][0]);
// the one who keeps a door open closes the page
await go(0,...at(1));await go(1,...at(12));await live(2);await S[0].fr.evaluate(()=>__rl3.doors.ask(__rl3.homes[__h0]));await live(2);a=await door();await S[0].pg.evaluate(()=>rlLvStop());await S[0].pg.evaluate(()=>{window.rlLvSync=()=>{}});await live(2.5);const b=await door();ok('student 1 closes the page: '+a+' then '+b[1],a[1]===1&&b[1]===0);
console.log(n,'checks',bad,'failed',S.flatMap(s=>s.logs).filter(l=>!/willRead|GPU/.test(l)).slice(0,5));for(const s of S)await s.stop();await env.cleanup?.();process.exit(bad?1:0)})().catch(e=>{console.log(String(e.stack).slice(0,900));process.exit(1)})
