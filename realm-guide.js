"use strict";
/* ================================================================
   THE GUIDE: in a lesson, the one button to press next is lit, an arrow
   breathes beside it, and everything else is locked until it is pressed
   (Albert, Dec 23, 2026: "they HAVE to press the menu keys highlighted").
   The way through the menus is worked out from what is open right now, so
   it also carries on after the page was closed in the middle.

   A lesson is one entry of RL_GUIDES: a function that gives the next
   button, or null while nothing has to be locked:
     q  its selector      t  what to say      k  the key that presses it
     k2 {key: function}, other keys that do the same
     many  the selector is a group: any button in it may be pressed
   Nobody can get stuck: it only locks while the button is really there,
   can be pressed and is not covered, and it lets go for that step when
   six presses change nothing.
   Loaded after realm-meals.js, realm-lesson.js and realm-bag.js.
   ================================================================ */
const RLGD={on:null,el:null,key:'',n:0,off:'',held:false};
const RL_GUIDES=[rlGuideCall,rlGuideEdge,rlGuideCraft];

/* ---------- the ways through the menus ---------- */
// to a window of RL_MENUS: through the game menu, or by its own button where the world shows one
function rlGuideTo(id){const v=rlUI().v,M=RL_MENUS[id],K={[M.k]:()=>rlMenuOpen(id)};if(v===id)return null;
  if(v==='menu')return{q:`.rlm-tile[data-v="${id}"]`,t:'Open '+M.n,k:M.k};
  if(v!=='world')return{q:'.rlm-h [data-v="menu"],.rlm.own header [data-v="menu"]',t:'Back to the menu',k:'Escape',k2:K};
  return document.querySelector(`.rlm-tr [data-v="${id}"]`)?{q:`.rlm-tr [data-v="${id}"]`,t:'Open '+M.n,k:M.k}:{q:'.rlm-main',t:'Open the menu',k:'Escape',k2:K}}
// to a piece of gear in its champion's window. Not worn yet: in a place of the first champion where it fits
function rlGuidePiece(p,g){const R=rlUI(),M=R.modal,id=rlOwner(p,g.i)||p.team[0],slot=rlPlaceFor(p,id,g),to=rlGuideTo('heroes');
  if(to)return to;
  if(M&&(M.t!=='gear'||R.hero!==id||M.slot!==slot))return{q:'.modal [data-a="rlModalX"]',t:'Close this window',k:'Escape'};
  if(R.hero&&R.hero!==id)return{q:'[data-a="rlHeroBack"]',t:'Back to all champions',k:'Escape'};
  if(!R.hero)return{q:`#rlm-body [data-a="rlHero"][data-v="${id}"]`,t:'Pick '+RL_H[id].n};
  if(!M)return{q:`[data-a="rlGearSlot"][data-v="${slot}"]`,t:rlOwner(p,g.i)?'Tap this '+RL_SLOTS[g.s].n.toLowerCase():'Tap the place for your '+RL_SLOTS[g.s].n.toLowerCase()};
  return R.gsel===g.i?null:{q:`.modal [data-a="rlGSel"][data-v="${g.i}"]`,t:'Tap your '+RL_SLOTS[g.s].n.toLowerCase()}}

/* ---------- the lessons ---------- */
// Calling a champion: Summon, then the new one's window for the team and the tome, and out again
function rlGuideCall(p){const q=rlCallQ(p),R=rlUI();if(!q||RLPULL.el)return null;const k=rlCallStep(p,q);
  if(!k)return R.v==='world'?null:{q:'.rlm-h [data-a="rlMenuX"]',t:'Back to Odette',k:'Escape'};
  if(k==='call')return rlGuideTo('summon')||(document.querySelector('.sm-pay [aria-pressed=true]:not([data-v=stones])')?{q:'.sm-pay [data-v=stones]',t:'Pick white stones'}:{q:'#rlm-body [data-a="rlSummonStone"][data-n="1"]',t:'Call a champion'});
  const id=rlCallWho(p,q);
  if(R.modal&&R.modal.t==='room')return{q:'.rl-room',t:'Choose who makes room',many:true};
  return rlGuideTo('heroes')||(R.hero&&R.hero!==id?{q:'[data-a="rlHeroBack"]',t:'Back to all champions',k:'Escape'}:!R.hero?{q:`#rlm-body [data-a="rlHero"][data-v="${id}"]`,t:'Pick '+RL_H[id].n}
    :k==='team'?{q:`#rlm-body [data-a="rlTeamToggle"][data-v="${q.id}"]`,t:'Add to your team'}:{q:'#rlm-body [data-a="rlTome"]',t:'Use an Experience Tome'})}
