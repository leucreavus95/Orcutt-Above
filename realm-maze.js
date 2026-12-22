/* ================================================================
   REALM LABYRINTHS: rooms to explore on foot, drawn far off to the
   side of the 3D world (realm3d.html) so the same student, team,
   camera and controls are used. What is open, beaten or found is
   kept in realm-story.js; this file shows it and reports back.
   ================================================================ */
const X0=1000,T=2,N=8,WALL=2.75;   // where it stands, tile size, tiles in a room's plan, wall height
/* Where each room's plan sits (its lower left corner, in tiles) and the room's real outline: [shape, sizes from the middle].
   The plan below only places things; walls follow the outline, and paths wind from one room to the next. */
const LAY={in:[0,0,'round',3.7,3.7],wind:[15,-3,'hall'],wind2:[27,-3,'none'],guard:[42,1,'six',4.3],nest:[-4,15,'round',3.9,4.5],mill:[12,14,'round',4.5,4.5],fire:[27,11,'cloud'],statues:[43,17,'clover'],
  blocks:[-5,31,'soft',3.3,3.3,8],bridge:[11,30,'soft',3.9,3.9,3.2],chest:[23,28,'round',3.9,3.5],gate:[45,33,'six',4.5],loft:[8,46,'round',2.9,2.6],hidden:[27,44,'round',3.2,2.6],warden:[42,49,'flower']};
