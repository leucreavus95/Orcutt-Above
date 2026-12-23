/* Plays every room of Lights Out without a screen, with the real rules, and finds a way out.
   node tools/lights/solve.mjs [room ids]     prints the way out, its length, and whether every bulb can be picked up. The way is kept in tools/lights/ways for the other tests
   Only one student moves at a time, so what it finds also works for one player who switches between the two. */
import fs from'node:fs';import{newRoom,ROOMS,ME}from'../../lights-rules.js';
import{frames}from'./moves.mjs';export{frames};
const DT=1/60;
// one move: walk or jump one way for some time, then stand still until everything is at rest. [side, frames held, frames of jump held, frames before going sideways]
export const MOVES=[];for(const x of[-1,1]){MOVES.push([x,6,0,0],[x,26,0,0],[x,60,0,0],[x,14,20,0],[x,26,24,0],[x,44,26,0],[x,40,26,13])}MOVES.push([0,30,1,0],[0,45,0,0]);
const save=s=>({me:s.me.map(p=>({...p})),cr:s.cr.map(p=>({...p})),mv:s.mv.slice(),pl:s.pl.slice(),sw:s.sw.slice(),got:s.got.slice()}),load=(s,o)=>{for(let i=0;i<2;i++)Object.assign(s.me[i],o.me[i]);s.cr.forEach((c,i)=>Object.assign(c,o.cr[i]));for(const k of['mv','pl','sw','got'])for(let i=0;i<s[k].length;i++)s[k][i]=o[k][i]};
const key=(s,q)=>s.me.map(p=>Math.round(p.x*q)+','+Math.round(p.y*2)).join('|')+'/'+s.cr.map(c=>Math.round(c.x*q)+','+Math.round(c.y*2)).join('|')+'/'+s.sw.join('')+s.mv.map(v=>Math.round(v*4)).join('');
// a place is only worth going on from if two things in it were never seen together before (who stands where, where the crates are, what is open)
const facts=s=>[...s.me.map((p,i)=>'p'+i+Math.round(p.x)+','+Math.round(p.y*2)),...s.cr.map((c,i)=>'c'+i+Math.round(c.x)+','+Math.round(c.y)),'s'+s.sw.join('')+s.mv.map(v=>Math.round(v*2)).join('')];
function fresh(s,had){const l=facts(s);let is=false;for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++){const k=l[a]+'&'+l[b];if(!had.has(k)){had.add(k);is=true}}return is}
// rooms with a crate to carry far are solved in legs: first get the crate there, then go on from that moment
const LEGS={storage:[s=>s.cr[0].y>4.9&&s.cr[0].x<13.4&&s.me.some(p=>p.y>4.9&&p.gr),s=>s.cr[0].y>4.9&&Math.abs(s.cr[0].x-14.5)<.5,s=>s.me.every(p=>p.y>4.9&&p.gr)&&s.pl[1],s=>s.me.every(p=>p.x>20.7&&p.y>4.9)]};
export function solve(def,flip,o={}){const legs=LEGS[def.id];if(!legs)return leg(def,flip,o);let from=null,way=[],f=0,r,got=new Set();for(const goal of[...legs,null]){r=leg(def,flip,{...o,goal,from,quick:true,all:!goal&&o.all,got});way.push(...r.way);f+=r.secs;if(!r.won)break;from=r.end}return{...r,way,secs:f}}
function leg(def,flip=false,{max=60000,all=false,q=1,quick=def.map.includes('C'),goal=null,from=null,got=new Set()}={}){const room=newRoom(def,flip),s=room.s;if(from)load(s,from);const seen=new Set([key(s,q)]),had=new Set(),nodes=[{o:save(s),up:-1,m:null,who:0,f:0}];let won=-1,n=0;
  // the shortest way first, counted in frames; kept in rows by length
  const rows=[[0]];for(let r=0;r<rows.length&&n<max;r++){if(!rows[r])continue;for(let c=0;c<rows[r].length;c++){const at=rows[r][c],N=nodes[at];if(N.f>r*20+19)continue;n++;
    for(let who=0;who<2;who++)for(const m of MOVES){load(s,N.o);let f=0,dead=false,win=false;for(const inp of frames(room,who,m)){f++;if(room.step(DT,inp)&&!goal)win=true;if(s.me[0].out||s.me[1].out){dead=true;break}if(win)break}for(const e of room.ev.splice(0))if(e.k==='bulb')got.add(e.b);if(dead)continue;if(goal&&goal(s))win=true;
      if(win){if(won<0){won=nodes.length;nodes.push({o:save(s),up:at,m,who,f:N.f+f});if(!all)return done()}continue}
      const k=key(s,q);if(seen.has(k))continue;seen.add(k);if(quick&&!fresh(s,had))continue;const i=nodes.length;nodes.push({o:save(s),up:at,m,who,f:N.f+f});(rows[Math.floor((N.f+f)/20)]??=[]).push(i)}if(all&&won>=0&&got.size===room.R.bulbs.length)return done()}}
  return done();
  function done(){const way=[];for(let i=won;i>0;i=nodes[i].up)way.unshift([nodes[i].who,nodes[i].m]);return{won:won>=0,way,secs:won>=0?nodes[won].f/60:0,bulbs:got.size,of:room.R.bulbs.length,missing:room.R.bulbs.map((b,i)=>got.has(i)?0:b).filter(Boolean),states:nodes.length,nodes,end:won>=0?nodes[won].o:null}}}
if(process.argv[1]&&process.argv[1].endsWith('solve.mjs')){const ids=process.argv.slice(2);let bad=0;for(const d of ROOMS)if(!ids.length||ids.includes(d.id)){const t=Date.now(),r=solve(d,false,{all:true}),ok=r.won&&r.bulbs===r.of;if(!ok)bad++;if(r.won)fs.writeFileSync(new URL('./ways/'+d.id+'.json',import.meta.url),JSON.stringify(r.way)+'\n');console.log(ok?'ok  ':'FAIL',d.id.padEnd(10),r.won?`way out ${r.secs.toFixed(0)} s, ${r.way.length} moves`:'NO WAY OUT',`bulbs ${r.bulbs}/${r.of}`,r.missing.length?JSON.stringify(r.missing):'',`${r.states} places, ${((Date.now()-t)/1000).toFixed(1)} s`)}process.exit(bad?1:0)}
