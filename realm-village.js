/* ================================================================
   VILLAGES: which houses stand in each town, where, and the rooms
   inside them. Used by realm3d.html.
   The houses are Tripo models, and they are hollow. The door is cut
   out where the model has one painted, and a room built here stands
   inside the shell. While the student is indoors the shell is hidden
   and the room is open from above, like a doll's house: its walls
   only show their inner side.
   ================================================================ */
import {makeKit} from './realm-campart.js?v=202612220734';

/* Every style, in the model's own units (1 = as tall as the model box; the door faces +z).
   s: size in metres. w, d: half the outside at the walls. out: the same with the roof and everything that sticks out. door: [middle, half its width, height].
   room: [half width, half depth, middle z], round: a room with eight sides, hex: six.
   turn: turns the model so its door faces +z. wide: how much the foot of a thin tower is widened. */
export const HOUSES={
  'house-g1':{s:9.9, out:[.43,.46],w:.36,d:.3, door:[0,.1,.29],  room:[.235,.19,-.02],wall:'#8a8a84',roof:'#3f8a4a'},   // inn
  'house-g2':{s:9.8, out:[.5,.4],w:.4, d:.32,door:[.01,.085,.25],room:[.262,.212,0],wall:'#efe6d8',roof:'#d8a83a'},   // thatched farmhouse
  'house-g3':{s:8.6, out:[.5,.385],w:.39,d:.36,door:[.08,.095,.33],room:[.32,.25,.01],wall:'#d8c49a',roof:'#b0443c'},   // red-roofed cottage
  'house-e1':{s:9.4, out:[.5,.5],w:.4, d:.4, door:[-.07,.085,.28],room:[.25,.25,0],wall:'#3a3436',roof:'#2a2a32',turn:Math.PI},   // forge
  'house-e2':{s:9.6, out:[.5,.495],w:.44,d:.46,door:[.01,.08,.25],room:[.33,.33,0],round:1,wall:'#9a3a2e',roof:'#7a2a26'},   // clay dome
  'house-t1':{s:8.6, out:[.5,.475],w:.4, d:.36,door:[.01,.1,.34],room:[.28,.27,0],hex:1,wall:'#3a7a72',roof:'#a8743a'},   // boat house
  'house-t2':{s:12.5,out:[.32,.31],w:.28,d:.28,door:[0,.075,.27],room:[.2,.2,0],round:1,wall:'#eae6e0',roof:'#2a9a8a'},   // lighthouse
  'house-l1':{s:8.6, out:[.5,.48],w:.46,d:.48,door:[0,.095,.43],room:[.36,.38,0],hex:1,wall:'#d8c8a8',roof:'#e0a83a'},   // sun villa
  'house-l2':{s:12,  out:[.295,.255],w:.27,d:.27,door:[0,.075,.33],room:[.174,.174,0],round:1,wall:'#d8dce0',roof:'#2a8ad8'},   // crystal spire
  'house-d1':{s:10.4,out:[.465,.46],w:.3, d:.31,door:[.02,.11,.27],room:[.23,.23,0],round:1,wall:'#8a6ac0',roof:'#4a2a9a'},   // mushroom
  'house-d2':{s:12.5,out:[.485,.37],w:.33,d:.32,door:[.06,.09,.2], room:[.165,.155,0],wide:2.15,wall:'#34384a',roof:'#3a2a52'},   // crooked house
  'house-s1':{s:8.8, out:[.5,.465],w:.41,d:.42,door:[0,.11,.3], room:[.33,.32,0],wall:'#5a3a26',roof:'#eef4fa'},   // snowy log cabin
  'house-s2':{s:14,  out:[.325,.31],w:.31,d:.31,door:[0,.065,.18],room:[.22,.22,0],round:1,wall:'#8ec8ea',roof:'#eaf6ff'},   // ice dome
  'house-a1':{s:8.6, out:[.5,.38],w:.44,d:.35,door:[-.01,.105,.38],room:[.36,.25,0],wall:'#c8a878',roof:'#a03a34'},   // library
  'house-a2':{s:9.6, out:[.405,.41],w:.38,d:.38,door:[0,.1,.3],  room:[.27,.27,0],round:1,wall:'#c09a62',roof:'#4a8a7a'},  // observatory
  /* The larger buildings: already in metres and facing +z (tools/bake-building.mjs), sized to the student, who is 1.65 m tall.
     Their rooms are left empty, to be furnished later. floors: how many. stairs: one flight for each floor but the last:
     [x, z] at its foot, [x, z] at its top, and its width. It runs along a wall, with room to stand at both ends.
     sign: where the sign hangs [x, y, how far out from the wall]. */
  'bld-g-shop':{s:1,turn:0,out:[6.25,4.55],w:5.55,d:3.5,door:[.04,.74,2.45],room:[5.1,3.05,0],floors:1,sign:[.04,3.02,.42],wall:'#e6d6b4',roof:'#5a9a3a'},   // green-roofed shop
  'bld-g-inn':{s:1,turn:0,out:[7.8,6.5],w:6.5,d:4.35,door:[.66,.82,2.3],room:[5,3.45,0],floors:2,stairs:[[[-1.2,-2.7],[3.4,-2.7],1.5]],sign:[-1.65,1.75,.42],wall:'#a8763c',roof:'#7a4a34'},   // timber inn
  'bld-g-hall':{s:1,turn:0,out:[5.4,5.4],w:4.15,d:4.15,door:[0,1.02,2.7],room:[3.45,3.45,0],floors:3,stairs:[[[-2.1,-2.75],[2.1,-2.75],1.4],[[-2.75,2.1],[-2.75,-2.1],1.4]],sign:[0,3.62,.42],wall:'#e8dcc0',roof:'#a03a34'}};   // clock hall
