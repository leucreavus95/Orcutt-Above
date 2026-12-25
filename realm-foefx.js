/* ================================================================
   ORCUTT ABOVE · THE REALM · the 3D monsters' skills in Realm battles
   Same idea and same tools as realm-arenafx.js (loaded just before this): what flies, bursts and glows when a monster strikes,
   with the timing of its arena page. Its body moves are in renbattle/foe3d.js.
   Each monster has two skills; bosses and elites have a third, Cataclysm (foeCata), which looks like their element.
   The land bosses each have their own (realm-bossfx.js).
   ================================================================ */

/* ---------- colors: they follow the region, like the monster's own (realm-foeskin.js) ---------- */
// goo and ink are 3D pictures, one set to a color: goo-glob, -pool, -cling, -burst with this ending
const FOE_GOO={g:'',e:'-red',t:'-blue'};
const FOE_BREATH={e:['#fff0a0','#ff8a1c','#c81e08'],t:['#e4fbff','#38b8e8','#0b5f9a'],l:['#ffffff','#ffe27a','#d99a1e'],s:['#ffffff','#bfe6ff','#6fa9d6']};
const FOE_GHOST={t:'#6fe6ee',l:'#ffe58a',d:'#b98aff',s:'#cfeeff',a:'#ffc070'},FOE_WISP={t:'#0a8cf0',l:'#ffb414',s:'#6fd4ff',a:'#ff6200'};
const FOE_WIND={g:'#a8f0b8',l:'#ffe08a',d:'#c99bff',s:'#cfeeff'},FOE_FEATHER={g:['#1f8a4e','#8fd8a8'],l:['#b97a12','#ffdf8f'],d:['#7a2cb4','#d0a4ff'],s:['#2a68b4','#bfe0ff']};
// each kind's own way home after a blow (renbattle/fx/monsters.js); the inkling never leaves its place
const MON_HOME={slime:'bounce',wolf:'gallop',treant:'vine',owl:'loop',golem:'stones',imp:'fire',drake:'blast',crab:'scuttle',wisp:'comet',specter:'mist',papergolem:'plane'};
const foeCol=(map,u,any)=>map[rlFoeReg(u.el)]||map[any];
// what a drake breathes: the land's own, but in the Archive his element, so that a water drake breathes water there and not fire
const draReg=u=>{const r=rlFoeReg(u.el);return r==='a'&&u.el==='water'?'t':r};
// a soft light of any color; pale: how white its heart is. Each one is painted once and kept, so a chance paleness comes from vPale, in steps of a
// twentieth that nobody can tell apart: every spark used to get a picture of its own, 2000 after an hour
const vPale=(a,b)=>Math.round(vR(a,b)*20)/20;
function fxTone(col,pale=.75){const k=col+pale;if(!FX_DOT[k]){const n=parseInt(col.slice(1),16),c=[n>>16,n>>8&255,n&255],h=c.map(v=>Math.round(v+(255-v)*pale));fxDot(k,[[0,`rgba(${h},1)`],[.35,`rgba(${c},.85)`],[1,`rgba(${c},0)`]])}return k}
const foeRgba=(col,a)=>{const n=parseInt(col.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};

/* ---------- tools ---------- */
// a soft puff that flies off and fades. add: it shines
function foePuff(p,size,{vx=0,vy=0,life=.5,col,pale=.5,add=true,grow=1.1,a=.85,slow=.6}={}){let x=p.x,y=p.y;const k=fxTone(col,pale);
  fxAdd(life,0,(c,u,dt)=>{x+=vx*dt*(1-u*slow);y+=vy*dt*(1-u*slow);if(add)c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],x,y,size*(.6+grow*u),{a:a*(1-u)})})}
function foeBlast(p,n,m,speed,col){fxGlow(fxTone(col),p,1.3*m,.25);for(let i=0;i<n;i++){const a=i*2.4,v=speed*vR(.5,1.2)*m;foePuff(p,vR(.2,.42)*m,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-.25*speed*m,life:vR(.35,.6),col,pale:vPale(.2,.8)})}}
// light that hangs in the air behind a hand, a tail or a mouth. lines: how many, side by side
function foeTrail(uid,d,m,dur,col,{delay=0,w=.14,open=false,lines=1,keep=.2}={}){const H=[],S=Array.from({length:12+4*lines},(_,i)=>{const o=vR(-.5,.5),k=1-Math.abs(o)*2;return{o:lines>1?((i%lines)-(lines-1)/2)/lines+o*.22:o,r:vR(.012,.05)*(.5+k),a:vR(0,.22),b:vR(.4,1)*(.6+.4*k),al:vR(.3,.85),w:i%3===0}});fxAdd(dur+keep,delay,(c,u,dt,t)=>{const p=t<dur&&fxHand(uid,d,open);if(p)H.unshift([p.x,p.y,t]);while(H.length&&t-H[H.length-1][2]>keep)H.pop();if(H.length<2)return;
  // a smooth curve through the places it was, as a ribbon that thins out toward the oldest
  const P=[];for(let i=0;i<H.length-1;i++){const a=H[Math.max(0,i-1)],b=H[i],e=H[i+1],f=H[Math.min(H.length-1,i+2)];for(let k=0;k<1;k+=.2)P.push([0,1,2].map(n=>.5*(2*b[n]+(e[n]-a[n])*k+(2*a[n]-5*b[n]+4*e[n]-f[n])*k*k+(3*b[n]-a[n]-3*e[n]+f[n])*k*k*k)))}
  if(P.length<3)return;const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]}),E=P.length-1;
  // many thin streaks side by side, each with its own length and brightness, like bristles of a brush; no hard edge around them
  for(const s of S){const i0=s.a*E|0,i1=Math.max(i0+2,s.b*E|0);if(i1>E)continue;c.globalAlpha=s.al;c.fillStyle=s.w?'#ffffff':col;c.beginPath();const at=(i,sd)=>{const f=1-i/E,z=(i-i0)/(i1-i0),r=s.r*w*m*Math.sin(Math.PI*Math.pow(z,.55)),o=s.o*w*m*(.35+.65*f)*(lines>1?1.5:1)*Math.min(1,i*.3+.3);c.lineTo(P[i][0]+N[i][0]*(o+r*sd),P[i][1]+N[i][1]*(o+r*sd))};for(let i=i0;i<=i1;i++)at(i,1);for(let i=i1;i>=i0;i--)at(i,-1);c.fill()}})}
// claw marks ripped across a body: bare, burning or frozen, as their color says. turn: their slant
function foeClaws(p,size,{turn=.7,flip=1,col='#ffffff',life=.6,delay=0}={}){const k=fxKindOf(col);fx3(k==='fire'?'rip-fire':'frost water volt'.includes(k)&&col!=='#ffffff'?'rip-ice':'rip',p,size*.66,{life,delay,d:flip,r:turn})}
const foeDust=(p,size,o)=>fxCloud(fxGround()==='frost'?'crag-snow':'crag-dust',p,size,{life:.55,a:.7,...o});
const foeStones=(p,n,m,o)=>{const L=fxGround()==='frost'?[0,1,2,3].map(i=>'shard-ice#'+i):CRAG_ROCK.map(k=>fxTint(k,'#b9b2a6')||k);fxBits(L,{x:p.x,y:p.y-.1*m},n,m,{out:[.8,2.4],up:[1.6,3.4],size:[.08,.17],life:[.6,1],floor:p.y,...o})};
const foeAims=e=>e.t.map(fxSpot).filter(Boolean);

/* ---------- the golem ---------- */
// Slam: he charges in and brings both fists down; the ground splits under the target
async function golSlam(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:1.1,lead:.7,early:.12,after:.85});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.2,0);
  treCrack(p,1.9*m,2.2);fxRing(p,1.7,.5,'#fff0cf',m);foeDust({x:p.x,y:p.y-.1*m},1.1*m);for(const s of[-1,1])foeDust({x:p.x+s*.5*m,y:p.y},.7*m,{delay:.04});foeStones(p,14,m);rlbShake(true);R.home();await rlbDelay(110);return true}
// Harden: he knocks his fists together twice, then stands like a rock
async function golHarden(u){const a=fxSpot(u.uid),d=fxDir(u),lead=1.05,m=a&&a.m,ice=fxGround()==='frost',ring=ice?'#bfe6ff':'#ffe0a0',glow=ice?fxTone(ring,.7):'gold';if(!a)return false;RlFig3d.move(u.uid,1,lead);
  const knock=n=>()=>{const r=fxHand(u.uid,d),l=fxHand(u.uid,d,true);if(!r||!l)return;const p=fxMix(r,l,.5);foeStones({x:p.x,y:p.y+.1*m},n,m,{size:[.05,.11],floor:a.y});fxGlow(glow,p,.6*m,.2);rlbShake(false)};fxLater(.38,knock(5));fxLater(.7,knock(8));
  await rlbDelay(lead*1000);fxRing(a,1.8,.7,ring,m);fxRing(a,1.2,.7,ring,m,.12);fxGlow(glow,{x:a.x,y:a.y-.6*m},2.2*m,.55);foeDust({x:a.x-.6*m,y:a.y},.8*m);foeDust({x:a.x+.6*m,y:a.y},.8*m);rlbShake(false);
  // stones (ice in the ice land) lift off the ground around him, and snap onto his body
  for(let i=0;i<9;i++){const w=i/9*6.283,n=rlRand(CRAG_ROCK),im=ice?'shard-ice#'+i%4:fxTint(n,'#b9b2a6')||n,s=vR(.14,.24)*m,r0=vR(0,6);fxAdd(.95,i*.02,(c,k)=>{const g=fxEase(Math.min(1,k/.55)),z=k>.6?fxEase((k-.6)/.4):0,r=(.95-.65*z)*m;fxPic(c,im,a.x+Math.cos(w+k*2)*r,a.y-(.1+.75*g)*m+Math.sin(w+k*2)*r*FX_FLAT*(1-z),s*Math.min(1,k*6),{r:r0+k*4,a:k>.9?(1-k)*10:1})})}
  await rlbDelay(300);return true}

