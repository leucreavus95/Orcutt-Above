/* Checks the moves and powerups of Hallway Run in a plain hallway: node tools/hall/powers.mjs */
import {newGame,THINGS,POWERS,ME,ROW,HOLE,TILE,LOOSE,MAT,SLICK} from '../../hall-rules.js';
let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
// rows: {row: kind}; the rest is solid
function set(rows={},me={}){const G=newGame(()=>.5);G.start();G.hp=3;G.things.length=G.drops.length=0;for(const r of G.rows)r.c.fill(TILE);for(const i in rows)G.rows[i].c.fill(rows[i]);Object.assign(G.me,me);G.seen=[];
  G.go=(s,I={})=>{let first=true;for(let i=0;i<s*60;i++){G.step(1/60,{x:0,hold:false,...I,tap:!!I.tap&&first});first=false;G.seen.push(...G.events.splice(0))}return G};G.n=k=>G.seen.filter(e=>e.k===k).length;return G}
const thing=(G,k,z,x=0,s=0)=>G.things.push({id:9999,k,T:THINGS[k],z,s,x,h:0,v:0});const top=(G,s,I)=>{let h=0;for(let i=0;i<s*60;i++){G.go(1/60,{...I,tap:I.tap&&i===0});h=Math.max(h,G.me.h)}return h};
const tall=top(set(),1,{tap:true,hold:true}),small=top(set(),1,{tap:true});ok('holding jumps higher than a tap',tall>small+.4,`${tall.toFixed(2)} and ${small.toFixed(2)} m`);
ok('no second jump without spring shoes',set().go(.3,{tap:true,hold:true}).go(.1,{tap:true,hold:true}).n('spring')===0);
{const G=set({},{springs:9}).go(.3,{tap:true,hold:true}).go(.1,{tap:true,hold:true});ok('spring shoes: one more jump, only one',G.n('spring')===1&&G.go(.1,{tap:true,hold:true}).n('spring')===1)}
{const a=set().go(.35,{tap:true,hold:true}).go(.6,{hold:true}),b=set({},{wings:9}).go(.35,{tap:true,hold:true}).go(.6,{hold:true});ok('wings glide while jump is held',a.me.ground&&!b.me.ground&&b.me.h>.4)}
ok('wings do nothing when jump is let go',set({},{wings:9}).go(.35,{tap:true,hold:true}).go(.6).me.ground);
{const G=set({4:MAT});ok('a mat bounces you by itself, higher than a jump',top(G,2,{})>tall+1&&G.n('bounce')===1)}
{const G=set({5:LOOSE}).go(3);ok('a taped tile drops out',G.n('loose')===1&&G.hp===2)}
{const G=set({5:LOOSE});G.go(.95).go(.9,{tap:true,hold:true});ok('and can be jumped',G.hp===3)}
{const G=set();thing(G,'books',12);G.go(1.8);ok('bumping into books costs a heart',G.hp===2&&G.n('smash')===1)}
{const G=set();thing(G,'books',10.5);G.go(.45).go(.9,{tap:true,hold:true});ok('books can be jumped',G.hp===3)}
{const G=set();thing(G,'vending',10.5);G.go(.45).go(.9,{tap:true,hold:true});ok('a vending machine cannot',G.hp===2)}
{const G=set({},{board:5});thing(G,'vending',10.5);G.go(1.2);ok('the skateboard smashes it',G.hp===3&&G.n('smash')===1)}
{const G=set({4:HOLE,5:HOLE,6:HOLE},{board:1.2});G.go(3);ok('the skateboard never runs out over a hole',G.hp===3&&G.n('done')===1&&G.me.z>21)}
{const G=set();G.hp=1;G.stars=99;G.drops.push({id:1,k:'star',z:8,s:0,x:0,h:.9});G.go(1);ok('the 100th star gives a life',G.stars===100&&G.hp===2)}
{const a=set().go(1),b=set();b.stars=50;b.go(1);ok('stars make you faster',b.me.top>a.me.top+2.5)}
{const a=set({},{}).go(.2,{x:1}).go(.15,{x:-1}),b=set({1:SLICK,2:SLICK,3:SLICK,4:SLICK},{}).go(.2,{x:1}).go(.15,{x:-1});ok('goo is slippery',Math.abs(b.me.vx-a.me.vx)>3)}
{const G=set();let t=0;while(G.me.turn<4&&t++<900)G.go(1/60,{x:1});ok('holding right runs all the way around',G.me.turn===4&&G.me.s===0,(t/60).toFixed(1)+' s')}
ok('no powerup talks about percent',Object.values(POWERS).every(u=>!/%/.test(u.d)));
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
