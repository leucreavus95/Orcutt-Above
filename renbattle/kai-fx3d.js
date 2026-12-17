// Kai's skill effects, built inside the 3D arena with art painted by Meshy in Kai's style
// (art/fx-kai-*.webp): a hurled water spear, a ring wave that rolls across the floor, and water currents
// coiling around allies. Code only moves, grows and fades the paintings.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-kai-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
const DROPS=['drop1','drop2','drop3','drop4'];['lance','splash','ring','wave','current',...DROPS].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const ar=n=>{const im=tex(n).image;return im&&im.width?im.width/im.height:1};

export class KaiFX{
  constructor(scene,camera){this.sc=scene;this.cam=camera;this.items=[];this.shake=0;this.light=new THREE.PointLight(0x5fe6ff,0,5);scene.add(this.light)}
  sprite(n,{center=[.5,.5],opacity=1}={}){const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,opacity});const s=new THREE.Sprite(m);s.center.set(...center);this.sc.add(s);return s}
  add(it){this.items.push(it);return it}
  later(t,f){this.add({k:'later',t:-t,f,life:0})}
  // flat painting lying on the floor (the ring), growing outward
  floorRing(pos,r0,r1,{life=.9,delay=0}={}){const m=new THREE.MeshBasicMaterial({map:tex('ring'),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    const g=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);g.rotation.x=-Math.PI/2;g.position.set(pos.x,.015,pos.z);g.scale.setScalar(.001);g.renderOrder=1;this.sc.add(g);
    return this.add({k:'fring',o:g,m,r0,r1,life,t:-delay})}
  // a splash, wave or current that grows up out of the floor and sinks back
  rise(n,pos,h,{life=1,up=.15,down=.3,delay=0,wide=1,onUp}={}){const s=this.sprite(n,{center:[.5,0]});s.position.set(pos.x,pos.y||0,pos.z);s.scale.set(.001,.001,1);
    return this.add({k:'rise',o:s,m:s.material,n,h,life,up,down,t:-delay,wide,onUp})}
  drops(pos,count,{spd=[1,2.4],up=[1.6,3.2],size=[.06,.12],life=[.6,1]}={}){
    for(let i=0;i<count;i++){const s=this.sprite(pick(DROPS));s.position.copy(pos);s.scale.setScalar(rnd(...size));const a=rnd(0,6.3),v=rnd(...spd);
      this.add({k:'fly',o:s,m:s.material,vel:new THREE.Vector3(Math.cos(a)*v,rnd(...up),Math.sin(a)*v*.6),life:rnd(...life),t:0})}}
  // a projectile painting flying from a to b, turned along its path on screen
  fly(n,a,b,len,{time=.28,onHit}={}){const s=this.sprite(n,{center:[.85,.5]});s.position.copy(a);s.scale.set(len,len/ar(n),1);
    return this.add({k:'shot',o:s,m:s.material,a:a.clone(),b:b.clone(),len,life:time,t:0,onHit,n})}
  // something that slides along the floor from a to b (the rolling wave)
  slide(n,a,b,h,{time=.6,delay=0,onHit}={}){const s=this.sprite(n,{center:[.5,0]});s.position.copy(a);s.scale.set(.001,.001,1);
    return this.add({k:'slide',o:s,m:s.material,a:a.clone(),b:b.clone(),h,n,life:time,t:-delay,onHit})}
  // painted water currents circling a spot, for a while
  orbit(n,pos,r,h,count,dur){const list=[];for(let i=0;i<count;i++){const s=this.sprite(n,{center:[.5,0],opacity:.9});list.push(s)}
    return this.add({k:'orbit',list,pos:pos.clone(),r,h,life:dur,t:0,n})}
  update(dt){const cam=this.cam;
    for(const it of this.items){it.t+=dt;if(it.t<0)continue;const u=Math.min(1,it.t/(it.life||1));
      if(it.k==='later'&&!it.fired){it.fired=1;it.f()}
      if(it.k==='fring'){const r=it.r0+(it.r1-it.r0)*ease(u);it.o.scale.setScalar(r*2);it.m.opacity=u<.5?1:1-(u-.5)/.5}
      if(it.k==='rise'){const t=it.t,L=it.life;const k=t<it.up?back(t/it.up):t<L-it.down?1:Math.max(0,1-(t-(L-it.down))/it.down);
        if(t>=it.up&&!it.upd){it.upd=1;it.onUp&&it.onUp()}it.o.scale.set(it.h*ar(it.n)*it.wide*Math.min(1,.6+.4*k),Math.max(.001,it.h*k),1);it.m.opacity=t>L-it.down*.6?Math.max(0,(L-t)/(it.down*.6)):1}
      if(it.k==='fly'){it.vel.y-=8*dt;it.o.position.addScaledVector(it.vel,dt);it.m.opacity=u<.6?1:1-(u-.6)/.4}
      if(it.k==='shot'){const p=it.a.clone().lerp(it.b,ease(Math.min(1,u*1.05)));it.o.position.copy(p);
        // turn the painting to point the way it flies, as seen by the camera
        const sa=it.a.clone().project(cam),sb=it.b.clone().project(cam);it.m.rotation=Math.atan2((sb.y-sa.y),(sb.x-sa.x)*cam.aspect);
        if(u>=1&&!it.hit){it.hit=1;it.onHit&&it.onHit()}}
      if(it.k==='slide'){const p=it.a.clone().lerp(it.b,u);it.o.position.set(p.x,0,p.z);const g=Math.min(1,u*3);it.o.scale.set(it.h*ar(it.n)*g,it.h*g,1);
        it.m.opacity=u<.8?1:1-(u-.8)/.2;if(u>=.92&&!it.hit){it.hit=1;it.onHit&&it.onHit()}}
      if(it.k==='orbit'){const fade=Math.min(1,it.t/.35,(it.life-it.t)/.5);it.list.forEach((s,i)=>{const a=it.t*2.4+i*Math.PI*2/it.list.length;
          s.position.set(it.pos.x+Math.cos(a)*it.r,0,it.pos.z+Math.sin(a)*it.r*.7);s.scale.set(it.h*ar(it.n)*.75*Math.max(.05,fade),it.h*Math.max(.05,fade)*(1+.06*Math.sin(it.t*5+i)),1);s.material.opacity=.9*Math.max(0,fade);
          // flip the coil on the far side so the spiral seems to wrap around
          s.material.rotation=0;s.scale.x*=Math.sin(a)>0?1:-1})}}
    this.items=this.items.filter(it=>{const dead=it.t>=(it.life||0)&&(it.k!=='later'||it.fired)&&(it.k!=='shot'||it.hit);
      if(dead){const objs=it.list||(it.o?[it.o]:[]);for(const o of objs){this.sc.remove(o);o.material.dispose();o.geometry&&o.geometry!==undefined&&o.isMesh&&o.geometry.dispose()}}return!dead});
    this.light.intensity=Math.max(0,this.light.intensity-dt*5);this.shake=Math.max(0,this.shake-dt*.5)}
  offset(){return this.shake?[(Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake]:[0,0]}

  // ---------------- skills (k = evolution stage 1..3: same skill, bigger each stage) ----------------
  // Tidal Thrust: Kai hurls a spear of water from his trident; it strikes the target (piercing straight through
  // at stage 3) and bursts into a splash, leaving the target dripping and slowed.
  thrust(k,from,target,onHit){const to=target.clone().add(new THREE.Vector3(0,.7,0));const end=k===3?to.clone().add(to.clone().sub(from).setY(0).normalize().multiplyScalar(1.1)):to;
    // the lance picture is centred on its position, so start it half a length ahead of the trident tip (its tail at the tip, not across his face)
    const L=[.9,1.15,1.45][k-1],st=from.clone().add(end.clone().sub(from).normalize().multiplyScalar(L*.5));
    this.fly('lance',st,end,L,{time:[.3,.28,.36][k-1]});
    this.later([.3,.28,.36][k-1]*(k===3?.62:1),()=>{this.rise('splash',target,[.85,1.05,1.3][k-1],{life:.75,up:.1,down:.35});this.drops(to,[6,9,13][k-1]);
      this.floorRing(target,.15,[.55,.7,.85][k-1],{life:.7});this.light.position.copy(to);this.light.intensity=[1.5,2,3][k-1];this.shake=[.03,.05,.07][k-1];onHit()});
    if(k===3)this.later(.36,()=>{this.rise('splash',end.clone().setY(0),.8,{life:.6,up:.1,down:.3});this.drops(end,5)})}
  // the target drips and gathers puddle rings while it is slowed
  slowed(pos,h,dur=3){for(let t=0;t<dur;t+=.28)this.later(t,()=>{const p=pos.clone().add(new THREE.Vector3(rnd(-.18,.18),h*rnd(.5,.95),rnd(-.1,.1)));
      const s=this.sprite(pick(DROPS));s.position.copy(p);s.scale.setScalar(rnd(.05,.09));this.add({k:'fly',o:s,m:s.material,vel:new THREE.Vector3(0,-.3,0),life:.7,t:0})});
    for(let t=0;t<dur;t+=.9)this.later(t,()=>this.floorRing(pos,.1,.45,{life:.9}))}
  // Shellspin Wave: Kai spins and a ring wave spreads across the floor; a curling wave rolls into every enemy
  // and washes their buffs away. One ring at stage 1, two at stage 2, three at stage 3.
  wave(k,from,targets,onHit){for(let r=0;r<k;r++)this.floorRing(from,.3,[2.8,3.4,4][k-1]-r*.5,{life:.95,delay:r*.18});
    this.rise('splash',from,.6,{life:.5,up:.08,down:.25});this.shake=.03;
    targets.forEach((p,i)=>{const a=from.clone().lerp(p,.25);this.slide('wave',a,p.clone().add(new THREE.Vector3(-.15,0,0)),[.7,.85,1.05][k-1],{time:.55,delay:.05+i*.06,
      onHit:()=>{this.rise('splash',p,[.75,.9,1.1][k-1],{life:.7,up:.1,down:.3});this.drops(p.clone().add(new THREE.Vector3(0,.6,0)),[4,6,9][k-1]);this.shake=Math.max(this.shake,.04);onHit(i)}})})}
  // Guardian Current: Kai raises the trident; a splash erupts at his feet and water currents coil around
  // every ally (two at stage 1, three at stage 2, four at stage 3), shielding them, then splash away.
  current(k,from,allies,dur=5){this.rise('splash',from,.9,{life:.6,up:.1,down:.3});this.drops(from.clone().add(new THREE.Vector3(0,.4,0)),6);
    allies.forEach((a,i)=>this.later(.12+i*.1,()=>{this.orbit('current',a.pos,.42,a.h*1.05,k+1,dur);this.floorRing(a.pos,.2,.55,{life:.8});
      this.later(dur-.3,()=>{this.rise('splash',a.pos,a.h*.7,{life:.55,up:.08,down:.3});this.drops(a.pos.clone().add(new THREE.Vector3(0,.5,0)),5)})}))}
}
