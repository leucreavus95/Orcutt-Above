"use strict";
/* ================================================================
   THE KEEPER'S WORKSHOP: a side quest that teaches gathering,
   crafting, putting gear on and cooking, one step at a time.
   Also here: side quests the student can follow. The marker in the
   world, the box in the corner and the journal then show that quest
   instead of the main story (p.st.follow holds its key).

   Bram gives the quest once the student has his tools, and points to
   the Miller's Secret before that. Saved in p.st.side.craft:
     s     1 while it runs     g     what has been gathered {chop, mine, pick}
     gift  Bram's materials are in the store      c   the piece that was made
     worn  a champion wears it                    cook a meal is made
   After it Bram offers A Better Edge, which teaches upgrading: one
   upgrade, then two more, on any gear. Everybody does all of it, so
   only upgrades made during the quest count, never the gear a student
   already has (Albert, Dec 23, 2026). Saved in p.st.side.edge: s 1
   while it runs, i the piece upgraded last, u upgrades that worked, a 1 once Bram has spoken
   about luck.
   Loaded after realm-meals.js.
   ================================================================ */
Object.assign(RL_TALK,{
 tools:[['miller','My windmill is turning again, thanks to you. But I lost something on the way out of it.'],['miller','There are footprints in the flour outside. Follow them, and you can keep what you find.']],
 shop:[['miller','Good tools want to be used. Cut a tree, break a rock and pick a bush, then meet me at the workbench in the smithy.'],['miller','I will show you how to make gear that is stronger than anything a monster leaves behind. Ready?']],
 shopwear:[['miller','Look at that. You made it, so it carries your name.'],['miller','One more thing, Keeper. Nobody fights well on an empty stomach. Bring berries and a little firewood to the cooking pot in the bakery.']],
 shopdone:[['miller','Now you know all I know. Every land has its own wood, ore and plants, and its own gear to make from them.'],['miller','Wear two, four or six pieces of one set and they help each other. And the big bosses drop something rare. Keep it for your best pieces.']],
 edge:[['miller','You wear your gear well, Keeper. But a good piece is never finished. You can make it stronger, again and again.'],['miller','All it takes is gold, and a little nerve. Shall I show you?']],
 edgehow:[['miller','Open your champions and pick one. Tap a piece of gear they wear, then press Upgrade. Come out again when it is done.']],
 edgeone:[['miller','Well done! The first upgrade of a piece never fails. After that, you need some luck.'],['miller','Now make two more. Up to plus three, a failed try only costs you the gold. And after enough failed tries, the next one is certain.']],
 edgedone:[['miller','That is how it is done! Every third upgrade of a piece makes a bonus better, or adds a new one.'],['miller','One warning. From plus four on, a failed try can take a level away. Protection stones stop that, but you need crystals to make them, and those are far from here.']]});
RL_SIDE.craft={n:'The Keeper’s Workshop',d:['Bram wants to show you how to craft your own gear. Talk to him in Orcutt Village.'],at:'g0',rw:{xp:80,gold:600,tomes:1},open:p=>rlHasTools(p)};
RL_SIDE.edge={n:'A Better Edge',d:['Bram wants to show you how to make your gear stronger. Talk to him in Orcutt Village.'],at:'g0',rw:{xp:80,gold:300},open:(p,st)=>!!(st.side.craft||{}).done};

