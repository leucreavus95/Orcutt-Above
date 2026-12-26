/* ================================================================
   REALM MEALS — food from bushes, cooked in a village's bakery
   A picked bush also gives its zone's food. The cooking pot there turns food
   and a little firewood into a meal, and the team eats one before
   fighting: it helps for the next three fights, never in the arena.
   p.meals: cooked meals the student carries, p.food: the one that is
   working {m, n: fights left}, p.pot: what is still in the pot.
   A zone gets cooking by adding its food and its meal here, and the
   dish in DISH (realm-cook.js). Loaded after realm-bag.js.
   ================================================================ */
Object.assign(RL_MAT,{berry:{t:'food',reg:'g',n:'Meadow berry',pl:'meadow berries',c:'#d8405e'},pepper:{t:'food',reg:'e',n:'Fire pepper',pl:'fire peppers',c:'#ff6a2c'},kelp:{t:'food',reg:'t',n:'Salt kelp',pl:'salt kelp',c:'#3fae8c'},
 honey:{t:'food',reg:'l',n:'Honey bloom',pl:'honey blooms',c:'#f0b93a'},glowcap:{t:'food',reg:'d',n:'Glowcap',pl:'glowcaps',c:'#a86cf0'},snowberry:{t:'food',reg:'s',n:'Snowberry',pl:'snowberries',c:'#a9d4f2'},sweetleaf:{t:'food',reg:'a',n:'Sweet leaf',pl:'sweet leaves',c:'#d8c07a'}});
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
const rlMealIcon=m=>rlItemPic(RL_MEAL[m].dish);
const rlMeals=p=>p.meals||(p.meals={}),rlMealTxt=(m,n)=>`${n} ${(n===1?RL_MEAL[m].n:RL_MEAL[m].pl).toLowerCase()}`,rlFights=n=>`${n} fight${n===1?'':'s'}`;
const _rlMatUseF=rlMatUse;rlMatUse=k=>RL_MAT[k].t==='food'?`Cook it into ${RL_MEAL[RL_MAT[k].reg].n.toLowerCase()} in a village’s bakery.`:_rlMatUseF(k);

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
rlStartBattle=function(s,p,ctx,defs,waves,opt){const f=p.food;if(f&&f.n>0&&RL_MEAL[f.m]&&!ctx.arenaVs&&!ctx.tut){defs=rlMealUnits(p,defs,f.m);f.n--;ctx.ate=f.m;ctx.meal=`${RL_MEAL[f.m].n} ${RL_MEAL[f.m].d}`;if(!f.n)p.food=null;rlSave(s.id)}return _rlStartF(s,p,ctx,defs,waves,opt)};

/* ---------- the cooking pot ---------- */
const rlCookOpt=(m,resume)=>{const M=RL_MEAL[m];return{kind:'cook',meal:M.dish,c:M.c,mats:M.need.map(x=>RL_MAT[x.k].c),fast:(P_().cooked||0)>0,resume}};
function rlCamp(){const p=P_(),R=rlUI();if(p.pot){const F=rlForge();if(F&&!F.on)F.start(rlCookOpt(p.pot.m,true));rlCookAsk();return}
  R.modal={t:'cook',m:RL_MEAL[p.pos[0]]&&rlMealsSeen(p).includes(p.pos[0])?p.pos[0]:'g'};render()}
