/* ================================================================
   HOUSING ISLAND, the saving side: who owns which plot, upkeep and storage.
   The rules are in realm-plots.js, the land in realm-island.js, the 3D page is island3d.html.
   A student's own part is in their Realm save: home = {plot, until, house, store}.
   What classmates may see is one document for each plot that is owned:
     plots/{classId}_{plot}: {classId, owner, sid, plot, house, until, t}
   The document's name holds the plot, so a plot can never have two owners. Every step
   changes the save and the plot together (rlSafe in realm-market.js), or not at all.
   ================================================================ */
const RLHM={open:false,list:[],on:'',st:'',un:null,busy:false,mod:null,load:null,wrap:null,f:null,news:'',told:''};
const rlHmMods=()=>RLHM.mod?Promise.resolve(RLHM.mod):RLHM.load??=Promise.all([import('./realm-plots.js?v=202612220936'),import('./realm-island.js?v=202612220936')]).then(([P,I])=>RLHM.mod={P,I}).catch(e=>{RLHM.load=null;throw e});
// school breaks are kept as one flat list, from, to, from, to... The last "to" is 0 while the break is on
const rlHmBreaks=()=>{const b=rlCfg().breaks||[],L=[];for(let i=0;i<b.length;i+=2)L.push([b[i],b[i+1]||null]);return L};
const rlHmBreakOn=()=>{const b=rlHmBreaks();return!!b.length&&b.at(-1)[1]===null};
// the teacher and the test student can go there before it is open to the class
const rlHmMay=()=>{const c=rlCfg();return!!c.island||typeof isTeach==='function'&&isTeach()||!!c.tester&&c.tester===ui.sId};
const rlHmPath=(s,plot)=>'plots/'+s.classId+'_'+plot;

/* ---------- the class's plots, always up to date ---------- */
function rlHmGot(docs){RLHM.st='on';RLHM.list=docs.map(d=>d&&typeof d.plot==='string'&&d.sid?{plot:d.plot,sid:d.sid,cid:d.classId,house:d.house||null,until:+d.until||0}:null).filter(Boolean);
  rlHmPush();rlHmCheck().catch(e=>console.warn('Housing island',e));if(ui.mode!=='student'&&document.getElementById('rl-hometeach'))render()}
function rlHmStart(s){const key=store.kind+(s?s.id+s.classId:'teacher');if(RLHM.on===key)return;if(RLHM.un)RLHM.un();Object.assign(RLHM,{on:key,list:[],st:'wait',un:null,told:''});
  if(!rlMkLive()){if(store.kind==='local')setTimeout(()=>rlHmGot(Object.values(rlLocal.all('plots'))),0);else RLHM.st='off';return}
  const c=LIVE.db.collection('plots'),q=LIVE.role==='teacher'?c.where('owner','==',LIVE.owner):c.where('classId','==',s.classId);
  RLHM.un=q.onSnapshot(sn=>rlHmGot(sn.docs.map(d=>d.data())),e=>{console.warn('Housing island',e);RLHM.st='off';rlHmPush()})}
// is this plot free again because nobody paid for two weeks?
const rlHmLapsed=(d,now=Date.now())=>RLHM.mod.P.upkeep({plot:d.plot,until:d.until},now,rlHmBreaks()).lost;