/* ---------- the slime ---------- */
// a lump of goo in an arc that lands as a small puddle (splat: false when it hits a body). C: the ending of its pictures
function gooBlob(a,b,size,up,C,{time=.42,delay=0,onHit,splat=true}={}){const at=k=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k-up*4*k*(1-k)}),n=vR(0,1);fxAdd(time,delay,(c,k)=>{const p=at(k),q=at(k+.02);fx3Draw(c,'goo-glob'+C,(k*1.4+n)%1,p,size/.62*Math.min(1,.55+k*3),{r:Math.atan2(q.y-p.y,q.x-p.x)})},()=>{if(splat)fx3('goo-pool'+C,b,size*.85,{life:.8,d:n<.5?1:-1});if(onHit)onHit()})}
const gooDrops=(p,n,m,r,C)=>{for(let i=0;i<n;i++){const a=vR(0,6.283),l=r*vR(.5,1.1)*m;gooBlob(p,{x:p.x+Math.cos(a)*l,y:p.y+Math.sin(a)*l*FX_FLAT},vR(.07,.16)*m,vR(.3,.65)*m,C,{time:vR(.35,.5)})}};
// a puddle that runs out, bubbles, and sinks away
const gooPuddle=(p,r,C,life=2.4,delay=0)=>fx3('goo-pool'+C,p,r/.92,{life,delay,floor:true,d:Math.random()<.5?1:-1});
// Gloop: he hops in and flops on the target; the goo sticks
async function sliGloop(u,e){const C=foeCol(FOE_GOO,u,'g'),R=await fxRunIn(u,e.t[0],0,{reach:1.35,own:true,lead:.7,early:.1,after:.8});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,0);
  gooPuddle(p,.85*m,C);gooDrops({x:p.x,y:p.y-.25*m},14,m,1,C);fxRing(p,1.3,.45,C===''?'toxic':'dust',m);rlbShake(false);R.home();await rlbDelay(110);return true}
// Split Splash: he swells up, bursts, and a lump of him lands on everyone
async function sliSplash(u,e){const T=foeAims(e),a=fxSpot(u.uid),C=foeCol(FOE_GOO,u,'g'),lead=.86;if(!T.length||!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const s={x:a.x,y:a.y-.65*a.m};fxRing(a,2,.5,C===''?'toxic':'dust',a.m);gooDrops(s,9,a.m,1.2,C);rlbShake(false);T.forEach((q,i)=>gooBlob(s,{x:q.x,y:q.y-.1*q.m},.42*q.m,(1+.12*i)*q.m,C,{time:.46,delay:i*.03,onHit(){gooPuddle(q,.62*q.m,C,2);gooDrops({x:q.x,y:q.y-.2*q.m},7,q.m,.7,C);if(!i)rlbShake(true)}}));
  await rlbDelay(500);return true}

/* ---------- the wolf ---------- */
// Pounce: he gallops in, leaps claws first, tears twice across the target and bites
async function wolPounce(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:1.75,own:true,lead:.62,early:.05,after:1.35});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.72);
  const bits=(n,y)=>vfxPuff(fxAt(q,d,-.12,y),n,m);
  foeClaws(p,1.05*m,{flip:d});bits(10,.8);fxRing(q,1.1,.4,'#fff0cf',m);rlbShake(true);fxLater(.1,()=>foeClaws({x:p.x,y:p.y-.05*m},.9*m,{flip:-d,turn:.85}));
  for(const t of[.2,.32,.44])fxLater(t,()=>{bits(3,.9);rlbShake(false)});fxLater(.56,()=>{foeClaws({x:p.x,y:p.y+.05*m},.8*m,{flip:d,turn:.4});bits(8,.8)});
  R.home();await rlbDelay(110);return true}
const vfxPuff=(p,n,m)=>{for(let i=0;i<n;i++)vfxP({x:p.x,y:p.y,vx:vR(-1.8,1.8)*m,vy:-vR(.2,2)*m,ay:5*m,life:vR(.35,.7),s:vR(2,4.5),c:rlRand(['#ffe9c0','#ffffff','#e8c98a']),glow:false})};
// Howl: rings of sound leave his mouth and the whole pack answers
async function wolHowl(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),lead=.9;if(!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const call=(r)=>{const p=fxHand(u.uid,d,true),m=a.m;if(!p)return;for(let i=0;i<3;i++)fxAdd(.7,i*.07,(c,k)=>{const s=(.1+r*1.25*k)*m;c.translate(p.x+d*(.12+.7*k)*m,p.y-(.1+1.1*k)*m);c.rotate(d*.55);c.scale(1,.42);fxPic(c,'halo-gold',0,0,s*2.5,{k:(k*.8+i*.3)%1,a:.95*(1-k)})});fxRing(a,1.2+r,.8,'#ffe7a0',m)};
  call(.4);fxLater(.36,()=>call(.55));fxLater(.72,()=>call(.7));
  T.forEach((q,i)=>fxLater(.15+i*.08,()=>{fxGlow('ember',{x:q.x,y:q.y-.55*q.m},1.5*q.m,.6);for(let k=0;k<9;k++)foePuff({x:q.x+vR(-.45,.45)*q.m,y:q.y-vR(0,.5)*q.m},vR(.08,.16)*q.m,{vy:-vR(.8,1.7)*q.m,life:vR(.5,.9),col:'#ff7a3a',pale:.6,grow:.2})}));
  await rlbDelay(420);return true}

/* ---------- the drake ---------- */
// Tail Whip: he charges in, spins once, and the tail comes round like a club
async function draWhip(u,e){const s=fxSpot(u.uid),R=await fxRunIn(u,e.t[0],0,{reach:1.45,own:true,lead:.6,early:.05,after:1.25});if(!R||!s)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.6);
  foeTrail(u.uid,d,m,.3,'#ffe9c0',{w:.36,keep:.3});vfxPuff(p,22,m);fxRing(q,1.4,.4,'#fff0cf',m);foeDust({x:q.x,y:q.y-.05*m},.9*m);foeStones(q,6,m,{size:[.05,.1]});rlbShake(true);R.home();await rlbDelay(110);return true}
// Breath: he rears up, fills his chest and pours fire (or water, frost, light) over the whole team
async function draBreath(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),lead=.84,reg=draReg(u),C=FOE_BREATH[reg]||FOE_BREATH.e;if(!T.length||!a)return false;RlFig3d.move(u.uid,1,lead);
  for(let t=.3;t<lead;t+=.06)fxLater(t,()=>{const p=fxHand(u.uid,d,true);if(p)foePuff({x:p.x+d*vR(.1,.5)*a.m,y:p.y+vR(-.3,.3)*a.m},.14*a.m,{vx:-d*.8*a.m,life:.25,col:C[1]})});
  await rlbDelay(lead*1000);rlbShake(false);fxRing(a,1.1,.5,'dust',a.m);
  // a stream to each of them, out of his mouth: white hot at first, dark at the end
  const K=C.map((c,i)=>fxTone(c,[.7,.3,.05][i])),shine=reg!=='t'&&reg!=='s',dur=.98;let owed=0,n=0;fxAdd(dur,0,(c0,u0,dt)=>{owed+=dt*Math.min(190,80+T.length*30);const p=fxHand(u.uid,d,true);if(!p)return;while(owed>1){owed--;const i=n++,pic=reg==='s'?'blast-frost':reg==='t'||reg==='l'?null:'blast-fire',one=pic?T.length>1?2:3:1;if(i%one)continue;const q=T[i/one%T.length],b={x:q.x-d*vR(-.35,.45)*q.m,y:q.y-vR(.05,.95)*q.m},o={x:p.x+d*.05*a.m,y:p.y+vR(-.03,.03)*a.m},s=vR(.75,1.15)*q.m,h=vR(.4,.55);
    const tn=vR(-.6,.6);
    fxAdd(h,0,(c,k)=>{const x=fxMix(o,b,1-Math.pow(1-k,1.4)),z=s*(.3+.95*k),al=Math.min(1,k*8)*Math.pow(1-k,.55),f=k<.3?0:Math.min(1,(k-.3)/.45);if(pic){fx3Draw(c,pic,.1+k*.62,x,z*.62,{a:al*1.1,r:tn});return}fxPic(c,FX_DOT[K[1]],x.x,x.y,z,{a:al*(1-f)});fxPic(c,FX_DOT[K[2]],x.x,x.y,z*1.1,{a:al*f*.9});if(k<.75){if(shine)c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[K[0]],x.x,x.y,z*.85,{a:al*.6*(1-k/.75)})}})}});
  await rlbDelay(420);T.forEach((q,i)=>fxLater(i*.05,()=>{if(reg==='t')kaiSplash(q,.8,q.m,4);else if(reg==='s')arloShards({x:q.x,y:q.y-.5*q.m},6,q.m);else if(reg==='l')fxSparks('gold',{x:q.x,y:q.y-.5*q.m},12,q.m);else{renBurst({x:q.x,y:q.y-.4*q.m},q.m*.8);renBurn(q,.8)}}));rlbShake(true);await rlbDelay(60);return true}

