/* Life in the Realm: smoke from the chimneys, windows with a light behind them, small birds that fly up when the
   student comes close, and butterflies over the grass. It only reads the houses (realm-village.js), so a new house
   works without a word here: it gets lit windows by itself, and smoke once its chimney is in CHIMNEY. */

import {WIN} from './realm-village.js?v=202612262114';

// where the smoke leaves each house, in the model's own measure, after houseGeo has turned it: [x, y, z, how wide]
export const CHIMNEY={
  'house-g1':[.268,.893,-.022,.8],'house-g2':[.25,.69,-.148,.8],'house-e1':[-.031,.78,-.265,1.5],'house-e2':[-.003,.68,0,1.3],
  'house-d1':[.285,.9,.194,.7],'house-s1':[.293,.811,-.002,1],
  'bld-g-shop':[4.24,7,.35,.9],'bld-g-inn':[6.1,11.7,-.3,1.3],'bld-g-hall':[1.02,13.6,-1.15,.9],'bld-g-bakery':[-4.18,7.8,0,1.1],'bld-g-smithy':[-4.37,7.48,1.3,1.4],'bld-g-home':[2.15,8.1,1.05,1.1],
  'bld-e-inn':[2.68,10.6,-1.05,1.4],'bld-e-smithy':[1.95,9.6,-1.7,1.8],'bld-e-shop':[2.73,7,0,.8],'bld-e-bakery':[-1.9,7.6,-2,1.2],'bld-e-home':[0,7.9,.3,.9],
  'bld-t-inn':[.05,10.7,4.35,1.2],'bld-t-smithy':[2.45,8.7,0,1.5],'bld-t-bakery':[-4.3,4.8,3.4,.8],'bld-t-home':[2.2,7.6,-1.9,1.1],
  'bld-l-inn':[-.25,11,-2.45,1.3],'bld-l-smithy':[-3.8,8.5,.9,1.5],'bld-l-bakery':[-2.4,8.2,-1,1.1],'bld-l-home':[2.8,7.2,-1.95,1],
  'bld-d-inn':[2.1,11,-3.5,1],'bld-d-smithy':[3.85,9.2,0,1.4],'bld-d-bakery':[4.05,8,-2.6,1],'bld-d-home':[2.3,8.3,1.3,1.1],'bld-d-healer':[1.6,8.8,-1.6,.9],
  'bld-s-inn':[3.4,12.9,0,1.3],'bld-s-smithy':[2,9,-1.5,1.5],'bld-s-bakery':[2.05,9,-1.8,1.1],'bld-s-home':[-3.8,7.8,.4,1],
  'bld-a-inn':[-.4,11.6,2.1,1.1],'bld-a-smithy':[-3.6,8.9,.4,1.4],'bld-a-bakery':[1,8.4,-.9,1],'bld-a-home':[.6,9.6,-2.5,1.1],
};
const SMOKE={g:['#ffffff',.85],e:['#4a3e3c',.8],t:['#ffffff',.8],l:['#fff6e2',.8],d:['#c4bce0',.75],s:['#f4f7fb',.95],a:['#efe2cc',.8]};   // color, how thick
// how bright the windows are, by land: the darker the land, the brighter
const LIT={g:.4,e:.95,t:.35,l:.4,d:1.25,s:.8,a:.6};
// paint as yellow as a window: only what is below this height can be one
const EAVES={'bld-g-home':3.2,'house-g2':.27,'house-l1':.56,'house-a2':.62,'bld-e-home':3,'bld-l-library':7,'bld-l-smithy':3.8,'bld-l-shop':3.6,'bld-l-bakery':4,'bld-l-home':3,'bld-a-library':6.4,'bld-a-inn':6.4,'bld-a-shop':4.2,'bld-a-bakery':4.6,'bld-d-bakery':3.4},SANDY={'house-a2':1,'house-a1':1,'bld-e-inn':1,'bld-e-bakery':1,'bld-e-healer':1,'bld-e-shop':1,'bld-e-home':1,'bld-t-library':1,'bld-t-inn':1,'bld-t-shop':1,'bld-t-bakery':1,'bld-t-healer':1,'bld-t-home':1,'bld-l-library':1,'bld-l-inn':1,'bld-l-healer':1,'bld-l-home':1,'bld-d-bakery':1,'bld-s-inn':1,'bld-s-home':1,'bld-s-bakery':1,'bld-a-library':1,'bld-a-shop':1,'bld-a-bakery':1,'bld-a-home':1};   // SANDY: pale walls close to the color of a window
// walls painted partly in the very color of a window (sun on plaster, pale stones, a painted band): only the windows themselves, as WIN has them, are lit
const PATCHY=['bld-e-shop','bld-e-inn','bld-e-bakery','bld-t-bakery','bld-t-library','bld-a-bakery','bld-a-inn','bld-a-shop','bld-s-bakery','bld-s-shop'];
// glass painted nearly white in the middle, which stayed dark as a smudge. Only with PATCHY: outside the windows such pale paint is plaster or icing
const PALE=['bld-a-inn','bld-a-shop','bld-s-bakery','bld-s-shop','bld-t-library'];
// glass painted dark, or a dark room behind an open window: there is no yellow paint to light up, so the light itself is added, only in the windows of WIN.
// How dark the paint has to be (in linear light): fully lit below the first number, not at all above the second; gray glass counts as well, told from the brown frame by how blue it is. 0: glass paler than its frame
const DARK={'bld-g-bakery':[.02,.06],'bld-g-shop':[.03,.075],'bld-g-home':[.03,.075],'bld-g-hall':[.05,.12],'bld-g-healer':0};
// windows up in a gable, which no room behind them has, so they are not in WIN
const GABLE={'bld-s-shop':['.05,5.25,1.6,1.5','1.43,5.1,1.1,1.1','.05,5.3,1.6,1.5','-1.45,5.1,1.1,1.1'],'bld-s-bakery':['0,4.95,1.7,1.6','','0,4.95,1.8,1.6','']};
const inWindow=k=>!PATCHY.includes(k)&&!(k in DARK)?'':WIN[k].split('|').map((s,i)=>{const u=['vHP.x','-vHP.z','-vHP.x','vHP.z'][i],on=`(abs(n.x)>abs(n.z)?${['0','step(0.,vHP.x)','0','step(vHP.x,0.)'][i]}:${['step(0.,vHP.z)','0','step(vHP.z,0.)','0'][i]})`.replace(/([?:])0(?=[:)])/g,'$10.');
  return(s+' '+(GABLE[k]?GABLE[k][i]:'')).split(' ').filter(Boolean).map(q=>{const[x,y,w,h]=q.split(',').map(parseFloat),f=v=>v.toFixed(3);
    // the healer's wall is as pale as the glass, so the light keeps to the arch. The other dark windows stand in brown frames: a little more room, and the paint decides
    if(DARK[k]===0){const r=w/2-.08;return`{vec2 a=vec2(${u}-(${f(x)}),vHP.y-${f(y+h/2-w/2)});g=max(g,${on}*smoothstep(.05,-.05,a.y>0.?length(a)-${f(r)}:max(abs(a.x)-${f(r)},-a.y-${f(h-w/2-.08)})));}`}
    const more=k in DARK?.3:0;return`g=max(g,${on}*smoothstep(.08,-.08,max(abs(${u}-(${f(x)}))-${f(w/2+more)},abs(vHP.y-${f(y)})-${f(h/2+more)})));`}).join('')}).join('');
