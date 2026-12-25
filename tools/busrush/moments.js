// What only Bus Rush can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/grow-kit.js"),H=await import("/busrush-rules.js");const go=(d=0,up={})=>{const g=fresh(R.seeded(4),d);T.A.bot=null;Object.assign(g.up,up);g.start(d);run(.05);return g},clear=g=>{g.cars=[]},face=(x,z,a)=>{const g=T.G;Object.assign(g,{x,z,a,v:0,vx:0,vz:0})},kid=(i,x,z)=>Object.assign(T.G.kids[i],{x,z,t:1}),still=()=>T.A.bot=()=>[0,0];';
module.exports={page:'busrush3d.html',test:'BUSRUSH',name:'Bus Rush',apart:'#goal,#seat',fits:'#goal,#seat',steer:{at:()=>[T.G.x,T.G.z],wait:0},
 list:[['the pointer drives the bus',kit+'const g=go();clear(g);face(-6,0,1.57);run(.3);window.x0=g.x','T.G.x>x0+2','drive','mouse',async({p})=>{const s=await p.evaluate(()=>T.A.onScreen(3,0,0));await p.mouse.move(...s);await p.mouse.down();await p.evaluate(()=>run(1));await p.mouse.up()}],
 ['a classmate gets on',kit+'const g=go();clear(g);still();face(-8,6,0);kid(0,-11.6,5);window.s0=g.kids[0].id;run(.2)','T.G.on.length===1&&!T.G.kids.some(k=>k.id===s0)&&T.G.kids.length===4','on'],
 ['a full bus takes nobody else',kit+'const g=go();clear(g);still();g.on=[0,1,2,3];face(-8,6,0);kid(0,-11.6,5);run(.3)','T.G.on.length===4'],
 ['the school pays, a full bus pays more',kit+'const g=go();clear(g);g.on=[0,1,2,3];face(-5,0,1.57);T.A.bot=()=>[1,0];run(1.1);T.A.bot=null','T.G.done===4&&T.G.on.length===0&&T.G.money===52&&T.G.score>=365','school'],
 ['a car bumps the bus',kit+'const g=go();still();g.kids=[];const c=g.cars[0];g.cars=[c];run(.1);face(c.x-2.6,c.z,1.57);g.v=9;g.vx=9;c.v=.01;run(.25);window.sp=g.spin','sp>0','bump'],
 ['then it drives on',kit+'T.A.bot=()=>[-1,0];run(2)','T.G.spin===0&&T.G.v>4'],
 ['houses stop the bus',kit+'const g=go();clear(g);g.kids=[];face(-8,8,1.57);T.A.bot=()=>[1,0];run(1.6);T.A.bot=null','T.G.x<-5.6'],
 ['the super horn sends cars aside',kit+'const g=go(0,{horn:1});still();const c=g.cars[0];g.cars=[c];run(.1);face(c.x+c.d*6,c.z,0);run(.8);window.c=c','c.off>.5','horn'],
 ['the mini bus brings classmates too',kit+'const g=go(0,{mini:1});clear(g);still();face(24,16,0);run(24)','T.G.done>0','mini'],
 ['in time, then the garage',kit+'const g=go();clear(g);g.done=8;g.money=300;g.on=[0,1];face(-4,0,1.57);T.A.bot=()=>[1,0];run(1.4)','T.G.phase==="done"','done'],
 ['the garage sells',kit+'T.A.bot=null;run(4,()=>T.G.phase==="shop");run(.1)','T.G.phase==="shop"','shop'],
 ['a card buys and Tuesday starts',kit+'T.G.buy("seats");T.G.next();run(.8)','T.G.day===1&&T.G.cap()===6&&T.G.phase==="play"'],
 ['Wednesday with everything',kit+'const g=go(2,{seats:2,turbo:2,tires:1,horn:1,mini:1});g.on=[0,1,2,3,4,0,1];T.A.bot=H.player(H.SKILL.good,R.seeded(4));run(3.4);T.A.bot=null','T.G.phase==="play"','day3'],
 ['three mornings win',kit+'const g=go(2);clear(g);g.done=12;g.on=[0,1];face(-4,0,1.57);T.A.bot=()=>g.phase==="play"?[1,0]:[0,0];run(3.4)','T.G.won&&T.G.phase==="done"','won'],
 ['the bell ends it',kit+'const g=go();clear(g);still();g.left=.4;run(2.6)','T.G.phase==="over"&&!T.G.won']],
 card:`const R=await import('/grow-kit.js');T.begin();const g=T.G=T.newGame(R.seeded(5));const r=T.R.render;T.R.render=()=>{};Object.assign(g,{x:3,z:.6,a:1.1,v:9,vx:8,vz:3,on:[0,1,2]});g.cars=[];Object.assign(g.kids[0],{x:5.2,z:-3.9,t:1});T.A.bot=()=>[.9,.4];for(let i=0;i<4;i++)T.advance(1/60);T.R.render=r;T.advance(1/60);view([10.2,4.2,8.6],[2.6,1.5,-1.4],36)`};
