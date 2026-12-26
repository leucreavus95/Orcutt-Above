/* The look, the sound and the controls of Rope Swing. How the student swings and what is in a level is decided in swing-rules.js; this draws it.
   x goes right, y goes up, and the student swings at z 0; whatever holds a ring stands behind that. Everything is made in code. */
import {shadowShapes,lightStudent} from './student-light.js?v=202612262301';
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612262301';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612262301';
import * as K from './rumble-pose.js?v=202612262301';
import {newGame,makeLevel,fly,hookAt,ballAt,target,PLACES,POWERS,SKILL,START,DECK,BALL} from './swing-rules.js?v=202612262301';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
const GOLD='#ffc62e';
// a student with no saved look (the demo)
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);const shapes=shadowShapes(R);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0f24');scene.fog=new THREE.Fog('#0b0f24',50,140);
const camera=new THREE.PerspectiveCamera(30,1.6,5,190);
const hemi=new THREE.HemisphereLight('#ffffff','#b7a48c',2.0),sun=new THREE.DirectionalLight('#fff4dc',2.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:15,bottom:-15,near:2,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.lengthSq()?d.normalize():V(0,1,0)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const move=(ps,x,y,z=0,s=1)=>ps.flat(5).map(g=>{if(s!==1)g.scale(s,s,s);return g.translate(x,y,z)});
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o}),solid=paint(),shiny=paint({roughness:.35}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const mesh=(ps,m=solid,cast=true)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;return o};
const C=l=>l.map(c=>new THREE.Color(c)),sign=r=>new THREE.ExtrudeGeometry(starShape(r),{depth:.04,bevelEnabled:false});

/* ---------- copies of one shape ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=false){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=shadow;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}),40),goldC=new THREE.Color(GOLD);
const shade=many(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#140f2e',transparent:true,opacity:.28,depthWrite:false}),4);
const drops=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),170),orbs=many(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.6}),110);
const starShape=(r,a=.5)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const q=i/10*TAU+PI/2,e=(i%2?a:1)*r;s[i?'lineTo':'moveTo'](Math.cos(q)*e,Math.sin(q)*e)}return s},starG=new THREE.ExtrudeGeometry(starShape(.3),{depth:.08,bevelThickness:.03,bevelSize:.03,bevelSegments:2}).translate(0,0,-.04);
const starM=many(starG,new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),2,true),glint=many(new THREE.ShapeGeometry(starShape(1,.32)),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,depthWrite:false}),30);

const view={place:[0,1,2,3].map(()=>new THREE.Group())},ballBig=new THREE.SphereGeometry(BALL,26,18);
/* ---------- the four places ----------
   Each place is a strip that goes on forever: a few big pieces, drawn again and again next to each other as the camera moves along. The student swings at z 0, walls and houses stand behind. */
const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const speck=(x,w,h,n,l,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=l[i%l.length];x.fillRect(noise(i*1.7)*w,noise(i*2.3+.4)*h,1+noise(i)*s,1+noise(i+.5)*s)}};
const LIGHT=[{hemi:1.95,sun:2.2,sunc:'#fff4dc',back:'#c99a5c',fog:[60,140]},{hemi:1.8,sun:2.5,sunc:'#fff1d6',back:'#bfe6fb',fog:[42,120]},{hemi:1.95,sun:2.0,sunc:'#eefaff',back:'#8fcbe0',fog:[60,140]},{hemi:1.75,sun:1.5,sunc:'#cdd6ff',back:'#262f6e',fog:[45,130]}];
const lanes=[];
function lane(place,ps,step,{at=0,mat=solid,n=0,shadow=false,catches=false}={}){const geo=Array.isArray(ps)?join(ps):ps;n||=step>=90?2:step>=40?4:6;const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=catches;view.place[place].add(m);geo.computeBoundingBox();lanes.push({m,step,at,n,key:null,place,box:geo.boundingBox.clone().expandByScalar(.5)});return m}
// only the copies that the camera sees are drawn, so the camera has to stand where it will be. every: all of them, to have them ready
const EYE=new THREE.Frustum(),BX=new THREE.Box3(),eyes=()=>{camera.updateMatrixWorld();EYE.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))};
function follow(x,place,every){for(const l of lanes){if(l.place!==place)continue;const c=Math.floor((x-l.at)/l.step)-Math.floor((l.n-1)/2);let key=c+':',n=0;for(let k=0;k<l.n;k++){const X=(c+k)*l.step+l.at;BX.copy(l.box);BX.min.x+=X+l.m.position.x;BX.max.x+=X+l.m.position.x;BX.min.z+=l.m.position.z;BX.max.z+=l.m.position.z;if(every||EYE.intersectsBox(BX)){key+=k;seen_[n++]=X}}
  if(key===l.key)continue;l.key=key;l.m.count=n;l.m.visible=n>0;for(let k=0;k<n;k++)l.m.setMatrixAt(k,M4.makeTranslation(seen_[k],0,0));l.m.instanceMatrix.needsUpdate=true}}
const seen_=[];
const flat=(l,d,b=.04)=>new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p=>new THREE.Vector2(...p))),{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1});
const wallTex=(w,h,f)=>new THREE.MeshStandardMaterial({map:rep(texture(canvas(w,h,f))),roughness:.92});
const P5=['#ff6b5e','#ffc62e','#4aa8ff','#58c878','#a878f0'];
view.place.forEach(g=>scene.add(g));

// the gym
{const W=24,z=-9;
 const wall=new THREE.PlaneGeometry(W,24).translate(W/2,9,z);
 lane(0,wall,W,{catches:true,mat:wallTex(1536,1536,(x,w,h)=>{const u=64;x.fillStyle='#f1d8a6';x.fillRect(0,0,w,h);for(let r=0;r<h/32;r++)for(let i=-1;i<w/64;i++){x.fillStyle=['rgba(255,255,255,.16)','rgba(150,90,30,.05)','rgba(255,255,255,.06)','rgba(150,90,30,.09)'][(r*3+i*5+8)%4];x.fillRect(i*64+(r%2?32:0)+1.5,r*32+1.5,61,29)}
   const y=v=>h-(v+3)*u;x.fillStyle='#2f6fc4';x.fillRect(0,y(7.3),w,u*.9);x.fillStyle='#ffc62e';x.fillRect(0,y(6.2),w,u*.28);speck(x,w,h,900,['rgba(120,70,20,.05)','rgba(255,255,255,.08)'],5)})});
 const pads=[];for(let i=0;i<12;i++)pads.push(part(slab(1.94,5.2,.5,.12,.07),i%4===3?'#e2504a':'#3f7fd6',[i*2+1,1.6,z+.3]));lane(0,pads,W,{mat:shiny,catches:true});
 const win=x=>[part(slab(5,4.4,.3,.1,.04),'#fbf4e2',[x,11.4,z+.1]),...[-1,0,1].map(i=>box('#fbf4e2',x+i*1.55,11.4,z+.34,.12,4,.12)),box('#fbf4e2',x,12.2,z+.34,4.6,.12,.12),box('#d9b982',x,9.05,z+.4,5.5,.22,.7)],pane=x=>[box('#a9def8',x,11.4,z+.27,4.6,4,.02),...[[-1.1,.6,.7],[-.4,.8,.85],[.4,.62,.65],[1.2,-.7,.55],[1.75,-.62,.4]].map(([a,b,r])=>part(ball,'#ffffff',[x+a,11.4+b,z+.285],[0,0,0],[r,r*.6,.01]))];
 const flag=(x,c,d)=>[bar('#c98f52',[x-1,14.2,z+.5],[x+1,14.2,z+.5],.07),part(flat([[-.85,0],[.85,0],[.85,-3.6],[0,-2.9],[-.85,-3.6]],.05),c,[x,14.15,z+.45]),part(sign(.42),d,[x,12.7,z+.56])];
 const hoop=x=>[part(slab(3.4,2.3,.16,.12,.04),'#ffffff',[x,7.3,z+1.4]),...[[-.62,7.2,.1,1.1],[.62,7.2,.1,1.1]].map(([a,b,w,h])=>box('#e2504a',x+a,b,z+1.5,w,h,.03)),box('#e2504a',x,6.7,z+1.5,1.34,.1,.03),box('#e2504a',x,7.72,z+1.5,1.34,.1,.03),bar('#4d5674',[x-.8,7.6,z],[x-.5,7.4,z+1.35],.08),bar('#4d5674',[x+.8,7.6,z],[x+.5,7.4,z+1.35],.08),part(ring(.6,.06,26),'#ff6a2f',[x,6.35,z+2.15],[PI/2,0,0]),...Array.from({length:12},(_,i)=>{const a=i/12*TAU,b=a+.5;return[bar('#ffffff',[x+Math.cos(a)*.58,6.33,z+2.15+Math.sin(a)*.58],[x+Math.cos(b)*.36,5.35,z+2.15+Math.sin(b)*.36],.022,4),bar('#ffffff',[x+Math.cos(b)*.58,6.33,z+2.15+Math.sin(b)*.58],[x+Math.cos(a)*.36,5.35,z+2.15+Math.sin(a)*.36],.022,4)]})];
 const bars=x=>[-1.5,0,1.5].flatMap(i=>box('#b87838',x+i,5.4,z+.55,.16,7,.4)).concat(Array.from({length:13},(_,i)=>bar('#e8b870',[x-1.55,2.6+i*.5,z+.6],[x+1.55,2.6+i*.5,z+.6],.07)));
 lane(0,[win(5.2),win(17.5),flag(11.3,'#e2504a','#ffe08a'),hoop(11.4),bars(20)],W*2,{catches:true});lane(0,[pane(5.2),pane(17.5)],W*2,{mat:glow});
 const score=x=>[part(slab(5.4,2.6,.4,.15,.05),'#27304a',[x,7.6,z+.4]),box('#3b466b',x,7.6,z+.62,5,2.2,.03),...[-1.55,1.55].map(i=>part(slab(1.5,1.1,.05,.08,.01),'#141a30',[x+i,7.4,z+.65])),...[0,1,2].map(i=>part(ball,'#ffc62e',[x-.3+i*.3,8.3,z+.66],[0,0,0],[.09,.09,.03]))],digits=x=>[[-1.85,'1101101'],[-1.25,'0110000'],[1.25,'0110000'],[1.85,'1111111']].flatMap(([a,s])=>[[0,.36,.3,.07],[.17,.18,.07,.32],[.17,-.18,.07,.32],[0,-.36,.3,.07],[-.17,-.18,.07,.32],[-.17,.18,.07,.32],[0,0,.3,.07]].filter((_,i)=>s[i]==='1').map(([X,Y,w,h])=>box('#ff7a4a',x+a+X,7.4+Y,z+.69,w,h,.01)));
 lane(0,[win(4.6),win(17.2),flag(10.9,'#2f9a6a','#ffffff'),score(11),bars(3)],W*2,{at:W,catches:true});lane(0,[pane(4.6),pane(17.2),digits(11)],W*2,{at:W,mat:glow});
 // the roof with its beams, and the beam that the rings hang from
 const beam=(Y,Z,c)=>[box(c,W/2,Y,Z,W,.22,.3),box(c,W/2,Y-1.1,Z,W,.18,.26),...Array.from({length:16},(_,i)=>bar(c,[i*1.5,Y-(i%2?1.1:0),Z],[(i+1)*1.5,Y-(i%2?0:1.1),Z],.07,6))];
 lane(0,[box('#b9854a',W/2,25.5,-3,W,14,14),beam(18.2,-6.2,'#8c5a34'),beam(17.9,-1.1,'#3f7fd6'),box('#3f7fd6',W/2,17.95,-1.85,W,1.1,.7),...[4,12,20].flatMap(x=>[bar('#39425f',[x,18.4,-4],[x,16.6,-4],.05),part(new THREE.CylinderGeometry(.35,.95,.6,20),'#39425f',[x,16.4,-4])])],W);
 lane(0,[4,12,20].map(x=>part(rod(.88,.88,.06,20),'#fff3cf',[x,16.08,-4])),W,{mat:glow})}

