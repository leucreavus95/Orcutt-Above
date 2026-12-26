"use strict";
/* ================================================================
   REALM BATTLE SCENE: full-body characters on an illustrated
   battlefield, with canvas spell effects. Loaded after realm-ui.js,
   which runs the turns and the question panel.
   ================================================================ */

/* ---------- which land the battle is in: its colors are in RL_BGART (realm-images.js), its 3D arena in realm-arena3d.js ---------- */
function rlStageKind(ctx){if(ctx.arenaVs)return'arena';if(ctx.stage)return ctx.stage;const r=ctx.reg||(ctx.node||'')[0];if(r==='a')return'archive';if(r==='s')return'snow';return ctx.el||'wind'}

/* ---------- effects engine (canvas) ---------- */
const RL_VP={fire:['#fff3c4','#ffb03d','#ff5a1f','#c4251a'],water:['#ffffff','#bfe9ff','#5fb8ff','#1f6fd1'],wind:['#ffffff','#d9ffd6','#7be08a','#2fa35a'],light:['#ffffff','#fffbe0','#ffe27a','#ffc61a'],dark:['#f0e0ff','#c9a6ff','#8a4dff','#3a1a7a']};
const VFX={cv:null,c:null,parts:[],items:[],raf:0,W:0,H:0,kind:'',amb:0,last:0,fine:1,drawn:1,calm:false,clean:false};   // calm: a slow computer, no leaves or sparks in the air (realm-arena3d.js). clean: nothing is on the canvas
function vfxInit(kind){const cv=document.getElementById('rlb-vfx');if(!cv)return;VFX.cv=cv;VFX.c=cv.getContext('2d');VFX.kind=kind;vfxSize();if(!VFX.raf){VFX.last=performance.now();VFX.raf=requestAnimationFrame(vfxLoop)}}
// how many points the effects get for each point of the page. fine: less on a slow computer (realm-arena3d.js); effects are soft, so it hardly shows
const vfxDpr=most=>Math.min(most,window.devicePixelRatio||1)*VFX.fine;
function vfxSize(){const cv=VFX.cv;if(!cv)return;const r={width:cv.offsetWidth,height:cv.offsetHeight},d=vfxDpr(2);VFX.drawn=VFX.fine;VFX.W=r.width;VFX.H=r.height;if(cv.width!==Math.round(r.width*d)){cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)}VFX.c.setTransform(d,0,0,d,0,0)}
const vR=(a,b)=>a+Math.random()*(b-a);
function vfxP(o){VFX.parts.push(Object.assign({vx:0,vy:0,ax:0,ay:0,drag:1,life:.6,s:4,c:'#fff',shape:'c',rot:0,vr:0,glow:true,grow:0},o,{max:o.life||.6}));}
// If the battle screen re-renders mid-cast (e.g. a points update), finish any pending effects so the turn never stalls.
function vfxFlush(){const d=document.createElement('canvas').getContext('2d');for(let k=0;k<4;k++)for(const it of VFX.items){if(it.done)continue;try{d.save();it.step(5,d)}catch(e){it.done=true}finally{d.restore()}}VFX.items=[]}
setInterval(()=>{if(VFX.items.length&&!VFX.raf){VFX.last=performance.now();VFX.raf=requestAnimationFrame(vfxLoop)}},200);
function vfxLoop(now){
  if(!VFX.cv||!VFX.cv.isConnected){const n=document.getElementById('rlb-vfx');
    if(n){VFX.cv=n;VFX.c=n.getContext('2d');vfxSize()}
    else{vfxFlush();VFX.raf=0;VFX.parts=[];if(!rlUI().b)fx3Drop();return}}
  const dt=Math.min(.1,(now-VFX.last)/1000);VFX.last=now;const c=VFX.c,W=VFX.W,H=VFX.H;
  if(W<2||VFX.drawn!==VFX.fine){vfxSize()}
  // an empty canvas is left alone, so the browser doesn't have to paint it again
  const idle=!VFX.items.length&&!VFX.parts.length;if(!idle||!VFX.clean)c.clearRect(0,0,W,H);VFX.clean=idle;
  // ambient
  VFX.amb+=dt;const k=VFX.kind,amb={wind:[.12,()=>vfxP({x:-10,y:vR(0,H*.7),vx:vR(40,90),vy:vR(-5,15),life:vR(5,9),s:vR(4,7),c:rlRand(['#7be08a','#b5f5c4','#d9c46a']),shape:'leaf',vr:vR(-3,3),glow:false})],fire:[.06,()=>vfxP({x:vR(0,W),y:H+5,vx:vR(-10,10),vy:vR(-60,-30),life:vR(2.5,5),s:vR(1.5,3.5),c:rlRand(['#ffb03d','#ff6a3d','#ffd27a'])})],water:[.15,()=>vfxP({x:vR(0,W),y:H+5,vx:vR(-6,6),vy:vR(-40,-20),life:vR(3,6),s:vR(2,5),c:'#bfe9ff',shape:'ring',glow:false})],light:[.1,()=>vfxP({x:vR(0,W),y:vR(0,H*.8),vy:vR(-8,-2),life:vR(2,4),s:vR(1.5,3),c:'#fff6c9',shape:'star'})],dark:[.12,()=>vfxP({x:vR(0,W),y:vR(H*.3,H),vx:vR(-6,6),vy:vR(-14,-4),life:vR(3,6),s:vR(2,4),c:'#c9a6ff'})],arena:[.2,()=>vfxP({x:vR(0,W),y:-5,vx:vR(-15,15),vy:vR(40,80),life:vR(3,5),s:vR(3,5),c:rlRand(['#ffd60a','#4aa8ff','#ff4d6d','#38d39f']),shape:'sq',vr:vR(-6,6),glow:false})],snow:[.07,()=>vfxP({x:vR(-60,W),y:-5,vx:vR(6,30),vy:vR(28,62),life:vR(6,11),s:vR(1.5,4),c:'#ffffff'})],archive:[.18,()=>vfxP({x:vR(0,W),y:vR(0,H*.6),vx:vR(-4,4),vy:vR(2,8),life:vR(4,7),s:vR(1,2.4),c:'#f1e2b0'})]}[k];
  if(amb&&!STILL&&!VFX.calm&&VFX.amb>amb[0]){VFX.amb=0;amb[1]()}
  bhOnce(()=>{for(const it of VFX.items){try{c.save();it.step(dt,c)}catch(e){it.done=true;if(it.res)it.res()}finally{c.restore()}}});VFX.items=VFX.items.filter(i=>!i.done);
  c.globalCompositeOperation='lighter';
  for(const p of VFX.parts){p.life-=dt;p.vx=(p.vx+p.ax*dt)*p.drag;p.vy=(p.vy+p.ay*dt)*p.drag;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.s+=p.grow*dt;
    const a=Math.max(0,Math.min(1,p.life/p.max*1.4));if(a<=0)continue;c.globalAlpha=a;c.globalCompositeOperation=p.glow?'lighter':'source-over';c.fillStyle=p.c;c.strokeStyle=p.c;
    if(p.shape==='c'){c.beginPath();c.arc(p.x,p.y,Math.max(.3,p.s),0,6.283);c.fill()}
    else if(p.shape==='sq'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);c.restore()}
    else if(p.shape==='leaf'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.beginPath();c.ellipse(0,0,p.s,p.s*.45,0,0,6.283);c.fill();c.restore()}
    else if(p.shape==='ring'){c.lineWidth=Math.max(1,p.s*.25);c.beginPath();c.arc(p.x,p.y,p.s,0,6.283);c.stroke()}
    else if(p.shape==='star'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.beginPath();for(let i=0;i<8;i++){const r=i%2?p.s*.35:p.s;c.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)}c.fill();c.restore()}
    else if(p.shape==='dia'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.beginPath();c.moveTo(p.s,0);c.lineTo(0,p.s*.38);c.lineTo(-p.s,0);c.lineTo(0,-p.s*.38);c.closePath();c.fill();c.restore()}
    else if(p.shape==='plus'){c.fillRect(p.x-p.s,p.y-p.s*.3,p.s*2,p.s*.6);c.fillRect(p.x-p.s*.3,p.y-p.s,p.s*.6,p.s*2)}
    else if(p.shape==='shock'){const R=Math.max(1,p.s),g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(.86,p.c);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a*.55;c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,R,0,6.283);c.fill()}
    else if(p.shape==='arrowU'||p.shape==='arrowD'){const d=p.shape==='arrowU'?-1:1;c.beginPath();c.moveTo(p.x,p.y+d*p.s);c.lineTo(p.x-p.s*.8,p.y);c.lineTo(p.x-p.s*.3,p.y);c.lineTo(p.x-p.s*.3,p.y-d*p.s);c.lineTo(p.x+p.s*.3,p.y-d*p.s);c.lineTo(p.x+p.s*.3,p.y);c.lineTo(p.x+p.s*.8,p.y);c.closePath();c.fill()}
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';VFX.parts=VFX.parts.filter(p=>p.life>0);
  if(VFX.parts.length>900)VFX.parts.splice(0,VFX.parts.length-900);
  VFX.raf=requestAnimationFrame(vfxLoop);
}
const vSp=()=>Math.max(1,(rlUI().b||{}).speed||1);
function vfxBurst(x,y,el,n,pow){const P=RL_VP[el]||RL_VP.light;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=vR(60,260)*(pow||1);vfxP({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:vR(.3,.7),s:vR(2,5)*(pow||1),c:rlRand(P)})}vfxP({x,y,life:.35,s:6,grow:220*(pow||1),c:P[1],shape:'shock'})}
function vfxCharge(x,y,el,dur){const P=RL_VP[el],t=dur||.35;for(let i=0;i<26;i++){const a=Math.random()*6.283,r=vR(40,80);vfxP({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r/t,vy:-Math.sin(a)*r/t,life:t,s:vR(2,4),c:rlRand(P)})}vfxP({x,y,life:t+.1,s:10,grow:30,c:P[2]})}
function vfxShot(x0,y0,x1,y1,el,big){
  return new Promise(res=>{const P=RL_VP[el],dur=(big?.5:.36)/vSp(),arc=-Math.min(80,Math.abs(x1-x0)*.18);let t=0,rot=0;
    VFX.items.push({step(dt,c){t+=dt;const k=Math.min(1,t/dur),x=x0+(x1-x0)*k,y=y0+(y1-y0)*k+arc*Math.sin(k*Math.PI);rot+=dt*14;
      for(let i=0;i<(big?4:2);i++)vfxP({x:x+vR(-4,4),y:y+vR(-4,4),vx:vR(-30,30)-(x1-x0)*.3,vy:vR(-30,30)+(el==='fire'?-40:el==='dark'?-20:0),life:vR(.2,.45),s:vR(2,big?7:5),c:rlRand(P),shape:el==='wind'?'leaf':'c',vr:6});
      const R=big?18:11;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,R*2.4);g.addColorStop(0,P[0]);g.addColorStop(.3,P[1]);g.addColorStop(.6,P[2]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R*2.4,0,6.283);c.fill();
      if(el==='wind'){c.strokeStyle=P[0];c.lineWidth=3;c.beginPath();c.arc(x,y,R,rot,rot+4);c.stroke()}
      if(el==='light'){c.fillStyle='#fff';c.save();c.translate(x,y);c.rotate(rot);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(-1.5,0,3,R*1.6)}c.restore()}
      c.restore();if(k>=1){this.done=true;vfxBurst(x1,y1,el,big?34:18,big?1.4:1);res()}}})});
}
// a column of light from above: soft at both sides, and it thins out round his feet. Made once
const vfxBeam=()=>{if(VFX.beam)return VFX.beam;const cv=VFX.beam=document.createElement('canvas'),W=cv.width=96,H=cv.height=192,x=cv.getContext('2d'),d=x.createImageData(W,H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.abs((i+.5)/W*2-1),v=(j+.5)/H,low=Math.max(0,(v-.72)/.28),a=(Math.exp(-u*u*7)*.72+Math.exp(-u*u*34)*.28)*(1-u*u)**2*(1-low*low*(3-2*low)),k=(j*W+i)*4;d.data[k]=255;d.data[k+1]=252-20*u;d.data[k+2]=226-70*u;d.data[k+3]=a*225}
  x.putImageData(d,0,0);return cv};
