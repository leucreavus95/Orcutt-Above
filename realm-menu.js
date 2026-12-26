/* ============================================================
   THE REALM'S MENUS. The world is home and fills the screen; everything else is a
   window that opens over it and closes back to it.
   rlUI().v says what is open: 'world' (nothing), 'menu' (the game menu) or a key of RL_MENUS.
   A new screen is one entry here:
     n: its name      k: its key (KeyboardEvent.code)      i: its icon (paths on a 24 x 24 grid)
     view(s,p): its HTML      sub(s,p): one line for the game menu
     dot(s,p): true when something waits there      tile:false keeps it out of the game menu
     only(): false hides it from this student altogether
     side:true: a card on the right, and the world keeps running
     own:true: no window; the 3D world itself shows it (the map, realm-map.js)
   Open one with rlMenuOpen(id), close with rlMenuClose().
   The world's top right corner shows rlTrackHTML(p) when that function exists.
   ============================================================ */
const rlPlural=(n,w)=>`${rlNum(n)} ${w}${n===1?'':'s'}`;
const RL_MENUS={
  heroes:{n:'Champions',k:'KeyC',i:'<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.7-3.7 3.2-5.8 6.2-5.8s5.5 2.1 6.2 5.8M15.5 5.2a3.2 3.2 0 0 1 0 5.8M17.6 14.8c2 .8 3.2 2.6 3.6 5.2"/>',
    view:(s,p)=>rlHeroes(s,p),sub:(s,p)=>`${Object.keys(p.heroes).length} of ${RL_HEROES.length} found`,dot:(s,p)=>p.team.some(id=>rlGearWaits(p,id)||rlTomeWaits(p,id))},
  bag:{n:'Inventory',k:'KeyI',i:'<path d="M6 9a6 6 0 0 1 12 0v9.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 18.5z"/><path d="M9.5 3.8V2.5h5v1.3M9 14h6v7M6 14h3M15 14h3"/>',
    view:(s,p)=>rlGearView(s,p),sub:(s,p)=>rlPlural(p.gear.length,'gear piece')},
  quests:{n:'Quests',k:'KeyJ',i:'<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 21.5A2.5 2.5 0 0 0 7.5 22H19M9 7h6M9 11h4"/>',
    view:(s,p)=>rlQuestView(s,p),sub:(s,p)=>{const n=rlClaimable(p);return n?`${rlPlural(n,'reward')} to claim`:'Story and daily'},dot:(s,p)=>rlClaimable(p)>0},
  summon:{n:'Summon',k:'KeyU',i:'<path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z"/><path d="M19 17v4M17 19h4"/>',
    view:(s,p)=>rlSummonView(s,p),sub:(s,p)=>{const n=rlStonesOf(p).reduce((v,k)=>v+p[k],0),c=rlStoneNext(s);return n?`${rlPlural(n,'summon')} ready`:c?`Next stone in ${rlPlural(c,'class point')}`:'No summon stones'},dot:(s,p)=>rlStonesOf(p).length>0},
  arena:{n:'Arena',k:'KeyP',i:'<path d="M4 3l10.5 10.5M20 3L9.5 13.5M12.5 15.5l3-3M8.5 12.5l3 3M16 15l4.5 4.5M8 15l-4.5 4.5"/>',
    view:(s,p)=>rlArenaView(s,p),sub:(s,p)=>{if(!rlCfg().arena)return'Closed right now';const n=rlArenaLeft(s.id);return`${rlTier(rlArena(s.id).r).n} · ${n===Infinity?'battle classmates':rlPlural(n,'battle')+' left today'}`}},
  map:{n:'Map',k:'KeyM',i:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
    own:true,view:(s,p)=>rlMapCard(s,p),sub:(s,p)=>`${Object.keys(p.vis).length} of ${RL_NODES.length} places`}
};
// a champion with an empty place that a spare piece would fit
function rlGearWaits(p,id){const m=p.heroes[id];return!!m&&p.gear.some(g=>!rlOwner(p,g.i)&&RL_SLOTS.some((s,i)=>!m.g[i]&&s.fit.includes(g.s)))}
// a team champion a tome waits for: a Skill Tome of the champion's own color, or an Experience Tome for the lowest level in the team
const rlSktReady=(p,id)=>rlSktHave(p,Math.min(5,RL_H[id].r))>0&&p.heroes[id].sk.some((v,i)=>v<rlSkMax(id,i));
function rlTomeWaits(p,id){if(!p.team.includes(id)||!p.heroes[id])return false;const L=p.team.filter(h=>p.heroes[h].lv<rlMaxLv(h));
  return rlSktReady(p,id)||p.tomes>0&&L.length>0&&L.reduce((a,b)=>p.heroes[b].lv<p.heroes[a].lv?b:a)===id}