/* ---------- the steps ---------- */
const RL_BRAM=[RL_N.g0.x-20,RL_N.g0.y+14],RL_GIFT={wood:30,ore:30,plant:33},RL_GIFTPART=3,RL_GIFTGOLD=400;   // enough for any one Thornwood piece
const RL_JOBOF={wood:'chop',ore:'mine',shard:'mine',plant:'pick'};
const rlCraftQ=p=>{const q=rlSt(p).side.craft;return q&&q.s&&!q.done?q:null};
// what to do now: d is the text, go is what the marker looks for in the world (realm-gather.js, guide)
function rlCraftStep(p){const q=rlCraftQ(p),g=q.g,left=['chop','mine','pick'].filter(k=>!g[k]),of=`${4-left.length} of 3. `;
  if(left.length)return{k:'gather',go:left[0],d:of+(rlByHand()?{chop:'Chop down a tree. Walk up to it and tap Chop. Tap Swing! when the ring closes for a clean hit.',mine:'Mine a rock. Walk up to it and tap Mine, then time your hits.',pick:'Pick a bush. Walk up to it and tap Pick.'}
    :{chop:'Chop down a tree. Walk up to it and press F. Press F again when the ring closes for a clean hit.',mine:'Mine a rock. Walk up to it and press F, then time your hits.',pick:'Pick a bush. Walk up to it and press F.'})[left[0]]};
  if(!q.c)return{k:'craft',go:'bench',d:q.gift?'Choose a piece at the workbench and press Craft. Bram left you enough for any one of them.':'Go to the workbench in Orcutt Village’s smithy. Bram has left something there for you.'};
  if(!q.worn)return{k:'wear',go:'bench',d:`Put your new piece on a champion. ${rlByHand()?'Open Champions in the menu':'Press C'}, pick a champion, then tap the place where it goes.`};
  if(!q.cook){const M=RL_MEAL.g,x=M.need.find(x=>rlMatHave(p,x.k)<x.n);
    return x?{k:'food',go:RL_MAT[x.k].t==='wood'?'chop':'pick',d:`${RL_MAT[x.k].t==='wood'?'Chop a tree for firewood':'Pick bushes for berries'}: you have ${rlMatHave(p,x.k)} of ${x.n}.`}:{k:'cook',go:'fire',d:'Cook a berry pie in Orcutt Village’s bakery.'}}
  return{k:'eat',go:'fire',d:`Eat a berry pie before your next fight. ${rlByHand()?'Open Inventory in the menu, then':'Press I and open'} Meals.`}}
function rlCraftGo(p){const st=rlSt(p);st.side.craft={s:1,g:{}};st.follow='craft';rlQuestOn(p,'craft');rlSave(ui.sId);rl3dPush()}
// called after anything that could finish a step
function rlTeach(p){const q=rlCraftQ(p);if(!q)return;const was=JSON.stringify(q);
  // a piece that was sold or broken down again counts as learned, so the quest can't get stuck
  if(q.c&&!q.worn){const g=p.gear.find(x=>x.i===q.c);if(!g||rlOwner(p,g.i)){q.worn=1;rlScene('shopwear')}}
  if(q.worn&&q.cook&&(q.ate||!rlMeals(p).g)){q.done=1;if(rlSt(p).follow==='craft')delete rlSt(p).follow;rlScene('shopdone');rlSidePay(p,'craft')}
  if(JSON.stringify(q)===was)return;rlSave(ui.sId)}
/* ---------- A Better Edge ---------- */
const RL_EDGEUPS=3,rlEdgeQ=p=>{const q=rlSt(p).side.edge;return q&&q.s&&!q.done?q:null};
// upgrading happens on the champions page, so most steps have no place in the world (look)
// the piece to upgrade: the one the student began with while there is gold for it, else a worn one, the cheapest first
function rlEdgePiece(p){const q=rlEdgeQ(p),L=p.gear.filter(g=>g.lv<rlGearMax(g)).sort((a,b)=>rlUpCost(a)-rlUpCost(b)),can=L.filter(g=>rlUpCost(g)<=p.gold);
  return can.find(g=>g.i===q.i)||can.find(g=>rlOwner(p,g.i))||can[0]||L[0]}
function rlEdgeStep(p){const u=rlEdgeQ(p).u||0,g=rlEdgePiece(p);
  if(u>=RL_EDGEUPS)return{d:'Tell Bram about your upgrades.',xy:RL_BRAM};
  if(!g)return{d:'Craft a piece of gear at the workbench in the smithy, then put it on a champion.',go:'bench'};
  const c=rlUpCost(g);if(p.gold<c)return{d:`Fight monsters for your next upgrade: Gold ${rlNum(p.gold)}/${rlNum(c)}`,go:'fight:'+rlMatLand(p,'coins')};
  return{look:true,d:u?`Upgrade gear until it works ${RL_EDGEUPS} times: ${u}/${RL_EDGEUPS}.`:`Open Champions${rlByHand()?' in the menu':' (C)'}, pick a champion and tap a piece of gear they wear. Then press Upgrade.`}}
