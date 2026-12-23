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

/* ---------- Thornback the Elder: roots tunnel to the team and burst up under everyone ---------- */
const BARK=['#6b4524','#9a6d3a','#2a1808'];
// a root of k (0..1) of its length: from (x, y), leaning out by `lean` and curling back in toward `turn`
function bossRoot(c,x,y,len,w,lean,turn,k){if(k<=.03)return;const N=16,P=[];let a=-1.571+lean,px=x,py=y;for(let i=0;i<=N;i++){P.push([px,py,a]);a-=turn*(i/N)*.3;px+=Math.cos(a)*len*k/N;py+=Math.sin(a)*len*k/N}
  const W=i=>w*.5*Math.pow(1-i/N,.75)*Math.min(1,.45+k),side=(s,g)=>P.map(([X,Y,A],i)=>[X-Math.sin(A)*W(i)*s*g,Y+Math.cos(A)*W(i)*s*g]);
  const body=(g,col)=>{c.fillStyle=col;c.beginPath();for(const p of side(1,g))c.lineTo(...p);for(const p of side(-1,g).reverse())c.lineTo(...p);c.fill()};
  // thorns, on both sides in turn
  c.fillStyle=BARK[2];for(let i=3;i<N-1;i+=2){const s=i%4===1?1:-1,[X,Y,A]=P[i],r=W(i),L=w*.55*(1-i/N*.5);c.beginPath();c.moveTo(X-Math.sin(A)*r*s*.7-Math.cos(A)*r*.6,Y+Math.cos(A)*r*s*.7-Math.sin(A)*r*.6);c.lineTo(X-Math.sin(A)*(r+L)*s+Math.cos(A)*L*.4,Y+Math.cos(A)*(r+L)*s+Math.sin(A)*L*.4);c.lineTo(X-Math.sin(A)*r*s*.7+Math.cos(A)*r*.6,Y+Math.cos(A)*r*s*.7+Math.sin(A)*r*.6);c.fill()}
  body(1.25,BARK[2]);body(1,BARK[0]);c.strokeStyle=BARK[1];c.lineCap='round';c.lineWidth=w*.13;c.beginPath();side(-1,.35).slice(0,N-3).forEach(p=>c.lineTo(...p));c.stroke()}
async function bossRoots(u,T,g){const a=fxSpot(u.uid),m=g.m,go=.62;rlbShake(false);treCrack(a,1.7*a.m,2);
  T.forEach((q,i)=>{const s={x:a.x+(q.x-a.x)*.12,y:a.y+.2*a.m},bow=(i%2?1:-1)*.35*m,at=z=>({x:s.x+(q.x-s.x)*z+Math.sin(z*3.14)*bow+Math.sin(z*19+i)*.05*m,y:s.y+(q.y-s.y)*z});let last=0;
    // the split floor behind the root's nose, and the earth it throws up
    fxAdd(2.3,0,(c,_,dt,t)=>{const U=Math.min(1,t/go);c.globalAlpha=Math.min(1,(2.3-t)*2);c.lineCap=c.lineJoin='round';for(const[w,col]of[[.17,'#2a1c10'],[.085,BARK[0]]]){c.strokeStyle=col;let p=at(0);for(let z=.025;z<=U;z+=.025){const n=at(z);c.lineWidth=w*m*(.75+.45*Math.abs(Math.sin(z*23+i)));c.beginPath();c.moveTo(p.x,p.y);c.lineTo(n.x,n.y);c.stroke();p=n}}
      if(U<1&&t-last>.05){last=t;const p=at(U);foeDust(p,.42*m,{life:.4});foeStones(p,2,m,{size:[.05,.11],up:[.8,1.8],out:[.3,.9]})}},null,true)});
  await bossWait(go*1000);rlbShake(true);
  T.forEach((q,i)=>{treCrack(q,1.6*m,2);foeDust(q,1.1*m);foeStones(q,8,m);const R=Array.from({length:6},(_,k)=>{const w=k/6*6.283+.5;return{x:Math.cos(w)*.5,z:Math.sin(w),h:vR(1.35,1.75),w:vR(.2,.28),t:vR(0,.07)}});
    for(const back of[true,false])fxAdd(1.75,0,(c,_,dt,t)=>{for(const r of R)if(r.z<0===back){const up=fxBack(Math.min(1,Math.max(0,(t-r.t)/.2))),k=t>1.3?Math.max(0,1-(t-1.3)/.4):up,s=r.x>=0?1:-1;bossRoot(c,q.x+r.x*m,q.y+r.z*.5*m*FX_FLAT,r.h*m,r.w*m,.28*s,.95*s+.06*Math.sin(t*9+r.w*40),k)}},null,back);
    treLeaves({x:q.x,y:q.y-.4*m},9,m,1.2);foeLift(q,.34,.72)});
  await bossWait(140)}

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

