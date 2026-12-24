/* How the seven land bosses get home after a blow, each in a way of his own instead of turning round and running (Albert, Dec 24, 2026).
   realm-arenafx.js (fxRunIn) asks for it by the boss's name through RlFig3d.wayHome. Each way takes about two seconds, moves him with
   put() and squash() and ends with home(). When he falls on the way, live-fx.js sets him down at home by itself. */
import {T,V,rnd,canvasTex,EO,clamp,sstep} from '../live-fx.js';
import captains,{GPUD,MPUD} from './captains.js';
import {makePool} from '../levi-water.js';
export const SKILLS=[],GLOW=0xffe0a0;
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a),flat=q=>q.at(0).setY(0);

/* ---------- Thornback's wood ---------- */
const BARK=canvasTex(128,(x,n)=>{x.fillStyle='#4f3324';x.fillRect(0,0,n,n);for(let i=0;i<30;i++){const u=Math.random()*n;x.strokeStyle=i%3?'rgba(34,20,14,.55)':'rgba(120,82,58,.5)';x.lineWidth=2+Math.random()*4;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+rnd(18),n*.3,u+rnd(18),n*.6,u,n);x.stroke()}});BARK.wrapS=BARK.wrapT=T.RepeatWrapping;
const MROOT=new T.MeshStandardMaterial({map:BARK,roughness:.85}),
  MLEAF=new T.MeshStandardMaterial({color:'#6fa832',roughness:.8,side:T.DoubleSide}),GLEAF=(()=>{const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.34,-.05,0,.5);s.quadraticCurveTo(-.34,-.05,0,-.5);const g=new T.ShapeGeometry(s,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.6*p.getX(i)**2+.12*p.getY(i)**2);g.computeVertexNormals();return g})();

/* ---------- the Colossus's lava ---------- */
const LAVA=canvasTex(128,(x,n)=>{x.fillStyle='#e2480f';x.fillRect(0,0,n,n);x.filter='blur(5px)';x.lineCap='round';for(let i=0;i<16;i++){const u=Math.random()*n;x.strokeStyle=['#ff9a24','#ffd65a','#c2320c'][i%3];x.lineWidth=5+Math.random()*9;for(const d of[-n,0,n]){x.beginPath();x.moveTo(u+d,-9);x.bezierCurveTo(u+d+20,n*.3,u+d-20,n*.7,u+d,n+9);x.stroke()}}x.filter='blur(1px)';for(let i=0;i<13;i++){const u=Math.random()*n,v=Math.random()*n,z=4+Math.random()*7;x.fillStyle=i%3?'#33130f':'#54201a';for(const d of[-n,0,n])for(const e of[-n,0,n]){x.beginPath();for(let j=0;j<6;j++){const b=j/6*TAU+i;x.lineTo(u+d+Math.cos(b)*z*.7,v+e+Math.sin(b)*z*1.3)}x.closePath();x.fill()}}});LAVA.wrapS=LAVA.wrapT=T.RepeatWrapping;
// the Leviathan's water, in the colors of his pool
const WAVE=canvasTex(128,(x,n)=>{x.fillStyle='#0f6d94';x.fillRect(0,0,n,n);x.lineCap='round';for(let i=0;i<15;i++){const u=Math.random()*n;x.strokeStyle=['#0a4a6b','#2ba3c4','#d9f6fb'][i%3];x.lineWidth=i%3===2?3:7+Math.random()*7;for(const d of[-n,0,n]){x.beginPath();x.moveTo(u+d,-9);x.bezierCurveTo(u+d+16,n*.3,u+d-16,n*.7,u+d,n+9);x.stroke()}}});WAVE.wrapS=WAVE.wrapT=T.RepeatWrapping;
const MWAVE=new T.MeshStandardMaterial({map:WAVE,roughness:.35,emissive:'#ffffff',emissiveMap:WAVE,emissiveIntensity:.28});
const MLAVA=new T.MeshStandardMaterial({map:LAVA,roughness:.7,emissive:'#ffffff',emissiveMap:LAVA,emissiveIntensity:.6});

