/* ================================================================
   HOW EACH CAMP LOOKS: outline, walls, gate, secret way in and what
   stands inside. Used by realm-camps.js, one entry per camp in KINDS.
   Places are metres from the middle of the camp, the gate toward +z.
     poly   the outline, from the gate's right post round the back to
            its left post. No two camps share one.
     gap    the secret way in: which side of the outline, and how far along
     ground what the yard is made of: dirt, stone, or the grass that is there
   Each camp is built into a few merged meshes, so all its detail costs
   about as many draw calls as one tree.
   ================================================================ */
const DOOR=2.3,HOLE=1.7;
export const KINDS={
  // Meadow Path: the miller's own farmyard, walled in with his hay and his wagons
  g1:{poly:[[DOOR,6.2],[7.2,5.9],[8.4,1.6],[7.6,-5.2],[.5,-7.6],[-7.8,-5],[-7.6,5.4],[-DOOR,6.2]],gap:[5,.5],ground:'dirt',wall:'hay',thick:1.1,cage:[4,-4.2],chest:[1.1,-5.2]},
  // Whispering Brook: a dam of driftwood, bent round the water it holds back
  g2:{poly:[[DOOR,9.6],[6.5,8.4],[9.9,3.6],[10.2,-2.6],[6.6,-8.6],[1,-7.6],[-3.5,-10],[-8.4,-7],[-9.2,-1],[-5.4,2.6],[-6.2,7.8],[-DOOR,9.6]],gap:[2,.42],ground:'dirt',wall:'logs',thick:1.1,cage:[-4.4,-6.8],chest:[-.9,-6],tower:[6.8,-4.4],lamp:[0,0,5.4,5.6]},
  // Sprout Grove: the gardeners' walled garden, a narrow walk that opens wide, grown shut
  g4:{poly:[[DOOR,10.9],[4.1,10.5],[4.4,3.6],[10.7,2.8],[10.5,-4.8],[4.6,-10.4],[-4,-10.7],[-10.4,-5],[-9.8,2],[-4.3,3.4],[-4,10.5],[-DOOR,10.9]],gap:[7,.5],ground:'grass',wall:'hedge',thick:1.5,cage:[-4.2,-7.2],chest:[-.7,-7.7],tower:[8,-1],lamp:[0,-2.6,6,4.6]},
  // Bramble Thicket: a square stone fort with a keep, under thorns
  g7:{poly:[[DOOR,9.4],[8.6,9.4],[8.6,-9.2],[-8.6,-9.2],[-8.6,9.4],[-DOOR,9.4]],gap:[3,.62],ground:'stone',wall:'stone',thick:1.1,cage:[-5.4,-6.4],chest:[-2.2,-7.2],tower:[6.2,-6.6],lamp:[0,1.4,5.6,5.4],
    inner:[[-8.2,-3.4,-1.6,-3.4],[4,-3.4,8.2,-3.4]]}};
const PLAIN={ground:'dirt',wall:'logs',thick:1};
export function kindOf(id,r){if(KINDS[id])return KINDS[id];   // a camp with no design of its own yet: eight sides
  const p=[[DOOR,r*.9]];for(let i=1;i<8;i++){const a=i/8*Math.PI*2;p.push([Math.sin(a)*r*.93,Math.cos(a)*r*.93])}p.push([-DOOR,r*.9]);
  return KINDS[id]={...PLAIN,poly:p,gap:[6,.5],cage:[-r*.36,-r*.6],chest:[-r*.04,-r*.62],tower:[r*.6,-r*.1]}}

// how far inside the outline a spot is, in metres; below 0 it is outside
export function depth(poly,x,z){let d=1e9,inn=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[ax,az]=poly[j],[bx,bz]=poly[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
    d=Math.min(d,Math.hypot(x-ax-dx*t,z-az-dz*t));if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inn=!inn}
  return inn?d:-d}
// the straight pieces of wall, with the secret way left out, and where that is. rot turns a piece so +z faces out.
export function sides(K){const S=[];let hole=null;
  for(let i=0;i<K.poly.length-1;i++){const[ax,az]=K.poly[i],[bx,bz]=K.poly[i+1],len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,rot=Math.atan2(-uz,ux),part=(a,b)=>S.push({ax:ax+ux*a,az:az+uz*a,ux,uz,len:b-a,rot,x:ax+ux*(a+b)/2,z:az+uz*(a+b)/2});
    if(i===K.gap[0]){const m=len*K.gap[1];hole={x:ax+ux*m,z:az+uz*m,rot,ux,uz};part(0,m-HOLE);part(m+HOLE,len)}else part(0,len)}
  return{S,hole}}