const _rlUpgradeL=rlUpgrade;rlUpgrade=function(p,g,safe){const r=_rlUpgradeL(p,g,safe),q=rlEdgeQ(p);if(q&&/ok|fail|down/.test(r)){q.i=g.i;if(r==='ok')q.u=(q.u||0)+1}return r};
function rlEdgeGo(p){const st=rlSt(p);st.side.edge={s:1};st.follow='edge';rlQuestOn(p,'edge');rlScene('edgehow');rlSave(ui.sId);rlTeachShow()}
// looked at when the student is back in the world, so Bram never talks over an upgrade
function rlEdgeCheck(p){const q=p&&rlEdgeQ(p),u=q&&q.u||0;if(!u||u<RL_EDGEUPS&&q.a)return;q.a=1;
  if(u<RL_EDGEUPS)rlScene('edgeone');else{q.done=1;rlScene('edgedone');rlSidePay(p,'edge')}
  rlSave(ui.sId);rlTeachShow()}
const _rlMenuCloseL=rlMenuClose;rlMenuClose=function(){_rlMenuCloseL();rlEdgeCheck(P_())};
// scenes wait until the window that is open has closed, so nothing covers what the student is doing
const rlTeachShow=()=>setTimeout(()=>{rl3dPush();if(RLSC.q.length&&!RLSC.on&&!rlUI().modal)rlSceneShow()},0);

const _rlCraftDoneL=rlCraftDone;rlCraftDone=function(p,ok){const g=_rlCraftDoneL(p,ok),q=rlCraftQ(p);if(g&&q&&!q.c&&['chop','mine','pick'].every(k=>q.g[k])){q.c=g.i;rlTeachShow()}return g};
const _rlCookDoneL=rlCookDone;rlCookDone=function(p,ok){const o=_rlCookDoneL(p,ok),q=rlCraftQ(p);if(o&&q&&q.worn){q.cook=1;rlTeachShow()}return o};
const _rlEatL=rlEat;rlEat=function(p,m){const r=_rlEatL(p,m),q=rlCraftQ(p);if(r&&q&&q.cook)q.ate=1;return r};
// Bram's materials wait at the workbench
const _rlBenchL=rlBench;rlBench=function(){const p=P_(),q=rlCraftQ(p),R=rlUI();
  if(!q||q.gift||rlCraftStep(p).k!=='craft'||p.bench)return _rlBenchL();
  q.gift=1;for(const t in RL_GIFT){const k=rlRegMat('g',t);p.store[k]=(p.store[k]||0)+RL_GIFT[t]}for(const k of RL_REGPART.g)p.mat[k]=(p.mat[k]||0)+RL_GIFTPART;p.gold+=RL_GIFTGOLD;rlSave(ui.sId);_rlBenchL();
  if(R.modal&&R.modal.t==='craft'){R.modal.reg='g';R.modal.note=`Bram left you ${RL_GIFTGOLD} gold and enough materials for any one weapon or piece of armor. Choose one and press Craft.`;render()}rlTeachShow()};
// every button in the Realm can finish a step: putting gear on, selling it, eating
for(const k of['rlWho','rlBest','rlEquipG','rlOldGo','rlEat','rlModalX','rlModalClose','rlMenuClose']){const f=REALM_ACTIONS[k];if(f)REALM_ACTIONS[k]=function(...a){const r=f.apply(this,a),p=P_();if(p&&rlCraftQ(p)){rlTeach(p);rlTeachShow()}return r}}

/* ---------- calling a champion ----------
   Right after Bram is safe the student calls one more champion, decides about the team, and uses an Experience Tome.
   The team is full since the first ten, so the student chooses who makes room, or keeps the team; both count.
   The one who comes is always new (Albert, Dec 24, 2026), because a copy fills no place and the lesson would end there. All other summons keep their chances.
   Saved in p.st.side.call: s 1, id who came, nu 1 when that one is new, room 1 once that is decided, tome 1 once a tome is used, done. */
