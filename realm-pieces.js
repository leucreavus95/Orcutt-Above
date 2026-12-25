/* ================================================================
   PIECES: the labyrinth entrances, the lookout tower, the lair
   of every boss, the banners at a stronghold, one great landmark in
   every land, what stands about in the villages, and the docks.
   Used by realm3d.html. All of them are Tripo models in metres that
   face +z (tools/piece.mjs in the project files makes them).
   Their places come from tools/place-pieces.js, which keeps them off
   roads and walkways and away from doors, chests, trees and rocks.
   ================================================================ */
// R: how much room a piece needs round it. solid: boxes nobody walks through, [x, z, width, depth] in metres
export const SIZE={
  'ent-g':{solid:[[0.25,-2,3.9,2.4],[-2,0,0.4,5.4],[2.5,-0.25,0.4,4.9],[-2.5,-0.25,0.4,3.9],[3,-0.5,0.4,3.4],[-3,-0.25,0.4,2.9],[3.5,-0.5,0.4,2.4],[-3.5,-0.25,0.4,0.9],[-1,0.75,1.4,2.9],[1.25,0.5,1.9,2.4],[1.5,2,1.4,0.4]]},
  'ent-e':{solid:[[-0.25,-1.75,0.9,2.9],[-1.75,0,1.9,5.4],[1.5,-1.5,2.4,2.4],[3.25,-1,0.9,1.4],[-3.25,-0.75,0.9,0.9],[-3,0.75,0.4,1.9],[1.75,1,1.9,2.4],[3,0.5,0.4,1.4],[-3.5,0.75,0.4,0.9],[3.5,0.75,0.4,0.9],[2,2.5,1.4,0.4]]},
  'ent-t':{solid:[[0.75,-1,2.9,6.4],[-1.25,0,0.9,7.4],[2.5,-0.75,0.4,5.9],[-2.25,0,0.9,6.4],[3.25,-1.25,0.9,3.9],[4,-1.5,0.4,2.4],[-3,0.5,0.4,5.4],[-3.5,0,0.4,3.4],[-4,0,0.4,1.4],[3,1.25,0.4,0.9],[0.25,3,1.9,1.4],[-0.25,4,1.9,0.4]]},
  'ent-l':{solid:[[0,-0.25,6.4,5.9],[-3.5,0,0.4,3.4],[3.5,0.5,0.4,4.4],[-1.75,3,2.9,0.4],[1.75,3,2.9,0.4]]},
  'ent-d':{solid:[[-3.5,-1,0.4,4.4],[-4,-0.75,0.4,3.9],[-2.75,-0.75,0.9,3.9],[3.5,-1,0.4,3.4],[-1.75,0,0.9,4.4],[2.75,0,0.9,4.4],[4,-1.75,0.4,0.9],[1.75,0.5,0.9,4.4],[-1,0.75,0.4,1.9],[1,1,0.4,2.4],[4,0.25,0.4,0.9],[-2.5,2,0.4,1.4],[-3,2.25,0.4,0.9],[0,-1.4,2.8,2.2]]},   // the last one: its hollow is only as deep as the dark in it
  'ent-s':{solid:[[-1.75,-1.5,4.9,4.4],[2.5,-1.75,3.4,2.9],[1.75,1.5,1.9,3.4],[3.25,0.25,0.9,0.9],[-3,1.75,2.4,1.9],[-1,1.25,1.4,0.9],[0.5,1.25,0.4,0.9],[0.5,3,0.4,1.4],[-2.5,3,1.4,0.4],[1.25,3.5,0.9,0.4]]},
  'ent-a':{solid:[[-1,-0.5,0.4,5.4],[0.5,-0.75,0.4,4.9],[-1.5,0.25,0.4,5.9],[-0.25,-2.5,0.9,0.4],[1.25,-2,0.9,1.4],[-2.5,-0.25,1.4,3.9],[-3.5,-0.25,0.4,1.9],[1,0.5,0.4,3.4],[2.25,1.25,1.9,2.9],[3.5,1,0.4,1.4],[-2.25,2.5,0.9,1.4],[1.75,3,0.9,0.4]]},
  'lm-g':{R:5.3,solid:[[-0.5,-0.25,1.4,9.9],[2.25,-1,0.9,8.4],[-1.75,-0.5,0.9,8.4],[1,-0.75,1.4,7.9],[3,-0.75,0.4,7.9],[-2.5,-0.75,0.4,6.9],[-3.25,-1.5,0.9,4.4],[3.5,0,0.4,7.4],[-4,-2,0.4,2.4],[-4.5,-2.25,0.4,0.9],[4,2,0.4,3.4],[-3,1.25,0.4,0.9],[4.5,2.75,0.4,0.9],[0.75,3.5,0.9,0.4],[-1.5,4.25,0.4,0.9],[-0.75,5,0.9,0.4]]},
  'lm-e':{R:5.2,solid:[[-2.25,-2.25,1.9,4.9],[3,-2.5,1.4,4.4],[0.5,-0.5,3.4,7.4],[4,-2.5,0.4,3.4],[-3.5,-3,0.4,1.4],[-3.75,0.5,0.9,2.4],[2.75,0,0.9,0.4],[-4.5,0.75,0.4,0.9],[-2.5,0.75,1.4,0.9],[3.25,1.5,1.9,1.4],[3,2.75,1.4,0.9],[-1.75,3.5,0.9,1.4],[-0.25,3.75,1.9,0.9],[1.25,3.5,0.9,0.4],[-1.25,4.5,0.9,0.4]]},
  'lm-t':{R:5.3,solid:[[0,-0.25,0.4,8.9],[1.75,-1.25,0.9,6.9],[-1.25,-0.5,1.9,7.4],[0.75,-0.25,0.9,7.9],[2.5,-1.25,0.4,3.9],[-2.5,-0.25,0.4,4.9],[1.5,2.75,0.4,0.9],[-1,3.5,1.4,0.4]]},
  'lm-l':{R:4.6,solid:[[0.25,0,3.9,4.4],[-2,0,0.4,3.4],[2.5,0,0.4,3.4]]},
  'lm-d':{R:5,solid:[[-0.5,0.5,1.4,6.4],[1.5,0,1.4,5.4],[-2,0.25,1.4,4.9],[0.5,0.75,0.4,5.9],[3,0.25,1.4,4.9],[-3,0.75,0.4,3.9],[-3.5,0.25,0.4,1.9],[4,1.25,0.4,1.9],[4.5,1.75,0.4,0.9],[-1.5,3.25,0.4,0.9],[1.25,3.25,0.9,0.9],[2.75,3,0.9,0.4]]},
  'lm-s':{R:5.2,solid:[[0,-1,3,7],[0,4,1.4,2.2]]},
  'lm-a':{R:4.7,solid:[[-2,0,1.4,5.4],[-3.25,0,0.9,4.4],[-0.75,0,0.9,4.4],[-4,0,0.4,3.4],[0,0,0.4,3.4],[2.5,0.25,2.4,3.9],[0.75,0.5,0.9,3.4],[-4.5,0,0.4,1.4],[4.25,-0.25,0.9,0.9],[4,1.25,0.4,1.9]]},
  'pc-well':{R:1.15,solid:[[0,0,1.8,1.8],[0,0,2.1,1]]},
  'pc-cart':{R:1.05,solid:[[0,0,1.6,.95]]},
  'pc-barrels':{R:1.25,solid:[[0,0,1.6,1.9]]},
  'pc-woodpile':{R:1.25,solid:[[0,0,1.6,1.9]]},
  'pc-flowerbed':{R:1,solid:[[0,0,1.9,.8]]},
  'pc-fence':{R:1.1,w:2.15,solid:[[0,0,2.2,.3]]},
  'pc-rowboat':{R:1.7,solid:[[0,0,1.6,3.2]]},
  'maze-tablet':{R:.8,solid:[[0,0,1,.8]]},stone:{R:.7,solid:[[0,0,.8,.7]]},'camp-haystack':{R:1.2,solid:[[0,0,1.5,1.5]]},'camp-hay':{R:2.3,solid:[[0,0,4.4,1.1]]},'camp-scarecrow':{R:.7,solid:[[0,0,.4,.4]]},'camp-scareblue':{R:.7,solid:[[0,0,.4,.4]]},
  'camp-fallenlog':{R:2.4,solid:[[0,0,4.4,1.1]]},'camp-stumpbare':{R:.6,solid:[[0,0,.6,.6]]},'root-broken':{R:.6,solid:[[0,0,.5,.5]]},
  'camp-dragonskull':{R:1.7,solid:[[0,0,2.4,2.6]]},'maze-e-coal':{R:1.2,solid:[[0,0,1.7,1.7]]},burnt:{R:.4,solid:[[0,0,.35,.35]]},'camp-upboat':{R:1.7,solid:[[0,0,1.7,3]]},'maze-t-coral':{R:.5,solid:[[0,0,.8,.8]]},'camp-mast':{R:3.1,solid:[[0,0,1,5.6]]},
  'camp-netrack':{R:1.3,solid:[[0,0,2.4,.6]]},'camp-diver':{R:1,solid:[[0,0,1.4,1.4]]},column:{R:.3,solid:[[0,0,.36,.36]]},crystal:{R:.45,solid:[[0,0,.6,.6]]},'camp-choirbench':{R:1.4,solid:[[0,0,2.6,.9]]},'camp-grave':{R:.9,solid:[[0,0,1.4,.8]]},
  mushroom:{R:.4,solid:[[0,0,.3,.3]]},'camp-hush':{R:.7,solid:[[0,0,.9,.9]]},'maze-s-snowrock':{R:.8,solid:[[0,0,1.2,1.2]]},'camp-snowman':{R:.9,solid:[[0,0,1.2,1.2]]},'camp-icespike':{R:.45,solid:[[0,0,.6,.6]]},
  'camp-iceblocks':{R:.9,solid:[[0,0,1.5,1]]},'camp-ribboncairn':{R:.6,solid:[[0,0,.9,.9]]},'camp-bookheap':{R:.9,solid:[[0,0,1.1,1.4]]},'camp-lectern':{R:.7,solid:[[0,0,1,.8]]},'camp-globe':{R:.8,solid:[[0,0,1.1,1.1]]}};
