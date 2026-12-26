/* ================================================================
   THE LIVE ARENA: two students against each other at the same moment.
   The other arena, against saved teams that the computer plays, is the Challenger Arena (rlArenaView in realm-ui.js).
   Everyone has the same level and stats (PV.lv, without gear or blessings), so the choice of champions and the right answers decide.
   Skills count as the student has upgraded them: Skill Tomes and the add-ons of stages 2 and 3. All the rest counts in the Challenger Arena.
   Both pages work the whole battle out for themselves with the normal engine: the same teams, the same dice (rlPvMatch) and one
   move at a time from the referee, rumble-server/src/pvp.js. Each page has its own student's team in front.
   Whatever changes the battle has to go through c.M, on both pages in the same order, or they drift apart and the match is called off.
   The rating is kept on the student's arena record (live:{r,w,l}), which every classmate can read.
   Messages go through realm-live.js. Loaded after realm-coop.js.
   ================================================================ */
const PV={lv:20,hp:.7,pick:20,ask:30,moves:40,back:30,held:60,   // the level everyone has (less health, for shorter matches); seconds for a skill, for a question and for a broken line to come back, each time and in the whole match; after this many moves the team with more health left wins
  win:{gold:1500},lose:{gold:300},paid:5};   // rewards, for the first few matches of a day
const RL_ARENAS={live:'Live Arena',saved:'Challenger Arena'};
const RLPV={find:false,ask:null,no:{},inv:null,line:[],again:false,me:''};   // again: the line broke while looking for a match, me: the line this page last knew
const rlPvOn=()=>{const b=rlUI().b;return b&&b.pv?b.pv:null};
const rlPvRec=sid=>rlArena(sid).live||{r:1000,w:0,l:0};
// the team at the arena's strength. The second number is the champion's own level and the third its stage: in the Live Arena it brings its look and skill add-ons, but no stats
const rlPvTeam=p=>{const q={...p,shr:{},heroes:Object.fromEntries(rlCoIds(p).map(id=>[id,{...p.heroes[id],lv:PV.lv,st:1,g:[]}]))};return rlCoIds(p).map(id=>{const st=rlHeroStats(q,id);return[id,p.heroes[id].lv,p.heroes[id].st,Math.round(st.hp*PV.hp),st.atk,st.def,st.spd,0,p.heroes[id].sk,[st.cr,st.cd,st.acc,st.res,st.steal||0].map(rlR1),st.bs||{}]})};
const rlPvCan=()=>!!RLLV.me&&!!P_()&&rlCoIds(P_()).length>0&&rlCfg().arena;
const rlPvBusy=()=>!!rlUI().b||!!RLCO.lob||!!RLCO.inv||rlPaused()||(typeof RLSC!=='undefined'&&!!RLSC.on);

/* ---------- the battle itself, the same on both pages ----------
   T: both teams as they came from the referee, me: 0 or 1, whose page this is */
