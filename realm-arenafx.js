/* ================================================================
   ORCUTT ABOVE · THE REALM · 3D arena skills in Realm battles
   A champion built for the 3D arena has her own skills there: how she moves and what flies, not only her body's
   swing. This file plays them on the battlefield, with the same pictures, timing and sizes as her arena page.
   Used while her 3D figure is on the field; otherwise the battle plays its usual effects.
   To add a champion: an entry in RL_ARENA, keyed by art id, with one function for each skill.
   Loaded after realm-images.js; rlbPlay (realm-battle.js) calls rlArenaSkill.
   ================================================================ */

/* ---------- Nyx: renbattle/nyx.html and renbattle/nyx-fx3d.js ---------- */
const NYX_FX={};['dust','cut','blade','moon','seal'].forEach(n=>{NYX_FX[n]='art/fx-nyx-'+n+'.webp';artImg(NYX_FX[n])});
const nyxEase=u=>u*u*(3-2*u),nyxBack=u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);
// a picture drawn around (x, y), h high
function nyxPic(c,n,x,y,h,a,rot,flip,flat){const im=artImg(NYX_FX[n]);if(!im||a<=0||h<=0)return;const w=h*im.naturalWidth/im.naturalHeight;
  c.save();c.globalAlpha=Math.min(1,a);c.translate(x,y);if(flat)c.scale(1,flat);if(flip)c.scale(-1,1);c.rotate(rot||0);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
// an effect that lives `life` seconds at 1x speed; draw(c, u, dt) gets its age from 0 to 1
function nyxAdd(life,delay,draw,end){const sp=vSp();let t=-(delay||0);
  VFX.items.push({step(dt,c){t+=dt*sp;if(t<0)return;const u=Math.min(1,t/life);draw(c,u,dt*sp,t);if(u>=1){this.done=true;if(end)end()}}})}
// moth dust that blooms and drifts upward
function nyxPuff(x,y,size,life,delay){let r=vR(0,6.3);const spin=vR(-1.5,1.5);
  nyxAdd(life,delay,(c,u,dt)=>{r+=spin*dt;nyxPic(c,'dust',x,y-size*.22*u,size*(.35+.65*nyxEase(Math.min(1,u*1.6))),u<.2?u/.2:1-(u-.2)/.8,r)})}
// the crescent cut across a body
function nyxCut(x,y,h,{tilt=.55,flip=false,life=.45,delay=0}={}){
  nyxAdd(life,delay,(c,u)=>nyxPic(c,'cut',x,y,h*(.85+.15*nyxEase(u)),u<.25?u/.25:u<.55?1:1-(u-.55)/.45,flip?tilt:-tilt,flip))}
// a moon seal: flat on the floor under someone, or standing over them
function nyxSeal(x,y,size,life,floor){let r=0;
  nyxAdd(life,0,(c,u,dt)=>{r+=floor?.8*dt:0;nyxPic(c,'seal',x,y-(floor?0:size*.3*u),size*nyxBack(Math.min(1,u*3.5)),u<.75?Math.min(1,u*5):1-(u-.75)/.25,r,false,floor?.34:0)})}
const nyxSpot=uid=>{const f=rlbPt(uid,'foot');return f&&{x:f.x,y:f.y,h:f.h,w:f.w,mid:f.y-f.h*.55}};
function nyxBlinkOut(p,size){nyxPuff(p.x,p.y-p.h*.42,p.h*size,.6);for(let i=0;i<4;i++)nyxPuff(p.x+vR(-.25,.25)*p.h,p.y-vR(.15,.8)*p.h,p.h*.36,.7,i*.04)}

// Dusk Dash: she bursts into moth dust, reappears behind the target and cuts across it (twice at stage 3), then blinks home
async function nyxDash(u,e,st){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),spr=unit&&unit.querySelector('.rlb-spr'),a=nyxSpot(uid),q=nyxSpot(e.t[0]);if(!spr||!a||!q)return false;
  const d=u.side?-1:1,W=VFX.W,up=matchMedia('(max-aspect-ratio:1/1)').matches?'--py':'--y';
  // her size where the target stands. Read from the screen: a blow that ends a wave has already put the next wave in the battle's own list
  const far=id=>.86+(parseFloat(document.getElementById('rlu-'+id).style.getPropertyValue(up))-55)*.005,sc=far(e.t[0])/far(uid);
  const bx=Math.max(a.w*.3,Math.min(W-a.w*.3,q.x+d*q.h*.66)),by=q.y+q.h*.09,sp=vSp(),shadow=unit.querySelector('.rlb-shadow'),ring=unit.querySelector('.rlb-ring');
  // seen(false) fades her away in the dust, seen(true) brings her back
  const seen=on=>{for(const x of[spr,shadow]){x.style.transition=`opacity ${.13/sp}s`;x.style.opacity=on?'':'0'}};
  const place=to=>{for(const x of[spr,shadow]){x.style.transform=to;x.style.transformOrigin=to&&(x===spr?'50% 100%':'50% 50%')}ring.style.visibility=to?'hidden':''};
  nyxBlinkOut(a,[.95,1.1,1.25][st]);for(let i=1;i<6;i++)nyxPuff(a.x+(bx-a.x)*i/6,a.y+(by-a.y)*i/6-a.h*vR(.45,.7),a.h*vR(.28,.42),.55,i*.03);
  seen(false);await rlbDelay(280);
  const lead=.85;F.turn(uid,true);unit.style.zIndex=120;place(`translate(${bx-a.x}px,${by-a.y}px) scale(${sc})`);
  nyxPuff(bx,by-a.h*.42,a.h*.8,.5);seen(true);F.move(uid,0,lead);await rlbDelay(lead*1000);
  nyxCut(q.x,q.mid,q.h*[1.05,1.2,1.35][st],{flip:d<0});rlbShake(false);
  if(st===2){await rlbDelay(220);nyxCut(q.x,q.mid,q.h*1.25,{tilt:.5,flip:d>0});rlbShake(false)}
  // the damage shows while she finishes the swing and goes home; her next skill waits for that
  const home=async()=>{await rlbDelay(480);nyxBlinkOut({x:bx,y:by,h:a.h},.95);seen(false);await rlbDelay(300);
    F.turn(uid,false);F.idle(uid);place('');unit.style.zIndex='';
    if(unit.isConnected)nyxPuff(a.x,a.y-a.h*.5,a.h*.7,.5);seen(true);await rlbDelay(150);spr.style.transition=shadow.style.transition=''};
  rlArenaBack[uid]=home();await rlbDelay(90);return true}