// [piece, x and z from the middle of the village, turn]. The well is the middle of the square, turned to the stall (STALL_AT in realm3d.html)
export const DRESS={
  g0:[['pc-well',0,0,.24],['pc-flowerbed',2.55,-9.84,6.5],['pc-barrels',-14.26,-16.41,4.93],['pc-barrels',15.65,-3.2,-1.57],['pc-cart',2.54,-24.27,8.07],['pc-woodpile',31.91,-8.55,3.14],['pc-woodpile',15.65,0.66,-1.57]],
  e2:[['pc-well',0,0,1.27],['pc-flowerbed',-10.01,-2.88,7.96],['pc-flowerbed',-20.61,16.51,8.44],['pc-flowerbed',-8.71,-8.94,6.58],['pc-barrels',-24.61,-12.49,9.53],['pc-barrels',9.71,15.73,1.27],['pc-cart',0.15,10.18,2.84],['pc-woodpile',23.8,-4.62,7.17],['pc-woodpile',-36.75,15.7,10.01]],
  t1:[['pc-well',0,0,5.04],['pc-flowerbed',7.63,17.05,4.33],['pc-flowerbed',-6.36,-10.42,7.26],['pc-flowerbed',25.45,-4.76,4.21],['pc-barrels',-24,-7.35,5.69],['pc-barrels',-7.69,12.78,7.94],['pc-cart',-18.21,1.9,9.51],['pc-woodpile',15.07,-14.1,3.54],['pc-woodpile',30.29,-3.65,2.64]],
  l2:[['pc-well',0,0,3.39],['pc-flowerbed',-11.88,6.12,7.45],['pc-flowerbed',7.22,24.05,2.74],['pc-flowerbed',8.12,8.67,3.53],['pc-barrels',-24.55,4.47,5.88],['pc-barrels',-7.62,-13.39,5.61],['pc-cart',0.34,-24.44,8.75],['pc-woodpile',22.56,-5.34,7.85],['pc-woodpile',5.4,31.79,1.17]],
  d1:[['pc-well',0,0,0.84],['pc-flowerbed',-5.19,-24.28,7.17],['pc-flowerbed',-10.81,2.85,7.85],['pc-flowerbed',7.84,9.2,3.44],['pc-barrels',-18.53,7,6.28],['pc-barrels',22.34,10.74,4.89],['pc-cart',6.7,-17.03,7.85],['pc-woodpile',-2.06,-23.26,9.42],['pc-woodpile',-35.02,-15.21,10.1]],
  s2:[['pc-well',0,0,1.78],['pc-flowerbed',-0.19,-27.59,6.48],['pc-flowerbed',-1.21,-11.91,6.77],['pc-flowerbed',-23.11,-15.2,7.07],['pc-barrels',-0.99,-17.63,8.34],['pc-barrels',5.89,-21.16,4.43],['pc-cart',17.35,-9.05,7.57],['pc-woodpile',-23.32,-0.7,9.72],['pc-woodpile',-21.62,-31.43,8.64]],
  a2:[['pc-well',0,0,0.91],['pc-flowerbed',-14.24,20.83,9.03],['pc-flowerbed',-0.83,-21.43,5.48],['pc-flowerbed',8.97,-31.93,4.99],['pc-barrels',4.64,11.34,9.33],['pc-barrels',8.4,-20.7,5.89],['pc-cart',5.31,16.42,7.76],['pc-woodpile',2.04,23.55,12.47],['pc-woodpile',10.58,-35.53,3.42]]};
