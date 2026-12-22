/* ================================================================
   HOW EACH CAMP LOOKS: outline, walls, gate, secret way in and what
   stands inside. Used by realm-camps.js, one entry per camp in KINDS.
   Places are metres from the middle of the camp, the gate toward +z.
     free   how wide the space in front of the gate must be without pieces of wall, so the doors can swing (left out if nothing is in the way)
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
    inner:[[-8.2,-3.4,-1.6,-3.4],[4,-3.4,8.2,-3.4]]},
  // Cinder Gate: an old toll gate in a bend of black basalt columns
  e0:{free:1.75,poly:[[DOOR,9.6],[7.4,8.2],[10,2.4],[8.2,-3],[9.4,-7.8],[3.6,-9.8],[-1.6,-7],[-7.6,-8.8],[-10,-2.4],[-7.2,2.4],[-8.2,7.6],[-DOOR,9.6]],gap:[8,.5],ground:'stone',wall:'basalt',thick:1.4,cage:[-6.4,-6.2],chest:[4.4,-7.4],top:5.6,fire:[2,-5.6]},
  // Ashfall Road: Marta's coal wagons, tipped over nose to tail along the road
  e1:{poly:[[DOOR,10.8],[6.4,9.4],[7.8,3.4],[6.8,-3],[8,-8.4],[3,-11.4],[-4.4,-10.8],[-8.2,-7],[-6.6,-1.6],[-8.4,4],[-6.2,9.6],[-DOOR,10.8]],gap:[7,.5],ground:'dirt',wall:'wagons',thick:1.5,cage:[-4.6,-7.6],chest:[-1.4,-8.6],tower:[4.9,.6],lamp:[0,-1.4,4.4,5.4],top:4.4},
  // Lava Steps: an island of old terraces, with a ring of lava for a wall
  e3:{poly:[[DOOR,10.6],[8.6,9.6],[11.4,3.2],[8.6,-2.4],[10.4,-8],[3.4,-11.8],[-3.4,-9],[-9.8,-9.6],[-8.6,-3],[-11.4,2.6],[-7.8,9.2],[-DOOR,10.6]],gap:[2,.5],ground:'stone',wall:'moat',thick:2,cage:[-6.4,-6.6],chest:[-2.6,-6.8],tower:[7.4,5.6],lamp:[0,-.6,6,5],top:4.2},
  // Scorchwing Roost: a nest between the ribs of something much bigger than a drake
  e7:{free:2.05,poly:[[DOOR,10.8],[8,10.2],[12.2,3.4],[11.4,-3.2],[8.6,-8.4],[3,-9],[0,-12.6],[-3,-9],[-8.6,-8.4],[-11.4,-3.2],[-12.2,3.4],[-8,10.2],[-DOOR,10.8]],gap:[9,.5],ground:'dirt',wall:'nest',thick:1.6,cage:[-7.6,-5.8],chest:[6.6,-6.6],tower:[8.4,3],lamp:[0,.6,6.4,5],top:5.2},
  // Shoreline Trail: inside the wreck of the Marigold, bow to the back, stern torn open
  t0:{poly:[[DOOR,10],[5.4,9.2],[7.2,4.2],[7.4,-2],[5.4,-7.6],[0,-12.4],[-5.4,-7.6],[-7.4,-2],[-7.2,4.2],[-5.4,9.2],[-DOOR,10]],gap:[3,.45],ground:'dirt',wall:'hull',thick:1,cage:[-.2,-9],chest:[2.9,-7.9],top:4.6,fire:[-.9,-3]},
  // Coral Shallows: a reef in three lobes round a lagoon
  t2:{poly:[[DOOR,10.6],[7.5,10],[9.6,5.5],[6.6,1.6],[10.8,-1.5],[10.6,-7.5],[5,-10.4],[0,-7],[-5,-10.4],[-10.6,-7],[-10.4,-1],[-6.4,1.9],[-9,6.5],[-6.8,10.2],[-DOOR,10.6]],gap:[4,.5],ground:'dirt',wall:'coral',thick:1.4,cage:[-8.2,-6],chest:[-5,-8],tower:[6.6,7],lamp:[0,-1,6.6,6.4],top:4.2,fire:[5,-7.4]},
  // Kelp Maze: two curtains of kelp turn the yard into an S
  t4:{poly:[[DOOR,11.2],[9.4,9.6],[11.4,3],[9.2,-6],[3.6,-11.4],[-5.4,-10.6],[-10.8,-4.4],[-10.6,4.4],[-6.6,10],[-DOOR,11.2]],gap:[6,.5],ground:'dirt',wall:'kelp',thick:1.2,cage:[5.4,-7],chest:[2.4,-9.4],tower:[-6.6,2],lamp:[0,0,6.4,7],top:4.6,fire:[4.2,.6],
    inner:[[-10.4,4.4,3.4,4.4],[-3.4,-3,9.7,-3]]},
  // Stormcaller Reef: tall sea stacks round a rock that the tide cuts off
  t7:{poly:[[DOOR,11.4],[6.8,12],[12.4,6.6],[10.6,1.6],[13,-4.4],[8.6,-9],[4.4,-12.8],[-2.6,-10.8],[-8.6,-12],[-11,-6],[-13.2,-.6],[-10.6,4.4],[-10.6,9.6],[-5,10.2],[-DOOR,11.4]],gap:[2,.5],ground:'stone',wall:'stacks',thick:1.7,cage:[-1.7,-4.4],chest:[1.8,-4.6],tower:[7.4,7.6],lamp:[0,-1,7.4,6.4],top:5.4,fire:[9.9,-1.7]},
  // Dawn Stair: the square landings of an old stair, inside a broken colonnade
  l0:{poly:[[DOOR,10.4],[6.6,10.4],[6.6,6.2],[11,6.2],[11,-4.8],[6,-4.8],[6,-8.4],[4.6,-11.4],[-3.6,-11.4],[-4.4,-8.6],[-10.8,-8.6],[-10.8,2.6],[-7,2.6],[-7,10.4],[-DOOR,10.4]],gap:[3,.32],ground:'stone',wall:'colonnade',thick:1.2,cage:[-8.4,-6.5],chest:[2.6,-9.6],top:5.4},
  // Radiant Terrace: the glass works, an L of tall coloured windows
  l1:{poly:[[DOOR,10.6],[5.2,10.6],[5.8,4.6],[12,4.4],[12,-5],[7.6,-5.4],[7,-10.4],[-4,-11.2],[-10.8,-7.8],[-10.8,-1.4],[-6.2,1],[-6.8,9.4],[-DOOR,10.6]],gap:[10,.45],ground:'stone',wall:'panes',thick:1,cage:[5,-8.8],chest:[-3.8,-9.4],top:5},
  // Choir of Glass: an organ of glass pipes, bent like a harp
  l4:{poly:[[DOOR,11.4],[6.4,10.6],[10.6,6.4],[9,1],[12.2,-3.6],[10,-9],[4.6,-11.4],[0,-8.8],[-4.6,-11.6],[-10,-9],[-12.4,-3.4],[-12,3.4],[-8,6.6],[-6.6,10.6],[-DOOR,11.4]],gap:[4,.5],ground:'stone',wall:'pipes',thick:1.2,cage:[-6.6,-8.2],chest:[6.8,-8.6],top:5.6,
    inner:[[-5.6,3.2,3.6,3.2]]},
  // Seraph's Watch: two folded wings of stone feathers and a tail
  l7:{poly:[[DOOR,10.6],[6.2,8.2],[9.4,9.6],[13.2,6],[12.6,-1],[9.6,-6.6],[4.8,-9],[3.2,-13],[-3.6,-12.4],[-4.6,-9],[-10.2,-6.2],[-12.6,-.6],[-13,6.4],[-8.6,9.6],[-6,8],[-DOOR,10.6]],gap:[10,.5],ground:'stone',wall:'wings',thick:1.3,cage:[-.2,-10.6],chest:[4.6,-6.8],top:5.8},
  // Gloomwood Edge: hollow trees that died standing, shoulder to shoulder
  d0:{poly:[[DOOR,8.6],[6.8,8],[9.6,3.2],[8.2,-1.4],[10.4,-6.4],[6,-10.6],[.6,-9.2],[-4.4,-11],[-9.6,-7.4],[-8.4,-1.8],[-10,3.6],[-5.6,8.2],[-DOOR,8.6]],gap:[9,.5],ground:'dirt',wall:'husks',thick:1.5,cage:[-3.2,-8],chest:[2.4,-7],top:4.6},
  // Whisper Bog: the ferry landing, on peat banks with reeds and sunken boats
  d2:{poly:[[DOOR,10.2],[7.6,9.6],[10.6,5],[9,.8],[11.2,-4],[8.6,-9],[2.6,-11.4],[-4.6,-10],[-9.2,-8.6],[-7.4,-3.6],[-11,.6],[-9.4,6.4],[-5,9],[-DOOR,10.2]],gap:[3,.5],ground:'dirt',wall:'peat',thick:1.5,cage:[2.2,-9],chest:[5.8,-7.8],top:4.4},
  // Moonless Path: a sorting office without a roof, its walls all shelves of letters
  d4:{poly:[[DOOR,11],[6.8,11],[6.8,7.4],[11.6,7.4],[11.6,-1],[9.4,-5.4],[9.4,-10.6],[-1.6,-11.6],[-4.8,-7.4],[-9.8,-7.4],[-11.8,-1.6],[-11.8,5.6],[-6.4,5.6],[-6.4,11],[-DOOR,11]],gap:[8,.5],ground:'stone',wall:'shelves',thick:1.1,cage:[-7.4,-5.2],chest:[.6,-9.4],top:4.8},
  // Hollow Knight's Rest: a burial ground in the shape of a shield, walled with tombstones
  d7:{free:2.05,poly:[[DOOR,11],[7.8,11.6],[12.6,8],[12.8,.6],[11.2,-5.6],[6.6,-10.4],[2.6,-10.2],[0,-13.2],[-2.6,-10.2],[-6.6,-10.4],[-11.2,-5.6],[-12.8,.6],[-12.6,8],[-7.8,11.6],[-DOOR,11]],gap:[9,.5],ground:'stone',wall:'tombs',thick:1.2,cage:[5,-8],chest:[-.2,-10.8],top:5.4},
  // Frostgate Pass: a customs fort of cut snow, shaped like a snowflake
  s0:{poly:[[DOOR,10.4],[5.6,10.4],[5.6,7],[10,9.6],[12.2,4.6],[8.8,1],[12.2,-3.4],[9.6,-9],[3.8,-7.4],[0,-11.8],[-3.8,-7.4],[-9.6,-9],[-12.2,-3.4],[-8.8,1],[-12.2,4.6],[-10,9.6],[-5.6,7],[-5.6,10.4],[-DOOR,10.4]],gap:[10,.5],ground:'stone',wall:'snowcut',thick:1.4,cage:[0,-8.4],chest:[7.8,-7],top:5},
  // Icicle Hollow: a waterfall that froze while it fell, bent round a hollow
  s1:{free:2.05,poly:[[DOOR,9.6],[7,9],[11.2,5.4],[12.2,0],[9.8,-4.6],[10.8,-9],[6,-12],[1,-10.2],[-2.4,-6.6],[-6.6,-9.6],[-11.4,-6.6],[-10.8,-1],[-12.2,4],[-7.6,8.8],[-DOOR,9.6]],gap:[9,.5],ground:'stone',wall:'icefall',thick:1.5,cage:[7.4,-8.6],chest:[-7.6,-6.6],top:5.4},
  // Snowdrift Trail: a train of sledges the storm caught, long and crooked
  s4:{poly:[[DOOR,12],[5.4,11.4],[6.6,6.8],[11,5.2],[11.6,-.6],[7.4,-3],[8.6,-8.6],[3.6,-12.4],[-3,-11.4],[-7.6,-12.2],[-10.6,-7.4],[-7.4,-3.2],[-11,1.8],[-8.6,7.2],[-5,7.8],[-5.4,12],[-DOOR,12]],gap:[11,.5],ground:'dirt',wall:'sledges',thick:1.4,cage:[4.6,-9],chest:[-7,-9.2],top:4.6},
  // Howling Ridge: the head of a wolf, its walls all standing stones that whistle
  s7:{poly:[[DOOR,11],[6.6,9],[10.4,10.8],[13.2,4.6],[11.6,-2],[13.2,-7],[7.8,-8.6],[4.4,-13.2],[0,-10.8],[-4.4,-13.2],[-7.8,-8.6],[-13.2,-7],[-11.6,-2],[-13.2,4.6],[-10.4,10.8],[-6.6,9],[-DOOR,11]],gap:[5,.5],ground:'stone',wall:'howlers',thick:1.3,cage:[-4.4,-9.8],chest:[4.4,-10],top:5.4},
  // The four camps of the Grand Archive are built from giant books and from pieces of the lands those books were about. mix: one kind of wall per side.
  // Archive Steps: a book lying open, its spine toward the gate, with Greenhollow and Tidecrest falling out of the pages
  a0:{poly:[[DOOR,9.8],[8.6,9],[10.4,4],[10.4,-6.6],[6,-9.6],[1.4,-8.6],[0,-10.6],[-1.4,-8.6],[-6,-9.6],[-10.4,-6.6],[-10.4,4],[-8.6,9],[-DOOR,9.8]],gap:[8,.5],ground:'stone',wall:'tomes',thick:1.4,cage:[-4.4,-7.4],chest:[3.2,-7.4],top:5.4,
    mix:['tomes','hedge','logs','shelves','tomes','tomes','tomes','tomes','tomes','hull','hay','tomes']},
  // Hall of Records: a cross of filing halls; basalt, coal wagons and a reef have grown into it
  a1:{poly:[[DOOR,10.8],[6.8,10.8],[6.8,6.2],[11.4,5.6],[11.6,-6],[6.8,-6.8],[5.6,-11.4],[-5.4,-11.4],[-7,-6.8],[-11.2,-5.6],[-11,5.2],[-6.8,6.2],[-6.8,10.8],[-DOOR,10.8]],gap:[9,.42],ground:'stone',wall:'tomes',thick:1.4,cage:[-3.6,-9.4],chest:[2.8,-9.7],top:5.4,fire:[9.4,-4],
    mix:['tomes','shelves','coral','tomes','wagons','shelves','tomes','shelves','basalt','tomes','coral','shelves','tomes']},
  // Index Corridors: a strip of paper folded this way and that, set with glass from Lumen Spires and dead trees from Hollowmere
  a4:{poly:[[DOOR,11.4],[6.2,11.8],[8,8],[12,6.6],[10.4,1.6],[12.8,-3.4],[9.8,-7],[9.8,-10.6],[3.4,-9.4],[0,-12.6],[-4,-9.6],[-9.4,-10.6],[-9.8,-5.4],[-12.4,-1.6],[-10.2,3.2],[-11,8],[-6,9.2],[-5.6,11.8],[-DOOR,11.4]],gap:[12,.5],ground:'stone',wall:'tomes',thick:1.4,cage:[0,-10],chest:[3.2,-7.9],top:5.4,fire:[8.4,-8],
    mix:['tomes','shelves','panes','tomes','colonnade','tomes','husks','tomes','shelves','tomes','husks','tomes','tomes','panes','tomes','colonnade','shelves','tomes']},
  // Top of the Archive: a crown, with one jewel in it from every land
  a7:{poly:[[DOOR,11.6],[8,11],[12.6,7.6],[12.4,2.4],[14,-2.4],[10.6,-6.4],[10,-11],[5.6,-10.8],[4.6,-14],[-4.6,-14],[-5.6,-10.8],[-10,-11],[-10.6,-6.4],[-14,-2.4],[-12.4,2.4],[-12.6,7.6],[-8,11],[-DOOR,11.6]],gap:[13,.5],ground:'stone',wall:'tomes',thick:1.5,cage:[-1.9,-12],chest:[2.4,-12.2],top:5.8,fire:[7.3,3.6],
    mix:['tomes','hedge','tomes','basalt','stacks','tomes','pipes','tomes','tombs','tomes','snowcut','tomes','wings','tomes','stacks','tomes','tomes']}};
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
  for(let i=0;i<K.poly.length-1;i++){const[ax,az]=K.poly[i],[bx,bz]=K.poly[i+1],len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,rot=Math.atan2(-uz,ux),part=(a,b)=>S.push({i,ax:ax+ux*a,az:az+uz*a,ux,uz,len:b-a,rot,x:ax+ux*(a+b)/2,z:az+uz*(a+b)/2});
    if(i===K.gap[0]){const m=len*K.gap[1];hole={x:ax+ux*m,z:az+uz*m,rot,ux,uz};part(0,m-HOLE);part(m+HOLE,len)}else part(0,len)}
  return{S,hole}}

/* ---------- the doorway ----------
   No two gates are alike, so the doors are made to measure from what really stands there. Every triangle of the finished camp is cut to the
   doorway: how far in the posts reach on both sides (in), how deep the hollows between them go (out), how high the threshold is (low), how
   high a door can be (top), and how far each door can swing outward before it touches something (turn). */
