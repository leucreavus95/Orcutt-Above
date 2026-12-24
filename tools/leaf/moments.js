// What only Leaf Day can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/grow-kit.js"),H=await import("/leaf-rules.js");const go=(yard=0,up={})=>{const g=fresh(R.seeded(4),yard);T.A.bot=null;Object.assign(g.up,up);g.windIn=1e9;run(.05);return g},row=(g,x,z,n=20)=>{g.leaves=[];for(let i=0;i<n;i++)g.leaves.push({x:x+(i%5)*.15-.3,z:z+Math.floor(i/5)*.15,vx:0,vz:0,h:0,vh:0,r:i,s:1,c:i%5})},full=g=>{const l=g.leaves.splice(0,g.leaves.length-3);g.in+=l.length};';
module.exports={page:'leaf3d.html',test:'LEAF',name:'Leaf Day',apart:'#goal,#blow',fits:'#goal,.touch #blow',steer:{at:()=>[T.G.x,T.G.z],wait:0},
 list:[['blowing sends leaves to the heap',kit+'const g=go();g.x=0;g.z=5;row(g,0,3.6);window.i0=g.in;run(.05)','T.G.in>i0+8&&T.G.money>8','blow','',async({p,T})=>{if(T){await p.evaluate(()=>{const b=document.getElementById('blow');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:7}));T.G.yaw=Math.PI;run(1.8);b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:7}))})}else{const s=await p.evaluate(()=>T.A.onScreen(0,0,0));await p.mouse.move(...s);await p.mouse.down();await p.evaluate(()=>run(1.8));await p.mouse.up()}}],
 ['Space blows too, and without it leaves stay',kit+'const g=go();g.x=0;g.z=5;row(g,0,3.6);T.G.yaw=Math.PI;run(.5);window.i0=g.in;return i0','i0===0&&T.G.in>5','','mouse',async({p})=>{await p.keyboard.down('Space');await p.evaluate(()=>run(1.8));await p.keyboard.up('Space')}],
 ['trees and benches are solid',kit+'const g=go(1);g.x=4.6;g.z=5.4;T.A.bot=()=>[0,-1,false];run(1.5);T.A.bot=null','T.G.z>3.5'],
 ['a gust of wind moves the leaves',kit+'const g=go(1);row(g,5,0);g.windIn=.01;run(1.4)','T.G.wind&&Math.hypot(T.G.leaves[0].x-4.7,T.G.leaves[0].z)>.4','wind'],
 ['a golden leaf pays more',kit+'const g=go();row(g,0,2.6,1);g.leaves[0].gold=true;g.leaves[0].vz=-6;run(.8)','T.G.money===12&&T.G.score===60'],
 ['helpers rake',kit+'const g=go(2,{help:2});g.start(2);window.i0=g.in;run(9)','T.G.in>i0+5&&T.G.help.length===2','help'],
 ['a clean yard, and the shop',kit+'const g=go();full(g);g.money=300;run(1.4)','T.G.phase==="done"&&T.G.score>200','clean'],
 ['the shop sells gear',kit+'run(4,()=>T.G.phase==="shop");run(.1)','T.G.phase==="shop"','shop'],
 ['a card buys and the next yard starts',kit+'T.G.buy("power");T.G.next();run(.8)','T.G.yard===1&&T.G.up.power===1&&T.G.phase==="play"','yard2'],
 ['the big yard with the best gear',kit+'const g=go(2,{power:2,wide:2,shoes:1,help:2});g.start(2);g.windIn=1e9;T.A.bot=H.player(H.SKILL.good,R.seeded(4));run(12)','T.G.in>120','storm'],
 ['three clean yards win',kit+'const g=go(2);full(g);run(2.4)','T.G.won&&T.G.phase==="done"','won'],
 ['the bell ends it',kit+'const g=go();g.left=.2;run(1)','T.G.phase==="over"&&!T.G.won']],
 card:`const R=await import('/grow-kit.js');T.begin();const g=T.G=T.newGame(R.seeded(3),1);g.heap=.75;g.in=300;Object.assign(g,{x:3.1,z:2.2,yaw:-1.9});T.A.bot=()=>[-.02,-.01,true];for(let i=0;i<34;i++)T.advance(1/60);view([1.3,3.0,9.2],[.55,.75,0],27)`};
