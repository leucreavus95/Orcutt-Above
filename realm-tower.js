"use strict";
/* ================================================================
   THE TOWER OF TRIALS: a climb for whoever has finished the story.
   Every floor has a rule from a land the student knows, every fifth
   floor is that land's boss, stronger and with one new move.

   One climb: p.st.tw = {at, base, best}. at: the floor that comes next.
   base: where a lost fight puts the student, the floor after the last
   boss they beat in this climb. best: the highest floor ever beaten here
   (p.tower, which the class list and quest q16 read, never goes down).
   Leaving after a won floor keeps the place.

   A floor: {land, r, w}. land gives the arena, the colors and the
   materials. r is a rule in TW_RULE, or b a boss's place. w: two waves.
   A rule lives on the battle as B.tw and works in simulations as well:
     tick(B,R,ev)      before every turn of anybody
     right(B,R,ev)     after a right answer
     act(B,R,u,i,ev)   after somebody used skill i
     wave(B,R)         a new wave stands ready
     pips(R)           [how many are lit, how many there are]
     hint(B,R)         what to look out for, over the skills
   Loaded after realm-door.js. Tests: realm-tower/ in the project files.
   ================================================================ */
const TW_TOP=10,TW_HOME='a6';
const twLv=f=>41+Math.round(f*.4);
// strength on top of the level, tuned with sim.js for a team that has just finished the story
const TW_HARD=[0,1.99,1.73,2.15,2.2,.9,1.91,1.96,1.96,1.77,.96];
const TW_FLOOR=[null,
 {land:'g',r:'roots',w:[['slime','wolf'],['wolf','treant']]},
 {land:'d',r:'dark',w:[['inkling','wolf','inkling'],['specter','inkling','owl']]},
 {land:'t',r:'tide',w:[['crab','slime','crab'],['wisp','crab','specter']]},
 {land:'s',r:'cold',w:[['wolf','wisp','wolf'],['owl','golem','wolf']]},
 {land:'g',b:'g8',r:'regrow'},
 {land:'e',r:'heat',w:[['imp','slime','imp'],['imp','drake','imp']]},
 {land:'l',r:'law',w:[['owl','wisp','owl'],['specter','golem','wisp']]},
 {land:'a',r:'erase',w:[['papergolem','wisp','specter'],['inkling','papergolem','drake']]},
 {land:'t',r:'wheel',w:[['slime','drake','slime'],['crab','drake','wisp']]},
 {land:'e',b:'e8',r:'ash'}];