// over the roofs of the school
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:`uniform vec3 a,b,c;uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(d);float y=q.y;vec3 k=mix(a,c,smoothstep(-.02,.22,y));k=mix(k,b,smoothstep(.18,.85,y));if(n>.01){vec3 g=q*70.,f=floor(g);float s=h(f);vec3 o=fract(g)-.5;k+=n*step(.985,s)*smoothstep(.32,.05,length(o))*vec3(.9,.92,1.)*smoothstep(.0,.25,y);}gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`}),sky=new THREE.Mesh(new THREE.SphereGeometry(110,24,16),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const SKY=[C(['#e6f6ff','#4fa9f0','#a5d8f8']),C(['#5a62b8','#131845','#2a3478'])];
const hill=new THREE.SphereGeometry(1,64,40),orb=new THREE.SphereGeometry(1,14,10),cloudG=join([[0,0,0,1],[1.1,-.15,.2,.72],[-1.1,-.2,-.1,.78],[.45,.35,-.3,.7],[-.5,.3,.35,.62],[1.8,-.3,0,.45],[-1.8,-.32,.1,.48]].map(([x,y,z,r])=>part(orb,'#ffffff',[x,y,z],[0,0,0],[r,r*.6,r])));
const tree=(x,y,z,s,k)=>[part(rod(.25*s,.34*s,4*s,8),'#8a5a35',[x,y-1.6*s,z]),...[[0,1.2,0,1.3],[.8,.6,.3,.95],[-.85,.65,.1,1],[.1,.5,.7,.9]].map(([a,b,c,r],i)=>part(orb,['#5aa84a','#6cbb56','#4d9a45','#79c560'][(i+k)%4],[x+a*s,y+b*s,z+c*s],[0,0,0],[r*s,r*s*.92,r*s]))];
{const house=(x,w,top,d,c,z=-13)=>{const o=[box(c,x,top/2-3,z,w,top+6,d),part(slab(w+.7,.55,d+.7,.08,.05),'#f6efe0',[x,top+.05,z]),box('#cfc3ae',x,top+.36,z,w-.2,.08,d-.2)];const n=Math.floor(w/2.1);for(let f=0;f<2;f++)for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n,Y=top-1.7-f*2.6;o.push(box('#f6efe0',X,Y,z+d/2+.02,1.3,1.6,.12),box('#7fb8dc',X,Y,z+d/2+.07,1.04,1.34,.08),box('#c6e6f7',X-.2,Y+.2,z+d/2+.12,.3,.7,.01),box('#f6efe0',X,Y,z+d/2+.12,.07,1.34,.04),box('#e5dac4',X,Y-.88,z+d/2+.12,1.5,.14,.3))}return o};
 const gable=(x,w,top,d,c,r,z=-13)=>[box(c,x,top/2-3,z,w,top+6,d),part(flat([[-w/2-.6,0],[w/2+.6,0],[0,w*.32]],d+.8,.05),r,[x,top,z-d/2-.4]),part(flat([[-w/2+.5,0],[w/2-.5,0],[0,w*.32-.75]],.05,.02),c,[x,top+.2,z+d/2+.42]),part(rod(.62,.62,.1,24),'#f6efe0',[x,top+1.15,z+d/2+.52],[PI/2,0,0]),part(rod(.48,.48,.1,24),'#7fb8dc',[x,top+1.15,z+d/2+.56],[PI/2,0,0]),...[-1,1].map(s=>[box('#f6efe0',x+s*w*.24,top-1.5,z+d/2+.02,1.4,1.7,.12),box('#7fb8dc',x+s*w*.24,top-1.5,z+d/2+.07,1.14,1.44,.08),box('#f6efe0',x+s*w*.24,top-1.5,z+d/2+.12,.07,1.44,.04)])];
 const panel=(x,y,z)=>[part(slab(1.7,1.1,.08,.03,.02),'#2c4f8f',[x,y+.55,z],[-.7,0,0]),...[-.42,.02,.45].map(i=>part(cube,'#8fb4e6',[x+i,y+.58,z+.05],[-.7,0,0],[.03,1,.02])),bar('#8d99ab',[x,y,z-.3],[x,y+.7,z-.25],.04)];
 const fan=(x,y,z)=>[part(slab(1.7,1.1,1.5,.08,.04),'#d5dde6',[x,y+.55,z]),part(ring(.4,.05,20),'#7d8aa0',[x,y+.55,z+.77]),part(rod(.38,.38,.03,18),'#56627a',[x,y+.55,z+.75],[PI/2,0,0]),...[0,1,2].map(i=>part(cube,'#d5dde6',[x,y+.55,z+.78],[0,0,i*PI/3],[.7,.09,.02]))];
 const tower=(x,z)=>[box('#d8795a',x,3,z,3.4,14,3.4),part(slab(4,.5,4,.06,.04),'#f6efe0',[x,10,z]),part(new THREE.ConeGeometry(2.9,2.8,4),'#4f7fb8',[x,11.6,z],[0,PI/4,0]),bar('#ffc62e',[x,13,z],[x,14,z],.06),part(ball,'#ffc62e',[x,14.1,z],[0,0,0],[.2,.2,.2]),part(rod(1.15,1.15,.12,30),'#f6efe0',[x,7.9,z+1.72],[PI/2,0,0]),part(ring(1.15,.09,30),'#ffc62e',[x,7.9,z+1.78]),...Array.from({length:12},(_,i)=>part(cube,'#39425f',[x+Math.sin(i*TAU/12)*.92,7.9+Math.cos(i*TAU/12)*.92,z+1.8],[0,0,-i*TAU/12],[.07,.18,.03])),bar('#27304a',[x,7.9,z+1.83],[x-.42,8.3,z+1.83],.05,6),bar('#27304a',[x,7.9,z+1.84],[x+.3,8.62,z+1.84],.035,6)];
 const L=new THREE.MeshLambertMaterial({vertexColors:true});
 lane(1,[house(8,14,4.4,8,'#d8795a'),panel(4.6,4.75,-10.6),panel(6.8,4.75,-10.6),panel(9,4.75,-10.6),fan(12.4,4.75,-11.4),tower(18.6,-13),gable(26.4,9.6,3.6,8,'#e8c07a','#c2553f'),tree(33.4,1.2,-11,1.2,0),tree(35.6,.4,-9.6,.9,1),tree(-.6,.8,-10.4,1,2)],52,{mat:L,catches:true});
 lane(1,[gable(5,10,3.2,8,'#efe0c4','#4f7fb8'),house(18,12,5.2,8,'#c9705a'),fan(14.6,5.6,-11.4),fan(16.8,5.6,-11.4),panel(20,5.6,-10.6),panel(22.2,5.6,-10.6),tree(11.4,.9,-10,1,1),tree(25.4,.8,-10,1.1,3)],52,{at:38,mat:L,catches:true}).position.z=-15;
 lane(1,[0,1,2,3,4,5,6].flatMap(i=>[part(hill,['#8ccf7a','#7cc370','#9ad986'][i%3],[i*16+noise(i)*8,-9,-46-noise(i+3)*8],[0,0,0],[17,12+noise(i+7)*6,9])]),112,{mat:L,n:3});
 const cl=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#b9cdea',emissiveIntensity:.75});lane(1,[0,1,2,3,4,5].map(i=>cloudG.clone().scale(3+noise(i+2)*2.4,1.7+noise(i+5),2.4).translate(i*15+noise(i)*7,13+noise(i+9)*13,-40-noise(i+4)*10)),90,{mat:cl,n:4})}

// the swimming hall
{const W=24,z=-9;lane(2,new THREE.PlaneGeometry(W,24).translate(W/2,9,z),W,{catches:true,mat:wallTex(1536,1536,(x,w,h)=>{const u=64,c=32;x.fillStyle='#d9f1f5';x.fillRect(0,0,w,h);for(let r=0;r<h/c;r++)for(let i=0;i<w/c;i++){const y=(h-r*c)/u-3,wave=2.6+Math.sin(i/w*c*TAU*2)*.55;x.fillStyle=y<wave?['#2f9ec4','#38abd0','#2a92b8','#46b8da'][Math.floor(noise(r*7+i*3)*4)]:y<wave+.55?'#ffd45a':['#e9f8fa','#dff3f7','#f3fcfd','#d3edf2'][Math.floor(noise(r*5+i*11)*4)];x.fillRect(i*c+1.5,r*c+1.5,c-3,c-3)}})});
 const win=x=>[part(flat([[-2.6,0],[2.6,0],[2.6,3.4],...Array.from({length:11},(_,i)=>[Math.cos(i/10*PI)*2.6,3.4+Math.sin(i/10*PI)*2.2])],.25),'#ffffff',[x,7.6,z+.02])],pane=x=>[part(flat([[-2.3,0],[2.3,0],[2.3,3.2],...Array.from({length:11},(_,i)=>[Math.cos(i/10*PI)*2.3,3.2+Math.sin(i/10*PI)*2])],.02,0),'#a9e3fb',[x,7.9,z+.33])],cross=x=>[box('#ffffff',x,10.2,z+.4,.14,5,.08),box('#ffffff',x,11,z+.4,4.6,.14,.08),box('#bfe3ea',x,7.5,z+.5,5.9,.24,.6)];
 const buoy=(x,y)=>[part(new THREE.TorusGeometry(.72,.24,12,28),'#ffffff',[x,y,z+.3]),...[0,1,2,3].map(i=>part(new THREE.TorusGeometry(.72,.25,12,8,.62),'#ff5d4a',[x,y,z+.3],[0,0,i*PI/2+.5]))];
 const flags=(y,Z)=>Array.from({length:20},(_,i)=>part(new THREE.ConeGeometry(.42,.9,3).scale(1,1,.08),P5[i%5],[i*1.2+.6,y-.5-Math.abs(Math.sin(i/20*PI*2))*.4,Z],[PI,0,0]));
 const chair=x=>[bar('#ffffff',[x-.7,-1,z+1.2],[x-.5,4.3,z+1],.08),bar('#ffffff',[x+.7,-1,z+1.2],[x+.5,4.3,z+1],.08),...[0,1,2,3].map(i=>bar('#ffffff',[x-.66+i*.03,.8+i,z+1.15],[x+.66-i*.03,.8+i,z+1.15],.05)),part(slab(1.5,.2,1.1,.06,.03),'#ff8a3c',[x,4.4,z+.9]),part(slab(1.5,1.3,.18,.08,.03),'#ff8a3c',[x,5.1,z+.45])];
 lane(2,[win(4),win(12),win(20),cross(4),cross(12),cross(20),buoy(8,5.6),buoy(16,5.6),flags(6.9,z+1),chair(12)],W,{mat:shiny,catches:true});lane(2,[pane(4),pane(12),pane(20)],W,{mat:glow});
 lane(2,[box('#7fb6cc',W/2,25.5,-3,W,14,14),...[2,8,14,20].map(x=>part(slab(.5,.9,14,.08,.04),'#ffffff',[x+1,18,-3])),box('#ffffff',W/2,17.85,-1.85,W,1.3,.7)],W)}

// the school fair, at night
let wheel=null;{const L=new THREE.MeshLambertMaterial({vertexColors:true});
 const tent=(x,w,h,c,z=-9)=>{const o=[],n=14;for(let i=0;i<n;i++){const a=i/n*TAU,s=TAU/n;o.push(part(new THREE.CylinderGeometry(w,w*1.04,4.6,3,1,true,a,s),i%2?c:'#fff4e0',[x,.6,z]),part(new THREE.CylinderGeometry(.08,w*1.12,h,3,1,true,a,s),i%2?'#fff4e0':c,[x,2.9+h/2,z]),part(new THREE.SphereGeometry(w*.24,8,6,0,TAU,PI/2,PI/2),i%2?'#fff4e0':c,[x+Math.sin(a+s/2)*w*1.06,2.95,z+Math.cos(a+s/2)*w*1.06],[0,a+s/2,0],[1,1,.35]))}o.push(bar('#d9b24a',[x,2.9+h,z],[x,4.2+h,z],.06),part(flat([[0,0],[1.1,-.32],[0,-.64]],.04,.01),'#ff5d6c',[x+.05,4.2+h,z]));return o};
 const stall=(x,c,z=-7.6)=>[part(slab(4.4,2.2,1.8,.08,.04),'#a8703f',[x,.4,z]),part(slab(4.8,.2,2.2,.06,.03),'#e8b870',[x,1.6,z]),bar('#e8d9b0',[x-2.1,1.5,z],[x-2.1,4.6,z],.08),bar('#e8d9b0',[x+2.1,1.5,z],[x+2.1,4.6,z],.08),...Array.from({length:8},(_,i)=>part(cube,i%2?c:'#fff4e0',[x-2.1+i*.6,4.6,z+.5],[.42,0,0],[.6,.1,2.6])),box('#8a5530',x,3,z-.9,4.2,3,.1),...[0,1,2,3,4].map(i=>part(ball,P5[(i*2)%5],[x-1.5+i*.75,1.95,z],[0,0,0],[.28,.3,.28]))];
 lane(3,[tent(6,4,3.6,'#e2504a'),stall(13.6,'#3f86e0'),tent(21,3.2,2.8,'#3fae7a',-10),stall(28,'#a86be0'),tent(37,4.4,4,'#3f7fd6'),stall(44.6,'#ff8a3c')],50,{mat:L,catches:true});
 const poles=[],lamps=[];for(const x of[0,12.5]){poles.push(bar('#4a4478',[x,-2,-3.7],[x,9.2,-3.7],.11),part(ball,'#ffc62e',[x,9.35,-3.7],[0,0,0],[.2,.2,.2]));let p=null;for(let i=0;i<=14;i++){const k=i/14,q=[x+k*12.5,9-Math.sin(k*PI)*2.1,-3.7];if(p)poles.push(bar('#2b2858',p,q,.025,4));if(i%2)lamps.push(part(ball,['#ffd45a','#ff8a6a','#7fd8ff','#a5f08a'][(i>>1)%4],[q[0],q[1]-.2,q[2]],[0,0,0],[.15,.2,.15]));p=q}}lane(3,poles,25,{mat:L});lane(3,lamps,25,{mat:glow,n:4});
 lane(3,[0,1,2,3,4,5,6].map(i=>part(hill,['#3a4390','#353d86','#414b9c'][i%3],[i*16+noise(i)*8,-9,-46-noise(i+3)*8],[0,0,0],[17,12+noise(i+7)*6,9])),112,{mat:L,n:3});
 wheel=new THREE.Group();const w=[part(ring(9,.16,48),'#e8e4ff'),part(ring(7.6,.1,48),'#b9b2ea'),part(rod(.7,.7,1.2,16),'#ffc62e',[0,0,0],[PI/2,0,0])],b=[];for(let i=0;i<12;i++){const a=i/12*TAU,X=Math.cos(a)*9,Y=Math.sin(a)*9;w.push(bar('#b9b2ea',[0,0,0],[X,Y,0],.07));b.push(part(ball,['#ffd45a','#ff7d8b','#7fd8ff'][i%3],[X,Y,.35],[0,0,0],[.28,.28,.15]),part(ball,'#fff3cf',[X*.6,Y*.6,.2],[0,0,0],[.16,.16,.1]))}
 const spin=new THREE.Group();spin.add(mesh(w,L,false),mesh(b,glow,false));wheel.spin=spin;wheel.cars=[];const car=join([part(new THREE.CylinderGeometry(1,.75,.9,14),'#ffffff',[0,-1.5,0]),part(new THREE.ConeGeometry(1.15,.6,14),'#ffffff',[0,-.35,0]),bar('#ffffff',[-.8,-1.1,0],[-.8,-.5,0],.06),bar('#ffffff',[.8,-1.1,0],[.8,-.5,0],.06)]);for(let i=0;i<12;i++){const m=new THREE.Mesh(car,new THREE.MeshLambertMaterial({color:P5[i%5],vertexColors:true}));wheel.cars.push(m);wheel.add(m)}wheel.add(spin,mesh([bar('#5a559a',[0,0,-.4],[-5,-16,-.4],.3),bar('#5a559a',[0,0,-.4],[5,-16,-.4],.3)],L,false));view.place[3].add(wheel)}

/* ---------- what you fall into: a grid of soft things that make way ---------- */
const lump=(k)=>{if(k==='foam')return slab(.98,.98,.98,.06,.05);if(k==='trees'){const l=[[0,0,0,1.25],[.7,.25,.3,.8],[-.6,.3,-.3,.85],[.1,.55,-.1,.8],[-.2,.1,.8,.75]];return outside(join(l.map(([x,y,z,r])=>part(orb,'#ffffff',[x,y,z],[0,0,0],[r,r*.8,r]))),l)}const g=new THREE.SphereGeometry(.62,16,12);return g};
// five balls stuck into each other: what lies inside another one is never seen
const outside=(g,balls)=>{const P=g.attributes.position,keep=[];for(let i=0;i<P.count;i+=3)if(!balls.some(([x,y,z,r])=>[0,1,2].every(k=>Math.hypot(P.getX(i+k)-x,(P.getY(i+k)-y)/.8,P.getZ(i+k)-z)<r*.93)))keep.push(i,i+1,i+2);for(const k in g.attributes){const a=g.attributes[k],n=a.itemSize,o=new Float32Array(keep.length*n);keep.forEach((q,j)=>o.set(a.array.subarray(q*n,q*n+n),j*n));g.setAttribute(k,new THREE.BufferAttribute(o,n))}return g};
const PITC={foam:P5,trees:['#5aa84a','#6cbb56','#4d9a45','#79c560','#8fce62'],balloons:['#ff5d6c','#ffd23a','#3fa8ff','#5fd884','#b67cf5']};
const pit={},rings=[];for(const[k,step,nx,nz,y]of[['foam',.98,46,17,-.5],['trees',1.7,30,13,-1],['balloons',1.02,46,16,-.6]]){const m=new THREE.InstancedMesh(lump(k),k==='balloons'?new THREE.MeshStandardMaterial({roughness:.25}):new THREE.MeshStandardMaterial({roughness:.95}),nx*nz);m.frustumCulled=false;m.receiveShadow=true;m.visible=false;scene.add(m);for(let i=0;i<nx*nz;i++)m.setColorAt(i,col.set('#fff'));m.geometry.computeBoundingSphere();pit[k]={m,step,nx,nz,y,cell:null,far:(m.geometry.boundingSphere.radius+m.geometry.boundingSphere.center.length())*1.25+step+.5,pal:PITC[k].map(c=>new THREE.Color(c))}}
const SP=new THREE.Sphere();
function drawPit(kind,camX,dt,every){for(let i=rings.length;i--;)if((rings[i].t+=dt)>1.6)rings.splice(i,1);for(const k in pit)pit[k].m.visible=k===kind;pool.visible=kind==='water';if(kind==='water'){pool.position.x=camX;const U=poolM.uniforms;for(let i=0;i<4;i++){const r=rings[i];U.r.value[i].set(r?r.x:0,r?r.t:9)}return}
  const p=pit[kind],c=Math.floor(camX/p.step);const eye=view_.d+' '+view_.w+' '+zoom+' '+title;if(c===p.cell&&eye===p.eye&&!rings.length&&!p.busy)return;p.cell=c;p.eye=eye;p.busy=rings.length>0;let n=0;SP.radius=p.far;
  for(let a=0;a<p.nx;a++)for(let b=0;b<p.nz;b++){const i=c+a-(p.nx>>1);SP.center.set((i+.5)*p.step,p.y,-8.2+b*p.step);if(!every&&!EYE.intersectsSphere(SP))continue;const q=i*7.13+b*3.77,x=(i+.5+(noise(q)-.5)*.35)*p.step,z=-8.2+b*p.step+(noise(q+1)-.5)*.35*p.step;let y=p.y+(noise(q+2)-.5)*(kind==='trees'?.9:.42),r=0;for(const w of rings){const d=Math.hypot(x-w.x,z);if(d<7){const u=w.t*9-d;y+=(u>0?Math.sin(u*1.5)*Math.exp(-u*.45)*.42:0)*Math.exp(-w.t*2)*(1-d/7);if(d<1)y-=.8*Math.exp(-w.t*3.2);r+=u>0?Math.sin(u)*.3*Math.exp(-w.t*3):0}}
    const e=kind==='balloons'?.25:1;p.m.setMatrixAt(n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set((noise(q+3)-.5)*e+r,noise(q+4)*(kind==='foam'?.8:6),(noise(q+5)-.5)*e+r)),S3.setScalar(kind==='trees'?.82+noise(q+6)*.4:1)));p.m.setColorAt(n++,p.pal[Math.floor(noise(q+8)*5)])}
  p.m.count=n;p.m.visible=n>0;p.m.instanceMatrix.needsUpdate=p.m.instanceColor.needsUpdate=true}
