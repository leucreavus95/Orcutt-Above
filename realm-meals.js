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
Object.assign(RL_MAT,{berry:{t:'food',reg:'g',n:'Meadow berry',pl:'meadow berries',c:'#d8405e'},pepper:{t:'food',art:'food_pepper',reg:'e',n:'Fire pepper',pl:'fire peppers',c:'#ff6a2c'},kelp:{t:'food',art:'food_kelp',reg:'t',n:'Salt kelp',pl:'salt kelp',c:'#3fae8c'},
 honey:{t:'food',art:'food_honey',reg:'l',n:'Honey bloom',pl:'honey blooms',c:'#f0b93a'},glowcap:{t:'food',art:'food_glowcap',reg:'d',n:'Glowcap',pl:'glowcaps',c:'#a86cf0'},snowberry:{t:'food',reg:'s',n:'Snowberry',pl:'snowberries',c:'#a9d4f2'},sweetleaf:{t:'food',art:'food_leaf',reg:'a',n:'Sweet leaf',pl:'sweet leaves',c:'#d8c07a'}});
// need: what goes in the pot, eff: added to every champion's stats (P: percent), turn: percent of HP healed at the start of each turn, why: when it helps
const rlMealOf=(reg,food,o)=>({...o,c:RL_MAT[food].c,need:[{k:food,n:6},{k:rlRegMat(reg,'wood'),n:2}]});
const RL_MEAL={
 g:rlMealOf('g','berry',{n:'Berry pie',pl:'Berry pies',dish:'pie',eff:{hpP:8},d:'+8% HP',why:'Helps in any fight.'}),
 e:rlMealOf('e','pepper',{n:'Pepper stew',pl:'Pepper stews',dish:'stew',eff:{atkP:8},d:'+8% ATK',why:'Fights end sooner.'}),
 t:rlMealOf('t','kelp',{n:'Kelp soup',pl:'Kelp soups',dish:'soup',eff:{},turn:3,d:'3% HP back every turn',why:'Best in long fights and labyrinths.'}),
 l:rlMealOf('l','honey',{n:'Honey cake',pl:'Honey cakes',dish:'cake',eff:{spdP:6},d:'+6% speed',why:'Your team gets its turns sooner.'}),
 d:rlMealOf('d','glowcap',{n:'Glowcap skewer',pl:'Glowcap skewers',dish:'skewer',eff:{cr:8},d:'+8% Crit Rate',why:'Best for attackers.'}),
 s:rlMealOf('s','snowberry',{n:'Snowberry tea',pl:'Snowberry teas',dish:'tea',eff:{res:25},d:'+25% Resist',why:'Enemies freeze, slow and weaken you less often.'}),
 a:rlMealOf('a','sweetleaf',{n:'Leaf roll',pl:'Leaf rolls',dish:'roll',eff:{hpP:5,atkP:5,defP:5},d:'+5% HP, ATK and DEF',why:'A little of everything.'})};
