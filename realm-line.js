"use strict";
/* ================================================================
   A SLOW OR LOST CONNECTION while the Realm loads. Nothing that failed for want of a connection is final:

     rlLineOn(window)          models and pictures (models/, art/) that this page asks for with fetch are asked for again until they
                               are there. A file that doesn't exist fails at once, as ever. Pages in a frame call it before anything else
     rlLinePics(THREE)         the same for the pictures three.js loads by itself
     rlAgain(()=>import(..))   the same for code, or anything else that needs the line
     rlFrame(f,src,o)          a page in a frame that couldn't get its own code is opened again
     RLLINE.down               the last thing asked for didn't come through
     window.__line.coming()    is this page still being sent something it needs? Loading pictures stay a little longer for that
   ================================================================ */
const RLLINE={down:false,
  // what an error of the network looks like in Chrome, Firefox and Safari
  lost:e=>!!e&&/failed to fetch|networkerror|network error|dynamically imported|load failed|error loading|importing a module/i.test(e.message||''),
  // the wait before try n+1: from under a second to eight, or until the browser says that it is online again
  rest:(n,w=window)=>new Promise(ok=>{const on=()=>{w.clearTimeout(t);w.removeEventListener('online',on);w.setTimeout(ok,300)},t=w.setTimeout(on,Math.min(8000,600*1.6**n));w.addEventListener('online',on)})};
const RL_QUIET=20e3,RL_AFTER=8e3;   // so long nothing may come before the wait counts as over; and so long after the last file, because it has to be unpacked too
async function rlAgain(f,w=window){for(let n=0;;n++)try{const r=await f();RLLINE.down=false;return r}catch(e){if(!RLLINE.lost(e))throw e;RLLINE.down=true;await RLLINE.rest(n,w)}}
function rlLineOn(w){if(w.__line)return;const own=w.fetch.bind(w),L=w.__line={n:0,at:-1e9,coming:()=>w.performance.now()-L.at<(L.n?RL_QUIET:RL_AFTER)},now=()=>w.performance.now();
  w.fetch=(u,o)=>{const url=new URL(u&&u.url||u,w.document.baseURI),how=o&&o.method||u&&u.method||'GET';
    if(url.origin!==w.location.origin||how!=='GET'||!/\/(models|art)\//.test(url.pathname))return own(u,o);
    const mine=!(o&&o.priority==='low');if(mine&&!L.n++)L.at=now();   // what is only fetched for later isn't waited for
    let bad=0;return rlAgain(async()=>{const r=await own(u,o);if(r.status>=500&&bad++<4)throw new TypeError('Failed to fetch, '+r.status);if(!r.ok||!r.body)return r;
      const from=r.body.getReader(),parts=[];for(;;){const{done,value}=await from.read();if(done)break;parts.push(value);if(mine)L.at=now()}   // to its end: a line can also break halfway through a file
      return new w.Response(new w.Blob(parts),{status:r.status,statusText:r.statusText,headers:r.headers})},w).finally(()=>{if(mine)L.n--})}}
function rlLinePics(T,w=window){const P=T.ImageLoader.prototype;if(P.again)return;P.again=true;const load=P.load;
  P.load=function(url,ok,tell,fail){const src=(this.path||'')+url,no=e=>fail&&fail(e);let n=0;
    const go=()=>load.call(this,url,ok,tell,e=>/^(data|blob):/.test(src)||n++>3?no(e):w.fetch(src).then(r=>r.ok?go():no(e),no));return go()}}   // once fetch has it, it comes from the browser's cache
/* The page sets window.__up as its code begins to run, and to 2 when it is done. If it never begins, a file of its code is missing, and
   only opening it again helps. The loading picture stays while files keep coming; when it has to go, a note says what is going on.
   o: {id, open: of the loading picture, name: of the place, back: [words, what to do], a way out} */
function rlFrame(f,src,{id,name,open,back}){let n=0,busy=false,note=null,ran=0,again=0;const t0=performance.now(),state=()=>{try{return f.contentWindow.__up|0}catch(e){return 0}};
  open();
  f.addEventListener('load',async()=>{if(state()||busy)return;busy=true;RLLINE.down=true;let code=[];try{code=f.contentWindow.performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/\.js(\?|$)/.test(u))}catch(e){}
    for(;;){await RLLINE.rest(n++);if(!f.isConnected)return;try{const r=await fetch(src,{cache:'no-store'});if(!r.ok)continue;
      // it failed a second time: the browser may have kept half a file from the moment the line broke. All its code is fetched afresh
      if(again)await Promise.all(code.map(u=>fetch(u,{cache:'reload'}).then(q=>q.arrayBuffer())));break}catch(e){}}
    again++;busy=false;RLLINE.down=false;open();f.src=src});
  const tick=setInterval(()=>{const up=state();if(!f.isConnected||up===2){clearInterval(tick);if(note)note.remove();return}
    const c=RlComic.get(id);let coming=false;if(up&&!ran)ran=performance.now();try{coming=up&&(f.contentWindow.__line.coming()||!RLLINE.down&&performance.now()-ran<60e3)}catch(e){}   // the land is built after its files came, and a slow computer needs long for it
    if(c){if(coming&&performance.now()-t0<150e3)c.stay();if(note){note.remove();note=null}return}
    if(!note){note=document.createElement('div');note.className='rl-linenote';note.innerHTML='<p role="status"></p>'+(back?`<button class="btn">${back[0]}</button>`:'');if(back)note.querySelector('button').onclick=back[1];f.after(note)}
    const say=RLLINE.down?`No internet connection. ${name} opens by itself as soon as it is back.`:`The internet is slow right now. ${name} opens as soon as everything is here.`,p=note.firstChild;if(p.textContent!==say)p.textContent=say},500);
  f.src=src}
// a picture on the page itself (a skill, a material) that didn't come: the line decides when it is asked for again
addEventListener('error',e=>{const im=e.target;if(!im||im.tagName!=='IMG'||im.again>3||!/^(?!data:).*\b(art|models)\//.test(im.getAttribute('src')||''))return;im.again=(im.again||0)+1;const src=im.getAttribute('src');fetch(src).then(r=>{if(r.ok&&im.getAttribute('src')===src)im.src=src}).catch(()=>{})},true);
rlLineOn(window);
{const st=document.createElement('style');st.textContent='.rl-linenote{position:absolute;inset:0;z-index:1;display:grid;align-content:center;justify-items:center;gap:16px;padding:24px;text-align:center;background:#14101c;color:#fff;font-weight:700;font-size:18px}.rl-linenote p{margin:0;max-width:34ch;line-height:1.4}';document.head.append(st)}