const poolM=new THREE.ShaderMaterial({uniforms:{t:{value:0},r:{value:[0,1,2,3].map(()=>new THREE.Vector2(0,9))}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;uniform float t;uniform vec2 r[4];float web(vec2 p){float s=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*1.3+t*.8+f*2.1),cos(p.x*1.2-t*.7+f*1.7))*.55;s+=abs(sin(p.x*.9+f)+cos(p.y*.9-f));}return pow(clamp(1.-s/4.2,0.,1.),2.2);}void main(){vec2 p=w.xz;float k=0.;for(int i=0;i<4;i++){float d=length(p-vec2(r[i].x,0.)),u=r[i].y*6.-d;k+=smoothstep(.45,0.,abs(u))*exp(-r[i].y*1.6)*step(r[i].y,3.);}
  vec3 c=mix(vec3(.05,.42,.66),vec3(.10,.62,.80),smoothstep(-9.,8.,w.z));float lane=smoothstep(.34,.3,abs(mod(w.z+1.5,3.6)-1.8));c=mix(c,vec3(.03,.27,.50),lane*.45);c+=web(p*.75)*vec3(.35,.5,.5);c+=k*vec3(.7);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
const pool=new THREE.Mesh(new THREE.PlaneGeometry(70,34).rotateX(-PI/2).translate(0,0,8),poolM);pool.visible=false;scene.add(pool);
{const o=[];for(const z of[-6.9,-3.3,3.9,7.5])for(let i=0;i<40;i++)o.push(part(rod(.13,.13,.5,8),i%8<4?'#ff5d4a':'#ffffff',[i*.6+.3,.02,z],[0,0,PI/2]));lane(2,o,24)}

// the front edge of the pits, which only an upright phone is high enough to show: gym mats, a hedge under the trees, and painted boards at the fair
lane(0,Array.from({length:8},(_,i)=>part(slab(2.92,14,.7,.16,.1),i%4===1?'#e2504a':'#2f6fd0',[i*3+1.5,-6.3,8.5])),24);
lane(1,[box('#4a9440',13,-7.9,13.2,26,14,1.2),...Array.from({length:104},(_,i)=>part(orb,PITC.trees[Math.floor(noise(i*3)*5)],[(i%26)+.5+(noise(i+7)-.5)*.5,-1.3-Math.floor(i/26)*1.15-noise(i)*.5,13.9+Math.floor(i/26)*.2],[0,0,0],[.95+noise(i+2)*.35,.8+noise(i+5)*.3,.7]))],26);
lane(3,[...Array.from({length:20},(_,i)=>part(slab(1.22,14,.4,.05,.03),i%2?'#fff4e0':'#e2504a',[i*1.25+.625,-6.5,8.5])),box('#ffc62e',12.5,.55,8.5,25,.24,.7)],25);

/* ---------- the things of a level ---------- */
const DECKC=[{a:'#c98544',b:'#e8b36c',t:'#3f7fd6',e:'#ffc62e'},{a:'#d8795a',b:'#c56a4e',t:'#cfc3ae',e:'#f6efe0'},{a:'#e6f4f7',b:'#cfe8ee',t:'#4fb4d4',e:'#ffd45a'},{a:'#7a4a8c',b:'#8c58a0',t:'#c98f52',e:'#ffc62e'}];
// a block to stand on, its top at y. The gym has a stack of vaulting boxes, the roofs a house, the pool a diving tower and the fair a stage
function block(place,x,w,top){const c=DECKC[place],d=3.6,o=[];if(place===1){o.push(box(c.a,x+w/2,top/2-2.2,0,w,top+4,d),part(slab(w+.5,.5,d+.5,.08,.05),c.e,[x+w/2,top-.24,0]));const n=Math.max(1,Math.floor(w/2.2));for(let r=0;top-1.7-r*2.5>-.6;r++)for(let i=0;i<n;i++){const X=x+(i+.5)*w/n,Y=top-1.7-r*2.5;o.push(box(c.e,X,Y,d/2+.02,1.3,1.5,.12),box('#7fb8dc',X,Y,d/2+.07,1.04,1.24,.08),box('#c6e6f7',X-.2,Y+.2,d/2+.12,.3,.6,.01),box(c.e,X,Y,d/2+.12,.07,1.24,.04))}}
  else if(place===0){const n=Math.max(1,Math.round((top+1)/1.25)),h=(top+1)/n;for(let i=0;i<n;i++){const k=w-(n>2?(i/(n-1))*.5:0);o.push(part(slab(k,h-.05,d-i*.08,.1,.05),i%2?c.b:c.a,[x+w/2-(n>2?i/(n-1)*.0:0),-1+h*(i+.5),0]),part(slab(Math.min(1.1,k*.4),.2,.06,.08,.02),'#6d4522',[x+w/2,-1+h*(i+.55),(d-i*.08)/2+.01]))}o.push(part(slab(w,.24,d+.1,.1,.05),c.t,[x+w/2,top-.12,0]))}
  else if(place===2){o.push(part(slab(w,.5,d,.1,.05),c.a,[x+w/2,top-.27,0]),part(slab(w-.1,.08,d-.1,.05,.02),c.t,[x+w/2,top-.02,0]));if(top>3){for(const X of[x+.6,x+w-.9])for(const z of[-1.3,1.3])o.push(bar(c.b,[X,-1.5,z],[X,top-.4,z],.16));for(let i=0;i<6;i++)o.push(bar('#ffffff',[x+.6,.4+i*.9,1.3],[x+w-.9,.4+i*.9,1.3],.06))}else o.push(part(slab(w,top+1.5,d-.2,.08,.04),c.b,[x+w/2,top/2-1,0]),...Array.from({length:Math.round(w/1.2)},(_,i)=>box(i%2?'#38abd0':'#ffffff',x+.6+i*1.2,top-.9,d/2-.08,1.1,.32,.03)))}
  else{o.push(part(slab(w,.4,d,.06,.04),c.t,[x+w/2,top-.2,0]),box(c.a,x+w/2,top/2-1.2,0,w-.3,top+1.8,d-.3),...Array.from({length:Math.round(w/.8)},(_,i)=>{const n=Math.round(w/.8),k=(w-.2)/n;return part(slab(k*.92,Math.min(top+1.4,2.2),.08,.04,.02),i%2?'#fff4e0':'#e2504a',[x+.1+(i+.5)*k,top-.45-Math.min(top+1.4,2.2)/2,d/2+.0])}))}
  return o}
const checks=texture(canvas(128,1024,(x,w,h)=>{for(let r=0;r<16;r++)for(let i=0;i<2;i++){x.fillStyle=(r+i)%2?'#ffffff':'#1c2340';x.fillRect(i*64,r*64,64,64)}}));
const checkM=new THREE.MeshStandardMaterial({map:checks,roughness:.8,side:THREE.DoubleSide});
const TOWERC=[['#e2504a','#ff7d6b'],['#4f7fb8','#6b9ad0'],['#ff8a3c','#ffa562'],['#8c58c0','#a878dc']];
const pillar=(w,p)=>{const[a,b]=TOWERC[p],n=Math.max(2,Math.round((w.h+1)/1.1)),h=(w.h+1)/n;return Array.from({length:n},(_,i)=>part(slab(w.w,h-.04,2.2,.16,.09),i%2?b:a,[w.x,-1+h*(i+.5),0])).concat(Array.from({length:n},(_,i)=>box('#ffffff',w.x,-1+h*(i+.5),1.1,w.w*.55,.12,.02)))};
const ringG=new THREE.TorusGeometry(.44,.105,12,32),crackG=(()=>{const o=[];for(let i=0;i<7;i++){const a=i/7*TAU+.2;o.push(part(new THREE.TorusGeometry(.44,.105,10,8,TAU/7-.1-noise(i)*.08),i%2?'#d9733f':'#b8562a',[0,0,0],[0,0,a]))}return join(o)})();
const RZ=-.75;   // the rings hang a little behind the student, so nobody flies into one
const goldM=new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.28,emissive:'#ff9a00',emissiveIntensity:.35}),blueM=new THREE.MeshStandardMaterial({color:'#4fc3ff',roughness:.28,emissive:'#1f7fd0',emissiveIntensity:.45});
// what a ring hangs from: a pole under the ceiling, or a big balloon that holds it up. All of it is behind the student
const poleG=join([bar('#dfe6f2',[0,.15,-1.1],[0,16,-1.1],.09),bar('#dfe6f2',[0,.5,-1.1],[0,.5,-.1],.08),part(ball,'#dfe6f2',[0,.5,-1.1],[0,0,0],[.15,.15,.15]),bar('#dfe6f2',[0,.5,-.1],[0,.42,0],.07)]);
const stringG=join([bar('#f4efe2',[0,.42,0],[0,1.7,-1.75],.035,6),part(ball,'#ffffff',[0,1.72,-1.77],[0,0,0],[.12,.12,.12])]);
const balloonG=join(Array.from({length:10},(_,i)=>part(new THREE.SphereGeometry(1.25,4,16,i/10*TAU,TAU/10),i%2?'#ffffff':'#ffb0a0',[0,3,-2.1],[0,0,0],[1,1.12,1])));
const lampG=join([part(new THREE.SphereGeometry(1.15,20,14),'#ffffff',[0,2.9,-2],[0,0,0],[1,.86,1])]),lampB=join([-.72,-.42,-.1,.22,.52].map(y=>part(ring(Math.sqrt(1-(y/1.02)**2)*1.16,.022,28),'#7a3d18',[0,2.9+y,-2],[PI/2,0,0])).concat([part(rod(.42,.42,.16,16),'#7a3d18',[0,3.86,-2]),part(rod(.42,.42,.16,16),'#7a3d18',[0,1.94,-2])]));
const balloonM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35});
const trampG=w=>[...[-1,1].flatMap(s=>[-1,1].map(q=>bar('#8d99ab',[s*(w/2-.1),-1,q*1.05],[s*(w/2-.1),.82,q*1.05],.09))),part(slab(w,2.5,.16,.2,.05),'#ff7f3c',[0,.88,0],[PI/2,0,0]),part(slab(w-.55,1.95,.2,.12,.03),'#27304a',[0,.9,0],[PI/2,0,0]),...[0,1,2].map(i=>part(cube,'#ffffff',[-.42+i*.42,1.01,0],[0,0,0],[.1,.02,1.1]))];
const hoopG=join(Array.from({length:16},(_,i)=>part(new THREE.TorusGeometry(1.4,.09,10,5,TAU/16),i%2?'#ffffff':'#ff4f7b',[0,0,0],[0,0,i*TAU/16])));
const tetherT=texture(canvas(512,256,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);x.strokeStyle='#c98a00';x.lineWidth=5;for(let i=0;i<=6;i++){x.beginPath();x.moveTo(i*w/6,0);x.bezierCurveTo(i*w/6+40,h*.33,i*w/6-40,h*.66,i*w/6,h);x.stroke()}x.fillStyle='#ff5d4a';x.fillRect(0,h*.44,w,h*.12);speck(x,w,h,500,['rgba(150,90,0,.12)','rgba(255,255,255,.18)'],3)})),tetherM=new THREE.MeshStandardMaterial({map:tetherT,roughness:.5});
view.tints=['#ff6b5e','#ffc62e','#4aa8ff','#58c878','#b67cf5'].map(c=>{const m=balloonM.clone();m.color.set(c);return m});view.lamps=['#ff9a4a','#ff6f7d','#ffd45a','#6fc8ff'].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.75,roughness:.8}));
const levelG=new THREE.Group();scene.add(levelG);
function build(G){const L=G.R,p=L.place;for(const o of[...levelG.children]){levelG.remove(o);o.traverse(q=>{if(q.geometry&&!q.userData.keep)q.geometry.dispose()})}
  const keep=o=>{o.userData.keep=1;return o},hang=[0,2].includes(p);
  view.R=L;view.hooks=L.hooks.map((h,i)=>{const g=new THREE.Group(),r=keep(new THREE.Mesh(h.k==='weak'?crackG:ringG,h.k==='weak'?solid:h.k==='move'?blueM:goldM));r.castShadow=true;g.add(r);g.userData.ring=r;if(hang){g.add(keep(new THREE.Mesh(poleG,shiny)))}else if(p===1){const m=keep(new THREE.Mesh(balloonG,view.tints[i%5]));g.add(m,keep(new THREE.Mesh(stringG,solid)))}else{g.add(keep(new THREE.Mesh(lampG,view.lamps[i%4])),keep(new THREE.Mesh(lampB,solid)),keep(new THREE.Mesh(stringG,solid)))}levelG.add(g);return g});
  levelG.add(mesh([block(p,-5.5,7,START),block(p,L.end-.2,26,DECK)],solid));
  // the landing: a soft mat, a line across it and a tall checkered banner behind it
  levelG.add(mesh([part(slab(8.6,.16,2.8,.1,.05),'#58c878',[L.end+5.6,DECK+.0,0]),...[0,1,2,3,4,5,6,7].map(i=>box(i%2?'#ffffff':'#1c2340',L.end+.45,DECK+.03,-1.4+i*.4,.8,.05,.4)),bar('#e8edf6',[L.end+.4,DECK-1,-1.75],[L.end+.4,14.6,-1.75],.11),bar('#e8edf6',[L.end+.4,14.3,-1.75],[L.end+2.2,14.3,-1.75],.08),part(ball,'#ffc62e',[L.end+.4,14.7,-1.75],[0,0,0],[.22,.22,.22])]));
  {const f=new THREE.Mesh(new THREE.PlaneGeometry(1.5,11.4,3,14),checkM);f.position.set(L.end+1.3,8.5,-1.75);f.castShadow=true;levelG.add(f);view.flag=f}
  if(L.towers.length)levelG.add(mesh(L.towers.map(w=>pillar(w,p))));
  view.tramps=L.tramps.map(q=>{const m=mesh(trampG(q.w));m.position.x=q.x;levelG.add(m);return m});
  view.hoops=L.hoops.map(h=>{const m=keep(new THREE.Mesh(hoopG,shiny.clone()));m.material.transparent=true;m.position.set(h[0],h[1],0);m.rotation.y=PI/2-.62;m.castShadow=true;levelG.add(m);m.userData.k=0;return m});
  view.balls=L.balls.map(b=>{const g=new THREE.Group();g.position.set(b.x,b.y,0);const m=keep(new THREE.Mesh(ballBig,tetherM));m.position.y=-b.l;m.castShadow=true;const r=mesh([bar('#f4efe2',[0,0,0],[0,-b.l+BALL,0],.045,6)]);g.add(m,r);levelG.add(g);
    levelG.add(mesh([bar('#cfd6e8',[b.x,p===3||p===1?-2:b.y,-1.5],[b.x,hang?18:b.y+.3,-1.5],.12),bar('#cfd6e8',[b.x,b.y+.2,-1.5],[b.x,b.y,0],.09),part(ball,'#ffc62e',[b.x,b.y,0],[0,0,0],[.15,.15,.15])]));return g});
  view.place.forEach((g,i)=>g.visible=i===p);const l=LIGHT[p];hemi.intensity=l.hemi;sun.intensity=l.sun;sun.color.set(l.sunc);scene.background.set(l.back);scene.fog.color.set(l.back);[scene.fog.near,scene.fog.far]=l.fog;sky.visible=p===1||p===3;const s=SKY[p===3?1:0];skyM.uniforms.a.value.copy(s[0]);skyM.uniforms.b.value.copy(s[1]);skyM.uniforms.c.value.copy(s[2]);skyM.uniforms.n.value=p===3?1:0;for(const l of lanes)l.cell=null;rings.length=0;if(pit[PLACES[p].pit])pit[PLACES[p].pit].cell=null;R.shadowMap.needsUpdate=true}

