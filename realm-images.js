"use strict";
/* ================================================================
   REALM HERO IMAGES: the champions' cards and battle bodies (all from
   their 3D models), and the simple skill effects.
   ================================================================ */
/* The simple skills, for when a champion's 3D figure can't play its own (realm-arenafx.js). Only champions with a 3D model.
   melee, meleeSk: he runs to the target (for these skills). slash, impact, impactSk: what his blow looks like.
   spell: for each form its colors (vp), where the shot starts (hand) and what each skill sends (bySkill). */
const RL_ART={
  fox:{melee:true,meleeSk:[true,false,false],slash:'fire',
    spell:[{vp:['#ffffff','#fff0b8','#ffb347','#e0461c'],hand:[118,92],support:'flameward',bySkill:[null,{shot:'art/fx-fox-ball1.webp',burst:'art/fx-fox-ball1.webp'},null]},
           {vp:['#ffffff','#fff0b8','#ffb347','#e0461c'],hand:[118,92],support:'flameward',bySkill:[null,{shot:'art/fx-fox-ball2.webp',burst:'art/fx-fox-ball2.webp'},null]},
           {vp:['#ffffff','#fff0b8','#ffb347','#e0461c'],hand:[118,92],support:'flameward',bySkill:[null,{shot:'art/fx-fox-ball3.webp',burst:'art/fx-fox-ball3.webp'},null]}]},
  turtle:{
    spell:[{vp:['#ffffff','#dffaff','#6fe0f5','#1a7fa8'],hand:[160,152],support:'ring',bySkill:[{shot:'art/fx-tt-spear1.webp',burst:'art/fx-tt-wave1.webp'},{burst:'art/fx-tt-wave1.webp',aoe:'sweep'},null]},
           {vp:['#ffffff','#dffaff','#6fe0f5','#1a7fa8'],hand:[160,152],support:'ring',bySkill:[{shot:'art/fx-tt-spear2.webp',burst:'art/fx-tt-wave2.webp'},{burst:'art/fx-tt-wave2.webp',aoe:'sweep'},null]},
           {vp:['#ffffff','#dffaff','#6fe0f5','#1a7fa8'],hand:[160,152],support:'ring',bySkill:[{shot:'art/fx-tt-spear3.webp',burst:'art/fx-tt-wave3.webp'},{burst:'art/fx-tt-wave3.webp',aoe:'sweep'},null]}]},
  ram:{melee:true,meleeSk:[true,false,false],impact:['art/fx-ram-rock1.webp','art/fx-ram-rock2.webp','art/fx-ram-rock3.webp'],
    spell:[{vp:['#fff6e0','#f3d9a8','#d98a4a','#5a3a22'],hand:[150,120],support:'ring',bySkill:[null,{shot:'art/fx-ram-shard1.webp'},null]},
           {vp:['#fff6e0','#f3d9a8','#d98a4a','#5a3a22'],hand:[150,120],support:'ring',bySkill:[null,{shot:'art/fx-ram-shard2.webp'},null]},
           {vp:['#fff6e0','#f3d9a8','#d98a4a','#5a3a22'],hand:[150,120],support:'ring',bySkill:[null,{shot:'art/fx-ram-shard3.webp'},null]}]},
  moth:{melee:true,meleeSk:[true,false,false],slash:'night',
    spell:[{vp:['#ffffff','#e6dcff','#a98bff','#3b2385'],hand:[150,125],bySkill:[null,{shot:'art/fx-moth-blade1.webp'},{burst:'art/fx-moth-moon1.webp',aoe:'sweep'}]},
           {vp:['#ffffff','#e6dcff','#a98bff','#3b2385'],hand:[150,125],bySkill:[null,{shot:'art/fx-moth-blade2.webp'},{burst:'art/fx-moth-moon2.webp',aoe:'sweep'}]},
           {vp:['#ffffff','#e6dcff','#a98bff','#3b2385'],hand:[150,125],bySkill:[null,{shot:'art/fx-moth-blade3.webp'},{burst:'art/fx-moth-moon3.webp',aoe:'sweep'}]}]},
  tree:{
    spell:[{vp:['#ffffff','#f4ffd0','#a8dc5a','#3d6e1e'],hand:[150,140],support:'ring',bySkill:[{shot:'art/fx-tree-root1.webp'},{shot:'art/fx-tree-seed1.webp',aoe:'fan'},null]},
           {vp:['#ffffff','#f4ffd0','#a8dc5a','#3d6e1e'],hand:[150,140],support:'ring',bySkill:[{shot:'art/fx-tree-root2.webp'},{shot:'art/fx-tree-seed2.webp',aoe:'fan'},null]},
           {vp:['#ffffff','#f4ffd0','#a8dc5a','#3d6e1e'],hand:[150,140],support:'ring',bySkill:[{shot:'art/fx-tree-root3.webp'},{shot:'art/fx-tree-seed3.webp',aoe:'fan'},null]}]},
  ice:{melee:true,meleeSk:[true,false,false],slash:'ice',
    spell:[{vp:['#ffffff','#e2f2ff','#7cc4ff','#1f4f9a'],hand:[150,140],support:'ring',bySkill:[null,{shot:'art/fx-ice-lance1.webp'},null]},
           {vp:['#ffffff','#e2f2ff','#7cc4ff','#1f4f9a'],hand:[150,140],support:'ring',bySkill:[null,{shot:'art/fx-ice-lance2.webp'},null]},
           {vp:['#ffffff','#e2f2ff','#7cc4ff','#1f4f9a'],hand:[150,140],support:'ring',bySkill:[null,{shot:'art/fx-ice-lance2.webp'},null]}]},
  mole:{melee:true,meleeSk:[true,false,true],slash:'dirt',impactSk:[null,null,true],
    spell:[{vp:['#fff1d6','#e0b07a','#9a6a3a','#4a2e18'],hand:[170,150],bySkill:[null,{shot:'art/fx-mole-clod1.webp',sz:.7,hand:[-60,150],arc:-110},null]},
           {vp:['#fff1d6','#e0b07a','#9a6a3a','#4a2e18'],hand:[170,150],bySkill:[null,{shot:'art/fx-mole-clod2.webp',sz:.7,hand:[-60,150],arc:-110},null]},
           {vp:['#fff1d6','#e0b07a','#9a6a3a','#4a2e18'],hand:[170,150],bySkill:[null,{shot:'art/fx-mole-clod3.webp',sz:.7,hand:[-60,150],arc:-110},null]}]},
  bell:{
    spell:[{vp:['#ffffff','#e0fcff','#7fe3ef','#1f6f78'],hand:[150,175],support:'ring',bySkill:[{shot:'art/fx-bell-wave1.webp'},{shot:'art/fx-bell-shard1.webp'},{burst:'art/fx-bell-wave1.webp',aoe:'sweep'}]},
           {vp:['#ffffff','#e0fcff','#7fe3ef','#1f6f78'],hand:[150,175],support:'ring',bySkill:[{shot:'art/fx-bell-wave2.webp'},{shot:'art/fx-bell-shard2.webp'},{burst:'art/fx-bell-wave2.webp',aoe:'sweep'}]},
           {vp:['#ffffff','#e0fcff','#7fe3ef','#1f6f78'],hand:[150,175],support:'ring',bySkill:[{shot:'art/fx-bell-wave3.webp'},{shot:'art/fx-bell-shard3.webp'},{burst:'art/fx-bell-wave3.webp',aoe:'sweep'}]}]},
  thun:{melee:true,meleeSk:[true,false,true],
    spell:[{vp:['#ffffff','#fff3b0','#ffd23a','#2a4fbf'],hand:[180,130],bySkill:[null,{shot:'art/fx-thun-bolt1.webp',sz:.6},null]},
           {vp:['#ffffff','#fff3b0','#ffd23a','#2a4fbf'],hand:[180,130],bySkill:[null,{shot:'art/fx-thun-bolt2.webp',sz:.6},null]},
           {vp:['#ffffff','#fff3b0','#ffd23a','#2a4fbf'],hand:[180,130],bySkill:[null,{shot:'art/fx-thun-bolt3.webp',sz:.6},null]}]},
  wick:{
    spell:[{vp:['#ffffff','#fff0c8','#ffa040','#c84a18'],hand:[115,153],bySkill:[{shot:'art/fx-wick-wax1.webp',sz:.55},{shot:'art/fx-wick-ember1.webp',sz:.45,hand:[100,125]},{shot:'art/fx-wick-flick1.webp',aoe:'fan',sz:.8}]},
           {vp:['#ffffff','#fff0c8','#ffa040','#c84a18'],hand:[115,153],bySkill:[{shot:'art/fx-wick-wax2.webp',sz:.55},{shot:'art/fx-wick-ember2.webp',sz:.45,hand:[100,125]},{shot:'art/fx-wick-flick2.webp',aoe:'fan',sz:.8}]},
           {vp:['#ffffff','#fff0c8','#ffa040','#c84a18'],hand:[115,153],bySkill:[{shot:'art/fx-wick-wax3.webp',sz:.55},{shot:'art/fx-wick-ember3.webp',sz:.45,hand:[100,125]},{shot:'art/fx-wick-flick3.webp',aoe:'fan',sz:.8}]}]},
  beav:{melee:true,meleeSk:[true,false,false],
    spell:[{vp:['#ffffff','#f3e2c4','#c08a52','#4a2e18'],hand:[120,150],bySkill:[null,{shot:'art/fx-beav-log1.webp',sz:.5},null]},
           {vp:['#ffffff','#f3e2c4','#c08a52','#4a2e18'],hand:[120,150],bySkill:[null,{shot:'art/fx-beav-log2.webp',sz:.5},null]},
           {vp:['#ffffff','#f3e2c4','#c08a52','#4a2e18'],hand:[120,150],bySkill:[null,{shot:'art/fx-beav-log3.webp',sz:.5},null]}]},
  crab:{melee:true,meleeSk:[true,true,true],slash:'ice',
    spell:[{vp:['#ffffff','#d6fbff','#5fd0d8','#1e5a5a']},
           {vp:['#ffffff','#d6fbff','#5fd0d8','#1e5a5a']},
           {vp:['#ffffff','#d6fbff','#5fd0d8','#1e5a5a']}]},
  lynx:{melee:true,meleeSk:[true,false,true],
    spell:[{vp:['#ffffff','#d6f6ff','#4fd0ff','#1a4a8a'],hand:[120,150],bySkill:[null,{shot:'art/fx-lynx-arc1.webp',sz:.6},null]},
           {vp:['#ffffff','#d6f6ff','#4fd0ff','#1a4a8a'],hand:[120,150],bySkill:[null,{shot:'art/fx-lynx-arc2.webp',sz:.6},null]},
           {vp:['#ffffff','#d6f6ff','#4fd0ff','#1a4a8a'],hand:[120,150],bySkill:[null,{shot:'art/fx-lynx-arc3.webp',sz:.6},null]}]},
  glass:{
    spell:[{vp:['#fff6dc','#ffd98a','#f0a830','#5a2a3a'],hand:[130,150],bySkill:[{shot:'art/fx-glass-shard1.webp',sz:.6},{burst:'art/fx-glass-prism1.webp',aoe:'erupt',sz:.5},{aoe:'meteor',shatter:1,img:'art/fx-glass-cry1.webp'}]},
           {vp:['#fff6dc','#ffd98a','#f0a830','#5a2a3a'],hand:[130,150],bySkill:[{shot:'art/fx-glass-shard2.webp',sz:.6},{burst:'art/fx-glass-prism2.webp',aoe:'erupt',sz:.5},{aoe:'meteor',shatter:1,img:'art/fx-glass-cry2.webp'}]},
           {vp:['#fff6dc','#ffd98a','#f0a830','#5a2a3a'],hand:[130,150],bySkill:[{shot:'art/fx-glass-shard3.webp',sz:.6},{burst:'art/fx-glass-prism3.webp',aoe:'erupt',sz:.5},{aoe:'meteor',shatter:1,img:'art/fx-glass-cry3.webp'}]}]},
  phx:{
    spell:[{vp:['#ffffff','#fff1c0','#ff9a2a','#c42a10'],hand:[185,150],bySkill:[{shot:'art/fx-phx-arrow1.webp'},{shot:'art/fx-phx-feather1.webp',aoe:'fan'},{burst:'art/fx-phx-rain1.webp',aoe:'erupt',sz:.62,up:'art/fx-phx-feather1.webp',hand:[60,215]}]},
           {vp:['#ffffff','#fff1c0','#ff9a2a','#c42a10'],hand:[185,150],bySkill:[{shot:'art/fx-phx-arrow2.webp'},{shot:'art/fx-phx-feather2.webp',aoe:'fan'},{burst:'art/fx-phx-rain2.webp',aoe:'erupt',sz:.62,up:'art/fx-phx-feather2.webp',hand:[60,215]}]},
           {vp:['#ffffff','#fff1c0','#ff9a2a','#c42a10'],hand:[185,150],bySkill:[{shot:'art/fx-phx-arrow3.webp'},{shot:'art/fx-phx-feather3.webp',aoe:'fan'},{burst:'art/fx-phx-rain3.webp',aoe:'erupt',sz:.62,up:'art/fx-phx-feather3.webp',hand:[60,215]}]}]},
};
// the picture of a champion's 3D model, standing (art/3d); stage counts from 0
const rlPic3d=(id,s)=>`art/3d/${id}-${s+1}.webp?4`;
// a champion's card: a picture of his 3D model before the colors of his rarity. His face on small cards (straight on, eyes on one
// line, heads one size) and the whole figure with full:true
function rlHeroSVG(id,opt){const h=RL_H[id];if(!h)return'';
  const o=opt||{},E=rlBackdrop(h),lv=o.lv!=null?o.lv:(o.stage!=null?[1,CR_EVO[0],CR_EVO[1]][o.stage]:crLv(id)),s=crStage(lv),u='ra'+id+s,
    // a champion who isn't in the game has no picture: his card stays empty
    pic=RL_CARD3D.has(id)?`<image href="art/3d/${id}-${s+1}${o.full?'':'f'}.webp?4" x="0" y="0" width="200" height="220" preserveAspectRatio="xMidYMid slice"/>`:'';
  const motes=o.motes===false?'':[[.1,.2,2.6,0],[.16,.7,2,1.2],[.86,.16,2.2,.6],[.08,.48,1.6,2],[.9,.66,1.8,1.6]].map(m=>`<circle class="rl-mote" cx="${m[0]*200}" cy="${m[1]*220}" r="${m[2]*1.3}" fill="${E.l}" style="animation-delay:-${m[3]}s"/>`).join('');
  return`<svg class="rl-port cr-port rl-art" viewBox="0 0 200 220" role="img" aria-label="${esc(crName(id,lv))}"><defs><radialGradient id="${u}bg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="${E.l}" stop-opacity=".6"/><stop offset=".45" stop-color="${E.c}" stop-opacity=".55"/><stop offset="1" stop-color="${E.d}"/></radialGradient></defs><rect class="crbg" width="200" height="220" fill="#0f0d14"/><rect class="crbg" width="200" height="220" fill="url(#${u}bg)"/>${motes}${pic}</svg>`}
