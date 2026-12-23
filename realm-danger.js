/* ================================================================
   RED CIRCLES: how every boss shows where it is about to hurt (Albert's rule: all of a boss's ground targets are red circles).
     redCircles(list, heightAt, o)  list: [[x, z, r], ...]. Gives one mesh for all of them, it lies on the ground however uneven it is
       o.fine: more points round each, for very big ones    o.holes: up to 3 places [x, z, r] that are safe, left out of the red
       mesh.show(k, hot, tint)      k: 0 to 1, the red fills up from the middle until it hurts. hot: 0 to 1, it hurts now. tint: a color to mix in then
       mesh.move(list)              the same number of circles somewhere else        mesh.cut(i => 0 to 1)  how much of each one is still there
       mesh.holes(list)             the safe places have moved
   Throw it away like any mesh: geometry.dispose(), material.dispose().
   ================================================================ */
import * as THREE from './three.module.min.js';
const RED={value:new THREE.Color('#ff1f14')},DEEP={value:new THREE.Color('#c40d0d')},EDGE={value:new THREE.Color('#ffe3da')},UP=.1;
export function redCircles(list,heightAt,{fine=0,holes=[]}={}){
  const N=fine?64:24,J=fine?10:3,one=1+N*J,n=list.length,pos=new Float32Array(n*one*3),at=new Float32Array(n*one*3),here=new Float32Array(n*one).fill(1),I=[],P=[[0,0]];
  for(let j=1;j<=J;j++)for(let i=0;i<N;i++){const a=(i+j*.5)/N*2*Math.PI,r=j/J*1.02;P.push([Math.cos(a)*r,Math.sin(a)*r])}
  for(let c=0;c<n;c++){const o=c*one;for(let i=0;i<N;i++){const b=(i+1)%N;I.push(o,o+1+b,o+1+i);for(let j=1;j<J;j++){const p=o+1+(j-1)*N,q=p+N;I.push(p+i,p+b,q+i,q+i,p+b,q+b)}}}
  const g=new THREE.BufferGeometry(),hole=[0,1,2].map(()=>new THREE.Vector3(0,0,-1));g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('at',new THREE.BufferAttribute(at,3));g.setAttribute('here',new THREE.BufferAttribute(here,1));g.setIndex(I);
  const u={k:{value:0},hot:{value:0},t:{value:0},tint:{value:new THREE.Color('#ff1f14')},red:RED,deep:DEEP,edge:EDGE,hole:{value:hole}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,
    vertexShader:`attribute vec3 at;attribute float here;varying vec3 vA;varying float vH;varying vec2 vW;void main(){vA=at;vH=here;vW=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float k,hot,t;uniform vec3 tint,red,deep,edge,hole[3];varying vec3 vA;varying float vH;varying vec2 vW;
      void main(){float r=vA.z,d=length(vA.xy),in_=(1.-d)*r,w=fwidth(in_)+.001;if(vH<.01||in_<-w)discard;
        for(int i=0;i<3;i++)if(hole[i].z>0.){float q=distance(vW,hole[i].xy)-hole[i].z;if(q<0.)discard;in_=min(in_,q);}
        // a light line outside, a thick red band inside it, so it stands out on dark, pale and red ground
        float line=1.-smoothstep(.05,.05+w,in_),band=1.-smoothstep(.24,.26+w,in_),full=max(hot,step(d,k)),front=(1.-hot)*(1.-smoothstep(0.,.12+w,abs(d-k)*r))*step(.02,k);
        vec3 c=mix(deep,red,full);c=mix(c,tint,hot*.07);float a=mix(.4,.62,full)+.1*sin(t*9.)*max(hot,k);a=max(a,front*.8);c=mix(c,red,max(band,front));a=max(a,band*.95);c=mix(c,edge,line);a=max(a,line);
        gl_FragColor=vec4(c,a*vH*smoothstep(0.,w,in_+w));
        #include <colorspace_fragment>
      }`}));m.frustumCulled=false;m.renderOrder=5;
  m.move=L=>{let v=0;for(const[x,z,r]of L)for(const[a,b]of P){const px=x+a*r,pz=z+b*r;pos[v]=px;pos[v+1]=heightAt(px,pz)+UP;pos[v+2]=pz;at[v]=a;at[v+1]=b;at[v+2]=r;v+=3}g.attributes.position.needsUpdate=g.attributes.at.needsUpdate=true};
  m.cut=f=>{for(let c=0;c<n;c++)here.fill(f(c),c*one,(c+1)*one);g.attributes.here.needsUpdate=true};
  m.holes=L=>L.forEach((h,i)=>hole[i].set(...h));
  m.show=(k,hot=0,tint)=>{u.k.value=k;u.hot.value=hot;u.t.value=performance.now()/1000;if(tint)u.tint.value.set(tint)};
  m.move(list);m.holes(holes);return m}
