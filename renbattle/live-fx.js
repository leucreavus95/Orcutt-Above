/* Skill effects that are real 3D things in the battle's 3D place (realm-arena3d.js): roots, rocks, ice, water, a moon.
   They were made for the champions' arena pages and run here as they are: a cast gives them the same measures as a page has. One metre is
   a page's metre, x runs from the caster toward the other team, y is up, z is to his right, and the floor is at y 0.
   Each champion's effects are in renbattle/fx/<name>.js: SKILLS says when what happens, and the default export makes the effects of one cast.
   realm-arenafx.js (fxLive) starts a cast; step() moves all of them on, right before the picture is drawn. */
import * as THREE from '../three.module.min.js';
// at: a place, or a function that gives it (for what follows a hand)
export const T=THREE,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1)=>(Math.random()-.5)*a,EO=k=>1-(1-k)**3,clamp=THREE.MathUtils.clamp,sstep=THREE.MathUtils.smoothstep,at=p=>typeof p==='function'?p():p;
export const canvasTex=(n,fn)=>{const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// a soft round light
export const dot=st=>canvasTex(64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);st.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,64,64)});
export const sprite=(map,addv=true)=>new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:addv?THREE.AdditiveBlending:THREE.NormalBlending}));
export const PLANE=new THREE.PlaneGeometry(1,1),FLOOR=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
// a material for something that lies flat on the floor. The floors of the lands are a little uneven, so it is painted onto them, under the fighters
export const onFloor=m=>{m.transparent=false;m.depthTest=m.depthWrite=false;m.userData.floor=true;if(m.blending===THREE.NormalBlending){m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor}return m};
const GLOW=dot([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[.6,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]),STAR=dot([[0,'rgba(255,250,255,1)'],[.3,'rgba(196,170,255,.85)'],[1,'rgba(110,70,230,0)']]);

const mods={},casts=new Set();
// get a champion's effects on the way, long before they are needed
export const fetchFx=name=>mods[name]||(mods[name]=import('./fx/'+name+'.js').then(m=>mods[name]={make:m.default,skills:m.SKILLS,glow:m.GLOW,last:new THREE.BufferGeometry().id}).catch(e=>{delete mods[name];throw e}));
export const skill=(name,k)=>mods[name]&&mods[name].skills?mods[name].skills[k]:(fetchFx(name).catch(()=>{}),null);
// F: the caster's figure, k: skill 0 to 2, foes and team: the figures it is for. Null while something of it is still missing
export function cast(F,k,foes,team){const M=mods[F.ch];if(!M||!M.make){fetchFx(F.ch).catch(()=>{});return null}
  const S=M.skills[k],A=BH_AZ[F.unit.id.slice(4)],api=F.api;if(!S||!A||!F.see||!foes.length&&S.at)return null;
  // the measures of the page: his own spot is (HOME, 0, HOMEZ)
  const s=A.side?-1:1,g=new THREE.Group(),inv=new THREE.Matrix4(),items=[],X=(x,z)=>[-s*z/M_,s*x/M_];
  g.position.y=BH.floor;g.rotation.y=s*Math.PI/2;g.scale.setScalar(M_);g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const[HOME,HOMEZ]=X(A.x,A.z),live=()=>api.clip===S.clip&&(!F.dead||S.clip==='down');
  // someone the skill is for: at(y) is a place on him, y as on a training dummy of the pages (1.4 high), w: how much wider than one he is, me: he is the caster
  const who=Q=>{const B=BH_AZ[Q.unit.id.slice(4)],b=Q.box,h=(Q.unitH||3.9)/M_,r=(b.max.x-b.min.x+b.max.z-b.min.z)/4*h/Q.h;
    return{h,w:clamp(r,.28,.8)-.28,me:Q===F,at(y=.85){const p=Q.see?Q.see.p:null,[x,z]=X(p?p.x:B.x,p?p.z:B.z);return V(x,(p?(p.y-BH.floor)/M_:0)+y*h/1.4,z)}}};
  const FOES=foes.map(who),MATES=(team.length?team:[F]).map(who),bone=(n,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(api.root.getObjectByName(n).matrixWorld).applyMatrix4(inv),G=api.grip;
  const add=(o,upd)=>{o.visible=false;o.traverse(m=>{const a=[].concat(m.material||[])[0];if(a)m.renderOrder=a.userData.floor?2.5:a.transparent?m.renderOrder:4});g.add(o);items.push({o,upd,t:0})};
  const tipDir=()=>V(...G.dir).transformDirection(api.hand.matrixWorld).transformDirection(inv),hand=v=>bone('R_Hand',...v);
  let ok,over,n=0;const hit=new Promise(r=>ok=r),end=new Promise(r=>over=r);
  const E={HOME,HOMEZ,FOES,MATES,ROWX:FOES.length?FOES.reduce((a,q)=>a+q.at(0).x,0)/FOES.length:0,add,bone,hand,tipDir,stage:F.stage,
    later:(t,f)=>add(new THREE.Object3D(),q=>q.t<t||(f(),false)),TG:()=>FOES[0]||MATES[0],
    // which way someone is from where he stands now
    way(Q){const p=F.see.p,[x,z]=X(p.x,p.z);return Q.at(0).setY(0).sub(V(x,0,z)).normalize()},
    tipAt:(b=0)=>hand(G.tip).addScaledVector(tipDir(),b),butt:()=>hand(G.butt),lpalm:(v=G.palm)=>bone('L_Hand',...v),sideTip:i=>hand(G.side[i]),
    // is his move `c` still going on, and how far is it
    on:c=>c===S.clip&&live(),time:()=>live()?api.time():99,
    // the blow lands: from the `land`th on, the battle goes on (numbers, flinching)
    hitFoe(){if(++n>=(S.land||1))ok()},
    shake(p){if(p>=.1)rlbShake(true);else if(p>=.045)rlbShake(false)},
    halo(p,size=1,life=.3,col=M.glow){const o=sprite(GLOW);o.material.color.set(col);add(o,f=>{const u=f.t/life;o.position.copy(at(p));o.scale.setScalar(size*(.5+.7*u));o.material.opacity=(1-u)**1.4;return u<1})},
    // hide him or show him again (his picture fades by itself), and put him somewhere else: x, z and the angle he looks, as on a page
    show(on){F.gone=!on},put(x,z,a){if(x==null){A.way=null;A.want=A.turn=bhHome(A.side);return}const p=[s*z*M_,-s*x*M_];A.way={p,q:p,t0:0,ms:1,put:1};A.want=A.turn=bhWrap(bhHome(A.side)-a);A.hold=performance.now()+3000},
    // night falls over the place for a while, and stars come out
    night(dur){const bg=document.querySelector('#rlb-cam .rlb-bg');if(!bg)return;const d=document.createElement('div');d.className='rlb-night';bg.after(d);
      const p=[];for(let i=0;i<150;i++){const a=Math.random()*6.283,h=.12+Math.random()*1.1,R=17;p.push(Math.cos(a)*Math.cos(h)*R,Math.sin(h)*R*.8+.5,Math.sin(a)*Math.cos(h)*R)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const o=new THREE.Points(q,new THREE.PointsMaterial({map:STAR,size:.34*M_,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
      C.night=d;add(o,f=>{const k=sstep(f.t,0,.45)*(1-sstep(f.t,dur-.55,dur));d.style.opacity=.8*k;o.material.opacity=k;if(f.t<dur)return true;d.remove();return false})}};
  const fx=M.make(E),C={F,g,items,over,last:M.last,skill:S,hit,end,run:S.run,started:0,fired:0,night:null,
    tick(dt){if(!this.closed){const on=live();if(on)this.started=1;if(on)while(this.fired<S.beats.length&&api.time()>=S.beats[this.fired])fx.beat(S.clip,this.fired++);
        if(this.started&&!on||F.dead&&S.clip!=='down'){this.closed=1;F.gone=false;ok();over()}}
      if(fx.tick)fx.tick(dt)}};
  if(fx.onUse)fx.onUse(S.clip);casts.add(C);return C}
const free=(C,o)=>{C.g.remove(o);o.traverse(m=>{if(m.geometry&&!m.isSprite&&m.geometry.id>C.last)m.geometry.dispose()})};
function close(C,scene){casts.delete(C);C.F.gone=false;C.items.splice(0).forEach(f=>free(C,f.o));if(C.night)C.night.remove();scene.remove(C.g);C.over()}
// one step of everything that flies. dt: seconds, already at the speed of the battle
export function step(scene,dt){for(const C of casts){if(!C.F.unit.isConnected){close(C,scene);continue}if(C.g.parent!==scene)scene.add(C.g);
    try{C.tick(dt);for(let i=C.items.length-1;i>=0;i--){const f=C.items[i];f.t+=dt;if(!f.on)f.on=f.o.visible=true;if(f.upd(f,dt)===false){free(C,f.o);C.items.splice(i,1)}}}
    catch(e){console.warn('skill effect',C.F.ch,C.skill.clip,e);close(C,scene);continue}
    if(C.closed&&!C.items.length)close(C,scene)}}
export const clear=scene=>{for(const C of casts)close(C,scene)};
export const count=()=>casts.size;