/* ---------- the specter ---------- */
// Chill Touch: right claw, left claw, then he clamps on and drinks the warmth out of the target
async function speTouch(u,e){const G=foeCol(FOE_GHOST,u,'d'),s=fxSpot(u.uid);if(!s)return false;const R=await fxRunIn(u,e.t[0],0,{reach:1.55,own:true,lead:.48,early:.05,after:1.45});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.85);
  foeTrail(u.uid,d,m,.16,G,{lines:3});foeClaws(p,.95*m,{flip:d,col:G});vfxPuff(p,8,m);rlbShake(false);fxLater(.23,()=>{foeClaws(p,.95*m,{flip:-d,col:G,turn:.6});vfxPuff(p,8,m);rlbShake(false)});
  // warm light streams out of the target, into his mouth
  for(let t=.45;t<.82;t+=.018)fxLater(t,()=>{const a={x:q.x+vR(-.25,.25)*m,y:q.y-vR(.4,1.15)*m},via={x:a.x-d*vR(.2,.5)*m,y:a.y-vR(.2,.6)*m},k0=fxTone(G,vPale(.4,.9)),r=vR(.1,.2)*m;fxAdd(.36,0,(c,k)=>{const b=fxHand(u.uid,d,true)||a,x=fxMix(fxMix(a,via,k),fxMix(via,b,k),k);c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],x.x,x.y,r*(1.2-.7*k),{a:Math.min(1,k*6)*.9})})});
  fxLater(.45,()=>fxAdd(.7,0,(c,k)=>{c.globalAlpha=.55*Math.sin(Math.PI*k);fxPic(c,FX_DOT[fxTone('#cfe9f5',.5)],q.x,q.y-.6*m,1.7*m,{a:.55*Math.sin(Math.PI*k)})}));
  fxLater(.85,()=>{arloShards({x:p.x,y:p.y},9,m,.12);fxRing(q,1.3,.45,G,m);rlbShake(true)});R.home();await rlbDelay(110);return true}
const foeSs=(a,b,x)=>fxEase(Math.min(1,Math.max(0,(x-a)/(b-a))));
// a dead knight's gauntlet that bursts out of the floor under someone, clenches, and sinks back. It reaches to the waist, so that his head and
// his health bar stay in sight. G: the light that comes up with it
function graveHand(q,G,delay,onUp){const m=q.m;for(let i=0;i<7;i++)fxLater(delay+i*.06,()=>foePuff({x:q.x+vR(-.4,.4)*m,y:q.y+vR(-.08,.08)*m},vR(.3,.5)*m,{vy:-.5*m,life:.5,col:G,pale:.2,a:.5}));treCrack(q,1.2*m,1.5);
  fx3('hand',{x:q.x,y:q.y+.1*m},.6*m,{delay:delay+.42,life:1.25,d:Math.random()<.5?1:-1});if(onUp)fxLater(delay+.56,onUp)}
// Grave Grasp: he drives his claws into the ground, and giant hands burst up under everyone
async function speGrasp(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),G=foeCol(FOE_GHOST,u,'d'),lead=.66;if(!T.length||!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  for(const o of[false,true]){const p=fxHand(u.uid,d,o);if(p&&!o){foeDust({x:p.x,y:a.y},.6*a.m);foeStones({x:p.x,y:a.y},6,a.m,{size:[.05,.1]})}}rlbShake(false);
  T.forEach((q,i)=>graveHand(q,G,i*.05,()=>{treCrack(q,1.3*q.m,1.2);foeStones(q,7,q.m,{size:[.06,.12]});foeDust(q,.45*q.m,{life:.35});rlbShake(!i)}));fxLater(1.08,()=>fxRing(a,3.4,.6,G,a.m));
  await rlbDelay(830);return true}

/* ---------- the wisp ---------- */
// Flicker: he slams in like a wrecking ball, swings back, and comes again, bursting open in fire
async function wisFlicker(u,e){const G=foeCol(FOE_WISP,u,'a'),s=fxSpot(u.uid);if(!s)return false;const wake=(t0,t1)=>{for(let t=t0;t<t1;t+=.02)fxLater(t,()=>{const p=fxHand(u.uid,fxDir(u));if(p)foePuff({x:p.x+vR(-.2,.2)*s.m,y:p.y+vR(-.25,.25)*s.m},vR(.25,.45)*s.m,{vy:-.4*s.m,life:.4,col:G})})};
  const R=await fxRunIn(u,e.t[0],0,{reach:1.5,own:true,lead:.42,early:.02,after:1.3});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,.65);wake(.3,.5);
  foeBlast(p,9,m,1.3,G);vfxPuff(p,10,m);rlbShake(false);fxLater(.5,()=>{foeBlast(p,24,m,2.5,G);fxRing(q,2,.5,G,m);foeDust(q,.9*m);foeStones(q,8,m,{size:[.05,.11]});rlbShake(true)});R.home();await rlbDelay(110);return true}
// Glow: his shell opens and three slow waves of light heal his allies
async function wisGlow(u,e){const T=foeAims(e),a=fxSpot(u.uid),G=foeCol(FOE_WISP,u,'a'),lead=.72;if(!a)return false;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);const m=a.m,k0=fxTone(G,.55);
  const wave=()=>{fxRing(a,3.4,.95,G,m);fxAdd(.7,0,(c,u)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],a.x,a.y-.75*m,(1.2+3*u)*m,{a:.5*(1-u)})});
    for(const q of T)for(let i=0;i<5;i++)fxAdd(vR(.8,1.2),vR(0,.2),(()=>{const x=q.x+vR(-.5,.5)*q.m,s=vR(.06,.11)*q.m;return(c,u)=>{const y=q.y-(.05+1.1*u)*q.m,z=s*Math.sin(Math.PI*u)*1.4;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],x,y,z*3,{a:.6});c.globalCompositeOperation='source-over';c.globalAlpha=Math.sin(Math.PI*u);c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.55,y);c.lineTo(x,y+z);c.lineTo(x-z*.55,y);c.fill()}})())};
  wave();fxLater(.4,wave);fxLater(.8,wave);await rlbDelay(450);return true}

/* ---------- the owl ---------- */
// a feather like a blade, pointing right
const FOE_QUILL={};function foeQuill(C){const k=C[0];if(FOE_QUILL[k])return FOE_QUILL[k];const c=document.createElement('canvas');c.width=160;c.height=48;const x=c.getContext('2d'),half=(s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(156,24);x.quadraticCurveTo(110,24+s*20,50,24+s*18);x.lineTo(44,24+s*9);x.lineTo(34,24+s*16);x.lineTo(14,24+s*9);x.lineTo(4,24);x.fill()};
  x.lineJoin='round';half(-1,C[1]);half(1,C[0]);x.strokeStyle='#f4fff8';x.lineWidth=3;x.beginPath();x.moveTo(4,24);x.lineTo(150,24);x.stroke();return FOE_QUILL[k]=c}
// feathers that drift down
const foeShed=(p,n,m,C)=>{for(let i=0;i<n;i++)vfxP({x:p.x+vR(-.3,.3)*m,y:p.y+vR(-.3,.3)*m,vx:vR(-1.2,1.2)*m,vy:-vR(0,1.3)*m,ay:1.6*m,drag:.94,life:vR(.9,1.6),s:vR(.05,.09)*m,c:rlRand(C),shape:'leaf',vr:vR(-6,6),glow:false})};
// Feather Storm: each wing throws a volley of blades, then he comes talons first
async function owlStorm(u,e){const C=foeCol(FOE_FEATHER,u,'g'),W=foeCol(FOE_WIND,u,'g'),R=await fxRunIn(u,e.t[0],0,{reach:1.34,own:true,lead:.44,early:.02,after:1.7});if(!R)return false;const{q,d}=R,m=q.m,im=foeQuill(C);
  const volley=open=>{const p=fxHand(u.uid,d,open);if(!p)return;for(let i=0;i<8;i++){const a={x:p.x+vR(-.1,.1)*m,y:p.y+vR(-.25,.25)*m},b=fxAt(q,d,vR(-.15,.1),vR(.3,1.1)),an=Math.atan2(b.y-a.y,(b.x-a.x)*d);
    fxShot(im,a,b,.14*m,{time:.17,delay:i*.014,ax:.9,trail:x=>foePuff(x,.1*m,{life:.18,col:W,grow:0,a:.5}),onHit(){vfxPuff(b,1,m);fxAdd(.75,0,(c,k)=>fxPic(c,im,b.x,b.y+Math.max(0,k-.55)**2*2.5*m,.14*m,{ax:.9,d,r:an,a:Math.min(1,(1-k)*4)}))}})}};
  volley(false);fxLater(.26,()=>volley(true));fxLater(.2,()=>rlbShake(false));fxLater(.46,()=>rlbShake(false));
  const p=fxAt(q,d,-.1,.85);[.77,.9,1.04].forEach((t,i)=>fxLater(t,()=>{foeClaws({x:p.x,y:p.y+(i-1)*.08*m},.9*m,{flip:i%2?-d:d,col:W,turn:[.7,.9,.45][i]});vfxPuff(p,6,m);foeShed(p,3,m,C);rlbShake(i===2)}));R.home();await rlbDelay(240);return true}
