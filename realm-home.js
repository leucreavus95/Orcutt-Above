/* ================================================================
   HOUSING ISLAND, the saving side: who owns which plot, upkeep and storage.
   The rules are in realm-plots.js, the land in realm-island.js, the 3D page is island3d.html.
   A student's own part is in their Realm save: home = {plot, until, house, store, own, put, plans, want}.
   What classmates may see is one document for each plot that is owned:
     plots/{isle}_{plot}: {isle, classId, owner, sid, name, plot, house, items, until, t}   (items: the furniture, readRoom in realm-plots.js)
   isle is the island. Every class has its own (the class's id) until the teacher links it with
   another; linked classes hold the same isle on their class record, and share the plots.
   The document's name holds the plot, so a plot can never have two owners. Every step
   changes the save and the plot together (rlSafe in realm-market.js), or not at all.
   Nice house stamps are stamps/{isle}_{sid}: {isle, classId, owner, sid, to, wk, t}: whose houses a student stamped this week.
   ================================================================ */
const RLHM={open:false,list:[],on:'',st:'',un:null,busy:false,mod:null,load:null,wrap:null,f:null,news:'',told:'',st2:'',stamps:[],un2:null};
const rlHmMods=()=>RLHM.mod?Promise.resolve(RLHM.mod):RLHM.load??=Promise.all([import('./realm-plots.js?v=202612262252'),import('./realm-island.js?v=202612262252')]).then(([P,I])=>RLHM.mod={P,I}).catch(e=>{RLHM.load=null;throw e});
// school breaks are kept as one flat list, from, to, from, to... The last "to" is 0 while the break is on
const rlHmBreaks=()=>{const b=rlCfg().breaks||[],L=[];for(let i=0;i<b.length;i+=2)L.push([b[i],b[i+1]||null]);return L};
const rlHmBreakOn=()=>{const b=rlHmBreaks();return!!b.length&&b.at(-1)[1]===null};
// the teacher and the test student can go there before it is open to the class
const rlHmMay=()=>{const c=rlCfg();return!!c.island||typeof isTeach==='function'&&isTeach()||!!c.tester&&c.tester===ui.sId};
const rlHmPath=(s,plot)=>'plots/'+rlHmIsle(s.classId)+'_'+plot;

/* ---------- the class's plots, always up to date ---------- */
function rlHmGot(docs,old){RLHM.st='on';RLHM.list=docs.map(d=>d&&typeof d.plot==='string'&&d.sid?{plot:d.plot,sid:d.sid,cid:d.classId,isle:d.isle,name:d.name||'',house:d.house||null,items:typeof d.items==='string'?d.items:'',until:+d.until||0}:null).filter(Boolean);
  rlHmPush();if(!old)rlHmCheck().catch(e=>console.warn('Housing island',e));if(ui.mode!=='student'&&document.getElementById('rl-hometeach'))render()}
function rlHmStart(s){const key=store.kind+(s?s.id+rlHmIsle(s.classId):'teacher');if(RLHM.on===key)return;if(RLHM.un)RLHM.un();if(RLHM.un2)RLHM.un2();Object.assign(RLHM,{on:key,list:[],st:'wait',un:null,told:'',st2:'',stamps:[],un2:null});if(s)rlHmStamps(s);
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>rlHmGot(Object.values(rlLocal.all('plots'))),0);else RLHM.st='off';return}
  const c=LIVE.db.collection('plots'),q=LIVE.role==='teacher'?c.where('owner','==',LIVE.owner):c.where('isle','==',rlHmIsle(s.classId));
  RLHM.un=q.onSnapshot(sn=>rlHmGot(sn.docs.map(d=>d.data()),sn.metadata.fromCache),e=>{console.warn('Housing island',e);RLHM.st='off';rlHmPush()})}
