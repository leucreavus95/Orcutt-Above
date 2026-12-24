/* A mood for each land of the Realm: its own sky, light and distance haze, and something in the air
   (petals, ash, sea spray, gold dust, mist, snow, loose pages). Everything eases over as the student walks
   from one land into the next. The labyrinths, the big map and the houses keep the plain light.

   sky: the sky and the haze far away, near and far: where the haze starts and where it hides everything
   up, down, fill: light from the sky, light back from the ground, and how strong. sun, beam: the sun's color and strength
   air: layers of things in the air. Keep it to a hint: more is clutter, and it slows a Chromebook. n how many, size in metres, v how they drift (x, up, z), sway sideways,
     look 0 soft dot, 1 leaf or petal, 2 a page, 3 a cloud of mist; a and b the two colors they are mixed from,
     alpha how solid, glow 1 for things that shine, low: only up to this height above the ground */
const PLAIN={sky:'#9fd0ee',near:70,far:190,up:'#dff1ff',down:'#4a5a3a',fill:1.05,sun:'#fff4dc',beam:1.6,air:[]};
export const MOOD={
  g:{...PLAIN,sky:'#a6d8f0',sun:'#fff0c8',beam:1.7,air:[{n:20,size:.24,v:[.7,-.5,.35],sway:.7,look:1,a:'#ffd3e2',b:'#fff6ea',alpha:.95}]},
  e:{...PLAIN,sky:'#b0705a',near:42,far:150,up:'#ffe0cc',down:'#6e4434',fill:1.25,sun:'#ffcfa2',beam:1.9,air:[{n:50,size:.17,v:[.6,-.75,.2],sway:.5,look:0,a:'#4a413e',b:'#a89a92',alpha:.85},{n:20,size:.15,v:[.4,1.1,.2],sway:.8,look:0,a:'#ff7a22',b:'#ffd06a',alpha:1,glow:1}]},
  t:{...PLAIN,sky:'#86d6ee',near:80,far:210,up:'#e0fbff',down:'#4a7a6a',fill:1.1,sun:'#fff8dc',beam:1.85,air:[{n:26,size:.1,v:[2.4,.12,.8],sway:.5,look:0,a:'#ffffff',b:'#bff2ff',alpha:.9,glow:1}]},
  l:{...PLAIN,sky:'#f2dca6',near:55,far:180,up:'#fff0cc',down:'#8a7444',fill:.95,sun:'#ffdc92',beam:1.6,air:[{n:30,size:.13,v:[.12,.3,.08],sway:.6,look:0,a:'#ffe08a',b:'#fffbe2',alpha:.95,glow:1}]},
  d:{...PLAIN,sky:'#625c80',near:24,far:115,up:'#bdb6ec',down:'#4a4168',fill:1.7,sun:'#d2ccff',beam:1.6,air:[{n:7,size:7.5,v:[.35,0,.15],sway:.6,look:3,a:'#a9a2cc',b:'#c9c4e4',alpha:.2,low:1.6},{n:24,size:.15,v:[.1,.22,.1],sway:.8,look:0,a:'#8affd2',b:'#c79aff',alpha:.95,glow:1}]},
  s:{...PLAIN,sky:'#cfdeea',near:38,far:140,up:'#e6f1ff',down:'#9cacc0',fill:1.1,sun:'#f4f6ff',beam:1.45,air:[{n:95,size:.17,v:[.9,-1.7,.4],sway:.6,look:0,a:'#ffffff',b:'#eef6ff',alpha:1}]},
  a:{...PLAIN,sky:'#cba882',near:48,far:165,up:'#ffe6c4',down:'#6a5038',fill:.95,sun:'#ffd296',beam:1.55,air:[{n:12,size:.42,v:[.7,-.3,.3],sway:1,look:2,a:'#fff6dc',b:'#eadab2',alpha:1}]},
};
const W=34,H=15;   // the box of air around the student that is filled, in metres

