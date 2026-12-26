/* ================================================================
   RACES: a ride against the clock in every land
   A race keeper stands near each land's first village. On a mount, F
   starts the race: three, two, one, and then through a course of rings of
   light, in order, as fast as the student can. The rings stand on open
   ground away from the camps, and wandering monsters let a racer pass.
   Times are kept by realm-races.js (the page around this one).
   COURSES come from crafting-build/tools/courses.js, which keeps
   every leg straight, open and clear of houses. A ring needs 3 m to each side without a tree, fence or shelf. Run it again when houses, camps or trees move.
   ================================================================ */
// the start, then the rings, in metres. The last ring is the finish: the start line again, except where the way back is too long
export const COURSES={
 g:[[-168,134],[-154,92],[-92,92],[-106,124],[-166,110],[-138,64],[-120,88],[-134,112],[-169,129]],
 e:[[61,79],[66,58],[100,82],[166,88],[184,122],[166,152],[116,168],[120,102],[61,79]],
 t:[[-155,7],[-106,20],[-100,56],[-66,22],[-106,-4],[-142,-36],[-174,-38],[-196,-16],[-155,7]],
 l:[[153,-14],[132,-58],[188,-78],[166,-118],[128,-104],[96,-108],[82,-32],[92,-13],[153,-14]],
 d:[[-146,-83],[-101,-78],[-114,-116],[-105,-136],[-82,-160],[-64,-124],[-40,-116],[-50,-84]],
 s:[[6,-206],[48,-210],[64,-244],[14,-254],[14,-226],[26,-186],[69,-217],[34,-258],[6,-206]],
 a:[[25,-35],[45,-44],[17,-47],[8,-16],[66,-52],[69,-74],[27,-83],[32,-66],[25,-35]]};
