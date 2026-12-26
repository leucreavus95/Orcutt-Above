"use strict";
/* ================================================================
   MAIL: letters with rewards in them. rlMailSend(p,{...}) puts one in a
   student's own save (p.mail), and it waits there until they collect it.
   A letter: {i, k, n, tx, rw, at, got}. k: a key that keeps the same letter
   from being sent twice. n: its title. tx: one line. rw: what rlReward
   understands (gems, gold, tomes, core, summon stones ...). at: when it came. got: collected.
   A new letter is one call; nothing else has to know about it.
   ================================================================ */
const RL_MAILMAX=30;
const rlMail=p=>p.mail||(p.mail=[]);
function rlMailSend(p,m){const L=rlMail(p);if(m.k&&L.some(x=>x.k===m.k))return false;
  L.unshift({i:(L[0]?L[0].i:0)+1,...m,at:rlNow()});
  // letters that are already collected go first when the box is full; a reward is never thrown away
  for(let n=L.length-1;n>0&&L.length>RL_MAILMAX;n--)if(L[n].got)L.splice(n,1);
  return true}
const rlMailNew=p=>rlMail(p).filter(m=>!m.got).length;
function rlMailTake(p,i){const m=rlMail(p).find(x=>x.i===i);if(!m||m.got)return null;m.got=1;return rlReward(p,m.rw)}
const rlMailRow=rw=>[['gems',RL_ICON.gems],['tomes',RL_ICON.tomes],['gold',RL_ICON.gold],...[1,2,3,4,5].map(r=>['sk'+r,RL_ICON['sk'+r]])].filter(([k])=>rw[k]).map(([k,ic])=>`<span title="${rlGotName(k,rw[k])}">${ic}<b class="num">${rlNum(rw[k])}</b></span>`).join('')+Object.keys(RL_STONES).filter(k=>rw[k]).map(k=>`<span title="${esc(RL_STONES[k].n)}"><img src="art/items/${RL_STONES[k].pic}.webp" alt=""><b class="num">${rw[k]}</b></span>`).join('')+(rw.core?`<span title="${esc(RL_MAT['core_'+rw.core[0]].n)}">${rlMatIcon('core_'+rw.core[0])}<b class="num">${rw.core[1]}</b></span>`:'');
const rlMailDate=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/Los_Angeles'});
function rlMailView(s,p){const L=rlMail(p),n=rlMailNew(p);if(!L.length)return'<p class="rl-nomail">No mail yet</p>';
  return`${n>1?`<div class="row"><button class="btn pri" data-a="rlMailAll">Collect all</button></div>`:''}<div class="rl-mails">${L.map(m=>`<div class="rl-letter${m.got?' got':''}"><img src="art/items/letter.webp" alt=""><div><b>${esc(m.n)}</b><small>${esc(m.tx||'')} <span>${rlMailDate(m.at)}</span></small><div class="rl-mrw">${rlMailRow(m.rw)}</div></div>${m.got?'<span class="good">Collected</span>':`<button class="btn pri" data-a="rlMailGet" data-v="${m.i}">Collect</button>`}</div>`).join('')}</div>`}
RL_MENUS.mail={n:'Mail',k:'KeyL',i:'<rect x="3" y="5.500" width="18" height="13" rx="2.200"/><path d="M3.600 7l8.400 6.400L20.400 7"/>',
  view:rlMailView,sub:(s,p)=>{const n=rlMailNew(p);return n?`${rlPlural(n,'letter')} to open`:'No new letters'},dot:(s,p)=>rlMailNew(p)>0};
Object.assign(REALM_ACTIONS,{
  rlMailGet(d){if(rlMailTake(P_(),+d.v)){rlSave(ui.sId);render()}},
  rlMailAll(){const p=P_();for(const m of rlMail(p))rlMailTake(p,m.i);rlSave(ui.sId);render()}});
(function(){const e=document.createElement('style');e.textContent=`
/* a village letterbox behind the letters (tools/menu/scenes.js) */
.rlm-win.m-mail .rlm-body{background:#1a1836 url(art/menu-mail.webp) 50% 62%/cover}.rlm-win.m-mail .rlm-body:not(:has(.rl-nomail)){background-image:linear-gradient(rgba(20,16,36,.62),rgba(20,16,36,.62)),url(art/menu-mail.webp)}
@media(max-height:500px){.rlm-win.m-mail .rlm-body{background-position-y:92%}}
.rl-nomail{margin:auto auto 0;padding:10px 26px;border-radius:999px;background:rgba(20,16,36,.84);font:400 24px/1.2 var(--display);letter-spacing:.03em;text-transform:uppercase}
.rl-mails{display:grid;gap:10px}.rl-letter{display:flex;gap:14px;align-items:center;padding:12px 14px;border-radius:12px;background:rgba(32,28,52,.92)}.rl-letter>img{width:60px;height:60px;object-fit:contain;flex:none}.rl-letter>div{flex:1;min-width:0}.rl-letter b{font-size:18px}.rl-letter small{display:block;font-size:14px;color:#d9d3e4}.rl-letter small span{color:#a9a3bb;margin-left:6px}.rl-letter.got{background:rgba(32,28,52,.75)}.rl-letter.got>:not(.good){opacity:.6}
.rl-mrw{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:6px}.rl-mrw>span{display:inline-flex;gap:6px;align-items:center}.rl-mrw .rl-mi{width:24px;height:24px}.rl-mrw img{width:28px;height:28px}.rl-mrw b{font-size:16px}
@media(max-width:560px){.rl-letter{flex-wrap:wrap}.rl-letter>img{width:44px;height:44px}.rl-letter>.btn{width:100%}}`;document.head.appendChild(e)})();