const NICHES=[['fire',-Math.PI/2,3],['gate',0,3.9],['chest',Math.PI/2,3],['nest',Math.PI,3.5]];   // small alcoves; only one of them hides something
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
  const wx=i=>X0+(i+.5)*T,wz=j=>-(j+.5)*T;
  const mid=r=>[wx(r.x+N/2-.5),wz(r.y+N/2-.5)];
  const roomAt=(x,z)=>{for(const k in Z.M.rooms){const[a,b]=mid(Z.M.rooms[k]),w=k.startsWith('wind')?4:4.6;if(Math.abs(x-a)<w*T&&Math.abs(z-b)<w*T&&!(k==='loft'&&z>b+3*T))return k}return null};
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
    hall:(x,z)=>{const u=x-10*T+N/2*T,w=5.9+.55*Math.sin(x*.42)*(z>0?1:-1),q=[Math.abs(u)-10*T+1.6,Math.abs(z)-w+1.6];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0))+Math.min(Math.max(q[0],q[1]),0)-1.6},none:()=>1e3};
  // a path leaves a room straight, winds, and enters the next one straight: a list of points
  const pathOf=(P,Q)=>{const[a,b]=mid(P),[c,d]=mid(Q),h=P.r===Q.r,s=h?Math.sign(c-a):Math.sign(d-b),e=4.1*T,p=h?[a+s*e,b]:[a,b+s*e],q=h?[c-s*e,d]:[c,d-s*e],k=(h?Math.abs(q[0]-p[0]):Math.abs(q[1]-p[1]))*.55,p2=h?[p[0]+s*k,p[1]]:[p[0],p[1]+s*k],q2=h?[q[0]-s*k,q[1]]:[q[0],q[1]-s*k],L=[[a,b]];
    for(let i=0;i<=14;i++){const t=i/14,u=1-t;L.push([0,1].map(n=>u*u*u*p[n]+3*u*u*t*p2[n]+3*u*t*t*q2[n]+t*t*t*q[n]))}L.push([c,d]);return L};
  let floorAt=()=>1e3;
  // the drop in the bridge room: everything but the plan's floor, out to the walls
  const pitAt=(x,z)=>{const r=Z.M.rooms.bridge,i=Math.floor((x-X0)/T-r.x),j=N-1-Math.floor(-z/T-r.y);if(i<-1||i>N||j<0||j>6)return null;const row=MAPS.bridge[j],c=row[Math.max(0,Math.min(7,i))],d=c==='#'?j?row[i<4?1:6]:'o':c;return d==='.'?null:d};
  const walk=(x,z)=>floorAt(x,z)<0&&pitAt(x,z)!=='o';
  const stone=A.tiled('#7d8d84','paving',2.6,{flatShading:true}),wallM=A.tiled('#7d8d84','paving',2.6,{arc:1}),floor=A.tiled('#9a927c','paving',4.6),slab=mat('#8d8672',{flatShading:true}),iron=mat('#3a3f48');
  const leafTex=new THREE.TextureLoader().load('models/realm/hedge.webp');leafTex.colorSpace=THREE.SRGBColorSpace;leafTex.wrapS=leafTex.wrapT=THREE.RepeatWrapping;leafTex.anisotropy=4;
  const leaf=new THREE.MeshLambertMaterial({map:leafTex,vertexColors:true});
  [stone,wallM,leaf,iron].forEach(A.seeThrough);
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
  const sweep=(L,Q,rows,uv,size)=>{const n=Q.length,k=Math.max(1,Math.round(Q.len/size/uv))*size/Q.len,b=L.p.length/3,R=rows.length;for(let i=0;i<=n;i++){const[x,z,gx,gz,s]=Q[i%n],u=(i===n?Q.len:s)*k;for(const[d,y,no,nu,c]of rows)vert(L,x+gx*d,y,z+gz*d,-gx*no,nu,-gz*no,u,(y-d*.8)/uv,c)}
    for(let i=0;i<n;i++)for(let j=0;j<R-1;j++){const a=b+i*R+j,c=a+R;Q.flip?L.i.push(a,a+1,c,a+1,c+1,c):L.i.push(a,c,a+1,a+1,c,c+1)}};
  const hedgeBox=(w,h,d,x,y,z)=>{const q=new THREE.BoxGeometry(w,h,d),a=q.attributes.position,n=q.attributes.normal,u=q.attributes.uv;for(let i=0;i<a.count;i++){const X=a.getX(i)+x,Y=a.getY(i)+y,Z=a.getZ(i)+z;n.getY(i)?u.setXY(i,X/2.2,Z/2.2):u.setXY(i,(n.getX(i)?Z:X)/2.2,Y/2.2)}
    q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(a.count*3).fill(.8),3));return G(q,leaf,x,y,z)};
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
    // the corner post: uneven stone below; the carved block and sloped cap are cut stone, like the gate's lintel
    const post={rough:join([block(1.16,.46,1.16,0,.23,0,.06),block(.9,2.3,.9,0,1.5,0,.05)]),cut:join([cell(block(.96,.52,.96,0,2.82,0,.05),128,384,256,128),cell(block(1.22,.28,1.22,0,3.2,0,.06),0,384,128,128),cell(new THREE.ConeGeometry(.8,.3,4).rotateY(Math.PI/4).translate(0,3.47,0),384,384,128,128)])};
    return{post,frame:join(L),bars:join(B),stone:A.seeThrough(new THREE.MeshLambertMaterial({map:tex,color:new THREE.Color(1.75,1.72,1.8)})),iron:A.seeThrough(iron)}})();

  function build(id){const M=Z.M=A.data().story.mazes[id],g=Z.g=new THREE.Group();scene.add(g);Z.id=id;
    const R=A.seed('maze'+id);
    for(const k in M.rooms){[M.rooms[k].x,M.rooms[k].y]=LAY[k];MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='B')Z.home.push([x,y]);if(c==='P')Z.plates.push([x,y])}))}
    Z.shapes=[];Z.pillars=[];
    for(const k in M.rooms){const[,,kind,...a]=LAY[k],[cx,cz]=mid(M.rooms[k]),f=SHAPE[kind],q=a.map(v=>v*T);if(kind!=='none')Z.shapes.push({k,x0:cx-14,x1:cx+(kind==='hall'?42:14),z0:cz-14,z1:cz+14,f:(x,z)=>f(x-cx,z-cz,q)});
      if(!['fire','loft','hidden'].includes(k))MAPS[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='#'||x<1||x>6||y<1||y>6||(k==='chest'&&(x<2||x>5)))return;const[a,b]=tile(M.rooms[k],x,y);Z.pillars.push([a,b,k==='blocks'||k.startsWith('wind')?1:1+R()*.3])}))}
    // two pillars side by side make one long block
    for(const[i,p]of[...Z.pillars].entries())for(const q of Z.pillars.slice(i+1))if(Math.hypot(p[0]-q[0],p[1]-q[1])<T+.1)for(const t of[.3,.5,.7])Z.pillars.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,1]);
    const line=(k,L,w)=>{const xs=L.map(q=>q[0]),zs=L.map(q=>q[1]),m=w+4;Z.shapes.push({k,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m,f:(x,z)=>{let d=1e3;for(let i=1;i<L.length;i++)d=Math.min(d,seg(x,z,L[i-1],L[i]));return d-w}})};
    // paths, and the doors in the middle of some
    Z.paths={};for(const[a,b,kind]of M.links){if(b==='wind2')continue;const L=Z.paths[a+b]=pathOf(M.rooms[a],M.rooms[b]);line(kind==='crack'?'crack':a+b,L,2);
      if(kind){const n=8,p=L[n],q=L[n+1],o=L[n-1];Z.doors[kind]=kind==='crack'?{x:L[0][0],z:L[0][1]-4.5*T,a:0,kind}:{x:p[0],z:p[1],a:Math.atan2(q[0]-o[0],q[1]-o[1]),kind}}}
    {const[x,z]=mid(M.rooms.in);line('out',[[x,z],[x,z+4.1*T]],2)}
    for(const[k,a,n]of NICHES){const[x,z]=mid(M.rooms[k]);line('niche',[[x,z],[x+Math.cos(a)*n*T,z-Math.sin(a)*n*T]],2)}
    // the false wall is solid until it is pushed: the room behind it does not even exist before that
    const field=open=>{const S=Z.shapes.filter(q=>open||(q.k!=='crack'&&q.k!=='hidden'));return(x,z)=>{let d=30;for(const q of S)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)d=smin(d,q.f(x,z),1.4);if(d<3)for(const[a,b,r]of Z.pillars){const u=x-a,v=z-b;if(u*u+v*v<16)d=-smin(-d,Math.hypot(u,v)-r,.5)}return d}};
    const xs=Z.shapes.map(q=>q.x0),B0x=Math.min(...xs)-2,B1x=Math.max(...Z.shapes.map(q=>q.x1))+2,B0z=Math.min(...Z.shapes.map(q=>q.z0))-2,B1z=Math.max(...Z.shapes.map(q=>q.z1))+2,THICK=2.3;
    // everything that follows the outline; made again when the false wall falls
    Z.raise=open=>{if(Z.shell){g.remove(Z.shell);Z.shell.traverse(q=>q.geometry&&q.geometry.dispose());Z.wallSolids.forEach(A.dropSolid)}const S=Z.shell=new THREE.Group();g.add(S);Z.wallSolids=[];Z.shellOpen=open;
      const f=floorAt=field(open),F=grid(f,B0x,B0z,B1x,B1z,.5),W=list(),L=list(),fl=list();
      for(const ring of F.rings(0)){const Q=even(ring,f,.55,1);sweep(W,Q,[[0,0,1,0,0],[0,WALL,1,0,0]],1,2.6);sweep(L,Q,HEDGE,2.2,1);
        // round blocks just inside the wall, as deep as the wall is there
        for(const[x,z,a,b]of Q){let d=.2;while(d<1.1&&Math.abs(f(x+a*(d+.1),z+b*(d+.1))-d-.1)<.07)d+=.1;Z.wallSolids.push(A.solidC(x+a*d,z+b*d,d))}}
      for(const ring of F.rings(THICK)){const Q=even(ring,f,.9,-1);sweep(W,Q,[[0,0,1,0,0],[0,WALL,1,0,0]],1,2.6);sweep(L,Q,HEDGE,2.2,1)}
      F.fill(L,WALL+.41,.42,THICK-.42,1.05,2.2);F.fill(fl,0,-1e3,.4,0,1);
      for(const[l,m]of[[W,wallM],[L,leaf],[fl,floor]])for(const c of chunks(l)){const q=G(geo(c),m,0,0,0);q.castShadow=m!==floor;S.add(q)}};
    Z.raise(!!M.st.crack);
    // posts on both sides of the way into each room, but none at a secret one, where they would be a hint
    const posts=[];for(const k in Z.paths)if(!/loft|hidden/.test(k)){const L=Z.paths[k],P=[];for(let i=1;i<L.length;i++)for(let t=0;t<1;t+=.1)P.push([L[i-1][0]+(L[i][0]-L[i-1][0])*t,L[i-1][1]+(L[i][1]-L[i-1][1])*t]);
      for(const way of[P,[...P].reverse()])for(let i=1;i<way.length/2;i++){const[x,z]=way[i],a=Math.atan2(way[i+1][0]-x,way[i+1][1]-z),nx=Math.cos(a),nz=-Math.sin(a),hit=s=>{for(let d=1.2;d<2.7;d+=.05){const u=x+nx*s*d,v=z+nz*s*d;if(floorAt(u,v)>0)return Z.pillars.some(([a,b,c])=>Math.hypot(u-a,v-b)<c+.4)?0:d}return 0},l=hit(-1),q=hit(1);if(l&&q){posts.push([x-nx*(l+.28),z-nz*(l+.28),a],[x+nx*(q+.28),z+nz*(q+.28),a]);break}}}
    const o=new THREE.Object3D();
    for(const[k,m]of[['rough',stone],['cut',gate.stone]]){const q=new THREE.InstancedMesh(gate.post[k],m,posts.length);posts.forEach(([x,z,a],n)=>{o.position.set(x,0,z);o.rotation.set(0,a,0);o.updateMatrix();q.setMatrixAt(n,o.matrix)});q.castShadow=q.receiveShadow=true;q.frustumCulled=false;g.add(q)}
    const base=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#2c3a33'}));base.position.set(X0+48,-.12,-48);g.add(base);
    // the drop: rounded, and drawn just over the floor
    const airy=[];{const r=M.rooms.bridge,[cx,cz]=mid(r),B=[];for(let y=0;y<7;y++)for(let x=-1;x<=N;x++){const[a,b]=tile(r,x,y),c=pitAt(a,b);if(c)B.push([a,b]);if(MAPS.bridge[y][x]==='f')airy.push([a,b])}
      const hole=(x,z)=>{let d=9;for(const[a,b]of B)if(Math.abs(x-a)<4&&Math.abs(z-b)<4)d=smin(d,Math.hypot(Math.max(Math.abs(x-a)-.6,0),Math.max(Math.abs(z-b)-.6,0))-.42,.5);return Math.max(d,floorAt(x,z)-.3)},L=list();
      grid(hole,cx-11,cz-11,cx+11,cz+11,.4).fill(L,.02,-1e3,0,0,1);const q=new THREE.Mesh(geo(L),new THREE.MeshBasicMaterial({color:'#070a0e'}));g.add(q)}
    // the loft stays grown over until it is found, so nobody spots it over the walls
    {const L=Z.paths.bridgeloft,[bx,bz]=mid(M.rooms.bridge),far=L.filter(([x,z])=>bz-z>4.4*T),lofty=Z.shapes.find(q=>q.k==='loft').f,cover=(x,z)=>{let d=lofty(x,z);for(let i=1;i<far.length;i++)d=Math.min(d,seg(x,z,far[i-1],far[i])-2);return d},q=list(),[cx,cz]=mid(M.rooms.loft);
      grid(cover,Math.min(cx,bx)-10,cz-10,Math.max(cx,bx)+10,bz-3*T,.5).fill(q,WALL+.41,-1e3,.5,1.05,2.2);const roof=new THREE.Group(),[ex,ez]=far[0];roof.add(G(geo(q),leaf,0,0,0),hedgeBox(4.4,.9,.5,ex,WALL-.05,ez+1.6));roof.children[0].castShadow=false;g.add(roof);Z.roof=roof;Z.loftWay=(x,z)=>cover(x,z)<-.2}
    // feathers that rest on nothing: the drop holds there
    Z.feathers=airy.map(([x,z],n)=>{const f=G(new THREE.ConeGeometry(.13,.62,5),new THREE.MeshLambertMaterial({color:'#dfeef0',emissive:'#31474c'}),x+(n%2?.3:-.25),.08,z+(n%3-1)*.25);f.rotation.set(1.5,0,n*1.7);f.scale.z=.3;g.add(f);return f});
    {const[bx,bz]=tile(M.rooms.bridge,3.5,6);for(const s of[-1,1])for(const y of[.6,1])g.add(G(new THREE.BoxGeometry(.06,.06,2.2),mat('#a8895a'),bx+s*1.9,y,bz))}
    // doors
    for(const k in Z.doors){const d=Z.doors[k],p=new THREE.Group();p.position.set(d.x,0,d.z);p.rotation.y=d.a;
      if(k==='lock'||k==='mill'||k.startsWith('pk_')){d.up=1;const f=G(gate.frame,gate.stone,0,0,0),b=G(gate.bars,gate.iron,0,0,0);f.castShadow=f.receiveShadow=b.castShadow=true;f.position.copy(p.position);f.rotation.copy(p.rotation);g.add(f);p.add(b);
        for(const s of[-1,1])A.solidB(d.x+Math.cos(d.a)*s*1.98,d.z-Math.sin(d.a)*s*1.98,.76,.9,d.a);if(k==='lock')for(const s of[-1,1]){const q=G(new THREE.CylinderGeometry(.42,.42,.24,20).rotateX(Math.PI/2),mat('#b08a4a'),s*.69,1.55,0),e=G(new THREE.ConeGeometry(.15,.62,6).scale(1,1,.3),mat(s<0?'#fbf7ea':'#1d1a30'),0,0,.14),e2=e.clone();e2.position.z=-.14;q.add(e,e2);p.add(q)}}
      else if(k==='crack')p.add(G(new THREE.BoxGeometry(4,WALL,1.6),stone,0,WALL/2,0));   // only seen while it sinks
      else{p.add(G(new THREE.BoxGeometry(4.6,3,.6),mat('#8a86a0',{flatShading:true}),0,1.5,0));for(const s of[-.7,.7])for(const f of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:'#7ad8ff'}));e.position.set(s,1.9,f*.32);p.add(e)}}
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
    [['gold1',M.rooms.nest,1,6],['gold2',M.rooms.wind,1,1],['gold3',M.rooms.gate,6,1]].forEach(([k,r,i,j])=>{const f=new THREE.Group();for(let n=0;n<7;n++)f.add(G(new THREE.CylinderGeometry(.16,.16,.06,10),new THREE.MeshLambertMaterial({color:'#ffc83a',emissive:'#6a4a00'}),(n%3-1)*.24,.05+(n/3|0)*.07,((n*7)%3-1)*.22));put(k,f,wx(r.x+i),wz(r.y+j))});
    // the way out
    {const[x]=mid(M.rooms.in),z=wz(-1),e=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.8),new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.75}));e.position.y=1.4;put('out',e,x,z);e.rotation.y=Math.PI}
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
    for(const k in Z.doors){const d=Z.doors[k],o=!!open[k];if(o!==d.o){d.o=o;if(o&&d.solid){A.dropSolid(d.solid);d.solid=null}else if(!o)d.solid=k==='crack'?null:A.solidB(d.x,d.z,4.4,1,d.a)}}
    if(!!s.crack!==Z.shellOpen)Z.raise(!!s.crack);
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
    Z.doors.crack.g.visible=!!s.crack&&Z.doors.crack.y>-3.3;Z.roof.visible=!s.seen.loft&&!Z.loftWay(me.x,me.z);Z.props.c_hidden.visible=!!s.crack;Z.props.c_loft.visible=!Z.roof.visible;
    const P=Z.props;P.fire.userData.f.scale.y=1+Math.sin(now*.02)*.2;P.fire.userData.f.material.color.set(s.fire?'#ffb04a':'#8a6a5a');for(const n of['white','black']){const q=P[n].userData.k;q.rotation.y=now*.002;q.position.y=1.3+Math.sin(now*.003)*.12}
    Z.birds.forEach((b,i)=>{const w=b.a0+s.owl[i]*Math.PI/2,d=w-b.h.rotation.y;b.h.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7)});
    Z.ringT=Math.max(0,(Z.ringT||0)-dt*.7);for(const n in Z.chimes){const h=Z.chimes[n],lit=s.mill||s.seq.includes(n);h.rotation.z=(Z.ring===n?Math.sin(now*.02)*.35*Z.ringT:0)+Math.sin(now*.0016+h.parent.position.x)*.03;h.children.forEach(q=>q.material.emissive.set(lit?'#a8780a':'#000000'))}
    Z.plateG.forEach((q,i)=>q.material.emissive.set(stoneAt(...Z.plates[i])?'#6a4a00':'#000000'));
    for(const q of Z.smoke){const u=q.userData;u.o=(u.o+dt*.22)%1;q.position.set(1.1*u.o*u.o+Math.sin(u.o*9)*.08,2.1+Math.min(.9,u.o*1.6),-2.6*u.o*u.o);q.scale.setScalar(.5+u.o*1.3);q.material.opacity=.42*(1-u.o)}
    if(s.mill)P.mill.userData.s.rotation.x+=dt*1.6;
    // a long hall: every 5.2 s it blows for 2.8 s, harder than anyone can sprint, back toward the entrance.
    // A pillar within two tiles upwind gives shelter. It stops for good when the windmill turns.
    const w=M.rooms.wind,cyc=(now/1000)%5.2,gust=!s.mill&&cyc<2.8?Math.min(1,cyc*2.5,(2.8-cyc)*4):0,x0=X0+w.x*T,LEN=21*T,z0=-(w.y+N)*T,soon=!s.mill&&cyc>4.6;
    for(const q of Z.dust){const u=q.userData;u.o=(u.o+dt*.75)%1;q.position.set(x0+LEN*(1-u.o),u.y,z0+N*T*u.w);q.material.opacity=Math.max(gust*.7,soon?.22:0)}
    if(me.x>x0&&me.x<x0+LEN&&me.z<z0+N*T&&me.z>z0&&gust&&!quiet){let hide=false;for(let a=.6;a<5.6;a+=.4)if(floorAt(me.x+a,me.z)>0)hide=true;
      if(!hide){const nx=me.x-gust*19*dt,q=A.pushOut(nx,me.z,A.BODY);if(q&&walk(q[0],q[1])){me.x=q[0];me.z=q[1]}}if(!Z.told){Z.told=1;say('Nobody can run against this wind. Hide behind a pillar, then move when it drops.',4600)}}
    if(k==='blocks'&&!quiet)push(dt);if(quiet||Z.wait)offer('',null);else spots(k);
    if(!quiet&&!Z.wait){
      for(const n in Z.packs){const q=Z.packs[n];if(q.gone)continue;const rm=M.rooms[n],[cx,cz]=mid(rm),hit=q.step(dt,now,speed,(x,z)=>Math.abs(x-cx)<N*T/2+4&&Math.abs(z-cz)<N*T/2+4);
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
  function mini(x,W,H){x.fillStyle='#101a1c';x.fillRect(0,0,W,H);if(!Z.M||!Z.paths)return;const s=Z.M.st,R=Z.M.rooms,q=H/64/T,px=a=>W/2+(a-X0-24*T)*q,py=b=>H-14+(b-4*T)*q;
    x.lineWidth=4.4*q;x.lineCap=x.lineJoin='round';x.strokeStyle='#5c6f69';
    for(const[a,b,k]of Z.M.links){const A1=s.seen[a],B1=s.seen[b];if(!(A1||B1)||(k==='crack'&&!s.crack)||(b==='loft'&&!s.seen.loft))continue;const[u,v]=mid(R[a]),L=Z.paths[a+b]||[[u,v],mid(R[b])],n=Math.ceil(L.length/2),P=A1&&B1?L:A1?L.slice(0,n+1):L.slice(n-1);x.beginPath();P.forEach(([c,d],i)=>i?x.lineTo(px(c),py(d)):x.moveTo(px(c),py(d)));x.stroke()}
    for(const k in R)if(s.seen[k]){const[a,b]=mid(R[k]),[,,kind,w,h]=LAY[k];x.fillStyle=Z.M.packs[k]&&!s.k[k]?'#c2553e':k==='fire'?'#ffb04a':'#9fb8ae';x.beginPath();if(k.startsWith('wind'))x.rect(px(a)-4*T*q,py(b)-3*T*q,8*T*q,6*T*q);else if(kind==='soft')x.rect(px(a)-w*T*q,py(b)-h*T*q,2*w*T*q,2*h*T*q);else x.ellipse(px(a),py(b),(w||4)*T*q,(h||w||4)*T*q,0,0,7);x.fill()}
    x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.arc(px(me.x),py(me.z),8,0,7);x.stroke();x.fill()}
  return{Z,enter,leave,step,walk,mini,update(){if(Z.g)sync()},get on(){return!!Z.on},get top(){return!!Z.on&&Z.room==='blocks'},mid,roomAt}}
