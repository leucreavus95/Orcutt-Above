/* Makes the arcade card picture, art/lunch-card.webp, from the running game: node tools/lunch/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/lunch3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'#start{visibility:hidden}'});
await p.evaluate(()=>{LUNCH.hold(true);LUNCH.quality(0);LUNCH.advance(.4);const c=LUNCH.camera;c.clearViewOffset();c.position.set(.75,1.95,LUNCH.KZ+1.55);c.lookAt(.02,1.2,LUNCH.KZ-.35);c.fov=43;c.updateProjectionMatrix();LUNCH.R.render(LUNCH.scene,c)});
await p.screenshot({path:process.argv[2]||'/tmp/w/lunchcard.png'});await b.close()})()