// a whirlwind, in the color of the land (FX3_LAND). path(t): where its foot is and how big it is (size 1 is 1.75 m tall); [x, y, size, opacity] or null
const foeTwister=(m,dur,path)=>fxAdd(dur,0,(c,u,dt,t)=>{const P=path(t);if(P&&P[2]>.02&&P[3]>0)fx3Draw(c,'whirl',.16+.56*u,{x:P[0],y:P[1]},P[2]*m*.82,{a:P[3]})});
// lifted off the ground, spun and dropped
function foeLift(q,h,time=.62){const F=RlFig3d,el=document.getElementById('rlu-'+q.uid),n=el&&el.querySelector('.rlb-spr');if(!n)return;F.knock(q.uid,true);const y=-h*q.m,s=vSp();
  n.animate([{translate:'0px 0px',easing:'cubic-bezier(.2,.6,.4,1)'},{translate:`${.06*q.m}px ${y}px`,offset:.4},{translate:`${-.06*q.m}px ${y*.9}px`,offset:.7,easing:'ease-in'},{translate:'0px 0px'}],{duration:time*1000/s});
  fxLater(time,()=>{foeDust(q,.7*q.m);foeStones(q,3,q.m,{size:[.05,.09]});if(!F.down(q.uid))F.idle(q.uid,.25)})}
// Cyclone: he spins a whirlwind up around himself and throws it through the whole team
async function owlCyclone(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),W=foeCol(FOE_WIND,u,'g'),C=foeCol(FOE_FEATHER,u,'g'),lead=1.4;if(!T.length||!a)return false;RlFig3d.move(u.uid,1,lead);
  // it runs from the front of the team to the back
  const Q=[...T].sort((x,y)=>d*(x.x-y.x)),m=a.m,n=Q.length,go=.3,step=.2,way=t=>{if(t<=0)return[a,a,0];if(t<go)return[a,Q[0],t/go];const i=Math.min(n-1,Math.floor((t-go)/step)),k=(t-go)/step-i;return i<n-1?[Q[i],Q[i+1],Math.min(1,k)]:[Q[i],Q[i],0]},end=go+step*(n-1)+.55;
  const born=lead-.72;fxLater(born,()=>foeTwister(m,.72+end,t=>{const g=foeSs(0,.68,t),z=t-.72,[p,q,k]=way(z),x=fxMix(p,q,k),out=foeSs(end-.35,end,z);return[x.x,x.y+.04*m,g*(1+.35*out)*(z>0?1+.15*Math.min(1,z/go):1),g*(1-out)]}));
  await rlbDelay(lead*1000);rlbShake(false);fxRing(a,2.2,.5,W,m);foeShed({x:a.x,y:a.y-.8*m},8,m,C);Q.forEach((q,i)=>fxLater(go+i*step-.04,()=>{foeLift(q,.42);foeDust(q,.6*q.m);rlbShake(false)}));
  await rlbDelay((go+step*(n-1)*.5+.15)*1000);return true}

/* ---------- the imp ---------- */
const FOE_FIRE={e:['#fff0a0','#ff8a1c','#d42a08'],d:['#f4dcff','#b04cff','#5a10b8']};
// halfway between his two hands
const impGrip=(u,d)=>{const r=fxHand(u.uid,d),l=fxHand(u.uid,d,true);return r&&l?fxMix(r,l,.5):r};
// a lick of fire: white hot at first, dark at the end
const impFlame=(p,size,C,o)=>{foePuff(p,size,{col:C[2],pale:.05,...o});foePuff(p,size*.75,{col:C[1],pale:.55,...o})};
// Firebolt: his wings lift him, fire grows between his claws, and he drives it into the target
async function impBolt(u,e){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),C=foeCol(FOE_FIRE,u,'e'),lead=.92;if(!q||!a)return false;const m=a.m,k0=fxTone(C[1],.85);RlFig3d.move(u.uid,0,lead);fxLater(.24,()=>foeDust(a,.8*m));
  for(let t=.36;t<lead-.02;t+=.035)fxLater(t,()=>{const p=impGrip(u,d),k=foeSs(.36,.84,t);if(!p)return;fxGlow(k0,p,(.2+.6*k)*m,.1);impFlame({x:p.x+vR(-.08,.08)*m,y:p.y+vR(-.08,.08)*m},(.12+.26*k)*m,C,{vy:-.6*m,life:.3})});
  await rlbDelay(lead*1000);const p=impGrip(u,d)||{x:a.x+d*.4*m,y:a.y-.7*m},b=fxAt(q,d,-.06,.6),fly=.2;let owed=0;
  fxAdd(fly,0,(c,k,dt)=>{const x=fxMix(p,b,k);c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],x.x,x.y,.95*m,{a:1});fxPic(c,FX_DOT[k0],x.x,x.y,.5*m,{a:1});owed+=dt*110;while(owed>1){owed--;impFlame({x:x.x+vR(-.09,.09)*m,y:x.y+vR(-.09,.09)*m},vR(.2,.42)*m,C,{vy:-.5*m,life:vR(.2,.4)})}});
  await rlbDelay(fly*1000);const n=q.m;foeBlast(b,16,n,2.1,C[1]);fxRing(q,1.5,.45,C[1],n);fxBits(CRAG_ROCK,{x:b.x,y:b.y},5,n,{size:[.05,.09],floor:q.y});rlbShake(true);
  for(let t=.05;t<.9;t+=.06)fxLater(t,()=>impFlame({x:q.x+vR(-.25,.25)*n,y:q.y-vR(.1,.95)*n},vR(.16,.32)*n*(1.1-t*.6),C,{vy:-.9*n,life:.42}));await rlbDelay(70);return true}
// what he holds goes up with his claws for `up` seconds, then straight down onto its own spot in `fall` seconds, where it bounces once.
// It stays right above that spot: when his claws swing aside, he moves the other way instead
function impCarry(u,q,d,up,fall){const spr=id=>{const el=document.getElementById('rlu-'+id);return el&&el.querySelector('.rlb-spr')},n=spr(q.uid),me=spr(u.uid),p0=impGrip(u,d);if(!n||!me||!p0)return;
  const put=(e,x,y)=>e.style.translate=x||y?`${x.toFixed(1)}px ${y.toFixed(1)}px`:'';let high=0,aside=0;RlFig3d.held(q.uid);
  fxAdd(up+.85,0,(c,k,dt,t)=>{const p=impGrip(u,d);if(t<up){if(p){const g=foeSs(0,.15,t);high=Math.min(0,p.y-p0.y)*g;aside=(p0.x-p.x)*foeSs(0,.4,t)}put(n,Math.sin(t*17)*.02*q.m*(1-foeSs(up-.2,up,t)),high)}
    else if(t<up+fall)put(n,0,high*(1-((t-up)/fall)**2));else put(n,0,t<up+fall+.2?-.07*q.m*Math.sin((t-up-fall)/.2*Math.PI):0);
    put(me,aside*(1-foeSs(up+.1,up+.8,t)),0)},()=>{put(n,0,0);put(me,0,0)});
  // on the way down it goes limp, lands in its defeat pose, lies there and gets up; whoever strikes it or needs it next waits for that
  fxLater(up-.02,()=>{const s=RlFig3d.fall(q.uid,.55);if(!s)return;const w=rlArenaAway[q.uid]=rlbDelay(s*1000).then(()=>{if(rlArenaAway[q.uid]===w)delete rlArenaAway[q.uid]})})}
// Snatch: he springs at the target, hooks his claws in, hauls it into the air and hurls it to the floor, so that its armor cracks
async function impSnatch(u,e){const R=await fxRunIn(u,e.t[0],1,{reach:1.45,own:true,lead:.45,early:.2,after:.75});if(!R)return false;const{q,d}=R,m=q.m,b=fxAt(q,d,-.1,.6);
  vfxPuff(b,8,m);rlbShake(false);impCarry(u,q,d,.9,.15);for(const t of[.15,.45])fxLater(t,()=>foeDust({x:q.x,y:q.y},.9*m));
  await rlbDelay(1050);treCrack(q,1.7*m,2);fxRing(q,1.8,.5,'#fff0cf',m);foeDust(q,1.1*m);for(const s of[-1,1])foeDust({x:q.x+s*.45*m,y:q.y},.7*m,{delay:.04});foeStones(q,12,m);
  fxBits(CRAG_ROCK.map(k=>fxTint(k,'#7f8da8')||k),{x:q.x,y:q.y-.4*m},7,m,{out:[1.2,2.6],up:[1.8,3.4],size:[.09,.15],life:[.6,.9],floor:q.y});rlbShake(true);R.home();await rlbDelay(110);return true}

