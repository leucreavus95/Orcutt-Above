// The living flame on Wick's wick, drawn by code as in his 3D arena. It is a card that always faces the camera, tied to his
// Flame bone, and it runs by itself: it flickers with the clock and bends away from the way his head moves.
// addFlame(model, size) hangs one on a model that has a Flame bone. Settings on the flame it returns: swell (1 = at rest),
// lit (false puts it out).
import * as THREE from '../three.module.min.js';

const VERT='uniform float s;varying vec2 q;void main(){q=vec2(position.x*2.,position.y);vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 r=normalize(cross(u,vec3(0.,0.,1.)));c.xyz+=(r*position.x+u*(position.y-.07))*s;c.z+=.07*s;gl_Position=projectionMatrix*c;}';
const FRAG=`uniform float t,bend,k;varying vec2 q;
float shape(vec2 p,float h,float w,float ph){float y=p.y/h;if(y<0.||y>1.)return -1.;float x=p.x-bend*p.y*p.y-(.13*sin(p.y*6.-t*9.+ph)+.06*sin(p.y*13.-t*15.+ph*2.))*p.y;float b=w*pow(sin(3.1416*pow(y,.52)),.9)*(1.-.25*y);return b-abs(x);}
void main(){float H=.86+.07*sin(t*11.)+.05*sin(t*17.3);float a=shape(q,H,.40,0.),b=shape(q-vec2(0.,.035),H*.70,.285,.5),c=shape(q-vec2(0.,.06),H*.42,.17,1.);
float e=.02;float A=smoothstep(-e,e,a);
// a soft warm light around it
float d=length((q-vec2(0.,.34))*vec2(1.,.95));float glow=.3*pow(max(0.,1.-d/.62),2.);
vec3 col=mix(vec3(.80,.20,.04),vec3(.96,.42,.06),smoothstep(0.,.22,a));col=mix(col,vec3(1.,.70,.16),smoothstep(-e,e,b));col=mix(col,vec3(1.,.95,.72),smoothstep(-e,e,c));
float al=max(A,glow);if(al*k<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.55,.16),col,A),al*k);
#include <colorspace_fragment>
}`;
const CARD=new THREE.PlaneGeometry(1.3,1.3).translate(0,.45,0),_a=new THREE.Vector3(),_b=new THREE.Vector3(),clampBend=v=>Math.max(-1.1,Math.min(1.1,v));

export function addFlame(model,size=.34){
  const bone=model.getObjectByName('Flame');if(!bone)return null;
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:Math.random()*9},s:{value:size},bend:{value:0},k:{value:1}},vertexShader:VERT,fragmentShader:FRAG});
  const m=new THREE.Mesh(CARD,mat),F={mesh:m,swell:1,lit:true},vel=new THREE.Vector3();let at=0,was=null,fire=1,swell=1;
  m.frustumCulled=false;m.renderOrder=3;bone.add(m);
  m.onBeforeRender=(r,sc,cam)=>{const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-(at||now)));at=now;m.getWorldPosition(_a);const k=m.getWorldScale(_b).x,U=mat.uniforms;
    if(was&&dt>.001)vel.lerp(_b.copy(_a).sub(was).divideScalar(dt*k),Math.min(1,dt*14));
    if(!was||dt>.001)was=(was||new THREE.Vector3()).copy(_a);
    fire+=((F.lit?1:0)-fire)*Math.min(1,dt*(F.lit?5:11));swell+=(F.swell-swell)*Math.min(1,dt*12);
    U.t.value+=dt;U.bend.value=clampBend(-vel.dot(_b.setFromMatrixColumn(cam.matrixWorld,0))*.5);U.s.value=size*k*swell*(.25+.75*fire);U.k.value=Math.min(1,fire*1.6);mat.uniformsNeedUpdate=true};
  return F}