/* ---------- one step: buy a plot, pay, put up a house, take one out of storage, or tidy up ---------- */
// '' when it is done and saved, or the reason why not
async function rlHmStep(sid,kind,arg){
  if(RLHM.busy)return'One moment, still saving.';RLHM.busy=true;
  try{const{P,I}=await rlHmMods(),s=S(sid),plotOf=id=>I.PLOTS.find(q=>q.id===id)||null,now=Date.now(),brk=rlHmBreaks(),must=why=>{if(why)throw rlMkErr(why)};
    if(kind==='buy'&&!plotOf(arg))return'That plot is not on this island.';
    const paths=[...new Set([RLS.cache[sid].home.plot,kind==='buy'?arg:null])].filter(Boolean).map(id=>rlHmPath(s,id));
    await rlSafe(sid,paths,(p,docs)=>{const h=p.home,w={},of=id=>rlHmPath(s,id),D=h.plot?docs[of(h.plot)]:null,mine=!!D&&D.sid===sid;let gone=false;
      const mark=()=>{w[of(h.plot)]={classId:s.classId,owner:rlMkLive()?LIVE.owner:'',sid,plot:h.plot,house:h.house,until:h.until,t:now}};
      // two unpaid weeks, or the teacher cleared the plot: everything on it goes to the storehouse
      if(h.plot&&(!mine||P.upkeep(h,now,brk).lost)){if(mine)w[of(h.plot)]=null;P.leave(h);gone=true}
      if(kind==='tidy'){if(!gone)throw rlMkErr('fine');return w}
      if(kind==='buy'){const q=plotOf(arg),d=docs[of(arg)],was=plotOf(h.plot);if(d&&d.sid!==sid&&!P.upkeep({plot:arg,until:d.until},now,brk).lost)throw rlMkErr('A classmate already has this plot.');
        must(P.buyPlot(p,h,q,now,brk,was));if(was)w[of(was.id)]=null;mark();return w}
      if(gone)throw rlMkErr('This plot is not yours any more. Your things are in the storehouse.');
      must(kind==='pay'?P.payUpkeep(p,h,plotOf(h.plot),arg,now,brk):kind==='build'?P.buyHouse(p,h,plotOf(h.plot),arg):kind==='back'?P.fromStore(h,plotOf(h.plot),arg):'?');mark();return w});
    if(!rlMkLive())setTimeout(()=>rlHmGot(Object.values(rlLocal.all('plots'))),0);
    return''}
  catch(e){if(e.mk==='stale'){await rlMkStale(sid);return'You used the Realm in another tab or on another device. Try again.'}
    if(e.mk)return e.mk;console.warn('Housing island',e);return'That did not go through. Check your connection and try again. Nothing was lost.'}
  finally{RLHM.busy=false;rlHmPush()}}
// the plot in the save and the class's list disagree, or the upkeep ran out: put it right, and tell the student once
async function rlHmCheck(){const sid=ui.sId,s=S(sid),p=s&&RLS.cache[sid];if(ui.mode!=='student'||!p||!p.home.plot||RLHM.st!=='on'||RLHM.busy)return;const{P,I}=await rlHmMods(),h=p.home;if(!h.plot)return;
  const d=RLHM.list.find(x=>x.cid===s.classId&&x.plot===h.plot),u=P.upkeep(h,Date.now(),rlHmBreaks()),at=I.address(I.PLOTS.find(q=>q.id===h.plot)||{no:'',hood:'Your plot'}),had=!!h.house;
  if(!d||d.sid!==sid||u.lost){if(await rlHmStep(sid,'tidy')==='')rlHmTell(`${u.lost?`Two weeks went unpaid, so ${at} is for sale again.`:`${at} is not yours any more.`}${had?' Your house is safe in the storehouse.':''}`)}
  else if(u.late&&!rlHmBreakOn()&&RLHM.told!==sid){RLHM.told=sid;rlHmTell(`You owe upkeep for ${at}: ${rlPlural(u.owed,'week')}. Pay it on the housing island by ${new Date(u.vacant).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}.`)}}
function rlHmTell(t){if(RLHM.open){RLHM.news=t;rlHmPush()}else toast(t)}

/* ---------- the island's page ---------- */
function rlHmData(){const s=S(ui.sId),p=P_(),news=RLHM.news;RLHM.news='';
  return{name:s.name,look:lookOf({...s.equip,pet:'pet-none'}),gold:p.gold,home:JSON.parse(JSON.stringify(p.home)),breaks:rlHmBreaks(),st:RLHM.st,news,
    plots:RLHM.list.filter(d=>d.cid===s.classId&&(d.sid===s.id||!rlHmLapsed(d))).map(d=>({id:d.plot,house:d.house,mine:d.sid===s.id,name:(S(d.sid)||{name:'Moved away'}).name}))}}
