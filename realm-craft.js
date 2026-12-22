/* ================================================================
   REALM CRAFTING — materials, recipes and the workbench
   Every region gives its own wood, ore and plant, and those make only
   that region's battle gear set. Enemies add parts. A region's boss
   leaves its own material, which raises a finished piece to epic and
   legendary. Trees, rocks and bushes hand materials over with
   rlGather(p, key, n); the workbench opens with rlBench().
   p.mat is what the student carries, p.store what the benches keep
   for them (every town's bench has the same store).
   ================================================================ */
/* ---------- materials ---------- */
// n: name, c: colour
const RL_MAT={
 greenwood:{t:'wood',reg:'g',n:'Greenwood',c:'#b98a4e'},copper:{t:'ore',reg:'g',n:'Copper',c:'#e08a52'},fiber:{t:'plant',reg:'g',n:'Wild fiber',c:'#8ccf5a'},
 charwood:{t:'wood',reg:'e',n:'Charwood',c:'#6b5a58'},iron:{t:'ore',reg:'e',n:'Iron',c:'#c3a79a'},obsidian:{t:'ore',reg:'e',n:'Obsidian',c:'#8a5a9e'},ashpetal:{t:'plant',reg:'e',n:'Ash petal',c:'#ff7a52'},
 driftwood:{t:'wood',reg:'t',n:'Driftwood',c:'#c9b592'},silver:{t:'ore',reg:'t',n:'Silver',c:'#d3dde6'},seagrass:{t:'plant',reg:'t',n:'Sea grass',c:'#4fc9b0'},
 sunwood:{t:'wood',reg:'l',n:'Sunwood',c:'#e8bb55'},gold:{t:'ore',reg:'l',n:'Gold',c:'#ffd040'},lightthread:{t:'plant',reg:'l',n:'Light thread',c:'#fff0b0'},
 gloomwood:{t:'wood',reg:'d',n:'Gloomwood',c:'#7a6398'},cobalt:{t:'ore',reg:'d',n:'Cobalt',c:'#5a74ff'},sporesilk:{t:'plant',reg:'d',n:'Spore silk',c:'#c08cf0'},
 icewood:{t:'wood',reg:'s',n:'Icewood',c:'#a8cbe0'},platinum:{t:'ore',reg:'s',n:'Platinum',c:'#dff2f7'},snowwool:{t:'plant',reg:'s',n:'Snow wool',c:'#f4f8ff'},
 oldoak:{t:'wood',reg:'a',n:'Old oak',c:'#96643c'},star:{t:'ore',reg:'a',n:'Star metal',c:'#9fe8ff'},lostpage:{t:'plant',reg:'a',n:'Lost page',c:'#f0e2bd'},
 hide:{t:'part',n:'Hide',c:'#c08a5c',from:'wolves, owls, drakes and crabs'},stone:{t:'part',n:'Stone heart',c:'#a9b0ad',from:'golems, treants and paper golems'},goo:{t:'part',n:'Goo',c:'#6fd06a',from:'slimes and inklings'},dust:{t:'part',n:'Spirit dust',c:'#b9a6ff',from:'wisps, specters and imps'}
};
const RL_BOSSMAT={g:'Elder heartwood',e:'Colossus ember',t:'Leviathan scale',l:'Gilded feather',d:'Wraith ink',s:'Everfrost fang',a:'Unwritten page'};
for(const r in RL_REG)RL_MAT['core_'+r]={t:'core',reg:r,n:RL_BOSSMAT[r],c:RL_SETS[rlRegSet(r)].c};
const RL_PART={wolf:'hide',owl:'hide',drake:'hide',crab:'hide',golem:'stone',treant:'stone',slime:'goo',inkling:'goo',wisp:'dust',specter:'dust',imp:'dust',papergolem:'stone'};
// the part a region's hard pieces (weapon, helm, chest) and soft pieces take, from monsters that live there
const RL_REGPART={g:['stone','goo'],e:['hide','dust'],t:['hide','dust'],l:['hide','dust'],d:['dust','goo'],s:['hide','dust'],a:['stone','dust']};
const RL_BAG=100;
const rlRegMat=(reg,t)=>Object.keys(RL_MAT).find(k=>RL_MAT[k].reg===reg&&RL_MAT[k].t===t);
const rlRaw=k=>['wood','ore','plant'].includes(RL_MAT[k].t);   // these fill the bag; parts and boss materials don't
const rlBagUsed=p=>Object.keys(p.mat).reduce((a,k)=>a+(RL_MAT[k]&&rlRaw(k)?p.mat[k]:0),0);
// puts materials in the bag and says how many fit
function rlGather(p,k,n){if(!RL_MAT[k])return 0;const fit=rlRaw(k)?Math.max(0,Math.min(n,RL_BAG-rlBagUsed(p))):n;if(fit)p.mat[k]=(p.mat[k]||0)+fit;return fit}
// the bench takes the wood, ore and plants the student carries, so the bag is empty again
function rlStow(p){let n=0;for(const k in p.mat)if(RL_MAT[k]&&rlRaw(k)&&p.mat[k]){n+=p.mat[k];p.store[k]=(p.store[k]||0)+p.mat[k];delete p.mat[k]}return n}
const rlMatHave=(p,k)=>(p.mat[k]||0)+(p.store[k]||0);
function rlMatSpend(p,k,n){const a=Math.min(n,p.store[k]||0);if(a)p.store[k]-=a;if(n-a)p.mat[k]-=n-a}
// three in four defeated enemies leave their part
function rlParts(p,ids){const got={};for(const id of ids||[]){const k=RL_PART[id];if(k&&Math.random()<.75)got[k]=(got[k]||0)+1}
  return Object.keys(got).map(k=>({k:'mat',m:k,v:rlGather(p,k,got[k])}))}