const rlMenuIcon=d=>`<svg class="rlm-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const rlKeyName=k=>k.replace('Key','');
const rlMenuOn=()=>{const v=rlUI().v;return v==='menu'||!!RL_MENUS[v]};
// does the open window cover the world? The world goes on behind it, but the student stands still and nothing attacks them (rl3dSync in realm-ui.js)
const rlMenuPauses=()=>{const v=rlUI().v;return v==='menu'||!!RL_MENUS[v]&&!RL_MENUS[v].side&&!RL_MENUS[v].own};

/* the map is the world from above; this is what the page adds to it: a card for the place the student picked */
function rlMapPick(id){rlUI().pick=id&&RL_N[id]?id:null;render()}
function rlMapCard(s,p){const N=rlNext(p),n=RL_N[rlUI().pick],K={town:'Village',battle:'Monster camp',elite:'Stronghold',boss:'Boss',chest:'Treasure',shrine:'Shrine',dungeon:'Dungeon',tower:'Tower'};
  if(!n)return`<div class="rlm-place"><p class="rl-kicker">Next step</p><h3>${esc(N.n)}</h3><p class="muted">${esc(N.d)}</p>${RL_N[N.at]&&!N.look?`<button class="btn" data-a="rlMapShow" data-v="${N.side==='roam'?N.go:N.at}">${RL_ARROW} Show it</button>`:''}<p class="muted">Tap a village to travel.</p></div>`;
  const vis=p.vis[n.id],open=rlNodeOpen(p,n.id),reg=RL_REG[n.reg],way=rlCanTravel(p,n.id),near=open&&!way&&rlNearVillage(p,n.id),done=p.clr[n.id]||p.chests[n.id]||p.shr[n.id],back=rlIsCamp(n.id)&&p.clr[n.id]&&rlCampOpen(p,n.id),lv=rlNodeLv(p,n);
  return`<div class="rlm-place"><p class="rl-kicker">${vis?K[n.t]:'Not explored yet'}${!vis||!done?'':back?rlRetaken(p)===n.id?' · taken back':' · monsters are back':' · done'}</p><h3>${vis?esc(n.n):'Unknown place'}</h3><p class="muted">${esc(reg.n)}${lv?' · Level '+lv:''}</p>
   ${n.id===N.at&&!N.look?`<p>${esc(N.d)}</p>`:''}${way?`<button class="btn pri" data-a="rlGo" data-v="${n.id}">Travel here</button>`:`<p class="muted">${!open?`Sealed. First beat ${reg.req.map(id=>esc(RL_N[id].boss[2])).join(' and ')}.`:n.t==='town'&&(vis||p.seen[n.id])?'Walk here once to unlock travel.':'Walk here.'}</p>${near?`<button class="btn" data-a="rlGo" data-v="${near.id}">Travel to ${esc(near.n)}</button>`:''}`}</div>`}

const rlMenuMay=id=>!RL_MENUS[id].only||RL_MENUS[id].only();
function rlMenuOpen(id){const R=rlUI();if(R.b||rlPaused()||id!=='menu'&&!(RL_MENUS[id]&&rlMenuMay(id)))return;R.upd=null;if(id==='map'&&!rl3dOn())id='world';
  Object.assign(R,{v:id,hero:null,modal:null});if(id==='map')R.pick=R.node=null;render()}
function rlMenuClose(){const R=rlUI();Object.assign(R,{v:'world',hero:null,modal:null,upd:null});render()}

/* ---------- the world's sound: kept on this device. The teacher can turn it off for everyone ---------- */
const RLSO=(()=>{let o={on:true,v:60,m:50,s:100};try{o={...o,...JSON.parse(localStorage.getItem('rl-sound')||'{}')}}catch(e){}return o})();
const rlSoundNow=()=>rlCfg().sound===false||!RLSO.on?0:RLSO.v/100;
function rlSoundSet(o){Object.assign(RLSO,o);try{localStorage.setItem('rl-sound',JSON.stringify(RLSO))}catch(e){}try{RL3.f.contentWindow.__rlSound(rlSoundNow())}catch(e){}rlMusicStep()}
const rlSoundIcon=()=>rlMenuIcon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+(RLSO.on&&RLSO.v>0?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'));
const rlSoundBtn=()=>{if(rlCfg().sound===false)return'';const on=RLSO.on&&RLSO.v>0;return`<button class="rlm-b" data-a="rlSound" title="${on?'Turn the sound off':'Turn the sound on'}" aria-label="Sound" aria-pressed="${on}">${rlSoundIcon()}</button>`};

/* ---------- what sits on the world ---------- */
// the connection is lost (body.noline, lineCheck in index.html): beside the pills in the world and the windows, and at the top of a fight
const rlLineTag=()=>`<span class="rl-noline" role="img" aria-label="No internet connection" title="No internet connection. Keep this page open, and what you do is saved when it's back.">${rlMenuIcon('<path d="M4 4l16 16M8.8 12.6a5.5 5.5 0 0 1 1.7-1M15.6 13a5.5 5.5 0 0 0-1.3-1M5.4 9.4a10 10 0 0 1 2.6-1.8M18.6 9.4a10 10 0 0 0-6.9-2.5"/><circle cx="12" cy="17" r="1.1" fill="currentColor"/>')}<b>No internet</b></span>`;
const rlPills=p=>`<div class="rl-res">${rlLineTag()}${rlCfg().energy?`<span class="rl-pill" title="Energy. 1 more every ${rlCfg().energyMin} min">${RL_ICON.energy}<b class="num">${p.energy}</b><span class="muted">/${rlCfg().energyMax}</span></span>`:''}<span class="rl-pill" title="Gold">${RL_ICON.gold}<b class="num">${rlNum(p.gold)}</b></span><span class="rl-pill" title="White summon stones">${RL_ICON.stones}<b class="num">${rlNum(p.stones)}</b></span><span class="rl-pill" title="Experience Tomes">${RL_ICON.tomes}<b class="num">${p.tomes}</b></span></div>`;
const rlFace=(p,id)=>{const n=esc(crName(id,p.heroes[id].st)),w=rlGearWaits(p,id)?': gear to put on':rlTomeWaits(p,id)?': a tome to use':'';return`<button class="rlm-face" data-a="rlHero" data-v="${id}" title="${n}${w}" aria-label="${n}, level ${p.heroes[id].lv}${w.replace(':',',')}"><div class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</div><span class="num">${p.heroes[id].lv}</span>${w?'<i class="rlm-dot"></i>':''}</button>`};
function rlHudHTML(s,p){
  const any=Object.values(RL_MENUS).some(M=>M.dot&&M.dot(s,p)),quick=id=>{const M=RL_MENUS[id];return`<button class="rlm-b" data-a="rlMenu" data-v="${id}" title="${M.n} (${rlKeyName(M.k)})" aria-label="${M.n}">${rlMenuIcon(M.i)}<kbd>${rlKeyName(M.k)}</kbd>${M.dot&&M.dot(s,p)?'<i class="rlm-dot"></i>':''}</button>`};
  const track=typeof rlTrackHTML==='function'&&!rlUI().node?rlTrackHTML(p):'';
  return`<div class="rlm-tl"><button class="rlm-b rlm-main" data-a="rlMenu" data-v="menu">${rlMenuIcon('<path d="M4 6h16M4 12h16M4 18h16"/>')}<b>Menu</b><kbd>Esc</kbd>${any?'<i class="rlm-dot"></i>':''}</button>${rlPills(p)}</div>
  <div class="rlm-tr${rlUI().node?' place':''}">${rlSoundBtn()}${typeof rlPassNow==='function'&&rlPassNow()?quick('pass'):''}${quick('mail')}${quick('quests')}${quick('bag')}</div>${track?`<div class="rlm-track">${track}</div>`:''}
  <div class="rlm-team" role="group" aria-label="Your team">${p.team.filter(id=>p.heroes[id]).map(id=>rlFace(p,id)).join('')}</div>`}
// gold, stones and dots change while the student walks around, without a full redraw
function rlHudSync(){const el=document.getElementById('rl-hud'),s=S(ui.sId),p=s&&P_();if(!el||!p)return;const h=rlHudHTML(s,p);if(h!==RLU.hud){RLU.hud=h;el.innerHTML=h}}

/* ---------- the windows ---------- */
function rlGameMenu(s,p){const pw=p.team.reduce((a,id)=>a+rlPower(rlHeroStats(p,id)),0);
  return`<div class="rlm-who"><div class="rlm-av">${avatarSVG(s.equip,true)}</div><div class="rlm-name"><b>${esc(s.name)}</b><span class="muted">Team power ${rlNum(pw)}</span></div><div class="rlm-faces">${p.team.filter(id=>p.heroes[id]).map(id=>rlFace(p,id)).join('')}</div></div>
  <div class="rlm-tiles">${Object.keys(RL_MENUS).filter(id=>RL_MENUS[id].tile!==false&&rlMenuMay(id)&&(id!=='map'||rl3dOn())).map(id=>{const M=RL_MENUS[id];return`<button class="rlm-tile" data-a="rlMenu" data-v="${id}">${rlMenuIcon(M.i)}<span><b>${M.n}</b><span class="muted">${esc(M.sub?M.sub(s,p):'')}</span></span><kbd>${rlKeyName(M.k)}</kbd>${M.dot&&M.dot(s,p)?'<i class="rlm-dot"></i>':''}</button>`}).join('')}</div>
  <div class="rlm-foot"><button class="btn" data-a="rlLeave">Leave the Realm</button>${rlCfg().sound===false?'':`<label class="rlm-snd">${rlSoundIcon()}<span>Sound</span><input type="range" min="0" max="100" step="5" value="${RLSO.on?RLSO.v:0}" data-c="rlVolume"></label><label class="rlm-snd">${rlMenuIcon('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>')}<span>Music</span><input type="range" min="0" max="100" step="5" value="${RLSO.on?RLSO.m:0}" data-c="rlMusicVol"></label><label class="rlm-snd">${rlMenuIcon('<path d="M4 5h16v11H11l-5 4v-4H4z"/>')}<span>Voices</span><input type="range" min="0" max="100" step="5" value="${RLSO.on?RLSO.s:0}" data-c="rlVoiceVol"></label>`}<button class="btn pri" data-a="rlMenuX">Play</button></div>`}
function rlMenuHTML(s,p){const v=rlUI().v,M=RL_MENUS[v];if(!M&&v!=='menu')return'';
  const back=`<button class="rlm-b" data-a="rlMenu" data-v="menu" title="Back to the menu" aria-label="Back to the menu">${rlMenuIcon('<path d="M15 5l-7 7 7 7"/>')}</button>`,shut=`<button class="rlm-b" data-a="rlMenuX" title="Close (Esc)" aria-label="Close">${rlMenuIcon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  if(M&&M.own)return`<div class="rlm own"><header>${back}<h2>${rlMenuIcon(M.i)}${M.n}</h2>${shut}</header>${M.view(s,p)}</div>`;
  return`<div class="rlm${v==='menu'?' game':''}${M&&M.side?' side':''}">${M&&M.side?'':'<div class="rlm-back" data-a="rlMenuX"></div>'}<section class="rlm-win m-${v}" id="rlm-win" role="dialog" aria-modal="${!(M&&M.side)}" aria-label="${M?M.n:'Menu'}" tabindex="-1">
   <header class="rlm-h">${M&&!M.side?back:''}<h2>${M?rlMenuIcon(M.i)+M.n:'Menu'}</h2>${M?rlPills(p):`<span>${rlLineTag()}</span>`}${shut}</header>
   <div class="rlm-body" id="rlm-body">${M?M.view(s,p):rlGameMenu(s,p)}</div></section></div>`}