/* ---------- the student ---------- */
const SIZE=1.95,ARMS=['Left','Right'].flatMap(s=>['Arm','ForeArm','Hand'].map(b=>s+b)),SIDES=['Left','Right'],FOOT=['x','y','z','pitch'],HIP=.43*SIZE;let me=null;
// at: the middle of the body, turned with the rope. face: which way it looks. tip: leaning and somersaults
async function student(l){const st=await makeStudent();await st.set(l,breath);const at=new THREE.Group(),face=new THREE.Group(),tip=new THREE.Group();at.add(face);face.add(tip);tip.add(st.root);st.root.scale.setScalar(SIZE);st.root.position.y=-HIP;scene.add(at);
  me={st,at,face,tip,P:K.newPose(),A:K.newPose(),B:K.newPose(),s:null,arms:Object.assign(Object.fromEntries(ARMS.map(b=>[b,new THREE.Quaternion()])),{new:true}),shown:{},off:{Left:{x:0,y:0,z:0,pitch:0},Right:{x:0,y:0,z:0,pitch:0}}};fresh()}
const fresh=()=>Object.assign(me,{yaw:1.2,roll:0,lean:0,flip:0,spin:0,turn:0,ph:0,v:0,hang:0,air:0,ground:1,tuck:0,fall:0,win:0,dip:0,land:0,job:1,sw:0,rope:0,back:9,sink:0,x:null,anchor:null});
const B3=(q,o)=>K.build(q,{hip:[0,0,0],hips:[0,0,0],chest:[0,0,0],head:[0,0,0],armL:{u:[.35,-.9,.1],f:[.15,-.8,.5]},armR:{u:[-.35,-.9,.1],f:[-.15,-.8,.5]},legL:{at:[.13,.068,.02],knee:[.25,0,1],out:12},legR:{at:[-.13,.068,-.02],knee:[-.25,0,1],out:12},...o});
// on the rope: both fists around it in front of the chest, and the legs swing along. s: -1 swinging back, 1 swinging forward
const hangs=(q,s,t)=>{const f=Math.max(0,s),b=Math.max(0,-s),w=Math.sin(t*3)*.012;return B3(q,{hips:[mix(4,-16,f)+b*14,0,0],chest:[mix(2,-4,f)+b*6,0,0],head:[-4+f*8-b*4,0,0],armL:{u:[-.12,-.02,1],f:[-.62,.34,.9]},armR:{u:[.12,-.3,1],f:[.62,.12,.95]},
  legL:{at:[.085,.075+f*.17+b*.09,.03+f*.27-b*.2+w],knee:[.1,.3,1],pitch:mix(24,-6,f)+b*34},legR:{at:[-.085,.065+f*.1+b*.12,.0+f*.2-b*.25-w],knee:[-.1,.3,1],pitch:mix(30,4,f)+b*36}})};