/* ---------- recipes ---------- */
// wood, ore and plant for each piece; a full set takes 90 of each
const RL_RECIPE={6:[27,18,0],7:[0,30,15],8:[15,30,0],9:[0,12,33],10:[18,0,27],11:[30,0,15]};
const RL_CRAFT_GOLD={g:400,e:1200,t:1200,l:2500,d:2500,s:3500,a:5000};
function rlRecipe(reg,slot){const[w,o,l]=RL_RECIPE[slot],out=[],add=(k,n)=>{if(n)out.push({k,n})};
  add(rlRegMat(reg,'wood'),w);add(reg==='e'&&(slot===6||slot===9)?'obsidian':rlRegMat(reg,'ore'),o);add(rlRegMat(reg,'plant'),l);
  add(RL_REGPART[reg][slot===6||slot===7||slot===8?0:1],3);return out}
const rlCanPay=(p,list)=>list.every(x=>rlMatHave(p,x.k)>=x.n);
const rlCanCraft=(p,reg,slot)=>!p.bench&&rlRegOpen(p,reg)&&p.gold>=RL_CRAFT_GOLD[reg]&&rlCanPay(p,rlRecipe(reg,slot));
// takes the materials and leaves the piece on the bench until the question is answered, so closing the page can't lose it
function rlCraftStart(p,reg,slot,main){if(!rlCanCraft(p,reg,slot)||!RL_SLOTS[slot].main.includes(main))return false;
  rlRecipe(reg,slot).forEach(x=>rlMatSpend(p,x.k,x.n));p.gold-=RL_CRAFT_GOLD[reg];p.bench={reg,s:slot,m:main};return true}
// a right answer makes the piece rare, a wrong one common. Three clean hits at the bench (p.bench.hits) start it at +1
function rlCraftDone(p,ok){const b=p.bench;if(!b)return null;p.bench=null;p.made=(p.made||0)+1;
  const g=rlGearNew(p,{set:rlRegSet(b.reg),slot:b.s,main:b.m,r:ok?'rare':'common'});if(b.hits>=3)g.lv=1;
  if(p.pin&&p.pin.reg===b.reg&&p.pin.s===b.s)p.pin=null;rlQ(p,'craft',{});return g}
// raising a piece one step: common to rare with more of the region's metal, then epic and legendary with its boss's material
function rlRaiseCost(g){const r=RL_SETS[g.set].reg,i=RL_GRAR.indexOf(g.r);return!r||i>2?null:i===0?[{k:rlRegMat(r,'ore'),n:9}]:[{k:'core_'+r,n:1}]}
const rlCanRaise=(p,g)=>{const c=rlRaiseCost(g);return!!c&&rlCanPay(p,c)};
// it keeps its level and bonus stats, and gets one more; a piece that already has four gets a better one
function rlRaise(p,g){if(!rlCanRaise(p,g))return false;rlRaiseCost(g).forEach(x=>rlMatSpend(p,x.k,x.n));g.r=RL_GRAR[RL_GRAR.indexOf(g.r)+1];const bg=RL_SLOTS[g.s].bg;
  if(g.sub.length<4){const k=rlRand(RL_SUBKEYS.filter(k=>k!==g.m&&!g.sub.some(q=>q[0]===k)));g.sub.push([k,rlRollSub(k,bg)])}else{const q=rlRand(g.sub);q[1]+=rlRollSub(q[0],bg)}
  rlQ(p,'raise',{});return true}