function rlPvMatch(T,seed,me){
  const defs=T.map(t=>rlCoRead(t));if(defs.some(d=>!d.length))return null;
  const rng=rlSeed(seed),dice=f=>{const o=Math.random;Math.random=rng;try{return f()}finally{Math.random=o}};
  const B=dice(()=>rlBattle(defs[0],[defs[1]],{enemyLeader:true})),all=[...B.side[0],...B.side[1]],own=[B.side[0],B.side[1]],streak=[0,0];
  all.forEach(u=>{u.own=u.side});if(me){B.side=[own[1],own[0]];all.forEach(u=>{u.side=1-u.own})}
  B.all=()=>all;   // always in the same order: ties in the turn bar go to whoever comes first
  const left=i=>own[i].reduce((a,u)=>a+u.hp/u.maxHp,0)/own[i].length;
  return{B,own,left,
    // the next champion and what happens at the start of their turn
    next:()=>dice(()=>{const u=rlNextActor(B);return u?{u,...rlTurnStart(B,u)}:null}),
    // one move. i: the skill, t: the target, ok: 1 right, 0 wrong, null no answer, 2 no question
    move:(u,{i,t,ok})=>dice(()=>{const foe=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil'));if(!(i>=0)||!rlUsable(u,i)){i=0;ok=null;t=u.sk[0].tg==='a1'?rlCbFoe(B,u):(foe[0]||{}).uid}if(i>0&&ok===2&&rlCfg().mathSkills)ok=null;
      // wrong or too late: the first skill instead (realm-combo.js), as strong as one without a question, and the next turn comes later
      const miss=i>0&&ok!==1&&ok!==2;if(miss){i=0;t=rlCbFoe(B,u,t)}
      let pw=1,ready=false;if(miss)streak[u.own]=0;else if(ok!==2&&(i>0||ok==null)){B.streak=streak[u.own];pw=rlAnswer(B,u,ok===1);streak[u.own]=B.streak;ready=B.ready;B.streak=0;B.ready=false}
      const ev=rlAct(B,u,i,t,pw);if((i>0||miss)&&ok!==2)ev.push(...rlAnswerFx(B,u,ok));
      if(ready)for(const x of own[u.own])if(x.alive&&rlBs(x,'archivist')>=6&&x.cds.some(c=>c>0)){x.cds=x.cds.map(()=>0);ev.push({k:'ready',u:x.uid})}
      return ev}),
    over:()=>own.some(L=>!L.some(u=>u.alive)),
    // 0 or 1: who has won, 2: nobody
    win:()=>{const[a,b]=own.map((L,i)=>L.some(u=>u.alive)?left(i):0);return Math.abs(a-b)<.001?2:a>b?0:1},
    // a number made from everybody's state: the referee compares the two pages
    sum:()=>{let h=2166136261;for(const c of all.map(u=>[Math.round(u.hp),u.alive?1:0,Math.round(u.shield),u.cds.join(''),u.fx.map(f=>f.k+f.t).join('')].join()).join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}}}

/* ---------- finding someone ---------- */
const rlPvMe=()=>({r:rlPvRec(ui.sId).r});
function rlPvNo(){toast(!RLLV.me?'You are not connected to your class right now':!rlCfg().arena?'Your teacher closed the arena':rlNoTeam())}
function rlPvFind(){RLPV.again=false;if(!rlPvCan())return rlPvNo();if(RLPV.ask)rlPvStop();RLPV.find=true;rlLvSay({k:'pv',s:'find',...rlPvMe()});rlPvDraw()}
function rlPvAsk(id){if(!rlPvCan())return rlPvNo();if(RLPV.find)rlPvStop();RLPV.ask=id;RLPV.askN=rlCoName(id);delete RLPV.no[id];rlLvSay({k:'pv',s:'ask',to:id,...rlPvMe()});rlPvDraw()}
function rlPvStop(){RLPV.again=false;if(RLPV.find)rlLvSay({k:'pv',s:'stop'});if(RLPV.ask)rlLvSay({k:'pv',s:'un'});RLPV.find=false;RLPV.ask=null;rlPvDraw()}
function rlPvAnswer(yes){const v=RLPV.inv;if(!v)return;RLPV.inv=null;if(yes&&!rlPvCan()){rlPvNo();yes=false}rlLvSay({k:'pv',s:yes?'in':'no',by:v,...yes?rlPvMe():{}});rlPvDraw()}
function rlPvGot(m){const c=rlPvOn();
  if(m.s==='q'){const q=(Array.isArray(m.q)?m.q:[]).filter(id=>id!==RLLV.me),fresh=q.find(id=>!RLPV.line.includes(id));RLPV.line=q;if(fresh&&rlPvCan()&&!rlPvBusy()&&rlUI().v!=='arena'){RLPV.told=true;toast(`${rlCoFirst(rlCoName(fresh))} wants a Live Arena match (${rlHowTo('p','Arena')})`)}return rlPvDraw()}
  if(m.s==='ask'){if(rlTalking()&&!rlUI().b&&!RLCO.lob&&!RLCO.inv&&!rlPaused()&&!RLPV.inv&&!RLHOLD.pv&&rlPvCan()){rlHold('pv',m.by,()=>rlPvGot(m),()=>rlLvSay({k:'pv',s:'no',by:m.by}));return rlLoading()?0:toast(`${rlCoFirst(rlCoName(m.by))} challenges you to a Live Arena match. Finish reading first.`,0,5000)}
    if(rlPvBusy()||RLPV.inv||!rlPvCan())return rlLvSay({k:'pv',s:'no',by:m.by});RLPV.inv=m.by;if(typeof rlSfx==='function')rlSfx('warn');return rlPvDraw()}
  if(m.s==='un'){if(rlUnhold('pv',m.by))rlTell(`${rlCoFirst(rlCoName(m.by))} wanted to play a Live Arena match with you a moment ago`);if(RLPV.inv===m.by)RLPV.inv=null;return rlPvDraw()}
  if(m.s==='no'||m.s==='busy'){if(RLPV.ask===m.id)RLPV.ask=null;{const id=m.id;clearTimeout(RLPV.noT);delete RLPV.no[id];if(m.s==='no'){RLPV.no[id]=m.s;RLPV.noT=setTimeout(()=>{RLPV.no={};rlPvDraw()},60e3)}}toast(`${rlCoFirst(rlCoName(m.id))} ${m.s==='busy'?'is in another match':'can’t play right now'}`);return rlPvDraw()}
  if(m.s==='late'){toast('That match is no longer open');return rlPvDraw()}
  if(m.s==='go'){Object.assign(RLPV,{find:false,ask:null,inv:null,no:{},go:m});rlPvDraw();if(rlPvBusy()||!rlPvCan())return rlLvSay({k:'pv',s:'out'});return rlLvSay({k:'pv',s:'team',t:rlPvTeam(P_())})}
  if(m.s==='start'){const g=RLPV.go;RLPV.go=null;if(!g||rlPvBusy()||!rlPvStart(g,m))rlLvSay({k:'pv',s:'out'});return}
  if(!c){if(m.s==='over'&&RLPV.go){RLPV.go=null;toast('The match could not start. Try again.')}return}   // the other one was gone before it began
  if(m.s==='back'){c.asked=0;return}
  if(m.s==='none'){if(c.asked)rlPvLost(c);return}
  if(m.nr){if(m.nr<=c.nr)return;c.nr=m.nr}
  if(m.s==='gap'){c.away=m.on?performance.now()+m.ms:0;return rlPvNote(c)}
  if(m.s==='see')return rlPvSee(c,m);
  if(m.s==='over')c.over=m;else c.got[m.s]=m;
  c.wake()}

/* ---------- the match ---------- */
function rlPvStart(g,m){const s=S(ui.sId),p=P_(),R=rlUI(),me=g.P.findIndex(q=>q.id===RLLV.me),foe=g.P[1-me],M=me<0||!Array.isArray(m.T)?null:rlPvMatch(m.T,m.seed,me);if(!M||!s||!p)return false;
  const n=rlCoFirst(foe.n),c={M,me,id:RLLV.me,foe:{...foe,n},n:0,got:{},over:null,wake:()=>{},note:'',until:0,ok:0,tot:0,line:RLLV.me,nr:m.nr||0,said:[],gap:0,held:0,asked:0,away:0};
  Object.assign(R,{v:'world',hero:null,modal:null});
  R.b={B:M.B,pv:c,ctx:{pv:1,arenaVs:{name:foe.n},title:`${RL_ARENAS.live}: ${foe.n.split(' ')[0]}`,el:M.B.side[1][0].el,lv:0},team:M.B.side[0].map(u=>u.id),phase:'go',actor:null,pick:null,speed:rlSpeedNow(),auto:false,math:null,res:null,kills:[],mons:[],log:[]};
  // a match counts as lost until it is over, so closing the page in the middle doesn't save the rating
  const a=rlArena(s.id);c.was={...rlPvRec(s.id)};c.d=w=>Math.round(32*(w-rlExpect(c.was.r,foe.r)));a.live={...c.was,r:Math.max(0,c.was.r+c.d(0)),l:c.was.l+1};rlArenaSign(s);save();
  fx3Battle(R.b);render();
  // the connection is this match: without it there is no referee. A broken one has a while to come back
  c.watch=setInterval(()=>{if(rlPvOn()!==c||c.done){c.done=true;clearInterval(c.watch);return rlCoNoLine(c)}rlPvLine(c);rlPvNote(c)},250);
  rlPvPlay(c).catch(e=>{console.error('live arena',e);if(rlPvOn()===c&&!R.b.res){rlLvSay({k:'pv',s:'out'});rlPvEnd(c,{w:'void',why:'odd'})}});return true}
// a broken line: the page says what it has heard on the new one, gets the rest, and says its last words again, because they may never have arrived
const rlPvLost=c=>{c.over={w:'void',why:'lost'};c.wake()};
const rlPvTell=(c,o)=>{o={k:'pv',...o};if(o.s==='rdy')c.said=[];c.said.push(o);rlLvSay(o)};
function rlPvLine(c){const now=performance.now();if(c.over)c.gap=0;
  else if(RLLV.me){if(c.line!==RLLV.me){c.line=RLLV.me;c.held+=now-c.gap;c.gap=0;c.asked=now;rlLvSay({k:'pv',s:'back',id:c.id,nr:c.nr});for(const o of c.said)rlLvSay(o);rlCoLinePanel()}else if(c.asked&&now-c.asked>6000)rlPvLost(c)}
  else{if(!c.gap){c.gap=now;c.line=''}if(!RLLV.key||RLLV.taken||now-c.gap>PV.back*1000){c.gap=0;rlPvLost(c)}}
  rlCoNoLine(c)}
// what the referee says next, or null when the match has ended
const rlPvHear=(c,k)=>new Promise(f=>{c.wake=()=>{const m=c.got[k];if(m){delete c.got[k];c.wake=()=>{};f(m)}else if(c.over||rlPvOn()!==c){c.wake=()=>{};f(null)}};c.wake()});
async function rlPvPlay(c){const b=rlUI().b,M=c.M,B=M.B,on=()=>rlPvOn()===c;
  await rlbDelay(60);for(let r;r!==rlbReady;){r=rlbReady;await Promise.race([r,new Promise(f=>setTimeout(f,15e3))])}if(!on())return;
  await rlCoSay(`You against ${c.foe.n}`,'Same strength for everyone, so right answers decide',2200);
  while(on()&&!c.over&&c.n<PV.moves&&!M.over()){
    const q=M.next();if(!q)break;const u=q.u,mine=u.own===c.me;b.actor=u.uid;rlbSync();if(q.ev.length)await rlbPlay(q.ev);if(!on())return;if(!q.can)continue;
    c.note=`Waiting for ${c.foe.n}…`;c.until=0;rlbPanel();rlPvTell(c,{s:'rdy',n:++c.n,w:u.own,h:M.sum()});
    if(!await rlPvHear(c,'turn'))break;b.actor=u.uid;c.note='';c.shown=null;
    if(mine)rlPvPick(c);else{c.note=`${c.foe.n} is choosing a skill`;c.until=performance.now()+PV.pick*1000;rlbPanel();rlPvNote(c)}
    const a=await rlPvHear(c,'act');if(!on())return;
    if(mine){if(b.math&&!b.math.done){b.math.done=true;b.math.go()}if(c.shown)await c.shown;document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));b.pick=null}
    b.phase='go';c.note='';c.until=0;if(!a){rlbPanel();break}
    rlbPanel();if(a.i<0||a.ok==null)rlbFloat(u.uid,'No answer','debuff');else if(!mine&&a.i>0&&a.ok!==2)rlbFloat(u.uid,a.ok?'Right answer':'Wrong answer',a.ok?'buff':'debuff');
    await rlbPlay(M.move(u,a));if(!on())return;await rlbSettle()}
  if(!on())return;b.actor=null;rlbSync();
  if(!c.over){if(!M.over())await rlCoSay('Time is up','The team with more health left wins',2000);rlPvTell(c,{s:'end',w:M.win()});c.note=`Waiting for ${c.foe.n}…`;rlbPanel();await rlPvHear(c,'over')}
  if(on()&&c.over)rlPvEnd(c,c.over)}