const JAMB=.17,DOORH=2.7;
export function doorway(g,gz){
  const cut=(P,ax,v,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v)*s,db=(b[ax]-v)*s;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}}return o},
    slab=[],front=[];
  for(const m of g.children){const at=m.isMesh&&m.geometry.attributes;if(!at||!at.color)continue;const p=at.position.array;
    for(let i=0;i<p.length;i+=9){const z0=Math.min(p[i+2],p[i+5],p[i+8]),z1=Math.max(p[i+2],p[i+5],p[i+8]);if(z1<gz-JAMB||z0>gz+2.6||Math.min(p[i+1],p[i+4],p[i+7])>DOORH||Math.min(Math.abs(p[i]),Math.abs(p[i+3]),Math.abs(p[i+6]))>5)continue;
      const T=[[p[i],p[i+1],p[i+2]],[p[i+3],p[i+4],p[i+5]],[p[i+6],p[i+7],p[i+8]]];
      if(z0<gz+JAMB){const q=cut(cut(T,2,gz-JAMB,1),2,gz+JAMB,-1);if(q.length>2)slab.push(q)}
      if(z1>gz+JAMB){const q=cut(T,2,gz+JAMB+.02,1);if(q.length>2)front.push(q)}}}
  const xs=P=>P.map(q=>q[0]),mid=P=>(Math.min(...xs(P))+Math.max(...xs(P)))/2,all=slab.map(P=>({P,m:mid(P),y0:Math.min(...P.map(q=>q[1])),y1:Math.max(...P.map(q=>q[1]))}));
  let low=.03,roof=DOORH;for(const t of all)if(Math.min(...xs(t.P))<1.1&&Math.max(...xs(t.P))>-1.1){if(t.y1<.5)low=Math.max(low,t.y1+.03);else if(t.y0>1.6)roof=Math.min(roof,t.y0-.05)}
  // a lower door may fit a wider doorway
  let best=null;for(let top=roof;top>=Math.min(roof,2.3)-.001;top-=.1){const inn=[2.3,2.3];for(const t of all){if(t.y1<low+.05||t.y0>top)continue;const c=cut(cut(t.P,1,low+.05,1),1,top,-1);if(c.length<3)continue;const m=mid(c),k=m<0?0:1;inn[k]=Math.min(inn[k],m<0?-Math.max(...xs(c)):Math.min(...xs(c)))}
    const v=inn[0]+inn[1]+top*.8;if(!best||v>best.v+.001)best={v,top,inn}}
  const {top}=best,inn=best.inn.map(v=>Math.max(1.2,v-.02)),half=(inn[0]+inn[1])/2,out=[0,1].map(k=>{let far=inn[k];
    for(let y=low;y<top;y+=.15){let n=9;for(const t of all){if(t.m<0!==(k===0)||t.y1<y||t.y0>y+.15)continue;const c=cut(cut(t.P,1,y,1),1,y+.15,-1);if(c.length>2)n=Math.min(n,Math.min(...c.map(q=>Math.abs(q[0]))))}far=Math.max(far,Math.min(n,3.4))}return far}),
    turn=[0,1].map(k=>{const s=k?1:-1,h=s*inn[k];let a=1.72;for(const P of front){const c=cut(cut(P,1,low+.05,1),1,top,-1);for(const q of c){const dx=(h-q[0])*s,dz=q[2]-gz-JAMB;if(Math.hypot(dx,dz)<half+.05&&Math.hypot(dx,dz)>.08)a=Math.min(a,Math.atan2(dz,dx)-.05)}}return a});
  return{low,top,in:inn,out,turn,half}}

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
    L.compose(P.set(...p),Q.setFromEuler(E.set(...r)),Z.set(...sz));M.multiplyMatrices(base,L);C.set(color);const k=rnd(.88,1.1);if(kit.free&&inWay(src))return;
    for(let i=0;i<src.count;i++){v.fromBufferAttribute(src,i).applyMatrix4(M);b.p.push(v.x,v.y,v.z);b.c.push(C.r*k,C.g*k,C.b*k)}}
  // while kit.free is set, a piece that would stand where the doors swing (|x| below free.x, in the gateway and in front of it) is left out
  function inWay(src){const f=kit.free,lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let i=0;i<src.count;i++){v.fromBufferAttribute(src,i).applyMatrix4(M);[v.x,v.y,v.z].forEach((q,n)=>{lo[n]=Math.min(lo[n],q);hi[n]=Math.max(hi[n],q)})}
    return lo[0]<f.x&&hi[0]>-f.x&&hi[2]>f.z-.9&&lo[2]<f.z+2.2&&hi[1]>.25&&lo[1]<2.7}
  // a leafy lump: a ball with every corner pushed about
  function lump(kind,color,p,sz){const n=bins[kind]?bins[kind].p.length:0;put(kind,'ball',color,p,sz,[rnd(6),rnd(6),0]);const b=bins[kind].p;for(let i=n;i<b.length;i+=3){const h=Math.sin(b[i]*7.1+b[i+1]*5.3)*Math.cos(b[i+2]*6.7+b[i+1]*3.1)*.13;b[i]+=h;b[i+1]+=h;b[i+2]-=h}}
  function done(g,indoors){for(const k in bins){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(bins[k].p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(bins[k].c,3));q.computeVertexNormals();const m=new THREE.Mesh(q,A.campMat(k));m.castShadow=m.receiveShadow=!indoors;g.add(m)}}
  const kit={put,at,lump,rnd,done,free:null};return kit}
export function campMats(A){const M={},make={snow:()=>new A.THREE.MeshLambertMaterial({vertexColors:true,emissive:'#2c3a4a'}),wood:()=>new A.THREE.MeshLambertMaterial({vertexColors:true,side:A.THREE.DoubleSide}),hay:()=>A.tiled('#ffffff','grass',2.2,{vertexColors:true}),leaf:()=>A.tiled('#ffffff','grass',2.6,{vertexColors:true}),stone:()=>A.tiled('#ffffff','paving',2.4,{vertexColors:true}),rock:()=>A.tiled('#ffffff','basalt',2.2,{vertexColors:true}),glass:()=>{const m=new A.THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffffff',transparent:true,opacity:.78});m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vColor*.42;')};m.userData.key='glass';return m},glow:()=>{const m=new A.THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffffff'});m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vColor*.9;')};m.userData.key='glow';return m}};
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

Object.assign(WALLS,{
  // six-sided columns shoulder to shoulder, tall in the middle of each side and broken off at the ends
  basalt(K,s){const{put,at,rnd}=K,c=['#4a4247','#5a5054','#3e383d'];at(s.ax,s.az,s.rot);
    for(let i=0;i<s.len+.3;i+=.78)for(const z of[-.42,.4]){const u=Math.min(1,i/s.len),h=(1.9+Math.sin(u*Math.PI)*1.5+rnd(-.35,.45))*(z>0?.82:1);put('rock','peg',c[rnd(3)|0],[i+(z>0?.36:0),h/2,z+rnd(-.08,.08)],[.52,h,.52],[0,rnd(1),0]);if(rnd()<.16)put('glow','box','#ff7a24',[i+.4,rnd(.3,1.3),z>0?.86:-.86],[.07,rnd(.5,1.1),.07],[0,0,rnd(-.2,.2)])}
    for(let i=.4;i<s.len;i+=1.5)put('rock','rock','#3a3438',[i+rnd(.6),.15,(rnd()<.5?-1:1)*rnd(1,1.4)],[rnd(.25,.5),rnd(.2,.4),.35],[0,rnd(3),0])},
  // coal wagons on their sides, with what fell out of them
  wagons(K,s){const{put,at,rnd}=K,O=props(K),n=Math.max(1,Math.round(s.len/3.5)),w=s.len/n;
    for(let i=0;i<n;i++){const u=(i+.5)*w,x=s.ax+s.ux*u,z=s.az+s.uz*u,t=rnd(-.12,.12);at(x,z,s.rot+t);const col=['#7a5338','#8a3d2c','#6b5a48'][(i+(s.len|0))%3];
      put('wood','box',col,[0,1.05,-.15],[w*.92,1.9,.16],[-.12,0,0]);put('wood','box',DARK,[0,.25,.45],[w*.92,.14,1.2],[.05,0,0]);put('wood','box',DARK,[0,1.95,.12],[w*.92,.14,.75],[.1,0,0]);for(const q of[-1,1])put('wood','box',col,[q*w*.45,1.05,.25],[.12,1.8,1]);
      for(const q of[-.3,.3]){O.wheel(q*w,1.15,-.5,.62,0,.1)}for(let k=0;k<9;k++)put('rock','rock','#2b2427',[rnd(-w*.42,w*.42),rnd(.1,.35),rnd(.5,1.5)],[rnd(.16,.36),rnd(.14,.3),rnd(.16,.34)],[rnd(3),rnd(3),0])}
    at(s.ax,s.az,s.rot);put('wood','peg',DARK,[0,1.2,0],[.13,2.4,.13],[0,0,.06])},
  // lava runs where a wall would stand, between two low kerbs of stone
  moat(K,s){const{put,at,rnd}=K;at(s.ax,s.az,s.rot);put('glow','box','#ff7a1c',[s.len/2,.06,0],[s.len+.9,.1,1.5]);
    for(let i=.3;i<s.len;i+=.9){put('glow','ball',rnd()<.5?'#ffc24a':'#ff5a12',[i+rnd(.4),.09,rnd(-.5,.5)],[rnd(.2,.5),.05,rnd(.12,.3)]);if(rnd()<.5)put('rock','rock','#2c2326',[i+rnd(.5),.1,rnd(-.45,.45)],[rnd(.15,.34),.09,rnd(.14,.3)],[0,rnd(3),0])}
    for(const z of[-1,1.02]){let x=-.2;while(x<s.len){const l=rnd(.7,1.4),h=rnd(.45,.72);put('rock','box',['#6a5c5c','#584c4e','#77686a'][rnd(3)|0],[x+l/2,h/2,z+rnd(-.05,.05)],[l*.95,h,.55],[0,rnd(-.06,.06),0]);x+=l}}
    if(s.len>3)put('rock','peg','#584c4e',[s.len/2,.9,1.02],[.3,1.8,.3]),put('glow','cone','#ffb03a',[s.len/2,2.1,1.02],[.24,.6,.24])},
  // burnt branches woven thick, and ribs that curve in over them
  nest(K,s){const{put,at,rnd}=K,c=['#3a2c28','#54402f','#2c2224','#6b5238'];at(s.ax,s.az,s.rot);
    for(let i=0;i<s.len*7;i++){const l=rnd(1.4,3),x=rnd(-.2,s.len+.2),y=.2+rnd()*rnd()*2.1,t=.75*(1-y/3.4);put('wood','peg',c[rnd(4)|0],[x,y,rnd(-t,t)],[.07+rnd(.07),l,.07+rnd(.07)],[rnd(-.35,.35),rnd(-.4,.4),Math.PI/2+rnd(-.45,.45)])}
    put('wood','box','#2a2022',[s.len/2,.55,0],[s.len,1.1,.9]);
    for(let i=1.2;i<s.len-.4;i+=2.9){let x=i,y=0,z=.9;for(let k=0;k<6;k++){const a=k*.24-.15,l=.95,ny=y+Math.cos(a)*l,nz=z-Math.sin(a)*l;put('wood','peg','#e6d9bd',[x,(y+ny)/2,(z+nz)/2],[.2-k*.026,l*1.12,.2-k*.026],[-a,0,0]);y=ny;z=nz}}
    for(let i=.5;i<s.len;i+=2.2)if(rnd()<.6)put('glow','ball','#ff6a1c',[i,rnd(.3,1),rnd(.6,.8)*(rnd()<.5?-1:1)],[.1,.08,.1])}});

Object.assign(WALLS,{
  // a ship's side: ribs that lean out, long planks, half of them gone
  hull(K,s){const{put,at,rnd}=K,c=['#7d5c40','#6b4d36','#8d6c4c'];at(s.ax,s.az,s.rot);
    for(let row=0;row<6;row++){let x=-.2;while(x<s.len){const l=Math.min(rnd(2,3.6),s.len+.3-x);if(l<.5)break;if(!(row>3&&rnd()<.45)&&!(row>1&&rnd()<.08))put('wood','box',c[rnd(3)|0],[x+l/2,.28+row*.52,-.12+row*.1],[l*.98,.49,.14],[.14,0,rnd(-.025,.025)]);x+=l}}
    for(let i=.3;i<s.len;i+=1.25){const h=rnd(2.7,4.1);put('wood','box',DARK,[i,h/2,-.34+h*.1],[.24,h,.3],[.16,0,rnd(-.04,.04)])}
    put('wood','box','#d7b65a',[s.len/2,2.05,.36],[s.len,.12,.1],[.14,0,0]);
    for(let i=.5;i<s.len;i+=1.1)if(rnd()<.6)put('stone','ball','#c9c3ae',[i,rnd(.15,.7),.22],[rnd(.1,.2),rnd(.1,.18),.1]);for(let i=.4;i<s.len;i+=1.6)put('stone','rock','#7d8a86',[i,.12,(rnd()<.5?-1:1)*rnd(.8,1.1)],[rnd(.3,.5),.25,.35],[0,rnd(3),0])},
  // fans, horns and brains of coral, grown together
  coral(K,s){const{put,at,lump,rnd}=K,c=['#e0705c','#d99a4a','#b56bb4','#58ac9c','#e59ab0'];at(s.ax,s.az,s.rot);put('stone','box','#8b8576',[s.len/2,.45,0],[s.len+.4,.9,1.1]);
    for(let i=0;i<s.len;i+=.92){const k=c[(rnd(5)|0)%5],t=rnd();if(t<.4)for(let n=0;n<8;n++){const a=(n-3.5)*.23+rnd(-.08,.08),l=rnd(1.5,2.6);put('wood','peg',k,[i+Math.sin(a)*l*.5,.6+Math.cos(a)*l*.5,rnd(-.25,.25)],[.12,l,.12],[rnd(-.2,.2),0,-a]);put('wood','ball',k,[i+Math.sin(a)*l,.6+Math.cos(a)*l,0],.15)}
      else if(t<.7){lump('wood',k,[i,1.1,0],[.85,rnd(.8,1.3),.75]);lump('wood',k,[i+.3,rnd(1.7,2.2),.1],[.55,.55,.5])}
      else for(let n=0;n<5;n++){const h=rnd(1.2,2.9);put('wood','drum',k,[i+rnd(-.4,.4),.4+h/2,rnd(-.4,.4)],[rnd(.13,.22),h,rnd(.13,.22)],[rnd(-.1,.1),0,rnd(-.1,.1)])}}
    for(let i=.3;i<s.len;i+=1.4)put('stone','rock','#9a937f',[i,.15,(rnd()<.5?-1:1)*rnd(.8,1.15)],[.45,.35,.4],[0,rnd(3),0])},
  // kelp as tall as a house, held up by poles and old nets
  kelp(K,s){const{put,at,rnd}=K,c=['#7d9a3e','#a3b04a','#5f8a4c','#c2c05a'],lo=s.low?.8:1;at(s.ax,s.az,s.rot);
    for(let i=0;i<s.len;i+=.34){const h=rnd(2.5,4)*lo,z=rnd(-.42,.42),k=c[rnd(4)|0],b=rnd(-.16,.16);let y=0,x=i;for(let n=0;n<4;n++){const l=h/4,a=b*(n%2?-1.6:1);put('leaf','box',k,[x+Math.sin(a)*l/2,y+l/2,z],[.4-n*.05,l*1.1,.07],[0,rnd(-.4,.4),-a]);x+=Math.sin(a)*l;y+=l*.97}if(rnd()<.4)put('leaf','ball','#a8a24a',[i,rnd(1,2.6),z+.12],[.11,.15,.11])}
    for(let i=.2;i<s.len;i+=2.7){put('wood','peg',DARK,[i,1.8*lo,0],[.13,3.6*lo,.13],[rnd(-.06,.06),0,rnd(-.06,.06)]);put('wood','ball','#d8703a',[i,3.6*lo,0],.24)}
    for(const y of[1,1.9])put('wood','box',ROPE,[s.len/2,y,.46],[s.len,.05,.05]);put('leaf','box','#5c7a3c',[s.len/2,.75,0],[s.len,1.5,.5])},
  // stacks of worn rock, white where birds sat, and chains between them
  stacks(K,s){const{put,at,rnd}=K,c=['#59656c','#4a555c','#68757a'];at(s.ax,s.az,s.rot);
    for(let i=.2;i<s.len+.3;i+=1.55){const n=3+(rnd(3)|0),w=rnd(1,1.25);let y=0;for(let k=0;k<n;k++){const h=rnd(.7,1.15);put('rock','drum',c[(k+(i|0))%3],[i+rnd(-.12,.12),y+h/2,rnd(-.12,.12)],[w-k*.13,h,w*1.02-k*.13],[rnd(-.05,.05),rnd(3),rnd(-.05,.05)]);y+=h*.96}put('stone','dome','#dfe5e2',[i,y-.02,0],[w-n*.12,.16,w-n*.12])}
    put('rock','box','#434e55',[s.len/2,.7,0],[s.len,1.4,1.1]);for(let i=.6;i<s.len;i+=.8)put('stone','ball','#e6f4f3',[i,.1,rnd()<.5?-1.15:1.15],[rnd(.25,.5),.12,rnd(.2,.35)])}});

