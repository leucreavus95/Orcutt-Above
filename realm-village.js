/* ================================================================
   VILLAGES: which houses stand in each town, where, and the rooms
   inside them. Used by realm3d.html.
   The houses are Tripo models, and they are hollow. The door is cut
   out where the model has one painted, and a room built here stands
   inside the shell. While the student is indoors the shell is hidden
   and the room is open from above, like a doll's house: its walls
   only show their inner side.
   ================================================================ */
import {makeKit} from './realm-campart.js?v=202612261155';

/* Every style, in the model's own units (1 = as tall as the model box; the door faces +z).
   s: size in metres. w, d: half the outside at the walls. out: the same with the roof and everything that sticks out. door: [middle, half its width, height].
   room: [half width, half depth, middle z], round: a room with eight sides, hex: six.
   clear: what is taken away of the model's own doorstep: [how far beside the door, how high, how far in front of the wall], in metres.
   lip: how far the model's own door frame stands out in front of the wall, in metres. Ours reaches as far, or a gap shows between the two.
   curb: the color of a low stone edge at the foot of the front wall, where the doorstep was cut away.
   deep: how far the arch reaches into the room, for a door wider than the wall it stands in.
   gap: the model is open beside the arch, so a panel closes it.
   turn: turns the model so its door faces +z. wide: how much the foot of a thin tower is widened. */
