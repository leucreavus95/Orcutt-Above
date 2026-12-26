"use strict";
/* ================================================================
   REALM SCREENS: world map, heroes, gear, arena, quests,
   battle, and the teacher's Realm controls.
   ================================================================ */
const RLU={map:null};
function rlUI(){if(!ui.rl)ui.rl={v:'world',hero:null,hf:'all',gsel:null,gf:{s:-1,set:'',r:''},node:null,tier:0,pan:null,b:null,modal:null,tsel:'team'};return ui.rl}
const rlNum=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?Math.round(n/1e3)+'k':String(Math.round(n));
const RL_ICON={gold:'<i class="rl-gold"></i>',energy:'<i class="rl-en"></i>',tomes:'<i class="rl-tome"></i>',XP:'<i class="rl-xp"></i>',...Object.fromEntries([1,2,3,4,5].map(r=>['sk'+r,`<i class="rl-tome k${r}"></i>`])),
  ...Object.fromEntries(Object.keys(RL_STONES).map(k=>[k,`<img class="rl-sts" src="art/items/summon-${RL_STONES[k].r}.webp" alt="">`]))};
// 'sk3' -> 3, anything else -> 0, and what a reward is called
const rlSktK=k=>/^sk[1-5]$/.test(k)?+k[2]:0;
const rlGotName=(k,n)=>rlSktK(k)?`${RL_SKTN[rlSktK(k)]} Skill Tome${n>1?'s':''}`:k==='tomes'?`Experience Tome${n>1?'s':''}`:RL_STONES[k]?`${RL_STONES[k].c} summon stone${n>1?'s':''}`:k==='XP'?'XP for each champion':k;

/* ---------- skill text ---------- */
// Rarity by base stars: 1 common (white), 2 uncommon (green), 3 rare (blue), 4 epic (purple), 5 legendary (orange)
const RL_RAR={1:['Common','#e8e8ee'],2:['Uncommon','#5fd36a'],3:['Rare','#4aa8ff'],4:['Epic','#b970ff'],5:['Legendary','#ff8a1f']};
// card backdrop by rarity: light centre, colour, dark edge
const RL_RARBG={1:['#a9adb8','#6b6f7b','#2b2d35'],2:['#8fe08a','#2f8a3c','#0f3a1a'],3:['#8cc4ff','#2468c8','#0b2656'],4:['#dcaeff','#8432d0','#35105f'],5:['#fff0a8','#ffa81f','#9c4300']};
// monsters keep their element's colours
function rlBackdrop(h){const C=RL_HEROES.includes(h)&&RL_RARBG[h.r];return C?{l:C[0],c:C[1],d:C[2]}:RL_EL[h.el]}
function rlRarTag(r){const R=RL_RAR[r]||RL_RAR[3];return`<span class="rl-rar" style="color:${R[1]};border-color:${R[1]}">${R[0]}</span>`}
// short on purpose: the amount first, then each effect as "chance, name, turns". The effect's icon explains the rest
const RL_FXV={soak:'Soak',blind:'Blind',daze:'Daze',seed:'Seed',snare:'Snare',freeze:'Freeze',taunt:'Taunt'};
function rlSkillText(h,s,lvl,st){
  if(!st){const p=typeof P_==='function'?P_():null;st=p&&p.heroes&&p.heroes[h.id]?rlHeroStats(p,h.id):rlBaseStats(h.id,1,1)}
  if(s.pas)return({counter:`${s.v}% chance to strike back when hit.`,lifesteal:`Heals ${s.v}% of the damage dealt.`,firstStrike:'Starts every battle sooner.'}[s.pas]||'');
  const bonus=1+.1*((lvl||1)-1),all=s.tg==='eA',it=all?'enemies':'the target',parts=[],pc=v=>Math.round(v*100),hp=v=>Math.round(st.hp*v/100*bonus),turns=t=>`${t} turn${t>1?'s':''}`;
  if(s.m>0){const v=Math.max(1,Math.round((s.sc==='def'?st.def:s.sc==='hp'?st.hp*2:st.atk)*s.m*bonus)),n=s.bounce||s.h;
    parts.push(`${n>1?n+' × ':''}${v} damage${s.bounce?' to random enemies':all?' to all enemies':''}`)}
  if(s.ign)parts.push('Ignores armor');
  for(const[k,t]of[['opener','at full HP'],['exec','below half HP'],['vsSnare','if Snared'],['vsBreak','with DEF Break'],['vsStatic','with Static'],['vsSoak','if Soaked'],['vsDaze','if Dazed'],['vsPoison','per Poison'],['vsChill','per Chill']])if(s[k])parts.push(`+${pc(s[k])}% ${t}`);
  if(s.vsBurn)parts.push('More if burning');
  if(s.critMark)parts.push('Always crits Marked enemies');
  if(s.splash)parts.push(`${pc(s.splash)}% splash to the others`);
  if(s.det)parts.push('Sets off all Burns');if(s.pburst)parts.push('Sets off all Poison');if(s.discharge)parts.push('Sets off all Static');if(s.rift)parts.push(`Sets off Sigils, +${pc(s.rift)}% each`);
  if(s.undertow)parts.push(`Delays ${it}, more if Soaked`);
  if(s.waxBurn)parts.push('Second Burn if Slowed');
  if(s.tempo)parts.push('+1 Tempo (max 3, +10% each)');if(s.crescendo)parts.push(`Uses all Tempo, +${pc(s.crescendo)}% each`);
  if(s.ring)parts.push('Stuns Dazed enemies');
  if(s.again)parts.push('Acts again after a defeat');
  const burns=s.fx.filter(f=>f[0]==='burn');
  s.fx.forEach(f=>{const own=f[0]==='self',team=f[0]==='team'||!own&&s.tg==='aA',a=own||f[0]==='team'?f.slice(1):f,k=a[0],F=RL_FX[k],who=own||s.tg==='self'?h.n:team?'the team':s.tg==='a1'?'an ally':it,Who=who==='the team'?'Team':who==='an ally'?'Ally':who,ch=a[2]<100?a[2]+'% chance: ':'';
    if(k==='heal'||k==='healT')parts.push(`Heals ${who} for ${hp(a[1])} HP`);
    else if(k==='cleanse')parts.push('Removes debuffs');
    else if(k==='strip')parts.push(a[1]===1?'Removes 1 buff':'Removes buffs');
    else if(k==='atb')parts.push(team?'Team acts sooner':'Next turn comes sooner');
    else if(k==='atbDown')parts.push(a[2]<100?`${a[2]}% to delay ${it}`:`Delays ${it}`);
    else if(k==='revive')parts.push('Revives fallen allies');
    else if(k==='rez')parts.push(`Revives an ally with ${a[1]}% HP, or heals one`);
    else if(k==='cdDown')parts.push(`Team cooldowns -${a[1]}`);
    else if(k==='shield')parts.push(`Shields ${who} for ${hp(a[1])} HP, ${turns(a[2])}`);
    else if(k==='regen')parts.push(`${Who} heals 12% HP each turn, ${turns(a[1])}`);
    else if(k==='bulwark')parts.push(`${Who} takes 25% less damage, ${turns(a[1])}`);
    else if(k==='guard')parts.push(`${h.n} takes 30% of the team's damage, ${turns(a[1])}`);
    else if(k==='ward')parts.push(`Attackers may catch fire, ${turns(a[1])}`);
    else if(k==='rime')parts.push(`Attackers get Chill, ${turns(a[1])}`);
    else if(k==='immune')parts.push(`Blocks debuffs, ${turns(a[1])}`);
    else if(k==='veil')parts.push(`${Who} can't be targeted while a teammate is in sight, ${turns(a[1])}`);
    else if(k==='burn'&&burns.length>1){if(burns[0]===f)parts.push(`${burns.map((x,i)=>x[2]+'% chance: '+(i?'a second Burn':'Burn')).join('. ')}, ${turns(a[1])}`)}
    else if(k==='poison')parts.push(`${ch}Poison${a[3]>1?' ×'+a[3]:''}, ${turns(a[1])}`);
    else if(k==='sigil')parts.push(`${ch}Sigil`);
    else if(k==='chill')parts.push(`${ch}Chill. 3 Chills freeze an enemy`);
    else if(k==='seed')parts.push(`${ch}Seed, ${turns(a[1])}: drains HP for your team`);
    else if(F&&F.buff)parts.push(`${Who==='Team'?'Team ':''}${F.n}, ${turns(a[1])}`);
    else if(F)parts.push(`${ch}${RL_FXV[k]||F.n}, ${turns(a[1])}`)});
  if(s.add)parts.push(s.add.s);
  return parts.join('. ')+'.';
}
function rlAmbushText(h){return h.ambush?'Always crits while Veiled.':''}
function rlPlatingText(h){return h.plating?`Takes ${Math.round(h.plating*100)}% less damage above half HP.`:''}
function rlRebirthText(h){return h.rebirth?`Comes back once a battle with ${Math.round(h.rebirth*100)}% HP.`:''}
function rlLeadText(h){if(!h.ld)return'';return`+${h.ld.v}% ${RL_STAT[h.ld.s].n} for the team`}

/* ---------- entry ---------- */
function sRealm(s){
  const R=rlUI(),p=RLS.cache[s.id];
  const teachPeek=rlCfg().maint&&typeof isTeach==='function'&&isTeach();
  if(rlOut()){R.modal=null;rlSceneKeep(s.id);return rlMaintView()}
  if(!p){if(RLS.bad[s.id])return realmSorry('Your Realm did not load','Your progress is safe. Check your internet connection and try again.');
    const show=()=>{if(ui.mode==='student'&&ui.sTab==='realm')render()};rlLoad(s.id).then(show,show);return`<div class="loading">Opening the Realm…</div>`}
  // class points add up in the bank, 100 for a white stone (rlBankFor, realm-load.js). What is left over waits there for the next one
  rlBankTake(s);
  rlEnergy(p);rlDailies(p);
  if(!p.started)return rlStartView(s,p);
  rlGiftTake(s);
  if(R.b)return rlBattleShell(s,p);
  // the world fills the screen; everything else opens over it (realm-menu.js)
  const note=[teachPeek?'The Realm is closed for students right now. You\'re previewing it as the teacher.':'',R.flash?esc(R.flash):''].filter(Boolean).join('<br>');R.flash=null;
  return rlGame(s,p,note);
}
function rlStartView(s,p){
  return`<div class="rl rl-start"><div class="rl-hero-intro"><p class="rl-kicker">The Realm of Orcutt</p><h2>The Archive has been scattered</h2><p class="muted">A creeping blankness called the Blank is erasing the Realm's stories. Its pages fell across six regions, and monsters made of lost ink now guard them. Choose your first champion partner. You'll befriend more as you go, and each one evolves twice as it levels up (at level 10 and level 25).</p></div>
  <div class="rl-starters">${RL_STARTERS.map(id=>{const h=RL_H[id];return`<button class="rl-starter" data-a="rlStart" data-v="${id}"><div class="rl-pframe r${h.r} live">${rlHeroSVG(id)}</div><div class="rl-sname">${rlElChip(h.el)}<b>${esc(h.n)}</b>${rlStars(h.r)}</div><p class="muted">${RL_ROLE[h.role]} · ${RL_EL[h.el].n}</p><p class="rl-sdesc">${esc(rlSkillText(h,h.sk[1],1))}</p><span class="btn pri">Choose ${esc(h.n)}</span></button>`}).join('')}</div>
  <p class="muted" style="text-align:center">${RL_FREE.length?RL_FREE.map(id=>RL_H[id].n).join(', ').replace(/, ([^,]*)$/,' and $1')+' join you too, plus ':'You also get '}${rlPlural(rlCfg().startStones,'summon stone')} for your first summons.</p></div>`;
}
function rlClaimable(p){let n=0;for(const Q of RL_QUESTS){const s=p.q[Q.id];if(s&&s.done&&!s.c)n++}const d=p.daily;if(d)for(const s of d.list){const D=RL_DAILY.find(x=>x.id===s.id);if(s.p>=D.goal.n&&!s.c)n++}return n}

/* ---------- world map ---------- */
function rlHull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const q of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}for(const q of pts.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}return lo.slice(0,-1).concat(up.slice(0,-1))}
function rlBlob(pts,pad){const cx=pts.reduce((a,q)=>a+q[0],0)/pts.length,cy=pts.reduce((a,q)=>a+q[1],0)/pts.length;
  let h=rlHull(pts).map(q=>{const dx=q[0]-cx,dy=q[1]-cy,l=Math.hypot(dx,dy)||1;return[q[0]+dx/l*pad,q[1]+dy/l*pad]});
  const ext=[];for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];ext.push(a,[(a[0]+b[0])/2+(b[1]-a[1])*.08,(a[1]+b[1])/2-(b[0]-a[0])*.08])}h=ext;
  const n=h.length;let d=`M${((h[n-1][0]+h[0][0])/2).toFixed(0)} ${((h[n-1][1]+h[0][1])/2).toFixed(0)}`;for(let i=0;i<n;i++){const a=h[i],b=h[(i+1)%n];d+=` Q${a[0].toFixed(0)} ${a[1].toFixed(0)} ${((a[0]+b[0])/2).toFixed(0)} ${((a[1]+b[1])/2).toFixed(0)}`}return{d:d+'Z',poly:h,cx,cy}}
// The shape of each region's land, in map units: the coast is drawn round these points. They are not the places themselves,
// so a place can move without the coast moving. Emberpeak, Hollowmere, Frostfall and the Archive have a few more, to give their camps room away from the villages.
const RL_COAST={g:[[190,1250],[310,1175],[440,1265],[330,1050],[570,1170],[470,1010],[640,1030],[710,1275],[800,1120]],
 e:[[960,1160],[1110,1260],[1180,1100],[1310,1250],[1250,975],[1430,1100],[1530,1265],[1610,1060],[1760,1180],[1040,1300],[1130,1330],[1330,1330]],
 t:[[430,870],[250,790],[430,705],[220,620],[580,620],[380,540],[660,770],[620,470],[450,420]],
 l:[[1650,820],[1500,700],[1720,620],[1340,610],[1560,500],[1800,450],[1380,420],[1640,300],[1460,200]],
 d:[[480,330],[290,300],[630,255],[170,180],[420,170],[650,110],[290,75],[770,215],[560,55],[705,268]],
 s:[[900,70],[1060,60],[980,-60],[1200,60],[1130,-70],[850,-110],[1000,-210],[1230,-160],[1130,-290],[935,106],[1080,92],[1290,-20]],
 a:[[1000,830],[890,700],[1110,700],[1000,600],[880,520],[1120,520],[1000,420],[900,340],[1090,320],[1230,440],[880,842]]};
function rlMapBase(){
  if(RLU.map)return RLU.map;const regs={};
  for(const r in RL_REG)regs[r]=rlBlob(RL_COAST[r],r==='a'?80:105);
  return RLU.map={regs}}
function rlNodeIcon(t){return{
  town:'<path d="M-9 2 L0 -8 L9 2 V9 H-9Z" fill="#f4efe7"/><rect x="-3" y="3" width="6" height="6" fill="#5a3a1e"/>',
  battle:'<path d="M-7 -7 L-2 8 M0 -8 L3 8 M6 -6 L8 7" stroke="#f4efe7" stroke-width="2.6" stroke-linecap="round"/>',
  elite:'<path d="M-9 -2 Q-9 -10 0 -10 Q9 -10 9 -2 Q9 6 4 8 L4 10 L-4 10 L-4 8 Q-9 6 -9 -2Z" fill="#f4efe7"/><circle cx="-3.5" cy="-1" r="2.4" fill="#141218"/><circle cx="3.5" cy="-1" r="2.4" fill="#141218"/><path d="M-9 -6 L-13 -12 M9 -6 L13 -12" stroke="#f4efe7" stroke-width="2.4"/>',
  boss:'<path d="M-11 6 L-9 -8 L-4 -1 L0 -11 L4 -1 L9 -8 L11 6Z" fill="#ffd60a" stroke="#8a6a00" stroke-width="1.5"/>',
  chest:'<rect x="-10" y="-4" width="20" height="13" rx="2" fill="#b5762f" stroke="#3a2412" stroke-width="1.5"/><path d="M-10 -4 Q0 -12 10 -4" fill="#c98a3a" stroke="#3a2412" stroke-width="1.5"/><rect x="-2" y="-1" width="4" height="5" fill="#ffd60a"/>',
  shrine:'<path d="M-6 9 L-4 -8 L0 -12 L4 -8 L6 9Z" fill="#c9ced8"/><circle cx="0" cy="-2" r="2.6" fill="#7af7ff"/>',
  dungeon:'<path d="M-10 9 V-2 Q-10 -11 0 -11 Q10 -11 10 -2 V9 H5 V-1 Q5 -6 0 -6 Q-5 -6 -5 -1 V9Z" fill="#c9ced8"/>',
  tower:'<path d="M-6 10 L-5 -6 L-8 -6 L-8 -11 L-4 -11 L-4 -8 L-1 -8 L-1 -11 L1 -11 L1 -8 L4 -8 L4 -11 L8 -11 L8 -6 L5 -6 L6 10Z" fill="#c9ced8"/>'}[t]||''}
// the world itself is drawn by realm3d.html, in a frame laid over #rl3d
function rlWorld(s,p){return rl3dOn()?'<div id="rl3d"></div>':`<div class="rl-no3d"><h2>This device can't show the 3D world</h2><p>The Realm needs WebGL. Try an up-to-date Chrome, or another computer. Your champions, gear and quests are still in the menu.</p></div>`}
// chests open with F everywhere; on a touch screen the button is enough
const rlByHand=()=>matchMedia('(pointer:coarse)').matches,rlKeyF=()=>rlByHand()?'':' (F)',rlSpaceKey=()=>rlByHand()?'':' <kbd>Space</kbd>';   // a button with data-space is pressed by the space bar (realm-press.js)
// a phone or tablet has no keys: there a text names the window in the menu instead. rlHowTo('c','Champions') is "press C" or "open Champions in the menu"
const rlHowTo=(k,n)=>rlByHand()?`open ${n} in the menu`:`press ${k.toUpperCase()}`,rlNoTeam=()=>`Add champions to your team first (${rlHowTo('c','Champions')}).`;
// F at a place with a closed chest or at a camp's shut gate or a labyrinth's door (gate: its id): the same as the button on its card
function rlOpenHere(gate){if(typeof RLSC!=='undefined'&&RLSC.on||document.querySelector('.modal'))return false;
  const b=document.querySelector('.rl-npanel [data-a="rlChest"],.rl-npanel [data-a="rlCampChest"],.rl-npanel [data-a="rlCampIn"],.rl-npanel [data-a="rlMazeIn"]');
  if(!b||gate&&b.dataset.v!==gate){const p=P_();if(!gate||p.pos!==gate||!rlNodeOpen(p,gate))return false;REALM_ACTIONS[RL_MAZE[gate]?'rlMazeIn':'rlCampIn']({v:gate});return true}   // the card was closed
  // too little energy turns the button off; the action itself says so
  REALM_ACTIONS[b.dataset.a](b.dataset);return true}
