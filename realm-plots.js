/* ================================================================
   PLOTS, UPKEEP AND STORAGE: the rules of the housing island, and nothing else.
   No screen and no saving in here, so the rules can be tested on their own.
   A student's home is {plot, until, house, store, own, put, plans, want}:
     plot   the plot's id, or null            house  the house standing on it, or null
     until  upkeep is paid up to this moment  store  houses kept in the storehouse
     own    furniture they built, how many of each   put  where it stands in the house, as text
     plans  blueprints they bought           want   the piece whose materials the Realm world keeps count of
   Rules (Albert, Dec 22): one plot each; upkeep every week, by the plot's size;
   it can be paid several weeks ahead; after two unpaid weeks the plot is free
   again and everything on it goes to the storehouse; it stops in school breaks.
   ================================================================ */
export const WEEK=7*864e5,GRACE=2,AHEAD=8;   // GRACE: unpaid weeks until the plot is free again. AHEAD: weeks that can be paid at most
/* the houses. gold: the price, floors: must fit the plot's size, size: a wide house that needs a larger plot than its floors do (2 medium, 3 large), land: whose style it is.
   Each has a picture, models/realm/{key}.webp */
// only buildings a student can walk into (Albert, Dec 22): the larger ones in realm-village.js, with rooms on every floor
export const HOMES={
  'bld-g-shop':{n:'Cottage',gold:10000,floors:1},
  'bld-g-smithy':{n:'Stone cottage',gold:10000,floors:1},
  'bld-g-healer':{n:'Blue cottage',gold:10000,floors:1},
  'bld-g-bakery':{n:'Thatched cottage',gold:10000,floors:1},
  'bld-g-inn':{n:'Townhouse',gold:60000,floors:2},
  'bld-g-hall':{n:'Manor',gold:200000,floors:3},
  'bld-e-shop':{n:'Clay cottage',gold:10000,floors:1,land:'Emberpeak'},
  'bld-e-healer':{n:'Red-tiled cottage',gold:10000,floors:1,land:'Emberpeak'},
  'bld-e-bakery':{n:'Dome cottage',gold:10000,floors:1,land:'Emberpeak'},
  'bld-e-home':{n:'Ember cottage',gold:10000,floors:1,land:'Emberpeak'},
  'bld-e-smithy':{n:'Forge house',gold:30000,floors:1,size:2,land:'Emberpeak'},
  'bld-e-inn':{n:'Basalt townhouse',gold:60000,floors:2,land:'Emberpeak'},
  'bld-e-library':{n:'Obsidian manor',gold:200000,floors:3,land:'Emberpeak'},
  'bld-t-shop':{n:'Plank cottage',gold:10000,floors:1,land:'Tidecrest'},
  'bld-t-healer':{n:'Blue-roofed cottage',gold:10000,floors:1,land:'Tidecrest'},
  'bld-t-bakery':{n:'Scallop cottage',gold:10000,floors:1,land:'Tidecrest'},
  'bld-t-home':{n:'Bamboo cottage',gold:10000,floors:1,land:'Tidecrest'},
  'bld-t-smithy':{n:'Green-tiled cottage',gold:10000,floors:1,land:'Tidecrest'},
  'bld-t-inn':{n:'Harbor townhouse',gold:60000,floors:2,land:'Tidecrest'},
  'bld-t-library':{n:'Coast villa',gold:60000,floors:2,land:'Tidecrest'},
  'bld-l-shop':{n:'Sunburst cottage',gold:10000,floors:1,land:'Lumen'},
  'bld-l-healer':{n:'Crystal cottage',gold:10000,floors:1,land:'Lumen'},
  'bld-l-bakery':{n:'Sunflower cottage',gold:10000,floors:1,land:'Lumen'},
  'bld-l-home':{n:'Golden leaf cottage',gold:10000,floors:1,land:'Lumen'},
  'bld-l-smithy':{n:'Bronze-roofed cottage',gold:10000,floors:1,land:'Lumen'},
  'bld-l-inn':{n:'Honey stone townhouse',gold:60000,floors:2,land:'Lumen'},
  'bld-l-library':{n:'Golden dome villa',gold:60000,floors:2,land:'Lumen'},
  'bld-d-shop':{n:'Witch hat cottage',gold:10000,floors:1,land:'Hollowmere'},
  'bld-d-healer':{n:'Mossy stone cottage',gold:10000,floors:1,land:'Hollowmere'},
  'bld-d-bakery':{n:'Pumpkin cottage',gold:10000,floors:1,land:'Hollowmere'},
  'bld-d-home':{n:'Purple leaf cottage',gold:10000,floors:1,land:'Hollowmere'},
  'bld-d-smithy':{n:'Dark stone cottage',gold:10000,floors:1,land:'Hollowmere'},
  'bld-d-inn':{n:'Mushroom townhouse',gold:60000,floors:2,land:'Hollowmere'},
  'bld-d-library':{n:'Moon window villa',gold:60000,floors:2,land:'Hollowmere'},
  'bld-s-shop':{n:'Red barn cottage',gold:10000,floors:1,land:'Frostfall'},
  'bld-s-healer':{n:'Ice crystal cottage',gold:10000,floors:1,land:'Frostfall'},
  'bld-s-bakery':{n:'Gingerbread cottage',gold:10000,floors:1,land:'Frostfall'},
  'bld-s-home':{n:'Yellow cottage',gold:10000,floors:1,land:'Frostfall'},
  'bld-s-smithy':{n:'Snowy stone cottage',gold:10000,floors:1,land:'Frostfall'},
  'bld-s-inn':{n:'Snowy log townhouse',gold:60000,floors:2,land:'Frostfall'},
  'bld-s-library':{n:'Bell tower villa',gold:60000,floors:2,land:'Frostfall'},
  'bld-a-shop':{n:'Blue book cottage',gold:10000,floors:1,land:'Grand Archive'},
  'bld-a-healer':{n:'Potion bottle cottage',gold:10000,floors:1,land:'Grand Archive'},
  'bld-a-bakery':{n:'Paper scroll cottage',gold:10000,floors:1,land:'Grand Archive'},
  'bld-a-home':{n:'Fieldstone cottage',gold:10000,floors:1,land:'Grand Archive'},
  'bld-a-smithy':{n:'Red brick cottage',gold:10000,floors:1,land:'Grand Archive'},
  'bld-a-inn':{n:'Green-tiled townhouse',gold:60000,floors:2,land:'Grand Archive'},
  'bld-a-library':{n:'Red book villa',gold:60000,floors:2,land:'Grand Archive'}};