export const HOUSES={
  'house-g1':{s:9.9, out:[.43,.46],w:.36,d:.3, door:[0,.1,.29],  room:[.235,.19,-.02],wall:'#8a8a84',roof:'#3f8a4a'},   // inn
  'house-g2':{s:9.8, out:[.5,.4],w:.4, d:.32,door:[.01,.085,.25],room:[.262,.212,0],wall:'#efe6d8',roof:'#d8a83a'},   // thatched farmhouse
  'house-g3':{s:8.6, out:[.5,.385],w:.39,d:.36,door:[.08,.095,.33],room:[.32,.25,.01],wall:'#d8c49a',roof:'#b0443c'},   // red-roofed cottage
  'house-e1':{s:9.4,gap:1, out:[.5,.5],w:.4, d:.4, door:[-.07,.085,.28],room:[.25,.25,0],wall:'#3a3436',roof:'#2a2a32',turn:Math.PI},   // forge
  'house-e2':{s:9.6, out:[.5,.495],w:.44,d:.46,door:[.01,.08,.25],room:[.33,.33,0],round:1,wall:'#9a3a2e',roof:'#7a2a26'},   // clay dome
  'house-t1':{s:8.6,lip:.1, out:[.5,.475],w:.4, d:.36,door:[.01,.1,.34],room:[.28,.27,0],hex:1,wall:'#3a7a72',roof:'#a8743a'},   // boat house
  'house-t2':{s:12.5,out:[.32,.31],w:.28,d:.28,door:[0,.075,.27],room:[.2,.2,0],round:1,wall:'#eae6e0',roof:'#2a9a8a'},   // lighthouse
  'house-l1':{s:8.6, out:[.5,.48],w:.46,d:.48,door:[0,.095,.43],room:[.36,.38,0],hex:1,wall:'#d8c8a8',roof:'#e0a83a'},   // sun villa
  'house-l2':{s:12,  out:[.295,.255],w:.27,d:.27,door:[0,.075,.33],room:[.174,.174,0],round:1,wall:'#d8dce0',roof:'#2a8ad8'},   // crystal spire
  'house-d1':{s:10.4,deep:.35,out:[.465,.46],w:.3, d:.31,door:[.02,.11,.27],room:[.23,.23,0],round:1,wall:'#8a6ac0',roof:'#4a2a9a'},   // mushroom
  'house-d2':{s:12.5,lip:.36,out:[.485,.37],w:.33,d:.32,door:[.06,.09,.2], room:[.165,.155,0],wide:2.15,wall:'#34384a',roof:'#3a2a52'},   // crooked house
  'house-s1':{s:8.8, out:[.5,.465],w:.41,d:.42,door:[0,.11,.3], room:[.33,.32,0],wall:'#5a3a26',roof:'#eef4fa'},   // snowy log cabin
  'house-s2':{s:14,  out:[.325,.31],w:.31,d:.31,door:[0,.065,.18],room:[.22,.22,0],round:1,wall:'#8ec8ea',roof:'#eaf6ff'},   // ice dome
  'house-a1':{s:8.6, out:[.5,.38],w:.44,d:.35,door:[-.01,.105,.38],room:[.36,.25,0],wall:'#c8a878',roof:'#a03a34'},   // library
  'house-a2':{s:9.6, out:[.405,.41],w:.38,d:.38,door:[0,.1,.3],  room:[.27,.27,0],round:1,wall:'#c09a62',roof:'#4a8a7a'},  // observatory
  /* The larger buildings: already in metres and facing +z (tools/bake-building.mjs), sized to the student, who is 1.65 m tall.
     Their rooms are left empty, to be furnished later. floors: how many. stairs: one flight for each floor but the last:
     [x, z] at its foot, [x, z] at its top, and its width. It runs along a wall, with room to stand at both ends. */
  'bld-g-shop':{s:1,turn:0,clear:[.35,.5,.14],out:[6.25,4.55],w:5.55,d:3.5,door:[.04,.74,2.45],room:[5.1,3.05,0],floors:1,wall:'#e6d6b4',roof:'#5a9a3a'},   // green-roofed shop
  'bld-g-bakery':{s:1,turn:0,clear:[.2,.31,.27],lip:.15,out:[6.2,5.15],w:4.4,d:2.97,door:[2.93,.87,2.72],room:[4.05,2.6,0],floors:1,wall:'#ead9b4',roof:'#cf9a3c'},   // thatched bakery
  'bld-g-smithy':{s:1,turn:0,clear:[.35,.3,.6],lip:.3,out:[6.05,4.6],w:5.4,d:3.2,door:[0,.8,2.44],room:[4.95,2.75,0],floors:1,wall:'#8d8a84',roof:'#a8402e'},   // stone smithy
  'bld-g-healer':{s:1,turn:0,clear:[0,0,0],lip:.2,out:[6.05,4.6],w:5.4,d:3.1,door:[.03,.86,2.72],room:[4.95,2.75,0],floors:1,wall:'#ece8e0',roof:'#5a86ae'},   // blue-slate healer's cottage
  'bld-g-home':{s:1,turn:0,clear:[0,0,0],lip:.35,out:[5.5,5.4],w:4.7,d:3.6,door:[0,.95,2.65],room:[4.2,3.1,0],floors:1,wall:'#e8d6b0',roof:'#d8a83c'},   // thatched family home
  'bld-g-inn':{s:1,turn:0,clear:[0,0,0],lip:.25,out:[7.8,6.5],w:6.5,d:4.35,door:[.66,.82,2.3],back:[-.75,.7,2.2,.4],room:[5,3.45,0],floors:2,stairs:[[[-4.2,2.3],[-4.2,-2.3],1.5]],wall:'#a8763c',roof:'#7a4a34'},   // timber inn
  'bld-g-hall':{s:1,turn:0,clear:[1.2,.056,.17],lip:.2,curb:'#a8926a',out:[5.4,5.4],w:4.15,d:4.15,door:[0,1.02,2.77],room:[3.45,3.45,0],floors:3,stairs:[[[-2.1,-2.75],[2.1,-2.75],1.4],[[-2.75,2.1],[-2.75,-2.1],1.4]],wall:'#e8dcc0',roof:'#a03a34'},   // clock hall
  'bld-e-inn':{s:1,turn:0,clear:[.4,.42,.55],lip:.5,out:[6.5,6.2],w:4.3,d:4,door:[0,.95,2.55],room:[3.8,3.5,0],floors:2,stairs:[[[-2.2,-2.75],[2.2,-2.75],1.4]],wall:'#a8432e',roof:'#3c3c44'},   // clay and basalt inn
  'bld-e-smithy':{s:1,turn:0,clear:[.4,.42,.54],lip:.52,out:[7.2,5.1],w:4.9,d:4,door:[0,.95,2.6],room:[4.45,3.55,0],floors:1,wall:'#4a4440',roof:'#33302e'},   // forge with a great chimney
  'bld-e-shop':{s:1,turn:0,clear:[.5,.42,.38],lip:.36,out:[5.8,5.25],w:4.3,d:3.75,door:[-1.33,.95,2.65],room:[3.85,3.25,0],floors:1,wall:'#c8783a',roof:'#a85a2c'},   // adobe shop with awnings
  'bld-e-bakery':{s:1,turn:0,clear:[.4,.42,.7],lip:.56,out:[4.9,4.65],w:4.6,d:4.05,door:[0,1.1,2.7],room:[4.1,3.5,0],floors:1,wall:'#b8623c',roof:'#d8492e'},   // red oven dome
  'bld-e-library':{s:1,turn:0,clear:[.6,.42,.33],lip:.31,out:[5.75,4.65],w:5.15,d:4.05,door:[0,.9,2.4],room:[4.65,3.55,0],floors:3,stairs:[[[-2.2,-2.85],[2.2,-2.85],1.4],[[-3.95,2.1],[-3.95,-2.1],1.4]],wall:'#3a3640',roof:'#b86038'},   // obsidian and copper library
  'bld-e-healer':{s:1,turn:0,clear:[.6,.14,.5],lip:.34,out:[4.95,4.75],w:4.1,d:3.7,door:[-.88,1.02,2.7],room:[3.4,3.15,0],floors:1,wall:'#c8b48c',roof:'#a02424'},   // red-tiled healer's house
  'bld-e-home':{s:1,turn:0,clear:[.3,.56,.38],lip:.36,out:[6,5.95],w:4.9,d:3.3,door:[2.08,.93,2.55],room:[4.2,2.85,0],floors:1,wall:'#a88468',roof:'#d8a83c'},   // thatched cottage
  'bld-t-library':{s:1,turn:0,clear:[0,0,0],lip:.35,out:[5.4,5.5],w:4.7,d:4.35,door:[2.65,.95,2.55],room:[4.25,3.9,0],floors:2,stairs:[[[-2.2,-3.15],[2.2,-3.15],1.4]],wall:'#cdbfa6',roof:'#2f8a76'},   // coral stone library with a lantern on its flat roof
  'bld-t-inn':{s:1,turn:0,clear:[.5,.5,.33],lip:.3,out:[5.9,5.9],w:4.3,d:4,door:[.5,.95,2.55],room:[3.85,3.5,0],floors:2,stairs:[[[-2.2,-2.75],[2.2,-2.75],1.4]],wall:'#35617a',roof:'#6a4232'},   // inn under a ship's hull
  'bld-t-smithy':{s:1,turn:0,clear:[0,0,0],lip:.28,out:[5.9,5.2],w:4.9,d:3.85,door:[.5,.95,2.6],room:[4.45,3.4,0],floors:1,wall:'#4a5a6a',roof:'#2f9a6e'},   // rock smithy with a copper roof
  'bld-t-shop':{s:1,turn:0,clear:[.2,.5,.25],lip:.22,out:[5.3,5],w:4.5,d:3.75,door:[-2.56,.95,2.6],room:[4.05,3.25,0],floors:1,wall:'#4f9a8c',roof:'#e07a5a'},   // plank shop under a striped sail
  'bld-t-bakery':{s:1,turn:0,clear:[0,0,0],lip:.62,out:[5,5],w:4.7,d:4.1,door:[0,.95,2.65],room:[4.25,3.65,0],floors:1,wall:'#c09a54',roof:'#e88a9a'},   // bakery under a scallop shell
  'bld-t-healer':{s:1,turn:0,clear:[0,0,0],lip:.24,out:[5.5,4.6],w:4.9,d:3.4,door:[0,.95,2.55],room:[4.45,2.8,0],floors:1,wall:'#e4e2dc',roof:'#2a5aa6'},   // white healer's house with blue tiles
  'bld-t-home':{s:1,turn:0,clear:[0,0,0],lip:.42,out:[5.3,4.9],w:4.4,d:3.6,door:[.46,.95,2.6],room:[3.95,3.1,0],floors:1,wall:'#b8964a',roof:'#c8a850'},   // bamboo and pebble cottage
  'bld-l-library':{s:1,turn:0,clear:[0,0,0],lip:.2,out:[4.75,4.7],w:4.45,d:4.4,door:[-.03,.95,2.65],room:[3.8,3.7,0],floors:2,stairs:[[[-2.2,-2.95],[2.2,-2.95],1.4]],wall:'#d8d6d8',roof:'#d89a2c'},   // white marble library with a golden dome and a telescope
  'bld-l-inn':{s:1,turn:0,clear:[0,0,0],lip:.35,out:[5.65,5],w:4.4,d:4.1,door:[-.55,1,2.6],room:[3.8,3.55,0],floors:2,stairs:[[[-2.2,-2.8],[2.2,-2.8],1.4]],wall:'#d8c08a',roof:'#a02430'},   // honey stone inn under a crimson roof
  'bld-l-smithy':{s:1,turn:0,clear:[0,0,0],lip:.58,out:[5.35,4.5],w:4.85,d:3.75,door:[-.42,1.2,2.5],room:[4.4,3.25,0],floors:1,wall:'#86684c',roof:'#a8642c'},   // brown stone smithy with a bronze barrel roof
  'bld-l-shop':{s:1,turn:0,clear:[0,0,0],lip:.6,out:[5.55,5.4],w:4.9,d:3.75,door:[.01,.96,2.6],room:[4.1,3.2,0],floors:1,wall:'#2f8a78',roof:'#d8a02c'},   // teal shop with a sun on its golden parapet
  'bld-l-bakery':{s:1,turn:0,clear:[0,0,0],lip:.5,out:[5.65,5.7],w:4.35,d:4,door:[0,.98,2.7],room:[3.75,3.4,0],floors:1,wall:'#c0582c',roof:'#e8b02c'},   // brick bakery under a sunflower
  'bld-l-healer':{s:1,turn:0,clear:[.05,.24,1.2],lip:.8,out:[4.75,5],w:4.4,d:3.45,door:[.02,.98,2.62],room:[3.9,2.85,0],floors:1,wall:'#cfc2a6',roof:'#7a62c0'},   // ivory healer's house with great blue crystals
  'bld-l-home':{s:1,turn:0,clear:[0,0,0],lip:.4,out:[5.3,4.9],w:4.5,d:3.9,door:[.97,.95,2.58],room:[3.9,3.2,0],floors:1,wall:'#e2cc98',roof:'#e8a820'},   // cream cottage under golden leaves
  'bld-d-library':{s:1,turn:0,clear:[0,0,0],lip:.3,out:[4.85,5.15],w:4.45,d:4.1,door:[.25,1.05,2.6],room:[3.45,3.45,0],floors:2,stairs:[[[-2.2,-2.7],[2.2,-2.7],1.4]],wall:'#3a4a78',roof:'#5a2aa8'},   // blue stone library with a round window, under violet slate
  'bld-d-inn':{s:1,turn:0,clear:[0,0,0],lip:.25,out:[5.65,5.6],w:4.3,d:3.9,door:[0,1.05,2.55],room:[3.7,3.4,0],floors:2,stairs:[[[-2.2,-2.65],[2.2,-2.65],1.4]],wall:'#8a7494',roof:'#5a2a86'},   // lilac timber inn under a great purple cap
  'bld-d-smithy':{s:1,turn:0,clear:[0,0,0],lip:.35,out:[5.55,4.85],w:4.85,d:3.7,door:[1.1,1.15,2.6],room:[4.15,3.05,0],floors:1,wall:'#50545c',roof:'#34363e'},   // dark stone smithy under an iron roof
  'bld-d-shop':{s:1,turn:0,clear:[0,0,0],lip:.55,out:[4.95,5.05],w:4.5,d:3.5,door:[.95,1.1,2.6],room:[3.85,3.05,0],floors:1,wall:'#2f5a34',roof:'#2a4a78'},   // green shop under a witch's hat
  'bld-d-bakery':{s:1,turn:0,clear:[0,0,0],lip:.45,out:[5.6,5.15],w:4.4,d:3.65,door:[-.25,1.15,2.65],room:[3.6,3.05,0],floors:1,wall:'#5a2c4a',roof:'#e8801c'},   // pumpkin bakery
  'bld-d-healer':{s:1,turn:0,clear:[0,0,0],lip:.3,out:[5.55,5.1],w:4.4,d:4,door:[.125,1.12,2.6],room:[3.8,3.45,0],floors:1,wall:'#8a8e94',roof:'#1a7a66'},   // gray stone healer's house under teal moss
  'bld-d-home':{s:1,turn:0,clear:[0,0,0],lip:.12,out:[6.2,5.3],w:4.4,d:4.35,door:[0,.95,2.55],room:[3.4,3.4,0],floors:1,wall:'#2f5a86',roof:'#4a2090'},   // cottage under purple leaves
  'bld-s-library':{s:1,turn:0,clear:[0,0,0],lip:.42,out:[4.95,5],w:4.45,d:3.95,door:[0,1.05,2.6],room:[3.85,3.45,0],floors:2,stairs:[[[-2.2,-2.7],[2.2,-2.7],1.4]],wall:'#8ec4e4',roof:'#2446b0'},   // blue stone library with a snowy bell tower
  'bld-s-inn':{s:1,turn:0,clear:[.06,.3,.42],lip:.38,out:[6.1,6.15],w:4.6,d:4,door:[0,1.05,2.6],room:[3.6,3.45,0],floors:2,stairs:[[[-2.2,-2.7],[2.2,-2.7],1.4]],wall:'#a8641c',roof:'#eef4fa'},   // log inn under deep snow
  'bld-s-smithy':{s:1,turn:0,clear:[.06,.35,.47],lip:.52,out:[6.1,4.95],w:4.75,d:3.75,door:[0,1.1,2.6],room:[4.15,3.2,0],floors:1,wall:'#8a929c',roof:'#eef4fa'},   // snowy smithy
  'bld-s-shop':{s:1,turn:0,clear:[0,0,0],lip:.17,out:[5.9,5.6],w:4.75,d:3.95,door:[-.1,1.1,2.6],room:[4.02,3.28,0],floors:1,beam:'#4a3020',wall:'#a01c20',roof:'#f2f4f6'},   // red barn shop with a striped awning
  'bld-s-bakery':{s:1,turn:0,clear:[0,0,0],lip:.14,out:[5.75,5.05],w:4.75,d:4.15,door:[0,1.1,2.7],room:[4.15,3.6,0],floors:1,wall:'#7a3a1c',roof:'#eef4fa'},   // gingerbread bakery
  'bld-s-healer':{s:1,turn:0,clear:[0,0,0],lip:.4,out:[5.2,4.95],w:4.35,d:3.85,door:[0,1.1,2.65],room:[3.75,3.3,0],floors:1,wall:'#dcd8d2',roof:'#38b0a0'},   // birch healer's house with a crystal dome
  'bld-s-home':{s:1,turn:0,clear:[0,0,0],lip:.28,out:[5.6,4.65],w:4.7,d:3.6,door:[.02,1.08,2.55],room:[4.1,3.05,0],floors:1,wall:'#c08a28',roof:'#3a302c'},   // yellow cottage
  'bld-a-library':{s:1,turn:0,clear:[0,0,0],lip:.34,out:[5.2,4.65],w:4.75,d:4,door:[0,1.05,2.6],room:[3.95,3.45,0],floors:2,stairs:[[[-2.2,-2.7],[2.2,-2.7],1.4]],wall:'#b89a5c',roof:'#8a2a2a'},   // sandstone library under one great book
  'bld-a-inn':{s:1,turn:0,clear:[0,0,0],lip:.38,out:[5,4.6],w:4.35,d:3.9,door:[0,1.1,2.6],room:[3.75,3.4,0],floors:2,stairs:[[[-2.2,-2.65],[2.2,-2.65],1.4]],wall:'#6a3e2c',roof:'#4a8a7a'},   // timber inn under green tiles
  'bld-a-smithy':{s:1,turn:0,clear:[0,0,0],lip:.27,out:[5.75,4.85],w:4.65,d:3.85,door:[.125,1.12,2.65],room:[4.05,3.3,0],floors:1,wall:'#b0482c',roof:'#4a443e'},   // red brick smithy with a gear
  'bld-a-shop':{s:1,turn:0,clear:[0,0,0],lip:.3,out:[4.85,5.1],w:4.3,d:3.7,door:[.2,1.15,2.7],room:[3.7,3.15,0],floors:1,wall:'#a08a7a',roof:'#2a5a90'},   // shop between two books
  'bld-a-bakery':{s:1,turn:0,clear:[0,0,0],lip:.3,out:[5.45,4.65],w:4.6,d:3.85,door:[0,1.15,2.65],room:[4,3.3,0],floors:1,wall:'#c8a03c',roof:'#e8d8a8'},   // bakery roofed with rolled scrolls
  'bld-a-healer':{s:1,turn:0,clear:[0,0,0],lip:.24,out:[5.2,4.95],w:4.35,d:3.95,door:[.05,1.1,2.7],room:[3.75,3.4,0],floors:1,wall:'#7a9068',roof:'#1c6a6a'},   // healer's house with a great potion bottle
  'bld-a-home':{s:1,turn:0,clear:[0,0,0],lip:.3,out:[5.5,4.55],w:4.65,d:4,door:[1.5,1.05,2.6],room:[4.05,3.45,0],floors:1,wall:'#c8b080',roof:'#7a3a24'}};   // fieldstone cottage
export const STOREY=3.1;   // from one floor to the next
export const NAMES={inn:'Inn',bakery:'Bakery',smithy:'Smithy',shop:'Shop',library:'Library',healer:'Healer',home:'Home'};
// a second, smaller line on the sign: what students do in there (realm-gather.js)
const DOES={smithy:'Crafting',bakery:'Cooking',shop:'Trading'};
// both lines equally large, or the second can't be read from where the camera follows a student
const words=(x,q,size,edge)=>{const say=NAMES[q.role]||q.role,does=q.k&&DOES[q.role],line=(t,y,z)=>{x.font=`800 ${z}px Georgia,serif`;if(edge)x.strokeText(t,256,y,484);x.fillText(t,256,y,484)};
  if(does){const z=edge?98:88;line(say,50,z);line(does,140,z)}else line(say,97,size)};

