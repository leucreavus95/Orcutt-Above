/* ============================================================
   COOKING AT A VILLAGE CAMPFIRE, used by realm-gather.js.
   The student steps up to the fire, the food flies into the pot,
   and three stirs cook it. The site then asks the cook's question
   (B.cooked), and once it is answered (finish) the student lifts
   the meal out, and the site says what it does (B.served).
   It has the same shape as the crafting scene in realm-forge.js.
   ============================================================ */
import * as THREE from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,ease=x=>x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),soft=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
const FIRST=1.1,LOOP=1.5,GOOD=[-.26,.14],LEAD=.85,LAY=1.35,LIFT=1.5,NEED=3;   // one stir is one turn around the pot
const POT=.74,RIM=.2;   // how high the food in the pot is, and how wide the pot

export function makeCook(A,K){
  const{scene,me,B}=A,{chips,ring,onScreen,rigOf}=K,TALL=K.TALL,L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),fires=[],focus=V(),drops=[],puffs=[];
  let F=null,k=0,w=0,last=null,held=0,ladle=null,tex=null;
  const cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),put=(g,geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q};
  function softDot(){if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(.4,'rgba(255,255,255,.3)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return tex=new THREE.CanvasTexture(c)}
  // stones, logs, flames, and an iron pot hanging from three poles, which stand clear of the student (at 0) and the camera (about 1 to 2)
  function fireModel(){const g=new THREE.Group(),st=['#8d8f94','#7a7d84','#9b9a95'].map(c=>L(c,{flatShading:true})),wd=L('#7a4e2c',{flatShading:true}),end=L('#d9a767'),ir=L('#3b4048'),coal=new THREE.MeshBasicMaterial({color:'#ff7a26'});
    for(let i=0;i<11;i++){const a=i/11*Math.PI*2,q=put(g,new THREE.DodecahedronGeometry(.105+.02*(i%3),0),st[i%3],Math.sin(a)*.47,.05,Math.cos(a)*.47);q.scale.y=.75;q.rotation.set(i,i*2,0)}
    for(let i=0;i<4;i++){const a=i*Math.PI/4+.3,o=new THREE.Group();put(o,cyl(.052,.056,.62,8).rotateZ(Math.PI/2),wd);for(const s of[-1,1])put(o,cyl(.045,.045,.012,8).rotateZ(Math.PI/2),end,s*.312);o.position.y=.08+.035*i;o.rotation.y=a;g.add(o)}
    const bed=new THREE.Mesh(new THREE.CircleGeometry(.36,16).rotateX(-Math.PI/2),coal);bed.position.y=.025;g.add(bed);
    const fl=[['#ff6a1a',.17,.5],['#ffa02e',.12,.4],['#ffe07a',.07,.27]].flatMap(([c,r,h],j)=>[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7,1,true).translate(0,h/2,0),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide})),a=i*2.1+j;m.position.set(Math.sin(a)*.12*(j<2?1:.5),.07,Math.cos(a)*.12*(j<2?1:.5));m.userData.p=i*1.7+j;g.add(m);return m}));
    const top=V(0,1.62,0);for(const a of[2.6,-.8,-2.3]){const b=V(Math.sin(a)*.66,0,Math.cos(a)*.66),d=top.clone().sub(b),q=put(g,cyl(.026,.032,d.length()+.16,7),wd);q.position.copy(b).lerp(top,.54);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
    put(g,new THREE.TorusGeometry(.05,.018,6,12).rotateX(Math.PI/2),L('#cdb07a'),0,1.6);put(g,cyl(.009,.009,.56,5),ir,0,1.3);
    const pr=[[.02,0],[.15,.015],[.215,.08],[.235,.17],[.215,.26],[.235,.285]].map(p=>new THREE.Vector2(...p)),pot=put(g,new THREE.LatheGeometry(pr,20),L('#3b4048',{side:THREE.DoubleSide}),0,.53);
    const bail=put(g,new THREE.TorusGeometry(.225,.011,6,20,Math.PI),ir,0,.8);bail.scale.y=1.05;
    const soup=new THREE.Mesh(new THREE.CircleGeometry(RIM+.01,20).rotateX(-Math.PI/2),L('#8fb6c4'));soup.position.y=POT;g.add(soup);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:softDot(),color:'#ff8a34',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}));glow.position.y=.35;glow.scale.setScalar(1.7);g.add(glow);
    return Object.assign(g,{userData:{fl,soup,glow,pot,base:soup.material.color.clone()}})}
  function add(n,at){const g=fireModel();g.position.copy(at.p);g.rotation.y=at.yaw;const T=A.labelTex('Campfire','','#ffb35a'),lab=new THREE.Sprite(new THREE.SpriteMaterial({map:T.t,transparent:true,depthTest:false}));lab.scale.set(2.1,2.1/T.a,1);lab.position.y=2.25;lab.renderOrder=5;g.add(lab);scene.add(g);A.solidC(at.p.x,at.p.z,.55);
    fires.push({id:'fire-'+n.id,node:n.id,job:'cook',x:at.p.x,z:at.p.z,fx:at.p.x+Math.sin(at.yaw)*1.1,fz:at.p.z+Math.cos(at.yaw)*1.1,yaw:at.yaw,g,lab,r:.6})}

  /* ---------- the meals ---------- */
  // each one lies flat, y up, metres
  const DISH={
    pie(c){const g=new THREE.Group(),tin=L('#b9c0c8'),cr=L('#d99a4a'),cl=L('#eab566'),be=L(c),ju=L(new THREE.Color(c).multiplyScalar(.7));
      put(g,cyl(.155,.115,.055,22),tin,0,.028);put(g,cyl(.14,.14,.02,22),ju,0,.055);
      for(let i=0;i<22;i++){const a=i/22*Math.PI*2;put(g,new THREE.SphereGeometry(.024,8,6),i%2?cr:cl,Math.sin(a)*.146,.064,Math.cos(a)*.146)}
      for(let i=0;i<13;i++){const a=i*2.4,r=.03*Math.sqrt(i);put(g,new THREE.SphereGeometry(.024,8,6),be,Math.sin(a)*r,.068,Math.cos(a)*r)}
      for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){const x=i*.052,l=2*Math.sqrt(.14*.14-x*x),q=put(g,new THREE.BoxGeometry(.021,.012,l),i%2?cr:cl,j?0:x,.09+j*.009,j?x:0);if(j)q.rotation.y=Math.PI/2}return g}};
  const drop=g=>{scene.remove(g);g.traverse(q=>{if(q.geometry){q.geometry.dispose();q.material.dispose()}})};
  function puff(at,n,c='#ffffff',big=.3){for(let i=0;i<n&&puffs.length<40;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:softDot(),color:c,transparent:true,depthWrite:false,opacity:0}));q.position.copy(at).add(V((Math.random()-.5)*.2,0,(Math.random()-.5)*.2));scene.add(q);puffs.push({q,t:0,l:1.1+Math.random()*.7,s:big*(.7+Math.random()*.6),x:(Math.random()-.5)*.12})}}

  /* ---------- the scene ---------- */
  // o: {meal: the dish, c: colour of the food, mats: colours that go in, fast: may be skipped, resume: already stirred}
  function start(o){if(F||A.maze()||A.busy()||!rigOf())return false;let b=null,bd=4.5;for(const q of fires){const d=Math.hypot(q.fx-me.x,q.fz-me.z);if(d<bd){bd=d;b=q}}if(!b)return false;
    if(!ladle){ladle=new THREE.Group();put(ladle,cyl(.0125,.014,1,7).translate(0,.5,0),L('#a8763f'));const bowl=put(ladle,new THREE.SphereGeometry(.05,12,6,0,Math.PI*2,Math.PI/2,Math.PI/2),L('#8a5c2e',{side:THREE.DoubleSide}));bowl.userData.bowl=1;ladle.visible=false;scene.add(ladle)}
    const fx=Math.sin(b.yaw),fz=Math.cos(b.yaw);
    F={o,b,spot:{x:b.x+fx*.83,z:b.z+fz*.83,yaw:b.yaw+Math.PI},at:V(b.x,b.g.position.y+POT,b.z),st:'go',t:0,s:0,hit:0,clean:0,good:false,shut:-1,mix:0,dish:[]};b.lab.visible=false;
    if(o.fast&&!o.resume)A.say('Hold '+(document.body.classList.contains('touch')?'the button':'F')+' to skip',2200);return true}
  function end(){if(!F)return;F.dish.forEach(drop);F.b.g.userData.soup.material.color.copy(F.b.g.userData.base);drops.splice(0).forEach(d=>scene.remove(d.q));ring.className='';if(ladle)ladle.visible=false;F=null}
  function toss(){const from=V(me.x,me.g.position.y+TALL*.5,me.z),C=F.o.mats;for(let i=0;i<9;i++){const c=C[i%4===3?1%C.length:0],stick=i%4===3&&C.length>1,q=new THREE.Mesh(stick?cyl(.022,.022,.2,6).rotateZ(1.57):new THREE.SphereGeometry(.036,9,7),L(c));q.castShadow=true;q.visible=false;scene.add(q);const a=Math.random()*6.3;
      drops.push({q,c,stick,t:-.12-i*.1,a:from.clone().add(V((Math.random()-.5)*.25,0,(Math.random()-.5)*.25)),b:stick?F.at.clone().add(V(Math.sin(a)*.2,-.55,Math.cos(a)*.2)):F.at.clone().add(V(Math.sin(a)*.09,0,Math.cos(a)*.09))})}}
  const beat=()=>{const n=Math.max(0,Math.ceil((F.s-GOOD[1]-FIRST)/LOOP));return{n,t:F.s-(FIRST+n*LOOP)}};
  function press(){if(!F)return;if(F.st==='ask'){B.cook();return}if(F.st!=='work')return;const b=beat();if(b.n>=NEED||F.shut===b.n||b.t<-LEAD)return;F.shut=b.n;const ok=b.t>=GOOD[0]&&b.t<=GOOD[1];if(ok)F.good=true;ring.className='on '+(ok?'yes':'no')}
  function hit(){const g=F.good;F.good=false;F.hit++;if(g)F.clean++;chips(F.at.clone().add(V(0,.03,0)),F.o.c,g?10:4,g?1.5:.9,.035);puff(F.at,g?5:2);if(g)K.float(F.at.clone().add(V(0,.45,0)),'Good stir!')}
  function asked(){F.st='ask';F.t=0;F.mix=1;ring.className='';B.cooked(F.o.resume?null:F.clean)}
  // n: how many meals came out
  function finish(n){if(!F||F.st==='lift'||F.st==='show')return;if(F.st==='go'){me.x=F.spot.x;me.z=F.spot.z}F.mix=1;F.st='lift';F.t=0;for(let i=0;i<Math.max(1,Math.min(2,n));i++){const d=DISH[F.o.meal](F.o.c);d.scale.setScalar(.01);scene.add(d);F.dish.push(d)}puff(F.at,9,'#fff1d8',.45)}

  // stirring: the right hand circles over the pot, the left one rests near the belt. a: where in the turn
  const stir=(a,big=1)=>({left:V(.125,.43,.13),right:V(-.045+Math.sin(a)*.05*big,(F.at.y-me.g.position.y)/TALL+.145,.275+Math.cos(a)*.045*big),hips:Math.sin(a)*.03,chest:Math.sin(a)*.06-.05,lean:.13+Math.cos(a)*.03,dip:.015,shift:.01,head:.24});
  const reachOut=(q,y,wide=.1)=>({left:V(wide,lerp(.4,y,q),lerp(.12,.29,q)),right:V(-wide,lerp(.4,y,q),lerp(.12,.29,q)),hips:0,chest:0,lean:.16*q,dip:.02,shift:0,head:.2*q});
  const turnOf=s=>(s-FIRST)/LOOP*Math.PI*2;

  return{fires,add,get on(){return!!F},get st(){return F&&F.st},get state(){return F},start,finish,press,end,get k(){return k},focus,get fading(){return w>.02},
    get sp(){return F&&F.spot},get side(){return 1},
    drive(dt,il){if(!F)return null;const f=F;f.t+=dt;if(A.maze()){end();return null}
      if((f.st==='ask'||f.st==='show')&&il>.25){end();return null}   // left it in the pot: it is still there next time
      if(f.st==='show'&&f.t>1.6){end();return null}
      if(f.st==='go'){const dx=f.spot.x-me.x,dz=f.spot.z-me.z,d=Math.hypot(dx,dz);if(d<.05||f.t>1.6){me.x=f.spot.x;me.z=f.spot.z;me.vx=me.vz=0;f.t=0;if(f.o.resume){f.mix=1;f.st='ask'}else{f.st='lay';toss()}return{x:0,z:0}}
        const v=Math.min(3.4,d/dt);me.x+=dx/d*v*dt;me.z+=dz/d*v*dt;return{x:dx/d*v,z:dz/d*v}}
      if(f.o.fast&&!f.o.resume&&(f.st==='lay'||f.st==='work')){held=A.useHeld()?held+dt:0;if(held>.55){held=0;drops.splice(0).forEach(d=>scene.remove(d.q));f.hit=NEED;asked()}}
      return{x:0,z:0}},
    use(){return!F?null:F.st==='work'&&F.hit<NEED?['Stir!',press]:F.st==='ask'?['Finish cooking',press]:null},
    body(piv,M,dt){if(!F||F.st==='go'){w=lerp(w,0,Math.min(1,dt*9));return w>.02&&last?[last,w,null,0]:null}
      const f=F,turn=wrap(f.spot.yaw-(me.yaw||0));me.yaw=(me.yaw||0)+turn*Math.min(1,dt*12);M.yaw=me.yaw;M.piv.rotation.y=M.yaw+M.off;w=lerp(w,1,Math.min(1,dt*11));let s;const y=(f.at.y-me.g.position.y)/TALL;
      if(f.st==='lay'){s=reachOut(soft(0,.35,f.t)*(1-.4*soft(.8,LAY,f.t)),y+.16);if(f.t>=LAY){f.st='work';f.s=0}}
      else if(f.st==='work'){f.s+=dt;f.mix=Math.min(1,f.s/(FIRST+2*LOOP));const n=Math.floor((f.s-FIRST)/LOOP)+1;if(n>f.hit&&f.hit<NEED)hit();if(f.hit>=NEED&&f.s>FIRST+2*LOOP+.7){asked();if(!F)return null}f.a=turnOf(f.s);s=stir(f.a);const u=soft(0,.4,f.s);if(u<1){const q=reachOut(.6,y+.16);s.left.lerp(q.left,1-u);s.right.lerp(q.right,1-u)}}
      else if(f.st==='ask'){f.a=(f.a||0)+dt*1.5;s=stir(f.a,.7)}
      else{const u=f.st==='show'?1:soft(.1,.8,f.t);s=reachOut(1,lerp(y+.12,.66,u),f.dish.length>1?.15:.085);s.lean=lerp(.18,-.03,u);s.head=lerp(.24,.05,u)}
      last=s;return[s,w,null,0]},
    after(dt,r){k=lerp(k,F&&F.st!=='go'?1:0,1-Math.exp(-dt*2.8));if(k<.002)k=0;
      const now=performance.now()*.001;for(const b of fires){const d=Math.hypot(b.x-me.x,b.z-me.z),U=b.g.userData;b.lab.material.opacity=d<30?1:Math.max(0,1-(d-30)/10);b.lab.visible=d<40&&!K.busy();if(d>45)continue;
        for(const m of U.fl){const p=now*7+m.userData.p*3;m.scale.set(1+.14*Math.sin(p*1.3),.85+.28*Math.sin(p)+.1*Math.sin(p*2.3),1+.14*Math.cos(p*1.1));m.rotation.y=p*.3}U.glow.material.opacity=.42+.08*Math.sin(now*9);if(d<20&&Math.random()<dt*1.6)puff(V(b.x,b.g.position.y+POT+.05,b.z),1,'#ffffff',.26)}
      for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt;const u=p.t/p.l;p.q.position.y+=dt*.42;p.q.position.x+=dt*p.x;p.q.scale.setScalar(p.s*(.5+u));p.q.material.opacity=.42*Math.sin(Math.min(1,u)*Math.PI);if(u>=1){scene.remove(p.q);p.q.material.dispose();puffs.splice(i,1)}}
      if(!F)return;const f=F,U=f.b.g.userData;focus.set(lerp(me.x,f.at.x,.5),me.g.position.y+.95,lerp(me.z,f.at.z,.5));
      for(let i=drops.length;i--;){const d=drops[i];d.t+=dt;const u=d.t/.5;if(u<0)continue;d.q.visible=true;d.q.position.lerpVectors(d.a,d.b,Math.min(1,u));d.q.position.y+=Math.sin(Math.min(1,u)*Math.PI)*.5;d.q.rotation.x+=dt*7;if(u>=1){if(!d.stick){chips(d.b,d.c,3,.8,.025);f.mix=Math.min(.3,f.mix+.05)}else puff(d.b,1,'#ffb060',.3);scene.remove(d.q);drops.splice(i,1)}}
      U.soup.material.color.copy(U.base).lerp(new THREE.Color(f.o.c).multiplyScalar(.85),f.mix);U.soup.position.y=POT+Math.sin(now*6)*.003;
      const stirs=(f.st==='work'||f.st==='ask')&&w>.5;ladle.visible=stirs;
      if(stirs){const h=r.fist('Right'),a=f.a||0,fw=V(Math.sin(f.spot.yaw),0,Math.cos(f.spot.yaw)),rt=V(-fw.z,0,fw.x),tip=f.at.clone().addScaledVector(rt,Math.sin(a)*.1).addScaledVector(fw,Math.cos(a)*.09).add(V(0,-.035,0)),d=h.clone().sub(tip),l=d.length();
        ladle.position.copy(tip);ladle.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());ladle.children[0].scale.y=l+.12}
      if(f.st==='lift'||f.st==='show'){const L1=r.fist('Left'),R1=r.fist('Right'),u=f.st==='show'?1:soft(.05,.75,f.t),two=f.dish.length>1;
        f.dish.forEach((d,i)=>{const h=two?(i?R1:L1).clone():L1.clone().add(R1).multiplyScalar(.5);h.y+=.07;const out=V(Math.sin(f.spot.yaw),0,Math.cos(f.spot.yaw)).multiplyScalar(.05);d.position.lerpVectors(f.at,h.add(out),u);d.scale.setScalar(Math.max(.01,u*(two?.95:1.25)));
          d.rotation.set(-.42*u,me.yaw,0,'YXZ');d.rotation.x=.42*u*-1});
        if(f.st==='lift'&&f.t>LIFT){f.st='show';f.t=0;B.served()}}
      if(!A.dragging()&&f.st!=='go'){const c=A.camYaw;A.camYaw=c+wrap(f.b.yaw+(f.st==='lift'||f.st==='show'?1.75:1.12)-c)*Math.min(1,dt*2.6)}
      if(f.st==='work'&&f.hit<NEED){const b=beat(),q=clamp(-b.t/LEAD,0,1),[x,y]=onScreen(f.at.clone().add(V(0,.3,0))),on=b.t>=-LEAD&&b.n<NEED;if(!on)ring.className='';else if(f.shut!==b.n)ring.className='on';ring.style.transform=`translate(${x}px,${y}px)`;ring.lastChild.style.transform=`scale(${(1+q*1.3).toFixed(3)})`}else ring.className=''}};
}
