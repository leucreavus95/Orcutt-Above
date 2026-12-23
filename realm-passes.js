"use strict";
/* ================================================================
   THE BATTLE PASSES, one for every month. The game takes the month's own
   line by itself at midnight on the 1st, school time (rlPassNow in
   realm-pass.js), so a pass is ready the moment its line is here.
   To give one month a pass of its own, add a line with its year and month
   (202802) beside the twelve below. It wins over the plain month.

   colors: [dark, main, light, glow, gem]. The season's clothes, banner,
   frame and wolf are all made from these five.
   free: the free row's last reward. looks: eleven for the supporter row,
   in the order of PASS_LOOKAT. Each is slot/model:tone, and the tone is the
   color of its largest part: d dark, m main, l light, g glow.
   Its wolf's coat is in realm-ride.js under the same key.
   ================================================================ */
const PASS_THEMES={
 1:{key:'aurora',n:'Northern Lights',s:'Northern lights',title:'Northern Light',ban:'waves',colors:['#16243f','#3f3a8c','#dfeefa','#5ff0c0','#8a6cf0'],free:'top/varsity:d',
  looks:'hat/pom:d extra/scarf:m eyewear/shades:d shoes/hightops:d hat/headphones:l top/hoodie:m eyewear/goggles:l extra/backpack:m extra/cape:d extra/butterfly:g hat/crown:l'},
 2:{key:'heart',n:'Heartlight',s:'Heartlight',title:'Heart of Gold',ban:'hearts',colors:['#4a0f24','#a3234e','#ffe1ea','#ff6f91','#ffc24d'],free:'top/sweater:m',
  looks:'hat/beanie:m extra/scarf:g eyewear/heart:g shoes/sneakers:d hat/headphones:g top/hoodie:d bottom/joggers:d extra/bearpack:m extra/cape:m extra/wings:l hat/flowers:l'},
 3:{key:'storm',n:'Spring Storm',s:'Storm',title:'Storm Chaser',ban:'zigzag',colors:['#1f2a38','#4b6580','#e3ebf2','#ffd84a','#59b7ff'],free:'top/puffer:d',
  looks:'hat/cap:m extra/bandana:g eyewear/round:d shoes/rainboots:g hat/bucket:g top/turtleneck:m eyewear/goggles:d extra/satchel:m extra/jetpack:m extra/dragonwings:d hat/wizard:d'},
 4:{key:'blossom',n:'Cherry Blossom',s:'Blossom',title:'In Full Bloom',ban:'clouds',colors:['#5b2f45','#d77fa1','#fff0f5','#ff9fc4','#7fc97a'],free:'top/baseball:l',
  looks:'hat/capback:m extra/lei:g eyewear/star:g shoes/sneakers:l hat/headphones:l top/sweater:g bottom/cargos:d extra/backpack:l extra/guitar:m extra/butterfly:m hat/flowers:g'},
 5:{key:'meadow',n:'Wildflower',s:'Wildflower',title:'Wildflower',ban:'forest',colors:['#1f4a2c','#4f9a4f','#fbf6df','#ffd24a','#b983ff'],free:'top/flannel:m',
  looks:'hat/bucket:l extra/lei:m eyewear/round:m shoes/runners:m hat/cap:g top/tee:g bottom/shorts:d extra/satchel:l extra/foxtail:g extra/butterfly:g hat/crown:g'},
 6:{key:'reef',n:'Coral Reef',s:'Reef',title:'Reef Explorer',ban:'waves',colors:['#0c3b4a','#16808c','#fff1e6','#ff7d6b','#ffd166'],free:'top/jersey:m',
  looks:'hat/cap:g extra/neckphones:g eyewear/shades:m shoes/slides:g hat/headphones:m top/tank:g bottom/shorts:m extra/shellpack:m extra/skateboard:d extra/wings:g hat/crown:m'},
 7:{key:'firefly',n:'Firefly Nights',s:'Firefly',title:'Night Light',ban:'dots',colors:['#14202b','#2c4a3e','#f1f5dc','#d4f25a','#ffb23e'],free:'top/denimjacket:d',
  looks:'hat/bucket:d extra/bandana:g eyewear/star:g shoes/hightops:m hat/capback:d top/tee:d eyewear/goggles:g extra/backpack:d extra/guitar:d extra/cape:m hat/cat:g'},
 8:{key:'sands',n:'Golden Sands',s:'Golden sands',title:'Treasure Seeker',ban:'mountains',colors:['#5a3a1c','#c48a3e','#fff3d9','#2cc4b8','#ff8f4a'],free:'top/polo:l',
  looks:'hat/cap:l extra/necklace:m eyewear/shades:g shoes/sandals:m hat/bucket:m top/baseball:m bottom/shorts:l extra/satchel:d extra/skateboard:g extra/dragonwings:m hat/tophat:d'},
 9:{key:'maple',n:'Red Maple',s:'Maple',title:'Turning Leaf',ban:'plaid',colors:['#3c1a16','#a63a24','#fbeede','#ff9a3d','#d7263d'],free:'top/varsity:m',
  looks:'hat/beanie:g extra/scarf:d eyewear/square:m shoes/sneakers:m hat/cap:d top/flannel:g bottom/jeans:d extra/backpack:m extra/foxtail:g extra/cape:d hat/headphones:g'},
 10:{key:'pumpkin',n:'Pumpkin Moon',s:'Pumpkin moon',title:'Moonlit Prowler',ban:'burst',colors:['#1b1230','#55308c','#f3e8ff','#ff8a1f','#9dff6a'],free:'top/hoodie:d',
  looks:'hat/cat:d extra/bandana:m eyewear/star:g shoes/hightops:d hat/headphones:m top/turtleneck:g bottom/joggers:m extra/bearpack:d extra/cape:m extra/dragonwings:g hat/wizard:m'},
 11:{key:'harvest',n:'Amber Harvest',s:'Amber',title:'Golden Harvest',ban:'argyle',colors:['#3a2a12','#8a6420','#fff2d0','#ffc233','#c4452f'],free:'top/vest:m',
  looks:'hat/pom:g extra/scarf:m eyewear/round:g shoes/furboots:m hat/capback:m top/cardigan:m bottom/cargos:m extra/satchel:g extra/guitar:m extra/wings:g hat/crown:g'},
 12:{key:'snowglobe',n:'Snow Globe',s:'Snow globe',title:'Snow Day',ban:'tri',colors:['#17305c','#3f7fd0','#ffffff','#a9e4ff','#ff5a6a'],free:'top/puffer:m',
  looks:'hat/pom:l extra/scarf:g eyewear/goggles:m shoes/furboots:l hat/beanie:d top/sweater:m bottom/joggers:l extra/bearpack:l extra/jetpack:l extra/butterfly:l hat/crown:l'}};