/* ---------- The Gilded Arbiter: the verdict. A giant golden gavel comes down ---------- */
function bossGavel(c,x,y,r,m,al=1){c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(r);
  // it lies along x with its head at 0; the head strikes with its lower face
  const bar=(x0,y0,w,h,R,cols)=>{const s=c.createLinearGradient(x0,0,x0+w,0);cols.forEach((k,i)=>s.addColorStop(i/(cols.length-1),k));c.fillStyle=s;c.beginPath();c.roundRect(x0,y0,w,h,R);c.fill();c.lineWidth=.035*m;c.strokeStyle='#6b3d06';c.stroke()},G=['#a8690f','#ffd75e','#fff6cf','#f2b62e','#9a5c0c'];
  const s=c.createLinearGradient(0,-.12*m,0,.12*m);s.addColorStop(0,'#fff0b0');s.addColorStop(.5,'#e0a024');s.addColorStop(1,'#8a5208');c.fillStyle=s;c.strokeStyle='#6b3d06';c.lineWidth=.035*m;c.beginPath();c.roundRect(.3*m,-.1*m,2.5*m,.2*m,.09*m);c.fill();c.stroke();
  bar(-.42*m,-.72*m,.84*m,1.44*m,.1*m,G);bar(-.5*m,-.82*m,1*m,.26*m,.08*m,G);bar(-.5*m,.56*m,1*m,.26*m,.08*m,G);bar(-.47*m,-.1*m,.94*m,.2*m,.05*m,['#7a4a0a','#e8b03a','#ffe9a0','#c98a1c','#6b3d06']);c.restore()}
// the gavel itself: its handle lies to the right and a little away from the viewer, and it swings down around the end of it
function bossGavel3(T,wait,hit){const G=bossFloor(T),o=RlProp3.add('gavel'),k=Math.min(1.95,(G.x1-G.x0)*.1+.35),L=4.2*k,yaw=.5,dir=[Math.cos(yaw),-Math.sin(yaw)],foot=G.y+1.5*k;
  const ang=t=>t<wait?.72+.2*fxEase(t/wait):t<hit?.92*(1-Math.pow((t-wait)/(hit-wait),2.4)):.1*Math.abs(Math.sin(Math.min(1,(t-hit)/.3)*3.14));
  fxAdd(1.9,0,(c,_,dt,t)=>{const a=ang(t),i=fxEase(Math.min(1,t/.4)),e=foeSs(1.4,1.9,t);
    // the end of the handle stays where it is, the head goes round it
    RlProp3.set(o,[G.x+dir[0]*L*(1-Math.cos(a)),foot+L*Math.sin(a)+(1-i)*5+e*1.5,G.z+dir[1]*L*(1-Math.cos(a))],[0,yaw,-a],k*(.75+.25*i),Math.min(1,t/.25)*(1-e))},()=>RlProp3.drop(o))}