/* ---------- where they stand ----------
   Round the square with their doors toward it, clear of roads, water, camps and each other. Two rules (Albert's):
   houses never overlap, measured by the roof, not the walls; and every house has its own walkway, a stone path
   from its door to the square, or into a road or a neighbour's walkway, with nothing standing on it.
   Returns every house: {n, k, role, tint, s, x, z, rot, hw, hd, ox, oz, dx, dz, walk} in world metres; dx, dz is the door, walk the walkway's corners. */
export const SQUARE=8.6,WALK=3.6,APART=1.8;   // how wide the square is, the shortest walkway, and the least space between two roofs
// how far a spot is from a house's outline (0 when inside)
export function boxGap(q,x,z){const c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z;return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-q.ox),Math.max(0,Math.abs(dx*s+dz*c)-q.oz))}
/* LAYOUT: town: [style, role, size, tint, x, z, turn, [the walkway's corners after the door]] for each house, in metres from
   the town's middle. A walkway ends on the square, on another walkway or in the middle of a road that leads to the square,
   and never crosses a road (only Orcutt Village's home stands beyond one). paintRoads in realm3d.html paves such a road from the
   square to there. Made by tools/village-layout.js, which takes seconds, so the answer is kept here. Run it again after changing
   a house's size, a road, a camp or the coast, and check the walkways: some are laid by hand. */
export const LAYOUT={
  // Orcutt Village sits on a point of the coast, so it is laid out by hand: a street east from the square
  g0:[['bld-g-hall','library',1,'',14.2,11.9,3.14,[[14.2,4.6],[7,2]]],
    ['bld-g-inn','inn',1,'',-4.8,-16,6.5,[[-2.2,-8.9],[0,0]]],
    ['bld-g-bakery','bakery',1,'',23.2,-3.2,0,[[26.1,4.6],[14.2,4.6]]],
    ['bld-g-smithy','smithy',1,'',37.2,-2.6,0,[[37.2,4.6],[27.4,4.6]]],
    ['bld-g-shop','shop',1,'',27.4,11.2,3.14,[[27.4,4.6],[14.2,4.6]]],
    ['bld-g-healer','healer',1,'',41.7,11.2,3.05,[[41.4,4.8],[27.4,4.6]]],
    ['bld-g-home','home',1,'',48.5,-15.5,5.62,[[44.2,-10],[44.8,4.7],[41.4,4.8]]]],
  e2:[['bld-e-library','library',1,'',-4.89,-16.12,6.58,[[-2.96,-9.76],[0,0]]],
    ['bld-e-smithy','smithy',1,'',15.96,-8.53,5.6,[[11.5,-3.01],[0,0]]],
    ['bld-e-inn','inn',1,'',-17.61,-5.34,7.96,[[-9.45,-6.2],[0,0]]],
    ['bld-e-shop','shop',1,'',1.71,17.37,2.84,[[5.14,10.84],[0,0]]],
    ['bld-e-bakery','bakery',1,'',-14.88,12.21,8.14,[[-8.5,10.33],[0,0]]],
    ['bld-e-healer','healer',1,'',5.34,-26.82,6.89,[[8.44,-20.77],[0,0]]],
    ['bld-e-home','home',1,'',-27.73,18.53,8.44,[[-22.27,12.38],[-23.88,6.51]]]],
  t1:[['bld-t-library','library',1,'',0,17.7,3.14,[[-2.65,10.2],[0,0]]],
    ['bld-t-smithy','smithy',1,'',16.08,-6.66,5.11,[[9.61,-3.44],[0,0]]],
    ['bld-t-inn','inn',1,'',-15.05,-10.06,7.26,[[-8.2,-6.08],[0,0]]],
    ['bld-t-shop','shop',1,'',-15.17,8.11,7.94,[[-7.97,10.02],[-2.65,10.2]]],
    ['bld-t-bakery','bakery',1,'',5.23,-17.22,6.39,[[5.96,-10.26],[0,0]]],
    ['bld-t-healer','healer',1,'',14.71,14.71,4.33,[[8.59,12.23],[0,0]]],
    ['bld-t-home','home',1,'',28.16,2.77,4.21,[[21.88,-0.12],[12,5.3]]]],
  l2:[['bld-l-library','library',1,'',6.47,15.61,3.53,[[3.93,9.41],[0,0]]],
    ['bld-l-smithy','smithy',1,'',16.7,0,4.71,[[10.2,-0.42],[0,0]]],
    ['bld-l-inn','inn',1,'',-17.2,0,7.45,[[-10.97,3.23],[0,0]]],
    ['bld-l-shop','shop',1,'',-1.73,-17.52,7.18,[[4.07,-12.91],[5.7,-12]]],
    ['bld-l-bakery','bakery',1,'',16.93,-13.89,4.6,[[9.28,-14.76],[6.3,-13.3]]],
    ['bld-l-healer','healer',1,'',19.62,13.11,4.92,[[12.78,14.6],[11.6,8.2],[0,0]]],
    ['bld-l-home','home',1,'',0,27.5,2.74,[[1.79,20.77],[-5.2,11.4]]]],
  d1:[['bld-d-library','library',1,'',5.04,16.6,3.44,[[2.72,9.83],[0,0]]],
    ['bld-d-smithy','smithy',1,'',0,-17.05,6.28,[[1.1,-10.2],[0,0]]],
    ['bld-d-inn','inn',1,'',-17.8,0,7.85,[[-10.2,0],[0,0]]],
    ['bld-d-shop','shop',1,'',16.34,10.92,3.32,[[14.13,4.15],[13.8,2.1]]],
    ['bld-d-bakery','bakery',1,'',11.23,-27.12,5.89,[[8.26,-20.61],[14.44,-14.44]]],
    ['bld-d-healer','healer',1,'',-13.06,-24.43,7.17,[[-7.46,-20.06],[-9.2,-9.2]]],
    ['bld-d-home','home',1,'',-26.02,-13.91,6.96,[[-21.43,-8.23],[-9.2,-9.2]]]],
  s2:[['bld-s-library','library',1,'',16.87,3.36,4.52,[[10,1.99],[0,0]]],
    ['bld-s-smithy','smithy',1,'',-16.41,4.98,8.15,[[-9.76,2.96],[0,0]]],
    ['bld-s-inn','inn',1,'',-8.65,-16.18,6.77,[[-4.81,-9],[0,0]]],
    ['bld-s-shop','shop',1,'',11.29,-13.76,6,[[9.04,-6.5],[0,0]]],
    ['bld-s-bakery','bakery',1,'',0,17.25,2.74,[[2.75,10.76],[0,0]]],
    ['bld-s-healer','healer',1,'',-6.47,-32.51,6.48,[[-5.11,-25.7],[3.28,-24.58]]],
    ['bld-s-home','home',1,'',-23.23,-23.23,7.07,[[-18.51,-18.54],[-12,-4.9]]]],
  a2:[['bld-a-library','library',1,'',6.45,-15.57,5.89,[[3.9,-9.42],[0,0]]],
    ['bld-a-smithy','smithy',1,'',-1.67,16.97,9.33,[[-1.12,10.14],[0,0]]],
    ['bld-a-inn','inn',1,'',-7.04,-17,5.88,[[-9.66,-10.94],[0,0]]],
    ['bld-a-shop','shop',1,'',20.79,-17.07,5,[[14.04,-14.86],[17.22,-6.74]]],
    ['bld-a-bakery','bakery',1,'',0,-28.85,5.48,[[-4.77,-24.22],[-9.5,-24.4],[-14,-20.5],[-15,-13.6]]],
    ['bld-a-healer','healer',1,'',-11.77,28.41,9.03,[[-9.15,21.97],[-14.65,17.32]]],
    ['bld-a-home','home',1,'',15.82,-29.59,4.99,[[9.93,-26.34],[13.4,-21],[13.6,-17],[14.04,-14.86]]]]};
export function placeVillages(PADS){const all=[];
  for(const P of PADS)for(const[k,role,q,tint,x,z,rot,walk]of LAYOUT[P.n.id]||[]){const H=HOUSES[k],s=H.s*q,cs=Math.cos(rot),sn=Math.sin(rot),ox=H.out[0]*s,oz=H.out[1]*s,hd=H.d*s;
    const o={n:P.n,cx:P.x,cz:P.z,k,role,tint,s,x:P.x+x,z:P.z+z,rot,hw:H.w*s,hd,ox,oz,R:Math.hypot(ox,oz)*.9};
    o.dx=o.x+H.door[0]*s*cs+hd*sn;o.dz=o.z-H.door[0]*s*sn+hd*cs;o.walk=[[o.dx,o.dz],...walk.map(p=>[P.x+p[0],P.z+p[1]])];[o.fx,o.fz]=o.walk[1];all.push(o)}
  for(const o of all)o.post=signSpot(o,all.filter(q=>q.n===o.n));
  return all}
/* where a house's sign stands: under the edge of its own roof, close to the front wall beside the door, so the walkways and roads stay
   free. In the house's own axes, in metres: [x, z]; measured from the models by tools/signs.mjs, which keeps it within an arm's
   length of the doorway. On the housing island the plot has a sign of its own.
   bld-g-shop's stands on the other side of the door: seen from its path, the bakery's roof hid it. There it keeps clear of the open door and of the place where the villagers put their goods */
const SIGN={
  'bld-g-hall':[2,5.45],'bld-g-inn':[2.5,5.39],'bld-g-bakery':[4.8,3.45],'bld-g-smithy':[1.75,4.13],'bld-g-shop':[-3.05,4.27],'bld-g-healer':[1.85,3.78],'bld-g-home':[1.9,4.46],'bld-e-library':[2.05,4.59],
  'bld-e-smithy':[1.9,4.93],'bld-e-inn':[2,4.88],'bld-e-shop':[0.7,4.55],'bld-e-bakery':[2.1,5.07],'bld-e-healer':[1.15,4.58],'bld-e-home':[4,4.56],'bld-t-library':[4.6,5.3],
  'bld-t-smithy':[2.4,4.78],'bld-t-inn':[2.4,4.92],'bld-t-shop':[-0.6,5.08],'bld-t-bakery':[1.9,5.11],'bld-t-healer':[1.9,4.08],'bld-t-home':[2.5,4.32],'bld-l-library':[1.95,4.83],
  'bld-l-smithy':[1.75,4.53],'bld-l-inn':[1.45,4.76],'bld-l-shop':[1.95,4.68],'bld-l-bakery':[2.25,4.48],'bld-l-healer':[2.35,4.03],'bld-l-home':[2.9,4.58],'bld-d-library':[2.25,4.96],
  'bld-d-smithy':[3.25,4.6],'bld-d-inn':[2.35,4.42],'bld-d-shop':[3.45,4.13],'bld-d-bakery':[1.9,4.5],'bld-d-healer':[2.25,4.76],'bld-d-home':[1.9,4.84],'bld-s-library':[2.05,4.82],
  'bld-s-smithy':[2.1,4.6],'bld-s-inn':[2.4,4.61],'bld-s-shop':[2,4.49],'bld-s-bakery':[2.05,4.63],'bld-s-healer':[2.1,4.59],'bld-s-home':[2.1,4.37],'bld-a-library':[2,4.74],
  'bld-a-smithy':[2.25,4.59],'bld-a-inn':[2.1,4.72],'bld-a-shop':[2.35,4.31],'bld-a-bakery':[2.15,4.49],'bld-a-healer':[2.1,4.61],'bld-a-home':[3.5,4.79]};