// the meals a student can see: from open lands, and any they already have food or meals of
const rlMealsSeen=p=>Object.keys(RL_MEAL).filter(m=>rlRegOpen(p,m)||rlMeals(p)[m]||rlMatHave(p,RL_MEAL[m].need[0].k));
const RL_MEALF=3,RL_MEALMAX=9; // fights one meal lasts, and the most that can be saved up by eating several
RL_MATART.food='<path class="g3" d="M23 8c4 1 6 4 6 9h-3c0-4-1-6-4-7z"/><path class="g4" d="M26 14c3-6 9-8 14-6-1 6-7 9-14 6z"/><circle class="g2" cx="15" cy="25" r="8"/><circle class="g2" cx="32" cy="24" r="8"/><circle class="g2" cx="23.500" cy="35" r="8.500"/><path class="g1" d="M10 23a5 5 0 0 1 5-4c-1 2-3 3-5 4zM27 22a5 5 0 0 1 5-4c-1 2-3 3-5 4zM18 33a6 6 0 0 1 6-4c-1 2-4 3-6 4z"/>';
Object.assign(RL_MATART,{
 food_pepper:'<path class="g2" d="M31 13c7 3 6 14-1 21-6 6-15 8-23 7 9-3 13-7 15-14 1-6 3-13 9-14z"/><path class="g1" d="M31 17c3 3 2 9-2 14-2 3-5 5-8 6 4-4 6-8 7-12 1-3 1-6 3-8z"/><path fill="#4f8f36" d="M27 14c1-4 8-5 10 0-3 1-7 1-10 0z"/><path d="M32 12c0-4 2-6 5-7" fill="none" stroke="#4f8f36" stroke-width="3" stroke-linecap="round"/>',
 food_kelp:'<path class="g3" d="M13 44c-5-9 4-13 0-21-2-5-1-9 3-13 1 6 6 9 3 16-2 6 0 11-1 18z"/><path class="g2" d="M22 44c-4-10 5-15 1-25-2-6 1-11 5-15 0 8 6 11 3 20-2 7-1 13-3 20z"/><path class="g1" d="M32 44c-2-7 5-11 3-18-1-4 1-7 4-9 0 5 4 8 2 14-2 5-3 9-4 13z"/><circle class="g1" cx="26" cy="16" r="2"/><circle class="g1" cx="27" cy="27" r="2"/>',
 food_honey:'<g class="g2"><ellipse cx="24" cy="12" rx="6" ry="9"/><ellipse cx="24" cy="36" rx="6" ry="9"/><ellipse cx="12" cy="24" rx="9" ry="6"/><ellipse cx="36" cy="24" rx="9" ry="6"/></g><g class="g1"><ellipse cx="16" cy="16" rx="5" ry="8" transform="rotate(-45 16 16)"/><ellipse cx="32" cy="32" rx="5" ry="8" transform="rotate(-45 32 32)"/><ellipse cx="32" cy="16" rx="5" ry="8" transform="rotate(45 32 16)"/><ellipse cx="16" cy="32" rx="5" ry="8" transform="rotate(45 16 32)"/></g><circle fill="#b9681c" cx="24" cy="24" r="6"/><circle fill="#ffd76a" cx="22.500" cy="22.500" r="2"/>',
 food_glowcap:'<path fill="#f1e4f8" d="M19 25h10l2 15c-4 3-10 3-14 0z"/><path class="g2" d="M5 26C5 13 13 6 24 6s19 7 19 20c-7 4-31 4-38 0z"/><path class="g3" d="M5 26c7 4 31 4 38 0 0 3-7 5-19 5S5 29 5 26z"/><g fill="#fff" opacity=".85"><circle cx="17" cy="16" r="3"/><circle cx="29" cy="13" r="2.500"/><circle cx="33" cy="21" r="2"/><circle cx="23" cy="22" r="2"/></g>',
 food_leaf:'<path class="g2" d="M7 41C4 20 16 6 42 6c1 24-11 38-31 33z"/><path class="g1" d="M11 37C12 21 22 11 39 8c-9 7-19 16-28 29z"/><path d="M6 43C14 29 24 18 36 11M18 28l-2-9M18 28l10 1M26 20l-1-8M26 20l9 0" fill="none" stroke="#8a7440" stroke-width="2" stroke-linecap="round"/>'});
