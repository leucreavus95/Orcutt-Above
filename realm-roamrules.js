/* ================================================================
   ROAMING BOSS, the rules: a boss out in the open world that the whole
   class fights together, each student as themselves.
   No page, no pictures: only who is in, what the boss does next, and who
   gets what. It runs wherever the fight is kept: in the live server for a
   class, or in the page for a mock.
   Where it walks comes from the clock alone (roamAt), so every page and the server agree without telling each other.
     new Roam({now, tell(id,msg), where(id), rnd})   now: milliseconds, the time of day   where: {x,z} of a student, or null
     say(id, msg)   a student did something          leave(id)   they are gone
     tick()         several times a second
   Every message carries k: 'rb' for Boulderback, 'rb:' and the land for the others (tagOf).  From students:  a:'in' {n: name, p: gear, 0 to 1}   a:'out'
     a:'ans' {ok, q: how much of the quick time was left, 0 to 1}   a:'hurt'   a:'get' {i: shard}
   To students:  e:'s' the whole state   e:'hit'   e:'move' what the boss is about to do   e:'down' a student was knocked over
     e:'shard' / 'got'   e:'stone' {on}   e:'end' the scores and the gold
   Fair for new students: what counts is their own right answers. Gear adds at most RB.gear.
   ================================================================ */
export const RB={rest:20*60e3,shy:45e3,hp:1500,time:300e3,join:16,far:48,hit:100,quick:.5,streak:.1,most:.5,gear:.25,shard:.5,weak:2,weakFor:8000,stoneFor:30e3,need:2,downFor:3400,again:700,wrong:[4000,8000,12000],
  enough:3,gold:{base:600,share:900,top:300,lost:.5},speed:9,reach:22};
const {min,max,round,hypot,cos,sin}=Math,cut=(v,a,b)=>min(b,max(a,+v||0));
/* The bosses. stops: the meadows, in the order it visits them: at [x, z, how far no tree grows], stay: how long (ms), way: the corners on the walk to the next.
   The meadows were checked for camps, places and houses, and the ways for walls, houses, stones and chests within 5 m. n: its name; the part before the comma is the short one.
   One boss in each land, under the land's letter. rb: what differs for it from RB */
export const ROAMERS={
 g:{n:'Boulderback, the Wandering Mountain',id:'golem',el:'nature',size:1.2,reg:'g',stops:[
  {at:[-132,108,18],stay:240e3,way:[[-120,110],[-104,111]]},{at:[-92,108,17],stay:240e3,way:[[-80,110],[-70,115],[-62,115.5]]},{at:[-44,134,14],stay:240e3,way:[[-62,115.5],[-70,115],[-80,112],[-104,112],[-120,110]]}]}};
export const tagOf=b=>b.reg==='g'?'rb':'rb:'+b.reg,ofTag=k=>k==='rb'?'g':typeof k==='string'&&k.startsWith('rb:')&&Object.hasOwn(ROAMERS,k.slice(3))?k.slice(3):'';
// the lane it walks, as pieces [x, z, x, z]: nothing grows within LANE of it (realm3d.html), so its arms never go through a tree
export const LANE=5.5,lanes=b=>b.stops.flatMap((s,i)=>{const P=[s.at,...s.way,b.stops[(i+1)%b.stops.length].at];return P.slice(1).map((q,k)=>[P[k][0],P[k][1],q[0],q[1]])});
const STROLL=1.3,MARCH=2,FIGHT_IN=6;
// everything it does while nobody fights it, as straight walks: [when it sets off, ms on the way, from, to, meadow or -1]
function plan(boss){if(boss.plan)return boss.plan;const L=[];let t=0;const go=(a,b,v,i,rest=0)=>{const ms=hypot(b[0]-a[0],b[1]-a[1])/v*1000;L.push([t,ms,a,b,i]);t+=ms+rest};
  boss.stops.forEach((s,i)=>{const[x,z]=s.at,to=boss.stops[(i+1)%boss.stops.length].at,end=t+s.stay;let a=[x,z],k=0;
    L.push([t,0,a,a,i]);t+=5000;while(t<end-14e3){const g=k*2.4+i,b=[x+cos(g)*4.5,z+sin(g)*4.5];go(a,b,STROLL,i,6000);a=b;k++}go(a,[x,z],STROLL,i,1500);
    a=[x,z];for(const b of[...s.way,[to[0],to[1]]]){go(a,b,MARCH,-1);a=b}});
  return boss.plan={L,all:t}}