/* ---------- a kit of coloured pieces, merged by material ---------- */
export function makeKit(A,seed){const{THREE}=A,bins={},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),C=new THREE.Color();
  let s=seed;const rnd=(a=1,b)=>{s=(s*16807)%2147483647;const v=(s&0xffff)/0x10000;return b===undefined?v*a:a+v*(b-a)};
  const geo={};const raw=(k,f)=>geo[k]||(geo[k]=(g=>g.index?g.toNonIndexed():g)(f()));
  const G={box:raw('box',()=>new THREE.BoxGeometry(1,1,1)),log:raw('log',()=>new THREE.CylinderGeometry(1,1,1,7)),peg:raw('peg',()=>new THREE.CylinderGeometry(.8,1,1,5)),cone:raw('cone',()=>new THREE.ConeGeometry(1,1,7)),pyr:raw('pyr',()=>new THREE.ConeGeometry(1,1,4).rotateY(Math.PI/4)),
    ball:raw('ball',()=>new THREE.IcosahedronGeometry(1,1)),rock:raw('rock',()=>new THREE.DodecahedronGeometry(1,0)),drum:raw('drum',()=>new THREE.CylinderGeometry(1,1,1,12)),ring:raw('ring',()=>new THREE.TorusGeometry(1,.1,5,14)),bow:raw('bow',()=>new THREE.TorusGeometry(1,.09,5,10,Math.PI)),dome:raw('dome',()=>new THREE.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2)),
    ridge:raw('ridge',()=>{const g=new THREE.BufferGeometry(),v=[[-1,0,1],[1,0,1],[0,1,1],[-1,0,-1],[1,0,-1],[0,1,-1]],t=[0,1,2,4,3,5,0,2,5,0,5,3,1,4,5,1,5,2],p=[];t.forEach(i=>p.push(...v[i]));g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g})};
  /* put(kind,'box','#color',[x,y,z],[w,h,d],[rx,ry,rz]). Everything sits in the camp's own axes;
     at(x,z,rot) starts a group of pieces, so a wagon can be written once and stood anywhere. */
  const base=new THREE.Matrix4(),L=new THREE.Matrix4(),P=new THREE.Vector3(),Z=new THREE.Vector3(),v=new THREE.Vector3();
  function at(x,z,rot,y){base.makeRotationY(rot||0);base.setPosition(x||0,y||0,z||0)}
  function put(kind,g,color,p,sz,r){const b=bins[kind]||(bins[kind]={p:[],c:[]}),src=G[g].attributes.position;r=r||[0,0,0];if(typeof sz==='number')sz=[sz,sz,sz];
    L.compose(P.set(...p),Q.setFromEuler(E.set(...r)),Z.set(...sz));M.multiplyMatrices(base,L);C.set(color);const k=rnd(.88,1.1);
    for(let i=0;i<src.count;i++){v.fromBufferAttribute(src,i).applyMatrix4(M);b.p.push(v.x,v.y,v.z);b.c.push(C.r*k,C.g*k,C.b*k)}}
  // a leafy lump: a ball with every corner pushed about
  function lump(kind,color,p,sz){const n=bins[kind]?bins[kind].p.length:0;put(kind,'ball',color,p,sz,[rnd(6),rnd(6),0]);const b=bins[kind].p;for(let i=n;i<b.length;i+=3){const h=Math.sin(b[i]*7.1+b[i+1]*5.3)*Math.cos(b[i+2]*6.7+b[i+1]*3.1)*.13;b[i]+=h;b[i+1]+=h;b[i+2]-=h}}
  function done(g,indoors){for(const k in bins){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(bins[k].p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(bins[k].c,3));q.computeVertexNormals();const m=new THREE.Mesh(q,A.campMat(k));m.castShadow=m.receiveShadow=!indoors;g.add(m)}}
  return{put,at,lump,rnd,done}}
export function campMats(A){const M={},make={wood:()=>new A.THREE.MeshLambertMaterial({vertexColors:true,side:A.THREE.DoubleSide}),hay:()=>A.tiled('#ffffff','grass',2.2,{vertexColors:true}),leaf:()=>A.tiled('#ffffff','grass',2.6,{vertexColors:true}),stone:()=>A.tiled('#ffffff','paving',2.4,{vertexColors:true})};
  M.glow=new A.THREE.MeshBasicMaterial({vertexColors:true});   // fire and lamps: not lit by the sun
  return k=>M[k]||(M[k]=A.seeThrough(make[k]()))}

