// Status effects (burn, freeze, poison) for any creature in the 3D arena: a 3D model or a painted
// card. One system; each status is a "look" made of the same parts:
//   • particles that live on the creature's body (flames / frost shards / bubbles), painted soft with
//     a darker rim so they sit with the cartoon models and paintings
//   • a colour wash over the creature (warm / icy / sickly), pulsing gently
//   • for 3D models, a thin animated shell hugging the body (fire / ice / toxic sheen)
//   • freeze also slows the creature's own animation to a crawl
// Strength 1-3 follows the evolution stage of whoever applied it.
import * as THREE from '../three.module.min.js';

/* ---------- painted particle textures (drawn once) ---------- */
function tex(draw,w=64,h=64){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const TEX={
  flame:tex((x,w,h)=>{// a cartoon flame tongue: dark red rim, orange body, yellow core
    const shape=(s)=>{x.beginPath();x.moveTo(w/2,h*.04+h*(1-s)*.5);x.bezierCurveTo(w*(.5+.42*s),h*.4,w*(.5+.36*s),h*.95,w/2,h*.97);x.bezierCurveTo(w*(.5-.36*s),h*.95,w*(.5-.42*s),h*.4,w/2,h*.04+h*(1-s)*.5)};
    shape(1);x.fillStyle='#b3311a';x.fill();shape(.82);x.fillStyle='#ff7a1a';x.fill();shape(.55);x.fillStyle='#ffc247';x.fill();shape(.28);x.fillStyle='#fff1b8';x.fill()},64,96),
  shard:tex((x,w,h)=>{// an ice crystal: deep blue rim, pale body, white glint
    const d=(s,c)=>{x.beginPath();x.moveTo(w/2,h*(.5-.46*s));x.lineTo(w*(.5+.2*s),h/2);x.lineTo(w/2,h*(.5+.46*s));x.lineTo(w*(.5-.2*s),h/2);x.closePath();x.fillStyle=c;x.fill()};
    d(1,'#2a5fa8');d(.8,'#9fd8ff');d(.45,'#e9f8ff');x.fillStyle='#fff';x.fillRect(w*.46,h*.25,w*.05,h*.16)},48,96),
  flake:tex((x,w,h)=>{x.strokeStyle='#eaf8ff';x.lineWidth=3;x.lineCap='round';for(let i=0;i<3;i++){x.save();x.translate(w/2,h/2);x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,-h*.42);x.lineTo(0,h*.42);x.moveTo(-6,-h*.28);x.lineTo(0,-h*.2);x.lineTo(6,-h*.28);x.stroke();x.restore()}},48,48),
  bubble:tex((x,w,h)=>{// a toxic bubble: dark green rim, translucent body, highlight
    x.beginPath();x.arc(w/2,h/2,w*.44,0,7);x.fillStyle='rgba(40,110,30,1)';x.fill();x.beginPath();x.arc(w/2,h/2,w*.37,0,7);const g=x.createRadialGradient(w*.42,h*.4,2,w/2,h/2,w*.37);g.addColorStop(0,'#d9ff8a');g.addColorStop(1,'#62c23a');x.fillStyle=g;x.fill();
    x.beginPath();x.ellipse(w*.38,h*.34,w*.1,h*.07,-.6,0,7);x.fillStyle='rgba(255,255,255,.9)';x.fill()}),
  ember:tex((x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'#fff6d0');g.addColorStop(.35,'#ffc24a');g.addColorStop(.7,'rgba(230,110,30,.55)');g.addColorStop(1,'rgba(200,60,20,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},32,32),
  rune:tex((x,w,h)=>{const c=w/2;x.translate(c,c);
    const ring=(r,lw,col)=>{x.beginPath();x.arc(0,0,r,0,7);x.lineWidth=lw;x.strokeStyle=col;x.stroke()};
    ring(c*.92,c*.07,'rgba(150,50,10,.9)');ring(c*.92,c*.04,'#ffcf6a');ring(c*.7,c*.05,'rgba(150,50,10,.8)');ring(c*.7,c*.025,'#ffe9a8');
    for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.beginPath();x.moveTo(0,-c*.9);x.quadraticCurveTo(c*.06,-c*.8,0,-c*.72);x.quadraticCurveTo(-c*.06,-c*.8,0,-c*.9);x.fillStyle='#ffb347';x.fill();x.restore()}
    const g=x.createRadialGradient(0,0,c*.1,0,0,c*.7);g.addColorStop(0,'rgba(255,200,90,.35)');g.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,c*.7,0,7);x.fill()},256,256),
  drip:tex((x,w,h)=>{x.beginPath();x.moveTo(w/2,h*.05);x.quadraticCurveTo(w*.9,h*.7,w/2,h*.95);x.quadraticCurveTo(w*.1,h*.7,w/2,h*.05);x.fillStyle='#2f7a24';x.fill();x.beginPath();x.moveTo(w/2,h*.2);x.quadraticCurveTo(w*.75,h*.7,w/2,h*.85);x.quadraticCurveTo(w*.25,h*.7,w/2,h*.2);x.fillStyle='#8fe04a';x.fill()},32,48)};

