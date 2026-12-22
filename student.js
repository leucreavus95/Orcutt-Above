/* The student's avatar on the site: what can be worn, how a look is saved, and the pictures of it.
   The 3D itself is in student3d.js, which is only loaded when a picture or the Locker figure is needed. */

/* ---------- things to wear. d.m is the model in models/student/, d.c its colours by part. Add a line to add an item.
   Hats, glasses and extras can be left off: their free item has no model (m:null). ---------- */
const WEAR=[
 {id:'top-academy-burgundy',slot:'top',name:'Academy jacket',rarity:'common',free:true,d:{m:'academy',c1:'#571f2b',c:{main:'#571f2b',trim:'#e0d2ab'}}},
 {id:'top-academy-navy',slot:'top',name:'Navy academy jacket',rarity:'rare',price:140,d:{m:'academy',c1:'#22345c',c:{main:'#22345c',trim:'#e6dcc0'}}},
 {id:'top-academy-emerald',slot:'top',name:'Emerald academy jacket',rarity:'rare',price:140,d:{m:'academy',c1:'#1d5141',c:{main:'#1d5141',trim:'#e3d6ae'}}},
 {id:'top-academy-plum',slot:'top',name:'Plum academy jacket',rarity:'rare',price:150,d:{m:'academy',c1:'#4a2a5e',c:{main:'#4a2a5e',trim:'#d9cfe2'}}},
 {id:'top-academy-ivory',slot:'top',name:'Ivory academy jacket',rarity:'epic',price:320,lvl:5,d:{m:'academy',c1:'#e9e2d2',c:{main:'#e9e2d2',trim:'#b58b3c'}}},
 {id:'top-academy-onyx',slot:'top',name:'Onyx and gold jacket',rarity:'epic',price:null,d:{m:'academy',c1:'#1f1d24',c:{main:'#1f1d24',trim:'#d9a93a'}}},
 {id:'top-academy-crown',slot:'top',name:'Headmaster gold jacket',rarity:'legendary',price:null,d:{m:'academy',c1:'#c9952b',c:{main:'#c9952b',trim:'#3a1d24'}}},
 {id:'top-tee-white',slot:'top',name:'Plain tee',rarity:'common',free:true,d:{m:'tee',c1:'#ece7dd',c:{main:'#ece7dd',trim:'#c9c1b3'}}},
 {id:'top-tee-black',slot:'top',name:'Black tee',rarity:'common',price:40,d:{m:'tee',c1:'#2b2a31',c:{main:'#2b2a31',trim:'#4b4954'}}},
 {id:'top-tee-sky',slot:'top',name:'Sky tee',rarity:'common',price:40,d:{m:'tee',c1:'#3f8fc4',c:{main:'#3f8fc4',trim:'#e8e2d0'}}},
 {id:'top-tee-red',slot:'top',name:'Red tee',rarity:'common',price:40,d:{m:'tee',c1:'#b8362f',c:{main:'#b8362f',trim:'#efe3cc'}}},
 {id:'top-tee-forest',slot:'top',name:'Forest tee',rarity:'common',price:40,d:{m:'tee',c1:'#3b6b45',c:{main:'#3b6b45',trim:'#dfe3c8'}}},
 {id:'top-tee-sun',slot:'top',name:'Sunny tee',rarity:'common',price:45,d:{m:'tee',c1:'#e3b23c',c:{main:'#e3b23c',trim:'#fbf3dc'}}},
 {id:'top-tee-lilac',slot:'top',name:'Lilac tee',rarity:'common',price:45,d:{m:'tee',c1:'#9a86c9',c:{main:'#9a86c9',trim:'#efeaf7'}}},
 {id:'top-tee-coral',slot:'top',name:'Coral tee',rarity:'common',price:45,d:{m:'tee',c1:'#e2725b',c:{main:'#e2725b',trim:'#fbe6da'}}},
 {id:'top-tee-mint',slot:'top',name:'Mint ringer tee',rarity:'common',price:45,d:{m:'tee',c1:'#e8efe4',c:{main:'#e8efe4',trim:'#3f9f82'}}},
 {id:'top-hoodie-black',slot:'top',name:'Black hoodie',rarity:'common',free:true,d:{m:'hoodie',c1:'#2d2b34',c:{main:'#2d2b34',trim:'#d8d2c4'}}},
 {id:'top-hoodie-cream',slot:'top',name:'Cream hoodie',rarity:'common',price:60,d:{m:'hoodie',c1:'#e6dabf',c:{main:'#e6dabf',trim:'#9b7f55'}}},
 {id:'top-hoodie-caution',slot:'top',name:'Caution hoodie',rarity:'common',price:60,d:{m:'hoodie',c1:'#e8b90f',c:{main:'#e8b90f',trim:'#2a2413'}}},
 {id:'top-hoodie-moss',slot:'top',name:'Moss hoodie',rarity:'common',price:60,d:{m:'hoodie',c1:'#4b5a45',c:{main:'#4b5a45',trim:'#e0d8c4'}}},
 {id:'top-hoodie-royal',slot:'top',name:'Royal hoodie',rarity:'common',price:65,d:{m:'hoodie',c1:'#2c4fa3',c:{main:'#2c4fa3',trim:'#e6e9f2'}}},
 {id:'top-hoodie-rose',slot:'top',name:'Rose hoodie',rarity:'common',price:65,d:{m:'hoodie',c1:'#c9657e',c:{main:'#c9657e',trim:'#fae9e6'}}},
 {id:'top-hoodie-uv',slot:'top',name:'Ultraviolet hoodie',rarity:'rare',price:150,d:{m:'hoodie',c1:'#5a35a8',c:{main:'#5a35a8',trim:'#8ff0e0'}}},
 {id:'top-hoodie-ember',slot:'top',name:'Ember hoodie',rarity:'rare',price:150,d:{m:'hoodie',c1:'#a63a1c',c:{main:'#a63a1c',trim:'#ffc45a'}}},
 {id:'top-hoodie-ghost',slot:'top',name:'Ghost hoodie',rarity:'epic',price:null,d:{m:'hoodie',c1:'#dfe6ea',c:{main:'#dfe6ea',trim:'#6fd6e8'}}},
 {id:'top-sweater-brick',slot:'top',name:'Brick sweater',rarity:'common',price:70,d:{m:'sweater',c1:'#8a3b2e',c:{main:'#8a3b2e',trim:'#ead9b5'}}},
 {id:'top-sweater-pine',slot:'top',name:'Pine sweater',rarity:'common',price:70,d:{m:'sweater',c1:'#2f5a4a',c:{main:'#2f5a4a',trim:'#ecdfc0'}}},
 {id:'top-sweater-ocean',slot:'top',name:'Ocean sweater',rarity:'common',price:70,d:{m:'sweater',c1:'#2b5d80',c:{main:'#2b5d80',trim:'#dbe8ea'}}},
 {id:'top-sweater-honey',slot:'top',name:'Honey sweater',rarity:'common',price:70,d:{m:'sweater',c1:'#c78a2d',c:{main:'#c78a2d',trim:'#5a2f1c'}}},
 {id:'top-sweater-berry',slot:'top',name:'Berry sweater',rarity:'rare',price:130,d:{m:'sweater',c1:'#7a2c55',c:{main:'#7a2c55',trim:'#f3c6d2'}}},
 {id:'top-sweater-snow',slot:'top',name:'Snow day sweater',rarity:'rare',price:130,d:{m:'sweater',c1:'#e4e9ee',c:{main:'#e4e9ee',trim:'#b8362f'}}},
 {id:'top-varsity-navy',slot:'top',name:'Navy varsity jacket',rarity:'rare',price:170,d:{m:'varsity',c1:'#23365c',c:{main:'#23365c',trim:'#e9c46a',sleeve:'#e8e2d0'}}},
 {id:'top-varsity-red',slot:'top',name:'Red varsity jacket',rarity:'rare',price:170,d:{m:'varsity',c1:'#9c2a2a',c:{main:'#9c2a2a',trim:'#f0e6d2',sleeve:'#efe6d3'}}},
 {id:'top-varsity-green',slot:'top',name:'Green varsity jacket',rarity:'rare',price:170,d:{m:'varsity',c1:'#2b5b3f',c:{main:'#2b5b3f',trim:'#e9c46a',sleeve:'#e8e2d0'}}},
 {id:'top-varsity-teal',slot:'top',name:'Teal varsity jacket',rarity:'rare',price:180,d:{m:'varsity',c1:'#1f6d73',c:{main:'#1f6d73',trim:'#f2b84b',sleeve:'#24303b'}}},
 {id:'top-varsity-violet',slot:'top',name:'Violet varsity jacket',rarity:'epic',price:340,lvl:6,d:{m:'varsity',c1:'#54308f',c:{main:'#54308f',trim:'#f2c14e',sleeve:'#1f1c29'}}},
 {id:'top-varsity-champ',slot:'top',name:'Champion varsity jacket',rarity:'legendary',price:null,d:{m:'varsity',c1:'#17161c',c:{main:'#17161c',trim:'#e8b33a',sleeve:'#c9952b'}}},
 {id:'bottom-academy-charcoal',slot:'bottom',name:'Academy trousers',rarity:'common',free:true,d:{m:'academy',c1:'#30343c',c:{main:'#30343c',trim:'#23262d'}}},
 {id:'bottom-academy-navy',slot:'bottom',name:'Navy trousers',rarity:'common',price:50,d:{m:'academy',c1:'#26375a',c:{main:'#26375a',trim:'#1b2741'}}},
 {id:'bottom-academy-khaki',slot:'bottom',name:'Khaki trousers',rarity:'common',price:50,d:{m:'academy',c1:'#a88a5c',c:{main:'#a88a5c',trim:'#86693f'}}},
 {id:'bottom-academy-brown',slot:'bottom',name:'Brown trousers',rarity:'common',price:50,d:{m:'academy',c1:'#5a4030',c:{main:'#5a4030',trim:'#432e22'}}},
 {id:'bottom-academy-ivory',slot:'bottom',name:'Ivory trousers',rarity:'rare',price:120,d:{m:'academy',c1:'#e2dac8',c:{main:'#e2dac8',trim:'#b8a98a'}}},
 {id:'bottom-academy-wine',slot:'bottom',name:'Wine trousers',rarity:'rare',price:120,d:{m:'academy',c1:'#5a2230',c:{main:'#5a2230',trim:'#421722'}}},
 {id:'bottom-shorts-khaki',slot:'bottom',name:'Khaki shorts',rarity:'common',free:true,d:{m:'shorts',c1:'#b08d57',c:{main:'#b08d57',trim:'#8d6f42'}}},
 {id:'bottom-shorts-navy',slot:'bottom',name:'Navy shorts',rarity:'common',price:40,d:{m:'shorts',c1:'#2a3d66',c:{main:'#2a3d66',trim:'#1d2b4a'}}},
 {id:'bottom-shorts-black',slot:'bottom',name:'Black shorts',rarity:'common',price:40,d:{m:'shorts',c1:'#2c2c34',c:{main:'#2c2c34',trim:'#45444f'}}},
 {id:'bottom-shorts-red',slot:'bottom',name:'Red shorts',rarity:'common',price:45,d:{m:'shorts',c1:'#a8332c',c:{main:'#a8332c',trim:'#efe3cc'}}},
 {id:'bottom-shorts-teal',slot:'bottom',name:'Teal shorts',rarity:'common',price:45,d:{m:'shorts',c1:'#2b7f80',c:{main:'#2b7f80',trim:'#e6f0ea'}}},
 {id:'bottom-joggers-black',slot:'bottom',name:'Striped joggers',rarity:'common',price:55,d:{m:'joggers',c1:'#2b2f3a',c:{main:'#2b2f3a',trim:'#e8e2d0'}}},
 {id:'bottom-joggers-grey',slot:'bottom',name:'Grey joggers',rarity:'common',price:55,d:{m:'joggers',c1:'#7f828a',c:{main:'#7f828a',trim:'#3b3d45'}}},
 {id:'bottom-joggers-blue',slot:'bottom',name:'Blue joggers',rarity:'common',price:55,d:{m:'joggers',c1:'#2c4f8f',c:{main:'#2c4f8f',trim:'#f0eee4'}}},
 {id:'bottom-joggers-green',slot:'bottom',name:'Green joggers',rarity:'common',price:55,d:{m:'joggers',c1:'#33553f',c:{main:'#33553f',trim:'#e3c46a'}}},
 {id:'bottom-joggers-uv',slot:'bottom',name:'Ultraviolet joggers',rarity:'rare',price:130,d:{m:'joggers',c1:'#3a2572',c:{main:'#3a2572',trim:'#8ff0e0'}}},
 {id:'bottom-joggers-gold',slot:'bottom',name:'Gold stripe joggers',rarity:'epic',price:null,d:{m:'joggers',c1:'#1f1d24',c:{main:'#1f1d24',trim:'#d9a93a'}}},
 {id:'shoes-academy-brown',slot:'shoes',name:'Academy boots',rarity:'common',free:true,d:{m:'academy',c1:'#3a2a24',c:{main:'#3a2a24',sole:'#e0d2ab',lace:'#1d1512'}}},
 {id:'shoes-academy-tan',slot:'shoes',name:'Tan boots',rarity:'common',price:60,d:{m:'academy',c1:'#9a6b3c',c:{main:'#9a6b3c',sole:'#e6d6b2',lace:'#4a2f1a'}}},
 {id:'shoes-academy-black',slot:'shoes',name:'Black boots',rarity:'common',price:60,d:{m:'academy',c1:'#232228',c:{main:'#232228',sole:'#6a6870',lace:'#131217'}}},
 {id:'shoes-academy-red',slot:'shoes',name:'Red boots',rarity:'rare',price:140,d:{m:'academy',c1:'#8e2a26',c:{main:'#8e2a26',sole:'#f0e4cc',lace:'#3a1512'}}},
 {id:'shoes-academy-forest',slot:'shoes',name:'Ranger boots',rarity:'rare',price:140,d:{m:'academy',c1:'#3d5a3c',c:{main:'#3d5a3c',sole:'#d9c79a',lace:'#20301f'}}},
 {id:'shoes-academy-gold',slot:'shoes',name:'Golden boots',rarity:'legendary',price:null,d:{m:'academy',c1:'#c9952b',c:{main:'#c9952b',sole:'#fff0c9',lace:'#6e4a12'}}},
 {id:'shoes-sneakers-white',slot:'shoes',name:'White sneakers',rarity:'common',free:true,d:{m:'sneakers',c1:'#e9e5db',c:{main:'#e9e5db',sole:'#f6f3ea',lace:'#9aa0a8'}}},
 {id:'shoes-sneakers-red',slot:'shoes',name:'Red sneakers',rarity:'common',price:60,d:{m:'sneakers',c1:'#c43d3d',c:{main:'#c43d3d',sole:'#f3efe4',lace:'#f3efe4'}}},
 {id:'shoes-sneakers-blue',slot:'shoes',name:'Blue sneakers',rarity:'common',price:60,d:{m:'sneakers',c1:'#2f66b0',c:{main:'#2f66b0',sole:'#f3efe4',lace:'#f3efe4'}}},
 {id:'shoes-sneakers-black',slot:'shoes',name:'Black sneakers',rarity:'common',price:60,d:{m:'sneakers',c1:'#26252c',c:{main:'#26252c',sole:'#f3efe4',lace:'#f3efe4'}}},
 {id:'shoes-sneakers-green',slot:'shoes',name:'Green sneakers',rarity:'common',price:60,d:{m:'sneakers',c1:'#3b7a50',c:{main:'#3b7a50',sole:'#f3efe4',lace:'#f3efe4'}}},
 {id:'shoes-sneakers-sun',slot:'shoes',name:'Sunny sneakers',rarity:'rare',price:130,d:{m:'sneakers',c1:'#e6b32e',c:{main:'#e6b32e',sole:'#2a2830',lace:'#2a2830'}}},
 {id:'shoes-sneakers-candy',slot:'shoes',name:'Candy sneakers',rarity:'rare',price:130,d:{m:'sneakers',c1:'#d9689a',c:{main:'#d9689a',sole:'#cfeff0',lace:'#fff3f7'}}},
 {id:'shoes-sneakers-night',slot:'shoes',name:'Midnight sneakers',rarity:'epic',price:300,lvl:4,d:{m:'sneakers',c1:'#2a2350',c:{main:'#2a2350',sole:'#8ff0e0',lace:'#f2c14e'}}},
 {id:'hat-none',slot:'hat',name:'No hat',rarity:'common',free:true,d:{m:null}},
 {id:'hat-beanie-blue',slot:'hat',name:'Blue beanie',rarity:'common',price:45,d:{m:'beanie',c1:'#2f5fa8',c:{main:'#2f5fa8',trim:'#e8e2d0'}}},
 {id:'hat-beanie-red',slot:'hat',name:'Red beanie',rarity:'common',price:45,d:{m:'beanie',c1:'#a8332c',c:{main:'#a8332c',trim:'#efe3cc'}}},
 {id:'hat-beanie-black',slot:'hat',name:'Black beanie',rarity:'common',price:45,d:{m:'beanie',c1:'#2b2a31',c:{main:'#2b2a31',trim:'#4b4954'}}},
 {id:'hat-beanie-mustard',slot:'hat',name:'Mustard beanie',rarity:'common',price:45,d:{m:'beanie',c1:'#c9962c',c:{main:'#c9962c',trim:'#5a2f1c'}}},
 {id:'hat-pom-red',slot:'hat',name:'Red pom beanie',rarity:'common',price:55,d:{m:'pom',c1:'#b8362f',c:{main:'#b8362f',trim:'#efe6d3',pom:'#efe6d3'}}},
 {id:'hat-pom-teal',slot:'hat',name:'Teal pom beanie',rarity:'common',price:55,d:{m:'pom',c1:'#2b7f80',c:{main:'#2b7f80',trim:'#e6f0ea',pom:'#f2c14e'}}},
 {id:'hat-pom-candy',slot:'hat',name:'Candy pom beanie',rarity:'rare',price:120,d:{m:'pom',c1:'#d9689a',c:{main:'#d9689a',trim:'#fff3f7',pom:'#cfeff0'}}},
 {id:'hat-cap-red',slot:'hat',name:'Red cap',rarity:'common',price:50,d:{m:'cap',c1:'#b8362f',c:{main:'#b8362f',trim:'#efe3cc'}}},
 {id:'hat-cap-navy',slot:'hat',name:'Navy cap',rarity:'common',price:50,d:{m:'cap',c1:'#26375a',c:{main:'#26375a',trim:'#e9c46a'}}},
 {id:'hat-cap-black',slot:'hat',name:'Black cap',rarity:'common',price:50,d:{m:'cap',c1:'#2b2a31',c:{main:'#2b2a31',trim:'#2b2a31'}}},
 {id:'hat-cap-green',slot:'hat',name:'Green cap',rarity:'common',price:50,d:{m:'cap',c1:'#33553f',c:{main:'#33553f',trim:'#e8e2d0'}}},
 {id:'hat-cap-uv',slot:'hat',name:'Ultraviolet cap',rarity:'rare',price:130,d:{m:'cap',c1:'#5a35a8',c:{main:'#5a35a8',trim:'#8ff0e0'}}},
 {id:'hat-capback-blue',slot:'hat',name:'Backwards blue cap',rarity:'common',price:55,d:{m:'capback',c1:'#2c4fa3',c:{main:'#2c4fa3',trim:'#e6e9f2'}}},
 {id:'hat-capback-black',slot:'hat',name:'Backwards black cap',rarity:'common',price:55,d:{m:'capback',c1:'#26252c',c:{main:'#26252c',trim:'#b8362f'}}},
 {id:'hat-bucket-khaki',slot:'hat',name:'Khaki bucket hat',rarity:'common',price:60,d:{m:'bucket',c1:'#b08d57',c:{main:'#b08d57',trim:'#5a4030'}}},
 {id:'hat-bucket-moss',slot:'hat',name:'Moss bucket hat',rarity:'common',price:60,d:{m:'bucket',c1:'#5b7a47',c:{main:'#5b7a47',trim:'#e8e2d0'}}},
 {id:'hat-bucket-lilac',slot:'hat',name:'Lilac bucket hat',rarity:'rare',price:120,d:{m:'bucket',c1:'#9a86c9',c:{main:'#9a86c9',trim:'#efeaf7'}}},
 {id:'hat-headphones-gold',slot:'hat',name:'Gold headphones',rarity:'rare',price:160,d:{m:'headphones',c1:'#26252c',c:{main:'#26252c',trim:'#e8b33a'}}},
 {id:'hat-headphones-white',slot:'hat',name:'White headphones',rarity:'rare',price:160,d:{m:'headphones',c1:'#e9e5db',c:{main:'#e9e5db',trim:'#c43d3d'}}},
 {id:'hat-cat-black',slot:'hat',name:'Black cat ears',rarity:'rare',price:130,d:{m:'cat',c1:'#26252c',c:{main:'#26252c',trim:'#e58aa6'}}},
 {id:'hat-cat-white',slot:'hat',name:'White cat ears',rarity:'rare',price:130,d:{m:'cat',c1:'#ece7dd',c:{main:'#ece7dd',trim:'#f3b6c6'}}},
 {id:'hat-bow-pink',slot:'hat',name:'Pink bow',rarity:'common',price:50,d:{m:'bow',c1:'#d9477e',c:{main:'#d9477e',trim:'#f7d3df'}}},
 {id:'hat-bow-sky',slot:'hat',name:'Sky bow',rarity:'common',price:50,d:{m:'bow',c1:'#3f8fc4',c:{main:'#3f8fc4',trim:'#e6f0f6'}}},
 {id:'hat-flowers-pink',slot:'hat',name:'Flower crown',rarity:'rare',price:140,d:{m:'flowers',c1:'#e58aa6',c:{main:'#e58aa6',trim:'#3f7a3f',gem:'#f2c14e'}}},
 {id:'hat-flowers-white',slot:'hat',name:'Daisy crown',rarity:'rare',price:140,d:{m:'flowers',c1:'#f4f0e4',c:{main:'#f4f0e4',trim:'#4c8a4a',gem:'#e8b33a'}}},
 {id:'hat-santa-red',slot:'hat',name:'Winter elf hat',rarity:'rare',price:150,d:{m:'santa',c1:'#b3202a',c:{main:'#b3202a',trim:'#f4f0e8'}}},
 {id:'hat-tophat-black',slot:'hat',name:'Black top hat',rarity:'epic',price:300,d:{m:'tophat',c1:'#232228',c:{main:'#232228',trim:'#b8362f'}}},
 {id:'hat-tophat-white',slot:'hat',name:'Showtime top hat',rarity:'epic',price:320,lvl:4,d:{m:'tophat',c1:'#e9e2d2',c:{main:'#e9e2d2',trim:'#c9952b'}}},
 {id:'hat-wizard-purple',slot:'hat',name:'Wizard hat',rarity:'epic',price:340,lvl:5,d:{m:'wizard',c1:'#4a2a8a',c:{main:'#4a2a8a',trim:'#e2b84a'}}},
 {id:'hat-wizard-midnight',slot:'hat',name:'Midnight wizard hat',rarity:'epic',price:null,d:{m:'wizard',c1:'#1c2340',c:{main:'#1c2340',trim:'#8ff0e0'}}},
 {id:'hat-crown-gold',slot:'hat',name:'Royal crown',rarity:'legendary',price:null,d:{m:'crown',c1:'#e9b52f',c:{main:'#e9b52f',trim:'#fff0c9',gem:'#b8232f'}}},
 {id:'hat-crown-ice',slot:'hat',name:'Ice crown',rarity:'legendary',price:null,d:{m:'crown',c1:'#a9d8e8',c:{main:'#a9d8e8',trim:'#f4fbff',gem:'#3d6bff'}}},
 {id:'eyewear-none',slot:'eyewear',name:'No glasses',rarity:'common',free:true,d:{m:null}},
 {id:'eyewear-round-black',slot:'eyewear',name:'Round glasses',rarity:'common',price:40,d:{m:'round',c1:'#26252c',c:{main:'#26252c'}}},
 {id:'eyewear-round-gold',slot:'eyewear',name:'Gold round glasses',rarity:'common',price:50,d:{m:'round',c1:'#c9952b',c:{main:'#c9952b'}}},
 {id:'eyewear-round-red',slot:'eyewear',name:'Red round glasses',rarity:'common',price:40,d:{m:'round',c1:'#a8332c',c:{main:'#a8332c'}}},
 {id:'eyewear-square-black',slot:'eyewear',name:'Square glasses',rarity:'common',price:40,d:{m:'square',c1:'#26252c',c:{main:'#26252c'}}},
 {id:'eyewear-square-tortoise',slot:'eyewear',name:'Brown square glasses',rarity:'common',price:45,d:{m:'square',c1:'#6b4029',c:{main:'#6b4029'}}},
 {id:'eyewear-square-blue',slot:'eyewear',name:'Blue square glasses',rarity:'common',price:45,d:{m:'square',c1:'#2f66b0',c:{main:'#2f66b0'}}},
 {id:'eyewear-shades-black',slot:'eyewear',name:'Shades',rarity:'common',price:60,d:{m:'shades',c1:'#1c1b21',c:{main:'#1c1b21',lens:'#1c1f2b'}}},
 {id:'eyewear-shades-gold',slot:'eyewear',name:'Gold shades',rarity:'rare',price:140,d:{m:'shades',c1:'#d9a93a',c:{main:'#d9a93a',lens:'#3a2413'}}},
 {id:'eyewear-shades-white',slot:'eyewear',name:'White shades',rarity:'rare',price:130,d:{m:'shades',c1:'#ece7dd',c:{main:'#ece7dd',lens:'#1f3a5c'}}},
 {id:'eyewear-star-gold',slot:'eyewear',name:'Star shades',rarity:'rare',price:150,d:{m:'star',c1:'#e8b33a',c:{main:'#e8b33a',lens:'#2a2350'}}},
 {id:'eyewear-star-pink',slot:'eyewear',name:'Pop star shades',rarity:'epic',price:300,d:{m:'star',c1:'#d9477e',c:{main:'#d9477e',lens:'#5a1c4a'}}},
 {id:'eyewear-heart-red',slot:'eyewear',name:'Heart shades',rarity:'rare',price:150,d:{m:'heart',c1:'#b8232f',c:{main:'#b8232f',lens:'#4a1420'}}},
 {id:'eyewear-heart-pink',slot:'eyewear',name:'Pink heart shades',rarity:'rare',price:150,d:{m:'heart',c1:'#f0a3bd',c:{main:'#f0a3bd',lens:'#a83a68'}}},
 {id:'eyewear-goggles-orange',slot:'eyewear',name:'Snow goggles',rarity:'epic',price:300,d:{m:'goggles',c1:'#26252c',c:{main:'#26252c',lens:'#e27a1f',trim:'#e8e2d0'}}},
 {id:'eyewear-goggles-ice',slot:'eyewear',name:'Ice goggles',rarity:'epic',price:null,d:{m:'goggles',c1:'#e9e5db',c:{main:'#e9e5db',lens:'#2fa3c4',trim:'#2c4f8f'}}},
 {id:'extra-none',slot:'extra',name:'No extra',rarity:'common',free:true,d:{m:null}},
 {id:'extra-scarf-red',slot:'extra',name:'Red scarf',rarity:'common',price:55,d:{m:'scarf',c1:'#b8362f',c:{main:'#b8362f',trim:'#efe6d3'}}},
 {id:'extra-scarf-blue',slot:'extra',name:'Blue scarf',rarity:'common',price:55,d:{m:'scarf',c1:'#2c4f8f',c:{main:'#2c4f8f',trim:'#e9c46a'}}},
 {id:'extra-scarf-green',slot:'extra',name:'Green scarf',rarity:'common',price:55,d:{m:'scarf',c1:'#33664a',c:{main:'#33664a',trim:'#efe6d3'}}},
 {id:'extra-scarf-gold',slot:'extra',name:'Gold scarf',rarity:'common',price:55,d:{m:'scarf',c1:'#c9962c',c:{main:'#c9962c',trim:'#6a1f2a'}}},
 {id:'extra-backpack-blue',slot:'extra',name:'Blue backpack',rarity:'common',price:70,d:{m:'backpack',c1:'#2f66b0',c:{main:'#2f66b0',trim:'#24304a',flap:'#4a86d6',loop:'#24304a'}}},
 {id:'extra-backpack-black',slot:'extra',name:'Black backpack',rarity:'common',price:70,d:{m:'backpack',c1:'#2b2a31',c:{main:'#2b2a31',trim:'#17161c',flap:'#b8362f',loop:'#17161c'}}},
 {id:'extra-backpack-leather',slot:'extra',name:'Explorer backpack',rarity:'rare',price:150,d:{m:'backpack',c1:'#7a4f2c',c:{main:'#7a4f2c',trim:'#3f2817',flap:'#9a6b3c',loop:'#3f2817'}}},
 {id:'extra-bowtie-wine',slot:'extra',name:'Wine bow tie',rarity:'common',price:45,d:{m:'bowtie',c1:'#8a2f3c',c:{main:'#8a2f3c',trim:'#e2c26a'}}},
 {id:'extra-bowtie-navy',slot:'extra',name:'Navy bow tie',rarity:'common',price:45,d:{m:'bowtie',c1:'#26375a',c:{main:'#26375a',trim:'#e6e9f2'}}},
 {id:'extra-medal-gold',slot:'extra',name:'Gold medal',rarity:'epic',price:300,lvl:4,d:{m:'medal',c1:'#e9b52f',c:{main:'#e9b52f',trim:'#b8362f'}}},
 {id:'extra-medal-silver',slot:'extra',name:'Silver medal',rarity:'rare',price:160,d:{m:'medal',c1:'#bfc5cc',c:{main:'#bfc5cc',trim:'#2c4fa3'}}},
 {id:'extra-wings-white',slot:'extra',name:'Feather wings',rarity:'epic',price:null,d:{m:'wings',c1:'#f2ede2',c:{main:'#f2ede2',trim:'#d9cdb2'}}},
 {id:'extra-wings-raven',slot:'extra',name:'Raven wings',rarity:'epic',price:null,d:{m:'wings',c1:'#3a3850',c:{main:'#3a3850',trim:'#6a6590'}}},
 {id:'extra-wings-gold',slot:'extra',name:'Golden wings',rarity:'legendary',price:null,d:{m:'wings',c1:'#e8b84a',c:{main:'#e8b84a',trim:'#fff0c9'}}}];

