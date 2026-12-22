/* ================================================================
   REALM LABYRINTHS: rooms to explore on foot, drawn far off to the
   side of the 3D world (realm3d.html) so the same student, team,
   camera and controls are used. What is open, beaten or found is
   kept in realm-story.js; this file shows it and reports back.
   ================================================================ */
const X0=1000,T=2,N=8,PITCH=12;   // where it stands, tile size, tiles in a room, tiles from room to room
// each room, 8 by 8 tiles: . floor, # wall, o drop, f looks like a drop but holds (a feather rests on it),
// S floor with a stand on it, B a stone to push, P a plate. Doorways are the middle two tiles of a side.
const MAPS={
 in:    ['###..###','#......#','#.#..#.#','#.......','#.......','#.#..#.#','#......#','###..###'],
 wind:  ['########','#......#','#..#...#','...#..#.','........','#..#...#','#......#','########'],
 wind2: ['########','#......#','#.....##','..#..#..','........','#..#...#','#......#','########'],
 guard: ['###..###','#......#','#.#..#.#','.......#','.......#','#.#..#.#','#......#','########'],
 nest:  ['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','###..###'],
 mill:  ['###..###','#......#','#......#','#.......','#.......','#......#','#......#','########'],
 fire:  ['###..###','##....##','#......#','........','........','#......#','##....##','########'],
 statues:['###..###','#......#','#......#','.......#','.......#','#......#','#......#','###..###'],
 blocks:['########','#P....P#','#..S...#','##..#...','#.......','#.#.BB.#','#.....##','########'],
 bridge:['###fo###','#ooffoo#','#ooofoo#','.oooffo#','.....f.#','#......#','#oo..oo#','###..###'],
 chest: ['###..###','##....##','#......#','#.#..#.#','#......#','#.#..#.#','##....##','###..###'],
 gate:  ['###..###','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','###..###'],
 loft:  ['########','########','##....##','##....##','##....##','##....##','###..###','###..###'],
 hidden:['########','########','##....##','##....##','##....##','##....##','###..###','###..###'],
 warden:['########','#......#','#......#','#......#','#......#','#......#','#......#','###..###']};
const STATUES=[[2,2],[5,2],[5,5],[2,5]],CHIMES={sun:[1,1],leaf:[6,1],moon:[6,6],star:[1,6]};   // tiles, counted from the top left

