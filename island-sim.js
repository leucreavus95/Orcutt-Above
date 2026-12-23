/* Simulated classmates for the island test. They live on their own "server" here: it moves them, and passes on
   where they are five times a second, late and unevenly, as a real connection would. Nothing else reaches the page. */
import {NODES,route,nearestNode} from './realm-island.js?v=202612230630';
import {EMOTES} from './realm-emotes.js?v=202612230630';
export const NAMES=['Maya','Leo','Ava','Noah','Zoe','Eli','Mia','Omar','Ruby','Kai','Nina','Theo','Lila','Sam','Ivy','Max','Luz','Finn','Aria','Jude','Cora','Dev','Nora','Beau','Tess','Hugo','June','Ravi','Elsa','Cole','Wren','Milo','Faye','Rex','Isla','Otis','Pia','Seth','Gwen','Ezra','Lana','Troy','Vera','Joel','Skye','Reid','Anya','Cruz','Hope','Dane','Bree','Knox','Remy','Tara','Zane','Opal','Yuri','Lena','Gus','Demi'];
const EM=Object.keys(EMOTES);
export function makeSim({news,plots,me}){
  const R=Math.random,bots=new Map(),post=[];let next=0;const S={msgs:0,bytes:0,t0:null};
  const spot=()=>{const r=R();if(r<.42){const a=R()*6.3,d=5+R()*6;return[Math.sin(a)*d,Math.cos(a)*d]};if(r<.62&&plots.length){const p=plots[R()*plots.length|0];return p.gate}if(r<.7)return[(R()-.5)*3,88+R()*10];return NODES[R()*NODES.length|0]};
  function go(b){const[tx,tz]=spot(),w=route(nearestNode(b.x,b.z),nearestNode(tx,tz)).map(i=>NODES[i]);b.path=[...w.slice(1).map(([x,z])=>[x+b.side,z+b.side]),[tx,tz]];b.v=R()<.35?7:4.55}
  function add(id){const[x,z]=spot(),b={id,x,z,side:(R()-.5)*2.6,wait:R()*5,path:[],v:4.55,sent:-9};bots.set(id,b);send(b,performance.now()/1000)}
  function send(b,t,e){const m={t,x:+b.x.toFixed(2),z:+b.z.toFixed(2)};if(e)m.e=e;const s=JSON.stringify([b.id,m.x,m.z,e||0]).length;S.msgs++;S.bytes+=s;
    b.due=Math.max(b.due||0,t+.05+R()*.09+(R()<.04?.15:0));post.push([b.due,b.id,m])}   // 50 to 140 ms late, now and then a hiccup, always in order
  function step(now,dt){S.t0??=now;
    for(const b of bots.values()){let left=dt;
      if(b.wait>0){b.wait-=dt;if(b.wait<=0)go(b)}
      while(left>0&&b.path.length){const[x,z]=b.path[0],d=Math.hypot(x-b.x,z-b.z),s=b.v*left;if(d<=s){b.x=x;b.z=z;b.path.shift();left-=d/b.v;if(!b.path.length){b.wait=2+R()*9;b.stop=true}}else{b.x+=(x-b.x)/d*s;b.z+=(z-b.z)/d*s;left=0}}
      if(b.wait>0&&!b.stop&&R()<dt*.09)send(b,now,EM[R()*EM.length|0])}
    if(now>=next){next=now+.2;for(const b of bots.values())if(b.path.length||b.stop){b.stop=false;send(b,now)}}
    for(let i=0;i<post.length;){if(post[i][0]<=now){const[,id,m]=post.splice(i,1)[0];news(id,m)}else i++}}
  // whoever is near you answers with the same emote
  function waved(e){for(const b of bots.values())if(b.wait>0&&Math.hypot(b.x-me.x,b.z-me.z)<9)setTimeout(()=>{if(bots.has(b.id))send(b,performance.now()/1000,e||'wave')},400+R()*900)}
  return{bots,add,remove:id=>bots.delete(id),step,waved,stats:S}}
