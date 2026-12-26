"use strict";
/* ================================================================
   A LABYRINTH DOOR OPENS FOR SOMETHING THE STUDENT MADE: crafted
   pieces of that land's set, any of the six. One in the first two
   lands, two in the next two, three in the last three (RL_DOORN;
   Albert, Dec 22: "Doors ask for more, land by land"). It makes crafting part of
   the story without a new quest in RL_MAIN, whose places are saved.
   While the story points to the labyrinth, the journal, the box in the
   corner and the marker lead through the work instead: tools, wood,
   ore, plants, monster parts, gold, workbench.

   Saved in p.st.forged: {land: [slots]}, the different pieces made so
   far, or {land: 1} from when one piece was enough: that door stays open.
   A student is never locked out of something they already had: the door
   stays open if they paid to enter, won it, or beat the land's boss,
   and gear made before this file existed counts.
   Loaded after realm-lesson.js.
   ================================================================ */
const RL_DOOR={g:'g6',e:'e6',t:'t6',l:'l6',d:'d6',s:'s6',a:'a9'},RL_DOORN={g:1,e:1,t:2,l:2,d:3,s:3,a:3};
function rlForged(p){const st=rlSt(p);if(!st.forged){st.forged={};for(const g of p.gear){const r=RL_SETS[g.set]&&RL_SETS[g.set].reg;if(r)st.forged[r]=1}}return st.forged}
const rlKeys=(p,r)=>{const f=rlForged(p)[r];return Array.isArray(f)?f:[]},rlKeysAll=(p,r)=>rlForged(p)[r]===1||rlKeys(p,r).length>=RL_DOORN[r];
// the labyrinths a student can walk into now
const rlMazesIn=p=>Object.keys(RL_MAZE).filter(id=>rlNodeOpen(p,id)&&(rlHasKey(p,id)||p.clr[id])&&!rlDoorShut(p,id));
const rlHasKey=(p,id)=>!!rlSt(p).flags[RL_MAZE[id].key||'key'];
// is this door still waiting for a piece? Without the 3D world there is nothing to gather, so it never waits there
function rlDoorShut(p,id){const r=Object.keys(RL_DOOR).find(k=>RL_DOOR[k]===id);
  return!!r&&rl3dOn()&&!rlKeysAll(p,r)&&!p.clr[id]&&!rlMazeSt(p,id).paid&&!RL_NODES.some(n=>n.t==='boss'&&n.reg===r&&p.clr[n.id])}

/* ---------- the next step ---------- */
// the piece to lead to, not made yet: the one the student tracks, else the one that needs the least now. That one stays the goal until it is made (st.lead),
// or until another has all its materials: what is gathered for one piece must not turn the marker to the next halfway
function rlDoorPiece(p,r){const left=s=>rlRecipe(r,s).reduce((a,x)=>a+Math.max(0,x.n-rlMatHave(p,x.k))*(RL_MAT[x.k].t==='part'?6:1),0);
  const M=rlKeys(p,r);if(p.pin&&p.pin.reg===r&&!p.pin.set&&!M.includes(p.pin.s))return p.pin.s;
  const st=rlSt(p),lead=st.lead||(st.lead={}),L=RL_BATTLE.filter(s=>!M.includes(s)),best=L.reduce((a,s)=>left(s)<left(a)?s:a,L[0]);
  if(!L.includes(lead[r])||!left(best)&&left(lead[r]))lead[r]=best;return lead[r]}