RL_TALK.callmore=[['dot','Call even more champions out of the lost pages!'],['odette','Nobody knows who will answer. Try it.']];   // the team is full since the first ten
RL_TALK.call=[['odette','Your team has room for one more. Call champions out of the lost pages.'],['odette','Nobody knows who will answer. Try it.']];
const rlCallQ=p=>{const q=rlSt(p).side.call;return q&&!q.done?q:null};
// false: there is nothing to teach, because the white stones are gone
function rlCallGo(p){if(!(p.stones>0))return false;rlSt(p).side.call={s:1};rlScene(p.team.length<4?'call':'callmore');return true}
function rlCallOver(){rlScene('open',{end:()=>{rlUI().v='quests';render()}})}
// what is left: call, team, tome, or nothing
// who gets the tome: the new one, or the best of a full team that was kept as it is
const rlCallWho=(p,q)=>p.team.includes(q.id)||p.team.length<4||!q.room?q.id:p.team.slice().sort((a,b)=>RL_H[b].r-RL_H[a].r)[0];
const rlCallStep=(p,q)=>!q.id?'call':!q.nu?'':!p.team.includes(q.id)&&(p.team.length<4||!q.room)?'team':!q.tome&&p.tomes>0&&p.heroes[rlCallWho(p,q)].lv<rlMaxLv(rlCallWho(p,q))?'tome':'';
const _rlSummonL=rlSummon;rlSummon=function(p,n,rates,fresh,same){const q=rlCallQ(p),first=!!q&&!q.id,out=_rlSummonL(p,n,rates,fresh||first,same);if(first){q.id=out[0].id;q.nu=out[0].note==='new'?1:0}return out};
const _rlUseTomeL=rlUseTome;rlUseTome=function(p,id){const r=_rlUseTomeL(p,id),q=rlCallQ(p);if(q&&q.id)q.tome=1;return r};
function rlCallCheck(p){const q=p&&rlCallQ(p);if(!q||rlCallStep(p,q))return;q.done=1;rlCallOver();rlSave(ui.sId);rlTeachShow()}
const _rlMenuCloseC=rlMenuClose;rlMenuClose=function(){_rlMenuCloseC();rlCallCheck(P_())};

/* ---------- a full team ----------
   "Add to team" with four in the team asks who makes room. The new one takes that place, so the leader's place stays the leader's. */
const rlRoomTile=(p,id)=>{const m=p.heroes[id],h=RL_H[id];return`<div class="rl-pframe r${h.r}">${rlHeroSVG(id,{motes:false})}</div><b>${esc(crName(id,m.st))}</b><span class="muted">${RL_ROLE[h.role]}</span><span class="num">Level ${m.lv} · Power ${rlNum(rlPower(rlHeroStats(p,id)))}</span>`};
function rlRoomHTML(p,id){return`<h3>Who makes room?</h3><p>Your team has four champions. Tap the one ${esc(RL_H[id].n)} should replace.</p>
  <div class="rl-room"><div class="rl-roomnew">${rlRoomTile(p,id)}</div>${rlSlots(p).map(t=>`<button data-a="rlRoom" data-v="${t}">${rlRoomTile(p,t)}</button>`).join('')}<button class="btn" data-a="rlRoom" data-v="">Keep my team</button></div>`}
const _rlModalR=rlModal;rlModal=function(s,p){const M=rlUI().modal;return M&&M.t==='room'?`<div class="scrim" data-a="rlModalClose"><div class="modal rl-roomm" role="dialog" aria-modal="true" aria-label="Who makes room">${rlRoomHTML(p,M.id)}</div></div>`:_rlModalR(s,p)};
const _rlTeamToggleR=REALM_ACTIONS.rlTeamToggle;REALM_ACTIONS.rlTeamToggle=function(d,...r){const s=rlSlots(P_());if(s.includes(d.v)||s.includes(null))return _rlTeamToggleR.call(this,d,...r);rlUI().modal={t:'room',id:d.v};render()};
REALM_ACTIONS.rlRoom=function(d){const p=P_(),R=rlUI(),id=R.modal&&R.modal.id,s=rlSlots(p).slice(),i=s.indexOf(d.v),q=rlCallQ(p);if(!id)return;R.modal=null;if(q&&q.id===id)q.room=1;
  if(i>=0)s[i]=id;rlSetSlots(p,s);if(i>=0)toast(`${RL_H[id].n} joins your team. ${RL_H[d.v].n} stays in your collection.`)};
document.head.insertAdjacentHTML('beforeend',`<style>
.rl-roomm{width:min(620px,100%);display:flex;flex-direction:column;gap:12px}
.rl-room{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.rl-room>.btn,.rl-roomnew{grid-column:1/-1}
.rl-room>button:not(.btn){display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px;text-align:center;font-size:14px;color:inherit;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:12px;cursor:pointer}.rl-room>button:not(.btn):hover{background:rgba(255,255,255,.11)}
.rl-room .rl-pframe{width:min(84px,100%);box-sizing:border-box}
.rl-roomnew{display:grid;grid-template-columns:64px minmax(0,1fr);column-gap:12px;align-items:center;font-size:14px}.rl-room .rl-roomnew .rl-pframe{grid-row:1/4;width:64px;box-sizing:border-box}.rl-roomnew b{font-size:16px}
@media(max-width:600px){.rl-room{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-height:500px){.rl-roomm{gap:6px}.rl-room .rl-pframe{width:52px}.rl-room>button:not(.btn){padding:5px;font-size:13px;gap:1px}.rl-roomnew{grid-template-columns:44px minmax(0,1fr);font-size:13px}.rl-room .rl-roomnew .rl-pframe{width:44px}}
</style>`);

