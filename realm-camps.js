/* ================================================================
   REALM CAMPS: monster camps, story characters and the marker for
   the next step, drawn inside the 3D world (realm3d.html).
   The rules (which packs are left, what a win pays) live in
   realm-story.js; this file shows them and reports what the
   student does: walks up behind a pack, is seen by the lookout,
   opens the cage, talks to someone.
   ================================================================ */
import {rigSheep,stepSheep} from './realm-sheep.js?v=202612262305';
import {makeFire} from './realm-fire.js?v=202612262305';
import {CAMPFILES,LATERFILES,doorway,kindOf,depth,buildCamp,buildTower,stepsOf,campMats} from './realm-campart.js?v=202612262305';
import {GATEWAY,offLeaf} from './realm-village.js?v=202612262305';
import {fuse,inTurn,waitingTurns,turnUsed,turnDone} from './realm-light.js?v=202612262305';
import {darkOf,hushModel} from './realm-dark.js?v=202612262305';
import {coldOf,fireBowl} from './realm-cold.js?v=202612262305';
import {goalsOf} from './realm-campgoals.js?v=202612262305';
import {shelvesOf} from './realm-shelves.js?v=202612262305';
// what the gate doors are dyed with, by land
const DOOR={g:'#ffffff',e:'#b08a80',t:'#cfe0dc',l:'#ffe2ac',d:'#a99cc8',s:'#cfe0f0',a:'#e8b890'};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- where the camps stand ----------
   A camp stands beside its place on the map with the gate toward it, off the roads, in its own land, clear of the roaming bosses' ground.
   RULE (Albert, Dec 23): enemies don't live close to civilization, so a camp's wall keeps about 15 m or more from any village house,
   and about 10 m or more from the next camp.
   Lands are full, so every spot is chosen, not searched for: x and z in metres. Tools: plan.js draws the map, campfit.js finds room. */
const SPOT={g1:[-180,99], g2:[-123.4,161.3], g4:[-97.2,141.3], g7:[-63.7,154.3],
  e0:[-11,140.5], e1:[31.6,167.6], e3:[76,167], e7:[151.3,117.3],
  t0:[-116,46], t2:[-140.3,-7.6], t4:[-83.1,-12.8], t7:[-112.0,-36.7],
  l0:[148.2,36.5], l1:[115,20.3], l4:[125.2,-32.4], l7:[142.2,-83.4],
  d0:[-130.5,-103.8], d2:[-91.5,-122], d4:[-138,-150], d7:[-63.5,-97],
  s0:[-10,-131.0], s1:[29.6,-136.4], s4:[50.9,-170.6], s7:[76,-199.6],
  a0:[-24,44], a1:[-4.8,11.6], a4:[-10.1,-47.3], a7:[1.8,-89.6]};
export function placeCamps({D,W2}){
  const C=D.story?D.story.camps:{};
  return D.nodes.filter(n=>C[n.id]).map(n=>{const[nx,nz]=W2(n.x,n.y),[x,z]=SPOT[n.id]||[nx,nz-C[n.id].r-5.2],r=C[n.id].r;return{id:n.id,x,z,r,rot:Math.atan2(nx-x,nz-z),nx,nz,way:Math.hypot(nx-x,nz-z)-r}})}

