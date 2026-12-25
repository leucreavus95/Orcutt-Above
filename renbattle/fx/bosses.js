/* How the seven land bosses get home after a blow, each in a way of his own instead of turning round and running (Albert, Dec 24, 2026).
   realm-arenafx.js (fxRunIn) asks for it by the boss's name through RlFig3d.wayHome. Each way takes about two seconds, moves him with
   put() and squash() and ends with home(). When he falls on the way, live-fx.js sets him down at home by itself. */
import {T,V,rnd,canvasTex,onFloor,EO,clamp,sstep} from '../live-fx.js';
import captains from './captains.js';
import {ribbon} from './ribbon.js';
export const SKILLS=[],GLOW=0xffe0a0;
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a),flat=q=>q.at(0).setY(0);

/* ---------- Thornback's wood ---------- */
const BARK=canvasTex(128,(x,n)=>{x.fillStyle='#4f3324';x.fillRect(0,0,n,n);for(let i=0;i<30;i++){const u=Math.random()*n;x.strokeStyle=i%3?'rgba(34,20,14,.55)':'rgba(120,82,58,.5)';x.lineWidth=2+Math.random()*4;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+rnd(18),n*.3,u+rnd(18),n*.6,u,n);x.stroke()}});BARK.wrapS=BARK.wrapT=T.RepeatWrapping;
const MROOT=new T.MeshStandardMaterial({map:BARK,roughness:.85}),
  MLEAF=new T.MeshStandardMaterial({color:'#6fa832',roughness:.8,side:T.DoubleSide}),GLEAF=(()=>{const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.34,-.05,0,.5);s.quadraticCurveTo(-.34,-.05,0,-.5);const g=new T.ShapeGeometry(s,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.6*p.getX(i)**2+.12*p.getY(i)**2);g.computeVertexNormals();return g})();

/* ---------- the Colossus's lava ---------- */
// one flat sheet over the floor on which both pools and the stream between them are drawn as one shape, so they flow into each other.
// lvA, lvB: the pools (x, z, radius); lvF: where the stream runs (start x, z, direction x, z); lvS: its length, the part of it that is there (from, to), its width
const LV={lvA:{value:new T.Vector3()},lvB:{value:new T.Vector3()},lvF:{value:new T.Vector4()},lvS:{value:new T.Vector4()},lvT:{value:0},lvC:{value:['#2c100d','#b3260a','#f4600f','#ffa321','#ffdf62'].map(c=>new T.Color(c))}},MLAVA=onFloor(new T.MeshBasicMaterial({color:'#ffffff'}));
MLAVA.onBeforeCompile=s=>{Object.assign(s.uniforms,LV);s.vertexShader='varying vec2 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.xz;');
  s.fragmentShader=`varying vec2 vL;uniform vec3 lvA,lvB,lvC[5];uniform vec4 lvF,lvS;uniform float lvT;
vec2 lvH(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float lvM(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float lvP(vec2 q,vec3 c){vec2 d=q-c.xy;float a=atan(d.y,d.x);return length(d)-c.z*(1.+.07*sin(a*3.+c.x*5.)+.05*sin(a*5.+1.7+c.y*3.)+.03*sin(a*8.+.4));}
// the stream: how far from its middle line, which swings to and fro
float lvR(vec2 l,float f,float sw,float w){float u=clamp(l.x,lvS.y*lvS.x,max(lvS.y,lvS.z)*lvS.x),k=u/lvS.x,e=sin(3.1416*k);return length(vec2(l.x-u,l.y-(sw*sin(u*2.3+f)*e+f*.13*e)))-w*(.86+.2*sin(u*5.+f*2.))*smoothstep(0.,.12,lvS.z-lvS.y);}
`+s.fragmentShader.replace('#include <map_fragment>',`vec2 l=vL-lvF.xy;l=vec2(dot(l,lvF.zw),dot(l,vec2(-lvF.w,lvF.z)));
 float a=lvP(vL,lvA),b=lvP(vL,lvB),r=lvR(l,0.,.17,lvS.w),r2=lvR(l,2.4,.1,lvS.w*.38),d=lvM(a,b,.2);if(lvS.z>lvS.y)d=lvM(d,min(r,r2),.28);
 float aa=fwidth(d);if(d>aa)discard;float z=-d;
 // plates of crust swim on it, with the stream
 vec2 q=l*vec2(2.7,3.6);q.x-=lvT*3.4*(1.-smoothstep(-.2,.25,-min(a,b)));vec2 c=floor(q);float m=9.,n=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=c+vec2(i,j),h=lvH(g);float t=length(g+.15+.7*h-q);if(t<m){n=m;m=t;id=h.x;}else n=min(n,t);}
 float w1=sin(l.x*3.1-lvT*3.+2.2*sin(l.y*2.6+lvT*1.3)),w2=sin(l.y*4.7+1.9*sin(l.x*3.3-lvT*2.));float glow=min(z*2.1,.86)+.2*w1*w2+.08*sin(l.x*6.-lvT*7.+l.y*3.);vec3 col=mix(lvC[1],lvC[2],smoothstep(.06,.3,glow));col=mix(col,lvC[3],smoothstep(.3,.62,glow));col=mix(col,lvC[4],smoothstep(.62,1.05,glow));
 float s=smoothstep(.07,.11,n-m)*step(.62+.3*smoothstep(.5,1.,glow),id);col=mix(col,lvC[0],s*.92);
 col=mix(lvC[0],col,smoothstep(.035,.06,z));diffuseColor=vec4(col,smoothstep(aa,-aa*.2,d));`)};