// the monsters of a land that drop a part, and their names: 'a golem or treant'
const rlPartMons=(r,k)=>[...new Set(RL_REG[r].pool.map(m=>m[0]))].filter(m=>RL_PART[m]===k);
const rlOneOf=L=>{const n=L.map(m=>RL_MON[m].n.toLowerCase()),s=n.length>1?n.slice(0,-1).join(', ')+' or '+n[n.length-1]:n[0];return(/^[aeiou]/.test(s)?'an ':'a ')+s};
// where to fight for a part: in land r if one of its monsters that drop it is about today (which ones wander where changes every day), else in the nearest land where one is
const rlPartAbout=(r,k)=>{try{return RL3.f.contentWindow.__rlAbout(r,rlPartMons(r,k))}catch(e){return true}};   // the world isn't there yet: as if they were
function rlPartLand(p,k,r){const L=Object.keys(RL_REGPART).filter(q=>rlRegOpen(p,q)&&rlPartMons(q,k).length),A=L.filter(q=>rlPartAbout(q,k)),at=Object.keys(RL_REG),
    // best a land the student has been to, then one whose monsters always drop it, then the nearest, and of two just as near the earlier one
    far=q=>Math.abs(at.indexOf(q)-at.indexOf(r)),been=q=>RL_NODES.some(n=>n.reg===q&&p.vis[n.id]),sure=q=>RL_REGPART[q].includes(k),near=Q=>[...Q].sort((a,b)=>been(b)-been(a)||sure(b)-sure(a)||far(a)-far(b)||at.indexOf(a)-at.indexOf(b))[0]||'';
  return A.includes(r)?r:near(A)||(L.includes(r)?r:near(L))}
// how to get a material in land r: what to do, how far it is, and what the marker looks for
// wood, ore and crystals need Bram's tools: without them the way leads there first. Bushes are picked by hand
function rlMatStep(p,k,n,r){const M=RL_MAT[k],job=RL_JOBOF[M.t]||(M.t==='food'?'pick':'');if(job&&job!=='pick'&&!rlHasTools(p)){const m=rlSideNow(p,'miller');return{n:'Find Bram’s tools',d:`You need them to get ${M.n}. Follow the footprints.`,at:m.at,xy:m.xy}}
  const q=job?r:rlPartLand(p,k,r)||r,of=`${q===p.pos[0]?'':` in ${RL_REG[q].n}`}: ${M.n} ${rlMatHave(p,k)}/${n}`;   // another land than the one the student is in is named
  return job?{d:`${{chop:'Chop trees',mine:M.t==='shard'?'Mine crystals':'Mine rocks',pick:'Pick bushes'}[job]}${of}`,go:job+':'+r+(job==='mine'?':'+k:'')}:{d:`Fight ${rlOneOf(rlPartMons(q,k))}${of}`,at:q+'0',go:`fight:${q}:${rlPartMons(q,k)}`}}
// d is one short line: what to do, and how far it is. k is the row it belongs to on the door;
// steps without a row (Bram, the workbench) have b, the words on a button
function rlDoorStep(p,id){const r=id[0],N={n:`Open ${RL_MAZE[id].n}${RL_DOORN[r]>1?` ${rlKeys(p,r).length}/${RL_DOORN[r]}`:''}`,at:r+'0',door:1};
  if(r==='g'){   // Greenhollow teaches it first: Bram's tools, then Bram's lesson
    if(!rlHasTools(p)){const m=rlSideNow(p,'miller');return{...N,d:'Find Bram’s tools. Follow the footprints.',b:'Find Bram’s tools',at:m.at,xy:m.xy}}
    if(rlCraftQ(p)){const m=rlCraftStep(p);return{...N,d:m.d,b:'Go to '+(m.go==='bench'?'workbench':m.go==='fire'?'bakery':'the next step'),at:'g0',go:m.go}}
    if(!p.bench&&!RL_BATTLE.some(s=>rlCanCraft(p,'g',s))&&rlSideOpen(p,'craft'))return{...N,d:'Learn to craft. Talk to Bram.',b:'Go to Bram',at:'g0',xy:RL_BRAM}}
  return rlPieceStep(p,N,r,rlDoorPiece(p,r))}