/* ---------- nice house stamps: one for each house a week, never your own ---------- */
function rlHmStamps(s){const got=L=>{RLHM.st2='on';RLHM.stamps=L.filter(d=>d&&d.sid&&Array.isArray(d.to));rlHmPush()};
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>got(Object.values(rlLocal.all('stamps')).filter(d=>d.isle===rlHmIsle(s.classId))),0);return}
  RLHM.un2=LIVE.db.collection('stamps').where('isle','==',rlHmIsle(s.classId)).onSnapshot(sn=>got(sn.docs.map(d=>d.data())),e=>{console.warn('Stamps',e);RLHM.st2='off';rlHmPush()})}
// this week's stamps for each house's owner, whom I stamped, and the owners with the most (more than one if they are level)
function rlHmTally(sid){const wk=rlOrdWeek(),at=new Map(RLHM.list.filter(d=>d.house&&!rlHmLapsed(d)).map(d=>[d.sid,0])),L=RLHM.stamps.filter(d=>d.wk===wk);
  for(const d of L)for(const x of new Set(d.to))if(x!==d.sid&&at.has(x))at.set(x,at.get(x)+1);const top=Math.max(0,...at.values());
  return{n:at,mine:(L.find(d=>d.sid===sid)||{to:[]}).to,best:top?[...at].filter(([,v])=>v===top).map(([k])=>k):[]}}
// gives a stamp to the house on this plot, or takes it back. '' when it is saved, or the reason why not
async function rlHmStamp(sid,plot){const s=S(sid),isle=rlHmIsle(s.classId),d=RLHM.list.find(x=>x.isle===isle&&x.plot===plot);if(!d||!d.house)return'There is no house here any more.';if(d.sid===sid)return'You can’t stamp your own house.';if(RLHM.st2!=='on')return'Stamps don’t work right now. Try again later.';
  const was=rlHmTally(sid).mine,to=was.includes(d.sid)?was.filter(x=>x!==d.sid):[...was,d.sid].slice(-48),id=isle+'_'+sid,doc={isle,classId:s.classId,owner:rlMkLive()?LIVE.owner:'',sid,to,wk:rlOrdWeek(),t:Date.now()};
  if(rlMkLive()&&LINE.lost)return'No internet connection. Stamp this house when it’s back.';
  // without a line this waits, so after a moment the student hears that it is still on its way
  try{if(rlMkLive()){const sent=LIVE.db.doc('stamps/'+id).set(doc);sent.catch(e=>console.warn('Stamp',e));if(await Promise.race([sent.then(()=>0),new Promise(ok=>setTimeout(ok,6000,1))]))return'The internet is slow right now. Your stamp is saved as soon as it gets through.'}else{const all=rlLocal.all('stamps');all[id]=doc;rlLocal.put('stamps',all);RLHM.stamps=[...RLHM.stamps.filter(x=>x.sid!==sid),doc];rlHmPush()}return''}
  catch(e){console.warn('Stamp',e);return'That did not go through. Check your connection and try again.'}}
// is this plot free again because nobody paid for two weeks?
const rlHmLapsed=(d,now=Date.now())=>RLHM.mod.P.upkeep({plot:d.plot,until:d.until},now,rlHmBreaks()).lost;

