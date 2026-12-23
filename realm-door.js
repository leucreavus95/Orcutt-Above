"use strict";
/* ================================================================
   A LABYRINTH DOOR OPENS FOR SOMETHING THE STUDENT MADE: one crafted
   piece of that land's set, any of the six. It makes crafting part of
   the story without a new quest in RL_MAIN, whose places are saved.
   While the story points to the labyrinth, the journal, the box in the
   corner and the marker lead through the work instead: tools, wood,
   ore, plants, monster parts, gold, workbench.

   Saved in p.st.forged: {land: 1} once a piece of that land was made.
   A student is never locked out of something they already had: the door
   stays open if they paid to enter, won it, or beat the land's boss,
   and gear made before this file existed counts.
   Loaded after realm-lesson.js.
   ================================================================ */
const RL_DOOR={g:'g6',e:'e6',t:'t6',l:'l6',d:'d6',s:'s6',a:'a9'};
function rlForged(p){const st=rlSt(p);if(!st.forged){st.forged={};for(const g of p.gear){const r=RL_SETS[g.set]&&RL_SETS[g.set].reg;if(r)st.forged[r]=1}}return st.forged}
const rlHasKey=(p,id)=>!!rlSt(p).flags[RL_MAZE[id].key||'key'];
// is this door still waiting for a piece? Without the 3D world there is nothing to gather, so it never waits there
function rlDoorShut(p,id){const r=Object.keys(RL_DOOR).find(k=>RL_DOOR[k]===id);
  return!!r&&rl3dOn()&&!rlForged(p)[r]&&!p.clr[id]&&!rlMazeSt(p,id).paid&&!RL_NODES.some(n=>n.t==='boss'&&n.reg===r&&p.clr[n.id])}

/* ---------- the next step ---------- */
// the piece to lead to: the one the student tracks, else the one that needs the least now
function rlDoorPiece(p,r){const left=s=>rlRecipe(r,s).reduce((a,x)=>a+Math.max(0,x.n-rlMatHave(p,x.k))*(RL_MAT[x.k].t==='part'?6:1),0);
  return p.pin&&p.pin.reg===r?p.pin.s:RL_BATTLE.reduce((a,s)=>left(s)<left(a)?s:a)}
// the monsters of a land that drop a part, and their names: 'a golem or treant'
const rlPartMons=(r,k)=>[...new Set(RL_REG[r].pool.map(m=>m[0]))].filter(m=>RL_PART[m]===k);
const rlOneOf=L=>{const n=L.map(m=>RL_MON[m].n.toLowerCase()),s=n.length>1?n.slice(0,-1).join(', ')+' or '+n[n.length-1]:n[0];return(/^[aeiou]/.test(s)?'an ':'a ')+s};
// how to get a material in land r: what to do, how far it is, and what the marker looks for
function rlMatStep(p,k,n,r){const M=RL_MAT[k],job=RL_JOBOF[M.t]||(M.t==='food'?'pick':''),of=`${M.n} ${rlMatHave(p,k)}/${n}`;
  return job?{d:`${{chop:'Chop trees',mine:'Mine rocks',pick:'Pick bushes'}[job]}: ${of}`,go:job+':'+r+(job==='mine'?':'+k:'')}:{d:`Fight ${rlOneOf(rlPartMons(r,k))}: ${of}`,go:`fight:${r}:${rlPartMons(r,k)}`}}
// d is one short line: what to do, and how far it is. k is the row it belongs to on the door;
// steps without a row (Bram, the workbench) have b, the words on a button
function rlDoorStep(p,id){const r=id[0],N={n:`Open ${RL_MAZE[id].n}`,at:r+'0',door:1};
  if(r==='g'){   // Greenhollow teaches it first: Bram's tools, then Bram's lesson
    if(!rlHasTools(p)){const m=rlSideNow(p,'miller');return{...N,d:'Find Bram’s tools. Follow the footprints.',b:'Find Bram’s tools',at:m.at,xy:m.xy}}
    if(rlCraftQ(p)){const m=rlCraftStep(p);return{...N,d:m.d,b:'Go to '+(m.go==='bench'?'workbench':m.go==='fire'?'campfire':'the next step'),at:'g0',go:m.go}}
    if(!p.bench&&!RL_BATTLE.some(s=>rlCanCraft(p,'g',s))&&rlSideOpen(p,'craft'))return{...N,d:'Learn to craft. Talk to Bram.',b:'Go to Bram',at:'g0',xy:RL_BRAM}}
  if(p.bench)return{...N,d:'Finish your piece at the workbench.',b:'Go to workbench',go:'bench:'+(p.bench.reg||r)};
  const s=rlDoorPiece(p,r),gold=RL_CRAFT_GOLD[r],miss=rlRecipe(r,s).filter(x=>rlMatHave(p,x.k)<x.n),seek=rlSt(p).seek,x=seek==='coins'&&p.gold<gold?null:miss.find(x=>x.k===seek)||miss[0];   // seek: the row the student tapped ('coins' is money, since Lumen has an ore called gold)
  if(x)return{...N,...rlMatStep(p,x.k,x.n,r),k:x.k};
  if(p.gold<gold)return{...N,d:`Fight monsters: Gold ${rlNum(p.gold)}/${rlNum(gold)}`,k:'coins',go:'fight:'+r};
  return{...N,d:`Craft the ${rlPieceName(rlRegSet(r),s)} at the workbench.`,b:'Go to workbench',go:'bench:'+r}}
