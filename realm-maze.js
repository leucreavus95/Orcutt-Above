/* ================================================================
   REALM LABYRINTHS: rooms to explore on foot, drawn far off to the
   side of the 3D world (realm3d.html) so the same student, team,
   camera and controls are used. What is open, beaten or found is
   kept in realm-story.js; this file shows it and reports back.
   ================================================================ */
const X0=1000,T=2,N=8,PITCH=12;   // where it stands, tile size, tiles in a room, tiles from room to room
// each room, 8 by 8 tiles: . floor, # wall, o drop. Doorways are the middle two tiles of a side.
const MAPS={
 in:   ['##....##','#......#','#.#..#.#','#.......','#.......','#.#..#.#','#......#','###..###'],
 wind: ['##....##','#..##..#','.#....#.','........','........','.#.##.#.','#......#','########'],
 chest:['###..###','##....##','#......#','#.#..#.#','#......#','#.#..#.#','##....##','########'],
 nest: ['###..###','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','###..###'],
 guard:['###..###','#......#','#.#....#','#.#.....','#.......','#.#..#.#','#......#','###..###'],
 fire: ['###..###','##....##','#......#','.......#','.......#','#......#','##....##','###..###'],
 key:  ['########','#......#','#.####.#','#.#.....','#.#.....','#.####.#','#......#','###..###'],
 bridge:['########','##....##','#......#','.......#','.......#','ooo..ooo','ooo..ooo','###..###'],
 mill: ['###..###','#......#','#.#..#.#','#.......','#.......','#.#..#.#','#......#','###..###'],
 gate: ['###..###','#......#','#.#..#.#','.......#','.......#','#.#..#.#','#......#','########'],
 hidden:['########','########','##....##','##....##','##....##','##....##','###..###','###..###'],
 warden:['##....##','#......#','........','........','........','........','#......#','###..###']};