/* ---------- one step: buy a plot, pay, put up a house, take one out of storage, buy a blueprint, build furniture, place it, or tidy up ---------- */
// '' when it is done and saved, or the reason why not
async function rlHmStep(sid,kind,arg){
  if(RLHM.busy)return'One moment, still saving.';RLHM.busy=true;
  try{const{P,I}=await rlHmMods(),s=S(sid),plotOf=id=>I.PLOTS.find(q=>q.id===id)||null,now=Date.now(),brk=rlHmBreaks(),must=why=>{if(why)throw rlMkErr(why)};
    if(kind==='buy'&&!plotOf(arg))return'That plot is not on this island.';
    const isle=rlHmIsle(s.classId),cls='classes/'+s.classId,paths=[...new Set([RLS.cache[sid].home.plot,kind==='buy'||kind==='moved'?arg:null])].filter(Boolean).map(id=>rlHmPath(s,id)).concat(cls);
    await rlSafe(sid,paths,(p,docs)=>{const h=p.home,w={},of=id=>'plots/'+isle+'_'+id,D=h.plot?docs[of(h.plot)]:null,mine=!!D&&D.sid===sid;let gone=false;if(docs[cls]&&(docs[cls].isle||s.classId)!==isle)throw rlMkErr('Your class has just moved to another island. Try again in a moment.');
      const mark=()=>{w[of(h.plot)]={isle,classId:s.classId,name:s.name,owner:rlMkLive()?LIVE.owner:'',sid,plot:h.plot,house:h.house,items:h.put||'',until:h.until,t:now}};
      // the class was linked or unlinked, and this student's plot is another one of the same size now
      if(kind==='moved'){const d=docs[of(arg)];if(!d||d.sid!==sid)throw rlMkErr('fine');h.plot=arg;return w}
      // two unpaid weeks, or the teacher cleared the plot: everything on it goes to the storehouse
      if(h.plot&&(!mine||P.upkeep(h,now,brk).lost)){if(mine)w[of(h.plot)]=null;P.leave(h);gone=true}
      if(kind==='tidy'){if(!gone)throw rlMkErr('fine');return w}
      if(kind==='buy'){const q=plotOf(arg),d=docs[of(arg)],was=plotOf(h.plot);if(d&&d.sid!==sid&&!P.upkeep({plot:arg,until:d.until},now,brk).lost)throw rlMkErr('A classmate already has this plot.');
        must(P.buyPlot(p,h,q,now,brk,was));if(was)w[of(was.id)]=null;mark();return w}
      if(kind==='plan'||kind==='make'){must((kind==='plan'?P.buyPlan:P.build)(p,h,arg));return w}
      if(kind==='want'){if(h.want===arg)delete h.want;else{if(!P.plans(h).includes(arg))throw rlMkErr('You need the blueprint first.');h.want=arg;p.pin=null}return w}   // it stays the student's, whatever happens to the plot
      if(gone)throw rlMkErr('This plot is not yours any more. Your things are in the storehouse.');
      must(kind==='pay'?P.payUpkeep(p,h,plotOf(h.plot),arg,now,brk):kind==='build'?P.buyHouse(p,h,plotOf(h.plot),arg):kind==='place'?P.arrange(h,arg):kind==='back'?P.fromStore(h,plotOf(h.plot),arg):'?');mark();return w});
    if(!rlMkLive())setTimeout(()=>rlHmGot(Object.values(rlLocal.all('plots'))),0);
    return''}
  catch(e){if(e.mk==='stale'){await rlMkStale(sid);return'You used the Realm in another tab or on another device. Try again.'}
    if(e.mk)return e.mk;console.warn('Housing island',e);return'That did not go through. Check your connection and try again. Nothing was lost.'}
  finally{RLHM.busy=false;rlHmPush()}}
// the plot in the save and the class's list disagree, or the upkeep ran out: put it right, and tell the student once
async function rlHmCheck(){const sid=ui.sId,s=S(sid),p=s&&RLS.cache[sid];if(ui.mode!=='student'||!p||!p.home.plot||RLHM.st!=='on'||RLHM.busy)return;const{P,I}=await rlHmMods(),h=p.home;if(!h.plot)return;
  const isle=rlHmIsle(s.classId);let d=RLHM.list.find(x=>x.isle===isle&&x.plot===h.plot);const own=RLHM.list.find(x=>x.isle===isle&&x.sid===sid);
  if(own&&own.plot!==h.plot){if(await rlHmStep(sid,'moved',own.plot)==='')rlHmTell(`Your class is on another island now. Your plot there is ${I.address(I.PLOTS.find(q=>q.id===own.plot))}.`);d=own;if(h.plot!==own.plot)return}
  const u=P.upkeep(h,Date.now(),rlHmBreaks()),at=I.address(I.PLOTS.find(q=>q.id===h.plot)||{no:'',hood:'Your plot'}),had=!!h.house;
  if(!d||d.sid!==sid||u.lost){if(await rlHmStep(sid,'tidy')==='')rlHmTell(`${u.lost?`Two weeks went unpaid, so ${at} is for sale again.`:`${at} is not yours any more.`}${had?' Your house is safe in the storehouse.':''}`)}
  else if(u.late&&!rlHmBreakOn()&&RLHM.told!==sid){RLHM.told=sid;rlHmTell(`You owe upkeep for ${at}: ${rlPlural(u.owed,'week')}. Pay it on the housing island by ${new Date(u.vacant).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}.`)}}
