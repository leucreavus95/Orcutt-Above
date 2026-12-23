/* ================================================================
   ORCUTT ABOVE · THE REALM · the land bosses' own Cataclysms
   Each land's boss has a Cataclysm nobody else has (BOSS_CATA, by his name). Camp captains, elites and Trial Wardens
   keep the one of their element (foeCata in realm-foefx.js, which also starts these).
   A move gets (u, T, g): the boss, where everyone he hits stands (fxSpot) and the whole team as one group (bossGroup).
   It starts when his own body move lands, and resolves when the blow does: the damage numbers follow at once.
   ================================================================ */

// the team as one group: its middle, its edges and how big one metre is there
const bossGroup=T=>{const X=T.map(q=>q.x),Y=T.map(q=>q.y),m=T.reduce((s,q)=>s+q.m,0)/T.length,x0=Math.min(...X),x1=Math.max(...X);return{x:(x0+x1)/2,y:Y.reduce((s,y)=>s+y,0)/Y.length,x0,x1,m,half:(x1-x0)/2}};
// waits on the clock the pictures move by, so on a slow computer the blow still lands with what is seen (never more than 2.5 times as long)
const bossWait=ms=>Promise.race([new Promise(r=>fxLater(ms/1000,r)),rlbDelay(ms*2.5)]);
// things of the 3D arena (realm-props3d.js). The team's place on its floor: the middle, the edges, and the height of a champion's square
const bossHas=n=>!!(window.RlProp3&&RlProp3.has(n));
const bossFloor=T=>{const P=T.map(q=>BH_AZ[q.uid]).filter(Boolean),X=P.map(p=>p.x),x0=Math.min(...X),x1=Math.max(...X);return{x:(x0+x1)/2,z:P.reduce((s,p)=>s+p.z,0)/P.length,x0,x1,y:BH.floor,h:BH.man}};
const bossBody=q=>{const el=document.getElementById('rlu-'+q.uid);return el&&el.querySelector('.rlb-spr')};

/* ---------- Thornback the Elder: vines tunnel to the team and burst up around everyone ---------- */
// loops of vine that break out of the floor one after the other on the way from him to one of them
function vineRun(A,B,y,go,wob){const n=Math.max(3,Math.round(Math.hypot(B.x-A.x,B.z-A.z)/2.1)),dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,turn=Math.atan2(-dz,dx);
  for(let i=0;i<n;i++){const z=(i+.65)/n*.93,s=Math.sin(z*3.14)*wob,x=A.x+dx*z-dz/l*s,Z=A.z+dz*z+dx/l*s,t0=go*z-.06,k=vR(2.1,2.7),r=turn+vR(-.4,.4)-.5*Math.cos(z*3.14)*wob/l*3;if(!bossHas('vinearch'))return;const o=RlProp3.add('vinearch');
    fxAdd(1.75,0,(c,_,dt,t)=>{const u=fxBack(Math.max(0,Math.min(1,(t-t0)/.16)))*(1-foeSs(1.25,1.7,t));RlProp3.set(o,[x,y-(1-u)*k*.55+.05*Math.sin(t*13+i),Z],[0,r,0],[k,k*(.5+.5*Math.max(.01,u)),k],u>.01?1:0)},()=>RlProp3.drop(o))}}
// the vines round one of them: they shoot up leaning outward, then close over him like a fist, squeeze, and sink away
function vineCage(p,y,n,h,wide){for(let i=0;i<n;i++){if(!bossHas('thornvine'))return;const o=RlProp3.add('thornvine'),a=i/n*6.283+vR(.1,.5),r=vR(1.35,1.6)*wide,k=h*vR(.88,1.12),w=h*vR(.95,1.15)*wide,t0=vR(0,.09),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,face=Math.atan2(-Math.cos(a),-Math.sin(a)),tw=vR(-.35,.35);
  fxAdd(1.75,0,(c,_,dt,t)=>{const u=fxBack(Math.max(0,Math.min(1,(t-t0)/.2))),shut=foeSs(.17+t0,.36+t0,t),down=foeSs(1.2+t0,1.65,t),q=Math.max(0,Math.sin((t-.4)*16))*Math.max(0,1-Math.abs(t-.7)/.35)*.07;
    RlProp3.set(o,[x,y-(1-u)*k-down*k*1.05,z],[-.42+.56*shut+q-.2*down,face+tw*(1-shut)+down*.5,.03*Math.sin(t*7+i)],[w,k,w],u>.01&&down<.99?1:0)},()=>RlProp3.drop(o))}}
