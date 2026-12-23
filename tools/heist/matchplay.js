/* A match against three computers, played on the real page with its clock turned by hand: node tools/heist/matchplay.js <folder> <width> <height> <touch 0|1>  (site served on 8123) */
const {chromium}=require('playwright');(async()=>{const[,,dir,w,h,touch]=process.argv,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:+w,height:+h},hasTouch:touch==='1',isMobile:touch==='1'})).newPage();let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++},E=(f,a)=>p.evaluate(f,a),name=`${dir}/m-${w}x${h}-`;p.on('pageerror',e=>ok('page error '+e.stack.slice(0,300),false));
const pic=n=>p.screenshot({path:name+n+'.jpg',type:'jpeg',quality:88});
await p.goto('http://localhost:8123/heist3d.html?test=1&match=1');await p.waitForFunction(()=>window.HEIST&&document.getElementById('load').hidden,null,{timeout:60000});await pic('wait');await p.click('#go');
await E(()=>{HEIST.hold(true);const R=HEIST.R.render;window.__see=v=>{HEIST.R.render=v?R:()=>{}};__see(false);window.go=(s,f)=>{for(let i=0;i<s*30;i++){f&&f();HEIST.step(1000/30)}}});
await E(()=>go(4));ok('counts down and starts',await E(()=>HEIST.G.phase==='run'&&document.getElementById('start').hidden));
// the player is played by the same mind as the computers
const play=(s)=>E(s=>{window.want={mx:0,mz:0};window.q=window.q||0;HEIST.auto=()=>{if(q++%6===0){const S={slow:.2,guard:.9,noise:.5,steal:1.3,fear:.6,dash:1};want=HEIST.run.G.think(HEIST.run.G.kids[0],.1,S)}Object.assign(HEIST.INPUT,{mx:want.mx,mz:want.mz,dash:want.dash});want.dash=false;return HEIST.INPUT};go(s)},s);
const see=async n=>{await E(()=>{__see(true);HEIST.step(16);HEIST.step(16);__see(false)});await pic(n)};
await play(12);await see('early');await play(60);await see('middle');
// a thief in your room
await E(()=>{const g=HEIST.run.G,t=g.kids[1],n=g.rooms[0].nest.findIndex(Boolean),[x,z]=HEIST.NESTS[0][n];Object.assign(t,{x:x+.5,z,fly:null,down:0,safe:9,bag:[]});Object.assign(g.kids[0],{x:-16,z:4,fly:null,down:0,bag:[]});HEIST.auto=()=>Object.assign(HEIST.INPUT,{mx:0,mz:0,dash:false});go(.4)});await see('thief');
await E(()=>{const g=HEIST.run.G;for(const k of g.kids){k.lv.lock=1;k.lv.goose=1;k.gate=9;k.lv.nest=4;k.gateWait=0}for(let j=0;j<8;j++)g.rooms[0].nest[j]={id:900+j,k:'pet',pet:j+2,r:HEIST.PETS[j+2].r,gold:j===3,t:0,age:5,from:0};go(1.2)});await see('full');
const at=await E(()=>{const a=HEIST.G,b=HEIST.run.G;return[a.kids.map(k=>k.earned),b.kids.map(k=>k.earned),Math.hypot(a.me.x-b.kids[0].x,a.me.z-b.kids[0].z)]});ok('the screen shows the match as it is',at[0].every((v,i)=>Math.abs(v-at[1][i])<400)&&at[2]<.3,JSON.stringify(at));
const lap=await E(()=>{const R=['goal','purse','tools','map','dash'].map(i=>[i,document.getElementById(i).getBoundingClientRect()]).filter(r=>r[1].width);const o=[];R.forEach(([a,x],i)=>R.slice(i+1).forEach(([b,y])=>{if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)o.push(a+'/'+b)}));return o});ok('nothing on the screen overlaps',!lap.length,lap.join());
await play(170);ok('the match ends',await E(()=>HEIST.G.phase==='over'));await p.waitForTimeout(1700);await see('end');ok('four lines at the end',await p.locator('#endinfo .line').count()===4);
console.log(bad?bad+' FAILED':'all passed');await b.close();process.exit(bad?1:0)})()
