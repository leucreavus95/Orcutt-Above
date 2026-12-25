/* How the ordinary monsters get home after a blow, each kind in a way of its own instead of turning round and running (the bar is Brontos: Albert, Dec 24, 2026).
   realm-arenafx.js (fxRunIn) asks for it by MON_HOME in realm-foefx.js, through RlFig3d.wayHome. It works like the bosses' ways in bosses.js, but a pack has
   three of them, so these are shorter (about a second and a half) and lighter. Each gets the land it lives in, for its colors. When one falls on the way,
   live-fx.js sets it down at home by itself. Nobody is ever flattened, bent down or sunk into the floor on the way: that looks hurt. */
import {T,V,rnd,canvasTex,dot,sprite,EO,clamp,sstep} from '../live-fx.js';
export const SKILLS=[],GLOW=0xffe0a0;
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),soft=k=>k*k*(3-2*k),of=(M,r,any)=>M[r]||M[any];
const each=(M,f)=>Object.fromEntries(Object.entries(M).map(([k,v])=>[k,f(v)]));

/* ---------- colors: they follow the land, like the monster's own (realm-foeskin.js) ---------- */
const SOIL={g:'#a3916a',e:'#7a5a4c',t:'#c9bd9c',l:'#dcc998',d:'#7a6ea0',s:'#e4f1fb',a:'#a8876a'},
  STONE={g:'#4c6638',e:'#8f2f1c',l:'#3a68a8',s:'#7f96b0',a:'#8d8578'},GOO={g:'#2f8016',e:'#a02a0c',t:'#0d6688'},QUILL={g:'#1f8a4e',l:'#b97a12',d:'#7a2cb4',s:'#2a68b4',a:'#8a5a24'},
  // white hot, in the middle, at the edge
  FIRE={e:['#fff0a0','#ff8a1c','#d42a08'],d:['#f4dcff','#b04cff','#5a10b8']},WISP={t:['#e2fbff','#2aa6f4','#0b4fb0'],l:['#fff8e0','#ff9a48','#d4381a'],s:['#ffffff','#7fd8ff','#2f86d0'],a:['#fff0a0','#ff7a14','#c42c08']},
  BREATH={e:FIRE.e,t:['#e4fbff','#38b8e8','#0b5f9a'],l:['#ffffff','#fff0b0','#f2b53a'],s:['#ffffff','#bfe6ff','#6fa9d6']},GHOST={t:['#8fecec','#0f6673'],l:['#ffe9a8','#4a66b8'],d:['#c9a0ff','#5a2a9c'],s:['#dff3ff','#4a78a8'],a:['#ffd098','#8a5a24']};

/* ---------- pieces ---------- */
const TEX={},tex=(k,f)=>TEX[k]??=f();
// a lick of fire as it is painted in this game: three flat colors inside each other, its foot at the bottom, its point bent
const lick=C=>tex('l'+C,()=>canvasTex(128,x=>{for(const[c,w,h]of[[C[2],35,120],[C[1],24,86],[C[0],12,50]]){x.fillStyle=c;x.beginPath();x.moveTo(64,124);x.bezierCurveTo(64-w*1.25,122,64-w*1.3,124-h*.5,64-w*.35,124-h*.72);x.quadraticCurveTo(64-w*.1,124-h*.86,64+w*.28,124-h);x.quadraticCurveTo(64+w*.2,124-h*.78,64+w*.75,124-h*.55);x.bezierCurveTo(64+w*1.35,124-h*.3,64+w*1.1,122,64,124);x.fill()}}));
// the same lick with its foot faded out, for fire that runs or flies: laid over each other, the round feet would look like scales
const tail=C=>tex('t'+C,()=>{const c=canvasTex(128,x=>{x.drawImage(lick(C).image,0,0);const g=x.createLinearGradient(0,46,0,118);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(0,0,128,128)});return c});
// a puff with a painted edge: light above, darker below. soft: mist, which has no edge
const puffTex=(a,b)=>tex('p'+a+b,()=>canvasTex(128,x=>{const L=[[64,70,34],[38,76,22],[90,74,24],[50,48,24],[78,46,22]];for(const[c,k,dy]of[[b,1,3],[a,.86,-3]]){x.fillStyle=c;for(const[u,v,r]of L){x.beginPath();x.arc(u,v+dy,r*k,0,TAU);x.fill()}}}));
const mist=c=>tex('m'+c,()=>{const q=new T.Color(c).getStyle().slice(4,-1);return dot([[0,`rgba(${q},.62)`],[.55,`rgba(${q},.26)`],[1,`rgba(${q},0)`]])});
// a wisp of mist: a stroke that curls up at its end, soft along its edges
const curl=c=>tex('c'+c,()=>canvasTex(128,x=>{const q=new T.Color(c).getStyle().slice(4,-1);x.lineCap='round';for(let i=0;i<12;i++){x.strokeStyle=`rgba(${q},${.045+.012*i})`;x.lineWidth=54-i*4;x.beginPath();x.moveTo(30,80);x.bezierCurveTo(50,96,84,88,94,62);x.quadraticCurveTo(98,46,84,40);x.stroke()}}));
const GROCK=[0,1,2].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=m[k]??=.74+Math.random()*.34;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g});
const rockMats=c=>[1.6,.95,.5].map(k=>new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(k),flatShading:true,roughness:.92})),MSTONE=each(STONE,rockMats),MSOIL=each(SOIL,c=>rockMats(new T.Color(c).multiplyScalar(.75)));
const MGOO=each(GOO,c=>new T.MeshStandardMaterial({color:c,roughness:.3})),GDROP=(()=>{const g=new T.LatheGeometry([[0,-.5],[.27,-.42],[.4,-.2],[.38,.02],[.24,.28],[.1,.55],[0,.8]].map(([r,y])=>new T.Vector2(r,y)),10);g.computeVertexNormals();return g})();
const GLEAF=(()=>{const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.3,-.05,0,.5);s.quadraticCurveTo(-.3,-.05,0,-.5);const g=new T.ShapeGeometry(s,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.6*p.getX(i)**2+.12*p.getY(i)**2);g.computeVertexNormals();return g})(),
  two=c=>new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide}),MLEAF=two('#6fa832'),MQUILL=each(QUILL,two),MPAPER=new T.MeshStandardMaterial({color:'#f3e6c4',roughness:.9,side:T.DoubleSide,emissive:'#b89a62',emissiveIntensity:.2}),GPAGE=(()=>{const g=new T.PlaneGeometry(.75,1,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.5*p.getX(i)**2);g.computeVertexNormals();return g})();