// A Better Edge: to the piece, Upgrade, and out again when Bram has something to say
function rlGuideEdge(p){const q=rlEdgeQ(p),R=rlUI();if(!q||rlSt(p).follow!=='edge')return null;
  const u=q.u||0;
  if(u&&!q.a||u>=RL_EDGEUPS)return R.v==='world'?null:R.modal?{q:'.modal [data-a="rlModalX"]',t:'Close this window',k:'Escape'}:{q:'.rlm-h [data-a="rlMenuX"]',t:'Back to Bram',k:'Escape'};
  if(!rlEdgeStep(p).look)return null;
  const g=rlEdgePiece(p);return rlGuidePiece(p,g)||{q:'.modal [data-a="rlUp"]:not([data-safe])',t:u?`Upgrade: ${u} of ${RL_EDGEUPS} done`:'Press Upgrade'}}
// The Keeper's Workshop: which piece, Craft, who wears it, Cook, and eating the first meal. The way to the bench, the fire and the bushes is walked,
// so nothing is locked there. M.led: the student has picked from the lit group
function rlGuideCraft(p){const q=rlCraftQ(p),R=rlUI(),M=R.modal;if(!q||rlSt(p).follow!=='craft')return null;const k=rlCraftStep(p).k;
  if(M&&M.t==='craft'&&k==='craft'&&q.gift)return M.tab!=='craft'?{q:'[data-a="rlBenchTab"][data-v="craft"]',t:'Open Craft gear'}:M.reg!=='g'||M.set?{q:'[data-a="rlBenchReg"][data-v="g"]',t:'Pick Thornwood'}:M.led?{q:'[data-a="rlBenchGo"]',t:'Press Craft'}:{q:'.rl-bpieces',t:'Choose what to make',many:true};
  if(M&&M.t==='who'&&M.g===q.c)return q.worn?{q:'.modal [data-a="rlModalX"]',t:'Close this window',k:'Escape'}:{q:'.rl-wlist',t:'Choose who wears it',many:true};
  if(M&&M.t==='cook'&&k==='cook')return M.m!=='g'?{q:'[data-a="rlCookSel"][data-v="g"]',t:'Pick the berry pie'}:{q:'[data-a="rlCookGo"]',t:'Press Cook'};
  if(k==='wear'){if(M&&M.t!=='gear')return null;const g=p.gear.find(x=>x.i===q.c);return g&&!rlOwner(p,g.i)?rlGuidePiece(p,g)||{q:'.modal [data-a="rlEquipG"]',t:'Put it on'}:null}
  if(k==='eat'&&rlCanEat(p,'g')){if(M)return M.t==='served'?{q:'.modal [data-a="rlEat"]',t:'Eat it'}:null;
    return rlGuideTo('bag')||(R.btab!=='meals'?{q:'[data-a="rlBagTab"][data-v="meals"]',t:'Open Meals'}:{q:'#rlm-body [data-a="rlEat"][data-v="g"]',t:'Eat a berry pie'})}
  return null}

/* ---------- the lock ---------- */
const rlGuideKeyName=k=>k==='Escape'?'Esc':rlKeyName(k);
// may anything be locked now? Not in a talk, a fight, a race, at work, or while a piece is being made,
// nor beside a place's card. The place alone (node) says nothing: a village's square is a place too, but has no card
function rlGuideFree(){if(!rlSceneOk()||RLSC.on||RLSC.q.length&&!rlUI().modal||document.hidden||!document.getElementById('rl-hud'))return false;
  const F=rlForge();if(F&&F.on&&!rlUI().modal)return false;if(typeof RLCO!=='undefined'&&(RLCO.lob||RLCO.inv))return false;
  if(rlUI().v!=='world'||rlUI().modal)return true;
  try{const W=RL3.f.contentWindow.__rl3;return!!W&&!W.gather.work&&!(W.roam&&W.roam.on)&&!(W.race&&W.race.on)&&!RL3.panelKey}catch(e){return false}}
