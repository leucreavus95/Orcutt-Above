/* Makes the arcade card picture, art/chess-card.webp, from the running game: node tools/chess/card.js <file.png> (site served on 8123), then convert the png to 960x420 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERROR',e.message));
await p.addInitScript(()=>{localStorage.setItem('oa.chess.clips','0')});await p.goto('http://localhost:8123/chess.html?lvl=0');await p.waitForFunction(()=>window.__chessTest,null,{timeout:60000});
await p.addStyleTag({content:'#app{display:block!important}#stage{position:absolute!important;inset:0}#side,#stage>:not(#cv){display:none!important}'});
await p.evaluate(()=>{dispatchEvent(new Event('resize'));const T=__chessTest;T.hold(true);T.skipIntro();T.camS.th=T.camT.th=1.5;T.camS.ph=T.camT.ph=1.2;T.step(1/60);
  for(const[u,m]of[['e2e4',1],['e7e5',0],['g1f3',1],['b8c6',0],['f1c4',1],['g8f6',0],['d2d4',1],['e5d4',0],['e1g1',1],['f6e4',0],['f1e1',1],['d7d5',0]]){T.playMove(u,!!m,!!m);T.step(1/60,120)}
  T.men.w.mood='idle';T.men.b.set('ouch',9);const b1=Object.values(T.pieces).find(g=>Math.hypot(g.position.x+2.5,g.position.z-3.5)<.2);T.men.w.look.set(-13,9,-2);T.men.b.look.set(-13,9,2);T.men.b.k.ouch=0;T.men.b.set('glad',9);
  T.men.w.move(new T.THREE.Vector3(-2.5,0,3.5),new T.THREE.Vector3(-2.5,0,.8),1,1.2,false,(x,y,z)=>b1.position.set(x,y,z),()=>{});T.step(1/60,36);
  T.men.b.set('idle');T.men.b.k.glad=.62;T.men.b.k.think=0;window.__camLook={p:[-20.5,8.4,.6],t:[0,3.7,.2]};T.step(1/60);T.renderer.render(T.scene,T.cam)});
await p.screenshot({path:process.argv[2]||'/tmp/s/card.png'});await b.close()})()