// one landmark in each land: [x, z, turn]
export const MARKS={'g':[-135.5,136,-0.61],'e':[109.05,92.13,-0.61],'t':[-161.41,10,2.76],'l':[147.5,7,-.53],'d':[-169.69,-133.14,2.51],'s':[7.72,-142.14,-3.08],'a':[63.46,-16.63,0.37]};
/* What stands at the edges of the meadows where the walking bosses stop and fight (stops in realm-roamrules.js). Greenhollow has a ring of old stones,
   a hay field and a fallen wood. Off their walks, the roads and the races, and never inside a meadow, because a boss needs that room: [piece, x, z, turn, size] */
const FIELDS=[
  ['maze-tablet',-77.2,102.6,5.06,2.1],['maze-tablet',-79.5,98.6,5.46,1.7],['maze-tablet',-95.6,93.4,6.43,1.8],['stone',-98.6,93.9,7.12,2.2],['maze-tablet',-101.1,95.1,6.89,2.3],['maze-tablet',-103.7,96.7,7.21,1.9],['maze-tablet',-105.3,99.4,7.20,2.2],['stone',-107.1,101.6,9.45,1.8],['maze-tablet',-107.0,103.7,7.57,1.8],['maze-tablet',-87.4,126.4,3.49,2],['stone',-83.8,125.7,4.58,2.3],
  ['camp-haystack',-126.6,124.6,3.76,1.25],['camp-haystack',-123.7,123.0,5.65,1],['camp-scarecrow',-119.8,119.8,3.94,1.1],['camp-hay',-149.5,112.4,8.20,1],['pc-cart',-147.2,116.8,9.28,1.15],['camp-haystack',-144.3,121.2,9.67,1.35],['camp-scareblue',-140.2,123.4,8.94,1.1],['camp-hay',-136.4,125.5,9.08,1],
  ['camp-fallenlog',-30.5,132.1,5.00,1.2],['camp-stumpbare',-32.1,127.9,5.18,1.7],['camp-fallenlog',-35.1,123.4,5.39,1.35],['camp-stumpbare',-40.0,121.0,7.99,1.5],['stone',-57.5,135.2,8.94,2],['root-broken',-56.0,139.9,8.81,2.2],['stone',-52.0,145.5,11.81,2.4],['root-broken',-42.1,147.7,5.28,1.9],
  // the walking bosses' meadows in the other six lands, a few pieces each
  ['camp-dragonskull',98.2,154.2,3.32,0.8],['maze-e-coal',111.6,131.4,5.90,1],['burnt',105.0,127.0,7.02,2.6],['maze-e-coal',94.7,155.6,10.99,0.8],['burnt',162.3,148.5,4.19,2.4],['maze-e-coal',143.5,131.4,7.39,1],['burnt',156.3,130.7,7.85,2.2],['camp-dragonskull',180.8,108.0,6.22,0.7],['maze-e-coal',167.5,112.5,8.07,1],['burnt',164.4,125.4,8.72,2.5],
  ['camp-upboat',-167.7,-11.3,4.95,1],['maze-t-coral',-161.7,-18.4,4.28,2.2],['camp-mast',-181.2,-44.2,7.76,0.9],['maze-t-coral',-191.1,-39.1,9.07,2.6],['camp-netrack',-196.5,-26.0,7.85,1.1],['maze-t-coral',-142.8,-63.4,6.59,2.4],['camp-netrack',-149.7,-67.0,6.02,1.1],['camp-upboat',-160.7,-67.0,7.43,1],['maze-t-coral',-171.8,-54.3,10.59,2],['maze-t-coral',-78.5,-56.4,4.86,2.4],['camp-mast',-77.6,-63.4,6.20,0.9],['camp-diver',-98.3,-77.9,6.54,0.9],
  ['column',156.6,-104.8,4.49,2.6],['column',158.3,-109.5,5.54,1.7],['camp-choirbench',154.3,-122.3,5.50,1],['crystal',139.0,-125.6,7.13,2],['column',130.9,-118.1,9.42,2.4],['column',121.2,-83.9,3.40,2.5],['crystal',126.0,-86.4,4.84,1.8],['camp-choirbench',130.3,-98.2,4.89,1],['column',105.9,-99.2,8.29,2],['crystal',98.8,-84.8,5.90,2],['column',83.9,-86.6,7.81,2.4],['camp-choirbench',79.2,-69.8,8.38,1],['column',82.0,-66.4,10.73,1.7],
  ['camp-grave',-36.2,-120.2,4.64,1],['camp-grave',-47.9,-138.3,5.92,1.15],['mushroom',-52.0,-139.0,6.28,2],['camp-grave',-56.3,-138.9,6.69,0.9],['mushroom',-67.5,-117.4,9.20,2.6],['mushroom',-91.4,-86.4,6.01,2.6],['camp-hush',-89.0,-90.0,4.28,1.1],['camp-grave',-117.8,-106.6,7.34,1],['mushroom',-119.9,-92.7,8.62,2.2],['camp-grave',-71.1,-154.3,4.70,1],['mushroom',-91.3,-167.6,7.63,2.4],['camp-grave',-94.9,-165.7,6.99,1.1],['camp-grave',-97.9,-163.0,7.04,0.9],
  ['maze-s-snowrock',63.8,-218.6,3.67,1.4],['camp-snowman',71.0,-225.0,4.28,0.85],['camp-icespike',72.4,-230.6,5.63,2.2],['camp-iceblocks',40.6,-239.2,7.72,1.1],['camp-ribboncairn',7.7,-246.3,7.07,1.6],['camp-icespike',4.9,-242.1,9.42,2.4],['maze-s-snowrock',3.6,-237.3,8.77,1.3],['camp-snowman',4.4,-231.0,8.20,0.85],
  ['camp-bookheap',49.9,-54.1,4.95,1],['camp-lectern',50.3,-58.0,4.80,1],['column',37.0,-68.6,7.46,2.2],['camp-bookheap',26.0,-57.0,9.85,1.1],['camp-globe',-20.6,-9.0,4.19,1],['camp-bookheap',-19.2,-17.1,5.89,1.1],['column',-25.0,-25.4,6.16,2.4],['camp-bookheap',-41.4,-21.0,9.33,0.9],['column',-41.4,-9.0,9.88,1.8],['column',-30.9,-61.7,3.49,2.4],['camp-bookheap',-27.4,-64.0,5.04,1],['camp-lectern',-33.0,-84.6,6.11,1],['camp-bookheap',-38.1,-84.6,8.94,1.15],['column',-46.8,-69.8,9.12,1.7]];
