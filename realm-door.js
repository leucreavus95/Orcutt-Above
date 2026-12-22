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
// d is one short line: what to do, and how far it is. b is the same for the button on the door
function rlDoorStep(p,id){const r=id[0],N={n:`Open ${RL_MAZE[id].n}`,at:r+'0',door:1};
  if(r==='g'){   // Greenhollow teaches it first: Bram's tools, then Bram's lesson
    if(!rlHasTools(p)){const m=rlSideNow(p,'miller');return{...N,d:'Find Bram’s tools. Follow the footprints.',b:'Find Bram’s tools',at:m.at,xy:m.xy}}
    if(rlCraftQ(p)){const m=rlCraftStep(p);return{...N,d:m.d,b:'Go to '+(m.go==='bench'?'workbench':m.go==='fire'?'campfire':'the next step'),at:'g0',go:m.go}}
    if(!p.bench&&!RL_BATTLE.some(s=>rlCanCraft(p,'g',s))&&rlSideOpen(p,'craft'))return{...N,d:'Learn to craft. Talk to Bram.',b:'Go to Bram',at:'g0',xy:RL_BRAM}}
  if(p.bench)return{...N,d:'Finish your piece at the workbench.',b:'Go to workbench',go:'bench:'+(p.bench.reg||r)};
  const s=rlDoorPiece(p,r),x=rlRecipe(r,s).find(x=>rlMatHave(p,x.k)<x.n),gold=RL_CRAFT_GOLD[r];
  if(x){const M=RL_MAT[x.k],job=RL_JOBOF[M.t],n=`${M.n} ${rlMatHave(p,x.k)}/${x.n}`;
    return job?{...N,d:`${{chop:'Chop trees',mine:'Mine rocks',pick:'Pick bushes'}[job]}: ${n}`,b:'Find '+M.n,go:job+':'+r+(job==='mine'?':'+x.k:'')}:{...N,d:`Fight ${M.from}: ${n}`,b:'Close'}}
  if(p.gold<gold)return{...N,d:`Earn gold: ${rlNum(p.gold)}/${rlNum(gold)}`,b:'Close'};
  return{...N,d:`Craft the ${rlPieceName(rlRegSet(r),s)} at the workbench.`,b:'Go to workbench',go:'bench:'+r}}
const _rlNextD=rlNext;rlNext=function(p){const N=_rlNextD(p);return!rlTut(p)&&!N.side&&!N.xy&&RL_MAZE[N.at]&&rlHasKey(p,N.at)&&rlDoorShut(p,N.at)?rlDoorStep(p,N.at):N};

/* ---------- the door ---------- */
const _rlNodePanelD=rlNodePanel;rlNodePanel=function(s,p,n){
  if(!RL_MAZE[n.id]||p.pos!==n.id||!rlNodeOpen(p,n.id)||rlTut(p)||!rlHasKey(p,n.id)||!rlDoorShut(p,n.id))return _rlNodePanelD(s,p,n);
  const r=n.id[0],set=rlRegSet(r),at=rlDoorPiece(p,r),N=rlDoorStep(p,n.id),need=[...rlRecipe(r,at).map(x=>({ic:rlMatIcon(x.k),nm:RL_MAT[x.k].n,h:rlMatHave(p,x.k),n:x.n})),{ic:`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,nm:'Gold',h:p.gold,n:RL_CRAFT_GOLD[r]}];
  return rlPanelWrap(n,'Locked',`<p>Craft one to open the door:</p><div class="rl-doorset">${RL_BATTLE.map(i=>`<button data-a="rlDoorPick" data-v="${r}${i}" aria-pressed="${i===at}" aria-label="${esc(rlPieceName(set,i))}">${rlGearTile({set,s:i,r:'common',lv:0})}</button>`).join('')}</div>
  <h4>${esc(rlPieceName(set,at))}</h4><div class="rl-doorneed">${need.map(x=>`<div class="${x.h>=x.n?'ok':''}">${x.ic}<span>${esc(x.nm)}</span><b class="num">${x.h>=x.n?'✓':`${rlNum(x.h)}/${rlNum(x.n)}`}</b><i style="width:${Math.min(100,x.h/x.n*100)}%"></i></div>`).join('')}</div>
  <button class="btn pri" data-a="rlDoorGo">${N.b}</button>${N.b==='Close'?`<p class="muted">${esc(N.d)}</p>`:''}`)};
const _rlMazeInD=REALM_ACTIONS.rlMazeIn;
Object.assign(REALM_ACTIONS,{rlMazeIn(d){if(RL_MAZE[d.v]&&rlDoorShut(P_(),d.v))return;return _rlMazeInD.call(this,d)},
  rlDoorPick(d){P_().pin={reg:d.v[0],s:+d.v.slice(1)};rlSave(ui.sId);rl3dPush();render()},   // the same as tracking it at the bench
  // the marker already leads to the work, so the panel only has to get out of the way
  rlDoorGo(){const p=P_(),st=rlSt(p);delete st.follow;rlUI().node=null;rlSave(ui.sId);rl3dPush();render()}});

/* ---------- a piece is made ---------- */
const _rlCraftDoneD=rlCraftDone;rlCraftDone=function(p,ok){const f=rlForged(p),id=p.bench&&RL_DOOR[p.bench.reg],shut=id&&rlHasKey(p,id)&&rlDoorShut(p,id),g=_rlCraftDoneD(p,ok),r=g&&RL_SETS[g.set].reg;
  if(!r||f[r])return g;f[r]=1;
  if(shut)rlScene({card:1,t:'Door unlocked',s:RL_MAZE[id].n,item:rlPieceName(g.set,g.s)});
  rlSave(ui.sId);rlTeachShow();return g};
(function(){const e=document.createElement('style');e.textContent='.rl-doorset{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.rl-doorset button{all:unset;cursor:pointer;border-radius:10px;padding:2px;border:2px solid transparent}.rl-doorset button[aria-pressed=true]{border-color:#ffd23f}.rl-doorset button:focus-visible{outline:2px solid #fff}.rl-doorset .rl-glv,.rl-doorset .rl-gst{display:none}.rl-doorneed{display:grid;gap:6px}.rl-doorneed div{position:relative;display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 10px 8px;border-radius:8px;background:rgba(255,255,255,.06);overflow:hidden}.rl-doorneed .rl-mi{width:28px;height:28px}.rl-doorneed .rl-mgold{display:grid;place-items:center}.rl-doorneed .rl-mgold i{transform:scale(1.4)}.rl-doorneed div>i{position:absolute;left:0;bottom:0;height:3px;background:#ffd23f}.rl-doorneed .ok>i{background:#38d39f}.rl-doorneed .ok b{color:#5fe0b0}';document.head.append(e)})();
