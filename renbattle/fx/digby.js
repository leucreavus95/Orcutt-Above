// Digby: soil, stones, clods and running mounds. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,clamp,sstep,onFloor} from '../live-fx.js';
export const GLOW=0xffd9a0;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, others: whoever else it hurts counts too,
// team: it also helps his team, land: which blow makes the battle go on (the first), run: he runs there (reach: how close, go: the last bit during the blow, along path; own: from `out` on he makes his own way home)
export const SKILLS=[{clip:'jab',beats:[.42,.64],at:1,out:.90,run:{reach:1.16,go:.22,path:t=>sstep(t,.26,.44),own:1}},{clip:'toss',beats:[.36,.47,.68],at:1},{clip:'burrow',beats:[.52],at:1},{clip:'down',beats:[.88]}];
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:true,...o}),MROCK=[mat(0x5a5650),mat(0x6e675d),mat(0x4a4640)],MSOIL=mat(0x6b5038),MDIRT=[mat(0x6b4a2e),mat(0x7d5938),mat(0x57391f)],MGRASS=mat(0x5f7d3a);
// a stone: a lump whose corners are knocked about, so no two are the same
const GROCK=[0,1,2,3].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=m[k]??=.78+Math.random()*.34;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g}),rock=i=>{const m=new T.Mesh(GROCK[i%4],MROCK[i%3]);m.castShadow=m.receiveShadow=true;return m};
const T_DUST=dot([[0,'rgba(196,172,138,.6)'],[.6,'rgba(170,146,112,.22)'],[1,'rgba(150,126,96,0)']]);
// cracks in the floor: jagged lines that run outward, dark with a last glow deep inside
const MCRACK=onFloor(new T.MeshBasicMaterial({color:0x140c07})),MHOT=onFloor(new T.MeshBasicMaterial({color:0x3a2413}));
const jag=(a,b,n,amp)=>{const d=b.clone().sub(a),l=d.length()||1,w=V(-d.z/l,0,d.x/l),q=[];for(let i=0;i<=n;i++)q.push(a.clone().addScaledVector(d,i/n).addScaledVector(w,i&&i<n?rnd(amp):0));return q};
// a clod: one big lump with smaller ones pressed into it and a tuft of grass
const clodMesh=s=>{const g=new T.Group(),q=(x,y,z,r,m)=>{const o=new T.Mesh(GROCK[(Math.random()*4)|0],m);o.position.set(x,y,z);o.scale.setScalar(r);o.rotation.set(rnd(3),rnd(3),rnd(3));o.castShadow=true;g.add(o)};q(0,0,0,1,MDIRT[1]);for(let i=0;i<7;i++){const a=i*2.4,y=1-2*(i+.5)/7,r=Math.sqrt(1-y*y);q(Math.cos(a)*r*.62,y*.62,Math.sin(a)*r*.62,.42+.18*Math.random(),MDIRT[i%3])}for(let i=0;i<4;i++){const b=new T.Mesh(GBLADE,MGRASS);b.position.set(rnd(.22),.85,rnd(.22));b.rotation.set(rnd(.5),rnd(3),rnd(.5));g.add(b)}g.scale.setScalar(s);return g},GBLADE=new T.ConeGeometry(.07,.62,4).translate(0,.25,0);
const GPLATE=new T.CylinderGeometry(.10,.075,.03,5),MPLATE=mat(0x8d8f94,{metalness:.35,roughness:.55});
export default E=>{const{HOME,HOMEZ,TG,way,add,later,tipAt,hitFoe,shake,halo,on,time,here,put,clip,show,home}=E;
  function rocks(p,n,sp=1.8,size=.06,o={}){for(let i=0;i<n;i++){const m=rock(i),a=o.dir!==undefined?o.dir+rnd(o.fan||.7):Math.random()*6.283,s=size*(.45+Math.random()),v=V(Math.cos(a)*.75,(o.up||1)*(.9+Math.random()*.9),-Math.sin(a)*.75).multiplyScalar(sp*(.5+Math.random()*.7)),w=V(rnd(12),rnd(12),rnd(12)),L=1.1+Math.random()*.6;let nb=0;m.position.copy(p).add(V(rnd(.1),0,rnd(.1)));add(m,(f,dt)=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<s*.6&&v.y<0){m.position.y=s*.6;v.y*=-.32;v.x*=.55;v.z*=.55;w.multiplyScalar(.45);nb++}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.min(1,(L-f.t)*4));return f.t<L})}}
  function dust(p,n,s=.45,out=.8){for(let i=0;i<n;i++){const o=sprite(T_DUST,false),a=i/n*6.283+rnd(.6),v=V(Math.cos(a)*out,.12+Math.random()*.25,Math.sin(a)*out).multiplyScalar(.6+Math.random()*.6),L=.55+Math.random()*.4;o.position.copy(p).setY(p.y+.06);add(o,(f,dt)=>{v.multiplyScalar(1-2.6*dt);o.position.addScaledVector(v,dt);const k=f.t/L;o.scale.setScalar(s*(.5+k));o.material.opacity=(1-k)**1.3;return k<1})}}
  function crack(lines,W,life=1.8,o={}){const g=new T.Group(),mk=(w,m,y)=>{const p=[],ix=[],at_=[];for(const{q,w:lw,t0,t1}of lines){const n=q.length;for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,h=W*w*lw*(1-i/(n-1))**.8*(.75+.5*((i*7+3)%5)/5),e=p.length/3;p.push(q[i].x-dz/l*h,y,q[i].z+dx/l*h,q[i].x+dz/l*h,y,q[i].z-dx/l*h);const t=t0+(t1-t0)*i/(n-1);at_.push(t);if(i<n-1)ix.push(e,e+1,e+2,e+1,e+3,e+2)}}
      const gm=new T.BufferGeometry();gm.setAttribute('position',new T.Float32BufferAttribute(p,3));const col=new Float32Array(p.length/3*4).fill(1);gm.setAttribute('color',new T.BufferAttribute(col,4));gm.setIndex(ix);const mt=m.clone();mt.vertexColors=true;mt.side=T.DoubleSide;const ms=new T.Mesh(gm,mt);g.add(ms);return{ms,col,at_}};
    const A_=[mk(1,MCRACK,.008),mk(.34,MHOT,.011)],grow=o.grow||.18;add(g,f=>{const u=Math.min(1,f.t/grow),out=1-sstep(f.t/life,.72,1);A_.forEach(({ms,col,at_},k)=>{for(let i=0;i<at_.length;i++)col[i*8+3]=col[i*8+7]=at_[i]<=u?1:0;ms.geometry.attributes.color.needsUpdate=true;ms.material.opacity=k?.95*Math.max(0,1-f.t/(o.hot||.8))*out:.85*out});if(f.t>=life){A_.forEach(q=>{q.ms.geometry.dispose();q.ms.material.dispose()});return false}return true});return g}
  function star(p,R,life=2,n=9){const L=[];for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.25),r=R*(.6+.5*Math.random()),e=p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),q=jag(p,e,6,.05*R);L.push({q,w:1,t0:0,t1:.85});for(const j of[2,4]){const b=a+(Math.random()<.5?-1:1)*(.5+Math.random()*.4),s=r*.35;L.push({q:jag(q[j],q[j].clone().add(V(Math.cos(b)*s,0,Math.sin(b)*s)),3,.03*R),w:.55,t0:.15*j,t1:1})}}return crack(L,.042*Math.sqrt(R),life)}
  // slabs of the floor that tip up round a blow
  function slabs(p,R,n,s,life=1.7){for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.2),m=rock(i),h=new T.Group();h.position.set(p.x+Math.cos(a)*R,0,p.z+Math.sin(a)*R);h.rotation.y=-a;m.scale.set(s*(.7+Math.random()*.5),s*(1.1+Math.random()*.6),s*(.8+Math.random()*.6));m.rotation.set(rnd(.4),rnd(3),0);h.add(m);h.rotation.order='YXZ';add(h,f=>{const u=EO(Math.min(1,f.t/.12)),o=sstep(f.t/life,.7,1);h.rotation.z=-.55*u;m.position.y=-s*1.5+s*1.9*u-s*2.4*o;return f.t<life})}}
  // loose soil: small dark crumbs that fly, fall and roll out on the floor
  function soil(p,n,sp=1.8,size=.05,o={}){for(let i=0;i<n;i++){const m=new T.Mesh(GROCK[i%4],MDIRT[i%3]),a=o.dir!==undefined?o.dir+rnd(o.fan||.6):Math.random()*6.283,s=size*(.4+Math.random()),v=V(Math.cos(a)*(o.out||.7),(o.up||1)*(.8+Math.random()*.9),-Math.sin(a)*(o.out||.7)).multiplyScalar(sp*(.5+Math.random()*.7)),w=V(rnd(14),rnd(14),rnd(14)),L=.9+Math.random()*.6;m.castShadow=true;m.position.copy(p).add(V(rnd(o.r||.08),rnd(o.h||.04),rnd(o.r||.08)));add(m,(f,dt)=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<s*.5&&v.y<0){m.position.y=s*.5;v.y*=-.2;v.x*=.4;v.z*=.4;w.multiplyScalar(.35)}m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.min(1,(L-f.t)*4,.3+f.t*12));return f.t<L})}}
  // a mound: a heap of soil that swells out of the floor and sinks again
  function mound(p,s,life=.9){const g=new T.Group();for(let i=0;i<6;i++){const m=new T.Mesh(GROCK[i%4],MDIRT[i%3]),a=i*2.4,r=i?.55:0;m.position.set(Math.cos(a)*r,i?-.15:.05,Math.sin(a)*r);m.scale.set(.75-.25*!!i,.62-.2*!!i,.75-.25*!!i);m.rotation.set(rnd(3),rnd(3),rnd(3));m.castShadow=m.receiveShadow=true;g.add(m)}g.position.copy(p);g.scale.setScalar(s);add(g,f=>{const u=EO(Math.min(1,f.t/.12)),o=sstep(f.t/life,.45,1);g.position.y=-s*.75+s*.72*u-s*.8*o;g.scale.set(s*(1+.15*o),s*(1-.3*o),s*(1+.15*o));return f.t<life})}
  let load_=null;
  function onUse(k){if(load_){load_.on=0;load_=null}}
  const blade=(b=-.17)=>tipAt(b);
  function beat(k,n){const F=TG(),p0=F.at(0).setY(0),d=way(F),yaw=Math.atan2(-d.z,d.x);
    if(k==='down'){dust(V(HOME-.45,0,HOMEZ),12,.5,.8);soil(V(HOME-.5,.08,HOMEZ),10,1.2,.035);shake(.06)}
    if(k==='jab'&&n===0){const p=F.at(.62).addScaledVector(d,-.10);soil(p,20,2.2,.05,{dir:yaw,fan:1.1,up:.9,out:.9});rocks(p,6,1.9,.035,{dir:yaw,fan:.9});dust(p.clone(),7,.42,.9);halo(p,1.1,.18);hitFoe(F);shake(.09);}
    if(k==='jab'&&n===1){const p=F.at(.66);soil(p,26,2.6,.055,{dir:yaw,fan:1.6,up:1.5,out:.8});rocks(p,8,2.2,.04,{up:1.3});dust(F.at(.1),8,.5,.9);hitFoe(F);chipsOff(F);shake(.07);}
    if(k==='toss'&&n===0){const p=blade(-.06).setY(0);star(p,.42,1.6,7);soil(p.clone().setY(.03),14,1.5,.04);dust(p,6,.34,.6);shake(.04);}
    if(k==='toss'&&n===1){const g=clodMesh(.135),me={on:1};load_=me;const up=V(),q=new T.Quaternion();add(g,f=>{if(!me.on)return false;g.position.copy(blade(-.20)).add(V(0,.07,0));g.scale.setScalar(.135*Math.min(1,.5+f.t*8));if(Math.random()<.4)soil(g.position,1,.3,.02);return true});soil(blade(-.1),10,1.6,.04,{up:1.4});dust(blade(-.1).setY(.02),5,.32,.5)}
    if(k==='toss'&&n===2){if(load_){load_.on=0;load_=null}throwClod(F,yaw)}
    if(k==='burrow'){const s=blade(-.02).setY(0);star(s,.62,2.2,9);slabs(s,.26,6,.055,1.5);soil(s.clone().setY(.04),16,1.8,.045);dust(s,8,.45,.8);shake(.08);burrow(F,p0,s)}}
  // flakes of the target's cover fly off: its guard is broken
  function chipsOff(F){for(let i=0;i<7;i++){const m=new T.Mesh(GPLATE,MPLATE),a=Math.random()*6.283,v=V(Math.cos(a)*1.2,1.4+Math.random()*1.2,Math.sin(a)*1.2),w=V(rnd(16),rnd(16),rnd(16)),L=.9+Math.random()*.3;m.castShadow=true;m.position.copy(F.at(.6+Math.random()*.4)).add(V(rnd(.15),0,rnd(.15)));add(m,(f,dt)=>{v.y-=8*dt;m.position.addScaledVector(v,dt);if(m.position.y<.03&&v.y<0){m.position.y=.03;v.multiplyScalar(.35);v.y=-v.y;w.multiplyScalar(.3)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.scale.setScalar(Math.min(1,(L-f.t)*4,.3+f.t*12));return f.t<L})}}
  // the clod goes up in a high arc and comes down on the target's face
  function throwClod(F,yaw){const a=blade(-.20).add(V(0,.08,0)),b=F.at(1.32).add(V(-.10*Math.cos(yaw),0,.10*Math.sin(yaw))),g=clodMesh(.155),time=.72,H=1.15;let tk=0;g.position.copy(a);soil(a,6,1.1,.03);shake(.03);add(g,(f,dt)=>{const u=Math.min(1,f.t/time);g.position.lerpVectors(a,b,u);g.position.y+=4*H*u*(1-u);g.rotation.x+=7*dt;g.rotation.z-=9*dt;g.scale.setScalar(.135+.02*u);tk+=dt;while(tk>.03){tk-=.03;soil(g.position,1,.35,.026,{up:.4,r:.1,h:.1})}if(u<1)return true;
      soil(b,30,2.0,.055,{up:.9});rocks(b,5,1.6,.03);dust(b,9,.46,.8);halo(b,1.1,.16);hitFoe(F);shake(.09);
      // what sticks: lumps on the face that slide down and drop
      const c=V(-Math.cos(yaw),0,Math.sin(yaw)),w=V(-c.z,0,c.x);for(let i=0;i<9;i++){const m=new T.Mesh(GROCK[i%4],MDIRT[i%3]),x=rnd(.15),y=rnd(.13),s=.055+.045*Math.random(),L=1.3+Math.random()*.9;m.castShadow=true;m.rotation.set(rnd(3),rnd(3),rnd(3));let v=0,yy=0;add(m,(q,dt2)=>{if(q.t>L-.45){v+=8*dt2;yy-=v*dt2}else yy-=.045*dt2;m.position.copy(F.at(1.30+y)).addScaledVector(c,.03).addScaledVector(w,x).add(V(0,yy,0));m.scale.set(s,s,s).multiplyScalar(Math.min(1,.4+q.t*14,(L-q.t)*6));return q.t<L&&m.position.y>.02})}
      return false})}
  // mounds run across the floor from the shovel to the target, then the ground throws it up
  function burrow(F,p0,s){const d=p0.clone().sub(s),L=d.length(),u=d.clone().divideScalar(L),w=V(-u.z,0,u.x),e=p0.clone().addScaledVector(u,-.12),t=.62,N=Math.round(L*5.5);for(let i=1;i<=N;i++){const v=i/N;later(t*(v*.85+v*v*.15),()=>{const q=s.clone().lerp(e,v).addScaledVector(w,.10*Math.sin(i*1.3)*(1-v));mound(q,.13+.10*v,.75);soil(q.clone().setY(.08),3,1.2,.03,{up:1.2});if(i%2)dust(q,1,.3,.3)})}
    later(t+.05,()=>{star(p0,1.0,2.3,10);slabs(p0,.50,9,.09,1.7);soil(p0.clone().setY(.1),46,3.1,.065,{up:1.7,out:.42,r:.2});rocks(p0.clone().setY(.1),14,2.7,.06,{up:1.5});dust(p0,14,.62,1.1);halo(F.at(.4),1.9,.22);hitFoe(F);shake(.14);column(p0);later(.16,()=>soil(p0.clone().setY(.25),22,2.6,.05,{up:1.6,out:.5,r:.2}));});
    later(.98,()=>{const c=V(HOME,0,HOMEZ);ring(c)})}
  // the burst itself: lumps pushed straight up round the target
  function column(p){for(let i=0;i<11;i++){const m=new T.Mesh(GROCK[i%4],MDIRT[i%3]),a=i*2.4,r=.16+.30*(i/11),s=.17-.08*(i/11),H=1.15-1.7*r,L=.62;m.castShadow=true;m.rotation.set(rnd(3),rnd(3),rnd(3));add(m,f=>{const u=f.t/L,h=Math.sin(Math.PI*Math.min(1,u))**.8;m.position.set(p.x+Math.cos(a)*r*(1+.4*u),-s+(H+s)*h,p.z+Math.sin(a)*r*(1+.4*u));m.scale.set(s,s*1.35,s);return u<1})}}
  // clods rise round his own feet and stand guard for a moment
  function ring(c){dust(c,9,.4,.8);for(let i=0;i<10;i++){const g=clodMesh(.1),a0=i/10*6.283,s=.085+.03*(i%3),L=1.5;add(g,f=>{const u=EO(clamp((f.t-.02*i)/.28,0,1)),o=sstep(f.t/L,.78,1),a=a0+f.t*1.1;g.position.set(c.x+Math.cos(a)*.78,-.12+(.42+.06*Math.sin(f.t*4+i))*u-.6*o*o,c.z+Math.sin(a)*.78);g.rotation.y=a*2;g.scale.setScalar(s*Math.max(.01,u)*(1-.4*o));return f.t<L})}}
  // ---- the way home: he leaps up and dives into the ground head first, tunnels home under a heap of soil that runs across the floor, and shoots out on his own spot. Same times as his clips (digby.poses.js): dive: off the ground .22, in .56, gone .88; pop: down .58
  let mole=null;
  // the heap over his back while he digs: it rolls and never keeps its shape
  function heap(z){const g=new T.Group(),L=[];for(let i=0;i<13;i++){const m=new T.Mesh(GROCK[i%4],i%5===4?MROCK[i%3]:MDIRT[i%3]),a=i*2.4,r=.055*i**.62;m.castShadow=m.receiveShadow=true;g.add(m);L.push({m,x:Math.cos(a)*r*1.7,y:Math.sin(a)*r,s:.17-.007*i,p:Math.random()*6.3,v:6+Math.random()*5})}
    add(g,()=>{if(z!==mole||z.ph!=='dig')return false;const k=Math.min(1,z.t*9)*(1-.6*sstep(z.u,.93,1));g.position.copy(z.q);g.rotation.y=z.a;for(const o of L){o.m.position.set(o.x,-.05+.05*Math.sin(z.t*o.v*2+o.p)-(1-k)*.2,o.y);o.m.rotation.set(z.t*o.v+o.p,o.p,-z.t*o.v*1.3);o.m.scale.setScalar(o.s*k)}return true})}
  function goHome(){const h=here(),p=h.p.setY(0),to=V(HOME,0,HOMEZ),d=to.clone().sub(p),L=d.length();d.normalize();const f=V(Math.cos(h.a),0,-Math.sin(h.a)),c=p.clone().addScaledVector(f,-.40);
    mole={ph:'dive',t:0,p,to,d,L,c,f,a:Math.atan2(-d.z,d.x),n:0,u:0,q:c.clone()};put(p.x,p.z,h.a);clip('dive',.26)}
  function wayHome(dt){const z=mole,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,side=V(-z.d.z,0,z.d.x);
    if(z.ph==='dive'){if(past(.22))dust(z.p,8,.38,.8);
      // the blade goes in, soil flies up round him and falls back over the hole
      if(past(.56)){star(z.c,.72,1.9,8);slabs(z.c,.36,8,.075,1.5);soil(z.c.clone().setY(.08),26,2.3,.05,{up:1.5,out:.5,r:.2});dust(z.c,10,.48,.9);shake(.07)}
      if(t>.58&&t<.90){z.n+=dt;while(z.n>.028){z.n-=.028;soil(z.c.clone().setY(.06),3,1.9,.045,{up:1.5,out:.55,r:.3})}}
      if(past(.84)){mound(z.c,.30,1.5);dust(z.c,6,.42,.6)}
      if(t>=.88){show(false);z.ph='dig';z.t=0;z.n=0;z.T=.24+z.L/6.2;heap(z)}return}
    if(z.ph==='dig'){const k=Math.min(1,t/z.T),u=z.u=k<.3?k*k/.6/.85:(k-.15)/.85,w=.13*Math.sin(u*9.4)*Math.sin(Math.PI*u);z.q=z.c.clone().lerp(z.to,u).addScaledVector(side,w);
      z.n+=dt;while(z.n>.042){z.n-=.042;const g=z.q.clone().addScaledVector(z.d,-.16);mound(g.addScaledVector(side,rnd(.08)),.15+.05*Math.random(),.95);soil(z.q.clone().setY(.10),3,1.5,.034,{up:1.3,out:.6,r:.2});if(Math.random()<.5)dust(z.q,1,.36,.35);if(Math.random()<.25)rocks(z.q.clone().setY(.08),1,1.5,.04)}
      if(u>=1){z.ph='pop';z.t=0;put(HOME,HOMEZ,0);clip('pop',0);show(true);const c=z.to.clone();star(c,.85,1.9,9);slabs(c,.44,9,.085,1.5);soil(c.clone().setY(.1),44,3.0,.06,{up:1.6,out:.6,r:.5});rocks(c.clone().setY(.1),8,2.4,.045,{up:1.4});dust(c,14,.56,1.1);shake(.09)}return}
    if(past(.10))soil(z.to.clone().setY(.2),14,2.3,.045,{up:1.5,out:.55,r:.25});
    if(past(.58)){dust(z.to.clone(),9,.42,.9);shake(.05)}
    // he shakes himself, crumbs fly out of his fur
    if(t>.74&&t<1.06){z.n+=dt;while(z.n>.04){z.n-=.04;soil(z.to.clone().setY(.75+rnd(.4)),2,1.1,.022,{up:.5,out:1,r:.35})}}
    if(t>=1.32){mole=null;home()}}
  // ---- end of the way home
  return{beat,onUse,goHome,tick(dt){if(mole)wayHome(dt)}}}