/* ---------- the face and hair choices. Saved in equip.a by letter or by place in the colour list. ---------- */
const SKIN3=[['#f4cdb2','Fair'],['#e9b892','Light'],['#d39c70','Tan'],['#c08a5c','Olive'],['#a87047','Golden brown'],['#8a5636','Brown'],['#6b4029','Deep brown'],['#4c2d20','Dark']];
const HAIRC=['#1c1a1f','#4a2f1d','#8a5a2b','#d9b36a','#c0392b','#e8e4dc','#3d6bff','#ff5fa2','#38d39f','#8e3b1f','#8a8d94','#f1e2b0','#7a3cff','#ff8a1f','#1fb5c9','#c3b4ff'];
const EYEC=['#5a3a22','#2b1a10','#7a6a2a','#3f7a4a','#3f6fae','#6f7d8a','#b8741a','#6a4bb0','#2f8f8a','#9aa7b4'];
const LOOK3={hair:{A:'Short crop',B:'Side part',C:'Curly',D:'Long',E:'High ponytail',F:'Braids',G:'Buzz cut',H:'Bob',I:'Top bun',J:'Space buns',K:'Pigtails',L:'Cornrows',M:'Spiky',N:'Mohawk',O:'Short locs',P:'Flat top',Q:'Long waves',R:'Afro puffs','':'None'},eyes:{A:'Friendly',B:'Determined',C:'Calm',D:'Curious',E:'Confident',F:'Cheerful',G:'Almond',H:'Sleepy',I:'Bright',J:'Long lashes',K:'Gentle',L:'Narrow',M:'Happy',N:'Wink'},brows:{A:'Soft',B:'Strong',C:'Straight',D:'Raised',E:'Sharp',F:'Curved',G:'Bushy',H:'Thin',I:'Shaved line',J:'Worried',K:'High arch',L:'Short'},nose:{A:'Round',B:'Straight',C:'Broad',D:'Small',E:'Slim',F:'Soft',G:'Wide',H:'Button',I:'Long',J:'Arched',K:'Pointed',L:'Strong'},mouth:{A:'Smile',B:'Firm',C:'Level',D:'Surprised',E:'Smirk',F:'Big smile',G:'Grin',H:'Laughing',I:'Small smile',J:'Tongue out',K:'Pout',L:'Braces',M:'Frown',N:'Full lips'},
  marks:{'':'None',A:'Freckles',B:'Beauty mark',C:'Rosy cheeks',D:'Dimples',E:'Freckles and blush',F:'Bandage',G:'Team stripes',H:'Star stickers',I:'Scar',J:'Vitiligo'},beard:{'':'None',A:'Stubble',B:'Mustache',C:'Goatee',D:'Short beard',E:'Long beard',F:'Curled mustache'}};