const WOOD='#80593a',DARK='#4f3826',PALE='#c9a26b',HAY='#e0b84e',ROPE='#8a6a35',SACK='#e6dabb',ROCK='#8f958f',RED='#b5402f',IRON='#3c3f46';

/* ---------- walls ---------- */
const WALLS={
  hay(K,s){const{put,at,rnd}=K,n=Math.max(1,Math.round(s.len/1.55)),w=s.len/n;at(s.ax,s.az,s.rot);
    for(let row=0;row<3;row++)for(let i=0;i<n;i++){if(row===1&&rnd()<.12||row===2&&rnd()<.62)continue;const x=(i+.5+(row%2?.28:0))*w,y=.42+row*.8,t=rnd(-.07,.07);if(x>s.len-.3)continue;
      put('hay','box',HAY,[x,y,rnd(-.1,.1)],[w*.97,.8,1.05],[0,t,rnd(-.02,.02)]);for(const q of[-.27,.27])put('wood','box',ROPE,[x+q*w,y,0],[.05,.83,1.1],[0,t,0])}
    for(let i=0;i<s.len;i+=1.3)put('hay','cone',HAY,[i+rnd(.6),.12,rnd(.6,.9)],[.5,.28,.45],[0,rnd(3),0])},
  logs(K,s){const{put,at,rnd}=K;at(s.ax,s.az,s.rot);
    for(let row=0;row<4;row++){let x=-.4+rnd(-.4,.2);while(x<s.len){const l=Math.min(rnd(2.4,4.2),s.len+.6-x),r=.36-row*.035+rnd(.05),y=.3+row*.56,z=(row%2?.12:-.12)+rnd(-.08,.08),t=rnd(-.05,.05);if(l<.8)break;
        put('wood','log',row%2?'#8a6a4c':'#745640',[x+l/2,y,z],[r,l,r],[0,t,Math.PI/2+rnd(-.03,.03)]);put('wood','log',PALE,[x+l/2,y,z],[r*.8,l+.05,r*.8],[0,t,Math.PI/2]);x+=l*.94}}
    for(let i=.6;i<s.len;i+=2.3)for(const z of[-.55,.55])put('wood','peg',DARK,[i+rnd(.4),1.25,z],[.14,2.7+rnd(.5),.14],[z*.12,0,rnd(-.08,.08)]);
    for(let i=.3;i<s.len;i+=.9){put('stone','rock','#6d6a58',[i+rnd(.4),.12,(rnd()<.5?-1:1)*rnd(.6,.95)],[rnd(.3,.55),rnd(.22,.4),rnd(.3,.5)],[0,rnd(3),0]);if(rnd()<.6)put('wood','peg','#8d7a58',[i,1.9,rnd(-.3,.3)],[.05,rnd(1.2,2),.05],[rnd(-.9,.9),0,rnd(-1.1,1.1)])}},
  hedge(K,s){const{put,at,lump,rnd}=K,g=['#4f8f3c','#3f7d38','#64a045'];at(s.ax,s.az,s.rot);
    for(let i=.2;i<s.len;i+=.95){lump('leaf',g[rnd(3)|0],[i,.7,rnd(-.15,.15)],[.95,rnd(.95,1.1),.85]);lump('leaf',g[rnd(3)|0],[i+rnd(-.2,.3),rnd(1.6,2),rnd(-.2,.2)],[rnd(.7,.95),rnd(.65,.85),.75]);
      for(let k=0;k<3;k++)if(rnd()<.45)put('wood','ball',['#f3b7cc','#fff3e2','#e86a8a'][rnd(3)|0],[i+rnd(-.4,.4),rnd(.6,2.3),(rnd()<.5?-1:1)*rnd(.72,.88)],.11)}
    for(let i=1;i<s.len-.6;i+=rnd(2.6,4)){const r=rnd(1,1.5);put('wood','bow','#6b4a33',[i,-.1,rnd(-.5,.5)],[r,r*1.25,r*1.5],[0,Math.PI/2+rnd(-.5,.5),0])}},
  stone(K,s){const{put,at,rnd}=K,c=['#a0a49a','#8b9189','#b0ada0'];at(s.ax,s.az,s.rot);const low=s.low?1:0;
    for(let row=0;row<4-low;row++){let x=0;while(x<s.len-.05){let l=rnd(.8,1.7);if(s.len-x-l<.5)l=s.len-x;if(!(row===3&&rnd()<.38)&&!(row===2&&rnd()<.07)){put('stone','box',c[rnd(3)|0],[x+l/2,.42+row*.74,rnd(-.05,.05)],[l*.97,.72,(low?.7:1.05)-row*.05],[0,rnd(-.025,.025),0]);
          if(row===2&&!low&&rnd()<.4)put('leaf','ball','#5b8a45',[x+l/2,2.32,0],[l*.45,.12,.5])}x+=l}}
    if(low)return;for(let i=.8;i<s.len-1;i+=rnd(2.2,3.2)){const r=rnd(1.1,1.6),t=rnd(-.5,.5),sd=rnd()<.5?-1:1;put('wood','bow','#4a3a33',[i+r*.6,.8,sd*.45],[r,r*1.5,2.4],[0,t,0]);   // brambles over the wall, thorns and all
      for(let k=1;k<7;k++){const a=k/7*Math.PI;at(s.ax,s.az,s.rot);put('wood','cone','#8d3b34',[i+r*.6+Math.cos(a)*r*1.12*Math.cos(t),.8+Math.sin(a)*r*1.66,sd*.45-Math.cos(a)*r*Math.sin(t)],[.07,.32,.07],[0,0,a-Math.PI/2])}}}};