/* ---------- decorating that was never finished with Done: the page closed, or the computer went off ----------
   This computer keeps how the room stood, {was, t}: was is what the save had when they began. On the next visit it is stored, unless the house has changed since */
const rlHmNote=sid=>'rl-deco-'+sid;
function rlHmNoted(sid,was,t){try{if(was===t)localStorage.removeItem(rlHmNote(sid));else localStorage.setItem(rlHmNote(sid),JSON.stringify({was,t,plot:P_().home.plot}))}catch(e){}}
async function rlHmDraft(sid){let d=null;try{d=JSON.parse(localStorage.getItem(rlHmNote(sid)))}catch(e){}const p=RLS.cache[sid];if(!d||!p||rlMkCut())return;
  if(p.home.plot===d.plot&&p.home.house&&(p.home.put||'')===d.was&&/connection/.test(await rlHmStep(sid,'place',d.t)))return;   // not stored: it waits for the next visit
  rlHmNoted(sid,'','')}
function rlHmTell(t){if(RLHM.open){RLHM.news=t;rlHmPush()}else rlTell(t)}

/* ---------- the island's page ---------- */
function rlHmData(){const s=S(ui.sId),p=P_(),news=RLHM.news;RLHM.news='';
  const T=rlHmTally(s.id),res={};for(const F of Object.values(RLHM.mod.P.FURN))for(const[k]of F.need)res[k]??={n:(RL_ANY[k]||RL_MAT[k]).n,from:rlMatFrom(k),icon:rlMatIcon(k)};
  const boss={};for(const F of Object.values(RLHM.mod.P.FURN))if(F.boss)boss[F.boss]=RL_N[F.boss].boss[2];
  return{name:s.name,mat:{...p.mat},store:{...p.store},clr:{...p.clr},boss,res,look:lookOf(s.equip),gold:p.gold,mount:p.mount||null,home:JSON.parse(JSON.stringify(p.home)),breaks:rlHmBreaks(),st:RLHM.st,stamps:RLHM.st2==='on',news,
    plots:RLHM.list.filter(d=>d.isle===rlHmIsle(s.classId)&&(d.sid===s.id||!rlHmLapsed(d))).map(d=>({id:d.plot,house:d.house,items:d.items,mine:d.sid===s.id,name:d.name||'A student',nice:T.n.get(d.sid)||0,given:T.mine.includes(d.sid),best:T.best.includes(d.sid)}))}}
// new clothes from another device, a school break that starts or ends: the island hears of them too
function rlHmLook(){const w=RLHM.f&&RLHM.f.contentWindow,k=JSON.stringify([lookOf(S(ui.sId).equip),rlHmBreaks()]);if(w&&w.__islUpdate&&RLHM.look!==k){RLHM.look=k;rlHmPush()}}
function rlHmPush(){try{const w=RLHM.f&&RLHM.f.contentWindow;if(w&&w.__islUpdate&&P_())w.__islUpdate(rlHmData())}catch(e){console.warn(e)}}
async function rlHmGo(){const s=S(ui.sId),p=P_();if(!s||!p||RLHM.open)return;
  if(!rlHmMay()){toast('The ferry is not sailing right now.');return}
  if(!rlRegOpen(p,'e')&&!(typeof isTeach==='function'&&isTeach())){toast(`The ferry takes you once you have beaten ${RL_N.g8.n}.`);return}
  rlHmStart(s);try{await rlHmMods()}catch(e){toast('The ferry can’t sail right now. Check your connection and try again.');return}
  if(RLHM.st==='off'){RLHM.on='';toast('The ferry can’t sail right now. Try again later.');return}
  if(RLHM.open||ui.mode!=='student'||ui.sTab!=='realm')return;Object.assign(rlUI(),{v:'world',modal:null,node:null});rlMateClose(true);RLHM.open=true;await rlHmCheck();await rlHmDraft(s.id);render()}
