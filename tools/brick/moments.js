// What only Brick Club can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/grow-kit.js"),H=await import("/brick-rules.js");const go=(own={},wall=0)=>{const g=fresh(R.seeded(4));T.A.bot=null;Object.assign(g.own,own);if(wall)g.load(wall);g.drop=0;run(.02);return g},put=(g,o)=>Object.assign(g.balls[0],{tired:false,burn:0},o);';
module.exports={page:'brick3d.html',test:'BRICK',name:'Brick Club',apart:'#shop',fits:'#shop,#shop button',
 list:[['you follow the pointer',kit+'go();run(.05)','T.G.x>1.2','','',async({p,T})=>{const s=await p.evaluate(()=>T.A.onScreen(2.2,2.5,0));if(T)await p.touchscreen.tap(...s);else await p.mouse.move(...s);await p.evaluate(()=>run(.5))}],
 ['the keys move you too',kit+'go();run(.05)','T.G.x<-1','','mouse',async({p})=>{await p.keyboard.down('KeyA');await p.evaluate(()=>run(.3));await p.keyboard.up('KeyA')}],
 ['a ball on the trampoline burns',kit+'const g=go();put(g,{x:.3,y:3,vx:0,vy:-7});run(.35)','T.G.balls[0].burn>0&&T.G.balls[0].vy>0&&T.G.streak===1','burn'],
 ['a ball on the floor gets tired',kit+'const g=go();put(g,{x:-3,y:1.2,vx:0,vy:-7});run(.4)','T.G.balls[0].tired&&T.G.balls[0].burn===0'],
 ['a burning ball breaks bricks and pays',kit+'const g=go();window.n0=g.bricks.length;put(g,{x:0,y:3,vx:0,vy:-7});run(2.6)','T.G.bricks.length<n0&&T.G.money>=1&&T.G.score>9'],
 ['buying a ball with its button',kit+'const g=go();g.money=20;run(.05)','T.G.own.tennis===2&&T.G.balls.length===2&&T.G.money<20','','',async({press})=>{await press('#buy-tennis')}],
 ['a gift is caught and makes everything fast',kit+'const g=go();g.balls=[];g.gifts.push({id:99,x:.2,y:4,v:0});run(1.6,()=>g.rush>0);run(.1)','T.G.rush>6&&T.G.score>=50','gift'],
 ['a soda brick shakes its neighbors',kit+'const g=go();const b=g.bricks.find(b=>b.r===1&&Math.abs(b.x)<1);b.kind="soda";b.hp=1;window.n0=g.bricks.length;put(g,{x:b.x,y:b.y-.6,vx:0,vy:7,burn:4});run(.2)','T.G.bricks.length<n0-3','soda'],
 ['the next wall comes down',kit+'const g=go();g.bricks=g.bricks.slice(0,1);g.bricks[0].hp=1;run(5,()=>g.wall===1);run(1.2)','T.G.wall===1&&T.G.drop===0','next'],
 ['with everything bought',kit+'const g=go({tennis:9,basket:7,puck:6,party:5,tramp:4,gym:3},8);for(let i=0;i<8;i++)g.add("tennis");for(let i=0;i<7;i++)g.add("basket");for(let i=0;i<6;i++)g.add("puck");for(let i=0;i<5;i++)g.add("party");g.money=4e6;T.A.bot=H.player(H.SKILL.good,R.seeded(3));run(3.5)','T.G.balls.length>=27','all'],
 ['ten walls win',kit+'const g=go({},9);g.bricks=g.bricks.slice(0,1);g.bricks[0].hp=1;run(6,()=>g.phase==="win");run(1)','T.G.won&&T.G.phase==="win"','won'],
 ['the bell ends it',kit+'const g=go();g.left=.2;run(1)','T.G.phase==="over"&&!T.G.won']],
 card:`const H=await import('/brick-rules.js'),R=await import('/grow-kit.js');T.begin();const g=T.G=T.newGame(R.seeded(5));Object.assign(g.own,{tramp:2,gym:1});g.load(6);g.drop=0;for(const k of ['basket','basket','puck','party','party','tennis'])g.add(k);T.A.bot=H.player(H.SKILL.good,R.seeded(4));const rd=T.R.render;T.R.render=()=>{};for(let i=0;i<330;i++)T.advance(1/60);T.R.render=rd;T.camera.clearViewOffset();view([0,4.6,18.5],[0,5.0,0],30)`};