/* the whole Realm screen: the world, what sits on it, and the open window */
function rlGame(s,p,note){const R=rlUI(),d3=rl3dOn();if(R.v!=='world'&&!rlMenuOn())R.v='world';if(R.v==='map'&&!d3)R.v='world';
  RLU.hud=rlHudHTML(s,p);
  return`<div class="rl rl-game">${rlWorld(s,p)}<div class="rlm-hud${rlMenuPauses()||R.v==='map'?' off':''}" id="rl-hud">${RLU.hud}</div>${rlMenuHTML(s,p)}${note?`<div class="rlm-note" role="status">${note}</div>`:''}${rlModal(s,p)}</div>`}

// after every redraw: stay where the student had scrolled to, and hand the keyboard to the window or back to the world
function rlMenuMount(){document.querySelectorAll('.rl-game :is(.rl-btabs,.rl-bregs)').forEach(t=>{const b=t.querySelector('[aria-pressed=true]');if(b&&t.scrollWidth>t.clientWidth)t.scrollLeft=b.offsetLeft-t.offsetLeft-60});   // a row of tabs that is too long shows the open one
  const R=rlUI(),b=document.getElementById('rlm-body'),key=rlMenuOn()&&!R.b?R.v+(R.hero||''):'';
  if(b){if(RLU.scr&&RLU.scr.key===key)b.scrollTop=RLU.scr.top;else RLU.scr={key,top:0};b.onscroll=()=>{RLU.scr={key,top:b.scrollTop}}}
  if(key!==RLU.menuKey){RLU.menuKey=key;try{if(b){window.focus();document.getElementById('rlm-win').focus({preventScroll:true})}else if(RL3.f&&!R.b)RL3.f.focus()}catch(e){}}}

// a window over the world and the lists in any window stay there too, so that a pressed button (Upgrade, a champion at the workbench) is still under the finger.
// Each has a key: what it shows. Another tab, land, filter or piece starts at the top again
const rlKeepKeys=()=>{const R=typeof rlUI==='function'&&ui.mode==='student'&&ui.sId?rlUI():null;if(!R||R.b)return{};const M=R.modal,w=M?[M.t,M.tab,M.reg,M.set,M.slot].join():[R.v,R.hero].join();
  return{'.rl-game .modal':M?w:'','.rl-game .rlk-grid':w,'.rl-game .rl-ggrid':w+JSON.stringify(R.gf),'.rl-game .rl-gdet':w+R.gsel}};
{const draw=render;let was={};render=function(){const at=Object.keys(was).map(q=>[q,document.querySelector(q)]).filter(x=>x[1]&&x[1].scrollTop).map(([q,e])=>[q,e.scrollTop]),r=draw.apply(this,arguments),now=rlKeepKeys();
  for(const[q,y]of at)if(now[q]&&now[q]===was[q]){const e=document.querySelector(q);if(e)e.scrollTop=y}was=now;return r}}

/* ---------- keys ---------- */
// true when the key did something. Also called by the world's own page, which has the keyboard while the student walks.
function rlMenuKey(code){
  if(ui.mode!=='student'||ui.sTab!=='realm'||!document.getElementById('rl-hud')||RLSC.on)return false;const R=rlUI();
  if(R.modal){if(code!=='Escape')return false;R.modal=null;render();return true}
  if(document.querySelector('.modal'))return false;
  if(code==='Escape'){if(R.hero&&R.v==='heroes'){R.hero=null;render()}else if(rlMenuOn())rlMenuClose();else rlMenuOpen('menu');return true}
  const id=Object.keys(RL_MENUS).find(k=>RL_MENUS[k].k===code&&rlMenuMay(k));if(!id)return false;
  if(R.v===id)rlMenuClose();else rlMenuOpen(id);return true}
addEventListener('keydown',e=>{const t=e.target;if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;if(rlMenuKey(e.code))e.preventDefault()});

Object.assign(REALM_TCHANGE,{rlVolume(el){const v=+el.value;rlSoundSet({on:v>0,v:v||RLSO.v});render()},
  // moving the music up while everything is muted turns the sound back on
  rlMusicVol(el){const m=+el.value;rlSoundSet({m,...m&&!RLSO.on&&{on:true}});render()},
  rlVoiceVol(el){const s=+el.value;rlSoundSet({s,...s&&!RLSO.on&&{on:true}});render()}});
Object.assign(REALM_ACTIONS,{
  // move the map over a place and pick it
  rlMapShow(d){if(rlUI().v!=='map')rlMenuOpen('map');if(d.v.startsWith('roam:')){try{const m=RL3.f.contentWindow.__rl3.map,q=m.M.pins.get('boss');if(q){Object.assign(m.M,{x:q.x,z:q.z});m.bound()}}catch(e){}return}try{const m=RL3.f.contentWindow.__rl3.map,n=RL_N[d.v],[x,z]=RL3.f.contentWindow.__rl3.W2(n.x,n.y);Object.assign(m.M,{x,z});m.select(d.v);m.bound()}catch(e){}rlMapPick(d.v)},
  rlMenu(d){rlMenuOpen(d.v)},
  rlSound(){rlSoundSet(RLSO.on&&RLSO.v>0?{on:false}:{on:true,v:RLSO.v||50});
    // in a battle only the button changes: drawing the page again would build every fighter again
    if(rlUI().b){const x=document.querySelector('.rlb-top [data-a="rlSound"]');if(x){x.outerHTML=rlSoundBtn();document.querySelector('.rlb-top [data-a="rlSound"]').focus()}if(rlSoundNow()===0&&RLBS.S)RLBS.S.volume(0)}else render()},
  rlMenuX(){rlMenuClose()},
  rlLeave(){rlUI().v='world';ui.sTab='card';render()}
});