const CREAM='#efe6cf',SAND='#d8c9a4',GOLD='#d9a83c',GEMS=['#e0604f','#4f9fe0','#f0c23e','#5fbf7a','#a873d8'];
Object.assign(WALLS,{
  // white columns on a kerb, a beam still lying on some of them
  colonnade(K,s){const{put,at,rnd}=K,n=Math.max(1,Math.round(s.len/2.1)),w=s.len/n;at(s.ax,s.az,s.rot);put('stone','box',SAND,[s.len/2,.55,0],[s.len+.5,1.1,.95]);put('wood','box',CREAM,[s.len/2,1.16,0],[s.len+.6,.14,1.15]);
    for(let i=0;i<=n;i++){const x=i*w,cut=rnd()<.3,h=cut?rnd(.7,1.5):2.7;put('wood','drum',CREAM,[x,1.2+h/2,0],[.34,h,.34]);for(let k=0;k<6;k++){const a=k/6*6.28;put('wood','peg',SAND,[x+Math.sin(a)*.31,1.2+h/2,Math.cos(a)*.31],[.07,h,.07])}put('wood','drum',cut?SAND:GOLD,[x,1.32,0],[.46,.2,.46]);
      if(cut)put('wood','drum',CREAM,[x+rnd(-.5,.5),.3,(rnd()<.5?-1:1)*rnd(.95,1.25)],[.33,rnd(.6,1.1),.33],[Math.PI/2,0,rnd(3)]);else put('wood','box',GOLD,[x,4,0],[.95,.24,.95])}
    for(let i=0;i<n;i++)if(rnd()<.62)put('wood','box',CREAM,[(i+.5)*w,4.32,0],[w*.99,.42,.8],[0,0,rnd(-.015,.015)]);for(let i=.5;i<s.len;i+=2.4)put('leaf','ball','#a8b84e',[i,1.2,.5],[rnd(.4,.8),.14,.2])},
  // tall windows of coloured glass in golden frames
  panes(K,s){const{put,at,rnd}=K,n=Math.max(1,Math.round(s.len/1.9)),w=s.len/n;at(s.ax,s.az,s.rot);put('stone','box',CREAM,[s.len/2,.35,0],[s.len+.4,.7,.85]);
    for(let i=0;i<=n;i++){put('wood','box',GOLD,[i*w,2,0],[.18,4,.3]);put('wood','pyr',GOLD,[i*w,4.25,0],[.2,.6,.24])}
    for(let i=0;i<n;i++){const x=i*w+w/2,h=rnd(2.7,3.3),q=rnd(5)|0;if(rnd()<.1){for(let k=0;k<5;k++)put('glass','pyr',GEMS[(q+k)%5],[x+rnd(-w/2,w/2),.12,rnd(.6,1.3)],[rnd(.1,.25),.06,rnd(.15,.3)],[0,rnd(3),0]);put('glass','box',GEMS[q],[x-w*.2,1.3,0],[w*.5,1.2,.1]);continue}
      for(let r=0;r<4;r++)for(let c=0;c<2;c++)put('glass','box',GEMS[(q+r*2+c*3)%5],[x+(c-.5)*w*.46,.72+h/8+r*h/4,0],[w*.43,h/4*.93,.1]);
      put('wood','box',GOLD,[x,.72+h/2,0],[.06,h,.16]);for(let r=1;r<4;r++)put('wood','box',GOLD,[x,.72+r*h/4,0],[w,.06,.16]);put('wood','bow',GOLD,[x,.72+h,0],[w*.48,.62,1.2]);put('glass','dome',GEMS[(q+1)%5],[x,.72+h,0],[w*.44,.56,.06])}},
  // organ pipes shoulder to shoulder, rising and falling like a tune
  pipes(K,s){const{put,at,rnd}=K,lo=s.low?.62:1,c=['#bfe3ee','#e3c06a','#d9eef2','#e9d9a0'];at(s.ax,s.az,s.rot);put('wood','box','#7a5a3a',[s.len/2,.4,0],[s.len+.4,.8,1.05]);put('wood','box',GOLD,[s.len/2,.84,0],[s.len+.45,.1,1.12]);
    for(let i=.25,k=0;i<s.len+.1;i+=.5,k++){const h=(2.5+Math.sin(i*1.05+s.ax)*.85+rnd(-.12,.12))*lo,m=k%3===1;put(m?'wood':'glass','drum',c[k%4],[i,.86+h/2,0],[.23,h,.23]);put('wood','drum',GOLD,[i,.86+h,0],[.26,.12,.26]);for(const z of[-.21,.21])put('wood','box','#5a4630',[i,1.35,z],[.2,.17,.05])}
    for(const z of[-.26,.26])put('wood','box',GOLD,[s.len/2,1.9*lo+.2,z],[s.len,.09,.05])},
  // stone feathers, three rows of them, each laid over the one behind
  wings(K,s){const{put,at,rnd}=K,c=[CREAM,'#f6f0e2','#e2d6ba'];at(s.ax,s.az,s.rot);put('stone','box',SAND,[s.len/2,.45,0],[s.len+.5,.9,1.15]);put('wood','box','#cbbd9a',[s.len/2,1.4,-.05],[s.len+.2,1.4,.5]);
    for(let r=0;r<3;r++)for(let i=r*.22;i<s.len+.3;i+=.72){const h=[4.3,3,1.8][r]+rnd(-.2,.2),z=[.0,.3,.55][r];for(const q of r?[-1,1]:[1]){put('wood','ball',c[(r+(i*3|0))%3],[i,h*.52,z*q],[.44,h*.52,.13],[-.05*q,0,-.13]);put('wood','box',r?SAND:GOLD,[i,h*.56,z*q+q*.12],[.05,h*.8,.05],[-.05*q,0,-.13])}if(!r)put('wood','ball',GOLD,[i+.5,h*.99,0],[.16,.34,.13],[0,0,-.13])}}});

/* ---------- things that stand in a camp ---------- */
function props(K){const{put,at,lump,rnd}=K,O={
  wheel(x,y,z,r,ry,rx){put('wood','ring',DARK,[x,y,z],[r,r,r*1.3],[rx||0,ry||0,0]);for(let i=0;i<3;i++)put('wood','box',WOOD,[x,y,z],[r*1.9,.09,.09],[rx||0,ry||0,i*Math.PI/3]);put('wood','ball',DARK,[x,y,z],.16)},
  wagon(x,z,rot,tip){at(x,z,rot,tip?.35:0);const t=tip||0;put('wood','box',WOOD,[0,1,0],[3.4,.16,1.5],[t,0,0]);for(const s of[-1,1]){put('wood','box',WOOD,[0,1.35,s*.72],[3.4,.6,.1],[t,0,0]);put('wood','box',WOOD,[s*1.68,1.3,0],[.1,.5,1.45],[t,0,0]);for(const q of[-1.1,1.1])O.wheel(q,.62,s*.92,.6,0,t)}put('wood','box',DARK,[2.7,.7,0],[2,.1,.1],[0,0,-.3])},
  sack(x,z,y){put('wood','ball',SACK,[x,(y||0)+.3,z],[.4,.34,.32],[0,rnd(3),0]);put('wood','peg',ROPE,[x,(y||0)+.62,z],[.1,.16,.1])},
  barrel(x,z){put('wood','drum',WOOD,[x,.5,z],[.42,1,.42]);for(const y of[.25,.75])put('wood','drum',IRON,[x,y,z],[.445,.07,.445])},
  crate(x,z,y){put('wood','box',PALE,[x,(y||0)+.4,z],.78,[0,rnd(1),0])},
  scarecrow(x,z,c){put('wood','peg',DARK,[x,1.1,z],[.09,2.2,.09]);put('wood','box',DARK,[x,1.55,z],[1.7,.1,.1]);put('wood','box',c,[x,1.25,z],[.7,.9,.28]);put('hay','ball',HAY,[x,2.15,z],.3);put('hay','cone',HAY,[x,2.5,z],[.55,.5,.55]);for(const s of[-.85,.85])put('hay','cone',HAY,[x+s,1.5,z],[.14,.4,.14])},
  // a tent is a model of 2.8 by 2.2 by 3 metres (models/realm/tent.glb), set down once the rest is built. c: what its canvas is dyed with
  tent(x,z,rot,c,w,h,l){for(let i=0;i<4;i++)rnd();(K.tents??=[]).push([x,z,rot,c,w/1.41,h/2.2,l/1.5])},
  reedhut(x,z,r){put('hay','drum','#b79a56',[x,.55,z],[r*.92,1.1,r*.92]);put('hay','cone','#c9ab5e',[x,1.75,z],[r*1.3,1.7,r*1.3]);put('wood','drum',ROPE,[x,1.02,z],[r*1.02,.1,r*1.02]);put('wood','box','#2b2320',[x+r*.62,.5,z+r*.62],[.75,1,.4],[0,Math.PI/4,0])},
  pumpkin(x,z,r){for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put('wood','ball','#e0812c',[x+Math.sin(a)*r*.42,r*.68,z+Math.cos(a)*r*.42],[r*.55,r*.7,r*.55])}put('wood','peg','#5d7a35',[x,r*1.42,z],[r*.13,r*.4,r*.13],[.2,0,.2])},
  bed(x,z,rot,w,d,what){at(x,z,rot);put('wood','box','#5a4030',[0,.18,0],[w,.3,d]);for(const s of[-1,1]){put('wood','box',WOOD,[0,.2,s*d/2],[w+.2,.42,.12]);put('wood','box',WOOD,[s*w/2,.2,0],[.12,.42,d])}
    for(let i=.5;i<w;i+=.85)for(let j=.45;j<d;j+=.75){const px=i-w/2,pz=j-d/2;if(rnd()<.2)continue;if(what==='cabbage'){lump('leaf','#8cc063',[px,.48,pz],[.3,.24,.3])}else if(what==='carrot'){put('leaf','cone','#5fa04a',[px,.55,pz],[.16,.5,.16])}else{put('wood','peg','#5d8a3f',[px,.6,pz],[.04,.6,.04]);put('wood','ball',what,[px,.95,pz],[.17,.13,.17])}}},
  target(x,z,rot){at(x,z,rot);for(const s of[-.5,.5])put('wood','box',DARK,[s,.7,-.1],[.1,1.6,.1],[.2,0,0]);[['#e8dcc0',.75],[RED,.55],['#e8dcc0',.34],[RED,.15]].forEach(([c,r],i)=>put('wood','drum',c,[0,1.1,.05+i*.03],[r,.1,r],[Math.PI/2,0,0]));put('wood','box',WOOD,[.2,1.25,.5],[.04,.04,.8],[.1,.1,0])}};return O}

/* ---------- each camp's gate, gap, tower and yard. solid(x,z,r) and wall(x,z,w,d,rot) keep people out of things ---------- */
const YARD={
  g1(K,O,s,z){const{put,at,rnd}=K;at();
    for(const q of[-1,1]){put('wood','peg',DARK,[q*2.35,1.7,z],[.2,3.4,.2]);O.wheel(q*3.25,1,z+.62,.95,0);for(let i=0;i<2;i++)O.sack(q*(3.1+i*.6),z+1)}
    put('wood','box',WOOD,[0,3.35,z],[5.6,.3,.3],[0,0,.03]);put('wood','box',PALE,[0,2.75,z+.05],[2.2,.7,.12],[0,0,-.05]);for(const q of[-.7,.7])put('wood','box',ROPE,[q,3.15,z],[.05,.4,.05]);
    O.wagon(7.7,3.9,-1.3);s.c(7.6,3.9,1.2);O.wagon(-7.1,-6,2.6,-.5);O.tent(-5.3,2.4,.5,'#ffffff',1.5,2,1.5);s.c(-5.3,2.4,1.5);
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
    O.tent(-6,6.3,.5,'#f0a088',1.7,2.4,1.7);s.c(-6,6.3,1.7);at();for(const q of[.6,3])O.target(7.5,q,-Math.PI/2);s.w(7.6,1.8,.8,4,0);
    // a ballista aimed at the gate
    at(5,6.4,.5);put('wood','box',DARK,[0,.5,0],[.5,.3,2.4],[-.12,0,0]);put('wood','box',WOOD,[0,.72,.1],[.26,.18,2.8],[-.12,0,0]);put('wood','bow',WOOD,[0,.95,1],[1.3,.7,1.2],[Math.PI/2-.12,0,0]);for(const q of[-1,1])O.wheel(q*.6,.5,-.3,.5,Math.PI/2);put('wood','box',PALE,[0,.9,.6],[.08,.08,2.2],[-.12,0,0]);s.c(5,6.4,1.2);
    at();for(let i=0;i<4;i++){put('wood','peg',WOOD,[-7.7,1.1,-1.8+i*.5],[.05,2.2,.05],[0,0,.18]);put('stone','cone','#b8bcc4',[-7.9,2.3,-1.8+i*.5],[.1,.35,.1])}O.barrel(3.4,-4.4);O.crate(-7.4,-.9);O.crate(7.4,-2.3);O.crate(7.5,-2.2,.8);s.c(7.4,-2.3,.6);s.c(3.4,-4.4,.45)}};
Object.assign(YARD,{
  e0(K,O,s,z){const{put,at,rnd}=K;at();
    // two square towers of cut stone, a beam and a raised toll bar
    for(const q of[-1,1]){for(let r=0;r<6;r++)put('rock','box',r%2?'#6f6266':'#5c5155',[q*2.8,.45+r*.82,z],[1.35-r*.05,.8,1.45-r*.05],[0,rnd(-.04,.04),0]);put('rock','box','#7d6f72',[q*2.8,5.15,z],[1.5,.3,1.6]);put('glow','cone','#ffb03a',[q*2.8,5.75,z],[.3,.9,.3]);put('glow','ball','#ff6a1c',[q*2.8,5.4,z],[.42,.2,.42])}
    put('wood','log',DARK,[0,4.5,z],[.2,4.6,.2],[0,0,Math.PI/2]);for(let i=0;i<5;i++)put('wood','box',i%2?'#e8dcc0':RED,[2.1-i*.02,3.2+i*.0,z+.9+i*.62],[.16,.16,.6],[-.5,0,0]);
    // the toll keeper's hut and his table of coins
    at(6,5.2,-.8);put('rock','box','#6a5c5c',[0,1,0],[2.4,2,2]);put('wood','ridge','#7a3a2a',[0,2,0],[1.6,1.1,1.3]);put('wood','box','#2b2320',[0,.8,1.02],[.8,1.5,.06]);s.c(6,5.2,1.5);
    at();O.crate(-6,4.6);O.crate(-6.8,4.2);O.crate(-6.3,4.5,.8);s.c(-6.4,4.5,.8);O.barrel(7.6,1.8);O.barrel(8,1);s.c(7.8,1.4,.7);put('wood','box',WOOD,[2.9,.9,5.7],[1.5,.12,.8]);for(const q of[-.6,.6])put('wood','peg',DARK,[2.9+q,.45,5.7],[.07,.9,.07]);for(let i=0;i<4;i++)put('wood','drum','#e8b84a',[2.5+i*.22,1,5.6+(i%2)*.16],[.1,.08+i*.03,.1]);s.w(2.9,5.7,1.6,.9,0);
    for(const[x,q,h]of[[8,-6.4,1.7],[7.3,-7,1.1],[-8.6,-.8,1.5]]){put('rock','peg','#4a4247',[x,h/2,q],[.55,h,.55]);s.c(x,q,.5)}},
  e1(K,O,s,z){const{put,at,rnd}=K;at();
    // a gate of two wagons stood on end
    for(const q of[-1,1]){put('wood','box','#7a5338',[q*2.75,1.9,z],[1.2,3.8,.25],[0,q*.12,0]);put('wood','box',DARK,[q*2.75,1.9,z+.45],[1.15,3.6,.1],[0,q*.12,0]);for(const y of[.9,2.9])O.wheel(q*2.75,y,z-.35,.58,0)}
    put('wood','log',WOOD,[0,3.9,z],[.16,6,.16],[0,0,Math.PI/2+.04]);for(let i=0;i<4;i++)put('wood','box','#d9cba6',[-1.7+i*1.1,3.35,z],[.8,.9,.05],[0,0,rnd(-.12,.12)]);
    // one wagon still standing, heaped with coal
    O.wagon(-5,4.6,1.2);at(-5,4.6,1.2);for(let i=0;i<16;i++)put('rock','rock','#2b2427',[rnd(-1.4,1.4),1.45+rnd(.35),rnd(-.5,.5)],[rnd(.2,.36),rnd(.2,.32),rnd(.2,.34)],[rnd(3),rnd(3),0]);s.c(-5,4.6,1.3);s.c(-5.2,3.6,1);
    // heaps of ash, a rail and its sleepers under the road
    at();for(const[x,q,r]of[[5.6,-6.8,1.4],[-3.4,8.2,1.1],[3.6,7.8,.9]]){put('rock','dome','#8a7f7c',[x,0,q],[r,r*.5,r]);s.c(x,q,r*.7)}
    for(let i=0;i<13;i++)put('wood','box','#4a3a30',[.2+Math.sin(i*.4)*.3,.06,9.4-i*1.45],[2.2,.1,.34],[0,rnd(-.06,.06),0]);for(const q of[-.7,.7])for(let i=0;i<12;i++)if(i!==5||q>0)put('wood','box',IRON,[.2+q+Math.sin(i*.4+.2)*.3,.15,8.7-i*1.45],[.1,.1,1.5],[0,Math.cos(i*.4+.2)*-.08,0]);
    O.sack(6,2.6);O.sack(6.4,2);O.crate(5.8,-3.2);s.c(6.1,2.3,.6);s.c(5.8,-3.2,.55);O.tent(5.4,6,-.6,'#d99a86',1.2,1.8,1.3);s.c(5.4,6,1.2)},
  e3(K,O,s,z){const{put,at,rnd}=K;at();
    // a bridge of slabs over the moat, with braziers on two pillars
    put('rock','box','#7d6f72',[0,.12,z],[4.2,.24,3.2]);for(const q of[-1,1]){put('rock','box','#5c5155',[q*2.6,1.7,z],[1,3.4,1]);put('rock','box','#7d6f72',[q*2.6,3.5,z],[1.3,.3,1.3]);put('rock','pyr','#5c5155',[q*2.6,3.95,z],[.6,.5,.6],[Math.PI,0,0]);put('glow','cone','#ffb03a',[q*2.6,4.55,z],[.36,.9,.36])}
    // terraces along the back, and the smiths' anvils left where they worked
    for(const[x,q,w,d,h]of[[6.6,-7,4.4,2.6,.5],[7.4,-7.8,2.6,1.5,1],[-8.6,1.6,1.8,3.6,.5],[4.8,8,3.4,1.4,.5]]){put('rock','box','#6a5c5c',[x,h/2,q],[w,h,d]);put('rock','box','#87787a',[x,h+.03,q],[w-.2,.06,d-.2]);s.w(x,q,w,d,0)}
    for(const[x,q,r]of[[-3.6,2,.4],[6.6,-1,-.7],[1.4,-8.6,.2]]){at(x,q,r);put('wood','drum',WOOD,[0,.35,0],[.45,.7,.45]);put('stone','box',IRON,[0,.95,0],[.45,.24,.4]);put('stone','box',IRON,[0,1.15,0],[1.1,.2,.42]);put('stone','cone',IRON,[.75,1.15,0],[.16,.5,.16],[0,0,-Math.PI/2]);put('glow','box','#ff8a2a',[-.1,1.28,0],[.5,.06,.1]);s.c(x,q,.55)}
    at();O.crate(-9,-7.4);s.c(-9,-7.4,.55);for(let i=0;i<5;i++)put('stone','box','#7a7f8a',[-9.4+i*.16,.12+i*.12,3.9+(i%2)*.1],[1.2,.11,.24],[0,.3+i*.1,0])},
  e7(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // the way in runs between two tusks
    for(const q of[-1,1]){let x=q*3.1,y=0;for(let k=0;k<8;k++){const a=-.35+k*.2,l=.8,nx=x-q*Math.sin(a)*l,ny=y+Math.cos(a)*l;put('wood','peg','#efe3c8',[(x+nx)/2,(y+ny)/2,z],[.42-k*.045,l*1.12,.42-k*.045],[0,0,q*a]);x=nx;y=ny}put('rock','rock','#4a4247',[q*3.2,.3,z+.2],[.9,.6,.8])}
    // the skull at the back, jaws open over the captain
    at(0,-10.4,0);put('wood','box','#e6d9bd',[0,2.4,-.6],[2.6,1.5,2]);put('wood','box','#ddcfae',[0,2.1,1],[1.7,1,1.6]);for(const q of[-1,1]){put('wood','ball','#2a1a16',[q*.8,2.65,.25],[.34,.4,.4]);put('glow','ball','#ff7a24',[q*.82,2.62,.42],[.13,.13,.13]);put('wood','cone','#efe3c8',[q*1.5,3.6,-1.2],[.26,1.9,.26],[-.7,0,-q*.5]);for(let i=0;i<4;i++)put('wood','cone','#fbf3e0',[q*.68,1.4,.5+i*.4],[.1,.5,.1],[Math.PI,0,0])}put('wood','box','#ddcfae',[0,.4,.9],[1.5,.4,2]);s.c(0,-11,1.6);
    // eggs in the ash, one of them cracked and warm
    at();for(const[x,q,r,b]of[[7.6,-3.8,.62,1],[8.7,-3.2,.5],[8.2,-5,.55],[-9.2,5.2,.6],[-10,4.2,.48]]){put('rock','dome','#7c6f6a',[x,0,q],[r*1.5,r*.4,r*1.5]);put('wood','ball',b?'#b5493a':'#8a6a5a',[x,r*1.05,q],[r*.8,r*1.1,r*.8],[rnd(-.2,.2),0,rnd(-.2,.2)]);if(b)for(let i=0;i<4;i++)put('glow','box','#ffb347',[x+rnd(-.2,.2),r*1.3+i*.12,q+r*.74],[.24,.05,.06],[0,0,rnd(-.8,.8)]);s.c(x,q,r)}
    for(const[x,q,h]of[[5,8.4,2.6],[-6.4,7,3.2],[9.4,6.4,2.4]]){put('wood','peg','#2c2224',[x,h/2,q],[.26,h,.26],[rnd(-.1,.1),0,rnd(-.12,.12)]);for(let k=0;k<3;k++)put('wood','peg','#3a2c28',[x+rnd(-.5,.5),h*.7+k*.3,q+rnd(-.4,.4)],[.08,1.2,.08],[rnd(-1,1),0,rnd(-1.2,1.2)]);s.c(x,q,.35)}
    for(let i=0;i<14;i++)put('wood','peg','#e6d9bd',[rnd(-7,7),.1,rnd(-6,6)],[.07,rnd(.5,1),.07],[Math.PI/2,rnd(3),0])}});