export function makeMood({THREE,scene,camera,hemi,sun,me,heightAt,regionAt,range=()=>1,least=()=>80}){
  // how far one can see: range() is the part of a land's own distances that this computer draws, but the haze never closes in further than least() metres
  const reach=L=>Math.min(1,Math.max(range(),least()/L.far));
  const C=c=>new THREE.Color(c),read=m=>({sky:C(m.sky),up:C(m.up),down:C(m.down),sun:C(m.sun),near:m.near,far:m.far,fill:m.fill,beam:m.beam});
  const LOOK={};for(const r in MOOD)LOOK[r]=read(MOOD[r]);const plain=read(PLAIN);
  const now=read(PLAIN);let reg=null,airReg=null,k=0,px=0,pz=0,floor=0,first=true,still=false;
  const calm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);   // no weather for who asked for less movement

  /* ---------- what is in the air: one draw call a layer, moved in the shader ---------- */
  const quad=new THREE.PlaneGeometry(1,1),layers={};
  function layer(d){const g=new THREE.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
    const s=new Float32Array(d.n*4);for(let i=0;i<s.length;i++)s[i]=Math.random();g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=d.n;
    const box=new THREE.Vector3(W,d.low||H,W),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:d.glow?THREE.AdditiveBlending:THREE.NormalBlending,defines:{LOOK:d.look},
      uniforms:{uAt:{value:new THREE.Vector3()},uGo:{value:new THREE.Vector3()},uBox:{value:box},uT:{value:0},uK:{value:0},uSize:{value:d.size},uSway:{value:d.sway},uA:{value:C(d.a)},uB:{value:C(d.b)}},
      vertexShader:`attribute vec4 aS;uniform vec3 uAt,uGo,uBox;uniform float uT,uSize,uSway;varying vec2 vP;varying float vS,vA,vY;
      void main(){vec3 lo=uAt-vec3(uBox.x*.5,0.,uBox.z*.5);
        vec3 q=aS.xyz*uBox+uGo*(.7+.6*aS.w);q.xz+=uSway*sin(uT*(.5+aS.w)+aS.zx*40.);
        q=mod(q-lo,uBox)+lo;
        // fades out at the edges of the box, and right in front of the camera
        vec3 e=abs((q-lo)/uBox-.5)*2.;vA=(1.-smoothstep(.75,1.,max(e.x,e.z)))*(1.-smoothstep(.8,1.,e.y));
        vec4 v=viewMatrix*vec4(q,1.);vA*=smoothstep(${d.look===3?'4.,12.':'1.5,4.'},-v.z);
        vP=uv*2.-1.;vS=aS.w;vec2 c=position.xy;float a=0.,w=1.;
        #if LOOK==1||LOOK==2
        a=uT*(.6+aS.w)+aS.x*6.3;w=.25+.75*abs(cos(uT*(1.1+aS.y)+aS.z*6.3));
        #endif
        c.y*=w;c=mat2(cos(a),sin(a),-sin(a),cos(a))*c;c*=uSize*(.6+.8*aS.y);v.xy+=c;vY=q.y+c.y-uAt.y;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform vec3 uA,uB;uniform float uK;varying vec2 vP;varying float vS,vA,vY;
      void main(){float a;vec3 c=mix(uA,uB,vS);
        #if LOOK==1
        a=1.-smoothstep(.8,1.,length(vec2(vP.x,vP.y*(1.7+.7*vP.x))));c*=.9+.1*vP.x;
        #elif LOOK==2
        a=step(max(abs(vP.x)*1.35,abs(vP.y)),.98);c*=1.-.3*step(.55,fract(vP.y*3.5+.2))*step(abs(vP.x),.55);
        #elif LOOK==3
        a=1.-smoothstep(0.,1.,length(vP));a*=a*smoothstep(.3,2.2,vY);   // no hard line where the mist meets the ground
        #else
        a=1.-smoothstep(.35,1.,length(vP));
        #endif
        a*=vA*uK;if(a<.004)discard;gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;o.userData.d=d;scene.add(o);return o}
  const airOf=r=>layers[r]||(layers[r]=(MOOD[r]?MOOD[r].air:[]).map(layer));
  function show(r,on){for(const o of airOf(r))o.visible=on}

  const mixC=['sky','up','down','sun'],mixN=['near','far','fill','beam'];
  const lights=m=>{hemi.color.copy(m.up);hemi.groundColor.copy(m.down);hemi.intensity=m.fill;sun.color.copy(m.sun);sun.intensity=m.beam};
  return{
    get reg(){return reg},get k(){return k},
    // the haze distances belong to the big map while it is open; this puts them back
    haze(){scene.fog.near=now.near;scene.fog.far=now.far},
    // plain light and clear air, for the map's picture of the world and for the labyrinths
    plain(){if(still)return;still=true;lights(plain);if(airReg)show(airReg,false)},
    step(dt,{indoors,weak}){
      const r=regionAt(me.x,me.z);if(r&&MOOD[r])reg=r;if(!reg)return;
      const jump=first||Math.hypot(me.x-px,me.z-pz)>25;px=me.x;pz=me.z;first=false;
      const L=LOOK[reg],e=jump?1:1-Math.exp(-dt*.9);
      for(const q of mixC)now[q].lerp(L[q],e);for(const q of mixN)now[q]+=(L[q]*(q==='far'?reach(L):q==='near'?Math.max(.45,reach(L)):1)-now[q])*e;
      scene.background.copy(now.sky);scene.fog.color.copy(now.sky);this.haze();
      lights(now);
      if(indoors){hemi.color.lerp(plain.up,.7);hemi.groundColor.lerp(plain.down,.7);sun.color.lerp(plain.sun,.7);hemi.intensity=Math.max(now.fill,1.05);sun.intensity=Math.max(now.beam,1.4)}
      // the old weather clears before the new one starts
      if(jump&&airReg!==reg){if(airReg)show(airReg,false);airReg=reg;k=indoors?0:1}
      const want=airReg===reg&&!indoors&&!calm?1:0;k+=Math.max(-dt*1.2,Math.min(dt*.7,want-k));if(calm)k=0;
      if(k<=0&&airReg!==reg){show(airReg,false);airReg=reg}
      const y=heightAt(me.x,me.z);floor=jump||still?y:floor+(y-floor)*Math.min(1,dt*2);still=false;
      for(const o of airOf(airReg)){const u=o.material.uniforms,d=o.userData.d;o.visible=k>.01;
        // the drift is added up here, so nothing jumps when the clock is long or the frame rate changes
        u.uGo.value.x+=d.v[0]*dt;u.uGo.value.y+=d.v[1]*dt;u.uGo.value.z+=d.v[2]*dt;u.uT.value+=dt;
        const s=Math.sin(camYaw()),c=Math.cos(camYaw());
        u.uAt.value.set(me.x-s*5,floor-(d.low?.3:1),me.z-c*5);u.uK.value=k*d.alpha;
        // a slow device gets thinner weather and no mist
        o.geometry.instanceCount=weak?d.look===3?0:Math.ceil(d.n*.25):d.n}
    }};
  function camYaw(){return Math.atan2(camera.position.x-me.x,camera.position.z-me.z)}
}
