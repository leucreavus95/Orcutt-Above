/* ================================================================
   CLASSMATES IN A 3D PAGE (the Realm world, its labyrinths, the housing island):
   takes the news from the connection (realm-live.js) and draws whoever is close with
   makeCrowd (realm-crowd.js). A body is made only when someone comes near, one at a time,
   and never more than MOST of them, so a full class in one square stays light.
     live    the door the page got from the site    heightAt  the ground
     place() where this page is: 'w', 'i' or 'm:' and a labyrinth
     look    worn by a classmate whose own look is not known
   near(me) who stands next to the student    card(o) opens or closes their card    emote(e,me) tells the others
   face(me) which way to turn to look at the nearest classmate, or null when nobody is close
   held    names of the doors and gates classmates here keep open
   step(dt,now,me,up,mine) mine: those this student keeps open. Once per frame, after the student has moved. now in seconds.
   ================================================================ */
import {makeEmoter} from './realm-emotes.js?v=202612262141';
import {makeCrowd,nameTag} from './realm-crowd.js?v=202612262141';
const COME=75,GO=100,MOST=24,GAP=.4;
export function makeFriends({scene,camera,heightAt,live,place,look,room}){
  const crowd=makeCrowd({scene,camera,heightAt,late:.65,step:GAP,close:5}),off=new Map(),held=new Set();crowd.free=room||null;let slow=0,here='',mine='';
  // each browser has its own clock: the quickest message so far says how far apart theirs and ours are
  const time=a=>{const t=a[4]/1000,d=performance.now()/1000-t,o=off.get(a[0]);const v=o==null||Math.abs(d-o)>5?d:Math.min(o+.002,d);off.set(a[0],v);return t+v};
  /* Who a student looks at while they make an emote, in the same text as the doors: L and a short number made of that one's id. Two on the same spot are drawn beside each other, on each
     screen in its own way (part() below), so the way they face on their own screen would point past the one they wave to. eyes: who this student looks at, until they walk */
  const short=id=>{let n=7;for(const c of String(id))n=(n*31+c.charCodeAt(0))%1679616;return'L'+n.toString(36)};let eyes='';
  const said=()=>[mine,eyes].filter(Boolean).join().length>80?mine:[mine,eyes].filter(Boolean).join();
  const news=a=>{const o=crowd.all.get(a[0]);if(!o)return;if(o.f!==a[6]){o.f=a[6];o.said=false}const run=(raceOf(a)||{}).i!=null;if(!!o.run!==run){o.run=run;o.said=false}crowd.news(a[0],{t:time(a),x:a[2],z:a[3],u:a[5],e:a[7],w:a[8],l:words(a).find(k=>k[0]==='L'),k:words(a).filter(k=>k<'a'&&k[0]!=='L'&&k!=='X').join()});o.chased=!a[6]&&words(a).includes('X')};   // X: a pack of their own is after them. Nobody else sees it, so a red sign over the name says it
  // the doors they hold open, in small letters, and in capitals what they work on (realm-matework.js)
  const words=a=>a[9]?a[9].split(','):[];
  // a classmate in a race: Rg-3-57 is on the way to ring 3 in land g and set off in second 57 of the live server's clock (Rg-0: still counting down), Eg-358-1 finished in 35.8 seconds, and 1: nobody in class is faster
  const raceOf=a=>{for(const w of words(a)){const m=/^([RE])([a-z])-(\d+)(?:-(\d+))?$/.exec(w);if(m)return m[1]==='R'?{reg:m[2],i:+m[3],at:m[4]==null?null:+m[4]}:{reg:m[2],end:+m[3]*100,first:m[4]==='1'}}return null};
  const rung=new Map(),note=o=>o.f&&!o.sw?' (in battle)':o.run?' (racing)':'';
  // a look carries what they ride, and whether they have a traveler's pack. Neither needs a new body
  const split=l=>{const{ride=null,pack=0,...rest}=l||look||{};return[rest,ride,!!pack]};
  const drop=id=>{crowd.leave(id);off.delete(id)};
  const stop=live.hear((k,v)=>{if(k==='all'){for(const id of[...crowd.all.keys()])drop(id);slow=0}else if(k==='out')drop(v);else if(k==='in'){const o=crowd.all.get(v.id),[l,r,b]=split(v.look);if(o){o.ride=r;o.pack=b;crowd.wear(o,l,JSON.stringify(l))}slow=0}else if(k==='at'){if(v[1]!==here)drop(v[0]);else news(v)}});
  // who is close enough to be drawn
  function choose(me){const L=[];for(const o of live.all()){const a=o.at;if(!a||a[1]!==here)continue;const d=Math.hypot(a[2]-me.x,a[3]-me.z);if(d<(crowd.all.has(o.id)?GO:COME))L.push([d,o])}
    L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(L.length,MOST);const keep=new Set(L.map(q=>q[1].id));for(const id of[...crowd.all.keys()])if(!keep.has(id))drop(id);
    for(const[,o]of L)if(!crowd.all.has(o.id)){const[l,r,b]=split(o.look);crowd.join({id:o.id,name:o.n,look:l,key:JSON.stringify(l),ride:r,pack:b});news(o.at)}}
  // Two who use the same workbench or cooking pot stand on the same spot. This page draws the second one beside it, facing the same way: at work, and
  // standing still (everyone who walks straight up to a counter, a cage or a boss ends on the same spot), the student themselves keeps the spot, between others the one at work, then the one whose id comes first. room: is a place free to stand on? work: this student is at work
  const SIDE=[[.9,0],[-.9,0],[.8,-.6],[-.8,-.6],[0,-.95],[1.25,-.3],[-1.25,-.3]],WIDE=[[1.7,0],[-1.7,0],[0,-2.9],[1.7,-2.9],[-1.7,-2.9],[3.4,0],[-3.4,0]];   // WIDE: for a mount, which is long, too
  // hides: whoever stood there would be between the camera and this student, so such a place is only taken when no other one is free
  const hides=(me,x,z,r)=>{const cx=camera.position.x-me.x,cz=camera.position.z-me.z,c=Math.hypot(cx,cz)||1,dx=x-me.x,dz=z-me.z,d=(dx*cx+dz*cz)/c;return d>0&&d<c&&Math.abs(dx*cz-dz*cx)/c<(r?1.1:.6)};
  // a mount needs twice the room. me.rides: this student sits on one
  // APART: how far from each other. tight: at least this far, where there is no space for that
  function part(me,work,APART,tight=APART){let one=APART;const gap=(a,b)=>a||b?1.5:one,L=work||Math.hypot(me.vx||0,me.vz||0)<.3?[[me.x,me.z,me.rides]]:[],free=(x,z,r)=>L.every(p=>Math.hypot(p[0]-x,p[1]-z)>gap(r,p[2])),open=(x,z,r)=>free(x,z,r)&&Math.hypot(me.x-x,me.z-z)>gap(r,me.rides);
    for(const o of[...crowd.all.values()].sort((a,b)=>!!(b.work&&b.work.on)-!!(a.work&&a.work.on)||(a.id<b.id?-1:1))){const r=!!(o.mount||o.ride);if(!o.placed||o.off||o.spd>.8){o.aside=null;continue}
      if(o.aside&&Math.hypot(o.x-o.aside.x,o.z-o.aside.z)>.5)o.aside=null;   // they have been to another place
      if(o.aside&&free(o.x+o.aside[0],o.z+o.aside[1],r)){}   // whoever stands beside their place stays there until they walk on themselves, also when the place is free again
      else if(free(o.x,o.z,r))o.aside=null;else{const m=r||L.some(p=>p[2]&&Math.hypot(p[0]-o.x,p[1]-o.z)<1.5),s=Math.sin(o.yaw),c=Math.cos(o.yaw),at=(m?WIDE:SIDE).map(([a,b])=>[c*a+s*b,-s*a+c*b]).map(p=>[hides(me,o.x+p[0],o.z+p[1],r),p]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);const place=()=>at.find(([x,z])=>open(o.x+x,o.z+z,r)&&room(o.x+x,o.z+z)&&room(o.x+x/2,o.z+z/2));o.aside=place()||null;if(!o.aside&&tight<one){one=tight;o.aside=free(o.x,o.z,r)?null:place()||null;one=APART}if(o.aside){o.aside.x=o.x;o.aside.z=o.z}}   // halfway too: not on the other side of a wall
      // clear: is a place away from those before them in the list, and free to stand on (X, Z: a little farther out, as whoever works stands close to the pot)? At a tree, a fire or a pot they are drawn on another place beside it (realm-matework.js), and the next ones keep away from that one
      const n=L.length;o.clear=o.aside&&o.work?(x,z,X=x,Z=z,more=0)=>L.every((p,i)=>i>=n||Math.hypot(p[0]-x,p[1]-z)>gap(r,p[2])+more)&&room(X,Z):null;
      const at=o.aside&&o.work&&o.work.round?o.work.goal:null;L.push(at?[at.x,at.z,r]:o.aside?[o.x+o.aside[0],o.z+o.aside[1],r]:[o.x,o.z,r])}}
  // how far it is to whoever stands in front of somebody, as all are drawn here (front in realm-emotes.js)
  function ahead(x,z,yaw,not,me){let m=1/0;const see=(a,b)=>{const d=Math.hypot(a-x,b-z);if(d<m&&d>.05&&Math.cos(Math.atan2(a-x,b-z)-yaw)>.7)m=d};if(me)see(me.x,me.z);for(const q of crowd.all.values())if(q!==not&&q.placed&&!q.off)see(q.x+(q.ax||0),q.z+(q.az||0));return m}
  // the classmate the student stands next to, and their card (realm-mate.js), which closes when the student walks away
  // of two, the one in front of the student counts as nearer than the one behind them. Measured to where they are drawn
  const far=(o,me)=>Math.hypot(o.x+(o.ax||0)-me.x,o.z+(o.az||0)-me.z),to=(o,me)=>Math.atan2(o.x+(o.ax||0)-me.x,o.z+(o.az||0)-me.z),behind=(o,me)=>.9*(1-Math.cos(to(o,me)-(me.yaw||0)));
  const REACH=2.6;let shown=null,high=0;
  const near=me=>{let b=null,m=1/0;for(const o of crowd.all.values()){if(!o.ready||o.off||Math.abs((o.up||0)-high)>1.5)continue;const d=far(o,me)-(shown===o.id?.4:0),k=d+behind(o,me);if(d<REACH&&k<m){m=k;b=o}}return b};
  const face=me=>{let b=null,m=1/0;for(const o of crowd.all.values()){if(!o.ready||o.off||Math.abs((o.up||0)-high)>1.5)continue;const k=far(o,me)+behind(o,me);if(far(o,me)<8&&k<m){m=k;b=o}}eyes=b?short(b.id):'';return b&&to(b,me)};
  // where two stand on one spot, the one who waves is turned to whoever they wave to, as both are drawn here
  function gaze(me){for(const o of crowd.all.values()){o.gaze=null;if(!o.eyes||!o.placed||o.spd>.8||o.work&&o.work.on)continue;   // at work they face the bench
    const q=short(live.id())===o.eyes?me:[...crowd.all.values()].find(q=>q!==o&&q.placed&&!q.off&&short(q.id)===o.eyes);
    if(q&&(o.aside||q.aside)&&Math.hypot(o.x-q.x,o.z-q.z)<1.2)o.gaze=Math.atan2(q.x+(q.ax||0)-o.x-(o.ax||0),q.z+(q.az||0)-o.z-(o.az||0))}}
  const card=o=>{if(shown===o.id){shown=null;live.card(null)}else{shown=o.id;live.card(o.id,()=>{shown=null})}};
  // gone(id): somebody who isn't drawn here cut this down
  // racing(): the classmates in a race, also those too far away to be drawn. rang(name): somebody here rang that quest bell
  const api={ahead:1/0,gone:null,rang:null,racing:()=>live.all().filter(o=>o.at&&o.at[1]===here).map(o=>({id:o.id,name:o.n,x:o.at[2],z:o.at[3],...raceOf(o.at)})).filter(o=>o.reg),crowd,held,stop,near,face,card,pose:(o,e)=>{if((e==='floor'||e==='out')&&o.emo)o.emo.drop();(o.emo??=makeEmoter(o.turn)).play(e,o.spd>.8)},get shown(){return shown},emote:(e,me)=>live.me(here||place(),me.x,me.z,high,e,me.yaw,said()),step(dt,now,me,up=0,open='',inside=false,work=false){mine=open;if(eyes&&(work||Math.hypot(me.vx||0,me.vz||0)>.5))eyes='';const p=place();high=up;if(shown!=null){const o=crowd.all.get(shown);if(!o||Math.hypot(o.x-me.x,o.z-me.z)>REACH+3){shown=null;live.card(null)}}if(p!==here){here=p;for(const id of[...crowd.all.keys()])drop(id);slow=0}
      live.me(p,me.x,me.z,up,undefined,me.yaw,said());held.clear();for(const o of live.all())if(o.at&&o.at[1]===here)for(const k of words(o.at)){if(k>='a')held.add(k);else if(k[0]==='D'&&api.gone&&!crowd.all.has(o.id))api.gone(k.slice(1));else if(k[0]==='B'&&api.rang&&rung.get(o.id)!==k){rung.set(o.id,k);api.rang(k.slice(1))}}for(const id of rung.keys()){const o=live.all().find(o=>o.id===id);if(!o||!o.at||!words(o.at).includes(rung.get(id)))rung.delete(id)}if((slow-=dt)<=0){slow=.5;choose(me)}
      if(room)part(me,work,work?.62:.8,.62);   // in a narrow room they stand a little closer, if they must
      gaze(me);api.ahead=ahead(me.x,me.z,me.yaw||0);for(const o of crowd.all.values())if(o.emo&&o.emo.on)o.emo.front=ahead(o.x+(o.ax||0),o.z+(o.az||0),o.yaw,o,me);
      crowd.names=!work;crowd.step(dt,now,me);
      // sw: the crossed swords already float over them and their monster (swords() in realm3d.html), so the name stays short
      for(const o of crowd.all.values())if(o.ready&&(!o.said||o.sw!==o.swSaid)){o.said=true;o.swSaid=o.sw;const t=nameTag(o.name+note(o));t.position.copy(o.tag.position);o.g.remove(o.tag);o.tag.material.map.dispose();o.tag.material.dispose();o.g.add(o.tag=t)}}};
  return api}
