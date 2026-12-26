/* ================================================================
   ORCUTT ABOVE · THE REALM · what each element looks like in Realm battles
   The ring that runs out over the floor when a skill lands, the power that gathers under a fighter before a skill, the aura of
   whose turn it is, and what burning, poison, frost and shields look like. All of it is moving 3D pictures (realm-fx3.js:
   wave-*, aura-*, blast-*, flame, fireball, guard, halo), so nothing here is a drawn circle.
   Loaded after realm-arenafx.js and realm-foefx.js, whose tools it uses.
   ================================================================ */

/* ---------- which element ---------- */
// champions whose power is not simply their element's: a hammer of lightning, a bell, a shovel
const FXK_HERO={ram:'dust',mole:'dust',beav:'dust',ice:'frost',thun:'volt',lynx:'volt',bell:'sound',crab:'water',turtle:'water',moth:'dusk',tree:'gust',glass:'gold',fox:'fire',wick:'fire',phx:'fire',crane:'gust',tort:'dust',bug:'dust',bas:'dusk',shroom:'gust',herb:'gust',stag:'gust',lance:'gust',med:'gold',pan:'dust',sal:'fire',raven:'dusk',star:'dusk',frowl:'frost',jack:'dust',flag:'gold',deer:'gust',marsh:'water',otter:'water',badger:'fire',cham:'gold',chain:'fire',boar:'dust',sab:'dusk',ray:'water',drum:'sound',bow:'gust',panda:'gold'};
const FXK_EL={fire:'fire',water:'water',wind:'gust',light:'gold',dark:'dusk'};
// the Gilded Arbiter is of the light, but his power is a wraith's
// what a heavy step throws up: snow in the ice land, dust everywhere else
const fxGround=()=>typeof rlFoeReg==='function'&&rlFoeReg('water')==='s'?'frost':'dust';
const fxKind=u=>u.name==='The Gilded Arbiter'?'dusk':u.kind==='hero'?FXK_HERO[u.id]||FXK_EL[u.el]||'gold':u.id==='golem'?fxGround():u.id==='papergolem'?u.el==='dark'?'dusk':'gold':u.el==='water'&&typeof rlFoeReg==='function'&&rlFoeReg('water')==='s'?'frost':FXK_EL[u.el]||'gold';
// skills ask for a ring by color; this finds the element that color belongs to
const FXK_COL={fire:'#ff8a3a',volt:'#8fd8ff',sound:'#3c8d8c',dust:'#d8c090',gold:'#ffe27a',dusk:'#b98aff',frost:'#dcf2ff',gust:'#9fe8b0',toxic:'#8fd048',water:'#3da5ff'},FXK_SEEN={'#ffb414':'gold','#fff0cf':'dust','#9fe6ff':'volt','#7fd0ff':'volt','#3b78cf':'volt','#8fd8f2':'water','#ffffff':'gold','#d9be7c':'gold','#f4ede0':'sound','#6fe6ee':'water','#7fdcf0':'water'};
const fxHex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
function fxKindOf(col){if(col[0]!=='#')return col;const k=col.toLowerCase();if(!FXK_SEEN[k]){const a=fxHex(k);let b=1e9;for(const n in FXK_COL){const c=fxHex(FXK_COL[n]),d=(a[0]-c[0])**2+(a[1]-c[1])**2+(a[2]-c[2])**2;if(d<b){b=d;FXK_SEEN[k]=n}}}return FXK_SEEN[k]}