async function bossVerdict(u,T,g){const real=bossHas('gavel'),m=g.m*1.25,R=g.half+1.1*g.m,F=Math.min(FX_FLAT,1.5*g.m/R),wait=.62,hit=.86,P={x:g.x+2.9*m,y:g.y-.86*m},soft=fxTone('#ffd35a',.7);
  // a seal of light lies down under everyone first
  fxAdd(2.3,0,(c,_,dt,t)=>{const h=foeSs(0,.45,t),o=1-foeSs(1.7,2.3,t),k=t>hit?1:.55;c.globalCompositeOperation='lighter';c.globalAlpha=.8*o*k;fxPic(c,FX_DOT[soft],g.x,g.y,2.2*R*h,{flat:F,a:.45*o*k});if(real)return;c.translate(g.x,g.y);c.scale(1,F);c.strokeStyle='#ffd35a';for(const[r,w]of[[1,.05],[.9,.02],[.42,.035]]){c.lineWidth=w*R*.6;c.beginPath();c.arc(0,0,R*r*h,0,6.283);c.stroke()}c.lineWidth=.02*R;for(let i=0;i<24;i++){const a=i/24*6.283+t*.25;c.beginPath();c.moveTo(Math.cos(a)*R*h*(i%2?.72:.5),Math.sin(a)*R*h*(i%2?.72:.5));c.lineTo(Math.cos(a)*R*h*.86,Math.sin(a)*R*h*.86);c.stroke()}},null,true);
  // it is raised, hangs for a moment, and falls; then it bounces once and fades
  const ang=t=>t<wait?0.78+.16*fxEase(t/wait):t<hit?.94*(1-Math.pow((t-wait)/(hit-wait),2.4)):.16*Math.abs(Math.sin(Math.min(1,(t-hit)/.3)*3.14));
  if(real)bossGavel3(T,wait,hit);else fxAdd(1.75,0,(c,_,dt,t)=>{const o=Math.min(1,t/.25)*(1-foeSs(1.35,1.75,t)),at=z=>{const r=ang(z);return[P.x-Math.cos(r)*2.9*m,P.y-Math.sin(r)*2.9*m,r]};if(t>wait&&t<hit+.05)for(let i=4;i>0;i--){const q=at(Math.max(wait,t-i*.022));bossGavel(c,...q,m,.13)}const q=at(t);c.save();c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[soft],q[0],q[1],3*m,{a:.4*o});c.restore();bossGavel(c,...q,m,o)});
  await bossWait(hit*1000);rlbShake(true);fxGlow('gold',{x:g.x,y:g.y},4*m,.35);fxFlat('crack-cold',g,1.5*m,2.8*m,{life:1.6,grow:.08,fade:.6});fxSparks('gold',{x:g.x,y:g.y-.1*m},34,m,{speed:4,life:.8,g:2});for(let i=0;i<3;i++)fxRing(g,(R/g.m)*(1.25-.2*i),.6,i?'#ffe9a8':'#ffffff',g.m,i*.07);
  // the light runs out from the blow and stands up under each of them
  const W=T.map(q=>Math.abs(q.x-g.x)/(R*4));T.forEach((q,i)=>fxLater(W[i],()=>{FOE_CATA.light(q);RlFig3d.knock(q.uid)}));await bossWait(150)}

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