/* ---------- the crab ---------- */
// a white star where two claws meet
const craSnap=(p,size)=>fx3('hitflash',p,size*.72,{life:.3,r:vR(0,6.283)});
// Pinch: he rears back with his claws wide open, leaps and slams both shut on the target, and wrenches it to and fro until its armor cracks
async function craPinch(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:1.12,lead:.56,early:.18,after:1.15});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,.55),chips=CRAG_ROCK.map(k=>fxTint(k,'#b4c0d4')||k),
  chip=(n,o)=>fxBits(chips,{x:p.x+vR(-.1,.1)*m,y:p.y},n,m,{out:[.9,2.4],up:[1.2,2.9],size:[.07,.13],life:[.5,.8],floor:q.y,...o});
  craSnap(p,1.55*m);fxRing(q,1.7,.45,'#fff0cf',m);foeDust(fxAt(q,d,-.4,0),.9*m);foeStones(q,6,m,{size:[.05,.1]});chip(14,{out:[1.2,3],up:[1.6,3.4]});rlbShake(true);for(const t of[.14,.3,.46])fxLater(t,()=>{chip(4,{out:[.6,1.8]});rlbShake(false)});R.home();await rlbDelay(110);return true}
// Shell Up: he drops shut on the ground, his barnacles spout water, and it closes over him as a shield
async function craShell(u){const a=fxSpot(u.uid),lead=.62;if(!a)return false;const m=a.m;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  rlbShake(false);fxRing(a,2,.5,'#8fd8f2',m);for(const s of[-1,1])foeDust({x:a.x+s*.6*m,y:a.y},.8*m);fxBits(['bead'],{x:a.x,y:a.y-.05*m},14,m,{out:[1,2.2],up:[1,2.2],size:[.04,.09],spin:0,g:8,floor:a.y+.1*m});
  for(let t=.04;t<.82;t+=.035)fxLater(t,()=>{const x=vR(-1,1);fxBits(['bead'],{x:a.x+x*.36*m,y:a.y-(.86-.2*x*x)*m},2,m,{out:[Math.abs(x)*.35,Math.abs(x)*.35+.3],up:[3,4.6],size:[.08,.16],spin:0,g:8,floor:a.y+vR(-.1,.2)*m})});
  fxLater(.12,()=>brkStay('dome',a,m*1.12,{life:2.1,open:.42}));await rlbDelay(330);return true}

/* ---------- the inkling ---------- */
const FOE_INK={d:'-ink',a:'-inkg'};
// ink or goo that sticks to a body and runs down it
const inkStick=(q,C,{life=1.4,size=1,delay=0,d=1}={})=>fx3('goo-cling'+C,q,q.m*size,{life,delay,d});
// Ink Spit: he sucks himself full, flicks his beak like a pen, and a jet of ink flies off the point
async function inkSpit(u,e){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),C=foeCol(FOE_INK,u,'d'),lead=.72;if(!q||!a)return false;const m=q.m;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const b=fxAt(q,d,-.1,.68),fly=.24,D=[];let owed=1;
  fxAdd(.5,0,(c,k,dt,t)=>{if(t<.24){owed+=dt*90;const p=fxHand(u.uid,d);while(p&&owed>1){owed--;D.push({t,p,s:vR(.75,1.25),y:vR(-.07,.07)*m})}}
    const P=[];for(const o of D){const z=(t-o.t)/fly;if(z<=1)P.push({x:o.p.x+(b.x-o.p.x)*z,y:o.p.y+(b.y+o.y-o.p.y)*z-.22*m*4*z*(1-z)*.5,s:o.s*(.6+.6*z)})}
    for(let i=P.length-1;i>=0;i--){const p=P[i],n=P[i-1]||P[i+1]||p,r=i?Math.atan2(n.y-p.y,n.x-p.x):Math.atan2(b.y-p.y,b.x-p.x);fx3Draw(c,'goo-glob'+C,(t*2+p.s*7)%1,p,.27*p.s*m*(i?1:1.35),{r})}});
  await rlbDelay(fly*1000);const splat=n=>gooDrops({x:b.x,y:b.y},n,m,.7,C);splat(9);inkStick(q,C);rlbShake(true);fxLater(.1,()=>splat(6));fxLater(.18,()=>gooPuddle(q,.5*m,C,1.9));await rlbDelay(70);return true}
// Blot Out: both nibs stab the floor and write; the ink runs to the target, climbs up around it and closes over it
async function inkBlot(u,e,lead=.5){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),C=foeCol(FOE_INK,u,'d');if(!q||!a)return false;const m=q.m;RlFig3d.move(u.uid,1,lead);await rlbDelay(lead*1000);
  const s=fxAt(a,d,.45,0),dx=q.x-s.x,dy=(q.y-s.y)/FX_FLAT,far=Math.hypot(dx,dy)||1,ex=dx/far,ey=dy/far,go=.5;rlbShake(false);gooDrops(s,6,a.m,.5,C);gooPuddle(s,.24*a.m,C,1.5);
  // it runs over the floor in two winding trails
  for(const g of[1,-1])for(let i=1;i<=9;i++){const z=i/9.5,w=Math.sin(Math.PI*z),o=g*(.06+.34*w)*m*(1+.25*Math.sin(i*2.1));gooPuddle({x:s.x+(q.x-s.x)*z-ey*o,y:s.y+(q.y-s.y)*z+ex*o*FX_FLAT},vR(.17,.27)*m,C,1.5-z*.35,go*z*.92)}
  await rlbDelay(go*1000-40);gooPuddle(q,.85*m,C,2.1);
  // it climbs, closes, squeezes, and bursts
  const up=.34,hold=.62;fx3(C==='-ink'?'goo-hood':'goo-hood-inkg',q,1*m,{life:1.4});
  await rlbDelay(up*1000);rlbShake(true);fxLater(hold,()=>{gooDrops({x:q.x,y:q.y-.7*m},12,m,1.1,C);inkStick(q,C)});await rlbDelay(60);return true}

/* ---------- the paper golem ---------- */
const papFlutter=(p,n,m,{out=1.2,up=1.4,floor=1e9}={})=>{for(let i=0;i<n;i++){let x=p.x+vR(-.15,.15)*m,y=p.y+vR(-.15,.15)*m,vx=vR(-1,1)*out*m,vy=-vR(.3,1)*up*m;const w=vR(5,9),f=vR(0,6),s=vR(.2,.28)*m;fxAdd(vR(.9,1.5),0,(c,u,dt,t)=>{vx*=Math.exp(-dt*2);vy=Math.min(.8*m,vy+2.6*m*dt);if(y<floor){x+=(vx+Math.sin(t*w+f)*.45*m)*dt;y+=vy*dt}fx3Draw(c,'page',(t*w*.13+f)%1,{x,y},s*1.15,{r:.7*Math.sin(t*w*.8+f),a:Math.min(1,(1-u)*4)})})}};
// Page Slam: he stops well short, folds his right arm up, and it shoots out long like a concertina
async function papSlam(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:PAP_REACH,own:true,lead:.62,early:.02,after:.8});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,.6);
  vfxPuff(p,16,m);papFlutter(p,6,m,{floor:q.y});fxRing(q,1.4,.4,'#fff0cf',m);foeDust(fxAt(q,d,-.1,0),.8*m);const a=fxSpot(u.uid);if(a)papFlutter({x:a.x,y:a.y-1.1*a.m},4,a.m,{out:.6,floor:a.y});rlbShake(true);R.home();await rlbDelay(110);return true}
const PAP_REACH=1.9;
// the Blank's Forget: a gust of blank pages from his fist wraps one champion, who fades under them like pencil
async function blaForget(u,e){const q=fxSpot(e.t[0]),a=fxSpot(u.uid);if(!q||!a)return false;const m=q.m,n=bossBody(q),lead=.62,fly=.42;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);
  const s={x:a.x,y:a.y-1.2*a.m};papFlutter(s,5,a.m,{floor:a.y});for(let i=0;i<16;i++){const d=i*.018,o=[vR(-.45,.45)*m,-vR(.1,1.25)*m],w=vR(6,11),f=vR(0,6),z=vR(.24,.34)*m;
    fxAdd(fly+.75,0,(c,_,dt,t)=>{const k=foeSs(d,d+fly,t),x=s.x+(q.x+o[0]-s.x)*k,y=s.y+(q.y+o[1]-s.y)*k-Math.sin(k*3.14)*.5*m;if(t<d)return;fxPic(c,papPage(),x,y,z,{r:(1-k)*Math.sin(t*w+f)*1.4,wide:.3+.7*Math.abs(Math.cos(t*w*(1-.8*k)+f)),a:Math.min(1,(fly+.75-t)*4)})})}
  await rlbDelay(fly*1000);RlFig3d.knock(q.uid);rlbShake(false);if(n)fxAdd(.85,0,(c,k,dt,t)=>{n.style.opacity=t<.4?1-.85*foeSs(0,.25,t):.15+.85*foeSs(.4,.85,t)},()=>{n.style.opacity=''});
  await rlbDelay(420);papFlutter({x:q.x,y:q.y-.7*m},9,m,{out:1.8,floor:q.y+.1*m});return true}
