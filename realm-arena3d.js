/* The Realm's battle arena as a real 3D place.
   Every land (KINDS) is built here: its floor and wall, grass, trees and houses, hills and sky. The fighters of realm-fig3d.js stand in
   it as they are, and one camera behind the student's champions sees it all. A computer that is too slow gets fewer pixels, and then a
   simpler shadow (arena.level).
   The light of the place is worked out once and painted into its pictures (arena-3d/tools), so drawing it costs little; only the
   fighters' shadows are made anew for every frame.
   How the screen and the place fit together: realm-view.js works out every move for the resting camera, as spots on the screen. spotOf()
   takes such a spot back to where it is in the place, so every leap, throw and run of the skills works here without a change. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {decoder} from './renbattle/brontos3d.js';
import * as props from './realm-props3d.js?v=202612261141';
import {softCircle} from './realm-rounds.js?v=202612261141';
import {fitPictures,freshBones,easyShadows,keptStep} from './realm-light.js?v=202612261141';
easyShadows();   // before the first material is drawn

const BASE=new URL('.',import.meta.url).href,VER='?3';
const KINDS=new Set(['wind','fire','water','dark','snow','light','arena','archive']);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TREES=/^(tree|birch|pine|blossom|burnt|palm|golden|twisted|mushroom|frost|snowpine)$/;
const pic=(f,o={})=>new Promise((ok,no)=>new THREE.TextureLoader().load(BASE+'art/'+f+VER,t=>{t.flipY=!!o.flip;t.anisotropy=o.sharp||1;if(o.tile)t.wrapS=t.wrapT=THREE.RepeatWrapping;ok(t)},undefined,no));

/* ---------- the place ---------- */
// colors are the finished ones of the pictures, so they go to the screen as they are. dark: 0 to 1, when night falls over the arena
const FOG='uniform vec3 fogC;uniform vec2 fogD;uniform float dark;vec3 fogged(vec3 c,float d){c=mix(c,fogC,clamp((d-fogD.x)/(fogD.y-fogD.x),0.,1.));return c*(1.-.72*dark)+vec3(.02,.01,.05)*dark;}';
const VIEWED='vec4 mvPosition=vec4(position,1.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;';
// the files of a place, for whoever wants them in the browser's cache beforehand (rlFightAhead in realm-images.js)
export const arenaFiles=kind=>kind==='archive'?['.json','-floor.webp','-wall.webp','-wall-d.png','-books.webp','-books-d.png'].map(f=>'art/a3-'+kind+f+VER):['models/arena-'+kind+'.glb',...['.json','-floor.webp','-ground.webp','-grass.webp'].map(f=>'art/a3-'+kind+f+VER)];
async function build(kind){
  if(kind==='archive')return hall(kind);
  const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const[J,G,floor,light,grass]=await Promise.all([fetch(BASE+'art/a3-'+kind+'.json'+VER).then(r=>r.json()),L.loadAsync(BASE+'models/arena-'+kind+'.glb'),pic(`a3-${kind}-floor.webp`,{sharp:8}),pic(`a3-${kind}-ground.webp`),pic(`a3-${kind}-grass.webp`,{tile:true,sharp:4})]);
  const g=new THREE.Group(),raw=c=>{const v=new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace);return v},U={fogC:{value:raw(J.fog[0])},fogD:{value:new THREE.Vector2(J.fog[1],J.fog[2])},dark:{value:0},time:{value:0}};
  const mat=(o,vs,fs)=>new THREE.ShaderMaterial({...o,uniforms:{...U,...o.uniforms},vertexShader:vs,fragmentShader:'precision highp float;'+FOG+fs}),part={};
  G.scene.updateMatrixWorld(true);G.scene.children.forEach(n=>n.traverse(m=>{if(m.isMesh)part[n.name]=m}));
  // the floor with its wall
  const M=new THREE.Matrix4().compose(V(...J.at),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),J.rot),V(...J.scale)).multiply(part[J.floor].matrixWorld);
  const put=(geo,m,order=0)=>{const o=new THREE.Mesh(geo,m);o.matrixAutoUpdate=false;o.renderOrder=order;o.frustumCulled=false;g.add(o);return o};
  put(part[J.floor].geometry,mat({side:THREE.DoubleSide,uniforms:{t:{value:floor}}},`varying vec2 v;varying float d;void main(){v=uv;${VIEWED}d=-mvPosition.z;}`,'uniform sampler2D t;varying vec2 v;varying float d;void main(){gl_FragColor=vec4(fogged(texture2D(t,v).rgb,d),1.);}')).matrix.copy(M);
  // the fighters' shadows on it. Drawn in the row of the solid things, before the fighters
  const sh=new THREE.ShadowMaterial({opacity:.5,color:0x140c18,side:THREE.DoubleSide,transparent:false,blending:THREE.CustomBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),so=put(part[J.floor].geometry,sh,1);so.matrix.copy(M);so.receiveShadow=true;
  // a painted disc in the middle of some floors
  if(J.disc){const[x,y,z,r]=J.disc,c=new THREE.CircleGeometry(r,96).rotateX(-Math.PI/2),t=await pic(`a3-${kind}-disc.webp`,{sharp:8});put(c,mat({uniforms:{t:{value:t}}},`varying vec2 v;varying float d;void main(){v=uv;${VIEWED}d=-mvPosition.z;}`,'uniform sampler2D t;varying vec2 v;varying float d;void main(){gl_FragColor=vec4(fogged(texture2D(t,v).rgb,d),1.);}')).matrix.makeTranslation(x,y,z);const o=put(c,sh,1);o.matrix.makeTranslation(x,y,z);o.receiveShadow=true}
  // grass and far hills. Same shape as in arena-3d/tools/bake.js
  {const n=84,geo=new THREE.PlaneGeometry(260,260,n,n),P=geo.attributes.position;geo.rotateX(-Math.PI/2);
    for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),k=Math.max(0,Math.hypot(x,z)-J.R*1.15);P.setY(i,(Math.sin(x*.13)+Math.cos(z*.17+1))*.35*Math.min(1,k/8)*(J.sea?.3:1)+(z<0&&!J.sea?Math.pow(Math.max(0,-z-40),1.2)*.03*(1+.4*Math.sin(x*.08)):0))}
    const[a,b,c,d]=J.area;put(geo,mat({uniforms:{t:{value:grass},l:{value:light},box:{value:new THREE.Vector4(a,c,b-a,d-c)}}},`varying vec3 w;varying float d;void main(){w=position;${VIEWED}d=-mvPosition.z;}`,
      'uniform sampler2D t,l;uniform vec4 box;varying vec3 w;varying float d;void main(){vec3 c=texture2D(t,w.xz*.1).rgb,k=texture2D(l,clamp((w.xz-box.xy)/box.zw,.002,.998)).rgb;gl_FragColor=vec4(fogged(c*pow(pow(k,vec3(2.2))*2.,vec3(.4545))*1.1,d),1.);}'))}
  if(J.sea){const o=put(new THREE.PlaneGeometry(600,160),mat({uniforms:{c:{value:raw(J.sea)}}},`varying float d;void main(){${VIEWED}d=-mvPosition.z;}`,'uniform vec3 c;varying float d;void main(){gl_FragColor=vec4(fogged(c,d),1.);}'));o.matrix.makeRotationX(-Math.PI/2).setPosition(0,.5,-132)}
  for(const[c,z,P]of J.hills){const s=new THREE.Shape();s.moveTo(-170,-5);for(let i=0;i<P.length;i+=2)s.lineTo(P[i],P[i+1]);s.lineTo(170,-5);const o=put(new THREE.ShapeGeometry(s),new THREE.ShaderMaterial({uniforms:{...U,c:{value:raw(c)}},vertexShader:`void main(){${VIEWED}}`,fragmentShader:'uniform vec3 c;uniform float dark;void main(){gl_FragColor=vec4(c*(1.-.72*dark),1.);}'}));o.matrix.makeTranslation(0,0,z)}
  {const s=J.sky.map(raw),o=put(new THREE.PlaneGeometry(700,120),new THREE.ShaderMaterial({uniforms:{...U,a:{value:s[0]},b:{value:s[1]},c:{value:s[2]}},vertexShader:`varying float h;void main(){h=position.y/60.;${VIEWED}}`,fragmentShader:'uniform vec3 a,b,c;uniform float dark;varying float h;void main(){vec3 k=h<.35?mix(c,b,clamp(h/.35,0.,1.)):mix(b,a,(h-.35)/.65);gl_FragColor=vec4(k*(1.-.8*dark),1.);}'}));o.matrix.makeTranslation(0,0,-170)}
  // trees and houses: one drawing per kind, however many stand there. The trees sway
  const lin=c=>new THREE.Color(c),H=J.hemi,S=J.sun,by={};for(const p of J.place)(by[p[0]]||(by[p[0]]=[])).push(p);
  const Lt={sunC:{value:lin(S[0]).multiplyScalar(S[1]/Math.PI)},skyC:{value:lin(H[0]).multiplyScalar(H[2]/Math.PI)},soilC:{value:lin(H[1]).multiplyScalar(H[2]/Math.PI)},sunD:{value:V(...J.sunAt).normalize()}};
  for(const n in by){const m=part[n],L=by[n],geo=m.geometry.clone(),o=new THREE.InstancedMesh(geo,mat({side:THREE.DoubleSide,uniforms:{...Lt,t:{value:m.material.map},sway:{value:TREES.test(n)?1:0}}},
      `attribute vec3 ib;uniform float time,sway;uniform vec3 sunC,skyC,soilC,sunD;varying vec2 v;varying vec3 k;varying float d;
void main(){v=uv;vec4 p=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);float y=max(0.,p.y-ib.x);
float b=y*y*.0032*sway;p.x+=b*(sin(time*1.1+ib.y)+.5*sin(time*2.7+ib.y*2.3+y));p.z+=b*.6*sin(time*.9+ib.y*1.7);
k=(sunC*max(0.,dot(n,sunD))+mix(soilC,skyC,n.y*.5+.5))*ib.z*mix(.55,1.,clamp(y/3.5,0.,1.));p.z+=modelMatrix[3].z;vec4 q=viewMatrix*p;d=-q.z;gl_Position=projectionMatrix*q;}`,
      'uniform sampler2D t;varying vec2 v;varying vec3 k;varying float d;void main(){vec3 c=texture2D(t,v).rgb;c=pow(pow(c,vec3(2.2))*k,vec3(.4545))*1.1;gl_FragColor=vec4(fogged(c,d),1.);}'),L.length),ib=new Float32Array(L.length*3),q=new THREE.Quaternion(),T=new THREE.Matrix4();
    L.forEach(([,x,y,z,s,r],i)=>{o.setMatrixAt(i,T.compose(V(x,y,z),q.setFromAxisAngle(V(0,1,0),r),V(s,s,s)).multiply(m.matrixWorld));ib.set([y,(x*1.7+z*.9)%6.28,.9+.2*Math.abs(Math.sin(x*3.1+z))],i*3)});
    if(m.material.map)m.material.map.colorSpace=THREE.NoColorSpace;geo.setAttribute('ib',new THREE.InstancedBufferAttribute(ib,3));o.frustumCulled=false;o.matrixAutoUpdate=false;g.add(o)}
  return settle(kind,J,g,U,sh)}
