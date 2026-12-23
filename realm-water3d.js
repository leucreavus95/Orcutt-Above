/* Water of the 3D arena that stands up from the floor: a whirlpool, a spout and the drops they throw (the Leviathan's Rising Tide,
   realm-bossfx.js). Real surfaces: fighters stand in them, and what is under water is hidden. Colors are those of renbattle/levi-water.js. */
import * as THREE from './three.module.min.js';

const NOISE=`float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
// light from the left above, in clean steps like the rest of the game. foam: 0 to 1, deep: 0 light to 1 dark
const PAINT=`vec3 water(vec3 n,vec3 eye,float deep,float foam,float grain){
 float l=max(0.,dot(n,normalize(vec3(-.55,.75,.35))));vec3 c=mix(vec3(.035,.36,.5),vec3(.012,.17,.3),smoothstep(.2,.55,deep+grain*.12));c=mix(c,vec3(.003,.045,.1),smoothstep(.55,.95,deep+grain*.1));
 c*=.62+.62*smoothstep(.25,.75,l);float up=1.-max(0.,dot(n,eye));c+=vec3(.05,.2,.24)*smoothstep(.45,.9,up)*(1.-deep);
 vec3 h=normalize(normalize(vec3(-.55,.75,.35))+eye);c+=vec3(.5,.7,.75)*smoothstep(.93,.97,dot(n,h))*(1.-.6*deep);
 vec3 w=mix(vec3(.5,.79,.88),vec3(.96,.99,1.),smoothstep(.35,.8,l+grain*.25));return mix(c,w,foam);}
`;
const thing=(geo,vs,fs,U,order)=>{const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,transparent:true}),o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.renderOrder=order;o.userData={mats:[],geo:{dispose(){geo.dispose();m.dispose()}},seen:performance.now()};return o};

/* the whirlpool: a wall of water that runs round and falls off toward a dark hole in the middle. rx, rz: half its width and depth, tall: its rim */
export function whirl({x,y,z,rx,rz,tall=1.7}){const R=56,A=176,p=[],I=[];for(let j=0;j<=R;j++)for(let i=0;i<=A;i++)p.push(j/R,0,i/A*Math.PI*2);for(let j=0;j<R;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);
  const U={open:{value:0},turn:{value:0},time:{value:0},size:{value:new THREE.Vector3(rx,tall,rz)}};
  // k: 0 in the middle, 1 at the edge
  const o=thing(g,`uniform float open,turn,time;uniform vec3 size;varying vec3 n,w;varying vec2 q;varying float crest;${NOISE}
float arms(float k,float a){float s=a*4.+7.5*log(k+.16)+turn*4.;return pow(.5+.5*sin(s+.6*sin(a*3.+turn*2.)),2.2);}
float high(float k,float a){float wall=pow(clamp(k/.84,0.,1.),1.7)*(1.-smoothstep(.84,1.,k));float lump=.86+.14*sin(a*5.-turn*3.)+.1*sin(a*11.+turn*5.);return open*(size.y*(wall*lump+.32*arms(k,a)*smoothstep(.04,.3,k)*(1.-smoothstep(.8,.98,k)))+.5*(1.-smoothstep(.84,.99,k)))+.04;}   // the last part keeps it above the uneven floor
vec3 at(float k,float a){float r=k*(.35+.65*open);return vec3(cos(a)*r*size.x,high(k,a),sin(a)*r*size.z);}
void main(){float k=position.x,a=position.z;vec3 v=at(k,a),e=at(k+.012,a),f=at(k,a+.02);n=normalize(cross(f-v,e-v));if(n.y<0.)n=-n;q=vec2(k,a);crest=arms(k,a);vec4 m=modelMatrix*vec4(v,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
`uniform float open,turn,time;varying vec3 n,w;varying vec2 q;varying float crest;${NOISE}${PAINT}
void main(){float k=q.x,a=q.y,s=a+1.9*log(k+.16)+turn;vec2 c=vec2(cos(s),sin(s));float g=noise(c*7.+k*3.+time*.4)*.6+noise(c*17.-time*.7+k*6.)*.4,g2=noise(vec2(cos(a+turn),sin(a+turn))*9.+k*8.);
 if(k>.93+.07*g2)discard;
 float deep=1.-smoothstep(.06,.7,k);float foam=smoothstep(.72,.86,crest*(.62+.55*g)*smoothstep(.08,.35,k));foam=max(foam,smoothstep(.74,.84,k+g2*.13-.05));foam=max(foam,.8*smoothstep(.8,.9,noise(vec2(s*5.,k*34.-time*2.)))*smoothstep(.15,.4,k));
 gl_FragColor=vec4(water(normalize(n),normalize(cameraPosition-w),deep,foam,g-.5),smoothstep(0.,.12,open));
 #include <colorspace_fragment>
}`,U,5);o.position.set(x,y,z);
  return{o,move(dt,open,speed){o.userData.seen=performance.now();U.open.value=open;U.turn.value+=dt*speed;U.time.value+=dt;o.visible=open>.01}}}

