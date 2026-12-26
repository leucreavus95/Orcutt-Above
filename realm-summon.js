"use strict";
/* ================================================================
   SUMMONING ON SCREEN
   The Summon window: a hall with a stone gate, and this week's champion
   standing in front of it in 3D. And the scene after a summon: the gate
   lights up in the color of the best champion that comes, then he stands
   there, or ten cards turn over. The rules are in realm-core.js (rlSummon).
   The hall is built in code by tools/summon/hall.js (art/summon-hall.webp,
   art/summon-sky.webp). Loaded after realm-rise.js.
   ================================================================ */

// the hall. Everything in it is placed in parts of its size, so it stays in place on every screen. id: who stands on the dais
function rlSumHall(key,id,st,more=''){BH_AZ[key]={side:true,turn:Math.PI+.3,want:Math.PI,x:0,z:0,el:0,t:performance.now()};
  if(id)setTimeout(rlSumFit,0,key,id+st);
  return`<div class="sm-hall"><img class="sm-pic" src="art/summon-hall.webp" alt=""><img class="sm-sky" src="art/summon-sky.webp" alt=""><i class="sm-glow"></i><i class="sm-beam"></i>
   ${id?`<div class="rlb-u hero e" id="rlu-${key}" data-who="${id+st}" data-room="1.35"><div class="rlb-spr">${rlHeroBody(id,crStage(st))}</div></div>`:''}${more}</div>`}

// How far a champion reaches above his feet and to the sides, antlers, wings and weapon included, as parts of his canvas. He is drawn smaller
// where that would leave the screen. It is measured a few times while he stands, because he sways; his moves don't count
const RLSUM={r:{},w:document.createElement('canvas')};
function rlSumFit(key,who,n=0){const u=document.getElementById('rlu-'+key),cv=u&&u.querySelector('.rl-artcv'),box=u&&u.closest('.sm-stage,.sm-show');if(!cv||n>90)return;const moves=window.RlFig3d&&RlFig3d.has(key)&&RlFig3d.busy();
  if(cv.width>8&&!moves&&(n<8||!RLSUM.r[who])){const W=RLSUM.w,w=W.getContext('2d',{willReadFrequently:true}),B=140,H=105;W.width=B;W.height=H;w.drawImage(cv,0,0,B,H);const d=w.getImageData(0,0,B,H).data;let t=0,x=0;
    for(let q=0;q<B*H;q++)if(d[q*4+3]>150){t=Math.max(t,308/420-(q/B|0)/H);x=Math.max(x,Math.abs(q%B/B-260/560))}
    if(t>.1){const m=RLSUM.r[who]||[0,0];RLSUM.r[who]=[Math.max(m[0],t),Math.max(m[1],x)]}}
  const m=RLSUM.r[who];if(m){const spr=cv.closest('.rlb-spr'),b=box.getBoundingClientRect(),v=u.getBoundingClientRect(),foot=v.top+v.height*.95-b.top,mid=v.left+v.width/2-b.left,cw=v.width*7/3,ch=v.height*1.75;
    spr.style.transform=`scale(${Math.min(1,foot*.95/(m[0]*ch),(Math.min(mid,b.width-mid)-8)/(m[1]*cw)).toFixed(3)})`;u.classList.add('fit')}
  if(n<8||!m)setTimeout(rlSumFit,m?200:120,key,who,n+1)}
addEventListener('resize',()=>{for(const k of['sumF','pull']){const u=document.getElementById('rlu-'+k);if(u)rlSumFit(k,u.dataset.who,9)}});

/* ---------- the window ---------- */
// the chance of every rarity in percent, from one star up (Albert, Dec 26, 2026)
function rlSumOdds(R){const L=[1,2,3,4,5].filter(r=>+R[r]>0),tot=L.reduce((a,r)=>a+(+R[r]),0);
  return L.map(r=>{const v=R[r]/tot*100;return[r,v<10?Math.round(v*10)/10:Math.round(v)]})}