/* ---------- the rules ---------- */
const twTeam=B=>B.side[0].filter(u=>u.alive);
const twFx=(u,k,t,ev)=>{if(rlHas(u,'immune')){ev.push({k:'resist',u:u.uid});return}u.fx=u.fx.filter(f=>f.k!==k);u.fx.push({k,t});ev.push({k:'fx',u:u.uid,f:k})};
const twOff=(u,k,ev)=>{if(rlHas(u,k)){u.fx=u.fx.filter(f=>f.k!==k);ev.push({k:'fxgone',u:u.uid})}};
const twEvery=(R,n)=>++R.t%n===0;
const TW_RULE={
 roots:{n:'Living Roots',d:'Roots heal the monsters. Cut them.',ic:'seed',
  hint:B=>B.side[1].some(u=>u.inert&&u.alive)?'Cut the root. It heals every monster.':''},
 dark:{n:'Lights Out',d:'In the dark, attacks miss. A right answer lights the lamp.',ic:'blind',
  tick(B,R,ev){if(twEvery(R,9)&&!R.on){R.on=1;ev.push({k:'tw',r:'dark'});twTeam(B).forEach(u=>twFx(u,'blind',3,ev))}},
  right(B,R,ev){if(R.on){R.on=0;twTeam(B).forEach(u=>twOff(u,'blind',ev))}},
  hint:(B,R)=>R.on?'It is dark, so attacks miss. A right answer lights the lamp.':''},
 tide:{n:'Rising Tide',d:'A wave hits when the water is full. Right answers lower it.',ic:'soak',max:4,hit:.2,
  tick(B,R,ev){if(!twEvery(R,3))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;ev.push({k:'tw',r:'tide'});for(const u of twTeam(B))rlDamage(B,u,u.maxHp*this.hit,ev,{dot:true});rlCheck(B,ev)},
  right(B,R){R.v=Math.max(0,(R.v||0)-1)},pips(R){return[R.v||0,this.max]},
  hint(B,R){return R.v===this.max-1?'The wave comes next! A right answer lowers the water.':''}},
 cold:{n:'Deep Cold',d:'Ice builds up and freezes you. Right answers melt it.',ic:'chill',max:3,
  tick(B,R,ev){if(!twEvery(R,3))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;for(const u of twTeam(B))rlIceOn(B,u,ev)},
  right(B,R,ev){const f=rlIcy(B)[0];if(f)twOff(f,'freeze',ev);for(const u of twTeam(B))if(u!==f)rlIceOff(u,ev)},pips(R){return[R.v||0,this.max]},
  hint(B,R){const I=rlIcy(B);return I.length?I.map(u=>u.name.split(',')[0]).join(' and ')+' frozen. A right answer thaws one out.':twTeam(B).some(u=>rlHas(u,'chill'))?'One more layer of ice freezes them. A right answer melts it.':''}},
 heat:{n:'Forge Heat',d:'Monsters hit harder as it heats up. Right answers cool it.',ic:'burn',max:5,each:.1,
  tick(B,R){if(twEvery(R,4))R.v=Math.min(this.max,(R.v||0)+1)},right(B,R){R.v=Math.max(0,(R.v||0)-1)},pips(R){return[R.v||0,this.max]},
  power(R){return 1+this.each*(R.v||0)},hint(B,R){return R.v>2?`Monsters hit ${Math.round(this.each*R.v*100)}% harder. A right answer cools the forge.`:''}},
 law:{n:'No Repeats',d:'Use the same skill as the champion before you, and you are marked.',ic:'mark',
  act(B,R,u,i,ev){if(u.side)return;if(R.said&&R.said.i===i&&u.alive)twFx(u,'mark',1,ev);R.said={i,n:u.name.split(',')[0]}},wave(B,R){R.said=null},
  hint:(B,R)=>R.said?`${R.said.n} just used ${R.said.i?'skill '+(R.said.i+1):'the basic attack'}. Pick another one.`:''},
 erase:{n:'Wiped Out',d:'Skills get erased. A right answer writes one back.',ic:'erased',max:3,
  tick(B,R,ev){if(!twEvery(R,2))return;R.v=(R.v||0)+1;if(R.v<this.max)return;R.v=0;const W=rlWipeable(B);if(!W.length)return;const w=W[Math.floor(Math.random()*W.length)];
   w.x.fx.push({k:'erased',t:4,i:w.i,o:B.turn*10});ev.push({k:'fx',u:w.x.uid,f:'erased'})},
  right(B,R,ev){const e=rlErased(B)[0];if(e){e.u.fx=e.u.fx.filter(f=>f!==e.f);ev.push({k:'fxgone',u:e.u.uid})}},pips(R){return[R.v||0,this.max]},
  hint(B){const E=rlErased(B);return E.length?'Erased: '+E.map(({u,f})=>u.name.split(',')[0]+'’s '+u.sk[f.i].n).join(' and ')+'. A right answer writes one back.':''}},
 wheel:{n:'Healing Wheel',d:'Monsters heal until 3 right answers turn the wheel.',ic:'regen',max:3,heal:.05,
  start(B,R,u,ev){if(u.side&&u.alive&&(R.v||0)<this.max)rlHeal(u,u.maxHp*this.heal,ev)},right(B,R){R.v=Math.min(this.max,(R.v||0)+1)},wave(B,R){R.v=0},pips(R){return[R.v||0,this.max]},
  hint(B,R){const n=this.max-(R.v||0);return n>0?`${n} more right answer${n>1?'s':''} to stop the healing.`:'The wheel has turned. They no longer heal.'}},
 regrow:{n:'Thornback',d:'His roots grow back at half health. Cut them again.',ic:'seed',
  hint:B=>B.side[1].some(u=>u.inert&&u.alive)?'Cut the roots first. They heal Thornback every turn.':B.side[1].some(u=>u.boss&&u.alive&&!u.tw.done)?'At half health his roots grow back.':''},
 ash:{n:'Pyre Colossus',d:'His ash blinds you. A right answer clears it.',ic:'blind',
  right(B,R,ev){twTeam(B).forEach(u=>twOff(u,'blind',ev))},
  hint:B=>twTeam(B).some(u=>rlHas(u,'blind'))?'Ash in your eyes. A right answer clears it.':RL_HINTS.fight_e8(B)}
};
const twRule=B=>B&&B.tw&&TW_RULE[B.tw.k];

