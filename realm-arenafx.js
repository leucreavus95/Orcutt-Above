/* ================================================================
   ORCUTT ABOVE · THE REALM · 3D arena skills in Realm battles
   A champion built for the 3D arena has skills of their own there: how they move and what flies, not only the body's
   swing. This file plays them on the battlefield, with the same pictures, timing and sizes as each arena page.
   Used while the 3D figure is on the field; otherwise the battle plays its usual effects.
   To add a champion: an entry in RL_ARENA, keyed by art id, with one function for each skill. Monsters are 'm:' and their name
   (the treant's skills are here, everyone else's in realm-foefx.js).
   Loaded after realm-images.js; rlbPlay (realm-battle.js) calls rlArenaSkill.
   ================================================================ */

/* ---------- the tools ----------
   Arena pages measure in metres (a champion is about 1.3 m tall) with x toward the enemy, y up and z toward the viewer.
   fxAt turns such a place, seen from a fighter's feet, into a spot on the screen; q.m is how many pixels a metre is there. */
const FX_IMG={},fxLoad=(who,list)=>list.forEach(n=>{FX_IMG[who+'-'+n]='art/fx-'+who+'-'+n+'.webp';artImg(FX_IMG[who+'-'+n])});
const fxEase=u=>u*u*(3-2*u),fxBack=u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),FX_FLAT=.34;
const fxSpot=uid=>{const f=rlbPt(uid,'foot');return f&&{x:f.x,y:f.y,h:f.h,w:f.w,mid:f.y-f.h*.55,m:f.h/1.3,uid}};
const fxAt=(q,d,x,y,z)=>({x:q.x+d*x*q.m,y:q.y-y*q.m+(z||0)*q.m*FX_FLAT});
const fxMix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});
// a picture h high. a: opacity, r: turn, d: -1 mirrors it with its turn, flip: mirrors only the picture, flat: squashed onto the floor,
// ax/ay: which part of it sits on (x, y), wide: stretched sideways
function fxPic(c,n,x,y,h,{a=1,r=0,d=1,flip=false,flat=0,ax=.5,ay=.5,wide=1}={}){const im=typeof n==='string'?artImg(FX_IMG[n]):n;if(!im||a<=0||h<=0)return;const w=h*wide*(im.naturalWidth||im.width)/(im.naturalHeight||im.height);
  c.save();c.globalAlpha=Math.min(1,a);c.translate(x,y);if(flat)c.scale(1,flat);if(d<0)c.scale(-1,1);if(r)c.rotate(r);if(flip)c.scale(-1,1);c.drawImage(im,-w*ax,-h*ay,w,h);c.restore()}
// the floor has its own canvas, behind the fighters, for cracks, rings and seals under their feet
let fxFloorCv=null;const fxFloorOn=new Set();
function fxFloor(){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return null;
  if(!fxFloorCv||fxFloorCv.parentNode!==cam){fxFloorCv=document.createElement('canvas');fxFloorCv.className='rlb-floorfx';bg.after(fxFloorCv)}
  const W=Math.round(VFX.W),H=Math.round(VFX.H);if(fxFloorCv.width!==W||fxFloorCv.height!==H){fxFloorCv.width=W;fxFloorCv.height=H}return fxFloorCv.getContext('2d')}
// an effect that lives `life` seconds at 1x speed; draw(c, u, dt, t) gets its age from 0 to 1. floor: drawn behind the fighters
function fxAdd(life,delay,draw,end,floor){const sp=vSp();let t=-(delay||0);
  const it={step(dt,c){t+=dt*sp;if(t<0)return;const u=Math.min(1,t/life);let k=c;if(floor)k=fxFloor();if(k){k.save();draw(k,u,dt*sp,t);k.restore()}if(u>=1){this.done=true;fxFloorOn.delete(it);if(end)end()}}};
  if(floor){if(!fxFloorOn.size)VFX.items.unshift({step(){const f=fxFloor();if(f)f.clearRect(0,0,VFX.W,VFX.H);if(!fxFloorOn.size)this.done=true}});fxFloorOn.add(it)}
  VFX.items.push(it)}
const fxLater=(s,f)=>fxAdd(.001,s,()=>{},f);
// something that grows up out of the floor at p, stands, and sinks back
function fxRise(n,p,h,{life=1,up=.15,down=.3,delay=0,wide=1,d=1,flip=false,r=0,ay=1,floor=false,onUp}={}){let shown=false;
  fxAdd(life,delay,(c,u,dt,t)=>{const k=t<up?fxBack(t/up):t<life-down?1:Math.max(0,1-(t-(life-down))/down);if(!shown&&t>=up){shown=true;if(onUp)onUp()}
    fxPic(c,n,p.x,p.y,Math.max(.1,h*k),{wide:wide*Math.min(1,.6+.4*k)/Math.max(.02,k),d,flip,r,ay,a:t>life-down*.6?(life-t)/(down*.6):Math.min(1,t/.05)})},null,floor)}
// a painting lying on the floor under everyone, growing from size s0 to s1
function fxFlat(n,p,s0,s1,{life=1,delay=0,grow=1,fade=.5,r=0,spin=0,a=1}={}){
  fxAdd(life,delay,(c,u,dt,t)=>{r+=spin*dt;fxPic(c,n,p.x,p.y,s0+(s1-s0)*fxEase(Math.min(1,u/grow)),{a:a*(u<fade?1:1-(u-fade)/(1-fade)),r,flat:FX_FLAT})},null,true)}
// a bit that is thrown out and falls: rocks, drops, clods. floor: the height it lands on
function fxBit(n,p,size,{vx=0,vy=-200,g=9,m=100,life=.9,spin=0,r=0,floor=1e9,fade=.7}={}){let x=p.x,y=p.y;
  fxAdd(life,0,(c,u,dt)=>{vy+=g*m*dt;x+=vx*dt;y+=vy*dt;if(y>floor&&vy>0){y=floor;vx*=.35;vy*=-.15}r+=spin*dt;fxPic(c,n,x,y,size,{r,a:u<fade?1:1-(u-fade)/(1-fade)})})}
function fxBits(list,p,count,m,{out=[1,2.4],up=[1.6,3.2],size=[.06,.12],life=[.6,1],spin=6,floor,g=9}={}){
  for(let i=0;i<count;i++){const a=vR(0,6.3),v=vR(...out);fxBit(rlRand(list),p,vR(...size)*m,{vx:Math.cos(a)*v*m,vy:-vR(...up)*m+Math.sin(a)*v*m*.2,g,m,life:vR(...life),spin:vR(-spin,spin),r:spin?vR(0,6.3):0,floor})}}
// a cloud that swells and fades
const fxCloud=(n,p,size,{life=.9,delay=0,ay=.85,a=.95,rise=0}={})=>fxAdd(life,delay,(c,u)=>fxPic(c,n,p.x,p.y-rise*u,size*(.4+.9*fxEase(Math.min(1,u*1.6))),{a:a*(1-u),ay}));
// a painting that points right, flying from a to b (through c when it flies in an arc), always pointing the way it flies
function fxShot(n,a,b,h,{time=.3,delay=0,via=null,ax=.7,onHit,trail}={}){const P=u=>via?fxMix(fxMix(a,via,u),fxMix(via,b,u),u):fxMix(a,b,u);
  fxAdd(time,delay,(c,u,dt)=>{const e=fxEase(u*.85+.15*u*u),p=P(e),q=P(Math.min(1,e+.02)),o=P(Math.max(0,e-.02)),an=Math.atan2(q.y-o.y,q.x-o.x),back=Math.abs(an)>Math.PI/2;
    fxPic(c,n,p.x,p.y,h,{a:Math.min(1,u*6),r:back?Math.PI-an:an,d:back?-1:1,ax});if(trail)trail(p,dt)},onHit)}
// a soft light: glow('teal')
const FX_DOT={},fxDot=(k,stops)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);stops.forEach(([o,s])=>g.addColorStop(o,s));x.fillStyle=g;x.fillRect(0,0,64,64);FX_DOT[k]=c};
fxDot('teal',[[0,'rgba(220,255,250,1)'],[.35,'rgba(80,200,190,.85)'],[1,'rgba(40,120,120,0)']]);fxDot('volt',[[0,'rgba(255,255,255,1)'],[.25,'rgba(190,235,255,.95)'],[.6,'rgba(85,185,208,.35)'],[1,'rgba(37,87,163,0)']]);
fxDot('fire',[[0,'rgba(255,250,225,1)'],[.25,'rgba(255,205,110,.95)'],[.6,'rgba(240,100,35,.4)'],[1,'rgba(160,30,10,0)']]);fxDot('ember',[[0,'rgba(255,240,190,1)'],[.4,'rgba(255,150,50,.85)'],[1,'rgba(200,50,15,0)']]);
fxDot('ice',[[0,'rgba(240,252,255,1)'],[.35,'rgba(140,215,255,.8)'],[1,'rgba(60,140,220,0)']]);fxDot('gold',[[0,'rgba(255,253,225,1)'],[.4,'rgba(255,225,110,.8)'],[1,'rgba(200,160,30,0)']]);
fxDot('green',[[0,'rgba(240,255,220,1)'],[.4,'rgba(150,235,100,.8)'],[1,'rgba(60,140,40,0)']]);fxDot('smoke',[[0,'rgba(200,196,190,.8)'],[.6,'rgba(160,156,150,.35)'],[1,'rgba(140,136,130,0)']]);
const fxGlow=(k,p,size,life,delay)=>fxAdd(life,delay,(c,u)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],p.x,p.y,size*(.5+u),{a:1-u})});
function fxSparks(k,p,n,m,{speed=2.2,life=.5,size=.07,up=1,g=4}={}){for(let i=0;i<n;i++){const vx=vR(-.5,.5),vy=vR(0,up)+.1,l=Math.hypot(vx,vy,.3),v=speed*vR(.4,1.2)*m/l;let x=p.x,y=p.y,sx=vx*v,sy=-vy*v;
  fxAdd(life*vR(.6,1.2),0,(c,u,dt)=>{sy+=g*m*dt;x+=sx*dt;y+=sy*dt;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],x,y,size*m*(1-u*.6)*1.6,{a:1-u})})}}
// a ring of light running outward over the floor
const fxRing=(p,r,life,col,m,delay)=>fxAdd(life,delay,(c,u)=>{const e=(.1+(1-Math.pow(1-u,3))*r)*m;c.globalAlpha=.85*(1-u);c.strokeStyle=col;c.lineWidth=Math.max(1.5,e*.13);c.beginPath();c.ellipse(p.x,p.y,e,e*FX_FLAT,0,0,6.283);c.stroke()},null,true);
// a painting in another tint, made once
const FX_TINT={};function fxTint(n,col){const im=artImg(FX_IMG[n]),k=n+col;if(FX_TINT[k]||!im)return FX_TINT[k]||null;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');
  x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);return FX_TINT[k]=c}