async function bossRoots(u,T,g){const a=fxSpot(u.uid),m=g.m,go=.62,G=bossFloor(T),A=BH_AZ[u.uid],close=Math.max(.6,Math.min(1,T.length>1?(G.x1-G.x0)/(T.length-1)/3.7:1));rlbShake(false);treCrack(a,1.7*a.m,2);
  T.forEach((q,i)=>{const P=BH_AZ[q.uid],wob=(i%2?1:-1)*1.1;if(!A||!P)return;vineRun(A,P,G.y,go,wob);let last=0;
    // the earth they throw up on the way
    fxAdd(go,0,(c,z,dt,t)=>{if(t-last<.05)return;last=t;const s=Math.sin(z*3.14)*wob,dx=P.x-A.x,dz=P.z-A.z,l=Math.hypot(dx,dz)||1,o=bhSee(A.x+dx*z-dz/l*s,A.z+dz*z+dx/l*s),p={x:o.x,y:o.y};foeDust(p,.5*m,{life:.45});foeStones(p,2,m,{size:[.05,.11],up:[.8,1.8],out:[.3,.9]})},null,true)});
  await bossWait(go*1000);rlbShake(true);
  T.forEach(q=>{const P=BH_AZ[q.uid];treCrack(q,1.6*m,2);foeDust(q,1.1*m);foeStones(q,8,m);if(P)vineCage(P,G.y,close<.9?5:7,4.3,close);treLeaves({x:q.x,y:q.y-.4*m},9,m,1.2);foeLift(q,.3,.72);fxLater(.34,()=>{rlbShake(false);treLeaves({x:q.x,y:q.y-.7*m},6,m,.8)})});
  await bossWait(330)}

/* ---------- The Pyre Colossus: burning boulders fall from the sky ---------- */
async function bossMeteors(u,T,g){const m=g.m,fall=.55,step=.13,top=-1.2*m,Q=T.map((q,i)=>({x:q.x,y:q.y,t:i*step,s:1.15,q}));
  // smaller ones come down between and beside them
  for(let i=0;i<6;i++)Q.push({x:g.x+vR(-1,1)*(g.half+.8*m),y:g.y+vR(-.5,.8)*m*FX_FLAT*2,t:vR(0,.7),s:vR(.32,.5)});
  for(const b of Q){const size=b.s*m,sx=b.x+(b.y-top)*.38,im=fxTint(rlRand(CRAG_ROCK),'#7a3a22')||rlRand(CRAG_ROCK),r=vR(0,6),k=fxTone('#ff7a1c',.55),hot=fxTone('#ffc04a',.8);
    // its shadow, then the boulder with fire streaming off it
    fxAdd(fall,b.t,(c,z)=>{c.globalAlpha=.5*z;c.fillStyle='#1c0a04';c.beginPath();c.ellipse(b.x,b.y,size*(.25+.35*z),size*(.25+.35*z)*FX_FLAT,0,0,6.283);c.fill()},null,true);
    fxAdd(fall,b.t,(c,z,dt)=>{const e=z*z*.45+z*.55,x=sx+(b.x-sx)*e,y=top+(b.y-.3*size-top)*e,dx=(sx-b.x)/(b.y-top);c.globalCompositeOperation='lighter';for(let i=9;i>0;i--){const f=i*.17*size;fxPic(c,FX_DOT[i>4?k:hot],x+f*dx+vR(-.05,.05)*size,y-f,size*(1.5-.1*i),{a:.75-.06*i})}c.globalCompositeOperation='source-over';fxPic(c,im,x,y,size,{r:r+z*7});c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],x,y+.12*size,size*1.05,{a:.55});if(Math.random()<dt*30)renEmbers({x,y},1,m,.6)},()=>{
      const p={x:b.x,y:b.y-.25*size};if(!b.q){renBurst(p,size*.95,false);foeStones(b,3,m,{size:[.05,.1]});return}
      fxGlow('fire',p,2.7*m,.3);renBurst(p,1.2*m,true);foeStones(b,10,m);foeDust(b,1.1*m);fxRing(b,1.9,.5,'#ff8a3a',m);rlbShake(true);RlFig3d.knock(b.q.uid);
      // the hole it leaves: split black floor with fire in it
      fxFlat('crag-crack',b,1.1*m,1.9*m,{life:1.9,grow:.1,fade:.6,r:vR(0,6)});fxAdd(1.7,0,(c,z,dt,t)=>{c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k],b.x,b.y,1.5*m*(1+.05*Math.sin(t*14)),{flat:FX_FLAT,a:.9*(1-z)})},null,true);
      for(let t=0;t<.7;t+=.08)fxLater(t,()=>renFlame({x:b.x+vR(-.35,.35)*m,y:b.y+vR(-.1,.14)*m},vR(.5,.95)*m*(1-t*.6),vR(.35,.55),.7*m,0,false))})}
  await bossWait((fall+step*(T.length-1)*.5+.05)*1000)}

