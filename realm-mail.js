"use strict";
/* ================================================================
   MAIL: letters with rewards in them. rlMailSend(p,{...}) puts one in a
   student's own save (p.mail), and it waits there until they collect it.
   A letter: {i, k, n, tx, rw, at, got}. k: a key that keeps the same letter
   from being sent twice. n: its title. tx: one line. rw: what rlReward
   understands (gold, tomes, core, summon stones ...). at: when it came. got: collected.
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
/* A letter with something in it opens like a chest (Albert, Dec 26, 2026): it drops in, shakes, opens, and the cards of what was in it come out one by one.
   A press on the way shows everything at once, the next press closes it. art/mail-open.webp: 24 pictures of the letter opening, 6 in a row */
const RL_MAILPIC='art/mail-open.webp',rlMailPic=()=>rlMailPic.i||(rlMailPic.i=Object.assign(new Image(),{src:RL_MAILPIC}));
const rlMailSum=got=>got.reduce((L,g)=>{const o=g.k!=='gear'&&L.find(x=>x.k===g.k&&x.m===g.m);if(o)o.v+=g.v;else L.push({...g});return L},[]);
async function rlMailShow(t,d,got){render();if(!got.length)return;const sid=ui.sId;
  await Promise.race([rlMailPic().decode().catch(()=>{}),new Promise(r=>setTimeout(r,700))]);if(ui.sId!==sid||ui.sTab!=='realm')return;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,c={card:1,cls:'rl-mopen'+(calm?' now':''),t,s:'',d,got,top:'<div class="rl-mo" aria-hidden="true"><i></i><u></u><b></b></div>'};
  c.busy=calm?0:1550+130*got.length+250;rlScene(c);rlSceneShow();if(RLSC.on!==c)return;
  RLSC.el.querySelectorAll('.rl-ritem').forEach((e,i)=>{e.style.animationDelay=1.55+.13*i+'s'});RLSC.el.querySelector('.btn.pri').style.animationDelay=1.55+.13*got.length+'s';
  c.ring=()=>{c.ring=null;if(window.rlPressTap)rlPressTap('get')};setTimeout(()=>{if(RLSC.on===c&&c.ring)c.ring()},calm?0:1500)}
const rlMailBusy=()=>{const c=RLSC.on;if(!c||!c.busy||performance.now()-RLSC.at>=c.busy)return false;c.busy=0;RLSC.el.classList.add('now');if(c.ring)c.ring();return true};
document.addEventListener('click',e=>{if(RLSC.el&&RLSC.el.contains(e.target)&&rlMailBusy()){e.stopPropagation();e.preventDefault()}},true);
const _rlScNextM=REALM_ACTIONS.rlScNext;REALM_ACTIONS.rlScNext=function(...a){if(!rlMailBusy())return _rlScNextM.apply(this,a)};
const rlMailRow=rw=>[['tomes',RL_ICON.tomes],['gold',RL_ICON.gold],...[...[1,2,3,4,5].map(r=>'sk'+r),...Object.keys(RL_STONES)].map(k=>[k,RL_ICON[k]])].filter(([k])=>rw[k]).map(([k,ic])=>`<span title="${rlGotName(k,rw[k])}">${ic}<b class="num">${rlNum(rw[k])}</b></span>`).join('')+(rw.core?`<span title="${esc(RL_MAT['core_'+rw.core[0]].n)}">${rlMatIcon('core_'+rw.core[0])}<b class="num">${rw.core[1]}</b></span>`:'');
const rlMailDate=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/Los_Angeles'});
function rlMailView(s,p){rlMailPic();const L=rlMail(p),n=rlMailNew(p);if(!L.length)return'<p class="rl-nomail">No mail yet</p>';
  return`${n>1?`<div class="row"><button class="btn pri" data-a="rlMailAll">Collect all</button></div>`:''}<div class="rl-mails">${L.map(m=>`<div class="rl-letter${m.got?' got':''}"><img src="art/items/letter.webp" alt=""><div><b>${esc(m.n)}</b><small>${esc(m.tx||'')} <span>${rlMailDate(m.at)}</span></small><div class="rl-mrw">${rlMailRow(m.rw)}</div></div>${m.got?'<span class="good">Collected</span>':`<button class="btn pri" data-a="rlMailGet" data-v="${m.i}">Collect</button>`}</div>`).join('')}</div>`}
RL_MENUS.mail={n:'Mail',k:'KeyL',i:'<rect x="3" y="5.500" width="18" height="13" rx="2.200"/><path d="M3.600 7l8.400 6.400L20.400 7"/>',
  view:rlMailView,sub:(s,p)=>{const n=rlMailNew(p);return n?`${rlPlural(n,'letter')} to open`:'No new letters'},dot:(s,p)=>rlMailNew(p)>0};
Object.assign(REALM_ACTIONS,{
  // stored first, then shown as collected (rlStep in realm-step.js)
  rlMailGet(d){return rlStep(p=>{const m=rlMail(p).find(x=>x.i===+d.v),got=rlMailTake(p,+d.v);return got&&{m,got}},({m,got})=>rlMailShow(m.n,m.tx||'',got))},
  rlMailAll(){return rlStep(p=>{const L=rlMail(p).filter(m=>!m.got),got=L.flatMap(m=>rlMailTake(p,m.i)||[]);return L.length&&{n:L.length,got}},({n,got})=>rlMailShow(rlPlural(n,'letter')+' opened','',rlMailSum(got)))}});