function rlPvPick(c){const b=rlUI().b,n=c.n;b.phase='pick';b.pick=null;c.until=performance.now()+PV.pick*1000;rlbPanel();
  setTimeout(()=>{if(rlPvOn()===c&&c.n===n&&b.phase==='pick'){b.phase='busy';rlPvSend(c,-1,0,null);rlbPanel()}},PV.pick*1000)}
const rlPvSend=(c,i,t,ok)=>rlPvTell(c,{s:'act',n:c.n,i,t:t||0,ok});
const _rlbUsePv=rlbUse;rlbUse=function(i,tid){const c=rlPvOn(),b=rlUI().b;if(!c)return _rlbUsePv(i,tid);if(b.phase==='math')return;const sk=b.B.find(b.actor).sk[i];c.until=0;
  if(!(i>0&&rlCfg().mathSkills)){b.phase='busy';b.pick=null;rlPvSend(c,i,tid,2);return rlbPanel()}
  rlPvTell(c,{s:'see',n:c.n,i});const lv=(C(S(ui.sId).classId)||{level:2}).level;let q=genQuestion(lv);for(let k=0;q.slow&&k<40;k++)q=genQuestion(lv);   // both have the same time, so no long ones
  let done;c.shown=new Promise(f=>done=f);b.math={q,sk,i,tid,secs:PV.ask,t0:Date.now(),done:false,go:()=>{b.math=null;b.phase='busy';b.pick=null;rlbPanel();done()}};b.phase='math';rlbPanel();
  const tick=()=>{const m=b.math;if(!m||m.done||rlUI().b!==b)return;const left=m.secs-(Date.now()-m.t0)/1000,el=document.getElementById('rlb-mt'),n=document.getElementById('rlb-ms');if(el)el.style.width=Math.max(0,left/m.secs*100)+'%';if(n){const t=String(Math.max(0,Math.ceil(left)));if(n.textContent!==t){n.textContent=t;n.closest('.rlb-mh').dataset.t=t<=5?'low':t<=10?'mid':''}}if(left<=0)rlbAnswer(null);else setTimeout(tick,100)};tick()};