for(const k in HOMES)HOMES[k].land??='Greenhollow';
export const tooBig=(k,p)=>Math.max(HOMES[k].floors,HOMES[k].size||0)>p.fits;
export const newHome=()=>({plot:null,until:0,house:null,store:[],own:{},put:'',plans:[]});
/* the furniture. A student buys the blueprint once, for gold, and then builds the piece from what they gathered, as often as they like (Albert, Dec 22).
   gold: the blueprint. need: [material, how many, what it is for]. 'wood', 'ore' and 'plant' take any land's kind (Albert, Dec 22: "maybe it accepts all wood"), see ANY.
   w and d: the ground it takes, in metres, with its back to -z. in: its group in the list.
   Every piece is a real model: the one called {key} in models/realm/{f}.glb, or without f all of models/realm/fur-{key}.glb.
   flat: people walk on it and other pieces stand on it. top: how high a table top is that small pieces can stand on. small: it may stand on one, table: it must.
   wall: it hangs on a wall. tall: too high to have a picture above it. glow: 1 the whole piece shines, 2 only the floor before it.
   The pictures are all in models/realm/furniture.webp, in this order: after adding a piece here, make it again (crafting-build/island/sheet.js) */
const pack=(f,o)=>{for(const k in o)o[k].f='room-'+f;return o};
export const FURN={
  ...pack('basic',{
  chair:{n:'Chair',in:'Living',gold:800,need:[['wood',8,'the frame'],['plant',4,'the cushion']],w:.59,d:.61},
  bench:{n:'Bench',in:'Living',gold:800,need:[['wood',12,'the seat and legs']],w:1.6,d:.57}}),
  'g-chair':{n:'Armchair',in:'Living',gold:2500,need:[['wood',14,'the frame'],['plant',12,'the cushions'],['hide',2,'the throw']],w:.95,d:1.15},
  ...pack('basic',{
  side:{n:'Side table',in:'Living',gold:1000,need:[['wood',8,'the table'],['goo',1,'the candle']],w:.55,d:.51},
  round:{n:'Round table',in:'Living',gold:2000,need:[['wood',20,'the top and foot'],['ore',4,'the band around it']],w:1.5,d:1.5,top:.74}}),
  'g-table':{n:'Long table',in:'Living',gold:2000,need:[['wood',20,'the top and legs'],['plant',6,'the runner']],w:1.8,d:1.1,top:.8},
  'g-rug':{n:'Braided rug',in:'Living',gold:1500,need:[['plant',22,'the braids'],['hide',2,'the backing']],w:1.9,d:2.3,flat:1},
  'g-hearth':{n:'Fireplace',in:'Living',gold:8000,need:[['stone',6,'the stonework'],['wood',16,'the mantel and firewood'],['ore',5,'the pots']],w:1.65,d:1.35,glow:1,tall:1},
  ...pack('home',{
  cot:{n:'Simple bed',in:'Bedroom',gold:2500,need:[['wood',20,'the frame'],['plant',16,'the mattress']],w:1.3,d:2}}),
  'g-bed':{n:'Quilt bed',in:'Bedroom',gold:3000,need:[['wood',24,'the frame'],['plant',18,'the mattress and quilt']],w:1.3,d:2.15},
  ...pack('home',{
  bunk:{n:'Bunk bed',in:'Bedroom',gold:5000,need:[['wood',34,'the frame and ladder'],['plant',26,'two mattresses']],w:2.05,d:1.44,tall:1},
  wardrobe:{n:'Wardrobe',in:'Bedroom',gold:4000,need:[['wood',30,'the case and doors'],['ore',4,'the hinges and handles']],w:1.38,d:.74,tall:1},
  dresser:{n:'Dresser',in:'Bedroom',gold:3500,need:[['wood',22,'the drawers'],['ore',5,'the mirror and knobs']],w:1.35,d:.68}}),
  'g-chest':{n:'Blanket chest',in:'Bedroom',gold:3000,need:[['wood',18,'the chest'],['plant',8,'the blanket'],['ore',2,'the latch'],['hide',1,'the book covers']],w:1.25,d:1},
  ...pack('basic',{
  coat:{n:'Coat rack',in:'Bedroom',gold:1000,need:[['wood',8,'the stand'],['plant',6,'the coat'],['hide',1,'the hat']],w:.69,d:.56,tall:1},
  lantern:{n:'Lantern',in:'Decor',gold:1000,need:[['ore',6,'the frame'],['goo',1,'the lamp oil']],w:.3,d:.3,small:1,glow:1,lift:-.05}}),
  'g-lamp':{n:'Floor lamp',in:'Decor',gold:1500,need:[['wood',8,'the post'],['plant',6,'the shade'],['ore',4,'the ring'],['goo',2,'the lamp oil']],w:.73,d:.73,glow:1,tall:1},
  ...pack('basic',{
  painting:{n:'Painting',in:'Decor',gold:1500,need:[['wood',4,'the frame'],['plant',10,'the canvas and paint']],w:1.1,d:.1,wall:1},
  plant:{n:'Potted plant',in:'Decor',gold:800,need:[['plant',10,'the plant'],['stone',1,'the pot']],w:.6,d:.6},
  clock:{n:'Tall clock',in:'Decor',gold:4500,need:[['wood',20,'the case'],['ore',8,'the gears and pendulum']],w:.75,d:.6,tall:1}}),
  ...pack('shop',{
  globe:{n:'Globe',in:'Study',gold:2500,need:[['wood',6,'the stand'],['plant',8,'the map'],['ore',4,'the ring']],w:.89,d:.81}}),
  ...pack('basic',{
  books:{n:'Book pile',in:'Study',gold:600,need:[['plant',8,'the pages'],['hide',2,'the covers']],w:.75,d:.55,small:1}}),
  ...pack('read',{
  desk:{n:'Reading desk',in:'Study',gold:3000,need:[['wood',22,'the desk'],['plant',6,'the book and quill'],['goo',1,'the candle']],w:1.4,d:.8},
  stand:{n:'Reading stand',in:'Study',gold:1500,need:[['wood',10,'the stand'],['plant',6,'the pages']],w:.61,d:.6}}),
  'g-shelf':{n:'Bookshelf',in:'Study',gold:4000,need:[['wood',26,'the case'],['plant',10,'the pages'],['hide',3,'the book covers']],w:1.1,d:.55,tall:1},
  ...pack('read',{
  bookcase:{n:'Tall bookcase',in:'Study',gold:5000,need:[['wood',30,'the case'],['plant',14,'the pages'],['hide',4,'the book covers']],w:1.4,d:.67,tall:1}}),
  ...pack('home',{
  kitchen:{n:'Kitchen counter',in:'Kitchen',gold:4000,need:[['wood',22,'the cupboard'],['stone',2,'the sink'],['ore',3,'the tap']],w:1.55,d:.88},
  dishes:{n:'Dish cupboard',in:'Kitchen',gold:4000,need:[['wood',24,'the cupboard'],['stone',3,'the dishes']],w:1.05,d:.6,tall:1}}),
  ...pack('bake',{
  oven:{n:'Bread oven',in:'Kitchen',gold:6000,need:[['stone',6,'the stonework'],['wood',10,'the ledge and firewood']],w:1.7,d:1.4,glow:2,tall:1},
  knead:{n:'Kneading table',in:'Kitchen',gold:2000,need:[['wood',16,'the table'],['plant',4,'the dough']],w:1.5,d:.9},
  breads:{n:'Bread shelf',in:'Kitchen',gold:3000,need:[['wood',16,'the shelf'],['plant',14,'the bread']],w:1.3,d:.76},
  flour:{n:'Flour sacks',in:'Kitchen',gold:1000,need:[['plant',12,'the flour and sacks']],w:1.05,d:.92}}),
  ...pack('basic',{
  food:{n:'Food platter',in:'Kitchen',gold:600,need:[['plant',10,'the bread and fruit'],['wood',2,'the board']],w:.62,d:.68,small:1,table:1}}),
  ...pack('home',{
  bar:{n:'Bar counter',in:'Kitchen',gold:5000,need:[['wood',32,'the counter'],['ore',6,'the corners']],w:2.4,d:.95,top:1.06},
  keg:{n:'Keg rack',in:'Kitchen',gold:4500,need:[['wood',28,'the kegs and rack'],['ore',8,'the hoops']],w:1.5,d:.76}}),
  ...pack('bake',{
  water:{n:'Water barrel',in:'Kitchen',gold:1200,need:[['wood',12,'the barrel'],['ore',4,'the hoops']],w:.76,d:.79}}),
  ...pack('smith',{
  forge:{n:'Forge',in:'Workshop',gold:8000,need:[['stone',8,'the stonework'],['wood',10,'the firewood'],['ore',12,'the grate']],w:2.3,d:1.4,glow:2,tall:1},
  anvil:{n:'Anvil',in:'Workshop',gold:4000,need:[['ore',20,'the anvil and hammer'],['wood',8,'the stump']],w:.94,d:.9},
  tools:{n:'Tool rack',in:'Workshop',gold:3000,need:[['wood',16,'the rack'],['ore',10,'the tools']],w:1.06,d:.75,tall:1},
  armor:{n:'Armor stand',in:'Workshop',gold:5000,need:[['wood',14,'the stand and shield'],['ore',16,'the armor and sword'],['hide',2,'the straps']],w:1.26,d:.8,tall:1}}),
  ...pack('basic',{
  crates:{n:'Crates',in:'Workshop',gold:1200,need:[['wood',14,'the crates'],['plant',4,'the apples']],w:.66,d:.62}}),
  ...pack('shop',{
  counter:{n:'Shop counter',in:'Shop',gold:4000,need:[['wood',26,'the counter'],['ore',5,'the scales'],['plant',6,'the sacks']],w:1.8,d:.75},
  goods:{n:'Goods shelf',in:'Shop',gold:3500,need:[['wood',24,'the shelf'],['stone',2,'the pots'],['plant',6,'the cloth']],w:1.36,d:.6,tall:1},
  display:{n:'Display table',in:'Shop',gold:3500,need:[['wood',18,'the table'],['plant',8,'the cloth'],['dust',1,'the potions']],w:1.5,d:1}}),
  ...pack('heal',{
  potions:{n:'Potion cabinet',in:'Shop',gold:4500,need:[['wood',26,'the cabinet'],['dust',3,'the potions']],w:1.1,d:.7,tall:1},
  herbs:{n:'Herb rack',in:'Shop',gold:2500,need:[['wood',14,'the rack'],['plant',16,'the herbs']],w:1.45,d:.79,tall:1},
  herbtable:{n:'Herb table',in:'Shop',gold:3000,need:[['wood',18,'the table'],['plant',8,'the herbs'],['stone',1,'the mortar']],w:1.4,d:.8},
  patient:{n:'Healer’s bed',in:'Shop',gold:2000,need:[['wood',16,'the frame'],['plant',14,'the mattress']],w:1.05,d:2}}),
  // boss trophies: statues made from the bosses' own models (crafting-build/tools/bake-trophy.js). The blueprint is for students who have beaten that boss
  'g-boss':{n:'Greenhollow trophy',in:'Trophies',boss:'g8',gold:5000,need:[['core_g',2,'the spirit in it'],['stone',3,'the pedestal'],['greenwood',20,'the figure']],w:.7,d:.6},
  'e-boss':{n:'Emberpeak trophy',in:'Trophies',boss:'e8',gold:8000,need:[['core_e',2,'the spirit in it'],['stone',3,'the pedestal'],['obsidian',12,'the figure']],w:.9,d:.6},
  't-boss':{n:'Tidecrest trophy',in:'Trophies',boss:'t8',gold:11000,need:[['core_t',2,'the spirit in it'],['stone',3,'the pedestal'],['silver',12,'the figure']],w:.6,d:.9},
  'l-boss':{n:'Lumen trophy',in:'Trophies',boss:'l8',gold:14000,need:[['core_l',2,'the spirit in it'],['stone',3,'the pedestal'],['gold',12,'the figure']],w:.6,d:.6},
  'd-boss':{n:'Hollowmere trophy',in:'Trophies',boss:'d8',gold:17000,need:[['core_d',2,'the spirit in it'],['stone',3,'the pedestal'],['cobalt',12,'the figure']],w:.6,d:.6},
  's-boss':{n:'Frostfall trophy',in:'Trophies',boss:'s8',gold:20000,need:[['core_s',2,'the spirit in it'],['stone',3,'the pedestal'],['platinum',12,'the figure']],w:.6,d:.9}};