const curl=q=>B3(q,{hips:[24,0,0],chest:[30,0,0],head:[14,0,0],armL:{u:[.5,-.3,.8],f:[-.35,.35,.75]},armR:{u:[-.5,-.3,.8],f:[.35,.35,.75]},legL:{at:[.11,.27,.16],pitch:10},legR:{at:[-.11,.23,.12],pitch:16}});
// flying: arms out like wings and the legs trail behind
const soar=(q,t)=>B3(q,{hips:[26,0,Math.sin(t*3)*4],chest:[22,Math.sin(t*3)*5,0],head:[-22,0,0],armL:{u:[.95,.2+Math.sin(t*7)*.08,.05],f:[.8,.32+Math.sin(t*7-.6)*.12,.3]},armR:{u:[-.95,.2-Math.sin(t*7)*.08,.05],f:[-.8,.32-Math.sin(t*7-.6)*.12,.3]},legL:{at:[.1,.13,-.17],pitch:52},legR:{at:[-.1,.19,-.23],pitch:60}});
const flail=(q,t)=>B3(q,{hips:[10,0,Math.sin(t*5)*5],chest:[-6,Math.sin(t*6)*10,0],head:[6,0,0],armL:{u:[.85,.5+Math.sin(t*12)*.35,.2+Math.cos(t*12)*.35],f:[.6,.75,.3+Math.cos(t*12-.7)*.35]},armR:{u:[-.85,.5-Math.sin(t*12)*.35,.2-Math.cos(t*12)*.35],f:[-.6,.75,.3-Math.cos(t*12-.7)*.35]},legL:{at:[.12,.16+Math.sin(t*10)*.07,.05+Math.cos(t*10)*.1],pitch:20},legR:{at:[-.12,.16-Math.sin(t*10)*.07,.05-Math.cos(t*10)*.1],pitch:20}});
const hooray=(q,t)=>{const b=Math.abs(Math.sin(t*6)),w=Math.sin(t*6);return B3(q,{hip:[0,-.035+b*.035,0],hips:[0,w*5,0],chest:[-7,w*4,w*2],head:[-8,0,-w*3],armL:{u:[.95,.32+b*.1,.12],f:[.62,.85,.12]},armR:{u:[-.95,.32+b*.1,.12],f:[-.62,.85,.12]},legL:{at:[.115,.068,.02],out:14},legR:{at:[-.115,.068,-.02],out:14}})};
const ready=(q,t)=>{const b=Math.sin(t*2.6);return B3(q,{hip:[0,-.03+b*.006,0],hips:[12,0,0],chest:[17+b,0,0],head:[-13,0,0],armL:{u:[.45,-.75,-.1+b*.03],f:[.2,-.45,.85]},armR:{u:[-.45,-.75,-.1+b*.03],f:[-.2,-.45,.85]},legL:{at:[.115,.068,.1],knee:[.2,0,1],out:8},legR:{at:[-.115,.068,-.1],knee:[-.2,0,1],out:14}})};
const H1=V(),H2=V(),HM=V(),AN=V(),UPV=V(0,1,0),QR=new THREE.Quaternion(),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ropeT=rep(texture(canvas(64,64,(x,w,h)=>{x.fillStyle='#e9c98c';x.fillRect(0,0,w,h);x.strokeStyle='#b98a46';x.lineWidth=9;for(let i=-2;i<4;i++){x.beginPath();x.moveTo(-8,i*32+44);x.lineTo(w+8,i*32-4);x.stroke()}x.strokeStyle='#fff0c8';x.lineWidth=4;for(let i=-2;i<4;i++){x.beginPath();x.moveTo(-8,i*32+56);x.lineTo(w+8,i*32+8);x.stroke()}})));
const rope=new THREE.Mesh(new THREE.CylinderGeometry(.052,.052,1,10,1).translate(0,.5,0),new THREE.MeshStandardMaterial({map:ropeT,roughness:.9}));rope.castShadow=true;rope.visible=false;rope.frustumCulled=false;
const claw=mesh([part(new THREE.TorusGeometry(.13,.045,8,18,4.6),'#dfe6f2',[0,.1,0],[0,0,-.7]),part(rod(.075,.06,.2,12),'#ff5d4a',[0,-.12,0])],shiny),knot=mesh([part(ball,'#d9b06a',[0,0,0],[0,0,0],[.085,.1,.085])]);scene.add(rope,claw,knot);
const STEP=.085;   // an ankle this low has its foot on the ground
function drawStudent(G,k,dt,t){const p=me,S=G.s,m=S.me,P=p.P,go=(q,v,r)=>p[q]+=(v-p[q])*(1-Math.exp(-dt*r));if(p.s!==S){p.s=S;fresh();p.arms.new=true;p.shown={}}
  const won=G.phase==='won'||G.phase==='pick',on=m.on>=0,standing=!m.go||won&&m.down,x=k.x,y=k.y,moved=p.x===null||dt<=0?0:(x-p.x)/dt;p.x=x;
  if(on)AN.set(...hookAt(G.R.hooks[m.on],S.t),0);
  // turning with the rope, and back upright in the air
  const want=on?-Math.atan2(AN.x-x,AN.y-y)*clamp((Math.hypot(AN.x-x,AN.y-y)-.9)/1.3):0;   // close to the ring the rope is slack, and nobody turns with it
  p.roll+=clamp(angle(want-p.roll)*(1-Math.exp(-dt*(on?22:4))),-dt*(on?15:5),dt*(on?15:5));
  go('hang',on?1:0,on?24:14);go('ground',standing?1:0,standing?26:14);go('win',won&&m.down&&Math.abs(m.vx)<.6?1:0,9);
  // the somersault goes all the way round, and a rope that catches early only finishes it
  if(p.spin){let pace=(on||standing?1.15:1)/.65;
    // on the way down to the landing it has to be over in time: a little faster, or back again if it has hardly begun
    if(!on&&!standing&&!m.out){const h=y-DECK-.75,left=(m.vy+Math.sqrt(Math.max(0,m.vy*m.vy+34*h)))/17-.04;if(h>0&&x+Math.min(m.vx,9)*left>G.R.end){const need=(1-p.turn)/Math.max(left,.01);if(need>2.6&&p.turn<.4)pace=-Math.max(1.5,Math.min(2.6,p.turn/Math.max(left,.01)));else pace=clamp(need,pace,2.6)}}
    p.turn=Math.max(0,p.turn+dt*pace);p.flip=TAU*ease(p.turn**1.3);if(p.turn>=1||p.turn<=0)p.flip=p.turn=p.spin=0}const tuck=p.spin?clamp(Math.min(p.flip/.8,(TAU-p.flip)/1.1)):0;go('tuck',on||standing?0:ease(tuck),18);
  go('lean',on?-.43:0,on?14:4);go('sw',on?clamp((m.vx*Math.cos(p.roll)+m.vy*Math.sin(p.roll))/8,-1,1):0,9);
  go('fall',!on&&!won&&!p.spin&&(m.vy<-6.5||m.out)?1:0,7);
  const face=won&&m.down&&Math.abs(m.vx)<1.6?.3:won&&m.down?1.52:title?.75:m.go?1.12:.95;p.yaw+=clamp((face-p.yaw)*(1-Math.exp(-dt*9)),-dt*9,dt*9);
  const v=won&&m.down?clamp(Math.abs(moved),0,9)/SIZE:0;p.v+=(v-p.v)*(1-Math.exp(-dt*45));p.ph=(p.ph+K.gait(Math.max(p.v,.05)).f*dt*ease(p.v/.12))%1;
  if(!m.go&&!won)ready(P,t);else{K.run(P,{v:p.v,ph:p.ph,t,turn:0,push:won&&m.down?-.5*clamp(p.v):0});if(p.win>.01)K.blend(P,hooray(p.B,t),ease(p.win))}
  if(p.ground<.995){soar(p.A,t);if(p.fall>.01)K.blend(p.A,flail(p.B,t),ease(p.fall));if(p.tuck>.01)K.blend(p.A,curl(p.B),p.tuck);if(p.hang>.01)K.blend(p.A,hangs(p.B,p.sw,t),ease(p.hang));K.blend(P,p.A,1-p.ground)}
  p.land=Math.max(0,p.land-dt*4);go('dip',standing?Math.sin(p.land*PI*.5)*clamp(1-p.v*.2):0,14);if(p.dip>.005)K.blend(P,K.land(p.A),p.dip*.75);
  const soft=p.arms;if(soft.new||dt<=0){for(const b of ARMS)soft[b].copy(P.q[b]);soft.new=false}else for(const b of ARMS){const q=soft[b],a=q.angleTo(P.q[b]);if(a>1e-4)q.slerp(P.q[b],Math.min(1-Math.exp(-dt*34),dt*13/a));P.q[b].copy(q)}
  const job=standing?1:2;for(const n of SIDES){const f=K.footOf(P,n),w=p.shown[n],o=p.off[n];if(w&&job!==p.job)for(const q of FOOT)o[q]=w[q]-f[q];else for(const q of FOOT)o[q]=w?o[q]*Math.exp(-dt*(p.v>.5?26:14)):0;for(const q of FOOT)f[q]+=o[q];
    // running out on the mat, a foot that is down stays where it is while the body goes on over it
    if(won&&m.down&&w&&job===p.job&&p.v>.15&&f.y<STEP&&w.y<STEP&&Math.sin(p.yaw)>.5){const z=(w.z*Math.sin(p.yawWas)+w.x*Math.cos(p.yawWas)-f.x*Math.cos(p.yaw)-moved*dt/SIZE)/Math.sin(p.yaw),d=clamp(o.z+z-f.z,-.3,.3)-o.z;o.z+=d;f.z+=d}
    if(Math.abs(o.x)+Math.abs(o.y)+Math.abs(o.z)>.002)K.setFoot(P,n,f);p.shown[n]={...f}}p.job=job;p.yawWas=p.yaw;
  K.put(P,p.st.bones);
  p.at.position.set(x,y-.75+HIP,0);p.at.rotation.z=p.roll;p.face.rotation.y=p.yaw;p.tip.rotation.x=p.lean+p.flip;p.at.updateMatrixWorld(true);
  // the body moves aside until its fists are on the line from the ring to the middle of the body
  const grip=()=>{p.st.bones.LeftHand.getWorldPosition(H1);p.st.bones.RightHand.getWorldPosition(H2);HM.addVectors(H1,H2).multiplyScalar(.5);P4.set(.02,-.05,.05).multiplyScalar(SIZE*.6).applyQuaternion(p.st.bones.LeftHand.getWorldQuaternion(QR));return HM};
  grip();const ux=-Math.sin(p.roll),uy=Math.cos(p.roll),cx=HM.x-x,cy=HM.y-y,al=cx*ux+cy*uy,sx=cx-al*ux,sy=cy-al*uy,h=ease(p.hang);p.at.position.x-=sx*h;p.at.position.y-=sy*h;p.at.updateMatrixWorld(true);grip();
  // the rope: it shoots out to the ring, and after letting go its end flies back to the fists
  if(on){p.rope=Math.min(1,p.rope+dt/.075);p.anchor=[AN.x,AN.y];p.back=0}else{p.back+=dt/.2;p.rope=0}
  const show=on||p.back<1&&p.anchor;rope.visible=claw.visible=knot.visible=!!show;if(show){const e=on?ease(p.rope):1-ease(p.back),Z=HM.z;AN.set(p.anchor[0],p.anchor[1]-.32,RZ);P3.copy(HM).lerp(AN,e);H1.copy(P3).sub(HM);const L=Math.max(.02,H1.length());H1.divideScalar(L);rope.position.copy(HM).addScaledVector(H1,-.24);rope.quaternion.setFromUnitVectors(UPV,H1);rope.scale.set(1,L+.24,1);ropeT.repeat.set(1,(L+.24)*3.2);claw.position.copy(P3);claw.quaternion.copy(rope.quaternion);knot.position.copy(rope.position)}
  if(!m.out&&!standing){const q=.75-clamp(y*.03,0,.35);shade.put(x,groundAt(G,x)+.06,0,0,0,0,q,1,q*.8)}}
