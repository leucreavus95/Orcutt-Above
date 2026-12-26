"use strict";
/* ================================================================
   REALM HERO IMAGES: the champions' cards and battle bodies (all from
   their 3D models), and the simple skill effects.
   ================================================================ */
/* The simple skills, for when a champion's 3D figure can't play its own (realm-arenafx.js). Only champions with a 3D model.
   melee, meleeSk: he runs to the target (for these skills). slash, impact, impactSk: what his blow looks like.
   spell: his colors (vp), where the shot starts (hand) and what each skill sends (bySkill, shapes from FX_SHAPE). */
const RL_ART={
  fox:{melee:true,meleeSk:[true,false,false],slash:'fire',
    spell:{vp:['#ffffff','#fff0b8','#ffb347','#e0461c'],hand:[118,92],support:'flameward',bySkill:[null,{shot:'flame'},null]}},
  turtle:{
    spell:{vp:['#ffffff','#dffaff','#6fe0f5','#1a7fa8'],hand:[160,152],support:'ring',bySkill:[{shot:'crystal',burst:'rings'},{burst:'crescent',aoe:'sweep'},null]}},
  ram:{melee:true,meleeSk:[true,false,false],impact:'spikes',
    spell:{vp:['#fff6e0','#f3d9a8','#d98a4a','#5a3a22'],hand:[150,120],support:'ring',bySkill:[null,{shot:'crystal'},null]}},
  moth:{melee:true,meleeSk:[true,false,false],slash:'night',
    spell:{vp:['#ffffff','#e6dcff','#a98bff','#3b2385'],hand:[150,125],bySkill:[null,{shot:'crescent',sz:.4},{burst:'crescent',aoe:'sweep'}]}},
  tree:{
    spell:{vp:['#ffffff','#f4ffd0','#a8dc5a','#3d6e1e'],hand:[150,140],support:'ring',bySkill:[{shot:'leaf'},{shot:'leaf',aoe:'fan',sz:.7},null]}},
  ice:{melee:true,meleeSk:[true,false,false],slash:'ice',
    spell:{vp:['#ffffff','#e2f2ff','#7cc4ff','#1f4f9a'],hand:[150,140],support:'ring',bySkill:[null,{shot:'crystal'},null]}},
  mole:{melee:true,meleeSk:[true,false,true],slash:'dirt',impactSk:[null,null,true],
    spell:{vp:['#fff1d6','#e0b07a','#9a6a3a','#4a2e18'],hand:[170,150],bySkill:[null,{shot:'clod',sz:.35,hand:[-60,150],arc:-110},null]}},
  bell:{
    spell:{vp:['#ffffff','#e0fcff','#7fe3ef','#1f6f78'],hand:[150,175],support:'ring',bySkill:[{shot:'rings',sz:.6},{shot:'crystal',sz:.8},{burst:'rings',aoe:'sweep'}]}},
  thun:{melee:true,meleeSk:[true,false,true],
    spell:{vp:['#ffffff','#fff3b0','#ffd23a','#2a4fbf'],hand:[180,130],bySkill:[null,{shot:'bolt'},null]}},
  wick:{
    spell:{vp:['#ffffff','#fff0c8','#ffa040','#c84a18'],hand:[115,153],bySkill:[{shot:'clod',sz:.3},{shot:'flame',sz:.55,hand:[100,125]},{shot:'flame',aoe:'fan',sz:.8}]}},
  beav:{melee:true,meleeSk:[true,false,false],
    spell:{vp:['#ffffff','#f3e2c4','#c08a52','#4a2e18'],hand:[120,150],bySkill:[null,{shot:'log',sz:.7},null]}},
  crab:{melee:true,meleeSk:[true,true,true],slash:'ice',spell:{vp:['#ffffff','#d6fbff','#5fd0d8','#1e5a5a']}},
  lynx:{melee:true,meleeSk:[true,false,true],
    spell:{vp:['#ffffff','#d6f6ff','#4fd0ff','#1a4a8a'],hand:[120,150],bySkill:[null,{shot:'bolt'},null]}},
  glass:{
    spell:{vp:['#fff6dc','#ffd98a','#f0a830','#5a2a3a'],hand:[130,150],bySkill:[{shot:'crystal',sz:.8},{burst:'spikes',aoe:'erupt',sz:.8},{aoe:'meteor',img:'crystal'}]}},
  phx:{
    spell:{vp:['#ffffff','#fff1c0','#ff9a2a','#c42a10'],hand:[185,150],bySkill:[{shot:'flame'},{shot:'leaf',aoe:'fan',sz:.8},{burst:'blaze',aoe:'erupt',sz:.8,up:'leaf',hand:[60,215]}]}},
};
/* The shapes those skills send, drawn once in the champion's own colors (vp, light to dark). Whatever flies points right.
   Each: [width, height, draw]. */
const fxPoly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const fxTongue=(c,col,x,y,l,w)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-l,y);c.bezierCurveTo(x-l*.6,y-w*.3,x-l*.45,y-w,x-w,y-w);c.arc(x-w,y,w,-Math.PI/2,Math.PI/2);c.bezierCurveTo(x-l*.45,y+w,x-l*.7,y+w*.5,x-l,y);c.fill()};
// a crescent r high to each side and up to w thick: each lighter color is a thinner one along its middle
const fxMoon=(c,P,x,y,r,w)=>{const C=r*1.1-w;[[0,1],[.07,.68],[.16,.4],[.28,.18]].forEach(([k,s],i)=>{const t=k/2,tip=x+2*t*(1-t)*C,h=r*(1-k),m=2*x+C-tip,d=w*s;
  c.fillStyle=P[3-i];c.beginPath();c.moveTo(tip,y-h);c.quadraticCurveTo(m+d,y,tip,y+h);c.quadraticCurveTo(m-d,y,tip,y-h);c.fill()})};
