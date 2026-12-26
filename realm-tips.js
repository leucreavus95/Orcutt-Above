"use strict";
/* ================================================================
   REALM TIPS: after a lost fight the Defeat window says how this team
   can get stronger. It looks at what the student really has, so every
   tip is something they can do right now, and tapping it leads there.
   Loaded after realm-door.js, which knows the best piece to craft.
   ================================================================ */
const RL_TIPS=3;   // the most tips at once
const rlTipFace=id=>`<i class="rl-tipf"><span class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</span></i>`;
const rlTipIcon=h=>`<i class="rl-tipi">${h}</i>`;
const rlTipEarly=p=>{const t=rlTut(p);return t>0&&t<5};   // before the first camp there is nothing to change yet
const rlTipName=(p,id)=>esc(RL_H[id].n);
// what the team can do now, the quickest help first. Each: ic, n (what to do), v (what it brings), act and w (where it leads)
function rlTipList(p,b){
  const T=rlSimTeam(p),out=[],up=n=>`<span class="good">+${rlNum(n)}</span>`,own=Object.keys(p.heroes).filter(id=>RL_H[id]),bench=own.filter(id=>!T.includes(id)),pow=id=>rlPower(rlHeroStats(p,id));
  if(!T.length||rlTipEarly(p))return out;
  const best=bench.map(id=>({id,v:pow(id)})).sort((x,y)=>y.v-x.v)[0];
  if(T.length<4&&best)out.push({k:'slot',ic:rlTipFace(best.id),n:`Add ${rlTipName(p,best.id)} to your team`,v:up(best.v),act:'team'});
  const call=rlCfg().summonCost>0&&p.gems>=rlCfg().summonCost&&{k:'summon',ic:rlTipIcon(RL_ICON.gems),n:'Call a new champion',v:rlPlural(Math.floor(p.gems/rlCfg().summonCost),'summon'),act:'summon'};
  if(call&&T.length<4&&!best)out.push(call);
  // the spare piece that helps most
  let wear=null;for(const g of p.gear)if(!rlOwner(p,g.i))for(const id of T){const v=rlGain(p,id,g);if(v>0&&(!wear||v>wear.v))wear={g,id,v}}
  if(wear)out.push({k:'wear',ic:rlTipIcon(rlGearIcon(wear.g.s,wear.g.set)),n:`Give ${rlTipName(p,wear.id)} the ${esc(rlGearName(wear.g))}`,v:up(wear.v),act:'gear',id:wear.id,at:rlPlaceFor(p,wear.id,wear.g),g:wear.g.i});
  const low=T.filter(id=>p.heroes[id].lv<rlMaxLv(id)).sort((x,y)=>p.heroes[x].lv-p.heroes[y].lv)[0];
  if(p.tomes>0&&low)out.push({k:'tome',ic:rlTipIcon(RL_ICON.tomes),n:`Use an Experience Tome on ${rlTipName(p,low)}`,v:'XP',act:'hero',id:low});
  // a Skill Tome of the champion's own color; one of a higher color is better kept
  const read=T.find(id=>rlSktHave(p,Math.min(5,RL_H[id].r))&&p.heroes[id].sk.some((v,i)=>v<rlSkMax(id,i)));
  if(read)out.push({k:'skt',ic:rlTipIcon(RL_ICON['sk'+Math.min(5,RL_H[read].r)]),n:`Use a Skill Tome on ${rlTipName(p,read)}`,v:'<span class="good">+10%</span>',act:'hero',id:read});
  // a champion in a full set stays: the set was made for this team, and power on screen doesn't count what it does
  const weak=T.length>=4&&T.filter(id=>!rlSetWorn(p,id)).map(id=>({id,v:pow(id)})).sort((x,y)=>x.v-y.v)[0];
  if(weak&&best&&best.v>weak.v*1.1)out.push({k:'swap',ic:rlTipFace(best.id),n:`Swap ${rlTipName(p,weak.id)} for ${rlTipName(p,best.id)}`,v:up(best.v-weak.v),act:'team'});
  // the upgrade that gives the most for its gold, while it still works more often than not
  let gear=null;for(const id of T)p.heroes[id].g.forEach((i,at)=>{const g=i&&p.gear.find(x=>x.i===i);if(!g||g.lv>=rlGearMax(g)||rlUpOdds(g)<60||rlUpCost(g)>p.gold)return;const a=pow(id);g.lv++;const v=pow(id)-a;g.lv--;const worth=v*rlUpOdds(g)/rlUpCost(g);if(v>0&&(!gear||worth>gear.worth))gear={g,id,at,v,worth}});
  if(gear)out.push({k:'up',ic:rlTipIcon(rlGearIcon(gear.g.s,gear.g.set)),n:`Upgrade the ${esc(rlGearName(gear.g))}`,v:up(gear.v),act:'gear',id:gear.id,at:gear.at,g:gear.g.i});
  if(call&&!out.includes(call))out.push(call);
  return out}
