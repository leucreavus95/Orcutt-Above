/* One teacher sign-in, two previewed students, and a real student: they find, invite and play each other.
   node tools/duel/seats.js <folder for pictures>
   Needs: the site on 8123, tools/heist/server.sh (match server, 8787), and the Firebase emulators with this repo's rules:
   firebase emulators:start --only auth,database --project demo-oa   (auth 9099, database 9000)
   FB: folder with the firebase npm package (12.x). */
const {chromium}=require('playwright'),fs=require('fs');const dir=process.argv[2],FB=process.env.FB||'/tmp/fbc/node_modules/firebase';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,v?'':x);if(!v)bad++};
 const open=async(c,i,role)=>{const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>/ui is not defined/.test(e.message)||ok('page error '+i+' '+e.message.slice(0,200),false));
  p.on('console',m=>/permission_denied|Realtime listen|Answer failed/i.test(m.text())&&ok('console '+i+' '+m.text().slice(0,200),false));
  await p.route(/^https:\/\/[^/]*(googleapis|youtube|ytimg)/,r=>r.abort());await p.route(/gstatic\.com\/firebasejs/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(FB+'/'+r.request().url().split('/').pop())}));
  await p.addInitScript(()=>{try{localStorage.setItem('rumble.ws','ws://localhost:8787')}catch(e){}if(top===window)window.claude={}});
  await p.goto('http://localhost:8123/index.html');await p.waitForFunction(()=>typeof state!=='undefined'&&state&&typeof firebase!=='undefined');
  await p.evaluate(async([i,role])=>{state=defaultState();store.db=null;window.save=()=>{};
   const app=firebase.initializeApp({apiKey:'x',projectId:'demo-oa',databaseURL:'http://localhost:9000?ns=demo-oa'},'seats');app.auth().useEmulator('http://localhost:9099',{disableWarnings:true});
   let u=await new Promise(r=>{const f=app.auth().onAuthStateChanged(v=>{f();r(v)})});if(!u)u=(await app.auth().signInAnonymously()).user;
   LIVE.on=true;LIVE.role=role;LIVE.auth=app.auth();LIVE.rt=app.database();const cid=state.students[0].classId,s=state.students.filter(x=>x.classId===cid)[i];
   ui.mode='student';ui.sId=s.id;s.coins=100;ui.sTab='play';ui.arcSec='all';if(role==='student')LIVE.sess={cid,sid:s.id};window.__sid=s.id;render();
   if(role==='teacher')duelSync();else{DUEL.onChange=duelOnChange;duelStart()}},[i,role]);return p};
 const T=await b.newContext({viewport:{width:900,height:700}}),U=await b.newContext({viewport:{width:900,height:700}}),A=await open(T,0,'teacher'),B=await open(T,1,'teacher'),C=await open(U,2,'student'),P=[A,B,C];
 const uid=await Promise.all(P.map(p=>p.evaluate(()=>LIVE.auth.currentUser.uid)));ok('the two previews share one sign-in, the student has another',uid[0]===uid[1]&&uid[0]!==uid[2]);
 const sid=await Promise.all(P.map(p=>p.evaluate(()=>__sid)));
 for(const[i,p]of P.entries()){await p.waitForFunction(()=>duelOnline().length===2,null,{timeout:15000}).catch(()=>{});const l=await p.evaluate(()=>duelOnline().map(x=>x.sid).sort());ok('player '+i+' sees the other two',l.join()===sid.filter((_,k)=>k!==i).sort().join(),l.join())}
 const list=await A.evaluate(()=>{tpSync([S(__sid).classId]);return new Promise(r=>setTimeout(()=>r(tpList(S(__sid).classId).map(x=>x.sid).sort()),800))});ok("the teacher's online list has all three once",list.join()===[...sid].sort().join(),list.join());
 const play=async(from,to,game,name)=>{const ps=[from,...to];for(const p of P)await p.bringToFront().catch(()=>{});
  await from.evaluate(g=>{ui.duelGame=g;ui.modal={type:'duel'};renderModal()},game);
  for(const t of to){const id=await t.evaluate(()=>__sid);await from.click(`#modal [data-sid="${id}"]`)}if(game==='heist3d')await from.click('#modal [data-a=heistAsk]');
  for(const t of to)await t.click('#modal [data-a=inviteYes]');for(const p of P)if(!ps.includes(p))ok(name+': the third one is not asked',await p.evaluate(()=>!ui.invite&&!ui.duel));
  for(const p of ps)await p.waitForFunction(()=>ui.duel&&ui.duel.lane,null,{timeout:30000});const d=await Promise.all(ps.map(p=>p.evaluate(()=>({m:ui.duel.mid,l:ui.duel.lane,c:S(ui.sId).coins,f:ui.duel.fee}))));
  ok(name+': one match, run by the server',d.every(x=>x.m===d[0].m&&x.l==='srv'),JSON.stringify(d));ok(name+': free with the teacher in it',d.every(x=>x.c===100&&!x.f),JSON.stringify(d));
  // everyone's keys reach their own player only
  await from.waitForTimeout(2500);const n=await Promise.all(ps.map(p=>p.evaluate(()=>({me:DUEL.ch.me,peers:DUEL.ch.fastPeers.length,st:!!DUEL.ch.oppState,gone:DUEL.ch.gone}))));
  ok(name+': all connected, each with a line of their own',n.every(x=>x.peers===ps.length&&x.st&&!x.gone)&&new Set(n.map(x=>x.me)).size===ps.length,JSON.stringify(n));
  if(dir)await from.screenshot({path:`${dir}/${name.replace(/\W+/g,'-')}.jpg`,type:'jpeg'}).catch(()=>{});
  // one leaves: the other hears it
  await to[0].evaluate(()=>{DUEL.ch.leave();leaveGame();ui.duel=null;duelSetBusy(false);render()});await from.waitForFunction(()=>DUEL.ch&&DUEL.ch.gone||!ui.duel||ui.duel.phase!=='play',null,{timeout:9000}).then(()=>ok(name+': the others hear that one left',true),()=>ok(name+': the others hear that one left',false));
  for(const p of ps)await p.evaluate(()=>{leaveGame();ui.duel=null;ui.modal=null;DUEL.out=null;DUEL.pend=null;duelSetBusy(false);renderModal();render()});await from.waitForTimeout(800)};
 await play(A,[B],'soccer3d','rumble preview to preview');await play(C,[B],'soccer3d','rumble student to preview');await play(B,[A,C],'heist3d','heist three players');
 // saying no, and leaving the preview
 await A.evaluate(()=>{for(const k of['cool','snub'])DUEL[k]={};ui.duelGame='soccer3d';ui.modal={type:'duel'};renderModal()});await A.click(`#modal [data-sid="${sid[1]}"]`);await B.click('#modal [data-a=inviteNo]');await A.waitForFunction(()=>DUEL.out&&DUEL.out.st==='no').then(()=>ok('no is heard',true),()=>ok('no is heard',false));
 await B.evaluate(()=>{ui.mode='teacher';duelSync()});await C.waitForFunction(([id])=>!duelOnline().some(x=>x.sid===id),[sid[1]],{timeout:6000}).then(()=>ok('a closed preview leaves the list',true),()=>ok('a closed preview leaves the list',false));ok('the other preview stays',await C.evaluate(id=>duelOnline().some(x=>x.sid===id),sid[0]));
 // a student has the site open twice and closes one: still on the list. A page from before the seats takes the teacher's whole line away: the seat comes back
 const C2=await open(U,2,'student');await A.waitForTimeout(3500);await C2.evaluate(()=>duelStop());await A.waitForTimeout(700);ok('closing one of two windows keeps the student on the list',await A.evaluate(id=>duelOnline().some(x=>x.sid===id),sid[2]));
 await A.evaluate(()=>LIVE.rt.ref('presence/'+DUEL.room+'/'+LIVE.auth.currentUser.uid).remove());await A.waitForTimeout(700);ok('a preview whose line was taken away is back',await C.evaluate(id=>duelOnline().some(x=>x.sid===id),sid[0]));
 await A.close();await C.waitForFunction(()=>!duelOnline().length,null,{timeout:8000}).then(()=>ok('a closed window leaves the list',true),()=>ok('a closed window leaves the list',false));
 console.log(bad?bad+' FAILED':'all passed');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