function signSpot(o,town){const S=SIGN[o.k];if(!S)return null;const c=Math.cos(o.rot),s=Math.sin(o.rot),x=o.x+S[0]*c+S[1]*s,z=o.z-S[0]*s+S[1]*c;
  return town.some(q=>q!==o&&boxGap(q,x,z)<.3)?null:[S[0],S[1],0]}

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

/* the floor of a house seen from afar, when its room is not drawn: without it the grass shows through the open door */
export function farFloor(A,q){const{THREE}=A,H=HOUSES[q.k],s=q.s,z0=H.room[2]*s,rd=H.room[1]*s,X=H.door[0]*s,W=H.door[1]*s,pts=[];
  walls(H,s).forEach(([x,z,hw,a])=>{for(const u of[-hw,hw])pts.push([x+u*Math.cos(a),z0+z-u*Math.sin(a)])});pts.sort((a,b)=>Math.atan2(a[0],a[1]-z0)-Math.atan2(b[0],b[1]-z0));
  const flat=l=>new THREE.Shape(l.map(p=>new THREE.Vector2(p[0],-p[1]))),f=z0+rd-(H.deep||0)-.1,e=Math.max(f+.1,q.hd-.15);
  const m=new THREE.Mesh(new THREE.ShapeGeometry([flat(pts),flat([[X-W,f],[X+W,f],[X+W,e],[X-W,e]])]).rotateX(-Math.PI/2),boardMat(A,'#c08a58'));m.position.y=.07;m.receiveShadow=true;return m}

/* the solid parts: a thick wall on every side, with the doorway left open. wall(x,z,w,d,rot) in the house's own axes */
export function houseSolids(q,wall){const H=HOUSES[q.k],s=q.s,z0=H.room[2]*s,[dx,dw]=H.door;
  const B=H.back;walls(H,s).forEach(([x,z,hw,a],i)=>{const out=i?Math.abs(Math.sin(a))*(H.w*s-H.room[0]*s)+Math.abs(Math.cos(a))*(H.d*s-H.room[1]*s):H.d*s-H.room[1]*s,t=Math.max(.5,out),ox=Math.sin(a)*t/2,oz=Math.cos(a)*t/2;
    if(i===2&&B){const L=hw+.15,l=B[0]*s-B[1]*s,r=l+B[1]*2*s;wall((L-l)/2,z0+z+oz,l+L,t,0);wall(-(r+L)/2,z0+z+oz,L-r,t,0);return}   // the back door
    if(i){wall(x+ox,z0+z+oz,hw*2+.3,t,a);return}
    const L=hw+Math.max(.3,H.w*s-hw)*.8,l=dx*s-dw*s,r=dx*s+dw*s;wall((-L+l)/2,z0+z+t/2,l+L,t,0);wall((r+L)/2,z0+z+t/2,L-r,t,0)});stairSolids(H,wall);   // the doors themselves: makeDoors
  if(q.post)wall(q.post[0],q.post[1],.3,.3,0)}   // and the post of its sign

/* ---------- more than one floor ----------
   How high the floor is under someone at x, z who now stands `now` metres above the ground floor. On a flight of
   stairs that is the slope of the stairs; anywhere else it is the floor they are on. */
const flight=([a,b,w])=>{const along=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?0:1,len=Math.abs(b[along]-a[along]),dir=Math.sign(b[along]-a[along]);return{a,b,w,along,len,dir,
  at:(x,z)=>((along?z:x)-a[along])*dir/len,off:(x,z)=>(along?x:z)-a[1-along]}};   // at: 0 at the foot, 1 at the top. off: how far to the side
export function floorAt(q,x,z,now){const H=HOUSES[q.k];if(!(H.floors>1))return 0;const c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
  for(let k=0;k<H.stairs.length;k++){const f=flight(H.stairs[k]),t=f.at(lx,lz);if(t>0&&t<1&&Math.abs(f.off(lx,lz))<f.w/2+.05&&now>k*STOREY-.7&&now<(k+1)*STOREY+.7)return(k+t)*STOREY}
  return Math.min(H.floors-1,Math.max(0,Math.floor((now+.7)/STOREY)))*STOREY}
// what stops people on the stairs and upstairs: wall(x,z,w,d,rot,from,to), solid only for feet between from and to
function stairSolids(H,wall){if(!(H.floors>1))return;const[X,W]=H.door;wall(X,H.room[1]+.4,W*2+.6,.8,0,1.5,99);if(H.back)wall(-H.back[0],-H.room[1]-.4,H.back[1]*2+.6,.8,0,1.5,99);   // no doorway upstairs
  H.stairs.forEach((v,k)=>{const f=flight(v),L=k*STOREY,mid=(f.a[f.along]+f.b[f.along])/2,side=f.a[1-f.along],inn=side-Math.sign(side)*(f.w/2+.06);
    const box=(u,o,len,wid,lo,hi)=>f.along?wall(o,u,wid,len,0,lo,hi):wall(u,o,len,wid,0,lo,hi);
    box(mid,inn,f.len,.12,L-.5,L+STOREY+1.5);                         // along its open side, and the railing above it
    box(f.b[f.along]-f.dir*.1,side,.2,f.w,L-.5,L+STOREY-1);           // nobody walks in under it
    box(f.a[f.along]+f.dir*.1,side,.2,f.w,L+1.5,L+STOREY+1.5)})}      // and nobody falls down it

/* The walls above are straight, but the stones, corners and porches of a model are not. This takes the model's real shape
   between knee and head height, seen from above in squares of CELL metres, and makes everything between the room and that
   shape solid, so nobody sinks into a corner. The doorway stays open. */
const CELL=.25;
export function shapeSolids(q,geo,wall){const H=HOUSES[q.k],s=q.s,p=geo.attributes.position,ix=geo.index,n=ix?ix.count:p.count,nx=Math.ceil(H.out[0]*s*1.15/CELL)+2,nz=Math.ceil(H.out[1]*s*1.15/CELL)+2,W=nx*2+1,D=nz*2+1,g=new Uint8Array(W*D),lo=.35,hi=1.7;
  // 1: where the model's surface is
  for(let t=0;t<n;t+=3){let P=[0,1,2].map(k=>{const i=ix?ix.getX(t+k):t+k;return[p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s]});
    for(const[y,up]of[[lo,1],[hi,-1]]){const Q=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],u=(a[1]-y)*up,v=(b[1]-y)*up;if(u>=0)Q.push(a);if(u>=0!==v>=0){const f=u/(u-v);Q.push(a.map((c,j)=>c+(b[j]-c)*f))}});P=Q}
    for(let k=1;k<P.length-1;k++){const[a,b,c]=[P[0],P[k],P[k+1]],m=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(b[0]-c[0],b[2]-c[2]),Math.hypot(a[0]-c[0],a[2]-c[2]))/CELL*2)+1;
      for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,v=j/m,x=Math.round((a[0]*(1-u-v)+b[0]*u+c[0]*v)/CELL)+nx,z=Math.round((a[2]*(1-u-v)+b[2]*u+c[2]*v)/CELL)+nz;if(x>0&&z>0&&x<W-1&&z<D-1)g[z*W+x]=1}}}
  // 2: what can be reached from outside without crossing it
  const todo=[0];g[0]=2;while(todo.length){const i=todo.pop(),x=i%W;for(const[j,ok]of[[i-1,x>0],[i+1,x<W-1],[i-W,i>=W],[i+W,i<W*(D-1)]])if(ok&&!g[j]){g[j]=2;todo.push(j)}}
  // the rest is the building. Squares side by side become one long block
  const[X,DW]=H.door,z0=H.room[2]*s,sides=walls(H,s),free=(x,z)=>sides.every(([wx,wz,,a])=>(x-wx)*Math.sin(a)+(z-z0-wz)*Math.cos(a)<CELL)||z>z0&&Math.abs(x-X*s)<DW*s+CELL/2||H.back&&z<z0&&Math.abs(x+H.back[0]*s)<H.back[1]*s+CELL/2;
  for(let j=0;j<D;j++)for(let i=0,from=-1;i<=W;i++){const x=(i-nx)*CELL,z=(j-nz)*CELL,on=i<W&&g[j*W+i]!==2&&!free(x,z);if(on&&from<0)from=i;if(!on&&from>=0){wall(((from+i-1)/2-nx)*CELL,z,(i-from)*CELL,CELL,0);from=-1}}}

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
/* the way through the wall, from the room's edge at z outward for len metres: the wooden arch, the room's own floor carried
   on to the front of the wall, and a sill there, so the paved walkway outside stops at the door.
   The hole runs the other way round from the arch: otherwise its sides face into the wood and cannot be seen. */
function entrance(A,g,door,X,W,T,z,len,tint){const{THREE}=A,ring=archway(new THREE.Shape(),X,W+.16,T+.16);ring.holes.push(new THREE.Path(archway(new THREE.Path(),X,W,T).getPoints(8).reverse()));
  const jamb=new THREE.Mesh(new THREE.ExtrudeGeometry(ring,{depth:len,bevelEnabled:false,curveSegments:8}),A.mat(DARK));jamb.position.z=z-.02;jamb.castShadow=true;door.add(jamb);
  const floor=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[X-W,-z-len],[X+W,-z-len],[X+W,.7-z],[X-W,.7-z]].map(p=>new THREE.Vector2(...p)))).rotateX(-Math.PI/2),boardMat(A,tint));floor.position.y=.04;floor.receiveShadow=true;g.add(floor);
  const sill=new THREE.Mesh(new THREE.BoxGeometry(W*2,.08,.2),A.mat(WOOD));sill.position.set(X,.03,z+len-.1);sill.receiveShadow=true;g.add(sill)}
/* the door itself: it hangs on the front of the frame, clear of the paving, covers the opening while it is shut and swings
   outward. hinge gives its place in the house's own axes, so that the solid part (makeDoors) stands exactly where the door is
   drawn. leaf returns what turns: rotation.y 0 is shut, SWING is open */
const SWING=-1.95;
function hinge(q,D=HOUSES[q.k].door){const H=HOUSES[q.k],s=q.s,W=D[1]*s;return{x:D[0]*s-W-.1,z:H.d*s+(H.floors?.13:.11)+(D[3]??H.lip??0),W,T:D[2]*s}}
function leaf(A,door,q,D){const{x,z,W,T}=hinge(q,D),O=makeKit(A,5),w=W+.08,turns=new A.THREE.Group();const d=new A.THREE.Mesh(new A.THREE.ExtrudeGeometry(archway(new A.THREE.Shape(),w,w,T),{depth:.09,bevelEnabled:false,curveSegments:8}).translate(0,.07,-.045),A.mat(WOOD));
  turns.position.set(x,0,z);d.castShadow=true;turns.add(d);door.add(turns);
  for(const y of[.22,.55])O.put('wood','box',DARK,[w,T*y+.07,0],[w*2-.04,.12,.13]);
  // the joints between its planks, up to the curve of the arch
  {const n=Math.max(4,Math.round(w*2/.34)),r=Math.min(w,T*.45);for(let i=1;i<n;i++){const u=i/n*2-1,h=T-r+r*Math.sqrt(1-u*u)-.03;O.put('wood','box','#5f4029',[w+u*w,.08+h/2,0],[.022,h,.1])}}
  for(const e of[-1,1])O.put('wood','ball','#c9a24a',[w*2-.17,T*.4,e*.085],[.06,.06,.05]);O.done(turns);   // a knob on each side
  // the post it turns on, as tall as the straight part of the door, so nothing shows between door and frame
  const h=T-.06-Math.min(W-.02,(T-.06)*.45)+.1,p=new A.THREE.Mesh(new A.THREE.CylinderGeometry(.085,.085,h,10),A.mat(DARK));p.position.set(x,h/2,z);p.castShadow=true;door.add(p);return turns}