export function makeMaze(A,makePack){A.want=A.want||{x:0,z:0};
  const{THREE,scene,mat,me,say,B}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;return q};
  const Z={on:null,g:null,tiles:new Map(),packs:{},doors:{},props:{},home:[],plates:[],stones:[],birds:[],chimes:{}};
  // tile (i,j): i to the right, j up the page (away from the entrance)
  const wx=i=>X0+(i+.5)*T,wz=j=>-(j+.5)*T,key=(i,j)=>i+','+j;
  const mid=r=>[wx(r.c*PITCH+N/2-.5),wz(r.r*PITCH+N/2-.5)];
  const roomAt=(x,z)=>{const i=Math.floor((x-X0)/T),j=Math.floor(-z/T);for(const k in Z.M.rooms){const r=Z.M.rooms[k];if(i>=r.c*PITCH&&i<r.c*PITCH+N&&j>=r.r*PITCH&&j<r.r*PITCH+N)return k}return null};
  const walk=(x,z)=>{const c=Z.tiles.get(key(Math.floor((x-X0)/T),Math.floor(-z/T)));return c==='.'||c==='f'};
  const tile=(r,x,y)=>[wx(r.c*PITCH+x),wz(r.r*PITCH+N-1-y)];   // middle of a tile, counted from the room's top left
  const stone=A.tiled('#7d8d84','paving',2.6,{flatShading:true}),floor=A.tiled('#9a927c','paving',4.6),slab=mat('#8d8672',{flatShading:true}),iron=mat('#3a3f48');
  const leafTex=new THREE.TextureLoader().load('models/realm/hedge.webp');leafTex.colorSpace=THREE.SRGBColorSpace;leafTex.wrapS=leafTex.wrapT=THREE.RepeatWrapping;leafTex.anisotropy=4;
  const leaf=new THREE.MeshLambertMaterial({map:leafTex,vertexColors:true});
  [stone,leaf,iron].forEach(A.seeThrough);
  /* The hedge on one wall tile, added to L. open(a,b): does the hedge end on that side? Those edges are rounded and hang
     over the stone; the others run straight on into the next tile. Leaves get darker toward the bottom. */
  const hedge=(L,x,z,h,open)=>{const n0=L.p.length/3,E=[-1,-.72,.72,1],top=h+.4,o={w:open(-1,0),e:open(1,0),n:open(0,-1),s:open(0,1)};
    const bump=(a,b)=>.02*Math.sin(a*2.3+b*1.1)+.015*Math.sin(b*3.1-a*.7);
    const v=(a,y,b,u,w,c)=>{L.p.push(a,y,b);L.u.push(u/2.2,w/2.2);L.c.push(c,c,c);return L.p.length/3-1},quad=(a,b,c,d)=>L.i.push(a,b,c,a,c,d);
    const out={};   // outer corners go out both ways, so the two sides meet
    const T4=E.map((b,j)=>E.map((a,i)=>{const ex=(i===0&&o.w)||(i===3&&o.e),ez=(j===0&&o.n)||(j===3&&o.s),in2=!ex&&!ez&&i%3===0&&j%3===0&&open(i?1:-1,j?1:-1),X=x+a*(ex||in2?1.07:1),Z=z+b*(ez||in2?1.07:1);   // in2: an inside corner, tucked under both neighbours
      const t=L.p.length/3;if(ex&&ez)out[t]=[Math.sign(a),Math.sign(b)];return v(X,top+bump(X,Z)-(ex&&ez?.2:ex||ez||in2?.12:0),Z,X,Z,ex||ez||in2?.92:1.05)}));
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)quad(T4[j][i],T4[j+1][i],T4[j+1][i+1],T4[j][i+1]);
    const skirt=(on,ids,dx,dz)=>{if(!on)return;let P=ids;for(const[y,k,c]of[[.17,.06,.72],[-.14,-.02,.42]]){const Q=ids.map(t=>{const[ox,oz]=out[t]||[dx,dz],X=L.p[t*3]+ox*k,Z=L.p[t*3+2]+oz*k;return v(X,h+y+bump(X*1.7,Z*1.7)*.6,Z,dx?Z:X,h+y,c)});
      for(let i=0;i<3;i++)quad(P[i],Q[i],Q[i+1],P[i+1]);P=Q}};
    skirt(o.s,T4[3],0,1);skirt(o.n,[...T4[0]].reverse(),0,-1);skirt(o.w,T4.map(q=>q[0]),-1,0);skirt(o.e,T4.map(q=>q[3]).reverse(),1,0);return n0};
  const hedges=()=>({p:[],u:[],c:[],i:[]}),hedgeMesh=L=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(L.p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(L.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(L.c,3));q.setIndex(L.i);q.computeVertexNormals();return G(q,leaf,0,0,0)};
  // a plain block of hedge, for the roofs over the secret rooms
  const hedgeBox=(w,h,d,x,y,z)=>{const q=new THREE.BoxGeometry(w,h,d),a=q.attributes.position,n=q.attributes.normal,u=q.attributes.uv;for(let i=0;i<a.count;i++){const X=a.getX(i)+x,Y=a.getY(i)+y,Z=a.getZ(i)+z;n.getY(i)?u.setXY(i,X/2.2,Z/2.2):u.setXY(i,(n.getX(i)?Z:X)/2.2,Y/2.2)}
    q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(a.count*3).fill(1.05),3));return G(q,leaf,x,y,z)};

  /* The gates: Albert's painted gate (models/realm/maze-gate.webp: twelve pillar stones, the lintel in three pieces, a strip
     of iron), wrapped on rounded blocks. The bars rise into the lintel and are cut off inside it. */
  const gate=(()=>{const tex=new THREE.TextureLoader().load('models/realm/maze-gate.webp');tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    const join=L=>{const P=[],N=[],U=[],I=[];for(const g of L){const n=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);for(const i of g.index.array)I.push(i+n)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
    const cell=(g,x,y,w,h)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+3+u.getX(i)*(w-6))/512,1-(y+3+(1-u.getY(i))*(h-6))/576);return g};
    // a block with rounded edges
    const block=(w,h,d,x,y,z,b)=>{const g=new THREE.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=new THREE.Vector3();
      for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map((c,a)=>Math.abs(c)>H[a]*.9?c:Math.sign(c)*(H[a]-b)),k=q.map((c,a)=>Math.max(-H[a]+b,Math.min(H[a]-b,c)));v.set(q[0]-k[0],q[1]-k[1],q[2]-k[2]).normalize();
        p.setXYZ(i,k[0]+v.x*b+x,k[1]+v.y*b+y,k[2]+v.z*b+z);n.setXYZ(i,v.x,v.y,v.z)}return g};
    const L=[];for(const s of[0,1])for(let i=0;i<6;i++){const n=s*6+i,foot=i===5?.1:0,j=((n*37)%7-3)*.006;L.push(cell(block(.8+foot,.5,.88+foot+j*2,(s?1:-1)*2+j,2.75-i*.5,j,.05),n%4*128,(n>>2)*128,128,128))}
    for(const[x,w,u,q]of[[-1.72,1.64,0,128],[0,1.8,128,256],[1.72,1.64,384,128]])L.push(cell(block(w,.58,1.06,x,3.28,0,.06),u,384,q,128));
    const B=[];for(let i=0;i<7;i++){const x=(i-3)*.46;B.push(cell(new THREE.CylinderGeometry(.07,.07,2.9,8).translate(x,1.65,0),0,512,512,64),cell(new THREE.ConeGeometry(.07,.2,8).rotateX(Math.PI).translate(x,.1,0),0,512,128,64))}
    for(const y of[.55,1.2,1.85,2.5])B.push(cell(new THREE.BoxGeometry(3.3,.13,.17).translate(0,y,0),0,512,512,64));
    const iron=new THREE.MeshLambertMaterial({map:tex,color:new THREE.Color(1.7,1.7,1.7)});iron.userData.key='gatebars';iron.onBeforeCompile=sh=>{sh.vertexShader='varying float vTop;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTop=(modelMatrix*vec4(position,1.)).y;');
      sh.fragmentShader='varying float vTop;\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vTop>3.3)discard;\n#include <map_fragment>')};
    // the corner post: uneven stone below; the carved block and sloped cap are cut stone, like the gate's lintel
    const post={rough:join([block(1.16,.46,1.16,0,.23,0,.06),block(.9,2.3,.9,0,1.5,0,.05)]),cut:join([cell(block(.96,.52,.96,0,2.82,0,.05),128,384,256,128),cell(block(1.22,.28,1.22,0,3.2,0,.06),0,384,128,128),cell(new THREE.ConeGeometry(.8,.3,4).rotateY(Math.PI/4).translate(0,3.47,0),384,384,128,128)])};
    return{post,frame:join(L),bars:join(B),stone:A.seeThrough(new THREE.MeshLambertMaterial({map:tex,color:new THREE.Color(1.75,1.72,1.8)})),iron:A.seeThrough(iron)}})();

  function build(id){const M=Z.M=A.data().story.mazes[id],g=Z.g=new THREE.Group();scene.add(g);Z.id=id;
    for(const k in M.rooms){const r=M.rooms[k];MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='B')Z.home.push([x,y]);if(c==='P')Z.plates.push([x,y]);if(c!=='#')Z.tiles.set(key(r.c*PITCH+x,r.r*PITCH+N-1-y),'BPS'.includes(c)?'.':c)}))}
    // corridors, and the doors in the middle of some
    for(const[a,b,kind]of M.links){const P=M.rooms[a],Q=M.rooms[b],h=P.r===Q.r,c=Math.min(P.c,Q.c),r=Math.min(P.r,Q.r);
      for(let s=N;s<PITCH;s++)for(const w of[3,4])Z.tiles.set(h?key(c*PITCH+s,r*PITCH+w):key(c*PITCH+w,r*PITCH+s),'.');
      const at=kind==='crack'?.5:2;   // the false wall stands flush with the real one
      if(kind)Z.doors[kind]={x:h?X0+(c*PITCH+N+at)*T:X0+(c*PITCH+4)*T,z:h?-(r*PITCH+4)*T:-(r*PITCH+N+at)*T,h,kind}}
    const walls=[],fl=[],pits=[],airy=[],seen=new Set();
    for(const[k,c]of Z.tiles){const[i,j]=k.split(',').map(Number);(c==='.'?fl:pits).push([i,j]);if(c==='f')airy.push([i,j]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=key(i+a,j+b);if(!Z.tiles.has(q)&&!seen.has(q)){seen.add(q);walls.push([i+a,j+b])}}}
    // All walls are the same height. The false wall counts as wall here, so nothing about the hedge gives it away.
    const o=new THREE.Object3D(),R=A.seed('maze'+id),WALL=2.75,isWall=new Set(walls.map(([i,j])=>key(i,j))),D0=Z.doors.crack,fake=D0?[0,1].map(n=>D0.h?[Math.floor((D0.x-X0)/T),Math.floor(-D0.z/T)-n]:[Math.floor((D0.x-X0)/T)-n,Math.floor(-D0.z/T)]):[];
    const fakeKeys=fake.map(([i,j])=>key(i,j)),solid=(i,j)=>isWall.has(key(i,j))||fakeKeys.includes(key(i,j)),ends=(i,j)=>(a,b)=>!solid(i+a,j-b);
    const secret=(i,j)=>['loft','hidden'].some(k=>{const q=M.rooms[k],a=i-q.c*PITCH,b=j-q.r*PITCH;return a>=-1&&a<=N&&b>=N-PITCH-2&&b<=PITCH+1});
    const W=new THREE.InstancedMesh(new THREE.BoxGeometry(T,1,T).translate(0,.5,0),stone,walls.length),L=hedges(),posts=[];
    walls.forEach(([i,j],n)=>{const h=WALL,x=wx(i),z=wz(j);o.rotation.set(0,0,0);o.position.set(x,0,z);o.scale.set(1,h,1);o.updateMatrix();W.setMatrixAt(n,o.matrix);W.setColorAt(n,new THREE.Color().setScalar(.92+R()*.1));A.solidB(x,z,T,T,0);hedge(L,x,z,h,ends(i,j));
      // a post where the wall turns a corner into a room, but none near a secret room, where it would be a hint
      const w=[-1,1].filter(a=>!solid(i+a,j)),q=[-1,1].filter(b=>!solid(i,j+b));if(w.length===1&&q.length===1&&Z.tiles.has(key(i+w[0],j+q[0]))&&!secret(i,j))posts.push([x+w[0]*.72,z-q[0]*.72])});
    const H=hedgeMesh(L);W.castShadow=W.receiveShadow=true;W.frustumCulled=H.frustumCulled=false;g.add(W,H);
    for(const[k,m]of[['rough',stone],['cut',gate.stone]]){const q=new THREE.InstancedMesh(gate.post[k],m,posts.length);posts.forEach(([x,z],n)=>{o.position.set(x,0,z);o.scale.set(1,1,1);o.rotation.set(0,n%4*Math.PI/2,0);o.updateMatrix();q.setMatrixAt(n,o.matrix)});q.castShadow=q.receiveShadow=true;q.frustumCulled=false;g.add(q)}
    o.rotation.set(0,0,0);
    const F=new THREE.InstancedMesh(new THREE.BoxGeometry(T,.2,T),floor,fl.length);fl.forEach(([i,j],n)=>{o.position.set(wx(i),-.1,wz(j));o.scale.set(1,1,1);o.updateMatrix();F.setMatrixAt(n,o.matrix);F.setColorAt(n,new THREE.Color().setScalar(.92+R()*.12))});F.receiveShadow=true;F.frustumCulled=false;g.add(F);
    const base=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#2c3a33'}));base.position.set(X0+48,-.12,-48);g.add(base);
    for(const[i,j]of pits){const q=new THREE.Mesh(new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#070a0e'}));q.position.set(wx(i),-.08,wz(j));g.add(q)}
    // secret rooms stay roofed over until they are found, so nobody spots them over the walls
    Z.roofs=['loft','hidden'].map(k=>{const q=M.rooms[k],o2=k==='loft'?0:1,q2=hedgeBox(N*T,o2?1.2:.4,(N+PITCH-N-o2)*T,wx(q.c*PITCH+N/2-.5),o2?2.7:3.1,-(q.r*PITCH+N/2-(PITCH-N-o2)/2)*T);q2.castShadow=false;g.add(q2);return q2});
    // feathers that rest on nothing: the drop holds there
    Z.feathers=airy.map(([i,j],n)=>{const f=G(new THREE.ConeGeometry(.13,.62,5),new THREE.MeshLambertMaterial({color:'#dfeef0',emissive:'#31474c'}),wx(i)+(n%2?.3:-.25),.06,wz(j)+(n%3-1)*.25);f.rotation.set(1.5,0,n*1.7);f.scale.z=.3;g.add(f);return f});
    {const[bx,bz]=tile(M.rooms.bridge,3.5,6);for(const s of[-1,1])for(const y of[.6,1])g.add(G(new THREE.BoxGeometry(.06,.06,2.2),mat('#a8895a'),bx+s*1.9,y,bz))}
    // doors
    for(const k in Z.doors){const d=Z.doors[k],p=new THREE.Group();p.position.set(d.x,0,d.z);if(d.h)p.rotation.y=Math.PI/2;
      if(k==='lock'||k==='mill'||k.startsWith('pk_')){d.up=1;const f=G(gate.frame,gate.stone,0,0,0),b=G(gate.bars,gate.iron,0,0,0);f.castShadow=f.receiveShadow=b.castShadow=true;f.position.copy(p.position);f.rotation.copy(p.rotation);g.add(f);p.add(b);
        for(const s of[-1,1])A.solidB(d.x+(d.h?0:s*1.98),d.z+(d.h?s*1.98:0),d.h?.9:.76,d.h?.76:.9,0);if(k==='lock')for(const s of[-1,1]){const q=G(new THREE.CylinderGeometry(.42,.42,.24,20).rotateX(Math.PI/2),mat('#b08a4a'),s*.69,1.55,0),e=G(new THREE.ConeGeometry(.15,.62,6).scale(1,1,.3),mat(s<0?'#fbf7ea':'#1d1a30'),0,0,.14),e2=e.clone();e2.position.z=-.14;q.add(e,e2);p.add(q)}}
      else if(k==='crack'){p.rotation.y=0;const L=hedges();for(const[i,j]of fake){const x=wx(i)-d.x,z=wz(j)-d.z,h=WALL;p.add(G(new THREE.BoxGeometry(T,h,T),stone,x,h/2,z));hedge(L,x,z,h,ends(i,j))}p.add(hedgeMesh(L))}
      else{p.add(G(new THREE.BoxGeometry(4,3,.6),mat('#8a86a0',{flatShading:true}),0,1.5,0));for(const s of[-.7,.7])for(const f of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:'#7ad8ff'}));e.position.set(s,1.9,f*.32);p.add(e)}}
      g.add(p);d.g=p}
    const P=Z.props,put=(k,q,x,z,s)=>{q.position.x=x;q.position.z=z;g.add(q);P[k]=q;if(s)A.solidC(x,z,s);return q};
    // campfire
    {const[x,z]=mid(M.rooms.fire),f=new THREE.Group();for(let i=0;i<8;i++){const a=i/8*6.28;f.add(G(new THREE.DodecahedronGeometry(.26,0),slab,Math.sin(a)*.8,.12,Math.cos(a)*.8))}const l=G(new THREE.CylinderGeometry(.12,.12,1.2,6),mat('#5a3a22'),0,.16,0);l.rotation.z=1.57;f.add(l);const fl2=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,7),new THREE.MeshBasicMaterial({color:'#ff9a3a'}));fl2.position.y=.75;f.add(fl2);f.userData.f=fl2;put('fire',f,x,z,.7)}
    // two feathers, each on a stand behind bars until its room is solved
    const stand=(k,room,x,y,col)=>{const[a,b]=tile(M.rooms[room],x,y),f=new THREE.Group();f.add(G(new THREE.CylinderGeometry(.45,.6,.8,8),stone,0,.4,0));const q=new THREE.Group(),ft=G(new THREE.ConeGeometry(.22,1,5),new THREE.MeshLambertMaterial({color:col,emissive:col==='#fff2c0'?'#8a6a10':'#2a2060'}),0,.45,0);ft.scale.z=.3;q.add(ft);q.position.y=1.3;f.add(q);
      const c=new THREE.Group();for(let i=0;i<8;i++){const a=i/8*6.28;c.add(G(new THREE.CylinderGeometry(.045,.045,1.9,5),iron,Math.sin(a)*.72,1.35,Math.cos(a)*.72))}f.add(c);f.userData={k:q,c};put(k,f,a,b,.8)};
    stand('white','blocks',3,2,'#fff2c0');stand('black','statues',3.5,3.5,'#5a4fa8');
    // stones to push and the plates they belong on
    const B0=M.rooms.blocks,plateM=()=>new THREE.MeshLambertMaterial({color:'#c9a24a',emissive:'#000000'});
    Z.plateG=Z.plates.map(([x,y])=>{const[a,b]=tile(B0,x,y),q=G(new THREE.BoxGeometry(1.5,.12,1.5),plateM(),a,.06,b);g.add(q);return q});
    Z.stones=Z.home.map(([x,y])=>{const[a,b]=tile(B0,x,y),q=new THREE.Group();q.add(G(new THREE.BoxGeometry(1.8,1.5,1.8),mat('#a99f86',{flatShading:true}),0,.75,0),G(new THREE.TorusGeometry(.45,.07,6,18),mat('#6f654e'),0,.8,.91));q.position.set(a,0,b);g.add(q);return{x,y,g:q,solid:null}});
    {const[a,b]=tile(B0,6,3.5),q=G(new THREE.CylinderGeometry(.55,.55,.08,20),new THREE.MeshLambertMaterial({color:'#5a86b8'}),a,.04,b);g.add(q);P.reset=q}
    // Tripo's textures come out dark under the maze's light
    const bright=(k,m)=>{const w=A.propMat(k,m);w.color.setRGB(1.6,1.52,1.6);return w};
    let owlGeo;const statue=m=>owlGeo||(owlGeo=A.partOf(m).clone().rotateY(-Math.PI/2).scale(2.6,2.6,2.6)); // beak to +z
    // four stone owls, joined by a line cut in the floor: turning one also turns the next along the line
    const SR=M.rooms.statues;Z.birds=STATUES.map(([x,y],i)=>{const[a,b]=tile(SR,x,y),q=new THREE.Group(),h=new THREE.Group();
      A.prop('maze-owl',m=>{const o=m?G(statue(m),bright('maze-owl',m),0,0,0):G(new THREE.ConeGeometry(.9,2.6,8),stone,0,1.3,0);o.castShadow=o.receiveShadow=true;h.add(o)});
      q.add(h);put('bird'+i,q,a,b,.95);const[cx,cz]=mid(SR);return{h,a0:Math.atan2(cx-a,cz-b)}});
    for(let i=0;i<3;i++){const[a,b]=tile(SR,...STATUES[i]),[c,d]=tile(SR,...STATUES[i+1]),L=Math.hypot(c-a,d-b)-1.9,q=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#3b4a58'});q.add(G(new THREE.BoxGeometry(.16,.03,L),m,0,.02,0));const t=G(new THREE.ConeGeometry(.32,.6,3).rotateX(Math.PI/2),m,0,.02,L/2-.1);t.scale.y=.1;q.add(t);q.position.set((a+c)/2,0,(b+d)/2);q.rotation.y=Math.atan2(c-a,d-b);g.add(q)}
    // four wind chimes in the windmill's room, each with its sign
    const sign=k=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(14,20,32,.85)';x.beginPath();x.arc(48,48,44,0,7);x.fill();x.fillStyle=x.strokeStyle={sun:'#ffc83a',leaf:'#7fd06a',moon:'#cfd8ff',star:'#fff4b0'}[k];x.lineWidth=6;x.beginPath();
      if(k==='sun'){x.arc(48,48,14,0,7);x.fill();x.beginPath();for(let i=0;i<8;i++){const a=i*.785;x.moveTo(48+Math.cos(a)*21,48+Math.sin(a)*21);x.lineTo(48+Math.cos(a)*32,48+Math.sin(a)*32)}x.stroke()}
      else if(k==='moon'){x.arc(48,48,26,.9,5.4);x.arc(60,42,20,4.9,1.4,true);x.fill()}
      else if(k==='star'){for(let i=0;i<10;i++){const a=i*.628-1.57,q=i%2?12:30;x.lineTo(48+Math.cos(a)*q,48+Math.sin(a)*q)}x.fill()}
      else{x.moveTo(26,70);x.quadraticCurveTo(24,26,72,24);x.quadraticCurveTo(72,70,26,70);x.fill();x.strokeStyle='#2c5a24';x.lineWidth=4;x.beginPath();x.moveTo(24,74);x.lineTo(60,38);x.stroke()}
      const q=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));q.scale.set(1.3,1.3,1);q.position.y=3.3;return q};
    for(const k in CHIMES){const[a,b]=tile(M.rooms.mill,...CHIMES[k]),q=new THREE.Group(),w=mat('#6a4a2c');q.add(G(new THREE.CylinderGeometry(.09,.12,2.6,6),w,0,1.3,0),G(new THREE.BoxGeometry(1.3,.1,.1),w,0,2.5,0));const h=new THREE.Group();h.position.y=2.45;for(let i=0;i<4;i++)h.add(G(new THREE.CylinderGeometry(.06,.06,.7+i*.16,6),new THREE.MeshLambertMaterial({color:'#d8c89a',emissive:'#000000'}),-.48+i*.32,-.45-i*.08,.12));q.add(h,sign(k));put('chime_'+k,q,a,b,.4);Z.chimes[k]=h}
    // stone tablets with a verse each
    [['nest',3.5,1],['wind2',4,1],['guard',6,1]].forEach(([k,x,y],i)=>{const[a,b]=tile(M.rooms[k],x,y),q=new THREE.Group();q.add(G(new THREE.BoxGeometry(1.2,1.7,.3),mat('#9aa3b0',{flatShading:true}),0,.85,-.4));for(let n=0;n<4;n++)q.add(G(new THREE.BoxGeometry(.8-(n===3?.3:0),.06,.04),mat('#3d4654'),0,1.35-n*.25,-.24));put('verse'+i,q,a,b);A.solidB(a,b-.4,1.2,.4,0)});
    // a torch in the treasure room: its smoke leans toward the draft
    {const[a,b]=tile(M.rooms.chest,2,2),q=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.08,.1,1.6,6),mat('#5a3a22'),0,.8,0));const f=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,6),new THREE.MeshBasicMaterial({color:'#ffb04a'}));f.position.y=1.85;q.add(f);Z.smoke=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.16,7,5),new THREE.MeshBasicMaterial({color:'#e8efee',transparent:true,opacity:.4,depthWrite:false}));m.userData.o=i/9;q.add(m);Z.smoke.push(m)}put('torch',q,a,b,.3)}
    // the windmill
    // the windmill: the sails turn on an axle .634 of the way up
    {const[x,z]=tile(M.rooms.mill,2,3.5),f=new THREE.Group(),s=new THREE.Group(),H=5;s.position.y=H*.634;f.rotation.y=-.9;f.add(s);f.userData.s=s;
      A.prop('maze-windmill',m=>{if(!m){f.add(G(new THREE.CylinderGeometry(.9,1.4,H,8),stone,0,H/2,0));return}
        const w=bright('maze-windmill',m),t=G(m.tower,w,0,0,0),v=G(m.sails,w,0,-H*.634,0);t.scale.setScalar(H);v.scale.setScalar(H);for(const o of[t,v])o.castShadow=o.receiveShadow=true;f.add(t);s.add(v)});
      put('mill',f,x,z,1.5)}
    // chests and loose gold
    for(const k of['chest','hidden','loft']){const[x,z]=k==='loft'?tile(M.rooms.loft,5,2):mid(M.rooms[k]),c=A.chestModel(1.3);c.position.y=0;put('c_'+k,c,x,z,.7)}
    [['gold1',M.rooms.nest,1,6],['gold2',M.rooms.wind,1,1],['gold3',M.rooms.gate,6,1]].forEach(([k,r,i,j])=>{const f=new THREE.Group();for(let n=0;n<7;n++)f.add(G(new THREE.CylinderGeometry(.16,.16,.06,10),new THREE.MeshLambertMaterial({color:'#ffc83a',emissive:'#6a4a00'}),(n%3-1)*.24,.05+(n/3|0)*.07,((n*7)%3-1)*.22));put(k,f,wx(r.c*PITCH+i),wz(r.r*PITCH+j))});
    // the way out
    {const[x]=mid(M.rooms.in),z=wz(-.2),e=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.8),new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.75}));e.position.y=1.4;put('out',e,x,z);e.rotation.y=Math.PI}
    // packs
    for(const k in M.packs){const q=M.packs[k],r=M.rooms[k],[x,z]=mid(r),o2={m:q.m,x,z,yaw:0,reg:id[0],boss:q.boss,sleep:q.sleep};
      if(k==='bridge'){o2.z+=2;o2.path=[[x-3.5,z+2],[x+3.5,z+2]]}if(k==='guard')o2.yaw=-Math.PI/2;Z.packs[k]=makePack(o2)}
    // streaks of wind
    Z.dust=[];for(let i=0;i<26;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(1.6,.03,.03),new THREE.MeshBasicMaterial({color:'#eafcff',transparent:true,opacity:0,depthWrite:false}));q.userData={o:Math.random(),y:.4+Math.random()*2,w:Math.random()};g.add(q);Z.dust.push(q)}
  }
  /* ---------- stones ---------- */
  const stoneAt=(x,y)=>Z.stones.some(b=>b.x===x&&b.y===y);
  function place(b,x,y,snap){if(b.solid)A.dropSolid(b.solid);b.x=x;b.y=y;const[a,c]=tile(Z.M.rooms.blocks,x,y);b.solid=A.solidB(a,c,1.8,1.8,0);b.tx=a;b.tz=c;if(snap)b.g.position.set(a,0,c)}
  function resetStones(){Z.stones.forEach((b,i)=>place(b,...Z.home[i],1))}
  // lean on a stone for a moment and it slides one tile, if the next tile is free
  function push(dt){const s=Z.M.st;for(const b of Z.stones){b.g.position.x+=(b.tx-b.g.position.x)*Math.min(1,dt*9);b.g.position.z+=(b.tz-b.g.position.z)*Math.min(1,dt*9)}
    if(s.free_white)return;const ax=A.want.x,az=A.want.z,L=Math.hypot(ax,az);if(L<2){Z.lean=0;return}
    const h=Math.abs(ax)>Math.abs(az),dx=h?Math.sign(ax):0,dy=h?0:Math.sign(az);
    const b=Z.stones.find(b=>{const u=b.tx-me.x,v=b.tz-me.z,along=h?u*dx:v*dy,side=Math.abs(h?v:u);return along>.7&&along<1.75&&side<.95});
    if(!b||Z.leanOn!==b||Z.leanD!==dx+','+dy){Z.leanOn=b;Z.leanD=dx+','+dy;Z.lean=0;return}
    Z.lean+=dt;if(Z.lean<.28)return;Z.lean=-.15;const x=b.x+dx,y=b.y+dy;
    if(x<1||x>6||y<1||y>6||'#S'.includes(MAPS.blocks[y][x])||stoneAt(x,y)){if(!Z.stuck){Z.stuck=1;say('It will not move that way.',1400)}return}
    Z.stuck=0;place(b,x,y);if(Z.plates.every(q=>stoneAt(...q))){const m=act('free','white');if(m.msg)say(m.msg,3600)}}

  /* ---------- things to use: a button shows when the student stands at one (F on a keyboard) ---------- */
  const offer=A.offer;
  const guarded=k=>Z.M.packs[k]&&!Z.M.st.k[k];
  function spots(k){const M=Z.M,s=M.st,L=[],add=(p,r,t,f)=>{const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<r)L.push([d,t,f])},P=Z.props;
    const V={nest:0,wind2:1,guard:2}[k];if(V!=null)add(P['verse'+V].position,2.1,'Read the tablet',()=>guarded(k)?{msg:'You can’t read with monsters this close. Beat them first.'}:act('verse',V));
    if(k==='statues'&&!s.free_black)for(let i=0;i<4;i++)add(P['bird'+i].position,1.9,'Turn the owl',()=>act('turn',i));
    if(k==='mill'&&!s.mill)for(const c in CHIMES)add(P['chime_'+c].position,2,'Ring the '+c+' chime',()=>{Z.ring=c;Z.ringT=1;return act('chime',c)});
    if(k==='blocks'&&!s.free_white)add(P.reset.position,1.2,'Put the stones back',()=>{resetStones();return act('stones')});
    // chests never open by themselves
    for(const n of['chest','hidden','loft'])if(!s['loot_'+n]&&P['c_'+n].visible&&(n!=='chest'||s.door))add(P['c_'+n].position,2.3,'Open the chest',()=>act('loot',n));
    // the false wall: only a student who stops and leans on that exact spot is asked
    if(k==='chest'&&!s.crack){const d=Z.doors.crack,on=Math.hypot(d.x-me.x,d.z+T/2-me.z)<1.5&&A.want.z<-2;Z.feel=on?(Z.feel||0)+1:Math.max(0,(Z.feel||0)-1);if(Z.feel>14){Z.feel=Math.min(Z.feel,90);L.push([0,'Push the loose stones',()=>act('crack')])}}
    L.sort((a,b)=>a[0]-b[0]);if(L[0])offer(L[0][1],L[0][2]);else offer('',null)}

  function sync(){const M=Z.M=A.data().story.mazes[Z.id],s=M.st,open={ask:s.door,crack:s.crack,lock:s.open,mill:s.mill};for(const k in M.packs)open['pk_'+k]=s.k[k];
    for(const k in Z.doors){const d=Z.doors[k],o=!!open[k];if(o!==d.o){d.o=o;if(o&&d.solid){A.dropSolid(d.solid);d.solid=null}else if(!o)d.solid=A.solidB(d.x,d.z,d.h?1:4,d.h?4:k==='crack'?T:1,0)}}
    for(const k in Z.packs){const P=Z.packs[k],v=!s.k[k];if(P.gone===v||P.gone===undefined)P.home();P.gone=!v;P.show(v)}
    for(const k of['white','black']){const u=Z.props[k].userData;u.k.visible=!s[k];u.c.visible=!s['free_'+k]}
    if(s.free_white&&!Z.fixed){Z.fixed=1;Z.stones.forEach((b,i)=>place(b,...Z.plates[i],1))}else if(!s.free_white&&(Z.fixed||!Z.stones[0].solid)){Z.fixed=0;resetStones()}
    for(const k of['gold1','gold2','gold3'])Z.props[k].visible=!s['loot_'+k];for(const k of['chest','hidden','loft'])Z.props['c_'+k].userData.open=!!s['loot_'+k];
    hud()}

  /* ---------- on the screen: the team's health and a way out ---------- */
  const box=document.createElement('div');box.className='mz';document.querySelector('.hud').appendChild(box);
  const css=document.createElement('style');css.textContent='.mz{position:absolute;left:12px;top:56px;display:none;flex-direction:column;gap:6px;font:700 12px system-ui;text-shadow:0 1px 3px #000}.mz.on{display:flex}.mz div{width:150px}.mz u{display:block;height:9px;margin-top:2px;border-radius:5px;background:rgba(10,16,30,.75);border:1px solid rgba(255,255,255,.4);overflow:hidden;text-decoration:none}.mz u i{display:block;height:100%;background:#6fd36a}.mz u i.low{background:#e0604c}.mz p{margin:0;max-width:210px;font-weight:600;line-height:1.35}.mz p.v{background:rgba(12,16,28,.78);border-radius:8px;padding:6px 9px;max-width:200px}@media(max-width:480px){.mz div{width:96px}.mz p.v{max-width:150px;font-size:11px}}.mz button{pointer-events:auto;align-self:flex-start;font:700 13px system-ui;color:#fff;background:rgba(12,16,28,.8);border:1px solid rgba(255,255,255,.4);border-radius:10px;padding:8px 12px;cursor:pointer}@media(max-height:460px){.mz{top:46px}.mz div{width:110px}}';document.head.appendChild(css);
  function hud(){box.innerHTML='';for(const[n,v]of Z.M.hp){const d=document.createElement('div'),u=document.createElement('u'),i=document.createElement('i');d.textContent=n;i.style.width=Math.round(v*100)+'%';if(v<.35)i.className='low';u.appendChild(i);d.appendChild(u);box.appendChild(d)}
    const b=document.createElement('button');b.textContent='Leave';b.onclick=()=>leave();box.appendChild(b);
    const s=Z.M.st,t=document.createElement('p');t.textContent='Secret rooms '+((s.crack?1:0)+(s.seen.loft?1:0))+' of 2';box.appendChild(t);
    const V=Z.M.verses.filter((v,i)=>s['v'+i]);if(V.length){const n=document.createElement('button');n.textContent=Z.notes?'Hide verses':'Verses '+V.length+' of 3';n.onclick=()=>{Z.notes=!Z.notes;hud()};box.appendChild(n);if(Z.notes)for(const v of V){const q=document.createElement('p');q.className='v';q.textContent='“'+v+'”';box.appendChild(q)}}}

  const sky=scene.background.clone(),fog=[scene.fog.color.clone(),scene.fog.near,scene.fog.far];
  function enter(id,at){if(!Z.g)build(id);Z.on=id;Z.g.visible=true;sync();box.classList.add('on');A.outside(false);
    scene.background.set('#9cc4bd');scene.fog.color.set('#9cc4bd');scene.fog.near=26;scene.fog.far=80;
    const[x,z]=mid(Z.M.rooms[at]||Z.M.rooms.in);A.moveTo(x+(at==='fire'?2:0),z+(at==='fire'?1:1),Math.PI);Z.room=null;Z.wait=1;if(!Z.M.st.free_white)resetStones()}
  function leave(){if(!Z.on)return;const id=Z.on;Z.on=null;offer('',null);Z.g.visible=false;for(const k in Z.packs)Z.packs[k].show(false);box.classList.remove('on');A.outside(true);
    scene.background.copy(sky);scene.fog.color.copy(fog[0]);scene.fog.near=fog[1];scene.fog.far=fog[2];const n=A.NODE[id],[x,z]=A.W2(n.x,n.y);A.moveTo(x,z+4.2,Math.PI);B.mazeOut(id)}

  const touch=(k,x,z,r,f)=>{const on=Math.hypot(x-me.x,z-me.z)<r;Z.t=Z.t||{};if(on&&!Z.t[k]&&!A.busy()){Z.t[k]=1;const m=f();if(m&&m.msg)say(m.msg,3600)}else if(!on)Z.t[k]=0};
  const act=(a,b)=>B.mazeDo(Z.id,a,b);
  function step(dt,now,speed){if(!Z.on)return;const M=Z.M,s=M.st,quiet=A.busy();Z.wait=Math.max(0,Z.wait-dt);
    const k=roomAt(me.x,me.z);if(k&&k!==Z.room){Z.room=k;if(act('see',k).ok)s.seen[k]=1;say(M.rooms[k].n,1600);if(k==='loft')hud();if(k==='mill'&&!s.mill&&M.verses.some((v,i)=>s['v'+i])){Z.notes=true;hud()}}
    if(k&&k!=='mill'&&Z.inMill&&Z.notes){Z.notes=false;hud()}if(k)Z.inMill=k==='mill';
    if(k&&k!=='blocks'&&Z.inBlocks&&!s.free_white)resetStones();if(k)Z.inBlocks=k==='blocks';
    for(const n in Z.doors){const d=Z.doors[n];d.y=(d.y||0)+((d.o?(d.up?2.5:-3.4):0)-(d.y||0))*Math.min(1,dt*2.5);d.g.position.y=d.y}
    Z.roofs[0].visible=!s.seen.loft&&!(roomAt(me.x,me.z)===null&&me.x<X0+(M.rooms.loft.c*PITCH+N)*T&&me.x>X0+M.rooms.loft.c*PITCH*T&&-me.z>(M.rooms.bridge.r*PITCH+N)*T);Z.roofs[1].visible=!s.crack;for(const n of['hidden','loft'])Z.props['c_'+n].visible=!Z.roofs[n==='loft'?0:1].visible;
    const P=Z.props;P.fire.userData.f.scale.y=1+Math.sin(now*.02)*.2;P.fire.userData.f.material.color.set(s.fire?'#ffb04a':'#8a6a5a');for(const n of['white','black']){const q=P[n].userData.k;q.rotation.y=now*.002;q.position.y=1.3+Math.sin(now*.003)*.12}
    Z.birds.forEach((b,i)=>{const w=b.a0+s.owl[i]*Math.PI/2,d=w-b.h.rotation.y;b.h.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7)});
    Z.ringT=Math.max(0,(Z.ringT||0)-dt*.7);for(const n in Z.chimes){const h=Z.chimes[n],lit=s.mill||s.seq.includes(n);h.rotation.z=(Z.ring===n?Math.sin(now*.02)*.35*Z.ringT:0)+Math.sin(now*.0016+h.parent.position.x)*.03;h.children.forEach(q=>q.material.emissive.set(lit?'#a8780a':'#000000'))}
    Z.plateG.forEach((q,i)=>q.material.emissive.set(stoneAt(...Z.plates[i])?'#6a4a00':'#000000'));
    for(const q of Z.smoke){const u=q.userData;u.o=(u.o+dt*.22)%1;q.position.set(1.1*u.o*u.o+Math.sin(u.o*9)*.08,2.1+Math.min(.9,u.o*1.6),-2.6*u.o*u.o);q.scale.setScalar(.5+u.o*1.3);q.material.opacity=.42*(1-u.o)}
    if(s.mill)P.mill.userData.s.rotation.x+=dt*1.6;
    // a long hall: every 5.2 s it blows for 2.8 s, harder than anyone can sprint, back toward the entrance.
    // A pillar within two tiles upwind gives shelter. It stops for good when the windmill turns.
    const w=M.rooms.wind,cyc=(now/1000)%5.2,gust=!s.mill&&cyc<2.8?Math.min(1,cyc*2.5,(2.8-cyc)*4):0,x0=X0+w.c*PITCH*T,LEN=2*PITCH*T,z0=-(w.r*PITCH+N)*T,soon=!s.mill&&cyc>4.6;
    for(const q of Z.dust){const u=q.userData;u.o=(u.o+dt*.75)%1;q.position.set(x0+LEN*(1-u.o),u.y,z0+N*T*u.w);q.material.opacity=Math.max(gust*.7,soon?.22:0)}
    if(me.x>x0&&me.x<x0+LEN&&me.z<z0+N*T&&me.z>z0&&gust&&!quiet){const i=Math.floor((me.x-X0)/T),j=Math.floor(-me.z/T);let hide=false;for(let a=1;a<3;a++)if(!Z.tiles.has(key(i+a,j)))hide=true;
      if(!hide){const nx=me.x-gust*19*dt,q=A.pushOut(nx,me.z,A.BODY);if(q&&walk(q[0],q[1])){me.x=q[0];me.z=q[1]}}if(!Z.told){Z.told=1;say('Nobody can run against this wind. Hide behind a pillar, then move when it drops.',4600)}}
    if(k==='blocks'&&!quiet)push(dt);if(quiet||Z.wait)offer('',null);else spots(k);
    if(!quiet&&!Z.wait){
      for(const n in Z.packs){const q=Z.packs[n];if(q.gone)continue;const rm=M.rooms[n],[cx,cz]=mid(rm),hit=q.step(dt,now,speed,(x,z)=>Math.abs(x-cx)<N*T/2+3&&Math.abs(z-cz)<N*T/2+3);
        if(hit){const r=B.mazeFight(Z.id,n,hit==='sneak'?'sneak':'face');if(r&&r.ok){A.freeze();q.home();return}q.home();q.cd=4;if(r&&r.msg)say(r.msg)}}
      const p=n=>[P[n].position.x,P[n].position.z];
      touch('fire',...p('fire'),2.3,()=>act('fire'));for(const n of['white','black'])if(s['free_'+n]&&!s[n])touch(n,...p(n),2.1,()=>act('take',n));
      if(!s.mill)touch('mill',...p('mill'),2.4,()=>({msg:'The windmill is stuck. Four chimes hang around it. They want to be rung in the right order.'}));
      for(const n of['gold1','gold2','gold3'])if(P[n].visible)touch(n,...p(n),1.4,()=>act('loot',n));
      const D=Z.doors;if(!s.door)touch('ask',D.ask.x,D.ask.z,2.6,()=>act('ask'));if(!s.open)touch('lock',D.lock.x,D.lock.z,2.6,()=>act('lock'));if(!s.mill)touch('dmill',D.mill.x,D.mill.z,2.6,()=>({msg:'Ropes run from these bars to the windmill.'}));
      for(const n in M.packs)if(D['pk_'+n]&&!s.k[n])touch('pk'+n,D['pk_'+n].x,D['pk_'+n].z,2.6,()=>({msg:'The bars only lift when the '+(n==='gate'?'gate keepers':'guards')+' are beaten.'}));
      touch('out',...p('out'),1.3,()=>{leave();return null})}
    else for(const n in Z.packs)if(!Z.packs[n].gone)Z.packs[n].step(0,now,0)}
  // the map draws itself as rooms are found
  function mini(x,W,H){x.fillStyle='#101a1c';x.fillRect(0,0,W,H);if(!Z.M)return;const s=Z.M.st,R=Z.M.rooms,q=62,ox=W/2-1.5*q-4,oy=H-46,cx=r=>ox+r.c*q,cy=r=>oy-r.r*q;
    x.lineWidth=12;x.strokeStyle='#5c6f69';for(const[a,b,k]of Z.M.links){const A1=s.seen[a],B1=s.seen[b];if(!(A1||B1)||(k==='crack'&&!s.crack)||(b==='loft'&&!s.seen.loft))continue;const f=A1&&B1?1:.5,P=A1?R[a]:R[b],Q=A1?R[b]:R[a];x.beginPath();x.moveTo(cx(P),cy(P));x.lineTo(cx(P)+(cx(Q)-cx(P))*f,cy(P)+(cy(Q)-cy(P))*f);x.stroke()}
    for(const k in R)if(s.seen[k]){const r=R[k];x.fillStyle=Z.M.packs[k]&&!s.k[k]?'#c2553e':k==='fire'?'#ffb04a':'#9fb8ae';x.fillRect(cx(r)-19,cy(r)-19,38,38)}
    const px=ox+((me.x-X0)/T-N/2)/PITCH*q,py=oy-((-me.z/T)-N/2)/PITCH*q;x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.arc(px,py,8,0,7);x.stroke();x.fill()}
  return{Z,enter,leave,step,walk,mini,update(){if(Z.g)sync()},get on(){return!!Z.on},get top(){return!!Z.on&&Z.room==='blocks'},mid,roomAt}}