export const MOST=60,ROOM=30;   // pieces a student can own, and pieces in one house
const KEYS=Object.keys(FURN);
export const modelOf=k=>FURN[k].f?[FURN[k].f,k]:['fur-'+k];
export const picture=k=>{const i=KEYS.indexOf(k);return`<i class="furpic" aria-hidden="true" style="background:url(models/realm/furniture.webp) ${i%9/8*100}% ${Math.floor(i/9)/5*100}%/900% 600%"></i>`};
/* a furnished house as text: "key,x,z,turn,floor;...". x and z in steps of 5 cm from the middle of the house, turn in quarters.
   Classmates' browsers read it too, so anything odd in it is left out */
export const readRoom=t=>String(t||'').split(';').slice(0,ROOM).map(e=>/^[a-z-]{1,14},-?\d{1,3},-?\d{1,3},[0-3],[0-2]$/.test(e)?e.split(','):null).filter(e=>e&&Object.hasOwn(FURN,e[0])).map(([k,x,z,r,f])=>({k,x:x/20,z:z/20,r:+r,f:+f}));
export const writeRoom=L=>L.map(o=>[o.k,Math.round(o.x*20),Math.round(o.z*20),o.r,o.f].join()).join(';');
// pieces that are not standing anywhere
export const spare=(h,k,L=readRoom(h.put))=>((h.own||{})[k]||0)-L.filter(o=>o.k===k).length;
/* The upkeep clock stands still during a school break, so a break never costs anything and never uses up paid weeks.
   breaks: [[from, to]...], the last one with to = null while it is still on. "until" is a moment on this clock. */