// what is still missing for piece s of land r, one thing at a time, then the workbench. N: the step's name and place
// at: the marker finds a workbench only once its village is near. Until then it leads to the village, which is not the first place of every land
const rlTown=r=>RL_NODES.find(n=>n.reg===r&&n.t==='town').id;
function rlPieceStep(p,N,r,s){if(p.bench){const at=p.bench.reg||r;return{...N,d:'Finish your piece at the workbench in the smithy.',b:'Go to workbench',at:rlTown(at),go:'bench:'+at}}
  const gold=RL_CRAFT_GOLD[r],miss=rlRecipe(r,s).filter(x=>rlMatHave(p,x.k)<x.n),seek=rlSt(p).seek,x=seek==='coins'&&p.gold<gold?null:miss.find(x=>x.k===seek)||miss[0];   // seek: the row the student tapped ('coins' is money, since Lumen has an ore called gold)
  if(x)return{...N,...rlMatStep(p,x.k,x.n,r),k:x.k};
  if(p.gold<gold)return{...N,d:`Fight monsters: Gold ${rlNum(p.gold)}/${rlNum(gold)}`,k:'coins',go:'fight:'+r};
  return{...N,d:`Craft the ${rlPieceName(rlRegSet(r),s)} at the workbench in the smithy.`,b:'Go to workbench',at:rlTown(r),go:'bench:'+r}}
// some of the monsters that wander in each land always drop what its recipes need, so no day leaves a student without
const _rlDataD=rl3dData;rl3dData=function(){const d=_rlDataD();d.drops={};for(const r in RL_REGPART)d.drops[r]=RL_REGPART[r].map(k=>rlPartMons(r,k));return d};
const _rlNextD=rlNext;rlNext=function(p){const N=_rlNextD(p);return!rlTut(p)&&!N.side&&!N.xy&&RL_MAZE[N.at]&&rlHasKey(p,N.at)&&rlDoorShut(p,N.at)?rlDoorStep(p,N.at):N};

/* ---------- a material tapped in any window ----------
   The marker leads to it until the student has enough: p.st.want = {k: material, meal or 'coins', n: how many}, or a goal of the day (rlDayStep) */
// the land to look in: its own, or for enemy parts the land the student is in if its monsters drop them. '' while that land is sealed
function rlMatLand(p,k){const M=RL_MAT[k],here=p.pos[0];if(k==='coins')return here;if(M.reg)return rlRegOpen(p,M.reg)?M.reg:'';if(M.t==='shard'){const L=['l','s'].filter(r=>rlRegOpen(p,r));return L.includes(here)?here:L[0]||''}if(M.t==='made')return'';
  return rlPartLand(p,k,here)}
// a cooked meal can be asked for too (village orders): k is then the meal's land, one letter
const rlIsMeal=k=>Object.hasOwn(RL_MEAL,k);
const rlCanSeek=(p,k)=>rl3dOn()&&!rlTut(p)&&(rlIsMeal(k)?rlRegOpen(p,k):!!rlMatLand(p,k)),rlWantHave=(p,k)=>k==='coins'?p.gold:rlIsMeal(k)?rlMeals(p)[k]||0:rlMatHave(p,k);
// what the meal still needs, then the pot in the bakery of its land
function rlWantMeal(p,w){const M=RL_MEAL[w.k],r=w.k,N={n:`Cook ${M.n}`,at:rlTown(r),side:'want'},x=p.pot?null:M.need.find(x=>rlMatHave(p,x.k)<x.n);
  return x?{...N,at:r+'0',...rlMatStep(p,x.k,x.n,r)}:{...N,d:p.pot?'Finish your meal in the bakery.':`Cook in the bakery: ${rlWantHave(p,w.k)}/${w.n}`,go:'fire:'+r}}