const FX_SHAPE={
  flame:[200,90,(c,P)=>{fxTongue(c,P[3],150,22,105,13);fxTongue(c,P[3],150,68,120,13);fxTongue(c,P[3],196,45,190,40);fxTongue(c,P[2],192,45,150,31);fxTongue(c,P[1],186,45,105,21);fxTongue(c,P[0],178,45,62,11)}],
  crystal:[200,70,(c,P)=>{fxPoly(c,P[2],[196,35],[128,6],[4,35]);fxPoly(c,P[3],[196,35],[128,64],[4,35]);fxPoly(c,P[1],[196,35],[128,6],[112,30]);fxPoly(c,P[2],[196,35],[128,64],[112,30]);fxPoly(c,P[0],[128,6],[112,30],[60,24])}],
  crescent:[110,260,(c,P)=>fxMoon(c,P,6,130,126,28)],
  rings:[130,260,(c,P)=>[[4,60,9],[26,92,11],[48,124,14]].forEach(([x,r,w])=>fxMoon(c,P,x,130,r,w))],
  spikes:[220,190,(c,P)=>{for(const[x,w,h,l]of[[40,24,84,-22],[180,24,92,22],[76,28,132,-14],[146,28,124,14],[111,34,182,0]]){const t=[x+l,190-h];fxPoly(c,P[2],[x-w,190],t,[x+w*.2,190]);fxPoly(c,P[3],[x+w*.2,190],t,[x+w,190]);fxPoly(c,P[1],[x-w,190],t,[x-w*.55,190])}}],
  blaze:[220,200,(c,P)=>{for(const[k,col]of[[1,P[3]],[.8,P[2]],[.55,P[1]]])for(const[x,h]of[[45,110],[175,120],[80,165],[142,155],[111,198]]){const w=30*k,t=200-h*k,b=200;c.fillStyle=col;c.beginPath();c.moveTo(x-w,b);c.bezierCurveTo(x-w*1.2,b-h*k*.5,x+w*.3,b-h*k*.55,x,t);c.bezierCurveTo(x+w*1.3,b-h*k*.6,x+w*1.3,b-h*k*.3,x+w,b);c.fill()}}],
  bolt:[200,80,(c,P)=>{const Z=[[4,44],[52,20],[70,46],[116,16],[134,48],[196,34]];c.lineJoin='miter';for(const[w,col]of[[15,P[3]],[9,P[2]],[4,P[0]]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();Z.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.moveTo(70,46);c.lineTo(100,66);c.moveTo(134,48);c.lineTo(158,64);c.stroke()}}],
  clod:[100,90,(c,P)=>{const O=[[8,50],[22,16],[56,6],[88,24],[94,58],[68,84],[28,80]];fxPoly(c,P[3],...O);fxPoly(c,P[2],[8,50],[22,16],[56,6],[88,24],[66,48],[32,56]);fxPoly(c,P[1],[22,16],[56,6],[50,28],[28,36])}],
  log:[200,80,(c,P)=>{c.fillStyle=P[3];c.beginPath();c.roundRect(4,12,172,56,10);c.fill();c.strokeStyle=P[2];c.lineWidth=3;for(const[y,a,b]of[[24,20,120],[36,44,150],[48,14,100],[58,60,146]]){c.beginPath();c.moveTo(a,y);c.lineTo(b,y);c.stroke()}
    for(const[r,col]of[[1,P[2]],[.84,P[1]],[.55,P[2]],[.42,P[1]],[.16,P[2]]]){c.fillStyle=col;c.beginPath();c.ellipse(176,40,18*r,28*r,0,0,6.283);c.fill()}}],
  leaf:[200,70,(c,P)=>{const L=(col,k)=>{c.fillStyle=col;c.beginPath();c.moveTo(196,35);c.quadraticCurveTo(110,35-62*k,30,35);c.quadraticCurveTo(110,35+62*k,196,35);c.fill()};L(P[3],1);L(P[2],.78);c.strokeStyle=P[1];c.lineCap='round';c.lineWidth=4;c.beginPath();c.moveTo(4,35);c.lineTo(178,35);for(const x of[70,102,134]){c.moveTo(x-14,35);c.lineTo(x+10,20);c.moveTo(x-14,35);c.lineTo(x+10,50)}c.stroke()}],
};
const FX_DRAWN={};
function fxShape(n,P){const D=FX_SHAPE[n];if(!D)return null;const k=n+P;if(!FX_DRAWN[k]){const c=FX_DRAWN[k]=document.createElement('canvas');c.width=D[0];c.height=D[1];D[2](c.getContext('2d'),P)}return FX_DRAWN[k]}
// the picture of a champion's 3D model, standing (art/3d); stage counts from 0
const rlPic3d=(id,s)=>`art/3d/${id}-${s+1}.webp?10`;
// a champion's card: a picture of his 3D model before the colors of his rarity. His face on small cards (straight on, eyes on one
// line, heads one size) and the whole figure with full:true
let rlCardNo=0;   // every card names its own background: with a shared name, the same champion's second card on a page (team and collection) went black
function rlHeroSVG(id,opt){const h=RL_H[id];if(!h)return'';
  const o=opt||{},E=rlBackdrop(h),st=o.st||crSt(id),s=crStage(st),u='ra'+id+s+'n'+(++rlCardNo),
    // a champion who isn't in the game has no picture: his card stays empty
    pic=RL_CARD3D.has(id)?`<image href="art/3d/${id}-${s+1}${o.full?'':'f'}.webp?10" x="0" y="0" width="200" height="220" preserveAspectRatio="xMidYMid slice"/>`:'';
  const motes=o.motes===false?'':[[.1,.2,2.6,0],[.16,.7,2,1.2],[.86,.16,2.2,.6],[.08,.48,1.6,2],[.9,.66,1.8,1.6]].map(m=>`<circle class="rl-mote" cx="${m[0]*200}" cy="${m[1]*220}" r="${m[2]*1.3}" fill="${E.l}" style="animation-delay:-${m[3]}s"/>`).join('');
  return`<svg class="rl-port cr-port rl-art" viewBox="0 0 200 220" role="img" aria-label="${esc(crName(id,st))}"><defs><radialGradient id="${u}bg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="${E.l}" stop-opacity=".6"/><stop offset=".45" stop-color="${E.c}" stop-opacity=".55"/><stop offset="1" stop-color="${E.d}"/></radialGradient></defs><rect class="crbg" width="200" height="220" fill="#0f0d14"/><rect class="crbg" width="200" height="220" fill="url(#${u}bg)"/>${motes}${pic}</svg>`}
// his battle body: a canvas the motion loop below draws into
function rlHeroBody(id,st){const T=st||crSt(id),s=crStage(T);setTimeout(artLoop,0);
  return`<div class="rl-body rl-artbox" data-id="${id}" data-s="${s}" role="img" aria-label="${esc(crName(id,T))}"><canvas class="rl-artcv"></canvas></div>`}

/* ---------- monsters with a 3D model ----------
   They stand on the field the way the champions do (realm-fig3d.js, renbattle/foe3d.js), with the skills of their own arena page (realm-foefx.js).
   tall: height in the 240-wide box, where a champion is 224. view: the picture's space around him [width, height, feet x, feet y],
   wide enough for his biggest move. */
const RL_MON3D={treant:{tall:252,view:[800,630,390,466]},golem:{tall:236,view:[410,505,180,355]},slime:{tall:170,view:[390,460,200,288]},wolf:{tall:194,view:[460,460,310,302]},
  drake:{tall:213,view:[500,450,292,284]},specter:{tall:218,view:[370,455,248,300]},wisp:{tall:215,view:[400,530,268,372]},owl:{tall:205,view:[345,480,198,328]},imp:{tall:205,view:[550,532,275,468]},leviathan:{tall:270,view:[1240,770,620,550]},frostfang:{tall:280,view:[830,480,415,330]},arbiter:{tall:290,view:[470,490,235,385]},wraith:{tall:290,view:[520,470,260,372]},crab:{tall:160,view:[504,346,252,262]},inkling:{tall:212,view:[560,470,280,330]},papergolem:{tall:236,view:[1000,560,500,400]},dummy:{tall:205,view:[560,440,300,340]}};
// the region a battle is in decides a monster's color; without a region (tower, arena) his element does
function rlFoeReg(el){const b=rlUI().b,x=b&&b.ctx||{},r=x.reg||(x.kind==='tower'?'':String(x.node||x.camp||x.maze||'')[0]);return typeof RL_REG!=='undefined'&&RL_REG[r]?r:{fire:'e',water:'t',wind:'g',light:'l',dark:'d'}[el]||'g'}
// how he waits: under water, or with his belly open (the group fight); with his verdict ready, lowered and open, or listening (the group fight); with the Blank Page ready, reading (the group fight), or hidden in the mist (the clips are named the same)
const rlMonRest=u=>STILL?'pose':u.deep&&u.deep.under?'under':u.deep&&u.deep.open?'belly':u.judge?u.judge.due?'wind':u.judge.open?u.judge.co?'listen':'open':'pose':u.id==='wraith'&&u.wipe?u.wipe.due?'wind':u.wipe.read?'read':rlHas(u,'mist')?'mist':'pose':u.tale&&u.tale.read?'read':u.id==='dummy'&&rlHas(u,'windup')?'wind':'pose';
// the same, but a dark paper golem wears the dark color in every land
const rlFoeSkin=u=>u.id==='papergolem'&&u.el==='dark'?'d':rlFoeReg(u.el);
const isFoe=id=>id.startsWith('m:');
function rlMonBody(u){const D=RL_MON3D[rlMonArt(u)],[w,h,x,y]=D.view,pc=v=>(v/2.4).toFixed(3)+'%';setTimeout(artLoop,0);
  return`<div class="rl-body rl-artbox" data-id="m:${rlMonArt(u)}" data-s="0" data-el="${u.el}" data-c="${rlFoeSkin(u)}" data-big="${u.boss?2:u.elite?1:0}" data-fit="${[D.tall,...D.view]}"${(r=>r==='pose'?'':` data-rest="${r}"`)(rlMonRest(u))} role="img" aria-label="${esc(u.name)}"><canvas class="rl-artcv" style="left:${pc(120-x)};top:${pc(228-y)};width:${pc(w)};height:${pc(h)}"></canvas></div>`}
// if his model can't load, a round badge with the picture of the model stands in
function foeBadge(D,el=D.el,pic=`art/3d/m-${D.id.slice(2)}-${D.id==='m:cap_bandit'?'g':D.c}.webp?2`){return`<svg class="rl-body rl-stand" style="position:absolute;inset:0" viewBox="0 0 240 240" aria-hidden="true"><defs><clipPath id="foebadge"><circle cx="120" cy="140" r="78"/></clipPath></defs><g class="cr-body"><circle cx="120" cy="140" r="84" fill="${RL_EL[el].c}"/><circle cx="120" cy="140" r="78" fill="${RL_EL[el].d}"/><image href="${pic}" x="42" y="58" width="156" height="172" clip-path="url(#foebadge)"/></g></svg>`}
// his hits come from the battle screen; his skills from realm-arenafx.js
function foeDraw(cv){const box=cv.parentNode,unit=cv.closest('.rlb-u'),F=window.RlFig3d&&RlFig3d.pic(cv);if(!unit)return;
  if(!F){if(!rlArtWaiting(cv)&&!box.querySelector('.rl-stand'))box.insertAdjacentHTML('beforeend',foeBadge(box.dataset));return}const stand=box.querySelector('.rl-stand');if(stand)stand.remove();   // his model came after all
  if(!cv.__watch){cv.__watch=1;new MutationObserver(rs=>{for(const r of rs)if(!(r.oldValue||'').split(' ').includes('hit')&&unit.classList.contains('hit')&&!STILL){RlFig3d.hit(cv);break}}).observe(unit,{attributes:true,attributeFilter:['class'],attributeOldValue:true})}
  if(RlFig3d.full){if(cv.width!==4){cv.width=cv.height=4}return}
  if(cv.width!==F[3]||cv.height!==F[4]){cv.width=F[3];cv.height=F[4]}
  const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);const D=RlFig3d.shade(cv);if(D){c.globalAlpha=D[5];c.drawImage(...D.slice(0,5),0,0,F[3],F[4]);c.globalAlpha=1}c.drawImage(F[0],F[1],F[2],F[3],F[4],0,0,F[3],F[4])}