/* ---------- The Leviathan: a whirlpool opens under everyone, pulls them round, and spouts ---------- */
async function bossMaelstrom(u,T,g){const m=g.m,R=g.half+1.15*m,F=Math.min(FX_FLAT,1.5*m/R),spin=1.25,life=2.1,H=t=>foeSs(0,.4,t)*(1-foeSs(life-.4,life,t));let rot=0;
  const A=Array.from({length:7},(_,i)=>({a:i/7*6.283,w:vR(.035,.07),l:vR(1.7,2.6),c:i%3?'#bff3ff':'#ffffff'}));
  fxAdd(life,0,(c,_,dt,t)=>{const h=H(t),r=R*h;if(r<2)return;rot+=dt*(3+5*Math.min(1,t/spin));c.translate(g.x,g.y);c.scale(1,F);
    const s=c.createRadialGradient(0,0,r*.04,0,0,r);s.addColorStop(0,'#021a30');s.addColorStop(.3,'#06436f');s.addColorStop(.7,'#0f7cae');s.addColorStop(.93,'#39b9dc');s.addColorStop(1,'rgba(150,235,250,0)');c.fillStyle=s;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();
    c.lineCap='round';for(const b of A)for(const[dw,col,al]of[[2.2,'#2aa3cf',.5],[1,b.c,.85]]){c.globalAlpha=al;c.strokeStyle=col;for(let i=0;i<34;i++){const z=i/34,q=r*(.95-.83*z),q2=r*(.95-.83*(z+.03));c.lineWidth=Math.max(1,b.w*dw*R*(1-z*.75));c.beginPath();c.moveTo(Math.cos(b.a+rot+z*b.l*1.6)*q,Math.sin(b.a+rot+z*b.l*1.6)*q);c.lineTo(Math.cos(b.a+rot+(z+.03)*b.l*1.6)*q2,Math.sin(b.a+rot+(z+.03)*b.l*1.6)*q2);c.stroke()}}},null,true);
  // foam and drops that run round the rim, the near ones in front of everyone's feet
  const D=Array.from({length:34},()=>({a:vR(0,6.283),r:vR(.82,1.02),s:vR(.05,.13),v:vR(3.4,4.6)}));for(const back of[true,false])fxAdd(life,0,(c,_,dt,t)=>{const h=H(t);for(const d of D){const a=d.a+d.v*t,z=Math.sin(a);if(z<0!==back)continue;const x=g.x+Math.cos(a)*R*h*d.r,y=g.y+z*R*h*d.r*F-Math.abs(Math.sin(a*3+d.v))*.12*m;gooDrop(c,x,y,d.s*m*h,1.25,.85,['#8fe0f4','#ffffff','#2a93bd'])}},null,back);
  // the team is dragged round a small circle and pulled inward
  T.forEach(q=>{const n=bossBody(q);if(!n)return;const pull=(g.x-q.x)*.14,K=[];for(let i=0;i<=16;i++){const z=i/16,w=z*7.2,e=Math.sin(z*3.14);K.push({translate:`${(pull*e+Math.sin(w)*.16*m*e).toFixed(1)}px ${((1-Math.cos(w))*.05*m*e+.09*m*e).toFixed(1)}px`,rotate:`${(Math.sin(w)*7*e).toFixed(1)}deg`})}n.animate(K,{duration:(spin-.1)*1000/vSp()})});
  for(let t=.25;t<spin;t+=.25)fxLater(t,()=>rlbShake(false));
  await bossWait(spin*1000);rlbShake(true);T.forEach((q,i)=>fxLater(i*.03,()=>{const k=q.m;kaiSplash(q,1.9,k,12);foeLift(q,.6,.75);
    // the spout: a column of water with foam on top
    for(const back of[true,false])fxAdd(.8,0,(c,z)=>{const h=2.3*k*(z<.35?fxEase(z/.35):1-Math.pow((z-.35)/.65,2)),w=.42*k*(1-.35*z);if(h<2)return;const s=c.createLinearGradient(q.x-w,0,q.x+w,0);s.addColorStop(0,'#1379aa');s.addColorStop(.35,'#7fdcf0');s.addColorStop(.6,'#2aa3cf');s.addColorStop(1,'#0b5f8f');c.globalAlpha=(back?.95:.38)*(1-z*z);c.fillStyle=s;c.beginPath();for(let i=0;i<=10;i++){const y=i/10;c.lineTo(q.x-w*(1+.25*(1-y)*(1-y)+.1*Math.sin(y*9+z*30)),q.y-y*h)}for(let i=10;i>=0;i--){const y=i/10;c.lineTo(q.x+w*(1+.25*(1-y)*(1-y)+.1*Math.sin(y*8-z*28)),q.y-y*h)}c.fill();if(!back)for(let i=0;i<6;i++)gooDrop(c,q.x+(i-2.5)*.17*k,q.y-h-Math.abs(Math.sin(i*2+z*12))*.13*k,.3*k,1,1,['#d8f7ff','#ffffff','#6fc7e2'])},null,back)}));
  await bossWait(150)}