// what a stone brings, in words
const rlStoneSay=k=>{const r=rlStoneMin(k);return r===1?'Any rarity':r>=5?`Always ${r===5?'legendary':'mythical'}`:`${RL_RAR[r][0]} or higher`};
function rlSummonView(s,p){
  if(typeof rlSfxNeed==='function')rlSfxNeed('summon');
  // white is always there, so that a student without a stone sees what one looks like
  const c=rlCfg(),f=RL_H[rlFeatured()],have=rlStonesOf(p),L=have.includes('stones')?have:['stones',...have],on=L.includes(rlUI().stone)?rlUI().stone:have[0]||'stones',most=c.sure[on]||0,left=Math.max(1,most-rlSureOf(p,on)),next=rlStoneNext(s),
    buy=(n,say)=>`<button class="btn pri sm-buy" data-a="rlSummonStone" data-v="${on}" data-n="${n}" ${p[on]>=n&&!RLPULL.busy?'':'disabled'}><span><b>Summon ×${n}</b><small>${say}</small></span><span class="num">${RL_ICON[on]}${n}</span></button>`;
  return`<div class="sm-win"><div class="sm-stage">${rlSumHall('sumF',f.id,1,`<button class="sm-tap" data-a="rlSumMove" title="Tap to see a move" aria-label="${esc(f.n)}: see a move"></button>`)}
    <div class="sm-name"><p class="rl-kicker">Featured this week</p><h3>${esc(f.n)}</h3>${rlStars(f.r)}<p>${RL_ROLE[f.role]} · ${esc(rlLeadText(f))}</p></div></div>
   <div class="sm-side"><div class="sm-pay" role="group" aria-label="Summon with">${L.map(k=>`<button data-a="rlSumPay" data-v="${k}" aria-pressed="${k===on}" aria-label="${rlGotName(k,p[k])}, ${p[k]}">${RL_ICON[k]}<b class="num">×${rlNum(p[k])}</b></button>`).join('')}${have.length||!next?'':`<p class="muted">Next stone in ${rlPlural(next,'class point')}</p>`}</div>
    ${buy(1,rlStoneSay(on))}${buy(10,most&&most<=10?'At least one 5★':RL_STONES[on].r<4?'At least one 4★ or 5★':rlStoneSay(on))}
    <p class="sm-off">${RL_SUMOFF}</p>
    <div class="rates">${rlSumOdds(rlStoneRates(on)).map(([r,v])=>`<div style="--c:${RL_RAR[r][1]}"><b class="num">${v}%</b><span class="rl-stars">${'★'.repeat(r)}</span></div>`).join('')}</div>
    ${most>0?`<div class="sm-pity"><div><span>5★ guaranteed</span><b class="num">${left===1?'next summon':`within ${left}`}</b></div><div class="bar"><i style="width:${Math.min(100,(most-left)/most*100)}%"></i></div></div>`:''}</div></div>`;
}
/* ---------- stones move in one safe step (rlSafe, realm-market.js) ----------
   A summon and the stones from class points are stored first and shown afterwards. So no stone is lost or counted twice when the page
   closes or the Realm is open in two tabs, and nobody can look at a summon without internet, load the page again and have the stone back. */
const RL_SUMOFF='No internet connection. You can summon again when it’s back.',RLBANK={on:false,t:0};
async function rlSummonNow(k,n){
  const sid=ui.sId;let out=null,bad='';
  if(rlMkCut()){rlReceipt({word:'Not this time',name:RL_SUMOFF,bad:true});return}
  RLPULL.busy=true;render();
  try{await rlSafe(sid,[],p=>{const x=rlStoneUse(p,k,n,out&&out.map(o=>o.id));if(!x)throw rlMkErr('short');out=x;return{}});rlQ(RLS.cache[sid],'summon',{n});rlSave(sid)}
  catch(e){out=null;if(e.mk==='stale')await rlMkStale(sid);else{if(!e.mk)console.warn('Summon',e);bad=e.mk?'You no longer have this stone.':'That did not go through. Check your connection and try again. You still have your stones.'}}
  RLPULL.busy=false;if(ui.sId!==sid||ui.sTab!=='realm')return;
  render();if(bad)rlReceipt({word:'Not this time',name:bad,bad:true});
  // the student went into a fight while the line was slow: the scene would lie over it
  if(out){if(rlUI().b)toast(`Your summon: ${out.map(o=>crName(o.id,o.st)).join(', ')}`,null,5000);else rlPull(out)}}