// where the weapon (or the open hand) of a fighter is right now
function fxHand(uid,d,open){const a=fxSpot(uid);if(!a)return null;const H=RlFig3d.hand(uid,open),k=a.w/240;return{x:a.x+d*(H?H[0]:60)*k,y:a.y-(H?12+H[1]:120)*k}}
const fxDir=u=>u.side?-1:1,fxAfter=(after,uid,f)=>after.some(x=>x.k==='fx'&&x.f===f&&(!uid||x.u===uid));
// the other enemies this skill also hurts, for shocks that run on through the line
const fxOthers=(e,after)=>[...new Set(after.filter(x=>x.k==='hit'&&!x.dot&&x.u!==e.u&&!e.t.includes(x.u)).map(x=>x.u))].map(fxSpot).filter(Boolean);
const fxTeam=u=>rlUI().b.B.side[u.side].filter(x=>x.hp>0).map(x=>fxSpot(x.uid)).filter(Boolean);
// ---- room to fight: nobody covers anybody else ----
// how much of his own square a fighter fills while he stands: half the width and the height, as parts of the square
function fxBody(el){if(el.__body)return el.__body;const spr=el.querySelector('.rlb-spr'),cv=spr.querySelector('canvas');let out={w:.34,h:.95};
  if(cv&&cv.width)try{const n=48,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0,n,n);const D=x.getImageData(0,0,n,n).data,col=new Array(n).fill(0);let top=n,all=0;
    for(let i=0;i<n*n;i++)if(D[i*4+3]>90){col[i%n]++;all++;top=Math.min(top,i/n|0)}
    if(all>40){let l=0,r=n-1;for(let k=0;k<all*.03;)k+=col[l++];for(let k=0;k<all*.03;)k+=col[r--];   // a wing tip or a tail end does not count
      const S=spr.getBoundingClientRect(),C=cv.getBoundingClientRect(),at=k=>(C.left+C.width*k/n-S.left)/S.width-.5;
      out=el.__body={w:Math.min(.75,Math.max(.2,Math.abs(at(l-1)),Math.abs(at(r+2)))),h:Math.min(1.5,Math.max(.5,(S.bottom-C.top-C.height*top/n)/S.height))}}}catch(e){}
  return out}
const fxCover=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x-a.w,b.x-b.w))*Math.max(0,Math.min(a.y,b.y)-Math.max(a.y-a.h,b.y-b.h));
const fxAside={};   // uid -> the last order to step aside
// u is about to fight tgt at (x, y), sc times his size. Everyone he would cover, or who would cover him, steps aside, only a boss stays put; call the
// function you get back when he leaves, and they return.
function fxRoom(u,tgt,x,y,sc=1){const F=window.RlFig3d,b=rlUI().b,st=document.getElementById('rlb-stage'),none=()=>{};if(!b||!st||STILL)return none;
  const S=st.getBoundingClientRect(),area=document.getElementById('rlb-units').getBoundingClientRect(),all=[];
  // everyone's own spot, wherever he is on his way to
  for(const el of document.getElementById('rlb-units').children){const uid=+el.id.slice(4);if(!el.id.startsWith('rlu-')||el.classList.contains('dead')||el.classList.contains('wait'))continue;const R=el.getBoundingClientRect(),B=fxBody(el);all.push({uid,el,x:R.left+R.width/2-S.left,y:R.bottom-S.top,w:R.width*B.w,h:R.height*B.h})}
  const me=all.find(q=>q.uid===u.uid),aim=all.find(q=>q.uid===+tgt);if(!me||!aim)return none;
  // a little more than he fills while he stands: arms and weapon go out and up when he strikes
  const he={x,y,w:me.w*sc*1.1,h:me.h*sc*1.12},rest=all.filter(q=>q!==me&&q!==aim),L=area.left-S.left,T=area.top-S.top,from=new Map(rest.map(q=>[q,{...q}]));
  // twice, so that someone who made room for one does not end up behind another
  for(let k=0;k<2;k++)for(const q of rest.map(q=>[fxCover(q,he)+(k?rest.reduce((n,o)=>o===q||from.get(o).x===o.x&&from.get(q).x===q.x?n:n+fxCover(q,o)*.5,0):0),q]).filter(([c,q])=>c>q.w*2*q.h*.1&&!q.el.classList.contains('rlboss')).sort((a,b)=>b[0]-a[0]).map(a=>a[1])){
    const o0=from.get(q),cost=p=>4*fxCover(p,he)+2.5*fxCover(p,aim)+rest.reduce((n,o)=>o===q?n:n+1.5*fxCover(p,o),0)+(Math.abs(p.x-o0.x)+2*Math.abs(p.y-o0.y))*q.h*.12;
    let best={x:q.x,y:q.y},low=cost(q);
    for(let i=-16;i<=16;i++)for(const j of[0,-.1,.1,-.2,.2]){const p={...q,x:o0.x+i*.08*q.h,y:o0.y+j*q.h},fx=(p.x-L)/area.width,fy=(p.y-T)/area.height;
      if(j&&(fy<.56||fy>.96)||i&&(fx<.1||fx>.9))continue;const c=cost(p);if(c<low-1){low=c;best={x:p.x,y:p.y}}}
    Object.assign(q,best)}
  const moved=rest.filter(q=>q.x!==from.get(q).x||q.y!==from.get(q).y).map(q=>fxStep(q,q.x-from.get(q).x,q.y-from.get(q).y,Math.round((q.y-T)/area.height*100)));
  return()=>moved.forEach(f=>f())}
// one fighter steps aside by (dx, dy), and back when the function he gives is called
function fxStep(q,dx,dy,z){const F=window.RlFig3d,{uid,el}=q,tok=fxAside[uid]={},N=['.rlb-spr','.rlb-shadow','.rlb-ring'].map(s=>el.querySelector(s)),fwd=el.classList.contains('e')?-1:1,time=.3,mine=()=>fxAside[uid]===tok&&el.isConnected;
  const free=()=>F&&F.has(uid)&&!F.down(uid)&&!el.classList.contains('dead')&&!el.classList.contains('iced')&&!el.classList.contains('stunned');
  const go=async(x,y,dir)=>{const s=time/vSp(),run=free();N.forEach(n=>{n.style.transition=`translate ${s}s cubic-bezier(.35,.1,.4,1)`;n.style.translate=`${x}px ${y}px`});el.style.zIndex=z;
    if(run){F.turn(uid,dir*fwd<0);F.loop(uid,'run')}await rlbDelay(time*1000+20);if(run&&mine()&&!F.down(uid)){F.turn(uid,false);F.idle(uid,.15)}};
  // someone still running home from his own blow gets there first
  const out=(async()=>{if(rlArenaBack[uid])await rlArenaBack[uid];if(mine())await go(dx,dy,dx)})();let left=false;
  return()=>{if(left)return;left=true;const back=(async()=>{await out;if(!mine())return;await go(0,0,-dx);if(mine()){N.forEach(n=>n.style.translate=n.style.transition='');el.style.zIndex='';delete fxAside[uid]}})();
    const p=rlArenaAway[uid]=back.then(()=>{if(rlArenaAway[uid]===p)delete rlArenaAway[uid]})}}
// his place in the row while he fights: just in front of his target, behind those who stand nearer
const fxDepth=(unit,tgt,s)=>{const t=document.getElementById('rlu-'+tgt);unit.style.transition=`z-index ${s/vSp()}s linear`;unit.style.zIndex=t?(+getComputedStyle(t).zIndex||60)+1:120};

// He runs to the target, strikes, turns around and runs home, like in the arena. Ends when the blow lands (`lead` seconds after the
// swing starts; the swing starts `early` seconds before he is there). reach: how far from the target he stops, in metres; own: in his
// own metres only, for a move that leaps an exact way.
async function fxRunIn(u,tgt,k,{reach,lead,early=0,run='run',back='run',after=.5,own=false}){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),spr=unit&&unit.querySelector('.rlb-spr'),a=fxSpot(uid),q=fxSpot(tgt);if(!spr||!a||!q)return null;
  const d=fxDir(u),up=matchMedia('(max-aspect-ratio:1/1)').matches?'--py':'--y',far=id=>.86+(parseFloat(document.getElementById('rlu-'+id).style.getPropertyValue(up))-55)*.005,sc=far(tgt)/far(uid);
  const shadow=unit.querySelector('.rlb-shadow'),ring=unit.querySelector('.rlb-ring'),dx=q.x-d*reach*(own?a.m*sc:a.m*sc*.7+q.m*.3)-a.x,dy=q.y+q.h*.02-a.y;
  const time=Math.max(.42,Math.min(.75,Math.hypot(dx,dy)/a.m/5.5)),sp=vSp();
  const go=(on,s,ease)=>{for(const x of[spr,shadow]){x.style.transition=`transform ${s/sp}s ${ease}`;x.style.transformOrigin=x===spr?'50% 100%':'50% 50%';x.style.transform=on?`translate(${dx}px,${dy}px) scale(${sc})`:'translate(0px,0px) scale(1)'}};
  const room=fxRoom(u,tgt,a.x+dx,a.y+dy,sc);
  ring.style.visibility='hidden';fxDepth(unit,tgt,time);void spr.offsetWidth;F.loop(uid,run);go(true,time,'linear');
  await rlbDelay((time-early)*1000);F.move(uid,k,lead);await rlbDelay(lead*1000);
  const home=async()=>{await rlbDelay(after*1000);room();unit.style.zIndex='';
    if(back==='run'){F.turn(uid,true);F.loop(uid,'run')}else F.loop(uid,back);
    go(false,time*.9,back==='run'?'linear':'cubic-bezier(.3,.1,.5,1)');await rlbDelay(time*900+20);F.turn(uid,false);F.idle(uid,.2);
    for(const x of[spr,shadow])x.style.transition=x.style.transform=x.style.transformOrigin='';ring.style.visibility=unit.style.transition=''};
  // `back` tells his next skill when he is home; the damage numbers do not wait for it
  return{q,d,home(){rlArenaBack[uid]=home()}}}

/* ---------- Nyx: renbattle/nyx.html and renbattle/nyx-fx3d.js ---------- */
fxLoad('nyx',['dust','cut','blade','moon','seal']);
const nyxPic=(c,n,x,y,h,a,rot,flip,flat)=>fxPic(c,'nyx-'+n,x,y,h,{a,r:rot,d:flip?-1:1,flat});
// moth dust that blooms and drifts upward
function nyxPuff(x,y,size,life,delay){let r=vR(0,6.3);const spin=vR(-1.5,1.5);
  fxAdd(life,delay,(c,u,dt)=>{r+=spin*dt;nyxPic(c,'dust',x,y-size*.22*u,size*(.35+.65*fxEase(Math.min(1,u*1.6))),u<.2?u/.2:1-(u-.2)/.8,r)})}
// the crescent cut across a body
function nyxCut(x,y,h,{tilt=.55,flip=false,life=.45,delay=0}={}){
  fxAdd(life,delay,(c,u)=>nyxPic(c,'cut',x,y,h*(.85+.15*fxEase(u)),u<.25?u/.25:u<.55?1:1-(u-.55)/.45,flip?tilt:-tilt,flip))}
// a moon seal: flat on the floor under someone, or standing over them
function nyxSeal(x,y,size,life,floor){let r=0;
  fxAdd(life,0,(c,u,dt)=>{r+=floor?.8*dt:0;nyxPic(c,'seal',x,y-(floor?0:size*.3*u),size*fxBack(Math.min(1,u*3.5)),u<.75?Math.min(1,u*5):1-(u-.75)/.25,r,false,floor?.34:0)})}
function nyxBlinkOut(p,size){nyxPuff(p.x,p.y-p.h*.42,p.h*size,.6);for(let i=0;i<4;i++)nyxPuff(p.x+vR(-.25,.25)*p.h,p.y-vR(.15,.8)*p.h,p.h*.36,.7,i*.04)}

