/* ============================================================
   FPS AND PING: two small lines in the top right corner of every game,
   FPS on top and ping below (Albert, Dec 23). It finds whatever game is
   running by itself (AR.cv: a canvas on the stage or a game's own page
   in a frame; RL3 and RLHM: the Realm and its island), so a new
   arcade game needs nothing. In a frame it sits inside the game's page,
   so it also shows in full screen. What else is in that corner moves a
   little to the left (makeRoom), on a narrow screen down.
   Ping is the trip to the match server and back (live.js measures it),
   so only games against classmates have one, and the Realm, which is always connected (realm-live.js).
   F: the match runs on the fast lane (Cloudflare). B: on the backup lane (Firebase).
   Recess Rumble measures its own ping (.ping in soccer3d.html); its number is shown here.
   ============================================================ */
(()=>{
  let on=null;   // {host, win, el, n, t, raf}
  const stop=()=>{if(!on)return;try{on.win.cancelAnimationFrame(on.raf)}catch(e){}on.el.remove();document.documentElement.classList.remove('fps-on');on=null};
  // where the line goes, and the window whose pictures are counted
  function place(){
    if(typeof AR!=='undefined'&&AR.stop&&AR.cv&&AR.cv.isConnected){
      if(AR.cv.tagName!=='IFRAME')return{host:AR.cv.parentElement,win:window};
      const d=AR.cv.contentDocument;return d&&d.readyState==='complete'&&d.body&&d.URL!=='about:blank'?{host:d.body,win:AR.cv.contentWindow}:null;
    }
    // the Realm fills the window, and its fights and the island lie over the world
    if(typeof RL3!=='undefined'&&RL3.wrap||typeof RLHM!=='undefined'&&RLHM.wrap)return{host:document.body,win:window};
    return null;
  }
  function start(p){
    const el=p.host.ownerDocument.createElement('div'),me=on={...p,el,n:0,t:performance.now()};
    el.id='gamefps';el.setAttribute('aria-hidden','true');
    el.style.cssText='position:'+(p.host.tagName==='BODY'?'fixed':'absolute')+';right:0;top:0;z-index:9000;box-sizing:border-box;min-width:38px;padding:1px 4px 2px 5px;border-radius:0 0 0 6px;text-align:right;white-space:pre;background:rgba(8,12,20,.55);color:#e8eefc;font:600 10px/1.15 system-ui,sans-serif;pointer-events:none;font-variant-numeric:tabular-nums';
    if(p.win.getComputedStyle(p.host).position==='static'&&p.host.tagName!=='BODY')p.host.style.position='relative';
    p.host.appendChild(el);document.documentElement.classList.toggle('fps-on',p.host===document.body);
    const tick=()=>{if(on!==me)return;me.n++;me.raf=me.win.requestAnimationFrame(tick)};me.raf=me.win.requestAnimationFrame(tick);
  }
  const st=document.createElement('style');st.textContent='@media(min-width:701px){.fps-on .rlm-tr{right:66px}.fps-on .rlb-top{padding-right:68px}}';document.head.appendChild(st);
  const WIDE=56,LOW=18;
  function makeRoom(){
    const W=on.win.innerWidth,H=on.win.innerHeight,wide=W>700;
    for(const e of on.host.children){
      if(e===on.el||e.dataset.fpsRoom||e.tagName==='SCRIPT'||e.tagName==='CANVAS')continue;const c=on.win.getComputedStyle(e);if(c.position!=='fixed'&&c.position!=='absolute')continue;
      const b=e.getBoundingClientRect();if(!b.width||b.height>H*.45||b.top>H*.35||b.right<W-(b.top<24?115:40))continue;
      const bar=b.width>W*.6;if(bar&&b.top>=24)continue;
      e.dataset.fpsRoom=1;if(!wide)e.style.translate='0 '+LOW+'px';else if(bar)e.style.right=parseFloat(c.right)+WIDE+'px';else e.style.translate=-WIDE+'px 0'}
  }
  setInterval(()=>{
    let p=null;try{p=place()}catch(e){}
    if(!p)return stop();
    if(!on||on.host!==p.host||!on.el.isConnected){stop();start(p);return}
    // in the Realm, a click on it starts the speed test, for the test accounts only (realm-speed.js)
    const may=on.host===document.body&&RL3.f&&ui.mode==='student'&&typeof rlTestAccount==='function'&&rlTestAccount(ui.sId);
    if(!!on.may!==!!may){on.may=may;on.el.style.pointerEvents=may?'auto':'none';on.el.style.cursor=may?'pointer':'';on.el.onclick=may?()=>{try{RL3.f.contentWindow.__speedTest()}catch(e){}}:null}
    const now=performance.now(),fps=Math.round(on.n*1000/(now-on.t));on.n=0;on.t=now;
    if(document.hidden)return;
    // over the picture itself, where the stage around a canvas is wider
    if(on.host!==document.body&&on.win===window){const a=on.host.getBoundingClientRect(),b=AR.cv.getBoundingClientRect();on.el.style.right=Math.max(0,a.right-b.right-on.host.clientLeft)+'px';on.el.style.top=Math.max(0,b.top-a.top-on.host.clientTop)+'px'}
    else if(on.win!==window)makeRoom();
    const own=on.host.querySelector('.ping'),said=own&&/(\d+) ms/.exec(own.textContent),ch=typeof ui!=='undefined'&&ui.duel&&typeof DUEL!=='undefined'&&DUEL.ch;if(own)own.style.display='none';
    let ms=0,lane='';
    if(ch){ms=said?+said[1]:ch.fastOn&&ch.srvRtt||0;lane='fastOn'in ch?ch.fastOn?'F':'B':''}
    else if(on.host===document.body&&typeof RLLV!=='undefined'&&RLLV.ws&&RLLV.ws.readyState===1&&RLLV.rtt){ms=RLLV.rtt;lane='F'}
    on.el.textContent=fps+' fps'+(ms||lane?'\n'+[ms?Math.round(ms)+' ms':'',lane].filter(Boolean).join(' '):'')+(may?'\nTEST':'');
  },1000);
})();
