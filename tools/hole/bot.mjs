// Plays Bottomless Backpack without a picture: node tools/hole/bot.mjs [games]
import {newGame,player,SKILL} from '../../hole-rules.js';
const N=+process.argv[2]||60,mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
for(const s in SKILL){const S=[],T=[],end=[0,0,0,0],left=[[],[],[]];for(let i=0;i<N;i++){const G=newGame(),p=player(SKILL[s]);let t=0;while(G.phase!=='over'&&t<900){const[x,z]=p(G,1/60);G.step(1/60,x,z);t+=1/60;for(const e of G.events.splice(0))if(e.k==='clear')left[e.at].push(G.left)}S.push(G.score);T.push(t);end[G.won?3:G.at]++}
  console.log(s.padEnd(9),'points',mid(S),'minutes',(mid(T)/60).toFixed(1),'ended in place 1/2/3/won',end.join(' '),'seconds left',left.map(l=>l.length?mid(l).toFixed(0):'-').join(' '))}
