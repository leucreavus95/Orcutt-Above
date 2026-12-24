/* What play.js, site.js and card.js need to know about each small puzzle game */
const KEYS={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'},SWIPE={left:[-70,0],right:[70,0],up:[0,-70],down:[0,70]};
module.exports={
roll:{win:'ROLL',name:'Locker Roll',powers:['clock','map','tape'],all:['glue','map','tape','slow','gold'],
  async play({p,E,ok,T,drag,wait,shot,width,height}){const{solve}=await import('../../roll-rules.js'),next=()=>E(()=>{const G=T.G;return{tiles:[...G.room.tiles],start:G.room.start,hole:G.room.hole,s:G.s,open:G.open}}).then(r=>solve({tiles:new Map(r.tiles),start:r.start,hole:r.hole},r.s,r.open)[0]);
    const move=async d=>{const m=await E(()=>T.G.moves);if(T){const[a,b]=SWIPE[d];await drag(width/2,height/2,width/2+a,height/2+b)}else await p.keyboard.press(KEYS[d]);await wait(60);ok(`${T?'swipe':'key'} ${d} tips the locker`,await E(m=>T.G.moves===m+1&&T.G.dir,m)===d);await wait(380)};
    await shot('play');for(let i=0;i<12&&await E(()=>T.G.n===0&&T.G.mode==='still');i++)await move(await next());await wait(300);await shot('done');await wait(2200);ok('room 2 begins, with points',await E(()=>T.G.n===1&&T.G.score>=100&&T.G.mode==='still'),await E(()=>[T.G.n,T.G.score,T.G.mode]));
    if(!T){const d=await next(),[x,y]=await E(()=>{const s=T.G.s;return T.onScreen(s.x,1,s.z)}),[a,b]=SWIPE[d];await drag(x+a*1.5,y+b*1.5);await wait(80);ok('a click beside it tips it that way',await E(()=>T.G.moves===1&&T.G.dir)===d);await wait(300)}
    // over the edge
    const n=await E(()=>T.G.falls);for(let i=0;i<12&&await E(n=>T.G.falls===n,n);i++){if(T)await drag(width/2,height/2,width/2,height/2+80);else await p.keyboard.press('ArrowDown');await wait(300)}await wait(150);await shot('fall');await wait(1700);ok('a fall starts the room again',await E(()=>T.G.mode==='still'&&T.G.s===T.G.room.start&&T.G.falls>0),await E(()=>[T.G.mode,T.G.falls]))},
  card:'T.begin();T.G.n=3;T.G.enter();run(1.5);const w=T.G.room.at;T.G.roll(["right","left","down","up"].find(d=>{const q={right:[1,0,2,0],left:[-1,0,-2,0],down:[0,1,0,2],up:[0,-1,0,-2]}[d],s=T.G.s,t=T.G.room.tiles;return t.has((s.x+q[0])+","+(s.z+q[1]))&&t.has((s.x+q[2])+","+(s.z+q[3]))}));run(.1);const c=T.G.s;T.zoom(15,(c.x+w[0])/2,1.1,(c.z+w[1])/2)'}
};
