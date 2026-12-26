"use strict";
/* ================================================================
   A PRESS YOU CAN SEE (Albert, Dec 24, 2026)
   Every button of the site and the Realm goes down under the finger, lights up when the click counts and springs back.
   A button that is off shakes its head instead. A window that opens pops up.
   Nothing has to be done for a new button: this listens to the whole page.
   The page draws itself again after nearly every click, so the button that was pressed is often gone a moment later. So the
   light lies in a layer of its own, and the spring goes on in the new button that does the same thing (same data-…, id or name).
   Loaded by the site from the start (since Dec 25, 2026; Albert: "clicks should apply, but with no sound or really lower sound, on the
   main website"), and by the two worlds' own pages (realm3d.html, island3d.html). It needs nothing
   from them. Every press also taps softly, and gold paid or received clinks (Albert, Dec 24: "Sure add click and coin sound").
   rlReceipt(...) at the end is the card for something bought or sold, used by realm-market.js.
   ================================================================ */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,site=typeof ui!=='undefined'&&!!document.getElementById('app');
const here=()=>!site||ui.mode==='student'&&ui.sTab==='realm';   // in the Realm. Outside it a press looks the same, and its click is much quieter (QUIET)
const btn=e=>{const b=e.target&&e.target.closest&&e.target.closest('button,[role=button],a.btn,summary');return b&&!b.closest('.rlx-no')?b:null};
const css=document.createElement('style');css.textContent=`
.rlx-dn{scale:.93!important;filter:brightness(.82)!important;transition:scale .05s,filter .05s!important}
.rlx-l{position:fixed;z-index:2147480000;pointer-events:none;overflow:hidden;contain:strict}
.rlx-l i{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),rgba(255,255,255,.34),rgba(255,236,170,.2) 45%,rgba(255,226,122,.1));opacity:0}`;
document.head.appendChild(css);
/* ---------- the sounds: real recordings (sources: sounds/list.md in the project's folder) ----------
   Only the site's page plays them, the worlds inside it ask it to. They follow the speaker button, the Sound slider and the teacher's switch.
   In a battle a skill and a target have their own sounds, much quieter than the blows (Albert). realm-ui.js plays them, so the keys Q, W and E sound too. */
const SND={click:['ui-click',.8],skill:['ui-skill',.3],target:['ui-target',.38],pay:['coin-out',1],get:['coin-in',1],quest:['chim-tap',.7],upok:['chim-great',.7],upfail:['dig-clod',.9],updown:['arlo-shatter',.8]},ver=((document.currentScript||{}).src||'').split('?')[1]||'';
const QUIET=.2;
let raw={},buf={},ctx=null,nap=0,ai=null;
const load=()=>{if(ai!==rlAiSounds()){ai=rlAiSounds();raw={};buf={}}   // again when another student is looking
  for(const k in SND)if(!raw[k]&&(k==='click'||here()))raw[k]=rlSfxBytes(SND[k][0],ver).catch(()=>null)};   // the site needs only the click
if(site)setTimeout(load,2500);
// how loud, 0 to 1. The Realm's own answer (realm-menu.js) isn't there before it is opened, so the student's choice is read here.
// Nothing sounds while the teacher's microphone listens
const level=()=>{if(!here()&&(MT.stream||VOICE.on))return 0;if(typeof rlSoundNow==='function')return rlSoundNow();
  let o={};try{o=JSON.parse(localStorage.getItem('rl-sound'))||{}}catch(e){}return rlCfg().sound===false||o.on===false?0:(o.v??60)/100};
async function ring(k,wait=0){const v=level(),soft=here()?1:QUIET;if(!v||document.hidden)return;const t0=performance.now();load();
  try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});clearTimeout(nap);nap=setTimeout(()=>ctx.suspend(),20000);   // the audio engine sleeps when nobody presses anything
    if(ctx.state!=='running')await ctx.resume();
    const B=buf;if(!B[k]){const a=await raw[k];if(!a)return;B[k]=B[k]||await ctx.decodeAudioData(a.slice(0))}
    if(performance.now()-t0>300)return;   // too late to belong to the press
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=B[k];s.playbackRate.value=.96+Math.random()*.08;g.gain.value=v*v*SND[k][1]*soft;s.connect(g);g.connect(ctx.destination);s.start(ctx.currentTime+wait)}catch(e){}}
const tap=b=>{if(!site)try{parent.rlPressTap&&parent.rlPressTap()}catch(e){}else if(b.dataset.a==='rlSound')setTimeout(ring,0,'click');else if(b.dataset.a!=='rlbSkill')ring('click')};   // the speaker button first turns the sound off or on
if(site)window.rlPressTap=(k='click')=>{if(here())ring(k)};
let down=null;
const up=()=>{if(down){down.classList.remove('rlx-dn');down=null}};
addEventListener('pointerdown',e=>{up();if(e.button)return;const b=btn(e);if(!b)return;
  if(b.disabled||b.getAttribute('aria-disabled')==='true')return no(b);
  down=b;b.classList.add('rlx-dn')},true);