const _rlbAnswerPv=rlbAnswer;rlbAnswer=function(i){const c=rlPvOn(),b=rlUI().b,m=b&&b.math;if(!c||!m||m.done)return _rlbAnswerPv(i);
  const B=b.B,k=[B.streak,B.ready];_rlbAnswerPv(i);[B.streak,B.ready]=k;   // the battle hears of the answer in M.move, on both pages
  const ok=i==null?null:m.q.choices[i]===m.q.answer?1:0;c.tot++;if(ok)c.ok++;rlPvSend(c,m.i,m.tid,ok)};
function rlPvSee(c,m){if(m.n!==c.n)return;const u=c.M.B.find(rlUI().b.actor),sk=u&&u.sk[m.i];c.note=`${c.foe.n} is answering a question${sk?` for ${sk.n}`:''}`;c.until=performance.now()+PV.ask*1000;rlbPanel();rlPvNote(c)}
// the line under the battlefield while the other one is busy, with the seconds they have left
function rlPvNote(c){const b=rlUI().b;if(c.gap&&!b.res&&!b.math&&b.phase!=='pick'&&(c.note||b.phase==='busy')){const h=document.querySelector('#rlb-panel .rlb-hint span'),t=rlCoOffline(c,Math.min(PV.back*1000,PV.held*1000-c.held),b.phase==='busy');if(h&&h.textContent!==t)h.textContent=t;return}
  if(!c.note||b.res||b.math||b.phase==='pick')return;const h=document.querySelector('#rlb-panel .rlb-hint span');if(!h)return;const end=c.away||c.until,t=(c.away?`Waiting for ${c.foe.n} to reconnect…`:c.note)+(end?` ·\u00a0${Math.max(0,Math.ceil((end-performance.now())/1000))}\u00a0s`:'');if(h.textContent!==t)h.textContent=t}