/* ---------- things that stand in a camp ---------- */
function props(K){const{put,at,lump,rnd}=K,O={
  wheel(x,y,z,r,ry,rx){put('wood','ring',DARK,[x,y,z],[r,r,r*1.3],[rx||0,ry||0,0]);for(let i=0;i<3;i++)put('wood','box',WOOD,[x,y,z],[r*1.9,.09,.09],[rx||0,ry||0,i*Math.PI/3]);put('wood','ball',DARK,[x,y,z],.16)},
  wagon(x,z,rot,tip){at(x,z,rot,tip?.35:0);const t=tip||0;put('wood','box',WOOD,[0,1,0],[3.4,.16,1.5],[t,0,0]);for(const s of[-1,1]){put('wood','box',WOOD,[0,1.35,s*.72],[3.4,.6,.1],[t,0,0]);put('wood','box',WOOD,[s*1.68,1.3,0],[.1,.5,1.45],[t,0,0]);for(const q of[-1.1,1.1])O.wheel(q,.62,s*.92,.6,0,t)}put('wood','box',DARK,[2.7,.7,0],[2,.1,.1],[0,0,-.3])},
  sack(x,z,y){put('wood','ball',SACK,[x,(y||0)+.3,z],[.4,.34,.32],[0,rnd(3),0]);put('wood','peg',ROPE,[x,(y||0)+.62,z],[.1,.16,.1])},
  barrel(x,z){put('wood','drum',WOOD,[x,.5,z],[.42,1,.42]);for(const y of[.25,.75])put('wood','drum',IRON,[x,y,z],[.445,.07,.445])},
  crate(x,z,y){put('wood','box',PALE,[x,(y||0)+.4,z],.78,[0,rnd(1),0])},
  scarecrow(x,z,c){put('wood','peg',DARK,[x,1.1,z],[.09,2.2,.09]);put('wood','box',DARK,[x,1.55,z],[1.7,.1,.1]);put('wood','box',c,[x,1.25,z],[.7,.9,.28]);put('hay','ball',HAY,[x,2.15,z],.3);put('hay','cone',HAY,[x,2.5,z],[.55,.5,.55]);for(const s of[-.85,.85])put('hay','cone',HAY,[x+s,1.5,z],[.14,.4,.14])},
  tent(x,z,rot,c,w,h,l){at(x,z,rot);put('wood','ridge',c,[0,0,0],[w,h,l]);put('wood','box',DARK,[0,h+.02,0],[.12,.12,l*2+.5]);for(const s of[-1,1])put('wood','ridge','#2b2320',[0,0,s*(l+.01)],[w*.42,h*.72,.01])},
  reedhut(x,z,r){put('hay','drum','#b79a56',[x,.55,z],[r*.92,1.1,r*.92]);put('hay','cone','#c9ab5e',[x,1.75,z],[r*1.3,1.7,r*1.3]);put('wood','drum',ROPE,[x,1.02,z],[r*1.02,.1,r*1.02]);put('wood','box','#2b2320',[x+r*.62,.5,z+r*.62],[.75,1,.4],[0,Math.PI/4,0])},
  pumpkin(x,z,r){for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put('wood','ball','#e0812c',[x+Math.sin(a)*r*.42,r*.68,z+Math.cos(a)*r*.42],[r*.55,r*.7,r*.55])}put('wood','peg','#5d7a35',[x,r*1.42,z],[r*.13,r*.4,r*.13],[.2,0,.2])},
  bed(x,z,rot,w,d,what){at(x,z,rot);put('wood','box','#5a4030',[0,.18,0],[w,.3,d]);for(const s of[-1,1]){put('wood','box',WOOD,[0,.2,s*d/2],[w+.2,.42,.12]);put('wood','box',WOOD,[s*w/2,.2,0],[.12,.42,d])}
    for(let i=.5;i<w;i+=.85)for(let j=.45;j<d;j+=.75){const px=i-w/2,pz=j-d/2;if(rnd()<.2)continue;if(what==='cabbage'){lump('leaf','#8cc063',[px,.48,pz],[.3,.24,.3])}else if(what==='carrot'){put('leaf','cone','#5fa04a',[px,.55,pz],[.16,.5,.16])}else{put('wood','peg','#5d8a3f',[px,.6,pz],[.04,.6,.04]);put('wood','ball',what,[px,.95,pz],[.17,.13,.17])}}},
  target(x,z,rot){at(x,z,rot);for(const s of[-.5,.5])put('wood','box',DARK,[s,.7,-.1],[.1,1.6,.1],[.2,0,0]);[['#e8dcc0',.75],[RED,.55],['#e8dcc0',.34],[RED,.15]].forEach(([c,r],i)=>put('wood','drum',c,[0,1.1,.05+i*.03],[r,.1,r],[Math.PI/2,0,0]));put('wood','box',WOOD,[.2,1.25,.5],[.04,.04,.8],[.1,.1,0])}};return O}