/* ---------- The Gilded Arbiter: the verdict. The dark gathers, a giant scythe stands up in it, and one swing goes through everyone ---------- */
// the light goes out for a while: over the arena behind the fighters, and a little over everything
function bossGloom(dur,most=.85){const cam=document.getElementById('rlb-cam'),bg=cam&&cam.querySelector('.rlb-bg');if(!bg)return;const n=document.createElement('div');n.className='rlb-night';fxFloor();bg.after(n);setTimeout(()=>n.remove(),(dur+1.2)*1000/vSp());
  fxAdd(dur+.6,0,(c,_,dt,t)=>{const k=foeSs(0,.4,t)*(1-foeSs(dur,dur+.55,t));n.style.opacity=k*most;c.globalAlpha=k*.3;c.fillStyle='#05040a';c.fillRect(0,0,VFX.W,VFX.H)},()=>n.remove())}
const COLD='#bcd8ff',bossSmoke=(p,s,o)=>foePuff(p,s,{col:'#120d1c',pale:.05,add:false,a:.85,life:vR(.6,1.1),...o});
// where the scythe is at t: its grip, its angle (0 upright, 1.57 lying to the left, 3.14 head down) and its size
function bossScythe(G,wait,end){const span=G.x1-G.x0,z0=G.z-4.2,side=span/2+1.2;return t=>{const s=t<wait?0:Math.min(1,(t-wait)/(end-wait)),up=fxEase(Math.min(1,t/.42)),cock=foeSs(.2,wait,t)*(1-foeSs(wait,wait+.09,t)),e=Math.pow(s,1.35),r=-.38*cock+5.4*e,k=1.2+.45*Math.min(1,e*2.6),
    low=foeSs(1.2,2.1,r),cross=Math.max(-1,Math.min(1,(r-3.14)/1.05));return{r,k,at:[G.x+low*side*cross*.62-.6*cock,G.y+5.6+1.5*Math.min(1,e*2.6)-(1-up)*5.5,z0+(G.z+1.1-z0)*foeSs(.3,2,r)],turn:.3*(1-low)+.12,a:Math.min(1,t/.3)}}}
async function bossVerdict(u,T,g){const m=g.m,G=bossFloor(T),wait=.8,end=1.38,A=fxSpot(u.uid),S=[...T].sort((a,b)=>a.x-b.x),way=bossScythe(G,wait,end);bossGloom(1.75);
  // when its head is over a place on the floor
  const when=x=>{let t=wait+.2;for(;t<end;t+=.01){const w=way(t);if(w.r>2&&w.at[0]-Math.sin(w.r)*3.4*w.k>=x)break}return t-wait};
  // black smoke wells up where it rises, and creeps over the floor to the team
  const o0=bhSee(G.x,G.z-4.2);for(let i=0;i<26;i++)fxLater(vR(0,.7),()=>bossSmoke({x:o0.x+vR(-1.5,1.5)*m,y:o0.y-vR(-.1,.5)*m},vR(.7,1.35)*m,{vx:vR(-.5,.5)*m,vy:-vR(.2,1)*m}));
  for(let i=0;i<22;i++)fxLater(.15+vR(0,.7),()=>bossSmoke({x:g.x+vR(-1,1)*(g.half+.8*m),y:g.y+vR(-.1,.25)*m},vR(.6,1.1)*m,{vx:vR(-.7,.7)*m,vy:-vR(0,.25)*m,a:.6}));
  if(A)fxLater(.1,()=>fxGlow(fxTone(COLD,.7),{x:A.x,y:A.y-.9*A.m},1.7*A.m,.7));
  // the scythe, and what the eye still sees of it a moment later
  if(bossHas('scythe'))for(const[late,al]of[[0,1],[.018,.34],[.036,.24],[.054,.16],[.072,.1]]){if(!bossHas('scythe'))break;const o=RlProp3.add('scythe');if(late)o.traverse(q=>{q.castShadow=false});
    fxAdd(end+.3,0,(c,_,dt,t)=>{const w=way(Math.max(0,t-late)),off=late&&t<wait?0:1-foeSs(end-.06,end+.26,t);RlProp3.set(o,w.at,[0,w.turn,w.r],w.k,al*w.a*off)},()=>RlProp3.drop(o))}
  // a cold gleam runs along the edge before it falls
  await bossWait(wait*1000);rlbShake(false);
  // it goes through them from left to right
  S.forEach(q=>fxLater(BH_AZ[q.uid]?when(BH_AZ[q.uid].x):.45,()=>{const k=q.m,p={x:q.x,y:q.y-.65*k};RlFig3d.knock(q.uid);rlbShake(true);fxGlow(fxTone(COLD,.8),p,2.1*k,.28);foeClaws(p,2*k,{n:1,turn:-.12,col:COLD,life:.5});fxSparks(fxTone(COLD,.8),p,16,k,{speed:4.5,life:.6,size:.08,g:2});treCrack(q,1.5*k,1.6);
    for(let j=0;j<8;j++)bossSmoke({x:q.x+vR(-.35,.35)*k,y:q.y-vR(0,1.1)*k},vR(.6,1.1)*k,{vx:vR(.1,1.6)*k,vy:-vR(.3,1.3)*k})}));
  await bossWait((when(G.x1)+.08)*1000)}

