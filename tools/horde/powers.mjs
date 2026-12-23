/* Checks that throwing needs a click and that every powerup of Homework Horde does what its card says: node tools/horde/powers.mjs */
import {newGame,ME,UPGRADES,FOES} from '../../horde-rules.js';
let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
// a quiet mat: enemies [x, z, hp] that stand still, and one far away that keeps the wave going
function set(up,foes=[]){const G=newGame(()=>.5);G.start();G.queue.length=0;Object.assign(G.up,up);G.foes=[...foes,[-13,-9,1e6]].map(([x,z,hp=1e6],i)=>({id:1000+i,k:'book',F:{...FOES.book,stars:0},x,z,hp,max:hp,speed:0,r:.5,kx:0,kz:0,face:0,hurt:0,age:0,ph:0,act:null,at:0,wait:9,inside:true,tick:0}));G.seen=[];
  G.run=(s,I={})=>{for(let i=0;i<Math.round(s*60);i++){G.step(1/60,{...I,roll:I.roll&&i===0,tap:I.tap&&i===0});G.seen.push(...G.events.splice(0))}return G};G.n=k=>G.seen.filter(e=>e.k===k).length;G.lost=i=>{const f=G.foes.find(f=>f.id===1000+i);return f?f.max-f.hp:Infinity};return G}
const R={aim:0,fire:true};let G;
ok('no click, no throw, even next to an enemy',set({},[[3,0]]).run(3,{aim:0}).n('throw')===0);
ok('one click, one throw',set({},[[3,0]]).run(2,{aim:0,tap:true}).n('throw')===1);
G=set({},[[5,0]]).run(4,R);ok(`holding throws every ${ME.every} s (${G.n('throw')} in 4 s)`,Math.abs(G.n('throw')-4/ME.every)<=1.5);
ok('fast clicking is not faster',(()=>{const g=set({});for(let i=0;i<40;i++)g.run(.1,{aim:0,tap:true});return g.n('throw')<=G.n('throw')+1})());
ok('an airplane beside the enemy misses',set({},[[5,2]]).run(2,R).lost(0)===0);
G=set({}).run(.02,{roll:true,mx:1}).run(ME.rollTime+ME.rollWait-.1,{roll:true,mx:1});ok('dodge waits',G.n('roll')===1);G.run(.2);G.run(.1,{roll:true,mx:1});ok('dodge comes back',G.n('roll')===2);
ok('volley',set({volley:1}).run(.45,R).shots.length===2);
ok('back',set({back:1},[[-4,0]]).run(3,R).lost(0)>0);
ok('pierce',set({pierce:1},[[3,0],[5,0]]).run(1.5,R).lost(1)>0&&set({},[[3,0],[5,0]]).run(1.5,R).lost(1)===0);
ok('boom',(()=>{const f=[[3,0],[6,0]],a=set({boom:1,pierce:1},f).run(.5,{aim:0,tap:true}).run(3,{aim:0});return a.lost(0)===2})());
ok('bounce',set({bounce:1},[[3,0],[4,3]]).run(1.5,R).lost(1)>0);
G=set({soda:1},[[3,0],[4,1.4]]).run(3.2,R);ok('soda',G.n('soda')===1&&G.lost(1)>0);
G=set({snow:1},[[2,0],[0,2]]).run(2.2);ok('snow',G.n('snow')===1&&G.foes[0].ice>0);G.me.x=G.foes[0].x;G.me.z=G.foes[0].z;const hp=G.hp;G.run(.3);ok('a frozen enemy does not hurt',G.hp===hp);
ok('crane',set({crane:2},[[4,0],[0,4]]).run(6).lost(0)>0);
G=set({bash:1},[[2,0]]).run(.5,{roll:true,mx:1});ok('bash',G.n('bash')===1&&G.lost(0)>=4);
G=set({bubble:1},[[.3,0]]).run(.1);ok('bubble blocks the first hit',G.n('pop')===1&&G.hp===ME.hearts);G.run(1.2);ok('and not the second',G.hp===ME.hearts-1);
ok('pencils',set({pencils:1},[[2.1,0]]).run(3).lost(0)>0);ok('chalk',set({chalk:1},[[4,0]]).run(3).lost(0)>0);ok('glue',set({glue:1}).run(2,{mx:1}).glue.length>0);ok('beam',set({beam:1},[[3,0],[8,0]]).run(2.2,R).lost(1)>0);
G=set({});G.phase='pick';G.choices=['lunch'];G.choose(0);ok('lunch',G.most===ME.hearts+1&&G.hp===ME.hearts+1);
ok('no card talks about percent',Object.values(UPGRADES).every(u=>!/%/.test(u.d+(u.m||''))));
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