/* ---------- old gear ---------- */
// a third of what the piece takes to make, never its boss material
const rlSalvageGives=g=>rlRecipe(RL_SETS[g.set].reg,g.s).map(x=>({k:x.k,n:Math.floor(x.n/3)})).filter(x=>x.n);
function rlSalvage(p,g){if(!RL_SETS[g.set].reg||rlOwner(p,g.i))return null;const out=rlSalvageGives(g);out.forEach(x=>{const b=rlRaw(x.k)?p.store:p.mat;b[x.k]=(b[x.k]||0)+x.n});p.gear=p.gear.filter(y=>y!==g);return out}
const rlRerollCost=g=>{const r=RL_SETS[g.set].reg;return['wood','ore','plant'].map(t=>({k:rlRegMat(r,t),n:3}))};
const rlCanReroll=(p,g)=>!!RL_SETS[g.set].reg&&rlCanPay(p,rlRerollCost(g));
// a different bonus stat, rolled as many times as the old one had been, so an upgraded bonus keeps its upgrades
function rlReroll(p,g,i){const q=g.sub[i];if(!q||!rlCanReroll(p,g))return false;rlRerollCost(g).forEach(x=>rlMatSpend(p,x.k,x.n));
  const r=RL_GSTAT[q[0]].sub,n=Math.max(1,Math.min(5,Math.round(q[1]/Math.max(1,(r[0]+r[1])/2*RL_BGK))));
  const k=rlRand(RL_SUBKEYS.filter(k=>k!==g.m&&!g.sub.some(x=>x[0]===k)));let v=0;for(let j=0;j<n;j++)v+=rlRollSub(k,true);g.sub[i]=[k,v];return true}

/* ---------- pictures ---------- */
const RL_MATART={
 wood:'<path class="g2" d="M8 30 31 12l9 8-23 19z"/><path class="g3" d="M17 39l23-19v6L17 45z"/><path class="g1" d="M12 31.500 32 15.500l2 1.800L14 33.3zM17 35.500l19-15.400 1.500 1.400-19 15.400z"/><ellipse class="g4" cx="12.500" cy="35" rx="5.200" ry="6.800" transform="rotate(-35 12.500 35)"/><ellipse class="g1" cx="12.500" cy="35" rx="2.600" ry="3.600" transform="rotate(-35 12.500 35)"/>',
 ore:'<path class="g4" d="M7 34 11 19l12-9 13 5 6 13-4 11H12z"/><path class="g5" d="M11 19l12-9 2 11-9 5zM36 15l6 13-9-1-8-6-2-11z"/><path class="g2" d="M16 26l5-5 5 4-2 6-6 1zM29 30l5-3 4 4-3 5-5-1zM26 14l5 1-1 5-4-1z"/><path class="g1" d="M16 26l5-5 1 4zM29 30l5-3-1 4zM26 14l5 1-3 2z"/>',
 plant:'<path class="g3" d="M23 43c0-14 2-22 8-31l2 1c-5 9-7 17-7 30z"/><path class="g2" d="M25 27C14 28 8 22 7 12c11 0 18 5 18 15zM27 32c1-9 7-13 15-12 0 9-6 14-15 12z"/><path class="g1" d="M7 12c8 3 13 8 18 15C20 18 15 14 7 12zM42 20c-7 2-11 6-15 12 6-4 10-8 15-12z"/>',
 part_hide:'<path class="g2" d="M12 8l7 4h10l7-4 5 6-5 6v10l5 6-6 5-6-4H19l-6 4-6-5 5-6V20l-5-6z"/><path class="g1" d="M19 12h10l3-1.700-3 6H19l-3-6zM17 20h14v2H17z"/><path class="g3" d="M19 37h10l-2-4h-6z"/>',
 part_stone:'<path class="g2" d="M24 42 8 25c-4-6 0-15 7-15 4 0 7 2 9 6 2-4 5-6 9-6 7 0 11 9 7 15z"/><path class="g1" d="M15 10c4 0 7 2 9 6l-6 6-9-6c1-4 3-6 6-6z"/><path class="g3" d="M24 42l3-12-5-6 6-8 2 9 7 2z"/>',
 part_goo:'<path class="g2" d="M7 34c0-6 5-8 7-14s5-11 10-11 8 5 10 11 7 8 7 14-7 7-17 7-17-1-17-7z"/><path class="g1" d="M17 21c1-5 3-8 6-8 1 2-3 5-3 10s-4 3-3-2z"/><circle class="g3" cx="31" cy="32" r="2.500"/><circle class="g3" cx="20" cy="35" r="1.800"/>',
 part_dust:'<path class="g3" d="M15 18h18l5 16c1 5-2 8-6 8H16c-4 0-7-3-6-8z"/><path class="g2" d="M12 30c6-4 12 4 24 0l2 6c0 4-3 6-6 6H16c-4 0-6-3-6-6z"/><path class="g1" d="M16 14h16v4H16zM24 3l1.500 3.500L29 8l-3.500 1.500L24 13l-1.500-3.500L19 8l3.500-1.500zM19 33h2v2h-2zM28 36h2v2h-2z"/>',
 core:'<path class="g3" d="M24 4l16 10v20L24 44 8 34V14z"/><path class="g2" d="M24 10l11 7v14l-11 7-11-7V17z"/><path class="g1" d="M24 10l11 7-11 6-11-6z"/><circle class="g1" cx="24" cy="27" r="4"/>'};
