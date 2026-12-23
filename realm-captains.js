/* ================================================================
   ORCUTT ABOVE · THE REALM · the camp captains
   Each captain (cap: in RL_CAMPS) has a body, moves and skill effects of his own. His strength and what his skills do stay
   those of his monster (RL_MON), so the balance of a fight does not depend on this file.
   To add one: a line in RL_CAP, his skills in CAP_FX below, his moves in renbattle/captains3d.js, a line in CAPTAINS in realm3d.html,
   models/cap_<name>.glb and his picture art/3d/m-cap_<name>-<land>.webp.
   Loaded after realm-foefx.js, realm-bossfx.js and realm-elemfx.js, whose tools it uses.
   ================================================================ */
// n: his name in RL_CAMPS. sk: the names of his two skills. tall and view: as in RL_MON3D. run: as in BH_RUN. beat: when his second skill lands (Cataclysm plays the same move)
const RL_CAP={};
for(const[id,n,sk,tall,view,run,beat]of[
  ['puddle','Captain Puddle',['Belly Flop','Bucket Splash'],205,[620,520,310,350],[2.6,.85],.95],
  ['mossback','Captain Mossback',['Mossy Swing','Spore Storm'],250,[760,560,380,380],[2.6,1.3],1.2],
  ['briar','Captain Briar',['Thorn Mace','Bramble Hide'],250,[700,600,350,390],[2.7,1.5],.95],
  ['cinderpaw','Captain Cinderpaw',['Ember Claws','Forge Howl'],245,[640,560,320,370],[3.6,1.95],.9],
  ['slagtooth','Captain Slagtooth',['Smelter Hook','Stoke'],245,[700,580,350,380],[2.5,1.1],.95],
  ['scorchwing','Scorchwing',['Cinder Dive','Wing Furnace'],275,[900,700,450,430],[3.1,1.75],.9],
  ['pinchworth','Captain Pinchworth',['Anchor Claw','Batten Down'],185,[760,520,380,350],[2.4,1.07],.66],
  ['tangle','Old Mother Tangle',['Net Cast','Rising Kelp'],258,[640,600,320,400],[3],.95],
  ['ness','Stormcaller Ness',['Riptide Tail','Storm Call'],265,[780,600,390,400],[2.6,1.3],1],
  ['glint','Foreman Glint',['Quarry Strike','Bedrock'],240,[700,620,350,400],[2.6,1.27],.9],
  ['shrill','Cantor Shrill',['Staccato','Crescendo'],245,[720,580,360,380],[2.7,1.15],1.15],
  ['vane','Seraph Vane',['Falling Blade','Halo Fall'],285,[820,720,410,440],[3.3],1],
  ['drip','Old Drip',['Ink Glob','Spill'],245,[660,580,330,380],[2.8],.85],
  ['nil','Postmaster Nil',['Final Notice','Dead Letters'],245,[660,560,330,370],[3],1],
  ['hollow','The Hollow Knight',['Empty Oath','Grave Wall'],242,[700,560,350,370],[2.6,1.25],.86],
  ['longtooth','Long Tooth',['Tusk Drive','White Breath'],235,[860,600,430,390],[3,1.54],.95],
  ['sleet','Old Sleet',['Glacier Clap','Ice Shell'],228,[720,560,360,370],[2.5,1.1],.88],
  ['howler','The Howler',['Horn Ram','Blizzard Howl'],238,[800,580,400,380],[4.2,3.45],.9],
  ['overdue','Overdue',['Late Stamp','Closed Book'],250,[660,580,330,380],[2.8,1.73],.9],
  ['bookworm','The Bookworm',['Page Slam','Speed Read'],260,[760,600,380,390],[2.8],.95],
  ['sentinel','The Sentinel',['Turn the Key','Lockdown'],242,[740,560,370,370],[2.4,.92],.84]]){
  const art='cap_'+id;RL_CAP[n]={art,sk,beat};RL_MON3D[art]={tall,view};BH_RUN['m:'+art]=run}
// which body a fighter has: his own, or that of his kind
const rlMonArt=u=>u.art||u.id;
{const _unit=rlMonUnit;rlMonUnit=function(type,el,lv,o){const u=_unit(type,el,lv,o),C=o&&o.elite&&RL_CAP[o.name];if(C){u.art=C.art;u.capBeat=C.beat;u.sk=u.sk.map((s,i)=>C.sk[i]?{...s,n:C.sk[i]}:s)}return u}}

/* ---------- tools ---------- */
const capRun=(u,e,reach,lead,after,k=0)=>fxRunIn(u,e.t[0],k,{reach,own:true,lead,early:.05,after});
// a blow that lands on q: the floor breaks, dust and stones fly, he is knocked back
function capHit(q,p,{crack=1.5,dust=.9,stones=6,ring=null,big=true}={}){const m=q.m;if(crack)treCrack(q,crack*m,1.6);if(dust)for(const s of[-1,1])foeDust({x:p.x+s*.4*m,y:q.y},dust*.7*m,{delay:s>0?.04:0});if(stones)foeStones(q,stones,m,{size:[.06,.13]});if(ring)fxRing(q,1.5,.45,ring,m);RlFig3d.knock(q.uid);rlbShake(big)}
// something streams out of him over the whole team for `dur` seconds. from: where it leaves him; each(o, b, q, n): one bit of it, from o to b, on its way to q; n: any number from 0 to 41, to vary them
function capStream(T,dur,rate,from,each){let owed=0,i=0;fxAdd(dur,0,(c,u,dt)=>{owed+=dt*rate;const p=from();if(!p)return;while(owed>1){owed--;const q=T[i++%T.length];each(p,{x:q.x+vR(-.5,.5)*q.m,y:q.y-vR(.05,1)*q.m},q,Math.random()*42|0)}})}
// a second skill that he does on his own spot. Gives his place when it lands
async function capCast(u,lead,k=1){const a=fxSpot(u.uid);if(!a)return null;RlFig3d.move(u.uid,k,lead);await rlbDelay(lead*1000);return a}
// things that circle around him, turning their fronts outward: pictures of one turn (tome-up, door), at height y, the ones behind him drawn behind him
function capOrbit(a,n,N,{r=.8,y=0,size=1,life=2.2,open=.3,spin=1.4,from=0,drop=0}={}){const m=a.m;for(const back of[true,false])fxAdd(life,0,(c,k,dt,t)=>{const o=foeSs(life-.35,life,t),L=[];for(let i=0;i<N;i++){const w=from+i/N*6.283+t*spin,z=Math.sin(w);if((z<0)===back)L.push([z,w,i])}
  L.sort((p,q)=>p[0]-q[0]);for(const[z,w,i]of L){const g=fxBack(Math.min(1,Math.max(0,(t-i*.025)/open)));if(g>0)fx3Draw(c,n,((.25-w/6.283)%1+1)%1,{x:a.x+Math.cos(w)*r*g*m,y:a.y-(y+drop*(1-Math.min(1,g))+(drop?0:.03*Math.sin(t*3+i)))*m+z*r*m*FX_FLAT},size*m*Math.min(1,.4+.6*g),{a:(1-o)*(back?.9:1)})}},null,back)}