// the bosses' new moves are their fourth skill. The first three stay as they are in their own land
const TW_MOVE={regrow:rlSk('Regrowth',{tg:'self',fx:[]}),ash:rlSk('Ash Cloud',{tg:'eA',m:.7,fx:[['blind',3,100]]})};
const _rlAITw=rlAI;
rlAI=function(B,u){const M=u.tw,R=B.tw;
  if(M&&M.k==='regrow'&&!M.done&&u.hp<=u.maxHp*.5&&B.side[u.side].some(x=>x.inert&&!x.alive)){M.done=1;return{i:3}}
  if(M&&M.k==='ash'&&!(u.charge>0)&&u.hp<=u.maxHp*.75&&!((M.n=(M.n||0)+1)%4-1))return{i:3};
  const a=_rlAITw(B,u);
  // on auto a champion doesn't repeat the skill before him when another one is ready
  if(R&&R.k==='law'&&!u.side&&R.said&&a.i===R.said.i){const k=[1,2,0].find(i=>i!==R.said.i&&rlUsable(u,i)&&u.sk[i].tg!=='a1');if(k!=null)return{i:k,tid:B.side[1].filter(x=>x.alive).sort((a,b)=>a.hp-b.hp)[0].uid}}
  return a};
const _rlBattleTw=rlBattle;
rlBattle=function(a,w,o){const B=_rlBattleTw(a,w,o);if(o&&o.tw){B.tw={k:o.tw,t:0};const load=B.loadWave;B.loadWave=()=>{load();const T=twRule(B);if(T.wave)T.wave(B,B.tw)}}return B};
const _rlTurnStartTw=rlTurnStart;
rlTurnStart=function(B,u){const T=twRule(B),pre=[];if(!T)return _rlTurnStartTw(B,u);
  if(T.tick)T.tick(B,B.tw,pre);if(B.status!=='go'||!u.alive)return{ev:pre,can:false};
  if(T.start)T.start(B,B.tw,u,pre);const r=_rlTurnStartTw(B,u);return{ev:pre.concat(r.ev),can:r.can}};
const _rlActTw=rlAct;
rlAct=function(B,u,i,tid,power){const T=twRule(B),R=B.tw;if(T&&T.power&&u.side)power=(power==null?1:power)*T.power(R);
  const back=B._counter,ev=_rlActTw(B,u,i,tid,power);if(!T||back||B.status!=='go')return ev;
  if(i===3&&u.tw&&u.tw.k==='regrow'&&u.alive)for(const x of B.side[u.side])if(x.inert&&!x.alive){x.alive=true;x.hp=Math.round(x.maxHp*.6);x.fx=[];ev.push({k:'tw',r:'root',u:x.uid})}
  if(T.act)T.act(B,R,u,i,ev);return ev};
const _rlAnswerFxTw=rlAnswerFx;
rlAnswerFx=function(B,u,ok){const ev=_rlAnswerFxTw(B,u,ok),T=twRule(B);if(ok===true&&T&&T.right&&u&&!u.side&&B.status==='go')T.right(B,B.tw,ev);return ev};