for(const k of['pointerup','pointercancel','dragstart'])addEventListener(k,up,true);addEventListener('blur',e=>{if(e.target===window)up()},true);   // a field that loses the focus is no reason to let go
// off: a short shake, so a tap on it isn't taken for a broken button
function no(b){if(b.animate)b.animate(calm?[{opacity:.35},{opacity:1}]:[0,-4,4,-3,2,0].map(x=>({translate:x+'px 0'})),{duration:240})}

/* ---------- a second finger, in the two worlds ----------
   While a thumb holds the walking circle, the browser makes no click when another finger taps a button, so it is made here. Buttons that
   already act when they are touched (they call preventDefault) are left alone, and a click that does come from the browser counts instead. */
if(!site){let two=null;
  addEventListener('pointerdown',e=>{if(e.isPrimary||e.pointerType!=='touch')return;const b=btn(e);two=b?{b,e}:null},true);
  addEventListener('pointerup',e=>{const d=two;if(!d||e.pointerId!==d.e.pointerId)return;two=null;if(btn(e)!==d.b||d.e.defaultPrevented)return;
    let real=false;const own=c=>{if(c.isTrusted)real=true},b=d.b;b.addEventListener('click',own,true);
    setTimeout(()=>{b.removeEventListener('click',own,true);if(real||b.disabled||!b.isConnected)return;const r=b.getBoundingClientRect();if(!r.width)return;
      tap(b);light(r,getComputedStyle(b).borderRadius,e.clientX-r.left,e.clientY-r.top);b.click()},50)},true);
  addEventListener('pointercancel',e=>{if(two&&two.e.pointerId===e.pointerId)two=null},true)}

/* ---------- the button that does the same, after the page was drawn again ---------- */
function same(b){const at=[...b.attributes].filter(a=>/^data-/.test(a.name)),id=b.id,n=b.getAttribute('aria-label')||b.textContent;
  return()=>{if(b.isConnected)return b;if(id)return document.getElementById(id);if(!at.length)return null;
    const L=[...document.querySelectorAll(`[${at[0].name}="${CSS.escape(at[0].value)}"]`)].filter(q=>q.tagName===b.tagName&&at.every(a=>q.getAttribute(a.name)===a.value));
    return L.length<2?L[0]:L.find(q=>(q.getAttribute('aria-label')||q.textContent)===n)||null}}