// Dusk Dash: she bursts into moth dust, reappears behind the target and cuts across it (twice at stage 3), then blinks home
async function nyxDash(u,e,st){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),spr=unit&&unit.querySelector('.rlb-spr'),a=fxSpot(uid),q=fxSpot(e.t[0]);if(!spr||!a||!q)return false;
  const d=u.side?-1:1,W=VFX.W,up=matchMedia('(max-aspect-ratio:1/1)').matches?'--py':'--y';
  // her size where the target stands. Read from the screen: a blow that ends a wave has already put the next wave in the battle's own list
  const far=id=>.86+(parseFloat(document.getElementById('rlu-'+id).style.getPropertyValue(up))-55)*.005,sc=far(e.t[0])/far(uid);
  const bx=Math.max(a.w*.3,Math.min(W-a.w*.3,q.x+d*q.h*.66)),by=q.y+q.h*.09,sp=vSp(),shadow=unit.querySelector('.rlb-shadow'),ring=unit.querySelector('.rlb-ring');
  // seen(false) fades her away in the dust, seen(true) brings her back
  const seen=on=>{for(const x of[spr,shadow]){x.style.transition=`opacity ${.13/sp}s`;x.style.opacity=on?'':'0'}};
  const place=to=>{for(const x of[spr,shadow]){x.style.transform=to;x.style.transformOrigin=to&&(x===spr?'50% 100%':'50% 50%')}ring.style.visibility=to?'hidden':''};
  nyxBlinkOut(a,[.95,1.1,1.25][st]);for(let i=1;i<6;i++)nyxPuff(a.x+(bx-a.x)*i/6,a.y+(by-a.y)*i/6-a.h*vR(.45,.7),a.h*vR(.28,.42),.55,i*.03);
  const room=fxRoom(u,e.t[0],bx,by,sc);seen(false);await rlbDelay(280);
  const lead=.85;F.turn(uid,true);fxDepth(unit,e.t[0],0);place(`translate(${bx-a.x}px,${by-a.y}px) scale(${sc})`);
  nyxPuff(bx,by-a.h*.42,a.h*.8,.5);seen(true);F.move(uid,0,lead);await rlbDelay(lead*1000);
  nyxCut(q.x,q.mid,q.h*[1.05,1.2,1.35][st],{flip:d<0});rlbShake(false);
  if(st===2){await rlbDelay(220);nyxCut(q.x,q.mid,q.h*1.25,{tilt:.5,flip:d>0});rlbShake(false)}
  // the damage shows while she finishes the swing and goes home; her next skill waits for that
  const home=async()=>{await rlbDelay(480);nyxBlinkOut({x:bx,y:by,h:a.h},.95);seen(false);room();await rlbDelay(300);
    F.turn(uid,false);F.idle(uid);place('');unit.style.zIndex=unit.style.transition='';
    if(unit.isConnected)nyxPuff(a.x,a.y-a.h*.5,a.h*.7,.5);seen(true);await rlbDelay(150);spr.style.transition=shadow.style.transition=''};
  rlArenaBack[uid]=home();await rlbDelay(90);return true}

// Wingblade Volley: wing blades leave her open hand and curve in on the target from different sides (3, 4 or 5 by stage)
async function nyxVolley(u,e,st,after){const F=RlFig3d,uid=u.uid,q=fxSpot(e.t[0]);if(!q)return false;const lead=1;
  F.move(uid,1,lead);await rlbDelay(lead*1000);
  const a=fxSpot(uid);if(!a)return true;const d=u.side?-1:1,H=F.hand(uid,true),k=a.w/240,x0=a.x+d*(H?H[0]:60)*k,y0=a.y-(H?12+H[1]:120)*k,n=st+3,x1=q.x,y1=q.y-q.h*.6,size=q.h*[.48,.58,.7][st];
  const marked=after.some(x=>x.k==='fx'&&x.f==='mark'&&x.u===e.t[0]);
  return new Promise(res=>{let left=n;for(let i=0;i<n;i++){const side=i-(n-1)/2,cx=(x0+x1)/2,cy=(y0+y1)/2-q.h*(.38+Math.abs(side)*.2-side*.3+(i%2?.45:0)),bx=x1+vR(-.08,.08)*q.h,by=y1+vR(-.09,.09)*q.h;let r=vR(0,6);
    fxAdd(.42+Math.abs(side)*.06,i*.09,(c,t,dt)=>{const g=fxEase(t),m=1-g;r+=18*dt*d;nyxPic(c,'blade',m*m*x0+2*m*g*cx+g*g*bx,m*m*y0+2*m*g*cy+g*g*by,size,t*6,r)},
      ()=>{nyxCut(x1,y1,q.h*.55,{tilt:vR(-1,1),life:.3});rlbShake(false);if(left===n)res(true);
        if(!--left&&marked)nyxSeal(q.x,q.y-q.h*1.12,q.h*.36,1.4,false)})}})}

// night falls over the arena behind and around the fighters, then day returns
function nyxNight(dur){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return;
  const n=document.createElement('div');n.className='rlb-night';bg.after(n);setTimeout(()=>n.remove(),(dur+1)*1000/vSp());
  const stars=Array.from({length:26},()=>({x:vR(.03,.97),y:vR(.04,.42),s:vR(.03,.065),tw:vR(2,5),r:vR(0,6)})),life=dur+.6;let k=0;
  fxAdd(life,0,(c,u,dt,t)=>{k=t<dur?Math.min(.8,k+dt*2.2):Math.max(0,k-dt*1.4);n.style.opacity=k;
    c.save();c.globalAlpha=k*.38;c.fillStyle='#0a0618';c.fillRect(0,0,VFX.W,VFX.H);c.restore();c.globalCompositeOperation='lighter';
    for(const s of stars)nyxPic(c,'dust',s.x*VFX.W,s.y*VFX.H,s.s*Math.min(VFX.W*1.2,VFX.H),k*(.55+.45*Math.sin(t*s.tw)),s.r)},()=>n.remove())}
// Nightfall Burst: night falls, and a giant crescent moon sweeps the whole enemy line, leaving a moon seal under each enemy
async function nyxNightfall(u,e,st,after){const T=e.t.map(t=>({uid:t,...fxSpot(t)})).filter(q=>q.h);if(!T.length)return false;const lead=1,d=u.side?-1:1;
  RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000-350);nyxNight([2.4,2.6,2.9][st]);await rlbDelay(450);
  // the line is swept from its far end to its near end, like in the arena
  const h=T.reduce((s,q)=>s+q.h,0)/T.length,size=h*[1.45,1.75,2.15][st],x=T.reduce((s,q)=>s+q.x,0)/T.length,y0=Math.min(...T.map(q=>q.mid))-h*.9,y1=Math.max(...T.map(q=>q.mid))+h*.9,x0=x-d*h*.5,x1=x+d*h*.35;
  const passed=new Set();return new Promise(res=>fxAdd(.9,0,(c,t)=>{const g=fxEase(t),y=y0+(y1-y0)*g;
    nyxPic(c,'moon',x0+(x1-x0)*g,y,size*(.7+.3*Math.sin(Math.PI*Math.min(1,t*1.2)))*(.85+.3*g),t<.15?t/.15:t>.82?(1-t)/.18:1,d*(-.25+t*.5),d<0);
    for(const q of T)if(!passed.has(q)&&(y>=q.mid-h*.15||t>=1)){passed.add(q);const sealed=after.some(o=>o.k==='fx'&&o.f==='seal'&&o.u===q.uid);
      nyxSeal(q.x,q.y,q.h*.95,sealed?1.8:1,true);nyxCut(q.x,q.mid,q.h*1.1,{tilt:.3,life:.4,flip:d<0});rlbShake(false)}
    if(passed.size===T.length)res(true)}))}

/* ---------- Kai: renbattle/kai.html and kai-fx3d.js ---------- */
fxLoad('kai',['lance','splash','ring','wave','current','drop1','drop2','drop3','drop4']);
const KAI_DROPS=[1,2,3,4].map(i=>'kai-drop'+i);
const kaiDrops=(p,n,m,floor)=>fxBits(KAI_DROPS,p,n,m,{spin:0,g:8,floor});
const kaiSplash=(p,h,m,n)=>{fxRise('kai-splash',p,h*m,{life:.75,up:.1,down:.35});kaiDrops({x:p.x,y:p.y-.6*m},n,m,p.y+4)};
// Tidal Thrust: a lance of water flies from his trident into the target, right through it at stage 3, and leaves it dripping
async function kaiThrust(u,e,st,after){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.75;if(!q)return false;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const a=fxHand(u.uid,d);if(!a)return true;const m=q.m,to=fxAt(q,d,0,.7),end=st===2?fxAt(q,d,1.1,.7):to,L=[.9,1.15,1.45][st]*m,time=[.3,.28,.36][st];
  return new Promise(res=>{fxShot('kai-lance',a,end,L*130/512,{time,ax:.85,trail:p=>{if(Math.random()<.3)kaiDrops(p,1,m*.7)}});
    fxLater(time*(st===2?.75:1),()=>{kaiSplash(q,[.85,1.05,1.3][st],m,[6,9,13][st]);fxFlat('kai-ring',q,.3*m,[1.1,1.4,1.7][st]*m,{life:.7});rlbShake(false);res(true);
      if(fxAfter(after,q.uid,'slow'))for(let t=.3;t<1.8;t+=.24)fxLater(t,()=>fxBit(rlRand(KAI_DROPS),{x:q.x+vR(-.2,.2)*m,y:q.y-q.h*vR(.4,.8)},vR(.06,.1)*m,{vy:40,m,g:5,life:.6,floor:q.y}))});
    if(st===2)fxLater(time,()=>kaiSplash(fxAt(q,d,1.1,0),.8,m,5))})}
// Shellspin Wave: he spins; rings of water run out over the floor and a curling wave rolls into every enemy
async function kaiWave(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.75;if(!T.length)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const a=fxSpot(u.uid);if(!a)return true;for(let r=0;r<=st;r++)fxFlat('kai-ring',a,.6*a.m,([5,5.9,6.8][st]-r)*a.m,{life:.95,delay:r*.18});kaiSplash(a,.6,a.m,4);
  return new Promise(res=>T.forEach((q,i)=>{const s=fxMix(a,q,.25),t=fxAt(q,d,-.15,0),h=[.7,.85,1.05][st]*q.m;
    fxAdd(.6,.05+i*.06,(c,k)=>{const p=fxMix(s,t,k),g=Math.min(1,k*3);fxPic(c,'kai-wave',p.x,p.y,h*g,{d,ay:1,a:k<.8?1:1-(k-.8)/.2})},()=>{kaiSplash(q,[.75,.9,1.1][st],q.m,[4,6,9][st]);rlbShake(false);res(true)})}))}
// Guardian Current: water currents coil around every ally (two, three, then four), then splash away
async function kaiCurrent(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.55;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  const a=fxSpot(u.uid);if(!a)return true;kaiSplash(a,.9,a.m,6);const n=st+2,dur=2.5;
  T.forEach((q,i)=>{const m=q.m,h=1.2*m;fxFlat('kai-ring',q,.4*m,1.15*m,{life:.8,delay:.12+i*.1});
    // the half of each coil that is behind the ally is drawn behind the ally
    for(const floor of[true,false])fxAdd(dur,.12+i*.1,(c,k,dt,t)=>{const f=Math.max(.05,Math.min(1,t/.35,(dur-t)/.5));
      for(let j=0;j<n;j++){const w=t*2.4+j*6.283/n,z=Math.sin(w);if((z<0)!==floor)continue;fxPic(c,'kai-current',q.x+Math.cos(w)*.46*m,q.y+z*.3*m*.5,h*f*(1+.06*Math.sin(t*5+j)),{ay:1,wide:.75,flip:z<=0,a:.9*f})}},floor?null:()=>kaiSplash(q,.8,m,5),floor)});
  await rlbDelay(550);return true}