/* a spout: a twisted column of water with a broken crown of foam on top. r: how wide */
export function spout({x,y,z,r}){const R=30,A=44,p=[],I=[];for(let j=0;j<=R+6;j++)for(let i=0;i<=A;i++)p.push(Math.min(1,j/R),Math.max(0,(j-R)/6),i/A*Math.PI*2);for(let j=0;j<R+6;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);const U={tall:{value:0},time:{value:Math.random()*9},wide:{value:r},fade:{value:1}};
  // position: x up the column, y inward over its top, z round it
  const o=thing(g,`uniform float tall,time,wide;varying vec3 n,w;varying vec3 q;${NOISE}
vec3 at(float u,float c,float a){float r=wide*(.62+.75*pow(1.-u,2.6)+.42*smoothstep(.72,1.,u));float t=a*4.+u*5.-time*13.;r*=1.+.13*sin(t)+.07*sin(a*7.-u*9.+time*17.);float top=u*tall+.32*smoothstep(.8,1.,u)*sin(a*5.+time*9.)*sin(a*3.-time*6.)*min(1.,tall);
 return vec3(cos(a)*r*(1.-c),top+.28*wide*sin(c*3.14)-.1*c,sin(a)*r*(1.-c));}
void main(){float u=position.x,c=position.y,a=position.z;vec3 v=at(u,c,a),e=u<1.?at(u+.02,c,a):at(u,c+.05,a),f=at(u,c,a+.05);n=normalize(cross(e-v,f-v));q=vec3(u,c,a);vec4 m=modelMatrix*vec4(v,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
`uniform float tall,time,fade;varying vec3 n,w;varying vec3 q;${NOISE}${PAINT}
void main(){float u=q.x,a=q.z;vec2 c=vec2(cos(a+u*1.3-time*3.2),sin(a+u*1.3-time*3.2));float g=noise(c*4.+vec2(0.,u*7.-time*9.))*.6+noise(c*9.+vec2(u*16.-time*14.,0.))*.4;vec3 m=normalize(n),eye=normalize(cameraPosition-w);if(dot(m,eye)<0.)m=-m;
 float foam=smoothstep(.62,.74,g+.42*smoothstep(.6,1.,u)+.3*smoothstep(.16,0.,u)+q.y*.5);
 gl_FragColor=vec4(water(m,eye,.12+.2*(1.-u),foam,g-.5),fade);
 #include <colorspace_fragment>
}`,U,6);o.position.set(x,y,z);
  return{o,move(dt,tall,wide,fade=1){o.userData.seen=performance.now();U.time.value+=dt;U.tall.value=tall;U.wide.value=r*wide;U.fade.value=fade;o.visible=tall>.02&&fade>.01}}}

/* drops that fly up from (x, y, z), stretch along their way and fall back to the floor. up, out: speeds; r: how far from the middle they start */
export function drops({x,y,z,n=40,up=[7,14],out=[1,4],r=.8,size=[.07,.2]}){const rnd=(a,b)=>a+Math.random()*(b-a),g=new THREE.IcosahedronGeometry(1,1),o=new THREE.InstancedMesh(g,null,n),m=new THREE.ShaderMaterial({vertexShader:`varying vec3 n,w;varying float white;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);n=mat3(instanceMatrix)*normal;w=p.xyz;white=step(.55,fract(float(gl_InstanceID)*.618));gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 n,w;varying float white;${PAINT}void main(){gl_FragColor=vec4(water(normalize(n),normalize(cameraPosition-w),.1,white*.85,0.),1.);
 #include <colorspace_fragment>
}`});o.material=m;o.frustumCulled=false;o.renderOrder=6;o.userData={mats:[],geo:{dispose(){g.dispose();m.dispose();o.dispose()}},seen:performance.now()};
  const D=Array.from({length:n},()=>{const a=rnd(0,6.283),v=rnd(...out),q=rnd(.3,1)*r;return{p:new THREE.Vector3(x+Math.cos(a)*q,y+rnd(0,.5),z+Math.sin(a)*q),v:new THREE.Vector3(Math.cos(a)*v,rnd(...up),Math.sin(a)*v),s:rnd(...size),t:0}}),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),S=new THREE.Vector3();
  return{o,move(dt){o.userData.seen=performance.now();o.visible=true;D.forEach((b,i)=>{b.t+=dt;b.v.y-=26*dt;b.p.addScaledVector(b.v,dt);const l=b.v.length(),gone=b.p.y<y,k=1+Math.min(1.6,l*.09),s=gone?0:b.s*Math.min(1,b.t*14);d.copy(b.v).divideScalar(l||1);M.compose(b.p,Q.setFromUnitVectors(Y,d),S.set(s/Math.sqrt(k),s*k,s/Math.sqrt(k)));o.setMatrixAt(i,M)});o.instanceMatrix.needsUpdate=true}}}