// the shell of rock that closes round him: 13 plates of one ball, each with its edge, and the glow between them
const SHELL=(()=>{const P=[],N=13;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996+.3*Math.sin(i*5),q=Math.sqrt(1-y*y);P.push(V(Math.cos(a)*q,y,Math.sin(a)*q))}
  const g=new T.IcosahedronGeometry(1,6),p=g.attributes.position,F=P.map(()=>[]),two=m=>{let a=0,b=0,x=-2,y=-2;P.forEach((c,k)=>{const e=c.dot(m);if(e>x){y=x;b=a;x=e;a=k}else if(e>y){y=e;b=k}});return[a,b,x-y]},
    // a corner close to a border moves onto it, so the cracks between the plates run clean
    snap=q=>{for(let n=0;n<2;n++){const[a,b,e]=two(q);if(e<.1){const w=P[a].clone().sub(P[b]);q.addScaledVector(w,-e/w.lengthSq()).normalize()}}return q},lump=q=>1+.045*Math.sin(q.x*7+1)*Math.sin(q.y*6)+.035*Math.sin(q.z*9+q.x*4);
  for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(k=>snap(V(p.getX(i+k),p.getY(i+k),p.getZ(i+k)))),m=t[0].clone().add(t[1]).add(t[2]).divideScalar(3);F[two(m)[0]].push(t)}
  return F.map((L,k)=>{const c=P[k],pos=[],E=new Map(),key=q=>[q.x,q.y,q.z].map(n=>Math.round(n*500)).join(),out=q=>q.clone().lerp(c.clone().multiplyScalar(q.dot(c)),.09).multiplyScalar(lump(q)),put=(...a)=>a.forEach(q=>pos.push(q.x-c.x,q.y-c.y,q.z-c.z));
    for(const t of L){put(...t.map(out));for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],z=key(b)+'|'+key(a);if(E.has(z))E.delete(z);else E.set(key(a)+'|'+key(b),[a,b])}}
    for(const[a,b]of E.values()){const A=out(a),B=out(b),a2=A.clone().multiplyScalar(.8),b2=B.clone().multiplyScalar(.8);put(A,a2,B,B,a2,b2)}
    const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(pos,3));h.computeVertexNormals();return{c,g:h}})})(),
  MSHELL=['#8f2519','#6d1a13','#a83420'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true,side:T.DoubleSide,emissive:'#7a1604',emissiveIntensity:.25})),MCORE=new T.MeshBasicMaterial({color:'#ff8a1c'}),GCORE=new T.IcosahedronGeometry(.9,3);

/* ---------- the Leviathan's wet trail: a flat band over the floor, foam along both edges ---------- */
const TRAIL=canvasTex(128,(x,n)=>{x.clearRect(0,0,n,n);const wave=(a,y)=>a+3*Math.sin(y/n*TAU*2)+2*Math.sin(y/n*TAU*5+1);for(const[a,c]of[[6,'#f2fcff'],[16,'#7fd4e6'],[24,'#2b9fc2'],[40,'#1a7fa6']]){x.fillStyle=c;x.beginPath();for(let y=0;y<=n;y+=2)x.lineTo(wave(a,y),y);for(let y=n;y>=0;y-=2)x.lineTo(n-wave(a,y+40),y);x.fill()}x.lineCap='round';x.strokeStyle='rgba(180,236,246,.8)';x.lineWidth=3;for(const[u,v,l]of[[50,10,22],[74,48,26],[58,88,20]]){x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+7,v+l/2,u,v+l);x.stroke()}});TRAIL.wrapT=T.RepeatWrapping;
const MWET=onFloor(new T.MeshBasicMaterial({map:TRAIL,side:T.DoubleSide}));

/* ---------- gold dust, ink, ice and paper ---------- */
const MGOLD=new T.MeshStandardMaterial({color:'#f0b838',roughness:.35,metalness:.25,emissive:'#c07a10',emissiveIntensity:.75,flatShading:true}),GFLAKE=new T.OctahedronGeometry(1,0).scale(1,.34,.72);
const vc=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3),q=new T.Color();for(let i=0;i<p.count;i++){f(q,p.getX(i),p.getY(i),p.getZ(i));a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const MINK=new T.MeshStandardMaterial({color:'#2a1650',roughness:.4}),MLINE=onFloor(new T.MeshBasicMaterial({color:'#24114a'})),MCRUMB=new T.MeshStandardMaterial({color:'#f58fb8',roughness:.9}),GCRUMB=new T.CapsuleGeometry(.5,1.1,3,7);
// the Wraith's own feather as a pen, drawn on a bent card: its nib at 0, one high
const FEATHER=(()=>{const W=384,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),mid=y=>W*.5+26*Math.sin((1-y/H)*2.2),top=30,bot=690,wide=(y,s)=>{const k=clamp((y-top)/(bot-top),0,1);return(s<0?128:92)*Math.sin(Math.PI*k**.72)**.62*(1-.12*k)};
  // each side is made of barbs that leave the shaft upwards; where some are missing the vane is torn
  const torn=[[-1,.34,.03],[-1,.66,.025],[1,.5,.035],[1,.8,.03]];x.lineCap='round';
  for(const pass of[0,1])for(const s of[-1,1])for(let y=bot;y>top;y-=pass?11:3){const k=(y-top)/(bot-top),gap=torn.some(([q,a,b])=>q===s&&Math.abs(k-a)<b*.55),w=wide(y,s)*(gap?.3:1)*(pass?.97:1),m=mid(y),ty=y-w*.62;x.strokeStyle=pass?(y/11|0)%3?'rgba(34,12,74,.5)':'rgba(190,150,255,.6)':['#4a2196','#5b2cb0','#6d3cc8'][Math.min(2,(1-k)*3|0)];x.lineWidth=pass?2.2:7;x.beginPath();x.moveTo(m,y);x.quadraticCurveTo(m+s*w*.62,y-w*.12,m+s*w,ty);x.stroke()}
  // down at the foot of the vane, the bare quill, its cut nib and the ink in it
  for(let i=0;i<16;i++){const s=i%2?1:-1,y=bot+8+i*3;x.strokeStyle=i%3?'#b79cf0':'#8a63d8';x.lineWidth=4;x.beginPath();x.moveTo(mid(y),y);x.quadraticCurveTo(mid(y)+s*24,y+2,mid(y)+s*(44-i*1.4),y-20+rnd(8));x.stroke()}
  const shaft=(w,c)=>{x.fillStyle=c;x.beginPath();for(let y=top;y<=960;y+=10)x.lineTo(mid(y)-w*(.25+.75*(y-top)/930),y);x.lineTo(mid(1000)+3,1018);for(let y=960;y>=top;y-=10)x.lineTo(mid(y)+w*(.25+.75*(y-top)/930),y);x.fill()};shaft(20,'#3a2468');shaft(14,'#f0e3c4');x.fillStyle='#1c1030';x.beginPath();x.moveTo(mid(925)-13,925);x.lineTo(mid(925)+13,905);x.lineTo(mid(1000)+3,1019);x.fill();
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})(),MQUILL=new T.MeshStandardMaterial({map:FEATHER,alphaTest:.4,roughness:.75,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:FEATHER,emissiveIntensity:.16}),
  GQUILL=(()=>{const g=new T.PlaneGeometry(.375,1,6,14).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),y=p.getY(i);p.setXYZ(i,u+.13*y*y,y,.9*u*u*(y>.3?1:0)+.1*y*y)}g.computeVertexNormals();return g})();