export const STOREY=3.1;   // from one floor to the next
export const NAMES={inn:'Inn',bakery:'Bakery',smithy:'Smithy',shop:'Shop',library:'Library',healer:'Healer',home:'Home'};

/* ---------- where they stand ----------
   Round the square with their doors toward it, clear of roads, water, camps and each other. Two rules (Albert's):
   houses never overlap, measured by the roof, not the walls; and every house has its own walkway, a stone path
   from its door to the square, or into a road or a neighbour's walkway, with nothing standing on it.
   Returns every house: {n, k, role, tint, s, x, z, rot, hw, hd, ox, oz, dx, dz, walk} in world metres; dx, dz is the door, walk the walkway's corners. */
export const SQUARE=8.6,WALK=3.6,APART=1.8;   // how wide the square is, the shortest walkway, and the least space between two roofs
// how far a spot is from a house's outline (0 when inside)
export function boxGap(q,x,z){const c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z;return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-q.ox),Math.max(0,Math.abs(dx*s+dz*c)-q.oz))}
/* LAYOUT: town: [style, role, size, tint, x, z, turn, [the walkway's corners after the door]] for each house, in metres from
   the town's middle. Made by tools/village-layout.js, which takes seconds, so the answer is kept here. Run it again
   after changing a house's size, a road, a camp or the coast. */
export const LAYOUT={
  // Orcutt Village sits on a point of the coast, so it is laid out by hand: a street east from the square
  g0:[['bld-g-hall','library',1,'',14.2,11.9,3.14,[[14.2,4.6],[7,2]]],
    ['bld-g-inn','inn',1,'',-4.8,-16,6.5,[[-2.2,-8.9],[0,0]]],
    ['house-g2','bakery',1,'',16.6,-3.9,0.04,[[16.4,2.6],[7,2]]],
    ['house-g3','smithy',.95,'#c9d3e6',28.2,-1.6,-0.06,[[28.6,4],[14.2,4.6]]],
    ['bld-g-shop','shop',1,'',27.4,11.2,3.14,[[27.4,4.6],[14.2,4.6]]],
    ['house-g2','healer',.95,'#d8ecc8',40.2,10.4,3.05,[[40.2,4.8],[27.4,4.6]]]],
  e2:[['house-e1','smithy',1,'',16.82,1.66,4.61,[[10.22,0.34],[0,0]]],
    ['house-e2','inn',1,'',-3.31,-16.63,6.48,[[-1.9,-10.02],[0,0]]],
    ['house-e1','shop',0.95,'#ffc9a8',-15.95,-4.84,7.56,[[-9.94,-2.36],[0,0]]],
    ['house-e2','bakery',0.92,'#d8b49a',3.23,16.25,3.34,[[1.9,10.02],[0,0]]],
    ['house-e1','library',0.92,'#c8c0e0',-12.25,12.25,9.04,[[-9.31,6.62],[0,0]]],
    ['house-e2','healer',0.9,'#ffd8a8',15.03,-10.04,4.5,[[8.87,-11.27],[0,0]]],
    ['house-e2','home',0.85,'#c8a8a0',-16.57,-16.57,7.47,[[-10.95,-14.38],[1.9,10.02]]]],
  t1:[['house-t2','library',1,'',3.14,15.77,3.34,[[1.99,10],[0,0]]],
    ['house-t1','inn',1,'',15.58,-4.73,5.01,[[9.79,-2.88],[0,0]]],
    ['house-t1','shop',0.96,'#ffd8b0',-12.46,-10.23,7.17,[[-7.83,-6.53],[0,0]]],
    ['house-t1','bakery',0.94,'#ffb8a8',4.66,-15.35,5.99,[[3.04,-9.74],[0,0]]],
    ['house-t1','smithy',0.96,'#b8c4d8',14.23,14.23,4.73,[[8.31,14.4],[9.79,-2.88]]],
    ['house-t2','healer',0.9,'#c8f0e8',-11.54,-21.6,7.57,[[-6.27,-20.08],[0,0]]],
    ['house-t1','home',0.92,'#e8f0a8',26.23,2.58,4.61,[[20.49,2.1],[1.99,10]]]],
  l2:[['house-l1','library',1,'',6.25,15.09,3.53,[[3.9,9.42],[0,0]]],
    ['house-l1','inn',0.95,'#ffe0d0',15.81,3.15,4.52,[[10,1.99],[0,0]]],
    ['house-l2','healer',1,'',-2.98,-14.97,6.48,[[-1.99,-10],[0,0]]],
    ['house-l1','shop',0.93,'#d8e4ff',-16.04,0,7.85,[[-10.2,0],[0,0]]],
    ['house-l2','smithy',0.95,'#ffe6b8',11.68,-9.58,5.4,[[7.88,-6.47],[0,0]]],
    ['house-l1','bakery',0.92,'#ffd0a0',-11.31,11.31,9.04,[[-9.13,5.94],[0,0]]],
    ['house-l2','home',0.92,'#ffd0e0',-12.34,-18.47,7.27,[[-8.32,-15.83],[-10.2,0]]]],
  d1:[['house-d1','inn',1,'',1.66,-16.9,6.19,[[1.21,-10.13],[0,0]]],
    ['house-d2','library',1,'',-16.74,-1.65,8.16,[[-10.64,-4.33],[0,0]]],
    ['house-d1','shop',0.95,'#ffb0b8',16.21,-6.71,5.51,[[11.76,-1.91],[0,0]]],
    ['house-d1','bakery',0.93,'#b8c8ff',29.67,-5.9,4.91,[[23.38,-4.45],[22.13,3.49]]],
    ['house-d1','smithy',0.95,'#b0a0a8',-27.3,-11.31,8.66,[[-22.91,-16.17],[-19.54,-19.54]]],
    ['house-d1','healer',0.9,'#ffd8a0',2.79,-28.37,7.76,[[9.09,-27.93],[11.91,-31.8]]]],
  s2:[['house-s1','inn',1,'',-7.68,-14.37,6.77,[[-4.81,-9],[0,0]]],
    ['house-s1','smithy',0.96,'#c8d4ff',16.13,0,4.71,[[10.2,0],[0,0]]],
    ['house-s2','library',1,'',-25.78,7.82,8.15,[[-19.71,5.98],[0,0]]],
    ['house-s1','bakery',0.94,'#ffd8b8',0,16.05,3.14,[[0,10.2],[0,0]]],
    ['house-s2','healer',0.92,'#d0ffe8',19.37,-19.37,5.5,[[15.13,-15.13],[0,0]]],
    ['house-s1','shop',0.95,'#e0c8c0',-8.15,-26.88,6.58,[[-6.44,-21.24],[15.13,-15.13]]],
    ['house-s1','home',0.92,'#d0e8c8',-19.77,-19.77,7.47,[[-14.43,-17.61],[-6.44,-21.24]]]],
  a2:[['house-a1','library',1,'',7.29,-13.64,5.79,[[4.73,-9.04],[0,0]]],
    ['house-a2','healer',1,'',-16.06,-1.58,7.76,[[-10.15,-1],[0,0]]],
    ['house-a1','inn',0.95,'#ffd8c8',-2.99,15.01,9.23,[[-1.91,10.02],[0,0]]],
    ['house-a2','shop',0.95,'#ffdcc0',-6.1,-14.73,6.68,[[-3.9,-9.42],[0,0]]],
    ['house-a1','bakery',0.93,'#e0ecc0',-16.26,8.69,7.94,[[-11.24,8.31],[0,0]]],
    ['house-a2','smithy',0.95,'#b8c4e0',9.47,-22.86,4.32,[[4.16,-25.05],[0.04,-31.23]]],
    ['house-a2','home',0.9,'#ffc8d0',-9.7,23.41,9.43,[[-9.74,17.87],[-11.24,8.31]]]]};
