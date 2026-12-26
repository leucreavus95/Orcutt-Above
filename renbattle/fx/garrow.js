// Garrow: stone, dust and the jade light that lives in the cracks, and the ways he goes in his shell. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,clamp,sstep,onFloor} from '../live-fx.js';
export const GLOW=0x7df0cf;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, team: it is for his own side too,
// land: which blow makes the battle go on, run: he goes there (reach: how close, go: the last bit during the blow, along path; own: from `out` on he makes his own way home)
// own: he is on his own way from the first moment (Shell Spin)
export const SKILLS=[{clip:'ram',beats:[.34,.54],at:1,out:.74,run:{reach:1.14,go:.50,path:t=>sstep(t,.13,.35),own:1}},{clip:'tuck',beats:[],at:1,own:1},{clip:'drop',beats:[.32,.82,1.40],at:1,team:1,out:1.62,run:{reach:.98,go:.34,path:t=>sstep(t,0,.30),own:1}},{clip:'down',beats:[.62]}];
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,...o}),MROCK=[mat(0x3f5450),mat(0x536a63),mat(0x32443f)],MJADE=mat(0x4fd9b4,{emissive:0x2aa886,emissiveIntensity:.9,roughness:.4});
// a stone: a lump whose corners are knocked about, so no two are the same
const GROCK=[0,1,2,3].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=m[k]??=.78+Math.random()*.34;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g}),rock=i=>{const m=new T.Mesh(GROCK[i%4],MROCK[i%3]);m.castShadow=m.receiveShadow=true;return m};
const T_DUST=dot([[0,'rgba(176,182,170,.6)'],[.6,'rgba(150,158,146,.22)'],[1,'rgba(130,138,128,0)']]);
// cracks in the floor: jagged lines that run outward, dark, with jade light deep inside
const MCRACK=onFloor(new T.MeshBasicMaterial({color:0x0b1512})),MHOT=onFloor(new T.MeshBasicMaterial({color:0x63f0c8}));
const jag=(a,b,n,amp)=>{const d=b.clone().sub(a),l=d.length()||1,w=V(-d.z/l,0,d.x/l),q=[];for(let i=0;i<=n;i++)q.push(a.clone().addScaledVector(d,i/n).addScaledVector(w,i&&i<n?rnd(amp):0));return q};
const GSHARD=new T.OctahedronGeometry(1);
const GPLATE=new T.CylinderGeometry(1,.8,.22,6),MPLATE=new T.MeshStandardMaterial({color:0x6fe9c8,emissive:0x2fb592,emissiveIntensity:.8,transparent:true,opacity:.82,roughness:.3,flatShading:true});
export default E=>{const{HOME,HOMEZ,FOES,MATES,TG,add,later,bone,hitFoe,shake,halo,on,time,here,put,clip,home}=E;
  function rocks(p,n,sp=1.8,size=.06,o={}){for(let i=0;i<n;i++){const m=rock(i),a=o.dir!==undefined?o.dir+rnd(o.fan||.7):Math.random()*6.283,s=size*(.45+Math.random()),v=V(Math.cos(a)*.75,(o.up||1)*(.9+Math.random()*.9),-Math.sin(a)*.75).multiplyScalar(sp*(.5+Math.random()*.7)),w=V(rnd(12),rnd(12),rnd(12)),L=1.1+Math.random()*.6;let nb=0;m.position.copy(p).add(V(rnd(.1),0,rnd(.1)));add(m,(f,dt)=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<s*.6&&v.y<0){m.position.y=s*.6;v.y*=-.32;v.x*=.55;v.z*=.55;w.multiplyScalar(.45);nb++}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.min(1,(L-f.t)*4));return f.t<L})}}
  function dust(p,n,s=.45,out=.8){for(let i=0;i<n;i++){const o=sprite(T_DUST,false),a=i/n*6.283+rnd(.6),v=V(Math.cos(a)*out,.12+Math.random()*.25,Math.sin(a)*out).multiplyScalar(.6+Math.random()*.6),L=.55+Math.random()*.4;o.position.copy(p).setY(p.y+.06);add(o,(f,dt)=>{v.multiplyScalar(1-2.6*dt);o.position.addScaledVector(v,dt);const k=f.t/L;o.scale.setScalar(s*(.5+k));o.material.opacity=(1-k)**1.3;return k<1})}}
  function crack(lines,W,life=1.8,o={}){const g=new T.Group(),mk=(w,m,y)=>{const p=[],ix=[],at_=[];for(const{q,w:lw,t0,t1}of lines){const n=q.length;for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,h=W*w*lw*(1-i/(n-1))**.8*(.75+.5*((i*7+3)%5)/5),e=p.length/3;p.push(q[i].x-dz/l*h,y,q[i].z+dx/l*h,q[i].x+dz/l*h,y,q[i].z-dx/l*h);const t=t0+(t1-t0)*i/(n-1);at_.push(t);if(i<n-1)ix.push(e,e+1,e+2,e+1,e+3,e+2)}}
      const gm=new T.BufferGeometry();gm.setAttribute('position',new T.Float32BufferAttribute(p,3));const col=new Float32Array(p.length/3*4).fill(1);gm.setAttribute('color',new T.BufferAttribute(col,4));gm.setIndex(ix);const mt=m.clone();mt.vertexColors=true;mt.side=T.DoubleSide;const ms=new T.Mesh(gm,mt);g.add(ms);return{ms,col,at_}};
    const A_=[mk(1,MCRACK,.008),mk(.42,MHOT,.011)],grow=o.grow||.18;add(g,f=>{const u=Math.min(1,f.t/grow),out=1-sstep(f.t/life,.72,1);A_.forEach(({ms,col,at_},k)=>{for(let i=0;i<at_.length;i++)col[i*8+3]=col[i*8+7]=at_[i]<=u?1:0;ms.geometry.attributes.color.needsUpdate=true;ms.material.opacity=k?Math.max(0,1-f.t/(o.hot||1.5))**.7*out:.85*out});if(f.t>=life){A_.forEach(q=>{q.ms.geometry.dispose();q.ms.material.dispose()});return false}return true});return g}
  function star(p,R,life=2,n=9){const L=[];for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.25),r=R*(.6+.5*Math.random()),e=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),q=jag(p,e,6,.05*R);L.push({q,w:1,t0:0,t1:.85});for(const j of[2,4]){const b=a+(Math.random()<.5?-1:1)*(.5+Math.random()*.4),s=r*.35;L.push({q:jag(q[j],q[j].clone().add(V(Math.cos(b)*s,0,Math.sin(b)*s)),3,.03*R),w:.55,t0:.15*j,t1:1})}}return crack(L,.042*Math.sqrt(R),life)}
  // slabs of the floor that tip up round a blow
  function slabs(p,R,n,s,life=1.7){for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.2),m=rock(i),h=new T.Group();h.position.set(p.x+Math.cos(a)*R,0,p.z+Math.sin(a)*R);h.rotation.y=-a;m.scale.set(s*(.7+Math.random()*.5),s*(1.1+Math.random()*.6),s*(.8+Math.random()*.6));m.rotation.set(rnd(.4),rnd(3),0);h.add(m);h.rotation.order='YXZ';add(h,f=>{const u=EO(Math.min(1,f.t/.12)),o=sstep(f.t/life,.7,1);h.rotation.z=-.55*u;m.position.y=-s*1.5+s*1.9*u-s*2.4*o;return f.t<life})}}
  // splinters of jade light: small bright shards that fly and go out
  function shards(p,n,sp=2,size=.035,o={}){for(let i=0;i<n;i++){const m=new T.Mesh(GSHARD,MJADE),a=o.dir!==undefined?o.dir+rnd(o.fan||.8):Math.random()*6.283,s=size*(.5+Math.random()),v=V(Math.cos(a)*(o.out||.9),(o.up??.8)*(.3+Math.random()),-Math.sin(a)*(o.out||.9)).multiplyScalar(sp*(.5+Math.random()*.7)),w=V(rnd(16),rnd(16),rnd(16)),L=.45+Math.random()*.4;m.position.copy(p).add(V(rnd(o.r||.1),rnd(.1),rnd(o.r||.1)));add(m,(f,dt)=>{v.y-=5*dt;m.position.addScaledVector(v,dt);if(m.position.y<.03&&v.y<0){m.position.y=.03;v.y*=-.4}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;const k=1-f.t/L;m.scale.set(s*k,s*2.2*k,s*k);return k>0})}}
  // the enemy he has caught goes where his fists go, and comes down where it stood
  const palms=()=>bone('L_Hand',.03,-.07,0).add(bone('R_Hand',.03,-.07,0)).multiplyScalar(.5);
  let held=null;
  function carry(t){const F=TG();if(!held){if(t<.33||t>1.3)return;held={p:palms()};F.grab()}
    if(t>1.18&&!held.drop){held.drop=1;F.slam()}
    if(t>=1.40){F.lift();held=null;return}
    const q=palms();F.lift(q.x-held.p.x,Math.max(0,q.y-held.p.y),q.z-held.p.z,.07*Math.sin(t*19)*sstep(t,.5,.7)*(1-sstep(t,1.2,1.35)))}
  // ---- in his shell he goes along a line of places: hits are the enemies on the way, turns the corners. Fast between, a little slower where they stand
  let zip=null,phase='',ang=0,tk=0;const hops=[];
  // between the enemies and round behind each, from the near end of the row to the far one
  function zigzag(){const h=V(HOME,0,HOMEZ),P=[h],R=FOES.slice().sort((a,b)=>a.at(0).z-b.at(0).z);if(R.length>1&&Math.abs(R[0].at(0).z-HOMEZ)>Math.abs(R[R.length-1].at(0).z-HOMEZ))R.reverse();
    R.forEach((F,i)=>{const p=F.at(0).setY(0),n=R[i+1],g=n?(n.at(0).z-p.z)/2:0;P.push(p);P.push(n?V(p.x+(i%2?-1.15-F.w:1.05+F.w),0,p.z+g):V(p.x-1.15-F.w,0,p.z+(p.z<HOMEZ?.6:-.6)))});P.push(h.clone());return[P,R]}
  function zipGo(P,R){// round the corners, then measure the way
    const Q=[P[0].clone()];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],u=a.clone().sub(b),w=c.clone().sub(b),r=Math.min(.32,u.length()*.45,w.length()*.45),s=b.clone().addScaledVector(u.normalize(),r),e=b.clone().addScaledVector(w.normalize(),r);for(let k=0;k<=6;k++){const t=k/6;Q.push(s.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t))}}Q.push(P[P.length-1].clone());
    const L=[0];for(let i=1;i<Q.length;i++)L.push(L[i-1]+Q[i].distanceTo(Q[i-1]));zip={Q,L,len:L[L.length-1],s:0,v:0,t:0,c:0,i:0,ev:[],home:!R,slow:null};
    if(R){const near=p=>{let m=9,b=0;Q.forEach((q,i)=>{const d=q.distanceTo(p);if(d<m){m=d;b=i}});return b},N=P.length;for(let i=1;i<N-1;i++){const F=i%2?R[(i-1)/2]:null,j=near(P[i]);zip.ev.push({s:L[j]-(F?1+F.w:0),F,p:P[i],last:i===N-2,from:P[i-1],first:i===1})}zip.slow=[L[near(P[1])]-.8,L[near(P[N-2])]]}
    phase='tuck';clip('tuck',.12)}
  function zipStep(dt){const z=zip;z.t+=dt;z.c+=dt;
    // the clip has ended: from drawing in to spinning, and from coming out to standing
    if(phase==='tuck'&&z.c>=.45){phase='roll';clip('glide',0);z.c=0}
    if(phase==='pop'&&z.c>=.54){zip=null;phase='';if(SHIELD==='shell')bulwark();if(SHIELD==='drop')MATES.forEach(ward);home();return}
    if(phase!=='pop'||z.s<z.len){if(z.home){// home: sets off gently, fastest halfway, settles softly
        const T=.45+z.len*.16,u=clamp((z.t-.08)/T,0,1),s=z.len*u*u*(3-2*u);z.v=dt?(s-z.s)/dt:0;z.s=s}
      else if(z.t>.20){const left=z.len-z.s,top=z.slow&&z.s>z.slow[0]&&z.s<z.slow[1]?9.5:z.slow&&z.s>=z.slow[1]?7:13;z.v=Math.min(z.v+55*dt,Math.max(top,z.v-60*dt),Math.sqrt(2*(z.slow?11:42)*left+.3));z.s=Math.min(z.len,z.s+z.v*dt)}}else z.v=0;
    while(z.i<z.L.length-2&&z.L[z.i+1]<=z.s)z.i++;const k=(z.s-z.L[z.i])/Math.max(1e-6,z.L[z.i+1]-z.L[z.i]),p=z.Q[z.i].clone().lerp(z.Q[z.i+1],Math.min(1,k));
    while(z.ev.length&&z.s>=z.ev[0].s)zipHit(z.ev.shift());
    // home: what is left of the last turn goes over into him, so nothing jumps, and he turns to the front as he comes out
    if(phase==='roll'&&z.len-z.s<.30){ang+=z.c/.23*2*Math.PI;ang=((ang+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;phase='pop';clip('pop',0);z.c=0;dust(V(HOME,0,HOMEZ),10,.5,.9);shake(.05)}
    if(phase==='pop')ang-=clamp(ang,-8*dt,8*dt);
    put(p.x,p.z,ang)}
  // an enemy on the way is knocked into the air, and the line he leaves in the floor glows; at every corner he bounces off in a burst of stone
  function zipHit(e){const from=e.from,d=e.p.clone().sub(from).normalize(),yaw=Math.atan2(-d.z,d.x);crack([{q:jag(e.first?e.p.clone().addScaledVector(d,-1.4):from.clone(),e.p.clone(),6,.10),w:1.5,t0:0,t1:1}],.05,2.0,{grow:.06});
    if(e.F){const F=e.F,p=F.at(.45);hops.push({F,t:0,h:1.08});F.flinch();rocks(p,11,2.6,.045,{dir:yaw,fan:2,up:1.1});shards(p,13,2.8,.036,{dir:yaw,fan:2.2,up:1});dust(F.at(0),7,.46,.9);halo(p,1.5,.2);shake(.10)}
    else{star(e.p,.5,1.7,7);rocks(e.p.clone().setY(.08),7,2.0,.035,{dir:yaw,fan:1.6});dust(e.p,5,.4,.8);shake(.05)}
    // the last one: the floor breaks open under all of them at once, and that is when the blow counts
    if(e.last)later(.10,()=>{FOES.forEach(Q=>{const p=Q.at(0).setY(0);star(p,.7,1.9,8);slabs(p,.42+Q.w,7,.075,1.4);rocks(p.clone().setY(.1),6,2.3,.04,{up:1.4});shards(p.clone().setY(.1),7,2.3,.034,{up:1.5})});shake(.13);hitFoe()})}
  let SHIELD='';
  // back to his own spot, in his shell
  function goHome(){const h=here();ang=h.a;zipGo([h.p.setY(0),V(HOME,0,HOMEZ)])}
  function start(k){if(k==='tuck'){SHIELD='shell';ang=here().a;zipGo(...zigzag());const c=V(HOME,0,HOMEZ);dust(c,14,.6,1.1)}else if(k==='drop')SHIELD='drop'}
  function tick(dt){const c=here().p.setY(0),t=on('drop')?time():held?9:-1;
    if(t>=0)carry(t);
    if(on('ram')&&time()<.34){tk+=dt;while(tk>.07){tk-=.07;dust(c.clone().add(V(-.3,0,rnd(.5))),1,.34,.4);if(Math.random()<.35)rocks(c.clone().add(V(-.25,.02,rnd(.5))),1,.9,.022)}}
    if(zip)zipStep(dt);
    // the spinning shell grinds over the floor: stones, dust and jade splinters fly off along its edge
    if(zip&&zip.v>1){tk+=dt;while(tk>.024){tk-=.024;const a=Math.random()*6.283,R=.5,p=c.clone().add(V(Math.cos(a)*R,.10+Math.random()*.25,-Math.sin(a)*R));if(Math.random()<.55)shards(p,1,2.4,.030,{dir:a+1.35,fan:.4,up:.5});if(Math.random()<.22)rocks(p.clone().setY(.06),1,1.7,.028,{dir:a+1.3,fan:.4,up:.7});if(Math.random()<.5)dust(p.clone().setY(.02),1,.42,.8)}}
    for(let i=hops.length-1;i>=0;i--){const h=hops[i],u=(h.t+=dt)/.52;h.F.lift(0,u>=1?0:u<.2?h.h*(1-(1-u/.2)**2):h.h*(1-((u-.2)/.8)**2),0);if(u>=1){h.F.lift();dust(h.F.at(0),5,.36,.6);hops.splice(i,1)}}}
  // slabs of the floor rise round him and lock together
  function bulwark(){const c=V(HOME,0,HOMEZ);dust(c,12,.5,.9);shake(.05);for(let i=0;i<9;i++){const g=new T.Group(),m=rock(i),e=new T.Mesh(GSHARD,MJADE),a=i/9*6.283,L=1.7;m.scale.set(.09,.26+.05*(i%3),.17);e.scale.set(.03,.13,.03);e.position.set(.085,.02,0);g.add(m,e);g.rotation.y=-a;add(g,f=>{const u=EO(clamp((f.t-.03*i)/.22,0,1)),o=sstep(f.t,L-.35,L);g.position.set(c.x+Math.cos(a)*(.98-.06*u),-.32+.54*u-.6*o,c.z+Math.sin(a)*(.98-.06*u));return f.t<L})}}
  // plates of jade light come up from the floor round everybody on his side, circle once and settle on them
  function ward(Q){const c=Q.at(0).setY(0);halo(c.clone().setY(.9),2.2,.4);for(let i=0;i<6;i++){const m=new T.Mesh(GPLATE,MPLATE),a0=i/6*6.283,L=1.5,y=.45+.42*(i%3);m.rotation.order='YXZ';add(m,f=>{const u=EO(clamp((f.t-.03*i)/.35,0,1)),o=sstep(f.t,L-.4,L),a=a0+1.6*u+f.t*.5,R=1.0-.35*o;m.position.set(c.x+Math.cos(a)*R,y*u+.1*Math.sin(f.t*3+i),c.z+Math.sin(a)*R);m.rotation.set(0,-a+Math.PI/2,0);m.rotateX(Math.PI/2);m.scale.setScalar(.17*Math.max(.01,u)*(1-o)+.001);return f.t<L})}shards(c.clone().setY(.2),14,1.6,.03,{up:1.4,out:.5});}
  function beat(k,n){const F=TG();
    // the empty shell lands in a ring of dust
    if(k==='down'){const c=here().p.setY(0);dust(c,16,.62,1.2);rocks(c.clone().setY(.05),6,1.2,.03);shake(.05);return}
    const p0=F.at(0).setY(0),d=p0.clone().sub(here().p.setY(0)).normalize(),yaw=Math.atan2(-d.z,d.x);
    if(k==='ram'&&n===0){const p=F.at(.80).addScaledVector(d,-.16-F.w);rocks(p,14,2.4,.045,{dir:yaw,fan:2.2,up:.8});shards(p,16,2.6,.035,{dir:yaw,fan:2.4,up:.6});dust(p,8,.45,.9);halo(p,1.5,.2);star(p0,.62,1.7,8);hitFoe();shake(.12)}
    if(k==='ram'&&n===1){const p=F.at(1.02).addScaledVector(d,-.1-F.w);rocks(p,8,2.2,.035,{up:1.5});shards(p,10,2.2,.03,{up:1.5});halo(p,1.1,.18);shake(.07)}
    if(k==='drop'&&n===0){const p=F.at(.72);dust(p,8,.36,.6);rocks(p,6,1.3,.028);shards(p,8,1.6,.026);halo(p,1.1,.18);shake(.05)}
    if(k==='drop'&&n===1){for(const s of'LR')halo(()=>bone(s+'_Hand'),.9,.5);rocks(p0.clone().setY(.1),7,.6,.026,{up:.1,out:.3});dust(here().p.setY(0),6,.4,.6)}
    if(k==='drop'&&n===2){star(p0,1.25,2.6,12);slabs(p0,.56+F.w,10,.10,1.9);rocks(p0.clone().setY(.1),26,3.0,.06,{up:1.4});shards(p0.clone().setY(.1),26,3.0,.04,{up:1.3});dust(p0,18,.7,1.3);halo(p0.clone().setY(.3),2.4,.26);hitFoe();shake(.18)}}
  return{beat,tick,start,goHome}};