(function(){const e=document.createElement('style');e.textContent=`
/* a village letterbox behind the letters (tools/menu/scenes.js) */
.rlm-win.m-mail .rlm-body{background:#1a1836 url(art/menu-mail.webp) 50% 62%/cover}.rlm-win.m-mail .rlm-body:not(:has(.rl-nomail)){background-image:linear-gradient(rgba(20,16,36,.62),rgba(20,16,36,.62)),url(art/menu-mail.webp)}
@media(max-height:500px){.rlm-win.m-mail .rlm-body{background-position-y:92%}}
.rl-nomail{margin:auto auto 0;padding:10px 26px;border-radius:999px;background:rgba(20,16,36,.84);font:400 24px/1.2 var(--display);letter-spacing:.03em;text-transform:uppercase}
.rl-mails{display:grid;gap:10px}.rl-letter{display:flex;gap:14px;align-items:center;padding:12px 14px;border-radius:12px;background:rgba(32,28,52,.92)}.rl-letter>img{width:60px;height:60px;object-fit:contain;flex:none}.rl-letter>div{flex:1;min-width:0}.rl-letter b{font-size:18px}.rl-letter small{display:block;font-size:14px;color:#d9d3e4}.rl-letter small span{color:#a9a3bb;margin-left:6px}.rl-letter.got{background:rgba(32,28,52,.75)}.rl-letter.got>:not(.good){opacity:.6}
.rl-mrw{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:6px}.rl-mrw>span{display:inline-flex;gap:6px;align-items:center}.rl-mrw .rl-mi{width:24px;height:24px}.rl-mrw .rl-sts{width:28px;height:28px}.rl-mrw b{font-size:16px}
/* the letter that opens */
.rl-mo{position:relative;width:220px;height:200px;margin:-8px 0 4px;pointer-events:none;animation:mlIn .42s cubic-bezier(.2,.9,.3,1.25) both}
.rl-mo b{position:absolute;inset:-10px 0;background:url(${RL_MAILPIC}) 0 0/600% 400%;animation:mlShake .42s .46s ease-in-out both,mlX .225s .9s steps(6,jump-none) 4 both,mlY .9s .9s steps(4,jump-none) both}
.rl-mo i,.rl-mo u{position:absolute;left:50%;top:44%;width:330px;height:330px;margin:-165px;border-radius:50%;opacity:0}
.rl-mo i{background:radial-gradient(closest-side,rgba(255,205,96,.62),rgba(255,180,60,.2) 48%,transparent);animation:mlGlow .7s 1.2s ease-out both}
.rl-mo u{background:repeating-conic-gradient(from 6deg,rgba(255,214,120,.34) 0 7deg,transparent 14deg 30deg);-webkit-mask:radial-gradient(closest-side,#000 25%,transparent);mask:radial-gradient(closest-side,#000 25%,transparent);animation:mlGlow .7s 1.2s ease-out both,mlTurn 40s linear infinite}
.rl-mopen .rl-card{overflow:hidden}.rl-mopen .rl-card>:not(.rl-mo){position:relative}.rl-mopen .rl-ritem{animation:mlDeal .42s cubic-bezier(.2,.8,.3,1.2) both}.rl-mopen .rl-card>.btn{animation:mlBtn .25s both}
@keyframes mlIn{from{opacity:0;transform:translateY(-70px) scale(.7)}}@keyframes mlShake{0%,100%{rotate:0deg}20%,60%{rotate:-6deg}40%,80%{rotate:6deg}}
@keyframes mlX{from{background-position-x:0%}to{background-position-x:100%}}@keyframes mlY{from{background-position-y:0%}to{background-position-y:100%}}
@keyframes mlGlow{from{opacity:0;scale:.35}to{opacity:1;scale:1}}@keyframes mlTurn{to{rotate:360deg}}@keyframes mlDeal{from{opacity:0;transform:translateY(-90px) scale(.35)}}@keyframes mlBtn{from{opacity:0}}
.rl-mopen.now :is(.rl-mo,.rl-mo b,.rl-mo i,.rl-ritem,.rl-card>.btn){animation:none!important}.rl-mopen.now .rl-mo b{background-position:100% 100%}.rl-mopen.now .rl-mo i,.rl-mopen.now .rl-mo u{opacity:1}.rl-mopen.now .rl-mo u{animation:mlTurn 40s linear infinite}
@media(prefers-reduced-motion:reduce){.rl-mopen .rl-mo u{animation:none!important}}
@media(max-height:500px){.rl-mo{width:112px;height:104px;margin:-6px 0 0}.rl-mo b{inset:-4px 0}.rl-mo i,.rl-mo u{width:200px;height:200px;margin:-100px}}
@media(max-width:560px){.rl-letter{flex-wrap:wrap}.rl-letter>img{width:44px;height:44px}.rl-letter>.btn{width:100%}}`;document.head.appendChild(e)})();