/* ---------- building a floor ---------- */
function twWaves(p,f){const F=TW_FLOOR[f],lv=twLv(f),el=RL_REG[F.land].pool;let W;
  if(F.b){const n=RL_N[F.b],was=n.lv;n.lv=lv-rlUp(p,F.b[0]);try{W=rlEncounter(F.b,{seed:f}).waves}finally{n.lv=was}
    for(const u of W.flat())if(u.boss){u.tw={k:F.r};u.sk=[...u.sk.slice(0,3),TW_MOVE[F.r]]}}
  else W=F.w.map((w,i)=>{const U=w.map(id=>rlMonUnit(id,(el.find(q=>q[0]===id)||[0,RL_REG[F.land].el])[1],lv));
    if(F.r==='roots'){for(const u of U)u.rootHeal=.06;const r=rlMonUnit('root','wind',lv);r.inert=1;U.splice(1,0,r)}return U});
  W.forEach(w=>rlHarden(w,TW_HARD[f]));return W}

/* ---------- the climb ---------- */
const rlTwOpen=p=>!!p.clr.a8||p.tower>0;   // whoever climbed the old tower may stay
const rlTw=p=>{const st=rlSt(p);return st.tw||(st.tw={at:1,base:1,best:0})};
// rlLaunch asks for the next floor
function rlTwFight(p){const T=rlTw(p),f=Math.min(T.at,TW_TOP),F=TW_FLOOR[f];T.at=f;
  return{waves:twWaves(p,f),ctx:{node:TW_HOME,kind:'tower',floor:f,lv:twLv(f),reg:F.land,el:RL_REG[F.land].el,tw:F.r,title:`Tower · Floor ${f}`}}}
const TW_PRIZE={10:['ti-tower10','extra-cape-tower']};
// what a floor pays, once (Albert, Dec 22: a lot less gold; 10 gems and 2 tomes a floor, 20 and 5 at bosses, and no gear from bosses)
const twGold=f=>f%5?1000:2000,twGems=f=>f%5?10:20,twTomes=f=>f%5?2:5;
const twMats=f=>['wood','ore','plant'].map(t=>rlRegMat(TW_FLOOR[f].land,t));
const _rlFinishTw=rlFinish;
rlFinish=function(p,ctx,won,team){if(ctx.kind!=='tower')return _rlFinishTw(p,ctx,won,team);
  const f=ctx.floor,F=TW_FLOOR[f],T=rlTw(p),first=f>T.best;let res;
  // a floor pays once (Albert, Dec 22: "i dont want the floors farmable"). Beaten again it only counts for quests
  if(!won||!first){res={won,items:[],xp:{},ups:{}};if(!won)return res;
    rlQ(p,'winAny',{});for(const k of ctx.kills||[]){p.kills[k]=(p.kills[k]||0)+1;rlQ(p,'kill',{el:k});rlQ(p,'killAny',{})}}
  else{T.best=f;
    // the usual spoils of a fight in that land, with the Tower's own gold, and what only the Tower gives
    res=_rlFinishTw(p,{...ctx,node:undefined,kind:F.b?'elite':'battle'},won,team);
    const add=(k,m,v)=>res.items.push({k,m,v}),G=res.items.find(i=>i.k==='gold');p.gold+=twGold(f)-G.v;G.v=twGold(f);
    if(F.b){const drop=new Set(res.items.filter(i=>i.k==='gear').map(i=>i.g.i));if(drop.size){p.gear=p.gear.filter(g=>!drop.has(g.i));res.items=res.items.filter(i=>i.k!=='gear')}}
    p.tomes+=twTomes(f);add('tomes',0,twTomes(f));p.gems+=twGems(f);add('gems',0,twGems(f));
    for(const m of twMats(f)){p.store[m]=(p.store[m]||0)+3;add('mat',m,3)}
    if(F.b){const m='core_'+F.land;rlGather(p,m,2);add('mat',m,2)}
    const s=S(ui.sId);if(s&&TW_PRIZE[f]){res.prize=TW_PRIZE[f].filter(id=>ITEM[id]&&!s.owned.includes(id));if(res.prize.length){s.owned.push(...res.prize);save()}}}
  T.at=f+1;if(F.b)T.base=f+1;p.tower=Math.max(p.tower,f);rlQ(p,'tower',{n:T.best});res.first=first;return res};
