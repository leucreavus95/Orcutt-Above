/* Steps Recess Rider by hand and takes pictures: node tools/rider/shots.js <folder> <WxH> <touch 0|1> <name:part[:hard][:metres in][:zone][:frames]>... (site served on 8123)
   The test rider of bot.mjs rides one obstacle again and again and stops this many metres into it. part - is a whole course, metres then count from the start. */
const {chromium}=require('playwright');(async()=>{const[dir,size,touch,...want]=process.argv.slice(2),[width,height]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width,height},hasTouch:touch==='1',isMobile:touch==='1'});
p.on('pageerror',e=>console.log('ERROR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver/.test(m.text()))console.log(m.type(),m.text().slice(0,900))});
await p.route('**/bot.mjs',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync(__dirname+'/bot.mjs','utf8').split('const count=')[0]}));
await p.goto('http://localhost:8123/rider3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:25000});await p.evaluate(()=>{RIDER.hold(true);RIDER.advance(1/60)});if(!want.length||want.includes('start'))await p.screenshot({path:`${dir}/start.jpg`,type:'jpeg',quality:88});
await p.evaluate(()=>{localStorage.riderTaught='1'});
for(const w of want.filter(w=>w!=='start')){const[name,part,hard,far,zone,frames]=w.split(':');const info=await p.evaluate(async([part,hard,far,zone,frames])=>{const{think}=await import('/tools/rider/bot.mjs');RIDER.begin();let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;const G=RIDER.newGame(r,part==='-'?{}:{only:part,hard:+hard||0});G.start();const Q={K:{late:0,flip:part==='tramp'?1:0},r};let O;
  const at=()=>part==='-'?G.b.x:(G.pieces.find(p=>p.k===part&&G.b.x>=p.x0&&G.b.x<(p.x1??1e9))?.x0??1e9);let n=0;while(n++<9000&&!(part==='-'?G.b.x>=far:G.b.x-at()>=far&&G.b.x>20)){G.hp=3;G.time=20;G.step(1/60,think(G,Q))}
  if(zone)for(const p of G.pieces){p.zone=+zone}if(zone)G.zone=+zone;G.events.length=0;RIDER.G=G;RIDER.auto=()=>{O=think(G,Q);return O};RIDER.advance(1e-3);for(let i=0;i<(+frames||10);i++)RIDER.advance(1/60);
  const i=RIDER.R.info.render;return{x:Math.round(G.b.x),a:+G.b.a.toFixed(2),v:+G.b.vx.toFixed(1),mode:G.mode,calls:i.calls,tris:i.triangles}},[part,hard,+far||0,zone,frames]);console.log(name,JSON.stringify(info));await p.screenshot({path:`${dir}/${name}.jpg`,type:'jpeg',quality:88})}
await b.close()})()