function vfxAoe(el,pts){
  const P=RL_VP[el],sp=vSp();
  if(el==='fire')return Promise.all(pts.map((q,i)=>new Promise(r=>setTimeout(()=>vfxShot(q.x+220,-40,q.x,q.y,'fire',true).then(r),i*110/sp))));
  if(el==='light'){pts.forEach(q=>{let t=0;VFX.items.push({step(dt,c){t+=dt*sp;const a=t<.15?t/.15:Math.max(0,1-(t-.15)/.45);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.drawImage(vfxBeam(),q.x-84,0,168,q.y+52);c.restore();if(t>.6)this.done=true}});vfxBurst(q.x,q.y,'light',16,1.1);for(let i=0;i<10;i++)vfxP({x:q.x+vR(-20,20),y:q.y,vy:vR(-260,-120),life:.6,s:vR(2,4),c:rlRand(P),shape:'star',vr:4})});return new Promise(r=>setTimeout(r,520/sp))}
  if(el==='dark'){pts.forEach(q=>{for(let i=0;i<34;i++)vfxP({x:q.x+vR(-30,30),y:q.y+30,vx:vR(-30,30),vy:vR(-320,-120),drag:.94,life:vR(.4,.8),s:vR(3,8),c:rlRand(P)});vfxBurst(q.x,q.y,'dark',14,1)});return new Promise(r=>setTimeout(r,480/sp))}
  if(el==='water'){const minX=Math.min(...pts.map(q=>q.x))-120,maxX=Math.max(...pts.map(q=>q.x))+80,y=Math.max(...pts.map(q=>q.y));let t=0;
    return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt*sp;const k=Math.min(1,t/.6),x=minX+(maxX-minX)*k;for(let i=0;i<10;i++)vfxP({x:x+vR(-20,20),y:y+40-vR(0,150)*Math.sin(Math.min(1,k*1.2)*Math.PI),vx:vR(80,200),vy:vR(-120,40),ay:400,life:vR(.3,.6),s:vR(3,7),c:rlRand(P)});if(k>=1){this.done=true;pts.forEach(q=>vfxBurst(q.x,q.y,'water',14,1));res()}}})})}
  // wind: a tornado sweeps through the targets
  const cx=pts.reduce((a,q)=>a+q.x,0)/pts.length,cy=pts.reduce((a,q)=>a+q.y,0)/pts.length;let t=0;
  return new Promise(res=>{VFX.items.push({step(dt,c){t+=dt*sp;for(let i=0;i<8;i++){const a=t*14+i*.8,h=vR(0,1);vfxP({x:cx+Math.cos(a)*(20+h*70),y:cy+60-h*220,vx:-Math.sin(a)*120,vy:-30,life:.3,s:vR(2,4),c:rlRand(P),shape:i%2?'leaf':'c',vr:8})}if(t>.65){this.done=true;pts.forEach(q=>vfxBurst(q.x,q.y,'wind',12,1));res()}}})});
}
function vfxHeal(x,y){for(let i=0;i<16;i++)vfxP({x:x+vR(-30,30),y:y+vR(0,40),vy:vR(-120,-50),life:vR(.6,1),s:vR(3,6),c:rlRand(['#5ef0b0','#b5ffd9','#fff']),shape:i%3?'c':'plus'})}
function vfxAura(x,y,col,up){for(let i=0;i<10;i++)vfxP({x:x+vR(-34,34),y:y+(up?vR(10,60):vR(-80,-30)),vy:up?vR(-130,-70):vR(50,110),life:vR(.5,.8),s:vR(5,8),c:col,shape:up?'arrowU':'arrowD',glow:true})}

/* ---------- the battle screen ---------- */
/* How fast a battle may run (Albert, Dec 23, 2026): 1x for everyone, 2x once the student has beaten the last boss, 3x for the teacher and
   the test accounts. Until then 2x is there in gray, and a click on it says how to unlock it. A page without the sign-in is a test or
   the demo and has all three. */
function rlSpeedMax(){if(store.kind!=='live'||isTeach()||rlTestAccount(ui.sId))return 3;const p=P_();return p&&p.clr.a8?2:1}
// the speed a battle starts with: the last one used, as far as this student may still use it
const rlSpeedNow=()=>Math.min(rlUI().lastSpeed||1,rlSpeedMax());
function rlSpeedBtns(b){const n=rlSpeedMax();return`<div class="seg rlb-speed" role="group" aria-label="Speed">${[1,2,3].slice(0,Math.max(2,n)).map(v=>`<button data-a="rlbSpeed" data-v="${v}" aria-pressed="${b.speed===v}"${v>n?' aria-disabled="true"':''}>${v}×</button>`).join('')}<span class="rlb-tip" role="status"></span></div>`}
let rlSpeedT=0;
function rlSpeedTip(){const e=document.querySelector('.rlb-tip');if(!e)return;e.textContent=`Beat the last boss, ${RL_N.a8.boss[2]}, to unlock 2×`;e.classList.add('on');clearTimeout(rlSpeedT);
  rlSpeedT=setTimeout(()=>{e.classList.remove('on');e.textContent=''},3500)}
function rlBattleShell(s,p){const R=rlUI(),b=R.b,kind=rlStageKind(b.ctx);
  return`<div class="rlb" id="rlb"><div class="rlb-top"><div><b>${esc(b.ctx.title)}</b><span class="muted" id="rlb-wave"></span>${b.ctx.meal?`<span class="good rlb-meal"> · ${esc(b.ctx.meal)}</span>`:''}</div><div class="row">${rlLineTag()}${rlSpeedBtns(b)}${typeof rlSoundBtn==='function'?rlSoundBtn():''}${rlCfg().auto&&!b.ctx.arenaVs&&!b.ctx.drill?`<button class="btn sm${b.auto?' pri':''}" data-a="rlbAuto">Auto ${b.auto?'on':'off'}</button>`:''}<button class="btn sm" data-a="rlbQuit">${b.res?'Leave':'Retreat'}</button></div></div>
   <div class="rlb-order" id="rlb-order"></div>
   <div class="rlb-stage k-${kind}" id="rlb-stage"><div class="rlb-cam" id="rlb-cam"><div class="rlb-bg">${rlStageBG(kind)}</div><div class="rlb-units" id="rlb-units"></div></div><canvas id="rlb-vfx" aria-hidden="true"></canvas><div class="rlb-dim" id="rlb-dim"></div><div class="rlb-floats" id="rlb-floats"></div></div>
   <div class="rlb-panel" id="rlb-panel"></div></div>`}
function rlbBuild(es){const b=rlUI().b,B=b.B,box=document.getElementById('rlb-units');if(!box)return;const enter=!b.built;b.built=true;
  const html=u=>rlbUnitEl(B,u,es!=null?u.side===es:enter);
  // a new wave only brings new enemies: the team stays as it stands
  if(es!=null){[...box.children].forEach(el=>{if(el.classList.contains(es?'e':'a'))el.remove()});box.insertAdjacentHTML('beforeend',B.side[es].map(html).join(''))}
  else box.innerHTML=B.all().map(html).join('');
  rlbHold(box,enter&&es==null);vfxInit(rlStageKind(b.ctx));rlbSync();if(!rlbTagRaf)rlbTags()}
// Fighters wait off the field until every picture and 3D model is there, then they all run in together.
// rlbReady: a promise for that moment. The first turn waits for it (rlbStep in realm-ui.js), and so does every new wave.
let rlbReady=Promise.resolve();const rlbMet=new Set();   // everybody who was in the last battle: their models are at hand. The others' leave the memory after it (renbattle/shelf.js)
function rlbHold(box,first){const late=()=>typeof rlArtWaiting==='function'&&[...box.querySelectorAll('.rl-artcv')].some(rlArtWaiting);if(!late())return;
  const E=[...box.children].filter(el=>el.classList.contains('enter')||[...el.querySelectorAll('.rl-artcv')].some(rlArtWaiting));E.forEach(el=>el.classList.add('wait'));
  // the comic loading screen (comic.js) covers the start of a battle with somebody whose model has to be fetched, or any other long wait
  const t0=performance.now(),b=rlUI().b,who=[...box.querySelectorAll('.rl-artcv')].map(cv=>cv.parentNode.dataset.id+cv.parentNode.dataset.s),known=who.every(k=>rlbMet.has(k));if(first)rlbMet.clear();who.forEach(k=>rlbMet.add(k));
  // the same fighters again: mostly too short a wait to show anything. A slow computer (steady.js) stands still longer than that, so there the picture comes at once
  const slow=typeof steadyRun!=='undefined'&&steadyRun.capped,comic=first?RlComic.open('battle',{label:b.ctx.title,delay:known&&!slow?600:0}):null;rlbReady=new Promise(done=>{// once the fighters are in, what their skills need is made too (realm-arena3d.js, once per visit), for 2.5 seconds at most
  let all=0;const making=()=>{const F=window.RlFig3d;if(!comic||!F)return false;all=all||performance.now();return performance.now()-all<2500&&(fx3Busy()||!F.warmed)};
  const look=()=>{if(box.isConnected&&(late()||making())){const h=document.querySelector('#rlb-panel .rlb-hint.wide span');if(h&&performance.now()-t0>500&&h.textContent==='…')h.textContent='Getting the fighters ready…';
      if(comic){const cv=[...box.querySelectorAll('.rl-artcv')];comic.set(Math.min(late()?1:.96,Math.max(cv.filter(c=>!rlArtWaiting(c)).length/(cv.length||1),(performance.now()-t0)/FIG_WAIT)));if(late())comic.stay()}return setTimeout(look,40)}
    const h=document.querySelector('#rlb-panel .rlb-hint.wide span');if(h&&h.textContent==='Getting the fighters ready…')h.textContent='…';
    (comic?comic.done():Promise.resolve()).then(()=>{E.forEach(el=>el.classList.remove('wait'));done()})};look()})}
function rlbSync(){const b=rlUI().b;if(!b)return;const B=b.B;
  for(const u of B.all()){const el=document.getElementById('rlu-'+u.uid);if(!el)continue;if(b.owed===u.uid){el.classList.toggle('turn',b.actor===u.uid);continue}
    const pend=!!(b.rezPend&&b.rezPend.has(u.uid));el.classList.toggle('dead',!u.alive||pend);el.classList.toggle('turn',b.actor===u.uid&&u.alive);el.classList.toggle('stunned',rlHas(u,'stun'));el.classList.toggle('veiled',u.alive&&rlHas(u,'veil'));el.classList.toggle('iced',u.alive&&rlHas(u,'freeze'));
    const hp=el.querySelector('.hp'),sh=el.querySelector('.sh'),tx=el.querySelector('.rlb-hp span'),fx=el.querySelector('.rlb-chips');
    hp.style.width=(u.hp/u.maxHp*100)+'%';hp.classList.toggle('low',u.hp/u.maxHp<.3);sh.style.width=Math.min(100,u.shield/u.maxHp*100)+'%';tx.textContent=u.alive?rlNum(u.hp):'';
    rlbChips(u,fx)}
  const w=document.getElementById('rlb-wave');if(w)w.textContent=B.waves.length>1?` · Wave ${B.wave+1} of ${B.waves.length}`:'';
  const o=document.getElementById('rlb-order');if(o){const live=B.all().filter(u=>u.alive&&!u.inert).map(u=>({u,t:(100-u.atb)/rlEff(u,'spd')})).sort((a,c)=>a.t-c.t).slice(0,8);const key=live.map(x=>x.u.uid).join(',');
    if(o.dataset.k!==key){o.dataset.k=key;o.innerHTML=`<span class="muted">Next</span>`+live.map(x=>`<span class="rlb-oc ${x.u.side?'e':'a'}" title="${esc(x.u.name)}">${rlPort(x.u)}</span>`).join('')}}
}
/* ---------- buffs and debuffs on the health bar ---------- */
// each effect's picture (RL_GLYPH in realm-icons.js, or drawn here), with an arrow for stats that go up or down
const RL_FXG={windup:'burst',atkUp:['sword',1],defUp:['shield',1],spdUp:['dash',1],critUp:['star',1],shield:'shield',immune:'sunrise',regen:'heal',
  defBreak:['shield',-1],atkBreak:['sword',-1],slow:['dash',-1],stun:'swirl',burn:'flame',poison:'poison',sigil:'sigil',static:'bolt',soak:'dew',blind:'veil',chill:'snow',freeze:'crystal',
  rime:'shieldrune',daze:'bell',seed:'vine',bulwark:'wall',guard:'guard',ward:'shieldflame',veil:'moon',
  seal:'<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',mark:'<circle cx="12" cy="12" r="6.500"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  sly:'<path d="M2.500 8.500c6-2.500 13-2.500 19 0 .5 5-2.500 8-5.500 8-2 0-3-1.500-4-3-1 1.500-2 3-4 3-3 0-6-3-5.500-8z"/><path d="M6.500 11.500h3M14.500 11.500h3"/>',
  drowsy:'<path d="M4 9h8l-8 10h8M14.500 3.500H21l-6.500 8H21"/>',snare:'<ellipse cx="12" cy="8.500" rx="7.500" ry="5"/><path d="M12 13.500v3l-3 5M12 16.500l3 5"/>',taunt:'<path d="M6 21.500V3M6 4h13l-4 4.500 4 4.500H6"/>'};
