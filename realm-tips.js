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
  const weak=T.length>=4&&T.map(id=>({id,v:pow(id)})).sort((x,y)=>x.v-y.v)[0];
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
const RL_TIPHOW={dark:['🏮','You fought in the dark. Light the lamp first.'],cold:['🔥','Your team was cold. Warm up at a fire first.'],sly:['💨','The bandit dodges. Bring skills that hit all enemies.']};
// lost while Auto was on: skills then have half their power (RL_QA.auto), except for a teacher who tests
const RL_TIPAUTO=['✋','Auto fights at half power. Try playing by hand.'];
// worked out once, when the fight is over: b.tips are the tips with a way to go, b.piece the piece to craft
function rlLossTips(p,b){if(b.tips)return;b.piece=rlLossPiece(p,b);b.tips=rlTipList(p,b);const why=[RL_TIPHOW[b.ctx.how],b.auto&&!rlFullAuto()&&RL_TIPAUTO].filter(Boolean),max=RL_TIPS-why.length;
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
REALM_ACTIONS.rlTip=d=>{const R=rlUI(),b=R.b,t=b&&b.res&&b.tips.find(x=>x.k===d.v);if(!t)return;if(t.act==='craft')return REALM_ACTIONS.rlLossMake();
  REALM_ACTIONS.rlbQuit();if(t.act==='summon')return rlMenuOpen('summon');rlMenuOpen('heroes');if(t.act==='team')return;R.hero=t.id;if(t.act==='gear'){R.modal={t:'gear',slot:t.at};R.gsel=t.g}render();
  const at=document.querySelector({tome:'#rlm-body [data-a="rlTome"]',skt:'#rlm-body .panel:has(>.stack>.rl-skill)'}[t.k]||'#none');if(at)at.scrollIntoView({block:t.k==='skt'?'start':'nearest'})};   // the page opens where the tome is used
(function(){const e=document.createElement('style');e.textContent=`.rl-tips{width:min(460px,100%);text-align:left;display:grid;gap:8px;animation:rlTipIn .4s cubic-bezier(.2,1.4,.4,1)}
.rl-tips h3{margin:0;text-align:center;color:#ffd23f}
.rl-lns>*>i.rl-tipf,.rl-lns>*>i.rl-tipi{margin:0;width:34px;height:34px;display:grid;place-items:center;font-style:normal;font-size:20px}
.rl-tipf .rl-pframe{width:34px;height:34px;display:block}.rl-tipi svg,.rl-tipi img{width:32px;height:32px;object-fit:contain}
@keyframes rlTipIn{from{transform:scale(.86)}}@media(prefers-reduced-motion:reduce){.rl-tips{animation:none}}`;document.head.appendChild(e)})();