const land=k=>k.replace(/^bld-/,'').replace(/^house-/,'')[0];

// lights the windows of a house. Goes inside the house paint, which already hands over vHP (the spot on the model)
export function lightWindows(k){const lit=inWindow(k),v=(LIT[land(k)]||.4).toFixed(2),top=(EAVES[k]||99).toFixed(3),[r0,r1,b0,b1]=PALE.includes(k)?['.42','.62','.88','.66']:SANDY[k]?['.72','.88','.3','.18']:['.42','.62','.62','.38'];
  return`#include <emissivemap_fragment>
    #ifdef USE_MAP
    {vec3 c=sampledDiffuseColor.rgb,n=normalize(cross(dFdx(vHP),dFdy(vHP)));
     float w=smoothstep(${r0},${r1},c.r)*smoothstep(.2,.34,c.g)*smoothstep(${b0},${b1},c.b/max(c.r,.01))*smoothstep(.62,.4,abs(n.y))*step(vHP.y,${top});
     ${lit?`float g=0.;${lit}${k in DARK?'':'w*=g;'}`:''}
     ${k in DARK?`float dk=${DARK[k]?`max(smoothstep(${DARK[k][1]},${DARK[k][0]},dot(c,vec3(.3,.59,.11))),smoothstep(.45,.65,c.b/max(c.r,.01))*step(c.r,.3))`:'smoothstep(.6,.7,c.g)'}*g*smoothstep(.62,.4,abs(n.y));diffuseColor.rgb*=1.-dk*.8;totalEmissiveRadiance+=vec3(1.,.62,.14)*dk*.72;`:''}
     totalEmissiveRadiance+=mix(c,vec3(1.,.62,.2),.35)*w*${v};}
    #endif`}