// the piece the material is for, when it was tapped on the Raise page: then the marker leads back to the workbench, which opens on that piece
const rlWantUp=(p,w)=>w&&w.up&&p.gear.find(g=>g.i===w.up&&(rlRaiseCost(g)||[]).some(x=>x.k===w.k));
// found: it is forgotten, or the marker would send the student for it again once it is used
// tapped in a village order: want.o is the half hour of that order. The marker stays with it until it is handed in, or new orders have come (realm-orders.js)
const rlWantOrd=(p,w)=>w&&w.o===rlOrdSlot()&&p.ord&&p.ord.w===w.o&&p.ord.l.find(o=>!o.d&&o.need.some(([k,n])=>k===w.k&&n===w.n))||null;
// what the order still needs, the tapped thing first, or null when it can be handed in
const rlWantLeft=(p,w,o)=>[[w.k,w.n],...o.need].find(([k,n])=>rlWantHave(p,k)<n)||null;
// the way to a trading stand, in a village the student knows
function rlStandStep(p,o){const r=p.pos[0],T=RL_NODES.filter(n=>n.reg===r&&n.t==='town'),n=T.find(n=>p.vis[n.id])||T[0];
  return{n:`Order for ${o.who}`,d:'All collected. Take it to the trading stand in the shop.',at:n.id,go:'stand:'+r,side:'want'}}
function rlWantDone(p){const st=p&&p.st,w=st&&st.want;if(w&&w.o){if(w.o===rlOrdSlot()&&!rlWantOrd(p,w))delete st.want;return}if(w&&w.k!=='day'&&rlWantHave(p,w.k)>=w.n&&!rlWantUp(p,w))delete st.want}
const _rlSaveW=rlSave;rlSave=function(sid){if(sid===ui.sId)rlWantDone(P_());return _rlSaveW(sid)};
const _rlMatSpendW=rlMatSpend;rlMatSpend=function(p,k,n){rlWantDone(p);return _rlMatSpendW(p,k,n)};
const _rlRaiseW=rlRaise;rlRaise=function(p,g){const ok=_rlRaiseW(p,g),w=rlSt(p).want;if(ok&&w&&w.up===g.i)delete rlSt(p).want;return ok};
const _rlBenchW=rlBench;rlBench=function(){_rlBenchW();const M=rlUI().modal,g=rlWantUp(P_(),rlSt(P_()).want);if(M&&M.t==='craft'&&g){M.tab='raise';M.g=g.i;render();const e=document.querySelector('.rl-bmodal .rl-bdet');if(e)e.scrollIntoView({block:'nearest'})}};
function rlWantStep(p){let w=rlSt(p).want;if(w&&w.k==='day')return rlDayStep(p,w);
  if(w&&w.o){const o=rlTut(p)?null:rlWantOrd(p,w),x=o&&rlWantLeft(p,w,o);if(!x)return o&&rlStandStep(p,o);w={k:x[0],n:x[1]}}
  if(w&&rlIsMeal(w.k))return rlTut(p)||rlWantHave(p,w.k)>=w.n||!rlRegOpen(p,w.k)?null:rlWantMeal(p,w);
  if(!w||rlTut(p)||w.k!=='coins'&&!RL_MAT[w.k])return null;const h=rlWantHave(p,w.k),r=rlMatLand(p,w.k),up=h>=w.n&&rlWantUp(p,w);
  if(up){const q=RL_SETS[up.set].reg;return{n:`Raise the ${rlGearName(up)}`,d:'Raise it at the workbench in the smithy.',at:rlTown(q),go:'bench:'+q,side:'want'}}
  if(h>=w.n||!r)return null;
  const M=RL_MAT[w.k],N={n:`Find ${M?M.n:'gold'}`,at:r+'0',side:'want'};
  if(!M)return{...N,d:`Fight monsters: Gold ${rlNum(h)}/${rlNum(w.n)}`,go:'fight:'+r};
  if(M.t==='core'){const b=RL_NODES.find(n=>n.reg===r&&n.t==='boss');return{...N,d:`Beat ${b.boss[2]}: ${M.n} ${h}/${w.n}`,at:b.id}}
  return{...N,...rlMatStep(p,w.k,w.n,r)}}
