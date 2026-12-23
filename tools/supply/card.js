/* Makes the arcade card picture, art/supply-card.webp, from the running game: node tools/supply/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/supply3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'#start{visibility:hidden}'});
await p.evaluate(()=>{SUPPLY.hold(true);SUPPLY.quality(0);SUPPLY.advance(.4);const c=SUPPLY.camera;c.clearViewOffset();c.position.set(-1,1.9,8);c.lookAt(0,1.62,0);c.fov=21;c.updateProjectionMatrix();SUPPLY.R.render(SUPPLY.scene,c)});
await p.screenshot({path:process.argv[2]||'/tmp/w/supplycard.png'});await b.close()})()