// his battle body: a canvas the motion loop below draws into
function rlHeroBody(id,lv){const L=lv==null?crLv(id):lv,s=crStage(L);setTimeout(artLoop,0);
  return`<div class="rl-body rl-artbox" data-id="${id}" data-s="${s}" role="img" aria-label="${esc(crName(id,L))}"><canvas class="rl-artcv"></canvas></div>`}

/* ---------- monsters with a 3D model ----------
   They stand on the field the way the champions do (realm-fig3d.js, renbattle/foe3d.js), with the skills of their own arena page (realm-foefx.js).
   tall: height in the 240-wide box, where a champion is 224. view: the picture's space around him [width, height, feet x, feet y],
   wide enough for his biggest move. */
const RL_MON3D={treant:{tall:252,view:[800,630,390,466]},golem:{tall:236,view:[410,505,180,355]},slime:{tall:170,view:[390,460,200,288]},wolf:{tall:194,view:[460,460,310,302]},
  drake:{tall:213,view:[500,450,292,284]},specter:{tall:218,view:[370,455,248,300]},wisp:{tall:215,view:[400,530,268,372]},owl:{tall:205,view:[345,480,198,328]},imp:{tall:205,view:[550,532,275,468]},leviathan:{tall:270,view:[1240,770,620,550]},frostfang:{tall:280,view:[830,480,415,330]},arbiter:{tall:290,view:[470,490,235,385]},wraith:{tall:290,view:[520,470,260,372]},crab:{tall:160,view:[504,346,252,262]},inkling:{tall:212,view:[560,470,280,330]},papergolem:{tall:236,view:[1000,560,500,400]}};
// the region a battle is in decides a monster's color; without a region (tower, arena) his element does
function rlFoeReg(el){const b=rlUI().b,x=b&&b.ctx||{},r=x.reg||(x.kind==='tower'?'':String(x.node||x.camp||x.maze||'')[0]);return typeof RL_REG!=='undefined'&&RL_REG[r]?r:{fire:'e',water:'t',wind:'g',light:'l',dark:'d'}[el]||'g'}
// how he waits: under water; with his verdict ready, or lowered and open; with the Blank Page ready, reading (the group fight), or hidden in the mist (the clips are named the same)
const rlMonRest=u=>STILL?'pose':u.deep&&u.deep.under?'under':u.judge?u.judge.due?'wind':u.judge.open?'open':'pose':u.id==='wraith'&&u.wipe?u.wipe.due?'wind':u.wipe.read?'read':rlHas(u,'mist')?'mist':'pose':'pose';
// the same, but a dark paper golem wears the dark color in every land
const rlFoeSkin=u=>u.id==='papergolem'&&u.el==='dark'?'d':rlFoeReg(u.el);
const isFoe=id=>id.startsWith('m:');
function rlMonBody(u){const D=RL_MON3D[u.id],[w,h,x,y]=D.view,pc=v=>(v/2.4).toFixed(3)+'%';setTimeout(artLoop,0);
  return`<div class="rl-body rl-artbox" data-id="m:${u.id}" data-s="0" data-el="${u.el}" data-c="${rlFoeSkin(u)}" data-big="${u.boss?2:u.elite?1:0}" data-fit="${[D.tall,...D.view]}"${(r=>r==='pose'?'':` data-rest="${r}"`)(rlMonRest(u))} role="img" aria-label="${esc(u.name)}"><canvas class="rl-artcv" style="left:${pc(120-x)};top:${pc(228-y)};width:${pc(w)};height:${pc(h)}"></canvas></div>`}
// if his model can't load, a round badge with the picture of the model stands in
function foeBadge(D){return`<svg class="rl-body" viewBox="0 0 240 240" aria-hidden="true"><defs><clipPath id="foebadge"><circle cx="120" cy="140" r="78"/></clipPath></defs><g class="cr-body"><circle cx="120" cy="140" r="84" fill="${RL_EL[D.el].c}"/><circle cx="120" cy="140" r="78" fill="${RL_EL[D.el].d}"/><image href="art/3d/m-${D.id.slice(2)}-${D.c}.webp?2" x="42" y="58" width="156" height="172" clip-path="url(#foebadge)"/></g></svg>`}
// his hits come from the battle screen; his skills from realm-arenafx.js
function foeDraw(cv){const box=cv.parentNode,unit=cv.closest('.rlb-u'),F=window.RlFig3d&&RlFig3d.pic(cv);if(!unit)return;
  if(!F){if(!rlArtWaiting(cv))box.outerHTML=foeBadge(box.dataset);return}
  if(!cv.__watch){cv.__watch=1;new MutationObserver(rs=>{for(const r of rs)if(!(r.oldValue||'').split(' ').includes('hit')&&unit.classList.contains('hit')&&!STILL){RlFig3d.hit(cv);break}}).observe(unit,{attributes:true,attributeFilter:['class'],attributeOldValue:true})}
  if(RlFig3d.full){if(cv.width!==4){cv.width=cv.height=4}return}
  if(cv.width!==F[3]||cv.height!==F[4]){cv.width=F[3];cv.height=F[4]}
  const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);const D=RlFig3d.shade(cv);if(D){c.globalAlpha=D[5];c.drawImage(...D.slice(0,5),0,0,F[3],F[4]);c.globalAlpha=1}c.drawImage(F[0],F[1],F[2],F[3],F[4],0,0,F[3],F[4])}

/* ---------- living art: breathing, sway, spell casts, hits ----------
   The picture is cut into thin horizontal strips and each strip is
   nudged, so the figure can lean, stretch and sway as one body.
   Feet stay planted at y 228 of the 240-wide sprite box. */
const ART_IMG={};
function artImg(src){let i=ART_IMG[src];if(!i){i=ART_IMG[src]=new Image();i.src=src}return i.complete&&i.naturalWidth?i:null}
// the battle effect pictures (1 MB) wait until the Realm is open, so the rest of the site doesn't load them
let artLater=[];
function artSoon(src){artLater?artLater.push(src):artImg(src)}
function artNow(){if(!artLater)return;const l=artLater;artLater=null;l.forEach(artImg)}
const ART_ST=new WeakMap();let artRaf=0;
const AX0=-140,AY0=-80,AW=560,AH=420,STRIPS=72;
function rlArtLead(id){return art3d(id)?460:260}
/* 3D champions (realm-fig3d.js): loaded when a battle starts. Until a model is ready, or if 3D isn't available, a
   picture of the model is drawn. art3d(id): is a 3D figure of this hero on the field? A 3D blow needs a moment more to wind up. */
const FIG_WIND=250;let fig3dAsked=false;
function fig3dLoad(){artNow();if(fig3dAsked)return;fig3dAsked=true;const v=(document.querySelector('script[src*="realm-images.js"]')||{src:''}).src.split('?')[1];
  import('./realm-fig3d.js'+(v?'?'+v:'')).catch(e=>{fig3dOff=true;console.warn('3D champions unavailable',e)})}
// true while a fighter's picture or 3D model is still on its way. He isn't drawn until then, so nobody sees a flat
// picture turn into the 3D one. After FIG_WAIT the picture of his model is shown anyway, so a bad connection can't stop a battle.
const FIG_WAIT=10000;let fig3dOff=false;
function rlArtWaiting(cv){if(!cv.closest('.rlb-u'))return false;const now=performance.now();cv.__t0=cv.__t0||now;if(now-cv.__t0>FIG_WAIT)return false;
  const box=cv.parentNode,id=box.dataset.id,F=window.RlFig3d;if((RL_CARD3D.has(id)||isFoe(id))&&!fig3dOff&&!(F&&F.none(cv)))return !(F&&F.pic(cv));if(isFoe(id))return false;
  return !artImg(rlPic3d(id,+box.dataset.s))}
// get the team's 3D models on their way as soon as the Realm is open
let fig3dAhead='';
function rlArtAhead(){artNow();const s=S(ui.sId),p=s&&P_();if(!p||!p.team)return;const T=p.team.filter(id=>RL_CARD3D.has(id)&&p.heroes[id]).map(id=>[id,crStage(p.heroes[id].lv)+1]),k=T.join();
  if(!T.length||k===fig3dAhead)return;fig3dLoad();if(window.RlFig3d){fig3dAhead=k;RlFig3d.fetchTeam(T);fx3Fetch(T.map(t=>t[0]))}}
