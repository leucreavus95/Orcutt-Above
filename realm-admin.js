"use strict";
/* ================================================================
   ADMIN MODE, for the test accounts only (Albert, Dec 25, 2026)
   Mr. A Test Account can give itself anything in the Realm and take it away again, without a reload, to try things out.
   The switch is in the Admin window (game menu, or K). It is kept in the save as p.adm. rlAdOn() in realm-core.js says whether it is on,
   and is never true for another account, whatever their save says.
   While it is on:
     - Champions: a tap on a missing champion gets it, and a champion's page has buttons for level, stage and Skill Tomes
     - a piece of gear: its level, and Take away
     - the workbench: materials and gold
     - the Admin window: everything else
   Every button changes the save on this page like playing does, so it is stored the same way and the world shows it at once (adDone).
   ================================================================ */
// stones: every color
const AD_STEP={gold:100000,stones:10,energy:10,tomes:10,skt:10,mat:50,meal:5},AD_ALL={gold:1000000,stones:100,energy:100,tomes:100,skt:100,mat:500,meal:20},AD_MOST=999999999;
const adDone=()=>{rlSave(ui.sId);rl3dPush();render()};
const adNum=v=>rlClamp(Math.floor(+String(v).replace(/[^\d.-]/g,''))||0,0,AD_MOST);
const adMounts=()=>({...RL_MOUNTS,...RL_SEASONMOUNTS});

/* ---------- things that are counted ---------- */
// a key is 'gold', 'stones' (white; the other colors by their keys in RL_STONES), 'energy', 'tomes', 'skt:3' (a Skill Tome's color), 'mat:copper' or 'meal:g'
function adHave(p,key){const[k,x]=key.split(':');return k==='skt'?rlSktHave(p,x):k==='mat'?rlMatHave(p,x):k==='meal'?rlMeals(p)[x]||0:p[k]||0}
function adPut(p,key,n){const[k,x]=key.split(':');n=adNum(n);
  if(k==='skt')(p.skt=p.skt||{})[x]=n;
  else if(k==='mat'){const raw=rlRaw(x);delete p.mat[x];delete p.store[x];if(n)(raw?p.store:p.mat)[x]=n}   // the benches keep wood, ore and plants, so the bag stays empty
  else if(k==='meal')rlMeals(p)[x]=n;
  else{p[k]=n;if(k==='energy')p.eT=Date.now()}}
const adMatKeys=()=>Object.keys(RL_MAT).map(k=>'mat:'+k),adMealKeys=()=>Object.keys(RL_MEAL).map(k=>'meal:'+k),adSktKeys=()=>[1,2,3,4,5].map(r=>'skt:'+r),
  adItemKeys=()=>['gold',...Object.keys(RL_STONES).filter(rlStoneOn),...rlCfg().energy?['energy']:[],'tomes',...adSktKeys()];
const adPlenty=(p,keys)=>keys.forEach(k=>adPut(p,k,Math.max(adHave(p,k),AD_ALL[k.split(':')[0]]||AD_ALL.stones)));

/* ---------- champions, gear, mounts, places ---------- */
function adMax(p,id){const h=p.heroes[id];h.lv=rlMaxLv(id);h.xp=0;h.st=RL_STAGES;h.sk=h.sk.map((v,i)=>rlSkMax(id,i))}
function adFirst(p,id){Object.assign(p.heroes[id],{lv:1,xp:0,st:1,sk:[1,1,1]})}
// what the champion wore goes back to the bag by itself: a piece belongs to whoever has it in h.g
function adDrop(p,id){delete p.heroes[id];p.team=p.team.filter(x=>x!==id);p.slots=null}
function adGearOut(p,keep){const ids=new Set(p.gear.filter(g=>!keep(g)).map(g=>g.i));p.gear=p.gear.filter(g=>!ids.has(g.i));for(const id in p.heroes)p.heroes[id].g=p.heroes[id].g.map(i=>ids.has(i)?0:i)}
// a level up or down, with the bonus stats of +3, +6 and +9 as in an upgrade
function adGearLv(p,g,to){to=rlClamp(to,0,rlGearMax(g));rlUpFree(p,g,to);while(g.lv>to){if(g.lv%3===0)rlUpLose(g);g.lv--}}
// every piece of a set once, as it is worn: battle sets have 6, starter sets 12, labyrinth sets 6
function adGearSet(p,set,r,lv){const S=RL_SETS[set],slots=S.reg?RL_BATTLE:S.find?[...RL_BATTLE,...RL_TRINKET]:RL_TRINKET;for(const slot of slots)adGearLv(p,rlGearNew(p,{set,slot,r}),lv)}
function adMountOut(p,k){p.mounts=rlMounts(p).filter(x=>x!==k);if(p.mount===k)p.mount=p.mounts[0]||null}
const adTowns=()=>RL_NODES.filter(n=>n.t==='town').map(n=>n.id),adBosses=()=>RL_NODES.filter(n=>n.t==='boss');

