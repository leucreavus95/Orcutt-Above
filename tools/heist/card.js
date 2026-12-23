/* Makes the arcade card picture, art/heist-card.webp, from the running game: node tools/heist/card.js <file.png> (site served on 8123), then convert the png */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:280},deviceScaleFactor:2});
await p.goto('http://localhost:8123/heist3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.addStyleTag({content:'body>:not(#view){visibility:hidden!important}'});
await p.evaluate(()=>{localStorage.heistTaught='1';HEIST.hold(true);HEIST.begin();HEIST.quality(0);const G=HEIST.G,P=HEIST.PETS;[8,6,5,9,2,7,3,4].forEach((q,j)=>{G.lv.nest=4;G.rooms[0].nest[[0,1,2,3,4,5,6,7][j]]={id:j+1,k:'pet',pet:q,r:P[q].r,gold:false,t:0,age:3,from:0}});Object.assign(G.me,{x:-13.6,z:8.6,face:.95,vx:2.4,vz:3.2,bag:[{id:9,k:'egg',r:3,pet:7,t:9,from:1}]});Object.assign(G.rivals[0],{x:-14.7,z:6.6,face:1.05,vx:2.4,vz:3.2,mode:'chase',prey:G.me});HEIST.title=true;for(let i=0;i<40;i++)HEIST.advance(1/60);
  const c=HEIST.camera;c.position.set(-13.2,2.5,14.6);c.lookAt(-13.75,1.0,8);c.fov=30;c.updateProjectionMatrix();HEIST.R.render(HEIST.scene,c)});
await p.screenshot({path:process.argv[2]||'/tmp/w/heistcard.png'});
// a close look at how the egg is held, and at a golden pet
if(process.argv[3])for(const[n,a]of[['front',0],['side',1.4],['back',3.1]]){await p.evaluate(a=>{const c=HEIST.camera,m=HEIST.G.me,y=HEIST.kids[0].yaw+a;c.position.set(m.x+Math.sin(y)*4,1.6,m.z+Math.cos(y)*4);c.lookAt(m.x,.8,m.z);HEIST.R.render(HEIST.scene,c)},a);await p.screenshot({path:`${process.argv[3]}/hold-${n}.jpg`,type:'jpeg'})}
await b.close()})()