// Wingblade Volley: wing blades leave her open hand and curve in on the target from different sides (3, 4 or 5 by stage)
async function nyxVolley(u,e,st,after){const F=RlFig3d,uid=u.uid,q=nyxSpot(e.t[0]);if(!q)return false;const lead=1;
  F.move(uid,1,lead);await rlbDelay(lead*1000);
  const a=nyxSpot(uid);if(!a)return true;const d=u.side?-1:1,H=F.hand(uid,true),k=a.w/240,x0=a.x+d*(H?H[0]:60)*k,y0=a.y-(H?12+H[1]:120)*k,n=st+3,x1=q.x,y1=q.y-q.h*.6,size=q.h*[.48,.58,.7][st];
  const marked=after.some(x=>x.k==='fx'&&x.f==='mark'&&x.u===e.t[0]);
  return new Promise(res=>{let left=n;for(let i=0;i<n;i++){const side=i-(n-1)/2,cx=(x0+x1)/2,cy=(y0+y1)/2-q.h*(.38+Math.abs(side)*.2-side*.3+(i%2?.45:0)),bx=x1+vR(-.08,.08)*q.h,by=y1+vR(-.09,.09)*q.h;let r=vR(0,6);
    nyxAdd(.42+Math.abs(side)*.06,i*.09,(c,t,dt)=>{const g=nyxEase(t),m=1-g;r+=18*dt*d;nyxPic(c,'blade',m*m*x0+2*m*g*cx+g*g*bx,m*m*y0+2*m*g*cy+g*g*by,size,t*6,r)},
      ()=>{nyxCut(x1,y1,q.h*.55,{tilt:vR(-1,1),life:.3});rlbShake(false);if(left===n)res(true);
        if(!--left&&marked)nyxSeal(q.x,q.y-q.h*1.12,q.h*.36,1.4,false)})}})}

