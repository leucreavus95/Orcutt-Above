/* Wild animals in the Realm: a few of each land's own around the student. They stand about, look round, wander a little
   and run off when somebody comes close. They are only there to look at: nobody fights, feeds or catches them.
   Each kind is one model (models/realm/animal-<name>.glb, in metres, nose to +z) and one draw call; the legs move in the shader.
   To add one: a line in KIND, its model, and its land in LAND. */

/* gait: hop (the whole body jumps), waddle (rocks from foot to foot), crawl (flippers), legs (four legs in turn).
   v, run: metres a second, calm and running away. step: metres for one round of the legs, or one jump. high: how high it jumps. near: how close somebody may come.
   sink: how deep its feet stand in the ground. herd: they like to stay together. shore: looks for the beach.
   legs: where the front and the back legs are (parts of the length, from the middle), how high the hip is in metres, and how far from the hip a leg reaches (part of the length), and how far from the middle the legs begin (metres). sway: the body bends as it walks. */
const KIND={
  toad:{gait:'hop',v:.8,run:2.6,step:.75,high:.34,near:3.4},
  penguin:{gait:'waddle',v:.55,run:1.7,step:.42,near:3,herd:1,sink:.035},
  turtle:{gait:'crawl',v:.26,run:.6,step:.5,near:2.2,shore:1},
  hare:{gait:'hop',v:.9,run:4.2,step:.85,high:.26,near:5},
  lizard:{gait:'legs',v:.45,run:2.4,step:.42,near:3.6,legs:[.225,.02,.13,.085,.07],sway:.09},
  fennec:{gait:'legs',v:.75,run:3.6,step:.62,near:4.8,legs:[.26,-.16,.3,.11]},
};
const LAND={};   // which land has which animal. Empty until their steps are right: g and a hare, t turtle, d toad, s penguin, e lizard, l fennec
const LEAN={crawl:1,legs:1,hop:.8,waddle:.35};   // how far a body tips with the slope it stands on
const MANY=5,FEW=3,SIGHT=68;

// what each corner of the model belongs to: [how much it moves with a leg, when in the round (0 to 1), and the hip it turns about: height or depth, sideways]
const LEG={
  waddle:(x,y,z,B)=>{const foot=y<B.y*.085?1:0,wing=Math.max(0,(Math.abs(x)-B.x*.36)/(B.x*.14))*(y<B.y*.62?1:0);return[foot,x>0?.5:0,Math.min(1,wing),0]},
  crawl:(x,y,z,B)=>{const front=z>B.z*.02,w=Math.max(0,Math.min(1,(Math.abs(x)-B.x*(front?.24:.17))/(B.x*.16)))*(front||z<-B.z*.2?1:0);return[w,front?0:.5,front?B.z*.14:-B.z*.27,Math.sign(x)*B.x*.24]},
  legs:(x,y,z,B,[front,back,hip,reach,out=0])=>{const f=Math.abs(z-front*B.z)<Math.abs(z-back*B.z),at=(f?front:back)*B.z,off=Math.max(0,Math.abs(z-at)/(reach*B.z)-.75)*4,w=Math.max(0,Math.min(1,(hip-y)/(hip*.45)))*Math.max(0,1-off)*(Math.abs(x)<out?0:1);return[w,(x>0)===f?0:.5,hip,at]},
  hop:()=>[0,0,0,0],
};
const MOVE={
  waddle:`float r=6.2832*(aGo.x+aLeg.y);transformed.y+=aLeg.x*aGo.y*max(0.,sin(r))*.05;transformed.z+=aLeg.x*aGo.y*cos(r)*.055;
    transformed.x+=sign(position.x)*aLeg.z*(.02+.05*aGo.y*abs(sin(6.2832*aGo.x)))*smoothstep(.55,.1,position.y);`,
  crawl:`float r=6.2832*(aGo.x+aLeg.y),a=aLeg.x*aGo.y*sin(r)*.55*sign(aLeg.w);vec2 h=vec2(aLeg.w,aLeg.z),q=transformed.xz-h;
    transformed.xz=mix(transformed.xz,h+vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a)),step(.001,aLeg.x));transformed.y+=aLeg.x*aGo.y*max(0.,cos(r))*.07;`,
  legs:`float r=6.2832*(aGo.x+aLeg.y),a=aLeg.x*aGo.y*sin(r)*.6;vec2 q=transformed.yz-aLeg.zw;transformed.yz=mix(transformed.yz,aLeg.zw+vec2(q.x*cos(a)-q.y*sin(a),q.y*cos(a)+q.x*sin(a)),step(.001,aLeg.x));transformed.y+=aLeg.x*aGo.y*max(0.,cos(r))*.04;`,
  hop:``,
};

