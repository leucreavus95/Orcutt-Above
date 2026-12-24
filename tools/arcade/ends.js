/* Every 3D arcade game on the page: it opens fully in view, and leaving while the end screen shows keeps the score.
   Serve the site on 8123, then: node tools/arcade/ends.js [game ids] */
const {chromium}=require('playwright');(async()=>{const NAMES={horde3d:'HORDE',hall3d:'HALL',lunch3d:'LUNCH',supply3d:'SUPPLY',rider3d:'RIDER',heist3d:'HEIST',drift3d:'DRIFT',lights3d:'LIGHTS',desk3d:'DESK',pond3d:'POND',slice3d:'SLICE',volley3d:'VOLLEY',climb3d:'CLIMB',camp3d:'CAMP',mice3d:'MICE',kart3d:'KART',dodge3d:'DODGE',trick3d:'TRICK',swing3d:'SWING',dutch3d:'DUTCH',combo3d:'COMBO',pencil3d:'PENCIL',ruler3d:'RULER',stack3d:'STACK',golf3d:'GOLF'},ids=process.argv.length>2?process.argv.slice(2):Object.keys(NAMES);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:900,height:640}});p.setDefaultTimeout(60000);let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
p.on('pageerror',e=>ok('page error '+e.message,false));await p.route(/googleapis|gstatic|youtube|ytimg/,r=>r.abort());
// the games open their test door only when the address asks for it
await p.route(/(horde3d|hall3d|lunch3d|supply3d|rider3d|heist3d|drift3d|lights3d|desk3d|pond3d|slice3d|volley3d|climb3d|camp3d|mice3d|kart3d|dodge3d|trick3d|swing3d|dutch3d|combo3d|pencil3d|ruler3d|stack3d|golf3d)\.html/,async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace('<head>','<head><script>history.replaceState(0,"",location.pathname+"?test=1")</script>')})});
await p.addInitScript(()=>{window.claude={}});await p.goto('http://localhost:8123/');await p.waitForFunction(()=>typeof state!=='undefined'&&state);const E=(f,a)=>p.evaluate(f,a);
await E(()=>{state=defaultState();ui.mode='student';ui.sId=state.students[0].id;S(ui.sId).coins=5000;ui.sTab='play';state.settings.arcade.daily=0;render()});
for(const id of ids){const N=NAMES[id];
  for(const[w,h]of[[1366,768],[1366,625],[900,640],[640,360],[390,780]]){await p.setViewportSize({width:w,height:h});const r=await E(async id=>{scrollTo(0,0);S(ui.sId).coins=5000;A.arcPlay({v:id});await new Promise(r=>setTimeout(r,500));const r=document.querySelector('.soccerframe').getBoundingClientRect(),o=[Math.round(r.top),Math.round(r.bottom-innerHeight)];A.arcQuit();return o},id);ok(`${id} opens in view at ${w}x${h}`,r[0]>=0&&r[1]<=0,r.join(' '))}
  await p.setViewportSize({width:900,height:640});await E(id=>{S(ui.sId).coins=5000;A.arcPlay({v:id})},id);let f;for(let i=0;i<300;i++){f=p.frames().find(f=>f.url().includes(id));if(f&&await f.evaluate(()=>!document.getElementById('go').disabled).catch(()=>false))break;await p.waitForTimeout(150)}
  await f.click('#go');await p.waitForTimeout(400);
  // end the game with a score that is easy to recognise
  await f.evaluate(N=>{const T=window[N],G=T.G;G.phase='over';if(N==='HORDE')G.erased=77;else if(N==='HALL')G.far=77;else if(N==='HEIST')G.earned=77;else if(N==='DESK')G.cleared=77;else if(N==='KART')G.paid=77;else G.score=77;G.events.length=0;G.events.push({k:'over',why:'time',b:{x:0,y:1,t:0}})},N);
  await f.waitForFunction(()=>!document.getElementById('end').hidden);const early=await E(()=>ui.arc&&ui.arc.phase==='play');await E(()=>A.arcQuit());await p.waitForTimeout(200);
  const best=await E(id=>arcBest(S(ui.sId),id),id);ok(`${id} keeps the score when left on the end screen`,early&&best===77,best);
  // and with patience the result page still comes, and knows it is a new best
  await E(id=>{S(ui.sId).arc[id].best=5;S(ui.sId).coins=5000;A.arcPlay({v:id})},id);await p.waitForTimeout(400);await E(()=>{const h=window.__horde;h.end(88);h.done(88,'x')});ok(`${id} still shows a new best afterwards`,await E(id=>ui.arc.phase==='over'&&ui.arc.nb&&arcBest(S(ui.sId),id)===88,id));await E(()=>A.arcQuit())}
console.log(bad?bad+' FAILED':'all passed');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)})