const BARK=canvasTex(64,(x,n)=>{x.fillStyle='#4c6a2a';x.fillRect(0,0,n,n);for(let i=0;i<16;i++){const u=Math.random()*n;x.strokeStyle=i%3?'rgba(38,56,20,.6)':'rgba(142,176,84,.6)';x.lineWidth=2+Math.random()*3;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+rnd(12),n*.3,u+rnd(12),n*.6,u,n);x.stroke()}});BARK.wrapS=BARK.wrapT=T.RepeatWrapping;
const MVINE=new T.MeshStandardMaterial({map:BARK,roughness:.85});
// a folded paper plane, its nose at +x: two wings with a turned up edge, and the keel under them. Lines of writing run across it
const PLANE=(()=>{const t=canvasTex(256,(x,n)=>{x.fillStyle='#f6ead0';x.fillRect(0,0,n,n);x.lineCap='round';for(let i=0;i<9;i++){let u=26;const y=30+i*24;x.strokeStyle='#6a4fa8';x.lineWidth=4;while(u<n-40){const w=rr(12,34);x.beginPath();x.moveTo(u,y);x.quadraticCurveTo(u+w/2,y+rnd(8),u+w,y);x.stroke();u+=w+10}}}),
    F=[],N=[.68,.02,0],B=-.55,tri=(a,b,c)=>F.push(a,b,c);for(const s of[-1,1]){const k=[B,-.0,s*.03],w=[B,.13,s*.5],e=[B+.04,.26,s*.52],r=[.1,.02,s*.03];tri(N,k,w);tri([.3,.05,s*.13],w,e);tri(N,[B,-.24,0],k);tri(N,k,r)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(F.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(F.flatMap(q=>[q[0]*.75+.5,q[2]*.9+.5+q[1]*.3]),2));g.computeVertexNormals();
    return{g,m:new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide,emissive:'#c8b48a',emissiveIntensity:.18})}})();
// in the paper golem's clip `shuffle` the book spins twice round; that turn, by the time, to take it back out (as in bosses.js)
const SPIN=[0,20,75,156,253,360,467,564,645,700,720],spun=c=>{const k=clamp((c-.5)*10,0,9.999),i=k|0;return(SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i))*Math.PI/180};

