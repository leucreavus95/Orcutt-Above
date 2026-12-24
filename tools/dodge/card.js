/* Makes the arcade card picture, art/dodge-card.webp, from the running game: node tools/dodge/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/dodge3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'body>:not(#view){visibility:hidden!important}'});
await p.evaluate(async()=>{DODGE.hold(true);localStorage.dodgeTaught='1';DODGE.begin();const G=DODGE.newGame(()=>.4,{round:9}),R=DODGE.R,o=R.render;G.start();const b=G.balls[0];DODGE.G=G;G.phase='play';G.step=()=>{};R.render=()=>{};
  const put=(i,x,z,m)=>Object.assign(G.men[i],{x,z,vx:0,vz:0,...m});put(0,-1.35,.9,{});put(1,1.85,.7,{});put(2,3.6,-1.5,{});put(3,-3.2,-.9,{});put(4,.75,-3.4,{});put(5,-1.05,-3.5,{});Object.assign(b,{wait:0,target:G.men[1],by:G.me,v:44,fire:true});
  DODGE.shot=()=>{const c=DODGE.camera;c.position.set(.25,1.75,7.4);c.lookAt(.25,1.02,0);c.fov=25;c.updateProjectionMatrix();c.updateMatrixWorld()};
  for(let i=0;i<40;i++){const k=i/39;Object.assign(b,{x:-2.9+k*3.35,y:.72+Math.sin(k*1.9)*.36,z:2.9-k*.5});if(i===39)R.render=o;DODGE.advance(1/60)}});
await p.screenshot({path:process.argv[2]||'/tmp/dodgecard.png'});await b.close()})()
