/* ============================================================
   FPS AND PING: a small line in the top left corner of every game.
   It finds whatever game is running by itself (AR.cv: a canvas on the
   stage or a game's own page in a frame; RL3 and RLHM: the Realm and its island), so a new
   arcade game needs nothing. In a frame it sits inside the game's page,
   so it also shows in full screen.
   Ping is the trip to the match server and back (live.js measures it),
   so only games against classmates have one, and the Realm, which is always connected (realm-live.js). Recess Rumble online shows
   its own line with both numbers.
   ============================================================ */
(()=>{
  let on=null;   // {host, win, el, n, t, raf}
  const stop=()=>{if(!on)return;try{on.win.cancelAnimationFrame(on.raf)}catch(e){}on.el.remove();on=null};
  // where the line goes, and the window whose pictures are counted
  function place(){
    if(typeof AR!=='undefined'&&AR.stop&&AR.cv&&AR.cv.isConnected){
      if(AR.cv.tagName!=='IFRAME')return{host:AR.cv.parentElement,win:window};
      const d=AR.cv.contentDocument;return d&&d.readyState==='complete'&&d.body&&d.URL!=='about:blank'?{host:d.body,win:AR.cv.contentWindow}:null;
    }
    // the Realm fills the window, and its fights and the island lie over the world
    if(typeof RL3!=='undefined'&&(RL3.wrap||RLHM.wrap))return{host:document.body,win:window};
    return null;
  }
  function start(p){
    const el=p.host.ownerDocument.createElement('div'),me=on={...p,el,n:0,t:performance.now()};
    el.id='gamefps';el.setAttribute('aria-hidden','true');
    el.style.cssText='position:'+(p.host.tagName==='BODY'?'fixed':'absolute')+';left:0;top:0;z-index:9000;padding:1px 6px 2px 5px;border-radius:0 0 6px 0;background:rgba(8,12,20,.55);color:#e8eefc;font:600 10px/1.15 system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums';
    if(p.win.getComputedStyle(p.host).position==='static'&&p.host.tagName!=='BODY')p.host.style.position='relative';
    p.host.appendChild(el);
    const tick=()=>{if(on!==me)return;me.n++;me.raf=me.win.requestAnimationFrame(tick)};me.raf=me.win.requestAnimationFrame(tick);
  }
  setInterval(()=>{
    let p=null;try{p=place()}catch(e){}
    if(!p)return stop();
    if(!on||on.host!==p.host||!on.el.isConnected){stop();start(p);return}
    const now=performance.now(),fps=Math.round(on.n*1000/(now-on.t));on.n=0;on.t=now;
    if(document.hidden)return;
    const own=p.host.querySelector('.ping:not(:empty)'),ch=typeof ui!=='undefined'&&ui.duel&&typeof DUEL!=='undefined'&&DUEL.ch,live=on.host===document.body&&typeof RLLV!=='undefined'&&RLLV.ws&&RLLV.ws.readyState===1?RLLV.rtt:0,ms=ch&&ch.fastOn&&ch.srvRtt||live;
    on.el.hidden=!!own;
    on.el.textContent=fps+' fps'+(ms?' · '+Math.round(ms)+' ms ping':'');
  },1000);
})();
