"use strict";
/* ================================================================
   CHAMPIONS TO LOOK AT, FROM THE SUMMON WINDOW
   Every champion of the Realm, summoned or not: standing in the hall in 3D at each stage, with his skills, and those skills played in
   the arena on four wooden training dummies. The arena is the real battle (realm-battle.js, rlAct), so a skill looks here exactly as it
   does in a fight; only nobody takes turns, nothing is asked, won, lost or saved, and after each skill everyone is as good as new.
   A battle with ctx.show is such a show. rlUI().see: {id, st} while the champions are open. Loaded after everything that changes the
   battle or the Summon window.
   ================================================================ */

const RL_SEELV=[1,10,25];   // the level each stage starts at: the numbers in the skill texts are the ones of that level
const rlSeeList=()=>RL_HEROES.slice().sort((a,b)=>b.r-a.r||a.n.localeCompare(b.n));
// a champion as he is at a stage, without gear
const rlSeeUnit=(id,st)=>{const lv=RL_SEELV[st-1];return{...rlHeroUnit(null,id,rlBaseStats(id,lv,st)),lv,st,name:crName(id,st),sk:rlStageSk(id,st)}};
const rlSeeText=(id,st,i)=>rlSkillText(RL_H[id],{...rlStageSk(id,st)[i],add:null},1,rlBaseStats(id,RL_SEELV[st-1],st));
const rlSeeStages=(st,a)=>`<div class="seg see-st" role="group" aria-label="Stage"><span>Stage</span>${[1,2,3].map(n=>`<button data-a="${a}" data-v="${n}" aria-pressed="${n===st}">${n}</button>`).join('')}</div>`;