const capSnow=(p,m,n,o)=>{for(let i=0;i<n;i++)foePuff({x:p.x+vR(-.5,.5)*m,y:p.y+vR(-.25,.1)*m},vR(.35,.7)*m,{vx:vR(-1,1)*m,vy:-vR(.1,.6)*m,life:vR(.5,.85),col:'#dff2ff',pale:.8,add:false,a:.6,...o})};
// a stand of kelp that shoots up out of the floor, sways, and sinks back
const capKelp=(p,h,m,{delay=0,life=1.5,floor=false}={})=>fx3('kelp',p,h*m/1.7,{delay,life,floor,d:Math.random()<.5?1:-1});
// what a skill for the whole pack does to the ones it helps
const capCheer=(T,col)=>T.forEach((q,i)=>fxLater(.15+i*.08,()=>{fxGlow(fxTone(col,.6),{x:q.x,y:q.y-.55*q.m},1.5*q.m,.6);for(let k=0;k<9;k++)foePuff({x:q.x+vR(-.45,.45)*q.m,y:q.y-vR(0,.5)*q.m},vR(.08,.16)*q.m,{vy:-vR(.8,1.7)*q.m,life:vR(.5,.9),col,pale:.6,grow:.2})}));

/* ---------- Greenhollow ---------- */
const PUD=FOE_GOO.g;
// Belly Flop: down he comes, and green slime spurts out from under him
async function capFlop(u,e){const R=await capRun(u,e,1.05,.8,1.15);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.1);
  capHit(q,p,{crack:0,stones:0});fx3('goo-burst',{x:p.x,y:p.y+.12*m},1.25*m,{life:1.05,d});gooPuddle(q,1.05*m,PUD);gooDrops({x:p.x,y:p.y-.2*m},9,m,1.2,PUD);inkStick(q,PUD,{delay:.12});R.home();await rlbDelay(110);return true}
// Bucket Splash: a lump of pond for each of them flies out of the bucket
async function capBucket(u,e){const T=foeAims(e);if(!T.length)return false;const a=await capCast(u,.95);if(!a)return false;const p=fxHand(u.uid,fxDir(u))||fxBody(a);gooDrops(p,6,a.m,.8,PUD);rlbShake(false);
  T.forEach((q,i)=>gooBlob(p,{x:q.x,y:q.y-.5*q.m},.52*q.m,.75*q.m,PUD,{time:.42,splat:false,onHit(){fx3('goo-burst',{x:q.x,y:q.y+.05*q.m},.92*q.m,{life:.95,d:i%2?-1:1});gooPuddle(q,.8*q.m,PUD,2);gooDrops(fxBody(q,.5),5,q.m,.8,PUD);inkStick(q,PUD,{d:i%2?-1:1});RlFig3d.knock(q.uid);if(!i)rlbShake(true)}}));await rlbDelay(460);return true}
// Mossy Swing: both arms come round, and moss and leaves fly off them
async function capSwing(u,e){const R=await capRun(u,e,1.25,.76,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.65);
  foeTrail(u.uid,d,m,.28,'#a6dc5a',{w:.34,keep:.3});foeTrail(u.uid,d,m,.28,'#a6dc5a',{w:.34,keep:.3,open:true});capHit(q,p,{crack:0,stones:3});treLeaves(p,22,m,1.3);fx3('spore',p,.8*m,{life:.8});fxLater(.13,()=>{treLeaves(p,10,m,1);rlbShake(false)});R.home();await rlbDelay(110);return true}
// Spore Storm: the mushrooms on his back burst, and golden spores roll over the whole team
async function capSpores(u,e){const T=foeAims(e);if(!T.length)return false;const a=await capCast(u,1.2);if(!a)return false;const m=a.m,g=bossGroup(T),top={x:a.x,y:a.y-1.15*m};
  treCrack(a,1.7*m,1.6);foeDust(a,1.1*m);treLeaves(top,18,m,1.2);rlbShake(true);
  for(let i=0;i<20;i++){const b={x:g.x+vR(-1,1)*(g.half+.5*g.m),y:g.y-vR(.1,.95)*g.m},s=vR(.38,.72)*g.m,o={x:top.x+vR(-.4,.4)*m,y:top.y+vR(-.1,.2)*m},via={x:(o.x+b.x)/2,y:Math.min(o.y,b.y)-.35*m},f=Math.random()<.5?1:-1;fxAdd(vR(.95,1.35),i*.016,(c,k)=>{const z=1-Math.pow(1-k,2.2),x=fxMix(fxMix(o,via,z),fxMix(via,b,z),z);fx3Draw(c,'spore',.04+k*.95,x,s*(.55+.6*z),{d:f,r:f*k*.5})})}
  await rlbDelay(420);T.forEach((q,i)=>{fx3('spore',fxBody(q),.85*q.m,{life:.9,d:i%2?-1:1});RlFig3d.knock(q.uid);if(!i)rlbShake(true)});await rlbDelay(60);return true}
// Thorn Mace: the ground splits under it and splinters fly
const capThorns=(p,n,m,o)=>fxBits(['thorn'],p,n,m,{out:[1.2,3],up:[1.4,3.2],size:[.08,.14],life:[.6,.9],...o});
async function capMace(u,e){const R=await capRun(u,e,1.2,.78,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.15,.2);
  foeTrail(u.uid,d,m,.14,'#e8d8a8',{w:.3,keep:.24});capHit(q,p,{crack:1.9,stones:12});capThorns(p,9,m,{floor:q.y});treLeaves(p,10,m);R.home();await rlbDelay(110);return true}
// Bramble Hide: thorns shoot out of him all around, and a hedge of them stays up as his shield
async function capHide(u){const a=await capCast(u,.95);if(!a)return false;const m=a.m;rlbShake(false);foeDust(a,1.1*m);treLeaves(fxBody(a,.8),18,m,1.1);
  for(let i=0;i<16;i++){const w=i/16*6.283+vR(-.1,.1),z=Math.sin(w),y=[.35,.75,1.1][i%3],l=vR(.85,1.05);fxAdd(1.9,i*.006,(c,k,dt,t)=>{const g=fxBack(Math.min(1,t/.16)),o=foeSs(1.55,1.9,t),r=(.25+(l-.25)*g)*(1-.4*o),x0=Math.cos(w)*.3,y0=y,x1=Math.cos(w)*r,y1=y+(y-.7)*.55*g;const X=a.x+x1*m,Y=a.y-y1*m+z*r*m*FX_FLAT*.7,an=Math.atan2(Y-(a.y-y0*m+z*.3*m*FX_FLAT*.7),X-(a.x+x0*m));fxPic(c,'thorn',X,Y,.25*m,{ax:.8,r:an,a:(1-o)*Math.min(1,t*20)})},null,z<0)}
  await rlbDelay(330);return true}

/* ---------- Emberpeak ---------- */
// Ember Claws: right paw, left paw; the cuts burn
async function capClaws(u,e){const R=await capRun(u,e,1.15,.5,1.15);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.72),cut=(open,f,turn,big)=>{foeTrail(u.uid,d,m,.18,'#ff8a3a',{w:.24,lines:3,keep:.22,open});foeClaws(p,(big?1.5:1.25)*m,{flip:f,turn,col:'#ff8a3a',life:.75});renEmbers(p,big?26:14,m,big?3:2.2);RlFig3d.knock(q.uid);rlbShake(big)};
  cut(false,d,.8,false);fxLater(.24,()=>{cut(true,-d,.65,true);renBurn(q,.7)});R.home();await rlbDelay(330);return true}
// Forge Howl: his fists strike sparks, and the heat of the forge goes through the whole pack
async function capForge(u,e){const T=foeAims(e),a0=fxSpot(u.uid),d=fxDir(u);if(!a0)return false;fxLater(.5,()=>{const r=fxHand(u.uid,d),l=fxHand(u.uid,d,true);if(r&&l){const p=fxMix(r,l,.5);renEmbers(p,18,a0.m,2.8);fxGlow('fire',p,1.1*a0.m,.22);rlbShake(false)}});
  const a=await capCast(u,.9);if(!a)return false;const m=a.m,wave=i=>{const p={x:a.x,y:a.y-1.35*m};fx3('heatwave',p,(.95+.3*i)*m,{life:.95,d:i%2?-1:1});renEmbers(p,9,m,2);rlbShake(false)};
  wave(0);fxLater(.34,()=>wave(1));fxLater(.68,()=>wave(2));capCheer(T,'#ff7a3a');await rlbDelay(420);return true}
