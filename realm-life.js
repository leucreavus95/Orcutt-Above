/* Life in the Realm: smoke from the chimneys, windows with a light behind them, small birds that fly up when the
   student comes close, and butterflies over the grass. It only reads the houses (realm-village.js), so a new house
   works without a word here: it gets lit windows by itself, and smoke once its chimney is in CHIMNEY. */

import {WIN} from './realm-village.js?v=202612250244';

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
// windows up in a gable, which no room behind them has, so they are not in WIN
const GABLE={'bld-s-shop':['.05,5.25,1.6,1.5','1.43,5.1,1.1,1.1','.05,5.3,1.6,1.5','-1.45,5.1,1.1,1.1'],'bld-s-bakery':['0,4.95,1.7,1.6','','0,4.95,1.8,1.6','']};
const inWindow=k=>!PATCHY.includes(k)?'':WIN[k].split('|').map((s,i)=>{const u=['vHP.x','-vHP.z','-vHP.x','vHP.z'][i],on=`(abs(n.x)>abs(n.z)?${['0','step(0.,vHP.x)','0','step(vHP.x,0.)'][i]}:${['step(0.,vHP.z)','0','step(vHP.z,0.)','0'][i]})`.replace(/([?:])0(?=[:)])/g,'$10.');
  return(s+' '+(GABLE[k]?GABLE[k][i]:'')).split(' ').filter(Boolean).map(q=>{const[x,y,w,h]=q.split(',').map(parseFloat),f=v=>v.toFixed(3);return`g=max(g,${on}*smoothstep(.08,-.08,max(abs(${u}-(${f(x)}))-${f(w/2)},abs(vHP.y-${f(y)})-${f(h/2)})));`}).join('')}).join('');
const land=k=>k.replace(/^bld-/,'').replace(/^house-/,'')[0];

