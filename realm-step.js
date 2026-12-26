"use strict";
/* ================================================================
   ONE PRESS THAT USES SOMETHING UP: upgrades, crafting, raising, re-rolls, cooking and the merchant's daily things
   rlStep stores it first and shows it afterwards, in one safe step (rlSafe in realm-market.js). So a failed upgrade can't be taken back by
   loading the page again without internet or with a second tab, and a lucky one that was seen is never lost.
   Loaded after every file that adds or wraps a button of the Realm.
   ================================================================ */
const RL_STEPOFF='No internet connection. You can do this again when it’s back.';
const RLSTEP={on:false};
// edit(p): changes the save and says how it went, or gives back nothing when it can't be done. then(what edit said): shows it. Gives back whether it was done.
// rlSafe runs the edit twice, on a copy and on the live save. So its chances are drawn once and used again, and its talks and cards wait until it is stored
function rlOnce(edit){const real=Math.random,drawn=[],o={out:null,said:[]};
  o.run=p=>{let i=0;const n=RLSC.q.length;Math.random=()=>{if(i===drawn.length)drawn.push(real());return drawn[i++]};
    try{const x=edit(p);if(!x)throw rlMkErr('short');o.out=x;return x}finally{Math.random=real;const q=RLSC.q.splice(n);if(o.out)o.said=q}};
  return o}
async function rlStep(edit,then){
  if(RLSTEP.on)return false;const sid=ui.sId,O=rlOnce(edit);let ok=false,bad='';
  if(rlMkCut()){rlReceipt({word:'Not this time',name:RL_STEPOFF,bad:true});return false}
  RLSTEP.on=true;const t0=Date.now(),slow=setInterval(()=>{if(Date.now()-t0>500)rlStepSay(RLS.unsure[sid]?'The internet was lost in the middle of this. It is checked as soon as you are connected again. Keep this page open.':rlMkOff()?'No internet connection. Still trying…':'Saving…')},100);
  try{await rlSafe(sid,[],p=>{O.run(p);return{}});ok=true}
  catch(e){if(e.mk==='stale')await rlMkStale(sid);else{if(!e.mk)console.warn('Step',e);bad=e.mk?'You no longer have what this needs.':'That did not go through. Check your connection and try again. Nothing was lost.'}}
  finally{RLSTEP.on=false;clearInterval(slow);rlStepSay('')}
  if(ui.sId!==sid)return ok;
  if(ok)RLSC.q.push(...O.said);
  if(ui.sTab!=='realm')return ok;
  if(ok)then(O.out);else{render();if(bad)rlReceipt({word:'Not this time',name:bad,bad:true})}
  return ok}
/* Something the student has earned already, such as the chest of a group fight. It is stored like a step, so an older tab can't take it back.
   But it is theirs whatever happens: without internet it goes into the save on this page, which is stored as soon as the line is back.
   O: rlOnce(edit). O.out says what they got as soon as it is known, which can be a moment before it is stored */
async function rlEarn(sid,O){
  for(let i=0;i<2&&!rlMkCut();i++)try{await rlSafe(sid,[],p=>{O.run(p);return{}});if(ui.sId===sid)RLSC.q.push(...O.said);return}
    catch(e){if(e.mk==='stale'&&await rlMkStale(sid))continue;if(!e.mk)console.warn('Earned',e);break}   // stale: the other tab's save is on this page now, and gets it too
  const p=RLS.cache[sid];if(!p)return;try{O.run(p)}catch(e){return}
  if(ui.sId===sid)RLSC.q.push(...O.said);rlSave(sid)}
// a line at the bottom while the answer takes longer than usual
function rlStepSay(t){let e=document.getElementById('rl-stepw');if(!t){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='rl-stepw';e.setAttribute('role','status');document.body.append(e)}
  if(e.dataset.t!==t){e.dataset.t=t;e.innerHTML='<i class="rlx-w"></i>'+esc(t)}}

/* ---------- while a trade or a step is on its way ----------
   What it takes is still in the save on this page. If something else used up the same gold or the same piece meanwhile, the page could not follow
   what was stored, and everything done since would be gone. So these buttons wait for it: a moment, or they say why not. */
const RL_STEPWAIT=['rlEquipG','rlUnequip','rlWho','rlBest','rlSetOn','rlOldGo','rlSktSell','rlMountGet','rlShopGet','rlOrdGive','rlCookGo','rlEat','rlSkt','rlTome'];
for(const k of RL_STEPWAIT){const f=REALM_ACTIONS[k];if(!f)continue;REALM_ACTIONS[k]=function(...a){const sid=ui.sId;if(!RLS.held[sid])return f.apply(this,a);
  const t0=Date.now(),go=()=>{if(ui.sId!==sid||ui.sTab!=='realm')return;if(!RLS.held[sid])return f.apply(this,a);
    if(Date.now()-t0>3000)return rlReceipt({word:'Not this time',name:'Your last trade is still on its way. Try again in a moment.',bad:true});setTimeout(go,50)};go()}}