function rlMatIcon(k){const M=RL_MAT[k];return`<svg viewBox="0 0 48 48" class="rl-mi" style="--sc:${M.c}" aria-hidden="true">${RL_MATART[M.t==='part'?'part_'+k:M.t]}</svg>`}
const rlMatFrom=k=>{const M=RL_MAT[k];if(M.t==='part')return'From '+M.from;if(M.t==='core')return'Beat '+RL_NODES.find(n=>n.reg===M.reg&&n.t==='boss').boss[2];
  return(M.t==='wood'?'Chop trees':M.t==='ore'?(k==='obsidian'?'Mine volcanic rocks':`Mine ${M.n.toLowerCase()} rocks`):'Pick bushes and plants')+' in '+RL_REG[M.reg].n};

/* ---------- the workbench ---------- */
// opens on the region the student is in, or the piece already on the bench
function rlBench(){const p=P_(),R=rlUI(),b=p.bench,reg=b?b.reg:rlRegOpen(p,p.pos[0])?p.pos[0]:'g';
  R.modal={t:'craft',reg,s:b?b.s:6,m:b?b.m:RL_SLOTS[6].main[0],q:b?rlBenchQ():null,made:null,note:''};render()}
// the masterwork question, unless the teacher has questions turned off
function rlBenchQ(){if(!rlCfg().mathSkills)return null;const s=S(ui.sId);return genQuestion((C(s.classId)||{level:2}).level)}
const rlSt1=(k,v)=>`${RL_STAT[k].n} +${v}${RL_STAT[k].p?'%':''}`;
function rlBenchHTML(s,p){
  const M=rlUI().modal,set=rlRegSet(M.reg),S1=RL_SETS[set],rec=rlRecipe(M.reg,M.s),nm=`${S1.n} ${RL_SLOTS[M.s].n}`;
  const raw=Object.keys(RL_MAT).filter(k=>rlHasRef(k)&&p.mat[k]>=RL_REFINE);
  const head=`<div class="row" style="justify-content:space-between"><h3>Workbench</h3><button class="btn sm" data-a="rlModalX">Close</button></div>`;
  if(M.made){const g=M.made;return head+`<div class="rl-made"><p class="${M.ok===false?'muted':'good'}">${M.ok==null?'Finished!':M.ok?'Correct! A fine piece of work.':'Not quite, but you still made it.'}</p><div class="rl-madetile">${rlGearTile(g)}</div><span class="rar ${g.r}">${g.r}</span><h3>${esc(nm)}</h3><p><b>${rlSt1(g.m,rlGearVal(g))}</b>${g.sub.map(q=>' · '+rlSt1(q[0],q[1])).join('')}</p><p class="muted">Put it on from a champion’s page.</p><button class="btn pri" data-a="rlBenchMore">Craft something else</button></div>`}
  if(M.q)return head+`<div class="rl-made"><p class="rl-kicker">Masterwork question</p><p class="muted">Your ${esc(nm)} is on the bench. A correct answer makes it rare or better. A wrong one still finishes it.</p><div class="q"><small>${esc(M.q.topic)}</small>${M.q.q}</div><div class="choices">${M.q.choices.map((c,i)=>`<button class="choice${M.pick==null?'':c===M.q.answer?' right':i===M.pick?' wrong':''}" data-a="rlBenchAns" data-v="${i}" ${M.pick==null?'':'disabled'}>${esc(c)}</button>`).join('')}</div></div>`;
  const row=x=>{const h=rlMatHave(p,x.k),ok=h>=x.n,ref=rlHasRef(x.k),r=ref?Math.floor((p.mat[x.k]||0)/RL_REFINE):0;
    return`<div class="rl-need${ok?' ok':''}">${rlMatIcon(x.k,ref)}<div><b>${esc(rlMatName(x.k,ref))}</b><span class="muted">${ok?'Ready':r?`${r} more ready to refine`:esc(rlMatFrom(x.k))}</span></div><b class="num">${h} / ${x.n}</b></div>`};
  const gold=RL_CRAFT_GOLD[M.reg],can=rlCanCraft(p,M.reg,M.s),own=q=>p.gear.filter(g=>g.set===set&&g.s===q).length;
  return head+`<div class="rl-bregs">${RL_BSETS.map(k=>{const r=RL_SETS[k].reg,open=rlRegOpen(p,r);return`<button class="pill" data-a="rlBenchReg" data-v="${r}" aria-pressed="${M.reg===r}" style="--sc:${RL_SETS[k].c}" ${open?'':'disabled'} title="${esc(RL_REG[r].n)}${open?'':' is still sealed'}">${RL_SETS[k].n}${open?'':' 🔒'}</button>`}).join('')}</div>
  <div class="rl-bagline"><span class="muted">Bag <b class="num">${rlBagUsed(p)}</b> of ${RL_BAG}</span><button class="btn sm" data-a="rlRefineAll" ${raw.length?'':'disabled'}>Refine everything (${RL_REFINE} make 1)</button></div>${M.note?`<p class="good">${esc(M.note)}</p>`:''}
  <div class="rl-bench"><div class="rl-bpieces">${RL_BATTLE.map(q=>`<button class="rl-bpiece${M.s===q?' sel':''}" data-a="rlBenchSlot" data-v="${q}" aria-pressed="${M.s===q}"><span class="rl-gtile rl-btile" style="--sc:${S1.c}">${rlGearIcon(q)}${rlCanCraft(p,M.reg,q)?'<i class="rl-gdot"></i>':''}</span><b>${RL_SLOTS[q].n}</b><span class="muted">${own(q)?'Have '+own(q):'None yet'}</span></button>`).join('')}</div>
   <div class="panel stack rl-bdet"><h3>${esc(nm)}</h3>${rec.map(row).join('')}
    <div class="rl-need${p.gold>=gold?' ok':''}"><span class="rl-mi rl-mgold">${RL_ICON.gold}</span><div><b>Gold</b></div><b class="num">${rlNum(p.gold)} / ${rlNum(gold)}</b></div>
    <div><p class="muted">Main stat</p><div class="row">${RL_SLOTS[M.s].main.map(k=>`<button class="pill" data-a="rlBenchMain" data-v="${k}" aria-pressed="${M.m===k}">${rlSt1(k,RL_GSTAT[k].main[0])}</button>`).join('')}</div></div>
    <button class="btn pri" data-a="rlBenchGo" ${can?'':'disabled'}>Craft</button></div>
   <div class="rl-bset">${rlSetBonus(set)}<p class="muted">Good for: ${S1.for}</p></div></div>`}
