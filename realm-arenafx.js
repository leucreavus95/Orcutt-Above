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
   Arena pages measure in metres (a champion is about 1.3 m tall) with x toward the enemy, y up and z to the side (his right).
   fxAt turns such a place, seen from a fighter's feet, into a spot on the screen, along the way the current attack runs (bhAim in
   realm-view.js); q.m is how many pixels a metre is there. */
const FX_IMG={},fxLoad=(who,list)=>list.forEach(n=>{FX_IMG[who+'-'+n]='art/fx-'+who+'-'+n+'.webp';artSoon(FX_IMG[who+'-'+n])});
const fxEase=u=>u*u*(3-2*u),fxBack=u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),FX_FLAT=.46;
const fxSpot=uid=>{const f=rlbPt(uid,'foot');return f&&{x:f.x,y:f.y,h:f.h,w:f.w,mid:f.y-f.h*.55,m:f.h/1.3,uid}};
const fxAt=(q,d,x,y,z)=>({x:q.x+d*x*q.m*BH_F[0]+(z||0)*q.m*BH_R[0],y:q.y+d*x*q.m*BH_F[1]-y*q.m+(z||0)*q.m*BH_R[1]});
const fxMix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});
// a picture h high. a: opacity, r: turn, d: -1 mirrors it with its turn, flip: mirrors only the picture, flat: squashed onto the floor,
// ax/ay: which part of it sits on (x, y), wide: stretched sideways, k: which frame of a moving 3D picture (realm-fx3.js), 0..1
function fxPic(c,n,x,y,h,{a=1,r=0,d=1,flip=false,flat=0,ax=.5,ay=.5,wide=1,k}={}){let im=n,F=null;if(typeof n==='string'){const b=FX3_AS[n]||n;if(FX3[b.split('#')[0]]){F=fx3Frame(b,k);im=F&&F.im}else im=artImg(FX_IMG[n])}if(!im||a<=0||h<=0)return;const w=h*wide*(F?F.w/F.h:(im.naturalWidth||im.width)/(im.naturalHeight||im.height));
  c.save();c.globalAlpha=Math.min(1,a);c.translate(x,y);if(flat)c.scale(1,flat);if(d<0)c.scale(-1,1);if(r)c.rotate(r);if(flip)c.scale(-1,1);F?c.drawImage(im,F.x,F.y,F.w,F.h,-w*ax,-h*ay,w,h):c.drawImage(im,-w*ax,-h*ay,w,h);c.restore()}
/* What an effect draws on a canvas of its own goes to the graphics card for every picture (realm-arena3d.js), and most of that canvas is empty.
   fxWatch notes which part is drawn on, as [x0, y0, x1, y1] in its points: c.fxBox. It follows the pen's place, turn and size by itself, since asking the canvas for them is slow. */
function fxWatch(c){const x=c.getContext('2d');if(c.fxBox)return x;const B=c.fxBox=[1e9,1e9,-1e9,-1e9],own={};let T=[1,0,0,1,0,0],S=[],P=[1e9,1e9,-1e9,-1e9];
  const to=(o,a,b)=>{const X=T[0]*a+T[2]*b+T[4],Y=T[1]*a+T[3]*b+T[5];if(X<o[0])o[0]=X;if(X>o[2])o[2]=X;if(Y<o[1])o[1]=Y;if(Y>o[3])o[3]=Y},rect=(o,a,b,w,h)=>{to(o,a,b);to(o,a+w,b);to(o,a,b+h);to(o,a+w,b+h)};
  const all=()=>{B[0]=B[1]=0;B[2]=c.width;B[3]=c.height},size=()=>Math.max(Math.hypot(T[0],T[1]),Math.hypot(T[2],T[3]));
  // add what was drawn, with room for a line's width and a blurred edge
  const put=(o,line)=>{if(o[2]<o[0])return;if(x.filter&&x.filter!=='none')return all();const e=(line?x.lineWidth*size()*(x.lineJoin==='miter'?x.miterLimit/2:.75):0)+(x.shadowBlur?x.shadowBlur*2+Math.abs(x.shadowOffsetX)+Math.abs(x.shadowOffsetY):0)+1;
    B[0]=Math.min(B[0],o[0]-e);B[1]=Math.min(B[1],o[1]-e);B[2]=Math.max(B[2],o[2]+e);B[3]=Math.max(B[3],o[3]+e)};
  const on=(n,f)=>{const o=own[n]=x[n];x[n]=function(...a){f(...a);return o.apply(x,a)}},mul=(a,b,c1,d,e,f)=>{const t=T;T=[t[0]*a+t[2]*b,t[1]*a+t[3]*b,t[0]*c1+t[2]*d,t[1]*c1+t[3]*d,t[0]*e+t[2]*f+t[4],t[1]*e+t[3]*f+t[5]]};
  on('save',()=>S.push(T));on('restore',()=>{if(S.length)T=S.pop()});on('translate',(a,b)=>mul(1,0,0,1,a,b));on('scale',(a,b)=>mul(a,0,0,b,0,0));on('rotate',a=>mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0));on('transform',mul);
  on('setTransform',(a,...b)=>{T=a&&typeof a==='object'?[a.a,a.b,a.c,a.d,a.e,a.f]:a===undefined?[1,0,0,1,0,0]:[a,...b]});on('resetTransform',()=>{T=[1,0,0,1,0,0]});
  on('beginPath',()=>{P=[1e9,1e9,-1e9,-1e9]});on('moveTo',(a,b)=>to(P,a,b));on('lineTo',(a,b)=>to(P,a,b));on('quadraticCurveTo',(a,b,d,e)=>{to(P,a,b);to(P,d,e)});on('bezierCurveTo',(a,b,d,e,f,g)=>{to(P,a,b);to(P,d,e);to(P,f,g)});on('arcTo',(a,b,d,e)=>{to(P,a,b);to(P,d,e)});
  on('arc',(a,b,r)=>rect(P,a-r,b-r,2*r,2*r));on('ellipse',(a,b,r,q)=>{const m=Math.max(r,q);rect(P,a-m,b-m,2*m,2*m)});on('rect',(a,b,w,h)=>rect(P,a,b,w,h));on('roundRect',(a,b,w,h)=>rect(P,a,b,w,h));
  on('fill',p=>p&&typeof p==='object'?all():put(P));on('stroke',p=>p?all():put(P,1));
  const box=(a,b,w,h,line)=>{const o=[1e9,1e9,-1e9,-1e9];rect(o,a,b,w,h);put(o,line)};
  on('fillRect',(a,b,w,h)=>box(a,b,w,h));on('strokeRect',(a,b,w,h)=>box(a,b,w,h,1));on('fillText',all);on('strokeText',all);on('putImageData',all);
  on('drawImage',(im,...a)=>a.length>4?box(...a.slice(4)):box(a[0],a[1],a.length>2?a[2]:im.width,a.length>2?a[3]:im.height));
  // wiped as a whole, or made anew by a change of size: nothing is on it
  const none=()=>{B[0]=B[1]=1e9;B[2]=B[3]=-1e9};on('clearRect',(a,b,w,h)=>{const o=[1e9,1e9,-1e9,-1e9];rect(o,a,b,w,h);if(o[0]<=0&&o[1]<=0&&o[2]>=c.width-1&&o[3]>=c.height-1)none()});
  c.fxNew=()=>{T=[1,0,0,1,0,0];S=[];none()};return x}
// the floor has its own canvas, behind the fighters, for cracks, rings and seals under their feet
let fxFloorCv=null;const fxFloorOn=new Set();
function fxFloor(){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return null;
  if(!fxFloorCv||fxFloorCv.parentNode!==cam){fxFloorCv=document.createElement('canvas');fxFloorCv.className='rlb-floorfx';bg.after(fxFloorCv)}
  const d=VFX.calm?VFX.fine:1,W=Math.round(VFX.W*d),H=Math.round(VFX.H*d);if(fxFloorCv.width!==W||fxFloorCv.height!==H){fxFloorCv.width=W;fxFloorCv.height=H;fxFloorCv.style.width=VFX.W+'px';fxFloorCv.style.height=VFX.H+'px';if(fxFloorCv.fxNew)fxFloorCv.fxNew()}const x=fxWatch(fxFloorCv);x.setTransform(d,0,0,d,0,0);return x}
// So has a blow from close by: when a champion stands between the viewer and his target, everything his attack draws lies behind him and
// over the target, never on his own back or head. It goes by itself: fxClose(unit, target, place) before he runs in, fxClose(null) when he goes home
let fxHitCv=null,fxNear=null;const fxHitOn=new Set();
function fxClose(unit,tgt,at){fxNear=unit&&!unit.classList.contains('e')?{z:(+getComputedStyle(document.getElementById('rlu-'+tgt)||unit).zIndex||60)+1,at}:null;if(fxNear)fxHitCv&&(fxHitCv.fxAt=at,fxHitCv.style.zIndex=fxNear.z)}
function fxHits(){const box=document.getElementById('rlb-units');if(!box)return null;let c=fxHitCv;
  if(!c||c.parentNode!==box){c=fxHitCv=document.createElement('canvas');c.className='rlb-hitfx';if(fxNear){c.fxAt=fxNear.at;c.style.zIndex=fxNear.z}box.append(c)}
  const d=vfxDpr(1.5),W=Math.round(VFX.W*d),H=Math.round(VFX.H*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;c.style.width=VFX.W+'px';c.style.height=VFX.H+'px';if(c.fxNew)c.fxNew()}
  const x=fxWatch(c);x.setTransform(d,0,0,d,0,0);return x}
// an effect that lives `life` seconds at 1x speed; draw(c, u, dt, t) gets its age from 0 to 1. floor: drawn behind the fighters
function fxAdd(life,delay,draw,end,floor){const sp=vSp(),own=floor?fxFloor:fxNear?fxHits:null,on=floor?fxFloorOn:fxHitOn;let t=-(delay||0);
  const it={step(dt,c){t+=dt*sp;if(t<0)return;const u=Math.min(1,t/life);const k=own?own():c;if(k){k.save();draw(k,u,dt*sp,t);k.restore()}if(u>=1){this.done=true;on.delete(it);if(end)end()}}};
  if(own){if(!on.size)VFX.items.unshift({step(){const f=own();if(f)f.clearRect(0,0,VFX.W,VFX.H);if(!on.size)this.done=true}});on.add(it)}
  VFX.items.push(it)}
const fxLater=(s,f)=>{const n=fxNear;fxNear=null;fxAdd(.001,s,()=>{},f);fxNear=n};
// is floor place p just past fighter q, seen from the viewer? Then what stands there is drawn behind him (floor:true)
const fxPast=(q,p)=>p.y<q.y-.1*q.h&&p.y>q.y-1.15*q.h&&Math.abs(p.x-q.x)<q.h;
// a painting lying on the floor under everyone, growing from size s0 to s1
function fxFlat(n,p,s0,s1,{life=1,delay=0,grow=1,fade=.5,r=0,spin=0,a=1}={}){
  // broken ground and rings of water are 3D: they open by themselves, up to the size asked for
  const b=FX3_AS[n]||n;if(b==='ring')return fx3(b,p,Math.max(s0,s1)/2.24,{life,delay,floor:true,back:s0>s1,d:Math.random()<.5?-1:1,a});
  if(b==='crack'||b==='crack-cold'||b==='crack-snow')return fx3(b,p,s1/2.1,{life,delay,floor:true,hold:Math.min(1,grow*1.6),fout:life*(1-fade)*.8,d:Math.random()<.5?-1:1,a});
  fxAdd(life,delay,(c,u,dt,t)=>{r+=spin*dt;fxPic(c,n,p.x,p.y,s0+(s1-s0)*fxEase(Math.min(1,u/grow)),{a:a*(u<fade?1:1-(u-fade)/(1-fade)),r,flat:FX_FLAT})},null,true)}
// a bit that is thrown out and falls: rocks, drops, clods. floor: the height it lands on
function fxBit(n,p,size,{vx=0,vy=-200,g=9,m=100,life=.9,spin=0,r=0,floor=1e9,fade=.7}={}){let x=p.x,y=p.y;
  fxAdd(life,0,(c,u,dt)=>{vy+=g*m*dt;x+=vx*dt;y+=vy*dt;if(y>floor&&vy>0){y=floor;vx*=.35;vy*=-.15}r+=spin*dt;fxPic(c,n,x,y,size,{r,a:u<fade?1:1-(u-fade)/(1-fade)})})}
function fxBits(list,p,count,m,{out=[1,2.4],up=[1.6,3.2],size=[.06,.12],life=[.6,1],spin=6,floor,g=9}={}){
  for(let i=0;i<count;i++){const a=vR(0,6.3),v=vR(...out);fxBit(rlRand(list),p,vR(...size)*m,{vx:Math.cos(a)*v*m,vy:-vR(...up)*m+Math.sin(a)*v*m*.2,g,m,life:vR(...life),spin:vR(-spin,spin),r:spin?vR(0,6.3):0,floor})}}
// a cloud that swells and fades
const fxCloud=(n,p,size,{life=.9,delay=0,ay=.85,a=.95,rise=0}={})=>FX3_AS[n]?fx3(FX3_AS[n],{x:p.x,y:p.y-size*.42},size*.74,{life:life*1.15,delay,a,d:Math.random()<.5?-1:1}):fxAdd(life,delay,(c,u)=>fxPic(c,n,p.x,p.y-rise*u,size*(.4+.9*fxEase(Math.min(1,u*1.6))),{a:a*(1-u),ay}));
// a painting that points right, flying from a to b (through c when it flies in an arc), always pointing the way it flies
function fxShot(n,a,b,h,{time=.3,delay=0,via=null,ax=.7,past=false,onHit,trail}={}){const P=u=>via?fxMix(fxMix(a,via,u),fxMix(via,b,u),u):fxMix(a,b,u);
  // past: it leaves away from the viewer, so at first the fighter who shot it is in front of it
  const draw=back0=>(c,u,dt)=>{const e=fxEase(u*.85+.15*u*u);if(past&&(e<.56)!==back0)return;const p=P(e),q=P(Math.min(1,e+.02)),o=P(Math.max(0,e-.02)),an=Math.atan2(q.y-o.y,q.x-o.x),back=Math.abs(an)>Math.PI/2;
    fxPic(c,n,p.x,p.y,h,{a:Math.min(1,u*6),r:back?Math.PI-an:an,d:back?-1:1,ax});if(trail)trail(p,dt,back0&&past)};
  if(past)fxAdd(time,delay,draw(true),null,true);fxAdd(time,delay,draw(false),onHit)}
// a soft light: glow('teal')
const FX_DOT={},fxDot=(k,stops)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);stops.forEach(([o,s])=>g.addColorStop(o,s));x.fillStyle=g;x.fillRect(0,0,64,64);FX_DOT[k]=c};
fxDot('teal',[[0,'rgba(220,255,250,1)'],[.35,'rgba(80,200,190,.85)'],[1,'rgba(40,120,120,0)']]);fxDot('volt',[[0,'rgba(255,255,255,1)'],[.25,'rgba(190,235,255,.95)'],[.6,'rgba(85,185,208,.35)'],[1,'rgba(37,87,163,0)']]);
fxDot('fire',[[0,'rgba(255,250,225,1)'],[.25,'rgba(255,205,110,.95)'],[.6,'rgba(240,100,35,.4)'],[1,'rgba(160,30,10,0)']]);fxDot('ember',[[0,'rgba(255,240,190,1)'],[.4,'rgba(255,150,50,.85)'],[1,'rgba(200,50,15,0)']]);
fxDot('ice',[[0,'rgba(240,252,255,1)'],[.35,'rgba(140,215,255,.8)'],[1,'rgba(60,140,220,0)']]);fxDot('gold',[[0,'rgba(255,253,225,1)'],[.4,'rgba(255,225,110,.8)'],[1,'rgba(200,160,30,0)']]);
fxDot('dusk',[[0,'rgba(255,245,255,1)'],[.3,'rgba(190,130,255,.9)'],[1,'rgba(90,30,200,0)']]);fxDot('green',[[0,'rgba(240,255,220,1)'],[.4,'rgba(150,235,100,.8)'],[1,'rgba(60,140,40,0)']]);fxDot('smoke',[[0,'rgba(200,196,190,.8)'],[.6,'rgba(160,156,150,.35)'],[1,'rgba(140,136,130,0)']]);
const fxGlow=(k,p,size,life,delay,floor)=>fxAdd(life,delay,(c,u)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],p.x,p.y,size*(.5+u),{a:1-u})},null,floor);
function fxSparks(k,p,n,m,{speed=2.2,life=.5,size=.07,up=1,g=4,floor}={}){for(let i=0;i<n;i++){const vx=vR(-.5,.5),vy=vR(0,up)+.1,l=Math.hypot(vx,vy,.3),v=speed*vR(.4,1.2)*m/l;let x=p.x,y=p.y,sx=vx*v,sy=-vy*v;
  fxAdd(life*vR(.6,1.2),0,(c,u,dt)=>{sy+=g*m*dt;x+=sx*dt;y+=sy*dt;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],x,y,size*m*(1-u*.6)*1.6,{a:1-u})},null,floor)}}
// a ring of the skill's element running outward over the floor (realm-elemfx.js). col: a color, or the element's name
const fxRing=(p,r,life,col,m,delay)=>{const k=fxKindOf(col);fxWave(k==='dust'?fxGround():k,p,r,m,{life,delay})};
// a painting in another tint, made once
const FX_TINT={};function fxTint(n,col){const b=FX3_AS[n]||n,im=FX3[b.split('#')[0]]?fx3Cut(b):artImg(FX_IMG[n]),k=n+col;if(FX_TINT[k]||!im)return FX_TINT[k]||null;const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;const x=c.getContext('2d');
  x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);return FX_TINT[k]=c}
// where the weapon (or the open hand) of a fighter is right now
function fxHand(uid,d,open){const a=fxSpot(uid);if(!a)return null;const H=RlFig3d.hand(uid,open),k=a.w/240;return{x:a.x+d*(H?H[0]:60)*k,y:a.y-(H?12+H[1]:120)*k}}
const fxDir=u=>u.side?-1:1,fxAfter=(after,uid,f)=>after.some(x=>x.k==='fx'&&x.f===f&&(!uid||x.u===uid));
// the other enemies this skill also hurts, for shocks that run on through the line
const fxOthers=(e,after)=>[...new Set(after.filter(x=>x.k==='hit'&&!x.dot&&x.u!==e.u&&!e.t.includes(x.u)).map(x=>x.u))].map(fxSpot).filter(Boolean);
// a whole row of targets: its middle, and its two ends. Moves for everyone go to the middle and land on all of them at the same moment
function fxRow(T){let a=T[0],b=T[0],D=0;for(const p of T)for(const q of T){const l=Math.hypot(p.x-q.x,p.y-q.y);if(l>D){D=l;a=p;b=q}}if(a.x>b.x)[a,b]=[b,a];const n=T.length,s=k=>T.reduce((t,q)=>t+q[k],0)/n;return{a,b,len:D,x:(a.x+b.x)/2,y:(a.y+b.y)/2,mid:s('mid'),m:s('m'),h:s('h')}}
const fxTeam=u=>rlUI().b.B.side[u.side].filter(x=>x.hp>0).map(x=>fxSpot(x.uid)).filter(Boolean);
// He runs to the target, arrives looking at it, strikes, turns around and runs straight home. Ends when the blow lands (`lead` seconds after the
// swing starts; the swing starts `early` seconds before he is there, a tenth at most: his feet must not slide). reach: how far from the target he stops, in metres; own: in his
// own metres only, for a move that leaps an exact way; mid: a list of targets, for a blow that hits them all: he goes to their middle (to one that is left alone he runs as always).
// Whatever reach says, he stops where his body would touch somebody's (RlFig3d.room): a big boss takes more room than a wolf.
// go: his blow carries him that many metres of his own on, along path(t), t seconds into it; flow: he does not slow down before it; sets(time): called as he sets out
// live: a skill with its own 3D effects (fxLive): he runs on into the blow without slowing down, and goes home when his move is over
// from which side he strikes the one at t, and how far away he stops: at `least`, further away when his body would touch somebody's,
// and from another side when a fire or a bell stands where he would
function fxStop(u,k,t,least,face,to){const T=bhThings(u,to),F=RlFig3d;
  // on a phone the champions stand close together, and the big weapon of the one beside his target can hold an enemy back, so that his blow falls short: then he comes from a slightly different side
  if(!T.length&&u.side&&to!=null){const from=f=>{const v=bhVec(f),gap=Math.max(least,F.room(u.uid,k,t,v,to));return{face:f,gap,short:gap-Math.max(least,F.room(u.uid,k,t,v,to,null,true))}};let best=from(face),low=best.gap;
    if(best.short>.08*M_)for(const o of[.15,-.15,.3,-.3,.45,-.45,.6,-.6]){const b=from(face+o),s=b.gap+Math.abs(o)*.2*M_;if(s<low){low=s;best=b}}return best}
  const at=(f,g)=>{const[x,z]=bhVec(f);return[t[0]-x*g,t[1]-z*g]},own=T.length&&to!=null&&RlProp3.things().find(o=>o.uid==to);let best=null,low=1e9;
  for(const o of T.length?[0,.15,-.15,.3,-.3,.45,-.45,.6,-.6,...bhTall()?[]:[.8,-.8,1,-1]]:[0]){const f=face+o,room=F.room(u.uid,k,t,bhVec(f),to,own);
    // where it is tight he comes as close as his body allows
    for(const gap of T.length&&room&&room<least?[least,room]:[Math.max(least,room)]){const d=bhInto(T,at(f,gap))+Math.abs(o)*(bhTall()?.5:.1)+(gap<least?.1:0);if(d<low){low=d;best={face:f,gap}}}if(low<=Math.abs(o)*.1+.01)break}return best}
// a boss (BOSS_HOME in realm-bossfx.js), an ordinary monster or a labyrinth's guardian, who has a monster's body (MON_HOME in realm-foefx.js), and a camp captain (CAP_WAY in realm-captains.js) have their own way home. Nothing: he runs
const fxOwnWay=u=>{const F=RlFig3d,b=u.boss&&typeof BOSS_HOME==='object'&&BOSS_HOME[u.name],foe=u.kind!=='hero'&&!b,m=foe&&typeof MON_HOME==='object'&&MON_HOME[rlMonArt(u)],c=foe&&typeof CAP_WAY==='object'&&CAP_WAY[rlMonArt(u)];return b?F.wayHome(u.uid,'bosses',b):m?F.wayHome(u.uid,'monsters',m,m==='blast'?draReg(u):rlFoeSkin(u)):c?F.wayHome(u.uid,'capways',c.home,rlFoeSkin(u)):null};
async function fxRunIn(u,tgt,k,{reach,lead,early=0,run='run',after=.5,own=false,mid=null,live=null,go=0,path=null,flow=false,sets=null}){if(mid&&new Set(mid).size<2)mid=null;const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],a=fxSpot(uid),q=mid?bhMiddle(mid):fxSpot(tgt);if(!unit||!A||!a||!q)return null;
  const d=fxDir(u),p=[A.x,A.z],t=bhFloor(q.x,q.y),kt=bhSee(...t).k,sc=kt/bhSee(...p).k,least=reach*(own?a.m*sc:a.m*sc*.7+q.m*.3)/kt,{face,gap}=fxStop(u,k,t,least,mid?bhHome(u.side):bhStrike(u,p,t),mid?null:q.uid),[hx,hz]=bhVec(face),far=live?live.run.go*M_:go*a.m/bhSee(...p).k,to=[t[0]-hx*gap,t[1]-hz*gap],from=[to[0]-hx*far,to[1]-hz*far],ring=unit.querySelector('.rlb-ring');
  ring.style.visibility='hidden';fxClose(unit,q.uid,[to[0]+hx*gap*.4,to[1]+hz*gap*.4]);let L=live&&live.run.fly?live.start(true):null;const fly=!!L,R=bhRun(u,p,from,run,face,!!live||flow,q.uid);if(sets)sets(R.time);if(fly)L.leg('in',R.time);fxDepth(unit,q.uid,R.time);bhAim(d,face,t);
  await rlbDelay((R.time-Math.min(.1,early))*1000);if(live){A.want=face;if(fly){L.way=null;L.strike()}else L=live.start();if(L){bhStep(u,from,to,live.run.path,.75);await Promise.race([L.hit,rlbDelay(4000)])}}else{F.move(uid,k,lead);if(go)bhStep(u,from,to,path,lead);await rlbDelay(lead*1000)}A.way={p:to,q:to,t0:0,ms:1};A.want=face;
  // run.own (or, for a boss or a monster, fxOwnWay): he has his own way home, and it ends when he is there (Garrow spins back in his shell)
  const back=L&&live.run.own,home=async()=>{if(back)fxLater(1.2,()=>fxClose(null));await(L?Promise.race([L.end,rlbDelay(back?9000:4000)]):rlbDelay(after*1000));const way=!live&&!F.down(uid)&&F.wayHome&&fxOwnWay(u);if(way){fxLater(.7,()=>fxClose(null));unit.style.zIndex='';await Promise.race([way.end,rlbDelay(6000)])}
    else if(!F.down(uid)&&!back){const b=bhRun(u,to,p);if(fly){L.leg('back',b.time);rlSfxWay(uid,'paper-home',b.time)}fxLater(b.time*.4,()=>fxClose(null));unit.style.transition=`z-index ${b.time/vSp()}s linear`;unit.style.zIndex='';await b.done}if(fly)L.home();
    fxClose(null);bhRest(uid);if(!F.down(uid))F.idle(uid,.2);ring.style.visibility=unit.style.transition=unit.style.zIndex=''};
  // off: after a blow that throws the target up he goes r metres back within s seconds, out of the way of its weapon, in a hop h metres high (uneven ground takes up to .1 of it; 0: his own move already lifts his feet). Call it before home()
  // `back` tells his next skill when he is home; the damage numbers do not wait for it
  return{q,d,off(r,s,h=0){const o=[...to];to[0]-=hx*r*M_;to[1]-=hz*r*M_;bhStep(u,o,to,t=>fxSoft(t/s),s);A.way.up=k=>4*h*M_*k*(1-k)},home(){rlArenaBack[uid]=home()}}}