// his Cold Silence: pages sail over the team, and where they come down it freezes
async function blaCold(u,e){const T=foeAims(e),a=fxSpot(u.uid);if(!T.length||!a)return false;RlFig3d.move(u.uid,0,.62);T.forEach(q=>FOE_WARN.water(q,'s'));await rlbDelay(620);papFlutter({x:a.x,y:a.y-1.3*a.m},8,a.m,{out:2.4,up:1.8,floor:a.y});rlbShake(false);await rlbDelay(260);
  T.forEach((q,i)=>fxLater(i*.07,()=>{FOE_CATA.water(q,i,'s');papFlutter({x:q.x,y:q.y-1.2*q.m},3,q.m,{out:.8,up:.4,floor:q.y+.1*q.m});RlFig3d.knock(q.uid)}));rlbShake(true);await rlbDelay(300);return true}
// Reshuffle: he folds himself up into his own book in a storm of pages, and is dealt out again whole; the pages stay around him as a shield
async function papShuffle(u){const a=fxSpot(u.uid),lead=1.66;if(!a)return false;const m=a.m,N=44;RlFig3d.move(u.uid,1,lead);fxLater(.36,()=>papFlutter({x:a.x,y:a.y-1.1*m},5,m,{floor:a.y}));
  const G=Array.from({length:N},(_,i)=>{const r=i<17?0:i<32?1:2,n=[17,15,12][r],j=i-[0,17,32][r];return{s:[vR(0,1),vR(0,1),vR(0,1),vR(0,1)],a:j/n*6.283+r*.3,r:[.82,.8,.56][r],y:[.24,.62,1.02][r]}});
  // the ones behind him are drawn behind him
  for(const back of[true,false])fxAdd(3.4,.4,(c,_,dt,t0)=>{const t=t0+.4,k=foeSs(1.5,1.86,t),out=foeSs(3.35,3.8,t);for(const g of G){const[s1,s2,s3,s4]=g.s,b=foeSs(.4+s1*.35,.62+s1*.35,t);if(b<=0)continue;const w=s2*6.283+t*(7.5+3*s3),v=g.a+t*.9,A=k>.5?v:w;
    const P=(an,r,y)=>[Math.cos(an)*r,Math.sin(an)*r,y],p0=P(w,.2+(.38+.34*s3)*b,(.15+1.25*s4)*b+.75*(1-b)),p1=P(v,g.r*(1+.25*out),g.y),x=p0[0]+(p1[0]-p0[0])*k,z=p0[1]+(p1[1]-p0[1])*k,y=p0[2]+(p1[2]-p0[2])*k;if((z<0)!==back)continue;
    // in the storm they tumble; in the ring each one shows the side it turns to us
    const fr=k>.5?((.25-v/6.283)%1+1)%1:((t*(.7+.5*s1)+s2)%1);fx3Draw(c,'page',fr,{x:a.x+x*m,y:a.y-(y+.02*Math.sin(t*3+g.a*3))*m+z*m*FX_FLAT},(.31+.05*k)*m*b,{r:(1-k)*Math.sin(t*(5+4*s3)+s4*6)*1.4,a:(1-out)*(back?.8:1)})}},null,back);
  await rlbDelay(lead*1000);foeDust(a,1.2*m);fxRing(a,1.9,.55,'#ffe9b8',m);rlbShake(false);await rlbDelay(300);return true}

/* ---------- Cataclysm: the third skill of bosses and elites ----------
   He plays one of his own moves; what comes up under everyone is his element. The ground warns them first. */
const FOE_CATA={
  fire(q,i){const m=q.m;fxGlow('fire',{x:q.x,y:q.y-.3*m},2.6*m,.35);renBurst({x:q.x,y:q.y-.3*m},m*1.15,true);fxRing(q,2,.5,'#ff8a3a',m);foeStones(q,6,m);
    for(let t=0;t<.75;t+=.035)fxLater(t,()=>{const a=vR(0,6.283),r=vR(.05,.42);renFlame({x:q.x+Math.cos(a)*r*m,y:q.y+Math.sin(a)*r*m*FX_FLAT},vR(.8,1.35)*m*(1-t*.5),vR(.4,.6),.9*m,0,Math.sin(a)<0)})},
  water(q,i,reg){const m=q.m;if(reg==='s'){for(let k=0;k<5;k++){const a=k/5*6.283+.4,s=Math.sin(a);arloIce({x:q.x+Math.cos(a)*.52*m,y:q.y+s*.52*m*FX_FLAT},vR(.75,1.15)*m,m,{delay:k*.03,tilt:Math.cos(a)*.35,floor:s<0,flip:k%2>0})}fxRing(q,1.9,.5,'#cfeeff',m);return}
    kaiSplash(q,1.75,m,12);for(const s of[-1,1])fxLater(.08,()=>kaiSplash({x:q.x+s*.45*m,y:q.y+.04*m},1,m,4));fxFlat('kai-ring',q,.4*m,2*m,{life:.8})},
  wind(q){const m=q.m;foeTwister(m,1,t=>[q.x,q.y+.04*m,1.05*foeSs(0,.2,t)*(1+.3*foeSs(.7,1,t)),1-foeSs(.7,1,t)]);treLeaves({x:q.x,y:q.y-.3*m},14,m,1.2);foeLift(q,.4,.7)},
  light(q){const m=q.m;fx3('lightfall',q,1.05*m,{life:1.25});fxSparks('gold',{x:q.x,y:q.y-.1*m},22,m,{speed:3,life:.8,g:1});fxRing(q,2.1,.6,'#ffe9a8',m);fxRing(q,1.3,.6,'#ffffff',m,.1)},
  dark(q){const m=q.m;for(let i=0;i<9;i++)nyxPuff(q.x+vR(-.3,.3)*m,q.y-(.1+i*.17)*m,vR(.7,1.05)*m,vR(.6,.95),i*.025);nyxCut(q.x,q.y-.65*m,1.5*m);nyxCut(q.x,q.y-.65*m,1.5*m,{flip:true,delay:.1});fxRing(q,2,.55,'#b98aff',m);treCrack(q,1.5*m,1.4)}};
const FOE_WARN={fire:q=>{fxFlat('crag-crack',q,.3*q.m,1.5*q.m,{life:1.9,grow:.3,fade:.65,r:vR(0,6)});renEmbers(q,8,q.m,1.6)},water:(q,reg)=>reg==='s'?fxRing(q,1,.6,'#cfeeff',q.m):fxFlat('kai-ring',q,1.6*q.m,.5*q.m,{life:.6}),
  wind:q=>{fxRing(q,1,.6,'#cfe8a0',q.m);treLeaves(q,6,q.m,.6)},light:q=>fxAdd(.6,0,(c,u)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[fxTone('#ffe27a',.6)],q.x,q.y,1.7*q.m*u,{flat:.4,a:.9*u})},null,true),dark:q=>nyxSeal(q.x,q.y,1.5*q.m,1.5,true)};
/* ---------- the Leviathan ----------
   His pool is part of his figure (renbattle/levi-water.js); here is what splashes, drags and rolls. */
const levFoam=(p,m,n=1)=>{for(let i=0;i<n;i++)foePuff({x:p.x+vR(-.3,.3)*m,y:p.y+vR(-.12,.05)*m},vR(.2,.4)*m,{vx:vR(-.5,.5)*m,vy:-vR(.1,.5)*m,life:vR(.35,.6),col:'#bfeaf5',pale:.8,add:false,a:.7})};
// the spot on the floor r units of his model in front of him: where his head goes in is .86, his pool lies .22 in front
function levAt(u,r){const a=fxSpot(u.uid),A=BH_AZ[u.uid],k=RlFig3d.scale(u.uid)||2,[x,z]=bhVec(A.turn),o=bhSee(A.x+x*r*k,A.z+z*r*k);return{...a,x:o.x,y:o.y}}
// a splash with him in the middle: the high part stands behind him, a low one in front
const levSplash=(p,h,m,n)=>{fx3('splash',{x:p.x,y:p.y-.12*m},h*m*.86,{life:.95,floor:true,d:Math.random()<.5?-1:1});fx3('splash',{x:p.x,y:p.y+.16*m},h*m*.42,{life:.8});kaiDrops({x:p.x,y:p.y-.4*h*m},n,m,p.y+4)};
// Riptide Bite: he slithers in, strikes, and the current tears the target from side to side with his head before he lets go
async function levBite(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:1.4,own:true,lead:.56,early:.05,after:.78});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.65);
  fx3('ring',q,.85*m,{life:.9,floor:true});kaiSplash(q,1.15,m,10);kaiHit(p,m,1.2);foeClaws(p,.7*m,{flip:d,n:2,turn:1.1,col:'#d8f7ff'});rlbShake(true);RlFig3d.knock(q.uid);
  // the same swing as in his bite clip: three pulls in a second
  const n=bossBody(q),K=[],T=.52;for(let i=0;i<=26;i++){const t=i/26*T,k=Math.min(1,t/.1)*Math.min(1,(T-t)/.14),w=Math.sin((t-.02)*18.85);K.push({translate:`${(w*k*.3*m*-d).toFixed(1)}px 0px`,rotate:`${(w*k*11*-d).toFixed(1)}deg`})}if(n)n.animate(K,{duration:T*1000/vSp(),delay:60/vSp()});
  for(let i=0;i<3;i++)fxLater(.12+i*.165,()=>{const s={x:q.x+(i%2?-1:1)*.35*m,y:q.y+.05*m};kaiDrops({x:s.x,y:s.y-.5*m},8,m,s.y);levFoam(s,m,3);fx3('ring',s,.5*m,{life:.6,floor:true,d:i%2?-1:1});rlbShake(false)});
  fxLater(.72,()=>kaiSplash(q,.85,m,6));R.home();await rlbDelay(640);return true}
