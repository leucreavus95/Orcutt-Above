/* Video break: students spend coins to watch one YouTube video inside the site.
   Search runs against the YouTube Data API with strict safe search; only
   embeddable videos within the length limit are shown. Every search and every
   video watched is kept on the student's record for the teacher to see. */
const VD_DEFAULT={on:false,cost:10,daily:2,searches:8,maxMin:15,mode:'search',key:'',block:'',list:[]};
const vdCfg=()=>({...VD_DEFAULT,...((typeof state!=='undefined'&&state&&state.settings&&state.settings.video)||{})});
const VD_API='https://www.googleapis.com/youtube/v3/';
const VD_ICON={
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3l4.5-3.6v12.2L7 14.5H4z"/><path d="M16.2 8.8a4.5 4.5 0 0 1 0 6.4"/><path d="M18.9 6.1a8.3 8.3 0 0 1 0 11.8"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3l4.5-3.6v12.2L7 14.5H4z"/><path d="M16.5 9.8l4.5 4.4"/><path d="M21 9.8l-4.5 4.4"/></svg>'};
const VD={res:[],q:'',busy:false,err:'',play:null,cache:{},player:null,api:null,tick:null,cap:null,charged:null,vol:100,muted:false};

function vdToday(){return typeof today==='function'?today():new Date().toISOString().slice(0,10)}
// starts a new day's count. Only called where a video or a search is counted and saved, never while drawing (see arcLeft in index.html)
function vdDay(s){if(s.vDay!==vdToday()){s.vDay=vdToday();s.vPlays=0;s.vSearch=0}return s}
function vdLeft(s){const c=vdCfg();return c.daily>0?Math.max(0,c.daily-(s.vDay===vdToday()?s.vPlays||0:0)):Infinity}
function vdSearchLeft(s){const c=vdCfg();return c.searches>0?Math.max(0,c.searches-(s.vDay===vdToday()?s.vSearch||0:0)):Infinity}
function vdBlocked(text){
  const words=vdCfg().block.split(/[,\n]/).map(w=>w.trim().toLowerCase()).filter(Boolean);
  const t=String(text||'').toLowerCase();
  return words.some(w=>t.includes(w));
}
function vdDur(iso){
  const m=/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso||'');
  if(!m)return 0;
  return (+m[1]||0)*86400+(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0);
}
function vdClock(sec){const m=Math.floor(sec/60),s=sec%60;return m+':'+String(s).padStart(2,'0')}
function vdId(url){
  const s=String(url||'').trim();
  let m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(s);
  if(m)return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s)?s:'';
}

/* ---------- YouTube API ---------- */
async function vdFetch(path,params){
  const c=vdCfg();
  if(!c.key)throw new Error('no-key');
  const u=new URL(VD_API+path);
  Object.entries({...params,key:c.key}).forEach(([k,v])=>u.searchParams.set(k,v));
  const r=await fetch(u.toString());
  const j=await r.json().catch(()=>({}));
  if(!r.ok){
    const reason=((j.error&&j.error.errors&&j.error.errors[0]&&j.error.errors[0].reason)||'').toLowerCase();
    const e=new Error(reason||'http-'+r.status);e.reason=reason;throw e;
  }
  return j;
}
async function vdSearch(q){
  const c=vdCfg(),key='q:'+q.toLowerCase();
  if(VD.cache[key])return VD.cache[key];
  const sr=await vdFetch('search',{part:'snippet',type:'video',q,maxResults:16,safeSearch:'strict',videoEmbeddable:'true',videoSyndicated:'true'});
  const ids=(sr.items||[]).map(i=>i.id&&i.id.videoId).filter(Boolean);
  if(!ids.length)return[];
  const vr=await vdFetch('videos',{part:'snippet,contentDetails,status',id:ids.join(',')});
  const max=c.maxMin>0?c.maxMin*60:Infinity;
  const out=(vr.items||[]).map(v=>({
    id:v.id,title:v.snippet.title,ch:v.snippet.channelTitle,
    thumb:(v.snippet.thumbnails&&(v.snippet.thumbnails.medium||v.snippet.thumbnails.default)||{}).url||'',
    sec:vdDur(v.contentDetails&&v.contentDetails.duration)
  })).filter(v=>v.sec>0&&v.sec<=max&&!vdBlocked(v.title+' '+v.ch));
  VD.cache[key]=out;return out;
}
async function vdLookup(ids){
  const vr=await vdFetch('videos',{part:'snippet,contentDetails',id:ids.join(',')});
  return (vr.items||[]).map(v=>({
    id:v.id,title:v.snippet.title,ch:v.snippet.channelTitle,
    thumb:(v.snippet.thumbnails&&(v.snippet.thumbnails.medium||v.snippet.thumbnails.default)||{}).url||'',
    sec:vdDur(v.contentDetails&&v.contentDetails.duration)
  }));
}
function vdErrText(e){
  const r=(e&&(e.reason||e.message))||'';
  if(r==='no-key')return'Videos are not set up yet. Your teacher still has to add a YouTube key.';
  if(/quota/.test(r))return'Video searches have run out for today. Try again tomorrow.';
  if(/keyinvalid|badrequest|forbidden|403/.test(r))return'The video search key is not working. Let your teacher know.';
  return'Could not reach YouTube. The school network may be blocking it.';
}