addEventListener('keydown',e=>{const t=e.target;if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.metaKey||ui.mode!=='student'||ui.sTab!=='realm'||(RL3.wrap&&RL3.wrap.style.display!=='none')||(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;rlOpenHere()});
// a monster's card, with its name in the middle of the bottom edge. One word only: two lines would hide the face
// cap: the captain's name in RL_CAMPS
// name: what is written below, for a land's boss
const rlBossWord=n=>n.startsWith('The ')?n.split(' ').pop():n.split(' ')[0];
// a long name breaks in two on its small picture
const RL_FOEBREAK=Object.fromEntries(['Scorch-wing','Pinch-worth','Cinder-paw','Moss-back','Slag-tooth','Book-worm'].map(n=>[n.replace('-',''),n.replace('-','\u00ad')]));
const rlFoe=(id,el,reg,boss,cap,name)=>`<div class="rl-foe">${rlMonSVG(id,el,boss,{reg,art:cap&&RL_CAP[cap]?.art})}<b${name&&name.length>8?' style="font-size:11px"':''}>${esc(name?name:cap?RL_FOEBREAK[cap.split(' ').pop()]||cap.split(' ').pop():id==='root'?'Root':RL_MON[id].n.split(' ').pop())}</b></div>`;
function rlNodePanel(s,p,n){
  const reg=RL_REG[n.reg],open=rlNodeOpen(p,n.id),here=p.pos===n.id,c=rlCfg(),en=rlEnergy(p),cost=RL_COST[n.t]||0;
  let body='';
  if(!open)body=`<p class="muted">Sealed. First beat ${reg.req.map(id=>esc(RL_N[id].boss[2])).join(' and ')}.</p>`;
  else if(!here)body=rlCanTravel(p,n.id)?`<button class="btn pri" data-a="rlGo" data-v="${n.id}">Travel here</button>`:`<button class="btn pri" data-a="rlMapShow" data-v="${n.id}">Show on the map</button>`;
  else if(n.t==='battle'||n.t==='elite'||n.t==='boss'){const enc=rlEncounter(n.id),mons=enc.waves.flat(),uniq=[...new Map(mons.map(m=>[m.id+m.el+(m.boss?'b':''),m])).values()].slice(0,5),F=RL_SETS[rlFindSet(n.reg)],first=!p.clr[n.id],drop=[...new Set(uniq.flatMap(m=>F.drop[m.id]||[]))];
    body=`<div class="rl-foes">${uniq.map(m=>rlFoe(m.id,m.el,n.reg,m.boss,'',m.boss&&n.boss?rlBossWord(n.boss[2]):'')).join('')}</div>
    <h4>${first?'First win':'Win again'}</h4><div class="rl-lns">${first&&n.t==='boss'?rlLine(RL_ICON.stones,rlGotName('stones',1),1):''}${n.t==='boss'?rlLine(rlMatIcon('core_'+n.reg),esc(RL_MAT['core_'+n.reg].n),first?3:'1 to 2'):''}${rlLine(rlGearIcon(drop[0]??6,rlFindSet(n.reg)),F.n+' gear',first?1:'Chance')}</div>
    <button class="btn pri" data-a="rlFight" data-v="${n.id}" ${c.energy&&en<cost?'disabled':''}>Fight · ${RL_ICON.energy}${cost}</button>`}
  else if(n.t==='town'){const qs=RL_QUESTS.filter(q=>q.at===n.id);if(!qs.length)return'';   // the workbench and the trading stand open only at their own places (realm-gather.js), never from here
    body=`<h4>Quests</h4><div class="rl-lns">${qs.map(q=>{const st=p.q[q.id],v=st?Math.min(st.p,q.goal.n):0;return rlLine('',esc(q.n),st&&st.c?'✓':`${v}/${q.goal.n}`,{ok:!!(st&&st.c),pct:v/q.goal.n})}).join('')}</div>`}
  else if(n.t==='chest')body=p.chests[n.id]?`<p class="muted">Empty.</p>`:`<button class="btn pri" data-a="rlChest" data-v="${n.id}">Open${rlKeyF()}</button>`;
  else if(n.t==='shrine'){const b=n.buff,up=`+${b[1]}${RL_STAT[b[0]].p?'%':''} ${RL_STAT[b[0]].n}`;body=`<p><b>${up}</b> for all your champions, for good.</p>${p.shr[n.id]?'<p class="good">✓ Active</p>':`<button class="btn pri" data-a="rlShrine" data-v="${n.id}">Pray</button>`}`}
  else if(n.t==='dungeon'){const D=RL_DUNGEON[n.id],R=rlUI();
    body=`<div class="rl-tiers">${RL_DUNGEON_TIERS.map((t,i)=>{const ok=i===0||p.clr[n.id+':'+(i-1)];return`<button class="pill" data-a="rlTier" data-v="${i}" aria-pressed="${R.tier===i}" ${ok?'':'disabled'}>${t.n} · Lv ${t.lv}</button>`}).join('')}</div><p class="muted">Drops a Skill Tome and ${D.sets.map(k=>RL_SETS[k].n).join(', ')} gear.</p>
    <button class="btn pri" data-a="rlFight" data-v="${n.id}" ${c.energy&&en<cost?'disabled':''}>Enter · ${RL_ICON.energy}${cost}</button>`}
  return`<div class="rl-npanel"><div class="row" style="justify-content:space-between"><span class="rl-ntype">${{town:'Village',battle:'Battle',elite:'Elite battle',boss:'Boss',chest:'Treasure',shrine:'Shrine',dungeon:'Dungeon',tower:'Tower'}[n.t]}${n.lv?' · Level '+rlNodeLv(p,n):''}</span><button class="btn sm" data-a="rlNodeClose" aria-label="Close">✕</button></div><h3>${esc(n.n)}</h3>${body}</div>`;
}
/* One line of a window: a picture, a name and a value, with a thin bar for progress (pct, 0 to 1). ok: done, a check mark.
   act and v make it a button with an arrow, which leads the student to it. Lines go inside .rl-lns */
function rlLine(ic,n,v,o={}){const h=`${ic}<span>${n}</span><b class="num">${o.ok?'✓':v}</b>${o.act&&!o.ok?RL_ARROW:''}${o.pct==null?'':`<u style="width:${Math.min(100,o.pct*100)}%"></u>`}`,c=(o.ok?'ok ':'')+(o.on?'on':'');
  return o.act&&!o.ok?`<button class="${c}" data-a="${o.act}" data-v="${o.v}"${o.w?` data-w="${o.w}"`:''}>${h}</button>`:`<div class="${c}">${h}</div>`}
const RL_ARROW='<svg class="rl-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 19-8-4.500L4 21z"/></svg>';
// Albert's rule: travel goes to villages only, and only ones the student has walked to
const rlCanTravel=(p,id)=>!!RL_N[id]&&RL_N[id].t==='town'&&!!p.vis[id]&&rlNodeOpen(p,id);
function rlNearVillage(p,id){const n=RL_N[id];return RL_NODES.filter(t=>rlCanTravel(p,t.id)).sort((a,b)=>Math.hypot(a.x-n.x,a.y-n.y)-Math.hypot(b.x-n.x,b.y-n.y))[0]}
function rlTravel(s,p,to){if(!rlCanTravel(p,to)){toast('You can only travel to villages you have visited');return}if(p.pack){toast('The pack is too heavy to travel with. Walk to a village and open it first.');return}rlVisit(p,to);const f=rlSt(p).side.flame,out=f&&f.s&&!f.done;if(out)f.s=0;   // the flame of The Cold Forge has to be walked to Marta
  rlArrive(s,p,to,out&&'The flame went out on the way. It has to be carried on foot. There is always another one at the shrine.')}
// the end of a trip on the map: the student is set down there in the 3D world. say: a line to read on arrival
function rlArrive(s,p,to,say){const R=rlUI();R.v='world';R.node=null;p.wpos=null;RL3.cmd={k:'go',id:to,...(say?{say}:{})};rlSave(s.id);render()}
/* ---------- the 3D world (realm3d.html) ----------
   The world page sits in a frame that fills the screen, and talks to the
   Realm through window.__rlWorld: it asks for the map and progress, and
   reports reaching a place, touching a wandering monster, opening a hidden
   chest, and where the student is standing. Everything that changes
   progress happens here, with the same rules as the flat map. */
const RL3={wrap:null,f:null,panel:null,stop:null,lastWild:null,panelKey:''};
const RL3_ROAD={g:'#c8a870',e:'#3a2620',t:'#e6d6a8',l:'#fff2cf',d:'#4a3a5a',s:'#b7c6d6',a:'#d8c8a0'};
function rl3dData(){
  const s=S(ui.sId),p=P_(),base=rlMapBase(),regs={},land={},mons={};
  for(const r in RL_REG){const R=RL_REG[r];regs[r]={n:R.n,el:R.el,lv:rlRegLv(p,r),open:rlRegOpen(p,r),req:R.req.map(id=>RL_N[id].n).join(' and '),poly:base.regs[r].poly};
    land[r]=Object.assign({},(typeof RL_LAND!=='undefined'&&RL_LAND[r])||{lo:R.tint,hi:R.tint,beach:'#d9c98f'},{road:RL3_ROAD[r]});
    const seen={};mons[r]=R.pool.filter(([id,el])=>{const k=id+el;if(seen[k])return false;return seen[k]=1}).map(([id,el])=>({id,el}))}
  const nodes=RL_NODES.map(n=>({id:n.id,n:n.n,x:n.x,y:n.y,t:n.t,reg:n.reg,lv:n.lv||0,boss:n.boss||null,
    seen:!!p.seen[n.id],vis:!!p.vis[n.id],open:rlNodeOpen(p,n.id),clr:p.clr[n.id]||0,done:!!((n.t==='chest'&&p.chests[n.id])||(n.t==='shrine'&&p.shr[n.id]))}));
  const eq=s.equip,key=JSON.stringify(eq);
  const d={nodes,edges:RL_EDGES,regs,land,mons,el:Object.fromEntries(Object.entries(RL_EL).map(([k,v])=>[k,v.c])),
    npc:Object.fromEntries(RL_NODES.filter(n=>n.t==='town').map(n=>[n.id,rlFolk('merchant '+n.id)])),folk:Object.fromEntries(RL_NODES.filter(n=>n.t==='town').map(n=>[n.id,rlVillagers(n.id)])),wch:Object.assign({},p.wch||{}),hunt:RL_HUNT,finds:Object.assign({},p.finds||{}),lamps:rlLamps(p),song:rlSong(),clock:rlNow()-Date.now(),seenKey:Object.keys(p.seen).length,
    me:{key,look:lookOf(eq),mount:p.mount||null,pos:p.pos,wpos:p.wpos||null},
    lastWild:RL3.lastWild};
  RL3.lastWild=null;return d;
}
function rl3dBridge(){
  window.__rlWorld={
    data:()=>rl3dData(),
    ready(){},
    spot(id){const p=P_();if(!p||p.seen[id])return;p.seen[id]=1;rlSave(ui.sId)},
    visit(id){const p=P_();if(!p||!rlNodeOpen(p,id))return;rlVisit(p,id);rlSave(ui.sId);rl3dPush()},
    near(id){const p=P_(),R=rlUI();if(!p)return;if(id&&rlNodeOpen(p,id)){if(!p.vis[id]){rlVisit(p,id);rl3dPush()}else p.pos=id;rlSave(ui.sId)}R.node=id||null;rl3dPanel()},
    wild(o){return rlLaunchWild(o)},
    chest(id,r){return rl3dChest(id,r)},
    find:id=>rl3dFind(id),read(id,x){const F=RL_FINDS[id],p=P_(),c='cl'+id.slice(2);if(id.startsWith('bu-')&&!(p.finds=p.finds||{})[c]){p.finds[c]=1;rlSave(ui.sId);rl3dPush()}rlScene({card:1,t:F.book||F.t,d:F.note(x),pics:F.pics&&F.pics()});rlSceneShow()},spell:()=>rl3dSpell(),
    game(text,most,go){rlScene({quiz:1,talk:[['dot',text]],opts:[...Array.from({length:most},(_,i)=>['Take '+(i+1),()=>go(i+1)]),['Not now',()=>{}]]});rlSceneShow()},
    tip:id=>rlDotSays(RL_FINDS[id].tip?RL_FINDS[id].tip:id==='pz-g'?`Listen, Keeper. I think the ${rlSong()[0]} rings first.`:id==='pz-t'?'Say it out loud while they sing. And if you wait a moment, I think the next one will shine for you.':id==='pz-l'?'Start at the end! Set the mirror next to the chest first, then work your way back to the lamp.':id==='pz-d'?'Try this: pretend the key is under the sun stone, and count how many stones would be telling the truth. Wrong number? Pretend the next one!':id==='pz-s'?'He can’t win when four crystals are left and it is his turn. So leave him four! And to get there, leave him eight before that.':id==='pz-a'?'See the page that shines? I would start there. And look for the corners first: it is easy to forget one and never get back to it.':'The big bowls burn the longest. Light the biggest one first and the smallest one last!'),
    lamps:o=>rlLampCamp(o),
    openHere:rlOpenHere,
    sound:()=>rlSoundNow(),
    savePos(mx,my){const p=P_();if(!p)return;p.wpos=[Math.round(mx),Math.round(my)];rlSave(ui.sId)},
    openMap(){rlMenuOpen('map')},
    menuKey:code=>rlMenuKey(code),
    mapPick:id=>rlMapPick(id),placeIcon:t=>rlNodeIcon(t),
  };
}
// wandering monster: one wave of its kind and its neighbours, a little energy
function rlLaunchWild(o){const s=S(ui.sId),p=P_(),R=rlUI(),c=rlCfg();if(!p||!p.team.length)return{ok:false,msg:rlNoTeam()};
  const cost=2;if(c.energy&&rlEnergy(p)<cost)return{ok:false,msg:`Not enough energy to fight. It refills 1 every ${c.energyMin} minutes.`};
  const reg=RL_REG[o.reg],lv=Math.max(1,o.lv|0),wave=rlWildWave(o.reg,o.mon,lv,rlSeed(o.key+Date.now()));
  if(c.energy)p.energy-=cost;rlSave(s.id);RL3.lastWild={key:o.key,won:false};R.node=null;
  rlStartBattle(s,p,{lv,fee:c.energy?cost:0,kind:'battle',wild:o.key,reg:o.reg,title:'Wild '+(RL_MON[o.mon.id]?RL_MON[o.mon.id].n:'monster'),el:reg.el},p.team.map(id=>rlHeroUnit(p,id)),[wave]);rlLvMonOn(o.key,o.x,o.z);
  return{ok:true}}
// hidden chests: better loot in later regions. A found one comes back in another hiding place after RL_HUNT, for less: a quarter of the gold. The last one of a land brings a white summon stone.
// p.wch[id]: how often it was found and when. A 1 is from before they came back
const RL_HUNT=30*60e3;
function rl3dChest(id,r){const p=P_();if(!p)return'';p.wch=p.wch||{};const w=p.wch[id],n=w?w.n||1:0;if(w&&rlNow()-(w.at||0)<RL_HUNT)return'';p.wch[id]={n:n+1,at:rlNow()};
  const tier={g:1,e:2,t:2,l:3,d:3,s:3,a:4}[r]||1,rw=n?{gold:150*tier*tier}:{gold:600*tier*tier,...rlHiddenFound(p,r)===RL_HIDDEN&&{stones:1}};if(Math.random()<(n?.1:.3))rw.find=[r];
  const got=rlReward(p,rw);rlSave(ui.sId);
  // a card every time, also for one that came back (Albert, Dec 26, 2026: "should be a popup every time")
  const f=rlHiddenFound(p,r),L=RL_REG[r].n;
  rlScene({card:1,t:'Hidden chest',s:'',d:n?`You found this chest before. It came back in a new hiding place in ${L}.`:f<RL_HIDDEN?`${f} of ${RL_HIDDEN} found in ${L}.`:`You found all ${RL_HIDDEN} in ${L}!`,got});rl3dPush();rlSceneShow();return''}
const RL_HIDDEN=8,rlHiddenFound=(p,r)=>Object.keys(p.wch||{}).filter(k=>k.startsWith('h'+(r||''))).length;   // how many of a land's hidden chests (or of all) were found at least once
/* What stands off the roads in the seven lands (realm-finds.js), paid once each. t: over the card, d: what Dot says, note: what the stone beside it says,
   key: one of the three keys to the captain's chest. letter: one of the four letters of the lost name. ember: one of the three that melt the frozen chest. view: one of the three places in the picture book,
   which shows their pictures (pics) under its own title (book).
   p.finds[id]: 1 when found or solved. p.finds['cl-g']: the riddle of the buried chest bu-g was read */
const RL_FINDS={
  'lm-g':{t:'The giant turtle',d:'It lay down for a nap so long ago that trees grew on its back. Shh, let it sleep. You can see all of Greenhollow from here!',rw:{gold:200}},
  'lm-e':{t:'The dragon skull',d:'And this is only its head! Even the hot wind goes quiet around it. From here you can see all of Emberpeak.',rw:{gold:800}},
  'pz-g':{t:'The song of the wind',d:'You played it! I have not heard that song since before the ink ran out.',note:()=>rlSongTold(),rw:{gold:800}},
  'pz-e':{t:'The five fires',d:'All five at once! You were faster than the wind.',note:()=>'All five bowls must burn at the same moment. The wind here blows small fires out first.',rw:{gold:3200,stones:1}},
  'sc-g':{t:'A boat on the shore',d:'The ashes are still warm. Somebody slept here last night, and walked off toward the trees.',rw:{gold:100}},
  'sc-e':{t:'An egg in the ashes',d:'It is warm, and something in it is knocking. Let’s leave it here. Its mother will be back soon.',rw:{gold:400}},
  'lm-t':{t:'The great ship',d:'She sailed so far inland that nobody knows how. Look, you can see the whole coast from up here!',rw:{gold:800}},
  'pz-t':{t:'The singing shells',d:'Five shells, and you kept every one in your head! I lost count after two.',note:()=>'When the sea draws back, the shells sing. Touch them in the same order before the sea returns. They sing three times, and each song is longer.',rw:{gold:3600}},
  'k1-t':{t:'The forgotten catch',key:1,d:'Somebody hung these fish up to dry and never came back. And look what this one swallowed!',rw:{gold:300}},
  'k2-t':{t:'The giant shell',key:1,d:'You put your whole arm in there? I would have looked for a stick. No pearl, but this is better!',rw:{gold:300}},
  'k3-t':{t:'Under the flag',key:1,d:'Pirates always dig under a flag. It is like writing “look here” in the sand!',rw:{gold:300}},
  'ch-t':{t:'The captain’s chest',d:'Three keys, three far corners of the coast, and you found them all. The captain would shake your hand!',note:()=>rlKeysTold(),rw:{gold:3000,stones:1,find:['t']}},
  'lm-l':{t:'The giant sundial',d:'It tells the time for the whole land. It says it is exactly now! From up here you can see every tower of Lumen Spires.',rw:{gold:1500}},
  'pz-l':{t:'The four mirrors',d:'All the way around and right into the crystal! Even the light looks proud of itself.',note:()=>'Lead the light from mirror to mirror, all the way around, until it reaches the crystal over the chest. But take care: every mirror you turn also turns the one before it.',rw:{gold:6000}},
  'r1-l':{t:'The runaway light',d:'It is warm, and it giggles! Hey, come back! It flew south, past Dawn Stair, to the bench where a singer used to practice.',rw:{gold:500}},
  'r2-l':{t:'The singer’s bench',d:'It sat on the music stand as if it could read the notes. Now it is off to the shore south of Sunspire. Something shiny stands there.',rw:{gold:500}},
  'r3-l':{t:'The mirror by the sea',d:'It thought it had found a friend, but it was only a mirror. Now it flies north, past the Light Shrine, to the big lens on the shore.',rw:{gold:500}},
  'r4-l':{t:'The great lens',d:'For a moment it was as big as the sun! I think it is looking for its lamp. There is a dark one on the west shore, between the Prism Garden and the Gleaming Vault.',rw:{gold:500}},
  'ch-l':{t:'The light comes home',d:'Look, the lamp burns again! It never ran away. It was lost, and you walked it all the way home.',note:()=>rlStrayTold(),rw:{gold:5000,stones:1,find:['l']}},
  'lm-d':{t:'The lantern tree',d:'Somebody hung a lantern in it for every name they did not want to forget. From up here all of Hollowmere looks a little less dark!',rw:{gold:1500}},
  'pz-d':{t:'The whispering stones',d:'You found the key by thinking! Now the stones have nobody left to fool.',note:x=>`A key lies under these stones, in three pieces${x.round?`, and you have ${x.round} of them`:''}. Listen to all four, then dig under one. ${x.rule}`+x.said.map(([k,t])=>`\nThe ${k} stone: “${t}”`).join(''),rw:{gold:6000}},
  'n1-d':{t:'A chair by the sea',letter:0,d:'Somebody liked to read here, with the sea right behind them. They scratched a letter into the wood!',rw:{gold:500}},
  'n2-d':{t:'The forgotten soup',letter:1,d:'It still cooks, and nobody comes to eat it. I would not either. But look, there is a letter on the spoon!',rw:{gold:500}},
  'n3-d':{t:'The forgotten globe',letter:2,d:'Hollowmere is missing on it. Somebody wrote a letter there instead.',rw:{gold:500}},
  'n4-d':{t:'The boat with no name',letter:3,d:'Boats always have a name on the side. On this one, only a single letter is left.',rw:{gold:500}},
  'ch-d':{t:'A name comes home',d:'That is it! The letterbox has a name again, and tomorrow there will be mail in it. I will write the first letter myself!',note:()=>rlLettersTold(),rw:{gold:5000,stones:1,find:['d']}},
  'lm-s':{t:'The blue mammoth',d:'It walked all the way up here and then stood still to listen. That was a very long winter ago. From its back you can see all of Frostfall!',rw:{gold:2000}},
  'pz-s':{t:'The snowman’s game',d:'He has been practicing all winter, and you beat him! He says it is because his hands are cold.',note:()=>'You and the snowman take turns. Each takes one, two or three crystals from the table. Whoever takes the last crystal wins. Win three rounds, and the chest opens.',rw:{gold:7000}},
  'b1-s':{t:'An ember under the snow',ember:1,d:'It is still warm after all this time! Somebody buried it here so that the wind could not blow it out.',rw:{gold:600}},
  'b2-s':{t:'An ember behind the shrine',ember:1,d:'Ooh, that is nice and warm. Can we keep it? No? Oh, right, the chest.',rw:{gold:600}},
  'b3-s':{t:'An ember by the sea',ember:1,d:'So much snow, and right in the middle of it something that never gave up!',rw:{gold:600}},
  'ch-s':{t:'The frozen chest',d:'Three small fires, and even the oldest ice lets go. Leave them in the bowl. Somebody else will be cold tonight.',note:()=>rlEmbersTold(),rw:{gold:6000,stones:1,find:['s']}},
  // the chests at the top of the steps that nobody can see: opened once, and then the steps are gone
  'up-g':{t:'A chest in the air',d:'I saw you walk up into the sky! There was nothing under your shoes. Do it again! Oh, the steps are gone.',rw:{gold:800}},
  'up-e':{t:'The chest over the ashes',d:'Six steps made of nothing, and you trusted every one. I kept my eyes shut the whole time!',rw:{gold:3200}},
  'up-t':{t:'The chest over the coast',d:'Even the gulls looked confused. They have to flap to get up here, you know!',rw:{gold:3600,find:['t']}},
  'up-l':{t:'The chest in the light',d:'In a land full of light, somebody hid a whole staircase. And you climbed it one jump at a time!',rw:{gold:5000,find:['l']}},
  'up-d':{t:'The chest over the mist',d:'Somebody forgot these steps so hard that they turned invisible. Your feet remembered them anyway!',rw:{gold:5000,find:['d']}},
  'up-s':{t:'The chest above the snow',d:'Ten steps, higher than the pines! I counted them, and then I stopped looking down. The wind says you earned this.',rw:{gold:6000,find:['s']}},
  'lm-a':{t:'The giant inkwell',d:'Every story in the Archive came out of this one, and there is still a little ink at the bottom. From up here you can see the whole land. We walked all the way to the last page!',rw:{gold:2500}},
  'pz-a':{t:'One long line',d:'Three times you wrote on every page and never stopped. I think the Archive has waited a long time for somebody who finishes a line.',note:()=>'Write one line over these stone pages with your feet. Step on every page, and on none of them twice. One step back is allowed. Three whole lines open the chest.',rw:{gold:9000}},
  'ch-a':{t:'The picture book',book:'An old picture book',d:'All three pictures, and you stood in every one of them! Whoever drew this book wanted somebody to come and look.',note:()=>rlViewsTold(),pics:()=>Object.keys(RL_VIEWS).map((k,i)=>[`art/finds/view-${i+1}.webp`,(P_().finds||{})[k]?'✓ Found':'Where is this?']),rw:{gold:8000,stones:1,find:['a']}},
  'v1-a':{t:'The first picture',view:1,d:'This is it! The same tower, the same road. Somebody sat right here and drew all of it.',rw:{gold:700}},
  'v2-a':{t:'The second picture',view:1,d:'Hold the picture up … a bit to the left … yes! It fits like a window.',rw:{gold:700}},
  'v3-a':{t:'The third picture',view:1,d:'They even drew it from the far end of the land, where nobody ever goes. Except us!',rw:{gold:700}},
  'up-a':{t:'The chest above the last land',d:'Eleven steps, the highest of them all! There is nothing over us now but sky. And a chest, of course.',rw:{gold:7000,stones:1,find:['a']}},
  // the buried chests: a riddle on a stone (note), and what Dot says after every third wrong hole (tip). Where they lie: BURIED in realm-finds.js
  'bu-g':{t:'The chest in the earth',d:'You dug it up! I was sure it was only a very square potato.',note:()=>'I buried a chest, and I will not tell you where! Fine, one clue: find the boat that will never swim again. Then walk toward the setting sun and count ten big steps. You may borrow my shovel.',tip:'The sun goes down in the west. That is left on your map. So: left of the boat!',rw:{gold:600}},
  'bu-e':{t:'The chest under the ashes',d:'Even the chest is warm! Good thing you did not dig any deeper.',note:()=>'My chest sleeps in the warm earth. Something else sleeps nearby, and it knocks on its shell from the inside. Stand beside it, turn north, and count fourteen big steps. Take my shovel, and be quiet.',tip:'An egg knocks from the inside! From its nest, go north. That is up on your map.',rw:{gold:2400}},
  'bu-t':{t:'The chest in the sand',d:'Sand in my eyes, sand in my ears, and I do not even have ears! But look what you found!',note:()=>'The biggest shell on this coast has no pearl. I know, because I looked. So I left something better close by. Turn your back to the open sea there, walk toward the rising sun, and count sixteen big steps. The shovel is yours.',tip:'The giant shell lies on the west shore. The sun comes up in the east, so go right on your map!',rw:{gold:2700,find:['t']}},
  'bu-l':{t:'The chest in the shadow',d:'In a land full of light, it was hidden by a shadow. That is clever! But you are more clever.',note:()=>'Here even the light keeps secrets. When the sun stands high in the south, one long shadow points at my chest. The giant that throws it tells the time for the whole land. Count twelve big steps from its middle. The shovel is yours.',tip:'The giant sundial! When the sun is in the south, a shadow falls the other way: north, up on your map.',rw:{gold:3800,find:['l']}},
  'bu-d':{t:'The chest nobody remembered',d:'Somebody buried this, and then forgot the place, the chest and the shovel. You remembered it for them!',note:()=>'I buried a chest, and then I forgot where. I only remember how I rested afterward, on a chair by the sea. From that chair the chest lies fourteen big steps away, on the side where the sun never stands. Take my shovel. I forgot what it is for.',tip:'A chair by the sea, on the north shore! The sun is never in the north, so that is where the chest lies. Up on your map!',rw:{gold:3800,find:['d']}},
  'bu-s':{t:'The chest under the snow',d:'My feet froze three times while you were digging. But you never stopped. Look, it was worth it!',note:()=>'The biggest animal of this land has not moved for a thousand winters. It is blue, and it is not even cold! Start at its feet. A needle that always points north is of no use here: go exactly the other way, eighteen big steps from its middle. Take my shovel. My hands are too cold for it.',tip:'The blue mammoth! The other way from north is south. That is down on your map.',rw:{gold:4500,find:['s']}},
  'bu-a':{t:'The last buried chest',d:'The very last chest in the ground! Somebody was sure that a reader would come and find it. That was you!',note:()=>'Every story in this land came out of one giant thing, and its feather is still red. Stand beside it with your right hand toward the rising sun. Now walk straight ahead, and count four times four big steps from its middle. The shovel is yours, reader.',tip:'The giant inkwell! If the sun comes up at your right hand, you are looking north. That is up on your map. Four times four steps!',rw:{gold:5200,find:['a']}}};
// the three places in the Archive's picture book, and what it says about them. After two are found it tells where the last one is
const RL_VIEWS={'v1-a':'on the west shore, between the Index Corridors and the Sentinel','v2-a':'on the southwest shore, between the Hall of Records and the Archive Steps','v3-a':'on the north shore, on the way from the Sentinel to The Blank'};
const rlViewsTold=()=>{const F=P_().finds||{},L=Object.keys(RL_VIEWS).filter(k=>!F[k]);return L.length>1?'Three old pictures of the Archive. A small stand marks each place where somebody sat and drew. No footprints lead there. Find all three, and the chest opens.':L.length?`Only one picture is left. It was drawn ${RL_VIEWS[L[0]]}.`:'You have stood in all three pictures. The chest is waiting.'};
// where the embers of Frostfall lie, for the stone beside the frozen chest
const RL_EMBERS={'b1-s':'on the west shore, between the Aurora Shrine and Frostgate Pass','b2-s':'in the trees behind the Aurora Shrine, near the northwest shore','b3-s':'on the east shore, south of Howling Ridge'};
const rlEmbersTold=()=>{const F=P_().finds||{},L=Object.keys(RL_EMBERS).filter(k=>!F[k]);return L.length?'Only three embers melt this ice. They lie under the snow, and no footprints lead to them. Dot feels it when you come close. '+(L.length<3?'Still missing: ':'')+L.map((k,i)=>(i||L.length<3?'one ':'One lies ')+RL_EMBERS[k]).join('; ')+'.':'All three embers burn in the bowl, and the ice is gone.'};
// where the runaway light of Lumen Spires waits, for the stone beside its lamp
const RL_STRAY={'r1-l':'at the giant sundial','r2-l':'at a singer’s bench on the south shore, past Dawn Stair','r3-l':'at a mirror on the shore south of Sunspire','r4-l':'at a big lens on the shore north of the Light Shrine'};
const rlStrayTold=()=>{const F=P_().finds||{},k=Object.keys(RL_STRAY).find(k=>!F[k]);return k?'The light of this lamp has run away, and without it the chest stays shut. It was last seen '+RL_STRAY[k]+'.':'The light is home, and the chest is open to whoever brought it.'};
const RL_KEYS={'k1-t':'where fish hang up to dry, on the northwest shore, behind the Tide Shrine','k2-t':'in the mouth of the giant shell, on the west shore','k3-t':'under the flag, among the palms between Coral Shallows and the Abyss Grotto'};
const rlKeysTold=()=>{const F=P_().finds||{},L=Object.keys(RL_KEYS).filter(k=>!F[k]);return L.length?'Three keys for three locks. '+(L.length<3?'Still missing: ':'')+L.map((k,i)=>(i||L.length<3?'one ':'One ')+RL_KEYS[k]).join('; ')+'.':'You have all three keys. The chest is waiting.'};
/* The lost name of Hollowmere: every student has their own, in mixed letters. Only names whose letters make no other name */
const RL_LOSTNAMES=['HUGO','OTIS','NOAH','LUCY','RUBY','THEO','JUNE','HOPE','IVAN'];
const rlLost=()=>{const r=rlSeed('name '+ui.sId),name=RL_LOSTNAMES[r()*RL_LOSTNAMES.length|0];let L;do{L=[...name];for(let i=4;i>1;){const k=r()*i--|0;[L[i],L[k]]=[L[k],L[i]]}}while(L.join('')===name);return{name,mix:L}};
const RL_LETTERS={'n1-d':'on a chair on the north shore, between the Forgotten Crypt and the Night Archive','n2-d':'by a kettle that still steams, on the west shore, south of the Forgotten Crypt','n3-d':'by a globe in the woods between the Moonless Path and the Shadow Shrine','n4-d':'in a boat on the east shore, past Hollow Knight’s Rest'};
const rlLettersTold=()=>{const F=P_().finds||{},L=Object.keys(RL_LETTERS).filter(k=>!F[k]),M=rlLost().mix.filter((_,i)=>F[`n${i+1}-d`]);return'The Wraith wiped the name off this letterbox, and the chest opens only for its owner’s name. '+(M.length?`Your letters: ${M.join(', ')}. `:'Four things still hold a letter each. ')+(L.length?'Look '+L.map(k=>RL_LETTERS[k]).join('; ')+'.':'Now put them in the right order.')};
// the letters are put in order one by one, s: what stands on the letterbox so far. The last one falls into place by itself
function rl3dSpell(s=''){const{name,mix}=rlLost(),left=mix.filter(c=>!s.includes(c));if(left.length===1)s+=left.pop();
  if(!left.length){if(s===name)return rl3dFind('ch-d');RL3.spelt=(RL3.spelt||0)+1;rlScene({talk:[['dot',`“${s[0]+s.slice(1).toLowerCase()}”? The letters fade away again. That was not it.`+(RL3.spelt>1?` I have a feeling it starts with ${name[0]}.`:'')]]});return rlSceneShow()}
  rlScene({quiz:1,talk:[['dot',s?`${[...s.padEnd(4,'_')].join(' ')}  And then?`:'Four letters and one name. Which letter comes first?']],opts:[...left.map(c=>[c,()=>rl3dSpell(s+c)]),['Not now',()=>{}]]});rlSceneShow()}
function rl3dFind(id){const p=P_(),F=RL_FINDS[id];if(!p||!F)return;p.finds=p.finds||{};if(p.finds[id])return;p.finds[id]=1;
  const n=Object.keys(RL_KEYS).filter(k=>p.finds[k]).length,m=Object.keys(RL_LETTERS).filter(k=>p.finds[k]).length,e=Object.keys(RL_EMBERS).filter(k=>p.finds[k]).length,w=Object.keys(RL_VIEWS).filter(k=>p.finds[k]).length;
  rlScene({card:1,t:F.t,s:'',d:'Dot: “'+F.d+'”'+(F.key?` You have ${n<3?n+' of the 3':'all three'} keys to the chest beside the great ship.`:'')+(F.letter>=0?` You found the letter ${rlLost().mix[F.letter]}. ${m<4?`That is ${m} of 4.`:'That is all four! Take them to the letterbox by the lantern tree.'}`:'')+(F.ember?e<3?` That is ${e} of 3 embers for the frozen chest between Frostgate Pass and Hearthfrost.`:' That is all three! Go to the frozen chest between Frostgate Pass and Hearthfrost.':'')+(F.view?w<3?` That is ${w} of 3 pictures.`:' That is all three! Go back to the picture book beside the Tower of Trials.':''),got:[...F.key?[{k:'bit',pic:'key-captain',b:`${n} of 3`,n:'captain’s keys'}]:F.letter>=0?[{k:'bit',ch:rlLost().mix[F.letter],b:`${m} of 4`,n:'letters'}]:F.ember?[{k:'bit',pic:'ember',b:`${e} of 3`,n:'embers'}]:[],...rlReward(p,F.rw)]});rlSave(ui.sId);rl3dPush();rlSceneShow()}
// the order of Greenhollow's wind chimes: every student has their own. The stone tells it in three steps that fit one order only
const rlSong=()=>{const r=rlSeed('song '+ui.sId),L=['sun','leaf','moon','star'];for(let i=4;i>1;){const k=r()*i--|0;[L[i],L[k]]=[L[k],L[i]]}return L};
const rlSongTold=()=>{const[a,b,c,d]=rlSong();return`The ${d} rings last. The ${b} comes right after the ${a}. The ${c} waits for the ${b}.`};
function rl3dPush(){try{RL3.f&&RL3.f.contentWindow&&RL3.f.contentWindow.__rlUpdate&&RL3.f.contentWindow.__rlUpdate(rl3dData())}catch(e){console.warn(e)}}
// the place panel sits on top of the 3D world, outside the frame
function rl3dPanel(){if(!RL3.panel)return;const R=rlUI(),s=S(ui.sId),p=P_(),n=R.node&&RL_N[R.node];
  const html=n&&p?rlNodePanel(s,p,n):'';
  if(html!==RL3.panelKey){RL3.panelKey=html;RL3.panel.innerHTML=html}
  try{RL3.f.contentDocument.body.classList.toggle('card',!!html)}catch(e){}rlHudSync()}   // on a sideways phone the world's words make room for the card
function rl3dPlace(){if(RL3.wrap)RL3.wrap.style.display=document.getElementById('rl3d')?'block':'none'}
function rl3dKey(e){if(!RL3.f||RL3.wrap.style.display==='none'||rlMenuPauses())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;if(document.querySelector('.modal'))return;
  if(e.code==='Space'&&(RLSC.on||t&&t.closest&&t.closest('button,a,summary,[role=button]')))return;   // Space presses the button in focus, and turns the page of a scene
  if(!/^(Key[WASDQEFRB]|Digit|Arrow|Shift|Space)/.test(e.code)||(/^(KeyF|Digit)/.test(e.code)&&(e.ctrlKey||e.metaKey)))return;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();try{RL3.f.contentWindow.__rlKey(e.code,e.type==='keydown')}catch(_){}}
// these windows cover the world. It goes on behind them, as behind the menu, and the student stands still (covered in realm3d.html), unless the scene at the bench or the pot is playing in it
const rlModalPauses=()=>{const M=rlUI().modal;if(!M||!['craft','who','cook','market'].includes(M.t))return false;const F=rlForge();return!(F&&F.on)};
function rl3dSync(){
  const slot=document.getElementById('rl3d'),onRealm=ui.mode==='student'&&ui.sTab==='realm';
  if(!onRealm){if(RL3.stop)RL3.stop();return}
  if(!slot){if(RL3.wrap){rl3dPlace();try{const W=RL3.f.contentWindow,b=rlUI().b;W.__rlVisible(false);if(b&&!b.res&&RL3.nap!==b){RL3.nap=b;W.__rlRest(true)}}catch(e){}rlMusicStep()}return}
  if(!RL3.wrap){
    rl3dBridge();const w=document.createElement('div');w.className='rl3d-wrap';
    const comic=()=>RlComic.open('world',{label:'The Realm'}),files=setInterval(()=>{let n=0;try{n=f.contentWindow.performance.getEntriesByType('resource').length}catch(e){}const c=RlComic.get('world');if(!c)return;c.set(Math.min(.3,.03+n*.007));if(c.p>=.3)clearInterval(files)},150);   // the page's own files, about 40 of them; from there realm3d.html tells the rest
    const f=document.createElement('iframe');f.className='rl3d-frame';f.title='The Realm in 3D';f.allow='fullscreen';
    const pn=document.createElement('div');pn.className='rl3d-panel';w.append(f,pn);document.body.appendChild(w);rlFrame(f,'realm3d.html?v='+(typeof siteV==='function'?siteV():''),{id:'world',name:'The Realm',open:comic});RL3.wrap=w;RL3.f=f;RL3.panel=pn;RL3.panelKey='';
    const tick=setInterval(()=>{rl3dPlace();rlHudSync();rlMusicStep()},400);
    addEventListener('keydown',rl3dKey,true);addEventListener('keyup',rl3dKey,true);
    setTimeout(()=>{try{f.focus()}catch(e){}},400);
    RL3.stop=()=>{clearInterval(tick);clearInterval(files);{const c=RlComic.get('world');if(c)c.drop()}removeEventListener('keydown',rl3dKey,true);removeEventListener('keyup',rl3dKey,true);w.remove();RL3.wrap=RL3.f=RL3.panel=RL3.stop=null;window.__rlWorld=null;rlMusicStep()};
  }else{try{const W=RL3.f.contentWindow;W.__rlVisible(true);W.__rlCover(rlMenuPauses()||rlModalPauses());W.__rlSound(rlSoundNow())}catch(e){}rl3dPush()}
  try{const m=rlUI().v==='map';if(RL3.f.contentWindow.__rlMap&&!RL3.f.contentWindow.__rlMap(m)&&m)setTimeout(()=>{if(rlUI().v==='map'){toast('There is no map inside the labyrinth');rlMenuClose()}},0)}catch(e){}
  rl3dPlace();rl3dPanel();
}


/* ---------- heroes ---------- */
function rlHeroCard(p,id,o){const h=RL_H[id],m=p.heroes[id];const inTeam=p.team.indexOf(id);
  if(!m&&!o&&rlAdOn())return`<button class="rl-hcard r${h.r} unowned ad" data-a="rlAdGet" data-v="${id}"><div class="rl-pframe r${h.r}">${rlHeroSVG(id,{motes:false})}</div><div class="rl-hc-name"><b>${esc(h.n)}</b></div><div class="rl-hc-sub">${rlStars(h.r)}<b>Get</b></div></button>`;
  return`<button class="rl-hcard r${h.r}${m?'':' unowned'}${o&&o.sel?' sel':''}${inTeam>=0&&m?' onteam':''}" data-a="${o&&o.act||'rlHero'}" data-v="${id}" ${m?`title="${esc(crName(id,m.st))}"`:'disabled'}${m&&!o?` data-drag="hero" data-id="${id}"`:''}><div class="rl-pframe r${h.r}">${m?rlHeroSVG(id,{motes:false}):`<div class="rl-sil">${rlHeroSVG(id,{motes:false})}</div>`}</div>${inTeam>=0&&m?`<span class="rl-tslot">${inTeam===0?'Leader':'Team'}</span>`:''}<div class="rl-hc-name">${rlElChip(h.el)}<b>${m?esc(h.n):'???'}</b></div><div class="rl-hc-sub">${m?`${rlStars(h.r)}<span class="num">Lv ${m.lv}</span>`:`${rlStars(h.r,'dim')}`}</div></button>`}
function rlHeroes(s,p){
  const R=rlUI(),owned=Object.keys(p.heroes);
  if(R.hero&&p.heroes[R.hero])return rlHeroDetail(s,p,R.hero);
  const list=RL_HEROES.filter(h=>R.hf==='all'||h.el===R.hf).sort((a,b)=>(!!p.heroes[b.id]-!!p.heroes[a.id])||b.r-a.r||(p.heroes[b.id]?p.heroes[b.id].lv:0)-(p.heroes[a.id]?p.heroes[a.id].lv:0));
  const slots=rlSlots(p);
  const team=i=>{const id=slots[i];return id?`<div class="rl-slot filled" data-slot="${i}"><button class="rl-sbtn" data-a="rlHero" data-v="${id}" data-drag="slot" data-i="${i}" data-id="${id}" title="Drag to move, tap to open"><div class="rl-pframe r${RL_H[id].r} live">${rlHeroSVG(id)}</div><span>${p.team[0]===id?'Leader':'Slot '+(i+1)}</span></button><button class="rl-sx" data-a="rlSlotOut" data-v="${i}" aria-label="Remove ${esc(RL_H[id].n)} from team" title="Remove">×</button></div>`:`<div class="rl-slot" data-slot="${i}"><span class="rl-plus">+</span><span>${i===0?'Leader slot':'Slot '+(i+1)}</span></div>`};
  const pw=p.team.reduce((a,id)=>a+rlPower(rlHeroStats(p,id)),0);
  const lead=p.team[0]&&RL_H[p.team[0]].ld;
  return`<div class="rl-heroes"><div class="rl-sec"><div class="spread"><div><h2>Your team</h2><p class="muted">Power ${rlNum(pw)} · ${rlByHand()?'Hold and drag':'Drag'} to change${lead?' · '+esc(rlLeadText(RL_H[p.team[0]])):''}</p></div></div><div class="rl-team">${[0,1,2,3].map(team).join('')}</div></div>
  <div class="rl-sec"><div class="spread"><div><h2>Collection</h2><p class="muted">${owned.length}/${RL_HEROES.length}</p></div><div class="row">${[].map(e=>`<button class="pill" data-a="rlHf" data-v="${e}" aria-pressed="${R.hf===e}">${e==='all'?'All':rlElChip(e)+RL_EL[e].n}</button>`).join('')}</div></div>
  ${rlAdOn()?rlAdHeroes(p):''}<div class="rl-grid">${list.map(h=>rlHeroCard(p,h.id)).join('')}</div></div></div>`;
}
/* team slots: p.slots keeps the 4 slots (with gaps); p.team is the packed list battles use */
function rlSlots(p){
  const seen=new Set();let s=Array.isArray(p.slots)&&p.slots.length===4?p.slots.slice():[null,null,null,null];
  s=s.map(id=>id&&p.heroes[id]&&p.team.includes(id)&&!seen.has(id)?(seen.add(id),id):null);
  for(const id of p.team)if(!seen.has(id)&&p.heroes[id]){const i=s.indexOf(null);if(i<0)break;s[i]=id;seen.add(id)}
  p.slots=s;p.team=s.filter(Boolean);return s}
function rlSetSlots(p,s){p.slots=s;p.team=s.filter(Boolean);rlSave(ui.sId);render()}
function rlScroller(el){for(let n=el;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight)return n}return document.scrollingElement}
function rlTeamWire(){
  const root=document.querySelector('.rl-heroes');if(!root||root._wired)return;root._wired=true;
  root.addEventListener('dragstart',e=>e.preventDefault());
  root.addEventListener('click',e=>{if(Date.now()-(RLU.noClick||0)<400){e.stopPropagation();e.preventDefault()}},true);
  root.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;const src=e.target.closest('[data-drag]');if(!src||src.disabled)return;
    const d={id:src.dataset.id,from:src.dataset.drag==='slot'?+src.dataset.i:-1,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,on:false,over:null,pid:e.pointerId,touch:e.pointerType==='touch',timer:null,raf:0,sc:rlScroller(root)};
    const start=()=>{if(d.on)return;d.on=true;clearTimeout(d.timer);const fr=src.querySelector('.rl-pframe');
      d.ghost=document.createElement('div');d.ghost.className='rl-ghost';d.ghost.innerHTML=(fr?fr.outerHTML:'')+'<i>Remove</i>';document.body.appendChild(d.ghost);
      src.classList.add('dragging');root.classList.add('rl-dragging');if(navigator.vibrate&&d.touch)try{navigator.vibrate(15)}catch(_){}
      place();loop()};
    const place=()=>{d.ghost.style.transform=`translate(${d.cx-45}px,${d.cy-55}px)`;
      const el=document.elementFromPoint(d.cx,d.cy),sl=el&&el.closest('.rl-team [data-slot]');
      if(d.over!==sl){d.over&&d.over.classList.remove('over');d.over=sl;sl&&sl.classList.add('over')}
      d.ghost.classList.toggle('out',d.from>=0&&!sl)};
    const loop=()=>{if(!d.on)return;const h=window.innerHeight,edge=56;let v=0;if(d.over);else if(d.cy<edge)v=-(edge-d.cy)/4;else if(d.cy>h-edge)v=(d.cy-(h-edge))/4;
      if(v){d.sc.scrollTop+=v;place()}d.raf=requestAnimationFrame(loop)};
    const move=ev=>{if(ev.pointerId!==d.pid)return;d.cx=ev.clientX;d.cy=ev.clientY;
      if(!d.on){if(Math.hypot(d.cx-d.x,d.cy-d.y)<7)return;if(d.touch){stop();return}start()}
      ev.preventDefault();place()};
    const tmove=ev=>{if(d.on&&ev.cancelable)ev.preventDefault()};
    const stop=()=>{clearTimeout(d.timer);cancelAnimationFrame(d.raf);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);window.removeEventListener('touchmove',tmove)};
    const end=ev=>{if(ev.pointerId!==d.pid)return;stop();if(!d.on)return;d.on=false;
      d.ghost.remove();src.classList.remove('dragging');root.classList.remove('rl-dragging');d.over&&d.over.classList.remove('over');
      RLU.noClick=Date.now();if(ev.type==='pointercancel')return;
      const p=P_(),s=rlSlots(p).slice();
      if(d.over){const to=+d.over.dataset.slot,at=s.indexOf(d.id);if(at===to)return;if(at>=0){s[at]=s[to];s[to]=d.id}else s[to]=d.id}
      else if(d.from>=0)s[d.from]=null;else return;
      rlSetSlots(p,s)};
    if(d.touch)d.timer=setTimeout(start,230); // touch: press and hold to pick up, so swiping still scrolls
    window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);window.addEventListener('touchmove',tmove,{passive:false});
  });
}
function rlStatRows(st,base){const keys=['hp','atk','def','spd','cr','cd','acc','res'];return keys.map(k=>{const v=st[k],b=base[k],d=v-b;return`<div class="rl-srow"><span>${RL_STAT[k].n}</span><b class="num">${rlNum(b)}${RL_STAT[k].p?'%':''}</b>${d>0?`<span class="good num">+${rlNum(d)}${RL_STAT[k].p?'%':''}</span>`:'<span></span>'}</div>`}).join('')}
function rlGearChip(g,o){if(!g)return'';const S=RL_SETS[g.set];return`<span class="rl-gchip ${g.r}" style="--sc:${S.c}"><b>${RL_SLOTS[g.s].n}</b> +${g.lv}<i>${S.n}</i></span>`}
// a region set's three bonuses; the ones that n worn pieces unlock are lit (n left out: just the list)
function rlSetBonus(k,n){const S=RL_SETS[k];return`<div class="rl-setb" style="--sc:${S.c}"><b>${S.n}${n==null?' set':` ${S.reg?n:Math.min(n,S.find?4:S.pcs)} / ${S.reg?6:S.find?4:S.pcs}`}</b>${(!S.reg&&!S.find?[[S.pcs,S.d]]:[[2,S.d],[4,S.d4],...S.find?[]:[[6,S.d6]]]).map(([q,t])=>`<p class="${n==null||n>=q?'on':''}"><i>${q}</i><span>${t}</span></p>`).join('')}</div>`}
// one square gear tile: the piece in its set's colour on its rarity, or a faded outline with a plus
function rlGearTile(g,i){return g?`<span class="rl-gtile ${g.r}" style="--sc:${RL_SETS[g.set].c}"><i class="rl-gst">${'★'.repeat(RL_GRAR.indexOf(g.r)+1)}</i>${rlGearIcon(g.s,g.set,g)}<i class="rl-glv">+${g.lv}</i></span>`:`<span class="rl-gtile none">${rlGearIcon(i)}<i class="rl-gplus">+</i></span>`}
function rlHeroDetail(s,p,id){
  const h=RL_H[id],m=p.heroes[id],st=rlHeroStats(p,id),base=rlBaseStats(id,m.lv,m.st),need=rlXpNeed(m.lv),mx=rlMaxLv(id),inTeam=p.team.includes(id);
  // a dot marks an empty place that a spare piece would fit
  const spare=i=>!m.g[i]&&p.gear.some(g=>RL_SLOTS[i].fit.includes(g.s)&&!rlOwner(p,g.i));
  const place=i=>{const g=p.gear.find(x=>x.i===m.g[i]),nm=RL_SLOTS[i].at||RL_SLOTS[i].n,tip=g?`${nm}: ${rlGearName(g)} +${g.lv}, ${RL_STAT[g.m].n} +${rlGearVal(g)}${RL_STAT[g.m].p?'%':''}`:`${nm}: empty${spare(i)?', you have a piece that fits':''}`;return`<button class="rl-gplace" data-a="rlGearSlot" data-v="${i}" title="${esc(tip)}" aria-label="${esc(tip)}">${rlGearTile(g,i)}${spare(i)?'<i class="rl-gdot"></i>':''}</button>`};
  const worn=[...RL_BSETS,...RL_FSETS].filter(k=>st.cnt[k]);
  return`<div class="rl-sec"><button class="btn sm" data-a="rlHeroBack">← All champions</button></div>${rlAdOn()?rlAdHero(p,id):''}
  <div class="rl-hd"><div class="rl-hd-art"><div class="showcase"><div class="float"><div class="rl-pframe big r${h.r} live">${rlHeroSVG(id)}</div></div></div></div>
  <div class="panel rl-gpanel"><div class="spread"><h3>Gear</h3>${rlBestFor(p,id)?`<button class="btn sm pri" data-a="rlBest" data-v="${id}">Equip best</button>`:''}</div><div class="rl-gplaces">${RL_BATTLE.map(place).join('')}</div><div class="rl-gline"><span>Trinkets</span></div><div class="rl-gplaces">${RL_TRINKET.map(place).join('')}</div>
   <h4 class="rl-gtot">Total stats</h4><div class="rl-stats">${rlStatRows(st,base)}</div></div>
  <div class="stack rl-hd-main"><div class="panel stack"><div class="row" style="justify-content:space-between"><div><h2 class="rl-hname">${esc(crName(id,m.st))}</h2><p class="muted">${rlRarTag(h.r)} ${RL_ROLE[h.role]} · ${rlStars(h.r)}</p></div><div style="text-align:right"><p class="muted">Power</p><p class="big num">${rlNum(rlPower(st))}</p></div></div>
    <div><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="lv">Level ${m.lv} / ${mx}</span><span class="muted num">${m.lv>=mx?'Max level':`${m.xp} / ${need} XP`}</span></div><div class="bar"><i style="width:${m.lv>=mx?100:m.xp/need*100}%"></i></div></div>${crEvoPath(id,m.st)}
    <div class="row"><button class="btn" data-a="rlTome" ${(p.tomes||rlAdOn())&&m.lv<mx?'':'disabled'}>${RL_ICON.tomes} Use Experience Tome (${p.tomes})</button>${rlSktReady(p,id)?`<button class="btn" data-a="rlSktSee">${RL_ICON['sk'+Math.min(5,h.r)]} Use Skill Tome (${rlSktHave(p,Math.min(5,h.r))})</button>`:''}<button class="btn ${inTeam?'danger':'pri'}" data-a="rlTeamToggle" data-v="${id}">${inTeam?'Remove from team':'Add to team'}</button>${inTeam&&p.team[0]!==id?`<button class="btn" data-a="rlLead" data-v="${id}">Make leader</button>`:''}</div></div>
   <div class="panel stack"><h3>Set bonuses</h3>${worn.length?`<div class="rl-sets">${worn.map(k=>rlSetBonus(k,st.cnt[k])).join('')}</div>`:'<p class="muted">Wear 2, 4 or 6 pieces of one set.</p>'}${st.sets.some(k=>RL_TSETS.includes(k))?`<p class="muted">Trinket sets: ${st.sets.filter(k=>RL_TSETS.includes(k)).map(k=>`<b style="color:${RL_SETS[k].c}">${RL_SETS[k].n}</b> (${RL_SETS[k].d})`).join(', ')}</p>`:''}</div>
   <div class="panel"><div class="spread" style="margin-bottom:8px"><h3>Skills</h3>${rlSktRow(p,id)}</div><div class="stack" style="gap:10px">${rlStageSk(id,m.st).map((k,i)=>`<div class="rl-skill${!k.pas?' ic':''}">${k.pas?'':rlSkIcon(id,m.lv,i)}<div class="row" style="justify-content:space-between"><b>${esc(k.n)}</b><span class="muted">${k.pas?'Passive':k.cd?`Cooldown ${k.cd}`:'Basic'}</span></div>${k.pas?'':rlSktStars(p,id,i,rlSkFx(k,true))}<p class="muted">${esc(rlSkillText(h,{...k,add:null},m.sk[i],st))}</p>${rlAddLine(id,m.st,i)}</div>`).join('')}${h.plating?`<div class="rl-skill lead"><b>Scale Plating</b><p class="muted">${esc(rlPlatingText(h))}</p></div>`:''}${h.ambush?`<div class="rl-skill lead"><b>Shadowstrike</b><p class="muted">${esc(rlAmbushText(h))}</p></div>`:''}${h.rebirth?`<div class="rl-skill lead"><b>Rebirth</b><p class="muted">${esc(rlRebirthText(h))}</p></div>`:''}${h.ld?`<div class="rl-skill lead"><b>Leader skill</b><p class="muted">${esc(rlLeadText(h))}</p></div>`:''}</div></div></div></div>`;
}