const P4=new THREE.Vector3(),groundAt=(G,x)=>{const L=G.R;if(x>L.end-.2)return DECK;if(x<1.5)return START;for(const w of L.towers)if(Math.abs(x-w.x)<w.w/2)return w.h;for(const q of L.tramps)if(Math.abs(x-q.x)<q.w/2)return 1.02;return PLACES[L.place].pit==='water'?.03:.12};

/* ---------- small things that fly ---------- */
const bits=[],drop=(x,y,z,c,v=3,s=.1,l=.7)=>{if(bits.length<150)bits.push({x,y,z,vx:J(v*1.4),vy:.4*v+Math.random()*v,vz:J(v*.4),c:typeof c==='string'?new THREE.Color(c):c,s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const smoke=[];const puffs=(x,y,c,n,v,s)=>{for(let i=0;i<n&&smoke.length<90;i++)smoke.push({x:x+J(.5),y:y+Math.random()*.7,z:.3+J(.4),vx:J(v),vy:Math.random()*v*.8,c:new THREE.Color(c),s:s*(.5+Math.random()),l:.6,t:.6})};
const CONF=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];
const flying=many(slab(.8,.8,.8,.06,.05),new THREE.MeshStandardMaterial({roughness:.9}),16),globes=many(lump('balloons'),new THREE.MeshStandardMaterial({roughness:.25}),16),chunks=[];
function splash(x,kind){rings.push({x,t:0});if(rings.length>4)rings.shift();const c=PITC[kind];if(kind==='water'){for(let i=0;i<34;i++)drop(x+J(1.2),.2,J(1.4),i%3?'#bdeeff':'#ffffff',8.5,.17,.9);for(let i=0;i<10;i++)puffs(x+J(1),.1,'#e6fbff',1,3,.3)}
  else{for(let i=0;i<9;i++)if(chunks.length<16)chunks.push({x:x+J(1.6),y:.1,z:J(1.8),vx:J(7),vy:5+Math.random()*5,vz:J(4),r:Math.random()*6,w:J(9),c:new THREE.Color(c[i%5]),k:kind,l:1.7});if(kind==='trees')for(let i=0;i<30;i++)drop(x+J(1.8),.5,J(1.6),c[i%5],7,.24,1.1)}}

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.swingMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.34;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const SOUND={jump:()=>tone(290,560,.14,.11,'triangle'),grab:()=>{hiss(1800,4200,.09,.16,2);tone(520,780,.07,.14,'square',.05);tone(1560,1500,.12,.07,'triangle',.06)},let:()=>{hiss(500,1500,.2,.15,1.2);tone(330,520,.13,.09,'triangle')},nice:n=>{const k=Math.min(n||1,5);[0,4,7].forEach((a,i)=>tone(523*2**((a+k*2-2)/12),523*2**((a+k*2-2)/12),.16,.12,'triangle',i*.045))},
  star:()=>[988,1319].forEach((f,i)=>tone(f,f*1.01,.17,.13,'triangle',i*.06)),hoop:()=>{[660,880,1320].forEach((f,i)=>tone(f,f*1.02,.15,.11,'sine',i*.05));hiss(900,3000,.25,.13,1.5)},tramp:()=>{tone(130,420,.24,.3,'triangle');tone(260,900,.2,.08,'sine',.03)},pad:()=>{tone(140,320,.16,.22,'triangle')},bump:()=>{tone(150,70,.12,.28,'triangle');hiss(300,150,.1,.2)},ball:()=>{tone(190,85,.16,.36,'triangle');hiss(500,180,.1,.26)},
  crack:()=>{hiss(2600,1500,.04,.2,5)},snap:()=>{hiss(3000,500,.13,.34,1.5);tone(400,120,.16,.2,'square')},spring:()=>{tone(170,680,.26,.26,'triangle');tone(340,1250,.2,.07,'sine',.03)},
  foam:()=>{hiss(420,140,.3,.4,.7);tone(110,55,.2,.25)},trees:()=>{for(let i=0;i<6;i++)hiss(1800+i*330,1100,.09,.15,1.5,i*.045);tone(120,60,.16,.16)},water:()=>{hiss(900,300,.45,.45,.6);hiss(2600,900,.3,.18,1,.08);tone(180,70,.2,.2)},balloons:()=>{for(let i=0;i<5;i++)hiss(2400,700,.035,.42,1,i*.075+Math.random()*.03);tone(300,600,.18,.09,'sine',.1)},
  land:()=>{tone(120,60,.1,.22);hiss(420,200,.08,.14)},step:()=>hiss(900,500,.04,.05,1),back:()=>tone(330,620,.14,.08,'triangle'),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.13,'triangle',i*.07)),bell:()=>{for(let i=0;i<9;i++){tone(1250,1240,.09,.1,'square',i*.09);tone(940,930,.09,.08,'square',i*.09+.045)}},tock:()=>tone(880,870,.05,.13,'square'),power:()=>[523,784,1047].forEach((f,i)=>tone(f,f*1.01,.2,.13,'triangle',i*.07)),best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,370,349,262].forEach((f,i)=>tone(f,f*.97,i>2?.7:.28,.18,'triangle',i*.26))};