/* ---------- living art: breathing, sway, spell casts, hits ----------
   The picture is cut into thin horizontal strips and each strip is
   nudged, so the figure can lean, stretch and sway as one body.
   Feet stay planted at y 228 of the 240-wide sprite box. */
const ART_IMG={};
function artImg(src){if(!src)return null;let i=ART_IMG[src];if(!i){const im=i=ART_IMG[src]=new Image();im.onerror=()=>{im.onerror=null;fetch(src).then(r=>{if(r.ok)im.src=src}).catch(()=>{})};im.src=src}return i.complete&&i.naturalWidth?i:null}
// the battle effect pictures wait until the Realm is open, so the rest of the site doesn't load them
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
  rlAgain(()=>import('./realm-fig3d.js'+(v?'?'+v:''))).catch(e=>{fig3dOff=true;console.warn('3D champions unavailable',e)})}
// true while a fighter's picture or 3D model is still on its way. He isn't drawn until then, so nobody sees a flat
// picture turn into the 3D one. After FIG_WAIT the picture of his model is shown anyway, so a bad connection can't stop a battle.
// But while the files of this fight keep coming, he is waited for up to FIG_SLOW: on a slow line a fight would begin with nobody to be seen.
// Not where other students wait for this one (co, pv)
const FIG_WAIT=10000,FIG_SLOW=100e3;let fig3dOff=false;
function rlArtWaiting(cv){if(!cv.closest('.rlb-u'))return false;const now=performance.now();cv.__t0=cv.__t0||now;if(cv.__late)return false;const w=now-cv.__t0,b=rlUI().b;if(w>FIG_WAIT&&(w>FIG_SLOW||!b||b.co||b.pv||!window.__line.coming())){cv.__late=true;return false}
  const box=cv.parentNode,id=box.dataset.id,F=window.RlFig3d;if((RL_CARD3D.has(id)||isFoe(id))&&!fig3dOff&&!(F&&F.none(cv)))return !(F&&F.pic(cv));if(isFoe(id))return false;
  return !artImg(rlPic3d(id,+box.dataset.s))}