/* ---------- gear ---------- */
function rlGearCard(p,g,sel){const S=RL_SETS[g.set],own=rlOwner(p,g.i);return`<button class="rl-gcard ${g.r}${sel?' sel':''}" data-a="rlGSel" data-v="${g.i}">${rlGearTile(g)}<span class="rl-gs-set" style="color:${S.c}">${S.n}</span><b>${rlGearName(g).slice(S.n.length+1)} ${rlLvTag(g)}</b><span>${RL_STAT[g.m].n} ${rlGearVal(g)}${RL_STAT[g.m].p?'%':''}</span><span class="muted">${g.sub.length} bonus stat${g.sub.length===1?'':'s'}</span>${own?`<i class="rl-gown">${esc(RL_H[own].n)}</i>`:''}</button>`}
function rlGearView(s,p){
  const R=rlUI(),f=R.gf;let list=p.gear.filter(g=>(f.s<0||RL_SLOTS[f.s].fit.includes(g.s))&&(!f.set||g.set===f.set)&&(!f.r||g.r===f.r)&&(!f.w||!!rlOwner(p,g.i)===(f.w==='worn')));
  list.sort((a,b)=>RL_GRAR.indexOf(b.r)-RL_GRAR.indexOf(a.r)||b.lv-a.lv||a.s-b.s);
  const g=p.gear.find(x=>x.i===R.gsel)||(innerWidth>820?list[0]:null);   // nothing picked yet: the first piece, so that the right side isn't empty
  return`<div class="row rl-gf"><select data-c="rlGf" data-k="s" aria-label="Slot"><option value="-1">All slots</option>${[['Battle gear',RL_BATTLE],['Trinkets',[3,1,0,4]]].map(([t,a])=>`<optgroup label="${t}">${a.map(i=>`<option value="${i}"${f.s===i?' selected':''}>${RL_SLOTS[i].n}</option>`).join('')}</optgroup>`).join('')}</select><select data-c="rlGf" data-k="set" aria-label="Set"><option value="">All sets</option>${[['Crafted sets',RL_BSETS],['Starter sets',RL_FSETS],['Labyrinth trinkets',RL_TSETS]].map(([t,a])=>`<optgroup label="${t}">${a.map(k=>`<option value="${k}"${f.set===k?' selected':''}>${RL_SETS[k].n}: ${RL_SETS[k].d}</option>`).join('')}</optgroup>`).join('')}</select><select data-c="rlGf" data-k="r" aria-label="Rarity"><option value="">All rarities</option>${RL_GRAR.map(r=>`<option value="${r}"${f.r===r?' selected':''}>${r}</option>`).join('')}</select><select data-c="rlGf" data-k="w" aria-label="Worn or spare"><option value="">Worn and spare</option><option value="spare"${f.w==='spare'?' selected':''}>Spare</option><option value="worn"${f.w==='worn'?' selected':''}>Worn</option></select></div>
  <div class="rl-gwrap"><div class="rl-ggrid">${list.map(x=>rlGearCard(p,x,x===g)).join('')||'<p class="muted">No gear yet. Craft some at the workbench in a smithy.</p>'}</div>${g?rlGearDetail(p,g):''}</div>`;
}
const rlLvTag=g=>`<span class="rl-lv${g.lv>9?' x':g.lv>6?' h':''}">+${g.lv}</span>`;
// the upgrade box: the chance, what a success gives, what a failure does and the price, all before the student presses
function rlUpBox(p,g){const L=rlUI().upd,o=L&&L.i===g.i?L:null,u=RL_STAT[g.m].p?'%':'';
  const say=o?`<p class="rl-upsay ${o.r}" role="status"><i aria-hidden="true">${o.r==='ok'?'✓':'✕'}</i>${o.r==='ok'?`Success! Now +${g.lv}`:o.r==='fail'?`Failed. Still +${g.lv}`:`Failed. Down to +${g.lv}${g.lv+2<=RL_UPMAX?` <small class="num">+${g.lv+2} guarantee ${(g.no&&g.no[g.lv+2])||0}/${rlUpPity(g.lv+2)}</small>`:''}`}</p>`:'';
  if(g.lv>=rlGearMax(g))return`<div class="rl-up${o?' '+o.r:''}">${say}<b>Fully upgraded</b></div>`;
  const c=rlUpCost(g),n=g.lv+1,ch=rlUpOdds(g),falls=rlUpFalls(g),st=rlUpStones(g),has=rlMatHave(p,'pstone'),poor=p.gold<c,gold=`<span class="${poor?'bad':''}">${RL_ICON.gold}${rlNum(c)}</span>`;
  const pick=(safe,off,nm,cost,then,good)=>`<button class="btn${safe?'':' pri'} rl-upgo" data-a="rlUp" data-v="${g.i}" ${safe?'data-safe="1"':''} ${off?'disabled':''}><b>${nm}</b><span class="rl-upcost">${cost}</span>${then?`<small class="${good?'good':'bad'}">Fail: ${then}</small>`:''}</button>`;
  return`<div class="rl-up${o?' '+o.r:''}">${say}<div class="rl-uprow rl-uphead"><b>+${g.lv} <i>→</i> +${n}</b><b class="rl-upodds${ch===100?' good':''}">${ch}%</b></div><div class="rl-upbar"><i style="width:${ch}%"></i></div>
   <div class="rl-uprow"><span>${RL_STAT[g.m].n} ${rlGearVal(g)}${u} <i>→</i> <b class="good">${rlGearVal({...g,lv:n})}${u}</b></span>${n%3===0?'<b class="good">+1 bonus stat</b>':''}</div>
   ${ch<100?`<div class="rl-uprow rl-uppity" title="After ${rlUpPity(n)} fails the next try always works"><span>+${n} guarantee</span><span class="rl-uppb"><i style="width:${rlUpFails(g)/rlUpPity(n)*100}%"></i></span><b class="num">${rlUpFails(g)}/${rlUpPity(n)}</b></div>`:''}
   <div class="rl-upgos">${pick(0,poor,'Upgrade',gold,ch<100&&(falls?`drops to +${g.lv-1}`:`stays +${g.lv}`),!falls)}${falls?pick(1,poor||has<st,'Protect',`<span class="${has<st?'bad':''}">${rlMatIcon('pstone')}${has}/${st}</span>${gold}`,`stays +${g.lv}`,1):''}</div>${rlUpFind(p,poor?c:0,falls?st-has:0)}</div>`}