setInterval(()=>{try{if(ui.mode==='student'&&ui.sTab==='realm'&&!document.hidden)rlArtAhead()}catch(e){}},4000);
function art3d(id){return !!window.RlFig3d&&[...document.querySelectorAll('.rlb-u .rl-artbox[data-id="'+id+'"]')].some(b=>RlFig3d.pic(b.firstElementChild))}
function rlArtWind(u){return !STILL&&window.RlFig3d&&RlFig3d.has(u.uid)?FIG_WIND:0}
const aEase=k=>k<0?0:k>1?1:k*k*(3-2*k),aBack=k=>{k=Math.min(1,Math.max(0,k));const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function artPose(st,now,speed){ // the figure's shape at this moment
  const t=(now+st.ph)/1000,P={lean:0,sy:1,sx:1,chest:0,sway:0,drift:0,glow:0,ring:0};
  if(!STILL){P.chest=.014*Math.sin(t*2.2);P.sy=1+.007*Math.sin(t*2.2);P.sway=1.7;P.drift=1.3*Math.sin(t*.8)}
  if(st.cast>=0){const D=1050/speed,k=(now-st.cast)/D;
    if(k>=1)st.cast=-1;else{const m=STILL?0:1;
      if(k<.22){const e=aEase(k/.22);P.lean=-11*e*m;P.sy*=1-.045*e*m;P.glow=.35*e;P.ring=e}
      else if(k<.38){const e=aEase((k-.22)/.16);P.lean=(-11+35*e)*m;P.sy*=(.955+.105*e*m);P.glow=.35+.65*e;P.ring=1}
      else if(k<.74){const e=(k-.38)/.36;P.lean=(24-8*e)*m;P.sy*=1+(.06-.03*e)*m;P.glow=1;P.ring=1}
      else{const e=aBack((k-.74)/.26);P.lean=16*(1-e)*m;P.sy*=1+.03*(1-e)*m;P.glow=1-e;P.ring=1-e}}}
  if(st.dash>=0){const k=Math.min(1,(now-st.dash)/300);P.lean+=STILL?0:16*Math.sin(Math.PI*Math.min(k*1.4,1));if(k>=1&&!st.dashOn)st.dash=-1}
  if(st.hit>=0){const k=(now-st.hit)/(380/speed);if(k>=1)st.hit=-1;else{const e=Math.sin(Math.PI*k)*(STILL?0:1);P.sy*=1-.075*e;P.sx*=1+.05*e;P.lean-=9*e}}
  return P}
function artDraw(cv,now){
  const box=cv.parentNode,id=box.dataset.id,s=+box.dataset.s;if(isFoe(id))return foeDraw(cv);if(!RL_CARD3D.has(id))return;
  // his 3D figure, or the picture of his model while there is none. F0: where his feet are in the picture, and how tall he stands in it
  const unit0=cv.closest('.rlb-u'),F3=unit0&&window.RlFig3d&&RlFig3d.pic(cv),F0={src:rlPic3d(id,s),ax:210,ay:438,w:420,h:402,ih:462},img=F3?null:artImg(F0.src);if(!img&&!F3)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(cv.clientWidth*dpr),ch=Math.round(cv.clientHeight*dpr);if(!cw||!ch)return;
  if((cv.width!==cw||cv.height!==ch)&&!(window.RlFig3d&&RlFig3d.full)){cv.width=cw;cv.height=ch}
  const spr=cv.closest('.rlb-spr'),unit=cv.closest('.rlb-u'),b=typeof rlUI==='function'&&rlUI().b,speed=b&&b.speed||1,dir=unit&&unit.classList.contains('e')?-1:1;
  let st=ART_ST.get(cv);if(!st){st={ph:Math.random()*9000,cast:-1,hit:-1,dash:-1,buf:document.createElement('canvas')};ART_ST.set(cv,st);
    // the battle re-adds these classes within one frame, so watch each change
    const watch=(el,cls,key)=>{if(!el)return;new MutationObserver(rs=>{for(const r of rs)if(!(r.oldValue||'').split(' ').includes(cls)&&el.classList.contains(cls)){st[key]=performance.now();break}}).observe(el,{attributes:true,attributeFilter:['class'],attributeOldValue:true})};
    watch(spr,'cast','cast');new MutationObserver(()=>{if(spr&&spr.dataset.sk!=null)st.sk=+spr.dataset.sk}).observe(spr,{attributes:true,attributeFilter:['data-sk']});if(spr&&spr.dataset.sk!=null)st.sk=+spr.dataset.sk;watch(unit,'hit','hit');watch(spr,'dash','dash')}
  st.dashOn=!!(spr&&spr.classList.contains('dash'));
  // a 3D champion plays the same moments (cast, blow, hit) with his own moves
  if(F3&&!STILL){if(st.cast>=0&&st.cast!==st.c3){st.c3=st.cast;RlFig3d.cast(cv,st.sk|0,.7)}
    if(st.dash>=0&&st.dash!==st.d3){st.d3=st.dash;RlFig3d.cast(cv,st.sk|0,(230+FIG_WIND)/1000)}
    if(st.hit>=0&&st.hit!==st.h3){st.h3=st.hit;RlFig3d.hit(cv)}}
  if(F3&&RlFig3d.full){if(cv.width!==4){cv.width=cv.height=4}return}   // he stands in the 3D arena
  if(!F3&&rlArtWaiting(cv)){cv.getContext('2d').clearRect(0,0,cw,ch);return}
  const P=artPose(st,now,speed),E=RL_EL[RL_H[id].el],t=(now+st.ph)/1000;
  const sc=cw/AW,buf=st.buf;if(buf.width!==cw||buf.height!==ch){buf.width=cw;buf.height=ch}
  const g=buf.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(sc,0,0,sc,-AX0*sc,-AY0*sc);
  const strips=im=>{const iw=im.naturalWidth,ih=im.naturalHeight,k=(s===2?238:224)/F0.h*iw/F0.w,ky=k*P.sy;g.save();if(dir<0){g.translate(240,0);g.scale(-1,1)} // enemies face left
    // k converts file pixels to sprite units; the anchor (ax,ay) between the feet lands on (120,228)
    const ax=F0.ax*iw/F0.w,ay=F0.ay*ih/F0.ih,fh=F0.h*iw/F0.w;
    for(let i=0;i<STRIPS;i++){const sy0=i*ih/STRIPS,sy1=(i+1)*ih/STRIPS,v=Math.max(0,(ay-(sy0+sy1)/2)/fh),y0=228-(ay-sy0)*ky,y1=228-(ay-sy1)*ky,
      cape=v<.55?Math.sin(Math.PI*v/.55):0,off=P.lean*Math.pow(Math.min(v,1.2),1.3)+P.sway*Math.sin(t*1.7+v*4)*cape+P.drift*v*v,
      sx=P.sx*(1+P.chest*Math.exp(-Math.pow((v-.68)/.12,2)));
      g.drawImage(im,0,sy0,iw,sy1-sy0+.6,120-ax*k*sx+off,y0,iw*k*sx,y1-y0+.7)}g.restore()};
  if(F3){const D=RlFig3d.shade(cv);if(D){g.globalAlpha=D[5];g.drawImage(...D.slice(0,5),AX0,AY0,AW,AH);g.globalAlpha=1}g.drawImage(F3[0],F3[1],F3[2],F3[3],F3[4],AX0,AY0,AW,AH)}
  else strips(img);
  if(!F3&&!st.tag&&st.cast<0)st.tag=artTag(buf);
  const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,ch);
  if(P.ring>0){c.setTransform(sc,0,0,sc,-AX0*sc,-AY0*sc);c.save();c.translate(120,229);c.scale(1,.24);{const rg=c.createRadialGradient(0,0,0,0,0,80);rg.addColorStop(0,E.l);rg.addColorStop(.5,E.c);rg.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.45*P.ring;c.fillStyle=rg;c.beginPath();c.arc(0,0,80,0,7);c.fill()}c.globalAlpha=P.ring;c.strokeStyle=E.l;c.shadowColor=E.c;c.shadowBlur=14;
    const r=46+20*Math.min(1,P.ring*1.3);c.lineWidth=4.5;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.lineWidth=1.6;c.setLineDash([10,7]);c.rotate(t*2.4);c.beginPath();c.arc(0,0,r*.74,0,7);c.stroke();c.setLineDash([]);
    for(let k=0;k<8;k++){const a=k/8*6.283-t*1.6;c.beginPath();c.arc(Math.cos(a)*r*.88,Math.sin(a)*r*.88,2.6,0,7);c.fillStyle=E.l;c.fill()}c.restore();c.setTransform(1,0,0,1,0,0)}
  if(P.glow>0){c.save();c.shadowColor=E.c;c.shadowBlur=26*P.glow*sc;c.drawImage(buf,0,0);c.restore();c.globalCompositeOperation='lighter';c.globalAlpha=.22*P.glow;c.drawImage(buf,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  else c.drawImage(buf,0,0)}
/* where a champion's health bar goes when his picture stands in, in units of the 240-wide sprite box: over the middle of the picture's weight,
   on top of whatever stands there (a raised weapon off to the side doesn't push the bar up) */
function artTag(buf){const w=140,h=Math.round(w*AH/AW),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(buf,0,0,w,h);
  let d;try{d=g.getImageData(0,0,w,h).data}catch(e){return[120,6]}
  const on=(x,y)=>d[(y*w+x)*4+3]>110;let m=0,sx=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){m++;sx+=x}
  if(!m)return null;const cx=Math.round(sx/m);let top=0;for(let y=0;y<h&&!top;y++){let n=0;for(let x=cx-6;x<=cx+6;x++)n+=on(x,y);if(n>=4)top=y}
  return[sx/m*AW/w+AX0,top*AH/h+AY0]}
function rlArtTag(cv){const F=window.RlFig3d&&RlFig3d.tag&&RlFig3d.tag(cv);if(F)return F;const s=ART_ST.get(cv);return s&&s.tag||null}
function artLoop(){if(artRaf)return;const step=now=>{const cvs=document.querySelectorAll('.rl-artcv');if(!cvs.length){artRaf=0;if(window.RlFig3d)RlFig3d.frame(cvs,now,1);return} // the battle is over: its figures are let go
  if(document.querySelector('.rlb-u .rl-artcv')){fig3dLoad();if(window.RlFig3d)try{const b=rlUI().b;RlFig3d.frame(cvs,now,b&&b.speed||1)}catch(e){console.warn('3D champions',e)}}
  cvs.forEach(cv=>{try{artDraw(cv,now)}catch(e){}});artRaf=requestAnimationFrame(step)};artRaf=requestAnimationFrame(step)}
(function(){const st=document.createElement('style');st.textContent=`
.rl-artbox{position:relative;width:100%;height:100%}
.rl-artcv{position:absolute;left:-58.333%;top:-33.333%;width:233.333%;height:175%;pointer-events:none}
.rlb-u.a .rlb-spr:has(.rl-artbox),.rlb-u.mon:not(.enter) .rlb-spr:has(.rl-artbox){animation:none}
.rlb-spr.cast:has(.rl-artbox){animation:none!important}
.rlb-u.dead .rlb-spr.fig3d{transform:none;filter:none;transition:opacity .6s 1.1s}
.rlb-u.dead.targetable .rlb-spr.fig3d{filter:grayscale(.8) brightness(.8)}`;document.head.appendChild(st)})();

/* ---------- spells that match the art ---------- */
function rlArtSpell(u){const A=RL_ART[u.id];if(!A||!A.spell)return null;const st=crStage(u.lv||crLv(u.id)),S=A.spell[st];if(!S)return null;
  const key='art_'+u.id+st;if(!RL_VP[key])RL_VP[key]=S.vp;return Object.assign({key,uid:u.uid,side:u.side,big:st===2},S)}
function rlArtHand(S){const f=rlbPt(S.uid,'foot');if(!f)return null;const d=S.side?-1:1,k=f.w/240,H=window.RlFig3d&&RlFig3d.hand(S.uid)||S.hand;return{x:f.x+d*H[0]*k,y:f.y-(12+H[1])*k,d,k}}
async function rlArtFire(S,e,sk,ult){const h=rlArtHand(S);if(!h)return;const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);if(!pts.length)return;
  if(sk.tg==='eA'&&S.aoe==='starfall')return vfxStarfall(h,pts,S);
  if(sk.tg==='eA'&&S.aoe==='bloom')return vfxBloom(h,e.t,S);
  if(S.kind==='roots')return Promise.all(e.t.map((t,i)=>new Promise(r=>setTimeout(()=>vfxRoots(h,S.uid,t,S).then(r),i*90/vSp()))));
  const n=sk.tg==='eA'?1:Math.min(3,sk.h||1),sp=vSp(),jobs=[];
  for(const tp of pts)for(let i=0;i<n;i++)jobs.push(new Promise(r=>setTimeout(()=>vfxArtShot(h,tp,S,ult).then(r),(i*110+pts.indexOf(tp)*60)/sp)));
  await Promise.all(jobs)}
