// What only Sandbox Dig can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/arcade-kit.js"),H=await import("/dig-rules.js");const bot=(n=3)=>{T.A.bot=H.player(H.SKILL.good,R.seeded(n))},still=()=>{T.A.bot=()=>[0,0]},go=(up={},n=3)=>{const g=fresh(R.seeded(n));Object.assign(g.up,up);g.p.charge=g.full();still();return g},hole=(g,c,to)=>{for(let r=0;r<to;r++){g.cell[r*H.W+c]=0;g.item[r*H.W+c]=null}};';
module.exports={page:'dig3d.html',test:'DIG',name:'Sandbox Dig',apart:'#batt',fits:'#batt',steer:{at:()=>[T.G.p.x,T.G.p.y],wait:1},
 list:[['pulling down digs down and finds things',kit+'const g=go();T.A.bot=()=>[0,1];run(3);return[g.p.y,g.bag]','T.G.p.y>1.5&&T.G.bag.length>0&&T.G.score>0','dig'],
 ['it digs sideways and flies up',kit+'const g=go();hole(g,5,4);g.p.y=3.6;g.p.x=5.5;T.A.bot=()=>[1,0];run(1.6);window.x1=g.p.x;T.A.bot=()=>[g.p.x>5.6?-1:0,-1];run(2.2);return[x1,g.p.y,g.phase]','x1>6.3&&T.G.p.y<1'],
 ['treasure is sold at the top and the workshop opens',kit+'const g=go();hole(g,5,3);g.p.y=2.6;g.away=true;g.bag=["coin","coin","gem"];T.A.bot=()=>[0,g.p.y>-.6?-1:0];run(1.2);T.A.bot=()=>[1,0];run(3,()=>g.phase==="shop");run(1.2);return[g.money,g.phase]','T.G.money===155&&T.G.phase==="shop"&&document.querySelectorAll(".card").length===4','shop'],
 ['a drill is bought','T.A.chosen("drill");T.A.closeCards();T.G.next();run(.3)','T.G.up.drill===1&&T.G.money===115&&T.G.phase==="play"'],
 ['a hard rock stops the drill',kit+'const g=go({drill:3});g.cell[0*H.W+5]=9;T.A.bot=()=>[0,1];run(1.2);return g.p.y','T.G.p.y<0'],
 ['a mole takes one thing',kit+'const g=go({drill:1});hole(g,5,12);g.p.x=5.5;g.p.y=11.6;g.away=true;g.bag=["car","coin"];g.moles.length=0;g.moles.push({x:4,r:11,v:2,has:null,wait:0});run(2,()=>g.moles[0].has);run(.25);return g.bag','T.G.bag.length===1&&T.G.moles[0].has==="coin"','mole'],
 ['an empty battery means a tow home',kit+'const g=go({drill:1});hole(g,5,20);g.p.y=19;g.away=true;g.bag=["coin","coin"];g.p.charge=.5;run(6,()=>g.phase==="shop");run(.6);return[g.empty,g.money]','T.G.empty===1&&T.G.money===30&&T.G.phase==="shop"'],
 ['the clay and the stone',kit+'T.A.closeCards();const g=go({drill:3,battery:3,bag:3,fans:2},5);hole(g,6,26);g.p.x=6.5;g.p.y=25;T.A.bot=()=>[0,1];run(1.4)','T.G.p.y>26','stone'],
 ['the skull is taken along',kit+'const g=go({drill:3,battery:3,bag:3,fans:2});hole(g,7,52);g.p.x=7.5;g.p.y=49;run(3,()=>g.skull);T.A.bot=()=>[0,-1];run(1.1);return g.p.y','T.G.skull==="up"&&T.G.p.y<52','skull'],
 ['bringing it home wins','T.G.p.y=2;run(1);T.A.bot=()=>[1,0];run(4,()=>T.G.phase==="win");run(2.2);return T.G.phase','T.G.won&&T.G.score>2000','won'],
 ['the end of recess ends it',kit+'const g=go();g.left=.3;run(1)','T.G.phase==="over"&&!T.G.won']],
 card:`T.title=true;T.clock=2.1;T.advance(1/60);view([.15,1.05,5.0],[.15,.5,0],30)`};