const ICE=canvasTex(128,(x,n)=>{x.fillStyle='#9fdcf4';x.fillRect(0,0,n,n);for(let i=0;i<22;i++){const u=Math.random()*n,v=Math.random()*n;x.fillStyle=['rgba(226,247,255,.75)','rgba(104,186,226,.6)'][i%2];for(const d of[-n,0,n])for(const e of[-n,0,n]){x.beginPath();x.moveTo(u+d,v+e);x.lineTo(u+d+16,v+e+8+i);x.lineTo(u+d-10,v+e+20);x.closePath();x.fill()}}});ICE.wrapS=ICE.wrapT=T.RepeatWrapping;
const MICE=new T.MeshStandardMaterial({map:ICE,roughness:.18,emissive:'#8fd4f2',emissiveIntensity:.18}),MSHARD=new T.MeshStandardMaterial({vertexColors:true,roughness:.25,flatShading:true,emissive:'#5fb4e0',emissiveIntensity:.15}),GSHARD=vc((()=>{const g=new T.ConeGeometry(.24,1,6,3).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=y>.98?0:y>.5?1.35:1;p.setXYZ(i,p.getX(i)*k*(1+.18*Math.sin(a*2+1))+.1*y*y,y,p.getZ(i)*k*(1+.18*Math.cos(a*3)))}return g})(),(q,x,y)=>q.set('#4fa8d8').lerp(new T.Color('#effbff'),clamp(y*1.25,0,1)));
const MPAGE=new T.MeshStandardMaterial({color:'#f3e6c4',roughness:.9,side:T.DoubleSide,emissive:'#b89a62',emissiveIntensity:.2}),GPAGE=(()=>{const g=new T.PlaneGeometry(.75,1,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.5*p.getX(i)**2);g.computeVertexNormals();return g})();

