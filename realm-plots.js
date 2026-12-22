/* ================================================================
   PLOTS, UPKEEP AND STORAGE: the rules of the housing island, and nothing else.
   No screen and no saving in here, so the rules can be tested on their own.
   A student's home is {plot, until, house, store, own, put}:
     plot   the plot's id, or null            house  the house standing on it, or null
     until  upkeep is paid up to this moment  store  houses kept in the storehouse
     own    furniture they bought, how many of each   put  where it stands in the house, as text
   Rules (Albert, Dec 22): one plot each; upkeep every week, by the plot's size;
   it can be paid several weeks ahead; after two unpaid weeks the plot is free
   again and everything on it goes to the storehouse; it stops in school breaks.
   ================================================================ */
export const WEEK=7*864e5,GRACE=2,AHEAD=8;   // GRACE: unpaid weeks until the plot is free again. AHEAD: weeks that can be paid at most
/* the houses. gold: the price, floors: must fit the plot's size */
// only buildings a student can walk into (Albert, Dec 22): the larger ones in realm-village.js, with rooms on every floor
export const HOMES={
  'bld-g-shop':{n:'Cottage',gold:10000,floors:1},
  'bld-g-smithy':{n:'Stone cottage',gold:10000,floors:1},
  'bld-g-healer':{n:'Blue cottage',gold:10000,floors:1},
  'bld-g-bakery':{n:'Thatched cottage',gold:10000,floors:1},
  'bld-g-inn':{n:'Townhouse',gold:60000,floors:2},
  'bld-g-hall':{n:'Manor',gold:200000,floors:3}};
export const newHome=()=>({plot:null,until:0,house:null,store:[],own:{},put:''});
/* the furniture. gold: the price, w and d: the ground it takes, in metres, with its back to -z. Every piece is a real model, models/realm/fur-{key}.glb */
export const FURN={
  'g-bed':{n:'Oak bed',gold:2000,w:1.3,d:2.15},
  'g-table':{n:'Oak table',gold:1500,w:1.8,d:1.1},
  'g-shelf':{n:'Bookshelf',gold:2500,w:1.1,d:.55},
  'g-lamp':{n:'Floor lamp',gold:800,w:.73,d:.73,glow:1}};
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
export function buyHouse(w,h,p,k){const H=HOMES[k];if(!h.plot||!H)return'You need a plot first.';if(H.floors>p.fits)return'That house is too big for this plot.';
  if(h.house===k||h.store.includes(k))return'You already own this house.';if(w.gold<H.gold)return'You don’t have enough gold for this house.';w.gold-=H.gold;stow(h);h.house=k;return''}
export function fromStore(h,p,k){const i=h.store.indexOf(k);if(!h.plot)return'You need a plot first.';if(i<0)return'That is not in storage.';if(HOMES[k].floors>p.fits)return'That house is too big for this plot.';h.store.splice(i,1);stow(h);h.house=k;return''}
export function buyFurn(w,h,k){const F=Object.hasOwn(FURN,k)&&FURN[k],o=h.own??={};if(!F)return'That is not for sale.';if(Object.values(o).reduce((a,n)=>a+n,0)>=MOST)return`You can own up to ${MOST} pieces.`;
  if(w.gold<F.gold)return'You don’t have enough gold for this.';w.gold-=F.gold;o[k]=(o[k]||0)+1;return''}
// the house as the student left it: only what they own, and only if a house stands there
export function arrange(h,t){const L=readRoom(t);if(!h.house)return'You need a house first.';if(writeRoom(L)!==t||L.some(o=>spare(h,o.k,L)<0||o.f>=HOMES[h.house].floors))return'Something changed. Try again.';h.put=t;return''}
/* call this whenever a home is looked at: gives the plot back after two unpaid weeks. Returns the id of the plot that is free again */
export function sweep(h,now,breaks){if(!upkeep(h,now,breaks).lost)return null;const id=h.plot;leave(h);return id}
