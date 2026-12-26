"use strict";
/* ================================================================
   WHICH ROAMING BOSS IS OUT, for the pages outside the 3D world.
   At most one is on the map at a time, and when is a matter of the clock and of what the teacher summoned last (visitAt in
   realm-roamrules.js). The rest is with the live server (rumble-server/src/crew.js): its health, who is fighting it, and the summons.
     rbSync()   after every render: listens while the Play page's card (realm-roamcard.js) or the teacher's panel is on the screen
     rbNow()    {on: 'none' | 'coming' | 'roam' | 'fight' | 'beaten' | 'gone', r: its land, hp, top, who, until, back, next}, or null while that isn't known yet
     rbTeach()  the teacher's panel in the Boss fight row: pick a boss and summon it for a class
   The teacher's page sends its own sign-in and the class. The server looks the class's owner up in the database, so nobody else can summon.
   This file loads with the site, the Realm's own code doesn't have to be there.
   ================================================================ */
const RB7={g:['Boulderback','Greenhollow Fields'],e:['Cinderwing','Emberpeak Crags'],t:['Reefback','Tidecrest Coast'],l:['Solstice','Lumen Spires'],d:['Blotmaw','Hollowmere'],s:['Stillwinter','Frostfall Heights'],a:['The Overdue Dragon','The Grand Archive']};
const rbPic=r=>`art/3d/m-roam-${r}.webp`;   // drawn from their own models
const RBC={ws:null,key:'',of:{},call:null,wait:'',skew:0,ask:false,no:false,tries:0,timer:0,ping:0,beat:0,R:null,sent:null};
// to the nearest minute: the server's clock is a little off this one's, and 7:00 would show as 6:59
const rbHour=t=>new Date(Math.round(t/6e4)*6e4).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),rbTime=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=90?Math.round(s/60)+' min':s+' s'};

/* ---------- listening to the live server ---------- */
function rbStop(){clearTimeout(RBC.timer);clearInterval(RBC.ping);clearInterval(RBC.beat);if(RBC.sent)clearTimeout(RBC.sent.t);const w=RBC.ws;Object.assign(RBC,{ws:null,key:'',of:{},call:null,wait:'',ask:false,no:false,tries:0,beat:0,sent:null});if(w)try{w.close(1000)}catch(e){}}
function rbCanLive(){return store.kind==='live'&&typeof LIVE!=='undefined'&&!!LIVE.auth&&!!LIVE.auth.currentUser}
function rbSync(){const s=ui.mode==='student'&&ui.sTab==='play'&&RLUP.on&&document.getElementById('rb-card')?S(ui.sId):null,c=ui.mode==='teacher'&&isTeach()&&document.getElementById('rb-call')?rbTeachClass():null;
  if(!s&&!c){if(RBC.key)rbStop();return}
  const cid=s?s.classId:c.id,room=rlHmIsle(cid),key=(s?s.id:'teacher')+'|'+room;
  if(RBC.key!==key){rbStop();RBC.key=key;RBC.beat=setInterval(rbDrawAll,1000);if(s)rlLoad(s.id).then(rbDrawAll,()=>{});
    if(!RBC.R)import('./realm-roamrules.js?v=202612260612').then(m=>{RBC.R=m;rbDrawAll()},()=>{});
    if(rlCfg().live!==false&&rbCanLive()){RBC.ask=true;rbListen(room,s?{watch:1,...(LIVE.role==='teacher'?{as:s.id}:{})}:{cls:cid},key)}else RBC.no=true}
  rbDrawAll()}
