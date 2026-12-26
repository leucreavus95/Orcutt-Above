"use strict";
/* ================================================================
   WHAT IS THIS? (Albert, Dec 25, 2026)
   "i should be able to hover or click the gear/items to see what they are. This should be throughout and consistent with the entire game"
   One card for every piece of gear, material, meal, tome and stone that is drawn anywhere in the Realm.
     mouse: point at the picture or its name     finger: tap it or hold it. On a button a tap does what the button does, so there only holding shows the card
   Nothing has to be done for a new place. The picture itself says what it is: art/items/<key>.webp, or data-it, which
   rlGearIcon, rlMatIcon and rlStoryPic write:  g|... one piece (rlPeekGear)   p|set|slot a kind of piece   f|set any starter piece   any|wood   q|key a quest item
   Loaded by the site with the Realm's files, and by the two worlds' own pages, which ask the site what the thing is (rlPeekOf).
   ================================================================ */
{const site=typeof ui!=='undefined'&&!!document.getElementById('app'),up=site?window:window.parent;
if(site){
  // a piece of gear as text, so that the card also knows pieces of other students and pieces that were just sold
  window.rlPeekGear=g=>['g',g.i||0,g.s,g.set,g.r,g.lv||0,g.m,(g.sub||[]).map(q=>q[0]+':'+q[1]).join(',')].join('|');
  const P=()=>{const p=ui.sId&&RLS.cache[ui.sId];return p&&p.gear?p:null},pc=k=>RL_STAT[k].p?'%':'',have=n=>P()?`You have ${rlNum(n)}`:'',art=k=>`<img src="art/items/${k}.webp" alt="">`;
  const list=L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0]||'';
  // the bonuses of its set. n: how many pieces the champion who wears it has on
  const bonus=(set,n)=>{const S=RL_SETS[set],L=!S.reg&&!S.find?[[S.pcs,S.d]]:[[2,S.d],[4,S.d4],...S.find?[]:[[6,S.d6]]];return`<div class="rlpk-set" style="--sc:${S.c}"><b>${S.n} set</b>${L.map(([q,t])=>`<p class="${n>=q?'on':''}"><i>${q}</i><span>${esc(t)}</span></p>`).join('')}</div>`};
  const from=(set,s)=>{const S=RL_SETS[set],t=rlType(s);if(S.reg)return`Made at a workbench, from ${RL_REG[S.reg].n} materials`;if(!S.find)return RL_JEWEL[set]?'Made at a workbench, or found in labyrinths':'Found in labyrinths';
    const L=[...Object.keys(S.drop).filter(m=>S.drop[m].includes(t)).map(m=>RL_MON[m].n)];return L.length?`From ${list(L)} in ${RL_REG[S.find].n}`:`From quests in ${RL_REG[S.find].n}`};
  const mat=k=>{const M=RL_MAT[k];return{pic:rlMatIcon(k),n:M.n,tag:{wood:'Wood',ore:'Ore',plant:'Plant',part:'From enemies',shard:'Crystal',made:'Workbench item',core:'Boss material',food:'Food'}[M.t]||'Material',c:M.c,t:rlMatUse(k),w:rlMatFrom(k)+(M.t==='core'?` or ${RB7[M.reg][0]}`:''),h:P()?have(rlMatHave(P(),k)):''}};
  const other={coin:p=>({n:'Gold',tag:'Currency',t:'Pays for gear upgrades, crafting and the trading stand.',h:p&&have(p.gold)}),
    energy:p=>({n:'Energy',tag:'Currency',t:'Starts battles. It fills up again by itself.',h:p&&have(p.energy)}),
    tome:p=>({n:'Experience Tome',tag:'Tome',t:`${rlNum(RL_TOME)} XP for one champion. Use it on the champion’s page.`,h:p&&have(p.tomes||0)}),
    'key-gold':()=>({n:'Gold key',tag:'Key',t:'Opens a boss floor of the Tower. New ones come at midnight.'}),'key-captain':p=>({n:'Captain’s key',tag:'Key',t:'Opens one of the three locks on the chest beside the great ship.',h:p&&typeof RL_KEYS!=='undefined'?`You have ${Object.keys(RL_KEYS).filter(k=>(p.finds||{})[k]).length} of 3`:''}),'key-silver':()=>({n:'Silver key',tag:'Key',t:'Opens one floor of the Tower. New ones come at midnight.'}),
    ...Object.fromEntries(Object.entries(RL_STONES).map(([k,T])=>['summon-'+T.r,p=>({n:T.c+' summon stone',tag:'Summoning',t:'Calls one champion for free. '+rlStoneSay(k)+'.',h:p&&have(p[k]||0)})]))};
  // what the card says, or null
  window.rlPeekOf=it=>{try{const[k,...a]=it.split('|'),p=P();
    if(k==='g'){const[i,s,set,r,lv,m,sub]=a,g={i:+i,s:+s,set,r,lv:+lv,m,sub:sub?sub.split(',').map(q=>{const[n,v]=q.split(':');return[n,+v]}):[]},S=RL_SETS[set],mine=p&&p.gear.find(x=>x.i===g.i&&x.s===g.s&&x.set===set&&x.m===m),own=mine&&rlOwner(p,g.i);
      return{gear:r,pic:rlGearIcon(g.s,set),n:rlGearName(g)+(g.lv?` +${g.lv}`:''),tag:RL_SLOTS[g.s].n,c:S.c,main:`${RL_STAT[m].n} +${rlGearVal(g)}${pc(m)}`,subs:g.sub.map(q=>`${RL_STAT[q[0]].n} +${q[1]}${pc(q[0])}`),more:bonus(set,own?rlWearN(p,own,set):0),h:own?`Worn by ${RL_H[own].n}`:mine?'Not worn yet':'',w:S.for?'Good for: '+S.for:''}}
    if(k==='p'){const S=RL_SETS[a[0]];return{pic:rlGearIcon(+a[1],a[0]),n:rlPieceName(a[0],+a[1]),tag:RL_SLOTS[+a[1]].n,c:S.c,w:from(a[0],+a[1]),more:bonus(a[0],0)}}
    if(k==='f'){const S=RL_SETS[a[0]];return{pic:rlGearIcon(6,a[0]),n:`One ${S.n} piece`,tag:'Rare gear',c:S.c,t:'A different piece each time. It goes in your inventory.',more:bonus(a[0],0)}}
    if(k==='any'){const A=RL_ANY[a[0]];return{pic:rlMatIcon(a[0]),n:A.n,tag:'Material',c:A.c,t:'Every kind counts.',w:A.from,h:p?have(rlMatHave(p,a[0])):''}}
    if(k==='q'){const x=RL_STORYITEMS.find(x=>x[0]===a[0]);return x?{pic:rlStoryPic(x[0]),n:x[1],tag:'Quest item',t:x[2]}:null}
    if(RL_MAT[k])return mat(k);
    const m=Object.keys(RL_MEAL).find(m=>RL_MEAL[m].dish===k);if(m){const M=RL_MEAL[m];return{pic:art(k),n:M.n,tag:'Meal',c:M.c,main:M.d,t:`${M.why} Lasts ${RL_MEALF} fights.`,w:'Cook it in a village’s bakery',h:p?have(rlMeals(p)[m]||0):''}}
    const t=/^skt([1-5])$/.exec(k);if(t){const f=RL_SKTFOR[t[1]];return{pic:art(k),n:RL_SKTN[t[1]]+' Skill Tome',tag:'Tome',t:`+10% on a skill of ${/^[aeiou]/.test(f)?'an':'a'} ${f} champion. Use it on the champion’s page.`,h:p?have(rlSktHave(p,+t[1])):''}}
    return other[k]?{pic:art(k),...other[k](p)}:null}catch(e){return null}};
}