/* ---------- following a side quest ---------- */
// where a side quest is right now, for the marker. null: its place on the map (at) will do. false: the student has to find it, so nothing may point anywhere
const RL_SIDEXY={miller:(p,st)=>RL_PRINTS[(st.side.miller||{}).s||0],fold:()=>RL_FOLD,flame:(p,st)=>(st.side.flame||{}).s?RL_SMOLDER[0]:[RL_N.e5.x+14,RL_N.e5.y+16],duel:(p,st)=>rlJoryAt(p,st)==='a2'?RL_SCRIPT.jory:RL_SMOLDER[1],craft:p=>rlCraftQ(p)?null:RL_BRAM,edge:p=>{const S=rlEdgeQ(p)&&rlEdgeStep(p);return!S?RL_BRAM:S.look?false:S.xy||null},
  lost:(p,st)=>{const L=st.side.lost||{};return L.s&&(L.n||0)<RL_LOST.length?false:RL_DOCKS.silas},bells:(p,st)=>(st.side.bells||{}).s?null:RL_DOCKS.nerys,
  words:(p,st)=>{const W=st.side.words||{},i=W.s?W.t.findIndex(v=>!v):-1;return i<0?RL_HEARTH.sanna:RL_FROZEN[i].at()},patrol:(p,st)=>{const C=st.side.patrol||{};return !C.s?RL_HEARTH.bruni:C.n?RL_CLIMB[C.n-1].at:RL_FLAG},
  tune:(p,st)=>{const T=st.side.tune||{},i=T.s?T.t.findIndex(v=>!v):-1;return i<0?RL_SUNSPIRE.ilse:rlOff(RL_TUNE[i][0],RL_TUNE[i][2])},mirror:(p,st)=>{const Q=st.side.mirror||{};return Q.s&&!Q.won?rlOff(...RL_MIRROR):RL_SUNSPIRE.fenn},
  names:(p,st)=>{const Q=st.side.names||{},i=Q.s?Q.t.findIndex(v=>!v):-1;return i<0?RL_HAMLET.nessa:Q.s<2?rlOff(...RL_GUESTBOOK):RL_HAMLET[RL_WHO[i][0]]},lamps:(p,st)=>{const L=st.side.lamps||{};return L.s?RL_POSTS[L.t>Date.now()?L.n||0:0]:RL_HAMLET.tam},...RL_SIDEXY_A};   // while searching, the clue is all they get
// which line of the quest's text (d) counts now, where that is more than asked and not asked yet
const rlAllIn=L=>!!L&&L.every(Boolean),RL_SIDESTEP={tune:Q=>rlAllIn(Q.t)?2:1,mirror:Q=>Q.won?2:1,names:Q=>rlAllIn(Q.t)?3:Q.s,words:Q=>rlAllIn(Q.t)?2:1,books:Q=>rlAllIn(Q.b)?2:1,page:Q=>Q.n>3?2:1};
function rlSideNow(p,k){rlTideClues(p);const Q=RL_SIDE[k],st=rlSt(p),D=st.side[k]||{},S1=k==='craft'&&rlCraftQ(p)?rlCraftStep(p):k==='edge'&&rlEdgeQ(p)?rlEdgeStep(p):null;
  const xy=RL_SIDEXY[k]&&RL_SIDEXY[k](p,st);
  return{n:Q.n,d:S1?S1.d:Q.d[Math.min(D.s?RL_SIDESTEP[k]?RL_SIDESTEP[k](D):1:0,Q.d.length-1)],at:Q.at,xy:xy||undefined,look:xy===false||undefined,go:S1?S1.go:undefined,real:k==='patrol'&&!!(st.side.patrol||{}).s,side:k}}