// students who made a look on the old flat avatar get the closest 3D one, until they change it themselves
const FROM2D={skin:[0,0,1,2,3,4,5,5,6,7],hair:[...'GBCCDIF','',...'DGEHMOMNBJKQHBLBAODDBR'],eyes:'GICFLDHEKL',brows:'ABHKCGACI',nose:'DBGLHK',mouth:'CIEGBCHDAJBKME',marks:['','A','B','C','','D','F','','','E'],beard:['','','','','A','','','B','D','']};
function lookA(eq){eq=eq||{};const f=(k,v)=>FROM2D[k][v|0]??FROM2D[k][0],det={marks:f('marks',eq.det),beard:f('beard',eq.det)};if(eq.a)return{...det,...eq.a};
  return{...det,skin:eq.skin==null?1:f('skin',eq.skin),hair:f('hair',eq.hair),hairc:eq.hairc|0,eyes:f('eyes',eq.eyes),eyec:eq.eyec|0,brows:f('brows',eq.brows),nose:f('nose',eq.nose),mouth:f('mouth',eq.face)}}
const START3=[['top-academy-burgundy','bottom-academy-charcoal','shoes-academy-brown'],['top-hoodie-black','bottom-academy-charcoal','shoes-sneakers-white'],['top-tee-white','bottom-shorts-khaki','shoes-sneakers-white']];
function wornOf(eq,slot){eq=eq||{};const i=ITEM[eq[slot]];if(i&&i.slot===slot)return i;if(ITEM[slot+'-none'])return ITEM[slot+'-none'];const n=(eq.hair|0)*7+(eq.face|0)*3+(eq.eyes|0);return ITEM[START3[n%3][['top','bottom','shoes'].indexOf(slot)]]}
function lookOf(eq){const a={...lookA(eq)},w=s=>{const d=wornOf(eq,s).d;return d.m?{m:d.m,c:d.c}:null};
  for(const k in LOOK3)if(!(a[k]in LOOK3[k]))a[k]=''in LOOK3[k]&&k!=='hair'?'':'A';
  return{skin:(SKIN3[a.skin]||SKIN3[1])[0],hair:a.hair,hairc:HAIRC[a.hairc]||HAIRC[0],eyes:a.eyes,eyec:EYEC[a.eyec]||EYEC[0],brows:a.brows,nose:a.nose,mouth:a.mouth,marks:a.marks,beard:a.beard,top:w('top'),bottom:w('bottom'),shoes:w('shoes'),hat:w('hat'),eyewear:w('eyewear'),extra:w('extra')}}