Object.assign(YARD,{
  t0(K,O,s,z){const{put,at,rnd}=K;at();
    // the stern stood here: two corner posts, a lantern each, and the board with a name nobody can read
    for(const q of[-1,1]){put('wood','box',DARK,[q*2.7,2.1,z],[.55,4.2,.6],[0,0,-q*.06]);put('wood','box','#d7b65a',[q*2.75,4.2,z],[.7,.2,.75]);put('glow','box','#ffd27a',[q*2.8,4.6,z],[.34,.5,.34]);put('wood','pyr',DARK,[q*2.8,4.98,z],[.36,.3,.36])}
    put('wood','box','#7d5c40',[0,4.1,z],[4.9,.9,.22],[0,0,.05]);put('wood','box','#ece7d6',[0,4.1,z+.13],[3.4,.45,.04],[0,0,.05]);
    // the mast lies across the yard, with what is left of the sail
    at(-3.9,5.6,.5);put('wood','log','#8a6a4c',[0,.5,0],[.24,7,.24],[Math.PI/2,0,0]);put('wood','box','#e6dfc8',[.9,.25,.4],[1.9,.06,3.2],[0,.1,.12]);put('wood','log','#8a6a4c',[0,.6,1.4],[.14,3.4,.14],[0,0,Math.PI/2]);s.w(-3.9,5.6,.7,6.4,.5);
    // the bowsprit and the carved flower under it
    at(0,-12.2,0);put('wood','log','#8a6a4c',[0,3.4,-1.6],[.2,5,.2],[-1.1,0,0]);for(let i=0;i<8;i++){const a=i/8*6.28;put('wood','ball','#e8b23c',[Math.sin(a)*.42,2.5+Math.cos(a)*.42,.5],[.22,.22,.12])}put('wood','ball','#8a4a26',[0,2.5,.55],[.26,.26,.14]);
    at();O.barrel(4.9,4.4);O.barrel(5.2,5.4);O.crate(-5.6,-4.6);O.crate(-5.4,-4.9,.8);O.sack(4.6,-4);s.c(5,4.9,.8);s.c(-5.5,-4.7,.6);for(let i=0;i<5;i++)put('stone','ball','#e8c9b0',[rnd(-4,4),.06,rnd(3,8)],[.18,.08,.16])},
  t2(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // a gate of two giant shells, standing open
    for(const q of[-1,1]){for(let i=0;i<7;i++){const a=(i-3)*.24;put('wood','ball',i%2?'#f0cdb8':'#e3a792',[q*3.1+Math.sin(a)*1.7,1.9+Math.cos(a)*1.2,z],[.36,1.5,.3],[0,0,-a])}put('wood','ball','#d99c86',[q*3,.5,z],[.8,.6,.6])}
    put('wood','bow','#e0705c',[0,3.2,z],[2.7,1.2,2]);for(let i=0;i<9;i++){const a=i/8*Math.PI;put('wood','ball',i%2?'#fff3e2':'#58ac9c',[Math.cos(a)*2.7,3.2+Math.sin(a)*1.25,z],.17)}
    // diving gear, a net on a frame, and a clam somebody uses as a table
    at(-6.6,6.6,.5);put('wood','drum','#c98f3a',[0,.7,0],[.55,1.3,.55]);put('wood','ball','#d9a04a',[0,1.6,0],.5);put('wood','ball','#2f4a52',[0,1.65,.38],[.24,.24,.16]);s.c(-6.6,6.6,.7);
    at(8.6,-3.6,-.3);for(const q of[-1,1])put('wood','peg',DARK,[q*1.1,1,0],[.07,2,.07]);put('wood','box',DARK,[0,1.95,0],[2.4,.09,.09]);for(let i=0;i<8;i++)put('wood','box',ROPE,[-1+i*.28,1.2,0],[.03,1.5,.03]);for(let i=0;i<5;i++)put('wood','box',ROPE,[0,.6+i*.3,0],[2.1,.03,.03]);s.w(8.6,-3.6,2.4,.3,-.3);
    at();put('wood','dome','#e9d3c4',[-7.6,.05,-1.9],[.9,.5,.8]);s.c(-7.6,-1.9,.8);O.crate(4.4,-8.6);s.c(4.4,-8.6,.55);for(const[x,q]of[[3.6,8.4],[-3.8,8.6],[1,-5.6]])for(let n=0;n<5;n++)put('wood','drum','#b56bb4',[x+rnd(-.3,.3),.35,q+rnd(-.3,.3)],[.12,rnd(.5,1.1),.12])},
  t4(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // a gate of whale ribs, hung with kelp
    for(const q of[-1,1]){let x=q*3,y=0;for(let k=0;k<7;k++){const a=-.15+k*.24,l=.85,nx=x-q*Math.sin(a)*l,ny=y+Math.cos(a)*l;put('wood','peg','#e9e2cc',[(x+nx)/2,(y+ny)/2,z],[.36-k*.035,l*1.12,.36-k*.035],[0,0,q*a]);x=nx;y=ny}}
    for(let i=0;i<9;i++)put('leaf','box',i%2?'#6c7f30':'#4f6b2c',[-1.8+i*.45,3.9-Math.abs(i-4)*.12,z],[.22,rnd(.7,1.4),.05]);
    // the cook's kettle, his table, bowls of soup
    at();put('stone','ball',IRON,[7.4,.75,-6],[.62,.55,.62]);put('leaf','drum','#7f9a3c',[7.4,1.05,-6],[.5,.06,.5]);for(let i=0;i<3;i++)put('wood','peg',IRON,[7.4+Math.sin(i*2.1)*.45,.3,-6+Math.cos(i*2.1)*.45],[.05,.7,.05]);s.c(7.4,-6,.7);
    put('wood','box',WOOD,[-4.8,.75,-8.6],[2.2,.12,1]);for(const q of[-.9,.9])put('wood','box',DARK,[-4.8+q,.35,-8.6],[.12,.7,.8]);for(let i=0;i<4;i++)put('stone','drum','#e6dabb',[-5.5+i*.46,.88,-8.6+(i%2)*.3],[.15,.1,.15]);s.w(-4.8,-8.6,2.3,1.1,0);
    O.reedhut(5.4,8,1.1);s.c(5.4,8,1.1);O.barrel(-8.6,6.2);s.c(-8.6,6.2,.45);O.barrel(8.2,-1);s.c(8.2,-1,.45);for(let i=0;i<7;i++)put('wood','ball','#d8703a',[-4+i*.5,.12,5.6+Math.sin(i)*.25],.15)},
  t7(K,O,s,z){const{put,at,rnd}=K;at();
    // two stacks with iron rods that draw the lightning, and a chain across
    for(const q of[-1,1]){for(let k=0;k<4;k++)put('rock','drum',k%2?'#59656c':'#4a555c',[q*3,.55+k*1.05,z],[1.02-k*.12,1.1,1.02-k*.12],[0,k,0]);put('wood','peg',IRON,[q*3,5.6,z],[.09,2.6,.09]);put('glow','ball','#bfe9ff',[q*3,6.95,z],.2);for(let i=0;i<3;i++)put('wood','ring','#b8794a',[q*3,4.8+i*.35,z],[.26,.26,.4],[Math.PI/2,0,0])}
    for(let i=0;i<13;i++){const t=i/12;put('wood','ring',IRON,[-2.3+4.6*t,4.5-Math.sin(t*Math.PI)*.55,z],[.17,.22,.2],[0,i%2?Math.PI/2:0,0])}
    // the rock the captain sits on, with a storm drum and a ring of rods
    for(let i=0;i<9;i++){const a=i/9*6.28+.3;put('rock','rock','#4a555c',[Math.sin(a)*3.5,.12,-2.4+Math.cos(a)*3.5],[.5,.22,.42],[0,rnd(3),0])}
    put('wood','drum','#8d3b34',[2.3,.55,-1.9],[.55,1.1,.55]);put('stone','drum','#efe3c8',[2.3,1.13,-1.9],[.52,.06,.52]);s.c(2.3,-1.9,.6);for(const[x,q]of[[-2.9,-1.4],[0,-5.6]]){put('wood','peg',IRON,[x,1.5,q],[.07,3,.07]);put('glow','ball','#bfe9ff',[x,3.1,q],.16);s.c(x,q,.2)}
    // half a boat, crates that washed up
    at(-7.6,6.6,.9);put('wood','ball','#8f5a3a',[0,.35,0],[1.7,.6,.75]);put('wood','box',PALE,[0,.92,0],[3,.08,.12]);s.c(-7.6,6.6,1.1);at();O.crate(5,-10.6);s.c(5,-10.6,.55);O.barrel(-8.6,-9);s.c(-8.6,-9,.45)}});
Object.assign(YARD,{
  l0(K,O,s,z){const{put,at,rnd}=K;at();
    // the arch of the rising sun
    for(const q of[-1,1]){put('stone','box',SAND,[q*2.75,.5,z],[1.25,1,1.25]);put('wood','drum',CREAM,[q*2.75,2.5,z],[.44,3.2,.44]);put('stone','box',GOLD,[q*2.75,4.2,z],[1.15,.26,1.15])}put('stone','box',CREAM,[0,4.6,z],[6.7,.55,.95]);
    put('wood','drum',GOLD,[0,5.05,z],[1.1,.3,1.1],[Math.PI/2,0,0]);for(let i=0;i<7;i++){const a=(i-3)*.42;put('wood','pyr',GOLD,[Math.sin(a)*1.6,5.05+Math.cos(a)*1.6,z],[.17,.75,.12],[0,0,-a])}
    // landings one step up, which only the walls remember, and the choir's benches in rows
    for(const[x,q,w,d]of[[0,-9.9,7.4,2.6],[8.8,.6,4,10.6],[-8.9,-3,3.4,10.8]])put('stone','box','#e2d6ba',[x,.03,q],[w,.08,d]);
    for(const[x,q,r]of[[-3.6,5.6,.1],[-3.9,2.6,-.12],[3.2,2.2,.15],[-3.1,-1.4,.05],[2.9,-1.7,-.1]]){at(x,q,r);put('stone','box',CREAM,[0,.62,0],[2.6,.16,.6]);for(const e of[-1,1])put('stone','box',SAND,[e*.95,.28,0],[.3,.56,.5]);put('wood','box','#b5402f',[.3,.73,0],[.45,.06,.35],[0,.3,0]);s.w(x,q,2.6,.65,r,1)}
    // a tall block to hide behind, and a fallen column
    at(1,4.4,.3);put('stone','box',CREAM,[0,.9,0],[1.5,1.8,1.1]);put('wood','box',GOLD,[0,1.86,0],[1.7,.14,1.3]);put('wood','ball',CREAM,[0,2.4,0],[.42,.5,.42]);s.c(1,4.4,.95);
    at(-.4,-4.6,.5);put('wood','drum',CREAM,[0,.4,0],[.4,3.4,.4],[0,0,Math.PI/2]);put('wood','drum',GOLD,[1.8,.4,0],[.5,.24,.5],[0,0,Math.PI/2]);s.w(-.4,-4.6,3.8,.9,.5,1);at();O.crate(9.8,4.9);O.crate(9.9,3.9);s.c(9.8,4.4,.8)},
  l1(K,O,s,z){const{put,at,rnd}=K;at();
    // a rose window over the gate
    for(const q of[-1,1]){put('stone','box',CREAM,[q*2.7,2,z],[.95,4,.95]);put('wood','pyr',GOLD,[q*2.7,4.5,z],[.7,1.1,.7])}put('wood','ring',GOLD,[0,4.3,z],[1.45,1.45,1.8]);for(let i=0;i<8;i++){const a=i/8*6.28;put('glass','ball',GEMS[i%5],[Math.sin(a)*.88,4.3+Math.cos(a)*.88,z],[.4,.4,.08]);put('wood','box',GOLD,[Math.sin(a+.39)*.75,4.3+Math.cos(a+.39)*.75,z],[.06,1.3,.12],[0,0,-a-.39])}put('glass','ball','#fff3c0',[0,4.3,z],[.34,.34,.12]);
    // the furnace with a mouth of white heat, sand in heaps, long pipes on a rack
    at(9.6,3,-2.2);put('stone','dome','#b98a6a',[0,0,0],[1.35,1.9,1.35]);put('stone','drum','#8d6a54',[0,2.1,0],[.3,1.4,.3]);put('glow','box','#ffb84a',[0,.65,1.24],[.75,.7,.2]);s.c(9.6,3,1.35);
    at();put('hay','cone','#f2e6bf',[-8.6,.5,-2.9],[1.1,1,1.1]);s.c(-8.6,-2.9,.9,1);put('hay','cone','#f2e6bf',[-7.6,.32,-1.7],[.7,.64,.7]);
    at(-4.2,4.6,1.2);for(const e of[-1,1])put('wood','box',DARK,[e,.75,0],[.1,1.5,.5]);for(let i=0;i<5;i++)put('wood','peg',IRON,[0,.45+i*.24,.22],[.035,2.7,.035],[0,0,Math.PI/2]);s.w(-4.2,4.6,2.3,.5,1.2);
    // tables with bottles and lenses: tall stacks of crates give the shade
    at(2.2,.8,.25);put('wood','box',WOOD,[0,.85,0],[2.8,.12,1.1]);for(const e of[-1.2,1.2])put('wood','box',DARK,[e,.42,0],[.12,.85,.9]);for(let i=0;i<7;i++)put('glass',i%2?'drum':'ball',GEMS[i%5],[-1.1+i*.36,1.13,(i%3-1)*.28],[.13,.26,.13]);s.w(2.2,.8,2.8,1.15,.25,1);
    at();for(const[x,q]of[[-1.8,-2.6],[4.6,-3.6],[-3.9,-.6]]){O.crate(x,q);O.crate(x+.75,q+.15);O.crate(x+.3,q+.05,.8);s.c(x+.35,q+.05,.85)}put('wood','ring',GOLD,[8.2,1.3,-3.9],[1,1,1.4]);put('glass','drum','#d9f2ff',[8.2,1.3,-3.9],[.92,.07,.92],[Math.PI/2,0,0]);put('wood','box',DARK,[8.2,.2,-3.9],[1.2,.4,.4]);s.w(8.2,-3.9,2,.4,0)},
  l4(K,O,s,z){const{put,at,rnd}=K;at();
    // a harp for a gate
    for(let i=0;i<9;i++){const x=(i-4)*.52;put('wood','peg','#fff0c0',[x,4.6-Math.abs(i-4)*.06,z],[.03,1.1+(4-Math.abs(i-4))*.12,.03])}for(const q of[-1,1]){put('wood','drum',GOLD,[q*2.75,2,z],[.42,4,.42]);put('wood','ball',GOLD,[q*2.75,4.2,z],[.6,.5,.6]);put('wood','ring',GOLD,[q*2.75,4.85,z],[.5,.5,1.6])}put('wood','box',GOLD,[0,4,z],[5.2,.2,.4]);put('wood','bow',GOLD,[0,5,z],[2.7,.75,2]);
    // the organist's desk with three rows of keys
    at(2,-1.2,.1);put('wood','box','#7a5a3a',[0,.6,0],[2.6,1.2,1.2]);put('wood','box','#5a4630',[0,1.6,-.45],[2.6,1.1,.25]);for(let r=0;r<3;r++){put('wood','box','#fbf7ea',[0,1.22+r*.12,.35-r*.24],[2.3,.06,.22]);for(let i=0;i<8;i++)put('wood','box','#2b2320',[-1+i*.28,1.27+r*.12,.3-r*.24],[.09,.05,.12])}s.w(2,-1.2,2.7,1.3,.1);at();put('wood','box',WOOD,[2.1,.5,.5],[1.6,.12,.5]);
    // music stands knocked about, a bell on the floor, a tall drum
    for(const[x,q]of[[-3.4,-.6],[-2.2,-3.2],[6.6,3.4],[-8.6,4.4]]){at(x,q,rnd(3));put('wood','peg',GOLD,[0,.7,0],[.05,1.4,.05]);put('wood','box','#fbf7ea',[0,1.42,.05],[.75,.5,.04],[-.5,0,0]);put('wood','cone',GOLD,[0,.08,0],[.35,.16,.35]);s.c(x,q,.3,1)}
    at();for(const[x,q]of[[-6.4,.2],[7.6,-.9]]){put('wood','drum','#b5402f',[x,.85,q],[.85,1.7,.85]);put('stone','drum','#fbf3dd',[x,1.72,q],[.82,.06,.82]);for(const y of[.15,1.55])put('wood','drum',GOLD,[x,y,q],[.89,.12,.89]);s.c(x,q,.9)}
    at(-2.6,7.4,.4);put('wood','cone',GOLD,[0,.7,0],[.95,1.4,.95],[1.2,0,0]);s.c(-2.6,7.4,.9,1)},
  l7(K,O,s,z){const{put,at,rnd}=K;at();
    // two seraphs hold a ring over the gate
    for(const q of[-1,1]){put('stone','box',SAND,[q*2.85,.6,z],[1.3,1.2,1.3]);put('wood','cone',CREAM,[q*2.85,2.5,z],[.7,2.8,.6]);put('wood','ball',CREAM,[q*2.85,4.05,z],[.34,.4,.34]);put('wood','peg',CREAM,[q*2,4.1,z],[.12,1.7,.12],[0,0,q*1]);for(let i=0;i<4;i++)put('wood','ball','#f6f0e2',[q*(3.4+i*.2),3.6-i*.42,z-.15],[.3,1.15-i*.12,.1],[0,0,q*(-.55-i*.2)])}put('wood','ring',GOLD,[0,5,z],[1.15,1.15,2]);put('glow','ball','#ffe9a0',[0,5,z],.3);
    // the round floor of the big lamp, lens stands, oil jars, the keeper's hut
    put('wood','drum','#e2d6ba',[0,.05,1],[3.2,.1,3.2]);put('wood','drum',GOLD,[0,.07,1],[2.9,.1,2.9]);put('wood','drum',CREAM,[0,.09,1],[2.7,.1,2.7]);
    for(const[x,q,r]of[[4.8,3.4,-.9],[-5,2.6,.9],[4.4,-3.2,-2.2],[-5,-4.2,2.4]]){at(x,q,r);put('stone','box',SAND,[0,.3,0],[1.5,.6,.7]);put('wood','ring',GOLD,[0,1.6,0],[1,1,1.5]);put('glass','drum','#d9f2ff',[0,1.6,0],[.93,.08,.93],[Math.PI/2,0,0]);s.w(x,q,1.9,.6,r)}
    at();for(const[x,q]of[[7.6,6.8],[8.4,6.2],[-7.4,7],[-8,6.2]]){put('wood','ball','#c98f5a',[x,.5,q],[.42,.55,.42]);put('wood','drum','#c98f5a',[x,1.05,q],[.18,.25,.18])}s.c(8,6.5,.8);s.c(-7.7,6.6,.8);
    at(8.6,3.2,-1.2);put('wood','drum',CREAM,[0,1,0],[1.2,2,1.2]);put('wood','cone','#4f7fb0',[0,2.7,0],[1.55,1.5,1.55]);put('wood','box','#2b2320',[0,.75,1.12],[.75,1.4,.2]);s.c(8.6,3.2,1.3)}});