export function makeMaze(A,makePack){
  const{THREE,scene,mat,me,say,B}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;return q};
  const Z={on:null,g:null,tiles:new Map(),packs:{},doors:{},props:{},solids:[]};
  // tile (i,j): i to the right, j up the page (away from the entrance)
  const wx=i=>X0+(i+.5)*T,wz=j=>-(j+.5)*T,key=(i,j)=>i+','+j;
  const mid=r=>[wx(r.c*PITCH+N/2-.5),wz(r.r*PITCH+N/2-.5)];
  const roomAt=(x,z)=>{const i=Math.floor((x-X0)/T),j=Math.floor(-z/T);for(const k in Z.M.rooms){const r=Z.M.rooms[k];if(i>=r.c*PITCH&&i<r.c*PITCH+N&&j>=r.r*PITCH&&j<r.r*PITCH+N)return k}return null};
  const walk=(x,z)=>Z.tiles.get(key(Math.floor((x-X0)/T),Math.floor(-z/T)))==='.';
  const stone=mat('#6f8078',{flatShading:true}),moss=mat('#5d8a4c',{flatShading:true}),slab=mat('#8d8672',{flatShading:true}),iron=mat('#3a3f48');
  [stone,moss,iron].forEach(A.seeThrough);

  function build(id){const M=Z.M=A.data().story.mazes[id],g=Z.g=new THREE.Group();scene.add(g);Z.id=id;
    for(const k in M.rooms){const r=M.rooms[k];MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='#')Z.tiles.set(key(r.c*PITCH+x,r.r*PITCH+N-1-y),c)}))}
    // corridors, and the doors in the middle of some
    for(const[a,b,kind]of M.links){const P=M.rooms[a],Q=M.rooms[b],h=P.r===Q.r,c=Math.min(P.c,Q.c),r=Math.min(P.r,Q.r);
      for(let s=N;s<PITCH;s++)for(const w of[3,4])Z.tiles.set(h?key(c*PITCH+s,r*PITCH+w):key(c*PITCH+w,r*PITCH+s),'.');
      if(kind)Z.doors[kind]={x:h?X0+(c*PITCH+N+2)*T:X0+(c*PITCH+4)*T,z:h?-(r*PITCH+4)*T:-(r*PITCH+N+2)*T,h,kind}}
    const walls=[],fl=[],pits=[],seen=new Set();
    for(const[k,c]of Z.tiles){const[i,j]=k.split(',').map(Number);(c==='o'?pits:fl).push([i,j]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=key(i+a,j+b);if(!Z.tiles.has(q)&&!seen.has(q)){seen.add(q);walls.push([i+a,j+b])}}}
    const o=new THREE.Object3D(),R=A.seed('maze'+id),W=new THREE.InstancedMesh(new THREE.BoxGeometry(T,1,T).translate(0,.5,0),stone,walls.length),C=new THREE.InstancedMesh(new THREE.BoxGeometry(T+.12,.3,T+.12),moss,walls.length);
    walls.forEach(([i,j],n)=>{const h=2.5+R()*.9;o.rotation.set(0,0,0);o.position.set(wx(i),0,wz(j));o.scale.set(1,h,1);o.updateMatrix();W.setMatrixAt(n,o.matrix);o.position.y=h;o.scale.set(1,1,1);o.updateMatrix();C.setMatrixAt(n,o.matrix);W.setColorAt(n,new THREE.Color().setScalar(.8+R()*.25));A.solidB(wx(i),wz(j),T,T,0)});
    W.castShadow=C.castShadow=W.receiveShadow=C.receiveShadow=true;W.frustumCulled=C.frustumCulled=false;g.add(W,C);
    const F=new THREE.InstancedMesh(new THREE.BoxGeometry(T*.97,.2,T*.97),slab,fl.length);fl.forEach(([i,j],n)=>{o.position.set(wx(i),-.1+R()*.03,wz(j));o.scale.set(1,1,1);o.updateMatrix();F.setMatrixAt(n,o.matrix);F.setColorAt(n,new THREE.Color().setScalar(.72+R()*.3))});F.receiveShadow=true;F.frustumCulled=false;g.add(F);
    const base=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#2c3a33'}));base.position.set(X0+48,-.12,-48);g.add(base);
    for(const[i,j]of pits){const q=new THREE.Mesh(new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#070a0e'}));q.position.set(wx(i),-.08,wz(j));g.add(q)}
    const br=M.rooms.bridge;if(br)for(const s of[-1,1])for(const y of[.6,1]){const[bx]=mid(br),r=G(new THREE.BoxGeometry(.06,.06,4.2),mat('#a8895a'),bx+s*1.9,y,wz(br.r*PITCH+1.5));g.add(r)}
    // doors
    for(const k in Z.doors){const d=Z.doors[k],p=new THREE.Group();p.position.set(d.x,0,d.z);if(d.h)p.rotation.y=Math.PI/2;
      if(k==='lock'||k==='pack'){for(let i=0;i<9;i++)p.add(G(new THREE.CylinderGeometry(.08,.08,3,6),iron,-1.8+i*.45,1.5,0));p.add(G(new THREE.BoxGeometry(4,.2,.2),iron,0,2.4,0),G(new THREE.BoxGeometry(4,.2,.2),iron,0,.8,0));if(k==='lock')p.add(G(new THREE.BoxGeometry(.6,.8,.3),mat('#d8b04a'),0,1.5,.05))}
      else if(k==='crack'){p.add(G(new THREE.BoxGeometry(4,2.9,1),stone,0,1.45,0));for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([[0,.2],[.4,.9],[-.2,1.4],[.3,2],[0,2.7]].map(([a,b])=>new THREE.Vector3(a,b,s*.53))),new THREE.LineBasicMaterial({color:'#0b0f0c'}));const L=new THREE.Line(c.geometry,c.material);p.add(L)}}
      else{p.add(G(new THREE.BoxGeometry(4,3,.6),mat('#8a86a0',{flatShading:true}),0,1.5,0));for(const s of[-.7,.7])for(const f of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:'#7ad8ff'}));e.position.set(s,1.9,f*.32);p.add(e)}}
      g.add(p);d.g=p}
    const P=Z.props,put=(k,q,x,z,s)=>{q.position.x=x;q.position.z=z;g.add(q);P[k]=q;if(s)A.solidC(x,z,s);return q};
    // campfire
    {const[x,z]=mid(M.rooms.fire),f=new THREE.Group();for(let i=0;i<8;i++){const a=i/8*6.28;f.add(G(new THREE.DodecahedronGeometry(.26,0),slab,Math.sin(a)*.8,.12,Math.cos(a)*.8))}const l=G(new THREE.CylinderGeometry(.12,.12,1.2,6),mat('#5a3a22'),0,.16,0);l.rotation.z=1.57;f.add(l);const fl2=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,7),new THREE.MeshBasicMaterial({color:'#ff9a3a'}));fl2.position.y=.75;f.add(fl2);f.userData.f=fl2;put('fire',f,x,z,.7)}
    // the feather key on a stand
    {const r=M.rooms.key,x=wx(r.c*PITCH+3),z=wz(r.r*PITCH+3.5),f=new THREE.Group();f.add(G(new THREE.CylinderGeometry(.4,.5,.8,8),stone,0,.4,0));const k=new THREE.Group(),ft=G(new THREE.ConeGeometry(.2,.9,5),new THREE.MeshLambertMaterial({color:'#fff2c0',emissive:'#8a6a10'}),0,.45,0);ft.scale.z=.3;k.add(ft,G(new THREE.TorusGeometry(.16,.05,6,14),mat('#ffd04a'),0,-.1,0));k.position.y=1.3;f.add(k);f.userData.k=k;put('key',f,x,z)}
    // the windmill
    {const r=M.rooms.mill,x=wx(r.c*PITCH+1.5),z=wz(r.r*PITCH+3.5),f=new THREE.Group();f.add(G(new THREE.CylinderGeometry(.7,1,3.6,8),mat('#c9b48a',{flatShading:true}),0,1.8,0),G(new THREE.ConeGeometry(.95,1,8),mat('#a8553a',{flatShading:true}),0,4.1,0));const s=new THREE.Group();for(let i=0;i<4;i++){const b=G(new THREE.BoxGeometry(.5,2.3,.06),mat('#f0e6cc'),0,1.2,0),h=new THREE.Group();h.add(b);h.rotation.x=i*Math.PI/2;b.rotation.y=Math.PI/2;s.add(h)}s.position.set(1,3.2,0);f.add(s);f.userData.s=s;put('mill',f,x,z,1.1)}
    // chests and loose gold
    for(const k of['chest','hidden']){const[x,z]=mid(M.rooms[k]),c=A.chestModel(1.3);c.position.y=0;put('c_'+k,c,x,z,.7)}
    [['gold1',M.rooms.key,1,6],['gold2',M.rooms.wind,1,1],['gold3',M.rooms.gate,6,1]].forEach(([k,r,i,j])=>{const f=new THREE.Group();for(let n=0;n<7;n++)f.add(G(new THREE.CylinderGeometry(.16,.16,.06,10),new THREE.MeshLambertMaterial({color:'#ffc83a',emissive:'#6a4a00'}),(n%3-1)*.24,.05+(n/3|0)*.07,((n*7)%3-1)*.22));put(k,f,wx(r.c*PITCH+i),wz(r.r*PITCH+j))});
    // the way out
    {const[x]=mid(M.rooms.in),z=wz(-.2),e=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.8),new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.75}));e.position.y=1.4;put('out',e,x,z);e.rotation.y=Math.PI}
    // packs
    for(const k in M.packs){const q=M.packs[k],r=M.rooms[k],[x,z]=mid(r),o2={m:q.m,x,z,yaw:0,reg:id[0],boss:q.boss,sleep:q.sleep};
      if(q.walk){o2.path=[[x-4.5,z],[x+4.5,z]]}if(k==='guard')o2.yaw=Math.PI;if(k==='gate')o2.yaw=-Math.PI/2;Z.packs[k]=makePack(o2)}
    // streaks of wind
    Z.dust=[];for(let i=0;i<26;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(1.6,.03,.03),new THREE.MeshBasicMaterial({color:'#eafcff',transparent:true,opacity:0,depthWrite:false}));q.userData={o:Math.random(),y:.4+Math.random()*2,w:Math.random()};g.add(q);Z.dust.push(q)}
  }
  function sync(){const M=Z.M=A.data().story.mazes[Z.id],s=M.st,open={ask:s.door,crack:s.crack,lock:s.open,pack:s.k.gate};
    for(const k in Z.doors){const d=Z.doors[k],o=!!open[k];if(o!==d.o){d.o=o;if(o&&d.solid){A.dropSolid(d.solid);d.solid=null}else if(!o)d.solid=A.solidB(d.x,d.z,d.h?1:4,d.h?4:1,0)}}
    for(const k in Z.packs){const P=Z.packs[k],v=!s.k[k];if(P.gone===v||P.gone===undefined)P.home();P.gone=!v;P.show(v)}
    Z.props.key.userData.k.visible=!s.key;for(const k of['gold1','gold2','gold3'])Z.props[k].visible=!s['loot_'+k];for(const k of['chest','hidden'])Z.props['c_'+k].userData.lid.rotation.x=s['loot_'+k]?-1.9:0;
    hud()}

  /* ---------- on the screen: the team's health and a way out ---------- */
  const box=document.createElement('div');box.className='mz';document.querySelector('.hud').appendChild(box);
  const css=document.createElement('style');css.textContent='.mz{position:absolute;left:12px;top:56px;display:none;flex-direction:column;gap:6px;font:700 12px system-ui;text-shadow:0 1px 3px #000}.mz.on{display:flex}.mz div{width:150px}.mz u{display:block;height:9px;margin-top:2px;border-radius:5px;background:rgba(10,16,30,.75);border:1px solid rgba(255,255,255,.4);overflow:hidden;text-decoration:none}.mz u i{display:block;height:100%;background:#6fd36a}.mz u i.low{background:#e0604c}.mz button{pointer-events:auto;align-self:flex-start;font:700 13px system-ui;color:#fff;background:rgba(12,16,28,.8);border:1px solid rgba(255,255,255,.4);border-radius:10px;padding:8px 12px;cursor:pointer}@media(max-height:460px){.mz{top:46px}.mz div{width:110px}}';document.head.appendChild(css);
  function hud(){box.innerHTML='';for(const[n,v]of Z.M.hp){const d=document.createElement('div'),u=document.createElement('u'),i=document.createElement('i');d.textContent=n;i.style.width=Math.round(v*100)+'%';if(v<.35)i.className='low';u.appendChild(i);d.appendChild(u);box.appendChild(d)}
    const b=document.createElement('button');b.textContent='Leave';b.onclick=()=>leave();box.appendChild(b)}

  const sky=scene.background.clone(),fog=[scene.fog.color.clone(),scene.fog.near,scene.fog.far];
  function enter(id,at){if(!Z.g)build(id);Z.on=id;Z.g.visible=true;sync();box.classList.add('on');A.outside(false);
    scene.background.set('#9cc4bd');scene.fog.color.set('#9cc4bd');scene.fog.near=26;scene.fog.far=80;
    const[x,z]=mid(Z.M.rooms[at]||Z.M.rooms.in);A.moveTo(x+(at==='fire'?2:0),z+(at==='fire'?1:1),Math.PI);Z.room=null;Z.wait=1}
  function leave(){if(!Z.on)return;const id=Z.on;Z.on=null;Z.g.visible=false;for(const k in Z.packs)Z.packs[k].show(false);box.classList.remove('on');A.outside(true);
    scene.background.copy(sky);scene.fog.color.copy(fog[0]);scene.fog.near=fog[1];scene.fog.far=fog[2];const n=A.NODE[id],[x,z]=A.W2(n.x,n.y);A.moveTo(x,z+4.2,Math.PI);B.mazeOut(id)}

  const touch=(k,x,z,r,f)=>{const on=Math.hypot(x-me.x,z-me.z)<r;Z.t=Z.t||{};if(on&&!Z.t[k]&&!A.busy()){Z.t[k]=1;const m=f();if(m&&m.msg)say(m.msg,3600)}else if(!on)Z.t[k]=0};
  const act=(a,b)=>B.mazeDo(Z.id,a,b);
  function step(dt,now,speed){if(!Z.on)return;const M=Z.M,s=M.st,quiet=A.busy();Z.wait=Math.max(0,Z.wait-dt);
    const k=roomAt(me.x,me.z);if(k&&k!==Z.room){Z.room=k;if(act('see',k).ok)s.seen[k]=1;say(M.rooms[k].n,1600)}
    for(const n in Z.doors){const d=Z.doors[n];d.y=(d.y||0)+((d.o?-3.4:0)-(d.y||0))*Math.min(1,dt*2.5);d.g.position.y=d.y}
    const P=Z.props;P.fire.userData.f.scale.y=1+Math.sin(now*.02)*.2;P.fire.userData.f.material.color.set(s.fire?'#ffb04a':'#8a6a5a');P.key.userData.k.rotation.y=now*.002;P.key.userData.k.position.y=1.35+Math.sin(now*.003)*.12;if(s.mill)P.mill.userData.s.rotation.x+=dt*1.6;
    // gusts blow back toward the entrance until the windmill turns; a pillar to the right gives shelter
    const w=M.rooms.wind,cyc=(now/1000)%4.6,gust=!s.mill&&cyc<2.3?Math.min(1,cyc*2,(2.3-cyc)*3):0,x0=X0+w.c*PITCH*T,z0=-(w.r*PITCH+N)*T;
    for(const q of Z.dust){const u=q.userData;u.o=(u.o+dt*1.5)%1;q.position.set(x0+N*T*(1-u.o),u.y,z0+N*T*u.w);q.material.opacity=gust*.6}
    if(k==='wind'&&gust&&!quiet){const i=Math.floor((me.x-X0)/T),j=Math.floor(-me.z/T);let hide=false;for(let a=1;a<3;a++)if(!Z.tiles.has(key(i+a,j)))hide=true;
      if(!hide){const nx=me.x-gust*8.5*dt,q=A.pushOut(nx,me.z,A.BODY);if(q&&walk(q[0],q[1])){me.x=q[0];me.z=q[1]}}if(!Z.told){Z.told=1;say('The wind pushes you back. Hide behind a pillar, then move when it drops.',4200)}}
    if(!quiet&&!Z.wait){
      for(const n in Z.packs){const q=Z.packs[n];if(q.gone)continue;const rm=M.rooms[n],[cx,cz]=mid(rm),hit=q.step(dt,now,speed,(x,z)=>Math.abs(x-cx)<N*T/2+3&&Math.abs(z-cz)<N*T/2+3);
        if(hit){const r=B.mazeFight(Z.id,n,hit==='sneak'?'sneak':'face');if(r&&r.ok){A.freeze();q.home();return}q.home();q.cd=4;if(r&&r.msg)say(r.msg)}}
      const p=n=>[P[n].position.x,P[n].position.z];
      touch('fire',...p('fire'),2.3,()=>act('fire'));touch('key',...p('key'),1.5,()=>act('key'));touch('mill',...p('mill'),2.4,()=>act('mill'));
      if(s.door)touch('chest',...p('c_chest'),2.1,()=>act('loot','chest'));if(s.crack)touch('hidden',...p('c_hidden'),2.1,()=>act('loot','hidden'));for(const n of['gold1','gold2','gold3'])if(P[n].visible)touch(n,...p(n),1.4,()=>act('loot',n));
      const D=Z.doors;if(!s.door)touch('ask',D.ask.x,D.ask.z,2.6,()=>act('ask'));if(!s.open)touch('lock',D.lock.x,D.lock.z,2.6,()=>act('lock'));if(!s.crack)touch('crack',D.crack.x,D.crack.z,2.7,()=>s.mill?act('crack'):{msg:'A cracked wall. A little wind might show what is behind it.'});
      if(!s.k.gate)touch('pack',D.pack.x,D.pack.z,2.6,()=>({msg:'The Warden’s door opens when the gate keepers are beaten.'}));
      touch('out',...p('out'),1.3,()=>{leave();return null})}
    else for(const n in Z.packs)if(!Z.packs[n].gone)Z.packs[n].step(0,now,0)}
  // the map draws itself as rooms are found
  function mini(x,W,H){x.fillStyle='#101a1c';x.fillRect(0,0,W,H);if(!Z.M)return;const s=Z.M.st,R=Z.M.rooms,q=62,ox=W/2-1.5*q-4,oy=H-46,cx=r=>ox+r.c*q,cy=r=>oy-r.r*q;
    x.lineWidth=12;x.strokeStyle='#5c6f69';for(const[a,b,k]of Z.M.links){const A1=s.seen[a],B1=s.seen[b];if(!(A1||B1)||(k==='crack'&&!s.crack))continue;const f=A1&&B1?1:.5,P=A1?R[a]:R[b],Q=A1?R[b]:R[a];x.beginPath();x.moveTo(cx(P),cy(P));x.lineTo(cx(P)+(cx(Q)-cx(P))*f,cy(P)+(cy(Q)-cy(P))*f);x.stroke()}
    for(const k in R)if(s.seen[k]){const r=R[k];x.fillStyle=Z.M.packs[k]&&!s.k[k]?'#c2553e':k==='fire'?'#ffb04a':'#9fb8ae';x.fillRect(cx(r)-19,cy(r)-19,38,38)}
    const px=ox+((me.x-X0)/T-N/2)/PITCH*q,py=oy-((-me.z/T)-N/2)/PITCH*q;x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.arc(px,py,8,0,7);x.stroke();x.fill()}
  return{Z,enter,leave,step,walk,mini,update(){if(Z.g)sync()},get on(){return!!Z.on},mid,roomAt}}