const RL_MEALART={
 stew:'<path class="g5" d="M5 24h38c0 10-7 17-19 17S5 34 5 24z"/><path class="g4" d="M14 40h20v3H14z"/><ellipse class="g3" cx="24" cy="24" rx="19" ry="6"/><ellipse class="g2" cx="24" cy="23.500" rx="16" ry="4.500"/><path fill="#d9281c" d="M12 21c4-4 9-4 13 0-4 2-9 3-13 0z"/><path fill="#4f8f36" d="M10 20l3-1 1 3-2 1z"/><path fill="#ffd36b" d="M27 24l5-3 4 3-5 2z"/><path d="M17 14c-3-4 3-5 0-9M25 13c-3-4 3-5 0-9M33 14c-3-4 3-5 0-9" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>',
 soup:'<path fill="#dfe7ec" d="M5 24h38c0 10-7 17-19 17S5 34 5 24z"/><path fill="#aebcc6" d="M14 40h20v3H14z"/><path fill="#5a9ad0" d="M8 31h32l-1.500 3h-29z"/><ellipse fill="#bcd9cf" cx="24" cy="24" rx="19" ry="6"/><path class="g2" d="M10 24c3-4 6 2 9-1s6 2 9-1 6 2 9-1c-2 5-6 6-13 6s-12-1-14-3z"/><path fill="#f7ead2" d="M22 22a5 5 0 0 1 10 0l-5 3z"/><path d="M27 25v-7M24.500 23l1-5M29.500 23l-1-5" stroke="#cba877" stroke-width="1"/>',
 cake:'<path fill="#a8662a" d="M7 26c0-6 34-6 34 0v11c0 6-34 6-34 0z"/><path class="g3" d="M7 33c0 5 34 5 34 0v3c0 5-34 5-34 0z"/><ellipse class="g1" cx="24" cy="25" rx="17" ry="6"/><path class="g2" d="M7 25c0 5 4 4 4 8s4 4 4 0 3-3 5-1 3 7 6 3 2-4 5-3 3 5 6 1 4-4 4-8c-3 5-31 5-34 0z"/><circle fill="#fff4c9" cx="24" cy="20" r="4"/><path fill="#fff4c9" d="M24 11l3 6h-6zM15 18l6 0-3 5zM33 18l-6 0 3 5z"/>',
 skewer:'<path d="M7 42L42 7" stroke="#b98a4e" stroke-width="2.500" stroke-linecap="round"/><g><path class="g2" d="M10 30c0-7 7-10 12-5l-7 9c-3 1-5-1-5-4z"/><path class="g1" d="M15 34l7-9 3 4-6 7z"/><path fill="#ffb35a" d="M23 27l5-5 4 4-5 5z"/><path class="g2" d="M27 14c1-7 9-9 13-3l-8 8c-3 0-5-2-5-5z"/><path class="g1" d="M32 19l8-8 2 5-7 7z"/></g><circle fill="#fff" opacity=".7" cx="15" cy="28" r="1.500"/><circle fill="#fff" opacity=".7" cx="33" cy="12" r="1.500"/>',
 tea:'<path fill="none" stroke="#e8eef4" stroke-width="4" d="M34 22c9-2 10 11-1 12"/><path fill="#e8eef4" d="M8 18h28v14c0 6-5 10-14 10S8 38 8 32z"/><path fill="#8fb4d6" d="M8 28h28v4H8z"/><ellipse class="g3" cx="22" cy="18" rx="14" ry="4.500"/><ellipse class="g2" cx="22" cy="18" rx="11.500" ry="3.200"/><circle fill="#fff" cx="18" cy="17" r="2.500"/><circle fill="#fff" cx="24" cy="18.500" r="2.500"/><path d="M17 10c-3-3 3-4 0-8M25 10c-3-3 3-4 0-8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>',
 roll:'<ellipse fill="#8a5c34" cx="24" cy="37" rx="20" ry="6"/><path class="g3" d="M7 25h16v10H7z"/><path class="g2" d="M7 23h16v8H7z"/><circle class="g1" cx="23" cy="29" r="6"/><circle fill="#fff8e6" cx="23" cy="29" r="4"/><circle fill="#d2604a" cx="23" cy="29" r="1.800"/><path class="g3" d="M22 15h16v10H22z"/><path class="g2" d="M22 13h16v8H22z"/><circle class="g1" cx="38" cy="19" r="6"/><circle fill="#fff8e6" cx="38" cy="19" r="4"/><circle fill="#6aa84f" cx="38" cy="19" r="1.800"/><path d="M10 26h7M25 16h7" stroke="#7a6a3e" stroke-width="1.200"/>',
 pie:'<path class="g5" d="M6 28h36l-5 13H11z"/><path fill="#c98a3c" d="M4 27c0-9 9-15 20-15s20 6 20 15c-2 3-5 1-7 3-3 2-5-1-7 1-3 2-5 1-6 0-3 2-5 1-7-1-3 2-5 0-6-1-3 1-6 1-7-2z"/><path fill="#efbf72" d="M8 25c1-6 8-10 16-10s15 4 16 10z"/><path class="g2" d="M14 22l5-4 4 4-4 3zM25 22l4-4 5 4-4 3zM20 17l4-1.500 4 1.500-4 3z"/>'};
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
function rlMealUnits(p,defs,m){const e=RL_MEAL[m].eff;return defs.map(d=>{if(d.kind!=='hero')return d;const s={...d.stats};for(const k in e){const b=k.replace(/P$/,'');if(k!==b)s[b]=b==='hp'?Math.round(s.hp*(1+e[k]/100)):rlR1(s[b]*(1+e[k]/100));else s[k]+=e[k]}return{...d,stats:s,...(RL_MEAL[m].turn?{mealHeal:RL_MEAL[m].turn/100}:{})}})}
const _rlStartF=rlStartBattle;
rlStartBattle=function(s,p,ctx,defs,waves,opt){const f=p.food;if(f&&f.n>0&&RL_MEAL[f.m]&&!ctx.arenaVs&&!ctx.tut&&!ctx.site){defs=rlMealUnits(p,defs,f.m);f.n--;ctx.meal=`${RL_MEAL[f.m].n} ${RL_MEAL[f.m].d}`;if(!f.n)p.food=null;rlSave(s.id)}return _rlStartF(s,p,ctx,defs,waves,opt)};