// where it is at time t. meadow: which one it stands in, or -1 on the way. left: ms until it leaves the meadow or gets to one
export function roamAt(boss,t){const P=plan(boss),u=((t%P.all)+P.all)%P.all;let i=0,j=P.L.length-1;while(i<j){const m=(i+j+1)>>1;if(P.L[m][0]<=u)i=m;else j=m-1}
  const[t0,ms,a,b,m]=P.L[i],k=ms?cut((u-t0)/ms,0,1):1;let e=i+1;while(e<P.L.length&&(P.L[e][4]<0)===(m<0))e++;
  return{x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,a,b,walks:k<1,meadow:m,left:(e<P.L.length?P.L[e][0]:P.all)-u}}
export class Roam{
  constructor({now,tell,where,rnd=Math.random,boss}){Object.assign(this,{now,tell,where,rnd,boss,k:tagOf(boss),R:{...RB,...boss.rb}});this.start()}
  start(){Object.assign(this,{on:'roam',who:new Map(),hp:this.R.hp,top:this.R.hp,stone:null,weak:0,act:null,next:0,end:0,shards:[],seq:0,last:'',go:null,home:null,stones:0,rows:null,back:0,alone:0,dirty:false});this.state()}
  // until: it was beaten before this was made, and comes back then
  away(until){this.on='beaten';this.back=until}
  /* ---------- where the boss is ---------- */
  at(t=this.now()){const g=this.go;if(!g)return roamAt(this.boss,t);const k=g.ms?cut((t-g.t)/g.ms,0,1):1;return{x:g.a[0]+(g.b[0]-g.a[0])*k,z:g.a[1]+(g.b[1]-g.a[1])*k}}
  to(x,z,speed){const t=this.now(),p=this.at(t),d=hypot(x-p.x,z-p.z);this.go={a:[p.x,p.z],b:[x,z],t,ms:d/speed*1000}}
  /* ---------- messages ---------- */
  all(m){for(const id of this.hears?this.hears():this.who.keys())this.tell(id,{k:this.k,...m})}
  state(id){if(this.back&&this.now()>=this.back)return this.start();const t=this.now(),g=this.go,m={k:this.k,e:'s',on:this.on,t,back:max(0,this.back-t),hp:round(this.hp),top:this.top,left:this.end?this.end-t:0,go:g&&{a:g.a,b:g.b,gone:t-g.t,ms:g.ms},stone:this.stone&&{got:this.stone.got,need:this.stone.need},weak:max(0,this.weak-t),shards:this.shards,
      who:[...this.who].map(([i,w])=>({id:i,n:w.n,dmg:round(w.dmg),right:w.right,streak:w.streak,in:w.in})),rows:this.rows};this.dirty=false;if(id!=null)this.tell(id,m);else this.all(m)}
  /* ---------- what students do ---------- */
  say(id,m){const w=this.who.get(id),t=this.now();if(!m)return;if(this.back&&t>=this.back)this.start();
    if(m.a==='look')return this.state(id);
    // key: who it is, from whoever keeps the fight. The same student on a new connection goes on where they were
    if(m.a==='in'){if(!/roam|fight/.test(this.on))return;const p=this.where(id),b=this.at();if(!p||hypot(p.x-b.x,p.z-b.z)>this.R.join+4||this.on==='roam'&&b.meadow<0)return;
      const old=!w&&m.key&&[...this.who].find(([,o])=>o.key===m.key&&!o.in);if(old){this.who.delete(old[0]);this.who.set(id,old[1]);old[1].in=true}else if(w)w.in=true;else{this.who.set(id,{key:m.key,n:String(m.n||'Student').slice(0,24),p:cut(m.p,0,1)*this.R.gear,dmg:0,right:0,wrong:0,miss:0,streak:0,best:0,boost:false,down:0,last:0,in:true});
        // one more student: more health, as much of it gone as before
        if(this.who.size>1){this.hp+=this.R.hp*this.hp/this.top;this.top+=this.R.hp}if(this.stone)this.stone.need+=this.R.need}
      if(this.on==='roam'){this.on='fight';this.end=t+this.R.time;const h=this.boss.stops[b.meadow].at;this.home=[h[0],h[1],FIGHT_IN];this.go={a:[b.x,b.z],b:[b.x,b.z],t,ms:0};this.next=t+3500}return this.state()}
    if(!w||!w.in||this.on!=='fight')return;
    if(m.a==='out'){w.in=false;w.streak=0;return this.state()}
    if(m.a==='hurt'){if(t<w.down)return;w.down=t+this.R.downFor;w.streak=0;this.all({e:'down',id,ms:this.R.downFor});this.dirty=true;return}
    if(m.a==='get'){const i=this.shards.findIndex(s=>s.i===m.i);if(i<0)return;const s=this.shards[i],p=this.where(id);if(!p||hypot(p.x-s.x,p.z-s.z)>4)return;this.shards.splice(i,1);w.boost=true;this.all({e:'got',i:s.i,id});return}
    if(m.a==='ans')this.answer(id,w,m,t)}
  answer(id,w,m,t){if(t<w.down||t-w.last<this.R.again)return;w.last=t;if(!m.ok){w.last=t+this.R.wrong[min(w.miss++,this.R.wrong.length-1)]-this.R.again;w.wrong++;w.streak=0;this.dirty=true;return}w.miss=0;   // guessing costs time, and more each time in a row
   
    let d=this.R.hit*(1+this.R.quick*cut(m.q,0,1))*(1+min(this.R.most,this.R.streak*w.streak))*(1+w.p);const boost=w.boost;if(boost){d*=1+this.R.shard;w.boost=false}
    w.right++;w.streak++;w.best=max(w.best,w.streak);const weak=t<this.weak;
    if(this.stone){w.dmg+=d/2;this.stone.got++;this.all({e:'hit',id,d:0,boost,stone:{got:this.stone.got,need:this.stone.need}});if(this.stone.got>=this.stone.need){this.stone=null;this.weak=t+this.R.weakFor;this.next=max(this.next,this.weak+800);this.act=null;this.all({e:'stone',on:false,weak:this.R.weakFor})}this.dirty=true;return}
    if(weak)d*=this.R.weak;d=round(d);w.dmg+=d;
    const line=this.top*[2/3,1/3][this.stones];   // its skin turns to stone twice, at two thirds and at one third
    this.hp=max(this.stones<2?line:0,this.hp-d);this.all({e:'hit',id,d,boost,weak,hp:round(this.hp),top:this.top});this.dirty=true;
    if(this.hp<=0)return this.finish(true);
    if(this.stones<2&&this.hp<=line){this.stones++;this.weak=0;this.act=null;this.stone={got:0,need:this.R.need*max(1,this.in().length),end:t+this.R.stoneFor};this.next=t+3200;this.all({e:'stone',on:true,need:this.stone.need})}}
  in(){return[...this.who].filter(([,w])=>w.in)}
  leave(id){const w=this.who.get(id);if(w&&w.in){w.in=false;w.streak=0;this.dirty=true}}
  /* ---------- what the boss does ---------- */
  tick(){const t=this.now();
    if(this.back&&t>=this.back)return this.start();
    if(this.on!=='fight')return;
    for(const[id,w]of this.in()){const p=this.where(id),b=this.at();if(!p||hypot(p.x-b.x,p.z-b.z)>this.R.far){this.leave(id)}}
    if(t>=this.end)return this.finish(false);
    if(!this.in().length){this.alone=this.alone||t;if(t-this.alone>20e3)return this.finish(false)}else this.alone=0;
    if(this.stone&&t>this.stone.end){this.stone=null;this.all({e:'stone',on:false,weak:0});this.dirty=true}
    if(this.act&&t>=this.act.t){const a=this.act;this.act=null;if(a.leaves&&this.shards.length<2){const c=a.leaves,s={i:++this.seq,x:c[0],z:c[1]};this.shards.push(s);this.all({e:'shard',s})}}
    if(!this.act&&t>=this.next)this.move(t);
    if(this.dirty&&t-(this.told||0)>400){this.told=t;this.state()}}
  move(t){const S=this.in().map(([id])=>this.where(id)).filter(Boolean);if(!S.length){this.next=t+1000;return}
    const rage=this.stones,b=this.at(t),pick=S[this.rnd()*S.length|0],r2=v=>round(v*100)/100,close=S.filter(p=>hypot(p.x-b.x,p.z-b.z)<6).length;
    const kinds=['slam','rain','ring','step'].filter(k=>k!==this.last&&(k!=='step'||close||hypot(pick.x-b.x,pick.z-b.z)>9)),kind=this.stone?(this.last==='ring'?'rain':'ring'):kinds[this.rnd()*kinds.length|0];this.last=kind;
    const m={e:'move',m:kind,face:[r2(pick.x),r2(pick.z)]},warn=2900-rage*250;let long=warn;
    if(kind==='slam')m.at=[[r2(pick.x),r2(pick.z),4.2]];
    else if(kind==='rain'){m.at=S.slice(0,8).map(p=>[r2(p.x),r2(p.z),2.7]);for(let i=0;i<3+rage*2;i++){const a=this.rnd()*6.283,r=4+this.rnd()*11;m.at.push([r2(b.x+cos(a)*r),r2(b.z+sin(a)*r),2.7])}}
    else if(kind==='ring'){m.rings=rage>1?2:1;long=1700+(m.rings-1)*1100+this.R.reach/this.R.speed*1000;m.in=1700;m.gap=1100}
    else{// it walks up to somebody and stamps
      const[hx,hz,hr]=this.home,d=hypot(pick.x-b.x,pick.z-b.z)||1,k=max(0,d-3)/d;let x=b.x+(pick.x-b.x)*k,z=b.z+(pick.z-b.z)*k;const o=hypot(x-hx,z-hz);if(o>hr){x=hx+(x-hx)*hr/o;z=hz+(z-hz)*hr/o}
      this.to(x,z,2.6);const g=this.go;m.go={a:g.a,b:g.b,gone:0,ms:g.ms};m.at=[[r2(x),r2(z),5.6]];long=max(2600,g.ms+1300)}
    if(m.in==null)m.in=long;this.act={t:t+long,leaves:m.at&&(kind==='slam'||kind==='rain')?m.at[m.at.length-1]:null};this.next=t+long+1900-rage*350;this.all(m)}
  /* ---------- the end ---------- */
  finish(won){const G=this.R.gold,L=[...this.who].map(([id,w])=>({id,n:w.n,dmg:round(w.dmg),right:w.right,wrong:w.wrong,best:w.best,gold:0})).sort((a,b)=>b.dmg-a.dmg),top=L.length?L[0].dmg:0;
    L.forEach((r,i)=>{if(r.right<this.R.enough)return;r.gold=round((G.base+G.share*r.dmg/top)*(won?1:G.lost*(1-this.hp/this.top))/10)*10+(won&&!i&&L.length>1?G.top:0)});
    this.on=won?'beaten':'gone';this.rows=L;this.act=this.stone=null;this.shards=[];this.back=this.now()+(won?this.R.rest:this.R.shy);this.all({e:'end',won,rows:L,least:this.R.enough});this.state();if(this.over)this.over(won,this.back)}
}