/* ---------- The Blank: an enormous empty page drops over everyone, and rips ---------- */
async function bossPage(u,T,g){const m=g.m,x0=g.x0-.95*m,x1=g.x1+.95*m,W=x1-x0,land=.72,rip=1.45,end=2.25,N=48,foot=g.y+.32*m;
  // it stands over them like a wall of paper: its top edge is nearly level (peaks over each head would look like hoods)
  const lump=x=>(1.42+.05*Math.sin((x-g.x)/m*2.1)+.03*Math.sin((x-g.x)/m*5.3))*m,tear=Array.from({length:15},(_,i)=>(i%2?1:-1)*vR(.05,.13)*m),L=Array.from({length:7},(_,i)=>({y:i/7,w:vR(.55,.95),s:Array.from({length:40},()=>vR(.14,.42))}));
  papFlutter({x:g.x,y:g.y-2.4*m},14,m,{out:3,up:.6,floor:foot});
  fxAdd(land,0,(c,z)=>{c.globalAlpha=.4*z;c.fillStyle='#1c1226';c.beginPath();c.ellipse(g.x,g.y,W*.5*(.6+.4*z),.5*m,0,0,6.283);c.fill()},null,true);
  const sheet=(c,t,part)=>{const z=Math.min(1,t/land),fall=1-Math.pow(z,1.8),drape=foeSs(land-.12,land+.12,t),op=part?Math.min(1,(t-rip)/.6):0,hang=2.5*m,mid=g.x;c.save();c.globalAlpha=op?1-op*op:1;
    if(part){c.translate(mid+part*op*(W*.32+.4*m),foot);c.rotate(part*op*.55);c.translate(-mid,-foot+op*.25*m)}
    const lift=fall*(g.y+1.5*m),bot=x=>foot-lift+Math.sin(x/W*9+t*11)*.13*m*(1-drape)+Math.sin(x/m*5)*.035*m*drape,top=x=>bot(x)-((1-drape)*1.3*m+drape*(lump(x)+.32*m));
    c.beginPath();const a=part<0||!part?x0:mid,b=part<0?mid:x1,cut=()=>{for(let i=0;i<tear.length;i++){const y=i/(tear.length-1),k=part<0?y:1-y;c.lineTo(mid+tear[part<0?i:tear.length-1-i],top(mid)+(bot(mid)-top(mid))*k)}};
    for(let i=0;i<=N;i++){const x=a+(b-a)*i/N;c.lineTo(x,top(x))}if(part<0)cut();for(let i=N;i>=0;i--){const x=a+(b-a)*i/N;c.lineTo(x,bot(x))}if(part>0)cut();c.closePath();
    const s=c.createLinearGradient(0,foot-1.8*m-lift,0,foot-lift);s.addColorStop(0,'#fffaf0');s.addColorStop(.55,'#f4ead2');s.addColorStop(1,'#cdbb98');c.fillStyle=s;c.fill();c.lineWidth=.04*m;c.lineJoin='round';c.strokeStyle='#6a5638';c.stroke();c.clip();
    // ruled like a school notebook, with its red margin
    const lh=1.55*m,yy=y=>foot-lift-lh*(1-y);c.globalAlpha=.5;c.strokeStyle='#8fb4d8';c.lineWidth=.022*m;for(let i=1;i<9;i++){c.beginPath();for(let x=x0;x<=x1;x+=.2*m)c.lineTo(x,yy(i/9)+.03*m*Math.sin((x-g.x)/m*2.1)*drape);c.stroke()}
    c.strokeStyle='#d8707c';c.lineWidth=.03*m;c.beginPath();c.moveTo(x0+.42*m,yy(-.3));c.lineTo(x0+.42*m,yy(1.3));c.stroke();
    // soft folds
    if(drape>0)for(let i=0;i<6;i++){const x=x0+W*(i+.6)/6;c.globalAlpha=.16*drape;c.strokeStyle=i%2?'#8a744e':'#ffffff';c.lineWidth=.16*m;c.beginPath();c.moveTo(x-.1*m,yy(-.1));c.quadraticCurveTo(x+.12*m,yy(.5),x-.04*m,yy(1.1));c.stroke()}
    // the writing on it fades until nothing is left
    const ink=1-foeSs(land*.6,rip-.25,t);if(ink>0){c.fillStyle='#3a2470';for(const l of L){c.globalAlpha=.75*Math.max(0,Math.min(1,ink*2-l.y));const y=yy((Math.round(l.y*7)+1.7)/9)+.03*m;let x=x0+.55*m;for(const w of l.s){if(x+w*m>x0+W*l.w)break;c.fillRect(x,y,w*m,.055*m);x+=(w+.1)*m}}}c.restore()};
  fxAdd(end,0,(c,_,dt,t)=>{if(t<rip)sheet(c,t,0);else{sheet(c,t,-1);sheet(c,t,1)}});
  await bossWait(land*1000);rlbShake(false);for(const s of[-1,1])foeDust({x:g.x+s*W*.45,y:foot},.9*m);await bossWait((rip-land)*1000);rlbShake(true);papFlutter({x:g.x,y:g.y-.8*m},16,m,{out:2.6,up:2.2,floor:foot});
  T.forEach((q,i)=>{const k=q.m;nyxCut(q.x,q.y-.65*k,1.5*k,{flip:i%2>0});fxRing(q,1.8,.55,'#b98aff',k);papFlutter({x:q.x,y:q.y-.8*k},4,k,{floor:foot});RlFig3d.knock(q.uid)});await bossWait(140)}

const BOSS_CATA={'Thornback the Elder':bossRoots,'The Pyre Colossus':bossMeteors,'The Leviathan':bossMaelstrom,'The Gilded Arbiter':bossVerdict,'The Eraser Wraith':bossErase,'Frostfang the Snowbound':bossJaw,'The Blank':bossPage};
