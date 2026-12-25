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
  /* What the longest picture of each part waited for: the parts of frame() in realm3d.html, and within them the calls that make the page wait for the graphics card */
  let at=0,bits={},asks={};const add=(o,k,ms,n=0)=>{const q=o[k]||(o[k]=[0,0,0]);q[0]+=ms;q[1]++;q[2]+=n};
  window.__mark=k=>{const t=performance.now();if(at)add(bits,k,t-at);at=t};
  const CALLS={textures:['texImage2D','texSubImage2D','texStorage2D','texImage3D','texSubImage3D','generateMipmap'],shapes:['bufferData','bufferSubData'],programs:['linkProgram','compileShader','getProgramParameter','getProgramInfoLog','getShaderInfoLog','getUniformLocation','getActiveUniform','getActiveAttrib','getAttribLocation'],asks:['getError','getParameter','readPixels','checkFramebufferStatus','getExtension'],painting:['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear']};
  const size=a=>{const l=a[a.length-1];return l&&l.byteLength||l&&l.width*l.height*4||a[1]&&a[1].byteLength||0};
  for(const k in CALLS)for(const f of CALLS[k])if(gl[f]){const was=gl[f];gl[f]=function(...a){const t=performance.now(),r=was.apply(gl,a);add(asks,k,performance.now()-t,k==='textures'||k==='shapes'?size(a):0);return r}}
  const calls=()=>{for(const k in CALLS)for(const f of CALLS[k])delete gl[f]};
  window.__took=ms=>{if(now){now.took.push(ms);now.draws.push(renderer.info.render.calls);if(!now.top||ms>now.top.ms)now.top={ms,bits,asks}}bits={};asks={};at=0;read()};
  // what else kept the page busy between two pictures (Chrome tells for everything over 50 ms)
  const else1=[],eyes=[];for(const w of new Set([window,(()=>{try{return parent.document&&parent}catch(e){return window}})()]))try{const o=new w.PerformanceObserver(l=>{if(now)for(const e of l.getEntries())for(const s of e.scripts||[])if(s.duration>12&&s.sourceFunctionName!=='frame')else1.push([s.duration,(s.sourceFunctionName||s.invoker||'?')+' '+(s.sourceURL||'').split('/').pop().split('?')[0]])});o.observe({type:'long-animation-frame'});eyes.push(o)}catch(e){}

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
  // how fast the computer itself is right now: the same sum before every part. A Chromebook that saves battery or updates itself takes much longer for it, whatever the game does
  const sums=[];let files=0;const sum=()=>{const t=performance.now();let v=1;for(let i=1;i<4e5;i++)v=Math.sqrt(v*i%97+i);sums.push(performance.now()-t+(v<0?1:0))};
  try{const o=new PerformanceObserver(l=>{files+=l.getEntries().length});o.observe({type:'resource'});eyes.push(o)}catch(e){}
  try{if(steady)steady.free(true);
    for(const[i,[name,change,turn,run]]of parts.entries()){box.textContent=`Speed test ${i+1} of ${parts.length}: ${name}. Please don’t touch anything.`;
      if(change)undo=change();if(turn)key('KeyE',true);if(run)key('KeyW',true);await wait(CALM/2);sum();await wait(CALM/2);now={name,gap:[],took:[],card:[],draws:[]};rows.push(now);last=0;await wait(PART);now=null;key('KeyE',false);key('KeyW',false);if(undo){undo();undo=null}}
    await wait(400);read()
  }finally{on=false;now=null;key('KeyE',false);key('KeyW',false);if(undo)undo();if(steady)steady.free(false);renderer.render=draw;window.__took=window.__mark=null;calls();eyes.forEach(o=>o.disconnect())}
  const mid=(L,k=.5)=>{const S=L.filter(v=>v!==undefined).sort((a,b)=>a-b);return S.length?S[Math.min(S.length-1,Math.floor(S.length*k))]:null},ms=v=>v===null?'?':v.toFixed(0);
  const info=gl.getExtension('WEBGL_debug_renderer_info'),card=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'?';
  let power='';try{const p=await navigator.getBattery();power=Math.round(p.level*100)+'% battery, '+(p.charging?'plugged in':'not plugged in')}catch(e){}
  box.textContent='';const t=document.createElement('table');t.style.cssText='border-spacing:12px 2px;text-align:right;margin:auto;white-space:nowrap';
  const line=(L,k)=>{const r=t.insertRow();L.forEach((v,i)=>{const c=document.createElement(k);c.textContent=v;if(!i)c.style.textAlign='left';r.append(c)})};
  line(['Speed test, all in ms','FPS','slowest','page','page max','card','card max','draws'],'th');
  for(const r of rows){const s=r.gap.reduce((a,b)=>a+b,0);line([r.name,s?Math.round(r.gap.length*1000/s):'?',ms(mid(r.gap,1)),ms(mid(r.took)),ms(mid(r.took,1)),ms(mid(r.card)),ms(mid(r.card,1)),ms(mid(r.draws))],'td')}
  const foot=document.createElement('div');foot.style.cssText='font-weight:500;font-size:13px;opacity:.85;margin:4px 0 8px';foot.textContent=[card,navigator.hardwareConcurrency+' cores',(navigator.deviceMemory||'?')+' GB',innerWidth+' x '+innerHeight+' at '+(devicePixelRatio||1),'drawn at '+ratio,'step '+step(),'programs '+made0+' + '+(made()-made0),'files '+files,'computer '+ms(mid(sums))+' to '+ms(mid(sums,1)),...power?[power]:[]].join(' · ');
  const why=document.createElement('div');why.style.cssText='font:500 12px/1.35 system-ui,sans-serif;text-align:left;margin:4px auto 6px;max-width:900px';
  const big=o=>Object.entries(o).filter(e=>e[1][0]>=3).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3).map(([k,[t,n,b]])=>`${k} ${t.toFixed(0)}${b?` (${n}, ${(b/1024).toFixed(0)} KB)`:''}`).join(', ')||'nothing over 3';
  for(const r of rows)if(r.top&&r.name!=='Turning, nothing drawn'){const l=document.createElement('div');l.textContent=`${r.name.replace('Turning, ','')} ${r.top.ms.toFixed(0)}: ${big(r.top.bits)} | of that ${big(r.top.asks)}`;why.append(l)}
  if(else1.length){const l=document.createElement('div');l.textContent='Between: '+else1.sort((a,b)=>b[0]-a[0]).slice(0,4).map(([t,k])=>k+' '+t.toFixed(0)).join(', ');why.append(l)}
  const b=document.createElement('button');b.type='button';b.textContent='Close';b.style.cssText='font:inherit;padding:6px 18px;border:0;border-radius:8px;background:#ffd23f;color:#1b1f2a;cursor:pointer';b.onclick=()=>box.remove();
  const say=document.createElement('div');say.textContent='Please take a photo of this table.';say.style.marginBottom='6px';box.append(t,why,foot,say,b);return rows}