/* ---------- the end ---------- */
function rlPvEnd(c,m){const b=rlUI().b,p=P_(),s=S(ui.sId),a=rlArena(s.id);c.done=true;clearInterval(c.watch);rlCoNoLine(c);const w=m.w===c.me?1:m.w===2?.5:m.w==='void'?null:0,won=w===1;let items=[],d=null;
  const why=m.why==='left'?`${c.foe.n} left the match.`:m.why==='away'?`${c.foe.n} lost the connection.${w==null?' Your rating stays the same.':''}`:m.why==='quiet'&&w!=null?won?`${c.foe.n} stopped answering.`:'Your page stopped answering.':m.why==='idle'?won?`${c.foe.n} missed 3 turns.`:'You missed 3 turns.':m.why==='lost'?'The connection to the class was lost. Your rating stays the same.':w==null?'The match was called off. Your rating stays the same.':'';
  if(w==null)a.live=c.was;else{d=c.d(w);a.live={r:Math.max(0,c.was.r+d),w:c.was.w+(won?1:0),l:c.was.l+(w===0?1:0)};
    if(!p.pvp||p.pvp.d!==rlDay())p.pvp={d:rlDay(),n:0};if(p.pvp.n<PV.paid&&m.why!=='idle'&&m.why!=='quiet'||won&&p.pvp.n<PV.paid){p.pvp.n++;const r=won?PV.win:PV.lose;items=rlReward(p,{...won&&!p.pvp.w&&{stones:1},...r});if(won)p.pvp.w=1}
    if(won)rlQ(p,'arena',{})}
  if(typeof rlSfxEnd==='function'&&w!=null)rlSfxEnd(won);b.math=null;b.phase='go';b.pick=null;b.actor=null;b.res={won,items,xp:{},ups:{},...d!=null?{arenaD:d,rating:a.live.r}:{},pv:{w,why,none:w!=null&&!items.length}};
  rlArenaSign(s);save();flush();rlSave(s.id);rlbSync();rlbPanel();const q=document.querySelector('.rlb-top [data-a="rlbQuit"]');if(q)q.textContent='Leave'}
const _rlbResultPv=rlbResult;rlbResult=function(b){if(!b.pv)return _rlbResultPv(b);const r=b.res,box=document.createElement('div');box.innerHTML=_rlbResultPv({...b,ctx:{...b.ctx,node:null}});const o=box.querySelector('.rlb-res'),h=o.querySelector('h2');
  if(r.pv.w==null){h.textContent='Match called off';h.className='';h.nextElementSibling?.remove()}else if(r.pv.w===.5){h.textContent='Draw';h.className=''}
  if(r.pv.none){const L=o.querySelector('.rl-ritems');if(L)L.outerHTML=`<p class="muted">Rewards come from your first ${PV.paid} matches of the day.</p>`}
  if(r.pv.why)h.insertAdjacentHTML('afterend',`<p>${esc(r.pv.why)}</p>`);return box.innerHTML};
const _rlbQuitPv=REALM_ACTIONS.rlbQuit;REALM_ACTIONS.rlbQuit=function(...a){const c=rlPvOn();if(!c||rlUI().b.res)return _rlbQuitPv(...a);
  confirmBox('Leave the match?',`${c.foe.n} wins, and your rating goes down.`,'Leave',()=>{if(rlPvOn()!==c||rlUI().b.res)return;c.done=true;clearInterval(c.watch);rlCoNoLine(c);rlLvSay({k:'pv',s:'out'});rlUI().b=null;c.wake();render()})};