// Smelter Hook: a glowing iron fist comes up from below
async function capHook(u,e){const R=await capRun(u,e,1.05,.72,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.7);
  foeTrail(u.uid,d,m,.2,'#ff7a1c',{w:.4,keep:.26});capHit(q,p,{crack:1.3,stones:6});fx3('goo-burst-lava',{x:q.x,y:q.y+.05*m},1.2*m,{life:1.05,d});fx3('goo-pool-lava',q,.95*m,{life:2,floor:true});gooDrops(p,7,m,1.1,'-lava');renEmbers(p,16,m,3);fxBits(CRAG_ROCK.map(k=>fxTint(k,'#ff9a4a')||k),p,8,m,{out:[.8,2],up:[2.4,4],size:[.06,.12],floor:q.y});foeLift(q,.32,.5);R.home();await rlbDelay(110);return true}
// Stoke: the grate in his belly blazes up, and slag hardens around him
async function capStoke(u){const a0=fxSpot(u.uid),d=fxDir(u);if(!a0)return false;const belly=()=>fxAt(fxSpot(u.uid)||a0,d,.35,.62);for(const t of[.4,.68])fxLater(t,()=>{renEmbers(belly(),9,a0.m,2);fxGlow('ember',belly(),.9*a0.m,.22);rlbShake(false)});
  const a=await capCast(u,.95);if(!a)return false;const m=a.m;rlbShake(true);fxGlow('fire',belly(),2.2*m,.5);fx3('goo-pool-lava',a,1.25*m,{life:2.2,floor:true});renEmbers(belly(),24,m,3);foeDust(a,1.1*m);
  for(let t=0;t<.7;t+=.045)fxLater(t,()=>{const p=belly();renFlame({x:p.x+vR(-.16,.16)*m,y:p.y+vR(0,.16)*m},vR(.3,.5)*m,.42,.6*m)});
  for(let i=0;i<9;i++){const w=i/9*6.283,s=Math.sin(w);fxLater(i*.02,()=>fx3Rise('rock',{x:a.x+Math.cos(w)*.78*m,y:a.y+s*.78*m*FX_FLAT},.62*m,{life:1.7,up:.16,floor:s<0,d:i%2?-1:1}))}await rlbDelay(330);return true}
// Cinder Dive: he drops out of the air, claws first, in a burst of cinders
async function capDive(u,e){const R=await capRun(u,e,1.2,.8,.9);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.6);
  capHit(q,p,{crack:1.8,stones:8,dust:0});foeClaws(p,1.3*m,{flip:d,turn:1.25});for(const s of[-1,1])fx3('blast-soot',{x:q.x+s*.42*m,y:q.y-.3*m},.85*m,{life:1.1,d:s,delay:s>0?.05:0});renEmbers({x:q.x,y:q.y-.2*m},30,m,3.2);renBurn(q,.6);R.home();await rlbDelay(110);return true}
const capMouth=(u,y,x)=>()=>{const a=fxSpot(u.uid),p=fxHand(u.uid,fxDir(u),true);return p&&{x:p.x+fxDir(u)*x*a.m*BH_F[0],y:p.y+fxDir(u)*x*a.m*BH_F[1]-y*a.m}};
// Wing Furnace: a long breath of fire over everyone, fanned by his wings
async function capFurnace(u,e){const T=foeAims(e),mouth=capMouth(u,-.02,.2),a0=fxSpot(u.uid);if(!T.length||!a0)return false;for(let t=.4;t<.85;t+=.05)fxLater(t,()=>{const p=mouth();if(p)renEmbers(p,2,a0.m,1.2)});
  const a=await capCast(u,.9);if(!a)return false;const K=['#fff0a0','#ff8a1c','#c81e08'].map((c,i)=>fxTone(c,[.7,.3,.05][i]));rlbShake(false);
  capStream(T,.88,80+T.length*28,mouth,(o,b,q,n)=>{const s=vR(.75,1.15)*q.m,tn=vR(-.6,.6),fire=n%2===0;fxAdd(vR(.4,.55),0,(c,k)=>{const x=fxMix(o,b,1-Math.pow(1-k,1.4)),z=s*(.24+k),al=Math.min(1,k*8)*Math.pow(1-k,.55),f=k<.3?0:Math.min(1,(k-.3)/.45);if(fire){fx3Draw(c,'blast-fire',.1+k*.62,x,z*.62,{a:al*1.1,r:tn});return}fxPic(c,FX_DOT[K[1]],x.x,x.y,z,{a:al*(1-f)});fxPic(c,FX_DOT[K[2]],x.x,x.y,z*1.1,{a:al*f*.9});if(k<.7){c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[K[0]],x.x,x.y,z*.7,{a:al*.55*(1-k/.7)})}})});
  await rlbDelay(430);T.forEach(q=>{renBurst(fxBody(q,.4),q.m*.85);renBurn(q,.8);RlFig3d.knock(q.uid)});rlbShake(true);await rlbDelay(60);return true}

/* ---------- Tidecrest ---------- */
// Anchor Claw: the great claw drops like an anchor and throws up water, then snaps shut
async function capAnchor(u,e){const R=await capRun(u,e,1.1,.8,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,.4);
  capHit(q,p,{crack:1.8,stones:8,dust:0});kaiSplash(q,1.35,m,14);fxLater(.16,()=>{fxBits(CRAG_ROCK.map(k=>fxTint(k,'#b4c0d4')||k),p,8,m,{size:[.06,.12],floor:q.y});RlFig3d.knock(q.uid);rlbShake(false)});R.home();await rlbDelay(180);return true}
// Batten Down: he drops shut, and a dome of sea water closes over his hull
async function capBatten(u){const a=await capCast(u,.66);if(!a)return false;const m=a.m;rlbShake(true);treCrack(a,1.6*m,1.5);brkCrown(a,m,.85);foeDust(a,1*m);brkDrops({x:a.x,y:a.y-.1*m},16,m,1.2,a.y+.1*m);
  fxLater(.12,()=>brkStay('dome',a,m*1.3,{life:2.1,open:.42}));fxBits(['bead'],{x:a.x,y:a.y-.7*m},12,m,{out:[.2,.8],up:[2,3.6],size:[.05,.12],spin:0,g:8,floor:a.y});await rlbDelay(330);return true}
// Net Cast: her net spins out over the target, falls around it and pulls tight
async function capNetCast(u,e){const q=fxSpot(e.t[0]);if(!q)return false;const a=await capCast(u,.8,0);if(!a)return false;const m=q.m,p=fxHand(u.uid,fxDir(u))||fxBody(a),fly=.34;
  fxAdd(fly,0,(c,k)=>{const x=fxMix(p,{x:q.x,y:q.y-1.35*m},k);fx3Draw(c,'net',k*1.6%1,{x:x.x,y:x.y-Math.sin(Math.PI*k)*.35*m},(.4+.5*k)*m)});await rlbDelay(fly*1000);
  // it drops over him, pulls tight and slips off
  fx3('net-wrap',q,1.0*m,{life:1.6,d:fxDir(u)});
  waterHit(q);RlFig3d.knock(q.uid);rlbShake(true);fxLater(.24,()=>{brkDrops(fxBody(q),12,m,1,q.y);RlFig3d.knock(q.uid);rlbShake(false)});await rlbDelay(260);return true}
