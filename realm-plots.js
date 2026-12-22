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
   gold: the blueprint. need: [material, how many, what it is for]. w and d: the ground it takes, in metres, with its back to -z. Every piece is a real model, models/realm/fur-{key}.glb */
export const FURN={
  'g-bed':{n:'Oak bed',gold:3000,need:[['greenwood',24,'the frame'],['fiber',18,'the mattress and quilt']],w:1.3,d:2.15},
  'g-table':{n:'Oak table',gold:2000,need:[['greenwood',20,'the top and legs'],['fiber',6,'the runner']],w:1.8,d:1.1},
  'g-shelf':{n:'Bookshelf',gold:4000,need:[['greenwood',26,'the case'],['fiber',10,'the pages'],['hide',3,'the book covers']],w:1.1,d:.55},
  'g-lamp':{n:'Floor lamp',gold:1500,need:[['greenwood',8,'the post'],['fiber',6,'the shade'],['copper',4,'the ring'],['goo',2,'the lamp oil']],w:.73,d:.73,glow:1},
  'g-rug':{n:'Braided rug',gold:1500,need:[['fiber',22,'the braids'],['hide',2,'the backing']],w:1.9,d:2.3,flat:1},   // flat: people walk on it and other pieces stand on it
  'g-chair':{n:'Armchair',gold:2500,need:[['greenwood',14,'the frame'],['fiber',12,'the cushions'],['hide',2,'the throw']],w:.95,d:1.15},
  'g-chest':{n:'Blanket chest',gold:3000,need:[['greenwood',18,'the chest'],['fiber',8,'the blanket'],['copper',2,'the latch'],['hide',1,'the book covers']],w:1.25,d:1},
  'g-hearth':{n:'Fireplace',gold:8000,need:[['stone',6,'the stonework'],['greenwood',16,'the mantel and firewood'],['copper',5,'the pots']],w:1.65,d:1.35,glow:1},
  // boss trophies: statues made from the bosses' own models (crafting-build/tools/bake-trophy.js). The blueprint is for students who have beaten that boss
  'g-boss':{n:'Greenhollow trophy',boss:'g8',gold:5000,need:[['core_g',2,'the spirit in it'],['stone',3,'the pedestal'],['greenwood',20,'the figure']],w:.7,d:.6},
  'e-boss':{n:'Emberpeak trophy',boss:'e8',gold:8000,need:[['core_e',2,'the spirit in it'],['stone',3,'the pedestal'],['obsidian',12,'the figure']],w:.9,d:.6},
  't-boss':{n:'Tidecrest trophy',boss:'t8',gold:11000,need:[['core_t',2,'the spirit in it'],['stone',3,'the pedestal'],['silver',12,'the figure']],w:.6,d:.9},
  'l-boss':{n:'Lumen trophy',boss:'l8',gold:14000,need:[['core_l',2,'the spirit in it'],['stone',3,'the pedestal'],['gold',12,'the figure']],w:.6,d:.6},
  'd-boss':{n:'Hollowmere trophy',boss:'d8',gold:17000,need:[['core_d',2,'the spirit in it'],['stone',3,'the pedestal'],['cobalt',12,'the figure']],w:.6,d:.6},
  's-boss':{n:'Frostfall trophy',boss:'s8',gold:20000,need:[['core_s',2,'the spirit in it'],['stone',3,'the pedestal'],['platinum',12,'the figure']],w:.6,d:.9}};
export const MOST=60,ROOM=30;   // pieces a student can own, and pieces in one house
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
export const got=(w,m)=>((w.mat||{})[m]||0)+((w.store||{})[m]||0);
export const canBuild=(w,h,k)=>plans(h).includes(k)&&FURN[k].need.every(([m,n])=>got(w,m)>=n);
export function build(w,h,k){const F=has(k),o=h.own??={};if(!F||!plans(h).includes(k))return'You need the blueprint first.';if(Object.values(o).reduce((a,n)=>a+n,0)>=MOST)return`You can own up to ${MOST} pieces.`;if(!canBuild(w,h,k))return'You don’t have enough materials for this.';
  for(const[m,n]of F.need){const a=Math.min(n,(w.store||{})[m]||0);if(a)w.store[m]-=a;if(n-a)w.mat[m]-=n-a}o[k]=(o[k]||0)+1;if(h.want===k)delete h.want;return''}
// the house as the student left it: only what they own, and only if a house stands there
export function arrange(h,t){const L=readRoom(t);if(!h.house)return'You need a house first.';if(writeRoom(L)!==t||L.some(o=>spare(h,o.k,L)<0||o.f>=HOMES[h.house].floors))return'Something changed. Try again.';h.put=t;return''}
/* call this whenever a home is looked at: gives the plot back after two unpaid weeks. Returns the id of the plot that is free again */
export function sweep(h,now,breaks){if(!upkeep(h,now,breaks).lost)return null;const id=h.plot;leave(h);return id}