const _rlNextL=rlNext;rlNext=function(p){const k=rlSt(p).follow;return k&&!rlTut(p)&&RL_SIDE[k]&&rlSideOpen(p,k)?rlSideNow(p,k):_rlNextL(p)};
Object.assign(REALM_ACTIONS,{rlFollow(d){const p=P_(),st=rlSt(p);if(d.v&&RL_SIDE[d.v])st.follow=d.v;else delete st.follow;rlSave(ui.sId);rl3dPush();if(d.v)rlMenuClose();else render()}});
// a side quest the student has just started is the one the marker leads to, and so is one somebody has only told them about (Marta's flame, Hazel's fold).
// A material they are looking for, or a piece they set out to make, still comes first (realm-door.js)
const RL_TELLS={marta:'flame','free-farmer':'fold',hazel:'fold'};
const _rlTouchL=rlTouch;rlTouch=function(id){const p=P_(),st=rlSt(p),run=k=>!!(st.side[k]||{}).s&&!st.side[k].done,on=Object.keys(RL_SIDE).filter(run),M=rlMainNow(st),t=RL_TELLS[id],told=t&&rlSideOpen(p,t)&&!(M&&M.talk===id),
    r=_rlTouchL(id),k=Object.keys(RL_SIDE).find(k=>run(k)&&!on.includes(k))||(r.ok&&told&&!run(t)&&rlSideOpen(p,t)?t:'');
  if(k){const f=st.follow;st.follow=k;if(rlQuestOn(p,k)||f!==k){rlSave(ui.sId);rl3dPush()}}return r};
/* ---------- "The Last Passenger started!" (Albert, Dec 26, 2026) ----------
   A side quest a student accepts says so once, with a sound, as soon as the talk is over, and stands under Active quests in the quest log.
   st.side[k].on: it was accepted. Quests that somebody only tells about (RL_TELLS, Bram's footprints) have no s yet, so s alone can't say it */
const RLSTART={q:[],el:null,t:0},rlQuestHas=(st,k)=>{const D=st.side[k]||{};return!D.done&&!!(D.s||D.on)};
function rlQuestOn(p,k){const st=rlSt(p),D=st.side[k]||(st.side[k]={});if(D.on||D.done)return false;D.on=1;RLSTART.q.push(k);if(!RLSTART.t)RLSTART.t=setInterval(rlQuestSay,250);return true}
function rlQuestSay(){if(!RLSTART.q.length){clearInterval(RLSTART.t);RLSTART.t=0;return}
  if(!rlSceneOk()){if(ui.mode!=='student'||ui.sTab!=='realm')RLSTART.q=[];return}
  if(RLSC.on||RLSC.q.length||rlSceneCovered()||rlUI().modal||rlMenuOn()||RLSTART.el)return;
  const k=RLSTART.q.shift(),Q=RL_SIDE[k],W=rlSideNow(P_(),k),el=RLSTART.el=document.createElement('div');el.className='rl-qstart';el.setAttribute('role','status');
  el.innerHTML=`${rlQuestPic({at:W.at,d:W.d,all:Q.d})}<div><b>${esc(Q.n)} started!</b><span>You can find it in your quest log.</span></div>`;document.body.append(el);
  if(window.rlPressTap)rlPressTap('quest');setTimeout(()=>{el.classList.add('off');setTimeout(()=>{el.remove();RLSTART.el=null},300)},4200)}
document.head.insertAdjacentHTML('beforeend',`<style>
.rl-qstart{position:fixed;z-index:2147480500;top:max(76px,env(safe-area-inset-top));left:50%;translate:-50% 0;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(460px,calc(100vw - 24px));display:flex;align-items:center;gap:12px;padding:10px 18px 10px 10px;border-radius:16px;background:#1b1626;border:2px solid #ffd23f;box-shadow:0 12px 34px rgba(0,0,0,.5);color:#fff;animation:rlQst .35s ease-out}
.rl-qstart .rl-qpic{flex:none}.rl-qstart b{display:block;font-size:19px;line-height:1.2;color:#ffe27a}.rl-qstart span{display:block;margin-top:3px;font-size:14px;color:#dcd9e8}
.rl-qstart.off{opacity:0;transition:opacity .28s}@keyframes rlQst{from{opacity:0;transform:translateY(-22px) scale(.94)}}
@media(max-width:600px){.rl-qstart{top:192px;width:calc(100vw - 24px)}.rl-qstart b{font-size:17px}}
@media(max-height:480px){.rl-qstart{top:58px;padding:6px 14px 6px 6px}.rl-qstart .rl-qpic{zoom:.7}.rl-qstart b{font-size:16px}.rl-qstart span{font-size:13px}}
@media(prefers-reduced-motion:reduce){.rl-qstart{animation:none}}
.rl-qfol{align-self:center;padding:3px 10px;border-radius:20px;background:rgba(255,210,63,.16);color:#ffe27a;font-size:13px;font-weight:700}
</style>`);
const _rlTutGoL=REALM_ACTIONS.rlTutGo;REALM_ACTIONS.rlTutGo=function(d){if(rlNext(P_()).side&&rlUI().v!=='map'){rlMenuClose();return}_rlTutGoL(d)};