// the Archive is a hall: its floor, and its walls as a picture stretched over their real shape. H.at, H.look, H.fov, H.asp: from where it was painted (arena-3d/tools/hall.js)
async function hall(kind){const J=await fetch(BASE+'art/a3-'+kind+'.json'+VER).then(r=>r.json()),H=J.hall,g=new THREE.Group(),raw=c=>new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace),U={fogC:{value:raw(J.fog[0])},dark:{value:0},time:{value:0}},
    [floor,...P]=await Promise.all([pic(`a3-${kind}-floor.webp`,{sharp:8}),...['wall','wall-d','books','books-d'].map(n=>pic(`a3-${kind}-${n}.${/d$/.test(n)?'png':'webp'}`,{sharp:4}))]),
    put=(geo,m,order=0)=>{const o=new THREE.Mesh(geo,m);o.renderOrder=order;o.frustumCulled=false;g.add(o);return o},paint=t=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,t:{value:t}},vertexShader:`varying vec2 v;void main(){v=uv;${VIEWED}}`,fragmentShader:'uniform sampler2D t;uniform float dark;varying vec2 v;void main(){vec4 c=texture2D(t,v);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*(1.-.72*dark)+vec3(.02,.01,.05)*dark,1.);}'}),
    [x0,x1,z0,z1]=H.area,F=new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,.15,(z0+z1)/2),uv=F.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
  put(F,paint(floor));const sh=new THREE.ShadowMaterial({opacity:.5,color:0x140c18,transparent:false,blending:THREE.CustomBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});put(F,sh,1).receiveShadow=true;
  const c=new THREE.PerspectiveCamera(H.fov,H.asp);c.position.set(...H.at);c.lookAt(...H.look);c.updateMatrixWorld();const ty=Math.tan(H.fov*Math.PI/360),tx=ty*H.asp,[W,N]=H.grid;
  for(const[t,d]of[[P[0],P[1]],[P[2],P[3]]]){const cv=document.createElement('canvas');cv.width=W;cv.height=N;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(d.image,0,0);const D=x.getImageData(0,0,W,N).data,at=[],q=[],I=[],far=i=>D[i*4]*256+D[i*4+1];
    for(let i=0;i<W*N;i++){const u=i%W/(W-1),v=(i/W|0)/(N-1),z=Math.min(65534,far(i))/65535*H.far,p=V((u*2-1)*tx*z,(1-v*2)*ty*z,-z).applyMatrix4(c.matrixWorld);at.push(p.x,p.y,p.z);q.push(u,v);if(i%W<W-1&&i<W*(N-1)){const k=[i,i+W,i+1,i+W+1];if(k.every(j=>far(j)<65535))I.push(k[0],k[1],k[2],k[2],k[1],k[3])}}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(at,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));o.setIndex(I);d.dispose();put(o,paint(t))}
  return settle(kind,J,g,U,sh)}