export function placeVillages(PADS){const all=[];
  for(const P of PADS)for(const[k,role,q,tint,x,z,rot,walk]of LAYOUT[P.n.id]||[]){const H=HOUSES[k],s=H.s*q,cs=Math.cos(rot),sn=Math.sin(rot),ox=H.out[0]*s,oz=H.out[1]*s,hd=H.d*s;
    const o={n:P.n,cx:P.x,cz:P.z,k,role,tint,s,x:P.x+x,z:P.z+z,rot,hw:H.w*s,hd,ox,oz,R:Math.hypot(ox,oz)*.9};
    o.dx=o.x+H.door[0]*s*cs+hd*sn;o.dz=o.z-H.door[0]*s*sn+hd*cs;o.walk=[[o.dx,o.dz],...walk.map(p=>[P.x+p[0],P.z+p[1]])];[o.fx,o.fz]=o.walk[1];all.push(o)}
  return all}

/* ---------- a room ---------- */
const PAINT={g:['#efe2c4','#b5402f'],e:['#c9a58c','#e0672c'],t:['#d5ebe4','#2f8fa8'],l:['#f6ecd2','#d9a531'],d:['#cdbbe2','#7a4ac0'],s:['#e4e9ee','#3f7fc0'],a:['#ead9b6','#2f8a6a']};
const WOOD='#8a5f3c',DARK='#553c28',PALE='#c79d66',STONE='#8f958f',IRON='#3c3f46';
// the sides of a room, from the front round: [x, z, half width, which way is out]
function walls(H,s){const[w,d]=H.room,rw=w*s,rd=d*s,out=[];
  if(H.round){const t=Math.tan(Math.PI/8);for(let i=0;i<8;i++){const a=i*Math.PI/4;out.push([Math.sin(a)*rw,Math.cos(a)*rd,rw*t,a])}}
  else if(H.hex){const f=rw*.52,l=Math.hypot(rw-f,rd)/2,a=Math.atan2(rd,rw-f);out.push([0,rd,f,0],[0,-rd,f,Math.PI]);for(const[sx,sz]of[[1,1],[1,-1],[-1,-1],[-1,1]])out.push([sx*(rw+f)/2,sz*rd/2,l,sx*(sz>0?a:Math.PI-a)])}
  else out.push([0,rd,rw,0],[rw,0,rd,Math.PI/2],[0,-rd,rw,Math.PI],[-rw,0,rd,-Math.PI/2]);
  return out}
export function inRoom(q,x,z,pad){const H=HOUSES[q.k],c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c-H.room[2]*q.s;
  return walls(H,q.s).every(([wx,wz,,a])=>(lx-wx)*Math.sin(a)+(lz-wz)*Math.cos(a)<(pad||0))}

/* the solid parts: a thick wall on every side, with the doorway left open. wall(x,z,w,d,rot) in the house's own axes */
export function houseSolids(q,wall){const H=HOUSES[q.k],s=q.s,z0=H.room[2]*s,[dx,dw]=H.door;
  walls(H,s).forEach(([x,z,hw,a],i)=>{const out=i?Math.abs(Math.sin(a))*(H.w*s-H.room[0]*s)+Math.abs(Math.cos(a))*(H.d*s-H.room[1]*s):H.d*s-H.room[1]*s,t=Math.max(.5,out),ox=Math.sin(a)*t/2,oz=Math.cos(a)*t/2;
    if(i){wall(x+ox,z0+z+oz,hw*2+.3,t,a);return}
    const L=hw+Math.max(.3,H.w*s-hw)*.8,l=dx*s-dw*s,r=dx*s+dw*s;wall((-L+l)/2,z0+z+t/2,l+L,t,0);wall((r+L)/2,z0+z+t/2,L-r,t,0)});stairSolids(H,wall)}