const LOOK={
  ward:  {wash:new THREE.Color(1.0,.88,.66),shell:new THREE.Color(1,.78,.35),shellA:.55,anim:1,buff:true},
  burn:  {wash:new THREE.Color(1.0,.55,.3),shell:new THREE.Color(1,.45,.1),shellA:.6,anim:1},
  freeze:{wash:new THREE.Color(.55,.78,1.0),shell:new THREE.Color(.78,.94,1),shellA:.65,anim:.08},
  poison:{wash:new THREE.Color(.6,1.0,.45),shell:new THREE.Color(.45,.9,.2),shellA:.5,anim:1}};

/* ---------- where on the body particles can appear ---------- */
// models: real points on the skin (follow the animation); cards: points inside the painting's silhouette
function bodyPoints(target){
  if(target.kind==='model'){const out=[];target.obj.traverse(o=>{if(o.isSkinnedMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=Math.max(1,p.count/160|0))out.push({mesh:o,i})}});return out}
  // card: sample the image's alpha
  const im=target.image,c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);const d=x.getImageData(0,0,64,64).data,out=[];
  for(let y=0;y<64;y+=2)for(let xx=0;xx<64;xx+=2)if(d[(y*64+xx)*4+3]>140)out.push({u:xx/64,v:1-y/64});return out}
const _v=new THREE.Vector3();
function pointWorld(target,p,out){
  if(p.mesh){p.mesh.getVertexPosition(p.i,out);return p.mesh.localToWorld(out)}  // skinned position, follows the pose
  // a painted card always faces the camera: place the point across the card using the camera's right and up
  const c=target.card,sx=c.scale.x,sy=c.scale.y,base=c.getWorldPosition(_b),cam=target.camera;
  _r.setFromMatrixColumn(cam.matrixWorld,0);_u.setFromMatrixColumn(cam.matrixWorld,1);
  return out.copy(base).addScaledVector(_r,(p.u-.5)*sx).addScaledVector(_u,p.v*sy).addScaledVector(_r.cross(_u),.05)}
const _b=new THREE.Vector3(),_r=new THREE.Vector3(),_u=new THREE.Vector3(),_b2=new THREE.Vector3(),_c=new THREE.Vector3(),_f=new THREE.Vector3();

