// The Leviathan's water: a round pool that opens in the floor where he dives, stays while he waits under it, and closes when he is back.
// It is part of his figure, so he really sinks into it: the floor hides whatever is below. Seconds are those of his clips (dive, under, rise).
import * as THREE from '../three.module.min.js';

const ss=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
// [how far in front of him its middle is, how wide it is]
const AT={dive:t=>[mix(.86,.22,ss(1.55,1.9,t)),mix(.62,.86,ss(1.1,1.75,t))*ss(.22,.62,t)],under:()=>[.22,.86],belly:()=>[.12,.86],rise:t=>[.22,mix(.86,1.12,ss(.3,.7,t))*(1-ss(1.45,2.1,t))]};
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
// open: it is there at once, as wide as this (the pool he leaves behind on his way home, fx/bosses.js)
export function makePool(root,open=0){
  const g=new THREE.CircleGeometry(1,72).rotateX(-Math.PI/2),U={time:{value:0},rough:{value:0}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false}));
  m.position.y=.012;m.renderOrder=4;m.visible=false;m.frustumCulled=false;m.name='pool';root.add(m);let x=.22,w=open;
  return{wide(v){w=v},step(dt,clip,t){const f=AT[clip],[X,W]=f?f(t):[x,0];
    // it opens and closes as his clips say; when something else cuts in, it closes by itself
    const k=1-Math.exp(-dt*(clip==='under'?5:f?18:6));if(f&&w<.02)x=X;x+=(X-x)*k;w+=(W-w)*k;
    U.time.value+=dt;U.rough.value+=((clip==='under'?0:1)-U.rough.value)*Math.min(1,dt*5);m.visible=w>.02;m.position.x=x;m.scale.set(w,1,w)}}}