/* ---------- the campfire ---------- */
const rlCookOpt=(m,resume)=>{const M=RL_MEAL[m];return{kind:'cook',meal:M.dish,c:M.c,mats:M.need.map(x=>RL_MAT[x.k].c),fast:(P_().cooked||0)>0,resume}};
function rlCamp(){const p=P_(),R=rlUI();if(p.pot){const F=rlForge();if(F&&!F.on)F.start(rlCookOpt(p.pot.m,true));rlCookAsk();return}
  R.modal={t:'cook',m:RL_MEAL[p.pos[0]]&&rlMealsSeen(p).includes(p.pos[0])?p.pos[0]:'g'};render()}
function rlCookAsk(){const q=rlBenchQ();if(q){rlUI().modal={t:'cookask',q,pick:null};render()}else{rlCookEnd(true);rlServe()}}
function rlCookEnd(ok){const p=P_(),o=rlCookDone(p,ok);if(!o)return;p.cooked=(p.cooked||0)+1;rlUI().served=o;rlSave(ui.sId)}
function rlServe(){const R=rlUI(),F=rlForge(),o=R.served;if(!o)return;R.modal=null;if(F&&F.on)F.finish(o.n);else R.modal={t:'served'};render()}
function rlEatRow(p,m){const M=RL_MEAL[m],n=rlMeals(p)[m]||0,on=p.food&&p.food.m===m;return`<div class="rl-meal"><span class="rl-mtile">${rlMealIcon(m)}<b class="num">${n}</b></span><div><b>${M.n}</b><span class="muted">Whole team: ${M.d} for ${rlFights(RL_MEALF)}</span>${on?`<span class="good">Working now: ${rlFights(p.food.n)} left</span>`:''}</div><button class="btn${n?' pri':''}" data-a="rlEat" data-v="${m}" ${rlCanEat(p,m)?'':'disabled'}>${p.food&&p.food.m!==m&&n?'Eat instead':'Eat one'}</button></div>`}
function rlCookHTML(p){const M=RL_MEAL[rlUI().modal.m],can=rlCanPay(p,M.need),seen=rlMealsSeen(p);
  return`<div class="rl-bhead"><h3>Campfire</h3><span style="margin-right:auto"></span><button class="btn sm" data-a="rlModalX">Close</button></div>${seen.length>1?`<div class="rl-bregs">${seen.map(m=>`<button class="pill" data-a="rlCookSel" data-v="${m}" aria-pressed="${m===rlUI().modal.m}" style="--sc:${RL_MEAL[m].c}">${RL_MEAL[m].n}${rlCanCook(p,m)?' <i class="rl-okdot" title="You have what it takes"></i>':''}</button>`).join('')}</div>`:''}
  <div class="rl-cook"><div class="panel stack rl-bdet"><div class="rl-cookh">${rlMealIcon(rlUI().modal.m)}<div><h3>${M.n}</h3><p class="muted">Whole team: ${M.d} for ${rlFights(RL_MEALF)}. ${M.why}</p></div></div>${M.need.map(x=>rlNeedRow(p,x)).join('')}<button class="btn pri" data-a="rlCookGo" ${can?'':'disabled'}>Cook</button></div>
  <div class="stack"><h4>Your meals</h4>${[...new Set([rlUI().modal.m,...seen.filter(m=>rlMeals(p)[m])])].map(m=>rlEatRow(p,m)).join('')}<p class="muted">Eat before a fight. Only one kind works at a time, and never in the arena.</p></div></div>`}
