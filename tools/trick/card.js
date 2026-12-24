/* Makes the arcade card picture, art/trick-card.webp, from the running game: node tools/trick/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/trick3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'body>:not(#view){visibility:hidden!important}'});
await p.evaluate(()=>{const T=TRICK;T.hold(true);T.known(true);T.begin();const G=T.newGame(()=>.4,{n:T.LEVELS.findIndex(l=>l.id==='gym4'),v:0,flip:false}),R=T.R,o=R.render;G.start();T.G=G;R.render=()=>{};T.auto=()=>({x:1,jump:false});for(let i=0;i<24;i++)T.advance(1/60);const S=G.s,m=S.me,Q=G.R,at=k=>Q.th.findIndex(q=>q.k===k),ball=at('ball'),door=at('door');S.star=1;
  // the ball right behind, the door ahead: everything is held in place while the legs run on
  G.step=()=>{};for(let i=0;i<34;i++){m.x=7.5+i*.0933;m.vx=5.6;m.y=3;S.th[ball].x=m.x-3.3-Q.th[ball].x-Q.th[ball].r;S.th[ball].y=3-Q.th[ball].y;S.th[door].x=14.7-Q.th[door].x;T.advance(1/60)}
  const box=Q.th.findIndex((q,i)=>i!==ball&&i!==door&&T.view.th[i]&&q.k!=='floor'&&q.x<12);if(box>=0)T.view.th[box].visible=false;
  const c=new T.THREE.PerspectiveCamera(26,640/280,.1,80),q=T.me.at.position;R.render=o;for(const d of T.view.decor)d.visible=false;c.position.set(10.9,5.9,10.6);c.lookAt(10.8,4.55,0);c.updateMatrixWorld();R.render(T.scene,c)});
await p.screenshot({path:process.argv[2]||'/tmp/trickcard.png'});await b.close()})()
