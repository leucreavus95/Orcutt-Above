/* ============================================================
   THE SPEED TEST of the Realm, for the test accounts only: a click on
   the FPS line starts it (game-fps.js). About 35 seconds: the student
   stands, then the camera turns while one thing after another is left
   out, without the 30 cap. The table at the end says what this very
   computer waits for: the page's own work, or the graphics card.
   Nothing is kept; everything is put back at the end.
   ============================================================ */
const PART=4000,CALM=500;
export async function speedTest({renderer,scene,camera,resize,key,step}){
  if(document.getElementById('speedtest'))return;
  const box=document.createElement('div');box.id='speedtest';box.style.cssText='position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:9500;max-width:96vw;max-height:calc(100vh - 72px);overflow:auto;box-sizing:border-box;width:max-content;padding:10px 16px;border-radius:12px;background:rgba(8,12,20,.93);color:#fff;font:600 15px/1.45 system-ui,sans-serif;text-align:center';document.body.append(box);
  const gl=renderer.getContext(),T=gl.getExtension('EXT_disjoint_timer_query_webgl2'),steady=(()=>{try{return parent.steadyRun}catch(e){}})(),draw=renderer.render,ratio=renderer.getPixelRatio();
  let now=null,open=false;const made=()=>renderer.info.programs.length,made0=made();   // each new drawing program stops a small graphics card (realm-warm.js)
const asked=[];
  // how long the graphics card works on each picture. It answers a few pictures later
  renderer.render=function(...a){if(!T||!now||open||asked.length>60)return draw.apply(this,a);const q=gl.createQuery();gl.beginQuery(T.TIME_ELAPSED_EXT,q);open=true;
    try{return draw.apply(this,a)}finally{gl.endQuery(T.TIME_ELAPSED_EXT);open=false;asked.push({q,to:now,n:now.took.length})}};
  const read=()=>{while(asked.length&&gl.getQueryParameter(asked[0].q,gl.QUERY_RESULT_AVAILABLE)){const{q,to,n}=asked.shift();to.card[n]=(to.card[n]||0)+gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)}};
  window.__took=ms=>{if(now){now.took.push(ms);now.draws.push(renderer.info.render.calls)}read()};
  let last=0,on=true;const tick=t=>{if(!on)return;if(now&&last)now.gap.push(t-last);last=t;requestAnimationFrame(tick)};requestAnimationFrame(tick);
  const hide=(doc,css)=>{const s=doc.createElement('style');s.textContent=css;doc.head.append(s);return()=>s.remove()};
  const bodies=()=>{const L=[];scene.traverse(o=>{if(o.isSkinnedMesh){L.push([o,o.layers.mask]);o.layers.mask=0}});return()=>{for(const[o,m]of L)o.layers.mask=m}};
  const parts=[
    ['Standing',null,false],
    ['Turning',null,true],
    ['Turning and running',null,true,true],
    ['Turning, a quarter of the points',()=>{renderer.setPixelRatio(ratio/2);resize();return()=>{renderer.setPixelRatio(ratio);resize()}},true],
    ['Turning, no people or monsters',bodies,true],
    ['Turning, no menus or words',()=>{const L=[hide(document,'body>*:not(canvas):not(#speedtest){visibility:hidden!important}')];try{L.push(hide(parent.document,'body>*:not(.rl3d-wrap),.rl3d-panel{visibility:hidden!important}'))}catch(e){}return()=>L.forEach(f=>f())},true],
    ['Turning, nothing drawn',()=>{const m=camera.layers.mask;camera.layers.mask=0;return()=>{camera.layers.mask=m}},true]];
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),rows=[];let undo=null;
  try{if(steady)steady.free(true);
    for(const[i,[name,change,turn,run]]of parts.entries()){box.textContent=`Speed test ${i+1} of ${parts.length}: ${name}. Please don’t touch anything.`;
      if(change)undo=change();if(turn)key('KeyE',true);if(run)key('KeyW',true);await wait(CALM);now={name,gap:[],took:[],card:[],draws:[]};rows.push(now);last=0;await wait(PART);now=null;key('KeyE',false);key('KeyW',false);if(undo){undo();undo=null}}
    await wait(400);read()
  }finally{on=false;now=null;key('KeyE',false);key('KeyW',false);if(undo)undo();if(steady)steady.free(false);renderer.render=draw;window.__took=null}
  const mid=(L,k=.5)=>{const S=L.filter(v=>v!==undefined).sort((a,b)=>a-b);return S.length?S[Math.min(S.length-1,Math.floor(S.length*k))]:null},ms=v=>v===null?'?':v.toFixed(0);
  const info=gl.getExtension('WEBGL_debug_renderer_info'),card=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'?';
  box.textContent='';const t=document.createElement('table');t.style.cssText='border-spacing:12px 2px;text-align:right;margin:auto;white-space:nowrap';
  const line=(L,k)=>{const r=t.insertRow();L.forEach((v,i)=>{const c=document.createElement(k);c.textContent=v;if(!i)c.style.textAlign='left';r.append(c)})};
  line(['Speed test, all in ms','FPS','slowest','page','page max','card','card max','draws'],'th');
  for(const r of rows){const s=r.gap.reduce((a,b)=>a+b,0);line([r.name,s?Math.round(r.gap.length*1000/s):'?',ms(mid(r.gap,1)),ms(mid(r.took)),ms(mid(r.took,1)),ms(mid(r.card)),ms(mid(r.card,1)),ms(mid(r.draws))],'td')}
  const foot=document.createElement('div');foot.style.cssText='font-weight:500;font-size:13px;opacity:.85;margin:4px 0 8px';foot.textContent=[card,navigator.hardwareConcurrency+' cores',(navigator.deviceMemory||'?')+' GB',innerWidth+' x '+innerHeight+' at '+(devicePixelRatio||1),'drawn at '+ratio,'step '+step(),'programs '+made0+' + '+(made()-made0)].join(' · ');
  const b=document.createElement('button');b.type='button';b.textContent='Close';b.style.cssText='font:inherit;padding:6px 18px;border:0;border-radius:8px;background:#ffd23f;color:#1b1f2a;cursor:pointer';b.onclick=()=>box.remove();
  const say=document.createElement('div');say.textContent='Please take a photo of this table.';say.style.marginBottom='6px';box.append(t,foot,say,b);return rows}