const css=document.createElement('style');css.textContent=`
.rlpk{position:fixed;left:0;top:0;z-index:2147482000;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(300px,calc(100vw - 16px));padding:12px 14px;border-radius:14px;background:#17141f;border:1.5px solid color-mix(in srgb,var(--pc,#8a86a0) 70%,#17141f);box-shadow:0 10px 30px rgba(0,0,0,.55);color:#fff;font:500 14px/1.35 system-ui,sans-serif;text-align:left;animation:rlpk .1s}@keyframes rlpk{from{opacity:0}}
.rlpk p{margin:0}
.rlpk-h{display:flex;align-items:center;gap:10px}.rlpk-h>span{flex:none;width:48px;height:48px;display:grid;place-items:center;border-radius:10px;background:color-mix(in srgb,var(--pc,#8a86a0) 22%,#0f0d16)}.rlpk-h img,.rlpk-h svg{width:40px;height:40px;object-fit:contain;margin:0}
.rlpk svg{--g1:color-mix(in srgb,var(--pc) 55%,#fff);--g2:var(--pc);--g3:color-mix(in srgb,var(--pc) 62%,#120d1c);--g4:color-mix(in srgb,var(--pc) 35%,#120d1c)}.rlpk svg .g1{fill:var(--g1)}.rlpk svg .g2{fill:var(--g2)}.rlpk svg .g3{fill:var(--g3)}.rlpk svg .g4{fill:var(--g4)}
.rlpk-h b{display:block;font-size:16px;line-height:1.2}.rlpk-h small{display:block;margin-top:2px;font-size:13px;color:#c9c6d8}.rlpk-h em{font-style:normal;font-weight:700;text-transform:capitalize}
.rlpk em.common{color:#c3c7d1}.rlpk em.rare{color:#5cb0ff}.rlpk em.epic{color:#c08bff}.rlpk em.legendary{color:#ffc94a}
.rlpk-m{margin-top:9px!important;font-size:15px;font-weight:700;color:#ffe08a}.rlpk-s{color:#dcd9e8}.rlpk-t{margin-top:8px!important}.rlpk-w{margin-top:6px!important;font-size:13px;color:#c9c6d8}
.rlpk-set{margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,.14);font-size:13px;color:#b9b5c9}.rlpk-set>b{color:var(--sc)}.rlpk-set p{display:flex;gap:7px;margin-top:3px}.rlpk-set i{flex:none;width:17px;height:17px;border-radius:50%;background:rgba(255,255,255,.14);font:700 11px/17px system-ui,sans-serif;text-align:center}.rlpk-set .on{color:#fff}.rlpk-set .on i{background:var(--sc);color:#17141f}
button,[data-it],img[src*="art/items/"]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
@media(prefers-reduced-motion:reduce){.rlpk{animation:none}}`;document.head.appendChild(css);