/* ---------- more than one floor ----------
   How high the floor is under someone at x, z who now stands `now` metres above the ground floor. On a flight of
   stairs that is the slope of the stairs; anywhere else it is the floor they are on. */
const flight=([a,b,w])=>{const along=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?0:1,len=Math.abs(b[along]-a[along]),dir=Math.sign(b[along]-a[along]);return{a,b,w,along,len,dir,
  at:(x,z)=>((along?z:x)-a[along])*dir/len,off:(x,z)=>(along?x:z)-a[1-along]}};   // at: 0 at the foot, 1 at the top. off: how far to the side
export function floorAt(q,x,z,now){const H=HOUSES[q.k];if(!(H.floors>1))return 0;const c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
  for(let k=0;k<H.stairs.length;k++){const f=flight(H.stairs[k]),t=f.at(lx,lz);if(t>0&&t<1&&Math.abs(f.off(lx,lz))<f.w/2+.05&&now>k*STOREY-.7&&now<(k+1)*STOREY+.7)return(k+t)*STOREY}
  return Math.min(H.floors-1,Math.max(0,Math.floor((now+.7)/STOREY)))*STOREY}
// what stops people on the stairs and upstairs: wall(x,z,w,d,rot,from,to), solid only for feet between from and to
function stairSolids(H,wall){if(!(H.floors>1))return;const[X,W]=H.door;wall(X,H.room[1]+.4,W*2+.6,.8,0,1.5,99);   // no doorway upstairs
  H.stairs.forEach((v,k)=>{const f=flight(v),L=k*STOREY,mid=(f.a[f.along]+f.b[f.along])/2,side=f.a[1-f.along],inn=side-Math.sign(side)*(f.w/2+.06);
    const box=(u,o,len,wid,lo,hi)=>f.along?wall(o,u,wid,len,0,lo,hi):wall(u,o,len,wid,0,lo,hi);
    box(mid,inn,f.len,.12,L-.5,L+STOREY+1.5);                         // along its open side, and the railing above it
    box(f.b[f.along]-f.dir*.1,side,.2,f.w,L-.5,L+STOREY-1);           // nobody walks in under it
    box(f.a[f.along]+f.dir*.1,side,.2,f.w,L+1.5,L+STOREY+1.5)})}      // and nobody falls down it

/* furniture for each kind of building. w, d: half the room; put, at, lump: the kit; solid(x,z,w,d) keeps people off it.
   Everything stands along the walls, so the middle stays free to walk. c: the region's colour */
const FURN={
  hearth(K,S,x,z,rot){const{put,at}=K;at(x,z,rot);put('stone','box',STONE,[0,.45,0],[1.5,.9,.6]);put('stone','box','#7f857d',[0,1.8,-.08],[1.1,2,.45]);put('wood','box',DARK,[0,1,.05],[1.7,.12,.75]);put('glow','box','#ff8a2a',[0,.42,.29],[.8,.5,.06]);put('glow','cone','#ffd86a',[0,.4,.32],[.2,.45,.05]);S(x,z,1.5,.7,rot)},
  bed(K,S,x,z,rot,c){const{put,at}=K;at(x,z,rot);put('wood','box',WOOD,[0,.25,0],[1.05,.3,2]);put('wood','box','#f2ead8',[0,.48,0],[.98,.18,1.9]);put('wood','box',c,[0,.53,.3],[1.04,.17,1.35]);put('wood','box','#fffaf0',[0,.62,-.68],[.7,.16,.4]);put('wood','box',DARK,[0,.65,-1],[1.1,1,.1]);S(x,z,1.05,2,rot)},
  table(K,S,x,z,c){const{put,at}=K;at(x,z);put('wood','drum',PALE,[0,.78,0],[.62,.09,.62]);put('wood','peg',DARK,[0,.4,0],[.14,.76,.14]);for(const a of[.6,2.7,4.8]){put('wood','drum',WOOD,[Math.sin(a)*.95,.42,Math.cos(a)*.95],[.23,.08,.23]);put('wood','peg',DARK,[Math.sin(a)*.95,.2,Math.cos(a)*.95],[.08,.4,.08])}put('wood','drum',c,[.15,.88,.1],[.12,.14,.12]);put('wood','ball','#e8c27a',[-.2,.88,-.05],[.18,.1,.13]);S(x,z,.75,.75,0)},
  shelf(K,S,x,z,rot,w,what,c){const{put,at,rnd}=K;at(x,z,rot);put('wood','box',DARK,[0,1.05,-.17],[w,2.1,.06]);for(const q of[-1,1])put('wood','box',WOOD,[q*w/2,1.05,0],[.08,2.1,.42]);
    for(let r=0;r<4;r++){const y=.12+r*.62;put('wood','box',WOOD,[0,y,0],[w,.07,.42]);if(r===3)break;let i=-w/2+.12;while(i<w/2-.1){
      if(what==='books'){const t=rnd(.06,.12),h=rnd(.34,.48);put('wood','box',['#a83a32','#2f6a9a','#3f8a4a','#c79a3a','#6a4a9a',c][rnd(6)|0],[i+t/2,y+.04+h/2,.02],[t*.92,h,.28],[0,0,rnd()<.1?.18:0]);i+=t}
      else if(what==='bread'){put('wood','ball',['#d99a4a','#c17f35','#e8bd72'][rnd(3)|0],[i+.14,y+.13,.03],[.17,.11,.14]);i+=.36}
      else{const k=rnd(3)|0,col=['#d8584a','#4aa0d8','#6abf5a','#e0b040','#a070d8'][rnd(5)|0];if(k)put('wood','drum',col,[i+.1,y+.16,.02],[.09,.24,.09]);else put('wood','ball',col,[i+.1,y+.14,.02],.11);if(k)put('wood','peg','#e8dcc0',[i+.1,y+.32,.02],[.04,.08,.04]);i+=.3}}}
    S(x,z,w,.5,rot)},
  counter(K,S,x,z,rot,w,c){const{put,at}=K;at(x,z,rot);put('wood','box',WOOD,[0,.45,0],[w,.9,.55]);put('wood','box',PALE,[0,.94,0],[w+.16,.09,.72]);put('wood','box',c,[0,.72,.29],[w*.9,.28,.03]);S(x,z,w,.65,rot)},
  rug(K,x,z,r,c){K.at(x,z);K.put('wood','drum',c,[0,.05,0],[r,.03,r*.8]);K.put('wood','drum','#f2e6cc',[0,.055,0],[r*.78,.03,r*.6]);K.put('wood','drum',c,[0,.06,0],[r*.58,.03,r*.42])},
  plant(K,S,x,z){K.at(x,z);K.put('wood','drum','#b8623a',[0,.2,0],[.2,.4,.2]);for(let i=0;i<4;i++)K.lump('leaf','#5aa04a',[Math.sin(i*1.6)*.14,.6+i*.09,Math.cos(i*1.6)*.14],.22);S(x,z,.4,.4,0)},
  barrel(K,S,x,z){K.at(x,z);K.put('wood','drum',WOOD,[0,.45,0],[.34,.9,.34]);for(const y of[.2,.7])K.put('wood','drum',IRON,[0,y,0],[.36,.06,.36]);S(x,z,.65,.65,0)}};