/* ---------- Bram, and the bridge to the 3D world ---------- */
RL_SPOTS.push((p,st,add)=>{if(!p.clr.g1||rlTut(p))return;add('bram',RL_BRAM,'npc',{who:rlFolk('miller'),label:'Bram',mark:rlMark(rlEdgeQ(p)&&rlEdgeQ(p).u>=RL_EDGEUPS,!rlCraftQ(p)&&!rlEdgeQ(p)&&(rlSideOpen(p,'craft')||rlSideOpen(p,'edge')||rlSideOpen(p,'miller')&&!(st.side.miller||{}).s&&st.follow!=='miller'))})});
const rlShopAsk=p=>rlScene('shop',{opts:[['Show me',()=>rlCraftGo(p)],['Later',()=>{}]]});
const rlEdgeAsk=p=>rlScene('edge',{opts:[['Show me',()=>rlEdgeGo(p)],['Later',()=>{}]]});
RL_SAYS.bram=p=>rlEdgeQ(p)?rlEdgeStep(p).d:rlCraftQ(p)?rlCraftStep(p).d.replace(/^\d of 3\. /,''):rlSideOpen(p,'miller')?'Follow the footprints by my windmill.':p.food?'That smells good. A fed team is a strong team.':'The workbench is all yours, Keeper.';
RL_TOUCH.bram=(p,st)=>{if(rlEdgeQ(p)){rlEdgeCheck(p);if(!RLSC.q.length)rlSays(p,'bram','miller')}
  else if(rlCraftQ(p))rlSays(p,'bram','miller');
  else if(rlSideOpen(p,'edge'))rlEdgeAsk(p);
  else if(rlSideOpen(p,'craft'))rlShopAsk(p);
  else if(rlSideOpen(p,'miller')&&st.follow!=='miller'&&!(st.side.miller||{}).s)rlScene('tools',{end:()=>{st.follow='miller';rlQuestOn(p,'miller');rlSave(ui.sId);rl3dPush()}});
  else rlSays(p,'bram','miller');
  rlSceneShow();return{ok:true}};
// the cellar gives the tools, and Bram goes straight on to what they are for
const _rlSidePayL=rlSidePay;rlSidePay=function(p,k){_rlSidePayL(p,k);if(rlSt(p).follow===k)delete rlSt(p).follow;if(k==='miller'&&rlSideOpen(p,'craft')&&!rlCraftQ(p))rlShopAsk(p)};
const _rlDataL=rl3dData;rl3dData=function(){const d=_rlDataL(),p=P_(),N=rlNext(p);d.story.npc=d.story.npc.filter(q=>q.k!=='miller'||!!rlTut(p));if(N.go)d.story.next.go=N.go;if(N.look)d.story.next.look=true;d.story.folk=[RL_TUTP.odette,RL_BRAM,...[RL_SMOLDER,RL_DOCKS,RL_SUNSPIRE,RL_HAMLET,RL_HEARTH,RL_SCRIPT].flatMap(o=>Object.values(o)),RL_POSTS[0]];return d};
const _rlBridgeL=rl3dBridge;rl3dBridge=function(){_rlBridgeL();const W=window.__rlWorld,give=W.gather,done=W.gathered;let last=null;
  W.gather=(k,n)=>{if(RL_MAT[k]&&RL_JOBOF[RL_MAT[k].t])last=RL_JOBOF[RL_MAT[k].t];return give(k,n)};
  W.gathered=id=>{const p=P_(),q=p&&rlCraftQ(p);if(q&&id&&last)q.g[last]=1;done(id);if(q&&id)rlTeachShow()}};