// lines without a way to go: what else decided this fight. High in the Tower monsters stand above the highest level, so a team of level 50 isn't told to level up
function rlTipFacts(p,b){const out=[],q=rlFought(p,b),foe=Math.max(0,...b.B.side[1].map(u=>u.lv||0)),T=rlSimTeam(p),lv=T.length?Math.floor(T.reduce((a,id)=>a+p.heroes[id].lv,0)/T.length):0;
  if(q.tot>=3&&q.ok/q.tot<.7)out.push({k:'math',ic:rlTipIcon('✏️'),n:'Right answers hit harder',v:`${q.ok}/${q.tot}`,pct:q.ok/q.tot});
  // ten Skill Tomes of the color below, and the gold, for a champion who has none of the own color
  const up=T.map(id=>Math.min(5,RL_H[id].r)).find((r,i)=>r>1&&!rlSktHave(p,r)&&rlBindMax(p,r)>0&&p.heroes[T[i]].sk.some((v,k)=>v<rlSkMax(T[i],k)));
  if(up)out.push({k:'bind',ic:rlTipIcon(RL_ICON['sk'+up]),n:`Combine ${RL_BINDN} ${RL_SKTN[up-1].toLowerCase()} tomes into 1 ${RL_SKTN[up].toLowerCase()} at a workbench`,v:'<span class="good">+10%</span>'});
  if(!rlTipEarly(p)&&lv<foe&&T.some(id=>p.heroes[id].lv<rlMaxLv(id)))out.push({k:'level',ic:rlTipIcon('⭐'),n:'Win easier fights to level up',v:`${lv}/${foe}`,pct:lv/foe});
  return out}
// a fight that started dark or cold: that decided it more than anything else, so it stands first
const RL_TIPHOW={dark:['🏮','You fought in the dark. Light the lamp first.'],cold:['🔥','Your team was cold. Warm up at a fire first.'],sly:['💨','The bandit dodges. Bring skills that hit all enemies.'],
  horn:['📯','The whole camp came. Fight one group at a time.']};
// lost while Auto was on: skills then have half their power (RL_QA.auto), except for a teacher who tests
const RL_TIPAUTO=['✋','Auto fights at half power. Try playing by hand.'];
// what the lost camp itself offers. Its goal, while that isn't done and makes the monsters stronger (RL_GOALS, feed); in the dark or the cold the line above already asks for the light.
// last: the pack that is far easier as the last one, because the lamp can only be turned on it when the others are gone; it works once (lamp in the camp's save)
function rlTipCamp(p,b){const c=b.ctx,id=c.camp,G=id&&rlGoal(p,id),K=id&&RL_CAMPS[id],out=[];if(!G||rlTipEarly(p))return out;
  if(G.feed&&rlGoalPart(p,id)<1&&!(G.k==='lights'&&/^(dark|cold)$/.test(c.how)))out.push(['🎯',`${G.tip||G.n} first. It makes them weaker.`]);
  if(K.last!=null&&(c.packs||[]).join()===''+K.last&&!rlCampSt(p,id).lamp)out.push(['🔦',rlPackLeft(p,id).length>1?`Fight the ${K.packs[K.last].n.toLowerCase()} last. Turn the lamp on them.`:`Turn the lamp on the ${K.packs[K.last].n.toLowerCase()}.`]);
  return out}
/* ---------- a team that has nothing quick left ----------
   The game fights the lost fight again in its head, with a champion from the bench or a full crafted set of any open land, and shows what really won.
   When no single step wins well, it tries a champion from the bench together with a set, and shows both. */
const RL_TRY={look:4,again:10,sure:40,best:4,more:.15,ms:400,half:.65};   // fights for a first look at each change, for a second look at the ten best, and for the few best (best); how much more a tip must win; the time for the first look on a slow computer; a team that wins less than this with one step is shown two, if they do better
// a copy of the save that can be changed freely: only what a fight reads is new
const rlTryCopy=p=>({...p,gear:p.gear.slice(),team:p.team.slice(),slots:null,heroes:Object.fromEntries(Object.entries(p.heroes).map(([id,h])=>[id,{...h,g:h.g.slice()}]))});
// the share of n fights that this team wins against the enemies of the lost fight, with the student's own share of right answers
function rlTryWins(q,b,n){const T=rlTeamUnits(q),ask=()=>Math.random()<know,know=q.math.tot>9?q.math.ok/q.math.tot:.6;let w=0;
  for(let i=0;i<n;i++)if(rlSimulate(rlBattle(T,b.B.waves,b.B.opt),ask)==='win')w++;return w/n}