/* ---------- rings ---------- */
// the ring picture reaches 1.14 m; r: how far this one should run, in metres (more than 2.1 would make its flames taller than the fighters)
function fxWave(kind,p,r,m,{life=.6,delay=0,back=false,a=1}={}){r=Math.min(r,2.1);const z=(r+.1)/1.14*m,d=Math.random()<.5?-1:1;
  if(kind==='water')return fx3('ring',p,z,{life:life*1.35,delay,floor:true,back,d,a});
  fx3('wave-'+kind,p,z,{life:life*1.35,delay,floor:true,back,d,a});
  if(back)return;const at=()=>{const w=vR(0,6.283);return{x:p.x+Math.cos(w)*r*.55*m,y:p.y+Math.sin(w)*r*.55*m*FX_FLAT}},n=Math.min(9,Math.round(3+r*2));
  if(kind==='frost')fxLater(delay+.08,()=>{for(let i=0;i<n;i++)arloShards(at(),1,m,.1)});
  else if(kind==='gust')fxLater(delay+.05,()=>treLeaves(p,n,m,r*.6));
  else if(kind==='toxic')fxLater(delay+.08,()=>toxBubbles({x:p.x,y:p.y},n,m,r*.7))}

/* ---------- before a skill ---------- */
// power runs in over the floor to the fighter's feet, stands around them for a moment, and lets go.
// It goes on by itself; the skill does not wait for it. A third skill gathers more, except Ignis's and Corvin's: by then his own fire has carried the one off, and the other is a flock of ravens
function fxCast(u,si,st=0){const q=fxSpot(u.uid);if(!q)return;const k=fxKind(u),big=si===2&&u.id!=='sal'&&u.id!=='raven',m=q.m*(1+.06*st)*(big?1.18:1),hold=big?.95:.6,el=document.getElementById('rlu-'+u.uid);
  // the aura of whose turn it is makes room for it
  if(el){el.classList.add('casting');setTimeout(()=>el.classList.remove('casting'),(hold+.15)*1000/vSp())}
  fxWave(k,q,big?1.35:1.05,m,{life:.36,back:true});
  fxAdd(hold,.2,(c,x,dt,t)=>{const g=fxBack(Math.min(1,t/.2));fx3Draw(c,'aura-'+k,t*1.25%1,q,m*.92*(.55+.45*g),{a:Math.min(1,t*7)*Math.min(1,(hold-t)/.22),tall:.6+.6*g})},big&&!(u.art||'').startsWith('cap_')?()=>fxWave(k,q,1.5,m,{life:.45,a:.9}):null,true);
  // motes of it are drawn up along the body
  const dot={fire:'ember',volt:'volt',sound:'teal',dust:'smoke',gold:'gold',dusk:'dusk',frost:'ice',gust:'green',water:'teal'}[k],n=(big?16:9)+st*2;
  for(let i=0;i<n;i++){const w=vR(0,6.283),r=vR(.35,.75)*m,h=vR(.6,1.25)*m,s=vR(.05,.1)*m;fxAdd(vR(.4,.6),.12+i*hold*.045,(c,x)=>{const f=1-x*x,a=w+x*2.6;if(k!=='dust')c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[dot],q.x+Math.cos(a)*r*f,q.y+Math.sin(a)*r*f*FX_FLAT-h*x,s*(k==='dust'?2.2:1)*(1.4-x),{a:Math.min(1,x*6)*(1-x)})},null,Math.sin(w)<0)}}

/* ---------- burning, poison, frost, shields ---------- */
const fxBody=(q,y=.55)=>({x:q.x,y:q.y-y*q.m});
// bubbles that rise off something poisoned, and pop
function toxBubbles(p,n,m,r=.4,up=.9){for(let i=0;i<n;i++){const w=vR(0,6.283),x=p.x+Math.cos(w)*r*m*vR(.3,1),y=p.y+Math.sin(w)*r*m*FX_FLAT,s=vR(.07,.16)*m,v=vR(.5,1)*up*m,ph=vR(0,6),im='drop-toxic#'+i%4;
  fxAdd(vR(.6,1.05),i*.035,(c,u)=>{const z=u>.88?1+(u-.88)*6:Math.min(1,u*5);fxPic(c,im,x+Math.sin(u*9+ph)*.04*m,y-v*u,s*z,{a:u>.88?(1-u)/.12:1})})}}
