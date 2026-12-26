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
// dust off the ground (a picture marked dust) is bog in Hollowmere, not sand (FX3_LAND in realm-fx3.js says the same for the flat pictures)
const BOG=new THREE.Color(.47,.44,1.5),bog=map=>map&&map.dust&&window.rlFoeReg&&rlFoeReg('water')==='d';
export const sprite=(map,addv=true)=>{const m=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:addv?THREE.AdditiveBlending:THREE.NormalBlending});if(bog(map))m.color.copy(BOG);return new THREE.Sprite(m)};
export const PLANE=new THREE.PlaneGeometry(1,1),FLOOR=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
// a material for something that lies flat on the floor. The floors of the lands are a little uneven, so it is painted onto them, under the fighters
export const onFloor=m=>{m.transparent=false;m.depthTest=m.depthWrite=false;m.userData.floor=true;if(m.blending===THREE.NormalBlending){m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor}return m};
const GLOW=dot([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[.6,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]),STAR=dot([[0,'rgba(255,250,255,1)'],[.3,'rgba(196,170,255,.85)'],[1,'rgba(110,70,230,0)']]);

/* a piece of the caster's own model, so what he throws is made of the very same painted stuff, on every stage. It is cut once from the model
   as it rests: every triangle whose corners `keep` likes (the place as seen from the bone, and how much the corner belongs to that bone).
   The piece is centered and `size` across at its longest; dir: this way (seen from the bone) becomes up */
const CUTS=new WeakMap();
export function ownPiece(root,bone,name,dir,size,keep){let sk=null;root.traverse(o=>{if(!sk&&o.isSkinnedMesh&&o.skeleton.bones.some(b=>b.name===bone))sk=o});if(!sk)return null;
  const src=sk.geometry,all=CUTS.get(src)||{};CUTS.set(src,all);if(!all[name]){const bi=sk.skeleton.bones.findIndex(b=>b.name===bone),m=sk.skeleton.boneInverses[bi].clone().multiply(sk.bindMatrix),q=new THREE.Quaternion().setFromUnitVectors(V(...dir).normalize(),V(0,1,0)),
      at=src.attributes,P=[],N=[],U=[],p=[V(),V(),V()],n=V(),nm=new THREE.Matrix3().getNormalMatrix(m),part=i=>{let w=0;for(let k=0;k<4;k++)if(at.skinIndex.getComponent(i,k)===bi)w+=at.skinWeight.getComponent(i,k);return w},ix=src.index,cnt=ix?ix.count:at.position.count;
    for(let t=0;t<cnt;t+=3){const I=[0,1,2].map(k=>ix?ix.getX(t+k):t+k);if(!I.every((i,k)=>keep(p[k].fromBufferAttribute(at.position,i).applyMatrix4(m),part(i))))continue;
      I.forEach((i,k)=>{const c=p[k].clone().applyQuaternion(q);P.push(c.x,c.y,c.z);n.fromBufferAttribute(at.normal,i).applyMatrix3(nm).normalize().applyQuaternion(q);N.push(n.x,n.y,n.z);U.push(at.uv.getX(i),at.uv.getY(i))})}
    if(!P.length)return null;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.center();g.computeBoundingBox();const z=g.boundingBox.getSize(V());g.scale(...Array(3).fill(size/Math.max(z.x,z.y,z.z)));g.computeBoundingBox();const M=[].concat(sk.material)[0];
    all[name]={g,m:new THREE.MeshStandardMaterial({map:M.map,color:M.color,roughness:.9,metalness:0,side:THREE.DoubleSide})}}
  const{g,m}=all[name],o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}

const mods={},asked={},casts=new Set();
// get a champion's effects on the way, long before they are needed
export const fetchFx=(name,who)=>who?fetchFx(name).then(async M=>{await M.need(who);M.last=new THREE.BufferGeometry().id;M.lastM=new THREE.Material().id}):asked[name]||(asked[name]=import('./fx/'+name+'.js').then(m=>mods[name]={make:m.default,need:m.need,ready:m.ready,maps:m.maps||[],skills:m.SKILLS,glow:m.GLOW,last:new THREE.BufferGeometry().id,lastM:new THREE.Material().id}).catch(e=>{delete asked[name];throw e}));
const skinOf=F=>{let k=null;F.api.root.traverse(o=>{if(o.isSkinnedMesh&&!k)k=o});k.userData.stage=F.stage;return k};
/* What a champion's skills need that would hold the picture up in the middle of one: large pictures, and pieces cut out of his model. His file lists
   them in `maps` and `ready(skin)`, and realm-fig3d.js asks for them while the loading picture is up. Null: his file is still on the way */
export const ready=F=>{const M=mods[F.ch];return M?[...M.maps,...(M.ready?M.ready(skinOf(F)):[])]:asked[F.ch]?null:[]};
// the skills in which he runs up to an enemy. Those without a file of their own (the first champions, the monsters) do in skill 1, and some in another one too
const CLOSE={brakk:[0,1,2],voltan:[0,2]};
export const runs=F=>mods[F.ch]?mods[F.ch].skills.slice(0,3).flatMap((s,k)=>s.run?[k]:[]):CLOSE[F.ch]||[0];
// after a fight: the large pictures of everyone who wasn't in it leave the graphics card. They are sent again when they are needed. The packs go too:
// one for every kind of piece ever thrown used to stay in the place, and every picture of a fight looked through all of them
export const rest=names=>{if(!casts.size){for(const P of packs.values())toss(P);packs.clear()}for(const n in mods)if(!names.has(n))for(const t of mods[n].maps)t.dispose()};
export const skill=(name,k)=>mods[name]?mods[name].skills[k]:(fetchFx(name).catch(()=>{}),null);
// S.run.fly: he is something else on the way there and back (Origa's paper crane), so the cast begins before the run and ends when he is home. realm-arenafx.js tells it of both ways: leg('in' or 'back', seconds it takes), and home()
// S.own and S.run.own: the effects take him along themselves, from the first moment or from S.out on (Garrow in his shell): start(clip) or goHome(), then clip() and put() until home()
// F: the caster's figure (anyone may be asked for: monsters and the other champions have no effects here), k: skill 0 to 2, foes and team: the figures it is for. Null while something of it is still missing
// free: [module, what, its measures]: single pieces, asked for at any moment and bound to no clip (the camp captains, realm-captains.js). A fourth entry: they take him along like S.own, until home() (the bosses' ways home, fx/bosses.js)
export function cast(F,k,foes,team,given,free){const M=mods[free?free[0]:F.ch];if(!M)return null;
  const S=free?{clip:'',beats:[]}:M.skills[k],A=BH_AZ[F.unit.id.slice(4)],api=F.api;if(!S||!A||!F.see||!foes.length&&S.at)return null;
  // the measures of the page: his own spot is (HOME, 0, HOMEZ)
  const s=A.side?-1:1,g=new THREE.Group(),inv=new THREE.Matrix4(),items=[],X=(x,z)=>[-s*z/M_,s*x/M_];
  g.position.y=BH.floor;g.rotation.y=s*Math.PI/2;g.scale.setScalar(M_);g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const[HOME,HOMEZ]=X(A.x,A.z),live=()=>api.clip===S.clip&&(!F.dead||S.clip==='down');
  // someone the skill is for: got(f): this skill gives him the effect f, at(y) is a place on him, y as on a training dummy of the pages (1.4 high; for someone who dodges it the place he slipped away from), w: how much wider than one he is, me: he is the caster
  const who=Q=>{const B=BH_AZ[Q.unit.id.slice(4)],b=Q.box,h=(Q.unitH||3.9)/M_,r=(b.max.x-b.min.x+b.max.z-b.min.z)/4*h/Q.h;
    return{h,w:clamp(r,.28,.8)-.28,me:Q===F,got:f=>!!given&&given(Q.unit.id.slice(4),f),
      // where his body, his wings and what he holds are at this moment: about n points spread over all of him
      points(n=900){const L=[],o=[];let all=0;Q.api.root.traverseVisible(m=>{if(m.isMesh){m.updateWorldMatrix(true,false);all+=m.geometry.attributes.position.count;L.push(m)}});
        const step=Math.max(1,Math.round(all/n));for(const m of L)for(let i=0;i<m.geometry.attributes.position.count;i+=step)o.push(m.getVertexPosition(i,V()).applyMatrix4(m.matrixWorld).applyMatrix4(inv));return o},
      // lift him off his spot, in metres of the page (nothing: down again), a jolt, and for a champion: hung up by his hips, then hurled down to lie there and get up
      lift(x,y,z,roll=0){if(Q.sly&&Q!==F){RlFig3d.slip(Q.unit.id.slice(4));return}Q.lift=x==null?null:[s*z*M_,y*M_,-s*x*M_,roll]},flinch(){const c=Q.unit.querySelector('.rl-artcv');if(c)RlFig3d.hit(c)},
      grab(){if(!Q.foe)RlFig3d.held(Q.unit.id.slice(4));else this.flinch()},
      slam(){const id=Q.unit.id.slice(4),t=Q.foe?0:RlFig3d.fall(id,.55);if(!t)return;const w=rlArenaAway[id]=rlbDelay(t*1000).then(()=>{if(rlArenaAway[id]===w)delete rlArenaAway[id]})},at(y=.85){const p=Q.see&&!(Q.sly&&Q!==F)?Q.see.p:null,[x,z]=X(p?p.x:B.x,p?p.z:B.z);return V(x,(p?(p.y-BH.floor)/M_:0)+y*h/1.4,z)}}};
  const FOES=foes.map(who),MATES=(team.length?team:[F]).map(who),bone=(n,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(api.root.getObjectByName(n).matrixWorld).applyMatrix4(inv),G=api.grip;
  const add=(o,upd)=>{o.visible=false;o.traverse(m=>{const a=[].concat(m.material||[])[0];if(a)m.renderOrder=a.userData.floor?2.5:a.transparent?m.renderOrder:4});g.add(o);items.push({o,upd,t:0})};
  const tipDir=()=>V(...G.dir).transformDirection(api.hand.matrixWorld).transformDirection(inv),hand=v=>bone('R_Hand',...v);
  // the middle of those he strikes: x how far away their row is, z halfway between the outermost two. One enemy left is his own middle
  const zs=FOES.map(q=>q.at(0).z);
  let ok,over,n=0;const hit=new Promise(r=>ok=r),end=new Promise(r=>over=r);
  // S.each: the moment each single blow lands
  const BLOWS=S.each?Array.from({length:(given&&given.hits||[]).length},()=>{let ok;const p=new Promise(r=>ok=r);return{p,ok}}):[];
  // where his own side stands, from one end to the other (also for a skill that is aimed at the enemies)
  const OWNZ=Object.values(BH_AZ).filter(q=>q&&q.side===A.side).map(q=>X(q.x,q.z)[1]);
  // who is struck, blow by blow (S.each)
  const HITS=(given&&given.hits||[]).map(id=>FOES[foes.findIndex(q=>q.unit.id.slice(4)==id)]).filter(Boolean);
  const E={HOME,HOMEZ,OWNZ,HITS,FOES,MATES,ROWX:FOES.length?FOES.reduce((a,q)=>a+q.at(0).x,0)/FOES.length:0,ROWZ:zs.length?(Math.min(...zs)+Math.max(...zs))/2:0,add,bone,hand,tipDir,stage:F.stage,own:(...a)=>ownPiece(api.root,...a),grip:G,
    later:(t,f)=>add(new THREE.Object3D(),q=>q.t<t||(f(),false)),TG:()=>FOES[0]||MATES[0],
    // which way someone is from where he stands now
    way(Q){const p=F.see.p,[x,z]=X(p.x,p.z);return Q.at(0).setY(0).sub(V(x,0,z)).normalize()},
    tipAt:(b=0)=>hand(G.tip).addScaledVector(tipDir(),b),butt:()=>hand(G.butt),lpalm:(v=G.palm)=>bone('L_Hand',...v),sideTip:i=>hand(G.side[i]),
    // is his move `c` still going on, and how far is it
    clock:()=>api.time(),   // how far his clip is, whichever it is
    on:c=>c===S.clip&&live(),time:()=>live()?api.time():99,
    // the blow lands: from the `land`th on, the battle goes on (numbers, flinching)
    hitFoe(){if(++n>=(S.land||1))ok();if(BLOWS[n-1])BLOWS[n-1].ok()},
    shake(p){if(p>=.1)rlbShake(true);else if(p>=.045)rlbShake(false)},
    // a sound of his way home (WAY in realm-battlesound.js), which lasts len seconds
    sound(kind,len){if(typeof rlSfxWay==='function')rlSfxWay(F.unit.id.slice(4),kind,len)},
    // which land the battle is in (rlStageKind)
    land:typeof VFX==='object'?VFX.kind:'',
    halo(p,size=1,life=.3,col=M.glow){const o=sprite(GLOW);o.material.color.set(col);add(o,f=>{const u=f.t/life;o.position.copy(at(p));o.scale.setScalar(size*(.5+.7*u));o.material.opacity=(1-u)**1.4;return u<1})},
    // hide him or show him again (his picture fades by itself), and put him somewhere else: x, z and the angle he looks, as on a page
    show(on){F.gone=!on;F.dives=0;F.hider=on?null:C},
    // he goes head first into the floor: his name and health bar fade as his head gets there
    dives(){F.dives=1},put(x,z,a){if(x==null){A.way=null;A.want=A.turn=bhHome(A.side);return}const p=[s*z*M_,-s*x*M_];A.way={p,q:p,t0:0,ms:1,put:1};A.want=A.turn=bhWrap(bhHome(A.side)-a);A.hold=performance.now()+3000},
    // his own way (S.own): play one of his clips, and at last: he is home and stands
    clip(n,fade=.12){if(F.dead)return;F.move='own';F.rate=F.after=1;F.hitAt=1e9;api.play(n,{fade,then:null})},home(fade){C.free(fade)},seek(t){if(!F.dead)api.seek(t)},dead:()=>!!F.dead,pool(w){if(api.pool)api.pool(w)},
    // metres of the page for one unit of his model, and the place on the stage for the flat effects: x, y, m (one metre there)
    size:()=>F.unitH/F.h/M_,spot(x,z){const o=bhSee(s*z*M_,-s*x*M_),q=fxSpot(F.unit.id.slice(4));return{x:o.x,y:o.y,m:q.m*o.k/bhSee(A.x,A.z).k}},
    // home on his own feet, at his own pace (Thorne, between his two hops): over is true once he is there
    runHome(){const u=rlUI().b.B.all().find(x=>x.uid==F.unit.id.slice(4)),r={over:false};bhRun(u,A.way.q,[A.x,A.z]).done.then(()=>r.over=true);return r},
    // his skinned model, for pieces that are cut out of it
    skin:()=>skinOf(F),
    // on his way there or back (S.run.fly): which way, seconds since he set out, and seconds until he is there
    leg:()=>C.way,
    // where he is now and which way he looks, as on a page
    here(){const p=F.see.p,[x,z]=X(p.x,p.z);return{p:V(x,(p.y-BH.floor)/M_,z),a:F.see.turn-s*Math.PI/2}},
    // fold him up: how much of his length, height and width is left, and how far off the floor that is. Nothing: himself again
    squash(x,y,z,up){F.squash=x==null?null:[x,y,z,up*M_]},
    // he glows from within: red, green and blue, and how much of him. Nothing: himself again
    heat(r,g,b,k){F.heat=k?[r,g,b,k]:null},
    // he is there only up to the height y, and his rim has the color col. rag: how ragged it is, wide: how broad, fine: how small its pieces are (less than 0: hatched). Nothing: all of him
    cut(y,rag,wide,fine,col){F.cut=y==null?null:[BH.floor+y*M_,rag*M_,wide*M_,fine/M_,col];const on=y==null||y>F.unitH/M_*.45;for(const m of F.meshes)m.castShadow=on},
    // what stands on the field in a group fight: the students' fires and bells (h: how high), and the classmates' champions (pal). Places as on a page
    around(){const L=window.RlProp3?RlProp3.things():[],b=rlUI().b,put=(t,o)=>{const[x,z]=X(t.x,t.z);return{x,z,...o}};return[...L.map(t=>put(t,{r:t.r/M_,h:t.h/M_})),...(b?b.B.all():[]).filter(u=>u.pal&&BH_AZ[u.uid]&&document.getElementById('rlu-'+u.uid)).map(u=>put(BH_AZ[u.uid],{r:.3,h:1.4,pal:true}))]},
    // a place of the page as one of the arena, for realm-props3d.js
    world:p=>[s*p.z*M_,BH.floor+p.y*M_,-s*p.x*M_],
    // night falls over the place for a while, and stars come out
    night(dur){const bg=document.querySelector('#rlb-cam .rlb-bg');if(!bg)return;const d=document.createElement('div');d.className='rlb-night';bg.after(d);
      const p=[];for(let i=0;i<150;i++){const a=Math.random()*6.283,h=.12+Math.random()*1.1,R=17;p.push(Math.cos(a)*Math.cos(h)*R,Math.sin(h)*R*.8+.5,Math.sin(a)*Math.cos(h)*R)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const o=new THREE.Points(q,new THREE.PointsMaterial({map:STAR,size:.34*M_,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
      C.night=d;add(o,f=>{const k=sstep(f.t,0,.45)*(1-sstep(f.t,dur-.55,dur));d.style.opacity=.8*k;o.material.opacity=k;if(f.t<dur)return true;d.remove();return false})}};
  const fx=M.make(E),C={F,g,items,over,last:M.last,lastM:M.lastM,skill:S,hit,end,blows:BLOWS,run:S.run,own:!!(S.own||free&&free[3]),foes,way:null,started:0,fired:0,night:null,
    leg(n,time){this.way={n,t:0,left:time}},home(){this.way=null;this.closed=1},
    // his own way is over
    free(fade=.2){this.closed=1;this.own=false;bhRest(F.unit.id.slice(4));if(!F.dead){F.move='';F.rate=1;api.play('idle',{fade})}ok();over()},
    tick(dt){if(this.way){this.way.t+=dt;this.way.left-=dt}if(this.own){if(F.dead)this.free();else if(!this.started){this.started=1;if(S.own)fx.start(S.clip)}}
      else if(!this.closed){const on=live();if(on||this.struck)this.started=1;   // struck, but his move is already over: a slow computer missed it, and the battle must still go on
        if(on)while(this.fired<S.beats.length&&api.time()>=S.beats[this.fired])fx.beat(S.clip,this.fired++);
        if(S.out&&!F.dead&&this.started&&(!on||api.time()>=S.out)){this.own=true;ok();if(typeof bhBack==='function')bhBack(F.unit.id.slice(4));fx.goHome()}
        else if(this.started&&!on||F.dead&&S.clip!=='down'){if(!(S.run&&S.run.fly)||F.dead)this.closed=1;F.gone=false;ok();over()}}
      if(fx.tick)fx.tick(dt)}};
  if(fx.onUse)fx.onUse(S.clip);casts.add(C);if(free){C.closed=!free[3];fx[free[1]](...free[2])}return C}
const free=(C,o)=>{C.g.remove(o);o.traverse(m=>{if(m.geometry&&!m.isSprite&&m.geometry.id>C.last)m.geometry.dispose()})};
// (coins or dust still flying from his blow end while he is hidden on his way home: he stays hidden)
function close(C,scene){casts.delete(C);if(!C.F.hider||C.F.hider===C){C.F.gone=false;C.F.hider=null}C.F.squash=C.F.heat=null;if(C.F.cut){C.F.cut=null;for(const m of C.F.meshes)m.castShadow=true}for(const Q of C.foes)if(!Q.sly)Q.lift=null;if(C.own)C.free();C.items.splice(0).forEach(f=>free(C,f.o));if(C.night)C.night.remove();scene.remove(C.g);C.over()}
/* A skill can throw hundreds of small pieces (petals, seeds, dirt, lights), and one drawing order for each would stop a Chromebook. So all pieces
   that share a shape and a material are drawn together, and so are all lights with the same picture. The pieces themselves are
   taken out of every layer, so only the packs are seen. */
const packs=new Map(),PACK=new THREE.Group(),QUAD=new THREE.PlaneGeometry(1,1);
PACK.name='packs';
const LIGHT_V=`#include <project_vertex>
  {vec2 q=position.xy*iS.xy;float c=cos(iS.z),s=sin(iS.z);mvPosition=viewMatrix*vec4(iP,1.);mvPosition.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y);gl_Position=projectionMatrix*mvPosition;vC=iC;}`;
export function lights(m,n){const g=new THREE.InstancedBufferGeometry().copy(QUAD);   // its own copy: throwing a pack away frees what it holds
  
  for(const[k,q]of[['iP',3],['iS',3],['iC',4]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*q),q).setUsage(THREE.DynamicDrawUsage));
  const M=new THREE.MeshBasicMaterial({map:m.map,transparent:true,depthWrite:false,depthTest:m.depthTest,blending:m.blending,toneMapped:m.toneMapped});
  M.onBeforeCompile=c=>{c.vertexShader='attribute vec3 iP,iS;attribute vec4 iC;varying vec4 vC;\n'+c.vertexShader.replace('#include <project_vertex>',LIGHT_V);
    c.fragmentShader='varying vec4 vC;\n'+c.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor*=vC;')};
  M.customProgramCacheKey=()=>'lights';return new THREE.Mesh(g,M)}
const room=n=>Math.max(16,2**Math.ceil(Math.log2(n)));
function pack(scene){const L=new Map(),put=(k,o)=>{const l=L.get(k);l?l.push(o):L.set(k,[o])};
  for(const C of casts){C.g.updateMatrixWorld(true);C.g.traverseVisible(o=>{const m=o.material;if(!m)return;
    if(o.isSprite){if(m.map){put('s'+m.map.id+'_'+m.blending+'_'+m.depthTest+'_'+o.renderOrder,o);o.layers.mask=0}return}
    const a=[].concat(m);if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.geometry.id<=C.last&&a.every(q=>q.id<=C.lastM)&&!a[0].isShaderMaterial&&!a[0].userData.floor){put('m'+o.geometry.id+'_'+a.map(q=>q.id).join('_')+'_'+o.renderOrder+o.castShadow+o.receiveShadow,o);o.layers.mask=0}})}
  if(PACK.parent!==scene)scene.add(PACK);
  for(const[k,P]of packs)if(!L.has(k))P.o.visible=false;
  for(const[k,l]of L){let P=packs.get(k);const f=l[0],sp=f.isSprite;
    if(!P||P.n<l.length){if(P)toss(P);const n=room(l.length);P={n,o:sp?lights(f.material,n):new THREE.InstancedMesh(f.geometry,f.material,n),sp};P.o.frustumCulled=false;P.o.renderOrder=f.renderOrder+(sp&&f.material.blending===THREE.AdditiveBlending?.001:0);
      if(!sp){P.o.castShadow=f.castShadow;P.o.receiveShadow=f.receiveShadow}packs.set(k,P);PACK.add(P.o)}
    P.o.visible=true;
    if(sp){const g=P.o.geometry,{iP,iS,iC}=g.attributes;l.forEach((o,i)=>{const e=o.matrixWorld.elements,m=o.material;iP.setXYZ(i,e[12],e[13],e[14]);iS.setXYZ(i,Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),m.rotation);iC.setXYZW(i,m.color.r,m.color.g,m.color.b,m.opacity)});
      g.instanceCount=l.length;iP.needsUpdate=iS.needsUpdate=iC.needsUpdate=true}
    else{l.forEach((o,i)=>P.o.setMatrixAt(i,o.matrixWorld));P.o.count=l.length;P.o.instanceMatrix.needsUpdate=true}}}
function toss(P){PACK.remove(P.o);if(P.sp){P.o.geometry.dispose();P.o.material.dispose()}else P.o.dispose()}
// one step of everything that flies. dt: seconds, already at the speed of the battle
export function step(scene,dt){for(const C of casts){if(!C.F.unit.isConnected){close(C,scene);continue}if(C.g.parent!==scene)scene.add(C.g);
    try{C.tick(dt);for(let i=C.items.length-1;i>=0;i--){const f=C.items[i];f.t+=dt;if(!f.on)f.on=f.o.visible=true;if(f.upd(f,dt)===false){free(C,f.o);C.items.splice(i,1)}}}
    catch(e){console.warn('skill effect',C.F.ch,C.skill.clip,e);close(C,scene);continue}
    if(C.closed&&!C.items.length)close(C,scene)}
  if(casts.size||PACK.children.some(o=>o.visible))pack(scene)}
export const clear=scene=>{for(const C of casts)close(C,scene)};
export const count=()=>casts.size;
