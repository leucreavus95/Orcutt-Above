"use strict";
// the ground colours of each region, for the 3D world: low land, high land, cliff edge, beach, name label
const RL_LAND={
 g:{lo:'#4f7a3a',hi:'#9cbf63',edge:'#3a5a2a',beach:'#d9c98f',label:'#f4f1dc'},
 e:{lo:'#4a2a22',hi:'#9a5a3a',edge:'#2a1410',beach:'#5a4a44',label:'#ffd8b8'},
 t:{lo:'#3f7a6a',hi:'#a9d4b0',edge:'#2a5a52',beach:'#e8dcae',label:'#eafcff'},
 l:{lo:'#a99a6a',hi:'#f4ead0',edge:'#7a6a3a',beach:'#f4ecd0',label:'#fff8e0'},
 d:{lo:'#2e2440',hi:'#6a5a8a',edge:'#1a1428',beach:'#4a4058',label:'#e6dcff'},
 s:{lo:'#c4d3df',hi:'#f6fbff',edge:'#6a8296',beach:'#dfe9f0',label:'#ffffff'},
 a:{lo:'#6a5a4a',hi:'#c9b896',edge:'#3a2e22',beach:'#d8c8a0',label:'#fff4dc'},
};
