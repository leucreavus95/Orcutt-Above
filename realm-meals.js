/* ================================================================
   REALM MEALS — food from bushes, cooked at a village campfire
   A picked bush also gives its zone's food. The campfire turns food
   and a little firewood into a meal, and the team eats one before
   fighting: it helps for the next three fights, never in the arena.
   p.meals: cooked meals the student carries, p.food: the one that is
   working {m, n: fights left}, p.pot: what is still in the pot.
   A zone gets cooking by adding its food and its meal here, and the
   dish in DISH (realm-cook.js). Loaded after realm-bag.js.
   ================================================================ */
Object.assign(RL_MAT,{berry:{t:'food',reg:'g',n:'Meadow berry',c:'#d8405e'}});
// need: what goes in the pot, eff: added to every champion's stats
const RL_MEAL={g:{n:'Berry pie',pl:'Berry pies',dish:'pie',c:'#d8405e',need:[{k:'berry',n:6},{k:'greenwood',n:2}],eff:{hpP:8},d:'+8% HP'}};
const RL_MEALF=3,RL_MEALMAX=9; // fights one meal lasts, and the most that can be saved up by eating several
RL_MATART.food='<path class="g3" d="M23 8c4 1 6 4 6 9h-3c0-4-1-6-4-7z"/><path class="g4" d="M26 14c3-6 9-8 14-6-1 6-7 9-14 6z"/><circle class="g2" cx="15" cy="25" r="8"/><circle class="g2" cx="32" cy="24" r="8"/><circle class="g2" cx="23.500" cy="35" r="8.500"/><path class="g1" d="M10 23a5 5 0 0 1 5-4c-1 2-3 3-5 4zM27 22a5 5 0 0 1 5-4c-1 2-3 3-5 4zM18 33a6 6 0 0 1 6-4c-1 2-4 3-6 4z"/>';
const RL_MEALART={pie:'<path class="g5" d="M6 28h36l-5 13H11z"/><path fill="#c98a3c" d="M4 27c0-9 9-15 20-15s20 6 20 15c-2 3-5 1-7 3-3 2-5-1-7 1-3 2-5 1-6 0-3 2-5 1-7-1-3 2-5 0-6-1-3 1-6 1-7-2z"/><path fill="#efbf72" d="M8 25c1-6 8-10 16-10s15 4 16 10z"/><path class="g2" d="M14 22l5-4 4 4-4 3zM25 22l4-4 5 4-4 3zM20 17l4-1.500 4 1.500-4 3z"/>'};
const rlMealIcon=m=>`<svg viewBox="0 0 48 48" class="rl-mi" style="--sc:${RL_MEAL[m].c}" aria-hidden="true">${RL_MEALART[RL_MEAL[m].dish]}</svg>`;
const rlMeals=p=>p.meals||(p.meals={}),rlMealTxt=(m,n)=>`${n} ${(n===1?RL_MEAL[m].n:RL_MEAL[m].pl).toLowerCase()}`,rlFights=n=>`${n} fight${n===1?'':'s'}`;
const _rlMatUseF=rlMatUse;rlMatUse=k=>RL_MAT[k].t==='food'?`Cook it into ${RL_MEAL[RL_MAT[k].reg].n.toLowerCase()} at a village campfire.`:_rlMatUseF(k);

/* ---------- rules ---------- */
const rlCanCook=(p,m)=>!p.pot&&rlCanPay(p,RL_MEAL[m].need);
// the food goes in the pot and stays there until the question is answered, so closing the page can't lose it
function rlCookStart(p,m){if(!RL_MEAL[m]||!rlCanCook(p,m))return false;RL_MEAL[m].need.forEach(x=>rlMatSpend(p,x.k,x.n));p.pot={m};return true}
// a right answer makes two meals, a wrong one makes one. Three good stirs save two of the food
function rlCookDone(p,ok){const c=p.pot;if(!c)return null;p.pot=null;const n=ok?2:1,M=rlMeals(p);M[c.m]=(M[c.m]||0)+n;const saved=c.hits>=3?2:0;if(saved)rlGather(p,RL_MEAL[c.m].need[0].k,saved);rlQ(p,'cook',{});return{m:c.m,n,saved}}
const rlCanEat=(p,m)=>(rlMeals(p)[m]||0)>0&&!(p.food&&p.food.m===m&&p.food.n+RL_MEALF>RL_MEALMAX);
// the same meal again adds fights; a different one takes over
function rlEat(p,m){if(!rlCanEat(p,m))return false;p.meals[m]--;p.food={m,n:(p.food&&p.food.m===m?p.food.n:0)+RL_MEALF};return true}
function rlMealUnits(p,defs,m){const e=RL_MEAL[m].eff;return defs.map(d=>{if(d.kind!=='hero')return d;const s={...d.stats};for(const k in e){const b=k.replace(/P$/,'');if(k!==b)s[b]=b==='hp'?Math.round(s.hp*(1+e[k]/100)):rlR1(s[b]*(1+e[k]/100));else s[k]+=e[k]}return{...d,stats:s}})}
const _rlStartF=rlStartBattle;
rlStartBattle=function(s,p,ctx,defs,waves,opt){const f=p.food;if(f&&f.n>0&&RL_MEAL[f.m]&&!ctx.arenaVs&&!ctx.tut){defs=rlMealUnits(p,defs,f.m);f.n--;ctx.meal=`${RL_MEAL[f.m].n} ${RL_MEAL[f.m].d}`;if(!f.n)p.food=null;rlSave(s.id)}return _rlStartF(s,p,ctx,defs,waves,opt)};