// fire with a body, for the imp: a few soft tongues of very different height, each one round, narrow at its foot, full below and drawn out to a tip that curls over. Four shapes
const GFIRE=[0,1,2,3].map(k=>{const P=[],U=[],X=[],M=9,N=13,lean=rnd(TAU);[1,.7,.48,.33].forEach((tall,i)=>{const a=lean+i*2.2+rnd(.3),out=i?.12+.05*i:0,wide=[.17,.14,.12,.1][i],b=lean+rnd(.9),b2=b+1.7,bow=tall*rr(.3,.42)*(Math.random()<.5?-1:1),n0=P.length/3;
    for(let y=0;y<=N;y++)for(let j=0;j<=M;j++){const v=y/N,g=j/M*TAU,r=wide*(v<.24?.42+.58*Math.sin(v/.24*Math.PI/2):(1-(v-.24)/.76)**1.25*(1+.5*(v-.24))),c=bow*(v*v*1.25-.55*v),e=tall*.07*Math.sin(v*6.5+k);
      P.push(Math.cos(a)*out+Math.cos(b)*c+Math.cos(b2)*e+Math.cos(g)*r,tall*v*(1-.1*v*v),Math.sin(a)*out+Math.sin(b)*c+Math.sin(b2)*e+Math.sin(g)*r);U.push(j/M,Math.min(.99,v*(.72+.28*tall)));
      if(y<N&&j<M){const q=n0+y*(M+1)+j;X.push(q,q+M+1,q+1,q+1,q+M+1,q+M+2)}}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(X);g.computeVertexNormals();
    // the seam of each tongue: both edges get the same normal, or a line shows
    const n=g.attributes.normal,s=V(),w=V();for(let q=0;q<n.count;q+=M+1){s.fromBufferAttribute(n,q).add(w.fromBufferAttribute(n,q+M)).normalize();n.setXYZ(q,s.x,s.y,s.z);n.setXYZ(q+M,s.x,s.y,s.z)}return g}),
  // its colors from foot to tip, each one licking up into the next
  MFIRE=each({e:['#ffd257','#ff9a22','#f4560f','#c9260a'],d:['#3d0f8f','#7a22dc','#c98cff','#7a1fd8']},C=>{const t=canvasTex(128,(x,n)=>{x.fillStyle=C[0];x.fillRect(0,0,n,n);x.filter='blur(5px)';for(const[i,at]of[[1,.17],[2,.42],[3,.72]]){x.fillStyle=C[i];x.beginPath();x.moveTo(-20,-20);for(let u=-20;u<=n+20;u+=4)x.lineTo(u,n*(1-at-.085*Math.sin(u/n*TAU*2+i*2)-.04*Math.sin(u/n*TAU*3+i)));x.lineTo(n+20,-20);x.fill()}x.filter='none'});return new T.MeshStandardMaterial({map:t,color:'#8a8a8a',emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.8,roughness:1,side:T.DoubleSide})});

export default E=>{const{MATES,add,later,HOME,HOMEZ,put,here,squash,shake,heat,clip,seek}=E,I=MATES[0],h=V(HOME,0,HOMEZ);
  // moves it: f(seconds) until it says that it is there
  const go=(f,fade)=>add(new T.Object3D(),q=>{if(E.dead()){E.show(true);put()}else if(f(q.t))return true;squash();I.lift();heat();E.cut();E.home(fade);return false});
  // where it stands, which way it looks, and the way home: d all of it, f its direction, s its side
  const start=()=>{const o=here(),p=o.p.setY(0),d=h.clone().sub(p),len=Math.max(.01,d.length()),f=d.clone().divideScalar(len),a=wrap(o.a);put(p.x,p.z,a);return{p,d,len,f,s:V(-f.z,0,f.x),a}};
  // small things that fly off and fall: g, m: their shape and material, up: how fast they rise, fall: how hard they are pulled down
  function bits(p,n,g,m,size,out,up,fall=9,o={}){for(let i=0;i<n;i++){const b=new T.Mesh(Array.isArray(g)?g[i%g.length]:g,Array.isArray(m)?m[i%m.length]:m),a=Math.random()*TAU,k=size*rr(.55,1.35),v=V(Math.cos(a)*out*rr(.4,1.2),up*rr(.5,1.15),Math.sin(a)*out*rr(.4,1.2)),w=V(rnd(14),rnd(14),rnd(14)),life=rr(.7,1.1)*(o.life||1);b.castShadow=!o.light;b.position.copy(p).add(V(rnd(.2),rnd(o.tall||.06),rnd(.2)));
    add(b,(q,dt)=>{v.y-=fall*dt;if(o.drag)v.multiplyScalar(1-o.drag*dt);b.position.addScaledVector(v,dt);if(b.position.y<k*.4&&v.y<0){b.position.y=k*.4;v.set(v.x*.4,o.drag?0:-v.y*.25,v.z*.4);w.multiplyScalar(.4)}b.rotation.x+=w.x*dt;b.rotation.y+=w.y*dt;b.rotation.z+=w.z*dt;b.scale.setScalar(k*clamp((life-q.t)*5,.001,1));return q.t<life})}}
  // clouds of dust along the floor, away from p
  function dust(p,n,c,size=.34,out=.7){const t=mist(c);for(let i=0;i<n;i++){const o=sprite(t,false),a=i/n*TAU+rnd(.6),v=V(Math.cos(a)*out,rr(.1,.3),Math.sin(a)*out).multiplyScalar(rr(.6,1.2)),life=rr(.45,.75);o.position.copy(p).add(V(0,.06,0));add(o,(q,dt)=>{v.multiplyScalar(1-2.6*dt);o.position.addScaledVector(v,dt);const k=q.t/life;o.scale.setScalar(size*(.5+k));o.material.opacity=(1-k)**1.3;return k<1})}}
  // one lick of fire: it leaps up, leans and shrinks away. v: how it moves, turn: which way its point is
  function flame(p,size,C,life=.4,v=V(0,.5,0),turn=rnd(.5),flies=false){const o=sprite(flies?tail(C):lick(C),false),w=rr(9,14),f0=rnd(6),flip=Math.random()<.5?-1:1;o.renderOrder=5;o.position.copy(p);o.position.y=Math.max(p.y,size*(flies?.2:.45));o.material.rotation=turn;add(o,(q,dt)=>{const k=q.t/life,g=Math.sin(Math.PI*Math.min(1,k*.92+.08)**.6);o.position.addScaledVector(v,dt);o.material.rotation=turn+.16*Math.sin(q.t*w+f0);o.scale.set(size*g*(.72+.1*Math.sin(q.t*w*1.3))*flip,size*g*(1+.12*Math.sin(q.t*w+f0)),1);return k<1})}
  // a fire that stands on the floor or flies: it shoots up, sways and draws itself thin, its tips swinging most, and sinks into itself again. v: how it moves
  function blaze(p,size,m,life=.6,v=null){const o=new T.Mesh(GFIRE[Math.random()*4|0],m),w=rr(9,13),f0=rnd(6),y0=rnd(TAU),at=p.clone(),R=new T.Matrix4();o.matrixAutoUpdate=false;o.matrix.makeScale(.001,.001,.001).setPosition(at);
    add(o,(q,dt)=>{const k=q.t/life,g=EO(Math.min(1,k*4))*(1-sstep(k,.4,1)),f=1+.16*Math.sin(q.t*w*1.5+f0),e=size*Math.max(.001,g),b=e*(.7+.3*g)/Math.sqrt(f),h=e*f;if(v)at.addScaledVector(v,dt);
      o.matrix.set(b,h*.34*Math.sin(q.t*w+f0),0,at.x,0,h,0,at.y,0,h*.3*Math.sin(q.t*w*.8+f0*2),b,at.z,0,0,0,1).multiply(R.makeRotationY(y0+q.t*1.5));o.matrixWorldNeedsUpdate=true;return k<1})}
  // a small cloud that swells and thins out
  function puff(p,size,t,life,v,a=1){const o=sprite(t,false),f0=rnd(6);o.renderOrder=5;o.position.copy(p);add(o,(q,dt)=>{const k=q.t/life;v.multiplyScalar(1-1.6*dt);o.position.addScaledVector(v,dt);o.material.rotation=f0;o.scale.setScalar(size*(.45+.75*EO(k)));o.material.opacity=a*Math.min(1,k*8)*(1-k*k);return k<1})}
  // a thin rope through the points that at() gives, as many as it likes, drawn anew for every picture
  function rope(R,mat=MVINE){const N=40,M=6,n=(N+1)*(M+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[],g=new T.BufferGeometry();for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const v=i*(M+1)+j;uv[v*2]=j/M;uv[v*2+1]=i*.4;if(i<N&&j<M)ix.push(v,v+M+1,v+1,v+1,v+M+1,v+M+2)}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);const m=new T.Mesh(g,mat);m.castShadow=true;m.frustumCulled=false;const X=V(),Y=V(),D=V(),Z=V(0,0,1);
    return{m,g,set(at){const P=Array.from({length:N+1},(_,i)=>at(i/N));for(let i=0;i<=N;i++){D.subVectors(P[Math.min(N,i+1)],P[Math.max(0,i-1)]).normalize();X.crossVectors(D,Z).normalize();Y.crossVectors(D,X);const r=R*(1-.35*i/N)*(i===N?.15:1);for(let j=0;j<=M;j++){const a=j/M*TAU,v=(i*(M+1)+j)*3,c=Math.cos(a)*r,s=Math.sin(a)*r;pos[v]=P[i].x+X.x*c+Y.x*s;pos[v+1]=P[i].y+X.y*c+Y.y*s;pos[v+2]=P[i].z+X.z*c+Y.z*s}}g.attributes.position.needsUpdate=true;g.computeVertexNormals()}}}
  const soil=r=>of(SOIL,r,'g');
  return{tools:{go,start,bits,dust,flame,blaze,puff,rope,soil,GLEAF,MLEAF,MFIRE,GDROP,GROCK,GPAGE,MPAPER,MSOIL,puffTex},   // for the captains' ways (capways.js)
    /* The slime gathers itself and goes home in one big bounce, arms in the air */
    bounce(r){const{p,d,a}=start(),GO=.24,LAND=.84,END=1.38,m=of(MGOO,r,'g'),c=of(GOO,r,'g');clip('gloop',.12);seek(.16);
      later(GO,()=>{bits(p,8,GDROP,m,.1,1.1,2.4);dust(p,5,soil(r),.4,.8)});later(LAND,()=>{bits(h,12,GDROP,m,.12,1.5,2.6);dust(h,8,soil(r),.5,1.1);shake(.06)});let drop=GO;
      go(t=>{const u=clamp((t-GO)/(LAND-GO),0,1),up=4*u*(1-u)*(.9+.12*d.length()),z=t-LAND,q=p.clone().addScaledVector(d,u);
        seek(t<GO?.16+t*.75:t<LAND?mix(.36,.55,Math.min(1,u*3))+.2*sstep(u,.72,1):Math.min(1.88,z<.12?.8+z*3.6:1.232+(z-.12)*1.6));put(q.x,q.z,a*(1-soft(u)));
        const b=z>0?.1*Math.exp(-5*z)*Math.sin(z*19):0,k=1+.13*Math.sin(Math.PI*u)*(u<.5?1:.5)+b;I.lift(0,up,0);squash(1/Math.sqrt(k),k,1/Math.sqrt(k),0);
        if(u>0&&u<.85&&t>drop){drop=t+.075;const g=new T.Mesh(GDROP,m),y=q.clone().setY(up+.15),s=rr(.05,.09);g.castShadow=true;let v=0;add(g,(e,dt)=>{v-=8*dt;y.y+=v*dt;g.position.copy(y);g.scale.set(s,s*1.3,s);return y.y>.03})}
        return t<END},.3)},
    /* The wolf wheels round at a run, gallops home, rounds its own place and slows down into it, so that it stands there facing the team again */
    // o: a captain's own clips [name, how far it goes in a metre, its length], for the run and for the last steps, and what his feet leave behind
    gallop(r,o={}){const RUN=o.run||['gallop',.235,.43],TROT=o.trot||['trot',.17,.6],{p,a}=start(),T1=1.42,END=1.5,R=clamp((Math.min(9,...MATES.slice(1).map(q=>Math.abs(q.at(0).z-h.z)))-.85)/2,.17,.55),D=(.55-R)*1.85,c=soil(r),out=D>.35?1:-1,lat=V(0,0,h.z>.2?out:h.z<-.2?-out:p.z>h.z?1:-1),C=h.clone().add(V(-D,0,0)),E=C.clone().addScaledVector(lat,2*R),A=p.clone().addScaledVector(lat,Math.min(.9,1.7*R)),B=E.clone().add(V(1.7,0,0));clip(RUN[0],.14);
      // the path: a curve that starts sideways, so that the wolf runs into the turn and never spins on the spot, then half a circle and the last steps forward. D: where the pack stands close (upright phones) it turns tighter, that far behind the row, or it would run through its neighbors. S: its points with the way run up to each
      const at=u=>{if(u>.9)return C.clone().lerp(h,(u-.9)*10);if(u>.65){const g=(u-.65)*4*Math.PI;return C.clone().add(V(-Math.sin(g)*R,0,lat.z*R*(1+Math.cos(g))))}const k=u/.65,v=1-k;return p.clone().multiplyScalar(v*v*v).addScaledVector(A,3*v*v*k).addScaledVector(B,3*v*k*k).addScaledVector(E,k*k*k)},S=[[0,p.clone()]];
      for(let i=1;i<=60;i++){const q=at(i/60);S.push([S[i-1][0]+q.distanceTo(S[i-1][1]),q])}
      const L=S[60][0],along=w=>{let i=1;while(i<60&&S[i][0]<w)i++;return S[i-1][1].clone().lerp(S[i][1],clamp((w-S[i-1][0])/(S[i][0]-S[i-1][0]),0,1))};
      // the way run by the time: off quickly, an even run, and slower and slower over the last third
      const UP=.1,DN=.38,run=x=>(x<UP?x*x/2/UP:x<1-DN?x-UP/2:1-UP/2-DN/2-(1-x)**2/2/DN)/(1-UP/2-DN/2);
      const kick=o.step||((q,n)=>{dust(q,n,c,.32,.8);bits(q,n-1,GROCK,of(MSOIL,r,'g'),.035,.9,1.5)});let step=.08,face=a,was=a,lean=0,last=0,gait=0;
      go(t=>{const x=clamp(t/T1,0,1),w=L*run(x),q=along(w),n=along(Math.min(L,w+.06)).sub(along(Math.max(0,w-.06))),dt=Math.max(.001,t-last);
        // it turns after its nose, never faster than a wolf can
        face+=clamp(wrap((x<1?Math.atan2(-n.z,n.x):0)-face),-9.5*dt,9.5*dt);
        const v=wrap(face-was)/dt;was=face;last=t;lean+=(clamp(v*.025,-.17,.17)*Math.cos(face)*(1-sstep(x,.8,1))-lean)*(1-Math.exp(-13*dt));
        // a gallop, a few steps at a trot, and it stands before the last bit of the way is done: its legs never wait in mid stride
        if(x>=.86){if(gait<2){gait=2;clip('idle',.26)}}else if(x>=.66){if(!gait){gait=1;clip(TROT[0],.15)}seek((w*TROT[1]+t*.35)%TROT[2])}else seek((w*RUN[1]+.12*x)%RUN[2]);
        put(q.x,q.z,face);I.lift(0,0,0,lean);if(t>step&&x<.86){step=t+.12;kick(q,x<.6?4:2)}return t<END},.3)},
    /* The treant takes hold of a vine and swings home on it */
    vine(r){const{p,d,s,a,f}=start(),GRAB=.3,OFF=.84,DOWN=1.06,END=1.46,TOP=4.6,UP=6,c=soil(r),A=p.clone().addScaledVector(d,.5).setY(TOP),R=rope(.05),was=V(),over=p.clone().addScaledVector(f,.1).setY(I.h*1.2),hand=t=>over.clone().lerp(E.bone('pR_Hand').lerp(E.bone('pL_Hand'),.35),sstep(t,GRAB-.12,GRAB+.02));clip('timber',.18);seek(.05);
      const swing=t=>{const k=clamp((t-GRAB)/(OFF-GRAB),0,1);return(1-Math.cos(Math.PI*.74*k))/2};
      // from its branch, far above (UP: beyond the top of an upright phone too), to his hands and a little further; it comes down to him, and the whole of it is drawn up again once he has let go
      add(R.m,q=>{const t=q.t,on=EO(clamp(t/GRAB,0,1)),off=sstep(t,OFF+.05,OFF+.5),high=Math.max(UP*(1-on),(UP+3.4)*off);if(t<OFF)was.copy(hand(t));const e=was.clone();if(t>=OFF)e.addScaledVector(d,-.28*Math.sin((t-OFF)*4));const B=A.clone().lerp(e,Math.max(.02,on)),v=B.clone().sub(A),L=v.length();v.normalize();
        R.set(u=>{if(u<.4)return A.clone().addScaledVector(v,UP*(u/.4-1)).add(V(0,high,0));const w=(u-.4)/.6*1.1,z=Math.max(0,w-1)*L,x=A.clone().addScaledVector(v,w*L);x.addScaledVector(d,-z*.3*Math.cos(t*5)).addScaledVector(s,.05*Math.sin(w*9+t*3)*Math.sin(Math.PI*Math.min(1,w)));x.y+=high;return x});R.m.visible=off<1;if(off>=1){R.g.dispose();return false}return true});
      for(let i=0;i<7;i++)add((()=>{const m=new T.Mesh(GLEAF,MLEAF);m.castShadow=true;m.scale.setScalar(rr(.2,.3));return m})(),(u=>{const w=.35+i*.1,f0=rnd(6);return function(q){const e=was.lengthSq()?was:over,b=EO(clamp(q.t/GRAB,0,1)),off=sstep(q.t,OFF+.05,OFF+.5),m=this.o;m.position.copy(A).lerp(e,w*Math.max(.02,b)).add(V(rnd(.004),Math.max(UP*(1-b),(UP+3.4)*off),(i%2?.1:-.1)));m.rotation.set(1.2*(i%2?1:-1),f0,.5*Math.sin(q.t*6+f0));return off<1}})());
      later(GRAB+.04,()=>{dust(p,6,c,.4,.8);bits(p,6,GROCK,of(MSOIL,r,'g'),.045,.9,1.7)});later(DOWN,()=>{dust(h,8,c,.48,1.1);bits(h,8,GROCK,of(MSOIL,r,'g'),.05,1.2,1.9);bits(h.clone().setY(I.h*.7),9,GLEAF,MLEAF,.13,1.1,1.6,2.4,{drag:2,tall:.6,life:1.4});shake(.1)});
      go(t=>{const x=clamp((t-OFF)/(DOWN-OFF),0,1),k=t<OFF?swing(t):mix(swing(OFF),1,x),q=p.clone().addScaledVector(d,k),hoist=sstep(t,GRAB,GRAB+.16),y=t<OFF?(.34+.5*(2*k-1)**2)*hoist:(.34+.5*(2*swing(OFF)-1)**2)*(1-x*x)+.5*x*(1-x),z=t-DOWN;
        seek(t<GRAB?.05+t*1.5:t<OFF?.5+.18*k:t<DOWN?.68-.3*x:Math.max(0,.38-z*1.4));put(q.x,q.z,a*(1-soft(k)));I.lift(0,y,0);if(z>0){const b=.08*Math.exp(-8*z)*Math.sin(z*20);squash(1+b*.5,1-b,1+b*.5,0)}return t<END},.3)},
    /* The owl flies home in a high loop, once all the way round */
    loop(r){const{p,d,s,a}=start(),END=1.62,DOWN=1.36,m=of(MQUILL,r,'g'),side=s.z*p.z>0?-1:1,turn=side*Math.sign(s.z||1),c=soil(r);clip('run',.12);dust(p,6,c,.42,1);bits(p.clone().setY(I.h*.5),5,GLEAF,m,.15,1,1.3,2,{drag:2.2,tall:.5,life:1.4});let shed=.2;
      go(t=>{const k=clamp((t-.06)/(DOWN-.06),0,1),e=soft(k),q=p.clone().addScaledVector(d,e).addScaledVector(s,side*.85*Math.sin(Math.PI*soft(k))),up=1.5*Math.sin(Math.PI*k**.8),y=soft(clamp((k-.06)/.9,0,1));put(q.x,q.z,a*(1-e)+turn*TAU*y);I.lift(0,up,0);
        if(t>shed&&k<.9){shed=t+.13;bits(q.clone().setY(up+I.h*.5),1,GLEAF,m,.13,.4,.3,1.6,{drag:1.8,life:1.5,light:1})}return t<END},.3);later(DOWN-.06,()=>dust(h,8,c,.44,1.2))},
    /* The golem comes apart, its stones tumble home and pile up into it again */
    stones(r){const{p,d,s,a}=start(),H=I.h,M=of(MSTONE,r,'a'),c=soil(r),APART=[.06,.36],IN=[.9,1.26],END=1.55,rim='#'+new T.Color(of(STONE,r,'a')).lerp(new T.Color('#ffffff'),.35).getHexString();let HI=H;clip('idle',.2);
      later(.001,()=>{const B=I.points(700).map(q=>q.sub(p)).filter(q=>q.y>.05),top=B.slice().sort((x,y)=>y.y-x.y),low=B.slice().sort((x,y)=>x.y-y.y),n=Math.min(44,B.length),st=B.length/n,ca=Math.cos(-a),sa=Math.sin(-a);if(!n)return;HI=Math.max(H*.6,top[0].y);
        for(let i=0;i<n;i++){const x=top[i*st|0].clone().multiplyScalar(.9),w=low[i*st|0],z=V(w.x*ca+w.z*sa,w.y,-w.x*sa+w.z*ca).multiplyScalar(.9).add(h),big=rr(.075,.15)*(i%5?1:1.5),m=new T.Mesh(GROCK[i%3],M[i%3]),t0=APART[0]+(APART[1]-APART[0])*(1-x.y/HI)*.9,fall=Math.sqrt(2*Math.max(.02,x.y-big*.7)/11),t1=IN[0]+(IN[1]-IN[0])*(w.y/HI)*.9,L=rnd(1.9)+(x.x*s.x+x.z*s.z)*.8,A=x.clone().add(p),f0=V(rnd(6),rnd(6),rnd(6)),hop=rr(.12,.42),lag=rr(0,.16),n2=1+i%2,ax=V(s.x,0,s.z);m.castShadow=m.receiveShadow=true;m.rotation.set(f0.x,f0.y,f0.z);const q0=m.quaternion.clone(),qt=new T.Quaternion();
          add(m,q=>{const t=q.t-t0;m.visible=t>0;if(t<=0)return true;const a1=t0+fall+lag,b1=t1-.2;let y,k=clamp((q.t-a1+.08)/(b1-a1+.08),0,1);k=soft(k);
            if(q.t<a1)y=Math.max(big*.7,A.y-5.5*t*t);else{const v=clamp((q.t-a1)/(b1-a1),0,1);y=big*.7+hop*Math.abs(Math.sin(v*Math.PI*n2))*(1-v*.5)}
            m.position.copy(p).addScaledVector(d,k).add(V(x.x,0,x.z).multiplyScalar(1-k)).addScaledVector(s,L*Math.sin(Math.PI*Math.min(1,k*.9+.02)));m.position.y=y;
            const e=clamp((q.t-b1)/.2,0,1);if(e>0){m.position.lerp(z,soft(e));m.position.y=mix(big*.7,z.y,EO(e))}
            qt.setFromAxisAngle(ax,-(k*d.length()/big)*.55);m.quaternion.copy(qt).multiply(q0);m.scale.setScalar(big*Math.min(1,t*12)*(1-.6*sstep(q.t,t1+.02,t1+.14)));return q.t<t1+.14})}});
      const cut=y=>E.cut(y,.2,.05,7,rim);let part=0;later(.1,()=>{dust(p,9,c,.5,1);shake(.07)});for(let i=0;i<4;i++)later(.45+i*.11,()=>{dust(p.clone().addScaledVector(d,.2+i*.2).addScaledVector(s,rnd(.8)),3,c,.34,.5)});later(IN[1]+.02,()=>{dust(h,9,c,.5,1.2);shake(.1)});
      go(t=>{if(t<APART[1]+.06)cut(HI*(1.15-1.3*clamp((t-APART[0])/(APART[1]-APART[0]),0,1)));else if(t<IN[0]){if(!part){part=1;E.show(false);cut(-.3)}}else{if(part<2){part=2;put(HOME,HOMEZ,0);E.show(true)}if(t<IN[1]+.08)cut(HI*(1.25*clamp((t-IN[0])/(IN[1]-IN[0]),0,1)-.1));else{E.cut();const z=t-IN[1]-.08,b=.06*Math.exp(-9*z)*Math.sin(z*26);squash(1+b*.5,1-b,1+b*.5,0)}}return t<END},.3)},
    /* The imp blows itself off the floor with a burst of fire and beats its wings home through the air, its eyes on the team, while the fire runs after it
       over the floor and flares up round it as it lands. It never leaves the eye */
    fire(r){const{p,d,len,s,a}=start(),M=of(MFIRE,r,'e'),C=of(FIRE,r,'e'),G=new T.Color(C[1]),c=soil(r),GO=.16,LAND=1.0,END=1.42,side=s.z*p.z>0?-1:1;clip('run',.14);
      const pt=u=>p.clone().addScaledVector(d,u).addScaledVector(s,side*.22*Math.sin(Math.PI*u)),ring=(q,n,R,size,life)=>{for(let i=0;i<n;i++){const g=i*TAU/n+.3;later(i%2*.05,()=>blaze(q.clone().add(V(Math.cos(g)*R,0,Math.sin(g)*R)),size*rr(.8,1.15),M,life*rr(.85,1.15)))}};
      later(GO-.06,()=>{ring(p,7,.42,.62,.62);blaze(p,.9,M,.5);dust(p,8,c,.42,1.1);shake(.05)});
      const n=Math.max(5,Math.round(len*2.4));for(let i=1;i<n;i++)later(GO+.1+(LAND-GO-.12)*i/n,()=>blaze(pt(i/n).addScaledVector(s,rnd(.16)),rr(.42,.66),M,rr(.5,.68)));
      later(LAND-.05,()=>{ring(h,8,.5,.66,.7);dust(h,8,c,.44,1.2);shake(.07)});let ember=GO;
      go(t=>{const u=clamp((t-GO)/(LAND-GO),0,1),e=mix(u,soft(u),.75),q=pt(e),z=t-LAND;seek(t<LAND?(.05+t*1.5)%1:Math.min(.98,(.05+LAND*1.5)%1+z*.5));put(q.x,q.z,a*(1-soft(u)));I.lift(0,2.9*u*(1-u)*(1.15-.3*u),0,side*.12*Math.sin(TAU*u));
        heat(G.r,G.g,G.b,.32*(sstep(t,.05,GO+.08)*(1-sstep(t,.4,.8))+sstep(t,LAND-.05,LAND+.05)*(1-sstep(t,LAND+.1,END))));
        if(u>0&&u<.8&&t>ember){ember=t+.07;const y=2.9*u*(1-u);blaze(q.clone().setY(Math.max(.05,y-.05)),rr(.2,.32),M,.34,V(rnd(.3),.15,rnd(.3)))}
        if(z>0){const b=.07*Math.exp(-9*z)*Math.sin(z*24);squash(1+b*.5,1-b,1+b*.5,0)}return t<END},.3)},
    /* The drake rears up, breathes at the floor before its feet, and the blast throws it home */
    blast(r){const{p,d,len,f,a}=start(),C=of(BREATH,r,'e'),GO=.3,LAND=.94,END=1.42,soft_=r!=='e',c=soil(r),t1=puffTex(C[0],C[1]),t2=puffTex(C[1],C[2]);clip('breath',.14);seek(.42);
      const aim=p.clone().addScaledVector(f,-.12),lickOr=(q,size,life,v,turn)=>soft_||Math.random()<.3?puff(q,size*.85,Math.random()<.5?t1:t2,life,v):flame(q,size,C,life,v,turn);
      later(LAND,()=>{dust(h,8,c,.46,1.2);shake(.05)});
      // it bursts on the floor under its jaws: a crown of fire (or water, frost, light) that leaps up and out on all sides
      later(GO,()=>{shake(.1);dust(p,9,c,.55,1.6);bits(p,9,GROCK,of(MSOIL,r,'e'),.05,1.7,2.4);for(let i=0;i<20;i++){const g=(i+rr(-.3,.3))/20*TAU,o=rr(1.3,2.7),v=V(Math.cos(g)*o,rr(.5,1.5),Math.sin(g)*o);lickOr(aim.clone().add(V(Math.cos(g)*.12,.16,Math.sin(g)*.12)),rr(.55,.95),rr(.34,.52),v)}});
      for(let i=0;i<10;i++)later(GO+.04+i*.018,()=>{const g=rnd(TAU),o=rr(.3,1);lickOr(aim.clone().add(V(rnd(.3),.2,rnd(.3))),rr(.6,.9),rr(.34,.5),V(Math.cos(g)*o,rr(1,2.1),Math.sin(g)*o))});
      for(let i=0;i<6;i++)later(GO-.07+i*.02,()=>{const o=E.bone('wJaw'),v=aim.clone().setY(.1).sub(o).multiplyScalar(6);lickOr(o,rr(.28,.4),.2,v)});
      go(t=>{const u=clamp((t-GO)/(LAND-GO),0,1),e=mix(EO(u),u,.45),q=p.clone().addScaledVector(d,e),up=4*u*(1-u)*.78,z=t-LAND;seek(t<GO?.42+t*1.35:t<LAND?1.02+u*.55:Math.min(2.5,1.7+z*1.7));put(q.x,q.z,a*(1-soft(u)));I.lift(0,up,0);
        if(z>0){const b=.06*Math.exp(-9*z)*Math.sin(z*24);squash(1+b*.5,1-b,1+b*.5,0)}return t<END},.3)},
    /* The crab scuttles home sideways, both claws up */
    scuttle(r){const{p,d,len,f,s,a}=start(),c=soil(r),GO=.14,TIME=clamp(.5+len*.12,.75,1.05),STOP=GO+TIME,END=STOP+.34,to=Math.atan2(-f.z,f.x),k0=wrap(to+Math.PI/2-a),k1=wrap(to-Math.PI/2-a),side=a+(Math.abs(k0)<Math.abs(k1)?k0:k1);clip('scuttle',.14);let n=0,step=GO;const way=Math.sin(side)*f.x+Math.cos(side)*f.z>0?-1:1;
      go(t=>{const k=clamp((t-GO)/TIME,0,1),e=mix(k,soft(k),.7),q=p.clone().addScaledVector(d,e).addScaledVector(s,.12*Math.sin(k*TAU*1.5)*Math.sin(Math.PI*k)),y=sstep(t,.02,GO+.14)*(1-sstep(t,STOP-.12,STOP+.12)),i=mix(a,0,sstep(t,STOP-.12,STOP+.12));seek(((way*t*1.5)%.72+.72)%.72);put(q.x,q.z,mix(i,side,y));I.lift(0,.05*Math.abs(Math.sin(k*len*5))*Math.sin(Math.PI*k),0);
        if(k>0&&k<.95&&t>step){step=t+.09;dust(q.clone().addScaledVector(s,n++%2?.3:-.3),2,c,.3,.4);if(n%2)bits(q,2,GROCK,of(MSOIL,r,'t'),.03,.7,1.3)}return t<END},.26);later(STOP,()=>dust(h,6,c,.4,.9))},
    /* The wisp flares up, shoots home as a comet with a long tail of fire, and swings in */
    comet(r){const{p,d,len,s,a}=start(),C=of(WISP,r,'a'),GO=.24,HIT=.8,END=1.3,side=s.z*p.z>0?-1:1,mid=I.h*.5,G=new T.Color(C[1]);clip('glow',.14);seek(.3);let lit=GO;
      const pt=u=>p.clone().addScaledVector(d,u).addScaledVector(s,side*.5*Math.sin(Math.PI*u)).setY(1.05*Math.sin(Math.PI*u**.85));
      for(let i=0;i<8;i++)later(.05+i*.02,()=>{const g=i*TAU/8;flame(p.clone().add(V(Math.cos(g)*.35,mid*.7,Math.sin(g)*.35)),.5,C,.34,V(Math.cos(g)*.7,.7,Math.sin(g)*.7))});
      go(t=>{const u=clamp((t-GO)/(HIT-GO),0,1),e=mix(u,soft(u),.6),z=clamp((t-HIT)/(END-HIT),0,1),q=pt(e),b=sstep(t,.04,GO);seek(t<GO?.3+t*1.2:t<HIT?.6:Math.min(2.2,.6+z*1.6));heat(G.r*1.5,G.g*1.5,G.b*1.5,.55*b*(1-z));put(q.x,q.z,a*(1-e)+side*TAU*soft(clamp((t-GO*.4)/(END-GO*.4),0,1)));I.lift(0,q.y+.12*Math.sin(Math.PI*z)*(1-z),0);
        for(;u>0&&lit<Math.min(t,HIT);lit+=rr(.005,.011)){const w=clamp((lit-GO)/(HIT-GO),0,1),k=Math.max(0,mix(w,soft(w),.6)-rr(.02,.09)),g=pt(k),on=pt(Math.min(1,k+.04)).sub(g).normalize(),big=Math.random()<.3;flame(g.add(V(rnd(.42),mid*rr(.2,1.4),rnd(.42))),big?rr(.85,1.15):rr(.32,.65),C,rr(.24,.52),on.clone().multiplyScalar(.8),Math.atan2(-on.x,Math.max(.45,on.y-on.z*.35))+rnd(.35),true)}return t<END},.3);
      later(HIT,()=>{for(let i=0;i<9;i++){const g=i*TAU/9;flame(h.clone().add(V(Math.cos(g)*.3,.22,Math.sin(g)*.3)),.46,C,.4,V(Math.cos(g)*1.1,.35,Math.sin(g)*1.1))}dust(h,6,soil(r),.4,1);shake(.05)})},
    /* The specter comes undone into mist, drifts home and gathers itself again */
    mist(r){const{p,d,s,a}=start(),H=I.h,[C,D]=of(GHOST,r,'d'),A=[.04,.52],B=[.78,1.3],END=1.52,N=40,ca=Math.cos(-a),sa=Math.sin(-a);let HI=H*1.05;clip('idle',.2);
      later(.001,()=>{const P=I.points(500).map(q=>q.sub(p)),top=P.slice().sort((x,y)=>y.y-x.y),low=P.slice().sort((x,y)=>x.y-y.y),st=P.length/N;if(!P.length)return;HI=Math.max(H*.7,top[0].y);
        for(let i=0;i<N;i++){const x=top[i*st|0],w=low[i*st|0],z=V(w.x*ca+w.z*sa,w.y,-w.x*sa+w.z*ca).add(h),t0=A[0]+(A[1]-A[0])*(1-x.y/HI)*.9+rnd(.04),t1=B[0]+(B[1]-B[0])*(w.y/HI)*.95+rnd(.03),o=sprite(i%3?curl(i%2?C:D):mist(i%2?C:D),false),size=rr(.24,.46),R=rr(.12,.62)*(i%2?1:-1),rise=rr(.2,1.05),f0=Math.random()*TAU,q0=x.clone().add(p);o.renderOrder=5;
          add(o,q=>{const k=clamp((q.t-t0)/(t1-t0),0,1),e=soft(k),b=Math.sin(Math.PI*k),g=f0+k*6;o.visible=q.t>t0;o.position.lerpVectors(q0,z,e).addScaledVector(s,Math.cos(g)*R*b);o.position.y=mix(o.position.y,rise+.16*Math.sin(g),b*.85);const w=size*(.6+(i%3?1.7:1.4)*b);o.scale.set(w*(i%8<4?1:-1),w*(i%3?.7:.62),1);o.material.rotation=.5*Math.sin(g*.7);o.material.opacity=Math.min(1,k*7)*(1-sstep(k,.9,1))*(i%3?.7:.6);return k<1})}});
      const cut=y=>E.cut(y,.26,.12,8,C);let part=0;
      go(t=>{if(t<A[1]+.06)cut(HI*(1.15-1.35*clamp((t-A[0])/(A[1]-A[0]),0,1)));else if(t<B[0]){if(!part){part=1;E.show(false);cut(-.4)}}else{if(part<2){part=2;put(HOME,HOMEZ,0);E.show(true)}if(t<B[1]+.08)cut(HI*(1.3*clamp((t-B[0])/(B[1]-B[0]),0,1)-.15));else E.cut()}return t<END},.3)},
    /* The paper golem folds itself up, flies home as a paper plane and unfolds again */
    plane(r){const{p,d,s,a,f}=start(),H=I.h,FLY=.42,LAND=1.08,END=1.72,m=new T.Mesh(PLANE.g,PLANE.m),side=s.z*p.z>0?-1:1,c=soil(r);clip('shuffle',.12);seek(.36);m.castShadow=true;
      const leaf=(q,n,tall=.7)=>bits(q,n,GPAGE,MPAPER,.24,1.5,1.7,2.2,{drag:2,tall,life:1.2}),pt=u=>p.clone().addScaledVector(d,u).addScaledVector(s,side*.55*Math.sin(Math.PI*u)).setY(.95+.75*Math.sin(Math.PI*u)-.1*u),D=V(),Q=new T.Quaternion(),X=V(),Y=V(),Z=V(),M=new T.Matrix4();
      later(.2,()=>leaf(p.clone().setY(H*.5),7));later(FLY-.08,()=>leaf(p.clone().setY(.9),12,.5));later(LAND-.02,()=>{leaf(h.clone().setY(.9),12,.5);dust(h,6,c,.4,.9)});let page=0;
      add(m,q=>{const t=q.t,k=clamp((t-FLY)/(LAND-FLY),0,1),u=mix(k,soft(k),.6),e=EO(clamp((t-FLY+.12)/.2,0,1)),o=sstep(t,LAND-.04,LAND+.1);m.visible=e>0&&o<1;m.position.copy(pt(u));D.subVectors(pt(Math.min(1,u+.02)),pt(Math.max(0,u-.02))).normalize();X.copy(D);Z.crossVectors(X,V(0,1,0)).normalize();Y.crossVectors(Z,X);M.makeBasis(X,Y,Z);m.quaternion.setFromRotationMatrix(M).multiply(Q.setFromAxisAngle(V(1,0,0),side*TAU*soft(clamp((k-.12)/.7,0,1))+.5*(1-e)));m.scale.setScalar(1.05*e*(1-o));
        if(k>.05&&k<.9&&t>page){page=t+.09;bits(m.position.clone(),1,GPAGE,MPAPER,.16,.3,.3,1.6,{drag:2,life:1.2,light:1})}return t<LAND+.12});
      let part=0;go(t=>{if(t<FLY){const c=.36+t*1.35;seek(c);put(p.x,p.z,a-spun(c)+spun(.36));const k=1-.55*sstep(t,FLY-.12,FLY);squash(k,k,k,.95*(1-k))}else if(t<LAND){if(!part){part=1;E.show(false)}}else{if(part<2){part=2;E.show(true)}const z=t-LAND,c=1.22+z*1.3,k=.45+.55*EO(clamp(z/.16,0,1));seek(c);put(HOME,HOMEZ,TAU*2-spun(c));squash(k,k,k,.95*(1-k))}return t<END},.3)}
  };
};
