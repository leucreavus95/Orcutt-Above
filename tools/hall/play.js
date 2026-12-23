/* Plays Hallway Run with real keys (or touch) at full speed and checks the screens: node tools/hall/play.js <folder> <WxH> <touch 0|1> */
const {chromium}=require('playwright');(async()=>{const[dir,size,touch]=process.argv.slice(2),[width,height]=size.split('x').map(Number),T=touch==='1',tag=dir+'/'+size;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width,height},hasTouch:T,isMobile:T});let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
p.on('pageerror',e=>ok('page error '+e.message,false));await p.goto('http://localhost:8123/hall3d.html?test=1');await p.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:90000});await p.screenshot({path:tag+'-start.jpg',type:'jpeg'});
ok('start button on screen',await p.evaluate(()=>{const r=document.getElementById('go').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight}));
await p.evaluate(()=>HALL.quality(4));if(T)await p.tap('#go');else await p.keyboard.press('Enter');const E=f=>p.evaluate(f),until=(n,f,ms=6000)=>p.waitForFunction(f,null,{timeout:ms,polling:30}).then(()=>ok(n,true),()=>ok(n,false));
// a plain hallway without holes, so only the controls are tested
await E(()=>{const G=HALL.G;window.plain=()=>{for(const r of HALL.G.rows)r.c.fill(1);HALL.G.things.length=HALL.G.drops.length=0};window.pt=setInterval(plain,30);plain()});ok('starts',await E(()=>HALL.G.phase==='run'));await until('runs by itself',()=>HALL.G.me.z>7);
const send=(k,id,x,y)=>p.evaluate(([k,id,x,y])=>document.getElementById('view').dispatchEvent(new PointerEvent(k,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})),[k,id,x,y]);
const at=await p.evaluate(()=>['left','right'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}));
const down=async d=>T?send('pointerdown',5,...at[d>0?1:0]):p.keyboard.down(d>0?'KeyD':'KeyA'),up=async d=>T?send('pointerup',5,...at[d>0?1:0]):p.keyboard.up(d>0?'KeyD':'KeyA');
const jdown=()=>T?send('pointerdown',6,width-60,height-60):p.keyboard.down('Space'),jup=()=>T?send('pointerup',6,width-60,height-60):p.keyboard.up('Space');
ok('goes straight without a key',await E(()=>HALL.G.me.x===0));await jdown();await until('jumps',()=>HALL.G.me.h>1.2);await jup();await until('lands',()=>HALL.G.me.ground);
await down(1);await until('runs right onto the wall',()=>HALL.G.me.s===1);await p.waitForTimeout(500);await p.screenshot({path:tag+'-wall.jpg',type:'jpeg'});await until('and on to the ceiling',()=>HALL.G.me.s===2);await up(1);
await p.waitForTimeout(700);const s=await E(()=>[HALL.G.me.s,HALL.G.me.x]);await p.waitForTimeout(500);ok('stays there after letting go',JSON.stringify(s)===JSON.stringify(await E(()=>[HALL.G.me.s,HALL.G.me.x]))||await E(()=>Math.abs(HALL.G.me.vx)<.05));
await down(-1);await until('left goes back',()=>HALL.G.me.s===1);await up(-1);
if(T){await send('pointerdown',5,...at[0]);await send('pointermove',5,...at[1]);ok('a thumb can slide from one arrow to the other',await E(()=>HALL.INPUT.x===1||document.getElementById('right').classList.contains('on')));await send('pointerup',5,...at[1])}
else{await p.keyboard.press('KeyP');const z=await E(()=>HALL.G.me.z);await p.waitForTimeout(300);ok('pause stops the run',await E(()=>HALL.G.me.z)===z&&await p.isVisible('#paused'));await p.keyboard.press('KeyP');await p.waitForTimeout(300);ok('and goes on',await E(()=>HALL.G.me.z)>z);
  await p.keyboard.down('KeyD');await E(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(100);ok('leaving the window pauses and lets go of the keys',await p.isVisible('#paused')&&await E(()=>HALL.keys.size===0));await p.keyboard.up('KeyD');await p.click('#resume');
  const J=()=>E(()=>HALL.G.me.turn);const t0=await J();await p.keyboard.down('ArrowLeft');await until('arrow keys steer too',()=>HALL.INPUT.x===-1);await p.keyboard.up('ArrowLeft')}
// falling: one heart, carried back, running again
await E(()=>{clearInterval(pt);HALL.G.hp=3;const i=Math.floor(HALL.G.me.z/3)+2;for(let k=i;k<i+4;k++)HALL.G.rows[k].c.fill(0)});await until('a fall costs a heart',()=>HALL.G.hp===2);await until('and puts you back',()=>HALL.G.me.float<=0&&HALL.G.me.h>-.3&&HALL.G.me.ground);
await E(()=>{HALL.G.me.bubble=true;const i=Math.floor(HALL.G.me.z/3)+2;for(let k=i;k<i+4;k++)HALL.G.rows[k].c.fill(0)});await until('a bubble saves you',()=>!HALL.G.me.bubble);ok('without losing a heart',await E(()=>HALL.G.hp===2));
await until('back again',()=>HALL.G.me.float<=0&&HALL.G.me.ground);await E(()=>{HALL.G.me.board=6;const i=Math.floor(HALL.G.me.z/3)+2;for(let k=i;k<i+4;k++)HALL.G.rows[k].c.fill(0);window.z0=(i+4)*3});await until('the skateboard rolls over a gap',()=>HALL.G.me.z>z0);ok('without a scratch',await E(()=>HALL.G.hp===2));
await E(()=>{HALL.G.me.board=0;HALL.G.hp=1;const i=Math.floor(HALL.G.me.z/3)+2;for(let k=i;k<i+4;k++)HALL.G.rows[k].c.fill(0)});await until('the last heart ends the run',()=>HALL.G.phase==='over');await p.waitForSelector('#end:not([hidden])');await p.screenshot({path:tag+'-end.jpg',type:'jpeg'});
await p.click('#again');await p.waitForTimeout(300);ok('runs again',await E(()=>HALL.G.phase==='run'&&HALL.G.hp===1&&HALL.G.far<20));
console.log(size,bad?bad+' FAILED':'all passed');await b.close();process.exit(bad?1:0)})()