// night falls over the arena behind and around the fighters, then day returns
function nyxNight(dur){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return;
  const n=document.createElement('div');n.className='rlb-night';bg.after(n);setTimeout(()=>n.remove(),(dur+1)*1000/vSp());
  const stars=Array.from({length:26},()=>({x:vR(.03,.97),y:vR(.04,.42),s:vR(.03,.065),tw:vR(2,5),r:vR(0,6)})),life=dur+.6;let k=0;
  nyxAdd(life,0,(c,u,dt,t)=>{k=t<dur?Math.min(.8,k+dt*2.2):Math.max(0,k-dt*1.4);n.style.opacity=k;
    c.save();c.globalAlpha=k*.38;c.fillStyle='#0a0618';c.fillRect(0,0,VFX.W,VFX.H);c.restore();c.globalCompositeOperation='lighter';
    for(const s of stars)nyxPic(c,'dust',s.x*VFX.W,s.y*VFX.H,s.s*Math.min(VFX.W*1.2,VFX.H),k*(.55+.45*Math.sin(t*s.tw)),s.r)},()=>n.remove())}
// Nightfall Burst: night falls, and a giant crescent moon sweeps the whole enemy line, leaving a moon seal under each enemy
async function nyxNightfall(u,e,st,after){const T=e.t.map(t=>({uid:t,...nyxSpot(t)})).filter(q=>q.h);if(!T.length)return false;const lead=1,d=u.side?-1:1;
  RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000-350);nyxNight([2.4,2.6,2.9][st]);await rlbDelay(450);
  // the line is swept from its far end to its near end, like in the arena
  const h=T.reduce((s,q)=>s+q.h,0)/T.length,size=h*[1.45,1.75,2.15][st],x=T.reduce((s,q)=>s+q.x,0)/T.length,y0=Math.min(...T.map(q=>q.mid))-h*.9,y1=Math.max(...T.map(q=>q.mid))+h*.9,x0=x-d*h*.5,x1=x+d*h*.35;
  const passed=new Set();return new Promise(res=>nyxAdd(.9,0,(c,t)=>{const g=nyxEase(t),y=y0+(y1-y0)*g;
    nyxPic(c,'moon',x0+(x1-x0)*g,y,size*(.7+.3*Math.sin(Math.PI*Math.min(1,t*1.2)))*(.85+.3*g),t<.15?t/.15:t>.82?(1-t)/.18:1,d*(-.25+t*.5),d<0);
    for(const q of T)if(!passed.has(q)&&(y>=q.mid-h*.15||t>=1)){passed.add(q);const sealed=after.some(o=>o.k==='fx'&&o.f==='seal'&&o.u===q.uid);
      nyxSeal(q.x,q.y,q.h*.95,sealed?1.8:1,true);nyxCut(q.x,q.mid,q.h*1.1,{tilt:.3,life:.4,flip:d<0});rlbShake(false)}
    if(passed.size===T.length)res(true)}))}

const RL_ARENA={moth:[nyxDash,nyxVolley,nyxNightfall]};
const rlArenaBack={};   // uid -> when she is back on her own spot
// play a skill the way the champion's arena does. Returns false when the battle should play its usual version.
async function rlArenaSkill(u,e,after){const S=u.kind==='hero'&&RL_ARENA[u.id];if(!S||!S[e.s]||STILL||!window.RlFig3d||!e.t.length)return false;
  if(rlArenaBack[u.uid]){await rlArenaBack[u.uid];delete rlArenaBack[u.uid]}
  if(!rlUI().b||!RlFig3d.has(u.uid))return false;
  const next=after.findIndex(x=>x.k==='act');return S[e.s](u,e,crStage(u.lv||crLv(u.id)),next<0?after:after.slice(0,next))}
(function(){const st=document.createElement('style');st.textContent=`
.rlb-night{position:absolute;inset:-5%;background:#0a0618;opacity:0;pointer-events:none}`;document.head.appendChild(st)})();
