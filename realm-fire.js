/* ================================================================
   FIRE that moves, for the whole world and the labyrinths (Albert, Dec 22,
   2026, on the old one: "a still flame, not our model"). It is the flame of
   the battles, art/fx3-flame.webp (16 pictures), on a few tongues that turn
   to the camera, each at its own moment, with sparks rising out of it.
     makeFire(r, h)   a fire about r m to each side and h m high, standing on y 0. Move, scale and lean it like anything else
     fires(ms)        once for every picture of the page: they all burn on this clock
   One fire is one mesh and one draw. The graphics card does the moving.
   ================================================================ */
import * as THREE from './three.module.min.js';
const T={value:0},shapes=new Map();let mat=null;
export const fires=ms=>{T.value=ms/1000%4096};
// x, z: where the tongue stands (in r). s: how high (in h). t: how far on in the 16 pictures
const TONGUES=[[0,-.35,1,0],[-.55,-.15,.68,.37],[.55,-.1,.74,.71],[-.24,.3,.56,.16],[.27,.34,.5,.55]],SPARKS=7;
function material(){if(mat)return mat;const map=new THREE.TextureLoader().load(new URL('art/fx3-flame.webp',import.meta.url).href);map.colorSpace=THREE.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=THREE.LinearFilter;
  mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  mat.onBeforeCompile=s=>{s.uniforms.fireT=T;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 fire;uniform float fireT;varying vec3 vFire;`).replace('#include <project_vertex>',`
      // fire: how wide, how high, its own moment, and 1 for a spark. The two corners come from uv
      vec3 up=mat3(modelMatrix)*vec3(0.,1.,0.),at=(modelMatrix*vec4(transformed,1.)).xyz;
      float wide=length(mat3(modelMatrix)*vec3(1.,0.,0.)),beat=fireT+fire.z*7.+modelMatrix[3].x*.37+modelMatrix[3].z*.61,on=1.;
      vec2 c=vec2(uv.x-.5,uv.y);
      if(fire.w>.5){float k=fract(beat*.62);at+=up*fire.y*k+vec3(sin(beat*3.1+fire.z*40.),0.,cos(beat*2.3+fire.z*31.))*wide*.12*k;on=smoothstep(0.,.12,k)*(1.-k);c.y-=.5;c*=fire.x*wide*(1.-.5*k);
        vec3 q=normalize(cameraPosition-at),side=normalize(cross(vec3(0.,1.,0.),q));at+=side*c.x+cross(q,side)*c.y;}
      else{vec3 q=cameraPosition-at,side=cross(up,q);side/=max(length(side),1e-4);float sway=sin(beat*4.3)*.05*uv.y*uv.y;
        at+=side*(c.x*fire.x+sway*fire.y)*wide+up*(c.y-.05)*fire.y*(1.+.07*sin(beat*9.));}
      vFire=vec3(beat*15.,fire.w,on);
      vec4 mvPosition=viewMatrix*vec4(at,1.);gl_Position=projectionMatrix*mvPosition;`);
    // two pictures run into each other, so it never jumps
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFire;').replace('#include <map_fragment>',`
      if(vFire.y>.5){float d=1.-length(vMapUv-.5)*2.;if(d<=0.)discard;diffuseColor=vec4(mix(vec3(1.,.3,.04),vec3(1.,.86,.45),d),vFire.z*min(1.,d*2.));}
      else{float f=floor(vFire.x),x=clamp(vMapUv.x,.02,.98);vec4 a=texture2D(map,vec2((mod(f,16.)+x)/16.,vMapUv.y)),b=texture2D(map,vec2((mod(f+1.,16.)+x)/16.,vMapUv.y));diffuseColor=mix(a,b,fract(vFire.x));diffuseColor.a*=smoothstep(.03,.16,vMapUv.y);if(diffuseColor.a<.01)discard;}`)};
  mat.customProgramCacheKey=()=>'fire';return mat}
export const WICKS=[[.17,-.12,.83],[-.12,-.17,.7],[-.15,.16,.62],[.09,.17,.51]];   // the candles' tips: across, back, up
// candle flames: one painted tongue at every spot [x,y,z] of the list, h m high, all in one mesh
export function wicks(list,h=.2){const p=[],uv=[],f=[],ix=[],B=new THREE.Box3();list.forEach(([x,y,z],i)=>{const n=i*4;B.expandByPoint(new THREE.Vector3(x,y,z));for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){p.push(x,y,z);uv.push(u,v);f.push(h*.85,h*1.22,i*.37%1,0)}ix.push(n,n+1,n+2,n,n+2,n+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('fire',new THREE.Float32BufferAttribute(f,4));g.setIndex(ix);g.boundingSphere=B.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=h*2;
  const m=new THREE.Mesh(g,material());m.renderOrder=3;return m}
export function makeFire(r=.45,h=1.25){const key=r+'|'+h;let g=shapes.get(key);
  if(!g){const p=[],uv=[],f=[],ix=[],quad=(x,y,z,w,t,m,s)=>{const n=p.length/3;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){p.push(x,y,z);uv.push(u,v);f.push(w,t,m,s)}ix.push(n,n+1,n+2,n,n+2,n+3)};
    // the painted flame fills about a third of its picture's width and four fifths of its height
    for(const[x,z,s,m]of TONGUES)quad(x*r,0,z*r,Math.max(r*2.6,h*.62)*(.45+.55*s),h*1.22*s,m,0);
    for(let i=0;i<SPARKS;i++){const a=i*2.4;quad(Math.sin(a)*r*.5,h*.3,Math.cos(a)*r*.5,.05+.02*(i%3),h*(.9+.13*(i%4)),i*.143,1)}
    g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('fire',new THREE.Float32BufferAttribute(f,4));g.setIndex(ix);
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,h*.6,0),h+r);shapes.set(key,g)}
  const q=new THREE.Group(),m=new THREE.Mesh(g,material());m.renderOrder=3;q.add(m);return q}