// what an upgrade still needs, and the way to it: gold (n: how much it costs) and protection stones (m: how many are missing)
function rlUpFind(p,n,m){const way=(k,w,t)=>rlCanSeek(p,k)?`<button class="btn sm rl-find" data-a="rlSeek" data-v="${k}" data-w="${w}">${RL_ARROW}${t}</button>`:'',sh=m*RL_STONE.need[0].n,
    gold=n?way('coins',n,'Find gold'):'',stone=m<1?'':rlMatHave(p,'shard')>=sh?'<span class="muted">Make stones at a workbench</span>':way('shard',sh,'Find crystals')||`<span class="muted">Protection: crystals from ${RL_REG.l.n}</span>`;
  return gold||stone?`<div class="rl-upfind">${gold}${stone}</div>`:''}
function rlGearDetail(p,g,forHero){
  const S=RL_SETS[g.set],own=rlOwner(p,g.i),v=forHero&&own!==forHero?rlGain(p,forHero,g,rlUI().modal&&rlUI().modal.slot):null;   // v: how much stronger the champion gets
  return`<div class="panel stack rl-gdet ${g.r}"><div class="row" style="justify-content:space-between"><span class="rar ${g.r}">${g.r}</span><span class="muted">${RL_SLOTS[g.s].n}</span><button class="rl-gx" data-a="rlGShut" aria-label="Close">✕</button></div><h3>${rlGearName(g)} ${rlLvTag(g)}</h3>${rlAdOn()?rlAdGear(g):''}
   <p class="rl-main">${RL_STAT[g.m].n} <b>+${rlGearVal(g)}${RL_STAT[g.m].p?'%':''}</b>${v==null?'':` <span class="rl-gain num ${v>0?'good':v<0?'bad':''}">${v>0?'▲ +'+rlNum(v):v<0?'▼ '+rlNum(-v):'Same'} power</span>`}</p>${g.sub.map(q=>`<p class="rl-sub">${RL_STAT[q[0]].n} +${q[1]}${RL_STAT[q[0]].p?'%':''}</p>`).join('')}${rlUpBox(p,g)}
   ${S.find?rlSetBonus(g.set)+``:S.reg?rlSetBonus(g.set)+`<p class="muted rl-for">Good for: ${S.for}</p>`:`<p class="muted"><b style="color:${S.c}">${S.n} set (${S.pcs}):</b> ${S.d}</p>`}
   <div class="row">${forHero?(own===forHero?`<button class="btn" data-a="rlUnequip" data-v="${g.i}">Unequip</button>`:`<button class="btn${v<0?'':' pri'}" data-a="rlEquipG" data-v="${g.i}">Equip${own?` (take from ${esc(RL_H[own].n)})`:''}</button>`):`<button class="btn" data-a="rlWhoOpen" data-v="${g.i}">${own?'Move':'Give'}</button>`}</div>${own&&!forHero?`<p class="muted">Worn by ${esc(RL_H[own].n)}.</p>`:''}</div>`;
}
function rlModal(s,p){
  const R=rlUI(),M=R.modal;if(!M)return'';
  if(M.t==='gear'){const h=R.hero,slot=M.slot,fits=g=>RL_SLOTS[slot].fit.includes(g.s),list=p.gear.filter(fits).sort((a,b)=>RL_GRAR.indexOf(b.r)-RL_GRAR.indexOf(a.r)||b.lv-a.lv),g=p.gear.find(x=>x.i===R.gsel&&fits(x));
    return`<div class="scrim" data-a="rlModalClose"><div class="modal rl-gmodal" role="dialog" aria-modal="true" style="width:min(860px,100%)"><div class="row" style="justify-content:space-between"><h3>${esc(RL_H[h].n)} · ${RL_SLOTS[slot].at||RL_SLOTS[slot].n}</h3><button class="btn sm" data-a="rlModalX">Close</button></div><div class="rl-gwrap"><div class="rl-ggrid">${list.map(x=>rlGearCard(p,x,x.i===R.gsel)).join('')||`<p class="muted">No ${RL_SLOTS[slot].n.toLowerCase()} yet.</p>`}</div>${g?rlGearDetail(p,g,h):''}</div></div></div>`}
  return'';
}

/* ---------- arena ---------- */
// a record can also be there only for a student's arcade scores (arcShare in index.html)
const rlArenaBeen=a=>!!(a.w||a.l||a.def||a.live||!a.arc);
function rlArenaView(s,p){
  const c=rlCfg();if(!c.arena)return`<div class="panel"><h3>The arena is closed</h3><p class="muted">Your teacher paused it.</p></div>`;
  const me=rlArena(s.id),T=rlTier(me.r),left=rlArenaLeft(s.id);rlArenaSign(s);
  const pool=Object.keys(state.arena||{}).filter(id=>id!==s.id&&state.arena[id].def&&rlArenaMeets(s,id)).map(id=>({id,name:rlArenaName(id),far:rlArenaFar(s,id),r:state.arena[id].r,def:rlDefTeam(state.arena[id].def)}));
  const opps=pool.concat(rlBots()).sort((a,b)=>Math.abs(a.r-me.r)-Math.abs(b.r-me.r)).slice(0,8);
  const board=Object.keys(state.arena||{}).filter(id=>rlArenaMeets(s,id)&&(id===s.id||rlArenaBeen(state.arena[id]))).map(id=>({id,r:state.arena[id].r,w:state.arena[id].w})).sort((a,b)=>b.r-a.r).slice(0,10);
  const mini=u=>`<div class="rl-mini" title="${esc(RL_H[u.id].n)} Lv ${u.lv}"><div class="rl-pframe r${RL_H[u.id].r}">${rlHeroSVG(u.id,{motes:false})}</div><span class="num">${u.lv}</span></div>`;
  return`<div class="rl-arena"><div class="stack"><div class="panel rl-rank" style="--tc:${T.c}"><p class="rl-kicker">Arena rating</p><p class="big num">${me.r}</p><p><b style="color:${T.c}">${T.n}</b> · ${me.w} won, ${me.l} lost</p><p class="muted">${left===Infinity?'No battle limit':`${left} left today`}</p></div>
   <div class="panel stack"><h3>Defense team</h3><p class="muted">Classmates fight this team.</p><div class="row">${me.def?rlDefTeam(me.def).u.map(mini).join(''):'<span class="muted">Not set yet.</span>'}</div><button class="btn pri" data-a="rlSetDef" ${p.team.length?'':'disabled'}>Save my team</button>${me.def?`<p class="muted">Saved ${new Date(me.def.t).toLocaleDateString()}</p>`:''}</div>
   <div class="panel"><h3 style="margin-bottom:8px">Defense log</h3>${me.log.length?me.log.map(l=>`<div class="rl-qrow"><span>${esc(rlArenaName(l.by))} attacked</span><b class="${l.won?'good':'bad'}">${l.won?'Defended':'Lost'} ${l.d>0?'+':''}${l.d}</b></div>`).join(''):'<p class="muted">No attacks yet.</p>'}</div></div>
  <div class="stack"><div class="panel"><h3 style="margin-bottom:8px">Challengers</h3><div class="stack" style="gap:8px">${opps.map(o=>`<div class="rl-opp"><div><b>${esc(o.name)}</b>${o.bot?' <span class="muted">(practice)</span>':o.far?' <span class="muted">(another class)</span>':''}<br><span class="num" style="color:${rlTier(o.r).c}">${o.r}</span> <span class="muted">${rlTier(o.r).n}</span></div><div class="row">${o.def.u.map(mini).join('')}</div><button class="btn pri" data-a="rlArenaGo" data-v="${o.id}" ${left>0&&p.team.length?'':'disabled'}>Battle</button></div>`).join('')}</div></div>
   <div class="panel"><h3 style="margin-bottom:8px">Ladder</h3>${board.map((b,i)=>`<div class="rl-qrow${b.id===s.id?' me':''}"><span><b class="num">${i+1}</b> &nbsp;${esc(rlArenaName(b.id))}</span><span class="num" style="color:${rlTier(b.r).c}">${b.r}</span></div>`).join('')||'<p class="muted">No ratings yet.</p>'}</div></div></div>`;
}