const ROOM={
  inn(K,S,w,d,c){const F=FURN;F.bed(K,S,-w+.72,-d+1.12,0,c);if(w>2.5)F.bed(K,S,-w+2.02,-d+1.12,0,c);F.hearth(K,S,w-.95,-d+.4,0);if(w>2)F.table(K,S,w-1.1,.35,c);F.barrel(K,S,-w+.45,d-.6)},
  bakery(K,S,w,d,c){const F=FURN,{put,at}=K;at(-w*.42,-d+.65);put('stone','dome','#b5a48c',[0,.75,0],[.95,.95,.7]);put('stone','box','#94897a',[0,.38,0],[1.9,.76,1.2]);put('glow','box','#ff8a2a',[0,.95,.63],[.6,.36,.08]);put('stone','drum','#94897a',[0,1.95,-.2],[.2,.9,.2]);S(-w*.42,-d+.65,1.9,1.3,0);F.shelf(K,S,w-.85,-d+.32,0,1.4,'bread',c);F.counter(K,S,w-.45,.5,Math.PI/2*-1,1.3,c);
    at(w-.45,.5);for(const q of[-.4,0,.4])put('wood','ball','#d99a4a',[0,1.06,q],[.2,.12,.14]);at(-w+.5,.4);for(const[a,b]of[[0,0],[.1,.55]])put('wood','ball','#efe4cc',[a,.32,b],[.34,.36,.3]);S(-w+.5,.65,.7,1.1,0)},
  smithy(K,S,w,d,c){const F=FURN,{put,at}=K;F.hearth(K,S,-w*.4,-d+.4,0);at(.3*w,-d*.4);put('wood','drum',DARK,[0,.26,0],[.3,.52,.3]);put('stone','box',IRON,[0,.66,0],[.34,.24,.7]);put('stone','cone',IRON,[0,.7,.48],[.12,.35,.12],[Math.PI/2,0,0]);S(.3*w,-d*.4,.6,.9,0);
    at(w*.62,-d+.12);put('wood','box',DARK,[0,1.4,0],[1.3,.9,.08]);[[-.45,'#c0c6cf'],[-.15,'#d9803c'],[.15,'#c0c6cf'],[.45,'#e0b040']].forEach(([q,m])=>{put('stone','box',m,[q,1.5,.09],[.1,.6,.04]);put('wood','box',WOOD,[q,1.12,.09],[.2,.06,.06])});F.barrel(K,S,w-.45,-d+.75);F.barrel(K,S,-w+.45,.3);F.counter(K,S,w-.42,.45,-Math.PI/2,1.1,c);at(w-.42,.45);put('stone','box','#c0c6cf',[0,1.04,0],[.12,.05,.8])},
  shop(K,S,w,d,c){const F=FURN;F.shelf(K,S,-w*.48,-d+.32,0,Math.min(1.7,w*.86),'jars',c);F.shelf(K,S,w*.48,-d+.32,0,Math.min(1.7,w*.86),'jars',c);F.counter(K,S,w-.42,.35,-Math.PI/2,1.5,c);K.at(w-.42,.35);K.put('wood','drum','#e0b040',[0,1.08,.4],[.12,.18,.12]);K.put('wood','box','#4aa0d8',[0,1.08,-.35],[.3,.18,.24]);K.at(-w+.45,.55);K.put('wood','box',PALE,[0,.33,0],.64);K.put('wood','box',PALE,[-.03,.9,0],.5,[0,.4,0]);S(-w+.42,.55,.6,.6,0)},
  library(K,S,w,d,c){const F=FURN,{put,at}=K;F.shelf(K,S,-w*.48,-d+.32,0,Math.min(1.8,w*.9),'books',c);F.shelf(K,S,w*.48,-d+.32,0,Math.min(1.8,w*.9),'books',c);F.shelf(K,S,-w+.32,0,Math.PI/2,Math.min(1.6,d),'books',c);at(w-.65,.1);put('wood','box',PALE,[0,.74,0],[.8,.08,1.3]);for(const a of[-.3,.3])for(const b of[-.55,.55])put('wood','peg',DARK,[a,.36,b],[.05,.72,.05]);put('wood','box','#fff6e0',[0,.81,.1],[.42,.05,.56],[0,.2,0]);put('wood','peg','#fff6e0',[-.1,.92,-.42],[.05,.26,.05]);put('glow','ball','#ffd86a',[-.1,1.1,-.42],[.05,.09,.05]);S(w-.65,.1,.85,1.3,0)},
  healer(K,S,w,d,c){const F=FURN,{put,at}=K;F.bed(K,S,-w+.72,-d+1.12,0,'#f4f7f4');F.shelf(K,S,w*.35,-d+.32,0,Math.min(1.7,w*.95),'jars',c);at(w-.75,.3);put('stone','ball',IRON,[0,.5,0],[.5,.42,.5]);put('glow','drum','#7af0a8',[0,.83,0],[.36,.04,.36]);for(const a of[.5,2.6,4.7])put('stone','peg',IRON,[Math.sin(a)*.4,.15,Math.cos(a)*.4],[.06,.3,.06]);S(w-.75,.3,.95,.95,0);F.plant(K,S,-w+.4,d-.6)},
  home(K,S,w,d,c){const F=FURN;F.bed(K,S,w-.72,-d+1.12,0,c);F.hearth(K,S,-w+1,-d+.4,0);if(w>2)F.table(K,S,-w+1.15,.35,c);F.plant(K,S,w-.4,d-.6)}};

