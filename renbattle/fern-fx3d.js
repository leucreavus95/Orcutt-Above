// Fern's skill effects, built inside the 3D arena with art painted by Meshy in Fern's style
// (art/fx-fern-*.webp): thick vines that race along the ground and coil up around the target,
// glowing seed pods that sprout on every enemy and drain green light back to her team, and a
// swirl of leaves with flowers blooming at her team's feet. Code only moves, grows and fades the paintings.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-fern-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
['vine','seed','leaf','flower'].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const ar=n=>{const im=tex(n).image;return im&&im.width?im.width/im.height:1};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export class FernFX{
  constructor(scene,camera){this.sc=scene;this.cam=camera;this.items=[];this.shake=0;
    this.light=new THREE.PointLight(0xc8f07a,0,5);scene.add(this.light)}
  sprite(n,{center=[.5,.5],opacity=1,add=false}={}){const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,opacity,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
    const s=new THREE.Sprite(m);s.center.set(...center);this.sc.add(s);return s}
  add(it){this.items.push(it);return it}
  later(t,f){this.add({k:'later',t:-t,f,life:0})}
  // a vine growing up out of the ground at a spot (bottom-anchored), holding, then sinking back
  vine(pos,h,{life=.7,delay=0,tilt=0,hold=.35,flip=false}={}){const s=this.sprite('vine',{opacity:0,center:[.5,0]});s.position.set(pos.x,.0,pos.z);s.material.rotation=tilt;
    return this.add({k:'vine',o:s,m:s.material,h,life,t:-delay,hold,flip})}
  // a glowing seed pod flying in an arc (a -> c -> b)
  seed(a,c,b,size,{time=.5,delay=0,onHit}={}){const s=this.sprite('seed',{opacity:0,add:true});s.position.copy(a);s.scale.set(size*ar('seed'),size,1);
    return this.add({k:'seed',o:s,m:s.material,a:a.clone(),c:c.clone(),b:b.clone(),size,life:time,t:-delay,onHit})}
  // a little sprout (flower bud) sitting on an enemy, pulsing
  sprout(pos,size,{life=1.6,delay=0}={}){const s=this.sprite('flower',{opacity:0,center:[.5,0]});s.position.copy(pos);
    return this.add({k:'sprout',o:s,m:s.material,size,life,t:-delay})}
  // a green mote drifting from an enemy back to an ally (the drain)
  mote(a,b,{time=.7,delay=0,size=.16,onHit}={}){const s=this.sprite('seed',{opacity:0,add:true});s.position.copy(a);s.material.color.setRGB(.6,1,.45);
    const c=a.clone().lerp(b,.5).add(V(0,.9+rnd(0,.4),rnd(-.4,.4)));return this.add({k:'mote',o:s,m:s.material,a:a.clone(),c,b:b.clone(),size,life:time,t:-delay,onHit})}
  // a ring of leaves swirling flat around someone's feet, rising a little as it spins
  swirl(pos,r,{life=1.4,delay=0,h=.05}={}){const m=new THREE.MeshBasicMaterial({map:tex('leaf'),transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.rotation.x=-Math.PI/2;o.position.set(pos.x,h,pos.z);o.renderOrder=2;o.scale.setScalar(.001);this.sc.add(o);
    return this.add({k:'swirl',o,m,r,life,t:-delay,h})}
  // a flower blooming at someone's feet
  bloom(pos,size,{life=1.5,delay=0}={}){const s=this.sprite('flower',{opacity:0,center:[.5,0]});s.position.set(pos.x,.02,pos.z);
    return this.add({k:'bloom',o:s,m:s.material,size,life,t:-delay})}
  // small sparkles rising (cleanse)
  sparkle(pos,{n=8,delay=0,col=[1,.95,.6]}={}){for(let i=0;i<n;i++){const s=this.sprite('seed',{opacity:0,add:true});s.material.color.setRGB(...col);
      s.position.copy(pos).add(V(rnd(-.3,.3),rnd(0,.5),rnd(-.3,.3)));this.add({k:'spark',o:s,m:s.material,life:rnd(.6,1),t:-delay-rnd(0,.3),size:rnd(.08,.14),vy:rnd(.5,1)})}}
  update(dt){
    for(const it of this.items){it.t+=dt;if(it.t<0)continue;const u=Math.min(1,it.t/(it.life||1));
      if(it.k==='later'&&!it.fired){it.fired=1;it.f()}
      if(it.k==='vine'){const g=u<.35?back(u/.35):u<.35+it.hold?1:1-ease((u-.35-it.hold)/(.65-it.hold));const h=it.h*Math.max(.001,g);
        it.o.scale.set(h*ar('vine')*(it.flip?-1:1),h,1);it.m.opacity=Math.min(1,u*6)*(u>.92?(1-u)/.08:1)}
      if(it.k==='seed'){const t=ease(u),p=it.a.clone().multiplyScalar((1-t)*(1-t)).add(it.c.clone().multiplyScalar(2*t*(1-t))).add(it.b.clone().multiplyScalar(t*t));
        const d=it.b.clone().sub(it.a);it.o.position.copy(p);it.m.opacity=Math.min(1,u*6);
        // point the pod along its flight (as seen on screen)
        const s0=it.o.position.clone().project(this.cam),s1=it.o.position.clone().add(d.normalize().multiplyScalar(.1)).project(this.cam);it.m.rotation=Math.atan2(s1.y-s0.y,s1.x-s0.x)+Math.PI;
        if(u>=1&&!it.hit){it.hit=1;it.m.opacity=0;it.onHit&&it.onHit()}}
      if(it.k==='sprout'){const g=back(Math.min(1,u*4))*(1+.06*Math.sin(it.t*9));const s=it.size*Math.max(.001,g);it.o.scale.set(s*ar('flower'),s,1);it.m.opacity=u<.8?Math.min(1,u*6):1-(u-.8)/.2}
      if(it.k==='mote'){const t=ease(u),p=it.a.clone().multiplyScalar((1-t)*(1-t)).add(it.c.clone().multiplyScalar(2*t*(1-t))).add(it.b.clone().multiplyScalar(t*t));
        it.o.position.copy(p);it.o.scale.setScalar(it.size*(1+.3*Math.sin(it.t*14)));it.m.opacity=Math.min(1,u*5)*(u>.85?(1-u)/.15:1);if(u>=1&&!it.hit){it.hit=1;it.onHit&&it.onHit()}}
      if(it.k==='swirl'){const g=it.r*2*back(Math.min(1,u*3));it.o.scale.setScalar(Math.max(.001,g));it.o.rotation.z+=dt*3.2;it.o.position.y=it.h+u*.35;it.m.opacity=u<.7?Math.min(1,u*4):1-(u-.7)/.3}
      if(it.k==='bloom'){const g=back(Math.min(1,u*2.5));const s=it.size*Math.max(.001,g);it.o.scale.set(s*ar('flower'),s,1);it.m.opacity=u<.75?Math.min(1,u*5):1-(u-.75)/.25}
      if(it.k==='spark'){it.o.position.y+=it.vy*dt;it.o.scale.setScalar(it.size);it.m.opacity=Math.sin(Math.PI*u)}}
    this.items=this.items.filter(it=>{const dead=it.t>=(it.life||0)&&(it.k!=='later'||it.fired)&&(!(it.k==='seed'||it.k==='mote')||it.hit);
      if(dead&&it.o){this.sc.remove(it.o);it.m.dispose();if(it.o.isMesh)it.o.geometry.dispose()}return!dead});
    this.light.intensity=Math.max(0,this.light.intensity-dt*3);this.shake=Math.max(0,this.shake-dt*.5)}
  offset(){return this.shake?[(Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake]:[0,0]}

  // ---------------- skills (k = evolution stage 1..3: same skill, bigger each stage) ----------------
  // Root Snare: vines burst up one after another along the ground from Fern to the target, then coil up
  // around it and hold it in place.
  rootSnare(k,from,target,h,onHit){const a=V(from.x,0,from.z),b=V(target.x,0,target.z),n=5+k,H=[.62,.74,.88][k-1];
    for(let i=1;i<=n;i++){const p=a.clone().lerp(b,i/(n+1)).add(V(0,0,rnd(-.12,.12)));this.vine(p,H*(.7+.3*i/n),{life:.55,delay:i*.055,hold:.1,tilt:rnd(-.25,.25),flip:i%2===1})}
    const at=n*.055+.12;this.later(at,()=>{const HH=h*[1.15,1.3,1.45][k-1];
      [[-.32,-.28],[.3,.22],[0,0]].forEach(([dx,tl],j)=>this.vine(b.clone().add(V(dx*.6,0,j===2?.32:-.05)),HH*(j===2?.9:1),{life:1.9,delay:j*.06,hold:.55,tilt:tl,flip:j===1}));
      this.light.position.copy(b.clone().add(V(0,h*.5,0)));this.light.intensity=[1.2,1.6,2.2][k-1];this.shake=[.03,.04,.05][k-1];onHit()})}
  // Seedburst: the lantern fires a glowing seed pod at every enemy; each one sprouts on its target, and
  // green light drains from the sprouts back to Fern's team.
  seedburst(k,from,targets,hs,allies,onHit,onDrain){targets.forEach((t,i)=>{const to=t.clone().add(V(0,hs[i]*.62,0)),c=from.clone().lerp(to,.5).add(V(0,.7+i*.15,(i-1)*.4));
      this.seed(from,c,to,[.26,.3,.36][k-1],{time:.45+i*.06,delay:i*.08,onHit:()=>{this.sprout(t.clone().add(V(0,hs[i]*.82,0)),[.3,.36,.42][k-1],{life:1.9});
        this.light.position.copy(to);this.light.intensity=1;onHit(i);
        this.later(.55,()=>allies.forEach((al,j)=>this.mote(to,al.clone().add(V(0,.7,0)),{time:.75,delay:j*.08,onHit:()=>onDrain&&onDrain(j,i)})))}})})}
  // Rejuvenation Bloom: a swirl of leaves rises around each ally, a flower blooms at their feet, and
  // golden sparkles lift away the bad effects.
  bloomAll(k,allies,onHeal){allies.forEach((p,i)=>{const d=i*.12;this.swirl(p,[.8,.9,1.0][k-1],{life:1.8,delay:d});
      this.later(d+.25,()=>{this.bloom(p.clone().add(V(0,0,.35)),[.55,.64,.75][k-1],{life:1.7});this.sparkle(p.clone().add(V(0,.4,0)),{n:6+2*k});onHeal(i)})});
    this.light.position.copy(allies[0].clone().add(V(0,1,0)));this.light.intensity=[1.2,1.6,2][k-1]}
}