/* ---------- Crag: renbattle/crag.html and crag-fx3d.js ---------- */
fxLoad('crag',['crack','dust','crystal','wall','rock1','rock2','rock3','rock4','shard1','shard2','shard3','shard4']);
const CRAG_ROCK=[1,2,3,4].map(i=>'crag-rock'+i),CRAG_SHARD=[1,2,3,4].map(i=>'crag-shard'+i);
const cragCrack=(p,size,life,delay=0,grow=.12)=>fxFlat('crag-crack',p,size*.35,size,{life,delay,grow:grow/life,fade:.6,r:vR(0,6.3)});
const cragRocks=(p,n,m,o)=>fxBits(CRAG_ROCK,{x:p.x,y:p.y-.1*m},n,m,{out:[1.5,3.2],up:[2.5,4.5],size:[.12,.22],life:[.7,1.1],floor:p.y,...o});
const cragShards=(p,n,m,o)=>fxBits(CRAG_SHARD,{x:p.x,y:p.y-.1*m},n,m,{out:[1.5,3.5],up:[1.5,4],size:[.12,.22],life:[.7,1.1],floor:p.y+.4*m,...o});
// Seismic Strike: he runs in and brings the hammer down; the ground breaks under the target and the crack runs on to the enemies it also hurts
async function cragSeismic(u,e,st,after){const R=await fxRunIn(u,e.t[0],0,{reach:1.45,lead:.75,early:.2,after:.55});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.15,0);
  cragCrack(p,[1.5,1.9,2.4][st]*m,[1.6,1.9,2.3][st]);fxCloud('crag-dust',fxAt(q,d,-.25,0,.2),[.9,1.1,1.4][st]*m);cragRocks(p,[6,9,14][st],m,{size:[.12,.24].map(x=>x*[1,1.15,1.3][st])});rlbShake(true);
  fxOthers(e,after).forEach((o,i)=>{const n=6;for(let j=1;j<=n;j++)cragCrack(fxMix(p,o,j/n),[.45,.52,.6][st]*m,.9,.08+j*.05+i*.05,.06);
    fxLater(.1+n*.05+i*.05,()=>{cragCrack(o,[.9,1.1,1.35][st]*o.m,1.3);fxCloud('crag-dust',o,[.6,.75,.9][st]*o.m,{life:.7});cragRocks(o,[3,4,6][st],o.m,{size:[.1,.18]});
      if(st===2)fxRise('crag-crystal',fxAt(o,d,.1,0,.15),.55*o.m,{life:1.1,up:.12,down:.25})})});
  R.home();await rlbDelay(110);return true}
// Crystal Burst: he strikes the ground where he stands; a crack races to the target, and geode crystals erupt under it and shatter
async function cragCrystal(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=1.05;if(!q||!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.75,0),n=10,t0=n*.03+.05;cragCrack(s,[.8,.9,1.05][st]*a.m,1.2);fxCloud('crag-dust',s,.6*a.m,{life:.6});rlbShake(false);
  for(let j=1;j<=n;j++)cragCrack(fxMix(s,q,j/n),[.42,.48,.55][st]*m,1.2,j*.03,.05);
  const S=st===2?[[0,0,1.25],[-.32,.28,.85],[.3,-.3,.9],[.28,.32,.7],[-.3,-.28,.75]]:[[-.28,.28,.75],[.26,-.24,.8],[0,0,1]],H=[.8,.88,.95][st]*m;
  return new Promise(res=>{S.forEach(([x,z,k],i)=>{const p=fxAt(q,d,x-.1,0,z);fxRise('crag-crystal',p,H*k,{life:1.9-i*.12,up:.14,down:.18,delay:t0+i*.13,floor:z<0,onUp:()=>{cragShards(p,3,m,{out:[1,2.2],up:[1.5,3],size:[.08,.14]});fxCloud('crag-dust',p,.45*m,{life:.5});rlbShake(false);if(i===Math.min(2,S.length-1))res(true)}})});
    fxLater(t0+S.length*.13+1.05,()=>cragShards({x:q.x,y:q.y-.4*m},[10,14,22][st],m))})}
// Earthen Bulwark: a stone wall bursts out of the ground in front of every ally, then crumbles
async function cragBulwark(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.4,dur=2.3;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);rlbShake(false);
  T.forEach((q,i)=>{const m=q.m,p=fxAt(q,d,.62,0,.12);cragCrack(p,[.75,.9,1.05][st]*m,1.3,i*.12,.08);
    fxRise('crag-wall',p,q.h*[.6,.7,.8][st],{life:dur,up:.22,down:.45,delay:i*.12,wide:[1,1.12,1.25][st],onUp:()=>{fxCloud('crag-dust',p,.55*m,{life:.7});cragRocks(p,2,m,{size:[.06,.1],out:[.6,1.4],up:[1.2,2.2]})}});
    fxLater(i*.12+dur-.4,()=>{fxCloud('crag-dust',p,.8*m);cragRocks({x:p.x,y:p.y-.3*m},[3,4,6][st],m,{size:[.08,.14],out:[.8,1.8],up:[1.5,2.5]})})});
  await rlbDelay(500);return true}

/* ---------- Fern: renbattle/fern.html and fern-fx3d.js ---------- */
fxLoad('fern',['vine','seed','leaf','flower']);
// a vine out of the ground that holds for a while and sinks back
function fernVine(p,h,{life=.7,delay=0,tilt=0,hold=.35,flip=false,floor=false}={}){fxAdd(life,delay,(c,u)=>{const g=u<.35?fxBack(u/.35):u<.35+hold?1:1-fxEase((u-.35-hold)/(.65-hold));
  fxPic(c,'fern-vine',p.x,p.y,h*Math.max(.001,g),{r:tilt,flip,ay:1,a:Math.min(1,u*6)*(u>.92?(1-u)/.08:1)})},null,floor)}
// Root Snare: vines race along the ground to the target and coil up around it
async function fernSnare(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=.75;if(!q||!a)return false;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.5,0),n=6+st,H=[.62,.74,.88][st]*m;for(let i=1;i<=n;i++){const p=fxMix(s,q,i/(n+1));fernVine({x:p.x,y:p.y+vR(-.05,.05)*m},H*(.7+.3*i/n),{life:.6,delay:i*.055,hold:.1,tilt:vR(-.25,.25),flip:i%2===1})}
  return new Promise(res=>fxLater(n*.055+.12,()=>{const h=q.h*[.9,1,1.1][st];
    [[-.3,-.28],[.28,.22],[0,0]].forEach(([x,r],j)=>fernVine(fxAt(q,1,x,0,j===2?.32:-.05),h*(j===2?.8:.95),{life:2,delay:j*.06,hold:.55,tilt:r,flip:j===1,floor:j===0}));
    rlbShake(false);fxLater(.12,()=>res(true))}))}
// a light that drifts along an arc: from a sprout back to an ally
const fernMote=(a,b,m,delay)=>{const via={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-vR(.5,1)*m},im=fxTint('fern-seed','#a8ff80');fxAdd(.75,delay,(c,u,dt,t)=>{const k=fxEase(u),p=fxMix(fxMix(a,via,k),fxMix(via,b,k),k);
  fxPic(c,im,p.x,p.y,.42*m*(1+.3*Math.sin(t*14)),{a:Math.min(1,u*5)*(u>.85?(1-u)/.15:1),d:b.x<a.x?-1:1})},()=>fxGlow('green',b,.5*m,.3))};
// Seedburst: a glowing seed flies to every enemy and sprouts there; green light drains from the sprouts back to her team
async function fernSeeds(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.85;if(!T.length)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const a=fxHand(u.uid,d);if(!a)return true;const team=fxTeam(u);fxGlow('gold',a,1.1*T[0].m,.3);
  return new Promise(res=>T.forEach((q,i)=>{const m=q.m,to={x:q.x,y:q.y-q.h*.55},via={x:(a.x+to.x)/2,y:Math.min(a.y,to.y)-(.7+i*.15)*m};
    fxShot('fern-seed',a,to,[.55,.64,.76][st]*m,{time:.5+i*.06,delay:i*.08,via,ax:.65,onHit:()=>{const s=[.34,.4,.47][st]*m,p={x:q.x,y:q.y-q.h*.68};fxGlow('gold',to,1*m,.25);rlbShake(false);res(true);
      fxAdd(1.9,0,(c,k,dt,t)=>fxPic(c,'fern-flower',p.x,p.y,s*fxBack(Math.min(1,k*4))*(1+.06*Math.sin(t*9)),{ay:1,a:k<.8?Math.min(1,k*6):1-(k-.8)/.2}));
      fxLater(.55,()=>team.forEach((o,j)=>fernMote(to,{x:o.x,y:o.mid},m,j*.08)))}})}))}
// Rejuvenation Bloom: leaves swirl around each ally, a flower opens at their feet, and golden sparkles rise
async function fernBloom(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.75;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  T.forEach((q,i)=>{const m=q.m,D=i*.12,s=[1.6,1.8,2][st]*m;let r=vR(0,6);fxAdd(1.8,D,(c,k,dt)=>{r-=3.2*dt;fxPic(c,'fern-leaf',q.x,q.y-k*.35*m,s*fxBack(Math.min(1,k*3)),{r,flat:FX_FLAT,a:k<.7?Math.min(1,k*4):1-(k-.7)/.3})},null,true);
    const p=fxAt(q,1,0,0,.4),f=[.5,.58,.68][st]*m;fxAdd(1.7,D+.25,(c,k)=>fxPic(c,'fern-flower',p.x,p.y,f*fxBack(Math.min(1,k*2.5)),{ay:1,a:k<.75?Math.min(1,k*5):1-(k-.75)/.25}));
    for(let j=0;j<8+2*st;j++){const x=q.x+vR(-.4,.4)*m,y=q.y-vR(.2,.9)*m,v=vR(.5,1)*m,z=vR(.12,.2)*m;fxAdd(vR(.7,1.1),D+.25+vR(0,.5),(c,k,dt,t)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.gold,x,y-v*t,z,{a:Math.sin(Math.PI*k)})})}});
  await rlbDelay(600);return true}

/* ---------- Arlo: renbattle/arlo.html and arlo-fx3d.js ---------- */
fxLoad('arlo',['arc','crystal','lance','rune']);
const arloShards=(p,n,m,size=.14)=>fxBits(['arlo-crystal'],p,n,m,{out:[.5,1.6],up:[1.2,2.6],size:[size*.8,size*1.2],life:[.5,.65],g:7});
// ice that bursts up, stands, and shatters
function arloIce(p,h,m,{delay=0,hold=.55,flip=false,tilt=0,floor=false}={}){const up=.32;let broke=false;fxAdd(up+hold+.18,delay,(c,u,dt,t)=>{const g=Math.min(1,t/up),k=t>up+hold?Math.max(0,1-(t-up-hold)/.18):1;
  if(k<1&&!broke){broke=true;arloShards({x:p.x,y:p.y-h*.45},4,m,h/m*.16)}fxPic(c,'arlo-crystal',p.x,p.y,h*fxBack(g)*k,{ay:.96,flip,r:tilt,a:Math.min(1,g*3)*k})},null,floor)}