function rlCookAskHTML(){const M=rlUI().modal,ok=M.pick!=null&&M.q.choices[M.pick]===M.q.answer,m=RL_MEAL[M.m||(M.m=P_().pot.m)];
  return`<div class="rl-made"><p class="rl-kicker">Cook’s question</p><p class="${ok?'good':'muted'}">${M.pick==null?`Answer right to make <b>two</b> ${m.pl.toLowerCase()}. A wrong answer still makes one.`:ok?'Correct! You made two.':'Not quite. You made one.'}</p><div class="q"><small>${esc(M.q.topic)}</small>${mathHTML(M.q.q)}</div><rl-pad fold k="${esc(M.q.q)}"></rl-pad><div class="choices">${M.q.choices.map((c,i)=>`<button class="choice${M.pick==null?'':c===M.q.answer?' right':i===M.pick?' wrong':''}" data-a="rlCookAns" data-v="${i}" ${M.pick==null?'':'disabled'}><span>${mathHTML(esc(c))}</span></button>`).join('')}</div></div>`}
function rlServedHTML(p){const o=rlUI().served,M=RL_MEAL[o.m];
  return`<div class="rl-made"><span class="rl-served">${rlMealIcon(o.m)}</span><h3>You made ${rlMealTxt(o.m,o.n)}!</h3><p class="muted">${o.saved?`Three good stirs saved ${o.saved} ${RL_MAT[M.need[0].k].pl}. `:''}Eat one and your whole team gets ${M.d} for ${rlFights(RL_MEALF)}.</p><div class="row"><button class="btn pri" data-a="rlEat" data-v="${o.m}" ${rlCanEat(p,o.m)?'':'disabled'}>Eat one now</button><button class="btn" data-a="rlModalX">Keep for later</button><button class="btn" data-a="rlCookMore">Cook again</button></div></div>`}
const _rlModalF=rlModal;
rlModal=function(s,p){const M=rlUI().modal,box=(c,l,h,shut=' data-a="rlModalClose"')=>`<div class="scrim ${c}-s"${shut}><div class="modal ${c}" role="dialog" aria-modal="true" aria-label="${l}">${h}</div></div>`;
  return!M?'':M.t==='cook'?box('rl-bmodal rl-cmodal','Campfire',rlCookHTML(p)):M.t==='cookask'?box('rl-amodal','Cook’s question',rlCookAskHTML(),''):M.t==='served'?box('rl-bmodal rl-cmodal','Meal',rlServedHTML(p)):_rlModalF(s,p)};
