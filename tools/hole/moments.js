// What only Bottomless Backpack can do, for tools/kit/play.js, site.js and card.js
const bot='const{seeded}=await import("/arcade-kit.js");const H=await import("/hole-rules.js");T.A.bot=H.player(H.SKILL.middle);';
module.exports={page:'hole3d.html',test:'HOLE',name:'Bottomless Backpack',apart:'#dash',fits:'#dash:not([hidden])',steer:{at:()=>[T.G.me.x,T.G.me.z],wait:3},
 list:[['small things fall in and the hole grows',bot.replace('middle)','middle,seeded(4))')+'fresh(seeded(4));const r=T.G.me.R;run(14);window.r0=r;return[r,T.G.me.R,T.G.eaten]','T.G.me.R>r0*1.3&&T.G.eaten>10&&T.G.score>0','play'],
 ['too big things only wobble','T.A.bot=()=>[0,-1];const g=fresh();g.me.x=g.goal.x;g.me.z=g.goal.z+1.5;run(2.2)','!T.G.goal.gone','toobig'],
 ['the big thing ends the place, and three powers fit','T.A.bot=()=>[0,-1];const g=fresh();g.feed(g.me,1e5);g.me.x=g.goal.x;g.me.z=g.goal.z+2.6;run(6,()=>g.phase==="pick")','T.G.phase==="pick"&&T.G.goal.gone&&document.querySelectorAll(".card").length===3','pick'],
 ['a picked power goes along to the cafeteria','T.G.perks.x=0;T.A.chosen(T.G.offer[0]);run(1)','T.G.at===1&&Object.keys(T.G.perks).length===2&&document.getElementById("pick").hidden'],
 ['a bigger rival swallows you, and you come back','T.A.bot=()=>[0,0];const g=fresh(Math.random,{at:1});run(2);const r=g.rivals[0];g.feed(r,3000);r.x=g.me.x+2.5;r.z=g.me.z;window.saw=0;run(3,()=>g.me.out>0);saw=g.me.out;run(3.4);return[saw,g.me.out]','saw>0&&T.G.me.out<=0&&T.G.phase==="play"','rival'],
 ['you swallow a smaller rival','T.A.bot=()=>[1,0];const g=fresh(Math.random,{at:1});g.feed(g.me,1500);run(1.8);const r=g.rivals[0];r.x=g.me.x+1.6;r.z=g.me.z;window.s0=g.score;run(1,()=>r.out>0)','T.G.rivals[0].out>0&&T.G.score>=s0+100'],
 ['all powers in the schoolyard',bot+'const g=fresh(Math.random,{at:2});Object.assign(g.perks,{magnet:1,dash:1,pocket:1,clock:1,start:1,gold:1});g.enter();run(16);return g.me.R','T.G.at===2&&!!T.G.pocket&&!document.getElementById("dash").hidden','yard'],
 ['the button shoots forward','T.A.bot=()=>[1,0];T.G.me.x=-3;run(.3);T.G.cool=0;run(.05);document.getElementById("dash").click();','T.G.cool>2'],
 ['swallowing the bus wins','T.A.bot=()=>[0,-1];const g=fresh(Math.random,{at:2});g.feed(g.me,1e5);g.rivals.length=0;g.me.x=g.goal.x;g.me.z=g.goal.z+4;run(8,()=>g.phase==="over")','T.G.won&&T.G.phase==="over"','won']],
 card:`T.title=true;T.clock=2.3;T.advance(1/60);T.G.things.length;view([-.1,1.75,6.3],[-.1,.85,2.4],33)`};