const POP=[{scale:.93,offset:0},{scale:1.06,offset:.45},{scale:.985,offset:.75},{scale:1,offset:1}],MS=300;
function light(r,round,x,y){const o=document.createElement('div');o.className='rlx-l';o.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${round};--x:${x}px;--y:${y}px`;
  o.innerHTML='<i></i>';document.body.append(o);setTimeout(()=>o.remove(),MS+80);
  o.firstChild.animate([{opacity:.8},{opacity:0}],{duration:MS,easing:'ease-out',fill:'forwards'});return o}
/* A window that wasn't there before the click pops up. One that only shows something else now, or comes to light again because the question
   over it was answered, stays as it is: it used to fade in anew, and the whole screen flashed (Albert, Dec 26, 2026) */
const WIN='.modal,#rlm-win,#win.on>.box,.rl-npanel',wins=()=>[...document.querySelectorAll(WIN)].filter(e=>e.offsetWidth);
addEventListener('click',e=>{if(!e.isTrusted)return;const b=btn(e);if(!b||b.disabled)return;
  const r=b.getBoundingClientRect();if(!r.width)return;const find=same(b),was=wins().length,key=!e.detail,round=getComputedStyle(b).borderRadius,t0=performance.now();
  // a large card gets the light too, only its spring is smaller
  const big=Math.max(r.width,r.height)>260,K=big?POP.map(q=>({...q,scale:1+(q.scale-1)*.35})):POP;
  tap(b);const lit=light(r,round,key?r.width/2:e.clientX-r.left,key?r.height/2:e.clientY-r.top);
  let el=null;const go=()=>{const t=performance.now()-t0;if(t>MS)return;
    if(!el||!el.isConnected){el=find();if(el){const q=el.getBoundingClientRect();if(q.width)lit.style.left=q.left+'px',lit.style.top=q.top+'px'}   // the window may have another height now, and its buttons another place
      if(!calm&&el){const a=el.animate(K,{duration:MS,easing:'ease-out'});a.currentTime=t}}
    requestAnimationFrame(go)};
  requestAnimationFrame(()=>{go();if(calm)return;const L=wins(),w=L[L.length-1];if(L.length>was&&!w.querySelector('canvas,iframe'))w.animate([{opacity:.2,scale:.95},{opacity:1,scale:1.012,offset:.7},{opacity:1,scale:1}],{duration:190,easing:'ease-out'})})},true);

/* ---------- the space bar (Albert, Dec 25, 2026: "space to skip all menu stuff") ----------
   It presses the button on top of everything that carries data-space: Skip, Continue, Next. A new scene or result card only needs the
   word on its button. Never on one that spends, sells, deletes or answers something. Without such a button in sight, space does what it always did. */
const TYPES='input,textarea,select,[contenteditable],rl-pad',seen=b=>{const r=b.getBoundingClientRect();if(!r.width||b.disabled)return false;if(r.bottom<0||r.top>innerHeight)b.scrollIntoView({block:'nearest'});
  const q=b.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return!!t&&b.contains(t)};
const next=()=>[...document.querySelectorAll('[data-space]')].find(seen);
window.rlSpaceHere=again=>{const b=here()&&next();if(!b)return false;if(again)return true;   // the key is held down: nothing more, so it can't run through everything
  // a student who went to another button of the same card with Tab wants that one
  const a=document.activeElement,card=b.closest('[role=dialog],.modal,.rlb-res')||b.parentNode;if(a&&a!==b&&a.matches('button:focus-visible')&&card.contains(a))return false;
  const r=b.getBoundingClientRect();tap(b);light(r,getComputedStyle(b).borderRadius,r.width/2,r.height/2);b.click();return true};
// the site's own cards lie over the worlds in their frames, so they go first; and nothing in a frame is pressed through a window over it
const windows=()=>[...document.querySelectorAll('.modal,#rlm-win,.cmx,.rlb')].some(e=>e.offsetWidth);
if(site)window.rlSpaceOver=again=>rlSpaceHere(again)?1:windows()?2:0;
let took=false,last=-1e9;
addEventListener('keydown',e=>{if(e.code!=='Space')return;const held=e.repeat&&took;took=false;if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest(TYPES))return;
  let done=false;if(site){const o=rlSpaceOver(e.repeat);done=o===1;if(!o)for(const f of document.querySelectorAll('iframe')){if(!f.offsetWidth)continue;try{if(f.contentWindow.rlSpaceHere&&f.contentWindow.rlSpaceHere(e.repeat)){done=true;break}}catch(x){}}}
  else{let o=0;try{o=parent.rlSpaceOver?parent.rlSpaceOver(e.repeat):0}catch(x){}done=o===1||!o&&rlSpaceHere(e.repeat)}
  // somebody who taps quickly through the pages doesn't press the first answer, or buy, or jump, with the tap after the last one
  const now=performance.now();if(done&&!e.repeat)last=now;
  if(done||held||now-last<600){took=true;e.preventDefault();e.stopImmediatePropagation()}},true);
// and letting go doesn't press the button that has the focus now
addEventListener('keyup',e=>{if(e.code==='Space'&&took){took=false;e.preventDefault()}},true);

/* ---------- bought, sold, collected ----------
   rlReceipt({word:'Bought!',icon:'<picture>',name:'10 Copper',gold:-400,from:5200}): a card in the middle of the screen, wherever the
   window is scrolled to, while the gold at its top counts to the new sum. It lets every touch through and leaves by itself.
   bad:true is the red one, for something that didn't work. */
if(!site)return;
css.textContent+=`
#rl-receipt{position:fixed;inset:0;z-index:9400;display:grid;place-items:center;pointer-events:none}
#rl-receipt>div{position:relative;box-sizing:border-box;width:min(250px,76vw);padding:18px 16px 16px;border-radius:18px;background:#1d1829;border:2px solid #5fe0b0;box-shadow:0 18px 50px rgba(0,0,0,.65),0 0 36px rgba(95,224,176,.35);color:#fff;text-align:center;line-height:1.25}
#rl-receipt .p{height:84px;display:grid;place-items:center;margin-bottom:8px}#rl-receipt .p>*{zoom:1.45;max-height:58px}
#rl-receipt .w{display:flex;align-items:center;justify-content:center;gap:8px;font-size:22px;font-weight:800;color:#5fe0b0}#rl-receipt .w svg{width:26px;height:26px;flex:none}
#rl-receipt .n{margin-top:4px;font-size:16px;font-weight:700;overflow-wrap:anywhere}
#rl-receipt .g{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:3px 12px;border-radius:20px;background:rgba(255,255,255,.08);font-weight:800;color:#ffd98a}#rl-receipt .g.up{color:#7df0c2}
#rl-receipt>.bad{border-color:#ff7a6b;box-shadow:0 18px 50px rgba(0,0,0,.65)}#rl-receipt .bad .w{color:#ff9a8d}
.rlk .rl-bhead>.rl-pill.rlx-g{background:#5fe0b0;color:#10231c}.rlk .rl-bhead>.rl-pill.rlx-g.less{background:#ffd23f;color:#1c1604}
.rlk .btn:disabled:has(.rlx-w){opacity:1;color:#ffe27a;white-space:nowrap}
.rlx-w{display:inline-block;width:12px;height:12px;margin-right:5px;vertical-align:-1px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:rlxW .7s linear infinite}@keyframes rlxW{to{rotate:360deg}}
@media(max-width:600px){.rlk-t .rlx-w{width:8px;height:8px;margin-right:3px}.rlk-t .btn:has(.rlx-w){font-size:12.5px}}
@media(max-height:480px){#rl-receipt>div{padding:10px 14px}#rl-receipt .p{height:62px;margin-bottom:4px}#rl-receipt .p>*{zoom:1.05}}`;
let n=0,off=0;
const YES='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#5fe0b0"/><path d="M6.8 12.4l3.6 3.6 6.9-7.6" fill="none" stroke="#10231c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',NO='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ff7a6b"/><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#2b0f0c" stroke-width="2.8" stroke-linecap="round"/></svg>';
// the next button takes it away at once, so it never lies over the question that comes then
addEventListener('click',e=>{if(btn(e))document.getElementById('rl-receipt')?.remove()},true);
window.rlReceipt=({word,icon='',name='',gold=0,from=null,bad=false})=>{const me=++n;clearTimeout(off);if(gold&&!bad)ring(gold>0?'get':'pay',.06);let box=document.getElementById('rl-receipt');if(!box){box=document.createElement('div');box.id='rl-receipt';document.body.append(box)}
  // the note in the window says the same to a screen reader
  box.innerHTML=`<div class="${bad?'bad':''}" aria-hidden="true">${icon?`<div class="p">${icon}</div>`:''}<div class="w">${bad?NO:YES}<span>${esc(word)}</span></div>${name?`<div class="n">${esc(name)}</div>`:''}${gold?`<div class="g${gold>0?' up':''}">${RL_ICON.gold} <span class="num">${gold>0?'+':'−'}${rlFull(Math.abs(gold))}</span></div>`:''}</div>`;
  const card=box.firstChild,stay=bad?2600:1500;
  if(!calm){card.animate([{opacity:0,scale:.6},{opacity:1,scale:1.07,offset:.6},{opacity:1,scale:1}],{duration:280,easing:'ease-out'});
    const q=card.querySelector('.w svg');q.animate([{scale:0},{scale:0,offset:.35},{scale:1.35,offset:.75},{scale:1}],{duration:480,easing:'ease-out'})}
  off=setTimeout(()=>{const end=()=>{if(me===n)box.remove()};if(calm)return end();card.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -26px'}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=end},stay);
  if(!gold||from==null)return;
  const t0=performance.now(),to=from+gold,run=()=>{if(me!==n)return;const k=calm?1:Math.min(1,(performance.now()-t0-150)/650),p=document.querySelector('.rlk .rl-bhead>.rl-pill'),b=p&&p.querySelector('b');
    if(performance.now()-t0>1100||!b){if(b)b.textContent=rlFull(P_().gold);if(p)p.classList.remove('rlx-g','less');return}
    p.classList.add('rlx-g');p.classList.toggle('less',gold<0);b.textContent=rlFull(k>=1?P_().gold:Math.round(from+(to-from)*Math.max(0,k)));requestAnimationFrame(run)};
  run()};
})();
