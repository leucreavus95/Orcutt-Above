/* ================================================================
   PLOTS, UPKEEP AND STORAGE: the rules of the housing island, and nothing else.
   No screen and no saving in here, so the rules can be tested on their own.
   A student's home is {plot, until, house, store}:
     plot   the plot's id, or null            house  the house standing on it, or null
     until  upkeep is paid up to this moment  store  houses kept in the storehouse
   Rules (Albert, Dec 22): one plot each; upkeep every week, by the plot's size;
   it can be paid several weeks ahead; after two unpaid weeks the plot is free
   again and everything on it goes to the storehouse; it stops in school breaks.
   ================================================================ */
export const WEEK=7*864e5,GRACE=2,AHEAD=8;   // GRACE: unpaid weeks until the plot is free again. AHEAD: weeks that can be paid at most
/* the houses. gold: the price, floors: must fit the plot's size */
export const HOMES={
  'house-g3':{n:'Red-roof cottage',gold:10000,floors:1},'house-g2':{n:'Thatched cottage',gold:10000,floors:1},'house-g1':{n:'Green-roof cottage',gold:10000,floors:1},
  'house-e2':{n:'Clay dome',gold:10000,floors:1},'house-t1':{n:'Boat house',gold:10000,floors:1},'house-l1':{n:'Sun villa',gold:10000,floors:1},
  'house-d1':{n:'Mushroom house',gold:10000,floors:1},'house-s1':{n:'Snowy cabin',gold:10000,floors:1},'house-a1':{n:'Reading cottage',gold:10000,floors:1},
  'bld-g-inn':{n:'Townhouse',gold:60000,floors:2},'bld-g-hall':{n:'Manor',gold:200000,floors:3}};
export const newHome=()=>({plot:null,until:0,house:null,store:[]});
/* The upkeep clock stands still during a school break, so a break never costs anything and never uses up paid weeks.
   breaks: [[from, to]...], the last one with to = null while it is still on. "until" is a moment on this clock. */
export const clock=(now,breaks=[])=>now-breaks.reduce((a,[f,t])=>a+Math.max(0,Math.min(t??now,now)-Math.min(f,now)),0);
export function upkeep(h,now,breaks){const c=clock(now,breaks),left=h.until-c,late=left<=0;
  return{late,owed:late?Math.floor(-left/WEEK)+1:0,           // unpaid weeks, the one that has begun included
    weeks:Math.max(0,Math.ceil(left/WEEK)),                   // paid weeks still to come, this one included
    ends:now+left,vacant:now+left+GRACE*WEEK,                 // paid up to; the plot is free again from (if no break comes in between)
    lost:!!h.plot&&left<=-GRACE*WEEK}}
const stow=h=>{if(h.house){h.store.push(h.house);h.house=null}};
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
/* call this whenever a home is looked at: gives the plot back after two unpaid weeks. Returns the id of the plot that is free again */
export function sweep(h,now,breaks){if(!upkeep(h,now,breaks).lost)return null;const id=h.plot;stow(h);h.plot=null;h.until=0;return id}
