/* ================================================================
   ROAMING BOSS, the ground it makes dangerous: the zones of its moves (hurts() in realm-roamrules.js), drawn before and while they hurt.
     makeZones(T)  T: {scene, heightAt, me, add, glow, puff, stones, shake}, the effects of realm-roam.js
     add(list)     zones that begin now        clear()   all of them away
     step()        once a frame: {hit: the student stands where it hurts, say: what to do, or ''}
   ================================================================ */
import * as THREE from './three.module.min.js';
import {hurts} from './realm-roamrules.js?v=202612230059';
const {min,max,sin,cos,PI,random,hypot,round}=Math;
// red: about to hurt. The colors of what comes, and the words while the student stands in it
const LOOK={fire:{c:'#ff7a1a',say:'Get behind it!'},run:{c:'#ff7a1a',say:'Step aside!'},burn:{c:'#ff5a12',say:'Get off the burning ground!'},claw:{c:'#7fd4ff',say:'Go around to its other side!'},wave:{c:'#58c4ee',say:'Go to the gap in the wave!'},splash:{c:'#7fd4ff',say:'Move out of the circle!'},
  beam:{c:'#ffe27a',say:'Walk ahead of the light!'},ink:{c:'#5a3fd0',say:'Get out of the ink!'},jet:{c:'#5a3fd0',say:'Step aside!'},dark:{c:'#2a1c6e',say:'Stay in the light!'},ice:{c:'#a9e4ff',say:'Go to a warm spot!'},slide:{c:'#a9e4ff',say:'Step aside!'},page:{c:'#ffe9b8',say:'Go to the gap between the books!'},land:{c:'#ffb02e',say:'Move away from the mark!'},feather:{c:'#ffd23f',say:'Step between the feathers!'},frost:{c:'#a9e4ff',say:'Get off the ice!'}};