// class points fill s.gemBank, 100 for a white stone. What is taken out of it and the stones in the save change together
async function rlBankTake(s){
  const sid=s.id,full=d=>Math.floor((d&&d.gemBank||0)/100+.001),again=()=>{clearTimeout(RLBANK.t);RLBANK.t=setTimeout(()=>{const x=S(sid);if(x&&ui.sId===sid&&ui.sTab==='realm'&&RLS.cache[sid])rlBankTake(x)},3000)};
  if(!full(s)||RLBANK.on)return;
  const said=n=>{rlUI().flash=`+${n} ${rlGotName('stones',n).toLowerCase()}`};
  if(!rlMkLive()){const n=full(s);RLS.cache[sid].stones+=n;s.gemBank=Math.max(0,s.gemBank-n*100);said(n);save();rlSave(sid);return}
  if(rlMkCut())return again();
  RLBANK.on=true;let n=0;const k='students/'+sid;
  try{await rlSafe(sid,[k],(p,docs)=>{n=full(docs[k]);if(!n)throw rlMkErr('gone');p.stones+=n;return{[k]:{gemBank:Math.max(0,docs[k].gemBank-n*100)}}})}
  catch(e){n=0;if(e.mk==='stale')await rlMkStale(sid);else if(!e.mk)console.warn('Stones from class points',e)}
  RLBANK.on=false;again();   // the student's record arrives a moment later without the points that were taken
  if(n&&ui.sId===sid&&ui.sTab==='realm'){said(n);if(!rlUI().b)render()}}
/* What the teacher sent: champions (heroGift, 'id@stage@number') and thank-you letters for bug reports (bugMail, realm-bug.js). It leaves the student's
   record and comes into the save in the same step, so nothing is lost when the page closes in between. The teacher's page may send a gift once
   more, because it still had it in its list: the save remembers the last numbers (p.gifts), and each one counts once */
const RLGIFT={on:false,t:0},rlGiftNo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function rlGiftOpen(p,d){const L=x=>Array.isArray(x)?x:[],had=p.gifts||[],names=[];
  for(const g of L(d.heroGift)){const no=String(g).split('@')[2];if(no&&had.includes(no))continue;if(no)had.push(no);const n=rlGiftHero(p,g);if(n)names.push(n)}
  if(had.length)p.gifts=had.slice(-40);
  return{names,mail:rlBugMail(p,L(d.bugMail))}}
async function rlGiftTake(s){
  const sid=s.id,any=d=>!!d&&['heroGift','bugMail'].some(k=>Array.isArray(d[k])&&d[k].length),again=()=>{clearTimeout(RLGIFT.t);RLGIFT.t=setTimeout(()=>{const x=S(sid);if(x&&ui.sId===sid&&ui.sTab==='realm'&&RLS.cache[sid])rlGiftTake(x)},3000)};
  if(!any(s)||RLGIFT.on)return;
  const said=o=>{const t=[o.names.length&&`Your teacher gave you ${o.names.join(', ')}!`,o.mail&&'You have mail: a thank-you for your bug report'].filter(Boolean).join(' ');if(t)rlUI().flash=t;return!!t};
  if(!rlMkLive()){said(rlGiftOpen(RLS.cache[sid],s));s.heroGift=[];s.bugMail=[];save();rlSave(sid);return}
  if(rlMkCut())return again();
  RLGIFT.on=true;let out=null;const k='students/'+sid;
  try{await rlSafe(sid,[k],(p,docs)=>{const d=docs[k];if(!any(d))throw rlMkErr('gone');out=rlGiftOpen(p,d);return{[k]:{heroGift:[],bugMail:[]}}})}
  catch(e){out=null;if(e.mk==='stale')await rlMkStale(sid);else if(!e.mk)console.warn('Gifts',e)}
  RLGIFT.on=false;again();   // as in rlBankTake: the record arrives a moment later without what was taken
  if(out&&ui.sId===sid&&ui.sTab==='realm'&&said(out)&&!rlUI().b)render()}
