/* ================================================================
   REALM LABYRINTHS: rooms to explore on foot, drawn far off to the
   side of the 3D world (realm3d.html) so the same student, team,
   camera and controls are used. This file makes what every labyrinth
   shares: the outline, walls, gates, map and packs. What is special
   about each one is in its own file (realm-mazegale.js, realm-mazeforge.js, realm-mazetide.js, realm-mazevault.js, realm-mazenight.js, realm-mazefrost.js, realm-mazewing.js). What is open, beaten or found is
   kept in realm-story.js; this file shows it and reports back.
   ================================================================ */
import {makeFire,wicks} from './realm-fire.js?v=202612262236';
import {GALE} from './realm-mazegale.js?v=202612262236';
import {FORGE} from './realm-mazeforge.js?v=202612262236';
import {GROTTO} from './realm-mazetide.js?v=202612262236';
import {VAULT} from './realm-mazevault.js?v=202612262236';
import {NIGHT} from './realm-mazenight.js?v=202612262236';
import {GLACIER} from './realm-mazefrost.js?v=202612262236';
import {WING} from './realm-mazewing.js?v=202612262236';
const T=2,N=8,WALL=2.75;   // tile size, tiles in a room's plan, wall height

/* One labyrinth. DEF (realm-mazegale.js, realm-mazeforge.js) says where it stands (X0), its rooms, how it looks and what is
   special about it: setup(K) gets the tools below and gives back build, spots, step, sync and so on. */