/* ---------- a way home of his own ----------
   For the champions whose skills are drawn here: instead of running back, he plays the clip "ride" while something of his carries him home. He faces the enemy all the way.
   a: his spot on the screen (fxSpot before he left). way(t): how far home he is (0 to 1), up(t): how high (metres), t seconds into the clip; down: his feet are on his spot, end: the clip is over.
   start({at,on}): draw what carries him (at: his place on the floor at a time, on: at a part of the way; both give {x, y, m}). land(): he has landed */
const fxSoft=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)};
async function fxHome(u,a,{way,up,down,end,start,land}){fxClose(null);const F=RlFig3d,uid=u.uid,A=BH_AZ[uid],unit=document.getElementById('rlu-'+uid);if(!unit||!unit.isConnected||F.down(uid))return bhRest(uid);
  const sp=vSp(),to=[A.x,A.z],p=A.way?A.way.p:to,o0=bhSee(...to),see=(x,z)=>{const o=bhSee(x,z),k=o.k/o0.k;return{x:a.x+o.x-o0.x,y:a.y+o.y-o0.y,m:a.m*k,k}},on=k=>see(...bhOn({p,q:to},k)),at=t=>on(way(t)),n=Math.ceil(down*25),old=A.runs||[];
  A.want=bhHome(u.side);A.hold=performance.now()+3000;F.loop(uid,'ride');
  A.runs=['.rlb-spr','.rlb-shadow'].map((s,i)=>{const x=unit.querySelector(s);x.style.transformOrigin=i?'50% 50%':'50% 100%';return x.animate(Array.from({length:n+1},(_,j)=>{const t=j/n*down,q=at(t);return{transform:`translate(${(q.x-a.x).toFixed(1)}px,${(q.y-a.y-(i?0:up(t)*q.m)).toFixed(1)}px) scale(${q.k.toFixed(3)})`}}),{duration:down*1000/sp,fill:'both'})});old.forEach(r=>r.cancel());
  A.way={p,q:to,path:way,sp,t0:performance.now(),ms:down*1000/sp};unit.style.transition=`z-index ${down/sp}s linear`;unit.style.zIndex='';unit.classList.add('casting');   // no turn ring under what carries him
  bhBack(uid);start({at,on,see,p,to});
  await rlbDelay(down*1000);if(land&&unit.isConnected&&rlUI().b&&!F.down(uid))land();
  bhRest(uid);await rlbDelay((end-down)*1000);A.hold=0;unit.classList.remove('casting');if(!F.down(uid))F.idle(uid,.2);const ring=unit.querySelector('.rlb-ring');if(ring)ring.style.visibility='';unit.style.transition=unit.style.zIndex=''}

/* ---------- skills whose effects are real 3D things (renbattle/live-fx.js and renbattle/fx/) ----------
   old: what is drawn instead while the battle has no 3D arena, or the effects are not here yet. The battle goes on when the blow lands. */
const fxLive=(k,old)=>async(u,e,st,after)=>{const F=RlFig3d,uid=u.uid,S=F.liveSkill&&F.liveSkill(uid,k);if(!S)return old(u,e,st,after);
  const T=[...new Set(e.t)],foes=T.filter(t=>BH_AZ[t]&&BH_AZ[t].side!==u.side),team=T.filter(t=>BH_AZ[t]&&BH_AZ[t].side===u.side);if(S.others)foes.push(...fxOthers(e,after).map(q=>q.uid));const given=(t,f)=>after.some(x=>x.k==='fx'&&x.f===f&&x.u===t);
  // who is struck, blow by blow, for skills whose blows jump about (S.each)
  given.hits=after.filter(x=>x.k==='hit'&&!x.dot&&foes.includes(x.u)).map(x=>x.u);
  if(S.at&&!foes.length)return old(u,e,st,after);
  if(S.team)team.push(...rlUI().b.B.side[u.side].filter(x=>x.hp>0).map(x=>x.uid));
  if(S.run){const R=await fxRunIn(u,foes[0],k,{reach:S.run.reach,lead:S.beat,own:true,run:S.run.loop,mid:S.run.mid?foes:null,live:{run:S.run,start:wait=>F.live(uid,k,foes,team,given,wait)}});if(!R)return false;R.home();return true}
  const L=F.live(uid,k,foes,team,given);if(!L)return old(u,e,st,after);
  // S.gap: seconds from one blow to the next, so the numbers come up as each one lands
  if(S.gap)after.filter(x=>x.k==='hit'&&foes.includes(x.u)&&!x.dot).slice(0,-1).forEach(x=>x.gap=S.gap*1000);
  // S.each: every number waits until its own blow lands, and what else the blows bring does not hold up the next one
  if(S.each){const H=after.filter(x=>x.k==='hit'&&foes.includes(x.u)&&!x.dot);H.forEach((x,i)=>{if(i&&L.blows[i])x.till=L.blows[i].p;if(i<H.length-1)x.now=1});
    after.slice(0,after.indexOf(H[H.length-1])).forEach(x=>{if(x.k==='fx'||x.k==='strip'||x.k==='resist')x.now=1})}
  rlArenaBack[uid]=L.end;await Promise.race([L.hit,rlbDelay(4000)]);return true};
const fxLives=l=>l.map((f,k)=>fxLive(k,f));