/* ---------- each camp's gate, gap, tower and yard. solid(x,z,r) and wall(x,z,w,d,rot) keep people out of things ---------- */
const YARD={
  g1(K,O,s,z){const{put,at,rnd}=K;at();
    for(const q of[-1,1]){put('wood','peg',DARK,[q*2.35,1.7,z],[.2,3.4,.2]);O.wheel(q*2.45,1,z+.45,.95,0);for(let i=0;i<2;i++)O.sack(q*(3.1+i*.6),z+1)}
    put('wood','box',WOOD,[0,3.35,z],[5.6,.3,.3],[0,0,.03]);put('wood','box',PALE,[0,2.75,z+.05],[2.2,.7,.12],[0,0,-.05]);for(const q of[-.7,.7])put('wood','box',ROPE,[q,3.15,z],[.05,.4,.05]);
    O.wagon(7.7,3.9,-1.3);s.c(7.6,3.9,1.2);O.wagon(-7.1,-6,2.6,-.5);O.tent(-5.3,2.4,.5,'#d9cba6',1.5,2,1.5);s.c(-5.3,2.4,1.5);
    at();put('hay','dome',HAY,[5.7,0,.3],[1.7,2,1.6]);put('hay','cone',HAY,[5.7,2.2,.3],[.9,.9,.9]);s.c(5.7,.3,1.6);put('wood','peg',DARK,[4.4,.9,1.4],[.05,2.2,.05],[.3,0,.5]);
    // the millstone they rolled off his mill
    put('stone','drum',ROCK,[-.9,.25,-1.2],[1.1,.34,1.1]);put('wood','drum',DARK,[-.9,.4,-1.2],[.22,.1,.22]);s.c(-.9,-1.2,1);
    for(const[x,z2,y]of[[-6.6,-1.4],[-6.2,-2],[-6.7,-2.2],[-6.5,-1.8,.55],[3,4.7],[3.6,4.5]])O.sack(x,z2,y);s.c(-6.5,-1.9,.7);O.scarecrow(4.7,3.6,RED);s.c(4.7,3.6,.3);O.barrel(6.6,-2.6);O.crate(6.5,-3.7);s.c(6.5,-3.1,.8);O.pumpkin(-3.4,4.4,.42);O.pumpkin(-2.9,4.9,.3)},
  g2(K,O,s,z){const{put,at,rnd}=K;at();
    for(const q of[-1,1]){put('wood','log','#745640',[q*2.4,1.9,z],[.34,4.2,.34],[0,0,-q*.1]);put('wood','log','#8a6a4c',[q*2.9,1.5,z-.1],[.24,3.4,.24],[0,0,q*.22]);put('stone','rock',ROCK,[q*2.7,.3,z+.7],[.8,.6,.6])}
    put('wood','log','#8a6a4c',[0,3.8,z],[.22,5.8,.22],[0,0,Math.PI/2+.06]);for(let i=0;i<7;i++)put('wood','peg','#cbb68c',[-2+i*.66,3.3,z],[.03,rnd(.6,1.1),.03]);
    O.reedhut(-6.9,-3.4,1.25);s.c(-6.9,-3.4,1.25);O.reedhut(-4.1,6.4,1.1);s.c(-4.1,6.4,1.1);
    // the pond's jetty, fish racks, a boat turned over
    for(let i=0;i<7;i++)put('wood','box',PALE,[3.1+i*.5,.3,1.4],[.44,.1,1.3],[0,rnd(-.05,.05),0]);for(const a of[3.1,4.6,6.1])for(const q of[-.6,.6])put('wood','peg',DARK,[a,.4,1.4+q],[.1,1,.1]);
    for(const x of[2,4.2])put('wood','peg',DARK,[x,.9,-2.6],[.08,1.9,.08]);put('wood','box',DARK,[3.1,1.75,-2.6],[2.6,.08,.08]);for(let i=0;i<5;i++){put('wood','ball','#9db7c0',[2.3+i*.4,1.35,-2.6],[.1,.3,.05]);put('wood','cone','#9db7c0',[2.3+i*.4,1.02,-2.6],[.1,.16,.04])}s.w(3.1,-2.6,2.5,.3,0);
    at(5.1,6.6,.7);put('wood','ball','#8f5a3a',[0,.35,0],[1.7,.62,.72]);put('wood','box',PALE,[0,.95,0],[3,.08,.1]);s.c(5.1,6.6,1);at();O.barrel(-7.4,-5.6);O.barrel(3.4,7.6);s.c(-7.4,-5.6,.45);s.c(3.4,7.6,.45)},
  g4(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // a rose arch
    for(const q of[-1,1]){for(const d of[-.35,.35])put('wood','peg',PALE,[q*2.35,1.6,z+d],[.09,3.2,.09]);for(let y=.5;y<3.2;y+=.6)put('wood','box',PALE,[q*2.35,y,z],[.07,.07,.75])}
    put('wood','bow',PALE,[0,3.1,z-.35],[2.35,1.1,1]);put('wood','bow',PALE,[0,3.1,z+.35],[2.35,1.1,1]);
    for(let i=0;i<=14;i++){const a=i/14*Math.PI,x=Math.cos(a)*2.4,y=3.1+Math.sin(a)*1.15;lump('leaf','#4f8f3c',[x,y,z],[.42,.3,.5]);put('wood','ball',i%2?'#e86a8a':'#fff3e2',[x*1.05,y+.2,z+rnd(-.4,.4)],.14)}
    for(const q of[-1,1])for(let y=.4;y<3;y+=.7)lump('leaf','#4f8f3c',[q*2.45,y,z],[.36,.45,.5]);
    O.bed(6.6,.9,.05,3.2,1.6,'cabbage');s.w(6.6,.9,3.3,1.7,.05);O.bed(-7.4,.1,0,2.6,1.6,'#e8574a');s.w(-7.4,.1,2.7,1.7,0);O.bed(1.4,-2.6,.35,3,1.5,'carrot');s.w(1.4,-2.6,3.1,1.6,.35);O.bed(7.6,-4.2,-.6,2.4,1.3,'#f1c24a');s.w(7.6,-4.2,2.5,1.4,-.6);
    // the greenhouse they fell on
    at(-8,-4.4,.7);for(const x of[-1.2,0,1.2]){put('wood','box','#e9e4d4',[x,.8,-.8],[.08,1.6,.08],[.1,0,x*.1]);put('wood','box','#e9e4d4',[x,.6,.8],[.08,1.2,.08],[-.3,0,.1]);put('wood','box','#e9e4d4',[x,1.6,0],[.07,.07,1.8],[.35,0,0])}for(const d of[-.8,.8])put('wood','box','#e9e4d4',[0,1.2+(-d*.3),d],[2.6,.07,.07],[0,0,.08]);put('leaf','ball','#5b8a45',[0,.3,0],[.8,.35,.5]);s.c(-8,-4.4,1.1);
    at();O.scarecrow(2.6,-8.2,'#5a7fa8');s.c(2.6,-8.2,.3);O.pumpkin(-2.6,1.6,.55);O.pumpkin(-3.4,2.1,.36);O.pumpkin(3.4,2.4,.75);s.c(3.4,2.4,.8);s.c(-2.8,1.8,.7)},
  g7(K,O,s,z){const{put,at,rnd}=K;at();
    // corner towers, two with roofs left
    [[8.6,9.4,1],[8.6,-9.2,0],[-8.6,-9.2,1],[-8.6,9.4,0]].forEach(([x,q,roof])=>{for(let r=0;r<5;r++)for(let i=0;i<9;i++){if(r===4&&(i%2||(!roof&&i>4)))continue;const a=(i+(r%2)/2)/9*Math.PI*2;put('stone','box',['#a0a49a','#8b9189','#b0ada0'][rnd(3)|0],[x+Math.sin(a)*1.25,.45+r*.86,q+Math.cos(a)*1.25],[1,.84,.6],[0,a,0])}
      put('stone','drum','#7f857d',[x,1.7,q],[1.1,3.4,1.1]);if(roof){put('wood','cone','#8d3b34',[x,5.6,q],[2,2,2]);for(let i=0;i<4;i++){const a=i/4*6.28+.4;put('wood','peg',DARK,[x+Math.sin(a)*1.1,4.3,q+Math.cos(a)*1.1],[.1,1.2,.1])}}s.c(x,q,1.6)});
    // the gatehouse
    for(const q of[-1,1]){for(let r=0;r<5;r++)put('stone','box',r%2?'#a0a49a':'#8b9189',[q*2.75,.5+r*.9,z],[1.3,.88,1.5],[0,rnd(-.04,.04),0]);put('wood','box',RED,[q*2.75,2.9,z+.8],[.8,1.9,.06]);put('wood','pyr',RED,[q*2.75,1.8,z+.8],[.55,.6,.04],[Math.PI,0,0])}
    put('stone','box','#b0ada0',[0,4.4,z],[4.6,.8,1.3]);for(let i=-2;i<3;i++)put('stone','box','#8b9189',[i*1.05,5.05,z],[.6,.55,1.1]);for(let i=-3;i<4;i++)put('wood','cone',IRON,[i*.55,3.85,z],[.07,.5,.07],[Math.PI,0,0]);
    O.tent(-6,6.3,.5,RED,1.7,2.4,1.7);s.c(-6,6.3,1.7);at();for(const q of[.6,3])O.target(7.5,q,-Math.PI/2);s.w(7.6,1.8,.8,4,0);
    // a ballista aimed at the gate
    at(5,6.4,.5);put('wood','box',DARK,[0,.5,0],[.5,.3,2.4],[-.12,0,0]);put('wood','box',WOOD,[0,.72,.1],[.26,.18,2.8],[-.12,0,0]);put('wood','bow',WOOD,[0,.95,1],[1.3,.7,1.2],[Math.PI/2-.12,0,0]);for(const q of[-1,1])O.wheel(q*.6,.5,-.3,.5,Math.PI/2);put('wood','box',PALE,[0,.9,.6],[.08,.08,2.2],[-.12,0,0]);s.c(5,6.4,1.2);
    at();for(let i=0;i<4;i++){put('wood','peg',WOOD,[-7.7,1.1,-1.8+i*.5],[.05,2.2,.05],[0,0,.18]);put('stone','cone','#b8bcc4',[-7.9,2.3,-1.8+i*.5],[.1,.35,.1])}O.barrel(3.4,-4.4);O.crate(-7.4,-.9);O.crate(7.4,-2.3);O.crate(7.5,-2.2,.8);s.c(7.4,-2.3,.6);s.c(3.4,-4.4,.45)}};