export const clock=(now,breaks=[])=>now-breaks.reduce((a,[f,t])=>a+Math.max(0,Math.min(t??now,now)-Math.min(f,now)),0);
export function upkeep(h,now,breaks){const c=clock(now,breaks),left=h.until-c,late=left<=0;
  return{late,owed:late?Math.floor(-left/WEEK)+1:0,           // unpaid weeks, the one that has begun included
    weeks:Math.max(0,Math.ceil(left/WEEK)),                   // paid weeks still to come, this one included
    ends:now+left,vacant:now+left+GRACE*WEEK,                 // paid up to; the plot is free again from (if no break comes in between)
    lost:!!h.plot&&left<=-GRACE*WEEK}}
// the plot is given up: what stands on it goes to the storehouse
export const leave=h=>{stow(h);h.plot=null;h.until=0};
const stow=h=>{h.put='';if(h.house){h.store.push(h.house);h.house=null}};
/* Each step returns '' when it is done, or the reason why not. w: whatever holds the student's gold */
// was: the plot the student has now, or null. Moving gives half of its price back
export const moveBack=was=>was?was.gold/2:0;
export function buyPlot(w,h,p,now,breaks,was=null){if(h.plot===p.id)return'This is already your plot.';if((was?was.id:null)!==h.plot)return'Something changed. Try again.';const cost=p.gold-moveBack(was);
  if(w.gold<cost)return'You don’t have enough gold for this plot.';w.gold-=cost;stow(h);h.plot=p.id;h.until=clock(now,breaks)+WEEK;return''}   // the first week is part of the price