// things on the back are pictured from behind
const BACKWEAR=['backpack','wings'],itemView=i=>i.slot==='extra'&&BACKWEAR.includes(i.d.m)?i.d.m:i.slot;
const GIRL_HAIR='DDEEFFCCHHIJKQQR',BOY_HAIR='AAABBBCCFGGLMMOP';
function randLook(g){const r=n=>Math.random()*n|0,one=a=>a[r(a.length)],s=one(START3);
  return{a:{skin:r(SKIN3.length),hair:one(g==='f'?GIRL_HAIR:BOY_HAIR),hairc:Math.random()<.92?r(4):r(HAIRC.length),eyes:one(g==='f'?'ABCDEFGIJKL':'ABCDEFGHIKL'),eyec:r(EYEC.length),brows:one(g==='f'?'AACDFHKL':'ABBCFGIL'),nose:one('ABCDEFGHIJKL'),mouth:one('AAACEFGHILN'),marks:Math.random()<.7?'':one('ABCDE'),beard:''},top:s[0],bottom:s[1],shoes:s[2]}}
const lookIsDefault=e=>!e||!e.a&&['skin','hair','hairc','face','shape','eyes','eyec','brows','nose','det'].every(k=>k==='skin'?(e.skin==null||e.skin===3):!e[k]);