// makes a flat piece show its other side
function turn(geo){const ix=geo.index.array;for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t}geo.computeVertexNormals()}
// plaster with a skirting board and a beam along the top, one picture per region
const plasters={};
function plaster(A,reg,color){if(plasters[reg])return plasters[reg];const{THREE}=A,cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle=color;x.fillRect(0,0,256,256);
  let s=99;const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<260;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,.05)':'rgba(70,45,20,.035)';x.beginPath();x.ellipse(rnd()*256,rnd()*256,8+rnd()*26,3+rnd()*9,rnd()*3,0,7);x.fill()}
  for(const[y,h]of[[0,20],[234,22]]){x.fillStyle='#6f4c30';x.fillRect(0,y,256,h);x.fillStyle='#8a6242';x.fillRect(0,y,256,4)}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return plasters[reg]=new THREE.MeshLambertMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.32})}
/* everything inside one house, in a group that stands where the house does. A: tools from the page */
const archway=(p,X,w,t)=>{const r=Math.min(w,t*.45);p.moveTo(X-w,0);p.lineTo(X-w,t-r);p.absellipse(X,t-r,w,r,Math.PI,0,true);p.lineTo(X+w,0);p.lineTo(X-w,0);return p};
export function buildRoom(A,q){if(HOUSES[q.k].floors)return buildFloors(A,q);const{THREE}=A,H=HOUSES[q.k],s=q.s,g=new THREE.Group(),[pw,c]=PAINT[q.n.reg]||PAINT.g,z0=H.room[2]*s,[dx,dw,dh]=H.door,X=dx*s,W=dw*s,T=dh*s,top=Math.max(2.9,T+.35),rd=H.room[1]*s,rw=H.room[0]*s,front=H.d*s;
  const arch=(p,w,t)=>archway(p,X,w,t);
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);g.add(o);return o},P=[],N=[],U=[];
  const floorPts=[];
  walls(H,s).forEach(([x,z,hw,a],i)=>{let geo;
    if(i)geo=new THREE.PlaneGeometry(hw*2,top).translate(0,top/2,0).rotateY(Math.PI);
    else{const S=new THREE.Shape();S.moveTo(-hw,0);S.lineTo(hw,0);S.lineTo(hw,top);S.lineTo(-hw,top);S.lineTo(-hw,0);S.holes.push(arch(new THREE.Path(),W,T));geo=new THREE.ShapeGeometry(S,8);
      turn(geo)}   // seen from inside
    const f=geo.toNonIndexed().rotateY(a).translate(x,0,z0+z),fp=f.attributes.position,fu=f.attributes.uv;P.push(...fp.array);N.push(...f.attributes.normal.array);for(let k=0;k<fp.count;k++)U.push(i?fu.getX(k)*hw/2:fu.getX(k)/4,fp.getY(k)/top);
    const cs=Math.cos(a),sn=Math.sin(a);for(const u of[-hw,hw])floorPts.push([x+u*cs,z0+z-u*sn])});
  {const w=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2]].forEach(([k,v,n])=>w.setAttribute(k,new THREE.Float32BufferAttribute(v,n)));add(w,plaster(A,q.n.reg,pw))}
  floorPts.sort((a,b)=>Math.atan2(a[0],a[1]-z0)-Math.atan2(b[0],b[1]-z0));
  const F=new THREE.Shape(floorPts.map(p=>new THREE.Vector2(p[0],-p[1])));add(new THREE.ShapeGeometry(F).rotateX(-Math.PI/2),A.roomMat('#a9794c','dirt',2.4),0,.045,0);
  {const c=new THREE.ShapeGeometry(F).rotateX(-Math.PI/2);turn(c);add(c,A.roomMat('#8a6a48','dirt',2.4),0,top,0)}   // the ceiling, seen only from below
  // the way in: a stone or wooden arch through the thickness of the wall, a step, and the door standing open
  const ring=arch(new THREE.Shape(),W+.16,T+.16);ring.holes.push(arch(new THREE.Path(),W,T));
  const len=front-rd-z0+.12,door=new THREE.Group(),jamb=add(new THREE.ExtrudeGeometry(ring,{depth:len,bevelEnabled:false,curveSegments:8}),A.mat(DARK),0,0,z0+rd-.02);jamb.castShadow=true;door.add(jamb);
  add(new THREE.PlaneGeometry(W*2,len+.7).rotateX(-Math.PI/2),A.roomMat('#9a927c','paving',2.4),X,.05,z0+rd+len/2+.3);
  const O=makeKit(A,5),K=makeKit(A,777+q.x*13|0);O.at(X-W-.08,front+.1,-1.95);O.put('wood','box',WOOD,[W*.9,T*.47,0],[W*1.8,T*.9,.09]);for(const y of[.25,.7])O.put('wood','box',DARK,[W*.9,T*y,0],[W*1.8,.12,.13]);O.done(door);
  // what the building is for
  const solids=[],rs=H.round?.8:H.hex?.82:1,rz=H.round?.86:1;ROOM[q.role](K,(x,z,w,d,rot)=>solids.push([x,z+z0,w,d,rot||0]),rw*rs,rd*rz,c);FURN.rug(K,X*.4,rd*.15,Math.min(1.05,rw*.4),c);
  const inside=new THREE.Group();inside.position.z=z0;K.done(inside,true);g.add(inside);
  // the sign over the door
  const sign=signFor(A,q.role);sign.position.set(X,T+.62,front+.22);sign.rotation.x=.06;
  door.add(sign);return{g,door,solids}}