function rlGuideFind(){const p=rlGuideFree()&&P_();if(!p||!p.started||rlTut(p))return null;
  let G=null;for(const f of RL_GUIDES)if(G=f(p))break;if(!G)return null;
  return rlGuideSee(G,p,JSON.stringify(rlSt(p).side.edge||0))}
// is its button really there, and can it be pressed? Then with where it is on the screen. step: what else tells one step from the next
function rlGuideSee(G,p,step){const b=document.querySelector(G.q),a=b&&(G.many?b.querySelector('button:not([disabled])'):b);if(!a||a.disabled)return null;   // a: the button that has to be in sight
  const key=G.q+'|'+p.gold+'|'+step;if(key!==RLGD.key){RLGD.key=key;RLGD.n=0;G.fresh=true}
  if(RLGD.off===key)return null;
  const seen=()=>{const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=r.width&&x>0&&y>0&&x<innerWidth&&y<innerHeight&&document.elementFromPoint(x,y);return!!t&&(t===a||a.contains(t))&&r.bottom<=innerHeight+1&&r.top>=-1};
  if(!seen()){a.scrollIntoView({block:'center',inline:'nearest'});if(!seen())return null}
  let r=b.getBoundingClientRect();
  if(G.many){const m=(b.closest('.modal')||b).getBoundingClientRect(),l=Math.max(r.left,m.left),t=Math.max(r.top,m.top);r={left:l,top:t,right:Math.min(r.right,m.right),bottom:Math.min(r.bottom,m.bottom,innerHeight)};r.width=r.right-l;r.height=r.bottom-t}
  return{...G,b,a,r}}