// everything the student is carrying, in the inventory
function rlMatsHTML(p){const L=[];for(const k in RL_MAT){if(p.ref[k])L.push([k,1,p.ref[k]]);if(p.mat[k])L.push([k,0,p.mat[k]])}
  return`<details class="panel rl-mats"${rlUI().matsOpen?' open':''}><summary data-a="rlMatsOpen"><b>Materials</b> <span class="muted">Bag ${rlBagUsed(p)} of ${RL_BAG}. Craft with them at the workbench in any town.</span></summary><div class="rl-matgrid">${L.map(([k,ref,n])=>`<div class="rl-mat" title="${esc(rlMatFrom(k))}">${rlMatIcon(k,ref)}<b class="num">${n}</b><span>${esc(rlMatName(k,ref))}</span></div>`).join('')||'<p class="muted">Nothing yet. Enemies leave parts, bosses leave cores, and wood, ore and plants come from the lands around you.</p>'}</div></details>`}
// the extra buttons on a battle gear piece
const rlCostText=a=>a.map(x=>`${x.n} ${rlMatName(x.k,rlHasRef(x.k))}`).join(', ');
function rlGearWork(p,g,own){return RL_SETS[g.set].reg&&!own?`<button class="btn" data-a="rlSalvage" data-v="${g.i}">Salvage</button>`:''}
const rlSubRoll=(p,g,i)=>RL_SETS[g.set].reg?`<button class="btn sm" data-a="rlReroll" data-v="${g.i}" data-i="${i}" ${rlCanReroll(p,g)?'':'disabled'} title="Swap for a different bonus. Costs ${esc(rlCostText(rlRerollCost(g)))}">Re-roll</button>`:'';
const _rlCraftModal=rlModal;
rlModal=function(s,p){const M=rlUI().modal;return M&&M.t==='craft'?`<div class="scrim" data-a="rlModalClose"><div class="modal rl-bmodal" role="dialog" aria-modal="true" aria-label="Workbench">${rlBenchHTML(s,p)}</div></div>`:_rlCraftModal(s,p)};
Object.assign(REALM_ACTIONS,{
  rlBench(){rlBench()},
  rlBenchReg(d){const M=rlUI().modal;M.reg=d.v;M.note='';render()},
  rlBenchSlot(d){const M=rlUI().modal;M.s=+d.v;M.m=RL_SLOTS[M.s].main[0];M.note='';render()},
  rlBenchMain(d){rlUI().modal.m=d.v;render()},
  rlRefineAll(){const p=P_(),M=rlUI().modal,out=Object.keys(RL_MAT).map(k=>[k,rlRefine(p,k)]).filter(x=>x[1]);M.note=out.length?'Made '+out.map(([k,n])=>`${n} ${RL_MAT[k].r}`).join(', ')+'.':'';rlSave(ui.sId);render()},
  rlBenchGo(){const p=P_(),M=rlUI().modal;if(!rlCraftStart(p,M.reg,M.s,M.m))return;M.note='';M.pick=null;M.q=rlBenchQ();if(!M.q){M.ok=null;M.made=rlCraftDone(p,true)}rlSave(ui.sId);render()},
  rlBenchAns(d){const p=P_(),M=rlUI().modal;if(M.pick!=null||!p.bench)return;M.pick=+d.v;M.ok=M.q.choices[M.pick]===M.q.answer;p.math.tot++;if(M.ok){p.math.ok++;rlQ(p,'math',{})}
    const made=rlCraftDone(p,M.ok);rlSave(ui.sId);render();setTimeout(()=>{if(rlUI().modal===M){M.made=made;render()}},M.ok?800:1600)},
  rlBenchMore(){const M=rlUI().modal;M.made=null;M.q=null;M.pick=null;render()},
  rlMatsOpen(){const R=rlUI();R.matsOpen=!R.matsOpen},
  rlSalvage(d){const p=P_(),g=p.gear.find(x=>x.i===+d.v);if(!g||rlOwner(p,g.i))return;
    confirmBox(`Salvage this ${RL_SETS[g.set].n} ${RL_SLOTS[g.s].n}?`,`You get back ${rlCostText(rlSalvageGives(g).map(x=>x))}. The piece is gone for good.`,'Salvage',()=>{if(!rlSalvage(p,g))return;rlUI().gsel=null;rlSave(ui.sId);render()})},
  rlReroll(d){const p=P_(),g=p.gear.find(x=>x.i===+d.v),i=+d.i,q=g&&g.sub[i];if(!q||!rlCanReroll(p,g))return;
    confirmBox(`Re-roll ${rlSt1(q[0],q[1])}?`,`It becomes a different, random bonus. This costs ${rlCostText(rlRerollCost(g))}.`,'Re-roll',()=>{if(!rlReroll(p,g,i))return;rlUI().flash=`New bonus: ${rlSt1(g.sub[i][0],g.sub[i][1])}`;rlSave(ui.sId);render()})}
});