const HUSK=['#5b5264','#4b4355','#6a6072'],PEAT=['#4a4038','#3c342e','#584a3e'],REED=['#7d8a52','#98a066','#5f7048'],TOMB=['#7f7c90','#6c697e','#928fa2'],PAPER='#f0e8d2',INKY='#2c2838';
Object.assign(WALLS,{
  // dead trunks, split open, with bare arms that reach over the wall
  husks(K,s){const{put,at,lump,rnd}=K;at(s.ax,s.az,s.rot);
    for(let i=.1,n=0;i<s.len+.2;i+=1.12,n++){const h=rnd(2.3,4.1),r=rnd(.58,.76),c=HUSK[rnd(3)|0],t=rnd(-.08,.08);put('wood','peg',c,[i,h/2,rnd(-.12,.12)],[r,h,r],[t,rnd(3),t]);put('wood','cone',c,[i,.3,0],[r*1.6,.9,r*1.5],[0,rnd(3),0]);put('wood','ball',INKY,[i+rnd(-.15,.15),h*rnd(.35,.6),(n%2?-1:1)*r*.86],[.2,.36,.16]);
      for(let k=0;k<3;k++){const a=rnd(-1.1,1.1),l=rnd(.8,1.7);put('wood','peg',c,[i+Math.sin(a)*l*.45,h+Math.cos(a)*l*.4,rnd(-.4,.4)],[.09,l,.09],[rnd(-.6,.6),0,-a])}}
    for(let i=.5;i<s.len;i+=1.6)if(rnd()<.7)for(let k=0;k<3;k++)put('glow','dome','#8fe0c8',[i+k*.2,rnd(.3,1.5),(rnd()<.5?-1:1)*rnd(.66,.8)],[rnd(.1,.2),.07,rnd(.1,.18)]);
    for(let i=.3;i<s.len;i+=1.1)lump('leaf','#4d5a4a',[i,.12,(rnd()<.5?-1:1)*rnd(.8,1.2)],[rnd(.4,.7),.22,.45])},
  // a bank of cut peat, reeds as high as a house, and the ribs of old boats
  peat(K,s){const{put,at,lump,rnd}=K;at(s.ax,s.az,s.rot);
    for(let row=0;row<3;row++){let x=-.2;while(x<s.len){const l=rnd(.9,1.6);put('stone','box',PEAT[rnd(3)|0],[x+l/2,.25+row*.5,rnd(-.06,.06)],[l*.96,.5,1.5-row*.28],[0,rnd(-.04,.04),0]);x+=l}}
    for(let i=0;i<s.len;i+=.27){const h=rnd(1.5,2.8),z=rnd(-.5,.5),a=rnd(-.16,.16);put('leaf','box',REED[rnd(3)|0],[i,1.4+h/2,z],[.11,h,.05],[rnd(-.12,.12),rnd(3),a]);if(rnd()<.3)put('wood','log','#5a3a2a',[i+a*-h*.5,1.4+h,z],[.09,.55,.09],[0,0,a])}
    for(let i=1.4;i<s.len-1;i+=rnd(3,4.6))for(const q of[-1,1])put('wood','bow','#5d4a3a',[i,.5,q*.75],[.7,1.7,1.5],[0,Math.PI/2,q*.12]);
    for(let i=.4;i<s.len;i+=1.3)lump('leaf','#5e6a48',[i,.12,(rnd()<.5?-1:1)*rnd(.95,1.25)],[.55,.2,.4])},
  // pigeonholes up to the top, letters in most of them, and more on the ground
  shelves(K,s){const{put,at,rnd}=K,n=Math.max(1,Math.round(s.len/2.2)),w=s.len/n,W=['#5c4a56','#4c3d4a','#6b5560'];at(s.ax,s.az,s.rot);put('stone','box','#6c697e',[s.len/2,.2,0],[s.len+.3,.4,1.05]);
    for(let i=0;i<n;i++){const x=(i+.5)*w,h=rnd(2.7,3.7),c=W[i%3],R=4,C=4;put('wood','box',INKY,[x,.4+h/2,0],[w*.94,h,.22]);for(const e of[-1,1])put('wood','box',c,[x+e*w*.47,.4+h/2,0],[.12,h+.1,.82]);for(let k=0;k<=R;k++)put('wood','box',c,[x,.4+k*h/R,0],[w*.96,.09,.84]);
      for(let k=1;k<C;k++)put('wood','box',c,[x-w*.47+k*w*.94/C,.4+h/2,0],[.05,h,.76]);for(const z of[-1,1])for(let a=0;a<R;a++)for(let b=0;b<C;b++)if(rnd()<.62){const m=1+(rnd(3)|0);for(let q=0;q<m;q++)put('wood','box',rnd()<.15?'#c9a0a0':PAPER,[x-w*.47+(b+.5)*w*.94/C+(q-1)*.07,.4+a*h/R+.24,z*.26],[.045,rnd(.28,.4),.28],[0,0,rnd(-.2,.2)])}
      put('wood','pyr',c,[x,h+.55,0],[w*.4,.34,.5])}
    for(let i=0;i<s.len*2;i++)put('wood','box',PAPER,[rnd(s.len),.05,(rnd()<.5?-1:1)*rnd(.7,1.5)],[.3,.02,.2],[0,rnd(3),0])},
  // tombstones, broad and narrow, with iron spikes and the shields of forgotten knights
  tombs(K,s){const{put,at,rnd}=K;at(s.ax,s.az,s.rot);put('stone','box','#56536a',[s.len/2,.3,0],[s.len+.4,.6,1.15]);
    for(let i=.1,n=0;i<s.len;n++){const w=rnd(.95,1.5),h=rnd(1.7,3),c=TOMB[rnd(3)|0],x=i+w/2,t=rnd(-.06,.06);put('stone','box',c,[x,.6+h/2,0],[w*.94,h,.55],[rnd(-.05,.05),0,t]);if(n%3)put('stone','drum',c,[x,.6+h,0],[w*.47,.55,w*.47],[Math.PI/2,0,0]);else put('stone','pyr',c,[x,.6+h+.25,0],[w*.62,.5,.4]);
      for(const z of[-1,1]){if(n%4===1){put('wood','ball','#8a5a62',[x,.6+h*.62,z*.32],[.36,.46,.07]);for(const q of[-1,1])put('wood','box','#d8d2c2',[x+q*.13,.6+h*.62,z*.39],[.36,.08,.03],[0,0,q*.8])}else for(let k=0;k<3;k++)put('stone','box',INKY,[x,.6+h*(.4+k*.15),z*.285],[w*(.6-k*.1),.05,.02])}
      put('wood','peg','#3a3744',[i,1.6,0],[.07,3.2,.07]);put('wood','cone','#3a3744',[i,3.4,0],[.13,.5,.13]);i+=w+.06}}});
Object.assign(YARD,{
  d0(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // two trees lean together over the gate, with a lamp that has gone out
    for(const q of[-1,1]){put('wood','peg',HUSK[0],[q*2.8,2,z],[.62,4,.62],[0,0,q*.1]);put('wood','cone',HUSK[0],[q*2.9,.3,z],[1.1,1,1]);put('wood','peg',HUSK[1],[q*1.5,4.2,z],[.3,3.2,.3],[0,0,q*1.15]);put('wood','peg',HUSK[1],[q*3.2,4.8,z],[.16,2,.16],[.2,0,-q*.5])}put('wood','peg','#3a3744',[0,4,z],[.04,1,.04]);put('wood','drum','#3a3744',[0,3.4,z],[.26,.5,.26]);
    // stumps with an axe, a fallen trunk to step round, a cart of lamp oil
    for(const[x,q,r]of[[-3.6,3.6,.7],[3.9,.6,.55],[-3.8,-6,.6]]){at(x,q,rnd(3));put('wood','drum',HUSK[2],[0,.35,0],[r,.7,r]);put('wood','drum','#a08f98',[0,.71,0],[r*.85,.04,r*.85]);s.c(x,q,r)}at(-3.6,3.6,.4);put('wood','peg',WOOD,[.1,1.1,0],[.05,1,.05],[0,0,-.5]);put('wood','box',IRON,[-.15,.82,0],[.32,.3,.08],[0,0,-.5]);
    at(-.4,-3.4,.35);put('wood','log',HUSK[0],[0,.5,0],[.5,4.6,.5],[0,0,Math.PI/2]);put('wood','drum',INKY,[-2.32,.5,0],[.34,.06,.34],[0,0,Math.PI/2]);for(const q of[-1.2,.4,1.5])put('wood','peg',HUSK[1],[q,1.1,.2],[.08,1.1,.08],[.5,0,.3]);s.w(-.4,-3.4,4.7,1,.35);
    at(7.2,3.6,-.9);put('wood','box',WOOD,[0,.75,0],[1.9,.7,1.2]);O.wheel(.55,.45,.72,.45,0);O.wheel(.55,.45,-.72,.45,0);for(let i=0;i<4;i++)put('wood','drum','#8a6a78',[-.6+i*.4,1.35,(i%2-.5)*.5],[.18,.5,.18]);s.w(7.2,3.6,2,1.4,-.9);
    at();for(let i=0;i<12;i++)put('glow','dome','#8fe0c8',[rnd(-7,7),.05,rnd(-7,6)],[.12,.12,.12])},
  d2(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // the ferry sign over the gate, on four crooked posts
    for(const q of[-1,1]){put('wood','log',DARK,[q*2.7,2.2,z],[.2,4.4,.2],[0,0,q*.06]);put('wood','log',DARK,[q*3.3,1.7,z+.4],[.15,3.4,.15],[.1,0,-q*.1])}put('wood','box','#6a5a4a',[0,4,z],[5.8,.22,.3]);put('wood','box','#8a7a5e',[0,3.55,z],[2.6,.7,.12]);for(let i=0;i<3;i++)put('wood','bow',INKY,[-.7+i*.7,3.4,z+.08],[.28,.14,.5]);
    // boards laid over the soft ground, a boat pulled up, nets on a rack
    for(const[x,q,w,r]of[[1.4,6.6,3.2,.2],[1.4,2.6,3.4,-.3],[-1.4,-1,3.4,.5],[4,-6.8,3,1.2]]){at(x,q,r);for(let i=0;i<5;i++)put('wood','box',i%2?'#6a5a4a':'#7a6a56',[0,.05,(i-2)*.44],[w+rnd(-.3,.3),.07,.38],[0,rnd(-.04,.04),0])}
    at(-6.6,-.9,.7);put('wood','ball','#5d4a3a',[0,.45,0],[.8,.5,2.1]);put('wood','ball',INKY,[0,.68,0],[.6,.32,1.75]);for(const q of[-.8,.2,1])put('wood','box','#8a7a5e',[0,.8,q],[1.2,.07,.22]);s.w(-6.6,-.9,1.7,4,.7);
    at(4,2,-.4);for(const e of[-1.1,1.1])put('wood','log',DARK,[e,1,0],[.08,2,.08]);put('wood','log',DARK,[0,1.95,0],[.06,2.6,.06],[0,0,Math.PI/2]);for(let i=0;i<9;i++)put('wood','box','#a89a78',[-1+i*.25,1.25,.02],[.03,1.35,.03],[0,0,rnd(-.1,.1)]);for(let i=0;i<4;i++)put('wood','box','#a89a78',[0,.75+i*.32,.02],[2.1,.03,.03]);s.w(4,2,2.5,.4,-.4);
    at();for(const[x,q,r]of[[-3.2,1.6,.75],[2.4,-1.9,.6],[-7.2,5,.7]]){lump('leaf','#5e6a48',[x,.3,q],[r,.55,r]);for(let i=0;i<9;i++)put('leaf','box',REED[i%3],[x+rnd(-r*.6,r*.6),.9,q+rnd(-r*.6,r*.6)],[.09,rnd(1,1.7),.05],[rnd(-.2,.2),rnd(3),rnd(-.2,.2)]);s.c(x,q,r*.85)}},
  d4(K,O,s,z){const{put,at,rnd}=K;at();
    // the arch of the post office: an envelope of iron, sealed in red
    for(const q of[-1,1]){put('stone','box',TOMB[1],[q*2.75,1.9,z],[1,3.8,1]);put('stone','box',TOMB[2],[q*2.75,3.95,z],[1.2,.3,1.2])}put('wood','box',PAPER,[0,4.7,z],[3.6,1.9,.22]);put('wood','box',INKY,[-.88,5.05,z+.13],[2.05,.07,.04],[0,0,-.62]);put('wood','box',INKY,[.88,5.05,z+.13],[2.05,.07,.04],[0,0,.62]);put('wood','drum',RED,[0,4.5,z+.16],[.32,.1,.32],[Math.PI/2,0,0]);put('stone','box',TOMB[0],[0,3.95,z],[5.4,.24,.7]);
    // sorting tables, sacks, a stamp as big as a barrel and a red letter box
    for(const[x,q,r]of[[-2.6,3.2,.15],[3.2,1.6,-.2]]){at(x,q,r);put('wood','box','#6b5560',[0,.95,0],[2.8,.12,1.2]);for(const e of[-1.2,1.2])put('wood','box','#4c3d4a',[e,.46,0],[.12,.92,1]);for(let i=0;i<9;i++)put('wood','box',PAPER,[rnd(-1.2,1.2),1.03+i*.012,rnd(-.45,.45)],[.32,.02,.21],[0,rnd(3),0]);s.w(x,q,2.9,1.3,r)}
    at();for(const[x,q]of[[9.8,5.6],[8.9,6.2],[-10.2,4.2],[-1,-6.4],[-.2,-6.9],[8,-8.8]]){put('wood','ball',SACK,[x,.5,q],[.55,.62,.52]);put('wood','ball',SACK,[x,1.12,q],[.2,.2,.2]);put('wood','box',PAPER,[x+.1,1.2,q],[.3,.2,.02],[.3,.4,.2])}s.c(9.4,5.9,1);s.c(-10.2,4.2,.6);s.c(-.6,-6.7,.9);s.c(8,-8.8,.6);
    at(.4,-3,.2);put('wood','drum','#6b5560',[0,.5,0],[.62,1,.62]);put('wood','drum',RED,[0,.06,0],[.72,.12,.72]);put('wood','drum',WOOD,[0,1.35,0],[.16,.8,.16]);put('wood','ball',WOOD,[0,1.85,0],[.34,.3,.34]);s.c(.4,-3,.7);
    at(-4.8,8.6,1.2);put('wood','drum',RED,[0,.95,0],[.48,1.9,.48]);put('wood','dome',RED,[0,1.9,0],[.54,.3,.54]);put('wood','box',INKY,[0,1.45,.45],[.5,.09,.1]);s.c(-4.8,8.6,.55)},
  d7(K,O,s,z){const{put,at,rnd}=K;at();
    // two stone knights lean on their swords beside the gate; there is nothing in the helmets
    for(const q of[-1,1]){put('stone','box',TOMB[1],[q*2.85,.5,z],[1.3,1,1.3]);put('stone','cone',TOMB[0],[q*2.85,2.1,z],[.72,2.5,.62]);put('stone','box',TOMB[2],[q*2.85,3,z],[1.35,.5,.7]);put('stone','drum',TOMB[0],[q*2.85,3.65,z],[.36,.75,.36]);put('wood','box',INKY,[q*2.85,3.7,z+.32],[.42,.12,.12]);put('stone','cone',TOMB[2],[q*2.85,4.2,z],[.3,.5,.3]);put('wood','box','#b9b6c6',[q*2.85,1.9,z+.62],[.16,2.2,.06]);put('wood','box','#8a5a62',[q*2.85,2.95,z+.62],[.75,.12,.12])}
    put('wood','bow','#3a3744',[0,4.2,z],[2.7,1.1,1.6]);for(let i=0;i<5;i++)put('wood','cone','#3a3744',[(i-2)*1.02,5.25-Math.abs(i-2)*.28,z],[.1,.55,.1]);
    // graves in rows, an open one with a ladder, a broken monument to a king without a name
    for(const[x,q,r]of[[-3,2,.08],[2.6,1.6,-.1],[-3.4,-1.6,.05],[3.8,-3.4,-.12],[-9.6,6.4,.4],[9.8,6,-.4],[-4.2,-8,.15]]){at(x,q,r);put('stone','box','#56536a',[0,.12,.7],[1.2,.24,2]);put('stone','box',TOMB[(x*7|0)&1],[0,.85,-.4],[1.15,1.5,.32],[rnd(-.08,.08),0,rnd(-.06,.06)]);put('stone','drum',TOMB[(x*7|0)&1],[0,1.6,-.4],[.57,.32,.57],[Math.PI/2,0,0]);s.w(x,q,1.3,.7,r)}
    at(0,-2.6,0);put('stone','box',TOMB[1],[0,.3,0],[2.6,.6,2.2]);put('stone','box',TOMB[2],[0,.95,0],[1.7,.8,1.4]);put('stone','box','#56536a',[0,1.9,0],[.95,1.4,.85],[0,.2,.06]);put('stone','box',TOMB[0],[1.5,.4,1.3],[.8,.6,.7],[.4,.6,.2]);put('wood','box',PAPER,[0,.95,.72],[1,.4,.04]);s.w(0,-2.6,2.7,2.3,0);
    at(-10,1.6,.2);put('wood','box',INKY,[0,.06,0],[1.5,.08,2.4]);put('hay','cone','#4a4038',[1.5,.3,0],[.8,.6,1.2]);s.c(-9.9,1.6,1.1);
    at();for(const[x,q]of[[11,3.4],[-11,-2.8],[7.4,-8.2]]){put('wood','peg','#3a3744',[x,1,q],[.09,2,.09]);put('wood','box','#8a5a62',[x+.35,1.6,q],[.7,.8,.04],[0,0,.05])}}});