(function(){const st=document.createElement('style');st.textContent='#rl-stepw{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9300;max-width:min(420px,88vw);box-sizing:border-box;padding:9px 16px;border-radius:14px;background:#1d1829;border:1.5px solid #ffd23f;color:#ffe9b0;font-weight:700;font-size:15px;line-height:1.3;text-align:center;pointer-events:none;box-shadow:0 8px 26px rgba(0,0,0,.55)}';document.head.append(st)})();

/* ---------- how an upgrade went ----------
   Albert, Dec 26, 2026: "upgrading gear should have more of an animation. Success and failures were hard to tell at first glance."
   It is stored already when this starts. The piece is hammered for a moment, then the answer fills the middle of the screen: a green check and rays, or a
   red or amber cross on a dull, cracked piece. A press skips the hammering, the next one closes it, and it closes by itself, so many tries in a row stay quick.
   g: the piece as it is now. r: 'ok', 'fail' or 'down'. then: draws the page behind it with the result */
const RLUPX={el:null,t:[],go:null};
function rlUpShow(g,r,then){if(RLUPX.el)RLUPX.end();
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,was=g.lv+(r==='ok'?-1:r==='down'?1:0),u=RL_STAT[g.m].p?'%':'',val=lv=>rlGearVal({...g,lv})+u,on=g.lv+1,sid=ui.sId,
    el=RLUPX.el=document.createElement('div'),later=(f,ms)=>RLUPX.t.push(setTimeout(f,ms)),bits=n=>Array.from({length:n},(_,i)=>`<i style="--a:${(i*360/n+(i%3)*7).toFixed(0)}deg;--d:${105+i*37%60}px;--s:${5+i*5%7}px"></i>`).join('');
  el.className='rl-upx';el.setAttribute('role','status');
  el.innerHTML=`<div class="b"><div class="s"><u></u><div class="k">${bits(12)}</div><div class="p">${rlGearTile({...g,lv:was})}<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M52 2L44 24 57 39 41 58 52 74 45 98M57 39L78 47 97 41M41 58L22 62 4 78"/></svg></div></div></div>`;
  document.body.append(el);
  const show=()=>{RLUPX.go=null;for(const t of RLUPX.t.splice(0))clearTimeout(t);if(ui.sId===sid&&ui.sTab==='realm')then();
    el.querySelector('.p>.rl-gtile').outerHTML=rlGearTile(g);el.className='rl-upx done '+r;
    el.querySelector('.b').insertAdjacentHTML('beforeend',`<div class="w"><span>${r==='ok'?'✓':'✕'}</span>${r==='ok'?'Success!':'Failed'}</div><div class="n num">${r==='fail'?`Still +${g.lv}`:`+${was} <em>→</em> <b>+${g.lv}</b>`}</div><div class="d num">${r==='fail'?'':val(was)===val(g.lv)?'':`${RL_STAT[g.m].n} ${val(was)} → <b>${val(g.lv)}</b>`}${r==='ok'&&g.lv%3===0?'<b class="x">+1 bonus stat</b>':''}${r==='fail'&&on<=RL_UPMAX?`+${on} guarantee <b>${rlUpFails(g)}/${rlUpPity(on)}</b>`:''}</div>`);
    if(window.rlPressTap)rlPressTap(r==='ok'?'upok':r==='down'?'updown':'upfail');later(RLUPX.end,r==='ok'?1700:1900)};
  RLUPX.go=show;RLUPX.end=()=>{if(RLUPX.go)RLUPX.go();for(const t of RLUPX.t.splice(0))clearTimeout(t);RLUPX.el=null;el.classList.add('off');setTimeout(()=>el.remove(),180)};
  if(calm)show();else later(show,900)}