/* ---------- what lies under the pointer ---------- */
const THING='[data-it],img[src*="art/items/"],.rl-gold,.rl-en,.rl-tome',MONEY=/^(coin|energy)$/;
const key=e=>{if(e.closest('.rlpk,.rl-qpic'))return'';if(e.dataset.it)return e.dataset.it;if(e.tagName==='IMG'){const m=/art\/items\/([\w-]+)\.webp/.exec(e.getAttribute('src'));return m&&!/^(fx-|letter)/.test(m[1])?m[1]:''}
  const c=e.classList;return c.contains('rl-gold')?'coin':c.contains('rl-en')?'energy':(/\bk([1-5])\b/.exec(e.className)||[])[1]?'skt'+/\bk([1-5])\b/.exec(e.className)[1]:'tome'};
// the thing itself, or the only one in the small box around the pointer: its name and its number belong to it. Money only by its own picture, because it stands on many buttons
function find(t){if(!t||!t.closest)return null;const own=t.closest(THING);if(own){const k=key(own);return k?{e:own,k}:null}
  for(let n=t,i=0;n&&i<5&&n!==document.body;n=n.parentElement,i++){if(n.matches('.modal,.scrim,[role=dialog]'))return null;const L=[...n.querySelectorAll(THING)].filter(key);if(L.length>1)return null;
    if(L.length){const r=n.getBoundingClientRect(),k=key(L[0]);return r.height<=120&&r.width<=460&&!MONEY.test(k)?{e:L[0],k}:null}}
  return null}
// the button it lies on, if a tap there does something. The dark ground behind a window closes it, but isn't a button for what lies in the window
function button(e){const b=e.closest('button,a[href],summary,label,[role=button],[data-a]'),w=e.closest('.modal,[role=dialog]');return b&&!(w&&b!==w&&b.contains(w))?b:null}