function vfxArtShot(h,tp,S,big){if(S.kind==='needle')return new Promise(r=>vfxNeedle(h,tp,S,big,Math.max(1,h.k*1.9)*(big?1.2:1),r));const P=S.vp,sp=vSp(),x0=h.x,y0=h.y,x1=tp.x,y1=tp.y,ang=Math.atan2(y1-y0,x1-x0),ca=Math.cos(ang),sa=Math.sin(ang),dist=Math.hypot(x1-x0,y1-y0),K=h.k*(big?1.25:1);
  // a short muzzle flash at the hand
  vfxP({x:x0,y:y0,life:.25,s:6*K,grow:160*K,c:P[2],shape:'shock'});for(let i=0;i<10;i++){const a=ang+vR(-.6,.6),v=vR(80,240)*K;vfxP({x:x0,y:y0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.88,life:vR(.15,.35),s:vR(2,4)*K,c:rlRand(P)})}
  const shapes=S.kind==='shards'?(big?[0,-.09,.09,-.17,.17]:[0,-.1,.1]).map((o,i)=>({o,lag:i*.06,len:vR(26,38)})):[{o:0,lag:0,len:S.kind==='lance'?78:96}];
  const dur=(S.kind==='bolt'?.24:S.kind==='lance'?.3:.34)/sp;let t=0;
  return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt;let alldone=true;c.save();c.globalCompositeOperation='lighter';
    for(const s of shapes){const k=Math.max(0,Math.min(1,(t-s.lag/sp)/dur));if(k<1)alldone=false;if(t<s.lag/sp)continue;
      const a=ang+s.o*(1-k),x=x0+Math.cos(a)*dist*k,y=y0+Math.sin(a)*dist*k-(S.kind==='shards'?Math.sin(k*Math.PI)*dist*.06*Math.sign(s.o||1)*(s.o?1:0):0),L=s.len*K;
      c.save();c.translate(x,y);c.rotate(a);
      if(S.kind==='bolt'){ // streak of green energy with a bright head
        const g=c.createLinearGradient(-L*1.6,0,L*.3,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,P[3]);g.addColorStop(.85,P[2]);g.addColorStop(1,P[0]);
        c.fillStyle=g;c.beginPath();c.moveTo(L*.3,0);c.quadraticCurveTo(-L*.2,-9*K,-L*1.6,0);c.quadraticCurveTo(-L*.2,9*K,L*.3,0);c.fill();
        c.fillStyle=P[0];c.beginPath();c.ellipse(0,0,10*K,5*K,0,0,6.283);c.fill();
        if(Math.random()<.9)vfxP({x,y,vx:-ca*vR(40,120)+vR(-40,40),vy:-sa*vR(40,120)+vR(-40,40),life:vR(.25,.5),s:vR(3,6)*K,c:rlRand(P),shape:'leaf',vr:vR(-8,8)})}
      else if(S.kind==='lance'){ // a spear of golden light
        const g=c.createLinearGradient(-L*1.8,0,0,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P[2]);c.fillStyle=g;c.fillRect(-L*1.8,-4*K,L*1.8,8*K);
        c.fillStyle=P[2];c.beginPath();c.moveTo(L*.55,0);c.lineTo(0,-8*K);c.lineTo(-L*.45,0);c.lineTo(0,8*K);c.closePath();c.fill();
        c.fillStyle=P[0];c.beginPath();c.moveTo(L*.5,0);c.lineTo(0,-3.5*K);c.lineTo(-L*.35,0);c.lineTo(0,3.5*K);c.closePath();c.fill();
        c.fillStyle=P[1];c.fillRect(-L*.5,-11*K,4*K,22*K);
        vfxP({x:x-ca*L*.3,y:y-sa*L*.3,vx:vR(-20,20),vy:vR(-20,20),life:vR(.2,.35),s:vR(2,4)*K,c:rlRand(P),shape:'star',vr:6})}
      else{ // a crystal shard
        c.fillStyle=P[3];c.beginPath();c.moveTo(L*.6,0);c.lineTo(-L*.1,-7*K);c.lineTo(-L*.5,0);c.lineTo(-L*.1,7*K);c.closePath();c.fill();
        c.fillStyle=P[1];c.beginPath();c.moveTo(L*.55,0);c.lineTo(-L*.05,-4.5*K);c.lineTo(-L*.4,0);c.closePath();c.fill();
        c.fillStyle=P[0];c.beginPath();c.moveTo(L*.5,0);c.lineTo(0,-2*K);c.lineTo(-L*.2,0);c.closePath();c.fill();
        const g=c.createLinearGradient(-L*1.8,0,-L*.4,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P[2]);c.fillStyle=g;c.fillRect(-L*1.8,-3*K,L*1.4,6*K);
        if(Math.random()<.5)vfxP({x,y,vx:-ca*60+vR(-30,30),vy:-sa*60+vR(-30,30),life:vR(.2,.4),s:vR(3,6)*K,c:rlRand(P),shape:'dia',rot:a,vr:vR(-6,6)})}
      c.restore();
      if(k>=1&&!s.hit){s.hit=1;artImpact(x1+vR(-6,6)*K,y1+vR(-6,6)*K,S,K)}}
    c.restore();if(alldone){this.done=true;res()}}})})}
function artImpact(x,y,S,K){const P=S.vp;vfxP({x,y,life:.35,s:6*K,grow:170*K,c:P[2],shape:'shock'});vfxP({x,y,life:.14,s:9*K,grow:40*K,c:P[2]});
  if(S.kind==='bolt')for(let i=0;i<22;i++){const a=Math.random()*6.283,v=vR(80,280)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:vR(.3,.6),s:vR(3,7)*K,c:rlRand(P),shape:'leaf',vr:vR(-10,10)})}
  else if(S.kind==='lance'){vfxP({x,y,life:.35,s:34*K,c:P[0],shape:'star',vr:3});for(let i=0;i<20;i++){const a=Math.random()*6.283,v=vR(100,300)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.88,life:vR(.25,.5),s:vR(2,5)*K,c:rlRand(P),shape:'star',vr:8})}}
  else for(let i=0;i<18;i++){const a=Math.random()*6.283,v=vR(90,300)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,ay:520,drag:.96,life:vR(.4,.8),s:vR(4,9)*K,c:rlRand(P),shape:'dia',rot:a,vr:vR(-9,9)})}}

/* ---------- battle backgrounds ----------
   Every land has a real 3D arena (realm-arena3d.js), drawn into this box. These colors show until it is there, or if it can't be loaded.
   Kinds: wind, fire, water, light, dark, snow, arena, archive. */
// each: [sky, far ground, floor], the colors shown until then
const RL_BGART={wind:['#9fcbe2','#86ab6a','#a8925f'],fire:['#5a2028','#8a3f28','#4a4038'],water:['#8fd0f0','#e0c88e','#a9bcbc'],light:['#d4e4f4','#cdc98c','#d8cfb8'],dark:['#33245a','#33364a','#4a3f74'],
  snow:['#b4d0e8','#e6eef6','#56677c'],arena:['#a8d2ea','#c0a672','#b8955c'],archive:['#4a2a1c','#6a3f26','#24365f']};
(function(){const old=rlStageBG;rlStageBG=function(kind){const f=RL_BGART[kind];if(!f)return old(kind);
  return`<div class="rl-bgart" style="--g:linear-gradient(${f[0]} 12%,${f[1]} 24%,${f[2]} 34%)" data-kind="${kind}" aria-hidden="true"></div>`};
  const st=document.createElement('style');st.textContent=`.rl-bgart{position:absolute;inset:0;background:var(--g)}
.rlb-bg:has(.rl-bgart){inset:-2%;height:auto}
.rlb-stage:has(.rl-bgart) .rlb-shadow{opacity:.95;left:14%;right:14%;bottom:-4%;height:12%;background:radial-gradient(closest-side,rgba(24,16,4,.9),rgba(24,16,4,.55) 55%,transparent)}
.rlb-stage:has(.rl-bgart) .sunlit .rlb-shadow{opacity:.6;left:24%;right:24%;bottom:-3%;height:9%}`;document.head.appendChild(st)})();

/* ---------- Kael's magic ---------- */
// skill 1: a spinning compass rose that curves to the target, drawing a dotted map route
function vfxNeedle(h,tp,S,big,K,res){const P=S.vp,sp=vSp(),x0=h.x,y0=h.y,x1=tp.x,y1=tp.y,dur=.42/sp,bend=-Math.min(90,Math.abs(x1-x0)*.28),trail=[];let t=0;
  VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),e=k*k*(3-2*k),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e+bend*Math.sin(Math.PI*e),R=12*K,rot=t*14;trail.push([x,y]);
    c.save();c.globalCompositeOperation='lighter';
    c.setLineDash([6*K,7*K]);c.lineWidth=2.4*K;c.strokeStyle=P[2];c.globalAlpha=.85;c.beginPath();trail.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();c.setLineDash([]);
    c.globalAlpha=1;const g=c.createRadialGradient(x,y,0,x,y,R*2.2);g.addColorStop(0,P[1]);g.addColorStop(.5,P[2]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R*2.2,0,6.283);c.fill();
    c.translate(x,y);c.strokeStyle=P[0];c.lineWidth=2*K;c.beginPath();c.arc(0,0,R,0,6.283);c.stroke();
    c.rotate(rot);c.fillStyle=P[0];for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-R*1.35);c.lineTo(R*.22,0);c.lineTo(-R*.22,0);c.closePath();c.fill()}
    c.restore();
    if(k>=1){this.done=true;vfxP({x:x1,y:y1,life:.45,s:R,grow:150*K,c:P[2],shape:'ring'});
      // an X marks the spot, then four sparks fly to the compass points
      VFX.items.push({t:0,step(dt,c){this.t+=dt;const a=Math.max(0,1-this.t/.5),L=16*K;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.strokeStyle=P[1];c.lineWidth=4*K;c.lineCap='round';c.beginPath();c.moveTo(x1-L,y1-L);c.lineTo(x1+L,y1+L);c.moveTo(x1+L,y1-L);c.lineTo(x1-L,y1+L);c.stroke();c.restore();if(this.t>.5)this.done=true}});
      for(let i=0;i<4;i++){const a=i*Math.PI/2;vfxP({x:x1,y:y1,vx:Math.cos(a)*260*K,vy:Math.sin(a)*260*K,drag:.86,life:.4,s:5*K,c:P[0],shape:'dia',rot:a})}
      for(let i=0;i<10;i++){const a=Math.random()*6.283,v=vR(60,180)*K;vfxP({x:x1,y:y1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:vR(.25,.5),s:vR(2,4)*K,c:rlRand(P)})}
      res()}}})}
// skill 3: a constellation map is drawn above the enemies, then a star falls on each one
function vfxStarfall(h,pts,S){const P=S.vp,sp=vSp(),K=Math.max(1,h.k*2.2),sky=pts.map(q=>({x:q.x+vR(-30,30),y:Math.max(30,q.y-q.h*1.1-vR(40,90))}));
  for(let i=0;i<14;i++)vfxP({x:h.x,y:h.y,vx:vR(-60,60),vy:vR(-420,-220),drag:.92,life:vR(.3,.6),s:vR(2,4)*K,c:rlRand(P),shape:'star',vr:6});
  return new Promise(res=>{let t=0,hit=0;const draw=.38/sp,gap=.11/sp,fall=.22/sp;
    VFX.items.push({step(dt,c){t+=dt;const a=Math.min(1,t/draw),fade=Math.max(0,1-Math.max(0,t-draw-gap*sky.length-fall)/.3);
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.9*fade;c.strokeStyle=P[1];c.lineWidth=2.4*K;c.setLineDash([5*K,5*K]);c.beginPath();
      sky.forEach((s,i)=>{if(i){const p=sky[i-1],m=Math.min(1,a*sky.length-(i-1));if(m>0){c.moveTo(p.x,p.y);c.lineTo(p.x+(s.x-p.x)*m,p.y+(s.y-p.y)*m)}}});c.stroke();c.setLineDash([]);
      sky.forEach((s,i)=>{const st=draw+gap*i,k=(t-st)/fall;
        if(k<0){c.globalAlpha=Math.min(1,a*1.5)*fade;const R2=20*K*(1+.15*Math.sin(t*20+i)),g=c.createRadialGradient(s.x,s.y,0,s.x,s.y,R2);g.addColorStop(0,P[0]);g.addColorStop(.35,P[2]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(s.x,s.y,R2,0,6.283);c.fill();c.fillStyle=P[0];c.save();c.translate(s.x,s.y);c.rotate(t*2);for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-R2*.9);c.lineTo(R2*.12,0);c.lineTo(-R2*.12,0);c.closePath();c.fill()}c.restore()}
        else if(k<1){const q=pts[i],x=s.x+(q.x-s.x)*k*k,y=s.y+(q.y-s.y)*k*k;c.globalAlpha=1;const L=90*K,ang=Math.atan2(q.y-s.y,q.x-s.x),gx=x-Math.cos(ang)*L,gy=y-Math.sin(ang)*L,g=c.createLinearGradient(gx,gy,x,y);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P[2]);c.strokeStyle=g;c.lineWidth=12*K;c.lineCap='round';c.beginPath();c.moveTo(gx,gy);c.lineTo(x,y);c.stroke();c.fillStyle=P[0];c.beginPath();c.arc(x,y,9*K,0,6.283);c.fill();c.fillStyle=P[1];c.globalAlpha=.5;c.beginPath();c.arc(x,y,18*K,0,6.283);c.fill()}
        else if(!s.hit){s.hit=1;hit++;const q=pts[i];vfxP({x:q.x,y:q.y,life:.45,s:34*K,c:P[1],shape:'star',vr:2});vfxP({x:q.x,y:q.y,life:.35,s:6*K,grow:200*K,c:P[2],shape:'shock'});
          for(let j=0;j<16;j++){const an=-Math.PI*vR(.1,.9),v=vR(120,300)*K;vfxP({x:q.x,y:q.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,ay:600,life:vR(.35,.7),s:vR(2,4)*K,c:rlRand(P),shape:'star',vr:8})}}});
      c.restore();if(hit>=sky.length&&fade<=0){this.done=true}if(hit>=sky.length&&!this.r){this.r=1;res()}}})})}
// skill 2: wind ribbons wrap each ally, with a compass ring at their feet
function rlArtSupport(S,e,sk){if(S.support==='barkshield'||S.support==='totem')return rlArtSupportBark(S,e);const P=S.vp,sp=vSp();e.t.forEach((uid,n)=>{const q=rlbPt(uid,'foot');if(!q)return;const K=q.w/240,cx=q.x,base=q.y,top=q.y-q.h*.85;let t=-n*.06/sp;
  VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const life=.85/sp,k=t/life;if(k>=1){this.done=true;return}const a=Math.sin(Math.PI*Math.min(1,k));
    c.save();c.globalCompositeOperation='lighter';
    c.globalAlpha=.7*a;c.strokeStyle=P[2];c.lineWidth=2*K;c.save();c.translate(cx,base);c.scale(1,.28);c.beginPath();c.arc(0,0,62*K,0,6.283);c.stroke();c.rotate(-t*3);c.fillStyle=P[1];for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-74*K);c.lineTo(6*K,-56*K);c.lineTo(-6*K,-56*K);c.closePath();c.fill()}c.restore();
    for(let r=0;r<2;r++){c.globalAlpha=.85*a;c.strokeStyle=r?P[1]:P[2];c.lineWidth=(r?3:5)*K;c.beginPath();
      for(let i=0;i<=40;i++){const v=i/40,y=base-(base-top)*v*Math.min(1,k*1.6),ang=v*9+t*9*(r?1:-1)+r*Math.PI;const x=cx+Math.cos(ang)*48*K*(1-v*.35);i?c.lineTo(x,y+Math.sin(ang)*8*K):c.moveTo(x,y+Math.sin(ang)*8*K)}c.stroke()}
    c.restore();if(Math.random()<.5)vfxP({x:cx+vR(-40,40)*K,y:base-vR(0,1)*(base-top),vx:vR(-30,30),vy:vR(-140,-60),life:vR(.3,.6),s:vR(3,6)*K,c:rlRand(P),shape:'leaf',vr:vR(-8,8)})}})})}