// lights the windows of a house. Goes inside the house paint, which already hands over vHP (the spot on the model)
export function lightWindows(k){const lit=inWindow(k),v=(LIT[land(k)]||.4).toFixed(2),top=(EAVES[k]||99).toFixed(3),[r0,r1,b0,b1]=PALE.includes(k)?['.42','.62','.88','.66']:SANDY[k]?['.72','.88','.3','.18']:['.42','.62','.62','.38'];
  return`#include <emissivemap_fragment>
    #ifdef USE_MAP
    {vec3 c=sampledDiffuseColor.rgb,n=normalize(cross(dFdx(vHP),dFdy(vHP)));
     float w=smoothstep(${r0},${r1},c.r)*smoothstep(.2,.34,c.g)*smoothstep(${b0},${b1},c.b/max(c.r,.01))*smoothstep(.62,.4,abs(n.y))*step(vHP.y,${top});
     ${lit?`float g=0.;${lit}w*=g;`:''}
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

export function makeLife({THREE,scene,camera,me,homes,heightAt,free,regionAt,roadDist,village}){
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
  // one bird, 1 long, beak at +z, feet at 0. The wings lie folded; aW is where each wing point goes when it opens
  function birdGeo(){const P=[],W=[],K=[],I=[],ring=9;
    const body=[[-.5,.3,.012,.008],[-.42,.29,.05,.014],[-.25,.265,.062,.03],[-.12,.245,.105,.085],[.03,.235,.135,.125],[.16,.27,.115,.115],[.25,.335,.088,.088],[.33,.365,.086,.084],[.395,.36,.058,.056],[.42,.352,.026,.022],[.5,.342,.003,.003]];
    const add=(x,y,z,w,k)=>{P.push(x,y,z);W.push(...w||[x,y,z,0]);K.push(k);return P.length/3-1};
    // k: 0 back, 1 belly, 2 beak, 3 dark
    body.forEach(([z,y,rx,ry],i)=>{for(let j=0;j<ring;j++){const a=j/ring*Math.PI*2,sy=Math.sin(a);add(Math.cos(a)*rx,y+sy*ry,z,null,i>8?2:i<3?0:sy<-.2?1:i>4&&i<8&&sy<.35&&Math.abs(Math.cos(a))<.9?1:0)}
      if(i)for(let j=0;j<ring;j++){const a=(i-1)*ring+j,b=(i-1)*ring+(j+1)%ring,c=a+ring,d=b+ring;I.push(a,c,b,b,c,d)}});
    for(const s of[-1,1]){
      const e=add(s*.09,.385,.345,null,3);add(s*.074,.41,.345,null,3);add(s*.074,.375,.375,null,3);add(s*.074,.375,.315,null,3);   // eye
      I.push(...s>0?[e,e+1,e+2,e,e+3,e+1,e,e+2,e+3]:[e,e+2,e+1,e,e+1,e+3,e,e+3,e+2]);
      for(const z of[.02]){const l=add(s*.045,.13,z-.012,null,2);add(s*.045,.13,z+.012,null,2);add(s*.05,0,z+.05,null,2);add(s*.05,0,z,null,2);I.push(l,l+1,l+2,l,l+2,l+3)}   // leg
      // wing: from the shoulder to the tip, front and back edge
      const w0=P.length/3,span=[[0,.13,-.13],[.2,.15,-.14],[.4,.12,-.16],[.58,.03,-.16],[.7,-.12,-.17]];
      span.forEach(([x,f,b],i)=>{const u=i/4;
        add(s*(.112+.034*Math.sin(u*2.6)),.315-.02*u,.13-.36*u,[s*(.05+x),.3,f+.03,x],0);
        add(s*(.135-.03*u),.2+.075*u,.1-.42*u,[s*(.05+x),.29,b+.03,x],i>2?3:0)});
      for(let i=0;i<4;i++){const a=w0+i*2;I.push(...s>0?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2])}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,4));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));g.setIndex(I);g.computeVertexNormals();return g}
  const paint={uBack:{value:C('#888')},uBelly:{value:C('#fff')},uBeak:{value:C('#fa0')}},N=FLOCKS*EACH,wing=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);
  const flockMesh=(()=>{const g=birdGeo();g.setAttribute('aFly',wing);const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,paint);
      sh.vertexShader='attribute vec4 aW;attribute float aK;attribute vec2 aFly;varying float vK;\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vK=aK;
        if(aW.w>0.||distance(aW.xyz,position)>.001){float f=sin(aFly.y)*.95+.15,x=aW.w;vec3 o=vec3(sign(aW.x)*(.05+x*cos(f*.9)),aW.y+x*sin(f)*.9,aW.z);transformed=mix(position,o,aFly.x);}
        if(aK>1.5&&position.y<.14)transformed=mix(position,vec3(position.x,.16,position.z-.12),aFly.x);`);
      sh.fragmentShader='uniform vec3 uBack,uBelly,uBeak;varying float vK;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vK<1.?mix(uBack,uBelly,smoothstep(.35,.65,vK)):vK<2.?mix(uBelly,uBeak,smoothstep(1.35,1.65,vK)):mix(uBeak,vec3(.02,.02,.03),smoothstep(2.35,2.65,vK));')};
    const o=new THREE.InstancedMesh(g,m,N);o.frustumCulled=false;o.castShadow=true;scene.add(o);return o})();
  const birds=[],flocks=[];for(let f=0;f<FLOCKS;f++){const F={on:false,x:0,z:0,wait:rnd(0,1.5),air:0,birds:[]};flocks.push(F);for(let i=0;i<EACH;i++){const b={x:0,y:-50,z:0,rot:rnd(0,6),pitch:0,fly:0,flap:rnd(0,6),next:rnd(0,2),hop:null,go:null,size:rnd(.88,1.12)};F.birds.push(b);birds.push(b)}}
  // a free piece of ground for a flock, a to b metres from the student: near houses if there are any
  function spot(a,b,dir){let best=null,s0=-1e9;for(let i=0;i<26;i++){const u=dir==null?rnd(0,6.283):dir+rnd(-1,1),d=rnd(a,b),x=me.x+Math.sin(u)*d,z=me.z+Math.cos(u)*d;
      if(!free(x,z,1.3)||flocks.some(F=>F.on&&Math.hypot(F.x-x,F.z-z)<11))continue;const s=village(x,z)*2-d*.02+Math.random();if(s>s0){s0=s;best=[x,z]}}
    return best}
  const roofs=(x,z)=>{let h=0;for(const{q,h:g}of homes)if(Math.abs(q.x-x)<16&&Math.abs(q.z-z)<16&&Math.hypot(q.x-x,q.z-z)<7)h=Math.max(h,g.position.y+(CHIMNEY[q.k]?CHIMNEY[q.k][1]*q.s:8)+1.5);return h};
  // sends a bird on its way: up, over in a curve, and down on (x, z)
  function send(b,x,z,wait,from){const p=from||[b.x,b.y,b.z],q=[x,heightAt(x,z),z],d=Math.hypot(q[0]-p[0],q[2]-p[2]),dx=(q[0]-p[0])/(d||1),dz=(q[2]-p[2])/(d||1),side=rnd(-.35,.35)*d;
    const lift=(k)=>Math.max(p[1],q[1])+rnd(5,8),A=[p[0]+dx*d*.22-dz*side,from?p[1]:lift(),p[2]+dz*d*.22+dx*side],B=[p[0]+dx*d*.72-dz*side,lift(),p[2]+dz*d*.72+dx*side];
    for(let i=1;i<8;i++){const t=i/8,m=t<.5?A:B,w=mix(p,A,B,q,t),h=roofs(w[0],w[2]);if(w[1]<h)m[1]+=(h-w[1])*1.9}
    b.go={p,A,B,q,t:0,wait,long:Math.max(1.6,d/7.5+1)};b.hop=null}
  function mix(a,b,c,d,t){const u=1-t,i=u*u*u,j=3*u*u*t,k=3*u*t*t,l=t*t*t;return[0,1,2].map(n=>a[n]*i+b[n]*j+c[n]*k+d[n]*l)}
  function land1(F,at,from){F.x=at[0];F.z=at[1];F.on=true;F.air=1;F.birds.forEach((b,i)=>{let x=at[0],z=at[1];for(let n=0;n<8;n++){const u=rnd(0,6.283),r=rnd(.5,2.6),a=at[0]+Math.sin(u)*r,c=at[1]+Math.cos(u)*r;if(free(a,c,.25)&&!F.birds.some((o,j)=>j<i&&o.go&&Math.hypot(o.go.q[0]-a,o.go.q[2]-c)<.55)){x=a;z=c;break}}
      send(b,x,z,rnd(0,from?.8:.35),from&&[from[0]+rnd(-3,3),from[1]+rnd(-1.5,1.5),from[2]+rnd(-3,3)])})}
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
          g.t=Math.min(1,g.t+dt/g.long);const t=g.t<1?g.t*(1.25-.25*g.t):1,a=mix(g.p,g.A,g.B,g.q,t),c=mix(g.p,g.A,g.B,g.q,Math.min(1,t+.03));
          if(Math.hypot(c[0]-a[0],c[2]-a[2])>.02){const w=Math.atan2(c[0]-a[0],c[2]-a[2]);b.rot+=Math.atan2(Math.sin(w-b.rot),Math.cos(w-b.rot))*Math.min(1,dt*9)}
          [b.x,b.y,b.z]=a;b.y=Math.max(b.y,heightAt(b.x,b.z));   // never through a bump in the ground
          const up=c[1]-a[1];b.pitch=t>.93?.35:Math.max(-.6,Math.min(.6,-up*.5));   // leans back to land
          b.fly=t>.96?Math.max(0,(1-t)/.04):Math.min(1,b.fly+dt*7);b.flap+=dt*(up<-.05&&t<.8?5:t>.85?26:21);if(up<-.05&&t<.8)b.flap=Math.abs(Math.sin(b.flap))<.25?b.flap-dt*3:b.flap;
          if(g.t>=1){b.go=null;b.fly=0;b.pitch=0;b.y=heightAt(b.x,b.z);b.next=rnd(.3,2)}continue}
        b.fly=Math.max(0,b.fly-dt*6);
        if(b.hop){const h=b.hop;h.t+=dt;const t=h.t/h.d;
          if(h.k==='hop'){const s=Math.min(1,t);b.x=h.x+h.dx*s;b.z=h.z+h.dz*s;b.y=heightAt(b.x,b.z)+Math.sin(s*Math.PI)*.09}
          else if(h.k==='peck')b.pitch=t<1?Math.pow(Math.abs(Math.sin(t*Math.PI*2)),.7)*.95:0;
          else b.rot=h.r+(h.w)*Math.min(1,t*3);
          if(t>=1){b.hop=null;b.pitch=0;b.next=h.again?.05:rnd(.3,2.4)}}
        else if((b.next-=dt)<0){const r=Math.random();
          if(r<.42)b.hop={k:'peck',t:0,d:rnd(.45,.7)};
          else if(r<.62)b.hop={k:'turn',t:0,d:.4,r:b.rot,w:rnd(-1.2,1.2)};
          else{const home=Math.hypot(b.x-F.x,b.z-F.z)>2.4?Math.atan2(F.x-b.x,F.z-b.z):b.rot+rnd(-.5,.5),dx=Math.sin(home)*.24,dz=Math.cos(home)*.24;
            if(free(b.x+dx,b.z+dz,.2)&&!F.birds.some(o=>o!==b&&Math.hypot(o.x-b.x-dx,o.z-b.z-dz)<.4)){b.rot=home;b.hop={k:'hop',t:0,d:.2,x:b.x,z:b.z,dx,dz,again:Math.random()<.6}}else b.hop={k:'turn',t:0,d:.4,r:b.rot,w:rnd(1,2)}}}}});
    paint.uBack.value.set(L[0]);paint.uBelly.value.set(L[1]);paint.uBeak.value.set(L[2]);
    birds.forEach((b,i)=>{E.set(b.pitch,b.rot,0);Q.setFromEuler(E);S.setScalar(b.y<-40?0:L[3]*b.size);M.compose(V.set(b.x,b.y,b.z),Q,S);flockMesh.setMatrixAt(i,M);wing.setXY(i,b.fly,b.flap)});
    flockMesh.instanceMatrix.needsUpdate=true;wing.needsUpdate=true}

  /* ---------- butterflies ---------- */
  const bfAt=new THREE.InstancedBufferAttribute(new Float32Array(BF*4),4),bf=(()=>{const g=new THREE.InstancedBufferGeometry();
    // two wings, joined along the body (z)
    g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.5,-1,0,-.5,-1,0,.5,0,0,.5, 0,0,-.5,1,0,-.5,1,0,.5,0,0,.5],3));g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6]);g.setAttribute('aAt',bfAt);g.instanceCount=BF;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uMe:{value:new THREE.Vector3()},uK:{value:0},uA:{value:C('#fff')},uB:{value:C('#fff')},uGlow:{value:0}},
      vertexShader:`attribute vec4 aAt;uniform float uT,uK;uniform vec3 uMe;varying vec2 vP;varying float vS;
      vec3 way(float t){float s=aAt.w*50.;return vec3(sin(t*.55+s)*1.6+sin(t*1.7+s*2.)*.45,sin(t*1.3+s*3.)*.3+sin(t*3.9+s)*.1,cos(t*.47+s*1.3)*1.6+cos(t*1.9+s)*.45);}
      void main(){vS=aAt.w;vec3 p=aAt.xyz+way(uT),d=way(uT+.12)-way(uT);float r=atan(d.x,d.z),f=sin(uT*(15.+5.*vS)+vS*90.)*.95+.3;
        float k=uK*(1.-smoothstep(13.,17.,distance(aAt.xz,uMe.xz)))*(.17+.07*fract(vS*17.));
        vec3 q=vec3(position.x*cos(f),abs(position.x)*sin(f),position.z*1.25)*k;q=vec3(q.x*cos(r)+q.z*sin(r),q.y,q.z*cos(r)-q.x*sin(r));
        vP=vec2(abs(position.x),position.z*2.);gl_Position=k<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p+q,1.);}`,
      fragmentShader:`uniform vec3 uA,uB;uniform float uGlow;varying vec2 vP;varying float vS;
      void main(){float a=length((vP-vec2(.52,.36))/vec2(.5,.56)),b=length((vP-vec2(.4,-.5))/vec2(.4,.44)),e=min(a,b),w=1.-smoothstep(.93,1.,e),body=1.-smoothstep(.05,.09,vP.x);body*=1.-smoothstep(.6,.7,abs(vP.y));
        float o=max(w,body);if(o<.02)discard;vec3 c=mix(uA,uB,step(.5,vS));c=mix(c,c*.35+uGlow*c*.5,smoothstep(.66,.8,e));c=mix(c,vec3(1.),.6*(1.-smoothstep(.12,.2,length(vP-vec2(.62,.45)))));
        gl_FragColor=vec4(mix(c,vec3(.08,.06,.05),body*(1.-uGlow)),o);
        #include <colorspace_fragment>
      }`}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o})();
  let bfReg=null,bfK=0;const far=[];for(let i=0;i<BF;i++){bfAt.setW(i,Math.random());bfAt.setXYZ(i,1e5,0,0)}
  function stepFlies(dt,weak){const u=bf.material.uniforms,want=LIFE[reg].fly;
    if(bfReg!==reg){bfK-=dt*1.5;if(bfK<=0||!bfReg){bfReg=reg;bfK=0;if(want){u.uA.value.set(want[0]);u.uB.value.set(want[1]);u.uGlow.value=want[3];bf.material.blending=want[3]?THREE.AdditiveBlending:THREE.NormalBlending}}}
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