const BREACH={hay:(K,h)=>{const O=props(K);K.at(h.x,h.z,h.rot);K.put('hay','box',HAY,[-1.4,.35,.9],[1.4,.7,1],[0,.7,.1]);K.put('hay','box',HAY,[1.5,.3,-1],[1.4,.7,1],[.2,-.5,0]);O.wheel(1.7,.15,1.1,.7,0,1.5)},
  logs:(K,h)=>{K.at(h.x,h.z,h.rot);for(const[x,z,r]of[[-1.5,.9,.6],[1.6,1.2,-.7],[1.5,-.9,.4]])K.put('wood','log','#745640',[x,.22,z],[.26,1.9,.26],[0,r,Math.PI/2+.1])},
  hedge:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<6;i++)K.lump('leaf','#7a9a4a',[K.rnd(-1.6,1.6),.1,K.rnd(-1.3,1.3)],[.5,.2,.45]);K.put('wood','bow','#6b4a33',[0,0,.2],[1.9,2.2,1.6])},
  stone:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<10;i++)K.put('stone','box','#8b9189',[(K.rnd()<.5?-1:1)*K.rnd(1,1.9),.2,K.rnd(-1.7,1.9)],[K.rnd(.4,.8),.45,.5],[K.rnd(.5),K.rnd(3),K.rnd(.5)])}};