/* ---------- the flat clothes, hats and accessories are gone: coins spent on them come back once, when the student opens the site ---------- */
const OLD2D={25:'top-tee-blk top-tee-navy top-tee-mint acc-star',30:'head-beanie-gray head-beanie-volt head-beanie-red head-beanie-navy head-beanie-pink acc-whiskers acc-hearts',35:'head-band-white head-band-blk acc-paint head-clips head-clips-pink acc-bolt acc-studs',40:'top-hood-volt top-hood-cream head-bandana top-hood-red top-hood-forest top-hood-sky top-hood-lav top-hood-orange acc-glasses-round acc-glasses-square top-g-bolt top-g-star top-g-heart top-g-smile top-g-planet top-g-atom top-g-pi top-g-aplus top-g-note top-g-paw head-flower-pink head-flower-white head-sunvisor head-sunvisor-pink acc-lanyard acc-whistle acc-glasses-red acc-glasses-clear',45:'top-stripe-bw top-stripe-rg head-bow acc-bowtie top-polo-white top-polo-navy top-polo-mint top-polo-pink head-beret-red head-beret-blk head-beret-pink head-earmuffs head-earmuffs-blue head-pom-red head-pom-blue head-pom-mint acc-hoops acc-hoops-silver acc-tie-red acc-tie-navy acc-tie-green acc-bowtie-blue',50:'head-cap-blk head-cap-red head-cap-white head-cap-green acc-earbuds top-zip-gray top-zip-maroon acc-3d acc-backpack acc-backpack-blk',55:'acc-scarf-red acc-scarf-blue top-flannel-red top-flannel-blue top-flannel-green top-flannel-yellow head-bear head-catband head-catband-white acc-scarf-yellow acc-scarf-green',60:'top-jersey-red top-jersey-blue top-jersey-green top-jersey-purple acc-shades top-knit-red top-knit-green top-knit-navy top-knit-cream top-track-red top-track-blk top-track-teal top-track-purple top-cardigan-oat top-cardigan-green head-hardhat head-hardhat-orange head-goggles-lab',65:'top-overalls',70:'head-bucket-tan head-bucket-blk top-denim top-denim-light top-rain-yellow',100:'head-cap-back head-cap-back-blk head-santa acc-pins',110:'top-jersey-pink head-bucket-pink top-overalls-pink top-cardigan-lav top-rain-red head-bunny acc-heart-red acc-heart-pink',120:'top-bomber-olive top-bomber-pink head-party acc-glasses-gold top-denim-blk top-floral-blue top-floral-red head-chef head-antlers acc-bowtie-gold',130:'top-tiedye acc-shades-sport top-vest-red top-vest-blk head-propeller head-goggles',140:'head-flowers top-labcoat head-fedora head-fedora-tan acc-aviators acc-neckphones acc-neckphones-white',150:'head-headset top-puffer-blk top-puffer-ice top-puffer-orange acc-chain head-cowboy head-cowboy-blk head-frog acc-pearls',160:'top-chef acc-aviators-blue',170:'head-headset-white head-headset-red',180:'top-bomber-blk',200:'top-varsity-navy top-varsity-red',220:'top-suit-navy acc-chain-gold',250:'head-grad',260:'top-varsity-blk',300:'top-jersey-gold top-hood-uv head-visor head-cat top-suit-white top-galaxy head-visor-pink head-wizard head-horns acc-led acc-monocle top-robe top-robe-crimson head-astro head-sprout acc-chain-rose',350:'acc-starshades',380:'head-viking',400:'acc-medal',420:'head-tiara',450:'head-tophat',500:'top-holo head-crown head-halo top-jersey-allstar top-gold head-crown-ice acc-diamond top-rainbow head-crown-rose',550:'top-astro'};
const OLD2D_P=Object.fromEntries(Object.entries(OLD2D).flatMap(([v,l])=>l.split(' ').map(id=>[id,+v])));
// Runs when a student opens the site: writes their 3D look down, and pays back flat items once.
function settleLook(s){const e=s.equip;let ch=false;if(!e.a){e.a=lookA(e);ch=true}
  WORN.forEach(k=>{const id=wornOf(e,k).id;if(e[k]!==id){e[k]=id;ch=true}});if('head'in e||'acc'in e){delete e.head;delete e.acc;ch=true}
  const back=refundOld(s);if(ch&&!back)save();
  if(back){const say=()=>{if(ui.modal)return setTimeout(say,1000);ui.modal={type:'back',n:back[0],coins:back[1]};renderModal()};setTimeout(say,300)}}