/* ---------- The Eraser Wraith: a huge eraser rubs the team out ---------- */
function bossEraser(c,x,y,r,m){c.save();c.translate(x,y);c.rotate(r);const L=1.15*m,h=.62*m,k=.3*m,face=(P,col)=>{c.fillStyle=col;c.beginPath();P.forEach(p=>c.lineTo(...p));c.closePath();c.fill();c.lineWidth=.04*m;c.lineJoin='round';c.strokeStyle='#1d0f33';c.stroke()};
  // a slab seen from a little above: its top, its long side, its worn end; a paper sleeve in the middle
  const top=(a,b,col)=>face([[a+k,-h/2-k*.8],[b+k,-h/2-k*.8],[b,-h/2],[a,-h/2]],col),side=(a,b,col)=>face([[a,-h/2],[b,-h/2],[b,h/2],[a,h/2]],col);
  top(-L,L,'#ffc2dc');side(-L,L,'#f58fb8');face([[L,-h/2],[L+k,-h/2-k*.8],[L+k,h/2-k*.8],[L,h/2]],'#c95f8f');top(-.42*L,L,'#7d5cd0');side(-.42*L,L,'#4b2d9a');face([[L,-h/2],[L+k,-h/2-k*.8],[L+k,h/2-k*.8],[L,h/2]],'#3a2178');
  c.fillStyle='#d9c8ff';c.fillRect(-.3*L,-h*.17,1.2*L,h*.1);c.fillRect(-.3*L,h*.08,1.2*L,h*.1);c.restore()}
function bossEraser3(T,come,go){const G=bossFloor(T),o=RlProp3.add('eraser'),k=3.1,a=G.x0-4.2,b=G.x1+4.2,n=T.length+1;
  fxAdd(come+go+.35,0,(c,_,dt,t)=>{const z=Math.max(0,Math.min(1,(t-come)/go)),w=z*6.283*n,i=fxEase(Math.min(1,t/come)),e=foeSs(come+go,come+go+.35,t);
    RlProp3.set(o,[a+(b-a)*z+Math.sin(w)*.7-(1-i)*3+e*4,G.y+3.1+Math.cos(w)*.95+(1-i)*6+e*4,G.z+1.7],[.12*Math.sin(w*.5),-.42+.1*Math.sin(w),.5+.1*Math.cos(w)],k,Math.min(1,t/.12)*(1-e))},()=>RlProp3.drop(o))}