/* ---------- Nyx: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
// moths of light that flutter away from p, each on its own winding way
function nyxMoths(p,n,m,{out=1.1,up=.9,life=1.1,size=.2,delay=0}={}){for(let i=0;i<n;i++){const a=vR(0,6.283),v=vR(.4,1)*out*m,w=vR(5,9),ph=vR(0,6),s=vR(.7,1.3)*size*m,b=vR(0,1);fxAdd(life*vR(.7,1.2),delay+i*.02,(c,u,dt,t)=>{
  const e=1-Math.pow(1-u,1.6),x=p.x+Math.cos(a)*v*e+Math.sin(t*w+ph)*.09*m,y=p.y+Math.sin(a)*v*.6*e-up*m*e*vR(.99,1.01)+Math.cos(t*w*1.3+ph)*.05*m;fxPic(c,'moth',x,y,s,{k:(t*3.2+b)%1,r:.5*Math.sin(t*w+ph),a:Math.min(1,u*8)*Math.min(1,(1-u)*2.5)})})}}
// moth dust that blooms and drifts upward
function nyxPuff(x,y,size,life,delay){fx3('puff',{x,y:y+size*.04},size/1.75,{life:life*1.25,delay,d:Math.random()<.5?-1:1,r:vR(-.6,.6)})}
// the crescent cut across a body
function nyxCut(x,y,h,{tilt=.55,flip=false,life=.45,delay=0}={}){fx3('slash',{x:x-(flip?-1:1)*h*.27*Math.cos(tilt),y:y+h*.27*Math.sin(tilt)},h/1.72,{life:life*1.2,delay,d:flip?-1:1,r:-tilt});
  fxLater((delay||0)+life*.25,()=>{fxGlow('dusk',{x,y},h*.9,.22);fxSparks('dusk',{x,y},7,h/1.3,{speed:2.6,life:.5,size:.06})})}
// a moon seal: flat on the floor under someone, or standing over them
function nyxSeal(x,y,size,life,floor){let r=0;
  fxAdd(life,0,(c,u,dt,t)=>{r+=(floor?.8:.5)*dt;fxPic(c,'seal',x,y-(floor?0:size*.3*u),size*fxBack(Math.min(1,u*3.5)),{a:(u<.75?Math.min(1,u*5):1-(u-.75)/.25)*(.9+.1*Math.sin(t*9)),r,flat:floor?FX_FLAT:0})},null,floor);
  // light rises off the ring on the floor
  if(floor)for(let i=0;i<8;i++){const a=i*.785+vR(-.3,.3),z=vR(.04,.08)*size;fxAdd(vR(.5,.9),vR(.05,.5)*life,(c,u)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.dusk,x+Math.cos(a)*size*.46,y+Math.sin(a)*size*.46*FX_FLAT-u*size*.5,z*2,{a:Math.sin(Math.PI*u)})})}}
function nyxBlinkOut(p,size){nyxMoths({x:p.x,y:p.y-p.h*.5},9,p.h/1.3);nyxPuff(p.x,p.y-p.h*.42,p.h*size,.6);for(let i=0;i<4;i++)nyxPuff(p.x+vR(-.25,.25)*p.h,p.y-vR(.15,.8)*p.h,p.h*.36,.7,i*.04)}

// Dusk Dash: she bursts into moth dust, reappears on the far side of the target, a little to the side so that she can be seen, and cuts back across it (twice at stage 3), then blinks home
async function nyxDash(u,e,st){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],a=fxSpot(uid),q=fxSpot(e.t[0]);if(!unit||!A||!a||!q)return false;
  const d=fxDir(u),spr=unit.querySelector('.rlb-spr'),shadow=unit.querySelector('.rlb-shadow'),ring=unit.querySelector('.rlb-ring'),sp=vSp(),p=[A.x,A.z],t=bhFloor(q.x,q.y),o0=bhSee(...p),way=bhStrike(u,p,t,1),[hx,hz]=bhVec(way),gap=Math.max(.62*q.h/bhSee(...t).k,F.room(uid,0,t,[-hx,-hz],q.uid)),to=[t[0]+hx*gap,t[1]+hz*gap],o=bhSee(...to),bx=a.x+o.x-o0.x,by=a.y+o.y-o0.y,sc=o.k/o0.k;
  const seen=on=>{for(const x of[spr,shadow]){x.style.transition=`opacity ${.13/sp}s`;x.style.opacity=on?'':'0'}},place=v=>{for(const x of[spr,shadow]){x.style.transform=v;x.style.transformOrigin=v&&(x===spr?'50% 100%':'50% 50%')}ring.style.visibility=v?'hidden':''};
  nyxBlinkOut(a,[.95,1.1,1.25][st]);for(let i=1;i<6;i++)nyxPuff(a.x+(bx-a.x)*i/6,a.y+(by-a.y)*i/6-a.h*vR(.45,.7),a.h*vR(.28,.42),.55,i*.03);
  seen(false);await rlbDelay(280);const lead=.85,back=bhWrap(way+Math.PI);A.way={p:to,q:to,t0:0,ms:1};bhFace(uid,back,'now');bhAim(d,back,t);
  const z=document.getElementById('rlu-'+e.t[0]);unit.style.zIndex=(z?+getComputedStyle(z).zIndex||60:60)+(u.side?1:-1);place(`translate(${bx-a.x}px,${by-a.y}px) scale(${sc})`);
  nyxPuff(bx,by-a.h*sc*.42,a.h*.8*sc,.5);seen(true);F.move(uid,0,lead);await rlbDelay(lead*1000);nyxCut(q.x,q.mid,q.h*[1.05,1.2,1.35][st],{flip:d<0});rlbShake(false);
  if(st===2){await rlbDelay(220);nyxCut(q.x,q.mid,q.h*1.25,{tilt:.5,flip:d>0});rlbShake(false)}
  const home=async()=>{await rlbDelay(480);nyxBlinkOut({x:bx,y:by,h:a.h*sc},.95);seen(false);await rlbDelay(300);A.way=null;bhFace(uid,bhHome(u.side),'now');F.idle(uid);place('');unit.style.zIndex=unit.style.transition='';
    if(unit.isConnected)nyxPuff(a.x,a.y-a.h*.5,a.h*.7,.5);seen(true);await rlbDelay(150);spr.style.transition=shadow.style.transition=''};
  rlArenaBack[uid]=home();await rlbDelay(90);return true}

// Wingblade Volley: wing blades leave her open hand and curve in on the target from different sides (3, 4 or 5 by stage)
async function nyxVolley(u,e,st,after){const F=RlFig3d,uid=u.uid,q=fxSpot(e.t[0]);if(!q)return false;const lead=1;
  F.move(uid,1,lead);await rlbDelay(lead*1000);
  const a=fxSpot(uid);if(!a)return true;const d=u.side?-1:1,H=F.hand(uid,true),k=a.w/240,x0=a.x+d*(H?H[0]:60)*k,y0=a.y-(H?12+H[1]:120)*k,n=st+3,x1=q.x,y1=q.y-q.h*.6,size=q.h*[.48,.58,.7][st];
  const marked=after.some(x=>x.k==='fx'&&x.f==='mark'&&x.u===e.t[0]);
  return new Promise(res=>{let left=n;for(let i=0;i<n;i++){const side=i-(n-1)/2,cx=(x0+x1)/2,cy=(y0+y1)/2-q.h*(.38+Math.abs(side)*.2-side*.3+(i%2?.45:0)),bx=x1+vR(-.08,.08)*q.h,by=y1+vR(-.09,.09)*q.h;let r=vR(0,6);
    fxAdd(.42+Math.abs(side)*.06,i*.09,(c,t,dt)=>{const g=fxEase(t),m=1-g;r-=20*dt;
      // the blade, and two fading copies of it a moment behind
      for(const j of[2,1,0]){const G=Math.max(0,g-j*.055),M=1-G;fxPic(c,'blade',M*M*x0+2*M*G*cx+G*G*bx,M*M*y0+2*M*G*cy+G*G*by,size*(1-j*.08),{a:Math.min(1,t*6)*[1,.4,.18][j],r:r+j*.5,d:-d})}
      if(Math.random()<.5)fxSparks('dusk',{x:m*m*x0+2*m*g*cx+g*g*bx,y:m*m*y0+2*m*g*cy+g*g*by},1,q.m,{speed:.7,life:.45,size:.05,g:0})},
      ()=>{nyxCut(x1,y1,q.h*.55,{tilt:vR(-1,1),life:.3});rlbShake(false);if(left===n)res(true);
        if(!--left&&marked)nyxSeal(q.x,q.y-q.h*1.12,q.h*.36,1.4,false)})}})}

// night falls over the arena behind and around the fighters, then day returns
function nyxNight(dur){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return;
  const n=document.createElement('div');n.className='rlb-night';fxFloor();bg.after(n);   // the floor's own effects stay above the dark
  setTimeout(()=>n.remove(),(dur+1)*1000/vSp());
  const stars=Array.from({length:26},()=>({x:vR(.03,.97),y:vR(.04,.42),s:vR(.03,.065),tw:vR(2,5),r:vR(0,6)})),moths=Array.from({length:9},()=>({x:vR(.06,.94),y:vR(.35,.8),s:vR(.035,.06),w:vR(1.2,2.4),r:vR(0,6)})),life=dur+.6;let k=0;
  fxAdd(life,0,(c,u,dt,t)=>{k=t<dur?Math.min(.8,k+dt*2.2):Math.max(0,k-dt*1.4);n.style.opacity=k;
    c.save();c.globalAlpha=k*.38;c.fillStyle='#0a0618';c.fillRect(0,0,VFX.W,VFX.H);c.restore();c.globalCompositeOperation='lighter';
    for(const s of stars)fxPic(c,FX_DOT.dusk,s.x*VFX.W,s.y*VFX.H,s.s*.55*Math.min(VFX.W*1.2,VFX.H),{a:k*(.6+.4*Math.sin(t*s.tw))});
    c.globalCompositeOperation='source-over';for(const s of moths)fxPic(c,'moth',(s.x+.05*Math.sin(t*s.w+s.r))*VFX.W,(s.y-.05*t+.02*Math.cos(t*s.w*1.6))*VFX.H,s.s*Math.min(VFX.W*1.2,VFX.H),{k:(t*3+s.r)%1,r:.5*Math.cos(t*s.w+s.r),a:Math.min(1,k*1.4)})},()=>n.remove())}
// Nightfall Burst: night falls, and a giant crescent moon sweeps the whole enemy line, leaving a moon seal under each enemy
async function nyxNightfall(u,e,st,after){const T=e.t.map(t=>({uid:t,...fxSpot(t)})).filter(q=>q.h);if(!T.length)return false;const lead=1,d=u.side?-1:1;
  RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000-350);nyxNight([2.4,2.6,2.9][st]);await rlbDelay(450);
  // the moon comes down on the middle of the row and cuts everyone at the same moment
  const h=T.reduce((s,q)=>s+q.h,0)/T.length,size=Math.max(h*[1.45,1.75,2.15][st],Math.min(fxRow(T).len*.62,h*2.7)),x=fxRow(T).x,y0=Math.min(...T.map(q=>q.mid))-h*.9,y1=Math.max(...T.map(q=>q.mid))+h*.45,x0=x-d*(h*.4+size*.22),x1=x+d*(h*.3-size*.22);
  const passed=new Set();return new Promise(res=>fxAdd(.9,0,(c,t)=>{const g=fxEase(t),y=y0+(y1-y0)*g;
    // the moon, and the light it leaves in the air behind it
    for(const j of[3,2,1,0]){const G=Math.max(0,g-j*.05);fxPic(c,'moon',x0+(x1-x0)*G,y0+(y1-y0)*G,size*1.3*(.7+.3*Math.sin(Math.PI*Math.min(1,t*1.2)))*(.85+.3*G),{a:(t<.15?t/.15:t>.82?(1-t)/.18:1)*[1,.3,.17,.08][j],r:-.25+t*.5,d})}
    if(Math.random()<.6)fxSparks('dusk',{x:x0+(x1-x0)*g,y},2,h/1.3,{speed:1.6,life:.7,size:.08,g:.5});
    for(const q of T)if(!passed.has(q)&&(t>=.52)){passed.add(q);const sealed=after.some(o=>o.k==='fx'&&o.f==='seal'&&o.u===q.uid);
      nyxSeal(q.x,q.y,q.h*1.2,sealed?1.8:1.2,true);nyxCut(q.x,q.mid,q.h*1.1,{tilt:.3,life:.4,flip:d<0});nyxMoths({x:q.x,y:q.mid},5,q.m);rlbShake(false)}
    if(passed.size===T.length)res(true)}))}

/* ---------- Kai: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
const KAI_DROPS=[0,1,2,3].map(i=>'drop#'+i);
const kaiDrops=(p,n,m,floor)=>fxBits(KAI_DROPS,p,n,m,{spin:0,g:8,floor});
const kaiSplash=(p,h,m,n)=>{fx3('splash',p,h*m*.86,{life:.85,d:Math.random()<.5?-1:1});kaiDrops({x:p.x,y:p.y-.5*h*m},n,m,p.y+4)};
// water that is thrown off a body when it is hit there
const kaiHit=(p,m,K)=>{fxGlow('teal',p,1.1*m*K,.2);kaiDrops(p,Math.round(9*K),m*1.15)};
// Tidal Thrust: a lance of water flies from his trident into the target, right through it at stage 3, and leaves it dripping
async function kaiThrust(u,e,st,after){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.75;if(!q)return false;RlFig3d.move(u.uid,0,lead);
  // water gathers on the trident
  for(let t=.2;t<lead;t+=.05)fxLater(t,()=>{const p=fxHand(u.uid,d);if(!p)return;const a=vR(0,6.283),r=.42*q.m,im=rlRand(KAI_DROPS),s=vR(.05,.1)*q.m;fxAdd(.24,0,(c,k)=>fxPic(c,im,p.x+Math.cos(a+k*2)*r*(1-k),p.y+Math.sin(a+k*2)*r*(1-k),s,{a:Math.min(1,k*4)}))});
  await rlbDelay(lead*1000);
  const a=fxHand(u.uid,d);if(!a)return true;const m=q.m,to=fxAt(q,d,0,.7),end=st===2?fxAt(q,d,1.1,.7):to,L=[.95,1.2,1.5][st]*m,time=[.3,.28,.36][st];kaiHit(a,m,.6);
  return new Promise(res=>{fxShot('lance',a,end,L*.42,{time,ax:.9,trail:p=>{if(Math.random()<.6)kaiDrops({x:p.x-d*vR(0,.6)*m,y:p.y+vR(-.08,.08)*m},1,m*.7)}});
    fxLater(time*(st===2?.75:1),()=>{kaiHit(to,m,[1,1.3,1.6][st]);kaiSplash(q,[.85,1.05,1.3][st],m,[6,9,13][st]);fx3('ring',q,[.55,.7,.85][st]*m,{life:.8,floor:true});rlbShake(st===2);res(true);
      if(fxAfter(after,q.uid,'slow'))for(let t=.3;t<1.8;t+=.16)fxLater(t,()=>fxBit(rlRand(KAI_DROPS),{x:q.x+vR(-.2,.2)*m,y:q.y-q.h*vR(.4,.8)},vR(.05,.09)*m,{vy:40,m,g:5,life:.6,floor:q.y}))});
    if(st===2)fxLater(time,()=>kaiSplash(fxAt(q,d,1.1,0),.8,m,5))})}
// Shellspin Wave: he spins; rings of water run out over the floor and one long breaker rolls into the whole enemy row
async function kaiWave(u,e,st){const T=e.t.map(fxSpot).filter(Boolean).sort((a,b)=>a.y-b.y),d=fxDir(u),lead=.75;if(!T.length)return false;RlFig3d.move(u.uid,1,lead);
  // water is drawn in around him while he spins
  for(let t=.2;t<lead;t+=.035)fxLater(t,()=>{const s=fxSpot(u.uid);if(!s)return;const a=t*15,r=(1.1-.5*t/lead)*s.m;fxBit(rlRand(KAI_DROPS),{x:s.x+Math.cos(a)*r,y:s.y-.15*s.m+Math.sin(a)*r*FX_FLAT},vR(.06,.12)*s.m,{vx:-Math.sin(a)*1.6*s.m,vy:-.9*s.m,g:5,m:s.m,life:.5,floor:s.y+.2*s.m})});
  await rlbDelay(lead*1000);
  const a=fxSpot(u.uid);if(!a)return true;for(let r=0;r<=st;r++)fx3('ring',a,([1.7,2,2.3][st]-r*.45)*a.m,{life:.95,delay:r*.18,floor:true,d:r%2?-1:1});kaiSplash(a,.8,a.m,6);rlbShake(false);
  // one breaker: it leaves him towards the middle of the row, opens out until it is as wide as the row, and hits everyone at once
  const R=fxRow(T),m=[.92,1.1,1.36][st]*R.m,away=a.y-R.y>Math.abs(R.x-a.x)*.9,n=away?'wave-back':'wave',f=away?1:d,s=fxMix(a,R,.2),
    // up to three stretches of water, each at its own point of the curl; the outer two rise out of the middle one as it opens
    N=R.len>1.1*m?3:1,W=N<2?Math.max(1,1+R.len/(2.2*m)):Math.max(1,Math.min(1.9,(R.len+.9*m)/(3.9*m)));
  return new Promise(res=>{for(const i of N<2?[0]:[-1,1,0]){const end=N<2?R:fxMix(R.a,R.b,.5+i*.36),t=fxAt({...R,x:end.x,y:end.y},d,-.12,0,.05),g0={x:s.x+(t.x-R.x)*.3,y:s.y+(t.y-R.y)*.3};let foam=0;
      fxAdd(.7,.05,(c,k,dt,tt)=>{const w=fxEase(k)*.6+k*.4,p=fxMix(g0,t,w),g=fxBack(Math.min(1,k*2.6)),z=m*(i?.9:1)*(.35+.65*g),x=1+(W-1)*w;c.save();c.translate(p.x,p.y);c.scale(x,1);
        fx3Draw(c,n,((tt*18+i*5+16)/16)%1,{x:0,y:0},z,{d:away&&i<0?-f:f,a:(i?Math.min(1,Math.max(0,k-.12)*4):Math.min(1,k*8))*(k<.86?1:1-(k-.86)/.14),tall:.7+.3*g});c.restore();
        foam+=dt;if(foam>.05){foam=0;kaiDrops({x:p.x+vR(-.6,.6)*m*x,y:p.y-.75*m*g},2,R.m)}})}
    fxLater(.05+.62,()=>{rlbShake(st>0);T.forEach(q=>{kaiHit({x:q.x,y:q.mid},q.m,[1,1.2,1.5][st]);kaiSplash(q,[.95,1.15,1.4][st],q.m,[5,7,10][st]);fx3('ring',q,.75*m,{life:.8,floor:true})});res(true)})})}
// Guardian Current: water currents coil around every ally (two, three, then four), then splash away
async function kaiCurrent(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.55;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  const a=fxSpot(u.uid);if(!a)return true;kaiSplash(a,.9,a.m,6);const dur=2.5;
  T.forEach((q,i)=>{const m=q.m*[1,1.06,1.14][st],D=.12+i*.1;fx3('ring',q,.62*m,{life:.8,delay:D,floor:true});
    // the half of the current that is behind the ally is drawn behind the ally
    for(const back of[true,false])fxAdd(dur,D,(c,k,dt,t)=>{const up=fxBack(Math.min(1,t/.38)),f=Math.min(1,(dur-t)/.35);fx3Draw(c,back?'current-back':'current',t*1.35%1,q,m*(.8+.2*up),{tall:Math.max(.04,up*(.55+.45*f)),a:Math.min(1,t*8)*f})},back?null:()=>kaiSplash(q,.8,q.m,5),back);
    for(let t=.3;t<dur-.4;t+=.2)fxLater(D+t,()=>{const w=vR(0,6.283);fxBit(rlRand(KAI_DROPS),{x:q.x+Math.cos(w)*.5*m,y:q.y-vR(.2,1)*m},vR(.05,.09)*m,{vx:Math.cos(w)*.5*m,vy:-1.1*m,m,g:5,life:.6,floor:q.y+.1*m})})});
  await rlbDelay(550);return true}

/* ---------- Crag: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
const CRAG_ROCK=[0,1,2,3].map(i=>'rock#'+i),CRAG_SHARD=[0,1,2,3].map(i=>'shard#'+i);
// a cluster of crystal that shoots up at p, h high, stands, and is gone (it shatters)
const cragGem=(p,h,{life=1.2,delay=0,floor=false,d=1,r=0,onUp,n='crystal'}={})=>{let up=false;fxAdd(life,delay,(c,u,dt,t)=>{const k=fxBack(Math.min(1,t/.15)),e=Math.min(1,(life-t)/.1);if(!up&&t>.13){up=true;fxGlow('ember',{x:p.x,y:p.y-h*.4},h*1.3,.3);if(onUp)onUp()}fx3Draw(c,n,0,p,h/1.24*(.5+.5*k),{d,r,tall:Math.max(.03,k),a:e})},null,floor)};
const cragCrack=(p,size,life,delay=0,grow=.12)=>fxFlat('crag-crack',p,size*.35,size,{life,delay,grow:grow/life,fade:.6,r:vR(0,6.3)});
const cragRocks=(p,n,m,o)=>fxBits(CRAG_ROCK,{x:p.x,y:p.y-.1*m},n,m,{out:[1.5,3.2],up:[2.5,4.5],size:[.12,.22],life:[.7,1.1],floor:p.y,...o});
const cragShards=(p,n,m,o)=>fxBits(CRAG_SHARD,{x:p.x,y:p.y-.1*m},n,m,{out:[1.5,3.5],up:[1.5,4],size:[.12,.22],life:[.7,1.1],floor:p.y+.4*m,...o});
// Seismic Strike: he runs in and brings the hammer down; the ground breaks under the target and the crack runs on to the enemies it also hurts
async function cragSeismic(u,e,st,after){const R=await fxRunIn(u,e.t[0],0,{reach:1.45,lead:.75,early:.2,after:.55});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.15,0);
  cragCrack(p,[1.5,1.9,2.4][st]*m,[1.6,1.9,2.3][st]);fxCloud('crag-dust',fxAt(q,d,-.25,0,.2),[.9,1.1,1.4][st]*m);cragRocks(p,[6,9,14][st],m,{size:[.12,.24].map(x=>x*[1,1.15,1.3][st])});rlbShake(true);
  fxOthers(e,after).forEach((o,i)=>{const n=6;for(let j=1;j<=n;j++)cragCrack(fxMix(p,o,j/n),[.45,.52,.6][st]*m,.9,.08+j*.05+i*.05,.06);
    fxLater(.1+n*.05+i*.05,()=>{cragCrack(o,[.9,1.1,1.35][st]*o.m,1.3);fxCloud('crag-dust',o,[.6,.75,.9][st]*o.m,{life:.7});cragRocks(o,[3,4,6][st],o.m,{size:[.1,.18]});
      if(st===2)cragGem(fxAt(o,d,.1,0,.15),.6*o.m,{life:1.1})})});
  R.home();await rlbDelay(110);return true}
// Crystal Burst: he strikes the ground where he stands; a crack races to the target, and geode crystals erupt under it and shatter
async function cragCrystal(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=1.05;if(!q||!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.75,0),n=10,t0=n*.03+.05;cragCrack(s,[.8,.9,1.05][st]*a.m,1.2);fxCloud('crag-dust',s,.6*a.m,{life:.6});rlbShake(false);
  for(let j=1;j<=n;j++){const p=fxMix(s,q,j/n);cragCrack(p,[.62,.72,.84][st]*m,1.2,j*.03,.05);
    // small crystals break through along the way, taller toward the target
    if(j<n){const z=vR(-.07,.07)*m;cragGem({x:p.x,y:p.y+z},(.16+.30*j/n)*[1,1.1,1.25][st]*m,{n:j%2?'crystal2':'crystal',d:j%2?-1:1,life:.75,delay:j*.03+.03,floor:fxPast(a,p)});fxLater(j*.03+.03,()=>cragRocks(p,1,m,{size:[.05,.09],up:[1.2,2.2],out:[.4,1]}))}}
  const S=st===2?[[0,0,1.25],[-.32,.28,.85],[.3,-.3,.9],[.28,.32,.7],[-.3,-.28,.75]]:[[-.28,.28,.75],[.26,-.24,.8],[0,0,1]],H=[.8,.88,.95][st]*m;
  return new Promise(res=>{S.forEach(([x,z,k],i)=>{const p=fxAt(q,d,x-.1,0,z);cragGem(p,H*k*1.1,{n:i%2?'crystal2':'crystal',d:x<0?-1:1,r:x*.35,life:1.9-i*.12,delay:t0+i*.13,floor:z<0,onUp:()=>{cragShards(p,3,m,{out:[1,2.2],up:[1.5,3],size:[.08,.14]});fxCloud('crag-dust',p,.45*m,{life:.5});rlbShake(false);if(i===Math.min(2,S.length-1))res(true)}})});
    fxLater(t0+S.length*.13+1.05,()=>{cragShards({x:q.x,y:q.y-.4*m},[14,20,30][st],m);fxGlow('ember',{x:q.x,y:q.y-.4*m},1.7*m,.3);fxSparks('ember',{x:q.x,y:q.y-.4*m},14,m,{speed:3})})})}
// Earthen Bulwark: a stone wall bursts out of the ground in front of every ally, then crumbles
async function cragBulwark(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.4,dur=2.3;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);rlbShake(false);
  T.forEach((q,i)=>{const m=q.m,p=fxAt(q,d,.62,0,.12),past=fxPast(q,p),B=past?1.45:1;if(past)p.x=q.x;   // behind him, it has to show around him
    cragCrack(p,[.75,.9,1.05][st]*m,1.3,i*.12,.08);
    fx3Rise('wall',p,q.h*[.58,.66,.74][st]*B/1.36,{life:dur,up:.22,down:.45,delay:i*.12,floor:past,d,wide:[1,1.08,1.16][st]*(past?1.12:1),foot:.08*m,onUp:()=>{fxCloud('crag-dust',p,.55*m,{life:.7});cragRocks(p,2,m,{size:[.06,.1],out:[.6,1.4],up:[1.2,2.2]})}});
    fxLater(i*.12+dur-.4,()=>{fxCloud('crag-dust',p,.8*m);cragRocks({x:p.x,y:p.y-.3*m},[3,4,6][st],m,{size:[.08,.14],out:[.8,1.8],up:[1.5,2.5]})})});
  await rlbDelay(500);return true}

/* ---------- Fern: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
// a vine out of the ground that holds for a while and sinks back
function fernVine(p,h,{life=.7,delay=0,tilt=0,hold=.35,flip=false,floor=false}={}){fxAdd(life,delay,(c,u)=>{const g=u<.35?fxEase(u/.35):u<.35+hold?1:1-fxEase((u-.35-hold)/(.65-hold));
  fx3Draw(c,'vine',Math.min(.999,g),{x:p.x,y:p.y+.02*h},h/1.3,{r:tilt*(flip?-1:1),d:flip?-1:1,a:Math.min(1,u*8)*Math.min(1,(1-u)*10)})},null,floor);
  fxLater(delay||0,()=>fx3('puff-earth',{x:p.x,y:p.y-.04*h},h*.22,{life:.6,a:.8}))}
// Root Snare: vines race along the ground to the target and coil up around it
async function fernSnare(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=.75;if(!q||!a)return false;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.5,0),n=6+st,H=[.8,.95,1.1][st]*m;for(let i=1;i<=n;i++){const p=fxMix(s,q,i/(n+1));fernVine({x:p.x,y:p.y+vR(-.05,.05)*m},H*(.7+.3*i/n),{life:.6,delay:i*.055,hold:.1,tilt:vR(-.25,.25),flip:i%2===1,floor:fxPast(a,p)})}
  return new Promise(res=>fxLater(n*.055+.12,()=>{const h=q.h*[1.05,1.15,1.28][st];
    // behind him, on both sides, and in front of him, all leaning in
    [[-.34,.16,1,-.2],[.32,-.12,.96,-.2],[-.1,.1,1.08,-.3],[.30,-.34,.8,.25],[-.32,.30,.76,.28]].forEach(([x,r,k,z],j)=>fernVine(fxAt(q,1,x,0,z),h*k,{life:2,delay:j*.05,hold:.55,tilt:r,flip:x>0,floor:z<0}));treLeaves({x:q.x,y:q.y-.4*m},10,m,.8);
    rlbShake(false);fxLater(.12,()=>res(true))}))}
// a light that drifts along an arc: from a sprout back to an ally
const fernMote=(a,b,m,delay)=>{const via={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-vR(.5,1)*m},im='seed';fxAdd(.75,delay,(c,u,dt,t)=>{const k=fxEase(u),p=fxMix(fxMix(a,via,k),fxMix(via,b,k),k);
  fxPic(c,im,p.x,p.y,.5*m*(1+.2*Math.sin(t*14)),{ax:.72,a:Math.min(1,u*5)*(u>.85?(1-u)/.15:1),d:b.x<a.x?-1:1})},()=>fxGlow('green',b,.5*m,.3))};
// Seedburst: a big glowing seed bursts over the middle of the enemy row and sprouts on everyone; green light drains from the sprouts back to her team
async function fernSeeds(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.85;if(!T.length)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const a=fxHand(u.uid,d);if(!a)return true;const team=fxTeam(u),R=fxRow(T),m=R.m,K=[.62,.72,.85][st]*m,one=T.length<2,top={x:R.x,y:R.mid-(one?.5:.9)*m},via={x:(a.x+top.x)/2,y:Math.min(a.y,top.y)-.6*m},trail=p=>{if(Math.random()<.5)fxSparks('green',p,1,m,{speed:.6,life:.5,size:.05,g:.6})};fxGlow('gold',a,1.1*m,.3);
  // one big seed goes to the middle of the row, bursts above it, and a small one drops on every enemy at the same moment
  return new Promise(res=>fxShot('seed',a,top,K*1.35,{time:.5,via,ax:.72,trail,onHit:()=>{fxGlow('gold',top,2*m,.3);fxGlow('green',top,1.4*m,.4);fxSparks('green',top,18,m,{speed:2.6});rlbShake(false);
    T.forEach((q,i)=>{const to={x:q.x,y:q.y-q.h*.55};fxShot('seed',top,to,K*.75,{time:.26,via:{x:(top.x+to.x*2)/3,y:top.y-.25*m},ax:.72,trail,onHit:()=>{const s=[.52,.6,.7][st]*q.m,p={x:q.x,y:q.y-q.h*.68};fxGlow('gold',to,q.m,.25);fxSparks('green',to,10,q.m,{speed:1.8});
      fxAdd(1.9,0,(c,k,dt,t)=>fx3Draw(c,'flower',Math.min(.999,k*3),p,s*1.05*(1+.04*Math.sin(t*9)),{a:k<.8?Math.min(1,k*8):1-(k-.8)/.2}));if(!i){rlbShake(false);res(true)}
      fxLater(.55,()=>team.forEach((o,j)=>fernMote(to,{x:o.x,y:o.mid},m,j*.08)))}})})}}))}
// Rejuvenation Bloom: leaves swirl around each ally, a flower opens at their feet, and golden sparkles rise
async function fernBloom(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.75;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  T.forEach((q,i)=>{const m=q.m,D=i*.12,s=[1.6,1.8,2][st]*m;for(const back of[true,false])fxAdd(1.8,D,(c,k,dt,t)=>{
      // the far half of the whirl passes behind the ally, the near half in front of him
      const y=q.y-k*.45*m,z=s*.52*fxBack(Math.min(1,k*3));c.beginPath();c.rect(q.x-3*m,back?y-3*m:y,6*m,3*m);c.clip();fx3Draw(c,'leaves',t*1.6%1,{x:q.x,y},z,{a:k<.7?Math.min(1,k*4):1-(k-.7)/.3})},null,back);
    const p=fxAt(q,1,0,0,.4),f=[.5,.58,.68][st]*m;fxAdd(1.7,D+.25,(c,k)=>fx3Draw(c,'flower',Math.min(.999,k*2.2),p,f*1.15,{a:k<.75?Math.min(1,k*8):1-(k-.75)/.25}));fxGlow('gold',{x:p.x,y:p.y-.2*m},1.5*m,.5,D+.8);
    for(let j=0;j<8+2*st;j++){const x=q.x+vR(-.4,.4)*m,y=q.y-vR(.2,.9)*m,v=vR(.5,1)*m,z=vR(.12,.2)*m;fxAdd(vR(.7,1.1),D+.25+vR(0,.5),(c,k,dt,t)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.gold,x,y-v*t,z,{a:Math.sin(Math.PI*k)})})}});
  await rlbDelay(600);return true}

/* ---------- Arlo: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
const ARLO_SHARD=[0,1,2,3].map(i=>'shard-ice#'+i),arloShards=(p,n,m,size=.14)=>fxBits(ARLO_SHARD,p,n,m,{out:[.5,1.6],up:[1.2,2.6],size:[size*.8,size*1.2],life:[.5,.65],g:7});
// ice that bursts up, stands, and shatters
function arloIce(p,h,m,{delay=0,hold=.55,flip=false,tilt=0,floor=false}={}){const up=.32;let broke=false;fxAdd(up+hold+.18,delay,(c,u,dt,t)=>{const g=Math.min(1,t/up),k=t>up+hold?Math.max(0,1-(t-up-hold)/.18):1;
  if(k<1&&!broke){broke=true;arloShards({x:p.x,y:p.y-h*.45},6,m,h/m*.2);fx3('puff-snow',{x:p.x,y:p.y-h*.35},h*.6,{life:.7,a:.8})}fx3Draw(c,flip?'ice2':'ice',0,p,h/1.24*(.5+.5*g)*(k<1?1.05:1),{d:flip?-1:1,r:tilt*(flip?-1:1),tall:Math.max(.03,fxBack(g)),a:Math.min(1,g*4)*k})},null,floor)}
const arloArc=(p,h,d,r,flip)=>{fx3('slash-ice',p,h/1.72,{life:.5,d,r:-r,tall:flip?1:-1});fxSparks('ice',p,8,h/1.3,{speed:2.6,life:.5,size:.06})};
// Frost Cleave: he runs in, chops down and cuts back up; ice bursts out of the floor around the target
async function arloCleave(u,e,st){const R=await fxRunIn(u,e.t[0],0,{reach:1.05,lead:.12,after:.35});if(!R)return false;const{q,d}=R,m=q.m,r=q.h*[.62,.7,.8][st]*1.35;
  arloArc(fxAt(q,d,-.05,.7),r*.9,d,.45,true);fxGlow('ice',fxAt(q,d,-.1,.7),1.1*m,.25);rlbShake(false);await rlbDelay(430);
  arloArc(fxAt(q,d,-.05,.76),r*1.1,d,-.6,false);fxGlow('ice',fxAt(q,d,0,.6),1.6*m,.3);rlbShake(true);
  fx3('puff-snow',{x:q.x,y:q.y-.12*m},.75*m,{life:.9});const n=3+st,h=q.h*[.62,.74,.88][st];
  // the ice stands behind the target and beside it, never on the side he came from: his way home stays clear
  for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.7,D=vR(.42,.54),p=fxAt(q,d,Math.cos(a)*D+.06,0,Math.sin(a)*D);arloIce(p,h*(1-.38*Math.abs(Math.sin(a)))*vR(.92,1.05),m,{delay:.04+i*.045,flip:i%2===1,tilt:Math.sin(a)*.2,hold:.75,floor:p.y<=q.y})}
  R.home();await rlbDelay(120);return true}
// Ice-Lance Burst: three lances leave his open hand one after another
async function arloLances(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=.75;if(!q)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const m=q.m,h=[.85,1,1.15][st]*m*144/512*1.25;
  // each one starts at his palm, wherever it is at that moment (he pushes three times)
  return new Promise(res=>{for(let i=0;i<3;i++)fxLater(i*.18,()=>{const s=fxHand(u.uid,d,true)||{x:fxSpot(u.uid).x,y:fxSpot(u.uid).mid},b=fxAt(q,d,-.12,[.65,.86,.47][i]),l=Math.min(.9,h*1.25*2.8/Math.hypot(b.x-s.x,b.y-s.y)),e=fxMix(b,s,l);fxGlow('ice',s,.7*m,.2);fxSparks('ice',s,5,m,{speed:1.4,life:.4,size:.05});
    fxShot('icelance',s,e,h*1.25,{time:.32,ax:.12,past:fxPast(fxSpot(u.uid),b),trail:p=>{if(Math.random()<.6)fxSparks('ice',p,1,m,{speed:.5,life:.5,size:.05,g:1})},onHit:()=>{fx3('puff-snow',b,.42*m,{life:.6});fxGlow('ice',b,.9*m,.22);arloShards(b,[3,4,6][st],m,[.13,.15,.18][st]);rlbShake(false);if(i===2)res(true)}})})})}
// the ice shield: a tall gem of clear ice that closes around someone, turns slowly and bursts
const arloShell=(q,delay,life)=>{const m=q.m*.92;fxAdd(life,delay,(c,u,dt,t)=>{const g=fxBack(Math.min(1,t/.35)),f=Math.min(1,t*6)*Math.min(1,(life-t)/.12);fx3Draw(c,'shell',t*.55%1,q,m*(.7+.3*g),{tall:Math.max(.05,g),a:f*.92})},()=>{arloShards({x:q.x,y:q.y-.7*m},10,m,.13);fx3('puff-snow',{x:q.x,y:q.y-.6*m},.7*m,{life:.6,a:.6})});
  fxLater(delay+.3,()=>fxGlow('ice',{x:q.x,y:q.y-.7*m},1.7*m,.3))};
// Rune Ward: a rune circle under each ally, a ring of small crystals, and an ice shield over them
async function arloWard(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),lead=.35,life=2.4;if(!T.length)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  T.forEach((q,i)=>{const m=q.m,D=i*.12,r=[.62,.7,.78][st]*m,n=[0,4,6][st];let w=vR(0,6);
    fxAdd(life,D,(c,u,dt,t)=>{w-=1.2*dt;fxPic(c,'seal-ice',q.x,q.y,r*2*fxBack(Math.min(1,t/.35)),{r:w,flat:FX_FLAT,a:Math.min(1,t/.23)*(t>life-.5?Math.max(0,(life-t)/.5):1)*(.85+.15*Math.sin(t*9))})},null,true);
    arloShell(q,D+.25,life-.4);
    for(let k=0;k<n;k++){const a=k/n*6.283+.3;arloIce({x:q.x+Math.cos(a)*r*.85,y:q.y+Math.sin(a)*r*.85*FX_FLAT},.3*m,m,{delay:D+.3+k*.04,hold:1.2,flip:k%2===1,floor:Math.sin(a)<0})}});
  fxGlow('ice',{x:T[0].x,y:T[0].mid},1.6*T[0].m,.4);await rlbDelay(600);return true}

/* ---------- Digby: the picture effects, used only where his 3D ones (renbattle/fx) did not load ---------- */
const DIG_CLOD=[0,1,2,3].map(i=>'clod#'+i);
const digBurst=(p,h,{delay=0,life=.6,d=1,ay=.94}={})=>fx3('burst',{x:p.x,y:p.y+h*(.94-ay)},h/1.42,{life:life*1.35,delay,d});
const digChunks=(p,n,m,size,floor,o)=>fxBits(DIG_CLOD,p,n,m,{out:[.4,1.7],up:[1.8,3.2],size:[size*.8,size*1.2],life:[.6,.75],spin:8,floor,...o});
const digMound=(p,w,delay,life=.55,floor=false)=>{fxAdd(life*1.3,delay,(c,u)=>{const g=Math.min(1,u/.25),f=u>.65?1-(u-.65)/.35:1;fx3Draw(c,'mound',Math.min(.999,g*(.2+.8*f)),{x:p.x,y:p.y},w/1.05,{a:Math.min(1,g*4)*Math.min(1,f*2)})},null,floor);fx3('puff-earth',{x:p.x,y:p.y-.1*w},w*.4,{life:.6,delay,a:.7,floor})};
// Shovel Jab: he charges with the shovel out; dirt and pebbles burst off the target
async function digJab(u,e,st){const R=await fxRunIn(u,e.t[0],0,{reach:1,lead:.16,run:'charge',after:.4});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.18,.5);
  digBurst(p,q.h*[.5,.58,.66][st],{ay:.6,life:.5,d});for(let i=0;i<[5,7,9][st];i++)fxBit(rlRand(DIG_CLOD),p,[.08,.1,.12][st]*m,{vx:d*vR(.2,2)*m,vy:-vR(1.2,2.6)*m,m,life:.7,spin:vR(-8,8),floor:q.y+vR(-.1,.2)*m});
  rlbShake(false);R.home();await rlbDelay(80);return true}
// Dirt-Clod Toss: he scoops up a clod and throws it in a high arc; it splats over the target's face
async function digToss(u,e,st){const q=fxSpot(e.t[0]),d=fxDir(u),lead=1.1;if(!q)return false;const m=q.m;RlFig3d.move(u.uid,1,lead);await rlbDelay(300);
  const s=fxSpot(u.uid);if(!s)return true;digBurst(fxAt(s,d,.45,0,.1),[.35,.4,.45][st]*m,{life:.5,d});await rlbDelay(lead*1000-300);
  const a=fxHand(u.uid,d);if(!a)return true;const b=fxAt(q,d,-.08,1.0),via={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-(.9+.2*st)*m},z=[.46,.54,.64][st]*m;let r=0;
  return new Promise(res=>fxAdd(.52,0,(c,k,dt)=>{r+=9*dt;const p=fxMix(fxMix(a,via,k),fxMix(via,b,k),k);fxPic(c,'clod#1',p.x,p.y,z,{r,a:Math.min(1,k*8)})},()=>{
    digBurst({x:b.x,y:b.y+q.h*.18},q.h*[.55,.62,.7][st],{ay:.75,life:.95,d});digChunks(b,[5,7,9][st],m,[.07,.09,.1][st],q.y);rlbShake(false);res(true)}))}
// Burrow Burst: mounds pop up across the floor, and the ground erupts under the target
async function digBurrow(u,e,st){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=.5;if(!q||!a)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  const m=q.m,s=fxAt(a,d,.35,0),n=6+st;rlbShake(false);for(let i=0;i<n;i++){const k=(i+1)/(n+1),p=fxMix(s,q,k);digMound({x:p.x,y:p.y+Math.sin(k*9)*.05*m},[.66,.76,.86][st]*m,i*.07,.55,fxPast(a,p))}
  return new Promise(res=>fxLater(n*.07+.05,()=>{digMound({x:q.x,y:q.y+.08*m},[.9,1,1.1][st]*m,0,.9);digBurst({x:q.x,y:q.y+.06*m},q.h*[1.05,1.25,1.45][st],{life:.8,d});digChunks({x:q.x,y:q.y-.2*m},[8,11,14][st],m,[.1,.12,.14][st],q.y);
    if(st===2)digBurst(fxAt(q,d,.25,0,.2),q.h*.9,{delay:.12,life:.6,d:-d});rlbShake(true);res(true)}))}

/* ---------- Ren: her arena page (fire drawn in code, plus the fireball and the fire cut) ---------- */
fxLoad('ren',['slash']);
// a tongue of fire (a moving 3D picture)
function renFlame(p,size,life=.5,rise=0,delay=0,floor){const ph=vR(0,9),flip=Math.random()<.5;fxAdd(life,delay,(c,u,dt,t)=>{const e=Math.sin(Math.PI*Math.min(1,u*.92+.08)),f=1+.13*Math.sin(t*31+ph);
  fxPic(c,'flame',p.x,p.y-rise*t,size*1.3*e*f,{ay:.95,wide:.92*(2-f)/f,k:(t*1.7+ph)%1,flip,r:.1*Math.sin(t*13+ph),a:Math.min(1,(1-u)*2.2)*.95})},null,floor)}