export function makeAnimals({THREE,scene,me,prop,partOf,ground,free,regionAt,shore}){
  const still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),rnd=(a,b)=>a+Math.random()*(b-a),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const herds={},all=[];for(let i=0;i<MANY;i++)all.push({k:null,wait:0,x:0,z:0,rot:0,size:0});
  let fresh=true;

  // the mesh of a kind, loaded the first time the student is in its land
  function herd(k){if(herds[k])return herds[k];const H=herds[k]={o:null,go:new THREE.InstancedBufferAttribute(new Float32Array(MANY*2),2)};
    prop('animal-'+k,parts=>{if(!parts)return;const g=partOf(parts),P=g.attributes.position,K=KIND[k],L=new Float32Array(P.count*4);g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3());
      for(let i=0;i<P.count;i++)L.set(LEG[K.gait](P.getX(i),P.getY(i),P.getZ(i),s,K.legs),i*4);g.setAttribute('aLeg',new THREE.BufferAttribute(L,4));g.setAttribute('aGo',H.go);
      const m=new THREE.MeshLambertMaterial({map:parts.map});m.customProgramCacheKey=()=>'animal-'+K.gait;
      m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 aLeg;attribute vec2 aGo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{'+MOVE[K.gait]+'}')};
      const o=new THREE.InstancedMesh(g,m,MANY);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.count=0;scene.add(o);H.o=o});
    return H}

  // free ground of the student's land for one more, out of sight or far off; right after arriving it may stand closer
  function place(k){const K=KIND[k];let best=null,low=1e9;const pal=K.herd&&all.find(a=>a.k===k);
    for(let i=0;i<14;i++){const a=rnd(0,6.283),d=fresh?rnd(13,40):rnd(40,60);let x=me.x+Math.sin(a)*d,z=me.z+Math.cos(a)*d;
      if(pal&&i<9){x=pal.x+rnd(-4,4);z=pal.z+rnd(-4,4);if(Math.hypot(x-me.x,z-me.z)<(fresh?9:36))continue}
      if(LAND[regionAt(x,z)]!==k||!free(x,z,.9)||all.some(o=>o.k&&Math.hypot(o.x-x,o.z-z)<1.3))continue;
      const c=K.shore?shore(x,z):0;if(c<low){low=c;best=[x,z];if(!K.shore)break}}
    return best}

  function think(a,K,dt){const d=Math.hypot(a.x-me.x,a.z-me.z),run=Math.hypot(me.vx||0,me.vz||0);
    if(d<K.near+(run>5?1.6:0)&&!(a.flee>.4)){a.flee=rnd(1.6,2.6);a.want=Math.atan2(a.x-me.x,a.z-me.z)+rnd(-.5,.5);a.go=9}
    a.flee=Math.max(0,(a.flee||0)-dt);
    if(a.go>0){a.go-=dt;if(!a.flee&&a.go>6)a.go=rnd(.3,.9)}
    else if((a.next-=dt)<0){const r=Math.random();a.next=rnd(1.5,5);
      if(r<.6){a.go=rnd(1.2,3.6);a.want=Math.hypot(a.x-a.hx,a.z-a.hz)>5?Math.atan2(a.hx-a.x,a.hz-a.z):a.rot+rnd(-1.3,1.3)}else a.want=a.rot+rnd(-1.2,1.2)}
    const on=a.go>0||a.jump>0,v=a.flee?K.run:K.v;a.rot+=turn(a.rot,a.want)*Math.min(1,dt*(a.flee?8:3));
    let s=0;
    if(K.gait==='hop'){   // a jump, a short rest, the next jump
      if(a.jump>0){a.jump-=dt;s=K.step*(a.flee?1.5:1)/a.long}
      else if(on&&(a.rest=(a.rest||0)-dt)<0){a.long=a.flee?.4:.48;a.jump=a.long;a.rest=a.flee?.06:rnd(.25,.8)}}
    else if(on)s=v;
    a.move+=((s>0?1:0)-a.move)*Math.min(1,dt*7);
    if(s){const x=a.x+Math.sin(a.rot)*s*dt,z=a.z+Math.cos(a.rot)*s*dt;
      if(free(x,z,.45)){a.x=x;a.z=z;a.round+=s*dt/K.step}
      else{a.want=a.rot+(a.side=a.side||(Math.random()<.5?-1:1))*rnd(1,1.8);a.bump=(a.bump||0)+1;if(a.bump>60&&!a.flee){a.go=0;a.bump=0;a.side=0}}}}

  const M=new THREE.Matrix4(),E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),n={};let T=0;
  return{all,herds,KIND,LAND,
    off(){for(const k in herds)if(herds[k].o)herds[k].o.count=0;for(const a of all)a.k=null;fresh=true},
    step(dt,{house,weak}){T+=dt;const reg=regionAt(me.x,me.z),k=LAND[reg],many=still?0:weak?FEW:MANY;
      if(k&&!still)herd(k);
      let left=0;
      all.forEach((a,i)=>{
        if(a.k&&(i>=many||Math.hypot(a.x-me.x,a.z-me.z)>SIGHT))a.k=null;
        if(!a.k){if(i>=many||!k||house||!herds[k].o||(a.wait-=dt)>0)return;a.wait=fresh?0:rnd(.5,2);const p=place(k);if(!p){left++;return}
          Object.assign(a,{k,x:p[0],z:p[1],hx:p[0],hz:p[1],rot:rnd(0,6.283),go:0,flee:0,jump:0,rest:0,next:rnd(0,3),move:0,round:Math.random(),size:fresh?1:0,lie:null,tip:null,big:rnd(.88,1.12),bump:0,side:0});a.want=a.rot}
        a.size=Math.min(1,a.size+dt*2);think(a,KIND[a.k],dt)});
      if(k&&herds[k]&&herds[k].o)fresh=false;
      for(const q in herds)n[q]=0;
      all.forEach((a,i)=>{if(!a.k)return;const K=KIND[a.k],H=herds[a.k],j=n[a.k]++;let y=-.02-(K.sink||0),roll=0,pitch=0,yaw=a.rot,tall=1+Math.sin(T*2.2+i*1.7)*.012,wide=1;   // breathing
        if(K.gait==='hop'&&a.jump>0){const t=1-a.jump/a.long,u=Math.sin(Math.PI*t);y+=u*K.high*(a.flee?1.2:1);pitch=-.35*Math.cos(Math.PI*t);tall=1+.12*u-(t<.12||t>.9?.1:0);wide=1/Math.sqrt(tall)}
        if(K.gait==='waddle')roll=Math.sin(a.round*6.2832)*.13*a.move;
        if(K.gait==='crawl')y+=Math.max(0,Math.sin(a.round*6.2832))*.02*a.move;
        if(K.sway)yaw+=Math.sin(a.round*6.2832)*K.sway*a.move;
        // it stands on the ground as it is drawn and tips with it, so nobody hovers on a slope; measured again only after a few steps
        if(!a.lie||Math.hypot(a.lie[0]-a.x,a.lie[1]-a.z)>.07){const r=.3,h=ground(a.x,a.z);a.lie=[a.x,a.z,h,(ground(a.x+r,a.z)-ground(a.x-r,a.z))/(2*r),(ground(a.x,a.z+r)-ground(a.x,a.z-r))/(2*r)];a.tip=a.tip||a.lie.slice(2)}
        {const c=Math.cos(a.rot),s=Math.sin(a.rot),k=LEAN[K.gait];for(let q=0;q<3;q++)a.tip[q]+=(a.lie[q+2]-a.tip[q])*.35;const[h,sx,sz]=a.tip,f=sx*s+sz*c,u=sx*c-sz*s;y+=h;pitch-=Math.atan(f)*k;roll+=Math.atan(u)*k;y-=Math.min(.08,Math.hypot(f,u)*(1-k)*.2)}
        E.set(pitch,yaw,roll);const s=a.big*a.size;M.compose(V.set(a.x,y,a.z),Q.setFromEuler(E),S.set(s*wide,s*tall,s*wide));a.y=y;H.o.setMatrixAt(j,M);H.go.setXY(j,a.round%1,a.move)});
      for(const q in herds){const H=herds[q];if(!H.o)continue;H.o.count=n[q];H.o.visible=n[q]>0;if(n[q]){H.o.instanceMatrix.needsUpdate=true;H.go.needsUpdate=true}}
    }}}