function refundOld(s){const gone=(s.owned||[]).filter(id=>id in OLD2D_P&&!ITEM[id]);if(!gone.length)return null;
  const n=gone.reduce((a,id)=>{const c=state.itemCfg[id];return a+(c&&c.price!=null?+c.price||0:OLD2D_P[id])},0);
  s.owned=s.owned.filter(id=>!gone.includes(id));s.old2d=[...new Set([...(s.old2d||[]),...gone])];s.coins+=n;save();return[gone.length,n]}

/* ---------- pictures: drawn once per look, kept on this device, and dropped into the page when ready ---------- */
const AVP={v:7,have:new Map(),jobs:new Map(),busy:false,fails:0,after:new Map(),mod:null,db:null,dead:false};
const av3d=()=>AVP.mod??=import('./student3d.js?v=202612220626').catch(e=>{AVP.mod=null;throw e});
function avHash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
function avDb(){return AVP.db??=new Promise(r=>{try{const q=indexedDB.open('student-pics',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}})}
const avGet=async k=>{const d=await avDb();return d?new Promise(r=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}):null};
const avPut=async(k,v)=>{const d=await avDb();if(!d)return;try{const o=d.transaction('p','readwrite').objectStore('p'),n=o.count();n.onsuccess=()=>{if(n.result>600)o.clear();o.put(v,k)}}catch(e){}};
// close-ups leave out what the picture doesn't show, so one picture serves many looks
function avTrim(l,view){const ware=(m,c)=>({m,c}),bare={hat:null,eyewear:null,extra:null},plain={...bare,hair:'',eyes:'A',brows:'A',nose:'A',mouth:'A',marks:'',beard:''},charcoal=ware('academy',ITEM['bottom-academy-charcoal'].d.c);
  if(view==='top')return{...l,...plain,bottom:charcoal,shoes:null};
  if(view==='extra'||BACKWEAR.includes(view))return{...l,...plain,hair:view==='extra'?'':'A',extra:l.extra,bottom:charcoal,shoes:null};
  if(view==='bottom')return{...l,...plain,top:ware('tee',ITEM['top-tee-white'].d.c),shoes:ware('sneakers',ITEM['shoes-sneakers-white'].d.c)};
  if(view==='shoes')return{...l,...plain,top:null,bottom:ware('shorts',ITEM['bottom-shorts-khaki'].d.c)};
  if(['face','eyes','nose','mouth','chin'].includes(view))return{...l,...bare,hair:'',top:null,bottom:null,shoes:null};
  if(view==='head')return{...l,...bare,bottom:null,shoes:null};
  if(view==='hat'||view==='eyewear')return{...l,extra:null,bottom:null,shoes:null};
  if(view==='bust')return{...l,bottom:null,shoes:null};return l}
