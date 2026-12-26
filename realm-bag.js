/* ============================================================
   THE INVENTORY AND THE TRACKER.
   The inventory (I) has three pages: materials, one row for each region; gear; and quest items.
   The tracker sits in the world's top right corner. It lists only what the pinned piece needs (p.pin),
   or, with nothing pinned, what was picked up a moment ago. The menus are in realm-menu.js.
   ============================================================ */
// pictures in art/items of single story items. Every land has its own key, every lost chapter its own page; the list itself is RL_STORYITEMS in realm-story.js
const RL_STORYPIC={axe:'axe',tools:'tools',hammer:'hammer',bell:'bell',lens:'lens',lantern:'lantern',ember:'ember',
  key:'key-g',key2:'key-e',key3:'key-t',key4:'key-l',key5:'key-d',key6:'key-s',key7:'key-a',...Object.fromEntries([1,2,3,4,5,6,7].map(n=>['ch'+n,'ch'+n]))};
const RL_REGMATS=reg=>[['wood'],['ore'],['plant'],['core']].map(([t])=>Object.keys(RL_MAT).filter(k=>RL_MAT[k].reg===reg&&RL_MAT[k].t===t));
// what a material is for
function rlMatUse(k){const M=RL_MAT[k];if(M.t==='core')return`Raises ${RL_SETS[rlRegSet(M.reg)].n} gear to epic and legendary.`;
  if(M.t==='shard')return'Makes protection stones at the workbench in a smithy.';if(M.t==='made')return'Protects a gear upgrade: a failure never drops a level.';
  if(M.t==='part')return'Used in '+Object.keys(RL_REGPART).filter(r=>RL_REGPART[r].includes(k)).map(r=>RL_SETS[rlRegSet(r)].n).join(', ')+' gear, jewelry and belts'+(k==='stone'?', and in protection stones.':'.');
  const L=RL_BATTLE.filter(s=>rlRecipe(M.reg,s).some(x=>x.k===k)).map(s=>RL_SLOTS[s].n.toLowerCase());return`Makes ${RL_SETS[rlRegSet(M.reg)].n} ${L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0]}${M.t==='wood'?'':', and '+Object.keys(RL_JEWEL).filter(j=>RL_JEWEL[j]===M.reg).map(j=>RL_SETS[j].n).join(' and ')+' jewelry'}.`}
function rlBagMats(p){
  const R=rlUI(),sel=R.msel&&RL_MAT[R.msel]?R.msel:null,cell=k=>{const n=rlMatHave(p,k);return`<button class="rlb-c${n?'':' z'}${RL_MAT[k].t==='core'?' bm':''}" style="--sc:${RL_MAT[k].c}" data-a="rlMatSel" data-v="${k}" aria-pressed="${sel===k}">${rlMatIcon(k)}<span><b class="num">${n}</b>${esc(RL_MAT[k].n)}</span></button>`};
  // a sealed land gets one line together with the others, unless something from there is in the bag already
  const shut=Object.keys(RL_REG).filter(r=>rlRegSet(r)&&!rlRegOpen(p,r)&&!RL_REGMATS(r).flat().some(k=>rlMatHave(p,k)));
  return`<div class="rlb-info">${sel?`${rlMatIcon(sel)}<div><b>${esc(RL_MAT[sel].n)}</b><span>${esc(rlMatUse(sel))}</span></div>${rlCanSeek(p,sel)?`<button class="btn sm rl-find" data-a="rlSeek" data-v="${sel}" data-w="${rlMatHave(p,sel)+(RL_MAT[sel].t==='core'?1:10)}">${RL_ARROW}${esc(rlMatFrom(sel))}</button>`:`<span class="muted">${esc(rlMatFrom(sel))}</span>`}`:`<div><b>Bag ${rlBagUsed(p)}/${RL_BAG}</b><span>Empty it at any workbench. Tap a material to find it.</span></div>`}</div>
  <div class="rlb-g"><i class="rlb-h">Region</i><i class="rlb-h">Wood</i><i class="rlb-h">Metal</i><i class="rlb-h">Plant</i><i class="rlb-h">Boss material</i>${Object.keys(RL_REG).filter(r=>rlRegSet(r)&&!shut.includes(r)).map(r=>{const S1=RL_SETS[rlRegSet(r)],open=rlRegOpen(p,r);return`<div class="rlb-r" style="--sc:${S1.c}"><b>${esc(RL_REG[r].n)}</b><span class="muted">${open?S1.n+' set':'Sealed'}</span></div>${RL_REGMATS(r).map(L=>`<div class="rlb-cell">${L.map(cell).join('')}</div>`).join('')}`}).join('')}</div>${shut.length?`<p class="rlb-shut"><b>🔒 ${rlPlural(shut.length,'land')} still sealed</b> ${shut.map(r=>esc(RL_REG[r].n)).join(', ')}</p>`:''}
  <div class="rlb-g parts"><div class="rlb-r" style="--sc:#8a86a0"><b>From enemies</b><span class="muted">For every set</span></div>${Object.keys(RL_MAT).filter(k=>RL_MAT[k].t==='part').map(k=>`<div class="rlb-cell">${cell(k)}</div>`).join('')}</div>
  <div class="rlb-g parts"><div class="rlb-r" style="--sc:${RL_MAT.shard.c}"><b>Rare</b><span class="muted">From crystals</span></div><div class="rlb-cell">${cell('shard')}</div><div class="rlb-cell">${cell('pstone')}</div></div>`}
