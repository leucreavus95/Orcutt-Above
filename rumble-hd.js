/* The look of Recess Rumble: the stadium, the grass, the crowd, and the students playing in it.
   The match itself (rules, ball, keepers, online play) is in soccer3d.html and also runs on the match server, which has no screen;
   nothing in here changes what happens in a match. soccer3d.html tells this file where everyone is, and this draws it. */
import * as THREE from './three.module.min.js';
import {makeStudent} from './student3d.js?v=202612240322';
import * as K from './rumble-pose.js?v=202612240322';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const SIZE=2.65;                                       // how tall a student is, in metres (the game's players have always been this big)
const SUN=V(-.42,.78,.46).normalize();
let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();
const lettered=[];              // pictures with lettering, painted again once the font has arrived
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const FONT_READY=document.fonts.load('40px Anton').catch(()=>{});
const signs=(w,h,f)=>{const c=canvas(w,h,f),t=texture(c);lettered.push(()=>{c.getContext('2d').clearRect(0,0,w,h);f(c.getContext('2d'),w,h);t.needsUpdate=true});return t};
const FONT='"Anton","Barlow Condensed",Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- team colours ---------- */
export const TEAM={red:{main:'#d3202f',deep:'#8f0f20',trim:'#ffffff',shorts:'#ffffff',css:'#ff5a68'},blue:{main:'#1f62d6',deep:'#0f3a94',trim:'#ffffff',shorts:'#ffffff',css:'#4f9bff'},
  keepR:{main:'#f2b705',deep:'#c98a00',trim:'#22242c',shorts:'#22242c'},keepB:{main:'#23b26b',deep:'#127a48',trim:'#22242c',shorts:'#22242c'}};
// a student with no saved look (a computer player, a keeper) gets one of these
const L=(skin,hair,hairc,eyes,brows,nose,mouth,x={})=>({skin,hair,hairc,eyes,eyec:'#3a2a1c',brows,nose,mouth,hat:null,eyewear:null,extra:null,...x});
const STOCK=[L('#a87047','A','#1c1a1f','B','B','B','E'),L('#e9b892','B','#8a5a2b','E','E','A','F'),L('#d39c70','E','#2b1a10','A','A','F','A'),L('#6b4029','P','#1c1a1f','B','B','C','B'),
  L('#f4cdb2','M','#d9b36a','D','C','D','A'),L('#8a5636','R','#1c1a1f','F','F','F','F'),L('#c08a5c','C','#4a2f1d','C','B','E','C'),L('#4c2d20','O','#1c1a1f','E','E','C','E')];

/* ---------- the grass ----------
   One recipe for the ground and for the 3D blades that stand up around the players, so they always match: mowing stripes, patches, and
   white lines worked out from the pitch's measurements, which stay sharp however close the camera gets. */
const grassGLSL=(F,A)=>`
uniform sampler2D uNoise;
float boxLine(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return abs(length(max(d,0.))+min(max(d.x,d.y),0.));}
float lineAt(vec2 q){vec2 p=vec2(abs(q.x),q.y);const vec2 H=vec2(${(F.L/2-.12).toFixed(2)},${(F.W/2-.12).toFixed(2)});
  float d=boxLine(p,vec2(0.),H);if(abs(p.y)<H.y)d=min(d,p.x);d=min(d,abs(length(p)-8.));d=min(d,length(p)-.28);
  d=min(d,boxLine(p,vec2(${(F.L/2-7).toFixed(2)},0.),vec2(7.,13.)));d=min(d,boxLine(p,vec2(${(F.L/2-A.d/2).toFixed(2)},0.),vec2(${(A.d/2).toFixed(2)},${A.w.toFixed(2)})));
  vec2 s=p-vec2(${(F.L/2-10).toFixed(2)},0.);d=min(d,length(s)-.2);if(p.x<${(F.L/2-14).toFixed(2)})d=min(d,abs(length(s)-7.));
  vec2 k=vec2(p.x,abs(p.y))-H;if(k.x<0.&&k.y<0.)d=min(d,abs(length(k)-1.3));
  if(p.x>H.x+.3||abs(p.y)>H.y+.3)d=9.;return d;}
float paint(vec2 p,float aa){const float w=.115;float d=lineAt(p);return clamp((w-d)/max(aa,.004)+.5,0.,1.)*min(1.,2.6*w/max(aa,.004));}
float stripe(vec2 p){float w=5.75,k=abs(fract(p.x/(2.*w))-.5)*2.;return smoothstep(.47,.53,k);}
float cross2(vec2 p){float k=abs(fract((p.y+3.5)/14.)-.5)*2.;return smoothstep(.46,.54,k);}
vec3 turf(vec2 p){float n=texture2D(uNoise,p*.013).r,m=texture2D(uNoise,p*.061+.3).r;
  vec3 a=vec3(.056,.188,.034),b=vec3(.100,.272,.050);float s=stripe(p)*.62+cross2(p)*.38;vec3 c=mix(a,b,s);
  c*=mix(.84,1.16,n)*mix(.93,1.07,m);c=mix(c,vec3(.17,.27,.05),smoothstep(.60,.86,m*.5+n*.5)*.30);return c;}`;
function grassTile(){return canvas(1024,1024,(x,N)=>{x.fillStyle='#5b5b5b';x.fillRect(0,0,N,N);
  for(let k=0;k<21000;k++){const px=rnd()*N,py=rnd()*N,l=rr(12,34),a=rr(-.75,.75)+(rnd()<.2?Math.PI:0),u=k/21000,g=Math.round(mix(58,196,u*.75+rnd()*.25)),w=rr(1.1,2.3);
    x.fillStyle=`rgb(${g},${g},${Math.round(g*.93)})`;const tx=Math.sin(a)*l,ty=-Math.cos(a)*l,mx=Math.sin(a*.4)*l*.55,my=-Math.cos(a*.4)*l*.55;
    for(const ox of px<40?[0,N]:px>N-40?[0,-N]:[0])for(const oy of py<40?[0,N]:py>N-40?[0,-N]:[0]){const X=px+ox,Yy=py+oy;x.beginPath();x.moveTo(X-w,Yy);x.quadraticCurveTo(X+mx-w,Yy+my,X+tx,Yy+ty);x.quadraticCurveTo(X+mx+w,Yy+my,X+w,Yy);x.fill()}}})}
function noiseTile(){const n=256,L=[8,16,32,64].map(f=>({f,g:Float32Array.from({length:f*f},rnd)}));return canvas(n,n,x=>{const im=x.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0,a=.5,t=0;for(const{f,g}of L){const X=i/n*f,Yy=j/n*f,a0=X|0,b0=Yy|0;let u=X-a0,v=Yy-b0;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(p,q)=>g[(q%f)*f+p%f];s+=a*mix(mix(G(a0,b0),G(a0+1,b0),u),mix(G(a0,b0+1),G(a0+1,b0+1),u),v);t+=a;a*=.55}
    const c=clamp((s/t-.5)*1.7+.5)*255,k=(j*n+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=c;im.data[k+3]=255}x.putImageData(im,0,0)})}

