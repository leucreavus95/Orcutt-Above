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
 {id:'top-tank-blue',slot:'top',name:'Blue tank top',rarity:'common',free:true,d:{m:'tank',c1:'#3f7fb0',c:{main:'#3f7fb0',trim:'#e8e2d0'}}},
 {id:'top-tank-black',slot:'top',name:'Black tank top',rarity:'common',price:40,d:{m:'tank',c1:'#2b2b33',c:{main:'#2b2b33',trim:'#8b8b96'}}},
 {id:'top-tank-coral',slot:'top',name:'Coral tank top',rarity:'common',price:40,d:{m:'tank',c1:'#e8836f',c:{main:'#e8836f',trim:'#fff1e6'}}},
 {id:'top-tank-mint',slot:'top',name:'Mint tank top',rarity:'common',price:40,d:{m:'tank',c1:'#8fd0b8',c:{main:'#8fd0b8',trim:'#f4fbf6'}}},
 {id:'top-tank-sun',slot:'top',name:'Sunny tank top',rarity:'common',price:40,d:{m:'tank',c1:'#e6b32e',c:{main:'#e6b32e',trim:'#2a2830'}}},
 {id:'top-baseball-red',slot:'top',name:'Red baseball tee',rarity:'common',free:true,d:{m:'baseball',c1:'#ece8dc',c:{main:'#ece8dc',trim:'#b8362f',sleeve:'#b8362f'}}},
 {id:'top-baseball-navy',slot:'top',name:'Navy baseball tee',rarity:'common',price:50,d:{m:'baseball',c1:'#ece8dc',c:{main:'#ece8dc',trim:'#26375a',sleeve:'#26375a'}}},
 {id:'top-baseball-forest',slot:'top',name:'Forest baseball tee',rarity:'common',price:50,d:{m:'baseball',c1:'#ece8dc',c:{main:'#ece8dc',trim:'#2f5a44',sleeve:'#2f5a44'}}},
 {id:'top-baseball-grape',slot:'top',name:'Grape baseball tee',rarity:'common',price:50,d:{m:'baseball',c1:'#d9d4e6',c:{main:'#d9d4e6',trim:'#5a3a8a',sleeve:'#5a3a8a'}}},
 {id:'top-baseball-night',slot:'top',name:'Midnight baseball tee',rarity:'rare',price:120,d:{m:'baseball',c1:'#2a2830',c:{main:'#2a2830',trim:'#8ff0e0',sleeve:'#3a2572'}}},
 {id:'top-polo-green',slot:'top',name:'Green polo',rarity:'common',price:55,d:{m:'polo',c1:'#2f6b4f',c:{main:'#2f6b4f',trim:'#e8e2d0',seam:'#3a3a44'}}},
 {id:'top-polo-navy',slot:'top',name:'Navy polo',rarity:'common',price:55,d:{m:'polo',c1:'#26375a',c:{main:'#26375a',trim:'#e6e9f2',seam:'#26375a'}}},
 {id:'top-polo-white',slot:'top',name:'White polo',rarity:'common',price:55,d:{m:'polo',c1:'#eeeae0',c:{main:'#eeeae0',trim:'#2f66b0',seam:'#2f66b0'}}},
 {id:'top-polo-pink',slot:'top',name:'Pink polo',rarity:'common',price:55,d:{m:'polo',c1:'#d98aa5',c:{main:'#d98aa5',trim:'#fff1f4',seam:'#8a3a55'}}},
 {id:'top-blouse-white',slot:'top',name:'White bow blouse',rarity:'common',free:true,d:{m:'blouse',c1:'#f3eee4',c:{main:'#f3eee4',trim:'#ffffff',seam:'#d9607e'}}},
 {id:'top-blouse-sky',slot:'top',name:'Sky bow blouse',rarity:'common',price:60,d:{m:'blouse',c1:'#a9cbe6',c:{main:'#a9cbe6',trim:'#f7fafc',seam:'#2f5a94'}}},
 {id:'top-blouse-rose',slot:'top',name:'Rose bow blouse',rarity:'common',price:60,d:{m:'blouse',c1:'#eab3c2',c:{main:'#eab3c2',trim:'#fff6f8',seam:'#8a2f45'}}},
 {id:'top-blouse-lilac',slot:'top',name:'Lilac bow blouse',rarity:'rare',price:130,d:{m:'blouse',c1:'#c9b0e6',c:{main:'#c9b0e6',trim:'#f7f1fb',seam:'#f2c14e'}}},
 {id:'top-blouse-star',slot:'top',name:'Starlight blouse',rarity:'epic',price:null,d:{m:'blouse',c1:'#2c2f66',c:{main:'#2c2f66',trim:'#b9d4ff',seam:'#ffe08a'}}},
 {id:'top-turtleneck-black',slot:'top',name:'Black turtleneck',rarity:'common',price:60,d:{m:'turtleneck',c1:'#2f2f37',c:{main:'#2f2f37',trim:'#3d3d47'}}},
 {id:'top-turtleneck-cream',slot:'top',name:'Cream turtleneck',rarity:'common',price:60,d:{m:'turtleneck',c1:'#e6dcc6',c:{main:'#e6dcc6',trim:'#d3c5a6'}}},
 {id:'top-turtleneck-plum',slot:'top',name:'Plum turtleneck',rarity:'common',price:60,d:{m:'turtleneck',c1:'#6a3558',c:{main:'#6a3558',trim:'#542845'}}},
 {id:'top-turtleneck-teal',slot:'top',name:'Teal turtleneck',rarity:'common',price:60,d:{m:'turtleneck',c1:'#2b7074',c:{main:'#2b7074',trim:'#21585c'}}},
 {id:'top-cardigan-rose',slot:'top',name:'Rose cardigan',rarity:'common',price:70,d:{m:'cardigan',c1:'#d9a7b5',c:{main:'#d9a7b5',trim:'#c58a9b',under:'#f4f1ea',seam:'#8a5a3c'}}},
 {id:'top-cardigan-oat',slot:'top',name:'Oat cardigan',rarity:'common',price:70,d:{m:'cardigan',c1:'#cdb994',c:{main:'#cdb994',trim:'#b39c72',under:'#f4f1ea',seam:'#5a4030'}}},
 {id:'top-cardigan-forest',slot:'top',name:'Forest cardigan',rarity:'common',price:70,d:{m:'cardigan',c1:'#3d6650',c:{main:'#3d6650',trim:'#2e5040',under:'#f0e9d8',seam:'#d9b45a'}}},
 {id:'top-cardigan-navy',slot:'top',name:'Navy cardigan',rarity:'common',price:70,d:{m:'cardigan',c1:'#2c3c66',c:{main:'#2c3c66',trim:'#1f2b4c',under:'#f4f1ea',seam:'#d9b45a'}}},
 {id:'top-cardigan-lilac',slot:'top',name:'Lilac cardigan',rarity:'rare',price:140,d:{m:'cardigan',c1:'#b79ad6',c:{main:'#b79ad6',trim:'#9a7cc0',under:'#fff6d8',seam:'#f4f1ea'}}},
 {id:'top-jersey-navy',slot:'top',name:'Navy jersey',rarity:'common',price:65,d:{m:'jersey',c1:'#23365c',c:{main:'#23365c',trim:'#e9b43a',seam:'#f4f1ea'}}},
 {id:'top-jersey-red',slot:'top',name:'Red jersey',rarity:'common',price:65,d:{m:'jersey',c1:'#a82e2e',c:{main:'#a82e2e',trim:'#f4f1ea',seam:'#f4f1ea'}}},
 {id:'top-jersey-green',slot:'top',name:'Green jersey',rarity:'common',price:65,d:{m:'jersey',c1:'#2b6b45',c:{main:'#2b6b45',trim:'#f2c14e',seam:'#f4f1ea'}}},
 {id:'top-jersey-white',slot:'top',name:'White jersey',rarity:'rare',price:130,d:{m:'jersey',c1:'#eeeae2',c:{main:'#eeeae2',trim:'#2f66b0',seam:'#b8362f'}}},
 {id:'top-jersey-gold',slot:'top',name:'Champion jersey',rarity:'legendary',price:null,d:{m:'jersey',c1:'#1c1a22',c:{main:'#1c1a22',trim:'#e8b33a',seam:'#e8b33a'}}},
 {id:'top-flannel-red',slot:'top',name:'Red flannel shirt',rarity:'common',price:75,d:{m:'flannel',c1:'#a8332c',c:{main:'#a8332c',trim:'#7a2420',plaid:'#2b2b33',seam:'#f0dfb8'}}},
 {id:'top-flannel-blue',slot:'top',name:'Blue flannel shirt',rarity:'common',price:75,d:{m:'flannel',c1:'#3f6a9e',c:{main:'#3f6a9e',trim:'#2c4c75',plaid:'#1f2a44',seam:'#e6ecf5'}}},
 {id:'top-flannel-green',slot:'top',name:'Green flannel shirt',rarity:'common',price:75,d:{m:'flannel',c1:'#3f6b4c',c:{main:'#3f6b4c',trim:'#2c4d37',plaid:'#20302a',seam:'#f0dfb8'}}},
 {id:'top-flannel-sunset',slot:'top',name:'Sunset flannel shirt',rarity:'rare',price:150,d:{m:'flannel',c1:'#d9822f',c:{main:'#d9822f',trim:'#9c4a1c',plaid:'#6b2033',seam:'#ffe2a8'}}},
 {id:'top-flannel-candy',slot:'top',name:'Candy flannel shirt',rarity:'rare',price:150,d:{m:'flannel',c1:'#e08aa8',c:{main:'#e08aa8',trim:'#b85f80',plaid:'#7a4fa0',seam:'#fff3f7'}}},
 {id:'top-denimjacket-blue',slot:'top',name:'Denim jacket',rarity:'rare',price:150,d:{m:'denimjacket',c1:'#4f76a5',c:{main:'#4f76a5',trim:'#41648f',seam:'#d9a35a'}}},
 {id:'top-denimjacket-dark',slot:'top',name:'Dark denim jacket',rarity:'rare',price:150,d:{m:'denimjacket',c1:'#2b3b58',c:{main:'#2b3b58',trim:'#212e47',seam:'#c98f3f'}}},
 {id:'top-denimjacket-light',slot:'top',name:'Light denim jacket',rarity:'rare',price:150,d:{m:'denimjacket',c1:'#8fb0cf',c:{main:'#8fb0cf',trim:'#7598ba',seam:'#f0ead8'}}},
 {id:'top-denimjacket-black',slot:'top',name:'Black denim jacket',rarity:'rare',price:150,d:{m:'denimjacket',c1:'#2a2a30',c:{main:'#2a2a30',trim:'#1f1f24',seam:'#8b8b96'}}},
 {id:'top-puffer-orange',slot:'top',name:'Orange puffer jacket',rarity:'rare',price:160,d:{m:'puffer',c1:'#c9502e',c:{main:'#c9502e',trim:'#3a3a44',seam:'#d9d9de'}}},
 {id:'top-puffer-blue',slot:'top',name:'Blue puffer jacket',rarity:'rare',price:160,d:{m:'puffer',c1:'#2f66b0',c:{main:'#2f66b0',trim:'#1f2b4c',seam:'#d9d9de'}}},
 {id:'top-puffer-black',slot:'top',name:'Black puffer jacket',rarity:'rare',price:160,d:{m:'puffer',c1:'#2b2b33',c:{main:'#2b2b33',trim:'#17171c',seam:'#b8b8c2'}}},
 {id:'top-puffer-pink',slot:'top',name:'Pink puffer jacket',rarity:'rare',price:160,d:{m:'puffer',c1:'#e08aa8',c:{main:'#e08aa8',trim:'#b85f80',seam:'#fff6f8'}}},
 {id:'top-puffer-frost',slot:'top',name:'Frost puffer jacket',rarity:'epic',price:320,lvl:4,d:{m:'puffer',c1:'#a9dcee',c:{main:'#a9dcee',trim:'#4f8fb8',seam:'#ffffff'}}},
 {id:'top-puffer-comet',slot:'top',name:'Comet puffer jacket',rarity:'epic',price:null,d:{m:'puffer',c1:'#2a2350',c:{main:'#2a2350',trim:'#8ff0e0',seam:'#ff7ad0'}}},
 {id:'top-vest-forest',slot:'top',name:'Forest puffer vest',rarity:'rare',price:140,d:{m:'vest',c1:'#2f4a3c',c:{main:'#2f4a3c',trim:'#22362c',sleeve:'#d9cdb4',seam:'#d9d9de'}}},
 {id:'top-vest-red',slot:'top',name:'Red puffer vest',rarity:'rare',price:140,d:{m:'vest',c1:'#a83232',c:{main:'#a83232',trim:'#7a2222',sleeve:'#3a3a44',seam:'#d9d9de'}}},
 {id:'top-vest-navy',slot:'top',name:'Navy puffer vest',rarity:'rare',price:140,d:{m:'vest',c1:'#26375a',c:{main:'#26375a',trim:'#1b2741',sleeve:'#e8e2d0',seam:'#d9a93a'}}},
 {id:'top-vest-lilac',slot:'top',name:'Lilac puffer vest',rarity:'rare',price:140,d:{m:'vest',c1:'#a98ad0',c:{main:'#a98ad0',trim:'#8468b0',sleeve:'#f4f1ea',seam:'#ffffff'}}},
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
 {id:'bottom-jeans-blue',slot:'bottom',name:'Blue jeans',rarity:'common',free:true,d:{m:'jeans',c1:'#41648f',c:{main:'#41648f',trim:'#35547b',cuff:'#9db7d3',seam:'#d9a24a'}}},
 {id:'bottom-jeans-dark',slot:'bottom',name:'Dark jeans',rarity:'common',price:55,d:{m:'jeans',c1:'#27354f',c:{main:'#27354f',trim:'#1e2a40',cuff:'#7f93b0',seam:'#c98f3f'}}},
 {id:'bottom-jeans-light',slot:'bottom',name:'Light jeans',rarity:'common',price:55,d:{m:'jeans',c1:'#86a7c7',c:{main:'#86a7c7',trim:'#6f90b1',cuff:'#d5e2ee',seam:'#f0ead8'}}},
 {id:'bottom-jeans-black',slot:'bottom',name:'Black jeans',rarity:'common',price:55,d:{m:'jeans',c1:'#2a2a30',c:{main:'#2a2a30',trim:'#1f1f24',cuff:'#5b5b66',seam:'#8b8b96'}}},
 {id:'bottom-jeans-rose',slot:'bottom',name:'Rose jeans',rarity:'rare',price:120,d:{m:'jeans',c1:'#c9828f',c:{main:'#c9828f',trim:'#b06d7a',cuff:'#f3d9dc',seam:'#fff1e6'}}},
 {id:'bottom-leggings-black',slot:'bottom',name:'Black leggings',rarity:'common',free:true,d:{m:'leggings',c1:'#2b2b36',c:{main:'#2b2b36',trim:'#3d3d4b'}}},
 {id:'bottom-leggings-navy',slot:'bottom',name:'Navy leggings',rarity:'common',price:45,d:{m:'leggings',c1:'#26345c',c:{main:'#26345c',trim:'#1b2747'}}},
 {id:'bottom-leggings-plum',slot:'bottom',name:'Plum leggings',rarity:'common',price:45,d:{m:'leggings',c1:'#5a2f5c',c:{main:'#5a2f5c',trim:'#432244'}}},
 {id:'bottom-leggings-forest',slot:'bottom',name:'Forest leggings',rarity:'common',price:45,d:{m:'leggings',c1:'#2f5140',c:{main:'#2f5140',trim:'#223d30'}}},
 {id:'bottom-sportleggings-pink',slot:'bottom',name:'Pink stripe leggings',rarity:'common',price:55,d:{m:'sportleggings',c1:'#2a3350',c:{main:'#2a3350',trim:'#ff7aa8'}}},
 {id:'bottom-sportleggings-teal',slot:'bottom',name:'Teal stripe leggings',rarity:'common',price:55,d:{m:'sportleggings',c1:'#2c2c34',c:{main:'#2c2c34',trim:'#4fd0c4'}}},
 {id:'bottom-sportleggings-sun',slot:'bottom',name:'Sunny stripe leggings',rarity:'common',price:55,d:{m:'sportleggings',c1:'#33363f',c:{main:'#33363f',trim:'#f2c14e'}}},
 {id:'bottom-sportleggings-uv',slot:'bottom',name:'Ultraviolet leggings',rarity:'rare',price:130,d:{m:'sportleggings',c1:'#3a2572',c:{main:'#3a2572',trim:'#8ff0e0'}}},
 {id:'bottom-sportleggings-flame',slot:'bottom',name:'Flame leggings',rarity:'epic',price:null,d:{m:'sportleggings',c1:'#241c22',c:{main:'#241c22',trim:'#ff6a2b'}}},
 {id:'bottom-bikeshorts-black',slot:'bottom',name:'Black bike shorts',rarity:'common',price:40,d:{m:'bikeshorts',c1:'#2b2b36',c:{main:'#2b2b36',trim:'#4a4a5a'}}},
 {id:'bottom-bikeshorts-blue',slot:'bottom',name:'Blue bike shorts',rarity:'common',price:40,d:{m:'bikeshorts',c1:'#2c4f8f',c:{main:'#2c4f8f',trim:'#1f3a6d'}}},
 {id:'bottom-bikeshorts-berry',slot:'bottom',name:'Berry bike shorts',rarity:'common',price:40,d:{m:'bikeshorts',c1:'#8a2f5c',c:{main:'#8a2f5c',trim:'#6b2146'}}},
 {id:'bottom-wideleg-sand',slot:'bottom',name:'Sand wide pants',rarity:'common',price:55,d:{m:'wideleg',c1:'#c9b28a',c:{main:'#c9b28a',trim:'#a98f66'}}},
 {id:'bottom-wideleg-black',slot:'bottom',name:'Black wide pants',rarity:'common',price:55,d:{m:'wideleg',c1:'#2a2a31',c:{main:'#2a2a31',trim:'#3e3e48'}}},
 {id:'bottom-wideleg-sage',slot:'bottom',name:'Sage wide pants',rarity:'common',price:55,d:{m:'wideleg',c1:'#8a9d7c',c:{main:'#8a9d7c',trim:'#6d8060'}}},
 {id:'bottom-wideleg-cream',slot:'bottom',name:'Cream wide pants',rarity:'rare',price:120,d:{m:'wideleg',c1:'#ece4d2',c:{main:'#ece4d2',trim:'#c9bc9f'}}},
 {id:'bottom-flares-brown',slot:'bottom',name:'Brown flares',rarity:'common',price:55,d:{m:'flares',c1:'#54402f',c:{main:'#54402f',trim:'#d9a35a'}}},
 {id:'bottom-flares-denim',slot:'bottom',name:'Denim flares',rarity:'common',price:55,d:{m:'flares',c1:'#3f638f',c:{main:'#3f638f',trim:'#d9a24a'}}},
 {id:'bottom-flares-disco',slot:'bottom',name:'Disco flares',rarity:'rare',price:130,d:{m:'flares',c1:'#6b2f8f',c:{main:'#6b2f8f',trim:'#f2c14e'}}},
 {id:'bottom-flares-star',slot:'bottom',name:'Starlight flares',rarity:'epic',price:null,d:{m:'flares',c1:'#23285a',c:{main:'#23285a',trim:'#b9d4ff'}}},
 {id:'bottom-cargos-olive',slot:'bottom',name:'Olive cargo pants',rarity:'common',price:55,d:{m:'cargos',c1:'#7b8055',c:{main:'#7b8055',trim:'#5d6140',pocket:'#6d724b'}}},
 {id:'bottom-cargos-khaki',slot:'bottom',name:'Khaki cargo pants',rarity:'common',price:55,d:{m:'cargos',c1:'#b4986a',c:{main:'#b4986a',trim:'#927a51',pocket:'#a48a5e'}}},
 {id:'bottom-cargos-black',slot:'bottom',name:'Black cargo pants',rarity:'common',price:55,d:{m:'cargos',c1:'#2d2d33',c:{main:'#2d2d33',trim:'#1f1f24',pocket:'#3b3b43'}}},
 {id:'bottom-cargos-storm',slot:'bottom',name:'Storm cargo pants',rarity:'rare',price:130,d:{m:'cargos',c1:'#56687a',c:{main:'#56687a',trim:'#3e4d5c',pocket:'#48596a'}}},
 {id:'bottom-pleated-navy',slot:'bottom',name:'Navy pleated skirt',rarity:'common',free:true,d:{m:'pleated',c1:'#2a3a63',c:{main:'#2a3a63',trim:'#f0eee4',under:'#23262f'}}},
 {id:'bottom-pleated-black',slot:'bottom',name:'Black pleated skirt',rarity:'common',price:50,d:{m:'pleated',c1:'#2c2c34',c:{main:'#2c2c34',trim:'#8b8b96',under:'#1f1f25'}}},
 {id:'bottom-pleated-wine',slot:'bottom',name:'Wine pleated skirt',rarity:'common',price:50,d:{m:'pleated',c1:'#7a2438',c:{main:'#7a2438',trim:'#f0dfb8',under:'#2b2b33'}}},
 {id:'bottom-pleated-white',slot:'bottom',name:'White pleated skirt',rarity:'rare',price:120,d:{m:'pleated',c1:'#ece8de',c:{main:'#ece8de',trim:'#2f66b0',under:'#3a3f4d'}}},
 {id:'bottom-plaid-red',slot:'bottom',name:'Red plaid skirt',rarity:'common',price:60,d:{m:'plaid',c1:'#8a2f38',c:{main:'#8a2f38',trim:'#f0dfb8',plaid:'#23304f',under:'#2b2b33'}}},
 {id:'bottom-plaid-green',slot:'bottom',name:'Green plaid skirt',rarity:'common',price:60,d:{m:'plaid',c1:'#2f5a44',c:{main:'#2f5a44',trim:'#f0dfb8',plaid:'#1d2f4a',under:'#2b2b33'}}},
 {id:'bottom-plaid-blue',slot:'bottom',name:'Blue plaid skirt',rarity:'common',price:60,d:{m:'plaid',c1:'#3a5a94',c:{main:'#3a5a94',trim:'#f4f1ea',plaid:'#1c2747',under:'#2b2b33'}}},
 {id:'bottom-plaid-candy',slot:'bottom',name:'Candy plaid skirt',rarity:'rare',price:130,d:{m:'plaid',c1:'#d9789a',c:{main:'#d9789a',trim:'#fff3f7',plaid:'#7a4fa0',under:'#4a3350'}}},
 {id:'bottom-aline-rose',slot:'bottom',name:'Rose skirt',rarity:'common',price:45,d:{m:'aline',c1:'#d98aa5',c:{main:'#d98aa5',trim:'#b9657f',under:'#3a2f38'}}},
 {id:'bottom-aline-sky',slot:'bottom',name:'Sky skirt',rarity:'common',price:45,d:{m:'aline',c1:'#7fb0d6',c:{main:'#7fb0d6',trim:'#5f91b8',under:'#2f3947'}}},
 {id:'bottom-aline-sunny',slot:'bottom',name:'Sunny skirt',rarity:'common',price:45,d:{m:'aline',c1:'#e3b545',c:{main:'#e3b545',trim:'#bf9130',under:'#3b3426'}}},
 {id:'bottom-aline-black',slot:'bottom',name:'Black skirt',rarity:'common',price:45,d:{m:'aline',c1:'#2c2c34',c:{main:'#2c2c34',trim:'#45444f',under:'#1f1f25'}}},
 {id:'bottom-denimskirt-blue',slot:'bottom',name:'Denim skirt',rarity:'common',price:50,d:{m:'denimskirt',c1:'#4f76a5',c:{main:'#4f76a5',trim:'#41648f',seam:'#d9a24a',under:'#2b2b33'}}},
 {id:'bottom-denimskirt-dark',slot:'bottom',name:'Dark denim skirt',rarity:'common',price:50,d:{m:'denimskirt',c1:'#2b3b58',c:{main:'#2b3b58',trim:'#212e47',seam:'#c98f3f',under:'#22232a'}}},
 {id:'bottom-denimskirt-white',slot:'bottom',name:'White denim skirt',rarity:'rare',price:120,d:{m:'denimskirt',c1:'#e6e6e2',c:{main:'#e6e6e2',trim:'#cfcfca',seam:'#b0a58c',under:'#4a4a52'}}},
 {id:'bottom-ruffle-lilac',slot:'bottom',name:'Lilac ruffle skirt',rarity:'rare',price:140,d:{m:'ruffle',c1:'#c9a7e0',c:{main:'#c9a7e0',trim:'#e3cdf2',frill:'#d3b5e8',under:'#4a3a57'}}},
 {id:'bottom-ruffle-coral',slot:'bottom',name:'Coral ruffle skirt',rarity:'rare',price:140,d:{m:'ruffle',c1:'#e8836f',c:{main:'#e8836f',trim:'#f7c3b2',frill:'#ee9886',under:'#4d302c'}}},
 {id:'bottom-ruffle-mint',slot:'bottom',name:'Mint ruffle skirt',rarity:'rare',price:140,d:{m:'ruffle',c1:'#8fd0b8',c:{main:'#8fd0b8',trim:'#d3f0e4',frill:'#a3dcc7',under:'#2f4a42'}}},
 {id:'bottom-ruffle-aurora',slot:'bottom',name:'Aurora ruffle skirt',rarity:'epic',price:null,d:{m:'ruffle',c1:'#4b3fa0',c:{main:'#4b3fa0',trim:'#8ff0e0',frill:'#7a5fd0',under:'#26214a'}}},
 {id:'bottom-midi-green',slot:'bottom',name:'Green long skirt',rarity:'common',price:60,d:{m:'midi',c1:'#4a7a5c',c:{main:'#4a7a5c',trim:'#365c44',under:'#2b2b33'}}},
 {id:'bottom-midi-navy',slot:'bottom',name:'Navy long skirt',rarity:'common',price:60,d:{m:'midi',c1:'#2c3c66',c:{main:'#2c3c66',trim:'#1f2b4c',under:'#23262f'}}},
 {id:'bottom-midi-rust',slot:'bottom',name:'Rust long skirt',rarity:'common',price:60,d:{m:'midi',c1:'#a85a35',c:{main:'#a85a35',trim:'#854425',under:'#33271f'}}},
 {id:'bottom-midi-royal',slot:'bottom',name:'Royal long skirt',rarity:'epic',price:300,lvl:4,d:{m:'midi',c1:'#5a2a86',c:{main:'#5a2a86',trim:'#e8b33a',under:'#2a1b3d'}}},
 {id:'bottom-midi-gold',slot:'bottom',name:'Golden long skirt',rarity:'legendary',price:null,d:{m:'midi',c1:'#c9952b',c:{main:'#c9952b',trim:'#fff0c9',under:'#3d2c10'}}},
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
 {id:'shoes-hightops-black',slot:'shoes',name:'Black high-tops',rarity:'common',free:true,d:{m:'hightops',c1:'#26252c',c:{main:'#26252c',sole:'#f3efe4',lace:'#f3efe4',trim:'#f3efe4'}}},
 {id:'shoes-hightops-red',slot:'shoes',name:'Red high-tops',rarity:'common',price:60,d:{m:'hightops',c1:'#b83232',c:{main:'#b83232',sole:'#f3efe4',lace:'#f3efe4',trim:'#f3efe4'}}},
 {id:'shoes-hightops-sky',slot:'shoes',name:'Sky high-tops',rarity:'common',price:60,d:{m:'hightops',c1:'#6aa6d6',c:{main:'#6aa6d6',sole:'#f3efe4',lace:'#f3efe4',trim:'#f3efe4'}}},
 {id:'shoes-hightops-lilac',slot:'shoes',name:'Lilac high-tops',rarity:'rare',price:130,d:{m:'hightops',c1:'#a98ad0',c:{main:'#a98ad0',sole:'#f7f1fb',lace:'#fff6d8',trim:'#f2c14e'}}},
 {id:'shoes-hightops-champ',slot:'shoes',name:'Champion high-tops',rarity:'epic',price:null,d:{m:'hightops',c1:'#1c1a22',c:{main:'#1c1a22',sole:'#e8b33a',lace:'#e8b33a',trim:'#e8b33a'}}},
 {id:'shoes-runners-blue',slot:'shoes',name:'Blue running shoes',rarity:'common',price:70,d:{m:'runners',c1:'#2f7fc4',c:{main:'#2f7fc4',sole:'#f3efe4',lace:'#f3efe4',trim:'#f28a2e'}}},
 {id:'shoes-runners-pink',slot:'shoes',name:'Pink running shoes',rarity:'common',price:70,d:{m:'runners',c1:'#e07aa0',c:{main:'#e07aa0',sole:'#f7f3ee',lace:'#f7f3ee',trim:'#5fc9c0'}}},
 {id:'shoes-runners-grey',slot:'shoes',name:'Grey running shoes',rarity:'common',price:70,d:{m:'runners',c1:'#7f858e',c:{main:'#7f858e',sole:'#f0f0ee',lace:'#f0f0ee',trim:'#c8f04a'}}},
 {id:'shoes-runners-comet',slot:'shoes',name:'Comet running shoes',rarity:'epic',price:300,lvl:4,d:{m:'runners',c1:'#2a2350',c:{main:'#2a2350',sole:'#8ff0e0',lace:'#8ff0e0',trim:'#ff7ad0'}}},
 {id:'shoes-rainboots-yellow',slot:'shoes',name:'Yellow rain boots',rarity:'common',price:60,d:{m:'rainboots',c1:'#f0bd1c',c:{main:'#f0bd1c',sole:'#2f3238',trim:'#d99f0f'}}},
 {id:'shoes-rainboots-red',slot:'shoes',name:'Red rain boots',rarity:'common',price:60,d:{m:'rainboots',c1:'#c43d3d',c:{main:'#c43d3d',sole:'#2f2426',trim:'#9c2a2a'}}},
 {id:'shoes-rainboots-green',slot:'shoes',name:'Frog green rain boots',rarity:'common',price:60,d:{m:'rainboots',c1:'#5a9a48',c:{main:'#5a9a48',sole:'#2c3a28',trim:'#417535'}}},
 {id:'shoes-rainboots-lilac',slot:'shoes',name:'Lilac rain boots',rarity:'rare',price:130,d:{m:'rainboots',c1:'#a98ad0',c:{main:'#a98ad0',sole:'#4a3a63',trim:'#8468b0'}}},
 {id:'shoes-kneeboots-brown',slot:'shoes',name:'Brown tall boots',rarity:'common',price:75,d:{m:'kneeboots',c1:'#5b3a28',c:{main:'#5b3a28',sole:'#2c1c15',trim:'#7d5236'}}},
 {id:'shoes-kneeboots-black',slot:'shoes',name:'Black tall boots',rarity:'common',price:75,d:{m:'kneeboots',c1:'#2a2930',c:{main:'#2a2930',sole:'#17161b',trim:'#4b4a55'}}},
 {id:'shoes-kneeboots-cream',slot:'shoes',name:'Cream tall boots',rarity:'rare',price:150,d:{m:'kneeboots',c1:'#e2d8c4',c:{main:'#e2d8c4',sole:'#8a6d4b',trim:'#b99f78'}}},
 {id:'shoes-kneeboots-ruby',slot:'shoes',name:'Ruby tall boots',rarity:'epic',price:null,d:{m:'kneeboots',c1:'#8e1f33',c:{main:'#8e1f33',sole:'#2a1116',trim:'#e8b33a'}}},
 {id:'shoes-furboots-tan',slot:'shoes',name:'Tan fuzzy boots',rarity:'common',price:75,d:{m:'furboots',c1:'#b87d45',c:{main:'#b87d45',sole:'#f0e4cc',fur:'#f4ead6',trim:'#8a5a30'}}},
 {id:'shoes-furboots-grey',slot:'shoes',name:'Grey fuzzy boots',rarity:'common',price:75,d:{m:'furboots',c1:'#82858d',c:{main:'#82858d',sole:'#e6e6e4',fur:'#f3f2ef',trim:'#5e6169'}}},
 {id:'shoes-furboots-pink',slot:'shoes',name:'Pink fuzzy boots',rarity:'rare',price:150,d:{m:'furboots',c1:'#d98aa5',c:{main:'#d98aa5',sole:'#fff1f4',fur:'#fff6f8',trim:'#b9657f'}}},
 {id:'shoes-furboots-frost',slot:'shoes',name:'Frost fuzzy boots',rarity:'epic',price:null,d:{m:'furboots',c1:'#7fc4e0',c:{main:'#7fc4e0',sole:'#f2fbff',fur:'#ffffff',trim:'#4f8fb8'}}},
 {id:'shoes-flats-rose',slot:'shoes',name:'Rose bow flats',rarity:'common',free:true,d:{m:'flats',c1:'#d9688a',c:{main:'#d9688a',sole:'#5a2438',bow:'#f3a8bf'}}},
 {id:'shoes-flats-black',slot:'shoes',name:'Black bow flats',rarity:'common',price:50,d:{m:'flats',c1:'#2a2930',c:{main:'#2a2930',sole:'#17161b',bow:'#55545f'}}},
 {id:'shoes-flats-cream',slot:'shoes',name:'Cream bow flats',rarity:'common',price:50,d:{m:'flats',c1:'#e8dcc6',c:{main:'#e8dcc6',sole:'#8a6d4b',bow:'#c9a57a'}}},
 {id:'shoes-flats-ruby',slot:'shoes',name:'Ruby slippers',rarity:'rare',price:140,d:{m:'flats',c1:'#b3182f',c:{main:'#b3182f',sole:'#4a0d18',bow:'#ff5a6e'}}},
 {id:'shoes-maryjanes-black',slot:'shoes',name:'Black Mary Janes',rarity:'common',price:60,d:{m:'maryjanes',c1:'#26222a',c:{main:'#26222a',sole:'#17151b',trim:'#d9b45a',sock:'#f4f1ea'}}},
 {id:'shoes-maryjanes-wine',slot:'shoes',name:'Wine Mary Janes',rarity:'common',price:60,d:{m:'maryjanes',c1:'#6b2033',c:{main:'#6b2033',sole:'#2b1118',trim:'#d9b45a',sock:'#f4ead6'}}},
 {id:'shoes-maryjanes-navy',slot:'shoes',name:'Navy Mary Janes',rarity:'common',price:60,d:{m:'maryjanes',c1:'#26355c',c:{main:'#26355c',sole:'#141c33',trim:'#e6e9f2',sock:'#f2b8c8'}}},
 {id:'shoes-maryjanes-mint',slot:'shoes',name:'Mint Mary Janes',rarity:'rare',price:130,d:{m:'maryjanes',c1:'#7cc4ac',c:{main:'#7cc4ac',sole:'#3a6a5b',trim:'#fff0c9',sock:'#fff6e6'}}},
 {id:'shoes-sandals-brown',slot:'shoes',name:'Brown sandals',rarity:'common',price:45,d:{m:'sandals',c1:'#a86b3c',c:{main:'#a86b3c',sole:'#e0c196',trim:'#e9c46a'}}},
 {id:'shoes-sandals-white',slot:'shoes',name:'White sandals',rarity:'common',price:45,d:{m:'sandals',c1:'#ece8de',c:{main:'#ece8de',sole:'#c9a57a',trim:'#e9c46a'}}},
 {id:'shoes-sandals-hero',slot:'shoes',name:'Golden hero sandals',rarity:'rare',price:140,d:{m:'sandals',c1:'#d9a93a',c:{main:'#d9a93a',sole:'#6b4524',trim:'#fff0c9'}}},
 {id:'shoes-slides-blue',slot:'shoes',name:'Blue slides',rarity:'common',free:true,d:{m:'slides',c1:'#2f4f8f',c:{main:'#2f4f8f',sole:'#26282f',trim:'#f4f1ea'}}},
 {id:'shoes-slides-black',slot:'shoes',name:'Black slides',rarity:'common',price:40,d:{m:'slides',c1:'#2c2c34',c:{main:'#2c2c34',sole:'#1a1a1f',trim:'#f4f1ea'}}},
 {id:'shoes-slides-pink',slot:'shoes',name:'Pink slides',rarity:'common',price:40,d:{m:'slides',c1:'#e07aa0',c:{main:'#e07aa0',sole:'#f7e6ec',trim:'#fff6f8'}}},
 {id:'shoes-slides-lime',slot:'shoes',name:'Lime slides',rarity:'common',price:40,d:{m:'slides',c1:'#8fc43a',c:{main:'#8fc43a',sole:'#2c3a1c',trim:'#f4f1ea'}}},
 {id:'shoes-loafers-brown',slot:'shoes',name:'Brown loafers',rarity:'common',price:60,d:{m:'loafers',c1:'#7a4a30',c:{main:'#7a4a30',sole:'#33201a',trim:'#d9b45a'}}},
 {id:'shoes-loafers-black',slot:'shoes',name:'Black loafers',rarity:'common',price:60,d:{m:'loafers',c1:'#2a2930',c:{main:'#2a2930',sole:'#17161b',trim:'#d9b45a'}}},
 {id:'shoes-loafers-wine',slot:'shoes',name:'Wine loafers',rarity:'rare',price:130,d:{m:'loafers',c1:'#6b2033',c:{main:'#6b2033',sole:'#2b1118',trim:'#e9d8a6'}}},
 {id:'shoes-bunny-white',slot:'shoes',name:'Bunny slippers',rarity:'rare',price:150,d:{m:'bunny',c1:'#f1ece6',c:{main:'#f1ece6',sole:'#d9b8c0',trim:'#f29ab2',lace:'#2a2430'}}},
 {id:'shoes-bunny-pink',slot:'shoes',name:'Pink bunny slippers',rarity:'rare',price:150,d:{m:'bunny',c1:'#f0a9be',c:{main:'#f0a9be',sole:'#b9657f',trim:'#fff1f4',lace:'#3a2430'}}},
 {id:'shoes-bunny-night',slot:'shoes',name:'Moon bunny slippers',rarity:'epic',price:null,d:{m:'bunny',c1:'#4a4585',c:{main:'#4a4585',sole:'#2a2350',trim:'#b9d4ff',lace:'#ffe08a'}}},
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
 {id:'extra-wings-gold',slot:'extra',name:'Golden wings',rarity:'legendary',price:null,d:{m:'wings',c1:'#e8b84a',c:{main:'#e8b84a',trim:'#fff0c9'}}},
 {id:'extra-necklace-sapphire',slot:'extra',name:'Sapphire necklace',rarity:'common',price:60,d:{m:'necklace',c1:'#e2b53a',c:{main:'#e2b53a',gem:'#3a8fe0',trim:'#e2b53a'}}},
 {id:'extra-necklace-ruby',slot:'extra',name:'Ruby necklace',rarity:'common',price:60,d:{m:'necklace',c1:'#e2b53a',c:{main:'#e2b53a',gem:'#d23b4b',trim:'#e2b53a'}}},
 {id:'extra-necklace-emerald',slot:'extra',name:'Emerald necklace',rarity:'rare',price:130,d:{m:'necklace',c1:'#cfd4db',c:{main:'#cfd4db',gem:'#2fae72',trim:'#cfd4db'}}},
 {id:'extra-pearls-white',slot:'extra',name:'Pearl necklace',rarity:'common',price:60,d:{m:'pearls',c1:'#f3eee4',c:{main:'#f3eee4'}}},
 {id:'extra-pearls-rose',slot:'extra',name:'Rose pearls',rarity:'common',price:60,d:{m:'pearls',c1:'#f0b9c4',c:{main:'#f0b9c4'}}},
 {id:'extra-pearls-black',slot:'extra',name:'Black pearls',rarity:'rare',price:130,d:{m:'pearls',c1:'#3a3850',c:{main:'#3a3850'}}},
 {id:'extra-bandana-red',slot:'extra',name:'Red bandana',rarity:'common',price:45,d:{m:'bandana',c1:'#b8362f',c:{main:'#b8362f',trim:'#f4efe7',main2:'#b8362f'}}},
 {id:'extra-bandana-blue',slot:'extra',name:'Blue bandana',rarity:'common',price:45,d:{m:'bandana',c1:'#2c5aa0',c:{main:'#2c5aa0',trim:'#f4efe7',main2:'#2c5aa0'}}},
 {id:'extra-bandana-black',slot:'extra',name:'Black bandana',rarity:'common',price:45,d:{m:'bandana',c1:'#2b2a31',c:{main:'#2b2a31',trim:'#f4efe7',main2:'#2b2a31'}}},
 {id:'extra-bandana-sun',slot:'extra',name:'Sunny bandana',rarity:'common',price:45,d:{m:'bandana',c1:'#e8a92f',c:{main:'#e8a92f',trim:'#7a2f1f',main2:'#e8a92f'}}},
 {id:'extra-lei-hibiscus',slot:'extra',name:'Hibiscus lei',rarity:'common',price:65,d:{m:'lei',c1:'#e85d8a',c:{main:'#e85d8a',flap:'#fff3e0',trim:'#4f8a4b',gem:'#f2c14e'}}},
 {id:'extra-lei-plumeria',slot:'extra',name:'Plumeria lei',rarity:'common',price:65,d:{m:'lei',c1:'#fff6e6',c:{main:'#fff6e6',flap:'#ffd873',trim:'#5b9a56',gem:'#f29a3a'}}},
 {id:'extra-lei-orchid',slot:'extra',name:'Orchid lei',rarity:'rare',price:140,d:{m:'lei',c1:'#a071d6',c:{main:'#a071d6',flap:'#e9dcfa',trim:'#3f7a4b',gem:'#ffe07a'}}},
 {id:'extra-neckphones-mint',slot:'extra',name:'Neon neck headphones',rarity:'common',price:70,d:{m:'neckphones',c1:'#26252c',c:{main:'#26252c',trim:'#3df2e0'}}},
 {id:'extra-neckphones-white',slot:'extra',name:'White neck headphones',rarity:'common',price:70,d:{m:'neckphones',c1:'#eceae4',c:{main:'#eceae4',trim:'#ff7a59'}}},
 {id:'extra-neckphones-pink',slot:'extra',name:'Pink neck headphones',rarity:'rare',price:140,d:{m:'neckphones',c1:'#f0a6bf',c:{main:'#f0a6bf',trim:'#fff3f7'}}},
 {id:'extra-satchel-brown',slot:'extra',name:'Leather satchel',rarity:'common',price:70,d:{m:'satchel',c1:'#8a5a34',c:{main:'#8a5a34',flap:'#a8713f',gem:'#e8b84a',trim:'#5a3820'}}},
 {id:'extra-satchel-green',slot:'extra',name:'Canvas satchel',rarity:'common',price:70,d:{m:'satchel',c1:'#5f7350',c:{main:'#5f7350',flap:'#748a62',gem:'#d9d2b8',trim:'#3e4c35'}}},
 {id:'extra-satchel-red',slot:'extra',name:'Red satchel',rarity:'common',price:70,d:{m:'satchel',c1:'#9c3434',c:{main:'#9c3434',flap:'#b84848',gem:'#e8d9b0',trim:'#5c1f1f'}}},
 {id:'extra-bearpack-brown',slot:'extra',name:'Teddy backpack',rarity:'rare',price:170,d:{m:'bearpack',c1:'#a8713f',c:{main:'#a8713f',flap:'#e8cfa8',gem:'#241710',trim:'#6b4426'}}},
 {id:'extra-bearpack-panda',slot:'extra',name:'Panda backpack',rarity:'rare',price:170,d:{m:'bearpack',c1:'#f1eee8',c:{main:'#f1eee8',flap:'#2b2a31',gem:'#6a6570',trim:'#2b2a31'}}},
 {id:'extra-bearpack-pink',slot:'extra',name:'Pink bear backpack',rarity:'rare',price:170,d:{m:'bearpack',c1:'#eba0b8',c:{main:'#eba0b8',flap:'#fff0f4',gem:'#5a2a3c',trim:'#b86a84'}}},
 {id:'extra-shellpack-green',slot:'extra',name:'Turtle shell backpack',rarity:'rare',price:160,d:{m:'shellpack',c1:'#4f8a4b',c:{main:'#4f8a4b',flap:'#e8cf8a',trim:'#6b4426'}}},
 {id:'extra-shellpack-blue',slot:'extra',name:'Sea turtle backpack',rarity:'rare',price:160,d:{m:'shellpack',c1:'#2f7f9c',c:{main:'#2f7f9c',flap:'#cfe8dc',trim:'#2a4a5c'}}},
 {id:'extra-skateboard-blue',slot:'extra',name:'Blue skateboard',rarity:'rare',price:150,d:{m:'skateboard',c1:'#2f8fb8',c:{main:'#2f8fb8',flap:'#c9ccd4',trim:'#f2c14e',gem:'#f4efe7',loop:'#2b2a31'}}},
 {id:'extra-skateboard-pink',slot:'extra',name:'Pink skateboard',rarity:'rare',price:150,d:{m:'skateboard',c1:'#e0608c',c:{main:'#e0608c',flap:'#c9ccd4',trim:'#6fe0d0',gem:'#fff3f7',loop:'#2b2a31'}}},
 {id:'extra-skateboard-black',slot:'extra',name:'Street skateboard',rarity:'rare',price:150,d:{m:'skateboard',c1:'#2b2a31',c:{main:'#2b2a31',flap:'#b9bcc6',trim:'#d7402f',gem:'#d7402f',loop:'#17161c'}}},
 {id:'extra-guitar-wood',slot:'extra',name:'Acoustic guitar',rarity:'rare',price:180,d:{m:'guitar',c1:'#b5702f',c:{main:'#b5702f',trim:'#3a2418',flap:'#241710',gem:'#efe6d3',loop:'#2b2a31'}}},
 {id:'extra-guitar-red',slot:'extra',name:'Cherry guitar',rarity:'rare',price:180,d:{m:'guitar',c1:'#a82a2a',c:{main:'#a82a2a',trim:'#2a1a18',flap:'#1a1010',gem:'#efe6d3',loop:'#2b2a31'}}},
 {id:'extra-guitar-sky',slot:'extra',name:'Sky guitar',rarity:'rare',price:180,d:{m:'guitar',c1:'#4f9ac9',c:{main:'#4f9ac9',trim:'#f1e4c8',flap:'#21323f',gem:'#f4efe7',loop:'#2b2a31'}}},
 {id:'extra-cape-red',slot:'extra',name:'Hero cape',rarity:'rare',price:180,d:{m:'cape',c1:'#8f2a35',c:{main:'#8f2a35',trim:'#e8b84a',gem:'#4aa8ff'}}},
 {id:'extra-cape-blue',slot:'extra',name:'Royal blue cape',rarity:'rare',price:180,d:{m:'cape',c1:'#27478f',c:{main:'#27478f',trim:'#d9dde6',gem:'#e8b84a'}}},
 {id:'extra-cape-green',slot:'extra',name:'Forest cape',rarity:'rare',price:180,d:{m:'cape',c1:'#2f5a44',c:{main:'#2f5a44',trim:'#c9a15a',gem:'#f2c14e'}}},
 {id:'extra-cape-night',slot:'extra',name:'Starlit cape',rarity:'epic',price:null,d:{m:'cape',c1:'#2d2358',c:{main:'#2d2358',trim:'#8ff0e0',gem:'#ff7ee0'}}},
 {id:'extra-cape-tower',slot:'extra',name:'Tower cape',rarity:'epic',price:null,quest:1,d:{m:'cape',c1:'#23262e',c:{main:'#23262e',trim:'#e0a63a',gem:'#ff5a36'}}},   // floor 10 of the Tower of Trials
 {id:'extra-wings-tower',slot:'extra',name:'Tower wings',rarity:'epic',price:null,quest:1,d:{m:'wings',c1:'#23262e',c:{main:'#23262e',trim:'#e0a63a'}}},   // floor 25
 {id:'extra-dragonwings-tower',slot:'extra',name:'Tower dragon wings',rarity:'legendary',price:null,quest:1,d:{m:'dragonwings',c1:'#23262e',c:{main:'#23262e',trim:'#e0a63a',gem:'#ff5a36'}}},   // floor 50
 // battle pass, season 1 "Northern lights" (realm-pass.js). quest: never sold, never in a drop
 {id:'top-varsity-aurora',slot:'top',name:'Northern lights jacket',rarity:'epic',price:null,quest:1,d:{m:'varsity',c1:'#16243f',c:{main:'#16243f',trim:'#5ff0c0',sleeve:'#3f3a8c'}}},
 {id:'top-hoodie-aurora',slot:'top',name:'Northern lights hoodie',rarity:'epic',price:null,quest:1,d:{m:'hoodie',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#5ff0c0'}}},
 {id:'bottom-joggers-aurora',slot:'bottom',name:'Northern lights joggers',rarity:'epic',price:null,quest:1,d:{m:'joggers',c1:'#16243f',c:{main:'#16243f',trim:'#5ff0c0'}}},
 {id:'shoes-hightops-aurora',slot:'shoes',name:'Northern lights high-tops',rarity:'epic',price:null,quest:1,d:{m:'hightops',c1:'#16243f',c:{main:'#16243f',sole:'#5ff0c0',lace:'#5ff0c0',trim:'#8a6cf0'}}},
 {id:'hat-pom-aurora',slot:'hat',name:'Northern lights beanie',rarity:'epic',price:null,quest:1,d:{m:'pom',c1:'#16243f',c:{main:'#16243f',trim:'#8a6cf0',pom:'#5ff0c0'}}},
 {id:'eyewear-shades-aurora',slot:'eyewear',name:'Northern lights shades',rarity:'epic',price:null,quest:1,d:{m:'shades',c1:'#16243f',c:{main:'#16243f',lens:'#2fae9a'}}},
 {id:'extra-backpack-aurora',slot:'extra',name:'Northern lights backpack',rarity:'epic',price:null,quest:1,d:{m:'backpack',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#16243f',flap:'#5ff0c0',loop:'#16243f'}}},
 {id:'extra-cape-aurora',slot:'extra',name:'Northern lights cape',rarity:'legendary',price:null,quest:1,d:{m:'cape',c1:'#16243f',c:{main:'#16243f',trim:'#5ff0c0',gem:'#8a6cf0'}}},
 {id:'top-tee-polar',slot:'top',name:'Polar tee',rarity:'rare',price:null,quest:1,d:{m:'tee',c1:'#16243f',c:{main:'#16243f',trim:'#5ff0c0'}}},
 {id:'top-turtleneck-polar',slot:'top',name:'Glacier turtleneck',rarity:'rare',price:null,quest:1,d:{m:'turtleneck',c1:'#8cc8e8',c:{main:'#8cc8e8',trim:'#6aa9cf'}}},
 {id:'top-sweater-polar',slot:'top',name:'Starlit sweater',rarity:'rare',price:null,quest:1,d:{m:'sweater',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#dfeefa'}}},
 {id:'bottom-shorts-polar',slot:'bottom',name:'Polar shorts',rarity:'rare',price:null,quest:1,d:{m:'shorts',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#5ff0c0'}}},
 {id:'bottom-leggings-polar',slot:'bottom',name:'Polar leggings',rarity:'rare',price:null,quest:1,d:{m:'leggings',c1:'#1f7a72',c:{main:'#1f7a72',trim:'#16243f'}}},
 {id:'bottom-cargos-polar',slot:'bottom',name:'Polar cargo pants',rarity:'rare',price:null,quest:1,d:{m:'cargos',c1:'#33486e',c:{main:'#33486e',trim:'#16243f',pocket:'#41598a'}}},
 {id:'bottom-pleated-polar',slot:'bottom',name:'Starlit pleated skirt',rarity:'rare',price:null,quest:1,d:{m:'pleated',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#5ff0c0',under:'#16243f'}}},
 {id:'shoes-sneakers-polar',slot:'shoes',name:'Polar sneakers',rarity:'rare',price:null,quest:1,d:{m:'sneakers',c1:'#dfeefa',c:{main:'#dfeefa',sole:'#5ff0c0',lace:'#8a6cf0'}}},
 {id:'shoes-furboots-polar',slot:'shoes',name:'Glacier fuzzy boots',rarity:'rare',price:null,quest:1,d:{m:'furboots',c1:'#16243f',c:{main:'#16243f',sole:'#dfeefa',fur:'#5ff0c0',trim:'#8a6cf0'}}},
 {id:'hat-capback-polar',slot:'hat',name:'Backwards polar cap',rarity:'rare',price:null,quest:1,d:{m:'capback',c1:'#3f3a8c',c:{main:'#3f3a8c',trim:'#5ff0c0'}}},
 {id:'hat-headphones-polar',slot:'hat',name:'Polar headphones',rarity:'rare',price:null,quest:1,d:{m:'headphones',c1:'#dfeefa',c:{main:'#dfeefa',trim:'#5ff0c0'}}},
 {id:'hat-crown-polar',slot:'hat',name:'Ice crown',rarity:'legendary',price:null,quest:1,d:{m:'crown',c1:'#8cc8e8',c:{main:'#8cc8e8',trim:'#dfeefa',gem:'#8a6cf0'}}},
 {id:'eyewear-round-polar',slot:'eyewear',name:'Glacier glasses',rarity:'rare',price:null,quest:1,d:{m:'round',c1:'#2fae9a',c:{main:'#2fae9a'}}},
 {id:'eyewear-goggles-polar',slot:'eyewear',name:'Polar goggles',rarity:'rare',price:null,quest:1,d:{m:'goggles',c1:'#dfeefa',c:{main:'#dfeefa',lens:'#8a6cf0',trim:'#5ff0c0'}}},
 {id:'extra-scarf-polar',slot:'extra',name:'Aurora scarf',rarity:'rare',price:null,quest:1,d:{m:'scarf',c1:'#2fae9a',c:{main:'#2fae9a',trim:'#3f3a8c'}}},
 {id:'extra-necklace-polar',slot:'extra',name:'Starlit necklace',rarity:'rare',price:null,quest:1,d:{m:'necklace',c1:'#cfd4db',c:{main:'#cfd4db',gem:'#5ff0c0',trim:'#cfd4db'}}},
 {id:'extra-skateboard-polar',slot:'extra',name:'Polar skateboard',rarity:'rare',price:null,quest:1,d:{m:'skateboard',c1:'#16243f',c:{main:'#16243f',flap:'#c9ccd4',trim:'#5ff0c0',gem:'#8a6cf0',loop:'#17161c'}}},
 {id:'extra-butterfly-polar',slot:'extra',name:'Aurora butterfly wings',rarity:'legendary',price:null,quest:1,d:{m:'butterfly',c1:'#5ff0c0',c:{main:'#5ff0c0',trim:'#3f3a8c',gem:'#dfeefa'}}},
 {id:'extra-foxtail-fox',slot:'extra',name:'Fox tail',rarity:'epic',price:300,lvl:4,d:{m:'foxtail',c1:'#d9742e',c:{main:'#d9742e',trim:'#f4efe3'}}},
 {id:'extra-foxtail-wolf',slot:'extra',name:'Wolf tail',rarity:'epic',price:300,lvl:4,d:{m:'foxtail',c1:'#6f7480',c:{main:'#6f7480',trim:'#e6e8ee'}}},
 {id:'extra-foxtail-spirit',slot:'extra',name:'Spirit fox tail',rarity:'epic',price:null,d:{m:'foxtail',c1:'#f1eef8',c:{main:'#f1eef8',trim:'#7fd0ff'}}},
 {id:'extra-jetpack-silver',slot:'extra',name:'Rocket jetpack',rarity:'epic',price:360,lvl:4,d:{m:'jetpack',c1:'#c9ccd4',c:{main:'#c9ccd4',trim:'#2b2a31',flap:'#d7402f',gem:'#ffab2e'}}},
 {id:'extra-jetpack-black',slot:'extra',name:'Stealth jetpack',rarity:'epic',price:null,d:{m:'jetpack',c1:'#33323c',c:{main:'#33323c',trim:'#17161c',flap:'#3df2e0',gem:'#66e6ff'}}},
 {id:'extra-butterfly-pink',slot:'extra',name:'Butterfly wings',rarity:'epic',price:340,lvl:4,d:{m:'butterfly',c1:'#e88ca6',c:{main:'#e88ca6',trim:'#4a2438',gem:'#fff0b8'}}},
 {id:'extra-butterfly-blue',slot:'extra',name:'Morpho wings',rarity:'epic',price:null,d:{m:'butterfly',c1:'#3f93e0',c:{main:'#3f93e0',trim:'#17213f',gem:'#d9f2ff'}}},
 {id:'extra-butterfly-sun',slot:'extra',name:'Monarch wings',rarity:'epic',price:null,d:{m:'butterfly',c1:'#f08a2c',c:{main:'#f08a2c',trim:'#2a1a18',gem:'#fff3e0'}}},
 {id:'extra-dragonwings-red',slot:'extra',name:'Dragon wings',rarity:'epic',price:null,d:{m:'dragonwings',c1:'#a8372f',c:{main:'#a8372f',trim:'#4a1a1a',gem:'#f0e3c0'}}},
 {id:'extra-dragonwings-shadow',slot:'extra',name:'Shadow dragon wings',rarity:'epic',price:null,d:{m:'dragonwings',c1:'#4b3a78',c:{main:'#4b3a78',trim:'#1f1a30',gem:'#cfc6ea'}}},
 {id:'extra-dragonwings-gold',slot:'extra',name:'Golden dragon wings',rarity:'legendary',price:null,d:{m:'dragonwings',c1:'#f0b93a',c:{main:'#f0b93a',trim:'#8a4a12',gem:'#fff3cf'}}}];

/* ---------- the face and hair choices. Saved in equip.a by letter or by place in the colour list. ---------- */
const SKIN3=[['#f4cdb2','Fair'],['#e9b892','Light'],['#d39c70','Tan'],['#c08a5c','Olive'],['#a87047','Golden brown'],['#8a5636','Brown'],['#6b4029','Deep brown'],['#4c2d20','Dark']];
const HAIRC=['#1c1a1f','#4a2f1d','#8a5a2b','#d9b36a','#c0392b','#e8e4dc','#3d6bff','#ff5fa2','#38d39f','#8e3b1f','#8a8d94','#f1e2b0','#7a3cff','#ff8a1f','#1fb5c9','#c3b4ff'];
const EYEC=['#5a3a22','#2b1a10','#7a6a2a','#3f7a4a','#3f6fae','#6f7d8a','#b8741a','#6a4bb0','#2f8f8a','#9aa7b4'];
const LOOK3={hair:{A:'Short crop',B:'Side part',C:'Curly',D:'Long',E:'High ponytail',F:'Braids',G:'Buzz cut',H:'Bob',I:'Top bun',J:'Space buns',K:'Pigtails',L:'Cornrows',M:'Spiky',N:'Mohawk',O:'Short locs',P:'Flat top',Q:'Long waves',R:'Afro puffs',S:'Curly fade',T:'Pixie',U:'Side braid',V:'Half-up bun',W:'Long locs',X:'Low bun',Y:'Ringlets',Z:'Swept back',S1:'Shag',S2:'Long with fringe',S3:'Bubble pigtails','':'None'},eyes:{A:'Friendly',B:'Determined',C:'Calm',D:'Curious',E:'Confident',F:'Cheerful',G:'Almond',H:'Sleepy',I:'Bright',J:'Long lashes',K:'Gentle',L:'Narrow',M:'Happy',N:'Wink'},brows:{A:'Soft',B:'Strong',C:'Straight',D:'Raised',E:'Sharp',F:'Curved',G:'Bushy',H:'Thin',I:'Shaved line',J:'Worried',K:'High arch',L:'Short'},nose:{A:'Round',B:'Straight',C:'Broad',D:'Small',E:'Slim',F:'Soft',G:'Wide',H:'Button',I:'Long',J:'Arched',K:'Pointed',L:'Strong'},mouth:{A:'Smile',B:'Firm',C:'Level',D:'Surprised',E:'Smirk',F:'Big smile',G:'Grin',H:'Laughing',I:'Small smile',J:'Tongue out',K:'Pout',L:'Braces',M:'Frown',N:'Full lips'},
  marks:{'':'None',A:'Freckles',B:'Beauty mark',C:'Rosy cheeks',D:'Dimples',E:'Freckles and blush',F:'Bandage',G:'Team stripes',H:'Star stickers',I:'Scar',J:'Vitiligo'},beard:{'':'None',A:'Stubble',B:'Mustache',C:'Goatee',D:'Short beard',E:'Long beard',F:'Curled mustache'}};
// the order the choices are shown in: short hair by length, then long hair by kind; faces from quiet to bold. Anything not listed comes last
const HAIR_SHORT=['','G','A','B','Z','M','P','N','L','S','C','O','T'],LOOK_ORDER={hair:[...HAIR_SHORT,'H','S1','D','S2','V','Q','Y','W','F','U','E','S3','K','I','X','J','R'],eyes:[...'ACKGEBLHDIFMJN'],brows:[...'HAFKDJCLEBGI'],nose:[...'HDFEKBAJILCG'],mouth:[...'IAECBNKMFGLHDJ']};
const lookKeys=k=>{const o=LOOK_ORDER[k]||[],all=Object.keys(LOOK3[k]);return[...o.filter(x=>all.includes(x)),...all.filter(x=>!o.includes(x)).sort((a,b)=>(b==='')-(a===''))]};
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
const BACKWEAR=['backpack','wings','cape','guitar','skateboard','satchel','jetpack','butterfly','dragonwings','foxtail','bearpack','shellpack'],TALLBOOTS=['rainboots','kneeboots','furboots'],itemView=i=>i.slot==='extra'&&BACKWEAR.includes(i.d.m)?i.d.m:i.slot==='shoes'&&TALLBOOTS.includes(i.d.m)?'boots':i.slot;
const GIRL_HAIR='D D E E F F C C H H I J K Q Q R T U V W X Y Y S1 S2 S2 S3'.split(' '),BOY_HAIR='A A A B B B C C F G G L M M O P S S W Z Z S1'.split(' ');
function randLook(g){const r=n=>Math.random()*n|0,one=a=>a[r(a.length)],s=one(START3);
  return{a:{skin:r(SKIN3.length),hair:one(g==='f'?GIRL_HAIR:BOY_HAIR),hairc:Math.random()<.92?r(4):r(HAIRC.length),eyes:one(g==='f'?'ABCDEFGIJKL':'ABCDEFGHIKL'),eyec:r(EYEC.length),brows:one(g==='f'?'AACDFHKL':'ABBCFGIL'),nose:one('ABCDEFGHIJKL'),mouth:one('AAACEFGHILN'),marks:Math.random()<.7?'':one('ABCDE'),beard:''},top:s[0],bottom:s[1],shoes:s[2]}}
const lookIsDefault=e=>!e||!e.a&&['skin','hair','hairc','face','shape','eyes','eyec','brows','nose','det'].every(k=>k==='skin'?(e.skin==null||e.skin===3):!e[k]);

/* ---------- the flat clothes, hats, accessories and sidekicks are gone: coins spent on them come back once, when the student opens the site ---------- */
const OLD2D={25:'top-tee-blk top-tee-navy top-tee-mint acc-star',30:'head-beanie-gray head-beanie-volt head-beanie-red head-beanie-navy head-beanie-pink acc-whiskers acc-hearts',35:'head-band-white head-band-blk acc-paint head-clips head-clips-pink acc-bolt acc-studs',40:'top-hood-volt top-hood-cream head-bandana top-hood-red top-hood-forest top-hood-sky top-hood-lav top-hood-orange acc-glasses-round acc-glasses-square top-g-bolt top-g-star top-g-heart top-g-smile top-g-planet top-g-atom top-g-pi top-g-aplus top-g-note top-g-paw head-flower-pink head-flower-white head-sunvisor head-sunvisor-pink acc-lanyard acc-whistle acc-glasses-red acc-glasses-clear',45:'top-stripe-bw top-stripe-rg head-bow acc-bowtie top-polo-white top-polo-navy top-polo-mint top-polo-pink head-beret-red head-beret-blk head-beret-pink head-earmuffs head-earmuffs-blue head-pom-red head-pom-blue head-pom-mint acc-hoops acc-hoops-silver acc-tie-red acc-tie-navy acc-tie-green acc-bowtie-blue',50:'head-cap-blk head-cap-red head-cap-white head-cap-green acc-earbuds top-zip-gray top-zip-maroon acc-3d acc-backpack acc-backpack-blk',55:'acc-scarf-red acc-scarf-blue top-flannel-red top-flannel-blue top-flannel-green top-flannel-yellow head-bear head-catband head-catband-white acc-scarf-yellow acc-scarf-green',60:'top-jersey-red top-jersey-blue top-jersey-green top-jersey-purple acc-shades top-knit-red top-knit-green top-knit-navy top-knit-cream top-track-red top-track-blk top-track-teal top-track-purple top-cardigan-oat top-cardigan-green head-hardhat head-hardhat-orange head-goggles-lab',65:'top-overalls',70:'head-bucket-tan head-bucket-blk top-denim top-denim-light top-rain-yellow',100:'head-cap-back head-cap-back-blk head-santa acc-pins',110:'top-jersey-pink head-bucket-pink top-overalls-pink top-cardigan-lav top-rain-red head-bunny acc-heart-red acc-heart-pink',120:'top-bomber-olive top-bomber-pink head-party acc-glasses-gold top-denim-blk top-floral-blue top-floral-red head-chef head-antlers acc-bowtie-gold',130:'top-tiedye acc-shades-sport top-vest-red top-vest-blk head-propeller head-goggles',140:'head-flowers top-labcoat head-fedora head-fedora-tan acc-aviators acc-neckphones acc-neckphones-white',150:'head-headset top-puffer-blk top-puffer-ice top-puffer-orange acc-chain head-cowboy head-cowboy-blk head-frog acc-pearls',160:'top-chef acc-aviators-blue',170:'head-headset-white head-headset-red',180:'top-bomber-blk',200:'top-varsity-navy top-varsity-red',220:'top-suit-navy acc-chain-gold',250:'head-grad',260:'top-varsity-blk',300:'top-jersey-gold top-hood-uv head-visor head-cat top-suit-white top-galaxy head-visor-pink head-wizard head-horns acc-led acc-monocle top-robe top-robe-crimson head-astro head-sprout acc-chain-rose',350:'acc-starshades',380:'head-viking',400:'acc-medal',420:'head-tiara',450:'head-tophat',500:'top-holo head-crown head-halo top-jersey-allstar top-gold head-crown-ice acc-diamond top-rainbow head-crown-rose',550:'top-astro'};
// the drawn sidekicks, gone the same way: the full shop price, and 150, 300 or 500 for the ones that only came from drops
const PETS2D={80:'pet-slime pet-slime-pink pet-sprout pet-pencil',85:'pet-book pet-book-red',90:'pet-duck pet-frog pet-hamster pet-hamster-gray',95:'pet-bee',100:'pet-bunny pet-bunny-brown pet-turtle',140:'pet-pizza',150:'pet-cloud',160:'pet-cat-gray pet-cat-black pet-dog pet-frog-blue pet-bear pet-jelly',170:'pet-penguin pet-octo pet-octo-red',180:'pet-owl pet-axolotl pet-bear-polar',190:'pet-panda',200:'pet-fox',240:'pet-robot',300:'pet-ghost pet-dragon pet-axolotl-blue pet-unicorn pet-moon',480:'pet-star',500:'pet-robot-gold pet-dragon-gold pet-phoenix',600:'pet-miniboss'};
const OLD2D_P=Object.fromEntries([...Object.entries(OLD2D),...Object.entries(PETS2D)].flatMap(([v,l])=>l.split(' ').map(id=>[id,+v])));
// Runs when a student opens the site: writes their 3D look down, and pays back flat items once.
function settleLook(s){const e=s.equip,first=!e.a;let ch=false;
  // a few new items share an id with a flat one: before the first visit it can only be the flat one, so it is paid back and taken off too
  if(first)for(const k of WORN)if(e[k]in OLD2D_P)delete e[k];
  if(first){e.a=lookA(e);ch=true}
  WORN.forEach(k=>{const id=wornOf(e,k).id;if(e[k]!==id){e[k]=id;ch=true}});if('head'in e||'acc'in e||'pet'in e){delete e.head;delete e.acc;delete e.pet;ch=true}
  const back=refundOld(s,first);if(ch&&!back)save();
  if(back){const say=()=>{if(ui.modal)return setTimeout(say,1000);ui.modal={type:'back',n:back[0],coins:back[1],pets:back[2]};renderModal()};setTimeout(say,300)}}
function refundOld(s,first){const gone=(s.owned||[]).filter(id=>id in OLD2D_P&&(first||!ITEM[id]));if(!gone.length)return null;
  const n=gone.reduce((a,id)=>{const c=state.itemCfg[id];return a+(c&&c.price!=null?+c.price||0:OLD2D_P[id])},0);
  s.owned=s.owned.filter(id=>!gone.includes(id));s.old2d=[...new Set([...(s.old2d||[]),...gone])];s.coins+=n;save();return[gone.length,n,gone.every(id=>id.startsWith('pet-'))]}

/* ---------- pictures: drawn once per look, kept on this device, and dropped into the page when ready ---------- */
const AVP={v:9,have:new Map(),jobs:new Map(),busy:false,fails:0,after:new Map(),mod:null,db:null,dead:false};
const av3d=()=>AVP.mod??=import('./student3d.js?v=202612230635').catch(e=>{AVP.mod=null;throw e});
function avHash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
function avDb(){return AVP.db??=new Promise(r=>{try{const q=indexedDB.open('student-pics',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}})}
const avGet=async k=>{const d=await avDb();return d?new Promise(r=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}):null};
const avPut=async(k,v)=>{const d=await avDb();if(!d)return;try{const o=d.transaction('p','readwrite').objectStore('p'),n=o.count();n.onsuccess=()=>{if(n.result>1500)o.clear();o.put(v,k)}}catch(e){}};
// close-ups leave out what the picture doesn't show, so one picture serves many looks
function avTrim(l,view){const ware=(m,c)=>({m,c}),bare={hat:null,eyewear:null,extra:null},plain={...bare,hair:'',eyes:'A',brows:'A',nose:'A',mouth:'A',marks:'',beard:''},charcoal=ware('academy',ITEM['bottom-academy-charcoal'].d.c);
  if(view==='top')return{...l,...plain,bottom:charcoal,shoes:null};
  if(view==='extra'||BACKWEAR.includes(view))return{...l,...plain,hair:view==='extra'?'':'A',extra:l.extra,bottom:charcoal,shoes:null};
  if(view==='bottom')return{...l,...plain,top:ware('tee',ITEM['top-tee-white'].d.c),shoes:ware('sneakers',ITEM['shoes-sneakers-white'].d.c)};
  if(view==='shoes'||view==='boots')return{...l,...plain,top:null,bottom:ware('shorts',ITEM['bottom-shorts-khaki'].d.c)};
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
// The avatar as an inline picture. sprite leaves out the banner; view is one of VIEW in student3d.js.
function avatarSVG(eq,sprite,view){eq=eq||{};const u='a'+(++_n),d=(id,fb)=>(ITEM[id]||ITEM[fb]).d,k=avAsk(lookOf(eq),view||'bust'),src=AVP.have.get(k);
  return`<svg class="av" viewBox="0 0 200 220" role="img" aria-label="Avatar" style="--d:-${(Math.random()*4).toFixed(2)}s">${sprite?'':`<defs><radialGradient id="${u}sp" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${u}vg" cx=".5" cy=".45" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>${bannerSVG(d(eq.banner,'ban-slate'),u)}<rect width="200" height="220" fill="url(#${u}sp)"/><rect width="200" height="220" fill="url(#${u}vg)"/>`}<g class="av-body">${src?'':`<path fill="#fff" fill-opacity=".16" d="M100 52c28 0 42 20 42 48 0 26-16 46-30 50l2 12c30 4 52 22 54 58H32c2-36 24-54 54-58l2-12c-14-4-30-24-30-50 0-28 14-48 42-48z"/>`}<image data-av="${k}" ${src?`href="${src}"`:''} width="200" height="220"/></g></svg>`}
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