export default E=>{const{MATES,add,later,HOME,HOMEZ,put,here,squash,shake,heat,clip,seek}=E,I=MATES[0],K=captains(E),h=V(HOME,0,HOMEZ);
  // moves him: f(seconds) until it says that he is there
  const go=(f,fade)=>add(new T.Object3D(),q=>{if(E.dead()){E.show(true);put()}else if(f(q.t))return true;squash();I.lift();heat();E.cut();E.home(fade);return false});
  // on his way straight home from p by d: how high he must be over the students' own things that stand there, after a part k of the way. W: how wide he is
  function over(p,d,W){const len=d.length(),L=[];for(const t of E.around()){if(t.pal)continue;const K=[];for(let i=0;i<=60;i++){const q=p.clone().addScaledVector(d,i/60);if(Math.hypot(q.x-t.x,q.z-t.z)<t.r*.75+W)K.push(i/60)}if(K.length)L.push([Math.max(0,K[0]-.05),Math.min(1,K[K.length-1]+.05),t.h+.12])}
    return k=>L.reduce((m,[a,z,h])=>k<=a||k>=z?m:Math.max(m,h*Math.min(1,5*(k-a)*(z-k)/(z-a)**2)),0)}
  /* a root that swims along pts: only the part from a to b of it is there, thin at both ends. R: how thick, tip: how much thinner toward its end */
  function root(pts,R,tip=.3,mat=MROOT,both=0){const c=new T.CatmullRomCurve3(pts,false,'centripetal'),M=8,N=44,n=(N+1)*(M+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],g=new T.BufferGeometry(),len=c.getLength(),S=160,C=c.getSpacedPoints(S),F=c.computeFrenetFrames(S);
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const v=i*(M+1)+j;uv[v*2]=j/M;if(i<N&&j<M)ix.push(v,v+1,v+M+1,v+1,v+M+2,v+M+1)}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));g.setIndex(ix);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    const P=V(),nn=V(),b=V();
    const at=u=>{const e=clamp(u,0,1)*S,i=Math.min(S-1,e|0),k=e-i;P.lerpVectors(C[i],C[i+1],k);nn.lerpVectors(F.normals[i],F.normals[i+1],k);b.lerpVectors(F.binormals[i],F.binormals[i+1],k);return P},thick=(u,a,z)=>R*Math.sqrt(clamp((z-u)*len/.35,0,1)*clamp((u-a)*len/.5,0,1))*(1-tip*u)*(both?.22+.78*Math.sin(Math.PI*clamp(u,.02,.98))**.7:1)*(.92+.1*Math.sin(u*len*7));
    return{m,g,set(a,z){for(let i=0;i<=N;i++){const u=a+(z-a)*i/N,r=thick(u,a,z);at(u);for(let j=0;j<=M;j++){const w=j/M*TAU,x=(i*(M+1)+j),s=Math.sin(w)*r,q=Math.cos(w)*r;pos[x*3]=P.x+nn.x*q+b.x*s;pos[x*3+1]=P.y+nn.y*q+b.y*s;pos[x*3+2]=P.z+nn.z*q+b.z*s;uv[x*2+1]=u*len*1.6}}
      g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()}}}
  function leaves(p,n,y,geo=GLEAF,mat=MLEAF,big=1){for(let i=0;i<n;i++){const m=new T.Mesh(geo,mat),a=Math.random()*TAU,s=big*rr(.09,.15),v=V(Math.cos(a)*rr(.5,1.3),rr(1.2,2.4),Math.sin(a)*rr(.5,1.3)),w=V(rnd(9),rnd(9),rnd(9)),f0=rnd(6),life=rr(1,1.5);m.castShadow=true;m.position.copy(p).add(V(Math.cos(a)*.25,rr(.2,y),Math.sin(a)*.25));
    add(m,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=2.2*dt;m.position.addScaledVector(v,dt);m.position.x+=Math.sin(f.t*5+f0)*.35*dt;if(m.position.y<.03){m.position.y=.03;v.set(0,0,0);w.set(0,0,0)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*clamp((life-f.t)*4,.001,1));return f.t<life})}}
  /* a ring of roots round p like the fingers of a hand. close: they bend in over him and go down with him (down(t): how far), else they fold open and sink back */
  function hand(p,W,H,n,t0,up,life,close,down){for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+rnd(.2),c=Math.cos(a),s=Math.sin(a),k=rr(.85,1.1)*(i%2?1:.78),lean=rnd(.5),
      L=(close?[[1.25,-.25],[1.5,.18],[1.42,.5],[1.02,.78],[.5,.84],[.12,.66]]:[[.55,-.25],[.8,.2],[1.05,.45],[1.5,.52],[1.95,.36],[2.2,.02]]).map(([r,y],j)=>{const b=a+lean*j/5;const w=j&&j<5?rnd(.16):0,v=j&&j<5?rnd(.2):0;return V(p.x+Math.cos(b+v)*W*(r+w),y*H*k,p.z+Math.sin(b+v)*W*(r+w))}),
      r=root(L,rr(.085,.115),.72),d=i%3*.04;
      add(r.m,f=>{const t=f.t-t0-d,u=EO(clamp(t/up,0,1)),o=clamp((t-life)/.34,0,1);r.m.visible=t>0;if(t>0)r.set(-.6,Math.max(.03,u*(1-o*o)));if(down)r.m.position.y=-down(f.t);if(o>=1||down&&r.m.position.y<-H){r.g.dispose();return false}return true})}}
  // where the others stand close (an upright phone) his long tail has no room for a turn: there the tide takes him home, coiled up as he stands, straight through the gap
  function ebb(o,p,d,s0){const f=d.clone().normalize(),UP=.2,OFF=1.4,END=1.75,way=t=>{const k=clamp((t-UP*.5)/(OFF-UP*.5),0,1);return k*k*(3-2*k)*.75+k*.25},on=k=>p.clone().addScaledVector(d,k).addScaledVector(s0,.05*Math.sin(k*TAU)),
      r=ribbon([p.clone().addScaledVector(f,-.45),on(.25),on(.5),on(.75),h.clone().addScaledVector(f,.35)],.62,MWET);clip('idle',.25);let wet=.05,n=0;
    add(r.m,g=>{const a=sstep(g.t,.75,OFF+.75),b=clamp(way(g.t)+.3,0,1)*sstep(g.t,0,.25);r.set(Math.min(a,.985),Math.max(.012,b));if(a>=1){r.g.dispose();return false}return true});
    go(t=>{const k=way(t),q=on(k),e=sstep(t,0,UP)*(1-sstep(t,OFF-.05,OFF+.2));put(q.x,q.z,o.a*(1-sstep(k,0,1)));I.lift(0,e*(.09+.03*Math.sin(t*9)),0,.035*Math.sin(t*6)*e);
      if(t>wet&&t<OFF){wet=t+.13;const g=n++%2?1:-1,w=E.spot(q.x+f.x*.35+s0.x*.42*g,q.z+f.z*.35+s0.z*.42*g);levSplash(w,.26,w.m,3)}
      if(t<END)return true;I.lift();return false},.3)}
  return{
    /* The Gilded Arbiter: he falls apart into gold dust from his crown down, it streams home and he is poured together from it, his hem first */
    dust(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),side=V(-d.z,0,d.x).normalize(),H=I.h,GO=[.14,.82],IN=[.86,1.56],END=2,N=340,ca=Math.cos(-o.a),sa=Math.sin(-o.a);put(p.x,p.z,o.a);
      // where the pieces come from, highest first, and where they go, lowest first
      // (asked for in the first picture: before it he does not stand in his place yet)
      let HI=H*1.02;later(.001,()=>{const B=I.points(N*1.4).map(q=>q.sub(p)).filter(q=>q.y>.02),top=B.slice().sort((a,b)=>b.y-a.y),low=B.slice().sort((a,b)=>a.y-b.y),n=Math.min(N,B.length),st=B.length/n,hi=top[0]?top[0].y:0;if(hi<H*.5)return;HI=hi;
        const turn=q=>V(q.x*ca+q.z*sa,q.y,-q.x*sa+q.z*ca);   // as he stands at home
        for(let i=0;i<n;i++){const a=top[i*st|0],z=turn(low[i*st|0]).add(h),u0=1-a.y/HI,u1=(z.y)/HI,t0=GO[0]+(GO[1]-GO[0])*u0+rnd(.05),t1=IN[0]+(IN[1]-IN[0])*u1+rnd(.04),A=a.clone().add(p),m=new T.Mesh(GFLAKE,MGOLD),s=rr(.028,.075)*(i%9?1:1.5),f=Math.random()*TAU,R=rr(.1,.34),lift=rr(.25,.7),w=V(rnd(16),rnd(16),rnd(16));m.castShadow=i%3===0;
          add(m,g=>{const k=clamp((g.t-t0)/(t1-t0),0,1),e=k*k*(3-2*k),b=Math.sin(Math.PI*k),c=f+k*7;m.visible=g.t>t0;m.position.lerpVectors(A,z,e).addScaledVector(side,Math.cos(c)*R*b);m.position.y+=lift*b+Math.sin(c)*R*b*.7;m.rotation.set(w.x*g.t,w.y*g.t,w.z*g.t);m.scale.setScalar(s*Math.min(1,k*9)*(1-sstep(k,.93,1)*.7)+1e-4);return k<1})}});
      const cut=y=>E.cut(y,.22,.12,11,'#ffcf5c');let part=0;
      go(t=>{heat(1,.72,.2,1.3*sstep(t,0,GO[0]+.1)*(1-sstep(t,GO[1],GO[1]+.1))+1.5*sstep(t,IN[0],IN[0]+.2)*(1-sstep(t,IN[1],END)));
        if(t<GO[1]+.1)cut(HI*(1.12-1.22*clamp((t-GO[0])/(GO[1]-GO[0]),0,1)));
        else if(t<IN[0]+.05){if(!part){part=1;E.show(false);cut(-.2)}}
        else{if(part<2){part=2;put(HOME,HOMEZ,0);E.show(true)}if(t<IN[1]+.08)cut(HI*(1.22*clamp((t-IN[0]-.05)/(IN[1]-IN[0]),0,1)-.08));else E.cut()}
        return t<END},.3)},
    /* The Eraser Wraith: an eraser rubs him out from above, his own feather draws a line of ink home and draws him there anew, from the hem up */
    eraser(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),H=I.h*1.04,R=.5+I.w,RUB=[.24,.92],LINE=[.86,1.2],DRAW=[1.2,1.86],END=2.25;put(p.x,p.z,o.a);
      // the eraser goes to and fro, always between him and the camera
      const P3=window.RlProp3,big=P3&&P3.has('eraser')&&P3.add('eraser'),at=t=>{const k=clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1);return p.clone().add(V(-R*.9,H*(1-k)*.95+.12,Math.sin(k*TAU*3)*R*.72))};let last=0;
      if(big)add(new T.Object3D(),f=>{const t=f.t,q=at(t),i=1-EO(clamp(t/RUB[0],0,1)),e=sstep(t,RUB[1],RUB[1]+.3),c=Math.cos(clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1)*TAU*3);q.y+=i*1.6+e*1.5;q.z+=i*1.2+e*1.6;P3.set(big,E.world(q),[.12*c,-.42+.12*c,.42+.12*c],2.5,Math.min(1,t/.12)*(1-e));if(e<1)return true;P3.drop(big);return false});
      for(let i=0;i<26;i++)later(RUB[0]+.03+i*.026,()=>{const q=at(RUB[0]+.03+i*.026),m=new T.Mesh(GCRUMB,i%3?MCRUMB:MINK),s=rr(.018,.035),v=V(rnd(1.2)-.3,rr(.5,1.5),rnd(2)),w=V(rnd(14),rnd(14),rnd(14)),life=rr(.6,.9);m.castShadow=true;m.position.copy(q);add(m,(f,dt)=>{v.y-=6.5*dt;m.position.addScaledVector(v,dt);if(m.position.y<s){m.position.y=s;v.set(v.x*.5,0,v.z*.5);w.multiplyScalar(.6)}m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*clamp((life-f.t)*5,.01,1));return f.t<life})});
      // the pen, and the line it leaves
      const side=V(-d.z,0,d.x).normalize(),way=u=>p.clone().addScaledVector(d,u).addScaledVector(side,.2*Math.sin(u*len*3.4)*Math.sin(Math.PI*u)),L=Array.from({length:15},(_,i)=>way(i/14).setY(.012)),ink=root(L,.05,0,MLINE),pen=new T.Mesh(GQUILL,MQUILL),spot=k=>h.clone().add(V(R*.45,Math.max(.03,H*(1.24*k-.1)-.03),Math.sin(k*TAU*4)*R*(.7-.45*k)));ink.m.scale.y=.02;ink.m.position.y=.05;ink.m.castShadow=false;pen.castShadow=true;
      add(ink.m,f=>{const a=sstep(f.t,LINE[0],LINE[1]),o=sstep(f.t,1.5,1.95);ink.m.visible=f.t>LINE[0];ink.set(Math.min(.98,o),Math.max(.02,a));if(o>=1){ink.g.dispose();return false}return true});
      add(pen,f=>{const t=f.t,i=clamp((t-.62)/.24,0,1),a=sstep(t,LINE[0],LINE[1]),k=clamp((t-DRAW[0])/(DRAW[1]-DRAW[0]),0,1),e=sstep(t,DRAW[1],DRAW[1]+.28),on=sstep(t,LINE[1]-.03,DRAW[0]+.05);pen.visible=t>.62;const q=way(a);q.y=.02+(1-EO(i))*1.1;q.lerp(spot(k),on);q.y+=e*.9;pen.position.copy(q);const s=Math.max(.001,1.25*Math.min(1,i*3)*(1-e));pen.scale.setScalar(s);pen.rotation.set(.35*Math.cos(k*TAU*4)*on+.2*Math.sin(t*24)*(1-on),Math.PI/2,-.35);return e<1});
      const cut=y=>E.cut(y,.2,.1,-9,'#c9a8ff');let part=0;
      go(t=>{if(t<RUB[0])return true;if(t<RUB[1]+.06){const k=clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1);cut(H*(1.1-1.24*k))}
        else if(t<DRAW[0]){if(!part){part=1;E.show(false);cut(-.3)}}
        else{if(part<2){part=2;put(HOME,HOMEZ,0);E.show(true)}if(t<DRAW[1]+.1)cut(H*(1.24*clamp((t-DRAW[0])/(DRAW[1]-DRAW[0]),0,1)-.1));else E.cut()}
        if(t>last+.18&&t<RUB[1]){last=t;shake(.05)}return t<END},.3)},
    /* Frostfang: he throws up both fists, leaps home in one great bound, facing the team all the while, and comes down on his fists: ice breaks out all round him */
    ice(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),f=d.clone().normalize(),W=.4+I.w,GO=.36,LAND=.98,END=2.05,SNOW='#dff2ff';put(p.x,p.z,o.a);clip('leap',.16);seek(.1);
      const shard=(q,s,t0,life,lean,a)=>{const m=new T.Mesh(GSHARD,MSHARD);m.scale.setScalar(s);m.rotation.y=rnd(6);m.castShadow=m.receiveShadow=true;K.spring(m,q,s,t0,life,lean,a)},
        crown=(c,n,R,s,t0,life)=>{for(let i=0;i<n;i++){const a=(i+rr(-.2,.2))/n*TAU,q=c.clone().add(V(Math.cos(a)*R*rr(.92,1.1),0,Math.sin(a)*R*rr(.92,1.1)));shard(q,s*rr(.7,1.15),t0+rr(0,.05),life+rr(0,.2),.42,a);if(i%2)shard(q.clone().add(V(Math.cos(a+1)*.12,0,Math.sin(a+1)*.12)),s*rr(.35,.55),t0+.05,life,.7,a+rnd(.7))}};
      // where he pushed off the ice splinters, where he lands it stands up in a crown
      crown(p,8,W*.85,.26,GO-.02,.95);later(GO-.02,()=>{K.rocks(p,9,'#bfe6ff',1.9);K.dust(p,10,SNOW,.5,1);shake(.06)});
      crown(h,11,W*1.4,I.h*.3,LAND,1.95);later(LAND,()=>{K.rocks(h,14,'#bfe6ff',2.3);K.dust(h,14,SNOW,.6,1.5);shake(.16)});
      let puff=0;go(t=>{const u=clamp((t-GO)/(LAND-GO),0,1),up=4*u*(1-u)*1.15,dip=.07*sstep(t,.08,GO-.04)*(1-sstep(t,GO-.03,GO+.05))+.09*sstep(t,LAND,LAND+.05)*(1-sstep(t,LAND+.06,LAND+.3)),q=p.clone().addScaledVector(d,u*.75+.25*u*u*(3-2*u));
        seek(t<GO?.1+t*1.35:t<LAND?.586+(t-GO)*.68:1.008+(t-LAND)*1.25);put(q.x,q.z,o.a*(1-sstep(u,0,1)));if(up>0){I.lift(0,up,0);squash()}else{I.lift();if(dip>.002)squash(1+dip*.6,1-dip,1+dip*.6,0);else squash()}
        if(u>.03&&u<.8&&t>puff){puff=t+.045;K.dust(q.clone().setY(up),1,SNOW,.34,.25)}return t<END},.35)},
    /* The Blank: he folds himself up in his cover, flies home as a book with pages streaming after it, and is dealt out again.
       In the clip the book spins twice round, too fast for a flight: SPIN is that turn, taken back out, and he turns round once instead */
    book(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),FLY=.5,LAND=1.24,END=1.86,SPIN=[0,20,75,156,253,360,467,564,645,700,720],spun=c=>{const k=clamp((c-.5)*10,0,9.999),i=k|0;return(SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i))*Math.PI/180};put(p.x,p.z,o.a);clip('shuffle',.14);seek(.42);const paper=(q,n,y)=>leaves(q,n,y,GPAGE,MPAGE,1.5);later(.16,()=>paper(p,9,I.h*.8));
      let page=0;go(t=>{const c=t<FLY?.42+t*.96:t<LAND?.9+(t-FLY)*.5:1.27+(t-LAND)*1.3,z=clamp((t-.1)/(LAND+.1),0,1);seek(c);const u=clamp((t-FLY)/(LAND-FLY),0,1),e=u*u*(3-2*u),b=Math.sin(Math.PI*u),q=p.clone().addScaledVector(d,e);put(q.x,q.z,o.a*(1-e)+TAU*(z+(z*z*(3-2*z)-z)*.5)-spun(c));squash(1,1,1,.62*b);
        if(u>.05&&u<.9&&t>page){page=t+.055;paper(q.clone().setY(1.3+.6*b),1,.1)}return t<END},.3);later(LAND+.12,()=>{paper(h,10,I.h*.9);K.dust(h,8,'#cbb98e',.4,.8)})},
    /* The Leviathan: he slithers home in one wide curve, never turning on the spot, and leaves a wet trail that dries behind him */
    pool(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),f=d.clone().normalize(),s0=V(-f.z,0,f.x),side=s0.multiplyScalar(s0.z*p.z>0?-1:1),wide=clamp(len*.42,.75,1.25),gap=Math.min(9,...MATES.slice(1).map(q=>Math.abs(q.at(0).z-h.z)),...E.around().filter(t=>t.pal).map(t=>Math.abs(t.z-h.z))),R=wide,TIME=clamp(1.35+len*.33,1.9,2.5),END=TIME+.12,
        pt=(u,q)=>p.clone().addScaledVector(d,u).addScaledVector(side,q*R),by=(x,z)=>h.clone().addScaledVector(f,x).addScaledVector(side,z),
        r=ribbon([p.clone(),pt(.1,.75),pt(.5,1.12),pt(.92,.95),by(R*.62,R*.3),by(R*.45,-R*.12),h.clone()],.36,MWET),yaw=v=>Math.atan2(-v.z,v.x);
      if(gap<wide+1){r.g.dispose();return ebb(o,p,d,s0)}
      put(p.x,p.z,o.a);clip('run',.3);add(r.m,g=>{const a=sstep(g.t,1.2,TIME+.9),z=pace(g.t);r.set(Math.min(a,.985),Math.max(.012,z-.03));if(a>=1){r.g.dispose();return false}return true});
      function pace(t){const k=clamp(t/TIME,0,1);return k*k*(3-2*k)*.7+k*.3}
      // he looks where he goes; at the start and the end his turn is spread out
      const A=[];{let last=o.a;for(let i=0;i<=80;i++){const v=r.at(i/80+.03).sub(r.at(i/80-.03));let a=yaw(v);while(a-last>Math.PI)a-=TAU;while(a-last<-Math.PI)a+=TAU;A.push(last=a)}}
      const end=Math.round(A[80]/TAU)*TAU,B=A.map((_,i)=>{let n=0,w=0;for(let j=-14;j<=14;j++){const k=i+j,c=k<0?o.a:k>80?end:A[k],q=15-Math.abs(j);n+=c*q;w+=q}return n/w});let wet=.12,n=0;
      go(t=>{const z=pace(t),i=Math.min(79.99,z*80),k=i|0,q=r.at(z),e=sstep(t,0,.8),l=sstep(t,TIME-.3,END),b=B[k]+(B[k+1]-B[k])*(i-k);seek(t*1.05%.8);put(q.x,q.z,(o.a+(b-o.a)*e)*(1-l)+end*l);
        if(t>wet&&z<.93){wet=t+.2;const v=r.at(z-.07),w=E.spot(v.x+(n++%2?.22:-.22)*f.z,v.z+(n%2?.22:-.22)*f.x);levSplash(w,.24,w.m,3)}return t<END},.45)},
    /* The Pyre Colossus: he puts up his guard, plates of rock fly up and close round him, he rolls home as a glowing boulder over a burning track and breaks out of it */
    lava(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),f=d.clone().normalize(),axis=V(f.z,0,-f.x),W=.36+I.w,H=I.h,R=H*.5,SHUT=.62,STOP=1.42,END=2.15,ROLL=Math.max(TAU*.75,len/R),ball=new T.Group(),core=new T.Mesh(GCORE,MCORE),leap=over(p,d,R*.8);
      put(p.x,p.z,o.a);clip('harden',.16);seek(.25);core.visible=false;ball.add(core);
      const run=t=>{const k=clamp((t-SHUT-.02)/(STOP-SHUT-.02),0,1);return k*k*(3-2*k)},M=SHELL.map(({c,g},i)=>{const m=new T.Mesh(g,MSHELL[i%3]),a=Math.atan2(c.z,c.x),q=new T.Vector3(Math.cos(a)*1.55,-1.05,Math.sin(a)*1.55),up=.06+.3*(c.y+1)/2+rr(0,.05);m.castShadow=m.receiveShadow=true;ball.add(m);return{m,c,q,up,s:new T.Vector3(rnd(5),rnd(5),rnd(5)),v:c.clone().multiplyScalar(rr(2.2,3.4)).add(V(0,rr(1,2.2),0)),w:new T.Vector3(rnd(9),rnd(9),rnd(9)),o:V(),e:0}}),turn=new T.Quaternion();
      add(ball,(g,dt)=>{const t=g.t,k=run(t),hop=.13*R*Math.abs(Math.sin(k*Math.PI*2))*(1-k),z=sstep(t,.4,SHUT);ball.position.copy(p).addScaledVector(d,k).setY(R*1.02+Math.max(hop,leap(k)));ball.scale.setScalar(R);core.visible=t>SHUT-.1&&t<STOP+.2;core.scale.setScalar((.86+.14*z)*(1-.5*sstep(t,STOP+.06,STOP+.2)));
        turn.setFromAxisAngle(axis,-ROLL*k);if(t<STOP)ball.quaternion.copy(turn);
        for(const x of M){if(t<STOP){const e=clamp((t-x.up)/.26,0,1),b=1-(1-e)**3,l=1-b;x.m.visible=t>x.up;x.m.position.lerpVectors(x.q,x.c,b).multiplyScalar(1+.35*Math.sin(Math.PI*b));x.m.rotation.set(x.s.x*l,x.s.y*l,x.s.z*l);x.m.scale.setScalar(.35+.65*b)}
          else{if(!x.e){x.e=1;x.o.copy(x.c);x.m.position.copy(x.c);x.v.applyQuaternion(turn.clone().invert());x.g=V(0,-9,0).applyQuaternion(turn.clone().invert())}x.v.addScaledVector(x.g,dt/R);x.m.position.addScaledVector(x.v,dt/R);x.m.rotation.x+=x.w.x*dt;x.m.rotation.y+=x.w.y*dt;x.m.scale.setScalar(Math.max(.001,1-sstep(t,STOP+.08,STOP+.6)))}}
        return t<STOP+.62});
      // the burning track
      const mid=p.clone().add(h).multiplyScalar(.5),sheet=new T.Mesh(new T.PlaneGeometry(Math.abs(d.x)+W*5,Math.abs(d.z)+W*5).rotateX(-Math.PI/2).translate(mid.x,.05,mid.z),MLAVA);sheet.frustumCulled=false;
      add(sheet,g=>{const t=g.t,a=sstep(t,1.15,2.1),b=run(t);sheet.visible=b>.02;LV.lvT.value=t*.35;LV.lvA.value.set(p.x,p.z,-1);LV.lvB.value.set(h.x,h.z,-1);LV.lvF.value.set(p.x,p.z,f.x,f.z);LV.lvS.value.set(len,Math.min(a,b),b,W*.42*(1-sstep(t,1.3,2.1)));if(t>2.1){sheet.geometry.dispose();return false}return true});
      later(.05,()=>{K.rocks(p,8,'#54423c',1.6);K.dust(p,8,'#8a6a55',.42,.9);shake(.05)});later(SHUT-.03,()=>{K.dust(p,8,'#8a6a55',.4,.8);shake(.07)});for(let i=1;i<6;i++)later(SHUT+.1+i*.11,()=>{const q=p.clone().addScaledVector(d,run(SHUT+.1+i*.11));K.rocks(q,2,'#54201a',1.3,.05);K.dust(q,2,'#8a6a55',.32,.5)});
      later(STOP,()=>{K.rocks(h.clone().setY(.4),12,'#7a1d15',2.4);K.dust(h,12,'#8a6a55',.55,1.3);K.bits(h.clone().setY(H*.4),7,()=>K.drop('slag',rr(.04,.07)),1.6);shake(.14)});
      let moved=false;go(t=>{if(t<SHUT){const e=sstep(t,.05,SHUT);seek(.25+t*1.25);heat(.98,.4,.05,1.5*e);{const k=1-.12*e-.26*sstep(t,.34,SHUT-.06);squash(k,k,k,.12*H*sstep(t,.36,SHUT))}}
        else if(t<STOP){E.show(false);if(!moved&&t>STOP-.15){moved=true;put(HOME,HOMEZ,0)}}
        else{const u=t-STOP,b=Math.exp(-6*u)*Math.cos(u*15)*.1;if(u>.08)E.show(true);seek(1.05+u*1.15);heat(.98,.4,.05,1.7*(1-sstep(t,STOP+.05,END)));squash(1-b*.6,1+b,1-b*.6,0)}return t<END},.3)},
    /* Thornback: his roots lift him off the ground and pass him home from one to the next, standing upright, like a king who is carried */
    roots(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),f=d.clone().normalize(),side=V(-f.z,0,f.x),H=I.h,W=.3+I.w,SOIL='#86704c',DUST='#a88f66',UP=.34,OFF=1.4,END=1.85,HI=.36,ride=t=>{const k=clamp((t-UP+.06)/(OFF-UP+.06),0,1);return k*k*(3-2*k)*.7+k*.3},leap=over(p,d,W*.8);   // over a student's own root the last arch throws him, and the next one catches him
      put(p.x,p.z,o.a);clip('idle',.3);K.rocks(p,8,SOIL,1.6);K.dust(p,8,DUST,.42,.8);shake(.05);
      // arches of root come up out of the ground just before him, bear him, and draw back in behind him
      const n=Math.max(6,Math.round(len/.26)+3),when=u=>{let a=UP-.06,b=OFF;for(let i=0;i<12;i++){const m=(a+b)/2;if(ride(m)<u)a=m;else b=m}return a};
      for(let i=0;i<n;i++){const u=(i-.5)/(n-2),v=clamp(u,0,1);if(leap(v)>.35)continue;const c=p.clone().addScaledVector(d,u),t0=u<=.02?i*.04:Math.max(.05,when(v)-.3),t1=u>=.98?OFF+.12+(i-n+2)*.05:when(v)+.12,g=i%2?1:-1;
        for(let q=0;q<2;q++){const w=W*rr(1,1.4),y=HI*(q?rr(.62,.8):rr(.9,1.08)),k=q?-g:g,x=(q?.16:-.08)+rnd(.08),tw=(q?.75:-.55)*g+rnd(.3),X=side.clone().multiplyScalar(Math.cos(tw)).addScaledVector(f,Math.sin(tw)),L=[[-1.12,-.75],[-1.08,.1],[-.72,.85],[-.2,.96],[.25,1.04],[.7,.78],[1.02,.08],[1.1,-.75]].map(([a,b],m)=>c.clone().addScaledVector(X,a*w*k).addScaledVector(f,x+(m%2?.09:-.09)*(m>0&&m<7)).setY(b*y-.08+(m>1&&m<6?rnd(.04):0))),r=root(L,rr(.115,.165),.12,MROOT,1);
          add(r.m,z=>{const a=sstep(z.t,t0+q*.04,t0+.26+q*.04),b=sstep(z.t,t1,t1+.34);const x=clamp((z.t-OFF)/.22,0,1);r.m.position.y=-HI*1.35*x*x;r.m.visible=a>.01&&x<1;r.set(-.4+1.38*b,a<1?Math.max(.03,a):1.3);if(b>=1){r.g.dispose();return false}return true})}
        if(i%2&&u>0&&u<1)later(t0+.05,()=>{K.rocks(c,3,SOIL,1.3,.05);K.dust(c,2,DUST,.32,.4)})}
      // five more hold him by the feet and go with him
      for(let i=0;i<5;i++){const a=(i+.5)/5*TAU,b=rr(.4,.7)*(i%2?1:-1),L=[[1.2,-.6],[1.36,.1],[1.34,.5],[1.24,.85],[1.22,1.1],[1.36,1.25],[1.5,1.12]].map(([r,y],k)=>V(Math.cos(a+b*k/5)*W*r,y*HI*1.35,Math.sin(a+b*k/5)*W*r)),r=root(L,rr(.09,.115),.72),c=V();
        add(r.m,z=>{const t=z.t,e=EO(clamp((t-.08-i*.02)/.3,0,1))*(1-sstep(t,OFF,OFF+.3));r.m.position.copy(p).addScaledVector(d,ride(t)).setY(leap(ride(t)));r.m.rotation.y=.08*Math.sin(t*7+i*2);if(t>OFF+.3){r.g.dispose();return false}r.set(-.3,Math.max(.03,e));return true})}
      later(OFF+.2,()=>{K.rocks(h,9,SOIL,1.7);K.dust(h,9,DUST,.45,1);shake(.07)});later(OFF+.22,()=>leaves(h,14,H*.95));
      go(t=>{const e=EO(clamp((t-.1)/(UP-.06),0,1)),k=ride(t),on=sstep(t,UP,UP+.2)*(1-sstep(t,OFF-.2,OFF)),x=clamp((t-OFF)/.22,0,1),z=Math.max(0,t-OFF-.22),b=Math.exp(-8*z)*Math.sin(z*17)*.09,q=p.clone().addScaledVector(d,k).addScaledVector(side,.05*Math.sin(t*9)*on);put(q.x,q.z,o.a*(1-sstep(k,0,1)));I.lift(0,HI*(e*(1-x*x)+.09*on*Math.sin(t*16))+leap(k),0,.05*Math.sin(t*8+1)*on);if(z>0)squash(1+b*.5,1-b,1+b*.5,0);
        if(t<END)return true;I.lift();return false},.3)}
  }};