const _rlStoryEndTw=rlStoryEnd;
rlStoryEnd=function(s,p,b,won,left){if(b.ctx.kind==='tower'&&!won&&!b.ctx.fell){b.ctx.fell=1;const T=rlTw(p);b.ctx.loseNote=T.at===T.base?`You are still on floor ${T.base}.`:`You are back on floor ${T.base}.`;T.at=T.base}
  _rlStoryEndTw(s,p,b,won,left);if(left)rlSave(s.id)};
REALM_ACTIONS.rlTwAgain=()=>{const T=rlTw(P_());T.at=T.base=1;rlSave(ui.sId);render();rl3dPanel()};

/* ---------- the window at its door ---------- */
const twIcon=k=>`<span class="tw-ic" aria-hidden="true">${rlbFxIcon(TW_RULE[k].ic)}</span>`;
const twRow=f=>{const T=TW_RULE[TW_FLOOR[f].r];return`<div class="tw-rule">${twIcon(TW_FLOOR[f].r)}<span><b>${T.n}</b><small>${T.d}</small></span></div>`};
const twSteps=T=>`<div class="tw-steps" role="img" aria-label="Floor ${Math.min(T.at,TW_TOP)} of ${TW_TOP}">${Array.from({length:TW_TOP},(_,i)=>`<i class="${i+1<T.at?'ok':i+1===T.at?'on':''}${TW_FLOOR[i+1].b?' bs':''}">${i+1}</i>`).join('')}</div>`;
const _rlNodePanelTw=rlNodePanel;
rlNodePanel=function(s,p,n){if(n.t!=='tower'||p.pos!==n.id||!rlNodeOpen(p,n.id))return _rlNodePanelTw(s,p,n);
  if(!rlTwOpen(p))return rlPanelWrap(n,'Locked',`<div class="rl-lns">${rlLine('',`Beat ${esc(RL_N.a8.boss[2])}`,'',{act:'rlMapShow',v:'a8'})}</div>`);
  const T=rlTw(p),f=T.at;
  if(f>TW_TOP)return rlPanelWrap(n,'Tower',`${twSteps(T)}<p class="good">✓ All ${TW_TOP} floors beaten</p><button class="btn pri" data-a="rlTwAgain">Climb again from floor 1</button>`);
  const F=TW_FLOOR[f],foes=[...new Map(twWaves(p,f).flat().filter(u=>!u.inert).map(u=>[u.id+(u.boss?'b':''),u])).values()].sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)).slice(0,5);
  return rlPanelWrap(n,`Floor ${f} · Level ${twLv(f)}`,`${twSteps(T)}${twRow(f)}<div class="rl-foes">${foes.map(u=>rlFoe(u.id,u.el,F.land,u.boss)).join('')}</div>
   ${f>T.best?`<h4>Rewards</h4><div class="rl-lns rl-two">${rlLine(RL_ICON.gems,'Gems',twGems(f))}${rlLine(RL_ICON.tomes,'Tomes',twTomes(f))}${rlLine(RL_ICON.gold,'Gold',twGold(f))}</div>${(TW_PRIZE[f]||[]).map(id=>`<div class="rl-lns">${rlLine('',esc(ITEM[id].name),ITEM[id].slot==='title'?'Title':'Locker')}</div>`).join('')}`:''}
   <p class="muted">${F.b?'Beat a boss to save your place.':T.base===f?'':`If you lose, you go back to floor ${T.base}.`}</p><button class="btn pri" data-a="rlFight" data-v="${n.id}">Climb to floor ${f}</button>`)};

