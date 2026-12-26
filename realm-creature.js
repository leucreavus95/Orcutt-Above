"use strict";
/* ================================================================
   REALM CREATURES: the champions' names and stages, and how every
   fighter is put on the battlefield and on a card. Everyone is a 3D
   model or a picture of one (art/3d); nothing here draws a creature.
   Loaded after realm-battle.js. The champions' own cards and bodies
   are in realm-images.js.
   ================================================================ */
// the look of a stage (st, 1 to 3: realm-core.js), counted from 0
const crStage=st=>Math.max(0,Math.min(2,(st||1)-1));
const cf=v=>Math.round(v*10)/10;
// what stands on the field without being a fighter (Thornback's roots, realm-story.js): its space in the 240-wide box and its picture
const CR_CACHE={};
// cards already made (rlPort)
const RL_PC={};
function crMonGet(type){return CR_CACHE[type]}

/* ---------- names and stages ---------- */
// the stage of the student's own champion
function crSt(id){try{const p=typeof P_==='function'?P_():null;const m=p&&p.heroes&&p.heroes[id];return m?m.st:1}catch(e){return 1}}
function crName(id,st){const h=RL_H[id];if(!h)return'';const ev=h.ev||[h.n];return ev[crStage(st)]||h.n}

/* ---------- cards and battle bodies ---------- */
const rlMonReg=(type,el,reg)=>type==='papergolem'&&el==='dark'?'d':reg||rlFoeReg(el);
// a monster's card is a picture of its 3D model, in the color of its land (opt.reg, or where the battle is). opt.art: a camp captain's own body. Pictures: art/3d/m-<monster>-<land>.webp,
// made with tools/mface.js. The bandit looks the same in every land
function rlMonSVG(type,el,boss,opt){const E=RL_EL[el],r=rlMonReg(type,el,opt&&opt.reg),u='mb'+type+el+(opt&&opt.art||'');
  return`<svg class="rl-port rl-mon cr-port${boss?' rl-mboss':''}" viewBox="0 0 200 220" role="img" aria-label="${opt&&opt.name||(RL_MON[type]?RL_MON[type].n:'Monster')}"><defs><radialGradient id="${u}bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${E.l}" stop-opacity=".9"/><stop offset=".55" stop-color="${E.c}" stop-opacity=".5"/><stop offset="1" stop-color="${E.d}"/></radialGradient></defs><rect width="200" height="220" fill="#0f0d14"/><rect width="200" height="220" fill="url(#${u}bg)"/><image href="${type==='root'?'models/realm/root-living':`art/3d/m-${opt&&opt.art||type}-${opt&&opt.art==='cap_bandit'?'g':r}`}.webp?2" width="200" height="220"/></svg>`}
function rlPort(u){const hero=u.kind==='hero',k=hero?'h'+u.id+crStage(u.st):'m'+u.id+u.el+rlMonReg(u.id,u.el)+(u.boss?1:0)+(u.art||'');return RL_PC[k]||(RL_PC[k]=hero?rlHeroSVG(u.id,{motes:false,st:u.st}):rlMonSVG(u.id,u.el,u.boss,{art:u.art}))}
// the space a fighter takes in the 240-wide box: champions stand about 224 tall
function crBoxOf(u){if(u.kind==='hero')return{box:[0,crStage(u.st)===2?0:6,240,228]};const D=RL_MON3D[rlMonArt(u)];return D?{box:[0,Math.max(0,228-D.tall),240,228]}:crMonGet(u.id)}
function rlbUnitEl(B,u,enter){const hero=u.kind==='hero';
  const spr=hero?rlHeroBody(u.id,u.st):RL_MON3D[u.id]?rlMonBody(u):`<svg class="rl-body" viewBox="0 0 240 240" role="img" aria-label="${esc(u.name)}">${crMonGet(u.id).art}</svg>`;
  const c=crBoxOf(u),top=c?Math.max(0,c.box[1])/240:.2;
  return`<div class="rlb-u ${u.side?'e':'a'}${hero?' hero':' mon'}${u.boss?' rlboss':''}${enter?' enter':''}" id="rlu-${u.uid}" data-a="rlbTarget" data-v="${u.uid}" data-top="${cf(top)}" data-fx="${typeof fxKind==='function'?fxKind(u):''}"${u.id==='root'||u.id==='plate'?` data-prop="${u.id}" data-size="${u.co?1.35:1}"`:''} style="${rlUnitStyle(B,u)};--tt:${cf((1-top)*100)}%"><div class="rlb-ring"></div><div class="rlb-shadow"></div><div class="rlb-spr live">${spr}</div><div class="rlb-tag"><div class="rlb-nm">${rlElChip(u.el)}<b>${esc(u.name.replace(/,? the .*/,''))}</b><span class="num">${u.lv}</span></div><div class="rlb-chips"></div><div class="rlb-hp"><i class="hp"></i><i class="sh"></i><span class="num"></span></div></div></div>`}