const PASS_MODELS={varsity:'jacket',denimjacket:'denim jacket',puffer:'puffer jacket',polo:'polo',tee:'tee',tank:'tank top',baseball:'baseball tee',jersey:'jersey',vest:'vest',shorts:'shorts',jeans:'jeans',cargos:'cargo pants',
 hightops:'high-tops',runners:'running shoes',rainboots:'rain boots',furboots:'winter boots',pom:'pom beanie',cap:'cap',capback:'backwards cap',bucket:'bucket hat',cat:'cat ears',flowers:'flower crown',wizard:'wizard hat',tophat:'top hat',
 round:'round glasses',square:'square glasses',star:'star glasses',heart:'heart glasses',bearpack:'bear backpack',shellpack:'shell backpack',dragonwings:'dragon wings',butterfly:'butterfly wings',foxtail:'fox tail',lei:'flower lei',neckphones:'neck headphones'};
// the supporter row's tiers with a look, and how rare each of them is
const PASS_LOOKAT={3:'rare',6:'rare',11:'rare',13:'epic',16:'rare',18:'epic',23:'rare',24:'epic',27:'legendary',28:'legendary',29:'legendary'};
function passLook(T,spec,rarity){const[at,tone]=spec.split(':'),[slot,m]=at.split('/'),[d,b,l,g,gem]=T.colors,main={d,m:b,l,g}[tone],dark=tone==='d'||tone==='m',edge=dark?g:tone==='l'?b:d;
  return{id:`${slot}-${m}-${T.key}`,slot,name:`${T.s} ${PASS_MODELS[m]||m}`,rarity,price:null,quest:1,pass:1,d:{m,c1:main,c:{main,trim:edge,main2:edge,plaid:edge,sleeve:tone==='d'?b:tone==='m'?d:tone==='l'?b:d,seam:edge,under:l,pocket:tone==='m'?d:b,cuff:l,
    sole:tone==='l'?b:l,lace:edge,fur:tone==='l'?b:l,sock:l,pom:tone==='l'?g:l,gem,lens:tone==='d'?g:tone==='g'?d:gem,flap:dark?g:b,loop:d}}}}
const PASS_THEME=Object.values(PASS_THEMES);
const PASS_LOOKS=PASS_THEME.flatMap(T=>[passLook(T,T.free,'epic'),...T.looks.split(' ').map((q,i)=>passLook(T,q,Object.values(PASS_LOOKAT)[i])),
  {id:'ti-pass-'+T.key,slot:'title',name:T.title,rarity:'epic',price:null,quest:1,pass:1,d:{}},
  {id:'ban-pass-'+T.key,slot:'banner',name:T.n+' banner',rarity:'rare',price:null,quest:1,pass:1,d:{k:T.ban,a:T.colors[0],b:T.colors[3]}},
  {id:'fr-pass-'+T.key,slot:'frame',name:T.n+' frame',rarity:'epic',price:null,quest:1,pass:1,d:{k:'pass-'+T.key}}]);
const passWolf=T=>T.s+' wolf';
if(typeof document!=='undefined'){const e=document.createElement('style');e.textContent=PASS_THEME.map(T=>`.frame.f-pass-${T.key}{background:linear-gradient(150deg,${T.colors[3]},${T.colors[1]} 45%,${T.colors[4]});box-shadow:0 0 18px ${T.colors[3]}88}`).join('');document.head.append(e)}
// The supporters server (supporters-server/). Empty until payments open: then https://supporters.orcuttabove.com
// It is here, and not in realm-pass.js, because the teacher's Edit student window asks for it before the Realm has loaded
let PASS_SERVER='';