/* a goal of the day the student follows: p.st.want = {k: 'day', id: of RL_DAILY, d: its day}. Fights lead to the nearest monsters, a labyrinth to its door;
   the others are done in a window, which just opens */
const RL_DAYWIN={da:'arena',ds:'summon',du:'bag'},rlDailyWay=id=>!!RL_DAYWIN[id]||rl3dOn()&&(id!=='dd'||rlMazesIn(P_()).length>0);
function rlDayStep(p,w){const D=RL_DAILY.find(x=>x.id===w.id),g=p.daily&&p.daily.day===w.d&&p.daily.list.find(x=>x.id===w.id),here=p.pos[0];if(!D||!g||g.p>=D.goal.n||rlTut(p))return null;
  if(w.id==='dd'){const L=rlMazesIn(p),id=L.find(q=>q[0]===here)||L[L.length-1];return id?{n:D.n,d:`Go to ${RL_N[id].n}.`,at:id,side:'want'}:null}
  return{n:D.n,d:`Fight monsters: ${g.p}/${D.goal.n}`,at:here+'0',go:'fight:'+here,side:'want'}}
// a piece the student set out to make after a loss: p.st.make = {r: land, s: slot}, for as long as they track that piece
function rlMakeStep(p){const m=rlSt(p).make;return m&&!rlTut(p)&&p.pin&&p.pin.reg===m.r&&p.pin.s===m.s?rlPieceStep(p,{n:`Craft the ${rlPieceName(rlRegSet(m.r),m.s)}`,at:m.r+'0',side:'make'},m.r,m.s):null}
const _rlNextW=rlNext;rlNext=function(p){return rlCoStep(p)||rlRoamStep(p)||rlWantStep(p)||rlMakeStep(p)||_rlNextW(p)};   // first of all the way to a group that is meeting (realm-coop.js)
const _rlFollowW=REALM_ACTIONS.rlFollow;
Object.assign(REALM_ACTIONS,{rlSeek(d){const p=P_(),M=rlUI().modal;if(!rlCanSeek(p,d.v))return;
    if(M&&M.t==='craft'&&['craft','jewel'].includes(M.tab))p.pin={reg:M.reg,s:M.s,...M.set&&{set:M.set}};   // from the workbench: the piece it is for is tracked, so the bench opens on it again
    rlSt(p).want={k:d.v,n:+d.w,...M&&M.t==='market'&&M.tab==='orders'&&{o:p.ord.w},...M&&M.t==='craft'&&M.tab==='raise'&&{up:M.g}};rlUI().node=null;rlSave(ui.sId);rl3dPush();rlMenuClose()},
  rlDailyGo(d){const p=P_();if(d.v==='du')rlUI().btab='gear';if(RL_DAYWIN[d.v])return rlMenuOpen(RL_DAYWIN[d.v]);if(!rlDailyWay(d.v))return render();rlSt(p).want={k:'day',id:d.v,d:rlDay()};rlUI().node=null;rlSave(ui.sId);rl3dPush();rlMenuClose()},
  rlFollow(d){const st=rlSt(P_());delete st.want;delete st.make;return _rlFollowW.call(this,d)}});

/* ---------- the door ---------- */
// what the chosen piece does: its main stat, how much stronger it makes the champion who gains most, and the set's first bonus
function rlDoorStats(p,r,s){const S1=RL_SETS[rlRegSet(r)],main=RL_SLOTS[s].main,T=rlSimTeam(p).flatMap(id=>main.map(m=>({id,v:rlTryOn(p,id,r,s,m).power}))).sort((a,b)=>b.v-a.v)[0];
  return`<p><b>${main.map(k=>rlSt1(k,rlGearVal({m:k,s,set:rlRegSet(r),lv:0}))).join(' or ')}</b>${T&&T.v>0?` <span class="good num">▲ ${rlNum(T.v)} power on ${esc(RL_H[T.id].n)}</span>`:''}</p><p class="muted">Set of ${S1.pcs}: ${S1.d}</p>`}