// the best few of L = [{q: a changed save, ...}], the best first: a first look at all, then more and more fights for those that did best
function rlTryBest(L,b){const end=Date.now()+RL_TRY.ms,pow=q=>rlSimTeam(q).reduce((a,id)=>a+rlPower(rlHeroStats(q,id)),0);L.forEach(x=>x.p=pow(x.q));L.sort((x,y)=>y.p-x.p);   // the strongest teams first, in case time runs out
  const top=(L,n,f)=>L.sort((x,y)=>y.w-x.w).slice(0,n).map(x=>({...x,w:rlTryWins(x.q,b,f)}));
  L=L.filter((x,i)=>i<4||Date.now()<end?(x.w=rlTryWins(x.q,b,RL_TRY.look),true):false);L=top(top(L,10,RL_TRY.again),RL_TRY.best,RL_TRY.sure).sort((x,y)=>y.w-x.w);
  if(L[0])L[0].w=(L[0].w+rlTryWins(L[0].q,b,RL_TRY.sure))/2;return L.sort((x,y)=>y.w-x.w)}   // the best of many was often just lucky, so it fights once more
// a champion from the bench who takes the Experience Tomes in the bag, and the spare gear that "Equip best" finds for them
function rlTryBench(p,b){const L=[];if(!p.tomes||p.team.length<4)return[];
  for(const id in p.heroes){if(!RL_H[id]||p.team.includes(id))continue;const c=rlTryCopy(p);let n=0;for(;n<p.tomes&&c.heroes[id].lv<rlMaxLv(id);n++)rlUseTome(c,id);
    if(!n)continue;const wear=rlBestFor(c,id);if(wear)c.heroes[id].g=wear;for(const out of p.team){const q=rlTryCopy(c);q.team=q.team.map(x=>x===out?id:x);L.push({q,id,out,n})}}
  return rlTryBest(L,b)}
// the pieces of a land's set that a champion wears or could put on: slot -> piece
function rlSetHas(p,id,r){const set=rlRegSet(r),o={};for(const g of p.gear)if(g.set===set&&RL_BATTLE.includes(g.s)){const w=rlOwner(p,g.i);if((!w||w===id)&&(!o[g.s]||g.lv>o[g.s].lv))o[g.s]=g}return o}
function rlSetOn(p,id,r){const has=rlSetHas(p,id,r);for(const s of RL_BATTLE)if(has[s])rlEquip(p,id,has[s].i,s)}
// the land whose full set a champion wears, if any
const rlSetWorn=(p,id)=>{const w=p.heroes[id].g.map(i=>p.gear.find(g=>g.i===i));return Object.keys(RL_DOOR).find(r=>RL_BATTLE.every(s=>w.some(g=>g&&g.s===s&&g.set===rlRegSet(r))))};
// one champion in all six pieces of a land's set, as they come from the workbench: any land that is open, because the set of an earlier one often wins more.
// Who already wears a full set is only sent to make one that costs half as much again: trading it for an older one, or for the next land's, won nothing
function rlTrySets(p,ids,lands=Object.keys(RL_DOOR)){const L=[];if(!rl3dOn()||!rlHasTools(p))return L;
  for(const r of lands)if(rlRegSet(r)&&rlRegOpen(p,r))for(const id of ids){const has=rlSetHas(p,id,r),old=rlSetWorn(p,id);if(RL_BATTLE.every(s=>has[s])||old&&RL_CRAFT_GOLD[r]<1.5*RL_CRAFT_GOLD[old])continue;const q=rlTryCopy(p);let i=-2;
    for(const s of RL_BATTLE)if(!has[s]){const m=rlMains(s).map(m=>({m,v:rlTryOn(p,id,r,s,m).power})).sort((x,y)=>y.v-x.v)[0].m;q.gear.push({i:i--,set:rlRegSet(r),s:rlSlotFor(s,m),m,r:'rare',lv:0,sub:[]})}
    rlSetOn(q,id,r);L.push({q,id,r,n:Object.keys(has).length})}
  return L}