let rlSumK=0;
Object.assign(REALM_ACTIONS,{
  // which stone the next summon uses
  rlSumPay(d){rlUI().stone=d.v||null;render();const b=document.querySelector(`.sm-pay [data-v="${d.v}"]`);if(b)b.focus({preventScroll:true})},
  rlSummonStone(d){const n=+d.n||1;if(!RLPULL.el&&!RLPULL.busy&&rlStoneOn(d.v)&&P_()[d.v]>=n)return rlSummonNow(d.v,n)},
  // the featured champion shows his three moves, one after another
  rlSumMove(){const cv=document.querySelector('#rlu-sumF .rl-artcv');if(!cv||!window.RlFig3d||!RlFig3d.has('sumF'))return;RlFig3d.cast(cv,rlSumK++%3,.6)}
});

/* ---------- the scene after a summon ---------- */
const RLPULL={el:null,t:[],busy:false,snd:null};
function rlPullEnd(){RLPULL.t.forEach(clearTimeout);RLPULL.t=[];if(RLPULL.snd)rlSfxFade(RLPULL.snd);RLPULL.snd=null;if(RLPULL.el)RLPULL.el.remove();RLPULL.el=null;delete BH_AZ.pull}
// then: what follows once it is closed (the first ten, realm-story.js); a card opens nothing there. out: what rlSummon returned. Champions who reached a new stage get their own scene afterwards (rlRise)
function rlPull(out,then){rlPullEnd();const top=Math.max(...out.map(o=>RL_H[o.id].r)),one=out.length===1?out[0]:null,H=one&&RL_H[one.id],el=RLPULL.el=document.createElement('div'),sfx=(n,o)=>typeof rlSfx==='function'?rlSfx(n,o):null,hush=()=>{if(RLPULL.snd)rlSfxFade(RLPULL.snd);RLPULL.snd=null},
   first=()=>sfx(top>=4?'great':'show'),at=(ms,f)=>RLPULL.t.push(setTimeout(()=>{if(RLPULL.el===el)f()},ms));
  const what=o=>o.note==='new'?'New champion!':o.note==='stage'?`Stage ${o.st}!`:`${RL_ICON['sk'+Math.min(5,RL_H[o.id].r)]} Skill Tome`,col=r=>RL_RAR[r][1];
  // the best one turns over last
  const L=out.slice().sort((a,b)=>RL_H[a.id].r-RL_H[b.id].r);
  el.className='sm-show'+(one?' one':' ten');el.tabIndex=-1;el.style.setProperty('--c',col(top));el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',one?`${H.n}, ${RL_RAR[H.r][0]}`:'Ten champions');
  el.innerHTML=`${rlSumHall('pull',one&&one.id,one?one.st:1)}<i class="sm-flash"></i>${one?`<div class="sm-say">${rlRarTag(H.r)}<h2>${esc(crName(one.id,one.st))}</h2>${rlStars(H.r)}<p>${what(one)}</p><button class="btn pri" data-space data-sm="done">Continue</button></div>`
   :`<div class="sm-ten">${L.map((o,i)=>{const h=RL_H[o.id];return`<button class="sm-card r${h.r}" data-sm="hero" data-v="${o.id}" style="--c:${col(h.r)}" aria-label="${esc(h.n)}, ${h.r} stars"><span class="sm-turn"><span class="sm-face"><span class="rl-pframe r${h.r}">${rlHeroSVG(o.id,{motes:false})}</span><b>${esc(h.n)}</b>${rlStars(h.r)}<small>${what(o)}</small></span><span class="sm-back"><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-8.500L1.500-3.600 5-5 3.600-1.500 8.500 0 3.600 1.500 5 5 1.500 3.600 0 8.500-1.500 3.600-5 5-3.600 1.500-8.500 0-3.600-1.500-5-5-1.500-3.600z"/></svg></span></span></button>`}).join('')}</div><div class="sm-say"><button class="btn pri" data-space data-sm="done">Continue</button></div>`}
   <button class="btn sm rs-skip" data-space data-sm="skip">Skip${rlSpaceKey()}</button>`;
  document.body.appendChild(el);el.focus({preventScroll:true});
  const done=()=>{if(el.classList.contains('done'))return;el.classList.add('done');el.querySelector('.rs-skip').remove();el.querySelector('[data-sm=done]').focus({preventScroll:true})},
    cards=[...el.querySelectorAll('.sm-card')],turn=b=>b.classList.add('up'),
    close=id=>{rlPullEnd();if(then)return then();if(id)REALM_ACTIONS.rlHero({v:id});rlRise(out)},
    // he is there, or the picture that stands in for him is
    here=()=>!one||window.RlFig3d&&RlFig3d.has('pull')&&!!RLSUM.r[one.id+one.st],
    show=()=>{el.classList.add('show');hush();first();
      if(one){at(STILL?0:350,()=>{const cv=el.querySelector('.rl-artcv');if(cv&&here()&&!STILL)RlFig3d.cast(cv,0,.6)});at(STILL?0:900,done)}
      else{cards.forEach((b,i)=>at(STILL?0:450+i*170+(i===9&&top>=4?450:0),()=>{turn(b);if(!STILL)sfx(RL_H[L[i].id].r>=4?'turnhi':'turn',{rate:.94+Math.random()*.12})}));at(STILL?0:450+10*170+(top>=4?850:300),done)}};
  const wait=n=>{if(here()||n>18)return show();at(250,()=>wait(n+1))};
  el.onclick=e=>{const b=e.target.closest('[data-sm]'),k=b&&b.dataset.sm;if(k==='done')close();else if(k==='hero'&&el.classList.contains('done'))close(b.dataset.v);
    else if(k==='skip'){RLPULL.t.forEach(clearTimeout);RLPULL.t=[];hush();if(!el.classList.contains('show'))first();el.classList.add('show','quick');cards.forEach(turn);done()}};
  el.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close()};
  // it grows while the gate lights up. In the very first summon the recording may arrive a moment later
  if(typeof rlSfxNeed==='function')rlSfxNeed('summon');if(!STILL)for(const ms of[0,200,400,700])at(ms,()=>{if(!RLPULL.snd&&!el.classList.contains('show'))RLPULL.snd=sfx('call')});
  requestAnimationFrame(()=>el.classList.add('call'));at(STILL?0:1500,()=>wait(0))}

