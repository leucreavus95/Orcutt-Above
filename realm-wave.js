/* ================================================================
   A BREAKING WAVE that rolls over the ground (the crab boss's tide, realm-roamzones.js).
     makeWave(at, p, q, heightAt)  a stretch of it, from p to q metres to the side. at(on, off): a place on the ground, on: along its way, off: to the side
       g: what to put in the scene    step(on, rise, t): where its front is now, how far it has risen (0 to 1), seconds    free()
   One curved sheet whose cross-section is drawn below, foam that rolls in front of it and flies off its lip, and the wet foam it leaves behind.
   The shapes move on the graphics card. Here only the height of the ground is looked up, for each column.
   ================================================================ */
import * as THREE from './three.module.min.js';
const {max,min,round,random}=Math,STEP=.45,TALL=3.1,LONG=7;
// the cross-section, from the back foot over the lip to the front foot: [forward, up]. SWELL: where it has not broken yet. CURL: where it falls over
const SWELL=[[-4.4,0],[-3,.24],[-1.8,.62],[-.8,.93],[0,1],[.32,.93],[.46,.8],[.5,.62],[.56,.4],[.78,.16],[1.3,0]],
  CURL=[[-4.4,0],[-3,.22],[-1.8,.6],[-.75,.94],[.25,1.02],[1.15,.9],[1.62,.62],[1.02,.74],[.34,.52],[.42,.2],[1.3,0]];