/* ---------- in the window ---------- */
function rlSeeView(){const S=rlUI().see,H=RL_H[S.id],st=S.st;
  return`<div class="sm-win see"><div class="sm-stage">${rlSumHall('sumF',S.id,st,`<button class="sm-tap" data-a="rlSumMove" title="Tap to see a move" aria-label="${esc(H.n)}: see a move"></button>`)}
    <div class="sm-name"><h3>${esc(crName(S.id,st))}</h3>${rlStars(H.r)}<p>${RL_ROLE[H.role]}${H.ld?` · ${esc(rlLeadText(H))}`:''}</p>${rlSeeStages(st,'rlSeeSt')}</div>
    <div class="see-all" role="group" aria-label="Champions">${rlSeeList().map(h=>`<button data-a="rlSee" data-v="${h.id}" aria-pressed="${h.id===S.id}" title="${esc(h.n)}" aria-label="${esc(h.n)}, ${h.r} stars"><span class="rl-pframe r${h.r}">${rlHeroSVG(h.id,{motes:false})}</span></button>`).join('')}</div></div>
   <div class="sm-side"><div class="see-sks">${rlStageSk(S.id,st).map((k,i)=>`<button class="see-sk" data-a="rlSeeGo" data-v="${i}" ${k.pas?'disabled':''} aria-label="Watch ${esc(k.n)}">${rlSkIcon(S.id,RL_SEELV[st-1],i)}<b>${esc(k.n)}</b><span class="see-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><small>${esc(rlSeeText(S.id,st,i))}${k.add?` <em>${esc(k.add.s)}.</em>`:''}</small></button>`).join('')}</div>
    <div class="row"><button class="btn pri" data-a="rlSeeGo">Watch all skills</button><button class="btn" data-a="rlSeeX">Back</button></div></div></div>`}
const _rlSummonViewSee=rlSummonView;
rlSummonView=function(s,p){return rlUI().see?rlSeeView():_rlSummonViewSee(s,p).replace('<div class="rates">','<button class="btn see-open" data-a="rlSee">See all champions</button><div class="rates">')};
// the window always opens on summoning
const _rlMenuOpenSee=rlMenuOpen;rlMenuOpen=function(id){if(!rlUI().b)rlUI().see=null;return _rlMenuOpenSee(id)};
const _rlMenuKeySee=rlMenuKey;rlMenuKey=function(k){const R=rlUI();if(k==='Escape'&&(rlShowOn()||R.see&&R.v==='summon'&&!R.b)){REALM_ACTIONS[R.b?'rlbQuit':'rlSeeX']();return true}return _rlMenuKeySee(k)};

// a mouse wheel slides the row of faces too
addEventListener('wheel',e=>{const el=e.target.closest&&e.target.closest('.see-all');if(el&&!e.ctrlKey&&el.scrollWidth>el.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){el.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});

/* ---------- in the arena ---------- */
const rlShowOn=()=>{const b=rlUI().b;return b&&b.ctx.show?b:null};
// line: the skills to play, one after another
function rlShow(id,st,line){const s=S(ui.sId),p=P_(),me=rlSeeUnit(id,st),
    // a champion who helps others gets two friends beside him, from the student's own team
    pals=me.sk.some(k=>k.tg==='aA'||k.tg==='a1')?p.team.filter(q=>q!==id&&p.heroes[q]).slice(0,2).map(q=>rlSeeUnit(q,p.heroes[q].st)):[],
    // the dummies (the ones of the combat practice) hold out against the hardest skill, and their bars still show who strikes hard
    hit=Math.max(...me.sk.map(k=>(k.m||0)*(k.h||k.bounce||1)*(k.sc==='def'?me.stats.def:k.sc==='hp'?me.stats.hp*2:me.stats.atk))),
    foe=()=>{const u=rlMonUnit('dummy','wind',me.lv,{name:'Training Dummy'});u.stats={...u.stats,hp:Math.round(Math.max(hit*5,me.stats.atk*18)),res:0};return u};
  const foes=[foe(),foe(),foe(),foe()],team=pals.length>1?[pals[0],me,pals[1]]:[me,...pals];
  rlStartBattle(s,p,{show:id,st,stage:'arena',title:me.name},team,[foes]);rlUI().b.speed=1;Object.assign(rlUI().b,{line,see:team.indexOf(me)});rlbPanel()}
const rlShowMe=b=>b.B.side[0][b.see||0];
// everyone as good as new. hurt: friends who need the help of the next skill
function rlShowFresh(b,k){const B=b.B,me=rlShowMe(b),heals=k&&k.fx.some(f=>/^(heal|healT|regen|revive)$/.test(f[0]));B.status='go';B._acting=null;
  for(const u of B.all())Object.assign(u,{hp:u.maxHp,fx:[],shield:0,cds:[0,0,0],atb:0,alive:true,revived:false,reborn:false,tempo:0});
  if(heals)for(const u of B.side[0])u.hp=Math.round(u.maxHp*.4);
  if(k&&k.fx.some(f=>f[0]==='rez'||f[0]==='revive')){const f=B.side[0].find(u=>u!==me);if(f)Object.assign(f,{alive:false,hp:0})}
  rlbSync()}
const _rlbStepSee=rlbStep;
rlbStep=async function(){const b=rlShowOn();if(!b)return _rlbStepSee();if(b.busy)return;b.busy=true;const here=()=>rlUI().b===b;
  try{
    if(!b.stood){await new Promise(r=>setTimeout(r,30));for(let r;r!==rlbReady;){r=rlbReady;await r}b.stood=true;await rlbDelay(450)}
    while(here()&&b.line&&b.line.length){const i=b.now=b.line.shift(),me=rlShowMe(b),k=me.sk[i];rlbPanel();rlShowFresh(b,k);const down=b.B.side[0].find(u=>!u.alive);await rlbDelay(down?1500:250);if(!here())return;
      const foes=b.B.side[1],tid=k.tg==='e1'?foes[2].uid:k.tg==='a1'?(down||b.B.side[0].find(u=>u!==me)||me).uid:null;
      b.actor=me.uid;await rlbPlay(rlShowSure(()=>rlAct(b.B,me,i,tid,1)));if(!here())return;
      await rlbSettle();await rlbDelay(900);if(!here())return;b.actor=null;b.now=null;rlShowFresh(b);rlbPanel();await rlbDelay(350)}
  }finally{b.busy=false}
  if(here()&&b.line&&b.line.length)rlbStep()};
// what a skill can do to an enemy, it does here every time, so that everybody gets to see it
let rlSure=false;const rlShowSure=f=>{rlSure=true;try{return f()}finally{rlSure=false}};
const _rlApplyFxSee=rlApplyFx,_rlResistSee=rlResist;
rlApplyFx=function(B,src,tgt,f,...a){return _rlApplyFxSee(B,src,tgt,rlSure&&f.length>2&&(f[0]==='atbDown'||RL_FX[f[0]]&&!RL_FX[f[0]].buff)?[f[0],f[1],100,...f.slice(3)]:f,...a)};
rlResist=function(a,b){return!rlSure&&_rlResistSee(a,b)};

// four dummies side by side on an upright phone: smaller, or the ball of one is inside the target of the next
const _rlUnitStyleSee=rlUnitStyle;
rlUnitStyle=function(B,u){const h=_rlUnitStyleSee(B,u);return u.side&&rlShowOn()&&bhTall()?h.replace(/--s:([\d.]+)/,(_,n)=>`--s:${(n*.76).toFixed(2)}`):h};
const _rlBattleShellSee=rlBattleShell;
rlBattleShell=function(s,p){const h=_rlBattleShellSee(s,p),b=rlShowOn();if(!b)return h;
  return h.replace('class="rlb"','class="rlb show"').replace(/<div class="row">[\s\S]*?<\/div><\/div>\s*<div class="rlb-order"/,`<div class="row">${rlSeeStages(b.ctx.st,'rlShowSt')}${rlSoundBtn()}<button class="btn sm" data-a="rlbQuit">Back</button></div></div><div class="rlb-order"`)};
const _rlbPanelSee=rlbPanel;
rlbPanel=function(){const b=rlShowOn(),el=b&&document.getElementById('rlb-panel');if(!b)return _rlbPanelSee();if(!el)return;const{show:id,st}=b.ctx,H=RL_H[id],lv=RL_SEELV[st-1],i=b.now??b.last;if(b.now!=null)b.last=b.now;el.classList.add('skillbar');
  el.innerHTML=`<div class="rlb-who"><div class="rl-pframe r${H.r}">${rlHeroSVG(id,{st,motes:false})}</div><div class="rlb-hint"><b>${esc(i==null?crName(id,st):H.sk[i].n)}</b><span id="rlb-hint">${esc(i==null?'Tap a skill to watch it.':rlSeeText(id,st,i))}</span></div></div>
   <div class="rlb-skills">${rlStageSk(id,st).map((k,n)=>`<button class="rlb-sk ic${b.now===n?' on':''}" data-a="rlbSkill" data-v="${n}" ${k.pas?'disabled':''} aria-label="Watch ${esc(k.n)}">${rlSkIcon(id,lv,n)}<kbd>${'QWE'[n]}</kbd><b>${esc(k.n)}</b><span class="st">${k.pas?'Passive':b.now===n?'Playing':(b.line||[])[0]===n?'Next':'Watch'}</span>${rlSkFx(k)}</button>`).join('')}</div>`};
const _rlbSkillSee=REALM_ACTIONS.rlbSkill,_rlbQuitSee=REALM_ACTIONS.rlbQuit,_rlKeySee=rlKey;
rlKey=function(ev){const n=rlShowOn()&&!ev.repeat?'qwe'.indexOf(ev.key.toLowerCase()):-1;if(n>=0&&ev.key.length===1){REALM_ACTIONS.rlbSkill({v:n});return true}return _rlKeySee(ev)};
Object.assign(REALM_ACTIONS,{
  rlSee(d){const R=rlUI(),old=document.querySelector('.see-all'),x=old?old.scrollLeft:0,y=(document.querySelector('.see')||{}).parentNode;R.see={id:d.v||rlFeatured(),st:R.see?R.see.st:1};const t=y?y.scrollTop:0;render();const el=document.querySelector('.see-all');
    if(old)el.scrollLeft=x;const b=el.querySelector('[aria-pressed=true]');if(!old)el.scrollLeft=b.offsetLeft-el.clientWidth/2;else if(b.offsetLeft<el.scrollLeft+50||b.offsetLeft+b.offsetWidth>el.scrollLeft+el.clientWidth-50)el.scrollLeft=b.offsetLeft-el.clientWidth/2;if(y)document.querySelector('.see').parentNode.scrollTop=t;b.focus({preventScroll:true})},
  rlSeeSt(d){rlUI().see.st=+d.v;render()},
  rlSeeX(){rlUI().see=null;render()},
  rlSeeGo(d){const{id,st}=rlUI().see;rlSfxOn();rlShow(id,st,d.v==null?[0,1,2].filter(i=>!RL_H[id].sk[i].pas):[+d.v])},
  rlShowSt(d){const b=rlShowOn(),st=+d.v;if(!b||st===b.ctx.st)return;rlUI().see.st=st;rlShow(b.ctx.show,st,[b.now??b.last??0])},
  rlbSkill(d){const b=rlShowOn();if(!b)return _rlbSkillSee(d);if(rlShowMe(b).sk[+d.v].pas)return;window.rlPressTap&&rlPressTap('skill');b.line=[+d.v];rlbPanel();rlbStep()},
  rlbQuit(...a){if(!rlShowOn())return _rlbQuitSee(...a);const R=rlUI();R.b=null;R.v='summon';render()}
});

(function(){const e=document.createElement('style');e.textContent=`
.see-st{display:inline-flex;align-items:center}.see-st span{padding:0 6px 0 10px;font-size:14px;font-weight:700}.sm-name .see-st{margin-top:10px;pointer-events:auto;text-shadow:none}
.see .sm-side{top:20px;bottom:20px;padding:12px;gap:10px}.see .sm-side>.row .btn+.btn{flex:0 0 84px}.see-sks{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:8px}
.see-sk{display:grid;grid-template-columns:46px 1fr 26px;gap:2px 10px;align-items:center;width:100%;padding:10px;text-align:left;color:#fff;font:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px}.see-sk:hover:not(:disabled),.see-sk:focus-visible{border-color:#ffd60a}
.see-sk .rl-skic{grid-row:1}.see-sk b{font-size:17px;line-height:1.15}.see-sk small{grid-column:1/-1;font-size:14px;line-height:1.4;color:#d6d0e4;margin-top:4px}.see-sk em{font-style:normal;color:#ffe27a}.see-play svg{display:block;width:26px;fill:#ffd60a}
.see .sm-hall{left:calc(50cqw - 175px);top:43%;height:max(108cqh,56cqw)}.see .sm-stage::after{content:'';position:absolute;inset:auto 0 0;height:26%;background:linear-gradient(transparent,rgba(11,9,24,.9) 45%);pointer-events:none}
.see-all{position:absolute;z-index:1;left:0;right:350px;bottom:0;display:grid;grid-template-columns:repeat(16,minmax(0,56px));justify-content:center;gap:6px;padding:0 14px 18px}
.see-all button{padding:0;border:0;background:none;border-radius:12px}.see-all .rl-pframe{display:block;width:100%;box-sizing:border-box}.see-all button[aria-pressed=true]{outline:3px solid #ffd23f;outline-offset:1px}.see-all button:focus-visible{outline:3px solid #fff}
.rlb.show .rlb-order{display:none}.rlb.show .rlb-who{max-width:330px;flex:1 1 300px}.rlb.show .rlb-hint span{font-size:14px;line-height:1.35;color:#e8e4f0}.rlb.show .rlb-skills{flex:2 1 400px}
@media(max-width:700px) and (min-height:501px){.rlb.show :is(.rlb-who,.rlb-skills){flex:none;max-width:none}.rlb.show .rlb-who{min-height:54px}}
/* no room for rows of faces under the champion: one row that slides sideways */
@media(max-width:820px),(max-height:800px){.see-all{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:56px;justify-content:start;overflow-x:auto;padding:4px 10px 10px}}
@media(max-width:820px),(max-height:500px){.see-all{right:0}.see .sm-stage::after{height:46%}.see .sm-name{bottom:72px;z-index:1;background:none}.see .sm-name .see-st{margin:4px 0 0}}
@media(max-width:820px) and (min-height:501px){.see .sm-stage{flex-basis:430px}.see .sm-hall{left:50%;top:31%;height:max(100cqh,42cqw)}.see .sm-side{top:auto;bottom:auto}.see-sks{overflow:visible}}
@media(max-height:500px){.see .sm-hall{left:calc(50cqw - 150px);top:39%;height:max(112cqh,56cqw)}.see .sm-name{left:12px;right:auto;top:10px;bottom:auto;width:130px;padding:0;display:block;text-align:left}.see .sm-name h3{font-size:21px;line-height:1.1}.see .sm-name p{display:none}.see-all{right:300px;grid-auto-columns:46px}.see .sm-side{top:8px;bottom:8px;max-height:none}}`;document.head.appendChild(e)})();