/* ---------- the window ---------- */
const adBtn=(a,v,t,o={})=>`<button class="btn sm${o.c?' '+o.c:''}" data-a="${a}" data-v="${v}"${o.n==null?'':` data-n="${o.n}"`}${o.off?' disabled':''}${o.l?` aria-label="${esc(o.l)}"`:''}>${t}</button>`;
// one thing with its number: less, the number itself (it can be typed), more
function adCount(p,key,icon,name){const s=AD_STEP[key.split(':')[0]]||AD_STEP.stones,n=adHave(p,key);
  return`<div class="ad-c${n?'':' z'}"><i class="ad-i">${icon}</i><span>${esc(name)}</span><div>${adBtn('rlAdAdd',key,'−',{n:-s,off:!n,l:`${rlNum(s)} less: ${name}`})}<input type="text" inputmode="numeric" value="${n}" data-c="rlAdSet" data-v="${key}" aria-label="${esc(name)}">${adBtn('rlAdAdd',key,'+',{n:s,l:`${rlNum(s)} more: ${name}`})}</div></div>`}
const adSec=(t,btns,body)=>`<section class="ad-s"><div class="spread"><h3>${t}</h3><div class="row">${btns}</div></div>${body}</section>`;
const adBoth=k=>adBtn('rlAdFill',k,'Give all')+adBtn('rlAdClear',k,'Take all');
function rlAdminView(s,p){const on=rlAdOn(),R=rlUI(),G=R.adg=R.adg||{set:'thornwood',r:'legendary',lv:0},M=adMounts(),own=Object.keys(p.heroes).length;
  const sw=`<div class="ad-top"><button class="ad-sw" role="switch" aria-checked="${on}" data-a="rlAdSwitch"><i></i><b>Admin mode ${on?'on':'off'}</b></button>${on?`<div class="row">${adBtn('rlAdAll',1,'Give everything',{c:'pri'})}${adBtn('rlAdAll',0,'Take everything away',{c:'danger'})}</div>`:'<span class="muted">Only this test account can turn it on.</span>'}</div>`;
  if(!on)return sw;
  const coin=k=>`<span class="ad-r">${RL_ICON[k]}</span>`,sel=(k,L)=>`<select data-c="rlAdGear" data-k="${k}" aria-label="${{set:'Set',r:'Rarity',lv:'Level'}[k]}">${L}</select>`,opt=(v,t,x)=>`<option value="${v}"${v===x?' selected':''}>${t}</option>`;
  return sw+adSec('Gold, summon stones and tomes',adBoth('item'),`<div class="ad-g">${adCount(p,'gold',coin('gold'),'Gold')}${Object.keys(RL_STONES).filter(rlStoneOn).map(k=>adCount(p,k,coin(k),RL_STONES[k].c+' summon stones')).join('')}${rlCfg().energy?adCount(p,'energy',coin('energy'),'Energy'):''}${adCount(p,'tomes',rlItemPic('tome'),'Experience Tomes')}${[1,2,3,4,5].map(r=>adCount(p,'skt:'+r,rlItemPic('skt'+r),RL_SKTN[r]+' Skill Tomes')).join('')}</div>`)
  +adSec(`Champions <span class="num muted">${own}/${RL_HEROES.length}</span>`,`<button class="btn sm" data-a="rlMenu" data-v="heroes">Pick one by one</button>`,`<div class="row">${adHeroBtns(p)}</div>`)
  +adSec('Mounts',adBoth('mount'),`<div class="ad-g">${Object.entries(M).map(([k,m])=>{const got=rlMounts(p).includes(k);return`<div class="ad-c${got?'':' z'}"><i class="ad-i"><img src="models/realm/ride-${k}.webp" alt=""></i><span>${esc(m.n)}</span><div>${got?`${p.mount===k?'<b class="good">✓ Riding</b>':adBtn('rlMountUse',k,'Ride')}${adBtn('rlAdMount',k,'Take')}`:adBtn('rlAdMount',k,'Give')}</div></div>`}).join('')}</div>`)
  +adSec(`Gear <span class="num muted">${p.gear.length}</span>`,adBtn('rlAdGearOut','spare','Take spare gear')+adBtn('rlAdGearOut','all','Take all'),`<div class="row ad-gear">${sel('set',[['Crafted sets',RL_BSETS],['Starter sets',RL_FSETS],['Labyrinth trinkets',RL_TSETS]].map(([t,a])=>`<optgroup label="${t}">${a.map(k=>opt(k,RL_SETS[k].n,G.set)).join('')}</optgroup>`).join(''))}${sel('r',RL_GRAR.map(r=>opt(r,r,G.r)).join(''))}${sel('lv',Array.from({length:RL_UPMAX+1},(_,i)=>opt(i,'+'+i,G.lv)).join(''))}${adBtn('rlAdGearGet','','Give the whole set',{c:'pri'})}</div>`)
  +adSec('Materials',adBoth('mat'),`<div class="ad-g">${Object.keys(RL_MAT).map(k=>adCount(p,'mat:'+k,rlMatIcon(k),RL_MAT[k].n)).join('')}</div>`)
  +adSec('Meals',adBoth('meal'),`<div class="ad-g">${Object.keys(RL_MEAL).map(k=>adCount(p,'meal:'+k,rlMealIcon(k),RL_MEAL[k].n)).join('')}</div>`)
  +adSec('Lands and bosses',adBtn('rlAdTowns',1,'Open every village')+adBtn('rlAdTowns',0,'Close them'),`<p class="muted">A beaten boss opens the next lands and its mount at the merchant.</p><div class="row">${adBosses().map(n=>`<button class="pill" data-a="rlAdBoss" data-v="${n.id}" aria-pressed="${!!p.clr[n.id]}">${p.clr[n.id]?'✓ ':''}${esc(n.boss[2])}</button>`).join('')}</div>`)}

