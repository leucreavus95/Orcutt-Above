// Digby's skill effects, built inside the 3D arena with art painted by Meshy in Digby's style
// (art/fx-digby-*.webp): dirt bursting off the shovel jab (Shovel Jab), a clod of dirt flung in an arc that splats
// over the target's face (Dirt-Clod Toss, Blind), and a tunnel of dirt mounds racing across the floor to the target
// before the ground erupts under it (Burrow Burst, Stun). Code only moves, grows and fades the paintings.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-digby-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
['clod','burst','mound'].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const ar=n=>{const im=tex(n).image;return im&&im.width?im.width/im.height:1};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export class DigbyFX{
  constructor(scene,camera){this.sc=scene;this.cam=camera;this.items=[];this.shake=0}
  sprite(n,{center=[.5,.5],opacity=1}={}){const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,opacity});
    const s=new THREE.Sprite(m);s.center.set(...center);this.sc.add(s);return s}
  add(it){this.items.push(it);return it}
  later(t,f){this.add({k:'later',t:-t,f,life:0})}
  // a fountain of dirt bursting up from a spot (bottom-anchored); dark=true makes a sooty cloud (the Blind splat)
  burst(pos,h,{delay=0,life=.6,flip=false,dark=false,center=[.5,.06]}={}){const s=this.sprite('burst',{opacity:0,center});s.position.copy(pos);if(dark)s.material.color.setRGB(.42,.36,.32);
    return this.add({k:'burst',o:s,m:s.material,h,life,flip,t:-delay})}
  // a clod flying in an arc a -> c -> b, spinning
  clod(a,c,b,size,{time=.45,delay=0,onHit}={}){const s=this.sprite('clod',{opacity:0});s.position.copy(a);
    return this.add({k:'clod',o:s,m:s.material,a:a.clone(),c:c.clone(),b:b.clone(),size,life:time,t:-delay,onHit})}
  // a small chunk of dirt or a pebble thrown out and falling (debris)
  chunk(pos,size,{delay=0,v}={}){const s=this.sprite('clod',{opacity:0});s.position.copy(pos);s.material.rotation=rnd(0,6.3);
    return this.add({k:'chunk',o:s,m:s.material,v:v||V(rnd(-1.6,1.6),rnd(1.8,3.2),rnd(-1.2,1.2)),size,life:.7,t:-delay,spin:rnd(-8,8)})}
  // a dirt mound pushing up out of the floor (bottom-anchored) and sinking again: the tunnel under the ground
  mound(pos,w,{delay=0,life=.55}={}){const s=this.sprite('mound',{opacity:0,center:[.5,.08]});s.position.set(pos.x,0,pos.z);
    return this.add({k:'mound',o:s,m:s.material,w,life,t:-delay})}

  // ---- the three skills ----
  // Shovel Jab: dirt and pebbles burst off the target where the shovel hits; the armor cracks (text in the demo)
  jab(st,target,h,onHit){const S=st-1;const p=target.clone().add(V(-.18,h*.38,0));
    this.burst(p,h*[.5,.58,.66][S],{center:[.5,.4],life:.45});this.shake=.1;
    for(let i=0;i<[4,6,8][S];i++)this.chunk(p,[.07,.08,.09][S],{v:V(rnd(.2,2),rnd(1.2,2.6),rnd(-1,1))});
    this.later(.03,()=>onHit&&onHit())}
  // Dirt-Clod Toss: a clod flung from the shovel in a high arc; it splats over the target's face in a sooty cloud
  toss(st,from,target,h,onHit){const S=st-1;const b=target.clone().add(V(-.08,h*.82,0));const c=from.clone().lerp(b,.5).add(V(0,.7+.15*S,0));
    this.clod(from,c,b,[.22,.27,.32][S],{time:.5,onHit:()=>{this.burst(b.clone().add(V(0,-h*.18,0)),h*[.55,.62,.7][S],{center:[.5,.25],dark:true,life:.9});
      for(let i=0;i<[5,7,9][S];i++)this.chunk(b,[.06,.07,.08][S]);this.shake=.08;onHit&&onHit()}})}
  // Burrow Burst: mounds pop up one after another along the floor from Digby to the target, then the ground erupts
  burrow(st,from,target,h,onHit){const S=st-1,n=[5,6,7][S];
    for(let i=0;i<n;i++){const u=(i+1)/(n+1),p=from.clone().lerp(target,u).add(V(0,0,Math.sin(u*9)*.12));this.mound(p,[.42,.48,.54][S],{delay:i*.07});
      this.later(i*.07,()=>{this.shake=Math.max(this.shake,.04)})}
    const t=n*.07+.05;
    this.later(t,()=>{this.burst(target.clone().add(V(0,0,.02)),h*[1.05,1.25,1.45][S],{life:.75});this.mound(target,[.7,.8,.9][S],{life:.9});this.shake=.22;
      for(let i=0;i<[8,11,14][S];i++)this.chunk(target.clone().add(V(0,.2,0)),[.08,.1,.12][S]);
      if(S===2)this.later(.12,()=>this.burst(target.clone().add(V(.25,0,.2)),h*.9,{life:.6,flip:true}));
      onHit&&onHit()})}

  offset(){const s=this.shake;return s>0?[rnd(-1,1)*s*.25,rnd(-1,1)*s*.25]:[0,0]}
  update(dt){this.shake=Math.max(0,this.shake-dt*.9);
    for(let i=this.items.length-1;i>=0;i--){const it=this.items[i];it.t+=dt;if(it.t<0)continue;const u=it.life>0?Math.min(1,it.t/it.life):1;let dead=false;
      if(it.k==='later'){it.f();dead=true}
      else if(it.k==='burst'){const g=Math.min(1,u/.3),hh=it.h*(.5+.5*back(g));it.o.scale.set(hh*ar('burst')*(it.flip?-1:1),hh,1);it.m.opacity=u<.15?u/.15:Math.max(0,1-(u-.45)/.55);dead=u>=1}
      else if(it.k==='clod'){const a=it.a,b=it.b,c=it.c,w=1-u;it.o.position.set(w*w*a.x+2*w*u*c.x+u*u*b.x,w*w*a.y+2*w*u*c.y+u*u*b.y,w*w*a.z+2*w*u*c.z+u*u*b.z);
        it.o.scale.set(it.size*ar('clod'),it.size,1);it.m.rotation+=dt*9;it.m.opacity=Math.min(1,u*8);if(u>=1){it.onHit&&it.onHit();dead=true}}
      else if(it.k==='chunk'){it.v.y-=9*dt;it.o.position.addScaledVector(it.v,dt);if(it.o.position.y<.03){it.o.position.y=.03;it.v.set(it.v.x*.3,0,it.v.z*.3)}
        it.m.rotation+=it.spin*dt;it.o.scale.set(it.size,it.size,1);it.m.opacity=u<.7?1:1-(u-.7)/.3;dead=u>=1}
      else if(it.k==='mound'){const g=Math.min(1,u/.3),f=u>.6?Math.max(0,1-(u-.6)/.4):1;const ww=it.w*back(g);it.o.scale.set(ww,ww/ar('mound')*(.3+.7*f),1);it.m.opacity=Math.min(1,g*2)*f;dead=u>=1}
      if(dead){if(it.o)this.sc.remove(it.o);this.items.splice(i,1)}}}
}
