// Arlo's skill effects, built inside the 3D arena with art painted by Meshy in Arlo's style
// (art/fx-arlo-*.webp): a frost cut arc and ice crystals bursting out of the floor under the target
// (Frost Cleave), ice lances fired from his sword hand (Ice-Lance Burst), and a glowing rune circle on the
// floor under each ally with an ice shield rising over them (Rune Ward). Code only moves, grows and fades the paintings.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-arlo-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
['lance','crystal','arc','rune'].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const ar=n=>{const im=tex(n).image;return im&&im.width?im.width/im.height:1};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export class ArloFX{
  constructor(scene,camera){this.sc=scene;this.cam=camera;this.items=[];this.shake=0;
    this.light=new THREE.PointLight(0x9fe0ff,0,5);scene.add(this.light)}
  sprite(n,{center=[.5,.5],opacity=1,add=false}={}){const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,opacity,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
    const s=new THREE.Sprite(m);s.center.set(...center);this.sc.add(s);return s}
  add(it){this.items.push(it);return it}
  later(t,f){this.add({k:'later',t:-t,f,life:0})}
  flash(pos,k=1.6){this.light.position.copy(pos).add(V(0,.6,0));this.light.intensity=Math.max(this.light.intensity,k)}
  // an ice crystal cluster bursting up out of the floor (bottom-anchored), holding, then shattering into shards
  crystal(pos,h,{delay=0,hold=.55,flip=false,life=.32,tilt=0}={}){const s=this.sprite('crystal',{opacity:0,center:[.5,.04]});s.position.set(pos.x,0,pos.z);s.material.rotation=tilt;
    return this.add({k:'crystal',o:s,m:s.material,h,flip,life,hold,t:-delay,pos:pos.clone()})}
  // a small ice shard flying off and fading (crystal pieces when a cluster breaks)
  shard(pos,{delay=0,size=.12}={}){const s=this.sprite('crystal',{opacity:0});s.position.copy(pos);s.material.rotation=rnd(0,6.3);
    const v=V(rnd(-1.4,1.4),rnd(1.2,2.6),rnd(-1.2,1.2));return this.add({k:'shard',o:s,m:s.material,v,size,life:.55,t:-delay})}
  // the frost cut: a crescent of ice light wiped across the target's body, hollow side toward the enemy line
  arc(pos,r,{delay=0,flip=false,tilt=.45}={}){const s=this.sprite('arc',{opacity:0,add:true});s.position.copy(pos);s.material.rotation=tilt;
    return this.add({k:'arc',o:s,m:s.material,r,flip,life:.42,t:-delay})}
  // an ice lance flying straight from a to b; a flat card along the flight line that turns to face the camera
  lance(a,b,len,{delay=0,time=.32,onHit}={}){const m=new THREE.MeshBasicMaterial({map:tex('lance'),transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.position.copy(a);this.sc.add(o);
    return this.add({k:'lance',o,m,a:a.clone(),b:b.clone(),len,life:time,t:-delay,onHit})}
  // a rune circle flat on the floor: spins up, glows, then fades
  rune(pos,r,{delay=0,life=2.2}={}){const m=new THREE.MeshBasicMaterial({map:tex('rune'),transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.rotation.x=-Math.PI/2;o.position.set(pos.x,.025,pos.z);o.renderOrder=2;o.scale.setScalar(.001);this.sc.add(o);
    return this.add({k:'rune',o,m,r,life,t:-delay})}
  // an ice shield: a faceted see-through dome over an ally
  shield(pos,h,{delay=0,life=1.9,w=h*.46}={}){const g=new THREE.IcosahedronGeometry(1,1);
    const m=new THREE.MeshBasicMaterial({color:0x9fe6ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const wl=new THREE.LineBasicMaterial({color:0xe6fbff,transparent:true,opacity:0,blending:THREE.AdditiveBlending});
    const o=new THREE.Group();o.add(new THREE.Mesh(g,m));o.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),wl));o.position.set(pos.x,h*.4,pos.z);o.scale.set(.001,.001,.001);this.sc.add(o);
    return this.add({k:'shield',o,m,w:wl,wm:w,h,life,t:-delay})}

  // ---- the three skills ----
  // Frost Cleave: the cut lands on the target, then ice bursts up around its feet (more and bigger each stage)
  frostCleave(st,target,h,onHit,onHit2,gap=.5){const S=st-1,r=h*[.62,.7,.8][S];
    // cut 1, the chop down: a frost crescent wiped down across the target
    this.arc(target.clone().add(V(-.05,h*.55,.02)),r*.9,{flip:true,tilt:.45});this.flash(target,1.5);this.shake=.08;
    this.later(.06,()=>onHit&&onHit());
    // cut 2, the rising slash: a crescent sweeping up the other way, and ice bursts up out of the floor
    this.later(gap,()=>{this.arc(target.clone().add(V(-.05,h*.6,.02)),r*1.1,{flip:false,tilt:-.6});this.flash(target,2.2);this.shake=.16;onHit2&&onHit2();
      const n=[3,4,5][S],ch=h*[.62,.74,.88][S];
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.4,d=i===0?0:rnd(.28,.4);const p=target.clone().add(V(Math.cos(a)*d,0,Math.sin(a)*d*.8));
        this.crystal(p,i===0?ch:ch*rnd(.55,.75),{delay:.04+i*.05,flip:i%2===1,tilt:i===0?0:Math.cos(a)*.25})}
      this.later(.1,()=>{this.shake=Math.max(this.shake,.18);this.flash(target,2.4)})})}
  // Ice-Lance Burst: three lances leave his sword hand one after another and strike the target
  iceLance(st,from,target,h,onHit){const S=st-1,len=[.85,1.0,1.15][S];
    for(let i=0;i<3;i++){const b=target.clone().add(V(-.12,h*[.5,.66,.36][i],[0,.12,-.12][i]));const a=from.clone().add(V(0,[0,.08,-.06][i],[0,.06,-.06][i]));
      this.later(i*.16,()=>this.flash(a,1.2));this.lance(a,b,len,{delay:i*.16,time:.3,onHit:()=>{this.flash(b,1.4);this.shake=Math.max(this.shake,.06);
        for(let k=0;k<[3,4,6][S];k++)this.shard(b,{size:[.1,.12,.14][S]});onHit&&onHit(i)}})}}
  // Rune Ward: a rune circle under each ally, an ice shield rises over them, small crystals ring the circle
  runeWard(st,allies,onEach){const S=st-1;
    allies.forEach((A,i)=>{const d=i*.12,r=[.5,.56,.62][S]*(A.scale||1);this.rune(A.pos,r,{delay:d});this.shield(A.off?A.pos.clone().add(A.off):A.pos,A.h*1.2+.08,{delay:d+.25,w:A.w||A.h*.5});
      const n=[0,4,6][S];for(let k=0;k<n;k++){const a=k/n*Math.PI*2+.3;this.crystal(A.pos.clone().add(V(Math.cos(a)*r*.82,0,Math.sin(a)*r*.82)),A.h*.26,{delay:d+.3+k*.04,hold:1.1,flip:k%2===1})}
      this.later(d+.3,()=>onEach&&onEach(i))});this.flash(allies[0].pos,1.4)}

  offset(){const s=this.shake;return s>0?[rnd(-1,1)*s*.25,rnd(-1,1)*s*.25]:[0,0]}
  update(dt){this.shake=Math.max(0,this.shake-dt*.9);this.light.intensity=Math.max(0,this.light.intensity-dt*4);
    const cam=this.cam;
    for(let i=this.items.length-1;i>=0;i--){const it=this.items[i];it.t+=dt;if(it.t<0)continue;const u=it.life>0?Math.min(1,it.t/it.life):1;let dead=false;
      if(it.k==='later'){it.f();dead=true}
      else if(it.k==='crystal'){const g=Math.min(1,it.t/it.life),hh=it.h*back(g);const end=it.life+it.hold;
        let k=1;if(it.t>end){k=Math.max(0,1-(it.t-end)/.18);if(!it.broke){it.broke=true;for(let j=0;j<4;j++)this.shard(it.pos.clone().add(V(0,it.h*.45,0)),{size:it.h*.16})}}
        it.o.scale.set(hh*ar('crystal')*(it.flip?-1:1)*(.7+.3*k),hh*k,1);it.m.opacity=Math.min(1,g*3)*k;dead=k<=0}
      else if(it.k==='shard'){it.v.y-=7*dt;it.o.position.addScaledVector(it.v,dt);it.o.scale.set(it.size,it.size,1);it.m.opacity=1-u;dead=u>=1}
      else if(it.k==='arc'){const r=it.r*(1+.25*ease(u));it.o.scale.set(r*1.35*ar('arc')*(it.flip?-1:1),r*1.35,1);it.m.opacity=u<.25?u/.25:Math.max(0,1-(u-.25)/.75);dead=u>=1}
      else if(it.k==='lance'){const x0=it.b.clone().sub(it.a).normalize();const p=it.a.clone().lerp(it.b,ease(u*.85+.15*u*u)).addScaledVector(x0,it.len*.5*(1-u));it.o.position.copy(p);
        // align the card with the flight line, facing the camera as much as it can
        const x=it.b.clone().sub(it.a).normalize(),toC=cam?cam.position.clone().sub(p).normalize():V(0,0,1);const z=toC.sub(x.clone().multiplyScalar(toC.dot(x))).normalize(),y=z.clone().cross(x);
        it.o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));it.o.scale.set(it.len,it.len/ar('lance'),1);it.m.opacity=Math.min(1,u*6);
        if(u>=1){it.onHit&&it.onHit();dead=true}}
      else if(it.k==='rune'){const g=Math.min(1,it.t/.35);it.o.scale.setScalar(it.r*2*back(g));it.o.rotation.z+=dt*1.2;
        const f=it.t>it.life-.5?Math.max(0,(it.life-it.t)/.5):1;it.m.opacity=Math.min(1,g*1.5)*f*(.85+.15*Math.sin(it.t*9));dead=it.t>=it.life}
      else if(it.k==='shield'){const g=Math.min(1,it.t/.4),b=back(g);it.o.scale.set(it.wm*b*1.1,it.h*.64*b*1.1,it.wm*b*1.1);it.o.rotation.y+=dt*.6;
        const f=it.t>it.life-.45?Math.max(0,(it.life-it.t)/.45):1;it.m.opacity=.14*Math.min(1,g*2)*f;it.w.opacity=.5*Math.min(1,g*2)*f;dead=it.t>=it.life}
      if(dead){if(it.o){this.sc.remove(it.o);it.o.traverse&&it.o.traverse(c=>{c.geometry&&c.geometry.dispose&&c.geometry.dispose()})}this.items.splice(i,1)}}}
}