function rlbFxIcon(k){const G=RL_FXG[k]||'star',[g,d]=Array.isArray(G)?G:[G,0],p=g[0]==='<'?g:RL_GLYPH[g]||'';
  if(RL_FXPIC.has(k))return`<img src="art/items/fx-${k.toLowerCase()}.webp" alt="">${/Up$/.test(k)?'<svg class="pa" viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1l5 5.500H8V13H4V6.500H1z"/></svg>':''}`;
  return`<svg viewBox="0 0 24 24" aria-hidden="true">${d?`<g transform="translate(-1.500 4.500) scale(.8)">${p}</g><path class="ar" d="${d>0?'M19 12.500V3M15 7l4-4 4 4':'M19 2.500V12M15 8l4 4 4-4'}"/>`:p}</svg>`}
// the buffs and debuffs a skill gives, as the same icons: on its button in battle, and with their names on the creature's page
function rlSkFx(s,named){const K=[...new Set([...s.fx||[],...s.add?s.add.fx:[]].map(f=>f[0]==='self'||f[0]==='team'?f[1]:f[0]))].filter(k=>RL_FX[k]).sort((a,b)=>(RL_FX[b].buff||0)-(RL_FX[a].buff||0));
  return K.length?`<span class="rl-skfx${named?' named':K.length>3?' n3 n4':K.length>2?' n3':''}"${named?'':' aria-hidden="true"'}>${K.map(k=>{const F=RL_FX[k],c=`<span class="rlb-fx ${F.buff?'up':'dn'}" style="--fc:${F.c}">${rlbFxIcon(k)}</span>`;return named?`<span title="${esc(F.n+': '+F.d)}">${c}</span>`:c}).join('')}</span>`:''}
// round and green-edged: a buff. Square and red-edged: a debuff. Big number: stacks. Small number: turns left.
function rlbChips(u,box){const m=new Map();if(u.dodge&&u.alive)m.set('sly',{n:0,t:99});for(const f of u.fx){const x=m.get(f.k)||{n:0,t:0};x.n++;x.t=Math.max(x.t,f.t);m.set(f.k,x)}
  const L=[...m].filter(([k])=>RL_FX[k]).sort((a,b)=>(RL_FX[b[0]].buff||0)-(RL_FX[a[0]].buff||0)),key=L.map(([k,x])=>k+x.n+'.'+x.t).join();
  if(box.dataset.k===key)return;const had=(box.dataset.h||'').split(' ');box.dataset.k=key;box.dataset.h=L.map(x=>x[0]).join(' ');
  box.classList.toggle('many',L.length>4);
  box.innerHTML=L.map(([k,x])=>{const F=RL_FX[k],tt=`${F.n}: ${F.d}${x.t<50?` (${x.t} turn${x.t>1?'s':''})`:''}`;
    return`<span class="rlb-fx ${F.buff?'up':'dn'}${had.includes(k)?'':' new'}" style="--fc:${F.c}" role="img" aria-label="${esc(tt)}">${rlbFxIcon(k)}${x.n>1?`<b>${x.n}</b>`:''}${x.t<50?`<i>${x.t}</i>`:''}</span>`}).join('')}

/* ---------- name tags follow the fighters ---------- */
// Every frame each health bar is put on top of its fighter's head, centred on the body, wherever he is: standing, dashing or knocked back.
// at: the spot in the fighter's own box, as fractions of its width and height.
function rlbTagSpot(el,spr){const cv=spr.querySelector('.rl-artcv');if(cv){const T=typeof rlArtTag==='function'&&rlArtTag(cv);return T?[T[0]/240,T[1]/240]:null}
  if(el.__at)return el.__at;const svg=spr.querySelector('svg');if(!svg)return null;const S=svg.getBoundingClientRect();if(!S.width)return null;
  const n=svg.querySelector('.cr-body'),r=n&&n.getBoundingClientRect();if(!r||!r.width)return null;   // the badge of a monster whose model didn't load
  return el.__at=[(r.left+r.width/2-S.left)/S.width,(r.top-S.top)/S.height]}
// The names and bars of a group boss's parts, on the screen: they stand where the page put them, not over a figure
function rlbParts(box){if(box.closest('.co-open,.co-nobells'))return[];return[...box.querySelectorAll('.co-root .rlb-tag')].map(t=>{const T=t.getBoundingClientRect(),n=t.querySelector('.rlb-nm'),N=n?n.getBoundingClientRect():T,l=Math.min(T.left,N.left),r=Math.max(T.right,N.right);return[(l+r)/2,T.bottom,r-l,T.height]})}
// A classmate's name glides outward, a little at most, where it would touch the name of the boss's part beside it.
// parts: middle, lower edge, width and height of the names of the parts
function rlbPalAside(el,x,y,wide,high,parts){let to=0;for(const[px,py,pw,ph]of parts){const by=(wide+pw)/2+5-Math.abs(x-px);if(by>Math.abs(to)&&y>py-ph&&py>y-high)to=(x<px?-1:1)*Math.min(40,by)}
  return x+(el.__by=(el.__by||0)+(to-(el.__by||0))*.2)}
// A dash is a CSS transition, which keeps running smoothly even when the page is busy, so the bar and the skill name make the same
// transition instead of being moved frame by frame: on a slow computer they would fall behind the fighter.
function rlbDash(uid,on,dx,dy){const el=document.getElementById('rlu-'+uid),spr=el&&el.querySelector('.rlb-spr'),tag=el&&el.querySelector('.rlb-tag');if(!tag)return;el.__dash=performance.now()+(on?1e6:260);
  const to=on?`${dx.toFixed(1)}px ${(dy-el.offsetHeight*.035).toFixed(1)}px`:'';spr.classList.toggle('dash',on);tag.style.translate=to;const f=document.querySelector(`.rlb-say:not(.bye)[data-u="${uid}"]`);if(f)f.style.translate=to}