function rlHmLeave(){if(!RLHM.open)return;rlMateClose(true);RLHM.open=false;const c=RlComic.get('island');if(c)c.drop();if(RLHM.wrap)RLHM.wrap.remove();RLHM.wrap=RLHM.f=null;window.__rlHome=null;render()}
function rlHmMount(){if(RLHM.wrap)return;const sid=ui.sId;
  window.__rlHome={data:rlHmData,sound:()=>rlSoundNow(),line:()=>LINE.lost,step:async(kind,arg)=>{const bad=await rlHmStep(sid,kind,arg);if(kind==='place'&&!bad)rlHmNoted(sid,'','');return bad},draft:(was,t)=>rlHmNoted(sid,was,t),stamp:plot=>rlHmStamp(sid,plot),leave:rlHmLeave,
    ready:()=>new Promise(ok=>{const t0=Date.now(),t=setInterval(()=>{if(RLHM.st==='on'||RLHM.st==='off'||Date.now()-t0>12000){clearInterval(t);ok(RLHM.st==='on')}},60)})};
  const w=RLHM.wrap=document.createElement('div');w.className='rl-home';const f=RLHM.f=document.createElement('iframe');f.title='The housing island in 3D';f.onload=()=>{try{f.focus()}catch(e){}};w.append(f);document.body.appendChild(w);
  rlFrame(f,'island3d.html?v='+(typeof siteV==='function'?siteV():''),{id:'island',name:'The island',open:()=>RlComic.open('island',{label:'The housing island'}).set(.1),back:['Back to the Realm',rlHmLeave]})}
// the teacher closes the island or the Realm while the student is there: what they decorated is saved first (rlLeaveRoom in realm-leave.js), then they go back and hear why
async function rlHmShut(){if(RLHM.shutting)return;RLHM.shutting=true;const sid=ui.sId;try{await rlLeaveRoom()}finally{RLHM.shutting=false}
  if(!RLHM.open||ui.sId!==sid||rlHmMay()&&!rlPaused())return;rlHmLeave();if(!rlPaused())rlTell('The housing island is closed right now. Your plot and your things are safe.')}
// on the island, the Realm's own world is put away, so a small computer never draws both
const _sRealmH=sRealm;sRealm=function(s){return RLHM.open&&!rlPaused()&&RLS.cache[s.id]?'<div class="loading" id="rl-home">You are on the housing island.</div>':_sRealmH(s)};
const _rl3dSyncH=rl3dSync;rl3dSync=function(){if(RLHM.open){if(ui.mode==='student'&&ui.sTab==='realm'&&!rlPaused()&&rlHmMay()){if(RL3.stop)RL3.stop();rlHmStart(S(ui.sId));rlHmMount();rlHmLook();return}
    if(ui.mode==='student'&&ui.sTab==='realm'&&RLHM.wrap)return void rlHmShut();
    RLHM.open=false;const c=RlComic.get('island');if(c)c.drop();if(RLHM.wrap)RLHM.wrap.remove();RLHM.wrap=RLHM.f=null;window.__rlHome=null}
  _rl3dSyncH()};