// Dive: he pours head first into the water in front of him and stays down
async function levDive(u){const a=fxSpot(u.uid);if(!a)return false;const m=a.m;if(RlFig3d.stance(u.uid)==='under'){fx3('ring',levAt(u,.22),1.2*m,{life:1,floor:true});levFoam(a,m,4);await rlbDelay(500);return true}
  RlFig3d.move(u.uid,1,.72);const p=levAt(u,.86);fxLater(.35,()=>fx3('ring',p,.7*m,{life:.9,floor:true}));await rlbDelay(720);
  levSplash(p,1.35,m,12);rlbShake(true);for(let i=0;i<5;i++)fxLater(.1+i*.16,()=>{kaiDrops({x:p.x+vR(-.3,.3)*m,y:p.y-.2*m},4,m,p.y+.1*m);levFoam(p,m,2)});RlFig3d.stance(u.uid,'under');
  await rlbDelay(820);const o=levAt(u,.22);kaiSplash(o,.7,m,8);fx3('ring',o,1.3*m,{life:1.1,floor:true});await rlbDelay(260);return true}
// Rising Tide: a whirlpool opens under the team while he bursts straight up out of the water; his head brings the tide down and it spouts
async function levRise(u,e){const T=foeAims(e),a=fxSpot(u.uid);if(!T.length||!a)return false;const m=a.m;if(RlFig3d.stance(u.uid)!=='under')await levDive(u);
  RlFig3d.stance(u.uid,u.deep&&u.deep.open?'belly':'pose',true);RlFig3d.move(u.uid,2,1.3);const o=levAt(u,.22);fxLater(.54,()=>{levSplash(o,2.1,m,20);for(const s of[-1,1])fx3('splash',{x:o.x+s*.6*m,y:o.y-.05*m},1*m,{life:.9,floor:true,d:s});rlbShake(true)});
  // the water runs off him
  for(let t=.7;t<1.5;t+=.07)fxLater(t,()=>fxBit(rlRand(KAI_DROPS),{x:a.x+vR(-.35,.35)*m,y:a.y-vR(.6,1.6)*m},vR(.06,.12)*m,{vx:vR(-.4,.4)*m,vy:0,m,g:7,life:.8,floor:a.y}));
  await bossMaelstrom(u,T,bossGroup(T));return true}

/* ---------- Frostfang the Snowbound ---------- */
const FNG='#bfe6ff',fngSnow=(p,m,n,o)=>{for(let i=0;i<n;i++)foePuff({x:p.x+vR(-.5,.5)*m,y:p.y+vR(-.25,.1)*m},vR(.35,.7)*m,{vx:vR(-1,1)*m,vy:-vR(.1,.6)*m,life:vR(.5,.85),col:'#dff2ff',pale:.8,add:false,a:.6,...o})};
// Ice Claw: he runs in and rakes his right hand across; the cuts freeze and burst
async function fngClaw(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:1.25,own:true,lead:.62,early:.05,after:.98});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.7);
  foeTrail(u.uid,d,m,.2,FNG,{w:.2,lines:3,keep:.24});foeClaws(p,1.15*m,{flip:d,col:'#e6f8ff',n:4});fx3('blast-frost',p,.95*m,{life:.8,a:.95});arloShards(p,14,m,.15);fxRing(q,1.4,.4,FNG,m);RlFig3d.knock(q.uid);rlbShake(true);
  fxLater(.12,()=>{for(let i=0;i<4;i++)arloIce({x:q.x+(i-1.5)*.24*m,y:q.y+(i%2?.06:-.08)*m},vR(.4,.62)*m,m,{delay:i*.03,hold:.45,tilt:(i-1.5)*.22,floor:i%2===0,flip:i%2>0})});R.home();await rlbDelay(110);return true}
// Frost Breath: he fills his chest, leans in and breathes over the whole team at once. While he burns, he only coughs up a little steam
async function fngBreath(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),lead=1;if(!T.length||!a)return false;const m=a.m;RlFig3d.move(u.uid,1,lead);const mouth=()=>fxHand(u.uid,d,true);
  for(let t=.3;t<lead-.12;t+=.05)fxLater(t,()=>{const p=mouth();if(!p)return;const w=vR(0,6.283),r=vR(.4,.7)*m;foePuff({x:p.x+Math.cos(w)*r,y:p.y+Math.sin(w)*r},.13*m,{vx:-Math.cos(w)*r*3,vy:-Math.sin(w)*r*3,life:.28,col:FNG})});
  await rlbDelay(lead*1000);
  if(e.cough){for(let i=0;i<3;i++)fxLater(i*.3,()=>{const p=mouth();if(!p)return;rlbShake(false);for(let j=0;j<7;j++)foePuff({x:p.x+vR(-.1,.1)*m,y:p.y+vR(-.06,.06)*m},vR(.2,.4)*m,{vx:BH_F[0]*vR(.3,1.4)*m+vR(-.3,.3)*m,vy:BH_F[1]*vR(.3,1.4)*m-vR(.1,.5)*m,life:vR(.45,.8),col:j%3?'#d8d4d0':'#ffb070',pale:.6,add:false,a:.6})});
    await rlbDelay(760);T.forEach(q=>vfxPuff(fxBody(q),6,q.m));await rlbDelay(60);return true}
  rlbShake(false);const K=[.8,.35,.08].map(w=>fxTone('#7cc4f2',w));let owed=0,n=0;
  fxAdd(.92,0,(c0,u0,dt)=>{owed+=dt*Math.min(200,90+T.length*30);const p=mouth();if(!p)return;while(owed>1){owed--;const q=T[n++%T.length],b={x:q.x+vR(-.5,.5)*q.m,y:q.y-vR(.05,1)*q.m},o={x:p.x+vR(-.04,.04)*m,y:p.y+vR(-.03,.03)*m},s=vR(.75,1.2)*q.m,h=vR(.42,.58),ice=n%3===0,tn=vR(-.6,.6);
    fxAdd(h,0,(c,k)=>{const x=fxMix(o,b,1-Math.pow(1-k,1.4)),z=s*(.24+k),al=Math.min(1,k*8)*Math.pow(1-k,.55);if(ice){fx3Draw(c,'blast-frost',.1+k*.62,x,z*.62,{a:al*1.1,r:tn});return}fxPic(c,FX_DOT[K[1]],x.x,x.y,z,{a:al*.8});if(k<.7){c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[K[0]],x.x,x.y,z*.7,{a:al*.55*(1-k/.7)})}})}});
  // splinters of ice fly along in it
  for(let t=.05;t<.8;t+=.05)fxLater(t,()=>{const p=mouth(),q=rlRand(T);if(!p)return;const b={x:q.x+vR(-.4,.4)*q.m,y:q.y-vR(.1,.9)*q.m},k0=rlRand(ARLO_SHARD),r=vR(0,6),s=vR(.1,.2)*q.m;fxAdd(.36,0,(c,k)=>{const x=fxMix(p,b,k);fxPic(c,k0,x.x,x.y,s,{r:r+k*7,a:Math.min(1,k*8)*Math.min(1,(1-k)*5)})})});
  await rlbDelay(520);T.forEach(q=>frostHit(q,true));rlbShake(true);await rlbDelay(80);return true}
// Avalanche: both fists hit the ground, it cracks toward the team, and the ice closes over them
async function fngAvalanche(u,e){const T=foeAims(e),a=fxSpot(u.uid);if(!T.length||!a)return false;const m=a.m,g=bossGroup(T);RlFig3d.move(u.uid,2,1);await rlbDelay(1000);
  const p={x:a.x+BH_F[0]*.5*m,y:a.y+BH_F[1]*.5*m};rlbShake(true);fxWave('frost',p,2.3*m/g.m,g.m,{life:.6});for(const s of[-1,1])fngSnow({x:p.x+s*.45*m,y:p.y},m,7);arloShards(p,16,m,.17);fx3('blast-frost',{x:p.x,y:p.y-.2*m},1.1*m,{life:.9});
  // a row of ice runs along the ground from his fists to them
  for(let i=1;i<=7;i++)fxLater(i*.045,()=>{const k=i/8,x=fxMix(p,g,k);for(const s of[-1,1])arloIce({x:x.x+s*vR(.1,.35+.5*k)*g.m,y:x.y+vR(-.08,.08)*g.m},vR(.45,.75)*(m+(g.m-m)*k),g.m,{hold:.5,tilt:s*vR(.1,.35),floor:true,flip:s>0});fngSnow(x,g.m*.8,1)});
  await rlbDelay(300);await bossJaw(u,T,g);return true}