// how deep a landmark stands in the ground, where its foot isn't flat: the ship's keel, the lantern tree's roots, the corners of the leaning books
const SUNK={t:1.1,d:.34,a:.55};
/* The shrine of each land's boss, at the end of a short path that leaves the roads: a paved court, a gate at its front, fires or lamps along the way in,
   and a half ring behind the boss. Only camp and maze models are used.
   way: the direction of its back, in degrees (0 is +z), straight away from where the roads meet.
   parts: [piece, x, z, turn, size, more], seen from the boss, which looks along +z. solid: a box, or the two posts of an arch */
export const LAIRS={
  g:{way:192,parts:[['shrine',0,-6.3,0,5.4],['root-living',-4.1,-5.2,.5,5.6],['root-living',4.1,-5.2,2.4,5.2],['camp-stone',-6.9,-1.6,1.25,1],['camp-stone',6.9,-1.6,-1.25,1],['maze-tablet',-5.9,3.2,.9,1.25],['maze-tablet',5.9,3.2,-.9,1.25],
    ['maze-s-firebowl',-3.7,5.6,0,1,{fire:1.12}],['maze-s-firebowl',3.7,5.6,0,1,{fire:1.12}],['root-living',-3.6,8.9,.2,5.2],['root-living',3.6,8.9,3,5.6]]},
  e:{way:168,parts:[['camp-forgegate',0,-4.6,0,1.35,{arch:2.75,glow:.35}],['camp-basalt',-6,-2.9,.95,1.25],['camp-basalt',6,-2.9,-.95,1.25],['camp-dragonskull',-6.3,1.7,.75,.9],['camp-dragonskull',6.3,1.7,-.75,.9],
    ['maze-s-firebowl',-3.8,5.2,0,1.05,{fire:1.18}],['maze-s-firebowl',3.8,5.2,0,1.05,{fire:1.18}],['camp-bonegate',0,8.7,0,1.45,{arch:3}]]},
  t:{way:126,parts:[['camp-shellgate',0,-5.6,0,1.4,{arch:3.2}],['camp-coral',-5.9,-3.1,.85,1.1],['camp-coral',5.9,-3.1,-.85,1.1],['maze-t-coral',-6.6,.6,2.2,1.9],['maze-t-coral',6.6,.4,1,1.8],
    ['maze-t-shellcup',-4.2,4.6,0,1.35],['maze-t-shellcup',4.2,4.6,0,1.35],['maze-t-coral',-3.7,8.8,.6,2.9],['maze-t-coral',3.7,8.8,3.4,2.9]]},
  l:{way:198,parts:[['camp-wings',0,-4.9,0,1.5],['side-spire',-4.7,-4.3,0,.95],['side-spire',4.7,-4.3,0,.95],['camp-colonnade',-6.7,-.6,1.3,1.05],['camp-colonnade',6.7,-.6,-1.3,1.05],
    ['maze-l-lamp',-4.1,4.9,0,.95,{glow:.25}],['maze-l-lamp',4.1,4.9,0,.95,{glow:.25}],['side-spire',-3.9,8.8,0,.8],['side-spire',3.9,8.8,0,.8]]},
  d:{way:216,parts:[['maze-d-throne',0,-4.7,0,1.75],['camp-tombs',-5,-4,.6,1.1],['camp-tombs',5,-4,-.6,1.1],['camp-hush',-6.5,.2,1.3,1.35],['camp-hush',6.5,.2,-1.3,1.35],['camp-husks',-7.3,3.6,1.4,.8],['camp-husks',7.3,3.6,-1.4,.8],
    ['maze-d-bowl',-3.7,5.2,0,1.35,{fire:1.36}],['maze-d-bowl',3.7,5.2,0,1.35,{fire:1.36}],['side-lamppost',-3.6,8.6,0,1.5,{glow:.2}],['side-lamppost',3.6,8.6,0,1.5,{glow:.2}]]},
  s:{way:354,parts:[['maze-s-maw',0,-6.9,0,2.1],['camp-icespike',-4.6,-5,.5,4.4],['camp-icespike',4.7,-5.1,2,4.8],['camp-icespike',-6.3,-2.9,1.3,3.2],['camp-icespike',6.5,-3,2.7,3.3],['camp-monument',-6.6,1,1.2,.95],['camp-monument',6.6,1,-1.2,.95],
    ['maze-s-firebowl',-3.9,5.2,0,1.05,{fire:1.18}],['maze-s-firebowl',3.9,5.2,0,1.05,{fire:1.18}],['camp-icespike',-3.8,8.9,.4,5],['camp-icespike',3.8,8.9,2.2,5.3]]},
  a:{way:96,parts:[['camp-openbookgate',0,-5,0,1.35,{arch:3.1,deep:2.5}],['camp-shelves',-6.4,-2.6,1,1.05],['camp-shelves',6.4,-2.6,-1,1.05],['camp-globe',-6.4,1.7,.5,1.05],
    ['maze-l-candles',-3.9,5.3,.4,1.1],['maze-l-candles',3.9,5.3,1.9,1.1],['camp-spinegate',0,8.6,0,1.55,{arch:2.5}]]}};