let rlbTagRaf=0;
function rlbTags(){const box=document.getElementById('rlb-units'),st=document.getElementById('rlb-stage');rlbTagRaf=0;if(!box||!st)return;
  bhOnce(()=>{bhCamera();if(window.RlFig3d&&RlFig3d.full)try{RlFig3d.draw(performance.now())}catch(e){console.warn('3D arena',e)}});
  const S=st.getBoundingClientRect(),todo=[],parts=rlbParts(box),low=S.height<=500,top=S.width>1000?54:low?S.width<760?46:8:4;   // the lowest edge of the bar at the top, in the middle of the screen
  // k: how much larger the camera shows everything right now, the bars too
  for(const el of box.children){const spr=el.querySelector('.rlb-spr'),tag=el.querySelector('.rlb-tag');if(!spr||!tag)continue;const o=window.RlFig3d&&RlFig3d.over(el),at=o||rlbTagSpot(el,spr);if(!at)continue;
    const E=el.getBoundingClientRect(),k=el.offsetWidth&&E.width/el.offsetWidth||1,high=tag.offsetHeight*k,wide=tag.offsetWidth*k,P=el.__dash>performance.now()||spr.classList.contains('dash')?E:spr.getBoundingClientRect(),x0=o?S.left+o[0]:P.left+P.width*at[0],y=Math.max(o?S.top+o[1]:P.top+P.height*at[1],S.top+top+high);   // a tall boss's bar stays on the screen
    // and on a phone held sideways it stands to the right of the turn order, not under it
    const boss=el.classList.contains('rlboss'),up=q=>q&&y-high<S.top+q[3],[order,btns,title]=rlbTop;let x=x0;
    if(low&&boss){for(const q of[order,title])if(up(q))x=Math.max(x,S.left+q[2]+4+wide/2);if(up(btns))x=Math.min(x,S.left+btns[0]-4-wide/2)}   // nor under the title or the buttons
    // the last two: where his head begins, and that he is a boss
    // a classmate's name and what stands under it are wider than a bar: they stay on the screen while the camera moves, and go when the fighter is out of the picture
    if(el.classList.contains('co-pal')){const half=wide/2+4;tag.classList.toggle('away',x<S.left-20||x>S.right+20);x=rlbPalAside(el,x,y,wide,high,parts);x=Math.max(S.left+half,Math.min(S.right-half,x))}
    // on an upright phone the bar of whoever stands at the edge slides inward, a little at most
    else if(bhTall()){const half=wide/2+3,to=Math.max(S.left+half,Math.min(S.right-half,x));x+=Math.max(-30,Math.min(30,to-x))}
    // out of sight (under the floor): his bar fades where it was
    const gone=window.RlFig3d&&RlFig3d.away?+RlFig3d.away(el):0;if(gone!==1||!el.__bar)el.__bar=[(x-E.left)/k,(y-E.top)/k];
    todo.push([el,tag,...el.__bar,gone]);el.__pt=[x-S.left,y-S.top,high,wide,(o?S.top+o[1]:y)-S.top,boss]}
  // everything is measured first and moved afterwards: in turns, the browser would lay out the page again each time
  const say=[];document.querySelectorAll('.rlb-say').forEach(f=>{const u=document.getElementById('rlu-'+f.dataset.u);if(u&&u.__pt)say.push([f,u.__pt,S.width,f.offsetWidth,f.offsetHeight])});if(say.length||low||document.querySelector('.tw-chips')&&bhTall())rlbBars(S);
  for(const[,tag,x,y,gone]of todo){tag.classList.add('on');tag.classList.toggle('away',gone>0);tag.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
  // a boss's name gives way to the Tower's signs, which name him too
  if(bhTall())for(const[el,tag]of todo)if(el.classList.contains('rlboss')){const g=rlbTop[3],p=el.__pt;tag.classList.toggle('signed',!!g&&p[1]-p[2]<g[3]&&p[0]-p[3]/2<g[2])}
  const all=say.length?[...box.children].filter(el=>el.__pt&&!el.classList.contains('dead')&&!el.classList.contains('wait')):[];
  // the parts have names and bars, but no face
  const names=parts.map(([x,y,w,h])=>[x-S.left,y-S.top,h,w,y-S.top,null]);
  // on an upright phone the big words lie where somebody flies over the monsters: they make way for his face
  if(bhTall())document.querySelectorAll('.rlb-ult:not(.foe):not(.bye)').forEach(f=>{const u=document.getElementById('rlu-'+f.dataset.u),p=u&&u.__pt;if(p&&p[4]<f.offsetTop+f.offsetHeight&&performance.now()-f.__t>400)f.classList.add('bye')});
  let over=false;for(const q of say){const own='rlu-'+q[0].dataset.u;over=rlbSayAt(...q,all.filter(el=>el.id!==own&&!el.classList.contains('co-root')).map(el=>el.__pt).concat(names),S.height)&&!q[0].classList.contains('bye')||over}
  const signs=document.querySelector('.tw-chips');if(signs)signs.classList.toggle('off',over);
  rlbTagRaf=requestAnimationFrame(rlbTags)}
// The name of a skill stands above the health bar. Where the screen ends there, as over a guardian on a phone held sideways, it stands beside the bar; and it keeps clear of the
// turn order, the buttons and, on a phone held sideways, the title (rlbTop: where those are on the stage)
let rlbTop=[];
function rlbBars(S){rlbTop=['#rlb-order','.rlb-top .row',S.height<=500?'.rlb-top>div:first-child':'',S.height<=500||bhTall()?'.tw-chips':''].map(q=>{const e=q&&document.querySelector(q),r=e&&e.getBoundingClientRect();return r&&r.width?[r.left-S.left,r.top-S.top,r.right-S.left,r.bottom-S.top]:null})}
// others: where the bars of the other fighters are. Their faces are right below, and the name slides aside so that it doesn't cover them
function rlbSayAt(f,p,W,wide=f.offsetWidth,high=f.offsetHeight,others=[],H=0){const w=wide/2+6,[order,btns,title,signs]=rlbTop,on=(r,x,y)=>r&&x+w>r[0]&&x-w<r[2]&&y>r[1]&&y-high<r[3];let x=Math.max(w,Math.min(W-w,p[0])),y=p[1]-p[2]-2;
  if(y-high<2){x=Math.min(W-w,p[0]+(p[3]||90)/2+w);y=Math.max(p[1]+2,high+2)}
  if(on(title,x,y))x=title[2]+w;
  if(on(btns,x,y))y=btns[3]+high+4;
  if(on(order,x,y)){if(order[2]+w-x<90)x=order[2]+w;else y=order[3]+high+4}
  if(on(btns,x,y))y=btns[3]+high+4;
  const d=rlbAside(f,x,y,wide,high,others,H,W,(q,v)=>on(btns,q,v)||on(order,q,v)||on(title,q,v),(p[3]||90)/2);x+=d[0];y+=d[1];
  // the Tower's signs: a name goes past them when that is a small step, otherwise they fade for as long as it is there
  if(on(signs,x,y)&&signs[2]+w-x<40)x=signs[2]+w;
  f.style.left=x.toFixed(1)+'px';f.style.top=y.toFixed(1)+'px';return on(signs,x,y)}
// how far to the side a name goes: where it covers the least of the others' faces and bars, but still over a part of its own fighter's bar.
// It glides there, and stays with its place as long as another one isn't clearly better
function rlbAside(f,x,y,wide,high,others,H,W,taken,bar){if(!H)return[0,0];const over=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
  // up: on an upright phone everybody is as large as the picture is wide, not as it is high
  // a boss has a larger face, which counts for more, and next to it a name may go as far as the end of its own fighter's bar
  const up=bhTall(),head=o=>o[5]===null?[1,o[1],1,0]:o[5]?[up?W*.11:H*.085,o[4],up?W*.17:H*.16,3]:[up?W*.075:H*.055,o[1],up?W*.115:H*.1,2],by=v=>others.filter(o=>{const[,t,h]=head(o);return v>o[1]-o[2]&&v-high<Math.max(o[1],t+h)}),was=f.__to||[0,0];
  const cost=(d,e,near)=>{const l=x+d-wide/2,r=l+wide,v=y+e;let n=Math.abs(d)*.004+Math.abs(d-was[0])*.002-e*.004+Math.abs(e-was[1])*.002;
    for(const o of near){const[face,t,tall,much]=head(o);n+=over(l,r,o[0]-face,o[0]+face)/(2*face)*over(v-high,v,t,t+tall)/Math.min(tall,high)*much+over(l,r,o[0]-o[3]/2,o[0]+o[3]/2)/o[3]*over(v-high,v,o[1]-o[2],o[1])/o[2]}return n};
  let to=[0,0],best=1e9;const row=e=>{const v=y+e,near=by(v);if(e&&(v-high<2||taken(x,v)))return;const far=wide/2+bar*(near.some(o=>o[5])?1.15:.6),n=cost(0,e,near);if(n<best){best=n;to=[0,e]}
    if(near.length)for(let d=6;d<=far;d+=6)for(const q of[-d,d]){if(x+q-wide/2<4||x+q+wide/2>W-4||taken(x+q,v))continue;const n=cost(q,e,near);if(n<best){best=n;to=[q,e]}}};
  // on an upright phone the fighters stand close together and there is no room beside them, but there is above them: the name rises until it is clear of the faces and bars
  // (in a group fight one's own champion's name stays below the classmates, or it would look like one of theirs)
  const me=others.some(o=>o[5]===null)&&!document.getElementById('rlu-'+f.dataset.u).matches('.co-pal,.rlboss');
  row(0);if(up&&best>.25)for(let e=-10;e>=-H*(me?.12:.24);e-=10)row(e);
  const now=performance.now(),k=f.__aside==null?1:1-Math.exp((f.__when-now)/90),a=f.__aside||[0,0];f.__to=to;f.__when=now;return f.__aside=[0,1].map(i=>a[i]+(to[i]-a[i])*k)}
// A student may already choose while a boss still walks home. He passes in front of a smaller monster then, and a tap on that one goes to it, not to him
addEventListener('click',e=>{const el=e.isTrusted&&e.detail&&e.target.closest&&e.target.closest('.rlb-u.targetable'),away=u=>typeof BH_AZ!=='undefined'&&(BH_AZ[u.id.slice(4)]||{}).way;if(!el||!away(el))return;
  const to=[...document.querySelectorAll('.rlb-u.targetable')].filter(u=>{if(u===el||away(u))return false;const r=u.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}).sort((a,b)=>b.style.getPropertyValue('--y')-a.style.getPropertyValue('--y'))[0];
  if(to){e.stopImmediatePropagation();e.preventDefault();to.click()}},true);
// the name of the skill, over the fighter who uses it, from the wind-up until the skill is over (and never too short to read)
function rlbSay(uid,text,note,col){const box=document.getElementById('rlb-floats'),el=document.getElementById('rlu-'+uid);if(!box||!el)return;
  rlbHush(uid,true);const f=document.createElement('div');f.className='rlb-say';f.dataset.u=uid;f.__t=performance.now();f.style.setProperty('--uc',col);f.innerHTML=`<b>${esc(text)}</b>${note?`<small>${esc(note)}</small>`:''}`;
  box.appendChild(f);el.classList.add('saying');const p=el.__pt||(q=>q&&[q.x,q.y,20])(rlbPt(uid,'head'));if(p)rlbSayAt(f,p,box.clientWidth)}
const RL_SAYMIN=1500;
function rlbHush(uid,now){document.querySelectorAll('.rlb-say,.rlb-ult').forEach(f=>{if(uid&&f.dataset.u!==uid||f.__bye)return;f.__bye=1;const sp=(rlUI().b||{}).speed||1;
  const go=()=>{f.classList.add('bye');const el=document.getElementById('rlu-'+f.dataset.u);if(el&&!document.querySelector(`.rlb-say:not(.bye)[data-u="${f.dataset.u}"]`))el.classList.remove('saying');setTimeout(()=>f.remove(),220)};
  if(now)go();else setTimeout(go,Math.max(0,RL_SAYMIN/Math.sqrt(sp)-(performance.now()-f.__t)))})}
function rlbFloat(uid,text,cls){const box=document.getElementById('rlb-floats'),p=rlbPt(uid,'head');if(!box||!p)return;const f=document.createElement('span');f.className='rlb-float '+(cls||'');f.textContent=text;const at=document.getElementById('rlu-'+uid).__pt;f.style.left=((at?at[0]:p.x)+vR(-14,14))+'px';f.style.top=(at?at[1]+p.h*.1:p.y)+'px';
  // several texts at once for one fighter stand below each other; after four or so the first places are free again
  const top=[...box.querySelectorAll('.rlb-float')].filter(o=>o.__u===uid&&performance.now()-o.__t<900);f.__u=uid;f.__t=performance.now();box.appendChild(f);
  if(top.length){const low=Math.max(...top.map(o=>o.offsetTop+o.offsetHeight*.82)),gap=low-f.offsetTop;if(gap>0&&gap<120)f.style.top=parseFloat(f.style.top)+gap+'px'}
  setTimeout(()=>f.remove(),1200)}
function rlbShake(big){const c=document.getElementById('rlb-cam');if(!c||STILL)return;c.classList.remove('shake','shake2');void c.offsetWidth;c.classList.add(big?'shake2':'shake')}
function rlbBanner(uid,text,note,col){const box=document.getElementById('rlb-floats');if(!box)return;const w=document.createElement('div');const u=rlUI().b&&rlUI().b.B.find(uid);w.className='rlb-ult'+(u&&u.side?' foe':'');w.dataset.u=uid;w.__t=performance.now();w.style.setProperty('--uc',col);w.innerHTML=`<span>${esc(text)}${note?`<small>${esc(note)}</small>`:''}</span>`;box.appendChild(w)}
// whose turn it is, without showing what his skill will do yet: health, effects and falls change when the blow lands
function rlbTurn(uid){const b=rlUI().b;for(const u of b.B.all()){const el=document.getElementById('rlu-'+u.uid);if(el)el.classList.toggle('turn',u.uid===uid)}}
// champions whose own buffs and healing wait until they are back on their spot
const RL_HOMEBUFF=new Set(['lynx','phx']);
function rlHomeBuff(uid){const u=rlUI().b.B.find(uid);return !!u&&RL_HOMEBUFF.has(u.id)}
function rlbMelee(u,si){if(u.kind==='hero'){const A=typeof RL_ART!=='undefined'&&RL_ART[u.id];if(A&&A.meleeSk)return !!A.meleeSk[si||0];if(A&&A.melee)return true;return u.sk&&RL_H[u.id].role==='def'&&!(A&&A.spell)}return['wolf','treant','golem','crab','drake','leviathan','frostfang','arbiter','wraith','papergolem','slime','owl'].includes(u.id)}
// between two blows: everyone who ran out is back on his own spot, then a short breath, so that you can see who hit whom.
// The breath shrinks less than the rest of the battle at 2x and 3x, or it would be gone
const RL_BREATH=800;
// Is anyone still busy: striking, flinching, running home, or getting up from the floor? This looks at the fighters themselves, so it holds for
// every skill, near or far, and a new one doesn't have to report anything. A tab in the background draws nothing, so nobody waits for it there.
const rlbBusy=()=>!document.hidden&&!!window.RlFig3d&&RlFig3d.busy();
async function rlbSettle(pause=RL_BREATH){if(STILL)return;const b=rlUI().b,sp=b&&b.speed||1;
  let home=typeof rlArenaBack==='undefined';if(!home)Promise.allSettled([...Object.values(rlArenaBack),...Object.values(rlArenaAway)]).then(()=>home=true);
  await null;for(const t0=performance.now();(!home||rlbBusy())&&rlUI().b===b&&performance.now()-t0<9000;)await rlbWait(40); // a figure that hangs must not hold up the battle
  if(pause)await rlbWait(pause/Math.sqrt(sp))}
async function rlbPlay(ev){
  const b=rlUI().b;if(!b)return; // the player left in the middle of a turn
  const B=b.B;let lastEl='light';ev=bhAtOnce(ev,B);
  for(const[at,e]of ev.entries()){
    if(!rlUI().b)return;
    if(e.go)e.go();   // a skill that draws each blow as it lands
    if(e.k!=='act'&&typeof rlSfxEvent==='function')rlSfxEvent(e,B); // realm-battlesound.js
    const own=e.k!=='act'&&e.k!=='fx'&&typeof fxNews==='function'&&fxNews(e,ev[at+1],ev[at-1]); // fire, poison and frost: realm-elemfx.js
    // he will fall in his own turn, to a counter: until that blow lands he is seen alive (rlbSync)
    if(e.k==='act'&&ev.slice(at+1).some(x=>x.k==='counter')&&ev.slice(at+1).some(x=>x.k==='die'&&x.u===e.u))b.owed=e.u;
    if(b.owed!=null&&(e.k==='die'||e.k==='hit')&&e.u===b.owed)b.owed=null;
    if(e.k==='act'){if(ev.slice(0,at).some(x=>x.k==='act'))await rlbSettle();if(!rlUI().b)return;if(typeof rlSfxEvent==='function')rlSfxEvent(e,B);if(window.RlFig3d&&RlFig3d.dodges)RlFig3d.dodges(e.dg||[]);
      const u=B.find(e.u),s=u.sk[e.s],el=document.getElementById('rlu-'+e.u),spr=el&&el.querySelector('.rlb-spr');lastEl=u.el;b.actor=e.u;if(s.res){b.rezPend=new Set(e.t.filter(t=>{const x=document.getElementById('rlu-'+t);return x&&x.classList.contains('dead')}))}rlbTurn(e.u);
      const foe=s.tg==='e1'||s.tg==='eA',ult=e.s===(u.tale?3:2),col=RL_EL[u.el].c,src=rlbPt(e.u);
      const half=e.p<1?`${Math.round(e.p*100)}% power`:e.p>1?`+${Math.round((e.p-1)*100)}% power`:'';rlbHush();if(!ult||STILL)rlbSay(e.u,s.n,half,col);
      if(ult&&!STILL){const d=document.getElementById('rlb-dim');if(d){d.classList.remove('on');void d.offsetWidth;d.classList.add('on')}rlbBanner(e.u,s.n,half,col);await rlbDelay(380)}
      // champions play their 3D arena skills (realm-arenafx.js)
      if(typeof rlArenaSkill==='function'&&await rlArenaSkill(u,e,ev.slice(at+1))){}
      else if(foe&&s.m>0&&rlbMelee(u,e.s)&&s.tg==='e1'&&spr){const tp=rlbPt(e.t[0]);if(tp&&src){spr.dataset.sk=e.s;const dx=tp.x-src.x+(tp.x<src.x?.5:-.5)*tp.w,dy=(tp.y-src.y)*.86;spr.style.setProperty('--dx',dx+'px');spr.style.setProperty('--dy',dy+'px');const wind=typeof rlArtWind==='function'?rlArtWind(u):0;rlbDash(e.u,true,dx,dy);await rlbDelay(230+wind);if(!(typeof rlArtMelee==='function'&&rlArtMelee(u,tp,ult,e.s)))vfxBurst(tp.x,tp.y,u.el,22,1.2);rlbShake(false);setTimeout(()=>rlbDash(e.u,false),wind?320/b.speed:120)}}
      else if(foe&&s.m>0){const AS=u.kind==='hero'&&typeof rlArtSpell==='function'?rlArtSpell(u):null;if(spr){spr.dataset.sk=e.s;spr.classList.remove('cast');void spr.offsetWidth;spr.classList.add('cast')}if(src&&!AS)vfxCharge(src.x,src.y,u.el,.28/b.speed);await rlbDelay(240+(u.kind==='hero'&&typeof rlArtLead==='function'?rlArtLead(u.id):0));
        if(AS)await rlArtFire(AS,e,s,ult);
        else if(s.tg==='eA'){const pts=e.t.map(t=>rlbPt(t)).filter(Boolean);await vfxAoe(u.el,pts)}
        else{const tp=rlbPt(e.t[0]);if(tp&&src){const n=Math.min(3,s.h||1);for(let i=0;i<n;i++){const p=vfxShot(src.x,src.y-10,tp.x,tp.y,u.el,ult);if(i===n-1)await p;else await rlbDelay(90)}}}}
      else{const AS=u.kind==='hero'&&typeof rlArtSpell==='function'?rlArtSpell(u):null,ASup=AS&&AS.support&&rlArtSupport;if(spr){spr.dataset.sk=e.s;spr.classList.remove('cast');void spr.offsetWidth;spr.classList.add('cast')}if(src&&!ASup)vfxCharge(src.x,src.y,u.el,.28/b.speed);await rlbDelay(260+(u.kind==='hero'&&typeof rlArtLead==='function'?rlArtLead(u.id):0));
        if(ASup)await rlArtSupport(AS,e,s);
        e.t.forEach(t=>{const tp=rlbPt(t);if(!tp)return;if(ASup){const te=document.getElementById('rlu-'+t);if(te){te.classList.add('blessed');setTimeout(()=>te.classList.remove('blessed'),650)}return}const heal=s.fx.some(f=>f[0]==='heal'||f[0]==='healT'||f[0]==='revive');if(heal)vfxHeal(tp.x,tp.y);else vfxAura(tp.x,tp.y,col,true);const te=document.getElementById('rlu-'+t);if(te){te.classList.add('blessed');setTimeout(()=>te.classList.remove('blessed'),650)}});await rlbDelay(260)}
      await rlbDelay(60)}
    else if(e.k==='hit'){const el=document.getElementById('rlu-'+e.u);if(el){el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')}
      if(e.dot&&!own){const p=rlbPt(e.u);if(p)vfxBurst(p.x,p.y,'fire',8,.6)}
      rlbFloat(e.u,(e.dot?'':'−')+rlNum(e.v)+(e.crit?'!':''),e.dot?'dot':e.crit?'crit':'dmg');if(e.crit)rlbShake(true);if(e.adv>0)rlbFloat(e.u,'Strong','adv');if(e.adv<0)rlbFloat(e.u,'Weak','weak');rlbSync();if(!e.now)await rlbDelay(e.gap||(e.crit?230:150))}
    else if(e.k==='heal'){const show=()=>{rlbFloat(e.u,'+'+rlNum(e.v),'heal');const p=rlbPt(e.u);if(p)vfxHeal(p.x,p.y)},back=e.u===b.actor&&rlHomeBuff(e.u)&&typeof rlArenaBack!=='undefined'&&rlArenaBack[e.u];if(back)back.then(()=>{if(rlUI().b===b)show()});else show();rlbSync();if(!back)await rlbDelay(110)}
    else if(e.k==='fx'){const F=RL_FX[e.f],show=()=>{const p=rlbPt(e.u);rlbFloat(e.u,F.n,F.buff?'buff':'debuff');if(p&&!(typeof fxNews==='function'&&fxNews(e))){if(e.f==='shield')vfxP({x:p.x,y:p.y,life:.5,s:p.w*.45,grow:20,c:'#9fd6ff',shape:'shock'});else vfxAura(p.x,p.y,F.c,!!F.buff)}};
      // a champion's own shield (or any own buff, for those in RL_HOMEBUFF) shows once he is back on his own spot, not beside the target
      const back=(e.f==='shield'||F.buff&&rlHomeBuff(e.u))&&e.u===b.actor&&typeof rlArenaBack!=='undefined'&&rlArenaBack[e.u];if(back)back.then(()=>{if(rlUI().b===b)show()});else show();rlbSync();if(!back&&!e.now)await rlbDelay(150)}
    else if(e.k==='resist'){rlbFloat(e.u,'Resisted','muted');await rlbDelay(90)}
    else if(e.k==='die'){const u=B.find(e.u),p=rlbPt(e.u);if(u&&u.side===1){b.kills.push(u.el);b.mons.push(u.id)};if(p){vfxBurst(p.x,p.y,u?u.el:'dark',30,1.3);for(let i=0;i<20;i++)vfxP({x:p.x+vR(-p.w/3,p.w/3),y:p.y+vR(-p.h/3,p.h/3),vy:vR(-90,-30),life:vR(.6,1.1),s:vR(2,4),c:'#e8e0ff',glow:false})}rlbSync();await rlbDelay(320)}
    else if(e.k==='revive'){if(b.rezPend)b.rezPend.delete(e.u);const p=rlbPt(e.u);if(p){vfxAoe('light',[p])}rlbFloat(e.u,'Revived','heal');rlbSync();await rlbDelay(260)}
    else if(e.k==='atb'){const show=()=>rlbFloat(e.u,(e.v>0?'+':'')+e.v+'% turn',e.v>0?'buff':'debuff'),back=e.v>0&&e.u===b.actor&&rlHomeBuff(e.u)&&typeof rlArenaBack!=='undefined'&&rlArenaBack[e.u];if(back)back.then(()=>rlbDelay(320)).then(()=>{if(rlUI().b===b)show()});else show();rlbSync();if(!back)await rlbDelay(90)}
    else if(e.k==='skip'){rlbFloat(e.u,'Stunned','debuff');await rlbDelay(340)}
    else if(e.k==='held'){rlbFloat(e.u,'Held on!','buff');const p=rlbPt(e.u);if(p)vfxAura(p.x,p.y,'#a8dcff',true);rlbSync();await rlbDelay(260)}
    else if(e.k==='ready'){rlbFloat(e.u,'Skills ready!','buff');const p=rlbPt(e.u);if(p)vfxAura(p.x,p.y,'#e8c88a',true);rlbSync();await rlbDelay(200)}
    else if(e.k==='counter'){rlbFloat(e.u,'Counter!','buff');await rlbDelay(160)}
    else if(e.k==='again'){rlbFloat(e.u,'Again!','buff');await rlbDelay(160)}
    else if(e.k==='toxic'){rlbFloat(e.u,'☠'.repeat(Math.min(5,e.v))+' Toxic burst!','crit');const p=rlbPt(e.u);if(p&&!own){vfxP({x:p.x,y:p.y,life:.45,s:10,grow:240,c:'#b6e83a',shape:'shock'});for(let i=0;i<10*e.v;i++){const a=Math.random()*6.283,v=vR(60,220);vfxP({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,ay:200,life:vR(.4,.8),s:vR(3,7),c:rlRand(['#eaffb0','#b6e83a','#6aa020'])})}}await rlbDelay(200)}
    else if(e.k==='ptick'){const p=rlbPt(e.u);if(p&&!own)for(let i=0;i<6+e.v*3;i++)vfxP({x:p.x+vR(-p.w/3,p.w/3),y:p.y+vR(-p.h/4,p.h/4),vy:vR(-90,-30),life:vR(.4,.8),s:vR(3,6),c:rlRand(['#eaffb0','#b6e83a','#6aa020'])});await rlbDelay(60)}
    else if(e.k==='reborn'){rlbFloat(e.u,'Reborn!','heal');const p=rlbPt(e.u);if(p){vfxP({x:p.x,y:p.y,life:.6,s:12,grow:280,c:'#ffb347',shape:'shock'});for(let i=0;i<40;i++)vfxP({x:p.x+vR(-p.w/3,p.w/3),y:p.y+p.h*.4,vx:vR(-60,60),vy:vR(-380,-140),life:vR(.5,1),s:vR(3,7),c:rlRand(['#ffffff','#fff1c0','#ff9a2a','#c42a10'])})}rlbSync();await rlbDelay(420)}
    else if(e.k==='rift'){rlbFloat(e.u,'✧'.repeat(e.v)+' Rift!','crit');const p=rlbPt(e.u);if(p){vfxP({x:p.x,y:p.y,life:.4,s:10,grow:240,c:'#a98bff',shape:'shock'});for(let i=0;i<8*e.v;i++){const a=Math.random()*6.283,v=vR(80,240);vfxP({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:vR(.4,.7),s:vR(3,6),c:rlRand(['#ffffff','#ece4ff','#a98bff']),shape:'star',vr:4})}}await rlbDelay(180)}
    else if(e.k==='zap'){rlbFloat(e.u,'Discharge!','crit');const p=rlbPt(e.u);if(p){vfxP({x:p.x,y:p.y,life:.4,s:10,grow:260,c:'#ffd23a',shape:'shock'});for(let i=0;i<5;i++){let x=p.x+vR(-20,20),y=p.y-p.h*.8;for(let j=0;j<7;j++){const nx=x+vR(-14,14),ny=y+p.h*.25;for(let k=0;k<4;k++)vfxP({x:x+(nx-x)*k/4,y:y+(ny-y)*k/4,life:.25,s:3,c:'#fff3b0'});x=nx;y=ny}}}rlbShake(true);await rlbDelay(200)}
    else if(e.k==='rope'){rlbFloat(e.u,'Rope burn','debuff');await rlbDelay(160)}
    else if(e.k==='bound'){rlbFloat(e.u,'Bound!','muted');await rlbDelay(120)}
    else if(e.k==='iced'){rlbFloat(e.u,'Frozen','debuff');await rlbDelay(340)}
    else if(e.k==='lost'){rlbFloat(e.u,'No target!','muted');await rlbDelay(300)}
    else if(e.k==='miss'){if(e.dg){if(window.RlFig3d&&RlFig3d.slip)RlFig3d.slip(e.u,true);rlbFloat(e.u,'Dodged!','dodge');await rlbDelay(260)}else{rlbFloat(e.u,'Miss!','muted');await rlbDelay(140)}}
    else if(e.k==='doze'){rlbFloat(e.u,'Zzz… dozed off','debuff');await rlbDelay(340)}
    else if(e.k==='tempo'){rlbFloat(e.u,e.v?('♪'.repeat(e.v)+' Tempo '+e.v):'Crescendo!',e.v?'buff':'crit');await rlbDelay(e.v?120:220)}
    else if(e.k==='frozen'){rlbFloat(e.u,'Frozen!','crit');const p=rlbPt(e.u);if(p&&!own){vfxP({x:p.x,y:p.y,life:.5,s:10,grow:240,c:'#bfe4ff',shape:'shock'});for(let i=0;i<22;i++){const a=Math.random()*6.283,v=vR(60,200);vfxP({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:vR(.4,.8),s:vR(3,6),c:rlRand(['#ffffff','#bfe4ff','#7cc4ff']),shape:'dia',vr:4})}}rlbShake(true);await rlbDelay(260)}
    else if(e.k==='guarded'){rlbFloat(e.g,'Guard!','buff');const a=rlbPt(e.u),g=rlbPt(e.g);if(a&&g){for(let i=0;i<14;i++){const k=i/14;vfxP({x:a.x+(g.x-a.x)*k,y:a.y+(g.y-a.y)*k-Math.sin(k*Math.PI)*40,vy:vR(-40,-10),life:vR(.3,.6),s:vR(2,4),c:rlRand(RL_VP.turtle||RL_VP.light)})}}await rlbDelay(120)}
    else if(e.k==='det'){rlbFloat(e.u,'Detonate!','crit');const p=rlbPt(e.u);if(p&&!own){vfxBurst(p.x,p.y,'fox',40,1.6);vfxP({x:p.x,y:p.y,life:.45,s:10,grow:320,c:'#ffb347',shape:'shock'})}rlbShake(true);await rlbDelay(260)}
    else if(e.k==='cleanse'||e.k==='strip'){rlbFloat(e.u,e.k==='cleanse'?'Cleansed':'Buffs removed',e.k==='cleanse'?'buff':'debuff');const p=rlbPt(e.u);if(p)vfxAura(p.x,p.y,e.k==='cleanse'?'#ffffff':'#ff4d6d',e.k==='cleanse');rlbSync();await rlbDelay(130)}
    else if(e.k==='wave'){await rlbDelay(520);const f=document.getElementById('rlb-floats');if(f){const w=document.createElement('div');w.className='rlb-banner';w.textContent=`Wave ${e.n+1}`;f.appendChild(w);setTimeout(()=>w.remove(),1300)}rlbBuild(1);await rlbReady;await rlbDelay(800)}
    // a champion who fell last is seen sinking to his knees until his head has dropped, before the result covers him
    else if(e.k==='end'&&e.r!=='win'){const q=ev.slice(0,at).reverse().find(x=>x.k==='die'),u=q&&B.find(q.u);if(u&&u.kind==='hero')await rlbDelay(1200)}
    else if(e.k==='end'&&e.r==='win'){const st=document.getElementById('rlb-stage');if(st){const S=st.getBoundingClientRect();for(let i=0;i<70;i++)vfxP({x:vR(0,S.width),y:-10,vx:vR(-40,40),vy:vR(120,260),life:vR(1.4,2.4),s:vR(4,7),c:rlRand(['#ffd60a','#38d39f','#4aa8ff','#ff7eb6','#fff']),shape:'sq',vr:vR(-8,8),glow:false})}
      // the monster who fell last is seen falling before the result covers him; a captain, a guardian or a boss lies there a moment longer
      const q=ev.slice(0,at).reverse().find(x=>x.k==='die'),u=q&&B.find(q.u);if(u&&u.side)await rlbDelay(u.kind==='hero'?1200:u.boss||u.elite?1100:900)}
    else if(e.k==='fxgone')rlbSync();
  }
  b.owed=null;rlbHush();rlbSync();
}
window.addEventListener('resize',()=>{if(VFX.cv)vfxSize()});

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rlb-u.iced .rlb-spr{filter:grayscale(.75) brightness(1.22) contrast(.92) drop-shadow(0 0 2px #fff) drop-shadow(0 0 7px #8fd0ff)}
.rlb{position:fixed;inset:0;z-index:45;display:block;background:#120f19;--rt:64px;--rb:112px}
html:has(#rlb){overflow:hidden}
.rlb-stage{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#120f19;user-select:none}
.rlb-cam{position:absolute;inset:0;transform-origin:50% 70%}
.rlb-bg{position:absolute;left:-3%;right:-3%;top:-42%;height:146%}
.rlb-units{position:absolute;inset:var(--rt) 0 var(--rb);container-type:size}
#rlb-vfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:150}
.rlb-floats{position:absolute;inset:0;pointer-events:none;z-index:200}
.rlb-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 60%,transparent 20%,rgba(0,0,0,.65));opacity:0;pointer-events:none;z-index:140}
.rlb-dim.on{animation:rlDim 1.3s ease-out}@keyframes rlDim{15%,60%{opacity:1}100%{opacity:0}}
.rlb-u{position:absolute;left:calc(var(--x)*1%);top:calc(var(--y)*1%);z-index:var(--y);--h:min(31cqh,15.2cqw);height:calc(var(--h)*var(--s));aspect-ratio:1/1;transform:translate(-50%,-100%);transform-origin:0 0;cursor:default}
.rlb-spr{position:absolute;inset:0;transition:transform .22s cubic-bezier(.3,.7,.3,1),filter .3s,opacity .5s}
.rlb-spr svg{width:100%;height:100%;display:block;overflow:visible}
.rlb-u.e .rlb-spr svg{transform:scaleX(-1)}
.rlb-u.hero.e .rlb-spr svg{transform:none}
.rlb-u.a .rlb-spr{animation:rlBreathe 2.6s ease-in-out infinite;animation-delay:var(--d)}
.rlb-u.mon .rlb-spr{animation:rlHover 2.2s ease-in-out infinite;animation-delay:var(--d)}
@keyframes rlBreathe{50%{transform:translateY(-1.5%) scaleY(1.01)}}
@keyframes rlHover{50%{transform:translateY(-3%)}}
.rlb-shadow{position:absolute;left:12%;right:12%;bottom:-3%;height:8%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent)}
.rlb-ring{position:absolute;left:-6%;right:-6%;bottom:-6%;height:14%;border-radius:50%;border:3px solid transparent;opacity:0;transition:opacity .2s}
.rlb-u.turn .rlb-ring{opacity:1;border-color:#ffd60a;box-shadow:0 0 20px #ffd60a,inset 0 0 14px #ffd60a;animation:rlRing 1.2s ease-in-out infinite}
.rlb-u.targetable{cursor:pointer}
/* while a target is chosen, only those who can be chosen take the tap: a champion on his way home may stand right in front of a captain. Their place is a little larger than their square, for wings, tails and thumbs */
.rlb-units:has(.targetable) .rlb-u:not(.targetable){pointer-events:none}.rlb-u.targetable::before{content:'';position:absolute;inset:-14% -22% -4%}
.rlb-u.targetable .rlb-ring{opacity:1;border-color:#ff4d6d;box-shadow:0 0 18px #ff4d6d;animation:rlRing .9s ease-in-out infinite}
.rlb-u.targetable:hover .rlb-spr{filter:brightness(1.25) drop-shadow(0 0 10px #ff4d6d)}
/* one of their own, to heal or protect: green */
.rlb-u.targetable:not(.e) .rlb-ring{border-color:#34d378;box-shadow:0 0 18px #34d378}.rlb-u.targetable:not(.e):hover .rlb-spr{filter:brightness(1.25) drop-shadow(0 0 10px #34d378)}
@keyframes rlRing{50%{transform:scale(1.08)}}
.rlb-tag{position:absolute;left:50%;bottom:100%;transform:translate(-50%,-4px);width:clamp(64px,58%,130px);display:flex;flex-direction:column;gap:2px;pointer-events:none}
.rlb-nm{opacity:0;transition:opacity .15s;display:flex;gap:4px;align-items:center;justify-content:center;font-size:12px;line-height:1;text-shadow:0 1px 3px #000;white-space:nowrap}.rlb-nm b{overflow:hidden;text-overflow:ellipsis;max-width:110px}.rlb-nm .rl-elc{width:15px;height:15px}.rlb-nm .rl-elc svg{width:10px;height:10px}.rlb-nm .num{opacity:.75}
.rlb-hp{position:relative;height:10px;background:#2a0d14;border-radius:5px;overflow:hidden;border:1px solid rgba(0,0,0,.7);box-shadow:0 2px 6px rgba(0,0,0,.5)}
.rlb-hp .hp{position:absolute;inset:0 auto 0 0;background:linear-gradient(180deg,#5ef0b0,#1f9d6a);transition:width .35s}.rlb-hp .hp.low{background:linear-gradient(180deg,#ff8a9a,#c42a44)}
.rlb-u.e .rlb-hp .hp{background:linear-gradient(180deg,#ff8a9a,#c42a44)}
.rlb-hp .sh{position:absolute;inset:0 auto 0 0;background:repeating-linear-gradient(45deg,rgba(159,214,255,.85) 0 4px,rgba(159,214,255,.5) 4px 8px);transition:width .35s}
.rlb-hp span{position:absolute;inset:0;display:grid;place-items:center;font-size:9px;font-weight:800;text-shadow:0 1px 2px #000;line-height:1}
.rlb-u.turn .rlb-nm,.rlb-u.targetable .rlb-nm,.rlb-u:hover .rlb-nm,.rlb-u.rlboss .rlb-nm{opacity:1}
.rlb-tag,.rlb-say{transition:translate .22s cubic-bezier(.3,.7,.3,1),opacity .2s}
.rlb-tag.away{opacity:0;transition-duration:.12s}
.rlb-tag.on{left:0;top:0;bottom:auto!important;padding-bottom:4px}
.rlb-chips{--c:26px;display:flex;gap:3px;justify-content:center;flex-wrap:wrap-reverse;align-self:center;width:max-content;max-width:calc(var(--c)*4 + 9px)}.rlb-chips.many{--c:22px;max-width:calc(var(--c)*5 + 12px)}
.rlb-fx{position:relative;width:var(--c);height:var(--c);box-sizing:border-box;display:grid;place-items:center;background:color-mix(in srgb,var(--fc) 45%,#140c1a);border:2px solid #ff3b52;border-radius:4px;box-shadow:0 0 0 1px #000,0 2px 5px rgba(0,0,0,.6)}
.rlb-fx.up{border-color:#3ee08f;border-radius:50%}
.rlb-fx svg{width:86%;height:86%;display:block;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 0 rgba(0,0,0,.7))}.rlb-fx .ar{stroke-width:3.2;stroke:#ff8a9a}.rlb-fx.up .ar{stroke:#7dffb8}
.rlb-fx img{width:100%;height:100%;display:block}.rlb-fx .pa{position:absolute;right:9%;top:7%;width:32%;height:40%;overflow:visible;fill:#7dffb8;stroke:#062b19;stroke-width:1.6;paint-order:stroke;stroke-linejoin:round;filter:none}
.rlb-fx b,.rlb-fx i{position:absolute;font:700 11px/12px var(--body);color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 0 3px #000}.rlb-fx b{top:-5px;left:-4px;min-width:12px;text-align:center;background:#ff3b52;border-radius:6px;padding:0 2px;font-size:10px}.rlb-fx.up b{background:#1f9d6a}
.rlb-fx i{right:-3px;bottom:-4px;font-style:normal}
.rl-skfx{--c:22px;display:flex;gap:4px;position:absolute;right:8px;bottom:7px;pointer-events:none}
.rl-skfx.named{position:static;flex-wrap:wrap;gap:4px 12px;margin:3px 0;font-size:13px;font-weight:600}.rl-skfx.named>span{display:inline-flex;align-items:center;gap:5px}
@media(max-width:1000px){.rlb-sk .rl-skfx{--c:18px;gap:2px;right:5px;bottom:5px}.rlb-sk .rl-skfx.n3{--c:15px;gap:1px;right:3px}}
@media(max-width:700px){.rlb-sk .rl-skfx{--c:17px;top:6px;right:4px;bottom:auto;height:38px;flex-flow:column wrap-reverse;align-content:flex-start}.rlb-sk .rl-skfx.n3{--c:14px;height:46px}}
.rlb-fx.new{animation:rlFxIn .5s cubic-bezier(.2,1.6,.4,1)}@keyframes rlFxIn{0%{transform:scale(2.2);opacity:0}45%{transform:scale(1.5);opacity:1}}
.rlb-u.rlboss .rlb-tag{width:clamp(110px,62%,240px)}.rlb-u.rlboss .rlb-hp{height:14px}
.rlb-u.wait{visibility:hidden}.rlb-u.wait .rlb-spr{animation:none!important}
.rlb-u.enter.a .rlb-spr{animation:rlEnterL .7s cubic-bezier(.2,.8,.3,1) backwards}.rlb-u.enter.e .rlb-spr{animation:rlEnterR .7s cubic-bezier(.2,.8,.3,1) backwards}
@keyframes rlEnterL{from{transform:translateX(-160%);opacity:0}}@keyframes rlEnterR{from{transform:translateX(160%);opacity:0}}
.rlb-spr.dash{transform:translate(var(--dx),var(--dy)) scale(1.08)!important;animation:none!important;z-index:300}
.rlb-spr.cast{animation:rlCast .5s ease-out!important}@keyframes rlCast{30%{transform:translateY(-8%) scale(1.05);filter:brightness(1.4) drop-shadow(0 0 14px #fff)}}
.rlb-u.hit .rlb-spr{animation:rlHitB .32s!important}@keyframes rlHitB{20%{transform:translateX(var(--kb,-7%));filter:brightness(3) saturate(0)}60%{transform:translateX(calc(var(--kb,-7%) * -.4))}}
.rlb-u.e{--kb:7%}
.rlb-u.blessed .rlb-spr{filter:drop-shadow(0 0 14px #5ef0b0) brightness(1.15)}
.rlb-u.stunned .rlb-spr::after{content:"✦ ✦ ✦";position:absolute;left:0;right:0;top:-2%;text-align:center;color:#ffd60a;font-size:14px;letter-spacing:4px;animation:rlSpin 1.2s linear infinite;text-shadow:0 0 6px #ffd60a}
.rlb-u.dead .rlb-spr{opacity:0;transform:translateY(8%) scale(.9);filter:grayscale(1) brightness(.4);animation:none!important;transition:opacity .7s .1s,transform .7s,filter .4s}
.rlb-u.dead .rlb-tag,.rlb-u.dead .rlb-shadow{opacity:0;transition:opacity .4s}
.rlb-u.knees.dead .rlb-shadow{transition:opacity calc(.5s*var(--dn,1)) calc(1.5s*var(--dn,1))}
.rlb-u.dead.targetable .rlb-spr{opacity:.45;filter:grayscale(1) brightness(.8)}.rlb-u.dead.targetable{cursor:pointer}
.rlb-cam.shake{animation:rlShake .3s}.rlb-cam.shake2{animation:rlShake2 .42s}
@keyframes rlShake{20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}}
@keyframes rlShake2{10%{transform:translate(-9px,5px) scale(1.02)}30%{transform:translate(9px,-6px) scale(1.02)}50%{transform:translate(-7px,4px)}70%{transform:translate(5px,-2px)}90%{transform:translate(-2px,1px)}}
.rlb-float{position:absolute;transform:translateX(-50%);font-family:var(--display);font-size:24px;pointer-events:none;text-shadow:0 2px 0 #000,0 0 10px rgba(0,0,0,.8);animation:rlRise 1.1s ease-out forwards;white-space:nowrap}
.rlb-float.crit{color:#ffb800;font-size:34px}.rlb-float.dodge{color:#e9dcff;font-size:24px}.rlb-float.dmg{color:#fff}.rlb-float.dot{color:#ff8a3d;font-size:18px}.rlb-float.heal{color:#5ef0b0}.rlb-float.buff{color:#7ab8ff;font-size:15px}.rlb-float.debuff{color:#ff7a8f;font-size:15px}.rlb-float.adv{color:#ffd60a;font-size:13px;margin-top:26px}.rlb-float.weak{color:#c9bfd6;font-size:13px;margin-top:26px}.rlb-float.muted{color:#c9bfd6;font-size:14px}
@keyframes rlRise{0%{transform:translate(-50%,8px) scale(.7);opacity:0}15%{transform:translate(-50%,0) scale(1.12);opacity:1}100%{transform:translate(-50%,-40px);opacity:0}}
.rlb-say{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;white-space:nowrap;animation:rlSay .2s cubic-bezier(.2,1.5,.4,1)}
.rlb-say b{font-family:var(--display);font-weight:700;font-synthesis:none;font-size:clamp(19px,1.9vw,30px);line-height:1.15;letter-spacing:.03em;color:#fff;padding:3px 12px 4px;border-radius:8px;background:color-mix(in srgb,var(--uc) 38%,rgba(12,9,18,.94));box-shadow:0 0 0 2px var(--uc),0 3px 10px rgba(0,0,0,.6);text-shadow:0 2px 0 rgba(0,0,0,.7)}
.rlb-say small,.rlb-ult small{font:700 12px/1.3 var(--body);color:#ffd60a;letter-spacing:0;text-transform:none;text-shadow:0 1px 2px #000,0 0 4px #000}
.rlb-say.bye,.rlb-ult.bye{opacity:0}@keyframes rlSay{from{transform:translate(-50%,-80%) scale(.7);opacity:0}}
.rlb-u.saying .rlb-nm{opacity:0!important}
.rlb-ult{position:absolute;left:0;right:0;top:calc(var(--rt) + 1%);display:grid;place-items:center;animation:rlUlt .35s cubic-bezier(.2,.8,.3,1);transition:opacity .2s}
.rlb-ult span{display:grid;justify-items:center;font-family:var(--display);font-weight:700;font-synthesis:none;font-size:clamp(28px,4.4vw,56px);line-height:1.15;letter-spacing:.05em;text-transform:uppercase;text-align:center;color:#fff;padding:5px 60px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--uc) 70%,#000) 22% 78%,transparent);text-shadow:0 3px 0 rgba(0,0,0,.6),0 0 18px var(--uc)}
@keyframes rlUlt{0%{transform:translateX(-40%) skewX(-12deg);opacity:0}}
.rlb-banner{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--display);font-size:60px;color:#fff;text-shadow:0 0 30px #000,0 4px 0 #000;animation:rlBanner 1.3s ease-out forwards}
@media(max-aspect-ratio:1/1){.rlb{--rt:124px;--rb:168px}.rlb-u{left:calc(var(--px)*1%);top:calc(var(--py)*1%);z-index:var(--py);--h:min(21cqh,33cqw)}.rlb-bg{top:-66%;height:170%}.k-wind .rlb-bg{top:-54%;height:158%}}
@media(max-height:500px){.rlb{--rt:52px;--rb:90px}.rlb-chips{--c:20px;gap:2px}.rlb-chips.many{--c:17px}.rlb-say b{font-size:17px;padding:2px 8px 3px}.rlb-ult span{font-size:28px}
/* big words stand beside the middle, where the boss is: a champion's at the right under the buttons, an enemy's at the left under the turn order (in a group fight there is none; the Tower's signs hide while they show) */
.rlb .rlb-ult:not(.foe){left:auto;top:42px}.rlb .rlb-ult:not(.foe) span{font-size:24px;padding:3px 14px 3px 34px;background:linear-gradient(270deg,color-mix(in srgb,var(--uc) 70%,#000) 70%,transparent)}
.rlb .rlb-ult.foe{top:68px;right:auto}.rlb.co .rlb-ult.foe{top:36px}.rlb .rlb-ult.foe span{font-size:24px;padding:4px 34px 4px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--uc) 70%,#000) 70%,transparent)}}
@media(max-width:700px){.rlb-nm b{max-width:64px}.rlb-nm{font-size:10px}.rlb-hp{height:7px}.rlb-hp span{display:none}.rlb-chips{--c:20px;gap:2px}.rlb-chips.many{--c:17px}.rlb-fx{border-width:1.5px}.rlb-fx i{font-size:9px;line-height:10px}.rlb-fx b{font-size:9px;line-height:10px;min-width:10px}.rlb-say b{font-size:17px;padding:2px 8px 3px}.rlb-ult span{padding:4px 24px}.rlb-float{font-size:18px}.rlb-float.crit{font-size:24px}}
@media(prefers-reduced-motion:reduce){.rlb *{animation:none!important;transition:none!important}}
`;document.head.appendChild(st)})();

/* ---------- the tidy battle screen (Beautify, Dec 23, 2026): one block for laptop, upright and sideways phones ---------- */
(function(){const st=document.createElement('style');st.textContent=`
/* top bar: every control has the same height, the next fighter is the largest face */
.rlb .rlb-top .row{gap:8px;flex-wrap:nowrap}.rlb .rlb-top .row>:is(.btn,.rlm-b,.rlb-speed){box-sizing:border-box;height:36px}.rlb .rlb-top .rlm-b{width:36px}.rlb .rlb-top .btn{padding:0 14px;white-space:nowrap}
.rlb .rlb-speed{align-items:stretch}.rlb .rlb-speed button{min-width:42px;padding:0 10px}
@media(max-width:380px){.rlb .rlb-top .btn{padding:0 10px}.rlb .rlb-speed button{min-width:36px;padding:0 6px}}
.rlb .rlb-order{gap:5px}.rlb .rlb-order .muted{font-size:14px;margin-right:3px}.rlb .rlb-oc{width:32px;box-sizing:border-box}.rlb .rlb-order .muted+.rlb-oc{width:42px;box-shadow:0 0 0 2px #ffd60a}
/* health bars: thick enough to read the number; a champion in danger turns orange, so nobody takes him for a monster */
.rlb .rlb-tag{gap:3px}.rlb .rlb-hp{height:14px;border-radius:7px;border-color:#000c;box-shadow:0 0 0 1px #ffffff2e,0 2px 6px #0008}.rlb .rlb-hp span{font-size:11px;letter-spacing:.02em;text-shadow:0 0 2px #000,0 0 2px #000,0 1px 2px #000}
.rlb .rlb-u.a .rlb-hp .hp.low{background:linear-gradient(180deg,#ffc46b,#d9760f)}.rlb .rlb-u.rlboss .rlb-hp{height:18px;border-radius:9px}.rlb .rlb-u.rlboss .rlb-hp span{font-size:13px}
.rlb .rlb-nm{align-self:center;padding:0 8px;line-height:1.4;border-radius:10px;background:#0c0912b8;text-shadow:none}.rlb .rlb-nm .num{opacity:1;color:#cfc8de}.rlb .rlb-u.rlboss .rlb-nm b{max-width:170px}
/* effects: the turns left stand on their own dark plate, clear of the next icon */
.rlb .rlb-chips{gap:4px 6px;max-width:calc(var(--c)*4 + 18px)}.rlb .rlb-chips.many{max-width:calc(var(--c)*5 + 24px)}
.rlb .rlb-chips .rlb-fx i{right:-5px;bottom:-4px;min-width:13px;box-sizing:border-box;padding:0 2px;border-radius:5px;background:#0c0912e6;text-align:center;text-shadow:none;font-size:10.5px;line-height:12px}
@media(min-width:701px){.rlb .rlb-who{flex:0 0 240px;max-width:none}}
/* skill buttons: picture, name, cost; the key at the top right, the effects at the bottom right */
.rlb .rlb-sk.ic{min-height:62px;padding:7px 34px 7px 66px}.rlb .rlb-sk b{font-size:15px}.rlb .rlb-sk .st{display:flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap;align-self:flex-start}.rlb .rlb-sk .cost{display:inline-flex;align-items:center;gap:6px;margin:0}.rlb .rlb-sk .cost::after{content:attr(aria-label)}
.rlb .rlb-sk.ic kbd{left:auto;right:7px;top:7px;bottom:auto;width:18px;height:18px;font-size:10.5px;background:#ffffff1f}
.rlb .rlb-sk .rl-skfx{right:7px;bottom:6px}.rlb .rlb-sk .rl-skic .ult{box-shadow:none}
.rlb .rlb-sk:disabled{opacity:.62}
/* the question fills its side of the window. Never display:grid or flex on .q: it tears fractions apart */
@media(min-width:701px),(max-height:500px){.rlb-mathov .rlb-mg{grid-template-rows:auto auto max-content}.rlb-mathov .rlb-mg>.choices{grid-auto-rows:1fr}}.rlb-mathov .rlb-mg>.q{align-content:center;margin:0}.rlb-mathov .rlb-note{text-align:center}
/* victory and defeat: only the window speaks */
.rlb:has(.rlb-res) :is(.rlb-order,.rlb-tag,.tw-chips,.rlb-top .row){visibility:hidden}
.rlb .rlb-panel:has(.rlb-res){padding:20px 22px 0;background:#16131df7}
.rlb-res{gap:14px}.rlb-res h2{margin:0;line-height:1}.rlb-res p{margin:0;text-wrap:balance}.rlb .rlb-panel:has(.rl-ritems){width:min(850px,calc(100% - 24px))}
.rlb-res>.row:last-child{position:sticky;bottom:0;z-index:2;align-self:stretch;margin:0 -22px;padding:12px 22px 16px;background:#16131d;justify-content:center;gap:10px}.rlb-res>.row:last-child .btn{min-width:130px}
:is(.rlb-res,.rl-card) .rl-ritems{gap:8px}:is(.rlb-res,.rl-card) .rl-ritem{box-sizing:border-box;width:108px;min-width:0;padding:10px 6px;gap:0;justify-content:flex-start;line-height:1.25;border-left-width:1px}
:is(.rlb-res,.rl-card) .rl-ritem>:first-child{width:52px;height:52px;margin:0 auto 6px}:is(.rlb-res,.rl-card) .rl-ritem .rl-gtile{box-sizing:border-box}:is(.rlb-res,.rl-card) .rl-ritem b{font-size:17px}:is(.rlb-res,.rl-card) .rl-ritem .muted{font-size:13px}
/* every reward card has one size, whatever it holds: a name of two lines and a bonus still fit (Albert, Dec 26, 2026) */
@media(min-height:501px){:is(.rlb-res,.rl-card) .rl-ritem{min-height:140px}.rl-card .rl-ritem{width:102px}}@media(max-width:700px) and (min-height:701px){:is(.rlb-res,.rl-card) .rl-ritem{min-height:148px}}@media(max-width:700px) and (min-height:501px) and (max-height:700px){:is(.rlb-res,.rl-card) .rl-ritem{min-height:136px}}
:is(.rlb-res,.rl-card) .rl-ritem.gear{border-color:currentColor}:is(.rlb-res,.rl-card) .rl-ritem.gear b{font-size:13.5px;color:#fff}:is(.rlb-res,.rl-card) .rl-ritem.gear .rar{display:none}
:is(.rlb-res,.rl-card) .rl-ritem.gear.common{color:#8a8595}:is(.rlb-res,.rl-card) .rl-ritem.gear.rare{color:#4aa8ff}:is(.rlb-res,.rl-card) .rl-ritem.gear.epic{color:#b970ff}:is(.rlb-res,.rl-card) .rl-ritem.gear.legendary{color:#ff8a1f}
.rlb-xps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:fit-content;max-width:100%;gap:8px}.rlb-xp:last-child:nth-child(odd){grid-column:1/-1;justify-self:center}.rlb-xp{display:grid;grid-template-columns:40px auto;column-gap:9px;align-items:center;text-align:left;line-height:1.2;padding:5px 12px 5px 5px;border-radius:12px;background:#ffffff0f}
.rlb-xp .rl-pframe{grid-row:1/3;width:40px;box-sizing:border-box}.rlb-xp b{align-self:end;font-size:14px}.rlb-xp>span:not(.rl-pframe){align-self:start;font-size:13px;color:#cfc8de}.rlb-xp.up{box-shadow:inset 0 0 0 1px #38d39f}.rlb-xp em{grid-column:1/-1;font-style:normal;font-weight:700;font-size:13px;color:#5fe0b0;text-align:center}
@media(max-width:1000px){.rlb .tw-chips{top:112px}.rlb .rlb-order{gap:4px;padding:3px 5px 3px 8px;border-radius:10px;background:#0c0912a8}.rlb .rlb-oc{width:28px}.rlb .rlb-order .muted+.rlb-oc{width:34px}}
@media(max-width:700px){
.rlb .rlb-hp{height:9px}.rlb .rlb-u.rlboss .rlb-hp{height:12px}.rlb .rlb-nm{font-size:11px;padding:0 6px}
.rlb .rlb-chips{gap:3px 4px;max-width:calc(var(--c)*4 + 12px)}.rlb .rlb-chips.many{gap:3px;max-width:calc(var(--c)*5 + 12px)}.rlb .rlb-chips .rlb-fx i{font-size:9.5px;line-height:10px;min-width:10px;padding:0 1px;right:-4px}
.rlb-mh .rl-kicker{letter-spacing:.04em}.rlb-mathov.sheet .q{padding:12px}.rlb-mathov .rlb-verdict{font-size:18px}.rlb .rlb-hint.wide{justify-content:center}.rlb-clock span{display:none}}
@media(max-width:700px) and (min-height:501px){
/* the four stand about 80px apart: three icons in a row, more go on top, so it stays clear whose they are */
.rlb .rlb-chips{max-width:calc(var(--c)*3 + 8px)}.rlb .rlb-chips.many{--c:18px;max-width:calc(var(--c)*3 + 6px)}
/* the description of a skill stands above the whole panel, not over the points */
.rlb .rlb-sk .tip{bottom:calc(100% + 88px)}.rlb .rlb-sk.ic{padding:8px 4px 7px;min-height:78px}.rlb .rlb-sk b{font-size:13px}.rlb .rlb-sk .st{font-size:12px;align-self:center}.rlb .rlb-sk .rl-skfx{top:6px;right:5px;bottom:auto}
.rlb .rlb-top .row{gap:6px}.rlb .rlb-order{top:92px}.rlb .tw-chips{top:140px}
.rlb .rlb-panel:has(.rlb-res){padding:18px 14px 0}.rlb-res>.row:last-child{margin:0 -14px;padding:10px 14px 14px}.rlb-res>.row:last-child .btn{flex:1;min-width:0;min-height:46px}.rlb-res h2{font-size:48px}
:is(.rlb-res,.rl-card) .rl-ritems{align-self:stretch}:is(.rlb-res,.rl-card) .rl-ritem{width:calc((100% - 16px)/3)}.rlb-xps{width:auto;align-self:stretch}}
@media(max-width:1000px){.tw-chips.off{opacity:0}.rlb-tag.signed .rlb-nm{visibility:hidden}}
/* a short upright phone: the Tower's signs are small and side by side, above the boss's name */
@media(max-width:700px) and (min-height:501px) and (max-height:700px){.rlb .tw-chips{top:137px;left:8px;display:flex;gap:4px}.tw-chips .tw-chip{font-size:12px;gap:4px;padding:1px 8px 1px 3px;white-space:nowrap}.tw-chips .tw-ic{width:20px;height:20px}.tw-chips .tw-pips{gap:2px}.tw-chips .tw-pips i{width:8px;height:8px}
/* and the big words take the place of the turn order for as long as they stand, or they lie on a boss's face */
.rlb .rlb-ult{top:92px}.rlb .rlb-order{transition:opacity .2s}.rlb:has(.rlb-ult:not(.bye)) .rlb-order{opacity:0}}
/* choosing one of their own: above their names (rlbAllyTip) */
.rlb .ally .rlb-sk .tip{bottom:calc(100% + var(--lift,10px))}
/* on an upright phone: the skills are low, so the whole team stands above them */
@media(max-width:700px) and (min-height:501px) and (max-height:700px){.rlb .ally .rlb-sk.ic .rl-skic,.rlb .ally .rl-skfx{display:none}.rlb .ally .rlb-sk.ic{min-height:44px;padding:4px}}
@media(max-height:500px) and (max-width:700px){
.rlb .rlb-panel.skillbar{flex-direction:row;align-items:center;gap:8px}.rlb .rlb-who{flex:0 0 178px}.rlb .rlb-who .rl-pframe{display:none}.rlb .rlb-sk.ic{align-items:flex-start;text-align:left}.rlb .rlb-sk.ic .rl-skic{position:absolute;margin:0;transform:translateY(-50%)}.rlb .rlb-sk .rl-skfx{height:auto;flex-flow:row;top:auto;--c:16px}
.rlb-mathov .rlb-mg{grid-template:"q p" auto "c p" auto "n p" auto/minmax(0,1fr) minmax(0,1.15fr)}}
@media(max-height:500px){
.rlb .rlb-top{padding:6px 12px 14px;align-items:flex-start;background:radial-gradient(ellipse 100% 100% at 0 0,rgba(10,8,16,.8),rgba(10,8,16,.6) 70%,transparent) 0 0/340px 100% no-repeat,radial-gradient(ellipse at 100% 0,rgba(10,8,16,.8),transparent 70%) 100% 0/48% 100% no-repeat}.rlb .rlb-top>div:first-child{text-shadow:0 1px 3px #000,0 0 6px #000}.rlb .rlb-top .row>:is(.btn,.rlm-b,.rlb-speed){height:32px}.rlb .rlb-top .rlm-b{width:32px}.rlb .rlb-top .btn{padding:0 11px}.rlb .rlb-speed button{min-width:36px;padding:0 6px}
.rlb .rlb-order{top:36px;gap:4px}.rlb .tw-chips{top:74px}.rlb .rlb-order .muted{font-size:12px;margin-right:2px}.rlb .rlb-oc{width:22px;border-width:1.5px}.rlb .rlb-order .muted+.rlb-oc{width:26px;box-shadow:0 0 0 1.5px #ffd60a}
.rlb .rlb-hp{height:12px}.rlb .rlb-hp span{font-size:10px}.rlb .rlb-u.rlboss .rlb-hp{height:14px}.rlb .rlb-u.rlboss .rlb-hp span{font-size:11px}
.rlb .rlb-sk.ic{min-height:54px;padding:5px 8px 5px 56px}.rlb .rlb-sk.ic .rl-skic{width:40px;height:40px}.rlb .rlb-sk b{font-size:14px}.rlb .rlb-sk .st{font-size:12px}.rlb .rlb-sk.ic kbd{display:none}
.rlb .rlb-panel.rlb-panel:has(.rlb-res){width:min(780px,calc(100% - 24px));max-height:calc(100% - 12px);padding:10px 14px 0}.rlb .rlb-res{gap:8px}.rlb .rlb-res h2{font-size:32px}.rlb-res p{font-size:14px;line-height:1.3}
.rlb-res>.row:last-child{margin:0 -14px;padding:6px 14px 10px}.rlb-res>.row:last-child .btn{min-height:38px;padding-top:0;padding-bottom:0}
:is(.rlb-res,.rl-card) .rl-ritems{gap:6px;max-width:560px}:is(.rlb-res,.rl-card) .rl-ritem{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;width:178px;padding:5px 12px 5px 6px;text-align:left;justify-content:start;align-content:center}:is(.rlb-res,.rl-card) .rl-ritem>:first-child{grid-row:1/3;width:36px;height:36px;margin:0}:is(.rlb-res,.rl-card) .rl-ritem b{align-self:end;font-size:14px}:is(.rlb-res,.rl-card) .rl-ritem .muted{align-self:start;font-size:12px}:is(.rlb-res,.rl-card) .rl-ritem .rl-glv{font-size:9px}
/* ten rewards or more: four beside each other, so that the champions' experience stays in sight */
:is(.rlb-res,.rl-card) .rl-ritems:has(>:nth-child(10)){max-width:none;align-self:stretch}:is(.rlb-res,.rl-card) .rl-ritems:has(>:nth-child(10))>.rl-ritem{width:calc((100% - 18px)/4);padding-right:6px}:is(.rlb-res:not(:has(.tw-next)),.rl-card) .rl-ritem{min-height:62px}:is(.rlb-res,.rl-card) .rl-ritem .rl-gst{font-size:8px;letter-spacing:-.5px;top:3px}
.rlb-xps{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,auto);width:fit-content;align-self:center;gap:6px}.rlb-xp:last-child:nth-child(odd){grid-column:auto}.rlb-xp{grid-template-columns:32px auto;padding:3px 10px 3px 4px}.rlb-xp .rl-pframe{width:32px}
.rlb-res .rl-tips{width:min(620px,100%);gap:5px}.rlb-res .rl-tips h3{font-size:16px}.rlb-res .rl-lns{gap:4px}.rlb-res .rl-lns>*{min-height:36px;padding:2px 10px}.rlb-res .rl-lns>*>i:is(.rl-tipf,.rl-tipi){width:28px;height:28px}.rlb-res .rl-tipf .rl-pframe,.rlb-res .rl-tipi :is(svg,img){width:28px;height:28px}}
/* a tablet held upright: the skills stand below the champion, so that all of them fit beside each other */
@media(min-height:501px) and (min-width:701px) and (max-width:960px){.rlb .rlb-panel.skillbar{flex-direction:column;align-items:stretch;gap:8px}.rlb .rlb-panel.skillbar .rlb-who{flex:none;width:auto;max-width:none}.rlb .rlb-sk .tip{bottom:calc(100% + 88px)}}
/* three effects on a phone held sideways: small enough to stand beside the line below the name, up to 800 px two and one */
@media(max-height:500px) and (min-width:801px){.rlb .rlb-sk .rl-skfx.n3:not(.n4){--c:13px;gap:1px;right:4px}}
@media(max-height:500px) and (min-width:701px) and (max-width:800px){.rlb .rlb-sk .rl-skfx.n3.n3{display:grid;grid-template-columns:auto auto;bottom:5px}}
/* four effects stand two and two */
@media(max-height:500px){.rlb .rlb-sk .rl-skfx.n4{display:grid;grid-template-columns:auto auto}}
@media(max-height:500px) and (max-width:800px){
/* a smaller picture, so that the effects stand beside the line below the name and not on it */
.rlb .rlb-sk.ic{padding:5px 4px 5px 44px}.rlb .rlb-sk.ic .rl-skic{left:6px;width:34px;height:34px}.rlb .rlb-sk .st{font-size:11.5px;letter-spacing:-.01em}.rlb .rlb-sk .rl-skfx{--c:15px;gap:1px;right:5px;bottom:6px}.rlb .rlb-sk:has(.n3) .st{font-size:11px}.rlb .rlb-sk .rl-skfx.n3{--c:11px;gap:1px;right:3px;bottom:8px}}
`;document.head.appendChild(st)})();