export function makeZones({scene,heightAt,me,add,glow,puff,stones,shake}){
  const now=()=>performance.now()/1000,flat=(c,o,up=3)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-up,polygonOffsetUnits:-up});
  // a sheet of nu by nv pieces that lies on the ground: f(u, v), both 0 to 1, gives [x, z] or [x, z, how high above the ground]
  function sheet(nu,nv,f,mat){const g=new THREE.BufferGeometry(),I=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((nu+1)*(nv+1)*3),3));g.setIndex(I);
    const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;m.userData={nu,nv};lay(m,f);return m}
  function lay(m,f){const{nu,nv}=m.userData,p=m.geometry.attributes.position;let k=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[x,z,y=0]=f(i/nu,j/nv);p.setXYZ(k++,x,heightAt(x,z)+.09+y,z)}p.needsUpdate=true}
  /* the shape of a zone: how many pieces, and f(u, v) with v from where it begins to where it ends */
  function shape(h){
    if(h.s==='spot')return[40,5,(u,v)=>[h.x+sin(u*2*PI)*h.r*v,h.z+cos(u*2*PI)*h.r*v]];
    if(h.s==='fan')return[round(8+h.w*16),10,(u,v)=>{const a=h.a+(u*2-1)*h.w,r=.8+(h.r-.8)*v;return[h.x+sin(a)*r,h.z+cos(a)*r]}];
    if(h.s==='line'){const[a,b,c,e]=h.p,L=hypot(c-a,e-b)||1,sx=(e-b)/L,sz=-(c-a)/L;return[4,max(4,round(L/1.5)),(u,v)=>[a+(c-a)*v+sx*(u*2-1)*h.w,b+(e-b)*v+sz*(u*2-1)*h.w]]}
    return null}
  const O=new THREE.Object3D(),list=[],kill=z=>{scene.remove(z.g);z.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})};
  // across and along: a point of a wall, from its middle. on: along its way, off: to the side
  const at=(h,on,off)=>[h.x+sin(h.a)*on+cos(h.a)*off,h.z+cos(h.a)*on-sin(h.a)*off];
  function make(h){const g=new THREE.Group(),z={h,g,t0:now(),L:LOOK[h.look]||LOOK.splash},s=shape(h);scene.add(g);
    if(s){const[nu,nv,f]=s;z.red=sheet(nu,nv,f,flat('#ff3b22',.2));z.fill=sheet(nu,nv,(u,v)=>f(u,0),flat(z.L.c,.42,4));z.hot=sheet(nu,nv,f,flat(z.L.c,0,5));g.add(z.red,z.fill,z.hot);z.f=f;
      // the bright edge: round a circle, or both sides and the end of a fan or a line
      const w=.16,E=h.s==='spot'?[sheet(nu,1,(u,v)=>f(u,1-v*w/h.r),flat('#ffe0c9',.95,6))]:[sheet(1,nv,(u,v)=>f(u*.03,v),flat('#ffe0c9',.95,6)),sheet(1,nv,(u,v)=>f(1-u*.03,v),flat('#ffe0c9',.95,6)),sheet(nu,1,(u,v)=>f(u,1-v*.015),flat('#ffe0c9',.95,6))];g.add(...E);z.edge=E}
    else if(h.s==='wall'){// the way the gap will take is lit, everything else is red
      const G=h.gap,R=h.r,side=(p,q)=>{const m=sheet(6,20,(u,v)=>at(h,(v*2-1)*R,p+(q-p)*u),flat('#ff3b22',.17));g.add(m);return m};z.sides=[side(-R,G[0]-G[1]),side(G[0]+G[1],R)];z.lane=sheet(3,20,(u,v)=>at(h,(v*2-1)*R,G[0]+(u*2-1)*G[1]),flat('#8dff9a',.3));g.add(z.lane);
      if(h.look==='page'){// books instead of water
        const L=[];for(const[p,q]of[[-R,G[0]-G[1]],[G[0]+G[1],R]])for(let o=p+.5;o<q;o+=1.15)for(let y=0;y<2;y++)L.push({o:o+y*.3,y:.55+y*1.1,t:random()*6.3,r:random()-.5});z.L2=L;z.books=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,1.15,.36),new THREE.MeshLambertMaterial({color:'#fff'}),L.length);z.books.frustumCulled=false;const c=new THREE.Color();L.forEach((b,i)=>z.books.setColorAt(i,c.set(['#6b2a1c','#1f4a5c','#4a3a7a','#2f5a34','#7a5a1e'][random()*5|0])));z.books.visible=false;z.pages=new THREE.InstancedMesh(new THREE.BoxGeometry(.88,1.05,.3),new THREE.MeshLambertMaterial({color:'#efe3c4'}),L.length);z.pages.frustumCulled=false;z.pages.visible=false;g.add(z.books,z.pages);list.push(z);return}
      z.water=[[-R,G[0]-G[1]],[G[0]+G[1],R]].map(([p,q])=>{const m=sheet(max(3,round((q-p)/1.6)),5,(u,v)=>at(h,-R,p+(q-p)*u),new THREE.MeshLambertMaterial({color:'#2f8fc0',transparent:true,opacity:.86,side:THREE.DoubleSide}));m.visible=false;m.userData.p=p;m.userData.q=q;g.add(m);
        const top=sheet(m.userData.nu,1,(u,v)=>at(h,-R,p+(q-p)*u),new THREE.MeshBasicMaterial({color:'#e9fbff',side:THREE.DoubleSide}));top.visible=false;g.add(top);m.userData.top=top;return m})}
    else if(h.s==='beam'){z.rays=Array.from({length:h.n},(_,i)=>{const m=sheet(2,14,()=>[h.x,h.z],flat(z.L.c,.5,5));g.add(m);return m})}
    else if(h.s==='safe'){z.all=sheet(48,8,(u,v)=>[h.x+sin(u*2*PI)*h.r*v,h.z+cos(u*2*PI)*h.r*v],flat(z.L.c,.3));z.ok=h.at.map(c=>{const m=sheet(32,3,(u,v)=>[c[0]+sin(u*2*PI)*c[2]*v,c[1]+cos(u*2*PI)*c[2]*v],flat('#fff3c0',.5,6));g.add(m);return m});g.add(z.all)}
    list.push(z)}
  // what flies about while a zone hurts
  function fly(z,t,u,dt){const h=z.h,spot=(k=1)=>{const v=Math.sqrt(random());return z.f(random(),v*k)};
    if(h.look==='fire'){for(let i=0;i<3;i++){const q=random(),[x,Z]=z.f(random(),q*min(1,u*3)),y=heightAt(x,Z)+.3+random()*1.6+(1-q)**2*2.4,o=glow(['#ff5a12','#ffb02e','#ff7a1a'][random()*3|0],1.2+q*1.6);o.position.set(x,y,Z);add(o,.45,(k,d)=>{o.position.y+=d*2.4;o.material.opacity=.9*(1-k);o.scale.multiplyScalar(1+d*1.6)})}}
    else if(h.look==='burn'||h.look==='ink'||h.look==='frost'){const n=(h.r||3)*dt*7;if(random()<n){const[x,Z]=spot(.95),o=h.look==='ink'?glow('#6a4fe0',.5):h.look==='frost'?glow('#dff4ff',.4):glow(random()<.5?'#ff5a12':'#ffb02e',.9);o.position.set(x,heightAt(x,Z)+.2,Z);add(o,.6,(k,d)=>{o.position.y+=d*1.9;o.material.opacity=.85*(1-k)})}}
    else if(h.look==='claw'&&!z.did){z.did=1;shake(.45);for(let i=0;i<22;i++){const[x,Z]=z.f(i/21,.55+random()*.4);puff(x,heightAt(x,Z)+.4,Z,1.7,'#cfe6ee');if(i%4===0)stones(x,heightAt(x,Z),Z,2,.22,4)}}
    else if(h.look==='splash'&&!z.did){z.did=1;shake(max(0,.35-hypot(me.x-h.x,me.z-h.z)*.02));for(let i=0;i<14;i++){const[x,Z]=spot(),o=glow(i%3?'#7fd4ff':'#e9fbff',.8),v=5+random()*3;let y=v;o.position.set(x,heightAt(x,Z)+.2,Z);add(o,.8,(k,d)=>{y-=13*d;o.position.y+=y*d;o.material.opacity=1-k})}puff(h.x,heightAt(h.x,h.z)+.4,h.z,2.6,'#dff3fb')}
    else if(h.look==='land'&&!z.did){z.did=1;shake(max(0,.55-hypot(me.x-h.x,me.z-h.z)*.02));stones(h.x,heightAt(h.x,h.z),h.z,12,.25,5);for(let i=0;i<10;i++){const[x,Z]=spot();puff(x,heightAt(x,Z)+.3,Z,1.8)}}
    else if((h.look==='feather'||h.look==='jet')&&u<.4){const n=h.look==='jet';for(let i=0;i<3;i++){const q=min(1,u*3+random()*.15),[x,Z]=z.f(random(),q),o=glow(n?'#6a4fe0':'#ffe27a',n?1.6:1.1);o.position.set(x,heightAt(x,Z)+.5+random()*.8+(1-q)**2*(n?1.4:2.4),Z);add(o,.4,k=>{o.material.opacity=.9*(1-k)})}}
    else if((h.look==='run'||h.look==='slide')&&random()<dt*30){const[x,Z]=z.f(random(),min(1,u/h.D));puff(x,heightAt(x,Z)+.3,Z,1.8,'#8a6a5a')}}
  function draw(z,t,dt){const h=z.h,u=t-h.T,S=h.S||0,k=min(1,max(0,(t-S)/(h.T-S))),on=u>=0;z.g.visible=t>=S;if(t<S)return;
    if(z.f){if(!on){z.fill.visible=true;lay(z.fill,(a,b)=>z.f(a,b*k))}else if(!z.lit){z.lit=1;z.fill.visible=false;z.red.visible=false;for(const e of z.edge)e.material.color.set(z.L.c)}
      const end=max(0,1-max(0,u-h.D)/.35);z.hot.material.opacity=on?(h.D>2?.5+.12*sin(t*7):.6)*end:0;if(on)for(const e of z.edge)e.material.opacity=.8*end;if(on&&u<h.D)fly(z,t,u,dt)}
    else if(h.s==='wall'){const R=h.r,x=-R+max(0,u)*h.v;for(const m of z.sides)m.material.opacity=on?.1:.12+.1*k;z.lane.material.opacity=.3+.12*sin(t*6);
      if(z.books){const vis=z.books.visible=z.pages.visible=on&&u<h.D;if(vis){const k2=min(1,u*3)*min(1,(h.D-u)*3);z.L2.forEach((b,i)=>{const[a,c]=at(h,x+sin(b.t+t*3)*.15,b.o);O.position.set(a,heightAt(a,c)+b.y*k2+.1+sin(b.t+t*6)*.12,c);O.rotation.set(sin(b.t+t*7)*.25,h.a+b.r*.5,sin(b.t+t*4)*.2);O.scale.setScalar(max(.01,k2));O.updateMatrix();z.books.setMatrixAt(i,O.matrix);O.translateX(.07);O.updateMatrix();z.pages.setMatrixAt(i,O.matrix)});z.books.instanceMatrix.needsUpdate=z.pages.instanceMatrix.needsUpdate=true}return}
      for(const m of z.water){m.visible=m.userData.top.visible=on&&u<h.D;if(!m.visible)continue;const{p,q,top}=m.userData,rise=min(1,u*2.5)*min(1,(h.D-u)*2.5),H=2.5*rise,wob=a=>1+.13*sin(a*9+t*5);
        const prof=(a,v)=>{const y=v*H*wob(a);return at(h,x-1.5*(1-v)*(1-v)+v*v*.7,p+(q-p)*a).concat(y)};lay(m,prof);m.geometry.computeVertexNormals();lay(top,(a,v)=>at(h,x+.7-(v-.5)*.75,p+(q-p)*a).concat(H*wob(a)+(v>.5?.06:.04)));
        if(random()<dt*22){const[a,b]=at(h,x+.4,p+(q-p)*random());puff(a,heightAt(a,b)+.4,b,1.3,'#e6f7fd')}}}
    else if(h.s==='beam'){z.rays.forEach((m,i)=>{const a=h.a+h.spin*max(0,u)+i*2*PI/h.n;lay(m,(p,v)=>{const r=1.6+(h.r-1.6)*v,w=(p*2-1)*h.w*(on?1:.25);return[h.x+sin(a)*r+cos(a)*w,h.z+cos(a)*r-sin(a)*w]});m.material.opacity=on?.62+.1*sin(t*9):.3+.3*k})}
    else if(h.s==='safe'){z.all.material.opacity=on?.62:.12+.25*k;const g=h.go||[0,0],v=max(0,u);if(h.go)z.ok.forEach((m,i)=>{const c=h.at[i];lay(m,(p,q)=>[c[0]+g[0]*v+sin(p*2*PI)*c[2]*q,c[1]+g[1]*v+cos(p*2*PI)*c[2]*q])})}}
  return{get n(){return list.length},add(L){for(const h of L)make(h)},clear(){for(const z of list.splice(0))kill(z)},
    step(dt){const T=now();let hit=false,say='',first=1e9;for(let i=list.length;i--;){const z=list[i],t=T-z.t0;if(t>z.h.T+z.h.D+.35){list.splice(i,1);kill(z);continue}draw(z,t,dt);if(hurts(z.h,me.x,me.z,t))hit=true;const left=z.h.T-t;if(left<first&&hurts(z.h,me.x,me.z,t,true)){first=left;say=z.L.say}}return{hit,say}}}}