async function bossErase(u,T,g){const real=bossHas('eraser'),m=g.m*1.15,x0=g.x0-1.3*m,x1=g.x1+1.3*m,go=1.15,come=.25,S=[...T].sort((a,b)=>a.x-b.x);
  // it rubs to and fro while it moves across
  const at=t=>{const z=Math.max(0,Math.min(1,(t-come)/go)),x=x0+(x1-x0)*z,w=z*6.283*(S.length+1);return{x:x+Math.sin(w)*.22*m,y:g.y-.62*m+Math.cos(w*1.0)*.42*m,r:-.42+.1*Math.sin(w)}};
  const Z=[];let owed=0;
  fxAdd(come+go+1.2,0,(c,_,dt,t)=>{if(t>come&&t<come+go){const p=at(t);Z.push([p.x-.25*m,p.y+.18*m,t]);owed+=dt*30;while(owed>1){owed--;const f=vR(.05,.1)*m;let x=p.x+vR(-.6,.4)*m,y=p.y+vR(.1,.4)*m,vx=vR(-1.2,.6)*m,vy=-vR(.4,1.6)*m;const r=vR(0,6);fxAdd(.7,0,(c,z,dt)=>{vy+=6*m*dt;x+=vx*dt;y+=vy*dt;c.globalAlpha=1-z*z;c.translate(x,y);c.rotate(r+z*5);c.fillStyle=r>3?'#f58fb8':'#5a3d9c';c.beginPath();c.ellipse(0,0,f,f*.38,0,0,6.283);c.fill()})}}
    // the pale smear it leaves in the air
    if(real)return;c.lineCap=c.lineJoin='round';for(let i=1;i<Z.length;i++){const p=Z[i-1],q=Z[i],a=.3*Math.max(0,1-(t-q[2])/.9);if(a<=0)continue;c.globalAlpha=a;c.strokeStyle='#d8caf5';c.lineWidth=.5*m;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}});
  if(real)bossEraser3(T,come,go);else fxAdd(come+go+.3,0,(c,_,dt,t)=>{const p=at(t),i=foeSs(0,come,t),o=foeSs(come+go,come+go+.3,t);c.globalAlpha=Math.min(1,t/.1)*(1-o);bossEraser(c,p.x-(1-i)*.8*m+o*1.4*m,p.y-(1-i)*2*m-o*1.2*m,p.r-(1-i)*.6,m*(1+.4*(1-i)))});
  // each of them is gone once it has passed, and is drawn back when the blow lands
  const back=come+go+.12,all=back+.35;S.forEach(q=>{const n=bossBody(q),z=(q.x-x0)/(x1-x0),t0=come+go*Math.max(0,z-.13),t1=come+go*Math.min(1,z+.1);fxLater(t0,()=>rlbShake(false));fxAdd(all,0,(c,_,dt,t)=>{if(n)n.style.opacity=t<back?1-.93*Math.min(1,Math.max(0,(t-t0)/(t1-t0))):.07+.93*(t-back)/(all-back)},()=>{if(n)n.style.opacity=''})});
  await bossWait(back*1000);rlbShake(true);S.forEach(q=>{const k=q.m;for(let i=0;i<6;i++)nyxPuff(q.x+vR(-.3,.3)*k,q.y-(.1+i*.22)*k,vR(.6,.95)*k,vR(.5,.8),i*.02);nyxCut(q.x,q.y-.65*k,1.5*k);fxRing(q,1.9,.55,'#b98aff',k);RlFig3d.knock(q.uid)});await bossWait(120)}

/* ---------- Frostfang the Snowbound: a jaw of ice snaps shut on the team ---------- */
// one fang with its root at (x, y). dir: 1 hangs down, -1 stands up
function bossFang(c,x,y,w,h,dir,bend){const p=(a,b)=>[x+a*w,y+b*h*dir],tip=[x+bend*w,y+h*dir],path=()=>{c.beginPath();c.moveTo(...p(-.5,0));c.quadraticCurveTo(...p(-.42+bend*.2,.62),...tip);c.quadraticCurveTo(...p(.5+bend*.5,.55),...p(.5,0));c.closePath()};
  const s=c.createLinearGradient(x-w*.5,0,x+w*.5,0);s.addColorStop(0,'#eafaff');s.addColorStop(.42,'#9fdcf7');s.addColorStop(1,'#2f86c4');path();c.fillStyle=s;c.fill();c.lineWidth=Math.max(1,w*.07);c.lineJoin='round';c.strokeStyle='#17507f';c.stroke();
  c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(...p(-.3,.06));c.quadraticCurveTo(...p(-.27,.5),...p(bend*.8-.02,.84));c.quadraticCurveTo(...p(-.12,.45),...p(-.14,.06));c.fill()}