// where a fighter is on the stage. Effects are drawn for the resting camera, and their canvas moves along with the camera (bhCamera in realm-view.js)
function rlbPt(uid,where){const st=document.getElementById('rlb-stage'),el=document.getElementById('rlu-'+uid);if(!st||!el)return null;const S=st.getBoundingClientRect(),sp=el.querySelector('.rlb-spr').getBoundingClientRect(),t=+el.dataset.top||0;
  const r=bhHere(uid,{x:sp.left-S.left,y:sp.top-S.top,w:sp.width,h:sp.height}),top=r.y+r.h*t,hh=r.h*(1-t);
  return{x:r.x+r.w/2,y:where==='head'?top+hh*.1:where==='foot'?r.y+r.h:top+hh*.5,w:r.w,h:hh}}
/* a champion's name follows its stage */
const _rlHeroUnit=rlHeroUnit;
rlHeroUnit=function(p,id,stats){const u=_rlHeroUnit(p,id,stats);u.name=crName(id,u.st);return u};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rlb-u.hero,.rlb-u.mon{aspect-ratio:1/1;height:calc(var(--h)*var(--s))}
.rlb-u.hero.e .rlb-spr svg{transform:scaleX(-1)}
.rlb-u.hero .rlb-tag,.rlb-u.mon .rlb-tag{bottom:calc(var(--tt) + 4px)}
.rlb-u .rlb-shadow{opacity:.55}
.rl-sil .crbg,.rl-sil .rl-mote{display:none}
.rl-sil .cr-port{filter:brightness(0) invert(.32)}
.cr-evo{display:flex;align-items:flex-start;gap:6px;flex-wrap:wrap}
.cr-evo .cr-evs{display:flex;flex-direction:column;align-items:center;gap:2px;width:84px}
.cr-evo .cr-evs .rl-pframe{width:84px}
.cr-evo .cr-evs.lock .rl-pframe{filter:grayscale(.85) brightness(.55)}
.cr-evo .cr-evs span{font-size:12px;text-align:center;line-height:1.2}
.cr-evo .arr{opacity:.6;font-size:18px;margin-top:34px}
`;document.head.appendChild(st)})();

/* ---------- the three stages on a champion's page ---------- */
function crEvoPath(id,st){const h=RL_H[id];if(!h||!h.ev)return'';const s=crStage(st);
  return`<div class="cr-evo" aria-label="Stages">${[0,1,2].map(i=>`${i?'<span class="arr" aria-hidden="true">→</span>':''}<div class="cr-evs${i>s?' lock':''}"><div class="rl-pframe r${h.r}">${rlHeroSVG(id,{st:i+1,motes:false})}</div><span><b>${esc(h.ev[i])}</b><br><span class="muted">${i<=s?'Stage '+(i+1):i===s+1?'Next copy':'2 copies'}</span></span></div>`).join('')}</div>`}