/* ---------- quests ---------- */
function rlRwText(rw,sep){return Object.entries(rw).map(([k,v])=>k==='gold'?`${RL_ICON.gold}${rlNum(v)}`:k==='tomes'?`${RL_ICON.tomes}${v}`:k==='energy'?`${RL_ICON.energy}${v}`:rlSktK(k)||RL_STONES[k]?`<span title="${rlGotName(k,v)}">${RL_ICON[k]}${v}</span>`:k==='gear'?`${v} gear`:k==='find'?esc(rlPieceName(rlFindSet(v[0]),v[1])):k==='core'?`${v[1]} ${esc(RL_MAT['core_'+v[0]].n)}`:'').join(sep||' ')}
// the row of a quest that is claimed by hand, and the day's three
// one reward each, so that a line never breaks between a picture and its number
const rlRwRow=(rw,xp)=>Object.entries(rw).map(([k,v])=>`<span>${rlRwText({[k]:v})}</span>`).join('')+(xp?`<span>${xp} XP</span>`:'');
// a goal of the day has a way there while it isn't done (rlDailyGo, realm-door.js)
const rlQuestRow=(Q,st,daily)=>{const n=Q.goal.n,v=Math.min(n,st.p),ready=v>=n&&!st.c;return`<div class="rl-quest${st.c?' done':ready?' ready':''}"><div class="stack" style="gap:4px"><b>${esc(Q.n)}</b>${Q.d?`<span class="muted">${esc(Q.d)}</span>`:''}<div class="bar"><i style="width:${v/n*100}%"></i></div><span class="rl-rws num">${rlRwRow(Q.rw)}</span></div>${st.c?'<span class="good">✓</span>':ready?`<button class="btn pri" data-a="${daily?'rlClaimD':'rlClaim'}" data-v="${Q.id}">Claim</button>`:daily&&rlDailyWay(Q.id)?`<div class="rl-qgo"><b class="num">${v}/${n}</b><button class="btn sm" data-a="rlDailyGo" data-v="${Q.id}" aria-label="Go there: ${esc(Q.n)}">${RL_ARROW} Go there</button></div>`:`<b class="num">${v}/${n}</b>`}</div>`};
const rlDailyHTML=p=>`<div class="panel stack"><h3>Daily quests</h3>${rlDailies(p).list.map(st=>rlQuestRow(RL_DAILY.find(x=>x.id===st.id),st,true)).join('')}</div>`;
const rlRecordsHTML=p=>{const visd=Object.keys(p.vis).length,chests=Object.keys(p.chests).length,shr=Object.keys(p.shr).length;
  return`<div class="panel stack rl-recs"><h3>Your records</h3><div>${[['Places explored',`${visd}/${RL_NODES.length}`],['Treasure chests',`${chests}/${RL_NODES.filter(n=>n.t==='chest').length}`],['Hidden chests found',`${rlHiddenFound(p)}/${RL_HIDDEN*Object.keys(RL_REG).length}`],['Shrines blessed',`${shr}/${RL_NODES.filter(n=>n.t==='shrine').length}`],['Bosses defeated',`${RL_NODES.filter(n=>n.t==='boss'&&p.clr[n.id]).length}/${RL_NODES.filter(n=>n.t==='boss').length}`],['Champions found',`${Object.keys(p.heroes).length}/${RL_HEROES.length}`],['Tower record',`Floor ${p.tower}`],['Skill questions',`${p.math.ok}/${p.math.tot} correct`],['Monsters defeated',Object.values(p.kills).reduce((a,b)=>a+b,0)]].map(r=>`<p><b class="num">${r[1]}</b><span>${r[0]}</span></p>`).join('')}</div></div>`};
// the quests of other lands: a box only when there is something in it
const rlMoreQuests=p=>{const act=RL_QUESTS.filter(q=>p.q[q.id]),n=RL_QUESTS.length-act.length;
  return act.length?`<div class="panel stack"><h3>Quests in other lands</h3>${act.map(Q=>rlQuestRow(Q,p.q[Q.id])).join('')}</div>`:n?`<p class="muted rl-morq">${rlPlural(n,'more quest')} in other villages</p>`:''};

/* ---------- battle ---------- */
function rlStartBattle(s,p,ctx,allyDefs,waves,opt){
  const R=rlUI();const B=rlBattle(allyDefs,waves,opt);
  R.b={B,ctx,team:allyDefs.filter(d=>d.kind==='hero').map(d=>d.id),phase:'go',actor:null,pick:null,speed:rlSpeedNow(),auto:false,math:null,res:null,kills:[],mons:[],log:[]};
  R.b.asked0={...p.math};   // the questions so far, so the end knows how many this fight asked (rlFought)
  fx3Battle(R.b);R.node=ctx.node||R.node;render();rlbStep();if(typeof rlSfxOn==='function')rlSfxOn();   // its recordings arrive before the first move
}
function rlMount(){
  rl3dSync();
  if(ui.mode!=='student'||ui.sTab!=='realm')return;const R=rlUI();rlMenuMount();
  if(document.querySelector('.rl-heroes'))rlTeamWire();
  if(R.b&&document.getElementById('rlb')){rlbBuild();rlbPanel()}
}
// a question sheet left open when the battle view goes away (tab switch, retreat) is cleared
setInterval(()=>{const o=document.getElementById('rlb-mathov');if(o&&(!document.getElementById('rlb')||!(rlUI().b&&rlUI().b.math)))o.remove()},500);
// seconds for a question: the teacher's setting, half again as long when it takes more than one step
const rlQSecs=q=>Math.max(5,Math.round(rlCfg().mathTime*(q.slow?1.5:1)));
// the teacher previewing a student, and the test student, get full strength on auto so fights can be tested quickly
const rlFullAuto=()=>(typeof isTeach==='function'&&isTeach())||(!!rlCfg().tester&&rlCfg().tester===ui.sId);
// choosing one of their own: the skill's text stands above the team's names and health it would cover, as far as the screen allows
function rlbAllyTip(){const el=document.getElementById('rlb-panel'),k=el&&el.querySelector('.rlb-sk.on'),t=k&&k.querySelector('.tip');if(!t)return;const low=innerWidth>700||innerHeight<=500?10:88,y=k.getBoundingClientRect().top,w=t.getBoundingClientRect();
  const T=[...document.querySelectorAll('.rlb-u.targetable :is(.rlb-tag,.rlb-nm,.rlb-hp,.rlb-fx)')].map(e=>e.getBoundingClientRect()).filter(r=>r.height&&r.right>w.left-4&&r.left<w.right+4).map(r=>r.top);if(T.length)el.style.setProperty('--lift',Math.max(low,Math.min(Math.round(y-Math.min(...T)+8),Math.floor(y-t.offsetHeight-6)))+'px')}
function rlbPanel(){const R=rlUI(),b=R.b,el=document.getElementById('rlb-panel');if(!el||!b)return;const B=b.B;
  const stage=document.getElementById('rlb-stage');let ov=document.getElementById('rlb-mathov');
  if(!b.math&&ov)ov.remove();
  if(b.res){el.classList.remove('skillbar');el.innerHTML=rlbResult(b);if(!STILL)el.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  el.classList.add('skillbar');el.classList.remove('ally');
  if(b.math){const m=b.math,html=`<div class="rlb-math"><div class="rlb-mh"><p class="rl-kicker">${m.cb?'Fill your points to use':'Power up'} ${esc(m.sk.n)}</p><div class="rlb-clock" role="timer" aria-label="Seconds left"><b class="num" id="rlb-ms">${m.secs}</b><span>seconds</span></div><div class="rlb-mt"><i id="rlb-mt" style="width:100%"></i></div></div><div class="rlb-mg"><div class="q"><small>${esc(m.q.topic)}</small>${mathHTML(m.q.q)}</div><div class="choices">${m.q.choices.map((c,i)=>`<button class="choice" data-a="rlbAns" data-v="${i}"><kbd>${i+1}</kbd><span>${mathHTML(esc(c))}</span></button>`).join('')}</div><p class="muted rlb-note">${m.cb?rlCbNote(B,m.i):`<b class="good">Right:</b> +${Math.round((RL_QA.right-1)*100)}% power, faster turn · <b class="bad">Wrong:</b> only the first skill, slower turn · <b>Late:</b> only the first skill`}</p><rl-pad k="b${m.t0}"></rl-pad></div></div>`;
    // the question floats over the battlefield, so nothing below has to be scrolled to
    if(stage){const sheet=innerWidth<=700&&innerHeight>500;if(!ov){ov=document.createElement('div');ov.id='rlb-mathov';ov.className='rlb-mathov'+(sheet?' sheet':'');(sheet?document.body:stage).appendChild(ov)}if(ov.dataset.k!==String(m.t0)){ov.dataset.k=String(m.t0);ov.innerHTML=html}
      el.innerHTML=`<div class="rlb-hint wide"><b>⚡ ${esc(m.sk.n)}</b><span>${m.cb?'Answer the question on the battlefield to fill your points.':'Answer the question on the battlefield to make it stronger.'}</span></div>`}
    else el.innerHTML=html;return}
  const u=b.phase==='pick'&&B.find(b.actor);
  if(!u){const a=b.actor!=null&&B.find(b.actor);el.innerHTML=`<div class="rlb-hint wide"><span>${b.auto?(rlFullAuto()?'Auto battle: full power for testing. Students get half power.':'Auto battle: skills fire at half power without questions.'):a&&a.alive?`${esc(a.name)} is acting…`:'…'}</span></div>`;return}
  const H=RL_H[u.id],tip=i=>esc(rlSkillText(H,u.sk[i],u.skl[i],u.stats)),pk=b.pick,cb=rlbCombo();if(pk!=null&&u.sk[pk].tg==='a1')el.classList.add('ally');
  el.innerHTML=`<div class="rlb-who"><div class="rl-pframe r${H.r}">${rlHeroSVG(u.id,{motes:false})}</div><div class="rlb-hint"><b>${esc(u.name.split(',')[0])}'s turn</b><span id="rlb-hint">${pk!=null?`Tap a target for ${esc(u.sk[pk].n)}.`:u.miss?`${u.miss.ok===null?'Out of time':'Not quite'}: only ${esc(u.sk[0].n)} this turn.`:'Choose a skill.'}</span>${cb?rlCbBar(B):''}</div></div>
   <div class="rlb-skills">${u.sk.map((k,i)=>{if(k.pas)return`<div class="rlb-sk pas"><b>${esc(k.n)}</b><span class="st">Passive</span></div>`;const ok=rlUsable(u,i),st=!ok?(u.fx.some(f=>f.k==='erased'&&f.i===i)?'Erased':rlHas(u,'seal')&&i>0?'Sealed':u.miss&&!(u.cds[i]>0)?'🔒 Locked':`Ready in ${u.cds[i]}`):cb?rlCbAsks(B,i)?'⚡ Question':rlCbSt(B,i):i===0?'Basic':rlCfg().mathSkills?'⚡ Question':'Skill';
     return`<button class="rlb-sk${pk===i?' on':''}${ok?'':' cd'}${rlSkIcon(u.id,u.lv,i)?' ic':''}" data-a="rlbSkill" data-v="${i}" ${ok?'':'disabled'} aria-label="${esc(k.n)}: ${tip(i)}">${rlSkIcon(u.id,u.lv,i)}<kbd>${'QWE'[i]}</kbd><b>${esc(k.n)}</b><span class="st">${st}</span>${rlSkFx(k)}<span class="tip" role="tooltip">${tip(i)}</span></button>`}).join('')}</div>`;
}
// On a slow computer a wait ends late, because a picture is still being drawn. rlbLate: by how many ms the wait did that has just ended. Whatever waits next, straight after it, is that much
// shorter, or a round would take seconds longer than on the other screens and everyone in a group fight would wait. A lateness under 25 ms, as on any quick computer, doesn't count
let rlbLate=0;
function rlbDelay(ms){const b=rlUI().b;return rlbWait(STILL?0:ms/(b?b.speed:1))}
function rlbWait(wait){const due=performance.now()+wait-rlbLate;
  return new Promise(r=>setTimeout(()=>{const late=performance.now()-due;rlbLate=!wait||late<25?0:Math.min(250,late);r();setTimeout(()=>{rlbLate=0},0)},Math.max(0,wait-rlbLate)))}
async function rlbStep(){
  const R=rlUI(),b=R.b;if(!b||b.res||b.busy)return;b.busy=true;
  try{
    if(!b.stood){b.stood=true;await new Promise(r=>setTimeout(r,30));for(let r;r!==rlbReady;){r=rlbReady;await r}await rlbDelay(450)}
    const B=b.B;
    while(B.status==='go'&&rlUI().b===b){
      const u=rlNextActor(B);if(!u)break;
      // everyone is home and standing before the next turn starts; a student can already choose a skill meanwhile
      if(b.moved&&(u.side||b.auto||b.ctx.arenaAuto)){await rlbSettle();if(rlUI().b!==b)break}b.moved=true;
      b.actor=u.uid;rlbSync();if(b.phase!=='pick')rlbPanel();   // the line below the field names who is acting now
      const st=rlTurnStart(B,u);if(st.ev.length){await rlbPlay(st.ev);if(st.can)await rlbSettle(0)}if(!st.can)continue; // burning or poison made him flinch: he stands again first
      if(u.side===0&&!b.auto&&!b.ctx.arenaAuto){b.phase='pick';b.pick=null;rlbPanel();b.busy=false;return}
      const a=rlAI(B,u);await rlbDelay(220);
      if(a.warn&&typeof rlbBanner==='function'){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(u.uid,'Big move next!','','#ffb347');rlbSync();await rlbDelay(1100)}
      const pw=u.side===0&&a.i>0&&!rlFullAuto()?RL_QA.auto:1;const ev=rlAct(B,u,a.i,a.tid,pw);await rlbPlay(ev);
    }
    if(rlUI().b===b&&B.status!=='go')rlbEnd();
  }finally{b.busy=false}
}
function rlbUse(i,tid){const R=rlUI(),b=R.b,u=b.B.find(b.actor),s=u.sk[i],c=rlCfg(),cb=rlbCombo(),ms=u.miss;u.miss=null;
  const go=async(pw,ok)=>{b.phase='go';b.pick=null;b.math=null;rlbPanel();if(b.moved)await rlbSettle(0);if(rlUI().b!==b)return;const ev=rlAct(b.B,u,i,tid,pw);ev.push(...cb?ms?rlCbFx(b.B,u,ms.i,ms.ok):rlCbFx(b.B,u,i,ok):rlAnswerFx(b.B,u,ok));await rlbPlay(ev);if(rlUI().b!==b)return;if(b.B.status!=='go')rlbEnd();else rlbStep()};
  if(cb&&!rlCbAsks(b.B,i))go(rlCbPay(b.B,u,i));
  else if((i>0||cb)&&c.mathSkills){const s0=S(ui.sId),q=genQuestion((C(s0.classId)||{level:2}).level);b.math={q,sk:s,i,tid,cb,secs:rlQSecs(q),t0:Date.now(),go};b.phase='math';rlbPanel();
    const tick=()=>{const m=b.math;if(!m||m.done||rlUI().b!==b)return;const left=m.secs-(Date.now()-m.t0)/1000,f=left/m.secs,el=document.getElementById('rlb-mt'),n=document.getElementById('rlb-ms');if(el)el.style.width=Math.max(0,f*100)+'%';if(n){const t=String(Math.max(0,Math.ceil(left)));if(n.textContent!==t){n.textContent=t;n.closest('.rlb-mh').dataset.t=t<=5?'low':t<=10?'mid':''}}if(left<=0){rlbAnswer(null)}else requestAnimationFrame(tick)};requestAnimationFrame(tick)}
  else go(1);
}
function rlbAnswer(i){const R=rlUI(),b=R.b,m=b&&b.math;if(!m||m.done)return;m.done=true;const p=RLS.cache[ui.sId];const ok=i!=null&&m.q.choices[i]===m.q.answer;
  p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}rlSave(ui.sId);   // a page closed in the middle of the fight keeps its answers
  document.querySelectorAll('.rlb-math .choice').forEach((el,k)=>{el.disabled=true;if(m.q.choices[k]===m.q.answer)el.classList.add('right');else if(k===i)el.classList.add('wrong')});
  const fb=document.querySelector('.rlb-mh .rl-kicker');fb.className='rlb-verdict '+(ok?'good':'bad');
  // a miss on a strong skill: back to the choice, with only the first skill open
  if(m.cb&&!ok&&rlCbLocks(b.B,m.i)){const u=b.B.find(b.actor);rlCbMiss(b.B,u,m.i,i==null?null:false);fb.textContent=rlCbSaid(b.B,m.i,ok,i==null);
    setTimeout(()=>{if(rlUI().b!==b||b.math!==m||b.res)return;b.math=null;b.pick=null;if(b.auto){b.phase='busy';return rlbUse(0,rlCbFoe(b.B,u,m.tid))}b.phase='pick';rlbPanel()},2400);return}
  const pw=m.cb?rlCbPay(b.B,b.B.find(b.actor),m.i,ok):rlAnswer(b.B,b.B.find(b.actor),ok);fb.textContent=m.cb?rlCbSaid(b.B,m.i,ok,i==null):ok?`Right! +${Math.round((pw-1)*100)}% power`:`${i==null?'Out of time':'Wrong'}: ${m.i>0?'only the first skill':`${Math.round(RL_QA.weak*100)}% power`}`;
  // a miss stays up long enough to see the right answer
  setTimeout(()=>m.go(pw,i==null?null:ok),ok?900:2400);}
// the questions of this fight. Without questions (the teacher turned them off) a fight played by hand counts as all right
function rlFought(p,b){const a=b.asked0||p.math;return rlCfg().mathSkills?{ok:p.math.ok-a.ok,tot:p.math.tot-a.tot}:{ok:b.auto?0:99,tot:0}}
function rlbEnd(){
  const R=rlUI(),b=R.b,s=S(ui.sId),p=RLS.cache[ui.sId];const won=b.B.status==='win';if(typeof rlSfxEnd==='function')rlSfxEnd(won);
  if(b.ctx.friend)b.res={won,items:[],xp:{},ups:{}};   // a friendly battle (realm-mate.js) changes nothing
  else if(b.ctx.arenaVs){const opp=b.ctx.arenaVs,me=rlArena(s.id);me.used++;const d=rlArenaResult(s.id,opp,won);let items=[];if(won){items=rlReward(p,{...p.aWin!==rlDay()&&{stones:1},gold:1500});p.aWin=rlDay();rlQ(p,'arena',{})}b.res={won,items,xp:{},ups:{},arenaD:d,rating:me.r};save();flush()}
  else{const res=rlFinish(p,{...b.ctx,right:rlFought(p,b).ok,kills:b.kills,mons:b.mons,clean:b.B.side[0].every(u=>u.alive)},won,b.team);if(won&&b.ctx.tier!=null)p.clr[b.ctx.node+':'+b.ctx.tier]=1;b.res=res;if(b.ctx.wild){RL3.lastWild={key:b.ctx.wild,won};rlLvMonEnd(won)}if(b.ctx.lamp)rlLampEnd(p,b.ctx,won);if(b.ctx.trav)res.items.push(...rlTvEnd(p,won))}
  if(typeof rlStoryEnd==='function')rlStoryEnd(s,p,b,won);
  try{RL3.f.contentWindow.__rlRest(false)}catch(e){}   // the world makes itself ready while the result is read
  b.actor=null;rlSave(s.id);rlbSync();rlbPanel();const q=document.querySelector('.rlb-top [data-a="rlbQuit"]');if(q)q.textContent='Leave';
}
// a champion at the highest level gets no XP from a fight, so the result doesn't show any
const rlXpFull=(id,r)=>{const p=P_(),h=p&&p.heroes[id];return!!h&&h.lv>=rlMaxLv(id)&&!r.ups[id]};
function rlbResult(b){const r=b.res,help=!r.won&&typeof rlLossHTML==='function'?rlLossHTML(P_(),b):'',craft=help&&b.piece&&!b.tips.length;const item=i=>i.k==='gear'?`<div class="rl-ritem gear ${i.g.r}">${rlGearTile(i.g)}<span class="rar ${i.g.r}">${i.g.r}</span><b>${rlGearName(i.g)}</b><span class="muted">${RL_STAT[i.g.m].n} +${rlGearVal(i.g)}${RL_STAT[i.g.m].p?'%':''}</span></div>`:i.k==='mat'?`<div class="rl-ritem">${rlMatIcon(i.m)}<b>${i.v}</b><span class="muted">${esc(RL_MAT[i.m].n)}</span></div>`:`<div class="rl-ritem">${RL_ICON[i.k]||''}<b>${rlNum(i.v)}</b><span class="muted">${rlGotName(i.k,i.v)}</span></div>`;
  return`<div class="rlb-res"><h2 class="${r.won?'good':'bad'}">${r.won?'Victory':'Defeat'}</h2>${r.arenaD!=null?`<p class="big num ${r.arenaD>=0?'good':'bad'}">${r.arenaD>=0?'+':''}${r.arenaD}</p><p class="muted">Rating now ${r.rating}</p>`:''}
   ${b.ctx.drill?'<p class="muted">Practice is over. You are ready.</p>':b.ctx.friend?`<p class="muted">A friendly battle with ${esc(b.ctx.friend)}. Nothing is won or lost.</p>`:r.won||r.arenaD!=null?`<div class="rl-ritems">${r.items.map(item).join('')}</div>${b.ctx.trav?'<p class="muted">The traveler is safe and thanks you with a gift.</p>':''}${help}`:`<p class="muted">${b.ctx.loseNote?`${esc(b.ctx.loseNote)} `:''}${help?'':'Upgrade gear, level up your champions, and try again.'}</p>${help}`}
   ${Object.keys(r.xp).length?`<div class="rlb-xps">${Object.keys(r.xp).map(id=>`<div class="rlb-xp${r.ups[id]?' up':''}"><span class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</span><b>${esc(crName(id,(P_()&&P_().heroes[id]||{}).st))}</b><span>${rlXpFull(id,r)?'Max level':`+${r.xp[id]} XP`}</span>${r.ups[id]?'<em>Level up!</em>':''}</div>`).join('')}</div>`:''}
   <div class="row" style="justify-content:center">${craft?`<button class="btn pri" data-a="rlLossMake">${rlCanCraft(P_(),b.piece.r,b.piece.s)?'Go to workbench':'Make it'}</button>`:''}<button class="btn${craft?'':' pri'}" data-space data-a="rlbQuit">Continue</button>${b.ctx.node&&!b.ctx.arenaVs&&b.ctx.kind!=='tower'?`<button class="btn" data-a="rlbAgain">Fight again</button>`:''}${b.ctx.kind==='tower'&&r.won?`<button class="btn" data-a="rlbAgain">Next floor</button>`:''}</div></div>`}