const _rlbPanelPv=rlbPanel;rlbPanel=function(){_rlbPanelPv();const c=rlPvOn(),b=rlUI().b;if(!c||b.res||b.math)return;const el=document.getElementById('rlb-panel');if(!el)return;
  if(b.phase==='pick'){const left=Math.max(0,c.until-performance.now());el.insertAdjacentHTML('afterbegin',`<div class="co-time" role="timer" aria-label="${PV.pick} seconds to choose a skill"><i style="animation-delay:${(left/1000-PV.pick).toFixed(2)}s;animation-duration:${PV.pick}s"></i></div>`)}else rlPvNote(c)};
const _rlbSyncPv=rlbSync;rlbSync=function(){_rlbSyncPv();const c=rlPvOn();if(!c)return;document.getElementById('rlb')?.classList.add('pv');const w=document.getElementById('rlb-wave');if(w)w.textContent=PV.moves-c.n<10?` · ${rlPlural(PV.moves-c.n,'move')} left`:''};

/* ---------- the arena window, with both arenas ---------- */
// the battle arena itself lies behind it (tools/menu/scenes.js)
{const e=document.createElement('style');e.textContent=`.rlm-win.m-arena .rlm-body{background:linear-gradient(rgba(20,16,36,.12),rgba(20,16,36,.3)),#2a2438 url(art/menu-arena.webp) 50% 0/cover}
.rlm-win.m-arena .panel{background:rgba(24,20,42,.88)}.rlm-win.m-arena .pv-tabs{align-self:flex-start;background:rgba(24,20,42,.9)}
@media(max-height:500px) and (min-width:560px){.rlm-win.m-arena .rl-arena{grid-template-columns:minmax(170px,30%) minmax(0,1fr);gap:10px}.rlm-win.m-arena .rl-arena>.stack{order:0}.rlm-win.m-arena .rl-opp .row{flex-wrap:nowrap;gap:5px}.rlm-win.m-arena .rl-opp .rl-mini{width:42px}.rlm-win.m-arena .rl-arena>.stack,.rlm-win.m-arena .rl-arena>.stack>.stack{gap:10px}.rlm-win.m-arena .panel{padding:10px 12px}}`;document.head.append(e)}
const _rlArenaViewPv=rlArenaView;rlArenaView=function(s,p){if(!rlCfg().arena)return _rlArenaViewPv(s,p);const t=rlUI().atab||'live';
  return`<div class="seg pv-tabs" role="group" aria-label="Arena">${Object.keys(RL_ARENAS).map(k=>`<button data-a="rlArTab" data-v="${k}" aria-pressed="${t===k}">${RL_ARENAS[k]}</button>`).join('')}</div>${t==='live'?rlPvView(s,p):_rlArenaViewPv(s,p)}`};
function rlPvView(s,p){const me=rlPvRec(s.id),T=rlTier(me.r),here=RLLV.me?[...RLLV.all.values()]:[],able=rlPvCan(),L=RLPV;
  const board=Object.keys(state.arena||{}).filter(id=>state.arena[id].live&&rlArenaMeets(s,id)).map(id=>({id,...state.arena[id].live})).sort((a,b)=>b.r-a.r).slice(0,10);
  const busy=o=>!L.line.includes(o.id)&&!!(o.at&&o.at[6]);
  const row=o=>`<div class="rl-opp pv-row"><div class="pic">${rlMatePic(o.look)}</div><b>${esc(o.n)}</b>${L.ask===o.id?'<span class="muted">Asking…</span><button class="btn" data-a="rlPvStop">Cancel</button>':`<span class="muted">${L.line.includes(o.id)?'Looking for a match':busy(o)?'In a battle':L.no[o.id]?'Not now':''}</span><button class="btn${L.line.includes(o.id)?' pri':''}" data-a="rlPvAsk" data-v="${esc(o.id)}"${able&&!busy(o)?'':' disabled'}>Challenge</button>`}</div>`;
  return`<div class="rl-arena"><div class="stack"><div class="panel rl-rank" style="--tc:${T.c}"><p class="rl-kicker">Live rating</p><p class="big num">${me.r}</p><p><b style="color:${T.c}">${T.n}</b> · ${me.w} won, ${me.l} lost</p></div>
   <div class="panel"><h3 style="margin-bottom:8px">Ladder</h3>${board.map((b,i)=>`<div class="rl-qrow${b.id===s.id?' me':''}"><span><b class="num">${i+1}</b> &nbsp;${esc(rlArenaName(b.id))}</span><span class="num" style="color:${rlTier(b.r).c}">${b.r}</span></div>`).join('')||'<p class="muted">No matches yet.</p>'}</div></div>
  <div class="stack"><div class="panel stack pv-find"><button class="btn pri big" data-a="${L.find?'rlPvStop':'rlPvFind'}"${able?'':' disabled'}>${L.find?'Stop looking':'Find a match'}</button><p class="muted" role="status">${!RLLV.me?L.again?'Connection lost. The search goes on when it is back.':'You are not connected to your class right now.':!able?'Add champions to your team first.':L.find?'Looking for a classmate… You can close this window.':'You and a classmate, live. Your skill upgrades count, levels and gear don’t.'}</p></div>
   <div class="panel"><h3 style="margin-bottom:8px">Here now</h3><div class="stack" style="gap:8px">${here.map(row).join('')||'<p class="muted">No classmates in the Realm right now.</p>'}</div></div></div></div>`}