// Newest first, and only what is still on the page, so tapping quickly through choices never leaves a queue behind.
function avAsk(look,view){const l=avTrim(look,view),k=view+avHash(AVP.v+JSON.stringify(l));if(!AVP.have.has(k)&&!AVP.dead){AVP.jobs.delete(k);AVP.jobs.set(k,[l,view]);if(!AVP.busy){AVP.busy=true;setTimeout(avRun)}}return k}
async function avRun(){
  for(;;){const all=[...AVP.jobs].reverse();AVP.jobs=new Map(all.filter(([k])=>AVP.after.has(k)||document.querySelector(`[data-av="${k}"]`)).reverse());
    const one=[...AVP.jobs].pop();if(!one||AVP.dead)break;const[k,[l,view]]=one;AVP.jobs.delete(k);
    try{let u=await avGet(k);if(!u){u=await(await av3d()).picture(l,view);avPut(k,u)}
      if(AVP.have.size>900)AVP.have.clear();AVP.have.set(k,u);AVP.fails=0;
      document.querySelectorAll(`[data-av="${k}"]`).forEach(e=>{e.setAttribute('href',u);e.previousElementSibling?.remove()});(AVP.after.get(k)||[]).forEach(f=>f());AVP.after.delete(k)
    }catch(e){console.warn('Avatar picture',e);AVP.fails++;if(/WebGL/i.test(String(e))||AVP.fails>5)AVP.dead=true}}
  AVP.busy=false}