const _rlNodePanelD=rlNodePanel;rlNodePanel=function(s,p,n){
  if(!RL_MAZE[n.id]||p.pos!==n.id||!rlNodeOpen(p,n.id)||rlTut(p)||!rlHasKey(p,n.id)||!rlDoorShut(p,n.id))return _rlNodePanelD(s,p,n);
  const r=n.id[0],set=rlRegSet(r),at=rlDoorPiece(p,r),N=rlDoorStep(p,n.id),need=[...rlRecipe(r,at).map(x=>({k:x.k,ic:rlMatIcon(x.k),nm:RL_MAT[x.k].n,h:rlMatHave(p,x.k),n:x.n})),{k:'coins',ic:`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,nm:'Gold',h:p.gold,n:RL_CRAFT_GOLD[r]}];
  return rlPanelWrap(n,'Locked',`<p>${RL_DOORN[r]>1?`Craft ${RL_DOORN[r]} to open the door: <b class="num">${rlKeys(p,r).length}/${RL_DOORN[r]}</b>`:'Craft one to open the door:'}</p><div class="rl-doorset">${RL_BATTLE.map(i=>`<button data-a="rlDoorPick" data-v="${r}${i}" aria-pressed="${i===at}" ${rlKeys(p,r).includes(i)?'class="made" disabled ':''}aria-label="${esc(rlPieceName(set,i))}${rlKeys(p,r).includes(i)?', made':''}">${rlGearTile({set,s:i,r:'common',lv:0})}</button>`).join('')}</div>
  <div class="rl-doorpiece"><h4>${esc(rlPieceName(set,at))}</h4>${rlDoorStats(p,r,at)}</div><div class="rl-lns">${need.map(x=>rlLine(x.ic,esc(x.nm),`${rlNum(x.h)}/${rlNum(x.n)}`,{ok:x.h>=x.n,pct:x.h/x.n,on:x.k===N.k,act:'rlDoorSeek',v:x.k,w:r+at})).join('')}</div>
  ${N.b?`<button class="btn pri" data-a="rlDoorGo">${N.b}</button>`:''}`)};
const _rlMazeInD=REALM_ACTIONS.rlMazeIn;
Object.assign(REALM_ACTIONS,{rlMazeIn(d){if(RL_MAZE[d.v]&&rlDoorShut(P_(),d.v))return;return _rlMazeInD.call(this,d)},
  rlDoorPick(d){P_().pin={reg:d.v[0],s:+d.v.slice(1)};rlSave(ui.sId);rl3dPush();render()},   // the same as tracking it at the bench
  // a tapped row: the marker leads to that one until it is complete, and the piece it is for stays the chosen one
  rlDoorSeek(d){const p=P_();delete rlSt(p).want;rlSt(p).seek=d.v;p.pin={reg:d.w[0],s:+d.w.slice(1)};REALM_ACTIONS.rlDoorGo()},
  // the marker already leads to the work, so the panel only has to get out of the way
  // what the student was looking for before gives way to this door
  rlDoorGo(){const p=P_(),st=rlSt(p);delete st.want;delete st.make;delete st.follow;rlUI().node=null;rlSave(ui.sId);rl3dPush();render()}});

/* ---------- after a lost fight ----------
   The one crafted piece that helps this team most, and the way to it. realm-tips.js shows it with the other tips. */
// the piece of the fight's land that adds the most power, or null when crafting can't help or isn't possible yet
function rlLossPiece(p,b){const r=(b.ctx.reg||b.ctx.node||'')[0];if(!r||!RL_DOOR[r]||!rl3dOn()||rlTut(p)||!rlHasTools(p)||!rlRegOpen(p,r)||b.ctx.friend||b.ctx.arenaVs||b.co)return null;
  let best=null;for(const id of rlSimTeam(p))for(const s of RL_BATTLE)for(const m of RL_SLOTS[s].main){const v=rlTryOn(p,id,r,s,m).power;if(v>0&&(!best||v>best.v))best={r,s,v}}return best}
// the piece in full, for when there is nothing the team can do right away (realm-tips.js)
function rlLossCraft(p,b){const q=b.piece;if(!q)return'';
  const set=rlRegSet(q.r),need=[...rlRecipe(q.r,q.s).map(x=>[rlMatIcon(x.k),esc(RL_MAT[x.k].n),rlMatHave(p,x.k),x.n]),[`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,'Gold',p.gold,RL_CRAFT_GOLD[q.r]]];
  return`<div class="rl-lossp"><p>Craft this to get stronger:</p><div class="rl-lossh">${rlGearTile({set,s:q.s,r:'rare',lv:0})}<div class="rl-doorpiece"><h4>${esc(rlPieceName(set,q.s))}</h4>${rlDoorStats(p,q.r,q.s)}</div></div>
  <div class="rl-lns">${need.map(([ic,n,h,k])=>rlLine(ic,n,`${rlNum(h)}/${rlNum(k)}`,{ok:h>=k,pct:h/k})).join('')}</div></div>`}
