/* Combo points (Albert, Dec 22, 2026): a right answer fills the team's 5 points, and every move costs 1,
   whichever skill it is (11:18 PM: "All skills cost 1 combo point. But the cooldowns apply for higher skills as normal"; it was 1, 2 and 3 before).
   So one question is worth five moves.
   - The whole team shares the points (B.combo). There are never more than RL_CB.max, and a battle starts with none.
   - A question comes when the points can't pay for the chosen move. Right: the points are full and the move is paid from them.
     Wrong or too late: 1 point (Albert, 11:38 PM), which pays for this move at its normal strength, so the next move asks again.
     Skills 2 and 3 are then locked for this turn (Albert, Dec 25, 11:24 PM: "Incorrect answer only allows the use of the 1st skill for every champion").
     The skill he wanted is not used up: u.miss keeps it until this champion has moved. Boone's guided turns never lock, they need the skill he shows.
   - A strong skill paid from the points is as strong as one with its own right answer (rlAnswer, rlAnswerFx), and what a boss
     loses to a right answer it loses to that skill too. So more moves for each question don't make a perfect student any weaker or stronger.
   Group fights and the Live Arena lock as well (Albert, Dec 25, 11:42 PM: "Make the change for group fights and live arena too"). Others wait there, so the
   champion doesn't choose again: a miss on skill 2 or 3 plays the first skill at once, on the same enemy or, after a skill for friends, on the weakest one.
   Points are not used in group fights and live matches (every student answers a question in each round there), in the first practice fight,
   on auto, and when the teacher has turned questions off. */
const RL_CB={max:5,wrong:1,cost:[1,1,1],miss:1};   // miss: how strong a move is after a wrong or late answer. 1 = its normal strength, without the bonus of a right one (Albert, 11:31 PM: "lets get rid of the half power for wrong questions")
const rlCbCost=i=>RL_CB.cost[i]||1;
const rlCbAsks=(B,i)=>(B.combo||0)<rlCbCost(i);
// pays for move i. ok: true right, false wrong, null too late, undefined when no question was needed. Returns how strong the move is
function rlCbPay(B,u,i,ok){const good=ok===undefined||ok===true;if(ok!==undefined)B.combo=ok?RL_CB.max:RL_CB.wrong;B.combo=Math.max(0,B.combo-rlCbCost(i));
  if(good)return i>0?rlAnswer(B,u,true):1;B.streak=0;return RL_CB.miss}
// does a miss on skill i leave only the first skill?
const rlCbLocks=(B,i)=>i>0&&!(typeof rlDrillStep==='function'&&rlDrillStep(B));
// the miss itself: ok is false (wrong) or null (too late)
function rlCbMiss(B,u,i,ok){B.combo=RL_CB.wrong;B.streak=0;u.miss={i,ok}}
// whom the first skill goes for when nobody chooses: the one it was meant for, else the weakest enemy, or the weakest friend if it is one for friends (Aurelle)
function rlCbFoe(B,u,tid){const pal=u.sk[0].tg==='a1',L=B.side[pal?u.side:1-u.side].filter(x=>x.alive&&(pal||!rlHas(x,'veil'))),T=L.find(x=>x.uid===tid)||L.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];return T&&T.uid}
// after the move: a strong skill, and any right answer, moves the turn bar and works against the boss's tricks
function rlCbFx(B,u,i,ok){return ok===undefined&&i<1||ok===false&&i<1?[]:rlAnswerFx(B,u,ok===undefined?true:ok)}
// a whole move without the screen (balance testing). know(): is this answer right?
function rlCbMove(B,u,i,tid,know){const ok=rlCbAsks(B,i)?!!know():undefined;if(ok!==undefined)B.asked=(B.asked||0)+1;
  if(ok===false&&rlCbLocks(B,i)){rlCbMiss(B,u,i,ok);u.miss=null;return[...rlAct(B,u,0,rlCbFoe(B,u,tid),rlCbPay(B,u,0)),...rlCbFx(B,u,i,ok)]}
  const pw=rlCbPay(B,u,i,ok);return[...rlAct(B,u,i,tid,pw),...rlCbFx(B,u,i,ok)]}

/* ---------- the battle screen ---------- */
// is the battle on screen one with combo points?
const rlbCombo=()=>{const b=rlUI().b;return!!b&&rlCfg().mathSkills&&!b.co&&!b.pv&&!b.B.opt.noSkills};
const rlCbPips=(n,of)=>`<i class="rl-pips" aria-hidden="true">${Array.from({length:of},(_,k)=>`<i${k<n?' class="on"':''}></i>`).join('')}</i>`;
const rlCbBar=B=>{const n=B.combo||0;return`<span class="rlb-combo" role="img" aria-label="${n} of ${RL_CB.max} combo points">${rlCbPips(n,RL_CB.max)}<em>${n} of ${RL_CB.max} points</em></span>`};
// under a skill's name: what it costs, and whether it asks a question first
const rlCbSt=(B,i)=>`<span class="cost" aria-label="${rlCbCost(i)} point${rlCbCost(i)>1?'s':''}">${rlCbPips(rlCbCost(i),rlCbCost(i))}</span>${rlCbAsks(B,i)?' ⚡ Question':''}`;
const rlCbNote=(B,i)=>`<b class="good">Right:</b> ${RL_CB.max} team points, this move uses ${rlCbCost(i)} · <b class="bad">Wrong or late:</b> ${rlCbLocks(B,i)?'only the first skill this turn':`${RL_CB.wrong} point`}`;
const rlCbSaid=(B,i,ok,late)=>ok?`Right! ${RL_CB.max} points. ${B.combo} left after this move`:`${late?'Out of time':'Not quite'}. ${rlCbLocks(B,i)?'Only the first skill this turn':`${RL_CB.wrong} point, enough for this move`}`;
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`
.rl-pips{display:inline-flex;gap:4px;vertical-align:-1px;font-style:normal}.rl-pips>i{width:9px;height:9px;transform:rotate(45deg);border-radius:2px;background:#ffffff1f;box-shadow:inset 0 0 0 1px #ffffff59}
.rl-pips>i.on{background:#ffd60a;box-shadow:0 0 7px #ffd60a99}
.rlb-hint span.rlb-combo{display:flex;align-items:center;gap:9px;color:#ffe680;font-weight:700;white-space:nowrap}.rlb-combo em{font-style:normal}
.rlb-combo .rl-pips{gap:6px;padding:3px 2px}.rlb-combo .rl-pips>i{width:12px;height:12px}
.rlb-sk .cost{margin-right:3px}.rlb-sk.cd .rl-pips>i.on{background:#ffd60a66;box-shadow:none}
@media(max-width:700px){.rlb-sk .rl-pips{gap:3px}.rlb-sk .rl-pips>i{width:7px;height:7px}.rlb-sk .cost{display:flex;justify-content:center;margin:1px 0 2px}}`;document.head.append(st)}