// Rising Kelp: kelp shoots up under everybody and grabs hold
async function capRising(u,e){const T=foeAims(e);if(!T.length)return false;fxLater(.45,()=>T.forEach(q=>fx3('ring',q,.7*q.m,{life:.9,floor:true})));const a=await capCast(u,.95);if(!a)return false;rlbShake(true);
  for(const s of[-1,1])capKelp({x:a.x+s*.75*a.m,y:a.y},1,a.m,{life:1.3});T.forEach((q,i)=>{const m=q.m;fx3('splash',q,.7*m,{life:.8,floor:true});kaiDrops({x:q.x,y:q.y-.3*m},7,m,q.y+4);for(let k=0;k<5;k++){const w=k/5*6.283+.35,s=Math.sin(w);capKelp({x:q.x+Math.cos(w)*.52*m,y:q.y+s*.52*m*FX_FLAT},vR(1.35,1.75)*(s<0?1:.72),m,{delay:k*.03,floor:s<0,life:1.5})}RlFig3d.knock(q.uid)});
  fxLater(.42,()=>{T.forEach(q=>{RlFig3d.knock(q.uid);brkDrops(fxBody(q),6,q.m,1,q.y)});rlbShake(false)});await rlbDelay(330);return true}
// Riptide Tail: his tail comes round with a wave in front of it
async function capTail(u,e){const R=await capRun(u,e,1.4,.72,1.05);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.5);
  foeTrail(u.uid,d,m,.26,'#7fdcf0',{w:.4,keep:.3});capHit(q,p,{crack:0,stones:0,dust:0});fx3('wave',{x:q.x,y:q.y},1.05*m,{life:.8,d});kaiSplash(q,1.2,m,14);kaiHit(p,m,1.3);R.home();await rlbDelay(110);return true}
// Storm Call: he pulls the lightning down on all of them
async function capStorm(u,e){const T=foeAims(e),a0=fxSpot(u.uid);if(!T.length||!a0)return false;bossGloom(1.7,.55);for(let t=.35;t<.95;t+=.09)fxLater(t,()=>{const p={x:a0.x+vR(-.12,.12)*a0.m,y:a0.y-1.7*a0.m};voltBolt({x:p.x+vR(-.5,.5)*a0.m,y:p.y-vR(.7,1.3)*a0.m},p,a0.m,{w:.04,life:.14,amp:.14,forks:1});fxGlow('volt',p,.6*a0.m,.14)});
  const a=await capCast(u,1);if(!a)return false;const top=Math.min(...T.map(q=>q.y))-4.2*a.m,go=big=>T.forEach(q=>{const m=q.m;voltBolt({x:q.x+vR(-.5,.5)*m,y:top},{x:q.x+vR(-.06,.06)*m,y:q.y-.1*m},m,{w:big?.13:.07,life:big?.34:.22,amp:.09,forks:big?4:2});fxGlow('volt',{x:q.x,y:q.y-.2*m},(big?2.2:1.3)*m,.26);if(big){treCrack(q,1.3*m,1.4);fxRing(q,1.6,.5,'volt',m);voltCrackle(q,m,.8,5,.4);voltStatic(q,.9)}RlFig3d.knock(q.uid)});
  go(true);rlbShake(true);fxLater(.22,()=>{go(false);rlbShake(false)});await rlbDelay(140);return true}

/* ---------- Lumen Spires ---------- */
const CAP_GOLD=['#fff6d0','#ffd76a','#c98a1e'],capGems=(p,n,m,o)=>fxBits(CRAG_SHARD.map(k=>fxTint(k,'#8fb0ff')||k),p,n,m,{out:[1,2.8],up:[1.6,3.6],size:[.08,.16],life:[.6,.95],...o});
// Quarry Strike: the hammer comes down, and the floor breaks up into bright stone
async function capQuarry(u,e){const R=await capRun(u,e,1.15,.76,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.15);
  foeTrail(u.uid,d,m,.12,'#cfe0ff',{w:.34,keep:.22});capHit(q,p,{crack:2,stones:10,dust:1.2});capGems(p,12,m,{floor:q.y});fxGlow('gold',p,1.5*m,.2);fxSparks('gold',p,16,m,{speed:3});R.home();await rlbDelay(110);return true}
// Bedrock: slabs of stone push up around him
async function capBedrock(u){const a0=fxSpot(u.uid),d=fxDir(u);if(!a0)return false;fxLater(.52,()=>{foeStones(fxAt(a0,d,.1,0,.6),5,a0.m);foeDust(fxAt(a0,d,.1,0,.6),.6*a0.m);rlbShake(false)});const a=await capCast(u,.9);if(!a)return false;const m=a.m;rlbShake(true);foeDust(a,1.2*m);
  for(let i=0;i<8;i++){const w=i/8*6.283+.2,s=Math.sin(w);fx3Rise(i%2?'crystal':'crystal2',{x:a.x+Math.cos(w)*.9*m,y:a.y+s*.9*m*FX_FLAT},(s<0?.62:.42)*m,{life:2,up:.18,delay:i*.03,floor:s<0,d:Math.cos(w)<0?-1:1,onUp(){if(i%3===0)foeStones({x:a.x+Math.cos(w)*.9*m,y:a.y+s*.9*m*FX_FLAT},3,m,{size:[.05,.09]})}})}await rlbDelay(330);return true}
const capNotes=(p,n,m,o={})=>{for(let i=0;i<n;i++){let x=p.x+vR(-.2,.2)*m;const y0=p.y+vR(-.2,.2)*m,vx=vR(-.9,.9)*m,f=vR(0,6),s=vR(.27,.38)*m,im=i%2?'note-two':'note',n0=vR(0,1);fxAdd(vR(.8,1.2),i*.03,(c,k,dt,t)=>{x+=vx*dt*(1-k);fx3Draw(c,im,(n0+t*.9)%1,{x,y:y0-(1-Math.pow(1-k,2))*.85*m},s*Math.min(1,k*8),{r:.2*Math.sin(t*5+f),a:Math.min(1,(1-k)*3)})},null,!!o.floor)}};
// Staccato: three short beats of his wings, and each one hits like a note
async function capStaccato(u,e){const R=await capRun(u,e,1.2,.42,1.2);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.75),C=['#1f3f8f','#ffdf8f'],beat=(n,open)=>{foeTrail(u.uid,d,m,.14,'#ffe58a',{w:.3,keep:.2,open});craSnap({x:p.x+(n-1)*.12*m,y:p.y+(n-1)*.1*m},(.75+.25*n)*m);foeShed(p,5,m,C);vfxPuff(p,5,m);capNotes(p,2,m);RlFig3d.knock(q.uid);rlbShake(n===2)};
  beat(0,false);fxLater(.24,()=>beat(1,true));fxLater(.52,()=>{beat(2,false);fx3('stave',fxBody(q,.6),.72*m,{life:.9});capNotes(p,4,m)});R.home();await rlbDelay(530);return true}
// Crescendo: the big note rolls out over the whole team, louder with every ring
async function capCrescendo(u,e){const T=foeAims(e),a0=fxSpot(u.uid);if(!T.length||!a0)return false;for(const t of[.4,.7])fxLater(t,()=>capNotes({x:a0.x,y:a0.y-1.3*a0.m},2,a0.m));const a=await capCast(u,1.15);if(!a)return false;const m=a.m,g=bossGroup(T),o={x:a.x,y:a.y-.95*m},b={x:g.x,y:g.y-.55*g.m};rlbShake(false);
  for(let i=0;i<3;i++)fxAdd(.8,i*.16,(c,k)=>{const x=fxMix(o,b,fxEase(Math.min(1,k*1.5))),s=.62*(m+(g.half+.5*g.m-m)*fxEase(Math.min(1,k*1.4)));fx3Draw(c,'stave',k,x,s,{d:i%2?-1:1})});capNotes(o,7,m);
  await rlbDelay(400);T.forEach((q,i)=>{capNotes(fxBody(q,.8),4,q.m);foeLift(q,.26,.5);fxLater(.2,()=>RlFig3d.knock(q.uid))});rlbShake(true);await rlbDelay(110);return true}
