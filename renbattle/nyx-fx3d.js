// Nyx's skill effects, built inside the 3D arena with art painted by Meshy in Nyx's style
// (art/fx-nyx-*.webp): moth-dust blinks and a crescent cut, spinning wing blades that curve in from
// different sides, and a night that falls over the arena while a giant crescent moon sweeps the enemy line.
// Code only moves, spins, grows and fades the paintings.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-nyx-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
['dust','cut','blade','moon','seal'].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const ar=n=>{const im=tex(n).image;return im&&im.width?im.width/im.height:1};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export class NyxFX{
  constructor(scene,camera,{hemi,sun}={}){this.sc=scene;this.cam=camera;this.items=[];this.shake=0;this.hemi=hemi;this.sun=sun;
    this.light=new THREE.PointLight(0xb48cff,0,5);scene.add(this.light);
    this.day={bg:scene.background.clone(),fog:scene.fog?scene.fog.color.clone():null,hi:hemi?hemi.intensity:1,si:sun?sun.intensity:1};this.dark=0;this.darkT=0}
  sprite(n,{center=[.5,.5],opacity=1,add=true}={}){const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,opacity,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
    const s=new THREE.Sprite(m);s.center.set(...center);this.sc.add(s);return s}
  add(it){this.items.push(it);return it}
  later(t,f){this.add({k:'later',t:-t,f,life:0})}
  // a puff of moth dust that blooms and drifts upward
  puff(pos,size,{life=.7,delay=0}={}){const s=this.sprite('dust',{opacity:0});s.position.copy(pos);s.scale.setScalar(.001);s.material.rotation=rnd(0,6.3);
    return this.add({k:'puff',o:s,m:s.material,size,life,t:-delay,spin:rnd(-1.5,1.5)})}
  // the crescent cut across a body: centred on it, tilted, wiped in along the swing, then faded
  cut(pos,h,{tilt=.5,flip=false,life=.45,delay=0}={}){const s=this.sprite('cut',{opacity:0});s.position.copy(pos);
    return this.add({k:'cut',o:s,m:s.material,h,tilt,flip,life,t:-delay})}
  // a wing blade spinning along a curved path (a -> control -> b)
  blade(a,c,b,size,{time=.5,delay=0,onHit}={}){const s=this.sprite('blade',{opacity:0,add:false});s.position.copy(a);s.scale.set(size,size/ar('blade'),1);
    return this.add({k:'blade',o:s,m:s.material,a:a.clone(),c:c.clone(),b:b.clone(),size,life:time,t:-delay,onHit})}
  // a moon seal: flat on the floor under someone, turning slowly; or standing over them
  seal(pos,r,{life=1.6,delay=0,floor=true,h=0}={}){let o,m;
    if(floor){m=new THREE.MeshBasicMaterial({map:tex('seal'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});
      o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.rotation.x=-Math.PI/2;o.position.set(pos.x,.02,pos.z);o.renderOrder=2;this.sc.add(o)}
    else{o=this.sprite('seal',{opacity:0});o.position.set(pos.x,h,pos.z);m=o.material}
    o.scale.setScalar(.001);return this.add({k:'seal',o,m,r,life,t:-delay,floor})}
  // the giant crescent moon sweeping across the enemy line (left to right as seen from Nyx)
  moonSweep(a,b,h,{time=.9,delay=0,onPass}={}){const s=this.sprite('moon',{opacity:0});s.position.copy(a);
    return this.add({k:'moon',o:s,m:s.material,a:a.clone(),b:b.clone(),h,life:time,t:-delay,onPass,passed:new Set()})}
  // night falls over the arena for a while, then day returns
  night(dur,{depth=.8}={}){this.darkT=dur;this.darkTo=depth;
    for(let i=0;i<26;i++){const s=this.sprite('dust',{opacity:0});s.position.set(rnd(-4,5),rnd(2.2,4.2),rnd(-3.5,-1));s.scale.setScalar(rnd(.08,.18));
      this.add({k:'star',o:s,m:s.material,life:dur,t:-rnd(0,.4),tw:rnd(2,5)})}}
  update(dt){const cam=this.cam;
    for(const it of this.items){it.t+=dt;if(it.t<0)continue;const u=Math.min(1,it.t/(it.life||1));
      if(it.k==='later'&&!it.fired){it.fired=1;it.f()}
      if(it.k==='puff'){it.o.scale.setScalar(it.size*(.35+.65*ease(Math.min(1,u*1.6))));it.m.opacity=u<.2?u/.2:1-(u-.2)/.8;it.m.rotation+=it.spin*dt;it.o.position.y+=dt*.25}
      if(it.k==='cut'){const h=it.h*(.85+.15*ease(u));it.o.scale.set(h*ar('cut')*(it.flip?-1:1),h,1);it.m.rotation=it.tilt;
        it.m.opacity=u<.25?u/.25:u<.55?1:1-(u-.55)/.45}
      if(it.k==='blade'){const t=ease(u),p=it.a.clone().multiplyScalar((1-t)*(1-t)).add(it.c.clone().multiplyScalar(2*t*(1-t))).add(it.b.clone().multiplyScalar(t*t));
        it.o.position.copy(p);it.m.rotation+=dt*18;it.m.opacity=Math.min(1,u*6);if(u>=1&&!it.hit){it.hit=1;it.m.opacity=0;it.onHit&&it.onHit()}}
      if(it.k==='seal'){const g=it.floor?it.r*2*back(Math.min(1,u*3.5)):it.r*back(Math.min(1,u*3.5));it.o.scale.setScalar(Math.max(.001,g));
        it.m.opacity=u<.75?Math.min(1,u*5):1-(u-.75)/.25;if(it.floor)it.o.rotation.z+=dt*.8;else it.o.position.y+=dt*.15}
      if(it.k==='moon'){const p=it.a.clone().lerp(it.b,ease(u));it.o.position.copy(p);const h=it.h*(.7+.3*Math.sin(Math.PI*Math.min(1,u*1.2)));it.o.scale.set(h*ar('moon'),h,1);
        it.m.rotation=-.25+u*.5;it.m.opacity=u<.15?u/.15:u>.82?(1-u)/.18:1;it.onPass&&it.onPass(p,it.passed)}
      if(it.k==='star'){const f=Math.min(1,it.t/.6,(it.life-it.t)/.6);it.m.opacity=Math.max(0,f)*(.55+.45*Math.sin(it.t*it.tw))}}
    this.items=this.items.filter(it=>{const dead=it.t>=(it.life||0)&&(it.k!=='later'||it.fired)&&(it.k!=='blade'||it.hit);
      if(dead&&it.o){this.sc.remove(it.o);it.m.dispose();if(it.o.isMesh)it.o.geometry.dispose()}return!dead});
    // night: darken the sky, fog and lights toward a deep violet, then come back
    if(this.darkT>0){this.darkT-=dt;this.dark=Math.min(this.darkTo,this.dark+dt*2.2)}else this.dark=Math.max(0,this.dark-dt*1.4);
    const n=this.dark,NIGHT=new THREE.Color(0x0a0618);this.sc.background.copy(this.day.bg).lerp(NIGHT,n);if(this.sc.fog)this.sc.fog.color.copy(this.day.fog).lerp(NIGHT,n);
    if(this.hemi)this.hemi.intensity=this.day.hi*(1-.65*n);if(this.sun)this.sun.intensity=this.day.si*(1-.75*n);
    this.light.intensity=Math.max(this.dark*1.6,this.light.intensity-dt*5);this.shake=Math.max(0,this.shake-dt*.5)}
  offset(){return this.shake?[(Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake]:[0,0]}

  // ---------------- skills (k = evolution stage 1..3: same skill, bigger each stage) ----------------
  // Dusk Dash: Nyx bursts into moth dust, reappears behind the target and cuts across it with her dagger.
  blinkOut(pos,k){this.puff(pos.clone().add(V(0,.6,0)),[1.1,1.3,1.5][k-1],{life:.6});for(let i=0;i<4;i++)this.puff(pos.clone().add(V(rnd(-.3,.3),rnd(.2,1),rnd(-.25,.25))),.45,{life:.7,delay:i*.04})}
  blinkTrail(a,b){for(let i=1;i<6;i++){const p=a.clone().lerp(b,i/6).add(V(0,.7+rnd(-.15,.15),0));this.puff(p,.35+rnd(0,.15),{life:.55,delay:i*.03})}}
  dashCut(k,target,h,onHit){const c=target.clone().add(V(0,h*.55,0));this.cut(c,[h*1.05,h*1.2,h*1.35][k-1],{tilt:.55});this.light.position.copy(c);this.light.intensity=[1.4,2,2.8][k-1];this.shake=[.03,.04,.06][k-1];onHit(0);
    if(k===3)this.later(.22,()=>{this.cut(c,h*1.25,{tilt:-.5,flip:true});this.shake=.05;onHit(1)})}
  // Wingblade Volley: wing blades fly from her open hand and curve in on the target from different sides.
  volley(k,from,target,h,onHit){const n=k+2,to=target.clone().add(V(0,h*.6,0)),d=to.clone().sub(from);
    for(let i=0;i<n;i++){const side=(i-(n-1)/2),c=from.clone().lerp(to,.5).add(V(0,.5+Math.abs(side)*.25,side*.9)).add(i%2?V(0,.6,0):V(0,0,0));
      this.blade(from,c,to.clone().add(V(0,rnd(-.12,.12),rnd(-.1,.1))),[.55,.66,.8][k-1],{time:.42+Math.abs(side)*.06,delay:i*.09,
        onHit:()=>{this.cut(to,h*.55,{tilt:rnd(-1,1),life:.3});this.light.position.copy(to);this.light.intensity=1.2;this.shake=Math.max(this.shake,.02);onHit(i,i===n-1)}})}}
  mark(pos,h){this.seal(pos,.32,{floor:false,h:h+.12,life:1.4})}
  // Nightfall Burst: night falls, and a giant crescent moon sweeps the whole enemy line; a moon seal
  // locks onto each enemy it passes.
  nightfall(k,targets,hs,onHit){this.night([2.4,2.6,2.9][k-1]);
    const xs=targets.map(p=>p.x),zs=targets.map(p=>p.z),mx=Math.min(...xs),zmin=Math.min(...zs)-1.4,zmax=Math.max(...zs)+1.4;
    const H=[1.9,2.3,2.8][k-1];
    this.later(.45,()=>{this.moonSweep(V(mx+.6,H*.5,zmin),V(mx+.6,H*.5,zmax),H,{time:.9,onPass:(p,done)=>targets.forEach((t,i)=>{if(!done.has(i)&&p.z>=t.z-.2){done.add(i);
        this.seal(t,.55,{life:1.8});this.cut(t.clone().add(V(0,hs[i]*.55,0)),hs[i]*1.1,{tilt:-.3,life:.4});this.shake=Math.max(this.shake,.05);onHit(i)}})})})}
}