Object.assign(REALM_ACTIONS,{rlArTab(d){rlUI().atab=d.v;render()},rlPvFind:()=>rlPvFind(),rlPvStop:()=>rlPvStop(),rlPvAsk:d=>rlPvAsk(d.v)});
RL_MENUS.arena.sub=(s,p)=>rlCfg().arena?`${rlTier(rlPvRec(s.id).r).n} · fight classmates live`:'Closed right now';
// the window is drawn again when something changes in it, and only then
let rlPvKey='';function rlPvDraw(){const v=RLPV.inv,R=rlUI();let q=document.getElementById('rl-pvask'),f=document.getElementById('rl-pvfind');
  if(!v)q?.remove();else{if(!q){q=document.createElement('section');q.id='rl-pvask';q.className='pv-box';q.setAttribute('role','alertdialog');document.body.append(q);q.onclick=e=>{const a=e.target.closest('[data-pv]');if(a)rlPvAnswer(a.dataset.pv==='yes')}}
    q.innerHTML=`<div class="pic">${rlMatePic((RLLV.all.get(v)||{}).look)}</div><p><b>${esc(rlCoName(v))}</b> challenges you to a Live Arena match.</p><div class="row"><button type="button" class="btn pri" data-pv="yes">Fight</button><button type="button" class="btn" data-pv="no">Not now</button></div>`}
  const chip=(RLPV.find||RLPV.ask||RLPV.again)&&R.v!=='arena'&&!R.b;if(!chip)f?.remove();else{if(!f){f=document.createElement('section');f.id='rl-pvfind';f.setAttribute('role','status');document.body.append(f);f.onclick=e=>{if(e.target.closest('button'))rlPvStop()}}f.innerHTML=`<span>${RLPV.ask?`Asking ${esc(rlCoFirst(rlCoName(RLPV.ask)))}`:RLPV.again?'Reconnecting':'Looking for a match'}…</span><button type="button" class="btn sm">Cancel</button>`}
  const k=JSON.stringify([RLPV.find,RLPV.again,RLPV.ask,RLPV.no,RLPV.line,RLLV.me,[...RLLV.all.values()].map(o=>[o.id,o.at&&o.at[6]])]);if(k!==rlPvKey){rlPvKey=k;if(R.v==='arena'&&!R.b&&(R.atab||'live')==='live'&&ui.sTab==='realm')render()}}
{const o=RLLV.also;RLLV.also=()=>{o&&o();rlPvNews();if(RLPV.inv&&!RLLV.all.has(RLPV.inv))RLPV.inv=null;rlPvDraw()}}
// the line broke or is back. A search goes on by itself. A challenge is gone, as the referee has taken it back
function rlPvNews(){const L=RLPV;if(L.me===RLLV.me)return;const was=L.me;L.me=RLLV.me;
  if(was){const shut=rlPaused();if(L.ask&&!shut)toast(`The connection was lost. Challenge ${rlCoFirst(L.askN||'your classmate')} again in a moment.`);Object.assign(L,{again:!shut&&(L.again||L.find),find:false,ask:null,inv:null,go:null})}
  if(!L.me)return;
  if(!rlPvOn()||rlPvOn().over)rlLvSay({k:'pv',s:'out'});   // no match on this page any more: whoever still waits for it needn't
  if(L.again){L.again=false;if(rlPvCan()&&!rlPvBusy())rlPvFind()}}