const line=(P,n)=>{const c=new THREE.SplineCurve(P.map(a=>new THREE.Vector2(a[0],a[1]*TALL)));return Array.from({length:n+1},(_,i)=>{const u=i/n,a=c.getPoint(u),b=c.getTangent(u);return[a.x,a.y,-b.y,b.x]})};
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float lace(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h1(i+g),h1(i+g+7.3))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}`;
const color=c=>({value:new THREE.Color(c)}),COLORS={deep:color('#07476b'),mid:color('#0f86ab'),lit:color('#4fd6d2'),foam:color('#f3fdff'),dim:color('#9fd3e2')};
const HEAD='uniform float uT,uUp;uniform vec3 deep,mid,lit,foam,dim;varying vec3 vP;varying vec2 vN;varying float vEnd;\n';
export function makeWave(at,p,q,heightAt){
  const g=new THREE.Group(),W=q-p,nu=max(3,round(W/STEP)),nv=34,A=line(SWELL,nv),B=line(CURL,nv),u={uT:{value:0},uUp:{value:0},uW:{value:W},uSeed:{value:p*1.7},side:{value:new THREE.Vector2()},way:{value:new THREE.Vector2()},...COLORS};
  {const[a,b]=at(0,0),[c,d]=at(1,0),[e,f]=at(0,1);u.way.value.set(c-a,d-b);u.side.value.set(e-a,f-b)}
  const make=(n,o)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:HEAD+NOISE+n,fragmentShader:HEAD+NOISE+o+'\n',side:THREE.DoubleSide});
  /* the water itself. Every point: place = the middle of its column on the ground (moved below), a and b = where the two shapes have it */
  const N=(nu+1)*(nv+1),pos=new Float32Array(N*3),a=new Float32Array(N*4),b=new Float32Array(N*4),uv=new Float32Array(N*2),I=[];let k=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){a.set(A[j],k*4);b.set(B[j],k*4);uv.set([W*i/nu,j/nv],k*2);if(i<nu&&j<nv)I.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('a',new THREE.BufferAttribute(a,4));geo.setAttribute('b',new THREE.BufferAttribute(b,4));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(I);
  const SHAPE=`uniform float uW,uSeed;uniform vec2 side,way;
    // how far it has fallen over at this place, and how high it stands: it sinks to nothing at both ends
    float curl(float o){return smoothstep(.12,.6,ns(vec2(o*.28+uSeed,uT*.55))*.75+uUp*.35)*smoothstep(.2,2.2,min(o,uW-o));}
    float tip(float o){return pow(smoothstep(-.1,min(3.2,uW*.45),min(o,uW-o)),.55);}
    float high(float o){return uUp*tip(o)*(.86+.24*ns(vec2(o*.42+uSeed+9.,uT*.5)));}\n`;
  const water=new THREE.Mesh(geo,make(SHAPE+`attribute vec4 a,b;varying vec2 vUv;varying float vC;void main(){float o=uv.x,c=curl(o),h=high(o);vec4 s=mix(a,b,c);s.x+=(ns(vec2(o*.5+uSeed,uT*.4))-.5)*.7-(1.-tip(o))*.9;vUv=uv;vC=c;vEnd=min(o,uW-o);
      vec3 w=position+vec3(way.x,0,way.y)*s.x*mix(.5,1.,uUp);w.y+=s.y*h;vP=vec3(o+uSeed*3.,s.y*h,s.x);vN=normalize(s.zw);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    `varying vec2 vUv;varying float vC;void main(){float v=vUv.y,o=vP.x,y=vP.y/${TALL.toFixed(1)},face=smoothstep(.56,.62,v),n=ns(vec2(o*1.3,uT*1.1)),m=ns(vec2(o*3.4+4.,v*9.-uT*2.2));
      // light comes through the thin water up at the lip
      vec3 c=mix(deep,mid,smoothstep(.05,.5,y+n*.12));c=mix(c,lit,smoothstep(.5,.92,y+(m-.5)*.22)*mix(.55,1.,face));
      // the face is drawn upwards in streaks, two tones with a clean edge
      float s=ns(vec2(o*2.6+n*.5,v*5.+uT*1.6)),s2=ns(vec2(o*6.5,v*7.+uT*2.6));c=mix(c,mix(mid,lit,.55),face*smoothstep(.56,.6,s)*.6);c=mix(c,lit,face*smoothstep(.72,.75,s2)*.7);c*=mix(1.,.72,face*smoothstep(.85,.62,v)*smoothstep(.35,.8,vC));
      // the back: long lines of old foam
      float l=lace(vec2(o*.5+n*.5,vP.z*.8+y*1.6+uT*1.2)+(m-.5)*.35);float w=(1.-face)*(1.-smoothstep(.03,.05+.09*n,l))*smoothstep(.35,.6,ns(vec2(o*.45+3.,vP.z*.8+uT*.9)))*smoothstep(.12,.4,v)*.85;
      // white water: on the lip, dripping from it, at the foot and at both ends
      float f1=ns(vec2(o*2.1+n*.6,uT*.9+3.)),f2=ns(vec2(o*6.3,uT*1.5)),top=.565-.035*f2-.1*smoothstep(.35,.9,f1),lip=step(top,v)*step(v,.615+.03*f2),
        run=ns(vec2(o*4.6+7.,uT*.6)),drip=face*step(v,.63+.17*smoothstep(.62,.95,run)+.02*f2)*step(.6,run),foot=step(.955-.09*f1-.05*m,v),end=step(vEnd+(m-.5)*.5+(n-.5)*.5,.42);
      w=max(max(w,lip),max(max(drip,foot),end));
      float sh=ns(vec2(o*2.3,v*16.-uT*1.4))*.6+f2*.4+lip*(top-v)*4.;c=mix(c,mix(dim,foam,smoothstep(.3,.36,sh)),w);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`));
  /* balls of foam: the first ones roll along the foot, the others fly off the lip and fall in front of it */
  const F=round(W*8),D=round(W*6),M=F+D,bp=new Float32Array(M*3),bs=new Float32Array(M*4);for(let i=0;i<M;i++){const o=W*random();bp[i*3]=o;bs.set([o,random(),random(),i<F?0:1],i*4)}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));bg.setAttribute('s',new THREE.BufferAttribute(bs,4));
  const balls=new THREE.Points(bg,make(SHAPE+`attribute vec4 s;uniform float uPx;varying float vS;void main(){float o=s.x,h=high(o)*${TALL.toFixed(1)},c=curl(o),k=fract(uT*mix(1.1,1.25,s.z)+s.y),r;vec2 q;vS=s.z;
      if(s.w<.5){float w=k*6.283;q=vec2(1.15+(s.z-.5)*1.1+cos(w)*.18,.08+.22*s.y*uUp+abs(sin(w))*.3*uUp);r=mix(.1,.3,s.z*s.z)*(.75+.25*sin(w));}
      else{q=vec2(mix(.35,1.5,c)+k*(.6+1.5*s.z),h*mix(.98,.72,c)+k*(1.6+1.6*s.y)-k*k*(h*.75+2.4));r=mix(.05,.17,s.z*s.y+.12*c)*(1.-k*.55)*smoothstep(0.,.12,k);}
      vec3 w=position+vec3(way.x,0,way.y)*q.x;w.y+=max(q.y,.06);vec4 e=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*e;gl_PointSize=uUp*r*2.*uPx*projectionMatrix[1][1]/-e.z;}`,
    `varying float vS;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float z=sqrt(1.-d),l=-p.y*.75-p.x*.25+z*.45;gl_FragColor=vec4(mix(dim,foam,smoothstep(.02,.16,l)),1.);
      #include <colorspace_fragment>
    }`));balls.material.uniforms={...u,uPx:{value:400}};
  /* what it leaves on the ground: water, then a lace of foam that breaks up */
  const mu=max(2,round(W/1.6)),mv=6,tp=new Float32Array((mu+1)*(mv+1)*3),tu=new Float32Array((mu+1)*(mv+1)*2),J=[];k=0;for(let j=0;j<=mv;j++)for(let i=0;i<=mu;i++,k++){tu.set([W*i/mu,j/mv],k*2);if(i<mu&&j<mv)J.push(k,k+mu+1,k+1,k+1,k+mu+1,k+mu+2)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('uv',new THREE.BufferAttribute(tu,2));tg.setIndex(J);
  const tm=make(`uniform float uOn;varying vec2 vUv;varying float vG;uniform float uW;void main(){vUv=uv;vEnd=min(uv.x,uW-uv.x);vG=uOn-uv.y*${LONG.toFixed(1)};gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    `varying vec2 vUv;varying float vG;void main(){vec2 p=vec2(vUv.x,vG);float n=ns(p*1.1),e=smoothstep(0.,.6,vEnd+(n-.5)*.8),l=lace(p*.95+n*.6),w=1.-smoothstep(.0,.02,l-mix(.22,.0,smoothstep(0.,1.,vUv.y))),k=smoothstep(1.,.5,vUv.y+(n-.5)*.3);
      gl_FragColor=vec4(mix(mix(mid,lit,.35),foam,w),e*k*max(w*.85,.42)*uUp);
      #include <colorspace_fragment>
    }`);tm.uniforms={...u,uOn:{value:0}};Object.assign(tm,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const trail=new THREE.Mesh(tg,tm);trail.renderOrder=4;balls.onBeforeRender=r=>{balls.material.uniforms.uPx.value=r.domElement.height/2;balls.material.uniformsNeedUpdate=true};for(const m of[water,balls,trail]){m.frustumCulled=false;g.add(m)}
  const H=new Float32Array(nu+1);
  return{g,step(on,rise,t){u.uT.value=t;u.uUp.value=rise;tm.uniforms.uOn.value=on;
      for(let i=0;i<=nu;i++){const o=p+W*i/nu,[x,z]=at(on,o),y=H[i]=heightAt(x,z)-.05;for(let j=0;j<=nv;j++){const c=(j*(nu+1)+i)*3;pos[c]=x;pos[c+1]=y;pos[c+2]=z}}geo.attributes.position.needsUpdate=true;
      const[x0,z0]=at(on,p),sx=u.side.value.x,sz=u.side.value.y;for(let i=0;i<M;i++){const o=bs[i*4],f=o/W*nu,c=min(nu-1,f|0);bp[i*3]=x0+sx*o;bp[i*3+1]=H[c]+(H[c+1]-H[c])*(f-c);bp[i*3+2]=z0+sz*o}bg.attributes.position.needsUpdate=true;
      let n=0;for(let j=0;j<=mv;j++)for(let i=0;i<=mu;i++){const[x,z]=at(on+.6-LONG*j/mv,p+W*i/mu);tp[n++]=x;tp[n++]=heightAt(x,z)+.1;tp[n++]=z}tg.attributes.position.needsUpdate=true}}}
