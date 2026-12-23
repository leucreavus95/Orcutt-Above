/* Pictures of moments in the game, to look at: node tools/heist/shots.js <folder> [names] (site served on 8123) */
const {chromium}=require('playwright');(async()=>{const[dir,...want]=process.argv.slice(2),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('LOG',m.text()));
await p.goto('http://localhost:8123/heist3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:60000});await p.evaluate(()=>{HEIST.hold(true)});if(await p.textContent('#go')==='Try again')console.log('did not load');
const shot=async n=>{if(want.length&&!want.includes(n))return;await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:88})};await shot('start');
await p.evaluate(()=>{HEIST.begin();for(let i=0;i<20;i++)HEIST.advance(1/60)});await shot('lesson');
// each place, with the student standing there
const go=async(n,x,z,f='')=>{if(want.length&&!want.includes(n))return;await p.evaluate(([x,z,f])=>{localStorage.heistTaught='1';HEIST.begin();const o=HEIST.R.render;HEIST.R.render=()=>{};const G=HEIST.G;G.me.x=x;G.me.z=z;if(f)new Function('G','PETS',f)(G,HEIST.PETS);HEIST.auto=()=>({mx:0,mz:0});for(let i=0;i<150;i++){if(i<148){G.me.down=0;G.rivals.forEach(k=>{k.calm=1})}HEIST.advance(1/60)}HEIST.R.render=o;HEIST.advance(1/60)},[x,z,f]);await shot(n)};
await go('mine',-14,9,`G.lv={shoes:2,nest:4,bag:1,goose:1,lock:1};G.coins=300;PETS.slice(0,8).forEach((p,j)=>G.rooms[0].nest[j]={id:j+1,k:'pet',pet:j,r:p.r,gold:j===3,t:0,age:1,from:0});G.gate=9`);
await go('art',-14,-7);await go('science',0,-7);await go('music',14,8);await go('library',14,-7,`G.gold={x:15.5,z:-10.6,i:{r:2}}`);await go('cafeteria',0,8);await go('hall',0,0,`G.pools=[{x:-4,z:0,r:1.2},{x:4,z:1,r:1}]`);
await b.close()})()