/* Some models end in uneven stones or beams that stop short of the ground, and grass shows under the wall. FOOT: how far the foot of such a
   house reaches down, in metres. Only the lowest 60 cm are drawn out, so the door and the windows stay where they are. Measured with gap.js */
const FOOT={'bld-g-shop':.17,'bld-g-inn':.24,'bld-g-healer':.17,'bld-g-bakery':.13,'bld-e-bakery':.24,'bld-e-home':.13,'bld-e-healer':.13,'bld-t-home':.3,'bld-t-inn':.17,
  'bld-t-smithy':.13,'bld-t-library':.13,'bld-l-home':.17,'bld-l-smithy':.17,'bld-d-healer':.13,'bld-d-smithy':.13,'bld-s-shop':.26,'bld-s-smithy':.33,'bld-s-home':.13,'bld-a-shop':.28,'bld-a-home':.33};
export function toGround(geo,k){const f=FOOT[k],p=geo.attributes.position;if(!f||geo.userData.foot)return geo;geo.userData.foot=1;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<.6)p.setY(i,y-f*(1-Math.max(0,y)/.6))}p.needsUpdate=true;return geo}
// what closes a doorway while the house is too far off for its real door: the same shape and color, one piece
export function farDoor(A,q){const g=new A.THREE.Group();for(const D of[HOUSES[q.k].door,HOUSES[q.k].back])if(D){const{x,z,W,T}=hinge(q,D),m=new A.THREE.Mesh(new A.THREE.ShapeGeometry(archway(new A.THREE.Shape(),W+.08,W+.08,T),8).translate(x,.07,z),A.mat(WOOD)),t=new A.THREE.Group();if(D===HOUSES[q.k].back)t.rotation.y=Math.PI;t.add(m);g.add(t)}return g}

/* ---------- the camera beside a neighbor's roof ----------
   A house that stands half between the camera and the student would fill the picture with its roof. It stays there, so the camera looks for a
   place nearby with a freer view: up to 2.6 m to the side, or closer in.
   L: the houses that are drawn. me: the student. yaw: the way back to the camera. room, off: where the camera would be, in metres. was: the last answer, kept
   while it is nearly as good as the best, so the camera doesn't go to and fro. Gives [metres back, metres to the side], or null where it is fine as it is */
const LOOKS=[-.55,-.41,-.27,-.14,0,.14,.27,.41,.55],BACKS=[11,9,7.5,6,5],SIDES=[0,-1.3,1.3,-2.6,2.6];
export function freeView(L,me,yaw,room,off,was){const ux=Math.sin(yaw),uz=Math.cos(yaw),near=[];
  for(const q of L){const H=HOUSES[q.k],hw=H.out[0]*q.s,hd=H.out[1]*q.s;if(Math.hypot(q.x-me.x,q.z-me.z)<room+3+Math.hypot(hw,hd))near.push([q.x,q.z,Math.cos(q.rot),Math.sin(q.rot),hw,hd])}
  if(!near.length)return null;
  // how much of the picture is roof, 0 to 1: a line of sight counts in full once it goes through 3 m of a house. The last 1.5 m before the student don't count
  const hidden=(back,side)=>{const cx=me.x+ux*back+off[0]+uz*side,cz=me.z+uz*back+off[1]-ux*side,a=Math.atan2(me.x-cx,me.z-cz),far=Math.hypot(me.x-cx,me.z-cz)-1.5;let n=0;
    for(const t of LOOKS){const vx=Math.sin(a+t),vz=Math.cos(a+t);let most=0;
      for(const[x,z,c,s,hw,hd]of near){const px=(cx-x)*c-(cz-z)*s,pz=(cx-x)*s+(cz-z)*c,dx=vx*c-vz*s||1e-9,dz=vx*s+vz*c||1e-9;
        const a0=(-hw-px)/dx,a1=(hw-px)/dx,b0=(-hd-pz)/dz,b1=(hd-pz)/dz;most=Math.max(most,Math.min(far,Math.max(a0,a1),Math.max(b0,b1))-Math.max(0,Math.min(a0,a1),Math.min(b0,b1)))}
      n+=Math.min(1,most/3)}
    return n/LOOKS.length};
  const plain=hidden(room,0);if(plain<(was?.24:.3))return null;
  let best=null,least=plain-(was?0:.12);
  for(const b of BACKS)if(b<room+1)for(const side of SIDES){const back=Math.min(b,room);if(back===room&&!side)continue;
    const n=hidden(back,side)+(Math.abs(side)+room-back)*.02-(was&&Math.abs(was[0]-back)<.8&&was[1]===side?.1:0);if(n<least){least=n;best=[back,side]}}
  return best}

/* ---------- doors that open ----------
   Every house stands shut until the student opens it, with F or the button. Only then is its room built and its furniture
   fetched, while the door swings open at once.
   All doors of a house open together. They shut again once the student has been away from the doorway for a while (GATEWAY), and then the room is no longer drawn.
   o: {q, wall, leaves}. wall(x,z,w,d,rot) makes one solid piece in the house's own axes and returns it.
   A: {me: the student (asked for anew each time), addSolid, dropSolid, open(o): make the room, others(): people who come through without telling, {x,z}, id(o): the door's name for every student, held(name): does a classmate keep it open}.
   o.mine: this student keeps it open. That is told to the classmates (realm-live.js), and a door is open for everybody as long as anybody keeps it open */
const SWINGS=.6,THUD=.2;
// doors and camp gates shut by themselves (Albert) once the student has been more than r metres from the doorway for wait seconds
export const GATEWAY={r:5,wait:3};
// how far (u,v) is from a door leaf that starts at (hu,hv), points along (a,b) and is len long
export const offLeaf=(u,v,hu,hv,a,b,len)=>{const k=Math.max(0,Math.min(len,(u-hu)*a+(v-hv)*b));return Math.hypot(u-hu-k*a,v-hv-k*b)};
export function makeDoors(A){
  // where someone stands, seen from a doorway: across it, and in front of it (below 0: in the wall or the room)
  const seen=(o,d,x,z)=>{const q=o.q,c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z;return[(dx*c-dz*s)*d.e-d.X,(dx*s+dz*c)*d.e-d.z]};
  function hang(o){const{q}=o,H=HOUSES[q.k];o.id=A.id?A.id(o):'';o.want=o.mine=false;o.open=0;o.t=0;o.doors=[];
    for(const D of[H.door,H.back])if(D){const e=D===H.back?-1:1,{x,z,W}=hinge(q,D),X=D[0]*q.s,rd=(H.room[1]+H.room[2]*e)*q.s,L=W*2+.16;
      const shut=o.wall(X*e,(rd+z+.06)/2*e,W*2+.3,z+.06-rd,0),open=o.wall((x+Math.cos(SWING)*L/2)*e,(z-Math.sin(SWING)*L/2)*e,L,.12,SWING);A.dropSolid(open);o.doors.push({e,X,z,W,L,h:x-X,shut,open,free:false,leaf:false})}}
  // the way is free as soon as the door starts to open. It swings right through a student in front of it (Albert), so the open door only
  // becomes solid once they are out of its place: nobody is ever stuck in it
  const swap=(o,d,free)=>{if(d.free!==free){d.free=free;if(free)A.dropSolid(d.shut);else A.addSolid(d.shut)}
    const leaf=free&&(d.leaf||o.open===1&&clear(o,d));if(d.leaf!==leaf){d.leaf=leaf;if(leaf)A.addSolid(d.open);else A.dropSolid(d.open)}};
  const clear=(o,d)=>{const[u,v]=seen(o,d,A.me.x,A.me.z);return offLeaf(u,v,d.h,0,Math.cos(SWING),-Math.sin(SWING),d.L)>.65};
  // at once: the student is suddenly inside, or far away
  const set=(o,k)=>{o.open=k;o.want=o.mine=!!k;if(k)A.open(o);for(const d of o.doors)swap(o,d,!!k);pose(o)};
  // heard more softly from further away. An instant change (set) makes no sound
  const hear=(k,near)=>{if(A.hear)A.hear(k,Math.max(0,1-Math.max(0,near-2)/18))};
  const pose=o=>{const k=o.open,e=k*k*(3-2*k);if(o.leaves)for(const l of o.leaves)l.rotation.y=SWING*e};
  function step(o,dt,inside){if(!o.doors)return;if(inside&&!o.want)set(o,1);
    const near=Math.min(...o.doors.map(d=>Math.hypot(...seen(o,d,A.me.x,A.me.z))));const theirs=!!(A.held&&A.held(o.id));if(!inside&&o.open&&near>(theirs?45:30))return set(o,0);
    // where nobody tells (the island without a connection), whoever walks through has opened it
    const pass=o.doors.some(d=>[...A.others()].some(p=>{const[u,v]=seen(o,d,p.x,p.z);return Math.abs(u)<d.W&&v>-1.2&&v<1.4}));
    if(pass&&!o.want)ask(o);
    if(inside||pass||near<GATEWAY.r){o.t=0;if(o.want)o.mine=true}else if(o.mine&&(o.t+=dt)>GATEWAY.wait)o.mine=false;
    if(theirs&&!o.want)A.open(o);o.want=o.mine||theirs;
    if(o.want){if(!o.open){hear('latch',near);hear('creak',near)}o.open=Math.min(1,o.open+dt/SWINGS)}
    else if(o.open){const k=o.open;o.open=Math.max(0,k-dt/SWINGS);if(k>THUD&&o.open<=THUD)hear('shut',near)}   // the thud of the recording comes a moment after its start
    for(const d of o.doors)swap(o,d,o.want||o.open>.5);pose(o)}
  function ask(o){o.want=o.mine=true;o.t=0;A.open(o)}
  // the shut house in front of whose door the student stands. close: right at the door, where nothing else is meant
  function at(list,close){let b=null,m=close?1.5:2.9;for(const o of list){if(!o.doors||o.want||Math.hypot(o.q.x-A.me.x,o.q.z-A.me.z)>22)continue;
      for(const d of o.doors){const[u,v]=seen(o,d,A.me.x,A.me.z);if(Math.abs(u)<d.W+(close?.15:.7)&&v>-.3&&v<m){m=v;b=o}}}return b}
  return{hang,step,ask,at}}