/* birds: back, belly, beak, size in metres from beak to tail. fly: [colors a, b, how many, glow] for the butterflies */
const LIFE={
  g:{birds:['#4a86c8','#f0a060','#e8a030',.42],fly:['#ffb03a','#ff7ab0',6,0]},
  e:{birds:['#33292c','#7a3a2c','#d88a3a',.46],fly:['#ff7a2a','#ffc85a',3,1]},
  t:{birds:['#c4ccd4','#ffffff','#f0a020',.56],fly:['#5ad0e8','#ffffff',4,0]},
  l:{birds:['#e0a828','#fff2c4','#a8642a',.4],fly:['#ffe06a','#ffffff',5,0]},
  d:{birds:['#2c2840','#5a4c80','#8a86a0',.5],fly:['#7affd8','#c49aff',5,1]},
  s:{birds:['#8c9cb4','#ffffff','#4a4a52',.4]},
  a:{birds:['#8a5a34','#ecd8b4','#c88a3a',.4],fly:['#e0643a','#ffe0a0',4,0]},
};
const FLOCKS=3,EACH=6,PUFFS=10,BF=16;

export function makeLife({THREE,scene,camera,me,homes,trees,heightAt,free,regionAt,roadDist,village}){
  const C=c=>new THREE.Color(c),calm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rnd=(a,b)=>a+Math.random()*(b-a);let T=0,reg=null;

  /* ---------- smoke: every chimney of the Realm in one draw call, moved in the shader ---------- */
  // villages are added as the student finds them, so the list of chimneys is made again when there are more houses
  const quad=new THREE.PlaneGeometry(1,1);let known=0;
  function stackGeo(){known=homes.length;const stacks=homes.filter(o=>CHIMNEY[o.q.k]),g=new THREE.InstancedBufferGeometry(),n=stacks.length*PUFFS,at=new Float32Array(n*4),look=new Float32Array(n*4),s=new Float32Array(n*2);
    g.index=quad.index;g.setAttribute('position',quad.attributes.position);
    stacks.forEach(({q,h},i)=>{const[x,y,z,w]=CHIMNEY[q.k],c=Math.cos(q.rot),t=Math.sin(q.rot),S=SMOKE[land(q.k)]||SMOKE.g,col=C(S[0]);
      for(let j=0;j<PUFFS;j++){const k=i*PUFFS+j;at.set([q.x+(x*c+z*t)*q.s,h.position.y+y*q.s,q.z+(z*c-x*t)*q.s,w],k*4);look.set([col.r,col.g,col.b,S[1]],k*4);s.set([(j+Math.random()*.5)/PUFFS+i*.37,Math.random()],k*2)}});
    g.setAttribute('aAt',new THREE.InstancedBufferAttribute(at,4));g.setAttribute('aLook',new THREE.InstancedBufferAttribute(look,4));g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,2));g.instanceCount=n;return g}
  const smoke=(()=>{const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uIn:{value:new THREE.Vector3(0,0,-1)},uFog:{value:scene.fog.color},uHaze:{value:new THREE.Vector2(70,190)}},
      vertexShader:`attribute vec4 aAt,aLook;attribute vec2 aS;uniform float uT;uniform vec3 uIn;uniform vec2 uHaze;varying vec2 vP;varying vec4 vC;varying float vF,vS;
      void main(){float t=fract(uT*.11+aS.x),w=aAt.w;vP=position.xy*2.;vS=aS.y;
        vec3 p=aAt.xyz;p.y+=t*(4.6+1.6*aS.y);
        p.xz+=vec2(.8,.45)*t*t*3.4+w*.28*t*vec2(sin(uT*.7+aS.y*40.),cos(uT*.6+aS.y*31.));
        vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;v.xy+=position.xy*w*(.6+2.1*sqrt(t))*(.8+.4*aS.y);
        vC=aLook;vC.a*=smoothstep(0.,.1,t)*pow(1.-t,1.3)*smoothstep(1.5,5.,d)*(1.-smoothstep(105.,140.,d));
        // no smoke from the house the student is in: its roof is off
        if(uIn.z>0.&&distance(aAt.xz,uIn.xy)<uIn.z)vC.a=0.;
        vF=smoothstep(uHaze.x,uHaze.y,d);gl_Position=vC.a<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
      fragmentShader:`uniform vec3 uFog;varying vec2 vP;varying vec4 vC;varying float vF,vS;
      void main(){float r=length(vP),b=.08*sin(atan(vP.y,vP.x)*5.+vS*40.),a=1.-smoothstep(.3,.95,r+b);if(a<.01)discard;
        gl_FragColor=vec4(mix(vC.rgb*(.86+.14*vP.y),uFog,vF),a*vC.a);
        #include <colorspace_fragment>
      }`}),o=new THREE.Mesh(stackGeo(),m);o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o})();

  /* ---------- birds ---------- */
  // one bird, 1 long, beak at +z, feet at 0. The wings lie folded; aW is where each wing point goes when it opens (w: how far out along the wing)
  function birdGeo(){const P=[],W=[],K=[],I=[],ring=10,LEGS=[];
    // z, y, half width, half height: tail feathers, body, neck, head, beak
    const body=[[-.52,.3,.062,.004],[-.5,.3,.074,.007],[-.36,.29,.052,.012],[-.27,.275,.05,.028],[-.17,.255,.086,.066],[-.05,.24,.122,.106],[.07,.243,.128,.122],[.16,.272,.108,.11],[.225,.318,.086,.09],[.29,.348,.086,.086],[.35,.35,.07,.069],[.385,.344,.042,.042],[.392,.342,.03,.028],[.44,.336,.017,.016],[.485,.328,.002,.002]];
    // k: how much belly, beak, dark and light paint a point has; none of it is the color of the back
    const add=(x,y,z,w,k)=>{P.push(x,y,z);W.push(...w||[x,y,z,0]);K.push(...k);return P.length/3-1},BEAK=[0,1,0,0];
    body.forEach(([z,y,rx,ry],i)=>{for(let j=0;j<ring;j++){const a=j/ring*Math.PI*2,sy=Math.sin(a);add(Math.cos(a)*rx,y+sy*ry,z,null,i>11?BEAK:i<2?[0,0,.55,0]:i<4?[sy<-.2?.8:0,0,.15,0]:[sy<-.15?1:sy<.35&&i>6&&i<9?.75:0,0,0,0])}
      if(i)for(let j=0;j<ring;j++){const a=(i-1)*ring+j,b=(i-1)*ring+(j+1)%ring,c=a+ring,d=b+ring;I.push(a,c,b,b,c,d)}});
    for(let j=1;j<ring-1;j++)I.push(0,j,j+1);   // the end of the tail
    for(const s of[-1,1]){
      // eye: a small round dome with a glint
      const dome=(x,y,z,r,out,k)=>{const c=add(s*(x+out),y,z,null,k),n=7;for(let j=0;j<n;j++){const a=j/n*Math.PI*2;add(s*x,y+Math.sin(a)*r,z+Math.cos(a)*r,null,k)}for(let j=0;j<n;j++){const a=c+1+j,b=c+1+(j+1)%n;I.push(...s>0?[c,b,a]:[c,a,b])}};
      dome(.074,.366,.318,.0225,.014,[0,0,1,0]);dome(.0855,.375,.325,.0065,.004,[0,0,0,1]);
      // leg: a thin shank and four toes
      const l0=P.length/3,x=s*.045,q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const[y,r]of[[.15,.013],[.012,.008]])for(const[a,b]of q)add(x+a*r,y,-.005+b*r,null,BEAK);
      for(let j=0;j<4;j++){const a=l0+j,b=l0+(j+1)%4;I.push(a,a+4,b,b,a+4,b+4)}
      for(const a of[-.5,0,.5,Math.PI]){const L=a>3?.04:.062,c=Math.sin(a),d=Math.cos(a),t=add(x+d*.008,.014,-.005-c*.008,null,BEAK);add(x-d*.008,.014,-.005+c*.008,null,BEAK);add(x+c*L,.003,-.005+d*L,null,BEAK);I.push(t,t+2,t+1)}
      for(let j=l0;j<P.length/3;j++)LEGS[j]=1;
      // wing: from the shoulder to the tip, front and back edge
      const w0=P.length/3,span=[[0,.13,-.13],[.17,.155,-.145],[.34,.135,-.165],[.5,.06,-.175],[.62,-.05,-.18],[.69,-.15,-.185]],n=span.length-1;
      span.forEach(([x,f,b],i)=>{const u=i/n,k=[0,0,u>.75?.8:u>.5?.3:0,0];
        add(s*(.108+.034*Math.sin(u*2.6)),.312-.02*u,.13-.36*u,[s*(.05+x),.3,f+.03,x],k);
        add(s*(.13-.03*u),.215+.065*u,.095-.4*u,[s*(.05+x),.29,b+.03,x],[0,0,Math.max(k[2],.42),0])});
      for(let i=0;i<n;i++){const a=w0+i*2;I.push(...s>0?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2])}}
    const g=new THREE.BufferGeometry(),n=P.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,4));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,4));
    g.setAttribute('aLeg',new THREE.Float32BufferAttribute(Array.from({length:n},(_,i)=>LEGS[i]||0),1));g.setIndex(I);g.computeVertexNormals();return g}
  const paint={uBack:{value:C('#888')},uBelly:{value:C('#fff')},uBeak:{value:C('#fa0')}},N=FLOCKS*EACH,wing=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);   // wing: how far open the wings are, the beat, how deep it pecks, how far the legs are tucked in
  const flockMesh=(()=>{const g=birdGeo();g.setAttribute('aFly',wing);const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,paint);
      sh.vertexShader='attribute vec4 aW,aK,aFly;attribute float aLeg;varying vec4 vK;\nvec2 tip(vec2 p,vec2 c,float a){p-=c;return c+vec2(p.x*cos(a)+p.y*sin(a),p.y*cos(a)-p.x*sin(a));}\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vK=aK;
        if(aW.w>0.||distance(aW.xyz,position)>.001){float x=aW.w,f=sin(aFly.y-x*.9)*.9+.15;vec3 o=vec3(sign(aW.x)*(.05+x*cos(f*.9)),aW.y+x*sin(f)*.9,aW.z);transformed=mix(position,o,aFly.x);}
        else transformed.zy=tip(transformed.zy,vec2(.12,.28),.6*aFly.z*smoothstep(.1,.24,position.z));   // the neck bends down to the grass, then the body follows over the standing legs
        if(aLeg<.5)transformed.zy=tip(transformed.zy,vec2(0.,.16),.23*aFly.z);
        else transformed.zy=tip(transformed.zy,vec2(0.,.16),1.35*aFly.w);`);
      sh.fragmentShader='uniform vec3 uBack,uBelly,uBeak;varying vec4 vK;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(mix(mix(uBack,uBelly,smoothstep(.3,.7,vK.x)),uBeak,smoothstep(.4,.6,vK.y)),vec3(.02,.02,.03),vK.z*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),vK.w);')};
    const o=new THREE.InstancedMesh(g,m,N);o.frustumCulled=false;o.castShadow=true;scene.add(o);return o})();
  const birds=[],flocks=[];for(let f=0;f<FLOCKS;f++){const F={on:false,x:0,z:0,wait:rnd(0,1.5),air:0,birds:[]};flocks.push(F);for(let i=0;i<EACH;i++){const b={x:0,y:-50,z:0,rot:rnd(0,6),pitch:0,bank:0,peck:0,tuck:0,fly:0,flap:rnd(0,6),next:rnd(0,2),hop:null,go:null,size:rnd(.88,1.12)};F.birds.push(b);birds.push(b)}}
  // a free piece of ground for a flock, a to b metres from the student: near houses if there are any
  function spot(a,b,dir){let best=null,s0=-1e9;for(let i=0;i<26;i++){const u=dir==null?rnd(0,6.283):dir+rnd(-1,1),d=rnd(a,b),x=me.x+Math.sin(u)*d,z=me.z+Math.cos(u)*d;
      if(!free(x,z,1.3)||shade(x,z,.6)||flocks.some(F=>F.on&&Math.hypot(F.x-x,F.z-z)<11))continue;const s=village(x,z)*2-d*.02+Math.random();if(s>s0){s0=s;best=[x,z]}}
    return best}
  const roofs=(x,z,r=7)=>{let h=0;for(const{q,h:g}of homes)if(Math.abs(q.x-x)<16&&Math.abs(q.z-z)<16&&Math.hypot(q.x-x,q.z-z)<r)h=Math.max(h,g.position.y+(CHIMNEY[q.k]?CHIMNEY[q.k][1]*q.s:8)+1.5);return h};
  // trees near a stretch of ground: [x, z, half as wide as the crown, where it begins, its top]. shade: is there one over this spot?
  const shade=(x,z,r=.25)=>trees(x,z,x,z,3).some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+r);
  // sends a bird on its way: up, over in a curve, and down on (x, z)
  function send(b,x,z,wait,from){const p=from||[b.x,b.y,b.z],q=[x,heightAt(x,z),z],d=Math.hypot(q[0]-p[0],q[2]-p[2]),dx=(q[0]-p[0])/(d||1),dz=(q[2]-p[2])/(d||1),near=trees(p[0],p[2],q[0],q[2],d*.4+3);
    // a few ways there: the one that meets the fewest houses and tree tops, and of those the lowest
    let best=null,least=1e9;for(let n=0;n<10&&least>=1;n++){const side=rnd(-.35,.35)*d,lift=()=>Math.max(p[1],q[1])+rnd(5,8)+n*.6,A=[p[0]+dx*d*.22-dz*side,from?p[1]:lift(),p[2]+dz*d*.22+dx*side],B=[p[0]+dx*d*.72-dz*side,lift(),p[2]+dz*d*.72+dx*side];
      for(let i=1;i<8;i++){const t=i/8,m=t<.5?A:B,w=mix(p,A,B,q,t),h=roofs(w[0],w[2]);if(w[1]<h)m[1]+=(h-w[1])*1.9}
      let hit=0,long=0,o=p;for(let i=1;i<=24;i++){const w=mix(p,A,B,q,i/24);long+=Math.hypot(w[0]-o[0],w[1]-o[1],w[2]-o[2]);o=w;if(w[1]<roofs(w[0],w[2],5)-1.5)hit++;else for(const t of near)if(w[1]>t[3]-.3&&w[1]<t[4]+.3&&Math.hypot(t[0]-w[0],t[1]-w[2])<t[2]+.25){hit++;break}}
      if(hit+long*.001<least){least=hit+long*.001;best=[A,B,long]}}
    b.go={p,A:best[0],B:best[1],q,t:0,wait,long:Math.max(1.5,best[2]/8+.7)};b.hop=null}
  function mix(a,b,c,d,t){const u=1-t,i=u*u*u,j=3*u*u*t,k=3*u*t*t,l=t*t*t;return[0,1,2].map(n=>a[n]*i+b[n]*j+c[n]*k+d[n]*l)}
  function land1(F,at,from){F.x=at[0];F.z=at[1];F.on=true;F.air=1;F.birds.forEach((b,i)=>{let x=at[0],z=at[1];for(let n=0;n<8;n++){const u=rnd(0,6.283),r=rnd(.5,2.6),a=at[0]+Math.sin(u)*r,c=at[1]+Math.cos(u)*r;if(free(a,c,.25)&&!shade(a,c)&&!F.birds.some((o,j)=>j<i&&o.go&&Math.hypot(o.go.q[0]-a,o.go.q[2]-c)<.55)){x=a;z=c;break}}
      send(b,x,z,rnd(0,from?.8:.35),from&&[from[0]+rnd(-3,3),from[1]+rnd(-1.5,1.5),from[2]+rnd(-3,3)])})}
  // how far along its way a bird is: it gets going, and slows down before it lands
  const way=t=>t<1?(3-2*t)*t*t+.55*(t-2*t*t+t*t*t)+.3*(t*t*t-t*t):1;
  const M=new THREE.Matrix4(),E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3();
  function stepBirds(dt,n){const L=LIFE[reg].birds,run=Math.hypot(me.vx||0,me.vz||0);
    flocks.forEach((F,f)=>{
      if(f>=n){F.on=false;F.birds.forEach(b=>{b.y=-50;b.go=null});return}
      const d=Math.hypot(F.x-me.x,F.z-me.z);
      if(F.on&&d>62)F.on=false;
      if(!F.on){F.birds.forEach(b=>{b.y=-50;b.go=null});if((F.wait-=dt)>0)return;F.wait=rnd(.4,1.5);
        const at=spot(12,34,run>1?Math.atan2(me.vx,me.vz):null);if(!at)return;const u=rnd(0,6.283);
        // they come in from the sky, or already sit there when the student arrives
        land1(F,at,[at[0]+Math.sin(u)*34,heightAt(...at)+16,at[1]+Math.cos(u)*34]);
        if(Math.hypot(at[0]-me.x,at[1]-me.z)>26||F.first==null)F.birds.forEach(b=>{b.go.t=1;b.go.wait=0});F.first=1;return}
      const near=run>4?6.5:4.6,scare=F.birds.some(b=>!b.go&&Math.hypot(b.x-me.x,b.z-me.z)<near);
      if(scare){const at=spot(16,36,Math.atan2(F.x-me.x,F.z-me.z))||spot(16,40);if(at)land1(F,at)}
      for(const b of F.birds){
        if(b.go){const g=b.go;if(g.wait>0){g.wait-=dt;continue}
          g.t=Math.min(1,g.t+dt/g.long);const t=way(g.t),a=mix(g.p,g.A,g.B,g.q,t),c=mix(g.p,g.A,g.B,g.q,Math.min(1,t+.03)),was=b.rot;
          if(Math.hypot(c[0]-a[0],c[2]-a[2])>.02){const w=Math.atan2(c[0]-a[0],c[2]-a[2])-b.rot;b.rot+=Math.max(-9*dt,Math.min(9*dt,Math.atan2(Math.sin(w),Math.cos(w))*Math.min(1,dt*9)))}
          const down=Math.hypot(a[0]-g.q[0],a[1]-g.q[1],a[2]-g.q[2])<1.5&&g.t>.6,up=(a[1]-b.y)/Math.max(dt,.001);
          [b.x,b.y,b.z]=a;b.y=Math.max(b.y,heightAt(b.x,b.z));   // never through a bump in the ground
          // it leans into its turns, looks where it climbs or sinks to, and leans back with its feet out to land
          const soft=Math.min(1,dt*8);b.pitch+=((down?-.6:Math.max(-.5,Math.min(.35,-up*.09)))-b.pitch)*soft;b.bank+=(Math.max(-.6,Math.min(.6,-(b.rot-was)/Math.max(dt,.001)*.16))-b.bank)*soft;
          b.tuck+=((down?0:1)-b.tuck)*soft;b.peck=Math.max(0,b.peck-dt*6);b.fly=Math.min(1,b.fly+dt*7);
          const glide=!down&&up<-1&&g.t>.3;b.flap+=dt*(glide?5:down?25:21);if(glide)b.flap=Math.abs(Math.sin(b.flap))<.25?b.flap-dt*3:b.flap;
          if(g.t>=1){b.go=null;b.y=heightAt(b.x,b.z);b.next=rnd(.5,2)}continue}
        // on the ground: the wings fold and the body comes level again
        const rest=Math.min(1,dt*9);b.pitch-=b.pitch*rest;b.bank-=b.bank*rest;b.tuck-=b.tuck*rest;
        b.fly=Math.max(0,b.fly-dt*6);
        if(b.hop){const h=b.hop;h.t+=dt;const t=h.t/h.d;
          if(h.k==='hop'){const s=Math.min(1,t);b.rot=h.r+h.w*s;b.x=h.x+h.dx*s;b.z=h.z+h.dz*s;b.y=heightAt(b.x,b.z)+Math.sin(s*Math.PI)*.09}
          else if(h.k==='peck')b.peck=t<1?.5-.5*Math.cos(t*h.n*Math.PI*2):0;   // down and up again, once or twice
          else{const u=Math.min(1,t);b.rot=h.r+h.w*u*u*(3-2*u)}
          if(t>=1){b.hop=null;b.peck=0;b.next=h.again?.05:rnd(.3,2.4)}}
        else if((b.next-=dt)<0){const r=Math.random();
          if(r<.42){const n=Math.random()<.5?1:2;b.hop={k:'peck',t:0,n,d:n*rnd(.42,.6)}}
          else if(r<.62)b.hop={k:'turn',t:0,d:.4,r:b.rot,w:rnd(-1.2,1.2)};
          else{const home=Math.hypot(b.x-F.x,b.z-F.z)>2.4?Math.atan2(F.x-b.x,F.z-b.z):b.rot+rnd(-.5,.5),dx=Math.sin(home)*.24,dz=Math.cos(home)*.24;
            if(free(b.x+dx,b.z+dz,.2)&&!F.birds.some(o=>o!==b&&Math.hypot(o.x-b.x-dx,o.z-b.z-dz)<.4))b.hop={k:'hop',t:0,d:.2,x:b.x,z:b.z,dx,dz,r:b.rot,w:Math.atan2(Math.sin(home-b.rot),Math.cos(home-b.rot)),again:Math.random()<.6};else b.hop={k:'turn',t:0,d:.4,r:b.rot,w:rnd(1,2)}}}}});
    paint.uBack.value.set(L[0]);paint.uBelly.value.set(L[1]);paint.uBeak.value.set(L[2]);
    birds.forEach((b,i)=>{E.set(b.pitch,b.rot,b.bank);Q.setFromEuler(E);S.setScalar(b.y<-40?0:L[3]*b.size);M.compose(V.set(b.x,b.y,b.z),Q,S);flockMesh.setMatrixAt(i,M);wing.setXYZW(i,b.fly,b.flap,b.peck,b.tuck)});
    flockMesh.instanceMatrix.needsUpdate=true;wing.needsUpdate=true}

  /* ---------- butterflies ---------- */
  const bfAt=new THREE.InstancedBufferAttribute(new Float32Array(BF*4),4),bf=(()=>{const g=new THREE.InstancedBufferGeometry();
    // two wings, joined along the body (z)
    g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.5,-1,0,-.5,-1,0,.5,0,0,.5, 0,0,-.5,1,0,-.5,1,0,.5,0,0,.5],3));g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6]);g.setAttribute('aAt',bfAt);g.instanceCount=BF;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uMe:{value:new THREE.Vector3()},uK:{value:0},uA:{value:C('#fff')},uB:{value:C('#fff')},uGlow:{value:0}},
      vertexShader:`attribute vec4 aAt;uniform float uT,uK;uniform vec3 uMe;varying vec2 vP;varying float vS;
      vec3 way(float t){float s=aAt.w*50.;return vec3(sin(t*.55+s)*1.6+sin(t*1.7+s*2.)*.45,sin(t*1.3+s*3.)*.3+sin(t*3.9+s)*.1,cos(t*.47+s*1.3)*1.6+cos(t*1.9+s)*.45);}
      void main(){vS=aAt.w;vec3 p=aAt.xyz+way(uT),d=way(uT+.12)-way(uT);float r=atan(d.x,d.z),f=sin(uT*(15.+5.*vS)+vS*90.)*.95+.3;
        float k=uK*(1.-smoothstep(13.,17.,distance(aAt.xz,uMe.xz)))*(.125+.05*fract(vS*17.));
        vec3 q=vec3(position.x*cos(f),abs(position.x)*sin(f),position.z*1.25)*k;q=vec3(q.x*cos(r)+q.z*sin(r),q.y,q.z*cos(r)-q.x*sin(r));
        vP=vec2(abs(position.x),position.z*2.);gl_Position=k<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p+q,1.);}`,
      fragmentShader:`uniform vec3 uA,uB;uniform float uGlow;varying vec2 vP;varying float vS;
      // one wing seen from its root: 0 at the root, 1 at the edge. a, b: between which angles it lies, r: how long it is
      float lobe(vec2 p,float a,float b,float r,out float t){t=(atan(p.y,p.x)-a)/(b-a);return t<=0.||t>=1.?9.:length(p)/(r*pow(sin(t*3.1416),.42));}
      void main(){float t,q,a=lobe(vP-vec2(0.,.05),-.02,1.22,1.,t),b=lobe(vP-vec2(0.,.04),-1.45,.12,.8,q),e=min(a,b),px=fwidth(vP.x)+fwidth(vP.y),w=1.-smoothstep(1.-px*1.6,1.,e);if(a>b)t=q;
        // body with a head, and two feelers
        float body=1.-smoothstep(.75,1.1,length(vec2(vP.x/.05,(vP.y+.02)/.42)));body=max(body,1.-smoothstep(.8,1.2,length(vec2(vP.x,vP.y-.42)/.06)));
        float s=(vP.y-.45)/.5,feel=s>0.&&s<1.?1.-smoothstep(.012,.012+px,abs(vP.x-.03-.2*s*s)):0.;feel=max(feel,1.-smoothstep(.022,.022+px,length(vP-vec2(.23,.95))));
        float o=max(w,max(body,feel));if(o<.02)discard;vec3 c=mix(uA,uB,step(.5,vS)),rim=mix(vec3(.1,.06,.06),c*.3,uGlow);
        c=mix(c*.62,mix(c,vec3(1.),.22),smoothstep(.05,.7,e));                                                       // deeper near the body
        c=mix(c,rim,.45*smoothstep(.1,.02,abs(fract(t*4.)-.5))*smoothstep(.25,.6,e));                                 // veins
        c=mix(c,rim,smoothstep(.77,.84,e+.04*cos(t*25.)));                                                           // the edge, with small pale spots
        c=mix(c,vec3(1.,.97,.9),.9*(1.-smoothstep(.022,.04,abs(e-.91)))*smoothstep(.2,.1,abs(fract(t*5.)-.5))*step(.12,t)*step(t,.88));
        body=max(body,feel);
        gl_FragColor=vec4(mix(c,vec3(.08,.06,.05),body),o);
        #include <colorspace_fragment>
      }`}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o})();
  let bfReg=null,bfK=0;const far=[];for(let i=0;i<BF;i++){bfAt.setW(i,Math.random());bfAt.setXYZ(i,1e5,0,0)}
  function stepFlies(dt,weak){const u=bf.material.uniforms,want=LIFE[reg].fly;
    if(bfReg!==reg){bfK-=dt*1.5;if(bfK<=0||!bfReg){bfReg=reg;bfK=0;if(want){u.uA.value.set(want[0]);u.uB.value.set(want[1]);u.uGlow.value=want[3]}}}
    else bfK=want?Math.min(1,bfK+dt):0;
    const D=LIFE[bfReg].fly;bf.visible=!!D&&bfK>.01;if(!bf.visible)return;const n=weak?D[2]>>2:D[2];bf.geometry.instanceCount=n;
    // one that is left behind comes back over grass somewhere else, too far to see it arrive
    for(let i=0;i<n;i++)if(Math.hypot(bfAt.getX(i)-me.x,bfAt.getZ(i)-me.z)>17.6){const first=bfAt.getX(i)>9e4,a=rnd(0,6.283),r=first?rnd(3,16):rnd(14,17.5),x=me.x+Math.sin(a)*r,z=me.z+Math.cos(a)*r;if(roadDist(x,z)>2.2&&free(x,z,.8)){bfAt.setXYZ(i,x,heightAt(x,z)+rnd(.8,1.5),z);bfAt.needsUpdate=true}}
    u.uT.value=T;u.uMe.value.set(me.x,0,me.z);u.uK.value=bfK}

  const show=v=>{smoke.visible=v;flockMesh.visible=v;if(!v)bf.visible=false};
  return{birds,flocks,smoke,flockMesh,bf,
    // the labyrinths have none of it; the big map keeps the picture still
    off(){show(false)},
    step(dt,{house,weak}){T=(T+dt)%3600;const r=regionAt(me.x,me.z);if(r&&LIFE[r])reg=r;
      const u=smoke.material.uniforms;smoke.visible=true;if(homes.length!==known){smoke.geometry.dispose();smoke.geometry=stackGeo()}u.uT.value=T;u.uHaze.value.set(scene.fog.near,scene.fog.far);u.uIn.value.set(house?house.q.x:0,house?house.q.z:0,house?11:-1);
      if(!reg||calm){flockMesh.visible=bf.visible=false;return}
      flockMesh.visible=!house;if(house)bf.visible=false;else{stepBirds(dt,weak?1:FLOCKS);stepFlies(dt,weak)}}};
}
