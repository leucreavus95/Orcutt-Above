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
const rlDoorSet=r=>RL_SETS[rlRegSet(r)].n;

/* ---------- the next step ---------- */
// the piece to lead to: the one the student tracks, else the one that needs the least now
function rlDoorPiece(p,r){const left=s=>rlRecipe(r,s).reduce((a,x)=>a+Math.max(0,x.n-rlMatHave(p,x.k))*(RL_MAT[x.k].t==='part'?6:1),0);
  return p.pin&&p.pin.reg===r?p.pin.s:RL_BATTLE.reduce((a,s)=>left(s)<left(a)?s:a)}
function rlDoorStep(p,id){const r=id[0],n=RL_MAZE[id].n,N={n:`The Door of ${n}`,at:r+'0',door:1},why=`The door opens for a Keeper who made their own ${rlDoorSet(r)} gear. `;
  if(r==='g'){   // Greenhollow teaches it first: Bram's tools, then Bram's lesson
    if(!rlHasTools(p)){const m=rlSideNow(p,'miller');return{...N,d:why+'You need Bram’s tools first. '+m.d,at:m.at,xy:m.xy}}
    if(rlCraftQ(p)){const m=rlCraftStep(p);return{...N,d:m.d,at:'g0',go:m.go}}
    if(!p.bench&&!RL_BATTLE.some(s=>rlCanCraft(p,'g',s))&&rlSideOpen(p,'craft'))return{...N,d:why+'Bram can show you how. Talk to him in Orcutt Village.',at:'g0',xy:RL_BRAM}}
  if(p.bench)return{...N,d:'Your piece is waiting at the workbench. Go and finish it.',go:'bench:'+(p.bench.reg||r)};
  const s=rlDoorPiece(p,r),nm=rlPieceName(rlRegSet(r),s),x=rlRecipe(r,s).find(x=>rlMatHave(p,x.k)<x.n),gold=RL_CRAFT_GOLD[r];
  if(x){const M=RL_MAT[x.k],h=rlMatHave(p,x.k),job=RL_JOBOF[M.t];
    return job?{...N,d:`${why}For the ${nm}, ${{chop:'chop trees',mine:'mine rocks',pick:'pick bushes'}[job]}: ${h} of ${x.n} ${M.n}.`,go:job+':'+r+(job==='mine'?':'+x.k:'')}
      :{...N,d:`${why}For the ${nm} you need ${M.n}: ${h} of ${x.n}. It comes from ${M.from}.`}}
  if(p.gold<gold)return{...N,d:`${why}You have the materials for the ${nm}. Now earn ${rlNum(gold-p.gold)} more gold: win battles or sell spare gear.`};
  return{...N,d:`You have everything for the ${nm}. Craft it at the workbench.`,go:'bench:'+r}}
const _rlNextD=rlNext;rlNext=function(p){const N=_rlNextD(p);return!rlTut(p)&&!N.side&&!N.xy&&RL_MAZE[N.at]&&rlHasKey(p,N.at)&&rlDoorShut(p,N.at)?rlDoorStep(p,N.at):N};

/* ---------- the door ---------- */
const _rlNodePanelD=rlNodePanel;rlNodePanel=function(s,p,n){
  if(!RL_MAZE[n.id]||p.pos!==n.id||!rlNodeOpen(p,n.id)||rlTut(p)||!rlHasKey(p,n.id)||!rlDoorShut(p,n.id))return _rlNodePanelD(s,p,n);
  const r=n.id[0],set=rlRegSet(r),N=rlDoorStep(p,n.id);
  return rlPanelWrap(n,'Labyrinth',`<p>Your key turns, but the door waits. Words glow on it: <b>“Show me something you made.”</b></p><p class="muted">Craft any one ${esc(rlDoorSet(r))} piece at a workbench and the door opens.</p><div class="rl-doorset">${RL_BATTLE.map(i=>`<span>${rlGearTile({set,s:i,r:'common',lv:0,m:RL_SLOTS[i].main[0],v:0,sub:[]})}</span>`).join('')}</div><p>${esc(N.d)}</p><button class="btn pri" data-a="rlDoorGo">Show me the way</button>`)};
const _rlMazeInD=REALM_ACTIONS.rlMazeIn;
Object.assign(REALM_ACTIONS,{rlMazeIn(d){if(RL_MAZE[d.v]&&rlDoorShut(P_(),d.v))return;return _rlMazeInD.call(this,d)},
  // the marker already leads to the work, so the panel only has to get out of the way
  rlDoorGo(){const p=P_(),st=rlSt(p);delete st.follow;rlUI().node=null;rlSave(ui.sId);rl3dPush();render()}});

/* ---------- a piece is made ---------- */
const _rlCraftDoneD=rlCraftDone;rlCraftDone=function(p,ok){const f=rlForged(p),id=p.bench&&RL_DOOR[p.bench.reg],shut=id&&rlHasKey(p,id)&&rlDoorShut(p,id),g=_rlCraftDoneD(p,ok),r=g&&RL_SETS[g.set].reg;
  if(!r||f[r])return g;f[r]=1;
  if(shut)rlScene({card:1,t:'The door knows your work',s:`${RL_MAZE[id].n} is open`,item:`You made your own ${rlPieceName(g.set,g.s)}. The door will let you in now.`});
  rlSave(ui.sId);rlTeachShow();return g};
(function(){const e=document.createElement('style');e.textContent='.rl-doorset{display:flex;gap:6px;flex-wrap:wrap}.rl-doorset span{width:46px;flex:none}.rl-doorset .rl-gtile{width:100%}.rl-doorset .rl-glv,.rl-doorset .rl-gst{display:none}';document.head.append(e)})();