/* only: 'door' builds what is seen from outside, 'room' what is behind it */
export function buildRoom(A,q,only){if(HOUSES[q.k].floors)return buildFloors(A,q,only);const{THREE}=A,H=HOUSES[q.k],s=q.s,g=new THREE.Group(),[pw,c]=PAINT[q.n.reg]||PAINT.g,z0=H.room[2]*s,[dx,dw,dh]=H.door,X=dx*s,W=dw*s,T=dh*s,top=Math.max(2.9,T+.35),rd=H.room[1]*s,rw=H.room[0]*s,front=H.d*s;
  const arch=(p,w,t)=>archway(p,X,w,t);
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);g.add(o);return o},P=[],N=[],U=[];
  const floorPts=[];
  walls(H,s).forEach(([x,z,hw,a],i)=>{let geo;
    if(i)geo=new THREE.PlaneGeometry(hw*2,top).translate(0,top/2,0).rotateY(Math.PI);
    else{const S=new THREE.Shape();S.moveTo(-hw,0);S.lineTo(hw,0);S.lineTo(hw,top);S.lineTo(-hw,top);S.lineTo(-hw,0);S.holes.push(arch(new THREE.Path(),W+.05,T+.05));geo=new THREE.ShapeGeometry(S,8);
      turn(geo)}   // seen from inside
    const f=geo.toNonIndexed().rotateY(a).translate(x,0,z0+z),fp=f.attributes.position,fu=f.attributes.uv;P.push(...fp.array);N.push(...f.attributes.normal.array);for(let k=0;k<fp.count;k++)U.push(i?fu.getX(k)*hw/2:fu.getX(k)/4,fp.getY(k)/top);
    const cs=Math.cos(a),sn=Math.sin(a);for(const u of[-hw,hw])floorPts.push([x+u*cs,z0+z-u*sn]);
    windowsOn(A,hw,u=>!i&&Math.abs(u-X)<W+.7,(m,u)=>{m.rotation.y=a+Math.PI;m.position.set(x+u*cs-sn*.03,1.75,z0+z-u*sn-cs*.03);g.add(m)})});
  {const w=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2]].forEach(([k,v,n])=>w.setAttribute(k,new THREE.Float32BufferAttribute(v,n)));add(w,plaster(A,q.n.reg,pw))}
  floorPts.sort((a,b)=>Math.atan2(a[0],a[1]-z0)-Math.atan2(b[0],b[1]-z0));
  const F=new THREE.Shape(floorPts.map(p=>new THREE.Vector2(p[0],-p[1])));add(new THREE.ShapeGeometry(F).rotateX(-Math.PI/2),boardMat(A,'#c08a58'),0,.045,0);
  {const c=new THREE.ShapeGeometry(F).rotateX(-Math.PI/2);turn(c);add(c,A.roomMat('#8a6a48','dirt',2.4),0,top,0)}   // the ceiling, seen only from below
  // the way in: a stone or wooden arch through the thickness of the wall, a step, and the door standing open
  const door=new THREE.Group();entrance(A,g,door,X,W,T,z0+rd-(H.deep||0),front-rd-z0+.12+(H.lip||0)+(H.deep||0),'#c08a58');
  // a low footing outside the walls, where a model does not reach the ground and the floor would show under it
  walls(H,s).forEach(([x,z,hw,a],i)=>{const strip=(l,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r-l,.2).translate((l+r)/2,.06,.02).rotateY(a),A.mat(DARK));m.position.set(x,0,z0+z);door.add(m)};if(i){const c=Math.cos(a),n=Math.sin(a),inWay=u=>z-u*n>0&&Math.abs(x+u*c-X)<W+.02;let l=-hw,r=hw;while(l<r&&inWay(l))l+=.05;while(r>l&&inWay(r))r-=.05;if(r>l)strip(l,r)}else{strip(-hw,X-W-.1);strip(X+W+.1,hw)}});
  if(H.gap){const S=new THREE.Shape([[X-W-.65,0],[X+W+.65,0],[X+W+.65,T+.8],[X-W-.65,T+.8]].map(p=>new THREE.Vector2(...p)));S.holes.push(arch(new THREE.Path(),W+.05,T+.05));const m=new THREE.Mesh(new THREE.ShapeGeometry(S,8),A.mat(H.wall));m.position.z=z0+rd+.02;door.add(m)}
  const leaves=[leaf(A,door,q)];
  signPost(A,door,q);return{g,door,leaves}}
// the sign: the same words on both sides of a board, on a post in front of the house
export function signPost(A,to,q){if(!q.post)return;const{THREE}=A,cv=document.createElement('canvas');cv.width=512;cv.height=188;const x=cv.getContext('2d');x.fillStyle='#4a3220';x.fillRect(0,0,512,188);x.strokeStyle='#d9b46a';x.lineWidth=10;x.strokeRect(9,9,494,170);x.fillStyle='#ffe9b8';x.textAlign='center';x.textBaseline='middle';words(x,q,92);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const face=new THREE.MeshLambertMaterial({map:t}),wood=A.mat('#6f4c30'),g=new THREE.Group(),put=(w,h,d,y,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.y=y;o.castShadow=true;g.add(o)};
  g.position.set(q.post[0],0,q.post[1]);g.rotation.y=q.post[2];if(q.k)g.scale.setScalar(.8);to.add(g);
  const drawn=()=>{put(1.9,.7,.2,1.62,[0,1,2,3,4,5].map(i=>i>3?face:wood));put(.16,2.4,.16,.85,wood);put(.26,.08,.26,2.07,wood)};
  // the carved post. One that stands free is there twice, back to back, so the words can be read from both sides; a house's has its wall behind it
  if(!post)return drawn();
  post.prop('pc-signpost',m=>{if(!m)return drawn();x.clearRect(0,0,512,188);if(q.k){x.fillStyle='#ffe2a0';x.beginPath();x.roundRect(6,6,500,176,26);x.fill()}x.fillStyle=x.strokeStyle='#1c0d03';x.lineWidth=7;x.lineJoin='round';words(x,q,112,true);t.needsUpdate=true;
    const ink=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),geo=new THREE.PlaneGeometry(1.7,.624);
    for(const e of q.k?[0]:[0,Math.PI]){const s=new THREE.Group(),o=new THREE.Mesh(post.partOf(m),post.propMat('pc-signpost',m)),w=new THREE.Mesh(geo,ink);o.castShadow=o.receiveShadow=true;w.position.set(0,INK[0],INK[1]);s.rotation.y=e;s.add(o,w);g.add(s)}})}
// the sign's model, handed over by the page that has it. INK: how high the words stand and how far in front of the middle
let post=null;const INK=[1.2,.33];
export const signModel=kit=>{post=kit};

/* ---------- the larger buildings: empty rooms on every floor, with stairs between them ----------
   levels[k]: what stands on floor k, and skirt, the outside of its walls, shown when the student is on a floor above it. */
let pane=null;
// floorboards, one picture for all of them. The tint changes from floor to floor
let boards=null;const boardMats={};
function boardMat(A,tint){if(!boards){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');let s=31;const rnd=()=>(s=s*16807%2147483647)/2147483647;
    for(let i=0;i<8;i++){let u=-rnd()*150;while(u<256){const w=130+rnd()*90,v=205+rnd()*42|0;x.fillStyle=`rgb(${v},${v*.97|0},${v*.92|0})`;x.fillRect(u,i*32,w,32);x.fillStyle='rgba(70,40,15,.16)';for(let k=0;k<5;k++)x.fillRect(u,i*32+4+rnd()*25,w,1);x.fillStyle='rgba(40,20,5,.55)';x.fillRect(u,i*32,2,32);u+=w}x.fillRect(0,i*32,256,2)}
    boards=new A.THREE.CanvasTexture(cv);boards.colorSpace=A.THREE.SRGBColorSpace;boards.wrapS=boards.wrapT=A.THREE.RepeatWrapping;boards.repeat.set(.4,.4);boards.anisotropy=4}
  return boardMats[tint]||(boardMats[tint]=new A.THREE.MeshLambertMaterial({map:boards,color:tint}))}
/* Where each building's windows are on the outside, so the ones inside are in the same places. Four sides, split by |: front, right, back,
   left, each seen from outside. A window: metres from the middle of that wall to the right, height of its middle above the ground, width,
   height, the floor it belongs to where its height does not say so, and its shape: a arched, c a low arch, r round, or square. Read off with tools/elev.js, which also draws them over the model. */
