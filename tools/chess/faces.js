/* Makes the six pictures of the classmates the computer plays as (art/chess/bot-0.webp ... bot-5.webp): node tools/chess/faces.js <folder> (site served on 8123), then shrink the 1024 px pngs to 256 px webp */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const one=async i=>{const p=await b.newPage({viewport:{width:1024,height:1024}});p.on('pageerror',e=>console.log('ERROR',e.message));await p.goto('http://localhost:8123/chess.html?lvl='+i);await p.waitForFunction(()=>window.__chessTest,null,{timeout:60000});
await p.addStyleTag({content:'#app{display:block!important}#stage{position:absolute!important;inset:0}#side,#stage>:not(#cv){display:none!important}'});
await p.evaluate(()=>{dispatchEvent(new Event('resize'));const T=__chessTest;T.hold(true);T.quality(0);T.skipIntro();const m=T.men.b;m.set('glad');m.k.glad=.25;m.look.set(2.5,6,14);T.step(1/60,60);m.set('idle');T.step(1/60,20);window.__camLook={p:[2.6,6.8,5],t:[.1,5.9,-6]};T.step(1/60);T.renderer.render(T.scene,T.cam)});
await p.screenshot({path:`${process.argv[2]||'/tmp/s'}/bot-${i}.png`});await p.close()};
for(const g of[[0,1],[2,3],[4,5]])await Promise.all(g.map(one));await b.close()})()