function rlGuideHold(v){if(RLGD.held===v)return;RLGD.held=v;try{RL3.f.contentWindow.__rlHold(v||!!RLSC.on)}catch(e){}}
function rlGuideDraw(){const G=RLGD.on=rlGuideFind();let el=RLGD.el;
  if(!G){if(el){el.remove();RLGD.el=null}rlGuideHold(false);return}
  rlGuideHold(rlUI().v==='world'&&!rlUI().modal);
  if(!el){el=RLGD.el=document.createElement('div');el.id='rl-guide';el.innerHTML='<i></i><i></i><i></i><i></i><b class="rlg-ring"></b><div class="rlg-tip"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3l16 19H26v23H14V22H4z"/></svg><p role="status"></p></div>';document.body.appendChild(el);
    el.addEventListener('pointerdown',e=>{e.preventDefault();rlGuideNudge()})}
  // four dark panes leave a hole where the button is
  const pad=7,W=innerWidth,H=innerHeight,x=Math.max(0,G.r.left-pad),y=Math.max(0,G.r.top-pad),X=Math.min(W,G.r.right+pad),Y=Math.min(H,G.r.bottom+pad),at=(n,l,t,w,h)=>{n.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(0,w)}px;height:${Math.max(0,h)}px`},c=el.children;
  at(c[0],0,0,W,y);at(c[1],0,Y,W,H-Y);at(c[2],0,y,x,Y-y);at(c[3],X,y,W-X,Y-y);at(c[4],x,y,X-x,Y-y);
  const touch=matchMedia('(pointer:coarse)').matches,s=esc(G.t)+(G.k&&!touch?` <kbd>${rlGuideKeyName(G.k)}</kbd>`:''),say=c[5].lastChild;if(say.dataset.s!==s){say.dataset.s=s;say.innerHTML=s}
  // the arrow stands under the button and points up, or over it where there is no room below
  const over=H-Y<130&&y>H-Y,w=c[5].offsetWidth,mid=(x+X)/2,l=Math.max(8,Math.min(W-w-8,mid-w/2));c[5].className='rlg-tip'+(over?' over':'');c[5].style.cssText=`left:${l}px;${over?`bottom:${H-y+6}px`:`top:${Y+6}px`};--ax:${Math.max(20,Math.min(w-20,mid-l))}px`;
  if(G.fresh)try{window.focus();G.a.focus({preventScroll:true})}catch(e){}}
function rlGuideNudge(){const r=RLGD.el&&RLGD.el.querySelector('.rlg-ring');if(!r)return;r.classList.remove('no');void r.offsetWidth;r.classList.add('no')}
// a key while something is locked: the button's own key presses it, everything else is turned away
function rlGuideKey(code){const G=RLGD.on;if(!G)return false;if(code===G.k)G.b.click();else if(G.k2&&G.k2[code])G.k2[code]();else{rlGuideNudge();return true}rlGuideDraw();return true}
addEventListener('keydown',e=>{const G=RLGD.on;if(!G||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;
  if(G.many&&e.key==='Tab')return;
  if((e.key==='Enter'||e.key===' ')&&G.b.contains(document.activeElement)){if(e.repeat)e.preventDefault();e.stopImmediatePropagation();return}
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)rlGuideKey(e.code)},true);
const _rlMenuKeyG=rlMenuKey;rlMenuKey=function(code){return RLGD.on?rlGuideKey(code):_rlMenuKeyG(code)};   // the world's page sends its keys here
// another button can lie on the lit one (the small x on a champion): it is locked too. A click that no pointer made, such as G.b.click(), is on the button itself
for(const n of['pointerdown','click'])addEventListener(n,e=>{const G=RLGD.on;if(G&&!G.b.contains(e.target)&&!RLGD.el.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();rlGuideNudge()}},true);
addEventListener('click',e=>{const G=RLGD.on;if(!G||!G.b.contains(e.target))return;if(G.many&&e.target.closest('button')&&rlUI().modal)rlUI().modal.led=1;if(++RLGD.n>=6)RLGD.off=RLGD.key;setTimeout(rlGuideDraw,0)},true);
setInterval(rlGuideDraw,120);

document.head.insertAdjacentHTML('beforeend',`<style>
#rl-guide{position:fixed;inset:0;z-index:70;pointer-events:none}
#rl-guide>i{position:absolute;background:rgba(6,5,12,.6);pointer-events:auto;touch-action:none}
.rlg-ring{position:absolute;box-sizing:border-box;border:3px solid #ffd23f;border-radius:14px;box-shadow:0 0 22px 2px rgba(255,210,63,.55);animation:rlgRing 1.6s ease-in-out infinite}
.rlg-ring.no{animation:rlgNo .4s ease-out,rlgRing 1.6s ease-in-out .4s infinite}
.rlg-tip{position:absolute;display:flex;flex-direction:column;align-items:center;max-width:min(280px,calc(100vw - 16px));--ax:50%}.rlg-tip.over{flex-direction:column-reverse}
.rlg-tip svg{width:40px;height:48px;position:relative;align-self:flex-start;left:calc(var(--ax) - 20px);fill:#ffd23f;stroke:#12101e;stroke-width:2.5;stroke-linejoin:round;filter:drop-shadow(0 3px 5px rgba(0,0,0,.6));animation:rlgUp 1.6s ease-in-out infinite}
.rlg-tip.over svg{animation-name:rlgDown}
.rlg-tip p{margin:4px 0;padding:9px 14px;border-radius:12px;background:#12101e;border:1px solid #ffd23f;color:#fff;font:700 17px/1.25 var(--body,system-ui,sans-serif);text-align:center;white-space:nowrap}
.rlg-tip kbd{font:700 13px/1 system-ui,sans-serif;color:#12101e;background:#ffd23f;border-radius:5px;padding:3px 7px;margin-left:6px}
@keyframes rlgRing{50%{box-shadow:0 0 34px 8px rgba(255,210,63,.8)}}@keyframes rlgNo{30%{transform:scale(1.12)}60%{transform:scale(.97)}}
@keyframes rlgUp{0%,100%{transform:translateY(8px) scale(.92)}50%{transform:translateY(0) scale(1.08)}}
@keyframes rlgDown{0%,100%{transform:rotate(180deg) translateY(8px) scale(.92)}50%{transform:rotate(180deg) translateY(0) scale(1.08)}}
@media(prefers-reduced-motion:reduce){.rlg-ring,.rlg-tip svg{animation:none}.rlg-tip.over svg{transform:rotate(180deg)}}
</style>`);