function rlHmPush(){try{const w=RLHM.f&&RLHM.f.contentWindow;if(w&&w.__islUpdate&&P_())w.__islUpdate(rlHmData())}catch(e){console.warn(e)}}
async function rlHmGo(){const s=S(ui.sId),p=P_();if(!s||!p||RLHM.open)return;
  if(!rlHmMay()){toast('The ferry is not sailing right now.');return}
  if(!rlRegOpen(p,'e')&&!(typeof isTeach==='function'&&isTeach())){toast(`The ferry takes you once you have beaten ${RL_N.g8.n}.`);return}
  rlHmStart(s);try{await rlHmMods()}catch(e){toast('The ferry can’t sail right now. Check your connection and try again.');return}
  if(RLHM.st==='off'){RLHM.on='';toast('The ferry can’t sail right now. Try again later.');return}
  if(RLHM.open||ui.mode!=='student'||ui.sTab!=='realm')return;Object.assign(rlUI(),{v:'world',modal:null,node:null});RLHM.open=true;await rlHmCheck();render()}
function rlHmLeave(){if(!RLHM.open)return;RLHM.open=false;if(RLHM.wrap)RLHM.wrap.remove();RLHM.wrap=RLHM.f=null;window.__rlHome=null;render()}
function rlHmMount(){if(RLHM.wrap)return;const sid=ui.sId;
  window.__rlHome={data:rlHmData,step:(kind,arg)=>rlHmStep(sid,kind,arg),leave:rlHmLeave,
    ready:()=>new Promise(ok=>{const t0=Date.now(),t=setInterval(()=>{if(RLHM.st==='on'||RLHM.st==='off'||Date.now()-t0>12000){clearInterval(t);ok(RLHM.st==='on')}},60)})};
  const w=RLHM.wrap=document.createElement('div');w.className='rl-home';const f=RLHM.f=document.createElement('iframe');f.src='island3d.html?v='+(typeof siteV==='function'?siteV():'');f.title='The housing island in 3D';f.onload=()=>{try{f.focus()}catch(e){}};w.append(f);document.body.appendChild(w)}
// on the island, the Realm's own world is put away, so a small computer never draws both
const _sRealmH=sRealm;sRealm=function(s){return RLHM.open&&!rlPaused()&&RLS.cache[s.id]?'<div class="loading" id="rl-home">You are on the housing island.</div>':_sRealmH(s)};
const _rl3dSyncH=rl3dSync;rl3dSync=function(){if(RLHM.open){if(ui.mode==='student'&&ui.sTab==='realm'&&!rlPaused()&&rlHmMay()){if(RL3.stop)RL3.stop();rlHmMount();return}
    RLHM.open=false;if(RLHM.wrap)RLHM.wrap.remove();RLHM.wrap=RLHM.f=null;window.__rlHome=null;if(ui.mode==='student'&&ui.sTab==='realm'&&!rlPaused())return void setTimeout(render,0)}
  _rl3dSyncH()};
/* the way there: a ferry sign in Orcutt Village (realm-gather.js) */
const _rlBridgeH=rl3dBridge;rl3dBridge=function(){_rlBridgeH();window.__rlWorld.island=()=>rlHmGo()};
const _rlDataH=rl3dData;rl3dData=function(){const d=_rlDataH(),s=S(ui.sId);if(s&&rlHmMay()){rlHmStart(s);d.gather.island=true}return d};