/* ---------- gathering in the 3D world (realm-gather.js) ---------- */
// p.cut: trees, rocks and plants that are cut down, id -> when. They grow back 30 minutes later, once out of view.
const RL_REGROW=30*60*1000;
function rlCutClean(p){const now=Date.now();for(const id in p.cut)if(now-p.cut[id]>RL_REGROW||p.cut[id]>now+6e4)delete p.cut[id];return p.cut}
// Bram's old tools, from the miller's side quest, are the axe, pick and basket. Anyone past Greenhollow has them too.
const rlHasTools=p=>!!(rlSt(p).flags.tools||p.clr.g8);
const _rlDataG=rl3dData;
rl3dData=function(){const d=_rlDataG(),p=P_(),reg={},names={};for(const r in RL_REG)reg[r]={wood:rlRegMat(r,'wood'),plant:rlRegMat(r,'plant')};for(const k in RL_MAT)names[k]=RL_MAT[k].n;
  d.gather={cut:{...rlCutClean(p)},used:rlBagUsed(p),bag:RL_BAG,tools:rlHasTools(p),reg,names};return d};
const _rlBridgeG=rl3dBridge;
rl3dBridge=function(){_rlBridgeG();Object.assign(window.__rlWorld,{
  // hands over raw materials and says how many fit. The world saves with gathered() when the student stops
  gather(k,n){const p=P_(),got=p&&RL_MAT[k]&&rlHasRef(k)?rlGather(p,k,Math.max(0,Math.min(5,n|0))):0;return{n:got,have:p?p.mat[k]||0:0,used:p?rlBagUsed(p):0}},
  gathered(id){const p=P_();if(!p)return;if(id)rlCutClean(p)[id]=Date.now();rlSave(ui.sId)},
  bench(){rlBench()}})};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rl-mi{width:36px;height:36px;flex:none;display:block}.rl-mi .g1{fill:color-mix(in srgb,var(--sc) 62%,#fff)}.rl-mi .g2{fill:var(--sc)}.rl-mi .g3{fill:color-mix(in srgb,var(--sc) 62%,#120d1c)}.rl-mi .g4{fill:#4c4957}.rl-mi .g5{fill:#6d6a7a}
.rl-mgold{display:grid;place-items:center}
.modal.rl-bmodal{width:min(1000px,100%);display:flex;flex-direction:column;gap:12px}
body:has(.rl-bmodal) .rl3d-wrap{visibility:hidden}
.rl-bregs{display:flex;flex-wrap:wrap;gap:6px}.rl-bregs .pill[aria-pressed=true]{background:var(--sc);color:#14101c;border-color:var(--sc)}
.rl-bagline{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.rl-bench{display:grid;grid-template-columns:210px minmax(0,1fr) 230px;gap:14px;align-items:start}
.rl-bpieces{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rl-bpiece{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:12px;border:2px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:inherit;font-size:13px;line-height:1.2}
.rl-bpiece:hover{border-color:rgba(255,255,255,.3)}.rl-bpiece.sel{border-color:#ffd60a;background:rgba(255,214,10,.08)}
.rl-btile{width:60px;border-color:var(--sc);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--sc) 38%,#1a1626),#15111f)}
.rl-need{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.04);border-left:3px solid #ff6b81}.rl-need.ok{border-left-color:#38d39f}
.rl-need>div{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}.rl-need .muted{font-size:13px}.rl-need .num{white-space:nowrap}.rl-need.ok>.num{color:#5fe0b0}
.rl-made{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:8px 0}.rl-made .q{font-size:26px;font-weight:700}.rl-made .q small{display:block;font-size:13px;color:var(--muted);font-weight:500}.rl-made .choices{width:min(560px,100%)}
.rl-madetile{width:120px}.rl-madetile .rl-gtile{width:100%}
.rl-mats{margin-bottom:12px}.rl-mats summary{cursor:pointer}.rl-matgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:10px}
.rl-mat{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:8px 4px;border-radius:10px;background:rgba(255,255,255,.04);font-size:13px;line-height:1.2}
.rl-ritem .rl-mi{margin:0 auto}
.rl-sub{display:flex;justify-content:space-between;align-items:center;gap:8px}
@media(max-width:900px){.rl-bench{grid-template-columns:minmax(0,1fr)}.rl-bpieces{grid-template-columns:repeat(3,1fr)}}
@media(max-width:600px){.rl-bregs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;flex:none}.rl-bregs .pill{flex:none}}
`;document.head.appendChild(st)})();