// the tips for a team in that place, the one that won more first
function rlWayOut(p,b){if(b.ctx.arenaVs||rlTipEarly(p)||rlTut(p)||rlSimTeam(p).length<4)return[];
  const now=rlTryWins(p,b,RL_TRY.sure),B=rlTryBench(p,b),S=rlTryBest(rlTrySets(p,rlSimTeam(p)),b),C=S[0],out=[],ok=(x,w=now)=>x&&x.w>=w+RL_TRY.more;
  const train=T=>out.push({w:T.w,k:'train',ic:rlTipFace(T.id),n:`Level up ${rlTipName(p,T.id)} to replace ${rlTipName(p,T.out)}`,v:`${RL_ICON.tomes} ${T.n}`,act:'hero',id:T.id});
  const add=C=>out.push({w:C.w,k:'set',ic:rlTipIcon(rlGearIcon(6,rlRegSet(C.r))),n:`Craft all 6 ${esc(RL_SETS[rlRegSet(C.r)].n)} pieces for ${rlTipName(p,C.id)}`,v:`${C.n}/6`,act:'set',id:C.id,r:C.r});
  // no single step wins well: one of the best from the bench together with a set of the lands that did best, both on the list, the champion first
  const one=Math.max(now,B[0]?B[0].w:0,C?C.w:0);
  if(one<RL_TRY.half&&B.length&&C){const lands=[...new Set(S.map(c=>c.r))],P=rlTryBest(B.flatMap(t=>rlTrySets(t.q,t.q.team,lands).map(c=>({...c,t}))),b)[0];if(ok(P,one)){train(P.t);add(P);return out}}
  // two single steps, and the set is never for the one who leaves
  const setFirst=ok(C)&&(!B[0]||C.w>B[0].w),T=B.find(t=>ok(t)&&!(setFirst&&t.out===C.id)),D=S.find(c=>ok(c)&&!(T&&T.out===c.id));
  if(T)train(T);if(D)add(D);
  // nothing wins clearly and there is no gem to call with: a set is still the way to get stronger
  if(!out.length&&C&&p.gems<rlCfg().summonCost)add(C);
  return out.sort((x,y)=>y.w-x.w)}
/* the set a student set out to make: p.st.make = {r: land, s: the slot that is next, id: who it is for}. Each finished piece leads to the next one,
   and with the sixth the window offers to put them all on */
function rlSetNext(p){const st=rlSt(p),m=st.make;if(!m||!m.id)return;const has=rlSetHas(p,m.id,m.r),s=RL_BATTLE.find(s=>!has[s]);if(s==null){delete st.make;return}m.s=s;p.pin={reg:m.r,s}}
const _rlCraftDoneT=rlCraftDone;rlCraftDone=function(p,ok){const m=rlSt(p).make,g=_rlCraftDoneT(p,ok);if(g&&m&&m.id&&RL_SETS[g.set].reg===m.r){const set={id:m.id,r:m.r,g:g.i};rlSetNext(p);rlUI().made=set}return g};
const _rlWhoHTMLT=rlWhoHTML;rlWhoHTML=function(p){const h=_rlWhoHTMLT(p),R=rlUI(),m=R.made;if(!h||!m||!R.modal.fresh||R.modal.g!==m.g||!p.heroes[m.id])return h;
  const has=rlSetHas(p,m.id,m.r),n=Object.keys(has).length,on=RL_BATTLE.every(s=>has[s]&&p.heroes[m.id].g.includes(has[s].i)),who=rlTipName(p,m.id);if(on)return h;
  return h.replace('<p class="rl-wq">',`<div class="rl-setgo"><b>${n<6?`${n} of 6 for ${who}. Keep the pieces until you have all 6.`:`${who}’s set is complete!`}</b>${n<6?'':`<button class="btn pri" data-a="rlSetOn">Put it on ${who}</button>`}</div><p class="rl-wq">`)};
Object.assign(REALM_ACTIONS,{rlSetOn(){const p=P_(),m=rlUI().made;if(!m||!p.heroes[m.id])return;rlSetOn(p,m.id,m.r);rlQ(p,'equip',{});rlSave(ui.sId);render()},
  rlSetGo(t){const p=P_(),st=rlSt(p);st.make={r:t.r,id:t.id};rlSetNext(p);delete st.want;delete st.follow;delete st.seek;rlSave(ui.sId);REALM_ACTIONS.rlbQuit();rlUI().node=null;render()}});
