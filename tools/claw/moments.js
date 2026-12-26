// What only Treasure Claw can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/grow-kit.js"),H=await import("/claw-rules.js");const go=(day=0,up={})=>{const g=fresh(R.seeded(4));T.A.bot=null;if(day){g.day=day;g.start()}Object.assign(g.up,up);run(.05);return g},only=(g,k,x=0,y=4)=>{g.items=[];const o=g.add(k,x,y);g.add("rock1",3,6);g.ph=0;g.a=0;return o};';
module.exports={page:'claw3d.html',test:'CLAW',name:'Treasure Claw',apart:'#goal,#fizz:not([hidden])',fits:'#goal,#fizz:not([hidden])',
 list:[['a tap sends the claw down',kit+'go();run(.4)','T.G.phase==="dive"','dive','',async({p,T,width,height})=>{await(T?p.touchscreen.tap(width/2,height*.6):p.mouse.click(width/2,height*.6));await p.evaluate(()=>run(.1))}],
 ['Space sends it down too',kit+'go();run(.4)','T.G.phase==="dive"','','mouse',async({p})=>{await p.keyboard.press('Space');await p.evaluate(()=>run(.1))}],
 ['gold is pulled up and pays',kit+'const g=go();only(g,"gold2");g.dive();run(6,()=>g.phase==="swing"&&g.grabs)','T.G.today===140&&T.G.score===140','gold'],
 ['a big rock is slower than a small nugget',kit+'const f=k=>{const g=go();only(g,k,0,5);g.dive();const a=g.t;run(20,()=>g.grabs);return g.t-a};window.a=f("gold1");window.b=f("rock2");return[a,b]','b>a*2.4'],
 ['a stronger motor is faster',kit+'const f=u=>{const g=go(0,{motor:u});only(g,"gold3",0,5);g.dive();const a=g.t;run(20,()=>g.grabs);return g.t-a};window.a=f(0);window.b=f(2);return[a,b]','a>b*1.8'],
 ['a fizzy soda pushes the rock away',kit+'const g=go(0,{fizz:3});only(g,"rock2",0,4);g.dive();run(4,()=>g.held);run(.2)','T.G.up.fizz===2&&!T.G.held','bomb','',async({press})=>{await press('#fizz');}],
 ['a soda barrel blows its neighbors away',kit+'const g=go();only(g,"barrel",0,4);g.add("gold2",1.2,4);g.add("gold1",-.9,4.6);g.add("gold1",4,6.6);g.dive();run(2,()=>g.phase==="wind");run(.15)','T.G.items.length===2&&T.G.phase==="wind"','barrel'],
 ['a jellyfish stops the claw for a moment',kit+'const g=go(2);only(g,"jelly",0,3).ph=0;g.dive();run(2,()=>g.stun>0);run(.3)','T.G.stun>.5&&!T.G.held','jelly'],
 ['rocks pay after the museum, and the claw is bigger',kit+'const g=go(3,{rocks:1,wide:1,motor:2});only(g,"rock1",0,4);g.dive();run(8,()=>g.grabs)','T.G.today===150'],
 ['day four, full of treasure',kit+'const g=go(3,{motor:2,wide:1,fizz:3});T.A.bot=H.player(H.SKILL.good,R.seeded(3));run(6);run(9,()=>g.held)','T.G.items.length>8','full'],
 ['the shop opens after a good day',kit+'const g=go();g.today=960;g.money=960;g.left=.2;run(4,()=>g.phase==="shop");run(.1)','T.G.phase==="shop"','shop'],
 ['a card buys, and the next day starts',kit+'T.G.buy("motor");T.G.next();run(.6)','T.G.day===1&&T.G.up.motor===1&&T.G.money===560','day2'],
 ['four good days win',kit+'const g=go(3);g.today=4800;g.left=.2;run(1.6)','T.G.won&&T.G.phase==="done"','won'],
 ['too little money ends it',kit+'const g=go();g.left=.3;run(1)','T.G.phase==="over"&&!T.G.won']],
 card:`const H=await import('/claw-rules.js'),R=await import('/grow-kit.js');T.begin();const g=T.G=T.newGame(R.seeded(9));g.day=3;g.start();g.up.motor=1;const o=g.items.find(o=>o.k==='gold3');g.items.splice(g.items.indexOf(o),1);g.held=o;g.phase='wind';g.a=-.5;g.len=2.6;T.advance(1/60);view([0,-.6,22.5],[0,-.85,0],20)`};
