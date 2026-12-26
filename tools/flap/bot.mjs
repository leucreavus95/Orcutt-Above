// Plays Paper Route without a picture: node tools/flap/bot.mjs [games]
import {newGame,player,SKILL} from '../../flap-rules.js';
const N=+process.argv[2]||60,mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
const play=p=>{const G=newGame();let t=0;const hit={};while(G.phase!=='over'&&t<900){p(G,1/60);G.step(1/60);t+=1/60;for(const e of G.events.splice(0))if(e.k==='crash'){const k=e.g?e.g.k:'floor';hit[k]=(hit[k]||0)+1}}return[G,t,hit]};
for(const s in SKILL){const S=[],T=[],D=[],W={};let won=0,long=0;for(let i=0;i<N;i++){const[G,t,h]=play(player(SKILL[s]));S.push(G.score);T.push(t+G.day*5);long=Math.max(long,t);D.push(G.day);won+=G.won;for(const k in h)W[k]=(W[k]||0)+h[k]}console.log(s.padEnd(9),'points',mid(S),'minutes with 5 s a pick',(mid(T)/60).toFixed(1),'longest',(long/60).toFixed(1),'day',mid(D)+1,'week done',won+'/'+N,JSON.stringify(W))}
// somebody who only taps as fast as possible, and somebody who taps once and lets go
for(const[n,f]of[['taps only',()=>G=>{if(G.phase==='pick')G.choose(G.offer[0]);else if(Math.floor(G.t*60)%6===0)G.flap()}],['taps once',()=>G=>{if(G.phase==='pick')G.choose(G.offer[0]);else if(G.phase==='wait')G.flap()}]]){const[G,t]=play(f());console.log(n,'points',G.score,'seconds',t.toFixed(0))}