/* ---------- the shell: a thin, animated skin around a 3D model ---------- */
function makeShell(target,look,kind){
  const shells=[],uT={value:0},uC={value:look.shell.clone()},uA={value:0};
  target.obj.traverse(o=>{if(!o.isSkinnedMesh)return;
    const m=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.uniforms.uC=uC;sh.uniforms.uA=uA;sh.uniforms.uK={value:kind==='burn'?0:kind==='freeze'?1:kind==='poison'?2:3};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN;uniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n')
        .replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed+=normalize(objectNormal)*0.012;')
        .replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normalize(mat3(modelMatrix)*objectNormal);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN;uniform float uT;uniform vec3 uC;uniform float uA;uniform float uK;\nfloat h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}\nfloat n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );',`vec3 V=normalize(cameraPosition-vW);float rim=pow(1.-abs(dot(V,vN)),2.);
          float a;
          if(uK<.5){float f=n(vW*7.+vec3(0,-uT*2.6,0));a=smoothstep(.45,.85,f+rim*.6)*(.55+.45*rim);}        // fire licks rising up the body
          else if(uK<1.5){float f=n(vW*11.);a=(.35+.65*rim)*(.6+.4*step(.62,f));}                          // ice: glassy rim + frosted patches
          else if(uK<2.5){float f=n(vW*6.+vec3(0,uT*.8,0));a=smoothstep(.4,.9,f)*(.4+.6*rim);}                // poison: slow oily sheen
          else{float b=.55+.45*sin(uT*3.+vW.y*6.);a=pow(rim,1.4)*(.7+.3*b);}                                  // ward: a calm golden rim that breathes
          vec4 diffuseColor=vec4(uC*(1.+rim*.6),a*uA);`)};
    const s=new THREE.SkinnedMesh(o.geometry,m);s.bind(o.skeleton,o.bindMatrix);s.position.copy(o.position);s.quaternion.copy(o.quaternion);s.scale.copy(o.scale);s.renderOrder=3;s.frustumCulled=false;
    o.parent.add(s);shells.push(s)});
  return{shells,uT,uA,remove(){shells.forEach(s=>{s.parent.remove(s);s.material.dispose()})}}}

/* ---------- the wash: tint the creature's own colours ---------- */
function washOf(target){
  if(target.kind==='card'){const m=target.card.material;return{set(c,k){m.color.setRGB(1,1,1).lerp(c,Math.min(.9,k*1.5))},reset(){m.color.setRGB(1,1,1)}}}
  const mats=[];target.obj.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.shell)mats.push(o.material)});
  return{set(c,k){mats.forEach(m=>{m.color.setRGB(1,1,1).lerp(c,k)})},reset(){mats.forEach(m=>m.color.setRGB(1,1,1))}}}

/* ---------- a status on a target ---------- */
export class Status{
  constructor(scene,target,kind,strength=1){
    this.scene=scene;this.t=target;this.kind=kind;this.k=strength;this.age=0;this.alive=true;this.dur=6;
    this.look=LOOK[kind];this.pts=bodyPoints(target);this.parts=[];this.wash=washOf(target);
    this.shell=target.kind==='model'?makeShell(target,this.look,kind):null;
    if(this.look.buff)this.makeBuff();
    if(kind==='freeze'){// frost shards stick to the body for the whole freeze
      const n=[8,13,20][this.k-1];for(let i=0;i<n;i++)this.spawn('shard',{stay:true,s:rnd(.13,.22)*[1,1.15,1.35][this.k-1]})}
  }
  // where the creature stands, and how tall it is
  base(out){if(this.t.kind==='model'){// centre between the feet, on the ground
      if(!this._feet){this._feet=[];this.t.obj.traverse(o=>{if(o.isBone&&(o.name==='LeftFoot'||o.name==='RightFoot'))this._feet.push(o)})}
      if(this._feet.length===2){this._feet[0].getWorldPosition(out);this._feet[1].getWorldPosition(_f);out.add(_f).multiplyScalar(.5);out.y=this.t.obj.getWorldPosition(_f).y;return out}
      return this.t.obj.getWorldPosition(out)}
    return this.t.card.getWorldPosition(out)}
  height(){return this.t.kind==='model'?(this.t.h||1.25):this.t.card.scale.y}
  makeBuff(){const k=this.k,H=this.height(),R=[.55,.65,.78][k-1]*Math.max(.8,H*.75);
    const rune=new THREE.Mesh(new THREE.PlaneGeometry(R*2,R*2),new THREE.MeshBasicMaterial({map:TEX.rune,transparent:true,depthWrite:false,opacity:0}));rune.rotation.x=-Math.PI/2;rune.renderOrder=2;this.scene.add(rune);
    this.buff={rune,R,embers:[],pillars:[],bubble:null};
    const n=[6,10,14][k-1];for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:TEX.ember,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});const sp=new THREE.Sprite(m);sp.scale.setScalar(rnd(.07,.12));this.scene.add(sp);this.buff.embers.push({sp,a:i/n*Math.PI*2,y:rnd(.15,H*.95),sp2:rnd(.6,1.1)})}
    if(k>=2){const n2=k===3?6:4;for(let i=0;i<n2;i++){const g=new THREE.PlaneGeometry(.14,1);g.translate(0,.5,0);const m=new THREE.MeshBasicMaterial({map:TEX.flame,transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide});const pl=new THREE.Mesh(g,m);pl.renderOrder=3;this.scene.add(pl);this.buff.pillars.push({pl,a:i/n2*Math.PI*2})}}
    {// every warded ally (3D model or painting) gets the same see-through bubble, brightest at its edge
      const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:0},uC:{value:this.look.shell.clone()},uT:{value:0}},
        vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader:'uniform float uA;uniform vec3 uC;uniform float uT;varying vec3 vN;varying vec3 vV;void main(){float r=pow(1.-abs(dot(vN,vV)),2.2);gl_FragColor=vec4(uC,(r*.9+.08)*uA*(.85+.15*sin(uT*3.)));}'});
      const b=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),m);if(this.t.kind==='card')b.scale.set(Math.abs(this.t.card.scale.x)*.42||.5,H*.58,.45);else b.scale.set(H*.45,H*.58,H*.45);b.renderOrder=4;this.scene.add(b);this.buff.bubble=b}}
  updateBuff(dt,fade){const B=this.buff,k=this.k,p=this.base(_b2),t=this.age;
    B.rune.position.set(p.x,p.y+.02,p.z);B.rune.rotation.z=t*.4;B.rune.material.opacity=fade*.95;
    B.embers.forEach(e=>{e.a+=dt*e.sp2;e.sp.position.set(p.x+Math.cos(e.a)*B.R*.8,p.y+e.y+Math.sin(t*2+e.a)*.06,p.z+Math.sin(e.a)*B.R*.8);e.sp.material.opacity=fade*.9});
    B.pillars.forEach((q,i)=>{const u=Math.min(1,t*1.4);q.pl.position.set(p.x+Math.cos(q.a+t*.6)*B.R*.92,p.y,p.z+Math.sin(q.a+t*.6)*B.R*.92);q.pl.lookAt(_c.setFromMatrixPosition(this.t.camera?this.t.camera.matrixWorld:q.pl.matrixWorld).setY(q.pl.position.y));
      q.pl.scale.set(1,[0,.7,1.05][k-1]*u*(.85+.15*Math.sin(t*9+i)),1);q.pl.material.opacity=fade*.85});
    if(B.bubble){B.bubble.position.set(p.x,p.y+this.height()*.5,p.z);B.bubble.material.uniforms.uA.value=fade*[.7,.85,1][k-1];B.bubble.material.uniforms.uT.value=t}}
  spawn(type,o={}){const p=this.pts[Math.random()*this.pts.length|0];if(!p)return;
    const m=new THREE.SpriteMaterial({map:TEX[type],transparent:true,depthWrite:false,opacity:0,rotation:type==='shard'?rnd(-.6,.6):0});
    const s=new THREE.Sprite(m);const size=o.s||.1;s.scale.set(size*(type==='flame'?.66:type==='shard'?.5:1),size,1);s.renderOrder=4;this.scene.add(s);
    this.parts.push({s,p,type,age:0,life:o.stay?1e9:(o.life||rnd(.5,.9)),stay:o.stay,rise:o.rise||0,size,drift:new THREE.Vector3(rnd(-.08,.08),0,rnd(-.08,.08)),off:new THREE.Vector3()})}
  update(dt){if(!this.alive)return;this.age+=dt;const L=this.look,k=this.k,fade=Math.min(1,this.age*4)*Math.min(1,Math.max(0,(this.dur-this.age)/.6));
    // particles that keep coming
    const rate=({burn:[18,28,42],poison:[8,12,17],freeze:[3,5,8],ward:[0,0,0]})[this.kind][k-1];
    this._acc=(this._acc||0)+dt*rate*fade;while(this._acc>1){this._acc--;
      if(this.kind==='burn')this.spawn('flame',{s:rnd(.2,.32)*[1,1.2,1.45][k-1],rise:rnd(.35,.6),life:rnd(.45,.75)});
      if(this.kind==='poison'){if(Math.random()<.7)this.spawn('bubble',{s:rnd(.08,.13)*[1,1.15,1.3][k-1],rise:rnd(.15,.3),life:rnd(.8,1.3)});else this.spawn('drip',{s:rnd(.06,.09),rise:-.5,life:.7})}
      if(this.kind==='freeze')this.spawn('flake',{s:rnd(.05,.08),rise:-.18,life:rnd(1,1.6)})}
    for(const q of this.parts){q.age+=dt;const u=q.age/q.life;pointWorld(this.t,q.p,q.s.position);
      q.off.addScaledVector(q.drift,dt).y+=q.rise*dt;q.s.position.add(q.off);
      const a=q.stay?fade:Math.sin(Math.min(1,u)*Math.PI);q.s.material.opacity=a*(q.type==='flame'?.92:1);
      if(q.type==='flame'){const g=1-u*.5;q.s.scale.set(q.size*.66*g,q.size*(.8+u*.5)*g,1)}
      if(q.type==='bubble'&&u>.85)q.s.scale.setScalar(q.size*(1+(u-.85)*4));
      if(q.type==='shard')q.s.material.rotation+=0}
    this.parts=this.parts.filter(q=>{if(q.age>=q.life||(q.stay&&fade<=0&&this.age>this.dur)){this.scene.remove(q.s);q.s.material.dispose();return false}return true});
    // colour wash, pulsing gently
    const pulse=this.kind==='freeze'||this.kind==='ward'?1:.75+.25*Math.sin(this.age*(this.kind==='burn'?9:4));
    this.wash.set(L.wash,fade*(L.buff?[.18,.24,.3]:[.45,.55,.65])[k-1]*pulse);
    if(this.buff)this.updateBuff(dt,fade);
    if(this.shell){this.shell.uT.value=this.age;this.shell.uA.value=fade*L.shellA*[.8,1,1.25][k-1]}
    if(this.age>this.dur){this.end()}}
  // how fast the creature's own animation should run (freeze slows it almost to a stop)
  animScale(){const f=Math.min(1,this.age*5)*Math.min(1,Math.max(0,(this.dur-this.age)/.5));return 1+(this.look.anim-1)*f}
  end(){if(!this.alive)return;if(this.buff){const B=this.buff;[B.rune,B.bubble,...B.embers.map(e=>e.sp),...B.pillars.map(q=>q.pl)].forEach(o=>{if(o){this.scene.remove(o);o.material.dispose()}});this.buff=null}this.alive=false;this.parts.forEach(q=>{this.scene.remove(q.s);q.s.material.dispose()});this.parts=[];this.wash.reset();this.shell&&this.shell.remove()}
}
function rnd(a,b){return a+Math.random()*(b-a)}