/* ---------- the Gilded Arbiter ---------- */
// Sentence: he glides in and brings his open hand down on one champion. The floor breaks under the blow and black smoke rolls away from it
async function arbSentence(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:.92,own:true,lead:.62,early:.05,after:.98});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.45);
  foeTrail(u.uid,d,m,.2,FOE_GHOST.d,{w:.24,lines:3,keep:.24});treCrack(q,1.7*m,1.8);fxGlow(fxTone(COLD,.8),p,1.7*m,.26);fxWave('dusk',q,1.5,m,{life:.55});foeStones(fxAt(q,d,.1,0),8,m);RlFig3d.knock(q.uid);rlbShake(true);
  for(let i=0;i<14;i++){const w=i/14*6.283,c=Math.cos(w),s=Math.sin(w)*.45;bossSmoke({x:q.x+c*.3*m,y:q.y+s*.3*m-.08*m},vR(.45,.8)*m,{vx:c*vR(1.2,2.4)*m,vy:s*vR(1,2)*m-vR(.1,.5)*m,life:vR(.5,.85)})}
  R.home();await rlbDelay(110);return true}
// Order in Court: both palms push down, and a wave of darkness makes the place silent
async function arbOrder(u){const a=fxSpot(u.uid);if(!a)return false;const m=a.m;RlFig3d.move(u.uid,1,.6);await rlbDelay(600);rlbShake(false);fxWave('dusk',a,2,m,{life:.7});treCrack(a,1.6*m,1.4);
  for(let i=0;i<16;i++){const w=i/16*6.283,c=Math.cos(w),s=Math.sin(w)*.45;bossSmoke({x:a.x+c*.5*m,y:a.y+s*.5*m},vR(.5,.9)*m,{vx:c*vR(1,2)*m,vy:s*vR(.8,1.6)*m-vR(.1,.4)*m})}await rlbDelay(350);return true}
// Verdict: he lifts his hands, the scythe rises behind his team's enemies and cuts through all of them
async function arbVerdict(u,e){const T=foeAims(e);if(!T.length)return false;RlFig3d.move(u.uid,2,.5);if(u.judge)u.judge.due=0;await rlbDelay(500);await bossVerdict(u,T,bossGroup(T));return true}

/* ---------- the Eraser Wraith ---------- */
// Cold Quill: he glides in and stabs down with his beak, like a pen into an inkwell. Ink bursts out and runs down the target
async function wraQuill(u,e){const R=await fxRunIn(u,e.t[0],0,{reach:.88,own:true,lead:.62,early:.05,after:.86});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.7),C=FOE_INK.d;
  foeTrail(u.uid,d,m,.16,FOE_GHOST.d,{w:.16,lines:3,keep:.22});nyxCut(p.x,p.y-.1*m,1.35*m,{tilt:1.15,flip:d<0});fxGlow(fxTone(FOE_GHOST.d,.7),p,1.3*m,.22);gooDrops(p,11,m,.7,C);inkStick(q,C);RlFig3d.knock(q.uid);rlbShake(true);
  for(let i=0;i<6;i++)bossSmoke({x:p.x+vR(-.2,.2)*m,y:p.y+vR(-.1,.3)*m},vR(.4,.65)*m,{vx:vR(-1,1)*m,vy:-vR(.1,.7)*m,life:vR(.45,.75)});fxLater(.14,()=>gooPuddle(q,.5*m,C,1.7));R.home();await rlbDelay(110);return true}
// Wipe Out: his wing rubs over one champion, to and fro. He fades like pencil under it, and is there again when the wing lets go
async function wraWipe(u,e){const R=await fxRunIn(u,e.t[0],1,{reach:1.1,own:true,lead:.62,early:.05,after:.96});if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.7),n=bossBody(q),back=.72,end=1.15;
  foeTrail(u.uid,d,m,.2,FOE_GHOST.d,{w:.26,lines:4,keep:.2,open:true});
  const rub=f=>{for(let i=0;i<5;i++)nyxPuff(q.x+(i-2)*.17*f*m,q.y-(.2+i*.2)*m,vR(.5,.8)*m,vR(.45,.7),i*.025);foeShed(p,9,m,['#6d2fd0','#3b1d73','#241046']);rlbShake(false)};
  rub(1);RlFig3d.knock(q.uid);fxLater(.33,()=>rub(-1));
  if(n)fxAdd(end,0,(c,k,dt,t)=>{n.style.opacity=t<back?1-.5*Math.min(1,t/.14)-.4*foeSs(.33,.47,t):.1+.9*foeSs(back,end,t)},()=>{n.style.opacity=''});
  R.home();await rlbDelay(480);return true}
// Blank Page: his wings lift the great eraser and drive it over the whole team
async function wraPage(u,e){const T=foeAims(e);if(!T.length)return false;RlFig3d.move(u.uid,2,1.28);if(u.wipe)u.wipe.due=0;await rlbDelay(1280);await bossErase(u,T,bossGroup(T));return true}

async function foeCata(u,e){const T=foeAims(e),a=fxSpot(u.uid),M={golem:.95,slime:.86,wolf:.95,drake:.84,specter:.69,wisp:.8,owl:1.2,treant:1.15,imp:.92,crab:.62,inkling:.5,papergolem:.62},lead=u.capBeat||M[u.id]||.9,reg=rlFoeReg(u.el),own=u.boss&&BOSS_CATA[u.name];if(!T.length||!a)return false;RlFig3d.move(u.uid,2,lead);
  if(own){await rlbDelay(lead*1000);fxRing(a,2,.5,fxKind(u),a.m);await own(u,T,bossGroup(T));return true}
  await rlbDelay((lead-.25)*1000);T.forEach((q,i)=>fxLater(i*.05,()=>FOE_WARN[u.el](q,reg)));await rlbDelay(250);
  fxRing(a,3.2,.6,fxKind(u),a.m);if(u.id==='golem'||u.id==='treant'){treCrack(fxAt(a,fxDir(u),.7,0),1.8*a.m,2);foeStones(fxAt(a,fxDir(u),.7,0),10,a.m)}rlbShake(true);await rlbDelay(330);
  T.forEach((q,i)=>fxLater(i*.07,()=>{FOE_CATA[u.el](q,i,reg);rlbShake(true)}));await rlbDelay(260);return true}

Object.assign(RL_ARENA,{'m:golem':[golSlam,golHarden,foeCata],'m:slime':[sliGloop,sliSplash,foeCata],'m:wolf':[wolPounce,wolHowl,foeCata],'m:drake':[draWhip,draBreath,foeCata],
  'm:leviathan':[levBite,levDive,levRise],'m:frostfang':[fngClaw,fngBreath,fngAvalanche],'m:arbiter':[arbSentence,arbOrder,arbVerdict],'m:wraith':[wraQuill,wraWipe,wraPage],'m:specter':[speTouch,speGrasp,foeCata],'m:wisp':[wisFlicker,wisGlow,foeCata],'m:owl':[owlStorm,owlCyclone,foeCata],'m:imp':[impBolt,impSnatch,foeCata],'m:crab':[craPinch,craShell,foeCata],
  'm:inkling':[inkSpit,inkBlot,foeCata],'m:papergolem':[papSlam,(u,...a)=>(u.tale?blaForget:papShuffle)(u,...a),(u,...a)=>(u.tale?blaCold:foeCata)(u,...a),foeCata]});RL_ARENA['m:treant'][2]=foeCata;

/* ---------- the practice dummy: it never leaves its place, its ball knocks stones at the team ---------- */
const dumStone=(u,d,q,i,big)=>{const p=fxHand(u.uid,d);if(!p||!q)return;const m=q.m,b=fxAt(q,d,-.15,.75),n=fxTint(CRAG_ROCK[i%4],'#b9b2a6')||CRAG_ROCK[i%4];
  fxShot(n,p,b,(big?.26:.22)*m,{time:.3,ax:.5,via:{x:(p.x+b.x)/2,y:Math.min(p.y,b.y)-.35*m},trail:x=>foePuff(x,.1*m,{life:.22,col:'#cbbf9f',grow:.2,a:.35}),onHit(){vfxPuff(b,big?16:12,m);foeStones({x:b.x,y:q.y},big?6:4,m,{size:[.05,.1]});foeDust({x:q.x,y:q.y},.6*m);rlbShake(big)}})};
async function dumSwat(u,e){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),lead=.6;if(!q||!a)return false;RlFig3d.move(u.uid,0,lead);await rlbDelay(lead*1000);foeDust(a,.6*a.m);dumStone(u,d,q,0);await rlbDelay(330);return true}
async function dumWhirl(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),lead=1.1;if(!T.length||!a)return false;RlFig3d.move(u.uid,2,lead);
  for(const t of[.55,.8,1.05,1.3])fxLater(t,()=>foeDust(a,.9*a.m));await rlbDelay(lead*1000);T.forEach((q,i)=>fxLater(i*.16,()=>dumStone(u,d,q,i,true)));await rlbDelay((T.length-1)*160+330);return true}
RL_ARENA['m:dummy']=[dumSwat,dumSwat,dumWhirl];