/* ---------- student view ---------- */
// What a student can pick from: their search results, or the teacher's own list.
// A video added while YouTube could not be reached has no picture or length saved.
function vdItems(){
  const c=vdCfg();
  if(c.mode==='search')return VD.res;
  return(c.list||[]).map(v=>({...v,title:v.title&&v.title!==v.id?v.title:'Video from your teacher',thumb:v.thumb||`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}));
}
function sVideos(s){
  const c=vdCfg();
  const left=vdLeft(s),sleft=vdSearchLeft(s);
  const head=`<div class="vd-head"><div><h2 class="vd-h">Video break</h2>
    <p class="muted">${c.cost} coins each, plays once.${c.daily>0?` ${left} of ${c.daily} left today.`:''}${c.mode==='search'&&c.maxMin>0?` Up to ${c.maxMin} minutes.`:''}</p></div>
    <button class="btn" data-a="vidsClose">Back to games</button></div>`;
  let tools='';
  if(c.mode==='search'){
    const box=document.getElementById('vd-q');   // words that are typed but not searched yet stay in the box
    tools=`<form class="vd-search" data-c="vdGo"><input type="search" id="vd-q" placeholder="Search YouTube" value="${esc(box?box.value:VD.q)}" aria-label="Search YouTube" ${sleft<=0?'disabled':''}>
      <button class="btn pri" type="submit" ${sleft<=0||VD.busy?'disabled':''}>${VD.busy?'Searching…':'Search'}</button></form>
      <p class="muted">${sleft===Infinity?'':sleft>0?`${sleft} searches left today.`:'No searches left today.'}</p>`;
  }
  const err=VD.err?`<p class="bad">${esc(VD.err)}</p>`:'';
  const items=vdItems();
  const grid=items.length?`<div class="vd-grid">${items.map(v=>vdCard(s,v)).join('')}</div>`
    :c.mode==='search'?`<p class="muted vd-empty">${VD.q&&!VD.busy?'Nothing came back for that. Try other words.':'Search for something to watch.'}</p>`
    :`<p class="muted vd-empty">Your teacher has not added any videos yet.</p>`;
  return`<div class="vd">${head}${tools}${err}${grid}</div>`;
}
function vdCard(s,v){
  const c=vdCfg(),can=s.coins>=c.cost&&vdLeft(s)>0;
  return`<div class="vd-card">
    <button class="vd-thumb" data-a="vdPlay" data-v="${esc(v.id)}" ${can?'':'disabled'} aria-label="Watch ${esc(v.title)}">
      ${v.thumb?`<img src="${esc(v.thumb)}" alt="" loading="lazy">`:'<span class="vd-noimg"></span>'}
      ${v.sec?`<span class="vd-time">${vdClock(v.sec)}</span>`:''}</button>
    <div class="vd-meta"><b title="${esc(v.title)}">${esc(v.title)}</b><span class="muted">${esc(v.ch)}</span></div>
    <button class="btn sm pri" data-a="vdPlay" data-v="${esc(v.id)}" ${can?'':'disabled'}>Watch · ${c.cost} coins</button>
  </div>`;
}
/* The player lives in #vdhost, outside the part of the page that re-renders,
   so a background save cannot reload the video mid-play. No control bar, no
   keyboard, and a shield over the frame: it plays once, straight through, and
   the section closes itself at the end. */
function vdApiReady(){
  if(window.YT&&window.YT.Player)return Promise.resolve();
  if(!VD.api){
    VD.api=new Promise((ok,no)=>{
      const t=setTimeout(()=>no(new Error('api-slow')),9000);
      const prev=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=()=>{if(typeof prev==='function')prev();clearTimeout(t);ok()};
      const sc=document.createElement('script');
      sc.src='https://www.youtube.com/iframe_api';
      sc.onerror=()=>{clearTimeout(t);no(new Error('api-blocked'))};
      document.head.appendChild(sc);
    });
  }
  return VD.api;
}
function vdTeardown(){
  if(VD.tick){clearInterval(VD.tick);VD.tick=null}
  if(VD.cap){clearTimeout(VD.cap);VD.cap=null}
  if(VD.player&&VD.player.destroy){try{VD.player.destroy()}catch(e){}}
  VD.player=null;VD.play=null;
  const h=document.getElementById('vdhost');if(h)h.innerHTML='';
}
function vdRefund(v,why){
  const s=S(ui.sId);
  if(s&&VD.charged){
    s.coins+=vdCfg().cost;
    s.vPlays=Math.max(0,(s.vPlays||0)-1);
    s.vLog=(s.vLog||[]).filter(x=>x.d!==VD.charged);
    save();
  }
  VD.charged=null;vdTeardown();render();toast(why);
}
// The video is over: close the player and drop the student back on their card.
function vdFinish(){
  vdTeardown();VD.charged=null;
  if(ui.mode==='student'){ui.sTab='card';ui.vids=false}
  render();toast('Video over');
}
function vdLeftText(sec){return sec>0?vdClock(Math.max(0,Math.ceil(sec)))+' left':'almost done'}
function vdOpen(v){
  const host=document.getElementById('vdhost');if(!host)return;
  VD.play=v;
  host.innerHTML=`<div class="vdx" role="dialog" aria-modal="true" aria-label="${esc(v.title)}">
    <div class="vdx-box"><div class="vdx-bar"><b>${esc(v.title)}</b>
      <span class="vdx-vol"><button class="vdx-mute" id="vd-mute" type="button" aria-label="Mute">${VD.muted?VD_ICON.off:VD_ICON.on}</button>
        <input type="range" id="vd-vol" min="0" max="100" step="5" value="${VD.muted?0:VD.vol}" aria-label="Volume"></span>
      <span class="vdx-left" id="vd-left">${v.sec?vdLeftText(v.sec):'plays once'}</span>
      <button class="btn sm" data-a="vdQuit">Stop watching</button></div>
     <div class="vdx-stage"><div id="vd-player"></div><div class="vdx-shield" aria-hidden="true"></div>
      <div class="vdx-start" id="vd-start"><button class="btn pri" data-a="vdStart">Play video</button></div>
      <div class="vdx-wait" id="vd-wait" hidden>Loading\u2026</div></div>
     <p class="vdx-note">It plays once, all the way through. There is no rewind, and it closes on its own at the end.</p></div></div>`;
  vdVolWire();
  vdApiReady().then(()=>{
    if(!VD.play||VD.play.id!==v.id)return;
    VD.player=new YT.Player('vd-player',{
      videoId:v.id,host:'https://www.youtube-nocookie.com',
      playerVars:{controls:0,disablekb:1,rel:0,fs:0,modestbranding:1,iv_load_policy:3,playsinline:1},
      events:{
        onReady:()=>{const w=document.getElementById('vd-wait');if(w)w.hidden=true;vdVolume()},
        onStateChange:e=>{
          if(e.data===YT.PlayerState.PLAYING){vdVolume();vdWatchTime()}
          else if(e.data===YT.PlayerState.ENDED)vdFinish();
        },
        onError:()=>vdRefund(v,'That video would not play. Your coins are back.')
      }
    });
  }).catch(()=>vdRefund(v,'YouTube would not load here. Your coins are back.'));
}
// YouTube remembers a muted player between visits, and the control bar is
// hidden, so the sound is set from here and the bar carries its own volume.
function vdVolume(){
  const p=VD.player;if(!p||!p.setVolume)return;
  try{
    if(VD.muted||VD.vol<=0)p.mute();else{p.unMute();p.setVolume(VD.vol)}
  }catch(e){}
  const btn=document.getElementById('vd-mute');
  if(btn)btn.innerHTML=(VD.muted||VD.vol<=0)?VD_ICON.off:VD_ICON.on;
}
function vdVolWire(){
  const sl=document.getElementById('vd-vol'),btn=document.getElementById('vd-mute');
  if(sl)sl.addEventListener('input',()=>{VD.vol=+sl.value;VD.muted=VD.vol<=0;vdVolume()});
  if(btn)btn.addEventListener('click',()=>{
    VD.muted=!VD.muted;
    if(!VD.muted&&VD.vol<=0)VD.vol=70;
    if(sl)sl.value=VD.muted?0:VD.vol;
    vdVolume();
  });
}
function vdWatchTime(){
  if(VD.tick)return;
  const v=VD.play;if(!v)return;
  const start=document.getElementById('vd-start');if(start)start.remove();
  const wait=document.getElementById('vd-wait');if(wait)wait.hidden=true;
  VD.tick=setInterval(()=>{
    const label=document.getElementById('vd-left');
    let left=v.sec||Infinity;
    try{const d=VD.player.getDuration()||v.sec||Infinity,t=VD.player.getCurrentTime()||0;left=d-t}catch(e){}
    if(left===Infinity)return;   // length not known yet
    if(!VD.cap)VD.cap=setTimeout(vdFinish,(left+45)*1000);
    if(label)label.textContent=vdLeftText(left);
    if(left<=0.6)vdFinish();
  },500);
  if(v.sec)VD.cap=setTimeout(vdFinish,(v.sec+45)*1000);
}

/* ---------- teacher view ---------- */
function tVideos(){
  const c=vdCfg();
  const set=(k,label,t,extra)=>t==='bool'
    ?`<label class="chk"><input type="checkbox" id="vds-${k}" data-c="vdSet" data-k="${k}" data-t="bool"${c[k]?' checked':''}>${label}</label>`
    :`<label class="f">${label}<input type="number" id="vds-${k}" data-c="vdSet" data-k="${k}" data-t="int" value="${c[k]}" min="0"${extra||''}></label>`;
  const watched=state.students.map(s=>{
    const v=(s.vLog||[]).slice(0,6),q=(s.qLog||[]).slice(0,6);
    if(!v.length&&!q.length)return'';
    return`<tr><td><b>${esc(s.name)}</b><br><span class="muted">${s.vDay===vdToday()?`${s.vPlays||0} today`:'none today'}</span></td>
      <td>${v.length?v.map(x=>`<div><a href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noreferrer noopener">${esc(x.t)}</a> <span class="muted">${esc(x.c||'')}</span></div>`).join(''):'<span class="muted">—</span>'}</td>
      <td>${q.length?q.map(x=>`<div class="muted">${esc(x)}</div>`).join(''):'<span class="muted">—</span>'}</td></tr>`;
  }).filter(Boolean).join('');
  const list=(c.list||[]).map((v,i)=>`<tr><td>${esc(v.title||v.id)}</td><td class="muted">${esc(v.ch||'')}</td><td><button class="btn sm danger" data-a="vdDel" data-v="${i}">Remove</button></td></tr>`).join('');
  const search=c.mode!=='list';   // the rest only matters when students search
  const mine=`<div class="panel stack"><h3>My video list</h3>
    <p class="muted">${search?'Used when you pick "only the videos I add".':'Students see these on the Play page.'} Paste a YouTube link.</p>
    <div class="row"><input type="text" id="vd-add" placeholder="https://www.youtube.com/watch?v=…" style="flex:1"><button class="btn pri" data-a="vdAdd">Add</button></div>
    ${list?`<table><thead><tr><th>Video</th><th>Channel</th><th></th></tr></thead><tbody>${list}</tbody></table>`:'<p class="muted">No videos yet.</p>'}
   </div>`;
  return`<div class="stack">
   <div class="bgrid">
    <div class="panel stack"><h3>Access</h3>
     <label class="f">What students can watch<select data-c="vdSet" data-k="mode" data-t="str" id="vds-mode">
       <option value="search"${c.mode==='search'?' selected':''}>Anything they search for (safe search on)</option>
       <option value="list"${c.mode==='list'?' selected':''}>Only the videos I add below</option></select></label>
     ${set('cost','Coins per video')}
     ${set('daily','Videos per student per day (0 = no limit)')}
     ${search?set('searches','Searches per student per day (0 = no limit)')+set('maxMin','Longest video in minutes (0 = no limit)'):''}
    </div>
    <div class="panel stack"><h3>YouTube key</h3>
     <p class="muted">From Google Cloud: enable YouTube Data API v3, make an API key, and restrict it to this site's address. ${search?'Searching does not work without it.':'With it, the videos you add get their name and length by themselves.'}</p>
     <label class="f">API key<input type="text" id="vds-key" data-c="vdSet" data-k="key" data-t="str" value="${esc(c.key)}" placeholder="AIza…" autocomplete="off" spellcheck="false"></label>
     ${search?`<label class="f">Blocked words (comma separated)<textarea id="vds-block" data-c="vdSet" data-k="block" data-t="str" rows="3" placeholder="word, phrase">${esc(c.block)}</textarea></label>
     <p class="muted">A search or result containing one of these is refused.</p>`:''}
    </div>
   </div>
   ${mine}
   <div class="panel scroll"><h3>What students watched</h3>
    ${watched?`<table><thead><tr><th>Student</th><th>Videos watched</th><th>Searched for</th></tr></thead><tbody>${watched}</tbody></table>`:'<p class="muted">Nothing watched yet.</p>'}
   </div>
  </div>`;
}

/* ---------- actions ---------- */
const VIDEO_ACTIONS={
  async vdGo(d,el,ev){
    if(ev&&ev.preventDefault)ev.preventDefault();
    const s=S(ui.sId);if(!s)return;
    const q=(val('vd-q')||'').trim();
    if(!q)return;
    if(vdSearchLeft(s)<=0){toast('No searches left today');return}
    if(vdBlocked(q)){VD.err='That search is not allowed at school.';VD.res=[];render();return}
    VD.q=q;VD.busy=true;VD.err='';render();
    try{
      const cached=!!VD.cache['q:'+q.toLowerCase()];
      const out=await vdSearch(q);
      VD.res=out;
      if(!cached){vdDay(s);s.vSearch=(s.vSearch||0)+1;s.qLog=[q,...(s.qLog||[])].slice(0,20);save()}
      if(!out.length)VD.err='';
    }catch(e){VD.err=vdErrText(e);VD.res=[]}
    VD.busy=false;render();
  },
  vdPlay(d){
    const s=S(ui.sId);if(!s||VD.play)return;
    const v=vdItems().find(x=>x.id===d.v);
    if(!v)return;
    const c=vdCfg();
    if(vdLeft(s)<=0){toast('No videos left today');return}
    if(s.coins<c.cost){toast('Not enough coins');return}
    const at=Date.now();
    s.coins-=c.cost;vdDay(s);s.vPlays=(s.vPlays||0)+1;
    s.vLog=[{id:v.id,t:v.title,c:v.ch,d:at},...(s.vLog||[])].slice(0,25);
    VD.charged=at;save();render();vdOpen(v);
  },
  vdStart(){if(VD.player&&VD.player.playVideo){const w=document.getElementById('vd-wait');if(w)w.hidden=false;VD.player.playVideo()}},
  vdQuit(){vdFinish()},
  async vdAdd(){
    const raw=val('vd-add')||'',id=vdId(raw);
    if(!id){toast('That does not look like a YouTube link');return}
    const c=vdCfg();
    if((c.list||[]).some(v=>v.id===id)){toast('Already on the list');return}
    let item={id,title:id,ch:''};
    try{const got=await vdLookup([id]);if(got[0])item=got[0]}catch(e){toast(c.key?vdErrText(e):'Added. With a YouTube key it would also show its name and length.')}
    state.settings.video={...vdCfg(),list:[...(c.list||[]),item]};
    const box=document.getElementById('vd-add');if(box&&box.value.trim()===raw)box.value='';
    save();render();
  },
  vdDel(d){
    const c=vdCfg(),list=(c.list||[]).slice();
    list.splice(+d.v,1);
    state.settings.video={...c,list};save();render();
  },
};
const VIDEO_CHANGE={
  vdSet(el){
    if(!state.settings.video)state.settings.video={};
    const k=el.dataset.k,t=el.dataset.t;
    const v=t==='bool'?el.checked:t==='int'?Math.max(0,parseInt(el.value,10)||0):el.value.trim();
    if(t==='int')el.value=v;
    state.settings.video[k]=v;save();
    if(t!=='int')render();
  },
};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.vd{display:flex;flex-direction:column;gap:14px}
.vd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.vd-h{margin:0}
.vd-head p{margin:2px 0 0}
.vd-coins{background:rgba(255,159,28,.14);border:1px solid rgba(255,159,28,.45);color:#ff9f1c;font-weight:800;border-radius:99px;padding:6px 14px;white-space:nowrap}
.vd-search{display:flex;gap:8px}
.vd-search input{flex:1}
.vd-open{margin:0}
.vd-empty{margin:18px 0}
.vd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.vd-card{display:flex;flex-direction:column;gap:7px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:8px}
.vd-thumb{position:relative;border:0;padding:0;background:#000;border-radius:9px;overflow:hidden;aspect-ratio:16/9;display:block;width:100%}
.vd-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.vd-thumb:disabled{opacity:.5}
.vd-noimg{display:block;width:100%;height:100%;background:linear-gradient(135deg,#2a2338,#1b1726)}
.vd-time{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.82);color:#fff;font-size:12px;font-weight:700;border-radius:5px;padding:1px 6px}
.vd-meta{display:flex;flex-direction:column;gap:2px;min-height:44px}
.vd-meta b{font-size:14px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vd-meta span{font-size:12px}
.vdx{position:fixed;inset:0;z-index:70;background:rgba(6,4,10,.94);display:grid;place-items:center;padding:18px}
.vdx-box{width:min(1040px,100%);display:flex;flex-direction:column;gap:10px}
.vdx-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.vdx-bar b{flex:1;min-width:0;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vdx-vol{display:flex;align-items:center;gap:7px}
.vdx-mute{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;border-radius:8px;width:32px;height:32px;display:grid;place-items:center;padding:0}
.vdx-mute svg{width:18px;height:18px}
.vdx-vol input[type=range]{width:110px}
.vdx-left{font-variant-numeric:tabular-nums;font-weight:800;color:#ff6b6b;background:rgba(255,107,107,.12);border:1px solid rgba(255,107,107,.4);border-radius:99px;padding:4px 12px;white-space:nowrap}
.vdx-stage{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden}
.vdx-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.vdx-shield{position:absolute;inset:0;z-index:2}
.vdx-start,.vdx-wait{position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:rgba(0,0,0,.72);color:#fff;font-weight:700}
.vdx-wait[hidden]{display:none}
.vdx-note{margin:0;text-align:center;color:var(--muted);font-size:13px}
`;document.head.appendChild(st)})();
