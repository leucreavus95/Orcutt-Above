/* ================================================================
   STUDENTS SEE EACH OTHER, everywhere in the Realm: the connection.
   One line to the live server (rumble-server/src/crew.js) for as long as the student
   is in the Realm: in the world, a labyrinth, a battle or on the housing island. The 3D pages
   say where the student is and draw the others (realm-friends.js); this only carries the news.
   Who is in the same room is decided by the teacher: the student's class, and the classes linked
   with it (rlHmIsle in realm-home.js). Without a connection the Realm works as before, alone.
   ================================================================ */
const RLLV={ws:null,key:'',me:'',all:new Map(),ears:new Set(),tries:0,timer:0,ping:0,last:null,sent:0,n:0,look:'',pos:null,ride:null};
function rlLvCan(){return store.kind==='live'&&typeof LIVE!=='undefined'&&!!LIVE.auth&&!!LIVE.auth.currentUser}
function rlLvToken(){return LIVE.auth.currentUser.getIdToken()}
const rlLvLook=s=>{const l=lookOf(s.equip);return RLLV.ride||RLLV.pack?{...l,...RLLV.ride?{ride:RLLV.ride}:{},...RLLV.pack?{pack:1}:{}}:l};   // ride: the mount they are on (realm-ride.js), pack: they carry a traveler's pack (realm-travelers.js)
const rlLvRide=k=>{if(k===RLLV.ride)return;RLLV.ride=k;rlLvSync()};
const rlLvTell=(k,o)=>{if(RLLV.also&&k!=='at')RLLV.also();for(const f of RLLV.ears)try{f(k,o)}catch(e){RLLV.ears.delete(f)}};
const rlLvSay=o=>{const w=RLLV.ws;if(!w||w.readyState!==1||!RLLV.me)return false;w.send(JSON.stringify(o));RLLV.n++;return true};
const RLLV_NEAR=110,RLLV_FAST=400,RLLV_SLOW=3000;   // messages that come in are what the server counts, so a student nobody can see says little
function rlLvStop(){clearTimeout(RLLV.timer);clearInterval(RLLV.ping);const w=RLLV.ws;Object.assign(RLLV,{ws:null,key:'',taken:false,me:'',tries:0,last:null});RLRB.call=null;if(w)try{w.close(1000)}catch(e){}if(RLLV.all.size){RLLV.all.clear();rlLvTell('all')}rlRbLost()}
function rlLvSync(){const s=ui.mode==='student'&&ui.sTab==='realm'?S(ui.sId):null,p=s&&RLS.cache[s.id];
  if(!s||!p||!p.started||rlCfg().live===false||rlOut()||!rlLvCan()){if(RLLV.key)rlLvStop();return}
  const room=rlHmIsle(s.classId),key=room+'|'+s.id;if(RLLV.key!==key){rlLvStop();RLLV.key=key;RLLV.open=()=>rlLvOpen(room,s.id,key);RLLV.open()}
  const l=JSON.stringify(rlLvLook(s));if(l!==RLLV.look&&RLLV.me){RLLV.look=l;rlLvSay({k:'look',look:JSON.parse(l)})}}