const renEmbers=(p,n,m,speed=2.3,floor)=>fxSparks('ember',p,n,m,{speed,life:.75,size:.06,g:-.4,up:1,floor});
function renBurst(p,m,big){fx3('blast-fire',{x:p.x,y:p.y+.06*m},(big?.92:.6)*m,{life:big?.95:.7,d:Math.random()<.5?-1:1});fxGlow('fire',p,(big?2:1.2)*m,.22);renEmbers(p,big?26:14,m,big?3:2.2);const n=big?7:4;for(let i=0;i<n;i++){const a=i/n*6.283+vR(-.25,.25),r=(big?.3:.17)*m;renFlame({x:p.x+Math.cos(a)*r,y:p.y-Math.sin(a)*r*.6+.1*m},(big?.5:.34)*m,vR(.4,.65),.8*m)}}
// the target keeps burning for a moment
const renBurn=(q,dur)=>{for(let t=0;t<dur;t+=.07)fxLater(t,()=>{const a=vR(0,6.283);renFlame({x:q.x+Math.cos(a)*.26*q.m,y:q.y-vR(.15,.95)*q.m},.28*q.m,.5,.35*q.m)})};
// fire along the blade while it swings
function renTrail(uid,d,m,dur){foeTrail(uid,d,m,dur,'#ff7a1c',{w:.3,keep:.2});fxAdd(dur,0,()=>{const p=fxHand(uid,d);if(p&&Math.random()<.5)renFlame({x:p.x,y:p.y+.08*m},.2*m,.3,.3*m)})}
// her way home: she leaps up into her own fire and is gone, a fox of fire races home for her and leaves a burning trail, and she leaps out of it over her own spot.
// The clip "ride" has the same times: off the ground .18, gone .36, there again 1.04, down 1.30
fxDot('fox0',[[0,'rgba(255,190,90,.9)'],[.5,'rgba(255,128,36,.45)'],[1,'rgba(214,50,10,0)']]);
// ---- the fox
// a strong, soft fox: round ears, a short muzzle, thick paws, a full ruff, and one more tail with each of her stages (tails).
// her fire in the shape of a fox at the time t: rows of round pieces [forward, to the side, up, size] in metres. It gallops: the back bends, the legs reach out and fold, the brush follows
function foxFire(t,tails=1){const S=Math.sin,C=Math.cos,g=t*17,b=.055*S(g),st=.05*C(g),row=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1))),mix=(a,u)=>{const v=u*(a.length-1),i=Math.min(a.length-2,v|0);return a[i]+(a[i+1]-a[i])*(v-i)},P={leg:[]},back=u=>.43+b*C(u*3.1)+.05*u;
  // rump, slim waist, deep chest, neck
  P.body=row(17,u=>[-.36+.76*u+st*(u-.5),0,back(u)+.10*Math.max(0,u-.72)/.28,mix([.090,.122,.108,.094,.112,.146,.150,.120],u)]);
  for(const s of[-1,1])for(const[x,ph,hind]of[[.24,0,0],[-.28,2.5,1]]){const a=.95*S(g+ph+s*.35),l=.42*(1-.24*Math.max(0,S(g+ph+1.4))),y0=back(hind?.1:.75)-.03,kx=x+S(a)*l*.5,ky=y0-C(a)*l*.5,e=a+(hind?.45:-.55)*Math.max(0,C(g+ph));
    P.leg.push({s,p:row(13,u=>u<.5?[x+(kx-x)*u*2,s*.062,y0+(ky-y0)*u*2,mix(hind?[.115,.082,.044]:[.092,.064,.042],u*2)]:[kx+S(e)*l*(u-.5)+(u>.9?.02:0),s*.066,ky-C(e)*l*(u-.5),mix([.043,.036,.040,.064],u*2-1)])})}
  // the tails fan out, each with its own swing; full to the end, with a round tip
  P.brush=Array.from({length:tails},(_,i)=>{const f=i-(tails-1)/2,ph=i*1.3;return row(20,u=>[-.33-(.74-.05*Math.abs(f))*u,(.11*S(g*.5-u*2.6-ph)+f*.36)*u,back(0)+.03+(.26-.10*Math.abs(f))*u+.09*S(g-1-u*2.8-ph)*u,mix([.045,.080,.120,.150,.162,.158,.135,.085],u)*(tails>1?.88:1)])});
  // flames that come loose: each leaves the back or the end of a tail, drifts back and up, and burns out
  P.loose=Array.from({length:7},(_,i)=>{const v=t*1.9+i*.381,k=v%1,r=S((v|0)*12.9+i*7.7),e=i%2?P.brush[i%tails][15]:P.body[3+i*2];const q=.085*Math.min(1,k*6)*(1-k)**.7;return row(6,u=>[e[0]-.12-k*(.42+.10*r)-q*1.3*u,e[1]+.06*r,e[2]+.05+k*(.20+.08*r)+q*2.1*u,q*(1-.72*u)])});
  const x=.475+st,y=.64+.03*S(g+.5);P.hx=x;P.hy=y;P.head=[[x-.03,0,y+.01,.140],[x+.01,0,y,.138],[x+.05,0,y-.018,.118],[x+.085,0,y-.036,.094],[x+.115,0,y-.046,.076],[x+.140,0,y-.052,.064],[x+.160,0,y-.056,.055],[x+.172,0,y-.058,.048]];
  P.cheek=[-1,1].map(s=>[[x-.04,s*.05,y-.04,.105],[x-.085,s*.10,y-.075,.085],[x-.135,s*.125,y-.10,.055]]);P.ear=[-1,1].map(s=>[[x-.045,s*.075,y+.075,.072],[x-.055,s*.100,y+.135,.064],[x-.068,s*.116,y+.185,.050],[x-.078,s*.124,y+.222,.034]]);return P}
// draws it as living fire: at(forward, side, up) gives the place on the picture and how many of its dots are a metre there. her(name): the place of one of her joints on the picture (FOX_HER); with it every piece of the fox has its place on her body too.
// turn(part,u) 0 to 1: how far that piece has flowed from her body to the fox, burn(part,u) 0 to 1: how much of it is on fire yet. The heat of every piece goes on a small sheet, moving noise tears its edge into licks that stream up and back (toward back, a place on the picture), and the colours of her painted flames follow the heat. wild 0 to 1: a restless edge while the shape flows
const FOX_HUE=(()=>{const S=[[0,150,22,6,0],[.07,176,30,8,.55],[.14,204,44,10,.95],[.30,240,86,18,1],[.48,255,132,34,1],[.66,255,180,62,1],[.82,255,222,112,1],[1,255,247,204,1]],o=new Uint8ClampedArray(1024);for(let i=0;i<256;i++){const h=i/255;let k=0;while(k<S.length-2&&h>S[k+1][0])k++;const a=S[k],b=S[k+1],u=(h-a[0])/(b[0]-a[0]);for(let j=0;j<4;j++)o[i*4+j]=(a[j+1]+(b[j+1]-a[j+1])*u)*(j>2?255:1)}return o})();
const FOX_HER=['Hip','Spine02','NeckTwist01','Head','L_Ear','R_Ear','L_Upperarm','L_Forearm','L_Hand','R_Upperarm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot','Tail1','Tail2','Tail3','Tail4'];
// her body as the same pieces: part(name, u) gives [x, y, size] on the picture. m: dots a metre
function foxHer(J,m){const q=n=>{const o=J(n);return[o.x,o.y]},mid=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],line=(P,r)=>u=>{const v=u*(P.length-1),i=Math.min(P.length-2,v|0),f=v-i;return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f,(r[i]+(r[i+1]-r[i])*f)*m]},
    h=q('Head'),le=q('L_Ear'),re=q('R_Ear'),H=mid(h,mid(le,re,.5),.6),ear=e=>line([mid(H,e,.7),e,mid(H,e,1.9)],[.12,.11,.03]),limb=(a,b,c,r)=>line([q(a),q(b),q(c)],r),t3=q('Tail3'),t4=q('Tail4');
  return{body:line([q('Hip'),q('Spine02'),q('NeckTwist01')],[.17,.165,.12]),brush:line([q('Tail1'),q('Tail2'),t3,t4,mid(t3,t4,1.9)],[.07,.12,.155,.14,.03]),head:line([H,mid(H,h,.35)],[.255,.21]),ear:[ear(le),ear(re)],cheek:[line([H,mid(H,le,.5)],[.19,.13]),line([H,mid(H,re,.5)],[.19,.13])],
    leg:[limb('L_Upperarm','L_Forearm','L_Hand',[.085,.075,.08]),limb('L_Thigh','L_Calf','L_Foot',[.115,.09,.095]),limb('R_Upperarm','R_Forearm','R_Hand',[.085,.075,.08]),limb('R_Thigh','R_Calf','R_Foot',[.115,.09,.095])],blade:J('tip')&&line([q('R_Hand'),mid(q('R_Hand'),q('tip'),.55),q('tip')],[.08,.11,.05])}}
const foxSheet={};let foxWave=null;
function foxNoise(){// smooth noise that repeats after 64 dots, two sizes of waves
  const R=n=>Array.from({length:n*n},()=>Math.random()),o=new Float32Array(4096);for(const[n,w]of[[8,.65],[16,.35]]){const g=R(n);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const u=x*n/64,v=y*n/64,i=u|0,j=v|0,s=f=>f*f*(3-2*f),a=s(u-i),b=s(v-j),G=(p,q)=>g[q%n*n+p%n];o[y*64+x]+=w*2*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b-.5)}}return o}
function foxDraw(c,t,at,s,{her=null,turn=()=>1,burn=()=>1,wild=0,tails=1}={}){const F=foxFire(t,tails),row=p=>p.map(([x,z,y,r])=>{const o=at(x,z,y);return[o.x,o.y,r*s*o.m,o.m]});
  const G0=her&&foxHer(her,s*at(0,0,.4).m),
    // a piece on its way from her body to the fox
    flow=(L,part,g)=>G0?L.map((p,i)=>{const u=i/(L.length-1),k=turn(part,u),o=g(u);return[o[0]+(p[0]-o[0])*k,o[1]+(p[1]-o[1])*k,(o[2]+(p[2]-o[2])*k)*(.72+.28*burn(part,u)),p[3],burn(part,u)]}):L,
    body0=row(F.body),head0=row(F.head),fine=(p,n)=>row(Array.from({length:n},(_,i)=>{const u=i/(n-1)*(p.length-1),j=Math.min(p.length-2,u|0);return p[j].map((a,q)=>a+(p[j+1][q]-a)*(u-j))})),m=body0[8][3],M=s*m,body=flow(body0,'body',G0&&G0.body),brush=F.brush.map(p=>flow(row(p),'brush',G0&&G0.brush)),head=flow(head0,'head',G0&&G0.head),ear=F.ear.map((p,i)=>flow(fine(p,13),'ear',G0&&G0.ear[i])),cheek=F.cheek.map((p,i)=>flow(row(p),'head',G0&&G0.cheek[i])),
    leg=F.leg.map((l,j)=>flow(fine(l.p,25).map((q,i)=>(q[2]*=i>22?1-(i-22)*.1:1,q)),j%2?'hind':'fore',G0&&G0.leg[j])).sort((a,b)=>a[12][3]-b[12][3]),
    blade=G0&&G0.blade&&turn('fore',1)<1?[Array.from({length:12},(_,i)=>{const u=i/11,o=G0.blade(u),h=G0.blade(0),k=turn('fore',1);return[o[0]+(h[0]-o[0])*k,o[1]+(h[1]-o[1])*k,o[2]*(1-k),m,burn('blade',u)]})]:null;
  const free=F.loose.map(l=>row(l).map(p=>(p[4]=turn('brush',1),p)));
  // the square of the picture it fills
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of[body,...brush,...free,head,...ear,...leg,...(blade||[])])for(const[x,y,r,,b=1]of p){if(r<.3||b<.02)continue;x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r)}
  // a finer sheet when it is seen from close by
  const pad=.24*M,W=Math.max(x1-x0,y1-y0)+pad*2,N=W>330?176:144;if(x1<x0)return;if(!foxSheet[N]){const im=document.createElement('canvas');im.width=im.height=N;const x=im.getContext('2d');foxSheet[N]={im,x,px:x.createImageData(N,N),h:new Float32Array(N*N),g:new Float32Array(N*N)}}
  const Q=foxSheet[N],H=Q.h,G=Q.g,k=N/W,X0=(x0+x1-W)/2,Y0=(y0+y1-W)/2-.09*M;H.fill(0);
  // one part over the parts behind it: its cooler edge covers them, so legs, head and ears stay apart
  const part=(L,hot,wide=1.22)=>{for(const p of L)p.forEach(([x,y,r,,b=1],i)=>{if(r<.3||b<.02)return;const R=Math.max(1.3,r*wide*k),X=(x-X0)*k,Y=(y-Y0)*k,T=b*(typeof hot==='number'?hot:hot(i/(p.length-1)));for(let b=Math.max(0,Math.ceil(Y-R));b<=Math.min(N-1,Y+R);b++)for(let a=Math.max(0,Math.ceil(X-R));a<=Math.min(N-1,X+R);a++){const d=((a-X)**2+(b-Y)**2)/(R*R);if(d<1){const v=T*(1-d)**1.2,j=b*N+a;if(v>G[j])G[j]=v}}})},
    over=()=>{for(let j=0;j<N*N;j++){const g=G[j];if(g>0){const e=Math.min(1,g/.24);H[j]=Math.max(g,H[j]*(1-(.62-.34*wild)*e));G[j]=0}}};
  const see=(head0[7][3]-head0[0][3])/m,front=see>-.006,legs=(L,f)=>{part(L,u=>f*(.90-.50*u));over()},
    tail=()=>{for(const p of brush){part([p],u=>.62+.12*Math.sin(u*3.1)+.40*u*u);over()}},trunk=()=>{legs(leg.slice(2),1);part([body],u=>.74+.26*u);part(leg.slice(2).map(p=>p.slice(0,6)),.9);over()},
    face=()=>{part(ear,u=>.74-.34*u*u,1.45);over();part([head],u=>.60+.14*u,1.12);part(cheek,.56,1.1);over()};
  part(free,u=>.62-.2*u,1.5);over();if(blade){part(blade,.7);over()}legs(leg.slice(0,2),.62);if(front){tail();trunk();face()}else{face();trunk();tail()}
  // the noise runs up and back over it
  const o=at(0,0,.4),b=at(-1,0,.4),bx=(b.x-o.x)/M,D=Q.px.data,n=foxWave||(foxWave=foxNoise()),A=(.066+.035*wild)*M*k,hx=(head[2][0]-X0)*k,hy=(head[2][1]-Y0)*k-.08*M*k,hr=.34*M*k,ly=(at(0,0,.28).y-Y0)*k,lr=.2*M*k,q=64/(.95*M*k),v=t*120;
  const heat=(x,y)=>{const i=x|0,l=y|0;if(i<0||l<0||i>N-2||l>N-2)return 0;const f=x-i,g=y-l,z=l*N+i;return(H[z]*(1-f)+H[z+1]*f)*(1-g)+(H[z+N]*(1-f)+H[z+N+1]*f)*g},wave=(u,w)=>{const i=Math.floor(u),l=Math.floor(w),f=u-i,g=w-l,a=i&63,b=i+1&63,p=(l&63)<<6,r=(l+1&63)<<6;return(n[p+a]*(1-f)+n[p+b]*f)*(1-g)+(n[r+a]*(1-f)+n[r+b]*f)*g};
  // only the squares the fire can reach
  const B=8,NB=N/B,near=new Uint8Array(NB*NB);for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2)if(H[y*N+x]>0)for(let b=Math.max(0,(y/B|0)-5);b<=Math.min(NB-1,(y/B|0)+1);b++)for(let a=Math.max(0,(x/B|0)-3);a<=Math.min(NB-1,(x/B|0)+3);a++)near[b*NB+a]=1;D.fill(0);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!near[(y/B|0)*NB+(x/B|0)])continue;const j=(y*N+x)*4,calm=Math.min(.95,.10+.95*Math.max(0,Math.hypot(x-hx,y-hy)/hr-.62)+.6*Math.max(0,y-ly)/lr+.8*wild),along=y-x*bx*.6,u=(x+y*bx*.6)*q*.88,w=along*q*.62+v,n1=wave(u,w),n2=wave(u*1.45+37,w*1.2+21),up=(l=>1.25*l/(.6+l))(Math.max(0,n1+.12))*calm*A,
      // the piece itself with a restless edge, and the licks that stream off it
      a=heat(x+n2*A*.30*calm,y+n1*A*.30*calm),b=heat(x-bx*up*2.6+n2*A*.25*calm,y+up*3.3)*.9;let h=Math.max(a,b);
    h=h>.01?h*(1+(.45+.55*(1-Math.min(1,h/.5)))*n2):0;const e=Math.max(0,Math.min(255,h*255*Math.min(1,x/9,y/9,(N-1-x)/9,(N-1-y)/9)))*4&~3;D[j]=FOX_HUE[e];D[j+1]=FOX_HUE[e+1];D[j+2]=FOX_HUE[e+2];D[j+3]=FOX_HUE[e+3]}
  Q.x.putImageData(Q.px,0,0);c.save();c.imageSmoothingQuality='high';c.drawImage(Q.im,X0,Y0,W,W);
  // two bright eyes
  const open=(turn('head',.5)-.75)*4*burn('head',.5);if(see>-.006&&open>0){c.globalAlpha*=Math.min(1,open);const y0=at(F.hx+.18,0,F.hy-.05);for(const z of[-1,1]){const y=at(F.hx+.088,z*.078,F.hy+.024),o=at(F.hx,z*.2,F.hy);if(o.m<head0[0][3]*(1-Math.max(0,.02-see*.5)))continue;const d=y.x<y0.x?1:-1;
    for(const[w,h,f]of[[.062,.040,'#8f1c08'],[.050,.027,'#ffd75a'],[.034,.017,'#ffffff']]){const a=w*s*y.m,b=h*s*y.m;c.fillStyle=f;c.beginPath();c.translate(y.x,y.y);c.rotate(d*.42);c.moveTo(-a,0);c.quadraticCurveTo(0,-b*1.2,a,0);c.quadraticCurveTo(0,b*1.7,-a,0);c.fill();c.rotate(-d*.42);c.translate(-y.x,-y.y)}}}c.restore()}
// ---- end of the fox
// how far the change has come at the time t of her clip "ride". Fire climbs up her from her feet, her burning shape flows into the fox, head first and brush last;
// over her spot it flows back into her own shape, and the fire runs down her to the ground
const REN={GO:.36,BACK:1.24,DN:1.50,END:2.06,
  high:(p,u)=>p==='hind'?.35*(1-u):p==='brush'?.3+.15*u:p==='body'?.4+.3*u:p==='fore'||p==='blade'?.6:p==='head'?.85:1,
  late:(p,u)=>p==='head'||p==='ear'?0:p==='fore'?.15:p==='body'?.6-.5*u:p==='hind'?.65:.6+.4*u,
  turn:t=>(p,u)=>t<.9?fxSoft((t-.33-.12*REN.late(p,u))/.22):1-fxSoft((t-1.12-.10*REN.late(p,u))/.22),
  burn:t=>(p,u)=>t<.9?fxSoft((t-.08-.15*REN.high(p,u))/.11):1-fxSoft((t-1.42-.16*(1-REN.high(p,u)))/.18),
  wild:t=>Math.max(0,1-Math.abs(t-.44)/.18,1-Math.abs(t-1.30)/.20),
  // the fox speeds up in the first quarter of its time, runs evenly, and comes to rest at her spot in the last third (1.379: so that the three parts join and end at 1)
  run(t){const k=Math.min(1,Math.max(0,(t-REN.GO)/(REN.BACK-REN.GO)));return 1.379*(k<.25?k*k*2:k<.7?k-.125:.725-(1-k)**2/.6)},
  way:t=>fxSoft((t-REN.GO-.04)/(REN.BACK-REN.GO-.08)),
  up:t=>t<.8?(t>.18&&t<.62?.42*4*(t-.18)*(.62-t)/.1936:0):t<REN.BACK-.06?.46*fxSoft((t-.88)/.3):t<REN.DN?.46*(1-((t-REN.BACK+.06)/(REN.DN-REN.BACK+.06))**2):0,   // she is up there, unseen, before the fox flows back into her
 
  lift:t=>.42*fxSoft((t-REN.BACK+.16)/.18)+.30*(1-fxSoft((t-REN.GO)/.16))};
// ---- end of her change
function renHome(u,a,st){const K=[1.12,1.2,1.3][st],{GO,BACK,DN,END,way,up,run}=REN,uid=u.uid,F=RlFig3d,OFF=1.80;
  // her figure goes and comes back under the fire that covers her
  rlSfxWay(uid,'fox-up');fxLater(GO,()=>rlSfxWay(uid,'fox-run',BACK-GO));fxLater(BACK-.02,()=>rlSfxWay(uid,'fox-out',DN-BACK));fxLater(GO,()=>F.hide(uid,true));fxLater(1.34,()=>F.hide(uid,false));
  return fxHome(u,a,{down:DN,end:END,way,up,start({see,p,to}){const D=Math.hypot(to[0]-p[0],to[1]-p[1])||1,h=[(to[0]-p[0])/D,(to[1]-p[1])/D],n=[-h[1],h[0]],
      // a place on her way home: how far along, and metres forward, to the side and up from there
      pt=(k,x=0,z=0,y=0)=>{const s=.22*Math.sin(k*6.283)*Math.sin(Math.PI*k)+z,o=see(p[0]+h[0]*(D*k+x*M_)+n[0]*s*M_,p[1]+h[1]*(D*k+x*M_)+n[1]*s*M_);return{x:o.x,y:o.y-y*o.m,m:o.m}};
      const draw=(c,t)=>{const k=run(t),turn=REN.turn(t),burn=REN.burn(t),glow=burn('body',.5)*(t<.9?1:turn('body',.5)),o=pt(k),lift=REN.lift(t),s=fxSpot(uid),e=s&&s.w/240,her=s&&F.mark(uid,0)?q=>{const i=FOX_HER.indexOf(q),b=F.mark(uid,i<0?FOX_HER.length:i);return{x:s.x+b[0]*e,y:s.y-(12+b[1])*e}}:null;
        c.save();c.globalAlpha=.42*glow;c.translate(o.x,o.y);c.scale(1,.34);fxPic(c,FX_DOT.fox0,0,0,1.25*K*o.m);c.restore();
        foxDraw(c,t,(x,z,y)=>pt(k,x*K,z*K,y*K+lift),K,{her,turn,burn,wild:REN.wild(t),tails:st+1})};
      // over her figure while it covers her. In between it runs behind her own team; on the other side of the field it runs toward the viewer
      const leg=(from,to,floor)=>fxAdd(to-from,from,(c,u,dt,t)=>{if(u<1)draw(c,t+from)},null,floor),half=u.side?.50:GO+.34;leg(.08,half);leg(half,1.14,true);leg(1.14,OFF);
      // it leaves burning prints, embers fly off its brush
      let tk=0,tr=0;fxAdd(BACK-GO-.1,GO+.1,(c,_,dt,t)=>{t+=GO+.1;const k=run(t);tk+=dt;tr+=dt;while(tk>.055){tk-=.055;const q=pt(k,vR(-.5,-.1),vR(-.13,.13));renFlame(q,vR(.14,.24)*q.m,vR(.4,.6),0,0,true)}while(tr>.022){tr-=.022;const q=pt(k,vR(-1.1,-.5)*K,vR(-.1,.1),vR(.35,.65)*K);fxSparks('ember',q,1,q.m,{speed:.7,life:.6,size:.06,g:-.4,floor:true})}},null,true);
      fxLater(GO-.04,()=>{const q=pt(0,0,0,.7);renEmbers(q,10,q.m,2)});fxLater(1.40,()=>{const q=pt(1,0,0,.7);renEmbers(q,12,q.m,2)})},
    land(){F.hide(uid,false);const s=fxSpot(uid);if(!s)return;renEmbers(s,8,s.m,1.4,true);rlbShake(false)}}).finally(()=>F.hide(uid,false))}
// Ember Slash: she runs in with fire on the blade, cuts, and leaves the target burning
async function renSlash(u,e,st,after){const s=fxSpot(u.uid);if(s)renTrail(u.uid,fxDir(u),s.m,1.2);const R=await fxRunIn(u,e.t[0],0,{reach:.98,lead:.27,early:.18});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.24,.72);
  renBurst(p,m,false);const h=[1.1,1.2,1.35][st]*m*.94;fxAdd(.32,0,(c,u)=>fxPic(c,'ren-slash',p.x+d*.02*m,p.y-.08*m,h*(.75+u*.4),{d,r:1.35,a:1-u*u}));rlbShake(false);
  if(fxAfter(after,q.uid,'burn'))fxLater(.12,()=>renBurn(q,1.5));if(s)rlArenaBack[u.uid]=rlbDelay(430).then(()=>renHome(u,s,st));else R.home();await rlbDelay(90);return true}
// Foxfire Bolt: fire gathers on the blade and flies at the target; it blows up a burning one
async function renBolt(u,e,st,after){const q=fxSpot(e.t[0]),s=fxSpot(u.uid),d=fxDir(u),lead=.75,far=!u.side;if(!q||!s)return false;RlFig3d.move(u.uid,1,lead);   // far: seen from behind, her blade and its fire are on her other side
  for(let t=0;t<lead-.05;t+=.045)fxLater(t,()=>{const p=fxHand(u.uid,d);if(!p)return;const a=vR(0,6.283),r=.5*(1-t/.85)*s.m;fxGlow('ember',{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r},.16*s.m,.25,0,far);renFlame({x:p.x+vR(-.1,.1)*s.m,y:p.y+.1*s.m},(.12+.24*t/.72)*s.m,.26,.25*s.m,0,far)});
  await rlbDelay(lead*1000);const a=fxHand(u.uid,d);if(!a)return true;const m=q.m,b=fxAt(q,d,-.2,.8),hot=after.some(x=>x.k==='det'),H=[.8,.9,1.05][st]*.62*m;fxGlow('fire',a,1.1*m,.18,0,far);renEmbers(a,10,m,2,far);
  return new Promise(res=>{let k=0;fxShot('fireball',a,b,H*1.35,{time:.38,ax:.72,past:far,trail:(p,dt,bk)=>{k+=dt;while(k>.03){k-=.03;renFlame({x:p.x-d*vR(.1,.4)*m,y:p.y+vR(-.05,.2)*m},vR(.16,.32)*m,.32,.35*m,0,bk);fxSparks('ember',{x:p.x-d*.2*m,y:p.y},1,m,{speed:.6,life:.55,size:.05,g:-.4,floor:bk})}},
    onHit:()=>{renBurst(b,m,hot);if(hot)fxRing(q,1.7,.45,'#ff8a3a',m);rlbShake(hot);res(true)}})})}
