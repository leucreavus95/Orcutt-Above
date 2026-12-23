/* Steps Hallway Run by hand and takes pictures: node tools/hall/shots.js <folder> <WxH> <touch 0|1> <name:metres[:power,power][:frames][:find]>...
   Needs the site served on port 8123. The student is carried along the open path and can't be hurt.
   find: go on until this is just ahead (a thing, a powerup, or loose, mat, zone). */
const {chromium}=require('playwright');(async()=>{const[dir,size,touch,...want]=process.argv.slice(2),[width,height]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width,height},hasTouch:touch==='1',isMobile:touch==='1'});
p.on('pageerror',e=>console.log('ERROR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver/.test(m.text()))console.log(m.type(),m.text().slice(0,600))});
await p.goto('http://localhost:8123/hall3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.evaluate(()=>{HALL.hold(true);HALL.advance(1/60)});await p.screenshot({path:`${dir}/start.jpg`,type:'jpeg',quality:88});
for(const w of want){const[name,far,ups,extra,find]=w.split(':');const info=await p.evaluate(([far,ups,extra,find])=>{HALL.begin();const G=HALL.G,m=G.me;let n=0;HALL.auto=()=>HALL.INPUT;
  // along the path: steer to its lane, jump before gaps and things
  const drive=()=>{G.hp=3;const i=Math.floor(m.z/3),r=G.rows[i+1]||G.rows[i],u=r.path,s=Math.floor(u/5),d=((s-m.s)%4+4)%4,tx=(u%5-2)*1.4,I=HALL.INPUT;I.x=d===1?1:d===3?-1:Math.abs(tx-m.x)>.25?Math.sign(tx-m.x):0;const near=G.rows[Math.floor((m.z+1.4)/3)];I.tap=m.ground&&(near.gap||G.things.some(o=>!o.gone&&o.s===m.s&&Math.abs(o.x-m.x)<1&&o.z-m.z>0&&o.z-m.z<2.6));I.hold=true;return I};
  const seen=()=>{const row=G.rows[Math.floor((m.z+9)/3)];return find==='loose'?row.c.includes(2):find==='mat'?row.c.includes(4):find==='zone'?row.zone>G.zone:G.things.some(o=>o.k===find&&!o.gone&&o.s===m.s&&o.z-m.z>4&&o.z-m.z<8)||G.drops.some(o=>o.k===find&&o.z-m.z>5&&o.z-m.z<8)};
  while((m.z<far||find&&!seen())&&n++<60000){m.top=9;G.step(1/60,drive());if(m.h<-.3){m.h=0;m.vh=0;m.ground=true}}G.events.length=0;
  for(const k of(ups||'').split(',').filter(Boolean))m[k]=k==='bubble'?true:5;HALL.auto=drive;HALL.advance(4);for(let i=0;i<(+extra||24);i++){HALL.advance(1/60)}
  const r=HALL.R.info.render;return{z:Math.round(m.z),side:m.s,zone:G.zone,calls:r.calls,tris:r.triangles}},[+far,ups,extra,find]);console.log(name,JSON.stringify(info));await p.screenshot({path:`${dir}/${name}.jpg`,type:'jpeg',quality:88})}
await b.close()})()