async function rlLvOpen(room,sid,key){let w,tok;try{tok=await rlLvToken();if(RLLV.key!==key||RLLV.ws)return;w=RLLV.ws=new WebSocket(RUMBLE_WS+'/r/'+encodeURIComponent(room))}catch(e){if(RLLV.key===key)rlLvAgain(room,sid,key);return}
  w.onopen=()=>{const s=S(sid);if(!s)return;RLLV.look=JSON.stringify(rlLvLook(s));w.send(JSON.stringify({k:'hi',tok,look:JSON.parse(RLLV.look),...(LIVE.role==='teacher'?{as:sid}:{})}));clearInterval(RLLV.ping);let quiet=false,still=0;w.addEventListener('message',()=>{quiet=false;still=0});const dead=()=>{const f=w.onclose;try{w.close()}catch(e){}f({code:0})};
    // a line can go dead without a word when the wifi is gone: no answer until the next ping means that it did
    RLLV.ping=setInterval(()=>{if(RLLV.ws!==w||w.readyState!==1)return;if(quiet)return dead();quiet=true;beat()},25000);
    // and more often to see how long the way to the server and back takes (RLLV.rtt, ms), for the line in the corner (game-fps.js). The server answers without waking up
    const beat=()=>{try{w.send('ping');RLLV.sentAt.push(performance.now())}catch(e){}};RLLV.sentAt=[];RLLV.rtt=0;beat();clearInterval(RLLV.beat);RLLV.beat=setInterval(()=>{if(RLLV.ws!==w||w.readyState!==1)return clearInterval(RLLV.beat);if(!document.hidden&&!RLLV.sentAt.length)beat();
      // in a roaming boss's fight something comes all the time: ten seconds of nothing, and the answers go nowhere either
      else if(RLRB.on&&!document.hidden&&++still>1)dead()},5000)};
  w.onmessage=e=>{if(RLLV.ws!==w)return;if(e.data==='pong'){const t=RLLV.sentAt.shift();if(t)RLLV.rtt=performance.now()-t;return}let m;try{m=JSON.parse(e.data)}catch(_){return}const A=RLLV.all;
    if(m.k==='all'){A.clear();for(const o of m.who)A.set(o.id,o);RLLV.me=m.me;RLLV.tries=0;RLLV.last=null;if(m.now){const d=m.now-Date.now();if(RLLV.skew===undefined||Math.abs(d-RLLV.skew)>1e4)RLLV.skew=d;rlLvTime(w)}if(m.mon){RLLV.mon.clear();rlLvMonGot(m.mon)}RLTV.knows=false;if(m.tv)rlTvGot(m.tv,true);if(RLLV.pos){const[p,x,z,u,,w,h]=RLLV.pos,E=RLLV.emo;rlLvMe(p,x,z,u,E&&/^(dance|disco|sit)$/.test(E[0])&&E[1]===p&&Math.hypot(E[2]-x,E[3]-z)<.3?E[0]:undefined,w,h)}rlLvTell('all')}
    else if(m.k==='now')rlLvTimeGot(m.now);
    else if(m.k==='mon')rlLvMonGot(m.l);
    else if(m.k==='rbv')RLRB.call=m.call;   // the boss the teacher summoned last
    else if(m.k==='tv')rlTvGot(m.l);   // the travelers and the bandit (realm-travelers.js)
    else if(/^rb(:|$)/.test(m.k))rlRbGot(m);   // a roaming boss (realm-roamdoor.js)
    else if(m.k==='pv')rlPvGot(m);   // the Live Arena (realm-pvp.js)
    else if(m.k==='in'){A.set(m.who.id,m.who);rlLvTell('in',m.who)}
    else if(m.k==='out'){A.delete(m.id);rlLvTell('out',m.id)}
    else if(m.k==='co')rlCoGot(m);   // a boss fight together (realm-coop.js)
    else if(m.k==='ask')rlLvSay({k:'card',to:m.id,c:rlMateMine()});else if(m.k==='card')rlMateGot(m.id,m.c);   // a classmate looks at this student's card, and the answer to our own question (realm-mate.js)
    else if(m.k==='at')for(const a of m.m){const o=A.get(a[0]);if(!o)continue;const was=!!(o.at&&o.at[6]);o.at=a;rlLvTell('at',a);if(was!==!!a[6]&&RLLV.also)RLLV.also()}};   // also: the arena window says who is in a battle
  w.onclose=e=>{if(RLLV.ws!==w)return;clearInterval(RLLV.ping);RLLV.ws=null;RLLV.me='';A_clear();rlRbLost();
    if(e.code===4001){RLLV.taken=true;return}   // the Realm was opened in another tab: that one goes on, until the student comes back to this one (rlLvWake)
    rlLvAgain(room,sid,key,e.code===4003)};
  const A_clear=()=>{if(RLLV.all.size){RLLV.all.clear();rlLvTell('all')}}}