const TOWER={   // each has its floor at 4.5, where the lookout stands
  g2(K,x,z){const{put,at,rnd}=K;at(x,z);put('wood','log','#745640',[0,3.4,0],[.3,6.8,.3]);put('wood','drum',WOOD,[0,4.42,0],[1.2,.16,1.2]);put('wood','ring',WOOD,[0,5.2,0],[1.2,1.2,1],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*6.28;put('wood','peg',DARK,[Math.sin(a)*1.18,4.85,Math.cos(a)*1.18],[.06,.8,.06])}
    put('wood','box','#d9cba6',[1,6.2,0],[1.9,.9,.05],[0,.3,.06]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,.36],[.8,.08,.08]);for(const q of[-1,1])put('wood','peg',ROPE,[q*1.1,2.2,0],[.03,4.9,.03],[0,0,q*.45])},
  g4(K,x,z){const{put,at,lump,rnd}=K;at(x,z);put('wood','log','#6b4a33',[0,2.2,0],[.75,4.5,.75]);for(let i=0;i<6;i++){const a=i/6*6.28;put('wood','cone','#6b4a33',[Math.sin(a)*.85,.45,Math.cos(a)*.85],[.4,1.4,.4],[Math.cos(a)*.6,0,-Math.sin(a)*.6])}put('wood','drum',WOOD,[0,4.42,0],[1.4,.16,1.4]);
    for(let i=0;i<7;i++){const a=i/7*6.28+.2;lump('leaf',i%2?'#4f8f3c':'#64a045',[Math.sin(a)*1.45,4.2+rnd(.2),Math.cos(a)*1.45],[.6,.45,.6])}put('wood','log','#6b4a33',[-1,5.7,-.8],[.2,2.6,.2],[0,0,.2]);lump('leaf','#3f7d38',[-1.3,7.2,-.9],[1.3,.9,1.2]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,.82],[.8,.08,.1])},
  g7(K,x,z){const{put,at,rnd}=K;at(x,z);for(let r=0;r<5;r++)for(let i=0;i<4;i++){const a=i*Math.PI/2;put('stone','box',(r+i)%2?'#a0a49a':'#8b9189',[Math.sin(a)*.72,.45+r*.88,Math.cos(a)*.72],[2-(i%2?.5:0),.86,.6],[0,a,0])}put('stone','box','#b0ada0',[0,4.45,0],[2.5,.14,2.5]);for(const a of[-1.05,0,1.05])for(const b of[-1.05,0,1.05])if(a||b)put('stone','box','#8b9189',[a,4.8,b],[.5,.55,.5]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,1.1],[.8,.08,.1])}};