export function create({F,KEEP,CH,camera,parent}){
  const scene=new THREE.Scene(),R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;parent.appendChild(R.domElement);
  const uTime={value:0},uExcite={value:.12},maxA=R.capabilities.getMaxAnisotropy();
  const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...o});
  const mesh=(g,m,p,parent=scene,cast=true)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o};

  /* ---------- sky and light: the sky is painted once onto a cube, and everything shiny reflects it ---------- */
  {const sky=new THREE.Scene(),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{s:{value:SUN}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 s;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p);p=p*2.03+7.1;a*=.5;}return r;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.62,.83,.96),vec3(.20,.52,.90),pow(y,.55));c=mix(c,vec3(.10,.33,.74),smoothstep(.35,1.,y));
      vec2 p=v.xz/(y+.16)*1.25;float a=fb(p+3.),b=fb(p+3.-s.xz*.18);float k=smoothstep(.52,.74,a)*smoothstep(.02,.16,y);vec3 w=mix(vec3(.80,.86,.93),vec3(1.),clamp((a-b)*5.+.65,0.,1.));c=mix(c,w,k*.92);
      float g=max(dot(v,s),0.);c+=vec3(1.,.86,.6)*(pow(g,900.)*3.+pow(g,28.)*.22);if(v.y<0.)c=mix(c,vec3(.36,.43,.33),smoothstep(0.,-.12,v.y));gl_FragColor=vec4(pow(c,vec3(2.2)),1.);}`});
   sky.add(new THREE.Mesh(new THREE.SphereGeometry(5,48,24),m));const cube=new THREE.WebGLCubeRenderTarget(1024,{type:THREE.HalfFloatType,generateMipmaps:false}),tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;new THREE.CubeCamera(.1,20,cube).update(R,sky);R.toneMapping=tm;
   scene.background=cube.texture;scene.backgroundIntensity=.95;const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(sky,.02).texture;scene.environmentIntensity=.55;pm.dispose()}
  scene.fog=new THREE.Fog('#a9d3ee',120,420);
  scene.add(new THREE.HemisphereLight('#dcefff','#8b9a80',.75));
  const sun=new THREE.DirectionalLight('#fff1d6',3.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:110});scene.add(sun,sun.target);

  /* ---------- the pitch ---------- */
  const uNoise={value:texture(noiseTile(),false)};uNoise.value.wrapS=uNoise.value.wrapT=THREE.RepeatWrapping;
  const tile=texture(grassTile(),false);tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.anisotropy=maxA;
  const GL=grassGLSL(F,KEEP),field=std('#fff',{roughness:.95,envMapIntensity:.35});
  field.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNoise,uTile:{value:tile}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vW;uniform sampler2D uTile;'+GL)
      .replace('#include <map_fragment>',`vec3 g=turf(vW);float t1=texture2D(uTile,vW*.42).g,t2=texture2D(uTile,mat2(.8,-.6,.6,.8)*vW*.137).g;float far=length(vViewPosition);
        float t=mix(t1,t2,.35+.35*smoothstep(8.,40.,far));g*=mix(.62,1.62,t)*vec3(1.+.18*(t-.5),1.,1.-.1*(t-.5));
        float ln=paint(vW,length(fwidth(vW))*.75);ln*=.86+.14*smoothstep(.30,.55,t1);diffuseColor.rgb=mix(g,vec3(.86,.89,.86)*mix(.80,1.05,t1),ln);`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float graze=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);reflectedLight.directDiffuse*=1.+graze*.35;`)};
  const pitch=mesh(new THREE.PlaneGeometry(F.WALL_X*2+1,F.WALL_Z*2+1).rotateX(-Math.PI/2),field,[0,0,0],scene,false);
  // blades that stand up near the player: the same few thousand are moved along under the camera
  const BL=24000,AREA=19,uFocus={value:V()},uFeet={value:Array.from({length:8},()=>new THREE.Vector3(0,-9,0))};let blades;
  {const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.36,.5,0,.36,.5,0,0,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Array(5).fill([0,1,0]).flat(),3));g.setIndex([0,1,2,2,1,3,2,3,4]);
   const o=new Float32Array(BL*4);for(let i=0;i<BL;i++)o.set([rnd()*AREA,rnd()*AREA,rnd()*6.283,rr(.55,1.15)],i*4);g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=BL;
   const m=new THREE.MeshLambertMaterial({color:'#fff',side:THREE.DoubleSide});
   m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNoise,uTime,uFocus,uFeet});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 aO;uniform vec3 uFocus,uFeet[8];uniform float uTime;varying vec3 vC;`+GL)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>',`vec2 c=uFocus.xz;vec2 w=mod(aO.xy-c+${(AREA/2).toFixed(1)},${AREA.toFixed(1)})-${(AREA/2).toFixed(1)}+c;float ds=length(w-c),k=aO.w*(1.-smoothstep(${(AREA*.22).toFixed(1)},${(AREA*.49).toFixed(1)},ds));
        if(abs(w.x)>${(F.WALL_X-.1).toFixed(1)}||abs(w.y)>${(F.WALL_Z-.1).toFixed(1)})k=0.;float ht=.135*k,q=position.y;vec2 bend=vec2(cos(aO.z),sin(aO.z))*.35+vec2(sin(uTime*1.7+w.x*.7+w.y*.4),cos(uTime*1.3+w.y*.6))*.14;
        for(int i=0;i<8;i++){vec2 e=w-uFeet[i].xz;float f=(1.-smoothstep(.0,.34,length(e)))*step(uFeet[i].y,.45);bend+=normalize(e+.001)*f*1.5;ht*=1.-.55*f;}
        vec3 transformed=vec3(w.x+position.x*.034*cos(aO.z),q*ht,w.y+position.x*.034*sin(aO.z));transformed.xz+=bend*q*q*ht;
        vec3 tc=turf(w);float pl=paint(w,.02);vC=mix(tc*mix(.8,1.8,q)*mix(.85,1.2,fract(aO.z*7.3)),vec3(.86,.89,.86)*mix(.6,1.05,q),pl);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <map_fragment>','diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
   blades=new THREE.Mesh(g,m);blades.frustumCulled=false;blades.receiveShadow=true;scene.add(blades)}

  /* ---------- round the pitch: running track, boards, fields and hills beyond ---------- */
  const TX=F.WALL_X+8,TZ=F.WALL_Z+8;
  {const t=texture(canvas(512,512,(x,N)=>{x.fillStyle='#a8452f';x.fillRect(0,0,N,N);for(let i=0;i<16000;i++){x.fillStyle=`rgba(${rnd()<.5?'60,14,8':'236,150,120'},${rr(.05,.22)})`;x.fillRect(rnd()*N,rnd()*N,rr(1,3),rr(1,3))}}));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(24,16);
   const rect=(a,b)=>{const s=new THREE.Shape(),r=6;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s};
   mesh(new THREE.PlaneGeometry(TX*2+4,TZ*2+4).rotateX(-Math.PI/2),std('#fff',{map:t,roughness:.9}),[0,-.02,0],scene,false);
   const white=new THREE.MeshStandardMaterial({color:'#f3ece4',roughness:.8});for(const o of[1.6,3.1,4.6,6.1]){const a=rect(F.WALL_X+o,F.WALL_Z+o);a.holes.push(rect(F.WALL_X+o-.09,F.WALL_Z+o-.09));mesh(new THREE.ShapeGeometry(a,6).rotateX(-Math.PI/2),white,[0,.005,0],scene,false)}
   mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),std('#5b9a45',{roughness:1}),[0,-.12,0],scene,false);
   const slab=mesh(new THREE.PlaneGeometry(TX*2+50,TZ*2+46).rotateX(-Math.PI/2),std('#a9adb3',{roughness:.95}),[0,-.06,0],scene,false)}
  // boards the ball bounces back off
  const ads=signs(2048,64,(x,W,H)=>{const P=[['ORCUTT ABOVE','#14213d','#ffd60a'],['RECESS RUMBLE','#ffd60a','#14213d'],['THANKS CHRIS · BUG HUNTER','#111827','#ffd60a'],['PLAY FAIR','#1f62d6','#ffffff'],['STAY CURIOUS','#ffffff','#14213d'],['GO FOR GOAL','#d3202f','#ffffff']],w=[330,360,470,270,320,298];let a=0;
    P.forEach(([t,b,c],i)=>{x.fillStyle=b;x.fillRect(a,0,w[i],H);x.fillStyle=c;x.font='40px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(t,a+w[i]/2,H/2+3,w[i]-34);a+=w[i]})});ads.wrapS=THREE.RepeatWrapping;ads.anisotropy=maxA;
  const adMats=[];
  const board=(len,x,z,ry)=>{const t=ads.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,Math.round(len/34)),1);adMats.push(t);const dark=std('#20242e',{roughness:.5}),face=new THREE.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.35,roughness:.35});
    const m=mesh(new THREE.BoxGeometry(len,1.02,.22),[dark,dark,dark,dark,face,dark],[x,.51,z]);m.rotation.y=ry;const c=mesh(new THREE.BoxGeometry(len,.05,.28),std('#e8ecf1',{roughness:.35,metalness:.4}),[0,.53,0],m)};
  board(F.WALL_X*2+.4,0,-(F.WALL_Z+.12),0);board(F.WALL_X*2+.4,0,F.WALL_Z+.12,Math.PI);board(F.WALL_Z*2,-(F.WALL_X+.12),0,Math.PI/2);board(F.WALL_Z*2,F.WALL_X+.12,0,-Math.PI/2);
  // corner flags
  const flags=[];for(const a of[-1,1])for(const b of[-1,1]){mesh(new THREE.CylinderGeometry(.035,.035,2.1,10),std('#f6f7f9',{roughness:.4}),[a*(F.L/2),1.05,b*(F.W/2)]);const f=mesh(new THREE.PlaneGeometry(.72,.46,8,1).translate(.36,0,0),std(a>0?'#1f62d6':'#d3202f',{side:THREE.DoubleSide}),[a*F.L/2,1.85,b*F.W/2]);f.rotation.y=.6;flags.push(f)}

  /* ---------- the stands ---------- */
  const ROWS=8,DEEP=1.35,RISE=.92,BASE=1.5,SEAT=1.22,seats=[],fans=[];
  const concrete=std('#b9bec6',{roughness:.95}),navy=std('#16264a',{roughness:.6}),steel=std('#e4e8ee',{roughness:.35,metalness:.55}),darkSteel=std('#5c6675',{roughness:.45,metalness:.6});
  function stand(len,dist,ry,roof,banner){
    const g=new THREE.Group();g.rotation.y=ry;scene.add(g);
    mesh(new THREE.BoxGeometry(len,BASE,.3),navy,[0,BASE/2,-dist],g);
    for(let r=0;r<ROWS;r++)mesh(new THREE.BoxGeometry(len,BASE+r*RISE,DEEP),concrete,[0,(BASE+r*RISE)/2,-(dist+.15+DEEP*(r+.5))],g,false);
    const back=dist+.15+DEEP*ROWS,top=BASE+ROWS*RISE;mesh(new THREE.BoxGeometry(len,top+(roof?7.2:1.4),.4),std('#dfe4ea',{roughness:.8}),[0,(top+(roof?7.2:1.4))/2,-(back+.2)],g);
    // rails along the front
    for(const y of[.55,1.05])mesh(new THREE.CylinderGeometry(.045,.045,len,8).rotateZ(Math.PI/2),steel,[0,BASE+y,-dist],g,false);for(let x=-len/2;x<=len/2+.1;x+=len/Math.round(len/4))mesh(new THREE.CylinderGeometry(.04,.04,1.05,6),steel,[x,BASE+.52,-dist],g,false);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),ry),n=Math.floor((len-1.2)/SEAT),aisles=Math.max(2,Math.round(len/22));
    for(let r=0;r<ROWS;r++)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*SEAT,u=((i+.5)/n*aisles)%1;if(Math.abs(u-.5)<.5*1.5*aisles*SEAT/len)continue;
      const p=V(x,BASE+r*RISE,-(dist+.15+DEEP*(r+.58))).applyAxisAngle(V(0,1,0),ry);seats.push([m.clone().compose(p,q,V(1,1,1)),(r*3+i)%17<8]);
      if(banner&&r<2&&Math.abs(x)<9.5)continue;
      if(rnd()<.88)fans.push([p.x+rr(-.12,.12),p.y,p.z,ry,Math.floor(rnd()*16),rnd(),rr(.88,1.02),roof?.80:1])}
    if(roof){const w=back-dist+5.5,s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(w*.5,1.7,w,1.1);s.lineTo(w,1.36);s.quadraticCurveTo(w*.5,2.0,0,.3);const e=new THREE.ExtrudeGeometry(s,{depth:len+3,bevelEnabled:false,curveSegments:10}).rotateY(Math.PI/2);   // runs out over the crowd
      const o=mesh(e,std('#f4f6f9',{roughness:.6,envMapIntensity:.6,emissive:'#9aa4b2',emissiveIntensity:.3}),[-(len+3)/2,top+6.4,-(back+.6)+w],g);o.position.z=-(back+.6)+w;o.rotation.y=0;o.scale.z=1;
      for(let x=-len/2+3;x<=len/2-2;x+=(len-6)/7){mesh(new THREE.CylinderGeometry(.17,.2,top+7.2,12),steel,[x,(top+7.2)/2,-(back-.2)],g);const br=mesh(new THREE.CylinderGeometry(.09,.09,w*.92,8),steel,[x,top+6.55,-(back-.2)+w*.44],g,false);br.rotation.x=Math.PI/2-.08}}
    if(banner){const b=mesh(new THREE.PlaneGeometry(18.4,2.9),new THREE.MeshStandardMaterial({map:banner,roughness:.8,side:THREE.DoubleSide}),[0,BASE+1.22,-(dist+.95)],g,false);b.rotation.x=-.62}
    return g}
  // a thank-you to Chris, who tested this game and hunted down its bugs
  const chris=signs(1536,242,(x,W,H)=>{x.fillStyle='#fdfaf2';x.fillRect(0,0,W,H);x.fillStyle='#d3202f';x.fillRect(0,0,W,16);x.fillRect(0,H-16,W,16);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#14213d';x.font='112px '+FONT;x.fillText('THANK YOU, CHRIS!',W/2,98);x.fillStyle='#d3202f';x.font='44px '+FONT;x.fillText('CHIEF BUG HUNTER · RECESS RUMBLE',W/2,190)});chris.anisotropy=maxA;
  stand(F.L+12,TZ,0,true,chris);stand(F.L+12,TZ,Math.PI,true,chris);stand(F.W+4,TX,Math.PI/2,false);stand(F.W+4,TX,-Math.PI/2,false);
  {const q=(a,b,c,d,n)=>[a,b,c,a,c,d].flat(),P=[],w=.5;const box=(x0,y0,z0,x1,y1,z1)=>{P.push(...q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]),...q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]))};box(-w,.38,-.28,w,.5,.42);box(-w,.5,-.42,w,1.18,-.28);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();const im=new THREE.InstancedMesh(g,std('#fff',{roughness:.45}),seats.length),A=new THREE.Color('#1d4fa8'),B=new THREE.Color('#f5c518');seats.forEach(([m,y],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,y&&i%5===0?B:A)});im.receiveShadow=true;scene.add(im)}
  /* The crowd: pictures of real student figures (art/rumble/crowd.webp, made by tools/rumble/crowd.js), standing, clapping or jumping. */
  const crowdTex=new THREE.TextureLoader().load(new URL('./art/rumble/crowd.webp',import.meta.url).href);crowdTex.colorSpace=THREE.SRGBColorSpace;crowdTex.anisotropy=4;
  {const g=new THREE.InstancedBufferGeometry(),h=2.75,w=h*128/176;g.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,0,0,w/2,0,0,w/2,h,0,-w/2,h,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
   g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(0,4))),4));g.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(fans.flatMap(f=>f.slice(4,8))),4));g.instanceCount=fans.length;
   const m=new THREE.ShaderMaterial({uniforms:{t:{value:crowdTex},uTime,uExcite,fogColor:{value:scene.fog.color},fogNear:{value:scene.fog.near},fogFar:{value:scene.fog.far}},side:THREE.DoubleSide,alphaToCoverage:true,
    vertexShader:`attribute vec4 aP,aL;uniform float uTime,uExcite;varying vec2 vU;varying float vS,vD;void main(){float id=aL.y,k=floor(uTime*(1.6+id)+id*9.),r=fract(sin(k*12.9+id*78.2)*437.5),row=0.;float up=step(fract(id*7.7),uExcite);
      if(up>.5)row=2.+step(.5,r);else if(r<.16+uExcite*.6)row=1.;float hop=up*abs(sin(uTime*(6.+id*3.)+id*20.))*.42;vec3 p=position*aL.z;p.y+=hop;float c=cos(aP.w),s=sin(aP.w);
      vec4 q=viewMatrix*vec4(aP.x+p.x*c+p.z*s,aP.y+p.y,aP.z-p.x*s+p.z*c,1.);vD=-q.z;vS=aL.w*(.9+.1*fract(id*31.));vU=vec2((aL.x+uv.x)/16.,1.-(row+1.-uv.y)/4.);gl_Position=projectionMatrix*q;}`,
    fragmentShader:`uniform sampler2D t;uniform vec3 fogColor;uniform float fogNear,fogFar;varying vec2 vU;varying float vS,vD;void main(){vec4 c=texture2D(t,vU);float a=clamp((c.a-.45)/max(fwidth(c.a),.0001)+.5,0.,1.);if(a<.02)discard;gl_FragColor=vec4(mix(c.rgb/max(c.a,.3)*c.a*vS*1.02,fogColor,smoothstep(fogNear,fogFar,vD)),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
   const o=new THREE.Mesh(g,m);o.frustumCulled=false;scene.add(o)}

  /* ---------- floodlights, the big screens, trees and hills ---------- */
  const lamp=new THREE.MeshBasicMaterial({color:'#fffbe8'});
  for(const a of[-1,1])for(const b of[-1,1]){const g=new THREE.Group();g.position.set(a*(TX+4),0,b*(TZ+3));g.rotation.y=Math.atan2(-a*(TX+4),-b*(TZ+3));scene.add(g);mesh(new THREE.CylinderGeometry(.32,.62,27,14),steel,[0,13.5,0],g);const p=new THREE.Group();p.position.set(0,27.6,.3);p.rotation.x=.42;g.add(p);mesh(new THREE.BoxGeometry(6.4,4.2,.3),darkSteel,[0,0,0],p);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){mesh(new THREE.CylinderGeometry(.5,.42,.3,16).rotateX(Math.PI/2),steel,[(i-2)*1.2,(j-1)*1.25,.25],p,false);mesh(new THREE.CircleGeometry(.4,16),lamp,[(i-2)*1.2,(j-1)*1.25,.41],p,false)}}
  const scr=canvas(1024,448,()=>{}),scrT=texture(scr);
  for(const a of[-1,1]){const g=new THREE.Group();g.position.set(a*(TX+15.5),0,-a*19);g.rotation.y=-a*Math.PI/2;scene.add(g);for(const x of[-7,7])mesh(new THREE.BoxGeometry(.7,17,.7),darkSteel,[x,8.5,-.6],g);mesh(new THREE.BoxGeometry(20.6,9.4,.8),std('#171b26',{roughness:.5}),[0,17.6,0],g);mesh(new THREE.PlaneGeometry(19.6,8.575),new THREE.MeshBasicMaterial({map:scrT}),[0,17.6,.42],g,false)}
  let scrKey='';
  function score(s){const k=JSON.stringify(s);if(k===scrKey)return;scrKey=k;const x=scr.getContext('2d');x.fillStyle='#0c1222';x.fillRect(0,0,1024,448);const bar=(X,c,d,t)=>{const g=x.createLinearGradient(X,0,X+500,0);g.addColorStop(0,c);g.addColorStop(1,d);x.fillStyle=g;x.fillRect(X,20,480,96);x.fillStyle='#fff';x.font='60px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(t.toUpperCase(),X+240,72,440)};
    bar(20,TEAM.red.main,TEAM.red.deep,s.red);bar(524,TEAM.blue.deep,TEAM.blue.main,s.blue);x.fillStyle='#fff';x.font='230px '+FONT;x.fillText(s.score[0],260,258);x.fillText(s.score[1],764,258);x.fillStyle='#ffd60a';x.font='110px '+FONT;x.fillText('–',512,240);x.font='58px '+FONT;x.fillText(s.clock||'RECESS RUMBLE',512,404);scrT.needsUpdate=true}
  {const trunk=std('#6b4a2f'),leaf=[std('#4f8f3a',{roughness:1}),std('#3f7d35',{roughness:1}),std('#69a03e',{roughness:1})],N=150,m=new THREE.Matrix4(),P=[];for(let i=0;i<N;i++){const a=rnd()*6.283,r=rr(96,190);P.push([Math.cos(a)*r*1.05,Math.sin(a)*r*.85,rr(5,9.5),i%3])}
   const ico=new THREE.IcosahedronGeometry(1,2),pos=ico.attributes.position;for(let i=0;i<pos.count;i++){const v=V().fromBufferAttribute(pos,i),n=1+.13*Math.sin(v.x*7+v.y*5)*Math.cos(v.z*6);v.multiplyScalar(n);pos.setXYZ(i,...v)}ico.computeVertexNormals();
   const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.14,1,7),trunk,N);P.forEach(([x,z,h],i)=>tr.setMatrixAt(i,m.makeScale(h*.55,h*.55,h*.55).setPosition(x,h*.25,z)));scene.add(tr);
   leaf.forEach((l,c)=>{const L=P.filter(p=>p[3]===c),im=new THREE.InstancedMesh(ico,l,L.length*3);let k=0;for(const[x,z,h]of L)for(const[a,b,d,s]of[[0,.72,0,.36],[.2,.55,.12,.27],[-.19,.58,-.1,.28]])im.setMatrixAt(k++,m.makeScale(h*s,h*s*.92,h*s).setPosition(x+a*h,b*h,z+d*h));scene.add(im)});
   for(const[r,h,c,o]of[[250,26,'#7fae72',0],[330,46,'#8fb9b0',2]]){const n=96,g=new THREE.CylinderGeometry(r,r,1,n,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,p.getY(i)>0?h*(.55+.28*Math.sin(a*5+o)+.17*Math.sin(a*11+o*3)):-2)}g.computeVertexNormals();const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide}));scene.add(q)}}

  /* ---------- goals ---------- */
  const nets={},post=std('#ffffff',{roughness:.22,metalness:.05,envMapIntensity:1.2});
  const netT=texture(canvas(128,128,x=>{x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(0,32);x.lineTo(32,0);x.moveTo(32,0);x.lineTo(96,0);x.moveTo(96,0);x.lineTo(128,32);x.moveTo(0,32);x.lineTo(32,64);x.lineTo(96,64);x.lineTo(128,32);x.moveTo(32,64);x.lineTo(0,96);x.moveTo(96,64);x.lineTo(128,96);x.moveTo(0,96);x.lineTo(32,128);x.lineTo(96,128);x.lineTo(128,96);x.stroke()}));netT.wrapS=netT.wrapT=THREE.RepeatWrapping;netT.anisotropy=maxA;
  function sheet(g,w,h){const t=netT.clone();t.needsUpdate=true;t.repeat.set(w/.42,h/.42);const geo=new THREE.PlaneGeometry(w,h,Math.ceil(w/.25),Math.ceil(h/.25)),m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,color:'#f4f8fb',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));g.add(m);return{m,base:Float32Array.from(geo.attributes.position.array),bumps:[]}}
  for(const s of[1,-1]){const g=new THREE.Group(),D=F.GOAL_D,H=F.GOAL_H,W=F.GOAL_W,rod=(a,b,r=.05)=>{const A=V(...a),B=V(...b),o=mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),r>.1?20:8),post,null,g);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o};
    for(const z of[-W/2,W/2]){rod([0,0,z],[0,H,z],.13);mesh(new THREE.SphereGeometry(.13,16,12),post,[0,H,z],g);rod([s*D,0,z],[s*D,H,z]);rod([0,H,z],[s*D,H,z]);rod([0,.04,z],[s*D,.04,z])}rod([0,H,-W/2],[0,H,W/2],.13);rod([s*D,H,-W/2],[s*D,H,W/2]);rod([s*D,.04,-W/2],[s*D,.04,W/2]);
    const back=sheet(g,W,H);back.m.position.set(s*D,H/2,0);back.m.rotation.y=s*Math.PI/2;const p=sheet(g,D,H);p.m.position.set(s*D/2,H/2,W/2);const n=sheet(g,D,H);n.m.position.set(s*D/2,H/2,-W/2);n.m.rotation.y=Math.PI;const roof=sheet(g,D,W);roof.m.position.set(s*D/2,H,0);roof.m.rotation.x=-Math.PI/2;
    nets[s]={back,side:{1:p,'-1':n},roof};g.position.x=s*F.L/2;scene.add(g)}
  const _v=V();
  function netHit(sign,face,fromInside,b){const n=nets[sign];if(!n)return;const h=face==='back'?n.back:face==='roof'?n.roof:n.side[face>0?1:-1],sp=Math.hypot(b.x-b.px,b.y-b.py,b.z-b.pz);if(sp<.03)return;h.m.worldToLocal(_v.set(b.x,b.y,b.z));h.bumps.push({x:_v.x,y:_v.y,a:Math.min(.75,sp*2.2)*(fromInside?1:-1),t:0});if(h.bumps.length>4)h.bumps.shift()}
  function netsDraw(f){for(const n of Object.values(nets))for(const h of[n.back,n.roof,n.side[1],n.side[-1]]){if(!h.bumps.length&&!h.dirty)continue;const pos=h.m.geometry.attributes.position,a=pos.array,b=h.base;for(let i=0;i<a.length;i+=3){let d=0;for(const k of h.bumps){const dx=b[i]-k.x,dy=b[i+1]-k.y;d+=k.a*Math.exp(-k.t/16)*Math.cos(k.t*.28)*Math.exp(-(dx*dx+dy*dy)/.9)}a[i+2]=b[i+2]+d}pos.needsUpdate=true;h.bumps.forEach(k=>k.t+=f);h.bumps=h.bumps.filter(k=>k.t<90);h.dirty=h.bumps.length>0}}

  /* ---------- the ball: 12 black pentagons and 20 white hexagons with stitched seams ---------- */
  const ballSkin=(()=>{const t=(1+Math.sqrt(5))/2,Vx=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(c=>c/l)}),Fc=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(f=>{const c=[0,1,2].map(i=>Vx[f[0]][i]+Vx[f[1]][i]+Vx[f[2]][i]),l=Math.hypot(...c);return c.map(x=>x/l)}),C=[...Vx.map(v=>({v,p:1})),...Fc.map(v=>({v,p:0}))],W=1024,H=512,bump=canvas(W,H,()=>{}),bx=bump.getContext('2d'),bi=bx.createImageData(W,H);
    const col=canvas(W,H,x=>{const im=x.createImageData(W,H),d=im.data;for(let j=0;j<H;j++){const th=j/H*Math.PI,st=Math.sin(th),ct=Math.cos(th);for(let i=0;i<W;i++){const ph=i/W*Math.PI*2,X=-Math.cos(ph)*st,Z=Math.sin(ph)*st;let a=-2,b=-2,pent=0;for(const c of C){const q=X*c.v[0]+ct*c.v[1]+Z*c.v[2]-(c.p?.035:0);if(q>a){b=a;a=q;pent=c.p}else if(q>b)b=q}const k=(j*W+i)*4,s=a-b,m=smooth(s/.016),v=pent?26:246;d[k]=mix(70,v,m);d[k+1]=mix(72,v,m);d[k+2]=mix(78,v+(pent?6:2),m);d[k+3]=255;bi.data[k]=bi.data[k+1]=bi.data[k+2]=255*smooth(s/.035);bi.data[k+3]=255}}x.putImageData(im,0,0)});bx.putImageData(bi,0,0);return[texture(col),texture(bump,false)]})();
  const ball=mesh(new THREE.SphereGeometry(F.BALL_R,48,32),std('#fff',{map:ballSkin[0],bumpMap:ballSkin[1],bumpScale:2.2,roughness:.38,envMapIntensity:1.1}),[0,3,0]);
  const TR=22,trail={p:[],g:new THREE.BufferGeometry()};trail.g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TR*6),3));trail.g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(TR*8),4));{const ix=[];for(let i=0;i<TR-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);trail.g.setIndex(ix)}
  trail.m=new THREE.Mesh(trail.g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));trail.m.frustumCulled=false;scene.add(trail.m);

  /* ---------- soft shadows right under the feet, rings and name tags ---------- */
  const blobT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.45,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
  const blob=(s,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blobT,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;m.position.y=.03;scene.add(m);return m};
  const ballBlob=blob(1.15,.5);
  function tagOf(name,team,mate){const c=canvas(384,112,(x,W)=>{x.font='54px '+FONT;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle='rgba(6,10,20,.75)';x.strokeText(name,W/2,40);x.fillStyle='#fff';x.fillText(name,W/2,40);x.fillStyle=TEAM[team].css;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(W/2-15,76);x.lineTo(W/2+15,76);x.lineTo(W/2,102);x.closePath();x.stroke();x.fill()}),s=new THREE.Sprite(new THREE.SpriteMaterial({map:texture(c),transparent:true,depthTest:false,fog:false}));s.scale.set(2.5,.73,1);s.renderOrder=6;scene.add(s);return s}
  const passT={};function bubbleOf(team){passT[team]??=texture(canvas(256,128,x=>{x.fillStyle='#fff';x.strokeStyle=TEAM[team].main;x.lineWidth=9;x.beginPath();x.roundRect(14,10,228,80,24);x.fill();x.stroke();x.beginPath();x.moveTo(108,88);x.lineTo(128,120);x.lineTo(148,88);x.closePath();x.fill();x.font='56px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=TEAM[team].main;x.fillText('PASS!',128,54)}));const b=new THREE.Sprite(new THREE.SpriteMaterial({map:passT[team],transparent:true,depthTest:false,fog:false}));b.renderOrder=7;b.visible=false;scene.add(b);return b}

  /* ---------- team kits ----------
     Shirts are printed onto the student's own tee and shorts by where each bit sits on the body, front and back, with their number and name.
     Socks (and a keeper's sleeves and gloves) are coloured and thickened skin. */
  function print(k,num,name,gk){return texture(canvas(1024,512,x=>{for(const b of[0,1]){x.save();x.translate(b*512,0);x.beginPath();x.rect(0,0,512,512);x.clip();const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,k.main);g.addColorStop(.6,k.main);g.addColorStop(1,k.deep);x.fillStyle=g;x.fillRect(0,0,512,512);
      if(gk){x.fillStyle=k.deep;x.globalAlpha=.45;for(let i=-2;i<9;i++){x.beginPath();x.moveTo(256,i*74);x.lineTo(512,i*74-90);x.lineTo(512,i*74-56);x.lineTo(256,i*74+34);x.lineTo(0,i*74-56);x.lineTo(0,i*74-90);x.fill()}}else{x.fillStyle=k.deep;x.globalAlpha=.55;for(let i=0;i<9;i++)x.fillRect(i*62-3,0,24,512)}x.globalAlpha=1;
      x.fillStyle=k.trim;x.textAlign='center';x.textBaseline='middle';
      if(b){x.font='46px '+FONT;x.fillText(name.toUpperCase().slice(0,10),256,132,190);x.font='190px '+FONT;x.lineWidth=10;x.strokeStyle=k.deep;x.strokeText(num,256,282);x.fillText(num,256,282)}
      else{x.font='50px '+FONT;x.lineWidth=8;x.strokeStyle=k.deep;x.strokeText('ORCUTT',256,262);x.fillText('ORCUTT',256,262);x.font='30px '+FONT;x.fillText('ABOVE',256,308);x.fillStyle='#ffd60a';x.beginPath();x.moveTo(318,140);x.lineTo(352,140);x.lineTo(352,168);x.quadraticCurveTo(352,190,335,198);x.quadraticCurveTo(318,190,318,168);x.closePath();x.fill();x.fillStyle='#14213d';x.font='28px '+FONT;x.fillText('O',335,167)}
      x.restore()}}))}
  const RIM=`{float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.2);reflectedLight.indirectDiffuse+=diffuseColor.rgb*rim*.55+vec3(.05)*rim;}`;
  function dye(m,uniforms,vert,frag){m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB,vBN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vBN=normal;'+(vert||''));
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB,vBN;'+Object.entries(uniforms).map(([k,u])=>`uniform ${u.value.isTexture?'sampler2D':'vec3'} ${k};`).join('')).replace('#include <color_fragment>','#include <color_fragment>\n'+(frag||'')).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+RIM)};m.customProgramCacheKey=()=>(vert||'')+(frag||'')+'rim';m.needsUpdate=true}
  const col=c=>({value:new THREE.Color(c)});
  function kit(st,k,num,name,gk){const done=new Set();st.root.traverse(o=>{if(!o.isMesh||done.has(o.material))return;const m=o.material,n=m.name;done.add(m);if(m.isMeshStandardMaterial)m.envMapIntensity=.7;
      if(n==='top-main')dye(m,{uK:{value:print(k,num,name,gk)}},'','{vec2 q=vec2(.5+vB.x*(vBN.z>0.?1.:-1.)/.30,(vB.y-.462)/.27);diffuseColor.rgb=texture2D(uK,vec2(clamp(q.x,.002,.998)*.5+(vBN.z>0.?0.:.5),clamp(q.y,.01,.99))).rgb;}');
      else if(n==='bottom-main')dye(m,{},'','');
      else if(o===st.skin)dye(m,{uS:col(k.main),uT:col(k.trim),uG:col('#f4f6f8')},`if(position.y<.212&&abs(position.x)<.16)transformed+=normal*.0045;${gk?'if(abs(position.x)>.10&&position.y>.40&&position.y<.70)transformed+=normal*(position.y<.505?.007:.004);':''}`,
        `if(vB.y<.212&&abs(vB.x)<.16){float b=step(.186,vB.y);diffuseColor.rgb=mix(uS,uT,max(b*step(vB.y,.198),step(.205,vB.y)));diffuseColor.rgb*=.93+.07*sin(vB.y*900.);}${gk?'if(abs(vB.x)>.10&&vB.y>.40&&vB.y<.70){diffuseColor.rgb=vB.y<.505?uG:uS;if(vB.y>.498&&vB.y<.512)diffuseColor.rgb=uT;}':''}`);
      else if(!/glass|lens/.test(n)&&m.isMeshStandardMaterial)dye(m,{},'','')})}

  /* ---------- the students ---------- */
  const people=[];
  async function person(look,team,num,name,gk){
    const st=await makeStudent(),k=TEAM[team];await st.set({...look,top:{m:'tee',c:{main:k.main,trim:k.trim}},bottom:{m:'shorts',c:{main:k.shorts,trim:k.main}},shoes:{m:'sneakers',c:gk?{main:'#20232b',sole:'#ffffff',lace:'#ffd60a'}:{main:team==='red'?'#22242c':'#ffd60a',sole:'#ffffff',lace:team==='red'?'#ffffff':'#22242c'}}});
    kit(st,k,num,name,gk);const turn=new THREE.Group();turn.add(st.root);st.root.scale.setScalar(SIZE);scene.add(turn);
    // on slower computers a few plain shapes cast the shadow instead of the whole figure
    const cheap=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.55,4,10).translate(0,.42,0),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));cheap.add(new THREE.Mesh(new THREE.SphereGeometry(.13,10,8).translate(0,.87,0),cheap.material));cheap.visible=false;cheap.traverse(o=>o.castShadow=true);st.root.add(cheap);
    const p={st,turn,cheap,P:K.newPose(),A:K.newPose(),blob:blob(1.7,.42),v:0,ph:rnd(),yaw:null,rate:0,push:0,w:{},kt:9,t0:rnd()*9,air:0,side:0};people.push(p);cheapShadows(p,level>=2);return p}
  const cheapShadows=(p,on)=>{p.cheap.visible=on;p.st.root.traverse(o=>{if(o.isMesh&&o!==p.cheap&&o.parent!==p.cheap&&!/glass/.test(o.material.name))o.castShadow=!on})};
  const near=(o,k,to,rate,dt)=>o[k]=(o[k]||0)+(to-(o[k]||0))*(1-Math.exp(-rate*dt));   // eases a number toward a goal
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),QA=new THREE.Quaternion(),QB=new THREE.Quaternion(),UP=V(0,1,0);
  /* Standing still, a foot stays exactly where it is on the grass while the body settles or turns above it. When it ends up too far from
     where it belongs, it is lifted and set down there, one foot at a time. f: that foot's place on the pitch; f.s: how far through its step */
  const SIDES=['Left','Right'];
  function plant(p,P,h,ry,dt,off){const sp=Math.hypot(p.sf||0,p.sl||0),c=Math.cos(ry),s=Math.sin(ry);
    const out=o=>({...o,x:h.x+(o.x*c+o.z*s)*SIZE,z:h.z+(o.z*c-o.x*s)*SIZE,yaw:o.yaw+ry}),into=o=>{const x=(o.x-h.x)/SIZE,z=(o.z-h.z)/SIZE;return{...o,x:x*c-z*s,z:x*s+z*c,yaw:o.yaw-ry}};
    const on=!off&&sp<(p.push<-.12?1.1:p.feet?.65:.45);   // sooner when braking
    if(!on){if(p.feet&&(p.fw=(off?0:p.fw-dt/.1))<=0)p.feet=null;if(!p.feet)return}
    else{if(!p.feet){p.feet={};for(const k of SIDES)p.feet[k]=out(K.footOf(P,k))}p.fw=1}
    const F=p.feet,goal={},gap={};for(const k of SIDES){goal[k]=out({y:.068,pitch:0,toe:0,...K.STAND[k]});goal[k].x+=(p.vx||0)*.05;goal[k].z+=(p.vz||0)*.05;gap[k]=Math.hypot(goal[k].x-F[k].x,goal[k].z-F[k].z)/SIZE}
    if(on)for(const k of[...SIDES].sort((a,b)=>F[b].y-F[a].y||gap[b]-gap[a])){const f=F[k],o=F[k==='Left'?'Right':'Left'],far=gap[k];
      if(far>.6){Object.assign(f,goal[k]);f.s=undefined;continue}
      if(f.s===undefined&&(far>.05||f.y>.1||Math.abs(wrap(goal[k].yaw-f.yaw))>.5)&&(o.s===undefined||far>.34)){f.s=0;f.a={...f};f.up=.025+.16*Math.min(far,.25)}
      if(f.s!==undefined){f.s=Math.min(1,f.s+dt/.17);const e=smooth(f.s),a=f.a,g=goal[k];f.x=mix(a.x,g.x,e);f.z=mix(a.z,g.z,e);f.y=mix(a.y,.068,e)+f.up*Math.sin(Math.PI*f.s);f.yaw=a.yaw+wrap(g.yaw-a.yaw)*e;f.pitch=mix(a.pitch,0,e)+.3*Math.sin(Math.PI*f.s)*(1-f.s);f.toe=mix(a.toe,0,e);if(f.s>=1)f.s=undefined}
      else{near(f,'y',.068,22,dt);near(f,'pitch',0,22,dt);near(f,'toe',0,22,dt)}}
    for(const k of SIDES){const free=k==='Right'?p.kf||0:0,wt=p.fw*(1-free);if(free>.98)Object.assign(F[k],out(K.footOf(P,k)),{s:undefined});if(wt<=.01)continue;const a=K.footOf(P,k),b=into(F[k]),m=n=>mix(a[n],b[n],wt);
      K.setFoot(P,k,{x:m('x'),y:m('y'),z:m('z'),yaw:a.yaw+wrap(b.yaw-a.yaw)*wt,pitch:m('pitch'),toe:m('toe')})}}
  // draws one player. pl is the match's own player: its body points, which way it faces, and pl.view: {kick,slide,charge,jump,down,has}
  function drawPlayer(p,pl,dt,t,bl){
    const b=pl.p,w=p.w,view=pl.view||{},h=b.hip,fx=Math.cos(pl.face),fz=Math.sin(pl.face);
    if(p.x===undefined||Math.hypot(h.x-p.x,h.z-p.z)>2){p.x=h.x;p.z=h.z;p.v=0;p.yaw=pl.face;p.feet=null}
    const d=dt>0?((h.x-p.x)*fx+(h.z-p.z)*fz)/dt/SIZE:p.v,old=p.v,sd=dt>0?((h.x-p.x)*fz-(h.z-p.z)*fx)/dt/SIZE:0,far=Math.hypot(h.x-p.x,h.z-p.z)/SIZE;if(far<.5){near(p,'sf',clamp(d,-4,4),18,dt);near(p,'sl',clamp(sd,-4,4),18,dt)}if(dt>0&&far<.5){near(p,'vx',(h.x-p.x)/dt,18,dt);near(p,'vz',(h.z-p.z)/dt,18,dt)}p.sp=((p.sp||0)+Math.min(far,.2)/K.stepLen(Math.hypot(p.sf||0,p.sl||0)))%1;p.x=h.x;p.z=h.z;near(p,'v',clamp(d,-4,5),14,dt);near(p,'push',clamp((p.v-old)/Math.max(dt,.004)/9,-1,1),7,dt);
    near(p,'rate',clamp(-wrap(pl.face-p.yaw)/Math.max(dt,.004)/4.5,-1,1),8,dt);p.yaw=pl.face;const v=Math.abs(p.v);
    p.ph+=K.gait(Math.max(v,.05)).f*dt*(p.v<0?-1:1)*smooth(v/.12);
    near(p,'air',view.jump&&!view.down?1:0,view.jump?26:30,dt);
    if(view.jump&&!p.up){p.jt=0;p.leap=smooth((v-.7)/.8);p.h0=Math.min(h.y,1.5)}if(!view.jump&&p.up)p.lt=0;p.up=!!view.jump;p.jt=(p.jt||0)+dt;p.lt=(p.lt??9)+dt;
    // look at the ball
    const bx=bl.x-h.x,bz=bl.z-h.z,ly=clamp(-wrap(Math.atan2(bz,bx)-pl.face),-1.05,1.05)*(Math.abs(wrap(Math.atan2(bz,bx)-pl.face))<2.2?1:0);near(p,'look',ly,6,dt);
    const P=K.run(p.P,{v,ph:p.ph,t:t+p.t0,turn:p.rate,push:p.push});
    if(view.charge>0||view.charging){near(w,'wind',1,14,dt);p.cp=.3+.7*(view.charge||0)}else near(w,'wind',0,view.kick?40:10,dt);
    if(view.kick>0&&!p.kicking){p.kt=0;p.from=p.cp||.8}p.kicking=view.kick>0;p.kt+=dt;if(p.kt>.6)p.cp=0;
    const kt=p.kt,kp=kt<.1?mix(Math.max(.8,p.from||.8),1.45,(kt/.1)**1.4):kt<.23?mix(1.45,2,(kt-.1)/.13):mix(2,3,clamp((kt-.23)/.3)),kw=kt<.58?1-smooth((kt-.3)/.26):0;
    if(kw<=0&&w.wind>.01){   // winding up: the arms and chest draw back; the legs do too when standing still, and keep stepping when not
      const go=smooth((Math.hypot(p.sf||0,p.sl||0)-.06)/.12);if(go>0)K.blendPart(P,K.step(p.A,p.sp,p.sl||0,p.sf||0),w.wind*go,true);
      K.kick(p.A,p.cp||.3);K.blendPart(P,p.A,w.wind*(1-go),true);K.blendPart(P,p.A,w.wind*(1-go*.25),false)}
    if(kw>0)K.blend(P,K.kick(p.A,kp),kw);
    near(w,'slide',view.slide>0?1:0,view.slide>0?22:9,dt);if(w.slide>.01)K.blend(P,K.slide(p.A,t),w.slide);
    if(p.air>.01)K.blend(P,K.jump(p.A,clamp(p.jt/.767),p.leap),p.air*(1-kw*.8));
    if(p.lt<.3&&!view.slide)K.blend(P,K.land(p.A),Math.sin(Math.PI*Math.pow(p.lt/.3,.6))*mix(.95,.3,smooth(v/.9)));   // knees give as it lands
    near(w,'mood',(p.mood&&v<1.1&&!view.down&&!view.slide)?1:0,8,dt);if(w.mood>.01)K.blend(P,p.mood==='sad'?K.sad(p.A,t+p.t0):K.cheer(p.A,t+p.t0,p.dance??1),w.mood);
    const y=view.jump?Math.max(0,h.y-(p.h0||1.42)):0;p.turn.rotation.set(0,Math.PI/2-pl.face,0);p.turn.position.set(h.x,y,h.z);
    // knocked down: the match's ragdoll takes over the whole body, then it gets back up
    const dw=view.down>0?Math.min(1,view.down/22):0;near(w,'down',dw,dw>w.down?26:18,dt);
    if(w.down>.01){const c=Math.cos(Math.PI/2-pl.face),s=Math.sin(Math.PI/2-pl.face),pt=k=>b[k]||pl.sh[k],dir=(a,e)=>{const A=pt(a),B=pt(e),X=B.x-A.x,Z=B.z-A.z;return V(X*c-Z*s,B.y-A.y,X*s+Z*c)};
      K.blend(P,K.ragdoll(p.A,dir),w.down);const ry=mix(y,h.y*.826-.43*SIZE,w.down);p.turn.position.y=Math.max(ry,-K.lowest(P)*SIZE)}
    else if(w.slide>.3){p.turn.position.y=Math.max(y,-K.lowest(P)*SIZE*w.slide)}
    p.kf=Math.max(clamp(kw),w.wind||0);plant(p,P,h,Math.PI/2-pl.face,dt,view.jump||p.air>.05||w.down>.01||w.slide>.01||w.mood>.01);
    if(p.look&&w.down<.5&&!w.mood)P.q.Head.multiply(QA.setFromAxisAngle(UP,p.look*.8*(1-w.down*2)));
    K.put(P,p.st.bones);p.blob.position.set(h.x,.03,h.z);p.blob.material.opacity=.42*clamp(1-p.turn.position.y*.45);
    if(p.tag){p.tag.position.set(h.x,p.turn.position.y+SIZE*(1-.55*w.down)+.62,h.z);const pa=pl.passT?(performance.now()-pl.passT)/1800:9;p.bubble.visible=pa<1;if(pa<1){const pop=Math.min(1,pa*8);p.bubble.position.copy(p.tag.position);p.bubble.position.y+=p.tag.visible?.8:.1;p.bubble.scale.set(1.6*pop,.8*pop,1);p.bubble.material.opacity=pa>.8?(1-pa)*5:1}}
    p.ring.position.set(h.x,.035,h.z)}
  // a keeper: it shuffles, dives, holds the ball and throws it out
  function drawKeeper(p,k,dt,t){const w=p.w;if(p.z===undefined||Math.abs(k.z-p.z)>2)p.z=k.z;const side=(k.z-p.z)/Math.max(dt,.004)/SIZE*(k.s>0?-1:1)*-1;p.z=k.z;near(p,'side',k.dive?0:clamp(side,-1.5,1.5),10,dt);const D=K.sidestep(p.side);p.ph=(p.ph+(k.dive?0:side*dt/D)+1000)%1;
    const P=K.keeper(p.P,t+p.t0,p.ph,p.side),dv=k.dive||Math.abs(k.roll)>.3;near(w,'dive',dv?1:0,dv?20:9,dt);if(w.dive>.01)K.blend(P,K.dive(p.A,Math.sign(k.roll||k.diveDir||1)*(k.s>0?-1:1)*-1),w.dive);
    near(w,'hold',k.hold?1:0,16,dt);if(p.held&&!k.hold)p.tt=0;p.held=!!k.hold;p.tt=(p.tt??9)+dt;if(w.hold>.01)K.blend(P,K.hug(p.A,t),w.hold);if(p.tt<.55)K.blend(P,K.toss(p.A,.35+p.tt*1.5),1-smooth((p.tt-.3)/.25));
    near(w,'mood',p.mood?1:0,7,dt);if(w.mood>.01&&!dv)K.blend(P,p.mood==='sad'?K.sad(p.A,t+p.t0):K.cheer(p.A,t+p.t0,1),w.mood);
    p.turn.position.set(k.x,k.y,k.z);p.turn.rotation.set(k.roll,0,0);p.st.root.rotation.y=k.s>0?-Math.PI/2:Math.PI/2;K.put(P,p.st.bones);const lie=Math.sin(k.roll);p.blob.position.set(k.x,.03,k.z+lie*1.2);p.blob.scale.set(1,1,1+Math.abs(lie)*.9);p.blob.material.opacity=.42*clamp(1-k.y*.5)}

  /* ---------- where the shot will go ---------- */
  const AIM_N=46,aimM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}),aimG=new THREE.BufferGeometry();aimG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(AIM_N*6),3));{const ix=[];for(let k=0;k<AIM_N-1;k++){const a=k*2;if(k%3<2)ix.push(a,a+1,a+2,a+1,a+3,a+2)}aimG.setIndex(ix)}
  const aim=new THREE.Mesh(aimG,aimM);aim.renderOrder=3;aim.frustumCulled=false;const target=new THREE.Group();target.add(new THREE.Mesh(new THREE.RingGeometry(.52,.66,40).rotateX(-Math.PI/2),aimM),new THREE.Mesh(new THREE.CircleGeometry(.16,24).rotateX(-Math.PI/2),aimM));target.children.forEach(o=>o.renderOrder=3);
  const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.085,10,8),aimM,24);dots.frustumCulled=false;dots.renderOrder=4;scene.add(aim,target,dots);aim.visible=target.visible=dots.visible=false;const M4=new THREE.Matrix4(),aimC=new THREE.Color();
  function setAim(pts,pow){const on=!!pts;aim.visible=target.visible=dots.visible=on;if(!on)return;aimC.setHSL(mix(.36,0,pow),.95,.56);aimM.color.copy(aimC);const pos=aimG.attributes.position.array,w=.08+pow*.07;
    for(let k=0;k<AIM_N;k++){const a=pts[Math.min(k,pts.length-1)],b=pts[Math.min(k+1,pts.length-1)],c=pts[Math.max(0,Math.min(k,pts.length-1)-1)];let dx=b.x-c.x,dz=b.z-c.z;const l=Math.hypot(dx,dz)||1,q=k>=pts.length-1?0:w;dx/=l;dz/=l;pos.set([a.x-dz*q,.06,a.z+dx*q,a.x+dz*q,.06,a.z-dx*q],k*6)}aimG.attributes.position.needsUpdate=true;
    const e=pts[pts.length-1];target.position.set(e.x,.07,e.z);target.scale.setScalar(1+Math.sin(uTime.value*9)*.08);let n=0;for(let k=1;k<pts.length&&n<24;k+=2){const q=pts[k];if(q.y<.6)continue;dots.setMatrixAt(n++,M4.makeTranslation(q.x,q.y,q.z))}dots.count=n;dots.instanceMatrix.needsUpdate=true}

  /* ---------- bits of grass, and confetti for a goal ---------- */
  const BITS=420,bits=[],bitM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),BITS);bitM.frustumCulled=false;bitM.castShadow=false;for(let i=0;i<BITS;i++)bitM.setColorAt(i,new THREE.Color('#fff'));bitM.count=0;scene.add(bitM);
  const add=o=>{if(bits.length<BITS)bits.push({r:Math.random()*6,s:Math.random()*8-4,...o,c:new THREE.Color(o.c)})},J=n=>(Math.random()-.5)*n;
  function turfUp(x,z,dx,dz,n){for(let i=0;i<n;i++)add({x:x+J(.4),y:.06,z:z+J(.4),vx:dx*(1+Math.random()*3)+J(1.8),vy:1.2+Math.random()*2.8,vz:dz*(1+Math.random()*3)+J(1.8),l:.8,w:.03+Math.random()*.03,h:.09+Math.random()*.07,g:9,c:Math.random()<.25?'#6b4a2c':Math.random()<.5?'#4f9a37':'#2f7426'})}
  function confetti(side,team){const cs=team==='red'?['#ff3a4a','#ffffff','#ffd60a']:['#3a86ff','#ffffff','#ffd60a'];for(let i=0;i<260;i++){const z=J(1)>0?1:-1;add({x:side*(F.L/2-2)+J(5),y:.4,z:z*(F.GOAL_W/2+2.4)+J(1),vx:-side*(1+Math.random()*7)+J(3),vy:9+Math.random()*8,vz:-z*Math.random()*5+J(4),l:3.6+Math.random()*1.4,w:.13,h:.2,g:7,d:1.7,c:cs[i%3]})}}
  const QE=new THREE.Euler();
  function bitsDraw(dt){let n=0;for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}const k=b.d?Math.exp(-b.d*dt):1;b.vx*=k;b.vz*=k;b.vy=b.vy*k-b.g*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;if(b.y<.05){b.y=.05;b.vx=b.vz=b.vy=0;b.s=0}b.r+=b.s*dt*2}
    for(const b of bits){const f=Math.min(1,b.l*4);M4.compose(_v.set(b.x,b.y,b.z),QB.setFromEuler(QE.set(b.r,b.r*1.7,b.r*.6)),V(b.w*f,b.h*f,1));bitM.setMatrixAt(n,M4);bitM.setColorAt(n++,b.c)}bitM.count=n;if(n){bitM.instanceMatrix.needsUpdate=true;bitM.instanceColor.needsUpdate=true}}

  /* ---------- the arrow over the goal you attack ---------- */
  const here=new THREE.Sprite(new THREE.SpriteMaterial({map:signs(320,160,x=>{x.fillStyle='rgba(10,16,30,.82)';x.beginPath();x.roundRect(20,8,280,74,14);x.fill();x.fillStyle='#ffd60a';x.font='46px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('SCORE HERE',160,48);x.beginPath();x.moveTo(126,98);x.lineTo(194,98);x.lineTo(160,142);x.fill()}),transparent:true,depthTest:false,fog:false,toneMapped:false}));here.renderOrder=8;here.visible=false;scene.add(here);let hereT=0;

  /* ---------- the whole picture ---------- */
  // how much is drawn: [sharpness, blades of grass, shadow detail]; the game steps down this list when a computer can't keep up
  const TIER=[[Math.min(2,devicePixelRatio||1),BL,2048],[Math.min(1.25,devicePixelRatio||1),BL*.6,2048],[1,0,1024],[.8,0,1024],[.62,0,512]];let level=0,every=1,fr=0;
  function quality(l){level=clamp(l,0,TIER.length-1);const[p,b,s]=TIER[level];R.setPixelRatio(p);blades.visible=b>0;blades.geometry.instanceCount=b|0;if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}every=level>=3?2:1;sun.shadow.autoUpdate=every===1;people.forEach(q=>cheapShadows(q,level>=2));if(level)try{localStorage.setItem('rumble-q',JSON.stringify([level,Date.now()]))}catch(e){}resize()}
  function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
  let T=null,G=null,ballAt=null;
  async function teams(players,keepers,local,step){await FONT_READY;lettered.forEach(f=>f());adMats.forEach(t=>t.needsUpdate=true);scrKey='';
    T=[];let i=0;const total=players.length+keepers.length;
    for(const pl of players){const mates=players.filter(o=>o.team===pl.team),num=pl.ai?String(9+mates.indexOf(pl)):String(7+mates.indexOf(pl)*3),look=pl.look||STOCK[(pl.slot.charCodeAt(0)+(pl.ai?1:0)*3)%STOCK.length],p=await person(look,pl.team,num,pl.name.split(' ')[0],false);
      p.tag=tagOf(pl.name.split(' ')[0],pl.team);p.tag.visible=pl!==local;p.bubble=bubbleOf(pl.team);p.ring=new THREE.Mesh(new THREE.RingGeometry(pl===local?.72:.66,.8,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:pl===local?'#ffd60a':TEAM[pl.team].css,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}));p.ring.renderOrder=2;scene.add(p.ring);p.team=pl.team;T.push(p);step&&step(++i/total)}
    G=[];for(const k of keepers){const p=await person(STOCK[k.s>0?3:4],k.s>0?'keepB':'keepR','1','KEEPER',true);p.team=k.s>0?'blue':'red';G.push(p);step&&step(++i/total)}
    // get every shader ready now, so the first seconds of the match don't stutter
    R.compile(scene,camera)}
  function mood(team){[...(T||[]),...(G||[])].forEach((p,i)=>{p.mood=!team?null:p.team===team?'glad':'sad';p.dance=[1,2,0][(i+fr)%3]})}
  const QR=new THREE.Quaternion(),AX=V();
  function draw(s){const{players,keepers,ball:b,dt,now}=s;uTime.value=now/1000%3600;fr++;
    if(T)players.forEach((pl,i)=>T[i]&&drawPlayer(T[i],pl,dt,uTime.value,b));if(G)keepers.forEach((k,i)=>G[i]&&drawKeeper(G[i],k,dt,uTime.value));
    // the ball rolls the way it travels
    if(ballAt){const dx=b.x-ballAt.x,dz=b.z-ballAt.z,l=Math.hypot(dx,dz);if(l>1e-4&&l<4)ball.quaternion.premultiply(QR.setFromAxisAngle(AX.set(dz/l,0,-dx/l),l/F.BALL_R));const v=dt>0?Math.hypot(dx,b.y-ballAt.y,dz)/dt:0;
      if(l<4){trail.p.unshift({x:b.x,y:b.y,z:b.z,a:clamp((v-15)/14)});if(trail.p.length>TR)trail.p.pop()}else trail.p=[]}ballAt={x:b.x,y:b.y,z:b.z};ball.position.set(b.x,b.y,b.z);ballBlob.position.set(b.x,.032,b.z);const by=clamp(1-(b.y-F.BALL_R)*.28);ballBlob.material.opacity=.55*by;ballBlob.scale.setScalar(1+(1-by)*.6);
    {const pa=trail.g.attributes.position.array,ca=trail.g.attributes.color.array;for(let i=0;i<TR;i++){const p=trail.p[Math.min(i,trail.p.length-1)]||b,f=1-i/TR;_v.set(p.x,p.y,p.z);AX.copy(camera.position).sub(_v).normalize();const q=trail.p[Math.min(i+1,trail.p.length-1)]||p;const D=V(p.x-q.x,p.y-q.y,p.z-q.z).cross(AX);if(D.lengthSq()<1e-8)D.set(0,0,0);else D.normalize().multiplyScalar(F.BALL_R*.62*f);pa.set([p.x+D.x,p.y+D.y,p.z+D.z,p.x-D.x,p.y-D.y,p.z-D.z],i*6);const a=(p.a||0)*f*f*.42;ca.set([1,1,1,a,1,1,1,a],i*8)}trail.g.attributes.position.needsUpdate=trail.g.attributes.color.needsUpdate=true}
    uFeet.value.forEach((f,i)=>{const o=i<players.length*2?players[i>>1].p[i%2?'footR':'footL']:i===7?b:null;if(o)f.set(o.x,o.y-(i===7?.3:0),o.z);else f.y=-9*-1});
    netsDraw(dt*60);bitsDraw(dt);near(uExcite,'value',s.excite?.95:.12,s.excite?6:.7,dt);
    ads.offset.x=0;adMats.forEach(t=>t.offset.x=(uTime.value*.012)%1);flags.forEach((f,i)=>{const p=f.geometry.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k);p.setZ(k,Math.sin(uTime.value*5+x*7+i)*.09*x)}p.needsUpdate=true});
    hereT=Math.max(0,hereT-dt);here.visible=hereT>0;if(here.visible){here.position.y=F.GOAL_H+2.2+Math.sin(uTime.value*4)*.25;const d=camera.position.distanceTo(here.position);here.scale.set(d*.12,d*.06,1);here.material.opacity=Math.min(1,hereT)}
    const f=s.focus;uFocus.value.set(f.x,0,f.z);sun.target.position.set(f.x,0,f.z);sun.position.set(f.x,0,f.z).addScaledVector(SUN,55);if(every>1)sun.shadow.needsUpdate=fr%every===0;
    R.render(scene,camera)}
  /* What never moves is drawn in one go per material: about 260 posts, rails, lamps and boxes would each be a call of their own. */
  {const M=new Map(),v=new THREE.Vector3(),nm=new THREE.Matrix3();scene.updateMatrixWorld(true);
    scene.traverse(o=>{const m=o.material;if(!o.isMesh||o===ball||o.isInstancedMesh||!o.visible||Array.isArray(m)||m.transparent||!/^(Box|Cylinder|Circle|Sphere|Shape|Extrude)Geometry$/.test(o.geometry.type)||!/^Mesh(Standard|Basic)Material$/.test(m.type))return;
      const k=[m.type,m.color.getHex(),m.roughness,m.metalness,m.emissive&&m.emissive.getHex(),m.emissiveIntensity,m.envMapIntensity,m.map&&m.map.uuid,m.side,m.toneMapped,m.fog,o.castShadow,o.receiveShadow,o.renderOrder].join();if(!M.has(k))M.set(k,[]);M.get(k).push(o)});
    for(const L of M.values()){if(L.length<2)continue;const G=L.map(o=>o.geometry.index?o.geometry.toNonIndexed():o.geometry),N=G.reduce((s,g)=>s+g.attributes.position.count,0),P=new Float32Array(N*3),Q=new Float32Array(N*3),U=new Float32Array(N*2);let at=0;
      L.forEach((o,i)=>{const a=G[i].attributes;nm.getNormalMatrix(o.matrixWorld);for(let k=0;k<a.position.count;k++){v.fromBufferAttribute(a.position,k).applyMatrix4(o.matrixWorld).toArray(P,(at+k)*3);v.fromBufferAttribute(a.normal,k).applyMatrix3(nm).normalize().toArray(Q,(at+k)*3);U[(at+k)*2]=a.uv.getX(k);U[(at+k)*2+1]=a.uv.getY(k)}at+=a.position.count});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
      const o=new THREE.Mesh(g,L[0].material);o.castShadow=L[0].castShadow;o.receiveShadow=L[0].receiveShadow;o.renderOrder=L[0].renderOrder;scene.add(o);
      for(const q of L){for(const c of[...q.children])scene.attach(c);q.removeFromParent()}}}
  // the four layers of ground come last and the top one first, so that what lies hidden under it is never painted
  scene.children.filter(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>60&&!o.material.transparent).sort((a,b)=>b.position.y-a.position.y).forEach((o,i)=>o.renderOrder=1+i);
  // a computer that couldn't keep up in its last match starts simpler, so it doesn't stutter through the first seconds of every match. Never below level 2, which is still sharp, and only for a day
  let slow=0;try{const[l,t]=JSON.parse(localStorage.getItem('rumble-q'))||[];if(Date.now()-t<864e5)slow=Math.min(2,l|0)}catch(e){}
  quality(slow);
  return{canvas:R.domElement,draw,resize,quality,levels:TIER.length,level:()=>level,teams,netHit,score,aim:setAim,mood,quiet:()=>{bits.length=0;hereT=0},here:side=>{here.position.set(side*F.L/2,6,0);hereT=5},kicked:(x,z,face,p)=>turfUp(x,z,Math.cos(face),Math.sin(face),6+p*22|0),scrape:(x,z,face)=>turfUp(x,z,Math.cos(face)*.6,Math.sin(face)*.6,3),confetti,info:()=>R.info.render,scene,people:()=>[T,G]};
}
window.RumbleHD={create};