function signFor(A,role){const{THREE}=A,cv=document.createElement('canvas');cv.width=256;cv.height=72;const x=cv.getContext('2d');x.fillStyle='#4a3220';x.fillRect(0,0,256,72);x.strokeStyle='#d9b46a';x.lineWidth=6;x.strokeRect(5,5,246,62);x.fillStyle='#ffe9b8';x.font='800 40px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(NAMES[role],128,38);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.BoxGeometry(1.9,.53,.08),[0,1,2,3,4,5].map(i=>i===4?new THREE.MeshLambertMaterial({map:t}):A.mat('#4a3220')))}

/* ---------- the larger buildings: empty rooms on every floor, with stairs between them ----------
   levels[k]: what stands on floor k, and skirt, the outside of its walls, shown when the student is on a floor above it. */
let pane=null;
function paneMat(A){if(pane)return pane;const cv=document.createElement('canvas');cv.width=128;cv.height=144;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,0,144);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#fff3cf');
  x.fillStyle='#6f4c30';x.fillRect(0,0,128,144);x.fillStyle='#93693f';x.fillRect(4,4,120,132);x.fillStyle=g;x.fillRect(14,14,100,112);x.fillStyle='#7d5735';x.fillRect(60,14,8,112);x.fillRect(14,64,100,8);x.fillStyle='#a87a4c';x.fillRect(0,130,128,14);
  const t=new A.THREE.CanvasTexture(cv);t.colorSpace=A.THREE.SRGBColorSpace;return pane=new A.THREE.MeshBasicMaterial({map:t})}
// floorboards, one picture for all of them. The tint changes from floor to floor
let boards=null;const boardMats={};
function boardMat(A,tint){if(!boards){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');let s=31;const rnd=()=>(s=s*16807%2147483647)/2147483647;
    for(let i=0;i<8;i++){let u=-rnd()*150;while(u<256){const w=130+rnd()*90,v=205+rnd()*42|0;x.fillStyle=`rgb(${v},${v*.97|0},${v*.92|0})`;x.fillRect(u,i*32,w,32);x.fillStyle='rgba(70,40,15,.16)';for(let k=0;k<5;k++)x.fillRect(u,i*32+4+rnd()*25,w,1);x.fillStyle='rgba(40,20,5,.55)';x.fillRect(u,i*32,2,32);u+=w}x.fillRect(0,i*32,256,2)}
    boards=new A.THREE.CanvasTexture(cv);boards.colorSpace=A.THREE.SRGBColorSpace;boards.wrapS=boards.wrapT=A.THREE.RepeatWrapping;boards.repeat.set(.4,.4);boards.anisotropy=4}
  return boardMats[tint]||(boardMats[tint]=new A.THREE.MeshLambertMaterial({map:boards,color:tint}))}