// two rows of ice break out of the floor, behind the team and in front of it, lean back like open jaws, snap shut over everyone and shatter
function bossJaw3(T,open,shut,hold){const G=bossFloor(T),w=1.75,n=Math.ceil((G.x1-G.x0+5.6)/w),J=[];
  for(const back of[true,false])for(let i=0;i<=n;i++){const f=i/n*2-1,arc=1-f*f;J.push({o:RlProp3.add('icefang'),back,x:G.x+f*(G.x1-G.x0+5.6)/2+vR(-.3,.3)+(back?.4*w:0),z:G.z+(back?-2.5-.9*arc:1.9+1.1*arc)+vR(-.25,.25),h:(back?vR(5,6.3):vR(2.5,3.4))*(.72+.28*arc),r:vR(2.6,3.5)*(back?1:.72),t:.05+.3*Math.abs(f)+vR(0,.12),y:vR(-.35,.35),l:vR(-.12,.12)})}
  const snap=t=>t<open?-.3-.1*foeSs(open-.25,open,t):t<shut?-.4+1.02*Math.pow((t-open)/(shut-open),2):.62-.05*Math.sin(Math.min(1,(t-shut)/.12)*3.14);
  for(const f of J)fxAdd(hold,0,(c,_,dt,t)=>{const s=fxEase(Math.max(0,Math.min(1,(t-f.t)/.24)));RlProp3.set(f.o,[f.x,G.y-.15,f.z],[snap(t)*(f.back?1:.8),(f.back?0:Math.PI)+f.y,f.l],[f.r*(.6+.4*s),f.h*s+.01,f.r*(.6+.4*s)],s>0?1:0)},()=>{
    // it breaks: its own pieces fly up, tumble and drop
    RlProp3.drop(f.o);if(!bossHas('icefang'))return;for(let k=0;k<2;k++){const o=RlProp3.add('icefang'),q=vR(.9,1.7)*(f.back?1:.75),up=vR(3,8),vx=vR(-4,4),vz=(f.back?1:-1)*vR(-1,3),r=[vR(0,6),vR(0,6),vR(0,6)],v=[vR(-7,7),vR(-4,4),vR(-7,7)],y0=G.y+f.h*vR(.2,.75);
      fxAdd(vR(.7,1),0,(c,z,dt,t)=>{const y=Math.max(G.y+.1,y0+up*t-13*t*t);RlProp3.set(o,[f.x+vx*t,y,f.z+vz*t],r.map((a,i)=>a+v[i]*t),[q*1.5,q*1.3,q*1.5].map(s=>s*(1-foeSs(.7,1,z))+.001))},()=>RlProp3.drop(o))}})}
async function bossJaw(u,T,g){const real=bossHas('icefang'),m=g.m,R=g.half+.95*m,n=Math.max(5,Math.round(2*R/(.52*m))),w=2*R/n,open=.7,shut=.84,hold=1.2,end=1.6,J=Array.from({length:n+1},(_,i)=>({z:i/n*2-1,h:vR(.88,1.12),b:vR(-.18,.18)}));
  // cold air rolls in, and frost spreads over the floor
  fxAdd(end+.5,0,(c,_,dt,t)=>{fxPic(c,FX_DOT[fxTone('#bfe6ff',.6)],g.x,g.y,2.6*R*foeSs(0,.5,t),{flat:Math.min(FX_FLAT,1.5*m/R),a:.75*(1-foeSs(end,end+.5,t))})},null,true);
  for(let i=0;i<14;i++)foePuff({x:g.x+vR(-1,1)*R,y:g.y-vR(0,.9)*m},vR(.6,1.1)*m,{vx:vR(-.6,.6)*m,life:vR(.7,1.1),col:'#cfeeff',pale:.6,add:false,a:.4});
  // gap: 1 wide open, 0 shut
  const gap=t=>t<open?1.0+.12*foeSs(open-.25,open,t):t<shut?1.12*(1-Math.pow((t-open)/(shut-open),2)):0,show=t=>foeSs(0,.4,t);
  const row=(c,t,up)=>{const o=t>hold?1-foeSs(hold,end,t):1,s=show(t),G=gap(t);c.globalAlpha=o;for(const f of J){if(up&&f.z>.99)continue;const arc=1-f.z*f.z,x=g.x+f.z*R*.98;
    // the lower row bends toward the viewer in the middle, like a jaw seen from above
    if(up)bossFang(c,x+w*.25,g.y-(1.62+.22*arc)*m-G*1.25*m,w*.98,1.12*m*f.h*s,1,f.b);else bossFang(c,x,g.y+(.12+.3*arc)*m+G*.12*m,w*.98,(.95-.42*G)*m*f.h*s,-1,f.b)}
    // the ice the teeth sit in
    const y=z=>up?g.y-(1.62+.22*(1-z*z))*m-G*1.25*m:g.y+(.12+.3*(1-z*z))*m+G*.12*m,k=up?-1:1,th=(up?.38:.26)*m*s;c.beginPath();for(let i=0;i<=20;i++){const z=i/10-1;c.lineTo(g.x+z*R*1.05,y(z)-k*.04*m)}for(let i=20;i>=0;i--){const z=i/10-1;c.lineTo(g.x+z*R*1.05,y(z)+k*(th*(.55+.45*(1-z*z))+.03*m*Math.sin(i*2.3)))}c.closePath();c.fillStyle='#d9f3ff';c.fill();c.lineWidth=.04*m;c.strokeStyle='#17507f';c.stroke()};
  if(real)bossJaw3(T,open,shut,hold);else fxAdd(end,0,(c,_,dt,t)=>{row(c,t,true);c.globalAlpha=1;row(c,t,false)});
  await bossWait(shut*1000);rlbShake(true);const bits=(k,s)=>real?0:T.forEach(q=>{for(let i=0;i<k;i++){const a=vR(0,6.283),v=vR(.8,2.4)*m;let x=q.x+vR(-.4,.4)*m,y=q.y-vR(.3,1)*m,vx=Math.cos(a)*v,vy=-vR(.6,2.6)*m;const f=vR(.08,.2)*m*s,r=vR(0,6);fxAdd(vR(.6,.95),0,(c,z,dt)=>{vy+=8*m*dt;x+=vx*dt;y+=vy*dt;if(y>q.y+.2*m){y=q.y+.2*m;vx*=.8;vy=0}c.globalAlpha=1-z*z;c.translate(x,y);c.rotate(r+z*4);c.fillStyle='#a8e0f8';c.strokeStyle='#2f86c4';c.lineWidth=1;c.beginPath();c.moveTo(0,-f);c.lineTo(f*.5,0);c.lineTo(0,f*.8);c.lineTo(-f*.45,.1*f);c.closePath();c.fill();c.stroke()})}});
  bits(6,.8);T.forEach(q=>RlFig3d.knock(q.uid));fxRing(g,R/m,.5,'#cfeeff',m);fxLater(hold-shut,()=>{bits(9,1.15);rlbShake(false);for(let i=0;i<8;i++)foePuff({x:g.x+vR(-1,1)*R,y:g.y-vR(0,1.2)*m},vR(.7,1.2)*m,{life:.6,col:'#e6f8ff',pale:.7,add:false,a:.55})});await bossWait(120)}

