// The Leviathan's water: a round pool that opens in the floor where he dives, stays while he waits under it, and closes when he is back.
// It is part of his figure, so he really sinks into it: the floor hides whatever is below. Seconds are those of his clips (dive, under, rise, and those of the group fight, where he stays in it: called, belly, flinch, over, fallen).
// Where his neck comes out of the water a collar of foam stands around it, so nobody sees the hard line where the floor cuts him off.
import * as THREE from '../three.module.min.js';

const ss=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
// [how far in front of him its middle is, how wide it is]
// it closes only when his tail is out
const AT={dive:t=>[mix(.86,.22,ss(1.55,1.9,t)),mix(.62,.86,ss(1.1,1.75,t))*ss(.22,.62,t)],under:()=>[.22,.86],belly:()=>[.12,.86],flinch:()=>[.12,.86],called:t=>[.22-.1*ss(1.1,1.9,t),mix(.86,1.12,ss(.3,.7,t))-.26*ss(1.5,2.2,t)],over:t=>[.12-.12*ss(.3,.7,t),mix(.86,1.05,ss(.25,.6,t))*(1-ss(1.05,1.6,t))],fallen:t=>[.12-.12*ss(.2,.6,t),mix(.86,1.05,ss(.15,.5,t))*(1-ss(1,1.5,t))],rise:t=>[.22,mix(.86,1.12,ss(.3,.7,t))*(1-ss(1.45,2.1,t))]};
const VS='varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`uniform float time,rough;varying vec2 p;
float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(p),a=atan(p.y,p.x),edge=.9+.05*sin(a*5.+time*1.7)+.035*sin(a*9.-time*2.3);if(r>edge)discard;
 float k=r/edge,turn=a+k*2.4-time*1.1;vec2 q=vec2(cos(turn),sin(turn))*r;
 float n=noise(q*5.+time*.35)*.6+noise(q*11.-time*.5)*.4;
 // clean steps of color, like the rest of the game: deep in the middle, light toward the rim
 vec3 c=mix(vec3(.004,.05,.11),vec3(.01,.15,.27),smoothstep(.15,.5,k+n*.25-.1));c=mix(c,vec3(.03,.33,.47),smoothstep(.62,.7,k+n*.22-.1));
 float ripple=sin(k*(22.+rough*8.)-time*(3.+rough*7.)+n*2.);c+=vec3(.05,.2,.25)*smoothstep(.72,.95,ripple)*(.35+.65*k)*(.5+rough*.5);
 float foam=smoothstep(.86,.92,k+n*.12-.05);c=mix(c,vec3(.62,.86,.92),foam);c=mix(c,vec3(.95,.99,1.),smoothstep(.93,.97,k+n*.08-.03));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
// how much of the collar there is
const COLLAR={belly:()=>1,flinch:()=>1,called:t=>ss(.6,.95,t),over:t=>1-ss(.35,.6,t),fallen:t=>1-ss(.2,.5,t)};
const CV=`uniform float time,size;varying vec2 q;void main(){q=uv;float a=uv.x*6.2832,h=uv.y,w=abs(sin(a*3.5+time*1.3))*.6+abs(sin(a*5.5-time*1.9))*.4;
 float r=mix(.2,.125,h*h)+.014*w*(1.-h);gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r*size,sin(h*1.57)*(.03+.034*w)*size+.014,sin(a)*r*size,1.);}`;
const CF=`uniform float time;varying vec2 q;void main(){float a=q.x*6.2832,e=.14+.07*sin(a*5.+time*2.)+.05*sin(a*9.-time*3.1);if(q.y<e)discard;
 vec3 c=mix(vec3(.45,.77,.88),vec3(.95,.99,1.),smoothstep(e+.1,e+.2,q.y));c=mix(c,vec3(.6,.86,.93),smoothstep(.06,.0,abs(q.y-.62-.12*sin(a*6.-time*2.4))));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
// open: it is there at once, as wide as this (the pool he leaves behind on his way home, fx/bosses.js)
export function makePool(root,open=0){
  const g=new THREE.CircleGeometry(1,72).rotateX(-Math.PI/2),U={time:{value:0},rough:{value:0}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,depthFunc:THREE.AlwaysDepth}));   // it covers the uneven stones, and what of him is below it stays hidden
  m.position.y=.012;m.renderOrder=4;m.visible=false;m.frustumCulled=false;m.name='pool';root.add(m);let x=.22,w=open;
  const cu={time:U.time,size:{value:0}},cg=new THREE.CylinderGeometry(1,1,1,96,6,true),collar=new THREE.Mesh(cg,new THREE.ShaderMaterial({uniforms:cu,vertexShader:CV,fragmentShader:CF,side:THREE.DoubleSide}));
  collar.renderOrder=6;collar.visible=false;collar.frustumCulled=false;collar.name='collar';root.add(collar);
  // his neck, from below upward, and the place where it comes through the water
  const neck=[];for(let i=8;i<28;i++){const b=root.getObjectByName('pT'+String(i).padStart(2,0));if(b)neck.push(b)}const lo=new THREE.Vector3(),hi=new THREE.Vector3();
  function around(){for(let i=neck.length-1;i>0;i--){root.worldToLocal(neck[i-1].getWorldPosition(lo));if(lo.y>.02)continue;root.worldToLocal(neck[i].getWorldPosition(hi));const k=Math.max(0,Math.min(1,(.02-lo.y)/Math.max(.001,hi.y-lo.y)));collar.position.set(lo.x+(hi.x-lo.x)*k,0,lo.z+(hi.z-lo.z)*k);return}}
  return{wide(v){w=v},step(dt,clip,t){const f=AT[clip],[X,W]=f?f(t):[x,0];
    // it opens and closes as his clips say; when something else cuts in, it closes by itself
    const k=1-Math.exp(-dt*(clip==='under'?5:f?18:6));if(f&&w<.02)x=X;x+=(X-x)*k;w+=(W-w)*k;
    U.time.value+=dt;U.rough.value+=((clip==='under'?0:1)-U.rough.value)*Math.min(1,dt*5);m.visible=w>.02;m.position.x=x;m.scale.set(w,1,w);
    const c=COLLAR[clip],s=c?c(t):0;cu.size.value+=(s-cu.size.value)*(1-Math.exp(-dt*14));collar.visible=neck.length>1&&cu.size.value>.05;if(collar.visible)around()}}}