RLUPX.end=()=>{};
// any press belongs to the result while it is up
for(const k of['click','keydown'])addEventListener(k,e=>{if(!RLUPX.el||k==='keydown'&&(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'))return;e.preventDefault();e.stopImmediatePropagation();if(RLUPX.go)RLUPX.go();else RLUPX.end()},true);
(function(){const st=document.createElement('style');st.textContent=`
.rl-upx{position:fixed;inset:0;z-index:2147480600;display:grid;place-items:center;background:rgba(8,6,16,.87);color:#fff;text-align:center;cursor:pointer;animation:upxIn .15s;--c:#ffd98a}.rl-upx.ok{--c:#5fe3a1}.rl-upx.fail{--c:#ffb648}.rl-upx.down{--c:#ff5d5d}.rl-upx.off{opacity:0;pointer-events:none;transition:opacity .16s}
.rl-upx .b{display:flex;flex-direction:column;align-items:center;width:100%}.rl-upx .s{position:relative;width:148px;height:148px;margin-bottom:26px}
.rl-upx .p{position:relative;width:148px;animation:upxHit .3s ease-in-out 3 both}.rl-upx .p>.rl-gtile{width:148px;box-sizing:border-box;display:block}.rl-upx .p .rl-glv{font-size:30px}.rl-upx .p .rl-gst{font-size:15px}
.rl-upx .p>svg{position:absolute;inset:0;width:100%;height:100%;opacity:0;fill:none;stroke:#120d1c;stroke-width:3.5;stroke-linejoin:round;filter:drop-shadow(1px 1px 0 rgba(255,255,255,.35))}
.rl-upx u{position:absolute;left:50%;top:50%;width:460px;height:460px;margin:-230px;border-radius:50%;opacity:0;-webkit-mask:radial-gradient(closest-side,#000 25%,transparent);mask:radial-gradient(closest-side,#000 25%,transparent)}
.rl-upx .k i{position:absolute;left:50%;top:50%;width:var(--s);height:var(--s);margin:calc(var(--s)/-2);border-radius:50%;background:#ffd98a;animation:upxSpark .3s ease-out 3 both}
.rl-upx .w{display:flex;align-items:center;gap:14px;font:400 62px/1 var(--display);letter-spacing:.02em;text-transform:uppercase;color:var(--c);text-shadow:0 3px 0 rgba(0,0,0,.45);animation:upxWord .32s cubic-bezier(.2,.9,.3,1.4) both}
.rl-upx .w span{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--c);color:#14101f;font:900 32px/1 system-ui,sans-serif;text-shadow:none}
.rl-upx .n{margin-top:12px;font-size:34px;font-weight:800;line-height:1.1}.rl-upx .n b{color:var(--c)}.rl-upx em{font-style:normal;opacity:.7}.rl-upx .d{margin-top:8px;min-height:24px;font-size:18px;color:#d9d3e4}.rl-upx .d b{color:#fff}.rl-upx .d .x{display:block;margin-top:4px;color:#ffe27a}
.rl-upx.ok u{background:repeating-conic-gradient(from 4deg,rgba(95,227,161,.42) 0 8deg,transparent 15deg 30deg);animation:upxRay .45s ease-out both,upxTurn 40s linear infinite}
.rl-upx.ok .p{animation:upxPop .45s cubic-bezier(.2,.9,.3,1.4) both}.rl-upx.ok .rl-gtile{box-shadow:0 0 0 4px #5fe3a1,0 0 46px rgba(95,227,161,.75)}.rl-upx.ok .k i{background:#8affc4;animation:upxSpark .7s ease-out both}
.rl-upx:is(.fail,.down) .k i{opacity:0;animation:none}.rl-upx:is(.fail,.down) .rl-gtile{filter:grayscale(.85) brightness(.62);box-shadow:0 0 0 4px var(--c)}.rl-upx.fail .p{animation:upxNo .4s both}
.rl-upx.down .p{animation:upxFall .55s cubic-bezier(.3,.1,.4,1) both}.rl-upx.down .p>svg{opacity:1}.rl-upx.down{background:radial-gradient(rgba(70,6,14,.86),rgba(14,4,10,.88))}.rl-upx.fail .p>svg{opacity:0}
@keyframes upxIn{from{opacity:0}}@keyframes upxHit{0%,100%{transform:none;filter:none}35%{transform:translateY(5px) scale(1.06,.9);filter:brightness(1.7)}60%{transform:translateY(-3px) scale(.98,1.04)}}
@keyframes upxSpark{0%,18%{opacity:0;transform:rotate(var(--a)) translateY(-50px)}30%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--d)*-1)) scale(.3)}}
@keyframes upxPop{0%{transform:scale(.8);filter:brightness(2.6)}100%{transform:none;filter:none}}@keyframes upxRay{from{opacity:0;scale:.3}to{opacity:1;scale:1}}@keyframes upxTurn{to{rotate:360deg}}
@keyframes upxNo{0%,100%{transform:none}20%{transform:translateX(-14px)}45%{transform:translateX(12px)}70%{transform:translateX(-7px)}}@keyframes upxFall{0%{transform:translateY(-26px)}45%{transform:translateY(8px) rotate(-7deg)}65%{transform:translateY(0) rotate(-3deg)}100%{transform:translateY(4px) rotate(-5deg)}}
@keyframes upxWord{from{opacity:0;transform:scale(1.7)}}
@media(max-width:600px){.rl-upx .w{font-size:46px;gap:10px}.rl-upx .w span{width:42px;height:42px;font-size:26px}}
@media(max-height:500px){.rl-upx .s,.rl-upx .p,.rl-upx .p>.rl-gtile{width:112px}.rl-upx .s{height:112px;margin-bottom:16px}.rl-upx u{width:320px;height:320px;margin:-160px}.rl-upx .w{font-size:44px}.rl-upx .w span{width:38px;height:38px;font-size:24px}.rl-upx .n{margin-top:8px;font-size:26px}.rl-upx .d{margin-top:4px;font-size:16px}}
@media(prefers-reduced-motion:reduce){.rl-upx,.rl-upx *{animation:none!important}.rl-upx.ok u{opacity:1}.rl-upx .k{display:none}}`;document.head.append(st)})();