/* ---------- the campfire ---------- */
const rlCookOpt=(m,resume)=>{const M=RL_MEAL[m];return{kind:'cook',meal:M.dish,c:M.c,mats:M.need.map(x=>RL_MAT[x.k].c),fast:(P_().cooked||0)>0,resume}};
function rlCamp(){const p=P_(),R=rlUI();if(p.pot){const F=rlForge();if(F&&!F.on)F.start(rlCookOpt(p.pot.m,true));rlCookAsk();return}
  R.modal={t:'cook',m:RL_MEAL[p.pos[0]]?p.pos[0]:'g'};render()}
function rlCookAsk(){const q=rlBenchQ();if(q){rlUI().modal={t:'cookask',q,pick:null};render()}else{rlCookEnd(true);rlServe()}}
function rlCookEnd(ok){const p=P_(),o=rlCookDone(p,ok);if(!o)return;p.cooked=(p.cooked||0)+1;rlUI().served=o;rlSave(ui.sId)}
function rlServe(){const R=rlUI(),F=rlForge(),o=R.served;if(!o)return;R.modal=null;if(F&&F.on)F.finish(o.n);else R.modal={t:'served'};render()}
function rlEatRow(p,m){const M=RL_MEAL[m],n=rlMeals(p)[m]||0,on=p.food&&p.food.m===m;return`<div class="rl-meal"><span class="rl-mtile">${rlMealIcon(m)}<b class="num">${n}</b></span><div><b>${M.n}</b><span class="muted">Whole team: ${M.d} for ${rlFights(RL_MEALF)}</span>${on?`<span class="good">Working now: ${rlFights(p.food.n)} left</span>`:''}</div><button class="btn${n?' pri':''}" data-a="rlEat" data-v="${m}" ${rlCanEat(p,m)?'':'disabled'}>Eat one</button></div>`}
function rlCookHTML(p){const M=RL_MEAL[rlUI().modal.m],can=rlCanPay(p,M.need);
  return`<div class="rl-bhead"><h3>Campfire</h3><span style="margin-right:auto"></span><button class="btn sm" data-a="rlModalX">Close</button></div>
  <div class="rl-cook"><div class="panel stack rl-bdet"><div class="rl-cookh">${rlMealIcon(rlUI().modal.m)}<div><h3>${M.n}</h3><p class="muted">Whole team: ${M.d} for ${rlFights(RL_MEALF)}</p></div></div>${M.need.map(x=>rlNeedRow(p,x)).join('')}<button class="btn pri" data-a="rlCookGo" ${can?'':'disabled'}>Cook</button></div>
  <div class="stack"><h4>Your meals</h4>${rlEatRow(p,rlUI().modal.m)}<p class="muted">Eat before a fight. Meals don’t work in the arena.</p></div></div>`}
function rlCookAskHTML(){const M=rlUI().modal,ok=M.pick!=null&&M.q.choices[M.pick]===M.q.answer,m=RL_MEAL[M.m||(M.m=P_().pot.m)];
  return`<div class="rl-made"><p class="rl-kicker">Cook’s question</p><p class="${ok?'good':'muted'}">${M.pick==null?`Answer right to make <b>two</b> ${m.pl.toLowerCase()}. A wrong answer still makes one.`:ok?'Correct! You made two.':'Not quite. You made one.'}</p><div class="q"><small>${esc(M.q.topic)}</small>${mathHTML(M.q.q)}</div><rl-pad fold k="${esc(M.q.q)}"></rl-pad><div class="choices">${M.q.choices.map((c,i)=>`<button class="choice${M.pick==null?'':c===M.q.answer?' right':i===M.pick?' wrong':''}" data-a="rlCookAns" data-v="${i}" ${M.pick==null?'':'disabled'}><span>${mathHTML(esc(c))}</span></button>`).join('')}</div></div>`}
function rlServedHTML(p){const o=rlUI().served,M=RL_MEAL[o.m];
  return`<div class="rl-made"><span class="rl-served">${rlMealIcon(o.m)}</span><h3>You made ${rlMealTxt(o.m,o.n)}!</h3><p class="muted">${o.saved?`Three good stirs saved ${o.saved} ${RL_MAT[M.need[0].k].n.toLowerCase().replace(/y$/,'ies')}. `:''}Eat one and your whole team gets ${M.d} for ${rlFights(RL_MEALF)}.</p><div class="row"><button class="btn pri" data-a="rlEat" data-v="${o.m}" ${rlCanEat(p,o.m)?'':'disabled'}>Eat one now</button><button class="btn" data-a="rlModalX">Keep for later</button><button class="btn" data-a="rlCookMore">Cook again</button></div></div>`}