(function(){const st=document.createElement('style');st.textContent=`
/* the world's frame hangs on the page itself, under #app (z-index 1). While it shows, the rest of the site steps aside. */
.rl3d-wrap{position:fixed;inset:0;z-index:0}
body:has(#rl-hud){overflow:hidden}body:has(#rl-hud) #app{visibility:hidden}.rl-no3d,.rlm-hud,.rlm,.rlm-note,.rl-game>.scrim{visibility:visible}
.rlm-hud{position:fixed;inset:0;z-index:44;pointer-events:none}.rlm-hud.off{display:none}.rlm-hud button,.rlm-hud .rl-pill,.rlm-track{pointer-events:auto}
.rlm-tl,.rlm-tr{position:absolute;top:10px;display:flex;gap:8px;align-items:center}.rlm-tl{left:12px}.rlm-tr{right:12px}
.rlm-b{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:40px;height:40px;padding:0 9px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(18,16,30,.86);color:#fff;font:700 14px/1 var(--body,system-ui,sans-serif);cursor:pointer}
.rl-noline{display:none;align-items:center;gap:6px;box-sizing:border-box;height:32px;padding:0 10px;border-radius:999px;background:#8f1d2c;color:#fff;font-size:13px;white-space:nowrap}.noline .rl-noline{display:inline-flex}.rl-noline .rlm-i{width:18px;height:18px;flex:none}
@media(max-width:1000px){.rl-noline{width:32px;padding:0;justify-content:center;flex:none}.rl-noline b{display:none}}
.rlb-top .rl-noline{width:32px;padding:0;justify-content:center;flex:none}.rlb-top .rl-noline b{display:none}
body:has(.rlb) .toast:not(:has(button)){top:64px;bottom:auto;pointer-events:none}@media(max-width:700px) and (orientation:portrait){body:has(.rlb) .toast:not(:has(button)){top:150px;left:12px;right:12px;max-width:none}}@media(max-height:500px){body:has(.rlb) .toast:not(:has(button)){top:48px;right:12px;font-size:13px;padding:7px 12px}}
.rlb-top .rlm-b{min-width:34px;height:30px;padding:0 6px;border-radius:9px}
.rlm-b:hover,.rlm-tile:hover{border-color:#ffd23f}.rlm-b:focus-visible,.rlm-tile:focus-visible,.rlm-face:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.rlm-i{width:21px;height:21px;flex:none}
.rlm kbd,.rlm-hud kbd{font:700 11px/1 system-ui,sans-serif;color:#cfc6e6;border:1px solid rgba(255,255,255,.22);border-radius:5px;padding:3px 5px;background:rgba(255,255,255,.06)}
.rlm-dot{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;background:#ff5a4f;border:2px solid #12101e;box-sizing:border-box}
.rlm-hud .rl-pill{background:rgba(18,16,30,.86);height:40px;box-sizing:border-box}
.rlm-track{position:absolute;right:12px;top:60px;max-width:min(270px,60vw)}@media(max-height:460px){body.rl-clue .rlm-track{visibility:hidden}}
.rlm-team{position:absolute;left:12px;bottom:12px;display:flex;gap:8px}
.rlm-face{position:relative;width:54px;padding:0;border:0;background:none;color:#fff;cursor:pointer}.rlm-face .rl-pframe{border-radius:12px}.rlm-face:hover .rl-pframe{filter:brightness(1.15)}
.rlm-face .num{position:absolute;right:-3px;bottom:-3px;min-width:18px;padding:3px 4px;border-radius:7px;background:#12101e;font:800 12px/1 system-ui,sans-serif;text-align:center;box-sizing:border-box}
.rl3d-panel{top:60px;max-height:calc(100% - 72px)}
.rlm{position:fixed;inset:0;z-index:45;display:grid;place-items:center;padding:20px;box-sizing:border-box}
.rlm-back{position:absolute;inset:0;background:rgba(8,6,16,.62)}
/* no blur over the world: it goes on behind the window, so it would be worked out again for every picture */
:where(.rl-game)>.scrim{background:rgba(8,6,16,.74);-webkit-backdrop-filter:none;backdrop-filter:none}
.rlm-win{position:relative;width:min(1180px,100%);max-height:100%;display:flex;flex-direction:column;background:rgba(18,16,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:14px;box-shadow:0 30px 80px -20px #000;outline:none;overflow:hidden}
.rlm-win:not(.m-menu){height:100%}.rlm-win.m-menu{width:min(900px,100%)}
.rlm.side{pointer-events:none;place-items:start end;padding-top:60px}.rlm.side .rlm-win{pointer-events:auto;width:min(360px,100%);height:auto}
.rlm-h{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.1);flex:none}.rlm-h h2{display:flex;align-items:center;gap:10px;font-size:26px;margin:0;margin-right:auto}.rlm-h .rl-res{flex-wrap:nowrap}
.rlm-body{overflow:auto;overscroll-behavior:contain;padding:18px;display:flex;flex-direction:column;gap:14px;min-height:0;flex:1}
.rlm.own{display:block;padding:0;pointer-events:none}.rlm.own header{position:absolute;left:12px;top:10px;display:flex;gap:8px;align-items:center;pointer-events:auto}.rlm.own h2{display:flex;align-items:center;gap:9px;height:40px;margin:0;padding:0 14px;font-size:22px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(18,16,30,.86);box-sizing:border-box}
.rlm-place{position:absolute;right:14px;top:10px;width:min(300px,calc(100% - 28px));box-sizing:border-box;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(18,16,30,.92);display:flex;flex-direction:column;gap:8px;pointer-events:auto}.rlm-place p,.rlm-place h3{margin:0}.rlm-place .btn{align-self:flex-start}
.rl-no3d{position:fixed;inset:0;z-index:43;display:grid;place-content:center;gap:10px;padding:80px 24px;text-align:center;background:#0d1a2a}.rl-no3d p{max-width:460px;margin:0 auto}
.rlm-who{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.rlm-av{width:58px;height:58px;border-radius:14px;overflow:hidden;background:#2a2338;flex:none}.rlm-av svg{width:100%;height:auto;display:block}.rlm-name{display:flex;flex-direction:column;margin-right:auto}.rlm-name b{font-size:20px}.rlm-faces{display:flex;gap:10px}
.rlm-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.rlm-tile{position:relative;display:flex;flex-direction:column;gap:12px;align-items:flex-start;text-align:left;min-height:118px;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,#2c2640,#1e1a2c);color:#fff;font:inherit;cursor:pointer}
.rlm-tile .rlm-i{width:32px;height:32px;color:#ffd23f}.rlm-tile>span{display:flex;flex-direction:column;gap:3px}.rlm-tile b{font-size:19px}.rlm-tile .muted{font-size:14px;line-height:1.3}.rlm-tile kbd{position:absolute;right:12px;top:12px}
.rlm-snd{display:flex;align-items:center;gap:10px;font-weight:700}.rlm-snd input{flex:1 1 60px;min-width:44px;max-width:120px;width:0;accent-color:#ffd23f}
.rlm-foot{margin-top:4px;display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}.rlm-snd{flex:1 1 0}.rlm-foot .btn.pri{margin-left:auto}
.rlm-note{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:46;max-width:min(560px,90vw);padding:10px 16px;border-radius:12px;background:#17352c;border:1px solid #38d39f;color:#fff;font-weight:700;box-shadow:0 10px 30px -8px #000;pointer-events:none;animation:rlmNote 5s forwards!important}@keyframes rlmNote{0%{opacity:0}6%,88%{opacity:1}100%{opacity:0;visibility:hidden}}
@media(pointer:coarse){.rlm-hud kbd,.rlm kbd,.rlm-team{display:none}}
@media(max-width:700px){.rlm{padding:0}.rlm-win,.rlm-win.m-menu{width:100%;height:100%;border-radius:0;border:0}.rlm-tiles{grid-template-columns:1fr 1fr}.rlm-h .rl-res,.rlm-main b,.rlm-hud kbd{display:none}.rlm-tl{gap:6px;left:8px}.rlm-tr{gap:6px;right:8px;top:58px;flex-direction:column}.rlm-tr.place{display:none}.rlm-hud .rl-res{flex-wrap:nowrap;gap:5px}.rlm-hud .rl-pill{padding:0 8px;font-size:13px;gap:4px}.rlm-hud .rl-pill .muted{display:none}.rlm-body{padding:14px 12px}.rlm-track{top:242px;right:8px;display:flex;flex-direction:column;align-items:flex-end}.rlm-tr:has(>:nth-child(5))~.rlm-track{top:288px}.rlm-team{display:none}.rlm-place{right:10px;left:10px;top:auto;bottom:10px;width:auto}}
/* upright: the place's card under the goal box, and over a roaming boss's bar */
@media(max-width:700px) and (min-height:481px){.rl3d-panel.rl3d-panel{--t:calc(var(--rbtop,150px) + 2px);top:var(--t);max-height:min(400px,calc(572px - var(--t)),calc(100% - var(--t) - 12px))}body .rl-npanel>.btn.pri:last-child{position:sticky;bottom:0;z-index:1;flex:none;box-shadow:0 12px 0 4px #191622,0 0 0 4px #191622}}
/* phones: what a win pays stands side by side. Below each other, a boss's rewards were hidden behind the Fight button */
@media(max-width:700px),(max-height:480px){body .rl-npanel .rl-foes+h4+.rl-lns{grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}body .rl-npanel .rl-foes+h4+.rl-lns>*{display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr);align-content:center;gap:1px 0;padding:3px 3px}.rl-foes+h4+.rl-lns>*>:first-child{grid-column:2}.rl-foes+h4+.rl-lns>*>b{grid-column:3;padding-left:6px}.rl-foes+h4+.rl-lns>*>span:not(.rl-mi){grid-area:2/1/3/5;text-align:center;font-size:12px;line-height:1.1}}
@media(max-height:480px){body .rl-npanel:has(.rl-foes+h4+.rl-lns){gap:5px}body .rl-npanel:has(.rl-foes+h4+.rl-lns) h3{font-size:18px}body .rl-npanel:has(.rl-foes+h4+.rl-lns) .rl-foe{flex-basis:50px;width:50px}body .rl-npanel .rl-foes+h4+.rl-lns>*{padding:3px 2px;row-gap:0}.rl-foes+h4+.rl-lns>*>span:not(.rl-mi){font-size:12px}}
/* held sideways: left of Jump and of the buttons */
@media(max-height:480px) and (max-width:700px),(max-height:480px) and (pointer:coarse){.rlm-hud .rlm-tr~.rlm-track{top:60px;right:192px;display:flex;flex-direction:row;align-items:flex-start;gap:4px;max-width:none}body.rl-bossnear .rlm-hud .rlm-tr~.rlm-track{top:130px;right:210px}.rlm-track .rlt-food .rl-mi{width:24px;height:24px}.rlm-track .rlt-food span{font-size:12px}.rlm-track .rlt.rlt{width:auto;margin:0;padding:6px 9px}.rlm-track :is(.rlt-n,.rlt-h b,.rlt-h .rl-gtile,.rlt-f){display:none}.rlm-track .rlt-l{grid-template-columns:22px auto;gap:6px}.rlm-track .rlt-h{justify-content:flex-end;margin:0}.rlm-track .rlt-go{font-size:12px;max-width:120px}}
@media(max-height:500px){.rlm{padding:6px}.rlm-h{padding:6px 10px}.rlm-h h2{font-size:20px}.rlm-tiles{grid-template-columns:repeat(3,1fr)}.rlm-tile{min-height:0;padding:10px;flex-direction:row;align-items:center}.rlm-body{padding:10px;gap:10px}.rlm-win.m-menu{height:auto}.rlm .rl-team{grid-template-columns:repeat(4,minmax(0,120px))}}
/* A phone held sideways, for every window of the Realm: small headings, no empty edges, and the button that matters stays in sight.
   "body" in front, because the windows' own styles may come later. */
@media(max-height:500px) and (min-width:560px){
body .rlm-place{left:auto;right:10px;top:10px;bottom:auto;width:min(300px,44vw);max-height:calc(100% - 20px);overflow-y:auto;padding:10px 14px;gap:6px}
body .rlm-b,body .rlm-h .rl-pill{height:36px;min-width:36px}body .rlm-h{padding:4px 10px}
body .rlm-tiles{grid-template-columns:repeat(4,1fr);gap:8px}body .rlm-tile{padding:8px 10px;gap:8px;min-height:62px}body .rlm-tile .rlm-i{width:24px;height:24px}body .rlm-tile b{font-size:16px}body .rlm-tile .muted{font-size:12.5px;line-height:1.2}
body .rlm-av{width:44px;height:44px}body .rlm-who .rlm-face{width:44px}body .rlm-foot .btn{padding:9px 14px}body .rlm-foot,body .rlm-snd{gap:7px}body .rlm-snd input{width:clamp(38px,7vw,56px)}body .rlm-snd span{font-size:14px}@media(max-width:760px){body .rlm-foot .btn{padding:9px 8px}body .rlm-foot,body .rlm-snd{gap:5px}}body .rl-hname{font-size:26px}body .rl-hd .big{font-size:30px}
body .rl-game .rl-sec h2{font-size:22px}
body .rl-game>.scrim{padding:6px}body .rl-game>.scrim>.modal{padding:10px 14px;gap:9px;max-height:100%}body .rl-game>.scrim .pill{min-height:32px;padding:4px 11px}
/* a champion: the picture stays at the left, everything about them scrolls at the right */
body .rl-hd{grid-template:none;grid-template-columns:190px minmax(0,1fr);gap:10px 14px}body .rl-hd-art{grid-column:1;grid-row:1/5;width:190px;margin:0;position:sticky;top:0}body .rl-hd-art .showcase{padding:0;min-height:0}body .rl-hd-main{display:contents}body .rl-hd-main>*,body .rl-gpanel{grid-column:2;width:auto;max-width:none;margin:0;order:0}body .rl-gpanel{grid-row:2}body .rl-hd-main>:first-child{grid-row:1}
/* the way back stands over the picture and stays too, so that the card begins at the top */
body .rl-sec:has(>[data-a="rlHeroBack"]):has(+.rl-hd){position:sticky;top:0;z-index:2;width:190px;height:38px;margin-bottom:-48px}body .rl-sec:has(>[data-a="rlHeroBack"])+.rl-hd>.rl-hd-art{margin-top:46px;top:46px}
/* the tome and team buttons above the stages, and all twelve places for gear in two rows */
body .rl-hd-main>:first-child>.cr-evo{order:1}body .rl-hd-main>:first-child{gap:8px;padding:10px 14px}body .rl-hd-main>:first-child>:first-child{flex-wrap:nowrap;align-items:flex-start}body .rl-hd-main>:first-child .btn{padding:9px 12px}body .rl-gpanel{padding:10px 14px;gap:6px}body .rl-gpanel .rl-gplaces{grid-template-columns:repeat(6,minmax(0,64px));justify-content:space-between;gap:6px}body .rl-gpanel .rl-gst{font-size:8px;top:3px}body .rl-gpanel .rl-glv{font-size:11px;right:4px;bottom:3px}body .rl-gpanel .rl-gplus{width:16px;height:16px;line-height:13px;font-size:13px;right:3px;bottom:3px}
/* the workbench: pieces, plate and stats beside each other */
body .rl-bhead:has(.rl-btabs) h3{display:none}body .rl-bhead{flex-wrap:nowrap}body .rl-bregs{flex:none}body .rl-bhead .rl-btabs{min-width:0}body .rl-bhead .rl-btabs,body .rl-bregs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:2px}body :is(.rl-btabs,.rl-bregs) .pill{flex:none;padding:3px 9px;font-size:13px}body .rl-bhead>.btn{flex:none}body .rl-raise{grid-template-columns:minmax(0,1fr) minmax(250px,42%)}body .rl-cook{grid-template-columns:repeat(2,minmax(0,1fr))}body .rlk-make{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
body .rl-sim{grid-template-columns:150px minmax(0,1fr) 200px;gap:12px}body .rl-go{position:sticky;bottom:0;z-index:2;background:#14111f;box-shadow:0 10px 0 1px #14111f}body .rl-bpieces{grid-template-columns:1fr 1fr;gap:5px}body .rl-sim .rl-bpiece{padding:4px 2px;font-size:11px}body .rl-sim .rl-btile{width:40px}body .rl-plate{height:156px;min-height:0}body .rl-stage{gap:5px}body .rl-stage h3{font-size:18px}body .rl-stage:has(.rl-main)>h3,body .rl-stage>.rl-main>.muted{display:none}body .rl-stage>.rl-main{display:flex;flex-wrap:nowrap;justify-content:safe center;gap:5px;width:100%;overflow-x:auto;scrollbar-width:none;padding:1px}body .rl-stage>.rl-main .pill{flex:none;padding:3px 9px;font-size:13px}body .rl-from{min-height:28px}body .good~.rl-sim .rl-stage>h3{display:none}body .good~.rl-sim .rl-plate{height:146px}body .rl-stage:has(.rl-main) .rl-plate{height:132px}body .rl-stage:has(.rl-main) .rl-sock>i{width:32px;height:32px;background:radial-gradient(circle,#1d182a 0 12px,transparent 13px),conic-gradient(var(--sc) calc(var(--f)*360deg),rgba(255,255,255,.14) 0)}body .rl-stage:has(.rl-main) .rl-sock .rl-mi{width:24px;height:24px}body .rl-from .btn{padding:6px 10px;font-size:11.5px;letter-spacing:0;white-space:nowrap}body .rl-tw{gap:5px}body .rl-tb{width:44px;font-size:12px}body .rl-tb .rl-pframe{width:38px}body .rl-sock{width:78px;font-size:12px;line-height:1.1;gap:0}body .rl-sock>i{width:42px;height:42px;background:radial-gradient(circle,#1d182a 0 16px,transparent 17px),conic-gradient(var(--sc) calc(var(--f)*360deg),rgba(255,255,255,.14) 0)}body .rl-sock.s0,body .rl-sock.s1{top:4px}body .rl-sock.s2,body .rl-sock.s3{bottom:4px}
/* the question after crafting or cooking: all four answers in sight. An open whiteboard stands beside them */
body .rl-made:has(>.choices){gap:5px;padding:0}body .rl-made:has(>.choices) :is(p,.q){margin:0}body .rl-made:has(>.choices) .q{font-size:22px;line-height:1.2;padding:6px 14px}body .rl-made>.choices{gap:7px}body .rl-made>.choices .choice{padding:5px 10px;min-height:44px;font-size:20px}body .rl-made:has(>rl-pad.open){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);column-gap:14px;align-content:center}body .rl-made:has(>rl-pad.open)>:not(rl-pad){grid-column:1}body .rl-made>rl-pad.open{grid-area:1/2/span 4/3;--ph:clamp(150px,calc(100vh - 190px),220px)}body .rl-made:has(>rl-pad.open) .q{font-size:18px}body .rl-made:has(>rl-pad.open)>.choices .choice{font-size:17px;padding:4px}
/* the card at the right: its main button stays at the lower edge, and a camp's whole text fits above it */
body .rl-npanel{padding:10px 14px;gap:6px}body .rl-npanel h3{font-size:20px;line-height:1.1}body .rl-npanel .rl-foe{flex-basis:56px;width:56px}body .rl-npanel .rl-foe b{font-size:11px}body .rl-npanel .rl-lns>*{min-height:28px;padding:3px 10px 4px}body .rl-npanel p{line-height:1.3}body .rl-npanel>.btn.pri:last-child{position:sticky;bottom:0;z-index:1;flex:none;box-shadow:0 8px 0 4px #191622,0 0 0 4px #191622}
/* a piece of gear: the list at the left, the upgrade at the right */
body .rl-game .rl-gwrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(270px,44%);gap:10px}body .rl-game .rl-gwrap .rl-gdet{padding:10px 12px;gap:5px;margin:0}body .rl-game .rl-gwrap .rl-gdet h3{font-size:18px}body .rl-gdet .rl-sub{padding:2px 0;margin:0}body .rl-gdet .rl-main{margin:0}
/* the list and the picked piece each scroll by themselves, so the title, Close, Upgrade and Equip stay in sight. In the bag the pages and filters stand over the list */
body .modal.rl-gmodal{height:100%;overflow:hidden}body .modal.rl-gmodal{gap:7px;padding:8px 14px}body .rl-gmodal>.row{flex:none}body .rl-gmodal>.row .btn{padding:7px 13px}body .rl-gmodal>.rl-gwrap{flex:1;min-height:0;grid-template-rows:minmax(0,1fr);align-items:stretch}body .rl-gwrap .rl-ggrid{max-height:none;align-content:start;grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
body .rlb-tabs{gap:5px}body .rlb-tabs .pill{padding:6px 9px;font-size:13px}
body .rlm-body:has(>.rl-gwrap){display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);gap:7px 10px;overflow:hidden}body .rlm-body:has(>.rl-gwrap>.rl-gdet){grid-template-columns:minmax(0,1fr) minmax(270px,44%)}body .rl-game .rlm-body>.rl-gwrap{display:contents}body .rlm-body>.rl-gf{display:grid;grid-template-columns:1fr 1fr 1fr 1.3fr;gap:5px;margin:0}body .rl-gf select{min-width:0;width:100%;padding:6px 5px;font-size:13px}body .rlm-body>.rl-gwrap>.rl-gdet{grid-column:2;grid-row:1/4}
body .rl-gwrap>.rl-gdet{display:grid;grid-template-columns:1fr 1fr;align-content:start;overflow:auto;overscroll-behavior:contain;gap:4px 12px}body .rl-gwrap>.rl-gdet>*{grid-column:1/-1;margin:0}body .rl-gwrap>.rl-gdet>.rl-sub{grid-column:auto;font-size:14px}body .rl-gdet>.rl-for{display:none}body .rl-game .rl-gwrap>.rl-gdet{padding:8px 12px;scroll-padding-top:44px}body .rl-gdet>.row:first-child{font-size:12px;line-height:1.1}body .rl-game .rl-gwrap .rl-gdet h3{font-size:16px;line-height:1.1}body .rl-gwrap>.rl-gdet>.rl-sub{padding:0}body .rl-gdet>.rl-main{font-size:15px;line-height:1.2}body .rl-gdet .rl-sub{line-height:1.2}body .rl-gwrap>.rl-gdet>:is(.row:first-child,h3){grid-column:1}body .rl-gwrap>.rl-gdet>.row:not(:first-child){grid-column:2;grid-row:1/3;position:sticky;top:0;z-index:1;align-self:start}body .rl-gdet>.row:not(:first-child) .btn{flex:1;padding:7px 6px;min-height:36px;font-size:12px;line-height:1.15}
body .rl-up{padding:6px 10px;gap:3px;font-size:14px}body .rl-uphead{font-size:16px}body .rl-upbar{display:none}body .rl-uprow{line-height:1.2}body .rl-upgos{margin-top:2px}body .rl-upgo{flex-flow:row wrap;justify-content:center;gap:0 8px;padding:7px 6px;min-height:40px}body .rl-upgo:not(:only-child) small{flex-basis:100%}body .rl-upcost{flex-wrap:nowrap}@media(max-width:760px){body .rl-game .rl-gwrap .rl-gdet h3{font-size:14.5px}body .rl-up{padding:5px 8px}body .rl-upgo{padding:5px 3px;font-size:12px}body .rl-upgo:not(:only-child) .rl-mi{width:16px;height:16px}}
/* raising, re-rolling and spare gear: the tabs, Close and the picked piece stay while the list moves */
body .rl-bmodal:has(.rl-raise) .rl-bhead{position:sticky;top:-10px;z-index:3;margin:-10px -14px 0;padding:10px 14px 6px;background:#12101e}body .rl-raise>.rl-bdet{position:sticky;top:44px;max-height:calc(100vh - 72px);box-sizing:border-box;overflow:auto;padding:10px 14px;gap:7px}body .rl-raise .rl-bdet p{margin:0;line-height:1.25}body .rl-raise .rl-bdet h3{font-size:18px;line-height:1.15}body .rl-raise .rl-lns>*{min-height:30px;padding:3px 10px 5px}body .rl-raise>.rl-bdet>.btn.pri{flex:none}
/* Protection: what it needs at the right, the button under the stone */
body .rl-stone{width:min(720px,100%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 18px;align-items:start}body .rl-stone .rl-lns{grid-column:2;grid-row:1/4}body .rl-stone>:not(.rl-lns){grid-column:1;margin:0}body .rl-stoneh .rl-mi{width:72px;height:72px}
/* who wears it: every champion in one row, so that a whole team shows */
body .modal.rl-wmodal{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-auto-rows:auto;align-content:start;gap:6px 10px;padding:10px 14px;overflow:hidden;height:100%}body .rl-wmodal>*{grid-column:1/-1}body .rl-wmodal:has(>.row)>.rl-whead{grid-column:1}body .rl-wmodal>.row{grid-column:2;grid-row:1;align-self:start}body .rl-wmodal>.rl-pips{grid-column:1}body .rl-wmodal>.rl-pips+.rl-wq{grid-column:2;align-self:center}body .rl-wmodal>.rl-wlist{max-height:none;min-height:0}body .rl-wmodal:has(>.rl-wlist){grid-template-rows:auto auto minmax(0,1fr)}
body .rl-whead{gap:12px;align-items:center}body .rl-wtile{width:54px}body .rl-whead :is(p,h3){margin:0;line-height:1.2}body .rl-whead h3{font-size:19px}body .rl-whead>.btn{order:0;position:static}
body .rl-wmodal>.row .btn{flex:1;padding:9px 13px;font-size:12px}body .rl-wmodal>.rl-pips{gap:2px 10px;font-size:14px}body .rl-wmodal .rl-pipr i{width:18px}body .rl-wlist{gap:5px}body .rl-wrow{grid-template-columns:44px 108px minmax(0,1fr) 196px;gap:10px;padding:4px 10px}body .rl-wname .muted{font-size:13px}body .rl-wname b{line-height:1.15;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}body .rl-wrow .rl-pframe{width:44px}body .rl-wgear{grid-column:auto;grid-row:auto;flex-direction:row;gap:4px}body .rl-wgear>div{flex:1;gap:4px;grid-template-columns:repeat(6,minmax(0,1fr))}body .rl-wt .rl-gst{display:none}body .rl-wt .rl-glv{font-size:9px;right:2px;bottom:1px}body .rl-wt .rl-gplus{width:11px;height:11px;line-height:8px;font-size:9px;right:1px;bottom:1px;border-width:1px}body .rl-wt.here{border-radius:8px}
body .rl-wact{display:grid;grid-template-columns:minmax(0,1fr) 78px;gap:0 8px;font-size:12.5px;white-space:nowrap}body .rl-wact .btn{grid-column:2;grid-row:1/3;padding:9px 6px}@media(max-width:760px){body .rl-wrow{grid-template-columns:44px 92px minmax(0,1fr) 184px;gap:8px}body .rl-wgear{flex-direction:column}body .rl-wgear>div{grid-template-columns:repeat(6,minmax(0,28px))}}
body #rl-mate .m-note{display:none}body #rl-mate .m-note+.m-fight{margin-top:6px}
body .rlk-grid{height:calc(100vh - 80px)}body .rlk-set{gap:4px;padding-top:8px;padding-bottom:8px}body .rlk-set .rl-mi{width:36px;height:36px}
body .rlo{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}body .rlo-w{height:78px}body .rlo-w svg,body .rlo-w img{height:76px}body .rlo-t{padding:4px 0}
body .rlb-g{grid-template-columns:140px repeat(4,minmax(0,1fr))}body .rlb-g .rlb-h{display:inline}body .rlb-g .rlb-r{grid-column:auto;margin:0}body .rlb-c>span{font-size:12px}body .rlb-cell>:not(:only-child){flex-direction:column;gap:0;padding:3px 2px;text-align:center}body .rlb-cell>:not(:only-child)>span{align-items:center;font-size:11px}body .rlb-cell>:not(:only-child) b{font-size:15px}}
/* the smallest phones held sideways: the card's lines closer still */
@media(max-height:380px) and (min-width:560px){body .rl-npanel{padding:8px 14px;gap:4px}body .rl-npanel .rl-ntype{align-self:flex-start}body .rl-npanel .row+h3{margin-top:-10px;padding-right:44px}body .rl-npanel:has(.rl-foes+h4+.rl-lns) h3{font-size:16px}body .rl-npanel .rl-foe{flex-basis:52px;width:52px}body .rl-npanel .rl-foe b{font-size:10px}}
/* A champion's page on a phone or tablet held upright: the picture beside the name, all twelve places for gear in two rows, the stats side by side */
@media(max-width:900px) and (min-height:501px){
body .rl-hd{gap:14px}body .rl-hd>.rl-hd-art{grid-area:1/1;z-index:1;width:104px;margin:14px 0 0 14px;justify-self:start;pointer-events:none}body .rl-hd-art .showcase{padding:0;background:none}body .rl-hd-art .showcase::after{display:none}body .rl-hd-art .rl-pframe.big{border-width:2px}
body .rl-hd-main>:first-child{grid-area:1/1;padding:14px;gap:12px}body .rl-hd-main>:first-child>:is(:first-child,:nth-child(2)){margin-left:118px}body .rl-hd-main>:first-child>:first-child{display:grid;gap:2px}body .rl-hname{font-size:27px;line-height:1.05}body .rl-hname+p{font-size:14px;letter-spacing:-.01em}body .rl-hd .big{font-size:24px;line-height:1}body .rl-hd-main>:first-child>:first-child>:last-child{display:flex;gap:7px;align-items:baseline}
body .rl-hd-main>:first-child>.cr-evo{order:1}body .rl-hd-main>:first-child>.row:nth-last-child(1){gap:8px}body .rl-hd-main>:first-child>.row:nth-last-child(1)>.btn{flex:1 1 auto;padding:11px 10px;min-height:44px}
body .cr-evo{flex-wrap:nowrap;justify-content:space-between}body .cr-evo .cr-evs{flex:1 1 0;width:auto;min-width:0}body .cr-evo .cr-evs .rl-pframe{width:72px}body .cr-evo .arr{margin-top:28px}
body .rl-hd>.rl-gpanel{max-width:none;padding:12px 14px;gap:8px}body .rl-gpanel .rl-gplaces{grid-template-columns:repeat(6,minmax(0,84px));justify-content:space-between;gap:6px}body .rl-gpanel .rl-gst{font-size:8px;letter-spacing:0;top:3px}body .rl-gpanel .rl-glv{font-size:11px;right:3px;bottom:3px}body .rl-gpanel .rl-gplus{width:15px;height:15px;line-height:12px;font-size:12px;right:2px;bottom:2px}body .rl-gpanel .rl-gtot{margin:0}
body .rl-hd-main>.panel:not(:first-child){padding:12px 14px}body .rl-skt{gap:4px}body .rl-skt button{padding:4px 5px;gap:3px}body .spread:has(>.rl-skt){gap:6px;align-items:center}@media(max-width:380px){body .rl-hd>.rl-hd-art{width:88px}body .rl-hd-main>:first-child>:is(:first-child,:nth-child(2)){margin-left:102px}}}
/* and on every phone: the stats in two columns, buttons large enough for a finger */
@media(max-width:900px) and (min-height:501px),(max-height:500px) and (min-width:560px){
body .rl-gpanel .rl-stats{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:22px}body .rl-gpanel .rl-srow{grid-template-columns:minmax(0,1fr) auto minmax(34px,auto);gap:6px}
body .rl-sec>[data-a="rlHeroBack"],body .rl-gpanel [data-a="rlBest"]{min-height:38px}body .rl-sktl .btn{min-height:34px}body .rl-gpanel>.spread{margin:0}}
/* A Chromebook: a wide screen with little height, less still under the browser's own bars. The same windows, closer together, so that what matters shows without scrolling. */
@media(min-width:1000px) and (min-height:501px) and (max-height:800px){
body .rl-game .rl-sec h2{font-size:26px}body .rl-sec .spread>div{display:flex;align-items:baseline;gap:14px}body .rl-team{grid-template-columns:repeat(4,132px)}
/* a champion: a smaller picture, so that the gear is in sight */
body .rl-hd{gap:14px 20px;grid-template-columns:340px minmax(0,1fr)}body .rl-hd-art .showcase{padding:0}body .rl-hd-art .showcase::after{display:none}body .rl-hd-art .rl-pframe.big{width:196px;margin:0 auto}body .rl-gpanel{padding:12px 14px;gap:8px}body .rl-gpanel .rl-gplaces{grid-template-columns:repeat(6,1fr);gap:5px}body .rl-gpanel .rl-gst{font-size:7px;top:2px}body .rl-gpanel .rl-glv{font-size:10px;right:3px;bottom:2px}body .rl-gpanel .rl-gplus{width:15px;height:15px;line-height:12px;font-size:12px;right:2px;bottom:2px}body .rl-hname{font-size:34px}
/* gear: bonus stats beside each other, the list as long as the window */
body .rl-gwrap{grid-template-columns:minmax(0,1fr) 340px}body .rl-gdet{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;padding:12px 14px}body .rl-gdet>*{grid-column:1/-1}body .rl-gdet>.rl-sub{grid-column:auto;margin:0}body .rl-gdet>.rl-main{margin:0;font-size:18px}body .rl-gdet>.rl-for{display:none}body .rlm-body .rl-ggrid{max-height:calc(100vh - 256px)}
/* the workbench: one row for the main stat, and the buttons stay in sight */
body .rl-stage>.rl-main{flex-wrap:nowrap;gap:6px;font-size:14px}body .rl-stage>.rl-main .muted{white-space:nowrap}body .rl-stage>.rl-main .pill{flex:none;padding:4px 10px;font-size:14px}
body .rl-npanel{padding:12px 14px;gap:8px}body .rl-npanel>.btn.pri:last-child{position:sticky;bottom:0;z-index:1;flex:none;box-shadow:0 8px 0 4px #191622,0 0 0 4px #191622}
body .rlb-info{min-height:0}body .rlb-info>div{flex-direction:row;gap:12px;align-items:baseline}body .rlb-g{gap:5px 8px}body .rlb-c{min-height:46px;padding:3px 10px}}
@media(min-width:1000px) and (min-height:501px) and (max-height:700px){
body .rlm{padding:12px}body .rlm-h{padding:8px 14px}body .rlm-body{padding-top:12px}body .rl-stage:has(.rl-main) .rl-plate{height:210px;min-height:0}body .rl-stage:has(.rl-main) .rl-sock>i{width:48px;height:48px;background:radial-gradient(circle,#1d182a 0 18px,transparent 19px),conic-gradient(var(--sc) calc(var(--f)*360deg),rgba(255,255,255,.14) 0)}
body .rl-team{grid-template-columns:repeat(4,112px)}body .rl-hd-art .rl-pframe.big{width:150px}body .rl-gdet .rl-setb{gap:2px}body .rlb-c{min-height:40px}body .rlb-c .rl-mi{width:30px;height:30px}body .rlb-c>span{font-size:12px}body .rlb-c b{font-size:16px}}
`;document.head.appendChild(st)})();