// the place on the height where the battle has its floor (BH.floor), and how that floor rises and falls under the fighters
function settle(kind,J,g,U,sh){
  const Y=J.floorY,F=Y.flat().filter(v=>v!=null).sort((a,b)=>a-b),mid=F[F.length>>1],n=Y.length,r=(n-1)/2*(J.step||2),big=J.hall?1.25:1;g.scale.setScalar(big);g.position.y=BH.floor-mid*big;   // big: the hall's walls end where its painter saw their ends, so it is made larger for a camera further away
  // heart: how far from its own zero the middle of the place is. shift() lays it halfway between the two teams
  const heart=J.disc?J.disc[2]:0,shift=()=>{const[a,e]=bhRows();g.position.z=(a+e)/2-heart};shift();
  const rise=(x,z)=>{x/=big;z=(z-g.position.z)/big;const a=Math.max(0,Math.min(n-1.001,(x+r)/(J.step||2))),b=Math.max(0,Math.min(n-1.001,(z+r)/(J.step||2))),i=a|0,j=b|0,u=a-i,w=b-j,at=(p,q)=>Y[p][q]==null?mid:Y[p][q];return(at(j,i)*(1-u)+at(j,i+1)*u)*(1-w)+(at(j+1,i)*(1-u)+at(j+1,i+1)*u)*w-mid};
  g.updateMatrixWorld(true);return{kind,group:g,U,rise,shift,sun:V(...J.sunAt),shadow:sh,drop(){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose();for(const k in o.material.uniforms||{}){const t=o.material.uniforms[k].value;if(t&&t.isTexture)t.dispose()}o.material.dispose()}})}}}

