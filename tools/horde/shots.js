/* Steps Homework Horde by hand and takes pictures: node tools/horde/shots.js <folder> <WxH> <touch 0|1> <name:wave:seconds[:upgrades]>...
   Needs the site served on port 8123. The student is played by a small bot and can't be hurt. */
const {chromium}=require('playwright');(async()=>{const[dir,size,touch,...want]=process.argv.slice(2),[width,height]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width,height},hasTouch:touch==='1',isMobile:touch==='1'});
p.on('pageerror',e=>console.log('ERROR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver/.test(m.text()))console.log(m.type(),m.text().slice(0,300))});
await p.goto('http://localhost:8123/horde3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.screenshot({path:`${dir}/start.jpg`,type:'jpeg',quality:88});
await p.evaluate(()=>{HORDE.hold(true)});
for(const w of want){const[name,wave,secs,ups]=w.split(':');const info=await p.evaluate(async([wave,secs,ups])=>{HORDE.begin();const G=HORDE.G;G.wave=wave-1;for(const u of(ups||'').split(',').filter(Boolean)){const[k,n]=u.split('=');G.up[k]=+n||1}G.start();document.getElementById('pick').hidden=true;
  const go=n=>{for(let i=0;i<n;i++){const m=G.me;m.safe=0;G.hp=G.most;let x=-m.z*.05+Math.cos(G.t*.6)*.4,z=m.x*.05+Math.sin(G.t*.6)*.4;for(const f of G.foes){const dx=m.x-f.x,dz=m.z-f.z,d=Math.hypot(dx,dz);if(d<4){x+=dx/d;z+=dz/d}}x-=(m.x/14.5)**3*3;z-=(m.z/10)**3*3;G.step(1/60,{mx:x,mz:z,storm:window.STORM&&i===n-20})}};
  go(Math.round(secs*60)-12);G.events.length=0;await new Promise(r=>setTimeout(r,1500));for(let i=0;i<12;i++){G.hp=G.most;HORDE.advance(1/60);for(let q=0;i<2&&q<60&&[...HORDE.actors.values()].some(a=>!a.ready);q++)await new Promise(r=>setTimeout(r,100))}
  const r=HORDE.R.info.render;return{wave:G.wave,phase:G.phase,foes:G.foes.length,erased:G.erased,calls:r.calls,tris:r.triangles}},[+wave,+secs,ups]);console.log(name,JSON.stringify(info));await p.screenshot({path:`${dir}/${name}.jpg`,type:'jpeg',quality:88})}
await b.close()})()