const LAIR_BOX={'camp-basalt':[4.4,1.1],'camp-coral':[4.4,1.1],'maze-t-coral':[.8,.8],'camp-wings':[4.2,1.2],'camp-colonnade':[4.4,.9],'camp-husks':[4.4,.8],'camp-icespike':[.6,.6],'camp-shelves':[4.4,1.1],'camp-bookheap':[1.1,1.4],
  shrine:[.75,.75],'root-living':[.34,.34],'camp-stone':[4.4,1.1],'maze-tablet':[1,.8],'maze-s-firebowl':[1.1,1.1],'camp-dragonskull':[2.4,2.6],'maze-t-shellcup':[.8,.8],'side-spire':[2.2,2.2],'maze-l-lamp':[.9,.9],
  'side-lamppost':[.45,.45],'maze-d-throne':[2.5,1.8],'camp-tombs':[4.4,1.1],'camp-hush':[.9,.9],'maze-d-bowl':[.5,.5],'maze-s-maw':[3.2,3],'camp-monument':[2.2,2.1],'camp-globe':[1.1,1.1],'maze-l-candles':[.8,.8]};
// where a dock leaves the shore: [x, z, the way out to sea]
export const DOCKS=[[-198.15,51.07,5.89],[-203.23,162.13,5.89],[214.04,-7.66,1.37]];
/* The deck of a dock is walked on: a point on it has a height of its own, although there is water under it. */
// a labyrinth entrance whose floor rises toward its back: [how far behind the ring, how high] along the way in, and half its width
const RISE={e:{w:1.1,at:[[.4,0],[.8,.09],[1.7,.1],[2,.13],[2.4,.2],[3.3,.3]]},g:{w:1.6,at:[[.6,0],[1,.06],[1.4,.11],[2,.14]]}};
function rise({x,z,s,c,reg},X,Z){const R=RISE[reg],u=(X-x)*c-(Z-z)*s,v=-(X-x)*s-(Z-z)*c,A=R.at,n=A.length-1;if(Math.abs(u)>R.w||v<A[0][0]||v>A[n][0]+.4)return 0;
  let i=1;while(i<n&&v>A[i][0])i++;const[a,b]=A[i-1],[d,e]=A[i];return b+(e-b)*Math.min(1,(v-a)/(d-a))}