REALM_ACTIONS.rlLossMake=()=>{const p=P_(),q=rlUI().b.piece,st=rlSt(p);p.pin={reg:q.r,s:q.s};st.make={r:q.r,s:q.s};delete st.want;delete st.follow;delete st.seek;rlSave(ui.sId);REALM_ACTIONS.rlbQuit();rlUI().node=null;render()};   // the place's own window would cover the way

/* ---------- a piece is made ---------- */
const _rlCraftDoneD=rlCraftDone;rlCraftDone=function(p,ok){const f=rlForged(p),id=p.bench&&RL_DOOR[p.bench.reg],shut=id&&rlHasKey(p,id)&&rlDoorShut(p,id),g=_rlCraftDoneD(p,ok),r=g&&RL_SETS[g.set].reg;
  if(!r||!RL_DOORN[r]||f[r]===1||rlKeys(p,r).includes(g.s))return g;f[r]=[...rlKeys(p,r),g.s];
  if(shut&&rlKeysAll(p,r))rlScene({card:1,t:'Door unlocked',s:RL_MAZE[id].n,item:rlPieceName(g.set,g.s)});
  rlSave(ui.sId);rlTeachShow();return g};
(function(){const e=document.createElement('style');e.textContent='.rl-lossp{width:min(420px,100%);text-align:left;display:grid;gap:10px}.rl-lossp>p{margin:0;text-align:center}.rl-lossh{display:flex;gap:12px;align-items:center}.rl-lossh .rl-gtile{flex:none;width:76px}.rl-lossh .rl-glv,.rl-lossh .rl-gst{display:none}@media(min-width:701px){.rl-lossp .rl-lns{grid-template-columns:1fr 1fr}}.rl-doorset{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.rl-doorset button{all:unset;cursor:pointer;border-radius:10px;padding:2px;border:2px solid transparent}.rl-doorset button[aria-pressed=true]{border-color:#ffd23f}.rl-doorset .made{position:relative;cursor:default}.rl-doorset .made .rl-gtile{opacity:.5}.rl-doorset .made::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;font-size:26px;font-weight:700;color:#38d39f;text-shadow:0 1px 4px #000}.rl-doorset button:focus-visible{outline:2px solid #fff}.rl-doorset .rl-glv,.rl-doorset .rl-gst{display:none}.rl-doorpiece{display:grid;gap:3px}.rl-doorpiece p,.rl-doorpiece h4{margin:0}.rl-doorpiece p:not(.muted){display:flex;flex-wrap:wrap;gap:2px 12px}';document.head.append(e)})();