/* ---------- Frostfall ---------- */
const SNOW='#f4f8fc',ICE=['#a9d6ec','#c3e6f5','#8cc3e0'],CUT=['#dce9f2','#cbdeeb','#e8f1f7'],GREY=['#7f8c99','#6d7a88','#93a0ac'],PINE=['#7a5a44','#6a4c3a','#8a6a50'];
Object.assign(WALLS,{
  // blocks sawn out of hard snow, clear ice between some of them, a roll of fresh snow on top
  snowcut(K,s){const{put,at,lump,rnd}=K;at(s.ax,s.az,s.rot);
    for(let row=0;row<4;row++){let x=-.3-(row%2)*.4;while(x<s.len+.2){const l=Math.min(rnd(.9,1.6),s.len+.45-x);if(l<.3)break;const clear=row===2&&rnd()<.3;put(clear?'glass':'snow','box',clear?ICE[rnd(3)|0]:CUT[rnd(3)|0],[x+l/2,.36+row*.7,rnd(-.05,.05)],[l*.96,.68,1.3-row*.1],[0,rnd(-.03,.03),rnd(-.015,.015)]);x+=l}}
    for(let i=0;i<s.len+.2;i+=.95)lump('snow',SNOW,[i,2.95,0],[rnd(.65,.95),rnd(.24,.4),.72]);for(let i=.2;i<s.len;i+=1.2)lump('snow',SNOW,[i,.1,(rnd()<.5?-1:1)*rnd(.8,1.2)],[rnd(.6,1),.28,.55]);
    for(let i=.6;i<s.len;i+=.7)if(rnd()<.6)put('glass','cone',ICE[1],[i,2.45,(rnd()<.5?-1:1)*.62],[.07,rnd(.3,.8),.07],[Math.PI,0,0])},
  // columns of ice, thick and thin, as they ran down the rock and stopped
  icefall(K,s){const{put,at,lump,rnd}=K;at(s.ax,s.az,s.rot);put('stone','box','#6f8494',[s.len/2,.5,0],[s.len+.4,1,1.1]);
    for(let i=0;i<s.len+.2;i+=.48){const h=rnd(2.4,4.4),r=rnd(.26,.5),z=rnd(-.35,.35);put('glass','peg',ICE[rnd(3)|0],[i,h/2,z],[r,h,r],[rnd(-.05,.05),rnd(3),rnd(-.05,.05)]);put('glass','cone',ICE[1],[i,h+.25,z],[r*.8,.6,r*.8],[0,rnd(3),0]);if(rnd()<.55)put('snow','cone',SNOW,[i,.4,z+(rnd()<.5?-1:1)*rnd(.4,.7)],[r*1.5,.9,r*1.4],[0,rnd(3),0])}
    for(let i=.3;i<s.len;i+=1.05)lump('snow',SNOW,[i,.12,(rnd()<.5?-1:1)*rnd(.85,1.2)],[rnd(.5,.9),.26,.5])},
  // sledges on their sides, crates between them, a snow fence behind, and a drift against it all
  sledges(K,s){const{put,at,lump,rnd}=K,n=Math.max(1,Math.round(s.len/3.1)),w=s.len/n;at(s.ax,s.az,s.rot);
    for(let i=.1;i<s.len;i+=.34)put('wood','box',PINE[rnd(3)|0],[i,1.35,-.3],[.2,rnd(2.3,3),.07],[0,0,rnd(-.06,.06)]);for(const y of[.8,1.9])put('wood','box',PINE[1],[s.len/2,y,-.24],[s.len+.3,.14,.08]);
    for(let i=0;i<n;i++){const x=(i+.5)*w,t=rnd(-.08,.08);for(const q of[.35,1.75]){put('wood','log',PINE[2],[x,q,.42],[.07,w*.86,.07],[0,0,Math.PI/2+t]);put('wood','bow',PINE[2],[x+w*.43,q+.02,.42],[.24,.3,.7],[0,0,-Math.PI/2])}for(let k=0;k<5;k++)put('wood','box',PINE[k%3],[x-w*.34+k*w*.17,1.05,.3],[w*.13,1.6,.09],[0,0,t]);
      put('wood','box',['#a86a4a','#5f7f94','#b59a5a'][i%3],[x-w*.32,.42,.1],[.8,.8,.8],[0,rnd(-.3,.3),0]);put('wood','box',PINE[2],[x-w*.32,.84,.1],[.84,.08,.84]);if(i%2)put('wood','box','#b8483a',[x+.2,1.3,.52],[.7,.5,.04],[0,0,t])}
    for(let i=0;i<s.len+.2;i+=.9)lump('snow',SNOW,[i,rnd(.15,.4),-.75],[rnd(.7,1.1),rnd(.45,.9),.8]);for(let i=.4;i<s.len;i+=1.5)lump('snow',SNOW,[i,.08,rnd(.9,1.2)],[rnd(.5,.9),.22,.5])},
  // tall stones with holes bored through them; the wind plays them
  howlers(K,s){const{put,at,lump,rnd}=K,n=Math.max(1,Math.round(s.len/1.25)),w=s.len/n;at(s.ax,s.az,s.rot);put('stone','box','#5f6b78',[s.len/2,.4,0],[s.len+.4,.8,1]);
    for(let i=0;i<n;i++){const x=(i+.5)*w,h=rnd(2.6,4.2),t=rnd(-.05,.05),c=GREY[rnd(3)|0];put('rock','box',c,[x,h/2,0],[w*.95,h,.8],[rnd(-.04,.04),rnd(-.06,.06),t]);put('rock','pyr',c,[x,h+.22,0],[w*.62,.6,.55],[0,0,t]);lump('snow',SNOW,[x,h+.3,.05],[w*.4,.2,.4]);
      const y=h*rnd(.55,.72);for(const z of[-1,1]){put('wood','drum','#27303a',[x,y,z*.42],[.2,.05,.2],[Math.PI/2,0,0]);put('stone','ring','#aebac6',[x,y,z*.43],[.24,.24,.5])}if(i%3===1)put('wood','peg','#e6dfcc',[x+w*.5,h*.8,.44],[.06,1.1,.06],[0,0,.5])}
    for(let i=.2;i<s.len;i+=1.1)lump('snow',SNOW,[i,.1,(rnd()<.5?-1:1)*rnd(.75,1.1)],[rnd(.5,.9),.3,.5])}});
Object.assign(YARD,{
  s0(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // two towers of snow with an arch of ice between them, and the bar of the toll gate thrown aside
    for(const q of[-1,1]){for(let k=0;k<5;k++)put('snow','drum',CUT[k%3],[q*3,.42+k*.84,z],[1-.04*k,.82,1-.04*k],[0,k,0]);put('snow','cone',SNOW,[q*3,4.9,z],[1.15,1.5,1.15]);put('glass','pyr',ICE[0],[q*3,5.9,z],[.16,.7,.16])}put('glass','bow',ICE[1],[0,3.2,z],[2.5,1.5,3.4]);
    at(-3.8,6.4,.5);for(let i=0;i<6;i++)put('wood','log',i%2?'#d8dfe4':'#c2443a',[-1.6+i*.64,.16,0],[.11,.64,.11],[0,0,Math.PI/2]);
    // the clerk's counter with a pair of scales, a snowman in uniform, stacks of blocks not used yet
    at(4.2,2.2,-.35);put('snow','box',CUT[1],[0,.5,0],[2.6,1,1]);put('wood','box',WOOD,[0,1.05,0],[2.8,.12,1.15]);put('wood','peg','#c9a24a',[.6,1.5,0],[.04,.8,.04]);put('wood','box','#c9a24a',[.6,1.88,0],[.9,.04,.04]);for(const q of[.2,1])put('wood','drum','#c9a24a',[q,1.62,0],[.16,.04,.16]);put('wood','box','#e9dfc8',[-.6,1.14,0],[.5,.05,.36],[0,.3,0]);s.w(4.2,2.2,2.8,1.1,-.35);
    at(-3.6,-6.2,.6);lump('snow',SNOW,[0,.6,0],[.75,.7,.75]);lump('snow',SNOW,[0,1.6,0],[.55,.52,.55]);lump('snow',SNOW,[0,2.35,0],[.38,.36,.38]);put('wood','cone','#e07a2a',[0,2.35,.5],[.07,.42,.07],[Math.PI/2,0,0]);put('wood','drum','#2f4a78',[0,2.72,0],[.42,.1,.42]);put('wood','drum','#2f4a78',[0,2.86,0],[.3,.22,.3]);for(const q of[-1,1])put('wood','peg',DARK,[q*.75,1.75,0],[.04,.9,.04],[0,0,q*-1]);s.c(-3.6,-6.2,.7);
    for(const[x,q,n]of[[-8.4,5.8,3],[9.8,-5.2,2],[-9.4,-5.8,2],[3.2,-5.6,1]]){at(x,q,rnd(1));for(let k=0;k<n;k++)put(k%2?'glass':'snow','box',k%2?ICE[0]:CUT[k%3],[rnd(-.1,.1),.36+k*.7,0],[1.3-k*.2,.68,1.1-k*.15],[0,k*.4,0]);s.c(x,q,.8)}},
  s1(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // two frozen jets bend over the gate
    for(const q of[-1,1]){put('stone','rock','#6f8494',[q*3.1,1,z],[1.2,1.5,1.1]);for(let k=0;k<6;k++)put('glass','peg',ICE[k%3],[q*(3-.44*k),3.1+Math.sin(k/6*1.7)*1.5,z],[.42-.03*k,1,.42-.03*k],[0,0,q*(.25+k*.25)]);for(let k=0;k<4;k++)put('glass','cone',ICE[1],[q*(2.4-.5*k),3.8+k*.1,z],[.1,rnd(.5,.9),.1],[Math.PI,0,0])}
    // where the ice is cut: a saw in a half-sawn block, tongs, blocks on a sledge, one of them with a word in it
    at(-4,-1.2,.4);put('glass','box',ICE[1],[0,.7,0],[2.2,1.4,1.3]);put('snow','box',SNOW,[0,1.44,0],[2.2,.08,1.3]);put('wood','box','#b9c4cc',[.35,1.7,0],[.05,1.4,2],[.1,0,0]);for(const q of[-1,1])put('wood','peg',WOOD,[.35,2.2,q*1.02],[.06,.5,.06]);s.w(-4,-1.2,2.3,1.5,.4);
    at(4.6,4.4,-.5);for(const q of[-.5,.5])put('wood','log',PINE[2],[0,.14,q],[.07,2.6,.07],[0,0,Math.PI/2]);put('wood','box',PINE[0],[0,.3,0],[2.4,.1,1.2]);put('glass','box',ICE[0],[-.55,.85,0],[1,1,1]);put('glass','box',ICE[2],[.6,.8,0],[.95,.9,.95]);for(let i=0;i<5;i++)put('wood','box','#2a4258',[-.9+i*.17,.9,.3],[.1,.24,.03]);s.w(4.6,4.4,2.6,1.4,-.5);
    // a pool, frozen over, with a bucket stuck in it
    at(2.4,-3.6,0);put('glass','drum',ICE[0],[2.6,.05,-.4],[1.7,.06,1.3]);put('wood','drum',WOOD,[2.8,.3,-.6],[.26,.5,.26],[.4,0,.3]);at();
    for(const[x,q,h]of[[-8.8,1,2.2],[-2.2,-4.8,1.6],[9.6,5,1.8],[-9.4,-5,1.5]]){for(let k=0;k<4;k++)put('glass','pyr',ICE[k%3],[x+rnd(-.5,.5),h*(.5-k*.06),q+rnd(-.5,.5)],[rnd(.3,.5),h*(1-k*.15),rnd(.3,.5)],[rnd(-.25,.25),rnd(3),rnd(-.25,.25)]);s.c(x,q,.75)}},
  s4(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // two poles with torn flags, a rope of bells between them
    for(const q of[-1,1]){put('wood','log',PINE[0],[q*2.8,2.3,z],[.17,4.6,.17],[0,0,q*.05]);put('wood','box',q>0?'#b8483a':'#4a6f8a',[q*2.8+.6,3.9,z],[1.1,.6,.04],[0,.2,-.1]);lump('snow',SNOW,[q*2.9,.25,z],[1,.6,.9])}for(let i=0;i<9;i++){const x=-2.6+i*.65,y=4.3-Math.sin(i/8*Math.PI)*.6;put('wood','box',ROPE,[x,y,z],[.68,.05,.05],[0,0,(i-4)*.09]);if(i%2)put('wood','cone','#d9a83c',[x,y-.18,z],[.12,.24,.12])}
    // tents the snow has sat down on, a sledge with its load still tied, a long drift to walk round
    O.tent(-7.6,5,.5,'#d9b8a4',1.5,1.6,1.5);at(-7.6,5,.5);lump('snow',SNOW,[0,1.3,-.2],[1.1,.5,1.3]);s.c(-7.6,5,1.4);
    O.tent(8.6,-1.8,-.7,'#a9c4d8',1.3,1.35,1.4);at(8.6,-1.8,-.7);lump('snow',SNOW,[.2,1.05,0],[1,.45,1.2]);s.c(8.6,-1.8,1.2);
    at(3.2,3,.9);for(const q of[-.5,.5]){put('wood','log',PINE[2],[0,.14,q],[.07,2.9,.07],[0,0,Math.PI/2]);put('wood','bow',PINE[2],[1.45,.16,q],[.3,.36,.7],[0,0,-Math.PI/2])}put('wood','box',PINE[1],[0,.36,0],[2.6,.12,1.2]);put('wood','box','#a86a4a',[-.6,.85,0],[.9,.8,.9]);put('wood','ball',SACK,[.45,.8,.1],[.5,.45,.45]);put('wood','box',ROPE,[0,1.02,0],[2.3,.05,.06],[0,.3,.1]);lump('snow',SNOW,[-.5,1.3,0],[.6,.16,.5]);s.w(3.2,3,2.9,1.3,.9);
    at(-3.4,-.6,.3);for(let i=0;i<5;i++)lump('snow',SNOW,[-1.8+i*.9,.35,rnd(-.2,.2)],[.9,.75-Math.abs(i-2)*.12,.8]);s.w(-3.4,-.6,4.6,1.2,.3);
    at();for(const[x,q]of[[5.8,-5.2],[-8.6,-6],[1.2,-8.6]]){for(const[a,c]of[[-.4,'#a86a4a'],[.5,'#5f7f94']])put('wood','box',c,[x+a,.4,q+a*.4],[.75,.75,.75],[0,a,0]);lump('snow',SNOW,[x,.85,q],[.7,.2,.5]);s.c(x,q,.85)}},
  s7(K,O,s,z){const{put,at,lump,rnd}=K;at();
    // the gate is a jaw: fangs of stone above and below, and two pricked ears
    for(const q of[-1,1]){put('rock','box',GREY[1],[q*3,2,z],[1.25,4,1.1]);put('rock','pyr',GREY[2],[q*3,5.2,z],[.95,2.4,.75],[0,0,-q*.12]);put('rock','box',GREY[0],[q*1.5,4.3,z],[2.2,.8,.9],[0,0,-q*.18]);for(let k=0;k<2;k++)put('stone','pyr','#e6dfcc',[q*(.75+k*.95),3.55,z+.15],[.2,.8,.2],[Math.PI,0,0]);put('glow','drum','#8fd8ff',[q*1.25,4.4,z+.48],[.2,.06,.2],[Math.PI/2,0,0]);lump('snow',SNOW,[q*1.6,4.85,z],[1.2,.24,.5])}
    // stones the wind plays: a row of pipes, a drum of hide, a cairn with ribbons
    at(-3.6,1.6,.25);put('stone','box','#5f6b78',[0,.25,0],[2.8,.5,.9]);for(let i=0;i<6;i++){const h=1.1+i*.28;put('wood','drum','#e6dfcc',[-1.15+i*.46,.5+h/2,0],[.17,h,.17]);put('wood','drum','#27303a',[-1.15+i*.46,.52+h,0],[.11,.04,.11])}s.w(-3.6,1.6,2.9,1,.25);
    at(4.2,2.6,-.4);put('wood','drum','#8a5f4a',[0,.8,0],[.85,1,.85]);put('wood','drum','#e6dfcc',[0,1.32,0],[.88,.06,.88]);for(let i=0;i<8;i++){const a=i/8*6.28;put('wood','peg',ROPE,[Math.sin(a)*.88,.8,Math.cos(a)*.88],[.03,1,.03],[0,0,.2])}s.c(4.2,2.6,.95);
    for(const[x,q]of[[-4.6,-5],[9.4,-5.4],[-10.4,3]]){at(x,q,rnd(3));for(let k=0;k<5;k++)put('rock','rock',GREY[k%3],[rnd(-.06,.06),.25+k*.36,rnd(-.06,.06)],[.75-k*.12,.26,.7-k*.12],[0,rnd(3),0]);put('wood','peg',DARK,[0,2.4,0],[.04,1.3,.04]);for(let k=0;k<3;k++)put('wood','box',['#c2443a','#d9a83c','#4a6f8a'][k],[.35,2.9-k*.24,0],[.7,.14,.02],[0,k*.5,-.15]);s.c(x,q,.8)}
    // a circle of small stones where the captain howls
    at();for(let i=0;i<12;i++){const a=i/12*6.28;put('rock','rock',GREY[i%3],[Math.sin(a)*3.1,.12,-6+Math.cos(a)*2.4],[.26,.2,.24],[0,i,0])}}});