// worked out once, when the fight is over: b.tips are the tips with a way to go, b.piece the piece to craft
// A camp that came all at once asks for another way in, not for a set: its groups are far easier one by one.
// An upgrade is left out beside a set, which needs the gold
function rlLossTips(p,b){if(b.tips)return;const horn=b.ctx.how==='horn';b.piece=horn?null:rlLossPiece(p,b);b.tips=rlTipList(p,b);if(!horn&&!b.tips.some(t=>t.k!=='summon'&&t.k!=='up')){const W=rlWayOut(p,b);if(W.length){b.tips=[...W,...b.tips.filter(t=>t.k!=='up'||!W.some(w=>w.k==='set'))];b.piece=null}}
  const why=[RL_TIPHOW[b.ctx.how],b.auto&&!rlFullAuto()&&RL_TIPAUTO,...rlTipCamp(p,b)].filter(Boolean).slice(0,2),two=b.tips[1]&&b.tips[0].k==='train'&&b.tips[1].k==='set',max=Math.max(RL_TIPS-why.length,two?2:1);   // a champion and a set belong together
  if(b.tips.length){b.tips.length=Math.min(b.tips.length,max-(b.piece?1:0));if(b.piece){const q=b.piece,set=rlRegSet(q.r);b.tips.push({k:'craft',ic:rlTipIcon(rlGearIcon(q.s,set)),n:`Craft the ${esc(rlPieceName(set,q.s))}`,v:`<span class="good">+${rlNum(Math.round(q.v))}</span>`,act:'craft'})}}
  b.facts=rlTipFacts(p,b).slice(0,b.piece&&!b.tips.length?1:Math.max(why.length?0:1,max-b.tips.length));
  b.facts.unshift(...why.map(([i,n])=>({k:'how',ic:rlTipIcon(i),n,v:''})))}
const RL_LOSSWHY={right:()=>`Answer ${rlPlural(RL_LOSS.right,"question")} right to get XP, even when you lose.`,most:()=>'No more XP for losing here today.'};
function rlLossHTML(p,b){b.tips=b.tips||null;if(b.ctx.friend||b.co||b.pv){b.tips=[];b.piece=null;return''}
  rlLossTips(p,b);const why=RL_LOSSWHY[b.res&&b.res.pays],line=t=>rlLine(t.ic,t.n,t.v,{act:t.act?'rlTip':'',v:t.k,pct:t.pct}),how=b.facts.filter(f=>f.k==='how'),rows=[...how,...b.tips,...b.facts.filter(f=>f.k!=='how')].map(line).join('');
  const box=rows?`<section class="rl-tips" aria-label="How to get stronger"><h3>Get stronger</h3><div class="rl-lns">${rows}</div></section>`:'';
  const help=box+(b.tips.length?'':rlLossCraft(p,b));
  return why?`<p class="muted">${why()}${help?'':' Upgrade gear, level up your champions, and try again.'}</p>${help}`:help}
// a tapped tip: the fight closes, and the window where it can be done opens
REALM_ACTIONS.rlTip=d=>{const R=rlUI(),b=R.b,t=b&&b.res&&b.tips.find(x=>x.k===d.v);if(!t)return;if(t.act==='craft')return REALM_ACTIONS.rlLossMake();if(t.act==='set')return REALM_ACTIONS.rlSetGo(t);
  REALM_ACTIONS.rlbQuit();if(t.act==='summon')return rlMenuOpen('summon');rlMenuOpen('heroes');if(t.act==='team')return;R.hero=t.id;if(t.act==='gear'){R.modal={t:'gear',slot:t.at};R.gsel=t.g}render();
  const at=document.querySelector({tome:'#rlm-body [data-a="rlTome"]',train:'#rlm-body [data-a="rlTome"]',skt:'#rlm-body .panel:has(>.stack>.rl-skill)'}[t.k]||'#none');if(at)at.scrollIntoView({block:t.k==='skt'?'start':'nearest'})};   // the page opens where the tome is used
(function(){const e=document.createElement('style');e.textContent=`.rl-setgo{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;margin:10px 0 0}
.rl-lns b.num svg,.rl-lns b.num img{width:18px;height:18px;vertical-align:-4px}
.rl-tips{width:min(460px,100%);text-align:left;display:grid;gap:8px;animation:rlTipIn .4s cubic-bezier(.2,1.4,.4,1)}
.rl-tips h3{margin:0;text-align:center;color:#ffd23f}
.rl-lns>*>i.rl-tipf,.rl-lns>*>i.rl-tipi{margin:0;width:34px;height:34px;display:grid;place-items:center;font-style:normal;font-size:20px}
.rl-tipf .rl-pframe{width:34px;height:34px;display:block}.rl-tipi svg,.rl-tipi img{width:32px;height:32px;object-fit:contain}
@keyframes rlTipIn{from{transform:scale(.86)}}@media(prefers-reduced-motion:reduce){.rl-tips{animation:none}}`;document.head.appendChild(e)})();
