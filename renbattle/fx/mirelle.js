// Mirelle: thick paint in crimson, cobalt and teal, straight off the brush. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,clamp,canvasTex,sstep} from '../live-fx.js';
import {kit,solid,warm} from '../fx-kit.js';
export const GLOW=0xffd9c8;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'stroke',beats:[.14,.3,.47],at:1,out:.8,run:{loop:'charge',fly:1,own:1,reach:1.55,go:.75,path:t=>.25*sstep(t,.0,.14)+.75*sstep(t,.14,.46)}},
  {clip:'wet',beats:[.26,1.06,1.25],at:1},
  {clip:'master',beats:[.24,.62,.94,1.56],at:1},
  {clip:'down',beats:[.62,.74]}];
const CRIM=0xc8243a;
const COBA=0x2450c4;
const TEAL=0x14a08c;
const CRE=0xfff1e0;
const PC=[CRIM,COBA,TEAL];
const inkOf=c=>[c,new T.Color(c).lerp(new T.Color(0xffffff),.42).getHex(),.95,.98,.16];
const INK=inkOf(CRIM);
const BLOB=(()=>{const g=new T.SphereGeometry(1,16,11),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.12*Math.sin(x*3+1)*Math.cos(z*2.6)+.07*Math.sin(y*4);P.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g})();
const MP=PC.map(c=>solid(c,{rough:.28,emi:.22}));
// a splat of thick paint with arms and loose drops
const T_SPLAT=PC.map((c,q)=>canvasTex(256,(x,n)=>{const h='#'+c.toString(16).padStart(6,'0');x.clearRect(0,0,n,n);x.translate(n/2,n/2);x.fillStyle=h;let s=q*7+3;const r=()=>(s=(s*73+41)%199)/199;x.beginPath();const K=[];for(let i=0;i<26;i++)K.push(i%2?48+r()*12:58+r()*50);for(let i=0;i<=26;i++){const a=i/26*6.283,b=(i-.5)/26*6.283,R=K[i%26],m=(R+K[(i+25)%26])/2*.82;i?x.quadraticCurveTo(Math.cos(b)*m,Math.sin(b)*m,Math.cos(a)*R,Math.sin(a)*R):x.moveTo(R,0)}x.fill();for(let i=0;i<9;i++){const a=r()*6.283,d=84+r()*32;x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,3+r()*7,0,7);x.fill()}x.globalAlpha=.35;x.fillStyle='#fff';x.beginPath();x.ellipse(-18,-20,20,8,-.6,0,7);x.fill()}));
// the arc of paint she slides home on: three stripes, laid down ahead of her, running off behind her
const ARCH=[[0,0],[.30,0],[.50,.13],[.78,.40],[1.10,.26],[1.34,.05],[1.40,0]];
const archY=t=>{let i=0;while(i<ARCH.length-2&&t>ARCH[i+1][0])i++;const[a,b]=[ARCH[i],ARCH[i+1]],u=clamp((t-a[0])/(b[0]-a[0]),0,1),q=i=>ARCH[clamp(i,0,ARCH.length-1)],m=j=>{const p=q(j-1),r=q(j+1),s=(r[1]-p[1])/Math.max(.01,r[0]-p[0]);return s},h=b[0]-a[0];return(2*u**3-3*u*u+1)*a[1]+(u**3-2*u*u+u)*h*m(i)*(i?1:0)+(3*u*u-2*u**3)*b[1]+(u**3-u*u)*h*m(i+1)};
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.92,m:.34},{L:.92,m:.34},{L:.92,m:.34}];
export const maps=[...T_SPLAT];
export const ready=()=>warm(MP);
export default E=>{const{TG,add,later,size,hitFoe,shake,halo}=E,{dust,bits,fly,stain,ME,facing,fwd,fling,trail,edge,ROW,way}=kit(E,INK,SAW);
  const drops=(p,n,c,o={})=>{for(let i=0;i<n;i++)bits(BLOB,c===undefined?MP[i%3]:MP[c],p,1,{size:.034,fall:5,ax:1,ay:.8,...o,...(o.size?{size:o.size*.62}:{})})};
  const wetTip=()=>edge(.93);
  function splat(p,c,s,until=1.1){stain(T_SPLAT[c],p,s,until)}
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(edge(.5).setY(.03),8,.32,.8);drops(edge(.9),5,1,{speed:.9,up:1});shake(.05)}}
    if(k==='stroke'){if(n===0)dust(ME(),6,.34,.9);if(n===1){trail(wetTip,.30,.15,{hold:.18,fade:.28,n:60});drops(wetTip(),4,0,{speed:1})}
      if(n===2){const f=fwd(),o=F.at(.8).addScaledVector(f,-.22);drops(o,16,0,{dir:facing(),fan:2.6,speed:2.8,up:2.2,size:.075});splat(F.at(0),0,1.15);hitFoe();fling(F,.36,.12,.5);shake(.22)}}
    if(k==='wet'){if(n===0){trail(wetTip,.60,.11,{life:.34,n:60,c:inkOf(COBA)});for(let i=0;i<4;i++)later(i*.14,()=>drops(wetTip(),2,1,{speed:.7,up:.8}))}
      if(n===1)trail(wetTip,.24,.15,{hold:.04,fade:.2,n:50,c:inkOf(COBA)});
      if(n===2){const a=wetTip(),b=F.at(.95),L=.30;dust(ME(),5,.3,.8);const way=(o,q)=>u=>a.clone().lerp(b,u).add(V(o*Math.sin(u*3.14),q*4*u*(1-u),0));fly(BLOB,MP[1],way(0,.22),L,.19,()=>{const f=fwd();drops(b.clone().addScaledVector(f,-.15),20,1,{speed:2.6,up:2.4,size:.085});splat(F.at(0),1,1.35,1.4);hitFoe();fling(F,.24,.06,.42);shake(.18)},{spin:9});for(let i=0;i<5;i++)fly(BLOB,MP[1],way(rnd(.12),.12+.05*i),L+.03*i,.05,p=>drops(p,2,1,{speed:.8}),{wait:.012*i})}}
    if(k==='master'){if(n<3){const c=[1,2,0][n];trail(wetTip,[.36,.30,.46][n],.13,{hold:[1.0,.62,.20][n],fade:.22,n:70,c:inkOf(PC[c])});drops(wetTip(),4,c,{speed:1.2})}
      if(n===3){const a=wetTip();shake(.18);halo(a,1.5,.25,0xfff0e0);drops(a,24,undefined,{speed:3.2,up:2.4,size:.08});dust(ME(),7,.34,1);
        R.forEach((E,j)=>{const c=j%3,b=E.at(.9);for(let q=0;q<3;q++){const cc=(c+q)%3;fly(BLOB,MP[cc],u=>a.clone().lerp(b,u).add(V(0,(.75-.2*q)*4*u*(1-u),(q-1)*.25*Math.sin(u*3.14))),.34+.05*q,.15-.03*q,p=>{drops(p,8,cc,{speed:2.3,up:2.2,size:.08});if(!q){const e=E.at(0);splat(e,c,1.3,1.2);splat(e.clone().add(V(.18,0,.3)),(c+1)%3,.7,1.1);hitFoe();fling(E,.26,.12,.5);if(!j){shake(.22)}}else E.flinch()},{spin:8})}})}}}
  function arch(z){const N=64,g=new T.Group(),d=z.h.clone().sub(z.p),s=V(-d.z,0,d.x).normalize(),B=[];PC.forEach((c,q)=>{const P=new Float32Array((N+1)*4*3),X=[];for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;X.push(a,a+4,b,b,a+4,b+4)}const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setIndex(X);const m=new T.Mesh(G,MP[q]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);B.push([G,P,q])});
    const t0=BACK.x0,t1=BACK.x1;let k0=0;add(g,f=>{const t=z.on?z.t:9,lead=clamp((t-.20)/.34,0,1),tail=clamp((t-.62)/1.0,0,1)**1.3;if(tail>=1||t>1.85){B.forEach(([G])=>G.dispose());return false}for(const[G,P,q]of B){for(let i=0;i<=N;i++){const v=i/N,tt=t0+(t1-t0)*v,w=backAt(tt),c=z.p.clone().addScaledVector(d,w),e=Math.min(clamp((lead-v)*9,0,1),clamp((v-tail)*9,0,1)),y=archY(tt)*size()*Math.min(1,e*1.4),W=.085*(.25+.75*e)*(1+.12*Math.sin(v*17+q*2)),o=(q-1)*.155+.02*Math.sin(v*11+q),th=.035*e;[[1,0],[1,-1],[-1,-1],[-1,0]].forEach(([a,b],j)=>{const x=(i*4+j)*3;P[x]=c.x+s.x*(o+a*W);P[x+1]=Math.max(.012,y+b*th+.012-(e<.02?.05:0));P[x+2]=c.z+s.z*(o+a*W)})}G.attributes.position.needsUpdate=true;G.computeVertexNormals()}
      if(t>k0){k0=t+.07;if(t<1.5&&tail>0){const v=tail,w=backAt(t0+(t1-t0)*v);drops(z.p.clone().addScaledVector(d,w).setY(archY(t0+(t1-t0)*v)*size()+.03),2,undefined,{speed:.5,up:.4})}}return true})}
  const BACK={clip:'slide',snd:[[.18,'paint-up',.4],[.5,'paint-slide',.9],[1.56,'paint-end',.4]],T:2.0,x0:.34,x1:1.42,turn:[1.28,1.58],fx(z,t,past){if(past(.10))dust(ME(),4,.28,.6);if(past(.18)){arch(z);trail(wetTip,.24,.12,{hold:.04,fade:.2,n:40,c:inkOf(TEAL)})}if(past(.60))trail(wetTip,.70,.09,{life:.26,n:56,c:inkOf(CRIM)});if(past(1.57)){dust(ME(),8,.34,.9);drops(ME(.06),6,undefined,{speed:1.4,up:1.2});shake(.06)}}},{backAt,goHome,tick}=way(BACK);
  return{beat,tick,goHome}};