// some of the monsters that wander in each land always drop what its recipes need, so no day leaves a student without
const _rlDataD=rl3dData;rl3dData=function(){const d=_rlDataD();d.drops={};for(const r in RL_REGPART)d.drops[r]=RL_REGPART[r].map(k=>rlPartMons(r,k));return d};
const _rlNextD=rlNext;rlNext=function(p){const N=_rlNextD(p);return!rlTut(p)&&!N.side&&!N.xy&&RL_MAZE[N.at]&&rlHasKey(p,N.at)&&rlDoorShut(p,N.at)?rlDoorStep(p,N.at):N};

/* ---------- a material tapped in any window ----------
   The marker leads to it until the student has enough: p.st.want = {k: material or 'coins', n: how many} */
// the land to look in: its own, or for enemy parts the land the student is in if its monsters drop them. '' while that land is sealed
function rlMatLand(p,k){const M=RL_MAT[k],here=p.pos[0];if(k==='coins')return here;if(M.reg)return rlRegOpen(p,M.reg)?M.reg:'';
  const L=Object.keys(RL_DOOR).filter(r=>rlRegOpen(p,r)&&rlPartMons(r,k).length);return L.includes(here)?here:L.find(r=>RL_REGPART[r].includes(k))||L[0]||''}
const rlCanSeek=(p,k)=>rl3dOn()&&!rlTut(p)&&!!rlMatLand(p,k),rlWantHave=(p,k)=>k==='coins'?p.gold:rlMatHave(p,k);
function rlWantStep(p){const w=rlSt(p).want;if(!w||rlTut(p)||w.k!=='coins'&&!RL_MAT[w.k])return null;const h=rlWantHave(p,w.k),r=rlMatLand(p,w.k);if(h>=w.n||!r)return null;
  const M=RL_MAT[w.k],N={n:`Find ${M?M.n:'gold'}`,at:r+'0',side:'want'};
  if(!M)return{...N,d:`Fight monsters: Gold ${rlNum(h)}/${rlNum(w.n)}`,go:'fight:'+r};
  if(M.t==='core'){const b=RL_NODES.find(n=>n.reg===r&&n.t==='boss');return{...N,d:`Beat ${b.boss[2]}: ${M.n} ${h}/${w.n}`,at:b.id}}
  return{...N,...rlMatStep(p,w.k,w.n,r)}}
const _rlNextW=rlNext;rlNext=function(p){return rlCoStep(p)||rlWantStep(p)||_rlNextW(p)};   // first of all the way to a group that is meeting (realm-coop.js)
const _rlFollowW=REALM_ACTIONS.rlFollow;
Object.assign(REALM_ACTIONS,{rlSeek(d){const p=P_();if(!rlCanSeek(p,d.v))return;rlSt(p).want={k:d.v,n:+d.w};rlUI().node=null;rlSave(ui.sId);rl3dPush();rlMenuClose()},
  rlFollow(d){delete rlSt(P_()).want;return _rlFollowW.call(this,d)}});

/* ---------- the door ---------- */
// what the chosen piece does: its main stat, how much stronger it makes the champion who gains most, and the set's first bonus
function rlDoorStats(p,r,s){const S1=RL_SETS[rlRegSet(r)],main=RL_SLOTS[s].main,T=rlSimTeam(p).flatMap(id=>main.map(m=>({id,v:rlTryOn(p,id,r,s,m).power}))).sort((a,b)=>b.v-a.v)[0];
  return`<p><b>${main.map(k=>rlSt1(k,RL_GSTAT[k].main[0])).join(' or ')}</b>${T&&T.v>0?` <span class="good num">▲ ${rlNum(T.v)} power on ${esc(crName(T.id,p.heroes[T.id].lv).split(' ')[0])}</span>`:''}</p><p class="muted">Set of ${S1.pcs}: ${S1.d}</p>`}