export const WIN={'bld-g-shop':'-3.6,1.7,1.4,1.4 3.65,1.7,1.4,1.4||-3.7,1.75,1.4,1.4 3.5,1.75,1.4,1.4|',
  'bld-g-bakery':'-1,2.1,2,1.4a|0,2.05,1.9,1.3|.9,2.05,2,1.4a|0,2.05,1.9,1.3',
  'bld-g-smithy':'-3.25,1.85,1.2,1.2 3.2,1.85,1.2,1.2|0,1.85,1.4,1.2|-3.25,1.85,1.2,1.2 -.05,1.85,1.2,1.2 3.15,1.85,1.2,1.2|0,1.85,1.4,1.2',
  'bld-g-healer':'-3.65,1.95,1.2,1.5a 3.3,1.95,1.2,1.5a||-3.6,1.95,1.2,1.5a 3.3,1.95,1.2,1.5a|',
  'bld-g-home':'-2.74,1.8,1.1,1 2.98,1.8,1.1,1||-2.86,1.8,1.1,1 2.74,1.8,1.1,1|',
  'bld-g-inn':'-3.5,3.4,1.2,1.3,0 3.8,3.4,1.2,1.3,0 -3.5,6.3,1.2,1.3 3.8,6.3,1.2,1.3 .6,3.6,1,1||-3.95,3.4,1.2,1.3,0 -.75,3.6,.9,1 3.45,3.4,1.2,1.3,0 -3.95,6.3,1.2,1.3 3.45,6.3,1.2,1.3|-.1,6,1.3,1.4',
  'bld-g-hall':'0,4.85,1.4,1.2 0,7.25,1.4,1.2|.75,1.8,1.4,1.2 .25,4.95,1.2,1.2 -.7,7.2,1.2,1.2|0,1.8,1.4,1.2 0,4.85,1.4,1.2 0,7.3,1.4,1.2|-.95,1.8,1.4,1.2 .1,4.9,1.4,1.2 .3,7.3,1.4,1.2',
  'bld-e-inn':'-2.1,5.65,1.2,1|0,2,1.7,1 0,5.4,1.6,1.2|2.05,5.65,1.2,1|-.1,2,1.7,1 -.1,5.4,1.6,1.2',
  'bld-e-smithy':'|-1.7,1.7,1.1,.9 .8,1.95,1.1,.9|0,1.9,.9,.9|-.95,1.95,1.1,.9 1.55,1.65,1.1,.9',
  'bld-e-shop':'2.05,1.5,1.6,1.1|.95,1.55,1.8,1.2|-2.1,1.55,1.6,1.1|-1,1.55,1.8,1.2',
  'bld-e-bakery':'-2.85,1.85,1.1,.9r 2.85,1.85,1.1,.9r|.1,1.9,1.5,1r|-2.9,1.9,1,.9r 2.9,1.9,1,.9r|-.2,1.9,1.5,1r',
  'bld-e-library':'-3.35,1.6,1,1.1a 3.2,1.6,1,1.1a -3.35,4.65,1,1.1a 0,4.6,1.5,1.8a 3.2,4.65,1,1.1a 0,7.55,1.1,1.6a|.4,1.6,1,1a .6,4.65,1,1a|-3.35,1.6,1,1.1a 3.2,1.6,1,1.1a -3.35,4.65,1,1.1a 0,4.6,1.5,1.8a 3.2,4.65,1,1.1a 0,7.55,1.1,1.6a|-.4,1.5,1,1.1a -.7,4.65,1,1a',
  'bld-e-healer':'2.65,1.8,1.2,1.1|-2,1.8,1.3,1.1 1.75,1.8,1.3,1.1|-2.65,1.85,1.2,1.1 2.45,1.85,1.2,1.1|-1.95,1.85,1.3,1.1 1.8,1.85,1.3,1.1',
  'bld-e-home':'-2.3,1.7,1.1,.9|.1,1.95,1.3,.8|2.2,1.7,1.1,.9|-.05,1.95,1.3,.8',
  'bld-t-library':'-3.35,2.3,1.1,1.2a -1.3,2.25,1.6,1.4a -3,5.05,1.4,1.4a -.45,5.05,1.8,1.5a 3.25,5,1.4,1.5a|-.3,2.2,1.7,1.4a -.25,5.05,1.7,1.5a|.55,2.25,1.6,1.4a -2.75,5.1,1.5,1.5a -.15,5.1,1.7,1.5a|-.25,2.2,1.7,1.4a -.25,5.1,1.7,1.5a',
  'bld-t-inn':'-2.1,2.3,1.6,1 -2.2,6.2,1.7,1.7r 2.15,6.2,1.7,1.7r|-1.65,2.3,1.5,1.1 1.6,2.3,1.5,1.1|-1.95,2.25,1.7,1.1 2.1,2.25,1.7,1.1 -2.15,6.2,1.7,1.7r 2.2,6.2,1.7,1.7r|-1.7,2.25,1.5,1.1 1.5,2.25,1.5,1.1',
  'bld-t-smithy':'-2.85,1.95,1.5,1.1|.35,1.85,1.5,1.1|-.25,1.95,1.6,1.1 2.75,1.95,1.6,1.1|-.45,1.85,1.5,1.1',
  'bld-t-shop':'.7,1.85,2.2,1.3 3,1.9,1.5,1.2|0,2,2.2,1.2|-3,1.95,1.5,1.2 -.4,1.95,2,1.2 2.5,2.05,1.6,1.2|.05,2.05,2.2,1.2',
  'bld-t-bakery':'-2.85,1.65,1.6,1c 2.8,1.65,1.6,1c|-1.7,1.75,1.9,1.2c 1.15,1.75,1.8,1.2c|-2.85,1.7,1.6,1c 2.8,1.7,1.6,1c|-1.2,1.75,1.6,1.2c 1.65,1.75,1.8,1.2c',
  'bld-t-healer':'-3.35,1.9,1,1.1 3.3,1.9,1,1.1|1.35,2.1,1.3,1.1|-3.4,1.95,1,1.1 3.35,1.95,1,1.1|-1.4,2.1,1.3,1.1',
  'bld-t-home':'-2.55,1.95,1.4,1 2.8,1.95,1.2,1|.25,1.95,1.8,1.1|-2.65,1.95,1.4,1.1 2.6,1.95,1.4,1.1|-.25,1.95,1.7,1.1',
  'bld-l-library':'-2.75,1.15,1,1.1a 2.75,1.15,1,1.1a -3.25,4.3,1,1.8a 0,4.25,3.4,1.7 3.25,4.3,1,1.8a|-3.3,1.15,1,1.1a -1.1,1.15,1,1.1a 1.05,1.15,1,1.1a 3.15,1.15,1,1.1a -3.3,4.3,.9,1.8a -1.15,4.25,1.8,1.7 1.4,4.25,1.2,1.7 3.2,4.3,.9,1.8a|-2.75,1.15,1,1.1a 2.75,1.15,1,1.1a -3.25,4.3,1,1.8a 0,4.25,3.4,1.7 3.25,4.3,1,1.8a|-3.3,1.15,1,1.1a -1.1,1.15,1,1.1a 1.05,1.15,1,1.1a 3.2,1.15,1,1.1a -3.3,4.3,.9,1.8a -1.45,4.25,1.2,1.7 1.1,4.25,1.8,1.7 3.25,4.3,.9,1.8a',
  'bld-l-inn':'2.35,1.85,1.3,1.3 0,6.5,2,2r|-1.55,1.8,1.4,1.2 2.05,1.8,1.4,1.2|-2.5,1.85,1.4,1.2 2.45,1.85,1.4,1.2 0,6.5,2,2r|-2.15,1.85,1.4,1.2 1.45,1.85,1.4,1.2',
  'bld-l-smithy':'2.95,1.75,1.4,.8|.2,1.8,2.1,.8|-3,1.75,1.4,.8 .3,1.8,1.8,.8|.2,1.8,2.1,.8',
  'bld-l-shop':'-3.5,2.45,.9,1.4 3.5,2.45,.9,1.4|0,2.5,1,1.4|-2.6,2.45,1,1.4 2.55,2.45,1,1.4|0,2.4,1,1.4',
  'bld-l-bakery':'-2.35,1.7,1.3,.9c|-.6,2,2.2,1.5a 2.15,1.75,1.2,1c|2.35,1.75,1.2,.9c|-2.2,1.75,1.1,.9c .6,2,2.4,1.5a',
  'bld-l-healer':'-2.6,2.95,1.1,.9 -2.6,1.4,1.1,.8 2.6,2.95,1.1,.9 2.6,1.4,1.1,.8|0,2.95,1.3,.8|-2.35,1.45,1.2,.8 2.2,1.45,1.2,.8|-.05,2.95,1.3,.8',
  'bld-l-home':'-2.9,1.75,1.2,1.3|-1.6,1.75,1.3,1.3 1.55,1.75,1.3,1.3|-2.9,1.75,1.2,1.4 2.7,1.75,1.2,1.4|-1.6,1.75,1.3,1.4 1.5,1.75,1.3,1.4',
  'bld-d-library':'-2.9,1.7,.9,1.1a 3.05,1.7,.9,1.1a -2.8,4.55,.9,1a .2,5.75,1.7,1.9r|.1,1.75,1.8,1.3c -1.55,5.15,1.5,1.4c 2.1,5.15,1.5,1.6c|-3.2,1.65,.9,1.1a -.35,1.65,1.3,1.1a 2.7,1.65,1,1.1a -.5,5.9,1.7,1.9r 2.7,4.5,.9,1a|-.05,1.75,1.7,1.3c -1.9,4.7,1.1,1a 1.75,4.7,1.1,1a',
  'bld-d-inn':'-2.6,1.8,1.3,1.2 2.6,1.8,1.3,1.2 0,4.7,.8,1.3a|-.05,1.8,1.6,1.2 0,5,1.6,1.4|-2.6,1.8,1.3,1.2 0,1.8,2,1.2 2.6,1.8,1.2,1.2 0,4.7,.8,1.3a|0,1.8,1.6,1.2 0,5.05,1.6,1.4',
  'bld-d-smithy':'-3,2.7,1.1,.9 -1.65,3,1,.8 -2.3,1.4,.9,.65|0,1.8,1.2,1c|-1.95,3,1.1,.8 -.45,2.75,1.2,.9 1.6,3,1,.8 2.9,2.75,1,.9 -1.3,1.4,1.1,.65 2.2,1.4,1,.65|0,1.85,1.2,.9c',
  'bld-d-shop':'-2.6,2.2,1.6,1.2|.15,2.15,2.6,1.4|-1.35,2.25,1.8,1.4 2.55,2.25,1.4,1.3|.1,2.2,2.6,1.4',
  'bld-d-bakery':'2.45,2.2,1.1,1.2|.1,2.1,2,1.5a|-2.2,2.1,2,1.5a 1.95,2.1,2,1.5a|-.1,2.1,2,1.5a',
  'bld-d-healer':'-2.6,2.1,1.1,1.4|-1.9,2.15,1.4,1.5a .9,2.85,.6,.6 2.55,2.15,.9,1.3|-2.35,2.1,1.2,1.4 2.55,2.15,1.1,1.4|-2.6,2.1,.9,1.4 -.95,2.75,.6,.7 1.85,2.1,1.3,1.4a',
  'bld-d-home':'-3.05,2.35,.6,1.4 3.05,2.35,.6,1.4|.6,2.15,2.1,1.3|0,2.15,1.6,1.3|-.4,2.15,2,1.3',
  'bld-s-library':'-3.05,1.8,1.1,1.2a 2.95,1.8,1.1,1.2a -2.75,5.15,1.2,1.5a 0,5.3,1.2,1.2a 2.8,5.15,1.2,1.5a|2.1,1.9,1.5,1.1a 1.55,5.15,1.5,1.2a|-3.05,1.8,1.1,1.2a 3,1.8,1.1,1.2a -2.7,5.15,1.2,1.5a 0,5.2,1.2,1.4a 2.75,5.15,1.2,1.5a|-2.15,1.95,1.5,1.2a -1.55,5.1,1.5,1.2a',
  'bld-s-inn':'-2.7,2.05,1.2,1.3 2.7,2.05,1.2,1.3 0,6.5,1.4,1.5|0,2,1.8,1.4|-2.7,2.1,1.2,1.3 2.75,2.1,1.2,1.3 0,6.5,1.4,1.5|0,2.05,1.8,1.4',
  'bld-s-smithy':'-3,2.05,1.4,1.2 2.8,2.05,1.4,1.2|1.7,2.05,1.5,1.2|-3,2.05,1.4,1.2 2.75,2.05,1.4,1.2|-1.8,2.05,1.5,1.2',
  'bld-s-shop':'-2.65,1.75,1.1,1.3 2.65,1.75,1.1,1.3|-.65,1.8,1.3,1.3 2.25,1.8,1.3,1.3|-2.7,1.75,1.1,1.4 2.65,1.75,1.1,1.4|-1.7,1.8,1.1,1.4 .6,1.8,1.3,1.4',
  'bld-s-bakery':'-3,2.05,1.5,1.4 2.75,2.05,1.5,1.4|-1.65,2.1,1.5,1.4 1.9,2.1,1.5,1.4|-2.75,2,1.5,1.4 0,2.05,2.3,1.4 2.9,2,1.5,1.4|-2,2.1,1.5,1.4 1.65,2.1,1.5,1.4',
  'bld-s-healer':'-2.75,1.8,1.2,1.1c 2.75,1.8,1.2,1.1c|-1.4,1.85,1.2,1.1c 1.3,1.85,1.2,1.1c|-2.75,1.75,1.2,1.1c 2.7,1.75,1.2,1.1c|-1.35,1.8,1.2,1.1c 1.3,1.8,1.2,1.1c',
  'bld-s-home':'-3,2,1.2,1.4 3,2,1.2,1.4|1.55,2,1.5,1.4|-3,2,1.2,1.4 2.95,2,1.2,1.4|-1.6,2,1.5,1.4 1.6,2,1.5,1.4',
  'bld-a-library':'-3.1,2,1.1,1.5 3.05,2,1.1,1.5 -2.9,5.1,1.1,1.8c 0,5.25,1.3,1.8 2.9,5.1,1.1,1.8c|1.9,2,1.3,1.5 2,5.05,1.1,1.8c|-3.1,1.9,1.1,1.5 3.05,1.9,1.1,1.5 -2.9,5.15,1.1,1.8c 0,5.25,1.3,1.8 2.85,5.15,1.1,1.8c|-1.95,1.9,1.3,1.5 -1.95,5.1,1.2,1.8c',
  'bld-a-inn':'-3.05,1.75,1.4,1.2 3,1.75,1.4,1.2 -3.05,4.75,1.4,1.2 3,4.75,1.4,1.2|1.4,1.75,1.5,1.2 .75,4.8,1.5,1.2|-2.9,1.7,1.4,1.2 3,1.7,1.4,1.2 -2.95,4.75,1.4,1.2 3,4.75,1.4,1.2|-1.45,1.7,1.5,1.2 -.8,4.75,1.5,1.2',
  'bld-a-smithy':'-2.55,2.1,1.4,1.4 2.75,2.1,1.4,1.4|-1.75,2.1,1.6,1.4 1.7,2.1,1.6,1.4|-2.8,2.05,1.4,1.4 2.5,2.05,1.4,1.4|-1.75,2.05,1.6,1.4 1.7,2.05,1.6,1.4',
  'bld-a-shop':'-2.65,2.5,1.3,1 -2.65,1.2,1.3,1 3.05,2.5,1.4,1 3.05,1.15,1.4,1|.95,2.7,1.7,1 .95,1.25,1.7,1|-3.05,2.55,1.2,1 -3.05,1.2,1.2,1 2.6,2.55,1.3,1 2.6,1.2,1.3,1|-1.05,2.7,1.7,1 -1.05,1.25,1.7,1',
  'bld-a-bakery':'-2.65,2.4,1.1,1c 2.55,2.4,1.1,1c|-1.25,2.45,1.2,1.1c 1.35,2.5,1.2,1.1c|-2.65,2.4,1.1,1c .2,2.4,1.6,1.1c 2.6,2.4,1.1,1c|-1.4,2.45,1.3,1.1c 1.15,2.45,1.3,1.1c',
  'bld-a-healer':'-2.75,2.3,1.3,.9 -2.75,1.05,1.3,.9 2.8,2.3,1.3,.9 2.8,1.05,1.3,.9|-1.45,2.4,1.1,.9 -1.45,1.1,1.1,.9 .45,2.4,1.1,.9 .45,1.1,1.1,.9 2.65,2.35,1.1,.9|-2.85,2.3,1.3,.9 -2.9,1.05,1.3,.9 -.05,2.3,1,.9 -.05,1.05,1,.9 2.8,2.3,1.3,.9 2.8,1.05,1.3,.9|-2.7,2.35,1.1,.9 -.5,2.45,1.1,.9 -.5,1.1,1.1,.9 1.4,2.45,1.1,.9 1.4,1.1,1.1,.9',
  'bld-a-home':'-2.15,1.8,1.4,1.5|-1.3,1.8,1.5,1.4 2.1,1.8,1.5,1.4|2.05,1.75,1.4,1.5c|-2.1,1.8,1.5,1.4 1.3,1.8,1.5,1.4'};