/* the furniture whose materials a student is after, counted at the edge of the screen in the Realm world. It takes the place of a gear piece */
const _rlTrackH=rlTrackHTML;rlTrackHTML=function(p){const k=p.home&&p.home.want;if(!k||p.pin||!rlHmMay())return _rlTrackH(p);if(!RLHM.mod){rlHmMods().then(()=>rlHudSync()).catch(()=>{});return''}const F=RLHM.mod.P.FURN[k];if(!F)return _rlTrackH(p);const ok=RLHM.mod.P.canBuild(p,p.home,k);
  return`<div class="rlt${ok?' ready':''}" style="--sc:#b98a4e"><div class="rlt-h"><span class="rlt-fur">${RLHM.mod.P.picture(k)}</span><b>${F.n}</b><button data-a="rlHmUnwant" title="Stop tracking" aria-label="Stop tracking">✕</button></div>${F.need.map(([m,n])=>rlTrackLine(p,{k:m,n})).join('')}${ok?'<p class="rlt-go">Ready! Build it in your house on the island</p>':`<div class="rlt-f"><span>Bag <b class="num">${rlBagUsed(p)}</b> of ${RL_BAG}</span></div>`}</div>`};
REALM_ACTIONS.rlHmUnwant=()=>{const p=P_();delete p.home.want;rlSave(ui.sId);render()};
/* the way there: a ferry sign in Orcutt Village (realm-gather.js) */
const _rlBridgeH=rl3dBridge;rl3dBridge=function(){_rlBridgeH();window.__rlWorld.island=()=>rlHmGo()};
const _rlDataH=rl3dData;rl3dData=function(){const d=_rlDataH(),s=S(ui.sId);if(s&&rlHmMay()){rlHmStart(s);d.gather.island=true}return d};