// Flame Ward: she spins a ring of fire, and a dome of heat closes over each ally with flames around their feet
async function renWard(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),lead=.8,dur=2.1;if(!T.length)return false;const s=fxSpot(u.uid);RlFig3d.move(u.uid,2,lead);
  for(let t=.35;t<lead+.1;t+=.03)fxLater(t,()=>{const a=(t-.35)*13;renFlame({x:s.x+d*Math.cos(a)*.95*s.m,y:s.y+Math.sin(a)*.95*s.m*FX_FLAT},.46*s.m,.6,0,0,Math.sin(a)<0)});renTrail(u.uid,d,s.m,lead+.15);
  await rlbDelay(lead*1000);rlbShake(false);
  T.forEach((q,i)=>{const m=q.m,D=i*.1,w=.8*m,h=1.5*m;fxRing(q,1.7,.55,'#ff9a45',m,D);fxLater(D,()=>{fxGlow('fire',{x:q.x,y:q.y-.4*m},1.7*m,.3);renEmbers({x:q.x,y:q.y-.1*m},12,m,2.6)});
    for(let t=0;t<dur-.4;t+=.06)fxLater(D+t,()=>{const a=vR(0,6.283);renFlame({x:q.x+Math.cos(a)*w,y:q.y+Math.sin(a)*w*FX_FLAT},vR(.3,.52)*m*(1+st*.1),.6,0,0,Math.sin(a)<0)});
    fxAdd(dur,D,(c,k,dt,t)=>{const f=Math.min(1,t*5,(dur-t)*3),g=c.createRadialGradient(q.x,q.y-h*.42,w*.35,q.x,q.y-h*.42,h*.62);g.addColorStop(0,'rgba(255,120,40,0)');g.addColorStop(.75,'rgba(255,130,45,.16)');g.addColorStop(1,'rgba(255,190,90,.6)');
      c.globalCompositeOperation='lighter';c.globalAlpha=f*(.85+.15*Math.sin(t*7));c.fillStyle=g;c.beginPath();c.ellipse(q.x,q.y,w,w*FX_FLAT,0,0,Math.PI);c.ellipse(q.x,q.y,w,h,0,Math.PI,6.283);c.fill();c.globalCompositeOperation='source-over';fx3Draw(c,'aura-fire',t*1.2%1,q,m*1.02,{a:f})})});
  await rlbDelay(550);return true}

/* ---------- Chime: his arena page (sound rings, porcelain shards, floor rings) ---------- */
// a flying ring of sound: seen from the side it is narrow, and it grows as it goes
const chimeWave=(a,b,time,r0,r1,delay,end)=>fxAdd(time,delay,(c,u,dt,t)=>{const p=fxMix(a,b,u),r=r0+(r1-r0)*u;c.translate(p.x,p.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.scale(.4,1);fxPic(c,'halo',0,0,r*2.5,{k:t*1.6%1,a:1-u*.4})},end);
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
  fxRing(a,3.2*K,.85,'sound',m);fxRing(a,2.2*K,.9,'gold',m,.12);
  // rings of sound around him, one above the other
  for(let j=0;j<3;j++)fxAdd(.6,j*.12,(c,u,dt,t)=>{const r=(.2+(1.9+j*.3)*K*u)*m;fxPic(c,'halo',a.x,a.y-(.6+j*.15)*m,r*2.5,{k:t*1.4%1,flat:FX_FLAT,a:1-u})});
  chimeBits({x:a.x,y:a.y-.7*m},10,m,1.8,a.y);
  // one great ring of sound rolls to the middle of the row, as wide as the row when it gets there, and rings through everyone at once
  const R=fxRow(T),to={x:R.x,y:R.y-.55*R.m},w=Math.max(1.2*K*m,R.len*.5+.7*m),from=p||a;
  return new Promise(res=>{for(let j=0;j<3;j++)fxAdd(.5,j*.1,(c,u)=>{const e=fxEase(u)*.5+u*.5,o=fxMix(from,to,e),rx=(.2*m+(w-.2*m)*e)*(1-j*.14);c.globalAlpha=Math.min(1,u*8)*(1-.45*u);
      c.translate(o.x,o.y);c.scale(1,FX_FLAT*.8);fxPic(c,'halo',0,0,rx*2.5,{k:(u*.8+j*.3)%1,a:.95})},j?null:()=>{T.forEach(q=>chimeHit({x:q.x,y:q.y-.8*q.m},q.m,st>0,q.y));res(true)})})}

/* ---------- Brontos: the drawn lightning, used only where his 3D one (renbattle/fx) did not load ---------- */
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
// Tempest Drive: he runs to the middle of the enemies and slams the ground; lightning strikes all of them at the same moment
async function brTempest(u,e,st){const R=await fxRunIn(u,e.t[0],2,{reach:1.5,lead:.95,early:.5,after:.6,mid:e.t});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.15,1.3][st],g=fxAt(q,d,-.7,0),T=[...new Set(e.t)].map(fxSpot).filter(Boolean);
  fxGlow('volt',{x:g.x,y:g.y-.4*m},2.2*m,.28);fxRing(g,5.5*K,.7,'#9fe6ff',m);fxRing(g,3.6*K,.9,'#3b78cf',m);brSmoke(g,10,m,.6);fxSparks('volt',g,26,m,{speed:4,life:.7,size:.09});rlbShake(true);
  for(let j=0;j<8;j++){const a=j/8*6.283;brBolt({x:g.x,y:g.y-.08*m},{x:g.x+Math.cos(a)*1.6*K*m,y:g.y+Math.sin(a)*1.6*K*m*FX_FLAT},.34,.4,.018*m)}
  for(const o of T)brBolt({x:g.x,y:g.y-.08*m},{x:o.x,y:o.y-.05*o.m},.4,.3,.03*m*K);
  return new Promise(res=>fxLater(.18,()=>{for(const o of T){const top={x:o.x+vR(-.3,.3)*m,y:-20};brBolt(top,o,.4,.16,.05*m*K);brBolt(top,o,.34,.24,.025*m*K);fxGlow('volt',o,2*m,.3);fxRing(o,1.2,.5,'#9fe6ff',o.m);brHit(brChest(o),o.m,true)}R.home();res(true)}))}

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
    fxAdd(.25,0,(c,f,dt)=>{const p=fxMix(a,b,f);k+=dt;while(k>.02){k-=.02;renFlame({x:p.x-d*vR(0,.12)*m,y:p.y+vR(-.02,.1)*m},.15*m*K,.24,.1*m)}fxPic(c,'fireball',p.x,p.y,.4*m*K,{r:Math.abs(an)>Math.PI/2?Math.PI-an:an,d:Math.abs(an)>Math.PI/2?-1:1,ax:.72});c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.fire,p.x,p.y,.36*m*K)},()=>{
      const big=i===2&&hot;renBurst(b,m*.85,big);rlbShake(big);if(i<2)return;if(big){wickSplat(b,14,m,q.y+.05*m,1.1);fxRing(q,1.6,.45,'#ff8a3a',m)}if(fxAfter(after,q.uid,'burn'))renBurn(q,1.5);res(true)})})))}
// Flame Flick: he whips his head round; a wall of fire rolls off his flame and over every enemy
async function wickFlick(u,e,st,after){const T=e.t.map(fxSpot).filter(Boolean).sort((a,b)=>a.y-b.y),s=fxSpot(u.uid),d=fxDir(u),lead=.8;if(!T.length||!s)return false;const m=s.m,K=[1,1.12,1.25][st];RlFig3d.move(u.uid,2,lead);
  // fire trails behind the flame while it whips
  fxLater(lead-.14,()=>fxAdd(.42,0,()=>{const p=wickFire(u.uid,d);if(p)for(let i=0;i<2;i++)renFlame({x:p.x+vR(-.05,.05)*m,y:p.y+vR(0,.12)*m},vR(.26,.36)*m,.26,.3*m)}));
  await rlbDelay(lead*1000);const a=wickFire(u.uid,d);if(a){fxGlow('fire',a,1.4*m,.22);renEmbers(a,10,m,2.2)}rlbShake(false);
  // the fire runs from his wick to every enemy as one soft stream each, bright near him and dark red at its end, and all of them catch fire at the same moment
  const C=[['#fff0a0',.7],['#ff8a1c',.3],['#c8320c',.05]].map(([c,w])=>fxTone(c,w)),dur=.6,go=.34;let owed=0,i=0;
  fxAdd(dur,0,(c0,k0,dt)=>{owed+=dt*Math.min(170,60+T.length*32);const o=wickFire(u.uid,d);if(!o)return;while(owed>1){owed--;const q=T[i++%T.length],b={x:q.x+vR(-.3,.3)*q.m,y:q.y-vR(.05,.75)*q.m},via={x:(o.x+b.x)/2,y:Math.max(o.y,b.y)-vR(.1,.35)*m},z0=vR(.5,.8)*q.m*K,h=vR(.9,1.15)*go,tn=vR(-.6,.6),pic=i%4===0;
    fxAdd(h,0,(c,k)=>{const e=1-Math.pow(1-k,1.3),p=fxMix(fxMix(o,via,e),fxMix(via,b,e),e),z=z0*(.3+.8*k),al=Math.min(1,k*8)*Math.pow(1-k,.5),f=Math.max(0,Math.min(1,(k-.3)/.45));
      if(pic){fx3Draw(c,'blast-fire',.1+k*.6,p,z*.6,{a:al,r:tn});return}fxPic(c,FX_DOT[C[1]],p.x,p.y,z,{a:al*(1-f)});fxPic(c,FX_DOT[C[2]],p.x,p.y,z*1.05,{a:al*f*.8});if(k<.7){c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[C[0]],p.x,p.y,z*.75,{a:al*.55*(1-k/.7)})}})}
    if(Math.random()<dt*14)renEmbers(o,1,m,1.4)});
  return new Promise(res=>fxLater(go+.08,()=>{for(const q of T){renBurst({x:q.x,y:q.y-.45*q.m},q.m*.8*K,false);if(fxAfter(after,q.uid,'burn'))renBurn(q,1.5)}rlbShake(true);res(true)}))}

/* ---------- Burl: his arena page (logs, stakes and chips are pictures of the arena's own wood) ---------- */
fxLoad('burl',['log1','log2','log3','stake1a','stake1b','stake2a','stake2b','stake3a','stake3b','chip1','chip2','chip3']);
fxDot('wood',[[0,'rgba(214,190,150,.62)'],[.55,'rgba(190,165,125,.3)'],[1,'rgba(170,145,110,0)']]);
// sawdust that rolls out over the floor and thins away, behind the fighters unless floor is off
function burlDust(p,n,m,s=.35,out=.8,floor=true){for(let i=0;i<n;i++){const a=i/n*6.283+vR(-.25,.25),x=Math.cos(a)*out*m,y=Math.sin(a)*out*m*FX_FLAT,r=vR(.18,.48)*m;
  fxAdd(vR(.6,1),0,(c,u)=>{const e=1-(1-u)*(1-u);fxPic(c,FX_DOT.wood,p.x+x*e*.4,p.y+y*e*.4-r*u*.7,s*2*m*(.45+u*1.2),{a:.7*(1-u)})},null,floor)}}
const burlChips=(p,n,m,v=2,floor)=>fxBits(['burl-chip1','burl-chip2','burl-chip3'],p,n,m,{out:[.2*v,.9*v],up:[.35*v,1.15*v],size:[.035,.06],life:[.7,1.2],spin:14,floor,g:7});
// the sweep of air behind the trunk's thick end, while it swings (from and to: seconds from now; floor: drawn behind the fighters)
function burlSweep(uid,d,from,to,m,floor){const H=[];let t0=0;fxAdd(to-from+.16,from,(c,u,dt,t)=>{for(const h of H)h.t+=dt;while(H.length&&H[H.length-1].t>.16)H.pop();const p=t<to-from&&fxHand(uid,d);if(p)H.unshift({x:p.x,y:p.y,t:0});
  // one band, wide and bright at the trunk, thin at its end
  if(H.length<2)return;const w=.13*m,E=H.map((h,i)=>{const p=H[Math.max(0,i-1)],q=H[Math.min(H.length-1,i+1)],l=Math.hypot(q.x-p.x,q.y-p.y)||1,k=w*(1-h.t/.16);return[h,-(q.y-p.y)/l*k,(q.x-p.x)/l*k]});
  const side=(L,v)=>{for(let i=1;i<L.length;i++){const[h,x,y]=L[i-1],[g,X,Y]=L[i],a=h.x+x*v,b=h.y+y*v;if(i<2)c.lineTo(a,b);c.quadraticCurveTo(a,b,(a+g.x+X*v)/2,(b+g.y+Y*v)/2);if(i===L.length-1)c.lineTo(g.x+X*v,g.y+Y*v)}};
  c.fillStyle='rgba(255,238,205,.28)';c.beginPath();side(E,1);side([...E].reverse(),-1);c.fill()},null,floor)}
// his way home: he stamps a log out of the ground, hops onto it and runs on its top while it rolls home under him, facing the enemy, then hops off at his spot and it rolls on.
// The clip "ride" has the same times: stamp .24, off the ground .34, on the log .52, off it 1.36, down 1.64
fxDot('under',[[0,'rgba(18,12,10,.78)'],[.55,'rgba(18,12,10,.62)'],[.8,'rgba(18,12,10,.24)'],[1,'rgba(18,12,10,0)']]);
const BURL_LOG=.2;   // half the log's thickness in metres, as in art/fx3-log-*
const burlHome=(u,a,st)=>{const K=[1,1.05,1.1][st],r=BURL_LOG*K,H=2*r-.09,G=.26,OFF=1.36,DN=1.64,hop=(t,a,b,h)=>t>a&&t<b?h*4*(t-a)*(b-t)/(b-a)**2:0,way=t=>{const k=Math.min(1,Math.max(0,(t-.46)/(DN-.46)));return k<.25?k*k/.375:k>.75?1-(1-k)**2/.375:(k-.125)/.75};
  const up=t=>t<.52?H*fxSoft((t-.34)/.15)+hop(t,.34,.52,.10):t<OFF?H:H*(1-fxSoft((t-OFF-.05)/(DN-OFF-.05)))+hop(t,OFF,DN,.2);
  return fxHome(u,a,{down:DN,end:2.13,way,up,start({at,on,see,p,to}){const len=Math.hypot(to[0]-p[0],to[1]-p[1])||1,h=[(to[0]-p[0])/len,(to[1]-p[1])/len],mm=o=>o.m,L=len/M_;
      // the log lies across his way: how that looks from here
      const lie=k=>{const c=bhOn({p,q:to},k),e=[-h[1]*.65*M_,h[0]*.65*M_],A=see(c[0]-e[0],c[1]-e[1]),B=see(c[0]+e[0],c[1]+e[1]),[l,q]=A.x<B.x?[A,B]:[B,A];return{r:Math.atan2(q.y-l.y,q.x-l.x),w:Math.hypot(q.x-l.x,q.y-l.y)/1.3}};
      // it goes with him until he hops off, then rolls on, slower and slower
      const v=(way(OFF)-way(OFF-.02))/.02,go=t=>t<OFF?way(t):way(OFF)+v*.42*(1-Math.exp(-(t-OFF)/.42)),s=at(0),sgn=u.side?-1:1;
      fxLater(OFF*.35,()=>rlSfxWay(u.uid,'log-roll',DN-OFF*.35));fxLater(G,()=>{rlSfxWay(u.uid,'log-up');rlbShake(false);burlDust(s,8,s.m,.32,.9);burlChips(s,8,s.m,1.6,s.y)});let tk=0;
      fxAdd(2.15,G,(c,_,dt,t)=>{t+=G;const k=go(t),q=on(k),{r:tilt,w}=lie(k),rise=fxBack(Math.min(1,(t-G)/.2)),R=r*q.m,gone=Math.max(0,(t-2)/.4),i=((Math.floor(sgn*k*L/r/6.283*12)%12)+12)%12;
        // it comes up out of a line on the floor
        c.save();if(t<G+.2){c.beginPath();c.rect(q.x-q.m,q.y-2*q.m,2*q.m,2*q.m+R*.25);c.clip()}else{// its shadow: a wide soft one on the floor, and a dark one close under it, where it touches
          c.save();c.translate(q.x,q.y);c.rotate(tilt);for(const[y,W,H,f]of[[.10,.86,1.15,.85],[-.02,.74,.46,1]]){c.save();c.translate(0,y*R);c.scale(w*K*W/(R*H),1);fxPic(c,FX_DOT.under,0,0,2*R*H,{a:f*(1-gone)});c.restore()}c.restore()}
        fx3Draw(c,'log-'+(st+1)+'#'+i,0,{x:q.x,y:q.y-R*(2*rise-1)},w*K,{r:tilt,tall:q.m/w,a:1-gone});c.restore();
        tk+=dt;if(tk>.09&&t>.6&&t<1.7){tk=0;burlDust({x:q.x+vR(-.4,.4)*q.m,y:q.y},1,q.m,.24,.3);burlChips({x:q.x+vR(-.4,.4)*q.m,y:q.y},1,q.m,.8,q.y)}},null,true)},
    land(){rlSfxWay(u.uid,'log-off');burlDust(a,8,a.m,.3,.9);rlbShake(false)}})};
// Trunk Whack: he runs in and swings the whole trunk across the target
async function burlWhack(u,e,st){const s=fxSpot(u.uid);if(!s)return false;const R=await fxRunIn(u,e.t[0],0,{reach:1.1,lead:.4,early:.2,after:.75});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.24,.72);
  burlSweep(u.uid,d,0,.18,m);fxGlow('gold',p,1.1*m,.15);burlChips(p,[14,18,22][st],m,2.6,q.y+.05*m);burlDust(p,6,m,.26,.7,false);rlbShake(true);rlArenaBack[u.uid]=rlbDelay(620).then(()=>burlHome(u,s,st));await rlbDelay(110);return true}
// Timber Toss: his stamp shakes a log loose; it hops up, and he bats it at the target
async function burlToss(u,e,st,after){const q=fxSpot(e.t[0]),s=fxSpot(u.uid),d=fxDir(u),lead=.98,pop=.56;if(!q||!s)return false;const m=s.m,n='burl-log'+(st+1),h=[.23,.26,.29][st];RlFig3d.move(u.uid,1,lead);
  const a=fxAt(s,d,.82,-.1,-.06),b=fxAt(s,d,.82,.66,-.06);await rlbDelay((lead-pop)*1000);
  rlbShake(false);burlDust(fxAt(s,d,.2,0,-.3),8,m,.32,.9);burlDust(fxAt(s,d,.82,.03,-.06),7,m,.28,.7);burlChips(fxAt(s,d,.82,.05,-.06),7,m,1.5,s.y);
  fxAdd(pop,0,(c,f)=>{const p=fxMix(a,b,f);fxPic(c,n,p.x,p.y-Math.sin(f*Math.PI)*.62*m,h*m,{r:f*6.283,a:Math.min(1,f*8)})});burlSweep(u.uid,d,pop-.1,pop+.16,m,!u.side);
  await rlbDelay(pop*1000);fxGlow('gold',b,1*m,.14);burlChips(b,9,m,2,s.y);rlbShake(false);const t=fxAt(q,d,-.2,1),K=q.m/m;let k=0,r=0;
  return new Promise(res=>fxAdd(.28,0,(c,f,dt)=>{const p=fxMix(b,t,f);p.y-=Math.sin(f*Math.PI)*.14*m;const z=m*(1+(K-1)*f);r+=26*dt;k+=dt;if(k>.025){k=0;fxGlowDust(p,.44*z)}fxPic(c,n,p.x,p.y,h*z,{r})},()=>{
    fxGlow('gold',t,1.2*q.m,.16);burlChips(t,[12,15,18][st],q.m,2.4,q.y+.05*q.m);rlbShake(true);
    // the log bounces off and rolls to a stop
    let x=t.x,y=t.y,vx=vR(.5,.9)*(Math.random()<.5?-1:1)*q.m,vy=-1.6*q.m,o=r;const fl=q.y+.1*q.m;fxAdd(1.7,0,(c,f,dt)=>{vy+=7*q.m*dt;x+=vx*dt;y+=vy*dt;if(y>fl){y=fl;vy=Math.abs(vy)>.6*q.m?-vy*.35:0;vx*=Math.max(0,1-3*dt)}o+=vx/q.m*9*dt;fxPic(c,n,x,y,h*q.m,{r:o,a:f>.8?(1-f)/.2:1})});res(true)}))}
const fxGlowDust=(p,z)=>fxAdd(.3,0,(c,u)=>fxPic(c,FX_DOT.wood,p.x,p.y,z*(1-u*.4),{a:.6*(1-u)}));
// Quick Barricade: he slams the ground, and gnawed stakes shoot up in a curved wall before each of his team (lower on the far side, so their faces show)
async function burlWall(u,e,st){const T=e.t.map(fxSpot).filter(Boolean),s=fxSpot(u.uid),d=fxDir(u),lead=.65,dur=2.5;if(!T.length||!s)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);
  rlbShake(true);burlDust(fxAt(s,d,-.45,0),12,s.m,.42,1.1);fxRing(s,1.1,.4,'#d8b070',s.m);const N=7+2*st;
  T.forEach((q,j)=>{const m=q.m,far=j*.05;for(let i=0;i<N;i++){const v=(i-(N-1)/2)/((N-1)/2),a=v*(.87+.08*st),h=(.86+.09*st+.12*Math.sin(i*2.3)-.1*Math.abs(v))*m*(u.side?.72:1),p=fxAt(q,d,Math.cos(a)*.86-.1,0,Math.sin(a)*.86),go=.06+far+Math.abs(v)*.2;
    burlStake('burl-stake'+(st+1)+(i%2?'a':'b'),p,h,{life:dur-go*.4,delay:go,tilt:vR(-.05,.05),floor:p.y<q.y});fxLater(go,()=>{burlDust(p,2,m,.2,.5);burlChips(p,1,m,1.1,p.y)})}});
  await rlbDelay(420);return true}
// a stake is always whole: it slides up out of a line on the floor, and back down
function burlStake(n,p,h,{life,delay,tilt,floor}){fxAdd(life,delay,(c,u,dt,t)=>{const k=t<.2?fxBack(t/.2):t>life-.3?1-Math.pow((t-life+.3)/.3,2):1;c.beginPath();c.rect(p.x-h,p.y-h*2,h*2,h*2+h*.02);c.clip();fxPic(c,n,p.x,p.y+h*(1-k),h,{ay:.97,r:tilt})},null,floor)}

/* ---------- the treant ---------- */
// leaves shaken out of him
const treLeaves=(p,n,m,up=1)=>{for(let i=0;i<n;i++)vfxP({x:p.x+vR(-.4,.4)*m,y:p.y-vR(0,.5)*m,vx:vR(-1.6,1.6)*m,vy:-vR(.4,2.2)*up*m,ay:3*m,drag:.96,life:vR(.7,1.4),s:vR(4,8),c:rlRand(['#3f6b2a','#5d8a34','#2c4d1e','#7a5a34']),shape:'leaf',vr:7,glow:false})};
// split earth, without the glow of Crag's cracks
const treCrack=(p,size,life,delay=0)=>fxFlat(fxGround()==='frost'?'crack-snow':'crack-cold',p,size*.35,size,{life,delay,grow:.08/life,fade:.6,r:vR(0,6.3)});
// Branch Swat: he lumbers in, clubs the target sideways and tears back across it with the same hand
async function treSwat(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:.95,lead:.6,early:.1,after:u.boss?.8:1.15});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,0,.65);
  const blow=v=>{fxCloud('crag-dust',{x:p.x,y:p.y+.15*m},.75*m,{life:.45,a:.8});treLeaves(p,10,m,v);rlbShake(false)};blow(1);fxLater(.33,()=>blow(.7));
  R.home();await rlbDelay(110);return true}