/* ---------- the Grand Archive ---------- */
const COVER=['#8a3a3a','#2f5a7a','#4c7246','#a87a2c','#64406e','#3a4262'],LEAFS='#efe4c4';
// one giant book standing on its end. w: how thick it is, h: how tall, d: how wide its covers are
const tome=(K,x,z,rot,w,h,d,col,lean)=>{const{put}=K;
  put('wood','box',LEAFS,[x,h/2,z-.05],[w*.74,h*.95,d*.94],[0,rot,lean||0]);for(const s of[-1,1])put('wood','box',col,[x+Math.cos(rot)*s*w*.43,h/2,z-Math.sin(rot)*s*w*.43],[w*.13,h,d],[0,rot,lean||0]);
  put('wood','box',col,[x+Math.sin(rot)*d*.47,h/2,z+Math.cos(rot)*d*.47],[w*.98,h,d*.09],[0,rot,lean||0]);for(const y of[.14,.2,.78,.84])put('wood','box',GOLD,[x+Math.sin(rot)*d*.52,h*y,z+Math.cos(rot)*d*.52],[w*.9,.07,.05],[0,rot,lean||0])};
WALLS.tomes=(K,s)=>{const{put,at,rnd}=K;at(s.ax,s.az,s.rot);
  for(let i=-.1,n=0;i<s.len-.15;n++){let w=rnd(.55,1.05);if(s.len-i-w<.4)w=s.len+.1-i;const h=rnd(2.5,3.9),out=rnd()<.8;tome(K,i+w/2,rnd(-.07,.07),out?0:Math.PI,w*.97,h,1.25,COVER[(n*5+(s.i||0)*3+(rnd(2)|0))%6],rnd()<.12?rnd(-.05,.05):0);
    if(rnd()<.3)put('wood','box','#c2382e',[i+w/2,h*.5,out?-.66:.66],[.12,h*.5,.03],[0,0,rnd(-.05,.05)]);i+=w}
  // loose pages, and a small book that fell off
  for(let i=.3;i<s.len;i+=.8)put('wood','box',LEAFS,[i+rnd(.4),.05,(rnd()<.5?-1:1)*rnd(.8,1.6)],[.34,.02,.24],[0,rnd(3),0]);if(s.len>3)put('wood','box',COVER[(s.i||0)%6],[rnd(.8,s.len-.8),.14,-1],[.7,.24,.5],[0,rnd(3),0])};
const BREACH={
  tomes:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<6;i++)K.put('wood','box',i%2?LEAFS:COVER[i],[(K.rnd()<.5?-1:1)*K.rnd(.8,1.6),.1+i*.02,K.rnd(-1.3,1.3)],[K.rnd(.5,.9),.16,K.rnd(.4,.7)],[0,K.rnd(3),K.rnd(-.1,.1)]);for(let i=0;i<9;i++)K.put('wood','box',LEAFS,[K.rnd(-1.6,1.6),.04,K.rnd(-1.6,1.6)],[.34,.02,.24],[0,K.rnd(3),0])},
  snowcut:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put(i%3?'snow':'glass','box',i%3?CUT[i%3]:ICE[0],[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),.26,K.rnd(-1.4,1.4)],[K.rnd(.5,.9),.5,.6],[K.rnd(-.2,.2),K.rnd(3),K.rnd(-.2,.2)])},
  icefall:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<9;i++)K.put('glass','peg',ICE[i%3],[(K.rnd()<.5?-1:1)*K.rnd(.9,1.7),.2,K.rnd(-1.3,1.3)],[.2,K.rnd(.7,1.5),.2],[Math.PI/2+K.rnd(-.2,.2),K.rnd(3),0])},
  sledges:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<8;i++)K.put('wood','box',PINE[i%3],[K.rnd(-1.6,1.6),.08+i*.015,K.rnd(-1.4,1.4)],[K.rnd(.8,1.6),.08,.2],[0,K.rnd(3),0]);K.lump('snow',SNOW,[-1.5,.15,.6],[.7,.35,.6]);K.lump('snow',SNOW,[1.5,.15,-.7],[.7,.35,.6])},
  howlers:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put('rock','rock',GREY[i%3],[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),.2,K.rnd(-1.4,1.4)],[K.rnd(.3,.6),.3,K.rnd(.3,.5)],[0,K.rnd(3),0])},
  husks:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<8;i++)K.put('wood','peg',HUSK[i%3],[(K.rnd()<.5?-1:1)*K.rnd(.9,1.7),K.rnd(.1,.3),K.rnd(-1.3,1.3)],[.14,K.rnd(.7,1.5),.14],[Math.PI/2+K.rnd(-.2,.2),K.rnd(3),0])},
  peat:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<8;i++)K.put('stone','box',PEAT[i%3],[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),.16,K.rnd(-1.4,1.4)],[K.rnd(.4,.8),.3,.4],[0,K.rnd(3),0]);for(let i=0;i<8;i++)K.put('leaf','box',REED[i%3],[K.rnd(-1.6,1.6),.06,K.rnd(-1.3,1.3)],[.1,.05,K.rnd(1,1.8)],[0,K.rnd(3),0])},
  shelves:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<18;i++)K.put('wood','box',PAPER,[K.rnd(-1.6,1.6),.04+i*.003,K.rnd(-1.4,1.4)],[.32,.02,.22],[0,K.rnd(3),0]);for(const q of[-1.4,1.5])K.put('wood','box','#5c4a56',[q,.14,q*.5],[.9,.12,.5],[.1,q,.1])},
  tombs:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put('stone','box',TOMB[i%3],[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),.18,K.rnd(-1.4,1.4)],[K.rnd(.4,.8),.34,K.rnd(.3,.6)],[K.rnd(-.2,.2),K.rnd(3),K.rnd(-.2,.2)])},
  colonnade:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<4;i++)K.put('stone','drum',i%2?'#efe6cf':'#d8c9a4',[(K.rnd()<.5?-1:1)*K.rnd(1.1,1.8),.26,K.rnd(-1.3,1.3)],[.3,K.rnd(.5,1),.3],[Math.PI/2,0,K.rnd(3)]);for(let i=0;i<6;i++)K.put('stone','rock','#d8c9a4',[K.rnd(-1.6,1.6),.08,K.rnd(-1.2,1.2)],[.2,.12,.2],[0,K.rnd(3),0])},
  panes:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<14;i++)K.put('glass','pyr',['#e0604f','#4f9fe0','#f0c23e','#5fbf7a'][i%4],[K.rnd(-1.6,1.6),.06,K.rnd(-1.3,1.3)],[K.rnd(.12,.34),.05,K.rnd(.12,.3)],[0,K.rnd(3),0])},
  pipes:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<5;i++)K.put(i%2?'wood':'glass','drum',i%2?'#e3c06a':'#bfe3ee',[(K.rnd()<.5?-1:1)*K.rnd(.9,1.7),.2,K.rnd(-1.2,1.2)],[.2,K.rnd(.9,1.7),.2],[Math.PI/2,0,K.rnd(-.5,.5)])},
  wings:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<5;i++)K.put('stone','ball','#f6f0e2',[K.rnd(-1.5,1.5),.09,K.rnd(-1.2,1.2)],[.34,.07,K.rnd(.8,1.3)],[0,K.rnd(3),0])},
  hull:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put('wood','box',i%2?'#7d5c40':DARK,[K.rnd(-1.6,1.6),.12+i*.02,K.rnd(-1.5,1.5)],[K.rnd(1.2,2),.12,.4],[K.rnd(-.1,.1),K.rnd(3),K.rnd(-.1,.1)])},
  coral:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<12;i++)K.put('wood','peg',['#e0705c','#d99a4a','#b56bb4'][i%3],[K.rnd(-1.7,1.7),.12,K.rnd(-1.5,1.5)],[.11,K.rnd(.5,1.1),.11],[Math.PI/2,K.rnd(3),0])},
  kelp:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<9;i++)K.put('leaf','box',i%2?'#6c7f30':'#4f6b2c',[K.rnd(-1.6,1.6),.08,K.rnd(-1.5,1.5)],[.36,.06,K.rnd(1,2)],[0,K.rnd(3),0])},
  stacks:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put('rock','drum','#59656c',[(K.rnd()<.5?-1:1)*K.rnd(1.1,1.9),.2,K.rnd(-1.6,1.6)],[K.rnd(.4,.7),.4,K.rnd(.4,.7)],[K.rnd(-.3,.3),K.rnd(3),K.rnd(-.3,.3)])},
  basalt:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<7;i++)K.put('rock','peg','#4a4247',[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),.24,K.rnd(-1.5,1.5)],[.3,K.rnd(.8,1.5),.3],[Math.PI/2+K.rnd(-.2,.2),K.rnd(3),0])},
  wagons:(K,h)=>{K.at(h.x,h.z,h.rot);const O=props(K);O.wheel(1.5,.12,.9,.6,0,1.5);for(let i=0;i<12;i++)K.put('rock','rock','#2b2427',[K.rnd(-1.6,1.6),.1,K.rnd(-1.4,1.4)],[K.rnd(.12,.3),.14,K.rnd(.12,.3)],[0,K.rnd(3),0])},
  moat:(K,h)=>{K.at(h.x,h.z,h.rot);K.put('glow','box','#ff7a1c',[0,.05,0],[4,.08,1.4]);for(const[x,z]of[[-.5,-1.3],[.35,-.45],[-.35,.4],[.4,1.25]])K.put('rock','peg','#4c4146',[x,.13,z],[.62,.26,.5],[0,K.rnd(3),0])},
  nest:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<14;i++)K.put('wood','peg','#3a2c28',[(K.rnd()<.5?-1:1)*K.rnd(1,1.8),K.rnd(.1,.5),K.rnd(-1.2,1.2)],[.08,K.rnd(.8,1.6),.08],[K.rnd(3),0,K.rnd(3)])},
  hay:(K,h)=>{const O=props(K);K.at(h.x,h.z,h.rot);K.put('hay','box',HAY,[-1.4,.35,.9],[1.4,.7,1],[0,.7,.1]);K.put('hay','box',HAY,[1.5,.3,-1],[1.4,.7,1],[.2,-.5,0]);O.wheel(1.7,.15,1.1,.7,0,1.5)},
  logs:(K,h)=>{K.at(h.x,h.z,h.rot);for(const[x,z,r]of[[-1.5,.9,.6],[1.6,1.2,-.7],[1.5,-.9,.4]])K.put('wood','log','#745640',[x,.22,z],[.26,1.9,.26],[0,r,Math.PI/2+.1])},
  hedge:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<6;i++)K.lump('leaf','#7a9a4a',[K.rnd(-1.6,1.6),.1,K.rnd(-1.3,1.3)],[.5,.2,.45]);K.put('wood','bow','#6b4a33',[0,0,.2],[1.9,2.2,1.6])},
  stone:(K,h)=>{K.at(h.x,h.z,h.rot);for(let i=0;i<10;i++)K.put('stone','box','#8b9189',[(K.rnd()<.5?-1:1)*K.rnd(1,1.9),.2,K.rnd(-1.7,1.9)],[K.rnd(.4,.8),.45,.5],[K.rnd(.5),K.rnd(3),K.rnd(.5)])}};
const TOWER={   // each has its floor at 4.5, where the lookout stands
  g2(K,x,z){const{put,at,rnd}=K;at(x,z);put('wood','log','#745640',[0,3.4,0],[.3,6.8,.3]);put('wood','drum',WOOD,[0,4.42,0],[1.2,.16,1.2]);put('wood','ring',WOOD,[0,5.2,0],[1.2,1.2,1],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*6.28;put('wood','peg',DARK,[Math.sin(a)*1.18,4.85,Math.cos(a)*1.18],[.06,.8,.06])}
    put('wood','box','#d9cba6',[1,6.2,0],[1.9,.9,.05],[0,.3,.06]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,.36],[.8,.08,.08]);for(const q of[-1,1])put('wood','peg',ROPE,[q*1.1,2.2,0],[.03,4.9,.03],[0,0,q*.45])},
  g4(K,x,z){const{put,at,lump,rnd}=K;at(x,z);put('wood','log','#6b4a33',[0,2.2,0],[.75,4.5,.75]);for(let i=0;i<6;i++){const a=i/6*6.28;put('wood','cone','#6b4a33',[Math.sin(a)*.85,.45,Math.cos(a)*.85],[.4,1.4,.4],[Math.cos(a)*.6,0,-Math.sin(a)*.6])}put('wood','drum',WOOD,[0,4.42,0],[1.4,.16,1.4]);
    for(let i=0;i<7;i++){const a=i/7*6.28+.2;lump('leaf',i%2?'#4f8f3c':'#64a045',[Math.sin(a)*1.45,4.2+rnd(.2),Math.cos(a)*1.45],[.6,.45,.6])}put('wood','log','#6b4a33',[-1,5.7,-.8],[.2,2.6,.2],[0,0,.2]);lump('leaf','#3f7d38',[-1.3,7.2,-.9],[1.3,.9,1.2]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,.82],[.8,.08,.1])},
  g7(K,x,z){const{put,at,rnd}=K;at(x,z);for(let r=0;r<5;r++)for(let i=0;i<4;i++){const a=i*Math.PI/2;put('stone','box',(r+i)%2?'#a0a49a':'#8b9189',[Math.sin(a)*.72,.45+r*.88,Math.cos(a)*.72],[2-(i%2?.5:0),.86,.6],[0,a,0])}put('stone','box','#b0ada0',[0,4.45,0],[2.5,.14,2.5]);for(const a of[-1.05,0,1.05])for(const b of[-1.05,0,1.05])if(a||b)put('stone','box','#8b9189',[a,4.8,b],[.5,.55,.5]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,1.1],[.8,.08,.1])}};