/* ---------- The Blank: an enormous written page drops over everyone, its words fade, and it rips ---------- */
async function bossPage(u,T,g){const m=g.m,G=bossFloor(T),land=.72,rip=1.45,end=2.35,W=g.x1-g.x0+1.9*m,foot=g.y+.32*m,A=T.map(q=>BH_AZ[q.uid]).filter(Boolean);
  papFlutter({x:g.x,y:g.y-2.4*m},14,m,{out:3,up:.6,floor:foot});
  // the sheet is a real one, in the arena (realm-props3d.js)
  const S=window.RlProp3&&RlProp3.sheet&&A.length?RlProp3.sheet({x0:G.x0-2.9,x1:G.x1+2.9,y:G.y,z:G.z,people:A.map(p=>({x:p.x,z:p.z,r:2.15,h:G.h*1.3})),high:9.5}):null,N=T.map(bossBody).filter(Boolean);let torn=false;
  if(S)fxAdd(end,0,(c,_,dt,t)=>{if(t>=rip&&!torn){torn=true;S.rip()}S.move(dt,1-foeSs(land+.05,rip-.12,t),1-foeSs(rip+.45,end-.03,t),3.2*foeSs(.36,.46,t)*(1-foeSs(rip+.05,rip+.3,t)));
    // once it lies on the floor all round them, nobody is to be seen until it rips
    const see=t<rip?1-foeSs(land-.04,land+.06,t):foeSs(rip+.02,rip+.12,t);for(const n of N)n.style.opacity=see>.99?'':see},()=>{RlProp3.drop(S.o);for(const n of N)n.style.opacity=''});
  await bossWait(land*1000);rlbShake(false);for(const s of[-1,1])foeDust({x:g.x+s*W*.45,y:foot},.9*m);await bossWait((rip-land)*1000);rlbShake(true);papFlutter({x:g.x,y:g.y-.8*m},16,m,{out:2.6,up:2.2,floor:foot});
  T.forEach((q,i)=>{const k=q.m;nyxCut(q.x,q.y-.65*k,1.5*k,{flip:i%2>0});papFlutter({x:q.x,y:q.y-.8*k},4,k,{floor:foot});RlFig3d.knock(q.uid)});await bossWait(140)}

const BOSS_CATA={'Thornback the Elder':bossRoots,'The Pyre Colossus':bossMeteors,'The Leviathan':bossMaelstrom,'The Gilded Arbiter':bossVerdict,'The Eraser Wraith':bossErase,'Frostfang the Snowbound':bossJaw,'The Blank':bossPage};