const _rlModalF=rlModal;
rlModal=function(s,p){const M=rlUI().modal,box=(c,l,h,shut=' data-a="rlModalClose"')=>`<div class="scrim ${c}-s"${shut}><div class="modal ${c}" role="dialog" aria-modal="true" aria-label="${l}">${h}</div></div>`;
  return!M?'':M.t==='cook'?box('rl-bmodal rl-cmodal','Campfire',rlCookHTML(p)):M.t==='cookask'?box('rl-amodal','Cook’s question',rlCookAskHTML(),''):M.t==='served'?box('rl-bmodal rl-cmodal','Meal',rlServedHTML(p)):_rlModalF(s,p)};
Object.assign(REALM_ACTIONS,{
  rlCookGo(){const p=P_(),R=rlUI(),m=R.modal.m;if(!rlCookStart(p,m))return;rlSave(ui.sId);const F=rlForge();if(F&&F.start(rlCookOpt(m))){R.modal=null;render()}else rlCookAsk()},
  rlCookAns(d){const p=P_(),M=rlUI().modal;if(M.t!=='cookask'||M.pick!=null||!p.pot)return;M.m=p.pot.m;M.pick=+d.v;const ok=M.q.choices[M.pick]===M.q.answer;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlCookEnd(ok);render();setTimeout(()=>{if(rlUI().modal===M)rlServe()},ok?800:1800)},
  rlEat(d){const p=P_(),R=rlUI();if(!rlEat(p,d.v))return;rlSave(ui.sId);if(R.modal&&R.modal.t==='served')R.modal=null;R.flash=`${RL_MEAL[d.v].n} eaten: ${RL_MEAL[d.v].d} for your next ${rlFights(p.food.n)}.`;render()},
  rlCookMore(){rlUI().modal=null;rlCamp()}
});
/* ---------- the 3D world, the inventory and the corner of the screen ---------- */
const _rlDataF=rl3dData;rl3dData=function(){const d=_rlDataF();for(const r in RL_MEAL)d.gather.reg[r].food=RL_MEAL[r].need[0].k;return d};
const _rlBridgeF=rl3dBridge;rl3dBridge=function(){_rlBridgeF();Object.assign(window.__rlWorld,{
  cook(){rlCamp()},cooked(hits){const p=P_();if(!p||!p.pot)return;if(hits!=null)p.pot.hits=hits;rlSave(ui.sId);rlCookAsk()},served(){const R=rlUI();if(!R.served)return;R.modal={t:'served'};render()}})};
function rlMealsView(p){return`<div class="rl-mlist">${Object.keys(RL_MEAL).map(m=>rlEatRow(p,m)).join('')}</div><div class="rlb-g parts rl-foodg"><div class="rlb-r" style="--sc:#d8405e"><b>Food</b><span class="muted">From bushes</span></div>${Object.keys(RL_MAT).filter(k=>RL_MAT[k].t==='food').map(k=>`<div class="rlb-cell"><div class="rlb-c" style="--sc:${RL_MAT[k].c};cursor:default">${rlMatIcon(k)}<span><b class="num">${rlMatHave(p,k)}</b>${esc(RL_MAT[k].n)}</span></div></div>`).join('')}</div><p class="muted">Pick bushes for food, then cook it at a village campfire. A meal works in your next ${rlFights(RL_MEALF)}, but not in the arena.</p>`}
const _rlTrackF=rlTrackHTML;rlTrackHTML=p=>_rlTrackF(p)+(p.food&&RL_MEAL[p.food.m]?`<div class="rlt rlt-food">${rlMealIcon(p.food.m)}<span><b>${RL_MEAL[p.food.m].d}</b>${RL_MEAL[p.food.m].n}, ${rlFights(p.food.n)} left</span></div>`:'');
(function(){const st=document.createElement('style');st.textContent=`
.modal.rl-cmodal{width:min(760px,100%)}.rl-cook{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}.rl-cookh{display:flex;align-items:center;gap:12px}.rl-cookh .rl-mi{width:64px;height:64px}.rl-cookh p{margin:0}
.rl-meal{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);flex-wrap:wrap}.rl-meal>div{flex:1;min-width:130px;display:flex;flex-direction:column;line-height:1.35}.rl-mtile{position:relative;flex:none}.rl-mtile .rl-mi{width:52px;height:52px}.rl-mtile b{position:absolute;right:-4px;bottom:-4px;min-width:20px;padding:1px 4px;border-radius:9px;background:#14101c;text-align:center;font-size:14px}
.rl-served .rl-mi{width:96px;height:96px}.rl-made .row{justify-content:center}.rl-mlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px;margin-bottom:12px}
.rlt.rlt-food{display:flex;align-items:center;gap:9px;margin-top:8px;padding:7px 12px}.rlt-food .rl-mi{width:30px;height:30px}.rlt-food span{display:flex;flex-direction:column;line-height:1.25;font-size:13px;color:#c9c6d8}.rlt-food b{color:#5fe0b0;font-size:14px}
@media(max-width:700px){.rlb-meal{display:none}.rl-cook{grid-template-columns:minmax(0,1fr)}.rl-mlist{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(st)})();