// where every starter piece comes from, and which ones the student has
function rlSetsView(p){const R=rlUI(),here=rlRegOpen(p,p.pos[0])?p.pos[0]:'g',reg=R.sreg||here,k=rlFindSet(reg),S1=RL_SETS[k],Q=RL_QUESTS.filter(q=>q.rw.find&&q.rw.find[0]===reg),st=[...new Set(p.gear.filter(g=>g.set===k).map(g=>rlType(g.s)))];
  const from=t=>[...Object.keys(S1.drop).filter(m=>S1.drop[m].includes(t)).map(m=>RL_MON[m].n),...Q.filter(q=>q.rw.find[1]===t).map(q=>`quest “${q.n}”`)];
  return`<div class="rlb-sets"><div class="rl-bregs">${RL_FSETS.map(f=>{const r=RL_SETS[f].find;return`<button class="pill" data-a="rlSetReg" data-v="${r}" aria-pressed="${r===reg}" style="--sc:${RL_SETS[f].c}">${RL_SETS[f].n}${rlRegOpen(p,r)?'':' 🔒'}</button>`}).join('')}</div>
  <p><b>${st.length}/10 from ${esc(RL_REG[reg].n)}</b></p>
  <div class="rlb-sg">${RL_FTYPES.map(t=>{const has=st.includes(t);return`<div class="rlb-sp${has?' has':''}" style="--sc:${S1.c}"><span class="rl-gtile rl-btile">${rlGearIcon(t,k)}</span><div><b>${esc(S1.names[t])}</b><span class="muted">${esc(from(t).join(', '))}</span></div>${has?'<i class="good" aria-label="You have it">✓</i>':''}</div>`}).join('')}</div>
  <div class="rlb-sb">${rlSetBonus(k)}</div></div>`}
// every tome the student has, and who it is for
const rlTomesOwned=p=>(p.tomes||0)+[1,2,3,4,5].reduce((a,r)=>a+rlSktHave(p,r),0);
function rlTomesView(p){const row=(k,n,t,d)=>`<div class="panel${n?'':' z'}">${rlItemPic(k)}<b>${t} <span class="num">×${rlNum(n)}</span></b><p class="muted">${d}</p></div>`;
  return`<div class="rlb-info"><div><b>Use them on a champion’s page</b><span>${RL_BINDN} Skill Tomes make 1 of the next color at a workbench.</span></div><button class="btn sm" data-a="rlMenu" data-v="heroes">Champions</button></div>
  <div class="rlb-items">${row('tome',p.tomes||0,'Experience Tome',`${rlNum(RL_TOME)} XP for one champion`)}${[1,2,3,4,5].map(r=>row('skt'+r,rlSktHave(p,r),RL_SKTN[r]+' Skill Tome',`+10% on a skill of ${/^[aeiou]/.test(RL_SKTFOR[r])?'an':'a'} ${RL_SKTFOR[r]} champion`)).join('')}</div>`}