(function(){const e=document.createElement('style');e.textContent=`
.sm-hall{--c:#a98bff;position:absolute;left:50%;top:50%;height:max(100cqh,42cqw);aspect-ratio:2.4;transform:translate(-50%,-50%)}
.sm-hall>img,.sm-hall>i{position:absolute;display:block;pointer-events:none}.sm-pic{inset:0;width:100%;height:100%}
.sm-sky{left:50%;top:39.96%;width:22%;margin:-11% 0 0 -11%;animation:smSky 140s linear infinite}@keyframes smSky{to{transform:rotate(-360deg)}}
.sm-glow{left:50%;top:39.96%;width:36%;aspect-ratio:1;margin:-18% 0 0 -18%;border-radius:50%;background:radial-gradient(closest-side,var(--c),transparent);opacity:.2;animation:smGlow 5s ease-in-out infinite alternate}@keyframes smGlow{to{opacity:.42}}
.sm-beam{left:50%;bottom:27.500%;width:20%;height:90%;margin-left:-10%;opacity:0;mix-blend-mode:screen;background:radial-gradient(50% 3.500% at 50% 97%,#fff,var(--c) 45%,transparent),linear-gradient(90deg,transparent 8%,color-mix(in srgb,var(--c) 45%,transparent) 28%,var(--c) 40%,#fff 50%,var(--c) 60%,color-mix(in srgb,var(--c) 45%,transparent) 72%,transparent 92%);-webkit-mask:linear-gradient(transparent,#000 35%);mask:linear-gradient(transparent,#000 35%)}
.sm-hall .rlb-u{left:50%;top:75.250%;height:75%;pointer-events:none}.sm-hall .rlb-spr{animation:none!important;transition:none;transform-origin:50% 95%}.sm-hall .rlb-u:not(.fit){opacity:0!important}
.sm-hall .rl-artcv{filter:drop-shadow(0 0 14px rgba(190,170,255,.35))}
.rlm-win.m-summon .rlm-body{padding:0;overflow:hidden;background:#0b0918}
.sm-win{position:relative;flex:1;min-height:0;container-type:size;overflow:hidden}
.sm-stage{position:absolute;inset:0}.sm-win .sm-hall{left:calc(50cqw - 165px);height:max(100cqh,58cqw)}
.sm-tap{position:absolute;left:41%;width:18%;top:20%;height:54%;border:0;padding:0;background:none;cursor:pointer;border-radius:40px}.sm-tap:focus-visible{outline:3px solid #ffd23f}
.sm-show .rs-skip{position:absolute}
.sm-name{position:absolute;left:24px;top:20px;max-width:230px;color:#fff;text-shadow:0 2px 10px #0b0918,0 0 3px #0b0918;pointer-events:none}.sm-name :is(p,h3){margin:0}.sm-name h3{font-size:44px;line-height:1.1;margin:4px 0 0}.sm-name .rl-stars{font-size:20px}.sm-name p:last-child{margin-top:6px;font-size:16px}
.sm-side{position:absolute;right:20px;bottom:20px;width:330px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:16px;background:rgba(14,11,28,.86);border:1px solid rgba(255,255,255,.16)}
.sm-side>.row{gap:8px;flex-wrap:nowrap}.sm-side>.row .btn{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:8px;white-space:nowrap}.sm-pay p{margin:0 0 0 7px;align-self:center;font-size:14px}
.sm-off{display:none;margin:0;padding:14px;border-radius:10px;background:#8f1d2c;color:#fff;font-size:16px;line-height:1.35}.noline .sm-off{display:block}.noline .sm-buy{display:none!important}
.sm-buy{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:60px;padding:8px 18px;text-align:left}.sm-buy>span{display:flex;align-items:center}.sm-buy>span:first-child{flex-direction:column;align-items:flex-start;gap:3px}.sm-buy b{font-size:19px;line-height:1}.sm-buy small{font-size:13px;line-height:1;text-transform:none;letter-spacing:0;font-weight:700;opacity:.8}.sm-buy .num{font-size:18px;gap:4px}.sm-buy svg,.sm-buy .num img{margin:0;position:static}
.sm-side .rates{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sm-side .rates>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:10px;background:color-mix(in srgb,var(--c) 14%,transparent);box-shadow:inset 0 -3px var(--c)}.sm-side .rates b{font-size:19px;line-height:1.1}.sm-side .rates .rl-stars{font-size:12px;white-space:nowrap}
.sm-pay{display:flex;gap:5px}.sm-pay button{flex:1 1 0;min-width:0;max-width:84px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0 6px;border-radius:10px;border:2px solid transparent;background:rgba(255,255,255,.08);color:#fff;font:inherit;cursor:pointer}.sm-pay button[aria-pressed=true]{border-color:#ffd60a;background:rgba(255,214,10,.14)}.sm-pay button:focus-visible{outline:3px solid #fff}.sm-pay .rl-sts{width:28px;height:28px;margin:0}.sm-pay b{font-size:14px;line-height:1}.sm-buy .rl-sts{width:40px;height:40px}
.sm-pity>div:first-child{display:flex;justify-content:space-between;font-size:15px;margin-bottom:6px}.sm-pity .bar i{background:linear-gradient(90deg,#ffb347,#ff8a1f)}
@media(max-width:820px) and (min-height:501px){
.rlm-win.m-summon .rlm-body{overflow:auto}.sm-win{container-type:normal;overflow:visible;display:flex;flex-direction:column;flex:1 0 auto}.sm-stage{position:relative;inset:auto;flex:1 0 300px;container-type:size;overflow:hidden}.sm-win .sm-hall{left:50%;height:max(112cqh,42cqw);top:40%}
.sm-side{position:static;width:100%;border-radius:0;border-width:1px 0 0;padding:14px;gap:11px}}
@media(max-height:500px){.sm-side{right:10px;top:8px;bottom:auto;width:290px;max-height:calc(100% - 16px);overflow:auto;padding:10px 12px;gap:8px}.sm-win .sm-hall{left:calc(50cqw - 150px);top:39%;height:max(116cqh,58cqw)}.sm-buy{min-height:46px;padding:6px 14px}.sm-buy b{font-size:17px}.sm-side .rates>div{padding:4px}.sm-side .rates b{font-size:16px}.sm-pity>div:first-child{font-size:14px;margin-bottom:4px}}
@media(max-height:500px){.sm-pay button{padding:4px 0 3px;gap:2px}.sm-pay .rl-sts{width:22px;height:22px}.sm-buy .rl-sts{width:32px;height:32px}
.sm-side:has(.sm-pay){gap:6px;padding:8px 12px}.sm-side:has(.sm-pay) .sm-buy{min-height:42px;padding:4px 14px}.sm-side:has(.sm-pay) .rates{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}.sm-side:has(.sm-pay) .rates>div{padding:3px 0;min-width:0}.sm-side:has(.sm-pay) .rates .rl-stars{font-size:9px;letter-spacing:-.4px}.sm-side:has(.sm-pay) .see-open{min-height:32px;padding:3px}}
/* on phones the name stands below the champion, so wide ones have the whole hall */
@media(max-width:820px),(max-height:500px){.sm-name{left:0;right:0;top:auto;bottom:0;max-width:none;padding:26px 10px 8px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 10px;text-align:center;background:linear-gradient(transparent,rgba(11,9,24,.8) 45%)}.sm-name>p{width:100%}.sm-name h3{font-size:28px;margin:0}.sm-name .rl-stars{font-size:17px}.sm-name p:last-child{font-size:14px;margin:0}}
@media(max-height:500px){.sm-name{right:300px;background:radial-gradient(50% 100% at 50% 100%,rgba(11,9,24,.9),rgba(11,9,24,.6) 55%,transparent)}}

.sm-show{position:fixed;inset:0;z-index:9500;container-type:size;overflow:hidden;background:#0b0918;outline:none;color:#fff;animation:rsIn .3s both}
.sm-show .sm-hall{--c:inherit}.sm-show .sm-pic{transition:filter 1.3s}.sm-show.call:not(.show) .sm-pic{filter:brightness(.6)}
.sm-show .sm-glow{animation:none;opacity:.15;transform:scale(.6);transition:opacity 1.3s ease-in,transform 1.4s ease-in}.sm-show.call .sm-glow{opacity:1;transform:scale(1.25)}.sm-show.show .sm-glow{opacity:.6;transform:scale(1.1);transition-duration:.8s}
.sm-show .sm-sky{animation-duration:9s}.sm-show.show .sm-sky{animation-duration:140s}
.sm-show .sm-beam{transform:scaleX(.08);transition:opacity .5s .3s,transform 1.1s .4s ease-in}.sm-show.call .sm-beam{opacity:.95;transform:scaleX(1)}.sm-show.show .sm-beam{opacity:.28;transform:scaleX(1.25);transition:opacity .9s,transform .9s}.sm-show.ten.show .sm-beam{opacity:0}
.sm-flash{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 48%,#fff,var(--c) 35%,transparent 75%)}.sm-show.show .sm-flash{animation:smFlash .8s ease-out both}@keyframes smFlash{0%{opacity:0}12%{opacity:1}}
.sm-show .rlb-u{opacity:0;top:72%}.sm-show .rlb-u .rl-artcv{filter:brightness(5) saturate(.2) drop-shadow(0 0 26px var(--c));transition:filter .9s .15s}.sm-show.show .rlb-u{opacity:1}.sm-show.show .rlb-u .rl-artcv{filter:drop-shadow(0 0 14px var(--c))}
.sm-show.one .sm-hall{top:43%;height:max(114cqh,42cqw)}.sm-say{position:absolute;left:0;right:0;bottom:0;padding:60px 20px max(22px,3cqh);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;background:linear-gradient(transparent,rgba(11,9,24,.88) 45%);opacity:0;transform:translateY(12px);transition:opacity .4s,transform .4s;pointer-events:none}.sm-show.done .sm-say{opacity:1;transform:none;pointer-events:auto}
.sm-say h2{margin:2px 0 0;font-size:clamp(32px,6cqh,52px);line-height:1.05}.sm-say .rl-stars{font-size:22px}.sm-say p{margin:0;font-size:18px;font-weight:700}.sm-say .btn{margin-top:10px;min-width:170px}
.sm-show.ten.show .sm-hall{filter:brightness(.5);transition:filter .6s}
.sm-ten{--w:min(15cqw,24cqh,176px);position:absolute;left:0;right:0;top:0;bottom:84px;display:grid;grid-template-columns:repeat(5,var(--w));gap:14px;place-content:center;visibility:hidden;perspective:1200px}.sm-show.show .sm-ten{visibility:visible}.sm-ten~.sm-say{background:none;padding-top:0}
.sm-card{padding:0;border:0;background:none;color:#fff;font:inherit;cursor:default;opacity:0}.sm-show.done .sm-card{cursor:pointer}.sm-show.show .sm-card{opacity:1;animation:smDeal .4s ease-out both}@keyframes smDeal{from{opacity:0;transform:translateY(40px) scale(.7)}}
.sm-turn{position:relative;display:block;transform-style:preserve-3d;transform:rotateY(180deg);transition:transform .5s cubic-bezier(.3,1.3,.5,1)}.sm-card.up .sm-turn{transform:none}
.sm-face,.sm-back{backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:14px;border:2px solid var(--c);box-sizing:border-box}
.sm-face{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 6px 8px;background:#1a1722;line-height:1.25}.sm-face .rl-pframe{display:block;width:100%;box-sizing:border-box;margin-bottom:3px}.sm-face b{font-size:17px}.sm-face .rl-stars{font-size:13px}.sm-face small{display:flex;align-items:center;gap:3px;min-height:22px;font-size:13px;font-weight:700;color:#8ff0bf;white-space:nowrap}.sm-face small :is(svg,img){width:20px;height:20px;margin:0}
.sm-card:is(.r4,.r5).up .sm-face{box-shadow:0 0 26px -2px var(--c)}.sm-show.done .sm-card:hover .sm-face{border-color:#fff}
.sm-back{position:absolute;inset:0;transform:rotateY(180deg);display:grid;place-items:center;border-color:#e3ae4c;background:repeating-linear-gradient(90deg,#26247a 0 12%,#302e94 12% 25%)}.sm-back svg{width:56%;fill:#f0bf5c}
.sm-card:focus-visible .sm-face{outline:3px solid #ffd23f;outline-offset:2px}
.sm-show.quick *{transition:none!important}.sm-show.quick .sm-card,.sm-show.quick .sm-flash{animation:none!important}
@media(max-aspect-ratio:1/1){.sm-ten{--w:min(22cqw,17cqh);grid-template-columns:repeat(8,calc(var(--w)/2 - 4px));gap:10px 8px}.sm-card{grid-column:span 2}.sm-card:nth-child(9){grid-column:3/span 2}.sm-face{padding:4px 4px 6px}.sm-face b{font-size:15px}.sm-face .rl-stars{font-size:11px}.sm-face small{font-size:clamp(10.5px,3cqw,14px);letter-spacing:-.01em;gap:1px}.sm-show .rlb-u{height:min(75%,125cqw)}.sm-show.one .sm-hall{height:max(106cqh,42cqw);top:47%}}
@media(max-height:500px){.sm-ten{--w:min(13cqw,28cqh);gap:7px;bottom:46px}.sm-face{padding:3px 3px 4px}.sm-face b{font-size:13px}.sm-face .rl-stars{font-size:10px}.sm-face small{font-size:11px;min-height:15px}.sm-face small :is(svg,img){width:14px;height:14px}.sm-say{padding-bottom:7px;gap:0}.sm-say .btn{margin-top:4px;min-height:34px;padding:6px 16px}.sm-say .rl-stars{font-size:16px}.sm-say p{font-size:15px}.sm-say h2{font-size:28px}.sm-show.one .sm-say{left:auto;right:4%;width:250px;top:0;justify-content:center;background:none}.sm-show.one .sm-hall{top:50%;left:42%}}
@media(prefers-reduced-motion:reduce){.sm-hall *,.sm-show *{animation:none!important;transition:none!important}}`;document.head.appendChild(e)})();