/* ---------- Thornwick's magic ---------- */
// skill 1: a glowing crack races along the ground, then thorned roots burst up around the target
var vfxRoots=function(h,uid,tid,S){const P=S.vp,W=S.wood,sp=vSp(),a=rlbPt(uid,'foot'),b=rlbPt(tid,'foot');if(!a||!b)return Promise.resolve();
  const K=Math.max(1,b.w/150),run=.26/sp,grow=.18/sp,hold=.22/sp,back=.2/sp,path=[];
  const N=18;for(let i=0;i<=N;i++){const k=i/N;path.push([a.x+(b.x-a.x)*k+(i&&i<N?vR(-6,6):0),a.y+(b.y-a.y)*k+(i&&i<N?vR(-5,5):0)])}
  const spikes=Array.from({length:6},(_,i)=>({dx:(i-2.5)*14*K+vR(-5,5),h:vR(55,95)*K,w:vR(9,14)*K,lean:(i-2.5)*.12+vR(-.1,.1)}));
  return new Promise(res=>{let t=0,hit=false;VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/run);
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,1-Math.max(0,t-run-grow-hold)/.3);c.strokeStyle=P[2];c.lineWidth=4;c.lineCap='round';c.beginPath();
    const n=Math.max(1,Math.round(k*N));path.slice(0,n+1).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle=P[1];c.lineWidth=1.5;c.stroke();c.restore();
    if(k<1&&Math.random()<.8){const[x,y]=path[n];vfxP({x,y,vx:vR(-60,60),vy:vR(-160,-60),ay:500,life:vR(.3,.5),s:vR(2,4),c:rlRand(W),shape:'sq',vr:8,glow:false})}
    const t2=t-run;if(t2>0){const g=t2<grow?1-Math.pow(1-t2/grow,3):t2<grow+hold?1:Math.max(0,1-(t2-grow-hold)/back);
      if(!hit){hit=true;for(let i=0;i<18;i++)vfxP({x:b.x+vR(-40,40)*K,y:b.y,vx:vR(-120,120),vy:vR(-320,-120),ay:700,life:vR(.4,.7),s:vR(3,6),c:rlRand(W),shape:'sq',vr:10,glow:false});for(let i=0;i<10;i++)vfxP({x:b.x+vR(-30,30)*K,y:b.y-vR(10,60)*K,vx:vR(-80,80),vy:vR(-160,-40),life:vR(.4,.8),s:vR(4,7)*K,c:rlRand(P),shape:'leaf',vr:vR(-8,8)});res()}
      for(const s of spikes){const H=s.h*g,x0=b.x+s.dx,y0=b.y+4;c.save();c.translate(x0,y0);c.rotate(s.lean);
        const gr=c.createLinearGradient(0,0,0,-H);gr.addColorStop(0,W[1]);gr.addColorStop(.7,W[0]);gr.addColorStop(1,P[2]);c.fillStyle=gr;c.beginPath();c.moveTo(-s.w/2,0);c.quadraticCurveTo(-s.w*.4,-H*.5,0,-H);c.quadraticCurveTo(s.w*.4,-H*.5,s.w/2,0);c.closePath();c.fill();
        c.fillStyle=W[1];for(let j=1;j<4;j++){const y=-H*j/4.2,sd=j%2?1:-1;c.beginPath();c.moveTo(sd*s.w*.3*(1-j/4),y);c.lineTo(sd*s.w*.9,y-6*K);c.lineTo(sd*s.w*.2*(1-j/4),y-4*K);c.fill()}
        c.globalCompositeOperation='lighter';c.fillStyle=P[1];c.globalAlpha=.8;c.beginPath();c.arc(0,-H,3*K,0,6.283);c.fill();c.restore()}
      if(t2>grow+hold+back)this.done=true}}})})}
// skill 3: a ribbon of glowing pollen sweeps the field, then a great flower blooms under every enemy
var vfxBloom=function(h,ids,S){const P=S.vp,sp=vSp(),pts=ids.map(t=>rlbPt(t,'foot')).filter(Boolean);if(!pts.length)return Promise.resolve();
  const K=Math.max(1,pts[0].w/150),sweep=.4/sp,open=.28/sp,hold=.2/sp;
  const far=pts.reduce((m,q)=>q.x>m.x?q:m,pts[0]);
  return new Promise(res=>{let t=0,hit=false;VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/sweep);
    if(k<1){for(let i=0;i<4;i++){const u=Math.max(0,k-i*.03),x=h.x+(far.x+60-h.x)*u,y=h.y+(far.y-30-h.y)*u-Math.sin(u*Math.PI)*120*K;vfxP({x:x+vR(-8,8),y:y+vR(-8,8),vx:vR(-40,40),vy:vR(-40,40),life:vR(.3,.7),s:vR(2,4)*K,c:rlRand(P),shape:i%2?'star':'c',vr:6})}}
    const t2=t-sweep;if(t2>0){const g=Math.min(1,t2/open),e=1-Math.pow(1-g,3),fade=Math.max(0,1-Math.max(0,t2-open-hold)/.25);
      for(const q of pts){c.save();c.translate(q.x,q.y-6*K);c.scale(1,.5);c.rotate(t2*1.4);c.globalAlpha=fade;
        for(let ring=0;ring<2;ring++){const n=ring?6:8,R=(ring?52:80)*K*e;for(let i=0;i<n;i++){c.save();c.rotate(i/n*6.283+(ring?.4:0));const gr=c.createLinearGradient(0,0,0,-R);gr.addColorStop(0,P[3]);gr.addColorStop(.45,ring?'#fff3c6':P[2]);gr.addColorStop(1,ring?'#ffffff':'#f4ffd8');c.fillStyle=gr;c.strokeStyle=S.wood[1];c.lineWidth=2;c.beginPath();c.ellipse(0,-R*.55,R*.24,R*.55,0,0,6.283);c.fill();c.stroke();c.restore()}}
        c.globalCompositeOperation='lighter';const cg=c.createRadialGradient(0,0,0,0,0,18*K);cg.addColorStop(0,'#fff8c4');cg.addColorStop(.5,'#ffd24a');cg.addColorStop(1,'rgba(255,200,60,0)');c.fillStyle=cg;c.beginPath();c.arc(0,0,26*K*e,0,6.283);c.fill();c.restore()}
      if(g>=1&&!hit){hit=true;for(const q of pts){vfxP({x:q.x,y:q.y-20*K,life:.4,s:8*K,grow:200*K,c:P[2],shape:'shock'});for(let i=0;i<22;i++){const a=-Math.PI*vR(.05,.95),v=vR(120,320)*K;vfxP({x:q.x,y:q.y-10*K,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ay:380,drag:.97,life:vR(.5,.9),s:vR(4,8)*K,c:rlRand(P),shape:'leaf',vr:vR(-10,10)})}}res()}
      if(fade<=0)this.done=true}}})})}
// skill 2: leaves gather in front of each ally and lock into a glowing leaf-shield
var rlArtSupportBark=function(S,e){const P=S.vp,W=S.wood,sp=vSp();e.t.forEach((uid,n)=>{const q=rlbPt(uid);if(!q)return;const K=q.w/240,d=1,cx=q.x+q.w*.22*d,cy=q.y;let t=-n*.07/sp;
  const leaves=Array.from({length:12},()=>({a:vR(0,6.283),r:vR(90,150)*K,o:vR(-.4,.4)}));
  VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const gather=.3/sp,hold=.55/sp,out=.25/sp;if(t>gather+hold+out){this.done=true;return}
    c.save();c.globalCompositeOperation='lighter';
    if(t<gather){const k=t/gather;for(const L of leaves){const r=L.r*(1-k),x=cx+Math.cos(L.a+k*2)*r,y=cy+Math.sin(L.a+k*2)*r*.8;c.save();c.translate(x,y);c.rotate(L.a+k*4);c.fillStyle=P[2];c.globalAlpha=.9;c.beginPath();c.ellipse(0,0,9*K,4*K,0,0,6.283);c.fill();c.restore()}}
    else{const k=Math.min(1,(t-gather)/(.12/sp)),fade=t>gather+hold?1-(t-gather-hold)/out:1,pop=1+.18*Math.sin(Math.min(1,k)*Math.PI),Hh=q.h*.42*pop,Ww=q.w*.2*pop;
      c.globalAlpha=.75*fade;const gr=c.createLinearGradient(cx,cy-Hh,cx,cy+Hh);gr.addColorStop(0,P[1]);gr.addColorStop(.5,P[2]);gr.addColorStop(1,P[3]);c.fillStyle=gr;
      c.beginPath();c.moveTo(cx,cy-Hh);c.quadraticCurveTo(cx+Ww*1.6,cy,cx,cy+Hh);c.quadraticCurveTo(cx-Ww*1.6,cy,cx,cy-Hh);c.fill();
      c.globalAlpha=fade;c.strokeStyle=W[0];c.lineWidth=3*K+1;c.stroke();c.strokeStyle=P[0];c.lineWidth=1.5;c.beginPath();c.moveTo(cx,cy-Hh*.9);c.lineTo(cx,cy+Hh*.9);
      for(let i=-2;i<=2;i++){const y=cy+i*Hh*.3;c.moveTo(cx,y);c.lineTo(cx+Ww*.8,y-Hh*.15);c.moveTo(cx,y);c.lineTo(cx-Ww*.8,y-Hh*.15)}c.stroke();
      const sh=(t*2.2)%1;c.globalAlpha=.6*fade*(1-sh);c.strokeStyle=P[1];c.lineWidth=2;c.beginPath();c.ellipse(cx,cy,Ww*(1+sh*1.5),Hh*(1+sh*.5),0,0,6.283);c.stroke()}
    c.restore()}})})}

/* ---------- Thornwick, painted effects (cut from his own casting sheet) ---------- */
const TH_FX={roots:'art/fx-th-roots.webp',ring:'art/fx-th-ring.webp',shield:'art/fx-th-shield.webp',beam:'art/fx-th-beam.webp'};

const thImg=k=>artImg(TH_FX[k]);
const glow=(c,x,y,r,col,a)=>{c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#f6ffd8');g.addColorStop(.3,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.restore()};
// Thornroot: a dark crack runs along the ground, then gnarled roots tear up around the enemy
vfxRoots=function(h,uid,tid,S){const P=S.vp,W=S.wood,sp=vSp(),a=rlbPt(uid,'foot'),b=rlbPt(tid,'foot');if(!a||!b)return Promise.resolve();
  const K=b.w/150,run=.24/sp,grow=.14/sp,hold=.38/sp,back=.22/sp,path=[],N=16,img=thImg('roots');
  for(let i=0;i<=N;i++){const k=i/N;path.push([a.x+(b.x-a.x)*k+(i&&i<N?vR(-5,5):0),a.y+(b.y-a.y)*k+(i&&i<N?vR(-3,3):0)])}
  return new Promise(res=>{let t=0,hit=false;VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/run),n=Math.max(1,Math.round(k*N)),fade=Math.max(0,1-Math.max(0,t-run-grow-hold)/back);
    c.save();c.globalAlpha=.85*fade;c.strokeStyle='#2a1a0c';c.lineWidth=5;c.lineCap='round';c.beginPath();path.slice(0,n+1).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
    c.globalCompositeOperation='lighter';c.strokeStyle=P[2];c.lineWidth=1.6;c.stroke();c.restore();
    if(k<1&&Math.random()<.7){const[x,y]=path[n];vfxP({x,y,vx:vR(-50,50),vy:vR(-140,-50),ay:520,life:vR(.3,.5),s:vR(2,4),c:rlRand(W),shape:'sq',vr:8,glow:false})}
    const t2=t-run;if(t2>0){const g=t2<grow?1-Math.pow(1-t2/grow,3):1,sink=t2>grow+hold?Math.min(1,(t2-grow-hold)/back):0;
      if(!hit){hit=true;rlbShake&&rlbShake(false);for(let i=0;i<16;i++)vfxP({x:b.x+vR(-50,50)*K,y:b.y,vx:vR(-140,140),vy:vR(-340,-120),ay:760,life:vR(.4,.7),s:vR(3,6),c:rlRand(W),shape:'sq',vr:10,glow:false});res()}
      glow(c,b.x,b.y-10*K,70*K*g,P[2],.8*(1-sink));
      if(img){const w=b.w*1.55,hh=w*img.naturalHeight/img.naturalWidth,H=hh*g*(1-sink*.6);c.save();c.globalAlpha=1-sink;c.drawImage(img,b.x-w/2,b.y+hh*.12-H,w,H);c.restore()}
      if(t2>grow+hold+back)this.done=true}}})})};