// from which side he falls over the middle t of a team: straight, unless one of his roots (or a friend's champion) stands where he would. Then he comes a little from the side, where the team has more room
function treSide(u,t,face,gap,team){const T=bhThings(u);let best=face,low=1e9;for(const o of T.length?[0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1]:[0]){const[x,z]=bhVec(face+o),at=[t[0]-x*gap,t[1]-z*gap],near=Math.min(...team.map(q=>BH_AZ[q]?Math.hypot(BH_AZ[q].x-at[0],BH_AZ[q].z-at[1]):9)),d=bhInto(T,at)+Math.max(0,2.6-near)*.3+Math.abs(o)*.1;if(d<low){low=d;best=face+o}}return best}
// Timber: he walks up to the middle of the team, falls over it, and gets up again
async function treTimber(u,e){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],T=e.t.map(fxSpot).filter(Boolean),c=T.length&&bhMiddle(e.t);if(!unit||!A||!c)return false;
  const d=fxDir(u),sp=vSp(),ring=unit.querySelector('.rlb-ring'),p=[A.x,A.z],t=bhFloor(c.x,c.y),big=u.boss?1.5:u.elite?1.12:1,gap=BH.man*big*.5,face=treSide(u,t,T.length>1?bhAngle(p,t):bhStrike(u,p,t),gap,e.t),[hx,hz]=bhVec(face),to=[t[0]-hx*gap,t[1]-hz*gap];
  ring.style.visibility='hidden';const R=bhRun(u,p,to);fxDepth(unit,c.uid,R.time);bhAim(d,face,t);await R.done;A.want=face;const gone=()=>!unit.isConnected&&(F.idle(uid),true);if(gone())return true;
  const o=bhSee(...to),L=o.k*BH.man*big,m=L/1.3,x=o.x,y=o.y,at=k=>({x:x+d*L*k*BH_F[0],y:y+d*L*k*BH_F[1]}),lead=1.15;A.way={p:to,q:to,t0:0,ms:1};
  F.move(uid,1,lead);fxLater(.5,()=>treLeaves({x,y:y-L*1.2},8,m*.7,.3));await rlbDelay(lead*1000);if(gone())return true;
  for(let i=0;i<4;i++){const s=at(.2+i*.3);treCrack(s,[1,1.5,1.8,1.4][i]*m,2.3,i*.02);fxCloud('crag-dust',{x:s.x,y:s.y+.12*L},[.45,.6,.65,.75][i]*m,{life:.55,delay:i*.02,a:.55})}
  cragRocks(at(.8),14,m);treLeaves(at(.8),26,m);fxRing(at(.7),3,.7,'#c9b48a',m);rlbShake(true);
  // the ones next to the trunk are thrown off to their own side
  const near=[...T].sort((g,h)=>Math.abs(g.x-c.x)-Math.abs(h.x-c.x)).slice(0,2);
  for(const q of T)if(near.includes(q)&&Math.abs(q.x-c.x)<L*1.1){const s=q.x<c.x?-1:1;bhTall()?treThrow(q,s*.1*L,.3*L,sp):treThrow(q,s*.42*L,(s<0?-.12:.16)*L,sp)}else{treCrack(q,q.m,1.5,.08);fxCloud('crag-dust',q,.6*q.m,{life:.6,delay:.08,a:.8});cragRocks(q,4,q.m,{size:[.08,.15]})}
  const home=(async()=>{await rlbDelay(u.boss?950:1750);const way=!F.down(uid)&&fxOwnWay(u);if(way){unit.style.zIndex='';await Promise.race([way.end,rlbDelay(6000)])}else if(!F.down(uid)){const b=bhRun(u,to,p);unit.style.transition=`z-index ${b.time/sp}s linear`;unit.style.zIndex='';await b.done}bhRest(uid);if(!F.down(uid))F.idle(uid,.2);ring.style.visibility=unit.style.zIndex=unit.style.transition=''})();
  rlArenaAway[uid]=home.then(()=>{delete rlArenaAway[uid]});await rlbDelay(110);return true}
// on an upright phone they stand too close for that: there he is thrown out of the row, toward the viewer
// thrown off his feet; then he turns to his own spot and runs back to it
function treThrow(q,dx,dy,sp){const F=RlFig3d,el=document.getElementById('rlu-'+q.uid),A=BH_AZ[q.uid];if(!el||!A)return;const up=q.h*.2,N=['.rlb-spr','.rlb-shadow','.rlb-ring'].map(s=>el.querySelector(s)),run=[],p=[A.x,A.z],t=bhFloor(q.x+dx,q.y+dy),s=.5;
  F.knock(q.uid,true);N.forEach((n,i)=>run.push(n.animate([{translate:'0px 0px'},{translate:`${dx*.55}px ${dy*.55-(i?0:up)}px`,offset:.45,easing:'ease-in'},{translate:`${dx}px ${dy}px`}],{duration:430/sp,easing:'ease-out',fill:'forwards'})));
  fxLater(.42,()=>fxCloud('crag-dust',{x:q.x+dx,y:q.y+dy},.55*q.m,{life:.5,a:.8}));
  return rlArenaAway[q.uid]=(async()=>{await rlbDelay(1200);
    if(!F.down(q.uid)){F.loop(q.uid,'run',.8);A.want=bhAngle(t,p);await rlbDelay(150);N.forEach(n=>run.push(n.animate([{translate:`${dx}px ${dy}px`},{translate:'0px 0px'}],{duration:s*1000/sp,fill:'forwards'})));await rlbDelay(s*1000);F.idle(q.uid,.2)}
    else fxLater(1.8,()=>run.forEach(r=>r.cancel()));
    if(!F.down(q.uid))run.forEach(r=>r.cancel());delete rlArenaAway[q.uid]})()}

/* ---------- Brakk: his arena page. All his water was filmed there (realm-fx3.js) ---------- */
// which way he looks on the screen: 1 when his "forward" leans to the right; far: he looks away from the viewer
const brkSide=d=>{const x=d*BH_F[0];return{d:x<0?-1:1,far:d*BH_F[1]<0}};
const brkDrops=(p,n,m,v=1,floor)=>fxBits(['bead'],p,n,m,{out:[.5*v,1.9*v],up:[.6*v,2.4*v],size:[.04,.1],spin:0,g:8,floor});
// a picture of water that opens (its first 6 frames) and then keeps moving until it fades
function brkStay(n,p,m,{life=2,open=.3,floor=false,a=.95,d=1}={}){fxAdd(life,0,(c,u,dt,t)=>{const i=t<open?Math.min(5,Math.floor(t/open*6)):6+Math.floor((t-open)*9)%8,o=Math.min(1,(life-t)/.35);fx3Draw(c,n+'#'+i,0,p,m*(1+.12*(1-o)),{a:a*o,d})},null,floor)}
const brkCrown=(p,m,k=1)=>fx3('crown-wide',p,m*k,{life:.8,fout:.15,d:Math.random()<.5?-1:1});
// soaked: a puddle under him, and water that keeps running off
function brkSoak(q,life=2.4){fxAdd(life,0,(c,u,dt,t)=>fx3Draw(c,'puddle',0,q,.62*q.m*(1-Math.exp(-t*4)),{a:Math.min(1,(life-t)/.6)}),null,true);
  for(let t=.1;t<life-.5;t+=.13)fxLater(t,()=>{const a=vR(0,6.28);fxBit('bead',{x:q.x+Math.cos(a)*.27*q.m,y:q.y-vR(.45,1)*q.m},.05*q.m,{vy:0,g:6,m:q.m,life:.5,floor:q.y+Math.sin(a)*.1*q.m})})}
// his way home: a bubble closes round him, lifts him off his feet and carries him back to his spot while he turns round once in it, and bursts as he lands, facing the enemy.
// The clip "ride" has the same times: off the ground at BRK_UP, down at BRK_DOWN. landed: what happens as his feet touch his own spot
const BRK_UP=.3,BRK_DOWN=1.28;
const brkHome=(u,a,st,landed)=>{const K=[1,1.05,1.12][st],R=.87*K,up=t=>.5*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-BRK_UP+.04)/(BRK_DOWN-BRK_UP+.04))))**.85;
  return fxHome(u,a,{down:BRK_DOWN,end:1.84,way:t=>fxSoft((t-BRK_UP)/(BRK_DOWN-BRK_UP)),up,
    // the bubble: it closes from the floor up, trembles as it leaves the ground, drips on the way and is pressed flat for a moment before it bursts
    start({at}){const s=at(0);rlSfxWay(u.uid,'bubble-up');fxLater(BRK_UP,()=>rlSfxWay(u.uid,'bubble-ride',BRK_DOWN-BRK_UP-.05));fx3('swell',s,.85*s.m*K,{life:.42,delay:.02,floor:true,back:true});fxLater(BRK_UP,()=>{fx3('swell',s,.7*s.m*K,{life:.55,floor:true});brkDrops(s,7,s.m,.7,s.y)});let tk=0;
      fxAdd(BRK_DOWN+.05,.04,(c,_,dt,t)=>{t+=.04;const q=at(t),e=Math.max(0,t-BRK_DOWN),w=.055*Math.sin((t-BRK_UP)*15)*Math.exp(-Math.abs(t-BRK_UP)*2.6)*(t>.2?1:0)-.13*Math.exp(-(((t-BRK_DOWN)/.07)**2)),i=t<BRK_UP?Math.min(5,Math.floor((t-.04)/(BRK_UP-.04)*6)):6+Math.floor((t-BRK_UP)*9)%8,r=R*(1+2.2*e),y=q.y-(up(t)+R*(.78+w))*q.m;
        fx3Draw(c,'bubble#'+i,0,{x:q.x,y},q.m*r*(1-w*.6),{a:1-e/.09,tall:(1+w)/(1-w*.6)});tk+=dt;if(t>BRK_UP+.1&&t<BRK_DOWN-.15&&tk>.07){tk=0;brkDrops({x:q.x+vR(-.3,.3)*q.m,y:y+R*.9*q.m},1,q.m,.25,q.y)}})},
    land(){rlSfxWay(u.uid,'bubble-pop');brkCrown(a,a.m,.62*K);fx3('swell',a,.95*a.m*K,{life:.65,floor:true});brkDrops({x:a.x,y:a.y-.7*a.m},[14,17,20][st],a.m,1,a.y+.05*a.m);rlbShake(false);if(landed)fxLater(.14,landed)}})};
// Clawguard: he runs in and bashes with the back of his claw. Back on his own spot, a scallop shell of water opens in front of him
async function brkGuard(u,e,st){const uid=u.uid,a=fxSpot(uid),R=await fxRunIn(u,e.t[0],0,{reach:1.02,lead:.4,early:.3,after:.5});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.09,1.19][st],p=fxAt(q,d,-.24,.85);
  fxGlow('teal',p,1.4*m*K,.18);brkDrops(p,[16,20,24][st],m,1.15,q.y+.05*m);brkCrown(q,m,.62*K);fx3('swell',q,.7*m*K,{life:.6,floor:true});rlbShake(true);
  rlArenaBack[uid]=rlbDelay(500).then(()=>brkHome(u,a,st,()=>{const s=fxSpot(uid);if(!s||RlFig3d.down(uid)||!rlUI().b)return;bhAim(d,bhHome(u.side),[BH_AZ[uid].x,BH_AZ[uid].z]);const far=!u.side,g=fxAt(s,d,far?.32:.5,0);brkStay('scallop',g,s.m*1.12*K,{life:2.1,floor:far,a:1});brkDrops(g,6,s.m,.7,g.y)}));
  await rlbDelay(110);return true}
// Brine Snap: the claw reaches out, two jaws of water shut on the target together with it, and leave it soaked
async function brkSnap(u,e,st,after){const a=fxSpot(u.uid),R=await fxRunIn(u,e.t[0],1,{reach:1.13,lead:.36,early:.24,after:.75});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.09,1.19][st],p=fxAt(q,d,-.04,.74),w=brkSide(d);
  fx3('bite',p,m*1.2*K,{life:.78,d:w.d});await rlbDelay(110);fxGlow('teal',fxAt(q,d,-.2,.72),1.5*m*K,.18);brkDrops(p,[16,20,24][st],m,1.2,q.y+.05*m);fxLater(.12,()=>brkCrown(q,m,.42*K));fx3('swell',q,.95*m*K,{life:.7,floor:true});rlbShake(true);if(fxAfter(after,q.uid,'soak'))fxLater(.2,()=>brkSoak(q));
  rlArenaBack[u.uid]=rlbDelay(450).then(()=>brkHome(u,a,st));await rlbDelay(90);return true}
// Riptide Lunge: water gathers round his feet, a breaker lifts him and carries him straight to the target, and crashes over it.
// The team gets a dome of water; the target is pulled back a little
async function brkLunge(u,e,st,after){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],a=fxSpot(uid),q=fxSpot(e.t[0]);if(!unit||!A||!a||!q)return false;
  const d=fxDir(u),sp=vSp(),K=[1,1.09,1.19][st],N=['.rlb-spr','.rlb-shadow'].map(s=>unit.querySelector(s)),ring=unit.querySelector('.rlb-ring'),p=[A.x,A.z],t=bhFloor(q.x,q.y),kt=bhSee(...t).k,o0=bhSee(...p),sc=kt/o0.k,{face,gap}=fxStop(u,2,t,1.18*(a.m*sc*.7+q.m*.3)/kt,bhStrike(u,p,t),q.uid),[hx,hz]=bhVec(face),to=[t[0]-hx*gap,t[1]-hz*gap],W=bhRound({p,q:to,c:bhBend(p,to,face)},bhThings(u,q.uid),face),go=bhAlong(W,0);
  const lead=1.36,t0=.5,T=.84,ease=k=>k*k*(3-2*k),at=k=>bhSee(...bhOn(W,k));ring.style.visibility='hidden';A.want=go;A.hold=performance.now()+3000;bhAim(d,go,p);const way=brkSide(d);
  F.move(uid,2,lead);for(let i=0;i<2+(st>1);i++)fx3('swell',a,(1.15-.2*i)*a.m*K,{life:.42,delay:.05+i*.13,floor:true,back:true,d:i%2?-1:1});
  await rlbDelay(t0*1000);if(!unit.isConnected)return true;
  // the ride: straight to the target, lifted by the crest
  const n=16,run=N.map((x,i)=>{x.style.transformOrigin=i?'50% 50%':'50% 100%';return x.animate(Array.from({length:n+1},(_,j)=>{const k=ease(j/n),o=at(k),up=i?0:.2*Math.sin(Math.PI*j/n)**.8*a.m*o.k/o0.k;return{transform:`translate(${(o.x-o0.x).toFixed(1)}px,${(o.y-o0.y-up).toFixed(1)}px) scale(${(o.k/o0.k).toFixed(3)})`}}),{duration:T*1000/sp,fill:'both'})});
  (A.runs||[]).forEach(r=>r.cancel());A.runs=run;A.way={...W,t0:performance.now(),ms:T*1000/sp};fxDepth(unit,q.uid,T);brkCrown(a,a.m,.6*K);brkDrops(a,10,a.m,1,a.y+4);rlbShake(false);
  const tail=way.far?'-back':'',wave=(c,k,h,f,al)=>{const o=at(k),m=a.m*o.k/o0.k*K,g={x:a.x+o.x-o0.x+d*.3*m*BH_F[0],y:a.y+o.y-o0.y+d*.3*m*BH_F[1]};fx3Draw(c,'breaker'+tail+'#'+f,0,g,m*(.5+.5*h),{d:way.d,tall:Math.max(.05,h),a:al});return[g,m]};let foam=0;
  fxAdd(T,0,(c,k,dt,t)=>{const[g,m]=wave(c,ease(k),fxEase(Math.min(1,t/.28)),Math.floor(t*22)%10,1);foam+=dt;while(foam>.035){foam-=.035;brkDrops({x:g.x+vR(-.8,.8)*m,y:g.y-vR(.2,.75)*m},1,m,.55)}},null,way.far);
  await rlbDelay(T*1000);if(!unit.isConnected)return true;fxClose(unit,q.uid,[to[0]+hx*gap*.4,to[1]+hz*gap*.4]);A.want=face;A.way={p:to,q:to,t0:0,ms:1};
  // it breaks over the target
  const o=at(1),m=q.m,h={x:a.x+o.x-o0.x,y:a.y+o.y-o0.y},g={x:h.x+d*.3*m*BH_F[0],y:h.y+d*.3*m*BH_F[1]};fx3('breaker-crash'+tail,g,a.m*sc*K,{life:.7,d:way.d,floor:way.far});
  fxGlow('teal',{x:q.x,y:q.y-.6*m},1.9*m*K,.2);brkCrown(q,m,1.05*K);fx3('swell',q,1.35*m*K,{life:.85,floor:true});fx3('swell',q,.8*m*K,{life:.7,delay:.12,floor:true,d:-1});brkDrops({x:q.x,y:q.y-.3*m},[26,32,38][st],m,1.6,q.y+.05*m);rlbShake(true);if(fxAfter(after,q.uid,'soak'))fxLater(.25,()=>brkSoak(q));
  fxLater(.3,()=>{for(const s of fxTeam(u))if(s.uid!==uid){brkStay('dome',s,s.m*.72*K,{life:2.1,open:.42});fx3('swell',s,.7*s.m,{life:.7,floor:true})}});
  rlArenaBack[uid]=rlbDelay(700).then(()=>brkHome(u,a,st,()=>{const s=fxSpot(uid);if(s)brkStay('dome',s,s.m*.72*K,{life:1.6,open:.42})}));
  await rlbDelay(120);return true}

/* ---------- Voltan: his arena page (lightning drawn in code) ---------- */
// a jagged bolt with side branches. a, b: places, or functions that give one, so that it can stay on a moving gauntlet. w and amp in metres and shares of its length, m: pixels to the metre
function voltBolt(a,b,m,{w=.05,life=.28,amp=.085,forks=2,hold=.05,delay=0,floor=false}={}){const at=p=>typeof p==='function'?p():p;let P=null,nx=0;
  const jag=(p,q,n,k)=>{const dx=q.x-p.x,dy=q.y-p.y,O=[p];let s=0;for(let i=1;i<n;i++){const e=i/n;s=s*.45+vR(-1,1);const o=s*k*Math.pow(Math.sin(Math.PI*e),.6);O.push({x:p.x+dx*e-dy*o,y:p.y+dy*e+dx*o})}O.push(q);return O};
  fxAdd(life,delay,(c,u,dt,t)=>{if(!P||t>=nx){const p=at(a),q=at(b);if(!p||!q)return;nx=t+hold;const L=Math.hypot(q.x-p.x,q.y-p.y),n=Math.max(4,Math.min(24,Math.round(L/m*10)));P=[[jag(p,q,n,amp*Math.min(1,1.1/Math.max(.3,L/m))**.5),1]];
      for(let i=0;i<forks;i++){const s=P[0][0][1+Math.floor(Math.random()*(n-2))],r=Math.atan2(q.y-p.y,q.x-p.x)+vR(-1,1),l=L*vR(.12,.28);P.push([jag(s,{x:s.x+Math.cos(r)*l,y:s.y+Math.sin(r)*l},4,.16),.5])}}
    const f=(u<.5?1:2-2*u)*vR(.75,1);c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
    for(const[k,col,al]of[[2.4,'#0f4fd0',.42],[1.1,'#35a4ff',.75],[.42,'#e6fbff',1]])for(const[Q,s]of P){c.globalAlpha=f*al*(s<1?.7:1);c.strokeStyle=col;c.lineWidth=Math.max(.8,w*m*k*s);c.beginPath();Q.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()}},null,floor)}
const voltZap=(p,s,m,life=.17)=>fxGlow('volt',p,s*m,life);
const voltSparks=(p,n,m,v=3)=>fxSparks('volt',p,n,m,{speed:v,life:.4,size:.055,up:.9,g:5});
// arcs that run out over the ground from under q
function voltCrackle(q,m,R=.8,n=5,life=.35){for(let i=0;i<n;i++){const a=i/n*6.283+vR(-.35,.35),r=R*vR(.7,1.2)*m;voltBolt(q,{x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r*FX_FLAT},m,{w:.028,life:life*vR(.6,1.2),amp:.12,forks:1,floor:true})}}
// Static: small arcs keep crawling over a charged target
function voltStatic(q,life=2.6){for(let t=.05;t<life;t+=vR(.09,.21))fxLater(t,()=>{const p=()=>({x:q.x+vR(-.27,.27)*q.m,y:q.y-vR(.35,1.35)*q.m}),a=p(),b=p();voltBolt(a,{x:b.x,y:a.y+(b.y-a.y)*.5},q.m,{w:.024,life:.13,amp:.16,forks:0})})}
// his way home, out of the last blow: he turns while arcs climb up him, bursts into lightning, shoots straight back along the floor and
// stands on his spot again, facing the enemy. a: that spot on the screen (fxSpot before he left), p: where he is on the floor, to: his spot there
async function voltHome(u,a,p,to,st,ring){fxClose(null);const F=RlFig3d,uid=u.uid,A=BH_AZ[uid],unit=document.getElementById('rlu-'+uid);if(!unit||!unit.isConnected||F.down(uid))return bhRest(uid);
  const sp=vSp(),K=[1,1.09,1.19][st],t0=.34,D=.3,o0=bhSee(...to),body=[...unit.querySelectorAll('.rlb-spr,.rlb-shadow')],m=a.m,
    at=k=>{const o=bhSee(p[0]+(to[0]-p[0])*k,p[1]+(to[1]-p[1])*k);return{x:a.x+o.x-o0.x,y:a.y+o.y-o0.y,m:m*o.k/o0.k}},ease=k=>k*k*(3-2*k),seen=on=>{for(const x of body){x.style.transition=`opacity ${.07/sp}s`;x.style.opacity=on?'':'0'}},
    // a tangle of arcs as tall as he is
    tangle=(q,n,w=.05,life=.1)=>{for(let i=0;i<n;i++){const x=()=>q.x+vR(-.24,.24)*q.m;voltBolt({x:x(),y:q.y-vR(0,.25)*q.m},{x:x(),y:q.y-vR(1,1.4)*q.m},q.m,{w,life,amp:.13,forks:1})}},s=at(0);
  A.want=bhAngle(p,to);F.idle(uid,.2);rlSfxWay(uid,'bolt-up');for(let t=.04;t<t0;t+=.05)fxLater(t,()=>{const r=vR(0,6.283),h=vR(.1,.35)+t*2.6;voltBolt({x:s.x+Math.cos(r)*.5*s.m,y:s.y+Math.sin(r)*.5*s.m*FX_FLAT},{x:s.x+vR(-.2,.2)*s.m,y:s.y-h*s.m},s.m,{w:.032,life:.12,amp:.13,forks:0})});
  await rlbDelay(t0*1000);
  if(unit.isConnected&&!F.down(uid)){seen(false);rlSfxWay(uid,'bolt-go',D);tangle(s,4,.06,.16);voltZap({x:s.x,y:s.y-.7*s.m},1.7*K,s.m,.2);fxRing(s,1.1*K,.4,'#7fd0ff',s.m);voltSparks({x:s.x,y:s.y-.6*s.m},16,s.m,3);
    // unseen, he moves along with it, and so does his health bar
    const old=A.runs||[],Q=Array.from({length:13},(_,i)=>{const o=at(ease(i/12));return{transform:`translate(${(o.x-a.x).toFixed(1)}px,${(o.y-a.y).toFixed(1)}px) scale(${(o.m/m).toFixed(3)})`}});
    A.runs=body.map(x=>{x.style.transformOrigin=x.classList.contains('rlb-spr')?'50% 100%':'50% 50%';return x.animate(Q,{duration:D*1000/sp,fill:'both'})});old.forEach(r=>r.cancel());
    let tk=0;fxAdd(D,0,(c,k,dt)=>{const e=ease(k),q=at(e);A.way={p:[p[0]+(to[0]-p[0])*e,p[1]+(to[1]-p[1])*e],q:to,t0:performance.now()+1e6,ms:1};c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.volt,q.x,q.y-.62*q.m,1.5*q.m*K,{a:.9});tk-=dt;if(tk>0)return;tk=.028;tangle(q,2);
      const b=at(Math.max(0,e-.38));voltBolt({x:b.x,y:b.y-.62*b.m},{x:q.x,y:q.y-.62*q.m},q.m,{w:.11*K,life:.2,amp:.05,forks:3});voltBolt({x:b.x,y:b.y-.04*b.m},{x:q.x,y:q.y-.04*q.m},q.m,{w:.045,life:.32,amp:.07,forks:1,floor:true})});
    unit.style.transition=`z-index ${D/sp}s linear`;unit.style.zIndex='';await rlbDelay(D*1000)}
  bhRest(uid);bhFace(uid,bhHome(u.side),'now');A.hold=0;if(!F.down(uid))F.idle(uid,.05);seen(true);
  if(unit.isConnected&&rlUI().b){rlSfxWay(uid,'bolt-in');tangle(a,5,.06,.2);voltZap({x:a.x,y:a.y-.7*m},2*K,m,.24);fxRing(a,1.3*K,.45,'#7fd0ff',m);voltCrackle(a,m,.8*K,6,.4);voltSparks({x:a.x,y:a.y-.5*m},18,m,3.2);for(let i=0;i<6;i++)fxLater(.1+i*.08,()=>tangle(a,1,.024,.13))}
  ring.style.visibility=unit.style.zIndex='';await rlbDelay(200);for(const x of body)x.style.transition='';unit.style.transition=''}
// Thunderclap Fist: he runs in with his right gauntlet loading and drives it into the target, which stays charged with Static
async function voltFist(u,e,st,after){const uid=u.uid,A=BH_AZ[uid],a=fxSpot(uid),p=A&&[A.x,A.z],ring=document.querySelector('#rlu-'+uid+' .rlb-ring');
  const R=await fxRunIn(u,e.t[0],0,{reach:1.06,lead:.44,early:.2});if(!R)return false;const{q,d}=R,m=q.m,K=[1,1.09,1.19][st],g=fxHand(uid,d)||fxAt(q,d,-.27,.74),h=fxAt(q,d,-.2,.74);
  voltZap(h,1.7*K,m,.2);fxRing(q,1.2*K,.45,'#7fd0ff',m);voltSparks(h,[18,22,26][st],m,3.4);for(let i=0;i<5;i++){const a=i/5*6.283+vR(-.3,.3);voltBolt(g,{x:h.x+Math.cos(a)*.6*m,y:h.y+Math.sin(a)*.6*m},m,{w:.05,life:.26,amp:.1})}
  voltCrackle(q,m,.9*K,6);rlbShake(true);if(fxAfter(after,q.uid,'static'))fxLater(.2,()=>voltStatic(q));
  const at=A.way?A.way.p:p;rlArenaBack[uid]=(async()=>{await rlbDelay(330);await voltHome(u,a,at,p,st,ring)})();await rlbDelay(90);return true}