const last={},sound=(k,gap=60,a)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k](a)};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.swingMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a bouncy tune with a walking bass. Every place has it in another key
let beatAt=0,beat=0;const hz=n=>196*2**(n/12),BASS=[0,null,7,12, 9,null,7,null, 5,null,9,12, 7,null,11,null],HIGH=[12,16,null,19,null,16,21,null, 17,null,21,24,null,23,19,null];
function music(G){if(!AC||muted||paused||G.phase==='over'||G.phase==='pick')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const p=G.R.place,len=60/(132+p*4)/2,key=[0,3,5,-2][p];
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16,bar=Math.floor(beat/16)%8;if(BASS[i]!==null)tone(hz(key+BASS[i]-12),hz(key+BASS[i]-12)*.99,.18,.24,'triangle',d,tune);if(i%4===2)hiss(5200,4200,.035,.09,2,d,tune);if(i%8===4)hiss(1900,1100,.06,.14,1.2,d,tune);if(bar>1&&HIGH[i]!==null&&noise(bar*16+i)>.2)tone(hz(key+HIGH[i]+(bar>5?5:0)),hz(key+HIGH[i]+(bar>5?5:0))*.997,.15,.075,bar%4===3?'square':'triangle',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let banner=0,best=0,beaten=false,shake=0,known=false,zoom=0;const pops=[],POP=31;
function pop(text,x,y,c){const e=document.createElement('div');e.className='pop';e.textContent=text;e.style.color=c||'#fff';$('pops').append(e);pops.push({e,x,y,t:0});if(pops.length>5)pops.shift().e.remove()}
function happened(e,G){const m=G.s.me,L=G.R,kind=PLACES[L.place].pit;switch(e.k){
  case'level':build(G);fadeIn=1;zoom=0;camX=null;if(e.first){say(G.place.n,G.n>=12?'Once more, and harder':G.place.say,2);sound('bell')}break;
  case'again':fadeIn=.5;camX=null;sound('back');break;case'power':sound('power');break;
  case'jump':sound('jump');me.job=1;break;
  case'grab':sound('grab');me.anchor=null;me.rope=0;view.hooks[e.i].userData.hit=1;{const[x,y]=hookAt(L.hooks[e.i],G.s.t);for(let i=0;i<5;i++)drop(x,y,RZ+.2,'#fff2b8',2.6,.08,.35)}break;
  case'let':sound('let');if(e.good){me.spin=1;sound('nice',60,e.streak);if(e.p)pop(e.streak>1?`Perfect x${e.streak} +${e.p}`:`Perfect +${e.p}`,m.x,m.y+1.4,'#ffe27a');for(let i=0;i<8;i++)drop(m.x,m.y,.2,i%2?'#ffd23a':'#ffffff',3.4,.1,.5)}break;
  case'star':sound('star');if(e.p)pop('+'+e.p,e.x,e.y+.5,'#ffe27a');for(let i=0;i<14;i++)drop(e.x,e.y,.2,i%3?'#ffc62e':'#ffffff',3.6,.13,.7);break;
  case'hoop':sound('hoop');view.hoops[e.i].userData.k=1;pop('+'+e.p,L.hoops[e.i][0],L.hoops[e.i][1]+1.7,'#ff9dbb');for(let i=0;i<16;i++)drop(L.hoops[e.i][0],L.hoops[e.i][1]+J(2.4),J(1),i%2?'#ff4f7b':'#ffffff',3.4,.12,.7);break;
  case'tramp':sound('tramp');view.tramps[e.i].userData.k=1;puffs(m.x,1,'#ffffff',5,2.4,.14);me.spin=1;break;
  case'pad':sound('pad');puffs(m.x,m.y-.7,'#ffffff',4,2,.13);break;case'bump':sound('bump');shake=.12;puffs(m.x+Math.sign(-m.vx||1)*.3,m.y,'#ffffff',4,2,.13);break;
  case'ball':sound('ball');shake=.24;for(let i=0;i<12;i++)drop(e.x,e.y,.4,CONF[i%5],4.2,.12,.6);pop('Bonk!',e.x,e.y+1,'#fff');break;
  case'snap':{sound('snap');const[x,y]=hookAt(L.hooks[e.i],G.s.t);for(let i=0;i<14;i++)drop(x+J(.7),y+J(.7),.1,i%2?'#d9733f':'#8a3f1c',3,.15,.9);view.hooks[e.i].userData.ring.visible=false;break}
  case'spring':sound('spring');splash(m.x,kind);pop('Spring shoes!',m.x,2.4,'#8ff0a8');break;
  case'splash':if(e.late){sound('bell');say('Time is up','Try to keep moving',1.2)}else{sound(kind);splash(m.x,kind);shake=.12}break;
  case'land':sound('land');me.land=1;me.v=m.vx/SIZE;puffs(m.x,DECK+.1,'#ffffff',6,2.4,.15);if(G.phase==='won')G.ahead();break;
  case'done':{sound('win');try{localStorage.swingTaught='1'}catch(x){}known=true;const l=[];if(e.first)l.push('first try');if(e.fast)l.push('fast +'+e.fast);say('+'+e.p,l.join(', '),1.8);for(let k=0;k<30;k++)drop(L.end+J(2),m.y+J(3),J(2),CONF[k%5],5.5,.16,1.6);break}
  case'pick':offer(G,e.place);sound('power');break;
  case'over':sound('over');finish(G);break}}

/* ---------- the screen on top ---------- */
function say(a,b,secs){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=secs||1.5}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
function hintOf(G){if(known||G.n>0||G.phase!=='play'||banner>0)return'';const m=G.s.me,k=touchy()?'your finger':'<kbd>Space</kbd> or the mouse button';return!m.go?`Hold ${k} to throw your rope`:m.on>=0?m.vx>0&&m.vy>2?'Let go now!':'Keep holding. Let go when you swing up':target(G.s)>=0?'Hold again to catch the next ring':''}
const ICON={long:'<path d="M12 68C10 46 38 52 36 34S58 26 58 14" fill="none" stroke="#c98f3f" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="16" r="9" fill="none" stroke="#ffb52e" stroke-width="6"/><path d="M8 74h14" stroke="#c98f3f" stroke-width="7" stroke-linecap="round"/>',spring:'<path d="M14 14h20v18l24 7c6 2 8 6 8 12H14z" fill="#3f86e0"/><path d="M34 22h-8M34 29h-8" stroke="#fff" stroke-width="3"/><path d="M12 51h56" stroke="#fff" stroke-width="4"/><path d="M22 57l28 5-28 6 28 6" fill="none" stroke="#5b6b8e" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/>',magnet:'<path d="M14 40V34a24 24 0 0 1 48 0v6H48v-6a10 10 0 0 0-20 0v6z" fill="#e2502e"/><path d="M14 40h14v11H14zM48 40h14v11H48z" fill="#dfe6f2"/><path d="m38 52 4 8 9 1-6 6 2 9-9-4-8 4 1-9-6-6 9-1z" fill="#ffb52e"/>',aim:'<path d="M6 30h68" stroke="#7a4a2c" stroke-width="8"/><circle cx="25" cy="34" r="16" fill="#a9e3fb" stroke="#c98f3f" stroke-width="6"/><circle cx="55" cy="34" r="16" fill="#a9e3fb" stroke="#c98f3f" stroke-width="6"/><circle cx="14" cy="66" r="4" fill="#ff9d1c"/><circle cx="31" cy="62" r="4" fill="#ff9d1c"/><circle cx="48" cy="64" r="4" fill="#ff9d1c"/><circle cx="64" cy="71" r="4" fill="#ff9d1c"/>',glide:'<path d="M28 10h24l16 52-13-7-15 9-15-9-13 7z" fill="#fff" stroke="#3f86e0" stroke-width="4" stroke-linejoin="round"/><path d="M40 12v50M32 14 25 54M48 14l7 40" stroke="#bcd3f2" stroke-width="3"/><path d="M28 10h24" stroke="#e2502e" stroke-width="7" stroke-linecap="round"/>',turbo:'<path d="M46 6 16 44h20l-6 30 34-42H43z" fill="#ffc62e" stroke="#d98a00" stroke-width="4" stroke-linejoin="round"/>',tries:'<circle cx="40" cy="40" r="25" fill="none" stroke="#ffb52e" stroke-width="11"/><path d="M40 27v26M27 40h26" stroke="#27304a" stroke-width="6" stroke-linecap="round"/>'},svg=k=>`<svg viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg>`;
let pickAt=0;
function offer(G,place){$('cards').innerHTML='';$('next').textContent=`One more try for you. Next: ${PLACES[place].n}`;G.offer.forEach(k=>{const b=document.createElement('button');b.className='card';b.innerHTML=svg(k)+'<b></b><span></span>';b.children[1].textContent=POWERS[k].n;b.lastChild.textContent=POWERS[k].d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;$('banner').classList.remove('on');letGo();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},450);pickAt=performance.now()}
function choose(k){if(performance.now()-pickAt<450&&!QS.has('test'))return;$('pick').hidden=true;letGo();focus();G.choose(k);for(const e of G.events.splice(0))happened(e,G)}
function hud(G,dt){set('points',G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('tries',G.tries,v=>{$('n').textContent=v;$('tries').setAttribute('aria-label',v+' tries left');$('tries').classList.toggle('low',v<=2);if(v<(shown.was??v)){$('tries').classList.remove('hit');void $('tries').offsetWidth;$('tries').classList.add('hit')}shown.was=v});
  set('where',G.n,v=>$('where').textContent=`Level ${v+1}  ${G.place.n}`);set('pows',[...G.powers].join(),()=>$('pows').innerHTML=[...G.powers].map(svg).join(''));
  set('way',Math.round(clamp(G.s.me.x/G.R.end)*100),v=>$('way').firstChild.style.width=v+'%');
  const left=Math.ceil(G.R.limit-G.s.run);set('clock',G.phase==='play'&&left<=10?Math.max(0,left):-1,v=>{$('clock').hidden=v<0;$('clock').textContent=v;if(v>=0)sound('tock',300)});
  set('hint',hintOf(G),v=>{$('hint').hidden=!v;$('hint').innerHTML=v});
  if(best&&!beaten&&G.score>best){beaten=true;sound('best');say('New best!','')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,q=G.stats,info=`${q.levels} level${q.levels===1?'':'s'}, ${q.stars} star${q.stars===1?'':'s'}, ${q.perfect} perfect swing${q.perfect===1?'':'s'}, reached ${G.place.n.replace(/^The /,'the ').replace(/^Over the Roofs/,'the roofs')}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.swingBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)setTimeout(()=>$('again').focus(),300)},700);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},2700)}

/* ---------- controls: one button ---------- */
const keys=new Set(),fingers=new Set();let paused=false,G=null;
const MINE=['Space','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],playing=()=>G&&!title&&G.phase!=='over'&&G.phase!=='pick',letGo=()=>{keys.clear();fingers.clear()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;
  if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled&&!e.repeat){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden&&!e.repeat){e.preventDefault();$('again').click()}return}
  if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&G.offer[n])choose(G.offer[n]);else if(/Arrow|Key[AD]/.test(c)){e.preventDefault();const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down|KeyD/.test(c)?1:-1)+l.length)%l.length].focus()}return}
  if(MINE.includes(c))e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter'){e.preventDefault();pause(false)}return}if(MINE.includes(c))keys.add(c)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{letGo();if(playing())pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause(true)});
$('view').addEventListener('contextmenu',e=>e.preventDefault());$('view').addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='touch'&&!touchy()){document.body.classList.add('touch');resize()}if(e.button>0||!playing()||paused)return;fingers.add(e.pointerId)});
const up=e=>fingers.delete(e.pointerId);addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('go').onclick=()=>begin();$('again').onclick=()=>{$('end').hidden=true;begin()};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
function pause(on){if(on&&!playing())return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>keys.size>0||fingers.size>0;

/* ---------- drawing one moment ---------- */
let title=true,fadeIn=0,camX=null,stepT=0,view_={h:15,top:50};
function draw(G,dt,t,k){if(title){const m=G.s.me,h=G.R.hooks[0],a=Math.sin(t*1.75)*.62;m.go=true;m.on=0;m.vx=Math.cos(t*1.75)*4*Math.cos(a);m.vy=Math.cos(t*1.75)*4*Math.sin(a);k.x=h.x+Math.sin(a)*3.7;k.y=h.y-Math.cos(a)*3.7}
  const L=G.R,S=G.s,m=S.me,p=L.place,T=S.t+k.dt,tgt=G.phase==='play'&&m.on<0?target(S):-1;
  L.hooks.forEach((h,i)=>{const g=view.hooks[i],u=g.userData,[x,y]=hookAt(h,T),q=S.hooks[i];g.position.set(x,y,RZ);u.ring.visible=!q.gone;u.hit=Math.max(0,(u.hit||0)-dt*3);const weak=h.k==='weak'&&m.on===i?q.used/h.hold:0;if(weak>.3&&!CALM){u.ring.position.set(J(.05)*weak,J(.05)*weak,0);if(dt)sound('crack',260-weak*140)}else u.ring.position.set(0,0,0);
    u.k=(u.k||1)+((i===tgt?1.28+Math.sin(t*9)*.07:1)-(u.k||1))*(1-Math.exp(-dt*16));u.ring.scale.setScalar(u.k+u.hit*.25);if(i===tgt)halo.put(x,y,RZ+.12,0,0,0,2.5,undefined,1,goldC);if(p>1&&p===3)halo.put(x,y+2.9,-4,0,0,0,5.4,undefined,1,lampC)});
  view.tramps.forEach(o=>{const u=o.userData;u.k=Math.max(0,(u.k||0)-dt*2.6);o.scale.y=1-Math.sin(u.k*PI*3)*.3*u.k});
  view.hoops.forEach((o,i)=>{const u=o.userData;if(S.hoop[i]){u.k=Math.max(0,u.k-dt*2.6);o.scale.setScalar(1+(1-u.k)*.5);o.material.opacity=u.k;o.visible=u.k>.01}else{u.k=0;o.visible=true;o.material.opacity=1;o.scale.setScalar(1+Math.sin(t*4+i)*.03)}});
  view.balls.forEach((o,i)=>{o.rotation.z=ballAt(L.balls[i],T)[2]});
  S.star.forEach((s,i)=>{if(s.got)return;starM.put(s.x,s.y+Math.sin(t*2.4+i)*.09,0,0,t*2+i,0,1.25);halo.put(s.x,s.y,-.35,0,0,0,1.9,undefined,1,goldC)});
  drawStudent(G,k,dt,t);
  // where letting go now would take you: with the goggles, and in the very first level
  if(!title&&m.on>=0&&G.phase==='play'&&(G.powers.has('aim')||!known&&G.n===0)&&m.vx>0){let x=k.x,y=k.y,vx=m.vx*1.04,vy=m.vy*1.04+.5;for(let i=1;i<22;i++){for(let j=0;j<3;j++){vy-=17/60;x+=vx/60;y+=vy/60}if(y<.4)break;if(i%2)orbs.put(x,y,.1,0,0,0,.13*(1-i/30),undefined,undefined,aimC)}}
  for(let i=bits.length;i--;){const q=bits[i];q.l-=dt;if(q.l<=0){bits.splice(i,1);continue}q.vy-=11*dt;q.vx*=1-dt*1.5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt;const f=Math.min(1,q.l*4)*q.s;drops.put(q.x,q.y,q.z,q.r,q.r*1.3,q.r*.7,f,f,f,q.c)}
  for(let i=smoke.length;i--;){const q=smoke[i];q.l-=dt;if(q.l<=0){smoke.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*3;orbs.put(q.x,q.y,q.z,0,0,0,q.s*Math.sin(clamp(q.l/q.t)*PI*.9+.2),undefined,undefined,q.c)}
  for(let i=chunks.length;i--;){const q=chunks[i];q.l-=dt;q.vy-=(q.k==='balloons'?7:17)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt;if(q.l<=0||q.y<-.8){chunks.splice(i,1);continue}if(q.k==='foam')flying.put(q.x,q.y,q.z,q.r,q.r*.7,0,1.1,undefined,undefined,q.c);else if(q.k==='balloons')globes.put(q.x,q.y,q.z,q.r*.2,0,q.r*.1,.74,undefined,undefined,q.c)}
  for(const a of all)a.done();
  {const f=view.flag.geometry.attributes.position;for(let i=0;i<f.count;i++){const a=(f.getX(i)+.75)/1.5;f.setZ(i,Math.sin(a*3+f.getY(i)*.7-t*4)*.16*a)}f.needsUpdate=true}
  // the camera: a little ahead of the student, and higher only when somebody flies very high
  const lead=clamp(m.vx*.28,-1.5,3.4)+view_.w*.12,want=G.phase==='won'||G.phase==='pick'?L.end+4.6:title?4.6:Math.max(k.x+(m.go?lead:view_.w*.2),-2+view_.w*.3);if(camX===null||title)camX=want;else camX+=(want-camX)*(1-Math.exp(-dt*(G.phase==='won'?3:6)));
  shake=Math.max(0,shake-dt);const sh=CALM?0:shake*.6,z=ease(zoom=clamp(zoom+(G.phase==='won'&&m.down||G.phase==='pick'?dt*1.6:-dt*4))),D=view_.d*(1-.36*z),cy=mix(view_.cy,DECK+view_.h*.21,z);camera.position.set(camX+J(sh),cy+1.6+J(sh),D);camera.lookAt(camX,cy,0);
  sun.position.set(camX-7,24,15);sun.target.position.set(camX,3,0);sky.position.copy(camera.position);eyes();follow(camX,p);drawPit(PLACES[p].pit,camX,dt);poolM.uniforms.t.value=t;
  if(p===3){wheel.position.set(camX*.72+17,6.5,-34);wheel.spin.rotation.z=t*.12;wheel.cars.forEach((c,i)=>{const a=i/12*TAU+t*.12;c.position.set(Math.cos(a)*9,Math.sin(a)*9,.1)})}
  fadeIn=Math.max(0,fadeIn-dt*3.2);set('fade',fadeIn.toFixed(2),v=>$('fade').style.opacity=v);
  for(let i=0;i<pops.length;i++){const q=pops[i];q.t+=dt;if(q.t>1.1){q.e.remove();pops.splice(i--,1);continue}P3.set(q.x,q.y+q.t*1.1,0).project(camera);q.w||=q.e.offsetWidth;const X=clamp((P3.x+1)/2*innerWidth,q.w/2+8,innerWidth-q.w/2-8),at=d=>clamp((1-P3.y)/2*innerHeight+d,70,innerHeight-20),free=d=>pops.every((o,j)=>j>=i||Math.abs(o.X-X)>(o.w+q.w)/2+4||Math.abs(o.Y-at(d))>=POP-1);q.dy=[q.dy||0,-POP,POP,-POP*2,POP*2,-POP*3,POP*3].find(free)||0;q.X=X;q.Y=at(q.dy);q.e.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${q.Y.toFixed(1)}px) scale(${(q.t<.12?.6+q.t*4:1).toFixed(2)})`;q.e.style.opacity=clamp((1.1-q.t)*4)}
  R.render(scene,camera)}
const aimC=new THREE.Color('#fff2a8'),lampC=new THREE.Color('#ffb25a').multiplyScalar(.75);

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){const w=innerWidth,h=Math.max(1,innerHeight),T=Math.tan(camera.fov*PI/360),a=w/h;R.setSize(w,h,false);camera.aspect=a;let H=14.9,cy=6.75;if(title){H=12.4;cy=7.7;if(a<1)H=15}if(H*a<13.2){H=13.2/a;cy=Math.min(8.4,6.75+(H-14.9)*.16)}view_={d:H/2/T,w:H*a,h:H,cy};camera.near=Math.max(1,view_.d-22);camera.far=view_.d+140;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false,before=null;
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places
const snap=G=>({s:G.s,x:G.s.me.x,y:G.s.me.y,t:G.s.t,dt:0});
function between(a,b,k){return!a||a.s!==b.s?b:{s:b.s,x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),t:b.t,dt:(a.t-b.t)*(1-k)}}
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){left=Math.min(left+dt,.1);while(left>=1/60-1e-6){before=snap(G);G.step(1/60,!!input());left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G);stepT-=dt;if(stepT<=0&&G.s.me.down&&G.s.me.vx>2){stepT=.17;sound('step',90)}}
  const now=snap(G);draw(G,paused?0:dt,clock,title||hold||paused?now:between(before,now,clamp(left*60)));if(!title)hud(G,paused?0:dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||!me)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){bits.length=smoke.length=chunks.length=0;for(const q of pops.splice(0))q.e.remove();left=0;before=null;shake=0;banner=0;$('banner').classList.remove('on');for(const k in shown)delete shown[k];if(me)me.s=null}