const arloArc=(p,h,d,r,flip)=>fxAdd(.42,0,(c,u)=>fxPic(c,'arlo-arc',p.x,p.y,h*(1+.25*fxEase(u)),{d,r:-r,flip,a:u<.25?u/.25:1-(u-.25)/.75}));
// Frost Cleave: he runs in, chops down and cuts back up; ice bursts out of the floor around the target
async function arloCleave(u,e,st){const R=await fxRunIn(u,e.t[0],0,{reach:1.05,lead:.12,after:.35});if(!R)return false;const{q,d}=R,m=q.m,r=q.h*[.62,.7,.8][st]*1.35;
  arloArc(fxAt(q,d,-.05,.7),r*.9,d,.45,true);fxGlow('ice',fxAt(q,d,-.1,.7),1.1*m,.25);rlbShake(false);await rlbDelay(430);
  arloArc(fxAt(q,d,-.05,.76),r*1.1,d,-.6,false);fxGlow('ice',fxAt(q,d,0,.6),1.6*m,.3);rlbShake(true);
  const n=3+st,h=q.h*[.62,.74,.88][st];for(let i=0;i<n;i++){const a=i/n*6.283+.4,D=i?vR(.32,.45):0;arloIce(fxAt(q,d,Math.cos(a)*D,0,Math.sin(a)*D+(i?0:.2)),i?h*vR(.55,.75):h*.8,m,{delay:.04+i*.05,flip:i%2===1,tilt:i?Math.cos(a)*.25*d:0,hold:.75,floor:i>0&&Math.sin(a)<0})}
  R.home();await rlbDelay(120);return true}
// Ice-Lance Burst: three lances leave his open hand one after another
async function arloLances(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.75;if(!q)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const a=fxHand(u.uid,d,true);if(!a)return true;const m=q.m,h=[.85,1,1.15][st]*m*144/512*1.25;
  return new Promise(res=>{for(let i=0;i<3;i++){const s={x:a.x,y:a.y-[0,.08,-.06][i]*m},b=fxAt(q,d,-.12,[.65,.86,.47][i]);fxLater(i*.16,()=>fxGlow('ice',s,.7*m,.18));
    fxShot('arlo-lance',s,b,h,{time:.32,delay:i*.16,ax:.8,onHit:()=>{fxGlow('ice',b,.9*m,.22);arloShards(b,[3,4,6][st],m,[.13,.15,.18][st]);rlbShake(false);if(i===2)res(true)}})}})}
// the ice shield: a see-through faceted shell that turns slowly
const ARLO_V=(()=>{const g=1.618,V=[];for(const a of[-1,1])for(const b of[-g,g])V.push([0,a,b],[a,b,0],[b,0,a]);return V.map(v=>v.map(x=>x/1.902))})();
const ARLO_E=ARLO_V.flatMap((a,i)=>ARLO_V.map((b,j)=>[i,j]).filter(([i,j])=>j>i&&Math.hypot(...ARLO_V[i].map((x,k)=>x-ARLO_V[j][k]))<1.06));
const arloShell=(q,delay,life)=>{let r=vR(0,6);const w=.52*q.m,h=.86*q.m,y=q.y-.62*q.m;fxAdd(life,delay,(c,u,dt,t)=>{r+=.6*dt;const g=Math.min(1,t/.4),b=fxBack(g),f=Math.min(1,g*2)*(t>life-.45?Math.max(0,(life-t)/.45):1),cs=Math.cos(r),sn=Math.sin(r);
  const P=ARLO_V.map(([x,Y,z])=>[q.x+(x*cs+z*sn)*w*b,y-(Y*.98-(z*cs-x*sn)*.16)*h*b,z*cs-x*sn]);c.globalCompositeOperation='lighter';c.globalAlpha=.2*f;c.fillStyle='#7fd4ff';c.beginPath();c.ellipse(q.x,y,w*b*.95,h*b*.95,0,0,6.283);c.fill();
  c.strokeStyle='#e6fbff';c.lineWidth=Math.max(1.2,q.m*.014);for(const front of[0,1]){c.globalAlpha=(front?.75:.25)*f;c.beginPath();for(const[i,j]of ARLO_E)if((P[i][2]+P[j][2]>0)===!!front){c.moveTo(P[i][0],P[i][1]);c.lineTo(P[j][0],P[j][1])}c.stroke()}})};
// Rune Ward: a rune circle under each ally, a ring of small crystals, and an ice shield over them
async function arloWard(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.35,life=2.4;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  T.forEach((q,i)=>{const m=q.m,D=i*.12,r=[.62,.7,.78][st]*m,n=[0,4,6][st];let w=vR(0,6);
    fxAdd(life,D,(c,u,dt,t)=>{w-=1.2*dt;fxPic(c,'arlo-rune',q.x,q.y,r*2*fxBack(Math.min(1,t/.35)),{r:w,flat:FX_FLAT,a:Math.min(1,t/.23)*(t>life-.5?Math.max(0,(life-t)/.5):1)*(.85+.15*Math.sin(t*9))})},null,true);
    arloShell(q,D+.25,life-.4);
    for(let k=0;k<n;k++){const a=k/n*6.283+.3;arloIce({x:q.x+Math.cos(a)*r*.85,y:q.y+Math.sin(a)*r*.85*FX_FLAT},.3*m,m,{delay:D+.3+k*.04,hold:1.2,flip:k%2===1,floor:Math.sin(a)<0})}});
  fxGlow('ice',{x:T[0].x,y:T[0].mid},1.6*T[0].m,.4);await rlbDelay(600);return true}

/* ---------- Digby: renbattle/digby.html and digby-fx3d.js ---------- */
fxLoad('digby',['burst','clod','mound']);
const digBurst=(p,h,{delay=0,life=.6,d=1,ay=.94,dark=false}={})=>{const im=dark?fxTint('digby-burst','#6b5c52'):'digby-burst';fxAdd(life,delay,(c,u)=>{fxPic(c,im,p.x,p.y,h*(.5+.5*fxBack(Math.min(1,u/.3))),{ay,d,a:u<.15?u/.15:u<.45?1:1-(u-.45)/.55})})};
const digChunks=(p,n,m,size,floor,o)=>fxBits(['digby-clod'],p,n,m,{out:[.4,1.7],up:[1.8,3.2],size:[size*.8,size*1.2],life:[.6,.75],spin:8,floor,...o});
const digMound=(p,w,delay,life=.55)=>fxAdd(life,delay,(c,u)=>{const g=Math.min(1,u/.3),f=u>.6?Math.max(0,1-(u-.6)/.4):1,W=w*fxBack(g),h=W*160/512*(.3+.7*f);if(h>0)fxPic(c,'digby-mound',p.x,p.y,h,{wide:W*160/512/h,ay:.92,a:Math.min(1,g*2)*f})});
// Shovel Jab: he charges with the shovel out; dirt and pebbles burst off the target
async function digJab(u,e,st){const R=await fxRunIn(u,e.t[0],0,{reach:1,lead:.16,run:'charge',after:.4});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.18,.5);
  digBurst(p,q.h*[.5,.58,.66][st],{ay:.6,life:.5,d});for(let i=0;i<[5,7,9][st];i++)fxBit('digby-clod',p,[.08,.1,.12][st]*m,{vx:d*vR(.2,2)*m,vy:-vR(1.2,2.6)*m,m,life:.7,spin:vR(-8,8),floor:q.y+vR(-.1,.2)*m});
  rlbShake(false);R.home();await rlbDelay(80);return true}
// Dirt-Clod Toss: he scoops up a clod and throws it in a high arc; it splats over the target's face
async function digToss(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=1.1;if(!q)return false;const m=q.m;RlFig3d.move(u.uid,1,lead);await rlbDelay(300);
  const s=fxSpot(u.uid);if(!s)return true;digBurst(fxAt(s,d,.45,0,.1),[.35,.4,.45][st]*m,{life:.5,d});await rlbDelay(lead*1000-300);
  const a=fxHand(u.uid,d);if(!a)return true;const b=fxAt(q,d,-.08,1.0),via={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-(.9+.2*st)*m},z=[.36,.42,.5][st]*m;let r=0;
  return new Promise(res=>fxAdd(.52,0,(c,k,dt)=>{r+=9*dt;const p=fxMix(fxMix(a,via,k),fxMix(via,b,k),k);fxPic(c,'digby-clod',p.x,p.y,z,{r,a:Math.min(1,k*8)})},()=>{
    digBurst({x:b.x,y:b.y+q.h*.18},q.h*[.55,.62,.7][st],{ay:.75,dark:true,life:.95,d});digChunks(b,[5,7,9][st],m,[.07,.09,.1][st],q.y);rlbShake(false);res(true)}))}
// Burrow Burst: mounds pop up across the floor, and the ground erupts under the target
async function digBurrow(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=.5;if(!q||!a)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.35,0),n=6+st;rlbShake(false);for(let i=0;i<n;i++){const k=(i+1)/(n+1),p=fxMix(s,q,k);digMound({x:p.x,y:p.y+Math.sin(k*9)*.05*m},[.66,.76,.86][st]*m,i*.07)}
  return new Promise(res=>fxLater(n*.07+.05,()=>{digMound({x:q.x,y:q.y+.08*m},[.9,1,1.1][st]*m,0,.9);digBurst({x:q.x,y:q.y+.06*m},q.h*[1.05,1.25,1.45][st],{life:.8,d});digChunks({x:q.x,y:q.y-.2*m},[8,11,14][st],m,[.1,.12,.14][st],q.y);
    if(st===2)digBurst(fxAt(q,d,.25,0,.2),q.h*.9,{delay:.12,life:.6,d:-d});rlbShake(true);res(true)}))}

/* ---------- Ren: her arena page (fire drawn in code, plus the fireball and the fire cut) ---------- */
fxLoad('ren',['ball','slash']);
// three painted flame tongues: deep red outside, orange, then a cream heart
const REN_FLAME=[0,1,2].map(k=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),F=(s,c,dy)=>{x.fillStyle=c;x.beginPath();const w=40*s,h=108*s,b=122-dy,l=k*13-13;x.moveTo(64,b);x.bezierCurveTo(64-w*1.35,b,64-w*1.15,b-h*.45,64-w*.35+l*.3,b-h*.62);x.quadraticCurveTo(64-w*.1+l,b-h*.8,64+l*1.5,b-h);x.quadraticCurveTo(64+w*.25+l*.5,b-h*.72,64+w*.55,b-h*.56);x.bezierCurveTo(64+w*1.3,b-h*.32,64+w*1.15,b,64,b);x.fill()};
  F(1,'#c33a1a',0);F(.76,'#f0762a',4);F(.52,'#ffbf52',7);F(.3,'#fff2cf',9);return cv});
function renFlame(p,size,life=.5,rise=0,delay=0,floor){const im=rlRand(REN_FLAME),ph=vR(0,9),flip=Math.random()<.5;fxAdd(life,delay,(c,u,dt,t)=>{const e=Math.sin(Math.PI*Math.min(1,u*.92+.08)),f=1+.13*Math.sin(t*31+ph);
  fxPic(c,im,p.x,p.y-rise*t,size*1.25*e*f,{ay:.94,wide:.64*(2-f)/f,flip,r:.1*Math.sin(t*13+ph),a:Math.min(1,(1-u)*2.2)*.95})},null,floor)}
const renEmbers=(p,n,m,speed=2.3)=>fxSparks('ember',p,n,m,{speed,life:.75,size:.06,g:-.4,up:1});
function renBurst(p,m,big){fxGlow('fire',p,(big?2:1.2)*m,.22);renEmbers(p,big?26:14,m,big?3:2.2);const n=big?11:6;for(let i=0;i<n;i++){const a=i/n*6.283+vR(-.25,.25),r=(big?.3:.17)*m;renFlame({x:p.x+Math.cos(a)*r,y:p.y-Math.sin(a)*r*.6+.1*m},(big?.5:.34)*m,vR(.4,.65),.8*m)}}
// the target keeps burning for a moment
const renBurn=(q,dur)=>{for(let t=0;t<dur;t+=.07)fxLater(t,()=>{const a=vR(0,6.283);renFlame({x:q.x+Math.cos(a)*.26*q.m,y:q.y-vR(.15,.95)*q.m},.28*q.m,.5,.35*q.m)})};
// fire along the blade while it swings
function renTrail(uid,d,m,dur){const H=[];fxAdd(dur,0,(c,u,dt,t)=>{const p=fxHand(uid,d);if(p)H.unshift([p,t]);while(H.length&&t-H[H.length-1][1]>.18)H.pop();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=1;i<H.length;i++){const k=1-(t-H[i][1])/.18;c.globalAlpha=k;c.strokeStyle=k>.6?'#ffc060':'#ff6a1a';c.lineWidth=.16*m*k;c.beginPath();c.moveTo(H[i-1][0].x,H[i-1][0].y);c.lineTo(H[i][0].x,H[i][0].y);c.stroke()}
  if(p&&Math.random()<.4)renFlame({x:p.x,y:p.y+.08*m},.17*m,.3,.3*m)})}
