// Plays Moon Plane without a picture: node tools/moon/bot.mjs [games]
import {newGame,player,SKILL,NIGHT} from '../../moon-rules.js';
const N=+process.argv[2]||40,mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const s in SKILL){const S=[],T=[],H=[],L=[],W=[];let won=0,ex='';for(let i=0;i<N;i++){const G=newGame(),p=player(SKILL[s]);let t=0;const tops=[];while(G.phase!=='over'&&t<500){const[a,b]=p(G,1/60);G.step(1/60,a,b);t+=1/60;for(const e of G.events.splice(0))if(e.k==='down')tops.push(G.last.h)}S.push(G.score);T.push(t+G.throws*6);H.push(G.best);L.push(G.throws);if(G.won){won++;W.push(NIGHT-G.left)}if(!i)ex=tops.join(' ')}
  console.log(s.padEnd(9),'points',mid(S),'minutes with 6 s of shopping',(mid(T)/60).toFixed(1),'height',mid(H),'throws',mid(L),'moon',won+'/'+N,'after',W.length?mid(W).toFixed(0)+' s':'-','| one game:',ex)}
