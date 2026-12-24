// What only Bake Sale can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/arcade-kit.js"),H=await import("/bake-rules.js");const still=()=>{T.A.bot=()=>{}},go=(own={},n=0)=>{const g=fresh(R.seeded(4));Object.assign(g.own,own);g.n=g.total=n;still();return g};',at=async p=>p.evaluate(()=>T.A.onScreen(0,2.62,.4));
module.exports={page:'bake3d.html',test:'BAKE',name:'Bake Sale',apart:'#bars,#shop',fits:'#bars,#shop,#shop button',
 list:[['tapping the cookie bakes, Space too',kit+'go();run(.1);window.n0=0','T.G.n>=3&&T.G.taps>=3','tap','',async({p,T})=>{const c=await at(p);for(let i=0;i<4;i++){await(T?p.touchscreen.tap(...c):i<2?p.mouse.click(...c):p.keyboard.press('Space'));await p.evaluate(()=>run(.1))}}],
 ['tapping beside the cookie does nothing',kit+'go();run(.1)','T.G.taps===0','','',async({p,T,width,height})=>{const y=height-(width/height<.8?262:12);await(T?p.touchscreen.tap(30,y):p.mouse.click(30,y))}],
 ['a classmate is bought with the button and bakes',kit+'go({},60);run(.1)','T.G.own.pal===1&&T.G.n<41','','',async({press})=>{await press('#buy-pal')}],
 ['the machines bake by themselves',kit+'const g=go({pal:5,oven:3,stand:2,truck:1},20000);run(2);return g.n','T.G.n>20650&&T.G.n<21000','busy'],
 ['a hot oven after quick taps',kit+'const g=go({pal:3,oven:4},900);g.goldIn=99;for(let i=0;i<40&&!g.hot;i++){g.tap();run(.09)}run(.3)','T.G.hot>0','hot'],
 ['a golden cookie is caught',kit+'const g=go({pal:9,oven:4,stand:3},9000);g.goldIn=.01;run(1.2);window.c0=g.caught','T.G.caught===c0+1&&!T.G.gold','','',async({p,T})=>{const s=await p.evaluate(()=>{const o=T.scene.children.find(o=>o.isMesh&&o.visible&&o.material.color.getHexString()==='ffc62e');return T.A.onScreen(o.position.x,o.position.y,o.position.z)});await(T?p.touchscreen.tap(...s):p.mouse.click(...s))}],
 ['mice eat and are chased away',kit+'const g=go({pal:9,oven:9,stand:5,truck:2},60000);g.mouseIn=.01;run(4);const m=g.mice[0];window.a=m.ate;g.shoo(m.id);run(.3);return a','a>1000&&T.G.mice[0].mode==="out"','mouse'],
 ['with everything bought',kit+'const g=go({pin:3,pal:9,oven:9,stand:6,truck:4,robot:4,rocket:3,glove:1},3e6);run(1.5)','T.G.rate()>20000','all'],
 ['ten million cookies win',kit+'const g=go({pin:3,pal:9,oven:9,stand:6,truck:4,robot:4,rocket:3},9.99e6);run(4,()=>g.phase==="win");run(1.6);return[g.phase,g.score]','T.G.won&&T.G.score>4000','won'],
 ['the bell ends it',kit+'const g=go();g.left=.3;run(1)','T.G.phase==="over"&&!T.G.won']],
 card:`T.title=true;T.clock=2.1;T.advance(1/60);view([0,3.1,9.6],[0,2.35,0],30)`};
