// Kasim: the sand of his hourglass, gold in the light and brown in the shade. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,dot,EO,sstep,at} from '../live-fx.js';
import {kit,crestGeo,crestMat,GRAIN,solid,warm,veils} from '../fx-kit.js';
export const GLOW=0xffd68a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'shear',beats:[.16,.35],at:1,out:.8,run:{loop:'charge',fly:1,own:1,reach:1.42,go:.75,path:t=>sstep(t,.04,.34)}},
  {clip:'twin',beats:[.15,.33,.62,.93],at:1,out:1.2,run:{loop:'charge',fly:1,own:1,reach:1.42,go:.75,path:t=>.8*sstep(t,.03,.30)+.2*sstep(t,.6,.92)}},
  {clip:'devil',beats:[.3,.78,1.16,1.49],at:1},
  {clip:'down',beats:[.62,.74]}];
const INK=[0xc08a44,0xffe2a4,.95,.72];
const SAND=[0xa87436,0xcf9c54,0xdfb06c,0xf6d79a];
const SANDY={rough:.95,emi:0x3a2408};
const MG=[solid(0xd9a95e,{flat:1}),solid(0xb98341,{flat:1}),solid(0xf0cd8c,{flat:1})];
const T_SAND=Object.assign(dot([[0,'rgba(222,178,108,.62)'],[.5,'rgba(206,158,90,.26)'],[1,'rgba(190,140,74,0)']]),{dust:1});
// a whirl of sand: soft streaks wind up round a funnel. It has no edge: its sides, foot and rim fade out, and its near side is thin, so whoever stands in it stays in sight
const GWIND=(()=>{const P=[];for(let i=0;i<=20;i++){const u=i/20;P.push(new T.Vector2(.20+.32*u**1.15,u))}return new T.LatheGeometry(P,36)})();
const MWIND=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{t:{value:0},op:{value:0},sp:{value:1}},vertexShader:`uniform float t,sp;varying vec3 vN,vP;varying float vY;varying vec2 vG;
void main(){float y=position.y;vec3 q=position;q.x+=.07*sin(y*4.5-t*7.+sp)*y;q.z+=.07*cos(y*4.-t*6.+sp)*y;vec4 e=modelViewMatrix*vec4(q,1.);vP=e.xyz;vN=normalMatrix*normal;vY=y;vG=position.xz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float t,op,sp;varying vec3 vN,vP;varying float vY;varying vec2 vG;
void main(){float f=abs(dot(normalize(vN),normalize(-vP))),a=atan(vG.y,vG.x)+t*sp*6.,y=vY-t*.35;
float w=y*17.+1.3*sin(a+y*5.)+.8*sin(a*2.-y*3.),k=.5+.32*sin(w+a*2.)+.18*sin(w*2.3-a*3.+1.7);k=smoothstep(.22,.90,k);
vec3 c=mix(vec3(.24,.115,.03),vec3(.90,.64,.30),k);
gl_FragColor=vec4(c,op*(.14+.86*k)*smoothstep(.02,.55,f)*smoothstep(.02,.34,vY)*(1.-smoothstep(.60,1.,vY))*(gl_FrontFacing?.70:1.));
#include <colorspace_fragment>
}`});
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.92,m:.34},{L:.92,m:.34},{L:.88,m:.34}];
export const ready=()=>[...warm(MG),veils(2),new T.Mesh(GWIND,MWIND)];
export default E=>{const{TG,add,later,size,hitFoe,shake,halo}=E,{puff,dust,bits,crest,soft,ME,facing,fwd,side,fling,veil,edge,ROW,way}=kit(E,INK,SAW);
  const grains=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MG[i%3],p,1,{size:.075,...o})};
  const haze=(p,n,s,o)=>soft(T_SAND,p,n,s,{up:.25,...o});
  // the sand that runs out of the hourglass while it swings: a thin veil that spreads and is gone at once, with grains and a little haze in it
  const sand=(T_,o={})=>{veil(()=>edge(.98),T_,.15,[0x9c6224,0xffdc98],{life:.24,op:1,...o});for(let i=0;i*.045<T_;i++)later(i*.045,()=>{grains(edge(.98),1,{speed:.8,up:.6,size:.05,life:.45});if(i%2)haze(edge(.9),1,.26,{up:.05,sp:.25,life:.35})})};
  // a funnel of sand: two shells that turn at different speeds, wide on top, in a low cloud of haze
  function devil(p,h,w,life,o={}){const g=new T.Group(),S=[[1,.9,.95],[.72,1.4,.80]].map(([k,sp,op],i)=>{const M=MWIND.clone(),m=new T.Mesh(GWIND,M);M.uniforms.sp.value=sp;m.scale.set(k,1,k);m.renderOrder=4+i*.1;g.add(m);return[M.uniforms,op]});
    g.position.copy(at(p)).setY(0);let n=0;add(g,f=>{const u=f.t-(o.wait||0);if(u<0){g.scale.setScalar(.0001);return true}const a=EO(Math.min(1,u/.22)),z=sstep(u,life-.34,life);g.position.copy(at(p)).setY(0);g.scale.set(w*(.35+.65*a)*(1+.5*z),h*a*(1-.12*z)+.0001,w*(.35+.65*a)*(1+.5*z));g.rotation.z=.07*Math.sin(u*9);for(const[U,op]of S){U.t.value=u;U.op.value=op*(o.op??1)*(1-z)*Math.min(1,u*7)}if(u>n*.06&&z<.5){n++;haze(g.position.clone().setY(.08),1,.52,{up:.35,sp:1.1,life:.6});if(n%2)grains(g.position.clone().setY(.15+Math.random()*.6),1,{speed:1.6,up:1.6,size:.06})}if(z>=1){g.children.forEach(m=>m.material.dispose());return false}return true})}
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(edge(.5).setY(.03),8,.32,.8);grains(edge(.9),5,{speed:.9,up:1});shake(.05)}}
    if(k==='shear'){if(n===0){dust(ME(),6,.34,.9);const W=()=>edge(1).setY(Math.max(.05,edge(1).y));sand(.30);for(let i=0;i<5;i++)later(i*.035,()=>grains(edge(1),2,{dir:facing(),fan:1.4,speed:1.8,up:1.8}))}
      if(n===1){const f=fwd(),s=side(),o=F.at(0).setY(0);crest(SAND,o.clone().addScaledVector(f,-.34),f,1.15,.98,{...SANDY,life:.62,go:.50});crest(SAND,o.clone().addScaledVector(f,-.50).addScaledVector(s,.34),f,.62,.52,{...SANDY,life:.56,go:.42,wait:.04});crest(SAND,o.clone().addScaledVector(f,-.52).addScaledVector(s,-.36),f,.58,.46,{...SANDY,life:.54,go:.40,wait:.06});grains(o.clone().setY(.5),12,{dir:facing(),fan:2.4,speed:2.3,up:2.6,size:.085});haze(o.clone().setY(.3),4,.6);hitFoe();fling(F,.34,.17,.52);shake(.22)}}
    if(k==='twin'){if(n===0){dust(ME(),6,.34,.9);sand(.32)}
      if(n===1||n===3){const o=F.at(0).setY(0),big=n===3,f=fwd();grains(F.at(big?.4:.9),big?14:8,{dir:facing(),fan:big?6.2:2,speed:big?2.4:2.1,up:big?2.6:1.5,size:.085});halo(F.at(.9).addScaledVector(f,-.25),big?1.2:.9,.15,0xffe0a0);big?F.flinch():hitFoe();fling(F,big?.18:.16,big?.20:.05,big?.5:.3);shake(big?.26:.13);
        if(big){for(let i=0;i<5;i++){const a=facing()+[0,1.2,-1.2,2.3,-2.3][i],d=V(Math.cos(a),0,-Math.sin(a));crest(SAND,o.clone().addScaledVector(d,.12),d,.62,.44-.04*i,{...SANDY,life:.55,go:.42,wait:.01*i})}haze(o.clone().setY(.2),5,.6,{sp:1.4});dust(o,7,.36,1.1)}else crest(SAND,o.clone().addScaledVector(f,-.25),side(),.8,.40,{...SANDY,life:.42,go:.5})}
      if(n===2)sand(.32)}
    if(k==='devil'){if(n===0){dust(ME(),8,.34,1);sand(.80,{life:.22,op:.9})}if(n===1)devil(()=>ME(),1.5*size()/1.46,1.55,.62,{op:.55});if(n===2)sand(.36,{life:.20});
      if(n===3){const o=edge(.95).setY(0);shake(.24);grains(o.clone().setY(.1),14,{speed:2.2,up:2.6,size:.085});dust(o,10,.4,1.2);haze(o.clone().setY(.2),5,.6,{sp:1.2});
        R.forEach((E,j)=>{const e=E.at(0).setY(0),d=e.clone().sub(o),L=d.length();d.normalize();crest(SAND,o.clone(),d,.7,.42,{...SANDY,life:.34,go:L*.8,sink:.7});later(.24,()=>{devil(E.at(0),1.95,1.85,1.05);add(new T.Object3D(),f=>{const u=f.t/.95;if(u>=1){E.lift();dust(E.at(0).setY(0),6,.34,.9);grains(E.at(.2),5,{speed:1.4,up:1.6});E.flinch();if(!j)shake(.12);return false}E.lift(0,.42*Math.sin(Math.PI*Math.min(1,u*1.02)),0,.16*Math.sin(u*12.566));return true});hitFoe()})});later(.24,()=>{shake(.18)})}}}
  function wave(z){const m=new T.Mesh(crestGeo(SAND),crestMat(SANDY)),d=z.h.clone().sub(z.p).normalize(),s=V(-d.z,0,d.x);m.castShadow=true;m.rotation.y=Math.atan2(-d.z,d.x);let n=0;add(m,f=>{const t=z.on?z.t:9,a=sstep(t,.42,.62),b=sstep(t,1.28,1.52);if(b>=1)return false;m.position.copy(ME()).addScaledVector(d,-.44*size()/1.46-.2*b).setY(-.02);m.scale.set(.72,(.60+.03*Math.sin(t*14))*a*(1-b)+.0001,1.35*(.5+.5*a));if(f.t>n*.045){n++;const q=ME().addScaledVector(d,-.25-.3*Math.random()).addScaledVector(s,rnd(1.0));haze(q.clone().setY(.12),1,.42,{up:.35});grains(q.clone().setY(.15),1,{speed:1.0,up:1.7});if(n%2){const e=ME().addScaledVector(d,.45).addScaledVector(s,n%4>1?.22:-.22).setY(.04);puff(e,1,.24,{v:s.clone().multiplyScalar(n%4>1?1.1:-1.1).setY(.35),life:.4})}}return true})}
  // he surfs home on his hammer; a wave of sand pushes it
  const{goHome,tick}=way({clip:'surf',snd:[[.12,'dune-off',.5],[.46,'dune-ride',1],[1.6,'dune-stop',.4]],T:2.0,x0:.40,x1:1.46,turn:[1.34,1.66],fx(z,t,past){if(past(.12))dust(ME(),6,.32,.8);if(past(.42)){dust(ME(),9,.40,1.1);wave(z)}if(past(1.40))haze(ME(.1),4,.5);if(past(1.64)){dust(ME(),8,.34,.9);shake(.05)}}});
  return{beat,tick,goHome}};