/* ---------- in the battle ---------- */
const _rlBattleShellTw=rlBattleShell;
rlBattleShell=function(s,p){const h=_rlBattleShellTw(s,p),b=rlUI().b;return b&&b.B.tw?h.replace('<div class="rlb-order"','<div class="tw-chip" id="tw-chip"></div><div class="rlb-order"').replace('<canvas id="rlb-vfx"','<div class="tw-mood" id="tw-mood"></div><canvas id="rlb-vfx"'):h};
const _rlbSyncTw=rlbSync;
rlbSync=function(){_rlbSyncTw();const b=rlUI().b,B=b&&b.B,T=twRule(B),c=document.getElementById('tw-chip');if(!T||!c)return;const R=B.tw,[n,m]=T.pips?T.pips(R):[0,0],key=R.k+n+(R.on||0);if(c.dataset.k===key)return;c.dataset.k=key;
  c.title=T.d;c.innerHTML=`${twIcon(R.k)}<b>${T.n}</b>${m?`<span class="tw-pips" role="img" aria-label="${n} of ${m}">${Array.from({length:m},(_,i)=>`<i${i<n?' class="on"':''}></i>`).join('')}</span>`:''}`;
  const d=document.getElementById('tw-mood');if(d){d.dataset.r=R.k;d.style.opacity=R.k==='dark'?(R.on?1:0):R.k==='wheel'?0:m?n/m:0}};
const _rlbPanelTw=rlbPanel;
rlbPanel=function(){_rlbPanelTw();const b=rlUI().b,T=b&&twRule(b.B);if(!T||b.res||b.math||b.phase!=='pick')return;const h=document.getElementById('rlb-hint'),t=T.hint&&T.hint(b.B,b.B.tw);
  if(h&&t&&b.pick==null)h.textContent=t;
  // the skill that would break the law carries the sign of what it brings
  if(b.B.tw.k==='law'&&b.B.tw.said){const el=document.querySelector(`.rlb-skills .rlb-sk[data-v="${b.B.tw.said.i}"] .st`);if(el&&!el.closest('.cd')){el.textContent='Marks you';el.style.color='#ff9cc6'}}};
// what a rule does to everybody at once
const _rlbPlayTw=rlbPlay;
rlbPlay=async function(ev){let from=0;for(const[i,e]of ev.entries())if(e.k==='tw'){if(i>from)await _rlbPlayTw(ev.slice(from,i));from=i+1;if(!rlUI().b)return;try{await twShow(e)}catch(x){console.warn('tower',x)}}
  if(from<ev.length||!ev.length)await _rlbPlayTw(from?ev.slice(from):ev)};
async function twShow(e){const b=rlUI().b;
  if(e.r==='root'){const q=fxSpot(e.u);rlbSync();if(q&&!STILL){treCrack(q,1.3*q.m,1.8);foeDust(q,1*q.m);treLeaves({x:q.x,y:q.y-.5*q.m},12,q.m,1.1);rlbShake(false)}return rlbDelay(260)}
  rlbSync();if(STILL)return;const T=twTeam(b.B).map(u=>fxSpot(u.uid)).filter(Boolean);
  if(e.r==='dark'){if(typeof rlSfx==='function')rlSfx('warn');return rlbDelay(500)}
  if(e.r==='tide'&&T.length)return bossMaelstrom(null,T,bossGroup(T))}
RL_ARENA['m:treant'][3]=async u=>{const a=fxSpot(u.uid);if(!a)return false;RlFig3d.move(u.uid,1,1.15);await rlbDelay(1000);treCrack(a,2.2*a.m,2);foeDust(a,1.4*a.m);treLeaves({x:a.x,y:a.y-.6*a.m},22,a.m,1.3);rlbShake(true);await rlbDelay(260);return true};
// he beats his fists together, and the ash off his body rolls over the team
RL_ARENA['m:golem'][3]=async(u,e)=>{const a=fxSpot(u.uid),T=foeAims(e);if(!a||!T.length)return false;const g=bossGroup(T),m=g.m;RlFig3d.move(u.uid,1,1.05);await rlbDelay(700);rlbShake(true);
  const ash=(p,s,o)=>foePuff(p,s,{col:'#4a3c38',pale:.12,add:false,a:.8,...o});
  for(let i=0;i<34;i++)fxLater(i*.018,()=>{const x=g.x+vR(-1,1)*(g.half+.7*m),y=g.y-vR(0,1.1)*m,t=vR(.45,.7);ash({x:a.x+vR(-.5,.5)*a.m,y:a.y-vR(.3,1.2)*a.m},vR(.7,1.2)*m,{vx:(x-a.x)/t,vy:(y-a.y)/t,slow:.2,life:t+.25})});
  await rlbDelay(620);for(let i=0;i<24;i++)fxLater(vR(0,.5),()=>ash({x:g.x+vR(-1,1)*(g.half+.7*m),y:g.y-vR(0,1.2)*m},vR(.8,1.4)*m,{vx:vR(-.4,.4)*m,vy:-vR(0,.35)*m,life:vR(.8,1.3)}));
  for(const q of T)renEmbers({x:q.x,y:q.y-.5*m},5,m,.9);await rlbDelay(280);return true};
