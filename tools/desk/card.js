/* Makes the arcade card picture, art/desk-card.webp, from the running game: node tools/desk/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/desk3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'#start{visibility:hidden}'});
await p.evaluate(()=>{DESK.hold(true);DESK.quality(0);const G=DESK.G;for(const e of G.foes)e.age=9;DESK.advance(.4);const c=DESK.camera;c.clearViewOffset();c.aspect=640/280;c.fov=22;c.updateProjectionMatrix();c.position.set(-1.6,5.4,11.4);c.lookAt(-1.75,.35,.1);DESK.R.render(DESK.scene,c)});
await p.screenshot({path:process.argv[2]||'/tmp/deskcard.png'});await b.close()})()