let VOLT_JUMP=.42;   // seconds from one jump of the lightning to the next
// Chain Arc: he slams his gauntlets together, drives both forward, and lightning jumps from enemy to enemy, in the order in which it hurts them
async function voltChain(u,e,st,after){const uid=u.uid,T=e.t.map(fxSpot).filter(Boolean),d=fxDir(u),a=fxSpot(uid),lead=.92;if(!T.length||!a)return false;const m=a.m,K=[1,1.09,1.19][st];RlFig3d.move(uid,1,lead);
  const l=()=>fxHand(uid,d,true),r=()=>fxHand(uid,d),mid=()=>{const p=l(),q=r();return p&&q?fxMix(p,q,.5):{x:a.x,y:a.y-.95*m}};
  fxLater(.5,()=>{const p=mid();voltZap(p,1.3*K,m);voltSparks(p,14,m,2.6);rlbShake(false)});for(let t=.62;t<.9;t+=.05)fxLater(t,()=>voltBolt(l,r,m,{w:.045,life:.09,amp:.16,forks:1}));
  await rlbDelay(lead*1000-60);let from=null;
  // each jump is one moment: the bolt, its zap, the flash of the enemy and the number all come with that hit (x.go, called by rlbPlay)
  const seen=new Set(),hits=after.slice(0,(after.findIndex(x=>x.k==='act')+1||after.length+1)-1).filter(x=>x.k==='hit'&&!x.dot&&e.t.includes(x.u));
  const jump=t=>{const q=fxSpot(t);if(!from){from=mid();voltZap(from,1.5*K,m);rlbShake(false)}if(typeof rlSfxShot==='function')rlSfxShot(u,1);if(!q)return;
    const o={x:q.x,y:q.y-.92*q.m},same=Math.hypot(o.x-from.x,o.y-from.y)<.3*q.m,b=same?{x:o.x+vR(-.3,.3)*q.m,y:o.y-1.1*q.m}:from;
    voltBolt(b,o,q.m,{w:.1*K,life:.42,amp:.075,forks:3});voltBolt(b,o,q.m,{w:.045*K,life:.36,amp:.12});voltZap(o,1.3*K,q.m,.2);voltSparks(o,12,q.m,2.6);voltCrackle(q,q.m,.6*K,4);from=o;if(!seen.has(t)&&fxAfter(after,t,'static'))fxLater(.25,()=>voltStatic(q));seen.add(t)};
  hits.forEach((x,i)=>{x.go=()=>jump(x.u);if(i<hits.length-1)x.gap=VOLT_JUMP*1000});after.forEach((x,i)=>{if(x.k==='fx'&&i<after.indexOf(hits[hits.length-1]))x.now=1});
  if(!hits.length)jump(e.t[0]);return true}
// Stormstep: he streaks to the target on a rail of lightning, strikes left, right and upward, and a bolt from the sky ends it. Back on his spot, arcs run up his legs
async function voltStorm(u,e,st){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],a=fxSpot(uid),q=fxSpot(e.t[0]);if(!unit||!A||!a||!q)return false;
  const d=fxDir(u),sp=vSp(),K=[1,1.09,1.19][st],ring=unit.querySelector('.rlb-ring'),p=[A.x,A.z],t=bhFloor(q.x,q.y),kt=bhSee(...t).k,o0=bhSee(...p),sc=kt/o0.k,{face,gap}=fxStop(u,2,t,1.03*(a.m*sc*.7+q.m*.3)/kt,bhStrike(u,p,t),q.uid),[hx,hz]=bhVec(face),to=[t[0]-hx*gap,t[1]-hz*gap],W=bhRound({p,q:to,c:bhBend(p,to,face)},bhThings(u,q.uid),face),go=bhAlong(W,0),
    lead=1.36,t0=.46,D=.42,ease=k=>k*k*(3-2*k),at=k=>{const o=bhSee(...bhOn(W,k));return{x:a.x+o.x-o0.x,y:a.y+o.y-o0.y,k:o.k/o0.k}},m=q.m;
  ring.style.visibility='hidden';A.want=go;A.hold=performance.now()+3000;F.move(uid,2,lead);
  // arcs gather round his feet
  for(let s=.1;s<t0;s+=.05)fxLater(s,()=>{const r=vR(0,6.283);voltBolt({x:a.x+Math.cos(r)*.75*a.m,y:a.y+Math.sin(r)*.75*a.m*FX_FLAT},{x:a.x+vR(-.1,.1)*a.m,y:a.y-.12*a.m},a.m,{w:.026,life:.12,amp:.13,forks:0})});
  await rlbDelay(t0*1000);if(!unit.isConnected)return true;
  const old=A.runs||[],Q=Array.from({length:15},(_,i)=>{const o=at(ease(i/14));return{transform:`translate(${(o.x-a.x).toFixed(1)}px,${(o.y-a.y).toFixed(1)}px) scale(${o.k.toFixed(3)})`}});
  A.runs=['.rlb-spr','.rlb-shadow'].map((s,i)=>{const x=unit.querySelector(s);x.style.transformOrigin=i?'50% 50%':'50% 100%';return x.animate(Q,{duration:D*1000/sp,fill:'both'})});old.forEach(r=>r.cancel());
  A.way={...W,t0:performance.now(),ms:D*1000/sp};fxClose(unit,q.uid,[to[0]+hx*gap*.4,to[1]+hz*gap*.4]);fxDepth(unit,q.uid,D);fxRing(a,1.1*K,.4,'#7fd0ff',a.m);voltSparks(a,14,a.m,2.6);rlbShake(false);let tk=0;
  fxAdd(D,0,(c,k,dt)=>{tk-=dt;if(tk>0)return;tk=.035;const o=at(ease(k)),b=at(Math.max(0,ease(k)-.28)),n=a.m*o.k;for(const y of[.03,.1])voltBolt({x:b.x+vR(-.16,.16)*n,y:b.y-y*n},{x:o.x+vR(-.1,.1)*n,y:o.y-y*n},n,{w:.04,life:.16,amp:.06,forks:1,floor:true});voltBolt({x:b.x,y:b.y-vR(.3,.8)*n},{x:o.x,y:o.y-vR(.5,.75)*n},n,{w:.035,life:.1,amp:.08,forks:0})});
  await rlbDelay((.92-t0)*1000);if(!unit.isConnected)return true;A.want=face;A.way={p:to,q:to,t0:0,ms:1};bhAim(d,face,t);
  const jab=()=>{const h=fxAt(q,d,-.2,.68);voltZap(h,1.1*K,m,.15);voltSparks(h,10,m,2.8);for(let i=0;i<2;i++)voltBolt(h,{x:h.x+vR(-.5,.5)*m,y:h.y+vR(-.5,.4)*m},m,{w:.04,life:.18});rlbShake(false)};
  jab();await rlbDelay(180);jab();await rlbDelay(260);
  // the bolt from the sky
  const c1=fxAt(q,d,-.1,1.15),sky={x:c1.x+vR(-.35,.35)*m,y:Math.min(-20,c1.y-4*m)};voltBolt(sky,c1,m,{w:.17*K,life:.34,amp:.05,forks:5,hold:.06});voltBolt(sky,{x:q.x,y:q.y-.1*m},m,{w:.08*K,life:.3,amp:.07,forks:3});
  voltZap({x:q.x,y:q.y-.9*m},2.4*K,m,.24);fxRing(q,1.9*K,.55,'#7fd0ff',m);voltSparks({x:q.x,y:q.y-.9*m},[26,30,34][st],m,3.8);voltCrackle(q,m,1.3*K,8,.45);rlbShake(true);
  rlArenaBack[uid]=(async()=>{await rlbDelay(330);await voltHome(u,a,to,p,st,ring);
    if(!F.down(uid)&&unit.isConnected){const s=fxSpot(uid);if(s){fxRing(s,.8,.45,'#7fd0ff',s.m);for(let i=0;i<14;i++)fxLater(i*.09,()=>{const r=vR(0,6.283),n=s.m;voltBolt({x:s.x+Math.cos(r)*.3*n,y:s.y+Math.sin(r)*.3*n*FX_FLAT},{x:s.x+Math.cos(r+1.2)*.24*n,y:s.y-vR(.45,.85)*n},n,{w:.026,life:.14,amp:.13,forks:0})})}}})();
  await rlbDelay(110);return true}

/* ---------- Lysa: her arena page. Her glass was filmed there (realm-fx3.js); she casts everything from her own spot ---------- */
fxDot('amber',[[0,'rgba(255,246,222,1)'],[.22,'rgba(255,200,110,.8)'],[.58,'rgba(245,130,30,.26)'],[1,'rgba(160,60,0,0)']]);
// a four-pointed glint
(function(){const c=FX_DOT.star=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);
  for(const[a,l,w]of[[0,62,5],[1.571,62,5],[.785,30,3.5],[-.785,30,3.5]]){x.save();x.rotate(a);const g=x.createLinearGradient(-l,0,l,0);g.addColorStop(0,'rgba(255,190,90,0)');g.addColorStop(.5,'rgba(255,250,235,1)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.beginPath();x.moveTo(-l,0);for(const[u,v]of[[0,w],[l,0],[0,-w],[-l,0]])x.quadraticCurveTo(0,(v||(u>0?w:-w))*.6,u,v);x.fill();x.restore()}})();
const lysAt=p=>typeof p==='function'?p():p;
// p may be a place, or a function that gives one, so that the light stays on her lens. s in metres
const lysGlint=(p,s,m,life=.26)=>fxAdd(life,0,(c,u)=>{const o=lysAt(p);if(!o)return;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.star,o.x,o.y,s*m*Math.sin(Math.PI*Math.min(1,u*.85+.15)),{r:.8*u})});
const lysHalo=(p,s,m,life=.3,hold)=>fxAdd(life,0,(c,u)=>{const o=lysAt(p);if(!o)return;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.amber,o.x,o.y,s*m*(hold?Math.min(1,u*3):.5+.7*u),{a:hold?Math.min(1,(1-u)*4):Math.pow(1-u,1.4)})});
// splinters of glass that fly, drop and land. sp: metres a second, r: how far apart they start, dx: extra speed away along (vx, vy)
function lysChips(p,n,m,{sp=2,size=.06,r=.12,floor,push,life=[.6,1]}={}){for(let i=0;i<n;i++){const a=vR(0,6.283),v=vR(.35,1)*sp*m;fxBit('glass-bit#'+Math.floor(vR(0,12)),{x:p.x+vR(-r,r)*m,y:p.y+vR(-r,r)*m},vR(.5,1.4)*size*3.8*m,{vx:Math.cos(a)*v+(push?push.x*v:0),vy:Math.sin(a)*v*.7-.45*v+(push?push.y*v:0),g:6.5,m,life:vR(...life),spin:vR(-9,9),r:a,floor})}}
// warm motes that run together into a point
function lysGather(p,n,m,life,R=.7){for(let i=0;i<n;i++){const a=vR(0,6.283),r=R*vR(.55,1);fxAdd(life*.3+.06,i/n*life*.7,(c,u)=>{const o=lysAt(p);if(!o)return;const e=1-u,b=a+e*2.4;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.amber,o.x+Math.cos(b)*r*e*m,o.y+Math.sin(b)*r*e*m,(.07+.1*e)*m,{a:Math.min(1,u*3)})})}}
// a cone of light from a to b, r0 and r1 pixels wide at its ends
function lysBeam(a,b,r0,r1,life,pw=1){fxAdd(life,0,(c,u,dt,t)=>{const p=lysAt(a),q=lysAt(b);if(!p||!q)return;const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,k=pw*Math.min(1,u*6)*Math.min(1,(1-u)*5);
  for(const[w,al]of[[1,.2],[.74,.2],[.48,.22],[.24,.26]]){const s=w*(1+.04*Math.sin(t*11+w*9)),g=c.createLinearGradient(p.x,p.y,q.x,q.y);g.addColorStop(0,'rgba(255,205,120,1)');g.addColorStop(1,'rgba(255,150,50,.5)');c.globalAlpha=al*k;c.fillStyle=g;c.beginPath();c.moveTo(p.x+nx*r0*s,p.y+ny*r0*s);c.lineTo(q.x+nx*r1*s,q.y+ny*r1*s);c.lineTo(q.x-nx*r1*s,q.y-ny*r1*s);c.lineTo(p.x-nx*r0*s,p.y-ny*r0*s);c.fill()}})}
// splinters stay in a target whose armor is broken
function lysSplinters(q,life=2.4){const L=Array.from({length:7},(_,i)=>{const a=i*2.4;return[Math.cos(a)*.27,.66+(i%4)*.17+Math.sin(a)*.06,Math.cos(a)*.95]});fxAdd(life,0,(c,u,dt,t)=>{if(RlFig3d.down(q.uid))return;for(const[x,y,r]of L)fx3Draw(c,'glass-bit#5',0,{x:q.x+x*q.m,y:q.y-y*q.m},.13*q.m,{r:r-.5,a:Math.min(1,(life-t)*2)})})}
const lysLens=(uid,d)=>()=>fxHand(uid,d),lysK=[1,1.09,1.19];

// Shardline: light gathers in front of the lens and melts into a spear of glass, which shoots through the target
async function lysShard(u,e,st){const uid=u.uid,q=fxSpot(e.t[0]),a=fxSpot(uid);if(!q||!a)return false;const d=fxDir(u),m=q.m,K=lysK[st],lead=.78,lens=lysLens(uid,d),end=fxAt(q,d,-.05,.8);
  // the spear hangs a little before the lens, pointing at the target. From behind her it is seen shortened
  const way=()=>{const p=lens();if(!p)return null;const dx=end.x-p.x,dy=end.y-p.y,l=Math.hypot(dx,dy)||1;return{p,x:dx/l,y:dy/l,r:Math.atan2(dy,dx),l}},tip=()=>{const w=way();return w&&{x:w.p.x+w.x*.24*a.m,y:w.p.y+w.y*.24*a.m}};
  RlFig3d.move(uid,0,lead);lysGather(tip,24,a.m,.55);lysHalo(lens,.75,a.m,lead,1);
  const spear=(c,p,r,s,t)=>fx3Draw(c,'glass-spear#'+Math.floor(t*16)%6,0,p,s,{r,tall:1});
  fxAdd(lead-.12,.12,(c,k,dt,t)=>{const w=way();if(!w)return;const g=1-Math.pow(1-Math.min(1,t/.5),3);spear(c,{x:w.p.x+w.x*.3*a.m,y:w.p.y+w.y*.3*a.m},w.r,.8*a.m*K*g,t)});
  await rlbDelay(lead*1000);const w=way();if(!w)return true;const from={x:w.p.x+w.x*.3*a.m,y:w.p.y+w.y*.3*a.m},T=.2,D={x:w.x,y:w.y};lysGlint(from,1.2*K,a.m,.2);lysHalo(from,1.3,a.m,.2);lysChips(from,6,a.m,{sp:1.6,size:.04,push:D});rlbShake(false);
  // it flies, with a ribbon of light behind it
  fxAdd(T+.16,0,(c,k,dt,t)=>{const f=Math.min(1,t/T),p=fxMix(from,end,f),b=fxMix(from,end,Math.max(0,f-.75)),al=t>T?1-(t-T)/.16:1,g=c.createLinearGradient(b.x,b.y,p.x,p.y);g.addColorStop(0,'rgba(255,115,18,0)');g.addColorStop(1,'rgba(255,215,150,1)');c.globalCompositeOperation='lighter';c.strokeStyle=g;c.lineCap='round';for(const[n,o]of[[.13,.35],[.045,.9]]){c.globalAlpha=al*o;c.lineWidth=n*m;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(p.x,p.y);c.stroke()}});
  fxAdd(T,0,(c,k,dt,t)=>{const p=fxMix(from,end,k);spear(c,p,w.r,(.8*a.m+(.85*m-.8*a.m)*k)*K,t)});
  await rlbDelay(T*1000);lysGlint(fxAt(q,d,-.2,.82),1.7*K,m,.24);lysHalo(end,1.8*K,m,.22);lysChips(end,[16,20,24][st],m,{sp:2.6,floor:q.y});lysChips(end,10,m,{sp:3,size:.045,push:D,floor:q.y});rlbShake(true);
  // it stays stuck in the target for a moment, then bursts
  const hold=1.1;fxAdd(hold,0,()=>{},()=>{if(!rlUI().b)return;lysGlint(end,.9,m);lysChips(end,18,m,{sp:1.7,floor:q.y})});fxAdd(hold,0,(c,k,dt,t)=>fx3Draw(c,'glass-spear#1',0,{x:end.x-D.x*.12*m,y:end.y-D.y*.12*m},.85*m*K,{r:w.r+.05*Math.exp(-t*7)*Math.sin(t*60)}));
  await rlbDelay(60);return true}

// Prism Snare: a cone of light, six panes of glass that slide up round the target, and a turn of her lens that shuts the lid. Light comes out of it as a rainbow
async function lysSnare(u,e,st){const uid=u.uid,q=fxSpot(e.t[0]),a=fxSpot(uid);if(!q||!a)return false;const d=fxDir(u),m=q.m,K=lysK[st],lead=1.18,lens=lysLens(uid,d),mid=fxAt(q,d,0,.8),S=1.12*(1+(K-1)*.5),wide=1.35,stay=lead-.56+1.9;
  RlFig3d.move(uid,1,lead);fxLater(.38,()=>{lysGlint(lens,.9,a.m,.3);lysBeam(lens,mid,.17*a.m,.44*m,.9,.8)});
  fxLater(.56,()=>{lysChips(q,10,m,{sp:1.2,size:.045,r:.4,floor:q.y+.1*m});let gone=false;
    fxAdd(stay,0,(c,k,dt,t)=>{const lock=lead-.56;if(t>lock+.35&&!gone&&RlFig3d.down(q.uid)){gone=true;burst()}if(gone)return;const f=t<lock?Math.min(7,Math.floor(t/.083)):8+Math.floor((t-lock)*10)%12;const box=a=>{c.save();c.translate(q.x,q.y);c.scale(wide,1);fx3Draw(c,'glass-prism#'+f,0,{x:0,y:0},m*S,{a});c.restore()};box(1);
      if(t>=lock&&t<lock+.28){c.globalCompositeOperation='lighter';box(.9*(1-(t-lock)/.28))}},()=>{if(!gone)burst()})});
  const burst=()=>{if(!rlUI().b)return;for(const y of[.3,.75,1.2,1.6])lysChips({x:q.x,y:q.y-y*m},9,m,{sp:1.7,size:.08,r:.35,floor:q.y+.08*m});lysGlint(fxAt(q,d,0,.9),1.1,m)};
  await rlbDelay(lead*1000);lysGlint(fxAt(q,d,0,1.9*S),1.3*K,m,.4);lysHalo(mid,2.2*K,m,.3);lysGlint(lens,1.1,a.m,.25);
  // the rainbow lies on the floor behind the target, on the way the light went
  const P=(x,z)=>fxAt(q,d,x,0,z),B=['#ff3b30','#ff9500','#ffe14a','#4cd964','#32c8ff','#3f6bff','#a34bff'];fxAdd(1.1,0,(c,k)=>{const o=P(.3,0),f=P(2.3,0),g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,Math.max(1,Math.hypot(P(2.3,.9).x-o.x,P(2.3,.9).y-o.y)));g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');const al=.8*Math.min(1,k*7)*(1-k);
    B.forEach((col,i)=>{const z=i/7-.5,w=1/7+.02,p=[P(.3,z*.4),P(2.2,z*1.7),P(2.2,(z+w)*1.7),P(.3,(z+w)*.4)],l=c.createLinearGradient(o.x,o.y,f.x,f.y);l.addColorStop(0,col);l.addColorStop(1,col+'00');c.globalAlpha=al;c.fillStyle=l;c.beginPath();p.forEach((v,j)=>j?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.fill()})},null,true);
  rlbShake(true);await rlbDelay(110);return true}

// Glassfall: her light grows into one long stained window over the whole enemy row, with a rose above every enemy. It cracks, breaks and falls on all of them at once
async function lysFall(u,e,st,after){const uid=u.uid,T=[...new Set(e.t)].map(fxSpot).filter(Boolean),a=fxSpot(uid);if(!T.length||!a)return false;const d=fxDir(u),K=lysK[st],lead=1.52,drop=.27,lens=lysLens(uid,d),R=fxRow(T),m=R.m;
  // the window's cells follow the places in the row. It hangs over the row, its far edge higher, so that the viewer always looks up at the picture
  const X=T.map(q=>q.x).sort((x,y)=>x-y),gap=Math.min(2.7*m,...X.slice(1).map((x,i)=>Math.max(.8*m,x-X[i]))),one=T.length<2,W=one?2.26*m:gap,n=one?1:Math.round((R.b.x-R.a.x)/W)+1,H=Math.max(1.5,Math.min(2.2,W/m))*.93*m*.95,top=R.y-Math.min(2.45*m,R.y-H*.5-8),L=W*n,cx=R.x,sl=one?0:(R.b.y-R.a.y)/Math.max(1,R.b.x-R.a.x);
  const at=(x,y)=>({x:cx+x,y:top+y+x*sl}),roses=T.map(q=>q.x-cx);
  const cell=(c,pic,x,h)=>{const F=fx3Frame(pic,0);if(F)c.drawImage(F.im,F.x,F.y,F.w,F.h,x-W/2-.5,-h/2,W+1,h)};
  // melting outward from the middle: ext is how far it has come. sq: flattened, for its light on the floor
  const window=(c,pic,y,h,ext,al,edge)=>{c.save();c.transform(1,sl,0,1,cx,y);c.globalAlpha=al;const r=Math.min(.3*m,h/2),x0=Math.max(-L/2,-ext),w=2*Math.min(L/2,ext);if(w<2){c.restore();return}
    c.save();c.beginPath();c.roundRect(-L/2,-h/2,L,h,r);c.clip();c.beginPath();c.rect(x0,-h/2,w,h);c.clip();for(let i=0;i<n;i++)cell(c,pic,(i-(n-1)/2)*W,h);
    if(edge){if(ext<L/2){c.globalCompositeOperation='lighter';for(const s of[-1,1]){const g=c.createLinearGradient(s*ext,0,s*(ext-.45*m),0);g.addColorStop(0,'rgba(255,225,150,1)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(s>0?ext-.45*m:-ext,-h/2,.45*m,h)}}
      c.globalCompositeOperation='source-over';c.strokeStyle='#4a4240';c.lineWidth=.11*m;c.beginPath();c.roundRect(-L/2,-h/2,L,h,r);c.stroke()}
    c.restore();c.restore()};
  // her window hangs where the skill's name is shown: the name first, then it makes room
  await rlbDelay(500);RlFig3d.move(uid,2,lead);lysGather(lens,18,a.m,.5,.8);fxLater(.55,()=>document.querySelectorAll('.rlb-ult').forEach(f=>f.classList.add('bye')));
  fxLater(.62,()=>{lysGlint(lens,1.3,a.m,.3);lysBeam(lens,at(0,0),.17*a.m,.12*m,.78,1);lysHalo(at(0,0),1.6,m,.3)});
  fxAdd(lead-.64,.64,(c,k,dt,t)=>{const g=fxEase(Math.min(1,t/.6)),cr=t>.7?1:0;window(c,'glass-pane#'+cr,top+.02*m*Math.sin(t*3),H,g*L/2+1,.94,true)});
  fxAdd(lead-.64+.3,.64,(c,k,dt,t)=>{c.globalCompositeOperation='lighter';window(c,'glass-light',R.y,H*.62,fxEase(Math.min(1,t/.6))*L/2+1,.42*Math.min(1,(lead-.34-t)/.3))},null,true);
  fxLater(1.34,()=>{roses.forEach(x=>lysGlint(at(x,0),1.1,m,.2));rlbShake(false)});
  await rlbDelay(lead*1000);
  for(const x of roses){lysGlint(at(x,0),1.7*K,m,.22);lysHalo(at(x,0),2.2,m,.25)}
  // big pieces fly at the enemies and all arrive together; the rest of the window rains down
  T.forEach((q,i)=>{for(let j=0;j<9;j++){const s=at(roses[i]+vR(-.4,.4)*W,vR(-.4,.4)*H),b={x:q.x+vR(-.25,.25)*m,y:q.y-vR(.3,1.2)*m},r=Math.atan2(b.y-s.y,b.x-s.x),z=vR(.2,.34)*m,f='glass-bit#'+(j%2?1:5);fxAdd(drop,0,(c,k)=>{const p=fxMix(s,b,k*k*.55+k*.45);fx3Draw(c,f,0,p,z*.8,{r:r+(j%2?-1.05:1.05)})})}});
  for(let i=0,N=Math.min(70,Math.round(L/m*8));i<N;i++)fxBit('glass-bit#'+i%12,at(vR(-.5,.5)*L,vR(-.5,.5)*H),vR(.22,.5)*m,{vx:vR(-.5,.5)*m,vy:vR(1,3.6)*m,g:9,m,life:vR(.8,1.3),spin:vR(-9,9),floor:R.y+vR(-.15,.3)*m});
  await rlbDelay(drop*1000);
  for(const q of T){const p={x:q.x,y:q.y-.95*q.m};lysChips(p,[14,17,20][st],q.m,{sp:2.4,size:.065,r:.3,floor:q.y+.05*q.m});lysGlint({x:p.x,y:p.y-.2*q.m},1.3*K,q.m,.25);lysHalo(p,1.5*K,q.m,.22);if(fxAfter(after,q.uid,'defBreak'))lysSplinters(q)}
  rlbShake(true);await rlbDelay(70);return true}

/* ---------- Solenne: her arena page. Her sun, ring and phoenix were filmed there (realm-fx3.js); bowstring and arrows are parts of her model ---------- */
// how high she is, every tenth of a second of Feather Volley and Phoenix Rain. Her clips have her at floor height: the battle lifts her picture, and her shadow stays below
const SOL_H=[null,[0,0,0,0,0.1,0.24,0.35,0.39,0.41,0.43,0.43,0.42,0.41,0.38,0.31,0.17,0.06,0,0,0,0,0,0],[0,0,0,0.01,0.33,0.7,0.96,0.99,0.99,0.87,0.86,0.91,1.05,1.25,1.46,1.6,1.67,1.69,1.7,1.71,1.71,1.73,1.72,1.69,1.63,1.54,1.39,1.21,0.98,0.75,0.51,0.28,0.1,0,0,0,0,0,0]],SOL_K=[1,1.09,1.19];
const solH=(k,t)=>{const T=SOL_H[k],n=T.length-1,x=Math.max(0,Math.min(n-.001,t*10)),i=Math.floor(x),u=x-i,p=j=>T[Math.max(0,Math.min(n,j))],a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);return Math.max(0,b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a))))};
// wing tips (0 right, 1 left) and arrow points (2: the big arrow, 3 to 6: the fan) on the screen
const solMark=(uid,i)=>{const H=RlFig3d.mark(uid,i),a=H&&fxSpot(uid);return a?{x:a.x+H[0]*a.w/240,y:a.y-(12+H[1])*a.w/240}:null};
const solAdd=(life,delay,draw,end,floor)=>fxAdd(life,delay,(c,u,dt,t)=>{c.globalCompositeOperation='lighter';draw(c,u,dt,t)},end,floor);
// where her fire strikes it opens soft and round, like the breast of her phoenix: glowing clouds that swell and drift up, gold inside and red at the rim, with a burst in their middle
const solSun=(p,s,m,life=.6)=>{fx3('blast-fire',{x:p.x,y:p.y+.18*m},.52*s*m,{life:life*1.15,d:Math.random()<.5?-1:1});const R=[fxTone('#c8320c',.05),fxTone('#ff8a24',.25),fxTone('#ffd98a',.5)];
  for(let i=0;i<9;i++){const a=i/9*6.283+vR(-.3,.3),r=vR(.22,.46)*s*m,z=vR(.6,.9)*s*m,l=life*vR(.75,1.1);fxAdd(l,i%3*.02,(c,u)=>{const e=1-(1-u)*(1-u),x=p.x+Math.cos(a)*r*e,y=p.y+.16*m+Math.sin(a)*r*.7*e-.26*s*m*u*u,al=Math.min(1,u*9)*Math.pow(1-u,1.2),w=z*(.4+.6*e);fxPic(c,FX_DOT[R[0]],x,y,w*1.1,{a:al*.55});c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[R[1]],x,y,w*.8,{a:al*.6});if(u<.6)fxPic(c,FX_DOT[R[2]],x,y,w*.45,{a:al*.6*(1-u/.6)})})}
  solPlumes(p,Math.round(3*s),m);fxGlow('fire',p,1.3*s*m,life*.4)};