/* ---------- the card ---------- */
let card=null,now=null,at=[0,0],wait=0,watch=0,rest=null;
const text=(tag,cls,t)=>t?`<${tag} class="${cls}">${String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</${tag}>`:'';
function hide(){clearTimeout(wait);clearInterval(watch);now=null;if(card){card.remove();card=null}}
function show(f){const d=up.rlPeekOf&&up.rlPeekOf(f.k);clearTimeout(wait);if(!d)return hide();if(now&&now.k===f.k&&now.e===f.e)return;hide();now=f;
  // the browser's own small label would lie over the card
  for(let n=f.e,i=0;n&&i<4;n=n.parentElement,i++)if(n.title){if(!n.getAttribute('aria-label'))n.setAttribute('aria-label',n.title);n.removeAttribute('title')}
  card=document.createElement('div');card.className='rlpk';card.setAttribute('role','tooltip');if(d.c)card.style.setProperty('--pc',d.c);
  card.innerHTML=`<div class="rlpk-h"><span>${d.pic}</span><div>${text('b','',d.n)}<small>${d.gear?`<em class="${d.gear}">${d.gear}</em> · `:''}${text('span','',d.tag)}</small></div></div>${text('p','rlpk-m',d.main)}${(d.subs||[]).map(s=>text('p','rlpk-s',s)).join('')}${text('p','rlpk-t',d.t)}${d.more||''}${text('p','rlpk-w',d.w)}${text('p','rlpk-w',d.h)}`;
  document.body.append(card);const r=f.e.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,W=document.documentElement.clientWidth,H=innerHeight,cut=(v,m)=>Math.max(8,Math.min(m-8,v));
  // above it, else below it, else beside it: never under the finger
  let x=cut(r.left+r.width/2-w/2,W-w),y=r.top-h-10;if(y<8)y=r.bottom+10;if(y+h>H-8){y=cut(r.top+r.height/2-h/2,H-h);x=r.right+10+w<W-8?r.right+10:cut(r.left-w-10,W-w)}
  card.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
  // the page draws itself again after nearly every click: the card goes on with the new picture under the pointer, or goes away
  watch=setInterval(()=>{const e=now&&now.e;if(!e)return;if(e.isConnected&&e.getClientRects().length)return;const g=find(document.elementFromPoint(...at));if(g&&g.k===now.k)now=g;else hide()},200)}

const point=t=>{const f=find(t);rest=null;clearTimeout(wait);if(!f)return hide();if(now&&now.e===f.e)return;wait=setTimeout(show,now?40:140,f)};
// a window that opens under a mouse lying still isn't pointed at: the browser says 'over' without a 'move'. The card waits for the move, or it would lie over "Victory" and the rewards
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;at=[e.clientX,e.clientY];if(now)return point(e.target);clearTimeout(wait);rest=e.target},true);
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;at=[e.clientX,e.clientY];if(rest)point(e.target)},{capture:true,passive:true});
document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});
addEventListener('blur',hide);addEventListener('resize',hide);
// scrolling puts the card away. The mouse may still lie on the same thing, and then there is no new 'over': the next move asks again
document.addEventListener('scroll',e=>{hide();rest=e.target},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},true);
// a finger
let down=null,held=0;
document.addEventListener('pointerdown',e=>{held=0;if(e.pointerType==='mouse')return;const was=now,r=card&&card.getBoundingClientRect();hide();
  // a tap on the card itself only puts it away: what lies under it, often a Buy button, isn't pressed. Lifting the finger ends in the click below
  if(r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){held=Date.now();down=null;return}
  at=[e.clientX,e.clientY];const f=find(e.target);if(!f)return;const b=button(f.e);down={f,b,x:e.clientX,y:e.clientY,again:was&&was.e===f.e};
  wait=setTimeout(()=>{if(down){show(down.f);held=now&&b?Date.now():0;down=null}},450)},true);
document.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10){down=null;clearTimeout(wait)}},{capture:true,passive:true});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;if(!now)clearTimeout(wait);const d=down;down=null;if(d&&!d.b&&!d.again)show(d.f)},true);
document.addEventListener('pointercancel',()=>{down=null;if(!now)clearTimeout(wait)},true);
// after a hold or a tap on the card, letting go doesn't press the button
addEventListener('click',e=>{if(held&&Date.now()-held<8000){held=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(held||down)e.preventDefault()},true);
}