function rbDrawAll(){if(document.getElementById('rb-call'))rbTeachDraw();else if(typeof rbDraw==='function')rbDraw()}
async function rbListen(room,hi,key){let w;const again=ms=>{RBC.ask=false;RBC.no=true;RBC.of={};clearTimeout(RBC.timer);RBC.timer=setTimeout(()=>{if(RBC.key===key)rbListen(room,hi,key)},Math.min(120000,ms*2**Math.min(6,RBC.tries++))*(.7+Math.random()*.6));rbDrawAll()};
  try{const tok=await LIVE.auth.currentUser.getIdToken();if(RBC.key!==key)return;w=RBC.ws=new WebSocket(RUMBLE_WS+'/r/'+encodeURIComponent(room));
    w.onopen=()=>{w.send(JSON.stringify({k:'hi',tok,...hi}));clearInterval(RBC.ping);RBC.ping=setInterval(()=>{try{if(w.readyState===1)w.send('ping')}catch(e){}},25000)}}
  catch(e){if(RBC.key===key)again(3000);return}
  w.onmessage=e=>{if(RBC.ws!==w||e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch(_){return}const now=Date.now();
    if(m.k==='rbv'){RBC.tries=0;RBC.ask=RBC.no=false;RBC.skew=m.now-now;RBC.call=m.call;RBC.wait=m.wait;rbCalled()}
    else if(/^rb(:|$)/.test(m.k||'')){const r=m.k.slice(3)||'g',o=RBC.of[r];
      if(m.e==='s'){RBC.ask=RBC.no=false;RBC.of[r]={at:m.go&&m.go.b,on:m.on,hp:m.hp,top:m.top,back:m.back?now+m.back:0,end:m.left?now+m.left:0,who:m.who.filter(w=>w.in).map(w=>w.n)}}
      else if(m.e==='hit'&&o&&m.hp!=null){o.hp=m.hp;o.top=m.top}}
    rbDrawAll()};
  w.onclose=e=>{if(RBC.ws!==w)return;clearInterval(RBC.ping);RBC.ws=null;again(e.code===4003?15000:3000)}}

/* ---------- how it is now ---------- */
function rbNow(){const R=RBC.R;if(!R||RBC.ask)return null;const now=Date.now(),t=now+RBC.skew,full=r=>R.ROAMERS[r].rb&&R.ROAMERS[r].rb.hp||R.RB.hp,v=R.visitAt(t,RBC.call);
  // without a connection the student's page keeps the fight itself (realm-roamdoor.js)
  const of=r=>{if(!RBC.no)return RBC.of[r];if(typeof rlRbOf!=='function')return null;const f=rlRbOf(r).own,p=RLS.cache[ui.sId],b=p&&rlRbSaved(p,r).back;return f?{at:f.go&&f.go.b,on:f.on,hp:Math.round(f.hp),top:f.top,back:f.back,end:f.end,who:f.in().map(([,w])=>w.n)}:b>now?{on:'beaten',hp:0,back:b,who:[]}:null};
  for(const r in RB7){const s=of(r);if(s&&s.on==='fight')return{...s,r,until:v?v.until-RBC.skew:0}}
  if(!v){const c=RBC.call;return c&&c.from>t?{on:'coming',r:c.r,until:0,next:c.from-RBC.skew}:{on:'none',next:R.nextVisit(t,RBC.call)-RBC.skew}}
  const s=of(v.r),o={r:v.r,until:v.until-RBC.skew,next:R.nextVisit(t,RBC.call)-RBC.skew,top:full(v.r),who:[]};
  if(s&&s.back>now&&(s.on==='gone'||s.on==='beaten'))return{...o,on:s.on,hp:0,back:s.back};
  return{...o,on:'roam',hp:o.top}}

/* ---------- the teacher's panel ---------- */
// classes the teacher linked play in one world, so they share one boss and one button
function rbRooms(){const L=new Map();for(const c of state.classes){const k=rlHmIsle(c.id);if(L.has(k))L.get(k).push(c);else L.set(k,[c])}return[...L.values()]}
const rbTeachClass=()=>C(ui.rbCls)||C(ui.classId)||state.classes[0];
function rbTeach(){const c=rbTeachClass();if(!c)return'';const pick=ui.rbPick,rooms=rbRooms();
  return`<div class="panel stack" id="rb-call"><h3>Summon a roaming boss</h3>
   ${rooms.length>1?`<div class="row">${rooms.map(l=>`<button class="pill" data-a="rbCls" data-v="${esc(l[0].id)}" aria-pressed="${l.includes(c)}">${l.map(x=>esc(x.name)).join(' + ')}</button>`).join('')}</div>`:`<p class="muted">For ${rooms[0].map(x=>esc(x.name)).join(' + ')}${rooms[0].length>1?', in one shared world':''}</p>`}
   <div class="rbc-now"><img data-r="pic" alt="" hidden><div><b data-r="who">Checking which boss is out…</b><p class="muted" data-r="say">&nbsp;</p><div class="hp" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100" hidden><i style="width:0"></i></div></div></div>
   <div class="rbc-pick" role="group" aria-label="Choose a boss">${Object.entries(RB7).map(([r,[n,l]])=>`<button data-a="rbPick" data-v="${r}" aria-pressed="${pick===r}"><img src="${rbPic(r)}" alt="" draggable="false" loading="lazy"><b>${n}</b><small>${l}</small></button>`).join('')}</div>
   <div class="row"><button class="btn pri" data-a="rbCall" disabled>${pick?'Summon '+RB7[pick][0]:'Choose a boss'}</button><span class="muted" data-r="note"></span></div>
   <p class="muted">A boss stays for 30 minutes, and never leaves in the middle of a fight. If you don't summon one, the game sends one by itself every 3 hours.${rlCfg().maint||!rlCfg().on?' The Realm is closed right now, so only you and your test accounts can meet it.':''}</p></div>`}
// only words, the bar and the button change, so a click is never lost
function rbTeachDraw(){const c=document.getElementById('rb-call');if(!c)return;const q=k=>c.querySelector(`[data-r="${k}"]`),set=(k,t)=>{const e=q(k);if(e.textContent!==t)e.textContent=t},s=rbNow(),live=!RBC.no&&!RBC.ask&&!!RBC.ws,pick=ui.rbPick;
  const img=q('pic'),bar=c.querySelector('.hp'),btn=c.querySelector('[data-a="rbCall"]'),out=s&&s.r&&s.on!=='none';btn.disabled=!live||!pick||!!RBC.sent;
  img.hidden=!out||!live;if(out&&!img.src.endsWith(rbPic(s.r)))img.src=rbPic(s.r);bar.hidden=!live||!s||s.on!=='fight';
  if(!live||!s){set('who',RBC.no?'The live server can’t be reached':'Checking which boss is out…');set('say',RBC.no?rbCanLive()?'Trying again in a moment.':'Summoning works on the live site, while you are signed in.':'\u00a0');set('note','');return}
  const n=out?RB7[s.r][0]:'',l=out?RB7[s.r][1]:'',who=(s.who||[]).map(x=>x.split(' ')[0]);
  set('who',s.on==='none'?'No boss is out':s.on==='coming'?`${n} is on its way to ${l}`:s.on==='beaten'?`${n} was beaten`:s.on==='fight'?`${n} is in a fight in ${l}`:`${n} is out in ${l}`);
  set('say',s.on==='none'||s.on==='beaten'?`The next one comes by itself at ${rbHour(s.next)}.`:s.on==='coming'?`There in ${rbTime(s.next-Date.now())}.`:s.on==='fight'?`${who.length?'Fighting: '+who.join(', ')+'. ':''}${RBC.wait?RB7[RBC.wait][0]+' comes when this fight is over.':''}`||'\u00a0':`It leaves at ${rbHour(s.until)}.`);
  if(s.on==='fight'){const k=Math.round(s.hp/s.top*100);bar.firstElementChild.style.width=k+'%';bar.setAttribute('aria-valuenow',k)}
  set('note',!pick?'':s.on==='fight'?'It will come when the fight is over.':(s.on==='roam'||s.on==='gone')&&s.r!==pick?`${n} leaves when you do.`:s.on==='roam'&&s.r===pick?'It is out already. This gives it 30 more minutes.':'')}
// the server's answer to a summons: it is on its way, or waits for the end of a fight
function rbCalled(){const s=RBC.sent;if(!s)return;clearTimeout(s.t);RBC.sent=null;const[n,l]=RB7[s.r];toast(RBC.wait===s.r?`${n} comes when the fight is over`:`${n} is on its way to ${l}`)}
const RB_ACTIONS={
  rbCls(d){ui.rbCls=d.v;render()},
  rbPick(d){ui.rbPick=d.v;render()},
  rbCall(){const r=ui.rbPick,w=RBC.ws;if(!RB7[r]||RBC.sent||!w||w.readyState!==1)return;RBC.sent={r,t:setTimeout(()=>{RBC.sent=null;toast('The live server didn’t answer. Try again in a moment.');rbDrawAll()},5000)};w.send(JSON.stringify({k:'rbv',r}));rbDrawAll()}};

{const st=document.createElement('style');st.textContent=`
.rbc-now{display:flex;gap:14px;align-items:center;min-height:84px}.rbc-now>div{flex:1;min-width:0}.rbc-now img{width:76px;height:84px;object-fit:contain}.rbc-now b{font-size:18px}.rbc-now p{margin:2px 0 0}.rbc-now .hp{margin-top:8px;max-width:420px}.rbc-now [hidden]{display:none}
.rbc-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}
.rbc-pick button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px;border-radius:var(--r);border:2px solid var(--line);background:var(--surface);color:inherit;font:inherit;text-align:center;cursor:pointer}
.rbc-pick button:hover{border-color:var(--muted,#8b8499)}.rbc-pick button[aria-pressed="true"]{border-color:#4aa8ff;background:rgba(74,168,255,.14)}
.rbc-pick img{width:100%;max-width:110px;aspect-ratio:10/11;object-fit:contain}.rbc-pick small{opacity:.75}`;document.head.append(st)}