// Ember Slash: she runs in with fire on the blade, cuts, and leaves the target burning
async function renSlash(u,e,st,after){const s=fxSpot(u.uid);if(s)renTrail(u.uid,fxDir(u),s.m,1.2);const R=await fxRunIn(u,e.t[0],0,{reach:.98,lead:.27,early:.18,back:'back',after:.45});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.24,.72);
  renBurst(p,m,false);const h=[1.1,1.2,1.35][st]*m*.94;fxAdd(.32,0,(c,u)=>fxPic(c,'ren-slash',p.x+d*.02*m,p.y-.08*m,h*(.75+u*.4),{d,r:1.35,a:1-u*u}));rlbShake(false);
  if(fxAfter(after,q.uid,'burn'))fxLater(.12,()=>renBurn(q,1.5));R.home();await rlbDelay(90);return true}
// Foxfire Bolt: fire gathers on the blade and flies at the target; it blows up a burning one
async function renBolt(u,e,st,after){const q=fxSpot(e.t[0]),s=fxSpot(u.uid),d=fxDir(u),lead=.75;if(!q||!s)return false;RlFig3d.move(u.uid,1,lead);
  for(let t=0;t<lead-.05;t+=.045)fxLater(t,()=>{const p=fxHand(u.uid,d);if(!p)return;const a=vR(0,6.283),r=.5*(1-t/.85)*s.m;fxGlow('ember',{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r},.16*s.m,.25);renFlame({x:p.x+vR(-.1,.1)*s.m,y:p.y+.1*s.m},(.12+.24*t/.72)*s.m,.26,.25*s.m)});
  await rlbDelay(lead*1000);const a=fxHand(u.uid,d);if(!a)return true;const m=q.m,b=fxAt(q,d,-.2,.8),hot=after.some(x=>x.k==='det'),H=[.8,.9,1.05][st]*.62*m;fxGlow('fire',a,1.1*m,.18);renEmbers(a,10,m,2);
  return new Promise(res=>{let k=0;fxShot('ren-ball',a,b,H,{time:.38,ax:.75,trail:(p,dt)=>{k+=dt;while(k>.03){k-=.03;renFlame({x:p.x-d*vR(.1,.4)*m,y:p.y+vR(-.05,.2)*m},vR(.16,.32)*m,.32,.35*m);fxSparks('ember',{x:p.x-d*.2*m,y:p.y},1,m,{speed:.6,life:.55,size:.05,g:-.4})}},
    onHit:()=>{renBurst(b,m,hot);if(hot)fxRing(q,1.7,.45,'#ff8a3a',m);rlbShake(hot);res(true)}})})}
// Flame Ward: she spins a ring of fire, and a dome of heat closes over each ally with flames around their feet
async function renWard(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.8,dur=2.1;if(!T.length)return false;const s=fxSpot(u.uid);RlFig3d.move(u.uid,2,lead);
  for(let t=.35;t<lead+.1;t+=.03)fxLater(t,()=>{const a=(t-.35)*13;renFlame({x:s.x+d*Math.cos(a)*.95*s.m,y:s.y+Math.sin(a)*.95*s.m*FX_FLAT},.46*s.m,.6,0,0,Math.sin(a)<0)});renTrail(u.uid,d,s.m,lead+.15);
  await rlbDelay(lead*1000);rlbShake(false);
  T.forEach((q,i)=>{const m=q.m,D=i*.1,w=.8*m,h=1.5*m;fxRing(q,1.7,.55,'#ff9a45',m,D);fxLater(D,()=>{fxGlow('fire',{x:q.x,y:q.y-.4*m},1.7*m,.3);renEmbers({x:q.x,y:q.y-.1*m},12,m,2.6)});
    for(let t=0;t<dur-.4;t+=.06)fxLater(D+t,()=>{const a=vR(0,6.283);renFlame({x:q.x+Math.cos(a)*w,y:q.y+Math.sin(a)*w*FX_FLAT},vR(.3,.52)*m*(1+st*.1),.6,0,0,Math.sin(a)<0)});
    fxAdd(dur,D,(c,k,dt,t)=>{const f=Math.min(1,t*5,(dur-t)*3),g=c.createRadialGradient(q.x,q.y-h*.42,w*.35,q.x,q.y-h*.42,h*.62);g.addColorStop(0,'rgba(255,120,40,0)');g.addColorStop(.75,'rgba(255,130,45,.16)');g.addColorStop(1,'rgba(255,190,90,.6)');
      c.globalCompositeOperation='lighter';c.globalAlpha=f*(.85+.15*Math.sin(t*7));c.fillStyle=g;c.beginPath();c.ellipse(q.x,q.y,w,w*FX_FLAT,0,0,Math.PI);c.ellipse(q.x,q.y,w,h,0,Math.PI,6.283);c.fill();c.strokeStyle='rgba(255,205,120,.7)';c.lineWidth=Math.max(1.5,.02*m);c.stroke()})});
  await rlbDelay(550);return true}

/* ---------- Chime: his arena page (sound rings, porcelain shards, floor rings) ---------- */
// a flying ring of sound: seen from the side it is narrow, and it grows as it goes
const chimeWave=(a,b,time,r0,r1,delay,end)=>fxAdd(time,delay,(c,u)=>{const p=fxMix(a,b,u),r=r0+(r1-r0)*u;c.globalAlpha=.95*(1-u*.5);for(const[w,col]of[[.3,'#2f8f90'],[.18,'#7fe0d6'],[.07,'#f2fffd']]){c.strokeStyle=col;c.lineWidth=Math.max(1,r*w);c.beginPath();c.ellipse(p.x,p.y,r*.36,r,Math.atan2(b.y-a.y,b.x-a.x),0,6.283);c.stroke()}},end);
// a piece of porcelain, some of them teal glass
const chimePiece=(c,x,y,s,r,teal)=>{c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.moveTo(-s*.75,s*.5);c.lineTo(0,-s);c.lineTo(s*.8,s*.35);c.closePath();c.fillStyle=teal?'#3C8D8C':'#F1EADD';c.fill();c.beginPath();c.moveTo(0,-s);c.lineTo(s*.8,s*.35);c.lineTo(s*.1,s*.1);c.closePath();c.fillStyle=teal?'#66bdb8':'#C9BFAE';c.fill();c.lineWidth=Math.max(1,s*.12);c.strokeStyle='rgba(60,45,40,.55)';c.beginPath();c.moveTo(-s*.75,s*.5);c.lineTo(0,-s);c.lineTo(s*.8,s*.35);c.closePath();c.stroke();c.restore()};
const chimeBits=(p,n,m,speed,floor)=>{for(let i=0;i<n;i++){let x=p.x,y=p.y,r=vR(0,6),vx=vR(-1,1)*speed*m,vy=-vR(.4,1.2)*speed*m;const s=vR(.07,.12)*m,sp=vR(-14,14),teal=Math.random()<.3;fxAdd(1,0,(c,u,dt)=>{vy+=6*m*dt;x+=vx*dt;y+=vy*dt;if(y>floor&&vy>0){y=floor;vx*=.4;vy*=-.3}r+=sp*dt*(1-u);c.globalAlpha=u<.75?1:(1-u)/.25;chimePiece(c,x,y,s,r,teal)})}};
const chimeHit=(p,m,big,floor)=>{fxGlow('teal',p,(big?1.7:1)*m,.24);fxSparks('teal',p,big?16:8,m,{speed:big?3:2.2,life:.6});chimeBits(p,big?7:4,m,big?1.6:1.2,floor);rlbShake(false)};
// where the bell is: a little above his fist
const chimeBell=(uid,d,m)=>{const p=fxHand(uid,d);return p&&{x:p.x,y:p.y-.12*m}};
// Soundwave: three rings of sound roll from the bell into the target
async function chimeSound(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.95;if(!q)return false;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const m=q.m,p=chimeBell(u.uid,d,m);if(!p)return true;const b=fxAt(q,d,0,.8),K=[1,1.15,1.3][st];fxGlow('teal',p,1.1*m,.22);
  return new Promise(res=>{for(let j=0;j<3;j++)chimeWave(p,b,.48,.1*m,(.6-j*.08)*K*m,j*.1,j?null:()=>{chimeHit(b,m,true,q.y);res(true)})})}
// Ringing Shards: two shakes of the bell fling porcelain shards that burst on the target
async function chimeShards(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.85;if(!q)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);const m=q.m,n=[3,4,5][st];
  const shake=last=>new Promise(res=>{const p=chimeBell(u.uid,d,m);if(!p)return res();fxGlow('teal',p,.9*m,.2);chimeBits(p,2,m,1,p.y+m);
    for(let i=0;i<n;i++){const b=fxAt(q,d,vR(-.14,.14),vR(.55,1.05)),s=vR(.12,.17)*m,sp=vR(-16,16),teal=i%4===3,arc=vR(.2,.5)*m;let r=vR(0,6);
      fxAdd(.42,i*.045,(c,k,dt)=>{r+=sp*dt;const o=fxMix(p,b,k),y=o.y-Math.sin(k*Math.PI)*arc;c.save();c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.teal,o.x,y,s*4,{a:.55});c.restore();chimePiece(c,o.x,y,s,r,teal)},()=>{chimeHit(b,m*.8,false,q.y);if(i===n-1)res()})}});
  shake();await rlbDelay(300);await shake(true);return true}
// Resonance Burst: a shockwave of sound runs out over the whole floor and rings through every enemy
async function chimeBurst(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=1.2;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  const a=fxSpot(u.uid);if(!a)return true;const m=a.m,p=chimeBell(u.uid,d,m),K=[1,1.15,1.3][st];fxGlow('teal',p,1.8*m,.28);fxGlow('teal',{x:a.x,y:a.y-.7*m},1.6*m,.38);rlbShake(true);
  [[5,.7,'#3C8D8C'],[3.6,.9,'#D9BE7C'],[2.4,1.1,'#F4EDE0']].forEach(([r,l,c])=>fxRing(a,r*K,l,c,m));
  for(let j=0;j<3;j++)fxAdd(.6,j*.12,(c,u)=>{const r=(.2+(2.6+j*.4)*K*u)*m,y=a.y-(.6+j*.15)*m;c.globalAlpha=.8*(1-u*.8);for(const[w,col]of[[.16,'#3C8D8C'],[.06,'#c9fffa']]){c.strokeStyle=col;c.lineWidth=Math.max(1,w*m*(1-u*.6));c.beginPath();c.ellipse(a.x,y,r,r*FX_FLAT,0,0,6.283);c.stroke()}});
  chimeBits({x:a.x,y:a.y-.7*m},10,m,1.8,a.y);
  return new Promise(res=>T.forEach(q=>fxLater(Math.min(.6,Math.hypot(q.x-a.x,q.y-a.y)/m/8),()=>{chimeHit({x:q.x,y:q.y-.8*q.m},q.m,st>0,q.y);res(true)})))}