function toxHit(q,big){const m=q.m;fx3('splash-toxic',q,(big?.95:.6)*m,{life:.85,d:Math.random()<.5?-1:1});if(big){fx3('blast-toxic',fxBody(q),.85*m,{life:1});fxWave('toxic',q,1.6,m,{life:.6})}else fx3('blast-toxic',fxBody(q,.4),.5*m,{life:.95,a:.9});toxBubbles(q,big?14:7,m)}
function frostHit(q,big){const m=q.m;fx3('blast-frost',fxBody(q),(big?.9:.5)*m,{life:.85,a:.92});arloShards(fxBody(q),big?12:5,m,big?.16:.11);if(!big)return;fxWave('frost',q,1.5,m,{life:.55});
  // he is locked in ice: crystals grow up around him, behind and in front, and break
  for(let i=0;i<7;i++){const w=i/7*6.283+.35,s=Math.sin(w);arloIce({x:q.x+Math.cos(w)*.46*m,y:q.y+s*.46*m*FX_FLAT},(s<0?1.05:.62)*vR(.85,1.1)*m,m,{delay:i*.03,hold:.8,tilt:Math.cos(w)*.3,floor:s<0,flip:i%2>0})}}
// champions whose skill already draws the shield it gives
const FX_WARDS=['fox','turtle','ram','ice','crab','beav'];
const fxGuard=(q,life=1.05)=>{fx3('guard',q,q.m*(q.h/q.m/1.3),{life});fxLater(life*.24,()=>fxGlow('ice',{x:q.x,y:q.y-1.35*q.m},.9*q.m,.25))};
// what a turn's news looks like on a fighter. true: this file showed it, so the battle's plain dots stay away
function fxNews(e,next,last){if(STILL||!window.RlFig3d)return false;const q=fxSpot(e.u);if(!q||!q.h)return false;
  if(e.k==='hit'){if(!e.dot)return false;if(next&&next.k==='ptick'&&next.u===e.u||last&&last.k==='toxic')return true;fx3('blast-fire',fxBody(q,.4),.42*q.m,{life:.65,a:.95});renBurn(q,.55);return true}
  if(e.k==='ptick'){toxHit(q,false);return true}
  if(e.k==='toxic'){toxHit(q,true);return true}
  if(e.k==='frozen'){frostHit(q,true);return true}
  if(e.k==='det'){renBurst(fxBody(q),q.m*1.15,true);fxWave('fire',q,1.9,q.m,{life:.55});return true}
  if(e.k==='zap'){fxWave('volt',q,1.6,q.m,{life:.5});return false}
  if(e.k==='fx'){if(e.f==='shield'){const b=rlUI().b,u=b&&b.B.find(b.actor);if(!u||!FX_WARDS.includes(u.id))fxGuard(q);return true}if(e.f==='poison')toxHit(q,false);else if(e.f==='chill')frostHit(q,false);return false}
  return false}

/* ---------- whose turn it is, and whom you can pick ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rlb-ring{left:-19%;right:auto;bottom:0;width:138%;height:auto;aspect-ratio:288/168;translate:0 38.3%;border:0;border-radius:0;background-repeat:no-repeat;background-size:1600% 100%;pointer-events:none}
.rlb-u.turn .rlb-ring{border:0;box-shadow:none;animation:rlAura 1s steps(16) infinite}
.rlb-u.casting .rlb-ring{opacity:0}
.rlb-u.targetable .rlb-ring{border:0;box-shadow:none;background-image:url(${fx3Src('aura-target')})!important;animation:rlAura 1.1s steps(16) infinite}
.rlb-u.targetable:not(.e) .rlb-ring{background-image:url(${fx3Src('aura-heal')})!important}
@keyframes rlAura{from{background-position:0 0}to{background-position:106.6667% 0}}
`+['fire','water','gust','gold','dusk','dust','frost','volt','sound'].map(k=>`.rlb-u.turn[data-fx=${k}] .rlb-ring{background-image:url(${fx3Src('aura-'+k)})}`).join('\n');document.head.appendChild(st)})();