export const canPay=(h,now,breaks)=>Math.max(0,AHEAD-upkeep(h,now,breaks).weeks+upkeep(h,now,breaks).owed);
export function payUpkeep(w,h,p,weeks,now,breaks){if(!h.plot||h.plot!==p.id)return'You have no plot.';if(!(Number.isInteger(weeks)&&weeks>0))return'Pick how many weeks.';
  if(weeks>canPay(h,now,breaks))return`You can pay up to ${AHEAD} weeks ahead.`;if(w.gold<weeks*p.tax)return'You don’t have enough gold for that.';w.gold-=weeks*p.tax;h.until+=weeks*WEEK;return''}
export function buyHouse(w,h,p,k){const H=HOMES[k];if(!h.plot||!H)return'You need a plot first.';if(tooBig(k,p))return'That house is too big for this plot.';
  if(h.house===k||h.store.includes(k))return'You already own this house.';if(w.gold<H.gold)return'You don’t have enough gold for this house.';w.gold-=H.gold;stow(h);h.house=k;return''}
export function fromStore(h,p,k){const i=h.store.indexOf(k);if(!h.plot)return'You need a plot first.';if(i<0)return'That is not in storage.';if(tooBig(k,p))return'That house is too big for this plot.';h.store.splice(i,1);stow(h);h.house=k;return''}
const has=k=>Object.hasOwn(FURN,k)?FURN[k]:null;
export const plans=h=>h.plans||[];
// a trophy's blueprint waits until its boss is beaten (w.clr counts the wins)
export const locked=(w,k)=>!!FURN[k].boss&&!(w.clr||{})[FURN[k].boss];
export function buyPlan(w,h,k){const F=has(k);if(!F)return'That is not for sale.';if(locked(w,k))return'You need to beat its boss first.';if(plans(h).includes(k))return'You already have this blueprint.';if(w.gold<F.gold)return'You don’t have enough gold for this.';w.gold-=F.gold;h.plans=[...plans(h),k];return''}
// w.store is what lies at the workbenches, w.mat what the student carries. The benches' share is used first
const one=(w,m)=>((w.mat||{})[m]||0)+((w.store||{})[m]||0);
// what counts as any wood, any ore and any plant, first land to last (the same kinds as in RL_MAT, realm-craft.js). The first lands' are used up first, because later gear needs the others
export const ANY={wood:['greenwood','charwood','driftwood','sunwood','gloomwood','icewood','oldoak'],ore:['copper','iron','obsidian','silver','gold','cobalt','platinum','star'],plant:['fiber','ashpetal','seagrass','lightthread','sporesilk','snowwool','lostpage']};
export const got=(w,m)=>(ANY[m]||[m]).reduce((a,k)=>a+one(w,k),0);
function spend(w,m,n){for(const k of ANY[m]||[m]){const u=Math.min(n,one(w,k)),a=Math.min(u,(w.store||{})[k]||0);if(a)w.store[k]-=a;if(u-a)w.mat[k]-=u-a;n-=u}}
export const canBuild=(w,h,k)=>plans(h).includes(k)&&FURN[k].need.every(([m,n])=>got(w,m)>=n);
export function build(w,h,k){const F=has(k),o=h.own??={};if(!F||!plans(h).includes(k))return'You need the blueprint first.';if(Object.values(o).reduce((a,n)=>a+n,0)>=MOST)return`You can own up to ${MOST} pieces.`;if(!canBuild(w,h,k))return'You don’t have enough materials for this.';
  for(const[m,n]of F.need)spend(w,m,n);o[k]=(o[k]||0)+1;if(h.want===k)delete h.want;return''}
// the house as the student left it: only what they own, and only if a house stands there
export function arrange(h,t){const L=readRoom(t);if(!h.house)return'You need a house first.';if(writeRoom(L)!==t||L.some(o=>spare(h,o.k,L)<0||o.f>=HOMES[h.house].floors))return'Something changed. Try again.';h.put=t;return''}
/* call this whenever a home is looked at: gives the plot back after two unpaid weeks. Returns the id of the plot that is free again */
export function sweep(h,now,breaks){if(!upkeep(h,now,breaks).lost)return null;const id=h.plot;leave(h);return id}