/* ---------- Brontos: his arena page (lightning drawn in code) ---------- */
function boltPath(a,b,jag){const n=Math.max(5,Math.round(Math.hypot(b.x-a.x,b.y-a.y)/22)),L=Math.hypot(b.x-a.x,b.y-a.y),P=[a];for(let i=1;i<n;i++){const p=fxMix(a,b,i/n),k=Math.sin(i/n*Math.PI)*.5+.5;P.push({x:p.x+vR(-.5,.5)*jag*L*.5*k,y:p.y+vR(-.5,.5)*jag*L*.5*k})}P.push(b);return P}
// a crackling bolt between two places; w: how thick, in pixels
function brBolt(a,b,life,jag,w,delay=0){let P=null,k=0;fxAdd(life,delay,(c,u,dt)=>{k-=dt;if(!P||k<=0){P=boltPath(a,b,jag);k=.05}c.lineJoin='round';const f=(1-u)*vR(.7,1);
  for(const[s,col,al]of[[4.2,'#2557a3',.45],[2.1,'#55c8f0',.9],[.8,'#ffffff',1]]){c.globalAlpha=f*al;c.strokeStyle=col;c.lineWidth=Math.max(1,w*s);c.beginPath();P.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()}})}
const brHit=(p,m,big)=>{fxGlow('volt',p,(big?1.9:1.1)*m,.24);fxSparks('volt',p,big?20:10,m,{speed:big?3.6:2.6,life:.6,size:.08});for(let i=0;i<(big?4:2);i++)brBolt(p,{x:p.x+vR(-.45,.45)*m,y:p.y-vR(-.15,.45)*m},.2,.5,.012*m);rlbShake(big)};
const brSmoke=(p,n,m,s)=>{for(let i=0;i<n;i++){const x=p.x+vR(-.35,.35)*m,vx=vR(-.3,.3)*m,v=vR(.15,.4)*m;fxAdd(vR(.7,1.2),0,(c,u,dt,t)=>fxPic(c,FX_DOT.smoke,x+vx*t,p.y-v*t,s*m*(.4+u*1.2),{a:.6*(1-u)}))}};
const brChest=q=>({x:q.x,y:q.y-.85*q.m,q});
// Lightning Cleave: he runs in with the hammer up and brings it down; lightning jumps into the target and on through the line
async function brCleave(u,e,st,after){const R=await fxRunIn(u,e.t[0],0,{reach:1.12,lead:.85,early:.45,after:.55});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.15,1.3][st],g=fxAt(q,d,-.4,0),p=fxHand(u.uid,d)||g,b=brChest(q);
  fxRing(g,1.6*K,.45,'#9fe6ff',m);brSmoke(g,5,m,.45);fxSparks('volt',g,16,m,{speed:3.2,life:.6,size:.08});brBolt({x:p.x,y:p.y-.5*m},b,.32,.35,.03*m*K);brHit(b,m,true);
  fxOthers(e,after).forEach(o=>fxLater(.2,()=>{const t=brChest(o);brBolt(b,t,.3,.3,.022*m*K);brHit(t,o.m*.9,false)}));R.home();await rlbDelay(120);return true}
// Chain-Bolt Volley: bolts leave the hammer and bounce from enemy to enemy
async function brVolley(u,e,st){const T=[...new Set(e.t)].map(fxSpot).filter(Boolean),d=fxDir(u),lead=.7;if(!T.length)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);const K=[1,1.15,1.3][st];
  const fly=(a,b,time)=>new Promise(res=>{let last=a,k=0;const m=T[0].m;fxAdd(time,0,(c,u,dt)=>{const p=fxMix(a,b,u);p.y-=Math.sin(u*Math.PI)*.12*m;k+=dt;if(k>.03||u>=1){k=0;brBolt(last,p,.14,.45,.02*m*K);last=p}c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.volt,p.x,p.y,.55*m*K,{})},()=>{brHit(b,m,false);res()})});
  let first;const hit=new Promise(r=>{first=r});
  const bolt=async i=>{let a=fxHand(u.uid,d);if(!a)return first();fxGlow('volt',a,.9*T[0].m,.2);for(let j=0;j<Math.min(3,T.length);j++){const b=brChest(T[(i+j)%T.length]);await fly(a,b,j?.16:.22);a=b;first()}};
  bolt(0);fxLater(.36,()=>bolt(1));fxLater(.72,()=>bolt(2));await hit;await rlbDelay(420);return true}
// Tempest Drive: he leaps in and slams the ground; lightning runs over the floor and strikes the target from the sky
async function brTempest(u,e,st,after){const R=await fxRunIn(u,e.t[0],2,{reach:1.12,lead:.95,early:.5,after:.6});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.15,1.3][st],g=fxAt(q,d,-.5,0,.1);
  fxGlow('volt',{x:g.x,y:g.y-.4*m},2.2*m,.28);fxRing(g,4*K,.7,'#9fe6ff',m);fxRing(g,2.9*K,.9,'#3b78cf',m);brSmoke(g,10,m,.6);fxSparks('volt',g,26,m,{speed:4,life:.7,size:.09});rlbShake(true);
  for(let j=0;j<8;j++){const a=j/8*6.283;brBolt({x:g.x,y:g.y-.08*m},{x:g.x+Math.cos(a)*1.6*K*m,y:g.y+Math.sin(a)*1.6*K*m*FX_FLAT},.34,.4,.018*m)}
  return new Promise(res=>[q,...fxOthers(e,after)].forEach((o,i)=>fxLater(.18+i*.07,()=>{const top={x:o.x+vR(-.3,.3)*m,y:-20};brBolt(top,o,.4,.16,.05*m*K);brBolt(top,o,.34,.24,.025*m*K);fxGlow('volt',o,2*m,.3);fxRing(o,1.2,.5,'#9fe6ff',o.m);brHit(brChest(o),o.m,true);if(!i){R.home();res(true)}})))}

/* ---------- Wick: his arena page (wax and candle fire drawn in code) ---------- */
// a drop of wax: cream, darker underneath
const WAX_DROP=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(26,22,4,32,32,30);g.addColorStop(0,'#fff6dd');g.addColorStop(.55,'#f3dfb2');g.addColorStop(1,'#c99a5c');x.fillStyle=g;x.beginPath();x.arc(32,32,30,0,6.3);x.fill();return c})();
const wickSplat=(p,n,m,floor,v=1)=>fxBits([WAX_DROP],p,n,m,{out:[.4*v,1.6*v],up:[.6*v,2.2*v],size:[.05,.12],life:[.6,1.1],spin:0,floor,g:7});
const wickFire=(uid,d)=>fxHand(uid,d,'fire');
// wax over the target: a thick sheet whose drips keep running, and a puddle at the feet
function wickCoat(q,life,K){const m=q.m*K,n=6,D=Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)/((n-1)/2);return{x:x*.25,w:vR(.026,.044),l:(i%2?vR(.08,.16):vR(.2,.34))*(1-.35*x*x),v:vR(1.4,3)}}),y=q.y-.74*q.m;
  fxAdd(life,0,(c,u,dt,t)=>{const k=1-Math.exp(-t*4),a=u<.8?1:(1-u)/.2;c.globalAlpha=a*.95;c.fillStyle='#c99a5c';c.beginPath();c.ellipse(q.x,q.y+.02*m,.46*m*k,.46*m*k*FX_FLAT,0,0,6.283);c.fill();c.fillStyle='#f3dfb2';c.beginPath();c.ellipse(q.x,q.y,.44*m*k,.42*m*k*FX_FLAT,0,0,6.283);c.fill()},null,true);
  // one outline: a rounded cap over the shoulders, then drips of different lengths with gaps between them
  const shape=(c,s,t,o)=>{const W=.29*m*s;c.beginPath();c.ellipse(q.x,y+o,W+o*.4,.13*m*s,0,0,6.283);c.fill();for(const e of D){c.beginPath();const l=e.l*m*(1-Math.exp(-t*e.v))*s,x=q.x+e.x*m*s,w=e.w*m*s,b=y+.06*m+l+o;c.moveTo(x-w*1.7,y);c.quadraticCurveTo(x-w*.8,y+.1*m*s,x-w*.8,b);c.arc(x,b,w*.8,Math.PI,0,true);c.quadraticCurveTo(x+w*.8,y+.1*m*s,x+w*1.7,y);c.closePath();c.fill()}};
  fxAdd(life,0,(c,u,dt,t)=>{const s=Math.min(1,t*9);c.globalAlpha=u<.8?1:(1-u)/.2;c.fillStyle='#bf8f52';shape(c,s,t,.02*m);c.fillStyle='#f3dfb2';shape(c,s,t,0);
    c.globalAlpha*=.75;c.fillStyle='#fffaea';c.beginPath();c.ellipse(q.x-.08*m,y-.06*m,.12*m*s,.025*m*s,-.15,0,6.283);c.fill()})}
// Wax Glob: he slings a lump of hot wax off his snuffer; it wraps the target and keeps dripping
async function wickGlob(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.6;if(!q)return false;const m=q.m,K=[1,1.12,1.25][st];RlFig3d.move(u.uid,0,lead);
  for(let t=.2;t<lead;t+=.1)fxLater(t,()=>{const p=fxHand(u.uid,d);if(p)fxBit(WAX_DROP,p,vR(.04,.07)*m,{vy:0,g:6,m,life:.7})});
  await rlbDelay(lead*1000);const a=fxHand(u.uid,d);if(!a)return true;const b=fxAt(q,d,-.2,.95),via={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-.8*m},z=.36*m*K;let k=0;wickSplat(a,5,m,q.y,.7);
  const L=Array.from({length:6},(_,i)=>({a:i*1.25,r:i?.2:0,s:i?vR(.5,.72):.9}));
  return new Promise(res=>fxAdd(.44,0,(c,f,dt)=>{const p=fxMix(fxMix(a,via,f),fxMix(via,b,f),f),s=z*(.65+.35*Math.min(1,f*3)),w=1+.3*Math.sin(f*Math.PI);
    for(const l of L)fxPic(c,WAX_DROP,p.x+Math.cos(l.a+f*5)*l.r*s*w,p.y+Math.sin(l.a+f*5)*l.r*s/w,s*l.s);k+=dt;if(k>.05){k=0;fxBit(WAX_DROP,p,.06*m,{vy:0,g:6,m,life:.6})}},()=>{
    wickSplat(b,16,m,q.y+.05*m);wickCoat(q,2.1,K);rlbShake(false);res(true)}))}
// Ember Spit: his flame swells, then three nods of his head throw three embers off the wick (never from his face: he has no mouth)
async function wickSpit(u,e,st,after){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.75;if(!q)return false;const m=q.m,K=[1,1.12,1.25][st];RlFig3d.move(u.uid,1,lead);
  // melting wax: a slowed target burns twice
  const hot=after.filter(x=>x.k==='fx'&&x.f==='burn'&&x.u===q.uid).length>1;
  for(let t=.05;t<lead-.15;t+=.05)fxLater(t,()=>{const p=wickFire(u.uid,d);if(!p)return;const a=vR(0,6.283),r=.36*m,x=Math.cos(a)*r,y=Math.sin(a)*r;fxAdd(.26,0,(c,f)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.ember,p.x+x*(1-f),p.y+y*(1-f),.1*m)})});
  await rlbDelay(lead*1000);
  return new Promise(res=>[0,1,2].forEach(i=>fxLater(i*.17,()=>{const a=wickFire(u.uid,d);if(!a)return res(true);const b=fxAt(q,d,-.2,[1.02,.75,.9][i]),an=Math.atan2(b.y-a.y,b.x-a.x);fxGlow('fire',a,.75*m,.14);renEmbers(a,5,m,1.6);let k=0;
    fxAdd(.25,0,(c,f,dt)=>{const p=fxMix(a,b,f);k+=dt;while(k>.02){k-=.02;renFlame({x:p.x-d*vR(0,.12)*m,y:p.y+vR(-.02,.1)*m},.15*m*K,.24,.1*m)}fxPic(c,REN_FLAME[i],p.x,p.y,.42*m*K,{r:an-Math.PI/2,ay:.72});c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.fire,p.x,p.y,.36*m*K)},()=>{
      const big=i===2&&hot;renBurst(b,m*.85,big);rlbShake(big);if(i<2)return;if(big){wickSplat(b,14,m,q.y+.05*m,1.1);fxRing(q,1.6,.45,'#ff8a3a',m)}if(fxAfter(after,q.uid,'burn'))renBurn(q,1.5);res(true)})})))}