/* ---------- the teacher's part, in the Realm settings ---------- */
function rlHomeTeach(set){rlHmStart(null);if(!RLHM.mod)rlHmMods().then(()=>render()).catch(()=>{});const on=rlHmBreakOn(),M=RLHM.mod;
  const rows=M?RLHM.list.map(d=>({d,q:M.I.PLOTS.find(q=>q.id===d.plot),s:S(d.sid),u:M.P.upkeep({plot:d.plot,until:d.until},Date.now(),rlHmBreaks())})).filter(x=>x.q&&!x.u.lost).sort((a,b)=>String(a.d.cid).localeCompare(b.d.cid)||a.d.plot.localeCompare(b.d.plot)):[];
  return`<div class="panel stack" id="rl-hometeach"><h3>Housing island</h3>${set('island','The island is open to students (you and the test student can always go)','bool')}
   <div class="row" style="align-items:center"><button class="btn" data-a="rlTBreak">${on?'End the school break':'Start a school break'}</button><span class="muted">${on?'Upkeep is paused for everyone.':'During a break, nobody owes upkeep and paid weeks don’t run down. Closing the island or the Realm does the same.'}</span></div>
   ${RLHM.st==='off'?'<p class="bad">The plots can’t be read. The database rules for the island may not be published yet.</p>':rows.length?`<div class="scroll"><table><thead><tr><th>Plot</th><th>Class</th><th>Student</th><th>House</th><th>Paid until</th><th></th></tr></thead><tbody>${rows.map(({d,q,s,u})=>`<tr><td><b>${esc(M.I.address(q))}</b></td><td>${esc((C(d.cid)||{name:''}).name)}</td><td>${s?esc(s.name):'<span class="muted">No longer in class</span>'}</td><td>${d.house&&M.P.HOMES[d.house]?M.P.HOMES[d.house].n:'—'}</td><td>${on?'Paused':u.late?'Owes '+rlPlural(u.owed,'week'):new Date(u.ends).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</td><td><button class="btn sm danger" data-a="rlTPlot" data-v="${esc(d.cid+'_'+d.plot)}">Clear</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Nobody owns a plot yet.</p>'}</div>`}
async function rlHmClear(keys){if(!keys.length)return;if(rlMkLive())await Promise.all(keys.map(k=>LIVE.db.doc('plots/'+k).delete()));else{const all=rlLocal.all('plots');keys.forEach(k=>delete all[k]);rlLocal.put('plots',all);rlHmGot(Object.values(all))}}
// a removed student's plot goes back up for sale
async function rlHmForget(sid){try{let keys;if(rlMkLive()){const q=await LIVE.db.collection('plots').where('owner','==',LIVE.owner).get();keys=q.docs.filter(d=>d.data().sid===sid).map(d=>d.id)}else{const all=rlLocal.all('plots');keys=Object.keys(all).filter(k=>all[k].sid===sid)}await rlHmClear(keys)}catch(e){console.warn('Housing island',e)}}
function rlHmSetBreak(on){if(on===rlHmBreakOn())return;if(!state.settings.realm)state.settings.realm={};const b=[...(rlCfg().breaks||[])];if(on)b.push(Date.now(),0);else b[b.length-1]=Date.now();state.settings.realm.breaks=b}
// while students can't get to the island they can't pay either, so closing it, or the Realm, stops the upkeep, and opening starts it again
const _rlSetH=REALM_TCHANGE.rlSet;REALM_TCHANGE.rlSet=function(el){if(['island','maint','on'].includes(el.dataset.k)){if(!state.settings.realm)state.settings.realm={};const c={...rlCfg(),[el.dataset.k]:el.checked};rlHmSetBreak(!c.island||!!c.maint||!c.on)}_rlSetH(el)};
Object.assign(REALM_ACTIONS,{
  rlTBreak(){rlHmSetBreak(!rlHmBreakOn());save();render()},
  rlTPlot(d){const k=d.v,x=RLHM.list.find(q=>q.cid+'_'+q.plot===k);if(!x||!RLHM.mod)return;const s=S(x.sid),at=RLHM.mod.I.address(RLHM.mod.I.PLOTS.find(q=>q.id===x.plot));
    confirmBox(`Clear ${at}?`,`${s?s.name+' loses':'Its owner loses'} the plot, and it goes back up for sale. ${s?'Their':'The'} house is kept in the storehouse. No gold is given back.`,'Clear the plot',()=>{rlHmClear([k]).catch(e=>{console.warn(e);toast('That did not go through. Try again.')})})}
});
(function(){const st=document.createElement('style');st.textContent='.rl-home{position:fixed;inset:0;z-index:40;background:#123049}.rl-home iframe{width:100%;height:100%;border:0;display:block}';document.head.appendChild(st)})();