/* ---------- the teacher's part, in the Realm settings ---------- */
function rlHomeTeach(set){rlHmStart(null);if(!RLHM.mod)rlHmMods().then(()=>render()).catch(()=>{});const on=rlHmBreakOn(),M=RLHM.mod,L=state.classes,mates=c=>L.filter(x=>x!==c&&rlHmIsle(x.id)===rlHmIsle(c.id)),names=l=>l.map(x=>esc(x.name)).join(', ');
  // one choice for each class: its own island, or together with another class (one entry for each island)
  const link=c=>{const seen=new Set(),me=rlHmIsle(c.id),with_=mates(c),o=L.filter(x=>x!==c&&!seen.has(rlHmIsle(x.id))&&seen.add(rlHmIsle(x.id)));
    return`<label class="f">${esc(c.name)}<select data-c="rlTLink" data-k="${esc(c.id)}"${RLHM.moving?' disabled':''}><option value=""${with_.length?'':' selected'}>Its own island</option>${o.map(x=>`<option value="${esc(rlHmIsle(x.id))}"${rlHmIsle(x.id)===me?' selected':''}>Linked with ${names(L.filter(y=>y!==c&&rlHmIsle(y.id)===rlHmIsle(x.id)))}</option>`).join('')}</select></label>`};
  const rows=M?RLHM.list.map(d=>({d,q:M.I.PLOTS.find(q=>q.id===d.plot),s:S(d.sid),u:M.P.upkeep({plot:d.plot,until:d.until},Date.now(),rlHmBreaks())})).filter(x=>x.q&&!x.u.lost).sort((a,b)=>String(a.d.cid).localeCompare(b.d.cid)||a.d.plot.localeCompare(b.d.plot)):[];
  return`<div class="panel stack" id="rl-hometeach"><h3>Housing island</h3>${set('island','The island is open to students (you and the test student can always go)','bool')}
   <div class="row" style="align-items:center"><button class="btn" data-a="rlTBreak">${on?'End the school break':'Start a school break'}</button><span class="muted">${on?'Upkeep is paused for everyone.':'During a break, nobody owes upkeep and paid weeks don’t run down. Closing the island or the Realm does the same.'}</span></div>
   ${L.length>1?`<h4 style="margin:0">Linked classes</h4><p class="muted">Linked classes share one island and one trading stand, and their students see each other. An island has ${M?M.I.PLOTS.length:48} plots.</p><div class="row" style="flex-wrap:wrap">${L.map(link).join('')}</div>`:''}
   ${RLHM.st==='off'?'<p class="bad">The plots can’t be read. The database rules for the island may not be published yet.</p>':rows.length?`<div class="scroll"><table><thead><tr><th>Plot</th><th>Class</th><th>Student</th><th>House</th><th>Paid until</th><th></th></tr></thead><tbody>${rows.map(({d,q,s,u})=>`<tr><td><b>${esc(M.I.address(q))}</b></td><td>${esc((C(d.cid)||{name:''}).name)}</td><td>${s?esc(s.name):'<span class="muted">No longer in class</span>'}</td><td>${d.house&&M.P.HOMES[d.house]?M.P.HOMES[d.house].n:'—'}</td><td>${on?'Paused':u.late?'Owes '+rlPlural(u.owed,'week'):new Date(u.ends).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</td><td><button class="btn sm danger" data-a="rlTPlot" data-v="${esc(d.isle+'_'+d.plot)}">Clear</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Nobody owns a plot yet.</p>'}</div>`}
/* moves a class to another island, with everything its students have there. They keep the same spot, or get another plot of the same size.
   docs: both islands' plots by path. Returns the changes by path (null removes one), or null when they don't all fit */
function rlHmPlan(docs,cid,from,to){const{I}=RLHM.mod,at=(i,p)=>'plots/'+i+'_'+p,w={},busy=new Set(),go=[];
  for(const q of I.PLOTS){const a=docs[at(from,q.id)],b=docs[at(to,q.id)];if(b&&!rlHmLapsed(b))busy.add(q.id);if(a&&((S(a.sid)||{}).classId||a.classId)===cid){w[at(from,q.id)]=null;if(!rlHmLapsed(a))go.push([q,a])}}
  let other=0;const put=(d,id)=>{busy.add(id);w[at(to,id)]={...d,isle:to,plot:id}},rest=go.filter(([q,d])=>busy.has(q.id)||(put(d,q.id),false));
  for(const[q,d]of rest){const f=I.PLOTS.find(x=>x.k===q.k&&!busy.has(x.id));if(!f)return null;put(d,f.id);other++}
  return{w,n:go.length,other}}
async function rlHmLink(cid,to){if(RLHM.moving)return;const c=C(cid),from=rlHmIsle(cid);if(!c||to===from)return;const{I}=await rlHmMods(),paths=[from,to].flatMap(i=>I.PLOTS.map(q=>'plots/'+i+'_'+q.id)),full=()=>rlMkErr('There aren’t enough free plots of the right sizes on that island. Clear some first, or keep the classes separate.');let plan;RLHM.moving=true;
  try{if(rlMkLive())await LIVE.db.runTransaction(async T=>{const L=await Promise.all(paths.map(k=>T.get(LIVE.db.doc(k))));plan=rlHmPlan(Object.fromEntries(paths.map((k,i)=>[k,L[i].exists?L[i].data():null])),cid,from,to);if(!plan)throw full();
      for(const k in plan.w)if(plan.w[k])T.set(LIVE.db.doc(k),plan.w[k]);else T.delete(LIVE.db.doc(k));T.update(LIVE.db.doc('classes/'+cid),{isle:to})});
    else{const all=rlLocal.all('plots');plan=rlHmPlan(Object.fromEntries(paths.map(k=>[k,all[k.slice(6)]||null])),cid,from,to);if(!plan)throw full();for(const k in plan.w)if(plan.w[k])all[k.slice(6)]=plan.w[k];else delete all[k.slice(6)];rlLocal.put('plots',all)}
    c.isle=to;save();if(!rlMkLive())rlHmGot(Object.values(rlLocal.all('plots')));await rlMkMove(cid,to).catch(e=>console.warn('Trading stand',e));return plan}
  finally{RLHM.moving=false}}
async function rlHmClear(keys){if(!keys.length)return;if(rlMkLive())await Promise.all(keys.map(k=>LIVE.db.doc('plots/'+k).delete()));else{const all=rlLocal.all('plots');keys.forEach(k=>delete all[k]);rlLocal.put('plots',all);rlHmGot(Object.values(all))}}
// "" is an island of its own: the class's own id, or a new one while other classes still use that
const rlHmOwn=cid=>state.classes.some(x=>x.id!==cid&&rlHmIsle(x.id)===cid)?cid+'-'+Date.now().toString(36):cid;
// a removed student's plot goes back up for sale
async function rlHmForget(sid){try{let keys;if(rlMkLive()){const q=await LIVE.db.collection('plots').where('owner','==',LIVE.owner).get();keys=q.docs.filter(d=>d.data().sid===sid).map(d=>d.id)}else{const all=rlLocal.all('plots');keys=Object.keys(all).filter(k=>all[k].sid===sid)}await rlHmClear(keys);
  for(const c of['stamps','races','cards','bugs'])if(rlMkLive()){const q=await LIVE.db.collection(c).where('owner','==',LIVE.owner).get();await Promise.all(q.docs.filter(d=>d.data().sid===sid).map(d=>d.ref.delete()))}else{const all=rlLocal.all(c);for(const k in all)if(all[k].sid===sid)delete all[k];rlLocal.put(c,all)}}catch(e){console.warn('Housing island',e)}}
REALM_TCHANGE.rlTLink=function(el){const c=C(el.dataset.k),to=el.value||rlHmOwn(c.id),L=state.classes.filter(x=>x!==c&&rlHmIsle(x.id)===to),n=RLHM.list.filter(d=>d.isle===rlHmIsle(c.id)&&((S(d.sid)||{}).classId||d.cid)===c.id).length;render();   // the menu shows the old choice until this is done
  confirmBox(L.length?`Link ${c.name} with ${L.map(x=>x.name).join(', ')}?`:`Give ${c.name} its own island?`,(L.length?'They share one island, trade with each other, and see each other’s names and houses. ':'It no longer shares an island or trades with other classes. ')+(n?`${rlPlural(n,'plot')} from ${c.name} ${n===1?'moves':'move'} along with house and paid weeks. Where a spot is taken, the student gets another plot of the same size.`:'Nobody in this class has a plot yet.'),L.length?'Link them':'Separate them',()=>{
    rlHmLink(c.id,to).then(r=>{if(r)toast((L.length?'The classes are linked.':`${c.name} has its own island.`)+(r.other?` ${rlPlural(r.other,'student')} got another plot of the same size.`:''))},e=>{if(!e.mk)console.warn(e);toast(e.mk||'That did not go through. Try again.')}).then(render)})};
function rlHmSetBreak(on){if(on===rlHmBreakOn())return;if(!state.settings.realm)state.settings.realm={};const b=[...(rlCfg().breaks||[])];if(on)b.push(Date.now(),0);else b[b.length-1]=Date.now();state.settings.realm.breaks=b}
// while students can't get to the island they can't pay either, so closing it, or the Realm, stops the upkeep, and opening starts it again
const _rlSetH=REALM_TCHANGE.rlSet;REALM_TCHANGE.rlSet=function(el){if(['island','maint','on'].includes(el.dataset.k)){if(!state.settings.realm)state.settings.realm={};const c={...rlCfg(),[el.dataset.k]:el.checked};rlHmSetBreak(!c.island||!!c.maint||!c.on)}_rlSetH(el)};
Object.assign(REALM_ACTIONS,{
  rlTBreak(){rlHmSetBreak(!rlHmBreakOn());save();render()},
  rlTPlot(d){const k=d.v,x=RLHM.list.find(q=>q.isle+'_'+q.plot===k);if(!x||!RLHM.mod)return;const s=S(x.sid),at=RLHM.mod.I.address(RLHM.mod.I.PLOTS.find(q=>q.id===x.plot));
    confirmBox(`Clear ${at}?`,`${s?s.name+' loses':'Its owner loses'} the plot, and it goes back up for sale. ${s?'Their':'The'} house is kept in the storehouse. No gold is given back.`,'Clear the plot',()=>{rlHmClear([k]).catch(e=>{console.warn(e);toast('That did not go through. Try again.')})})}
});
(function(){const st=document.createElement('style');st.textContent='.rl-home{position:fixed;inset:0;z-index:40;background:#123049}.rl-home iframe{width:100%;height:100%;border:0;display:block}';document.head.appendChild(st)})();