const DECK={w:1.05,from:-1.2,to:6.1,top:2.05};   // the model is 7.3 m long and stands from -1.1, where the shore is as high as the deck, to 6.3
export function deckAt(x,z){for(const d of DOCKS){const dx=x-d[0],dz=z-d[1];if(dx*dx+dz*dz>70)continue;const s=Math.sin(d[2]),c=Math.cos(d[2]),u=dx*s+dz*c,v=dx*c-dz*s;if(u>DECK.from&&u<DECK.to&&Math.abs(v)<DECK.w)return d}return null}
// wood and stone take on a little of the land's own color
const TINT={e:'#c9a59a',d:'#b9a9d2',s:'#d9e4ee',l:'#fff0d8'};

export function makePieces(A){
  const{THREE,scene,prop,propMat,seeThrough,heightAt,solidB,roadDist,later}=A,all=[],rises=[];
  // a model that is already in metres: a group that fills as soon as the file is there. cloth: the color of its cloth
  function bit(name,o={}){const g=new THREE.Group();prop(name,m=>{if(!m)return;for(const k in m){if(k==='map')continue;const q=new THREE.Mesh(m[k],propMat(name,m,k==='cloth'?o.cloth:o.tint,o.glow));q.castShadow=q.receiveShadow=true;g.add(q)}});return g}
  // the solid boxes of a piece that stands at x, z and is turned
  function solid(name,x,z,rot,k=1){const c=Math.cos(rot),s=Math.sin(rot);for(const[a,b,w,d]of SIZE[name].solid)solidB(x+(a*c+b*s)*k,z+(b*c-a*s)*k,w*k,d*k,rot)}
  // stands a piece on the ground, sunk a little where the ground falls away. It loads when the student comes near
  function put(name,x,z,rot,o={}){const g=new THREE.Group(),k=o.size||1,r=(SIZE[name]&&SIZE[name].R||1)*.7*k;let y=1e9;for(let i=0;i<6;i++)y=Math.min(y,heightAt(x+Math.sin(i*1.05)*r,z+Math.cos(i*1.05)*r));
    g.position.set(x,Math.max(y,heightAt(x,z)-.35)-(o.sink||.03),z);g.rotation.y=rot;if(o.tilt)g.rotation.z=o.tilt;scene.add(g);all.push({g,x,z,far:o.far||95});g.scale.setScalar(k);later(x,z,()=>g.add(bit(name,o)));if(SIZE[name]){solid(name,x,z,rot,k);A.room(x,z,SIZE[name].R*k)}return g}
  // the way to turn something behind a place so it keeps off the roads: it stands d behind the middle, and is w wide and l deep.
  // Its front edge is left out, because that is at the middle, where the roads meet
  function turned(x,z,d,w,l){let best=0,bs=-1;for(let i=0;i<32;i++){const a=(i%2?-1:1)*Math.ceil(i/2)*Math.PI/16,c=Math.cos(a),s=Math.sin(a);let m=9;for(const u of[-1,-.5,0,.5,1])for(const v of[.3,.6,1]){const lx=u*w/2,lz=-d+l/2-v*l;m=Math.min(m,roadDist(x+lx*c+lz*s,z-lx*s+lz*c))}m=Math.min(m,3);if(m>bs+.1){bs=m;best=a}}return best}
  return{
    // a labyrinth's way in, behind its ring
    entrance(g,reg,x,z){const k='ent-'+reg,S={g:[4,7.4,7.5],e:[3.3,7.2,6],t:[4.2,8,8],l:[3.6,7.4,6.7],d:[3.2,8.4,5.8],s:[4.1,8,7.6],a:[3.3,7.4,6]}[reg],rot=turned(x,z,...S),q=new THREE.Group();q.rotation.y=rot;q.position.y=-.06;g.add(q);
      const c=Math.cos(rot),s=Math.sin(rot);solid(k,x-S[0]*s,z-S[0]*c,rot);if(RISE[reg])rises.push({x,z,s,c,reg});
      later(x,z,()=>{const m=bit(k,{glow:reg==='e'?.35:reg==='d'?.12:0});m.position.z=-S[0];q.add(m)});
      if(reg==='d'){const dark=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4.2),seeThrough(new THREE.MeshLambertMaterial({color:'#000',emissive:'#0b0612',side:THREE.DoubleSide})));dark.position.set(0,2.1,-S[0]-.4);q.add(dark)}},   // the hollow tree is open at the back. It thins out like the tree, or it hides a student who stands on its other side
    tower(g,x,z){const rot=turned(x,z,4.2,6.6,6.6),q=new THREE.Group();q.rotation.y=rot;g.add(q);later(x,z,()=>{const m=bit('pc-tower',{glow:.18});m.position.set(0,-.05,-4.2);q.add(m)});A.solidC(x-4.2*Math.sin(rot),z-4.2*Math.cos(rot),3.2)},
    // what stands round a boss. Gives the way the boss looks
    lair(g,reg,x,z){const L=LAIRS[reg],rot=(L.way-180)*Math.PI/180,c=Math.cos(rot),s=Math.sin(rot);
      for(const[k,px,pz,r,size,o={}]of L.parts){const lz=pz-2.2,wx=px*c+lz*s,wz=lz*c-px*s,a=rot+r,B=LAIR_BOX[k],box=(u,w,d)=>solidB(x+wx+u*Math.cos(a),z+wz-u*Math.sin(a),w,d,a),q=new THREE.Group();
        if(o.arch)for(const e of[-1,1])box(e*o.arch*size,1.1*size,(o.deep||1.4)*size);else box(0,B[0]*size,B[1]*size);
        let y=1e9;const R=(B?Math.max(...B)/2:3)*size;for(let i=0;i<6;i++)y=Math.min(y,heightAt(x+wx+Math.sin(i*1.05)*R*.8,z+wz+Math.cos(i*1.05)*R*.8));
        q.position.set(wx,Math.max(y,heightAt(x+wx,z+wz)-.5)-g.position.y-.05,wz);q.rotation.y=a;q.scale.setScalar(size);g.add(q);later(x,z,()=>{if(k==='camp-watchlamp'){const t=bit('camp-watchlamptop',{glow:.5});t.position.y=2;q.add(t)}q.add(bit(k,{tint:TINT[reg]===undefined||reg==='d'||reg==='e'?null:TINT[reg],glow:o.glow||0}));if(o.fire){const f=A.makeFire(.42,1.2);f.position.y=o.fire/size;q.add(f)}})}
      return rot},
    // two banners in the color of the land's element, one on each side of a stronghold's gate
    banners(c,color){const ux=Math.sin(c.rot),uz=Math.cos(c.rot),gx=c.x+ux*c.r,gz=c.z+uz*c.r;
      for(const e of[-1,1]){const x=gx+ux*1.5+uz*e*3.1,z=gz+uz*1.5-ux*e*3.1;if(roadDist(x,z)<1)continue;put('pc-banner',x,z,Math.atan2(ux,uz),{cloth:color});A.solidC(x,z,.45)}},
    // everything with a place of its own
    build(){for(const P of A.PADS){for(const[k,x,z,r]of DRESS[P.n.id]||[])put(k,P.x+x,P.z+z,r,{tint:k==='pc-flowerbed'?null:TINT[P.n.reg]})}
      for(const[k,x,z,r,size]of FIELDS)put(k,x,z,r,{size,far:90});
      for(const r in MARKS){if(!MARKS[r])continue;const[x,z,a]=MARKS[r];put('lm-'+r,x,z,a,{far:160,sink:SUNK[r]||.12,tilt:r==='t'?.07:0,glow:r==='e'?.3:r==='d'?.2:0})}
      DOCKS.forEach(([x,z,a],i)=>{const y=dockY(DOCKS[i]),g=new THREE.Group(),s=Math.sin(a),c=Math.cos(a);g.position.set(x,y-DECK.top,z);g.rotation.y=a;scene.add(g);all.push({g,x,z,far:120});
        later(x,z,()=>{const m=bit('pc-dock');m.position.z=2.6;g.add(m);const b=bit('pc-rowboat');b.position.set(2.5,DECK.top-y-.5,4.2);b.rotation.y=.12;g.add(b);g.userData.boat=b})})},
    // how far above the ground (or the sea bed) a dock's deck is
    lift(x,z){const d=deckAt(x,z);if(d)return Math.max(0,dockY(d)-heightAt(x,z));for(const e of rises)if(Math.abs(x-e.x)<5&&Math.abs(z-e.z)<5)return rise(e,x,z);return 0},
    // far away they are not drawn, and the boats rock on the water
    look(me,map){for(const p of all)p.g.visible=map||Math.hypot(p.x-me.x,p.z-me.z)<p.far},
    step(now){for(const p of all){const b=p.g.userData.boat;if(b&&p.g.visible){b.rotation.z=Math.sin(now*.0011+p.x)*.05;b.rotation.x=Math.sin(now*.0008)*.025}}}};
  function dockY(d){return d.y!=null?d.y:d.y=Math.max(.45,heightAt(d[0]-Math.sin(d[2])*1.1,d[1]-Math.cos(d[2])*1.1)+.06)}
}