Object.assign(REALM_ACTIONS,{
  rlCookGo(){const p=P_(),R=rlUI(),m=R.modal.m;if(!rlCookStart(p,m))return;rlSave(ui.sId);const F=rlForge();if(F&&F.start(rlCookOpt(m))){R.modal=null;render()}else rlCookAsk()},
  rlCookAns(d){const p=P_(),M=rlUI().modal;if(M.t!=='cookask'||M.pick!=null||!p.pot)return;M.m=p.pot.m;M.pick=+d.v;const ok=M.q.choices[M.pick]===M.q.answer;p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlCookEnd(ok);render();setTimeout(()=>{if(rlUI().modal===M)rlServe()},ok?800:1800)},
  rlEat(d){const p=P_(),R=rlUI();if(!rlEat(p,d.v))return;rlSave(ui.sId);if(R.modal&&R.modal.t==='served')R.modal=null;R.flash=`${RL_MEAL[d.v].n} eaten: ${RL_MEAL[d.v].d} for your next ${rlFights(p.food.n)}.`;render()},
  rlCookSel(d){rlUI().modal.m=d.v;render()},
  rlCookMore(){rlUI().modal=null;rlCamp()}
});
/* ---------- the 3D world, the inventory and the corner of the screen ---------- */
const _rlDataF=rl3dData;rl3dData=function(){const d=_rlDataF();for(const r in RL_MEAL)d.gather.reg[r].food=RL_MEAL[r].need[0].k;return d};
const _rlBridgeF=rl3dBridge;rl3dBridge=function(){_rlBridgeF();Object.assign(window.__rlWorld,{
  cook(){rlCamp()},cooked(hits){const p=P_();if(!p||!p.pot)return;if(hits!=null)p.pot.hits=hits;rlSave(ui.sId);rlCookAsk()},served(){const R=rlUI();if(!R.served)return;R.modal={t:'served'};render()}})};
function rlMealsView(p){return`<div class="rl-mlist">${rlMealsSeen(p).map(m=>rlEatRow(p,m)).join('')}</div><div class="rlb-g parts rl-foodg"><div class="rlb-r" style="--sc:#d8405e"><b>Food</b><span class="muted">From bushes</span></div>${rlMealsSeen(p).map(m=>RL_MEAL[m].need[0].k).map(k=>`<div class="rlb-cell"><div class="rlb-c" style="--sc:${RL_MAT[k].c};cursor:default">${rlMatIcon(k)}<span><b class="num">${rlMatHave(p,k)}</b>${esc(RL_MAT[k].n)}</span></div></div>`).join('')}</div><p class="muted">Pick bushes for food, then cook it at a village campfire. A meal works in your next ${rlFights(RL_MEALF)}, but not in the arena. Eating a different kind replaces the one that is working.</p>`}
const _rlTrackF=rlTrackHTML;rlTrackHTML=p=>_rlTrackF(p)+(p.food&&RL_MEAL[p.food.m]?`<div class="rlt rlt-food">${rlMealIcon(p.food.m)}<span><b>${RL_MEAL[p.food.m].d}</b>${RL_MEAL[p.food.m].n}, ${rlFights(p.food.n)} left</span></div>`:'');
(function(){const st=document.createElement('style');st.textContent=`
.modal.rl-cmodal{width:min(760px,100%);overflow:auto}.rl-cmodal>*{flex:none}.rl-cook{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}.rl-cookh{display:flex;align-items:center;gap:12px}.rl-cookh .rl-mi{width:64px;height:64px}.rl-cookh p{margin:0}
.rl-meal{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);flex-wrap:wrap}.rl-meal>div{flex:1;min-width:130px;display:flex;flex-direction:column;line-height:1.35}.rl-mtile{position:relative;flex:none}.rl-mtile .rl-mi{width:52px;height:52px}.rl-mtile b{position:absolute;right:-4px;bottom:-4px;min-width:20px;padding:1px 4px;border-radius:9px;background:#14101c;text-align:center;font-size:14px}
.rl-okdot{display:inline-block;width:8px;height:8px;margin-left:4px;border-radius:50%;background:#5fe0b0}.rl-cook>.stack:not(.panel){max-height:min(56vh,460px);overflow:auto}
.rl-served .rl-mi{width:96px;height:96px}.rl-made .row{justify-content:center}.rl-mlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px;margin-bottom:12px}
.rlt.rlt-food{display:flex;align-items:center;gap:9px;margin-top:8px;padding:7px 12px}.rlt-food .rl-mi{width:30px;height:30px}.rlt-food span{display:flex;flex-direction:column;line-height:1.25;font-size:13px;color:#c9c6d8}.rlt-food b{color:#5fe0b0;font-size:14px}
@media(max-width:700px){.rlb-meal{display:none}.rl-cook{grid-template-columns:minmax(0,1fr)}.rl-mlist{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(st)})();