// the windows of one side of floor k, moved only as far as the room's own walls, floor and ceiling ask for. top: how high the room is
export function windowsOf(k,side,floor,hw,top){const H=HOUSES[k],lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  return(WIN[k]||'').split('|')[side].split(' ').filter(Boolean).map(q=>{const[,n,shape]=q.match(/^(.*?)([acr]?)$/),[u,y,w,h,f=Math.min(H.floors-1,Math.floor(y/STOREY))]=n.split(',').map(Number);return{u,y,w,h,f,shape}})
    .filter(q=>q.f===floor).map(({u,y,w,h,shape})=>[lim(u,w/2+.08-hw,hw-w/2-.08),lim(y-floor*STOREY,.5+h/2,top-.26-h/2),w,h,shape])}
// one window, in the shape it has outside: a wooden frame with a sill, sky behind it and bars across. a: arched, c: a low arch, r: round
// the sky behind the windows of each land, from the sill up: the land's own sky (realm-mood.js) with the light of its horizon below
const PANE_SKY={g:['#fff3cf','#bfe6ff'],e:['#e3a27c','#b0705a'],t:['#e8f7ee','#86d6ee'],l:['#fff2cc','#f2dca6'],d:['#8d84b3','#625c80'],s:['#f1f6fa','#cfdeea'],a:['#efd6b0','#cba882']};
const paneGeos={};
function paneOf(A,w,h,shape='',reg='g'){const{THREE}=A,id=[w,h,shape,reg].join(),V2=(x,y)=>new THREE.Vector2(x,y);if(!paneGeos[id]){const P=[],C=[],col=c=>new THREE.Color(c),[lo,hi]=(PANE_SKY[reg]||PANE_SKY.g).map(col);
    const rise=e=>shape==='a'?Math.min(w/2,h*.45)-e:shape==='c'?h*.16:0,line=e=>{const x=w/2-e,y=h/2-e,r=rise(e),p=[];if(shape==='r'){for(let i=0;i<28;i++)p.push(V2(Math.cos(i*Math.PI/14)*x,Math.sin(i*Math.PI/14)*y));return p}
      p.push(V2(-x,-y),V2(x,-y));if(!r)p.push(V2(x,y),V2(-x,y));else for(let i=0;i<=16;i++)p.push(V2(Math.cos(i*Math.PI/16)*x,y-r+Math.sin(i*Math.PI/16)*r));return p};
    const put=(pts,z,c)=>{const g=new THREE.ShapeGeometry(new THREE.Shape(pts)).toNonIndexed().attributes.position;for(let i=0;i<g.count;i++){P.push(g.getX(i),g.getY(i),z);const k=c||lo.clone().lerp(hi,g.getY(i)/h+.5);C.push(k.r,k.g,k.b)}},box=(x0,x1,y0,y1,z,c)=>put([V2(x0,y0),V2(x1,y0),V2(x1,y1),V2(x0,y1)],z,c);
    const e=.1,X=w/2-e,Y=h/2-e,r=rise(e),at=x=>shape==='r'?Y*Math.sqrt(1-(x/X)**2):r?Y-r+r*Math.sqrt(1-(x/X)**2):Y,n=Math.max(2,Math.round(w/h*1.8)),bar=col('#7d5735'),mid=shape==='a'?Math.min(0,Y-r):0;
    put(line(0),0,col('#6f4c30'));put(line(.03),.006,col('#93693f'));put(line(e),.012);
    for(let i=1;i<n;i++){const x=-X+2*X*i/n,t=at(x);box(x-.03,x+.03,shape==='r'?-t:-Y,t,.018,bar)}box(-X,X,mid-.03,mid+.03,.018,bar);
    if(shape!=='r')box(-w/2-.05,w/2+.05,-h/2-.06,-h/2+.06,.024,col('#a87a4c'));
    const g=paneGeos[id]=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3))}
  return new THREE.Mesh(paneGeos[id],pane||(pane=new THREE.MeshBasicMaterial({vertexColors:true})))}
// the oldest houses, which stand nowhere now: windows evenly along a wall that reaches hw to each side, except where skip says so
function windowsOn(A,hw,skip,put){if(hw<.75)return;const n=Math.max(1,Math.floor(hw*2/2.6));for(let j=0;j<n;j++){const u=(j+.5)*2*hw/n-hw;if(!skip(u))put(paneOf(A,1.15,1.3),u)}}
function buildFloors(A,q,only){const{THREE}=A,H=HOUSES[q.k],g=new THREE.Group(),door=new THREE.Group(),[pw,c]=PAINT[q.n.reg]||PAINT.g,[X,W,T]=H.door,[rw,rd]=H.room,one=H.floors<2,top=one?Math.max(2.9,T+.35):STOREY,levels=[];
  const flights=(H.stairs||[]).map(flight),hole=f=>{const u=f.a[f.along],v=f.b[f.along],o=f.a[1-f.along],x0=f.along?o-f.w/2:Math.min(u,v),x1=f.along?o+f.w/2:Math.max(u,v),z0=f.along?Math.min(u,v):o-f.w/2,z1=f.along?Math.max(u,v):o+f.w/2;return[Math.max(-rw,x0),Math.min(rw,x1),Math.max(-rd,z0),Math.min(rd,z1)]};
  const slab=(f,e=0)=>{const S=new THREE.Shape([[-rw-e,-rd-e],[rw+e,-rd-e],[rw+e,rd+e],[-rw-e,rd+e]].map(p=>new THREE.Vector2(p[0],-p[1])));if(f){const[a,b,m,n]=hole(f);S.holes.push(new THREE.Path([[a,m],[b,m],[b,n],[a,n]].map(p=>new THREE.Vector2(p[0],-p[1]))))}return new THREE.ShapeGeometry(S).rotateX(-Math.PI/2)};
  if(only!=='door')for(let k=0;k<H.floors;k++){const L=new THREE.Group(),skirt=new THREE.Group(),P=[],N=[],U=[],SP=[];L.position.y=k*STOREY;L.add(skirt);skirt.visible=false;
    const add=(geo,m,y,to)=>{const o=new THREE.Mesh(geo,m);o.position.y=y||0;o.receiveShadow=true;(to||L).add(o);return o};
    walls(H,1).forEach(([x,z,hw,a],i)=>{const S=new THREE.Shape([[-hw,0],[hw,0],[hw,top],[-hw,top]].map(p=>new THREE.Vector2(...p)));if(!i&&!k)S.holes.push(archway(new THREE.Path(),X,W+.05,T+.05));if(i===2&&!k&&H.back)S.holes.push(archway(new THREE.Path(),H.back[0],H.back[1]+.05,H.back[2]+.05));
      const geo=new THREE.ShapeGeometry(S,8);turn(geo);const f=geo.toNonIndexed().rotateY(a).translate(x,0,z),fp=f.attributes.position,fu=f.attributes.uv;P.push(...fp.array);N.push(...f.attributes.normal.array);for(let n=0;n<fp.count;n++)U.push(fu.getX(n)/4,fp.getY(n)/top);
      SP.push(new THREE.PlaneGeometry(hw*2+.2,top).translate(0,top/2,.1).rotateY(a).translate(x,0,z));
      const cs=Math.cos(a),sn=Math.sin(a);for(const[u,y,w,h,sh]of windowsOf(q.k,i,k,hw,top)){const m=paneOf(A,w,h,sh,q.n.reg);m.rotation.y=a+Math.PI;m.position.set(x+u*cs-sn*.03,y,z-u*sn-cs*.03);L.add(m)}});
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
  // the way in: a wooden arch through the wall, a stone threshold and the door
  // beams along the foot of the sides and the back, in a house whose own are torn there
  if(H.beam)for(const[w,l,x,z]of[[.3,H.d*2-.7,H.w-.15,-.35],[.3,H.d*2-.7,.15-H.w,-.35],[H.w*2,.3,0,.15-H.d]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.54,l),A.mat(H.beam));m.position.set(x,.16,z);m.castShadow=m.receiveShadow=true;door.add(m)}
  if(H.curb)for(const e of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(1.35,.16,.5),A.mat(H.curb));m.position.set(X+e*(W+.76),.01,H.d+.02);m.receiveShadow=true;door.add(m)}
  entrance(A,g,door,X,W,T,rd,H.d-rd+.14+(H.lip||0),'#c08a58');
  const leaves=[];if(only!=='room')leaves.push(leaf(A,door,q));
  // the back door is made the same way, in groups turned half round
  if(H.back){const[u,w,t,lip]=H.back,gb=new THREE.Group(),db=new THREE.Group();gb.rotation.y=db.rotation.y=Math.PI;g.add(gb);door.add(db);entrance(A,gb,db,u,w,t,rd,H.d-rd+.14+lip,'#c08a58');if(only!=='room')leaves.push(leaf(A,db,q,H.back))}
  if(only!=='room')signPost(A,door,q);return{g,door,levels,leaves}}