/* ---------- on the pages themselves ---------- */
const adRow=(h,c='')=>`<div class="ad-row${c?' '+c:''}" role="group" aria-label="Admin"><b>Admin</b>${h}</div>`;
const adHeroBtns=p=>{const n=Object.keys(p.heroes).length;return adBtn('rlAdHeroes','get','Get all',{off:n>=RL_HEROES.length})+adBtn('rlAdHeroes','max','Max all',{off:!n})+adBtn('rlAdHeroes','first','All to level 1',{off:!n})+adBtn('rlAdHeroes','out','Take all away',{off:!n})};
// the Champions page
const rlAdHeroes=p=>adRow('<span>Tap a missing champion to get it.</span>'+adHeroBtns(p));
// one champion: level, stage, away. The Skill Tomes are beside each skill (rlSktStars)
function rlAdHero(p,id){const h=p.heroes[id],mx=rlMaxLv(id),lv=(n,t)=>adBtn('rlAdLv',id,t,{n,off:n<0?h.lv<=1:h.lv>=mx,l:`Level ${t}`});
  return adRow(`<span>Level</span>${lv(-99,'1')}${lv(-10,'−10')}${lv(-1,'−1')}${lv(1,'+1')}${lv(10,'+10')}${lv(99,String(mx))}<span>Stage</span>${[1,2,3].map(i=>`<button class="btn sm" data-a="rlAdStage" data-v="${id}" data-n="${i}" aria-pressed="${h.st===i}">${i}</button>`).join('')}${adBtn('rlAdMax',id,'Max everything')}${adBtn('rlAdHeroOut',id,'Take away',{c:'danger'})}`)}
// a skill's two buttons, in place of the one that uses a tome
const rlAdSkill=(id,i,v)=>adBtn('rlAdSk',id+':'+i,'−10%',{n:-1,off:v<1})+adBtn('rlAdSk',id+':'+i,'+10%',{n:1,off:v>=RL_SKT});
// a piece of gear
const rlAdGear=g=>adRow(adBtn('rlAdGLv',g.i,'+0',{n:-99,off:!g.lv})+adBtn('rlAdGLv',g.i,'−1',{n:-1,off:!g.lv})+adBtn('rlAdGLv',g.i,'+1',{n:1,off:g.lv>=rlGearMax(g)})+adBtn('rlAdGLv',g.i,'+'+rlGearMax(g),{n:99,off:g.lv>=rlGearMax(g)})+adBtn('rlAdGOut',g.i,'Take away',{c:'danger'}));
// the workbench. A sealed land can't be crafted in, so its button opens the lands
function rlAdBench(p){const M=rlUI().modal,shut=['craft','jewel'].includes(M.tab)&&!rlRegOpen(p,M.reg);
  return adRow((shut?adBtn('rlAdTowns',1,'Open every land',{c:'pri'}):'')+adBtn('rlAdBenchAdd',1,'+100 of every material')+adBtn('rlAdAdd','gold','+100,000 gold',{n:AD_STEP.gold})+adBtn('rlAdBenchAdd',0,'Take all materials'))}