function oneMaze(world,makePack,DEF){
  // whatever stands in the way in here is noted, so that it can go with the labyrinth (free)
  const solids=new Set(),A=Object.create(world,Object.fromEntries(['solidB','solidC'].map(k=>[k,{value:(...a)=>{const s=world[k](...a);solids.add(s);return s}}])));A.dropSolid=s=>{solids.delete(s);world.dropSolid(s)};
  Object.defineProperty(A,'dark',{get:()=>world.dark,set:v=>{world.dark=v}});   // the one darkness of the whole world (realm-dark.js)
  // built again, its models are there at once. The labyrinths count on getting them only after everything is in place, as on the first visit
  A.prop=(name,then)=>world.prop(name,m=>queueMicrotask(()=>then(m)));
  const{X0,LAY,NICHES,MAPS}=DEF,LOOK=DEF.look,SECRET=DEF.secret;
  const{THREE,scene,mat,me,say,B}=A,G=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;return q};
  const Z={on:null,g:null,tiles:new Map(),packs:{},doors:{},props:{},home:[],plates:[],stones:[],birds:[],chimes:{}};
  // tile (i,j): i to the right, j up the page (away from the entrance)
  const wx=i=>X0+(i+.5)*T,wz=j=>-(j+.5)*T;
  const mid=r=>[wx(r.x+N/2-.5),wz(r.y+N/2-.5)];
  const roomAt=(x,z)=>{for(const k in Z.M.rooms){const[a,b]=mid(Z.M.rooms[k]),[w,h]=(DEF.size||{})[k]||[4.6,4.6];if(Math.abs(x-a)<w*T&&Math.abs(z-b)<h*T&&!(DEF.notIn&&DEF.notIn(k,x-a,z-b)))return k}return null};
  const tile=(r,x,y)=>[wx(r.x+x),wz(r.y+N-1-y)];   // middle of a tile, counted from the room's top left

  /* ---------- the outline ----------
     floorAt(x,z) is about how far a spot is from the floor's edge: below 0 on the floor, above 0 in the wall. Rooms, paths
     and niches melt into one another; pillars are cut out. Walls, hedges, floor and collisions are all made from it. */
  const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
  const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
  const SHAPE={round:(x,z,[w,h])=>{const k=Math.hypot(x/w,z/h),g=Math.hypot(x/w/w,z/h/h);return k<1e-3?-Math.min(w,h):k*(k-1)/g},
    soft:(x,z,[w,h,n])=>(Math.pow(Math.pow(Math.abs(x/w),n/T)+Math.pow(Math.abs(z/h),n/T),T/n)-1)*Math.min(w,h),
    six:(x,z,[w])=>{let d=0;for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/6;d=Math.pow(Math.pow(d,9)+Math.pow(Math.abs(x*Math.cos(a)+z*Math.sin(a)),9),1/9)}return d-w*.93},
    cloud:(x,z)=>smin(smin(Math.hypot(x+2.6,z-1)-5.2,Math.hypot(x-3.2,z-1.6)-4.6,2),Math.hypot(x-.6,z+3)-4.6,2),
    clover:(x,z)=>Math.hypot(Math.abs(x)-3.6,Math.abs(z)-3.6)-4.7,
    flower:(x,z)=>Math.hypot(x,z)-8.6-.75*Math.cos(6*Math.atan2(x,z)),
    ...DEF.shapes,none:()=>1e3};
  // a path leaves a room straight, winds, and enters the next one straight: a list of points
  const pathOf=(P,Q)=>{const[a,b]=mid(P),[c,d]=mid(Q),h=P.r===Q.r,s=h?Math.sign(c-a):Math.sign(d-b),e=4.1*T,p=h?[a+s*e,b]:[a,b+s*e],q=h?[c-s*e,d]:[c,d-s*e],k=(h?Math.abs(q[0]-p[0]):Math.abs(q[1]-p[1]))*.55,p2=h?[p[0]+s*k,p[1]]:[p[0],p[1]+s*k],q2=h?[q[0]-s*k,q[1]]:[q[0],q[1]-s*k],L=[[a,b]];
    for(let i=0;i<=14;i++){const t=i/14,u=1-t;L.push([0,1].map(n=>u*u*u*p[n]+3*u*u*t*p2[n]+3*u*t*t*q2[n]+t*t*t*q[n]))}L.push([c,d]);return L};
  let floorAt=()=>1e3;
  const walk=(x,z)=>floorAt(x,z)<0&&!(H.hole&&H.hole(x,z));
  const stone=A.tiled(LOOK.stone,'paving',2.6,{flatShading:true}),wallM=A.tiled(LOOK.stone,'paving',2.6,{arc:1}),floor=A.tiled(LOOK.floor,LOOK.ground||'paving',4.6),slab=mat(LOOK.slab,{flatShading:true}),iron=mat('#3a3f48');
  const leafTex=new THREE.TextureLoader().load(LOOK.top||'models/realm/slate.webp');leafTex.colorSpace=THREE.SRGBColorSpace;leafTex.wrapS=leafTex.wrapT=THREE.RepeatWrapping;leafTex.anisotropy=4;
  const leaf=LOOK.snow?new THREE.MeshLambertMaterial({color:LOOK.snow,emissive:'#33444f',vertexColors:true}):new THREE.MeshLambertMaterial({map:leafTex,color:new THREE.Color(...(LOOK.tint||[1,1,1])),vertexColors:true});
  [stone,wallM,leaf,iron].forEach(m=>A.seeThrough(m));   // forEach would hand over its counter as the second value
  const geo=L=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(L.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(L.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(L.u,2));if(L.c.length)q.setAttribute('color',new THREE.Float32BufferAttribute(L.c,3));q.setIndex(L.i);return q},list=()=>({p:[],n:[],u:[],c:[],i:[]});
  // cut a big mesh into squares, so only the ones in view are drawn
  const chunks=L=>{const M=new Map(),v=L.p;for(let i=0;i<L.i.length;i+=3){const a=L.i[i],k=Math.floor(v[a*3]/26)+','+Math.floor(v[a*3+2]/26);if(!M.has(k))M.set(k,{...list(),at:new Map()});const C=M.get(k);
      for(let j=0;j<3;j++){const n=L.i[i+j];let m=C.at.get(n);if(m===undefined){m=C.p.length/3;C.at.set(n,m);for(const[q,w]of[['p',3],['n',3],['u',2],['c',3]])if(L[q].length)for(let e=0;e<w;e++)C[q].push(L[q][n*w+e])}C.i.push(m)}}return[...M.values()]};
  const vert=(L,x,y,z,nx,ny,nz,u,w,c)=>{L.p.push(x,y,z);L.n.push(nx,ny,nz);L.u.push(u,w);if(c)L.c.push(c,c,c);return L.p.length/3-1};
  // samples f on a grid; fill() lays a flat sheet where lo < f < hi, and rings() gives the closed lines where f = v
  const grid=(f,x0,z0,x1,z1,H)=>{const W=Math.ceil((x1-x0)/H)+1,D=Math.ceil((z1-z0)/H)+1,v=new Float32Array(W*D);for(let j=0;j<D;j++)for(let i=0;i<W;i++)v[j*W+i]=f(x0+i*H,z0+j*H);
    const C=[[0,0],[0,1],[1,1],[1,0]];
    return{fill(L,y,lo,hi,c,uv){const cut=(P,g)=>{const o=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],s=g(a[2]),t=g(b[2]);if(s>=0)o.push(a);if(s>=0!==t>=0){const m=s/(s-t);o.push([a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m])}});return o};
        for(let j=0;j<D-1;j++)for(let i=0;i<W-1;i++){let P=C.map(([a,b])=>[x0+(i+a)*H,z0+(j+b)*H,v[(j+b)*W+i+a]]);if(P.every(q=>q[2]<lo)||P.every(q=>q[2]>hi))continue;P=cut(cut(P,t=>t-lo),t=>hi-t);if(P.length<3)continue;const k=P.map(q=>vert(L,q[0],y,q[1],0,1,0,q[0]/uv,q[1]/uv,c));for(let n=2;n<k.length;n++)L.i.push(k[0],k[n-1],k[n])}},
      rings(at){const next=new Map(),pt=new Map(),R=[],id=(i,j,h)=>(j*W+i)*2+h;   // points sit on grid edges; the wall side stays on the left
        const edge=(i,j,h)=>{const n=id(i,j,h);if(!pt.has(n)){const a=v[j*W+i]-at,b=(h?v[j*W+i+1]:v[(j+1)*W+i])-at,t=a/(a-b);pt.set(n,[x0+(i+(h?t:0))*H,z0+(j+(h?0:t))*H])}return n};
        for(let j=0;j<D-1;j++)for(let i=0;i<W-1;i++){const s=C.map(([a,b])=>v[(j+b)*W+i+a]>=at),E=[[0,1,[i,j,0]],[1,2,[i,j+1,1]],[2,3,[i+1,j,0]],[3,0,[i,j,1]]],I=[],O=[];for(const[a,b,e]of E)if(s[a]!==s[b])(s[a]?O:I).push(edge(...e));
          if(I.length===1)next.set(O[0],I[0]);else if(I.length===2){const e=E.map(([,,q])=>edge(...q));if(s[0]){next.set(e[0],e[3]);next.set(e[2],e[1])}else{next.set(e[1],e[0]);next.set(e[3],e[2])}}}
        while(next.size){const a=next.keys().next().value,L=[];let n=a;while(next.has(n)){L.push(pt.get(n));const m=next.get(n);next.delete(n);n=m}if(L.length>5)R.push(L)}return R}}};
  const slope=(f,x,z)=>{const e=.12,a=f(x+e,z)-f(x-e,z),b=f(x,z+e)-f(x,z-e),l=Math.hypot(a,b)||1;return[a/l,b/l]};
  // evenly spaced points along a ring, each with the direction into the wall and the way walked so far
  const even=(R,f,step,inward)=>{const S=[0];for(let i=1;i<=R.length;i++)S.push(S[i-1]+Math.hypot(R[i%R.length][0]-R[i-1][0],R[i%R.length][1]-R[i-1][1]));const len=S[R.length],n=Math.max(8,Math.round(len/step)),o=[];
    for(let k=0,i=0;k<n;k++){const s=k*len/n;while(S[i+1]<s)i++;const a=R[i],b=R[(i+1)%R.length],t=(s-S[i])/(S[i+1]-S[i]||1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,g=slope(f,x,z);o.push([x,z,g[0]*inward,g[1]*inward,s])}o.len=len;o.flip=inward<0;return o};
  // a strip of rows along a ring. rows: [how far into the wall, height, normal out, normal up, shade]. uv: world units per 1 of uv; size: where the picture repeats
  // f: the field the ring was taken from. Where outlines run into each other it rises more slowly, so a row goes on until it is as deep
  // in the wall as it should be, and always meets the flat sheet on top
  const sweep=(L,Q,rows,uv,size,f)=>{const deep=([x,z,gx,gz],d)=>{if(!f||d<=0)return d;const v=f(x,z);let m=d;for(let n=0;n<6;n++){const at=Math.abs(f(x+gx*m,z+gz*m)-v);if(at>d-.004)break;m=Math.min(d*2.5,m*Math.min(1.6,d/Math.max(.01,at)))}return m};
    const n=Q.length,k=Math.max(1,Math.round(Q.len/size/uv))*size/Q.len,b=L.p.length/3,R=rows.length;for(let i=0;i<=n;i++){const[x,z,gx,gz,s]=Q[i%n],u=(i===n?Q.len:s)*k;for(const[d,y,no,nu,c]of rows){const m=deep(Q[i%n],d);vert(L,x+gx*m,y,z+gz*m,-gx*no,nu,-gz*no,u,(y-d*.8)/uv,c)}}
    for(let i=0;i<n;i++)for(let j=0;j<R-1;j++){const a=b+i*R+j,c=a+R;Q.flip?L.i.push(a,a+1,c,a+1,c+1,c):L.i.push(a,c,a+1,a+1,c,c+1)}};
  // the sides of a hole cut into the floor: f is above 0 in the hole. They lean out a little on the way down.
  const bank=(L,f,x0,z0,x1,z1)=>{for(const ring of grid((x,z)=>Math.max(f(x,z),floorAt(x,z)-.9),x0,z0,x1,z1,.4).rings(0)){const n=ring.length,k=L.p.length/3;let s=0;for(let i=0;i<=n;i++){const[x,z]=ring[i%n],[u,v]=ring[(i+1)%n],[p,q]=ring[(i+n-1)%n],nx=v-q,nz=-(u-p),l=Math.hypot(nx,nz)||1;
        for(const y of[0,-2.4])vert(L,x-(y?-.25:0)*nx/l,y,z-(y?-.25:0)*nz/l,nx/l,.2,nz/l,s/2.4,y/2.4);s+=Math.hypot(u-x,v-z)}for(let i=0;i<n;i++){const a=k+i*2,q=ring[i],r=ring[(i+1)%n];if(Math.hypot(q[0]-r[0],q[1]-r[1])<1)L.i.push(a,a+1,a+2,a+2,a+1,a+3)}}};   // a line cut off by the edge of the search is not closed across the floor
  const HEDGE=[[.06,WALL-.14,.95,-.3,.42],[-.1,WALL+.06,1,.1,.62],[-.08,WALL+.24,.8,.6,.85],[.12,WALL+.38,.35,.94,.98],[.5,WALL+.42,.05,1,1.05]];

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
    // the corner post: uneven stone below, without a wider foot, which would come out of a round wall in splinters; the carved block and sloped cap are cut stone, like the gate's lintel
    const post={rough:block(.9,2.65,.9,0,1.325,0,.05),cut:join([cell(block(.96,.52,.96,0,2.82,0,.05),128,384,256,128),cell(block(1.22,.28,1.22,0,3.2,0,.06),0,384,128,128),cell(new THREE.ConeGeometry(.8,.3,4).rotateY(Math.PI/4).translate(0,3.47,0),384,384,128,128)])};
    return{post,frame:join(L),bars:join(B),stone:A.seeThrough(new THREE.MeshLambertMaterial({map:tex,color:new THREE.Color(...(LOOK.cut||[1.75,1.72,1.8]))})),iron:A.seeThrough(iron)}})();

  // a round spot of light that fades out to nothing, as a picture
  let softTex=null;const soft=()=>{if(softTex)return softTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);for(const[t,a]of[[0,1],[.18,.72],[.4,.3],[.7,.07],[1,0]])q.addColorStop(t,`rgba(255,255,255,${a})`);x.fillStyle=q;x.fillRect(0,0,128,128);return softTex=new THREE.CanvasTexture(c)};
  // a five-pointed star that lies on the floor, r wide, its ridges raised a little so that it catches the light
  const star=r=>{const p=[0,r*.16,0],i=[];for(let k=0;k<10;k++){const a=k*Math.PI/5+Math.PI,q=k%2?r*.45:r*1.12;p.push(Math.sin(a)*q,0,Math.cos(a)*q);i.push(0,1+k,1+(k+1)%10)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);const f=g.toNonIndexed();f.computeVertexNormals();return new THREE.Mesh(f,new THREE.MeshLambertMaterial({color:'#ffc23a',emissive:'#a86008'}))};
  // an old book standing on its foot, its back to +z: boards, pages, a rounded back with two raised bands and a label
  const book=()=>{const q=new THREE.Group(),m=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e}),skin=m('#e2cd9c','#4a3c22'),gold=m('#d9a23a','#4a3008'),b=(w,h,d,k,x,y,z)=>q.add(G(new THREE.BoxGeometry(w,h,d),k,x,y,z)),bow=(r,h,k,y)=>q.add(G(new THREE.CylinderGeometry(r,r,h,12,1,false,-Math.PI/2,Math.PI).scale(1,1,.5),k,0,y,.1));
    for(const s of[-1,1])b(.014,.42,.23,skin,s*.053,0,-.015);b(.092,.39,.21,m('#f3ead2','#3c3628'),0,0,-.02);bow(.06,.42,skin,0);for(const y of[-.13,.13])bow(.066,.022,gold,y);bow(.063,.1,m('#8a2f2a','#2a0c0a'),.03);return q};
  // the odd book of a secret shelf: it stands in the empty gap of the third row, leans on its neighbour and sticks out a little
  const oddBook=()=>{const q=book();q.scale.set(.74,.74,.58);q.position.set(.115,.833,.095);q.rotation.z=.17;return q};
  const K={soft,star,oddBook,wicks,A,Z,THREE,G,T,N,X0,WALL,tile,mid,wx,wz,seg,smin,list,geo,grid,bank,mat,say,me,B,scene,floorAt:(x,z)=>floorAt(x,z),walk,hud:()=>hud(),act:(a,b)=>act(a,b),touch:(...a)=>touch(...a)},H=DEF.setup(K);
  function build(id){const M=Z.M=A.data().story.mazes[id],g=Z.g=new THREE.Group();scene.add(g);Z.id=id;
    const R=A.seed('maze'+id);
    for(const k in M.rooms){[M.rooms[k].x,M.rooms[k].y]=LAY[k];MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(H.plan)H.plan(k,c,x,y)}))}
    Z.shapes=[];Z.pillars=[];
    for(const k in M.rooms){const[,,kind,...a]=LAY[k],[cx,cz]=mid(M.rooms[k]),f=SHAPE[kind],q=a.map(v=>v*T),[l,r,u,d]=(DEF.span||{})[k]||[14,14,14,14];if(kind!=='none')Z.shapes.push({k,x0:cx-l,x1:cx+r,z0:cz-u,z1:cz+d,f:(x,z)=>f(x-cx,z-cz,q)});
      if(!DEF.bare.includes(k))MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='#'||x<1||x>row.length-2||y<1||y>MAPS[k].length-2||(k==='chest'&&(x<2||x>5)))return;const[a,b]=tile(M.rooms[k],x,y);Z.pillars.push([a,b,DEF.even.includes(k)?1:1+R()*.3])}))}
    // two pillars side by side make one long block
    for(const[i,p]of[...Z.pillars].entries())for(const q of Z.pillars.slice(i+1))if(Math.hypot(p[0]-q[0],p[1]-q[1])<T+.1)for(const t of[.3,.5,.7])Z.pillars.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,1]);
    const line=(k,L,w)=>{const xs=L.map(q=>q[0]),zs=L.map(q=>q[1]),m=w+4;Z.shapes.push({k,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m,f:(x,z)=>{let d=1e3;for(let i=1;i<L.length;i++)d=Math.min(d,seg(x,z,L[i-1],L[i]));return d-w}})};
    // paths, and the doors in the middle of some
    Z.paths={};for(const[a,b,kind]of M.links){if(b===DEF.joined)continue;const L=Z.paths[a+b]=pathOf(M.rooms[a],M.rooms[b]);line(kind==='crack'?'crack':a+b,L,2);
      if(kind){const n=8,p=L[n],q=L[n+1],o=L[n-1];Z.doors[kind]=kind==='crack'?{x:L[0][0],z:L[0][1]-(DEF.crackAt||4.5)*T,a:0,kind}:{x:p[0],z:p[1],a:Math.atan2(q[0]-o[0],q[1]-o[1]),kind}}}
    {const[x,z]=mid(M.rooms.in);line('out',[[x,z],[x,z+4.1*T]],2)}
    for(const[k,a,n]of NICHES){const[x,z]=mid(M.rooms[k]);line('niche',[[x,z],[x+Math.cos(a)*n*T,z-Math.sin(a)*n*T]],2)}
    // the false wall is solid until it is pushed: the room behind it does not even exist before that
    const field=open=>{const S=Z.shapes.filter(q=>open||(q.k!=='crack'&&q.k!==SECRET.wall));return(x,z)=>{let d=30;for(const q of S)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)d=smin(d,q.f(x,z),1.4);if(d<3)for(const[a,b,r]of Z.pillars){const u=x-a,v=z-b;if(u*u+v*v<16)d=-smin(-d,Math.hypot(u,v)-r,.5)}return d}};
    const xs=Z.shapes.map(q=>q.x0),B0x=Math.min(...xs)-2,B1x=Math.max(...Z.shapes.map(q=>q.x1))+2,B0z=Math.min(...Z.shapes.map(q=>q.z0))-2,B1z=Math.max(...Z.shapes.map(q=>q.z1))+2,THICK=2.3;
    // everything that follows the outline; made again when the false wall falls
    Z.raise=open=>{if(Z.shell){g.remove(Z.shell);Z.shell.traverse(q=>q.geometry&&q.geometry.dispose());Z.wallSolids.forEach(A.dropSolid)}const S=Z.shell=new THREE.Group();g.add(S);Z.wallSolids=[];Z.shellOpen=open;
      const f=floorAt=field(open),F=grid(f,B0x,B0z,B1x,B1z,.5),W=list(),L=list(),fl=list(),FOOT=LOOK.base?LOOK.base-.05:0;
      for(const ring of F.rings(0)){const Q=even(ring,f,.55,1);sweep(W,Q,[[0,H.carve?FOOT:0,1,0,0],[0,WALL,1,0,0]],1,2.6);sweep(L,Q,HEDGE,2.2,1,f);   // where the floor is cut away, the wall goes on down
        // round blocks just inside the wall, as deep as the wall is there
        for(const[x,z,a,b]of Q){let d=.2;while(d<1.1&&Math.abs(f(x+a*(d+.1),z+b*(d+.1))-d-.1)<.07)d+=.1;Z.wallSolids.push(A.solidC(x+a*d,z+b*d,d))}}
      // outside, a wall goes down to the ground below: the sides of pits and pools stay behind it
      for(const ring of F.rings(THICK)){const Q=even(ring,f,.9,-1);sweep(W,Q,[[0,FOOT,1,0,0],[0,WALL,1,0,0]],1,2.6);sweep(L,Q,HEDGE,2.2,1,f)}
      F.fill(L,WALL+.41,.42,THICK-.42,1.05,2.2);F.fill(L,WALL+.34,.14,THICK-.14,1.03,2.2);   // the second sheet, just under the first, closes the gaps in sharp corners
      (H.carve?grid((x,z)=>Math.max(f(x,z)-.4,H.carve(x,z)),B0x,B0z,B1x,B1z,.5):F).fill(fl,0,-1e3,H.carve?0:.4,0,1);
      for(const[l,m]of[[W,wallM],[L,leaf],[fl,floor]])for(const c of chunks(l)){const q=G(geo(c),m,0,0,0);q.castShadow=m!==floor;S.add(q)}};
    Z.raise(!!M.st.crack);
    // posts on both sides of the way into each room, but none at a secret one, where they would be a hint
    const posts=[];for(const k in Z.paths)if(!k.endsWith(SECRET.roof)&&!k.endsWith(SECRET.wall)){const L=Z.paths[k],P=[];for(let i=1;i<L.length;i++)for(let t=0;t<1;t+=.1)P.push([L[i-1][0]+(L[i][0]-L[i-1][0])*t,L[i-1][1]+(L[i][1]-L[i-1][1])*t]);
      for(const way of[P,[...P].reverse()])for(let i=1;i<way.length/2;i++){const[x,z]=way[i],a=Math.atan2(way[i+1][0]-x,way[i+1][1]-z),nx=Math.cos(a),nz=-Math.sin(a),hit=s=>{for(let d=1.2;d<2.7;d+=.05){const u=x+nx*s*d,v=z+nz*s*d;if(floorAt(u,v)>0)return Z.pillars.some(([a,b,c])=>Math.hypot(u-a,v-b)<c+.4)?0:d}return 0},l=hit(-1),q=hit(1);if(l&&q){posts.push([x-nx*(l+.28),z-nz*(l+.28),a],[x+nx*(q+.28),z+nz*(q+.28),a]);break}}}
    const o=new THREE.Object3D();
    for(const[k,m]of[['rough',stone],['cut',gate.stone]]){const q=new THREE.InstancedMesh(gate.post[k],m,posts.length);posts.forEach(([x,z,a],n)=>{o.position.set(x,0,z);o.rotation.set(0,a,0);o.updateMatrix();q.setMatrixAt(n,o.matrix)});q.castShadow=q.receiveShadow=true;q.frustumCulled=false;g.add(q)}
    const base=new THREE.Mesh(new THREE.PlaneGeometry(780,780).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:LOOK.under}));base.position.set(X0+48,LOOK.base||-.12,-48);g.add(base);
    // the loft stays grown over until it is found, so nobody spots it over the walls
    {const from=SECRET.from,L=Z.paths[from+SECRET.roof],[bx,bz]=mid(M.rooms[from]),far=L.filter(([x,z])=>bz-z>SECRET.reach*T),lofty=Z.shapes.find(q=>q.k===SECRET.roof).f,cover=(x,z)=>{let d=lofty(x,z);for(let i=1;i<far.length;i++)d=Math.min(d,seg(x,z,far[i-1],far[i])-2);return d},q=list(),st=list(),[cx,cz]=mid(M.rooms[SECRET.roof]),[ex,ez]=far[0],front=ez+1.85;
      grid((x,z)=>Math.max(cover(x,z),z-front+.95),Math.min(cx,bx)-10,cz-10,Math.max(cx,bx)+10,bz-3*T,.5).fill(q,WALL+.41,-1e3,.5,1.05,2.2);
      // where it begins, it looks like the wall beside it: the same stone below, the same round edge on top
      const strip=(L,rows,uv)=>{const k=L.p.length/3,R=rows.length;for(const x of[ex-2.3,ex+2.3])for(const[d,y,no,nu,c]of rows)vert(L,x,y,front-d,0,nu,no,x/uv,(y-d*.8)/uv,c);for(let j=0;j<R-1;j++){const a=k+j,b=a+R;L.i.push(a,b,b+1,a,b+1,a+1)}};
      strip(st,[[.7,2.05,0,-1,0],[0,2.05,0,-1,0]],1);strip(st,[[0,2.05,1,0,0],[0,WALL,1,0,0]],1);strip(q,HEDGE,2.2);
      const roof=new THREE.Group();roof.add(G(geo(q),leaf,0,0,0),G(geo(st),wallM,0,0,0));roof.children[0].castShadow=false;g.add(roof);Z.roof=roof;Z.loftWay=(x,z)=>cover(x,z)<-.2}
    // Tripo's textures come out dark under the maze's light
    const bright=(k,m)=>{const w=A.propMat(k,m);w.color.setRGB(1.6,1.52,1.6);return w};
    // a real model, or what else() draws when its file does not load. col: a color of its own, laid over the texture; shape: turns and sizes it;
    // see: big enough to hide the student, so it may turn see-through; then: gets the mesh, with a material nobody shares
    const skins={},skin=(k,m,{col,glow,see}={})=>{const c=k+[col,glow,see];if(!skins[c]){skins[c]=new THREE.MeshLambertMaterial({map:m.map,color:new THREE.Color(...[].concat(col||[1.6,1.52,1.6])),emissive:glow||'#000000'});if(see)A.seeThrough(skins[c])}return skins[c]},
      real=(k,o={},or)=>{const{shape,part,then}=o,q=new THREE.Group();A.prop(k,m=>{if(!m){if(or)q.add(...[].concat(or()));return}
      let w=skin(k,m,o);if(then){w=w.clone();if(o.see)A.seeThrough(w)}
      const b=(part?m[part]:A.partOf(m)).clone();if(shape)shape(b);const e=G(b,w,0,0,0);q.add(e);if(then)then(e)});return q},
      // many of one model, drawn together. L: [x,y,z,turn,size] each
      many=(k,L,o={})=>{const q=new THREE.Group();A.prop(k,m=>{if(!m||!L.length)return;const b=(o.part?m[o.part]:A.partOf(m)).clone();if(o.shape)o.shape(b);const e=new THREE.InstancedMesh(b,skin(k,m,o),L.length),d=new THREE.Object3D();L.forEach(([x,y,z,r=0,z1=1],i)=>{d.position.set(x,y,z);d.rotation.set(0,r,0);d.scale.setScalar(z1);d.updateMatrix();e.setMatrixAt(i,d.matrix)});e.castShadow=e.receiveShadow=true;e.frustumCulled=false;q.add(e)});return q};
    const LOOKS={door:'maze-askdoor',tablet:'maze-tablet',...DEF.real};   // a labyrinth can bring its own question door and tablets
    // a feather, its middle in the origin and h tall
    const plume=(h,col,glow)=>real('maze-feather',{col,glow,shape:b=>b.translate(0,-.45,0).scale(h/.9,h/.9,h/.9)});
    // a fire on a stand or in a ring of stones: three layers of flame, only while it burns
    const flame=(r,h)=>{const q=makeFire(r,h);q.userData.go=()=>{};return q};   // it moves by itself
    // doors
    for(const k in Z.doors){const d=Z.doors[k],p=new THREE.Group();p.position.set(d.x,0,d.z);p.rotation.y=d.a;
      if(k==='lock'||k===DEF.bars||k.startsWith('pk_')){d.up=1;const f=G(gate.frame,gate.stone,0,0,0),b=G(gate.bars,gate.iron,0,0,0);f.castShadow=f.receiveShadow=b.castShadow=true;f.position.copy(p.position);f.rotation.copy(p.rotation);g.add(f);p.add(b);
        for(const s of[-1,1])A.solidB(d.x+Math.cos(d.a)*s*1.98,d.z-Math.sin(d.a)*s*1.98,.76,.9,d.a);if(k==='lock'&&H.lock)H.lock(p,{real,d});if(k==='lock'&&DEF.real&&!H.lock)for(const s of[-1,1]){const q=real('maze-disc',{shape:b=>b.translate(0,-.745,0).scale(.6,.6,.7)});q.position.set(s*.69,1.55,0);for(const f of[-1,1]){const e=plume(.66,s<0?[1.5,1.5,1.4]:'#38324e');e.position.z=f*.16;if(f<0)e.rotation.y=Math.PI;q.add(e)}(d.tags=d.tags||[]).push(q);p.add(q)}
        else if(k==='lock'&&!H.lock)for(const s of[-1,1]){const q=G(new THREE.CylinderGeometry(.42,.42,.24,20).rotateX(Math.PI/2),mat('#b08a4a'),s*.69,1.55,0),e=G(new THREE.ConeGeometry(.15,.62,6).scale(1,1,.3),mat(s<0?'#fbf7ea':'#1d1a30'),0,0,.14),e2=e.clone();e2.position.z=-.14;q.add(e,e2);p.add(q)}}
      else if(k==='crack')p.add(G(new THREE.BoxGeometry(4,WALL,1.6),stone,0,WALL/2,0));   // only seen while it sinks
      else if(DEF.real)for(const s of[-1,1]){const q=real(LOOKS.door,{col:[1.15,1.12,1.1],see:1,shape:b=>b.scale(LOOKS.wide||1.05,1.02,1)});q.position.set(s*1.07,0,s*.008);p.add(q)}   // two carved leaves side by side
      else{p.add(G(new THREE.BoxGeometry(4.6,3,.6),mat('#8a86a0',{flatShading:true}),0,1.5,0));for(const s of[-.7,.7])for(const f of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:'#7ad8ff'}));e.position.set(s,1.9,f*.32);p.add(e)}}
      g.add(p);d.g=p}
    const P=Z.props,put=(k,q,x,z,s)=>{q.position.x=x;q.position.z=z;g.add(q);P[k]=q;if(s)q.userData.solid=A.solidC(x,z,s);return q};
    // campfire
    if(DEF.real){const[x,z]=mid(M.rooms.fire),f=new THREE.Group(),fl=flame(.42,1.15);let w=null;fl.position.y=.12;f.add(real('campfire',{col:[1,1,1],shape:b=>b.scale(1.3,1.3,1.3),then:o=>w=o.material}),fl);
      f.userData.lit=(on,now)=>{fl.visible=on;if(on)fl.userData.go(now);if(w)on?w.color.setRGB(1.7,1.5,1.35):w.color.setRGB(1,1.05,1.12)};put('fire',f,x,z,.7)}
    else{const[x,z]=mid(M.rooms.fire),f=new THREE.Group();for(let i=0;i<8;i++){const a=i/8*6.28;f.add(G(new THREE.DodecahedronGeometry(.26,0),slab,Math.sin(a)*.8,.12,Math.cos(a)*.8))}const l=G(new THREE.CylinderGeometry(.12,.12,1.2,6),mat('#5a3a22'),0,.16,0);l.rotation.z=1.57;f.add(l);const fl2=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,7),new THREE.MeshBasicMaterial({color:'#ff9a3a'}));fl2.position.y=.75;f.add(fl2);f.userData.f=fl2;put('fire',f,x,z,.7)}
    // two feathers, each on a stand behind bars until its room is solved
    const stand=(k,room,x,y,col)=>{const[a,b]=tile(M.rooms[room],x,y),f=new THREE.Group();f.add(G(new THREE.CylinderGeometry(.45,.6,.8,8),stone,0,.4,0));const q=new THREE.Group(),ft=G(new THREE.ConeGeometry(.22,1,5),new THREE.MeshLambertMaterial({color:col,emissive:col==='#fff2c0'?'#8a6a10':'#2a2060'}),0,.45,0);ft.scale.z=.3;q.add(ft);q.position.y=1.3;f.add(q);
      if(DEF.real){f.clear();q.clear();f.add(real('maze-pushstone',{col:[1.3,1.28,1.5],shape:b=>b.scale(.56,.54,.56)}),q);const e=plume(.85,col==='#fff2c0'?[1.6,1.5,1.15]:'#4a4080',col==='#fff2c0'?'#6a5210':'#1c1640');e.position.y=.08;q.add(e);
        const c=real('maze-cage',{shape:b=>b.scale(.82,.82,.82)});c.position.y=.8;f.add(c);f.userData={k:q,c};put(k,f,a,b,.8);return}
      const c=new THREE.Group();for(let i=0;i<8;i++){const a=i/8*6.28;c.add(G(new THREE.CylinderGeometry(.045,.045,1.9,5),iron,Math.sin(a)*.72,1.35,Math.cos(a)*.72))}f.add(c);f.userData={k:q,c};put(k,f,a,b,.8)};
    // stone tablets with a verse each. ink: a paper one gets its writing here (middle of the sheet, width and height, turn and lean, in the units of its model)
    const inkTex=n=>{const c=document.createElement('canvas'),W=c.width=192,x=c.getContext('2d');c.height=288;x.lineCap=x.lineJoin='round';x.strokeStyle='#2c1c3a';let s=n*7919+17;const r=(a,b)=>a+(b-a)*((s=s*16807%2147483647)/2147483647);
      for(let l=0;l<7;l++){const y=38+l*37,end=W-(l===6?84:r(8,30));let u=r(8,14);x.lineWidth=5;while(u<end-18){x.beginPath();x.moveTo(u,y);for(let j=0,m=r(3,7)|0;j<m&&u<end;j++){const h=j%2?r(-1,2):r(0,1)<.25?23:r(11,15);x.quadraticCurveTo(u+2,y-h-3,u+8,y-h);u+=9.5}x.stroke();u+=13}}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
    const inked=([x,y,z,w,h,turn,lean],n)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,0,.075).rotateX(-lean).rotateY(turn).translate(x,y,z).scale(1.1,1.05,.8),new THREE.MeshLambertMaterial({map:inkTex(n),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));o.receiveShadow=true;return o};
    DEF.tablets.forEach(([k,x,y],i)=>{const[a,b]=tile(M.rooms[k],x,y),q=new THREE.Group();if(DEF.real){const t=real(LOOKS.tablet,{shape:b=>b.scale(1.1,1.05,.8)});t.position.z=-.4;q.add(t);if(LOOKS.ink)t.add(inked(LOOKS.ink,i));put('verse'+i,q,a,b);A.solidB(a,b-.4,1.2,.8,0);return}q.add(G(new THREE.BoxGeometry(1.2,1.7,.3),mat('#9aa3b0',{flatShading:true}),0,.85,-.4));for(let n=0;n<4;n++)q.add(G(new THREE.BoxGeometry(.8-(n===3?.3:0),.06,.04),mat('#3d4654'),0,1.35-n*.25,-.24));put('verse'+i,q,a,b);A.solidB(a,b-.4,1.2,.4,0)});
    // chests and loose gold
    for(const k of['chest',SECRET.wall,SECRET.roof]){const[x,z]=DEF.chestAt&&DEF.chestAt[k]?tile(M.rooms[k],...DEF.chestAt[k]):mid(M.rooms[k]),c=A.chestModel(1.3);c.position.y=0;put('c_'+k,c,x,z,.7)}
    DEF.gold.map(([k,r,i,j])=>[k,M.rooms[r],i,j]).forEach(([k,r,i,j])=>{const f=new THREE.Group();if(DEF.real)f.add(real('maze-goldpile',{shape:b=>b.rotateY(i*2+j)}));else for(let n=0;n<7;n++)f.add(G(new THREE.CylinderGeometry(.16,.16,.06,10),new THREE.MeshLambertMaterial({color:'#ffc83a',emissive:'#6a4a00'}),(n%3-1)*.24,.05+(n/3|0)*.07,((n*7)%3-1)*.22));put(k,f,wx(r.x+i),wz(r.y+j))});
    // the way out: a stone doorway with daylight in it that drifts slowly, and falls onto the floor in front
    {const[x]=mid(M.rooms.in),z=wz(-1),e=new THREE.Group(),f=G(gate.frame,gate.stone,0,0,-.35),day=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec2 v;uniform float t;void main(){float x=v.x-.5,s=.5+.5*sin(x*17.+v.y*2.6+t*.5)*sin(x*7.-v.y*1.3-t*.31),m=exp(-x*x*16.-pow(max(0.,v.y-.12),2.)*2.6);
          vec3 c=mix(mix(vec3(.62,.80,.86),vec3(.30,.56,.82),v.y),vec3(1.,.90,.62),clamp(m*(.85+.3*s),0.,1.));c+=vec3(.10,.09,.06)*s*(1.-.6*v.y);c*=.62+.38*smoothstep(0.,.16,.5-abs(x))*smoothstep(0.,.12,1.-v.y);gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`}),sheet=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.1),day),fall=new THREE.Mesh(new THREE.PlaneGeometry(4.6,6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:soft(),color:'#ffe9b8',transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
      sheet.position.set(0,1.55,-.3);sheet.rotation.y=Math.PI;fall.position.set(0,.03,-1.2);e.add(f,sheet,fall);e.userData.go=now=>{day.uniforms.t.value=now/1000%4096};put('out',e,x,z);for(const q of[-1,1])A.solidB(x+q*1.98,z-.35,.76,.9,0)}
    // packs
    for(const k in M.packs){const q=M.packs[k],r=M.rooms[k],[x,z]=mid(r),o2={m:q.m,lead:q.lead,x,z,yaw:0,reg:id[0],boss:q.boss,sleep:q.sleep};
      if(DEF.pack)DEF.pack(k,o2);Z.packs[k]=makePack(o2)}
    if(H.build)H.build(M,g,{put,stand,bright,real,many,plume,flame,P,R,slab,iron,stone,leaf});
  }
  /* ---------- things to use: a button shows when the student stands at one (F on a keyboard) ---------- */
  const offer=A.offer;
  const guarded=k=>Z.M.packs[k]&&!Z.M.st.k[k];
  function spots(k){const M=Z.M,s=M.st,L=[],add=(p,r,t,f)=>{const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<r)L.push([d,t,f])},P=Z.props;
    const V=DEF.tablets.findIndex(q=>q[0]===k);if(V>=0)add(P['verse'+V].position,2.1,'Read the tablet',()=>guarded(k)?{msg:'You can’t read with monsters this close. Beat them first.'}:act('verse',V));
    if(H.spots)H.spots(k,s,add,P,L);
    // chests never open by themselves
    for(const n of['chest',SECRET.wall,SECRET.roof])if(!s['loot_'+n]&&P['c_'+n].visible&&(n!=='chest'||s.door))add(P['c_'+n].position,2.3,'Open the chest',()=>act('loot',n));
    // the false wall: only a student who stops and leans on that exact spot is asked
    if(k===SECRET.wallFrom&&!s.crack){const d=Z.doors.crack,on=Math.hypot(d.x-me.x,d.z+T/2-me.z)<1.5&&A.want.z<-2;Z.feel=on?(Z.feel||0)+1:Math.max(0,(Z.feel||0)-1);if(Z.feel>14){Z.feel=Math.min(Z.feel,90);L.push([0,DEF.crackSay||'Push the loose stones',()=>act('crack')])}}
    L.sort((a,b)=>a[0]-b[0]);if(L[0])offer(L[0][1],L[0][2]);else offer('',null)}

  function sync(){const M=Z.M=A.data().story.mazes[Z.id],s=M.st,open={ask:s.door,crack:s.crack,lock:s.open,...(H.open?H.open(s):{})};for(const k in M.packs)open['pk_'+k]=s.k[k];
    for(const k in Z.doors){const d=Z.doors[k],o=!!open[k];if(o!==d.o){d.o=o;if(o&&d.solid){A.dropSolid(d.solid);d.solid=null}else if(!o)d.solid=k==='crack'?null:A.solidB(d.x,d.z,4.4,1,d.a)}}
    if(!!s.crack!==Z.shellOpen)Z.raise(!!s.crack);
    for(const k in Z.packs){const P=Z.packs[k],v=!s.k[k];if(P.gone===v||P.gone===undefined)P.home();P.gone=!v;P.show(v)}
    if(H.sync)H.sync(s,Z.props);
    for(const k of['gold1','gold2','gold3'])Z.props[k].visible=!s['loot_'+k];for(const k of['chest',SECRET.wall,SECRET.roof])Z.props['c_'+k].userData.open=!!s['loot_'+k];
    hud()}

  /* ---------- on the screen: the team's health and a way out ---------- */
  const box=document.createElement('div');box.className='mz';document.getElementById('stick').after(box);   // above the walking zone, or its buttons don't get the taps
  if(!document.getElementById('mzcss')){const css=document.createElement('style');css.id='mzcss';css.textContent='.mz{position:fixed;pointer-events:none;left:12px;top:56px;display:none;box-sizing:border-box;width:min(270px,42vw);min-width:250px;grid-template-columns:1fr 1fr auto;gap:6px 10px;align-items:center;padding:9px 11px;border-radius:12px;background:rgba(12,16,28,.78);border:1px solid rgba(255,255,255,.16);font:700 12px/1.3 system-ui,sans-serif;color:#fff}.mz.on{display:grid}.mz div{min-width:0;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mz u{display:block;height:6px;margin-top:2px;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden;text-decoration:none}.mz u i{display:block;height:100%;background:#6fd36a}.mz u i.low{background:#e0604c}.mz p{margin:0}.mz>p,.mz footer,.mz section,.mz .note{grid-column:1/-1}.mz footer{display:flex;flex-wrap:wrap;gap:1px 14px;font-size:11px;font-weight:600;color:#c3cbdc}.mz section{display:flex;flex-direction:column;gap:6px;font-weight:600}.mz button{pointer-events:auto;justify-self:start;font:700 12px system-ui,sans-serif;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:9px;padding:9px 11px;cursor:pointer}.mz>button:first-of-type{grid-column:3;grid-row:1/3}@media(max-height:480px){.mz{top:54px;padding:7px 10px;gap:4px 10px}.mz .note{padding:7px 11px}}@media(max-height:480px) and (orientation:landscape){.mz:is(.see,.open)>:is(div,footer),.mz.open>p{display:none}.mz:is(.see,.open){grid-template-columns:1fr auto}.mz:is(.see,.open)>button:first-of-type{grid-column:2;grid-row:1}.mz.see:not(.open)>p.v,.mz.open>.note{grid-column:1;grid-row:1}}@media(orientation:portrait){.mz.see{grid-template-columns:1fr auto}.mz.see>*{display:none}.mz.see>button:first-of-type,.mz.see>p.v:first-of-type{display:block;grid-row:1}.mz.see>button:first-of-type{grid-column:2}.mz.see>p.v{grid-column:1}.mz.see>footer:has(.keep){display:flex;grid-column:1/-1}.mz.see>footer>:not(.keep){display:none}}';document.head.appendChild(css)}
  // H.board(room, state): true while the student is at a puzzle that has to be seen whole. On an upright phone only Leave, the goal and lines of the class keep stay then, on a sideways one the notes' button, too.
  // One panel: the team's bars two by two with Leave beside them, the goal, then the small facts (footer; H.hud adds its own there).
  // Sideways the opened notes (open) or a board (see) take the place of the bars, clear of the student in the middle; the panel ends above the walking circle
  function hud(){box.innerHTML='';box.classList.remove('open');if(H.board)box.classList.toggle('see',!!H.board(Z.room,Z.M.st));for(const[n,v]of Z.M.hp){const d=document.createElement('div'),u=document.createElement('u'),i=document.createElement('i');d.textContent=n.split(/[ ,]/)[0];i.style.width=Math.round(v*100)+'%';if(v<.35)i.className='low';u.appendChild(i);d.appendChild(u);box.appendChild(d)}
    const b=document.createElement('button');b.textContent='Leave';b.onclick=()=>leave();box.appendChild(b);
    if(Z.M.todo){const q=document.createElement('p');q.className='v';q.textContent=Z.M.todo;box.appendChild(q)}
    const s=Z.M.st,t=document.createElement('p');t.textContent='Secret rooms '+((s.crack?1:0)+(s.seen[SECRET.roof]?1:0))+' of 2';const f=document.createElement('footer');f.appendChild(t);box.appendChild(f);
    const V=Z.M.verses.filter((v,i)=>s['v'+i]);if(H.hud)H.hud(s,f,box);if(V.length&&DEF.noteName){const n=document.createElement('button');n.textContent=Z.notes?'Hide '+DEF.noteName.toLowerCase():DEF.noteName+' '+V.length+' of '+Z.M.verses.length;n.className='note';n.onclick=()=>{Z.notes=!Z.notes;hud()};box.appendChild(n);if(Z.notes){box.classList.add('open');const w=document.createElement('section');box.appendChild(w);for(const v of V){const q=document.createElement('p');q.className='v';q.textContent='“'+v+'”';w.appendChild(q)}}}}

  const sky=scene.background.clone(),fog=[scene.fog.color.clone(),scene.fog.near,scene.fog.far];
  function enter(id,at){if(!Z.g)build(id);Z.on=id;Z.g.visible=true;sync();box.classList.add('on');A.outside(false);
    scene.background.set(LOOK.sky);scene.fog.color.set(LOOK.sky);scene.fog.near=26;scene.fog.far=80;if(H.enter)H.enter(at);
    const[x,z]=mid(Z.M.rooms[at]||Z.M.rooms.in);A.moveTo(x+(at==='fire'?2:0),z+(at==='fire'?1:1),Math.PI);Z.room=null;Z.wait=1}
  function leave(){if(!Z.on)return;const id=Z.on;Z.on=null;offer('',null);if(H.away)H.away();Z.g.visible=false;for(const k in Z.packs)Z.packs[k].show(false);box.classList.remove('on');A.outside(true);
    scene.background.copy(sky);scene.fog.color.copy(fog[0]);scene.fog.near=fog[1];scene.fog.far=fog[2];const n=A.NODE[id],[x,z]=A.W2(n.x,n.y);A.moveTo(x,z+4.2,Math.PI);B.mazeOut(id)}

  /* The student has gone into another labyrinth: this one leaves the memory, about 17 MB, and is built again should he come back. What he did
     in it is in the story; what he only moved about is set back on every visit anyway (H.enter). Models and pictures that others use too stay */
  function free(){box.remove();solids.forEach(world.dropSolid);solids.clear();if(!Z.g)return;const mine=[Z.g],shared=new Set(),pics=q=>[].concat(q.material||[]).flatMap(m=>Object.values(m).filter(t=>t&&t.isTexture));
    scene.remove(Z.g);for(const k in Z.props)if(k.startsWith('c_'))A.dropChest(Z.props[k]);for(const k in Z.packs){const p=Z.packs[k];p.free();mine.push(p.g);p.ms.forEach(q=>q.g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()}))}
    scene.traverse(q=>{if(q.geometry)shared.add(q.geometry);pics(q).forEach(t=>shared.add(t))});
    for(const g of mine)g.traverse(q=>{if(q.geometry&&!shared.has(q.geometry))q.geometry.dispose();if(q.isInstancedMesh)q.dispose();
      for(const t of pics(q))if(!shared.has(t)&&(t.isCanvasTexture||t.image instanceof HTMLImageElement))t.dispose()})}   // the models' own pictures rest by themselves (restPictures in realm-light.js)

  const touch=(k,x,z,r,f)=>{const on=Math.hypot(x-me.x,z-me.z)<r;Z.t=Z.t||{};if(on&&!Z.t[k]&&!A.busy()){Z.t[k]=1;const m=f();if(m&&m.msg)say(m.msg,3600)}else if(!on)Z.t[k]=0};
  const act=(a,b)=>B.mazeDo(Z.id,a,b);
  function step(dt,now,speed){if(!Z.on)return;const M=Z.M,s=M.st,quiet=A.busy();Z.wait=Math.max(0,Z.wait-dt);
    const k=roomAt(me.x,me.z);if(k&&k!==Z.room){Z.room=k;if(act('see',k).ok)s.seen[k]=1;say(M.rooms[k].n,1600);if(k===SECRET.roof)hud();if(H.into)H.into(k,s)}
    for(const n in Z.doors){const d=Z.doors[n];d.y=(d.y||0)+((d.o?(d.up?2.5:-3.4):0)-(d.y||0))*Math.min(1,dt*2.5);d.g.position.y=d.y;if(d.tags)for(const q of d.tags)q.visible=d.y<1.35}   // the discs slip into the lintel and stay there
    Z.doors.crack.g.visible=!!s.crack&&Z.doors.crack.y>-3.3;Z.roof.visible=!s.seen[SECRET.roof]&&!Z.loftWay(me.x,me.z);Z.props['c_'+SECRET.wall].visible=!!s.crack;Z.props['c_'+SECRET.roof].visible=!Z.roof.visible;
    const P=Z.props;if(P.fire.userData.lit)P.fire.userData.lit(!!s.fire,now);else{P.fire.userData.f.scale.y=1+Math.sin(now*.02)*.2;P.fire.userData.f.material.color.set(s.fire?'#ffb04a':'#8a6a5a')}
    P.out.userData.go(now);if(H.step)H.step(dt,now,k,s,quiet,P);
    if(quiet||Z.wait)offer('',null);else{const q=Object.values(Z.packs).find(q=>!q.gone&&q.waits);if(q)offer('Start the fight',q.start);else spots(k)}   // right after a battle a pack waits for the student
    if(!quiet&&!Z.wait){
      for(const n in Z.packs){const q=Z.packs[n];if(q.gone)continue;const rm=M.rooms[n],[cx,cz]=mid(rm),hit=q.step(dt,now,speed,(x,z)=>Math.abs(x-cx)<N*T/2+4&&Math.abs(z-cz)<N*T/2+4);
        if(hit){const r=B.mazeFight(Z.id,n,hit==='sneak'?'sneak':'face');if(r&&r.ok){A.freeze();q.home();return}q.home();q.cd=4;if(r&&r.msg)say(r.msg)}}
      const p=n=>[P[n].position.x,P[n].position.z];
      touch('fire',...p('fire'),2.3,()=>act('fire'));if(H.touch)H.touch(s,p,P);
      for(const n of['gold1','gold2','gold3'])if(P[n].visible)touch(n,...p(n),1.4,()=>act('loot',n));
      const D=Z.doors;if(!s.door)touch('ask',D.ask.x,D.ask.z,2.6,()=>act('ask'));if(!s.open)touch('lock',D.lock.x,D.lock.z,2.6,()=>act('lock'));if(H.doorSay)H.doorSay(s,D);
      for(const n in M.packs)if(D['pk_'+n]&&!s.k[n])touch('pk'+n,D['pk_'+n].x,D['pk_'+n].z,2.6,()=>({msg:'The bars only lift when the '+(M.packs[n].who||(n==='gate'?'gate keepers':'guards'))+' are beaten.'}));
      touch('out',...p('out'),1.3,()=>{leave();return null})}
    else for(const n in Z.packs)if(!Z.packs[n].gone)Z.packs[n].step(0,now,0)}
  // the map draws itself as rooms are found
  function mini(x,W,H0){x.fillStyle='#101a1c';x.fillRect(0,0,W,H0);if(!Z.M||!Z.paths)return;const s=Z.M.st,R=Z.M.rooms,q=H0/(DEF.tall||64)/T,px=a=>W/2+(a-X0-(DEF.map||[24,0])[0]*T)*q,py=b=>H0-14+(b-4*T+(DEF.map||[24,0])[1]*T)*q;
    x.lineWidth=4.4*q;x.lineCap=x.lineJoin='round';x.strokeStyle='#5c6f69';
    for(const[a,b,k]of Z.M.links){const A1=s.seen[a],B1=s.seen[b];if(!(A1||B1)||(k==='crack'&&!s.crack)||(b===SECRET.roof&&!s.seen[b]))continue;const[u,v]=mid(R[a]),L=Z.paths[a+b]||[[u,v],mid(R[b])],n=Math.ceil(L.length/2),P=A1&&B1?L:A1?L.slice(0,n+1):L.slice(n-1);x.beginPath();P.forEach(([c,d],i)=>i?x.lineTo(px(c),py(d)):x.moveTo(px(c),py(d)));x.stroke()}
    for(const k in R)if(s.seen[k]){const[a,b]=mid(R[k]),[,,kind,w,h]=LAY[k];x.fillStyle=Z.M.packs[k]&&!s.k[k]?'#c2553e':k==='fire'?'#ffb04a':'#9fb8ae';x.beginPath();if((DEF.box||{})[k]){const[l,r,t]=DEF.box[k];x.rect(px(a)-l*T*q,py(b)-t*T*q,(l+r)*T*q,2*t*T*q)}else if(kind==='soft')x.rect(px(a)-w*T*q,py(b)-h*T*q,2*w*T*q,2*h*T*q);else x.ellipse(px(a),py(b),(w||4)*T*q,(h||w||4)*T*q,0,0,7);x.fill()}
    x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.arc(px(me.x),py(me.z),8,0,7);x.stroke();x.fill()}
  return{Z,enter,leave,free,step,walk,clear:(x,z)=>floorAt(x,z)<0,mini,update(){if(Z.g)sync()},get on(){return!!Z.on},high:(x,z)=>H.high?H.high(x,z):0,get top(){return!!Z.on&&((DEF.above||[]).includes(Z.room)||!!this.aim)},get far(){const a=this.aim,w=a&&a[2]||14;return!Z.on?0:(H.far?H.far():0)+(a?Math.max(0,Math.min(32.7*w/14-14.7,13.7*w/14*innerHeight/innerWidth-14.7)):0)},get aim(){return Z.on&&H.aim?H.aim():null},   // far: how many metres the camera rises above that. aim: the spot it looks at instead of the student, for a puzzle that fills an upright phone, and then it rises until about 14 m of floor fit from side to side, or as many as the third number says
    mid,roomAt}}

/* all labyrinths behind one door: whatever is asked goes to the one the student is in */
export function makeMaze(A,makePack){A.want=A.want||{x:0,z:0};const all={},defs={g6:GALE,e6:FORGE,t6:GROTTO,l6:VAULT,d6:NIGHT,s6:GLACIER,a9:WING};let cur=null;
  const get=id=>all[id]||(all[id]=oneMaze(A,makePack,defs[id]));
  return{has:id=>!!all[id],   // is it built?
    enter(id,at){if(cur&&cur!==all[id]){cur.leave();for(const k in all)if(k!==id){all[k].free();delete all[k]}}cur=get(id);cur.enter(id,at)},leave(){if(cur)cur.leave()},step(...a){if(cur)cur.step(...a)},update(){for(const k in all)all[k].update()},
    walk:(x,z)=>!!cur&&cur.walk(x,z),clear:(x,z)=>!cur||cur.clear(x,z),   // no wall or pillar there. Lava and water are clear
    high:(x,z)=>cur?cur.high(x,z):0,mini:(...a)=>cur&&cur.mini(...a),mid:r=>cur.mid(r),roomAt:(x,z)=>cur.roomAt(x,z),get Z(){return cur&&cur.Z},get on(){return!!cur&&cur.on},get top(){return!!cur&&cur.top},get far(){return cur?cur.far:0},get aim(){return cur?cur.aim:null}}}