/* ---------- pictures lying in the place, under the fighters ---------- */
const BLEND={transparent:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthTest:false,depthWrite:false};
// the effects on the floor (fxFloor in realm-arenafx.js), laid between the floor and the fighters. Both sides: the canvas counts downwards, which turns the sheet over
// order 6: over the fighters, but under those who stand in front (front(), for fxHits)
function floorSheet(order=2){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({...BLEND,side:THREE.DoubleSide,uniforms:{t:{value:null},m:{value:new THREE.Vector4(1,1,0,0)},b:{value:new THREE.Vector4(0,0,1,1)}},vertexShader:'uniform vec4 m,b;varying vec2 v;void main(){v=mix(b.xy,b.zw,uv);gl_Position=vec4(m.zw+vec2(v.x,-v.y)*m.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}'}));m.frustumCulled=false;m.renderOrder=order;m.visible=false;return m}
// an effects canvas onto its sheet: only the part that is drawn on (fxWatch in realm-arenafx.js) is sent to the graphics card, and shown. false: it is empty
function send(R,u,c){const W=c.width,H=c.height,B=c.fxBox||[0,0,W,H],x=Math.max(0,Math.floor(B[0])-2),y=Math.max(0,Math.floor(B[1])-2),w=Math.min(W,Math.ceil(B[2])+2)-x,h=Math.min(H,Math.ceil(B[3])+2)-y;if(!(w>0&&h>0))return false;
  let t=u.t.value;if(!t||t.image!==c||t.w!==W||t.h!==H){if(t)t.dispose();t=u.t.value=new THREE.CanvasTexture(c);t.premultiplyAlpha=true;t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.w=W;t.h=H}
  u.b.value.set(x/W,y/H,(x+w)/W,(y+h)/H);const at=R.properties.get(t).__webglTexture;if(!at){t.needsUpdate=true;return true}
  const g=R.getContext(),from=(b,d)=>{g.pixelStorei(g.UNPACK_SKIP_PIXELS,b);g.pixelStorei(g.UNPACK_SKIP_ROWS,d)};R.state.activeTexture(g.TEXTURE0);R.state.bindTexture(g.TEXTURE_2D,at);
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  from(x,y);g.texSubImage2D(g.TEXTURE_2D,0,x,y,w,h,g.RGBA,g.UNSIGNED_BYTE,c);from(0,0);return true}
// whoever stands nearer to the viewer than a blow from close by is drawn after its effects
function front(F,z){const on=z!=null&&F.see.p.z>z;if(on===!!F.near)return;F.near=on;for(const o of F.meshes)o.renderOrder=on?7:5}
// the moving ring of whose turn it is, or of whom you can pick (the same pictures as .rlb-ring in realm-elemfx.js)
const AURA={};
// one that takes the color of the land (FX3_LAND in realm-fx3.js) is kept once for each color
const auraKey=name=>{const c=fx3Dye('aura-'+name);return c?name+c[0]:name};
function aura(name){const k=auraKey(name),dye=fx3Dye('aura-'+name);if(!AURA[k]){AURA[k]=new THREE.TextureLoader().load(new URL(fx3Src('aura-'+name),BASE).href,t=>{if(!dye)return;const c=document.createElement('canvas');c.width=t.image.naturalWidth;c.height=t.image.naturalHeight;fx3Tint(c.getContext('2d'),t.image,0,0,c.width,c.height,dye);t.image=c});AURA[k].premultiplyAlpha=true}return AURA[k]}
function ring(){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({...BLEND,uniforms:{t:{value:null},f:{value:0},a:{value:0},w:{value:1}},vertexShader:'uniform float w,f;varying vec2 v;void main(){v=vec2((uv.x+f)/16.,uv.y);vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=vec2(uv.x-.5,(uv.y-.383)*.5833)*w;gl_Position=projectionMatrix*c;}',fragmentShader:'uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=texture2D(t,v)*a;}'}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;return m}

/* ---------- a fighter's looks ----------
   What the battle screen does to a painted fighter with a CSS filter, done to the model: white when he is hit, grey when frozen, a glow
   around him, fading away. Every figure gets his own copies of his materials for it. */
export function wear(F){const fx=F.fx={gain:{value:new THREE.Vector4(1,0,0,1)},glow:{value:new THREE.Vector4(0,0,0,0)},cut:{value:new THREE.Vector4(0,0,1,0)},edge:{value:new THREE.Color()}};F.mats=[];F.meshes=[];
  F.api.root.traverse(o=>{const m=o.material;if(!o.isMesh||!m||m.isShaderMaterial||Array.isArray(m)||!m.isMeshStandardMaterial)return;const c=m.clone(),old=m.onBeforeCompile,key=m.customProgramCacheKey();
    c.onBeforeCompile=(s,r)=>{old.call(c,s,r);s.uniforms.fxGain=fx.gain;s.uniforms.fxGlow=fx.glow;s.uniforms.fxCut=fx.cut;s.uniforms.fxEdge=fx.edge;
      // cut: he is only there up to this height (how ragged the rim is, how broad its color, how fine; less than 0: hatched like a drawing)
      s.vertexShader='varying vec3 vFx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFx=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='uniform vec4 fxGain,fxGlow,fxCut;uniform vec3 fxEdge;varying vec3 vFx;\nfloat fxH(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}\n// torn flakes: the number of the nearest of many scattered points\nfloat fxN(vec3 q){vec3 c=floor(q);float m=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){vec3 g=c+vec3(i,j,k);float h=fxH(g);vec3 o=g+vec3(h,fxH(g+3.7),fxH(g+9.1))-q;float d=dot(o,o);if(d<m){m=d;id=fract(h*7.31);}}return id;}\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{vec3 c=gl_FragColor.rgb;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),fxGain.y)*fxGain.x+fxGain.z;float e=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);gl_FragColor=vec4(mix(c,fxGlow.rgb,min(1.,e*fxGlow.a)),gl_FragColor.a*fxGain.w);
if(fxCut.w!=0.&&vFx.y>fxCut.x-fxCut.y*.5-fxCut.z){float n;if(fxCut.w>0.)n=fxN(vFx*fxCut.w*vec3(1.3,.75,1.3));else n=abs(fract((vFx.x+vFx.z*.7-vFx.y*.55)*-fxCut.w)-.5)*2.;
 float d=vFx.y-fxCut.x+(n-.5)*fxCut.y;if(d>0.)discard;gl_FragColor.rgb=mix(gl_FragColor.rgb,fxEdge,smoothstep(-fxCut.z,-fxCut.z*.25,d));}}`)};
    c.customProgramCacheKey=()=>key+'|fx';o.material=c;F.mats.push(c);F.meshes.push(o);o.renderOrder=5;o.castShadow=true;o.receiveShadow=true})}
// the CSS filter of his box: brightness, grey, and the color of a glow
const FILTER={};
function filterOf(s){if(FILTER[s])return FILTER[s];const n=k=>{const m=s.match(new RegExp(k+'\\(([\\d.]+)\\)'));return m?+m[1]:null},b=n('brightness'),g=n('grayscale'),t=n('saturate'),c=[...s.matchAll(/rgba?\(([\d., ]+)\)[^)]*drop|drop-shadow\(rgba?\(([\d., ]+)\)/g)].pop();
  const o={gain:b==null?1:Math.min(1.6,b),add:b>1.6?Math.min(.55,(b-1.6)*.4):0,grey:Math.max(g||0,t==null||t>1?0:1-t),glow:c?(c[1]||c[2]).split(',').map(v=>+v/255):null};if(Object.keys(FILTER).length<400)FILTER[s]=o;return o}

/* ---------- the battle in it ---------- */
export const arena={on:false,kind:'',place:null,busy:'',bad:new Set(),level:0};
// a computer that was slow in the world (makePace) starts its fights lighter, instead of finding out in the middle of one
try{if(+localStorage.getItem('rl3-pace2')>3)arena.level=2}catch(e){};
let sheet=null,hits=null,cam=null,rest=null,view=null,rings=new Map(),slow=0,then=0,nth=0;
/* On a Chromebook and every other slow computer a soft circle lies under each fighter instead of a detailed shadow (Albert, Dec 23). Decided at the first
   fight and then left alone: the drawing programs are other ones without a shadow, and making them anew would stop a fight. */
let round=null,discs=null;const _d=new THREE.Matrix4();
function makeDiscs(){discs=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:softCircle(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),24);discs.frustumCulled=false;discs.renderOrder=1;return discs}
function circles(scene,figs,P){if(!discs)makeDiscs();
  if(discs.parent!==scene)scene.add(discs);if(!P.bare){P.bare=true;P.group.traverse(o=>{if(o.material&&o.material.isShadowMaterial)o.visible=false})}
  let n=0;for(const F of figs){if(!F.see||n>=24)continue;const p=F.see.p,y=BH.floor+P.rise(p.x,p.z),r=.5*F.boxH*Math.sqrt(Math.max(0,Math.min(1,F.see.alpha)))*Math.max(.55,1-Math.max(0,p.y-y)*.12);if(r<.02)continue;discs.setMatrixAt(n++,_d.makeScale(r,1,r).setPosition(p.x,y+.04,p.z))}
  discs.count=n;discs.visible=n>0;discs.instanceMatrix.needsUpdate=true}
export const wanted=()=>{const b=document.querySelector('#rlb-stage .rl-bgart');return b&&KINDS.has(b.dataset.kind)&&!arena.bad.has(b.dataset.kind)?b:null};
// is the place ready? Loads it when a battle there begins
export function ready(scene){const b=wanted(),k=b&&b.dataset.kind;if(!k){leave(scene);return null}
  if(arena.kind!==k){leave(scene);if(arena.busy!==k){arena.busy=k;build(k).then(p=>{if(arena.busy!==k)return p.drop();arena.busy='';arena.place=p;arena.kind=k}).catch(e=>{arena.bad.add(k);setTimeout(()=>arena.bad.delete(k),8000);arena.busy='';console.warn('3D arena unavailable',k,e)})}return null}
  return b}
export function leave(scene){if(arena.on){arena.on=false;if(arena.place)scene.remove(arena.place.group);if(sheet)scene.remove(sheet,hits);if(discs)scene.remove(discs);for(const r of rings.values())scene.remove(r);rings.clear();props.clear(scene);const s=document.getElementById('rlb-stage');if(s)s.classList.remove('a3d')}
  const b=wanted();if(arena.place&&!(b&&b.dataset.kind===arena.kind)){arena.place.drop();arena.place=null;arena.kind=''}}
function enter(scene){if(arena.on)return;arena.on=true;scene.add(arena.place.group);if(!sheet){sheet=floorSheet();hits=floorSheet(6)}scene.add(sheet,hits);slow=0;then=0}
// both cameras: where it rests, and where it is now (bhCamera). The canvas is a little larger than the stage
function aim(box){const C=bhTall()?BH.tall:BH.wide,S=bhStage(),bw=box.offsetWidth,bh=box.offsetHeight,H=Math.max(S.height*1.04,S.width*1.04/C.asp),t=Math.tan(C.fov*Math.PI/360),E=BH_EYE;
  arena.place.shift();if(!cam){cam=new THREE.PerspectiveCamera();rest=new THREE.PerspectiveCamera()}
  for(const[c,e]of[[cam,E],[rest,BH_REST]]){c.fov=Math.atan(t*bh/H)*360/Math.PI;c.aspect=bw/bh;c.near=3;c.far=330;c.position.set(e.x,C.pos[1]+e.y,C.pos[2]+e.z);c.lookAt(e.x,C.at[1],C.at[2]+e.a);c.updateProjectionMatrix();c.updateMatrixWorld()}
  view={S,bw,bh,k:H/2/t,x0:(S.width-bw)/2,y0:(S.height-bh)/2,right:V().setFromMatrixColumn(rest.matrixWorld,0),up:V().setFromMatrixColumn(rest.matrixWorld,1),ahead:V().setFromMatrixColumn(rest.matrixWorld,2).negate()}}
const _v=V(),_e=new THREE.Euler();
// a point of the place -> the spot on the stage, and how many pixels one unit is there
export function onStage(p,live){const c=live?cam:rest,d=_v.copy(p).sub(c.position).dot(live?V().setFromMatrixColumn(c.matrixWorld,2).negate():view.ahead);_v.copy(p).project(c);return[view.x0+(_v.x+1)/2*view.bw,view.y0+(1-_v.y)/2*view.bh,view.k/d]}
// a spot on the stage where one unit is k pixels -> the point of the place
const spotOf=(x,y,k)=>V().copy(rest.position).addScaledVector(view.ahead,view.k/k).addScaledVector(view.right,(x-view.S.width/2)/k).addScaledVector(view.up,(view.S.height/2-y)/k);
// where a fighter is: his place on the floor, moved by whatever the battle does to his box (runs, leaps, throws, blows)
function stand(F,now){const uid=F.unit.id.slice(4),A=BH_AZ[uid];if(!A)return null;bhDir(F);const el=F.unit,spr=F.spr||(F.spr=el.querySelector('.rlb-spr'));if(!spr.isConnected){F.spr=null;return null}
  const cs=getComputedStyle(spr),m=cs.transform==='none'?null:cs.transform.match(/-?[\d.e-]+/g).map(Number),tr=cs.translate==='none'||!cs.translate?null:cs.translate.split(' ').map(parseFloat),h=bhSee(A.x,A.z);
  F.boxH=parseFloat(el.style.getPropertyValue('--s'))/h.k||BH.man;F.unitH=F.tallH*F.boxH;   // bosses and elites are larger
  let dx=m?m[4]:0,dy=m?m[5]:0,s=m?Math.hypot(m[0],m[1]):1;if(tr){dx+=tr[0]||0;dy+=tr[1]||0}const roll=m?Math.atan2(m[1],m[0]):0,[hx,hz]=bhVec(A.turn),p=V(A.x,BH.floor,A.z);
  // his slide onto the field is not a move in the place. The class stays on him for the whole battle, so ask for the slide itself
  if(el.classList.contains('enter')&&spr.getAnimations().some(a=>/^rlEnter/.test(a.animationName)&&a.playState==='running')){dx=dy=0;s=1}
  if(A.way){const[x,z]=bhWay(A.way,now),o=bhSee(x,z);p.set(x,BH.floor+(A.way.up?A.way.up(bhPart(A.way,now)):0),z);
    // off his way: in the air, or not where the clock says yet. A box that is not moved at all was drawn again on his way: then the clock is right. put: a skill has set him down there, his box stays home (live-fx.js)
    const ox=dx-(o.x-h.x),oy=dy-(o.y-h.y);if((m||tr)&&!A.way.put&&(Math.abs(oy)>4||Math.abs(ox)>4))p.copy(spotOf(h.x+dx,h.y+dy,h.k*s))}
  else if(el.classList.contains('hit')&&!tr){p.x-=hx*Math.abs(dx)/h.k*.8;p.z-=hz*Math.abs(dx)/h.k*.8}
  else if(Math.abs(dx)+Math.abs(dy)>.3||Math.abs(s-1)>.004)p.copy(spotOf(h.x+dx,h.y+dy,h.k*s));
  // gone: a skill hides him for a moment (live-fx.js)
  const o=F.gone?0:1,v=F.shown==null?1:F.shown,e=Math.min(.1,(now-(F.shownAt||now))/1000)*vSp()/.09;F.shownAt=now;F.shown=v<o?Math.min(o,v+e):Math.max(o,v-e);
  const air=Math.max(0,1-Math.max(0,p.y-BH.floor)/.5);p.y=Math.max(BH.floor-.05,p.y)+arena.place.rise(p.x,p.z)*air;
  // lift: somebody holds him up, or has knocked him into the air (live-fx.js)
  if(F.lift){p.x+=F.lift[0];p.y+=F.lift[1];p.z+=F.lift[2]}
  F.see={p,turn:Math.atan2(-hz,hx),roll:roll+(F.lift?F.lift[3]:0),alpha:F.shown*+cs.opacity*(el.classList.contains('veiled')?.6:1)*(el.classList.contains('wait')?0:1),filter:cs.filter,ring:el.classList.contains('targetable')?el.classList.contains('e')?'target':'heal':el.classList.contains('turn')&&!el.classList.contains('casting')?el.dataset.fx||'gold':''};return F.see}
const _s=V(),_r=new THREE.Matrix4(),_t=new THREE.Matrix4();
// put the model there: figures are posed at the origin facing +x, so only the group around them moves. squash: a skill folds him up: how long, high and wide he still is, and how far off the floor (live-fx.js)
function seat(F){const s=F.see,k=F.unitH/F.h;F.hold.matrix.makeTranslation(s.p.x,s.p.y+(F.squash?F.squash[3]:0),s.p.z);if(s.roll)F.hold.matrix.multiply(_r.makeRotationZ(-s.roll));F.hold.matrix.multiply(_r.makeRotationY(s.turn)).multiply(F.squash?_t.makeScale(k*F.squash[0],k*F.squash[1],k*F.squash[2]):_t.makeScale(k,k,k)).multiply(_t.makeTranslation(-F.mid.x,0,-F.mid.z));F.hold.updateMatrixWorld(true);
  const f=s.filter==='none'?null:filterOf(s.filter),G=F.fx.gain.value,W=F.fx.glow.value,a=s.alpha<.99;G.set(f?f.gain:1,f?f.grey:0,f?f.add:0,s.alpha);if(f&&f.glow)W.set(f.glow[0],f.glow[1],f.glow[2],.85);else if(F.heat)W.set(...F.heat);else W.w=0;const C=F.fx.cut.value,Q=F.cut;if(Q){C.set(Q[0],Q[1],Q[2],Q[3]);F.fx.edge.value.set(Q[4])}else C.w=0;
  if(F.clear!==a){F.clear=a;for(const m of F.mats){m.transparent=a||!!m.userData.clear;m.needsUpdate=true}}F.hold.visible=s.alpha>.02}
// back to where he was seen last, to measure him there
// a root, a bell or a fire as something a skill can strike
export const thing=uid=>arena.on?props.figure(uid):null;
export const reseat=F=>{if(F.see)seat(F)};
export const unseat=F=>{F.hold.matrix.identity();F.hold.matrixWorld.identity();F.hold.updateMatrixWorld(true)};
// the kind of shadow is part of every drawing program, so it is settled before the first one is asked for
function shaded(R,sun){if(!round&&!sun.castShadow){sun.castShadow=true;const c=sun.shadow.camera;Object.assign(c,{left:-19,right:19,top:15,bottom:-15,near:10,far:90});c.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sun.shadow.radius=2.5}
  R.shadowMap.enabled=!round;R.shadowMap.type=THREE.PCFSoftShadowMap}
/* one picture of the battle. figs: every figure that is ready, already posed. fx: moves the skills' own 3D things on, once everybody is in place */
export function draw({R,scene,sun,rim,hemi,figs,box,now,fx,lights}){enter(scene);if(round===null)round=keptStep()>0;aim(box);const P=arena.place,el=R.domElement,stage=document.getElementById('rlb-stage');if(!stage.classList.contains('a3d'))stage.classList.add('a3d');
  // too slow here: fewer pixels first, then a small shadow that is made anew only for every second or third picture
  const dt=Math.min(.1,Math.max(0,now-then)/1000);if(then&&now-then<400){slow=slow*.988+(now-then)*.012;if(slow>(arena.level>1?42:window.steadyRun&&steadyRun.capped?38:29)&&arena.level<3){arena.level++;slow=16}}then=now;
  VFX.calm=round;VFX.fine=round?.6:arena.level>1?.75:1;const dpr=Math.min([1.5,1,.75,.6][arena.level],window.devicePixelRatio||1),w=Math.round(view.bw*dpr),h=Math.round(view.bh*dpr);if(!w||!h)return;
  if(el.width!==w||el.height!==h)R.setSize(w,h,false);if(el.parentNode!==box){el.className='rl-a3';box.appendChild(el)}
  P.U.time.value=now/1000%1e4;const night=document.querySelector('.rlb-night');P.U.dark.value=night?+night.style.opacity||0:0;
  for(const F of figs){if(stand(F,now))seat(F);else F.hold.visible=false}
  if(fx)fx();
  // rings. Whoever is out of sight (Digby under the floor) leaves none behind
  for(const[F,r]of rings)if(!figs.includes(F)){scene.remove(r);rings.delete(F)}
  for(const F of figs){if(!F.see)continue;let r=rings.get(F);const n=F.gone?'':F.see.ring;if(!r){if(!n)continue;rings.set(F,r=ring());scene.add(r)}const u=r.material.uniforms;if(n)u.t.value=aura(n);u.a.value+=((n?1:0)-u.a.value)*.2;r.visible=u.a.value>.02&&!!u.t.value.image;u.f.value=Math.floor(now/1000*16)%16;u.w.value=1.38*F.boxH;if(!F.gone){r.position.copy(F.see.p).setY(BH.floor);r.updateMatrixWorld()}}
  // the effects on the floor and of a blow from close by, moved along with the camera like their canvases (bhCamera)
  for(const[o,c,set]of[[sheet,fxFloorCv,fxFloorOn],[hits,fxHitCv,fxHitOn]]){const on=c&&c.isConnected&&c.width&&set.size&&send(R,o.material.uniforms,c);o.visible=!!on;if(on){const u=o.material.uniforms;
    const[s,x,y]=BH_EYE.m||[1,0,0],{S,bw,bh,x0,y0}=view;u.m.value.set(2*S.width*s/bw,2*S.height*s/bh,(x-x0)/bw*2-1,1-(y-y0)/bh*2)}}
  for(const F of figs)if(F.see)front(F,hits.visible&&fxHitCv.fxAt?fxHitCv.fxAt[1]:null);
  props.place(scene,dt,(x,z)=>BH.floor+P.rise(x,z));
  // light: the sun of the place, its sky, and a soft light from the viewer's side, so that backs are not dark
  if(round)circles(scene,figs,P);
  sun.position.copy(P.sun);sun.target.position.set(0,0,-2);sun.target.updateMatrixWorld();rim.position.set(-14,14,30);shaded(R,sun);
  const small=!round&&arena.level>1;if(small&&sun.shadow.mapSize.x>768){sun.shadow.mapSize.set(768,768);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}R.shadowMap.autoUpdate=!small&&!round;if(small){if(nth++%(arena.level>2?3:2)===0)R.shadowMap.needsUpdate=true;else freshBones(R)}
  if(arena.level||navigator.deviceMemory<=4)fitPictures(scene,cam,R,now);   // smaller pictures for the fighters on a slow computer, where nobody can tell
  R.setScissorTest(false);R.setViewport(0,0,w,h);R.setClearColor(P.U.fogC.value,1);R.clear();const show=placed(R,scene,figs,now);if(show)R.render(scene,cam);prepare(R,scene,sun,figs,lights,show);R.setScissorTest(true);R.setClearColor(0,0)}
/* ---------- drawing programs made ahead ----------
   For each new kind of material the graphics card needs a program, and a small one takes about a tenth of a second for it. Whoever draws with a program
   that isn't done stands still until it is, and until all those asked for before it are. A fight needs about 65, so all are asked for behind the loading
   picture and made on the side: the kinds the skills use (PROGS) from the first moment, while the models are still on their way (early), then the place,
   and both looks of every fighter (solid and fading). Only FEW are under way at a time, so whoever comes later is soon served. Nothing is drawn before
   its program is there; and as only a real drawing makes everything ready, each kind then stands in the place for one picture, too small to be seen.
   Programs are kept for the next fight. A material missing in PROGS still works, it is only made late. To see which are late:
   /mnt/project-files/optimization/fight-programs. */
const PROGS=[],ahead=new WeakSet(),warm=new WeakSet(),queue=[];let kept=null,brought=null;
const FEW=4,LONGEST=8000,pieces=[],way=new Set();   // pieces: [thing, its programs]. way: the programs under way
// pictures and pieces that a champion's skills need, to be made ready one after another
export const bring=l=>queue.push(...l);
{const B='MeshBasicMaterial',S='MeshStandardMaterial',D=THREE.DoubleSide,F=THREE.FrontSide,flat={blending:THREE.CustomBlending};   // flat: lying on the floor (onFloor in live-fx.js)
  for(const side of[F,D]){for(const o of[{side,transparent:true},{side,...flat}])PROGS.push([B,{...o,map:1}],[B,o]);
    for(const transparent of[true,false])for(const flatShading of[false,true])PROGS.push([S,{side,transparent,flatShading},'many'],[S,{side,transparent,flatShading}]);PROGS.push([S,{side,map:1}])}
  for(const o of[{transparent:true},flat])PROGS.push([B,{side:D,vertexColors:true,...o},'colors']);
  PROGS.push([S,{side:D,vertexColors:true,...flat},'colors']);
  PROGS.push([B,{side:D,transparent:true,alphaTest:.3,map:1},'many'],['PointsMaterial',{transparent:true,map:1},'points'],['LineBasicMaterial',{transparent:true},'line']);
  // many at once: painted by their points (with a color each, or not), with a picture that glows and has bumps, and plain ones that nobody sees through
  for(const how of['many rgb','many rgb tint'])for(const flatShading of[false,true])PROGS.push([S,{side:D,vertexColors:true,flatShading},how]);PROGS.push([S,{map:1,emissiveMap:1,bumpMap:1},'many']);PROGS.push([S,{side:D,map:1,emissiveMap:1}]);for(const side of[F,D])PROGS.push([B,{side},'many']);
  // and those that the shadows of all these need
  for(const side of[F,D])for(const how of['','many','many tint'])PROGS.push([S,{side},how],[S,{side,map:1},how]);PROGS.push([S,{side:D,alphaTest:.3,map:1}],[S,{side:D,alphaTest:.3,map:1},'many'])}
// asks for the programs of a thing without waiting for them, and says which they are
const eye=new THREE.PerspectiveCamera();
function ask(R,o,scene,out=[]){R.compile(o,eye,scene);o.traverse(q=>{const M=q.material&&R.properties.get(q.material).programs;if(M)for(const p of M.values())if(!out.includes(p)){out.push(p);if(!p.isReady())way.add(p)}});return out}
const made=l=>l.every(p=>p.isReady());
const under=()=>{for(const p of way)if(p.isReady())way.delete(p);return way.size};
// is the loading picture up? Then nobody sees the place, and it can take as long as it likes with a picture of it
const covered=()=>!!document.querySelector('#rlb-units .wait')&&!!document.querySelector('.cmx');
// the programs of the place. A copy of each of its own materials stays, so that the next place, which uses the same programs, finds them there
const own=new Map();
function askPlace(R,P,scene){P.progs=[];if(round)for(const o of P.group.children)if(o.material.isShadowMaterial)o.visible=false;
  for(const o of P.group.children){if(!o.visible)continue;ask(R,o,scene,P.progs);const m=o.material,k=m.isShaderMaterial&&[m.vertexShader,m.fragmentShader,m.side,!!o.isInstancedMesh].join();if(!k||own.has(k))continue;
    const c=new THREE.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,side:m.side});own.set(k,c);R.compile(o.isInstancedMesh?new THREE.InstancedMesh(o.geometry,c,1):new THREE.Mesh(o.geometry,c),eye,scene)}}
// may the place be drawn? Behind the loading picture it waits for the programs of all that stand in it
let since=0;
function placed(R,scene,figs,now){const P=arena.place,hid=covered();if(!P.progs)askPlace(R,P,scene);
  for(const F of figs)if(F.mats&&!ahead.has(F)){ahead.add(F);const was=F.mats.map(m=>m.transparent);F.progs=[];for(const on of[true,false]){F.mats.forEach(m=>{m.transparent=on||!!m.userData.clear;m.needsUpdate=true});ask(R,F.hold,scene,F.progs)}F.mats.forEach((m,i)=>{m.transparent=was[i];m.needsUpdate=true});if(!hid)break}
  if(!hid){since=0;return true}since=since||now;return now-since>LONGEST||made(P.progs)&&figs.every(F=>!F.progs||made(F.progs))}
// the kinds the skills use: asked for with every picture, and already while the place and the fighters are on their way
export function early(R,scene,sun,lights){if(round===null)round=keptStep()>0;shaded(R,sun);if(arena.place&&!arena.place.progs)askPlace(R,arena.place,scene);
  if(!kept){kept={n:0,used:[],geo:new THREE.PlaneGeometry(1,1),colors:new THREE.PlaneGeometry(1,1),map:new THREE.DataTexture(new Uint8Array(4).fill(255),1,1),show:new THREE.Group()};kept.map.colorSpace=THREE.SRGBColorSpace;kept.map.needsUpdate=true;kept.show.scale.setScalar(1e-6);kept.show.position.set(0,BH.floor,0);
    kept.points=new THREE.BufferGeometry().setAttribute('position',kept.geo.attributes.position);kept.colors.setAttribute('color',new THREE.BufferAttribute(new Float32Array(16).fill(1),4));kept.rgb=kept.geo.clone();kept.rgb.setAttribute('color',new THREE.BufferAttribute(new Float32Array(12).fill(1),3));
    kept.all=[lights({map:kept.map,blending:THREE.AdditiveBlending,depthTest:true,toneMapped:true},1),floorSheet(),ring(),...round?[discs||makeDiscs()]:[]];for(const o of kept.all)ask(R,o,scene)}
  for(const t=performance.now();kept.n<PROGS.length&&under()<FEW&&performance.now()-t<8;){const[type,o,how='']=PROGS[kept.n++],q=sample(new THREE[type](withMaps(o)),how);q.frustumCulled=false;q.castShadow=!!q.isMesh;kept.used.push([q,ask(R,q,scene)])}}
// one thing with each picture, or as many as fit into 14 ms while nobody sees it. drew: a picture was just made
function prepare(R,scene,sun,figs,lights,drew){const t=performance.now(),hid=covered();early(R,scene,sun,lights);while(step(R,scene,figs)&&hid&&performance.now()-t<14);
  // what has its programs stands in the place for the next picture: one piece of a champion, or a few of the kinds. After that it goes
  if(drew){if(brought){scene.remove(brought);brought=null}kept.show.clear()}else if(brought||kept.show.children.length)return;
  const i=pieces.findIndex(p=>made(p[1]));if(i>=0){brought=new THREE.Group();brought.scale.setScalar(1e-6);brought.position.set(0,BH.floor,0);brought.add(pieces.splice(i,1)[0][0]);scene.add(brought);R.shadowMap.needsUpdate=true;return}
  if(kept.done)return;
  for(let i=0;i<kept.used.length&&kept.show.children.length<(hid?12:4);i++)if(made(kept.used[i][1])){const[q]=kept.used.splice(i--,1)[0];kept.all.push(q);kept.show.add(q)}
  if(kept.show.children.length){if(!kept.show.parent)scene.add(kept.show);R.shadowMap.needsUpdate=true}else if(kept.n>=PROGS.length&&!kept.used.length){scene.remove(kept.show);kept.done=true}}
function step(R,scene,figs){
  // the ring under whoever's turn it is, and the canvases of the effects, are on the graphics card before they are needed
  const A=[...figs.map(F=>F.unit.dataset.fx||'gold'),'target','heal'].find(n=>{const t=AURA[auraKey(n)];return!t||t.image&&!warm.has(t)});
  if(A){const t=aura(A);if(t.image){warm.add(t);R.initTexture(t)}return true}
  if(!fxFloorOn.size&&!fxHitOn.size)for(const[o,x]of[[sheet,fxFloor()],[hits,fxHits()]])if(x&&x.canvas.width&&!warm.has(x.canvas)){const c=x.canvas;warm.add(c);c.fxBox.splice(0,4,0,0,c.width,c.height);if(send(R,o.material.uniforms,c))R.initTexture(o.material.uniforms.t.value);c.fxNew();return true}
  // what a champion brings along for his skills (LFX.ready)
  if(!queue.length)return false;const q=queue.shift();if(q.isTexture){R.initTexture(q);return true}
  q.traverse(o=>{o.frustumCulled=false;o.castShadow=true});
  // solid and see-through, because a fighter's own material is see-through while he waits
  const m=q.material,was=m.transparent,progs=[];for(const on of was?[true]:[true,false]){m.transparent=on;m.needsUpdate=true;ask(R,q,scene,progs)}m.transparent=was;m.needsUpdate=true;pieces.push([q,progs]);return true}
export const warmed=()=>!!(kept&&kept.done&&!queue.length&&!pieces.length&&!brought);
const withMaps=o=>{const m={...o};for(const k in m)if(/map$/i.test(k))m[k]=kept.map;return m};
// a small thing of one of the kinds in PROGS. many: many at once, tint: with a color each, rgb: painted by its points
function sample(m,how){const has=k=>how.includes(k),geo=kept[how]||(has('rgb')?kept.rgb:kept.geo);if(!has('many'))return new THREE[how==='points'?'Points':how==='line'?'Line':'Mesh'](geo,m);
  const o=new THREE.InstancedMesh(geo,m,1);o.setMatrixAt(0,new THREE.Matrix4());if(has('tint'))o.setColorAt(0,new THREE.Color(1,1,1));return o}
export const rested=el=>{if(el.parentNode)el.remove()};
(function(){const st=document.createElement('style');st.textContent=`.rl-a3{position:absolute;inset:0;width:100%;height:100%;display:block}
.rlb-stage.a3d .rlb-shadow,.rlb-stage.a3d .rlb-ring,.rlb-stage.a3d .rlb-floorfx,.rlb-stage.a3d .rlb-hitfx,.rlb-stage.a3d .rlb-night,.rlb-stage.a3d .rl-artcv,.rlb-stage.a3d .prop3 .rl-root{visibility:hidden!important}`;document.head.appendChild(st)})();
