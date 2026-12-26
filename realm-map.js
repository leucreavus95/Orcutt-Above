/* ================================================================
   THE MAP: the 3D world itself, seen from above (used by realm3d.html).
   While it is open the world stands still and only the camera moves:
   drag or WASD to look around, wheel or pinch to go closer. Every
   place the student has spotted has a pin. Picking one tells the page
   around this one (B.mapPick), which shows the place and the trip.
   A picture is drawn only when something changes.
   ================================================================ */
export function makeMap(A){
  const {THREE,camera,scene,renderer,B,W2,WORLD,heightAt,me,sun,sea}=A,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const LOW=34,HIGH=Math.max(330,(WORLD.z1-WORLD.z0)*.86),TILT=.5,still=matchMedia('(prefers-reduced-motion:reduce)').matches;   // TILT: how far the view leans back, 0 = straight down
  const M={on:false,x:0,z:0,h:120,k:1,sel:null,dirty:0,pins:new Map(),from:new THREE.Vector3()};
  const css=document.createElement('style');css.textContent=`
  .wmap{position:fixed;inset:0;display:none;touch-action:none;cursor:grab;overflow:hidden}.wmap.drag{cursor:grabbing}
  body.mapon .wmap{display:block}body.mapon :is(.hud,.stick,.mzu,.emo-b,.emo-w,.jump,.rb:not(.fight) .rb-top){display:none!important}
  .pin{position:absolute;left:0;top:0;width:40px;height:40px;margin:-20px 0 0 -20px;padding:0;border:0;background:none;cursor:pointer;color:#fff}
  .pin i{position:absolute;inset:4px;border-radius:50%;background:#1d1830;border:3px solid var(--c);box-shadow:0 3px 8px rgba(0,0,0,.55);display:grid;place-items:center;font:800 17px/1 system-ui,sans-serif;font-style:normal;box-sizing:border-box}
  .pin svg{width:19px;height:19px;display:block}.pin.big i{inset:-1px}.pin.big svg{width:25px;height:25px}
  .pin.clr i{border-color:#7adf9a}.pin.shut{opacity:.6}.pin:hover,.pin.sel{z-index:5}.pin:hover i,.pin.sel i{box-shadow:0 0 0 4px rgba(255,210,63,.85)}.pin:focus-visible{outline:3px solid #ffd23f;border-radius:50%}
  .pin b{position:absolute;left:50%;top:39px;transform:translateX(-50%);white-space:nowrap;font:700 13px/1.2 system-ui,sans-serif;text-shadow:0 0 4px #000,0 1px 3px #000,0 0 8px #000;display:none;pointer-events:none}
  .wmap.close .pin b,.pin:hover b,.pin.sel b,.pin.next b{display:block}
  .pin.next i{border-color:#ffd23f;background:#5a4300}.pin.next::before{content:'';position:absolute;inset:-5px;border-radius:50%;border:3px solid #ffd23f;animation:pinN 1.5s infinite}@keyframes pinN{to{transform:scale(1.5);opacity:0}}
  .pin.you{pointer-events:none;z-index:4}.pin.you i{inset:9px;background:#ffd23f;border:3px solid #fff}.pin.you b{display:block;top:-13px;color:#ffe48a}
  .pin.mate{pointer-events:none;z-index:3}.pin.mate i{inset:10px;background:var(--c);border:3px solid #fff}.pin.mate b{display:block;left:auto;right:32px;top:12px;transform:none;color:#cfe4ff}.pin.mate.r b{left:32px;right:auto}
  .rname{position:absolute;left:0;top:0;transform:translate(-50%,-50%);text-align:center;pointer-events:none;font:900 21px/1.15 Georgia,serif;letter-spacing:.08em;color:#fff;text-shadow:0 0 8px #000,0 2px 6px #000;white-space:nowrap}.rname span{display:block;font:700 12px system-ui,sans-serif;letter-spacing:.04em}.rname.shut{opacity:.8}.wmap.close .rname{opacity:.45}.wmap:not(.close) .rname{z-index:3}.wmap:not(.close) .pin:not(.you,.mate){scale:.72}
  .mzoom{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;gap:8px}.mzoom button{min-width:46px;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(18,16,30,.9);color:#fff;font:800 22px/1 system-ui,sans-serif;cursor:pointer}.mzoom button.t{font-size:13px;padding:0 9px}.mzoom button:hover{border-color:#ffd23f}
  @media(prefers-reduced-motion:reduce){.pin.next::before{animation:none}}@media(max-width:700px){.rname{font-size:15px}.mzoom{bottom:auto;top:70px}}
  /* sideways the card of a place fills the right side: the buttons stand in a row at the lower left, where nothing lies over them */
  @media(max-height:500px) and (min-width:560px){.mzoom{top:auto;bottom:14px;right:auto;left:14px;flex-direction:row}}`;document.head.appendChild(css);
  const el=document.createElement('div');el.className='wmap';el.innerHTML='<div class="mzoom"><button data-z="-1" aria-label="Closer">+</button><button data-z="1" aria-label="Farther">−</button><button class="t" data-z="0">Find me</button></div>';document.body.appendChild(el);
  const layer=document.createElement('div');el.prepend(layer);
  const you=document.createElement('div');you.className='pin you';you.innerHTML='<i></i><b>You</b>';
  // the sea without the sun's glare, over a bed as dark as the land's own foot, so the ground's edge doesn't show
  const BED=new THREE.Color(A.bed),SKY=scene.background,GLARE=sea.material.specular.clone();
  function flat(on){scene.background=on?BED:SKY;if(on)sea.material.specular.set(0);else sea.material.specular.copy(GLARE)}
  const touchy=()=>{M.dirty=Math.max(M.dirty,2)};

  // the classmates out in the world, who walk on while this student looks at the map
  const mates=()=>{const L=A.mates?A.mates():[],now=new Set(L.map(o=>'@'+o.id));for(const[k,p]of M.pins)if(p.mate&&!now.has(k)){p.q.remove();M.pins.delete(k)}
    for(const o of L){const k='@'+o.id,p=M.pins.get(k);if(p){p.x=o.x;p.z=o.z;p.y=heightAt(o.x,o.z)+2;continue}const q=document.createElement('div');q.className='pin mate';q.style.setProperty('--c',A.mateC);const b=document.createElement('b');b.textContent=o.n.split(' ')[0];q.append(document.createElement('i'),b);layer.append(q);M.pins.set(k,{q,x:o.x,z:o.z,y:heightAt(o.x,o.z)+2,mate:true})}};
  // the pins for what the student knows now
  function refresh(){if(!M.on)return;const D=A.data(),nx=D.story&&D.story.next,boss=nx&&/^roam:/.test(nx.go||'')&&A.bossAt?A.bossAt(nx.go.slice(5)):null;let next=null,bd=12;
    if(nx&&!nx.look&&!boss)for(const n of D.nodes){const d=Math.hypot(n.x-nx.x,n.y-nx.y);if(d<bd){bd=d;next=n.id}}
    layer.textContent='';M.pins.clear();
    for(const r in D.regs){const R=D.regs[r],c=R.poly.reduce((a,q)=>[a[0]+q[0]/R.poly.length,a[1]+q[1]/R.poly.length],[0,0]),[x,z]=W2(...c),q=document.createElement('div');
      q.className='rname'+(R.open?'':' shut');q.append(R.n);const s=document.createElement('span');s.textContent=R.open?'Level '+R.lv:'Sealed';q.append(s);layer.append(q);M.pins.set('r'+r,{q,x,z,y:heightAt(x,z)})}
    for(const n of D.nodes){if(!n.seen&&n.id!==next)continue;const[x,z]=W2(n.x,n.y),q=document.createElement('button');
      q.className='pin'+(n.t==='boss'||n.t==='town'?' big':'')+((n.clr||n.done)&&!n.back?' clr':'')+(n.open?'':' shut')+(n.id===next?' next':'')+(n.id===M.sel?' sel':'');
      q.style.setProperty('--c',A.colors[n.t]);const i=document.createElement('i'),b=document.createElement('b');
      if(n.vis&&B.placeIcon)i.innerHTML='<svg viewBox="-14 -14 28 28">'+B.placeIcon(n.t)+'</svg>';else i.textContent=n.id===next&&!n.seen?'!':'?';
      b.textContent=(n.vis||n.id===next?n.n:'Not explored yet')+(n.vis&&n.lv?' · Lv '+(n.now||n.lv):'');q.append(i,b);q.setAttribute('aria-label',b.textContent);q.dataset.id=n.id;layer.append(q);M.pins.set(n.id,{q,x,z,y:heightAt(x,z)+1.5})}
    if(boss){const q=document.createElement('div'),i=document.createElement('i'),b=document.createElement('b');q.className='pin big next';q.style.setProperty('--c',A.colors.boss);i.innerHTML=B.placeIcon?'<svg viewBox="-14 -14 28 28">'+B.placeIcon('boss')+'</svg>':'';b.textContent=nx.n;q.append(i,b);layer.append(q);M.pins.set('boss',{q,x:boss[0],z:boss[1],y:heightAt(boss[0],boss[1])+1.5})}
    mates();layer.append(you);M.pins.set('you',{q:you,x:me.x,z:me.z,y:heightAt(me.x,me.z)+2});touchy()}

  function bound(){M.h=clamp(M.h,LOW,HIGH);M.x=clamp(M.x,WORLD.x0,WORLD.x1);M.z=clamp(M.z,WORLD.z0,WORLD.z1);el.classList.toggle('close',M.h<125);touchy()}
  // on a phone the place card covers the bottom (or, sideways, the right), so the middle of the map moves away from it
  function lift(){const w=innerWidth,h=innerHeight;if(w<=700)camera.setViewOffset(w,h,0,h*.12,w,h);else if(h<=500)camera.setViewOffset(w,h,w*.16,0,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();touchy()}
  function open(on){on=!!on;if(on===M.on)return;M.on=on;document.body.classList.toggle('mapon',on);
    if(on){M.x=me.x;M.z=me.z;M.h=110;M.sel=null;M.k=still?1:0;M.from.copy(camera.position);camera.far=1500;flat(true);renderer.shadowMap.autoUpdate=false;lift();A.see.set(0,0,-1);bound();refresh();M.until=0}
    else{camera.far=500;camera.clearViewOffset();camera.updateProjectionMatrix();flat(false);renderer.shadowMap.autoUpdate=true;A.resetFog()}}
  function select(id){M.sel=id;for(const[k,p]of M.pins)p.q.classList.toggle('sel',k===id);M.look=performance.now()+350;touchy()}

  /* ---------- looking around ---------- */
  const at=new Map();let moved=0,gap=0;
  const perPx=()=>2*M.h*Math.hypot(1,TILT)*Math.tan(camera.fov*Math.PI/360)/innerHeight;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.mzoom'))return;at.set(e.pointerId,[e.clientX,e.clientY]);if(at.size===1){moved=0}gap=0});
  addEventListener('pointermove',e=>{const p=at.get(e.pointerId);if(!M.on||!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];at.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.hypot(dx,dy);
    if(at.size>1){const[a,b]=[...at.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)M.h*=gap/Math.max(10,g);gap=g}
    if(moved>6)el.classList.add('drag');const k=perPx()/at.size;M.x-=dx*k;M.z-=dy*k*1.12;bound()});
  const up=e=>{at.delete(e.pointerId);gap=0;if(!at.size)el.classList.remove('drag')};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{const z=e.target.closest('[data-z]');if(z){const v=+z.dataset.z;if(v)M.h*=v>0?1.35:1/1.35;else{M.x=me.x;M.z=me.z;M.h=Math.min(M.h,110)}bound();return}
    if(moved>6)return;const p=e.target.closest('.pin[data-id]');select(p?p.dataset.id:null);if(B.mapPick)B.mapPick(M.sel)});
  el.addEventListener('wheel',e=>{e.preventDefault();M.h*=Math.exp(clamp(e.deltaY,-120,120)*.0016);bound()},{passive:false});
  addEventListener('resize',()=>{if(M.on)setTimeout(lift,0)});

  const goal=new THREE.Vector3(),aim=new THREE.Vector3(),v=new THREE.Vector3();
  function frame(dt,now,down){
    const px=(down('right')?1:0)-(down('left')?1:0),pz=(down('down')?1:0)-(down('up')?1:0);if(px||pz){M.x+=px*M.h*dt*1.1;M.z+=pz*M.h*dt*1.1;bound()}
    if(M.k<1){M.k=Math.min(1,M.k+dt*1.7);touchy()}
    if(now-(M.load||0)>500){M.load=now;if(A.load(M.x,M.z,Math.max(195,M.h*1.4)))touchy();if((M.until=M.until||now+6000)>now)touchy()}   // trees and houses still arriving
    if(M.look&&now>M.look){M.look=0;touchy()}   // the place card has changed its size by now
    if(now-(M.seen||0)>500){M.seen=now;mates();if(!M.dirty)put()}   // only their pins move: the picture stays
    if(!M.dirty)return;M.dirty--;
    const e=1-Math.pow(1-M.k,3),y=Math.max(0,heightAt(M.x,M.z));
    goal.set(M.x,y+M.h,M.z+M.h*TILT);camera.position.copy(M.from).lerp(goal,e);aim.set(me.x+(M.x-me.x)*e,y,me.z+(M.z-me.z)*e);camera.lookAt(aim);camera.updateMatrixWorld();
    const d=M.h*3+200;scene.fog.near=d;scene.fog.far=d*3;sea.position.x=M.x;sea.position.z=M.z;
    sun.position.set(me.x+30,60,me.z+20);renderer.render(scene,camera);put()}
  function put(){
    for(const p of M.pins.values())if(p.mate)p.q.classList.toggle('r',p.x>me.x);   // the name on the side away from the student's own pin
    // a name that would lie under the heading or the place card waits until the map has moved. Its width is a guess, as asking the page for every name is slow
    const over=A.covers(),near=M.h<125;
    for(const[k,p]of M.pins){v.set(p.x,p.y,p.z).project(camera);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight,big=k[0]==='r',w=big?p.q.firstChild.length*7.5:near?Math.max(20,p.q.lastChild.textContent.length*3.6):16,h=big?20:near?34:16;
      const off=v.z>1||Math.abs(v.x)>1.15||Math.abs(v.y)>1.15||k!=='you'&&!p.mate&&over.some(r=>x+w>r.left&&x-w<r.right&&y+h>r.top&&y-h<r.bottom);p.q.style.visibility=off?'hidden':'';if(!off)p.q.style.translate=x.toFixed(1)+'px '+y.toFixed(1)+'px'}}

  // a small picture of the land from straight above, for the corner of the screen. ask: only asks for the drawing programs it will need, and waits for none
  function photo(cv,ask){const w=cv.width,h=cv.height,t=new THREE.WebGLRenderTarget(w,h),cx=(WORLD.x0+WORLD.x1)/2,cz=(WORLD.z0+WORLD.z1)/2,W=(WORLD.x1-WORLD.x0)/2,H=(WORLD.z1-WORLD.z0)/2;
    const c=new THREE.OrthographicCamera(-W,W,H,-H,1,600);c.position.set(cx,300,cz);c.up.set(0,0,-1);c.lookAt(cx,0,cz);
    const f=scene.fog,sx=sea.position.x,sz=sea.position.z;scene.fog=null;flat(true);sea.position.x=cx;sea.position.z=cz;A.see.set(0,0,-1);
    const back=()=>{renderer.setRenderTarget(null);t.dispose();scene.fog=f;flat(false);sea.position.x=sx;sea.position.z=sz};renderer.setRenderTarget(t);if(ask){renderer.compile(scene,c);return back()}renderer.render(scene,c);const px=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(t,0,0,w,h,px);back();
    const g=cv.getContext('2d'),I=g.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=((h-1-y)*w+x)*4,b=(y*w+x)*4;for(let i=0;i<3;i++)I.data[b+i]=255*Math.pow(px[a+i]/255,1/2.2);I.data[b+3]=255}
    g.putImageData(I,0,0)}
  return{get on(){return M.on},M,open,refresh,select,frame,photo,bound}}