export default E=>{const{MATES,add,later,HOME,HOMEZ,put,here,squash,shake,heat,clip,seek}=E,I=MATES[0],K=captains(E),h=V(HOME,0,HOMEZ);
  // moves him: f(seconds) until it says that he is there
  const go=(f,fade)=>add(new T.Object3D(),q=>{if(f(q.t))return true;squash();E.heat();E.home(fade);return false});
  /* a root that swims along pts: only the part from a to b of it is there, thin at both ends. R: how thick, tip: how much thinner toward its end */
  function root(pts,R,tip=.3,mat=MROOT){const c=new T.CatmullRomCurve3(pts,false,'centripetal'),M=8,N=44,n=(N+1)*(M+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],g=new T.BufferGeometry(),len=c.getLength(),S=160,C=c.getSpacedPoints(S),F=c.computeFrenetFrames(S);
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const v=i*(M+1)+j;uv[v*2]=j/M;if(i<N&&j<M)ix.push(v,v+1,v+M+1,v+1,v+M+2,v+M+1)}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));g.setIndex(ix);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    const P=V(),nn=V(),b=V();
    const at=u=>{const e=clamp(u,0,1)*S,i=Math.min(S-1,e|0),k=e-i;P.lerpVectors(C[i],C[i+1],k);nn.lerpVectors(F.normals[i],F.normals[i+1],k);b.lerpVectors(F.binormals[i],F.binormals[i+1],k);return P},thick=(u,a,z)=>R*Math.sqrt(clamp((z-u)*len/.35,0,1)*clamp((u-a)*len/.5,0,1))*(1-tip*u)*(.92+.1*Math.sin(u*len*7));
    return{m,g,set(a,z){for(let i=0;i<=N;i++){const u=a+(z-a)*i/N,r=thick(u,a,z);at(u);for(let j=0;j<=M;j++){const w=j/M*TAU,x=(i*(M+1)+j),s=Math.sin(w)*r,q=Math.cos(w)*r;pos[x*3]=P.x+nn.x*q+b.x*s;pos[x*3+1]=P.y+nn.y*q+b.y*s;pos[x*3+2]=P.z+nn.z*q+b.z*s;uv[x*2+1]=u*len*1.6}}
      g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()}}}
  function leaves(p,n,y){for(let i=0;i<n;i++){const m=new T.Mesh(GLEAF,MLEAF),a=Math.random()*TAU,s=rr(.09,.15),v=V(Math.cos(a)*rr(.5,1.3),rr(1.2,2.4),Math.sin(a)*rr(.5,1.3)),w=V(rnd(9),rnd(9),rnd(9)),f0=rnd(6),life=rr(1,1.5);m.castShadow=true;m.position.copy(p).add(V(Math.cos(a)*.25,rr(.2,y),Math.sin(a)*.25));
    add(m,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=2.2*dt;m.position.addScaledVector(v,dt);m.position.x+=Math.sin(f.t*5+f0)*.35*dt;if(m.position.y<.03){m.position.y=.03;v.set(0,0,0);w.set(0,0,0)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*clamp((life-f.t)*4,.001,1));return f.t<life})}}
  /* a ring of roots round p like the fingers of a hand. close: they bend in over him and go down with him (down(t): how far), else they fold open and sink back */
  function hand(p,W,H,n,t0,up,life,close,down){for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+rnd(.2),c=Math.cos(a),s=Math.sin(a),k=rr(.85,1.1)*(i%2?1:.78),lean=rnd(.5),
      L=(close?[[1.25,-.25],[1.5,.18],[1.42,.5],[1.02,.78],[.5,.84],[.12,.66]]:[[.55,-.25],[.8,.2],[1.05,.45],[1.5,.52],[1.95,.36],[2.2,.02]]).map(([r,y],j)=>{const b=a+lean*j/5;const w=j&&j<5?rnd(.16):0,v=j&&j<5?rnd(.2):0;return V(p.x+Math.cos(b+v)*W*(r+w),y*H*k,p.z+Math.sin(b+v)*W*(r+w))}),
      r=root(L,rr(.085,.115),.72),d=i%3*.04;
      add(r.m,f=>{const t=f.t-t0-d,u=EO(clamp(t/up,0,1)),o=clamp((t-life)/.34,0,1);r.m.visible=t>0;if(t>0)r.set(-.6,Math.max(.03,u*(1-o*o)));if(down)r.m.position.y=-down(f.t);if(o>=1||down&&r.m.position.y<-H){r.g.dispose();return false}return true})}}
  // a pool of lava round p: it spreads to r by t1, lies there and shrinks away from t2 on
  function lavaPool(p,r,t0,t1,t2,end){const m=new T.Mesh(GPUD,MPUD.slag),y0=rnd(6);m.receiveShadow=true;m.position.copy(p).setY(.03);add(m,f=>{const u=EO(clamp((f.t-t0)/(t1-t0),0,1)),o=sstep(f.t,t2,end),s=Math.max(.001,r*u*(1-o));m.visible=f.t>t0;m.scale.set(s,.12*(1-.8*o)*Math.max(.05,u),s);m.rotation.y=y0+.12*f.t;return f.t<end})}
  return{
    /* The Leviathan: he rears up, slides down into his pool, shoots home under a wave and bursts out of the water there */
    pool(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),k=E.size(),SINK=.98,OUT=1.42,END=2.32,wet=(q,a,z,n,r)=>{const s=E.spot(q.x+Math.cos(a)*.22*k,q.z-Math.sin(a)*.22*k);levSplash(s,z,s.m,n);fx3('ring',s,r*s.m,{life:1,floor:true})};
      put(p.x,p.z,o.a);clip('rise',.38);seek(1.18);later(.1,()=>wet(p,o.a,.6,6,1.1));later(.72,()=>{wet(p,o.a,1.25,14,1.4);shake(.05)});
      // the pool he leaves behind closes after him
      const g=new T.Group(),P=makePool(g,1.12);g.position.copy(p);g.rotation.y=o.a;g.scale.setScalar(k);later(SINK,()=>add(g,(f,dt)=>{P.step(dt,f.t<.22?'under':'',0);return f.t<1.3}));
      // the wave over him, and the water it throws up on the way
      const n=Math.max(4,Math.round(len*2)),L=[];for(let i=0;i<=n;i++){const u=i/n;L.push(p.clone().addScaledVector(d,u).addScaledVector(side,.2*Math.sin(u*len*2.2)*Math.sin(Math.PI*u)).setY(-.02))}
      for(const q of[0,1,-1]){const A=q?L.map(v=>v.clone().addScaledVector(side,q*.3)):L,r=root(A,q?.16:.36,.1,MWAVE),t0=SINK-.12+(q?.07:0),T1=OUT-t0+.02;r.m.scale.y=q?.4:.75;add(r.m,f=>{const t=(f.t-t0)/T1;r.m.visible=t>0;if(t>0)r.set(Math.min(.98,sstep(t,.3,1.45)),Math.max(.03,sstep(t,0,1)));if(t>1.45){r.g.dispose();return false}return true});r.m.renderOrder=5}   // over the pools
      for(let i=1;i<4;i++)later(SINK+i*.1,()=>{const q=p.clone().addScaledVector(d,i/4),s=E.spot(q.x,q.z);levSplash(s,.55,s.m,5)});
      later(OUT+.08,()=>{wet(h,0,1.9,20,1.6);shake(.1)});
      let moved=false,up=false;go(t=>{if(t<SINK){seek(1.18-.9*sstep(t,.36,SINK+.04)+.05*sstep(t,0,.36));if(t>SINK-.12)E.show(false)}else{if(!moved){moved=true;put(HOME,HOMEZ,0)}
          if(!up&&t>OUT-.3){up=true;E.show(true);E.pool(0)}
          seek(.28+Math.max(0,t-OUT+.02)*1.22)}
        return t<END},.5)},
    /* The Pyre Colossus: he glows, melts into a pool, runs home over the floor as a stream of lava and rises out of it again, still hot */
    lava(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),H=I.h,W=.36+I.w,MELT=.82,OUT=1.2,UP=.62,END=2.3,hot=k=>heat(.98,.3+.12*k,.04,2.1*k*k);
      put(p.x,p.z,o.a);lavaPool(p,W*1.75,.05,.7,1.15,1.75);for(let i=0;i<9;i++)later(.2+i*.055,()=>{const a=Math.random()*TAU,m=K.drop('slag',rr(.05,.09)),x=p.x+Math.cos(a)*W*rr(.7,1),z=p.z+Math.sin(a)*W*rr(.7,1),y=H*rr(.35,.75)*(1-i/10);add(m,f=>{m.position.set(x,y-4.5*f.t*f.t,z);return m.position.y>.02})});
      // the streams, one broad and two thin ones
      const n=Math.max(4,Math.round(len*2));for(let q=0;q<3;q++){const L=[];for(let i=0;i<=n;i++){const u=i/n,e=Math.sin(Math.PI*u);L.push(p.clone().addScaledVector(d,u).addScaledVector(side,[0,-.26,.26][q]*e+.14*Math.sin(u*len*2.6+q*2)*e).setY(0))}
        const r=root(L,[.4,.2,.23][q],.1,MLAVA),t0=.56+q*.06,T1=OUT-t0+.04;r.m.scale.y=.42;add(r.m,f=>{const t=(f.t-t0)/T1;r.m.visible=t>0;if(t>0){const z=sstep(t,0,1),a=sstep(t,.62,1.85);r.set(Math.min(a,.98),Math.max(.03,z))}if(t>1.85){r.g.dispose();return false}return true})}
      for(let i=1;i<5;i++)later(.6+i*.11,()=>K.rocks(p.clone().addScaledVector(d,i/5),2,'#33130f',1.1,.045));
      lavaPool(h,W*1.95,OUT-.2,OUT+.2,1.75,2.5);later(OUT-.04,()=>{K.pour(h,'slag',W*1.7,H*.5,12);K.rocks(h,7,'#54423c',2);shake(.05)});later(MELT-.1,()=>K.bits(p.clone().setY(.1),6,()=>K.drop('slag',rr(.04,.07)),1.3));
      let moved=false;go(t=>{if(t<MELT){const c=sstep(t,0,.22),s=clamp((t-.16)/(MELT-.16),0,1),e=s*s*(1.5-.5*s),wob=.03*Math.sin(t*24)*c*(1-e),w=1+.05*c+.42*e;hot(sstep(t,0,.5));squash(w-wob,Math.max(.06,1-.05*c-.93*e+wob),w-wob,-.1*H*e*e)}
        else if(t<OUT){hot(1);squash(1.1,.06,1.1,-H*.3)}
        else{const k=clamp((t-OUT)/UP,0,1),e=EO(k),z=Math.max(0,t-OUT-.34),b=Math.exp(-5.4*z)*Math.sin(z*14)*.07*sstep(z,0,.12),w=1.32-.32*e-.12*Math.sin(Math.PI*k)-b*.6;hot(1-sstep(t,OUT+.3,END));squash(w,Math.max(.06,.06+.94*e+.14*Math.sin(Math.PI*k)*k+b),w,-H*.3*(1-e)**2)}
        if(t>=MELT&&!moved){moved=true;put(HOME,HOMEZ,0)}return t<END})},
    /* Thornback: his own roots pull him into the ground, swim home through the soil and he grows up again out of them */
    roots(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),H=I.h,W=.34+I.w,SOIL='#86704c',DUST='#a88f66',IN=.8,SWIM=.6,OUT=1.16,UP=.6,END=2.1,sink=t=>{const s=clamp((t-.3)/(IN-.3),0,1);return H*1.12*s*s*(1.35-.35*s)};
      put(p.x,p.z,o.a);hand(p,W,H,8,0,.3,9,true,sink);K.rocks(p,7,SOIL,1.5);K.dust(p,8,DUST,.4,.7);later(.45,()=>{K.rocks(p,9,SOIL,1.8);K.dust(p,9,DUST,.45,.9);shake(.05)});
      // three roots weave over and under the ground on the way
      const n=Math.max(2,Math.round(len/1.4));for(let q=0;q<3;q++){const L=[],f=q*2.1,z=[0,-1,1][q],y=[.4,.27,.32][q];for(let i=0;i<=n*2;i++){const u=i/(n*2),v=clamp(u+(i%2?0:rnd(.03)),0,1);L.push(p.clone().addScaledVector(d,v).addScaledVector(side,z*.36*Math.sin(Math.PI*u)**.5+.16*Math.sin(u*len*2.4+f)).setY(i%2?y*rr(.85,1.1):-.24))}
        const r=root(L,[.135,.1,.11][q]),t0=SWIM+q*.05,T1=OUT-SWIM;let last=0;add(r.m,g=>{const t=(g.t-t0)/T1;r.m.visible=t>0;const e=sstep(t,0,1.05),z=1.02*e,a=1.02*sstep(t,.42,1.5);if(t>0){r.set(Math.min(a,z-.02),Math.max(.02,z));const c=Math.floor(clamp(z,0,1)*n*2);if(c>last&&q===0){last=c;const s=p.clone().addScaledVector(d,Math.min(.95,c/n/2));K.rocks(s,3,SOIL,1.3,.05);K.dust(s,2,DUST,.32,.35)}}if(t>1.5){r.g.dispose();return false}return true})}
      later(OUT-.16,()=>{hand(h,W,H*.9,9,0,.34,.62,false);K.rocks(h,10,SOIL,2);K.dust(h,10,DUST,.48,1);shake(.05)});later(OUT+.3,()=>leaves(h,14,H*.95));
      let moved=false;go(t=>{if(t<IN){const c=sstep(t,0,.3)*(1-sstep(t,.3,.6)),s=clamp((t-.3)/(IN-.3),0,1),w=1+.05*c-.2*s*s;squash(w,1-.08*c+.1*s,w,-sink(t))}
        else if(t<OUT)squash(.7,1,.7,-H*1.4);
        else{const k=clamp((t-OUT)/UP,0,1),e=EO(k),z=Math.max(0,t-OUT-.3),b=Math.exp(-5.2*z)*Math.sin(z*13)*.075*sstep(z,0,.12),w=(.72+.28*e)*(1-b*.7);squash(w,1+.24*(1-k)*k+b,w,-H*1.12*(1-e))}
        if(t>=IN&&!moved){moved=true;put(HOME,HOMEZ,0)}return t<END})}
  }};