// Falling Blade: he drops spike first, and light bursts out of the floor
async function capBlade(u,e){const R=await capRun(u,e,1.15,.8,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.4);
  fx3('lightfall',q,.9*m,{life:.9});capHit(q,p,{crack:1.8,stones:8,ring:'gold'});nyxCutGold(p,m,d);fxSparks('gold',{x:q.x,y:q.y-.1*m},22,m,{speed:3.2,life:.7});foeShed({x:q.x,y:q.y-1.1*m},8,m,['#efe3c8','#fff6e0','#d9c79a']);R.home();await rlbDelay(110);return true}
const nyxCutGold=(p,m)=>{fxGlow('gold',p,1.7*m,.25)};
// Halo Fall: a halo opens over each of them, and its light comes down
async function capHalo(u,e){const T=foeAims(e);if(!T.length)return false;const top=q=>({x:q.x,y:q.y-2.1*q.m});fxLater(.35,()=>T.forEach(q=>fxAdd(1.45,0,(c,k,dt,t)=>{const p=top(q),g=fxBack(Math.min(1,t/.25)),o=foeSs(1.15,1.45,t);fx3Draw(c,'halo-gold',t*1.2%1,p,.62*q.m*g,{a:1-o,tall:.42})})));
  const a=await capCast(u,1);if(!a)return false;foeShed({x:a.x,y:a.y-1.2*a.m},10,a.m,['#efe3c8','#fff6e0','#d9c79a']);
  T.forEach(q=>{const m=q.m;fx3('lightfall',q,1*m,{life:1.3});
    fxLater(.1,()=>{fxRing(q,1.6,.55,'gold',m);fxSparks('gold',{x:q.x,y:q.y-.1*m},16,m,{speed:3,life:.7,g:1});RlFig3d.knock(q.uid)})});fxLater(.1,()=>rlbShake(true));await rlbDelay(160);return true}

/* ---------- Hollowmere ---------- */
const CAP_INK=FOE_INK.d;
// Ink Glob: a heavy lump of ink, thrown overhand
async function capGlob(u,e){const q=fxSpot(e.t[0]);if(!q)return false;const a=await capCast(u,.78,0);if(!a)return false;const m=q.m,p=fxHand(u.uid,fxDir(u))||fxBody(a);
  gooBlob(p,{x:q.x,y:q.y-.62*m},.6*m,.4*m,CAP_INK,{time:.32,splat:false,onHit(){fx3('goo-burst-ink',{x:q.x,y:q.y+.02*m},1.1*m,{life:1});gooDrops({x:q.x,y:q.y-.6*m},9,m,1.2,CAP_INK);inkStick(q,CAP_INK,{size:1.05});gooPuddle(q,.9*m,CAP_INK,2.1);RlFig3d.knock(q.uid);rlbShake(true)}});await rlbDelay(340);return true}
// Spill: the ink runs from his pool to the target and closes over it
const capSpill=(u,e)=>inkBlot(u,e,.85);
const capPost=(p,n,m,o={})=>{for(let i=0;i<n;i++){let x=p.x+vR(-.15,.15)*m,y=p.y+vR(-.15,.15)*m,vx=vR(-1.2,1.2)*m,vy=-vR(.4,1.5)*m;const w=vR(5,8),f=vR(0,6),s=vR(.2,.28)*m;fxAdd(vR(.9,1.4),0,(c,u,dt,t)=>{vx*=Math.exp(-dt*2);vy=Math.min(.8*m,vy+2.6*m*dt);if(y<(o.floor||1e9)){x+=(vx+Math.sin(t*w+f)*.4*m)*dt;y+=vy*dt}fx3Draw(c,'letter',(t*w*.11+f)%1,{x,y},s*1.25,{r:.6*Math.sin(t*w*.7+f),a:Math.min(1,(1-u)*4)})})}};
// a letter that spins from a to b like a thrown blade, with a violet wake
const capMail=(a,b,h,{time=.26,delay=0,onHit,arc=0}={})=>{const f=vR(0,6);fxAdd(time,delay,(c,k)=>{const x=fxMix(a,b,k),y=x.y-arc*4*k*(1-k);fx3Draw(c,'letter',(k*1.7+f)%1,{x:x.x,y},h*1.25,{r:f+k*9,a:Math.min(1,k*8)})},onHit);for(let t=0;t<time;t+=.03)fxLater(delay+t,()=>{const k=t/time,x=fxMix(a,b,k);foePuff({x:x.x,y:x.y-arc*4*k*(1-k)},h*.9,{life:.3,col:'#8a4cd8',pale:.3,a:.55,grow:.4})})};
// Final Notice: one letter, flicked like a blade
async function capNotice(u,e){const q=fxSpot(e.t[0]);if(!q)return false;const a=await capCast(u,.74,0);if(!a)return false;const m=q.m,p=fxHand(u.uid,fxDir(u))||fxBody(a),b={x:q.x,y:q.y-.7*m};
  capMail(p,b,.42*m,{onHit(){nyxCut(b.x,b.y,1.5*m,{tilt:.35});nyxCut(b.x,b.y,1.2*m,{tilt:.9,flip:true,delay:.07});nyxPuff(b.x,b.y,1*m,.6);capPost(b,4,m,{floor:q.y});RlFig3d.knock(q.uid);rlbShake(true)}});await rlbDelay(280);return true}
// Dead Letters: everything in his bag flies at the team
async function capDead(u,e){const T=foeAims(e);if(!T.length)return false;const a=await capCast(u,1);if(!a)return false;const m=a.m,p={x:a.x,y:a.y-.7*m};for(let i=0;i<6;i++)nyxPuff(p.x+vR(-.4,.4)*m,p.y+vR(-.3,.3)*m,vR(.6,.9)*m,vR(.6,.9),i*.03);capPost(p,8,m,{floor:a.y});rlbShake(false);
  T.forEach((q,j)=>{for(let i=0;i<6;i++){const b={x:q.x+vR(-.3,.3)*q.m,y:q.y-vR(.25,1.1)*q.m};capMail({x:p.x+vR(-.4,.4)*m,y:p.y+vR(-.3,.3)*m},b,.3*q.m,{time:.34,delay:i*.055,arc:vR(.05,.45)*m,onHit(){vfxPuff(b,2,q.m);if(i%2===0){nyxPuff(b.x,b.y,.6*q.m,.5);RlFig3d.knock(q.uid);if(!j)rlbShake(i===4)}if(i===5)capPost(b,3,q.m,{floor:q.y})}})}});await rlbDelay(560);return true}
// Empty Oath: the shield shoves, then the sword cuts across
async function capOath(u,e){const R=await capRun(u,e,1.15,.44,1.2);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.68);foeDust(fxAt(q,d,-.1,0),.7*m);RlFig3d.knock(q.uid);rlbShake(false);
  fxLater(.24,()=>foeTrail(u.uid,d,m,.2,'#cda8ff',{w:.26,keep:.24}));fxLater(.34,()=>{nyxCut(p.x,p.y,1.75*m,{tilt:.12,flip:d>0});nyxPuff(p.x,p.y,.9*m,.55);capHit(q,p,{crack:0,stones:4,ring:'dusk'})});R.home();await rlbDelay(420);return true}