// a hiccup in the wifi: again after a moment, then less and less often, never all at the same time
function rlLvAgain(room,sid,key,no){clearTimeout(RLLV.timer);RLLV.tries++;RLLV.timer=setTimeout(()=>{if(RLLV.key===key)rlLvOpen(room,sid,key)},Math.min(120000,(no?15000:1500)*2**Math.min(6,RLLV.tries-1))*(.7+Math.random()*.6))}
// the wifi is back, or the student is: no need to wait for the next try. After another tab took over, this one only takes the place back when that one is gone
const RLLV_TABS=typeof BroadcastChannel==='function'?new BroadcastChannel('rl-live'):null;
if(RLLV_TABS)RLLV_TABS.onmessage=e=>{if(e.data==='who'){if(RLLV.me)RLLV_TABS.postMessage('me')}else if(e.data==='me')RLLV.other=true};
async function rlLvWake(){if(!RLLV.key||document.visibilityState!=='visible')return;const w=RLLV.ws;if(w){if(w.readyState!==0)return;RLLV.ws=null;try{w.close()}catch(e){}}   // a try that began without wifi would hang
  if(RLLV.taken&&RLLV_TABS){RLLV.other=false;RLLV_TABS.postMessage('who');await new Promise(r=>setTimeout(r,400));if(RLLV.other||!RLLV.key||RLLV.ws)return}
  clearTimeout(RLLV.timer);RLLV.taken=false;RLLV.tries=0;RLLV.open()}
addEventListener('online',rlLvWake);addEventListener('focus',rlLvWake);document.addEventListener('visibilitychange',rlLvWake);
/* where the student is, called on every frame. p: the place ('w' the world, 'i' the island, 'm:' and a labyrinth), up: height above the ground, e: an emote (realm-emotes.js), w: which way they face, h: the names of the doors and gates they keep open, with commas */
/* The server's clock (RLLV.skew), by which the villagers go. The first message comes while the world is being built, and the page can take seconds to read it, so the time in it is
   old by then. So the server is asked again until an answer was quick, and the quickest one counts. One question at a time:
   while the page is stuck, the answer to an older one would pass for a quick answer to the newest. */
function rlLvTime(w){RLLV.best=1e9;RLLV.askedAt=0;clearInterval(RLLV.asking);let n=0;const ask=()=>{if(RLLV.ws!==w||w.readyState!==1||RLLV.best<120||++n>20)return clearInterval(RLLV.asking);if(RLLV.askedAt)return;RLLV.askedAt=performance.now();w.send('{"k":"now"}')};ask();RLLV.asking=setInterval(ask,1500)}
function rlLvTimeGot(now){if(!RLLV.askedAt)return;const way=performance.now()-RLLV.askedAt;RLLV.askedAt=0;if(!(way<RLLV.best))return;RLLV.best=way;RLLV.skew=now+way/2-Date.now()}
function rlLvMe(p,x,z,up,e,w=0,h=''){const now=Date.now(),L=RLLV.last,f=rlUI().b?1:0;RLLV.pos=[p,x,z,up||0,undefined,w,h];if(e)RLLV.emo=[e,p,x,z];   // after a dropped line, whoever danced or sat still does
  if(!RLLV.me)return;
  if(L&&!e&&L.p===p&&L.f===f&&L.h===h){if(Math.abs(L.x-x)<.05&&Math.abs(L.z-z)<.05&&Math.abs(L.up-(up||0))<.05&&Math.abs(Math.atan2(Math.sin(L.w-w),Math.cos(L.w-w)))<.05)return;   // up: also the last few centimetres of a fall, or a classmate sees them standing in the air
    const gap=now-RLLV.sent;if(gap<RLLV_FAST)return;if(gap<RLLV_SLOW&&!RLRB.on){let near=false;for(const o of RLLV.all.values()){const a=o.at;if(a&&a[1]===p&&Math.hypot(a[2]-x,a[3]-z)<RLLV_NEAR){near=true;break}}if(!near)return}}
  const r=v=>Math.round(v*100)/100,m=[p,r(x),r(z),now,r(up||0),f,e||0,r(Math.atan2(Math.sin(w),Math.cos(w)))];if(h)m.push(h.slice(0,80));if(rlLvSay(m)){RLLV.sent=now;RLLV.last={p,x,z,up:up||0,f,w,h}}}