function rlCookAsk(){const q=rlBenchQ(P_().pot);if(q){rlUI().modal={t:'cookask',q,pick:null};render()}else(function go(){rlCookEnd(null,rlServe).then(ok=>{const wait=()=>{const p=P_();if(!p||!p.pot||ui.sTab!=='realm'||rlUI().b)return;if(rlMkCut())return void setTimeout(wait,1000);go()};if(!ok)setTimeout(wait,1000)})})()}
// ok: null when there was no question
function rlCookEnd(ok,then){return rlStep(p=>{if(ok!=null&&p.pot){p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}}const o=rlCookDone(p,ok!==false);if(o)p.cooked=(p.cooked||0)+1;return o},o=>{rlUI().served=o;then()})}
function rlServe(){const R=rlUI(),F=rlForge(),o=R.served;if(!o)return;R.modal=null;if(F&&F.on)F.finish(o.n);else R.modal={t:'served'};render()}
function rlEatRow(p,m){const M=RL_MEAL[m],n=rlMeals(p)[m]||0,on=p.food&&p.food.m===m;return`<div class="rl-meal"><span class="rl-mtile">${rlMealIcon(m)}<b class="num">${n}</b></span><div><b>${M.n}</b><span class="${on?'good':'muted'}">${M.d} · ${rlFights(on?p.food.n:RL_MEALF)}${on?' left':''}</span></div><button class="btn${n?' pri':''}" data-a="rlEat" data-v="${m}" ${rlCanEat(p,m)?'':'disabled'}>${p.food&&p.food.m!==m&&n?'Swap':'Eat'}</button></div>`}
function rlCookHTML(p){const M=RL_MEAL[rlUI().modal.m],can=rlCanPay(p,M.need),seen=rlMealsSeen(p);
  return`<div class="rl-bhead"><h3>Cooking pot</h3><span style="margin-right:auto"></span><button class="btn sm" data-a="rlModalX">Close</button></div>${seen.length>1?`<div class="rl-bregs">${seen.map(m=>`<button class="pill" data-a="rlCookSel" data-v="${m}" aria-pressed="${m===rlUI().modal.m}" style="--sc:${RL_MEAL[m].c}">${RL_MEAL[m].n}${rlCanCook(p,m)?' <i class="rl-okdot" title="You have what it takes"></i>':''}</button>`).join('')}</div>`:''}
  <div class="rl-cook"><div class="panel stack rl-bdet"><div class="rl-cookh">${rlMealIcon(rlUI().modal.m)}<div><h3>${M.n}</h3><p class="muted">${M.d} · ${rlFights(RL_MEALF)}</p></div></div><div class="rl-lns">${M.need.map(x=>rlNeedRow(p,x)).join('')}</div><button class="btn pri" data-a="rlCookGo" ${can?'':'disabled'}>Cook</button></div>
  <div class="stack"><h4>Your meals</h4>${[...new Set([rlUI().modal.m,...seen.filter(m=>rlMeals(p)[m])])].map(m=>rlEatRow(p,m)).join('')}</div></div>`}
function rlCookAskHTML(){const M=rlUI().modal,ok=M.pick!=null&&M.q.choices[M.pick]===M.q.answer,m=RL_MEAL[M.m||(M.m=P_().pot.m)];
  return`<div class="rl-made"><p class="rl-kicker">Cook’s question</p><p class="${ok?'good':'muted'}">${M.pick==null?`Right: 2 ${m.pl.toLowerCase()} · Wrong: 1`:ok?'Correct! You made 2.':'Not quite. You made 1.'}</p><div class="q"><small>${esc(M.q.topic)}</small>${mathHTML(M.q.q)}</div><rl-pad fold k="${esc(M.q.q)}"></rl-pad><div class="choices">${M.q.choices.map((c,i)=>`<button class="choice${M.pick==null?'':c===M.q.answer?' right':i===M.pick?' wrong':''}" data-a="rlCookAns" data-v="${i}" ${M.pick==null?'':'disabled'}><span>${mathHTML(esc(c))}</span></button>`).join('')}</div></div>`}
function rlServedHTML(p){const o=rlUI().served,M=RL_MEAL[o.m];
  return`<div class="rl-made"><span class="rl-served">${rlMealIcon(o.m)}</span><h3>You made ${rlMealTxt(o.m,o.n)}!</h3><p class="muted">${M.d} for ${rlFights(RL_MEALF)}${o.saved?` · Good stirs saved ${o.saved} ${RL_MAT[M.need[0].k].pl}`:''}</p><div class="row"><button class="btn pri" data-a="rlEat" data-v="${o.m}" ${rlCanEat(p,o.m)?'':'disabled'}>Eat</button><button class="btn" data-space data-a="rlModalX">Keep</button><button class="btn" data-a="rlCookMore">Cook again</button></div></div>`}
const _rlModalF=rlModal;
rlModal=function(s,p){const M=rlUI().modal,box=(c,l,h,shut=' data-a="rlModalClose"')=>`<div class="scrim ${c.split(' ')[0]}-s"${shut}><div class="modal ${c}" role="dialog" aria-modal="true" aria-label="${l}">${h}</div></div>`;
  return!M?'':M.t==='cook'?box('rl-bmodal rl-cmodal','Cooking pot',rlCookHTML(p)):M.t==='cookask'?box('rl-amodal','Cook’s question',rlCookAskHTML(),''):M.t==='served'?box('rl-bmodal rl-cmodal','Meal',rlServedHTML(p)):_rlModalF(s,p)};
