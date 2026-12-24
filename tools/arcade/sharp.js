/* On a slow computer the picture never gets coarser than the screen: slow frames are made up, then the size of the picture is measured.
   Serve the site on 8123, then: node tools/arcade/sharp.js [screen density] [game ids] */
const {chromium}=require('playwright');(async()=>{const NAMES={horde3d:'HORDE',hall3d:'HALL',lunch3d:'LUNCH',supply3d:'SUPPLY',rider3d:'RIDER',heist3d:'HEIST',drift3d:'DRIFT',desk3d:'DESK',pond3d:'POND',slice3d:'SLICE',volley3d:'VOLLEY',climb3d:'CLIMB',camp3d:'CAMP',mice3d:'MICE',kart3d:'KART',dodge3d:'DODGE',trick3d:'TRICK',swing3d:'SWING',golf3d:'GOLF',hole3d:'HOLE',bus3d:'BUS',route3d:'ROUTE',snowball3d:'SNOWB',crayon3d:'CRAYON',bee3d:'BEE',cup3d:'CUP',leaf3d:'LEAF',brick3d:'BRICK',claw3d:'CLAW',wash3d:'WASH',bake3d:'BAKE',sprout3d:'SPROUT',dig3d:'DIG',store3d:'STORE',moon3d:'MOONP'},d=+process.argv[2]||1,ids=process.argv.length>3?process.argv.slice(3):Object.keys(NAMES);let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
NAMES.lights3d='LIGHTS';if(process.argv.length<4)ids.push('lights3d');
for(const id of ids){const p=await b.newPage({viewport:{width:480,height:300},deviceScaleFactor:d});p.on('pageerror',e=>ok('page error '+e.message,false));
  // a clock of our own: pictures are only made when tick() is called
  await p.addInitScript(()=>{let q=[];window.tick=t=>{const l=q;q=[];for(const f of l)f(t)};window.free=true;const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.free?raf(f):q.push(f)});
  await p.goto(`http://localhost:8123/${id}.html?test=1`);await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:60000});
  const r=await p.evaluate(async N=>{const T=window[N];document.getElementById('go').click();window.free=false;await new Promise(r=>setTimeout(r,400));const cv=document.querySelector('canvas'),seen=[cv.width/innerWidth];T.R.render=()=>{};let t=performance.now();window.tick(t);
    for(let i=0;i<460;i++){t+=40-Math.min(2.4,seen.length)*4;if(T.G.me&&T.G.me.safe!==undefined)T.G.me.safe=9;window.tick(t);const s=cv.width/innerWidth;if(s!==seen[seen.length-1])seen.push(s);if(T.G.phase==='over')break}return{seen,phase:T.G.phase}},NAMES[id]);
  ok(`${id} at density ${d}`,Math.min(...r.seen)>=.999,r.seen.map(v=>v.toFixed(2)).join(' then ')+' '+r.phase);await p.close()}
console.log(bad?bad+' FAILED':'all passed');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)})