// Flame Flick: he whips his head round; a wall of fire rolls off his flame and over every enemy
async function wickFlick(u,e,st,after){const T=e.t.map(fxSpot).filter(Boolean).sort((a,b)=>a.y-b.y),s=fxSpot(u.uid),d=fxDir(u),lead=.8;if(!T.length||!s)return false;const m=s.m,K=[1,1.12,1.25][st];RlFig3d.move(u.uid,2,lead);
  // fire trails behind the flame while it whips
  fxLater(lead-.14,()=>fxAdd(.42,0,()=>{const p=wickFire(u.uid,d);if(p)for(let i=0;i<2;i++)renFlame({x:p.x+vR(-.05,.05)*m,y:p.y+vR(0,.12)*m},vR(.26,.36)*m,.26,.3*m)}));
  await rlbDelay(lead*1000);const a=wickFire(u.uid,d);if(a){fxGlow('fire',a,1.4*m,.22);renEmbers(a,10,m,2.2)}rlbShake(false);
  const o=fxAt(s,d,.45,0),n=T.length,dur=.55,line=v=>{if(n===1)return{x:T[0].x,y:T[0].y+(v-.5)*.5*m};const i=Math.min(n-2,Math.floor(v*(n-1)));return fxMix(T[i],T[i+1],v*(n-1)-i)};let k=0;
  fxAdd(dur,0,(c,f,dt)=>{k+=dt;while(k>.012){k-=.012;const p=fxMix(o,line(vR(0,1)),f);renFlame({x:p.x+vR(-.12,.12)*m,y:p.y+.05*m},(.34+.3*f)*vR(.8,1.25)*m*K,.42,.25*m);if(Math.random()<.2)renEmbers({x:p.x,y:p.y-.3*m},1,m,1)}});
  return new Promise(res=>fxLater(dur*.9,()=>{T.forEach((q,i)=>fxLater(i*.05,()=>{renBurst({x:q.x,y:q.y-.7*q.m},q.m,st===2);if(fxAfter(after,q.uid,'burn'))renBurn(q,1.5)}));rlbShake(true);res(true)}))}

/* ---------- the treant ---------- */
// leaves shaken out of him
const treLeaves=(p,n,m,up=1)=>{for(let i=0;i<n;i++)vfxP({x:p.x+vR(-.4,.4)*m,y:p.y-vR(0,.5)*m,vx:vR(-1.6,1.6)*m,vy:-vR(.4,2.2)*up*m,ay:3*m,drag:.96,life:vR(.7,1.4),s:vR(4,8),c:rlRand(['#3f6b2a','#5d8a34','#2c4d1e','#7a5a34']),shape:'leaf',vr:7,glow:false})};
// split earth, without the glow of Crag's cracks
const treCrack=(p,size,life,delay=0)=>fxFlat(fxTint('crag-crack','#7d8a6a')||'crag-crack',p,size*.35,size,{life,delay,grow:.08/life,fade:.6,r:vR(0,6.3)});
// Branch Swat: he lumbers in, clubs the target sideways and tears back across it with the same hand
async function treSwat(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:.95,lead:.6,early:.1,after:1.15});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,0,.65);
  const blow=v=>{fxCloud('crag-dust',{x:p.x,y:p.y+.15*m},.75*m,{life:.45,a:.8});treLeaves(p,10,m,v);rlbShake(false)};blow(1);fxLater(.33,()=>blow(.7));
  R.home();await rlbDelay(110);return true}
// Timber: he runs up to the front of the team, teeters like a cut tree and topples flat between them. Whoever stands beside his
// trunk is thrown aside; the ground breaks under everyone else. Then he shoves himself up and goes home.
async function treTimber(u,e){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),spr=unit&&unit.querySelector('.rlb-spr'),a=fxSpot(uid),T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u);if(!spr||!a||!T.length)return false;
  const shadow=unit.querySelector('.rlb-shadow'),ring=unit.querySelector('.rlb-ring'),sp=vSp(),L=a.h,m=a.m;
  // the two who stand furthest forward: he falls between them, or right onto a lone one
  const[f,g]=[...T].sort((b,q)=>d*(b.x-q.x)),x=(g?(f.x+g.x)/2:f.x)-d*L*.58,y=g?(f.y+g.y)/2+L*.03:f.y+L*.06,dx=x-a.x,dy=y-a.y,time=Math.max(.45,Math.min(.85,Math.hypot(dx,dy)/a.h/3.4));
  const go=(on,s,ease)=>{for(const n of[spr,shadow]){n.style.transition=`transform ${s/sp}s ${ease}`;n.style.transform=on?`translate(${dx}px,${dy}px)`:'translate(0px,0px)'}};
  // he passes in front of those who stand further back, and behind those who stand nearer
  const box=unit.parentNode.getBoundingClientRect(),st=document.getElementById('rlb-stage').getBoundingClientRect();
  ring.style.visibility='hidden';unit.style.zIndex=Math.round((y+st.top-box.top)/box.height*100);void spr.offsetWidth;F.loop(uid,'run');go(true,time,'linear');await rlbDelay(time*1000);
  // the player left, or the battle was drawn again: nothing more to show
  const gone=()=>!unit.isConnected&&(F.idle(uid),true);if(gone())return true;
  const lead=1.15;F.move(uid,1,lead);fxLater(.5,()=>treLeaves({x,y:y-L*1.2},8,m*.7,.3));await rlbDelay(lead*1000);if(gone())return true;
  // the ground breaks along the whole trunk
  for(let i=0;i<4;i++){const p={x:x+d*L*(.2+i*.3),y:y+vR(-.02,.03)*L};treCrack(p,[1,1.5,1.8,1.4][i]*m,2.3,i*.02);fxCloud('crag-dust',{x:p.x,y:p.y+.12*L},[.45,.6,.65,.75][i]*m,{life:.55,delay:i*.02,a:.55})}
  cragRocks({x:x+d*L*.8,y},14,m);treLeaves({x:x+d*L*.8,y},26,m);fxRing({x:x+d*L*.7,y},3,.7,'#c9b48a',m);rlbShake(true);
  for(const q of T){const at=d*(q.x-x);
    if(at>0&&at<L*1.3&&Math.abs(q.y-y)<L*.62)treThrow(q,d*L*(.28+.2*(1-at/L/1.3)),(q.y<y?-.1:.1)*L,sp);
    else{treCrack(q,q.m,1.5,.08);fxCloud('crag-dust',q,.6*q.m,{life:.6,delay:.08,a:.8});cragRocks(q,4,q.m,{size:[.08,.15]})}}
  const home=(async()=>{await rlbDelay(1750);if(!F.down(uid)){F.turn(uid,true);F.loop(uid,'run');go(false,time*.9,'linear');await rlbDelay(time*900+20)}
    if(!F.down(uid)){F.turn(uid,false);F.idle(uid,.2);for(const n of[spr,shadow])n.style.transition=n.style.transform='';ring.style.visibility='';unit.style.zIndex=''}})();
  rlArenaAway[uid]=home.then(()=>{delete rlArenaAway[uid]});await rlbDelay(110);return true}
// thrown off his feet by (dx, dy), then back to his place at a run. If the blow defeats him he stays where he lands
function treThrow(q,dx,dy,sp){const F=RlFig3d,el=document.getElementById('rlu-'+q.uid);if(!el)return;const up=q.h*.2,N=['.rlb-spr','.rlb-shadow','.rlb-ring'].map(s=>el.querySelector(s)),run=[];
  F.knock(q.uid);N.forEach((n,i)=>run.push(n.animate([{translate:'0px 0px'},{translate:`${dx*.55}px ${dy*.55-(i?0:up)}px`,offset:.45,easing:'ease-in'},{translate:`${dx}px ${dy}px`}],{duration:430/sp,easing:'ease-out',fill:'forwards'})));
  fxLater(.42,()=>fxCloud('crag-dust',{x:q.x+dx,y:q.y+dy},.55*q.m,{life:.5,a:.8}));
  return rlArenaAway[q.uid]=(async()=>{await rlbDelay(1300);
    if(!F.down(q.uid)){F.loop(q.uid,'run');N.forEach(n=>run.push(n.animate([{translate:`${dx}px ${dy}px`},{translate:'0px 0px'}],{duration:420/sp,fill:'forwards'})));await rlbDelay(430);F.idle(q.uid,.2)}
    else fxLater(1.8,()=>run.forEach(r=>r.cancel()));   // he has faded; if someone revives him, he is on his own spot
    if(!F.down(q.uid))run.forEach(r=>r.cancel());delete rlArenaAway[q.uid]})()}

const RL_ARENA={fox:[renSlash,renBolt,renWard],turtle:[kaiThrust,kaiWave,kaiCurrent],ram:[cragSeismic,cragCrystal,cragBulwark],moth:[nyxDash,nyxVolley,nyxNightfall],tree:[fernSnare,fernSeeds,fernBloom],
  ice:[arloCleave,arloLances,arloWard],mole:[digJab,digToss,digBurrow],bell:[chimeSound,chimeShards,chimeBurst],thun:[brCleave,brVolley,brTempest],wick:[wickGlob,wickSpit,wickFlick],
  'm:treant':[treSwat,treTimber]};
const rlArenaBack={};   // uid -> when she is back on her own spot
const rlArenaAway={};   // the same for fighters that others have to wait for, too
// play a skill the way the champion's arena does. Returns false when the battle should play its usual version.
async function rlArenaSkill(u,e,after){const S=RL_ARENA[u.kind==='hero'?u.id:'m:'+u.id];
  // someone who was knocked away, or lies among the team, is back on his feet before the next blow
  for(const id of new Set([u.uid,...e.t]))if(rlArenaAway[id])await Promise.race([rlArenaAway[id],rlbDelay(5000)]);
  if(!S||!S[e.s]||STILL||!window.RlFig3d||!e.t.length)return false;
  if(rlArenaBack[u.uid]){await rlArenaBack[u.uid];delete rlArenaBack[u.uid]}
  if(!rlUI().b||!RlFig3d.has(u.uid))return false;
  const next=after.findIndex(x=>x.k==='act');
  // an effect that fails must never hold up a battle
  const r=await Promise.race([S[e.s](u,e,crStage(u.lv||crLv(u.id)),next<0?after:after.slice(0,next)),rlbDelay(9000)]);
  if(r===false)return false;
  if(e.t.every(t=>{const x=document.getElementById('rlu-'+t);return x&&x.classList.contains('e')===!!u.side}))e.t.forEach(t=>{const x=document.getElementById('rlu-'+t);x.classList.add('blessed');setTimeout(()=>x.classList.remove('blessed'),650)});
  return true}
(function(){const st=document.createElement('style');st.textContent=`
.rlb-floorfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.rlb-night{position:absolute;inset:-5%;background:#0a0618;opacity:0;pointer-events:none}`;document.head.appendChild(st)})();