const REACH=4.2,TALLEST=240,ROCK=5,REACHES=3.6,ASIDE=3.9,MINE=2.4;   // how near a ring counts, and the seconds after which a race is over. ROCK: how far a keeper stands from a tree, rock or bush, ASIDE: how far if that means a few steps behind the start line, REACHES: how far at the least. MINE: whoever stands this near a keeper gets the race, whatever grows beside them
const tenths=ms=>Math.round(Math.max(0,ms)/100);
export const raceTime=ms=>{const t=tenths(ms);return`${Math.floor(t/600)}:${(t%600/10).toFixed(1).padStart(4,'0')}`};
const LANES=[0,1.7,-1.7,3.4,-3.4],JUMP=12;   // where racers stand on the start line, in metres to the side, so several can start at once. JUMP: nobody rides this far in one picture, so they traveled
/* A: {THREE, scene, me, heightAt, pushOut, works: the trees, rocks and bushes, which use F too [{x, z}], labelTex, shy, ride, person, others(): classmates nearby [{id, x, z, ride}], myId(): this student among them, racers(): classmates in a race, also far away (racing() in realm-friends.js), clock(): the live server's time in ms, data(), raced(reg, ms, mount) -> what to say, or a promise of it, say, hold(on), camYaw (get and set)} */
export function makeRace(A){
  const{THREE,scene,me,ride}=A,keepers=new Map();let R=null,near=null,ours=false,look=0,over=null,ask=0;const told=new Map(),news=[];
  const box=document.createElement('div');box.id='race';box.setAttribute('role','status');document.querySelector('.hud').append(box);
  const st=document.createElement('style');st.textContent=`
  #race{display:none;position:absolute;left:50%;top:74px;transform:translateX(-50%);padding:10px 18px;border-radius:14px;background:rgba(18,16,30,.82);text-align:center;font:700 15px system-ui,sans-serif;white-space:nowrap}#race.on{display:block}
  #race .big{display:flex;gap:14px;align-items:center;justify-content:center;font-size:30px;font-variant-numeric:tabular-nums}#race .way{display:inline-block;width:0;height:0;border:11px solid transparent;border-top:0;border-bottom:20px solid #ffd23f}#race small{display:block;font-weight:600;font-size:13px;color:#d8d5e4;margin-top:2px}
  #race ol{list-style:none;margin:4px 0 0;padding:0;font-size:14px;font-weight:600;display:grid;gap:2px}#race ol li{display:flex;justify-content:space-between;gap:22px}#race .go{font-size:54px;line-height:1;color:#ffd23f}
  body:has(#race.on) #reg{visibility:hidden}
  body:has(#race.on) .rb:not(.fight) .rb-top{visibility:hidden}
  /* the warmth, air or heat bar stands at the top too: the card goes under it */
  @media(min-width:601px),(max-height:480px){.hud:has(:is(.tide,.cold,.flm).hudbar:not([style*=none])) #race{top:calc(max(9%,62px) + 46px)}}
  @media(min-width:601px),(max-height:480px){.hud:has(.trv.hudbar:not([style*=none])) #race{top:calc(max(16%,62px) + 80px)}}
  @media(max-width:760px){.hud:has(#race.on) .next{visibility:hidden}}
  /* a keeper's card (ask) on an upright phone stands below the quest box and the bars, so the student can still read what to do next */
  @media(max-width:760px) and (min-height:481px){.hud:has(#race.ask.on) .next{visibility:visible}#race.ask{top:var(--rbtop,150px)}body:not(.card) .hud:has(#race.ask.on) :is(.tide,.cold,.flm).hudbar{top:var(--rbtop,150px)!important}.hud:has(:is(.tide,.cold,.flm).hudbar:not([style*=none])) #race.ask{top:calc(var(--rbtop,150px) + 46px)}}`;document.head.append(st);
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),show=h=>{if(box.dataset.h===h)return;box.dataset.h=h;box.innerHTML=h;box.classList.toggle('on',!!h)};
  /* ---------- the rings: light only, nothing solid ---------- */
  const ringG=new THREE.TorusGeometry(2.7,.13,10,44),beamG=new THREE.CylinderGeometry(.5,.5,16,14,1,true),lightM=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const mark=c=>{const g=new THREE.Group(),r=new THREE.Mesh(ringG,lightM(c,.95)),b=new THREE.Mesh(beamG,lightM(c,.16));r.position.y=2.3;b.position.y=8;g.add(r,b);g.visible=false;scene.add(g);return g},next=mark('#ffc21f'),after=mark('#6fb4ff');after.scale.setScalar(.8);
  const put=(g,i)=>{const C=COURSES[R.reg],p=C[i];if(!p)return void(g.visible=false);const q=C[i-1]||p;g.position.set(p[0],A.heightAt(p[0],p[1]),p[1]);g.rotation.y=Math.atan2(p[0]-q[0],p[1]-q[1]);g.visible=true};
  /* ---------- the race keepers ---------- */
  function keeper(reg){const C=COURSES[reg],[x,z]=C[0],a=Math.atan2(C[1][0]-x,C[1][1]-z);let at=[x+Math.cos(a)*3.6,z-Math.sin(a)*3.6];
    // beside the start line, or a little behind it, with a clear step and a half all round, and away from trees, rocks, bushes and chests, which use F too
    find:for(const[room,far,w]of[[1.5,ROCK,3.6],[1.5,ROCK,4.4],[1.5,ASIDE,3.6],[1.5,ASIDE,4.4],[1.5,ASIDE,5.2],[1.5,ASIDE,6],[1.5,REACHES,3.6],[1.5,REACHES,4.4],[1.5,0,3.6],[1,0,3.6],[.5,0,3.6]])for(const t of[0,.3,-.3,.6,-.6,.9,-.9])for(const s of[1,-1]){const b=a-t*s,p=[x+Math.cos(b)*w*s,z-Math.sin(b)*w*s],q=A.pushOut(...p,room);if(q&&!(room>.5&&A.chests.some(c=>Math.hypot(c.x-p[0],c.z-p[1])<5))&&!(far&&A.works.some(o=>Math.hypot(o.x-p[0],o.z-p[1])<far))&&Math.hypot(q[0]-p[0],q[1]-p[1])<.05){at=p;break find}}
    const g=A.person(A.data().race.who[reg]),L=A.labelTex('Race','','#ffd96a'),lab=A.shy(new THREE.Sprite(new THREE.SpriteMaterial({map:L.t,transparent:true,depthTest:false})));lab.scale.set(2.2,2.2/L.a,1);lab.position.y=2.35;lab.renderOrder=5;g.add(lab);g.position.set(at[0],A.heightAt(...at),at[1]);g.rotation.y=Math.atan2(x-at[0],z-at[1]);scene.add(g);return{reg,g,x:at[0],z:at[1]}}
  function around(){const D=A.data();for(const reg in COURSES){const[x,z]=COURSES[reg][0],on=!!(D.race&&D.regs[reg]&&D.regs[reg].open)&&Math.hypot(x-me.x,z-me.z)<85,k=keepers.get(reg);if(on&&!k)keepers.set(reg,keeper(reg));else if(!on&&k&&!(R&&R.reg===reg)){k.g.removeFromParent();keepers.delete(reg)}}}
  /* ---------- one race ---------- */
  // a place on the start line. Classmates who press F at the same moment can't see it from each other, so everybody near counts in the same order
  function spots(C){const[x,z]=C[0],a=Math.atan2(C[1][0]-x,C[1][1]-z);return LANES.map(w=>[x+Math.cos(a)*w,z-Math.sin(a)*w]).filter(p=>{const q=A.pushOut(...p,.5);
    return q&&Math.hypot(q[0]-p[0],q[1]-p[1])<.05&&![...keepers.values()].some(k=>Math.hypot(k.x-p[0],k.z-p[1])<1.2)})}
  // taken: somebody on a mount is counting down exactly there. Whoever only stands around, on foot, may be about to start too and leaves that place
  function lane(C){const[x,z]=C[0],L=spots(C),near=[...A.others()].filter(o=>Math.hypot(o.x-x,o.z-z)<9),mine=String(A.myId()),n=near.filter(o=>String(o.id)<mine).length;
    for(let i=0;i<L.length;i++){const p=L[(n+i)%L.length];if(!near.some(o=>o.ride&&Math.hypot(o.x-p[0],o.z-p[1])<.35))return p}
    return[x,z]}
  function start(k){if(R)return;if(!ride.has)return A.say('You need a mount to race. The merchant in every village sells them.',3600);
    const C=COURSES[k.reg],[x,z]=C[0];[me.x,me.z]=lane(C);me.vx=me.vz=0;me.yaw=Math.atan2(C[1][0]-x,C[1][1]-z);A.camYaw=me.yaw+Math.PI;if(!ride.on&&ride.state!=='come')ride.toggle();
    R={reg:k.reg,i:1,t:0,wait:0,go:3.2,x:me.x,z:me.z,came:false,with:new Map(),place:'',at:null};A.hold(true);put(next,1);put(after,2)}
  function end(why){if(!R)return;next.visible=after.visible=false;if(R.go>0)A.hold(false);R=null;show('');if(why)A.say(why,3600)}
  function ring(){R.i++;const C=COURSES[R.reg];A.ding&&A.ding();if(R.i<C.length){put(next,R.i);put(after,R.i+1);return}
    const{reg,t}=R,ms=Math.round(t*1000),b=best(reg).top[0];over={w:`E${reg}-${tenths(ms)}-${!b||tenths(ms)<tenths(b[1])?1:0}`,till:Date.now()+6000};with0={reg,ids:new Set(R.with.keys()),till:Date.now()+3e4};end('');Promise.resolve(A.raced(reg,ms,ride.has)).then(t=>A.say(t||`You finished in ${raceTime(ms)}.`,6000))}
  const best=reg=>{const B=(A.data().race||{}).best||{};return B[reg]||{me:0,top:[]}};
  /* ---------- classmates in a race ----------
     Everybody rides against their own clock, so only those who set off within TOGETHER seconds of each other are in one race: the card says who is ahead there, in two words.
     A finish is one short line at the bottom, for those who race with them or stand near, and only while nothing else is said there. */
  const TOGETHER=8,NEAR=60;let with0=null;
  function mates(dt){if((ask-=dt)>0)return;ask=.4;const L=A.racers(),now=Date.now(),seen=new Set();
    for(const o of L){seen.add(o.id);
      if(o.i!=null){told.delete(o.id);if(R&&o.reg===R.reg&&o.at!=null&&R.at!=null&&Math.abs((o.at-R.at+150)%100-50)<=TOGETHER)R.with.set(o.id,{i:o.i,x:o.x,z:o.z})}
      else if(!told.has(o.id)){told.set(o.id,1);const w=R&&R.with.get(o.id),mine=w||with0&&with0.till>now&&with0.reg===o.reg&&with0.ids.has(o.id);if(w)w.end=1;
        if(mine||Math.hypot(o.x-me.x,o.z-me.z)<NEAR)news.push({t:`${o.name.split(' ')[0]} finished in ${raceTime(o.end)}${o.first?', the fastest in class':''}.`,till:now+9000})}}
    for(const id of told.keys())if(!seen.has(id))told.delete(id);
    if(R){for(const[id,w]of R.with)if(!w.end&&!seen.has(id))R.with.delete(id);   // they got off, or left
      const C=COURSES[R.reg],left=(i,x,z)=>Math.hypot(C[i][0]-x,C[i][1]-z),d=left(R.i,me.x,me.z);let n=1;for(const w of R.with.values())if(w.end||w.i>R.i||w.i===R.i&&left(w.i,w.x,w.z)<d)n++;R.place=R.with.size?` · ${n}${['st','nd','rd'][n-1]||'th'} of ${R.with.size+1}`:''}
    while(news.length&&news[0].till<now)news.shift();if(news.length&&!A.saying())A.say(news.shift().t,3000)}
  function step(dt){mates(dt);if(!R&&(look-=dt)<0){look=.5;around()}
    near=null;box.classList.toggle('ask',!R);if(!R){for(const k of keepers.values())if(Math.hypot(k.x-me.x,k.z-me.z)<3.4)near=k;
      if(near&&ours){const b=best(near.reg);show(`Race through ${COURSES[near.reg].length-1} rings<ol>${b.top.map(([n,ms])=>`<li><span>${b.top.findIndex(o=>tenths(o[1])===tenths(ms))+1}. ${esc(n)}</span><span>${raceTime(ms)}</span></li>`).join('')}</ol><small>${b.me?`Your best is ${raceTime(b.me)}`:'You have no time here yet'}</small>`)}else show('');ours=false;return}
    if(Math.hypot(me.x-R.x,me.z-R.z)>JUMP)return end('You left the course, so the race is over.');R.x=me.x;R.z=me.z;
    if(ride.state==='on'||ride.state==='come')R.came=true;else if(R.came)return end('You got off, so the race is over.');
    if(R.go>0){// the mount comes first, then the count
      if(ride.on||R.wait>6)R.go-=dt;else{R.wait+=dt;if(R.wait>5)return end('Your mount can’t come right now. Try again in a moment.')}
      if(R.go<=0)R.at=Math.floor(A.clock()/1000)%100;show(ride.on?`<div class="go">${Math.min(3,Math.max(1,Math.ceil(R.go)))}</div>`:'Get ready…');if(R.go<=0)A.hold(false);return}
    R.t+=dt;if(R.t>TALLEST)return end('That took too long. Talk to the race keeper to try again.');
    const C=COURSES[R.reg],[x,z]=C[R.i],dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz);if(d<REACH)return ring();
    next.children[0].scale.setScalar(1+Math.sin(R.t*6)*.05);const a=Math.atan2(dx,dz)-(A.camYaw+Math.PI);
    show(`<div class="big"><span class="way" style="transform:rotate(${(-a*180/Math.PI).toFixed(0)}deg)"></span><span>${raceTime(R.t*1000)}</span></div><small>Ring ${R.i} of ${C.length-1} · ${Math.round(d)} m${R.place}</small>`)}
  return{step,end,
    // for the classmates: the ring this student rides to, and for some seconds the time they finished in
    get telling(){if(R)return`R${R.reg}-${R.at==null?0:R.i+'-'+R.at}`;if(over&&Date.now()>over.till)over=null;return over?over.w:''},
    // ours: F means the race right now, so its card may show. It never stands there while F would pick a plant.
    // mine: how far off the tree, rock or bush F would work on is (gather.reach, 0 while working). Whichever is nearer gets the F button, but the keeper always does within MINE metres
    use:(mine=9)=>near&&Math.hypot(near.x-me.x,near.z-me.z)<=(mine&&Math.max(mine,MINE))?(ours=true,[ride.has?'Race':'About the race',()=>start(near)]):null,get on(){return!!R},// wandering monsters keep away from a racer and from the keepers
    get safe(){return!!R||[...keepers.values()].some(k=>Math.hypot(k.x-me.x,k.z-me.z)<12)},get R(){return R},spots,keepers,COURSES}}
