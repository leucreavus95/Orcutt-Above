// Kai: water. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,clamp} from '../live-fx.js';
export const GLOW=0x8fe6de;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, others: whoever else it hurts counts too,
// team: it also helps his team, land: which blow makes the battle go on (the first), run: he runs there (reach: how close, go: the last bit during the blow, along path; own: from `out` on he makes his own way home)
export const SKILLS=[{clip:'thrust',beats:[.06,.58],at:1,out:1.0,run:{reach:1.30,go:.42,own:1,path:t=>{const u=clamp(t/.58,0,1);return u<.4?.55*(1-(1-u/.4)**2):u<.8?.55:.55+.45*((u-.8)/.2)}}},{clip:'wave',beats:[.3,.56,1.84,2.12],at:1},{clip:'ward',beats:[.40,.60,1.0]},{clip:'down',beats:[.62]}];
// one look for all his water: deep teal below, clear aqua above, moving streaks, and white foam where the "foam" value is high
const WATER=(o={})=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:o.solid!==false,uniforms:{t:{value:0},k:{value:1},see:{value:o.see??.9},cell:{value:o.cell??1}},
  vertexShader:'attribute float foam;attribute vec2 flow;varying float vF;varying vec2 vQ;varying vec3 vN,vE;void main(){vF=foam;vQ=flow;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vE=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float t,k,see,cell;varying float vF;varying vec2 vQ;varying vec3 vN,vE;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(vN),E=normalize(vE);if(dot(N,E)<0.)N=-N;vec2 q=vec2(vQ.x*7.*cell,vQ.y*4.*cell-t*2.6);float a=n(q)*.6+n(q*2.3+3.)*.4,rimL=pow(1.-max(0.,dot(N,E)),2.2),li=.62+.38*max(0.,dot(N,normalize(vec3(-.35,.75,.55))));