// Barkward: the crystal leaf-shield from his art forms in front of each ally
rlArtSupportBark=function(S,e){const P=S.vp,sp=vSp(),img=S.shield?artImg(S.shield):thImg('shield');e.t.forEach((uid,n)=>{const q=rlbPt(uid);if(!q)return;const cx=q.x+q.w*.24,cy=q.y+q.h*.05;let t=-n*.08/sp;
  const leaves=Array.from({length:10},()=>({a:vR(0,6.283),r:vR(80,140)*q.w/240}));
  VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const gather=.22/sp,hold=.7/sp,out=.25/sp;if(t>gather+hold+out){this.done=true;return}
    if(t<gather){const k=t/gather;for(const L of leaves){const r=L.r*(1-k);vfxP({x:cx+Math.cos(L.a+k*3)*r,y:cy+Math.sin(L.a+k*3)*r*.8,life:.08,s:4,c:P[2],shape:'leaf',rot:L.a})}return}
    const k=Math.min(1,(t-gather)/(.14/sp)),fade=t>gather+hold?1-(t-gather-hold)/out:1,pop=.75+.25*(1-Math.pow(1-k,3))+.06*Math.sin(Math.min(1,k)*Math.PI);
    const H=q.h*.62*pop;glow(c,cx,cy,H*.65,P[2],.5*fade);
    if(img){const w=H*img.naturalWidth/img.naturalHeight;c.save();c.globalAlpha=fade;c.drawImage(img,cx-w/2,cy-H/2,w,H);c.restore()}
    if(k<1&&k>.5)for(let i=0;i<3;i++)vfxP({x:cx+vR(-15,15),y:cy+vR(-H/2,H/2),vx:vR(-80,80),vy:vR(-80,40),life:.4,s:vR(2,4),c:rlRand(P),shape:'star',vr:6})}})})};
// Wildbloom: green bolts streak from his staff, then a ring of living vines snaps shut around every enemy
vfxBloom=function(h,ids,S){const P=S.vp,W=S.wood,sp=vSp(),pts=ids.map(t=>rlbPt(t)).filter(Boolean),beam=thImg('beam'),ring=thImg('ring');if(!pts.length)return Promise.resolve();
  const fly=.26/sp,snap=.2/sp,hold=.35/sp,out=.25/sp;
  return new Promise(res=>{let t=0,hit=false;VFX.items.push({step(dt,c){t+=dt;
    pts.forEach((q,i)=>{const t0=i*.06/sp,k=Math.min(1,Math.max(0,(t-t0)/fly));
      if(k>0&&k<1&&beam){const x=h.x+(q.x-h.x)*k,y=h.y+(q.y-h.y)*k,ang=Math.atan2(q.y-h.y,q.x-h.x),L=110*h.k*1.8;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(ang);c.drawImage(beam,-L,-L*beam.naturalHeight/beam.naturalWidth/2,L,L*beam.naturalHeight/beam.naturalWidth);c.restore()}
      const t2=t-t0-fly;if(t2>0&&ring){const s=t2<snap?1.7-0.75*(1-Math.pow(1-t2/snap,3)):.95,fade=t2>snap+hold?Math.max(0,1-(t2-snap-hold)/out):1,R=q.h*.62*s;
        glow(c,q.x,q.y,R*.9,P[2],.35*fade);c.save();c.globalAlpha=Math.min(1,t2/(snap*.5))*fade;c.translate(q.x,q.y);c.rotate((1-Math.min(1,t2/snap))*-.6);c.drawImage(ring,-R,-R,R*2,R*2);c.restore();
        if(!q.hit&&t2>=snap){q.hit=1;vfxP({x:q.x,y:q.y,life:.35,s:10,grow:220,c:P[2],shape:'shock'});for(let j=0;j<18;j++){const a=Math.random()*6.283,v=vR(120,300);vfxP({x:q.x+Math.cos(a)*R*.8,y:q.y+Math.sin(a)*R*.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ay:300,drag:.95,life:vR(.4,.7),s:vR(4,7),c:rlRand([P[2],P[3],W[0]]),shape:'leaf',vr:vR(-10,10),glow:false})}}}});
    if(!hit&&pts.every(q=>q.hit)){hit=true;res()}
    if(t>fly+snap+hold+out+pts.length*.06/sp+.05)this.done=true}})})};

/* ================================================================
   PAINTED SPELLS (used by every hero from here on)
   Cut the magic out of a hero's casting sheet and list it on each form's spell:
     paint:{ shot:'art/..'   a projectile pointing right; flies from the hand to the target
             burst:'art/..'  (optional) impact picture; otherwise the shot flares into a star
             sigil:'art/..'  (optional) magic circle: flashes on targets, or hangs above them for 'rain'
             aura:'art/..'   (optional) wraps each ally for support skills
             aoe:'fan'|'rain' area skills: shots to every enemy, or a sigil above each enemy that drops a shot
             route:true      leave a dotted map-route behind the shot }
   ================================================================ */
function paintScale(h){return Math.max(1,h.k*1.7)}
function paintBurst(x,y,S,K,big){const P=S.vp,p=S.paint,img=p.burst&&artImg(p.burst),sig=p.sigil&&artImg(p.sigil),shot=artImg(p.shot);let t=0;const life=.42/vSp();
  VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/life),a=k<.25?k/.25:1-(k-.25)/.75,s=.55+.65*(1-Math.pow(1-k,3));c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,a);c.translate(x,y);
    if(img){const w=110*K*s*(big?1.2:1),h=w*img.naturalHeight/img.naturalWidth;c.drawImage(img,-w/2,-h/2,w,h)}
    else if(sig&&big){c.rotate(t*1.5);const w=120*K*s;c.drawImage(sig,-w/2,-w/2,w,w)}
    else if(shot){c.rotate(t*.8);const L=70*K*s*(p.sz||1),H=L*shot.naturalHeight/shot.naturalWidth;for(let i=0;i<3;i++){c.rotate(2.094);c.drawImage(shot,0,-H/2,L,H)}}
    c.restore();if(k>=1)this.done=true}});
  for(let i=0;i<14;i++){const a=Math.random()*6.283,v=vR(90,260)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.88,life:vR(.25,.5),s:vR(2,4)*K,c:rlRand(P)})}}
function paintShot(x0,y0,x1,y1,S,K,big,arc){const p=S.paint,img=artImg(p.shot),P=S.vp,sp=vSp(),dur=(big?.34:.28)/sp,trail=[];let t=0;
  return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),e=k*k*(3-2*k),bend=arc||0,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e+bend*Math.sin(Math.PI*e),
      dx=(x1-x0)+bend*Math.PI*Math.cos(Math.PI*e)*0,ang=Math.atan2((y1-y0)+bend*Math.PI*Math.cos(Math.PI*e),x1-x0);trail.push([x,y]);
    c.save();if(p.route&&trail.length>1){c.setLineDash([6*K,7*K]);c.lineWidth=2*K;c.strokeStyle=P[2];c.globalAlpha=.8;c.beginPath();trail.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();c.setLineDash([])}
    c.globalCompositeOperation='lighter';c.globalAlpha=1;
    if(img){const L=(big?130:105)*K*(p.sz||1),H=L*img.naturalHeight/img.naturalWidth;c.translate(x,y);c.rotate(ang);c.drawImage(img,-L*.85,-H/2,L,H)}
    c.restore();if(Math.random()<.8)vfxP({x,y,vx:-Math.cos(ang)*80+vR(-30,30),vy:-Math.sin(ang)*80+vR(-30,30),life:vR(.2,.4),s:vR(2,4)*K,c:rlRand(P)});
    if(k>=1){this.done=true;paintBurst(x1,y1,S,K,big);res()}}})})}
function paintRain(h,pts,S){const p=S.paint,P=S.vp,sp=vSp(),K=paintScale(h),sig=p.sigil&&artImg(p.sigil),shot=artImg(p.shot),open=.3/sp,fall=.18/sp,hold=.25/sp;
  for(let i=0;i<12;i++)vfxP({x:h.x,y:h.y,vx:vR(-60,60),vy:vR(-380,-200),drag:.92,life:vR(.3,.6),s:vR(2,4)*K,c:rlRand(P)});
  return Promise.all(pts.map((q,i)=>new Promise(res=>{const sx=q.x,sy=Math.max(40,q.y-q.h*1.05);let t=-i*.08/sp,hit=false;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const g=Math.min(1,t/open),fade=Math.max(0,1-Math.max(0,t-open-fall-hold)/.25);
      c.save();c.globalCompositeOperation='lighter';c.translate(sx,sy);c.globalAlpha=g*fade;c.scale(1,.42);c.rotate(t*1.8);
      if(sig){const w=110*K*(.4+.6*g);c.drawImage(sig,-w/2,-w/2,w,w)}else{const gr=c.createRadialGradient(0,0,0,0,0,50*K);gr.addColorStop(0,P[1]);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.beginPath();c.arc(0,0,50*K,0,6.283);c.fill()}
      c.restore();const t2=t-open;
      if(t2>0&&t2<fall&&shot){const k=t2/fall,y=sy+(q.y-sy)*k*k,L=110*K,H=L*shot.naturalHeight/shot.naturalWidth;c.save();c.globalCompositeOperation='lighter';c.translate(sx,y);c.rotate(Math.PI/2);c.drawImage(shot,-L*.85,-H/2,L,H);c.restore()}
      if(t2>=fall&&!hit){hit=true;paintBurst(q.x,q.y,S,K,true);vfxP({x:q.x,y:q.y,life:.35,s:8,grow:200*K,c:P[2],shape:'shock'});res()}
      if(fade<=0&&hit)this.done=true}})})))}
function paintSupport(S,e){const p=S.paint,P=S.vp,sp=vSp(),img=artImg(p.aura||p.sigil);if(!img)return;e.t.forEach((uid,n)=>{const q=rlbPt(uid);if(!q)return;let t=-n*.07/sp;const life=.9/sp;
  VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}const a=Math.sin(Math.PI*k),H=q.h*1.05*(.85+.15*k);
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.translate(q.x,q.y);c.rotate(-t*4);const w=H*img.naturalWidth/img.naturalHeight;c.drawImage(img,-w/2,-H/2,w,H);c.rotate(Math.PI);c.globalAlpha=a*.5;c.drawImage(img,-w/2,-H/2,w,H);c.restore();
    if(Math.random()<.4)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:q.y+vR(-q.h/3,q.h/3),vy:vR(-90,-30),life:vR(.3,.6),s:vR(2,4),c:rlRand(P)})}})})}
(function(){const oFire=rlArtFire,oShot=vfxArtShot,oSup=rlArtSupport;
  rlArtFire=async function(S,e,sk,ult){if(!S.paint)return oFire(S,e,sk,ult);const h=rlArtHand(S);if(!h)return;const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);if(!pts.length)return;const K=paintScale(h),sp=vSp();
    if(sk.tg==='eA'&&S.paint.aoe==='rain')return paintRain(h,pts,S);
    const n=sk.tg==='eA'?1:Math.min(3,sk.h||1),arc=S.paint.arc!=null?S.paint.arc:S.paint.route?-60:-18;
    await Promise.all(pts.flatMap((q,j)=>Array.from({length:n},(_,i)=>new Promise(r=>setTimeout(()=>paintShot(h.x,h.y,q.x,q.y,S,K,sk.tg==='eA'||ult,arc*(j%2?-1:1)).then(r),(i*120+j*70)/sp)))))};
  vfxArtShot=function(h,tp,S,big){return S.paint?paintShot(h.x,h.y,tp.x,tp.y,S,paintScale(h),big,-18):oShot(h,tp,S,big)};
  rlArtSupport=function(S,e,sk){return S.paint&&(S.paint.aura||S.paint.sigil)?paintSupport(S,e):oSup(S,e,sk)};
  Object.values(RL_ART).forEach(A=>(A.spell||[]).forEach(S=>S&&S.paint&&['shot','burst','sigil','aura'].forEach(k=>S.paint[k]&&artSoon(S.paint[k]))));
})();

/* per-skill painted effects, and two more area styles: 'erupt' (bursts up under each enemy)
   and 'sweep' (one wave rolls across the whole enemy line) */