// a fight, or leaving the Realm, ends the search. So does the teacher who closes it
const _rl3dSyncPv=rl3dSync;rl3dSync=function(){_rl3dSyncPv();if(RLPV.told&&rlUI().v==='arena'){RLPV.told=false;const t=document.getElementById('toast');if(t&&/Live Arena match/.test(t.textContent))t.innerHTML=''}   // the arena is open: the line that sent them here would lie on the Challenge button
  const away=ui.mode!=='student'||ui.sTab!=='realm'||rlPaused(),b=rlUI().b;if((away||b)&&(RLPV.find||RLPV.ask||RLPV.again))rlPvStop();if((away||b)&&RLPV.inv)rlPvAnswer(false);if(document.getElementById('rl-pvfind')||RLPV.find||RLPV.ask)rlPvDraw()};
const _rlMenuKeyPv=rlMenuKey;rlMenuKey=function(k){if(k==='Escape'&&RLPV.inv){rlPvAnswer(false);return true}return _rlMenuKeyPv(k)};
// the way in from a classmate's card (realm-mate.js)
const _rlMatePaintPv=rlMatePaint;rlMatePaint=function(o,c,late){_rlMatePaintPv(o,c,late);const f=document.querySelector('#rl-mate footer');if(!f||!rlCfg().arena)return;const b=document.createElement('button');b.type='button';b.className='btn pri m-fight';b.disabled=!rlPvCan()||!RLPV.line.includes(o.id)&&!!(o.at&&o.at[6]);b.textContent='Live Arena match';b.onclick=()=>{rlMateClose();rlPvAsk(o.id)};const w=f.querySelector('[data-mate=fight]'),n=f.querySelector('.m-note');if(w){if(n)n.textContent='Live: you play each other, for your rating. Friendly: their team plays by itself, nothing is won or lost.';const r=document.createElement('div');r.className='m-two';w.replaceWith(r);r.append(b,w)}else{b.style.marginBottom='9px';f.prepend(b)}};   // side by side with the friendly battle, so that the team above has room
(function(){const st=document.createElement('style');st.textContent=`.pv-tabs{margin-bottom:14px}.pv-find{text-align:center;align-items:center}.pv-find .btn.big{min-height:56px;min-width:min(320px,100%);font-size:20px}
@media(max-width:900px){.rl-arena>.stack:has(>.pv-find){order:-1}}
.rl-opp.pv-row{grid-template-columns:auto 1fr auto auto}.pv-row .pic{width:44px;height:48px;border-radius:9px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#4c4370,#241f38)}.pv-row .pic svg{display:block;width:100%;height:100%}.pv-row b{min-width:0;overflow-wrap:anywhere}@media(max-width:600px){.pv-tabs{display:flex}.pv-tabs button{flex:1;padding:8px 6px;font-size:12px}.rl-opp.pv-row{grid-template-columns:auto minmax(0,1fr) auto;gap:0 9px}.pv-row .pic,.pv-row .btn{grid-row:1/3}.pv-row .btn{grid-column:3}.pv-row b{align-self:end}.pv-row .muted{grid-area:2/2;align-self:start;font-size:12px}.pv-row .muted:empty{display:none}.pv-row:has(.muted:empty) b{grid-row:1/3;align-self:center}}
.pv-box{position:fixed;z-index:60;left:50%;top:22%;transform:translateX(-50%);width:min(360px,calc(100vw - 28px));box-sizing:border-box;padding:18px;border-radius:18px;background:#17141f;color:#f4f1fa;border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 60px rgba(0,0,0,.6);text-align:center}.pv-box .pic{width:84px;height:92px;margin:0 auto 10px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#4c4370,#241f38)}.pv-box .pic svg{display:block;width:100%;height:100%}.pv-box p{margin:0 0 14px;font-size:17px;line-height:1.35}.pv-box .row{justify-content:center}.pv-box .btn{min-height:44px;min-width:110px}
#rl-pvfind{position:fixed;z-index:45;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:8px 10px 8px 16px;border-radius:999px;background:#17141f;color:#f4f1fa;border:1px solid rgba(255,255,255,.18);font-weight:700;white-space:nowrap}
/* an upright phone: under the quest box in the world, so that energy, gold and stones stay in sight, and at the lower edge of a window */
@media(max-width:600px) and (min-height:501px){#rl-pvfind{top:196px;left:12px;transform:none;gap:9px;padding:6px 8px 6px 14px;font-size:14px}body:has(.modal,.rlm-win) #rl-pvfind{top:auto;bottom:12px;left:50%;transform:translateX(-50%)}body:has(#rl-pvfind) .rl-bmodal-s{padding-bottom:68px}body:has(#rl-pvfind) .rlk{max-height:calc(100dvh - 90px)}body:has(#rl-pvfind) .rlm-body{padding-bottom:70px}}
#rl-mate .m-two{display:grid;grid-template-columns:1fr 1fr;gap:9px}#rl-mate .m-two .btn{padding-left:6px;padding-right:6px;font-size:14px;line-height:1.15}
.rlb.pv .rlb-nm .num{display:none!important}`;document.head.append(st)})();