const _rlNodePanelD=rlNodePanel;rlNodePanel=function(s,p,n){
  if(!RL_MAZE[n.id]||p.pos!==n.id||!rlNodeOpen(p,n.id)||rlTut(p)||!rlHasKey(p,n.id)||!rlDoorShut(p,n.id))return _rlNodePanelD(s,p,n);
  const r=n.id[0],set=rlRegSet(r),at=rlDoorPiece(p,r),N=rlDoorStep(p,n.id),need=[...rlRecipe(r,at).map(x=>({k:x.k,ic:rlMatIcon(x.k),nm:RL_MAT[x.k].n,h:rlMatHave(p,x.k),n:x.n})),{k:'coins',ic:`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,nm:'Gold',h:p.gold,n:RL_CRAFT_GOLD[r]}];
  return rlPanelWrap(n,'Locked',`<p>Craft one to open the door:</p><div class="rl-doorset">${RL_BATTLE.map(i=>`<button data-a="rlDoorPick" data-v="${r}${i}" aria-pressed="${i===at}" aria-label="${esc(rlPieceName(set,i))}">${rlGearTile({set,s:i,r:'common',lv:0})}</button>`).join('')}</div>
  <div class="rl-doorpiece"><h4>${esc(rlPieceName(set,at))}</h4>${rlDoorStats(p,r,at)}</div><div class="rl-lns">${need.map(x=>rlLine(x.ic,esc(x.nm),`${rlNum(x.h)}/${rlNum(x.n)}`,{ok:x.h>=x.n,pct:x.h/x.n,on:x.k===N.k,act:'rlDoorSeek',v:x.k,w:r+at})).join('')}</div>
  ${N.b?`<button class="btn pri" data-a="rlDoorGo">${N.b}</button>`:''}`)};
const _rlMazeInD=REALM_ACTIONS.rlMazeIn;
Object.assign(REALM_ACTIONS,{rlMazeIn(d){if(RL_MAZE[d.v]&&rlDoorShut(P_(),d.v))return;return _rlMazeInD.call(this,d)},
  rlDoorPick(d){P_().pin={reg:d.v[0],s:+d.v.slice(1)};rlSave(ui.sId);rl3dPush();render()},   // the same as tracking it at the bench
  // a tapped row: the marker leads to that one until it is complete, and the piece it is for stays the chosen one
  rlDoorSeek(d){const p=P_();delete rlSt(p).want;rlSt(p).seek=d.v;p.pin={reg:d.w[0],s:+d.w.slice(1)};REALM_ACTIONS.rlDoorGo()},
  // the marker already leads to the work, so the panel only has to get out of the way
  rlDoorGo(){const p=P_(),st=rlSt(p);delete st.follow;rlUI().node=null;rlSave(ui.sId);rl3dPush();render()}});

/* ---------- a piece is made ---------- */
const _rlCraftDoneD=rlCraftDone;rlCraftDone=function(p,ok){const f=rlForged(p),id=p.bench&&RL_DOOR[p.bench.reg],shut=id&&rlHasKey(p,id)&&rlDoorShut(p,id),g=_rlCraftDoneD(p,ok),r=g&&RL_SETS[g.set].reg;
  if(!r||f[r])return g;f[r]=1;
  if(shut)rlScene({card:1,t:'Door unlocked',s:RL_MAZE[id].n,item:rlPieceName(g.set,g.s)});
  rlSave(ui.sId);rlTeachShow();return g};
(function(){const e=document.createElement('style');e.textContent='.rl-doorset{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.rl-doorset button{all:unset;cursor:pointer;border-radius:10px;padding:2px;border:2px solid transparent}.rl-doorset button[aria-pressed=true]{border-color:#ffd23f}.rl-doorset button:focus-visible{outline:2px solid #fff}.rl-doorset .rl-glv,.rl-doorset .rl-gst{display:none}.rl-doorpiece{display:grid;gap:3px}.rl-doorpiece p,.rl-doorpiece h4{margin:0}.rl-doorpiece p:not(.muted){display:flex;flex-wrap:wrap;gap:2px 12px}';document.head.append(e)})();