Object.assign(REALM_ACTIONS,{
  rlCookGo(){const p=P_(),R=rlUI(),m=R.modal.m;if(!rlCookStart(p,m))return;rlSave(ui.sId);const F=rlForge();if(F&&F.start(rlCookOpt(m))){R.modal=null;render()}else rlCookAsk()},
  rlCookAns(d){const p=P_(),M=rlUI().modal;if(M.t!=='cookask'||M.pick!=null||!p.pot)return;M.m=p.pot.m;const ok=M.q.choices[+d.v]===M.q.answer;return rlCookEnd(ok,()=>{M.pick=+d.v;render();setTimeout(()=>{if(rlUI().modal===M)rlServe()},ok?800:1800)})},
  rlEat(d){const p=P_(),R=rlUI();if(!rlEat(p,d.v))return;rlSave(ui.sId);if(R.modal&&R.modal.t==='served')R.modal=null;R.flash=`${RL_MEAL[d.v].n} eaten: ${RL_MEAL[d.v].d} for your next ${rlFights(p.food.n)}.`;render()},
  rlCookSel(d){rlUI().modal.m=d.v;render()},
  rlCookMore(){rlUI().modal=null;rlCamp()}
});
/* ---------- the 3D world, the inventory and the corner of the screen ---------- */
const _rlDataF=rl3dData;rl3dData=function(){const d=_rlDataF();for(const r in RL_MEAL)d.gather.reg[r].food=RL_MEAL[r].need[0].k;return d};
const _rlBridgeF=rl3dBridge;rl3dBridge=function(){_rlBridgeF();const make=window.__rlWorld.mateWork;Object.assign(window.__rlWorld,{
  // a classmate's meal, by its dish (the other pieces: realm-craft.js)
  mateWork(key){const m=/^m_/.test(key)&&Object.keys(RL_MEAL).find(m=>RL_MEAL[m].dish===key.slice(2));return m?rlCookOpt(m):make(key)},
  cook(){rlCamp()},cooked(hits){const p=P_();if(!p||!p.pot)return;if(hits!=null)p.pot.hits=hits;rlSave(ui.sId);rlCookAsk()},served(){const R=rlUI();if(!R.served)return;R.modal={t:'served'};render()}})};
function rlMealsView(p){return`<div class="rl-mlist">${rlMealsSeen(p).map(m=>rlEatRow(p,m)).join('')}</div><div class="rlb-g parts rl-foodg"><div class="rlb-r" style="--sc:#d8405e"><b>Food</b><span class="muted">From bushes</span></div>${rlMealsSeen(p).map(m=>RL_MEAL[m].need[0].k).map(k=>`<div class="rlb-cell"><div class="rlb-c" style="--sc:${RL_MAT[k].c};cursor:default">${rlMatIcon(k)}<span><b class="num">${rlMatHave(p,k)}</b>${esc(RL_MAT[k].n)}</span></div></div>`).join('')}</div><p class="muted">Cook in a village’s bakery. Meals don’t work in the arena.</p>`}
const _rlTrackF=rlTrackHTML;rlTrackHTML=p=>_rlTrackF(p)+(p.food&&RL_MEAL[p.food.m]?`<div class="rlt rlt-food">${rlMealIcon(p.food.m)}<span><b>${RL_MEAL[p.food.m].d}</b>${RL_MEAL[p.food.m].n}, ${rlFights(p.food.n)} left</span></div>`:'');
(function(){const st=document.createElement('style');st.textContent=`
.modal.rl-cmodal{width:min(760px,100%);overflow:auto}.rl-cmodal>*{flex:none}.rl-cook{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}.rl-cookh{display:flex;align-items:center;gap:12px}.rl-cookh .rl-mi{width:64px;height:64px}.rl-cookh p{margin:0}
.rl-meal{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);flex-wrap:wrap}.rl-meal>div{flex:1;min-width:130px;display:flex;flex-direction:column;line-height:1.35}.rl-mtile{position:relative;flex:none}.rl-mtile .rl-mi{width:52px;height:52px}.rl-mtile b{position:absolute;right:-4px;bottom:-4px;min-width:20px;padding:1px 4px;border-radius:9px;background:#14101c;text-align:center;font-size:14px}
.rl-okdot{display:inline-block;width:8px;height:8px;margin-left:4px;border-radius:50%;background:#5fe0b0}.rl-cook>.stack:not(.panel){max-height:min(56vh,460px);overflow:auto}
@media(min-width:801px){.rl-foodg:has(>:nth-child(6)) .rlb-r{grid-row:span 2}}.rl-served .rl-mi{width:96px;height:96px}.rl-made .row{justify-content:center}.rl-mlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px;margin-bottom:12px}
.rlt.rlt-food{display:flex;align-items:center;gap:9px;margin-top:8px;padding:7px 12px}.rlt-food .rl-mi{width:30px;height:30px}.rlt-food span{display:flex;flex-direction:column;line-height:1.25;font-size:13px;color:#c9c6d8}.rlt-food b{color:#5fe0b0;font-size:14px}
@media(max-width:700px) and (min-height:481px) and (max-height:740px){.rlm-track .rlt{position:relative}.rlm-track .rlt-h{position:absolute;right:0;top:0}.rlm-track .rlt:has(>.rlt-h){padding-right:28px}.rlm-track .rlt-food{margin-top:4px;padding:5px 9px;gap:7px;max-width:128px}}
@media(max-width:700px){.rlb-meal{display:none}.rl-cook{grid-template-columns:minmax(0,1fr)}.rl-mlist{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(st)})();
