/* Ruler Bridge played by made-up players of different skill, without a picture: node tools/ruler/bot.mjs [games]
   err: how far off, in seconds, they let go; eye: how wrong they judge a distance; flip: how often they handle a star or a ball well */
import {newGame,growAt} from '../../ruler-rules.js';
export const SKILL={first:{err:.075,eye:.12,flip:.55,think:.9},beginner:{err:.055,eye:.09,flip:.75,think:.7},middle:{err:.04,eye:.06,flip:.9,think:.5},good:{err:.024,eye:.03,flip:.98,think:.35}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.PI*2*Math.random());
export function player(G,s){let goal=0,n=-1,h=0,well=true,was='';return()=>{const q=G.plats[G.n+1],I={hold:false,tap:false},me=G.me;if(G.mode!==was){was=G.mode;if(was==='stand'){well=Math.random()<s.flip}}
  if(G.mode==='stand'){if(G.T>s.think&&q){I.tap=I.hold=true;goal=null}}
  else if(G.mode==='grow'){if(goal===null)goal=[gauss()*s.err*growAt(G.n),1+gauss()*s.eye];const want=(q.x+q.w/2-G.edge())*goal[1]+goal[0];I.hold=G.len<want}
  else if(G.mode==='walk'&&G.hit){const S=G.star,B=G.ball;if(S&&!me.under&&!S.got&&well&&me.x>G.edge()+.15&&me.x<S.x)I.tap=true;if(B&&!me.under&&!B.done&&B.on&&B.x-me.x<1.5&&me.x>G.edge()+.12&&(well||B.x-me.x<.3))I.tap=true;if(me.under&&(S?S.got||me.x>S.x+.3:B?B.done:1)&&(well||me.x>q.x-.2))I.tap=true}
  return I}}
if(process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||200,mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k in SKILL){const r=[];for(let i=0;i<N;i++){const G=newGame(Math.random,{}),p=player(G,SKILL[k]);G.why2={};while(G.phase!=='over'&&G.t<1800){G.step(1/60,p());for(const e of G.events.splice(0))if(e.k==='hurt')G.why2[e.why]=(G.why2[e.why]||0)+1}r.push(G)}const w={};for(const g of r)for(const k in g.why2)w[k]=(w[k]||0)+g.why2[k];
  console.log(k.padEnd(9),'points',mid(r.map(g=>g.score)),'crossed',mid(r.map(g=>g.n)),'minutes',(mid(r.map(g=>g.t))/60).toFixed(1),'longest',(Math.max(...r.map(g=>g.t))/60).toFixed(1),'won',r.filter(g=>g.won).length,JSON.stringify(w))}}
