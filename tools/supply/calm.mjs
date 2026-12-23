/* Does the pile behave? Plays 40 drops, then waits: nothing may jitter, sink into something else or leave the backpack. node tools/supply/calm.mjs */
import {newGame,ITEMS,WIDE} from '../../supply-rules.js';
import {play} from './bot.mjs';
let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
let frames=0,deep=0,longest=0,held=new Map();for(let s=1;s<7;s++)play('middle',s+50,G=>{const now=new Set();for(const b of G.items)for(const c of G.items)if(c.id>b.id){const o=(b.r+c.r-Math.hypot(b.x-c.x,b.y-c.y))/Math.min(b.r,c.r);if(b.age>.5&&c.age>.5){frames++;if(o>.15){deep++;const k=b.id*1e5+c.id;now.add(k);held.set(k,(held.get(k)||0)+1/60);longest=Math.max(longest,held.get(k))}}}for(const k of held.keys())if(!now.has(k))held.delete(k)});
ok('things stay out of each other',longest<.35,`deeper than 15% for at most ${longest.toFixed(2)} s, ${(deep/frames*100).toFixed(3)}% of pairs`);
let worst=0,sink=0;for(let s=1;s<7;s++){let i=s;const G=newGame(()=>((i=(i*16807)%2147483647)/2147483647));for(let k=0;k<30;k++){G.cool=0;G.move(Math.sin(k*2.4+s)*1.1);G.drop();for(let f=0;f<60;f++)G.step()}for(let f=0;f<240&&G.phase==='play';f++){G.fuse=9;G.step()}const at=G.items.map(b=>[b.x,b.y]);for(let f=0;f<120&&G.phase==='play';f++){G.fuse=9;G.step()};G.items.forEach((b,j)=>at[j]&&(worst=Math.max(worst,Math.hypot(b.x-at[j][0],b.y-at[j][1]))));for(const b of G.items)sink=Math.max(sink,b.r-b.y,Math.abs(b.x)+b.r-WIDE/2)}
ok('a pile comes to rest',worst<.02,`moved ${(worst*1000).toFixed(1)} mm in 2 s`);ok('nothing sinks into the backpack',sink<.02,`${(sink*1000).toFixed(1)} mm`);
process.exit(bad?1:0)
