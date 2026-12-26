/* ============================================================
   STATISTICS: how every student is doing, on the teacher's Class page beside Students and Tables.
   Level, points and time come from the student's record (state), everything else from their Realm save. Nothing here changes either.
   The saves are read when the teacher opens this view, again after five minutes, and with Refresh.
   Time: seen.sec and seen.w on the student's record, counted by the student's own page (live.js).
   ============================================================ */
const ST={saves:null,at:0,job:null,bad:false,owner:null,again:3e5};
const ST_COLS=[['name','Student'],['week','Time'],['pct','Questions right'],['top','Champions'],['kills','Monsters beaten'],['story','Story']];
function stLoad(){
  if(ST.job)return;const owner=LIVE.owner;
  ST.bad=false;ST.job=Promise.all([lRealmAll(),realmUp()]).then(([d])=>{if(owner===LIVE.owner)Object.assign(ST,{saves:d,at:Date.now(),owner})},e=>{console.warn('Statistics not read',e);ST.bad=true;ST.at=Date.now()})
    .then(()=>{ST.job=null;if(ui.mode==='teacher'&&(ui.tTab==='class'&&ui.tView==='stats'||ui.modal&&ui.modal.type==='stats')){render();if(ui.modal&&ui.modal.type==='stats')renderModal()}});
}
const stTime=s=>{const m=Math.floor((s||0)/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const stBar=(v,label)=>`<span class="bar" role="img" aria-label="${label}"><i style="width:${Math.round(v*100)}%"></i></span>`;
// everything about one student. r is null until their Realm save is here, and r.on says whether they have started the Realm
function stOf(s){
  const v=s.seen||{},o={s,name:s.name,lv:levelOf(s.xp).L,sec:v.sec||0,week:v.w&&v.w.k===useWeek()?v.w.s:0,r:null,ok:0,tot:0,pct:-1,top:-1,kills:-1,story:-1};
  if(!ST.saves||!RLUP.on)return o;
  const p=ST.saves[s.id],r=o.r={on:!!(p&&p.started)};if(!p)return o;
  o.ok=p.math.ok;o.tot=p.math.tot;if(o.tot)o.pct=o.ok/o.tot;
  if(!r.on)return o;
  const st=rlSt(p),M=rlMainNow(st),at=M&&rlMainAt(M),boss=RL_NODES.filter(n=>n.t==='boss');
  r.p=p;r.team=new Set(p.team);r.champs=Object.keys(p.heroes).filter(id=>RL_H[id]).map(id=>({id,...p.heroes[id]})).sort((a,b)=>b.lv-a.lv||RL_H[b.id].r-RL_H[a.id].r);
  o.top=r.champs.length?r.champs[0].lv:0;o.kills=Object.values(p.kills).reduce((a,b)=>a+b,0);
  o.story=st.main;r.quests=RL_MAIN.length;r.now=!M?'Story finished':st.tut!=='done'?'First steps':M.n;
  r.land=M?at&&RL_REG[at[0]]?at[0]:'g':null;r.where=r.land?RL_REG[r.land].n:'Every land';
  r.lands=Object.keys(RL_REG).map(k=>({k,n:RL_REG[k].n,done:boss.some(n=>n.reg===k)&&boss.filter(n=>n.reg===k).every(n=>p.clr[n.id]),now:k===r.land}));
  r.boss=[boss.filter(n=>p.clr[n.id]).length,boss.length];r.side=[Object.keys(RL_SIDE).filter(k=>(st.side[k]||{}).done).length,Object.keys(RL_SIDE).length];
  r.chests=[RL_NODES.filter(n=>n.t==='chest'&&p.chests[n.id]).length,RL_NODES.filter(n=>n.t==='chest').length];r.tower=p.tower||0;
  return o;
}
function stSorted(list){const[k,up]=ui.stSort||['name',true],by=(a,b)=>a.name.localeCompare(b.name);
  return list.sort(k==='name'?(a,b)=>up?by(a,b):by(b,a):(a,b)=>(up?a[k]-b[k]:b[k]-a[k])||(k==='week'?(up?a.sec-b.sec:b.sec-a.sec):0)||by(a,b))}
// what stands in the Realm's columns while there is nothing to show
const stNone=o=>`<span class="muted">${o.r?'Not started':ST.bad?'–':'Loading…'}</span>`;
function tStats(){
  const c=tCur(),list=tPool(c);if(!list.length)return'<p class="muted">No students yet. Add them in Setup.</p>';
  if(ST.owner!==LIVE.owner)ST.saves=null;
  if(!ST.job&&(!ST.saves&&!ST.bad||Date.now()-ST.at>ST.again))stLoad();
  const all=list.map(stOf),sum=k=>all.reduce((a,o)=>a+o[k],0),tot=sum('tot'),[sk,up]=ui.stSort||['name',true];
  return`<div class="row ctools">${ST.saves?`<span class="cstat muted"><b class="num">${tot?Math.round(sum('ok')/tot*100)+'%':'–'}</b> of ${tot.toLocaleString()} questions right</span>`:''}<span class="cstat muted"><b class="num">${stTime(sum('week')/list.length)}</b> each this week, on average</span>
     ${ST.bad?'<span class="bad">The Realm numbers did not load.</span>':''}<button class="btn sm st-re" data-a="stAgain" ${ST.job?'disabled':''}>${ST.job?'Loading…':ST.bad?'Try again':'Refresh'}</button></div>
   <table class="st-tab"><thead><tr>${ST_COLS.map(([k,n])=>`<th${k===sk?` aria-sort="${up?'ascending':'descending'}"`:''}><button data-a="stSort" data-v="${k}">${n}<i aria-hidden="true">${k!==sk?'':up?'▲':'▼'}</i></button></th>`).join('')}</tr></thead>
    <tbody>${stSorted(all).map(o=>{const r=o.r,on=r&&r.on;return`<tr data-a="stOpen" data-v="${o.s.id}"><td><button class="st-who" data-a="stOpen" data-v="${o.s.id}">${miniAv(o.s.id)}<span><b>${esc(o.name)}</b><small>Level ${o.lv}</small></span></button></td>
      <td data-l="Time"><b class="num">${stTime(o.week)}</b><small>${stTime(o.sec)} in all</small></td>
      <td data-l="Questions right">${o.tot?`<b class="num">${Math.round(o.pct*100)}%</b>${stBar(o.pct,Math.round(o.pct*100)+'% right')}<small class="num">${o.ok} right, ${o.tot-o.ok} wrong</small>`:r?'<span class="muted">None yet</span>':stNone(o)}</td>
      <td data-l="Champions">${on?`<b class="num">Best level ${o.top}</b><small class="num">${r.champs.length} champion${r.champs.length===1?'':'s'}</small>`:stNone(o)}</td>
      <td data-l="Monsters beaten">${on?`<b class="num">${o.kills.toLocaleString()}</b>`:stNone(o)}</td>
      <td data-l="Story">${on?`<b>${esc(r.where)}</b>${stBar(o.story/r.quests,`${o.story} of ${r.quests} story quests`)}<small class="num">${o.story} of ${r.quests} quests</small>`:stNone(o)}</td></tr>`}).join('')}</tbody></table>
   <p class="muted small">Time is this week's, since Monday. It counts only while the site is on the screen and was used in the last two minutes, so a closed or forgotten Chromebook adds nothing. Tap a student for everything else.</p>`;
}
/* ---------- one student ---------- */
function stSheet(id){
  const s=S(id);if(!s)return'';const o=stOf(s),r=o.r,on=r&&r.on,v=s.seen||{},rk=rankOf(s.xp);
  const T=(n,t,x)=>`<div class="st-n"><b class="num">${n}</b><span>${t}</span>${x?`<small class="muted">${x}</small>`:''}</div>`,of=a=>`${a[0]}<em>/${a[1]}</em>`;
  return`<div class="st-hd">${miniAv(id)}<div><h3>${esc(s.name)}</h3><span class="muted">${esc((C(s.classId)||{}).name||'')} · Level ${o.lv}, ${rk.n}${v.on?` · last here ${tpDay(v.on).replace(/^[TY]o?/,x=>x.toLowerCase())}, ${tpTime(v.on)}`:''}</span></div><button class="btn sm" data-a="close">Close</button></div>
   <section><h4>On the site</h4><div class="st-g">${T(stTime(o.week),'this week')}${T(stTime(o.sec),'in all')}${T(neg(s.points),'points')}${T(s.coins,'coins')}</div></section>
   <section><h4>Questions</h4>${o.tot?`<div class="st-g">${T(Math.round(o.pct*100)+'%','right')}${T(o.ok,'right answers')}${T(o.tot-o.ok,'wrong or too late')}${T(o.tot,'asked')}</div>`:r?'<p class="muted">No questions answered yet.</p>':stNone(o)}</section>
   ${on?`<section><h4>Story</h4><div class="st-story"><span><b>${esc(r.now)}</b> <span class="muted num">${o.story} of ${r.quests} quests</span></span>${stBar(o.story/r.quests,`${o.story} of ${r.quests} story quests`)}</div>
     <div class="st-lands">${r.lands.map(l=>`<span class="${l.done?'done':l.now?'now':''}">${l.done?'✓ ':''}${esc(l.n)}${l.now&&!l.done?' <small>now</small>':''}</span>`).join('')}</div></section>
    <section><h4>In the Realm</h4><div class="st-g">${T(o.kills.toLocaleString(),'monsters beaten')}${T(of(r.boss),'bosses')}${T(of(r.side),'side quests')}${T(of(r.chests),'treasure chests')}${T(r.tower,'Tower floor')}</div></section>
    <section><h4>Champions <span class="muted num">${r.champs.length}</span></h4>${r.champs.length?`<div class="st-ch">${r.champs.map(h=>`<div>${rlHeroSVG(h.id,{st:h.st,motes:false})}<b>${esc(RL_H[h.id].n)}</b><span class="num">Level ${h.lv}</span><small class="muted">Stage ${h.st}${r.team.has(h.id)?' · team':''}</small></div>`).join('')}</div>`:'<p class="muted">No champions yet.</p>'}</section>`
   :`<section><h4>In the Realm</h4>${r?'<p class="muted">Not started yet.</p>':stNone(o)}</section>`}`;
}
const STATS_ACTIONS={
  stSort(d){const[k,up]=ui.stSort||['name',true];ui.stSort=[d.v,d.v===k?!up:d.v==='name'];render()},   // numbers start with the highest
  stOpen(d){ui.modal={type:'stats',id:d.v};renderModal()},
  stAgain(){stLoad();render()},
};