// Grave Wall: his shield hits the ground, and cold hands reach up under everyone
async function capGrave(u,e){const T=foeAims(e);if(!T.length)return false;const G=FOE_GHOST.d,a=await capCast(u,.86);if(!a)return false;const m=a.m,p=fxAt(a,fxDir(u),.5,0);treCrack(p,1.9*m,1.8);foeStones(p,10,m);for(let i=0;i<8;i++)bossSmoke({x:p.x+vR(-.6,.6)*m,y:p.y},vR(.4,.8)*m,{vx:vR(-1.4,1.4)*m,vy:-vR(.1,.6)*m});fxRing(p,2,.6,'dusk',m);rlbShake(true);
  T.forEach((q,i)=>graveHand(q,G,i*.05,()=>{treCrack(q,1.3*q.m,1.2);foeStones(q,7,q.m,{size:[.06,.12]});RlFig3d.knock(q.uid);rlbShake(!i)}));await rlbDelay(830);return true}

/* ---------- Frostfall ---------- */
// Tusk Drive: both tusks go in, and ice breaks out around them
async function capTusk(u,e){const R=await capRun(u,e,1.35,.82,1);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.45);
  capHit(q,p,{crack:1.9,stones:6});for(const s of[-1,1])fx3('slash-ice',{x:p.x+s*.2*m,y:p.y-.1*m},.75*m,{life:.5,d:s,r:-1.2});arloShards(p,16,m,.16);capSnow(q,m,7);for(let i=0;i<5;i++)arloIce({x:q.x+(i-2)*.26*m,y:q.y+(i%2?.08:-.08)*m},vR(.45,.75)*m,m,{delay:.04+i*.02,hold:.5,tilt:(i-2)*.2,floor:i%2===0,flip:i%2>0});
  fxLater(.3,()=>{foeClaws(fxAt(q,d,-.05,.7),1*m,{flip:-d,turn:.3,col:'#dcf2ff'});arloShards(p,8,m);RlFig3d.knock(q.uid);rlbShake(false)});R.home();await rlbDelay(110);return true}
// a stream of frost, with ice and splinters in it
const capFrost=(T,dur,mouth,m)=>{const K=[.8,.35,.08].map(w=>fxTone('#7cc4f2',w));capStream(T,dur,90+T.length*30,mouth,(o,b,q,n)=>{const s=vR(.75,1.2)*q.m,tn=vR(-.6,.6);fxAdd(vR(.42,.58),0,(c,k)=>{const x=fxMix(o,b,1-Math.pow(1-k,1.4)),z=s*(.24+k),al=Math.min(1,k*8)*Math.pow(1-k,.55);if(n%3===0){fx3Draw(c,'blast-frost',.1+k*.62,x,z*.62,{a:al*1.1,r:tn});return}if(n%7===0){fxPic(c,ARLO_SHARD[n%4],x.x,x.y,.2*q.m,{r:tn*4+k*7,a:Math.min(1,k*8)*Math.min(1,(1-k)*5)});return}fxPic(c,FX_DOT[K[1]],x.x,x.y,z,{a:al*.8});if(k<.7){c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[K[0]],x.x,x.y,z*.7,{a:al*.55*(1-k/.7)})}})})};
// White Breath: he blows the winter over all of them
async function capWhite(u,e){const T=foeAims(e),mouth=capMouth(u,-.12,.35);if(!T.length)return false;const a=await capCast(u,.95);if(!a)return false;rlbShake(false);capFrost(T,.92,mouth,a.m);await rlbDelay(500);T.forEach(q=>{frostHit(q,true);RlFig3d.knock(q.uid)});rlbShake(true);await rlbDelay(80);return true}
// Glacier Clap: a block of ice forms between his hands and bursts
async function capClap(u,e){const R=await capRun(u,e,1.05,.7,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.05,.65);fx3('blast-frost',p,1.05*m,{life:.85});arloShards(p,20,m,.18);capHit(q,p,{crack:0,stones:0});capSnow(p,m,8);
  for(const s of[-1,1])for(let i=0;i<2;i++)arloIce({x:q.x+s*(.4+.2*i)*m,y:q.y+(i?-.06:.05)*m},(.95-.3*i)*m,m,{delay:i*.04,hold:.5,tilt:-s*.35,flip:s>0,floor:i>0});R.home();await rlbDelay(110);return true}
// Ice Shell: ice climbs up all around him
async function capShell(u){const a=await capCast(u,.88);if(!a)return false;const m=a.m;rlbShake(true);treCrack(a,1.7*m,1.8);capSnow(a,m*1.2,10);for(let i=0;i<10;i++){const w=i/10*6.283+.2,s=Math.sin(w);arloIce({x:a.x+Math.cos(w)*.85*m,y:a.y+s*.85*m*FX_FLAT},(s<0?1:.55)*vR(.85,1.1)*m,m,{delay:i*.025,hold:1.5,tilt:Math.cos(w)*.3,floor:s<0,flip:i%2>0})}
  fxLater(.12,()=>arloShell({...a,m:m*1.25},0,1.9));await rlbDelay(330);return true}
// Horn Ram: he hits like a sled, then tosses the target up
async function capRam(u,e){const R=await capRun(u,e,1.3,.74,1);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.55);capHit(q,p,{crack:1.4,stones:5,ring:'frost'});arloShards(p,16,m,.16);capSnow(q,m,9);foeLift(q,.5,.62);R.home();await rlbDelay(110);return true}
// Blizzard Howl: his call brings the snow, and the pack stands up straighter in it
async function capBlizzard(u,e){const T=foeAims(e),a=await capCast(u,.9);if(!a)return false;const m=a.m;for(let i=0;i<3;i++)fxLater(i*.36,()=>{fxGlow('ice',{x:a.x,y:a.y-1.3*m},(1+.3*i)*m,.45);fxRing(a,1.4+.3*i,.7,'frost',m);rlbShake(false)});
  const g=bossGroup([a,...T]);for(let i=0;i<70;i++){const x=g.x+vR(-1,1)*(g.half+1.2*m),y=g.y-vR(.2,2)*m,s=vR(.05,.12)*m,v=vR(1.6,2.8)*m,k0=i%4?null:ARLO_SHARD[i%4];fxAdd(vR(.5,.9),vR(0,.9),(c,k,dt,t)=>{const X=x+v*t*.8,Y=y+v*t*.35+Math.sin(t*9+i)*.05*m;k0?fxPic(c,k0,X,Y,s*1.5,{r:t*7+i,a:Math.sin(Math.PI*k)}):fxPic(c,FX_DOT[fxTone('#dff2ff',.9)],X,Y,s*1.7,{a:.95*Math.sin(Math.PI*k)})})}capSnow(a,m*1.3,8);capCheer(T,'#8fd0ff');await rlbDelay(420);return true}