/* ---------- actions ---------- */
const P_=()=>RLS.cache[ui.sId];
function rlLaunch(nodeId){const s=S(ui.sId),p=P_(),R=rlUI(),n=RL_N[nodeId],c=rlCfg();if(!p.team.length){toast(rlNoTeam());return}
  const cost=RL_COST[n.t]||0;if(c.energy&&rlEnergy(p)<cost){toast(`Not enough energy. It refills 1 every ${c.energyMin} minutes.`);return}
  let enc,ctx;
  if(n.t==='dungeon'){enc=rlEncounter(nodeId,{tier:R.tier,seed:Date.now()});ctx={node:nodeId,lv:enc.lv,kind:'dungeon',tier:R.tier,title:`${n.n} · ${RL_DUNGEON_TIERS[R.tier].n}`,el:RL_DUNGEON[nodeId].el}}
  else if(n.t==='tower'){enc=rlTwFight(p);ctx=enc.ctx}   // realm-tower.js
  else{enc=rlEncounter(nodeId,{seed:(p.clr[nodeId]||0)});ctx={node:nodeId,lv:enc.lv,kind:enc.kind,title:n.n,el:RL_REG[n.reg].el}}
  ctx.cost=c.energy?cost:0;
  if(c.energy)p.energy-=cost;rlSave(s.id);
  rlStartBattle(s,p,ctx,p.team.map(id=>rlHeroUnit(p,id)),enc.waves,ctx.tw?{tw:ctx.tw}:undefined);
}
const RL_GIFT_MOST=50;   // summon stones the teacher can give one student at a time
const REALM_ACTIONS={
  rlGo(d){rlTravel(S(ui.sId),P_(),d.v)},
  rlNodeClose(){rlUI().node=null;render()},
  rlFight(d){rlLaunch(d.v)},
  rlTier(d){rlUI().tier=+d.v;render()},
  rlChest(d){const p=P_(),n=RL_N[d.v];if(p.chests[d.v])return;p.chests[d.v]=1;const got=rlReward(p,n.loot);rlSave(ui.sId);rlScene({card:1,t:'Treasure chest',s:'',d:'',got});rlSceneShow();render()},
  rlShrine(d){const p=P_(),n=RL_N[d.v];if(p.shr[d.v])return;p.shr[d.v]=1;rlSave(ui.sId);rlUI().flash=`Blessing received: +${n.buff[1]}${RL_STAT[n.buff[0]].p?'%':''} ${RL_STAT[n.buff[0]].n} for every champion.`;render()},
  rlBuy(d){const c={tome:2500,energy:1500,crate:7000}[d.v],from=P_().gold;return rlStep(p=>{if(p.gold<c||d.v==='tome'&&rlShopTomes(p)>=RL_SHOPTOMES)return null;p.gold-=c;
      if(d.v==='tome'){p.tomes++;p.shop={d:rlDay(),b:rlShopDone(p),t:rlShopTomes(p)+1}}else if(d.v==='energy')p.energy+=20;else return{g:rlGearNew(p,{r:rlDropRarity(20,25)})};return{}},({g})=>{
      const[msg,name,icon]=g?[`In the crate: ${g.r==='epic'?'an':'a'} ${g.r} ${rlGearName(g)}!`,`${rlGearName(g)}, ${g.r}`,rlGearTile(g)]:d.v==='tome'?['You bought an Experience Tome!','Experience Tome',RL_SHOPPIC.tome]:['You bought trail rations: +20 energy','Trail rations: +20 energy',`<span class="rl-mi rlk-big">${RL_ICON.energy}</span>`];
      const M=rlUI().modal;if(M&&M.t==='market')Object.assign(M,{note:msg,bad:false});else rlUI().flash=msg;render();rlReceipt({word:'Bought!',icon,name,gold:-c,from})})},   // the stand's window covers the note of the world
  rlHero(d){const R=rlUI();R.hero=d.v;R.v='heroes';render()},
  rlHeroBack(){rlUI().hero=null;render()},
  rlHf(d){rlUI().hf=d.v;render()},
  rlTeamToggle(d){const p=P_(),s=rlSlots(p).slice(),i=s.indexOf(d.v);if(i>=0)s[i]=null;else{const j=s.indexOf(null);if(j<0){toast('Your team is full. Remove someone first.');return}s[j]=d.v}rlSetSlots(p,s)},
  rlLead(d){const p=P_(),s=rlSlots(p).slice(),i=s.indexOf(d.v);if(i>0){s[i]=s[0];s[0]=d.v;rlSetSlots(p,s)}},
  rlSlotOut(d){const p=P_(),s=rlSlots(p).slice();s[+d.v]=null;rlSetSlots(p,s)},
  rlTome(){const p=P_(),id=rlUI().hero;if(rlAdOn());else if(!p.tomes)return;else p.tomes--;const{xp,ups}=rlUseTome(p,id);rlSave(ui.sId);const h=p.heroes[id];rlUI().flash=ups?`${crName(id,h.st)} reached level ${h.lv}!`:`${crName(id,h.st)} gained ${rlNum(xp)} XP`;render()},
  rlGearSlot(d){const R=rlUI();R.modal={t:'gear',slot:+d.v};R.upd=null;const p=P_(),h=p.heroes[R.hero];R.gsel=h.g[+d.v]||null;render()},
  rlModalX(){rlUI().modal=null;render()},
  rlModalClose(d,el,ev){if(ev.target===el){rlUI().modal=null;render()}},
  rlGSel(d){rlUI().gsel=+d.v;rlUI().upd=null;render();const c=document.querySelector('.rl-gcard.sel');if(c&&innerWidth<=820)c.scrollIntoView({block:'nearest'})},
  rlGShut(){rlUI().gsel=rlUI().upd=null;render()},
  rlEquipG(d){const p=P_(),R=rlUI();rlEquip(p,R.hero,+d.v,R.modal&&R.modal.slot);rlQ(p,'equip',{});rlSave(ui.sId);R.modal=null;render()},
  rlUnequip(d){const p=P_();for(const id in p.heroes){const h=p.heroes[id];h.g=h.g.map(x=>x===+d.v?0:x)}rlSave(ui.sId);render()},
  // stored before it is shown, so nothing can undo a failure
  rlUp(d){const i=+d.v,safe=!!d.safe;return rlStep(p=>{const g=p.gear.find(x=>x.i===i),r=g&&rlUpgrade(p,g,safe);if(!r||['max','gold','stone'].includes(r))return null;rlQ(p,'upgrade',{});return{r,g:{...g}}},({r,g})=>rlUpShow(g,r,()=>{rlUI().upd={i,r,safe};render()}))},
  rlSetDef(){const s=S(ui.sId),p=P_(),a=rlArena(s.id);a.def=rlSnapshot(p,p.team);rlArenaSign(s);save();rlUI().flash='Defense team saved';render()},
  rlArenaGo(d){const s=S(ui.sId),p=P_();if(rlArenaLeft(s.id)<=0||!p.team.length)return;
    const opp=d.v.startsWith('bot')?rlBots().find(b=>b.id===d.v):{id:d.v,name:rlArenaName(d.v),r:rlArena(d.v).r,def:rlArena(d.v).def&&rlDefTeam(rlArena(d.v).def)};if(!opp||!opp.def)return;
    const foes=opp.def.u.map(u=>{let st=u.s;if(!opp.def.sq&&!opp.bot)st={...st,hp:Math.round(st.hp/RL_SQ),atk:rlR1(st.atk/RL_SQ),def:rlR1(st.def/RL_SQ)};return{...rlHeroUnit(null,u.id,st),lv:u.lv,st:rlClamp(u.st||1,1,RL_STAGES),sk:rlStageSk(u.id,rlClamp(u.st||1,1,RL_STAGES)),skl:u.sk,name:crName(u.id,u.st)}});
    rlStartBattle(s,p,{arenaVs:opp,title:`Arena vs ${opp.name}`,el:RL_H[opp.def.u[0].id].el,lv:0},p.team.map(id=>rlHeroUnit(p,id)),[foes],{enemyLeader:true})},
  rlClaim(d){const p=P_(),Q=RL_QUESTS.find(q=>q.id===d.v),st=p.q[d.v];if(!st||!st.done||st.c)return;st.c=1;const got=rlReward(p,Q.rw);rlSave(ui.sId);rlUI().flash='Quest complete: '+got.map(g=>g.k==='gear'?rlGearName(g.g):g.k==='mat'?`${g.v} ${RL_MAT[g.m].n}`:`${rlNum(g.v)} ${rlGotName(g.k,g.v)}`).join(', ');render()},
  rlClaimD(d){const p=P_(),st=p.daily.list.find(x=>x.id===d.v),D=RL_DAILY.find(x=>x.id===d.v);if(!st||st.c||st.p<D.goal.n)return;st.c=1;rlReward(p,D.rw);rlSave(ui.sId);render()},
  rlbSpeed(d){const R=rlUI(),v=+d.v;if(v>rlSpeedMax())return rlSpeedTip();R.b.speed=R.lastSpeed=v;document.querySelectorAll('[data-a="rlbSpeed"]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===v))},
  rlbAuto(el){const b=rlUI().b;b.auto=!b.auto;const btn=document.querySelector('[data-a="rlbAuto"]');if(btn){btn.textContent='Auto '+(b.auto?'on':'off');btn.classList.toggle('pri',b.auto)}if(b.auto&&b.phase==='pick'){b.phase='go';rlbPanel();rlbStep()}else rlbPanel()},
  rlbSkill(d){const b=rlUI().b;if(b.phase!=='pick')return;const u=b.B.find(b.actor),i=+d.v,s=u.sk[i];if(!rlUsable(u,i))return;window.rlPressTap&&rlPressTap('skill');rlSfxOn();   // the battle's recordings are on their way before the first blow
    if(s.tg==='e1'||s.tg==='a1'){b.pick=i;rlbPanel();document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));const side=s.tg==='e1'?1-u.side:u.side;b.B.side[side].filter(x=>x.alive||(s.res&&b.B.side[side].some(y=>!y.alive))?(s.res?!x.alive||!b.B.side[side].some(y=>!y.alive):x.alive):false).filter(x=>x.side===u.side||!rlVeiled(b.B,x)).filter(x=>{const tn=u.fx.find(f=>f.k==='taunt');return x.side===u.side||!tn||!b.B.side[x.side].some(y=>y.uid===tn.src&&y.alive&&!rlVeiled(b.B,y))||x.uid===tn.src}).forEach(x=>{const e=document.getElementById('rlu-'+x.uid);if(e)e.classList.add('targetable')});if(s.tg==='a1')rlbAllyTip();return}
    b.phase='busy';rlbUse(i)},
  rlbTarget(d){const b=rlUI().b;if(!b||b.phase!=='pick'||b.pick==null)return;const u=b.B.find(b.actor),s=u.sk[b.pick],t=b.B.find(+d.v);if(!t||(!t.alive&&!s.res))return;if(t.side!==u.side&&rlVeiled(b.B,t))return;
    if((s.tg==='e1'&&t.side===u.side)||(s.tg==='a1'&&t.side!==u.side))return;window.rlPressTap&&rlPressTap('target');document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));const i=b.pick;b.phase='busy';rlbUse(i,t.uid)},
  rlbAns(d){rlbAnswer(+d.v)},
  rlbQuit(){const R=rlUI(),b=R.b;if(!b)return;if(!b.res&&b.B.status==='win')return;   // the last one is falling: the result comes in a second
    {const o=document.getElementById('rlb-mathov');if(o&&b.res)o.remove()}if(!b.res&&b.ctx.friend)confirmBox(b.ctx.drill?'Leave the practice?':'Leave the friendly battle?',b.ctx.drill?'You can start it again with Boone.':'Nothing is lost.','Leave',()=>{R.b=null});else if(!b.res&&!b.ctx.arenaVs){confirmBox('Retreat from battle?',b.ctx.camp||b.ctx.maze||b.ctx.tut?'You leave this fight. Everything you already cleared stays cleared.':b.ctx.kind==='tower'?`You keep your key and stay on floor ${b.ctx.floor}.`:'You keep nothing from this battle, and the energy is not refunded.','Retreat',()=>{if(typeof rlStoryEnd==='function')rlStoryEnd(S(ui.sId),P_(),b,false,true);R.b=null})}else if(!b.res&&b.ctx.arenaVs){confirmBox('Forfeit this arena battle?','It counts as a loss.','Forfeit',()=>{b.B.status='lose';rlbEnd();R.b=null})}else{R.b=null;R.v=b.ctx.arenaVs&&!b.ctx.friend?'arena':'world';if(b.res.won&&b.ctx.node&&b.ctx.kind!=='tower')R.node=null;render()}},   // after a win the place's window stays shut, or it lies open under the story
  rlbAgain(){const R=rlUI(),b=R.b;const node=b.ctx.node;R.b=null;rlLaunch(node)},
  // teacher
  rlTGiveHero(){const id=document.getElementById('rlt-hero').value,f=+document.getElementById('rlt-form').value,who=document.getElementById('rlt-hwho').value;if(!RL_H[id])return;
    const ids=who==='all'?state.students.map(s=>s.id):who.startsWith('c:')?state.students.filter(s=>s.classId===who.slice(2)).map(s=>s.id):[who];
    if(!ids.length){toast('No students there yet');return}
    const n=ids.length===1?S(ids[0]).name:ids.length+' students',what=RL_H[id].ev[f];
    const send=()=>{const no=rlGiftNo();   // one press is one gift, however often this page sends its list again (rlGiftTake)
      ids.forEach(sid=>{const s=S(sid);if(s)s.heroGift=[...(Array.isArray(s.heroGift)?s.heroGift:[]),id+'@'+f+'@'+no]});save();
      toast(`Sent ${what} to ${n}. It arrives next time they open the Realm.`)};
    if(ids.length===1)return send();
    confirmBox('Give the champion?',`${n} get ${what}. This cannot be undone.`,'Give',send)},
  rlTGive(d){const v=parseInt((document.getElementById('rlt-stones')||{}).value,10);if(!(v>0)){toast('Enter how many stones');return}if(v>RL_GIFT_MOST){toast(`${RL_GIFT_MOST} stones is the most at one time`);return}
    const sel=document.getElementById('rlt-who'),who=sel.value,ids=who==='all'?state.students.map(s=>s.id):who.startsWith('c:')?state.students.filter(s=>s.classId===who.slice(2)).map(s=>s.id):[who],n=`${ids.length} student${ids.length>1?'s':''}`;
    if(!ids.length){toast('No students there yet');return}
    const send=()=>{ids.forEach(id=>{const s=S(id);if(s)s.gemBank=(s.gemBank||0)+v*100});save();toast(`Sent ${rlPlural(v,'white summon stone')} to ${n}. They arrive next time they open the Realm.`)};
    if(ids.length===1)return send();
    confirmBox('Send the stones?',`${n} get ${rlPlural(v,'white summon stone')} each. This cannot be undone.`,'Send',send)},
  rlTSeason(){confirmBox('Start a new arena season?','Every rating goes back to 1000 and records reset. Defense teams stay.','Reset ratings',()=>{for(const id in (state.arena||{})){const a=state.arena[id];a.r=1000;a.w=0;a.l=0;a.log=[]}save()})},
  async rlTLoad(d,el){if(el){el.disabled=true;el.textContent='Loading…'}const L=await Promise.allSettled(state.students.map(s=>rlLoad(s.id,true))),n=L.filter(r=>r.status==='rejected').length;
    if(n<L.length||!n)rlUI().tload=true;render();if(n)toast(`${n===L.length?'The progress':'The progress of '+n+(n===1?' student':' students')} did not load. Check your internet connection and try again.`)},
};
const REALM_CHANGE={
  rlGf(el){const R=rlUI();R.gf[el.dataset.k]=el.dataset.k==='s'?+el.value:el.value;render()},
};
function rlKey(ev){const b=ui.rl&&ui.rl.b;if(!b||ev.ctrlKey||ev.metaKey||ev.altKey||ui.mode!=='student'||ui.sTab!=='realm')return false;
  if(b.math&&'1234'.includes(ev.key)){rlbAnswer(+ev.key-1);return true}
  if(b.phase==='pick'&&'qwe'.includes(ev.key.toLowerCase())){REALM_ACTIONS.rlbSkill({v:String('qwe'.indexOf(ev.key.toLowerCase()))});return true}
  return false}