Object.assign(TOWER,{
  e1(K,x,z){const{put,at,rnd}=K;at(x,z);for(const[a,b]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])put('wood','log',DARK,[a,2.2,b],[.14,4.5,.14],[b*.06,0,-a*.06]);for(const y of[1.3,2.9])for(const q of[-.72,.72]){put('wood','box',WOOD,[0,y,q],[1.7,.12,.1],[0,0,.25]);put('wood','box',WOOD,[q,y,0],[.1,.12,1.7],[.25,0,0])}
    put('wood','box','#7a5338',[0,4.4,0],[2.3,.18,1.9]);for(const q of[-1,1]){put('wood','box','#7a5338',[0,4.8,q*.92],[2.3,.6,.1]);const O=props(K);O.wheel(q*.8,4.45,1.05,.5,0)}put('wood','peg',DARK,[-1,5.8,-.8],[.07,2.8,.07]);put('wood','box','#d9cba6',[-.3,6.6,-.8],[1.3,.8,.05])},
  e3(K,x,z){const{put,at,rnd}=K;at(x,z);for(let r=0;r<5;r++)for(let i=0;i<8;i++){const a=(i+(r%2)/2)/8*6.283;put('rock','box',['#6a5c5c','#584c4e','#77686a'][rnd(3)|0],[Math.sin(a)*(.95-r*.03),.45+r*.88,Math.cos(a)*(.95-r*.03)],[.86,.85,.5],[0,a,0])}put('rock','drum','#4c4146',[0,2.2,0],[.8,4.4,.8]);put('rock','box','#87787a',[0,4.42,0],[2.4,.16,2.4]);
    for(const a of[-1,1])for(const b of[-1,1]){put('rock','box','#584c4e',[a,4.8,b],[.4,.6,.4])}put('glow','box','#ff7a24',[0,1.2,.98],[.5,.9,.1]);for(let i=0;i<10;i++)put('wood','box',PALE,[.98,.35+i*.42,0],[.1,.08,.8])},
  e7(K,x,z){const{put,at,rnd}=K;at(x,z);let y=0,q=0;for(let k=0;k<6;k++){put('wood','ball','#e6d9bd',[Math.sin(k*.7)*.12,.4+k*.72,0],[.5,.42,.5]);for(const s of[-1,1])put('wood','cone','#ddcfae',[s*.6,.5+k*.72,0],[.12,.8,.12],[0,0,-s*1.3])}put('wood','drum','#3a2c28',[0,4.4,0],[1.25,.2,1.25]);
    for(let i=0;i<22;i++){const a=i/22*6.28;put('wood','peg',i%2?'#3a2c28':'#54402f',[Math.sin(a)*1.2,4.62+rnd(.25),Math.cos(a)*1.2],[.07,1.5,.07],[rnd(-.3,.3),a,Math.PI/2+rnd(-.3,.3)])}}});
Object.assign(TOWER,{
  // a crow's nest on a coral trunk
  t2(K,x,z){const{put,at,rnd}=K;at(x,z);put('wood','drum','#e0705c',[0,2.2,0],[.5,4.4,.5]);for(let i=0;i<7;i++){const a=i*2.4,y=.6+i*.5;put('wood','peg','#d99a4a',[Math.sin(a)*.75,y+.3,Math.cos(a)*.75],[.13,1.1,.13],[Math.cos(a)*.8,0,-Math.sin(a)*.8])}put('wood','drum','#f0cdb8',[0,4.38,0],[1.35,.2,1.35]);for(let i=0;i<11;i++){const a=i/11*6.28;put('wood','ball',i%2?'#f0cdb8':'#e3a792',[Math.sin(a)*1.25,4.7,Math.cos(a)*1.25],[.3,.5,.3])}},
  // a ship's mast, with ropes
  t4(K,x,z){const{put,at,rnd}=K;at(x,z);put('wood','log','#8a6a4c',[0,3.6,0],[.26,7.2,.26]);put('wood','drum',WOOD,[0,4.42,0],[1.2,.16,1.2]);put('wood','ring',DARK,[0,5,0],[1.2,1.2,1.4],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*6.28;put('wood','peg',DARK,[Math.sin(a)*1.18,4.75,Math.cos(a)*1.18],[.06,.7,.06])}put('wood','log','#8a6a4c',[0,6.3,0],[.12,3.6,.12],[0,.4,Math.PI/2]);for(let i=0;i<7;i++)put('leaf','box',i%2?'#6c7f30':'#4f6b2c',[-1.4+i*.46,5.8,.2-i*.1],[.24,rnd(.7,1.3),.05]);for(let i=0;i<10;i++)put('wood','box',ROPE,[0,.35+i*.42,.32],[.8,.06,.06])},
  // a lighthouse, broken off below its lamp
  t7(K,x,z){const{put,at,rnd}=K;at(x,z);for(let r=0;r<5;r++)for(let i=0;i<9;i++){const a=(i+(r%2)/2)/9*6.283;put('stone','box',r%2?'#b5402f':'#e9e6da',[Math.sin(a)*(1-r*.05),.45+r*.88,Math.cos(a)*(1-r*.05)],[.8,.86,.42],[0,a,0])}put('stone','drum','#d9d5c6',[0,2.2,0],[.85,4.4,.85]);put('stone','drum',IRON,[0,4.42,0],[1.35,.18,1.35]);for(let i=0;i<9;i++){const a=i/9*6.28;put('wood','peg',IRON,[Math.sin(a)*1.28,4.85,Math.cos(a)*1.28],[.05,.8,.05])}put('glow','drum','#ffe9a0',[.55,4.75,-.5],[.26,.5,.26]);for(let i=0;i<10;i++)put('wood','box',PALE,[0,.35+i*.42,1.08],[.8,.08,.1])}});
TOWER.any=TOWER.g2;
/* a lectern with an open book, a ladder on wheels, a heap of books, a globe on a stand and a reading lamp: what the Archive leaves lying about */
const READING={
  lectern(K,x,z,r){const{put,at}=K;at(x,z,r);put('wood','box',DARK,[0,.08,0],[.9,.16,.9]);put('wood','drum',WOOD,[0,.65,0],[.12,1.1,.12]);put('wood','box',WOOD,[0,1.25,0],[1.1,.08,.8],[.45,0,0]);for(const q of[-1,1])put('wood','box',LEAFS,[q*.25,1.33,0],[.48,.07,.66],[.45,0,q*.07]);at()},
  ladder(K,x,z,r){const{put,at}=K;at(x,z,r);for(const q of[-1,1])put('wood','box',WOOD,[q*.36,1.55,0],[.08,3.3,.1],[.28,0,0]);for(let i=0;i<8;i++)put('wood','box',PALE,[0,.35+i*.38,-.36+i*.108],[.7,.06,.09]);for(const q of[-1,1])put('wood','drum',IRON,[q*.36,.1,-.48],[.12,.08,.12],[0,0,Math.PI/2]);at()},
  heap(K,x,z,n){const{put,at,rnd}=K;at(x,z,0);let y=0;for(let i=0;i<n;i++){const h=rnd(.16,.3),w=rnd(.8,1.2);put('wood','box',COVER[(i*5+n)%6],[rnd(-.08,.08),y+h/2,rnd(-.08,.08)],[w,h,w*.72],[0,rnd(-.5,.5),0]);put('wood','box',LEAFS,[.03,y+h/2,.05],[w*.95,h*.7,w*.7],[0,0,0]);y+=h}at()},
  globe(K,x,z){const{put,at}=K;at(x,z,.4);put('wood','drum',DARK,[0,.1,0],[.6,.2,.6]);put('wood','drum',WOOD,[0,.6,0],[.1,1,.1]);put('wood','ball','#4f86a8',[0,1.75,0],.68);for(const[a,b,c]of[[.3,1.95,.5],[-.45,1.7,.4],[.1,1.45,.6],[-.2,2.2,-.45]])put('wood','ball','#7d9a56',[a,b,c],[.28,.22,.22]);put('wood','ring',GOLD,[0,1.75,0],[.8,.8,.8],[0,0,.4]);at()},
  lamp(K,x,z){const{put,at}=K;at(x,z,0);put('wood','drum',IRON,[0,.08,0],[.4,.16,.4]);put('wood','drum',GOLD,[0,1.2,0],[.06,2.2,.06]);put('wood','cone','#3f7a5a',[0,2.45,0],[.5,.5,.5]);put('glow','ball','#ffe9a0',[0,2.2,0],.17);at()}};
// two giant books for gate posts, spines to the front
const bookGate=(K,z,h,a,b)=>{for(const q of[-1,1])tome(K,q*2.95,z,0,1.25,h,1.35,q<0?a:b,0)};
Object.assign(YARD,{
  a0(K,O,s,z){const{put,at,rnd}=K;at();
    // an open book lies across the two gate posts like a roof
    bookGate(K,z,4,COVER[0],COVER[1]);for(const q of[-1,1]){put('wood','box',COVER[3],[q*1.7,4.62,z],[3.6,.12,1.9],[0,0,-q*.24]);for(let i=0;i<3;i++)put('wood','box',LEAFS,[q*1.66,4.48-i*.07,z],[3.3-i*.12,.07,1.7],[0,0,-q*.24])}put('wood','drum',COVER[3],[0,5.02,z],[.16,1.95,.16],[Math.PI/2,0,0]);
    READING.lectern(K,5.9,5.9,-2.4);s.c(5.9,5.9,.6);READING.heap(K,-7.6,5.6,6);s.c(-7.6,5.6,.8);READING.heap(K,8.6,2.1,4);s.c(8.6,2.1,.8);READING.ladder(K,-9,.6,Math.PI/2);s.w(-9.1,.6,.8,.8,0);READING.globe(K,-6.4,-5.2);s.c(-6.4,-5.2,.7);READING.lamp(K,3.6,7.6);s.c(3.6,7.6,.35);
    // broad steps go up to the pages at the back
    at();for(let i=0;i<3;i++)put('stone','box',['#c9b391','#d6c3a2','#e2d2b4'][i],[0,.07+i*.1,-7.2-i*.75],[2.3-i*.3,.14,.8])},
  a1(K,O,s,z){const{put,at,rnd}=K;at();
    // a gate like a filing drawer: a brass plate, a handle and a card in it
    bookGate(K,z,4.3,COVER[2],COVER[2]);put('wood','box','#7b5436',[0,4.75,z],[7.2,1.1,1.2]);put('wood','box',GOLD,[0,4.75,z+.63],[2.2,.7,.05]);put('wood','box',LEAFS,[0,4.78,z+.67],[1.9,.46,.04]);put('wood','bow',GOLD,[2.2,4.6,z+.7],[.35,.3,.5],[Math.PI/2,0,0]);put('wood','bow',GOLD,[-2.2,4.6,z+.7],[.35,.3,.5],[Math.PI/2,0,0]);
    // cabinets of little drawers, one of them pulled out as far as it goes
    for(const[x,q,r]of[[9.8,3.6,-Math.PI/2],[-9.4,3.4,Math.PI/2],[-8.8,-3.6,Math.PI/2]]){at(x,q,r);put('wood','box','#6a4a32',[0,1,0],[2.4,2,1]);for(let i=0;i<5;i++)for(let k=0;k<4;k++){put('wood','box',PALE,[-.95+i*.475,.3+k*.47,.5],[.42,.4,.06]);put('wood','ball',GOLD,[-.95+i*.475,.3+k*.47,.56],.05)}s.w(x,q,2.5,1.1,r)}
    at(9.8,3.6,-Math.PI/2);put('wood','box',PALE,[0,1.24,1.3],[.42,.36,1.6]);for(let i=0;i<9;i++)put('wood','box',LEAFS,[0,1.42,.7+i*.15],[.36,.3,.03],[rnd(-.2,.2),0,0]);at();
    READING.lectern(K,-3.2,8.6,2.6);s.c(-3.2,8.6,.6);READING.heap(K,3.9,-8.4,7);s.c(3.9,-8.4,.7);READING.lamp(K,-5.6,8.6);s.c(-5.6,8.6,.35);READING.ladder(K,-9.8,.3,Math.PI/2);s.w(-9.9,.3,.8,.8,0)},
  a4(K,O,s,z){const{put,at,rnd}=K;at();
    // the letters of the index hang over the way in
    bookGate(K,z,4.2,COVER[4],COVER[5]);put('wood','box',DARK,[0,4.5,z],[6.6,.22,.3]);for(let i=0;i<5;i++){const x=-1.9+i*.95;put('wood','box',LEAFS,[x,3.85-(i%2)*.12,z],[.72,.86,.1],[0,0,rnd(-.08,.08)]);put('wood','box',ROPE,[x,4.36,z],[.04,.3,.04]);if(i===2)put('wood','ring',INKY,[x,3.85,z+.08],[.2,.24,.6]);else{put('wood','box',INKY,[x-.1,3.8-(i%2)*.12,z+.07],[.08,.5,.03],[0,0,i%2?-.25:0]);put('wood','box',INKY,[x+.08,3.85-(i%2)*.12,z+.07],[.3,.08,.03],[0,0,i%3?.3:0])}}
    READING.globe(K,6.6,9.2);s.c(6.6,9.2,.7);READING.heap(K,-8.6,6.6,6);s.c(-8.6,6.6,.8);READING.ladder(K,-10,-1.8,Math.PI/2);s.w(-10.1,-1.8,.8,.8,0);READING.heap(K,10.4,5.6,5);s.c(10.4,5.6,.8);READING.lectern(K,-8.2,-8.8,.6);s.c(-8.2,-8.8,.6);READING.lamp(K,.6,9.2);s.c(.6,9.2,.35);
    // a card as big as a door: “O, for once”
    at(-2.9,-8.1,.5);put('wood','box',LEAFS,[0,1.1,0],[1.5,2,.08],[-.16,0,0]);put('wood','ring','#b8453a',[0,1.35,.14],[.42,.5,.6],[-.16,0,0]);for(let i=0;i<3;i++)put('wood','box',INKY,[0,.7-i*.16,.12+i*.03],[1-i*.2,.05,.02],[-.16,0,0]);s.w(-2.9,-8.1,1.5,.4,.5);at()},
  a7(K,O,s,z){const{put,at,rnd}=K;at();
    // the highest gate of all: seven spines of seven lands, set like an arch
    bookGate(K,z,4.6,COVER[5],COVER[5]);const L=['#5b8a4e','#b5532f','#3f8f9f','#d9a83c','#5b5264','#a9d3ea','#efe4c4'];for(let i=0;i<7;i++){const a=(i-3)*.27;put('wood','box',L[i],[Math.sin(a)*3.4,2.1+Math.cos(a)*3.4,z],[.82,1.15,1.3],[0,0,-a]);put('wood','box',GOLD,[Math.sin(a)*3.4,2.1+Math.cos(a)*3.4,z+.67],[.66,.07,.04],[0,0,-a])}
    READING.globe(K,9.6,7.6);s.c(9.6,7.6,.7);READING.heap(K,-10.4,6.6,7);s.c(-10.4,6.6,.8);READING.lectern(K,-3.9,9.4,2.7);s.c(-3.9,9.4,.6);READING.ladder(K,11.2,-3.4,-Math.PI/2);s.w(11.3,-3.4,.8,.8,0);READING.heap(K,-8.4,-8.6,5);s.c(-8.4,-8.6,.8);READING.lamp(K,8.2,-8.4);s.c(8.2,-8.4,.35);READING.lamp(K,-11.4,-3.8);s.c(-11.4,-3.8,.35);
    // the Sentinel's seat: one book, shut, with a lock on it
    at(0,-6.8,0);put('wood','box','#3a4262',[0,.3,-.2],[2.2,.5,1.5]);put('wood','box',LEAFS,[0,.3,-.1],[2.1,.34,1.5]);put('wood','box',GOLD,[0,.35,.68],[.35,.4,.1]);at()}});

/* the still parts of a camp. id: which one, g: its group, solid: {c(x,z,r,low), w(x,z,w,d,rot,low)} in the camp's axes; low: a lamp shines over it */
export function buildCamp(A,id,r,g,solid){const D=kindOf(id,r),{S,hole}=sides(D),K=makeKit(A,1000+id.charCodeAt(1)*77),O=props(K),z=D.poly[0][1];
  if(D.free)K.free={x:D.free,z};for(const s of S){WALLS[D.mix?D.mix[s.i]:D.wall](K,s);solid.w(s.x,s.z,s.len+.2,D.thick,s.rot)}K.free=null;
  for(const[ax,az,bx,bz]of D.inner||[]){const len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,rot=Math.atan2(-uz,ux);WALLS[D.wall](K,{ax,az,ux,uz,len,rot,low:1});solid.w((ax+bx)/2,(az+bz)/2,len,.8,rot)}
  for(const q of[-1,1])solid.c(q*2.45,z,.5);
  BREACH[D.wall](K,hole);K.at();if(YARD[id])YARD[id](K,O,solid,z);K.at();K.done(g);
  for(const[x,z,rot,c,...k]of K.tents||[]){const t=A.piece('tent',c);t.position.set(x,0,z);t.rotation.y=rot;t.scale.set(...k);g.add(t)}
  if(id==='g2'){   // the water behind the dam, and where it runs out
    const w=new A.THREE.MeshPhongMaterial({color:'#3f93b8',transparent:true,opacity:.88,shininess:70,specular:'#9fd0e0'}),p=new A.THREE.Mesh(new A.THREE.CircleGeometry(1,26).rotateX(-Math.PI/2),w),q=new A.THREE.Mesh(new A.THREE.PlaneGeometry(6.4,1.8,1,1).rotateX(-Math.PI/2),w);
    p.scale.set(3.1,1,2.7);p.position.set(5.6,.1,1.2);q.position.set(hole.x+.8,.09,hole.z);p.receiveShadow=q.receiveShadow=true;g.add(p,q)}
  return{D,hole,z}}
export function buildTower(A,id,at,g){const K=makeKit(A,555);(TOWER[id]||TOWER.any)(K,...at);K.done(g)}
