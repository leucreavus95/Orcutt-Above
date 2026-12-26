// What only Paper Route can do, for tools/kit/play.js, site.js and card.js
const kit='const R=await import("/grow-kit.js"),H=await import("/flap-rules.js");T.auto=null;const bot=(s=5)=>{T.auto=H.player(H.SKILL.good,R.seeded(s))},go=(s=3)=>fresh(R.seeded(s)),day=(g,d,...f)=>{g.day=d-1;g.phase="pick";g.offer=[f[0]||"small"];for(const k of f)g.folds.add(k);g.choose(g.offer[0]);run(.1)};';
module.exports={page:'flap3d.html',test:'FLAP',name:'Paper Route',apart:'#way:not([hidden])',fits:'#way:not([hidden])',
 list:[['Space or a tap lifts the plane',kit+'go();run(.5)','T.G.phase==="fly"&&T.G.flaps===1&&T.G.vy>0','wait',null,async({p,T,width,height})=>{await(T?p.touchscreen.tap(width*.4,height*.4):p.keyboard.press('Space'));await p.waitForTimeout(80)}],
 ['a good player gets through the first gates',kit+'const g=go();bot();run(8);return[g.passed,g.score,g.hearts]','T.G.passed>2&&T.G.score>20&&T.G.hearts===3','monday'],
 ['a crash costs a heart and clears the gate',kit+'const g=go();g.flap();run(3,()=>{g.y=9.4;g.vy=0;return g.hearts<3});run(.2);return g.hearts','T.G.hearts===2&&T.G.gates.some(g=>g.dead)','crash'],
 ['doing nothing ends the game',kit+'const g=go();g.flap();run(20,()=>g.phase==="over");return g.score','T.G.phase==="over"'],
 ['the mailbox ends the day',kit+'const g=go();bot();run(60,()=>g.phase==="home");run(1.6);return[g.phase,g.passed]','T.G.phase==="home"','home'],
 ['a fold is picked from three cards','run(3,()=>T.G.phase==="pick")','T.G.phase==="pick"&&document.querySelectorAll(".card").length===3','pick'],
 ['Tuesday starts with it','T.auto=null;window.k=T.G.offer[0];T.A.chosen(k);run(.3)','T.G.day===1&&T.G.phase==="wait"&&!T.A.picking()'],
 ['Tuesday',kit+'const g=go(4);day(g,1,"nose","magnet");bot();run(7);return g.hearts','T.G.day===1','tuesday'],
 ['Wednesday',kit+'const g=go(6);day(g,2,"small","buddy");bot();run(6)','T.G.day===2','wednesday'],
 ['Thursday',kit+'const g=go(8);day(g,3,"spike","buddy","magnet");g.charge=9;bot();run(6)','T.G.day===3','thursday'],
 ['Friday',kit+'const g=go(9);day(g,4,"chute","nose");bot();run(2,()=>g.vy<-3)','T.G.day===4','friday'],
 ['the weekend',kit+'const g=go(12);day(g,5,"chute","buddy","spike","nose");bot();run(6)','T.G.day===5&&document.getElementById("way").hidden','weekend'],
 ['an eraser nose saves a heart',kit+'const g=go();day(g,1,"nose");g.flap();run(3,()=>{g.y=9.4;g.vy=0;return g.nose===0});return[g.hearts,g.nose]','T.G.hearts===3&&T.G.nose===0'],
 ['a sharp nose smashes a gate',kit+'const g=go();day(g,1,"spike");g.charge=9;g.flap();run(3,()=>{g.y=9.4;g.vy=0;return g.gates.some(q=>q.dead)});run(.05);return[g.hearts,g.charge]','T.G.hearts===3&&T.G.gates.some(g=>g.dead)','smash']],
 card:`const R=await import("/grow-kit.js");const g=T.newGame(R.seeded(3));T.G=g;T.auto=null;g.flap();run(.1);const q=g.gates[1];g.x=q.x-3.1;g.y=(g.hole(q)[0]+g.hole(q)[1])/2-.25;g.vy=1;g.mail=[1.2,2.6,4,5.4].map((d,i)=>({x:g.x+1.6+d,y:g.y+.1+Math.sin(i)*.35,gold:i===3,id:i}));run(.06);T.A.G.flap();run(.1);const y=(g.hole(q)[0]+g.hole(q)[1])/2;view([g.x+.4,y+.7,9.3],[g.x+2.3,y,0],38)`};