RL_MENUS.admin={n:'Admin',k:'KeyK',only:()=>rlTestAccount(ui.sId),i:'<path d="M14.500 6.500a4.200 4.200 0 0 0-5.700 5L3 17.300V21h3.700l5.800-5.800a4.200 4.200 0 0 0 5-5.700l-2.700 2.700-2.500-.500-.500-2.500z"/>',
  view:rlAdminView,sub:()=>rlAdOn()?'On':'Off'};
// nothing here answers unless the mode is on
const adOnly=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,function(...a){const p=P_();if(p&&rlAdOn())f(p,...a)}]));
Object.assign(REALM_ACTIONS,{rlAdSwitch(){const p=P_();if(!p||!rlTestAccount(ui.sId))return;if(p.adm)delete p.adm;else p.adm=1;adDone()}},adOnly({
  rlAdAdd(p,d){adPut(p,d.v,adHave(p,d.v)+ +d.n);adDone()},
  rlAdFill(p,d){if(d.v==='mount'){p.mounts=Object.keys(adMounts());p.mount=p.mount||p.mounts[0]}else adPlenty(p,{item:adItemKeys,mat:adMatKeys,meal:adMealKeys}[d.v]());adDone()},
  rlAdClear(p,d){if(d.v==='mount'){p.mounts=[];p.mount=null}else({item:adItemKeys,mat:adMatKeys,meal:adMealKeys})[d.v]().forEach(k=>adPut(p,k,0));adDone()},
  rlAdAll(p,d){if(+d.v){for(const h of RL_HEROES){rlAddHero(p,h.id);adMax(p,h.id)}adPlenty(p,[...adItemKeys(),...adMatKeys(),...adMealKeys()]);p.mounts=Object.keys(adMounts());p.mount=p.mount||p.mounts[0];return adDone()}
    confirmBox('Take everything away?','All champions, gear, mounts, materials, meals, tomes, gold and summon stones of this test account go. The story and the lands stay as they are.','Take away',()=>{const p=P_();if(!p||!rlAdOn())return;
      Object.keys(p.heroes).forEach(id=>adDrop(p,id));p.gear=[];p.mounts=[];p.mount=null;[...adItemKeys(),...adMatKeys(),...adMealKeys()].forEach(k=>adPut(p,k,0));adDone()})},
  rlAdGet(p,d){if(!RL_H[d.v]||!rlAddHero(p,d.v))return;rlUI().flash=`${RL_H[d.v].n} is yours`;adDone()},
  rlAdHeroes(p,d){const ids=Object.keys(p.heroes);if(d.v==='get')RL_HEROES.forEach(h=>rlAddHero(p,h.id));else ids.forEach(id=>({max:adMax,first:adFirst,out:adDrop})[d.v](p,id));adDone()},
  rlAdLv(p,d){const h=p.heroes[d.v];if(!h)return;h.lv=rlClamp(h.lv+ +d.n,1,rlMaxLv(d.v));h.xp=0;adDone()},
  rlAdStage(p,d){const h=p.heroes[d.v];if(!h)return;h.st=+d.n;adDone()},
  rlAdMax(p,d){if(p.heroes[d.v]){adMax(p,d.v);adDone()}},
  rlAdHeroOut(p,d){if(!p.heroes[d.v])return;adDrop(p,d.v);rlUI().hero=null;adDone()},
  rlAdSk(p,d){const[id,i]=d.v.split(':'),h=p.heroes[id];if(!h)return;h.sk[i]=rlClamp(h.sk[i]+ +d.n,1,rlSkMax(id,i));adDone()},
  rlAdMount(p,d){if(!Object.hasOwn(adMounts(),d.v))return;if(rlMounts(p).includes(d.v))adMountOut(p,d.v);else{p.mounts=[...rlMounts(p),d.v];p.mount=d.v}adDone()},
  rlAdGLv(p,d){const g=p.gear.find(x=>x.i===+d.v);if(!g)return;rlUI().upd=null;adGearLv(p,g,g.lv+ +d.n);adDone()},
  rlAdGOut(p,d){rlUI().gsel=rlUI().upd=null;adGearOut(p,g=>g.i!==+d.v);adDone()},
  rlAdGearOut(p,d){adGearOut(p,g=>d.v==='spare'&&!!rlOwner(p,g.i));adDone()},
  rlAdGearGet(p){const G=rlUI().adg;adGearSet(p,G.set,G.r,G.lv);adDone()},
  rlAdBenchAdd(p,d){adMatKeys().forEach(k=>adPut(p,k,+d.v?adHave(p,k)+100:0));adDone()},
  // the village the student stands in stays open, so that nobody is locked into a sealed land
  rlAdTowns(p,d){if(+d.v)adTowns().forEach(id=>{p.vis[id]=p.seen[id]=1});else adTowns().forEach(id=>{if(id!=='g0'&&id[0]!==p.pos[0])delete p.vis[id]});adDone()},
  rlAdBoss(p,d){if(p.clr[d.v])delete p.clr[d.v];else p.clr[d.v]=1;adDone()}
}));
Object.assign(REALM_CHANGE,adOnly({
  // no full redraw: the field changes as it is left, often for a button beside it, and that button must still be there for the click
  rlAdSet(p,el){adPut(p,el.dataset.v,el.value);el.value=adHave(p,el.dataset.v);rlSave(ui.sId);rl3dPush();const c=el.closest('.ad-c'),r=document.querySelector('.rlm-h .rl-res');c.classList.toggle('z',!+el.value);c.querySelector('button').disabled=!+el.value;if(r)r.outerHTML=rlPills(p)},
  rlAdGear(p,el){rlUI().adg[el.dataset.k]=el.dataset.k==='lv'?+el.value:el.value}
}));