function buildFloors(A,q){const{THREE}=A,H=HOUSES[q.k],g=new THREE.Group(),door=new THREE.Group(),[pw,c]=PAINT[q.n.reg]||PAINT.g,[X,W,T]=H.door,[rw,rd]=H.room,one=H.floors<2,top=one?Math.max(2.9,T+.35):STOREY,levels=[];
  const flights=(H.stairs||[]).map(flight),hole=f=>{const u=f.a[f.along],v=f.b[f.along],o=f.a[1-f.along],x0=f.along?o-f.w/2:Math.min(u,v),x1=f.along?o+f.w/2:Math.max(u,v),z0=f.along?Math.min(u,v):o-f.w/2,z1=f.along?Math.max(u,v):o+f.w/2;return[Math.max(-rw,x0),Math.min(rw,x1),Math.max(-rd,z0),Math.min(rd,z1)]};
  const slab=(f,e=0)=>{const S=new THREE.Shape([[-rw-e,-rd-e],[rw+e,-rd-e],[rw+e,rd+e],[-rw-e,rd+e]].map(p=>new THREE.Vector2(p[0],-p[1])));if(f){const[a,b,m,n]=hole(f);S.holes.push(new THREE.Path([[a,m],[b,m],[b,n],[a,n]].map(p=>new THREE.Vector2(p[0],-p[1]))))}return new THREE.ShapeGeometry(S).rotateX(-Math.PI/2)};
  for(let k=0;k<H.floors;k++){const L=new THREE.Group(),skirt=new THREE.Group(),P=[],N=[],U=[],SP=[];L.position.y=k*STOREY;L.add(skirt);skirt.visible=false;
    const add=(geo,m,y,to)=>{const o=new THREE.Mesh(geo,m);o.position.y=y||0;o.receiveShadow=true;(to||L).add(o);return o};
    walls(H,1).forEach(([x,z,hw,a],i)=>{const S=new THREE.Shape([[-hw,0],[hw,0],[hw,top],[-hw,top]].map(p=>new THREE.Vector2(...p)));if(!i&&!k)S.holes.push(archway(new THREE.Path(),X,W,T));
      const geo=new THREE.ShapeGeometry(S,8);turn(geo);const f=geo.toNonIndexed().rotateY(a).translate(x,0,z),fp=f.attributes.position,fu=f.attributes.uv;P.push(...fp.array);N.push(...f.attributes.normal.array);for(let n=0;n<fp.count;n++)U.push(fu.getX(n)/4,fp.getY(n)/top);
      SP.push(new THREE.PlaneGeometry(hw*2+.2,top).translate(0,top/2,.1).rotateY(a).translate(x,0,z));
      // windows, evenly along the wall, but not over the door or the stairs
      const n=Math.max(1,Math.floor(hw*2/2.6)),cs=Math.cos(a),sn=Math.sin(a);for(let j=0;j<n;j++){const u=(j+.5)*2*hw/n-hw,wx=x+u*cs,wz=z-u*sn;if(!i&&!k&&Math.abs(u-X)<W+.85)continue;if(flights.some((f,m)=>(m===k||m===k-1)&&f.at(wx,wz)>-.12&&f.at(wx,wz)<1.12&&Math.abs(f.off(wx,wz))<f.w/2+.3))continue;
        const w=add(new THREE.PlaneGeometry(1.15,1.3).rotateY(a+Math.PI),paneMat(A),1.75);w.position.x=wx-sn*.03;w.position.z=wz-cs*.03}});
    const w=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2]].forEach(([n,v,m])=>w.setAttribute(n,new THREE.Float32BufferAttribute(v,m)));add(w,plaster(A,q.n.reg,pw));
    for(const s of SP)add(s,plaster(A,q.n.reg,pw),0,skirt);
    const below=flights[k-1],up=flights[k];add(slab(below,k?.12:0),boardMat(A,['#c08a58','#a87448','#b98050'][k%3]),.045);
    {const u=slab(up);turn(u);add(u,A.roomMat('#8a6a48','dirt',2.4),top-.02)}   // the ceiling, seen only from below
    const K=makeKit(A,911+k);
    if(up){const n=15,f=up,m=1-f.along,rise=STOREY/n,run=f.len/n,o=f.a[m],inn=o-Math.sign(o)*(f.w/2-.05),place=(kind,geo,col,u,y,v,su,sy,sv,r)=>f.along?K.put(kind,geo,col,[v,y,u],[sv,sy,su],r?[-r,0,0]:0):K.put(kind,geo,col,[u,y,v],[su,sy,sv],r?[0,0,r]:0),at=i=>f.a[f.along]+f.dir*(i+.5)*run;
      for(let i=0;i<n;i++){const h=rise*(i+1);place('wood','box',DARK,at(i),h/2-.04,o,run,h-.08,f.w-.06);place('wood','box',PALE,at(i),h-.03,o,run+.05,.09,f.w)}
      for(let i=1;i<n;i+=3)place('wood','box',WOOD,at(i),rise*(i+1)+.45,inn,.08,.9,.08);
      place('wood','box',PALE,(f.a[f.along]+f.b[f.along])/2,STOREY/2+1,inn,Math.hypot(f.len,STOREY),.1,.13,f.dir*Math.atan2(STOREY,f.len))}
    if(below){const f=below,m=1-f.along,o=f.a[m],inn=o-Math.sign(o)*(f.w/2+.05),u0=f.a[f.along],u1=f.b[f.along],mid=(u0+u1)/2,p=(u,y,v,su,sy,sv,col)=>f.along?K.put('wood','box',col,[v,y,u],[sv,sy,su]):K.put('wood','box',col,[u,y,v],[su,sy,sv]);
      const n=Math.round(f.len/.55);for(let i=0;i<=n;i++)p(u0+(u1-u0)*i/n,.5,inn,.08,.95,.08,i%n?WOOD:DARK);p(mid,1,inn,f.len+.12,.1,.13,PALE);
      for(let i=1;i<3;i++)p(u0,.5,o+(i/3-.5)*f.w,.08,.95,.08,WOOD);p(u0,1,o,.13,.1,f.w+.1,PALE)}
    K.done(L,true);g.add(L);levels.push({g:L,skirt})}
  // the way in: a wooden arch through the wall, a stone threshold and the door standing open
  const ring=archway(new THREE.Shape(),X,W+.16,T+.16);ring.holes.push(archway(new THREE.Path(),X,W,T));const len=H.d-rd+.14,jamb=new THREE.Mesh(new THREE.ExtrudeGeometry(ring,{depth:len,bevelEnabled:false,curveSegments:8}),A.mat(DARK));jamb.position.z=rd-.02;jamb.castShadow=true;door.add(jamb);
  const step=new THREE.Mesh(new THREE.PlaneGeometry(W*2,len+1).rotateX(-Math.PI/2),A.roomMat('#9a927c','paving',2.4));step.position.set(X,.05,rd+len/2+.5);step.receiveShadow=true;g.add(step);
  const O=makeKit(A,5);O.at(X-W-.08,H.d+.12,-1.95);O.put('wood','box',WOOD,[W*.9,T*.47,0],[W*1.8,T*.9,.09]);for(const y of[.25,.7])O.put('wood','box',DARK,[W*.9,T*y,0],[W*1.8,.12,.13]);O.done(door);
  const sign=signFor(A,q.role),[sx,sy,sz]=H.sign;sign.position.set(sx,sy,H.d+sz);sign.rotation.x=.06;door.add(sign);return{g,door,solids:[],levels}}
