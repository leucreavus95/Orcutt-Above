/* How the seven land bosses get home after a blow, each in a way of his own instead of turning round and running (Albert, Dec 24, 2026).
   realm-arenafx.js (fxRunIn) asks for it by the boss's name through RlFig3d.wayHome. Each way takes about two seconds, moves him with
   put() and squash() and ends with home(). When he falls on the way, live-fx.js sets him down at home by itself. */
import {T,V,rnd,canvasTex,onFloor,EO,clamp,sstep} from '../live-fx.js';
import captains from './captains.js';
import {makePool} from '../levi-water.js';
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

/* ---------- the Leviathan's bow wave: low, swept back on both sides, foam on its crest. It looks along +x and is one long ---------- */
const GWAVE=(()=>{const N=28,M=9,X=[-.62,-.44,-.27,-.12,0,.05,.09,.12,.15],Y=[0,.14,.42,.78,1,.97,.7,.34,0],p=[],c=[],ix=[],q=new T.Color(),C=['#0f6d94','#1583a8','#2ba3c4','#7fd4e6','#f2fcff','#f2fcff','#53bdd6','#1583a8','#0a4a6b'];
  for(let i=0;i<=N;i++){const s=i/N*2-1,b=Math.abs(s),hi=(1-b**2.4)*(1+.13*Math.sin(s*9)+.07*Math.sin(s*17+1)),back=-.95*b**1.7;for(let j=0;j<M;j++){p.push(back+X[j]*(.45+.55*(1-b)),.34*Y[j]*hi,s*.78);q.set(C[j]);if(j===3&&i%3===1)q.set('#f2fcff');c.push(q.r,q.g,q.b);if(i<N&&j<M-1){const v=i*M+j;ix.push(v,v+M,v+1,v+1,v+M,v+M+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g})(),MBOW=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,side:T.DoubleSide,emissive:'#1b7fa3',emissiveIntensity:.25});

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
  const go=(f,fade)=>add(new T.Object3D(),q=>{if(E.dead())E.show(true);else if(f(q.t))return true;squash();heat();E.cut();E.home(fade);return false});
  /* a root that swims along pts: only the part from a to b of it is there, thin at both ends. R: how thick, tip: how much thinner toward its end */
  function root(pts,R,tip=.3,mat=MROOT){const c=new T.CatmullRomCurve3(pts,false,'centripetal'),M=8,N=44,n=(N+1)*(M+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],g=new T.BufferGeometry(),len=c.getLength(),S=160,C=c.getSpacedPoints(S),F=c.computeFrenetFrames(S);
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const v=i*(M+1)+j;uv[v*2]=j/M;if(i<N&&j<M)ix.push(v,v+1,v+M+1,v+1,v+M+2,v+M+1)}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));g.setIndex(ix);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    const P=V(),nn=V(),b=V();
    const at=u=>{const e=clamp(u,0,1)*S,i=Math.min(S-1,e|0),k=e-i;P.lerpVectors(C[i],C[i+1],k);nn.lerpVectors(F.normals[i],F.normals[i+1],k);b.lerpVectors(F.binormals[i],F.binormals[i+1],k);return P},thick=(u,a,z)=>R*Math.sqrt(clamp((z-u)*len/.35,0,1)*clamp((u-a)*len/.5,0,1))*(1-tip*u)*(.92+.1*Math.sin(u*len*7));
    return{m,g,set(a,z){for(let i=0;i<=N;i++){const u=a+(z-a)*i/N,r=thick(u,a,z);at(u);for(let j=0;j<=M;j++){const w=j/M*TAU,x=(i*(M+1)+j),s=Math.sin(w)*r,q=Math.cos(w)*r;pos[x*3]=P.x+nn.x*q+b.x*s;pos[x*3+1]=P.y+nn.y*q+b.y*s;pos[x*3+2]=P.z+nn.z*q+b.z*s;uv[x*2+1]=u*len*1.6}}
      g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()}}}
  function leaves(p,n,y,geo=GLEAF,mat=MLEAF,big=1){for(let i=0;i<n;i++){const m=new T.Mesh(geo,mat),a=Math.random()*TAU,s=big*rr(.09,.15),v=V(Math.cos(a)*rr(.5,1.3),rr(1.2,2.4),Math.sin(a)*rr(.5,1.3)),w=V(rnd(9),rnd(9),rnd(9)),f0=rnd(6),life=rr(1,1.5);m.castShadow=true;m.position.copy(p).add(V(Math.cos(a)*.25,rr(.2,y),Math.sin(a)*.25));
    add(m,(f,dt)=>{v.multiplyScalar(1-2.2*dt);v.y-=2.2*dt;m.position.addScaledVector(v,dt);m.position.x+=Math.sin(f.t*5+f0)*.35*dt;if(m.position.y<.03){m.position.y=.03;v.set(0,0,0);w.set(0,0,0)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*clamp((life-f.t)*4,.001,1));return f.t<life})}}
  /* a ring of roots round p like the fingers of a hand. close: they bend in over him and go down with him (down(t): how far), else they fold open and sink back */
  function hand(p,W,H,n,t0,up,life,close,down){for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+rnd(.2),c=Math.cos(a),s=Math.sin(a),k=rr(.85,1.1)*(i%2?1:.78),lean=rnd(.5),
      L=(close?[[1.25,-.25],[1.5,.18],[1.42,.5],[1.02,.78],[.5,.84],[.12,.66]]:[[.55,-.25],[.8,.2],[1.05,.45],[1.5,.52],[1.95,.36],[2.2,.02]]).map(([r,y],j)=>{const b=a+lean*j/5;const w=j&&j<5?rnd(.16):0,v=j&&j<5?rnd(.2):0;return V(p.x+Math.cos(b+v)*W*(r+w),y*H*k,p.z+Math.sin(b+v)*W*(r+w))}),
      r=root(L,rr(.085,.115),.72),d=i%3*.04;
      add(r.m,f=>{const t=f.t-t0-d,u=EO(clamp(t/up,0,1)),o=clamp((t-life)/.34,0,1);r.m.visible=t>0;if(t>0)r.set(-.6,Math.max(.03,u*(1-o*o)));if(down)r.m.position.y=-down(f.t);if(o>=1||down&&r.m.position.y<-H){r.g.dispose();return false}return true})}}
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
    eraser(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),H=I.h*1.04,R=.5+I.w,RUB=[.24,.92],LINE=[.86,1.2],DRAW=[1.2,1.86],END=2.25,eye=V(-1,0,0);put(p.x,p.z,o.a);
      // the eraser goes to and fro, always between him and the camera
      const P3=window.RlProp3,big=P3&&P3.has('eraser')&&P3.add('eraser'),at=t=>{const k=clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1);return p.clone().add(V(-R*.9,H*(1-k)*.95+.12,Math.sin(k*TAU*3)*R*.72))};let last=0;
      if(big)add(new T.Object3D(),f=>{const t=f.t,q=at(t),i=1-EO(clamp(t/RUB[0],0,1)),e=sstep(t,RUB[1],RUB[1]+.3),c=Math.cos(clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1)*TAU*3);q.y+=i*1.6+e*1.5;q.z+=i*1.2+e*1.6;P3.set(big,E.world(q),[.12*c,-.42+.12*c,.42+.12*c],2.5,Math.min(1,t/.12)*(1-e));if(e<1)return true;P3.drop(big);return false});
      for(let i=0;i<26;i++)later(RUB[0]+.03+i*.026,()=>{const q=at(RUB[0]+.03+i*.026),m=new T.Mesh(GCRUMB,i%3?MCRUMB:MINK),s=rr(.018,.035),v=V(rnd(1.2)-.3,rr(.5,1.5),rnd(2)),w=V(rnd(14),rnd(14),rnd(14)),life=rr(.6,.9);m.castShadow=true;m.position.copy(q);add(m,(f,dt)=>{v.y-=6.5*dt;m.position.addScaledVector(v,dt);if(m.position.y<s){m.position.y=s;v.set(v.x*.5,0,v.z*.5);w.multiplyScalar(.6)}m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*clamp((life-f.t)*5,.01,1));return f.t<life})});
      // the pen, and the line it leaves
      const side=V(-d.z,0,d.x).normalize(),way=u=>p.clone().addScaledVector(d,u).addScaledVector(side,.2*Math.sin(u*len*3.4)*Math.sin(Math.PI*u)),L=Array.from({length:15},(_,i)=>way(i/14).setY(.012)),ink=root(L,.05,0,MLINE),pen=new T.Mesh(GQUILL,MQUILL),spot=k=>h.clone().add(V(-R*.5,Math.max(.03,H*(1.24*k-.1)-.24),Math.sin(k*TAU*4)*R*(.7-.45*k)));ink.m.scale.y=.02;ink.m.position.y=.05;ink.m.castShadow=false;pen.castShadow=true;
      add(ink.m,f=>{const a=sstep(f.t,LINE[0],LINE[1]),o=sstep(f.t,1.5,1.95);ink.m.visible=f.t>LINE[0];ink.set(Math.min(.98,o),Math.max(.02,a));if(o>=1){ink.g.dispose();return false}return true});
      add(pen,f=>{const t=f.t,i=clamp((t-.62)/.24,0,1),a=sstep(t,LINE[0],LINE[1]),k=clamp((t-DRAW[0])/(DRAW[1]-DRAW[0]),0,1),e=sstep(t,DRAW[1],DRAW[1]+.28),on=sstep(t,LINE[1]-.03,DRAW[0]+.05);pen.visible=t>.62;const q=way(a);q.y=.02+(1-EO(i))*1.1;q.lerp(spot(k),on);q.y+=e*.9;pen.position.copy(q);const s=Math.max(.001,1.25*Math.min(1,i*3)*(1-e));pen.scale.setScalar(s);pen.rotation.set(.35*Math.cos(k*TAU*4)*on+.2*Math.sin(t*24)*(1-on),Math.PI/2,-.35);return e<1});
      const cut=y=>E.cut(y,.2,.1,-9,'#c9a8ff');let part=0;
      go(t=>{if(t<RUB[0])return true;if(t<RUB[1]+.06){const k=clamp((t-RUB[0])/(RUB[1]-RUB[0]),0,1);cut(H*(1.1-1.24*k))}
        else if(t<DRAW[0]){if(!part){part=1;E.show(false);cut(-.3)}}
        else{if(part<2){part=2;put(HOME,HOMEZ,0);E.show(true)}if(t<DRAW[1]+.1)cut(H*(1.24*clamp((t-DRAW[0])/(DRAW[1]-DRAW[0]),0,1)-.1));else E.cut()}
        if(t>last+.18&&t<RUB[1]){last=t;shake(.05)}return t<END},.3)},
    /* Frostfang: he drops onto one knee, pushes off and slides home backwards on a path of ice, never taking his eyes off the team */
    ice(){const o=here(),up0=clamp(o.p.y,.03,.3),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),f=d.clone().normalize(),side=V(-f.z,0,f.x),W=.4+I.w,PUSH=.42,STOP=1.2,END=2,SNOW='#dff2ff';put(p.x,p.z,o.a);clip('kneel',.22);seek(.25);
      const L=[];for(let i=0;i<=12;i++)L.push(p.clone().addScaledVector(d,-.12+1.27*i/12).addScaledVector(side,.05*Math.sin(i*1.7)).setY(0));const r=root(L,W*.95,.05,MICE);{const hi=up0*1.5+.03,k=-hi*.85/len;r.m.matrixAutoUpdate=false;r.m.matrix.set(1,0,0,0, k*f.x,.07,k*f.z,hi-k*(p.x*f.x+p.z*f.z), 0,0,1,0, 0,0,0,1)}add(r.m,g=>{const a=sstep(g.t,.12,.85),c=sstep(g.t,1.45,2.2);r.set(Math.min(.98,c),Math.max(.03,a));if(c>=1){r.g.dispose();return false}return true});
      const shard=(q,s,t0,life,lean,a)=>{const m=new T.Mesh(GSHARD,MSHARD);m.scale.set(s,s,s);m.rotation.y=rnd(6);m.castShadow=m.receiveShadow=true;K.spring(m,q,s,t0,life,lean,a)};
      // splinters of ice stand up along the path, and a wall of them stops him
      for(let i=1;i<8;i++)for(const s of[-1,1]){const u=i/8;shard(p.clone().addScaledVector(d,u).addScaledVector(side,s*(W+rr(.02,.14))),rr(.12,.26),.16+.6*u,1.0+.5*u,.35,Math.atan2(side.z*s,side.x*s))}
      const yaw=Math.atan2(f.z,f.x);for(let i=0;i<7;i++){const a=yaw+(i-3)*.42,q=h.clone().add(V(Math.cos(a)*W*1.35,0,Math.sin(a)*W*1.35));shard(q,I.h*(.5-.06*Math.abs(i-3))*rr(.85,1.1),STOP-.2+.02*Math.abs(i-3),2.15,.28,a);shard(q.clone().add(V(Math.cos(a+1)*.13,0,Math.sin(a+1)*.13)),I.h*rr(.16,.26),STOP-.14+.02*Math.abs(i-3),2.05,.5,a+rnd(.8))}
      later(PUSH-.06,()=>{K.rocks(p,7,'#bfe6ff',1.8);K.dust(p,9,SNOW,.45,.9);shake(.05)});later(STOP-.08,()=>{K.rocks(h.clone().addScaledVector(f,W),9,'#bfe6ff',1.9);K.dust(h,12,SNOW,.5,1.1);shake(.1)});
      let puff=0,up=false;go(t=>{const u=clamp((t-PUSH)/(STOP-PUSH),0,1),e=u<.35?u*u*2.948:.3611+.6389*(1-Math.max(0,1-(u-.35)/.65)**2.1),q=p.clone().addScaledVector(d,e),dip=.05*sstep(t,.1,PUSH)*(1-sstep(t,PUSH,PUSH+.2));if(!up&&t<STOP-.02)seek(Math.min(1.2,.25+t*1.9));put(q.x,q.z,o.a*(1-sstep(u,0,1)));squash(1+dip*.6,1-dip,1+dip*.6,0);
        if(u>0&&u<.9&&t>puff){puff=t+.05;for(const s of[-1,1])K.dust(q.clone().addScaledVector(side,s*W*.6).addScaledVector(f,-.1),1,SNOW,.36,.35)}
        if(!up&&t>=STOP-.02){up=true;clip('rise',.16)}return t<END},.35)},
    /* The Blank: he folds himself up in his cover, flies home as a book with pages streaming after it, and is dealt out again.
       In the clip the book spins twice round, too fast for a flight: SPIN is that turn, taken back out, and he turns round once instead */
    book(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),FLY=.5,LAND=1.24,END=1.86,SPIN=[0,20,75,156,253,360,467,564,645,700,720],spun=c=>{const k=clamp((c-.5)*10,0,9.999),i=k|0;return(SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i))*Math.PI/180};put(p.x,p.z,o.a);clip('shuffle',.14);seek(.42);const paper=(q,n,y)=>leaves(q,n,y,GPAGE,MPAGE,1.5);later(.16,()=>paper(p,9,I.h*.8));
      let page=0;go(t=>{const c=t<FLY?.42+t*.96:t<LAND?.9+(t-FLY)*.5:1.27+(t-LAND)*1.3,z=clamp((t-.1)/(LAND+.1),0,1);seek(c);const u=clamp((t-FLY)/(LAND-FLY),0,1),e=u*u*(3-2*u),b=Math.sin(Math.PI*u),q=p.clone().addScaledVector(d,e);put(q.x,q.z,o.a*(1-e)+TAU*(z+(z*z*(3-2*z)-z)*.5)-spun(c));squash(1,1,1,.62*b);
        if(u>.05&&u<.9&&t>page){page=t+.055;paper(q.clone().setY(1.3+.6*b),1,.1)}return t<END},.3);later(LAND+.12,()=>{paper(h,10,I.h*.9);K.dust(h,8,'#cbb98e',.4,.8)})},
    /* The Leviathan: he rears up, slides down into his pool, shoots home under a wave and bursts out of the water there */
    pool(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),k=E.size(),SINK=.98,OUT=1.42,END=2.32,wet=(q,a,z,n,r)=>{const s=E.spot(q.x+Math.cos(a)*.22*k,q.z-Math.sin(a)*.22*k);levSplash(s,z,s.m,n);fx3('ring',s,r*s.m,{life:1,floor:true})};
      put(p.x,p.z,o.a);clip('rise',.38);seek(1.18);later(.1,()=>wet(p,o.a,.6,6,1.1));later(.72,()=>{wet(p,o.a,1.25,14,1.4);shake(.05)});
      // the pool he leaves behind closes after him
      const g=new T.Group(),P=makePool(g,1.12);g.position.copy(p);g.rotation.y=o.a;g.scale.setScalar(k);later(SINK,()=>add(g,(f,dt)=>{P.step(dt,f.t<.22?'under':'',0);return f.t<1.3}));
      // a low bow wave runs over him from pool to pool, with small splashes to its left and right
      const f=d.clone().normalize(),bow=new T.Mesh(GWAVE,MBOW),t0=SINK-.14,T1=OUT+.06-t0;bow.rotation.y=Math.atan2(-f.z,f.x);bow.castShadow=bow.receiveShadow=true;add(bow,g=>{const t=(g.t-t0)/T1,u=.06+.9*(t*t*(3-2*t)*.6+t*.4),z=sstep(t,0,.22)*(1-sstep(t,.8,1));bow.visible=t>0;bow.position.copy(p).addScaledVector(d,u);bow.scale.set(1.15*(.4+.6*z),Math.max(.01,z*(1+.08*Math.sin(g.t*30))),1.15*(.5+.5*z));return t<1});bow.renderOrder=5;   // over the pools
      for(let i=0;i<4;i++)later(SINK+.02+i*.09,()=>{const q=p.clone().addScaledVector(d,.25+i*.18).addScaledVector(side,(i%2?1:-1)*.75),s=E.spot(q.x,q.z);levSplash(s,.26,s.m,3)});
      later(OUT+.08,()=>{wet(h,0,1.9,20,1.6);shake(.1)});
      let moved=false,up=false;go(t=>{if(t<SINK){seek(1.18-.9*sstep(t,.36,SINK+.04)+.05*sstep(t,0,.36));if(t>SINK-.12)E.show(false)}else{if(!moved){moved=true;put(HOME,HOMEZ,0)}
          if(!up&&t>OUT-.3){up=true;E.show(true);E.pool(0)}
          seek(.28+Math.max(0,t-OUT+.02)*1.22)}
        return t<END},.5)},
    /* The Pyre Colossus: he glows, melts into a pool, runs home over the floor as a stream of lava and rises out of it again, still hot */
    lava(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),H=I.h,W=.36+I.w,MELT=.82,OUT=1.2,UP=.62,END=2.3,hot=k=>heat(.98,.3+.12*k,.04,2.1*k*k);
      put(p.x,p.z,o.a);for(let i=0;i<9;i++)later(.14+i*.05,()=>{const s=clamp((.14+i*.05-.16)/(MELT-.16),0,1),a=Math.random()*TAU,m=K.drop('slag',rr(.05,.09)),x=p.x+Math.cos(a)*W*rr(.8,1.1),z=p.z+Math.sin(a)*W*rr(.8,1.1),y=H*(.95-.93*s*s*(1.5-.5*s))*rr(.3,.75);add(m,f=>{m.position.set(x,y-4.5*f.t*f.t,z);return m.position.y>.02})});
      // both pools and the stream between them, on one sheet
      const mid=p.clone().add(h).multiplyScalar(.5),f=d.clone().normalize(),sheet=new T.Mesh(new T.PlaneGeometry(Math.abs(d.x)+W*6,Math.abs(d.z)+W*6).rotateX(-Math.PI/2).translate(mid.x,.05,mid.z),MLAVA),grow=(t,a,b,c,e)=>EO(clamp((t-a)/(b-a),0,1))*(1-sstep(t,c,e));sheet.frustumCulled=false;
      add(sheet,g=>{const t=g.t,A=W*1.7*grow(t,.05,.75,1.05,1.7),B=W*1.85*grow(t,OUT-.22,OUT+.2,1.7,2.4);LV.lvT.value=t;LV.lvA.value.set(p.x,p.z,A||-1);LV.lvB.value.set(h.x,h.z,B||-1);LV.lvF.value.set(p.x,p.z,f.x,f.z);LV.lvS.value.set(len,.98*sstep(t,1.0,1.95),sstep(t,.52,OUT),W*.5*(1-sstep(t,1.5,1.95)));if(t>2.4){sheet.geometry.dispose();return false}return true});
      for(let i=1;i<5;i++)later(.6+i*.11,()=>K.rocks(p.clone().addScaledVector(d,i/5),1,'#33130f',1.1,.045));
      later(OUT-.04,()=>{K.pour(h,'slag',W*1.7,H*.5,12);K.rocks(h,7,'#54423c',2);shake(.05)});later(MELT-.14,()=>K.bits(p.clone().setY(.05),5,()=>K.drop('slag',rr(.04,.06)),.7));
      let moved=false;go(t=>{if(t<MELT){const c=sstep(t,0,.22),s=clamp((t-.16)/(MELT-.16),0,1),e=s*s*(1.5-.5*s),wob=.03*Math.sin(t*24)*c*(1-e),w=1+.05*c+.42*e;hot(sstep(t,0,.5));squash(w-wob,Math.max(.06,1-.05*c-.93*e+wob),w-wob,-.1*H*e*e)}
        else if(t<OUT){hot(1);E.show(false)}
        else{const k=clamp((t-OUT)/UP,0,1),e=EO(k),z=Math.max(0,t-OUT-.34),b=Math.exp(-5.4*z)*Math.sin(z*14)*.07*sstep(z,0,.12),w=1.32-.32*e-.12*Math.sin(Math.PI*k)-b*.6;hot(1-sstep(t,OUT+.3,END));E.show(true);squash(w,Math.max(.06,.06+.94*e+.14*Math.sin(Math.PI*k)*k+b),w,-H*.3*(1-e)**2)}
        if(t>=MELT&&!moved){moved=true;put(HOME,HOMEZ,0)}return t<END})},
    /* Thornback: his own roots pull him into the ground, swim home through the soil and he grows up again out of them */
    roots(){const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=d.length(),side=V(-d.z,0,d.x).normalize(),H=I.h,W=.34+I.w,SOIL='#86704c',DUST='#a88f66',IN=.8,SWIM=.6,OUT=1.16,UP=.6,END=2.1,sink=t=>{const s=clamp((t-.3)/(IN-.3),0,1);return H*1.12*s*s*(1.35-.35*s)};
      put(p.x,p.z,o.a);hand(p,W,H,8,0,.3,9,true,sink);K.rocks(p,7,SOIL,1.5);K.dust(p,8,DUST,.4,.7);later(.45,()=>{K.rocks(p,9,SOIL,1.8);K.dust(p,9,DUST,.45,.9);shake(.05)});
      // three roots weave over and under the ground on the way
      const n=Math.max(2,Math.round(len/1.4));for(let q=0;q<3;q++){const L=[],f=q*2.1,z=[0,-1,1][q],y=[.4,.27,.32][q];for(let i=0;i<=n*2;i++){const u=i/(n*2),v=clamp(u+(i%2?0:rnd(.03)),0,1);L.push(p.clone().addScaledVector(d,v).addScaledVector(side,z*.36*Math.sin(Math.PI*u)**.5+.16*Math.sin(u*len*2.4+f)).setY(i%2?y*rr(.85,1.1):-.24))}
        const r=root(L,[.135,.1,.11][q]),t0=SWIM+q*.05,T1=OUT-SWIM;let last=0;add(r.m,g=>{const t=(g.t-t0)/T1;r.m.visible=t>0;const e=sstep(t,0,1.05),z=1.02*e,a=1.02*sstep(t,.42,1.5);if(t>0){r.set(Math.min(a,z-.02),Math.max(.02,z));const c=Math.floor(clamp(z,0,1)*n*2);if(c>last&&q===0){last=c;const s=p.clone().addScaledVector(d,Math.min(.95,c/n/2));K.rocks(s,3,SOIL,1.3,.05);K.dust(s,2,DUST,.32,.35)}}if(t>1.5){r.g.dispose();return false}return true})}
      later(OUT-.16,()=>{hand(h,W,H*.9,9,0,.34,.62,false);K.rocks(h,10,SOIL,2);K.dust(h,10,DUST,.48,1);shake(.05)});later(OUT+.3,()=>leaves(h,14,H*.95));
      let moved=false;go(t=>{if(t<IN){const c=sstep(t,0,.3)*(1-sstep(t,.3,.6)),s=clamp((t-.3)/(IN-.3),0,1),w=1+.05*c-.2*s*s;squash(w,1-.08*c+.1*s,w,-sink(t))}
        else if(t<OUT){E.show(false);squash(.7,1,.7,-H*1.4)}
        else{const k=clamp((t-OUT)/UP,0,1),e=EO(k),z=Math.max(0,t-OUT-.3),b=Math.exp(-5.2*z)*Math.sin(z*13)*.075*sstep(z,0,.12),w=(.72+.28*e)*(1-b*.7);E.show(true);squash(w,1+.24*(1-k)*k+b,w,-H*1.12*(1-e))}
        if(t>=IN&&!moved){moved=true;put(HOME,HOMEZ,0)}return t<END})}
  }};