{const st=document.createElement('style');st.textContent=`
.ad-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ad-sw{display:inline-flex;align-items:center;gap:12px;min-height:44px;padding:0;border:0;background:none;color:#fff;font:inherit;font-size:19px;cursor:pointer}.ad-sw i{position:relative;width:52px;height:30px;border-radius:99px;background:#4a4560;transition:background .15s}.ad-sw i:after{content:'';position:absolute;left:4px;top:4px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}.ad-sw[aria-checked=true] i{background:#38d39f}.ad-sw[aria-checked=true] i:after{left:26px}.ad-sw:focus-visible{outline:3px solid #ffd23f;outline-offset:4px;border-radius:8px}
.ad-s{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12)}.ad-s h3,.ad-s p{margin:0}.ad-s .spread{flex-wrap:wrap}.rlm-win.m-admin .btn.sm,.ad-row .btn.sm{min-height:36px;min-width:36px;justify-content:center;font-size:14px}
.ad-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.ad-c{display:flex;align-items:center;gap:9px;min-width:0;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05)}.ad-c>span{flex:1;min-width:0;font-size:14px;line-height:1.2}.ad-c>div{display:flex;align-items:center;gap:5px;flex:none}.ad-c.z .ad-i{opacity:.5}
.ad-c input{width:84px;height:36px;box-sizing:border-box;padding:0 6px;text-align:center;font:700 15px/1 var(--body,system-ui,sans-serif);color:#fff;background:#14111f;border:1px solid rgba(255,255,255,.2);border-radius:8px}
.ad-i{width:34px;height:34px;flex:none;display:grid;place-items:center;font-style:normal;line-height:0}.ad-i>*{max-width:34px;max-height:34px;object-fit:contain}.ad-gear select{min-height:36px;text-transform:capitalize}
.ad-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:8px 10px;border-radius:10px;border:1.5px dashed rgba(255,210,63,.55);background:rgba(255,210,63,.07);font-size:14px;flex:none}.ad-row>b{color:#ffd23f}.ad-row>span{margin-left:6px}.ad-row [aria-pressed=true]{background:#ffd23f;color:#1c1604}
.rl-hcard.unowned.ad{opacity:.85}.rl-hcard.unowned.ad .rl-hc-sub b{color:#ffd23f}
@media(max-width:700px){.ad-g{grid-template-columns:minmax(0,1fr)}}`;document.head.append(st)}