// after a won floor: what waits on the next one, and what went into the Locker
const _rlbResultTw=rlbResult;
rlbResult=function(b){let h=_rlbResultTw(b);if(b.ctx.kind!=='tower'||!b.res.won)return h;if(!b.res.first)h=h.replace('<div class="rl-ritems"></div>','<p class="muted">You already have the rewards of this floor.</p>');const f=b.ctx.floor+1,i=h.lastIndexOf('<div class="row"'),P=b.res.prize||[];
  if(f>TW_TOP)h=h.replace(/<button class="btn" data-a="rlbAgain">Next floor<\/button>/,'');
  return h.slice(0,i)+(P.length?`<p class="good"><b>In your Locker:</b> ${P.map(id=>esc(ITEM[id].name)+(ITEM[id].slot==='title'?' (title)':'')).join(' and ')}</p>`:'')+(f<=TW_TOP?`<div class="tw-next"><h4>Floor ${f}</h4>${twRow(f)}</div>`:'')+h.slice(i)};
(function(){const e=document.createElement('style');e.textContent=`
.tw-ic{display:inline-grid;place-items:center;flex:none;width:30px;height:30px}.tw-ic img,.tw-ic svg{width:100%;height:100%;object-fit:contain;fill:none;stroke:#fff;stroke-width:2}.tw-ic .pa{display:none}
.tw-rule{display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:rgba(255,255,255,.08);text-align:left}.tw-rule .tw-ic{width:40px;height:40px}.tw-rule b,.tw-rule small{display:block}.tw-rule small{color:#d9d3e4;font-size:14px;line-height:1.35}
.tw-steps{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}.tw-steps i{display:grid;place-items:center;height:26px;border-radius:6px;background:rgba(255,255,255,.08);color:#b9b5cc;font:700 13px/1 system-ui,sans-serif}.tw-steps .bs{box-shadow:inset 0 0 0 2px #ff7a6a}.tw-steps .ok{background:#1f6b50;color:#d6ffee}.tw-steps .on{background:#ffd23f;color:#1c1408}
.tw-chip{position:absolute;z-index:4;top:56px;left:14px;display:flex;gap:8px;align-items:center;padding:3px 12px 3px 6px;border-radius:99px;background:rgba(10,8,16,.72);color:#fff;font-size:15px}.tw-chip .tw-ic{width:26px;height:26px}
.tw-pips{display:inline-flex;gap:4px}.tw-pips i{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 2px #ffffff80}.tw-pips .on{background:#ffd23f;box-shadow:none}
.tw-next{width:min(420px,100%);margin:0 auto}.tw-next h4{margin:0 0 6px}
.tw-mood{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s}.tw-mood[data-r=dark]{background:radial-gradient(ellipse at 50% 62%,rgba(6,4,14,.5),rgba(6,4,14,.9) 75%)}
.tw-mood[data-r=heat]{background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(255,84,20,.55))}.tw-mood[data-r=cold]{background:radial-gradient(ellipse at 50% 45%,transparent 48%,rgba(170,220,255,.6))}.tw-mood[data-r=tide]{background:linear-gradient(transparent 45%,rgba(24,110,170,.6))}.tw-mood[data-r=erase]{background:radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(240,232,214,.5))}
@media(max-width:1000px){.tw-chip{top:104px}}@media(max-width:700px) and (min-height:501px){.tw-chip{top:130px;left:12px;font-size:14px}}@media(max-height:500px){.tw-chip{top:62px;left:12px;font-size:13px}.tw-chip .tw-ic{width:20px;height:20px}}.rlb:has(.rlb-mathov) .tw-chip{visibility:hidden}`;document.head.appendChild(e)})();