/* ---------- roaming monsters ----------
   The same ones for everybody in the room: where each starts and walks comes from its key, the day and how often it has come back (n),
   so no page has to be told. The server only passes on who is fighting one and which are beaten. Without a connection, or with a
   server that doesn't know them, the student's own page keeps the same rules for itself.
   key -> {n, by: who fights it, x, z: where, end: until when by this page's clock, base: only for those on a trail} */
RLLV.mon=new Map();const RLLV_REST=2*60e3,RLLV_FIGHT=15*60e3;
function rlLvMonGot(L){if(Array.isArray(L))for(const[k,n,by,x,z,left,base]of L)RLLV.mon.set(k,{n,by,x,z,base:base==null?undefined:base,end:left?Date.now()+left:0})}
// one that walks through the whole land (key 'gr0'): beaten, the next one is there as soon as it has shrunk away. base: where on its trail the clock counts from (__rlTrail in realm3d.html)
const rlLvRest=k=>k[1]==='r'?3e3:RLLV_REST,rlLvBase=(k,won)=>{if(k[1]==='r')try{return Math.round(RL3.f.contentWindow.__rlTrail(k,won)*100)/100}catch(e){}};
function rlLvMon(k){const o=RLLV.mon.get(k);if(!o)return{n:0,by:'',rest:false};const on=o.end>Date.now();return{n:o.n,by:on?o.by:'',mine:on&&!!o.by&&o.by===RLLV.fights,x:o.x,z:o.z,base:o.base,rest:on&&!o.by,back:o.end-Date.now()}}
function rlLvMonOn(k,x,z){const o=rlLvMon(k);if(o.by||o.rest)return;RLLV.fight=k;RLLV.fights=RLLV.me||'me';RLLV.mon.set(k,{n:o.n,by:RLLV.fights,x,z,base:o.base,end:Date.now()+RLLV_FIGHT});rlLvSay({k:'mon',m:k,s:'on',x:Math.round(x*100)/100,z:Math.round(z*100)/100})}
function rlLvMonEnd(won){const k=RLLV.fight,o=k&&rlLvMon(k);if(!k)return;RLLV.fight='';const b=rlLvBase(k,won),base=b>=0?b:o.base;if(!o.by||o.mine)RLLV.mon.set(k,{n:o.n+(won?1:0),by:'',x:0,z:0,base,end:won?Date.now()+rlLvRest(k):0});rlLvSay({k:'mon',m:k,s:won?'won':'lost',...(b>=0?{b}:{})})}
// what the 3D pages get
// clock: the server's time in ms, so what goes by the time (villagers) is the same on every screen, also where a computer's clock is wrong
const rlLvDoor={mon:rlLvMon,clock:()=>Date.now()+(RLLV.skew||0),day:()=>{const s=S(ui.sId);return(s?rlHmIsle(s.classId):'')+rlDay()},all:()=>[...RLLV.all.values()],id:()=>RLLV.me,me:rlLvMe,card:(id,shut)=>rlMateShow(id,shut),hear(f){RLLV.ears.add(f);return()=>RLLV.ears.delete(f)}};
const _rlBridgeV=rl3dBridge;rl3dBridge=function(){RLLV.ears.clear();_rlBridgeV();rlLvRide(null);window.__rlWorld.live=rlLvDoor;window.__rlWorld.ride=rlLvRide};
const _rlHmMountV=rlHmMount;rlHmMount=function(){if(!RLHM.wrap)RLLV.ears.clear();_rlHmMountV();if(window.__rlHome&&!window.__rlHome.ride){rlLvRide(null);window.__rlHome.live=rlLvDoor;window.__rlHome.ride=rlLvRide}};
const _rl3dSyncV=rl3dSync;rl3dSync=function(){_rl3dSyncV();rlLvSync();if(RLLV.fight&&!rlUI().b)rlLvMonEnd(false);if(RLLV.me&&RLLV.pos)rlLvMe(...RLLV.pos)};   // also tells the class that a battle began or ended