// get the team's 3D models on their way as soon as the Realm is open
let fig3dAhead='';
function rlArtAhead(){artNow();const s=S(ui.sId),p=s&&P_();if(!p||!p.team)return;const T=p.team.filter(id=>RL_CARD3D.has(id)&&p.heroes[id]).map(id=>[id,crStage(p.heroes[id].st)+1]),k=T.join();
  if(!T.length||k===fig3dAhead)return;fig3dLoad();if(window.RlFig3d){fig3dAhead=k;RlFig3d.fetchTeam(T);fx3Fetch(T.map(t=>t[0]))}}
/* What any battle in this land needs besides the team: the arena, the land's monsters and the pictures of the effects, about 5 MB.
   Once the student walks about in the world they come one after another behind everything else, into the browser's cache, so the
   first battle doesn't have to wait for them. A battle, a menu or a loading picture stops the row until it is over. */
let rlAheadLand='';window.rlAheadBusy=false;
async function rlFightAhead(){const p=P_(),reg=p&&(p.pos||'')[0],R=RL_REG[reg];if(!R||reg===rlAheadLand||window.rlAheadBusy||!window.RlFig3d||(navigator.connection||{}).saveData)return;
  const calm=()=>ui.mode==='student'&&ui.sTab==='realm'&&!document.hidden&&RL3.f&&RL3.wrap.style.display!=='none'&&!document.querySelector('.cmx');if(!calm())return;
  rlAheadLand=reg;window.rlAheadBusy=true;try{
    const kinds=new Set(['k:*',...p.team.filter(id=>p.heroes[id]).map(id=>'k:'+fxKind(rlHeroUnit(p,id))),'m:']);for(const[id,el]of R.pool)for(const k of['k:'+fxKind({kind:'mon',id,el}),'m:'+el,'m:'+id,'m:'+id+':'+rlFoeReg(el)])kinds.add(k);
    const L=[...RlFig3d.arenaFiles(rlStageKind({reg,el:R.el})),...new Set(R.pool.map(m=>'models/'+m[0]+'.glb')),...new Set([...kinds].flatMap(k=>FX3_FOR[k]||[]).map(fx3Src))];
    for(const f of L){while(!calm()){if(!RL3.f){rlAheadLand='';return}await new Promise(ok=>setTimeout(ok,500))}await fetch(f,{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{})}
  }finally{window.rlAheadBusy=false}}
setInterval(()=>{try{if(ui.mode==='student'&&ui.sTab==='realm'&&!document.hidden){rlArtAhead();rlFightAhead().catch(()=>{})}}catch(e){}},4000);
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
  const unit0=cv.closest('.rlb-u'),F3=unit0&&window.RlFig3d&&RlFig3d.pic(cv),F0={src:rlPic3d(id,s),ax:210,ay:438,w:420,h:402,ih:462},img=F3?null:artImg(F0.src),stand=box.querySelector('.rl-stand');
  // nothing of him came in all that time: the round badge with his face, as for a monster, until something does
  if(!img&&!F3){if(unit0&&!stand&&!rlArtWaiting(cv))box.insertAdjacentHTML('beforeend',foeBadge(box.dataset,RL_H[id].el,rlPic3d(id,s).replace('.webp','f.webp')));return}if(stand)stand.remove();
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
  // a 3D figure without a glow goes straight onto his canvas, without a picture in between
  const straight=F3&&!(P.glow>0),figure=g=>{const D=RlFig3d.shade(cv);if(D){g.globalAlpha=D[5];g.drawImage(...D.slice(0,5),AX0,AY0,AW,AH);g.globalAlpha=1}g.drawImage(F3[0],F3[1],F3[2],F3[3],F3[4],AX0,AY0,AW,AH)};
  const sc=cw/AW,buf=st.buf;if(!straight&&(buf.width!==cw||buf.height!==ch)){buf.width=cw;buf.height=ch}
  const g=buf.getContext('2d');if(!straight){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(sc,0,0,sc,-AX0*sc,-AY0*sc)}
  const strips=im=>{const iw=im.naturalWidth,ih=im.naturalHeight,k=(s===2?238:224)/F0.h*iw/F0.w,ky=k*P.sy;g.save();if(dir<0){g.translate(240,0);g.scale(-1,1)} // enemies face left
    // k converts file pixels to sprite units; the anchor (ax,ay) between the feet lands on (120,228)
    const ax=F0.ax*iw/F0.w,ay=F0.ay*ih/F0.ih,fh=F0.h*iw/F0.w;
    for(let i=0;i<STRIPS;i++){const sy0=i*ih/STRIPS,sy1=(i+1)*ih/STRIPS,v=Math.max(0,(ay-(sy0+sy1)/2)/fh),y0=228-(ay-sy0)*ky,y1=228-(ay-sy1)*ky,
      cape=v<.55?Math.sin(Math.PI*v/.55):0,off=P.lean*Math.pow(Math.min(v,1.2),1.3)+P.sway*Math.sin(t*1.7+v*4)*cape+P.drift*v*v,
      sx=P.sx*(1+P.chest*Math.exp(-Math.pow((v-.68)/.12,2)));
      g.drawImage(im,0,sy0,iw,sy1-sy0+.6,120-ax*k*sx+off,y0,iw*k*sx,y1-y0+.7)}g.restore()};
  if(F3){if(!straight)figure(g)}
  else strips(img);
  if(!F3&&!st.tag&&st.cast<0)st.tag=artTag(buf);
  const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,ch);
  if(P.ring>0){c.setTransform(sc,0,0,sc,-AX0*sc,-AY0*sc);c.save();c.translate(120,229);c.scale(1,.24);{const rg=c.createRadialGradient(0,0,0,0,0,80);rg.addColorStop(0,E.l);rg.addColorStop(.5,E.c);rg.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.45*P.ring;c.fillStyle=rg;c.beginPath();c.arc(0,0,80,0,7);c.fill()}c.globalAlpha=P.ring;c.strokeStyle=E.l;c.shadowColor=E.c;c.shadowBlur=14;
    const r=46+20*Math.min(1,P.ring*1.3);c.lineWidth=4.5;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.lineWidth=1.6;c.setLineDash([10,7]);c.rotate(t*2.4);c.beginPath();c.arc(0,0,r*.74,0,7);c.stroke();c.setLineDash([]);
    for(let k=0;k<8;k++){const a=k/8*6.283-t*1.6;c.beginPath();c.arc(Math.cos(a)*r*.88,Math.sin(a)*r*.88,2.6,0,7);c.fillStyle=E.l;c.fill()}c.restore();c.setTransform(1,0,0,1,0,0)}
  if(P.glow>0){c.save();c.shadowColor=E.c;c.shadowBlur=26*P.glow*sc;c.drawImage(buf,0,0);c.restore();c.globalCompositeOperation='lighter';c.globalAlpha=.22*P.glow;c.drawImage(buf,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  else if(straight){c.setTransform(sc,0,0,sc,-AX0*sc,-AY0*sc);figure(c)}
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
/* a champion kneels at his own speed, and fades once his head has dropped. --dn: shorter at 2x and 3x (act, realm-fig3d.js) */
.rlb-u.knees.dead .rlb-spr.fig3d{transition:opacity calc(.6s*var(--dn,1)) calc(1.5s*var(--dn,1))}
.rlb-u.dead.targetable .rlb-spr.fig3d{filter:grayscale(.8) brightness(.8)}`;document.head.appendChild(st)})();

/* ---------- spells that match the art ---------- */
function rlArtSpell(u){const A=RL_ART[u.id];if(!A||!A.spell)return null;const st=crStage(u.st||crSt(u.id)),S=A.spell;
  const key='art_'+u.id+st;if(!RL_VP[key])RL_VP[key]=S.vp;return Object.assign({key,uid:u.uid,side:u.side,big:st===2},S)}
function rlArtHand(S){const f=rlbPt(S.uid,'foot');if(!f)return null;const d=S.side?-1:1,k=f.w/240,H=window.RlFig3d&&RlFig3d.hand(S.uid)||S.hand;return{x:f.x+d*H[0]*k,y:f.y-(12+H[1])*k,d,k}}
async function rlArtFire(S,e,sk,ult){const all=sk.tg==='eA',p=S.bySkill&&(S.bySkill[e.s]||S.bySkill[0]||{}),sp=vSp();
  if(p)S=Object.assign({},S,{paint:p},p.hand?{hand:p.hand}:{});
  const h=rlArtHand(S),pts=e.t.map(t=>rlbPt(t)).filter(Boolean);if(!pts.length)return;
  if(p&&p.aoe==='meteor'){if(h)await vfxShootUp(h,S,p.img);return vfxMeteor(pts,S,p.img)}
  if(p&&all&&(p.aoe==='erupt'||p.aoe==='sweep')){if(p.up&&h)await vfxShootUp(h,S,p.up);return p.aoe==='erupt'?paintErupt(pts,S):paintSweep(h,pts,S)}
  if(!h)return;const n=all?1:Math.min(3,sk.h||1),arc=p&&p.arc!=null?p.arc:-18;
  await Promise.all(pts.flatMap((q,j)=>Array.from({length:n},(_,i)=>new Promise(r=>setTimeout(()=>(p?paintShot(h.x,h.y,q.x,q.y,S,paintScale(h),all||ult,arc*(j%2?-1:1)):vfxArtShot(h,q,S,ult)).then(r),(p?i*120+j*70:i*110+j*60)/sp)))))}
// a crystal shard, for a champion without drawn skills
function vfxArtShot(h,tp,S,big){const P=S.vp,sp=vSp(),x0=h.x,y0=h.y,x1=tp.x,y1=tp.y,ang=Math.atan2(y1-y0,x1-x0),ca=Math.cos(ang),sa=Math.sin(ang),dist=Math.hypot(x1-x0,y1-y0),K=h.k*(big?1.25:1),L=96*K,dur=.34/sp;let t=0;
  // a short muzzle flash at the hand
  vfxP({x:x0,y:y0,life:.25,s:6*K,grow:160*K,c:P[2],shape:'shock'});for(let i=0;i<10;i++){const a=ang+vR(-.6,.6),v=vR(80,240)*K;vfxP({x:x0,y:y0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.88,life:vR(.15,.35),s:vR(2,4)*K,c:rlRand(P)})}
  return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),a=ang,x=x0+ca*dist*k,y=y0+sa*dist*k;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(a);
      c.fillStyle=P[3];c.beginPath();c.moveTo(L*.6,0);c.lineTo(-L*.1,-7*K);c.lineTo(-L*.5,0);c.lineTo(-L*.1,7*K);c.closePath();c.fill();
      c.fillStyle=P[1];c.beginPath();c.moveTo(L*.55,0);c.lineTo(-L*.05,-4.5*K);c.lineTo(-L*.4,0);c.closePath();c.fill();
      c.fillStyle=P[0];c.beginPath();c.moveTo(L*.5,0);c.lineTo(0,-2*K);c.lineTo(-L*.2,0);c.closePath();c.fill();
      const g=c.createLinearGradient(-L*1.8,0,-L*.4,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P[2]);c.fillStyle=g;c.fillRect(-L*1.8,-3*K,L*1.4,6*K);
      if(Math.random()<.5)vfxP({x,y,vx:-ca*60+vR(-30,30),vy:-sa*60+vR(-30,30),life:vR(.2,.4),s:vR(3,6)*K,c:rlRand(P),shape:'dia',rot:a,vr:vR(-6,6)})
      c.restore();if(k>=1){this.done=true;artImpact(x1+vR(-6,6)*K,y1+vR(-6,6)*K,S,K);res()}}})})}
function artImpact(x,y,S,K){const P=S.vp;vfxP({x,y,life:.35,s:6*K,grow:170*K,c:P[2],shape:'shock'});vfxP({x,y,life:.14,s:9*K,grow:40*K,c:P[2]});
  for(let i=0;i<18;i++){const a=Math.random()*6.283,v=vR(90,300)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,ay:520,drag:.96,life:vR(.4,.8),s:vR(4,9)*K,c:rlRand(P),shape:'dia',rot:a,vr:vR(-9,9)})}}

/* ---------- battle backgrounds ----------
   Every land has a real 3D arena (realm-arena3d.js), drawn into this box. These colors show until it is there, or if it can't be loaded.
   Kinds: wind, fire, water, light, dark, snow, arena, archive. */
// each: [sky, far ground, floor], the colors shown until then
const RL_BGART={wind:['#9fcbe2','#86ab6a','#a8925f'],fire:['#5a2028','#8a3f28','#4a4038'],water:['#8fd0f0','#e0c88e','#a9bcbc'],light:['#d4e4f4','#cdc98c','#d8cfb8'],dark:['#33245a','#33364a','#4a3f74'],
  snow:['#b4d0e8','#e6eef6','#56677c'],arena:['#a8d2ea','#c0a672','#b8955c'],archive:['#4a2a1c','#6a3f26','#24365f']};
function rlStageBG(kind){const f=RL_BGART[kind];
  return`<div class="rl-bgart" style="--g:linear-gradient(${f[0]} 12%,${f[1]} 24%,${f[2]} 34%)" data-kind="${kind}" aria-hidden="true"></div>`}
(function(){const st=document.createElement('style');st.textContent=`.rl-bgart{position:absolute;inset:0;background:var(--g)}
.rlb-bg:has(.rl-bgart){inset:-2%;height:auto}
.rlb-stage:has(.rl-bgart) .rlb-shadow{opacity:.95;left:14%;right:14%;bottom:-4%;height:12%;background:radial-gradient(closest-side,rgba(24,16,4,.9),rgba(24,16,4,.55) 55%,transparent)}
.rlb-stage:has(.rl-bgart) .sunlit .rlb-shadow{opacity:.6;left:24%;right:24%;bottom:-3%;height:9%}`;document.head.appendChild(st)})();

/* ---------- drawn skills ----------
   What bySkill lists for each skill (names from FX_SHAPE):
     shot   a projectile pointing right; flies from the hand to the target
     burst  (optional) impact shape; otherwise the shot flares into a star
     aoe             'fan': a shot to every enemy. 'erupt': bursts up under each enemy. 'sweep': one wave rolls across the whole enemy line.
                     'meteor': img falls onto each enemy
     up     (optional) flies up off the stage first */
function paintScale(h){return Math.max(1,h.k*1.7)}
function paintBurst(x,y,S,K,big){const P=S.vp,p=S.paint,img=fxShape(p.burst,P),shot=fxShape(p.shot,P);let t=0;const life=.42/vSp();
  VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/life),a=k<.25?k/.25:1-(k-.25)/.75,s=.55+.65*(1-Math.pow(1-k,3));c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,a);c.translate(x,y);
    if(img){const w=110*K*s*(big?1.2:1),h=w*img.height/img.width;c.drawImage(img,-w/2,-h/2,w,h)}
    else if(shot){c.rotate(t*.8);const L=70*K*s*(p.sz||1)*Math.min(1,shot.width/shot.height),H=L*shot.height/shot.width;for(let i=0;i<3;i++){c.rotate(2.094);c.drawImage(shot,0,-H/2,L,H)}}
    c.restore();if(k>=1)this.done=true}});
  for(let i=0;i<14;i++){const a=Math.random()*6.283,v=vR(90,260)*K;vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.88,life:vR(.25,.5),s:vR(2,4)*K,c:rlRand(P)})}}
function paintShot(x0,y0,x1,y1,S,K,big,arc){const p=S.paint,P=S.vp,img=fxShape(p.shot,P),sp=vSp(),dur=(big?.34:.28)/sp;let t=0;
  return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),e=k*k*(3-2*k),bend=arc||0,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e+bend*Math.sin(Math.PI*e),
      ang=Math.atan2((y1-y0)+bend*Math.PI*Math.cos(Math.PI*e),x1-x0);
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1;
    if(img){const L=(big?130:105)*K*(p.sz||1),H=L*img.height/img.width;c.translate(x,y);c.rotate(ang);c.drawImage(img,-L*.85,-H/2,L,H)}
    c.restore();if(Math.random()<.8)vfxP({x,y,vx:-Math.cos(ang)*80+vR(-30,30),vy:-Math.sin(ang)*80+vR(-30,30),life:vR(.2,.4),s:vR(2,4)*K,c:rlRand(P)});
    if(k>=1){this.done=true;paintBurst(x1,y1,S,K,big);res()}}})})}
function paintErupt(pts,S){const p=S.paint,P=S.vp,sp=vSp(),img=fxShape(p.burst||p.shot,P);
  return Promise.all(pts.map((q,i)=>new Promise(res=>{let t=-i*.08/sp,hit=false;const life=.7/sp,foot=q.y+q.h*.45;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=t/life;if(k>=1){this.done=true;res();return}const g=Math.min(1,k/.25),a=k<.6?1:1-(k-.6)/.4;
      if(!hit&&k>.15){hit=true;for(let j=0;j<16;j++)vfxP({x:q.x+vR(-q.w/3,q.w/3),y:foot,vx:vR(-120,120),vy:vR(-320,-120),ay:700,life:vR(.4,.7),s:vR(2,5),c:rlRand(P),shape:'sq',vr:8,glow:false});res()}
      if(img){const w=q.w*1.3*(p.sz||1),H=w*img.height/img.width*(1-Math.pow(1-g,3));c.save();c.globalAlpha=a;c.drawImage(img,q.x-w/2,foot-H,w,H);c.restore()}}})})))}
function paintSweep(h,pts,S){const p=S.paint,P=S.vp,sp=vSp(),img=fxShape(p.burst||p.shot,P),x0=Math.min(...pts.map(q=>q.x-q.w)),x1=Math.max(...pts.map(q=>q.x+q.w)),yb=Math.max(...pts.map(q=>q.y+q.h*.45)),Hh=Math.max(...pts.map(q=>q.h))*1.25,dur=.6/sp;
  return new Promise(res=>{let t=0;const hit=new Set();VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),x=x0+(x1-x0)*k,a=k<.8?1:1-(k-.8)/.2;
    if(img){const w=Hh*img.width/img.height;c.save();c.globalAlpha=a;c.drawImage(img,x-w/2,yb-Hh,w,Hh);c.restore()}
    if(Math.random()<.9)vfxP({x:x+vR(-20,20),y:yb-vR(0,Hh*.6),vx:vR(40,160),vy:vR(-120,20),ay:300,life:vR(.3,.6),s:vR(2,5),c:rlRand(P),shape:'sq',vr:6,glow:false});
    pts.forEach((q,i)=>{if(!hit.has(i)&&x>=q.x){hit.add(i);paintBurst(q.x,q.y,Object.assign({},S,{paint:{shot:p.burst||p.shot}}),1.2,false)}});
    if(hit.size>=pts.length&&!this.r){this.r=1;res()}if(k>=1){this.done=true;if(!this.r)res()}}})})}
/* ---------- Ren (fire fox): a fire crescent where his blade lands, and a ring of fire for Flame Ward ---------- */
function rlArtMelee(u,tp,big,si){const A=RL_ART[u.id];
  if(A&&A.impactSk&&A.impactSk[si]){const P=RL_VP[u.id],foot=tp.y+tp.h*.42;let t=0;const life=.7/vSp();
    VFX.items.push({step(dt,c){t+=dt;const k=t/life;if(k>=1){this.done=true;return}const g=Math.min(1,k/.2),a=k<.6?1:1-(k-.6)/.4;c.save();c.globalAlpha=a;
      for(let i=0;i<7;i++){const ox=(i-3)*tp.w*.13,r=tp.w*(.12+.05*Math.sin(i*1.7))*g;c.fillStyle=i%2?P[2]:P[3];c.beginPath();c.ellipse(tp.x+ox,foot-r*.35,r,r*.7,0,Math.PI,0);c.fill()}
      c.restore()}});for(let i=0;i<26;i++)vfxP({x:tp.x+vR(-tp.w/3,tp.w/3),y:tp.y+tp.h*.4,vx:vR(-160,160),vy:vR(-380,-140),ay:800,life:vR(.4,.8),s:vR(3,7),c:rlRand(P),shape:'sq',vr:8,glow:false});rlbShake(true);return true}if(A&&A.impact){paintErupt([tp],{vp:A.spell.vp,paint:{burst:A.impact}});rlbShake(true);return true}
  if(!A||!A.slash)return false;const st=crStage(u.st||crSt(u.id)),sp=vSp(),d=u.side?-1:1,R=tp.h*.55*(1+.12*st),P=RL_VP[u.id]||RL_VP.fox;let t=0;const life=.42/sp;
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
// a support skill: a ring of light around each ally
function rlArtSupport(S,e){return vfxFlameWard(S,e)}

/* A volley of crystals flies up off the staff, then drops straight onto each enemy and shatters */
function vfxMeteor(pts,S,src){const P=S.vp,img=fxShape(src,P),sp=vSp();
  return Promise.all(pts.map((q,j)=>new Promise(res=>{let t=-j*.08/sp,hit=false;const life=.36/sp,x1=q.x,y1=q.y+q.h*.18,x0=x1-q.h*.35,y0=y1-q.h*2.2,ang=Math.atan2(y1-y0,x1-x0),L=q.h*1.05;
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=Math.min(1,t/life),e=k*k,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
      if(img){const H=L*img.height/img.width;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(ang);c.drawImage(img,-L*.88,-H/2,L,H);c.restore()}
      if(Math.random()<.9)vfxP({x:x+vR(-6,6),y:y-vR(0,20),vx:vR(-30,30),vy:vR(-90,-30),life:vR(.2,.45),s:vR(2,5),c:rlRand(P)});
      if(k>=1&&!hit){hit=true;this.done=true;vfxShatter(q,P);res()}}})})))}
// glass hitting home: a bright flash and a spray of glittering shards, no flame
function vfxShatter(q,P){const sp=vSp(),cy=q.y+q.h*.15;rlbShake(false);vfxP({x:q.x,y:cy,life:.3,s:8,grow:160,c:P[1],shape:'shock'});
  for(let i=0;i<26;i++){const an=Math.random()*6.283,v=vR(140,360);vfxP({x:q.x,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v-90,ay:520,life:vR(.35,.7)/sp,s:vR(3,7),c:rlRand(P),shape:'dia',vr:vR(-8,8)})}}

function vfxShootUp(h,S,src){const P=S.vp,img=fxShape(src,P),sp=vSp(),n=5;
  return new Promise(res=>{let done=0;for(let i=0;i<n;i++){let t=-i*.06/sp;const life=.42/sp,ang=-Math.PI/2+h.d*(.22+i*.06),L=60*Math.max(1,h.k*1.7);
    VFX.items.push({step(dt,c){t+=dt;if(t<0)return;const k=Math.min(1,t/life),e=k*k,x=h.x+Math.cos(ang)*900*e,y=h.y+Math.sin(ang)*900*e;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=k<.8?1:1-(k-.8)/.2;c.translate(x,y);c.rotate(ang);
      if(img){const H=L*img.height/img.width;c.drawImage(img,-L/2,-H/2,L,H)}c.restore();
      if(Math.random()<.8)vfxP({x,y,vx:vR(-30,30),vy:vR(40,120),life:vR(.2,.45),s:vR(2,5),c:rlRand(P)});
      if(k>=1){this.done=true;if(++done===n)res()}}})}
    vfxP({x:h.x,y:h.y,life:.3,s:8,grow:180,c:P[2],shape:'shock'})}).then(()=>new Promise(r=>setTimeout(r,60/sp)))}