/* ---------- the Grand Archive ---------- */
// Late Stamp: his palm comes down flat and leaves a red stamp on the floor
async function capStamp(u,e){const R=await capRun(u,e,1.1,.74,.95);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.3);capHit(q,p,{crack:1.7,stones:5});papFlutter(p,9,m,{floor:q.y});fxAdd(2.1,.05,(c,k,dt,t)=>fx3Draw(c,'stamp',k*.98,{x:q.x,y:q.y+.03*m},(1.05-.12*Math.min(1,t*12))*m,{a:Math.min(1,t*14)*Math.min(1,(1-k)*3)}),null,true);R.home();await rlbDelay(110);return true}
// Closed Book: heavy books shut themselves around him like a wall
async function capClosed(u){const a0=fxSpot(u.uid);if(!a0)return false;fxLater(.35,()=>papFlutter({x:a0.x,y:a0.y-.8*a0.m},6,a0.m,{floor:a0.y}));const a=await capCast(u,.9);if(!a)return false;rlbShake(false);foeDust(a,1*a.m);papFlutter({x:a.x,y:a.y-.9*a.m},9,a.m,{out:1.6,floor:a.y});capOrbit(a,'tome-up',9,{r:.92,size:.62,spin:.8,life:2.3,drop:1.6});capOrbit(a,'tome-up',7,{r:.8,y:.66,size:.5,spin:-1,life:2.3,from:.4,drop:1.4});await rlbDelay(330);return true}
// books that come down on q one after the other, bounce and slide off
const capTomes=(q,n,m,{gap=.05,big=.55,delay=0,onHit}={})=>{for(let i=0;i<n;i++){const s=big*vR(.8,1.15)*m,x0=q.x+vR(-.5,.5)*m,y1=q.y-vR(.55,1)*m,side=i%2?1:-1,f=vR(0,1),w=vR(.9,1.4);fxAdd(1.15,delay+i*gap,(c,k,dt,t)=>{const h=.17,z=t<h?t/h:1,b=t-h;const x=x0+(t<h?0:side*(1.3*b)*m),y=t<h?y1-(1-z*z)*2.6*m:Math.min(q.y+.06*m,y1-1.1*b*m+3.6*b*b*m);fx3Draw(c,'tome',(f+t*w)%1,{x,y},s,{a:Math.min(1,(1-k)*5)*Math.min(1,t*20)})});fxLater(delay+i*gap+.17,()=>{foeDust({x:x0,y:y1+.3*m},.4*m);RlFig3d.knock(q.uid);if(onHit)onHit(i)})}};
// Page Slam: a whole shelf of books comes down on the target
async function capPages(u,e){const R=await capRun(u,e,1.3,.78,1);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.1,.3);capHit(q,p,{crack:1.7,stones:5});papFlutter(p,8,m,{out:1.8,up:2,floor:q.y});capTomes(q,5,m);R.home();await rlbDelay(110);return true}
// Speed Read: he blows a storm of torn pages over everyone
async function capRead(u,e){const T=foeAims(e),mouth=capMouth(u,-.05,.3);if(!T.length)return false;const a=await capCast(u,.95);if(!a)return false;rlbShake(false);
  capStream(T,.9,62+T.length*20,mouth,(o,b,q,n)=>{const f=vR(0,6),s=vR(.2,.32)*q.m,w=vR(9,15);fxAdd(vR(.4,.56),0,(c,k,dt,t)=>{const z=1-Math.pow(1-k,1.3),x=fxMix(o,b,z),y=x.y+Math.sin(k*7+f)*.12*q.m*k,al=Math.min(1,k*8)*Math.min(1,(1-k)*4);fx3Draw(c,'page',(t*w*.16+f)%1,{x:x.x,y},s*(.6+.9*k),{r:f+k*6,a:al})})});
  await rlbDelay(460);T.forEach(q=>{papFlutter(fxBody(q),5,q.m,{floor:q.y});foeDust(fxBody(q,.3),.7*q.m);RlFig3d.knock(q.uid)});rlbShake(true);await rlbDelay(70);return true}
// Turn the Key: the key goes in like a lance, and turns
async function capKey(u,e){const R=await capRun(u,e,1.35,.7,1.05);if(!R)return false;const{q,d}=R,m=q.m,p=fxAt(q,d,-.12,.65);craSnap(p,1.2*m);fxGlow('gold',p,1.2*m,.2);RlFig3d.knock(q.uid);rlbShake(false);
  fxLater(.25,()=>{fxAdd(.4,0,(c,k)=>fx3Draw(c,'hitflash',k,p,.8*m,{r:d*(k*1.9-.4)}));fxSparks('gold',p,22,m,{speed:3.2,life:.6});capHit(q,p,{crack:1.3,stones:8})});R.home();await rlbDelay(330);return true}
// Lockdown: bolts of iron shut around him
async function capLock(u){const a=await capCast(u,.84);if(!a)return false;const m=a.m;rlbShake(true);treCrack(a,1.6*m,1.5);foeDust(a,1.1*m);foeStones(a,6,m);capOrbit(a,'door',7,{r:.95,size:.86,spin:.3,life:2.2,open:.2,drop:2.2});for(const t of[.18,.3,.42])fxLater(t,()=>{const w=vR(0,6.28);fxSparks('gold',{x:a.x+Math.cos(w)*.85*m,y:a.y-.6*m},7,m);rlbShake(false)});await rlbDelay(380);return true}

/* ---------- Cataclysm: one of its own for each captain ----------
   A 3D picture for every target (cat-…, realm-fx3.js) and what it does when it lands. fx: the picture, size, life: seconds; hit: when it lands;
   over: it comes down over him or swallows him, so all of it is in front of him; else it grows around him: the whole behind him, the front part before him */