vec3 c=mix(vec3(.012,.115,.155),vec3(.03,.36,.41),smoothstep(0.,.75,vF+a*.25));c=mix(c,vec3(.20,.72,.70),smoothstep(.50,.62,a)*.55*smoothstep(.05,.5,vF));c*=li;c+=vec3(.16,.5,.5)*rimL*.55;
float w=smoothstep(.86,.95,vF+(a-.5)*.75);c=mix(c,vec3(.86,.98,.95),w);float al=k*mix(see,1.,max(w,rimL*.6));gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`});
const put=(m,fn,nu,nv)=>{const G=m.geometry.attributes,o=[0,0,0,0,0,0];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const e=i*(nv+1)+j;fn(i/nu,j/nv,o);G.position.setXYZ(e,o[0],o[1],o[2]);G.foam.setX(e,o[3]);G.flow.setXY(e,o[4],o[5])}for(const k in G)G[k].needsUpdate=true;m.geometry.computeVertexNormals()};
const T_FOAM=dot([[0,'rgba(248,255,252,.95)'],[.45,'rgba(214,246,240,.55)'],[1,'rgba(150,220,220,0)']]),T_MIST=dot([[0,'rgba(190,240,238,.5)'],[.6,'rgba(120,205,210,.2)'],[1,'rgba(80,170,180,0)']]);
const DROP=new T.SphereGeometry(1,10,8),DM=new T.MeshStandardMaterial({color:0x7fdcd9,roughness:.12,metalness:.05,emissive:0x1b6f78,emissiveIntensity:.55});
const PUDG=(()=>{const g=new T.CircleGeometry(1,56),p=g.attributes.position,n=p.count,f=new Float32Array(n),q=new Float32Array(n*2);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),a=Math.atan2(y,x),r=Math.hypot(x,y),k=1+.13*Math.sin(a*3+1)+.08*Math.sin(a*5+2);p.setXYZ(i,x*k,y*k,0);f[i]=r>.5?.78:.3;q[i*2]=x*.6;q[i*2+1]=y*.6}g.rotateX(-Math.PI/2);g.setAttribute('foam',new T.BufferAttribute(f,1));g.setAttribute('flow',new T.BufferAttribute(q,2));return g})();
function sheetOf(nu,nv,mat){const g=new T.BufferGeometry(),n=(nu+1)*(nv+1),ix=[];for(const[k,s]of[['position',3],['foam',1],['flow',2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*s),s));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setIndex(ix);const m=new T.Mesh(g,mat);m.frustumCulled=false;return m}
const WT=.62;
// ---- for the way home
// the swell he surfs home on, cut through from its tail to its toe: a long back, a broad top to stand on, and a lip that curls over in front. Metres along, share of its height
const sst=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const SWELL=new T.CatmullRomCurve3([[-1.25,0],[-.92,.14],[-.60,.60],[-.36,.92],[-.12,1],[.14,1],[.34,1.05],[.52,.97],[.60,.77],[.54,.66],[.43,.66],[.34,.46],[.39,.18],[.58,0]].map(a=>V(a[0],a[1],0)),false,'centripetal').getSpacedPoints(44);
// ---- that was it
export default E=>{const{HOME,HOMEZ,ROWX,FOES,MATES,TG,way,add,later,tipAt,tipDir,butt,sideTip,hitFoe,shake,halo,on,time,here,put:place,clip,home,sound}=E;
  function drops(p,n,sp=2,up=1,dx=0){for(let i=0;i<n;i++){const m=new T.Mesh(DROP,DM),s=.010+.024*Math.random()**2,a=Math.random()*6.283,q=.35+.65*Math.random(),v=V(Math.cos(a)*q+dx,up*(.7+Math.random()*1.1),Math.sin(a)*q).multiplyScalar(sp*(.6+Math.random()*.5));m.position.copy(p);add(m,(f,dt)=>{v.y-=7.5*dt;m.position.addScaledVector(v,dt);const L=v.length();m.scale.set(s,s*(1+Math.min(1.6,L*.35)),s);m.quaternion.setFromUnitVectors(V(0,1,0),v.clone().divideScalar(L||1));return m.position.y>.005&&f.t<1.6})}}
  function foam(p,n,s=.3,out=.7,up=.4){for(let i=0;i<n;i++){const o=sprite(T_FOAM,false),a=i/n*6.283+rnd(.7);o.position.copy(p);const v=V(Math.cos(a)*out,up*(.4+Math.random()),Math.sin(a)*out).multiplyScalar(.6+Math.random()*.7),L=.4+Math.random()*.4,z=s*(.6+Math.random()*.7);add(o,(f,dt)=>{v.multiplyScalar(1-2.4*dt);v.y-=.6*dt;o.position.addScaledVector(v,dt);if(o.position.y<.04)o.position.y=.04;const k=f.t/L;o.scale.setScalar(z*(.5+k*.9));o.material.opacity=.85*(1-k)**1.3;return k<1})}}
  function wetFlash(p,s=.9,life=.16){const o=sprite(T_FOAM);o.position.copy(p);add(o,f=>{const k=f.t/life;o.scale.setScalar(s*(.5+k));o.material.opacity=1-k;return k<1})}
  // a crown of water thrown up where something heavy lands
  function crown(p,R=.5,H=.6,life=.75,tip=0){const N=132,m=sheetOf(N,12,WATER({see:.8,cell:1.4}));m.position.copy(p);m.rotation.z=tip;const C=12,P=Array.from({length:C},(_,i)=>.45+.55*Math.abs(Math.sin(i*2.4+Math.sin(i*1.3)*2)));add(m,f=>{const k=f.t/life,rise=Math.sin(Math.PI*Math.min(1,k**.62)),r=R*(.45+.75*(1-(1-k)**2.5));m.material.uniforms.t.value=f.t;m.material.uniforms.k.value=Math.min(1,(1-k)*2.6);
    // rounded tongues of water, each its own height, leaning outward
    put(m,(u,v,o)=>{const a=u*6.2832,e=u*C,i=Math.round(e)%C,d=Math.abs(e-Math.round(e))*2,w=Math.sqrt(Math.max(0,1-d*d)),pk=.42+(P[i]*.75-.12)*w,h=H*rise*pk*v,q=r*(1+.55*v*v*(.35+k)*(.6+.4*pk));o[0]=Math.cos(a)*q;o[1]=h;o[2]=Math.sin(a)*q;o[3]=.25+.70*v*v;o[4]=u*2;o[5]=v},N,12);return k<1})}
  function wetRing(p,r1,life=.55){const m=sheetOf(72,4,WATER({see:.7,cell:2}));m.position.set(p.x,.012,p.z);add(m,f=>{const k=f.t/life,R=.15+r1*(1-(1-k)**2.6),w=.34*(1-k)+.05;m.material.uniforms.t.value=f.t;m.material.uniforms.k.value=Math.min(1,(1-k)*1.8);put(m,(u,v,o)=>{const a=u*6.283,q=R-w*(1-v);o[0]=Math.cos(a)*q;o[1]=.09*(1-k)*Math.sin(Math.PI*Math.min(1,v*1.1));o[2]=Math.sin(a)*q;o[3]=.3+.68*v;o[4]=u*3;o[5]=v},72,4);return k<1})}
  // soaked: he stands in a puddle and drips
  function soak(F){const L=2.6;const m=new T.Mesh(PUDG.clone(),WATER({see:.75,solid:false}));m.position.copy(F.at(0)).setY(.012);let tk=0;add(m,(f,dt)=>{const s=(.52+F.w)*(1-Math.exp(-f.t*4))*Math.min(1,(L-f.t)/.6);m.scale.set(s,1,s);m.material.uniforms.t.value=f.t*.3;tk+=dt;if(tk>.07){tk=0;const a=Math.random()*6.283,d=new T.Mesh(DROP,DM),y=.5+Math.random()*.55;d.position.copy(F.at(y)).add(V(Math.cos(a)*(.27+F.w),0,Math.sin(a)*(.27+F.w)));let v=0;add(d,(g,e)=>{v+=6*e;d.position.y-=v*e;d.scale.set(.014,.014*(1+v*.5),.014);return d.position.y>.01})}return f.t<L})}
  // Guardian Current's shield for the team: a dome of water with a foaming foot
  function raiseDome(c,me,w){const N=me?60:44,Q=me?18:12,m=sheetOf(N,Q,WATER({see:.2,solid:false,cell:1.1})),s={end:me?2.4:2.2};m.renderOrder=4;add(m,f=>{const a=1-(1-Math.min(1,f.t/.45))**3,out=T.MathUtils.clamp((f.t-s.end)/.35,0,1);m.position.copy(c);m.material.uniforms.t.value=-f.t*.5;m.material.uniforms.k.value=(1-out)*.95;const R=((me?1.02:.92)+w)*(1+.1*out);put(m,(u,v,o)=>{const p=u*6.283,b=(1-v)*Math.PI/2*a+(1-a)*0,c=v*Math.PI/2*a;o[0]=Math.cos(p)*Math.cos(c)*R;o[1]=Math.sin(c)*R*1.62;o[2]=Math.sin(p)*Math.cos(c)*R;o[3]=v<.08?.93:(a<1&&v>.9?.9:.22);o[4]=u*3;o[5]=v*2},N,Q);return out<1})}
  // the water of his spin goes on without him: one whirl leaves the trident for every enemy, waist high when it gets there, and all arrive together
  function swirl(a,F,i,t1){const b=F.at(0).setY(0),side=(b.z-a.z)*.18+(i%2?.16:-.16),turn=i%2?-1:1,H=[.62,.70,.58,.66][i%4],m=[0,1,2].map(j=>{const q=sheetOf(48,4,WATER({see:.66,cell:1.5,solid:false}));q.renderOrder=4;q.j=j;return q});let tk=0;
    m.forEach((q,j)=>add(q,(f,dt)=>{const t=f.t,e=Math.min(1,t/t1),k=e*e*(3-2*e),out=clamp((t-t1)/.42,0,1),g=EO(Math.min(1,.3+e*.9)),R=((.20+.26*g)*(1+.9*out)+F.w*g)*(.86+.13*j);
      q.position.set(a.x+(b.x-a.x)*k,0,a.z+(b.z-a.z)*k+side*Math.sin(Math.PI*k));q.material.uniforms.t.value=t*2.2;q.material.uniforms.k.value=Math.min(1,t*9)*(1-out)**1.2;
      put(q,(s,v,o)=>{const an=turn*(j*2.09+i-t*12+s*4.1),r=R*(.80+.24*s)*(1+.10*v),w=(.06+.07*g)*Math.sin(Math.PI*Math.min(1,s*.95+.03))**.6;o[0]=Math.cos(an)*r;o[2]=Math.sin(an)*r;o[1]=Math.max(.012,H*g*(1-.6*out)*(.12+.30*j+.20*s)+w*(v-.5)*2);o[3]=.32+.62*v;o[4]=s*3;o[5]=v},48,4);
      if(!j&&e<1){tk+=dt;while(tk>.035){tk-=.035;const A=Math.random()*6.283;foam(q.position.clone().add(V(Math.cos(A)*R,.06,Math.sin(A)*R)),1,.2,.3,.25);if(Math.random()<.5)drops(q.position.clone().setY(H*g*.7),1,1.2,.8)}}
      return out<1}))}
  // the lance of water that leaves the prongs, goes straight through the target and bursts out behind it
  function lance(a,d,L,life=.5){const N=30,M=22,m=sheetOf(N,M,WATER({see:.85,cell:1.7})),u=V(0,1,0).cross(d).normalize(),w=d.clone().cross(u);m.renderOrder=5;add(m,f=>{const k=f.t/life,go=EO(Math.min(1,f.t/.11)),tail=T.MathUtils.smoothstep(k,.3,1);m.material.uniforms.t.value=f.t*2.4;m.material.uniforms.k.value=Math.min(1,(1-k)*2.6);
    put(m,(s,v,o)=>{const l=L*(tail*.75+(go-tail*.75)*v),q=v,R=(.055+.20*Math.sin(Math.PI*Math.min(1,q*1.02))**.7*(.5+.5*q))*(1-.45*k)*(1+.14*Math.sin(s*18.85+q*9-f.t*40)),an=s*6.2832+q*3.2-f.t*16;for(let i=0;i<3;i++)o[i]=a.getComponent(i)+d.getComponent(i)*l+(u.getComponent(i)*Math.cos(an)+w.getComponent(i)*Math.sin(an))*R;o[3]=.35+.55*q**3+.3*(1-q)**4;o[4]=s*2.5;o[5]=-q*1.6},N,M);return k<1})}
  // water that winds round the shaft and the prongs while he draws back
  function coil(life){for(let i=0;i<2;i++){const m=sheetOf(46,3,WATER({see:.85,cell:1.6,solid:false})),ph=i*Math.PI;m.renderOrder=4;add(m,f=>{const k=f.t/life;if(!on('thrust')||k>1.05)return false;const a=tipAt(0),d=tipDir(),u=V(0,1,0).cross(d).normalize(),w=d.clone().cross(u);m.material.uniforms.t.value=f.t*2;m.material.uniforms.k.value=Math.min(1,k*4)*Math.min(1,(1.05-k)*8);
    put(m,(s,v,o)=>{const e=s*(.35+.65*Math.min(1,k*1.4)),an=ph+s*7.5-f.t*17,R=(.34-.13*k)*Math.sin(Math.PI*Math.min(1,s*.92+.05))**.6+.05,l=-.62+e*.86+.035*(v-.5)*2;for(let j=0;j<3;j++)o[j]=a.getComponent(j)+d.getComponent(j)*l+(u.getComponent(j)*Math.cos(an)+w.getComponent(j)*Math.sin(an))*R;o[3]=.35+.6*v;o[4]=s*2.4;o[5]=v},46,3);return true})}}
  // the whirl round his shell: two bands of water that climb and widen while he spins, then are drawn in as he kips up
  function whirl(t0,t1){for(let i=0;i<4;i++){const m=sheetOf(64,4,WATER({see:.62,cell:1.5,solid:false})),ph=i*Math.PI/2+.4,yy=.05+.13*i;m.renderOrder=4;add(m,()=>{if(!on('wave'))return false;const t=time(),k=(t-t0)/(t1-t0);if(k<0){m.visible=false;return true}m.visible=true;const al=Math.min(1,k*5)*Math.min(1,(1-k)*6),grow=EO(Math.min(1,k*1.6));m.position.set(HOME,0,HOMEZ);m.material.uniforms.t.value=t*2.2;m.material.uniforms.k.value=al;
    put(m,(s,v,o)=>{const an=ph-t*9.5+s*3.6,R=(.62+.42*grow+.10*i)*(.82+.18*s),W=(.11+.10*grow)*Math.sin(Math.PI*Math.min(1,s*.95+.03))**.6;o[0]=Math.cos(an)*(R+.10*v);o[2]=Math.sin(an)*(R+.10*v);o[1]=yy*(.4+.8*grow)+W*(v-.5)*2+.05*Math.sin(s*9+t*7)+.06;if(o[1]<.012)o[1]=.012;o[3]=.32+.62*v;o[4]=s*3;o[5]=v},64,4);return k<1})}}
  // the current that climbs round him and turns into the shield
  function current(){for(let i=0;i<3;i++){const m=sheetOf(70,4,WATER({see:.8,cell:1.4,solid:false})),ph=i*2.094;m.renderOrder=4;add(m,f=>{const k=f.t/1.25;m.position.set(HOME,0,HOMEZ);m.material.uniforms.t.value=f.t*2;m.material.uniforms.k.value=Math.min(1,k*6)*Math.min(1,(1-k)*3);
    put(m,(s,v,o)=>{const e=Math.min(1,k*1.7),an=ph+s*4.2+f.t*5.5,R=.98-.16*s*e,W=.10*Math.sin(Math.PI*Math.min(1,s*.95+.03))**.6;o[0]=Math.cos(an)*R;o[2]=Math.sin(an)*R;o[1]=.05+1.55*s*e+W*(v-.5)*2;if(o[1]<.012)o[1]=.012;o[3]=.35+.6*v;o[4]=s*3;o[5]=v},70,4);return k<1})}}
  function beat(k,n){const F=TG();
    if(k==='down'){foam(V(HOME+.08,.05,HOMEZ),14,.35,1);shake(.07)}
    if(k==='thrust'&&n===0)coil(.52);
    if(k==='thrust'&&n===1){const d=way(F),p=F.at(.62).addScaledVector(d,-.24),a=tipAt(-.10);a.y=p.y+.03;lance(a,d,2.5,.55);wetFlash(p,1.5,.16);halo(p,1.9,.22);drops(p,26,2.4,.8,.9);foam(p,12,.36,1.2);crown(F.at(0).setY(0),.42,.6,.65);wetRing(F.at(0),1.3,.6);
      later(.08,()=>{const q=F.at(.6).addScaledVector(d,.55);drops(q,22,2.8,.8,1.6);foam(q,10,.4,1.4)});later(.16,()=>crown(F.at(0).addScaledVector(d,1.5),.34,.5,.6));
      hitFoe(F);later(.7,()=>{soak(F)});shake(.1);}
    if(k==='wave'&&n===0){foam(V(HOME,.05,HOMEZ),8,.25,.8);whirl(.5,1.95)}
    if(k==='wave'&&n===1){foam(V(HOME,.05,HOMEZ),12,.32,1.2);drops(V(HOME,.1,HOMEZ),12,1.6);shake(.04)}
    if(k==='wave'&&n===2){foam(V(HOME,.05,HOMEZ),10,.3,1);drops(V(HOME,.1,HOMEZ),12,1.8)}
    if(k==='wave'&&n===3){const p=tipAt(-.05).setY(0);crown(p,.42,.55,.6);wetFlash(p.clone().setY(.3),1.6,.18);drops(p.clone().setY(.15),30,2.8,1.1,.6);foam(p,14,.45,1.5,.8);wetRing(p,1.6,.6);shake(.09);FOES.forEach((Q,i)=>swirl(p,Q,i,WT));
      later(WT,()=>{FOES.forEach((Q,j)=>{const q=Q.at(.5).add(V(-.2,0,0));wetFlash(q,1.3,.17);crown(Q.at(0).setY(0),.46+Q.w*.5,.62+.08*(j%3),.7);drops(q,12,2.8,1.1,.7);foam(q,6,.38,1.3,.6);wetRing(Q.at(0),1.1,.7);hitFoe(Q);later(.3,()=>soak(Q))});shake(.15);})}
    if(k==='ward'&&n===0){for(let i=0;i<3;i++)halo(()=>sideTip(i),.55,.4);halo(()=>tipAt(),.9,.45)}
    if(k==='ward'&&n===1){const p=butt().setY(0);crown(p,.40,.65,.65);wetFlash(p.clone().setY(.15),1.2,.16);drops(p.clone().setY(.1),22,2.2,1.1);foam(p,10,.32,1.2);wetRing(p,2.2,.8);later(.12,()=>wetRing(p,1.5,.7));shake(.07);current()}
    if(k==='ward'&&n===2){MATES.forEach((Q,i)=>later(i*.1,()=>{const c=Q.at(0).setY(0);if(!Q.me){crown(c,.45,.5,.6);foam(c,5,.3,1)}raiseDome(c,Q.me,Q.w)}))}}
  // the ribbon of water behind the prongs
  const RIBBON={thrust:[.46,.66],wave:[.6,2.2]};
  function onUse(k){const w=RIBBON[k];if(!w)return;const N=48,m=sheetOf(N,3,WATER({see:.6,solid:false,cell:1.3})),H=[],life=.24,Q=V();m.renderOrder=3;
    // where the trident was between two pictures: a smooth curve through the moments before and after, so the water stays round at any picture rate
    const past=(x,v,o)=>{const n=H.length-1,i=Math.min(n,Math.floor(x)),u=x-i,g=(j,e)=>H[Math.max(0,Math.min(n,j))].a.getComponent(e)*(1-v)+H[Math.max(0,Math.min(n,j))].b.getComponent(e)*v;for(let e=0;e<3;e++){const p0=g(i-1,e),p1=g(i,e),p2=g(i+1,e),p3=g(i+2,e);o.setComponent(e,p1+.5*u*(p2-p0+u*(2*p0-5*p1+4*p2-p3+u*(3*(p1-p2)+p3-p0))))}return o};
    add(m,(f,dt)=>{const t=time();for(const h of H)h.t+=dt;while(H.length&&H[H.length-1].t>life)H.pop();if(t>w[0]&&t<w[1]){H.unshift({a:tipAt(-.42),b:tipAt(.02),t:0});if(H.length>N)H.pop();if(Math.random()<dt*26)drops(tipAt(),1,.8,.6)}
      m.visible=H.length>2;if(!m.visible)return t<w[1];const U=m.material.uniforms;U.t.value=f.t;put(m,(u,v,o)=>{const n=H.length-1,x=u*n,i=Math.min(n-1,Math.floor(x)),k=Math.min(1,(H[i].t+(H[i+1].t-H[i].t)*(x-i))/life);past(x,.2+(.8*v)*(1-.55*k)+.3*k,Q).toArray(o);o[3]=.35+.6*v*(1-k*.5);o[4]=k;o[5]=v},N,3);U.k.value=.9*Math.max(0,1-H[0].t/life);return true})}
  // ---- the way home: he rams the foot of his trident down, a swell rises under him, and he surfs it home standing side on. There it breaks and he hops off its lip. Same times as his clip (kai.ride.js): ram .30, up .32 to .62, off 1.62, down 1.90
  const SURF=.383;let surf=null;
  function goHome(){const h=here(),p=h.p.setY(0),to=V(HOME,0,HOMEZ),d=to.clone().sub(p),L=d.length();d.normalize();const b=Math.atan2(-d.z,d.x),near=(a,c)=>a+((c-a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI,a1=near(h.a,b-Math.PI/2);
    const z=surf={t:0,p,to,d,L,b,a0:h.a,a1,a2:near(a1,0),q:p.clone(),n:0,w:0,h:0,k:0},m=sheetOf(48,44,WATER({see:.94,cell:1.2}));clip('ride',.16);
    add(m,()=>{const U=m.material.uniforms,t=z.t,rise=sst(t,.32,.62),fall=sst(t,1.62,2.02),wide=.30+.32*rise+.30*fall,len=(.55+.45*rise)*(1+.35*fall);if(t>=2.04)return false;m.visible=t>.32;U.t.value=t*1.5;U.k.value=Math.max(0,Math.min(1,(t-.32)*8)*Math.min(1,(2.04-t)*7));m.position.copy(z.q);m.rotation.y=z.b+z.k;
      put(m,(u,v,o)=>{const q=u*2-1,e=Math.max(0,1-Math.abs(q)**3)**.7,i=Math.min(43,v*44|0),f=v*44-i,A=SWELL[i],B=SWELL[i+1],x=A.x+(B.x-A.x)*f,y=A.y+(B.y-A.y)*f,edge=sst(Math.abs(q),.3,.75),wob=1+edge*(.07*Math.sin(q*11+t*12)+.05*Math.sin(q*23-t*9));
        o[0]=x*len*(.45+.55*e)-.16*q*q;o[1]=Math.max(.01,z.h*(1-edge*.12)*e*y*wob);o[2]=q*wide;o[3]=(x>.3?.55+.42*Math.min(1,y):x<-.5?.30+.25*(1-y):.34+.30*edge)+.25*(1-e)+.2*fall;o[4]=q*wide*1.4;o[5]=v*2.2-t*.8},48,44);return true})}
  // wet floor behind him that dries again
  function wake(p){const m=new T.Mesh(PUDG.clone(),WATER({see:.6,solid:false})),s=.24+.12*Math.random();m.position.copy(p).setY(.009+.004*Math.random());m.rotation.y=Math.random()*6;add(m,f=>{const k=f.t/.95;m.scale.set(s*(.7+.7*k),1,s*(.7+.5*k));m.material.uniforms.t.value=f.t*.4;m.material.uniforms.k.value=Math.min(1,f.t*12)*Math.max(0,1-k)**1.2;return k<1})}
  function wayHome(dt){const z=surf,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,k=Math.max(0,Math.min(1,(t-.46)/1.32)),w=k<.35?k*k/.7/.725:k>.8?1-(1-k)**2/.4/.725:(k-.175)/.725,side=V(-z.d.z,0,z.d.x),c=.13*Math.sin(w*6.283);
    z.q=z.p.clone().addScaledVector(z.d,z.L*w).addScaledVector(side,c*Math.sin(Math.PI*w));z.k=-.22*Math.cos(w*6.283)*Math.sin(Math.PI*w);
    z.h=SURF*(t<1.62?sst(t,.32,.62):1-sst(t,1.62,2.0))+(t<1.62?.017*Math.sin(6.2832*(t-.62)*1.9)*sst(t,.62,.8)*(1-sst(t,1.45,1.62)):0);
    place(z.q.x,z.q.z,t<1.2?z.a0+(z.a1-z.a0)*sst(t,.30,.90):z.a1+(z.a2-z.a1)*sst(t,1.54,1.87));
    const at=(x,y,s)=>z.q.clone().addScaledVector(z.d,x).addScaledVector(side,s).setY(y);
    if(past(.30)){sound('surf-up');const p=butt().setY(0);crown(p,.34,.5,.6);drops(p.clone().setY(.1),16,2,1);foam(p,8,.3,1);wetRing(p,1.5,.7);shake(.05)}
    if(past(.52))sound('surf-ride',1.2);
    if(past(.40))foam(at(0,.05,0),12,.34,1.1,.5);
    // foam tears off the lip, drops fly forward, and the floor stays wet behind him
    if(t>.5&&t<1.7){z.n+=dt;while(z.n>.022){z.n-=.022;const s=rnd(.42);foam(at(.52,z.h*.95,s),1,.17,.3,.6);if(Math.random()<.6)foam(at(.55,.05,rnd(.5)),1,.24,.4,.2);if(Math.random()<.55)drops(at(.5,z.h,s),1,1.5,.9);if(Math.random()<.3)foam(at(-.8,.06,rnd(.35)),1,.22,.25,.2)}
      z.w+=dt;while(z.w>.075){z.w-=.075;wake(at(-.75,0,rnd(.16)))}}
    if(past(1.66)){sound('surf-end',.22);crown(at(.42,0,0),.50,.55,.75);drops(at(.5,.2,0),24,2.6,1,.4);foam(at(.4,.06,0),14,.40,1.5,.6);shake(.06)}
    if(past(1.90)){foam(z.to.clone().setY(.05),10,.3,1);wetRing(z.to,1.4,.65);drops(z.to.clone().setY(.08),10,1.6,.9);shake(.05)}
    if(t>=2.36){surf=null;home()}}
  // ---- end of the way home
  return{beat,onUse,goHome,tick(dt){if(surf)wayHome(dt)}}}