export function makeCamps(A,spots){
  const{THREE,scene,mat,me,say,B}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=true;q.receiveShadow=true;return q};
  const wood=mat('#7a5634',{flatShading:true}),dark=mat('#4a3424',{flatShading:true}),pole=A.seeThrough(new THREE.MeshLambertMaterial({color:'#4a3424',flatShading:true}));
  [wood,dark].forEach(m=>A.seeThrough(m,A.NEAR_CAMP));A.campMat=campMats(A);A.soon([...CAMPFILES,...LATERFILES]);   // a camp asks for its own files when it is built (SIGHT). The rest comes in quietly while the student walks about
  const flame=()=>makeFire(.42,1.3);
  const bang=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='900 58px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle='#3a0a0a';x.strokeText('!',32,34);x.fillStyle='#ffd23a';x.fillText('!',32,34);return new THREE.CanvasTexture(c)})();
  const sign=(t,s,c,w)=>{const L=A.labelTex(t,s,c),q=A.shy(new THREE.Sprite(new THREE.SpriteMaterial({map:L.t,transparent:true,depthTest:false})));q.scale.set(w,w/L.a,1);q.renderOrder=5;return q},
    // a person's name and quest mark hang from the head and rise straight up the screen, so they stay in line above it from every side
    overHead=(q,y)=>{q.position.y=HEAD;q.center.y=.5-(y-HEAD)/q.scale.y;q.userData.size=[q.scale.x,q.scale.y];return q},HEAD=1.6,
    // closer to the camera than the student is, name and mark keep their size on the screen: over somebody behind the student they lay big behind the buttons. 5.5 m where the camera comes close (as TAGFAR in realm-crowd.js)
    tagAt=new THREE.Vector3(),tagSize=(q,tagFar)=>{const s=q&&q.userData.size;if(!s||!A.camera)return;const k=Math.min(1,Math.max(.06,A.camera.position.distanceTo(q.getWorldPosition(tagAt))/tagFar));q.scale.set(s[0]*k,s[1]*k,1)};

  // the sign over somebody's head: ! has a quest, ? takes one back, talk (a speech bubble) has something to say
  const MARKS={},markTex=k=>MARKS[k]||(MARKS[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.lineJoin='round';x.strokeStyle='#2a1a08';
    if(k==='talk'){x.beginPath();x.roundRect(14,20,100,66,26);x.moveTo(40,80);x.lineTo(36,112);x.lineTo(68,84);x.lineWidth=16;x.stroke();x.fillStyle='#fff';x.fill();x.fillStyle='#2a1a08';for(const u of[40,64,88]){x.beginPath();x.arc(u,53,7.5,0,7);x.fill()}}
    else{x.font='900 116px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.strokeText(k,64,68);x.fillStyle='#ffd23a';x.fillText(k,64,68)}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})()),
    markOver=k=>{const q=A.shy(new THREE.Sprite(new THREE.SpriteMaterial({map:markTex(k),transparent:true,depthTest:false})),false),w=k==='talk'?.62:.78;q.scale.set(w,w,1);q.renderOrder=5;return overHead(q,3.2)};

  /* ---------- one pack of monsters ----------
     It looks one way, shown by the light patch on the ground. Step into it, or run close by, and it comes for you.
     Touch the pack from anywhere else and your team moves first.
     A pack that chases gives up when it is FAR metres from its spot, after LONG seconds, or when the student has left the place.
     Then it walks back, and notices nobody until it is there. */
  const FAR=14,LONG=9,BACK=2.2,VIEW=7,HALF=.95,RUN=(A.PACE.walk+A.PACE.run)/2;   // RUN: faster than this counts as running
  const ASIDE=[0,.45,-.45,.9,-.9,1.4,-1.4,1.9,-1.9,2.4,-2.4];
  const WATCH={g:{id:'owl',el:'wind'},e:{id:'imp',el:'fire'},t:{id:'wisp',el:'water'}},BESIDE_HORN=.4;
  const hunts=P=>!P.gone&&(P.st==='alert'||P.st==='chase');
  function makePack(o){// o: m (monsters), lead (which of them stands here), x, z, yaw, reg, cap, boss, sleep, path
    const P={...o,hx:o.x,hz:o.z,yaw0:o.yaw,st:'idle',t:Math.random()*6,cd:0,g:new THREE.Group(),ms:[]};scene.add(P.g);
    // Only the leader stands in the world. The others of the pack join in the fight, so places don't get crowded.
    const m=o.m[o.lead||0],big=o.boss?4:o.cap?2.6:1.9,long=o.cap?A.longOf(A.captain(o.cap)||m):A.longOf(m)*1.6,g=A.figure(big);
    P.model=()=>{P.model=null;A.enemyModel(g,A.captain(o.cap)||m,big,o.reg)};if(!o.later)P.model();scene.add(g);P.ms.push({g,ox:0,oz:0,x:o.x,z:o.z,ph:Math.random()*6,big});
    if(!o.sleep){const s=new THREE.CircleGeometry(VIEW,20,Math.PI/2-HALF,HALF*2);s.rotateX(-Math.PI/2);s.rotateY(Math.PI);P.cone=new THREE.Mesh(s,new THREE.MeshBasicMaterial({color:'#ffe27a',transparent:true,opacity:.2,depthWrite:false}));P.cone.position.y=.09;P.g.add(P.cone)}
    P.bang=new THREE.Sprite(new THREE.SpriteMaterial({map:bang,transparent:true,depthTest:false}));P.bang.scale.set(1.3,1.3,1);P.bang.position.y=o.boss?5:3;P.bang.visible=false;P.g.add(P.bang);
    const draw=()=>{const v=P.up&&!P.away;P.g.visible=v;P.ms.forEach(q=>q.g.visible=v)};P.up=true;
    P.show=v=>{P.up=v;draw()};P.far=v=>{P.away=v;draw()};   // far: the student is too far off to see them, so they are not drawn
    P.home=()=>{P.set=false;P.way=P.chk=null;P.st='idle';P.blind=false;P.x=P.hx;P.z=P.hz;P.yaw=P.yaw0;P.ms.forEach(q=>{q.x=P.x+q.ox;q.z=P.z+q.oz})};
    P.alert=()=>{if(!A.peace()&&(P.st==='idle'||P.st==='back')){P.wary=false;P.st='alert';P.w=.55;P.ran=0}};
    const spot=()=>{const q=P.path,k=(Math.sin(P.t*.42)+1)/2;return q?[q[0][0]+(q[1][0]-q[0][0])*k,q[0][1]+(q[1][1]-q[0][1])*k]:[P.hx,P.hz]};
    // Its feet stay on free ground: it goes round pillars, walls, tents and lava, on the side it already took. wide: how much room it needs
    const wide=o.boss?.7:.5,apart=(x,z)=>{if(!P.mind)return true;const n=Math.hypot(x-me.x,z-me.z);return n>1.4+long||n>=Math.hypot(P.x-me.x,P.z-me.z)},free=(x,z)=>A.stands(x,z,wide)&&apart(x,z);   // apart: on its way home it goes round a student who has a window open
    const go=(tx,tz,v)=>{const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz)||1,want=Math.atan2(dx,dz),L=Math.min(d,1),m=Math.min(v,d),out=!free(P.x,P.z),fits=out?apart:free;
      if(P.turn===undefined||(P.look=(P.look||0)-v)<=0){P.look=.3;P.turn=null;for(const far of[L,L/2]){for(const a of ASIDE){const w=want+a*(P.side||1),s=Math.sin(w),c=Math.cos(w);if(fits(P.x+s*m,P.z+c*m)&&fits(P.x+s*L/2,P.z+c*L/2)&&fits(P.x+s*far,P.z+c*far)){if(a<0)P.side=-(P.side||1);P.turn=w;if(a)P.look=far<L?.4:.9;break}}if(P.turn!==null)break}}
      if(P.turn===null)return false;const x=P.x+Math.sin(P.turn)*m,z=P.z+Math.cos(P.turn)*m;if(!fits(x,z)){P.look=0;return false}P.x=x;P.z=z;P.yaw=P.turn;return true};
    // Feeling its way like that, it can pace behind a tent or a wall forever. So when it gets nowhere for half a second, it looks for the way round
    // on a grid of CELL metres. near: how close to the goal is enough. null: there is no way of up to REACH metres. Where it doesn't fit, it squeezes
    // through like the student did (thin), or a student in a narrow gap would be safe for good
    const CELL=.4,REACH=26,thin=(x,z)=>A.stands(x,z,A.BODY)&&apart(x,z),clear=(x,z,u,w,ok)=>{const d=Math.hypot(u-x,w-z),n=Math.ceil(d/.2);for(let i=1;i<=n;i++)if(!ok(x+(u-x)*i/n,z+(w-z)*i/n))return false;return true};
    const around=(tx,tz,near,ok)=>{const X=P.x,Z=P.z,key=(i,j)=>i*1000+j,left=(i,j)=>Math.hypot(X+i*CELL-tx,Z+j*CELL-tz),S=new Map([[0,{i:0,j:0,d:0,f:left(0,0)}]]),open=[S.get(0)];
      while(open.length&&S.size<2500){let b=0;for(let i=1;i<open.length;i++)if(open[i].f<open[b].f)b=i;const q=open.splice(b,1)[0];q.done=true;
        if(left(q.i,q.j)<near){const L=[];for(let n=q;n.from;n=n.from)L.unshift([X+n.i*CELL,Z+n.j*CELL]);
          const W=[];for(let at=[X,Z],i=0;i<L.length;){let k=i;while(k+1<L.length&&clear(...at,...L[k+1],ok))k++;W.push(at=L[k]);i=k+1}return W}   // only the corners
        for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const i=q.i+a,j=q.j+c,d=q.d+CELL*Math.hypot(a,c),n=S.get(key(i,j));if(n?n.done||n.d<=d:d>REACH)continue;const x=X+i*CELL,z=Z+j*CELL;if(!n&&(!ok(x,z)||!ok(x-a*CELL/2,z-c*CELL/2)))continue;
          const m=n||{i,j};m.d=d;m.f=d+left(i,j);m.from=q;if(!n){S.set(key(i,j),m);open.push(m)}}}
      return null};
    const toward=(tx,tz,v,dt,near)=>{const c=P.chk,moved=c?Math.hypot(tx-c.tx,tz-c.tz):9,d=Math.hypot(tx-P.x,tz-P.z);
      if(!c||c.near!==near){P.way=null;P.chk={t:0,x:P.x,z:P.z,tx,tz,d,near}}
      else if((c.t+=dt)>=.5){const stuck=Math.hypot(P.x-c.x,P.z-c.z)<v/dt*.15||moved<.3&&c.d-d<v/dt*.08;
        if(P.way?Math.hypot(tx-P.way.tx,tz-P.way.tz)>1:stuck){let ok=free,W=around(tx,tz,near,ok);if(!W)W=around(tx,tz,near,ok=thin);P.way=W&&W.length?Object.assign(W,{tx,tz,ok}):null}P.chk={t:0,x:P.x,z:P.z,tx,tz,d,near}}
      if(!P.way)return go(tx,tz,v);
      for(let m=v;m>0&&P.way.length;){const[x,z]=P.way[0],ex=x-P.x,ez=z-P.z,e=Math.hypot(ex,ez),k=Math.min(1,m/(e||1));
        if(!P.way.ok(P.x+ex*k,P.z+ez*k)&&P.way.ok(P.x,P.z)){P.way=null;return false}   // the tide has come in
        if(e<=m){P.x=x;P.z=z;m-=e;P.way.shift()}else{P.x+=ex/e*m;P.z+=ez/e*m;m=0}if(e>.01)P.yaw=Math.atan2(ex,ez)}
      if(!P.way.length){P.way=null;P.chk=null;P.look=0}return true};
    // no wall or pillar of a labyrinth between it and the student (tall crystals and banners in camps have P.hides)
    const sees=()=>{const dx=me.x-P.x,dz=me.z-P.z,d=Math.hypot(dx,dz);for(let a=.6;a<d-.4;a+=.35)if(!A.sight(P.x+dx/d*a,P.z+dz/d*a))return false;return true};
    P.start=()=>{P.go=true;return null};
    P.free=()=>{scene.remove(P.g);P.ms.forEach(q=>scene.remove(q.g))};
    // returns 'sneak' or 'face' when the student reaches the pack
    P.step=(dt,now,speed,leash)=>{if(P.st==='idle')P.t+=dt;   // a patrol waits for the pack where it left off
      const off=A.covered(),gap=1.5+(big-1.9)*.45+long;P.mind=off&&P.st==='back';if(P.st!=='chase')P.got=false;   // off: the student has a window open. Nobody notices them then, and a pack that is after them stops gap metres away
      P.cd=Math.max(0,P.cd-dt);const dx=me.x-P.x,dz=me.z-P.z,d=Math.hypot(dx,dz);let hit=null;
      const by=Math.min(...P.ms.map(q=>Math.hypot(q.x-me.x,q.z-me.z)-q.big*.2));
      if(A.peace()){P.wary=d<4.5;if(P.st==='alert'||P.st==='chase')P.st='back'}else if(d>4.5||by<1.15&&A.toward(P.x,P.z))P.wary=false;   // once the time is up, walking into it is enough
      const waits=dt>0&&P.st==='idle'&&(A.peace()||P.wary);P.waits=waits&&by<2.2;   // the student doesn't have to wait: F starts the fight (use, and realm-maze.js)
      if(P.go){P.go=P.waits=P.wary=false;if(waits)return'sneak'}
      if(A.peace()||P.wary)P.cd=Math.max(P.cd,.1);   // right after a battle (PEACE in realm3d.html)
      if(d>75&&P.set&&P.st==='idle')return null;P.set=true;
      P.sleep=!!P.blind||!!o.sleep||P.st==='idle'&&!!P.nap&&P.nap===P.tide;   // some packs sleep while the tide is in, or out
      if(P.st==='idle'){
        if(P.path){const ox=P.x,oz=P.z;[P.x,P.z]=spot();const n=Math.hypot(P.x-me.x,P.z-me.z);if(off&&n<gap&&n<d){P.t-=dt;P.x=ox;P.z=oz}if(Math.hypot(P.x-ox,P.z-oz)>1e-4)P.yaw+=wrap(Math.atan2(P.x-ox,P.z-oz)-P.yaw)*Math.min(1,dt*4)}
        else P.yaw=P.yaw0+(P.still?0:Math.sin(P.t*.55)*.55);
        const inView=!P.sleep&&d<(P.view||VIEW)&&Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))<HALF&&!(P.hides&&P.hides())&&sees(),near=Math.min(...P.ms.map(q=>Math.hypot(q.x-me.x,q.z-me.z)-q.big*.2));
        if(!P.cd&&!off){if(near<1.15)hit='sneak';else if(inView||speed>RUN&&d<(P.sleep?6.5:5.2))P.alert()}}
      else if(P.st==='alert'){P.w-=dt;if(P.w<=0)P.st='chase'}
      else if(P.st==='back'){const[tx,tz]=spot(),ex=tx-P.x,ez=tz-P.z,e=Math.hypot(ex,ez),v=BACK*dt;
        if(e<=v+.02){P.x=tx;P.z=tz;P.st='idle';P.cd=1.5}else if(!toward(tx,tz,v,dt,.3)){if(!off)P.lost=(P.lost||0)+dt;if(P.lost>4)P.home()}else P.lost=0}
      else{const v=off?Math.min(3.9*dt,Math.max(.01,d-gap+.02)):3.9*dt;let stay=d<=.4;
        // it waits beside a student who has a window open, or where it gets no nearer, and it has caught them: the fight starts when the window closes
        if(off){if(!(d>P.best-.08)){P.best=d;P.slow=0}else P.slow+=dt;stay=d<=gap+(P.behind?1.6:0)||P.slow>.45&&d<gap+2.5;if(stay){P.yaw=Math.atan2(dx,dz);if(d<gap+1.8)P.got=true}}else{P.best=undefined;P.slow=0;P.ran+=dt}
        if(!stay){if(dt>.075){toward(me.x,me.z,v/2,dt/2,1.42);toward(me.x,me.z,v/2,dt/2,1.42)}else toward(me.x,me.z,v,dt,1.42)}if((d<1.5||P.got)&&!off)hit='face';
        else if(P.ran>LONG||Math.hypot(P.x-P.hx,P.z-P.hz)>FAR||leash&&!leash(me.x,me.z))P.st='back'}
      const mad=P.st==='alert'||P.st==='chase';P.bang.visible=mad;P.g.position.set(P.x,A.heightAt(P.x,P.z),P.z);if(P.cone){P.cone.rotation.y=P.yaw;P.cone.material.color.set(mad?'#ff5a3a':'#ffe27a');P.cone.visible=P.st==='idle'&&!P.sleep}
      for(const q of P.ms){const tx=P.x+q.ox,tz=P.z+q.oz,ex=tx-q.x,ez=tz-q.z,e=Math.hypot(ex,ez),mv=Math.min(e,(P.st==='chase'?4.9:2.4)*dt);if(e>.02){q.x+=ex/e*mv;q.z+=ez/e*mv}
        const y=A.heightAt(q.x,q.z),M=q.g.userData.model,vel=mv/Math.max(dt,.001);
        if(M){const want=vel>.4?Math.atan2(ex,ez):P.yaw;M.yaw+=wrap(want-M.yaw)*Math.min(1,dt*6);q.g.position.set(q.x,y,q.z);const go=vel<.3?(P.sleep&&!P.blind&&P.st==='idle'&&M.A.sleep?'sleep':'pose'):P.st==='chase'?'run':'walk';A.modelAnim(M,go,vel<.3?1:M.pace[go==='run'?1:0]*vel);A.modelTurn(M,dt);A.modelRest(M,go==='sleep',q.big,now,dt);M.mx.update(dt)}
        else{q.ph+=dt*(P.st==='chase'?12:P.sleep?1.4:3);q.g.position.set(q.x,y+Math.abs(Math.sin(q.ph))*(P.sleep?.05:.09),q.z);}}
      return hit};
    return P}

  /* ---------- fire barrels ----------
     Kicked away from the student, a barrel rolls until it meets something and blows up there. A pack it meets is thrown back, and once
     that has been seen the fight starts, with the pack hurt and burning. */
  const barrel=()=>{const g=new THREE.Group(),b=new THREE.Group(),w=mat('#a8432c'),i=mat('#3c3f46');
    A.prop('camp-barrel',m=>{if(m){const q=new THREE.Mesh(A.partOf(m),A.propMat('camp-barrel',m,'#ff8a6a'));q.position.y=-.525;q.castShadow=true;b.add(q);return}
      b.add(G(new THREE.CylinderGeometry(.42,.42,1.05,12),w,0,0,0));for(const y of[-.34,.34])b.add(G(new THREE.CylinderGeometry(.45,.45,.09,12),i,0,y,0))});for(const y of[-.54,.54])b.add(G(new THREE.CylinderGeometry(.34,.34,.03,10),new THREE.MeshBasicMaterial({color:'#ffb03a'}),0,y,0));b.position.y=.55;g.add(b);g.userData.b=b;return g};
  function standUp(c,b){b.x=b.x0;b.z=b.z0;b.v=null;b.gone=false;b.m.visible=true;b.m.position.set(b.x,0,b.z);b.m.rotation.set(0,0,0);b.m.userData.b.rotation.set(0,0,0);if(b.solid)A.dropSolid(b.solid);b.solid=A.solidC(...at(c,b.x,b.z),.42)}
  // soft puffs of fire and smoke, painted once; sparks fly out and fall
  const booms=[];let puffT=null;const puffs=()=>puffT||(puffT=[0,1].map(k=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
    for(let i=0;i<16;i++){const a=i*2.4,r=k?26:22,u=64+Math.sin(a)*r*(i%4)/3,v=64+Math.cos(a)*r*(i%4)/3,w=x.createRadialGradient(u,v,2,u,v,34-i%3*6);w.addColorStop(0,'rgba(255,255,255,.34)');w.addColorStop(.6,'rgba(255,255,255,.16)');w.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=w;x.fillRect(0,0,128,128)}return new THREE.CanvasTexture(c)}));
  function boom(x,y,z,big){const g=new THREE.Group(),[T0,T1]=puffs(),add=(map,color,u)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,blending:u.k==='smoke'?THREE.NormalBlending:THREE.AdditiveBlending,rotation:Math.random()*6}));q.userData=u;g.add(q)};g.position.set(x,y+.6,z);
    for(let i=0;i<8;i++)add(T1,i%2?'#3b3533':'#5d534d',{k:'smoke',d:[Math.sin(i*2.1)*.55,.8+i%3*.4,Math.cos(i*2.1)*.55]});
    for(let i=0;i<12;i++)add(T0,['#ffd860','#ff9a2e','#ff6a1c','#e8401a'][i%4],{k:'fire',d:[Math.sin(i*2.4)*(.5+i%3*.35),.35+i%4*.3,Math.cos(i*2.4)*(.5+i%3*.35)]});
    add(T0,'#fff3c8',{k:'flash',d:[0,.3,0]});for(let i=0;i<14;i++){const a=i*2.4,v=3+i%5;add(T0,'#ffc040',{k:'spark',d:[Math.sin(a)*v,4+i%4*1.2,Math.cos(a)*v]})}
    if(big)g.scale.setScalar(1.3);scene.add(g);booms.push({g,t:0});A.hear('blast');jolt=big?.5:.25}
  let jolt=0;   // the camera shakes a little
  function shake(dt){if(jolt<=0)return;jolt=Math.max(0,jolt-dt*.7);const v=jolt*jolt*.9;A.camera.position.x+=(Math.random()-.5)*v;A.camera.position.y+=(Math.random()-.5)*v}
  // the pack the barrel met: thrown back and burning, then a warm light fills the screen and the fight begins under it
  const BLAST=1.35;let veil=null;
  function glow(v,ms){if(!veil){veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle,#ffe2a0,#ff9a3a 45%,#a8320e);z-index:50';document.body.appendChild(veil)}veil.style.transition=ms?'opacity '+ms+'ms':'none';veil.style.opacity=v}
  function blast(c,dt){const b=c.blast,P=b.P,k=Math.min(1,(b.t+=dt)/.6),e=1-(1-k)*(1-k);A.hold(true);P.bang.visible=false;if(P.cone)P.cone.visible=false;
    P.ms.forEach((q,i)=>{const dx=q.x-b.x,dz=q.z-b.z,l=Math.hypot(dx,dz)||1,u=dx/l,v=dz/l,x=q.x+u*e*.9,z=q.z+v*e*.9,y=A.heightAt(x,z);q.g.position.set(x,y+Math.sin(k*Math.PI)*.9,z);q.g.rotation.set(v*e*.75,0,-u*e*.75);
      const f=b.fire[i]||(scene.add(b.fire[i]=flame()),b.fire[i]);f.position.set(x+u*e*.35,y+.55+Math.sin(k*Math.PI)*.9,z+v*e*.35);f.scale.setScalar(k*(.75+Math.sin(b.t*22+i*2)*.12))});
    glow(Math.max(0,Math.min(1,(b.t-.95)/.35)));if(b.t<BLAST)return;
    b.fire.forEach(f=>scene.remove(f));P.ms.forEach(q=>q.g.rotation.set(0,0,0));c.blast=null;A.hold(false);
    const r=B.campFight(c.id,[b.i],'boom');setTimeout(()=>glow(0,500),r&&r.ok?500:0);if(r&&r.ok){A.freeze();c.packs.forEach(q=>q.home())}else{P.home();P.cd=4;if(r&&r.msg)say(r.msg)}}
  const aim=(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#ffd96a',transparent:true,opacity:.75,depthWrite:false});for(let i=0;i<5;i++){const q=new THREE.Mesh(new THREE.CircleGeometry(.24-i*.02,3).rotateX(-Math.PI/2),m);q.rotation.y=-Math.PI/2;q.position.set(0,.14,1+i*.85);g.add(q)}g.visible=false;scene.add(g);return g})();
  const kickable=()=>{for(const c of camps)if(c.built&&c.barrels.length&&c.open&&!c.D.done&&!c.wait)for(const b of c.barrels)if(!b.gone&&!b.v){const[x,z]=at(c,b.x,b.z),d=Math.hypot(x-me.x,z-me.z);if(d<1.75)return{c,b,x,z,a:Math.atan2(x-me.x,z-me.z)}}return null};
  function kick(q){A.dropSolid(q.b.solid);q.b.solid=null;const[lx,lz]=local(q.c,q.x+Math.sin(q.a),q.z+Math.cos(q.a));q.b.v=[lx-q.b.x,lz-q.b.z];q.b.far=0;q.b.m.rotation.y=Math.atan2(...q.b.v);return null}
  // a long picture is rolled in parts, or on a slow computer it jumps past what it should have met
  function roll(c,b,dt){for(let n=Math.max(1,Math.ceil(dt/.034)),h=dt/n;n--&&b.v;)rollOn(c,b,h)}
  function rollOn(c,b,dt){const s=9.5*dt;b.x+=b.v[0]*s;b.z+=b.v[1]*s;b.far+=s;b.m.position.set(b.x,0,b.z);b.m.userData.b.rotation.set(b.far/.45,0,Math.PI/2);const[x,z]=at(c,b.x,b.z);let i=c.packs.findIndex(P=>!P.gone&&P.ms.some(q=>Math.hypot(q.x-x,q.z-z)<1.1+q.big*.3));
    const p=i<0&&A.pushOut(x,z,.3);if(i<0&&b.far<17&&depth(c.k.poly,b.x,b.z)>1&&!(p&&Math.hypot(p[0]-x,p[1]-z)>.12))return;
    b.gone=true;b.v=null;b.m.visible=false;boom(x,c.h,z,i>=0);if(i<0)return;
    c.blast={P:c.packs[i],i,x,z,t:0,fire:[]};A.hold(true)}

  /* ---------- the tide (Tidecrest) ----------
     Low ground in a camp is dry for 12 seconds, floods, stays deep for 8 and drains again. Whoever is still in it is carried back to
     the gate. The clock stands still during fights and talk, and once a camp is won the sea stays out. */
  const TIDE={low:12,rise:3,high:8,fall:3},TIDE_T=26,seaM=new THREE.MeshLambertMaterial({color:'#2f93b0',emissive:'#0c3e50'}),foamM=new THREE.MeshLambertMaterial({color:'#e6f7f5',emissive:'#4a5a5a'}),wetM=mat('#8d8262');
  const tide={t:0,box:null};
  const seaLevel=u=>u<TIDE.low?0:u<TIDE.low+TIDE.rise?(u-TIDE.low)/TIDE.rise:u<TIDE_T-TIDE.fall?1:(TIDE_T-u)/TIDE.fall;
  function makePools(c,P){const disc=new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),o=new THREE.Object3D(),sheet=(m,y)=>{const q=new THREE.InstancedMesh(disc,m,P.length);q.receiveShadow=true;q.frustumCulled=false;c.g.add(q);
        q.userData.fit=(k,more,wave)=>{P.forEach(([x,z,r],i)=>{const w=Math.max(.001,r*k+more+(wave?Math.sin(wave+i*1.7)*.07:0));o.position.set(x,y,z);o.scale.set(w,1,w);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.instanceMatrix.needsUpdate=true};return q};
    const wet=sheet(wetM,.05);wet.userData.fit(1,.25);c.pools={P,foam:sheet(foamM,.07),sea:sheet(seaM,.09),solid:[],lv:-1}}
  const inPool=(c,x,z)=>c.pools&&c.pools.P.some(([a,b,r])=>Math.hypot(a-x,b-z)<r-.1);
  function flow(c,now){const W=c.pools,lv=c.D.done?0:seaLevel(tide.t),k=.16+.84*lv;W.foam.userData.fit(k,.1+.06*lv,now*.002);W.sea.userData.fit(k,0,now*.0015);
    const deep=lv>.6,[lx,lz]=local(c,me.x,me.z);c.packs.forEach(P=>P.tide=lv>.5?'high':'low');
    if(deep!==!!W.solid.length){if(deep){if(inPool(c,lx,lz)&&!A.busy()){toGate(c.id);say('The tide takes you back to the gate. Cross when the water has just gone out.',4200)}W.solid=W.P.map(([x,z,r])=>A.solidC(...at(c,x,z),Math.max(.4,r-.25)))}else{W.solid.forEach(A.dropSolid);W.solid=[]}}
    W.lv=lv}
  function tideBox(c){if(!tide.box){tide.box=document.createElement('div');tide.box.className='tide hudbar';tide.box.innerHTML='<b></b><u><i></i></u>';document.querySelector('.hud').appendChild(tide.box);const st=document.createElement('style');st.textContent='.tide{position:absolute;left:50%;top:max(9%,62px);transform:translateX(-50%);width:200px;text-align:center;font:700 13px system-ui,sans-serif;text-shadow:0 1px 3px #000}.tide b{display:inline-block;padding:2px 10px;border-radius:8px;background:rgba(12,16,28,.78)}.tide u{display:block;height:9px;margin-top:4px;border-radius:5px;background:rgba(10,16,30,.75);border:1px solid rgba(255,255,255,.5);overflow:hidden}.tide i{display:block;height:100%;background:linear-gradient(90deg,#2f93b0,#8fe4ea)}';document.head.appendChild(st)}
    tide.box.style.display=c?'':'none';if(!c)return;const u=tide.t,lo=u<TIDE.low,left=lo?1-u/TIDE.low:u<TIDE_T-TIDE.fall?1-(u-TIDE.low)/(TIDE_T-TIDE.fall-TIDE.low):1;tide.box.querySelector('b').textContent=lo?'Low tide: you can cross':u<TIDE.low+TIDE.rise?'The tide is coming in!':u<TIDE_T-TIDE.fall?'High tide: wait':'The tide is going out';tide.box.querySelector('i').style.width=left*100+'%'}

  /* ---------- watch lamps (Lumen Spires) ----------
     A lamp turns slowly and throws a wedge of light across the yard. Walls and everything solid stop it, so there is shade behind them.
     Whoever stands in the light for a moment brings the whole camp. At the lamp itself, the student can turn it on a pack: that pack is
     blinded, and the lamp hunts nobody any more. */
  const RAYS=240,SHINE=24,WIDE=.14,FAN=8;
  const beamM=(o,c)=>new THREE.MeshBasicMaterial({color:c||'#fff2a0',transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide});
  // a lamp on a post, camp-watchlamp and the part that turns, camp-watchlamptop; the lens stands 2.75 m up
  function makeBeam(c,q,i){const g=new THREE.Group(),head=new THREE.Group(),b={x:q.at[0],z:q.at[1],a0:q.a*Math.PI/180,sw:q.sw*Math.PI/180,sp:q.sp,t:i*2.1,on:-1,head,far:null};g.position.set(b.x,0,b.z);
    const post=A.piece('camp-watchlamp'),top=A.piece('camp-watchlamptop');post.scale.set(1,.865,1);head.position.y=2.75;top.scale.setScalar(1.2);top.position.y=-.875;head.add(top);
    b.eye=new THREE.Mesh(new THREE.CircleGeometry(.37,18),new THREE.MeshBasicMaterial({color:'#fff6c4'}));b.eye.position.z=.5;head.add(b.eye);g.add(post,head);c.g.add(g);A.solidC(...at(c,b.x,b.z),.6);
    // the light on the ground, and the shaft from the lamp down to its far edge
    const fan=o=>{const y=new THREE.BufferGeometry(),I=[];y.setAttribute('position',new THREE.BufferAttribute(new Float32Array((FAN+2)*3),3));for(let k=1;k<=FAN;k++)I.push(0,k,k+1);y.setIndex(I);const m=new THREE.Mesh(y,beamM(o));m.frustumCulled=false;m.renderOrder=2;c.g.add(m);return m};b.pool=fan(.42);b.shaft=fan(.13);return b}
  // how far the light gets in each direction; worked out once, when everything in the camp stands
  function lookFar(c,b){b.far=new Float32Array(RAYS);c.low.forEach(q=>A.dropSolid(q.o));SH.lift(c);for(let i=0;i<RAYS;i++){const a=i/RAYS*Math.PI*2;let d=1.1;for(;d<SHINE;d+=.3){const x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;if(depth(c.k.poly,x,z)<0)break;const[u,v]=at(c,x,z),p=A.pushOut(u,v,.05);if(!p||Math.hypot(p[0]-u,p[1]-v)>.03)break}b.far[i]=d}c.low.forEach(q=>q.o=q.f());SH.stand(c);b.cut=c.sh.length?(a,d)=>SH.dist(c,b.x,b.z,a,d):null}
  const farAt=(b,a)=>{const d=b.far[((Math.round(a/(Math.PI*2)*RAYS)%RAYS)+RAYS)%RAYS];return b.cut?b.cut(a,d):d};   // shelves on rails move, so they are looked at anew
  const litBy=(b,x,z)=>{const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz);return d>.9&&Math.abs(wrap(a-b.a))<WIDE&&d<farAt(b,a)+.25};
  const lampOut=(c,b)=>c.D.done||b.on>=0&&c.packs[b.on].gone;
  function sweep(c,dt,quiet){for(const b of c.beams){if(!b.far)lookFar(c,b);const out=lampOut(c,b);b.pool.visible=b.shaft.visible=b.eye.visible=!out;if(out)continue;
      if(!quiet)b.t+=dt;if(b.on>=0){const P=c.packs[b.on],[x,z]=local(c,P.x,P.z),d=wrap(Math.atan2(x-b.x,z-b.z)-b.a);b.a+=Math.sign(d)*Math.min(Math.abs(d),dt*3)}else b.a=b.sw?b.a0+Math.sin(b.t*b.sp)*b.sw:b.a0+b.t*b.sp;
      b.head.rotation.y=b.a;const f=b.pool.geometry.attributes.position,s=b.shaft.geometry.attributes.position;f.setXYZ(0,b.x+Math.sin(b.a)*.7,.13,b.z+Math.cos(b.a)*.7);s.setXYZ(0,b.x+Math.sin(b.a)*.6,2.7,b.z+Math.cos(b.a)*.6);
      for(let k=0;k<=FAN;k++){const a=b.a-WIDE+2*WIDE*k/FAN,d=farAt(b,a),x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;f.setXYZ(k+1,x,.13,z);s.setXYZ(k+1,x,.15,z)}f.needsUpdate=s.needsUpdate=true;const m=b.on>=0?'#ffffff':c.horn||c.hot>.05?'#ff9a5a':'#fff2a0';b.pool.material.color.set(m);b.shaft.material.color.set(m)}}
  // the pack this lamp can be turned on: the nearest one it can reach
  const target=(c,b)=>{let best=-1,bd=1e9;c.packs.forEach((P,i)=>{if(P.gone||P.blind||P.st!=='idle')return;const[x,z]=local(c,P.x,P.z),d=Math.hypot(x-b.x,z-b.z);if(d<bd&&d<farAt(b,Math.atan2(x-b.x,z-b.z))+1){bd=d;best=i}});return best};
  const lampHere=()=>{for(const c of camps)if(c.built&&c.beams.length&&c.open&&!c.D.done&&!c.wait&&!c.horn)for(const b of c.beams){if(b.on>=0||!b.far)continue;const[x,z]=at(c,b.x,b.z);if(Math.hypot(x-me.x,z-me.z)<1.9){const i=target(c,b);if(i>=0)return{c,b,i}}}return null};
  function dazzle({c,b,i}){b.on=i;const P=c.packs[i];P.home();P.blind=true;c.hot=0;say(c.D.packs[i].n+': blinded! Walk up to them now, before they can see again.',3800);return null}
  /* ---------- camps in the dark (Hollowmere) ----------
     Nobody sees further in there than their own lantern shines. Posts can be lit with F. Packs near a lamp that has just been lit turn to look at it, so
     the student has a moment to walk round behind them. The Hush drifts to the nearest burning lamp and puts it out; if it touches the
     student, the whole camp comes. Only eyes show where a pack is looking this way. */
  const NIGHT=A.camera?darkOf(A):null,MINE=4.3,POST=6.2,EMBER=3.7,CREEP=.85,ROUND=1.5,DIM=4.8,TURN=2.2,HEED=9.5;
  // a real model: s its size, col a dye, yaw its turn, then: gets the mesh, whole: it doesn't clear away between the camera and the student
  const skins={},real=(p,k,{col,s=1,at=[0,0,0],yaw=0,then,whole}={})=>{const q=new THREE.Group();q.position.set(...at);q.rotation.y=yaw;q.scale.setScalar(s);p.add(q);
      A.prop(k,m=>{if(!m)return;const c=k+col+(whole||''),w=skins[c]||(skins[c]=A.seeThrough(new THREE.MeshLambertMaterial({map:m.map,color:new THREE.Color(...(col||[1,1,1]))}),A.NEAR_CAMP,whole&&A.AHEAD)),e=G(A.partOf(m),w,0,0,0);q.add(e);if(then)then(e,m)});return q},
    // a soft pool of light: strong in the middle, gone at the edge
    glowTex=(()=>{let t;return()=>{if(!t){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);t=new THREE.CanvasTexture(c)}return t}})();
  // userData.o is the light: the glass of the lantern, bright, and a halo round it
  let paneGeo;function lampPost(lit){const g=new THREE.Group(),o=new THREE.Group(),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:'#ffc766',transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));halo.position.y=2.78;halo.scale.setScalar(1.7);o.add(halo);
    real(g,'side-lamppost',{then:(e,m)=>{if(!paneGeo){const b=e.geometry,P=b.attributes.position,I=b.index.array,L=[];for(let i=0;i<I.length;i+=3){const[a,c,d]=[I[i],I[i+1],I[i+2]],y=(P.getY(a)+P.getY(c)+P.getY(d))/3;if(y>2.52&&y<3.03)L.push(a,c,d)}paneGeo=b.clone();paneGeo.setIndex(L);paneGeo.translate(0,-2.78,0).scale(1.012,1.004,1.012).translate(0,2.78,0)}
      o.add(new THREE.Mesh(paneGeo,skins.pane||(skins.pane=new THREE.MeshBasicMaterial({map:m.map,color:new THREE.Color(2.1,1.45,.62)}))))}});g.add(o);g.userData.o=o;o.userData.halo=halo;o.visible=!!lit;return g}
  function makeLamps(c,L,H){c.lamps=L.map(([x,z])=>{const m=lampPost();m.position.set(x,0,z);c.g.add(m);A.solidC(...at(c,x,z),.32);return{x,z,m,lit:false,t:0}});
    c.hush=H.map(([x,z],i)=>{const g=hushModel(A);scene.add(g);return{g,x,z,x0:x,z0:z,i}});c.packs.forEach(P=>{P.look0=P.yaw0;P.view=DIM;if(P.cone)P.cone.scale.setScalar(DIM/VIEW)});   // they see less far in there, too
    c.dk=0}
  const lampOf=(c,x,z,r)=>{let b=null,bd=r;for(const l of c.lamps)if(l.lit){const d=Math.hypot(l.x-x,l.z-z);if(d<bd){bd=d;b=l}}return b};
  const inLight=(c,P)=>{const[x,z]=local(c,P.x,P.z);return!!lampOf(c,x,z,POST)||Math.hypot(x-c.fireAt[0],z-c.fireAt[1])<EMBER};
  // the lamp that would light up this pack where it stands, or null if it has light already
  const darkBy=(c,P)=>{if(!c.lamps||inLight(c,{x:P.hx,z:P.hz}))return null;const[x,z]=local(c,P.hx,P.hz),far=l=>Math.hypot(l.x-x,l.z-z),l=c.lamps.reduce((a,b)=>far(b)<far(a)?b:a);return far(l)<POST?l:null};
  const postHere=()=>{for(const c of camps)if(c.built&&c.lamps&&c.open&&!c.D.done&&!c.wait)for(const l of c.lamps)if(!l.lit){const[x,z]=at(c,l.x,l.z);if(Math.hypot(x-me.x,z-me.z)<1.9)return{c,l}}return null};
  function light({c,l}){l.lit=true;l.t=0;if(!c.lampSaid){c.lampSaid=1;say('Light! They will turn to look at it. Go round behind them, before something puts it out.',4200)}return null}
  function night(c,dt,now,quiet){const D=c.D,raid=c.open&&!c.wait&&!D.done,[lx,lz]=local(c,me.x,me.z),dp=depth(c.k.poly,lx,lz);c.dk+=((D.done?0:Math.max(0,Math.min(1,(dp+7)/6)))-c.dk)*Math.min(1,dt*3);
    for(const l of c.lamps){if(l.lit&&!quiet)l.t+=dt;l.m.userData.o.visible=l.lit||D.done;l.m.userData.o.userData.halo.scale.setScalar(1.7+Math.sin(now*.012+l.x)*.2)}
    if(raid&&c.dk>.9&&!c.told){c.told=1;say('You can hardly see your own feet. Find the lamp posts and light them.',4000)}
    for(const h of c.hush){h.g.visible=!D.done;if(D.done)continue;const near=Math.hypot(...at(c,h.x,h.z).map((v,i)=>v-(i?me.z:me.x)));
      if(!quiet&&dp>-12){const l=lampOf(c,h.x,h.z,1e9),[tx,tz]=l?[l.x,l.z]:[h.x0+Math.sin(now*.0004+h.i*3)*2.4,h.z0+Math.cos(now*.0005+h.i)*2.4],dx=tx-h.x,dz=tz-h.z,d=Math.hypot(dx,dz),v=Math.min(d,CREEP*dt);if(d>.01){let u=dx/d,w=dz/d;
          // it goes round the campfire, never through it
          const a=h.x-c.fireAt[0],b=h.z-c.fireAt[1],f=Math.hypot(a,b)||1;if(f<ROUND&&u*a+w*b<0){const s=a*w-b*u<0?-1:1;u=-b/f*s;w=a/f*s}
          const n=Math.hypot(h.x+u*v-lx,h.z+w*v-lz);if(!A.covered()||n>1.4||n>near){h.x+=u*v;h.z+=w*v}h.yaw=Math.atan2(u,w)}   // it waits beside a student who has a window open
        if(l&&d<.75){l.lit=false;if(dp>0)say('The pale thing puts the lamp out.',2200)}
        if(raid&&!A.peace()&&!A.covered()&&dp>-.5&&near<1.15&&!c.horn){c.horn=true;say('It has touched you! The whole camp is awake.',3200);c.packs.forEach(P=>{if(!P.gone)P.alert()})}}
      const[x,z]=at(c,h.x,h.z);h.g.userData.y=c.h;h.g.position.x=x;h.g.position.z=z;h.g.rotation.y=c.rot+(h.yaw||0);h.g.userData.float(now,h.i*2)}
    const eyes=[],lights=[[me.x,A.heightAt(me.x,me.z)+me.jy,me.z,MINE,.97]];
    for(const P of c.packs){if(P.gone)continue;const[px,pz]=local(c,P.x,P.z);let b=null,bd=HEED;for(const l of c.lamps)if(l.lit&&l.t>TURN){const d=Math.hypot(l.x-px,l.z-pz);if(d<bd){bd=d;b=l}}
      if(P.st==='idle'&&!quiet){const w=b?c.rot+Math.atan2(b.x-px,b.z-pz):P.look0;P.yaw0+=wrap(w-P.yaw0)*Math.min(1,dt*3)}
      const mad=P.st==='alert'||P.st==='chase',a=wrap(Math.atan2(me.x-P.x,me.z-P.z)-P.yaw);if(!inLight(c,P)&&(mad||Math.abs(a)<1.25))for(const q of P.ms)eyes.push([q.x+Math.sin(P.yaw)*.4,A.heightAt(q.x,q.z)+q.big*.62,q.z+Math.cos(P.yaw)*.4,mad?'#ff6a4a':'#ffd86a'])}
    if(camps.some(q=>q!==c&&q.dk>c.dk)){c.shown=false;return}   // two camps side by side: the darker one is drawn
    if(c.dk>.01||c.shown){for(const l of c.lamps){const[x,z]=at(c,l.x,l.z);lights.push(l.lit?[x,c.h,z,POST+Math.sin(now*.009+l.x)*.15,1]:[x,c.h+2,z,.6,.55])}const[fx,fz]=at(c,...c.fireAt);lights.push([fx,c.h,fz,EMBER+.4+Math.sin(now*.011)*.15,.95]);for(const h of c.hush){const[x,z]=at(c,h.x,h.z);lights.push([x,c.h+.9,z,1.5,.6])}
      if(NIGHT)NIGHT.draw('camp',c.dk,lights,eyes);c.shown=c.dk>.01}}
  /* ---------- camps in the cold (Frostfall) ----------
     Warmth runs out in COLD seconds and comes back at a fire. Bowls are lit with F and burn for BURN seconds. The nearest pack that is not guarding
     anything walks over to a bowl that has just been lit and stares into it, so the student can come round behind it. Whoever freezes wakes up at the
     gate. In a camp with gust, the wind comes every GUST seconds: it blows the bowls out and bites harder. */
  const COLD=17,BURN=15,HOT=3.4,GUST=12,LURE=13,NUMB=.35,FROST=A.camera?coldOf(A):null;
  function makeHeat(c,L){c.heat=L.map(([x,z])=>{const m=fireBowl(A,flame);m.position.set(x,0,z);c.g.add(m);A.solidC(...at(c,x,z),.55);return{x,z,m,t:0}});c.warm=1;c.gt=0;c.packs.forEach(P=>{P.own={x:P.hx,z:P.hz,yaw:P.yaw0,still:P.still}})}
  const nearFire=(c,x,z)=>Math.hypot(x-c.fireAt[0],z-c.fireAt[1])<HOT||c.heat.some(h=>h.t>0&&Math.hypot(x-h.x,z-h.z)<HOT);
  const bowlHere=()=>{for(const c of camps)if(c.built&&c.heat&&c.open&&!c.D.done&&!c.wait)for(const h of c.heat)if(h.t<=0){const[x,z]=at(c,h.x,h.z);if(Math.hypot(x-me.x,z-me.z)<2.1)return{c,h}}return null};
  function unlure(P,now){const q=P.own;P.hx=q.x;P.hz=q.z;P.yaw0=q.yaw;P.still=q.still;P.lure=null;if(P.st==='idle'&&!now)P.st='back'}
  function kindle({c,h}){h.t=BURN;let best=null,bd=LURE;for(const P of c.packs){if(P.gone||P.cap||P.own.still||P.lure||P.st!=='idle')continue;const[x,z]=local(c,P.x,P.z),d=Math.hypot(x-h.x,z-h.z);if(d<bd){bd=d;best=[P,x,z]}}
    if(best){const[P,x,z]=best,d=Math.max(.1,bd),[u,v]=at(c,h.x+(x-h.x)/d*2.5,h.z+(z-h.z)/d*2.5),[a,b]=at(c,h.x,h.z);P.hx=u;P.hz=v;P.yaw0=Math.atan2(a-u,b-v);P.still=true;P.lure=h;P.st='back';if(!c.lured){c.lured=1;say('They want to get warm, too! They will stand and stare into the fire. Go round behind them.',4400)}}
    return null}
  function chill(c,dt,now,quiet){const D=c.D,raid=c.open&&!c.wait&&!D.done,[lx,lz]=local(c,me.x,me.z),dp=depth(c.k.poly,lx,lz),inn=raid&&dp>-.3;
    if(D.gust&&!quiet&&(inn||c.gt))c.gt=(c.gt+dt)%GUST;const warn=D.gust&&c.gt>GUST-3.6&&c.gt<GUST-2.6,blow=D.gust&&c.gt>=GUST-2.6;
    if(blow&&c.heat.some(h=>h.t>0)){c.heat.forEach(h=>h.t=0);if(inn)say('The wind blows the fires out.',2200)}
    for(const h of c.heat){if(h.t>0&&!quiet)h.t=Math.max(0,h.t-dt);const on=D.done||h.t>0,{f,glow}=h.m.userData;f.visible=glow.visible=on;h.m.userData.lit(on);f.scale.setScalar((D.done?1:.45+.55*Math.min(1,h.t/5))*(1+Math.sin(now*.02+h.x)*.1));glow.material.opacity=.18+.14*Math.min(1,h.t/5)}
    for(const P of c.packs)if(P.lure&&(P.gone||P.lure.t<=0))unlure(P);
    if(!quiet&&!A.covered()){const hot=nearFire(c,lx,lz);c.warm=Math.max(0,Math.min(1,c.warm+(hot?.4:!inn?.5:-(blow?2.4:1)/COLD)*dt))}
    if(inn&&!c.told){c.told=1;say(D.gust?'The wind howls up here. It will blow out every fire you light, so light one when it has just been.':'It is bitterly cold. Light the fire bowls and warm up between fights.',4600)}
    if(raid&&c.warm<NUMB&&!c.numb&&c.packs.some(P=>!P.gone)){c.numb=1;say('Your fingers are going stiff. A fight that starts now starts badly.',3000)}else if(c.warm>.6)c.numb=0;
    if(inn&&!quiet&&c.warm<=0){toGate(c.id);say('You freeze up and wake outside the gate. Go from fire to fire.',4200);return}
    const show=raid&&(dp>-5||c.warm<1);if(FROST){if(show&&!quiet){const L=c.heat.filter(h=>h.t>0).map(h=>[...((q)=>[q[0],c.h+.6,q[1]])(at(c,h.x,h.z)),HOT+.8]);L.push((q=>[q[0],c.h+.6,q[1],HOT+.6])(at(c,...c.fireAt)));
        FROST.draw('camp',now,{w:c.warm,see:D.white?8.5:0,wind:blow?1:warn?.45:D.white?.6:.12,lights:L,text:blow?'The wind bites!':warn?'The wind is coming':''});c.frosted=true}else if(c.frosted&&!show){FROST.off('camp');c.frosted=false}}}
  /* the lost patrol: a snowstorm on the ridge while they are looked for. The red flag and every climber's fire are warm. */
  const RIDGE={w:1,on:false},STORM=15;
  function ridge(dt,now,quiet){if(!FROST)return;let near=1e9,hot=false;const L=[];for(const T of things.values()){const k=T.s.kind;if(k!=='track'&&k!=='hearth'&&k!=='flag')continue;const d=Math.hypot(T.x-me.x,T.z-me.z);near=Math.min(near,d);if(k!=='track'){if(d<4)hot=true;L.push([T.x,T.g.position.y+.6,T.z,3.6])}}
    const inn=near<11;if(!inn||camps.some(c=>c.frosted)){if(RIDGE.on&&(!inn||near>13)){RIDGE.on=false;RIDGE.w=1;FROST.off('ridge')}if(!inn)return}
    if(!L.length)return;RIDGE.on=true;if(!quiet&&!A.covered())RIDGE.w=Math.max(0,Math.min(1,RIDGE.w+(hot?.45:-1/STORM)*dt));if(quiet)return;
    FROST.draw('ridge',now,{w:RIDGE.w,see:7.5,wind:.75+Math.sin(now*.0011)*.2,lights:L});
    if(RIDGE.w<=0){RIDGE.w=1;const r=B.touch('froze');if(r&&r.to){const[x,z]=A.W2(...r.to);A.moveTo(x+1.8,z+1.2,me.yaw);if(r.msg)say(r.msg,5200)}}}
  function restLamps(c){if(c.heat){c.heat.forEach(h=>h.t=0);c.packs.forEach(P=>{if(P.own)unlure(P,1)});c.warm=1;c.gt=0;c.numb=0}if(c.lamps){for(const l of c.lamps)l.lit=false;for(const h of c.hush){h.x=h.x0;h.z=h.z0}for(const P of c.packs)P.yaw0=P.look0}for(const b of c.beams)b.on=-1;for(const P of c.packs)P.blind=false;c.hot=0;c.horn=c.call=false}

  /* ---------- building a camp ---------- */
  const camps=spots.map(s=>({...s,k:kindOf(s.id,s.r),built:false,packs:[],door:[],hot:0}));
  const at=(c,x,z)=>[c.x+x*Math.cos(c.rot)+z*Math.sin(c.rot),c.z-x*Math.sin(c.rot)+z*Math.cos(c.rot)];
  const local=(c,x,z)=>{const dx=x-c.x,dz=z-c.z;return[dx*Math.cos(c.rot)-dz*Math.sin(c.rot),dx*Math.sin(c.rot)+dz*Math.cos(c.rot)]};
  // what a camp is about besides its fights (realm-campgoals.js)
  const GO=goalsOf({A,at,local,depth,B,say,standUp,darkBy,G:{bang:()=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:bang,transparent:true,depthTest:false}));q.scale.set(1.3,1.3,1);return q}}});
  // shelves on rails and white patches (the Grand Archive, realm-shelves.js)
  const SH=shelvesOf({A,at,local,depth,toGate:id=>toGate(id),say});
  function build(c){c.built=c.away=true;const D=A.data().story.camps[c.id],g=c.g=new THREE.Group(),y=c.h;g.position.set(c.x,y,c.z);g.rotation.y=c.rot;scene.add(g);
    c.low=[];const stand=(f,low)=>{const o=f();if(low)c.low.push({o,f})};
    // walls, gate posts and everything that only stands there (realm-campart.js)
    const {hole,z:gz,way}=buildCamp(A,c.id,c.r,g,{c:(x,z,r,low)=>stand(()=>A.solidC(...at(c,x,z),r),low),w:(x,z,w,d,rot,low)=>stand(()=>A.solidB(...at(c,x,z),w,d,c.rot+rot),low)});c.hole=hole;c.gz=gz;
    // two doors made to measure (see doorway in realm-campart.js): a timber post on each side, boards behind it where the wall is hollow,
    // and a leaf that hangs on the front of the post and opens outward
    const W=c.way=way||doorway(g,gz),H=W.top-W.low,Y=W.low+H/2,F=.17;
    c.leaf=[-1,1].map((s,k)=>{const x=s*W.in[k],w=W.half-.008,p=new THREE.Group();p.position.set(x,0,gz+F);
      g.add(G(new THREE.BoxGeometry(.24,W.top+.14,F*2),dark,x+s*.12,W.top/2+.07,gz));A.solidB(...at(c,x+s*.25,gz),.5,F*2,c.rot);
      const b=W.out[k]+.12-W.in[k]-.24;if(b>.02)for(let n=Math.ceil(b/.32),i=0;i<n;i++)g.add(G(new THREE.BoxGeometry(b/n-.012,W.top+.1-(i%2)*.05,.12),wood,x+s*(.24+b/n*(i+.5)),W.top/2+.05-(i%2)*.025,gz));
      // the leaf is a model one metre wide and high (its handle at the free side), stretched to this gateway and tinted for the land; plain boards if it is missing
      A.prop('camp-door',m=>{if(m){const q=new THREE.Mesh(A.partOf(m),A.propMat('camp-door',m,DOOR[c.id[0]]));q.scale.set(s*w,H,1);q.position.set(-s*w/2,W.low,-.08);q.castShadow=q.receiveShadow=true;
        p.add(q,G(new THREE.BoxGeometry(w+(s>0?.04:0),H-.06,.07),dark,-s*w/2-(s>0?.02:0),Y,-.08));return}   // the dark board inside closes the slits between the planks, and the one between the two leaves
        p.add(G(new THREE.BoxGeometry(w,H,.16),wood,-s*w/2,Y,-.08));for(const y of[W.low+.5,W.top-.5])for(const z of[.022,-.182])p.add(G(new THREE.BoxGeometry(w,.2,.05),dark,-s*w/2,y,z));
        if(s>0)p.add(G(new THREE.BoxGeometry(.1,H,.04),dark,-w,Y,.02));});
      g.add(p);p.userData={s,w,open:W.turn[k]};return p});
    c.boards=new THREE.Group();c.boards.position.set(hole.x,0,hole.z);c.boards.rotation.y=hole.rot;c.steps=stepsOf(A,c.k,hole);if(c.steps)g.add(c.steps);else for(const[y,t]of[[.7,.1],[1.35,-.14]]){const b=G(new THREE.BoxGeometry(3.7,.3,.14),dark,0,y,0);b.rotation.z=t;c.boards.add(b)}g.add(c.boards);
    const fp=D.packs.find(q=>q.n==='Campfire crew');c.fireAt=c.k.fire||(fp?[fp.at[0]+Math.sin(fp.face*Math.PI/180)*2.6,fp.at[1]+Math.cos(fp.face*Math.PI/180)*2.6]:[0,0]);
    c.fire=flame();c.fire.position.set(c.fireAt[0],0,c.fireAt[1]);g.add(c.fire);A.solidC(...at(c,...c.fireAt),.5);
    {const f=A.piece('campfire');f.scale.setScalar(1.25);f.position.set(c.fireAt[0],0,c.fireAt[1]);g.add(f)}
    // the cage with someone in it, and the camp chest
    c.cage=c.k.cage;const cg=new THREE.Group();cg.position.set(c.cage[0],0,c.cage[1]);c.cdoor=new THREE.Group();c.floor=.3;c.cdoor.position.set(-.65,.24,1.01);
    A.prop('camp-cage',m=>{if(m){cg.add(A.piece('camp-cage'));A.prop('camp-cagedoor',d=>{if(d)A.propMat('camp-cagedoor',d).side=THREE.DoubleSide});c.cdoor.position.z=.78;   // the model's door hangs a little further in
      c.cdoor.add(A.piece('camp-cagedoor'));return}
      c.floor=.16;cg.add(G(new THREE.BoxGeometry(2.6,.16,2.2),dark,0,.08,0),G(new THREE.BoxGeometry(2.6,.16,2.2),dark,0,2.5,0));
      for(let i=0;i<=6;i++)for(const z of[-1.05,1.05])if(!(z>0&&i>1&&i<5))cg.add(G(new THREE.CylinderGeometry(.05,.05,2.4,5),mat('#3a3a40'),-1.25+i*.416,1.3,z));for(const x of[-1.25,1.25])for(let i=1;i<5;i++)cg.add(G(new THREE.CylinderGeometry(.05,.05,2.4,5),mat('#3a3a40'),x,1.3,-1.05+i*.42));
      for(let i=0;i<4;i++)c.cdoor.add(G(new THREE.CylinderGeometry(.05,.05,2.3,5),mat('#5a5a62'),i*.4,1.06,0))});cg.add(c.cdoor);g.add(cg);A.solidB(...at(c,...c.cage),2.7,2.3,c.rot);
    c.who=A.person(D.who);scene.add(c.who);
    c.chest=A.chestModel(1.2);c.chest.position.set(c.k.chest[0],0,c.k.chest[1]);g.add(c.chest);c.glow=A.chestGlow();c.glow.position.copy(c.chest.position);c.glow.position.y=.06;g.add(c.glow);c.chest.userData.solid=A.solidC(...at(c,...c.k.chest),.7);
    // the horn tower and its lamp
    if(D.tower){const[tx,tz]=c.tower=c.k.tower,t=new THREE.Group(),foot=buildTower(A,c.id,c.tower,g);t.position.set(tx,0,tz);
      c.hornG=A.piece('camp-horn');c.hornG.position.set(0,4.55,.8);c.hornG.rotation.y=Math.PI/2;c.hornG.scale.setScalar(.85);t.add(c.hornG);g.add(t);A.solidC(...at(c,tx,tz),foot);
      // on watch: whoever flies or climbs in that land, or else the first of the gate guards. It stands back from the horn
      const lm=WATCH[c.id[0]]||D.packs[0].m[0];c.perch=[tx,tz-BESIDE_HORN];c.look=A.figure(1.2);c.lookModel=()=>{c.lookModel=null;A.enemyModel(c.look,lm,1.2,c.id[0])};scene.add(c.look);
      c.lamp=new THREE.Mesh(new THREE.CircleGeometry(2.1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff2a0',transparent:true,opacity:.34,depthWrite:false}));c.lamp.position.y=.12;g.add(c.lamp)}
    // the banner on its pole changes when the camp is won. The pole stands on the ground, just inside the right gatepost.
    // Both clear away as early as a tree in front of the camera, or the cloth fills the screen of a phone held sideways
    const top=c.k.top||4,px=W.in[1]+.36,pz=gz-1.05;g.add(G(new THREE.CylinderGeometry(.07,.1,top+2.5,6),pole,px,(top+2.5)/2,pz),G(new THREE.SphereGeometry(.13,8,6),pole,px,top+2.5,pz));A.solidC(...at(c,px,pz),.12);
    c.flag=G(new THREE.PlaneGeometry(1.7,1.1).translate(.88,0,0),A.seeThrough(new THREE.MeshLambertMaterial({color:'#c2382e',side:THREE.DoubleSide})),px,top+1.8,pz);g.add(c.flag);
    D.packs.forEach((q,i)=>{const[x,z]=at(c,...q.at),P=makePack({m:q.m,lead:q.lead,x,z,yaw:c.rot+q.face*Math.PI/180,reg:c.id[0],cap:q.cap,i,later:true});P.still=q.n==='Campfire crew';P.nap=q.nap;if(q.walk)P.path=q.walk.map(w=>at(c,...w));c.packs.push(P)});
    if(D.pools)makePools(c,D.pools);
    c.barrels=(D.barrels||[]).map(([x,z])=>{const m=barrel();g.add(m);const b={m,x0:x,z0:z};standUp(c,b);return b});
    c.beams=(D.beams||[]).map((q,i)=>makeBeam(c,q,i));
    if(D.lamps)makeLamps(c,D.lamps,D.hush||[]);if(D.heat)makeHeat(c,D.heat);
    SH.build(c,D);if(c.sh.length)c.packs.forEach(P=>P.hides=()=>SH.hides(c,P.x,P.z,me.x,me.z));
    // what never moves on its own is drawn in one go. That may be a few pictures later: what was added to it meanwhile stays as it is
    [g,cg,c.cdoor,c.boards,...c.steps?[c.steps]:[],...c.leaf].forEach(q=>{const now=new Set(q.children);inTurn(()=>fuse(q,[c.flag,c.glow,c.lamp,g.userData.pond,...q.children.filter(m=>!now.has(m))]))});
    sync(c)}
  // everyone who lives in a camp is drawn only while the student is near enough to see them. Until then nobody has been put in their place yet
  // where the freed one waits: beside the fire, on the side with the most open ground
  function byFire(c){const[fx,fz]=c.fireAt,voids=c.D.voids||[];let best=null;
    for(const r of[1.65,2,2.4])for(let i=0;i<16;i++){const a=.25-i*Math.PI/8,x=fx+Math.cos(a)*r,z=fz+Math.sin(a)*r;if(depth(c.k.poly,x,z)<1.2||inPool(c,x,z)||voids.some(([ax,az,bx,bz,q])=>{const l=(bx-ax)**2+(bz-az)**2||1,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/l));return Math.hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z)<q+.8}))continue;
      const[wx,wz]=at(c,x,z);let room=0;for(const w of[1.9,1.5,1.1,.8]){const q=A.pushOut(wx,wz,w);if(q&&Math.hypot(q[0]-wx,q[1]-wz)<.03){room=w;break}}
      const v=room*3-r*.4-(i>8?16-i:i)*.02;if(room&&(!best||v>best[0]))best=[v,x,z]}
    return best?[best[1],best[2]]:[fx+1.6,fz+.4]}
  function crew(c){const D=c.D,on=!c.away;c.packs.forEach(P=>P.far(!on));c.who.visible=on&&!D.wild;if(c.look)c.look.visible=on&&!D.done&&!c.off}
  /* The gate. open: the camp is paid for or won, so the student may go in. Then the gate itself still shuts a few seconds after they have left
     the gateway, like a house door (GATEWAY in realm-village.js), and F opens it again for nothing, from both sides. The way out at the back stays open.
     Whoever keeps a gate open (c.mine) tells the classmates, and it stands open for everybody who may go in.
     c.lent: only a classmate keeps it open. Then the packs notice this student once they are inside, not when they just walk past.
     bar: what is solid now. The two open leaves only are once the student is out of their place */
  const bar=c=>{c.door.forEach(A.dropSolid);c.door=c.open&&!c.shut?[]:[A.solidB(...at(c,0,c.gz),4.3,.5,c.rot)];c.leaf.forEach(p=>{p.userData.hard=false})};
  const unbar=c=>{c.shut=c.lent=false;c.left=0;bar(c)};
  function gate(c,dt,quiet){const[lx,lz]=local(c,me.x,me.z),near=Math.hypot(lx,lz-c.gz),loud=Math.max(0,1-Math.max(0,near-4)/26),theirs=!!(A.held&&A.held('g'+c.id));
    if(c.open&&!c.shut){
      for(const p of c.leaf){const{s,w,open:t,hard}=p.userData,q=p.position,a=-s*Math.cos(t),b=Math.sin(t);
        if(!hard&&offLeaf(lx,lz,q.x,q.z,a,b,w)>.65){p.userData.hard=true;c.door.push(A.solidB(...at(c,q.x+a*w/2-s*Math.sin(t)*.08,q.z+b*w/2),w,.16,c.rot+s*t))}}
      // it stays open for a pack that is out after the student, and as long as a classmate keeps it open
      if(near<GATEWAY.r||c.packs.some(P=>!P.gone&&P.st!=='idle')){c.left=0;c.mine=true}
      else{if(!quiet&&(c.left+=dt)>GATEWAY.wait)c.mine=false;if(!c.mine){if(theirs)c.lent=true;else{c.shut=true;bar(c)}}}}
    else if(c.open&&theirs){unbar(c);c.lent=true}
    else c.mine=false;
    const wide=c.open&&!c.shut;if(wide&&c.wide===false)A.hear('gate',loud);c.wide=wide;
    c.leaf.forEach((p,i)=>{const w=wide?p.userData.s*p.userData.open:0,was=Math.abs(p.rotation.y);p.rotation.y+=(w-p.rotation.y)*Math.min(1,dt*3);if(!i&&!wide&&was>.2&&Math.abs(p.rotation.y)<=.2)A.hear('gateshut',loud)})}
  // the shut gate the student may open: close, right at it, or a little further off
  const gateHere=far=>{for(const c of camps)if(c.built&&c.open&&c.shut){const[x,z]=local(c,me.x,me.z);if(Math.abs(x)<2.4&&Math.abs(z-c.gz)<far)return['Open the gate',()=>{unbar(c);return null}]}return null};
  function sync(c){const D=A.data().story.camps[c.id];if(!c.built||!D)return;
    // monsters that move back in wait until the student has left, so nobody is shut in with them
    c.late=!!(D.wild&&!D.paid&&c.D&&c.D.done&&Math.hypot(c.x-me.x,c.z-me.z)<c.r+25);if(c.late)return;c.D=D;
    c.packs.forEach((P,i)=>{const v=!D.packs[i].gone;if(P.gone===v||P.gone===undefined){P.home()}P.gone=!v;P.show(v)});
    const open=D.paid||D.done;if(open!==c.open){c.shut=c.open===undefined;c.left=0}c.open=open;bar(c);c.hole.solid&&A.dropSolid(c.hole.solid);c.hole.solid=open?null:A.solidB(...at(c,c.hole.x,c.hole.z),3.6,.5,c.rot+c.hole.rot);c.boards.visible=!open;if(c.steps)c.steps.visible=open;
    c.horn=false;if(c.hot)c.hot=0;c.flag.material.color.set(D.done?'#3f9a4a':'#c2382e');c.chest.userData.open=D.done&&!D.chest;c.glow.visible=D.done&&D.chest;
    if(c.look)c.lamp.visible=!D.done&&!c.off;crew(c);if(D.done)c.off=false;if(c.hornG)c.hornG.visible=!c.off;GO.sync(c)}
  const inside=(x,z,pad)=>camps.find(c=>Math.hypot(c.x-x,c.z-z)<c.r+2+(pad||0)&&depth(c.k.poly,...local(c,x,z))>-(pad||0));

  /* ---------- story characters and things to touch ---------- */
  const things=new Map(),DYE={red:[2.1,.36,.3],green:[.35,1.3,.48],white:[2.5,2.15,2.3],black:[.24,.21,.26]};
  // handwriting nobody can read from here: L lines of pen strokes, w x h meters. last: the color of the bottom line, '' leaves it empty
  function script(w,h,L,ink,last){const W=256,H=Math.round(W*h/w),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),R=A.seed(L*7+3);x.lineCap=x.lineJoin='round';const gap=H/L;
    for(let i=0;i<L;i++){const low=i===L-1&&last!==undefined;if(low&&!last)continue;x.strokeStyle=low?last:ink;x.lineWidth=low?6:4;const y=gap*(i+.6),end=W*(i%3===2?.62+R()*.15:.86+R()*.08);let u=W*.06;
      while(u<end){const n=2+Math.floor(R()*5);x.beginPath();x.moveTo(u,y);for(let k=0;k<n;k++){const a=gap*(R()<.25?.42:.2);x.bezierCurveTo(u+3,y-a*1.5,u+9,y-a*1.2,u+8,y);u+=9;if(u>end)break}if(R()<.3)x.quadraticCurveTo(u,y+gap*.3,u-7,y+gap*.26);x.stroke();u+=13}}
    const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:Object.assign(new THREE.CanvasTexture(c),{colorSpace:THREE.SRGBColorSpace}),transparent:true,depthWrite:false}));return q}
  const VOID=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  // most places in the story are a short walk from a node; real: out in the open, at its true place on the map
  const whereIs=s=>(s.real?A.W2:A.spotAt)(s.x,s.y);
  function makeThing(s){const[x,z]=whereIs(s),y=A.heightAt(x,z),g=new THREE.Group(),T={s,x,z,g,solids:[],r:1.7};g.position.set(x,y,z);scene.add(g);
    if(s.kind==='npc'){const F=A.person(s.who);g.add(F);if(s.who.mon)T.own=F;const L=T.name=overHead(sign(s.label,'','#ffd96a',2.6),2.6);g.add(L);T.r=2.3;const o=A.solidC(x,z,.4);o.soft=true;T.solids.push(o)}   // soft: not everybody has them there, so villagers don't plan around them, they step aside (realm-walkers.js)
    else if(s.kind==='mon'){const c=A.figure(s.big?2:1.4);A.enemyModel(c,s.mon,s.big?2:1.4,'g');g.add(c);T.mon=c}
    else if(s.kind==='void'){const d=new THREE.Mesh(new THREE.CircleGeometry(3.6,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff'}));d.position.y=.12;g.add(d);T.puffs=[];for(let i=0;i<14;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:VOID,transparent:true,depthWrite:false,opacity:.9})),a=i/14*6.28;q.position.set(Math.sin(a)*2.9,1+Math.random(),Math.cos(a)*2.9);q.scale.setScalar(2.6+Math.random()*1.6);g.add(q);T.puffs.push(q)}T.r=4.7;T.solids.push(A.solidC(x,z,3.6))}
    else if(s.kind==='print'){const dir=s.to?Math.atan2(s.to[0]-s.x,s.to[1]-s.y):0;for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(.2,10).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#f4ecd8',transparent:true,opacity:.85,depthWrite:false}));p.scale.set(.7,1,1.3);p.rotation.y=dir;const f=i*.75-.6,sd=i%2?.24:-.24;p.position.set(Math.sin(dir)*f+Math.cos(dir)*sd,.1,Math.cos(dir)*f-Math.sin(dir)*sd);p.position.y=A.heightAt(x+p.position.x,z+p.position.z)-y+.1;g.add(p)}}
    else if(s.kind==='cellar'){real(g,'side-cellar',{s:.9,at:[0,-.05,0]});T.r=2.15;T.solids.push(A.solidB(x,z,2.3,2.1,0))}
    else if(s.kind==='flame'){T.r=0;real(g,'camp-firestand',{s:1.15});const f=flame();f.position.y=1;f.scale.setScalar(1.15);g.add(f);T.solids.push(A.solidC(x,z,.6));const L=sign('A flame that never dies','','#ffd96a',3);L.position.y=3;g.add(L)}
    else if(s.kind==='fold'){T.r=0;const F=A.person(A.data().story.camps.g2.who);F.position.set(5,A.heightAt(x+5,z+1)-y,1);g.add(F);T.who=[x+5,z+1,'hazel','Hazel'];const m=markOver('!');m.position.x=5;m.position.z=1;m.position.y+=F.position.y;g.add(m);const L=sign('Hazel’s fold','','#ffd96a',3);L.position.set(0,3.4,0);g.add(L);
      const rails=[];for(let i=0;i<14;i++){const a=i/14*6.28+.2;if(Math.abs(wrap(a-1.6))<.35)continue;const X=Math.sin(a)*4.4,Z=Math.cos(a)*4.4;rails.push([X,A.heightAt(x+X,z+Z)-y-.08,Z,a]);T.solids.push(A.solidB(x+X,z+Z,2,.25,a))}
      real(g,'pc-fence',{then:e=>{const q=new THREE.InstancedMesh(e.geometry,e.material,rails.length),o=new THREE.Object3D();rails.forEach(([a,b,c,r],i)=>{o.position.set(a,b,c);o.rotation.y=r;o.scale.set(.93,.8,.8);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.castShadow=q.receiveShadow=true;e.parent.add(q);e.removeFromParent()}});
      T.mark=sign('This one?','','#ffd96a',1.7);T.mark.visible=false;g.add(T.mark);
      T.sheep=[0,1,2,3,4].map(i=>{const w=i===s.wolf,q=new THREE.Group(),a=i/5*6.28,S={q,x:Math.sin(a)*2.1,z:Math.cos(a)*2.1,yaw:a*2,w,t:Math.random()*6,down:0};g.add(q);
        real(q,w?'side-wolfsheep':'side-sheep',{col:[1.35,1.33,1.3],then:e=>rigSheep(THREE,S,e)});return S})}
    else if(s.kind==='bell'){T.r=0;const whole=true;real(g,'maze-t-bellframe',{whole});const b=new THREE.Group();b.position.set(0,2.5,.06);real(b,'maze-t-bell',{whole,col:DYE[s.name],s:1.3,at:[0,-1.11,0]});real(b,'maze-t-clapper',{whole,s:.62,at:[0,-1.24,0]});g.add(b);T.bell=b;if(s.on)T.swing=2.5;T.solids.push(A.solidC(x,z,.55),A.solidC(x-1,z,.25),A.solidC(x+1,z,.25))}
    else if(s.kind==='glint'){T.r=0;const m=new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,depthWrite:false,side:THREE.DoubleSide});T.glint=new THREE.Group();T.glint.visible=false;for(let i=0;i<2;i++){const q=new THREE.Mesh(new THREE.CircleGeometry(.5,4),m);q.scale.set(.28,1,1);q.rotation.z=i*Math.PI/2;T.glint.add(q)}T.glint.position.set(-.17,.95,.1);g.add(T.glint);real(g,'side-sandmound',{col:[1.35,1.3,1.25],at:[0,-.05,0]})}
    else if(s.kind==='spire'){T.r=0;real(g,'side-spire');
      T.bell=new THREE.Group();T.bell.position.y=5.95;for(const[u,v,z]of[[-.42,-.1,.62],[.05,.2,.8],[.45,-.12,.52]])real(T.bell,'maze-t-bell',{col:s.on?[2.8,1.9,.55]:[.62,.66,.74],s:z,at:[u,-.853*z,v]});if(s.on){const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:'#ffd873',transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.setScalar(4);h.position.y=5.4;g.add(h)}g.add(T.bell);T.solids.push(A.solidC(x,z,1.7));T.reach=3.2}
    else if(s.kind==='mirror'){T.r=0;real(g,'side-mirror',{s:1.15,col:[1.35,1.35,1.35]});T.shine=G(new THREE.PlaneGeometry(.39,1.72),new THREE.MeshBasicMaterial({map:glowTex(),color:'#ffffff',transparent:true,opacity:.75,depthWrite:false}),0,2.09,.195);T.shine.rotation.z=-.5;T.shine.castShadow=false;g.add(T.shine);T.solids.push(A.solidB(x,z,2.5,.7,0));T.reach=2.4}
    else if(s.kind==='post'){T.r=0;g.add(lampPost(s.on));if(s.on){const q=new THREE.Mesh(new THREE.PlaneGeometry(7.5,7.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex(),color:'#ffcf80',transparent:true,opacity:.4,depthWrite:false}));q.position.y=.1;g.add(q)}T.solids.push(A.solidC(x,z,.32));T.reach=2.4}
    else if(s.kind==='book'){T.r=0;real(g,s.on||s.id==='book'?'camp-lectern':'side-stand');T.solids.push(A.solidC(x,z,.6));T.reach=2.4}
    else if(s.kind==='words'){T.r=0;real(g,'side-frozenwords');const q=script(.86,1.02,5,'#17406b');q.position.set(.08,.78,.6);q.rotation.x=.05;g.add(q);T.solids.push(A.solidB(x,z,2.8,1.6,0));T.reach=2.6}
    else if(s.kind==='flag'){T.r=0;real(g,'side-flag',{at:[0,-.04,0]});const c=new THREE.Group(),f=flame();c.position.set(-1.35,A.heightAt(x-1.35,z+1)-y,1);c.add(f);real(c,'campfire');f.position.y=.12;f.scale.setScalar(.8);g.add(c);T.solids.push(A.solidC(x,z,.7),A.solidC(x-1.35,z+1,.6))}
    else if(s.kind==='hearth'){T.r=0;real(g,'campfire',{s:1.1});const f=flame();f.position.y=.14;f.scale.setScalar(.9);g.add(f);T.solids.push(A.solidC(x,z,.65))}
    else if(s.kind==='mitten'){T.r=0;real(g,'side-mitten',{s:1.4,at:[0,-.03,0],yaw:.5});T.reach=2.4}
    else if(s.kind==='sheet'){T.r=0;real(g,'side-pages',{s:1.15,col:[2,2.1,2.3],yaw:(s.x*7)%3});T.reach=2}
    else if(s.kind==='lastline'){T.r=0;const col={light:'#c98a10',water:'#2f74c8',wind:'#2f9a44'}[s.el];real(g,'maze-a-tablet',{s:2.4,col:[1.1,1.1,1.1]});
      // seven lines, the way a hand writes them, and a gap at the bottom until the student has filled it
      const q=script(1.7,2.5,8,'#2c2838',col||'');q.position.set(0,2.35,.1);g.add(q);T.solids.push(A.solidB(x,z,2.7,1.5,0));T.reach=3}
    else if(s.kind==='track'){T.r=0;const[u,v]=s.to?A.W2(...s.to):[x,z+1],a=Math.atan2(u-x,v-z),L=Math.hypot(u-x,v-z),step=s.w==='small'?.34:.72,m=new THREE.MeshBasicMaterial({color:'#5d7d98',transparent:true,opacity:.8,depthWrite:false}),pale=new THREE.MeshBasicMaterial({color:'#9db6c9',transparent:true,opacity:.6,depthWrite:false}),
        lay=(q,f,d,rx)=>{q.rotation.y=a;q.position.set(Math.sin(a)*f+Math.cos(a)*d,0,Math.cos(a)*f-Math.sin(a)*d);q.position.y=A.heightAt(x+q.position.x,z+q.position.z)-y+.1;g.add(q)};
      for(let f=0,i=0;f<L-.1;f+=step,i++){const sd=i%2?1:-1,sm=s.w==='small',q=new THREE.Mesh(new THREE.CircleGeometry(sm?.12:.19,10).scale(.62,1.15,1).rotateX(-Math.PI/2),s.w==='one'&&i%2?pale:m);lay(q,f,sd*(sm?.13:.21));
        if(s.w==='stick'&&i%2)lay(new THREE.Mesh(new THREE.CircleGeometry(.075,8).rotateX(-Math.PI/2),m),f+.1,.52)}
      if(s.w==='drag')for(let f=0;f<L;f+=.5)lay(new THREE.Mesh(new THREE.PlaneGeometry(.09,.55).rotateX(-Math.PI/2),m),f+.25,-.36)}
    if(s.mark)g.add(T.dot=markOver(s.mark));if(s.kind==='npc')T.who=[x,z,s.id,s.label,T];else if(s.hot&&s.kind==='void'){T.dot=sign('!','','#ffd23a',1);T.dot.position.y=2.4;T.dot.scale.set(2.2,.45,1);g.add(T.dot)}
    return T}
  // only the sign changes; the person stays
  function remark(T,k){k=k||'';if((T.s.mark||'')===k)return;if(T.dot){T.g.remove(T.dot);T.dot.material.dispose();T.dot=null}T.s.mark=k;if(k)T.g.add(T.dot=markOver(k))}
  function syncThings(){const S=A.data().story,want=new Map(S.spots.map(s=>[s.id+(s.kind==='npc'?s.label+(s.who.mon?s.who.mon.el:''):s.hot?'*':'')+(s.on?'+':''),s]));
    for(const[k,T]of things)if(!want.has(k)&&!k.startsWith('free-')){scene.remove(T.g);T.solids.forEach(A.dropSolid);things.delete(k)}
    for(const[k,s]of want)if(!things.has(k))things.set(k,makeThing(s));else if(s.kind==='npc')remark(things.get(k),s.mark)
    // people the student freed come to live in the village
    S.npc.forEach(q=>{const id='free-'+q.k,k=id;if(things.has(k))return remark(things.get(k),q.mark);const n=A.NODE.g0;things.set(k,makeThing({id,kind:'npc',mark:q.mark,who:q.who,label:q.k==='miller'?'Bram':'Hazel',x:n.x+(q.k==='miller'?-20:40),y:n.y+(q.k==='miller'?14:-12)}))});
    for(const k of[...things.keys()])if(k.startsWith('free-')&&!S.npc.some(q=>'free-'+q.k===k)){const T=things.get(k);scene.remove(T.g);T.solids.forEach(A.dropSolid);things.delete(k)}}

  /* ---------- the marker for the next step ---------- */
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,40,12,1,true),new THREE.MeshBasicMaterial({color:'#ffd96a',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));scene.add(beam);
  const box=document.createElement('div');box.className='next';box.innerHTML='<i>➤</i><div><b></b><em></em><span></span></div>';document.querySelector('.hud').appendChild(box);
  const css=document.createElement('style');css.textContent='.next{position:absolute;left:12px;top:12px;max-width:min(300px,46vw);display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:rgba(12,16,28,.72);border:1px solid rgba(255,217,106,.55);font:600 13px system-ui,sans-serif;text-shadow:0 1px 3px #000}.next b{display:block;color:#ffd96a}.next span{opacity:.92}.next em{display:none;font-style:normal}.next i{font-style:normal;font-size:20px;color:#ffd96a;display:inline-block;flex:none}.next.new{animation:nextNew 1.1s ease-out}@keyframes nextNew{0%,55%{background:rgba(150,112,10,.92);border-color:#ffd96a}}@media(prefers-reduced-motion:reduce){.next.new{animation:none}}@media(max-width:600px){.next{font-size:12px;padding:6px 9px}}@media(max-height:460px){.next{max-width:36vw}.next:not(.do){pointer-events:auto;cursor:pointer}.next:not(.do):not(.open) span{display:none}.next:not(.do):not(.open) em:not(:empty){display:block}.next:not(.do):not(.open) b::after{content:"\\00a0▾"}.next.open:not(.do){max-width:46vw}}';document.head.appendChild(css);
  const place=()=>{let full=false;try{full=innerHeight>=parent.innerHeight-2}catch(e){}box.style.top=full?'56px':''};place();addEventListener('resize',place);   // full screen has its own button in that corner
  // a sideways phone has room for the title only, and in a camp for the count (em): a tap on the box opens the clue, another one closes it
  const clue=v=>{box.classList.toggle('open',v);try{parent.document.body.classList.toggle('rl-clue',v)}catch(e){}};clue(false);box.addEventListener('click',()=>clue(!box.classList.contains('open')));
  let next=null;
  // n.go: a kind of thing instead of a place (chop, mine, pick, bench, fire); the marker stands on the nearest one
  // back: every monster of the kind a step asks for was just beaten; the marker stands where the first one returns, and the line counts down to it
  // hard: the level of the monster it leads to, when that is too strong for the team and nothing easier will do
  const line=()=>{const s=Math.ceil((next.back||0)/1000);return next.n.d+(s>0?` · back in ${s/60|0}:${String(s%60).padStart(2,'0')}`:'')+(next.hard?` · Careful: level ${next.hard}, your team is level ${A.data().story.lv}`:'')};
  function aimNext(){const n=next.n,q=n.go&&A.guide&&A.guide(n.go),k=camps.find(c=>A.NODE[c.id].x===n.x&&A.NODE[c.id].y===n.y),[x,z]=q||(k?A.doorAt(A.NODE[k.id]):whereIs(n));next.x=x;next.z=z;next.back=q&&q[2];next.hard=q&&q[3];if(!shown)box.querySelector('span').textContent=line();const b=A.overBoss(x,z);beam.position.set(b?b.x:x,A.heightAt(x,z)+(b?27.4:20),b?b.z:z)}   // over a land's boss the light ends above its head
  // do: a step of gathering or crafting. Its line is short and says how much is missing, so it also shows on a phone
  function setNext(n){const fresh=next&&(next.n.n!==n.n||next.n.d!==n.d);next={n,t:0};aimNext();if(shown)return;box.classList.toggle('do',!!n.go);box.querySelector('b').textContent=n.n;if(fresh){box.classList.remove('new');void box.offsetWidth;box.classList.add('new')}}

  // inside a camp the same corner shows the camp's own goal
  let shown='';const tell=t=>{const k=t?t.n+'|'+t.d+'|'+t.s:'';if(k===shown||!next)return;const fresh=!!t!==!!shown;shown=k;const n=t||next.n;box.classList.toggle('do',!t&&!!n.go);box.querySelector('b').textContent=n.n;box.querySelector('em').textContent=t&&t.s||'';box.querySelector('span').textContent=t?t.d:line();if(fresh){box.classList.remove('new');void box.offsetWidth;box.classList.add('new')}};
  function update(){const S=A.data().story;setNext(S.next);camps.forEach(sync);syncThings()}
  // back to the gate after a lost fight
  // far enough back that no gate guard can see the student there (VIEW), so a lost fight isn't followed by the same one at once
  function toGate(id){const c=camps.find(q=>q.id===id);if(!c)return;if(!c.built)build(c);A.moveTo(...at(c,0,c.k.poly[0][1]+4.6),c.rot+Math.PI);restLamps(c);c.packs.forEach(P=>P.home());c.barrels.forEach(b=>standUp(c,b));c.wait=1.2;GO.reset(c)}

  // the camp chest, once the camp is won: what the student can open here, or null
  // work: how far off the student's own work is (gather.mine). Only somebody who is nearer than that gets the F button
  function use(work=9){const g=gateHere(1.7);if(g)return g;
    for(const c of camps)if(c.built&&c.D.done&&c.D.chest){const[x,z]=at(c,c.chest.position.x,c.chest.position.z);if(Math.hypot(x-me.x,z-me.z)<2.4)return['Open the chest',()=>B.campChest(c.id)]}
    // the cage opens by hand; while a pack is left, it says who has the key
    for(const c of camps)if(c.built&&c.open&&!c.wait&&!c.D.done){const[x,z]=at(c,...c.cage);if(Math.hypot(x-me.x,z-me.z)<2.6)return['Open the cage',()=>{const m=B.campWon(c.id);return m?{msg:m}:null}]}
    // what belongs to the goal comes before a pack that waits for the student: beside it nobody could open a cage
    const go=GO.here(camps);if(go)return go;
    for(const c of camps)if(c.built&&c.open&&!c.D.done&&inside(me.x,me.z,.5)===c)for(const P of c.packs)if(!P.gone&&P.waits)return['Start the fight',P.start];
    const q=kickable();if(q)return['Kick the barrel',()=>kick(q)];
    const b=bowlHere();if(b)return['Light the fire bowl',()=>kindle(b)];
    const p=postHere();if(p)return['Light the lamp',()=>light(p)];
    const v=SH.here(camps);if(v)return['Turn the wheel',()=>SH.turn(v)];
    const w=lampHere();if(w)return['Turn the lamp on: '+w.c.D.packs[w.i].n,()=>dazzle(w)];
    for(const T of things.values())if(T.s.kind==='flame'&&!T.s.on&&Math.hypot(T.x-me.x,T.z-me.z)<2.4)return['Take a flame',()=>{const r=B.touch('flame');if(r&&r.carry)C.p=1;return r}];
    for(const T of things.values())if(T.s.use&&!T.s.on&&Math.hypot(T.x-me.x,T.z-me.z)<T.reach)return[T.s.use,()=>B.touch(T.s.id)];
    for(const T of things.values()){if(T.s.use)continue;if(!T.bell&&!(T.glint&&T.glint.visible)||Math.hypot(T.x-me.x,T.z-me.z)>2.4)continue;
      if(T.glint)return['Dig it out',()=>B.touch(T.s.id)];if(!T.s.on)return['Ring the '+T.s.name+' bell',()=>{T.swing=2.5;rung={k:T.s.name,till:Date.now()+3000};return B.touch(T.s.id)}]}
    // people come last, so nobody who stands beside a thing takes its key. Where two stand together, the one with a sign goes first
    let who=null,best=9;for(const T of things.values())if(T.who){const d=Math.hypot(T.who[0]-me.x,T.who[1]-me.z),v=d-({'!':6,'?':6,talk:3}[T.s.mark]||0);if(d<2.4&&d<work&&v<best){best=v;who=T.who}}
    if(!who)return gateHere(GATEWAY.r);
    return['Talk to '+(who[3]==='Guest'?'the guest':who[3]),()=>{if(who[4])who[4].talk=true;return B.touch(who[2])}]}

  /* ---------- a flame carried by hand (The Cold Forge) ----------
     The wind comes every 7 seconds, with a second of warning. Walking in it or running at any time shrinks the flame. */
  const C={p:1,g:null},FLAME=p=>.17+p*.2;let rung=null;
  function carry(dt,now,speed,quiet){const T=[...things.values()].find(q=>q.s.kind==='flame'),on=!!(T&&T.s.on);if(!C.g){if(!on)return;C.g=flame();scene.add(C.g);C.box=document.createElement('div');C.box.className='flm hudbar';C.box.innerHTML='<b>Flame</b><u><i></i></u><span></span>';document.querySelector('.hud').appendChild(C.box);
      C.dust=[];for(let i=0;i<18;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(1.5,.03,.03),new THREE.MeshBasicMaterial({color:'#f4e6d4',transparent:true,opacity:0,depthWrite:false}));q.userData={o:i/18,a:(i*37%18)/18,y:.4+(i%6)*.4};scene.add(q);C.dust.push(q)}}
    C.g.visible=on;C.box.style.display=on?'':'none';if(!on){C.dust.forEach(q=>q.visible=false);C.t=0;C.p=1;return}
    if(!quiet)C.t=(C.t||0)+dt;const u=C.t%7,blow=u>4.6,warn=u>3.6&&!blow;
    if(!quiet){if(speed>RUN)C.p-=dt*.3;if(blow&&speed>.6)C.p-=dt*.55;else if(speed<=RUN)C.p=Math.min(1,C.p+dt*.06)}
    const y=A.heightAt(me.x,me.z)+me.jy;C.g.position.set(me.x+Math.sin(me.yaw)*.46,y+1.06,me.z+Math.cos(me.yaw)*.46);C.g.scale.setScalar(FLAME(C.p));C.g.rotation.z=blow?-.5:0;
    C.box.querySelector('i').style.width=Math.max(0,C.p*100)+'%';C.box.querySelector('span').textContent=blow?'Stand still!':warn?'The wind is coming':'Walk, don’t run';
    for(const q of C.dust){const w=q.userData;w.o=(w.o+dt*(blow?.9:.3))%1;q.visible=true;q.position.set(me.x+9-w.o*18,y+w.y,me.z-6+w.a*12);q.material.opacity=blow?.7:warn?.25:0}
    if(C.p<=0){C.p=1;const r=B.touch('flamelost');if(r&&r.msg)say(r.msg,4200)}}

  const SIGHT=165;   // a camp stands from this far on, where the haze still hides most of it, so it never appears in front of a student
  function step(dt,now,speed){const S=A.data().story,quiet=A.tied();
    beam.visible=!!next&&!next.n.look&&!shown&&Math.hypot(next.x-me.x,next.z-me.z)>5;const task=GO.hud(camps);tell(task);if(next){if(next.n.go&&(next.t+=dt)>.5){next.t=0;aimNext()}beam.material.opacity=.16+Math.sin(now*.003)*.06;box.firstChild.style.display=next.n.look&&!task?'none':'';const[ax,az]=task?task.to||[next.x,next.z]:[next.x,next.z],a=Math.atan2(ax-me.x,az-me.z);box.firstChild.style.transform='rotate('+(-(a-A.camYaw())*180/Math.PI+90).toFixed(0)+'deg)'}
    {const q=quiet?null:kickable();aim.visible=!!q;if(q){aim.position.set(q.x,A.heightAt(q.x,q.z),q.z);aim.rotation.y=q.a}}
    for(let i=booms.length;i--;){const b=booms[i],t=b.t+=dt,k=Math.min(1,t/.6),m=t/1.6,e=1-(1-k)**3;if(m>=1){scene.remove(b.g);for(const q of b.g.children)q.material.dispose();booms.splice(i,1);continue}
      for(const q of b.g.children){const[x,y,z]=q.userData.d,w=q.material;
        if(q.userData.k==='smoke'){q.position.set(x*(1+m*1.6),y*(.4+m*2.6),z*(1+m*1.6));q.scale.setScalar(1.4+m*2.2);w.opacity=Math.min(1,m*6)*.85*(1-m);w.rotation+=dt*.3}
        else if(q.userData.k==='fire'){q.position.set(x*e*1.7,y*e*1.9,z*e*1.7);q.scale.setScalar(.9+e*1.9);w.opacity=Math.min(1,t*22)*(1-k*k)}
        else if(q.userData.k==='flash'){q.scale.setScalar(3+t*20);w.opacity=Math.max(0,1-t/.16)}
        else{q.position.set(x*t,Math.max(-.5,y*t-7*t*t),z*t);q.scale.setScalar(.2);w.opacity=Math.max(0,1-t/.9)}}}
    carry(dt,now,speed,quiet);
    if(!quiet)tide.t=(tide.t+dt)%TIDE_T;const wet=camps.find(c=>c.built&&c.pools&&!c.D.done&&Math.hypot(c.x-me.x,c.z-me.z)<c.r+9);if(wet||tide.box)tideBox(wet);
    ridge(dt,now,quiet);
    let one=waitingTurns()>0||turnDone();   // one new camp at a time, unless the student is about to walk in
    for(const c of camps){const d=Math.hypot(c.x-me.x,c.z-me.z);if(!c.built){if(d<Math.min(SIGHT,A.reach()+c.r)&&(A.NODE[c.id].seen||A.NODE[c.id].open)&&(!one||d<c.r+20)){one=true;build(c);turnUsed();if(d<c.r+3&&inside(me.x,me.z,1))toGate(c.id)}else continue}   // a camp found late never shuts the student in
      if(c.g.visible!==(d<SIGHT)){c.g.visible=d<SIGHT}
      if(d<Math.min(130,A.reach())){for(const P of c.packs)if(P.model)P.model();if(c.lookModel)c.lookModel()}   // its monsters' models: they are drawn from 90 m on (crew)
      if(!!c.dim!==(d>95)){c.dim=d>95;c.g.traverse(o=>{if(!o.isMesh)return;if(c.dim){if(o.castShadow){o.userData.cast=true;o.castShadow=false}}else if(o.userData.cast)o.castShadow=true})}   // far away only the walls count: no shadows
      if(c.away!==d>90&&c.D){c.away=d>90;crew(c)}
      GO.near(c,d<=90);if(d>90){c.mine=false;if(c.open&&!c.shut){c.shut=true;c.wide=false;bar(c);c.leaf.forEach(p=>{p.rotation.y=0})}c.packs.forEach(P=>{if(P.st==='back')P.home()});if(c.shown){NIGHT.off('camp');c.shown=false}if(c.frosted){FROST.off('camp');c.frosted=false}continue}if(c.late&&d>c.r+26)sync(c);const D=c.D;c.wait=Math.max(0,(c.wait||0)-dt);if(c.pools)flow(c,now);if(c.beams.length)sweep(c,dt,quiet);if(c.lamps)night(c,dt,now,quiet);if(c.heat)chill(c,dt,now,quiet);if(c.sh.length||c.voids.length)SH.step(c,dt,now,quiet);GO.step(c,dt,now,quiet);
      gate(c,dt,quiet);c.flag.rotation.y=Math.sin(now*.002)*.2;
      const door=D.done?-1.9:0;c.cdoor.rotation.y+=(door-c.cdoor.rotation.y)*Math.min(1,dt*3);
      const w=D.done?at(c,...(c.rest=c.rest||byFire(c))):at(c,...c.cage);c.who.position.set(w[0],c.h+(D.done?0:c.floor),w[1]);
      if(D.done||quiet||c.blast){for(const P of c.packs)if(!P.gone)P.step(0,now,0);if(c.blast)blast(c,dt);continue}
      const[lx,lz]=local(c,me.x,me.z),inC=depth(c.k.poly,lx,lz)>-.5,left=c.packs.map((P,i)=>P.gone?-1:i).filter(i=>i>=0),raid=c.open&&!c.wait&&(!c.shut&&!c.lent||inC||left.some(i=>/alert|chase/.test(c.packs[i].st)));   // nobody notices a student behind the shut gate, or outside one that a classmate holds open
      // the lamp of the lookout sweeps the yard
      if(c.look){c.look.position.set(...(q=>[q[0],c.h+4.6,q[1]])(at(c,...c.perch)));if(!c.off&&left.length){const [mx,mz,ax,az]=c.k.lamp||[0,0,c.r*.52,c.r*.55],px=mx+Math.sin(now*.00052)*ax,pz=mz+Math.cos(now*.00037+1)*az;c.lamp.position.x=px;c.lamp.position.z=pz;
        const M=c.look.userData.model;if(M){const[wx,wz]=at(c,px,pz);M.yaw+=wrap(Math.atan2(wx-c.look.position.x,wz-c.look.position.z)-M.yaw)*Math.min(1,dt*3);A.modelAnim(M,'pose',1);A.modelTurn(M,dt);M.mx.update(dt)}   // the lookout follows its own light
        
          const lit=raid&&!A.peace()&&!A.covered()&&inC&&Math.hypot(lx-px,lz-pz)<2.1;c.hot=lit?c.hot+dt:Math.max(0,c.hot-dt*2);c.lamp.material.color.set(c.hot>.05?'#ff8a5a':'#fff2a0');
          if(c.hot>.6&&!c.horn){c.horn=true;say('The horn sounds! The whole camp is coming.',3200);left.forEach(i=>c.packs[i].alert())}
          if(raid&&!c.horn&&Math.hypot(lx-c.tower[0],lz-c.tower[1])<2){c.off=true;c.hornG.visible=false;c.look.visible=c.lamp.visible=false;if(c.goal&&c.goal.t.k==='runner')B.campGoal(c.id,'off');say('You climb up and take the horn. No one will hear a thing.',3200)}}}
      // the watch lamps
      if(c.beams.length&&left.length){const lit=raid&&!A.peace()&&!A.covered()&&inC&&c.beams.some(b=>b.on<0&&litBy(b,lx,lz));c.hot=lit?c.hot+dt:Math.max(0,c.hot-dt*2);if(c.hot>.42&&!c.horn){c.horn=true;c.packs.forEach(P=>P.blind=false);say('The light has found you! The whole camp is coming.',3200);left.forEach(i=>c.packs[i].alert())}}
      // the one that got away has reached the alarm (realm-campgoals.js). It runs right after a battle, so the camp sets out when the quiet seconds are over
      if(c.call&&!A.peace()&&!A.covered()){c.call=false;c.horn=true;left.forEach(i=>c.packs[i].alert())}
      for(const b of c.barrels)if(b.v)roll(c,b,dt);if(A.tied())break;
      const leash=(x,z)=>Math.hypot(c.x-x,c.z-z)<c.r+5;
      if(A.covered()){const far=P=>Math.hypot(P.x-me.x,P.z-me.z);for(const i of left){const P=c.packs[i];P.behind=left.some(j=>{const Q=c.packs[j];return j!==i&&Q.st==='chase'&&far(Q)<far(P)&&Math.hypot(Q.x-P.x,Q.z-P.z)<1.8})}}   // several of them don't stand in each other
      for(const i of left){const P=c.packs[i],hit=P.step(dt,now,raid?speed:0,leash);if(!raid){if(P.st==='alert'||P.st==='chase'){P.home();P.bang.visible=false}continue}
        // a pack that gave chase fights wherever it catches the student. One that hasn't noticed can only be surprised from inside, never through the wall
        if(hit&&(inC||hit==='face')){const many=c.horn&&left.length>1,r=B.campFight(c.id,many?left:[i],many?'horn':P.blind?'dazzle':c.lamps&&!inLight(c,P)?'dark':c.heat&&c.warm<NUMB?'cold':hit);if(r&&r.ok){A.freeze();GO.drop();c.packs.forEach(q=>q.home());break}else{P.home();P.cd=4;if(r&&r.msg)say(r.msg)}}}
      if(c.horn&&!left.some(i=>/alert|chase/.test(c.packs[i].st)))c.horn=false;}   // everyone gave up
    const tagFar=Math.max(5.5,A.camera?A.camera.position.distanceTo(tagAt.set(me.x,A.heightAt(me.x,me.z)+1.6,me.z)):0);
    for(const[k,T]of things){const d=Math.hypot(T.x-me.x,T.z-me.z);T.g.visible=d<110;if(d>60){T.on=false;continue}tagSize(T.name,tagFar);tagSize(T.dot,tagFar);
      if(T.bell){T.swing=Math.max(0,(T.swing||0)-dt);T.bell.rotation.x=Math.sin(now*.009)*.5*Math.min(1,T.swing)}if(T.glint){T.glint.visible=seaLevel(tide.t)<.3;T.glint.rotation.y=now*.002;T.glint.scale.setScalar(.8+Math.sin(now*.006)*.25)}
      if(T.shine)T.shine.position.x=Math.sin(now*.0011)*.3;if(T.s.kind==='spire')T.swing=T.s.on?1:.35;if(T.puffs)T.puffs.forEach((q,i)=>{q.position.y=1.1+Math.sin(now*.0012+i)*.5});if(T.dot)T.dot.position.y+=Math.sin(now*.005)*.003;
      // Dot, who has a model of her own: like the villagers she turns to the student only while they talk
      if(T.own){const M=T.own.userData.model;if(d>5.5)T.talk=false;if(M){M.yaw+=wrap((T.talk?Math.atan2(me.x-T.x,me.z-T.z):0)-M.yaw)*Math.min(1,dt*4);A.modelAnim(M,'pose',1);A.modelTurn(M,dt);M.mx.update(dt)}}
      if(T.mon){const M=T.mon.userData.model;if(M){M.yaw+=wrap(Math.atan2(me.x-T.x,me.z-T.z)-M.yaw)*Math.min(1,dt*4);A.modelAnim(M,'pose',1);A.modelTurn(M,dt);M.mx.update(dt)}else T.mon.position.y=Math.abs(Math.sin(now*.004))*.12}
      if(T.sheep)stepSheep(T.sheep,dt,(x,z)=>A.heightAt(T.x+x,T.z+z)-T.g.position.y);
      // the sheep the student stands closest to wears a sign, and stopping there asks about it. Walking past one asks nothing, and after an answer it takes a step before the next question
      if(T.sheep){const far=q=>Math.hypot(T.x+q.x-me.x,T.z+q.z-me.z);if(!quiet){const q=T.sheep.reduce((a,b)=>far(b)<far(a)?b:a);T.near=far(q)<1.35?q:null;if(T.asked&&Math.hypot(me.x-T.asked[0],me.z-T.asked[1])>.6)T.asked=null;
          if(T.near&&!T.asked&&speed<.3){T.asked=[me.x,me.z];B.touch('sheep'+T.sheep.indexOf(q))}}
        T.mark.visible=!!T.near;if(T.near){const y=T.near.q.position.y+1.5,c=A.camera,h=c?Math.max(.33,2*c.position.distanceTo(T.g.position)*Math.tan(c.fov*Math.PI/360)*28/innerHeight):.33;   // at least 28 pixels high, on a small screen too
          T.mark.scale.set(h*5.12,h,1);T.mark.position.set(T.near.x,y+(h-.33)/2,T.near.z)}}
      if(!T.r||T.s.kind==='npc')continue;const on=d<T.r;if(on&&!T.on&&!quiet){T.on=true;const r=B.touch(T.s.id);if(r&&r.msg)say(r.msg,3200);if(r&&r.ok&&T.s.kind==='mon')A.freeze()}else if(!on)T.on=false}
  }
  return{camps,SH,hunts,use,step,shake,update,toGate,has:id=>camps.some(q=>q.id===id),inside,makePack,at,things,hide:v=>{beam.visible=!v;box.style.display=v?'none':''},
    // for the classmates (realm-matework.js): what this student carries, and the quest bell they just rang. rang: a classmate rang that one
    // X: a pack is after them
    get telling(){const L=[GO.telling];if(camps.some(c=>c.built&&!c.away&&c.packs.some(hunts)))L.push('X');if(C.g&&C.g.visible)L.push('Cf-'+Math.round(FLAME(Math.ceil(C.p*4)/4)*100));if(rung){if(Date.now()<rung.till)L.push('B'+rung.k);else rung=null}return L.filter(Boolean).join()},
    rang(k){for(const T of things.values())if(T.s.kind==='bell'&&T.s.name===k)T.swing=Math.max(T.swing||0,2.5)},
    get heavy(){return GO.heavy},get lit(){return!!(C.g&&C.g.visible)},get flame(){return C.g&&C.g.visible?C.g:null},   // wild monsters keep away from a flame in the hand
    // nothing grows in a camp, on the way to a gate past Greenhollow, or where a story thing stands
    clear:(x,z)=>!!inside(x,z,2.6)||camps.some(c=>{const[u,v]=local(c,x,z);return Math.abs(u)<3.4&&v>0&&v<c.r+c.way})||(A.data().story.spots.concat([{x:520,y:1080}]).some(s=>{const[a,b]=whereIs(s);return Math.hypot(a-x,b-z)<(s.kind==='void'?5:s.x===520?6.5:2.5)}))}}