const capAll=(q,n,o)=>gooDrops({x:q.x,y:q.y-.9*q.m},n,q.m,1.2,o);
const CAP_CATA={
  puddle:{fx:'goo-geyser',over:1,size:.95,life:1.9,hit:.28,on(q){foeLift(q,.45,.8);gooPuddle(q,1.1*q.m,PUD,2.4);capAll(q,8,PUD);inkStick(q,PUD,{delay:.7})}},
  mossback:{fx:'cat-shroom',size:.95,life:2.2,hit:.6,at0(q){foeDust(q,.8*q.m)},on(q,i){fx3('spore',fxBody(q),1.15*q.m,{life:1.1,d:i%2?-1:1});treLeaves(fxBody(q),8,q.m,1.1)}},
  briar:{fx:'cat-bramble',size:.95,life:2,hit:.6,at0(q){foeStones(q,6,q.m);foeDust(q,.7*q.m)},on(q){capThorns(fxBody(q,.8),9,q.m,{floor:q.y});treLeaves(fxBody(q),8,q.m)}},
  cinderpaw:{fx:'whirl-fire',over:1,size:.95,life:1.8,hit:.3,on(q){foeLift(q,.4,.8);renEmbers(fxBody(q),24,q.m,3);renBurn(q,1.2)}},
  slagtooth:{fx:'cat-erupt',over:1,size:1,life:2.2,hit:.4,at0(q){treCrack(q,1.8*q.m,2.2);foeStones(q,9,q.m)},on(q){foeLift(q,.5,.75);renEmbers(fxBody(q,.8),18,q.m,3);gooDrops({x:q.x,y:q.y-.8*q.m},7,q.m,1.3,'-lava')}},
  scorchwing:{hit:.42,go(q,i){const m=q.m;for(let k=0;k<3;k++){const b={x:q.x+[0,-.45,.42][k]*m,y:q.y-[.25,0,.1][k]*m},s=[1,.6,.68][k]*m,a={x:b.x+(i%2?-1:1)*1.5*m,y:b.y-4.6*m},r=Math.atan2(a.x-b.x,b.y-a.y),t0=[0,.13,.27][k];
    fxAdd(.42,t0,(c,z)=>fx3Draw(c,'meteor',z*1.3%1,fxMix(a,b,z*z*.4+z*.6),s,{r,a:Math.min(1,z*8)}),()=>{fx3('blast-soot',b,1.05*s,{life:1.15,d:k%2?-1:1});fx3('blast-fire',b,.7*s,{life:.6});renEmbers(b,k?9:18,m,3);if(k)rlbShake(false)})}},on(q){treCrack(q,1.8*q.m,1.8);foeStones(q,8,q.m);renBurn(q,1)}},
  pinchworth:{fx:'cat-anchor',over:1,size:.95,life:1.9,hit:.33,on(q){kaiSplash(q,1.6,q.m,14);treCrack(q,1.8*q.m,1.8);foeStones(q,7,q.m)}},
  tangle:{fx:'cat-coral',size:.95,life:2,hit:.3,at0(q){fx3('ring',q,.95*q.m,{life:1,floor:true})},on(q){foeLift(q,.3,.6);kaiDrops(fxBody(q,.4),12,q.m,q.y+4);brkDrops(fxBody(q),8,q.m,1,q.y)}},
  ness:{fx:'whirl-storm',over:1,size:1,life:1.9,hit:.3,on(q){foeLift(q,.45,.85);voltStatic(q,1.2);kaiDrops(fxBody(q),10,q.m,q.y+4);fxLater(.5,()=>{RlFig3d.knock(q.uid);fxGlow('volt',fxBody(q),1.6*q.m,.2)})}},
  glint:{fx:'cat-geode',size:.95,life:1.9,hit:.26,at0(q){treCrack(q,1.8*q.m,2)},on(q){foeLift(q,.4,.65);capGems(q,10,q.m,{floor:q.y});foeStones(q,6,q.m);fxSparks('gold',fxBody(q,.3),14,q.m,{speed:3})}},
  shrill:{fx:'cat-bell',over:1,size:.92,life:2.3,hit:.42,on(q){foeDust(q,1.1*q.m);foeStones(q,5,q.m);capNotes(fxBody(q,1.2),6,q.m);fxLater(.35,()=>{RlFig3d.knock(q.uid);capNotes(fxBody(q,1),4,q.m)})}},
  vane:{fx:'cat-sword',over:1,size:.95,life:2,hit:.4,on(q){treCrack(q,1.7*q.m,1.8);fxSparks('gold',{x:q.x,y:q.y-.1*q.m},22,q.m,{speed:3.2,life:.8});foeShed({x:q.x,y:q.y-1.3*q.m},9,q.m,['#efe3c8','#fff6e0','#d9c79a'])}},
  drip:{fx:'cat-maw',over:1,size:1,life:2.1,hit:.86,at0(q){gooPuddle(q,1.15*q.m,CAP_INK,2.1)},on(q){capAll(q,10,CAP_INK);inkStick(q,CAP_INK,{delay:.1,life:1.7})}},
  nil:{fx:'cat-post',over:1,size:.98,life:2.3,hit:1.03,on(q){nyxPuff(q.x,q.y-.8*q.m,1.1*q.m,.7);fxLater(.85,()=>capPost(fxBody(q,.8),6,q.m,{floor:q.y}))}},
  hollow:{fx:'cat-blades',size:.95,life:2,hit:.28,at0(q){treCrack(q,1.6*q.m,2)},on(q){foeLift(q,.35,.6);foeStones(q,8,q.m);nyxPuff(q.x,q.y-.4*q.m,1*q.m,.7)}},
  longtooth:{fx:'cat-tusks',size:1,life:1.9,hit:.7,at0(q){capSnow(q,q.m,6);foeStones(q,4,q.m)},on(q){arloShards(fxBody(q),12,q.m,.15);capSnow(q,q.m,6)}},
  sleet:{fx:'cat-ice',over:1,size:.88,life:1.9,hit:1.1,at0(q){capSnow(q,q.m,5)},on(q){arloShards(fxBody(q),18,q.m,.17);capSnow(q,q.m,8)}},
  howler:{fx:'whirl-frost',over:1,size:1,life:1.9,hit:.3,on(q){foeLift(q,.45,.85);arloShards(fxBody(q),12,q.m,.14);capSnow(q,q.m,6)}},
  overdue:{hit:.4,go(q){capTomes(q,9,q.m,{gap:.075,big:.8,onHit:i=>{if(i%3===0)rlbShake(false)}});papFlutter({x:q.x,y:q.y-1.6*q.m},5,q.m,{floor:q.y})},on(q){treCrack(q,1.5*q.m,1.6)}},
  bookworm:{fx:'cat-tome',over:1,size:1,life:2.2,hit:1.12,on(q){papFlutter({x:q.x,y:q.y-1.1*q.m},9,q.m,{out:1.8,up:1.8,floor:q.y})}},
  sentinel:{fx:'cat-gate',over:1,size:.95,life:2.3,hit:.4,on(q){foeDust(q,1*q.m);foeStones(q,7,q.m);fxSparks('gold',q,10,q.m);fxLater(.6,()=>{RlFig3d.knock(q.uid);fxSparks('gold',fxBody(q,.75),14,q.m,{speed:2.6})})}}};
async function capCata(u,e){const T=foeAims(e),a=fxSpot(u.uid),S=CAP_CATA[u.art.slice(4)],lead=u.capBeat||.9;if(!T.length||!a)return false;RlFig3d.move(u.uid,2,lead);await rlbDelay(lead*1000);treCrack(a,1.5*a.m,1.6);rlbShake(false);
  T.forEach((q,i)=>fxLater(i*.09,()=>{if(S.at0)S.at0(q,i);if(S.go)S.go(q,i);else{const o={life:S.life,d:i%2?-1:1},m=S.size*q.m;if(S.over)fx3(S.fx,{x:q.x,y:q.y+.04*q.m},m,o);else{fx3(S.fx,q,m,{...o,floor:true});fx3(S.fx+'-f',q,m,o)}}
    fxLater(S.hit,()=>{RlFig3d.knock(q.uid);S.on(q,i);if(!i)rlbShake(true)})}));
  await rlbDelay((S.hit+.045*(T.length-1))*1000);return true}

const CAP_FX={puddle:[capFlop,capBucket],mossback:[capSwing,capSpores],briar:[capMace,capHide],cinderpaw:[capClaws,capForge],slagtooth:[capHook,capStoke],scorchwing:[capDive,capFurnace],
  pinchworth:[capAnchor,capBatten],tangle:[capNetCast,capRising],ness:[capTail,capStorm],glint:[capQuarry,capBedrock],shrill:[capStaccato,capCrescendo],vane:[capBlade,capHalo],
  drip:[capGlob,capSpill],nil:[capNotice,capDead],hollow:[capOath,capGrave],longtooth:[capTusk,capWhite],sleet:[capClap,capShell],howler:[capRam,capBlizzard],
  overdue:[capStamp,capClosed],bookworm:[capPages,capRead],sentinel:[capKey,capLock]};
for(const k in CAP_FX)RL_ARENA['m:cap_'+k]=[...CAP_FX[k],capCata];
// the pictures they need besides those of their kind and element
for(const k in CAP_CATA){const f=CAP_CATA[k];FX3_FOR['m:cap_'+k]=[...(f.fx?f.over?[f.fx]:[f.fx,f.fx+'-f']:[]),...({puddle:['goo-glob','goo-pool','goo-cling','goo-burst'],mossback:['spore'],briar:['thorn'],cinderpaw:['heatwave','rip-fire','flame'],slagtooth:['goo-glob-lava','goo-pool-lava','goo-burst-lava','flame'],
  scorchwing:['meteor','blast-soot','blast-fire','flame'],pinchworth:['dome','bead','crown'],tangle:['net','net-wrap','kelp','bead'],ness:['wave','wave-volt'],glint:['shard','crystal','crystal2'],shrill:['note','note-two','stave'],vane:['halo-gold','wave-gold','lightfall'],
  drip:['goo-glob-ink','goo-pool-ink','goo-cling-ink','goo-burst-ink','goo-hood'],nil:['letter','puff','slash'],hollow:['hand','puff','slash','wave-dusk'],longtooth:['slash-ice','rip-ice','blast-frost'],sleet:['shell','blast-frost'],howler:['blast-frost','wave-frost'],
  overdue:['stamp','page','tome','tome-up'],bookworm:['page','tome'],sentinel:['door']}[k]||[])]}
