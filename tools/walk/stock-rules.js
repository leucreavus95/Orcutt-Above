// villagers' goods at the trading stand (realm-stock.js): the price rule over weeks, then two students, a stranger and a teacher against the real rules. node stock-rules.js, needs the Firestore emulator on 8088
const {initializeTestEnvironment}=require('@firebase/rules-unit-testing'),fs=require('fs'),vm=require('vm'),R=(process.env.ROOT||'/home/user/Orcutt-Above')+'/';
(async()=>{const env=await initializeTestEnvironment({projectId:'t'+Date.now(),firestore:{rules:fs.readFileSync(R+'firestore.rules','utf8'),host:'127.0.0.1',port:8088}});
let n=0,bad=0;const ok=(t,c)=>{n++;if(!c){bad++;console.log('FAIL',t)}};
await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();await d.doc('classes/c1').set({owner:'T'});await d.doc('classes/c2').set({owner:'T'});for(const s of'ABCX')await d.doc('students/'+s).set({name:'Name '+s,classId:s==='X'?'c2':'c1',owner:'T'});for(const[u,s,k]of[['uA','A','c1'],['uA2','A','c1'],['uB','B','c1'],['uC','C','c1'],['uX','X','c2']])await d.doc('sessions/'+u).set({sid:s,cid:k})});
const rd=f=>(f==='realm-core.js'&&fs.existsSync(R+'realm-load.js')?fs.readFileSync(R+'realm-load.js','utf8').split('// is the Realm paused')[0].replace('"use strict";',''):'')+fs.readFileSync(R+f,'utf8');   // the settings moved to realm-load.js (Dec 23)
const files=['realm-data.js','realm-roster.js','realm-core.js','realm-craft.js','realm-meals.js','realm-market.js','realm-stock.js'],live=fs.readFileSync(R+'live.js','utf8');
const src=files.map(f=>{let s=rd(f).replace('"use strict";','');return f==='realm-craft.js'?s.split('/* ---------- pictures')[0].replace(/const RL_MATART/g,'var RL_MATART'):f==='realm-meals.js'?s.split('/* ---------- rules')[0].split('const _rlMatUseF')[0]:/realm-(market|stock)/.test(f)?s.split("/* ---------- the stand's window")[0]:s}).join('\n').replace(/^/,'var RL_MATART={};\n')+'\n'+live.slice(live.indexOf('function lRealmDoc'),live.indexOf('/* ====',live.indexOf('function lRealmDoc')));
const tab=(uid,sid,cls,role)=>{const db=env.authenticatedContext(uid,role?{email:'aarguijo2@orcutt-schools.net',email_verified:true}:{}).firestore();
 const X={console:{...console,warn(){}},Math,Date,setTimeout,clearTimeout,crypto,LIVE:{on:true,db,role:role||'student',owner:'T',sess:{sid,cid:cls}},store:{kind:'live'},state:{classes:[{id:'c1',name:'P1'},{id:'c2',name:'P2'}].filter(c=>role||c.id===cls),students:[['A','c1'],['B','c1'],['C','c1'],['X','c2']].filter(q=>role||q[1]===cls).map(([id,classId])=>({id,classId,name:'Name '+id})),settings:{}},ui:{sId:sid,sTab:'card'},rlNum:n=>String(n),toasts:[],status:[]};X.C=id=>X.state.classes.find(c=>c.id===id);X.S=id=>X.state.students.find(s=>s.id===id);X.toast=m=>X.toasts.push(m);X.setStatus=s=>X.status.push(s);
 const run=new Function('X','with(X){'+src+';store.db=L_REALM_DB;return c=>eval(c)}')(X);return{X,db,run,load:()=>run(`rlLoad('${sid}')`),start:()=>run(`rlMkStart(S('${sid}'))`),try:async c=>{try{await run(c);return'ok'}catch(e){if(process.env.V)console.log(c.slice(0,40),e.mk||e.code,String(e.message).slice(0,300));return e.mk||e.code||String(e)}},have:k=>run(`rlMatHave(RLS.cache['${sid}'],'${k}')`),flush:()=>run(`rlFlush('${sid}')`)}};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),saved=async(t,s)=>JSON.parse((await t.db.doc('realm/'+s).get()).data().json);
const A=tab('uA','A','c1'),A2=tab('uA2','A','c1'),B=tab('uB','B','c1'),C=tab('uC','C','c1'),X=tab('uX','X','c2'),T=tab('T','A','c1','teacher');