const solRing=(q,r,m,life=.5)=>solAdd(life,0,(c,u)=>fx3Draw(c,'sol-ring',Math.min(.999,u),q,r*m),null,true);
// light runs together into her arrow. back: behind the figures, for a champion we see from behind (her arrow is on her far side)
function solGather(p,n,m,life,back,R=.6){for(let i=0;i<n;i++){const a=vR(0,6.283),r=R*vR(.55,1);solAdd(life*.3+.06,i/n*life*.7,(c,u)=>{const o=p();if(!o)return;const e=1-u,b=a+e*2.4;fxPic(c,FX_DOT.fire,o.x+Math.cos(b)*r*e*m,o.y+Math.sin(b)*r*e*m,(.08+.1*e)*m,{a:Math.min(1,u*3)})},null,back)}}
// the burning point of an arrow that lies on the string, for as long as p gives a place
// loose fire: a soft spot that floats up and goes out
function solWisp(o,s,m,back){const a=vR(-.1,.1)*m,x=o.x,y=o.y;solAdd(vR(.2,.34),0,(c,u)=>{fxPic(c,FX_DOT.fire,x+a*u,y-.3*m*u,s*(1-.6*u),{a:1-u});if(u<.5)fxPic(c,FX_DOT.gold,x+a*u,y-.3*m*u,.4*s*(1-u),{a:1-u})},null,back)}
function solSpark(p,s,m,life,delay,back){let k=0;solAdd(life,delay,(c,u,dt,t)=>{const o=p();if(!o)return;const g=Math.min(1,t/.2)*(1+.12*Math.sin(t*40));fxPic(c,FX_DOT.fire,o.x,o.y,s*m*g);fxPic(c,FX_DOT.gold,o.x,o.y,.4*s*m*g);k+=dt;if(k>.04){k=0;solWisp(o,.6*s*m,m,back)}},null,back)}
// her loose feathers drift down round p
function solPlumes(p,n,m){for(let i=0;i<n;i++){const g=i%2?1:-1;let x=p.x+g*vR(.3,.6)*m,y=p.y+vR(-.3,.3)*m,vx=g*vR(.5,1.3)*m,vy=-vR(.6,1.6)*m;const a=vR(-1.5,1.5),w=vR(0,6);fxAdd(vR(.8,1.2),0,(c,u,dt,t)=>{const f=Math.exp(-2*dt);vx*=f;vy=vy*f+1.1*m*dt;x+=vx*dt;y+=vy*dt;fx3Draw(c,'sol-plume',0,{x:x+.08*m*Math.sin(t*5+w),y},.24*m*Math.min(1,u*8),{r:a+.7*Math.sin(t*5+w),a:Math.min(1,(1-u)*3)})})}}
// a stroke of fire that follows p() and burns out behind it
function solRibbon(p,w,life,delay=0,keep=.26){const H=[];solAdd(life,delay,(c,u,dt,t)=>{const o=t<life-keep?p():null;if(o)H.unshift([o,t]);while(H.length&&t-H[H.length-1][1]>keep)H.pop();c.lineCap='round';
  for(let i=1;i<H.length;i++){const k=1-(t-H[i][1])/keep,a=H[i-1][0],b=H[i][0];for(const[f,s,z]of[['#d8300a',1,.55],['#ff8a24',.55,.7],['#fff0c0',.2,.9]]){c.globalAlpha=k*z;c.strokeStyle=f;c.lineWidth=w*s*k;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}})}
// an arrow in flight from a to b with fire behind it. L: its length there and here as a share of its real length (seen from behind it is short), side: how far it swings out
function solShoot(a,b,m0,m1,time,s,{side=[0,0],L=[.6,.8],hit,back}={}){const P=k=>{const w=Math.sin(Math.PI*k)*(1-k*.25);return{x:a.x+(b.x-a.x)*k+side[0]*w,y:a.y+(b.y-a.y)*k+side[1]*w}};let now=a;solRibbon(()=>now,.2*s*m1,time+.2,0,.2);
  // back: she is seen from behind, so at first the arrow is on her other side
  const draw=far=>(c,k,dt)=>{if(back&&(k<.4)!==far)return;const p=P(k),q=P(Math.min(1,k+.03)),o=P(Math.max(0,k-.03)),m=(m0+(m1-m0)*k)*s,l=L[0]+(L[1]-L[0])*k;now=p;c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-o.y,q.x-o.x));c.scale(l,1);fx3Draw(c,'sol-arrow',0,{x:-.7*m,y:0},m);c.restore();c.globalCompositeOperation='lighter';fxPic(c,FX_DOT.fire,p.x,p.y,.5*m);
    if(Math.random()<dt*60)solWisp(p,.34*m,m,far)};
  if(back)fxAdd(time,0,draw(true),null,true);fxAdd(time,0,draw(false),hit)}
const solHit=(q,s,m,K)=>{solSun(q,s*K,m);renEmbers(q,Math.round(16*s*K),m,2.6)};

// Sunflare Arrow: she draws a burning arrow to her cheek and lets go; a sun opens where it strikes
async function solArrow(u,e,st,after){const uid=u.uid,q=fxSpot(e.t[0]),a=fxSpot(uid);if(!q||!a)return false;const d=fxDir(u),m=q.m,K=SOL_K[st],lead=.92,far=!u.side,tip=()=>solMark(uid,2);
  RlFig3d.move(uid,0,lead);fxLater(.16,()=>solGather(tip,20,a.m,.5,far));solSpark(tip,.42*K,a.m,lead-.36,.36,far);
  await rlbDelay(lead*1000);const p=tip();if(!p)return true;const b=fxAt(q,d,-.2,.86);fxGlow('fire',p,1.3*a.m,.2,0,far);renEmbers(p,8,a.m,2,far);rlbShake(false);
  await new Promise(r=>solShoot(p,b,a.m,m,.22,1.15*K,{hit:r,back:far}));
  solHit(b,1.25,m,K);solRing(q,1.05*K,m);rlbShake(true);if(fxAfter(after,q.uid,'burn'))fxLater(.15,()=>renBurn(q,1.6));
  await rlbDelay(80);return true}

// she leaves the floor: her picture moves over the floor along at(t) = {x, y, k: size} and h(t) pixels above it, her shadow stays down
function solFly(u,time,at,h){const el=document.getElementById('rlu-'+u.uid),me=el&&el.querySelector('.rlb-spr'),sh=el&&el.querySelector('.rlb-shadow');if(!me||!sh)return false;me.style.transformOrigin='50% 100%';
  const put=(e,x,y,k)=>{e.style.translate=x||y?`${x.toFixed(1)}px ${y.toFixed(1)}px`:'';e.style.scale=Math.abs(k-1)>.001?k.toFixed(3):''};
  fxAdd(time,0,(c,k,dt,t)=>{const p=at?at(t):{x:0,y:0,k:1};put(me,p.x,p.y-h(t)*p.k,p.k);put(sh,p.x,p.y,p.k)},()=>{put(me,0,0,1);put(sh,0,0,1);me.style.transformOrigin=''});return true}

// Feather Volley: one beat of her wings lifts her up, and she looses a fan of four burning arrows. Every enemy is struck at the same moment
async function solVolley(u,e,st,after){const uid=u.uid,T=[...new Set(e.t)].map(fxSpot).filter(Boolean),a=fxSpot(uid);if(!T.length||!a)return false;const d=fxDir(u),K=SOL_K[st],lead=1.12,m=a.m,ring=document.querySelector('#rlu-'+uid+' .rlb-ring');
  RlFig3d.move(uid,1,lead);ring.style.visibility='hidden';solFly(u,2.2,null,t=>solH(1,t)*1.44*m);
  fxLater(.27,()=>{solRing(a,1.25*K,m,.55);solPlumes({x:a.x,y:a.y-.8*m},7,m);for(let i=0;i<8;i++)renFlame({x:a.x+Math.cos(i*.8)*.4*m,y:a.y+Math.sin(i*.8)*.4*m*FX_FLAT},.36*m,.4,.5*m,0,Math.sin(i*.8)<0)});
  for(const i of[3,4,5,6])solSpark(()=>solMark(uid,i),.26*K,m,lead-.46,.46,!u.side);
  rlArenaBack[uid]=rlbDelay(2250).then(()=>{ring.style.visibility=''});
  await rlbDelay(lead*1000);const A=[3,4,5,6].map(i=>solMark(uid,i)).filter(Boolean).sort((p,q)=>p.x-q.x),Q=T.slice().sort((p,q)=>p.x-q.x),n=Math.max(A.length,Q.length);if(!A.length)return true;
  const c=fxMix(A[0],A[A.length-1],.5);fxGlow('fire',c,1.6*m,.22);renEmbers(c,10,m,2);rlbShake(false);
  await new Promise(res=>{for(let j=0;j<n;j++){const q=Q[Math.floor(j*Q.length/n)],p=A[Math.floor(j*A.length/n)],s=(j-(n-1)/2);solShoot(p,fxAt(q,d,-.18,.9),m,q.m,.36,.9*K,{side:[s*.3*m,-.3*m],hit:j?null:res,back:!u.side})}});
  for(const q of T){const p=fxAt(q,d,-.18,.9);solHit(p,.8,q.m,K);solRing(q,.7*K,q.m);if(fxAfter(after,q.uid,'burn'))fxLater(.15,()=>renBurn(q,1.5))}rlbShake(true);
  await rlbDelay(80);return true}

// Phoenix Rain: she flies at an enemy, hooks her talons in, hauls it into the sky and lets it drop. Her arrow follows it down while burning arrows fall on all the others;
// everything lands at once, a phoenix of fire rises over the row, and she wheels home, where the fire heals her
async function solRain(u,e,st,after){const F=RlFig3d,uid=u.uid,unit=document.getElementById('rlu-'+uid),A=BH_AZ[uid],a=fxSpot(uid),T=[...new Set(e.t)].map(fxSpot).filter(Boolean);if(!unit||!A||!a||!T.length)return false;
  // the one she lifts: the nearest to the middle of the row, and never a boss while there is someone else
  const B=rlUI().b.B,R=fxRow(T),who=q=>B.find(q.uid)||{},q=T.slice().sort((x,y)=>(who(x).boss?1e5:0)-(who(y).boss?1e5:0)+Math.abs(x.x-R.x)-Math.abs(y.x-R.x))[0],boss=!!who(q).boss;
  const d=fxDir(u),K=SOL_K[st],m=q.m,sp=vSp(),ring=unit.querySelector('.rlb-ring'),p=[A.x,A.z],t0=bhFloor(q.x,q.y),o0=bhSee(...p),L=Math.max(1.6,Math.hypot(t0[0]-p[0],t0[1]-p[1])/M_),HIT=2.1,END=3.8,cl=(x,y,t)=>Math.max(0,Math.min(1,(t-x)/(y-x)));
  const near=1-.06/L,back=1-1/L,way=t=>{if(t<.3)return 0;if(t<.88){const k=cl(.3,.88,t);return near*(k*k*(3-2*k)*.35+k*(2-k)*.65)}if(t<1.62)return near;if(t<2){const k=cl(1.62,2,t);return near+(back-near)*k*k*(3-2*k)}const k=cl(2.36,3.28,t);return back*(1-k*k*k*(k*(6*k-15)+10))};
  const at=t=>{const s=way(t),o=bhSee(p[0]+(t0[0]-p[0])*s,p[1]+(t0[1]-p[1])*s);return{x:o.x-o0.x,y:o.y-o0.y,k:o.k/o0.k}};
  // her talons reach the top of whoever stands there, and she never flies out of the picture
  const tag=document.getElementById('rlu-'+q.uid).__pt,top=Math.max(.6*m,Math.min(boss?2.4*m:1.7*m,tag?q.y-tag[1]:1.3*m)),me=a.m*at(.88).k,add=top*.94-1.02*1.44*me,room=q.y-54-top*.94-1.25*me,rise=Math.min(boss?.5:1,Math.max(.25,room/(.86*1.44*me))),G=solH(2,.88);
  const h=t=>{let y=solH(2,t);if(y>G&&t>.88&&t<2.6)y=G+(y-G)*rise;return(y*1.44*me+add*fxEase(cl(.4,.85,t))*(1-fxEase(cl(2.3,2.95,t))))/at(.88).k};
  A.want=bhAngle(p,t0);A.hold=performance.now()+3000;ring.style.visibility='hidden';F.move(uid,2,HIT);if(!solFly(u,END,at,h))return false;
  fxLater(.28,()=>{solRing(a,1.35*K,a.m,.55);renEmbers({x:a.x,y:a.y-.2*a.m},12,a.m,1.8);solPlumes({x:a.x,y:a.y-.8*a.m},5,a.m);A.way={p,q:t0,t0:performance.now(),ms:580/sp};fxDepth(unit,q.uid,.5)});
  let w=0;fxAdd(END-.6,0,(c,k,dt,t)=>{if(t<.3||t>.9&&t<2.3)return;w+=dt;if(w<.03)return;w=0;for(const i of[0,1]){const o=solMark(uid,i);if(o)solWisp(o,.3*me*K,me)}});   // her wings leave sparks while she flies there and home
  // she needs the top of the picture, so the skill's name makes way
  fxLater(.6,()=>document.querySelectorAll(`.rlb-ult[data-u="${uid}"]`).forEach(w=>{w.style.transition='opacity .25s';w.style.animation='none';w.style.opacity=0}));
  // the grab, the lift and the drop. Champions land lying down and get up again
  const n=document.querySelector('#rlu-'+q.uid+' .rlb-spr'),foot=()=>fxHand(uid,d,true),put=(x,y)=>n.style.translate=x||y?`${x.toFixed(1)}px ${y.toFixed(1)}px`:'';let f0=null,hy=0,hx=0;
  fxLater(.88,()=>{f0=foot();if(!f0)return;fxGlow('gold',f0,.9*m,.25);renEmbers(f0,10,m,2);rlbShake(false);F.held(q.uid);
    fxAdd(HIT-.88+.2,0,(c,k,dt,t)=>{t+=.88;if(t<1.62){const f=foot();if(f){hy=Math.min(0,f.y-f0.y);hx=(f.x-f0.x)*.8}put(hx+Math.sin(t*17)*.02*m,hy)}else if(t<HIT){const k=cl(1.62,HIT,t);put(hx*(1-k),hy*(1-k*k))}else put(0,-.06*m*Math.sin(Math.PI*cl(HIT,HIT+.2,t)))},()=>put(0,0))});
  if(who(q).kind==='hero')fxLater(HIT-.16,()=>{const s=F.fall(q.uid,.55);if(!s)return;const w=rlArenaAway[q.uid]=rlbDelay(s*1000).then(()=>{if(rlArenaAway[q.uid]===w)delete rlArenaAway[q.uid]})});else fxLater(HIT+.45,()=>{if(!F.down(q.uid))F.idle(q.uid,.3)});
  const tip=()=>solMark(uid,2);fxLater(1.76,()=>solGather(tip,12,me,.2));solSpark(tip,.45*K,me,.2,1.82);
  // the arrows from the sky set out a little earlier, so that all of them land together
  for(const o of T)if(o!==q)fxLater(HIT-.26,()=>solShoot({x:o.x-.5*o.m*(o.x<R.x?1:-1),y:Math.min(-10,o.y-4.6*o.m)},{x:o.x,y:o.y-.5*o.m},o.m,o.m,.26,1.3*K,{L:[1,1]}));
  fxLater(2.02,()=>{const o=tip();if(!o)return;fxGlow('fire',o,1.5*me,.2);solShoot(o,{x:q.x,y:q.y-.5*m},me,m,.08,1.3*K,{L:[.9,.9]})});
  rlArenaBack[uid]=(async()=>{await rlbDelay(2360);A.way={p:t0,q:p,t0:performance.now(),ms:920/sp};await rlbDelay(500);unit.style.zIndex='';await rlbDelay(420);if(!F.down(uid)&&unit.isConnected&&rlUI().b){const s=fxSpot(uid);if(s)solHeal(s,K)}
    await rlbDelay(560);A.way=null;bhRest(uid);A.want=A.turn=bhHome(u.side);if(!F.down(uid))F.idle(uid,.2);ring.style.visibility=unit.style.transition=unit.style.zIndex=''})();
  await rlbDelay(HIT*1000);if(!rlUI().b)return true;
  for(const o of T){const c={x:o.x,y:o.y-.55*o.m},s=o===q?1.45:1.05;solHit(c,s,o.m,K);solRing(o,(o===q?1.6:1.15)*K,o.m,.6);for(let i=0;i<7;i++)renFlame({x:o.x+Math.cos(i*.9)*.42*o.m,y:o.y+Math.sin(i*.9)*.42*o.m*FX_FLAT},vR(.5,.85)*o.m,vR(.45,.7),.5*o.m,0,Math.sin(i*.9)<0);if(fxAfter(after,o.uid,'burn'))fxLater(.2,()=>renBurn(o,1.7))}
  // the phoenix opens its wings over the whole row
  const W=Math.max(3.4*R.m,Math.min(VFX.W*1.02,R.len+3*R.m))/1.02,by=Math.max(.42*W,R.y-1.2*R.m);fxAdd(1.2,0,(c,k)=>{const o={x:R.x,y:by-.7*R.m*(1-Math.pow(1-k,3))},f=Math.min(.999,k);fx3Draw(c,'sol-bird',f,o,W);c.globalCompositeOperation='lighter';fx3Draw(c,'sol-bird',f,o,W,{a:.2})});
  rlbShake(true);await rlbDelay(120);return true}
// warm light runs up her
function solHeal(s,K){const m=s.m;solRing(s,.85*K,m,.7);for(let i=0;i<24;i++){const a=i*2.4,r=(.34+.12*(i%3)/2)*m;solAdd(.85,i*.022,(c,u)=>{const w=a+u*3;fxPic(c,FX_DOT[i%3?'fire':'gold'],s.x+Math.cos(w)*r*(1-u*.4),s.y-1.35*u*m+Math.sin(w)*r*FX_FLAT,(i%3?.2:.26)*m*Math.sin(Math.PI*Math.min(1,u*.9+.1)))})}}

const RL_ARENA={fox:[renSlash,renBolt,renWard],turtle:fxLives([kaiThrust,kaiWave,kaiCurrent]),ram:fxLives([cragSeismic,cragCrystal,cragBulwark]),moth:fxLives([nyxDash,nyxVolley,nyxNightfall]),tree:fxLives([fernSnare,fernSeeds,fernBloom]),
  ice:fxLives([arloCleave,arloLances,arloWard]),mole:fxLives([digJab,digToss,digBurrow]),bell:fxLives([chimeSound,chimeShards,chimeBurst]),thun:fxLives([brCleave,brVolley,brTempest]),wick:[wickGlob,wickSpit,wickFlick],beav:[burlWhack,burlToss,burlWall],crab:[brkGuard,brkSnap,brkLunge],lynx:[voltFist,voltChain,voltStorm],glass:[lysShard,lysSnare,lysFall],phx:[solArrow,solVolley,solRain],
  // Origa, Garrow, Tink, Vexis, Pip, Sage, Thorne, Milo, Brenna, Kestran, Ignis, Corvin, Aster, Kael, Kasim, Rowan, Aurelle, Marla, Maren, Bruna, Mirelle, Varek, Bram, Sable, Thalos, Rio, Wren and Tavi have only their 3D effects: without them the battle plays its usual version
  crane:fxLives([0,0,0].map(()=>()=>false)),tort:fxLives([0,0,0].map(()=>()=>false)),bug:fxLives([0,0,0].map(()=>()=>false)),bas:fxLives([0,0,0].map(()=>()=>false)),shroom:fxLives([0,0,0].map(()=>()=>false)),herb:fxLives([0,0,0].map(()=>()=>false)),stag:fxLives([0,0,0].map(()=>()=>false)),lance:fxLives([0,0,0].map(()=>()=>false)),med:fxLives([0,0,0].map(()=>()=>false)),pan:fxLives([0,0,0].map(()=>()=>false)),sal:fxLives([0,0,0].map(()=>()=>false)),raven:fxLives([0,0,0].map(()=>()=>false)),star:fxLives([0,0,0].map(()=>()=>false)),frowl:fxLives([0,0,0].map(()=>()=>false)),jack:fxLives([0,0,0].map(()=>()=>false)),flag:fxLives([0,0,0].map(()=>()=>false)),deer:fxLives([0,0,0].map(()=>()=>false)),marsh:fxLives([0,0,0].map(()=>()=>false)),otter:fxLives([0,0,0].map(()=>()=>false)),badger:fxLives([0,0,0].map(()=>()=>false)),cham:fxLives([0,0,0].map(()=>()=>false)),chain:fxLives([0,0,0].map(()=>()=>false)),boar:fxLives([0,0,0].map(()=>()=>false)),sab:fxLives([0,0,0].map(()=>()=>false)),ray:fxLives([0,0,0].map(()=>()=>false)),drum:fxLives([0,0,0].map(()=>()=>false)),bow:fxLives([0,0,0].map(()=>()=>false)),panda:fxLives([0,0,0].map(()=>()=>false)),
  'm:treant':[treSwat,treTimber]};
const rlArenaBack={};   // uid -> when she is back on her own spot
const rlArenaAway={};   // the same for fighters that others have to wait for, too
// play a skill the way the champion's arena does. Returns false when the battle should play its usual version.
async function rlArenaSkill(u,e,after){fxClose(null);const S=RL_ARENA[u.kind==='hero'?u.id:'m:'+rlMonArt(u)];
  // someone who was knocked away, or lies among the team, is back on his feet before the next blow
  for(const id of new Set([u.uid,...e.t]))if(rlArenaAway[id])await Promise.race([rlArenaAway[id],rlbDelay(5000)]);
  if(!S||!S[e.s]||STILL||!window.RlFig3d||!e.t.length)return false;
  if(rlArenaBack[u.uid]){await Promise.race([rlArenaBack[u.uid],rlbDelay(9000)]);delete rlArenaBack[u.uid]}
  if(!rlUI().b||!RlFig3d.has(u.uid))return false;
  const next=after.findIndex(x=>x.k==='act');bhTurn(u,e);fxCast(u,e.s,u.kind==='hero'?crStage(u.st||crSt(u.id)):0);
  // an effect that fails must never hold up a battle
  const r=await Promise.race([S[e.s](u,e,crStage(u.st||crSt(u.id)),next<0?after:after.slice(0,next)),rlbDelay(9000)]);
  if(r===false)return false;
  if(e.t.every(t=>{const x=document.getElementById('rlu-'+t);return x&&x.classList.contains('e')===!!u.side}))e.t.forEach(t=>{const x=document.getElementById('rlu-'+t);x.classList.add('blessed');setTimeout(()=>x.classList.remove('blessed'),650)});
  return true}
(function(){const st=document.createElement('style');st.textContent=`
.rlb-hitfx{position:absolute;left:0;top:calc(-1*var(--rt));pointer-events:none}
.rlb-floorfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.rlb-night{position:absolute;inset:-5%;background:#0a0618;opacity:0;pointer-events:none}`;document.head.appendChild(st)})();