function paintErupt(pts,S){const p=S.paint,P=S.vp,sp=vSp(),img=artImg(p.burst||p.shot);
  return Promise.all(pts.map((q,i)=>new Promise(res=>{let t=-i*.08/sp,hit=false;const life=.7/sp,foot=q.y+q.h*.45;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.25),a=k<.6?1:1-(k-.6)/.4;
      if(!hit&&k>.15){hit=true;for(let j=0;j<16;j++)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:foot,vx:vR(-120,120),vy:vR(-320,-120),ay:700,life:vR(.4,.7),s:vR(2,5),c:rlRand(P),shape:'sq',vr:8,glow:false});res()}
      if(img){const w=q.w*1.3*(p.sz||1),H=w*img.naturalHeight/img.naturalWidth*(1-Math.pow(1-g,3));c.save();c.globalAlpha=a;c.drawImage(img,q.x-w/2,foot-H,w,H);c.restore()}}})})))}
function paintSweep(h,pts,S){const p=S.paint,P=S.vp,sp=vSp(),img=artImg(p.burst||p.shot),x0=Math.min(...pts.map(q=>q.x-q.w)),x1=Math.max(...pts.map(q=>q.x+q.w)),yb=Math.max(...pts.map(q=>q.y+q.h*.45)),Hh=Math.max(...pts.map(q=>q.h))*1.25,dur=.6/sp;
  return new Promise(res=>{let t=0;const hit=new Set();VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),x=x0+(x1-x0)*k,a=k<.8?1:1-(k-.8)/.2;
    if(img){const w=Hh*img.naturalWidth/img.naturalHeight;c.save();c.globalAlpha=a;c.drawImage(img,x-w/2,yb-Hh,w,Hh);c.restore()}
    if(Math.random()<.9)vfxP({x:x+vR(-20,20),y:yb-vR(0,Hh*.6),vx:vR(40,160),vy:vR(-120,20),ay:300,life:vR(.3,.6),s:vR(2,5),c:rlRand(P),shape:'sq',vr:6,glow:false});
    pts.forEach((q,i)=>{if(!hit.has(i)&&x>=q.x){hit.add(i);paintBurst(q.x,q.y,Object.assign({},S,{paint:{shot:p.burst||p.shot}}),1.2,false)}});
    if(hit.size>=pts.length&&!this.r){this.r=1;res()}if(k>=1){this.done=true;if(!this.r)res()}}})})}
(function(){const prev=rlArtFire,prevSup=rlArtSupport;
  rlArtFire=async function(S,e,sk,ult){if(S.bySkill){const p=S.bySkill[e.s]||S.bySkill[0]||{};S=Object.assign({},S,{paint:p,bySkill:null},p.hand?{hand:p.hand}:{});
      if(p.aoe==='spearrain'){const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);const h=rlArtHand(S);if(h)await vfxShootUp(h,S,p.img);return vfxSpearRain(pts,S,p.img)}
      if(p.aoe==='permafrost'){const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);return vfxPermafrost(pts,S,p.img)}
      if(p.aoe==='meteor'){const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);const h=rlArtHand(S);if(h)await vfxShootUp(h,S,p.img);return vfxMeteor(pts,p.shatter?Object.assign({},S,{shatter:1}):S,p.img)}
      if(p.aoe==='spearsweep'){const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);return vfxSpearSweep(pts,S)}
      if(sk.tg==='eA'&&(p.aoe==='erupt'||p.aoe==='sweep')){const h=rlArtHand(S);const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);if(!pts.length)return;if(p.up&&h){await vfxShootUp(h,S,p.up);}return p.aoe==='erupt'?paintErupt(pts,S):paintSweep(h,pts,S)}}
    return prev(S,e,sk,ult)};
  Object.values(RL_ART).forEach(A=>(A.spell||[]).forEach(S=>S&&S.bySkill&&S.bySkill.forEach(p=>p&&['shot','burst','sigil','aura','img','up'].forEach(k=>p[k]&&artSoon(p[k])))));
})();

/* a broad spear sweep across the enemy line: silver slash arcs, dust and a shove */
function vfxSpearSweep(pts,S){if(!pts.length)return Promise.resolve();const P=S.vp,sp=vSp();
  return Promise.all(pts.map((q,i)=>new Promise(res=>{let t=-i*.07/sp,hit=false;const life=.42/sp,R=q.w*.75;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}
      const a0=-2.4,a1=.6,a=a0+(a1-a0)*Math.min(1,k*1.6),fade=k<.6?1:1-(k-.6)/.4;
      c.save();c.translate(q.x,q.y);c.globalAlpha=fade;c.lineCap='round';
      for(let j=0;j<3;j++){c.strokeStyle=j===0?'rgba(60,45,30,.55)':j===1?'#e6ecf2':'#ffffff';c.lineWidth=[14,6,2][j];c.beginPath();c.arc(0,0,R,Math.max(a0,a-1.3),a);c.stroke()}
      c.restore();
      if(!hit&&k>.35){hit=true;rlbShake&&rlbShake(false);for(let j=0;j<14;j++)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:q.y+q.h*.4,vx:vR(-160,160),vy:vR(-260,-80),ay:700,life:vR(.35,.6),s:vR(3,6),c:rlRand(['#8a6a4a','#c9a26a','#5a4630']),shape:'sq',vr:8,glow:false});
        vfxP({x:q.x,y:q.y,life:.3,s:6,grow:150,c:'#f4ead0',shape:'shock'});res()}}})})))}

/* ---------- Ren (fire fox): a fire crescent where his blade lands, and a ring of fire for Flame Ward ---------- */
function rlArtMelee(u,tp,big,si){const A=RL_ART[u.id];
  if(A&&A.impactSk&&A.impactSk[si]){const P=RL_VP[u.id],foot=tp.y+tp.h*.42;let t=0;const life=.7/vSp();
    VFX.items.push({step(dt,c){t+=dt;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.2),a=k<.6?1:1-(k-.6)/.4;c.save();c.globalAlpha=a;
      for(let i=0;i<7;i++){const ox=(i-3)*tp.w*.13,r=tp.w*(.12+.05*Math.sin(i*1.7))*g;c.fillStyle=i%2?P[2]:P[3];c.beginPath();c.ellipse(tp.x+ox,foot-r*.35,r,r*.7,0,Math.PI,0);c.fill()}
      c.restore()}});for(let i=0;i<26;i++)vfxP({x:tp.x+vR(-tp.w/3,tp.w/3),y:tp.y+tp.h*.4,vx:vR(-160,160),vy:vR(-380,-140),ay:800,life:vR(.4,.8),s:vR(3,7),c:rlRand(P),shape:'sq',vr:8,glow:false});rlbShake(true);return true}if(A&&A.impact){const st=crStage(u.lv||crLv(u.id));paintErupt([tp],{vp:RL_VP[u.id],paint:{burst:A.impact[st]}});rlbShake(true);return true}
  if(!A||!A.slash)return false;const st=crStage(u.lv||crLv(u.id)),sp=vSp(),d=u.side?-1:1,R=tp.h*.55*(1+.12*st),P=RL_VP[u.id]||RL_VP.fox;let t=0;const life=.42/sp;
  VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/life),sw=-1.9+3.2*Math.min(1,k/.45),a=k<.45?1:1-(k-.45)/.55;c.save();c.translate(tp.x,tp.y);c.scale(d,1);c.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){const w=[26,15,6][i]*(1+.3*st),col=[P[3],P[2],P[0]][i];c.globalAlpha=a*[.55,.8,1][i];c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(-R*.25,0,R,-1.9,Math.max(-1.89,sw));c.stroke()}
    c.restore();if(k<.5)for(let i=0;i<3;i++){const an=-1.9+3.2*Math.min(1,k/.45)+vR(-.2,.2);vfxP({x:tp.x+d*(Math.cos(an)*R-R*.25),y:tp.y+Math.sin(an)*R,vx:d*vR(20,140),vy:vR(-160,-40),ay:200,life:vR(.3,.6),s:vR(2,5),c:rlRand(P)})}
    if(k>=1)this.done=true}});
  vfxP({x:tp.x,y:tp.y,life:.3,s:8,grow:200,c:P[2],shape:'shock'});for(let i=0;i<18;i++){const a=Math.random()*6.283,v=vR(80,260);vfxP({x:tp.x,y:tp.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,drag:.9,life:vR(.3,.6),s:vR(2,5),c:rlRand(P)})}
  return true}
function vfxFlameWard(S,e){const P=S.vp,sp=vSp(),big=S.big;e.t.forEach((uid,n)=>{const q=rlbPt(uid);if(!q)return;let t=-n*.08/sp;const life=1/sp,R=q.h*.62;
  VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.3),a=k<.7?1:1-(k-.7)/.3;c.save();c.globalCompositeOperation='lighter';c.translate(q.x,q.y);
    c.globalAlpha=a*.25;c.fillStyle=P[2];c.beginPath();c.ellipse(0,0,R*.8*g,R*g,0,0,6.283);c.fill();
    for(let i=0;i<3;i++){c.globalAlpha=a*[.5,.8,1][i];c.strokeStyle=[P[3],P[2],P[1]][i];c.lineWidth=[12,7,3][i];c.beginPath();c.ellipse(0,0,R*.8*g,R*g,0,0,6.283);c.stroke()}
    c.restore();const fl=big?5:3;for(let i=0;i<fl;i++){const an=Math.random()*6.283;vfxP({x:q.x+Math.cos(an)*R*.8*g,y:q.y+Math.sin(an)*R*g,vy:vR(-150,-60),life:vR(.3,.6),s:vR(3,7),c:rlRand(P),shape:i%2?'c':'dia',vr:4})}}})})}
(function(){const prev=rlArtSupport;rlArtSupport=function(S,e,sk){if(S.support==='lantern')return vfxLantern(S,e,sk);if(S.support==='moonwell')return vfxMoonwell(S,e,sk);if(S.support==='flameward'||S.support==='ring')return vfxFlameWard(S,e);return prev(S,e,sk)}})();

/* volley fired skyward before an arrow rain lands: flaming arrows streak up off the top of the stage */
/* Permafrost Ring: a frost ring races out under each enemy and ice crystals spear up around them */
function vfxPermafrost(pts,S,src){const img=artImg(src),P=S.vp,sp=vSp();rlbShake(true);
  return Promise.all(pts.map((q,j)=>new Promise(res=>{let t=-j*.07/sp,hit=false;const life=1.2/sp,foot=q.y+q.h*.45;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}if(k>.28&&!hit){hit=true;res()}
      if(!img)return;const g=Math.min(1,k/.28),e=1-Math.pow(1-g,3),sy=.25+.75*e,a=k<.72?Math.min(1,g*1.6):1-(k-.72)/.28;
      // the ring from the art, rising out of the ground under the enemy (its centre sits ~72% down the picture)
      const W=q.w*1.45*(.8+.2*e),H=W*img.naturalHeight/img.naturalWidth;c.save();c.globalAlpha=a;c.translate(q.x,foot);c.scale(1,sy);c.drawImage(img,-W/2,-H*.72,W,H);c.restore();
      if(Math.random()<.5)vfxP({x:q.x+vR(-W*.4,W*.4),y:foot-vR(0,q.h*.5),vx:vR(-15,15),vy:vR(-50,-10),life:vR(.4,.8),s:vR(2,3),c:rlRand(P),shape:'dia',vr:3})}})})))}

/* Ignition Burst: fireballs fly up off the staff, then drop straight onto each enemy and blossom into flame */
function vfxMeteor(pts,S,src){const img=artImg(src),P=S.vp,sp=vSp();
  return Promise.all(pts.map((q,j)=>new Promise(res=>{let t=-j*.08/sp,hit=false;const life=.36/sp,x1=q.x,y1=q.y+q.h*.18,x0=x1-q.h*.35,y0=y1-q.h*2.2,ang=Math.atan2(y1-y0,x1-x0),L=q.h*1.05;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=Math.min(1,t/life),e=k*k,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
      if(img){const H=L*img.naturalHeight/img.naturalWidth;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(ang);c.drawImage(img,-L*.88,-H/2,L,H);c.restore()}
      if(Math.random()<.9)vfxP({x:x+vR(-6,6),y:y-vR(0,20),vx:vR(-30,30),vy:vR(-90,-30),life:vR(.2,.45),s:vR(2,5),c:rlRand(P)});
      if(k>=1&&!hit){hit=true;this.done=true;(S.shatter?vfxShatter:vfxIgnite)(q,P);res()}}})})))}
// glass hitting home: a bright flash and a spray of glittering shards, no flame
function vfxShatter(q,P){const sp=vSp(),cy=q.y+q.h*.15;rlbShake(false);vfxP({x:q.x,y:cy,life:.3,s:8,grow:160,c:P[1],shape:'shock'});
  for(let i=0;i<26;i++){const an=Math.random()*6.283,v=vR(140,360);vfxP({x:q.x,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v-90,ay:520,life:vR(.35,.7)/sp,s:vR(3,7),c:rlRand(P),shape:'dia',vr:vR(-8,8)})}}