for(const t of[A,B,C,X])await t.load();
// ---- the price rule, without a database: 60 days, packs a day of each thing that a class buys
const sim=(buy,days=60)=>A.run(`(${((buy,days)=>{let doc={w:0,g:{},x:{}},w=100002,out=[];const f=eval(buy);for(let d=0;d<days;d++){let st;for(let k=0;k<4;k++,w++){st=rlVilRoll(doc,w);const x=rlVilAt(st,'g','copper'),n=Math.max(0,Math.min(3-x[0],f(d,k,x[2])));if(n)st=doc={w,x:{},g:{...st.g,'g.copper':[x[0]+n,x[1]+n,x[2]]}}}out.push(rlVilAt(st,'g','copper')[2])}return out}).toString()})(${JSON.stringify(buy)},${days})`);
const show=(t,L)=>console.log(t.padEnd(34),L.filter((_,i)=>i%5===0).join(' '));
const all=sim('()=>3');show('everything bought, always',all);ok('stops at 200%',Math.max(...all)===200);
show('one pack a day',sim('(d,k)=>k===1?1:0'));const half=sim('(d,k)=>k===1||k===2?3:0');show('two of four restocks bought out',half);
const none=sim('()=>0');show('nobody buys anything',none);ok('no buyers, no change',none.every(x=>x===100));
const fair=sim('(d,k,q)=>k===1||k===2?(q<=120?3:q<=150?1:0):0');show('buys less when it is dear',fair);ok('settles in the middle',fair.slice(-20).every(x=>x>=100&&x<=175));
ok('bought once, then others bought: falls to 75%',A.run(`(()=>{let st={w:0,g:{},x:{}},w=100002;for(let d=0;d<40;d++,w+=4){st=rlVilRoll(st,w);st={w,x:{},g:{...st.g,'g.hide':[1,1,100]}}}return rlVilAt(st,'g','copper')[2]})()`)===75);
// sales outside the packs: day(list of [thing, percent paid or 0 for the merchant]), repeated
const days=(L,k,n=20,r='')=>A.run(`(()=>{let st={w:0,g:{},x:{}},w=100002;const out=[];for(let d=0;d<${n};d++,w+=4){st=rlVilRoll(st,w);out.push(Math.round(rlVilRateIn(st,'${k}')));for(const[x,p]of ${JSON.stringify(L)})st=rlVilAdd(st,x,p);st={...st,w}}return out})()`),cop=n=>({k:'mat',m:'copper',n}),core={k:'mat',m:'core_g',n:1},gear={k:'gear',g:{r:'epic'}};
const say=(t,L)=>{show(t,L);return L};
ok('students buy 30 copper a day: up',say('classmates: 30 copper a day',days([[cop(30),100]],'copper'))[2]===116);
ok('the merchant’s 30 copper count too',say('merchant: 30 copper a day',days([[cop(30),0]],'copper'))[2]===116);
ok('10 a day: stays',days([[cop(10),100]],'copper').at(-1)===100);
ok('they pay more than suggested: up',say('10 copper a day, paid 130%',days([[cop(10),130]],'copper'))[2]===110);ok('they pay less: down',say('10 copper a day, paid 60%',days([[cop(10),60]],'copper')).at(-1)===75);
ok('boss materials move',say('one heartwood a day',days([[core,100]],'core_g'))[2]===116);ok('gear moves by rarity',days([[gear,100]],'*epic')[2]===116&&days([[gear,100]],'*rare')[2]===100);
ok('back to usual when nobody buys them',A.run(`(()=>{let st={w:100002,g:{},x:{core_g:[0,0,0,160]}};for(let d=1;d<20;d++){st=rlVilRoll(st,100002+d*4);st=rlVilAdd(st,{k:'mat',m:'copper',n:1},100)}return rlVilRateIn(st,'core_g')})()`)===100);
ok('two friends passing 1 copper at 9 times the price change nothing upward',Math.max(...say('cheat: 1 copper at 900%',days([[cop(1),900]],'copper')))===100);
ok('two friends passing plenty stay within the limits',say('cheat: 999 copper at 300%',days([[cop(999),300]],'copper',40)).every(x=>x<=200));
ok('text fits the rule on the busiest day',A.run(`(()=>{const st={w:1,g:{},x:{}};for(const r in RL_VILGOODS)for(const m of RL_VILGOODS[r])st.g[rlVilKey(r,m)]=[3,12,200];for(const k of RL_VILALL)st.x[k]=[99999,99999,9999999,200];return rlVilText(st).length})()`)<2000);
ok('lowest price stays above what orders pay',A.run('RL_VILX*RL_VILLOW/100>2*1.25'));
console.log('usual price of a pack',JSON.stringify(A.run(`Object.fromEntries(Object.entries(RL_VILGOODS).map(([r,L])=>[r,L.map(m=>m+' '+rlVilCost({w:0,g:{},x:{}},r,m)).join(', ')]))`)));
ok('broken documents are cleaned',A.run(`JSON.stringify(rlVilRead({w:5,json:'{"g.copper":[-4,900,99999],"g.zzz":[1,1,1],"g.fiber":["x"]}'}))`)==='{"w":5,"g":{"g.copper":[0,12,200]},"x":{}}');
// ---- the real rules
for(const[t,s]of[[A,'A'],[B,'B'],[C,'C'],[X,'X']])t.run(`RLS.cache.${s}.gold=20000;RLS.cache.${s}.clr={}`);for(const t of[A,B,C,X])await t.flush();await T.load();for(const t of[A,B,C,X,T])t.start();await wait(500);
const left=t=>t.run(`3-rlVilAt(rlVilState(),'g','copper')[0]`),gold=(t,s)=>t.run(`RLS.cache.${s}.gold`),buy=(t,s,c=400,r='g',m='copper')=>t.try(`rlVilBuy('${s}','${r}','${m}',${c})`);
ok('full at the start',left(A)===3&&left(X)===3);ok('A buys',await buy(A,'A')==='ok');await wait(300);ok('paid and in the store',gold(A,'A')===19600&&A.have('copper')===10&&(await saved(A,'A')).gold===19600);ok('B sees 2 left, the other class 3, the teacher 2',left(B)===2&&left(X)===3&&left(T)===2);
ok('one pack for each student',await buy(A,'A')==='gone'&&gold(A,'A')===19600);A.run('delete RLS.cache.A.vil');ok('the next six hours',await buy(A,'A')==='ok');await wait(200);const r=await Promise.all([buy(B,'B'),buy(C,'C')]);ok('the last pack goes to one of two '+r,r.filter(x=>x==='ok').length===1&&r.includes('gone'));ok('the loser paid nothing',gold(B,'B')+gold(C,'C')===39600);await wait(300);ok('sold out for all',left(A)===0&&left(B)===0&&left(C)===0);
ok('wrong price',await buy(A,'A',5,'g','greenwood')==='price');ok('land not reached',await buy(A,'A',2800,'a','star')==='short');A.run('RLS.cache.A.gold=10');ok('not enough gold',await buy(A,'A',400,'g','greenwood')==='short'&&gold(A,'A')===10);A.run('RLS.cache.A.gold=20000');
// six hours later, and a day later
const now=Date.now,shift=async(ms,f)=>{const old=Date.now;Date.now=()=>now()+ms;try{return await f()}finally{Date.now=old}};
await shift(216e5,async()=>ok('new packs after six hours',left(A)===3));
await env.withSecurityRulesDisabled(async c=>{const d=c.firestore().doc('stock/c1'),v=(await d.get()).data(),j=JSON.parse(v.json);j['g.copper']=[0,7,100];await d.update({w:v.w-4,json:JSON.stringify(j)})});await wait(400);
ok('a day later: copper up 15%, wood down 5%',A.run(`rlVilCost(rlVilState(),'g','copper')`)===460&&A.run(`rlVilCost(rlVilState(),'g','greenwood')`)===380);ok('students’ suggested price follows',Math.round(A.run(`rlMkWorth({k:'mat',m:'copper',n:10})`))===115);B.run('delete RLS.cache.B.vil');ok('bought at the new price',await buy(B,'B',460)==='ok');
// a trade between classmates counts, in the same step
{const cnt=()=>A.run(`(rlVilState().x.greenwood||[0]).join()`),was=cnt();A.run('RLS.cache.A.store.greenwood=40');await A.try(`rlMkPost('A',{k:'mat',m:'greenwood',n:20},{k:'gold',n:240})`);await wait(300);const id=C.run('RLMK.list[0].id');ok('C buys from A',await C.try(`rlMkBuy('C','${id}')`)==='ok');await wait(300);
 ok('counted for all, with what was paid: '+cnt(),was==='0'&&/^20,20,2\d{3},100$/.test(cnt())&&B.run('rlVilState().x.greenwood[0]')===20);
 await C.run(`rlVilNote('C',{k:'mat',m:'greenwood',n:30})`);await wait(300);ok('the merchant’s pack counts: '+cnt(),/^50,20,/.test(cnt()));
 // where the stock can't be read, trading goes on
 A.run('RLS.cache.A.store.greenwood=40');await A.try(`rlMkPost('A',{k:'mat',m:'greenwood',n:5},{k:'gold',n:50})`);await wait(300);C.run('RLVIL.got=null');const i2=C.run(`RLMK.list.find(o=>o.st==='open').id`);ok('trading without the stock',await C.try(`rlMkBuy('C','${i2}')`)==='ok')}
// straight at the database, as a student with dev tools
const no=async(t,f)=>{let d=0;try{await f}catch(e){d=e.code==='permission-denied'}ok(t,d)},W=Math.floor(now()/216e5),doc={isle:'c1',classId:'c1',owner:'T',w:W,json:'{}'};
await no('other class writes',X.db.doc('stock/c1').set(doc));await no('other class reads',X.db.doc('stock/c1').get());await no('ahead of the clock',A.db.doc('stock/c1').set({...doc,w:W+1}));await no('back in time',A.db.doc('stock/c1').set({...doc,w:W-1}));await no('extra fields',A.db.doc('stock/c1').set({...doc,z:1}));await no('too long',A.db.doc('stock/c1').set({...doc,json:'x'.repeat(2100)}));await no('a student deletes it',A.db.doc('stock/c1').delete());await no('under another name',A.db.doc('stock/zz').set(doc));
let e=0;await T.db.collection('stock').where('owner','==','T').get().then(q=>Promise.all(q.docs.map(d=>d.ref.delete()))).catch(()=>e=1);ok('the teacher can clear it',!e);
console.log(n+' checks, '+bad+' failed');process.exit(0)})().catch(e=>{console.log(e);process.exit(1)});