TOWER.any=TOWER.g2;

/* the still parts of a camp. id: which one, g: its group, solid: {c(x,z,r), w(x,z,w,d,rot)} in the camp's axes */
export function buildCamp(A,id,r,g,solid){const D=kindOf(id,r),{S,hole}=sides(D),K=makeKit(A,1000+id.charCodeAt(1)*77),O=props(K),z=D.poly[0][1];
  for(const s of S){WALLS[D.wall](K,s);solid.w(s.x,s.z,s.len+.2,D.thick,s.rot)}
  for(const[ax,az,bx,bz]of D.inner||[]){const len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,rot=Math.atan2(-uz,ux);WALLS[D.wall](K,{ax,az,ux,uz,len,rot,low:1});solid.w((ax+bx)/2,(az+bz)/2,len,.8,rot)}
  for(const q of[-1,1])solid.c(q*2.45,z,.5);
  BREACH[D.wall](K,hole);K.at();if(YARD[id])YARD[id](K,O,solid,z);K.at();K.done(g);
  if(id==='g2'){   // the water behind the dam, and where it runs out
    const w=new A.THREE.MeshPhongMaterial({color:'#3f93b8',transparent:true,opacity:.88,shininess:70,specular:'#9fd0e0'}),p=new A.THREE.Mesh(new A.THREE.CircleGeometry(1,26).rotateX(-Math.PI/2),w),q=new A.THREE.Mesh(new A.THREE.PlaneGeometry(6.4,1.8,1,1).rotateX(-Math.PI/2),w);
    p.scale.set(3.1,1,2.7);p.position.set(5.6,.1,1.2);q.position.set(hole.x+.8,.09,hole.z);p.receiveShadow=q.receiveShadow=true;g.add(p,q)}
  return{D,hole,z}}
export function buildTower(A,id,at,g){const K=makeKit(A,555);(TOWER[id]||TOWER.any)(K,...at);K.done(g)}