function vfxIgnite(q,P){const sp=vSp(),life=.7/sp,R=q.w*.62,foot=q.y+q.h*.42;let t=0;rlbShake(true);
  VFX.items.push({step(dt,c){t+=dt;const k=t/life;if(k>=1){this.done=true;return}const g=1-Math.pow(1-Math.min(1,k/.35),3),a=k<.45?1:1-(k-.45)/.55;
    c.save();c.globalCompositeOperation='lighter';
    // ground ring
    c.save();c.translate(q.x,foot);c.scale(1,.3);c.globalAlpha=a*.9;c.strokeStyle=P[2];c.lineWidth=6;c.beginPath();c.arc(0,0,R*1.15*g,0,6.283);c.stroke();c.globalAlpha=a*.45;c.fillStyle=P[3];c.beginPath();c.arc(0,0,R*1.1*g,0,6.283);c.fill();c.restore();
    // fireball bloom
    const cy=q.y+q.h*.1,rg=c.createRadialGradient(q.x,cy,0,q.x,cy,R*g);rg.addColorStop(0,P[0]);rg.addColorStop(.35,P[1]);rg.addColorStop(.7,P[2]);rg.addColorStop(1,'rgba(0,0,0,0)');
    c.globalAlpha=a*.95;c.fillStyle=rg;c.beginPath();c.arc(q.x,cy,R*g,0,6.283);c.fill();
    // petals of flame
    for(let i=0;i<8;i++){const an=i/8*6.283+k*1.2,r0=R*.35*g,r1=R*(.8+.25*Math.sin(i*2.3))*g;c.globalAlpha=a*.85;c.fillStyle=i%2?P[2]:P[1];c.beginPath();
      c.moveTo(q.x+Math.cos(an-.22)*r0,cy+Math.sin(an-.22)*r0);c.quadraticCurveTo(q.x+Math.cos(an)*r1*1.1,cy+Math.sin(an)*r1*1.1,q.x+Math.cos(an+.22)*r0,cy+Math.sin(an+.22)*r0);c.fill()}
    c.restore()}});
  for(let i=0;i<22;i++)vfxP({x:q.x+vR(-q.w*.35,q.w*.35),y:foot-vR(0,q.h*.3),vx:vR(-60,60),vy:vR(-360,-140),ay:-60,drag:.96,life:vR(.45,.85)/sp,s:vR(3,7),c:rlRand(P),shape:i%3?'c':'dia',vr:4});
  for(let i=0;i<14;i++){const an=Math.random()*6.283,v=vR(120,300);vfxP({x:q.x,y:q.y+q.h*.1,vx:Math.cos(an)*v,vy:Math.sin(an)*v-80,ay:400,life:vR(.3,.6),s:vR(2,4),c:rlRand(P)})}}

function vfxShootUp(h,S,src){const img=artImg(src),P=S.vp,sp=vSp(),n=5;
  return new Promise(res=>{let done=0;for(let i=0;i<n;i++){let t=-i*.06/sp;const life=.42/sp,ang=-Math.PI/2+h.d*(.22+i*.06),L=60*Math.max(1,h.k*1.7);
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=Math.min(1,t/life),e=k*k,x=h.x+Math.cos(ang)*900*e,y=h.y+Math.sin(ang)*900*e;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=k<.8?1:1-(k-.8)/.2;c.translate(x,y);c.rotate(ang);
      if(img){const H=L*img.naturalHeight/img.naturalWidth;c.drawImage(img,-L/2,-H/2,L,H)}c.restore();
      if(Math.random()<.8)vfxP({x,y,vx:vR(-30,30),vy:vR(40,120),life:vR(.2,.45),s:vR(2,5),c:rlRand(P)});
      if(k>=1){this.done=true;if(++done===n)res()}}})}
    vfxP({x:h.x,y:h.y,life:.3,s:8,grow:180,c:P[2],shape:'shock'})}).then(()=>new Promise(r=>setTimeout(r,60/sp)))}

/* Aurelle: healing that flows onto allies. 0 = a moonwater stream arcs from her staff to one ally;
   1 = dew rains down on every ally; 2 = a crescent moon rises and a sanctuary dome closes over the team */
const DEER_FX={stream:'art/fx-deer-stream.webp',dew:'art/fx-deer-dew.webp',moon:'art/fx-deer-moon.webp'};
function vfxMoonwell(S,e,sk){const P=S.vp,sp=vSp(),h=rlArtHand(S),pts=e.t.map(t=>({uid:t,q:rlbPt(t)})).filter(o=>o.q);if(!pts.length)return;const glow=(x,y,R)=>vfxP({x,y,life:.45,s:R*.3,grow:R*3,c:P[1],shape:'shock'});
  const sparkle=q=>{for(let i=0;i<18;i++)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:q.y+vR(-q.h/3,q.h/2),vy:vR(-110,-40),life:vR(.5,.9),s:vR(2,5),c:rlRand(P),shape:i%3?'c':'star',vr:3});vfxHeal(q.x,q.y)};
  if(h)glow(h.x,h.y,14);
  if(e.s===0){const q=pts[0].q;if(!h){sparkle(q);return}
    return paintShot(h.x,h.y,q.x,q.y-q.h*.1,Object.assign({},S,{paint:{shot:DEER_FX.stream}}),Math.max(1,h.k*1.6),true,-90).then(()=>{sparkle(q);glow(q.x,q.y,20)})}
  if(e.s===1){const img=artImg(DEER_FX.dew);return Promise.all(pts.map(({q},i)=>new Promise(res=>{let t=-i*.08/sp,hit=false;const life=.7/sp,w=q.w*.95;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}const y=q.y-q.h*1.3+q.h*1.1*Math.min(1,k/.5),a=k<.55?Math.min(1,k/.15):1-(k-.55)/.45;
      if(img){const H=w*img.naturalHeight/img.naturalWidth;c.save();c.globalAlpha=a*.7;c.drawImage(img,q.x-w/2,y-H*.75,w,H);c.restore()}
      if(Math.random()<.7)vfxP({x:q.x+vR(-w/2,w/2),y:y,vy:vR(120,260),life:vR(.2,.4),s:vR(2,4),c:rlRand(P)});
      if(!hit&&k>.45){hit=true;sparkle(q);res()}}})})))}
  // Sanctuary Bloom
  const img=artImg(DEER_FX.moon),xs=pts.map(o=>o.q.x),cx=(Math.min(...xs)+Math.max(...xs))/2,top=Math.min(...pts.map(o=>o.q.y-o.q.h*.9)),bot=Math.max(...pts.map(o=>o.q.y+o.q.h*.5)),
    rx=(Math.max(...xs)-Math.min(...xs))/2+pts[0].q.w*1.1,ry=(bot-top)*.75,cy=bot,life=1.3/sp;let t=0;
  return new Promise(res=>{let hit=false;VFX.items.push({step(dt,c){t+=dt;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.35),a=k<.75?1:1-(k-.75)/.25;
    c.save();c.globalAlpha=a*.28*g;c.fillStyle=P[2];c.beginPath();c.ellipse(cx,cy,rx*g,ry*g,0,Math.PI,0);c.fill();
    c.globalAlpha=a*.9;c.strokeStyle=P[1];c.lineWidth=4;c.beginPath();c.ellipse(cx,cy,rx*g,ry*g,0,Math.PI,0);c.stroke();
    c.globalAlpha=a*.5;c.lineWidth=10;c.strokeStyle=P[2];c.beginPath();c.ellipse(cx,cy,rx*g*1.04,ry*.18*g,0,0,6.283);c.stroke();
    if(img){const w=60*Math.max(1,(h?h.k:1)*1.5)*(.6+.4*g),my=cy-ry*g-w*.35;c.globalAlpha=a;c.drawImage(img,cx-w/2,my-w/2,w,w)}c.restore();
    if(Math.random()<.8)vfxP({x:cx+vR(-rx,rx)*g,y:cy-vR(0,ry)*g,vy:vR(-60,-20),life:vR(.5,.9),s:vR(2,4),c:rlRand(P),shape:'star',vr:2});
    if(!hit&&k>.4){hit=true;pts.forEach(o=>sparkle(o.q));res()}}})})}
Object.values(DEER_FX).forEach(artImg);

/* Brenna: lantern light on allies. 0 = a star-beam from her lantern to one ally; 1 = golden rings rise
   around every ally; 2 = a pillar of dawn light and a rune circle raise the chosen ally */
function vfxLantern(S,e,sk){const P=S.vp,sp=vSp(),h=rlArtHand(S),pts=e.t.map(t=>rlbPt(t)).filter(Boolean);if(!pts.length)return;
  const sparkle=q=>{for(let i=0;i<16;i++)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:q.y+vR(-q.h/3,q.h/2),vy:vR(-110,-40),life:vR(.5,.9),s:vR(2,5),c:rlRand(P),shape:i%3?'c':'star',vr:3});vfxHeal(q.x,q.y)};
  if(h)vfxP({x:h.x,y:h.y,life:.45,s:6,grow:160,c:P[2],shape:'shock'});
  if(e.s===0){const q=pts[0];if(!h){sparkle(q);return}return paintShot(h.x,h.y,q.x,q.y-q.h*.1,Object.assign({},S,{paint:{shot:S.beam}}),Math.max(1,h.k*1.6),false,-40).then(()=>sparkle(q))}
  if(e.s===1)return Promise.all(pts.map((q,i)=>new Promise(res=>{let t=-i*.07/sp,hit=false;const life=.9/sp,foot=q.y+q.h*.42;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;return}const a=k<.7?1:1-(k-.7)/.3;c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<3;j++){const kk=Math.max(0,Math.min(1,k*1.4-j*.18)),y=foot-q.h*.75*kk,rx=q.w*(.55+.1*j);c.globalAlpha=a*(1-kk*.6);c.strokeStyle=j%2?P[1]:P[2];c.lineWidth=5;c.beginPath();c.ellipse(q.x,y,rx,rx*.22,0,0,6.283);c.stroke()}
      c.restore();if(!hit&&k>.4){hit=true;sparkle(q);res()}}})})));
  // Second Dawn: pillar of light + rune circle on the chosen ally
  const q=pts[0],foot=q.y+q.h*.45,life=1.2/sp;let t=0;
  return new Promise(res=>{let hit=false;VFX.items.push({step(dt,c){t+=dt;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.25),a=k<.75?1:1-(k-.75)/.25;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;
    const w=q.w*.8*g,gr=c.createLinearGradient(q.x-w,0,q.x+w,0);gr.addColorStop(0,'rgba(255,200,90,0)');gr.addColorStop(.5,'rgba(255,240,190,.85)');gr.addColorStop(1,'rgba(255,200,90,0)');
    c.fillStyle=gr;c.fillRect(q.x-w,0,w*2,foot);
    c.strokeStyle=P[2];c.lineWidth=4;c.beginPath();c.ellipse(q.x,foot,q.w*.9*g,q.w*.22*g,0,0,6.283);c.stroke();
    c.lineWidth=2;c.strokeStyle=P[1];c.beginPath();c.ellipse(q.x,foot,q.w*.65*g,q.w*.15*g,0,0,6.283);c.stroke();
    c.beginPath();for(let i=0;i<8;i++){const an=i*Math.PI/4+t;c.moveTo(q.x,foot);c.lineTo(q.x+Math.cos(an)*q.w*.65*g,foot+Math.sin(an)*q.w*.15*g)}c.stroke();c.restore();
    if(Math.random()<.9)vfxP({x:q.x+vR(-w,w),y:foot-vR(0,q.h),vy:vR(-140,-60),life:vR(.4,.8),s:vR(2,5),c:rlRand(P),shape:'star',vr:3});
    if(!hit&&k>.35){hit=true;sparkle(q);res()}}})})}

/* Kestran: a storm of jade spears slams down diagonally onto every enemy */
function vfxSpearRain(pts,S,src){const img=artImg(src),P=S.vp,sp=vSp();
  return Promise.all(pts.map((q,j)=>Promise.all([0,1,2].map(i=>new Promise(res=>{let t=-(i*.09+j*.05)/sp,hit=false;const life=.32/sp,w=q.w*.55,
      x1=q.x+vR(-q.w*.25,q.w*.25),y1=q.y+vR(-q.h*.1,q.h*.3),x0=x1-q.h*1.1,y0=y1-q.h*1.6;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=Math.min(1,t/life),x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
      if(img){const H=w*img.naturalHeight/img.naturalWidth;c.save();c.globalAlpha=k<.9?1:1-(k-.9)/.1;c.translate(x,y);c.drawImage(img,-w*.8,-H*.8,w,H);c.restore()}
      if(Math.random()<.6)vfxP({x,y,vx:vR(-30,30),vy:vR(-60,-20),life:vR(.2,.4),s:vR(2,4),c:rlRand(P)});
      if(k>=1&&!hit){hit=true;this.done=true;vfxP({x:x1,y:y1,life:.3,s:6,grow:150,c:P[2],shape:'shock'});for(let n=0;n<8;n++)vfxP({x:x1,y:y1,vx:vR(-150,150),vy:vR(-200,-40),ay:500,life:vR(.3,.6),s:vR(2,4),c:rlRand(P),shape:'dia',vr:6});res()}}})})))))}