function rlBagView(s,p){const R=rlUI(),t=R.btab||'mats',f=rlSt(p).flags,items=RL_STORYITEMS.filter(x=>f[x[0]]);
  return`<div class="rlb-tabs" role="group" aria-label="Inventory pages">${[['mats','Materials'],['gear',`Gear <span class="num">${p.gear.length}</span>`],['sets','Starter sets'],['meals','Meals'],['tomes',`Tomes <span class="num">${rlTomesOwned(p)}</span>`],['items','Quest items']].map(([k,n])=>`<button class="pill" data-a="rlBagTab" data-v="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div>
  ${t==='gear'?rlGearView(s,p):t==='sets'?rlSetsView(p):t==='meals'?rlMealsView(p):t==='tomes'?rlTomesView(p):t==='items'?rlStorySort(items).map(([n,L])=>`<h3 class="rlb-kind">${n}</h3><div class="rlb-items">${L.map(x=>`<div class="panel">${rlStoryPic(x[0])}<b>${esc(x[1])}</b><p class="muted">${esc(x[2])}</p></div>`).join('')}</div>`).join('')||'<p class="muted">Nothing yet.</p>':rlBagMats(p)}`}
Object.assign(RL_MENUS.bag,{view:rlBagView,sub:(s,p)=>`Bag ${rlBagUsed(p)} of ${RL_BAG}, ${rlPlural(p.gear.length,'gear piece')}`});

/* ---------- the tracker ---------- */
let rlGot=null;
// called as things are picked up: with nothing pinned, the tracker shows them for a few seconds
function rlTrackGot(k,n){const t=Date.now();rlGot=rlGot&&rlGot.k===k&&t-rlGot.at<12000?{k,n:rlGot.n+n,at:t}:{k,n,at:t};rlHudSync();setTimeout(rlHudSync,7100)}
function rlTrackHTML(p){
  const bag=`<div class="rlt-f"><span>Bag <b class="num">${rlBagUsed(p)}</b> of ${RL_BAG}</span></div>`;
  if(!p.pin){const g=rlGot;return g&&Date.now()-g.at<7000?`<div class="rlt got">${rlTrackLine(p,{k:g.k},'+'+g.n)}${bag}</div>`:''}
  const{reg,s}=p.pin,need=rlRecipe(reg,s),gold=RL_CRAFT_GOLD[reg],mats=rlCanPay(p,need),set=rlMakeSet(p.pin),S1=RL_SETS[set];
  return`<div class="rlt${mats?' ready':''}" style="--sc:${S1.c}"><div class="rlt-h"><span class="rl-gtile">${rlGearIcon(s,set)}</span><b>${esc(rlPieceName(set,s))}</b><button data-a="rlPin" data-v="${reg}${s}${p.pin.set||''}" title="Stop tracking" aria-label="Stop tracking">✕</button></div>
  ${need.map(x=>rlTrackLine(p,x)).join('')}${mats?`<p class="rlt-go">${p.gold<gold?`${rlNum(gold-p.gold)} more gold`:'Ready! Go to a workbench'}</p>`:bag}</div>`}
function rlTrackLine(p,x,plus){const M=RL_ANY[x.k]||RL_MAT[x.k],h=rlMatHave(p,x.k),ok=x.n&&h>=x.n;return`<div class="rlt-l${ok?' ok':''}" style="--sc:${M.c}" title="${esc(M.n)}">${rlMatIcon(x.k)}<span class="rlt-n">${esc(M.n)}${x.n?`<i><u style="width:${Math.min(100,h/x.n*100)}%"></u></i>`:''}</span><b class="num">${plus?`<em>${plus}</em> ${h}`:ok?`✓ ${x.n}`:`${h} / ${x.n}`}</b></div>`}
Object.assign(REALM_ACTIONS,{
  rlSetReg(d){rlUI().sreg=d.v;render()},
  rlBagTab(d){rlUI().btab=d.v;render()},
  rlMatSel(d){const R=rlUI();R.msel=R.msel===d.v?null:d.v;render()}
});

(function(){const st=document.createElement('style');st.textContent=`
.rlb-sets{display:flex;flex-direction:column;gap:12px}.rlb-sets p{margin:0}.rlb-sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.rlb-sp{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}.rlb-sp>div{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.3}.rlb-sp .muted{font-size:13px}.rlb-sp .rl-gtile{width:50px;flex:none}.rlb-sp:not(.has) .rl-gtile{opacity:.55}.rlb-sp.has{border-color:color-mix(in srgb,var(--sc) 60%,transparent)}.rlb-sb{max-width:340px}
.rlb-tabs{display:flex;gap:8px;flex-wrap:wrap}.rlb-tabs .pill{padding:9px 16px;font-size:15px}.rlb-tabs .pill[aria-pressed=true]{background:#ffd23f;color:#1c1604;border-color:#ffd23f}
.rlb-info,.rlb-g,.rlb-tabs{flex:none}.rlb-info{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 14px;border-radius:12px;background:rgba(255,255,255,.05);box-sizing:border-box}.rlb-info>div{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;line-height:1.3}.rlb-info>div span{color:#c9c6d8;font-size:14px}.rlb-info>.num{font-size:14px;text-align:right}
.rlb-g{display:grid;grid-template-columns:170px repeat(4,minmax(0,1fr));gap:7px 8px}.rlb-g.parts{padding-top:12px;border-top:1px solid rgba(255,255,255,.12)}
.rlb-h{font-style:normal;font-size:13px;color:#a9a5bd;padding-left:6px}.rlb-r{display:flex;flex-direction:column;justify-content:center;border-left:5px solid var(--sc);padding-left:10px;line-height:1.25}.rlb-r .muted{font-size:13px}
.rlb-cell{display:flex;gap:6px;min-width:0}.rlb-cell>:not(:only-child){padding-left:6px;padding-right:4px;gap:5px;flex:1 1 auto}.rlb-shut{margin:0;padding:10px 14px;border-radius:10px;background:rgba(255,255,255,.04);color:#c9c6d8;font-size:14px;line-height:1.4}.rlb-shut b{color:#fff;margin-right:6px}
.rlb-c{flex:1;min-width:0;display:flex;align-items:center;gap:9px;min-height:54px;padding:6px 10px;border-radius:10px;border:1.5px solid transparent;background:rgba(255,255,255,.05);color:#fff;font:inherit;text-align:left;cursor:pointer}.rlb-c>span{display:flex;flex-direction:column;font-size:14px;line-height:1.2;color:#d5d2e2;min-width:0}.rlb-c b{font-size:18px;color:#fff}
.rlb-c.z .rl-mi{opacity:.55}.rlb-c.z>span,.rlb-c.z b{color:#aaa6bd}.rlb-c.bm{border-color:color-mix(in srgb,var(--sc) 55%,transparent)}.rlb-c:hover{border-color:rgba(255,255,255,.35)}.rlb-c[aria-pressed=true]{border-color:#ffd23f;background:rgba(255,210,63,.1)}
.rlb-kind{margin:22px 0 10px}.rlb-kind:first-of-type{margin-top:8px}.rlb-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.rlb-items .panel{display:flex;flex-direction:column;align-items:center;gap:4px;padding:20px 16px;text-align:center}.rlb-items img{width:112px;height:112px;object-fit:contain;margin-bottom:8px}.rlb-items .rlm-i{width:64px;height:64px;margin:24px 24px 32px;color:#ffd23f}.rlb-items .z{opacity:.55}.rlb-items b{font-size:18px}.rlb-items p{margin:0}@media(max-width:560px),(max-height:500px){.rlb-items .panel{display:grid;grid-template-columns:64px minmax(0,1fr);gap:0 12px;padding:10px 14px;text-align:left;align-items:center}.rlb-items img{width:64px;height:64px;grid-row:1/3;margin:0}.rlb-items .rlm-i{width:40px;height:40px;grid-row:1/3;margin:12px}.rlb-items b{align-self:end}.rlb-items p{align-self:start}}
.rlt{width:256px;max-width:100%;box-sizing:border-box;padding:10px 12px;border-radius:14px;background:rgba(18,16,30,.86);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:14px}.rlt.ready{border-color:#38d39f}
.rlt-fur .furpic{display:block;width:34px;height:34px}
.rlt-h{display:flex;align-items:center;gap:8px;margin-bottom:4px}.rlt-h b{flex:1;font-size:15px}.rlt-h .rl-gtile{width:28px;border-radius:8px;border-width:1px}.rlt-h button{border:0;background:none;color:#a9a5bd;font-size:14px;cursor:pointer;padding:6px}.rlt-h button:hover{color:#fff}
.rlt-l{display:grid;grid-template-columns:26px 1fr auto;gap:9px;align-items:center;padding:3px 0}.rlt-l .rl-mi{width:26px;height:26px}.rlt-n{line-height:1.2}.rlt-n i{display:block;height:5px;margin-top:3px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}.rlt-n u{display:block;height:100%;background:var(--sc)}.rlt-l.ok b{color:#5fe0b0}.rlt-l.ok u{background:#38d39f}.rlt em{font-style:normal;color:#5fe0b0;margin-right:5px}
.rlt-f{margin-top:5px;padding-top:6px;border-top:1px solid rgba(255,255,255,.12);color:#c9c6d8;font-size:13px}.rlt-go{margin:6px 0 0;color:#5fe0b0;font-weight:700}
.rlt.got{animation:rltGot 7s forwards}@keyframes rltGot{0%{opacity:0}4%,85%{opacity:1}100%{opacity:0}}
@media(max-width:800px){.rlb-g{grid-template-columns:repeat(4,minmax(0,1fr))}.rlb-h{display:none}.rlb-r{grid-column:1/-1;margin-top:6px}.rlb-c{flex-direction:column;text-align:center;gap:4px;padding:6px 3px}.rlb-c>span{align-items:center;font-size:12px}.rlb-info{flex-wrap:wrap}.rlb-info>div{flex:1 1 200px}.rlb-info>.num{flex:1 1 100%;text-align:left}}
@media(max-width:700px){.rlt{width:auto;padding:6px 9px}.rlt-n,.rlt-h b,.rlt-h .rl-gtile,.rlt-f{display:none}.rlt-l{grid-template-columns:22px auto;gap:6px}.rlt-l .rl-mi{width:22px;height:22px}.rlt-h{justify-content:flex-end;margin:0}.rlt-go{font-size:12px;max-width:120px}}
`;document.head.appendChild(st)})();
