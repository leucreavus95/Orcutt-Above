// Origa: folded paper. Loose sheets, darts, a storm, and the crane he folds himself into. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,clamp,sstep} from '../live-fx.js';
export const GLOW=0xfff0d0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, others: whoever else it hurts counts too,
// land: which blow makes the battle go on (the first), run: he goes there (reach: how close, go: the last bit during the blow, along path, fly: as a paper crane)
export const SKILLS=[{clip:'dash',beats:[.36],at:1,run:{reach:1.02,go:.34,path:t=>sstep(t,0,.34),fly:1}},{clip:'pierce',beats:[.50,.82,1.14],at:1},{clip:'storm',beats:[.55,1.32],at:1},{clip:'down',beats:[.62]}];
const IV=0xf3ead6,IV2=0xe2d3b8,RD=0xa93a2f,RD2=0x86291f,JD=0x3f8a6c;
const MPAP=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,side:T.DoubleSide,emissive:0x3a342a,emissiveIntensity:.55});
// folded paper from flat facets: [a, b, c, color]
function paper(list){const p=[],c=[],k=new T.Color();for(const[a,b,d,col]of list){p.push(...a,...b,...d);k.set(col);for(let i=0;i<3;i++)c.push(k.r,k.g,k.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
const mir=l=>l.flatMap(([a,b,c,k,k2])=>[[a,b,c,k],[[a[0],a[1],-a[2]],[c[0],c[1],-c[2]],[b[0],b[1],-b[2]],k2??k]]);
// a feather folded like a dart: long, with a keel and a red point (looks along +X, 2 long)
const GDART=paper(mir([[[1,0,0],[.30,.05,0],[.24,-.02,.20],RD],[[1,0,0],[.24,-.02,.20],[.30,-.13,0],RD2],[[.30,.05,0],[-1,.10,0],[.24,-.02,.20],IV],[[.24,-.02,.20],[-1,.10,0],[-.82,.03,.42],IV2],[[.24,-.02,.20],[-.82,.03,.42],[-.70,-.04,.06],IV2],[[.24,-.02,.20],[-.70,-.04,.06],[.30,-.13,0],IV],[[.30,-.13,0],[-.70,-.04,.06],[-.86,-.24,0],IV2]]));
// a loose sheet with one crease, and a small red one
const GSHEET=paper([[[-.5,.10,-.42],[.5,.10,-.42],[.5,0,0],0xffffff],[[-.5,.10,-.42],[.5,0,0],[-.5,0,0],0xf2e8d8],[[-.5,0,0],[.5,0,0],[.5,.12,.42],0xf2e8d8],[[-.5,0,0],[.5,.12,.42],[-.5,.12,.42],0xffffff]]);
// the crane he folds himself into: body with neck, beak and tail, and two wings on hinges (looks along +X)
const GBODY=paper(mir([[[.30,.02,0],[0,.17,0],[0,0,.13],IV],[[-.30,.02,0],[0,0,.13],[0,.17,0],IV2],[[.30,.02,0],[0,0,.13],[0,-.17,0],IV2],[[-.30,.02,0],[0,-.17,0],[0,0,.13],IV],
 [[.12,.08,.06],[.32,-.02,0],[.60,.46,0],IV],[[.12,.08,.06],[.60,.46,0],[.10,.13,0],IV2],[[.60,.46,0],[.52,.35,.035],[.62,.36,.03],IV],[[.60,.46,0],[.62,.36,.03],[.86,.30,0],RD],[[.52,.35,.035],[.86,.30,0],[.62,.36,.03],RD2],
 [[-.12,.08,.06],[-.10,.13,0],[-.50,.38,0],IV],[[-.12,.08,.06],[-.50,.38,0],[-.32,-.02,0],IV2],[[-.50,.38,0],[-.74,.56,0],[-.43,.25,.02],RD]]));
const GWING=paper([[[.24,0,0],[.20,.05,.42],[0,.03,0],IV],[[0,.03,0],[.20,.05,.42],[-.10,.07,.46],IV2],[[0,.03,0],[-.10,.07,.46],[-.30,0,0],IV],[[-.30,0,0],[-.10,.07,.46],[-.36,.02,.40],IV2],[[.20,.05,.42],[.02,.02,.98],[-.10,.07,.46],RD],[[-.10,.07,.46],[.02,.02,.98],[-.36,.02,.40],RD2]]);
const T_SOFT=dot([[0,'rgba(255,250,236,.55)'],[.5,'rgba(244,232,206,.2)'],[1,'rgba(230,214,184,0)']]);
const MSH=[0xffffff,0xc4463a].map(c=>{const m=MPAP.clone();m.color.set(c===0xffffff?0xfff6e4:c);return m});
// splinters of the enemy's guard
const MSPL=new T.MeshStandardMaterial({color:0xb08a58,roughness:.9,flatShading:true});const GSPL=new T.TetrahedronGeometry(1);
const DUM=new T.Object3D(),COL=new T.Color(),mix=(a,b,k)=>a+(b-a)*k;
export default E=>{const{HOME,HOMEZ,FOES,TG,way,add,later,sideTip,hitFoe,shake,halo,on,time,leg,here,squash}=E;
  // one flying sheet: tumbles through the air, sways and settles
  function sheet(p,v,o={}){const m=new T.Mesh(GSHEET,MSH[Math.random()<(o.red??.25)?1:0]),s=(o.s||.10)*(.6+Math.random()*.8),w=V(rnd(14),rnd(14),rnd(14)),L=(o.life||1.1)*(.7+Math.random()*.6),ph=Math.random()*6;m.position.copy(p);m.rotation.set(rnd(6),rnd(6),rnd(6));m.castShadow=true;
    add(m,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=1.5*dt;m.position.addScaledVector(v,dt);m.position.x+=Math.sin(f.t*5+ph)*.25*dt;m.position.z+=Math.cos(f.t*4+ph)*.25*dt;if(m.position.y<.03){m.position.y=.03;w.multiplyScalar(1-9*dt);v.multiplyScalar(1-6*dt);m.rotation.x*=1-8*dt;m.rotation.z*=1-8*dt}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.min(1,f.t*14,(L-f.t)*4));return f.t<L})}
  const bits=(p,n,sp=1.4,o={})=>{for(let i=0;i<n;i++){const a=o.dir!==undefined?o.dir+rnd(o.fan||1):Math.random()*6.283,e=rnd(1.6)+(o.up??.35),k=sp*(.35+Math.random()*.8);sheet(p.clone().add(V(rnd(o.r||.15),rnd(o.h||.15),rnd(o.r||.15))),V(Math.cos(a)*k,e*k,-Math.sin(a)*k),o)}};
  function puff(p,n,s=.4,out=.7){for(let i=0;i<n;i++){const o=sprite(T_SOFT,false),a=i/n*6.283+rnd(.6),v=V(Math.cos(a)*out,.1+Math.random()*.25,Math.sin(a)*out).multiplyScalar(.6+Math.random()*.6),L=.4+Math.random()*.35;o.position.copy(p);add(o,(f,dt)=>{v.multiplyScalar(1-2.6*dt);o.position.addScaledVector(v,dt);const k=f.t/L;o.scale.setScalar(s*(.5+k));o.material.opacity=.8*(1-k)**1.3;return k<1})}}
  // Fold Dash: he folds up, flies there straight as a paper crane, opens again in front of the enemy, and flies home the same way
  const hub=()=>sideTip(0);
  let crane=null,wings,fold=0,to=0,beatT=0;   // fold: 0 = himself, 1 = the paper crane
  function born(){crane=new T.Group();wings=[1,-1].map(s=>{const h=new T.Group(),m=new T.Mesh(GWING,MPAP);h.position.set(0,.06,.03*s);h.scale.z=s;m.castShadow=true;h.add(m);crane.add(h);return h});const m=new T.Mesh(GBODY,MPAP);m.castShadow=true;crane.add(m);crane.scale.setScalar(.001);add(crane,()=>!!crane)}
  function foldNow(k){if(to===k)return;to=k;if(k&&!crane)born();const c=here().p.setY(.62);bits(c,k?12:16,1.5,{r:.35,h:.7,s:.11});puff(c,7,.55,.7);if(k)halo(c,1.1,.2)}
  function tick(dt){const W=leg();if(W)foldNow(W.n==='in'?(W.left>.1?1:0):W.left>.25&&W.t>.06?1:0);else foldNow(0);
    if(on('dash')&&time()>.18&&time()<.54||on('storm')&&time()>.9&&time()<1.34){const h=hub();for(let i=0;i<2;i++)if(Math.random()<dt*55)sheet(h.clone().add(V(rnd(.3),rnd(.3),rnd(.3))),V(rnd(.6),.25+rnd(.4),rnd(.6)),{s:.10,life:.8,red:.4})}
    if(!crane)return;fold=clamp(fold+Math.sign(to-fold)*dt/.13,0,1);if(Math.abs(to-fold)<dt/.14)fold=to;const u=fold*fold*(3-2*fold);
    if(!u){squash();crane=null;return}
    // his own figure shrinks to a flat packet inside the crane; there is nothing left of it once the crane is whole
    const h=u<.985?Math.max(.02,1-u):.0001;squash(u<.985?1-.55*u:.0001,h,u<.985?1-.8*u:.0001,.62*u);
    beatT+=dt;const fl=Math.sin(beatT*15),{p,a}=here();crane.position.set(p.x,.72+.035*Math.sin(beatT*15-1.4),p.z);crane.rotation.set(0,a,.10);crane.scale.setScalar(.86*u);wings.forEach((w,i)=>w.rotation.x=-(.22+.62*fl)*(i?-1:1));
    if(u>.9&&Math.random()<dt*26)sheet(crane.position.clone().add(V(rnd(.3),rnd(.2),rnd(.4))),V(rnd(.4),.2,rnd(.4)),{s:.075,life:.8})}
  // one folded feather that flies dead straight, turning about its own length
  function dart(from,to,t,s,hit){const m=new T.Mesh(GDART,MPAP),d=to.clone().sub(from),g=new T.Group();m.castShadow=true;g.add(m);g.quaternion.setFromUnitVectors(V(1,0,0),d.clone().normalize());let n=0;add(g,(f,dt)=>{const k=Math.min(1,f.t/t);g.position.lerpVectors(from,to,k);m.rotation.x+=dt*17;m.scale.setScalar(s*Math.min(1,.35+f.t*9));if(f.t>n*.035&&k<.95){n++;sheet(g.position.clone().addScaledVector(d,-.05),V(rnd(.5),rnd(.5)+.1,rnd(.5)),{s:.06,life:.6});const o=sprite(T_SOFT);o.position.copy(g.position);add(o,q=>{o.scale.setScalar(s*1.1*(1-q.t*3));o.material.opacity=.5*(1-q.t*3.2);return q.t<.3})}if(k>=1){hit(d.normalize());return false}return true})}
  // a piece of the enemy's guard cracks off: thick wooden splinters
  function splinters(p,n){for(let i=0;i<n;i++){const m=new T.Mesh(GSPL,MSPL),z=.05+.04*Math.random(),v=V(-.4-Math.random(),.8+Math.random(),rnd(2)).multiplyScalar(1.1),w=V(rnd(16),rnd(16),rnd(16)),L=.8+Math.random()*.3;m.scale.set(1.8*z,.6*z,.8*z);m.castShadow=true;m.position.copy(p);add(m,(f,dt)=>{v.y-=7*dt;m.position.addScaledVector(v,dt);if(m.position.y<.03&&v.y<0){m.position.y=.03;v.multiplyScalar(.4);v.y*=-1;w.multiplyScalar(.4)}m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;return f.t<L})}}
  // the storm: sheets that circle a moving middle line, tight below and wide above
  function storm(n,life,path,o){const m=new T.InstancedMesh(GSHEET,MPAP,n),S=[];m.frustumCulled=false;m.castShadow=true;for(let i=0;i<n;i++){S.push({a:Math.random()*6.283,h:Math.random()**.8,r:.55+Math.random()*.6,w:7+Math.random()*5,s:(o.s||.13)*(.6+Math.random()*.9),x:rnd(9),y:rnd(9),u:.05+Math.random()*.2});m.setColorAt(i,COL.set(i%4===0?0xc4463a:i%9===0?0x7fb59b:0xfff6e4))}m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    add(m,(f,dt)=>{const k=f.t/life,q=path(f.t),out=sstep(k,.80,1),grow=sstep(f.t,0,o.grow||.3);for(let i=0;i<n;i++){const e=S[i];e.a+=e.w*dt*(1-.5*out);e.h+=e.u*dt;if(e.h>1)e.h-=1;const R=q.r*(.25+.75*e.h)*e.r*(1+1.3*out);DUM.position.set(q.x+Math.cos(e.a)*R*(q.sx||1),q.y+e.h*q.h*(1-.35*out),q.z+Math.sin(e.a)*R*(q.sz||1));DUM.rotation.set(e.x+f.t*e.x,-e.a,e.y+f.t*e.y);DUM.scale.setScalar(e.s*grow*(1-out));DUM.updateMatrix();m.setMatrixAt(i,DUM.matrix)}m.instanceMatrix.needsUpdate=true;if(k>=1){m.dispose();return false}return true})}
  // a sheet slaps over the eyes and stays for a moment
  function blindfold(F){const m=new T.Mesh(GSHEET,MSH[0]),p=F.at(1.30).add(V(-.20-F.w,0,0));m.castShadow=true;add(m,(f,dt)=>{const u=Math.min(1,f.t/.12);m.position.copy(p).add(V(-.5*(1-u),.25*(1-u),0));m.rotation.set(rnd(.02),0,Math.PI/2+(1-u)*3);m.scale.setScalar(.40*Math.min(1,.4+u));if(f.t>1.15){sheet(p.clone(),V(-.5,.4,rnd(.6)),{s:.22,red:0,life:1});return false}return true})}
  function beat(k,n){const F=TG();
    if(k==='down'){puff(V(HOME+.05,.08,HOMEZ),10,.5,.8);bits(V(HOME+.05,.2,HOMEZ),12,1.3,{s:.09});shake(.05)}
    if(k==='dash'){const p=F.at(.85),w=way(F),d=-Math.atan2(w.z,w.x);hitFoe(F);bits(p,26,2.4,{dir:d+.9,fan:2.6,s:.12});puff(p,7,.5,.8);halo(p,1.5,.22);splinters(p,6);shake(.09)}
    if(k==='pierce'){const h=hub(),to=F.at([.98,.74,.88][n]).add(V(.05,0,[.06,-.06,0][n])),d=to.clone().sub(h).normalize(),from=h.clone().addScaledVector(d,.12);puff(from,5,.35,.5);bits(from,6,1.2,{s:.07});halo(from,.8,.18);
      dart(from,to,.24,[.34,.34,.44][n],()=>{hitFoe(F);bits(to,n===2?18:9,1.9,{s:.10});halo(to,n===2?1.5:.9,.2);splinters(to,n===2?12:5);shake(n===2?.10:.05)})}
    if(k==='storm'&&n===0){const life=.92;storm(70,life,t=>{const w=sstep(t,0,.6);return{x:HOME,y:.15+.3*w,z:HOMEZ,r:.5+.45*w,h:1.35+.35*w}},{s:.12,grow:.35});puff(V(HOME,.1,HOMEZ),8,.5,1)}
    // it rushes over the whole row at once, as wide and deep as the row is
    if(k==='storm'&&n===1){const a=hub(),P=FOES.map(q=>q.at(0)),mid=c=>(Math.min(...P.map(p=>p[c]))+Math.max(...P.map(p=>p[c])))/2,half=c=>(Math.max(...P.map(p=>p[c]))-Math.min(...P.map(p=>p[c])))/2+.55+Math.max(...FOES.map(q=>q.w)),m=V(mid('x'),0,mid('z')),sx=Math.max(1.05,half('x')),sz=half('z')*.95,tall=Math.max(1.9,...FOES.map(q=>q.h*1.25)),t0=.34;bits(a,14,2,{s:.11});halo(a,1.3,.2);shake(.05);
      storm(210,2.05,t=>{const u=sstep(t,0,t0+.08);return{x:mix(HOME+.5,m.x,u),y:mix(.45,.05,u),z:mix(HOMEZ,m.z,u),r:mix(.6,1,u),h:mix(1.1,tall,u),sx:mix(1,sx,u),sz:mix(1,sz,u)}},{s:.15,grow:.12});
      later(t0+.12,()=>{FOES.forEach(Q=>{hitFoe(Q);bits(Q.at(.8),8,2,{s:.11});splinters(Q.at(.8),3)});halo(m.clone().setY(.9),1.3,.25);shake(.12)});later(t0+1.15,()=>FOES.forEach(Q=>{if(Q.got('blind'))blindfold(Q)}))}}
  return{beat,tick}};