// The avatar as an inline picture. sprite leaves out the banner and the sidekick; view is one of VIEW in student3d.js.
function avatarSVG(eq,sprite,view){eq=eq||{};const u='a'+(++_n),d=(id,fb)=>(ITEM[id]||ITEM[fb]).d,k=avAsk(lookOf(eq),view||'bust'),src=AVP.have.get(k);
  return`<svg class="av" viewBox="0 0 200 220" role="img" aria-label="Avatar" style="--d:-${(Math.random()*4).toFixed(2)}s">${sprite?'':`<defs><radialGradient id="${u}sp" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${u}vg" cx=".5" cy=".45" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>${bannerSVG(d(eq.banner,'ban-slate'),u)}<rect width="200" height="220" fill="url(#${u}sp)"/><rect width="200" height="220" fill="url(#${u}vg)"/>`}<g class="av-body">${src?'':`<path fill="#fff" fill-opacity=".16" d="M100 52c28 0 42 20 42 48 0 26-16 46-30 50l2 12c30 4 52 22 54 58H32c2-36 24-54 54-58l2-12c-14-4-30-24-30-50 0-28 14-48 42-48z"/>`}<image data-av="${k}" ${src?`href="${src}"`:''} width="200" height="220"/></g>${sprite?'':`<g class="av-pet">${petSVG(d(eq.pet,'pet-none'))}</g>`}</svg>`}
// The avatar as an Image for the canvas games. It fills in by itself once the picture is ready.
function avImage(eq,sprite,box){const im=new Image(),k=avAsk(lookOf(eq),'bust'),go=()=>{im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG(eq,sprite).replace('viewBox="0 0 200 220"',box||'viewBox="0 0 200 220" width="400" height="440"').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))};
  if(!AVP.have.has(k))AVP.after.set(k,[...(AVP.after.get(k)||[]),go]);go();return im}

/* ---------- the turning figure in the Locker and the shop: one figure, moved to whichever box is on the page ---------- */
const FIG={box:null,it:null,want:null,making:false};
function figHTML(look,frame,cls){return`<div class="fig3 ${cls||''}" data-fig="${esc(JSON.stringify({look,frame}))}"></div>`}
function figMount(){const all=[...document.querySelectorAll('.fig3')],host=all[all.length-1];if(!host){return}
  if(!FIG.box){FIG.box=document.createElement('div');FIG.box.className='fig3-in';FIG.box.innerHTML='<p class="muted">Getting your avatar ready…</p>'}
  if(FIG.box.parentNode!==host)host.append(FIG.box);FIG.want=JSON.parse(host.dataset.fig);figSync()}
async function figSync(){if(FIG.making)return;const w=FIG.want;
  if(!FIG.it||FIG.it.dead()){FIG.making=true;try{FIG.it=await(await av3d()).stage(FIG.box,w.look);FIG.box.querySelector('p')?.remove()}catch(e){console.warn('Avatar figure',e);FIG.box.innerHTML=avatarSVG(S(ui.sId)?.equip,true,'body');return}finally{FIG.making=false}}
  FIG.it.wake();FIG.it.frame(FIG.want.frame);await FIG.it.set(FIG.want.look)}
