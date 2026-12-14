// Crag's skill effects, built inside the 3D arena (they happen on the ground: cracks, rocks, crystals,
// walls), using art painted by Meshy in Crag's style (art/fx-crag-*.webp). Code only moves, grows and fades it.
import * as THREE from '../three.module.min.js';

const BASE=new URL('..',import.meta.url).href;
const tl=new THREE.TextureLoader(),TEX={};
function tex(n){if(!TEX[n]){const t=tl.load(BASE+'art/fx-crag-'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;TEX[n]=t}return TEX[n]}
['crack','dust','crystal','wall','rock1','rock2','rock3','rock4','shard1','shard2','shard3','shard4'].forEach(tex);
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const ease=u=>u*u*(3-2*u),back=u=>{const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};

export class CragFX{
  constructor(scene){this.sc=scene;this.items=[];this.shake=0;this.light=new THREE.PointLight(0xffa040,0,5);scene.add(this.light)}
  // a flat piece of painted ground (the crack) lying on the floor
  decal(n,pos,size,{life=1.6,grow=.12,rot=rnd(0,6.3),glow=0}={}){
    const m=new THREE.MeshBasicMaterial({map:tex(n),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    const g=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);g.rotation.set(-Math.PI/2,0,rot);g.position.set(pos.x,.012,pos.z);g.renderOrder=1;this.sc.add(g);
    this.items.push({k:'decal',o:g,m,size,life,grow,t:0});if(glow){this.light.position.set(pos.x,.4,pos.z);this.light.intensity=Math.max(this.light.intensity,glow)}return g}
  // a painted thing that faces the camera and flies (rocks, shards, pebbles)
  fly(n,pos,size,{vel=new THREE.Vector3(),g=-9,spin=rnd(-6,6),life=1}={}){
    const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false,rotation:rnd(0,6.3)});const s=new THREE.Sprite(m);s.scale.setScalar(size);s.position.copy(pos);this.sc.add(s);
    this.items.push({k:'fly',o:s,m,vel:vel.clone(),g,spin,life,t:0,size})}
  // a dust puff that swells and fades
  dust(pos,size,life=.9){const m=new THREE.SpriteMaterial({map:tex('dust'),transparent:true,depthWrite:false,opacity:.95});const s=new THREE.Sprite(m);s.center.set(.5,.15);s.position.copy(pos);this.sc.add(s);
    this.items.push({k:'dust',o:s,m,size,life,t:0})}
  // something that bursts up out of the ground and later sinks back (crystals, walls)
  rise(n,pos,h,{life=1.6,up=.16,down=.3,delay=0,wide=1,onUp}={}){
    const m=new THREE.SpriteMaterial({map:tex(n),transparent:true,depthWrite:false});const s=new THREE.Sprite(m);s.center.set(.5,0);s.position.set(pos.x,0,pos.z);s.scale.set(.001,.001,1);this.sc.add(s);
    const it={k:'rise',o:s,m,h,life,up,down,t:-delay,wide,onUp,ar:0};this.items.push(it);return it}
  burst(n,pos,count,{spd=[1.5,3.2],size=[.12,.22],up=[2.5,4.5],life=[.7,1.1]}={}){
    for(let i=0;i<count;i++){const a=rnd(0,6.3),v=rnd(...spd);this.fly(pick(n),pos.clone().add(new THREE.Vector3(0,.1,0)),rnd(...size),{vel:new THREE.Vector3(Math.cos(a)*v,rnd(...up),Math.sin(a)*v*.6),life:rnd(...life)})}}
  later(s,f){this.items.push({k:'later',t:-s,f,life:0})}
  update(dt){
    for(const it of this.items){it.t+=dt;if(it.t<0)continue;const u=Math.min(1,it.t/(it.life||1));
      if(it.k==='later'&&!it.fired){it.fired=1;it.f()}
      if(it.k==='decal'){const g=Math.min(1,it.t/it.grow);it.o.scale.setScalar(it.size*(.35+.65*ease(g)));it.m.opacity=u<.6?1:1-(u-.6)/.4}
      if(it.k==='fly'){it.vel.y+=it.g*dt;it.o.position.addScaledVector(it.vel,dt);if(it.o.position.y<.05&&it.vel.y<0){it.o.position.y=.05;it.vel.multiplyScalar(.35);it.vel.y=Math.abs(it.vel.y)*.4}
        it.m.rotation+=it.spin*dt;it.m.opacity=u<.7?1:1-(u-.7)/.3}
      if(it.k==='dust'){it.o.scale.setScalar(it.size*(.4+.9*ease(Math.min(1,u*1.6))));it.m.opacity=.95*(1-u)}
      if(it.k==='rise'){const im=it.m.map.image;if(im&&im.width)it.ar=im.width/im.height;const t=it.t,L=it.life;
        let k=t<it.up?back(t/it.up):t<L-it.down?1:Math.max(0,1-(t-(L-it.down))/it.down);
        if(t>=it.up&&!it.upd){it.upd=1;it.onUp&&it.onUp()}
        // grows up out of the ground (height) and sinks back at the end
        it.o.scale.set(it.h*(it.ar||.7)*it.wide*Math.min(1,.6+.4*k),Math.max(.001,it.h*k),1);it.m.opacity=t>L-it.down*.5?Math.max(0,1-(t-(L-it.down*.5))/(it.down*.5)):1}}
    this.items=this.items.filter(it=>{const dead=it.t>=(it.life||0)&&(it.k!=='later'||it.fired);if(dead&&it.o){this.sc.remove(it.o);it.m.dispose();it.o.geometry&&it.o.geometry.dispose()}return!dead});
    this.light.intensity=Math.max(0,this.light.intensity-dt*6);this.shake=Math.max(0,this.shake-dt*.5)}

  // ---------------- skills (k = evolution stage 1..3: same skill, bigger each stage) ----------------
  // Seismic Strike: the hammer comes down on the target: the ground shatters under it, rocks burst up,
  // then an aftershock crack runs along the floor to every other enemy and erupts under each of them.
  seismic(k,main,others,onHit){
    const at=main.clone();this.decal('crack',at,[1.3,1.7,2.2][k-1],{life:[1.6,1.9,2.3][k-1],glow:[2,3,4.5][k-1]});
    this.dust(at.clone().add(new THREE.Vector3(-.25,0,.2)),[.9,1.1,1.4][k-1]);this.burst(['rock1','rock2','rock3','rock4'],at,[6,9,14][k-1],{size:[.12,.24].map(x=>x*[1,1.15,1.3][k-1])});
    this.shake=[.05,.08,.12][k-1];onHit(0);
    others.forEach((p,i)=>{const from=at.clone(),to=p.clone(),n=6;
      for(let j=1;j<=n;j++){const q=from.clone().lerp(to,j/n);this.later(.08+j*.05+i*.05,()=>this.decal('crack',q,[.35,.42,.5][k-1],{life:.9,grow:.06}))}
      this.later(.1+n*.05+i*.05,()=>{this.decal('crack',to,[.8,1,1.25][k-1],{life:1.3,glow:1.5});this.dust(to,[.6,.75,.9][k-1],.7);this.burst(['rock1','rock2','rock3','rock4'],to,[3,4,6][k-1],{size:[.1,.18]});
        if(k===3)this.rise('crystal',to.clone().add(new THREE.Vector3(.1,0,.15)),.55,{life:1.1,up:.12,down:.25});onHit(i+1)})})}
  // Crystal Burst: the hammer strikes the ground where Crag stands; a crack races across the floor to the
  // target and geode crystals erupt under it one after another, then shatter (armor broken).
  crystal(k,from,to,onSpike,onBreak){
    this.decal('crack',from,[.7,.8,.95][k-1],{life:1.2,glow:1.5});this.dust(from,.6,.6);this.shake=.03;
    const n=8;for(let j=1;j<=n;j++){const q=from.clone().lerp(to,j/n);this.later(j*.035,()=>this.decal('crack',q,[.3,.36,.42][k-1],{life:1.2,grow:.05}))}
    const spikes=k===3?[[0,0,0,1.25],[-.32,0,.28,.85],[.3,0,-.3,.9],[.28,0,.32,.7],[-.3,0,-.28,.75]]:[[-.28,0,.28,.75],[.26,0,-.24,.8],[0,0,0,1]];
    const H=[.8,.88,.95][k-1],t0=n*.035+.05;
    spikes.forEach(([x,y,z,s],i)=>{const p=to.clone().add(new THREE.Vector3(x,0,z));
      this.rise('crystal',p,H*s,{life:1.9-i*.12,up:.14,down:.18,delay:t0+i*.16,onUp:()=>{this.burst(['shard1','shard2','shard3','shard4'],p,3,{size:[.08,.14],spd:[1,2.2],up:[1.5,3]});this.dust(p,.45,.5);this.shake=Math.max(this.shake,.03);onSpike(i)}})});
    // the crystals shatter as they sink: a spray of shards, and the target's armor is broken
    this.later(t0+spikes.length*.16+1.05,()=>{this.burst(['shard1','shard2','shard3','shard4'],to.clone().add(new THREE.Vector3(0,.5,0)),[10,14,22][k-1],{spd:[1.5,3.5],up:[1.5,4],size:[.09,.17]});onBreak()})}
  // Earthen Bulwark: Crag stomps and stone walls burst out of the ground in front of every ally
  // (one slab at stage 1, two at stage 2, a three-slab rampart at stage 3), then crumble back down.
  bulwark(k,allies,dur=5){
    allies.forEach((a,i)=>{const front=a.pos.clone().add(new THREE.Vector3(a.gap||.6,0,.05));
      const slabs=k===1?[[0,0,1]]:k===2?[[0,-.28,.95],[0,.28,.95]]:[[0,0,1.1],[-.08,-.42,.9],[-.08,.42,.9]];
      slabs.forEach(([dx,dz,s],j)=>{const p=front.clone().add(new THREE.Vector3(dx,0,dz));const h=a.h*[.62,.68,.74][k-1]*s;
        this.rise('wall',p,h,{life:dur,up:.22,down:.45,delay:i*.12+j*.07,onUp:()=>{this.dust(p.clone().add(new THREE.Vector3(0,0,.15)),.55,.7);this.burst(['rock1','rock2','rock3','rock4'],p,2,{size:[.06,.1],spd:[.6,1.4],up:[1.2,2.2]})}})});
      this.later(i*.12,()=>this.decal('crack',front,[.6,.75,.9][k-1],{life:1.1,grow:.08}))});
    this.later(dur-.45,()=>allies.forEach(a=>{const p=a.pos.clone().add(new THREE.Vector3(a.gap||.6,0,.05));this.dust(p,.8,.9);this.burst(['rock1','rock2','rock3','rock4'],p,[3,4,6][k-1],{size:[.08,.14],spd:[.8,1.8],up:[1.5,2.5]})}));
    this.shake=.03}
  offset(){return this.shake?[(Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake]:[0,0]}
}