function begin(){try{best=HOST?HOST.best||0:+localStorage.swingBest||0;known=best>0||localStorage.swingTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('pick').hidden=$('end').hidden=true;document.body.classList.add('live');wipe();G=newGame(Math.random);beaten=false;beat=0;
  G.start();for(const e of G.events.splice(0))happened(e,G);letGo();paused=false;$('paused').hidden=true;resize();focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');const bar_=v=>$('bar').style.width=v*100+'%';bar_(.2);await student(HOST&&HOST.look||LOOK);bar_(.7);quality(0);
    // every place and every kind of thing is drawn once now, so nothing has to be prepared in the middle of a level
    const all_=p=>({n:p*3,place:p,l:0,hooks:[{k:'ring',x:4.6,y:10.2},{k:'move',x:12,y:9.6,ax:1,w:1,p:0},{k:'weak',x:19,y:10,hold:1.5}],stars:[[8.4,8]],hoops:[[14,7]],towers:[{x:8.4,w:1.4,h:3}],tramps:[{x:15.5,w:2.6}],balls:[{x:22,y:12.8,l:6,a:.4,w:1.5,p:0}],end:27,limit:45,par:9,rate:1});
    for(const p of[1,2,3,0]){G=newGame(()=>.4,{n:p*3,level:all_(p)});G.start();G.events.length=0;build(G);rope.visible=claw.visible=knot.visible=true;for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}follow(0,p,true);drawPit(PLACES[p].pit,0,0,true);await programs(R,scene,camera);R.render(scene,camera);bar_(.75+p*.06)}
    bar_(1);resize();draw(G,.016,0,snap(G));requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus();setTimeout(()=>lightStudent(me.st,shapes),250)}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/swing: stop the clock and step it by hand
if(QS.has('test'))window.SWING={get G(){return G},set G(g){wipe();$('pick').hidden=true;G=g;for(const e of G.events.splice(0))happened(e,G)},THREE,begin,advance,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,makeLevel,hookAt,ballAt,target,SKILL,fly,SIZE,choose,splash,get me(){return me},get view(){return view},known:v=>{known=v},hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier},pace};