/* ---------- teacher controls ---------- */
function tRealm(){
  const c=rlCfg(),R=rlUI(),tot=[1,2,3,4,5].reduce((a,r)=>a+(+c.odds[r]),0);
  const set=(k,label,t,extra)=>t==='bool'?`<label class="chk"><input type="checkbox" id="rls-${k}" data-c="rlSet" data-k="${k}" data-t="bool"${c[k]?' checked':''}>${label}</label>`:`<label class="f">${label}<input type="number" id="rls-${k}" data-c="rlSet" data-k="${k}" data-t="int" value="${c[k]}" min="0"${extra||''}></label>`;
  const bank=s=>Math.floor((s.gemBank||0)/100+.001),all=RL_NODES.filter(n=>n.t==='boss'),rows=state.students.map(s=>{const p=RLS.cache[s.id],a=(state.arena||{})[s.id];if(!p||!p.started)return`<tr><td><b>${esc(s.name)}</b></td><td class="muted" colspan="6">${p?'Not started':RLS.bad[s.id]?'Did not load':'…'}</td><td class="num">${bank(s)}</td></tr>`;
    const lv=Math.max(...Object.values(p.heroes).map(h=>h.lv)),boss=all.filter(n=>p.clr[n.id]).length;return`<tr><td><b>${esc(s.name)}</b></td><td class="num">${Object.keys(p.heroes).length}</td><td class="num">${lv}</td><td class="num">${boss}/${all.length}</td><td class="num">${p.tower}</td><td class="num">${a&&rlArenaBeen(a)?a.r:'—'}</td><td class="num">${p.math.tot?Math.round(p.math.ok/p.math.tot*100)+'%':'—'}</td><td class="num">${p.stones}${bank(s)?` (+${bank(s)})`:''}</td></tr>`}).join('');
  return`<div class="stack"><div class="bgrid"><div class="panel stack"><h3>Access</h3>${set('maint','Paused for updates (students see a notice instead of the Realm)','bool')}<label class="f">What students see while it is closed<input type="text" id="rls-maintMsg" data-c="rlSet" data-k="maintMsg" data-t="str" value="${esc(c.maintMsg||'')}" placeholder="${esc(RL_SET_DEFAULT.maintMsg)}"></label><label class="f">Test student (can play the Realm while it is paused)<select data-c="rlSet" data-k="tester" data-t="str" id="rls-tester"><option value="">None</option>${state.students.map(s=>`<option value="${esc(s.id)}"${c.tester===s.id?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>${set('mathSkills','Special skills ask a math question (right: stronger, wrong: weaker)','bool')}${set('mathTime','Seconds to answer (multi-step questions get half again as long)','',' max="300"')}${set('auto','Allow auto battle (skills at half power, no questions; full power for you and the test student)','bool')}${set('tutSkip','Students may skip the tutorial','bool')}${set('live','Students see each other in the Realm, live (their own class, and classes you link)','bool')}${set('sound','Sound and music in the Realm (each student can also turn it down or off)','bool')}</div>
   <div class="panel stack"><h3>Summoning</h3>${set('pointsPerStone','Positive points for one white summon stone (0 = none)','',' max="1000"')}${set('startStones','White summon stones for new players','',' max="100"')}<p class="muted">Chances of a white stone</p><div class="row">${[1,2,3,4,5].map(r=>`<label class="f"><span class="rl-stars">${'★'.repeat(r)}</span> %<input type="number" id="rls-r${r}" data-c="rlSet" data-k="odds.${r}" data-t="int" value="${c.odds[r]}" min="0" max="100"></label>`).join('')}</div><p class="${tot===100?'muted':'bad'}">Odds add up to ${tot}%.</p><p class="muted">Guaranteed 5★ within this many summons with the same stone (0 = off)</p><div class="row">${Object.keys(c.sure).map(k=>`<label class="f">${RL_STONES[k].c}<input type="number" id="rls-sure-${k}" data-c="rlSet" data-k="sure.${k}" data-t="int" value="${c.sure[k]}" min="0" max="500"></label>`).join('')}</div></div></div>
   <div class="bgrid"><div class="panel stack"><h3>Energy</h3>${set('energy','Battles cost energy (limits how much students can play)','bool')}${set('energyMax','Most energy a student can hold','',' max="999"')}${set('energyMin','Minutes for 1 energy to refill','',' max="1440"')}<p class="muted">Battles cost 4, elites 6, bosses 8, dungeons 6. The tower is free.</p></div>
   <div class="panel stack"><h3>Arena</h3>${set('arena','Arena is open','bool')}${set('arenaDaily','Arena battles per student per day (0 = no limit)','',' max="100"')}<label class="f">Who students can challenge<select data-c="rlSet" data-k="arenaScope" data-t="str" id="rls-scope"><option value="class"${c.arenaScope==='class'?' selected':''}>Their own class</option><option value="all"${c.arenaScope==='all'?' selected':''}>All my classes</option></select></label>${set('market','Trading stand is open (classmates sell materials and gear for gold)','bool')}<button class="btn danger" data-a="rlTSeason">Start a new season (reset ratings)</button></div></div>
   ${typeof rlHomeTeach==='function'?rlHomeTeach(set):''}
   <div class="panel stack"><h3>Give white summon stones</h3><div class="row"><label class="f">To<select id="rlt-who"><option value="all">Everyone</option>${state.classes.map(c=>`<option value="c:${c.id}">${esc(c.name)}</option>`).join('')}${state.students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><label class="f">Stones<input type="number" id="rlt-stones" value="1" min="1" max="${RL_GIFT_MOST}"></label><button class="btn pri" data-a="rlTGive" style="align-self:flex-end">Send</button></div></div>
   <div class="panel stack"><h3>Give a champion</h3><p class="muted">Lands in their collection next time they open the Realm. If they already have it, it goes up to the stage you pick, or gets one more copy.</p><div class="row" style="flex-wrap:wrap"><label class="f">To<select id="rlt-hwho"><option value="all">Everyone</option>${state.classes.map(c=>`<option value="c:${c.id}">${esc(c.name)}</option>`).join('')}${state.students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><label class="f">Champion<select id="rlt-hero">${[0].map(()=>`<optgroup label="Heroes">${RL_HEROES.map(h=>`<option value="${h.id}">${esc(h.n)} ${'★'.repeat(h.r)}</option>`).join('')}</optgroup>`).join('')}</select></label><label class="f">Stage<select id="rlt-form"><option value="0">Stage 1</option><option value="1">Stage 2</option><option value="2">Stage 3</option></select></label><button class="btn pri" data-a="rlTGiveHero" style="align-self:flex-end">Give</button></div></div>
   <div class="panel scroll"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3>Student progress</h3><button class="btn sm" data-a="rlTLoad">${R.tload?'Refresh':'Load progress'}</button></div><table><thead><tr><th>Student</th><th>Champions</th><th>Top level</th><th>Bosses</th><th>Tower</th><th>Arena</th><th>Skill questions</th><th>White stones</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
const REALM_TCHANGE={
  rlSet(el){if(!state.settings.realm)state.settings.realm={};const k=el.dataset.k,t=el.dataset.t,v=t==='bool'?el.checked:t==='int'?boxNum(el):el.value;if(t==='int')el.value=v;
    if(k.startsWith('odds.')){state.settings.realm.odds={...rlCfg().odds,[k.slice(5)]:v}}else if(k.startsWith('sure.')){state.settings.realm.sure={...rlCfg().sure,[k.slice(5)]:v}}else state.settings.realm[k]=v;save();if(t!=='int'||k.startsWith('odds'))render()},
};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rl{display:flex;flex-direction:column;gap:14px}
.rl-dot{position:absolute;top:2px;right:2px;background:var(--bad);color:#fff;font-size:10px;border-radius:99px;padding:0 5px;line-height:15px}
.rl-res{display:flex;gap:6px;flex-wrap:wrap}
.rl-pill{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(180deg,#2a2634,#1f1c27);border:1px solid rgba(255,255,255,.09);border-radius:99px;padding:5px 12px;font-size:14px}
.rl-gold,.rl-en,.rl-tome{display:inline-block;width:20px;height:20px;margin:-3px 0;flex:none;vertical-align:-5px;background:url(art/items/coin.webp) center/contain no-repeat}
.rl-sts{width:22px;height:22px;object-fit:contain;flex:none;vertical-align:-6px}.btn>:is(.rl-gold,.rl-en,.rl-tome){margin:-3px 4px}.rl-en{background-image:url(art/items/energy.webp)}.rl-tome{background-image:url(art/items/tome.webp)}.rl-xp{display:block;background:url(art/items/xp.webp) center/contain no-repeat}.rl-tome.k1{background-image:url(art/items/skt1.webp)}.rl-tome.k2{background-image:url(art/items/skt2.webp)}.rl-tome.k3{background-image:url(art/items/skt3.webp)}.rl-tome.k4{background-image:url(art/items/skt4.webp)}.rl-tome.k5{background-image:url(art/items/skt5.webp)}
.rl-flash{background:linear-gradient(90deg,rgba(56,211,159,.2),rgba(56,211,159,.04));border:1px solid rgba(56,211,159,.4);border-radius:10px;padding:10px 14px;font-weight:600}
.rl-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#c9b3ff}
.rl-stars{color:#ffd60a;letter-spacing:-1px;text-shadow:0 0 8px rgba(255,214,10,.5);font-size:13px}.rl-stars.dim{opacity:.35}
.rl-elc{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--ec) 60%,#fff),var(--ec));box-shadow:0 0 8px color-mix(in srgb,var(--ec) 60%,transparent);vertical-align:-4px;flex:none}
.rl-port{display:block;width:100%;height:auto}
.rl-pframe{border-radius:10px;overflow:hidden;padding:2px;background:#3a3545;position:relative}
.rl-pframe svg{border-radius:8px}
.rl-rar{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border:1px solid;border-radius:999px;padding:1px 8px;margin-right:4px}
.rl-pframe.r1{--rc:#b9bcc8;--rt:#1d1e24;background:linear-gradient(160deg,#dfe0e8,#7f828f)}.rl-pframe.r2{--rc:#5fd36a;--rt:#06240c;background:linear-gradient(160deg,#9af08f,#25953a)}.rl-pframe.r3{--rc:#4aa8ff;--rt:#04172e;background:linear-gradient(160deg,#8fd0ff,#1c6fe0)}.rl-pframe.r4{--rc:#c07cff;--rt:#1e0438;background:linear-gradient(160deg,#ecc8ff,#8a2be2);box-shadow:0 0 16px -2px #a94dff}.rl-pframe.r5{--rc:#ffb52e;--rt:#2e1300;background:conic-gradient(from var(--ang,0deg),#ffd60a,#ff8a1f,#fff3b0,#ff8a1f,#ffd60a);box-shadow:0 0 22px 0 #ff8a1f;animation:spin 6s linear infinite}
.rl-hcard>.rl-pframe,.rl-sbtn>.rl-pframe,.rl-starter>.rl-pframe,.rl-pframe.big{padding:4px}
.rl-hcard>.rl-pframe::after,.rl-sbtn>.rl-pframe::after::after,.rl-starter>.rl-pframe::after,.rl-pframe.big::after{display:block;margin:4px -4px -4px;padding:3px 0;background:var(--rc);color:var(--rt);font:800 11px/1.2 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;text-align:center}
.rl-pframe.r1::after{content:'Common'}.rl-pframe.r2::after{content:'Uncommon'}.rl-pframe.r3::after{content:'Rare'}.rl-pframe.r4::after{content:'Epic'}.rl-pframe.r5::after{content:'Legendary'}
.rl-pframe::after{display:none}.rl-pframe.big::after,.rl-hcard>.rl-pframe::after,.rl-sbtn>.rl-pframe::after::after,.rl-starter>.rl-pframe::after{display:block}
.live .rl-mote{animation:rlMote 4s ease-in-out infinite}@keyframes rlMote{0%,100%{transform:translateY(0);opacity:.25}50%{transform:translateY(-14px);opacity:.9}}
.live .rl-float,.rl-float{animation:rlFloat 3s ease-in-out infinite}@keyframes rlFloat{50%{transform:translateY(-5px)}}
.rl-spin{animation:rlSpin 6s linear infinite}@keyframes rlSpin{to{transform:rotate(360deg)}}
.rl-glow{animation:rlGlow 2.2s ease-in-out infinite}@keyframes rlGlow{50%{opacity:.6}}
.rl-idle{animation:rlIdle 2.8s ease-in-out infinite;transform-origin:100px 210px}@keyframes rlIdle{50%{transform:scale(1.02,.98) translateY(1px)}}
.rl-start{align-items:center;text-align:center}.rl-hero-intro{max-width:640px}.rl-hero-intro h2{font-size:44px;margin:6px 0 10px}
.rl-starters{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;width:100%;max-width:900px}
.rl-starter{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.01)),#1a1721;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;text-align:left;transition:transform .2s}
.rl-starter:hover{transform:translateY(-6px);box-shadow:0 20px 40px -20px #000,0 0 0 1px #b970ff}
.rl-sname{display:flex;gap:8px;align-items:center;font-size:18px}.rl-sdesc{font-size:14px}
.rl3d-wrap{overflow:hidden;display:none}
.rl3d-frame{width:100%;height:100%;border:0;display:block}
/* walking on an upright phone: messages stand under the quest box and never catch the finger on the walking circle */
@media(max-width:600px) and (min-height:501px){body:has(.rl3d-frame):not(:has(.modal,.rlm-win,.rlb)) .toast{top:196px;bottom:auto;left:12px;right:72px;max-width:none;width:fit-content;font-size:14px;line-height:1.35}body:has(.rl3d-frame) .toast:not(:has(button)){pointer-events:none}}
/* on a computer or tablet: above the map and the Emotes button, not over them */
@media(min-width:601px) and (min-height:481px){body:has(.rl3d-frame):not(:has(.modal,.rlm-win,.rlb,.rl-npanel)) .toast{bottom:240px}}
/* sideways: below the buttons at the top, or it lies over the world's own message at the bottom */
@media(max-height:480px){body:has(.rl3d-frame):not(:has(.modal,.rlm-win,.rlb)) .toast:not(:has(button)){top:52px;bottom:auto;right:12px;max-width:min(330px,42vw);font-size:13px;line-height:1.3;padding:7px 12px;pointer-events:none}}
.rl3d-panel{position:absolute;right:12px;top:12px;width:min(340px,calc(100% - 24px));max-height:calc(100% - 24px);display:flex;flex-direction:column;gap:8px;pointer-events:none}
.rl3d-panel>*{pointer-events:auto}
.rl3d-panel .rl-npanel{position:static;width:auto;max-height:none;overflow:auto}
.rl3d-panel .rl-flash{margin:0}
.rl-npanel{position:absolute;right:12px;top:12px;bottom:12px;width:min(340px,calc(100% - 24px));overflow:auto;background:rgba(20,17,28,.88);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 40px -20px #000;cursor:default}
.rl-npanel.hint{bottom:auto}
.rl-lns{display:grid;gap:6px}.rl-lns>*{all:unset;box-sizing:border-box;position:relative;display:flex;gap:10px;align-items:center;min-height:42px;padding:6px 10px 8px;border-radius:8px;background:rgba(255,255,255,.06);overflow:hidden}.rl-lns>button{cursor:pointer}.rl-lns>button:hover{background:rgba(255,255,255,.13)}.rl-lns>button:focus-visible{outline:2px solid #fff}.rl-lns>.on{box-shadow:inset 0 0 0 2px #ffd23f}
.rl-lns>*>span:not(.rl-mi){flex:1;min-width:0}.rl-lns>*>.rl-mi,.rl-lns>*>.rl-gi:first-child,.rl-lns>*>svg:first-child{width:28px;height:28px;flex:none}.rl-lns>*>i:first-child{margin:0 6px;flex:none}.rl-lns u{position:absolute;left:0;bottom:0;height:3px;background:#ffd23f}.rl-lns .ok u{background:#38d39f}.rl-lns .ok>b{color:#5fe0b0;width:20px;text-align:center}.rl-lns small{display:block;color:#b9b5cc;font-size:13px}
.rl-lns .rl-gi{--g1:#e9dcc4;--g2:#c9a877;--g3:#8d6a43;--g4:#5a422a}.btn:has(>.rl-arr){display:inline-flex;gap:7px;align-items:center;justify-content:center}.btn.pri>.rl-arr{fill:currentColor}.rl-arr{width:18px;height:18px;flex:none;fill:#ffd23f;transform:rotate(45deg)}.rl-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rl-npanel h4,.rl-npanel p{margin:0}.rl-rws{display:inline-flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-weight:600}
.rl-ntype{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#c9b3ff}
.rl-npanel .rl-foes{flex-wrap:nowrap}.rl-npanel .rl-foe{flex:0 1 62px;min-width:0}.rl-npanel .rl-foe svg,.rl-npanel .rl-foe img{max-width:100%}.rl-foes{display:flex;gap:6px;flex-wrap:wrap}.rl-foe{width:62px;position:relative}.rl-foe svg{border-radius:8px;border:1px solid rgba(255,255,255,.1)}.rl-foe svg{display:block}.rl-foe b{position:absolute;left:1px;right:1px;bottom:1px;padding:10px 1px 3px;border-radius:0 0 7px 7px;background:linear-gradient(transparent,rgba(8,7,14,.88) 45%);color:#fff;font-size:12px;line-height:1.05;text-align:center}
.rl-qrow{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)}.rl-qrow.me{background:rgba(255,214,10,.08)}
.rl-shop{display:grid;gap:6px}.rl-buy{display:grid;grid-template-columns:1fr auto;gap:2px 10px;text-align:left;background:linear-gradient(180deg,#2c2836,#221e2b);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:8px 10px}.rl-buy span:last-child{grid-row:1/3;grid-column:2;align-self:center;display:flex;gap:4px;align-items:center;font-weight:700}
.rl-tiers{display:flex;gap:6px;flex-wrap:wrap}
@media(max-width:700px){.rl-npanel{position:static;width:auto;margin-top:12px;max-height:none}}
.rl-sec{margin-bottom:6px}
.rl-team{display:grid;grid-template-columns:repeat(4,minmax(0,170px));gap:12px}
.rl-slot{border:2px dashed rgba(255,255,255,.15);border-radius:12px;min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:none;color:var(--muted);padding:6px}
.rl-slot.filled{border-style:solid;border-color:rgba(255,255,255,.1);background:rgba(255,255,255,.03)}.rl-slot.filled .rl-pframe{width:100%}
.rl-slot{position:relative;transition:border-color .15s,background .15s,transform .15s}.rl-plus{font-size:28px;line-height:1;opacity:.5}
.rl-sbtn{background:none;border:0;color:inherit;font:inherit;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0}
.rl-sx::before{content:"";position:absolute;inset:-8px}.rl-sx{position:absolute;top:4px;right:4px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:#1a1721;color:#fff;font-size:16px;line-height:1;display:grid;place-items:center;z-index:2}.rl-sx:hover{background:#d7263d}
[data-drag]{cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.rl-heroes img{-webkit-user-drag:none}
.rl-dragging,.rl-dragging *{cursor:grabbing!important}
.rl-dragging .rl-slot{border-color:rgba(255,214,10,.5)}.rl-dragging .rl-slot:not(.filled){background:rgba(255,214,10,.04)}
.rl-slot.over{border-color:#ffd60a!important;border-style:solid;background:rgba(255,214,10,.14)!important;transform:scale(1.04)}
.rl-hcard.onteam{outline:2px solid rgba(255,214,10,.5);outline-offset:-2px}
.dragging{opacity:.3}
.rl-ghost{position:fixed;left:0;top:0;width:90px;pointer-events:none;z-index:9999;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55))}.rl-ghost .rl-pframe{width:90px;transform:rotate(-4deg) scale(1.05)}
.rl-ghost i{display:none;position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);background:#d7263d;color:#fff;font:700 11px/1 system-ui,sans-serif;font-style:normal;letter-spacing:.06em;text-transform:uppercase;padding:4px 7px;border-radius:5px}.rl-ghost.out i{display:block}.rl-ghost.out .rl-pframe{opacity:.6}
/* the collection: every card is one size, so the first name only; the whole name is on the champion's own page */
.rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.rl-hcard{background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.01)),#1a1721;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:5px;text-align:left;position:relative;transition:transform .18s}
.rl-hcard:hover:not(:disabled){transform:translateY(-4px)}
.rl-hcard.unowned{opacity:.55}.rl-sil svg{filter:brightness(.12) saturate(0) contrast(1.4)}
.rl-hc-name{display:flex;gap:6px;align-items:center;font-size:14px;line-height:1.1}.rl-hc-name b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rl-hc-sub{display:flex;justify-content:space-between;align-items:center;font-size:13px;line-height:1.2;white-space:nowrap}
.rl-tslot{position:absolute;top:10px;left:10px;background:#ffd60a;color:#17140a;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:1px 6px;border-radius:4px}
.rl-hd{display:grid;grid-template-columns:minmax(240px,320px) 1fr;gap:20px;align-items:start}
.rl-pframe.big{width:100%}
.rl-hname{font-size:40px}
.rl-hd-main{grid-column:2;grid-row:1/3}.rl-hd{grid-template-rows:auto 1fr}
@media(max-width:900px){.rl-hd{grid-template-columns:minmax(0,1fr)}.rl-hd-art{max-width:300px;margin:0 auto}.rl-hd-main{display:contents}.rl-hd-main>*{order:3}.rl-hd-main>:first-child{order:1}.rl-gpanel{order:2}.rl-gpanel{max-width:420px;width:100%;margin:0 auto}}
@media(max-width:600px){.rl-team{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.rl-slot{padding:4px;gap:3px;min-height:100px;font-size:13px}.rl-sbtn{gap:3px}.rl-sx{top:-5px;right:-5px;width:26px;height:26px}.rl-heroes .rl-sec h2{font-size:28px}.rl-heroes .rl-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.rl-heroes .rl-hcard{padding:4px;gap:3px}.rl-heroes .rl-hc-sub{font-size:min(12px,3.1vw);gap:3px}.rl-heroes .rl-hc-sub .rl-stars{font-size:clamp(7px,2.3vw,12px);letter-spacing:-.06em}.rl-heroes .rl-tslot{top:6px;left:6px}}
@media(max-height:800px) and (min-width:601px){.rl-grid{grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}.rl-hcard{padding:5px;gap:4px}}
@media(max-height:500px) and (min-width:560px){.rl-heroes .rl-grid{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}body .rl-heroes .rl-team{grid-template-columns:repeat(4,88px)}.rl-heroes .rl-slot{min-height:0;padding:5px}.rl-heroes .rl-hc-sub .rl-stars{font-size:10px}}
.rl-stats{display:grid;gap:2px}.rl-srow{display:grid;grid-template-columns:1fr auto 60px;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.06)}.rl-srow span:last-child{text-align:right;font-size:13px}
.rl-skill{border-left:3px solid #b970ff;padding:2px 0 2px 10px}.rl-skill.lead{border-color:#ffd60a}
.rl-mathtag{display:inline-block;background:rgba(255,214,10,.15);color:#ffd60a;border-radius:4px;padding:0 6px;font-size:12px;font-weight:700}
.rl-gpanel{padding:14px;display:grid;gap:10px}
.rl-gplaces{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rl-gplace{all:unset;box-sizing:border-box;position:relative;cursor:pointer;display:block;border-radius:8px}.rl-gplace:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.rl-gplace:hover .rl-gtile{filter:brightness(1.18)}
.rl-gtile{position:relative;display:grid;place-items:center;aspect-ratio:1;border-radius:8px;border:2px solid #8a8595;background:radial-gradient(circle at 50% 40%,#56525f,#24212b);box-shadow:inset 0 0 0 1px rgba(0,0,0,.55);--g1:color-mix(in srgb,var(--sc) 55%,#fff);--g2:var(--sc);--g3:color-mix(in srgb,var(--sc) 38%,#100d16);--g4:#f0cd7a}
.rl-gtile.rare{border-color:#4aa8ff;background:radial-gradient(circle at 50% 40%,#2f6ca3,#10263c)}.rl-gtile.epic{border-color:#b970ff;background:radial-gradient(circle at 50% 40%,#6b3a99,#25123a)}.rl-gtile.legendary{border-color:#ff9a2a;background:radial-gradient(circle at 50% 40%,#a85e17,#3a1c08)}
.rl-gtile.none{border:2px solid #57502f;background:linear-gradient(160deg,#201d18,#141219);--g1:#7d7350;--g2:#675e40;--g3:#3b3626;--g4:#8b8058}
.rl-gi{width:66%;height:66%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}.rl-gi.pic{width:88%;height:88%;object-fit:contain}.rl-gi .g1{fill:var(--g1)}.rl-gi .g2{fill:var(--g2)}.rl-gi .g3{fill:var(--g3)}.rl-gi .g4{fill:var(--g4)}
.rl-gst,.rl-glv,.rl-gplus{position:absolute;font-style:normal;line-height:1}.rl-gst{top:4px;left:0;right:0;text-align:center;font-size:11px;letter-spacing:1px;color:#ffd60a;text-shadow:0 1px 2px #000}
.rl-glv{right:5px;bottom:4px;font-size:13px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}.rl-gplus{right:5px;bottom:5px;width:20px;height:20px;line-height:17px;text-align:center;border-radius:50%;border:1.5px solid #a89a68;color:#d8c98f;background:#17151b;font-size:16px;font-weight:700}
.rl-ritem .rl-gtile{width:64px;margin:0 auto 4px}.rl-gdot{position:absolute;top:-4px;right:-4px;width:13px;height:13px;border-radius:50%;background:#ff3b4e;border:2px solid #17151b}
.rl-gline{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.rl-gline::before,.rl-gline::after{content:"";flex:1;height:1px;background:rgba(240,205,122,.35)}
.rl-gtot{text-align:center;margin-top:4px;color:#f0cd7a}.rl-gpanel .rl-srow{grid-template-columns:1fr auto 62px}
.rl-gcard{display:grid;grid-template-columns:62px 1fr;column-gap:10px;row-gap:1px;align-content:center;text-align:left;background:linear-gradient(180deg,#2a2634,#1d1a24);border:1px solid rgba(255,255,255,.08);border-left:3px solid #6f6a7a;border-radius:10px;padding:8px 10px;position:relative}
.rl-gcard.rare{border-left-color:#4aa8ff}.rl-gcard.epic{border-left-color:#b970ff;box-shadow:0 0 14px -8px #b970ff}.rl-gcard.legendary{border-left-color:#ff8a1f;box-shadow:0 0 16px -8px #ff8a1f}
.rl-gcard>.rl-gtile{grid-row:1/5;align-self:center}.rl-gcard .rl-gst{font-size:9px;top:3px;letter-spacing:0}
.rl-gcard.sel{outline:2px solid var(--accent)}
.rl-gs-set{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.rl-sets{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}.rl-setb{border-left:3px solid var(--sc);padding:2px 0 2px 10px;display:grid;gap:4px;align-content:start}.rl-setb>b{color:var(--sc)}.rl-setb p{display:flex;gap:8px;align-items:baseline;color:var(--muted);font-size:14px}.rl-setb p.on{color:inherit}.rl-setb i{flex:none;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;font-style:normal;font-size:12px;font-weight:800;background:rgba(255,255,255,.1)}.rl-setb p.on i{background:var(--sc);color:#17141d}
.rl-gown{position:absolute;right:8px;top:8px;font-style:normal;font-size:11px;color:var(--muted)}
.rl-lv{color:var(--accent)}.rl-lv.h{color:#ff9d3c}.rl-lv.x{color:#ff5f6d;text-shadow:0 0 10px #ff5f6d}
.rl-up{display:grid;gap:6px;padding:12px;border-radius:10px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}.rl-up p{margin:0}.rl-uprow{display:flex;justify-content:space-between;gap:8px}
.rl-upbar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.rl-upbar i{display:block;height:100%;background:var(--accent)}
.rl-up .rl-mi{display:inline-block;width:20px;height:20px;vertical-align:-4px;margin-right:3px}.rl-up i{font-style:normal}.rl-uphead{font-size:20px}.rl-uppity{align-items:center;font-size:13px;color:var(--muted)}.rl-uppb{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.rl-uppb i{display:block;height:100%;background:#7fd4ff}
.rl-upgos{display:flex;gap:8px;margin-top:4px}.rl-upgo{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 6px}.rl-upcost{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 8px}.rl-upcost>span{display:inline-flex;align-items:center;gap:3px}.rl-upcost .rl-mi,.rl-upcost svg,.rl-upcost img{margin:0;vertical-align:0;position:static}.rl-upgo{justify-content:flex-start}.rl-upgo small{font-size:12px;font-weight:700;text-transform:none;letter-spacing:0}.rl-upgo.pri small{color:#3a2c00}.rl-upgo.pri .bad{color:#8a0f1c;font-weight:800}.rl-upgo.pri:disabled{opacity:.6}.rl-upfind{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;font-size:13px}.rl-gain{float:right;font-size:15px;font-weight:700}.rl-gain.bad{color:#ff8f8f}.rl-upgo .good{color:#5fe3a1}
.rl-upsay{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;padding:6px 10px;border-radius:8px;background:rgba(95,227,161,.15);font-weight:800;font-size:16px}.rl-upsay i{font-weight:900}.rl-upsay.fail{background:rgba(255,194,102,.15)}.rl-upsay.down{background:rgba(255,90,90,.2)}.rl-upsay small{margin-left:6px;font-size:13px;color:#7fd4ff;white-space:nowrap}.rl-upsay.ok{color:#5fe3a1}.rl-upsay.fail{color:#ffc266}.rl-upsay.down,.rl-up .bad{color:#ff8f8f}
.rl-up.ok{animation:rlUpOk .6s ease-out}.rl-up.fail,.rl-up.down{animation:rlUpNo .4s}
@keyframes rlUpOk{0%{box-shadow:0 0 0 3px #5fe3a1,0 0 34px #5fe3a1}100%{box-shadow:0 0 0 0 transparent}}@keyframes rlUpNo{20%{transform:translateX(-6px)}50%{transform:translateX(5px)}80%{transform:translateX(-3px)}}
@media(prefers-reduced-motion:reduce){.rl-up{animation:none!important}}
.rl-gwrap{display:grid;grid-template-columns:1fr 320px;gap:14px;align-items:start}@media(max-width:820px){.rl-gwrap{grid-template-columns:1fr}}
.rl-gf{margin-bottom:10px}.rl-gx{display:none}
/* an upright phone or tablet: what was tapped opens at the lower edge, over the list */
@media(max-width:820px) and (min-height:501px){.rl-gf{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rl-gf select{width:100%;min-width:0}
.rl-gwrap .rl-ggrid{max-height:none;overflow:visible}.rl-gwrap:has(>.rl-gdet){padding-bottom:62vh}.rl-gcard{scroll-margin:8px 0 62vh}
.rl-gwrap>.rl-gdet{position:fixed;left:0;right:0;bottom:0;z-index:5;max-height:60vh;overflow:auto;overscroll-behavior:contain;border-radius:18px 18px 0 0;border-top:2px solid rgba(255,255,255,.28);box-shadow:0 -18px 40px rgba(0,0,0,.6);animation:rlGUp .18s ease-out}
.rl-gx{display:grid;place-items:center;width:40px;height:40px;margin:-6px -6px -6px 0;border:0;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font-size:16px}.rl-gdet>.row:first-child .muted{margin-left:auto}.rl-gwrap>.rl-gdet{padding-bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;align-content:start}.rl-gwrap>.rl-gdet>*{grid-column:1/-1;margin:0}.rl-gwrap>.rl-gdet>.rl-sub{grid-column:auto}.rl-gdet>.rl-for{display:none}.rl-gdet>.row:not(:first-child){position:sticky;bottom:0;padding:10px 0 14px;background:#1b1822}.rl-gdet>.row:not(:first-child) .btn{flex:1;min-height:44px}}
/* small upright phones: the card is taller and tighter, so that the bar with Unequip never lies over the Upgrade button */
@media(max-width:820px) and (min-height:501px) and (max-height:740px){.rl-gwrap:has(>.rl-gdet){padding-bottom:80vh}.rl-gcard{scroll-margin:8px 0 80vh}.rl-gwrap>.rl-gdet{max-height:78vh;gap:4px 14px;padding-top:10px}.rl-gdet .rl-up{padding:8px 10px;gap:4px}.rl-gdet .rl-upbar{display:none}.rl-gdet .rl-uphead{font-size:17px}.rl-gdet .rl-upgo{padding:6px;gap:2px}.rl-gdet .rl-sub{padding:2px 0}.rl-gdet>.row:not(:first-child){padding:8px 0 10px}}
@keyframes rlGUp{from{transform:translateY(24px);opacity:.4}}@media(prefers-reduced-motion:reduce){.rl-gwrap>.rl-gdet{animation:none}}
.rl-ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px;max-height:60vh;overflow:auto;padding:2px}
.rl-main{font-size:20px}.rl-sub{border-bottom:1px solid rgba(255,255,255,.06);padding:3px 0}
.rl-arena{display:grid;grid-template-columns:minmax(260px,360px) 1fr;gap:16px;align-items:start}@media(max-width:900px){.rl-arena{grid-template-columns:1fr}}
.rl-rank{text-align:center;background:radial-gradient(80% 60% at 50% 0%,color-mix(in srgb,var(--tc) 30%,transparent),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.01)),#1a1721}
.rl-mini{width:54px;position:relative}.rl-mini span{position:absolute;bottom:2px;right:4px;font-size:11px;font-weight:800;text-shadow:0 1px 2px #000}
.rl-opp{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:8px;border-radius:10px;background:rgba(255,255,255,.03)}
@media(max-width:600px){.rl-opp{grid-template-columns:1fr auto}.rl-opp .row{grid-column:1/-1}}
.rl-bitch{display:grid;place-items:center;border-radius:10px;background:#f0e2bd;color:#3a2413;font:800 32px/1 Georgia,serif}.rl-qs{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:14px;align-items:start}.rl-qs>div{display:grid;gap:14px}.rl-morq{margin:0;padding:0 4px}
.rl-recs>div{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rl-recs p{margin:0;padding:9px 12px;border-radius:10px;background:rgba(255,255,255,.04);display:flex;flex-direction:column;line-height:1.25}.rl-recs b{font-size:19px}.rl-recs span{color:var(--muted);font-size:14px}
/* on one column the daily quests come before the long list of side quests */
@media(max-width:900px){.rl-qs{grid-template-columns:minmax(0,1fr)}.rl-qs.day>div{display:contents}.rl-qs.day>div:first-child>.panel:not(.rl-now){order:1}.rl-qs.day>div:last-child>:not(:first-child){order:2}.rl-recs>div{grid-template-columns:1fr 1fr}}
.rl-quest{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:10px;border-radius:10px;background:rgba(255,255,255,.03)}.rl-quest.ready{background:rgba(255,214,10,.08);box-shadow:inset 0 0 0 1px rgba(255,214,10,.4)}.rl-quest.done{opacity:.55}.rl-qgo{display:grid;gap:6px;justify-items:end}
.rl-rws>span{display:inline-flex;align-items:center;gap:4px}
.rl-qpic{flex:none;width:60px;height:66px;border-radius:12px;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#4b4170,#211c33)}.rl-qpic>svg{width:100%;height:100%;display:block}.rl-qpic>img{width:74%;height:74%;object-fit:contain}
.rl-quest.qp{grid-template-columns:auto minmax(0,1fr) auto}.rl-now{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center}.rl-now .rl-qpic{width:128px;height:141px;border-radius:14px}.rl-now>div:last-child{display:grid;gap:9px}.rl-now p{margin:0}
.rl-sit{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rl-sit>div{display:flex;align-items:center;gap:9px;padding:6px 10px 6px 6px;border-radius:10px;background:rgba(255,255,255,.04);line-height:1.2;font-weight:600;min-width:0}.rl-sit img{width:42px;height:42px;object-fit:contain;flex:none}.rl-sit .rlm-i{width:28px;height:28px;margin:7px;color:#ffd23f}
@media(max-width:600px){.rl-now{gap:12px}.rl-now .rl-qpic{width:88px;height:97px;align-self:start}.rl-now h2{font-size:27px}.rl-quest.qp{gap:8px 11px}.rl-quest.qp>.rl-qpic{align-self:start}.rl-quest.qp>:last-child{grid-column:2;justify-self:start}.rl-quest.qp>.btn{min-height:40px}}
/* battle */
.rlb-top{position:absolute;top:0;left:0;right:0;z-index:4;padding:12px 18px 26px;background:linear-gradient(180deg,rgba(10,8,16,.78),transparent);color:#fff;pointer-events:none;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.rlb-order .muted{color:#fff;text-shadow:0 1px 4px #000}.rlb-top>*{pointer-events:auto}.rlb-top .muted{color:#d9d3e4}
.rlb-speed{position:relative}.rlb-speed [aria-disabled="true"]{opacity:.4;filter:grayscale(1);cursor:not-allowed}
.rlb-tip{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);width:max-content;max-width:210px;padding:8px 12px;border-radius:10px;background:rgba(16,13,24,.95);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:14px;line-height:1.3;text-align:center;visibility:hidden}.rlb-tip.on{visibility:visible}.rlb-top b{font-family:var(--display);font-size:22px;letter-spacing:.04em;text-transform:uppercase;font-weight:400}
.rlb-order{position:absolute;z-index:5;top:10px;left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;min-height:40px}.rlb-oc{width:34px;border-radius:6px;overflow:hidden;border:2px solid #4aa8ff}.rlb-oc.e{border-color:#ff4d6d}.rlb-oc:first-of-type{width:44px;box-shadow:0 0 12px #ffd60a}
.rlb-fx{position:absolute;inset:0;pointer-events:none;z-index:3}
.rlb-float{position:absolute;top:10%;font-family:var(--display);font-size:22px;pointer-events:none;z-index:4;text-shadow:0 2px 0 #000,0 0 10px rgba(0,0,0,.8);animation:rlRise 1.05s ease-out forwards;white-space:nowrap}
.rlb-float.crit{color:#ffb800;font-size:30px}.rlb-float.dmg{color:#fff}.rlb-float.dot{color:#ff8a3d;font-size:18px}.rlb-float.heal{color:#5ef0b0}.rlb-float.buff{color:#7ab8ff;font-size:15px}.rlb-float.debuff{color:#ff7a8f;font-size:15px}.rlb-float.adv{color:#ffd60a;font-size:13px;top:40%}.rlb-float.weak{color:#a69fb0;font-size:13px;top:40%}.rlb-float.muted{color:#a69fb0;font-size:14px}
@keyframes rlRise{0%{transform:translateY(8px) scale(.7);opacity:0}15%{transform:translateY(0) scale(1.1);opacity:1}100%{transform:translateY(-34px);opacity:0}}
.rlb-banner{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--display);font-size:56px;color:#fff;text-shadow:0 0 30px var(--elc);z-index:5;animation:rlBanner 1.3s ease-out forwards;pointer-events:none}@keyframes rlBanner{0%{transform:scale(1.6);opacity:0}20%{transform:scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}
.rlb-panel{position:absolute;z-index:6;left:50%;bottom:14px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:rgba(22,19,29,.88);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:10px 18px;box-shadow:0 18px 40px -18px #000}
.rlb-panel.skillbar{display:flex;align-items:center;gap:14px;min-height:78px;padding:9px 12px;width:min(980px,calc(100% - 24px))}
.rlb-panel:has(.rlb-res){top:50%;bottom:auto;transform:translate(-50%,-50%);width:min(680px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;padding:22px;background:rgba(22,19,29,.95);box-shadow:0 0 0 100vmax rgba(10,8,16,.55)}
.rlb-who{display:flex;gap:10px;align-items:center;flex:0 0 auto;min-width:0;max-width:240px}.rlb-who .rl-pframe{width:52px;flex:0 0 auto}
.rlb-hint{display:flex;flex-direction:column;gap:2px;min-width:0}.rlb-hint b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rlb-hint span{font-size:13px;color:var(--muted)}.rlb-hint #rlb-hint b{white-space:normal}
.rlb-hint.wide{flex:1;align-items:center;text-align:center}
.rlb-skills{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:1;min-width:0}
.rlb-sk{position:relative;display:flex;flex-direction:column;justify-content:center;gap:2px;text-align:left;min-height:58px;background:linear-gradient(180deg,#3a3349,#262031);border:1px solid rgba(255,255,255,.12);border-radius:11px;padding:8px 10px 8px 36px;transition:transform .12s,border-color .12s,box-shadow .12s}
.rlb-sk b{font-size:14px;line-height:1.15}.rlb-sk kbd{position:absolute;left:9px;top:50%;transform:translateY(-50%);width:20px;height:20px;display:grid;place-items:center;border-radius:6px;background:rgba(255,255,255,.1);font:700 11px/1 var(--mono,monospace);color:var(--muted)}
.rlb-sk:hover:not(:disabled),.rlb-sk:focus-visible{transform:translateY(-2px);border-color:#ffd60a}.rlb-sk.on{border-color:#ffd60a;box-shadow:0 0 18px -6px #ffd60a;background:linear-gradient(180deg,#4a3f22,#2c2516)}.rlb-sk:disabled{opacity:.5}
.rlb-sk .st{font-size:12px;font-weight:700;color:#ffd60a}.rlb-sk.cd .st{color:var(--muted)}.rlb-sk.pas{opacity:.6}
.rlb-sk .tip{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translate(-50%,4px);width:max(100%,250px);max-width:320px;padding:9px 11px;border-radius:10px;background:#0f0c14f2;border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 30px -10px #000;font-size:12.5px;line-height:1.35;font-weight:400;color:#e8e4f0;opacity:0;pointer-events:none;transition:opacity .12s,transform .12s;z-index:20}
.rlb-sk:hover .tip,.rlb-sk:focus-visible .tip,.rlb-sk.on .tip{opacity:1;transform:translate(-50%,0)}
.rlb-skills .rlb-sk:first-child .tip{left:0;transform:translate(0,4px)}.rlb-skills .rlb-sk:first-child:hover .tip,.rlb-skills .rlb-sk:first-child.on .tip,.rlb-skills .rlb-sk:first-child:focus-visible .tip{transform:none}
.rlb-skills .rlb-sk:last-child .tip{left:auto;right:0;transform:translate(0,4px)}.rlb-skills .rlb-sk:last-child:hover .tip,.rlb-skills .rlb-sk:last-child.on .tip,.rlb-skills .rlb-sk:last-child:focus-visible .tip{transform:none}
.rlb-mathov{position:absolute;inset:0;z-index:400;display:grid;place-items:center;padding:14px;background:rgba(10,8,16,.55);backdrop-filter:blur(2px);animation:rlbOvIn .18s ease-out}
.rlb-mathov .rlb-math{width:min(1040px,100%);max-height:100%;overflow:auto;background:#1a1721f2;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:14px;box-shadow:0 20px 50px -20px #000}
.rlb:has(.rlb-mathov) .rlb-panel{visibility:hidden}
.rlb-mathov .choices{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rlb-note{font-size:13px;margin:0}
.rlb-mg{display:grid;grid-template:"q p" auto "c p" auto "n p" 1fr/minmax(0,1fr) minmax(0,1.15fr);gap:10px 14px}.rlb-mg>.q{grid-area:q}.rlb-mg>.choices{grid-area:c}.rlb-mg>.rlb-note{grid-area:n}.rlb-mg>rl-pad{grid-area:p;min-height:380px}
.rlb-sk.ic{padding-left:64px}.rlb-sk.ic .rl-skic{position:absolute;left:8px;top:50%;transform:translateY(-50%)}
.rlb-sk.ic kbd{left:42px;top:auto;bottom:4px;transform:none;width:16px;height:16px;font-size:9.5px;background:#0f0c14d9}
.rlb-sk.cd .rl-skic{filter:grayscale(.85) brightness(.7)}
.rl-skill.ic{display:grid;grid-template-columns:46px 1fr;column-gap:12px;align-items:start}.rl-skill.ic>.rl-skic{grid-row:1 / span 3}.rl-skill.ic>*{grid-column:2}.rl-skill.ic>.rl-skic{grid-column:1}
@media(max-width:700px){.rlb-sk.ic{padding:8px 4px 7px;align-items:center;text-align:center;gap:1px}.rlb-sk.ic .rl-skic{position:static;transform:none;width:34px;height:34px;border-radius:9px;margin-bottom:3px}.rlb-sk.ic b{font-size:12px}.rlb-sk.ic .st{font-size:10.5px}}
@keyframes rlbOvIn{from{opacity:0}to{opacity:1}}
.rlb-mathov.sheet{position:fixed;inset:0;z-index:1000;place-items:end center;padding:0;background:rgba(10,8,16,.45)}.rlb-mathov.sheet .rlb-math{border-radius:18px 18px 0 0;max-height:82vh;padding:14px 14px calc(14px + env(safe-area-inset-bottom));animation:rlbUp .2s ease-out}
@keyframes rlbUp{from{transform:translateY(30px)}to{transform:none}}
@media(max-width:1000px){.rlb-order{top:58px;left:14px;transform:none;min-height:0}.rlb:has(.rlb-mathov) .rlb-order{visibility:hidden}.rlb-oc{width:28px}.rlb-oc:first-of-type{width:34px}.rlb-top{padding:10px 12px 24px;flex-wrap:nowrap;gap:8px}.rlb-top b{font-size:18px}}
@media(max-width:1000px) and (max-height:600px){.rlb:has(.rlb-mathov) .rlb-top{visibility:hidden}}
@media(max-width:700px) and (min-height:501px){.rlb-top{flex-wrap:wrap;row-gap:6px}.rlb-tip{left:0;transform:none}.rlb-top:has(.rlb-tip.on){z-index:9}.rlb-top>*{flex:1 0 100%}.rlb-top .row{justify-content:space-between}.rlb-order{top:88px;left:12px}}
@media(max-height:500px){.rlb-top{padding:6px 12px 14px}.rlb-order{top:34px;left:12px;gap:4px}.rlb-oc,.rlb-oc:first-of-type{width:22px}.rlb:has(.rlb-mathov) :is(.rlb-top,.rlb-order){visibility:hidden}.rlb-mathov{padding:6px}.rlb-mathov .q{padding:8px}.rlb-panel{bottom:6px}.rlb-panel.skillbar{min-height:0;padding:5px 8px}.rlb-sk{min-height:46px}.rlb-top b{font-size:16px}}
@media(max-width:700px){.rlb-panel.skillbar{flex-direction:column;align-items:stretch;gap:8px;padding:8px}.rlb-who{max-width:none}.rlb-who .rl-pframe{width:38px}.rlb-sk{padding:7px 6px 7px 8px;min-height:52px}.rlb-sk kbd{display:none}.rlb-sk b{font-size:12.5px}.rlb-sk .st{font-size:11px}.rlb-sk .tip{width:min(86vw,300px)}.rlb-mathov .choices{grid-template-columns:1fr}}
.rlb-math{display:flex;flex-direction:column;gap:10px}.rlb-math .q{padding:16px}
.rlb-mh{--tc:#ffd60a;position:sticky;top:-14px;z-index:1;display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:center;background:#1a1721;margin:-14px -14px 0;padding:14px 14px 8px}.rlb-mh .rl-kicker{margin:0}.rlb-mh[data-t=mid]{--tc:#ff9a3c}.rlb-mh[data-t=low]{--tc:#ff4d6d}
.rlb-clock{display:flex;align-items:baseline;gap:7px;color:var(--tc)}.rlb-clock b{font-family:var(--display);font-weight:400;font-size:40px;line-height:1;min-width:1.1em;text-align:right}.rlb-clock span{font-size:13px;font-weight:600}
.rlb-mh[data-t=low] .rlb-clock b{animation:rlTick 1s ease-in-out infinite}@keyframes rlTick{50%{transform:scale(1.14)}}
.rlb-mt{grid-column:1/-1;height:12px;background:rgba(255,255,255,.1);border-radius:99px;overflow:hidden}.rlb-mt i{display:block;height:100%;background:var(--tc)}
.rlb-verdict{font-family:var(--display);font-size:26px;line-height:1.1;margin:0}
@media(max-height:500px){.rlb-mathov .rlb-math{gap:7px;padding-bottom:8px}.rlb-mathov .rlb-mh{padding:8px 14px 4px;gap:4px 12px}.rlb-clock b{font-size:28px}.rlb-mt{height:8px}.rlb-mathov .rlb-math .q{font-size:23px;padding:8px}.rlb-mathov .q small{margin-bottom:3px;font-size:11px}.rlb-mathov .choices{grid-template-columns:1fr 1fr}.rlb-mg{gap:7px 10px}.rlb-mg>rl-pad{min-height:0;--ph:120px}.rlb-mathov .choice:has(.frac){padding:3px}.rlb-note{font-size:11.5px;line-height:1.25}.rlb-mathov .choice{font-size:20px;padding:8px 4px;min-height:44px}.rlb-mathov .choice kbd{display:none}.rlb-verdict{font-size:20px}}
@media(max-width:700px) and (min-height:501px){.rlb-mg{grid-template:"q" auto "p" auto "c" auto "n" auto/minmax(0,1fr)}.rlb-mg>rl-pad{min-height:0;--ph:clamp(110px,100dvh - 590px,260px)}.rlb-mathov.sheet .rlb-math{max-height:94vh;max-height:94dvh}.rlb-mathov .choices{grid-template-columns:1fr 1fr}.rlb-mathov .choice{padding:12px 8px}}
/* the smallest upright phones: all four answers in sight, fractions too */
@media(max-width:700px) and (min-height:501px) and (max-height:620px){.rlb-mg>rl-pad{--ph:80px}.rlb-mathov .choice{padding:7px 8px}}
.rlb-res{display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center}.rlb-res h2{font-size:56px}
.rl-ritem>.muted::first-letter{text-transform:uppercase}.rl-ritems{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.rl-ritem{display:flex;flex-direction:column;align-items:center;gap:2px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:8px 14px;min-width:90px;animation:rlReveal .5s both}.rl-ritem.gear{border-left:3px solid #6f6a7a}.rl-ritem.gear.rare{border-left-color:#4aa8ff}.rl-ritem.gear.epic{border-left-color:#b970ff}.rl-ritem.gear.legendary{border-left-color:#ff8a1f}
@media(prefers-reduced-motion:reduce){.rl *{animation:none!important;transition:none!important}}
`;document.head.appendChild(st)})();
