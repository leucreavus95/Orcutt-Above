/* The two promises of Cart Drift: with pencil rails nobody falls, and the library card never puts the cart back in front of a zigzag, a jump, a ruler or paint.
   node tools/drift/safe.mjs [seconds]        careless players ride with rails, and players who let go are put back again and again */
import {newGame} from '../../drift-rules.js';import {think,rand} from './bot.mjs';
const T=(+process.argv[2]||20)*500;let t0=Date.now(),rides=0,falls=0,saves=0,bad=0,points=0;
for(let s=1;Date.now()-t0<T;s++){const r=rand(s),G=newGame(r,{pow:60}),Q={K:{late:0}};let I={hold:false},f=0,on=false;G.start();
  while(G.phase==='run'&&G.far<1500&&G.t<150){const rails=G.power.rails>0;if(f++%3===0)I=rails?{hold:s%3===0?false:s%3===1?true:r()<.5}:G.mode==='ride'?think(G,Q):I;G.cards=1;if(!rails&&f%600===0)G.power.rails=7;if(rails&&!on)rides++;on=rails;G.step(1/60,I);for(const e of G.events.splice(0))if(e.k==='fell'&&G.power.rails>0)falls++}}
t0=Date.now();
for(let s=1;Date.now()-t0<T;s++){const r=rand(s),G=newGame(r,{}),Q={K:{late:0}};let I={hold:false},f=0,stop=80+r()*1700;G.start();
  while(G.phase==='run'&&G.t<200){G.cards=1;if(f++%3===0&&G.mode==='ride')I=G.far>stop?{hold:false}:think(G,Q);const was=G.score;G.step(1/60,I);if(!G.events.splice(0).some(e=>e.k==='back')||G.far<stop)continue;
    const p=G.at,l=[p,...G.pieces.filter(q=>q.n===p.n+1)];saves++;if(/zig|jump|bridge|wet/.test(p.part)||l.length<2||l.some(q=>q.part==='zig'))bad++;if(G.score>was+1)points++;break}}
console.log(falls?'FAIL':'ok  ','rides with rails',rides,'falls',falls);console.log(bad?'FAIL':'ok  ','put back',saves,'in a bad place',bad);console.log(points?'FAIL':'ok  ','points for skipped metres',points);process.exit(falls||bad||points?1:0)
