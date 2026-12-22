/* ================================================================
   REALM CAMPS: monster camps, story characters and the marker for
   the next step, drawn inside the 3D world (realm3d.html).
   The rules (which packs are left, what a win pays) live in
   realm-story.js; this file shows them and reports what the
   student does: walks up behind a pack, is seen by the lookout,
   opens the cage, talks to someone.
   ================================================================ */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- where the camps stand ----------
   A camp sits beside its place on the map, with the gate toward it, so the roads stay free. */
const segD=(x,z,r)=>{const dx=r.bx-r.ax,dz=r.bz-r.az,t=Math.max(0,Math.min(1,((x-r.ax)*dx+(z-r.az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-r.ax-dx*t,z-r.az-dz*t)};
export function placeCamps({D,W2,M2,sampleLand,ROADS,PADS}){
  const out=[],C=D.story?D.story.camps:{};
  for(const n of D.nodes){const c=C[n.id];if(!c)continue;const[nx,nz]=W2(n.x,n.y);let best=null,bs=-1e9;
    for(let d=c.r+5.2;d<c.r+20;d+=1.6)for(let i=0;i<72;i++){const a=i/72*Math.PI*2,x=nx+Math.sin(a)*d,z=nz+Math.cos(a)*d;let land=1;
      for(let k=0;k<12;k++){const b=k/12*Math.PI*2;land=Math.min(land,sampleLand(...M2(x+Math.sin(b)*(c.r+1),z+Math.cos(b)*(c.r+1))))}
      const road=Math.min(...ROADS.map(r=>segD(x,z,r)-c.r-1.8)),pad=Math.min(...PADS.filter(P=>P.n.id!==n.id).map(P=>Math.hypot(P.x-x,P.z-z)-c.r-(P.n.t==='town'?14:6)));
      const near=Math.min(9,...out.map(q=>Math.hypot(q.x-x,q.z-z)-q.r-c.r-3)),s=Math.min(road,1.4)*(road<0?1.2:.3)+Math.min(0,pad)*.5+Math.min(0,near)+(land<.62?-40+land*20:0)-(d-c.r-5.2)*.12;if(s>bs){bs=s;best={id:n.id,x,z,r:c.r,rot:a+Math.PI,nx,nz,way:d-c.r}}}
    out.push(best)}
  return out}

export function makeCamps(A,spots){
  const{THREE,scene,mat,me,say,B}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=true;q.receiveShadow=true;return q};
  const wood=mat('#7a5634',{flatShading:true}),dark=mat('#4a3424',{flatShading:true}),cloth=mat('#a8553a',{flatShading:true,side:THREE.DoubleSide}),cloth2=mat('#8a6a4a',{flatShading:true,side:THREE.DoubleSide});
  [wood,dark,cloth,cloth2].forEach(A.seeThrough);
  const flame=()=>{const f=new THREE.Group();f.add(new THREE.Mesh(new THREE.ConeGeometry(.42,1.1,7),new THREE.MeshBasicMaterial({color:'#ff8a2a'})),new THREE.Mesh(new THREE.ConeGeometry(.22,.7,6),new THREE.MeshBasicMaterial({color:'#ffe07a'})));f.children[0].position.y=.55;f.children[1].position.y=.42;f.children[1].scale.setScalar(1.15);return f};
  const bang=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='900 58px system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle='#3a0a0a';x.strokeText('!',32,34);x.fillStyle='#ffd23a';x.fillText('!',32,34);return new THREE.CanvasTexture(c)})();
  const sign=(t,s,c,w)=>{const L=A.labelTex(t,s,c),q=new THREE.Sprite(new THREE.SpriteMaterial({map:L.t,transparent:true,depthTest:false}));q.scale.set(w,w/L.a,1);q.renderOrder=5;return q};

  /* ---------- one pack of monsters ----------
     It looks one way, shown by the light patch on the ground. Step into it, or run close by, and it comes for you.
     Touch the pack from anywhere else and your team moves first. */
  const VIEW=7,HALF=.95;
  function makePack(o){// o: m (monsters), x, z, yaw, reg, cap, boss, sleep, path
    const P={...o,hx:o.x,hz:o.z,yaw0:o.yaw,st:'idle',t:Math.random()*6,cd:0,g:new THREE.Group(),ms:[]};scene.add(P.g);
    const n=o.m.length;o.m.forEach((m,i)=>{const big=(o.boss&&!i)?4:(o.cap&&!i)?2.6:1.6,first=(o.cap||o.boss)&&!i,a=first?0:(i/n)*Math.PI*2+.6,rr=first?0:(o.cap||o.boss)?2.3:n>3?1.6:1.25;
      const g=A.cutout('m-'+m.id+m.el+(o.boss&&!i?'b':o.cap&&!i?'e':''),m.svg,big);A.enemyModel(g,m,big,o.reg);scene.add(g);P.ms.push({g,ox:Math.sin(a)*rr,oz:Math.cos(a)*rr,x:o.x+Math.sin(a)*rr,z:o.z+Math.cos(a)*rr,ph:Math.random()*6,big})});
    if(!o.sleep){const s=new THREE.CircleGeometry(VIEW,20,Math.PI/2-HALF,HALF*2);s.rotateX(-Math.PI/2);s.rotateY(Math.PI);P.cone=new THREE.Mesh(s,new THREE.MeshBasicMaterial({color:'#ffe27a',transparent:true,opacity:.2,depthWrite:false}));P.cone.position.y=.09;P.g.add(P.cone)}
    P.bang=new THREE.Sprite(new THREE.SpriteMaterial({map:bang,transparent:true,depthTest:false}));P.bang.scale.set(1.3,1.3,1);P.bang.position.y=o.boss?5:3;P.bang.visible=false;P.g.add(P.bang);
    P.show=v=>{P.g.visible=v;P.ms.forEach(q=>q.g.visible=v)};
    P.home=()=>{P.st='idle';P.x=P.hx;P.z=P.hz;P.yaw=P.yaw0;P.ms.forEach(q=>{q.x=P.x+q.ox;q.z=P.z+q.oz})};
    P.alert=()=>{if(P.st==='idle'){P.st='alert';P.w=.55}};
    P.free=()=>{scene.remove(P.g);P.ms.forEach(q=>scene.remove(q.g))};
    // returns 'sneak' or 'face' when the student reaches the pack
    P.step=(dt,now,speed,leash)=>{P.t+=dt;P.cd=Math.max(0,P.cd-dt);const dx=me.x-P.x,dz=me.z-P.z,d=Math.hypot(dx,dz);let hit=null;
      if(d>75&&P.st==='idle')return null;
      if(P.st==='idle'){
        if(P.path){const k=(Math.sin(P.t*.42)+1)/2,q=P.path,ox=P.x,oz=P.z;P.x=q[0][0]+(q[1][0]-q[0][0])*k;P.z=q[0][1]+(q[1][1]-q[0][1])*k;if(Math.hypot(P.x-ox,P.z-oz)>1e-4)P.yaw+=wrap(Math.atan2(P.x-ox,P.z-oz)-P.yaw)*Math.min(1,dt*4)}
        else P.yaw=P.yaw0+(P.still?0:Math.sin(P.t*.55)*.55);
        const inView=!P.sleep&&d<VIEW&&Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))<HALF,near=Math.min(...P.ms.map(q=>Math.hypot(q.x-me.x,q.z-me.z)-q.big*.2));
        if(!P.cd){if(near<1.15)hit='sneak';else if(inView||(speed>8&&d<(P.sleep?6.5:5.2)))P.alert()}}
      else if(P.st==='alert'){P.w-=dt;if(P.w<=0)P.st='chase'}
      else{const v=5.6*dt;if(d>.4){P.x+=dx/d*v;P.z+=dz/d*v;P.yaw=Math.atan2(dx,dz)}if(d<1.5)hit='face';if(leash&&!leash(me.x,me.z)){P.home();P.cd=1.5}}
      P.bang.visible=P.st!=='idle';P.g.position.set(P.x,A.heightAt(P.x,P.z),P.z);if(P.cone){P.cone.rotation.y=P.yaw;P.cone.material.color.set(P.st==='idle'?'#ffe27a':'#ff5a3a');P.cone.visible=P.st==='idle'}
      for(const q of P.ms){const tx=P.x+q.ox,tz=P.z+q.oz,ex=tx-q.x,ez=tz-q.z,e=Math.hypot(ex,ez),mv=Math.min(e,(P.st==='chase'?7:2.4)*dt);if(e>.02){q.x+=ex/e*mv;q.z+=ez/e*mv}
        const y=A.heightAt(q.x,q.z),M=q.g.userData.model,vel=mv/Math.max(dt,.001);
        if(M){const want=vel>.4?Math.atan2(ex,ez):P.yaw;M.yaw+=wrap(want-M.yaw)*Math.min(1,dt*6);q.g.position.set(q.x,y,q.z);const go=vel<.3?'pose':P.st==='chase'?'run':'walk';A.modelAnim(M,go,go==='pose'?1:M.pace[go==='run'?1:0]*vel);A.modelTurn(M,dt);M.mx.update(dt)}
        else{q.ph+=dt*(P.st==='chase'?12:P.sleep?1.4:3);q.g.position.set(q.x,y+Math.abs(Math.sin(q.ph))*(P.sleep?.05:.09),q.z);const s=Math.sin(P.yaw)*A.right.x+Math.cos(P.yaw)*A.right.z;if(Math.abs(s)>.15)A.faceDir(q.g,s>0?1:-1)}}
      return hit};
    return P}

  /* ---------- building a camp ---------- */
  const camps=spots.map(s=>({...s,built:false,packs:[],door:[],hot:0}));
  const at=(c,x,z)=>[c.x+x*Math.cos(c.rot)+z*Math.sin(c.rot),c.z-x*Math.sin(c.rot)+z*Math.cos(c.rot)];
  const local=(c,x,z)=>{const dx=x-c.x,dz=z-c.z;return[dx*Math.cos(c.rot)-dz*Math.sin(c.rot),dx*Math.sin(c.rot)+dz*Math.cos(c.rot)]};
  const GAP=-1.9;   // where the fence is broken, as an angle from the gate
  function build(c){c.built=true;const D=A.data().story.camps[c.id],g=c.g=new THREE.Group(),y=c.h;g.position.set(c.x,y,c.z);g.rotation.y=c.rot;scene.add(g);
    const R=c.r,ground=G(new THREE.CircleGeometry(R-.2,36).rotateX(-Math.PI/2),mat('#8a7250'),0,.05,0);ground.castShadow=false;g.add(ground);
    const path=G(new THREE.PlaneGeometry(2.6,Math.max(3,c.way-2.4)).rotateX(-Math.PI/2),mat('#8a7250'),0,.06,R+(c.way-2.4)/2);path.castShadow=false;g.add(path);
    // the fence: pointed stakes, solid in short straight pieces
    const st=[],n=Math.round(R*2*Math.PI/.55);
    for(let i=0;i<n;i++){const a=wrap(i/n*Math.PI*2),hole=Math.abs(wrap(a-GAP))*R<1.5;if(Math.abs(a)*R<2.3)continue;st.push([Math.sin(a)*R,Math.cos(a)*R,hole?.35+Math.random()*.25:.9+Math.random()*.25,a])}
    const stake=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.24,2.2,5).translate(0,1.1,0),wood,st.length),tip=new THREE.InstancedMesh(new THREE.ConeGeometry(.2,.5,5).translate(0,2.4,0),dark,st.length),o=new THREE.Object3D();
    st.forEach((q,i)=>{o.position.set(q[0],0,q[1]);o.rotation.set((Math.random()-.5)*.12,q[3],(Math.random()-.5)*.12);o.scale.set(1,q[2],1);o.updateMatrix();stake.setMatrixAt(i,o.matrix);tip.setMatrixAt(i,o.matrix)});stake.castShadow=tip.castShadow=true;g.add(stake,tip);
    const seg=Math.round(R*2*Math.PI/2.2);for(let i=0;i<seg;i++){const a=wrap((i+.5)/seg*Math.PI*2);if(Math.abs(a)*R<2.4||Math.abs(wrap(a-GAP))*R<1.7)continue;const[x,z]=at(c,Math.sin(a)*R,Math.cos(a)*R);A.solidB(x,z,2.35,.5,a+c.rot)}
    // the gate
    for(const s of[-2.3,2.3]){g.add(G(new THREE.CylinderGeometry(.32,.38,4,7),dark,s,2,R));A.solidC(...at(c,s,R),.38)}
    g.add(G(new THREE.BoxGeometry(5.4,.4,.45),dark,0,3.9,R));
    c.leaf=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*2,0,R);const d=G(new THREE.BoxGeometry(1.95,2.6,.18),wood,-s*.98,1.4,0);p.add(d);g.add(p);p.userData.s=s;return p});
    c.boards=G(new THREE.BoxGeometry(2.8,.28,.14),dark,Math.sin(GAP)*R,.95,Math.cos(GAP)*R);c.boards.rotation.y=GAP;c.boards.rotation.z=.16;g.add(c.boards);
    // tents, fire, crates
    const tents=c.id==='g1'?[[5.2,-3.6]]:[[R*.42,R*.02],[-R*.55,-R*.52],[R*-.52,R*.42]];
    tents.forEach(([x,z],i)=>{const t=G(new THREE.ConeGeometry(1.5,2.2,5,1,true),i%2?cloth2:cloth,x,1.1,z);t.rotation.y=i*1.3;g.add(t);A.solidC(...at(c,x,z),1.25)});
    const fp=D.packs.find(q=>q.n==='Campfire crew');c.fireAt=fp?[fp.at[0]+Math.sin(fp.face*Math.PI/180)*2.6,fp.at[1]+Math.cos(fp.face*Math.PI/180)*2.6]:[0,0];
    c.fire=flame();c.fire.position.set(c.fireAt[0],0,c.fireAt[1]);g.add(c.fire);A.solidC(...at(c,...c.fireAt),.5);
    for(let i=0;i<6;i++){const a=i/6*6.28;g.add(G(new THREE.DodecahedronGeometry(.2,0),mat('#6a6a66',{flatShading:true}),c.fireAt[0]+Math.sin(a)*.65,.1,c.fireAt[1]+Math.cos(a)*.65))}
    [[R*.7,R*.5],[R*.62,R*.6]].forEach(([x,z],i)=>{const b=G(new THREE.BoxGeometry(.8,.8,.8),wood,x,.4,z);b.rotation.y=i;g.add(b);A.solidC(...at(c,x,z),.5)});
    // the cage with someone in it, and the camp chest
    c.cage=[-R*.36,-R*.66];const cg=new THREE.Group();cg.position.set(c.cage[0],0,c.cage[1]);cg.add(G(new THREE.BoxGeometry(2.6,.16,2.2),dark,0,.08,0),G(new THREE.BoxGeometry(2.6,.16,2.2),dark,0,2.5,0));
    for(let i=0;i<=6;i++)for(const z of[-1.05,1.05])if(!(z>0&&i>1&&i<5))cg.add(G(new THREE.CylinderGeometry(.05,.05,2.4,5),mat('#3a3a40'),-1.25+i*.416,1.3,z));for(const x of[-1.25,1.25])for(let i=1;i<5;i++)cg.add(G(new THREE.CylinderGeometry(.05,.05,2.4,5),mat('#3a3a40'),x,1.3,-1.05+i*.42));
    c.cdoor=new THREE.Group();c.cdoor.position.set(-.62,0,1.05);for(let i=0;i<4;i++)c.cdoor.add(G(new THREE.CylinderGeometry(.05,.05,2.3,5),mat('#5a5a62'),i*.4,1.3,0));cg.add(c.cdoor);g.add(cg);A.solidB(...at(c,...c.cage),2.7,2.3,c.rot);
    c.who=A.person('c-camp-'+c.id,D.who);scene.add(c.who);
    c.chest=A.chestModel(1.2);c.chest.position.set(c.cage[0]+R*.32,0,c.cage[1]-.4);g.add(c.chest);c.glow=A.chestGlow();c.glow.position.copy(c.chest.position);c.glow.position.y=.06;g.add(c.glow);A.solidC(...at(c,c.cage[0]+R*.32,c.cage[1]-.4),.7);
    // the horn tower and its lamp
    if(D.tower){const[tx,tz]=[R*.66,-R*.12];c.tower=[tx,tz];const t=new THREE.Group();t.position.set(tx,0,tz);for(const[a,b]of[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])t.add(G(new THREE.CylinderGeometry(.11,.14,4.6,5),dark,a,2.3,b));t.add(G(new THREE.BoxGeometry(2.2,.2,2.2),wood,0,4.5,0),G(new THREE.ConeGeometry(1.8,1.1,4).rotateY(Math.PI/4),cloth,0,7,0));
      for(let i=0;i<9;i++)t.add(G(new THREE.BoxGeometry(.8,.07,.07),wood,0,.4+i*.46,.95));for(const a of[-.9,.9])t.add(G(new THREE.CylinderGeometry(.06,.06,2.2,5),dark,a,5.6,0));
      const horn=G(new THREE.ConeGeometry(.35,1,8,1,true),mat('#e8d8a8',{side:THREE.DoubleSide}),.2,5.2,1.1);horn.rotation.x=-Math.PI/2.4;t.add(horn);g.add(t);A.solidC(...at(c,tx,tz),1.15);
      const lm=D.packs[0].m[0];c.look=A.cutout('m-'+lm.id+lm.el,lm.svg,1.2);scene.add(c.look);
      c.lamp=new THREE.Mesh(new THREE.CircleGeometry(2.1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff2a0',transparent:true,opacity:.34,depthWrite:false}));c.lamp.position.y=.12;g.add(c.lamp)}
    // the banner over the gate changes when the camp is won
    c.flag=G(new THREE.PlaneGeometry(1.7,1.2),new THREE.MeshLambertMaterial({color:'#c2382e',side:THREE.DoubleSide}),0,4.8,R);g.add(c.flag);
    D.packs.forEach((q,i)=>{const[x,z]=at(c,...q.at),P=makePack({m:q.m,x,z,yaw:c.rot+q.face*Math.PI/180,reg:c.id[0],cap:q.cap,i});P.still=q.n==='Campfire crew';c.packs.push(P)});
    sync(c)}
  function sync(c){const D=A.data().story.camps[c.id];if(!c.built||!D)return;c.D=D;
    c.packs.forEach((P,i)=>{const v=!D.packs[i].gone;if(P.gone===v||P.gone===undefined){P.home()}P.gone=!v;P.show(v)});
    const open=D.paid||D.done;c.door.forEach(A.dropSolid);c.door=open?[]:[A.solidB(...at(c,0,c.r),4,.5,c.rot),A.solidB(...at(c,Math.sin(GAP)*c.r,Math.cos(GAP)*c.r),3.4,.5,c.rot+GAP)];c.open=open;c.boards.visible=!open;
    c.horn=false;if(c.hot)c.hot=0;c.flag.material.color.set(D.done?'#3f9a4a':'#c2382e');c.chest.userData.open=D.done&&!D.chest;c.glow.visible=D.done&&D.chest;
    if(c.look){c.look.visible=!D.done&&!c.off;c.lamp.visible=!D.done&&!c.off}if(D.done)c.off=false}
  const inside=(x,z,pad)=>camps.find(c=>Math.hypot(c.x-x,c.z-z)<c.r+(pad||0));

  /* ---------- story characters and things to touch ---------- */
  const things=new Map();
  const VOID=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  function makeThing(s){const[x,z]=A.W2(s.x,s.y),y=A.heightAt(x,z),g=new THREE.Group(),T={s,x,z,g,solids:[],r:1.7};g.position.set(x,y,z);scene.add(g);
    if(s.kind==='npc'){g.add(A.person('c-'+s.id,s.svg));const L=sign(s.label,'','#ffd96a',2.6);L.position.y=2.6;g.add(L);T.r=2.3;T.solids.push(A.solidC(x,z,.4))}
    else if(s.kind==='mon'){const c=A.cutout('m-'+s.mon.id+s.mon.el,s.svg,s.big?2:1.4);A.enemyModel(c,s.mon,s.big?2:1.4,'g');g.add(c);T.mon=c}
    else if(s.kind==='void'){const d=new THREE.Mesh(new THREE.CircleGeometry(3.6,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff'}));d.position.y=.12;g.add(d);T.puffs=[];for(let i=0;i<14;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:VOID,transparent:true,depthWrite:false,opacity:.9})),a=i/14*6.28;q.position.set(Math.sin(a)*2.9,1+Math.random(),Math.cos(a)*2.9);q.scale.setScalar(2.6+Math.random()*1.6);g.add(q);T.puffs.push(q)}T.r=4.7;T.solids.push(A.solidC(x,z,3.6))}
    else if(s.kind==='print'){const dir=s.to?Math.atan2(s.to[0]-s.x,s.to[1]-s.y):0;for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(.2,10).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#f4ecd8',transparent:true,opacity:.85,depthWrite:false}));p.scale.set(.7,1,1.3);p.rotation.y=dir;const f=i*.75-.6,sd=i%2?.24:-.24;p.position.set(Math.sin(dir)*f+Math.cos(dir)*sd,.1,Math.cos(dir)*f-Math.sin(dir)*sd);p.position.y=A.heightAt(x+p.position.x,z+p.position.z)-y+.1;g.add(p)}}
    else if(s.kind==='cellar'){const f=G(new THREE.BoxGeometry(2,.3,1.6),mat('#6a6a66'),0,.16,0),d=G(new THREE.BoxGeometry(1.6,.12,1.25),wood,0,.36,0);d.rotation.x=.08;g.add(f,d);T.r=2;T.solids.push(A.solidB(x,z,1.8,1.4,0))}
    else if(s.kind==='fold'){T.r=0;const F=A.person('c-fold',A.data().story.camps.g2.who);F.position.set(5,A.heightAt(x+5,z+1)-y,1);g.add(F);const L=sign('Hazel’s fold','','#ffd96a',3);L.position.set(0,3.4,0);g.add(L);
      for(let i=0;i<14;i++){const a=i/14*6.28+.2;if(Math.abs(wrap(a-1.6))<.35)continue;const p=G(new THREE.BoxGeometry(1.9,.14,.1),wood,Math.sin(a)*4.4,.75,Math.cos(a)*4.4);p.position.y+=A.heightAt(x+p.position.x,z+p.position.z)-y;p.rotation.y=a;g.add(p);const q=G(new THREE.CylinderGeometry(.08,.08,1.1,5),dark,Math.sin(a+.22)*4.4,.5,Math.cos(a+.22)*4.4);q.position.y+=A.heightAt(x+q.position.x,z+q.position.z)-y;g.add(q);T.solids.push(A.solidB(x+Math.sin(a)*4.4,z+Math.cos(a)*4.4,2,.25,a))}
      T.sheep=[0,1,2,3,4].map(i=>{const w=i===s.wolf,q=new THREE.Group(),body=G(new THREE.IcosahedronGeometry(.55,1),mat('#f1ede2',{flatShading:true}),0,.75,0);body.scale.set(.85,.8,1.15);const head=new THREE.Group();head.position.set(0,.85,.62);head.add(G(new THREE.SphereGeometry(.24,8,6),mat('#3a3436'),0,0,.1));q.add(body,head);
        for(const[a,b]of[[-.25,-.3],[.25,-.3],[-.25,.3],[.25,.3]])q.add(G(new THREE.CylinderGeometry(.07,.06,.5,5),mat('#3a3436'),a,.25,b));
        const tail=w?G(new THREE.ConeGeometry(.13,.75,6),mat('#6a6a72'),0,.7,-.85):G(new THREE.SphereGeometry(.14,6,5),mat('#f1ede2'),0,.85,-.66);if(w)tail.rotation.x=-1.9;q.add(tail);g.add(q);const a=i/5*6.28;return{q,head,x:Math.sin(a)*2.1,z:Math.cos(a)*2.1,yaw:a*2,w,t:Math.random()*6,in:false}})}
    if(s.hot){T.dot=sign('!','','#ffd23a',1);T.dot.position.y=s.kind==='npc'?3.4:2.4;T.dot.scale.set(2.2,.45,1);if(s.kind!=='npc'&&s.kind!=='void')T.dot.visible=false;g.add(T.dot)}
    return T}
  function syncThings(){const S=A.data().story,want=new Map(S.spots.map(s=>[s.id+(s.hot?'*':''),s]));
    for(const[k,T]of things)if(!want.has(k)){scene.remove(T.g);T.solids.forEach(A.dropSolid);things.delete(k)}
    for(const[k,s]of want)if(!things.has(k))things.set(k,makeThing(s));
    // people the student freed come to live in the village
    S.npc.forEach((q,i)=>{const k='free-'+q.k;if(things.has(k))return;const n=A.NODE.g0;things.set(k,makeThing({id:k,kind:'npc',svg:q.svg,label:q.k==='miller'?'Bram':'Hazel',x:n.x+(i?22:-20),y:n.y+(i?-14:14)}))});
    for(const k of[...things.keys()])if(k.startsWith('free-')&&!S.npc.some(q=>'free-'+q.k===k)){const T=things.get(k);scene.remove(T.g);T.solids.forEach(A.dropSolid);things.delete(k)}}

  /* ---------- the marker for the next step ---------- */
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,40,12,1,true),new THREE.MeshBasicMaterial({color:'#ffd96a',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));scene.add(beam);
  const box=document.createElement('div');box.className='next';box.innerHTML='<i>➤</i><div><b></b><span></span></div>';document.querySelector('.hud').appendChild(box);
  const css=document.createElement('style');css.textContent='.next{position:absolute;left:12px;top:12px;max-width:min(300px,46vw);display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:rgba(12,16,28,.72);border:1px solid rgba(255,217,106,.55);font:600 13px system-ui;text-shadow:0 1px 3px #000}.next b{display:block;color:#ffd96a}.next span{opacity:.92}.next i{font-style:normal;font-size:20px;color:#ffd96a;display:inline-block;flex:none}@media(max-width:600px){.next{font-size:12px;padding:6px 9px}}@media(max-height:460px){.next{max-width:36vw}.next span{display:none}}';document.head.appendChild(css);
  const place=()=>{let full=false;try{full=innerHeight>=parent.innerHeight-2}catch(e){}box.style.top=full?'56px':''};place();addEventListener('resize',place);   // full screen has its own button in that corner
  let next=null;
  function setNext(n){const[x,z]=A.W2(n.x,n.y);next={x,z};box.querySelector('b').textContent=n.n;box.querySelector('span').textContent=n.d;beam.position.set(x,A.heightAt(x,z)+20,z)}

  function update(){const S=A.data().story;setNext(S.next);camps.forEach(sync);syncThings()}
  // back to the gate after a lost fight
  function toGate(id){const c=camps.find(q=>q.id===id);if(!c)return;A.moveTo(...at(c,0,c.r+3.4),c.rot+Math.PI);c.packs.forEach(P=>P.home());c.wait=1.2}

  // the camp chest, once the camp is won: what the student can open here, or null
  function use(){for(const c of camps)if(c.built&&c.D.done&&c.D.chest){const[x,z]=at(c,c.chest.position.x,c.chest.position.z);if(Math.hypot(x-me.x,z-me.z)<2.4)return['Open the chest',()=>B.campChest(c.id)]}return null}

  let last={};
  function step(dt,now,speed){const S=A.data().story,quiet=A.busy();
    beam.visible=!!next&&Math.hypot(next.x-me.x,next.z-me.z)>5;if(next){beam.material.opacity=.16+Math.sin(now*.003)*.06;const a=Math.atan2(next.x-me.x,next.z-me.z);box.firstChild.style.transform='rotate('+(-(a-A.camYaw())*180/Math.PI+90).toFixed(0)+'deg)'}
    for(const c of camps){const d=Math.hypot(c.x-me.x,c.z-me.z);if(!c.built){if(d<85&&A.NODE[c.id].seen)build(c);else continue}
      if(c.g.visible!==(d<120)){c.g.visible=d<120}
      if(d>90)continue;const D=c.D;c.wait=Math.max(0,(c.wait||0)-dt);
      c.leaf.forEach(p=>{const w=c.open?p.userData.s*1.75:0;p.rotation.y+=(w-p.rotation.y)*Math.min(1,dt*3)});c.fire.scale.y=1+Math.sin(now*.02+c.x)*.18;c.flag.rotation.y=Math.sin(now*.002)*.2;
      const door=D.done?1.9:0;c.cdoor.rotation.y+=(door-c.cdoor.rotation.y)*Math.min(1,dt*3);
      const w=D.done?at(c,c.fireAt[0]+1.6,c.fireAt[1]+.4):at(c,...c.cage);c.who.position.set(w[0],c.h+(D.done?0:.16),w[1]);
      if(D.done||quiet){for(const P of c.packs)if(!P.gone)P.step(0,now,0);continue}
      const raid=c.open&&!c.wait,[lx,lz]=local(c,me.x,me.z),inC=Math.hypot(lx,lz)<c.r+.5,left=c.packs.map((P,i)=>P.gone?-1:i).filter(i=>i>=0);
      // the lamp of the lookout sweeps the yard
      if(c.look){c.look.position.set(...(q=>[q[0],c.h+4.6,q[1]])(at(c,...c.tower)));if(!c.off&&left.length){const px=Math.sin(now*.00052)*c.r*.52,pz=Math.cos(now*.00037+1)*c.r*.55;c.lamp.position.x=px;c.lamp.position.z=pz;
          const lit=raid&&inC&&Math.hypot(lx-px,lz-pz)<2.1;c.hot=lit?c.hot+dt:Math.max(0,c.hot-dt*2);c.lamp.material.color.set(c.hot>.05?'#ff8a5a':'#fff2a0');
          if(c.hot>.6&&!c.horn){c.horn=true;say('The horn sounds! The whole camp is coming.',3200);left.forEach(i=>c.packs[i].alert())}
          if(raid&&!c.horn&&Math.hypot(lx-c.tower[0],lz-c.tower[1])<2){c.off=true;c.look.visible=c.lamp.visible=false;say('You climb up and take the horn. No one will hear a thing.',3200)}}}
      const leash=(x,z)=>Math.hypot(c.x-x,c.z-z)<c.r+5;
      for(const i of left){const P=c.packs[i],hit=P.step(dt,now,raid?speed:0,leash);if(!raid){if(P.st!=='idle')P.home();continue}
        if(hit&&inC){const many=c.horn&&left.length>1,r=B.campFight(c.id,many?left:[i],many?'horn':hit);if(r&&r.ok){A.freeze();c.packs.forEach(q=>q.home());break}else{P.home();P.cd=4;if(r&&r.msg)say(r.msg)}}}
      if(c.horn&&!inC&&!leash(me.x,me.z))c.horn=false;
      if(raid){const dc=Math.hypot(lx-c.cage[0],lz-c.cage[1])<2.6;if(dc&&!c.atCage){c.atCage=true;const m=B.campWon(c.id);if(m)say(m,3200)}else if(!dc)c.atCage=false}}
    for(const[k,T]of things){const d=Math.hypot(T.x-me.x,T.z-me.z);T.g.visible=d<110;if(d>60)continue;
      if(T.puffs)T.puffs.forEach((q,i)=>{q.position.y=1.1+Math.sin(now*.0012+i)*.5});if(T.dot)T.dot.position.y+=Math.sin(now*.005)*.003;
      if(T.mon){const M=T.mon.userData.model;if(M){M.yaw+=wrap(Math.atan2(me.x-T.x,me.z-T.z)-M.yaw)*Math.min(1,dt*4);A.modelAnim(M,'pose',1);A.modelTurn(M,dt);M.mx.update(dt)}else T.mon.position.y=Math.abs(Math.sin(now*.004))*.12}
      if(T.sheep)for(const q of T.sheep){q.t+=dt;const k=q.t%7;if(k<2){q.x+=Math.sin(q.yaw)*dt*.5;q.z+=Math.cos(q.yaw)*dt*.5;if(Math.hypot(q.x,q.z)>3)q.yaw=Math.atan2(-q.x,-q.z)+Math.random()-.5}else if(k-dt<2)q.yaw+=Math.random()*2-1;
        // real sheep put their heads down to graze; the wolf only lifts his to look at you
        const want=q.w?(k>2?-.05:0):k>2.4?-.55:0;q.head.position.y+=((.85+want)-q.head.position.y)*Math.min(1,dt*3);q.q.position.set(q.x,A.heightAt(T.x+q.x,T.z+q.z)-T.g.position.y,q.z);q.q.rotation.y=q.yaw;
        const near=Math.hypot(T.x+q.x-me.x,T.z+q.z-me.z)<1.35;if(near&&!q.in&&!quiet){q.in=true;B.touch('sheep'+T.sheep.indexOf(q))}else if(!near)q.in=false}
      if(!T.r)continue;const on=d<T.r;if(on&&!T.on&&!quiet){T.on=true;const id=T.s.id;const r=id.startsWith('free-')?(say(id==='free-miller'?'Bram: “My windmill is turning again, thanks to you.”':'Hazel: “It is good to be home.”',3400),null):B.touch(id);if(r&&r.msg)say(r.msg,3200);if(r&&r.ok&&T.s.kind==='mon')A.freeze()}else if(!on)T.on=false}
  }
  return{camps,use,step,update,toGate,inside,makePack,at,things,hide:v=>{beam.visible=!v;box.style.display=v?'none':''},
    clear:(x,z)=>!!inside(x,z,2.6)||(A.data().story.spots.concat([{x:520,y:1080}]).some(s=>{const[a,b]=A.W2(s.x,s.y);return Math.hypot(a-x,b-z)<(s.kind==='void'?5:s.x===520?6.5:2.5)}))}}
