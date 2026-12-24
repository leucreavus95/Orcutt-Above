/* ============================================================
   A STEADY 30 PICTURES A SECOND on slow computers, in the Realm,
   on its island and in its fights. Albert, Dec 23, after his
   Chromebook's battery saver held it at 30: "The game was so smooth!
   There were 0 drops and stutters ... 30 felt really good when it
   didnt even go to 29". Going up and down between 45 and 17 feels
   worse than fewer pictures that all come evenly, and the time left
   over in each picture catches what is heavy now and then.
   Who: every Chromebook, and for a week any computer that was below
   36 (makePace in realm-light.js calls slow()). Arcade games and
   loading pictures run free.
   How: steady.on(win) takes over requestAnimationFrame of a page.
   What is asked for waits for its turn, and all of it runs together.
   ============================================================ */
const steady=(()=>{
  const KEY='rl3-steady',WEEK=6048e5,EVERY=1000/30,EARLY=6,OWED=50;   // 6 ms early at most: the screen's own rhythm decides the exact moment
  let free=false;   // the speed test (realm-speed.js) wants to see how fast it could be
  const book=/\bCrOS\b/.test(navigator.userAgent);let slow=book;
  try{slow=slow||Date.now()-localStorage.getItem(KEY)<WEEK}catch(e){}
  // the Realm's files come one after another (realm-load.js), so RL3 can be there before RLHM is
  const inRealm=()=>!!(typeof RL3!=='undefined'&&RL3.wrap||typeof RLHM!=='undefined'&&RLHM.wrap)&&!(typeof AR!=='undefined'&&AR.stop&&AR.cv&&AR.cv.isConnected);
  const capped=()=>slow&&!free&&inRealm()&&!document.querySelector('.cmx');
  function on(win){if(win.__steady)return;win.__steady=true;const ask=win.requestAnimationFrame.bind(win),drop=win.cancelAnimationFrame.bind(win);let L=new Map(),id=1e9,due=-1e9,asked=false;   // due: when the next picture's turn comes
    const turn=t=>{asked=false;if(!L.size)return;if(t<due-EARLY&&due-t<EVERY*2&&capped()){asked=true;ask(turn);return}
      due=Math.max(due+EVERY,t-OWED);   // after a picture that took too long the next ones come sooner, until 30 a second are made up again
      const now=L;L=new Map();for(const[k,f]of now)if(!gone.delete(k))try{f(t)}catch(e){win.reportError?win.reportError(e):console.error(e)}gone.clear()};
    const gone=new Set();   // cancelled by another one of the same picture
    win.requestAnimationFrame=f=>{if(!capped()&&!L.size)return ask(f);L.set(++id,f);if(!asked){asked=true;ask(turn)}return id};
    win.cancelAnimationFrame=k=>{if(k<=1e9)return drop(k);if(!L.delete(k))gone.add(k)}}
  on(window);window.steadyOn=on;   // for the pages in frames
  return window.steadyRun={on,free(v){free=v},get capped(){return capped()},slow(){slow=true;try{localStorage.setItem(KEY,Date.now())}catch(e){}}};
})();
