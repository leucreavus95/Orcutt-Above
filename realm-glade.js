/* ================================================================
   THE GROUND OF THE ROAMING BOSSES, used by realm3d.html.
   Their meadows and the lanes they walk grow like the rest of the land: trees, rocks and bushes a student can gather.
   When a boss comes, they sink into the ground to make room for it, for every student alike, because where a boss is comes
   from the shared clock and from whoever keeps its fight. After the fight each one grows back 2 to 5 minutes later, but only
   while this student isn't looking at the place (Albert, Dec 25, 2026). A boss that leaves without a fight took nothing with it for long: 20 to 60 seconds.
     makeGlades({list, bosses, roam(), at(boss), rules, me, now(), seen(q), show(q, on), sink(items), seed})
       list: what stands there, [{t: its entry in the lists that draw it, k: its kind, x, z}]    bosses: ROAMERS    rules: RB
       roam(): the bosses of this page (makeRoams)    at(boss): where the clock says it is    seen(q): is it in the picture
   ================================================================ */
const {hypot}=Math;
export const BACK=[2*60e3,5*60e3],SOON=[20e3,60e3];   // how long after a fight, and after a boss that only passed by (ms)
export const EDGE=7;   // trees up to this far past a meadow's edge make room as well (m)
const ROOM=6,BESIDE=20,FEET=5;   // a meadow is clear while the boss is this near to its edge, a lane while it is this near. FEET: nothing grows so near to the student
export function makeGlades(A){
  const lands=new Map();
  for(const q of A.list){const reg=q.reg,b=A.bosses[reg];if(!b)continue;let L=lands.get(reg);if(!L)lands.set(reg,L={b,last:null,S:null,heard:0,groups:b.stops.map(s=>({at:s.at,list:[]})),lane:[]});
    const g=L.groups.find(g=>hypot(g.at[0]-q.x,g.at[1]-q.z)<(g.at[3]||g.at[2])+EDGE);q.dice=A.seed('glade'+Math.round(q.x*10)+'_'+Math.round(q.z*10))();q.back=0;(g?g.list:L.lane).push(q)}
  const wait=(q,w)=>w[0]+(w[1]-w[0])*q.dice;
  /* where a land's boss is now, or, after a fight, where that was and for how long it has been over.
     R.visit: the one boss that is out, {r: its land}, or null. A page without it has a boss in every land all the time.
     S.ago: how long the fight was over (ms) when the message came; without it the time until the boss is back tells */
  function find(L,reg,now){const R=A.roam();if(!R)return{};const m=R.all.get(reg),S=m&&m.state,out=!('visit'in R)||!!R.visit&&R.visit.r===reg;
    if(S!==L.S){L.S=S;L.heard=now}
    // it is out, or about to come: then its last state can still say that it is away
    const here=!S||/roam|fight/.test(S.on);if(here||out&&'visit'in R){const p=out&&(S&&here&&m.at||A.at(L.b));return p?{p:L.last=p}:{}}
    if(!/beaten|gone/.test(S.on))return{};
    const rest=({...A.rules,...L.b.rb})[S.on==='beaten'?'rest':'shy'],p=L.last||S.go&&{x:S.go.b[0],z:S.go.b[1]};
    return p?{over:p,ago:S.ago!=null?S.ago+now-L.heard:Math.max(0,rest-Math.max(0,S.back||0))}:{}}
  let first=true,due=0;
  return{lands,step(){const now=A.now();if(now<due&&due-now<1e3)return;due=now+400;
      for(const[reg,L]of lands){const{p,over,ago}=find(L,reg,now),gone=[];
        const near=(o,x,z,r)=>!!o&&hypot(o.x-x,o.z-z)<r,one=(q,here,was)=>{
          if(here){q.back=0;if(!q.t.away)gone.push(q);return}
          if(was&&ago<wait(q,BACK)){q.back=now-ago+wait(q,BACK);if(!q.t.away)gone.push(q)}
          else if(q.t.away&&!q.back)q.back=now+wait(q,SOON)};
        for(const g of L.groups){const r=(g.at[3]||g.at[2])+ROOM,here=near(p,...g.at,r),was=near(over,...g.at,r);for(const q of g.list)one(q,here,was);
          const L=g.list.filter(q=>q.t.away&&q.back&&now>q.back);if(L.length&&!g.list.some(q=>q.t.away&&A.seen(q)))for(const q of L)grow(q)}   // the whole place is out of the picture, not only this one tree
        for(const q of L.lane){one(q,near(p,q.x,q.z,BESIDE),near(over,q.x,q.z,BESIDE));if(q.t.away&&q.back&&now>q.back&&!A.seen(q))grow(q)}
        if(gone.length){if(!first)A.sink(gone.filter(q=>!q.t.hid));for(const q of gone){q.t.away=true;A.show(q)}}}
      first=false}};
  function grow(q){if(hypot(q.x-A.me.x,q.z-A.me.z)<FEET)return;q.back=0;q.t.away=false;A.show(q)}}
